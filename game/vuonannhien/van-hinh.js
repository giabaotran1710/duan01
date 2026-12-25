// Vườn an nhiên - bộ dựng hình cây cỏ bằng mã (không tải mô hình hay ảnh).
// Mỗi loài được "tạc" từ vài khối cơ bản: ống (thân, cuống), phiến (cánh hoa, lá), đĩa, chỏm cầu.
// Mọi khối gộp vào MỘT lưới cho mỗi biến thể loài, vẽ bằng InstancedMesh nên cả vườn chỉ vài chục lượt vẽ.
//
// Thuộc tính đỉnh thêm (đọc trong shader ở van-canh.js):
//   aUv  (u dọc phiến, v ngang phiến 0..1, kiểu bề mặt: 0 trơn, 1 lá có gân, 2 cánh hoa, 3 vỏ/thân)
//   aPiv (điểm xoay xyz, góc khép w)         aAx (trục xoay xyz, mã loại w)
//   aHd  (tâm đầu hoa xyz, thứ tự hạt w)
// Mã loại = kind + 10 * cờ; kind 1 cánh hoa mở/khép, 2 lá chét xấu hổ cụp, 3 hạt bồ công anh,
// 4 hoa cẩm tú cầu đổi màu; cờ bit0 = thuộc đầu hoa (ẩn khi hái), bit1 = đầu hoa xoay theo mặt trời.
import * as THREE from '../game-bida/vendor/three.module.min.js';

const TAU = Math.PI * 2, D = Math.PI / 180;
export function rng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const _c = new THREE.Color();
export const C = (h) => { _c.set(h); return [_c.r, _c.g, _c.b]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const madd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const perp = (f) => norm(Math.abs(f[1]) < 0.9 ? cross(f, [0, 1, 0]) : cross(f, [1, 0, 0]));
function rotAx(v, k, a) { const c = Math.cos(a), s = Math.sin(a), kv = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + kv[0] * s + k[0] * d, v[1] * c + kv[1] * s + k[1] * d, v[2] * c + kv[2] * s + k[2] * d]; }
const jit = (c, r, k) => [c[0] * (1 + (r() - 0.5) * k), c[1] * (1 + (r() - 0.5) * k), c[2] * (1 + (r() - 0.5) * k)];
const Z4 = [0, 0, 0, 0];

// ---------- bộ gom đỉnh ----------
export class Geo {
  constructor() { this.P = []; this.Cl = []; this.U = []; this.PV = []; this.AX = []; this.HD = []; this.I = []; }
  get n() { return this.P.length / 3; }
  // Lưới nu x nv ô; fn(u, v, o) ghi o.p (toạ độ) và o.c (màu). o: { pt, pv, ax, hd } dùng chung cho cả mảnh.
  grid(nu, nv, fn, o = {}) {
    const base = this.n, out = { p: [0, 0, 0], c: [1, 1, 1] }, pv = o.pv || Z4, ax = o.ax || Z4, hd = o.hd || Z4, pt = o.pt || 0;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      fn(i / nu, j / nv, out);
      this.P.push(out.p[0], out.p[1], out.p[2]); this.Cl.push(out.c[0], out.c[1], out.c[2]);
      this.U.push(i / nu, j / nv, pt); this.PV.push(pv[0], pv[1], pv[2], pv[3]); this.AX.push(ax[0], ax[1], ax[2], ax[3]); this.HD.push(hd[0], hd[1], hd[2], hd[3]);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = base + i * (nv + 1) + j, b = a + nv + 1;
      this.I.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  // Chỏm nhỏ (hạt, nụ li ti): đáy tam giác + đỉnh, 3 mặt.
  bump(p, f, r, h, col, o = {}) {
    const t = perp(f), b = cross(f, t), base = this.n, pv = o.pv || Z4, ax = o.ax || Z4, hd = o.hd || Z4, pt = o.pt || 0;
    const pts = [madd(p, f, h)];
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; pts.push(add(p, add(sc(t, Math.cos(a) * r), sc(b, Math.sin(a) * r)))); }
    pts.forEach((q, k) => {
      const cc = k === 0 ? col : mul(col, 0.7);
      this.P.push(q[0], q[1], q[2]); this.Cl.push(cc[0], cc[1], cc[2]); this.U.push(0, 0, pt);
      this.PV.push(pv[0], pv[1], pv[2], pv[3]); this.AX.push(ax[0], ax[1], ax[2], ax[3]); this.HD.push(hd[0], hd[1], hd[2], hd[3]);
    });
    this.I.push(base, base + 1, base + 2, base, base + 2, base + 3, base, base + 3, base + 1);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.Cl, 3));
    g.setAttribute('aUv', new THREE.Float32BufferAttribute(this.U, 3));
    g.setAttribute('aPiv', new THREE.Float32BufferAttribute(this.PV, 4));
    g.setAttribute('aAx', new THREE.Float32BufferAttribute(this.AX, 4));
    g.setAttribute('aHd', new THREE.Float32BufferAttribute(this.HD, 4));
    g.setIndex(this.I.length > 65535 ? new THREE.Uint32BufferAttribute(this.I, 1) : new THREE.Uint16BufferAttribute(this.I, 1));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

// ---------- khối cơ bản ----------
// Ống theo đường cong: curve(t) -> [x,y,z]; rad(t); col(t, a) -> màu.
export function tube(g, curve, n, rad, col, o = {}) {
  const seg = o.seg || 5, P = [], T = [], N = [], B = [];
  for (let i = 0; i <= n; i++) P.push(curve(i / n));
  for (let i = 0; i <= n; i++) T.push(norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])));
  let nn = perp(T[0]);
  for (let i = 0; i <= n; i++) {
    nn = norm(sub(nn, sc(T[i], dot(nn, T[i]))));
    N.push(nn); B.push(cross(T[i], nn));
  }
  g.grid(n, seg, (u, v, out) => {
    const i = Math.round(u * n), a = v * TAU, r = rad(u);
    out.p = add(P[i], add(sc(N[i], Math.cos(a) * r), sc(B[i], Math.sin(a) * r)));
    out.c = col(u, v);
  }, o);
  return P;
}
const bez = (a, b, c) => (t) => { const s = 1 - t; return [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1], s * s * a[2] + 2 * s * t * b[2] + t * t * c[2]]; };
const bez3 = (a, b, c, d) => (t) => { const s = 1 - t, A = s * s * s, Bq = 3 * s * s * t, Cq = 3 * s * t * t, Dq = t * t * t; return [A * a[0] + Bq * b[0] + Cq * c[0] + Dq * d[0], A * a[1] + Bq * b[1] + Cq * c[1] + Dq * d[1], A * a[2] + Bq * b[2] + Cq * c[2] + Dq * d[2]]; };

// Dáng bề ngang phiến: u^a (1-u)^b, chuẩn hoá để đỉnh bằng 1.
function wprof(a, b) {
  const um = a / (a + b), m = Math.pow(um, a) * Math.pow(1 - um, b);
  return (u) => (u <= 0 || u >= 1) ? 0 : Math.pow(u, a) * Math.pow(1 - u, b) / m;
}
// Phiến (cánh hoa hoặc lá). base: gốc; L: hướng dọc; W: hướng ngang; N: pháp tuyến mặt trên.
// P: { len, wid, a, b, cup (lòng máng ngang), fold (gấp chữ V theo gân giữa), curl (uốn dọc, rad), tip (uốn thêm ở chóp),
//      ruf (gợn mép), serr (răng cưa), twist, cols: [gốc, giữa, chóp], edge (độ sẫm mép) }
export function blade(g, base, L, W, N, P, o = {}) {
  const nu = P.nu || 6, nv = P.nv || 4, w = wprof(P.a ?? 0.5, P.b ?? 0.5);
  const cen = [], dL = [], dN = [];
  let p = base.slice(), l = L, nn = N;
  const step = P.len / nu;
  for (let k = 0; k <= nu; k++) {
    const u = k / nu;
    cen.push(p); dL.push(l); dN.push(nn);
    const ang = (P.curl || 0) / nu + (P.tip || 0) * 3 * u * u / nu;
    const tw = (P.twist || 0) / nu;
    l = rotAx(l, W, -ang); nn = rotAx(nn, W, -ang);
    if (tw) { const ww = rotAx(W, l, tw); nn = rotAx(nn, l, tw); W = ww; }
    p = madd(p, l, step);
  }
  const c0 = P.cols[0], c1 = P.cols[1], c2 = P.cols[2] || P.cols[1], ed = P.edge || 0;
  g.grid(nu, nv, (u, v, out) => {
    const k = Math.round(u * nu), s = v * 2 - 1, as = Math.abs(s);
    let wd = w(u) * P.wid * 0.5;
    if (P.serr) wd *= 1 - P.serr * Math.abs(Math.sin(u * (P.teeth || 9) * Math.PI)) * 0.25;
    const Wk = norm(cross(dN[k], dL[k]));
    const up = (P.cup || 0) * P.wid * s * s * w(u) + (P.fold || 0) * as * wd + (P.ruf ? P.ruf * P.wid * 0.3 * Math.sin(s * 4.5 + u * 9 + (P.rp || 0)) * u : 0);
    out.p = add(cen[k], add(sc(Wk, s * wd), sc(dN[k], up)));
    const cm = u < 0.5 ? mix(c0, c1, u * 2) : mix(c1, c2, (u - 0.5) * 2);
    out.c = ed ? mix(cm, mul(cm, 1 - ed), as * as) : cm;
  }, Object.assign({ pt: P.pt ?? 1 }, o));
}
// Lá đơn giản đặt theo góc: hướng nằm ngang dir (xz), độ ngẩng el (rad), cuộn rủ xuống curl.
function leafAt(g, base, yaw, el, P, o) {
  const R = [Math.cos(yaw), 0, Math.sin(yaw)];
  const L = norm(add(sc(R, Math.cos(el)), [0, Math.sin(el), 0]));
  const W = norm(cross([0, 1, 0], R));
  const N = cross(L, W);
  blade(g, base, L, W[1] === 0 && W[0] === 0 && W[2] === 0 ? [1, 0, 0] : W, N, P, o);
}
function sphere(g, c, r, col, o = {}, nu = 5, nv = 8, sq = 1) {
  g.grid(nu, nv, (u, v, out) => {
    const th = u * Math.PI, ph = v * TAU;
    out.p = [c[0] + Math.sin(th) * Math.cos(ph) * r, c[1] - Math.cos(th) * r * sq, c[2] + Math.sin(th) * Math.sin(ph) * r];
    out.c = typeof col === 'function' ? col(u, v) : col;
  }, o);
}
// Đĩa/chỏm (nhuỵ hoa cúc, hướng dương, gương sen). dome: độ phồng; col(u) theo bán kính.
function disk(g, c, F, r, dome, col, o = {}, nr = 4, na = 12) {
  const t = perp(F), b = cross(F, t);
  g.grid(nr, na, (u, v, out) => {
    const a = v * TAU, rr = u * r;
    out.p = add(c, add(add(sc(t, Math.cos(a) * rr), sc(b, Math.sin(a) * rr)), sc(F, dome * r * (1 - u * u))));
    out.c = col(u);
  }, o);
}

