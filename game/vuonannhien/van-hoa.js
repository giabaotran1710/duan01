// Vườn an nhiên - dáng của 28 loài cây hoa và 6 loài nấm ở các khu mới (dùng chung bộ khối trong van-hinh.js).
// Mỗi hàm nhận (g, id, rnd, biến thể) và trả { h, r, heads }, toạ độ cục bộ, gốc ở mặt đất.
import { C, HM, tube, blade, themDang, mucGon } from './van-hinh.js?v=20261226d';
const { TAU, mix, mul, add, sub, sc, madd, dot, cross, norm, perp, jit, bez, bez3, leafAt, sphere, disk, head, stem, pinnate, LEAF, G, KIND_HEAD } = HM;
const UP = [0, 1, 0], pick = (a, i) => a[i % a.length].map(C);
const dir = (yaw, el = 0) => [Math.cos(yaw) * Math.cos(el), Math.sin(el), Math.sin(yaw) * Math.cos(el)];
const HO = (p, yaw) => ({ ax: [0, 0, 0, KIND_HEAD(0, yaw)], hd: [p[0], p[1], p[2], 0] });
const quanh = (F) => { const R0 = perp(F), T0 = cross(F, R0); return (a) => add(sc(R0, Math.cos(a)), sc(T0, Math.sin(a))); };

// Hoa hình chuông/ống: thân phình dần, miệng chia thuỳ và loe. cols: [đáy, giữa, miệng]
function chuong(g, p, F, len, r, cols, o, P = {}) {
  const gon = mucGon(), seg = gon ? 6 : (P.seg || 10), nu = gon ? 3 : 6, lob = P.lob || 5, ne = P.neck ?? 0.5, loe = P.loe ?? 0.35, Q = quanh(F), th = P.th ?? 0.14;
  g.grid(nu, seg, (u, v, out) => {
    const a = v * TAU, w = Math.cos(a * lob), k = u * u * u * u;
    const rr = r * (ne + (1 - ne) * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2) + loe * k * (1 + 0.35 * w));
    out.p = add(madd(p, F, u * len * (1 + th * w * k)), sc(Q(a), u < 0.01 ? r * ne * 0.4 : rr));
    out.c = u < 0.5 ? mix(cols[0], cols[1], u * 2) : mix(cols[1], cols[2], (u - 0.5) * 2);
  }, Object.assign({ pt: 2 }, o));
}
// Nón nhuỵ gồ cao (cúc nón, cúc mắt đen)
function non(g, p, F, r, h, n, cols, o, rnd) {
  const Q = quanh(F);
  g.grid(mucGon() ? 3 : 6, mucGon() ? 7 : 12, (u, v, out) => { const a = v * TAU, rr = r * Math.cos(u * Math.PI / 2); out.p = add(madd(p, F, Math.sin(u * Math.PI / 2) * h), sc(Q(a), rr)); out.c = mix(cols[0], cols[1], u); }, o);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = i * 2.39996, e = u * Math.PI / 2, d = norm(add(sc(Q(a), Math.cos(e) / r), sc(F, Math.sin(e) / h))); g.bump(add(madd(p, F, Math.sin(e) * h), sc(Q(a), r * Math.cos(e))), d, r * 0.1, r * 0.26, jit(mix(cols[2], cols[3] || cols[2], u), rnd, 0.25), o); }
}
// Hoa nhỏ nhiều cánh gắn quanh một điểm
function hoaNho(g, p, F, n, len, wid, cols, o, P = {}) {
  const Q = quanh(F), off = P.off || 0;
  for (let k = 0; k < n; k++) { const R = Q(off + k / n * TAU), L = norm(add(R, sc(F, P.ng ?? 0.25))), W = norm(cross(F, R)); blade(g, madd(p, R, P.r0 || 0), L, W, cross(L, W), { len, wid, a: P.a ?? 0.6, b: P.b ?? 0.4, cup: P.cup ?? 0.15, curl: P.curl ?? -0.2, cols, pt: 2, nu: P.nu || 3, nv: 2 }, o); }
}
// Bụi lá gươm mọc từ gốc
function laGuom(g, n, rnd, P, r0 = 0.04, el = 1.2, dl = 0.25) { for (let k = 0; k < n; k++) { const a = k * 2.4 + rnd(); leafAt(g, [Math.cos(a) * r0 * rnd(), 0, Math.sin(a) * r0 * rnd()], a, el - rnd() * dl, Object.assign({}, P, { len: P.len * (0.75 + rnd() * 0.4), cols: P.cols.map((c) => jit(c, rnd, 0.12)) })); } }
const XD = [C('#2f5a24'), C('#477a32'), C('#6c9a45')], XB = [C('#3f6a52'), C('#5a8a6c'), C('#7fa888')], XAM = [C('#5a7058'), C('#7d9478'), C('#9cb094')];
const thanC = [C('#4a6b2e'), C('#6b8f42')];

