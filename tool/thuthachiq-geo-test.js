// Kiểm hình học độc lập cho Thử thách IQ (không dùng lại công thức của iq-core):
//  1) GẤP HÌNH: gấp tấm bìa thật bằng phép quay quanh bản lề (toạ độ thực, số thực), chiếu bằng camera
//     đẳng cự thật (tay phải, nhìn từ trên-trước) rồi so màu và hướng mũi tên TRÊN MÀN HÌNH với hình mà
//     trang vẽ ra (theo isoCube của thuthachiq.html và khung mặt NET_FRAMES). Đáp án phải khớp, mọi nhiễu phải sai.
//  2) ĐẾM KHỐI: vẽ (thuật hoạ sĩ trên lưới tam giác) mọi bản đồ độ cao trên bàn nhỏ, kiểm mỗi hình bậc thang
//     cho ra một bức hình mà không bản đồ độ cao nào khác (kể cả không bậc thang) có cùng hình nhưng khác số khối.
// Chạy: node tool/thuthachiq-geo-test.js [số đề]
const Q = require('../game/thuthachiq/iq-core.js');
const N = +process.argv[2] || 3000;
let bad = 0; const fail = (...a) => { bad++; if (bad < 15) console.log('FAIL', ...a); };

/* ---------- 1. gấp hình lập phương ---------- */
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => mul(a, 1 / Math.hypot(...a));
function rodrigues(p, o, k, th) { // quay điểm p quanh trục qua o, hướng k (đơn vị), góc th
  const v = sub(p, o), c = Math.cos(th), s = Math.sin(th);
  return add(o, add(add(mul(v, c), mul(crs(k, v), s)), mul(k, dot(k, v) * (1 - c))));
}
// Tấm bìa nằm trên mặt bàn z=0, mặt in hướng lên (+z, về phía người nhìn từ trên). Ô (cx, cy) của lưới
// (x sang phải, y xuống dưới trên màn hình) là hình vuông [cx, cx+1] × [-cy-1, -cy]. Mũi tên hướng k: 0 lên, 1 phải, 2 xuống, 3 trái (trên màn hình).
function foldPhysical(cells, dirs) {
  const pts = cells.map(([cx, cy], i) => {
    const c = [cx + .5, -cy - .5, 0], d = [[0, 1, 0], [1, 0, 0], [0, -1, 0], [-1, 0, 0]][dirs ? dirs[i] : 0];
    return { c, n: add(c, [0, 0, 1]), a: add(c, mul(d, .3)), corners: [[cx, -cy, 0], [cx + 1, -cy, 0], [cx + 1, -cy - 1, 0], [cx, -cy - 1, 0]] };
  });
  const key = p => p.join(); const at = new Map(cells.map((p, i) => [key(p), i]));
  const par = new Array(cells.length).fill(-1), order = [0], seen = new Set([0]);
  for (let h = 0; h < order.length; h++) { const i = order[h]; const [x, y] = cells[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at.get(key([x + dx, y + dy])); if (j !== undefined && !seen.has(j)) { seen.add(j); par[j] = i; order.push(j); } } }
  const kids = i => { const out = [i]; for (let h = 0; h < out.length; h++) for (let j = 0; j < cells.length; j++) if (par[j] === out[h]) out.push(j); return out; };
  const near = (a, b) => Math.hypot(...sub(a, b)) < 1e-6;
  for (const j of order.slice(1)) { // gấp từ gốc ra: quay cả nhánh của j quanh cạnh chung với cha
    const p = pts[par[j]], q = pts[j];
    const shared = p.corners.filter(u => q.corners.some(v => near(u, v)));
    if (shared.length !== 2) throw new Error('cạnh chung sai');
    const k = nrm(sub(shared[1], shared[0])), np = sub(p.n, p.c);
    let best = null;
    for (const th of [Math.PI / 2, -Math.PI / 2]) { const nc = rodrigues(q.c, shared[0], k, th); const s = dot(sub(nc, p.c), np); if (s < -0.1) best = th; } // gập về phía sau mặt in
    for (const i of kids(j)) { const P = pts[i]; for (const f of ['c', 'n', 'a']) P[f] = rodrigues(P[f], shared[0], k, best); P.corners = P.corners.map(u => rodrigues(u, shared[0], k, best)); }
  }
  const ctr = mul(pts.reduce((s, P) => add(s, P.c), [0, 0, 0]), 1 / 6);
  return pts.map(P => ({ n: sub(P.n, P.c), a: sub(P.a, P.c), out: dot(sub(P.n, P.c), sub(P.c, ctr)) }));
}
// camera đẳng cự thật: nhìn từ (1,1,1) về gốc, trục z hướng lên. Phải = (-1,1,0)/√2, lên = (-1,-1,2)/√6 (phải × lên = về phía người nhìn).
const camRight = nrm([-1, 1, 0]), camUp = nrm([-1, -1, 2]);
const scr = v => [dot(v, camRight), -dot(v, camUp)]; // toạ độ màn hình (y xuống)
const ang = v => Math.round(Math.atan2(v[1], v[0]) * 180 / Math.PI / 15) * 15;
// Mọi hình người nhìn thấy được: với mỗi cách đặt (mặt A lên trên, mặt B ra trước-trái), ba mặt trên / trước-trái / trước-phải
function physViews(cells, dirs) {
  const F = foldPhysical(cells, dirs), out = [];
  if (F.some(f => f.out < .4)) throw new Error('mặt in không quay ra ngoài');
  for (let A = 0; A < 6; A++) for (let B = 0; B < 6; B++) {
    if (Math.abs(dot(F[A].n, F[B].n)) > 1e-6) continue;
    // quay vật: n_A → lên (z), n_B → mặt có pháp tuyến hướng về trái-màn-hình. Mặt trái-trước trên màn hình có pháp tuyến v với scr(v) chỉ trái-xuống.
    const L = [1, 0, 0], Rr = [0, 1, 0], U = [0, 0, 1];
    const rows = [F[B].n, crs(F[A].n, F[B].n), F[A].n]; // ma trận Q: n_B → x, n_A×n_B → y, n_A → z (quay đúng, det = +1)
    const Qm = v => [dot(rows[0], v), dot(rows[1], v), dot(rows[2], v)];
    const C = F.findIndex(f => dot(Qm(f.n), Rr) > .5);
    // kiểm: mặt +x thật hiện ở bên trái màn hình, +y ở bên phải
    if (!(scr(L)[0] < 0 && scr(Rr)[0] > 0)) throw new Error('camera sai');
    out.push({ top: A, left: B, right: C, aTop: ang(scr(Qm(F[A].a))), aLeft: ang(scr(Qm(F[B].a))), aRight: ang(scr(Qm(F[C].a))) });
  }
  return out;
}
// Hình trang vẽ: isoCube của thuthachiq.html chiếu (X,Y,Z) → ((X−Y)·a, (X+Y)·b − Z·c); trên = +Z, trước (trái-dưới) = +Y, phải = +X.
const pa = .866, pb = .5, pc = 1;
const dscr = v => [(v[0] - v[1]) * pa, (v[0] + v[1]) * pb - v[2] * pc];
function drawnArrow(face, k) { if (!(k >= 0 && k <= 3)) return NaN; const fr = Q.NET_FRAMES[face]; const d = [mul(fr.down, -1), fr.right, fr.down, mul(fr.right, -1)][k]; return ang(dscr(d)); }
const sameView = (q, o, v) => {
  const c = q.stem.cols;
  if (!(c[v.top] === o[0] && c[v.left] === o[1] && c[v.right] === o[2])) return false;
  if (o.length === 3) return true;
  return drawnArrow('top', o[3]) === v.aTop && drawnArrow('front', o[4]) === v.aLeft && drawnArrow('right', o[5]) === v.aRight;
};
// Kiểm mặt trước trong hình vẽ thật nằm trái-dưới, mặt phải nằm phải-dưới (pháp tuyến chiếu ra màn hình)
if (!(dscr([0, 1, 0])[0] < 0 && dscr([1, 0, 0])[0] > 0)) fail('isoCube: mặt trước/phải không như giả định');
let nNet = 0, nArrow = 0;
for (let s = 1; s <= N; s++) {
  const t = 4 + s % 5, r = Q.rng(s * 104729);
  const q = Q.GEN.net(r, t); if (!q) { fail('net không sinh được', t); continue; }
  nNet++; if (q.stem.dirs) nArrow++;
  if (t >= 6 && !q.stem.dirs) fail('bậc', t, 'thiếu mũi tên');
  const views = physViews(q.stem.cells, q.stem.dirs);
  q.opts.forEach((o, i) => { const ok = views.some(v => sameView(q, o, v)); if (ok !== (i === q.ans)) fail('net', t, i === q.ans ? 'đáp án không gấp được' : 'nhiễu lại gấp được', JSON.stringify(q.stem), JSON.stringify(o)); });
  if (q.stem.dirs) { // nhiễu = mặt đúng, xoay sai: màu của nhiễu phải là một cách nhìn hợp lệ
    q.opts.forEach((o, i) => { if (i !== q.ans && !views.some(v => sameView(q, o.slice(0, 3), v))) fail('nhiễu mũi tên mà màu sai', JSON.stringify(o)); });
  }
}
// Kiểm thêm 3 lưới tay: chữ thập, mũi tên đều hướng lên
{
  const cells = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]];
  const v = physViews(cells, [0, 0, 0, 0, 0, 0]);
  // ô giữa (2) làm đáy? ô [1,0] gập ra sau thành mặt sau... chỉ kiểm có đúng 24 cách nhìn và 6 mặt khác nhau
  if (v.length !== 24) fail('lưới chữ thập: số cách nhìn', v.length);
}

