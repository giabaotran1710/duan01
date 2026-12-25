// Vườn an nhiên - cây gỗ: thân cành tạc bằng ống, tán lá ghép từ nhiều "đám" thẻ lá có ảnh vẽ sẵn.
// Mỗi loài dựng vài dáng mẫu rồi dùng lại cho cả rừng (InstancedMesh). Pháp tuyến của thẻ lá hướng theo hình đám
// chứ không theo mặt thẻ, nên tán bắt sáng như một khối tròn thay vì từng tờ giấy.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { Geo, HM, C, tube, blade, leafPath } from './van-hinh.js?v=20261226c';
import { rng, TAU, clamp, lerp, sm } from './van-dat.js?v=20261226c';
const { mix, mul, add, sub, sc, madd, cross, norm, bez, bez3, leafAt } = HM;
const UP = [0, 1, 0];

// ---------- dáng cây ----------
// H: cao tới đỉnh tán, hf: chỗ chia cành, cy/rx/ry: tâm và bán kính tán, np: số đám lá, pr: bán kính đám, nc: thẻ mỗi đám, card: cỡ thẻ
const DANG = {
  soi: { hf: 2.7, cy: 5.3, rx: 3.0, ry: 2.3, np: 17, pr: 1.25, nc: 17, card: 1.25, r0: 0.34, bark: ['#4a4034', '#75685a'], anh: 'soi' },
  bachduong: { hf: 2.6, cy: 5.6, rx: 1.35, ry: 2.9, np: 14, pr: 0.8, nc: 14, card: 0.95, r0: 0.125, bark: ['#cfcabd', '#f2efe6'], pt: 5, anh: 'bachduong', ru: 0.5 },
  bachqua: { hf: 2.3, cy: 4.9, rx: 1.75, ry: 2.9, np: 16, pr: 0.92, nc: 16, card: 1.0, r0: 0.2, bark: ['#5a5044', '#857868'], anh: 'bachqua' },
  phong: { hf: 1.3, cy: 2.95, rx: 1.75, ry: 1.0, np: 13, pr: 0.78, nc: 15, card: 0.82, r0: 0.12, bark: ['#4a3a30', '#6a5444'], anh: 'phong', det: 0.55 },
  dao: { hf: 0.85, cy: 2.3, rx: 1.35, ry: 0.92, np: 13, pr: 0.6, nc: 12, card: 0.62, r0: 0.1, bark: ['#3a2a24', '#5a3f34'], anh: 'dao' },
  mai: { hf: 0.6, cy: 1.9, rx: 1.2, ry: 0.85, np: 12, pr: 0.55, nc: 11, card: 0.56, r0: 0.085, bark: ['#4a4038', '#6a5c4e'], anh: 'mai' },
  anhdao: { hf: 1.8, cy: 4.0, rx: 2.7, ry: 1.55, np: 19, pr: 1.02, nc: 16, card: 0.98, r0: 0.19, bark: ['#3f2c28', '#6a4a42'], anh: 'anhdao' },
  phuongtim: { hf: 2.5, cy: 5.3, rx: 2.9, ry: 1.75, np: 16, pr: 1.1, nc: 14, card: 1.1, r0: 0.23, bark: ['#4f463c', '#7a6c5c'], anh: 'phuongtim' }
};
export const LOAI_CAY = ['soi', 'bachduong', 'bachqua', 'phong', 'dao', 'mai', 'anhdao', 'phuongtim', 'thong', 'lieu', 'tre', 'co', 'tudang'];

const the = () => ({ p: [], uv: [], n: [], c: [], t: [], i: [], tam: [] });
// Thêm một thẻ lá: tâm c, hai trục nửa rộng (ax, ay), pháp tuyến sáng n, ao 0..1, sắc 0..1; neo = mép trên treo (liễu)
function themThe(T, c, ax, ay, n, ao, sac, lat) {
  const b = T.p.length / 3;
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => { T.p.push(c[0] + ax[0] * u + ay[0] * v, c[1] + ax[1] * u + ay[1] * v, c[2] + ax[2] * u + ay[2] * v); T.uv.push(lat ? 0.5 - u * 0.5 : u * 0.5 + 0.5, v * 0.5 + 0.5); T.n.push(n[0], n[1], n[2]); T.c.push(c[0], c[1], c[2]); T.t.push(ao, sac, v * 0.5 + 0.5); });
  T.i.push(b, b + 1, b + 2, b, b + 2, b + 3); T.tam.push(c);
}
function hinhThe(T) {
  if (!T.p.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(T.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T.uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(T.n, 3));
  g.setAttribute('aC', new THREE.Float32BufferAttribute(T.c, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T.t, 3)); g.setIndex(T.i);
  return g;
}
// Lấy một phần ảnh cho thẻ vừa thêm
function vung(T, u0, v0, u1, v1) { for (let i = T.uv.length - 8; i < T.uv.length; i += 2) { T.uv[i] = lerp(u0, u1, T.uv[i]); T.uv[i + 1] = lerp(v0, v1, T.uv[i + 1]); } }
const caunho = (r) => { const u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u); return [Math.cos(a) * q, u, Math.sin(a) * q]; };