const L = {};
L.mynhan = (g, id, rnd, vi) => {
  const pal = pick([['#5a0608', '#c8140c', '#e8301a'], ['#7a2438', '#ec6a86', '#f8a8b6'], ['#c06a30', '#f59a3a', '#ffc070']], vi), heads = [];
  for (let k = 0; k < 12; k++) pinnate(g, [0, 0.01 + rnd() * 0.04, 0], k * 2.4 + rnd(), 0.35 + rnd() * 0.5, LEAF(0.045, 0.012, { rach: 0.13, serr: 0.8, cols: [C('#3f6240'), C('#567c50'), C('#749a66')], nu: 3, nv: 2 }), rnd, 4);
  const n = 4 + Math.floor(rnd() * 3);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), h = 0.42 + rnd() * 0.24, l = 0.05 + rnd() * 0.1, top = [Math.cos(a) * l, h, Math.sin(a) * l];
    const cv = stem(g, [0, 0, 0], top, [Math.cos(a + 2) * 0.05, 0, Math.sin(a + 2) * 0.05], 0.0022, 0.0018, [C('#5a7a3e'), C('#7a9a58')], rnd, 4);
    if (s === n - 1) { const q = add(cv(1), [0.015, -0.01, 0]); sphere(g, q, 0.009, C('#5a7a44'), HO(q), 4, 6, 1.6); continue; }
    const F = norm([Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45]);
    const ly = (r0, w) => ({ n: 2, len: 0.046, wid: w, a: 0.42, b: 0.22, th: 24, thc: 80, cup: 0.42, curl: 0.35, ruf: 0.5, cols: pal, edge: -0.12, r0, jit: 0, nu: 6, nv: 7 });
    head(g, top, F, { layers: [ly(0.003, 0.075), ly(0.005, 0.07)], center: { t: 'stamen', r: 0.009, len: 0.011, n: 34, ri: 0.5, spread: 0.7, ar: 0.0014, cols: [C('#1c1420'), C('#2a2030')] } }, rnd);
    sphere(g, madd(top, F, 0.007), 0.0062, C('#6a8a5a'), HO(top), 4, 8, 1.1);
    heads.push(top);
  }
  return { h: 0.68, r: 0.2, heads };
};
L.thanhcuc = (g, id, rnd) => {
  const heads = [], n = 7 + Math.floor(rnd() * 4), pal = [C('#2a2f9a'), C('#3a5ae0'), C('#6a8cff')];
  for (let s = 0; s < n; s++) {
    const a = rnd() * TAU, h = 0.44 + rnd() * 0.28, l = 0.05 + rnd() * 0.12, top = [Math.cos(a) * l, h, Math.sin(a) * l];
    const cv = stem(g, [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], top, [0, 0, 0], 0.0022, 0.0016, [C('#5f7a5c'), C('#7f9a78')], rnd, 4);
    for (let k = 0; k < 6; k++) leafAt(g, cv(0.05 + k * 0.14), a + k * 2.4, 0.75, LEAF(0.09, 0.007, { a: 0.4, b: 0.9, cols: XAM, nu: 4, nv: 2, curl: -0.5 }));
    const F = norm([(rnd() - 0.5) * 0.7, 1, (rnd() - 0.5) * 0.7]);
    sphere(g, madd(top, F, -0.006), 0.0068, C('#5a6a3a'), HO(top), 4, 7, 1.5);
    head(g, top, F, { layers: [{ n: 10, len: 0.027, wid: 0.017, a: 1.5, b: 0.18, th: 22, thc: 70, cup: 0.3, ruf: 1.1, cols: pal, r0: 0.002, nu: 5, nv: 4 }, { n: 12, len: 0.013, wid: 0.004, a: 0.6, b: 0.4, th: 58, thc: 85, cols: [C('#3a1a6a'), C('#6a2fae'), C('#a86ae0')], r0: 0.002, nu: 3, nv: 2 }], center: { t: 'none' } }, rnd);
    heads.push(top);
  }
  return { h: 0.72, r: 0.2, heads };
};
L.saonhay = (g, id, rnd, vi) => {
  const pal = pick([['#c23a78', '#e8709e', '#f6a6c4'], ['#efe4ea', '#ffffff', '#fdf4f8'], ['#6a0a3a', '#a8185a', '#c93a7a']], vi), heads = [], n = 6 + Math.floor(rnd() * 3);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), h = 0.72 + rnd() * 0.36, l = 0.1 + rnd() * 0.16, top = [Math.cos(a) * l, h, Math.sin(a) * l];
    const cv = stem(g, [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], top, [Math.cos(a + 1.5) * 0.05, 0, Math.sin(a + 1.5) * 0.05], 0.0032, 0.0018, thanC, rnd, 4);
    for (let k = 0; k < 6; k++) for (let q = 0; q < 5; q++) leafAt(g, cv(0.1 + k * 0.13), a + k * 1.6 + (q - 2) * 0.35, 0.35 + rnd() * 0.5, { len: 0.09 - Math.abs(q - 2) * 0.014, wid: 0.0028, a: 0.2, b: 0.6, cols: [G.thanS, G.than, G.laN], pt: 1, nu: 3, nv: 1, curl: -0.4 });
    const F = norm([Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6]);
    head(g, top, F, { layers: [{ n: 8, len: 0.043, wid: 0.029, a: 0.62, b: 0.2, th: 8, thc: 72, cup: 0.12, curl: -0.12, ruf: 0.16, cols: pal, r0: 0.006, jit: 0.12, nu: 6, nv: 5, edge: 0.06 }], center: { t: 'phyllo', r: 0.0095, n: 60, cols: [C('#e8a80c'), C('#f8cc30'), C('#c87a10')] } }, rnd);
    heads.push(top);
  }
  return { h: 1.05, r: 0.3, heads };
};
L.cuctim = (g, id, rnd) => {
  const heads = [], n = 4 + Math.floor(rnd() * 3);
  for (let k = 0; k < 10; k++) leafAt(g, [0, 0.01, 0], k * 2.4 + rnd(), 0.75, LEAF(0.18, 0.055, { serr: 0.4, teeth: 9, cols: XD, curl: -0.8 }));
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), h = 0.6 + rnd() * 0.3, top = [Math.cos(a) * 0.12, h, Math.sin(a) * 0.12], cv = stem(g, [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], top, [0, 0, 0], 0.0042, 0.0034, [C('#5a5a30'), C('#6a7f3a')], rnd, 5);
    for (let k = 0; k < 4; k++) leafAt(g, cv(0.2 + k * 0.16), a + k * 2.4, 0.4, LEAF(0.11, 0.032, { serr: 0.4, teeth: 8, cols: XD }));
    const F = norm([Math.cos(a) * 0.25, 1, Math.sin(a) * 0.25]);
    head(g, top, F, { layers: [{ n: 15, len: 0.05, wid: 0.016, a: 0.5, b: 0.22, th: -22, thc: -62, thj: 14, cup: -0.15, curl: -0.35, cols: [C('#b03a80'), C('#d865a4'), C('#e892c0')], r0: 0.013, nu: 5, nv: 3, edge: 0.12 }], center: { t: 'none' } }, rnd);
    non(g, top, F, 0.018, 0.018, 150, [C('#5a2a10'), C('#7a3a14'), C('#b0501a'), C('#f0922a')], HO(top), rnd);
    heads.push(top);
  }
  return { h: 0.95, r: 0.26, heads };
};
L.lupin = (g, id, rnd, vi) => {
  const pal = pick([['#4a2a9a', '#6a4ad0', '#b8a0f0'], ['#c03a78', '#ea6fa4', '#fbd0e0'], ['#d8b020', '#f6dc60', '#fff6c8']], vi), heads = [], n = 3 + Math.floor(rnd() * 3);
  const chet = (p, yaw, el, L0) => { const q = madd(p, dir(yaw, el), L0); tube(g, (t) => madd(p, sub(q, p), t), 1, () => 0.0018, () => G.than, { seg: 3, pt: 3 }); for (let k = 0; k < 9; k++) leafAt(g, q, yaw + (k - 4) * 0.66, 0.28 - Math.abs(k - 4) * 0.05, { len: 0.068 - Math.abs(k - 4) * 0.005, wid: 0.014, a: 0.9, b: 0.5, fold: 0.35, curl: -0.25, cols: XD, pt: 1, nu: 4, nv: 2 }); };
  for (let k = 0; k < 9; k++) chet([0, 0.01, 0], k * 2.4 + rnd(), 0.8 + rnd() * 0.3, 0.17 + rnd() * 0.08);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), h = 0.72 + rnd() * 0.28, top = [Math.cos(a) * 0.12, h, Math.sin(a) * 0.12], cv = stem(g, [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03], top, [0, 0.03, 0], 0.005, 0.003, thanC, rnd, 5), o = HO(cv(0.75));
    chet(cv(0.28), a + 1, 0.5, 0.09); chet(cv(0.4), a + 3.4, 0.5, 0.08);
    const N = 96;
    for (let i = 0; i < N; i++) {
      const u = i / N, t = 0.48 + 0.52 * u, aa = i * 2.39996, R = dir(aa, 0.35 + u * 0.5), sz = 1.62 - u * 1.1, p = madd(cv(t), R, 0.006), W = norm(cross(UP, R));
      const cc = [mix(pal[0], pal[1], 1 - u), pal[1], mix(pal[2], pal[1], u)];
      blade(g, p, norm(add(R, [0, 0.95, 0])), W, norm(add(R, [0, -0.7, 0])), { len: 0.0165 * sz, wid: 0.014 * sz, a: 0.5, b: 0.4, cup: 0.5, curl: 0.5, cols: [cc[2], cc[2], cc[1]], pt: 2, nu: 3, nv: 2 }, o);
      blade(g, p, norm(add(R, [0, -0.05, 0])), W, UP, { len: 0.0165 * sz, wid: 0.012 * sz, a: 0.6, b: 0.3, fold: -0.9, cols: [cc[0], cc[1], cc[0]], pt: 2, nu: 3, nv: 2 }, o);
    }
    heads.push(cv(0.8));
  }
  return { h: 1.02, r: 0.3, heads };
};
L.cohong = (g, id, rnd) => {
  const heads = [];
  laGuom(g, 60, rnd, { len: 0.62, wid: 0.0055, a: 0.15, b: 0.9, fold: 0.3, curl: -1.5, cols: [C('#4a6a34'), C('#6a8a48'), C('#9aa468')], pt: 1, nu: 6, nv: 1 }, 0.1, 1.25, 0.5);
  for (let s = 0; s < 30; s++) {
    const a = s * 2.4 + rnd(), l = 0.12 + rnd() * 0.34, h = 0.7 + rnd() * 0.32 - l * 0.45, top = [Math.cos(a) * l, h, Math.sin(a) * l], cv = bez([Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05], [Math.cos(a) * l * 0.3, h * 0.75, Math.sin(a) * l * 0.3], top), o = HO(cv(0.7));
    tube(g, cv, 5, (t) => 0.0014 - t * 0.0008, (t) => mix(C('#8a7a5a'), C('#c06a90'), t), { seg: 3, pt: 3 });
    const m = mucGon() ? 9 : 22;
    for (let i = 0; i < 22; i++) { const t = 0.42 + i / 22 * 0.58, d = dir(rnd() * TAU, 0.5 + rnd() * 0.6), ln = 0.07 + rnd() * 0.07, k = rnd(); if (i >= m) continue; const Wq = perp(d); blade(g, cv(mucGon() ? 0.42 + i / m * 0.58 : t), d, Wq, cross(d, Wq), { len: ln * (mucGon() ? 1.2 : 1), wid: mucGon() ? 0.011 : 0.005, a: 0.5, b: 0.5, curl: -0.5, cols: [C('#c4588c'), mix(C('#e07aa8'), C('#f09cc0'), k), C('#f8c4da')], pt: 2, nu: 3, nv: 1 }, o); }
    if (s % 4 === 0) heads.push(cv(0.8));
  }
  return { h: 1.0, r: 0.5, heads };
};
L.susan = (g, id, rnd) => {
  const heads = [], n = 7 + Math.floor(rnd() * 4);
  for (let k = 0; k < 12; k++) leafAt(g, [0, 0.01, 0], k * 2.4 + rnd(), 0.6, LEAF(0.14, 0.042, { cols: XD, curl: -0.7 }));
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd() * 0.8, h = 0.42 + rnd() * 0.24, l = 0.08 + rnd() * 0.1, top = [Math.cos(a) * l, h, Math.sin(a) * l], cv = stem(g, [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], top, [0, 0, 0], 0.0034, 0.0026, thanC, rnd, 4);
    for (let k = 0; k < 3; k++) leafAt(g, cv(0.2 + k * 0.18), a + k * 2.4, 0.5, LEAF(0.075, 0.02, { cols: XD, nu: 4, nv: 2 }));
    const F = norm([Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4]);
    head(g, top, F, { layers: [{ n: 14, len: 0.042, wid: 0.0135, a: 0.5, b: 0.35, th: 3, thc: 66, cup: 0.15, curl: -0.22, cols: [C('#c46a08'), C('#f2a80e'), C('#ffc62a')], r0: 0.01, nu: 5, nv: 3, edge: 0.1 }], center: { t: 'none' } }, rnd);
    non(g, top, F, 0.0125, 0.011, 80, [C('#1c0e08'), C('#2c160c'), C('#3a1c0e'), C('#5a3012')], HO(top), rnd);
    heads.push(top);
  }
  return { h: 0.68, r: 0.24, heads };
};
L.chuongxanh = (g, id, rnd) => {
  const heads = [], n = 4 + Math.floor(rnd() * 3), pal = [C('#3a3aa8'), C('#5a5ad8'), C('#8a92f0')];
  laGuom(g, 14, rnd, { len: 0.27, wid: 0.013, a: 0.25, b: 0.6, fold: 0.35, curl: -1.1, cols: XD, pt: 1, nu: 5, nv: 2 }, 0.04, 1.1, 0.5);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), h = 0.27 + rnd() * 0.1, R = dir(a), b0 = madd([0, 0, 0], R, 0.03), cv = bez3(b0, add(b0, [0, h * 0.7, 0]), add(madd(b0, R, 0.03), [0, h * 1.12, 0]), add(madd(b0, R, 0.12), [0, h * 0.94, 0]));
    tube(g, cv, 8, (t) => 0.0032 - t * 0.0016, (t) => mix(C('#5a7a3a'), C('#5a5a9a'), t), { seg: 4, pt: 3 });
    const W = norm(cross(UP, R)), o = HO(cv(0.8));
    for (let i = 0; i < 9; i++) { const t = 0.5 + i * 0.06, p = cv(t), sd = sc(W, (i % 2 ? 1 : -1) * 0.5), q = add(p, add(sc(R, 0.012), add(sc(sd, 0.02), [0, 0.002, 0]))); tube(g, bez(p, add(p, [0, 0.008, 0]), q), 2, () => 0.0009, () => C('#5a5aa0'), Object.assign({ seg: 3 }, o)); chuong(g, q, norm(add(add(sc(R, 0.3), sc(sd, 0.4)), [0, -1, 0])), 0.021 - i * 0.0009, 0.0062, pal, o, { lob: 6, neck: 0.62, loe: 0.75, seg: 12, th: 0.2 }); }
    heads.push(cv(0.78));
  }
  return { h: 0.38, r: 0.2, heads };
};
L.maodia = (g, id, rnd, vi) => {
  const pal = pick([['#a02a78', '#c8489a', '#e48ac0'], ['#e8d8d0', '#fbf4ec', '#ffffff'], ['#d8785a', '#f0a080', '#fbd0b8']], vi), heads = [];
  for (let k = 0; k < 13; k++) leafAt(g, [0, 0.01, 0], k * 2.4 + rnd(), 0.5 + rnd() * 0.3, LEAF(0.26, 0.09, { a: 0.7, b: 0.6, serr: 0.25, teeth: 16, curl: -0.9, cols: [C('#3a5f30'), C('#517c40'), C('#749a58')], nu: 6 }));
  const n = 1 + Math.floor(rnd() * 2);
  for (let s = 0; s < n; s++) {
    const a = rnd() * TAU, h = 1.05 + rnd() * 0.35, top = [Math.cos(a) * 0.06 * (1 + s), h, Math.sin(a) * 0.06 * (1 + s)], cv = stem(g, [Math.cos(a) * 0.04 * s, 0, Math.sin(a) * 0.04 * s], top, [0.02, 0, 0], 0.0075, 0.003, [C('#5a7a3e'), C('#7a9a58')], rnd, 6), o = HO(cv(0.7));
    for (let k = 0; k < 6; k++) leafAt(g, cv(0.08 + k * 0.055), k * 2.4, 0.4, LEAF(0.14 - k * 0.014, 0.045, { cols: XD }));
    const N = 34;
    for (let i = 0; i < N; i++) { const u = i / N, sz = 1.32 - u * 1.0, aa = a + Math.sin(i * 2.1) * 1.5, R = dir(aa), p = cv(0.42 + u * 0.56); if (u > 0.85) { sphere(g, madd(p, R, 0.006), 0.005, C('#8aa050'), o, 3, 5, 1.3); continue; } chuong(g, madd(p, R, 0.006), norm(add(R, [0, -0.62, 0])), 0.05 * sz, 0.0125 * sz, pal, o, { lob: 4, neck: 0.55, loe: 0.28, th: 0.1 }); }
    heads.push(cv(0.68));
  }
  return { h: 1.35, r: 0.3, heads };
};
L.linhlan = (g, id, rnd) => {
  const heads = [], n = 4 + Math.floor(rnd() * 3), W3 = [C('#e6ecd8'), C('#fdfefa'), C('#ffffff')];
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), b0 = [Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06], R = dir(a + 0.5);
    for (let k = 0; k < 2; k++) leafAt(g, b0, a + k * 2.6 + rnd() * 0.4, 1.15 - rnd() * 0.25, LEAF(0.2 + rnd() * 0.04, 0.068, { a: 0.75, b: 0.7, fold: 0.3, curl: -0.6, cols: [C('#2f6a34'), C('#3f8040'), C('#62a052')], nu: 6 }));
    const cv = bez3(b0, add(b0, [0, 0.12, 0]), add(madd(b0, R, 0.03), [0, 0.2, 0]), add(madd(b0, R, 0.1), [0, 0.17, 0])), o = HO(cv(0.75));
    tube(g, cv, 7, () => 0.0014, () => C('#7a9a4a'), { seg: 4, pt: 3 });
    for (let i = 0; i < 9; i++) { const p = cv(0.42 + i * 0.068), q = add(madd(p, norm(cross(UP, R)), (i % 2 ? 1 : -1) * 0.007), [0, -0.009, 0]); tube(g, bez(p, madd(q, UP, 0.007), q), 2, () => 0.0006, () => C('#8aa860'), Object.assign({ seg: 3 }, o)); chuong(g, q, norm([(rnd() - 0.5) * 0.3, -1, (rnd() - 0.5) * 0.3]), 0.0105, 0.0066, W3, o, { lob: 6, neck: 0.5, loe: 0.22, th: 0.12, seg: 12 }); }
    heads.push(cv(0.75));
  }
  return { h: 0.24, r: 0.16, heads };
};
L.doquyen = (g, id, rnd, vi) => {
  const pal = pick([['#b01a5a', '#e2458a', '#f27cb0'], ['#c8281c', '#ea5036', '#f88060'], ['#f0d8e4', '#fff6fa', '#ffffff']], vi), heads = [], n = 34;
  for (let s = 0; s < n; s++) {
    const yy = 0.12 + 0.88 * ((s + 0.5) / n), rr = Math.sqrt(1 - Math.pow(yy * 0.92, 2)), a = s * 2.39996, top = [Math.cos(a) * rr * 0.46, 0.16 + yy * 0.62, Math.sin(a) * rr * 0.46], F = norm([top[0], top[1] * 0.9, top[2]]);
    if (s % 2 === 0 || !mucGon()) stem(g, [Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04], top, [0, 0.06, 0], 0.006, 0.0025, [C('#5a4634'), C('#6a5a3a')], rnd, 4);
    for (let k = 0; k < 15; k++) { const Q = quanh(F)(k * 2.4 + s), L0 = norm(add(Q, sc(F, 0.35))), W = norm(cross(F, Q)); blade(g, madd(top, F, -0.015 - k * 0.013 - rnd() * 0.03), L0, W, cross(L0, W), LEAF(0.09, 0.036, { a: 0.7, b: 0.6, curl: -0.35, cols: [C('#23481f'), C('#35662b'), C('#55883c')], nu: 4, nv: 2 })); }
    if (rnd() < 0.78) {
      const o = HO(top);
      for (let q = 0; q < 5; q++) { const Q = quanh(F)(q / 5 * TAU + s), f = norm(add(F, sc(Q, q ? 0.8 : 0.15))), p = madd(top, f, 0.022); hoaNho(g, p, f, 5, 0.034, 0.024, [mix(pal[0], pal[1], 0.4), pal[1], pal[2]], o, { ng: 0.7, curl: -0.7, off: q, cup: 0.25, a: 0.7, b: 0.35, nu: 4 }); for (let i = 0; i < 4; i++) { const d = norm(add(f, sc(quanh(f)(i * 1.6), 0.3))); tube(g, (t) => madd(p, d, 0.028 * t), 1, () => 0.0006, () => pal[2], Object.assign({ seg: 3 }, o)); } }
      heads.push(top);
    }
  }
  return { h: 0.92, r: 0.6, heads };
};
L.pangxe = (g, id, rnd, vi) => {
  const [m, m2, den] = [['#f2c21a', '#ffe04a', '#2a0a2a'], ['#5a2aa0', '#8a5ad8', '#1c0830'], ['#8a1426', '#c8344a', '#1c0408']][vi % 3].map(C), heads = [];
  for (let k = 0; k < 26; k++) { const a = rnd() * TAU, q = rnd() * 0.08; leafAt(g, [Math.cos(a) * q, 0.01 + rnd() * 0.05, Math.sin(a) * q], a + rnd(), 0.4 + rnd() * 0.5, LEAF(0.04, 0.02, { serr: 0.5, teeth: 6, cols: XD, nu: 4, nv: 2 })); }
  const n = 6 + Math.floor(rnd() * 3);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd() * 0.6, l = 0.05 + rnd() * 0.05, top = [Math.cos(a) * l, 0.11 + rnd() * 0.06, Math.sin(a) * l], F = norm([Math.cos(a), 0.75, Math.sin(a)]);
    tube(g, bez([Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], [top[0] * 0.8, top[1] + 0.02, top[2] * 0.8], top), 4, () => 0.0013, () => G.than, { seg: 3, pt: 3 });
    const R0 = norm(sub(UP, sc(F, F[1]))), T0 = cross(F, R0), o = HO(top);
    const pet = (ang, ln, wd, cols, z) => { const R = add(sc(R0, Math.cos(ang)), sc(T0, Math.sin(ang))), W = norm(cross(F, R)), L0 = norm(add(R, sc(F, 0.05))); blade(g, madd(top, F, z), L0, W, cross(L0, W), { len: ln, wid: wd, a: 0.55, b: 0.18, cup: 0.05, ruf: 0.25, rp: ang, curl: -0.25, cols, pt: 2, nu: 6, nv: 5, edge: -0.1 }, o); };
    pet(0.42, 0.027, 0.033, [m, m2, m2], 0); pet(-0.42, 0.027, 0.033, [m, m2, m2], 0.0005);
    pet(1.55, 0.023, 0.026, [den, mix(den, m, 0.12), m2], 0.0015); pet(-1.55, 0.023, 0.026, [den, mix(den, m, 0.12), m2], 0.0018);
    pet(Math.PI, 0.026, 0.038, [den, mix(den, m, 0.1), m2], 0.0026);
    sphere(g, madd(top, F, 0.004), 0.0022, C('#f8d02a'), o, 3, 6);
    heads.push(top);
  }
  return { h: 0.2, r: 0.13, heads };
};
L.dienvi = (g, id, rnd, vi) => {
  const pal = pick([['#3a2a9a', '#5a48cc', '#8a7ae8'], ['#d8b81a', '#f6dc4a', '#fff09a'], ['#e8e4f4', '#ffffff', '#d8d4f8']], vi), heads = [], vang = C('#f2b81a');
  laGuom(g, 18, rnd, { len: 0.68, wid: 0.022, a: 0.18, b: 0.5, fold: 0.18, curl: -0.45, cols: XB, pt: 1, nu: 6, nv: 2 }, 0.07, 1.42, 0.22);
  const n = 3 + Math.floor(rnd() * 3);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), top = [Math.cos(a) * 0.1, 0.62 + rnd() * 0.24, Math.sin(a) * 0.1], o = HO(top), off = rnd() * TAU;
    stem(g, [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03], top, [0, 0, 0], 0.0042, 0.0032, [C('#4a7a4a'), C('#6a9a5a')], rnd, 4);
    leafAt(g, madd(top, UP, -0.05), a, 1.35, LEAF(0.07, 0.016, { cols: XB, nu: 3, nv: 2 }));
    for (let k = 0; k < 3; k++) {
      const R = dir(off + k / 3 * TAU), W = norm(cross(UP, R)), L0 = norm(add(R, [0, 0.75, 0])), R2 = dir(off + (k + 0.5) / 3 * TAU), W2 = norm(cross(UP, R2)), L2 = norm(add(sc(R2, 0.32), UP));
      blade(g, top, L0, W, cross(L0, W), { len: 0.082, wid: 0.044, a: 0.95, b: 0.32, cup: -0.1, curl: -2.0, ruf: 0.4, rp: k, cols: [vang, mix(pal[1], pal[2], 0.3), pal[0]], pt: 2, nu: 8, nv: 6 }, { pv: [...top, 0.9], ax: [W[0], W[1], W[2], 11], hd: o.hd });
      blade(g, top, L2, W2, cross(L2, W2), { len: 0.068, wid: 0.034, a: 0.8, b: 0.4, cup: 0.35, curl: 0.55, ruf: 0.3, rp: k * 2, cols: [pal[1], pal[2], pal[1]], pt: 2, nu: 6, nv: 5 }, o);
      const L3 = norm(add(R, [0, 0.62, 0])); blade(g, madd(top, UP, 0.004), L3, W, cross(L3, W), { len: 0.03, wid: 0.011, a: 0.5, b: 0.3, cup: -0.3, curl: -0.8, cols: [pal[2], pal[2], pal[1]], pt: 2, nu: 4, nv: 2 }, o);
    }
    heads.push(top);
  }
  return { h: 0.92, r: 0.22, heads };
};
L.conen = (g, id, rnd) => {
  const heads = [];
  laGuom(g, 15, rnd, { len: 1.55, wid: 0.019, a: 0.12, b: 0.55, fold: 0.15, curl: -0.55, twist: 1.2, cols: [C('#4a6f3c'), C('#6a9050'), C('#94a868')], pt: 1, nu: 8, nv: 2 }, 0.12, 1.5, 0.16);
  const n = 3 + Math.floor(rnd() * 3);
  for (let s = 0; s < n; s++) {
    const a = rnd() * TAU, h = 1.35 + rnd() * 0.45, b0 = [Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08], top = [Math.cos(a) * 0.14, h, Math.sin(a) * 0.14], cv = stem(g, b0, top, [0, 0, 0], 0.0055, 0.003, [C('#5f7f45'), C('#8a9a58')], rnd, 5), o = HO(cv(0.88));
    const na = C('#4a2a14'), na2 = C('#7a4a24'), t0 = 0.8, t1 = 0.93;
    tube(g, (t) => cv(t0 + (t1 - t0) * t), 8, (t) => 0.0145 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.88)), 0.22), (t, v) => mix(na, na2, 0.4 + 0.35 * Math.sin(v * 40 + t * 60)), Object.assign({ seg: 10 }, o));
    tube(g, (t) => cv(0.935 + 0.065 * t), 4, (t) => 0.0048 * (1 - t * 0.6), () => C('#c0a468'), Object.assign({ seg: 5 }, o));
    heads.push(cv(0.87));
  }
  return { h: 1.8, r: 0.32, heads };
};
L.thuytien = (g, id, rnd, vi) => {
  const [pa, pb, co, co2] = [['#f0c81a', '#ffe45a', '#e88a0a', '#ffa81e'], ['#f4f0d8', '#fffef4', '#f0a01a', '#ffc84a']][vi % 2].map(C), heads = [], n = 4 + Math.floor(rnd() * 3);
  laGuom(g, 14, rnd, { len: 0.34, wid: 0.013, a: 0.15, b: 0.45, fold: 0.2, curl: -0.4, cols: XB, pt: 1, nu: 5, nv: 2 }, 0.06, 1.42, 0.25);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd() * 0.7, h = 0.31 + rnd() * 0.1, b0 = [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03], R = dir(a), top = add(madd(b0, R, 0.05), [0, h, 0]);
    tube(g, bez3(b0, add(b0, [0, h * 0.7, 0]), add(b0, [0, h * 1.12, 0]), top), 7, () => 0.0028, () => C('#5f8f4e'), { seg: 4, pt: 3 });
    const F = norm(add(R, [0, -0.12, 0])), o = HO(top);
    head(g, top, F, { layers: [{ n: 3, len: 0.034, wid: 0.02, a: 0.55, b: 0.45, th: 12, thc: 60, cup: 0.12, curl: -0.15, cols: [pa, pb, pb], r0: 0.003, jit: 0, nu: 5, nv: 4 }, { n: 3, len: 0.034, wid: 0.019, a: 0.55, b: 0.45, th: 16, thc: 64, cup: 0.12, curl: -0.1, cols: [pa, pb, pb], r0: 0.003, jit: 0, nu: 5, nv: 4 }], center: { t: 'none' } }, rnd);
    chuong(g, top, F, 0.03, 0.0118, [co, co, co2], o, { lob: 9, neck: 0.68, loe: 0.5, seg: 18, th: 0.05 });
    heads.push(top);
  }
  return { h: 0.42, r: 0.17, heads };
};
L.lucbinh = (g, id, rnd) => {
  const heads = [], gx = [C('#3a7a2c'), C('#4f9438'), C('#7ab84e')];
  for (let k = 0; k < 11; k++) {
    const a = k * 2.4 + rnd() * 0.4, el = 0.55 + rnd() * 0.6, d = dir(a, el), b0 = [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], ln = 0.1 + rnd() * 0.07, p1 = madd(b0, d, ln);
    tube(g, (t) => madd(b0, d, ln * t), 6, (t) => 0.004 + 0.012 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), 2) * (t < 0.87 ? 1 : 0.4), (t) => mix(C('#7aa84e'), C('#a4c86a'), Math.sin(t * Math.PI)), { seg: 7, pt: 0 });
    leafAt(g, p1, a, el + 0.25, { len: 0.1 + rnd() * 0.03, wid: 0.105, a: 0.35, b: 0.4, cup: 0.16, curl: -0.35, cols: gx, edge: 0.05, pt: 1, nu: 6, nv: 5 });
  }
  {
    const top = [0.01, 0.26, 0.01], cv = stem(g, [0, 0, 0], top, [0.01, 0, 0], 0.005, 0.003, [C('#6a9a4a'), C('#8ab86a')], rnd, 5), o = HO(cv(0.8)), pa = [C('#8a78d0'), C('#b0a0ea'), C('#d4c8fa')];
    for (let i = 0; i < 9; i++) { const R = dir(i * 2.39996, 0.25), p = madd(cv(0.55 + i * 0.05), R, 0.008); hoaNho(g, p, R, 6, 0.027, 0.0155, pa, o, { ng: 0.35, off: i, ruf: 0.3, nu: 4 }); sphere(g, madd(p, add(R, [0, 0.9, 0]), 0.008), 0.0034, C('#f6d024'), o, 2, 5, 1.3); }
    heads.push(cv(0.78));
  }
  return { h: 0.3, r: 0.24, heads, water: true };
};
L.hoarum = (g, id, rnd) => {
  const heads = [], gx = [C('#2a5a26'), C('#3a7430'), C('#5a9240')], n = 3 + Math.floor(rnd() * 2);
  for (let k = 0; k < 9; k++) { const a = k * 2.4 + rnd(), d = dir(a, 1.0 + rnd() * 0.25), ln = 0.25 + rnd() * 0.16, p1 = madd([0, 0, 0], d, ln); tube(g, bez([0, 0, 0], madd([0, 0, 0], d, ln * 0.5), p1), 4, () => 0.005, () => C('#4f7f3a'), { seg: 5, pt: 3 }); leafAt(g, p1, a, 0.5, { len: 0.23, wid: 0.13, a: 0.32, b: 0.75, fold: 0.22, curl: -0.7, ruf: 0.12, cols: gx, edge: 0.05, pt: 1, nu: 7, nv: 5 }); }
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), h = 0.52 + rnd() * 0.18, top = [Math.cos(a) * 0.12, h, Math.sin(a) * 0.12], o = HO(top), R = dir(a), F = norm(add(sc(R, 0.4), UP)), Q = quanh(F), a0 = Math.atan2(dot(R, cross(F, perp(F))), dot(R, perp(F)));
    stem(g, [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03], top, [0, 0, 0], 0.0065, 0.0055, [C('#4f7f3a'), C('#7aa85a')], rnd, 6);
    g.grid(mucGon() ? 5 : 12, mucGon() ? 8 : 18, (u, v, out) => { const w = (v - 0.5) * 2, an = a0 + w * 3.35, rr = 0.007 + 0.045 * Math.pow(u, 1.7) * (1 - 0.25 * Math.abs(w)) + (w > 0.85 ? 0.004 : 0), hh = 0.105 * u * (0.72 + 0.62 * Math.pow(1 - Math.abs(w), 1.5)), dl = 0.03 * Math.pow(u, 5) * (1 - Math.abs(w)); out.p = add(add(madd(top, F, hh - dl * 0.7), sc(Q(an), rr)), sc(R, dl)); out.c = mix(C('#a8c08a'), C('#fbfbf2'), Math.min(1, u * 2.2)); }, Object.assign({ pt: 2 }, o));
    tube(g, (t) => madd(top, F, 0.012 + 0.062 * t), 6, (t) => 0.0045 * (1 - Math.pow(t, 6) * 0.8), (t, v) => mix(C('#e0a00a'), C('#ffd23a'), 0.5 + 0.5 * Math.sin(v * 38 + t * 90)), Object.assign({ seg: 7 }, o));
    heads.push(top);
  }
  return { h: 0.78, r: 0.3, heads };
};
L.luuly = (g, id, rnd) => {
  const heads = [], pal = [C('#4a7ae0'), C('#6a9cf6'), C('#a0c2ff')], hong = [C('#e87ab0'), C('#f4a0c8'), C('#fbc8e0')];
  for (let k = 0; k < 70; k++) { const a = rnd() * TAU, q = Math.sqrt(rnd()) * 0.13; leafAt(g, [Math.cos(a) * q, rnd() * 0.07, Math.sin(a) * q], a + rnd(), 0.4 + rnd() * 0.6, LEAF(0.06, 0.016, { cols: XD, nu: 3, nv: 2 })); }
  for (let s = 0; s < 20; s++) {
    const a = s * 2.4, l = 0.02 + Math.sqrt(s / 20) * 0.15, top = [Math.cos(a) * l, 0.12 + rnd() * 0.07, Math.sin(a) * l], o = HO(top);
    stem(g, [Math.cos(a) * l * 0.4, 0, Math.sin(a) * l * 0.4], top, [0, 0, 0], 0.0014, 0.0011, [G.thanS, G.than], rnd, 3);
    for (let i = 0; i < 9; i++) { const e = Math.sqrt(i / 9) * 1.1, F = norm([Math.cos(i * 2.4) * e, 1, Math.sin(i * 2.4) * e]), p = madd(top, F, 0.017), pi = rnd() < 0.1; hoaNho(g, p, F, 5, 0.0084, 0.0082, pi ? hong : pal, o, { ng: 0.08, off: i, a: 0.4, b: 0.2, nu: 2 }); g.bump(madd(p, F, 0.0004), F, 0.0016, 0.0012, C('#ffd84a'), o); }
    if (s % 3 === 0) heads.push(top);
  }
  return { h: 0.24, r: 0.18, heads };
};
L.phiyen = (g, id, rnd, vi) => {
  const pal = pick([['#1c2a9a', '#2f4ad8', '#6a8af6'], ['#7a5ac8', '#a88ae8', '#d4c0fa']], vi), heads = [], n = 2 + Math.floor(rnd() * 2);
  const la = (p, yaw, el, L0) => { const q = madd(p, dir(yaw, el), L0); tube(g, (t) => madd(p, sub(q, p), t), 1, () => 0.002, () => G.than, { seg: 3, pt: 3 }); for (let k = -2; k <= 2; k++) leafAt(g, q, yaw + k * 0.55, 0.2, LEAF(0.1 - Math.abs(k) * 0.016, 0.034, { a: 0.6, b: 0.6, serr: 1, teeth: 5, cols: XD, nu: 5, nv: 2 })); };
  for (let k = 0; k < 9; k++) la([0, 0.01, 0], k * 2.4 + rnd(), 0.8, 0.2 + rnd() * 0.1);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), h = 1.15 + rnd() * 0.35, top = [Math.cos(a) * 0.12, h, Math.sin(a) * 0.12], cv = stem(g, [Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04], top, [0, 0, 0], 0.0065, 0.0025, thanC, rnd, 5), o = HO(cv(0.72)), N = 52;
    la(cv(0.2), a, 0.4, 0.1); la(cv(0.3), a + 2.2, 0.4, 0.08);
    for (let i = 0; i < N; i++) { const u = i / N, sz = 1.42 - u * u * 0.95, R = dir(i * 2.39996, 0.12), p = madd(cv(0.45 + 0.55 * u), R, 0.022 * sz); if (i % 2 === 0) tube(g, (t) => madd(cv(0.45 + 0.55 * u), R, 0.022 * sz * t), 1, () => 0.001, () => G.than, Object.assign({ seg: 3 }, o)); if (u > 0.86) { sphere(g, p, 0.006 * sz, mix(pal[1], C('#6a8a5a'), 0.4), o, 3, 5, 1.2); continue; } hoaNho(g, p, R, 5, 0.021 * sz, 0.0185 * sz, pal, o, { ng: 0.25, off: i, nu: 3, a: 0.5, b: 0.3 }); g.bump(madd(p, R, 0.002), R, 0.004 * sz, 0.004, C('#f4f0ff'), o); }
    heads.push(cv(0.72));
  }
  return { h: 1.42, r: 0.3, heads };
};
L.maudon = (g, id, rnd, vi) => {
  const pal = pick([['#c8447a', '#ec84aa', '#fbc4d8'], ['#f0dce0', '#fff4f4', '#ffffff'], ['#8a0a34', '#bc1c50', '#dc4a78']], vi), heads = [], ns = 9;
  for (let s = 0; s < ns; s++) {
    const a = s / ns * TAU + rnd() * 0.4, l = s % 3 ? 0.3 : 0.12, h = 0.5 + rnd() * 0.2 + (s % 3 ? 0 : 0.14), top = [Math.cos(a) * l, h, Math.sin(a) * l], cv = stem(g, [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05], top, [0, 0.03, 0], 0.008, 0.005, [C('#6a5038'), C('#6f8a48')], rnd, 5);
    for (let k = 0; k < 6; k++) pinnate(g, cv(0.24 + k * 0.125), a + k * 2.2 + rnd(), 0.3 + rnd() * 0.25, LEAF(0.1, 0.044, { rach: 0.13, a: 0.6, b: 0.6, curl: -0.4, cols: [C('#2c5228'), C('#42703a'), C('#64904e')], nu: 4, nv: 2 }), rnd, 2);
    if (s % 3 === 2) { sphere(g, madd(top, UP, 0.014), 0.017, (u) => mix(C('#6a8a4a'), pal[1], u), HO(top), 5, 8, 1.05); continue; }
    const F = norm([Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5]), LY = [];
    for (let i = 0; i < 6; i++) LY.push({ n: 6 + i * 2, len: 0.072 - i * 0.0075, wid: 0.066 - i * 0.008, a: 0.65, b: 0.22, th: 4 + i * 15, thc: 80, cup: 0.4, curl: 0.35 + i * 0.12, ruf: 0.7 + i * 0.12, cols: pal.map((c) => mul(c, 0.86 + i * 0.028)), r0: 0.005, h0: i * 0.0025, edge: -0.08, nu: 5, nv: i < 3 ? 5 : 4 });
    head(g, top, F, { layers: LY, center: { t: 'stamen', r: 0.012, len: 0.016, n: 20, ri: 0.3, spread: 0.3, ar: 0.0016, cols: [C('#f0c040'), C('#ffe070')] } }, rnd);
    heads.push(top);
  }
  return { h: 0.88, r: 0.48, heads };
};
L.dalanhuong = (g, id, rnd, vi) => {
  const pal = pick([['#3a3ab0', '#5f62dc', '#98a0f8'], ['#d84a86', '#f07eac', '#fbbcd4'], ['#e8ecdc', '#ffffff', '#ffffff']], vi);
  laGuom(g, 8, rnd, { len: 0.23, wid: 0.024, a: 0.2, b: 0.4, fold: 0.35, curl: -0.4, cols: XD, pt: 1, nu: 5, nv: 2 }, 0.02, 1.2, 0.3);
  const top = [0.005, 0.27, 0], cv = stem(g, [0, 0, 0], top, [0, 0, 0], 0.007, 0.004, [C('#5a8a3e'), C('#6a9a5a')], rnd, 5), o = HO(cv(0.7)), N = 44;
  for (let i = 0; i < N; i++) { const u = i / N, el = -0.25 + u * 1.25, R = dir(i * 2.39996, el), rr = 0.021 * Math.pow(Math.sin(Math.PI * (0.14 + u * 0.76)), 0.5), p = madd(cv(0.42 + u * 0.56), R, rr); chuong(g, madd(cv(0.42 + u * 0.56), R, 0.004), R, rr, 0.0045, [pal[0], pal[0], pal[1]], o, { seg: 6, loe: 0, neck: 0.6 }); hoaNho(g, p, R, 6, 0.0165, 0.0068, [pal[0], pal[1], pal[2]], o, { ng: 0.1, curl: -1.4, off: i, a: 0.4, b: 0.4, nu: 3 }); }
  return { h: 0.31, r: 0.1, heads: [cv(0.72)] };
};
L.nghetay = (g, id, rnd) => {
  const heads = [], pal = [C('#6a3aa0'), C('#9a6ad0'), C('#c4a0ee')];
  laGuom(g, 22, rnd, { len: 0.15, wid: 0.0032, a: 0.12, b: 0.5, curl: -0.9, cols: [C('#3a5f30'), C('#5a8a48'), C('#7aa45c')], pt: 1, nu: 5, nv: 1 }, 0.05, 1.2, 0.4);
  const n = 4 + Math.floor(rnd() * 3);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), b0 = [Math.cos(a) * 0.045, 0, Math.sin(a) * 0.045], top = add(b0, [0, 0.055 + rnd() * 0.02, 0]);
    tube(g, (t) => madd(b0, UP, top[1] * t), 2, (t) => 0.0022 + t * 0.002, (t) => mix(C('#e8e0f0'), pal[1], t), { seg: 5 });
    const ly = (r0, th) => ({ n: 3, len: 0.048, wid: 0.026, a: 0.65, b: 0.4, th, thc: 86, cup: 0.4, curl: -0.15, cols: pal, r0, jit: 0, thj: 5, nu: 6, nv: 5, edge: -0.12 });
    head(g, top, UP, { layers: [ly(0.004, 56), ly(0.003, 62)], center: { t: 'none' } }, rnd);
    const o = HO(top);
    for (let k = 0; k < 3; k++) { const d = dir(a + k / 3 * TAU, 1.22); tube(g, bez(top, madd(top, UP, 0.026), madd(top, d, 0.044)), 4, (t) => 0.0009 + t * 0.0013, () => C('#e83a0c'), Object.assign({ seg: 4 }, o)); const y = madd(top, dir(a + (k + 0.5) / 3 * TAU, 1.15), 0.026); tube(g, (t) => madd(top, sub(y, top), t), 2, (t) => 0.0006 + t * 0.0014, () => C('#ffc41a'), Object.assign({ seg: 4 }, o)); }
    heads.push(top);
  }
  return { h: 0.12, r: 0.1, heads };
};
L.thiendieu = (g, id, rnd) => {
  const heads = [], gx = [C('#35603a'), C('#4a7a4a'), C('#6a9a62')];
  for (let k = 0; k < 13; k++) { const a = k * 2.4 + rnd() * 0.5, d = dir(a, 1.12 + rnd() * 0.25), ln = 0.5 + rnd() * 0.25, b0 = [Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06], p1 = madd(b0, d, ln); tube(g, bez(b0, madd(madd(b0, d, ln * 0.5), UP, 0.04), p1), 5, (t) => 0.009 - t * 0.003, () => C('#5a8250'), { seg: 5, pt: 3 }); leafAt(g, p1, a, 0.95, { len: 0.42, wid: 0.15, a: 0.55, b: 0.6, fold: 0.35, curl: -0.6, cols: gx, edge: 0.05, pt: 1, nu: 8, nv: 4 }); }
  for (let s = 0; s < 4; s++) {
    const a = s / 4 * TAU + rnd(), h = 0.95 + rnd() * 0.2, R = dir(a), top = [R[0] * 0.18, h, R[2] * 0.18], o = HO(top);
    stem(g, [R[0] * 0.05, 0, R[2] * 0.05], top, [0, 0.04, 0], 0.009, 0.0075, [C('#4a7040'), C('#6a8a58')], rnd, 6);
    const W = norm(cross(UP, R)), bk = norm(add(R, [0, 0.16, 0]));
    blade(g, madd(top, R, -0.01), bk, W, norm(cross(bk, W)), { len: 0.21, wid: 0.06, a: 0.35, b: 0.9, fold: 1.35, curl: 0.08, cols: [C('#5a7a4a'), C('#6a7a5a'), C('#b0384a')], pt: 1, nu: 8, nv: 6 }, o);
    for (let k = 0; k < 5; k++) { const d = norm(add(sc(R, 0.2 + k * 0.17 - 0.2), add(UP, sc(W, (k % 2 ? 1 : -1) * 0.12)))), b = madd(top, R, 0.02 + k * 0.012); blade(g, b, d, W, norm(cross(d, W)), { len: 0.14 - k * 0.008, wid: 0.028, a: 0.6, b: 0.8, fold: 0.4, curl: 0.15, cols: [C('#e8600a'), C('#ff8c12'), C('#ffa82a')], pt: 2, nu: 6, nv: 3 }, o); }
    const d = norm(add(R, [0, 0.62, 0])); blade(g, madd(top, R, 0.03), d, W, norm(cross(d, W)), { len: 0.13, wid: 0.026, a: 0.9, b: 0.7, fold: 0.9, cols: [C('#1c2a9a'), C('#2a48d8'), C('#4a6af0')], pt: 2, nu: 6, nv: 4 }, o);
    heads.push(madd(top, UP, 0.06));
  }
  return { h: 1.25, r: 0.5, heads };
};
// ---- cây mọng và xương rồng ----
let gk = 1; const gr = () => { gk = (gk * 16807) % 2147483647; return gk / 2147483647; };   // số ngẫu nhiên riêng của gai, để hai mức chi tiết không lệch dáng
const gai = (g, p, F, n, len, col, rnd, w = 0.0011) => { const Q = quanh(F); for (let i = 0; i < n; i++) { const d = norm(add(sc(Q(i / n * TAU + gr()), i ? 0.85 : 0), sc(F, i ? 0.45 + gr() * 0.4 : 1))); if (mucGon() && i % 2) continue; tube(g, (t) => madd(p, d, len * (0.7 + 0.3 * ((i * 7) % 3) / 2) * t), 1, (t) => w * (1 - t * 0.85), () => col, { seg: 3 }); } };
L.kimho = (g, id, rnd) => {
  const R = 0.23 + rnd() * 0.05, rib = 22, heads = [], gx = [C('#2f5a30'), C('#4a7c40'), C('#8aa85a')], H = R * 1.72;
  g.grid(mucGon() ? 8 : 16, mucGon() ? rib * 2 : rib * 4, (u, v, out) => { const e = -1.25 + u * (Math.PI / 2 + 1.25), a = v * TAU, k = 0.5 + 0.5 * Math.cos(a * rib), rr = R * (1 - 0.16 * (1 - k) * Math.cos(e)), top = u > 0.93 ? (u - 0.93) / 0.07 * 0.05 * R : 0; out.p = [Math.cos(a) * Math.cos(e) * rr, R * 0.86 + Math.sin(e) * R * 0.94 - top, Math.sin(a) * Math.cos(e) * rr]; out.c = mix(gx[0], u > 0.85 ? gx[2] : gx[1], Math.pow(k, 1.5)); }, { pt: 0 });
  for (let i = 0; i < rib; i++) for (let j = 0; j < 9; j++) { const e = -0.75 + j * 0.265, a = i / rib * TAU, F = dir(a, e), p = [F[0] * R, R * 0.86 + F[1] * R * 0.94, F[2] * R]; gai(g, p, F, 5, 0.036, C('#e8c25a'), rnd, 0.0013); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, F = dir(a, 1.28), p = [F[0] * R, R * 0.86 + F[1] * R * 0.94, F[2] * R]; hoaNho(g, p, norm(add(F, UP)), 10, 0.024, 0.007, [C('#c89a10'), C('#f6d22a'), C('#fff08a')], { pv: [0, 0, 0, 0], ax: [0, 0, 0, 10], hd: [p[0], p[1], p[2], 0] }, { ng: 1.0, off: i }); }
  heads.push([0, H + 0.02, 0]);
  return { h: H + 0.05, r: R * 1.05, heads };
};
L.taitho = (g, id, rnd) => {
  const heads = [], gx = [C('#3f6f3a'), C('#5c8c4c'), C('#7aa862')];
  const dia = (p, yaw, el, L0, wd, cap) => {
    const Lq = dir(yaw, el), W = norm(cross(UP, dir(yaw + 0.9 + cap))), N = norm(cross(Lq, W)), Wk = norm(cross(N, Lq)), c = madd(p, Lq, L0 * 0.5);
    g.grid(mucGon() ? 5 : 9, mucGon() ? 9 : 16, (u, v, out) => { const e = (u - 0.5) * Math.PI, a = v * TAU, rr = Math.cos(e) * (1 + 0.12 * Math.sin(e)); out.p = add(add(madd(c, Lq, Math.sin(e) * L0 * 0.52), sc(Wk, Math.cos(a) * rr * wd * 0.5)), sc(N, Math.sin(a) * rr * wd * 0.12)); out.c = mix(gx[0], gx[1 + (cap > 1 ? 1 : 0)], 0.35 + 0.65 * u); }, { pt: 0 });
    for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, e = Math.sqrt((i + 0.5) / 34) * 0.9, a = i * 2.39996, q = add(add(madd(c, Lq, Math.sin(a) * e * L0 * 0.5), sc(Wk, Math.cos(a) * e * wd * 0.48)), sc(N, s * wd * 0.12 * Math.sqrt(1 - e * e))); g.bump(q, sc(N, s), 0.0032, 0.0042, C('#f0dc9a')); if (!mucGon() && i % 3 === 0) gai(g, q, sc(N, s), 3, 0.014, C('#e8d8a0'), rnd, 0.0006); }
    const dinh = madd(p, Lq, L0);
    if (cap < 2) { const n = 2 + (rnd() < 0.5 ? 1 : 0); for (let k = 0; k < n; k++) dia(add(madd(dinh, Lq, -0.02), sc(Wk, (k - (n - 1) / 2) * wd * 0.42)), yaw + (rnd() - 0.5) * 1.6, 1.0 + rnd() * 0.45, L0 * (0.74 + rnd() * 0.16), wd * 0.82, cap + 1); }
    else for (let k = 0; k < 2; k++) { const q = add(madd(dinh, Lq, -0.006), sc(Wk, (k - 0.5) * wd * 0.35)); if (rnd() < 0.7) { head(g, q, Lq, { layers: [{ n: 8, len: 0.028, wid: 0.018, a: 0.6, b: 0.3, th: 30, thc: 82, cup: 0.3, cols: [C('#d89a10'), C('#f8d02c'), C('#fff08a')], r0: 0.004, nu: 4, nv: 3 }, { n: 7, len: 0.024, wid: 0.016, a: 0.6, b: 0.3, th: 55, thc: 86, cup: 0.3, cols: [C('#d89a10'), C('#fad63a'), C('#fff4a0')], r0: 0.003, nu: 4, nv: 3 }], center: { t: 'stamen', r: 0.006, len: 0.008, n: 7, ri: 0.4, spread: 0.3, ar: 0.0012, cols: [C('#f0c030'), C('#ffe680')] } }, rnd); heads.push(q); } else sphere(g, q, 0.011, C('#a83a4a'), {}, 4, 6, 1.5); }
  };
  for (let s = 0; s < 3; s++) { const a = s / 3 * TAU + rnd(); dia([Math.cos(a) * 0.07, -0.02, Math.sin(a) * 0.07], a, 1.25, 0.27 + rnd() * 0.06, 0.2, 0); }
  return { h: 0.88, r: 0.38, heads };
};
L.senda = (g, id, rnd, vi) => {
  const [c0, c1, c2] = [['#5f8a80', '#8ab4a4', '#e08aa0'], ['#7a9a5a', '#a4c47a', '#d85a4a'], ['#6a5a80', '#9a86ac', '#d4a4c0']][vi % 3].map(C), heads = [];
  const hoaThi = (o, R, n) => { for (let i = 0; i < n; i++) { const u = i / n, a = i * 2.39996, el = 0.12 + (1 - u) * 1.25, ln = R * (0.42 + u * 0.62), L0 = dir(a, el), W = norm(cross(UP, dir(a))), N = cross(L0, W); for (const s of [1, -1]) blade(g, add(o, [Math.cos(a) * R * 0.05 * u, (1 - u) * R * 0.28 + 0.01, Math.sin(a) * R * 0.05 * u]), L0, W, N, { len: ln, wid: ln * 0.5, a: 0.8, b: 0.24, cup: 0.22 * s - (s < 0 ? 0.2 : 0), curl: s > 0 ? 0.35 : 0.1, cols: [c0, c1, u > 0.2 ? mix(c1, c2, 0.75) : c1], pt: 0, nu: 7, nv: 4 }); } };
  hoaThi([0, 0, 0], 0.115, 30);
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + rnd(); hoaThi([Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12], 0.05 + rnd() * 0.02, 20); }
  const a = rnd() * TAU, R = dir(a), cv = bez3([0, 0.02, 0], [0, 0.16, 0], add(sc(R, 0.03), [0, 0.27, 0]), add(sc(R, 0.12), [0, 0.23, 0])), o = HO(cv(0.85));
  tube(g, cv, 7, () => 0.0022, () => C('#d08a90'), { seg: 4, pt: 3 });
  for (let i = 0; i < 7; i++) { const p = cv(0.6 + i * 0.065), F = norm(add(sc(norm(cross(UP, R)), i % 2 ? 0.6 : -0.6), [R[0] * 0.3, -0.5, R[2] * 0.3])); chuong(g, madd(p, F, 0.005), F, 0.016, 0.0052, [C('#d8506a'), C('#f08a7a'), C('#ffc070')], o, { lob: 5, neck: 0.7, loe: 0.1 }); }
  heads.push(cv(0.85));
  return { h: 0.28, r: 0.17, heads };
};
L.nhadam = (g, id, rnd) => {
  const heads = [], gx = [C('#4a7a5a'), C('#6a9c72'), C('#94bc8c')];
  for (let k = 0; k < 20; k++) {
    const u = k / 20, a = k * 2.39996, el = 0.55 + (1 - u) * 0.85, ln = 0.34 + u * 0.16, L0 = dir(a, el), W = norm(cross(UP, dir(a))), N = cross(L0, W), b0 = [Math.cos(a) * 0.035, 0.02 + (1 - u) * 0.05, Math.sin(a) * 0.035];
    for (const s of [1, -1]) blade(g, b0, L0, W, N, { len: ln, wid: 0.058, a: 0.06, b: 0.85, cup: s > 0 ? 0.35 : -0.25, curl: 0.5, cols: gx, pt: 0, nu: 7, nv: 4 });
    for (let q = 1; q < 9; q++) for (const s of [1, -1]) { const t = q / 9, pp = add(madd(madd(b0, L0, ln * t), N, ln * t * t * 0.24), sc(W, s * 0.029 * Math.pow(1 - t, 0.8))); g.bump(pp, sc(W, s), 0.002, 0.005, C('#e8e4b8')); }
  }
  for (let s = 0; s < 2; s++) {
    const a = rnd() * TAU, top = [Math.cos(a) * 0.08, 0.72 + rnd() * 0.12, Math.sin(a) * 0.08], cv = stem(g, [0, 0.05, 0], top, [0, 0, 0], 0.0065, 0.004, [C('#6a7a50'), C('#9a7a50')], rnd, 5), o = HO(cv(0.82));
    for (let i = 0; i < 60; i++) { const u = i / 60, R = dir(i * 2.39996, -0.85 + u * 1.9), p = cv(0.64 + u * 0.36); chuong(g, madd(p, R, 0.003), R, 0.028 * (1 - u * 0.5), 0.0038, [C('#d85a10'), C('#f58a1c'), C('#ffd060')], o, { lob: 6, neck: 0.8, loe: 0.15, seg: 6 }); }
    heads.push(cv(0.82));
  }
  return { h: 0.85, r: 0.34, heads };
};
L.thua = (g, id, rnd, vi) => {
  const vien = vi % 2, gx = [C('#5a7a78'), C('#7c9c98'), C('#9cb8b0')], dn = C('#2a1a14');
  for (let k = 0; k < 34; k++) {
    const u = k / 34, a = k * 2.39996, el = 0.16 + (1 - u) * 1.28, ln = 0.42 + u * 0.3, L0 = dir(a, el), W = norm(cross(UP, dir(a))), N = cross(L0, W), b0 = [Math.cos(a) * 0.05, 0.03 + (1 - u) * 0.12, Math.sin(a) * 0.05], cu = u > 0.6 ? -0.35 * rnd() : 0.25;
    for (const s of [1, -1]) {
      const n0 = g.n; blade(g, b0, L0, W, N, { len: ln, wid: 0.12, a: 0.32, b: 0.62, cup: s > 0 ? 0.3 : 0.06, curl: cu, cols: gx, pt: 0, nu: 8, nv: 6 });
      if (vien) for (let i = n0; i < g.n; i++) { const v = g.U[i * 3 + 1]; if (v < 0.05 || v > 0.95) { g.Cl[i * 3] = 0.72; g.Cl[i * 3 + 1] = 0.62; g.Cl[i * 3 + 2] = 0.2; } }
    }
    const e = madd(madd(b0, L0, ln * 0.985), N, ln * cu * 0.5); tube(g, (t) => madd(e, norm(add(L0, sc(N, cu))), 0.034 * t), 1, (t) => 0.0035 * (1 - t * 0.9), () => dn, { seg: 4 });
    if (!mucGon()) for (let q = 1; q < 10; q++) for (const s of [1, -1]) { const t = q / 10.5, w = 0.06 * Math.pow(t, 0.32) * Math.pow(1 - t, 0.62) / 0.53; g.bump(add(madd(madd(b0, L0, ln * t), N, ln * cu * t * t * 0.5 + 0.012), sc(W, s * w)), sc(W, s), 0.0025, 0.006, C('#5a3020')); }
  }
  return { h: 0.72, r: 0.66, heads: [] };
};

