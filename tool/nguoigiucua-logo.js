/* Logo động của Người giữ cửa: dựng từ chính bộ kính màu trong game rồi ghép thành picture/icon/nguoigiucua.webp (lặp) và nguoigiucua-tinh.webp (ảnh đứng).
   Mười hai mảnh kính sáng dần theo chiều kim đồng hồ trong lúc người mặc áo cam bước tới; hết vòng thì thời gian lật, áo hoá xanh, người quay lưng đi ngược và kính tắt dần trở lại.
   Cách chạy: node tool/nguoigiucua-logo.js [thư mục khung hình tạm] [chỉ xem: các giây cách nhau dấu phẩy] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const GOC = path.join(__dirname, '..'), TAM = process.argv[2] || fs.mkdtempSync('/tmp/ngclogo-'), XEM = process.argv[3], DAI = 4.8, FPS = 25, CO = 176, W = 480;
const trang = `<!doctype html><body style="margin:0;background:#111"><canvas id="cv"></canvas><canvas id="out" width="${W}" height="${W}"></canvas><script src="/game/nguoigiucua/ngc-luat.js"></script><script src="/game/nguoigiucua/ngc-kinh.js"></script><script src="/game/nguoigiucua/ngc-hinh.js"></script><script>
const W = ${W}, DAI = ${DAI}, TAU = Math.PI * 2, kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), k01 = (t, a, b) => kep((t - a) / (b - a)), muot = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
const K = NGC.taoKinh(cv); K.co(W, W, 1); const N = NGC.nuong(128); K.duaTap(N.c, N.m);
const T = new NGC.Tho(W, W), C = W / 2, P = f => { const p = new Path2D(); f(p); return p; }, R0 = 150, R1 = 184, R2 = 247, D = (a, r) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
const MAU = ['#e2442f', '#f2a024', '#2f74d8', '#f4c843', '#d23a6a', '#22a06c', '#f08a24', '#3f9be8', '#e2442f', '#f4c843', '#7a48d0', '#22a06c'], NHAT = ['#f7a23a', '#c8362c', '#f4c843', '#2f74d8', '#f2a024', '#d23a6a', '#2f74d8', '#c8362c', '#f4c843', '#7a48d0', '#f2a024', '#c8362c'];
T.xoa('#14131f', 71); // góc ngoài: kính chàm và đỏ rượu
for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + .1, b = a + TAU / 16, p = P(g => { g.moveTo(...D(a, R2)); g.arc(C, C, R2, a, b); g.lineTo(...D(b, 460)); g.lineTo(...D(a, 460)); g.closePath(); }); T.kinh(p, ['#2b2a78', '#6a1f3c', '#20468c'][i % 3], 66 + i % 4).chi(p, 9); }
for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * TAU / 12, b = a + TAU / 12, vong = (r, q) => P(g => { g.arc(C, C, q, a, b); g.arc(C, C, r, b, a, true); g.closePath(); }); T.kinh(vong(R0, R1), NHAT[i], 40 + i); T.kinh(vong(R1, R2), MAU[i], 52 + i); T.chi(vong(R0, R1), 10); T.chi(vong(R1, R2), 10); }
T.kinh(P(g => g.arc(C, C, R0, 0, TAU)), (() => { const g = T.x.createLinearGradient(0, C - R0, 0, C + R0); g.addColorStop(0, '#2a2f86'); g.addColorStop(1, '#5a3a9a'); return g; })(), 64); T.chi(P(g => g.arc(C, C, R0, 0, TAU)), 15); T.chi(P(g => g.arc(C, C, R2, 0, TAU)), 17);
for (let i = 0; i < 12; i++) T.moi(...D(-Math.PI / 2 + i * TAU / 12, R2), 12); K.duaTinh(T.c, T.m);
// thời gian: 0 đến L1 xuôi, L1 đến L2 lật, L2 đến L3 ngược, L3 đến hết lật lại
const L1 = 1.95, L2 = 2.4, L3 = 4.35, s = 262, CH = NGC.CANH[0], H = new Float32Array(120 * 8); let hat = 7; const ng = () => (hat = hat * 16807 % 2147483647) / 2147483647, TIA = Array.from({ length: 30 }, () => [ng() * TAU, .6 + ng() * .7, 5 + ng() * 10]);
function khung(t) {
  const xuoi = t < (L1 + L2) / 2 || t > (L3 + DAI) / 2, vong = t < L1 ? muot(k01(t, 0, L1)) * .35 + k01(t, 0, L1) * .65 : t < L2 ? 1 : t < L3 ? 1 - (muot(k01(t, L2, L3)) * .35 + k01(t, L2, L3) * .65) : 0, tay = vong * 12;
  for (let i = 0; i < 12; i++) { const k = kep(tay - i), moi = Math.exp(-Math.abs(tay - i - .5) * 1.1) * (t < L1 || t > L2 && t < L3 ? 1 : 0), v = t > L1 && t < L2 + .3 ? Math.sin(Math.PI * k01(t, L1 - .05, L2 + .3)) * .5 : 0; K.sang(40 + i, .15 + k * .72 + moi * .6 + v, .01 + k * .10 + moi * .25); K.sang(52 + i, .13 + k * .74 + moi * .6 + v, .01 + k * .10 + moi * .25); }
  for (let i = 0; i < 4; i++) K.sang(66 + i, .42 + .08 * Math.sin(t / DAI * TAU + i)); K.sang(71, .5); K.sang(64, .40, .0, xuoi ? null : [70, 16, 56, .80]);
  const g1 = k01(t, L1, L2), g2 = k01(t, L3, DAI), lat = g1 > 0 && g1 < 1 ? g1 : g2 > 0 && g2 < 1 ? g2 : -1, d = xuoi ? 1 : -1, nhay = lat < 0 ? 0 : Math.sin(Math.PI * lat), nhip = 1.95 / 3; // ba sải chân mỗi lượt
  const pha = xuoi ? k01(t, 0, L1) * 3 : k01(t, L2, L3) * 3, f = pha % 1, buoc = lat < 0, nhun = buoc ? Math.abs(Math.sin(f * TAU)) * 9 : nhay * 44, chan = C + 158 - nhun;
  const co = lat < 0 ? 1 : Math.abs(Math.cos(Math.PI * lat)) * .92 + .08, nen = lat < 0 ? 1 : 1 + nhay * .06, ten = 'n' + d + (buoc ? 'bd' + Math.floor(f * 6) % 6 : 'ty0'), S = { t: t / DAI * 6, troi: .3 + Math.sin(t / DAI * TAU) * .05, chieu: xuoi ? 1 : -1, xa: [1.10, .86, .78], xb: [1.32, .98, .66], ya: [.62, .82, 1.30], yb: [.70, 1.0, 1.42], trang: [C, C, 60, 0], trangMau: [1, 1, 1], cuaSo: [0, 0, W, W], phong: [0, 0, 1], toi: 1, ui: [], o: [], den: [], song: [0, 0, 0, 0], hat: H, soHat: 0 };
  if (lat >= 0) S.song = [C, C + 10, lat * 520, 1.5 * (1 - lat * .5)], S.chieu = lat < .5 ? (g1 > 0 && g1 < 1 ? 1 : -1) : S.chieu; if (lat >= .5) S.song[3] = 0.0001 + S.song[3] * 0; 
  K.sang(240, 1.10, .07); K.sang(248, .72, .10); const ww = 1.16 * s * co, hh = 1.32 * s * nen, q = N.o['q' + d], e = N.o[ten], r = 1.02 * s;
  S.o.push({ x: C - r / 2 * (lat < 0 ? 1 : .6 + .4 * co), y: chan - .80 * s * nen - r / 2, w: r * (lat < 0 ? 1 : .6 + .4 * co), h: r, u: q.u, id: 248, xoay: t / DAI * TAU / 3 * d, tam: .5 });
  S.o.push({ x: C - ww / 2, y: chan - 1.25 * s * nen, w: ww, h: hh, u: d < 0 && buoc ? [e.u[2], e.u[1], e.u[0], e.u[3]] : e.u, id: 240, xoay: buoc ? d * .05 * Math.sin(Math.PI * (f * 2 % 1)) : 0 });
  S.den.push([[C + d * 70 * co, chan - .30 * s, 170, .50 + nhay * .9], d > 0 ? [1.5, .9, .4, 0] : [.4, .95, 1.6, 0]]);
  if (t < L1 || t > L2 && t < L3) { const a = -Math.PI / 2 + tay / 12 * TAU; S.den.push([[...D(a, 200), 74, 1.5], [1.5, 1.3, 1, 0]]); const z = D(a, 216); H.set([z[0], z[1], 86, 0, 1, .92, .7, .55], 0); S.soHat = 1; }
  if (lat > 0) { TIA.forEach(([a, v, r], i) => { const k = kep(lat * 1.05), z = D(a, 70 + (1 - (1 - k) ** 3) * 210 * v), o = S.soHat++ * 8; H.set([z[0], z[1], r * 3.4 * (1 - k * .5), 0, ...(d > 0 ? [1.6, 1.2, .5] : [.6, 1.2, 1.7]), Math.sin(Math.PI * k) * .95], o); }); }
  K.ve(S);
}
const g2d = out.getContext('2d'); window.ve = t => { khung(((t % DAI) + DAI) % DAI); g2d.globalAlpha = 1; g2d.drawImage(cv, 0, 0); return out.toDataURL('image/png').slice(22); }; window.xong = 1;
</script>`;
const LOAI = { '.js': 'text/javascript' };
(async () => {
  const may = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(trang); } fs.readFile(path.join(GOC, path.normalize(u)), (e, d) => { r.statusCode = e ? 404 : 200; r.setHeader('content-type', LOAI[path.extname(u)] || 'application/octet-stream'); r.end(e ? '' : d); }); }).listen(0); await new Promise(r => may.once('listening', r));
  const N = Math.round(DAI * FPS), ds = XEM ? XEM.split(',').map(Number) : Array.from({ length: N }, (_, i) => i / FPS), nhom = XEM ? 1 : 3; fs.mkdirSync(TAM, { recursive: true });
  await Promise.all(Array.from({ length: nhom }, async (_, g) => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1000, height: 500 } }); p.on('pageerror', e => console.log('LỖI', e.message)); await p.goto('http://localhost:' + may.address().port + '/'); await p.waitForFunction(() => window.xong, null, { timeout: 30000 });
    for (let i = g; i < ds.length; i += nhom) fs.writeFileSync(path.join(TAM, `k${String(i).padStart(3, '0')}.png`), Buffer.from(await p.evaluate(t => ve(t), ds[i]), 'base64')); await b.close(); }));
  may.close(); if (XEM) return; const ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]), I = path.join(GOC, 'picture/icon/');
  ff(['-framerate', FPS, '-i', path.join(TAM, 'k%03d.png'), '-vf', `scale=${CO}:${CO}:flags=area`, '-c:v', 'libwebp_anim', '-q:v', '52', '-compression_level', '6', '-loop', '0', I + 'nguoigiucua.webp']); ff(['-i', path.join(TAM, 'k036.png'), '-vf', `scale=${CO}:${CO}:flags=area`, '-c:v', 'libwebp', '-q:v', '82', I + 'nguoigiucua-tinh.webp']);
  for (const f of ['nguoigiucua.webp', 'nguoigiucua-tinh.webp']) console.log(f, (fs.statSync(I + f).size / 1024).toFixed(0) + ' KB');
})();