function tanDam(kind, r) {
  const o = DANG[kind], g = new Geo(), T = the(), bk = o.bark.map(C), pt = o.pt || 4, mau = (t, a) => mix(bk[0], bk[1], 0.45 + 0.35 * Math.sin(a * TAU * 3 + t * 9));
  const lx = (r() - 0.5) * 0.5, lz = (r() - 0.5) * 0.5, dinh = [lx * o.rx * 0.5, o.cy + o.ry * 0.35, lz * o.rx * 0.5];
  const than = bez3([0, -0.25, 0], [lx * 0.2 * o.hf, o.hf * 0.6, lz * 0.2 * o.hf], [lx * 0.7, o.hf * 1.2, -lz * 0.4], dinh);
  tube(g, than, 14, (t) => o.r0 * (1 - 0.82 * Math.pow(t, 0.85)) * (1 + 0.75 * Math.pow(1 - Math.min(1, t * 9), 2)), mau, { seg: 14, pt });
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + r() * 0.7, q = o.r0 * (2 + r() * 1.5), a2 = a + (r() - 0.5) * 0.8; tube(g, bez3([Math.cos(a) * o.r0 * 0.62, o.r0 * 2.5, Math.sin(a) * o.r0 * 0.62], [Math.cos(a) * o.r0 * 0.95, o.r0 * 0.9, Math.sin(a) * o.r0 * 0.95], [Math.cos(a) * q * 0.62, o.r0 * 0.12, Math.sin(a) * q * 0.62], [Math.cos(a2) * q, -0.16, Math.sin(a2) * q]), 7, (t) => o.r0 * (0.3 + 0.16 * Math.sin(Math.min(1, t * 2.2) * 1.57)) * (1 - t * 0.62), mau, { seg: 7, pt }); }
  const tam = [lx * 0.4, o.cy, lz * 0.4], dam = [];
  for (let k = 0; k < o.np; k++) {
    const yy = 1 - 1.78 * (k + 0.5) / o.np, q = Math.sqrt(Math.max(0, 1 - yy * yy)), a = k * 2.39996 + r() * 0.5, f = 0.66 + r() * 0.2;
    dam.push([tam[0] + Math.cos(a) * q * o.rx * f, tam[1] + yy * o.ry * f, tam[2] + Math.sin(a) * q * o.rx * f, o.pr * (0.82 + r() * 0.36)]);
  }
  if (kind !== 'phong') dam.push([tam[0], tam[1] + o.ry * 0.2, tam[2], o.pr * 1.15]);
  // cành cái: vài nhánh lớn toả ra từ thân ở các độ cao khác nhau, cành con mọc từ nhánh lớn gần nhất
  const nN = o.rx > 2.5 ? 6 : 5, nhanh = [];
  for (let k = 0; k < nN; k++) {
    const a = k * 2.39996 + r() * 0.7, u = k / (nN - 1), y0 = lerp(o.hf * 0.92, o.cy - o.ry * 0.05, u), p0 = than(clamp((y0 + 0.25) / (dinh[1] + 0.25), 0.15, 0.85)), l = o.rx * (0.62 - 0.2 * u), e = [p0[0] + Math.cos(a) * l, p0[1] + o.ry * (o.ru ? 0.62 : 0.4) + l * 0.12, p0[2] + Math.sin(a) * l], r1 = o.r0 * (0.52 - 0.2 * u);
    const cv = bez3(p0, [p0[0] + Math.cos(a) * l * 0.3, p0[1] + l * 0.2, p0[2] + Math.sin(a) * l * 0.3], [p0[0] + Math.cos(a + 0.35) * l * 0.75, p0[1] + l * 0.32, p0[2] + Math.sin(a + 0.35) * l * 0.75], e);
    tube(g, cv, 9, (t) => r1 * (1 - t * 0.66) * (1 + 0.12 * Math.pow(1 - Math.min(1, t * 6), 2)), mau, { seg: 7, pt }); nhanh.push([cv, r1]); if (k % 2 === 0 || ['phong', 'mai', 'dao'].includes(kind)) dam.push([e[0], e[1] + o.pr * 0.25, e[2], o.pr * 0.85]);
  }
  dam.forEach((d, k) => {
    const e = [d[0], d[1] - d[3] * 0.15, d[2]]; let bd = 1e9, p0 = null, rG = 0;
    for (const [q, rq] of nhanh.concat([[(t) => than(0.55 + t * 0.43), o.r0 * 0.42]])) for (let t = 0.35; t <= 1.001; t += 0.13) { const p = q(Math.min(1, t)), l = Math.hypot(p[0] - e[0], (p[1] - e[1]) * 1.15 + 1.3 * Math.max(0, p[1] - e[1]), p[2] - e[2]); if (l < bd) { bd = l; p0 = p; rG = rq * (1 - t * 0.62); } }
    const L = Math.hypot(e[0] - p0[0], e[1] - p0[1], e[2] - p0[2]), r1 = rG * 0.72, m = add(mix(p0, e, 0.5), [(r() - 0.5) * L * 0.3, (o.ru ? 0.1 : 0.08) * L, (r() - 0.5) * L * 0.3]), cv = bez(p0, m, e);
    tube(g, cv, 5, (t) => r1 * (1 - t * 0.72), mau, { seg: 5, pt });
    for (let i = 0; i < 4; i++) { const p = cv(0.55 + r() * 0.42), q = madd([d[0], d[1], d[2]], caunho(r), d[3] * 0.78); tube(g, bez(p, add(mix(p, q, 0.5), [0, 0.04, 0]), q), 3, (t) => r1 * 0.3 * (1 - t * 0.7), mau, { seg: 4, pt }); }
    for (let i = 0; i < o.nc; i++) {
      let v = caunho(r); const ra = norm(sub([d[0], d[1], d[2]], tam));
      if (HM.dot(v, ra) < -0.35) v = sc(v, -1); if (v[1] < -0.55) v = [v[0], -v[1] * 0.5, v[2]];
      const de = o.det || 1, rr = d[3] * (0.5 + 0.5 * Math.sqrt(r())), p = [d[0] + v[0] * rr, d[1] + v[1] * rr * de - (o.ru || 0) * r() * 0.5, d[2] + v[2] * rr];
      const ng = [(p[0] - tam[0]) / o.rx, (p[1] - tam[1]) / o.ry, (p[2] - tam[2]) / o.rx], xa = Math.hypot(ng[0], ng[1], ng[2]);
      const n = norm(add(add(sc(v, 0.75), sc(norm(ng), 0.75)), [0, 0.28, 0])), ao = clamp(0.32 + 0.42 * sm(0.25, 1.1, xa) + 0.2 * (v[1] * 0.5 + 0.5) + 0.12 * ng[1], 0.22, 1);
      const f = norm(add(v, sc(caunho(r), 0.9))), a = r() * TAU, X0 = norm(cross(Math.abs(f[1]) > 0.92 ? [1, 0, 0] : UP, f)), Y0 = cross(f, X0), ca = Math.cos((a - Math.PI) * 0.35), sa = Math.sin((a - Math.PI) * 0.35), s = o.card * (0.72 + r() * 0.5) * 0.5;
      themThe(T, p, sc(add(sc(X0, ca), sc(Y0, sa)), s), sc(add(sc(X0, -sa), sc(Y0, ca)), s), n, ao, r(), r() < 0.5);
    }
  });
  return { g, T, H: o.cy + o.ry + o.pr * 0.5, R: o.rx + o.pr * 0.6, anh: o.anh };
}
function thong(r) {
  const g = new Geo(), T = the(), H = 9.4 + r() * 1.6, bk = [C('#4a382c'), C('#7a5a44'), C('#b0683a')], lx = (r() - 0.5) * 0.7;
  const than = bez([0, -0.25, 0], [lx * 0.2, H * 0.5, 0], [lx, H, (r() - 0.5) * 0.6]), mau = (t, a) => mix(mix(bk[0], bk[1], 0.5 + 0.4 * Math.sin(a * TAU * 4 + t * 20)), bk[2], sm(0.35, 0.7, t) * 0.75);
  tube(g, than, 14, (t) => 0.2 * (1 - 0.9 * t) * (1 + 0.5 * Math.pow(1 - Math.min(1, t * 9), 2)), mau, { seg: 9, pt: 4 });
  const nv = 14;
  for (let k = 0; k < nv; k++) {
    const u = k / (nv - 1), t = 0.36 + 0.61 * u, p0 = than(t), nb = 5, L = (0.4 + 2.05 * Math.pow(1 - u, 0.75) * Math.min(1, 0.55 + u * 2.2)) * (0.85 + r() * 0.3), a0 = r() * TAU;
    for (let b = 0; b < nb; b++) {
      const a = a0 + b / nb * TAU + (r() - 0.5) * 0.5, R = [Math.cos(a), 0, Math.sin(a)], l = L * (0.75 + r() * 0.4), e = add(madd(p0, R, l), [0, l * (0.16 + u * 0.3) - (1 - u) * 0.12, 0]), cv = bez(p0, add(madd(p0, R, l * 0.5), [0, l * 0.02, 0]), e);
      tube(g, cv, 4, (q) => (0.036 * (1 - u * 0.6)) * (1 - q * 0.75), () => mix(bk[1], bk[2], 0.4), { seg: 4, pt: 4 });
      const m = Math.max(2, Math.round(l * 2.6));
      for (let i = 0; i < m; i++) { const q = 0.32 + 0.72 * (i + r() * 0.5) / m, p = add(cv(Math.min(1, q)), [(r() - 0.5) * 0.25, 0.06 + r() * 0.08, (r() - 0.5) * 0.25]), W = norm(cross(UP, R)), s = (0.36 + r() * 0.16) * (1 - u * 0.25), nghieng = (r() - 0.5) * 0.9, W2 = norm(add(W, [0, nghieng, 0])), D2 = norm(add(R, [0, 0.35 + r() * 0.5, 0])); const n = norm(add(sc(R, 0.7), [0, 0.75, 0])); themThe(T, p, sc(W2, s), sc(D2, s), n, 0.4 + 0.6 * sm(0.1, 1, q) * (0.6 + 0.4 * u), r(), r() < 0.5); }
    }
  }
  const d = than(1); for (let i = 0; i < 4; i++) { const a = i * 1.57; themThe(T, add(d, [0, 0.05, 0]), [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, 0.4, 0], [Math.cos(a) * 0.4, 0.9, Math.sin(a) * 0.4], 1, r()); }
  return { g, T, H: H + 0.4, R: 2.3, anh: 'thong' };
}
function lieu(r) {
  const g = new Geo(), T = the(), bk = [C('#4a4030'), C('#75664e')], mau = (t, a) => mix(bk[0], bk[1], 0.45 + 0.4 * Math.sin(a * TAU * 4 + t * 12)), H = 5.6;
  const than = bez([0, -0.25, 0], [0.12, 1.4, 0.05], [0.25 * (r() - 0.5), 2.6, 0]); tube(g, than, 8, (t) => 0.3 * (1 - 0.4 * t) * (1 + 0.5 * Math.pow(1 - Math.min(1, t * 6), 2)), mau, { seg: 10, pt: 4 });
  const nn = 9, tam = [0, 4.1, 0];
  for (let k = 0; k < nn; k++) {
    const a = k / nn * TAU + r() * 0.4, R = [Math.cos(a), 0, Math.sin(a)], l = 1.2 + r() * 1.3, top = 4.5 + r() * 0.9, p0 = than(0.75 + r() * 0.25), e = add(sc(R, l), [0, top, 0]), cv = bez(p0, add(sc(R, l * 0.3), [0, top * 0.95, 0]), e);
    tube(g, cv, 7, (t) => 0.11 * (1 - t * 0.8), mau, { seg: 6, pt: 4 });
    for (let i = 0; i < 15; i++) {
      const q = 0.45 + r() * 0.6, c = add(cv(Math.min(1, q)), [(r() - 0.5) * 1.5, (r() - 0.25) * 0.6, (r() - 0.5) * 1.5]), ng = norm([c[0], 0.25, c[2]]), dai = Math.min(c[1] - 0.45 - r() * 0.9, 2.3 + r() * 1.6), W = norm(cross(UP, norm([c[0] + (r() - 0.5) * 1.6, 0, c[2] + (r() - 0.5) * 1.6]))), w = 0.42 + r() * 0.2, xa = Math.hypot(c[0], c[2]);
      themThe(T, [c[0], c[1] - dai / 2 + 0.2, c[2]], sc(W, w), add([0, dai / 2, 0], sc(ng, -0.12)), norm(add(ng, [0, 0.35, 0])), 0.45 + 0.55 * sm(0.3, 2.2, xa), r(), r() < 0.5);
    }
    for (let i = 0; i < 6; i++) { const c = add(cv(0.6 + r() * 0.4), sc(HMcau(r), 0.6)), n = norm(add(norm(sub(c, tam)), [0, 0.6, 0])), a2 = r() * TAU; themThe(T, c, [Math.cos(a2) * 0.55, 0.1, Math.sin(a2) * 0.55], [-Math.sin(a2) * 0.25, 0.5, Math.cos(a2) * 0.25], n, 0.8 + r() * 0.2, r()); }
  }
  // vòm lá trên đỉnh
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / 46), R = [Math.cos(a), 0, Math.sin(a)], rr = q * 2.35, c = [R[0] * rr, 4.6 + 1.25 * Math.sqrt(1 - q * q * 0.92) + (r() - 0.5) * 0.2, R[2] * rr], W = norm(cross(UP, R)), s = 0.62 + r() * 0.2, do_ = 0.35 + q * 0.9; themThe(T, [c[0] + R[0] * 0.25, c[1] - 0.25 * do_, c[2] + R[2] * 0.25], sc(W, s), sc(norm([-R[0] * (1.15 - q * 0.6), do_, -R[2] * (1.15 - q * 0.6)]), 0.85), norm([R[0] * q, 0.9, R[2] * q]), 0.82 + r() * 0.18, r(), r() < 0.5); }
  return { g, T, H: 6, R: 3.0, anh: 'lieu' };
}
const HMcau = caunho;
function tre(r) {
  const g = new Geo(), T = the();
  for (let s = 0; s < 17; s++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.85, h = 5.2 + r() * 3, lean = 0.5 + r() * 1.1, p0 = [Math.cos(a) * d, -0.1, Math.sin(a) * d], la = a + (r() - 0.5), p2 = [p0[0] + Math.cos(la) * lean, h, p0[2] + Math.sin(la) * lean], cv = bez(p0, [p0[0], h * 0.55, p0[2]], p2), rr = 0.034 + r() * 0.02, tone = r();
    tube(g, cv, 56, (t) => rr * (1 - t * 0.5) * (((t * 14) % 1) < 0.09 ? 1.08 : 1), (t) => { const q = (t * 14) % 1; return q < 0.06 ? C('#96a858') : mix(C(tone < 0.3 ? '#9aa83a' : '#4f7a2a'), C('#7a9a38'), t * 0.5 + q * 0.2); }, { seg: 8, pt: 0 });
    for (let k = 0; k < 13; k++) { const t = 0.36 + k * 0.05, p = cv(t), yaw = r() * TAU, R = norm([Math.cos(yaw), 0.35, Math.sin(yaw)]), l = 0.5 + r() * 0.5, e = madd(p, R, l); tube(g, bez(p, madd(p, R, l * 0.5), add(e, [0, -0.08, 0])), 2, () => 0.006, () => C('#6a8a30'), { seg: 3, pt: 0 }); for (let q = 0; q < 2; q++) { const c = add(e, [(r() - 0.5) * 0.4, -0.12 * q, (r() - 0.5) * 0.4]), W = norm(cross(UP, [R[0] + (r() - 0.5), 0, R[2] + (r() - 0.5)])), s = 0.42 + r() * 0.16; themThe(T, c, sc(W, s), norm(add([0, s, 0], sc(R, -0.12))).map((v) => v * s), norm(add([R[0] * 0.8, 0.6, R[2] * 0.8], [p[0] * 0.3, 0, p[2] * 0.3])), 0.5 + 0.5 * t, r(), r() < 0.5); } }
  }
  return { g, T, H: 7.8, R: 1.7, anh: 'tre' };
}
function co(r) {
  const g = new Geo(), H = 2.7 + r() * 0.5, lx = 0.25 + r() * 0.3, than = bez([0, -0.15, 0], [0, H * 0.5, 0], [lx, H, 0]), dt = than(1);
  tube(g, than, 26, (t) => 0.12 * (1 + 0.16 * (((t * 26) % 2) < 1 ? 1 : 0)) * (1 - t * 0.12), (t, a) => mix(C('#4a3826'), C('#8a7050'), 0.5 + 0.45 * Math.sin(a * TAU * 7 + t * 60)), { seg: 10, pt: 4 });
  for (let k = 0; k < 20; k++) {
    const a = k * 2.39996, u = k / 20, el = 1.15 - u * 1.75, R = [Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)], l = 0.75 + r() * 0.2, p1 = add(madd(dt, R, l), [0, 0.1 - u * 0.08, 0]), kho = u > 0.9;
    tube(g, bez(dt, add(madd(dt, R, l * 0.5), [0, 0.08, 0]), p1), 4, () => 0.013, () => C(kho ? '#9a8050' : '#5f8040'), { seg: 4, pt: 3 });
    const F = norm(add(R, [0, -0.15, 0])), W = norm(cross(UP, [Math.cos(a), 0, Math.sin(a)])), N = norm(cross(F, W)), gc = kho ? [C('#7a6238'), C('#a08650'), C('#b89a60')] : [C('#28502a'), C('#3c6c36'), C('#6a944c')];
    for (let i = 0; i < 19; i++) { const b = (i - 9) * 0.235, dl = norm(add(sc(F, Math.cos(b)), sc(W, Math.sin(b)))), wl = norm(cross(N, dl)); blade(g, p1, dl, wl, N, { len: 0.62 * (0.75 + 0.25 * Math.cos(b * 0.8)), wid: 0.062, a: 0.45, b: 0.7, fold: 0.5, curl: -0.25, tip: -0.35, cols: gc, pt: 1, nu: 4, nv: 2 }); }
  }
  return { g, T: null, H: H + 1.0, R: 1.5, anh: null };
}
function tudang(r) {
  const g = new Geo(), T = the(), go = [C('#6a4c34'), C('#8f6c4a')], mg = (t, a) => mix(go[0], go[1], 0.5 + 0.4 * Math.sin(a * TAU * 2 + t * 26)), th = (a, b, w) => tube(g, (t) => mix(a, b, t), 4, () => w, mg, { seg: 4, pt: 4 });
  const L = 2.7, W = 1.45, Hh = 2.55, dy = [C('#5a4634'), C('#8a7258')];
  for (const x of [-L, 0, L]) for (const z of [-W, W]) {
    th([x, -0.3, z], [x, Hh, z], 0.085);
    const q = r() * 6; tube(g, (t) => [x + Math.cos(q + t * 9) * 0.13, t * Hh, z + Math.sin(q + t * 9) * 0.13], 22, (t) => 0.042 * (1 - t * 0.3), (t, a) => mix(dy[0], dy[1], 0.5 + 0.5 * Math.sin(a * 12 + t * 30)), { seg: 6, pt: 4 });
  }
  for (const z of [-W, W]) th([-L - 0.45, Hh + 0.05, z], [L + 0.45, Hh + 0.05, z], 0.075);
  for (let k = 0; k < 9; k++) { const x = -L + k * L * 2 / 8; th([x, Hh + 0.16, -W - 0.45], [x, Hh + 0.16, W + 0.45], 0.05); }
  for (let i = 0; i < 230; i++) { const x = (r() * 2 - 1) * (L + 0.5), z = (r() * 2 - 1) * (W + 0.5), a = r() * TAU, s = 0.32 + r() * 0.14, bi = Math.max(Math.abs(x) / (L + 0.5), Math.abs(z) / (W + 0.5)); themThe(T, [x, Hh + 0.22 + r() * 0.28, z], [Math.cos(a) * s, (r() - 0.5) * 0.25, Math.sin(a) * s], [-Math.sin(a) * s, (r() - 0.3) * 0.4, Math.cos(a) * s], norm([x * 0.25, 1, z * 0.4]), 0.6 + 0.4 * bi, r() * 0.45, r() < 0.5); vung(T, 0.69, 0.01, 0.99, 0.31); }
  for (let i = 0; i < 210; i++) { const x = (r() * 2 - 1) * (L + 0.55), z = (r() * 2 - 1) * (W + 0.55), a = r() * TAU, dai = 0.6 + r() * 0.5, s = 0.15; themThe(T, [x, Hh + 0.12 - dai / 2, z], [Math.cos(a) * s, 0, Math.sin(a) * s], [0, dai / 2, 0], norm([Math.sin(a) * 0.7 + x * 0.1, 0.4, Math.cos(a) * 0.7 + z * 0.25]), 0.62 + r() * 0.38, 0.55 + r() * 0.45, r() < 0.5); const q = Math.floor(r() * 3) / 3 * 0.66; vung(T, q, 0, q + 0.22, 1); }
  return { g, T, H: 3.1, R: 3.1, anh: 'tudang' };
}
export function dungCay(kind, vi) {
  const r = rng(4001 + LOAI_CAY.indexOf(kind) * 97 + vi * 1319), k = { thong, lieu, tre, co, tudang }[kind], b = k ? k(r) : tanDam(kind, r);
  return { than: b.g.build(), la: b.T && hinhThe(b.T), tam: b.T && b.T.tam.length ? b.T.tam : [[0, b.H * 0.8, 0]], H: b.H, R: b.R, anh: b.anh };
}

