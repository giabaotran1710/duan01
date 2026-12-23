/* Trượt tuyết - luật chơi. Chạy được trong trình duyệt lẫn node (tool/truottuyet-check.js).
   Hệ trục: x ngang, s xuôi dốc, y cao. Ngọn núi là một người khổng lồ đang ngủ: mặt tuyết phập phồng theo nhịp thở. */
(function (g) {
'use strict';
const TT = g.TT = g.TT || {}, sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI, H = Math.hypot, kep = (v, a, b) => v < a ? a : v > b ? b : v, tron = (x, a, b) => { const t = kep((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
TT.DAI = 900;   // mỗi vùng dài bấy nhiêu mét
/* W: nửa bề rộng đường trượt; tho: độ cao nhịp thở; bo: bờ hai bên (âm là vực) */
TT.VUNG = [
  { id: 'toc', ten: 'Rừng tóc', W: 11, tho: .9, bo: 1 }, { id: 'vai', ten: 'Vai băng', W: 12, tho: 1.2, bo: 1 }, { id: 'tay', ten: 'Cánh tay', W: 9.5, tho: 1.1, bo: -1 },
  { id: 'ban', ten: 'Lòng bàn tay', W: 13, tho: 1.2, bo: 1 }, { id: 'bung', ten: 'Làng trên bụng', W: 12, tho: 2.3, bo: 1 }, { id: 'chan', ten: 'Tấm chăn', W: 13, tho: 1.5, bo: 1 }];
TT.NGUOI = {
  len: { ten: 'Bé Len', mo: 'Nhẹ nhàng, cân đủ mọi thứ', v: 0, xoay: 1, nhay: 1, em: 1, sao: 1, can: 0 },
  cao: { ten: 'Cáo Lửa', mo: 'Xoay nhanh, trượt nhanh', v: 1.6, xoay: 1.3, nhay: 1, em: 1.15, sao: 1, can: 1 },
  gau: { ten: 'Gấu Trắng', mo: 'Có thêm một mạng, tiếp đất hơi ồn', v: -.8, xoay: .85, nhay: .95, em: 1.35, sao: 1, can: 2, mang: 4 },
  loc: { ten: 'Tuần Lộc', mo: 'Nhảy cao, giấc mơ đến sớm', v: 0, xoay: 1, nhay: 1.16, em: 1, sao: 1.3, can: 3 } };
TT.MO_NGUOI = { len: 'Có sẵn', cao: 'Thoát một trận tuyết lở', gau: 'Xuống tới tấm chăn', loc: 'Xuống tới chân núi' };
const ngau = G => { let t = G.hat = (G.hat + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ev = (G, k, o) => { G.ev.push(Object.assign({ k }, o)); };

/* ---------- mặt núi ---------- */
TT.vung = s => Math.floor(Math.max(0, s) / TT.DAI) % 6;
const noi = (s, f) => { const i = TT.vung(s), d = Math.max(0, s) % TT.DAI, a = f(TT.VUNG[i]); return d > TT.DAI - 60 ? a + (f(TT.VUNG[(i + 1) % 6]) - a) * tron(d, TT.DAI - 60, TT.DAI) : a; };
TT.rong = (G, s) => G.mo > 0 ? 7 : noi(s, v => v.W); TT.bo = s => noi(s, v => v.bo);
TT.tam = (G, s) => { const k = tron(s, 0, 160); return k * (15 * sin(s / 118 + G.p1) + 8 * sin(s / 53 + G.p2)); };
TT.K = 2 * PI / 74; TT.VT = 14.5;
/* nhịp thở: gợn sóng chạy xuôi dốc chậm hơn người trượt. pha 0..1, đỉnh ở .5 */
TT.phaTho = (s, t) => { const u = (s - t * TT.VT) / 74; return u - Math.floor(u); };
const songTho = (s, t) => .5 - .5 * cos((s - t * TT.VT) * TT.K);
TT.bienTho = (G, s) => noi(s, v => v.tho) * (G.thuc ? .45 : 1) * (1 + .12 * G.vong);
TT.nen = (G, x, s) => {   // mặt núi đứng yên (chưa kể nhịp thở)
  if (G.mo > 0) { const d = abs(x - TT.tam(G, s)); return -.27 * s + 2.6 * sin(s / 24) + Math.max(0, d - 4) ** 2 * .06; }
  let y = -.30 * s + 3 * sin(s / 95) + 1.5 * sin(s / 41 + 1); const c = TT.tam(G, s), d = x - c, w = TT.rong(G, s), b = TT.bo(s), e = Math.max(0, abs(d) - w);
  if (b > 0) y += b * (Math.min(e * e * .05, e * .95 - 4.5 * (e > 9.5 ? 1 : 0)) + (e > 9.5 ? 0 : 0)); if (b < 0) y += b * e * e * .22;
  if (b > 0 && e > 6) y += b * sin(x * .19 + s * .07) * sin(s * .045) * (e - 6) * .16;
  y += .20 * sin(x * .42 + s * .13) * sin(s * .23 + x * .11) * (1 - .6 * tron(abs(d), 0, 4)); for (const k of G.khe) if (s > k.s && s < k.s + k.l) y -= 15; return y; };
TT.docCao = (d, x, s) => { const u = (s - d.s + d.l) / d.l; if (u < 0 || u > 1 || abs(x - d.x) > d.w) return 0; return d.h * u * u; };
TT.cao = (G, x, s) => { let y = TT.nen(G, x, s) + TT.bienTho(G, s) * songTho(s, G.t); if (!(G.mo > 0)) for (const d of G.doc) y += TT.docCao(d, x, s); return y; };

/* ---------- rải vật ---------- */
const them = (G, k, x, s, r, cao, o) => { const v = Object.assign({ id: ++G.so, k, x, s, r, cao, q: ngau(G) * 6.283, c: 1 }, o); G.vat.push(v); return v; };
const loi = (G, s) => { const w = TT.rong(G, s) * .56; return TT.tam(G, s) + w * (.62 * sin(s / 37 + G.p3) + .38 * sin(s / 17.3 + G.p1 * 2)); }; TT.loi = loi;
function doan(G, s0) {   // sinh 30 m đường tiếp theo
  const r = () => ngau(G), i = TT.vung(s0), V = TT.VUNG[i], d0 = s0 % TT.DAI, trong_ = d0 < 45 || d0 > TT.DAI - 45, kho = G.vong * .55 + i * .10 + tron(s0, 0, 700) * .25, W = V.W, C = s => TT.tam(G, s);
  /* cảnh hai bên */
  const n = i === 2 ? 0 : i === 0 ? 11 : 6; for (let k = 0; k < n; k++) { const b = r() < .5 ? -1 : 1, s = s0 + r() * 30, e = W + 6.5 + r() ** 1.3 * 24, x = C(s) + b * e, z = r(); if (i === 1 && z < .55) them(G, 'bang', x, s, 1.2, 4, { c: 1 + r() * 1.6 }); else if (i === 3 && z < .30 && e > W + 9) them(G, 'ngon', x, s, 2, 9, { c: 2.6 + r() * 2 }); else if (i === 4 && z < .30 && e > W + 7.5) them(G, 'nha', x, s, 3, 5, { c: 1.05 + r() * .4, q: b * -1.2 + (r() - .5) * .7 }); else if (z < .12) them(G, r() < .5 ? 'da1' : 'da2', x, s, 1.3, 2, { c: 1 + r() }); else them(G, r() < .6 ? 'thong1' : 'thong2', x, s, .55, 6, { c: .85 + r() * .75 }); }
  if (i === 4 && !trong_) for (const b of [-1, 1]) them(G, 'den', C(s0 + 8 + b * 4) + b * (W + 1.4), s0 + 8 + b * 4, .22, 3, { q: b > 0 ? PI : 0 });
  if (i === 5 && r() < .5) them(G, 'nguoituyet', C(s0) + (r() < .5 ? -1 : 1) * (W + 3), s0 + r() * 20, .6, 2.4);
  if (s0 < 90) { if (s0 === 60) saoHang(G, s0, 7); return; }
  const thoang = (x, s, m) => abs(x - loi(G, s)) > m && !G.doc.some(d => s > d.s - 14 && s < d.s + 40 && abs(x - d.x) < d.w + 1.6) && !G.khe.some(k => s > k.s - 16 && s < k.s + k.l + 14);
  /* bục nhảy, khe nứt */
  G.nhipDoc--; let cobuc = 0;
  if (!trong_ && G.nhipDoc <= 0) { const s = s0 + 22, x = loi(G, s); G.nhipDoc = 5 + (r() * 4 | 0) - (G.vong > 0 ? 1 : 0); cobuc = 1; if (i === 1 && r() < .7) { G.doc.push({ id: ++G.so, x: C(s), s, w: 4.2, l: 8, h: 1.7 }); G.khe.push({ id: ++G.so, s, l: 9 + Math.min(4, G.vong * 2) }); saoVong(G, C(s), s, 6); } else { const to = r() < .35; G.doc.push({ id: ++G.so, x, s, w: to ? 3.4 : 2.9, l: to ? 10 : 8, h: to ? 2.7 : 2.0 }); saoVong(G, x, s, 7); } }
  else if (!trong_ && r() < .62) saoHang(G, s0, 5 + (r() * 4 | 0));
  if (trong_ || cobuc) return;
  /* cổng cờ */
  if (r() < .20) { const s = s0 + 15, x = loi(G, s); them(G, 'cong', x, s, 3.1, 9, { q: 0 }); }
  /* chướng ngại trên đường */
  const so = Math.round((1.6 + kho * 2.4) * (.6 + r() * .8)); for (let k = 0; k < so; k++) { const s = s0 + r() * 30, x = C(s) + (r() * 2 - 1) * (W - .5), z = r(); if (!thoang(x, s, 2.7 - Math.min(.7, G.vong * .2))) continue;
    if (i === 0) z < .74 ? them(G, r() < .5 ? 'thong1' : 'thong2', x, s, .5, 6, { c: .75 + r() * .4 }) : them(G, 'da1', x, s, 1.25, 1.3, { c: .8 }); else if (i === 1) z < .7 ? them(G, 'bang', x, s, 1.0, 2.6, { c: .85 + r() * .4 }) : them(G, 'da2', x, s, 1, 1.8); else if (i === 2) z < .6 ? them(G, 'da1', x, s, 1.4, 1.5) : them(G, 'da2', x, s, 1, 1.9); else if (i === 3) z < .6 ? them(G, 'ngon', x, s, .95, 5, { c: 1.55 + r() * .4 }) : them(G, 'da1', x, s, 1.4, 1.5); else if (i === 4) z < .45 ? them(G, 'nguoituyet', x, s, .7, 2.4) : z < .75 ? them(G, 'thong2', x, s, .5, 5) : them(G, 'da1', x, s, 1.2, 1.3, { c: .8 }); else z < .4 ? them(G, 'nguoituyet', x, s, .7, 2.4) : z < .75 ? them(G, 'ngon', x, s, .95, 5, { c: 1.4 }) : them(G, 'bang', x, s, 1, 2.6); }
  if ((i === 2 || i === 4 || i === 0) && r() < .10 + kho * .08) { const s = s0 + 20; them(G, 'de', C(s) - (W - 1), s, .62, 1.8, { vx: 0, huong: 1, dong: 0 }); }
  if ((i === 3 || i === 5 || i === 2) && r() < .14 + kho * .13) { const s = s0 + 25; them(G, 'cau', C(s) + (r() * 2 - 1) * (W - 2), s, 1.5, 2.7, { lan: 0, vs: 9 + r() * 4 }); } }
const saoHang = (G, s0, n) => { for (let k = 0; k < n; k++) { const s = s0 + 2 + k * 3.4; G.sao.push({ id: ++G.so, x: loi(G, s), s, z: 1.0 }); } }, saoVong = (G, x, s0, n) => { for (let k = 0; k < n; k++) { const u = (k + .5) / n; G.sao.push({ id: ++G.so, x: x, s: s0 + 3 + u * 30, z: 1.6 + 5.2 * 4 * u * (1 - u) * .62, bay: 1 }); } };

/* ---------- ván chơi ---------- */
TT.moi = o => { const G = { hat: o.hat | 0 || 1, t: 0, ev: [], so: 0, vat: [], sao: [], doc: [], khe: [], tay: [], vong: 0, sinh: 0, nhipDoc: 3, mo: 0, mDay: 0, on: 0, thuc: null, phim: 0, lo: 0, pha: 'chay', diem: 0, he: 1, heT: 0, dung: 0, tk: { sao: 0, xoay: 0, lon: 0, tho: 0, bayMax: 0, thoat: 0, mo: 0, hut: 0, vmax: 0, suot: 0 }, nguoi: o.nguoi || 'len', vet: [] }; G.N = TT.NGUOI[G.nguoi]; G.p1 = ngau(G) * 6.28; G.p2 = ngau(G) * 6.28; G.p3 = ngau(G) * 6.28; G.mang = G.N.mang || 3;
  G.D = { x: 0, s: 0, y: 0, a: 0, v: 10, vy: 0, re: 0, bay: 0, bayT: 0, xo: 0, lo: 0, nap: 0, ben: 0, nga: 0, mien: 0, dem: 0, lang: 0, tho: 0 }; G.D.y = TT.cao(G, 0, 0); G.vao = { re: 0, doc: 0, giu: 0, nhay: 0 }; sinh(G); return G; };
const sinh = G => { while (G.sinh < G.D.s + 270) { if (G.mo > 0) { for (let k = 0; k < 9; k++) { const s = G.sinh + k * 3.3; G.sao.push({ id: ++G.so, x: TT.tam(G, s) + 4.6 * sin(s / 19 + G.p2), s, z: 1.0, mo: 1 }); } } else doan(G, G.sinh); G.sinh += 30; } const m = G.D.s - 45; if (G.vat.length && G.vat.some(v => v.s < m)) G.vat = G.vat.filter(v => v.s >= m); if (G.sao.length && G.sao[0].s < m) G.sao = G.sao.filter(v => v.s >= m); G.doc = G.doc.filter(v => v.s >= m); G.khe = G.khe.filter(v => v.s >= m - 10); };
const cong = (G, n, ten, he) => { const d = Math.round(n * Math.floor(G.he)); G.diem += d; if (he) { G.he = Math.min(5, G.he + he); G.heT = 6; } if (ten) ev(G, 'chu', { ten, d }); return d; };
const on = (G, n) => { if (G.thuc || G.mo > 0 || G.phim > 0) return; G.on = Math.min(1, G.on + n); if (n > .03) ev(G, 'on', { n }); };
const nga = (G, vi) => { const D = G.D; if (D.mien > 0 || D.nga > 0 || G.phim > 0) return; D.nga = 1.35; D.bay = 0; D.xo = D.lo = 0; D.nap = 0; D.v = Math.min(D.v, 15); G.mDay = Math.max(0, G.mDay - .25); G.mang--; G.tk.nga = (G.tk.nga || 0) + 1; G.he = 1; G.heT = 0; ev(G, 'nga', { vi }); on(G, .26); if (G.mang <= 0) { G.pha = 'het'; G.vi = vi; ev(G, 'het', { vi }); } };
const TEN_XOAY = n => n >= 4 ? 'Xoay ' + n * 180 + '!' : 'Xoay ' + n * 180;
function dap(G, va) {   // chạm đất
  const D = G.D, m = (g, k) => abs(g - Math.round(g / k) * k), ex = m(D.xo, PI), el = m(D.lo, 2 * PI), nx = Math.round(abs(D.xo) / PI), nl = Math.round(abs(D.lo) / (2 * PI)), T = D.bayT; D.bay = 0; D.xo = D.lo = 0; G.tk.bayMax = Math.max(G.tk.bayMax, T); if (T < .22) return; if (T > .6) D.an = .45;
  if ((ex > 1.0 || el > .95) && !(G.mo > 0)) return nga(G, 'tiepdat'); const em = ex < .32 && el < .32, kieu = nx + nl > 0;
  if (kieu) { const ten = [nl ? (nl > 1 ? 'Lộn ' + nl + ' vòng' : D.vlo > 0 ? 'Lộn xuôi' : 'Lộn ngược') : '', nx ? TEN_XOAY(nx) : ''].filter(Boolean).join(' + '); G.tk.xoay += nx; G.tk.lon += nl; cong(G, 40 * nx ** 1.25 + 130 * nl ** 1.2 + (nx && nl ? 90 : 0) + (em ? 30 : 0), ten + (em ? ', êm ru' : ''), em ? 1 : .5); D.v += em ? 6 : 2.5; ev(G, 'kieu', { nx, nl, em }); }
  else if (T > 1.5) cong(G, T * 25, 'Bay xa', .5); on(G, (em ? .012 : .05) * G.N.em + Math.max(0, va - 14) * (em ? .002 : .008) * G.N.em); ev(G, 'dap', { va, em: em ? 1 : 0, x: D.x, s: D.s }); }

TT.nhip = (G, dt0) => { if (G.pha !== 'chay') return; let dt = dt0;
  if (G.phim > 0) { G.phim -= dt0; dt = dt0 * .20; if (G.phim <= 0) { G.phim = 0; G.lo = G.D.s - 72; G.D.mien = 1.2; ev(G, 'chaydi'); } }
  G.t += dt; const D = G.D, N = G.N, va = G.vao, kho = G.vong; if (D.mien > 0) D.mien -= dt; if (D.an > 0) D.an -= dt; const s00 = D.s;
  D.re += (kep(va.re, -1, 1) - D.re) * Math.min(1, dt * 11);
  /* hướng và tốc độ */
  const vmax = 28.5 + N.v + Math.min(4.5, D.s * .0011) + kho * 1.2 + (G.mo > 0 ? 6 : 0) + (G.thuc ? 1.5 : 0);
  if (D.nga > 0) { D.nga -= dt; D.a *= 1 - Math.min(1, dt * 4); D.v += (11 - D.v) * dt * 1.5; if (D.nga <= 0) { D.nga = 0; D.mien = 2.2; D.v = 15; D.y = TT.cao(G, D.x, D.s); ev(G, 'day'); } }
  else { const ga = D.bay && va.giu ? 0 : D.re * .98; D.a += (ga - D.a) * Math.min(1, dt * (D.bay ? 1.6 : 6.2)); D.v += (vmax * Math.pow(Math.max(.05, cos(D.a)), .7) - D.v) * dt * (D.v > vmax ? .8 : .62); }
  /* ép cua: giữ cạnh ván rồi nhả để bung */
  if (!D.bay && !D.nga) { const m = abs(D.re), b = Math.sign(D.re); if (m > .48) { if (b !== D.ben) bung(G); D.ben = b; D.nap = Math.min(1, D.nap + dt * 1.05); } else if (D.nap > 0 && m < .30) bung(G); }
  const ds = D.v * cos(D.a) * dt, c0 = TT.tam(G, D.s), c1 = TT.tam(G, D.s + ds); D.s += ds; D.x += D.v * sin(D.a) * dt + (c1 - c0) * .55;
  /* bờ dốc kéo về lòng đường, vực thì rơi */
  { const d = D.x - c1, w = TT.rong(G, D.s), b = G.mo > 0 ? 1 : TT.bo(D.s), e = abs(d) - w; if (e > 0 && b > 0 && !D.bay) D.x -= Math.sign(d) * Math.min(.95, e * .10) * 13 * dt; if (e > 11) D.x = c1 + Math.sign(d) * (w + 11); if (b < 0 && D.bay && e > -3) D.x -= Math.sign(d) * (e + 3) * 2.2 * dt; if (G.mo > 0 && e > -1) D.x -= Math.sign(d) * (e + 1) * 5 * dt; if (e > 1.6 && b < -.5 && !D.bay && !D.nga) { nga(G, 'vuc'); if (D.nga) { D.x = c1; D.y = TT.cao(G, D.x, D.s); } } }
  const y1 = TT.cao(G, D.x, D.s), vat = ds > 0 ? (y1 - D.y) / dt : 0;
  if (D.nga > 0) { D.y += (y1 - D.y) * Math.min(1, dt * 12); }
  else if (!D.bay) { const pt = TT.phaTho(D.s, G.t); D.tho = pt > .22 && pt < .56 ? 1 : 0;
    if (va.nhay) { D.bay = 1; D.bayT = 0; D.xo = D.lo = D.vlo = 0; const dung = D.tho && !(G.mo > 0), v0 = 8.8 * N.nhay * (dung ? 1.52 : 1); D.vy = Math.max(-D.v * .3, Math.min(D.vyT || 0, 7)) + v0; D.nap *= .5; D.y = Math.max(D.y, y1 - .2); if (dung) { G.tk.tho++; cong(G, 20, 'Đúng nhịp thở', .5); } ev(G, 'nhay', { dung: dung ? 1 : 0 }); }
    else { const tr = D.vyT === undefined ? vat : D.vyT; if (tr - vat > 3.2 && y1 < D.y + tr * dt - .02) { D.bay = 1; D.bayT = 0; D.xo = D.lo = D.vlo = 0; D.vy = Math.min(tr, 11); ev(G, 'roi_buc'); } else { D.y = y1; D.vyT = D.vyT === undefined ? vat : D.vyT + (vat - D.vyT) * Math.min(1, dt * 30); } } }
  if (D.bay) { D.bayT += dt; D.vy -= 19 * dt; D.y += D.vy * dt; if (va.giu) { D.xo += D.re * 8.6 * N.xoay * dt; const f = kep(va.doc, -1, 1); D.lo += f * 8.2 * N.xoay * dt; if (abs(f) > .2) D.vlo = f; } else { const n = (g, k, r) => { const m = Math.round(g / k) * k; return g + (m - g) * Math.min(1, dt * r); }; D.xo = n(D.xo, PI, 7); D.lo = n(D.lo, 2 * PI, 6); }
    if (D.y <= y1) { const vaDap = Math.max(0, vat - D.vy); D.y = y1; const kh = !(G.mo > 0) && G.khe.find(k => D.s > k.s && D.s < k.s + k.l); D.vyT = vat; if (kh) roiKhe(G, kh); else dap(G, vaDap); } }
  else if (!(G.mo > 0) && !D.nga) { const kh = G.khe.find(k => D.s > k.s + 1.2 && D.s < k.s + k.l); if (kh) roiKhe(G, kh); }
  va.nhay = 0; G.tk.vmax = Math.max(G.tk.vmax, D.v * 3.6);
  /* điểm đường dài, dòng liền mạch */
  G.diem += (D.s - s00) * .5 * Math.floor(G.he) * (G.thuc && G.gan < 16 ? 2 : 1); if (G.he > 1) { G.heT -= dt; if (G.heT <= 0) { G.he = Math.max(1, G.he - 1); G.heT = 2.5; if (G.he < 2) G.he = 1; } }
  /* giấc mơ */
  for (const q of G.sao) if (!q.an && abs(q.s - D.s) < 1.7 && abs(q.x - D.x) < 1.75 && (q.bay ? abs(TT.nen(G, q.x, q.s) + q.z - D.y - .8) < 3.6 : !D.bay || D.y - y1 < 2.8)) { q.an = 1; G.tk.sao++; cong(G, G.mo > 0 ? 8 : 5, 0, 0); ev(G, 'sao', { q }); if (!(G.mo > 0)) { G.mDay = Math.min(1, G.mDay + N.sao / (90 + 40 * G.tk.mo)); } }
  if (G.mo > 0) { G.mo -= dt; if (G.mo <= 0) ra(G); } else if (G.mDay >= 1 && !D.bay && !D.nga && G.phim <= 0) vaoMo(G);
  else { vaCham(G, dt, y1); thucGiac(G, dt); }
  if (G.pha === 'chay' && !(G.mo > 0) && D.s >= (G.vong + 1) * TT.DAI * 6 - 30) { G.pha = 'dich'; cong(G, 600, 0, 0); ev(G, 'dich'); }
  const vg = TT.vung(D.s); if (vg !== G.vg) { G.vg = vg; ev(G, 'vung', { i: vg }); }
  if (!G.vet.length || D.s - G.vet[G.vet.length - 1][1] > 14) G.vet.push([(D.x - c1) / 13, D.s, D.bay]); sinh(G); };
const bung = G => { const D = G.D; if (D.nap > .34) { D.v += 7.5 * D.nap; if (D.nap > .9) cong(G, 15, 'Cua sâu', .34); ev(G, 'bung', { n: D.nap, b: D.ben }); } D.nap = 0; D.ben = 0; };
const roiKhe = (G, k) => { const D = G.D; D.bay = 0; const m = D.mien, n0 = D.nga; D.mien = 0; if (G.phim > 0) { D.s = k.s + k.l + 1; D.y = TT.cao(G, D.x, D.s); return; } nga(G, 'khe'); D.s = k.s + k.l + 1.5; D.y = TT.cao(G, D.x, D.s) + 2; D.vyT = undefined; };
const vaoMo = G => { G.mo = 13.5; G.mDay = 0; G.tk.mo++; if (G.thuc) { G.thuc = null; G.tk.thoat++; ev(G, 'ngulai', { ru: 1 }); } G.on = Math.max(0, G.on - .12); G.vat = []; G.sao = []; G.doc = []; G.khe = []; G.tay = []; G.sinh = Math.ceil((G.D.s + 24) / 30) * 30; G.D.y = Math.max(G.D.y, TT.cao(G, G.D.x, G.D.s)) + 5; G.D.bay = 1; G.D.bayT = 0; G.D.vy = 3; ev(G, 'mo'); };
const ra = G => { G.mo = 0; G.vat = []; G.sao = []; G.D.y = TT.cao(G, G.D.x, G.D.s) + 7; G.D.bay = 1; G.D.bayT = 0; G.D.xo = G.D.lo = 0; G.D.vy = 0; G.D.mien = 3; G.D.vyT = undefined; G.sinh = Math.ceil((G.D.s + 5) / 30) * 30; const giu = G.sinh + 60; while (G.sinh < G.D.s + 270) { doan(G, G.sinh); G.sinh += 30; } G.vat = G.vat.filter(v => v.s > giu || abs(v.x - TT.tam(G, v.s)) > TT.rong(G, v.s) + 2); G.doc = G.doc.filter(v => v.s > giu); G.khe = G.khe.filter(v => v.s > giu); ev(G, 'ramo'); };
function vaCham(G, dt, y1) { const D = G.D;
  for (const v of G.vat) { if (v.s > D.s + 70 || v.s < D.s - 25) continue;
    if (v.k === 'de') { if (!v.dong && v.s - D.s < 46) { v.dong = 1; ev(G, 'de', { v }); } if (v.dong) { const c = TT.tam(G, v.s), W = TT.rong(G, v.s) - 1.2; v.x += v.huong * 4 * dt; if ((v.x - c) * v.huong > W) v.huong *= -1; } }
    else if (v.k === 'cau') { if (v.s - D.s < 60) { v.lan = 1; v.s += v.vs * dt; v.q += v.vs * dt / 1.4; v.x += (TT.tam(G, v.s) - TT.tam(G, v.s - v.vs * dt)); } }
    const dx = abs(v.x - D.x), dd = v.s - D.s, len = D.y - y1;
    if (v.k === 'cong') { if (!v.qua && dd < 0) { v.qua = 1; if (dx < v.r) { cong(G, 25, 'Qua cổng', .5); ev(G, 'cong', { v }); } } continue; }
    if (abs(dd) < v.r + .35 && dx < v.r + .28 && len < v.cao && !v.vo) { if (v.k === 'nguoituyet') { v.vo = 1; cong(G, 30, 'Tông người tuyết', .34); ev(G, 'vo', { v }); on(G, .02); } else if (D.mien <= 0 && !(D.an > 0) && !D.nga && G.phim <= 0) { v.vo = v.k === 'cau' ? 1 : 0; nga(G, v.k); if (D.nga) D.x += Math.sign(D.x - v.x || 1) * (v.r + .9 - dx); } }
    else if (!v.suot && dd < -.2 && dd > -2.5) { v.suot = 1; if (!D.nga && D.mien <= 0 && v.k !== 'nguoituyet' && abs(v.x - TT.tam(G, v.s)) < TT.rong(G, v.s) + 1) { if (dx < v.r + 1.25 && len < v.cao) { G.tk.suot++; cong(G, 20, 'Sượt qua', .34); ev(G, 'suot', { b: Math.sign(v.x - D.x) }); } else if (dx < v.r + .6) cong(G, 25, 'Bay qua đầu', .34); } } } }
function thucGiac(G, dt) { const D = G.D;
  if (!G.thuc) { G.gan = 99; if (G.phim <= 0) { G.on = Math.min(1, G.on + dt * (.0095 + .003 * G.vong)); if (G.on >= 1 && !D.bay && !D.nga && D.s % (TT.DAI * 6) < TT.DAI * 6 - 420) { G.thuc = { t: 0, dai: 23 + G.vong * 2, tay: 3.2 }; G.on = 0; G.phim = 2.7; G.lo = D.s - 72; G.tk.thuc = (G.tk.thuc || 0) + 1; ev(G, 'thuc', { lan: G.tk.thuc }); } } return; }
  if (G.phim > 0) { G.gan = 72; return; } const T = G.thuc; T.t += dt; const gan = G.gan = D.s - G.lo; let v = 28.2 + G.vong * .9 + Math.min(3, D.s * .0006) + (gan > 62 ? 9 : gan > 40 ? 1.5 : 0); if (D.nga > 0) v = 13; if (gan < 14) v -= 1.3; if (T.t > T.dai - 2) v = 14; G.lo += v * dt;
  if (gan < 0) { G.pha = 'het'; G.vi = 'lo'; ev(G, 'het', { vi: 'lo' }); return; } if (gan < 14) { T.luot = (T.luot || 0) + dt; if (T.luot > 1.6) { T.luot = 0; cong(G, 40, 'Lướt trước tuyết lở', .5); } }
  if ((T.tay -= dt) <= 0 && T.t < T.dai - 4.5) { T.tay = 4.4 - Math.min(1.2, G.vong * .4) + ngau(G) * 1.2; const s = D.s + D.v * 2.15, c = TT.tam(G, s), W = TT.rong(G, s), x = kep(loi(G, s) * .4 + D.x * .6, c - W + 3, c + W - 3); G.tay.push({ id: ++G.so, x, s, t: 0, roi: 1.5, b: x > c ? 1 : -1 }); G.vat = G.vat.filter(v => H(v.x - x, v.s - s) > 7 || v.k === 'cong'); G.doc = G.doc.filter(d => abs(d.s - s) > 16); ev(G, 'tay', { x, s }); }
  for (const h of G.tay) { h.t += dt; if (!h.da && h.t >= h.roi) { h.da = 1; ev(G, 'dapTay', { x: h.x, s: h.s }); } if (h.da && h.t < h.roi + 1.6 && abs(h.x - D.x) < 3.4 && abs(h.s - D.s) < 4.4 && D.y - TT.cao(G, D.x, D.s) < 3) { nga(G, 'tay'); if (D.nga) D.x = h.x + Math.sign(D.x - h.x || 1) * 4.4; } if (!h.suot && h.da && D.s > h.s + 4.5) { h.suot = 1; if (!D.nga) cong(G, 60, 'Thoát bàn tay', .5); } } G.tay = G.tay.filter(h => h.t < 5);
  if (T.t >= T.dai) { G.thuc = null; G.tay = []; G.on = 0; G.tk.thoat++; cong(G, 400, 0, 1); ev(G, 'ngulai', {}); } }
/* xuống tới chân núi rồi đi tiếp vòng khó hơn */
TT.tiep = G => { G.vong++; G.pha = 'chay'; G.thuc = null; G.tay = []; G.on = 0; G.vat = []; G.sao = []; G.doc = []; G.khe = []; G.vet = []; const D = G.D; D.s = G.vong * TT.DAI * 6; G.sinh = D.s; D.x = TT.tam(G, D.s); D.a = 0; D.v = 14; D.bay = 0; D.y = TT.cao(G, D.x, D.s); D.vyT = undefined; D.mien = 2; G.mang = Math.min((G.N.mang || 3), G.mang + 1); sinh(G); G.vat = G.vat.filter(v => v.s > D.s + 70 || abs(v.x - TT.tam(G, v.s)) > TT.rong(G, v.s) + 2); };

/* ---------- máy chơi thử: gioi 0 vụng, 1 khá, 2 giỏi ---------- */
TT.may = (G, gioi) => { const D = G.D, va = G.vao, B = G.bot = G.bot || { t: 0, x: 0, l: 1 }; va.giu = 0; va.doc = 0; if (D.nga) { va.re = 0; return; }
  if (D.bay && gioi > 0 && !(G.mo > 0)) { const cao = D.y - TT.cao(G, D.x, D.s), u = D.vy + D.v * .3, con = (u + Math.sqrt(Math.max(0, u * u + 38 * cao))) / 19; if (B.kieu === undefined || D.bayT < .05) { const sd = D.s + D.v * con; B.kieu = con > 1.0 && !G.vat.some(v => v.k !== 'cong' && v.k !== 'nguoituyet' && v.s > D.s && v.s < sd + 14 && abs(v.x - D.x - (TT.tam(G, v.s) - TT.tam(G, D.s)) * .55) < v.r + 1.3) ? (Math.random() < .5 ? 1 : 2) : 0; }
    if (B.kieu === 1) { const n = Math.abs(D.xo) / PI, du = 1 - (n % 1); if (con > .30 + du * .36 || (n % 1 > .15 && con > du * .30)) { va.giu = 1; va.re = 1; return; } } else if (B.kieu === 2) { const n = Math.abs(D.lo) / 6.283, du = 1 - (n % 1); if (con > .25 + du * .78 || (n % 1 > .1 && con > .1)) { va.giu = 1; va.doc = 1; va.re = 0; return; } } } else B.kieu = undefined;
  if ((B.t -= 1 / 60) <= 0) { B.t = [.34, .16, .08][gioi]; const s = D.s + D.v * .62; let x = G.mo > 0 ? TT.tam(G, s) + 4.6 * sin(s / 19 + G.p2) : loi(G, s); if (gioi === 0) x += (Math.random() - .5) * 7; const tc = [...G.vat.filter(v => v.k !== 'cong' && v.k !== 'nguoituyet').map(v => ({ x: v.x, s: v.s, r: v.r + .9 })), ...G.tay.map(h => ({ x: h.x, s: h.s, r: 4.6 }))].filter(v => v.s > D.s && v.s < D.s + D.v * (gioi ? 1.5 : .8)); for (let l = 0; l < 3; l++) for (const v of tc) { const k = (v.s - D.s) / (s - D.s), xx = D.x + (x - D.x) * Math.min(1.3, k); if (abs(xx - v.x) < v.r + .5) x = v.x + (xx >= v.x ? 1 : -1) * (v.r + 1.2); } B.x = kep(x, TT.tam(G, s) - TT.rong(G, s) + .8, TT.tam(G, s) + TT.rong(G, s) - .8); B.re = kep(Math.atan2(B.x - D.x - (TT.tam(G, s) - TT.tam(G, D.s)) * .55, D.v * .55) / .8, -1, 1); }
  va.re = B.re || 0; const kh = G.khe.find(k => k.s > D.s && k.s - D.s < D.v * .10 + .5); if (kh && gioi > 0) va.nhay = 1; if (gioi > 0 && D.tho && Math.random() < .035 && !G.vat.some(v => v.k !== 'cong' && v.s > D.s + 14 && v.s < D.s + 50 && abs(v.x - D.x - (TT.tam(G, v.s) - TT.tam(G, D.s)) * .55) < v.r + 2)) va.nhay = 1; };
if (typeof module !== 'undefined') module.exports = TT;
})(typeof window !== 'undefined' ? window : globalThis);
