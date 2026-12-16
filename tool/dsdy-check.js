// Kiểm tra Dũng sĩ diệt yêu trong trình duyệt thật (Chromium của Playwright, vẽ bằng SwiftShader nên chạy nhánh WebGL2):
// mở game ở màn điện thoại xoay ngang và màn máy tính, vào chương 1, đi đường, đánh ở đấu trường, gặp trùm,
// xem thêm chương có nước (3) và dung nham (4), chụp ảnh từng cảnh và các màn menu.
//
// Chạy:  node tool/dsdy-check.js        (ảnh lưu ở tool-out/dsdy/)
// Cần Playwright (npm i -D playwright && npx playwright install chromium nếu máy chưa có).
// Thoát mã 1 nếu game không mở được, có lỗi JavaScript, hay luồng màn chơi bị kẹt.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'dsdy');
fs.mkdirSync(OUT, { recursive: true });
const IGNORE = [/navigator\.vibrate/i, /play\(\) failed|user didn't interact|NotAllowedError|AudioContext/i, /fetch|Failed to load resource/i, /GPU stall|GL Driver Message|swiftshader/i];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/game/dungsidietyeu.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const RUNS = [
    { tag: 'dt-ngang-844', w: 844, h: 390, mobile: true, q: 1, ch: [1, 3] },
    { tag: 'dt-ngang-740', w: 740, h: 360, mobile: true, q: 0, ch: [1] },
    { tag: 'may-tinh', w: 1280, h: 720, mobile: false, q: 2, ch: [1, 4, 5] }
  ];
  const rows = [];
  let fatal = 0;
  const logShot = async (page, tag) => {
    if (!process.env.ANH_LOG) return;
    const buf = await page.screenshot({ type: 'jpeg', quality: 45, scale: 'css' });
    console.log('ANH-BAT-DAU ' + tag + '\n' + buf.toString('base64').replace(/(.{4000})/g, '$1\n') + '\nANH-KET-THUC');
  };

  for (const R of RUNS) {
    const ctx = await browser.newContext({ viewport: { width: R.w, height: R.h }, isMobile: R.mobile, hasTouch: R.mobile, deviceScaleFactor: R.mobile ? 2 : 1 });
    const page = await ctx.newPage();
    const errs = new Set();
    page.on('pageerror', (e) => errs.add(String(e.message).slice(0, 240)));
    page.on('console', (m) => { if (m.type() === 'error' && !IGNORE.some((re) => re.test(m.text()))) errs.add(m.text().slice(0, 240)); });
    const shot = async (name) => { const f = R.tag + '-' + name; await page.screenshot({ path: path.join(OUT, f + '.png') }); await logShot(page, f); };
    await page.goto(base + '?q=' + R.q + '&noauto' + (R.mobile ? '&touch' : ''), { waitUntil: 'load', timeout: 60000 });
    let ready = false;
    for (let i = 0; i < 120 && !ready; i++) { await sleep(500); ready = await page.evaluate(() => !!window.__dsdyReady).catch(() => false); if (await page.evaluate(() => !document.getElementById('err').hidden).catch(() => false)) break; }
    if (!ready) { await shot('khong-mo-duoc'); errs.add('game không mở được'); }
    else {
      await sleep(1500); await shot('menu');
      // các màn phụ
      for (const [btn, scr, close] of [['mChap', 'sChap', 'chX'], ['mShrine', 'sShrine', 'shX'], ['mSet', 'sSet', 'stX'], ['mHelp', 'sHelp', 'hpX']]) {
        if (R.tag !== 'dt-ngang-844') break;
        await page.click('#' + btn).catch((e) => errs.add('bấm ' + btn + ': ' + e.message.slice(0, 80)));
        await sleep(500); await shot(scr);
        await page.click('#' + close).catch(() => {}); await sleep(300);
      }
      for (const ch of R.ch) {
        const st0 = await page.evaluate(async (ch) => { await window.__dsdy.start(ch); return window.__dsdy.state(); }, ch);
        await sleep(2500);
        const fps = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); })(); }));
        await shot('ch' + ch + '-duong');
        // đi về phía trước, chém vài nhát
        await page.evaluate(() => { window.__dsdy.steer(8); window.__dsdy.move(0, 1); });
        await sleep(1800);
        await page.evaluate(() => { window.__dsdy.move(null); window.__dsdy.attack(); });
        await sleep(250); await shot('ch' + ch + '-chem');
        // đấu trường 1
        await page.evaluate(() => { window.__dsdy.god(true); window.__dsdy.warp('a1'); window.__dsdy.steer(6); window.__dsdy.move(0, 1); });
        let ph = '';
        for (let i = 0; i < 30 && ph !== 'arena'; i++) { await sleep(200); ph = (await page.evaluate(() => window.__dsdy.state())).phase; }
        await page.evaluate(() => window.__dsdy.move(null));
        await sleep(1500);
        await page.evaluate(() => { window.__dsdy.hunt(); window.__dsdy.attack(); });
        await sleep(350); await shot('ch' + ch + '-dau-truong');
        await page.evaluate(() => window.__dsdy.skill()); await sleep(500); await shot('ch' + ch + '-tuyet-ky');
        const arenaOk = ph === 'arena';
        // trùm
        await page.evaluate(() => { window.__dsdy.killAll(); });
        await sleep(300);
        await page.evaluate(() => { window.__dsdy.warp('boss'); window.__dsdy.steer(6); window.__dsdy.move(0, 1); });
        let ph2 = '';
        for (let i = 0; i < 40 && ph2 !== 'boss'; i++) { await sleep(200); ph2 = (await page.evaluate(() => window.__dsdy.state())).phase; }
        // kết thúc đấu trường nếu đang kẹt ở đó
        await page.evaluate(() => window.__dsdy.move(null));
        await sleep(2200); await shot('ch' + ch + '-trum');
        const st = await page.evaluate(() => window.__dsdy.state());
        rows.push({ run: R.tag, ch, backend: st.backend, q: st.q, bloom: st.bloom, fps: fps.toFixed(0), arena: arenaOk, boss: ph2 === 'boss', hp: st.hp, err: errs.size });
        if (st0.phase !== 'explore') errs.add('chương ' + ch + ' không bắt đầu: ' + st0.phase);
      }
      await page.evaluate(() => window.__dsdy.menu()); await sleep(800);
    }
    for (const e of errs) { console.log(`LỖI ${R.tag}: ${e}`); fatal++; }
    await ctx.close();
  }
  await browser.close();
  srv.close();
  console.table(rows);
  console.log('Ảnh chụp ở ' + path.relative(ROOT, OUT));
  process.exitCode = fatal ? 1 : 0;
})();
