/* Người giữ cửa: mọi hình kính. Toạ độ tính theo ô (1 = một ô). Không có ảnh, tất cả vẽ bằng đường cong. */
(function () {
'use strict';
const NGC = window.NGC = window.NGC || {}, TAU = Math.PI * 2;
NGC.xucxac = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const P = f => { const p = new Path2D(); f(p); return p; }, tron = (x, y, r) => P(p => p.arc(x, y, r, 0, TAU)), hop = (x, y, w, h) => P(p => p.rect(x, y, w, h));
const pha = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
NGC.pha = pha;

/* Sáu canh giờ, mỗi canh một bộ kính. xa/xb: ánh sáng sau kính khi thời gian xuôi (trên, dưới); ya/yb: khi thời gian ngược */
NGC.CANH = [
  { ten: 'Có vay có trả', troi: ['#3a2a78', '#5a2f86', '#7c3a86', '#a14a78'], duoi: ['#7a2f52', '#5b2748', '#8f3f4a'], vien: ['#c9302c', '#e8a02a', '#274a9c'], san: ['#d9d3c0', '#cfcab6', '#e2dcc8'], xa: [1.02, .66, .62], xb: [1.25, .78, .42], ya: [.34, .52, 1.05], yb: [.40, .74, 1.16] },
  { ten: 'Người đi sau', troi: ['#1d3a8a', '#27509f', '#1a2f74', '#3565ad'], duoi: ['#1f5c74', '#174862', '#2a7280'], vien: ['#e0a021', '#1f7f5c', '#b3262f'], san: ['#d2d8d0', '#c6cfc6', '#dde2da'], xa: [.72, .74, .92], xb: [1.05, .86, .58], ya: [.26, .52, 1.12], yb: [.30, .78, 1.10] },
  { ten: 'Hai ổ khoá', troi: ['#14595c', '#1a6e66', '#0f474f', '#2c8573'], duoi: ['#2f6b3c', '#1f5533', '#4a7c3a'], vien: ['#d9822b', '#7a2352', '#d8c23c'], san: ['#d6d8c4', '#cacdb6', '#e0e2cf'], xa: [.70, .92, .74], xb: [1.10, .92, .52], ya: [.24, .60, 1.06], yb: [.28, .84, 1.08] },
  { ten: 'Kính hai màu', troi: ['#4a2280', '#5d2c96', '#381a66', '#7a3fa6'], duoi: ['#6a2468', '#4f1c58', '#87306a'], vien: ['#2f86c4', '#e6b52f', '#c2356b'], san: ['#d8d0dc', '#ccc4d2', '#e2dae6'], xa: [.88, .64, 1.02], xb: [1.18, .76, .62], ya: [.34, .46, 1.16], yb: [.36, .72, 1.18] },
  { ten: 'Cửa sập', troi: ['#5c1f2e', '#77283a', '#481826', '#96384a'], duoi: ['#6e3a1e', '#542a18', '#8a5024'], vien: ['#e3b23a', '#2a5a7a', '#8a1f2b'], san: ['#ddd2c2', '#d1c5b3', '#e6dccd'], xa: [1.06, .62, .52], xb: [1.28, .80, .40], ya: [.30, .50, 1.10], yb: [.34, .74, 1.14] },
  { ten: 'Gần sáng', troi: ['#2b4a92', '#5b6fb4', '#8f7fb8', '#c98a96'], duoi: ['#c2705c', '#a3506a', '#dca05a'], vien: ['#f0c04a', '#3a6fae', '#cf4a5a'], san: ['#e0dccc', '#d5d0be', '#e8e4d6'], xa: [1.02, .80, .78], xb: [1.42, .96, .58], ya: [.38, .60, 1.16], yb: [.46, .82, 1.20] },
];
NGC.MAU = { xuoi: { ao: ['#e2701c', '#f7a823', '#c94f16'], mu: '#ef8a1e', khan: '#b3231f', quang: ['#f6dc8a', '#f0c04e'], den: '#fff0a8' }, nguoc: { ao: ['#1c55c0', '#3d8fe6', '#163c96'], mu: '#2a6fd6', khan: '#25b0b8', quang: ['#cfe4f4', '#9cc4e6'], den: '#c8f2ff' } };
NGC.KHOA = { A: ['#1f9a58', '#57d489'], B: ['#cf2f86', '#ff86c0'], C: ['#7040d8', '#b99bff'], X: ['#8a94a6', '#e2e8f2'], Y: ['#9a8a5c', '#f0e2b0'] };

/* ---------- dấu của từng ổ khoá: khác hình, không chỉ khác màu ---------- */
NGC.dau = function (c, x, y, r) {
  return P(p => {
    if (c === 'A') { p.moveTo(x, y - r); p.lineTo(x + r * .82, y); p.lineTo(x, y + r); p.lineTo(x - r * .82, y); p.closePath(); }
    else if (c === 'B') { p.moveTo(x, y - r * .95); p.lineTo(x + r * .95, y + r * .72); p.lineTo(x - r * .95, y + r * .72); p.closePath(); }
    else if (c === 'C') { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; p.moveTo(x + Math.cos(a) * r * .5 + r * .46, y + Math.sin(a) * r * .5); p.arc(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, r * .46, 0, TAU); } }
    else { for (const d of [-.62, .14]) { const t = y + r * d; p.moveTo(x - r * .9, t - r * .12); p.lineTo(x, t + r * .42); p.lineTo(x + r * .9, t - r * .12); p.lineTo(x + r * .9, t + r * .34); p.lineTo(x, t + r * .88); p.lineTo(x - r * .9, t + r * .34); p.closePath(); } }
  });
};
const sao = (x, y, r, g) => P(p => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + (g || 0), q = i % 2 ? r * .26 : r; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); });
NGC.sao = sao;

