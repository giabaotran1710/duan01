// Kiểm tra Dũng sĩ diệt yêu trong trình duyệt thật (Chromium của Playwright, vẽ bằng SwiftShader nên chạy nhánh WebGL2):
// mở game ở màn điện thoại xoay ngang, vào một chương với một loại vũ khí (cận chiến, tầm xa, ma pháp), đi đường, đánh ở đấu trường,
// cho rơi đồ, mở túi đồ, gặp trùm, chụp ảnh từng cảnh.
// Máy CI không có GPU nên mỗi khung hình rất chậm: mọi bước đều có hạn giờ, cả lượt chạy dừng sau HAN_PHUT phút.
//
// Chạy:  node tool/dsdy-check.js            (ảnh lưu ở tool-out/dsdy/)
//        CHUONG=1,3,4 node tool/dsdy-check.js   chọn chương
// Cần Playwright (npm i -D playwright && npx playwright install chromium nếu máy chưa có).
// Thoát mã 1 nếu game không mở được hoặc có lỗi JavaScript.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'dsdy');
fs.mkdirSync(OUT, { recursive: true });
const HAN = (+process.env.HAN_PHUT || 7) * 60000;
const T0 = Date.now();
const log = (...a) => console.log('[' + ((Date.now() - T0) / 1000).toFixed(1) + 's]', ...a);
const IGNORE = [/navigator\.vibrate/i, /play\(\) failed|user didn't interact|NotAllowedError|AudioContext/i, /fetch|Failed to load resource/i, /GPU stall|GL Driver Message|swiftshader|WebGL: /i];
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
const late = () => Date.now() - T0 > HAN;

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/game/dungsidietyeu.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const chs = (process.env.CHUONG || '1,3,4').split(',').map(Number);
  const R = { tag: 'ngang-844', w: 844, h: 390 };
  const errs = new Set();
  const rows = [];
  const ctx = await browser.newContext({ viewport: { width: R.w, height: R.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  // hộp chọn tên chung của bảng xếp hạng che cả màn: coi như đã đặt tên
  await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); } catch (e) {} });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', (e) => errs.add(String(e.message).slice(0, 240)));
  page.on('console', (m) => { const t = m.text(); if (/^\[dsdy\]/.test(t)) log('trang:', t.slice(0, 200)); if (m.type() === 'error' && !IGNORE.some((re) => re.test(t))) errs.add(t.slice(0, 240)); });
  // hạn giờ cho mỗi lệnh gửi vào trang (khung hình chậm có thể làm lệnh treo)
  const ev = (fn, arg, ms = 45000) => Promise.race([page.evaluate(fn, arg), sleep(ms).then(() => { throw new Error('quá ' + ms / 1000 + 's'); })]);
  const shot = async (name) => {
    const f = R.tag + '-' + name;
    try {
      const buf = await page.screenshot({ path: path.join(OUT, f + '.png'), timeout: 30000 });
      log('ảnh', f, buf.length + 'B');
      if (process.env.ANH_LOG) { const j = await page.screenshot({ type: 'jpeg', quality: 45, timeout: 30000 }); console.log('ANH-BAT-DAU ' + f + '\n' + j.toString('base64').replace(/(.{4000})/g, '$1\n') + '\nANH-KET-THUC'); }
    } catch (e) { log('không chụp được', f, e.message.slice(0, 80)); }
  };
  const step = async (name, fn) => { if (late()) { log('hết giờ, bỏ', name); return; } log('→', name); try { await fn(); } catch (e) { log('lỗi bước', name, e.message.slice(0, 120)); errs.add(name + ': ' + e.message.slice(0, 120)); } };

  await step('mở trang', async () => { await page.goto(base + '?q=1&noauto&touch', { waitUntil: 'load', timeout: 60000 }); });
  let ready = false;
  await step('chờ game sẵn sàng', async () => {
    for (let i = 0; i < 90 && !ready; i++) {
      await sleep(1000);
      const s = await ev(() => ({ r: !!window.__dsdyReady, err: !document.getElementById('err').hidden, load: (document.getElementById('loadS') || {}).textContent }), null, 15000).catch(() => ({}));
      ready = !!s.r; if (i % 5 === 0) log('đang tải', JSON.stringify(s));
      if (s.err) { await shot('loi'); throw new Error('màn báo lỗi hiện ra'); }
    }
    if (!ready) throw new Error('game không mở được sau 90 giây');
  });
  if (ready) {
    await sleep(1500); await shot('menu');
    for (const [btn, scr, close] of [['mChap', 'chuong', 'chX'], ['mBag', 'tui-do', 'bgX'], ['mHelp', 'huong-dan', 'hpX']]) {
      await step('màn ' + scr, async () => { await page.click('#' + btn); await sleep(600); await shot(scr); await page.click('#' + close); await sleep(300); });
    }
    await step('màn chọn ải', async () => { await ev(() => { window.__dsdy.unlockStages(1, 4); window.__dsdy.setLv(9); window.__dsdy.menu(); }); await sleep(300); await shot('menu-thap-yeu'); await page.click('#mChap'); await sleep(400); await page.click('.chap'); await sleep(500); await shot('chon-ai'); await page.click('#chX'); await sleep(300); });
    await step('tiềm năng', async () => { await page.click('#mBag'); await sleep(600); await shot('tiem-nang'); await page.click('#bgX'); await sleep(300); });
    await step('Tháp Yêu', async () => {
      await ev(async () => { await window.__dsdy.tower(5); window.__dsdy.god(true); }, null, 120000);
      let st = {}; for (let k = 0; k < 30; k++) { await sleep(1000); st = await ev(() => window.__dsdy.state()); if (st.phase === 'boss') break; } log('tháp', JSON.stringify(st));
      if (st.phase !== 'boss') throw new Error('tầng 5 của Tháp Yêu không vào trận trùm');
      await ev(() => { window.__dsdy.hunt(); window.__dsdy.attack(); }); await sleep(800); await shot('thap-yeu-tang-5');
    });
    for (const ch of chs) {
      let fps = 0;
      // mỗi chương một lối đánh: chương 1 kiếm, chương 3 cung, chương 4 trượng lửa; mặc đủ bộ đồ để thấy nhân vật đổi theo trang bị
      const wk = { 1: 'kiem', 2: 'riu', 3: 'cung', 4: 'hoa', 5: 'sam' }[ch] || 'kiem';
      await step('vào chương ' + ch, async () => {
        const st = await ev(async (a) => { await window.__dsdy.start(a.c, a.c === 1 ? 1 : 6); window.__dsdy.dressAll(a.c === 1 ? 4 : 3); window.__dsdy.wear(a.w, a.c === 1 ? 4 : 3); return window.__dsdy.state(); }, { c: ch, w: wk }, 120000);
        log('trạng thái', JSON.stringify(st));
        await sleep(2000);
        fps = await ev(() => new Promise((res) => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); })(); }), null, 30000);
        log('khung hình/giây', fps.toFixed(1));
        await shot('ch' + ch + '-duong');
      });
      await step('đi và chém', async () => {
        await ev(() => { window.__dsdy.god(true); window.__dsdy.steer(8); window.__dsdy.move(0, 1); });
        await sleep(2500);
        await ev(() => { window.__dsdy.move(null); window.__dsdy.attack(); });
        await sleep(300); await shot('ch' + ch + '-chem');
      });
      let arena = false;
      await step('đấu trường', async () => {
        await ev(() => window.__dsdy.enter('a1'));
        arena = (await ev(() => window.__dsdy.state())).phase === 'arena';
        await sleep(4000);
        await ev(() => { window.__dsdy.hunt(); window.__dsdy.attack(); });
        await sleep(400); await shot('ch' + ch + '-dau-truong');
        await ev(() => window.__dsdy.skill()); await sleep(600); await shot('ch' + ch + '-tuyet-ky');
      });
      await step('đồ rơi', async () => {
        await ev(() => { window.__dsdy.killAll(); window.__dsdy.drop({ r: 4 }); window.__dsdy.drop({ r: 3 }); window.__dsdy.drop({ r: 2 }); window.__dsdy.move(null); });
        await sleep(1800); await shot('ch' + ch + '-do-roi');
      });
      if (ch === chs[0]) await step('túi đồ', async () => {
        await ev(() => { window.__dsdy.collect(); window.__dsdy.bag(true); });
        await sleep(700); await shot('tui-do-trong-game');
        await ev(() => window.__dsdy.bag(false)); await sleep(300);
      });
      let boss = false;
      await step('trùm', async () => {
        await ev(() => { window.__dsdy.killAll(); window.__dsdy.enter('boss'); });
        boss = (await ev(() => window.__dsdy.state())).phase === 'boss';
        await sleep(4000); await shot('ch' + ch + '-trum');
      });
      const st = await ev(() => window.__dsdy.state(), null, 15000).catch(() => ({}));
      rows.push({ ch, backend: st.backend, q: st.q, fps: fps.toFixed(1), arena, boss, hp: st.hp });
    }
  }
  for (const e of errs) console.log('LỖI ' + e);
  console.table(rows);
  log('xong, ảnh ở ' + path.relative(ROOT, OUT));
  await Promise.race([ctx.close().then(() => browser.close()), sleep(15000)]);
  srv.close();
  process.exit(errs.size ? 1 : 0);
})();
