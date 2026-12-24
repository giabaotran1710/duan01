// Kiểm tra Rút khối: vật lý trên Node (tháp để yên không được tự đổ), rồi chơi thử trong Chromium của Playwright
// ở điện thoại dọc, điện thoại nhỏ, điện thoại ngang và máy tính: rút khối bằng con trỏ thật, vuốt xoay lúc đặt, bấm Thả, hết giờ, chơi lại.
//
// Chạy:  node tool/rutkhoi-check.js          (ảnh lưu ở tool-out/rutkhoi/)
//        node tool/rutkhoi-check.js vatly    (chỉ phần vật lý, không cần Playwright)
// Thoát mã 1 nếu có lỗi JavaScript hoặc một bước không ra đúng kết quả.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'tool-out', 'rutkhoi'), GAME = path.join(ROOT, 'game/rutkhoi');
const loi = [], bao = [], dung = (dk, chu) => { (dk ? bao : loi).push(chu); console.log((dk ? 'đạt  ' : 'HỎNG ') + chu); };

async function vatLy() {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'rk-'));
  fs.copyFileSync(path.join(GAME, 'rk-luat.js'), path.join(tam, 'luat.mjs')); fs.copyFileSync(path.join(GAME, 'vendor/rapier3d.js'), path.join(tam, 'rapier.mjs'));
  const m = await import(pathToFileURL(path.join(tam, 'rapier.mjs'))), R = m.default && m.default.World ? m.default : m, L = await import(pathToFileURL(path.join(tam, 'luat.mjs')));
  await R.init();
  let lech = 0, thua = 0;
  for (let h = 1; h <= 12; h++) {
    const V = L.taoVan(R, h * 7919), a = V.khoi.map(o => ({ ...o.b.translation() }));
    for (let i = 0; i < 60 * 19; i++) V.chay(1 / 60);
    if (V.pha !== 'rut') thua++; V.khoi.forEach((o, i) => { const p = o.b.translation(); lech = Math.max(lech, Math.hypot(p.x - a[i].x, p.y - a[i].y, p.z - a[i].z)); }); V.huy();
  }
  dung(!thua && lech < 0.05, `12 tháp để yên 19 giây không tự đổ, lệch nhiều nhất ${lech.toFixed(4)}`);
  const V = L.taoVan(R, 5); for (let i = 0; i < 60 * 21; i++) V.chay(1 / 60);
  dung(V.pha === 'thua' && V.lyDo === 'gio', 'không rút thì hết giờ là thua'); V.huy();
}

const LOAI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const may = () => new Promise(xong => { const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': LOAI[path.extname(p).toLowerCase()] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1', () => xong(s)); });
const KHO = [['doc', 390, 844, 1], ['nho', 360, 640, 1], ['ngang', 844, 390, 1], ['maytinh', 1280, 720, 0]];

// tìm một khối giữa ở tầng cho trước và hướng kéo trên màn hình đúng theo chiều dài khối
const timKhoi = (page, tu, den) => page.evaluate(([tu, den]) => {
  const { van, canh: C } = window.__rutkhoi, V = van();
  for (let y = innerHeight * 0.2; y < innerHeight * 0.92; y += 5) for (let x = innerWidth * 0.2; x < innerWidth * 0.8; x += 6) {
    if (document.elementFromPoint(x, y) !== C.rd.domElement) continue;
    const k = C.tia(x, y); if (!k || k.o.id % 3 !== 1 || k.o.tang < tu || k.o.tang > den || !V.duocRut(k.o)) continue;
    const q = k.o.tang % 2 ? [0, 1] : [1, 0]; let h = null, tot = -1;
    for (let a = 0; a < 6.283; a += 0.1) { const d = C.keo(Math.cos(a) * 20, Math.sin(a) * 20, k.xa), s = Math.abs(d.x * q[0] + d.z * q[1]) / Math.hypot(d.x, d.z); if (s > tot) { tot = s; h = [Math.cos(a), Math.sin(a)]; } }
    return { x, y, h, id: k.o.id };
  }
  return null;
}, [tu, den]);
const tt = page => page.evaluate(() => { const { van, canh: C } = window.__rutkhoi, V = van(); return { pha: V.pha, diem: V.diem, lyDo: V.lyDo, den: V.treo ? V.treo.den : -1, goc: C.goc, cao: C.cao, yNhin: C.yNhin, dinh: V.tangMoi * 0.6 }; });
// đợi hiệu ứng trượt vào của giao diện chạy xong (máy CI vẽ 3D rất chậm)
const yen = page => page.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity), null, { timeout: 30000, polling: 200 });
const cho = (page, f, lau = 30000) => page.waitForFunction(f, null, { timeout: lau, polling: 50 });

