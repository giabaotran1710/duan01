// Kiểm tra Pháp sư phép: luật chơi và bộ lọc ngón tay trên Node, rồi chơi thử trong Chromium của Playwright với camera giả
// chiếu ảnh bàn tay thật (0, 1, 2, 4, 5 ngón) để MediaPipe nhận thật; ở điện thoại dọc, điện thoại nhỏ, điện thoại ngang và máy tính.
//
// Chạy:  node tool/phapsuphep-check.js <video tay .y4m>   (ảnh lưu ở tool-out/phapsuphep/; cách làm video xem .github/workflows/phapsuphep-check.yml)
// Trình duyệt mở có cửa sổ (bản headless rút gọn không có camera), nên trên máy chủ chạy qua xvfb-run.
//        node tool/phapsuphep-check.js luat                 (chỉ phần luật, không cần Playwright)
// Thoát mã 1 nếu có lỗi JavaScript hoặc một bước không ra đúng kết quả.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'tool-out', 'phapsuphep'), GAME = path.join(ROOT, 'game/phapsuphep');
const loi = [], bao = [], dung = (dk, chu) => { (dk ? bao : loi).push(chu); console.log((dk ? 'đạt  ' : 'HỎNG ') + chu); };
const ngau = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

async function luat() {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-')), nap = f => { const d = path.join(tam, f.replace('.js', '.mjs')); fs.copyFileSync(path.join(GAME, f), d); return import(pathToFileURL(d)); };
  const { taoVan } = await nap('ps-luat.js'), { taoLoc } = await nap('ps-doc.js');
  // bung tay từ nắm tới 5 ngón lướt qua 1, 2, 3, 4: chỉ được ra phép 5; giữ nguyên thì không ra lại; nắm rồi giơ lại thì ra lại
  for (const buoc of [33, 60, 100]) { const L = taoLoc(100, 2), ra = []; let t = 0; const giu = (n, ms) => { for (const e = t + ms; t < e; t += buoc) { const k = L.nhan(n, t); if (k) ra.push(k); } }; giu(0, 300); [1, 2, 3, 4].forEach(n => giu(n, 45)); giu(5, 600); giu(2, 300); giu(0, 250); giu(2, 300); giu(3, 300); dung(ra.join() === '5,2,2,3', `lọc ngón tay, ${Math.round(1000 / buoc)} khung mỗi giây: ra phép ${ra.join()}`); }
  // người chơi máy phản xạ 1,1 giây: phải thua, không được trụ mãi, cũng không thua ngay
  const T = []; let am = 0; for (let h = 1; h <= 40; h++) { const V = taoVan(ngau(h * 77)), r = ngau(h + 999); let viec = null; while (!V.het && V.t < 900) { V.buoc(1 / 60); V.su.length = 0; if (V.mang < 0 || V.quai.some(q => !q.lop.length)) am++; const da = V.quai.filter(q => q.loai === 'da').sort((a, b) => a.z - b.z)[0], q = V.muc_tieu(); if (!viec) { if (da && (da.z - 0.13) / (da.v * (da.z < 0.55 ? 2.1 : 1)) < 1) viec = { k: 5, t: 1 }; else if (q) viec = { k: r() < 0.05 ? 1 + Math.floor(r() * 4) : q.lop[0] + 1, t: 1.1 * (0.75 + r() * 0.5) }; } if (viec && (viec.t -= 1 / 60) <= 0) { V.ra_phep(viec.k); viec = null; } } T.push(V.t); }
  T.sort((a, b) => a - b); dung(!am && T[0] > 25 && T[20] > 45 && T[39] < 400, `40 ván máy chơi: trụ ${T[0].toFixed(0)} / ${T[20].toFixed(0)} / ${T[39].toFixed(0)} giây (ngắn nhất, giữa, dài nhất)`);
  const V = taoVan(ngau(5)); while (!V.het && V.t < 200) V.buoc(1 / 60); dung(V.het && V.mang === 0 && V.t < 40, `không ra phép thì thua sau ${V.t.toFixed(0)} giây`);
}

const LOAI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.ico': 'image/x-icon' };
const may = () => new Promise(xong => { const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': LOAI[path.extname(p).toLowerCase()] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1', () => xong(s)); });
const KHO = [['doc', 390, 844, 1], ['nho', 360, 640, 1], ['ngang', 844, 390, 1], ['maytinh', 1280, 720, 0]];
const yen = page => page.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity), null, { timeout: 30000, polling: 200 });
const cho = (page, f, lau = 30000) => page.waitForFunction(f, null, { timeout: lau, polling: 50 });
// các nút, bảng phải nằm trọn trong màn và không đè nhau
const doKhung = (page, chon) => page.evaluate(chon => {
  const o = chon.flatMap(c => [...document.querySelectorAll(c)]).filter(e => getComputedStyle(e).display !== 'none' && e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return { t: e.id || e.className || e.tagName, l: r.left, t0: r.top, r: r.right, b: r.bottom }; }).filter(r => r.r > r.l), sai = [];
  o.forEach((a, i) => { if (a.l < -1 || a.t0 < -1 || a.r > innerWidth + 1 || a.b > innerHeight + 1) sai.push(a.t + ' ra ngoài màn'); o.slice(i + 1).forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t0, b.t0) > 2) sai.push(a.t + ' đè ' + b.t); }); });
  return sai;
}, chon);

