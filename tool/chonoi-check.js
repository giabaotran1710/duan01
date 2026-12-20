// Kiểm tra Chợ nổi trong trình duyệt thật (Chromium của Playwright) ở màn điện thoại dọc, điện thoại nhỏ và máy tính:
// mở menu, vào hợp đồng 1, chạm bến trên bản đồ, nhổ neo, mua bán bằng nút, nghỉ qua đêm, trả nợ ở nhà băng,
// kiểm thua khi hết hạn, buôn tự do và thử thách ngày. Chụp ảnh từng bước.
//
// Chạy:  node tool/chonoi-check.js        (ảnh lưu ở tool-out/chonoi/)
// Cần Playwright (npm i -D playwright && npx playwright install chromium nếu máy chưa có).
// Thoát mã 1 nếu có lỗi JavaScript hoặc một bước không ra đúng kết quả.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'chonoi');
fs.mkdirSync(OUT, { recursive: true });
const IGNORE = [/navigator\.vibrate/i, /play\(\) failed|user didn't interact|NotAllowedError/i, /fetch|Failed to load resource|ERR_/i];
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
  const base = 'http://127.0.0.1:' + srv.address().port + '/game/chonoi.html';
  const browser = await chromium.launch();
  const SIZES = [{ w: 390, h: 844 }, { w: 360, h: 640 }, { w: 1366, h: 768, desk: 1 }, { w: 1920, h: 1080, desk: 1 }];
  let bad = 0;
  const fail = (tag, msg) => { bad++; console.log(tag, 'LỖI:', msg); };
  for (const sz of SIZES) {
    const tag = sz.w + 'x' + sz.h;
    const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, isMobile: !sz.desk, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); localStorage.setItem('chonoi_v1', JSON.stringify({ snd: 0, coach: 1 })); } catch (e) {} });
    const page = await ctx.newPage();
    const errs = new Set();
    page.on('pageerror', e => errs.add(String(e.message).slice(0, 200)));
    page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(re => re.test(m.text()))) errs.add(m.text().slice(0, 200)); });
    await page.goto(base); await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(OUT, tag + '-1-menu.png') });
    // vào danh sách hợp đồng rồi hợp đồng 1
    await page.click('#mLv'); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, tag + '-2-hop-dong.png') });
    await page.click('.lv[data-l="0"]'); await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, tag + '-3-mo-dau.png') });
    await page.click('#mdC .go'); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, tag + '-4-ban-do.png') });
    // tràn ngang hay chữ lạ?
    const odd = await page.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth + 1, txt: /undefined|NaN|null/.test(document.body.innerText) }));
    if (odd.over) fail(tag, 'tràn ngang'); if (odd.txt) fail(tag, 'chữ lạ undefined/NaN');
    // 05:00 chợ chưa họp: chờ tới khi họp
    for (let i = 0; i < 4 && !(await page.$('#p-mk .bbuy:not([disabled])')); i++) { await page.click('#bWait'); await page.waitForTimeout(200); }
    // mua hàng bằng nút
    const c0 = await page.evaluate(() => window.__cn.S.cash);
    const buyBtn = await page.$('#p-mk .bbuy:not([disabled])');
    if (!buyBtn) fail(tag, 'không có nút Mua bấm được'); else { await buyBtn.click(); await page.waitForTimeout(200); }
    const c1 = await page.evaluate(() => window.__cn.S.cash);
    if (!(c1 < c0)) fail(tag, 'bấm Mua mà tiền không giảm');
    await page.screenshot({ path: path.join(OUT, tag + '-5-cho.png') });
    // chạm bến kế bên trên bản đồ
    const target = await page.evaluate(() => { const S = window.__cn.S, C = window.__cn.C; const e = C.R.edges.find(e => e.a === S.at || e.b === S.at); const b = e.a === S.at ? e.b : e.a; return { b, xy: window.__cn.dockXY(b) }; });
    if (sz.desk) await page.mouse.click(target.xy.x, target.xy.y); else await page.touchscreen.tap(target.xy.x, target.xy.y);
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(OUT, tag + '-6-chon-ben.png') });
    const go = await page.$('#shGo:not([disabled])');
    if (!go) fail(tag, 'không bấm được Nhổ neo'); else await go.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, tag + '-7-dang-di.png') });
    // tăng tốc và đợi tới nơi
    for (let i = 0; i < 2; i++) await page.click('#bFast');
    await page.waitForFunction(() => !window.__cn.S.voy, null, { timeout: 60000 }).catch(() => fail(tag, 'thuyền không tới nơi'));
    await page.waitForTimeout(300);
    const at = await page.evaluate(() => window.__cn.S.at);
    if (at !== target.b) fail(tag, 'thuyền tới sai bến');
    await page.screenshot({ path: path.join(OUT, tag + '-8-toi-noi.png') });
    // chạm hình hàng: bản đồ hiện bong bóng giá
    const hd = await page.$('#p-mk .card .hd'); if (hd) { await hd.click(); await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, tag + '-8b-bong-bong-gia.png') }); }
    // bán hàng
    const sb = await page.$('#p-mk .bsell:not([disabled])');
    if (sb) { const a = await page.evaluate(() => window.__cn.S.cash); await sb.click(); await page.waitForTimeout(200); const b = await page.evaluate(() => window.__cn.S.cash); if (!(b > a)) fail(tag, 'bấm Bán mà tiền không tăng'); }
    // sổ giá và thuyền (điện thoại có thẻ)
    if (!sz.desk) { await page.click('.tab[data-t="book"]'); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, tag + '-9-so-gia.png') }); await page.click('.tab[data-t="boat"]'); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, tag + '-10-thuyen.png') }); await page.click('.tab[data-t="mk"]'); }
    // nghỉ qua đêm
    await page.click('#bSleep'); await page.waitForTimeout(250); await page.click('#mdC .go'); await page.waitForTimeout(400);
    const d2 = await page.evaluate(() => window.__cn.S.day);
    if (d2 !== 2) fail(tag, 'nghỉ đêm mà không sang ngày 2');
    await page.screenshot({ path: path.join(OUT, tag + '-11-ngay-2.png') });
    await page.click('#mdC .go').catch(() => {}); await page.waitForTimeout(200);
    // hết hạn mà còn nợ thì thua
    await page.evaluate(() => { const S = window.__cn.S; S.day = S.C.days; S.m = 1200; S.voy = null; });
    await page.evaluate(() => window.__cn.sleep());
    await page.waitForTimeout(500);
    const ov = await page.evaluate(() => ({ over: window.__cn.S && window.__cn.S.over, won: window.__cn.S && window.__cn.S.won }));
    if (!ov.over || ov.won) fail(tag, 'hết hạn mà không thua');
    await page.screenshot({ path: path.join(OUT, tag + '-12-thua.png') });
    // trả hết nợ thì thắng: về nhà băng, cho đủ tiền
    await page.evaluate(() => { document.getElementById('modal').classList.remove('on'); window.__cn.startLv(0); });
    await page.waitForTimeout(500); await page.click('#mdC .go');
    await page.evaluate(() => { const S = window.__cn.S; S.cash = S.debt + 50; window.__cn.ui(); });
    await page.click('.tab[data-t="boat"]');
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, tag + '-13-nha-bang.png') });
    await page.click('[data-pay="all"]'); await page.waitForTimeout(600);
    const w = await page.evaluate(() => window.__cn.S && window.__cn.S.won);
    if (!w) fail(tag, 'trả hết nợ mà không thắng');
    await page.screenshot({ path: path.join(OUT, tag + '-14-thang.png') });
    // buôn tự do
    await page.evaluate(() => { document.getElementById('modal').classList.remove('on'); window.__cn.startFree(); });
    await page.waitForTimeout(600); await page.click('#mdC .go'); await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, tag + '-15-tu-do.png') });
    if (errs.size) fail(tag, [...errs].join(' | '));
    console.log(tag, bad ? '' : 'ổn');
    await ctx.close();
  }
  // hướng dẫn nhanh lần đầu (điện thoại)
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); localStorage.setItem('chonoi_v1', JSON.stringify({ snd: 0 })); } catch (e) {} });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(String(e.message)));
    await page.goto(base); await page.waitForTimeout(800);
    await page.click('#mLv'); await page.waitForTimeout(300); await page.click('.lv[data-l="0"]'); await page.waitForTimeout(500); await page.click('#mdC .go'); await page.waitForTimeout(700);
    for (let i = 1; i <= 3; i++) { await page.screenshot({ path: path.join(OUT, 'huong-dan-' + i + '.png') }); const nx = await page.$('#cNext'); if (!nx) { fail('hướng dẫn', 'không thấy bước ' + i); break; } await nx.click(); await page.waitForTimeout(400); }
    if (await page.evaluate(() => document.getElementById('coach').classList.contains('on'))) fail('hướng dẫn', 'không tắt sau bước cuối');
    await page.click('#mdC .go').catch(() => {});
    if (errs.length) fail('hướng dẫn', errs.join(' | '));
    await ctx.close();
  }
  // thử thách ngày (chỉ một lần, dựng hợp đồng trong trình duyệt)
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); localStorage.setItem('chonoi_v1', JSON.stringify({ snd: 0, coach: 1 })); } catch (e) {} });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(String(e.message)));
    await page.goto(base); await page.waitForTimeout(800);
    const t0 = Date.now(); await page.click('#mDaily');
    await page.waitForTimeout(1500);
    console.log('ngày: sau khi bấm', JSON.stringify(await page.evaluate(() => ({ S: !!window.__cn.S, busy: document.getElementById('busy').className, modal: document.getElementById('modal').className, txt: document.getElementById('mdC').innerText.slice(0, 120), daily: typeof CN_DAILY, n: typeof CN_DAILY !== 'undefined' ? Object.keys(CN_DAILY).length : 0, save: localStorage.getItem('chonoi_v1') }))));
    await page.waitForFunction(() => window.__cn.S, null, { timeout: 30000 }).catch(() => fail('ngày', 'không dựng được thử thách ngày'));
    console.log('thử thách ngày dựng trong', Date.now() - t0, 'ms');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, 'ngay-390x844.png') });
    if (errs.length) fail('ngày', errs.join(' | '));
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(bad ? 'CÓ LỖI: ' + bad : 'Ổn');
  process.exit(bad ? 1 : 0);
})();