async function rut(page, tu, den) {
  const k = await timKhoi(page, tu, den); if (!k) throw new Error('không thấy khối để rút');
  await page.mouse.move(k.x, k.y); await page.mouse.down();
  for (let l = 3; l < 420; l += 3) { await page.mouse.move(k.x + k.h[0] * l, k.y + k.h[1] * l); await page.waitForTimeout(25); if ((await tt(page)).pha !== 'rut') break; }
  await page.mouse.up(); return tt(page);
}
// các nút, bảng phải nằm trọn trong màn và không đè nhau
const doKhung = (page, chon) => page.evaluate(chon => {
  const o = chon.flatMap(c => [...document.querySelectorAll(c)]).filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').map(e => { const r = e.getBoundingClientRect(); return { t: e.id || e.className || e.tagName, l: r.left, t0: r.top, r: r.right, b: r.bottom }; }).filter(r => r.r > r.l), sai = [];
  o.forEach((a, i) => { if (a.l < -1 || a.t0 < -1 || a.r > innerWidth + 1 || a.b > innerHeight + 1) sai.push(a.t + ' ra ngoài màn'); o.slice(i + 1).forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t0, b.t0) > 2) sai.push(a.t + ' đè ' + b.t); }); });
  return sai;
}, chon);

async function choi(browser, goc, [ten, w, h, cham]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!cham, isMobile: !!cham }), page = await ctx.newPage(), js = [];
  // tên giả để hộp đặt tên không che game; không gửi gì lên bảng xếp hạng thật
  await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); } catch (e) {} });
  await page.route(/firebaseio|firebasedatabase/, r => r.abort());
  page.on('pageerror', e => js.push(e.message.slice(0, 300))); page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource|vibrate/.test(m.text())) js.push(m.text().slice(0, 600)); });
  page.on('response', r => { if (r.status() === 404 && r.url().startsWith(goc)) js.push('thiếu ' + r.url()); });
  const anh = n => page.screenshot({ path: path.join(OUT, `${ten}-${n}.png`), timeout: 60000 });
  try {
    await page.goto(goc + 'game/rutkhoi.html', { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => window.__rutkhoi && !document.getElementById('choi').disabled, null, { timeout: 90000 }); await page.waitForTimeout(2500);
    let s = await doKhung(page, ['.hang', '.cach', '#choi', '#mo .ve', 'footer']); dung(!s.length, `${ten}: màn mở gọn trong màn ${s.join(', ')}`); await anh('1-mo');
    await page.click('#choi'); await page.waitForTimeout(600); await yen(page);
    s = await doKhung(page, ['#tren .nut', '#dem', 'footer']); dung(!s.length, `${ten}: thanh trên không đè nhau ${s.join(', ')}`); await anh('2-choi');
    // bấm nút Trang chủ một lần chỉ hỏi lại, không rời game
    await page.click('#tren [data-home]'); dung(await page.locator('.hb-tip.on').count() === 1 && /rutkhoi/.test(page.url()), `${ten}: nút Trang chủ hỏi lại lần đầu`); await page.waitForTimeout(3200);
    // nhìn từ dưới đáy rồi mới rút, như người chơi đã báo
    await page.mouse.move(12, h * 0.6); await page.mouse.down(); await page.mouse.move(12, h * 0.5, { steps: 4 }); await page.mouse.move(12, h * 0.2, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(900);
    const thap = await tt(page); let t = null, lan = 0;
    while (lan++ < 5) { t = await rut(page, 3, 9); if (t.pha === 'treo') { await cho(page, () => window.__rutkhoi.van().pha !== 'treo' || !document.getElementById('tha').hidden); await page.waitForTimeout(400); t = await tt(page); } if (t.pha === 'treo') break; if (t.pha === 'thua') { await cho(page, () => !document.getElementById('het').hidden); await page.click('#nua'); await page.waitForTimeout(500); } }
    dung(t.pha === 'treo', `${ten}: rút được khối bằng con trỏ (lần ${lan})`);
    await yen(page);
    const a = await tt(page); dung(a.cao > 0.3 && a.yNhin > a.dinh - 2.5, `${ten}: góc nhìn tự nâng từ ${thap.cao.toFixed(2)} lên ${a.cao.toFixed(2)}, nhìn vào đỉnh`); await anh('3-dat');
    s = await doKhung(page, ['#tren .nut', '#dem', '#tha', 'footer']); dung(!s.length, `${ten}: nút Thả không đè nút khác ${s.join(', ')}`);
    await page.mouse.move(w * 0.2, h * 0.5); await page.mouse.down(); await page.mouse.move(w * 0.2 + 60, h * 0.5 + 40, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(300);
    const b = await tt(page); dung(Math.abs(b.goc - a.goc) > 0.1, `${ten}: vuốt xoay được lúc đặt khối`);
    // đợi khối tới giữa rồi bấm Thả (nếu quá 6 giây game tự thả)
    await page.waitForFunction(() => { const T = window.__rutkhoi.van().treo; return !T || Math.abs(Math.sin(T.t * 2 * Math.PI / T.ky)) < 0.25; }, null, { polling: 'raf', timeout: 30000 });
    if ((await tt(page)).pha === 'treo') await page.locator('#tha').dispatchEvent('pointerdown');
    await cho(page, () => ['rut', 'thua'].includes(window.__rutkhoi.van().pha), 60000); const c = await tt(page); await page.waitForTimeout(700); await anh('4-sau');
    dung(c.diem >= 1 || c.pha === 'thua', `${ten}: thả xong có kết quả (${c.pha}, ${c.diem} khối)`);
    if (c.pha !== 'thua') await page.evaluate(() => { window.__rutkhoi.van().gio = 0.05; });
    await cho(page, () => !document.getElementById('het').hidden, 60000); await page.waitForTimeout(300); await yen(page);
    s = await doKhung(page, ['.the', 'footer']); dung(!s.length, `${ten}: bảng kết gọn trong màn ${s.join(', ')}`); const s2 = await doKhung(page, ['#lyDo', '.to', 'dl', '#nua', '#het .ve']); dung(!s2.length, `${ten}: chữ trong bảng kết không đè nhau ${s2.join(', ')}`); await anh('5-ket');
    if (await page.locator('#lb-name, .lb-name, .sc-ask').count()) await anh('5b');
    await page.click('#nua', { timeout: 8000 }); await page.waitForTimeout(700); const d = await tt(page); dung(d.pha === 'rut' && d.diem === 0, `${ten}: chơi lại được tháp mới`);
  } catch (e) { dung(false, `${ten}: ${e.message.slice(0, 400)}`); await anh('loi').catch(() => {}); }
  dung(!js.length, `${ten}: không lỗi JavaScript ${[...new Set(js)].join(' | ')}`); await ctx.close();
}

(async () => {
  await vatLy();
  if (process.argv[2] !== 'vatly') {
    fs.mkdirSync(OUT, { recursive: true }); const { chromium } = require('playwright'), s = await may(), goc = `http://127.0.0.1:${s.address().port}/`;
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    for (let i = 0; i < KHO.length; i += 2) await Promise.all(KHO.slice(i, i + 2).map(k => choi(b, goc, k)));   // hai khổ một lượt cho nhanh
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(goc + 'index.html', { waitUntil: 'load' }).catch(() => {}); await p.waitForTimeout(3000);
    await p.evaluate(() => { document.querySelectorAll('#intro-overlay').forEach(e => e.remove()); const e = document.getElementById('rutkhoi'); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(OUT, 'trangchu.png') });
    dung(await p.locator('#rutkhoi img').first().evaluate(e => e.complete && e.naturalWidth > 0).catch(() => false), 'trang chủ: biểu tượng Rút khối tải được');
    await b.close(); s.close(); fs.writeFileSync(path.join(OUT, 'ket-qua.txt'), [...loi.map(x => 'HỎNG ' + x), ...bao.map(x => 'đạt  ' + x)].join('\n') + '\n');
  }
  console.log(`\n${bao.length} đạt, ${loi.length} hỏng`); process.exitCode = loi.length ? 1 : 0;
})();
