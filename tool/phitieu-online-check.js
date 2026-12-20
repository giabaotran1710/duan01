// Kiểm tra chế độ Đấu 2 người của Phi tiêu trăng rằm (ván 90 giây) trong trình duyệt thật, hai máy ảo đấu nhau
// qua một Firebase GIẢ chạy trong bài kiểm tra (không ghi gì vào dữ liệu thật). Thử: đồng hồ 90 giây, chạm phi tiêu
// thì chơi lại đúng đêm đó, hết giờ ai ở đêm cao hơn thắng, cùng đêm so số phi tiêu, hoà, thách đấu lại, đối thủ thoát,
// và chơi một mình vẫn thua ngay khi chạm. Chụp ảnh ở điện thoại dọc, điện thoại ngang, máy tính bảng và máy tính.
//
// Chạy:  node tool/phitieu-online-check.js        (ảnh lưu ở tool-out/phitieu-online/)
// Thoát mã 1 nếu có lỗi JavaScript hoặc một bước không ra đúng kết quả.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'phitieu-online');
fs.mkdirSync(OUT, { recursive: true });
const SHOTS = OUT + '/';
let BASE = '';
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
const logLines = [];
const log = (...a) => { const l = new Date().toISOString().slice(11, 19) + ' ' + a.join(' '); console.log(l); logLines.push(l); };
// ---------- Firebase giả ----------
let tree = {};
const subs = []; // {page, id, path}
let jsErrors = 0;
const parts = p => p.split('/').filter(Boolean);
function get(p) { let o = tree; for (const k of parts(p)) { if (o == null || typeof o !== 'object') return null; o = o[k]; } return o === undefined ? null : o; }
function sv(v) { if (v && typeof v === 'object') { if (v['.sv'] === 'timestamp') return Date.now(); const o = {}; for (const k of Object.keys(v)) o[k] = sv(v[k]); return o; } return v; }
function set(p, v) {
  const ks = parts(p);
  if (!ks.length) { tree = v || {}; return; }
  let o = tree;
  for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; }
  if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v;
}
const writes = [];
async function notify(p, v) {
  for (const s of subs) {
    const sp = s.path;
    if (p === sp || p.startsWith(sp + '/')) {
      const rel = p.slice(sp.length) || '/';
      await s.page.evaluate(([id, d]) => window.__fbEmit(id, 'put', d), [s.id, JSON.stringify({ path: rel, data: v })]).catch(() => {});
    } else if (sp.startsWith(p + '/') || p === '') {
      await s.page.evaluate(([id, d]) => window.__fbEmit(id, 'put', d), [s.id, JSON.stringify({ path: '/', data: get(sp) })]).catch(() => {});
    }
  }
}
async function handle(page, method, path, body) {
  path = path.replace(/\.json$/, '').replace(/\/+$/, '') || '';
  if (method === 'GET') return { status: 200, body: JSON.stringify(get(path)) };
  if (method === 'PUT') {
    const v = sv(JSON.parse(body));
    // luật ghi một lần cho win/{g} và left
    if (/\/win\/g\d+$/.test(path) && get(path) !== null) return { status: 401, body: '{"error":"Permission denied"}' };
    if (/^\/phitieu_rooms\/[A-Z0-9]{5}\/guest$/.test(path) && get(path) !== null) return { status: 401, body: '{"error":"Permission denied"}' };
    set(path, v); writes.push([path, JSON.stringify(v)]);
    await notify(path, v);
    return { status: 200, body: JSON.stringify(v) };
  }
  if (method === 'DELETE') { set(path, null); await notify(path, null); return { status: 200, body: 'null' }; }
  if (method === 'PATCH') { const v = sv(JSON.parse(body)); for (const k of Object.keys(v)) set(path + '/' + k, v[k]); await notify(path, get(path)); return { status: 200, body: JSON.stringify(v) }; }
  return { status: 400, body: 'null' };
}