// ---------- nấm ----------
// Mũ nấm: đường sinh quay quanh trục, gồm mặt trên rồi mặt dưới. pts: [bán kính, cao] từ đỉnh ra mép rồi vào cuống.
function muNam(g, p, F, pts, mau, o, seg = 18, song = 0) {
  const Q = quanh(F), n = mucGon() ? Math.min(6, pts.length - 1) : pts.length - 1;
  g.grid(n, mucGon() ? 8 : seg, (u, v, out) => { const t = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), f = t - i, a = v * TAU, r = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, w = song ? 1 + song * u * Math.sin(a * 5 + p[0] * 90) : 1; out.p = add(madd(p, F, y + (song ? song * 0.5 * r * u * Math.sin(a * 5 + 1 + p[0] * 90) : 0)), sc(Q(a), r * w)); out.c = mau(u, a); }, Object.assign({ pt: 7 }, o));
}
function chanNam(g, b, p, r0, r1, c0, c1, o, phinh = 0) { tube(g, bez(b, [b[0] * 0.6 + p[0] * 0.4, (b[1] + p[1]) * 0.5, b[2] * 0.6 + p[2] * 0.4], p), 7, (t) => (r0 + (r1 - r0) * t) * (1 + phinh * Math.pow(1 - t, 3)), (t) => mix(c0, c1, t), Object.assign({ seg: 10, pt: 7 }, o)); }
const cumNam = (rnd, n, R, fn) => { const heads = []; for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(), l = i ? R * (0.45 + rnd() * 0.55) : 0, k = i ? 0.45 + rnd() * 0.5 : 1, b = [Math.cos(a) * l, 0, Math.sin(a) * l], ng = 0.06 + rnd() * 0.12, F = norm([Math.cos(a) * ng, 1, Math.sin(a) * ng]); heads.push(fn(b, F, k, a, { ax: [0, 0, 0, KIND_HEAD(0, 0)], hd: [b[0], 0, b[2], 0] })); } return heads; };
const vomNam = (R, cao, goc, n) => { const D = []; for (let i = 0; i <= n; i++) { const t = i / n * goc; D.push([Math.sin(t) * R, Math.cos(t) * cao]); } return D; };
L.namtan = (g, id, rnd) => {
  const do_ = C('#d8220f'), cam = C('#f0541c'), tr = C('#f6efe0'), trg = C('#fffaf0');
  const heads = cumNam(rnd, 3 + Math.floor(rnd() * 2), 0.19, (b, F, k, a, o) => {
    const h = 0.2 * k, R = 0.105 * k * (k > 0.7 ? 1 : 0.8), p = madd(b, F, h), cv = R * (k > 0.7 ? 0.42 : 0.85), Q = quanh(F), D = vomNam(R, cv, Math.PI / 2, 7);
    chanNam(g, b, p, 0.017 * k, 0.013 * k, tr, trg, o, 1.0); D.push([R * 0.97, -0.05 * R], [R * 0.6, 0.12 * R], [0.012 * k, 0.05 * R]);
    muNam(g, p, F, D, (u) => (u < 0.62 ? mix(do_, cam, Math.pow(u / 0.7, 4) * 0.8) : u < 0.74 ? C('#f2b48a') : tr), o, 22);
    for (let i = 0; i < 26; i++) { const t = Math.acos(1 - (i + 0.4) / 26 * 0.93), w = i * 2.39996; sphere(g, add(madd(p, F, Math.cos(t) * cv + 0.001), sc(Q(w), Math.sin(t) * R)), (0.0045 + rnd() * 0.005) * k, trg, Object.assign({}, o, { pt: 7 }), 3, 5, 0.75); }
    muNam(g, madd(b, F, h * 0.72), F, [[0.013 * k, 0.012 * k], [0.026 * k, 0.004 * k], [0.034 * k, -0.018 * k], [0.03 * k, -0.02 * k]], () => tr, o, 14, 0.06); return madd(p, F, cv * 0.6);
  });
  return { h: 0.27, r: 0.24, heads };
};
L.namthong = (g, id, rnd) => {
  const n0 = C('#6e3d1c'), n1 = C('#a8683a'), kem = C('#e8d8b4');
  const heads = cumNam(rnd, 3 + Math.floor(rnd() * 2), 0.17, (b, F, k, a, o) => {
    const h = 0.13 * k, R = 0.095 * k, p = madd(b, F, h), D = vomNam(R, R * 0.62, Math.PI * 0.58, 8); chanNam(g, b, p, 0.03 * k, 0.021 * k, C('#d8c6a0'), C('#f0e4c8'), o, 0.55); D.push([R * 0.8, -0.2 * R], [R * 0.4, -0.12 * R], [0.02 * k, -0.02 * R]);
    muNam(g, p, F, D, (u) => (u < 0.66 ? mix(n0, n1, Math.pow(u / 0.66, 2.5)) : u < 0.74 ? kem : C('#d2c07c')), o, 22); return madd(p, F, R * 0.4);
  });
  return { h: 0.21, r: 0.22, heads };
};
L.nammonga = (g, id, rnd) => {
  const v0 = C('#f7b21e'), v1 = C('#ffcf4a'), v2 = C('#e88f14');
  const heads = cumNam(rnd, 6 + Math.floor(rnd() * 3), 0.16, (b, F, k, a, o) => {
    const h = 0.095 * k, R = 0.062 * k, D = [[0.002, h * 0.72], [R * 0.35, h * 0.86], [R * 0.75, h * 1.02], [R * 1.05, h], [R * 0.98, h * 0.93], [R * 0.6, h * 0.68], [R * 0.3, h * 0.35], [R * 0.2, 0]];
    muNam(g, b, F, D, (u, w) => (u < 0.42 ? mix(v2, v1, u / 0.42) : mix(mix(v0, v2, 0.35 + 0.35 * Math.sin(w * 26)), C('#f6d890'), Math.max(0, u - 0.7) * 2)), o, 26, 0.13); return madd(b, F, h);
  });
  return { h: 0.11, r: 0.2, heads };
};
L.nammuc = (g, id, rnd) => {
  const tr = C('#f7f2e6'), nau = C('#a88a62'), den = C('#2a2224');
  const heads = cumNam(rnd, 4 + Math.floor(rnd() * 2), 0.15, (b, F, k, a, o) => {
    const h = 0.24 * k, R = 0.034 * k, L0 = 0.13 * k, p = madd(b, F, h), Q = quanh(F), D = vomNam(R, R * 1.1, Math.PI / 2, 5); chanNam(g, b, p, 0.012 * k, 0.009 * k, tr, tr, o, 0.4);
    D.push([R * 1.12, -L0 * 0.45], [R * 1.08, -L0 * 0.85], [R * 1.22, -L0], [R * 0.8, -L0 * 0.93], [0.01 * k, -L0 * 0.5]);
    muNam(g, p, F, D, (u) => (u < 0.18 ? mix(nau, tr, u * 5) : u < 0.66 ? tr : mix(C('#c8a8a4'), den, Math.min(1, (u - 0.66) * 7))), o, 16);
    if (!mucGon()) for (let i = 0; i < 46; i++) { const u = 0.08 + i / 46 * 0.75, w = i * 2.39996, q = add(madd(p, F, -L0 * u + R * 0.4), sc(Q(w), R * 1.08)); blade(g, q, norm(add(sc(Q(w), 0.7), sc(F, -0.7))), cross(F, Q(w)), norm(add(Q(w), F)), { len: 0.02 * k, wid: 0.013 * k, a: 0.4, b: 0.6, curl: 0.9, cols: [tr, tr, nau], pt: 7, nu: 3, nv: 2 }, o); }
    return madd(p, F, -L0 * 0.3);
  });
  return { h: 0.29, r: 0.2, heads };
};
L.namtim = (g, id, rnd) => {
  const t0 = C('#8a62b0'), t1 = C('#b28ad0'), t2 = C('#a07a8c');
  const heads = cumNam(rnd, 5 + Math.floor(rnd() * 3), 0.18, (b, F, k, a, o) => {
    const h = 0.1 * k, R = 0.075 * k, p = madd(b, F, h); chanNam(g, b, p, 0.017 * k, 0.012 * k, C('#a884c8'), t1, o, 0.7);
    muNam(g, p, F, [[0.001, R * 0.3], [R * 0.3, R * 0.34], [R * 0.65, R * 0.28], [R * 0.92, R * 0.1], [R, -R * 0.06], [R * 0.93, -R * 0.08], [R * 0.5, 0], [0.012 * k, -R * 0.1]], (u, w) => (u < 0.62 ? mix(t2, t0, u / 0.62) : mix(t1, t0, 0.5 + 0.5 * Math.sin(w * 30))), o, 30, 0.04); return madd(p, F, R * 0.2);
  });
  return { h: 0.15, r: 0.22, heads };
};
L.namda = (g, id, rnd) => {
  const x0 = C('#a8c8b0'), x1 = C('#d8eedc');
  const heads = cumNam(rnd, 11 + Math.floor(rnd() * 5), 0.17, (b, F, k, a, o) => {
    const h = 0.085 * k * (0.7 + rnd() * 0.6), R = 0.03 * k, p = madd(b, F, h), q = Object.assign({}, o, { pt: 6 }), D = vomNam(R, R * 0.8, Math.PI / 2, 5); tube(g, bez(b, madd(b, UP, h * 0.6), p), 5, () => 0.0026, () => x1, Object.assign({ seg: 6 }, q));
    D.push([R * 0.92, -R * 0.08], [R * 0.4, R * 0.25], [0.003, R * 0.3]); muNam(g, p, F, D, (u, w) => mix(x0, x1, u * 0.7 + 0.3 * Math.max(0, Math.sin(w * 16))), q, 18); return madd(p, F, R * 0.4);
  });
  return { h: 0.13, r: 0.2, heads };
};
themDang(L);
