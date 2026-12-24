// Kiểm tra Cờ Domino trong trình duyệt thật (Chromium của Playwright) ở điện thoại dọc, điện thoại nhỏ và máy tính.
// Bấm nút thật: chọn mức, chạm quân trên tay để đánh, bấm Bốc khi hết nước, chọn đầu khi quân khớp cả hai đầu,
// chơi hết ván (và hết trận ở máy tính), bỏ trận giữa chừng. Online: hai trình duyệt vào sảnh qua một Firebase GIẢ
// (không ghi gì vào dữ liệu thật), ngồi cùng bàn, chơi hết một ván, hết giờ tự đánh, một bên rời bàn. Chụp ảnh từng bước.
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


// ---------- Firebase giả cho phần Online ----------
let fbTree = {};
const fbSubs = [];
const fparts = p => p.split('/').filter(Boolean);
function fget(p) { let o = fbTree; for (const k of fparts(p)) { if (o == null || typeof o !== 'object') return null; o = o[k]; } return o === undefined ? null : o; }
function fsv(v) { if (v && typeof v === 'object') { if (v['.sv'] === 'timestamp') return Date.now(); const o = {}; for (const k of Object.keys(v)) o[k] = fsv(v[k]); return o; } return v; }
function fset(p, v) { const ks = fparts(p); let o = fbTree; for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; } if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; }
async function fnotify(p, v) {
  for (const s of fbSubs.slice()) {
    if (p === s.path || p.startsWith(s.path + '/')) await s.page.evaluate(([id, d]) => window.__fbEmit(id, 'put', d), [s.id, JSON.stringify({ path: p.slice(s.path.length) || '/', data: v })]).catch(() => {});
    else if (s.path.startsWith(p + '/')) await s.page.evaluate(([id, d]) => window.__fbEmit(id, 'put', d), [s.id, JSON.stringify({ path: '/', data: fget(s.path) })]).catch(() => {});
  }
}
async function fhandle(method, path, body) {
  path = path.replace(/\.json$/, '').replace(/\/+$/, '');
  if (method === 'GET') return { status: 200, body: JSON.stringify(fget(path)) };
  if (method === 'PUT') {
    const v = fsv(JSON.parse(body));
    // giống luật thật: không chiếm ghế người khác đang ngồi; nước đi, rời bàn, đấu lại chỉ ghi một lần
    if (/^\/codomino_tables\/t[1-8]\/[ab]$/.test(path)) { const cur = fget(path); if (cur && v && cur.id !== v.id && Date.now() - cur.seen < 60000) return { status: 401, body: '{"error":"Permission denied"}' }; }
    if (/\/(mv\/m\d{3}|left|re\/[ab]|nx)$/.test(path) && fget(path) !== null) return { status: 401, body: '{"error":"Permission denied"}' };
    fset(path, v); await fnotify(path, v); return { status: 200, body: JSON.stringify(v) };
  }
  if (method === 'DELETE') { fset(path, null); await fnotify(path, null); return { status: 200, body: 'null' }; }
  return { status: 400, body: 'null' };
}
const FB_INIT = `(function(){
  const isFb = u => /firebaseio\\.com/.test(u);
  const of = window.fetch.bind(window);
  window.fetch = async function(u, o) {
    u = String(u && u.url || u);
    if (!isFb(u)) return of(u, o);
    const r = await window.__fb((o && o.method) || 'GET', new URL(u).pathname, o && o.body ? String(o.body) : null);
    return new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json' } });
  };
  const ES = window.EventSource, map = {}; let n = 0;
  window.__fbEmit = (id, type, data) => { const e = map[id]; if (!e) return; (e.ls[type] || []).forEach(f => f({ data })); };
  window.EventSource = function(u) {
    if (!isFb(u)) return new ES(u);
    const id = 'es' + (++n), self = this; self.ls = {}; self.readyState = 1; map[id] = self;
    self.addEventListener = (t, f) => { (self.ls[t] = self.ls[t] || []).push(f); };
    self.close = () => { self.readyState = 2; delete map[id]; window.__fbUnsub(id); };
    setTimeout(() => { window.__fbSub(id, new URL(u).pathname.replace(/\\.json$/, '')); if (self.onopen) self.onopen(); }, 0);
  };
})();`;
async function netPage(browser, base, vp, name, errs) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !vp.desk, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.route(/\/maint\/s[^?]*\.json/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: 'null' }));   // không theo bảng bảo trì đang chạy thật: kiểm chính game
  await ctx.addInitScript(n => { window.__codominoFast = 1; try { localStorage.setItem('player_name', n); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', n); localStorage.setItem('codomino_v1', JSON.stringify({ snd: 0 })); } catch (e) {} }, name);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.add(name + ': ' + String(e.message).slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(re => re.test(m.text()))) errs.add(name + ': ' + m.text().slice(0, 200)); });
  await page.exposeFunction('__fb', (m, p, b) => fhandle(m, p, b));
  await page.exposeFunction('__fbSub', async (id, path) => { fbSubs.push({ page, id, path }); await page.evaluate(([id, d]) => window.__fbEmit(id, 'put', d), [id, JSON.stringify({ path: '/', data: fget(path) })]); });
  await page.exposeFunction('__fbUnsub', id => { const i = fbSubs.findIndex(s => s.page === page && s.id === id); if (i >= 0) fbSubs.splice(i, 1); });
  await page.addInitScript(FB_INIT);
  await page.goto(base + 'game/codomino.html'); await page.waitForTimeout(1000);
  return { page, ctx };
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
    await ctx.route(/\/maint\/s[^?]*\.json/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: 'null' }));   // không theo bảng bảo trì đang chạy thật: kiểm chính game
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
    await page.click('.mb[data-m="ai"]'); await page.waitForTimeout(1500);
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
    console.log(tag, `Đấu với máy: ${hands} ván, ${moves} nước (${twos} lần chọn đầu), ${draws} lần bốc, tỉ số ${sc[0]}-${sc[1]}`);
    if (!hands) fail(tag, 'không chơi hết được ván');
    if (sz.full) {
      const done = await page.evaluate(() => /trận/.test(document.querySelector('#card h2').textContent));
      if (!done) fail(tag, 'không chơi hết được trận');
      else {
        await page.click('#card .btn.alt'); await page.waitForTimeout(800);
        const rec = await page.textContent('#r-ai'); if (!/Thắng|Thua/.test(rec)) fail(tag, 'menu không ghi kết quả trận');
        await shot('7-menu-sau-tran');
      }
    } else {
      await page.click('#card .btn'); await page.waitForTimeout(1500);
      // bỏ trận giữa chừng
      await page.click('#back'); await page.waitForSelector('#modal.on'); await shot('7-bo-tran');
      await page.click('#card .btn:not(.alt)'); await page.waitForTimeout(700);
      const rec = await page.textContent('#r-ai'); if (!/Thua 1/.test(rec)) fail(tag, 'bỏ trận không tính thua');
    }

    for (const e of errs) fail(tag, 'lỗi JS: ' + e);
    await ctx.close();
  }

  // ---------- Online: hai trình duyệt ngồi cùng bàn ----------
  {
    const errs = new Set();
    const A = await netPage(browser, base, { w: 390, h: 844 }, 'kiemtraan01', errs), B = await netPage(browser, base, { w: 1366, h: 768, desk: 1 }, 'kiemtrabinh02', errs);
    const pa = A.page, pb = B.page, tagA = 'online-390x844', tagB = 'online-1366x768';
    const shotA = n => pa.screenshot({ path: path.join(OUT, tagA + '-' + n + '.png') }), shotB = n => pb.screenshot({ path: path.join(OUT, tagB + '-' + n + '.png') });
    await pa.click('.mb[data-m="net"]'); await pb.click('.mb[data-m="net"]'); await pa.waitForTimeout(700);
    if (!(await pa.evaluate(() => document.getElementById('lobby').classList.contains('on')))) fail('online', 'không vào được sảnh');
    const words = await pa.evaluate(() => document.body.innerText);
    if (/Chơi ngay|Mã phòng|Tạo phòng/i.test(words)) fail('online', 'sảnh còn chữ Chơi ngay / Mã phòng / Tạo phòng');
    await shotA('1-sanh'); await shotB('1-sanh');
    await pa.click('.ch[data-t="t2"][data-s="a"]'); await pa.waitForTimeout(800);
    await shotA('2-da-ngoi'); await shotB('2-thay-nguoi-ngoi');
    const seen = await pb.textContent('.ch[data-t="t2"][data-s="a"]'); if (!/kiemtraan01/.test(seen)) fail('online', 'người khác không thấy ai đang ngồi');
    await pb.click('.ch[data-t="t2"][data-s="b"]');
    await pa.waitForFunction(() => document.getElementById('play').classList.contains('on'), null, { timeout: 10000 }).catch(() => fail('online', 'A không vào ván'));
    await pb.waitForFunction(() => document.getElementById('play').classList.contains('on'), null, { timeout: 10000 }).catch(() => fail('online', 'B không vào ván'));
    await pa.waitForTimeout(1500); await shotA('3-vao-van'); await shotB('3-vao-van');
    const same = await Promise.all([pa, pb].map(p => p.evaluate(() => { const S = window.__codomino.S; return S ? [S.hands[0].slice().sort((x, y) => x - y).join(), S.hands[1].length] : null; })));
    const oppA = await pb.evaluate(() => window.__codomino.S && window.__codomino.S.hands[1].slice().sort((x, y) => x - y).join());
    if (!same[0] || same[0][0] !== oppA) fail('online', 'hai máy chia bài không khớp');
    // chơi hết ván đầu bằng nút thật ở cả hai máy
    let n = 0, mid = false, sawA = false, sawB = false;
    for (let i = 0; i < 1500 && !(sawA && sawB); i++) {
      const r1 = await step(pa), r2 = await step(pb);
      if (r1 === 'play' || r2 === 'play' || r1 === 'two' || r2 === 'two') n++;
      if (n === 5 && !mid) { mid = true; await pa.waitForTimeout(500); await shotA('4-giua-van'); await shotB('4-giua-van');
        const la = await pa.evaluate(() => window.__codomino.S.line.map(t => t.id).join()), lb = await pb.evaluate(() => window.__codomino.S.line.map(t => t.id).join());
        if (la !== lb) fail('online', 'dãy quân hai máy khác nhau'); }
      if (!sawA && await pa.evaluate(() => document.getElementById('modal').classList.contains('on'))) { sawA = true; await shotA('5-het-van'); }
      if (!sawB && await pb.evaluate(() => document.getElementById('modal').classList.contains('on'))) { sawB = true; await shotB('5-het-van'); }
      await pa.waitForTimeout(100);
    }
    if (!(sawA && sawB)) fail('online', 'không chơi hết được ván đầu');
    else {
      const sa = await pa.evaluate(() => window.__codomino.score), sb = await pb.evaluate(() => window.__codomino.score);
      if (sa[0] !== sb[1] || sa[1] !== sb[0]) fail('online', 'điểm hai máy khác nhau: ' + sa + ' / ' + sb);
      console.log('Online: ván đầu ' + n + ' nước, điểm ' + sa.join('-'));
    }
    // ván sau tự bắt đầu; để hết 20 giây không bấm gì thì máy phải tự đánh hoặc tự bốc
    await pa.waitForFunction(() => !document.getElementById('modal').classList.contains('on') && window.__codomino.S && !window.__codomino.S.over, null, { timeout: 15000 }).catch(() => fail('online', 'không tự sang ván sau'));
    let who = null;
    for (let i = 0; i < 100 && !who; i++) { if (await pa.evaluate(() => window.__codomino.myTurn())) who = pa; else if (await pb.evaluate(() => window.__codomino.myTurn())) who = pb; else await pa.waitForTimeout(150); }
    if (!who) { fail('online', 'không tới lượt ai'); who = pa; }
    const c0 = await who.evaluate(() => window.__codomino.NET.applied);
    await who.waitForTimeout(1500); await (who === pa ? shotA : shotB)('6-dong-ho');
    await who.waitForTimeout(20500);
    const c1 = await who.evaluate(() => window.__codomino.NET ? window.__codomino.NET.applied : -1);
    if (!(c1 > c0)) fail('online', 'hết 20 giây không tự đánh');
    // A rời bàn giữa trận: B thắng, A về sảnh và ghế được trả
    await pa.waitForTimeout(800);
    await pa.click('#back'); await pa.waitForSelector('#modal.on');
    await pa.click('#card .btn:not(.alt)'); await pa.waitForTimeout(1500);
    if (!(await pa.evaluate(() => document.getElementById('lobby').classList.contains('on')))) fail('online', 'rời bàn không về sảnh');
    await pb.waitForSelector('#modal.on', { timeout: 8000 }).catch(() => {});
    const msg = await pb.textContent('#card h2').catch(() => '');
    if (!/rời bàn/.test(msg)) fail('online', 'đối thủ rời bàn mà không báo');
    await shotA('7-ve-sanh'); await shotB('7-doi-thu-roi');
    const t2 = fget('/codomino_tables/t2');
    if (t2 && t2.a) fail('online', 'rời bàn mà ghế vẫn giữ');
    for (const e of errs) fail('online', 'lỗi JS: ' + e);
    await A.ctx.close(); await B.ctx.close();
  }
  await browser.close(); srv.close();
  console.log(bad ? `\n${bad} lỗi.` : '\nKhông có lỗi.');
  process.exitCode = bad ? 1 : 0;
})();