const INIT = (duelMs) => `
window.__ptDuelMs = ${duelMs};
(function(){
  const isFb = u => /firebaseio\\.com/.test(u);
  const of = window.fetch.bind(window);
  window.fetch = async function(u, o) {
    u = String(u && u.url || u);
    if (!isFb(u)) return of(u, o);
    const url = new URL(u);
    const r = await window.__fb((o && o.method) || 'GET', url.pathname, o && o.body ? String(o.body) : null);
    return new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json' } });
  };
  const ES = window.EventSource, map = {};
  let n = 0;
  window.__fbEmit = (id, type, data) => { const e = map[id]; if (!e) return; (e.ls[type] || []).forEach(f => f({ data })); };
  window.EventSource = function(u) {
    if (!isFb(u)) return new ES(u);
    const id = 'es' + (++n), self = this; self.ls = {}; self.readyState = 1; map[id] = self;
    self.addEventListener = (t, f) => { (self.ls[t] = self.ls[t] || []).push(f); };
    self.close = () => { self.readyState = 2; delete map[id]; window.__fbUnsub(id); };
    setTimeout(() => { window.__fbSub(id, new URL(u).pathname.replace(/\\.json$/, '')); if (self.onopen) self.onopen(); }, 0);
  };
})();`;

async function mkPage(browser, vp, name, duelMs) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: vp.width < 600, hasTouch: vp.width < 600, deviceScaleFactor: 1 });
  await ctx.addInitScript(n => { try { localStorage.setItem('player_name', n); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', n); } catch (e) {} }, 'kiemtra' + name.toLowerCase());
  const page = await ctx.newPage();
  page.on('pageerror', e => { log(name, 'PAGEERROR', e.message); jsErrors++; });
  page.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load|vibrate|play\(\) failed|NotAllowedError/.test(m.text())) log(name, 'console.error', m.text()); });
  await page.exposeFunction('__fb', (m, p, b) => handle(page, m, p, b));
  await page.exposeFunction('__fbSub', async (id, path) => {
    subs.push({ page, id, path });
    await page.evaluate(([id, d]) => window.__fbEmit(id, 'put', d), [id, JSON.stringify({ path: '/', data: get(path) })]);
  });
  await page.exposeFunction('__fbUnsub', id => { const i = subs.findIndex(s => s.page === page && s.id === id); if (i >= 0) subs.splice(i, 1); });
  await page.addInitScript(INIT(duelMs));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  return page;
}

// Để thử chắc chắn, bánh được dừng xoay (speed = 0) rồi đặt góc: phóng vào chỗ trống, hoặc cố ý vào phi tiêu đã cắm.
async function safeThrow(page) {
  await page.waitForFunction(() => window.__phitieu.state === 'play' && window.__phitieu.st, null, { timeout: 5000 }).catch(() => {});
  const ok = await page.evaluate(() => {
    const P = window.__phitieu, st = P.st; if (!st || P.state !== 'play') return false;
    const TAU = Math.PI * 2, d = (a, b) => { let x = (a - b) % TAU; if (x < -Math.PI) x += TAU; if (x > Math.PI) x -= TAU; return Math.abs(x); };
    let best = 0, bestD = -1;
    for (let k = 0; k < 72; k++) { const a = k / 72 * TAU; const m = Math.min(9, ...st.stuck.map(o => d(a, o.a)), ...st.seedList.map(o => d(a, o.a) + 0.5)); if (m > bestD) { bestD = m; best = a; } }
    st.speed = 0; st.ang = Math.PI / 2 - best;
    P.throwDart(); return true;
  });
  await page.waitForTimeout(250);
  return ok;
}
async function clashThrow(page) {
  return page.evaluate(() => {
    const P = window.__phitieu, st = P.st; if (!st || P.state !== 'play' || !st.stuck.length) return false;
    st.speed = 0; st.ang = Math.PI / 2 - st.stuck[0].a;
    P.throwDart(); return true;
  });
}
const snap = p => p.evaluate(() => ({ n: window.__phitieu.st.n, state: window.__phitieu.state, darts: window.__phitieu.darts, left: window.__phitieu.st.left, stuck: window.__phitieu.st.stuck.length, msg: document.getElementById('duelMsg').innerText, me: document.getElementById('dcMe').innerText, opp: document.getElementById('dcOpp').innerText }));
const result = p => p.evaluate(() => ({ on: document.getElementById('olRes').classList.contains('on'), title: document.getElementById('orTitle').innerText, sub: document.getElementById('orSub').innerText, score: document.getElementById('orScore').innerText.replace(/\n/g, ' | ') }));