/* ---------- vòm nhọn của cửa sổ ---------- */
const vomDiem = (x0, y0, x1, y1, vai, u) => { // u 0..1 đi từ góc dưới trái lên đỉnh rồi xuống góc dưới phải
  const cx = (x0 + x1) / 2, h = y1 - vai, a = Math.max(1, (vai - y0)), L = h, C = Math.hypot(cx - x0, a) * 1.1, tong = 2 * (L + C); let s = u * tong; const bez = t => { const k = 1 - t, X = [x0, x0, cx - (cx - x0) * .42, cx], Y = [vai, vai - a * .56, y0 + a * .16, y0]; return [k * k * k * X[0] + 3 * k * k * t * X[1] + 3 * k * t * t * X[2] + t * t * t * X[3], k * k * k * Y[0] + 3 * k * k * t * Y[1] + 3 * k * t * t * Y[2] + t * t * t * Y[3]]; };
  if (s <= L) return [x0, y1 - s]; s -= L; if (s <= C) return bez(s / C); s -= C; if (s <= C) { const q = bez(1 - s / C); return [x0 + x1 - q[0], q[1]]; } s -= C; return [x1, vai + s];
};
const vom = (x0, y0, x1, y1, vai) => P(p => { const cx = (x0 + x1) / 2, a = vai - y0; p.moveTo(x0, y1); p.lineTo(x0, vai); p.bezierCurveTo(x0, vai - a * .56, cx - (cx - x0) * .42, y0 + a * .16, cx, y0); p.bezierCurveTo(cx + (cx - x0) * .42, y0 + a * .16, x1, vai - a * .56, x1, vai); p.lineTo(x1, y1); p.closePath(); });
NGC.vom = vom;