// ---------- đầu hoa ----------
// H: { layers: [{ n, len, wid, a, b, th (độ ngẩng khi nở, độ), thc (khi khép), r0, h0, cup, curl, tip, ruf, serr, cols, edge, jit, twist }],
//      center: { t: 'disk'|'phyllo'|'stamen'|'pod'|'none', r, cols, dome, n, len } }
const KIND_HEAD = (kind, yaw) => kind + 10 * (1 + (yaw ? 2 : 0));
function head(g, pos, F, H, rnd, yaw) {
  const R0 = perp(F), T0 = cross(F, R0);
  const hd = [pos[0], pos[1], pos[2], 0];
  let off = rnd() * TAU;
  H.layers.forEach((Ly, li) => {
    off += 2.39996;
    for (let k = 0; k < Ly.n; k++) {
      const ja = (rnd() - 0.5) * (Ly.jit ?? 0.25) * TAU / Ly.n;
      const ang = off + k / Ly.n * TAU + ja;
      const R = add(sc(R0, Math.cos(ang)), sc(T0, Math.sin(ang)));
      const th = (Ly.th + (rnd() - 0.5) * (Ly.thj ?? 8)) * D, thc = (Ly.thc ?? 88) * D;
      const L = norm(add(sc(R, Math.cos(th)), sc(F, Math.sin(th))));
      const W = norm(cross(F, R));
      const N = cross(L, W);
      const base = add(pos, add(sc(R, Ly.r0 || 0), sc(F, Ly.h0 || 0)));
      const P = Object.assign({}, Ly, { len: Ly.len * (1 + (rnd() - 0.5) * 0.16), rp: rnd() * 6, pt: 2, cols: Ly.cols.map((c) => jit(c, rnd, 0.06)) });
      blade(g, base, L, W, N, P, { pv: [base[0], base[1], base[2], th - thc], ax: [W[0], W[1], W[2], KIND_HEAD(Ly.kind ?? 1, yaw)], hd });
    }
  });
  const ce = H.center;
  if (!ce || ce.t === 'none') return;
  const oh = { ax: [0, 0, 0, KIND_HEAD(0, yaw)], hd, pt: 0 };
  if (ce.t === 'disk') disk(g, add(pos, sc(F, ce.h || 0)), F, ce.r, ce.dome ?? 0.4, (u) => mix(ce.cols[0], ce.cols[1], u), oh);
  else if (ce.t === 'phyllo') {
    disk(g, pos, F, ce.r * 1.02, 0.18, (u) => mix(ce.cols[0], ce.cols[1], u), oh, 3, 16);
    const n = ce.n || 300, t = R0, b = T0;
    for (let i = 0; i < n; i++) {
      const rr = Math.sqrt((i + 0.5) / n), a = i * 2.39996;
      const q = add(pos, add(add(sc(t, Math.cos(a) * rr * ce.r), sc(b, Math.sin(a) * rr * ce.r)), sc(F, 0.18 * ce.r * (1 - rr * rr) + 0.002)));
      const cc = rr < 0.35 ? mix(ce.cols[2] || ce.cols[0], ce.cols[0], rr / 0.35) : mix(ce.cols[0], ce.cols[1], (rr - 0.35) / 0.65);
      g.bump(q, F, ce.r / Math.sqrt(n) * 1.25, ce.r * 0.05, jit(cc, rnd, 0.25), oh);
    }
  } else if (ce.t === 'stamen' || ce.t === 'pod') {
    if (ce.t === 'pod') {
      // Gương sen: chóp cụt phẳng màu vàng lục, lỗ hạt sẫm.
      const pr = ce.pr || ce.r * 0.6;
      tube(g, (t) => madd(pos, F, t * pr * 0.7), 3, (t) => pr * (0.55 + 0.45 * t), () => ce.cols[2], Object.assign({ seg: 10 }, oh));
      const top = madd(pos, F, pr * 0.7);
      disk(g, top, F, pr, 0.05, () => ce.cols[2], oh, 2, 14);
      for (let i = 0; i < 13; i++) { const rr = i ? 0.35 + 0.4 * ((i % 2)) : 0, a = i * 0.97; g.bump(add(top, add(sc(R0, Math.cos(a) * rr * pr), sc(T0, Math.sin(a) * rr * pr))), F, pr * 0.1, pr * 0.02, ce.cols[3] || [0.3, 0.32, 0.1], oh); }
    }
    const n = ce.n || 30;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + rnd(), rr = (ce.ri || 0.3) * ce.r + rnd() * ce.r * 0.15;
      const R = add(sc(R0, Math.cos(a)), sc(T0, Math.sin(a)));
      const b0 = add(pos, sc(R, rr));
      const tip = add(b0, add(sc(R, (ce.spread ?? 0.4) * ce.len), sc(F, ce.len * (0.85 + rnd() * 0.3))));
      const c1 = madd(b0, F, ce.len * 0.5);
      tube(g, bez(b0, c1, tip), 2, () => ce.fr || 0.0007, () => ce.cols[0], Object.assign({ seg: 3 }, oh));
      sphere(g, tip, ce.ar || 0.0022, ce.cols[1], oh, 2, 4, 1.6);
    }
  }
}

// ---------- thân có lá ----------
function stem(g, base, top, bendv, r0, r1, col, rnd, seg = 5) {
  const mid = add(sc(add(base, top), 0.5), bendv);
  const cv = bez(base, mid, top);
  tube(g, cv, 8, (t) => r0 + (r1 - r0) * t, (t, a) => mix(col[0], col[1], t), { seg, pt: 3 });
  return cv;
}

// Lá kép lông chim (hồng, thược dược): cuống + các lá chét đối.
function pinnate(g, base, yaw, el, P, rnd, nPair, o = {}) {
  const R = [Math.cos(yaw), 0, Math.sin(yaw)];
  const L = norm(add(sc(R, Math.cos(el)), [0, Math.sin(el), 0]));
  const tipP = madd(base, L, P.rach);
  const droop = madd(tipP, [0, -1, 0], P.rach * 0.25);
  const cv = bez(base, tipP, droop);
  tube(g, cv, 4, () => P.rr || 0.0018, () => P.cols[0], { seg: 3, pt: 3 });
  const W = norm(cross([0, 1, 0], R));
  for (let i = 0; i < nPair; i++) {
    const t = 0.35 + 0.65 * i / Math.max(1, nPair - 1), p = cv(t), p2 = cv(Math.min(1, t + 0.02));
    const dL = norm(sub(p2, p));
    for (const sgn of [-1, 1]) {
      const sdir = norm(add(sc(W, sgn), sc(dL, 0.45)));
      const Nn = norm(cross(sdir, dL)); const N2 = Nn[1] < 0 ? sc(Nn, -1) : Nn;
      const Wl = norm(cross(N2, sdir));
      blade(g, p, sdir, Wl, N2, Object.assign({}, P, { len: P.len * (0.8 + 0.3 * t), cols: P.cols.map((c) => jit(c, rnd, 0.08)) }), o);
    }
  }
  // lá chét đỉnh
  const pe = cv(1), de = norm(sub(cv(1), cv(0.92)));
  const W2 = norm(cross([0, 1, 0], de)); const N3 = cross(de, W2[0] || W2[2] ? W2 : [1, 0, 0]);
  blade(g, pe, de, W2, N3[1] < 0 ? sc(N3, -1) : N3, Object.assign({}, P, { len: P.len * 1.1 }), o);
}

// ---------- bảng màu ----------
const G = {
  la: C('#3f6b2a'), laS: C('#2c4f1f'), laN: C('#6f9a3c'), than: C('#4d7a2e'), thanS: C('#3a5e22'),
  lam: C('#5d8c6e'), xam: C('#7d9a86'), vang: C('#f4c430'), nau: C('#4a2a12')
};
const LEAF = (len, wid, extra) => Object.assign({ len, wid, a: 0.6, b: 0.75, fold: 0.25, curl: -0.5, cols: [G.laS, G.la, G.laN], edge: 0.15, pt: 1, nu: 5, nv: 4 }, extra);

// ---------- từng dáng cây ----------
// Mỗi hàm nhận (g, sp, rnd, var) và trả { h, r, heads: [[x,y,z]...] } (toạ độ cục bộ, gốc ở mặt đất).
const B = {};

