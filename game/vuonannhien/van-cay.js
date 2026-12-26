// Vườn an nhiên - cây gỗ: thân cành tạc bằng ống, tán lá ghép từ nhiều "đám" thẻ lá có ảnh vẽ sẵn.
// Mỗi loài dựng vài dáng mẫu rồi dùng lại cho cả rừng (InstancedMesh). Pháp tuyến của thẻ lá hướng theo hình đám
// chứ không theo mặt thẻ, nên tán bắt sáng như một khối tròn thay vì từng tờ giấy.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { Geo, HM, C, tube, blade, leafPath } from './van-hinh.js?v=20261226e';
import { rng, TAU, clamp, lerp, sm } from './van-dat.js?v=20261226e';
const { mix, mul, add, sub, sc, madd, cross, norm, bez, bez3, leafAt } = HM;
const UP = [0, 1, 0];

// ---------- dáng cây ----------
// Cành mọc như cây thật: rải các điểm "chỗ còn trống ánh sáng" trong hình tán, mỗi bước nhánh gần nhất vươn về phía chúng rồi rẽ dần.
// hf: thân trần tới đâu, y0..y1: tán, rx: bán kính tán, na: số điểm sáng, dan: thân chính kéo lên bao nhiêu phần tán,
// nc: số nhành lá, s: nửa cỡ nhành (m), ru: độ rủ, hinh(h): bề rộng tán theo độ cao 0..1, lom: tán rỗng phía trong
const mu = Math.pow, si = Math.sin, PI = Math.PI;
const DANG = {
  soi: { hf: 2.6, y0: 2.9, y1: 9.6, rx: 4.1, na: 430, nc: 640, bui: 26, cum: 1, s: 0.56, r0: 0.36, lom: 0.42, bark: ['#4b4238', '#83766a'], hinh: (h) => mu(si(PI * (0.17 + 0.78 * mu(h, 0.85))), 0.65) },
  bachduong: { hf: 2.7, y0: 2.6, y1: 9.8, rx: 1.95, na: 260, nc: 400, bui: 22, cum: 0.62, s: 0.5, r0: 0.13, dan: 0.82, ru: 0.75, lom: 0.2, bark: ['#cfcabd', '#f2efe6'], pt: 5, hinh: (h) => mu(si(PI * (0.13 + 0.85 * mu(h, 0.72))), 0.85) },
  bachqua: { hf: 2.3, y0: 2.2, y1: 9.4, rx: 2.5, na: 290, nc: 460, bui: 24, cum: 0.68, s: 0.5, r0: 0.21, dan: 0.78, lom: 0.25, bark: ['#5c5146', '#8d8072'], hinh: (h) => Math.min(1, 0.5 + h * 4) * (1 - 0.88 * mu(h, 1.35)) },
  phong: { hf: 1.05, y0: 1.75, y1: 4.5, rx: 2.55, na: 250, nc: 460, bui: 30, cum: 0.5, s: 0.42, r0: 0.13, lom: 0.3, tang: 5, ru: 0.15, bark: ['#54463c', '#7d6c5e'], hinh: (h) => mu(1 - mu(Math.abs(h - 0.32) / 0.8, 2), 0.6) },
  dao: { hf: 0.75, y0: 1.25, y1: 3.4, rx: 1.65, na: 190, nc: 330, bui: 16, cum: 0.45, s: 0.32, r0: 0.1, lom: 0.25, bark: ['#3f3029', '#665045'], hinh: (h) => mu(si(PI * (0.2 + 0.7 * h)), 0.8) },
  mai: { hf: 0.55, y0: 0.95, y1: 3.0, rx: 1.5, na: 170, nc: 290, bui: 14, cum: 0.43, s: 0.3, r0: 0.085, lom: 0.2, bark: ['#4d433a', '#786a5c'], hinh: (h) => mu(si(PI * (0.24 + 0.68 * h)), 0.8) },
  anhdao: { hf: 1.6, y0: 2.2, y1: 6.3, rx: 3.5, na: 360, nc: 600, bui: 22, cum: 0.88, s: 0.48, r0: 0.21, lom: 0.4, ru: 0.12, bark: ['#46352f', '#75584d'], hinh: (h) => mu(si(PI * (0.2 + 0.72 * h)), 0.75) },
  phuongtim: { hf: 2.3, y0: 3.1, y1: 8.0, rx: 3.7, na: 340, nc: 560, bui: 27, cum: 0.86, s: 0.5, r0: 0.24, lom: 0.5, bark: ['#574e44', '#85786a'], hinh: (h) => mu(si(PI * (0.14 + 0.72 * h)), 0.8) },
  lieu: { hf: 2.2, y0: 3.6, y1: 7.6, rx: 3.1, na: 250, nc: 0, bui: 44, cum: 0.55, s: 0, r0: 0.32, lom: 0.45, bark: ['#4d4334', '#7d6f58'], hinh: (h) => mu(Math.max(0, 1 - h * h * 0.92), 0.5) }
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

// Khung cành: trả về các đốt { p, c: đốt mẹ, con, r: bán kính }
function khungCanh(o, r) {
  const ds = Math.max(0.2, o.rx * 0.088), dk = ds * 1.7, N = [], M = [], pa = [r() * TAU, r() * TAU, r() * TAU], tx = (r() - 0.5) * 0.5, tz = (r() - 0.5) * 0.5;
  const dot = (p, c, d) => { N.push({ p, c, d, con: [], r: 0 }); if (c >= 0) N[c].con.push(N.length - 1); return N.length - 1; };
  let c = dot([0, -0.25, 0], -1, UP); const cao = o.hf + (o.dan || 0) * (o.y1 - o.hf), nt = Math.ceil((cao + 0.25) / ds);
  for (let i = 1; i <= nt; i++) { const t = i / nt, y = -0.25 + (cao + 0.25) * t, k = Math.min(1, y / 3); c = dot([tx * k * y * 0.16 + si(y * 1.3 + pa[0]) * 0.05 * k, y, tz * k * y * 0.16 + si(y * 1.1 + pa[1]) * 0.05 * k], c, UP); }
  const goc = N[N.length - 1].p, H = o.y1 - o.y0;
  // chỗ có nắng gom thành từng cụm nên tán có mảng lá, có kẽ hở nhìn thấy trời và cành
  const bui = []; for (let i = 0; bui.length < o.bui && i < 900; i++) {
    const a = r() * TAU; let h = r(); if (o.tang) h = (Math.floor(h * o.tang) + 0.5 + (r() - 0.5) * 0.35) / o.tang;
    const m = 0.84 + 0.17 * si(3 * a + pa[0] + h * 4) + 0.13 * si(5 * a + pa[1] - h * 7), q = mu(o.lom + (1 - o.lom) * r(), 0.55), R = o.rx * o.hinh(h) * m * q, e = [goc[0] * 0.5 + Math.cos(a) * R, o.y0 + H * (h + 0.05 * si(2 * a + pa[2])) - (o.tang ? 0.13 * R : 0), goc[2] * 0.5 + si(a) * R], cach = o.cum * (i < 500 ? 1.55 : 1.15);
    if (!bui.some((k) => Math.hypot(k[0] - e[0], (k[1] - e[1]) * 1.5, k[2] - e[2]) < cach)) bui.push(e);
  }
  for (let i = 0; i < o.na; i++) { const k = bui[i % bui.length], v = caunho(r), q = o.cum * (0.75 + 0.5 * ((i % bui.length) * 0.618 % 1)) * mu(r(), 0.4); M.push([k[0] + v[0] * q, k[1] + v[1] * q * 0.5, k[2] + v[2] * q, 0, 1e9]); }
  const gan = (m, tu) => { for (let j = tu; j < N.length; j++) { const p = N[j].p, x = m[0] - p[0], y = m[1] - p[1], z = m[2] - p[2], d = x * x + y * y + z * z; if (d < m[4]) { m[4] = d; m[3] = j; } } };
  M.forEach((m) => gan(m, 1)); let song = M;
  for (let v = 0; v < 90 && song.length; v++) {
    const keo = new Map(); song.forEach((m) => { const n = N[m[3]], d = norm(sub([m[0], m[1], m[2]], n.p)), k = keo.get(m[3]); if (k) keo.set(m[3], add(k, d)); else keo.set(m[3], d); });
    const tu = N.length;
    keo.forEach((k, j) => {
      const n = N[j], d = norm(add(add(norm(k), sc(n.d, j <= nt ? 0.15 : 0.55)), [(r() - 0.5) * 0.55, 0.1 + (r() - 0.5) * 0.4, (r() - 0.5) * 0.55])), p = madd(n.p, d, ds);
      if (n.con.length > 3 || n.con.some((i) => { const e = N[i].p; return Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2]) < ds * 0.5; })) return; dot(p, j, d);
    });
    if (N.length === tu) break; song.forEach((m) => gan(m, tu)); song = song.filter((m) => m[4] > dk * dk);
  }
  // bán kính theo luật ống dẫn: cành mẹ mang tổng tiết diện các cành con
  for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; n.r = n.con.length ? mu(n.con.reduce((t, j) => t + mu(N[j].r, 2.3), 0), 1 / 2.3) : 0.007; }
  const k = Math.log(o.r0 / 0.007) / Math.log(N[0].r / 0.007); N.forEach((n) => { n.r = 0.007 * mu(n.r / 0.007, k); n.con.sort((x, y) => N[y].r - N[x].r); });
  for (let q = 0; q < 2; q++) { const P = N.map((n) => (n.c < 0 || !n.con.length ? n.p : add(sc(n.p, 0.5), add(sc(N[n.c].p, 0.25), sc(N[n.con[0]].p, 0.25))))); N.forEach((n, i) => { n.p = P[i]; }); }
  N.forEach((n) => { if (n.c >= 0) n.d = norm(sub(n.p, N[n.c].p)); });
  return N;
}
function nanCanh(g, N, o, r) {
  const bk = o.bark.map(C), pt = o.pt || 8, mau = (t, a) => mix(bk[0], bk[1], 0.5 + 0.25 * si(a * TAU * 2 + t * 7)), xep = [[0, -1]];
  while (xep.length) {
    const [i0, me] = xep.pop(), L = me >= 0 ? [N[me].p] : [], R = me >= 0 ? [Math.min(N[me].r * 0.8, N[i0].r * 1.25)] : []; let i = i0;
    for (;;) { L.push(N[i].p); R.push(N[i].r); const con = N[i].con; for (let q = 1; q < con.length; q++) xep.push([con[q], i]); if (!con.length) break; i = con[0]; }
    const m = L.length - 1, rm = R[Math.min(1, m)]; if (m < 1 || (rm < 0.0085 && m < 3)) continue; for (let j = 1; j < m; j++) R[j] = Math.max(R[j], R[j - 1] * (me >= 0 ? 0.84 : o.dan ? 0.94 : 0.86)); for (let q = 0; q < 3; q++) for (let j = 1; j < m; j++) R[j] = (R[j - 1] + R[j] * 2 + R[j + 1]) / 4; if (m > 2) R[m] *= 0.5;
    const cv = (t) => { const x = Math.min(t * m, m - 1e-6), q = Math.floor(x), f = x - q, A = L[Math.max(0, q - 1)], B = L[q], D = L[q + 1], E = L[Math.min(m, q + 2)]; return B.map((b, j) => 0.5 * (2 * b + (D[j] - A[j]) * f + (2 * A[j] - 5 * b + 4 * D[j] - E[j]) * f * f + (3 * b - A[j] - 3 * D[j] + E[j]) * f * f * f)); };
    const bk0 = (t) => { const x = Math.min(t * m, m - 1e-6), q = Math.floor(x), y = me < 0 ? cv(t)[1] : 9; return lerp(R[q], R[q + 1], x - q) * (1 + 0.6 * mu(clamp(1 - y / (o.r0 * 4.5), 0, 1), 2)); };
    tube(g, cv, Math.max(1, Math.round(m / (rm > 0.05 ? 1 : rm > 0.02 ? 1.7 : 3))), bk0, mau, { seg: rm > 0.12 ? 14 : rm > 0.05 ? 8 : rm > 0.022 ? 5 : 3, pt });
  }
  const r0 = o.r0; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + r() * 0.7, q = r0 * (2 + r() * 1.6), a2 = a + (r() - 0.5) * 0.8; tube(g, bez3([Math.cos(a) * r0 * 0.62, r0 * 2.5, Math.sin(a) * r0 * 0.62], [Math.cos(a) * r0 * 0.95, r0 * 0.9, Math.sin(a) * r0 * 0.95], [Math.cos(a) * q * 0.62, r0 * 0.12, Math.sin(a) * q * 0.62], [Math.cos(a2) * q, -0.16, Math.sin(a2) * q]), 7, (t) => r0 * (0.3 + 0.16 * si(Math.min(1, t * 2.2) * 1.57)) * (1 - t * 0.62), mau, { seg: 7, pt }); }
}
// Độ rợp của mỗi thẻ lá: càng nhiều lá phủ phía trên thì càng tối, nên tán có mảng sáng mảng tối như thật.
function rop(T, k) {
  const c = T.tam, n = c.length, ao = new Float32Array(n);
  for (let i = 0; i < n; i++) { let t = 0; const p = c[i]; for (let j = 0; j < n; j++) { const dy = c[j][1] - p[1]; if (dy <= 0.12 || dy > 3.2) continue; const x = c[j][0] - p[0] - dy * 0.25, z = c[j][2] - p[2] - dy * 0.2, q = 0.35 + dy * 0.45; if (x * x + z * z < q * q) t += 1 / (0.6 + dy); } ao[i] = 0.3 + 0.75 * Math.exp(-t * k); }
  for (let i = 0; i < n; i++) for (let v = 0; v < 4; v++) T.t[(i * 4 + v) * 3] *= ao[i];
}
function tanLa(kind, r) {
  const o = DANG[kind], g = new Geo(), T = the(), N = khungCanh(o, r); nanCanh(g, N, o, r);
  const ym = lerp(o.y0, o.y1, 0.42), ry = (o.y1 - o.y0) * 0.5, tam = [N.reduce((t, n) => t + n.p[0], 0) / N.length, ym, N.reduce((t, n) => t + n.p[2], 0) / N.length], ph = r() * 9;
  const cho = []; N.forEach((n) => { if (n.p[1] > o.y0 - 0.5 && n.r < Math.max(0.02, o.r0 * 0.1)) cho.push([n, n.con.length ? r() : r() * 0.25]); }); cho.sort((a, b) => a[1] - b[1]);
  for (let i = 0; i < o.nc && cho.length; i++) {
    const n = cho[i % cho.length][0], ra = norm([(n.p[0] - tam[0]) / o.rx, (n.p[1] - tam[1]) / ry, (n.p[2] - tam[2]) / o.rx]), ru = o.ru || 0;
    const d = norm(add(add(sc(n.d, 0.6), sc(caunho(r), 0.75)), add(sc(ra, 0.35), [0, 0.12 - ru * 1.25, 0]))), s = o.s * (0.72 + r() * 0.56), p = madd(n.p, d, s * (0.62 + r() * 0.2));
    const X0 = norm(cross(Math.abs(d[1]) > 0.95 ? [1, 0, 0] : UP, d)), Y0 = cross(d, X0), a = (r() - 0.5) * (ru > 0.5 ? 6 : 3.1), ax = add(sc(X0, Math.cos(a)), sc(Y0, si(a)));
    const nn = norm(add(add(sc(ra, 0.75), sc(caunho(r), 0.42)), [0, 0.35, 0])), sac = clamp(0.5 + 0.42 * si(p[0] * 1.5 + ph) * si(p[2] * 1.7 - ph) * si(p[1] * 1.9 + ph) * 1.6 + (r() - 0.5) * 0.5, 0, 1);
    themThe(T, p, sc(ax, s), sc(d, s), nn, 0.92 + r() * 0.16, sac, r() < 0.5); const q = r() < 0.5 ? 0 : 0.5; vung(T, q, 0, q + 0.5, 1);
  }
  rop(T, 0.075 * mu(o.s / 0.5, 2));
  let H = 0, R = 0; T.tam.forEach((c) => { H = Math.max(H, c[1]); R = Math.max(R, Math.hypot(c[0], c[2])); });
  return { g, T, H: H + o.s * 0.6, R: R * 0.95, anh: kind };
}
function lieu(r) {
  const o = DANG.lieu, g = new Geo(), T = the(), N = khungCanh(o, r); nanCanh(g, N, o, r);
  const cho = N.filter((n) => n.r < 0.035 && n.p[1] > o.y0); let dem = 0;
  // mỗi sợi rủ gồm một đến hai thẻ hẹp nối nhau, dài ngắn khác nhau nên rèm lá có kẽ hở
  for (let i = 0; dem < 640 && i < 900; i++) {
    const n = cho[Math.floor(r() * cho.length)], q0 = Math.hypot(n.p[0], n.p[2]), ng = norm([n.p[0] + (r() - 0.5) * 0.8, 0, n.p[2] + (r() - 0.5) * 0.8]), a = r() * TAU, ax = [Math.cos(a), 0, si(a)], w = 0.2 + r() * 0.07;
    let day = q0 > o.rx * 0.55 ? 0.7 + mu(r(), 1.6) * 3 : 2.4 + r() * 2.2, tong = Math.min(n.p[1] - day, 4.6); if (tong < 0.8) tong = 0.8 + r() * 0.5;
    const so = tong > 2.3 ? 2 : 1, l = tong / so; let p = add(n.p, [(r() - 0.5) * 0.8, 0.03, (r() - 0.5) * 0.8]); const o4 = Math.floor(r() * 4) / 4, sac = clamp(0.5 + 0.4 * si(n.p[0] * 2) * si(n.p[2] * 2.3) + (r() - 0.5) * 0.6, 0, 1);
    for (let k = 0; k < so; k++) {
      const e = add(p, add(sc(ng, (k ? 0.03 : 0.24) * l), [0, -l * 0.97, 0])), m = mix(p, e, 0.5), ay = sc(sub(p, e), 0.52), nn = norm(add(add(sc(ng, 0.8), [0, 0.45, 0]), sc(caunho(r), 0.4)));
      themThe(T, m, sc(ax, w), ay, nn, 0.62 + 0.38 * sm(0.3, 1, q0 / o.rx), sac, r() < 0.5); vung(T, o4, 0, o4 + 0.25, 1);
      for (let v = 0; v < 4; v++) { const j = T.t.length - 1 - v * 3; T.t[j] = so === 1 ? 0.35 + 0.65 * T.t[j] : k ? T.t[j] * 0.5 : 0.5 + T.t[j] * 0.5; } p = e; dem++;
    }
  }
  rop(T, 0.02); let H = 0; T.p.forEach((v, i) => { if (i % 3 === 1) H = Math.max(H, v); });
  return { g, T, H, R: 3.4, anh: 'lieu' };
}
function thong(r) {
  const g = new Geo(), T = the(), H = 11.2 + r() * 2.2, bk = [C('#4c3c31'), C('#7d6250'), C('#a06a45')], lx = (r() - 0.5) * 0.6, lz = (r() - 0.5) * 0.6;
  const than = bez([0, -0.25, 0], [lx * 0.2, H * 0.5, 0], [lx, H, lz]), r0 = 0.23, mau = (t, a) => mix(mix(bk[0], bk[1], 0.5 + 0.3 * si(a * TAU * 3 + t * 20)), bk[2], sm(0.35, 0.75, t) * 0.55);
  tube(g, than, 18, (t) => r0 * mu(1 - 0.96 * t, 0.9) * (1 + 0.6 * mu(1 - Math.min(1, t * 11), 2)), mau, { seg: 11, pt: 8 });
  const nv = 25, tu = 0.2 + r() * 0.07;
  for (let k = 0; k < nv; k++) {
    const u = k / (nv - 1), t = tu + (0.985 - tu) * mu(u, 0.94), nb = u > 0.85 ? 4 : 5, a0 = k * 1.1 + r(), Lm = (0.22 + 2.55 * mu(1 - u, 0.8)) * (0.72 + 0.28 * Math.min(1, u * 6));
    for (let b = 0; b < nb; b++) {
      if (u < 0.3 && r() < 0.22) continue;
      const p0 = than(clamp(t + (r() - 0.5) * 0.02, 0, 1)), a = a0 + b / nb * TAU + (r() - 0.5) * 0.7, R = [Math.cos(a), 0, si(a)], l = Lm * (0.62 + r() * 0.55), ng = lerp(-0.2, 0.75, mu(u, 1.5)), e = add(madd(p0, R, l), [0, l * ng, 0]), cv = bez(p0, add(madd(p0, R, l * 0.55), [0, l * (ng * 0.4 - 0.12 * (1 - u)), 0]), e);
      tube(g, cv, 3, (q) => 0.034 * (1 - u * 0.65) * (1 - q * 0.8), () => mix(bk[0], bk[1], 0.5), { seg: 4, pt: 8 });
      const W = norm(cross(UP, R)), m = Math.max(2, Math.round(l * 2.3)), sac = r();
      for (let i = 0; i < m; i++) for (const e2 of i === m - 1 ? [0] : [-1, 1]) {
        const q = 0.3 + 0.7 * (i + 0.4 + r() * 0.4) / m, s = (0.27 + 0.15 * r()) * (1 - u * 0.3) * (e2 ? 1.05 - 0.35 * q : 1.1), d = norm(add(add(sc(R, 0.75), sc(W, e2 * (0.75 + r() * 0.4))), [0, ng * 0.6 - 0.18 + r() * 0.25, 0])), p = madd(cv(Math.min(1, q)), d, s * 0.8);
        const X0 = norm(cross(UP, d)), Y0 = cross(d, X0), g1 = (r() - 0.5) * 1.5, ax = add(sc(X0, Math.cos(g1)), sc(Y0, si(g1))), n = norm(add(add(sc(R, 0.7), [0, 0.6, 0]), sc(caunho(r), 0.35)));
        themThe(T, p, sc(ax, s * 0.85), sc(d, s), n, 0.62 + 0.42 * q, clamp(sac * 0.6 + r() * 0.4, 0, 1), r() < 0.5); const v = r() < 0.5 ? 0 : 0.5; vung(T, v, 0, v + 0.5, 1);
      }
    }
  }
  const d = than(1); for (let i = 0; i < 4; i++) { const a = i * 1.57; themThe(T, add(d, [0, 0.12, 0]), [Math.cos(a) * 0.2, 0, si(a) * 0.2], [0, 0.32, 0], [Math.cos(a) * 0.4, 0.9, si(a) * 0.4], 1, r()); vung(T, 0, 0, 0.5, 1); }
  rop(T, 0.045);
  return { g, T, H: H + 0.4, R: 2.4, anh: 'thong' };
}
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
  const r = rng(4001 + LOAI_CAY.indexOf(kind) * 97 + vi * 1319), k = { thong, lieu, tre, co, tudang }[kind], b = k ? k(r) : tanLa(kind, r);
  return { than: b.g.build(), la: b.T && hinhThe(b.T), tam: b.T && b.T.tam.length ? b.T.tam : [[0, b.H * 0.8, 0]], H: b.H, R: b.R, anh: b.anh };
}