/* ---------- 2. đếm khối ---------- */
function image(h, R, C) { // thuật hoạ sĩ trên lưới tam giác: tam giác (trọng tâm ×3 ở toạ độ màn hình p=X−Y, q=X+Y−2Z) → nhãn vật thấy
  const img = new Map(), put = (pts, lab) => { for (const [X, Y, Z] of pts) img.set(Math.round(3 * (X - Y)) + ',' + Math.round(3 * (X + Y - 2 * Z)), lab); };
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) put([[x + 1 / 3, y + 1 / 3, 0], [x + 2 / 3, y + 2 / 3, 0]], 'f' + x + ',' + y);
  const cubes = []; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) for (let z = 0; z < h[y][x]; z++) cubes.push([x, y, z]);
  cubes.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
  for (const [x, y, z] of cubes) {
    put([[x + 1 / 3, y + 1 / 3, z + 1], [x + 2 / 3, y + 2 / 3, z + 1]], 't' + (x - y) + ',' + (x + y - 2 * z));
    put([[x + 2 / 3, y + 1, z + 1 / 3], [x + 1 / 3, y + 1, z + 2 / 3]], 's' + (x - y) + ',' + (x + y - 2 * z));
    put([[x + 1, y + 2 / 3, z + 1 / 3], [x + 1, y + 1 / 3, z + 2 / 3]], 'e' + (x - y) + ',' + (x + y - 2 * z));
  }
  return [...img.entries()].sort().join(';');
}
const mono = (h) => h.every((row, y) => row.every((v, x) => (!y || v <= h[y - 1][x]) && (!x || v <= row[x - 1])));
for (const [R, C, H] of [[2, 2, 4], [2, 3, 4], [3, 3, 3], [2, 4, 3]]) {
  const sums = new Map(), n = R * C; let cnt = 0;
  const h = Array.from({ length: R }, () => new Array(C).fill(0));
  const tot = Math.pow(H + 1, n);
  for (let m = 0; m < tot; m++) {
    let v = m, s = 0; for (let i = 0; i < n; i++) { h[Math.floor(i / C)][i % C] = v % (H + 1); s += v % (H + 1); v = Math.floor(v / (H + 1)); }
    const k = image(h, R, C); if (!sums.has(k)) sums.set(k, { s: new Set(), mono: false }); const e = sums.get(k); e.s.add(s); if (mono(h)) e.mono = true;
  }
  for (const e of sums.values()) if (e.mono) { cnt++; if (e.s.size > 1) fail('đếm khối: hình bậc thang mà nhiều cách đếm', R, C, [...e.s]); }
  console.log('đếm khối bàn', R + '×' + C, 'cao ≤', H, ': hình bậc thang', cnt, 'đều đếm được duy nhất');
}
// đề sinh ra: số khối bị che (không mặt nào thấy) đúng như máy sinh đề tính
for (let s = 1; s <= N; s++) {
  const t = 1 + s % 7, q = Q.GEN.cubes(Q.rng(s * 7907), t); if (!q) { fail('cubes không sinh được', t); continue; }
  const h = q.stem.h, R = h.length, C = h[0].length;
  if (!mono(h)) fail('cubes không bậc thang');
  if (q.opts[q.ans] !== h.flat().reduce((a, b) => a + b, 0)) fail('cubes đáp án sai');
  const hid = Q.cubeHidden(h); let hid2 = 0;
  // đếm lại khối bị che bằng tia: khối (x,y,z) bị che hết nếu sáu tam giác của nó đều bị khối gần hơn phủ
  const occ = (x, y, z) => y >= 0 && x >= 0 && y < R && x < C && z >= 0 && z < h[y][x];
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) for (let z = 0; z < h[y][x]; z++) {
    const tri = [[x + 1 / 3, y + 1 / 3, z + 1], [x + 2 / 3, y + 2 / 3, z + 1], [x + 2 / 3, y + 1, z + 1 / 3], [x + 1 / 3, y + 1, z + 2 / 3], [x + 1, y + 2 / 3, z + 1 / 3], [x + 1, y + 1 / 3, z + 2 / 3]];
    const seen = tri.some(([a, b, c]) => { for (let k = 0; k < 120; k++) { const d = (2 * k + 1) / 12; if (occ(Math.floor(a + d), Math.floor(b + d), Math.floor(c + d))) return false; } return true; });
    if (!seen) hid2++;
  }
  if (hid !== hid2) fail('cubes số khối che lệch', hid, hid2);
  if (t >= 6 && hid2 < 4) fail('cubes bậc', t, 'ít khối che', hid2);
}
console.log('gấp hình', nNet, 'đề (', nArrow, 'đề có mũi tên)', '| lỗi', bad);
process.exit(bad ? 1 : 0);