B.hong = (g, sp, rnd, vi) => {
  const pal = [['#6d0812', '#a8102a', '#c41c38'], ['#cf4f72', '#ee87a3', '#f8c4d2'], ['#d99400', '#f5c23d', '#fde08a']][vi % 3].map(C);
  const leafP = LEAF(0.05, 0.032, { rach: 0.1, a: 0.7, b: 0.6, serr: 0.5, teeth: 11, curl: -0.35, cols: [C('#1d3a16'), C('#2c5420'), C('#43712c')] });
  const heads = []; const ns = 5 + Math.floor(rnd() * 3);
  for (let s = 0; s < ns; s++) {
    const a = s / ns * TAU + rnd() * 0.7, h = 0.42 + rnd() * 0.36, lean = 0.1 + rnd() * 0.16;
    const top = [Math.cos(a) * lean, h, Math.sin(a) * lean];
    const cv = stem(g, [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03], top, [Math.cos(a + 1) * 0.06, 0.02, Math.sin(a + 1) * 0.06], 0.0065, 0.0035, [C('#3a4a22'), C('#4f7a2e')], rnd);
    for (let k = 0; k < 9; k++) { const p = cv(0.08 + k * 0.1); g.bump(p, norm([rnd() - 0.5, 0.2, rnd() - 0.5]), 0.0018, 0.005, C('#7a3a26'), { pt: 0 }); }
    for (let k = 0; k < 6; k++) pinnate(g, cv(0.18 + k * 0.13), a + k * 2.4 + rnd(), 0.15 + rnd() * 0.35, Object.assign({}, leafP, { len: 0.05 * (0.85 + rnd() * 0.3) }), rnd, 2);
    const F = norm([Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3]);
    const L = (n, ln, wd, th, thc, cu, cl, k) => ({ n, len: ln, wid: wd, a: 0.7, b: 0.35, th, thc, cup: cu, curl: cl, tip: k, cols: pal, edge: 0.4, r0: 0.003, nu: 5, nv: 4 });
    const z = 0.9 + rnd() * 0.25;
    if (s % 3 === 2) {
      // nụ hồng hé
      head(g, top, F, { layers: [L(5, 0.03 * z, 0.03, 82, 88, 0.6, 0.05, 0)], center: { t: 'none' } }, rnd);
    } else head(g, top, F, { layers: [L(4, 0.028 * z, 0.032, 80, 88, 0.6, 0.1, 0), L(5, 0.036 * z, 0.04, 66, 86, 0.5, 0.2, 0), L(6, 0.044 * z, 0.048, 50, 84, 0.45, 0.3, 0.2), L(7, 0.05 * z, 0.054, 30, 80, 0.38, 0.5, 0.55), L(5, 0.052 * z, 0.056, 12, 76, 0.3, 0.6, 0.8)], center: { t: 'none' } }, rnd);
    for (let k = 0; k < 5; k++) { const aa = k / 5 * TAU; leafAt(g, madd(top, F, -0.004), aa, -0.7, { len: 0.024, wid: 0.006, a: 0.4, b: 1, cols: [C('#2a4a1a'), C('#3f6b2a'), C('#5a8a3a')], pt: 1, nu: 3, nv: 2 }); }
    heads.push(top);
  }
  // tán lá dày ở gốc
  for (let k = 0; k < 7; k++) pinnate(g, [(rnd() - 0.5) * 0.12, 0.08 + rnd() * 0.15, (rnd() - 0.5) * 0.12], rnd() * TAU, 0.1 + rnd() * 0.3, leafP, rnd, 2);
  return { h: 0.85, r: 0.35, heads };
};

B.huongduong = (g, sp, rnd) => {
  const h = 1.6 + rnd() * 0.5, top = [0.05, h, 0.0];
  const cv = stem(g, [0, 0, 0], top, [0.04, 0, 0.02], 0.016, 0.01, [C('#4a6b28'), C('#6b8f33')], rnd, 7);
  for (let k = 0; k < 9; k++) {
    const t = 0.12 + k * 0.095, p = cv(t);
    leafAt(g, p, k * 2.4 + rnd(), 0.4 - t * 0.3, LEAF(0.16 + 0.08 * Math.sin(t * Math.PI), 0.14, { a: 0.35, b: 0.8, curl: -0.9, serr: 0.25, teeth: 14, cols: [C('#2f5420'), C('#3f6b2a'), C('#557f33')] }));
  }
  // cổ cong, mặt hoa nhìn ngang hơi ngửa
  const F = norm([1, 0.35, 0]);
  const hp = madd(top, F, 0.01);
  const ly = (n, ln, wd, th, cols, r0) => ({ n, len: ln, wid: wd, a: 0.55, b: 0.9, th, thc: 75, cup: 0.25, curl: -0.25, ruf: 0.3, cols, r0, jit: 0.4, nu: 5, nv: 3, edge: 0.1 });
  head(g, hp, F, {
    layers: [ly(21, 0.085, 0.034, 8, [C('#e09a00'), C('#f8c51a'), C('#ffd84a')], 0.1), ly(21, 0.08, 0.032, 18, [C('#d48900'), C('#f2b90f'), C('#ffd23f')], 0.096)],
    center: { t: 'phyllo', r: 0.1, n: 360, cols: [C('#3a210c'), C('#5a3514'), C('#6b5a1a')] }
  }, rnd, true);
  // đài lá bắc xanh sau đầu hoa
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; const R0 = perp(F), T0 = cross(F, R0); const R = add(sc(R0, Math.cos(a)), sc(T0, Math.sin(a))); blade(g, add(hp, sc(R, 0.08)), norm(add(R, sc(F, -0.3))), norm(cross(F, R)), F, { len: 0.035, wid: 0.018, a: 0.5, b: 0.9, cols: [G.thanS, G.than, G.la], pt: 1, nu: 3, nv: 2 }, { ax: [0, 0, 0, 30], hd: [hp[0], hp[1], hp[2], 0] }); }
  return { h: h + 0.1, r: 0.3, heads: [hp] };
};

B.tulip = (g, sp, rnd, vi) => {
  const pal = [['#8c0f1d', '#d6202f', '#e8343f'], ['#c98a00', '#f4c20d', '#ffe066'], ['#f3eef0', '#f7c6d4', '#e2557a']][vi % 3].map(C);
  const heads = [], n = 1 + (rnd() < 0.5 ? 1 : 0);
  for (let s = 0; s < n; s++) {
    const a = rnd() * TAU, h = 0.34 + rnd() * 0.12, top = [Math.cos(a) * 0.04, h, Math.sin(a) * 0.04];
    stem(g, [0, 0, 0], top, [0.01, 0, 0.01], 0.0045, 0.004, [C('#5e8a54'), C('#6f9a5d')], rnd);
    for (let k = 0; k < 3; k++) leafAt(g, [0, 0.02, 0], a + k * 2.1 + rnd(), 1.15 - k * 0.15, LEAF(0.22, 0.06, { a: 0.4, b: 0.7, curl: -0.6, fold: 0.4, cols: [C('#4b7a5e'), C('#5f8f6c'), C('#7aa883')], edge: 0.05 }));
    const F = [0, 1, 0];
    const ly = (r0, rot) => ({ n: 3, len: 0.062, wid: 0.048, a: 0.45, b: 0.45, th: 72, thc: 86, cup: 0.6, curl: 0.15, tip: 0.2, cols: pal, edge: 0.1, r0, jit: 0, thj: 4, nu: 6, nv: 5 });
    head(g, top, F, { layers: [ly(0.004), ly(0.008)], center: { t: 'stamen', r: 0.008, len: 0.018, n: 6, cols: [C('#2a3a12'), C('#1a1a10')], ri: 0.2, spread: 0.1 } }, rnd);
    heads.push(top);
  }
  return { h: 0.5, r: 0.12, heads };
};

B.cuchoami = (g, sp, rnd) => {
  const heads = [], n = 11 + Math.floor(rnd() * 6);
  for (let s = 0; s < n; s++) {
    const a = rnd() * TAU, rr = rnd() * 0.15, h = 0.42 + rnd() * 0.24;
    const top = [Math.cos(a) * (rr + 0.05), h, Math.sin(a) * (rr + 0.05)];
    const cv = stem(g, [Math.cos(a) * rr * 0.4, 0, Math.sin(a) * rr * 0.4], top, [(rnd() - 0.5) * 0.06, 0, (rnd() - 0.5) * 0.06], 0.0025, 0.0018, [G.thanS, G.than], rnd, 4);
    for (let k = 0; k < 3; k++) leafAt(g, cv(0.15 + k * 0.2), rnd() * TAU, 0.6, LEAF(0.05, 0.012, { serr: 0.6, teeth: 7, cols: [C('#2c4f1f'), C('#3f6b2a'), C('#5a8a3a')], nu: 4, nv: 2 }));
    const F = norm([(rnd() - 0.5) * 0.5, 1, (rnd() - 0.5) * 0.5]);
    head(g, top, F, { layers: [{ n: 24, len: 0.03, wid: 0.0075, a: 0.4, b: 0.35, th: 4, thc: 70, cup: 0.15, curl: -0.15, cols: [C('#f2f2e6'), C('#ffffff'), C('#fbfbf4')], r0: 0.007, nu: 4, nv: 2, jit: 0.3 }], center: { t: 'disk', r: 0.01, dome: 0.5, cols: [C('#e8a50c'), C('#f6c42b')] } }, rnd);
    heads.push(top);
  }
  for (let k = 0; k < 14; k++) leafAt(g, [0, 0.01, 0], k * 0.8, 0.35, LEAF(0.07, 0.016, { serr: 0.6, teeth: 8, nu: 4, nv: 2 }));
  return { h: 0.55, r: 0.2, heads };
};

B.vantho = (g, sp, rnd, vi) => {
  const pal = [['#d35400', '#f07d10', '#ff9f1c'], ['#e0a100', '#ffc300', '#ffd84d']][vi % 2].map(C);
  const heads = [], n = 4 + Math.floor(rnd() * 3);
  for (let k = 0; k < 16; k++) pinnate(g, [(rnd() - 0.5) * 0.1, 0.04 + k * 0.02, (rnd() - 0.5) * 0.1], k * 1.9 + rnd(), 0.1 + rnd() * 0.4, LEAF(0.025, 0.006, { rach: 0.11, serr: 0.7, cols: [C('#1f3d17'), C('#2d5220'), C('#3f6b2a')], nu: 3, nv: 2 }), rnd, 5);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd(), h = 0.36 + rnd() * 0.12, top = [Math.cos(a) * 0.12, h, Math.sin(a) * 0.12];
    const cvv = stem(g, [0, 0, 0], top, [0, 0, 0], 0.004, 0.0035, [G.thanS, G.than], rnd, 4);
    for (let k = 0; k < 3; k++) pinnate(g, cvv(0.4 + k * 0.18), a + k * 2.2, 0.3, LEAF(0.022, 0.006, { rach: 0.08, serr: 0.7, cols: [C('#1f3d17'), C('#2d5220'), C('#3f6b2a')], nu: 3, nv: 2 }), rnd, 4);
    const F = norm([Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3]);
    const L = [];
    for (let i = 0; i < 6; i++) L.push({ n: 10 + i * 2, len: 0.022 - i * 0.0015, wid: 0.02, a: 0.6, b: 0.25, th: 8 + i * 15, thc: 75, cup: -0.2, curl: 0.1, ruf: 1.2, cols: pal.map((c) => mul(c, 0.85 + i * 0.03)), r0: 0.003, h0: i * 0.002, nu: 3, nv: 4 });
    head(g, top, F, { layers: L, center: { t: 'none' } }, rnd);
    heads.push(top);
  }
  return { h: 0.55, r: 0.25, heads };
};