async function moTrang(browser, goc, [ten, w, h, cham], quyen) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!cham, isMobile: !!cham, ...(quyen ? { permissions: ['camera'] } : {}) }), page = await ctx.newPage(), js = [], ngoai = [];
  // tên giả để hộp đặt tên không che game; không gửi gì lên bảng xếp hạng thật
  await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); } catch (e) {} });
  await page.route(/firebaseio|firebasedatabase/, r => r.abort());
  page.on('pageerror', e => js.push(e.message.slice(0, 300))); page.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource|vibrate|^(INFO|W0|I0|WARNING)|XNNPACK|gl_context|landmark_projection|inference_feedback/.test(t)) js.push(t.slice(0, 400)); });
  page.on('console', m => { if (/^Pháp sư phép/.test(m.text())) console.log('     trang báo: ' + m.text().slice(0, 300)); });
  page.on('response', r => { if (r.status() === 404 && r.url().startsWith(goc)) js.push('thiếu ' + r.url()); }); ctx.on('request', r => { if (/odml\.pa\.googleapis/.test(r.url())) ngoai.push(r.url()); });
  if (!quyen) await (await ctx.newCDPSession(page)).send('Browser.setPermission', { permission: { name: 'camera' }, setting: 'denied', origin: goc.slice(0, -1) });
  await page.goto(goc + 'game/phapsuphep.html', { waitUntil: 'load', timeout: 60000 }); await page.waitForFunction(() => window.__phapsuphep, null, { timeout: 90000 }); await page.waitForTimeout(2500);
  return { ctx, page, js, ngoai, ten, anh: n => page.screenshot({ path: path.join(OUT, `${ten}-${n}.png`), timeout: 60000 }) };
}
async function choi(browser, goc, kho) {
  const ten = kho[0]; let o; try { o = await moTrang(browser, goc, kho, true); } catch (e) { return dung(false, `${ten}: không mở được trang ${e.message.slice(0, 300)}`); }
  const { page, anh, js } = o, ps = f => page.evaluate(f);
  try {
    let s = await doKhung(page, ['h1', '#sach', '#choi', '.duoi small', '#mo .ve', 'footer']); dung(!s.length, `${ten}: màn mở gọn trong màn ${s.join(', ')}`); await anh('1-mo');
    const chu = await page.locator('#mo').innerText(); dung(/Cần tải xuống tài nguyên khoảng 23\sMB\./.test(chu) && !/nút bấm/i.test(await page.content()), `${ten}: đúng dòng chữ tải xuống, không còn nút chơi bằng nút bấm`);
    const t0 = Date.now(); await page.click('#choi'); await cho(page, () => ['gio', 'loi'].includes(document.body.dataset.pha), 180000); dung(await ps(() => document.body.dataset.pha) === 'gio', `${ten}: mở camera và tải MediaPipe xong sau ${((Date.now() - t0) / 1000).toFixed(0)} giây, chạy bằng ${await ps(() => __phapsuphep.T.bang)}`);
    if (await ps(() => document.body.dataset.pha) !== 'gio') throw new Error('không vào được màn tập');
    // camera giả chiếu ảnh tay thật: phải tự nhận 1, 2, 4, 5 ngón (không có ảnh 3 ngón nên gọi thẳng)
    await yen(page); s = await doKhung(page, ['.tap', '#hinhTay', '#cam p', '#phep', 'footer']); dung(!s.length, `${ten}: màn tập không đè nhau ${s.join(', ')}`);
    await cho(page, () => [1, 2, 4, 5].every(k => document.querySelectorAll('#phep span')[k - 1].classList.contains('xong')) || document.body.dataset.pha !== 'gio', 150000).catch(() => {});
    const nhan = await ps(() => [...document.querySelectorAll('#phep span')].map((e, i) => e.classList.contains('xong') ? i + 1 : 0).filter(Boolean).join()); dung(nhan === '1,2,4,5', `${ten}: MediaPipe nhận từ camera giả các số ngón ${nhan}, mỗi khung ${(await ps(() => __phapsuphep.T.ms)).toFixed(0)} ms`); await anh('2-tap');
    dung(await ps(() => { const v = document.getElementById('vd').getBoundingClientRect(); return v.width <= 2 && +getComputedStyle(document.getElementById('vd')).opacity < 0.05 && /Camera/.test(document.getElementById('camChu').textContent); }), `${ten}: không hiện hình camera, có dòng báo camera`);
    await ps(() => __phapsuphep.raPhep(3)); await cho(page, () => document.body.dataset.pha === 'choi', 20000); await yen(page);
    s = await doKhung(page, ['#tren .tron', '#mang', '.giua', '#cam p', '#phep', 'footer']); dung(!s.length, `${ten}: giao diện lúc chơi không đè nhau ${s.join(', ')}`);
    await page.click('#tren [data-home]'); dung(await page.locator('.hb-tip.on').count() === 1 && /phapsuphep/.test(page.url()), `${ten}: nút Trang chủ hỏi lại lần đầu`);
    // máy đánh hộ tới khi hạ 5 quái, rồi buông tay để thua
    await cho(page, () => { const P = __phapsuphep, V = P.V(), q = V.muc_tieu(), da = V.quai.find(o => o.loai === 'da' && o.z < 0.2); if (da) P.raPhep(5); else if (q && q.z < 0.8 && (!window.__cu || performance.now() - window.__cu > 500)) { window.__cu = performance.now(); P.raPhep(q.lop[0] + 1); } return V.ha >= 5 || V.het; }, 90000); const v = await ps(() => { const V = __phapsuphep.V(); return { ha: V.ha, diem: V.diem, chu: document.getElementById('diem').textContent }; }); dung(v.ha >= 5 && +v.chu === v.diem, `${ten}: hạ ${v.ha} quái, bảng điểm hiện ${v.chu}`); await anh('3-choi');
    await ps(() => { const V = __phapsuphep.V(); V.t = 120; V.so = 40; V.choTrum = 0; V.quai.length = 0; V.ra = 0; }); await page.waitForTimeout(3500); await anh('4-trum');
    await ps(() => { const V = __phapsuphep.V(); V.mang = 1; if (V.quai[0]) { V.quai[0].z = 0.03; V.quai[0].choang = 0; } }); await cho(page, () => !document.getElementById('het').hidden, 60000); await page.waitForTimeout(300); await yen(page);
    s = await doKhung(page, ['.the', 'footer']); const s2 = await doKhung(page, ['#hTen', '.so', 'dl', '#nua', '#het .ve']); dung(!s.length && !s2.length, `${ten}: bảng kết gọn, chữ không đè nhau ${[...s, ...s2].join(', ')}`); await anh('5-ket');
    await page.click('#nua', { timeout: 8000 }); await page.waitForTimeout(500); dung(await ps(() => document.body.dataset.pha === 'choi' && __phapsuphep.V().diem < 100), `${ten}: chơi lại được ván mới`);
  } catch (e) { dung(false, `${ten}: ${e.message.slice(0, 400)}`); await anh('loi').catch(() => {}); }
  dung(!js.length && !o.ngoai.length, `${ten}: không lỗi JavaScript, không gửi số liệu ra ngoài ${[...new Set([...js, ...o.ngoai])].join(' | ')}`); await o.ctx.close();
}