/* ---------- tường đá quanh cửa sổ ---------- */
NGC.veDa = function (T, W, H, hat) {
  const R = NGC.xucxac(hat || 5), x = T.x; T.xoa('#1b1c26', 1); T.mt(T.w / W, 0, 0, T.h / H, 0, 0); let y = -8, le = 0;
  while (y < H) { const h = 34 + R() * 16; let u = -((le++ % 2) * 40 + R() * 24); while (u < W) { const w = 62 + R() * 48, k = R(); x.fillStyle = pha('#1a1b25', k > .5 ? '#2a2a36' : '#14151d', .35 + R() * .5); x.beginPath(); x.roundRect(u + 1.2, y + 1.2, w - 2.4, h - 2.4, 4); x.fill(); x.strokeStyle = 'rgba(150,155,185,.07)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(u + 5, y + 2.4); x.lineTo(u + w - 6, y + 2.4); x.stroke(); u += w; } y += h; }
};

/* ---------- cả cửa sổ cho một tầng ----------
   L: {W, H, s, bx, by, w, h, x0, y0, x1, y1, vai, dai:{x,y,w,h}} đơn vị px màn hình */
NGC.veCuaSo = function (T, L, B, canh, hat) {
  const R = NGC.xucxac(hat || 1), C = NGC.CANH[canh], s = L.s, day = Math.max(9, Math.min(14, L.W * .032));
  NGC.veDa(T, L.W, L.H, 5);
  // bệ đá lõm quanh vòm
  { const g = T.x; g.lineWidth = 15; g.strokeStyle = '#2e2f3c'; g.stroke(vom(L.x0 - 5, L.y0 - 7, L.x1 + 5, L.y1 + 5, L.vai)); g.lineWidth = 6; g.strokeStyle = '#0d0e14'; g.stroke(vom(L.x0 - 2, L.y0 - 3, L.x1 + 2, L.y1 + 2, L.vai)); }
  const ngoai = [L.x0, L.y0, L.x1, L.y1, L.vai], trong = [L.x0 + day, L.y0 + day * 1.5, L.x1 - day, L.y1 - day, L.vai];
  // dải kính viền: từng mảnh nhỏ xen màu
  const so = { vien: 2 }, n = Math.round((L.y1 - L.y0) * 2 / 27) * 1; const mep = [];
  for (let i = 0; i < n; i++) mep.push([vomDiem(...ngoai, i / n), vomDiem(...ngoai, (i + 1) / n), vomDiem(...trong, (i + 1) / n), vomDiem(...trong, i / n)]);
  const m2 = Math.round((L.x1 - L.x0) / 27); for (let i = 0; i < m2; i++) { const a = L.x0 + (L.x1 - L.x0) * i / m2, b = L.x0 + (L.x1 - L.x0) * (i + 1) / m2, k = z => trong[0] + (z - L.x0) / (L.x1 - L.x0) * (trong[2] - trong[0]); mep.push([[a, L.y1], [b, L.y1], [k(b), trong[3]], [k(a), trong[3]]]); }
  mep.forEach((q, i) => { const p = P(g => { q.forEach((z, j) => g[j ? 'lineTo' : 'moveTo'](z[0], z[1])); g.closePath(); }), mau = C.vien[i % 3]; T.kinh(p, pha(mau, R() > .5 ? '#ffffff' : '#000000', R() * .13), so.vien + i % 6); T.chi(p, 2.2); if (i % 3 === 1) { const x = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, y = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4; T.net(tron(x, y, 2.6), 1, .8); } });
  // nền: từng ô tường và phần vòm thành mảnh kính lệch
  T.luu().cat(vom(...trong));
  const i0 = Math.floor((L.x0 - L.bx) / s) - 1, i1 = Math.ceil((L.x1 - L.bx) / s) + 1, j0 = Math.floor((L.y0 - L.by) / s) - 1, j1 = Math.ceil((L.y1 - L.by) / s) + 1;
  const O = (i, j) => B && i >= 0 && j >= 0 && i < B.w && j < B.h ? B.o[j * B.w + i] : '#', sanO = (i, j) => !NGC.dac(O(i, j)), vat = (i, j) => O(i, j) !== '#';
  const V = {}, dinh = (i, j) => { const k = i + ',' + j; if (V[k]) return V[k]; const gan = vat(i, j) || vat(i - 1, j) || vat(i, j - 1) || vat(i - 1, j - 1), g = gan ? 0 : .22; return V[k] = [L.bx + (i + (R() - .5) * 2 * g) * s, L.by + (j + (R() - .5) * 2 * g) * s]; };
  const manh = [], da = {}; const yT = L.y0, yD = L.y1;
  const mauNen = (x, y) => { const k = Math.max(0, Math.min(1, (y - yT) / (yD - yT))), t = C.troi, d = C.duoi, r = R(); let c = k < .62 ? pha(t[Math.floor(r * 3)], t[3], Math.max(0, k - .25) * 1.1) : pha(d[Math.floor(r * d.length)], t[2], Math.max(0, .8 - k) * 2); return pha(c, R() > .5 ? '#ffffff' : '#000000', R() * .16); };
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { if (vat(i, j) || da[i + ',' + j]) continue; const a = dinh(i, j), b = dinh(i + 1, j), c = dinh(i + 1, j + 1), d = dinh(i, j + 1), r = R(); let q = [a, b, c, d];
    if (r < .24 && !vat(i + 1, j) && !da[i + 1 + ',' + j] && i + 1 < i1) { da[i + 1 + ',' + j] = 1; q = [a, b, dinh(i + 2, j), dinh(i + 2, j + 1), c, d]; manh.push(q); }
    else if (r < .44 && !vat(i, j + 1) && j + 1 < j1) { da[i + ',' + (j + 1)] = 1; q = [a, b, c, dinh(i + 1, j + 2), dinh(i, j + 2), d]; manh.push(q); }
    else if (r < .60) { manh.push([a, b, c]); manh.push([a, c, d]); } else if (r < .74) { manh.push([a, b, d]); manh.push([b, c, d]); } else manh.push(q); }
  manh.forEach((q, i) => { const p = P(g => { q.forEach((z, j) => g[j ? 'lineTo' : 'moveTo'](z[0], z[1])); g.closePath(); }), x = q.reduce((a, z) => a + z[0], 0) / q.length, y = q.reduce((a, z) => a + z[1], 0) / q.length; T.kinh(p, mauNen(x, y), 10 + i % 24);
    const r = R(); if (q.length > 3 && y < L.by + s * L.h * .8 && r < .34) { const k = sao(x + (R() - .5) * s * .2, y + (R() - .5) * s * .2, s * (.10 + R() * .13), 0); T.x.fillStyle = '#ffe9a6'; T.x.fill(k); T.net(k, .9, .5); }
    else if (q.length > 3 && r > .66) { // cành lá vẽ đen
      const g0 = R() * TAU, r0 = s * .3; T.net(P(g => { g.moveTo(x - Math.cos(g0) * r0, y - Math.sin(g0) * r0); g.quadraticCurveTo(x + Math.sin(g0) * r0 * .5, y - Math.cos(g0) * r0 * .5, x + Math.cos(g0) * r0, y + Math.sin(g0) * r0); }), 1.1, .5); for (let k = -1; k <= 1; k++) for (const e of [-1, 1]) { const u = x + Math.cos(g0) * r0 * k * .6, v = y + Math.sin(g0) * r0 * k * .6; T.luu().doi(u, v).xoay(g0 + e * 1).to(P(g => g.ellipse(s * .075, 0, s * .075, s * .03, 0, 0, TAU)), .42).tra(); } }
    T.chi(p, 2.6); });
  // sàn và đồ vật gắn cố định
  if (B) {
    for (let j = 0; j < B.h; j++) for (let i = 0; i < B.w; i++) { const c = O(i, j); if (c === '#') continue; const x = L.bx + i * s, y = L.by + j * s, id = NGC.soO(B, j * B.w + i); T.luu().doi(x, y).ti(s); NGC.veO(T, c, id, C, R); T.tra(); }
    // chì giữa sàn và tường dày hơn giữa hai ô sàn
    for (let j = 0; j < B.h; j++) for (let i = 0; i < B.w; i++) { if (!vat(i, j)) continue; const x = L.bx + i * s, y = L.by + j * s, canhO = [[i, j - 1, x, y, x + s, y], [i + 1, j, x + s, y, x + s, y + s], [i, j + 1, x, y + s, x + s, y + s], [i - 1, j, x, y, x, y + s]];
      for (const [a, b, u, v, e, f] of canhO) { const q = vat(a, b), day2 = !q || !sanO(i, j) !== !sanO(a, b); if (q && !day2 && (a < i || b < j)) continue; if (q && day2 && !sanO(i, j)) continue; T.chi(P(g => { g.moveTo(u, v); g.lineTo(e, f); }), day2 ? 5.4 : 2.6); } }
    for (let j = 0; j <= B.h; j++) for (let i = 0; i <= B.w; i++) if (sanO(i, j) || sanO(i - 1, j) || sanO(i, j - 1) || sanO(i - 1, j - 1)) T.moi(L.bx + i * s, L.by + j * s, 4.6);
  }
  T.tra(); T.chi(vom(...trong), 4); T.chi(vom(...ngoai), 6.5);
  return so;
};
// số mảnh kính của một ô trên bàn: 40.. (đủ cho 72 ô, mỗi ô hai số: nền ô và phần sáng của đồ vật)
NGC.soO = (B, i) => 40 + i, NGC.soVat = (B, i) => 120 + i;

/* ---------- từng loại ô ---------- */
NGC.veO = function (T, c, id, C, R) {
  const vuong = hop(0, 0, 1, 1), vat = id + 80, X = T.x;
  const nen = m => { T.kinh(vuong, pha(m, R() > .5 ? '#ffffff' : '#7a7a70', R() * .1), id); };
  if (c === 'M') { // gương: vòm nhỏ, khung vàng từng đốt
    T.kinh(vuong, C.troi[0], id); const v = (k) => P(p => { const a = .5 - k, d = .95 - (.5 - .44) + (.44 - k) * .2; p.moveTo(a, .97 - (.44 - k)); p.lineTo(a, .42); p.bezierCurveTo(a, .18, .5 - k * .4, .1 + (.44 - k) * 1.1, .5, .03 + (.44 - k)); p.bezierCurveTo(.5 + k * .4, .1 + (.44 - k) * 1.1, 1 - a, .18, 1 - a, .42); p.lineTo(1 - a, .97 - (.44 - k)); p.closePath(); void d; });
    T.kinh(v(.44), '#d9a531', vat); const g = X.createLinearGradient(.2, .1, .8, .95); g.addColorStop(0, '#f2f8fc'); g.addColorStop(.45, '#a9c9de'); g.addColorStop(1, '#5d86ac'); T.kinh(v(.335), g, id); T.chi(v(.335), .05); T.chi(v(.44), .055);
    for (const [a, b, e, f] of [[.06, .42, .165, .42], [.94, .42, .835, .42], [.06, .7, .165, .7], [.94, .7, .835, .7], [.5, .03, .5, .14], [.2, .17, .28, .25], [.8, .17, .72, .25]]) T.chi(P(p => { p.moveTo(a, b); p.lineTo(e, f); }), .038);
    T.net(P(p => { p.moveTo(.27, .44); p.quadraticCurveTo(.30, .30, .40, .24); p.moveTo(.27, .55); p.lineTo(.27, .50); }), .022, .35); return; }
  if (c === '>' || c === '<') { // lối ra: cổng vòm có mặt trời hoặc trăng khuyết
    const nong = c === '>'; T.kinh(vuong, pha(C.troi[1], '#000000', .25), id);
    const v = k => P(p => { const a = .5 - k; p.moveTo(a, .98); p.lineTo(a, .48); p.bezierCurveTo(a, .2, .5 - k * .45, .06 + (.46 - k), .5, .02 + (.46 - k)); p.bezierCurveTo(.5 + k * .45, .06 + (.46 - k), 1 - a, .2, 1 - a, .48); p.lineTo(1 - a, .98); p.closePath(); });
    T.kinh(v(.46), nong ? '#b8541a' : '#1e3f94', id); T.luu().cat(v(.36));
    for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 9, b = a + Math.PI / 9; T.kinh(P(p => { p.moveTo(.5, .74); p.lineTo(.5 + Math.cos(a) * 1.2, .74 + Math.sin(a) * 1.2); p.lineTo(.5 + Math.cos(b) * 1.2, .74 + Math.sin(b) * 1.2); p.closePath(); }), nong ? (i % 2 ? '#f7a01e' : '#ffd45a') : (i % 2 ? '#2f7be0' : '#7cc4f4'), vat); }
    for (let i = 1; i < 9; i++) { const a = Math.PI + i * Math.PI / 9; T.chi(P(p => { p.moveTo(.5, .74); p.lineTo(.5 + Math.cos(a) * 1.2, .74 + Math.sin(a) * 1.2); }), .026); }
    T.kinh(hop(0, .74, 1, .3), nong ? '#a3451a' : '#17377f', id); T.kinh(tron(.5, .74, .19), nong ? '#fff0b0' : '#dff1ff', vat);
    if (!nong) T.kinh(P(p => { p.arc(.57, .69, .15, 0, TAU); }), '#4f9ae6', vat); else T.net(P(p => { p.arc(.5, .74, .125, Math.PI, TAU); }), .02, .4);
    T.chi(tron(.5, .74, .19), .036); T.chi(P(p => { p.moveTo(0, .74); p.lineTo(1, .74); p.moveTo(.2, .86); p.lineTo(.8, .86); }), .034); T.tra(); T.chi(v(.36), .046); T.chi(v(.46), .05); return; }
  const m = C.san[Math.floor(R() * 3)];
  if (c === '+' || c === '-') { const n = c === '+'; T.kinh(vuong, n ? '#f0a02c' : '#3f8fe0', id); T.kinh(hop(.16, .16, .68, .68), n ? '#ffcf5e' : '#8fd0f8', id); T.chi(hop(.16, .16, .68, .68), .036); T.chi(P(p => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { p.moveTo(a, b); p.lineTo(a ? .84 : .16, b ? .84 : .16); } }), .034);
    if (n) { T.net(tron(.5, .5, .12), .032, .8); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; T.net(P(p => { p.moveTo(.5 + Math.cos(a) * .17, .5 + Math.sin(a) * .17); p.lineTo(.5 + Math.cos(a) * .25, .5 + Math.sin(a) * .25); }), .032, .8); } } else T.to(P(p => { p.arc(.5, .5, .2, .6, TAU - .6 + .0, false); p.arc(.6, .5, .155, TAU - .95, .95, true); p.closePath(); }), .72); return; }
  nen(m); T.net(hop(.09, .09, .82, .82), .014, .22);
  if (NGC.laNut(c) || NGC.laNutSap(c)) { const K = c.toUpperCase(), q = NGC.KHOA[K]; T.kinh(tron(.5, .5, .4), pha(q[0], '#000000', .32), vat); T.kinh(tron(.5, .5, .285), q[0], vat); T.kinh(NGC.dau(K, .5, .5, .175), q[1], vat); T.chi(tron(.5, .5, .4), .05); T.chi(tron(.5, .5, .285), .036); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16; T.chi(P(p => { p.moveTo(.5 + Math.cos(a) * .285, .5 + Math.sin(a) * .285); p.lineTo(.5 + Math.cos(a) * .4, .5 + Math.sin(a) * .4); }), .03); } T.net(NGC.dau(K, .5, .5, .185), .026, .85); return; }
  const r = R(); if (r < .3) { const g = P(p => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + Math.PI / 4; p.moveTo(.5, .5); p.ellipse(.5 + Math.cos(a) * .09, .5 + Math.sin(a) * .09, .085, .045, a, 0, TAU); } }); T.net(g, .013, .26); }
  else if (r < .5) T.net(P(p => { p.moveTo(.5, .3); p.lineTo(.7, .5); p.lineTo(.5, .7); p.lineTo(.3, .5); p.closePath(); }), .014, .2);
};