B.oaihuong = (g, sp, rnd) => {
  for (let k = 0; k < 90; k++) leafAt(g, [(rnd() - 0.5) * 0.22, 0.02 + rnd() * 0.16, (rnd() - 0.5) * 0.15], rnd() * TAU, 0.3 + rnd() * 0.7, LEAF(0.06, 0.006, { a: 0.5, b: 1, fold: 0.1, curl: -0.2, cols: [C('#5d7360'), C('#7d9a86'), C('#98b09d')], nu: 3, nv: 2 }));
  const heads = [], n = 36 + Math.floor(rnd() * 12);
  const bud = [C('#4b3a8c'), C('#6c55b8'), C('#8a73d0')];
  for (let s = 0; s < n; s++) {
    const a = rnd() * TAU, rr = Math.sqrt(rnd()) * 0.14, h = 0.45 + rnd() * 0.18;
    const lean = rr + 0.08 + rnd() * 0.08;
    const top = [Math.cos(a) * lean, h, Math.sin(a) * lean];
    const base = [Math.cos(a) * rr * 0.5, 0.08, Math.sin(a) * rr * 0.5];
    const cv = stem(g, base, top, [0, 0.03, 0], 0.0016, 0.0012, [C('#6b8a6a'), C('#8aa686')], rnd, 3);
    const F = norm(sub(cv(1), cv(0.95)));
    // bông: các vòng nụ tím quanh 25% đầu cành
    const hd = [top[0], top[1], top[2], 0];
    for (let w = 0; w < 9; w++) {
      const t = 0.76 + w * 0.028, p = cv(t), R0 = perp(F), T0 = cross(F, R0), rw = 0.0045 * (1 - w * 0.06);
      for (let q = 0; q < 6; q++) { const aa = q / 6 * TAU + w; const R = add(sc(R0, Math.cos(aa)), sc(T0, Math.sin(aa))); g.bump(add(p, sc(R, rw)), norm(add(R, sc(F, 0.6))), 0.0026, 0.005, jit(bud[(q + w) % 3], rnd, 0.2), { ax: [0, 0, 0, 10], hd }); }
    }
    heads.push(cv(0.88));
  }
  return { h: 0.65, r: 0.3, heads };
};

B.sen = (g, sp, rnd) => {
  const heads = [];
  // lá tròn khiên, mép gợn, lòng trũng; vài lá nổi, vài lá vươn cao
  const nl = 5 + Math.floor(rnd() * 3);
  for (let k = 0; k < nl; k++) {
    const a = k / nl * TAU + rnd(), d = 0.25 + rnd() * 0.45, hgt = rnd() < 0.4 ? 0.02 : 0.25 + rnd() * 0.55;
    const c = [Math.cos(a) * d, hgt, Math.sin(a) * d];
    stem(g, [0, -0.3, 0], c, [0, 0.1, 0], 0.006, 0.005, [C('#5a7a3a'), C('#7a9a4a')], rnd, 4);
    const r = 0.18 + rnd() * 0.14, tilt = [rnd() - 0.5, 4, rnd() - 0.5];
    const F = norm(tilt), T = perp(F), Bv = cross(F, T);
    g.grid(5, 20, (u, v, out) => {
      const an = v * TAU, rr = u * r * (1 + 0.04 * Math.sin(an * 7));
      const dip = hgt < 0.05 ? -0.15 * r * (1 - u) * 0.3 : -0.25 * r * (1 - u * u) + 0.08 * r * u * u * Math.sin(an * 5);
      out.p = add(c, add(add(sc(T, Math.cos(an) * rr), sc(Bv, Math.sin(an) * rr)), sc(F, dip + 0.25 * r * (1 - u) * 0)));
      out.c = mix(C('#7f9f3f'), mix(C('#3f6b3a'), C('#5f8a4a'), Math.abs(Math.sin(an * 11)) * 0.4), Math.min(1, u * 1.6));
    }, { pt: 1 });
  }
  const nf = 1 + Math.floor(rnd() * 2);
  for (let s = 0; s < nf; s++) {
    const a = rnd() * TAU, d = rnd() * 0.25, h = 0.65 + rnd() * 0.45, top = [Math.cos(a) * d, h, Math.sin(a) * d];
    stem(g, [0, -0.3, 0], top, [0.03, 0, 0], 0.006, 0.005, [C('#5a7a3a'), C('#7a9a4a')], rnd, 4);
    const pal = [C('#f7e9e9'), C('#f6b8c8'), C('#e0457b')];
    const ly = (n, ln, wd, th, r0) => ({ n, len: ln, wid: wd, a: 0.65, b: 0.45, th, thc: 82, cup: 0.5, curl: 0.25, tip: 0.1, cols: pal, edge: 0, r0, jit: 0.1, nu: 6, nv: 4 });
    head(g, top, [0, 1, 0], { layers: [ly(6, 0.11, 0.07, 68, 0.012), ly(8, 0.12, 0.075, 48, 0.016), ly(8, 0.11, 0.07, 28, 0.02)], center: { t: 'pod', r: 0.035, pr: 0.026, len: 0.022, n: 40, ri: 0.75, spread: 0.6, cols: [C('#f5d76e'), C('#e8b923'), C('#b6c25a'), C('#4a5a1a')] } }, rnd);
    heads.push(top);
  }
  return { h: 1.1, r: 0.6, heads, water: true };
};

B.sung = (g, sp, rnd, vi) => {
  const pal = [['#e8e4f7', '#b79ae6', '#8c5fd6'], ['#fbe7ef', '#f5a3c0', '#e0578f'], ['#fffef8', '#fbf8ec', '#f1efe2']][vi % 3].map(C);
  const heads = [];
  const nl = 4 + Math.floor(rnd() * 3);
  for (let k = 0; k < nl; k++) {
    const a = k / nl * TAU + rnd(), d = 0.12 + rnd() * 0.35, r = 0.11 + rnd() * 0.07, c = [Math.cos(a) * d, 0.005 + k * 0.0006, Math.sin(a) * d];
    const gap = 0.12, rot = rnd() * TAU;
    g.grid(3, 18, (u, v, out) => {
      const an = rot + gap / 2 + v * (TAU - gap), rr = u * r;
      out.p = [c[0] + Math.cos(an) * rr, c[1] + 0.01 * u * u * (k % 2), c[2] + Math.sin(an) * rr];
      out.c = mix(C('#3d5f2a'), C('#56803a'), u * 0.6 + 0.2 * Math.abs(Math.sin(an * 3)));
      if (u > 0.85 && k % 2) out.c = mix(out.c, C('#7a3b3a'), 0.4);
    }, { pt: 1 });
  }
  const top = [0, 0.03, 0];
  const ly = (n, ln, wd, th, r0) => ({ n, len: ln, wid: wd, a: 0.5, b: 0.9, th, thc: 85, cup: 0.35, curl: 0.05, cols: pal, r0, jit: 0.15, nu: 5, nv: 3 });
  head(g, top, [0, 1, 0], { layers: [ly(8, 0.06, 0.022, 12, 0.008), ly(8, 0.055, 0.02, 32, 0.006), ly(8, 0.045, 0.017, 55, 0.004)], center: { t: 'stamen', r: 0.012, len: 0.012, n: 30, ri: 0.4, spread: 0.3, cols: [C('#f2b705'), C('#ffd84a')] } }, rnd);
  heads.push(top);
  return { h: 0.12, r: 0.55, heads, water: true };
};

B.camtucau = (g, sp, rnd) => {
  const heads = [], n = 5 + Math.floor(rnd() * 3);
  for (let s = 0; s < n; s++) {
    const a = s / n * TAU + rnd() * 0.6, h = 0.55 + rnd() * 0.3, lean = 0.15 + rnd() * 0.15;
    const top = [Math.cos(a) * lean, h, Math.sin(a) * lean];
    const cv = stem(g, [Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04], top, [0, 0, 0], 0.007, 0.005, [C('#5a4a2a'), C('#5f7f35')], rnd, 5);
    for (let k = 0; k < 3; k++) { const p = cv(0.45 + k * 0.17); for (const sg of [0, Math.PI]) leafAt(g, p, a + sg + k * 1.57, 0.25, LEAF(0.12, 0.075, { a: 0.5, b: 0.8, serr: 0.4, teeth: 16, curl: -0.6, cols: [C('#2a4d22'), C('#3b6a2c'), C('#4f7f36')] })); }
    // cầu hoa: các hoa con 4 lá đài trên mặt cầu (kind 4 đổi màu theo độ chua của đất)
    const R = 0.095 + rnd() * 0.02, hc = madd(top, [0, 1, 0], R * 0.6);
    const hd = [hc[0], hc[1], hc[2], 0];
    const nf = 70;
    for (let i = 0; i < nf; i++) {
      const yy = 1 - (i + 0.5) / nf * 1.25, rr = Math.sqrt(Math.max(0, 1 - yy * yy)), aa = i * 2.39996;
      const F = norm([Math.cos(aa) * rr, yy, Math.sin(aa) * rr]);
      if (yy < -0.35) continue;
      const pc = madd(hc, F, R), R0 = perp(F), T0 = cross(F, R0), off = rnd() * TAU;
      for (let q = 0; q < 4; q++) {
        const an = off + q / 4 * TAU, Rq = add(sc(R0, Math.cos(an)), sc(T0, Math.sin(an)));
        const L = norm(add(Rq, sc(F, 0.25))), W = norm(cross(F, Rq)), N = cross(L, W);
        const br = 0.75 + rnd() * 0.35;
        blade(g, pc, L, W, N, { len: 0.024, wid: 0.022, a: 0.5, b: 0.35, cup: 0.15, cols: [[br * 0.85, br * 0.85, br * 0.85], [br, br, br], [br * 0.95, br * 0.95, br * 0.95]], pt: 2, nu: 2, nv: 2 }, { ax: [0, 0, 0, 14], hd });
      }
    }
    heads.push(hc);
  }
  return { h: 0.95, r: 0.45, heads };
};

