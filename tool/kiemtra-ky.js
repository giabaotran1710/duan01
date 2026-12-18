// Kiểm tra kỹ hai game Đẩy hộp (game/dayhop.html) và Bắn phá virus (game/dungsidietvirus.html)
// trong Chromium thật (Playwright) ở nhiều khổ màn hình: điện thoại dọc, điện thoại ngang, máy tính bảng, máy tính.
// Đẩy hộp: giải màn 1 theo lời giải ít bước nhất (vuốt bằng ngón tay giả lập / phím mũi tên), chạm nền bảng thắng,
//          hoàn tác, chọn màn khi có nhiều màn, thử thách ngày, màn chia sẻ, âm thanh, đo thời gian mỗi bước.
// Bắn phá virus: bắt đầu, kéo xe, đo khung hình/giây, đè vùng HUD, mở bảng nâng cấp (có dừng ván không),
//          giữ nút nâng cấp, chờ thua, đếm lần gửi điểm, chơi lại.
// Chạy: node tool/kiemtra-ky.js [dayhop|virus]   (ảnh và ket-qua.json ở tool-out/kiemtra-ky/)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'kiemtra-ky');
fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[2] || 'all';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg' };
const IGNORE = [/navigator\.vibrate/i, /play\(\) failed|user didn't interact|NotAllowedError/i, /Failed to load resource/i, /127\.0\.0\.1:9/];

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

// Bộ giải của chính game (level-worker.js) chạy trong Node: trả chuỗi bước L/R/U/D ít bước nhất
function makeSolver() {
  const src = fs.readFileSync(path.join(ROOT, 'game', 'level-worker.js'), 'utf8');
  const msgs = [];
  const ctx = { self: { postMessage: m => msgs.push(m) }, console, Date, Math, Set, Map, Array, Object, JSON, Infinity, performance: { now: () => Date.now() } };
  vm.createContext(ctx); vm.runInContext(src, ctx);
  return (map) => {
    msgs.length = 0; let player; const boxes = [], targets = [];
    map.forEach((row, r) => row.split('').forEach((ch, c) => { const k = r + ',' + c;
      if (ch === '@' || ch === '+') player = { r, c }; if (ch === '$' || ch === '*') boxes.push(k); if ('.*+'.includes(ch)) targets.push(k); }));
    ctx.self.onmessage({ data: { type: 'plan', id: 1, rows: map, player, boxes, targets } });
    const last = msgs[msgs.length - 1];
    return last && last.path ? last.path : null;
  };
}

const PHONES = [
  { tag: 'dt-320x568', w: 320, h: 568, mob: 1, dpr: 2 },
  { tag: 'dt-360x640', w: 360, h: 640, mob: 1, dpr: 3 },
  { tag: 'dt-390x844', w: 390, h: 844, mob: 1, dpr: 3 },
  { tag: 'dt-412x915', w: 412, h: 915, mob: 1, dpr: 2.625 },
  { tag: 'dtngang-844x390', w: 844, h: 390, mob: 1, dpr: 3 },
  { tag: 'tablet-768x1024', w: 768, h: 1024, mob: 1, dpr: 2 },
  { tag: 'mt-1366x768', w: 1366, h: 768, mob: 0, dpr: 1 },
  { tag: 'mt-1920x1080', w: 1920, h: 1080, mob: 0, dpr: 1 },
];

const INIT = () => {
  try {
    localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01');
  } catch (e) {}
  window.SCORE_FIREBASE_URL = 'http://127.0.0.1:9';
  // ghi lại mọi AudioContext game tạo ra để xem có bị treo ở trạng thái suspended không
  window.__acs = [];
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    const Wrap = function (...a) { const c = new AC(...a); window.__acs.push(c); return c; };
    Wrap.prototype = AC.prototype;
    window.AudioContext = Wrap; window.webkitAudioContext = Wrap;
  }
  // đếm tác vụ dài (>50ms) làm khựng hình
  window.__long = [];
  try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__long.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); } catch (e) {}
};

