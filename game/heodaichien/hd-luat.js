/* Heo đại chiến - luật chơi. Chạy được trong trình duyệt và trong node, không đụng tới hình hay tiếng.
   Sân nằm trên mặt phẳng x (ngang, -5..5) và y (dọc, -9..9); đội heo ở phía y âm. Trạng thái là dữ liệu thuần nên sao chép được. */
(function (goc) {
'use strict';
const HD = goc.HD = goc.HD || {};
const DT = HD.DT = 1 / 120, hyp = Math.hypot, kep = (v, a, b) => v < a ? a : v > b ? b : v;
HD.SAN = { x: 5, y: 9 };

/* chất liệu quyết định lối đánh: v tốc độ búng, dam sức húc, mat phần tốc mất khi chạm tường, nang độ nặng */
HD.HEO = {
  gom: { ten: 'Heo Gốm', r: .78, hp: 64, v: 33, dam: 11.5, mat: .06, nang: 1.0, chieu: 'Dậm sàn', mo: 'Dậm một cú, sóng xung kích hất văng địch xung quanh.' },
  caosu: { ten: 'Heo Cao Su', r: .72, hp: 58, v: 34, dam: 9, mat: -.03, nang: .8, chieu: 'Nảy tiếp', mo: 'Chạm tường không mất đà. Tiếp sức cho bạn chạy nhanh trở lại.' },
  sat: { ten: 'Heo Sắt', r: .80, hp: 88, v: 29, dam: 15.5, mat: .12, nang: 1.7, chieu: 'Nện thẳng', mo: 'Nặng và đau. Lao thẳng vào địch gần nhất.' },
  kinh: { ten: 'Heo Thủy Tinh', r: .74, hp: 42, v: 34, dam: 10.5, mat: .05, nang: .9, chieu: 'Tia sáng', mo: 'Bắn bốn tia sáng xuyên qua địch.' }
};
/* băng chuột dây cót: dem là số lượt lên dây trước khi ra đòn */
HD.CHUOT = {
  linh: { ten: 'Chuột Lính', r: .62, hp: 46, dem: 2, dam: 17, nang: .8, xu: 3 },
  trom: { ten: 'Chuột Trộm', r: .58, hp: 34, dem: 1, dam: 0, nang: .7, xu: 4 },
  bom: { ten: 'Chuột Bom', r: .66, hp: 30, dem: 3, dam: 26, nang: .8, xu: 2, no: 2.7 },
  khien: { ten: 'Chuột Khiên', r: .72, hp: 56, dem: 2, dam: 15, nang: 1.3, xu: 4 },
  trum: { ten: 'Chuột Trùm', r: 1.35, hp: 520, dem: 2, dam: 24, nang: 5, xu: 22 }
};
HD.chieuTrum = ['lao', 'goi', 'dam'];

const rnd = G => { G.hat = (G.hat + 0x6D2B79F5) | 0; let t = Math.imul(G.hat ^ G.hat >>> 15, 1 | G.hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
HD.rnd = rnd;
const ev = (G, k, o) => { if (!G.cam) G.ev.push(Object.assign({ k }, o)); };
HD.sao = G => { const e = G.ev; G.ev = []; const c = JSON.parse(JSON.stringify(G)); G.ev = e; c.cam = 1; return c; };

/* ---------- dựng ván ---------- */
HD.moi = (doi, hat, o = {}) => {
  const G = { hat: hat | 0, ev: [], pha: 'ngam', t: 0, dot: -1, luot: 0, luotTong: 0, heo: [], chuot: [], xu: [], can: [], cho: [], lien: 0, lienMax: 0, ra: 0, dich: null, id: 1, ha: 0, san: o.san || 'phongngu' };
  doi.forEach((loai, i) => { const L = HD.HEO[loai]; G.heo.push({ id: G.id++, loai, x: -3 + i * 2, y: -7.2 + (i % 2) * .8, vx: 0, vy: 0, r: L.r, hp: L.hp, hpM: L.hp, xu: 0, song: 1, dung: 0, nay: 0 }); });
  HD.vaoDot(G, 0); return G;
};
HD.DOT = [
  { can: [], chuot: ['linh', 'linh', 'trom', 'linh'] },
  { can: [{ x: 0, y: .6, r: .7, k: 'khoi' }], chuot: ['linh', 'bom', 'linh', 'trom', 'linh'] },
  { can: [{ x: -2.6, y: 1.2, r: .7, k: 'khoi' }, { x: 2.6, y: 1.2, r: .7, k: 'khoi' }], chuot: ['khien', 'bom', 'khien', 'linh', 'trom', 'linh'] },
  { can: [{ x: -2.9, y: -1.2, r: .7, k: 'khoi' }, { x: 2.9, y: -1.2, r: .7, k: 'khoi' }], chuot: ['trum', 'linh', 'linh'], trum: 1 }
];
HD.vaoDot = (G, n) => {
  G.dot = n; const D = HD.DOT[n]; G.can = D.can.map(c => Object.assign({}, c)); G.chuot = [];
  for (const loai of D.chuot) themChuot(G, loai, loai === 'trum' ? { x: 0, y: 5.4 } : null);
  for (const c of G.chuot) nham(G, c);
  if (n) for (const h of G.heo) if (h.song) h.hp = Math.min(h.hpM, h.hp + h.hpM * .18);
  G.pha = 'ngam'; G.nghi = 0; ev(G, 'dot', { n, trum: D.trum || 0 });
};
function trong(G, x, y, r) {
  for (const a of G.chuot) if (hyp(a.x - x, a.y - y) < a.r + r + .35) return false;
  for (const a of G.heo) if (a.song && hyp(a.x - x, a.y - y) < a.r + r + 1.2) return false;
  for (const a of G.can) if (hyp(a.x - x, a.y - y) < a.r + r + .3) return false; return true;
}
function themChuot(G, loai, p, gan) {
  const L = HD.CHUOT[loai]; let x = p ? p.x : 0, y = p ? p.y : 0;
  if (!p) for (let i = 0; i < 60; i++) { if (gan) { const a = rnd(G) * 6.283; x = kep(gan.x + Math.cos(a) * 2.6, -4.2, 4.2); y = kep(gan.y + Math.sin(a) * 2.2, -3, 8.1); } else { x = (rnd(G) * 2 - 1) * (4.9 - L.r); y = -1 + rnd(G) * (9.5 - L.r); } if (trong(G, x, y, L.r)) break; }
  const c = { id: G.id++, loai, x, y, vx: 0, vy: 0, r: L.r, hp: L.hp, hpM: L.hp, dem: Math.max(1, L.dem - (loai === 'linh' && rnd(G) < .3 ? 1 : 0)), xu: L.xu, h: -Math.PI / 2, ch: 0, nham: null, choang: 0, gan: 0 };
  G.chuot.push(c); return c;
}
const heoGan = (G, x, y) => { let m = null, d = 1e9; for (const h of G.heo) if (h.song) { const e = hyp(h.x - x, h.y - y); if (e < d) { d = e; m = h; } } return m; };
/* ngắm trước đòn sắp ra để người chơi thấy và né */
function nham(G, c) {
  const h = heoGan(G, c.x, c.y); if (h && c.loai !== 'bom') c.h = Math.atan2(h.y - c.y, h.x - c.x); c.nham = null; if (c.dem !== 1) return;
  if (c.loai === 'linh' || c.loai === 'khien') c.nham = { k: 'lao', h: c.h, d: c.loai === 'khien' ? 4.5 : 7 };
  else if (c.loai === 'bom') c.nham = { k: 'no', r: HD.CHUOT.bom.no };
  else if (c.loai === 'trum') { const k = HD.chieuTrum[c.ch % 3]; c.nham = k === 'lao' ? { k, h: c.h, d: 11 } : k === 'dam' ? { k, r: 4.1 } : { k }; }
}

/* ---------- búng ---------- */
HD.dangLuot = G => G.heo[G.luot % G.heo.length];
HD.tocBung = (h, luc) => HD.HEO[h.loai].v * (.35 + .65 * kep(luc, 0, 1)) / (1 + .012 * h.xu);
HD.sucHuc = h => HD.HEO[h.loai].dam * (1 + .055 * h.xu);
HD.bung = (G, huong, luc) => {
  const h = HD.dangLuot(G); if (G.pha !== 'ngam' || !h.song) return false; const v = HD.tocBung(h, luc);
  h.vx = Math.cos(huong) * v; h.vy = Math.sin(huong) * v; G.pha = 'lan'; G.lien = 0; G.daGiup = []; G.tl = 0; G.luotTong++; for (const c of G.chuot) c.gan = 0; ev(G, 'bung', { id: h.id, luc }); return true;
};
function ma(v, k) { const s = hyp(v.vx, v.vy); if (!s) return 0; const n = Math.max(0, s - (k.a + k.k * s) * DT); v.vx *= n / s; v.vy *= n / s; return n; }
function tuong(b, e, G, bao) {
  let s = 0; const X = HD.SAN.x - b.r, Y = HD.SAN.y - b.r;
  if (b.x > X && b.vx > 0) { b.x = X; b.vx *= -e; s = 1; } else if (b.x < -X && b.vx < 0) { b.x = -X; b.vx *= -e; s = 1; } if (b.y > Y && b.vy > 0) { b.y = Y; b.vy *= -e; s = 1; } else if (b.y < -Y && b.vy < 0) { b.y = -Y; b.vy *= -e; s = 1; }
  b.x = kep(b.x, -X, X); b.y = kep(b.y, -Y, Y); return s;
}
function dayRa(b, x, y, r, e) { const dx = b.x - x, dy = b.y - y, d = hyp(dx, dy) || 1e-6, q = b.r + r; if (d >= q) return 0; const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = x + nx * q; b.y = y + ny * q; if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; return -vn; } return 0; }

/* ---------- sát thương ---------- */
function danhChuot(G, c, d, tu, o = {}) {
  if (c.hp <= 0) return; d = Math.max(1, d); c.hp -= d; ev(G, 'trung', { id: c.id, x: c.x, y: c.y, d: Math.round(d), tu, n: G.lien, khien: o.khien || 0, chia: o.chia || 0, loai: c.loai });
  if (c.hp <= 0) { c.hp = 0; if (c.loai === 'bom' && !o.no) { c.ngoi = .38; c.hp = .01; ev(G, 'ngoi', { id: c.id }); return; } haChuot(G, c); }
}
function haChuot(G, c) { c.hp = 0; c.chet = 1; G.ha++; ev(G, 'vo', { id: c.id, x: c.x, y: c.y, loai: c.loai, vx: c.vx, vy: c.vy }); tung(G, c.x, c.y, c.xu, c.loai === 'trum' ? 9 : 5.5); }
function tung(G, x, y, n, v) { for (let i = 0; i < n; i++) { const a = rnd(G) * 6.283, s = v * (.35 + rnd(G) * .75); G.xu.push({ id: G.id++, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: .22, t: 0 }); } ev(G, 'xura', { x, y, n }); }
function danhHeo(G, h, d, tu) {
  if (!h.song) return; h.hp -= d; ev(G, 'nut', { id: h.id, x: h.x, y: h.y, d: Math.round(d), k: 1 - Math.max(0, h.hp) / h.hpM, tu });
  if (h.hp <= 0) { h.hp = 0; h.song = 0; ev(G, 'heovo', { id: h.id, x: h.x, y: h.y, xu: h.xu, vx: h.vx, vy: h.vy }); tung(G, h.x, h.y, Math.floor(h.xu * .6), 7); h.xu = 0; h.vx = h.vy = 0; }
}
function noBom(G, c) { const L = HD.CHUOT.bom; haChuot(G, c); ev(G, 'no', { x: c.x, y: c.y, r: L.no });
  for (const o of G.chuot) if (o !== c && o.hp > 0) { const d = hyp(o.x - c.x, o.y - c.y); if (d < L.no + o.r) { hat(o, c, 13 * (1 - d / (L.no + o.r) * .6)); danhChuot(G, o, 26, 'bom'); } }
  for (const h of G.heo) if (h.song) { const d = hyp(h.x - c.x, h.y - c.y); if (d < L.no + h.r) { if (h === HD.dangLuot(G) && G.pha === 'lan') { hat(h, c, 9); danhHeo(G, h, L.dam * .35, 'bom'); } else danhHeo(G, h, L.dam, 'bom'); } } }
const hat = (o, c, v) => { const dx = o.x - c.x, dy = o.y - c.y, d = hyp(dx, dy) || 1, k = v / (HD.CHUOT[o.loai] ? HD.CHUOT[o.loai].nang : 1); o.vx += dx / d * k; o.vy += dy / d * k; };

/* ---------- chiêu khi được bạn chạm ---------- */
function giup(G, b, a) {
  G.daGiup.push(b.id); b.nay = .55; G.lien++; const d = HD.sucHuc(b) * (1 + .5 * (G.daGiup.length - 1)); b.he = 1 + .5 * (G.daGiup.length - 1); ev(G, 'giup', { id: b.id, loai: b.loai, x: b.x, y: b.y, n: G.daGiup.length });
  if (b.loai === 'gom') { const R = 3.3; ev(G, 'dam', { x: b.x, y: b.y, r: R, id: b.id }); for (const c of G.chuot) if (c.hp > 0 && hyp(c.x - b.x, c.y - b.y) < R + c.r) { hat(c, b, 10); danhChuot(G, c, d * 1.25, 'dam'); } }
  else if (b.loai === 'caosu') { const s = hyp(a.vx, a.vy) || 1, v = HD.HEO[a.loai].v * 1.02 / (1 + .012 * a.xu); a.vx *= v / s; a.vy *= v / s; a.hang = 1.2; ev(G, 'tiep', { id: a.id, x: b.x, y: b.y }); }
  else if (b.loai === 'sat') { let m = null, q = 1e9; for (const c of G.chuot) if (c.hp > 0) { const e = hyp(c.x - b.x, c.y - b.y); if (e < q) { q = e; m = c; } } if (m) { const g = Math.atan2(m.y - b.y, m.x - b.x); b.vx = Math.cos(g) * 19; b.vy = Math.sin(g) * 19; b.lao = .5; ev(G, 'nen', { id: b.id, h: g }); } }
  else if (b.loai === 'kinh') { const g0 = Math.PI / 4; for (let i = 0; i < 4; i++) { const g = g0 + i * Math.PI / 2, ux = Math.cos(g), uy = Math.sin(g); let L = 1e9; for (const [p, u, m] of [[b.x, ux, HD.SAN.x], [b.y, uy, HD.SAN.y]]) L = Math.min(L, u > 0 ? (m - p) / u : (-m - p) / u); ev(G, 'tia', { x: b.x, y: b.y, h: g, l: L, id: b.id }); for (const c of G.chuot) if (c.hp > 0) { const t = (c.x - b.x) * ux + (c.y - b.y) * uy, w = Math.abs((c.x - b.x) * uy - (c.y - b.y) * ux); if (t > 0 && t < L && w < c.r + .25) danhChuot(G, c, d * 1.35, 'tia'); } } }
}
/* chìa khoá dây cót nằm sau lưng: húc trúng thì đau gấp bội và chuột lỡ một lượt */
const trungChia = HD.trungChia = (c, x, y) => Math.cos(Math.atan2(y - c.y, x - c.x) - c.h) < -.6;
const chanKhien = (c, x, y) => c.loai === 'khien' && !(c.choang > 0) && Math.cos(Math.atan2(y - c.y, x - c.x) - c.h) > .35;

function huc(G, h, c, he) {
  const v0 = hyp(h.vx, h.vy), cu = dayRa(h, c.x, c.y, c.r, 1); if (!cu) return; const L = HD.HEO[h.loai], dx = c.x - h.x, dy = c.y - h.y, d = hyp(dx, dy) || 1, ch = chanKhien(c, h.x, h.y), chia = !ch && trungChia(c, h.x, h.y), C = HD.CHUOT[c.loai];
  h.vx *= .955; h.vy *= .955; const day = Math.min(16, (2 + cu * .2) * L.nang * (1 + .02 * h.xu) / C.nang) * (ch ? .35 : 1); c.vx += dx / d * day; c.vy += dy / d * day;
  if (G.t - c.gan < .045) return; c.gan = G.t; G.lien++; G.lienMax = Math.max(G.lienMax, G.lien); const he2 = kep(v0 / L.v, .4, 1.05) * (1 + Math.min(1.5, (G.lien - 1) * .06)) * (he || 1);
  if (chia && !c.kep) { c.kep = 1; c.dem++; c.nham = null; ev(G, 'chia', { id: c.id, x: c.x, y: c.y }); }
  danhChuot(G, c, HD.sucHuc(h) * he2 * (ch ? .15 : chia ? 2.4 : 1), h.id, { khien: ch ? 1 : 0, chia: chia ? 1 : 0 }); ev(G, 'huc', { id: h.id, x: (h.x * c.r + c.x * h.r) / (h.r + c.r), y: (h.y * c.r + c.y * h.r) / (h.r + c.r), v: cu, n: G.lien, khien: ch ? 1 : 0, chia: chia ? 1 : 0, c: c.id });
}

/* ---------- mỗi nhịp ---------- */
const MA_HEO = { a: 6.4, k: .22 }, MA_CHUOT = { a: 17, k: .9 }, MA_XU = { a: 5.5, k: 1.1 };
function vatLi(G) {
  let dong = 0; const A = HD.dangLuot(G);
  for (const h of G.heo) { if (!h.song) continue; if (h.nay > 0) h.nay -= DT; if (h.lao > 0) h.lao -= DT; if (h.hang > 0) h.hang -= DT; const s = ma(h, h === A && G.pha === 'lan' ? (h.hang > 0 ? { a: 1, k: .05 } : MA_HEO) : { a: 15, k: 1 }); if (!s) continue; dong = 1;
    h.x += h.vx * DT; h.y += h.vy * DT; const L = HD.HEO[h.loai]; if (tuong(h, 1 - L.mat)) ev(G, 'tuong', { id: h.id, x: h.x, y: h.y, v: s });
    if (L.mat < 0) { const m = hyp(h.vx, h.vy), M = L.v * 1.05; if (m > M) { h.vx *= M / m; h.vy *= M / m; } }
    for (const k of G.can) { const v = dayRa(h, k.x, k.y, k.r, 1 - L.mat * .5); if (v) ev(G, 'can', { id: h.id, x: h.x, y: h.y, v, i: G.can.indexOf(k) }); }
    if (G.pha === 'lan' && (h === A || h.lao > 0)) for (const c of G.chuot) if (c.hp > 0 && !c.chet) huc(G, h, c, h === A ? 1 : 1.5 * (h.he || 1)); else; else for (const c of G.chuot) if (c.hp > 0) dayRa(h, c.x, c.y, c.r, .3);
    if (h === A && G.pha === 'lan') for (const b of G.heo) if (b !== h && b.song && !G.daGiup.includes(b.id) && hyp(b.x - h.x, b.y - h.y) < b.r + h.r) giup(G, b, h); }
  for (const c of G.chuot) { if (c.chet) continue; if (c.ngoi > 0) { c.ngoi -= DT; dong = 1; if (c.ngoi <= 0) { noBom(G, c); continue; } }
    const s = ma(c, c.lao > 0 ? { a: 2, k: 0 } : MA_CHUOT); if (c.lao > 0) { c.lao -= s * DT; if (c.lao <= 0) { c.vx *= .3; c.vy *= .3; } } if (!s) { c.lao = 0; continue; } dong = 1; c.x += c.vx * DT; c.y += c.vy * DT;
    if (tuong(c, .5)) { if (c.lao > 0) { c.lao = 0; c.vx *= .4; c.vy *= .4; ev(G, 'dapTuong', { id: c.id, x: c.x, y: c.y }); } } for (const k of G.can) if (dayRa(c, k.x, k.y, k.r, .5) && c.lao > 0) { c.lao = 0; c.vx *= .4; c.vy *= .4; }
    for (const h of G.heo) if (h.song && hyp(h.x - c.x, h.y - c.y) < h.r + c.r) { if (c.lao > 0) { const L = HD.CHUOT[c.loai]; danhHeo(G, h, L.dam, c.loai); if (h.song) { const d = hyp(h.x - c.x, h.y - c.y) || 1; h.vx += (h.x - c.x) / d * 9; h.vy += (h.y - c.y) / d * 9; } c.lao = 0; c.vx *= -.35; c.vy *= -.35; } dayRa(c, h.x, h.y, h.r, .4); }
    for (const o of G.chuot) if (o !== c && !o.chet) { const v = dayRa(c, o.x, o.y, o.r, .35); if (v > 3) { const mo = HD.CHUOT[o.loai].nang, mc = HD.CHUOT[c.loai].nang, d = hyp(o.x - c.x, o.y - c.y) || 1; o.vx += (o.x - c.x) / d * v * .8 * mc / mo; o.vy += (o.y - c.y) / d * v * .8 * mc / mo; if (v > 5) { const q = c.lao > 0 ? HD.CHUOT[c.loai].dam * 1.1 : 6; danhChuot(G, o, q, 'chuot'); if (!(c.lao > 0)) danhChuot(G, c, 5, 'chuot'); c.lao = 0; ev(G, 'cham', { x: (c.x + o.x) / 2, y: (c.y + o.y) / 2 }); } } } }
  for (const x of G.xu) { x.t += DT; const s = ma(x, MA_XU); if (s) { x.x += x.vx * DT; x.y += x.vy * DT; tuong(x, .6); for (const k of G.can) dayRa(x, k.x, k.y, k.r, .5); if (s > 1.2) dong = 1; }
    if (x.t > .32) for (const h of G.heo) if (h.song && hyp(h.x - x.x, h.y - x.y) < h.r + .34) { h.xu++; x.het = 1; ev(G, 'an', { id: h.id, x: x.x, y: x.y, xu: h.xu }); break; } }
  if (G.xu.some(x => x.het)) G.xu = G.xu.filter(x => !x.het); if (G.chuot.some(c => c.chet)) G.chuot = G.chuot.filter(c => !c.chet); return dong;
}
/* lượt của chuột: từng con lên dây, con nào hết đếm thì ra đòn */
function raDon(G, c) {
  const L = HD.CHUOT[c.loai], n = c.nham; ev(G, 'don', { id: c.id, loai: c.loai, k: n ? n.k : 'trom' });
  if (c.loai === 'trom') { let m = null, q = 1e9; for (const x of G.xu) { const d = hyp(x.x - c.x, x.y - c.y); if (d < q) { q = d; m = x; } } if (m) { const an = G.xu.filter(x => hyp(x.x - m.x, x.y - m.y) < 1.6); c.di = { x: kep(m.x, -4.3, 4.3), y: kep(m.y, -8.3, 8.3), an: an.map(x => x.id), t: .45, x0: c.x, y0: c.y }; } }
  else if (n && n.k === 'lao') { const v = Math.sqrt(8 * 8 + 4 * n.d) + 9; c.vx = Math.cos(n.h) * v; c.vy = Math.sin(n.h) * v; c.lao = n.d; if (c.loai === 'trum') c.ch++; }
  else if (n && n.k === 'no') noBom(G, c);
  else if (n && n.k === 'dam') { c.ch++; ev(G, 'damTrum', { x: c.x, y: c.y, r: n.r }); for (const h of G.heo) if (h.song && hyp(h.x - c.x, h.y - c.y) < n.r + h.r * .5) { danhHeo(G, h, L.dam, 'trum'); hat(h, c, 11); } }
  else if (n && n.k === 'goi') { c.ch++; for (let i = 0; i < 2 && G.chuot.length < 7; i++) { const m = themChuot(G, rnd(G) < .35 ? 'bom' : 'linh', null, c); m.moi = 1; nham(G, m); ev(G, 'goi', { id: m.id, x: m.x, y: m.y }); } }
}
HD.nhip = G => {
  G.t += DT; let dong = 0;
  if (G.pha === 'lan') { G.tl += DT; dong = vatLi(G); if (!dong || G.tl > 11) { const h = HD.dangLuot(G); h.vx = h.vy = 0; ketLan(G); } }
  else if (G.pha === 'dich') { const D = G.dich; dong = vatLi(G); for (const c of G.chuot) if (c.di) { const q = c.di; q.t -= DT; dong = 1; const k = kep(1 - q.t / .45, 0, 1); c.x = q.x0 + (q.x - q.x0) * k; c.y = q.y0 + (q.y - q.y0) * k; if (q.t <= 0) { const n = G.xu.length; G.xu = G.xu.filter(x => !q.an.includes(x.id)); c.xu += n - G.xu.length; c.hp = Math.min(c.hpM * 2, c.hp + 4 * (n - G.xu.length)); c.r = Math.min(.95, HD.CHUOT.trom.r + (c.xu - 4) * .02); ev(G, 'nuot', { id: c.id, n: n - G.xu.length, x: c.x, y: c.y }); c.di = null; } }
    if (!dong) { D.nghi -= DT; if (D.nghi <= 0) { let c = null; while (D.ds.length && !c) { const id = D.ds.shift(); c = G.chuot.find(o => o.id === id); } if (c) { raDon(G, c); c.dem = HD.CHUOT[c.loai].dem; D.nghi = .28; } else ketDich(G); } } }
  else if (G.pha === 'nghi') { G.nghi -= DT; vatLi(G); if (G.nghi <= 0) { if (G.dot + 1 >= HD.DOT.length) { G.pha = 'thang'; ev(G, 'thang', {}); } else HD.vaoDot(G, G.dot + 1); } }
};
function het(G) { if (!G.heo.some(h => h.song)) { G.pha = 'thua'; ev(G, 'thua', {}); return true; } if (!G.chuot.length) { G.pha = 'nghi'; G.nghi = 1.7; const h = heoGan(G, 0, 0); for (const x of G.xu) { const m = heoGan(G, x.x, x.y) || h; m.xu++; ev(G, 'an', { id: m.id, x: x.x, y: x.y, xu: m.xu, bay: 1 }); } G.xu = []; sang(G); ev(G, 'sach', { n: G.dot }); return true; } return false; }
const sang = G => { for (let i = 0; i < G.heo.length; i++) { G.luot = (G.luot + 1) % G.heo.length; if (G.heo[G.luot].song) return; } };
function ketLan(G) { ev(G, 'dung', { n: G.lien }); if (het(G)) return; G.pha = 'dich'; const ds = []; for (const c of G.chuot) { c.dem--; ev(G, 'day', { id: c.id, dem: c.dem }); if (c.dem <= 0) ds.push(c.id); } G.dich = { ds, nghi: .22 }; }
function ketDich(G) { G.dich = null; if (het(G)) return; for (const c of G.chuot) { c.moi = 0; c.kep = 0; nham(G, c); } sang(G); G.pha = 'ngam'; ev(G, 'luot', { id: HD.dangLuot(G).id }); }

/* đường bay dự đoán: đi thử tới lần chạm địch đầu tiên, tối đa vài lần nảy tường */
HD.duong = (G, huong, luc, nay = 2) => {
  const h = HD.dangLuot(G), L = HD.HEO[h.loai], v = HD.tocBung(h, luc), b = { x: h.x, y: h.y, vx: Math.cos(huong) * v, vy: Math.sin(huong) * v, r: h.r }, P = [[b.x, b.y]]; let n = 0, giup = [], cham = null;
  for (let i = 0; i < 260; i++) { if (!ma(b, MA_HEO)) break; b.x += b.vx * DT; b.y += b.vy * DT; for (const o of G.heo) if (o !== h && o.song && !giup.includes(o.id) && hyp(o.x - b.x, o.y - b.y) < o.r + b.r) giup.push(o.id);
    let s = tuong(b, 1 - L.mat); for (const k of G.can) if (dayRa(b, k.x, k.y, k.r, 1 - L.mat * .5)) s = 1; for (const c of G.chuot) if (hyp(c.x - b.x, c.y - b.y) < c.r + b.r) { const x = b.x, y = b.y; dayRa(b, c.x, c.y, c.r, 1); const q = hyp(b.vx, b.vy) || 1; P.push([x, y]); cham = { id: c.id, x, y, h: [b.vx / q, b.vy / q] }; return { P, cham, giup }; }
    if (s) { P.push([b.x, b.y]); if (++n > nay) break; } }
  P.push([b.x, b.y]); return { P, cham, giup };
};
/* chạy tới khi cần người chơi hoặc hết ván */
HD.chay = (G, toi = 40) => { let n = 0; while (G.pha !== 'ngam' && G.pha !== 'thang' && G.pha !== 'thua' && n < toi * 120) { HD.nhip(G); n++; } return n; };
if (typeof module !== 'undefined') module.exports = HD;
})(typeof globalThis !== 'undefined' ? globalThis : this);