(async () => {
  await luat();
  if (process.argv[2] !== 'luat') {
    fs.mkdirSync(OUT, { recursive: true }); const { chromium } = require('playwright'), s = await may(), goc = `http://127.0.0.1:${s.address().port}/`;
    const b = await chromium.launch({ headless: false, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + path.resolve(process.argv[2])] });
    { const p = await b.newPage({ permissions: ['camera'] }); await p.goto(goc + 'maintenance.json'); console.log('     camera giả: ' + await p.evaluate(async () => { const d = (await navigator.mediaDevices.enumerateDevices()).map(x => x.kind).join(); try { const s = await navigator.mediaDevices.getUserMedia({ video: true }), t = s.getVideoTracks()[0].getSettings(); s.getTracks().forEach(x => x.stop()); return d + ' ' + JSON.stringify(t); } catch (e) { return d + ' ' + e.name + ': ' + e.message; } })); await p.close(); }
    for (const k of KHO) await choi(b, goc, k);
    // không cho dùng camera: phải ra bảng báo, có nút chép link
    try { const o = await moTrang(b, goc, ['tuchoi', 390, 844, 1], false); await o.page.click('#choi'); await cho(o.page, () => !document.getElementById('loi').hidden); await o.page.waitForTimeout(500); dung(await o.page.locator('#chep').isVisible() && !(await doKhung(o.page, ['#loiTen', '#loiChu', '#thuLai', '#chep', '#loi .ve'])).length, 'từ chối camera: hiện bảng báo và nút chép link'); await o.anh('1'); await o.ctx.close(); } catch (e) { dung(false, 'từ chối camera: ' + e.message.slice(0, 300)); }
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(goc + 'index.html', { waitUntil: 'load' }).catch(() => {}); await p.waitForTimeout(3000);
    await p.evaluate(() => { document.querySelectorAll('#intro-overlay').forEach(e => e.remove()); const e = document.getElementById('phapsuphep'); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(OUT, 'trangchu.png') });
    dung(await p.locator('#phapsuphep img').first().evaluate(e => e.complete && e.naturalWidth > 0).catch(() => false), 'trang chủ: biểu tượng Pháp sư phép tải được');
    await b.close(); s.close(); fs.writeFileSync(path.join(OUT, 'ket-qua.txt'), [...loi.map(x => 'HỎNG ' + x), ...bao.map(x => 'đạt  ' + x)].join('\n') + '\n');
  }
  console.log(`\n${bao.length} đạt, ${loi.length} hỏng`); process.exitCode = loi.length ? 1 : 0;
})();