B.bocongan = (g, sp, rnd, vi) => {
  for (let k = 0; k < 9; k++) leafAt(g, [0, 0.005, 0], k * 0.7 + rnd(), 0.12, LEAF(0.13, 0.03, { a: 0.6, b: 0.9, serr: 1.2, teeth: 6, curl: -0.15, fold: 0.15, cols: [C('#3b5e25'), C('#4f7a2f'), C('#5f8a35')], nu: 6, nv: 3 }));
  const h = 0.2 + rnd() * 0.12, top = [0.02, h, 0];
  stem(g, [0, 0, 0], top, [0.02, 0, 0], 0.0022, 0.002, [C('#8a9a6a'), C('#a8b07a')], rnd, 4);
  if (vi === 2) {
    const L = [];
    for (let i = 0; i < 4; i++) L.push({ n: 16 + i * 4, len: 0.022 - i * 0.004, wid: 0.004, a: 0.3, b: 0.3, th: 5 + i * 20, thc: 80, cup: 0.1, cols: [C('#f2b705'), C('#ffd21f'), C('#ffe04d')], r0: 0.002, nu: 3, nv: 2 });
    head(g, top, [0, 1, 0], { layers: L, center: { t: 'none' } }, rnd);
    return { h: h + 0.03, r: 0.15, heads: [top], vang: true };
  }
  // quả cầu hạt: mỗi hạt là cuống mảnh + chùm lông trắng (kind 3, ẩn khi thổi)
  const hd0 = [top[0], top[1], top[2]];
  disk(g, top, [0, 1, 0], 0.005, 0.8, () => C('#8a7a4a'), { ax: [0, 0, 0, 10], hd: [hd0[0], hd0[1], hd0[2], 0] }, 2, 8);
  const n = 110;
  for (let i = 0; i < n; i++) {
    const yy = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - yy * yy), aa = i * 2.39996;
    const F = [Math.cos(aa) * rr, yy, Math.sin(aa) * rr];
    const o = { ax: [0, 0, 0, 13], hd: [hd0[0], hd0[1], hd0[2], i / n], pt: 0 };
    const p0 = madd(top, F, 0.004), p1 = madd(top, F, 0.03);
    tube(g, (t) => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, p0[2] + (p1[2] - p0[2]) * t], 1, () => 0.0003, () => C('#e8e6dc'), Object.assign({ seg: 3 }, o));
    const R0 = perp(F), T0 = cross(F, R0);
    for (let q = 0; q < 6; q++) { const an = q / 6 * TAU + i, Rq = add(sc(R0, Math.cos(an)), sc(T0, Math.sin(an))), tip = add(madd(p1, F, 0.003), sc(Rq, 0.0085)); const Wq = norm(cross(F, Rq)); g.grid(1, 1, (u, v, out) => { out.p = add(add(p1, sc(sub(tip, p1), u)), sc(Wq, (v - 0.5) * 0.0007)); out.c = mix(C('#d8d6cc'), C('#ffffff'), u); }, o); }
  }
  return { h: h + 0.04, r: 0.15, heads: [top], puff: true };
};

B.xauho = (g, sp, rnd) => {
  const heads = [];
  const nb = 4 + Math.floor(rnd() * 3);
  for (let s = 0; s < nb; s++) {
    const a = s / nb * TAU + rnd() * 0.5, Lb = 0.3 + rnd() * 0.15;
    const end = [Math.cos(a) * Lb, 0.1 + rnd() * 0.08, Math.sin(a) * Lb];
    const cv = stem(g, [0, 0, 0], end, [0, 0.06, 0], 0.0025, 0.0018, [C('#6b2a22'), C('#8a4a32')], rnd, 4);
    for (let k = 0; k < 5; k++) {
      const p = cv(0.2 + k * 0.19), yaw = a + (k % 2 ? 1 : -1) * 0.9 + rnd() * 0.3;
      // cuống lá + 4 chét bậc hai xoè như ngón tay, mỗi chét ~12 đôi lá nhỏ (kind 2: cụp lại khi chạm)
      const R = [Math.cos(yaw), 0, Math.sin(yaw)], pe = madd(madd(p, R, 0.05), [0, 1, 0], 0.035);
      tube(g, bez(p, madd(p, [0, 1, 0], 0.03), pe), 2, () => 0.0009, () => C('#7a4a32'), { seg: 3, pt: 3 });
      for (let q = 0; q < 4; q++) {
        const ya = yaw + (q - 1.5) * 0.3, dir = norm([Math.cos(ya), 0.12, Math.sin(ya)]);
        const W = norm(cross([0, 1, 0], dir)), N = norm(cross(dir, W));
        const pin = madd(pe, dir, 0.07);
        tube(g, (t) => madd(pe, dir, 0.07 * t), 1, () => 0.0006, () => C('#5a7a3a'), { seg: 3 });
        for (let i = 0; i < 11; i++) {
          const t = 0.1 + i * 0.082, b0 = madd(pe, dir, 0.07 * t);
          for (const sg of [-1, 1]) {
            const L = norm(add(sc(W, sg), sc(dir, 0.35)));
            const Nn = N, Wl = norm(cross(Nn, L));
            blade(g, b0, L, Wl, Nn, { len: 0.012, wid: 0.0048, a: 0.5, b: 0.5, cols: [C('#3d6a2a'), C('#4f7f34'), C('#5f8f3a')], pt: 1, nu: 2, nv: 2 }, { pv: [b0[0], b0[1], b0[2], sg * 1.35], ax: [dir[0], dir[1], dir[2], 2] });
          }
        }
        void pin;
      }
    }
    if (rnd() < 0.8) {
      const hp = madd(end, [0, 1, 0], 0.03);
      tube(g, bez(end, madd(end, [0, 1, 0], 0.015), hp), 2, () => 0.0008, () => C('#6a5a3a'), { seg: 3 });
      const hd = [hp[0], hp[1], hp[2], 0];
      for (let i = 0; i < 70; i++) {
        const yy = 1 - 2 * (i + 0.5) / 70, rr = Math.sqrt(1 - yy * yy), aa = i * 2.39996, F = [Math.cos(aa) * rr, yy, Math.sin(aa) * rr];
        const tip = madd(hp, F, 0.0085);
        tube(g, (t) => madd(hp, F, 0.0085 * t), 1, () => 0.00035, () => C('#e87aa8'), { seg: 3, ax: [0, 0, 0, 10], hd });
        g.bump(tip, F, 0.0008, 0.001, C('#f5d0e0'), { ax: [0, 0, 0, 10], hd });
      }
      heads.push(hp);
    }
  }
  return { h: 0.22, r: 0.32, heads };
};

B.lan = (g, sp, rnd, vi) => {
  const pal = [['#f6f2f8', '#ffffff', '#fbf7fd'], ['#c2367e', '#d9529a', '#e97cb6'], ['#f4d3e6', '#f7e1ee', '#fbeff6']][vi % 3].map(C);
  // chậu gốm men lam
  tube(g, (t) => [0, t * 0.2, 0], 4, (t) => 0.085 + t * 0.035, (t, a) => { const band = Math.abs(t - 0.55) < 0.12 || (t > 0.2 && t < 0.9 && Math.sin(a * TAU * 8 + t * 9) > 0.75); return band ? C('#2a4a8a') : mix(C('#d8dcd6'), C('#eef0ea'), t); }, { seg: 20, pt: 0 });
  disk(g, [0, 0.195, 0], [0, 1, 0], 0.112, 0, () => C('#5a4030'), {}, 1, 16);
  for (let k = 0; k < 4; k++) leafAt(g, [0, 0.2, 0], k * 1.7 + rnd(), 0.35, LEAF(0.2, 0.075, { a: 0.4, b: 0.5, fold: 0.15, curl: -0.6, cols: [C('#2c4a22'), C('#3d6030'), C('#4f7038')], edge: 0.05, pt: 1 }));
  const s0 = [0, 0.2, 0], s1 = [0.05, 0.6, 0.02], s2 = [0.28, 0.58, 0.05], s3 = [0.36, 0.42, 0.06];
  const cv = bez3(s0, s1, s2, s3);
  tube(g, cv, 10, () => 0.0028, () => C('#4a5a2a'), { seg: 4, pt: 3 });
  const heads = [];
  for (let i = 0; i < 7; i++) {
    const t = 0.55 + i * 0.065, p = cv(t), p2 = cv(t + 0.01), dir = norm(sub(p2, p));
    const F = norm(add([0.2, -0.05, 0.98], sc(dir, 0.15)));
    const hp = madd(madd(p, [0, -1, 0], 0.025), F, 0.01);
    tube(g, bez(p, madd(p, [0, -1, 0], 0.01), hp), 2, () => 0.0012, () => C('#6a7a3a'), { seg: 3 });
    const sz = 1 - i * 0.05;
    if (i >= 6) { sphere(g, hp, 0.012, pal[1], { ax: [0, 0, 0, 10], hd: [hp[0], hp[1], hp[2], 0] }, 4, 6, 1.3); continue; }
    const R0 = [0, 1, 0], T0 = norm(cross(F, R0));
    const pet = (ang, ln, wd, a, b, cols, cup) => {
      const R = norm(add(sc(R0, Math.cos(ang)), sc(T0, Math.sin(ang))));
      const L = norm(add(R, sc(F, 0.18))), W = norm(cross(F, R)), N = cross(L, W);
      blade(g, hp, L, W, N, { len: ln * sz, wid: wd * sz, a, b, cup, curl: -0.25, cols, pt: 2, nu: 5, nv: 4 }, { pv: [hp[0], hp[1], hp[2], 0.9], ax: [W[0], W[1], W[2], 11], hd: [hp[0], hp[1], hp[2], 0] });
    };
    pet(0, 0.042, 0.024, 0.6, 0.6, pal, 0.1);                  // lá đài trên
    pet(Math.PI * 0.82, 0.04, 0.022, 0.6, 0.6, pal, 0.1);      // hai lá đài dưới
    pet(-Math.PI * 0.82, 0.04, 0.022, 0.6, 0.6, pal, 0.1);
    pet(Math.PI * 0.45, 0.045, 0.05, 0.35, 0.45, pal, 0.05);   // hai cánh tròn to
    pet(-Math.PI * 0.45, 0.045, 0.05, 0.35, 0.45, pal, 0.05);
    pet(Math.PI, 0.026, 0.02, 0.5, 0.5, [C('#d9a21c'), C('#c2367e'), C('#9a1f5e')], 0.6); // môi
    heads.push(hp);
  }
  return { h: 0.65, r: 0.3, heads, pot: true };
};