// ---------- ảnh thẻ lá (vẽ một lần lúc mở) ----------
// Vẽ từ sau ra trước: lớp lá sau tối và lạnh, lớp trước sáng và ấm, nên một thẻ phẳng vẫn có chiều sâu.
const doc_ = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgb = (c, k = 1, a = 1) => 'rgba(' + c.map((v) => clamp(v * k, 0, 255) | 0).join(',') + ',' + a + ')';
const pha = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export function anhLa(kind) {
  const S = 512, W = kind === 'tre' || kind === 'tudang' ? S : S * 2, cv = document.createElement('canvas'); cv.width = W; cv.height = S; const c = cv.getContext('2d'), r = rng({ soi: 17, bachduong: 23, bachqua: 29, phong: 7, dao: 3, mai: 5, anhdao: 31, phuongtim: 37, thong: 41, lieu: 43, tre: 11, tudang: 47 }[kind]);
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
  // Một nhành thật: cành giữa, cành phụ so le hai bên, lá đính dọc cành; lớp sau tối, lớp trước sáng
  const nhanh = (o) => {
    const goc = (t) => [256 + si(t * 2.4 + o.ph) * 16 - si(o.ph) * 16, 508 - t * 400], ds = [[goc, 1, 0]];
    for (let k = 0; k < o.n; k++) {
      const t = 0.1 + 0.84 * (k + 0.3 + r() * 0.4) / o.n, p = goc(t), b = k % 2 ? 1 : -1, l = o.dai * (0.42 + 0.72 * si(PI * (0.16 + 0.76 * t))) * (0.75 + r() * 0.4), g = -PI / 2 + b * (o.goc + (r() - 0.5) * 0.35), cg = b * -0.35;
      ds.push([(q) => [p[0] + Math.cos(g + cg * q * 0.5) * l * q, p[1] + si(g + cg * q * 0.5) * l * q], l / 400, 1]);
    }
    c.lineCap = 'round';
    for (let lop = 0; lop < 2; lop++) {
      if (lop) ds.forEach(([f, l, phu]) => { c.strokeStyle = o.go; for (let i = 0; i < 12; i++) { c.lineWidth = (phu ? 4 : 7.5) * (1 - i / 15); c.beginPath(); c.moveTo(...f(i / 12)); c.lineTo(...f((i + 1) / 12)); c.stroke(); } });
      ds.forEach(([f, l, phu]) => {
        const m = Math.max(3, Math.round(l * 400 / o.buoc));
        for (let i = 0; i <= m; i++) {
          const t = phu ? 0.16 + 0.84 * i / m : 0.12 + 0.88 * i / m, p = f(t), q = f(Math.max(0, t - 0.05)), h = Math.atan2(p[1] - q[1], p[0] - q[0]), cuoi = i === m, b = (i + lop) % 2 ? 1 : -1;
          if (!lop && r() < 0.3) continue;
          o.la(p[0], p[1], cuoi ? h + (r() - 0.5) * 0.3 : h + b * (o.xoe + (r() - 0.5) * 0.5), lop ? 0.55 + r() * 0.45 : 0.08 + r() * 0.35, lop);
        }
      });
    }
  };
  const chon = (a) => doc_(a[Math.floor(r() * a.length)]);
  const NHANH = {
    soi: { n: 7, dai: 185, goc: 0.95, buoc: 42, xoe: 0.95, go: '#4a3c2c', la: (x, y, h, d) => la(x, y, 58 + r() * 16, 19 + r() * 5, h + PI / 2, chon(['#557431', '#4b6a2b', '#648239', '#405d26', '#738f42']), d, true) },
    bachduong: { n: 7, dai: 175, goc: 0.75, buoc: 36, xoe: 0.85, go: '#4e3c30', la: (x, y, h, d) => la(x, y, 40 + r() * 12, 15 + r() * 4, h + PI / 2, chon(['#6f9139', '#7fa045', '#8fab50', '#61822f', '#a3b257']), d) },
    bachqua: { n: 7, dai: 165, goc: 0.9, buoc: 42, xoe: 0.95, go: '#5f503c', la: (x, y, h, d) => { const R = 34 + r() * 12, col = chon(['#e0ab1c', '#ecbd2c', '#f4d04a', '#d09a14', '#c9bd44']), q = 0.5 + 0.56 * d; c.save(); c.translate(x, y); c.rotate(h + PI / 2); c.strokeStyle = rgb(col, q * 0.9); c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R * 0.55); c.stroke(); c.translate(0, -R * 0.5); c.scale(0.8 + r() * 0.3, 1); const g = c.createRadialGradient(0, 0, 2, 0, 0, R); g.addColorStop(0, rgb(col, q * 0.76)); g.addColorStop(1, rgb(col, q * 1.08)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-R * 0.4, -R * 0.4, -R * 0.95, -R * 0.42); c.quadraticCurveTo(-R * 0.7, -R * 1.05, -R * 0.1, -R); c.lineTo(0, -R * 0.62); c.lineTo(R * 0.1, -R); c.quadraticCurveTo(R * 0.7, -R * 1.05, R * 0.95, -R * 0.42); c.quadraticCurveTo(R * 0.4, -R * 0.4, 0, 0); c.fill(); c.strokeStyle = rgb(col, q * 1.22, 0.4); c.lineWidth = 0.8; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(si(i * 0.33) * R * 0.85, -Math.cos(i * 0.33) * R * 0.85); c.stroke(); } c.restore(); } },
    phong: { n: 6, dai: 175, goc: 0.95, buoc: 52, xoe: 0.9, go: '#4a2c22', la: (x, y, h, d) => { const s = 44 + r() * 20, k = r(), col = doc_(k < 0.5 ? '#b8221a' : k < 0.78 ? '#cf4419' : k < 0.93 ? '#de7422' : '#821622'), q = 0.42 + 0.7 * d; c.save(); c.translate(x, y); c.rotate(h + PI / 2); c.strokeStyle = rgb(col, q * 0.8); c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.4); c.stroke(); c.translate(0, -s * 0.38); c.scale(1, 0.75 + r() * 0.25); const g = c.createRadialGradient(0, 0, 2, 0, 0, s); g.addColorStop(0, rgb(col, q * 0.75)); g.addColorStop(1, rgb(col, q * 1.12)); c.fillStyle = g; for (let i = -3; i <= 3; i++) { c.save(); c.rotate(i * 0.5); leafPath(c, s * (1 - Math.abs(i) * 0.14), s * 0.18); c.fill(); c.strokeStyle = rgb(col, q * 0.5, 0.5); c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.8 * (1 - Math.abs(i) * 0.14)); c.stroke(); c.restore(); } c.restore(); } },
    phuongtim: { n: 7, dai: 175, goc: 0.75, buoc: 25, xoe: 1.05, go: '#54483c', la: (x, y, h, d, lop) => { if (!lop && r() < 0.35) { for (let i = 0; i < 5; i++) la(x + Math.cos(h) * i * 9, y + si(h) * i * 9, 20, 5, h + PI / 2 + (i % 2 ? 1 : -1), doc_('#6f8f48'), d + 0.2); return; } const R = 13 + r() * 7, col = chon(['#8a60c0', '#9a74d0', '#b092de', '#754cae']), q = 0.55 + 0.55 * d; c.save(); c.translate(x, y); c.rotate(h + PI / 2); const g = c.createLinearGradient(0, 0, 0, -R * 2.2); g.addColorStop(0, rgb(col, q * 0.7)); g.addColorStop(1, rgb(col, q * 1.16)); c.fillStyle = g; c.beginPath(); c.moveTo(-R * 0.16, 0); c.bezierCurveTo(-R * 0.7, -R * 0.8, -R * 0.35, -R * 1.5, -R * 0.85, -R * 2.1); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-R * 0.85 + (i + 0.5) * R * 0.425, -R * 2.6, -R * 0.85 + (i + 1) * R * 0.425, -R * 2.1); c.bezierCurveTo(R * 0.35, -R * 1.5, R * 0.7, -R * 0.8, R * 0.16, 0); c.fill(); c.restore(); } }
  };
  const canhHoa = (cf, tm, R0, nhuy, lc, tl) => (x, y, h, d) => { if (r() < tl) { la(x, y, 44, 12, h + PI / 2, doc_(lc), d); return; } for (let i = 0; i < 2; i++) hoa(x + Math.cos(h) * R0 * 0.8 + (r() - 0.5) * R0 * 1.3, y + si(h) * R0 * 0.8 + (r() - 0.5) * R0 * 1.3, R0 * (0.75 + r() * 0.5), d, chon(cf), doc_(tm), 5, nhuy); };
  NHANH.dao = { n: 7, dai: 175, goc: 0.8, buoc: 42, xoe: 1.1, go: '#443029', la: canhHoa(['#ec86a6', '#f2a2bb', '#e4749a'], '#b83260', 21, '#c8345e', '#7f9a4c', 0.09) };
  NHANH.mai = { n: 7, dai: 175, goc: 0.8, buoc: 44, xoe: 1.1, go: '#4d4032', la: canhHoa(['#f0b91c', '#f7ca38', '#e6a50c'], '#d8881a', 22, '#c06a1c', '#93a044', 0.2) };
  NHANH.anhdao = { n: 7, dai: 180, goc: 0.8, buoc: 31, xoe: 1.15, go: '#4a3630', la: canhHoa(['#f3c0cf', '#f7d2dd', '#edadc2', '#fae4ea'], '#dc84a2', 19, 'rgba(186,70,106,.55)', '#96764a', 0.05) };
  if (NHANH[kind]) for (let v = 0; v < 2; v++) { c.save(); c.beginPath(); c.rect(v * S, 0, S, S); c.clip(); c.translate(v * S, 0); nhanh({ ...NHANH[kind], ph: v * 2.1 + 0.6 }); c.restore(); }
  else if (kind === 'thong') {
    // nhành lá kim: cành giữa, cành phụ xoè chéo, kim ngắn mọc kín hai bên
    for (let v = 0; v < 2; v++) {
      c.save(); c.beginPath(); c.rect(v * S, 0, S, S); c.clip(); c.translate(v * S, 0);
      const nh = [[256, 510, 256 + (v ? 14 : -10), 50]]; for (let k = 0; k < 9; k++) { const y = 452 - k * 43, b = (k + v) % 2 ? 1 : -1, l = (70 + 150 * si(PI * (0.2 + 0.7 * (1 - k / 9)))) * (0.8 + r() * 0.35); nh.push([256, y, 256 + b * l * 0.82, Math.max(26, y - l * 0.6)]); }
      for (let p = 0; p < 3; p++) { nh.forEach((n, j) => { const L = Math.hypot(n[2] - n[0], n[3] - n[1]), m = Math.round(L / 4.2); if (p === 1) canh(n[0], n[1], n[2], n[3], j ? 3.4 : 6, '#5e4636'); const an0 = Math.atan2(n[3] - n[1], n[2] - n[0]); for (let i = 0; i < m; i++) { const t = (i + r()) / m, x = lerp(n[0], n[2], t), y = lerp(n[1], n[3], t), an = an0 + (r() < 0.5 ? 1 : -1) * (0.3 + r() * 0.65), l = 20 + r() * 13, k = 0.4 + p * 0.26 + r() * 0.16 + t * 0.14; c.strokeStyle = rgb(chon(['#3f5e3c', '#4a6b45', '#577a4e', '#6d8c58']), k); c.lineWidth = 2.1 + r() * 0.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * l, y + si(an) * l); c.stroke(); } }); }
      c.restore();
    }
  } else if (kind === 'lieu') {
    // bốn sợi rủ riêng, mỗi sợi rộng một phần tư ảnh
    for (let k = 0; k < 4; k++) {
      const x0 = 128 + k * 256, ph = r() * 6, X = (t) => x0 + si(ph + t * 4) * 20 * t;
      c.strokeStyle = '#77763f'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(X(i / 20), 2 + 500 * i / 20); c.stroke();
      for (let p = 0; p < 2; p++) for (let i = 0; i < 40; i++) { const t = (i + r() * 0.6) / 42, s = (i + p) % 2 ? 1 : -1; la(X(t), 2 + 470 * t, (58 + r() * 26) * (1 - t * 0.3), 7 + r() * 2.5, PI - s * (0.35 + r() * 0.55), chon(['#7c9a3e', '#8dab4a', '#a0b858', '#6b8a36']), 0.2 + p * 0.45 + r() * 0.35); }
    }
  }