// đo bố cục: tràn ngang/dọc, phần tử ra ngoài màn, đè nhau
async function layout(page, sels) {
  return page.evaluate((sels) => {
    const vis = el => { if (!el) return false; const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05 && r.width > 0 && r.height > 0; };
    const rects = {};
    for (const s of sels) { const el = document.querySelector(s); if (vis(el)) { const r = el.getBoundingClientRect(); rects[s] = [r.left, r.top, r.right, r.bottom].map(v => Math.round(v)); } }
    const out = [], overlap = [];
    for (const [s, r] of Object.entries(rects)) if (r[0] < -1 || r[1] < -1 || r[2] > innerWidth + 1 || r[3] > innerHeight + 1) out.push(s + ' ' + r.join(','));
    const keys = Object.keys(rects);
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      const a = rects[keys[i]], b = rects[keys[j]];
      const ix = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), iy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
      if (ix > 2 && iy > 2) {
        const A = document.querySelector(keys[i]), B = document.querySelector(keys[j]);
        if (!(A.contains(B) || B.contains(A))) overlap.push(keys[i] + ' x ' + keys[j] + ' ' + ix + 'x' + iy);
      }
    }
    return { vw: innerWidth, vh: innerHeight, scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight, rects, out, overlap };
  }, sels);
}

async function newPage(browser, sz, extraInit) {
  const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, isMobile: !!sz.mob, hasTouch: !!sz.mob, deviceScaleFactor: sz.dpr || 1, locale: 'vi-VN' });
  await ctx.addInitScript(INIT);
  if (extraInit) await ctx.addInitScript(extraInit);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + String(e.message).slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(re => re.test(m.text()))) errs.push('console: ' + m.text().slice(0, 200)); });
  const cdp = sz.mob ? await ctx.newCDPSession(page) : null;
  return { ctx, page, errs, cdp };
}

async function swipe(cdp, x, y, dx, dy, slow) {
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const w = () => slow ? new Promise(r => setTimeout(r, 25)) : null;
  await T('touchStart', [{ x, y }]); await w();
  await T('touchMove', [{ x: x + dx / 2, y: y + dy / 2 }]); await w();
  await T('touchMove', [{ x: x + dx, y: y + dy }]); await w();
  await T('touchEnd', []);
  if (slow) await new Promise(r => setTimeout(r, 120));
}

const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});