B.daquy = (g, sp, rnd) => {
  const heads = [], ns = 4 + Math.floor(rnd() * 3);
  for (let s = 0; s < ns; s++) {
    const a = s / ns * TAU + rnd(), h = 1.2 + rnd() * 0.6, lean = 0.2 + rnd() * 0.25, top = [Math.cos(a) * lean, h, Math.sin(a) * lean];
    const cv = stem(g, [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05], top, [0, 0, 0], 0.009, 0.004, [C('#5a5a2a'), C('#5f8030')], rnd, 5);
    for (let k = 0; k < 6; k++) {
      const p = cv(0.25 + k * 0.12), yaw = a + k * 2.4;
      // lá xẻ 3-5 thuỳ
      for (let q = -1; q <= 1; q++) leafAt(g, p, yaw + q * 0.55, 0.15 - Math.abs(q) * 0.1, LEAF(0.13 - Math.abs(q) * 0.035, 0.05, { a: 0.4, b: 0.9, serr: 0.4, teeth: 10, curl: -0.6, cols: [C('#2f5420'), C('#3f6b2a'), C('#4f7a30')] }));
    }
    for (let b = 0; b < 2; b++) {
      const hp = b ? top : madd(cv(0.82), [Math.cos(a + 1.5), 0.6, Math.sin(a + 1.5)], 0.12);
      if (b === 0) tube(g, bez(cv(0.82), madd(cv(0.82), [0, 1, 0], 0.05), hp), 3, () => 0.003, () => C('#5f8030'), { seg: 4 });
      const F = norm([Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5]);
      head(g, hp, F, { layers: [{ n: 13, len: 0.05, wid: 0.018, a: 0.5, b: 0.5, th: 0, thc: 70, cup: 0.15, curl: -0.25, ruf: 0.2, cols: [C('#f2a900'), C('#fcc419'), C('#ffd43b')], r0: 0.012, nu: 5, nv: 3, edge: 0.1 }], center: { t: 'disk', r: 0.014, dome: 0.7, cols: [C('#b07a10'), C('#e0a020')] } }, rnd);
      heads.push(hp);
    }
  }
  return { h: 1.8, r: 0.55, heads };
};

B.muoigio = (g, sp, rnd, vi) => {
  const pal = [['#b0105a', '#e0257a', '#f04593'], ['#e0550a', '#ff7b1c', '#ff9a3c'], ['#e8b000', '#ffd21f', '#ffe56a']][vi % 3].map(C);
  const heads = [];
  for (let s = 0; s < 14; s++) {
    const a = s / 14 * TAU + rnd(), Lb = 0.12 + rnd() * 0.14, end = [Math.cos(a) * Lb, 0.06 + rnd() * 0.05, Math.sin(a) * Lb];
    const cv = stem(g, [0, 0, 0], end, [0, 0.03, 0], 0.003, 0.0025, [C('#8a3a3a'), C('#9a5a3a')], rnd, 4);
    // lá mọng hình trụ
    for (let k = 0; k < 14; k++) { const p = cv(0.1 + k * 0.064), d = norm([rnd() - 0.5, 0.5, rnd() - 0.5]); tube(g, (t) => madd(p, d, t * 0.03), 2, (t) => 0.0032 * (1 - t * 0.55), () => mix(C('#3f7a30'), C('#6a9a3a'), rnd()), { seg: 4, pt: 0 }); }
    if (s % 3 !== 1) {
      const hp = madd(end, [0, 1, 0], 0.005);
      head(g, hp, [0, 1, 0], { layers: [{ n: 5, len: 0.022, wid: 0.02, a: 0.6, b: 0.3, th: 8, thc: 80, cup: 0.3, ruf: 0.3, cols: pal, r0: 0.002, nu: 4, nv: 4 }], center: { t: 'stamen', r: 0.004, len: 0.005, n: 12, ri: 0.3, spread: 0.6, cols: [C('#ffd84a'), C('#ffe680')], ar: 0.0009 } }, rnd);
      heads.push(hp);
    }
  }
  return { h: 0.12, r: 0.24, heads };
};

B.quynh = (g, sp, rnd) => {
  // chậu đất nung to, cành dẹt như lá rủ xuống
  tube(g, (t) => [0, t * 0.32, 0], 4, (t) => 0.14 + t * 0.05, (t, a) => mix(C('#9a4a2a'), C('#b8653a'), t + 0.1 * Math.sin(a * TAU * 8)), { seg: 16, pt: 0 });
  disk(g, [0, 0.31, 0], [0, 1, 0], 0.185, 0, () => C('#4a3020'), {}, 1, 16);
  for (let k = 0; k < 9; k++) {
    const yaw = k / 9 * TAU + rnd() * 0.4, el = 0.9 - rnd() * 0.6;
    leafAt(g, [0, 0.3, 0], yaw, el, { len: 0.5 + rnd() * 0.3, wid: 0.075, a: 0.35, b: 0.5, serr: 0.6, teeth: 12, curl: -1.6 - rnd() * 0.6, fold: 0.05, cols: [C('#3f6b2a'), C('#4f7f30'), C('#5f8f36')], pt: 1, nu: 9, nv: 3 });
  }
  const heads = [];
  for (let s = 0; s < 2; s++) {
    const yaw = s * 2.6 + 0.6, R = [Math.cos(yaw), 0, Math.sin(yaw)];
    const b0 = madd([0, 0.33, 0], R, 0.12), tipT = add(madd(b0, R, 0.18), [0, -0.05, 0]), hp = add(madd(b0, R, 0.26), [0, 0.12, 0]);
    tube(g, bez3(b0, tipT, add(tipT, [0, 0.05, 0]), hp), 6, (t) => 0.006 - t * 0.002, (t) => mix(C('#7a2a3a'), C('#c27a7a'), t), { seg: 5, pt: 3 });
    const F = norm(add(R, [0, 0.5, 0]));
    head(g, hp, F, { layers: [
      { n: 14, len: 0.09, wid: 0.012, a: 0.4, b: 0.8, th: -10, thc: 75, curl: -0.4, cols: [C('#a8505a'), C('#d8a080'), C('#e8c8a0')], r0: 0.01, nu: 5, nv: 2 },
      { n: 12, len: 0.085, wid: 0.032, a: 0.5, b: 0.45, th: 22, thc: 84, cup: 0.3, curl: -0.1, cols: [C('#f0f0e6'), C('#ffffff'), C('#fdfdf8')], r0: 0.008, nu: 5, nv: 3 },
      { n: 10, len: 0.07, wid: 0.03, a: 0.5, b: 0.45, th: 45, thc: 86, cup: 0.35, cols: [C('#f0f0e6'), C('#ffffff'), C('#fdfdf8')], r0: 0.006, nu: 5, nv: 3 }
    ], center: { t: 'stamen', r: 0.012, len: 0.045, n: 40, ri: 0.3, spread: 0.2, fr: 0.0005, ar: 0.0012, cols: [C('#f4f0d8'), C('#f2e08a')] } }, rnd);
    heads.push(hp);
  }
  return { h: 0.7, r: 0.5, heads, pot: true };
};

B.loaken = (g, sp, rnd) => {
  const heads = [], h = 0.75 + rnd() * 0.25, top = [0.02, h, 0];
  const cv = stem(g, [0, 0, 0], top, [0.02, 0, 0], 0.006, 0.005, [C('#4a6b2a'), C('#5f8030')], rnd, 5);
  for (let k = 0; k < 18; k++) leafAt(g, cv(0.05 + k * 0.045), k * 2.4, 0.5, LEAF(0.12, 0.016, { a: 0.4, b: 0.8, curl: -0.4, fold: 0.2, nu: 4, nv: 2 }));
  const n = 2 + Math.floor(rnd() * 2);
  for (let s = 0; s < n; s++) {
    const yaw = s / n * TAU + rnd(), R = [Math.cos(yaw), 0, Math.sin(yaw)];
    const hp = add(madd(top, R, 0.06), [0, 0.02 - s * 0.03, 0]);
    tube(g, bez(cv(0.95), madd(cv(0.95), [0, 1, 0], 0.05), hp), 3, () => 0.003, () => C('#5f8030'), { seg: 4 });
    const F = norm(add(R, [0, 0.05, 0]));
    head(g, hp, F, { layers: [
      { n: 3, len: 0.15, wid: 0.06, a: 1.1, b: 0.45, th: 72, thc: 86, cup: 0.35, curl: -0.35, tip: 0.5, cols: [C('#a8c07a'), C('#f4f6ec'), C('#ffffff')], r0: 0.003, nu: 7, nv: 4 },
      { n: 3, len: 0.15, wid: 0.065, a: 1.1, b: 0.45, th: 74, thc: 87, cup: 0.35, curl: -0.3, tip: 0.5, cols: [C('#b0c888'), C('#f6f8f0'), C('#ffffff')], r0: 0.002, nu: 7, nv: 4 }
    ], center: { t: 'stamen', r: 0.006, len: 0.11, n: 6, ri: 0.2, spread: 0.12, fr: 0.0008, ar: 0.0035, cols: [C('#d8e0a0'), C('#e0a020')] } }, rnd);
    heads.push(hp);
  }
  return { h: h + 0.1, r: 0.2, heads };
};

