// Kiểm tra Cờ Domino trong trình duyệt thật (Chromium của Playwright) ở điện thoại dọc, điện thoại nhỏ và máy tính.
// Bấm nút thật: chọn mức, chạm quân trên tay để đánh, bấm Bốc khi hết nước, chọn đầu khi quân khớp cả hai đầu,
// chơi hết ván (và hết trận ở máy tính), thử Siêu khó hết giờ, bỏ trận giữa chừng. Chụp ảnh từng bước.
//
// Chạy:  node tool/codomino-check.js        (ảnh lưu ở tool-out/codomino/)
// Cần Playwright (npm i -D playwright && npx playwright install chromium nếu máy chưa có).
// Thoát mã 1 nếu có lỗi JavaScript hoặc một bước không ra đúng kết quả.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'codomino');
fs.mkdirSync(OUT, { recursive: true });
const IGNORE = [/navigator\.vibrate/i, /play\(\) failed|user didn't interact|NotAllowedError/i, /fetch|Failed to load resource|ERR_/i];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.m4a': 'audio/mp4' };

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

// Đánh một lượt của người bằng nút thật. Trả về 'play' | 'draw' | 'wait' | 'over'
async function step(page) {
  const st = await page.evaluate(() => {
    const G = window.__codomino, S = G.S;
    if (!S) return { k: 'none' };
    if (S.over) return { k: 'over' };
    if (!G.myTurn()) return { k: 'wait' };
    const mv = Domino.legal(S, 0);
    if (!mv.length) return { k: 'draw', can: Domino.canDraw(S) };
    const cnt = {}; for (const m of mv) cnt[m.id] = (cnt[m.id] || 0) + 1;
    const single = mv.find(m => cnt[m.id] === 1);
    return { k: 'play', id: (single || mv[0]).id, two: !single };
  });
  if (st.k === 'play') {
    await page.click('.ht[data-id="' + st.id + '"]');
    if (st.two) {
      await page.waitForTimeout(500);
      const pts = await page.evaluate(() => window.__codomino.ghostPts());
      if (!pts.length) throw new Error('quân khớp hai đầu nhưng không hiện chỗ đặt');
      await page.mouse.click(pts[0].x, pts[0].y);
      return 'two';
    }
    return 'play';
  }
  if (st.k === 'draw') { if (st.can) await page.click('#drawB'); return 'draw'; }
  return st.k;
}

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();
  const SIZES = [{ w: 390, h: 844 }, { w: 360, h: 640 }, { w: 1366, h: 768, desk: 1, full: 1 }, { w: 1920, h: 1080, desk: 1 }];
  let bad = 0;
  const fail = (tag, msg) => { bad++; console.log(tag, 'LỖI:', msg); };
  for (const sz of SIZES) {
    const tag = sz.w + 'x' + sz.h;
    const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, isMobile: !sz.desk, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { window.__codominoFast = 1; try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); localStorage.setItem('codomino_v1', JSON.stringify({ snd: 0 })); } catch (e) {} });
    const page = await ctx.newPage();
    const errs = new Set();
    page.on('pageerror', e => errs.add(String(e.message).slice(0, 200)));
    page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(re => re.test(m.text()))) errs.add(m.text().slice(0, 200)); });
    const shot = n => page.screenshot({ path: path.join(OUT, tag + '-' + n + '.png') });
    const odd = async (where) => {
      const o = await page.evaluate(() => {
        const f = document.querySelector('footer.tbFooter'), fr = f && f.getBoundingClientRect();
        let hit = 0; if (fr) for (const b of document.querySelectorAll('.ht,.drawb')) { const r = b.getBoundingClientRect(); if (r.width && r.bottom > fr.top + 2 && r.top < fr.bottom && r.right > fr.left && r.left < fr.right) hit++; }
        return { over: document.documentElement.scrollWidth > innerWidth + 1, txt: /\b(undefined|NaN|null)\b/.test(document.body.innerText), foot: !!(f && /developed by Tran Gia Bao/.test(f.textContent)), hit };
      });
      if (o.over) fail(tag, where + ': tràn ngang');
      if (o.txt) fail(tag, where + ': chữ lạ trên màn hình');
      if (!o.foot) fail(tag, where + ': mất footer');
      if (o.hit) fail(tag, where + ': quân trên tay đè lên footer');
    };

    // trang chủ có game mới
    if (sz.w === 390 || sz.w === 1366) {
      await page.goto(base + 'index.html'); await page.waitForTimeout(1500);
      // bỏ qua đoạn mở đầu nếu có
      const skip = page.getByText(/bỏ qua/i).first();
      if (await skip.isVisible().catch(() => false)) { await skip.click().catch(() => {}); await page.waitForTimeout(1500); }
      const has = await page.evaluate(() => !!document.querySelector('#codomino'));
      if (!has) fail(tag, 'trang chủ không có nút Cờ Domino');
      await shot('0-trang-chu');
      await page.evaluate(() => { const b = document.querySelector('#hFeed [data-id="codomino"]') || document.querySelector('#codomino'); if (b) b.scrollIntoView({ block: 'center' }); });
      await page.waitForTimeout(800); await shot('0b-nut-game');
    }

    await page.goto(base + 'game/codomino.html'); await page.waitForTimeout(1200);
    await shot('1-menu'); await odd('menu');
    await page.click('.rules summary'); await page.waitForTimeout(200); await shot('1b-luat');
    await page.click('.rules summary');

    // mức Khó: chơi hết ván
    await page.click('.mb[data-m="kho"]'); await page.waitForTimeout(1500);
    await shot('2-vao-van'); await odd('vào ván');
    // chạm quân không nối được / bốc khi còn nước
    await page.waitForFunction(() => window.__codomino.myTurn(), null, { timeout: 15000 }).catch(() => {});
    const probe = await page.evaluate(() => { const S = window.__codomino.S; if (!S || !S.line.length) return null; const ok = new Set(Domino.legal(S, 0).map(m => m.id)); const badId = S.hands[0].find(id => !ok.has(id)); return { badId, any: ok.size > 0 }; });
    if (probe && probe.badId != null) {
      await page.click('.ht[data-id="' + probe.badId + '"]'); await page.waitForTimeout(250);
      const t = await page.textContent('#toast'); if (!/không nối được/.test(t)) fail(tag, 'chạm quân sai không báo');
      await shot('3-quan-sai');
    }
    if (probe && probe.any) { await page.click('#drawB'); await page.waitForTimeout(200); const t = await page.textContent('#toast'); if (!/còn quân/.test(t)) fail(tag, 'bốc khi còn nước không bị chặn'); }

    let shotLong = false, moves = 0, draws = 0, twos = 0, shotMid = false, hands = 0, guard = 0;
    const maxHands = sz.full ? 40 : 1;
    while (hands < maxHands && guard++ < 4000) {
      const r = await step(page);
      if (r === 'play' || r === 'two') { moves++; if (r === 'two') twos++; }
      if (r === 'draw') draws++;
      if (moves === 4 && !shotMid) { shotMid = true; await page.waitForTimeout(400); await shot('4-giua-van'); await odd('giữa ván'); }
      // khi bàn đứng yên: quân trên bàn không được chồng lên nhau và không ra ngoài khung
      if (r === 'wait' || r === 'play') {
        const chk = await page.evaluate(() => { const G = window.__codomino; if (!G.idle()) return null; const R = G.rects(), c = document.getElementById('cv'); let ov = 0, out = 0;
          for (let i = 0; i < R.length; i++) { const a = R[i]; if (a[0] < -2 || a[1] < -2 || a[2] > c.clientWidth + 2 || a[3] > c.clientHeight + 2) out++;
            for (let j = i + 1; j < R.length; j++) { const b = R[j]; if (a[0] < b[2] - 2 && b[0] < a[2] - 2 && a[1] < b[3] - 2 && b[1] < a[3] - 2) ov++; } }
          return { ov, out, n: R.length }; });
        if (chk && chk.ov) { fail(tag, 'quân trên bàn chồng lên nhau (' + chk.n + ' quân)'); await shot('loi-chong-' + chk.n); }
        if (chk && chk.out) { fail(tag, 'quân ra ngoài bàn (' + chk.n + ' quân)'); await shot('loi-ngoai-' + chk.n); }
        if (chk && chk.n >= 10 && !shotLong) { shotLong = true; await shot('4b-day-dai'); }
      }
      if (r === 'over') {
        await page.waitForSelector('#modal.on', { timeout: 8000 });
        hands++;
        if (hands === 1) { await page.waitForTimeout(500); await shot('5-het-van'); await odd('hết ván'); }
        const matchOver = await page.evaluate(() => /trận/.test(document.querySelector('#card h2').textContent));
        if (matchOver) { await shot('6-het-tran'); break; }
        if (hands < maxHands) { await page.click('#card .btn'); await page.waitForTimeout(300); }
      }
      await page.waitForTimeout(r === 'wait' ? 60 : 160);
    }
    const sc = await page.evaluate(() => window.__codomino.score);
    console.log(tag, `Khó: ${hands} ván, ${moves} nước (${twos} lần chọn đầu), ${draws} lần bốc, tỉ số ${sc[0]}-${sc[1]}`);
    if (!hands) fail(tag, 'không chơi hết được ván');
    if (sz.full) {
      const done = await page.evaluate(() => /trận/.test(document.querySelector('#card h2').textContent));
      if (!done) fail(tag, 'không chơi hết được trận');
      else {
        await page.click('#card .btn.alt'); await page.waitForTimeout(800);
        const rec = await page.textContent('#r-kho'); if (!/Thắng|Thua/.test(rec)) fail(tag, 'menu không ghi kết quả trận');
        await shot('7-menu-sau-tran');
      }
    } else {
      await page.click('#card .btn'); await page.waitForTimeout(1500);
      // bỏ trận giữa chừng
      await page.click('#back'); await page.waitForSelector('#modal.on'); await shot('7-bo-tran');
      await page.click('#card .btn:not(.alt)'); await page.waitForTimeout(700);
      const rec = await page.textContent('#r-kho'); if (!/Thua 1/.test(rec)) fail(tag, 'bỏ trận không tính thua');
    }

    // Siêu khó: đồng hồ 15 giây, hết giờ tự đánh
    if (!sz.desk || sz.w === 1366) {
      await page.click('.mb[data-m="skho"]');
      await page.waitForFunction(() => window.__codomino.myTurn(), null, { timeout: 30000 }).catch(() => fail(tag, 'Siêu khó: không tới lượt người'));
      await page.waitForTimeout(1200);
      const on = await page.evaluate(() => document.getElementById('clockr').classList.contains('on'));
      if (!on) fail(tag, 'Siêu khó: không hiện đồng hồ');
      await shot('8-sieu-kho');
      const before = await page.evaluate(() => window.__codomino.S.log.filter(e => e.p === 0).length);
      await page.waitForTimeout(15500);
      const after = await page.evaluate(() => window.__codomino.S.log.filter(e => e.p === 0).length);
      if (after === before) fail(tag, 'Siêu khó: hết giờ không tự đánh hay bốc');
      await shot('9-het-gio');
    }
    for (const e of errs) fail(tag, 'lỗi JS: ' + e);
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(bad ? `\n${bad} lỗi.` : '\nKhông có lỗi.');
  process.exitCode = bad ? 1 : 0;
})();
