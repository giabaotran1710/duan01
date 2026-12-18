// Kiểm tra bàn 3D của Mạt chược Ao Sen trong trình duyệt thật (Chromium của Playwright):
// mở game ở vài cỡ màn điện thoại, vào màn 1 của cả 3 mức, chạm quân bằng ngón tay giả lập
// để ghép vài cặp, đo khung hình, chụp ảnh bàn 3D và bàn 2D dự phòng (?2d) để so.
//
// Chạy:  node tool/matchuoc-3d-check.js        (ảnh lưu ở tool-out/matchuoc-3d/)
// Cần Playwright (npm i -D playwright && npx playwright install chromium nếu máy chưa có).
// Thoát mã 1 nếu có lỗi JavaScript hoặc chạm quân không ghép được.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'matchuoc-3d');
fs.mkdirSync(OUT, { recursive: true });
const IGNORE = [/navigator\.vibrate/i, /play\(\) failed|user didn't interact|NotAllowedError/i, /fetch|Failed to load resource/i];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon' };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      fs.readFile(p, (err, buf) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' });
        res.end(buf);
      });
    }).listen(0, '127.0.0.1', () => resolve(srv));
  });
}

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/game/matchuoc.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const SIZES = [{ w: 390, h: 844 }, { w: 360, h: 640 }];
  const rows = [];
  let fatal = 0;

  for (const sz of SIZES) for (const mode of ['3d', '2d']) {
    const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { try { localStorage.setItem('matchuoc_v1', JSON.stringify({ lv: { thuong: 1, kho: 1, ratkho: 1 }, stars: { thuong: {}, kho: {}, ratkho: {} }, best: { thuong: {}, kho: {}, ratkho: {} }, run: {}, help: 1, ver: 3, snd: 0, mus: 0, last: 'thuong' })); } catch (e) {} });
    // hộp hỏi tên người chơi dùng chung (shared/js/scores.js) hiện ngay lần đầu mở và che bàn chơi: đặt sẵn tên để nó không hiện
    await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); } catch (e) {} });
    const page = await ctx.newPage();
    const errs = new Set();
    page.on('pageerror', (e) => errs.add(String(e.message).slice(0, 200)));
    page.on('console', (m) => { if ((m.type() === 'error' || /Ao Sen 3D/.test(m.text())) && !IGNORE.some((re) => re.test(m.text()))) errs.add(m.text().slice(0, 200)); });
    await page.goto(base + (mode === '2d' ? '?2d' : ''), { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(1500);
    const gl2 = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    for (const d of ['thuong', 'kho', 'ratkho']) {
      await page.evaluate((d) => window.__matchuoc.start(d, 1), d);
      // đo khung hình trong lúc chia quân
      const fps = await page.evaluate(() => new Promise((res) => {
        let n = 0; const t0 = performance.now();
        (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); })();
      }));
      await page.waitForTimeout(600);
      const view = await page.evaluate(() => window.__matchuoc.view());
      const tag = `${sz.w}x${sz.h}-${mode}-${d}`;
      await page.screenshot({ path: path.join(OUT, tag + '.png') });
      // chạm thật vào giữa quân để ghép 3 cặp đang mở
      let matched = 0, tapsFailed = 0, why = '';
      for (let k = 0; k < 3; k++) {
        const pair = await page.evaluate(() => {
          const H = window.__matchuoc, G = H.state(), M = window.MCore, mv = M.moves(G.lv, G.on, G.faces)[0];
          if (!mv) return null;
          const V = H.V(), gr = document.getElementById('game').getBoundingClientRect();
          return mv.map((i) => {
            if (V.name === '3d') {
              const p = V._debug.worldOf(i); p.y += 0.2;
              const s = V._debug.screenOf(p); return { i, x: gr.left + s.x, y: gr.top + s.y };
            }
            const e = document.querySelector('#board .tile[data-i="' + i + '"]').getBoundingClientRect();
            return { i, x: e.left + e.width / 2, y: e.top + e.height / 2 };
          });
        });
        if (!pair) break;
        if (!why) why = await page.evaluate((p) => { const e = document.elementFromPoint(p.x, p.y); return e ? (e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30)) : 'none'; }, pair[0]);
        const before = await page.evaluate(() => window.__matchuoc.state().on.filter(Boolean).length);
        for (const p of pair) { await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(120); }
        await page.waitForTimeout(250);
        const after = await page.evaluate(() => window.__matchuoc.state().on.filter(Boolean).length);
        if (after === before - 2) matched++; else {
          if (why.indexOf('|') < 0) why += '|' + await page.evaluate(() => { const G = window.__matchuoc.state(); return 'sel=' + G.sel + ' modal=' + ['mPause', 'mWin', 'mLose', 'mStuck', 'mLevels', 'mHelp'].filter((id) => !document.getElementById(id).hidden).join(','); }); tapsFailed++; await page.evaluate(() => { const G = window.__matchuoc.state(); if (G.sel >= 0) window.__matchuoc.tap(G.sel); }); }
      }
      if (k3(matched, tapsFailed)) fatal++;
      await page.screenshot({ path: path.join(OUT, tag + '-sau-khi-ghep.png') });
      // chạm một quân đang bị đè để thấy quân đè lên nó sáng lên
      await page.evaluate(() => { const H = window.__matchuoc, G = H.state(), M = window.MCore, fr = M.freeList(G.on, G.lv.links); const b = G.on.findIndex((o, i) => o && fr.indexOf(i) < 0); if (b >= 0) H.tap(b); });
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(OUT, tag + '-cham-quan-bi-de.png') });
      rows.push({ size: sz.w + 'x' + sz.h, ask: mode, got: view, gl2, d, fps: fps.toFixed(0), matched, tapsFailed, why: why.slice(0, 70) });
      // vài ảnh nhỏ in thẳng ra log (base64) để xem được cả khi không tải được Artifacts
      if (process.env.ANH_LOG && d !== 'kho' && !(mode === '2d' && sz.w === 360)) {
        const buf = await page.screenshot({ type: 'jpeg', quality: 50, scale: 'css' });
        console.log('ANH-BAT-DAU ' + tag + '\n' + buf.toString('base64').replace(/(.{4000})/g, '$1\n') + '\nANH-KET-THUC');
      }
    }
    for (const e of errs) { console.log(`LỖI JS ${sz.w}x${sz.h} ${mode}: ${e}`); fatal++; }
    await ctx.close();
  }
  await browser.close();
  srv.close();
  console.table(rows);
  console.log('Ảnh chụp ở ' + path.relative(ROOT, OUT));
  process.exitCode = fatal ? 1 : 0;
})();
function k3(matched, failed) { return failed > 0 && matched === 0; }