// ======================== ĐẨY HỘP ========================
async function testDayhop(browser, base, solve) {
  const html = fs.readFileSync(path.join(ROOT, 'game', 'dayhop.html'), 'utf8');
  const PRE = JSON.parse(html.match(/const PREMADE_LEVELS = (\[.*?\]);/)[1]);
  const DAILY = JSON.parse(fs.readFileSync(path.join(ROOT, 'game', 'daily-levels.json'), 'utf8'));
  const res = { tong: {}, khung: {} };
  // 1) mọi màn có sẵn và mọi màn thử thách ngày: bộ giải tìm đúng số bước 3 sao không
  const parBad = [];
  PRE.forEach((lv, i) => { const p = solve(lv.map); if (!p || p.length !== lv.par) parBad.push('man' + (i + 1) + ' par ' + lv.par + ' giai ' + (p && p.length)); });
  const t0 = Date.now();
  DAILY.forEach((lv, i) => { const p = solve(lv.map); if (!p || p.length !== lv.par) parBad.push('ngay' + i + ' par ' + lv.par + ' giai ' + (p && p.length)); });
  res.tong.soBuoc3Sao = { manCoSan: PRE.length, thuThachNgay: DAILY.length, lech: parBad, giay: (Date.now() - t0) / 1000 };
  const DIR = { L: [0, -1, 'ArrowLeft'], R: [0, 1, 'ArrowRight'], U: [-1, 0, 'ArrowUp'], D: [1, 0, 'ArrowDown'] };
  const SELS = ['.game-header', '.title', '#levelSelector', '#movesSelector', '#starTargets', '#challengePanel', '.board-wrapper', '#board', '#btnUndo', '#btnReset', '#btnChallenge', '#btnShare', '.hb-home', '.tbFooter'];
  // scene.js che màn khi vào trang và khi bấm "Chơi lại"/"Màn tiếp", rồi mới chạy cú bấm thật.
  // Đợi màn che xuất hiện (nếu có) rồi mở hẳn, kẻo bước vuốt rơi vào lớp che và bị mất.
  const sceneIdle = async (page) => {
    const vis = () => page.evaluate(() => { const h = document.querySelector('scene-transition'); return !!h && getComputedStyle(h).visibility === 'visible'; });
    for (let i = 0; i < 8 && !(await vis()); i++) await page.waitForTimeout(100);
    await page.waitForFunction(() => { const h = document.querySelector('scene-transition'); return !h || getComputedStyle(h).visibility !== 'visible'; }, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(150);
  };
  const ready = async (page) => { await sceneIdle(page); await page.waitForFunction(() => document.querySelectorAll('#board .cell').length > 0 && !document.getElementById('loading').classList.contains('show'), null, { timeout: 60000 }); await sceneIdle(page); };
  const moves = (page) => page.$eval('#movesDisplay', e => +e.textContent);

  // đi theo chuỗi bước; ghi lại bước nào không ăn (số bước không tăng) để biết vuốt bị mất
  async function play(pg, sz, pathStr, slow, log) {
    const wr = await pg.page.$eval('.board-wrapper', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width, r.height) }; });
    const t = Date.now();
    let i = 0;
    for (const ch of pathStr) {
      const d = DIR[ch];
      const m0 = log ? await moves(pg.page) : 0;
      if (sz.mob) await swipe(pg.cdp, wr.x, wr.y, d[1] * 60, d[0] * 60, slow);
      else await pg.page.keyboard.press(d[2]);
      if (log) {
        const m1 = await moves(pg.page);
        if (m1 === m0 && log.length < 12) log.push({ buoc: i, huong: ch, diem: await pg.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + e.className : null; }, [wr.x, wr.y]) });
        if (m1 === m0) log.mat = (log.mat || 0) + 1;
      }
      i++;
    }
    return Date.now() - t;
  }

  for (const sz of PHONES) {
    const R = res.khung[sz.tag] = {};
    const pg = await newPage(browser, sz);
    const { page } = pg;
    try {
      await page.goto(base + 'game/dayhop.html'); await ready(page); await page.waitForTimeout(600);
      await shot(page, `dayhop-${sz.tag}-1-vao`);
      R.boCuc = await layout(page, SELS);
      R.oBan = await page.$eval('#board', b => getComputedStyle(b).getPropertyValue('--cell-size'));
      R.man = await page.$eval('#levelDisplay', e => e.textContent.trim());
      // 2) giải màn 1 theo lời giải ít bước nhất
      const p1 = solve(PRE[0].map);
      const lg = []; R.thoiGianGiaiMan1ms = await play(pg, sz, p1, false, lg); R.buocMat = { so: lg.mat || 0, dau: lg };
      if (sz.mob && lg.mat) {   // vuốt chậm như người thật: chơi lại và thử lần nữa
        await page.click('#btnReset'); await ready(page); await page.waitForTimeout(300);
        const lg2 = []; await play(pg, sz, p1, true, lg2); R.buocMatVuotCham = { so: lg2.mat || 0, dau: lg2 };
      }
      await page.waitForTimeout(900);
      R.buocSauGiai = await moves(page);
      R.bangThang = await page.evaluate(() => { const o = document.getElementById('winOverlay'); return o ? { co: 1, sao: o.querySelectorAll('.star.active').length, chu: o.innerText.replace(/\s+/g, ' ').trim() } : { co: 0 }; });
      await page.waitForTimeout(900);
      await shot(page, `dayhop-${sz.tag}-2-thang`);
      R.boCucBangThang = await layout(page, ['#winOverlay .win-dialog', '#btnWinRetry', '#btnWinNext']);
      R.amThanh = await page.evaluate(() => window.__acs.map(c => c.state));
      // 3) chạm nền tối bảng thắng: bảng biến mất, sau đó còn đi/hoàn tác được không
      if (R.bangThang.co) {
        await page.mouse.click(4, Math.round(sz.h / 2));   // chạm sát mép trái (nền tối, ngoài khung bảng)
        await page.waitForTimeout(300);
        const conBang = await page.$('#winOverlay');
        const b0 = await moves(page);
        if (sz.mob) { const wr = await page.$eval('.board-wrapper', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await swipe(pg.cdp, wr.x, wr.y, -60, 0); }
        else await page.keyboard.press('ArrowLeft');
        await page.waitForTimeout(200);
        const hienLai = !!(await page.$('#winOverlay'));
        if (!hienLai) { await page.click('#btnUndo'); await page.waitForTimeout(200); }
        const b1 = await moves(page);
        R.chamNenBangThang = { bangConKhong: !!conBang, bangHienLaiKhiDi: hienLai, buocTruoc: b0, buocSauKhiDiVaHoanTac: b1, ketBan: !conBang && !hienLai && b0 === b1 };
        await shot(page, `dayhop-${sz.tag}-3-sau-cham-nen`);
        if (await page.$('#winOverlay')) { await page.click('#btnWinRetry'); await ready(page); }   // bảng thắng hiện lại thì đóng bằng Chơi lại
      }
      // 4) chơi lại, đi 6 bước, hoàn tác 6 lần: bàn về như cũ
      await page.click('#btnReset'); await ready(page); await page.waitForTimeout(300);
      const before = await page.$eval('#board', b => [...b.children].map(c => c.className + (c.firstChild ? c.firstChild.className : '')).join('|'));
      await play(pg, sz, p1.slice(0, 6));
      for (let i = 0; i < 6; i++) await page.click('#btnUndo');
      await page.waitForTimeout(200);
      const after = await page.$eval('#board', b => [...b.children].map(c => c.className + (c.firstChild ? c.firstChild.className : '')).join('|'));
      R.hoanTac = { veNhuCu: before === after, buoc: await moves(page) };
      if (before !== after) { const A = before.split('|'), B = after.split('|'); R.hoanTac.khac = A.map((x, i) => x !== B[i] ? i + ': ' + x + ' -> ' + B[i] : null).filter(Boolean).slice(0, 6); }
      // 5) tốc độ: mỗi bước đi (vẽ lại bàn) mất bao lâu
      if (!sz.mob) {
        R.tocDo = await page.evaluate(async () => {
          const t = []; const keys = ['ArrowLeft', 'ArrowRight'];
          for (let i = 0; i < 60; i++) { const a = performance.now(); document.dispatchEvent(new KeyboardEvent('keydown', { key: keys[i % 2], bubbles: true })); t.push(performance.now() - a); }
          t.sort((x, y) => x - y); return { trungVi: +t[30].toFixed(2), lonNhat: +t[59].toFixed(2), tacVuDai: window.__long.slice() };
        });
      }
      // 6) bấm sang màn 2 (giải lại màn 1 rồi bấm nút màn tiếp)
      await page.click('#btnReset'); await ready(page);
      await page.waitForTimeout(300);
      const lg3 = []; await play(pg, sz, p1, !!sz.mob, lg3); await page.waitForTimeout(900);
      R.lanGiai2 = { buoc: await moves(page), mat: lg3.mat || 0, coNutManTiep: !!(await page.$('#btnWinNext')) };
      if (await page.$('#btnWinNext')) { await page.click('#btnWinNext'); await ready(page); await page.waitForTimeout(400); }
      R.sauNutManTiep = await page.$eval('#levelDisplay', e => e.textContent.trim());
      // thắng xong bấm R ngay (trong 0,3 giây): bảng thắng có hiện đè lên màn mới không
      if (!sz.mob) {
        await page.click('#btnReset').catch(() => {}); await ready(page); await page.waitForTimeout(300);
        const lvN = +(await page.$eval('#levelDisplay', e => e.textContent.trim())) || 1;
        const pnow = solve(PRE[Math.min(lvN, 3) - 1].map);
        await play(pg, sz, pnow); await page.keyboard.press('r'); await page.waitForTimeout(1200);
        R.bamRNgaySauThang = await page.evaluate(() => ({ coBangThang: !!document.getElementById('winOverlay'), buoc: +document.getElementById('movesDisplay').textContent }));
        await shot(page, `dayhop-${sz.tag}-7-bam-R-ngay-sau-thang`);
        if (await page.$('#winOverlay')) { await page.click('#btnWinRetry').catch(() => {}); await ready(page); }
        // phím có đi quân phía sau bảng chọn màn không
        await page.click('#levelSelector'); await page.waitForTimeout(300);
        const k0 = await moves(page); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft'); const k1 = await moves(page);
        R.phimSauBangChonMan = { truoc: k0, sau: k1 };
        await page.click('#closeLevelPopup').catch(() => {});
      }
      R.loi = pg.errs.splice(0);
    } catch (e) { R.loiKiemTra = String(e.message).slice(0, 300); R.loi = pg.errs.splice(0); await shot(page, `dayhop-${sz.tag}-loi`); }
    await pg.ctx.close();
  }

  // 7) bảng chọn màn khi đã có 24 màn (điện thoại ngang, điện thoại nhỏ, máy tính)
  for (const sz of PHONES.filter(s => ['dt-320x568', 'dtngang-844x390', 'dt-390x844', 'mt-1366x768'].includes(s.tag))) {
    const lv = []; for (let i = 0; i < 24; i++) lv.push(PRE[i % 3]);
    const stars = lv.map(() => 3);
    const pg = await newPage(browser, sz);
    await pg.ctx.addInitScript(([a, b]) => { localStorage.setItem('sokoban_levels', a); localStorage.setItem('sokoban_stars', b); }, [JSON.stringify(lv), JSON.stringify(stars)]);
    const { page } = pg; const R = res.khung[sz.tag];
    try {
      await page.goto(base + 'game/dayhop.html'); await ready(page);
      await page.click('#levelSelector'); await page.waitForTimeout(400);
      await shot(page, `dayhop-${sz.tag}-4-chon-man`);
      R.chonMan = await page.evaluate(() => {
        const d = document.querySelector('#levelPopup .win-dialog').getBoundingClientRect();
        const c = document.getElementById('closeLevelPopup').getBoundingClientRect();
        const t = document.querySelector('#levelPopup .win-text').getBoundingClientRect();
        const top = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2);
        return { khung: [d.top, d.bottom].map(Math.round), vh: innerHeight, nutDong: [c.top, c.bottom].map(Math.round), tieuDe: [t.top, t.bottom].map(Math.round),
          nutDongBamDuoc: !!top && (top.id === 'closeLevelPopup' || !!top.closest('#closeLevelPopup')), soNut: document.querySelectorAll('#levelList button').length };
      });
      await page.click('#closeLevelPopup', { timeout: 3000 }).catch(() => { R.chonMan.dongLoi = 1; });
    } catch (e) { R.chonManLoi = String(e.message).slice(0, 200); }
    R.loiChonMan = pg.errs.splice(0);
    await pg.ctx.close();
  }

  // 8) thử thách ngày: vào, giải theo lời giải, nhận 3 sao (điện thoại 390 và máy tính)
  for (const sz of PHONES.filter(s => ['dt-390x844', 'mt-1366x768'].includes(s.tag))) {
    const pg = await newPage(browser, sz); const { page } = pg; const R = res.khung[sz.tag];
    try {
      await page.goto(base + 'game/dayhop.html'); await ready(page);
      await page.click('#btnChallenge'); await page.waitForFunction(() => document.getElementById('levelLabel').textContent.includes('Thử thách'), null, { timeout: 20000 }); await ready(page);
      await page.waitForTimeout(400);
      await shot(page, `dayhop-${sz.tag}-5-thu-thach-ngay`);
      const map = await page.evaluate(() => { const day = (() => { const d = new Date(Date.now() + 7 * 3600 * 1000); const y = d.getUTCFullYear(), m = d.getUTCMonth(), dd = d.getUTCDate(); return (Math.round((Date.UTC(y, m, dd) - Date.UTC(y, 0, 1)) / 86400000) + y * 37) % 365; })(); return day; });   // cùng công thức với vnToday() của game
      // xác định màn hôm nay bằng cách so bàn trên trang với từng màn
      const cells = await page.$eval('#board', b => b.children.length);
      const p = solve(DAILY[map % DAILY.length].map);
      R.thuThachNgay = { ngay: map, oBan: cells, soBuocLoiGiai: p && p.length, par: DAILY[map % DAILY.length].par };
      if (p) { R.thuThachNgay.ms = await play(pg, sz, p); await page.waitForTimeout(1200); R.thuThachNgay.buoc = await moves(page);
        R.thuThachNgay.bang = await page.evaluate(() => { const o = document.getElementById('winOverlay'); return o ? o.innerText.replace(/\s+/g, ' ').trim() : null; });
        R.thuThachNgay.saoNut = await page.$eval('#chStars', e => e.querySelectorAll('.on').length);
        await shot(page, `dayhop-${sz.tag}-6-thu-thach-ngay-thang`); }
    } catch (e) { R.thuThachNgayLoi = String(e.message).slice(0, 200); }
    R.loiThuThach = pg.errs.splice(0);
    await pg.ctx.close();
  }

  // 9) màn chia sẻ: một màn giải được, một màn không giải được (bộ đếm số bước khi không tính được số bước 3 sao)
  {
    const sz = PHONES.find(s => s.tag === 'dt-390x844');
    const bad = ['######', '#$  .#', '# @  #', '######'];   // hộp sát góc: không giải được
    for (const [name, map] of [['giai-duoc', PRE[1].map], ['khong-giai-duoc', bad]]) {
      const pg = await newPage(browser, sz); const { page } = pg;
      const url = base + 'game/dayhop.html?map=' + encodeURIComponent(Buffer.from(map.join('\n')).toString('base64'));
      try {
        await page.goto(url); await ready(page); await page.waitForTimeout(800);
        const wr = await page.$eval('.board-wrapper', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
        await swipe(pg.cdp, wr.x, wr.y, 60, 0); await page.waitForTimeout(200);
        res.tong['chiaSe-' + name] = await page.evaluate(() => ({ chu: document.getElementById('challengeText').textContent.trim(), thanh: document.getElementById('challengeBar').style.width, nhan: document.getElementById('levelDisplay').textContent }));
        await shot(page, `dayhop-chia-se-${name}`);
      } catch (e) { res.tong['chiaSe-' + name] = { loi: String(e.message).slice(0, 200) }; }
      res.tong['chiaSe-' + name].loiTrang = pg.errs.splice(0);
      await pg.ctx.close();
    }
  }
  return res;
}