// ---------- ảnh thẻ lá (vẽ một lần lúc mở) ----------
// Vẽ từ sau ra trước: lớp lá sau tối và lạnh, lớp trước sáng và ấm, nên một thẻ phẳng vẫn có chiều sâu.
const doc_ = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgb = (c, k = 1, a = 1) => 'rgba(' + c.map((v) => clamp(v * k, 0, 255) | 0).join(',') + ',' + a + ')';
const pha = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export function anhLa(kind) {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), r = rng({ soi: 17, bachduong: 23, bachqua: 29, phong: 7, dao: 3, mai: 5, anhdao: 31, phuongtim: 37, thong: 41, lieu: 43, tre: 11, tudang: 47 }[kind]);
  const canh = (x0, y0, x1, y1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * 60, (y0 + y1) / 2, x1, y1); c.stroke(); };
  // đám điểm trong hình tròn, thưa dần ra rìa để mép thẻ không thành hình vuông
  const diem = (R) => { const a = r() * TAU, q = Math.pow(r(), 0.62) * R; return [256 + Math.cos(a) * q, 256 + Math.sin(a) * q]; };
  const la = (x, y, L, W, rot, col, d, thuy) => {
    c.save(); c.translate(x, y); c.rotate(rot);
    const k = 0.42 + 0.68 * d, g = c.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, rgb(col, k * 0.86)); g.addColorStop(0.49, rgb(col, k * 1.02)); g.addColorStop(0.51, rgb(col, k * 1.2)); g.addColorStop(1, rgb(col, k * 1.04)); c.fillStyle = g;
    if (thuy) { c.beginPath(); c.moveTo(0, 0); for (const s of [1, -1]) { for (let i = 0; i <= 8; i++) { const t = s > 0 ? i / 8 : 1 - i / 8, w = W * Math.sin(Math.PI * Math.pow(t, 0.8)) * (0.72 + 0.34 * Math.cos(t * Math.PI * 7)); c.lineTo(s * w, -L * t); } } c.closePath(); c.fill(); } else { leafPath(c, L, W); c.fill(); }
    c.strokeStyle = rgb(col, k * 1.45, 0.55); c.lineWidth = Math.max(0.8, W * 0.09); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L * 0.94); c.stroke(); c.restore();
  };
  const tan = (n, R, L, W, cols, thuy) => { for (let k = 0; k < n; k++) { const d = k / n, [x, y] = diem(R), q = cols[Math.floor(r() * cols.length)]; la(x, y, L * (0.75 + r() * 0.5), W * (0.8 + r() * 0.4), Math.atan2(x - 256, 256 - y) * 0.6 + (r() - 0.5) * 2.2, doc_(q), d * 0.85 + r() * 0.15, thuy); } };
  const hoa = (x, y, R, d, col, tam, np, nhuy) => { c.save(); c.translate(x, y); c.rotate(r() * TAU); c.scale(1, 0.72 + r() * 0.28); const k = 0.6 + 0.44 * d; for (let q = 0; q < np; q++) { c.rotate(TAU / np); const g = c.createRadialGradient(0, -R * 0.1, R * 0.05, 0, -R * 0.5, R * 0.75); g.addColorStop(0, rgb(tam, k)); g.addColorStop(0.5, rgb(col, k)); g.addColorStop(1, rgb(col, k * 1.08)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(R * 0.6, -R * 0.25, R * 0.5, -R * 1.05, R * 0.06, -R * 0.93); c.lineTo(0, -R * 0.86); c.lineTo(-R * 0.06, -R * 0.93); c.bezierCurveTo(-R * 0.5, -R * 1.05, -R * 0.6, -R * 0.25, 0, 0); c.fill(); c.strokeStyle = rgb(tam, k * 0.8, 0.25); c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R * 0.8); c.stroke(); } if (nhuy) { c.strokeStyle = nhuy; c.lineWidth = Math.max(0.8, R * 0.05); for (let q = 0; q < 11; q++) { const a = q / 11 * TAU, l = R * (0.28 + r() * 0.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.stroke(); c.fillStyle = '#ffd86a'; c.beginPath(); c.arc(Math.cos(a) * l, Math.sin(a) * l, R * 0.055, 0, TAU); c.fill(); } } c.restore(); };
  if (kind === 'soi') { for (let k = 0; k < 7; k++) canh(256, 330, 90 + r() * 330, 90 + r() * 330, 4, '#3a3022'); tan(430, 226, 46, 15, ['#5d8236', '#6c9240', '#7ea24c', '#4f742e', '#92b05a', '#a0a850'], true); }
  else if (kind === 'bachduong') { for (let k = 0; k < 9; k++) canh(256, 60 + r() * 80, 70 + r() * 370, 250 + r() * 220, 2.4, '#4a3a2c'); tan(380, 228, 30, 12, ['#7f9f40', '#8fae4c', '#a2bc5c', '#6f9038', '#bcc05a']); }
  else if (kind === 'bachqua') {
    for (let k = 0; k < 7; k++) canh(256, 340, 90 + r() * 330, 90 + r() * 330, 4, '#5a4a34');
    for (let k = 0; k < 190; k++) { const [x, y] = diem(220), d = k / 190, R = 25 + r() * 14, col = doc_(['#e8b41a', '#f2c42a', '#f8d64a', '#dca010', '#c8c040'][Math.floor(r() * 5)]), q = 0.5 + 0.56 * d; c.save(); c.translate(x, y); c.rotate(r() * TAU); const g = c.createRadialGradient(0, 0, 2, 0, 0, R); g.addColorStop(0, rgb(col, q * 0.78)); g.addColorStop(1, rgb(col, q * 1.08)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-R * 0.4, -R * 0.4, -R * 0.95, -R * 0.42); c.quadraticCurveTo(-R * 0.7, -R * 1.05, -R * 0.1, -R); c.lineTo(0, -R * 0.62); c.lineTo(R * 0.1, -R); c.quadraticCurveTo(R * 0.7, -R * 1.05, R * 0.95, -R * 0.42); c.quadraticCurveTo(R * 0.4, -R * 0.4, 0, 0); c.fill(); c.strokeStyle = rgb(col, q * 1.25, 0.4); c.lineWidth = 0.8; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(i * 0.33) * R * 0.85, -Math.cos(i * 0.33) * R * 0.85); c.stroke(); } c.strokeStyle = rgb(col, q * 0.9); c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(2, R * 0.6); c.stroke(); c.restore(); }
  } else if (kind === 'phong') {
    for (let k = 0; k < 7; k++) canh(256, 330, 90 + r() * 330, 90 + r() * 330, 3.4, '#4a261c');
    for (let k = 0; k < 74; k++) { const [x, y] = diem(214), d = k / 74, s = 36 + r() * 22, h = r(), col = doc_(h < 0.55 ? '#c81e18' : h < 0.8 ? '#e24a18' : h < 0.93 ? '#f07a1e' : '#8a1420'), q = 0.42 + 0.7 * d; c.save(); c.translate(x, y); c.rotate(r() * TAU); c.scale(1, 0.75 + r() * 0.25); const g = c.createRadialGradient(0, 0, 2, 0, 0, s); g.addColorStop(0, rgb(col, q * 0.75)); g.addColorStop(1, rgb(col, q * 1.12)); c.fillStyle = g; for (let i = -3; i <= 3; i++) { c.save(); c.rotate(i * 0.47); leafPath(c, s * (1 - Math.abs(i) * 0.14), s * 0.2); c.fill(); c.strokeStyle = rgb(col, q * 0.5, 0.5); c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.8 * (1 - Math.abs(i) * 0.14)); c.stroke(); c.restore(); } c.restore(); }
  } else if (kind === 'dao' || kind === 'mai' || kind === 'anhdao') {
    const go = kind === 'mai' ? '#4a3a2a' : '#3a2420'; for (let k = 0; k < 10; k++) canh(256, 320, 60 + r() * 390, 60 + r() * 380, 5.5 - k * 0.3, go);
    const cf = kind === 'dao' ? ['#f27aa0', '#f79ab8', '#ee6a94'] : kind === 'mai' ? ['#f8bc08', '#fccf28', '#f0a800'] : ['#f8b8cc', '#fbcddb', '#f4a4bf', '#fde2ea'], tm = kind === 'dao' ? '#c02a5a' : kind === 'mai' ? '#e08a10' : '#e27a9c';
    const n = kind === 'anhdao' ? 150 : 104, R0 = kind === 'anhdao' ? 18 : 18;
    for (let k = 0; k < n; k++) { const [x, y] = diem(222), d = k / n; if (r() < (kind === 'mai' ? 0.22 : 0.1)) { la(x, y, 46, 13, r() * TAU, doc_(kind === 'mai' ? '#a8a83a' : kind === 'anhdao' ? '#9a7040' : '#7a9a44'), d); continue; } const R = R0 * (0.75 + r() * 0.55), col = doc_(cf[Math.floor(r() * cf.length)]); if (kind === 'anhdao') { hoa(x, y, R * 1.12, d * 0.85, col, doc_(tm), 6); hoa(x, y, R * 0.72, d, col.map((v) => Math.min(255, v * 1.03)), doc_(tm), 5, 'rgba(196,60,100,.6)'); } else hoa(x, y, R * 1.15, d, col, doc_(tm), 5, kind === 'dao' ? '#c8345e' : '#c85a14'); }
  } else if (kind === 'phuongtim') {
    for (let k = 0; k < 8; k++) canh(256, 330, 80 + r() * 350, 70 + r() * 360, 3.6, '#4a3e34'); tan(70, 225, 44, 7, ['#6f9a44', '#86ac54']);
    for (let k = 0; k < 210; k++) { const [x, y] = diem(220), d = k / 210, R = 13 + r() * 9, col = doc_(['#7a5ad0', '#8f70e0', '#a68cf0', '#6a48bc'][Math.floor(r() * 4)]), q = 0.55 + 0.55 * d; c.save(); c.translate(x, y); c.rotate(r() * TAU); const g = c.createLinearGradient(0, 0, 0, -R * 2.2); g.addColorStop(0, rgb(col, q * 0.7)); g.addColorStop(1, rgb(col, q * 1.18)); c.fillStyle = g; c.beginPath(); c.moveTo(-R * 0.16, 0); c.bezierCurveTo(-R * 0.7, -R * 0.8, -R * 0.35, -R * 1.5, -R * 0.85, -R * 2.1); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-R * 0.85 + (i + 0.5) * R * 0.425, -R * 2.6, -R * 0.85 + (i + 1) * R * 0.425, -R * 2.1); c.bezierCurveTo(R * 0.35, -R * 1.5, R * 0.7, -R * 0.8, R * 0.16, 0); c.fill(); c.restore(); }
  } else if (kind === 'thong') {
    canh(256, 508, 256, 60, 7, '#5a4030'); const nh = []; for (let k = 0; k < 16; k++) { const y = 470 - k * 26, s = k % 2 ? 1 : -1, l = 60 + (1 - Math.abs(k - 5) / 12) * 135; nh.push([256, y, 256 + s * l, y - l * 0.62]); canh(256, y, 256 + s * l, y - l * 0.62, 3.4, '#5a4030'); }
    nh.push([256, 200, 256, 40]);
    for (let p = 0; p < 3; p++) nh.forEach((n) => { for (let i = 0; i < 30; i++) { const t = i / 30, x = lerp(n[0], n[2], t), y = lerp(n[1], n[3], t), an = Math.atan2(n[3] - n[1], n[2] - n[0]) + (r() < 0.5 ? 1 : -1) * (0.35 + r() * 0.75), l = 26 + r() * 22, k = 0.45 + p * 0.27 + r() * 0.2; c.strokeStyle = rgb(doc_(['#4a6c40', '#587a4a', '#688a54', '#84a062'][Math.floor(r() * 4)]), k); c.lineWidth = 1.7 + r() * 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); c.stroke(); } });
  } else if (kind === 'lieu') {
    for (let p = 0; p < 2; p++) for (let k = 0; k < 11; k++) { const x0 = 40 + k * 42 + (r() - 0.5) * 26, dai = 330 + r() * 170, ph = r() * 6, X = (t) => x0 + Math.sin(ph + t * 3) * 14 * t; c.strokeStyle = p ? '#8a8a44' : '#5a6034'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(X(i / 20), 4 + dai * i / 20); c.stroke(); for (let i = 0; i < 44; i++) { const t = i / 44, s = i % 2 ? 1 : -1; la(X(t), 6 + dai * t, 40 + r() * 20, 4.2 + r() * 1.6, Math.PI - s * (0.3 + r() * 0.4), doc_(['#86a83c', '#9aba4a', '#b0c85c', '#74963a'][Math.floor(r() * 4)]), 0.25 + p * 0.45 + r() * 0.3); } }
  } else if (kind === 'tre') { for (let k = 0; k < 6; k++) canh(256, 60, 80 + r() * 350, 120 + r() * 200, 2.6, '#7a8a3a'); for (let k = 0; k < 120; k++) { const x = 60 + r() * 392, y = 40 + r() * 300; la(x, y, 84 + r() * 60, 6.5 + r() * 4, Math.PI + (r() - 0.5) * 1.7, doc_(['#5c7c36', '#6c8e40', '#86a24c', '#a0b45a'][Math.floor(r() * 4)]), k / 86); } }
  else if (kind === 'tudang') {
    // trái: ba chùm hoa rủ; góc phải dưới: đám lá kép
    for (let p = 0; p < 2; p++) for (let k = 0; k < 3; k++) { const x0 = 56 + k * 112, dai = 440; for (let i = 0; i < 230; i++) { const t = Math.pow(i / 230, 0.9), w = 40 * Math.pow(1 - t, 0.62) + 4, x = x0 + (r() * 2 - 1) * w, y = 22 + dai * t, R = 13 * (1 - t * 0.55), col = doc_(t > 0.72 ? '#6a4ac0' : ['#8a6ad8', '#a488ea', '#c0aaf6', '#e2d6fc'][Math.floor(r() * 4)]), q = 0.55 + p * 0.25 + 0.25 * r(); c.fillStyle = rgb(col, q); c.beginPath(); c.ellipse(x, y, R, R * 0.8, r() * 3, 0, TAU); c.fill(); c.fillStyle = rgb(col, q * 1.18); c.beginPath(); c.ellipse(x - R * 0.2, y - R * 0.3, R * 0.55, R * 0.4, r() * 3, 0, TAU); c.fill(); } }
    for (let k = 0; k < 90; k++) { const a = r() * TAU, q = Math.sqrt(r()) * 62; la(434 + Math.cos(a) * q, 432 + Math.sin(a) * q, 34, 9, r() * TAU, doc_(['#6a9438', '#80a848', '#5a842e'][k % 3]), k / 90); }
  }
  // Lan màu lá ra vùng trong suốt để mép lá không bị viền đen khi thu nhỏ
  const src = c.getImageData(0, 0, S, S), nen = document.createElement('canvas'); nen.width = nen.height = S; const b = nen.getContext('2d');
  for (const z of [8, 24, 64, 128, 256, 512]) { const tm = document.createElement('canvas'); tm.width = tm.height = z; const q = tm.getContext('2d'); q.drawImage(cv, 0, 0, z, z); if (z === 8) for (let k = 0; k < 5; k++) { b.drawImage(tm, -S * 0.5, -S * 0.5, S * 2, S * 2); } for (let k = 0; k < 4; k++) b.drawImage(tm, 0, 0, S, S); }
  const dst = b.getImageData(0, 0, S, S), D = new Uint8Array(S * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const p = (j * S + i) * 4, q = ((S - 1 - j) * S + i) * 4, a = src.data[p + 3]; D[q] = a > 200 ? src.data[p] : dst.data[p]; D[q + 1] = a > 200 ? src.data[p + 1] : dst.data[p + 1]; D[q + 2] = a > 200 ? src.data[p + 2] : dst.data[p + 2]; D[q + 3] = a; }
  const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t;
}