B.thuocduoc = (g, sp, rnd, vi) => {
  const pal = [['#7a0a1a', '#c0182a', '#d8303a'], ['#d84a2a', '#f07a4a', '#ffb080'], ['#5a1a6a', '#8a3aa0', '#b070c8']][vi % 3].map(C);
  const heads = [], ns = 3 + Math.floor(rnd() * 2);
  for (let s = 0; s < ns; s++) {
    const a = s / ns * TAU + rnd(), h = 0.7 + rnd() * 0.3, lean = 0.12, top = [Math.cos(a) * lean, h, Math.sin(a) * lean];
    const cv = stem(g, [0, 0, 0], top, [0, 0, 0], 0.007, 0.005, [C('#4a5a2a'), C('#5a7a30')], rnd, 5);
    for (let k = 0; k < 3; k++) pinnate(g, cv(0.25 + k * 0.2), a + k * 2.1, 0.3, LEAF(0.07, 0.04, { rach: 0.1, serr: 0.4, cols: [C('#22401a'), C('#2f5a22'), C('#3f6b2a')] }), rnd, 2);
    const F = norm([Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4]);
    const L = [];
    for (let i = 0; i < 6; i++) L.push({ n: 8 + i * 2, len: 0.06 - i * 0.008, wid: 0.024 - i * 0.002, a: 0.6, b: 0.6, th: 2 + i * 14, thc: 80, cup: 0.7, curl: -0.1 + i * 0.05, cols: pal.map((c) => mul(c, 0.8 + i * 0.05)), r0: 0.004, h0: i * 0.002, nu: 5, nv: 4, jit: 0.1 });
    head(g, top, F, { layers: L, center: { t: 'disk', r: 0.008, dome: 0.5, cols: [C('#c08a10'), C('#f2c43a')] } }, rnd);
    heads.push(top);
  }
  return { h: 1.05, r: 0.35, heads };
};

B.duongxi = (g, sp, rnd) => {
  const n = 12 + Math.floor(rnd() * 5);
  for (let s = 0; s < n; s++) {
    const yaw = s / n * TAU + rnd() * 0.4, R = [Math.cos(yaw), 0, Math.sin(yaw)], Ln = 0.5 + rnd() * 0.25;
    const p0 = [0, 0.02, 0], p1 = add(madd(p0, R, Ln * 0.25), [0, Ln * 0.6, 0]), p2 = add(madd(p0, R, Ln * 0.85), [0, Ln * 0.25, 0]);
    const cv = bez(p0, p1, p2);
    tube(g, cv, 6, (t) => 0.0025 * (1 - t * 0.7), () => C('#4a6a2a'), { seg: 3, pt: 3 });
    const W = norm(cross([0, 1, 0], R));
    for (let i = 1; i < 24; i++) {
      const t = i / 24, p = cv(t), dL = norm(sub(cv(Math.min(1, t + 0.02)), p));
      const pl = 0.07 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 0.012;
      for (const sg of [-1, 1]) {
        const sd = norm(add(sc(W, sg), sc(dL, 0.35)));
        let N = norm(cross(sd, dL)); if (N[1] < 0) N = sc(N, -1);
        blade(g, p, sd, norm(cross(N, sd)), N, { len: pl, wid: 0.012, a: 0.3, b: 0.8, serr: 0.5, teeth: 8, curl: -0.3, cols: [C('#2f5a20'), C('#3f7a2a'), C('#5a9a35')], pt: 1, nu: 3, nv: 2 });
      }
    }
  }
  // ngọn non cuộn tròn ở giữa
  for (let k = 0; k < 3; k++) { const a = k * 2.1; const c = [Math.cos(a) * 0.03, 0.12 + k * 0.03, Math.sin(a) * 0.03]; tube(g, (t) => { const an = t * 5; return [c[0] + Math.cos(an) * 0.012 * (1 - t * 0.7), c[1] + Math.sin(an) * 0.012 * (1 - t * 0.7), c[2]]; }, 10, () => 0.0028, () => C('#6a9a3a'), { seg: 4 }); tube(g, (t) => [c[0] * t, t * c[1], c[2] * t], 2, () => 0.0025, () => C('#5a8a32'), { seg: 4 }); }
  return { h: 0.55, r: 0.55, heads: [] };
};

B.colau = (g, sp, rnd) => {
  const heads = [], n = 30;
  for (let s = 0; s < n; s++) {
    const yaw = rnd() * TAU, R = [Math.cos(yaw), 0, Math.sin(yaw)], Ln = 0.8 + rnd() * 0.6;
    const p0 = [Math.cos(yaw) * 0.05 * rnd(), 0, Math.sin(yaw) * 0.05 * rnd()];
    leafAt(g, p0, yaw, 1.1 + rnd() * 0.3, { len: Ln, wid: 0.014, a: 0.2, b: 1, fold: 0.3, curl: -1.6 - rnd(), cols: [C('#5a6a3a'), C('#7a8a4a'), C('#a8a870')], pt: 1, nu: 8, nv: 2 });
  }
  for (let s = 0; s < 8; s++) {
    const yaw = rnd() * TAU, h = 1.5 + rnd() * 0.5, lean = 0.1 + rnd() * 0.2, top = [Math.cos(yaw) * lean, h, Math.sin(yaw) * lean];
    const cv = stem(g, [0, 0, 0], top, [0, 0, 0], 0.0035, 0.002, [C('#7a7a4a'), C('#a8a070')], rnd, 4);
    // bông lau: chùm sợi bạc rủ về một phía
    const hd = [top[0], top[1], top[2], 0], dr = norm([Math.cos(yaw + 0.6), -0.4, Math.sin(yaw + 0.6)]);
    for (let i = 0; i < 26; i++) {
      const t = i / 26, p = madd(top, [0, 1, 0], -t * 0.25), d = norm(add(dr, [(rnd() - 0.5) * 0.8, 0.5 + rnd() * 0.5, (rnd() - 0.5) * 0.8]));
      const Wq = perp(d);
      blade(g, p, d, Wq, cross(d, Wq), { len: 0.09 + rnd() * 0.06, wid: 0.016, a: 0.3, b: 0.8, curl: -0.6, cols: [C('#c8bfae'), C('#e8e2d4'), C('#f6f2ea')], pt: 2, nu: 3, nv: 2 }, { ax: [0, 0, 0, 10], hd });
    }
    void cv; heads.push(top);
  }
  return { h: 2.0, r: 0.4, heads };
};

// ---------- cây gỗ: thân cành gộp + vị trí chùm lá (vẽ bằng thẻ lá có ảnh) ----------
export function treeGeo(kind, rnd) {
  const g = new Geo(), cards = [];
  const cfg = {
    dao: { h: 2.2, r0: 0.11, dep: 4, spread: 0.75, bark: ['#3a2a24', '#5a3f34'], up: 0.35, card: 0.55, nc: 5 },
    mai: { h: 1.6, r0: 0.09, dep: 4, spread: 0.85, bark: ['#4a4038', '#6a5c4e'], up: 0.3, card: 0.5, nc: 5 },
    phong: { h: 2.6, r0: 0.12, dep: 4, spread: 0.6, bark: ['#4a3a30', '#6a5444'], up: 0.5, card: 0.8, nc: 6 },
    xa: { h: 3.2, r0: 0.22, dep: 4, spread: 0.6, bark: ['#3a3028', '#5a4a3a'], up: 0.5, card: 1.9, nc: 7 }
  }[kind];
  const bark = cfg.bark.map(C);
  function br(p, d, L, r, dep) {
    const end = madd(p, d, L), mid = add(madd(p, d, L * 0.5), [(rnd() - 0.5) * L * 0.15, 0, (rnd() - 0.5) * L * 0.15]);
    tube(g, bez(p, mid, end), dep > 2 ? 5 : 3, (t) => r * (1 - t * 0.35), (t, a) => mix(bark[0], bark[1], 0.35 + 0.3 * Math.sin(a * TAU * 3 + t * 9)), { seg: dep > 2 ? 7 : 4, pt: 3 });
    if (dep === 0) { for (let k = 0; k < cfg.nc; k++) cards.push(add(end, [(rnd() - 0.5) * L * 0.9, (rnd() - 0.2) * L * 0.6, (rnd() - 0.5) * L * 0.9])); return; }
    const nb = dep > 2 ? 3 : 2 + (rnd() < 0.5 ? 1 : 0);
    for (let k = 0; k < nb; k++) {
      const yaw = rnd() * TAU, R = [Math.cos(yaw), 0, Math.sin(yaw)];
      const nd = norm(add(add(sc(d, 1 - cfg.spread * 0.6), sc(R, cfg.spread)), [0, cfg.up, 0]));
      br(madd(p, d, L * (0.7 + rnd() * 0.3)), nd, L * (0.62 + rnd() * 0.15), r * 0.62, dep - 1);
    }
  }
  br([0, -0.1, 0], norm([(rnd() - 0.5) * 0.2, 1, (rnd() - 0.5) * 0.2]), cfg.h, cfg.r0, cfg.dep);
  // rễ nổi ở gốc
  for (let k = 0; k < 5; k++) { const yaw = k / 5 * TAU + rnd(); tube(g, bez([0, 0.25, 0], [Math.cos(yaw) * 0.2, 0.05, Math.sin(yaw) * 0.2], [Math.cos(yaw) * 0.45, -0.05, Math.sin(yaw) * 0.45]), 4, (t) => cfg.r0 * 0.6 * (1 - t * 0.8), () => bark[0], { seg: 5, pt: 3 }); }
  return { geo: g.build(), cards, card: cfg.card };
}
export function bambooGeo(rnd) {
  const g = new Geo(), cards = [];
  for (let s = 0; s < 14; s++) {
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.8, h = 5 + rnd() * 3, lean = 0.4 + rnd() * 0.8;
    const p0 = [Math.cos(a) * d, -0.1, Math.sin(a) * d], la = a + (rnd() - 0.5);
    const p2 = [p0[0] + Math.cos(la) * lean, h, p0[2] + Math.sin(la) * lean];
    const cv = bez(p0, [p0[0], h * 0.5, p0[2]], p2), r = 0.035 + rnd() * 0.02, tone = rnd();
    tube(g, cv, 24, (t) => r * (1 - t * 0.45) * (Math.abs(((t * 12) % 1) - 0.0) < 0.04 ? 1.12 : 1), (t) => { const node = ((t * 12) % 1) < 0.05; return node ? C('#8a9a4a') : mix(C(tone < 0.3 ? '#9aa83a' : '#4f7a2a'), C('#6a8a30'), t * 0.5); }, { seg: 7, pt: 3 });
    for (let k = 0; k < 9; k++) { const t = 0.45 + k * 0.06, p = cv(t); const yaw = rnd() * TAU; const R = [Math.cos(yaw), 0.3, Math.sin(yaw)]; const e = madd(p, norm(R), 0.6 + rnd() * 0.4); tube(g, bez(p, madd(p, norm(R), 0.3), e), 2, () => 0.006, () => C('#6a8a30'), { seg: 3, pt: 3 }); cards.push(e); cards.push(add(e, [(rnd() - 0.5) * 0.5, -0.2, (rnd() - 0.5) * 0.5])); }
  }
  return { geo: g.build(), cards, card: 0.9 };
}