// ======================== BẮN PHÁ VIRUS ========================
async function testVirus(browser, base) {
  const res = { khung: {} };
  const HUD = ['#hudLeft', '#scoreDisplay', '#pointsDisplay', '#waveHUD', '#upgradeBtn', '.hb-home', '#gameCanvas'];
  const LONG = ['dt-390x844', 'mt-1366x768'];   // chờ tới lúc thua ở 2 khổ này (tốn thời gian)
  for (const sz of PHONES) {
    const R = res.khung[sz.tag] = {};
    const pg = await newPage(browser, sz); const { page } = pg;
    try {
      await page.goto(base + 'game/dungsidietvirus.html'); await page.waitForTimeout(1200);
      await shot(page, `virus-${sz.tag}-1-vao`);
      R.khoaXoay = await page.evaluate(() => { const r = document.getElementById('rotateLock'); return r ? getComputedStyle(r).display !== 'none' : null; });
      R.boCucVao = await layout(page, ['#startScreen', '#startBtn', '.hb-home']);
      R.nutBatDauBamDuoc = await page.evaluate(() => { const b = document.getElementById('startBtn'); const r = b.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === b || b.contains(t)); });
      if (R.khoaXoay) { R.loi = pg.errs.splice(0); await pg.ctx.close(); continue; }   // điện thoại ngang: game chặn, đã chụp ảnh
      await page.click('#startBtn'); await page.waitForTimeout(1500);
      await page.evaluate(() => { if (window.Scores && !window.__sub) { const s = window.Scores.submit; window.__sub = []; window.Scores.submit = function (...a) { window.__sub.push(a); return s.apply(this, a); }; } });
      R.canvas = await page.evaluate(() => { const c = document.getElementById('gameCanvas'); const r = c.getBoundingClientRect(); return { w: c.width, h: c.height, cssW: Math.round(r.width), cssH: Math.round(r.height), left: Math.round(r.left), dpr: devicePixelRatio }; });
      R.boCucHUD = await layout(page, HUD);
      R.hudNgoaiCanvas = await page.evaluate(() => { const c = document.getElementById('gameCanvas').getBoundingClientRect(); return ['#hudLeft', '#waveHUD', '#upgradeBtn'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return s + (r.left < c.left - 1 || r.right > c.right + 1 ? ' NGOAI' : ' trong'); }); });
      await shot(page, `virus-${sz.tag}-2-dang-choi`);
      // kéo xe qua lại 20 giây, đo khung hình/giây
      const cv = R.canvas;
      const fpsP = page.evaluate(() => new Promise(r => { let n = 0, worst = 0, last = performance.now(); const t0 = last; function f(t) { n++; worst = Math.max(worst, t - last); last = t; if (t - t0 < 8000) requestAnimationFrame(f); else r({ fps: +(n / ((t - t0) / 1000)).toFixed(1), khungLauNhatMs: Math.round(worst) }); } requestAnimationFrame(f); }));
      const yDrag = Math.round(sz.h - 100);
      const sweep = async (ms) => {
        const end = Date.now() + ms; let x = cv.left + 40, dir = 1;
        if (sz.mob) await pg.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: yDrag }] }); else { await page.mouse.move(x, yDrag); await page.mouse.down(); }
        while (Date.now() < end) {
          x += dir * 12; if (x > cv.left + cv.cssW - 30) dir = -1; if (x < cv.left + 30) dir = 1;
          if (sz.mob) await pg.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: yDrag }] }); else await page.mouse.move(x, yDrag);
          await page.waitForTimeout(30);
        }
        if (sz.mob) await pg.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await page.mouse.up();
      };
      await sweep(12000);
      R.fps = await fpsP;
      R.thuaKhiKeoXe = await page.evaluate(() => !document.getElementById('gameOverScreen').classList.contains('hidden'));
      if (R.thuaKhiKeoXe) {   // xe đã hỏng trong lúc kéo qua lại: ghi lại rồi chơi ván mới để kiểm tiếp
        await shot(page, `virus-${sz.tag}-3b-thua-som`);
        await page.waitForSelector('#restartBtn:not(.hidden)', { timeout: 15000 }).catch(() => {});
        R.thuaSom = await page.evaluate(() => ({ hud: document.getElementById('scoreDisplay').innerText.replace(/\D+/g, ''), cuoi: document.getElementById('finalScore').textContent, gui: (window.__sub || []).map(a => a.join(':')) }));
        await page.click('#restartBtn').catch(() => {}); await page.waitForTimeout(800);
      }
      R.sau20s = await page.evaluate(() => ({ diem: document.getElementById('scoreDisplay').innerText.replace(/\s+/g, ' '), xu: document.getElementById('pointsDisplay').innerText.replace(/\s+/g, ' '), dot: document.getElementById('waveCurrent').textContent, tacVuDai: window.__long.length }));
      await shot(page, `virus-${sz.tag}-3-sau-20s`);
      // mở bảng nâng cấp: ván phải dừng (thanh đợt và điểm đứng yên)
      await page.click('#upgradeBtn'); await page.waitForTimeout(300);
      const s1 = await page.evaluate(() => [document.getElementById('waveProgress').style.width, document.getElementById('scoreDisplay').innerText]);
      await page.waitForTimeout(2500);
      const s2 = await page.evaluate(() => [document.getElementById('waveProgress').style.width, document.getElementById('scoreDisplay').innerText]);
      R.dungKhiNangCap = { truoc: s1, sau: s2, dungYen: JSON.stringify(s1) === JSON.stringify(s2) };
      await shot(page, `virus-${sz.tag}-4-bang-nang-cap`);
      R.boCucNangCap = await layout(page, ['#upgradePanel', '#closeUpgrade', '#btnBullets', '#btnRate', '#btnDamage', '#btnMaxHp', '#btnRepair']);
      R.bangNangCapCuon = await page.$eval('#upgradePanel', e => ({ sh: e.scrollHeight, ch: e.clientHeight, cuonDuoc: getComputedStyle(e).overflowY }));
      // giữ nút Tốc độ bắn 1,5 giây: nâng nhiều lần liên tiếp, trừ đúng tiền
      const g0 = await page.evaluate(() => ({ lv: +document.getElementById('lvlRate').textContent, xu: document.getElementById('pointsDisplay').innerText.replace(/\D+/g, '') }));
      const bb = await page.$eval('#btnRate', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      if (sz.mob) { await pg.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: bb.x !== undefined ? [{ x: bb.x, y: bb.y }] : [] }); await page.waitForTimeout(1500); await pg.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { await page.mouse.move(bb.x, bb.y); await page.mouse.down(); await page.waitForTimeout(1500); await page.mouse.up(); }
      const g1 = await page.evaluate(() => ({ lv: +document.getElementById('lvlRate').textContent, xu: document.getElementById('pointsDisplay').innerText.replace(/\D+/g, '') }));
      R.giuNangCap = { truoc: g0, sau: g1 };
      await page.click('#closeUpgrade'); await page.waitForTimeout(300);
      if (LONG.includes(sz.tag)) {
        // đứng yên một góc cho tới khi thua
        const t0 = Date.now();
        await page.waitForSelector('#gameOverScreen:not(.hidden)', { timeout: 300000 });
        R.thua = { sauGiay: Math.round((Date.now() - t0) / 1000) };
        const tb = Date.now();
        await page.waitForSelector('#restartBtn:not(.hidden)', { timeout: 15000 }).catch(() => {});
        R.thua.nutChoiLaiSauMs = Date.now() - tb;
        await page.waitForTimeout(500);
        await shot(page, `virus-${sz.tag}-5-thua`);
        R.thua.guiDiem = await page.evaluate(() => (window.__sub || []).map(a => a.join(':')));
        R.thua.hudLucThua = await page.evaluate(() => document.getElementById('scoreDisplay').innerText.replace(/\D+/g, ''));
        R.thua.diemCuoi = await page.$eval('#finalScore', e => e.textContent);
        R.thua.chu = await page.$eval('#gameOverScreen', e => e.innerText.replace(/\s+/g, ' ').trim());
        R.boCucThua = await layout(page, ['#gameOverScreen', '#restartBtn', '#finalScore']);
        // chơi lại 2 lần liên tiếp: nút chơi lại phải hiện lại mỗi lần, mảnh chữ được dọn
        R.choiLai = [];
        for (let k = 0; k < (sz.tag === 'dt-390x844' ? 2 : 1); k++) {
          await page.click('#restartBtn'); await page.waitForTimeout(800);
          const info = await page.evaluate(() => ({ manhChu: [...document.body.children].filter(e => e.style && e.style.position === 'fixed' && e.style.zIndex === '30').length, diem: document.getElementById('scoreDisplay').innerText.replace(/\s+/g, ' '), xu: document.getElementById('pointsDisplay').innerText.replace(/\s+/g, ' '), lvRate: document.getElementById('lvlRate').textContent }));
          const t1 = Date.now();
          await page.waitForSelector('#gameOverScreen:not(.hidden)', { timeout: 300000 });
          info.thuaSauGiay = Math.round((Date.now() - t1) / 1000);
          const tb2 = Date.now();
          info.nutChoiLaiHien = await page.waitForSelector('#restartBtn:not(.hidden)', { timeout: 15000 }).then(() => true).catch(() => false);
          info.nutSauMs = Date.now() - tb2;
          info.guiDiem = await page.evaluate(() => (window.__sub || []).length);
          R.choiLai.push(info);
        }
        await shot(page, `virus-${sz.tag}-6-thua-lan-sau`);
      }
      // xoay ngang giữa ván (điện thoại 390): ván dừng, xoay dọc lại thì chạy tiếp
      if (sz.tag === 'dt-412x915') {
        const w0 = await page.evaluate(() => document.getElementById('waveProgress').style.width);
        await page.setViewportSize({ width: 915, height: 412 }); await page.waitForTimeout(2500);
        const w1 = await page.evaluate(() => [document.getElementById('waveProgress').style.width, (document.getElementById('rotateLock') ? getComputedStyle(document.getElementById('rotateLock')).display : 'none')]);
        await shot(page, `virus-${sz.tag}-7-xoay-ngang`);
        await page.waitForTimeout(2000);
        const w2 = await page.evaluate(() => document.getElementById('waveProgress').style.width);
        await page.setViewportSize({ width: 412, height: 915 }); await page.waitForTimeout(2500);
        const w3 = await page.evaluate(() => document.getElementById('waveProgress').style.width);
        R.xoayNgang = { truoc: w0, ngang: w1, ngangSau2s: w2, dungLai: w1[0] === w2, sauKhiXoayDoc: w3, chayTiep: w3 !== w2 };
        await shot(page, `virus-${sz.tag}-8-xoay-doc-lai`);
      }
      R.amThanh = await page.evaluate(() => window.__acs.map(c => c.state));
    } catch (e) { R.loiKiemTra = String(e.message).slice(0, 900); await shot(page, `virus-${sz.tag}-loi`); }
    R.loi = pg.errs.splice(0);
    await pg.ctx.close();
  }
  return res;
}

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  // như điện thoại thật: âm thanh chỉ được phát sau khi người chơi chạm
  const browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const out = {};
  if (ONLY === 'all' || ONLY === 'dayhop') out.dayhop = await testDayhop(browser, base, makeSolver());
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(out, null, 1));
  if (ONLY === 'all' || ONLY === 'virus') out.virus = await testVirus(browser, base);
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