/* ---------- cửa: hai cánh kính, k = 0 đóng, 1 mở ---------- */
NGC.veCua = function (T, c, k, nut) {
  const q = NGC.KHOA[c], w = .5 * (1 - k * .8), sap = c === 'X' || c === 'Y'; // vẽ trong ô 1x1
  for (const e of [0, 1]) { const x0 = e ? 1 - w : 0; T.luu(); T.cat(hop(x0, 0, w, 1)); const g = T.x.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, pha(q[0], q[1], .25)); g.addColorStop(1, pha(q[0], '#000000', .22)); T.kinh(hop(x0, 0, w, 1), g, 0);
    T.kinh(hop(x0, .0, w, .13), pha(q[0], '#000000', .4), 0); T.kinh(hop(x0, .87, w, .13), pha(q[0], '#000000', .4), 0); T.chi(P(p => { p.moveTo(x0, .13); p.lineTo(x0 + w, .13); p.moveTo(x0, .87); p.lineTo(x0 + w, .87); }), .036);
    if (sap) T.chi(P(p => { for (const y of [.32, .5, .68]) { p.moveTo(x0, y); p.lineTo(x0 + w, y); } }), .03); else T.chi(P(p => { const a = e ? x0 : x0 + w, b = e ? x0 + w : x0; p.moveTo(a, .13); p.lineTo(b, .5); p.lineTo(a, .87); }), .028); T.tra(); T.chi(hop(x0 + .012, .012, w - .024, .976), .05); }
  if (k < .55) { const a = 1 - k / .55, r = .23 * (.5 + a * .5); T.kinh(tron(.5, .5, r), pha(q[0], '#000000', .55), 0); T.kinh(NGC.dau(c, .5, .5, r * .66), q[1], 0); T.chi(tron(.5, .5, r), .046); T.net(NGC.dau(c, .5, .5, r * .7), .022, .8); }
  if (sap && k >= .55) { const q_ = NGC.dau(c, .5, .5, .21); T.kinh(q_, q[1], 0); T.chi(q_, .03); T.chi(hop(.2, .2, .6, .6), .022); }
  void nut;
};
// vết rạn khi cửa bị mượn lối: chì đỏ toả từ giữa ra
NGC.veRan = function (T) {
  const R = NGC.xucxac(77), p = P(g => { for (let i = 0; i < 9; i++) { let a = i * TAU / 9 + (R() - .5) * .4, x = .5, y = .5; g.moveTo(x, y); const n = 3 + (R() * 2 | 0); for (let k = 0; k < n; k++) { a += (R() - .5) * .9; const l = .11 + R() * .08; x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); if (R() < .4) { g.lineTo(x + Math.cos(a + 1) * .09, y + Math.sin(a + 1) * .09); g.moveTo(x, y); } } } });
  T.luu().cat(hop(.03, .03, .94, .94)); T.x.globalAlpha = .62; T.x.fillStyle = '#c3121c'; T.x.fillRect(0, 0, 1, 1); T.x.globalAlpha = 1; T.x.lineWidth = .085; T.x.strokeStyle = '#ff5a48'; T.x.stroke(p); T.x.lineWidth = .03; T.x.strokeStyle = '#ffd9b0'; T.x.stroke(p); T.y.globalAlpha = .62; T.y.fillStyle = 'rgb(0,0,0)'; T.y.fillRect(0, 0, 1, 1); T.y.globalAlpha = 1; T.tra();
};
// mũi tên chỉ bước kế và vòng tròn đứng chờ
NGC.veMui = function (T, cho) {
  const v = tron(.5, .5, .34); T.kinh(v, '#1c8a5a', 0); T.kinh(tron(.5, .5, .26), '#7df0b4', 0); T.chi(v, .055);
  T.to(cho ? P(p => { p.moveTo(.4, .36); p.lineTo(.6, .36); p.lineTo(.52, .5); p.lineTo(.6, .64); p.lineTo(.4, .64); p.lineTo(.48, .5); p.closePath(); }) : P(p => { p.moveTo(.5, .32); p.lineTo(.67, .52); p.lineTo(.56, .52); p.lineTo(.56, .68); p.lineTo(.44, .68); p.lineTo(.44, .52); p.lineTo(.33, .52); p.closePath(); }), .92);
};
// quầng sau đầu của bản thân đang điều khiển
NGC.veQuang = function (T, d) {
  const M = d > 0 ? NGC.MAU.xuoi : NGC.MAU.nguoc, r = .43;
  if (d > 0) { for (let i = 0; i < 12; i++) { const a = i * TAU / 12, e = a + TAU / 12; T.kinh(P(p => { p.moveTo(.5, .5); p.arc(.5, .5, r, a, e); p.closePath(); }), M.quang[i % 2], 0); } T.chi(P(p => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12; p.moveTo(.5 + Math.cos(a) * .2, .5 + Math.sin(a) * .2); p.lineTo(.5 + Math.cos(a) * r, .5 + Math.sin(a) * r); } }), .024); }
  else { T.kinh(tron(.5, .5, r), M.quang[1], 0); T.kinh(P(p => { p.arc(.5, .5, r, .5, TAU - .5); p.arc(.63, .5, r * .74, TAU - .75, .75, true); p.closePath(); }), M.quang[0], 0); T.chi(P(p => p.arc(.63, .5, r * .74, .75, TAU - .75)), .026); for (const [x, y, q] of [[.72, .42, .06], [.78, .58, .045]]) { T.x.fillStyle = '#ffffff'; T.x.fill(sao(x, y, q, 0)); } }
  T.chi(tron(.5, .5, r), .05);
};