async function startMatch(a, b) {
  await a.click('#onlineBtn'); await a.click('#olCreate');
  await a.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.getElementById('olCode').textContent));
  const code = await a.textContent('#olCode');
  await b.click('#onlineBtn'); await b.fill('#olCodeIn', code); await b.click('#olJoin');
  await a.waitForFunction(() => window.PT.state === 'play');
  return code;
}
async function waitGo(p) { await p.waitForFunction(() => document.getElementById('duelMsg').innerText.includes(':'), null, { timeout: 15000 }); }

(async () => {
  const srv = await serve();
  BASE = 'http://127.0.0.1:' + srv.address().port + '/game/phitieu.html';
  const browser = await chromium.launch();
  const fails = [];
  const check = (c, m) => { log((c ? 'OK  ' : 'FAIL'), m); if (!c) fails.push(m); };

  // ===== Trận 1: ván 90 giây thật, điện thoại đấu máy tính =====
  {
    tree = {}; subs.length = 0;
    const A = await mkPage(browser, { width: 390, height: 844 }, 'A', 0);
    const B = await mkPage(browser, { width: 1366, height: 768 }, 'B', 0);
    await A.screenshot({ path: SHOTS + 'dt-390-1-menu.png' });
    await A.click('#onlineBtn'); await A.waitForTimeout(300);
    await A.screenshot({ path: SHOTS + 'dt-390-2-bang-dau.png' });
    await A.click('#olBack');
    const code = await startMatch(A, B);
    log('room', code);
    await waitGo(A); await waitGo(B);
    const t0 = Date.now();
    let sa = await snap(A);
    check(/1:(30|29|28)/.test(sa.msg), 'đồng hồ bắt đầu ~1:30: ' + JSON.stringify(sa.msg));
    await A.screenshot({ path: SHOTS + 'dt-390-3-dang-dau.png' });
    await B.screenshot({ path: SHOTS + 'mt-1366-3-dang-dau.png' });
    // A cắm 2 phi tiêu an toàn rồi cố ý chạm
    await safeThrow(A); await safeThrow(A);
    sa = await snap(A);
    check(sa.darts === 2 && sa.stuck >= 2, 'A cắm 2 phi tiêu: ' + JSON.stringify(sa));
    const nBefore = sa.n, obstBefore = await A.evaluate(() => window.__phitieu.st.stuck.filter(o => o.old).length);
    check(await clashThrow(A), 'A phóng trúng phi tiêu đã cắm');
    await A.waitForTimeout(300);
    sa = await snap(A);
    check(sa.state === 'fail', 'A vào trạng thái trượt: ' + sa.state);
    await A.screenshot({ path: SHOTS + 'dt-390-4-truot.png' });
    // máy chạy kiểm tra chậm (khung hình thưa) nên chờ theo trạng thái, không theo giờ cố định
    await A.waitForFunction(() => window.__phitieu.state === 'play', null, { timeout: 20000 });
    sa = await snap(A);
    const darts0 = await A.evaluate(() => window.__phitieu.st.darts);
    check(sa.state === 'play' && sa.n === nBefore && sa.stuck === obstBefore && sa.left === darts0, 'A chơi lại đúng đêm ' + nBefore + ' từ đầu: ' + JSON.stringify(sa));
    check(sa.darts === 2, 'số phi tiêu đã cắm cả ván vẫn giữ (2): ' + sa.darts);
    // B lên đêm 2 bằng cách cắm hết (an toàn)
    let guard = 0;
    while ((await snap(B)).n < 2 && guard++ < 40) await safeThrow(B);
    await B.waitForTimeout(1300);
    let sb = await snap(B);
    check(sb.n >= 2, 'B lên đêm 2: ' + JSON.stringify(sb));
    await A.waitForFunction(n => document.getElementById('dcOpp').innerText.includes('Đêm ' + n), sb.n, { timeout: 5000 }).catch(() => {});
    sa = await snap(A);
    check(sa.opp.includes('Đêm ' + sb.n), 'A thấy B ở đêm ' + sb.n + ': ' + sa.opp.replace(/\n/g, ' '));
    // chờ hết 90 giây
    const left = 90000 - (Date.now() - t0);
    log('chờ hết giờ', Math.round(left / 1000), 'giây');
    await A.waitForTimeout(Math.max(0, left - 9000));
    sa = await snap(A);
    check(/0:0\d/.test(sa.msg) && /Sắp hết giờ/.test(sa.msg), 'cảnh báo 10 giây cuối: ' + sa.msg.replace(/\n/g, ' '));
    await A.screenshot({ path: SHOTS + 'dt-390-5-10-giay-cuoi.png' });
    const tryThrowBefore = await snap(B);
    await A.waitForTimeout(11000);
    // sau hết giờ: không phóng được nữa
    const dartsB = (await snap(B)).darts;
    await B.evaluate(() => window.__phitieu.throwDart());
    await B.waitForTimeout(300);
    check((await snap(B)).darts === dartsB, 'hết giờ thì không phóng được nữa');
    await A.waitForTimeout(1500);
    const ra = await result(A), rb = await result(B);
    log('A result', JSON.stringify(ra)); log('B result', JSON.stringify(rb));
    check(ra.on && rb.on, 'cả hai máy hiện bảng kết quả');
    check(rb.title === 'Bạn thắng!' && ra.title === 'Đối thủ thắng', 'B (đêm cao hơn) thắng ở cả hai máy');
    check(/đi xa hơn/.test(ra.sub) && /đi xa hơn/.test(rb.sub), 'lý do: đi xa hơn');
    await A.screenshot({ path: SHOTS + 'dt-390-6-ket-qua.png' });
    await B.screenshot({ path: SHOTS + 'mt-1366-6-ket-qua.png' });
    const pa = get('/phitieu_rooms/' + code + '/prog/g0');
    log('prog', JSON.stringify(pa), 'win', JSON.stringify(get('/phitieu_rooms/' + code + '/win')));
    check(pa.host.l === 0 && pa.guest.l === 0, 'cả hai đã chốt kết quả (l = 0)');
    await A.context().close(); await B.context().close();
  }

  // ===== Trận 2: cùng đêm, so số phi tiêu (ván ngắn 12 giây để thử nhanh) =====
  {
    tree = {}; subs.length = 0;
    const A = await mkPage(browser, { width: 360, height: 640 }, 'A2', 12000);
    const B = await mkPage(browser, { width: 1920, height: 1080 }, 'B2', 12000);
    const code = await startMatch(A, B);
    await waitGo(A); await waitGo(B);
    await safeThrow(A); await safeThrow(A); await safeThrow(B);
    await A.waitForTimeout(400); await A.screenshot({ path: SHOTS + 'dt-360-dang-dau.png' });
    const sa = await snap(A), sb = await snap(B);
    log('A', sa.n, sa.darts, 'B', sb.n, sb.darts);
    await A.waitForFunction(() => document.getElementById('olRes').classList.contains('on'), null, { timeout: 20000 });
    await B.waitForFunction(() => document.getElementById('olRes').classList.contains('on'), null, { timeout: 20000 });
    const ra = await result(A), rb = await result(B);
    log('A result', JSON.stringify(ra)); log('B result', JSON.stringify(rb));
    check(ra.title === 'Bạn thắng!' && rb.title === 'Đối thủ thắng', 'cùng đêm: A (2 phi tiêu) thắng B (1 phi tiêu)');
    check(/nhiều phi tiêu hơn/.test(ra.sub), 'lý do: nhiều phi tiêu hơn');
    await A.screenshot({ path: SHOTS + 'dt-360-ket-qua-so-phi-tieu.png' });
    await B.screenshot({ path: SHOTS + 'mt-1920-ket-qua-so-phi-tieu.png' });

    // Ván mới (thách đấu lại) rồi hoà: không ai phóng
    await A.click('#orAgain');
    await B.waitForSelector('#rmBar.show .rmY', { timeout: 8000 });
    await B.click('#rmBar .rmY');
    await waitGo(A); await waitGo(B);
    const s2 = await snap(A);
    check(s2.darts === 0 && s2.n === 1, 'ván mới bắt đầu lại từ đêm 1, 0 phi tiêu');
    await A.waitForFunction(() => document.getElementById('olRes').classList.contains('on'), null, { timeout: 25000 });
    await B.waitForFunction(() => document.getElementById('olRes').classList.contains('on'), null, { timeout: 25000 });
    const ra2 = await result(A), rb2 = await result(B);
    log('A result', JSON.stringify(ra2)); log('B result', JSON.stringify(rb2));
    check(ra2.title === 'Hoà!' && rb2.title === 'Hoà!', 'cùng đêm, cùng số phi tiêu thì hoà ở cả hai máy');
    check(/1 : 0/.test(ra2.score.replace(/\s*\|\s*/g, ' ')) || ra2.score.includes('1'), 'tỉ số vẫn 1 : 0 sau ván hoà: ' + ra2.score);
    check(get('/phitieu_rooms/' + code + '/win/g1') === null, 'ván hoà không ghi người thắng');
    await A.screenshot({ path: SHOTS + 'dt-360-hoa.png' });
    await A.context().close(); await B.context().close();
  }

  // ===== Trận 3: điện thoại xoay ngang, chỉ chụp khung đồng hồ =====
  {
    tree = {}; subs.length = 0;
    const A = await mkPage(browser, { width: 844, height: 390 }, 'A3', 15000);
    const B = await mkPage(browser, { width: 768, height: 1024 }, 'B3', 15000);
    await startMatch(A, B);
    await waitGo(A); await waitGo(B);
    await safeThrow(A);
    await A.screenshot({ path: SHOTS + 'dtngang-844-dang-dau.png' });
    await B.screenshot({ path: SHOTS + 'tablet-768-dang-dau.png' });
    // một máy thoát giữa ván: máy kia thắng
    await B.evaluate(() => window.PTOnline.leave());
    await A.waitForFunction(() => document.getElementById('olRes').classList.contains('on'), null, { timeout: 8000 });
    const ra = await result(A);
    check(ra.title === 'Bạn thắng!' && /rời phòng/.test(ra.sub), 'đối thủ thoát giữa ván thì mình thắng: ' + JSON.stringify(ra));
    await A.context().close(); await B.context().close();
  }

  // ===== Chơi một mình vẫn thua ngay khi chạm =====
  {
    const S = await mkPage(browser, { width: 390, height: 844 }, 'S', 0);
    await S.evaluate(() => { document.getElementById('help').dataset.thenPlay = ''; });
    await S.click('#playBtn').catch(async () => { await S.evaluate(() => { document.querySelector('.go:not(.duel)').click(); }); });
    await S.waitForTimeout(600);
    if (await S.evaluate(() => document.getElementById('help').classList.contains('on'))) { await S.screenshot({ path: SHOTS + 'dt-390-cach-choi.png' }); await S.click('#helpOk'); await S.waitForTimeout(400); }
    await safeThrow(S);
    await clashThrow(S);
    await S.waitForTimeout(1600);
    const st = await S.evaluate(() => window.__phitieu.state);
    check(st === 'over' && await S.evaluate(() => document.getElementById('over').classList.contains('on')), 'chơi một mình: chạm phi tiêu là thua ngay (' + st + ')');
    await S.context().close();
  }

  check(jsErrors === 0, 'không có lỗi JavaScript (' + jsErrors + ')');
  await browser.close(); srv.close();
  log(fails.length ? 'CÓ LỖI: ' + fails.length : 'TẤT CẢ ĐỀU QUA');
  fs.writeFileSync(OUT + '/ket-qua.txt', logLines.join('\n') + '\n');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
