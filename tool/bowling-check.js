// Kiểm tra Bowling: vật lý ki trên Node (ki để yên không được tự đổ, ném vào khe dễ đổ hơn ném lệch), rồi chơi thử trong Chromium
// của Playwright ở điện thoại dọc, điện thoại nhỏ, điện thoại ngang và máy tính: kéo ná bằng con trỏ thật, nghỉ rồi chơi tiếp, chơi khi không tải được Rapier.
//
// Chạy:  node tool/bowling-check.js          (ảnh lưu ở tool-out/bowling/)
//        node tool/bowling-check.js vatly    (chỉ phần vật lý, không cần Playwright)
// Thoát mã 1 nếu có lỗi JavaScript hoặc một bước không ra đúng kết quả.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'tool-out', 'bowling');
const loi = [], bao = [], dung = (dk, chu) => { (dk ? bao : loi).push(chu); console.log((dk ? 'đạt  ' : 'HỎNG ') + chu); };

async function vatLy() {
  require(path.join(ROOT, 'game/bowling/bowling-core.js')); const BW = globalThis.BW;
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-')), nap = async (f, t) => { fs.copyFileSync(path.join(ROOT, 'game', f), path.join(tam, t)); return import(pathToFileURL(path.join(tam, t))); };
  const m = await nap('rutkhoi/vendor/rapier3d.js', 'rapier.mjs'), R = m.default && m.default.World ? m.default : m; await R.init();
  const S = (await nap('bowling/bowling-rapier.js', 'bowling.mjs')).taoRapier(R, BW);
  let s = 7; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  let dung0 = 0;
  for (let v = 0; v < 8; v++) {                       // ki tự đứng 4 giây, không có bóng
    const p = BW.rack(), k = new S(BW.FRAMES[0], p, { rnd }); k.launch(0, 0, 8, 0); p.forEach(q => q.body.wakeUp());
    for (let i = 0; i < 960; i++) k.w.step(k.q);
    dung0 += p.filter(q => { const r = q.body.rotation(); return 1 - 2 * (r.x * r.x + r.z * r.z) > 0.999; }).length;
  }
  dung(dung0 === 80, `ki để yên 4 giây không tự đổ (${dung0}/80 đứng thẳng)`);
  const nem = (x, fi = 0) => { let d = 0, X = 0, xong = 0; for (let k = 0; k < 16; k++) { const p = BW.rack(), m2 = new S(BW.FRAMES[fi], p, { rnd, tiltSign: 1, phase: k }); m2.launch(x + (rnd() - 0.5) * 0.008, 0, 8.2, 0); let i = 0; while (!m2.done && i++ < 3360) m2.step(1 / 240); xong += m2.done; const n = 10 - m2.standing(); d += n; X += n === 10; } return { d: d / 16, X, xong }; };
  const khe = nem(0.065), giua = nem(0), ria = nem(0.3), ranh = nem(0.5, 4);
  dung(khe.X >= 9 && khe.X > giua.X + 4, `ném vào khe dễ Strike nhất: khe ${khe.X}/16, chính diện ${giua.X}/16`);
  dung(giua.d > 5 && giua.d < 9 && ria.d > 3.5 && ria.d < 8, `ném lệch còn sót ki: chính diện ${giua.d.toFixed(1)} ki, rìa ${ria.d.toFixed(1)} ki`);
  dung(khe.xong + giua.xong + ria.xong + ranh.xong === 64, 'lượt ném nào cũng kết thúc');
}

const LOAI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };
const may = () => new Promise(xong => { const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': LOAI[path.extname(p).toLowerCase()] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1', () => xong(s)); });
const KHO = [['doc', 390, 844, 1], ['nho', 360, 640, 1], ['ngang', 844, 390, 1], ['maytinh', 1280, 720, 0], ['duphong', 390, 844, 1]];
const cho = (page, f, lau = 90000, o) => page.waitForFunction(f, o, { timeout: lau, polling: 60 });