else if (kind === 'tre') { for (let k = 0; k < 6; k++) canh(256, 60, 80 + r() * 350, 120 + r() * 200, 2.6, '#7a8a3a'); for (let k = 0; k < 66; k++) { const x = 60 + r() * 392, y = 40 + r() * 300; la(x, y, 84 + r() * 60, 6.5 + r() * 4, Math.PI + (r() - 0.5) * 1.7, doc_(['#5c7c36', '#6c8e40', '#86a24c', '#a0b45a'][Math.floor(r() * 4)]), k / 60); } }
  else if (kind === 'tudang') {
    // trái: ba chùm hoa rủ; góc phải dưới: đám lá kép
    for (let p = 0; p < 2; p++) for (let k = 0; k < 3; k++) { const x0 = 56 + k * 112, dai = 440; for (let i = 0; i < 230; i++) { const t = Math.pow(i / 230, 0.9), w = 40 * Math.pow(1 - t, 0.62) + 4, x = x0 + (r() * 2 - 1) * w, y = 22 + dai * t, R = 13 * (1 - t * 0.55), col = doc_(t > 0.72 ? '#6a4ac0' : ['#8a6ad8', '#a488ea', '#c0aaf6', '#e2d6fc'][Math.floor(r() * 4)]), q = 0.55 + p * 0.25 + 0.25 * r(); c.fillStyle = rgb(col, q); c.beginPath(); c.ellipse(x, y, R, R * 0.8, r() * 3, 0, TAU); c.fill(); c.fillStyle = rgb(col, q * 1.18); c.beginPath(); c.ellipse(x - R * 0.2, y - R * 0.3, R * 0.55, R * 0.4, r() * 3, 0, TAU); c.fill(); } }
    for (let k = 0; k < 90; k++) { const a = r() * TAU, q = Math.sqrt(r()) * 62; la(434 + Math.cos(a) * q, 432 + Math.sin(a) * q, 34, 9, r() * TAU, doc_(['#6a9438', '#80a848', '#5a842e'][k % 3]), k / 90); }
  }
  // Lan màu lá ra vùng trong suốt để mép lá không bị viền đen khi thu nhỏ
  const src = c.getImageData(0, 0, W, S), nen = document.createElement('canvas'); nen.width = W; nen.height = S; const b = nen.getContext('2d');
  for (const z of [8, 24, 64, 128, 256, 512]) { const tm = document.createElement('canvas'); tm.width = tm.height = z; const q = tm.getContext('2d'); q.drawImage(cv, 0, 0, z, z); if (z === 8) for (let k = 0; k < 5; k++) { b.drawImage(tm, -W * 0.5, -S * 0.5, W * 2, S * 2); } for (let k = 0; k < 4; k++) b.drawImage(tm, 0, 0, W, S); }
  const dst = b.getImageData(0, 0, W, S), D = new Uint8Array(W * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < W; i++) { const p = (j * W + i) * 4, q = ((S - 1 - j) * W + i) * 4, a = src.data[p + 3]; D[q] = a > 200 ? src.data[p] : dst.data[p]; D[q + 1] = a > 200 ? src.data[p + 1] : dst.data[p + 1]; D[q + 2] = a > 200 ? src.data[p + 2] : dst.data[p + 2]; D[q + 3] = a; }
  const t = new THREE.DataTexture(D, W, S, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t;
}
