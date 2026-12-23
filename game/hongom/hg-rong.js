/* Hồn Gốm - con rồng: thân chạy theo vệt bay của đầu, bờm và râu là dây có quán tính. */
(function () {
'use strict';
const HG = window.HG, kep = HG.kep;
HG.RONG = {
  con: { ten: 'Rồng Con', dai: 6.2, beo: .37, vay: [.62, 0, 0], net: [1, 0, 0], bung: [.18, .28, 0], vayLung: [.75, 0, 0] },
  lua: { ten: 'Rồng Lửa', mo: 'Hoả biến cháy lâu gấp rưỡi', can: 2, luat: { hoa: 1.5 }, dai: 6.0, beo: .37, vay: [.05, .62, 0], net: [.35, 1, 0], bung: [0, .10, .20], vayLung: [.10, .95, 0], bom: [.15, 1, 0], bomT: [0, .45, 0] },
  may: { ten: 'Rồng Mây', mo: 'Rơi thật chậm, lượn được trên trời', can: 5, luat: { nhe: .62 }, dai: 6.6, beo: .36, vay: [.10, 0, .05], net: [.85, 0, 0], bung: [0, .20, .04], vayLung: [.28, 0, .06], bom: [.30, 0, .05], bomT: [.04, 0, 0] },
  bien: { ten: 'Rồng Biển', mo: 'Hút hạt kim nhũ ở gần', can: 8, luat: { hut: 3.1, noi: 1.06 }, dai: 7.2, beo: .33, vay: [.10, 0, .78], net: [.75, 0, .55], bung: [0, .14, .22], vayLung: [.15, 0, 1], bom: [.35, 0, 1], bomT: [0, 0, .42] },
  dem: { ten: 'Rồng Đêm', mo: 'Đà cao hơn, bổ nhào phá được đá', can: 12, luat: { da: 2, phaDa: 1 }, dai: 7.4, beo: .39, vay: [1.25, .15, 0], net: [1.4, .3, 0], bung: [.50, .70, 0], vayLung: [1.3, .5, 0], bom: [.2, .9, .05], bomT: [0, .4, 0] },
};
HG.taoRong = function (dang) {
  const R = { d: HG.RONG[dang] || HG.RONG.con, X: [], vet: [], bom: [], rau: [], chop: 0, ham: 0, mat: '', vang: 0, dao: 0 };
  const N = 54;
  R.k = 1.18;
  R.dat = (x, y, g = 0) => { R.vet = []; for (let i = 0; i < 260; i++) R.vet.push([x - i * .05 * Math.cos(g), y - i * .05 * Math.sin(g) + Math.sin(i * .09) * .25 * Math.min(1, i / 40)]); R.bom = Array.from({ length: 9 }, () => []); R.rau = [[], []]; R.tr = Array(9).fill(g); R.x = x; R.y = y; R.g = R.gd = g; };
  R.dat(0, 0);
  R.buoc = (dt, x, y, g, t, nuoc) => { // vệt dày đều 5 cm
    let l = R.vet[0], d = Math.hypot(x - l[0], y - l[1]); while (d > .05) { const k = .05 / d, nx = l[0] + (x - l[0]) * k, ny = l[1] + (y - l[1]) * k; l = [nx, ny]; R.vet.unshift(l); if (R.vet.length > 330) R.vet.length = 330; d = Math.hypot(x - nx, y - ny); }
    R.x = x; R.y = y; let e = g - R.gd; while (e > Math.PI) e -= HG.TAU; while (e < -Math.PI) e += HG.TAU; R.gd += e * Math.min(1, dt * 16); R.g = g; R.t = t; R.dao += dt * (nuoc ? 9 : 5);
    // thân: lấy mẫu trên vệt, cộng thêm nhịp uốn riêng
    const D = R.d, n = R.vet.length; R.X.length = 0; const bk = D.dai / (N - 1);
    for (let i = 0; i < N; i++) { const s = i * bk, j = Math.min(n - 2, s / .05), a = Math.floor(j), f = j - a, p = R.vet[a], q = R.vet[a + 1]; const px = p[0] + (q[0] - p[0]) * f, py = p[1] + (q[1] - p[1]) * f; const j2 = Math.min(n - 1, a + 5), j0 = Math.max(0, a - 5), u = R.vet[j0], v = R.vet[j2]; let tx = u[0] - v[0], ty = u[1] - v[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const k = s / D.dai, uon = Math.sin(s * 1.75 - R.dao) * .20 * Math.min(1, s * .7) * (.7 + .5 * k); const w = D.beo * (k < .10 ? .80 + k * 1.6 : k < .45 ? .96 + .12 * Math.sin((k - .1) / .35 * Math.PI) : Math.pow(Math.max(0, 1 - (k - .45) / .58), .85) * .96) + .012; R.X.push({ x: px - ty * uon, y: py + tx * uon, nx: 0, ny: 0, t: s, w }); }
    for (let i = 0; i < N; i++) { const a = R.X[Math.max(0, i - 1)], b = R.X[Math.min(N - 1, i + 1)]; let tx = a.x - b.x, ty = a.y - b.y; const m = Math.hypot(tx, ty) || 1; R.X[i].nx = -ty / m; R.X[i].ny = tx / m; }
    // bờm và râu: mỗi sợi nhớ hướng đầu trễ dần theo khúc, nên vẩy theo tay lái
    for (let j = 0; j < 9; j++) { let e = (j ? R.tr[j - 1] : R.gd) - R.tr[j]; while (e > Math.PI) e -= HG.TAU; while (e < -Math.PI) e += HG.TAU; R.tr[j] += e * Math.min(1, dt * (nuoc ? 15 : 22)); }
    const c = Math.cos(R.gd), s = Math.sin(R.gd), K = R.k;
    R.bom.forEach((L, i) => { const k = i / (R.bom.length - 1), ax = (.10 - k * .72) * K, ay = (.52 - k * .20) * K, l = (.20 - .05 * Math.abs(k - .35)) * K * (nuoc ? 1.05 : 1.0); let px = x + ax * c - ay * s, py = y + ax * s + ay * c; L[0] = [px, py]; for (let j = 1; j < 7; j++) { const g = R.tr[Math.min(8, j + 1)] + 1.75 + k * .75 + Math.pow(j / 6, .8) * (1.0 - k * .35) + Math.sin(t * 7 - j * .95 + i * .8) * .20 * (j / 3); px += Math.cos(g) * l; py += Math.sin(g) * l; L[j] = [px, py]; } });
    R.rau.forEach((L, i) => { const sg = i ? -1 : 1; let px = x + (1.12 * c - (i ? .06 : .38) * s) * K, py = y + (1.12 * s + (i ? .06 : .38) * c) * K; L[0] = [px, py]; for (let j = 1; j < 10; j++) { const g = R.tr[Math.min(8, j)] + sg * (.55 + 2.35 * Math.min(1, j / 5) + (j > 6 ? -.5 : 0)) + Math.sin(t * 5 - j * .75 + i) * .30 * (j / 9); px += Math.cos(g) * .21 * K; py += Math.sin(g) * .21 * K; L[j] = [px, py]; } });
    R.chop -= dt; if (R.chop < -.14) R.chop = 1.6 + Math.random() * 3.2; };
  const vangHoa = (c, k) => k <= 0 ? c : [c[0] * (1 - k * .72), c[1] * (1 - k) + .92 * k * Math.max(...c), c[2] * (1 - k) + .92 * k * Math.max(...c)];
  R.ve = (V, H) => { const D = R.d, X = R.X; if (!X.length) return; const k = R.vang, c = Math.cos(R.gd), s = Math.sin(R.gd), mau = [1, 1, 1, 1], net = k > 0 ? [.9 * (1 - k * .15), .25 * k, .25 * k] : D.net, vay = vangHoa(D.vay, k), o = { a: [5.2, 5.4, 2.1, 5.0], b: [-.34, 0, 0, 0], net, vay, bung: vangHoa(D.bung, k) };
    const chan = (i, tr, sg) => { const p = X[i], q = X[i - 1], g = Math.atan2(q.y - p.y, q.x - p.x), l = Math.sin(R.dao * .9 + i) * .35; V.ve(H.chan, p.x - p.nx * p.w * .55, p.y - p.ny * p.w * .55, .92 * sg, .92, g + l - (tr ? .55 : .1), tr ? [1, 1, 1, 1] : mau); };
    const ne = R.toi ? .30 : 0; V.net(X.map((p, i) => [p.x, p.y, i < 3 ? .8 : i > N - 5 ? .5 : 1]), 2.3, ne, 2, .62); V.cham(R.x + c * .5, R.y + s * .5, 1.35, ne, .6, 6); // chừa men trắng quanh thân cho nổi hình
    chan(16, 1, 1); chan(33, 1, 1);
    const cu = X[N - 1], cv = X[N - 3]; V.ve(H.duoi, cu.x, cu.y, 1, 1, Math.atan2(cv.y - cu.y, cv.x - cu.x) + Math.sin(R.dao - 5) * .25, k > 0 ? [1 - k * .3, 1, 1, 1] : mau);
    const F = X.slice(3, N - 2).map(p => ({ ...p, w: .30 * Math.min(1, .5 + p.w) })); F.forEach((p, i) => { const q = X[i + 3]; p.x = q.x + q.nx * q.w * .86; p.y = q.y + q.ny * q.w * .86; p.w = .46 * Math.min(1, q.w / .3); }); V.than(F, 1, { ...o, vay: vangHoa(D.vayLung, k) }, 0, 1, 0, 1);
    V.than(X, 0, o); chan(14, 0, 1); chan(31, 0, 1);
    const K = R.k, bomN = k > .5 ? [.3, .7, .7] : D.bom || [.92, 0, 0], bomT = k > .5 ? [0, .9, .9] : D.bomT || .30;
    for (let i = R.bom.length - 1; i >= 0; i--) { const P = R.bom[i].map((q, j) => [q[0], q[1], [.55, .95, 1.15, 1.05, .8, .5, .08][j]]), Q = HG.cong(P, false, .09); V.net(Q, .30 * K, bomN, 1); V.net(Q.map(p => [p[0], p[1], p[2] * .52 - .03]), .30 * K, bomT, 1); }
    const md = k > 0 ? [1 - k * .2, 1, 1, 1] : mau; V.ve(H.dauHam, R.x, R.y, K, K, R.gd - R.ham * .42, md); V.ve(H.dau, R.x, R.y, K, K, R.gd + R.ham * .10, md);
    const mx = .40 * K, my = .27 * K, ma = R.mat === 'dau' ? H.matDau : R.mat === 'vui' || R.chop < 0 ? H.matNham : H.mat; V.ve(ma, R.x + mx * c - my * s, R.y + mx * s + my * c, K * 1.06, K * 1.06, R.gd + R.ham * .1);
    for (const L of R.rau) V.net(HG.cong(L.map((q, j) => [q[0], q[1], 1.15 - j / 10]), false, .08), .085, k > .5 ? [.2, .9, .9] : .95, 1); V.xa(); };
  return R;
};
})();