async function choi(browser, goc, [ten, w, h, cham]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!cham, isMobile: !!cham }), page = await ctx.newPage(), js = [], duPhong = ten === 'duphong';
  await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); } catch (e) {} });
  await page.route(/firebaseio|firebasedatabase/, r => r.abort());
  if (duPhong) await page.route(/rapier3d\.js/, r => r.abort());
  page.on('pageerror', e => js.push(e.message.slice(0, 300))); page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource|vibrate/.test(m.text())) js.push(m.text().slice(0, 600)); });
  page.on('response', r => { if (r.status() === 404 && r.url().startsWith(goc)) js.push('thiếu ' + r.url()); });
  const anh = n => page.screenshot({ path: path.join(OUT, `${ten}-${n}.png`), timeout: 60000 });
  const keo = async () => {                            // kéo ná: chạm bóng, kéo lùi xuống, thả
    const y0 = h * (h > w ? 0.7 : 0.45), x = w / 2 + (h > w ? 0 : 0); await page.mouse.move(x, y0); await page.mouse.down(); await page.mouse.move(x, y0 + 30, { steps: 3 }); await page.mouse.move(x, Math.min(h - 6, y0 + Math.min(200, h * 0.45)), { steps: 5 }); await page.mouse.up();
  };
  try {
    await page.goto(goc + 'game/bowling.html', { waitUntil: 'load', timeout: 60000 });
    await page.click('#playBtn'); await cho(page, () => window.__bw.state === 'aim');
    const t = await page.evaluate(() => ({ r: !!window.BWR, v3d: !!window.__bw.v3d })); dung(t.r === !duPhong && t.v3d, `${ten}: vào làn, Rapier ${t.r ? 'có' : 'không'}, hình 3D ${t.v3d ? 'có' : 'không'}`);
    await page.waitForTimeout(1500); await anh('1-ngam');
    await page.evaluate(() => { window.__bw.ball.x = 0.065; });
    await keo(); dung(await page.evaluate(() => window.__bw.state) === 'roll', `${ten}: kéo ná ném được bóng`);
    await cho(page, () => window.__bw.pins.some(p => p.st !== 0) || window.__bw.state !== 'roll'); await page.waitForTimeout(350); await anh('2-cham');
    await cho(page, () => window.__bw.state === 'result' || window.__bw.state === 'aim' || window.__bw.state === 'sweep'); await anh('3-ket');
    await cho(page, () => window.__bw.state === 'aim');
    const a = await page.evaluate(() => ({ f: JSON.stringify(window.__bw.G.frames), n: window.__bw.G.frames.flat().length, ki: window.__bw.pins.filter(p => p.st === 0).length }));
    dung(a.n === 1 && a.ki > 0, `${ten}: tính điểm sau lần ném ${a.f}, còn ${a.ki} ki trên sàn`);
    await page.click('#pauseBtn'); await page.click('#quitBtn'); await page.click('#resumeSave'); await cho(page, () => window.__bw.state === 'aim');
    const b = await page.evaluate(() => ({ f: JSON.stringify(window.__bw.G.frames), ki: window.__bw.pins.filter(p => p.st === 0).length })); dung(a.f === b.f && a.ki === b.ki, `${ten}: nghỉ rồi chơi tiếp giữ nguyên ván`);
    await page.evaluate(() => window.__bw.throwBall(0.8, 0)); await cho(page, () => window.__bw.G.frames.flat().length === 2); await cho(page, () => window.__bw.state === 'aim'); dung(true, `${ten}: ném được lần hai`); await anh('4-sau');
    if (ten === 'doc') {                              // nhảy tới khung cuối để xem bảng hết ván
      await page.evaluate(() => { const G = window.__bw.G; G.frames = Array.from({ length: 9 }, () => [3, 4]).concat([[]]); G.fi = 9; });
      for (let i = 0; i < 3 && await page.evaluate(() => window.__bw.state) !== 'over'; i++) { const n = await page.evaluate(() => { const k = window.__bw.G.frames[9].length; window.__bw.throwBall(0.7, 0); return k; }); await cho(page, k => window.__bw.G.frames[9].length > k, 90000, n); await cho(page, () => window.__bw.state === 'aim' || window.__bw.state === 'over'); }
      await cho(page, () => document.getElementById('over').classList.contains('on')); await page.waitForTimeout(500); const d = +await page.textContent('#overScore'); dung(d >= 63 && d <= 93, `${ten}: hết ván ra bảng điểm (${d})`); await anh('5-het');
    }
  } catch (e) { dung(false, `${ten}: ${e.message.slice(0, 400)}`); await anh('loi').catch(() => {}); }
  dung(!js.length, `${ten}: không lỗi JavaScript ${[...new Set(js)].join(' | ')}`); await ctx.close();
}

(async () => {
  await vatLy();
  if (process.argv[2] !== 'vatly') {
    fs.mkdirSync(OUT, { recursive: true }); const { chromium } = require('playwright'), s = await may(), goc = `http://127.0.0.1:${s.address().port}/`;
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    for (let i = 0; i < KHO.length; i += 2) await Promise.all(KHO.slice(i, i + 2).map(k => choi(b, goc, k)));
    await b.close(); s.close(); fs.writeFileSync(path.join(OUT, 'ket-qua.txt'), [...loi.map(x => 'HỎNG ' + x), ...bao.map(x => 'đạt  ' + x)].join('\n') + '\n');
  }
  console.log(`\n${bao.length} đạt, ${loi.length} hỏng`); process.exitCode = loi.length ? 1 : 0;
})();