export function buildSpecies(id, variant, seed) {
  const g = new Geo(), rnd = rng(seed * 7919 + variant * 104729 + 17);
  const meta = B[id](g, id, rnd, variant);
  meta.geo = g.build();
  return meta;
}
export const SPECIES_BUILDERS = Object.keys(B);

// ---------- ảnh thẻ lá/hoa cho cây gỗ (vẽ canvas một lần) ----------
function cv2d(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function flower5(x, y, r, petal, petal2, center, rot) {
  return (c) => {
    c.save(); c.translate(x, y); c.rotate(rot);
    for (let k = 0; k < 5; k++) {
      c.rotate(TAU / 5);
      const gr = c.createRadialGradient(0, -r * 0.2, r * 0.05, 0, -r * 0.55, r * 0.7);
      gr.addColorStop(0, petal2); gr.addColorStop(1, petal);
      c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(r * 0.55, -r * 0.25, r * 0.5, -r * 1.05, 0, -r * 0.95);
      c.bezierCurveTo(-r * 0.5, -r * 1.05, -r * 0.55, -r * 0.25, 0, 0); c.fill();
    }
    c.fillStyle = center; c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fill();
    c.strokeStyle = center; c.lineWidth = Math.max(1, r * 0.05);
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45); c.stroke(); }
    c.restore();
  };
}
function leafPath(c, L, W) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(W, -L * 0.25, W * 0.8, -L * 0.8, 0, -L); c.bezierCurveTo(-W * 0.8, -L * 0.8, -W, -L * 0.25, 0, 0); }
export function cardTexture(kind) {
  const S = 512, [cv, c] = cv2d(S, S), r = rng({ dao: 3, mai: 5, phong: 7, tre: 11, xa: 13, la: 17, rung: 19 }[kind]);
  c.clearRect(0, 0, S, S);
  const twig = (x0, y0, x1, y1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * 60, (y0 + y1) / 2, x1, y1); c.stroke(); };
  if (kind === 'dao' || kind === 'mai') {
    const dark = kind === 'dao' ? '#3a2420' : '#4a3a2a';
    for (let k = 0; k < 6; k++) twig(256, 500, 60 + r() * 400, 40 + r() * 300, 7 - k * 0.6, dark);
    const n = 26;
    for (let k = 0; k < n; k++) {
      const x = 60 + r() * 392, y = 50 + r() * 380, rr = 22 + r() * 18;
      if (kind === 'mai' && r() < 0.25) { c.save(); c.translate(x, y); c.rotate(r() * TAU); c.fillStyle = r() < 0.5 ? '#9aa83a' : '#b8743a'; leafPath(c, rr * 1.6, rr * 0.5); c.fill(); c.restore(); continue; }
      const f = kind === 'dao' ? flower5(x, y, rr, r() < 0.5 ? '#f27aa0' : '#f590b0', '#fde4ec', '#b0204a', r() * TAU) : flower5(x, y, rr, '#f6b800', '#ffe36a', '#d8691a', r() * TAU);
      f(c);
    }
  } else if (kind === 'phong') {
    for (let k = 0; k < 5; k++) twig(256, 500, 60 + r() * 400, 60 + r() * 300, 5, '#5a2a20');
    for (let k = 0; k < 14; k++) {
      const x = 70 + r() * 372, y = 60 + r() * 360, s = 38 + r() * 22, hue = r();
      c.save(); c.translate(x, y); c.rotate(r() * TAU);
      const col = hue < 0.6 ? ['#a8121a', '#d42a1a'] : hue < 0.85 ? ['#d8501a', '#f2801a'] : ['#c8901a', '#f2b81a'];
      const gr = c.createRadialGradient(0, 0, 2, 0, 0, s); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
      c.fillStyle = gr;
      for (let q = 0; q < 7; q++) { c.save(); c.rotate((q - 3) * 0.45); leafPath(c, s * (1 - Math.abs(q - 3) * 0.13), s * 0.28); c.fill(); c.restore(); }
      c.strokeStyle = 'rgba(80,10,10,.45)'; c.lineWidth = 1.2;
      for (let q = 0; q < 7; q++) { const a = (q - 3) * 0.45 - Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.8); c.stroke(); }
      c.restore();
    }
  } else if (kind === 'rung') {
    // tán cây xa: các khối tán chồng nhau, mép lởm chởm lá
    c.fillStyle = '#2a2016'; for (let k = 0; k < 3; k++) c.fillRect(150 + k * 90 + r() * 30, 360, 10, 150);
    const blobs = [];
    for (let k = 0; k < 9; k++) blobs.push([110 + r() * 290, 120 + r() * 230, 70 + r() * 70]);
    blobs.forEach(([x, y, rr]) => { const gr = c.createRadialGradient(x - rr * 0.3, y - rr * 0.4, rr * 0.1, x, y, rr); gr.addColorStop(0, '#5a7f36'); gr.addColorStop(0.6, '#34532a'); gr.addColorStop(1, '#22381c'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); });
    for (let k = 0; k < 900; k++) { const b = blobs[Math.floor(r() * blobs.length)], a = r() * TAU, d = Math.sqrt(r()) * b[2] * 1.05, x = b[0] + Math.cos(a) * d, y = b[1] + Math.sin(a) * d; c.save(); c.translate(x, y); c.rotate(r() * TAU); const up = (b[1] - y) / b[2]; const v = 0.35 + up * 0.35 + r() * 0.3; c.fillStyle = 'rgb(' + ((40 + v * 70) | 0) + ',' + ((70 + v * 90) | 0) + ',' + ((30 + v * 40) | 0) + ')'; leafPath(c, 14 + r() * 8, 6 + r() * 3); c.fill(); c.restore(); }
  } else {
    const cols = kind === 'tre' ? ['#3f6b2a', '#5a8a35', '#7aa040', '#2f5a20'] : ['#2f5a24', '#3f6b2a', '#4f7f30', '#5f8a3a', '#28481c'];
    if (kind !== 'tre') for (let k = 0; k < 5; k++) twig(256, 500, 80 + r() * 350, 80 + r() * 300, 4, '#3a3020');
    const n = kind === 'tre' ? 34 : 170;
    for (let k = 0; k < n; k++) {
      const x = 50 + r() * 412, y = 40 + r() * 400;
      c.save(); c.translate(x, y); c.rotate(kind === 'tre' ? Math.PI + (r() - 0.5) * 1.6 : r() * TAU);
      const Lq = kind === 'tre' ? 110 + r() * 60 : 42 + r() * 24, Wq = kind === 'tre' ? 9 + r() * 4 : 17 + r() * 7;
      const col = cols[Math.floor(r() * cols.length)];
      const gr = c.createLinearGradient(-Wq, 0, Wq, 0); gr.addColorStop(0, col); gr.addColorStop(0.5, '#86b050'); gr.addColorStop(0.52, col); gr.addColorStop(1, col);
      c.fillStyle = kind === 'tre' ? col : gr; leafPath(c, Lq, Wq); c.fill();
      c.strokeStyle = 'rgba(200,230,150,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -Lq * 0.95); c.stroke();
      c.restore();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
// Ảnh cánh hoa/lá rơi và cánh bướm (atlas 4 ô)
export function atlasTexture(kind) {
  const S = 256, [cv, c] = cv2d(S * 4, S);
  if (kind === 'roi') {
    const cells = [['#f6a0bc', '#fde4ec'], ['#f6c000', '#ffe680'], ['#c8201a', '#f05a1a'], ['#fbfbf4', '#ffffff']];
    cells.forEach((cc, i) => {
      c.save(); c.translate(i * S + S / 2, S / 2);
      const gr = c.createRadialGradient(0, 40, 10, 0, 0, 110); gr.addColorStop(0, cc[1]); gr.addColorStop(1, cc[0]); c.fillStyle = gr;
      if (i === 2) { for (let q = 0; q < 5; q++) { c.save(); c.rotate((q - 2) * 0.55); c.translate(0, 70); leafPath(c, 150 - Math.abs(q - 2) * 25, 30); c.fill(); c.restore(); } }
      else { c.translate(0, 90); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(80, -30, 70, -170, 0, -175); c.bezierCurveTo(-70, -170, -80, -30, 0, 0); c.fill(); }
      c.restore();
    });
  } else {
    // cánh bướm: [màu nền, màu viền, đốm]
    const bf = [['#f08a1a', '#1a1208', '#ffffff'], ['#2a7af0', '#0a1430', '#a8e0ff'], ['#f6e04a', '#3a2a10', '#ffffff'], ['#f4f2ea', '#4a4a4a', '#d8d0a0']];
    bf.forEach((b, i) => {
      c.save(); c.translate(i * S + 8, S / 2);
      const wing = (sx, sy, rx, ry, rot) => { c.save(); c.translate(sx, sy); c.rotate(rot); c.beginPath(); c.ellipse(rx * 0.95, 0, rx, ry, 0, 0, TAU); c.fill(); c.restore(); };
      c.fillStyle = b[1]; wing(0, -6, 118, 70, -0.55); wing(0, 8, 92, 56, 0.6);
      c.fillStyle = b[0]; wing(4, -6, 104, 58, -0.55); wing(4, 8, 80, 46, 0.6);
      c.strokeStyle = b[1]; c.lineWidth = 3;
      for (let q = 0; q < 5; q++) { c.beginPath(); c.moveTo(6, 0); c.lineTo(Math.cos(-1.1 + q * 0.42) * 200, Math.sin(-1.1 + q * 0.42) * 120); c.stroke(); }
      c.fillStyle = b[2]; for (let q = 0; q < 7; q++) { c.beginPath(); c.arc(150 + Math.cos(q) * 40, -80 + q * 12, 5, 0, TAU); c.fill(); }
      c.restore();
    });
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
