// Kiểm tra Xoay gạch trong trình duyệt thật (Chromium của Playwright): mở menu ở màn điện thoại,
// vào bàn Học chơi và các mức khó, chạm bằng ngón tay giả lập theo lời giải cho tới khi sàn khép kín,
// kiểm hết giờ thì thua, chụp ảnh menu, bàn và bảng thắng.
//
// Chạy:  node tool/xoaygach-check.js        (ảnh lưu ở tool-out/xoaygach/)
// Cần Playwright (npm i -D playwright && npx playwright install chromium nếu máy chưa có).
// Thoát mã 1 nếu có lỗi JavaScript hoặc chạm theo lời giải mà sàn không khép.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'xoaygach');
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

// chạm từng ô (bằng ngón tay giả lập) cho tới khi khớp lời giải
async function solve(page) {
  const rep = {};
  for (let guard = 0; guard < 2000; guard++) {
    const p = await page.evaluate(() => {
      const B = window.__xg.B; if (!B || window.__xg.st !== 'play') return null;
      const key = a => a.join();
      for (let i = 0; i < B.R * B.C; i++) {
        if (B.hole[i] || B.lock[i] || key(B.cur[i]) === key(B.sol[i])) continue;
        return window.__xg.cellXY(i);
      }
      return { done: 1 };
    });
    if (!p || p.done) return;
    const k = p.x + ',' + p.y; rep[k] = (rep[k] || 0) + 1;
    if (rep[k] === 8) console.log('  kẹt ở', JSON.stringify(await page.evaluate(([x, y]) => { const B = window.__xg.B, el = document.elementFromPoint(x, y), cv = document.querySelector('canvas#cv') || el, r = (document.getElementById('cv') || el).getBoundingClientRect();
      let i = -1; for (let j = 0; j < B.R * B.C; j++) { const q = window.__xg.cellXY(j); if (q.x === x && q.y === y) i = j; }
      return { x, y, i, cur: B.cur[i], sol: B.sol[i], heavy: B.heavy[i], link: B.link[i], rev: B.rev[i], el: el && (el.tagName + '#' + el.id + '.' + el.className), cv: [r.left, r.top, r.width, r.height].map(Math.round), vh: innerHeight, vw: innerWidth };
    }, [p.x, p.y])));
    await page.touchscreen.tap(p.x, p.y);
  }
}

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/game/xoaygach.html';
  const browser = await chromium.launch();
  const SIZES = [{ w: 390, h: 844 }, { w: 360, h: 640 }, { w: 1280, h: 720, desk: 1 }];
  let bad = 0;
  for (const sz of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, isMobile: !sz.desk, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); localStorage.setItem('xoaygach_v1', JSON.stringify({ snd: 0 })); } catch (e) {} });
    const page = await ctx.newPage();
    const errs = new Set();
    page.on('pageerror', e => errs.add(String(e.message).slice(0, 160)));
    page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(re => re.test(m.text()))) errs.add(m.text().slice(0, 160)); });
    await page.goto(base); await page.waitForTimeout(1500);
    const tag = sz.w + 'x' + sz.h;
    await page.screenshot({ path: path.join(OUT, tag + '-menu.png') });
    for (const m of ['tut', 'kho', 'rkho', 'skho']) {
      await page.evaluate(m => m === 'tut' ? window.__xg.startTut(0) : window.__xg.startMode(m), m);
      await page.waitForTimeout(700);
      if (m === 'tut') { await page.screenshot({ path: path.join(OUT, tag + '-tut-intro.png') }); try { await page.click('#mdB .cb', { timeout: 8000 }); } catch (e) { bad++; console.log(tag, 'không bấm được Vào bàn', JSON.stringify(await page.evaluate(() => ({ st: window.__xg.st, on: document.getElementById('modal').className, b: document.getElementById('mdB').innerHTML.slice(0, 120), top: (el => el && el.tagName + '#' + el.id)(document.elementFromPoint(innerWidth / 2, innerHeight / 2)) }))), [...errs]); await page.evaluate(() => { const b = document.querySelector('#mdB .cb'); b && b.onclick(); }); } await page.waitForTimeout(300); }
      await page.screenshot({ path: path.join(OUT, tag + '-' + m + '.png') });
      const t0 = Date.now(); await solve(page); await page.waitForTimeout(900);
      const st = await page.evaluate(() => window.__xg.st);
      console.log(tag, m, 'trạng thái', st, (Date.now() - t0) + 'ms');
      if (st !== 'won') bad++;
      if (m === 'skho' || m === 'tut') { await page.waitForTimeout(1000); await page.screenshot({ path: path.join(OUT, tag + '-' + m + '-thang.png') }); }
      await page.evaluate(() => document.getElementById('modal').classList.remove('on'));
    }
    // hết giờ thì thua
    await page.evaluate(() => window.__xg.startMode('kho')); await page.waitForTimeout(700);
    await page.evaluate(() => window.__xg.setTime(1.2)); await page.waitForTimeout(2600);
    const st = await page.evaluate(() => window.__xg.st); console.log(tag, 'hết giờ', st); if (st !== 'lost') bad++;
    await page.screenshot({ path: path.join(OUT, tag + '-het-gio.png') });
    if (errs.size) { bad++; console.log(tag, 'LỖI', [...errs]); }
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(bad ? 'CÓ LỖI: ' + bad : 'Ổn');
  process.exit(bad ? 1 : 0);
})();