/* ---------- nướng sẵn cả tập hình vào một tấm ----------
   Trả về {o: {tên: {u, w, h}}, c, m}; w, h tính theo ô. S: số điểm ảnh cho một ô */
NGC.nuong = function (S) {
  const W = 2048, T = new NGC.Tho(W, W), o = {}; T.xoa(); let x = 3, y = 3, cao = 0; T.con = 0;
  const dan = (ten, w, h, ve) => { const pw = Math.ceil(w * S), ph = Math.ceil(h * S); if (x + pw > W - 3) { x = 3; y += cao + 4; cao = 0; } if (y + ph > W) throw new Error('Tập hình đầy'); T.mt(S, 0, 0, S, x, y).luu().cat(hop(0, 0, w, h)); ve(); T.tra(); o[ten] = { w, h, u: [(x + .5) / W, (y + .5) / W, (x + pw - .5) / W, (y + ph - .5) / W] }; x += pw + 4; cao = Math.max(cao, ph); };
  for (const d of [1, -1]) for (const [k, h] of [['b', 1], ['t', 2], ['l', 0]]) { // b: nghiêng, t: nhìn trước, l: sau lưng
    for (let i = 0; i < 6; i++) dan('n' + d + k + 'd' + i, 1.16, 1.32, () => { T.doi(.58, 1.25); NGC.veNguoi(T, { d, h, b: i / 6, g: i * .21 }); });
    for (let i = 0; i < 4; i++) dan('n' + d + k + 'y' + i, 1.16, 1.32, () => { T.doi(.58, 1.25); NGC.veNguoi(T, { d, h, b: 0, g: i * TAU / 2.6 / 4 }); });
    if (h) dan('n' + d + k + 'c', 1.16, 1.32, () => { T.doi(.58, 1.25); NGC.veNguoi(T, { d, h, b: 0, g: 0, chop: true }); });
  }
  for (const c of 'ABCXY') for (let i = 0; i <= 8; i++) dan('c' + c + i, 1, 1, () => NGC.veCua(T, c, i / 8));
  dan('ran', 1, 1, () => NGC.veRan(T)); dan('mui', 1, 1, () => NGC.veMui(T)); dan('cho', 1, 1, () => NGC.veMui(T, true)); dan('q1', 1, 1, () => NGC.veQuang(T, 1)); dan('q-1', 1, 1, () => NGC.veQuang(T, -1));
  return { o, c: T.c, m: T.m, cao: y + cao };
};

/* ---------- người: gốc toạ độ ở giữa hai bàn chân, cao khoảng 1,1 ô ----------
   o: {d: 1 xuôi / -1 ngược, h: hướng 0..3, b: pha bước 0..1, n: độ nhấc, g: giờ (giây), minh: người đang điều khiển, chop: nhắm mắt, so: số thứ tự} */
NGC.veNguoi = function (T, o) {
  const M = o.d > 0 ? NGC.MAU.xuoi : NGC.MAU.nguoc, chi = .05, h = o.h, trai = h === 3 ? -1 : 1, lung = h === 0, truoc = h === 2, b = Math.sin((o.b || 0) * TAU), g = o.g || 0;
  T.luu().ti(trai, 1);
  // quầng sáng sau đầu: mặt trời cho người đi xuôi, trăng cho người đi ngược
  const qx = 0, qy = -.80, qr = .385;
  if (o.minh) { if (o.d > 0) { for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + g * .12, e = a + TAU / 12; T.kinh(P(p => { p.moveTo(qx, qy); p.arc(qx, qy, qr, a, e); p.closePath(); }), M.quang[i % 2], 0); } T.chi(P(p => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + g * .12; p.moveTo(qx + Math.cos(a) * .18, qy + Math.sin(a) * .18); p.lineTo(qx + Math.cos(a) * qr, qy + Math.sin(a) * qr); } }), .02); }
    else { T.kinh(tron(qx, qy, qr), M.quang[1], 0); const a = -g * .12 * trai; T.kinh(P(p => { p.arc(qx, qy, qr, 0, TAU); }), M.quang[1], 0); T.luu().doi(qx, qy).xoay(a).kinh(P(p => { p.arc(0, 0, qr, .5, TAU - .5); p.arc(.12, 0, qr * .74, TAU - .75, .75, true); p.closePath(); }), M.quang[0], 0).chi(P(p => { p.arc(.12, 0, qr * .74, .75, TAU - .75); }), .022).tra(); }
    T.chi(tron(qx, qy, qr), .042); }
  // khăn bay phía sau
  if (!truoc) { const w = Math.sin(g * 2.6) * .025 + b * .03, z = lung ? .12 : 1; const p = P(p => { p.moveTo(-.05, -.60); p.bezierCurveTo(-.18 * z, -.62 + w, -.27 * z, -.50 - w, -.40 * z, -.50 + w * 2); p.lineTo(-.37 * z, -.38 + w * 2); p.bezierCurveTo(-.27 * z, -.40 - w, -.17 * z, -.50 + w, -.04, -.49); p.closePath(); }); T.kinh(p, M.khan, 0).chi(p, chi * .85); }
  // bàn chân
  for (const e of [-1, 1]) { const y = -.045 - Math.max(0, b * e) * .06, p = P(p => p.ellipse(e * .085 + (truoc || lung ? 0 : b * e * .05), y, .075, .05, 0, 0, TAU)); T.kinh(p, '#5a3a2a', 0).chi(p, chi * .8); }
  // áo choàng: ba nếp
  const lac = b * .018, vai = .125, gau = .285; const ao = P(p => { p.moveTo(-vai, -.60); p.bezierCurveTo(-.2, -.46, -gau + lac, -.24, -gau + lac * 2, -.085); p.quadraticCurveTo(-.14, -.045, 0, -.062); p.quadraticCurveTo(.14, -.045, gau + lac * 2, -.085); p.bezierCurveTo(gau + lac, -.24, .2, -.46, vai, -.60); p.closePath(); });
  T.kinh(ao, M.ao[1], 0); T.luu().cat(ao); T.kinh(P(p => { p.moveTo(-.4, -.7); p.lineTo(-.04, -.62); p.quadraticCurveTo(-.07, -.3, -.115 + lac, 0); p.lineTo(-.4, 0); p.closePath(); }), M.ao[0], 0); T.kinh(P(p => { p.moveTo(.4, -.7); p.lineTo(.07, -.62); p.quadraticCurveTo(.10, -.3, .14 + lac, 0); p.lineTo(.4, 0); p.closePath(); }), M.ao[2], 0); T.kinh(P(p => { p.rect(-.4, -.125, .8, .2); }), pha(M.quang[1], M.ao[0], .25), 0);
  T.chi(P(p => { p.moveTo(-.04, -.62); p.quadraticCurveTo(-.07, -.3, -.115 + lac, 0); p.moveTo(.07, -.62); p.quadraticCurveTo(.10, -.3, .14 + lac, 0); p.moveTo(-.4, -.125); p.lineTo(.4, -.125); }), .03); T.net(P(p => { p.moveTo(-.16, -.42); p.quadraticCurveTo(-.2, -.3, -.2, -.17); p.moveTo(.02, -.45); p.lineTo(.02, -.2); p.moveTo(.18, -.4); p.quadraticCurveTo(.21, -.3, .215, -.18); }), .014, .5); T.tra(); T.chi(ao, chi);
  // đèn lồng cầm tay: quai, nắp, bầu kính hai mảnh, đốm lửa
  if (!lung) { const lx = truoc ? .25 : .285, ly = -.27 + Math.sin(g * 2.1) * .008 + b * .012, r = .098; T.chi(P(p => { p.moveTo(.12, -.42); p.quadraticCurveTo(lx - .03, -.50, lx, ly - r * 1.25); }), .036);
    const d = P(p => { p.moveTo(lx - r * .55, ly - r); p.lineTo(lx + r * .55, ly - r); p.quadraticCurveTo(lx + r * 1.25, ly, lx + r * .55, ly + r); p.lineTo(lx - r * .55, ly + r); p.quadraticCurveTo(lx - r * 1.25, ly, lx - r * .55, ly - r); p.closePath(); }); T.kinh(d, M.den, 0); T.kinh(P(p => { p.moveTo(lx, ly - r * .6); p.quadraticCurveTo(lx + r * .55, ly + r * .2, lx, ly + r * .7); p.quadraticCurveTo(lx - r * .55, ly + r * .2, lx, ly - r * .6); }), o.d > 0 ? '#ff9a2a' : '#5cc8ff', 0); T.chi(d, .036); T.chi(P(p => { p.moveTo(lx - r * .7, ly - r * 1.05); p.lineTo(lx + r * .7, ly - r * 1.05); p.moveTo(lx - r * .7, ly + r * 1.05); p.lineTo(lx + r * .7, ly + r * 1.05); }), .042); }
  // đầu và mũ trùm
  const giua = truoc || lung, hx = giua ? 0 : .02, hy = -.775, mu = P(p => { p.moveTo(hx - .22, hy + .17); p.bezierCurveTo(hx - .315, hy - .05, hx - .23, hy - .27, hx - (giua ? 0 : .10), hy - .345); p.bezierCurveTo(hx + .19, hy - .285, hx + .30, hy - .06, hx + .215, hy + .17); p.quadraticCurveTo(hx, hy + .265, hx - .22, hy + .17); p.closePath(); });
  T.kinh(mu, M.mu, 0); T.luu().cat(mu); T.kinh(P(p => { p.moveTo(hx - .5, hy - .5); p.lineTo(hx - .04, hy - .37); p.quadraticCurveTo(hx - .17, hy - .1, hx - .13, hy + .3); p.lineTo(hx - .5, hy + .3); p.closePath(); }), pha(M.mu, '#000000', .2), 0); T.tra();
  if (lung) T.chi(P(p => { p.moveTo(hx, hy - .345); p.quadraticCurveTo(hx - .07, hy - .08, hx - .02, hy + .21); }), .028);
  else { const fx = hx + (truoc ? 0 : .055), fy = hy + .02, mat = P(p => p.ellipse(fx, fy, .163, .165, 0, 0, TAU)); T.kinh(mat, o.d > 0 ? '#fbdcb4' : '#dbe8f6', 0); T.chi(mat, .03);
    const e = truoc ? [[-.062, 0], [.062, 0]] : [[-.014, 0], [.098, 0]]; T.x.fillStyle = o.d > 0 ? 'rgba(236,104,76,.62)' : 'rgba(104,136,226,.6)'; for (const [u] of e) { T.x.beginPath(); T.x.ellipse(fx + u * 1.5 - (truoc ? 0 : .018), fy + .064, .034, .026, 0, 0, TAU); T.x.fill(); }
    for (const [u, v] of e) if (o.chop) T.net(P(p => { p.moveTo(fx + u - .03, fy + v); p.quadraticCurveTo(fx + u, fy + v + .022, fx + u + .03, fy + v); }), .022, 1); else T.to(P(p => p.ellipse(fx + u, fy + v - .004, .0215, .034, 0, 0, TAU)), 1);
    T.net(P(p => { const m = truoc ? 0 : .042; p.moveTo(fx + m - .026, fy + .076); p.quadraticCurveTo(fx + m, fy + .096, fx + m + .026, fy + .076); }), .016, .9); }
  T.chi(mu, chi); T.tra();
};
})();
