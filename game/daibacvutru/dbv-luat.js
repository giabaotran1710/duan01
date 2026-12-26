/* Đại bác vũ trụ: luật chơi, lực hút và sinh màn. Không đụng tới màn hình nên chạy được cả trong node (tool/daibacvutru-check.js).
   - Ngoài không gian không có gì kéo đạn rơi xuống: đạn bay thẳng, chỉ cong khi lọt vào vùng hút của một hành tinh hoặc hố đen (và khi có gió).
   - Đạn nảy khỏi mép màn, mặt đất, tường và hành tinh; chỉ hố đen là nuốt luôn.
   - Mỗi loại hành tinh luôn hút đúng một lực: GM/d² bên trong nửa vùng hút, rồi giảm êm về 0 ở mép vòng vẽ trên màn.
   - Mọi thứ chạy theo nhịp cố định NHIP, nên đường ngắm, bộ kiểm tra màn và viên đạn thật cùng nằm trên một đường cong, máy nhanh hay chậm cũng vậy. */
(function (goc) {
'use strict';

const NHIP = 1 / 240;
const NAY = 0.68;                 // đạn nảy khỏi tường, mép màn, mặt đất và hành tinh
const NAY_TOI_DA = 6;             // nảy quá số này thì vỡ
const NAY_NGAM = 2;               // đường ngắm và bộ kiểm tra màn tính tới lần nảy này
const KHIEN = 0.78;               // nửa góc che của khiên
const DAN_TOI_DA = 5;
const HET_GIO = 6;                // đạn bay quá lâu thì tự nổ
const GOC_MIN = -Math.PI * 0.49, GOC_MAX = 0.3;
const V_MIN = 0.70, V_MAX = 1.55; // tốc độ bắn, tính theo cỡ màn S mỗi giây

/* r: bán kính, gm: sức hút, R: vùng hút; đều tính theo S nên màn to nhỏ hút như nhau. bac: 1 nhẹ, 2 vừa, 3 mạnh, 4 hố đen */
const LOAI = {
  da:   { r: 0.043, gm: 0.016, R: 0.175, bac: 1 },
  cat:  { r: 0.056, gm: 0.033, R: 0.235, bac: 2 },
  bang: { r: 0.056, gm: 0.033, R: 0.235, bac: 2 },
  bien: { r: 0.056, gm: 0.033, R: 0.235, bac: 2 },
  lua:  { r: 0.056, gm: 0.033, R: 0.235, bac: 2 },
  khi:  { r: 0.078, gm: 0.062, R: 0.310, bac: 3 },
  lo:   { r: 0.040, gm: 0.095, R: 0.340, bac: 4 }
};
const VUA = ['cat', 'bang', 'bien', 'lua'];

function kep(a, b, v) { return v < a ? a : v > b ? b : v; }

function taoTheGioi(W, H) {
  const gy = H - H * 0.17, S = Math.sqrt(W * gy);
  const k = kep(0.85, 1.3, S / 720);
  return { W, H, gy, S, k, br: 12 * k, wind: 0, bodies: [], walls: [], targets: [],
    px: Math.min(80, W * 0.2), py: gy - 42 * k, nong: 56 * k, t: 0, hut: true };
}
function mieng(w, ang) { return { x: w.px + Math.cos(ang) * w.nong, y: w.py + Math.sin(ang) * w.nong }; }
function tocDo(w, pw) { return (V_MIN + pw * (V_MAX - V_MIN)) * w.S; }
function vatThe(w, loai, x, y) {
  const L = LOAI[loai], S = w.S;
  return { loai, x, y, r: L.r * S, gm: L.gm * S * S * S, R: L.R * S, bac: L.bac, quay: 0 };
}

/* gia tốc tại (x, y) */
const G = { x: 0, y: 0 };
function giaToc(w, x, y) {
  let ax = w.wind * w.S / 700, ay = 0;
  if (w.hut) for (const b of w.bodies) {
    const dx = b.x - x, dy = b.y - y, d2 = dx * dx + dy * dy;
    if (d2 >= b.R * b.R) continue;
    const d = Math.sqrt(d2);
    let q = d / b.R, m = 1;
    if (q > 0.5) { q = (q - 0.5) * 2; m = 1 - q * q * (3 - 2 * q); }
    const a = b.gm * m / (Math.max(d2, b.r * b.r * 0.5) * (d || 1));
    ax += dx * a; ay += dy * a;
  }
  G.x = ax; G.y = ay;
}
function phongDan(w, ang, pw) {
  const m = mieng(w, ang), v = tocDo(w, pw);
  const o = { x: m.x, y: m.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, ax: 0, ay: 0, nay: 0, t: 0, song: true };
  giaToc(w, o.x, o.y); o.ax = G.x; o.ay = G.y;
  return o;
}
/* một nhịp bay (Verlet), rồi xét va chạm với hành tinh, hố đen, mặt đất, tường, ra khỏi màn. Trả về lý do kết thúc hoặc '' */
function buocBay(w, o) {
  const h = NHIP;
  o.x += o.vx * h + o.ax * h * h / 2;
  o.y += o.vy * h + o.ay * h * h / 2;
  giaToc(w, o.x, o.y);
  o.vx += (o.ax + G.x) * h / 2;
  o.vy += (o.ay + G.y) * h / 2;
  o.ax = G.x; o.ay = G.y; o.t += h;
  let nay = false;
  for (const b of w.bodies) {
    const dx = o.x - b.x, dy = o.y - b.y, q = b.r + (b.bac === 4 ? 0 : w.br * 0.85), d2 = dx * dx + dy * dy;
    if (d2 >= q * q) continue;
    if (b.bac === 4) { o.dung = b; return 'nuot'; }
    const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d, vn = o.vx * nx + o.vy * ny;   // nảy trên mặt cầu
    o.x = b.x + nx * q; o.y = b.y + ny * q;
    if (vn < 0) { o.vx -= (1 + NAY) * vn * nx; o.vy -= (1 + NAY) * vn * ny; o.dung = b; nay = true; }
  }
  const br = w.br;
  if (o.x < br) { o.x = br; o.vx = Math.abs(o.vx) * NAY; nay = true; }
  else if (o.x > w.W - br) { o.x = w.W - br; o.vx = -Math.abs(o.vx) * NAY; nay = true; }
  if (o.y < br) { o.y = br; o.vy = Math.abs(o.vy) * NAY; nay = true; }
  else if (o.y > w.gy - br) { o.y = w.gy - br; o.vy = -Math.abs(o.vy) * NAY; o.vx *= 0.94; nay = true; }
  for (const q of w.walls) {
    const r = w.br;
    if (o.x + r > q.x && o.x - r < q.x + q.w && o.y + r > q.y && o.y - r < q.y + q.h) {
      const L = q.x + q.w - (o.x - r), Rr = o.x + r - q.x, T = q.y + q.h - (o.y - r), B = o.y + r - q.y;
      const m = Math.min(L, Rr, T, B);
      if (m === L) { o.x = q.x + q.w + r; o.vx = Math.abs(o.vx) * NAY; }
      else if (m === Rr) { o.x = q.x - r; o.vx = -Math.abs(o.vx) * NAY; }
      else if (m === T) { o.y = q.y + q.h + r; o.vy = Math.abs(o.vy) * NAY; }
      else { o.y = q.y - r; o.vy = -Math.abs(o.vy) * NAY; }
      nay = true;
      break;
    }
  }
  if (nay) { giaToc(w, o.x, o.y); o.ax = G.x; o.ay = G.y; if (++o.nay > NAY_TOI_DA) return 'vo'; }
  if (o.t > HET_GIO) return 'het';
  return '';
}
function khienChe(t, x, y) {
  let d = Math.atan2(y - t.y, x - t.x) - t.shieldAngle;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return Math.abs(d) < KHIEN;
}

/* ===== chuyển động của bia và tường ===== */
function buocCanh(w) {
  const h = NHIP;
  w.t += h;
  for (const o of w.walls) {
    const m = o.mv;
    if (!m) continue;
    m.ph += m.sp * h;
    if (m.ax === 'x') o.x = m.bx + Math.sin(m.ph) * m.amp; else o.y = m.by + Math.sin(m.ph) * m.amp;
  }
  for (const t of w.targets) {
    if (t.hit) continue;
    if (t.type === 'swing') {
      t.omega += -(950 * 1.15 / t.L) * Math.sin(t.theta) * h;
      t.theta += t.omega * h;
      t.x = t.pivotX + t.L * Math.sin(t.theta);
      t.y = t.pivotY + t.L * Math.cos(t.theta);
      t.rot = -t.theta;
    } else if (t.type === 'oscillate') {
      t.phase += t.oscSpeed * h;
      t.y = t.baseY + Math.sin(t.phase) * t.amplitude;
      t.rot += t.rotSpeed * h;
    } else if (t.type === 'patrol') {
      t.y += t.vy * h;
      if (t.y <= t.topY) { t.y = t.topY; t.vy = Math.abs(t.vy); }
      else if (t.y >= t.bottomY) { t.y = t.bottomY; t.vy = -Math.abs(t.vy); }
    } else if (t.type === 'patrolX') {
      t.x += t.vx * h;
      if (t.x <= t.leftX) { t.x = t.leftX; t.vx = Math.abs(t.vx); }
      else if (t.x >= t.rightX) { t.x = t.rightX; t.vx = -Math.abs(t.vx); }
    } else if (t.type === 'shield') t.shieldAngle += t.shieldSpeed * h;
    else if (t.type === 'bomb') t.rot += t.rotSpeed * h;
  }
}

/* ===== cấu hình màn ===== */
function cauHinh(n) {
  const c = n <= 10
    ? { bia: [2, 2, 2, 3, 3, 3, 3, 4, 4, 4][n - 1] || 2, tuong: n >= 4 ? 1 : 0, gio: [0, n <= 3 ? 0 : Math.min(50, 8 + (n - 2) * 5)], diDong: 0 }
    : n <= 15 ? { bia: 5, tuong: 2, gio: [51, 120], diDong: 0 }
    : n <= 22 ? { bia: 6, tuong: 2, gio: [75, 160], diDong: 0.5 }
    : { bia: 6, tuong: 3, gio: [100, 200], diDong: 0.6 };
  // hành tinh: v = vừa, n = nhẹ, k = khí (mạnh), l = hố đen
  c.troi = n === 1 ? 'v' : n === 2 ? 'k' : n === 3 ? 'vn' : n === 4 ? 'vl' : n <= 6 ? 'kv' : n <= 8 ? 'vnl' : n <= 10 ? 'kvl' : n <= 22 ? 'kvnl' : 'kvvl';
  c.khuat = n <= 3 ? 1 : n <= 10 ? 2 : 3;   // số bia bắn thẳng không bao giờ tới
  return c;
}
function khung(t) {   // vùng một bia có thể chiếm
  let l = t.x - t.r, r = t.x + t.r, tr = t.y - t.r, d = t.y + t.r;
  if (t.type === 'patrolX') { l = t.leftX - t.r; r = t.rightX + t.r; }
  if (t.type === 'oscillate') { tr = t.baseY - t.amplitude - t.r; d = t.baseY + t.amplitude + t.r; }
  if (t.type === 'patrol') { tr = t.topY - t.r; d = t.bottomY + t.r; }
  if (t.type === 'swing') { const a = Math.sin(t.bien) * t.L; l = t.pivotX - a - t.r; r = t.pivotX + a + t.r; tr = t.pivotY - 6; d = t.pivotY + t.L + t.r; }
  return { l, r, t: tr, d };
}
function khungTuong(o) {
  if (!o.mv) return { l: o.x, r: o.x + o.w, t: o.y, d: o.y + o.h };
  const a = o.mv.amp, h = o.mv.ax === 'x';
  return { l: o.mv.bx - (h ? a : 0), r: o.mv.bx + o.w + (h ? a : 0), t: o.mv.by - (h ? 0 : a), d: o.mv.by + o.h + (h ? 0 : a) };
}
function dam(a, b, g) { return a.r + g > b.l && a.l - g < b.r && a.d + g > b.t && a.t - g < b.d; }
function damTron(q, b, g) {
  const x = kep(q.l, q.r, b.x), y = kep(q.t, q.d, b.y), R = (b.bac === 4 ? b.r * 2.3 : b.loai === 'khi' ? b.r * 1.15 : b.r) + g;
  return (x - b.x) ** 2 + (y - b.y) ** 2 < R * R;
}
/* các vị trí tiêu biểu của bia đang chuyển động */
function mauViTri(t) {
  if (t.type === 'oscillate') return [[t.x, t.baseY - t.amplitude], [t.x, t.baseY], [t.x, t.baseY + t.amplitude]];
  if (t.type === 'patrol') return [[t.x, t.topY], [t.x, (t.topY + t.bottomY) / 2], [t.x, t.bottomY]];
  if (t.type === 'patrolX') return [[t.leftX, t.y], [(t.leftX + t.rightX) / 2, t.y], [t.rightX, t.y]];
  if (t.type === 'swing') { const a = t.bien * 0.9; return [-a, 0, a].map(q => [t.pivotX + t.L * Math.sin(q), t.pivotY + t.L * Math.cos(q)]); }
  return [[t.x, t.y]];
}

/* quét cả lưới góc và lực: ghi lại mọi điểm đạn đi qua */
function quet(w, nGoc, nLuc, hut, nayMax) {
  const cu = w.hut; w.hut = hut;
  const X = [], Y = [], I = [], N = []; let id = 0;
  for (let a = 0; a < nGoc; a++) for (let p = 0; p < nLuc; p++, id++) {
    const o = phongDan(w, GOC_MIN + (GOC_MAX - GOC_MIN) * (a + 0.5) / nGoc, 0.09 + 0.91 * p / (nLuc - 1));
    for (let i = 0; i < 1700; i++) {
      const e = buocBay(w, o);
      if (e || o.nay > nayMax) break;
      if (i % 3 === 0) { X.push(o.x); Y.push(o.y); I.push(id); N.push(o.nay); }
    }
  }
  w.hut = cu;
  // chia điểm vào ô vuông để đếm cho nhanh
  const O = 32, cot = Math.ceil(w.W / O) + 1, hang = Math.ceil(w.H / O) + 1, n = X.length, dau = new Int32Array(cot * hang + 1), o_ = new Int32Array(n);
  for (let i = 0; i < n; i++) { const c = kep(0, cot - 1, X[i] / O | 0) + kep(0, hang - 1, Y[i] / O | 0) * cot; o_[i] = c; dau[c + 1]++; }
  for (let i = 0; i < cot * hang; i++) dau[i + 1] += dau[i];
  const vt = dau.slice(), P = { X: new Float32Array(n), Y: new Float32Array(n), I: new Int32Array(n), N: new Uint8Array(n) };
  for (let i = 0; i < n; i++) { const k = vt[o_[i]]++; P.X[k] = X[i]; P.Y[k] = Y[i]; P.I[k] = I[i]; P.N[k] = N[i]; }
  return Object.assign(P, { O, cot, hang, dau, dau_: new Int32Array(id).fill(-1), luot: 0, so: id });
}
function dem(q, x, y, r, dung, thang) {   // bao nhiêu phát bắn chạm được một vòng tròn; thang: chỉ tính đoạn chưa nảy
  const { X, Y, I, N, O, cot, hang, dau, dau_ } = q, r2 = r * r, L = ++q.luot; let c = 0;
  const c0 = kep(0, cot - 1, (x - r) / O | 0), c1 = kep(0, cot - 1, (x + r) / O | 0), h0 = kep(0, hang - 1, (y - r) / O | 0), h1 = kep(0, hang - 1, (y + r) / O | 0);
  for (let h = h0; h <= h1; h++) for (let i = dau[h * cot + c0], e = dau[h * cot + c1 + 1]; i < e; i++) {
    if (dau_[I[i]] === L || (thang && N[i])) continue;
    const dx = X[i] - x, dy = Y[i] - y;
    if (dx * dx + dy * dy < r2) { c++; dau_[I[i]] = L; if (dung && c >= dung) return c; }
  }
  return c;
}

function taoBia(w, type, rng) {
  const k = w.k, r = (type === 'bomb' ? 16 : type === 'shield' ? 20 : type === 'swing' || type === 'oscillate' ? 18 : type === 'normal' ? 18 + rng() * 8 : 17) * k;
  const hue = { bomb: 0, shield: 210, swing: 270, oscillate: 30, patrol: 170, patrolX: 320, normal: 140 }[type];
  return { type, r, hue, x: 0, y: 0, vx: 0, vy: 0, rot: rng() * 6.28, rotSpeed: 0, hit: false,
    sides: { oscillate: 6, patrolX: 3, patrol: 4, swing: 5, shield: 6, bomb: 4 }[type] || 5 + Math.floor(rng() * 3) };
}
function datBia(w, t, x, y, rng) {
  const k = w.k;
  t.x = x; t.y = y;
  if (t.type === 'oscillate') { t.baseY = y; t.amplitude = (35 + rng() * 45) * k; t.phase = rng() * 6.28; t.oscSpeed = 1.4 + rng() * 1.2; t.rotSpeed = 0.5; t.rot = 0; t.y = y + Math.sin(t.phase) * t.amplitude; }
  else if (t.type === 'patrolX') { const a = (36 + rng() * 34) * k; t.leftX = x - a; t.rightX = x + a; t.vx = (rng() < 0.5 ? -1 : 1) * (80 + rng() * 70) * k; t.rot = 0; }
  else if (t.type === 'patrol') { const a = (40 + rng() * 40) * k; t.topY = y - a; t.bottomY = y + a; t.vy = (rng() < 0.5 ? -1 : 1) * (80 + rng() * 60) * k; t.rot = 0; }
  else if (t.type === 'swing') { t.L = (80 + rng() * 50) * k; t.pivotX = x; t.pivotY = y - t.L; t.theta = (rng() < 0.5 ? -1 : 1) * (0.32 + rng() * 0.3); t.bien = Math.abs(t.theta); t.omega = 0; t.x = t.pivotX + t.L * Math.sin(t.theta); t.y = t.pivotY + t.L * Math.cos(t.theta); }
  else if (t.type === 'shield') { t.shieldAngle = rng() * 6.28; t.shieldSpeed = (0.8 + rng() * 0.8) * (rng() < 0.5 ? -1 : 1); }
  else if (t.type === 'bomb') { t.blastRadius = 145 * k; t.rotSpeed = 0.6; }
}

function cacLoaiBia(n, count, rng) {
  const eo = [];
  const them = (loai, tu) => { for (let i = Math.min(Math.floor((n - tu + 2) / 2), 2); i > 0 && n >= tu; i--) eo.push(loai); };
  them('oscillate', 3); them('patrolX', 4); them('swing', 5); them('patrol', 6); them('shield', 7); them('bomb', 6);
  const tron = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ds = tron(eo).slice(0, Math.max(0, count - 2));
  while (ds.length < count) ds.push('normal');
  return tron(ds);
}

function thuMan(n, W, H, rng, bot) {
  const w = taoTheGioi(W, H), c = cauHinh(n), S = w.S, gy = w.gy;
  w.wind = (c.gio[0] + rng() * (c.gio[1] - c.gio[0])) * (rng() < 0.5 ? -1 : 1);
  if (Math.abs(w.wind) < 4) w.wind = 0;
  const tren = W > 600 ? Math.max(H * 0.10, Math.min(62, H * 0.17)) : Math.max(H * 0.115, 96);   // chừa chỗ cho điểm, đạn và gió
  const goc = (l, r) => (r > W - 132 || l < 104) ? Math.max(tren, 88) : tren;   // hai góc trên có số điểm và số đạn
  const m0 = { x: w.px + w.nong * 0.7, y: w.py - w.nong * 0.7 };

  // 1. hành tinh và hố đen
  const troi = bot.troi ? c.troi.slice(0, Math.max(1, c.troi.length - bot.troi)) : c.troi;
  const vua = VUA.slice().sort(() => rng() - 0.5);
  for (const kt of troi) {
    const loai = kt === 'v' ? vua.pop() : kt === 'n' ? 'da' : kt === 'k' ? 'khi' : 'lo';
    let xong = false;
    for (let i = 0; i < 60 && !xong; i++) {
      const b = vatThe(w, loai, W * 0.22 + rng() * W * 0.68, tren + rng() * (gy - tren));
      const le = (loai === 'lo' ? b.r * 2.4 : b.r) + S * 0.02;
      if (b.x + le > W || b.y - le < goc(b.x - b.r, b.x + b.r) * 0.75 + (goc(b.x - b.r, b.x + b.r) > tren ? 20 : 0) || b.y + le > gy - S * 0.05) continue;
      if (Math.hypot(b.x - m0.x, b.y - m0.y) < Math.max(b.R * 0.62, b.r + S * 0.13)) continue;
      if (w.bodies.some(o => Math.hypot(o.x - b.x, o.y - b.y) < o.r + b.r + S * (o.bac + b.bac > 5 ? 0.17 : 0.12))) continue;
      w.bodies.push(b); xong = true;
    }
    if (!xong) return null;
  }

  // 2. tường
  for (let i = 0; i < Math.max(0, c.tuong - bot.tuong); i++) {
    for (let th = 0; th < 60; th++) {
      const ngang = rng() < 0.5;
      const ww = ngang ? Math.min(W * 0.30, (90 + rng() * 60) * w.k) : (18 + rng() * 14) * w.k;
      const hh = ngang ? (26 + rng() * 10) * w.k : Math.min(H * 0.3, (60 + rng() * 80) * w.k);
      const o = { x: W * 0.32 + rng() * (W * 0.64 - ww), y: tren + rng() * (gy - S * 0.1 - hh - tren), w: ww, h: hh };
      if (o.y < goc(o.x, o.x + ww) || o.x + ww > W - 8) continue;
      if (rng() < c.diDong) {
        const ax = rng() < 0.5 ? 'x' : 'y', amp = (30 + rng() * 40) * w.k;
        o.mv = { ax, amp, sp: 0.7 + rng() * 0.8, ph: 0, bx: o.x, by: o.y };
        const q = khungTuong(o);
        if (q.l < W * 0.28 || q.r > W - 6 || q.t < tren * 0.8 || q.d > gy - S * 0.06) continue;
      }
      const q = khungTuong(o);
      if (w.walls.some(p => dam(khungTuong(p), q, 20)) || w.bodies.some(b => damTron(q, b, w.br * 2.6))) continue;
      w.walls.push(o); break;
    }
  }

  // 3. quét mọi phát bắn: có lực hút và không có lực hút
  const co = quet(w, 120, 10, true, NAY_NGAM), kh = quet(w, 200, w.wind ? 6 : 1, false, 0);

  // 4. đặt bia ở chỗ bắn tới được; bia khuất nằm nơi bắn thẳng không bao giờ tới
  const loai = cacLoaiBia(n, Math.max(2, c.bia - (bot.bia || 0)), rng);
  const khuat = Math.min(c.khuat, c.bia) - bot.khuat;
  // vài màn đầu rộng tay hơn để kịp quen lực hút
  const tranDe = co.so * Math.max(0.014, 0.045 - n * 0.002, 0.095 - n * 0.02), sanKho = co.so * Math.max(0.0035, 0.032 - n * 0.007);
  const thuTu = loai.map((t, i) => i).sort((a, b) => (loai[a] === 'normal' ? 0 : 1) - (loai[b] === 'normal' ? 0 : 1));
  let conKhuat = Math.max(1, khuat);
  for (const i of thuTu) {
    const t = taoBia(w, loai[i], rng), an = conKhuat > 0; let xong = false;
    for (let th = 0; th < 260 && !xong; th++) {
      let x, y;
      if (an) {   // phía sau một hành tinh, nhìn từ khẩu pháo
        const b = w.bodies[Math.floor(rng() * w.bodies.length)];
        const g = Math.atan2(b.y - w.py, b.x - w.px) + (rng() - 0.5) * 0.12, d = Math.hypot(b.x - w.px, b.y - w.py) + b.r + t.r + S * (0.03 + rng() * 0.45);
        x = w.px + Math.cos(g) * d; y = w.py + Math.sin(g) * d;
      } else { x = W * 0.34 + rng() * W * 0.62; y = tren + rng() * (gy - tren); }
      datBia(w, t, x, y, rng);
      const q = khung(t);
      if (q.l < W * 0.28 || q.r > W - 8 || q.t < goc(q.l, q.r) || q.d > gy - 10) continue;
      if (w.targets.some(o => dam(khung(o), q, 14)) || w.walls.some(o => dam(khungTuong(o), q, 13)) || w.bodies.some(b => damTron(q, b, w.br * 0.9))) continue;
      const mau = mauViTri(t), R = t.r + w.br;
      if (an && mau.some(p => dem(kh, p[0], p[1], R + 5, 1))) continue;   // dư 5 px để phát sượt cũng không lọt
      const c1 = mau.map(p => dem(co, p[0], p[1], R, 0, true));
      // bia khuất phải tới được bằng đường cong, không cần nhờ nảy; bia thường thì được nhờ nảy
      if (Math.min(...(an ? c1 : mau.map(p => dem(co, p[0], p[1], R)))) < sanKho) continue;
      const tb = c1.reduce((a, b) => a + b, 0) / c1.length;
      if (tb > tranDe * (an ? 1.5 : 1)) continue;
      t.khuat = an; t.de = tb / co.so;
      w.targets.push(t); xong = true;
    }
    if (!xong) return null;
    if (an) conKhuat--;
  }
  w.maxAmmo = Math.min(w.targets.length, DAN_TOI_DA);
  // 6 bia mà chỉ có 5 viên: phải có một phát hạ được từ hai bia trở lên
  if (w.targets.length > w.maxAmmo && !coPhatDoi(w)) return null;
  w.n = n;
  w.difficulty = doKho(w);
  return w;
}

function coPhatDoi(w) {
  const bom = w.targets.filter(t => t.type === 'bomb');
  for (const b of bom) if (w.targets.some(t => t !== b && mauViTri(t).every(p => Math.hypot(p[0] - b.x, p[1] - b.y) < b.blastRadius * 0.95))) return true;
  for (let a = 0; a < 150; a++) for (let p = 0; p < 10; p++) {
    const o = phongDan(w, GOC_MIN + (GOC_MAX - GOC_MIN) * a / 149, 0.09 + 0.91 * p / 9), da = new Set();
    for (let i = 0; i < 2000; i++) {
      if (buocBay(w, o) || o.nay > NAY_NGAM) break;
      for (const t of w.targets) if (!da.has(t) && (t.x - o.x) ** 2 + (t.y - o.y) ** 2 < (t.r + w.br) ** 2) { da.add(t); o.vx *= 0.76; o.vy *= 0.76; }
      if (da.size >= 2) return true;
    }
  }
  return false;
}

function doKho(w) {
  let d = 0;
  for (const t of w.targets) d += { oscillate: 2.5, patrolX: 3.5, patrol: 3, swing: 3, shield: 4, bomb: 2 }[t.type] || 1;
  for (const o of w.walls) d += o.mv ? 4 : 2.5;
  for (const b of w.bodies) d += b.bac === 4 ? 3 : 1.5;
  return Math.round((d + Math.abs(w.wind) / 30) * 10) / 10;
}

/* luôn trả về một màn đã kiểm tra: không ghép được thì bớt tường, rồi bớt bia khuất, sau cùng mới bớt hành tinh */
function taoMan(n, W, H, rng) {
  rng = rng || Math.random;
  const nac = [[0, 0, 0, 40], [1, 0, 0, 25], [1, 1, 0, 25], [2, 1, 0, 25], [3, 1, 1, 40], [3, 2, 2, 60], [3, 3, 3, 60], [3, 3, 3, 60, 1], [3, 3, 4, 400, 3]];
  let lan = 0;
  for (const [tuong, khuat, troi, so, bia] of nac) for (let i = 0; i < so; i++) {
    lan++;
    const w = thuMan(n, W, H, rng, { tuong, khuat, troi, bia });
    if (w) { w.lan = lan; w.bot = [tuong, khuat, troi]; return w; }
  }
  return null;
}

/* ===== một phát bắn thật: gọi mỗi nhịp, bao(ten, dữ liệu) để phần hình và tiếng phản ứng ===== */
function haBia(w, o, t, bao) {
  const dx = t.x - o.x, dy = t.y - o.y, d = Math.hypot(dx, dy) || 1, v = Math.hypot(o.vx, o.vy) * 0.62 + 120;
  t.hit = true;
  t.vx = dx / d * v; t.vy = dy / d * v; t.rotSpeed = (Math.random() - 0.5) * 24;
  o.vx *= 0.76; o.vy *= 0.76;
  bao('ha', t);
  if (t.type === 'bomb') noBom(w, t, bao);
}
function noBom(w, t, bao) {
  bao('bom', t);
  for (const o of w.targets) {
    if (o === t || o.hit) continue;
    const d = Math.hypot(o.x - t.x, o.y - t.y);
    if (d >= t.blastRadius) continue;
    const f = (1 - d / t.blastRadius) * 700 + 180;
    o.hit = true; o.vx = (o.x - t.x) / (d || 1) * f; o.vy = (o.y - t.y) / (d || 1) * f; o.rotSpeed = (Math.random() - 0.5) * 30;
    if (o.type === 'bomb') (w.cho || (w.cho = [])).push({ t: o, con: 0.11 });
    else bao('lay', o);
  }
}
function buocCho(w, bao) {   // bom nổ dây chuyền
  if (!w.cho || !w.cho.length) return;
  for (const c of w.cho.slice()) if ((c.con -= NHIP) <= 0) { w.cho.splice(w.cho.indexOf(c), 1); noBom(w, c.t, bao); }
}
function buocDan(w, o, bao) {
  const n0 = o.nay, e = buocBay(w, o);
  if (e) return e;
  if (o.nay !== n0) bao('nay', o);
  for (const t of w.targets) {
    if (t.hit) continue;
    const dx = o.x - t.x, dy = o.y - t.y, d = Math.hypot(dx, dy), R = t.r + w.br;
    if (d >= R) continue;
    if (t.type === 'shield' && khienChe(t, o.x, o.y)) {
      const nx = dx / d, ny = dy / d, q = o.vx * nx + o.vy * ny;
      if (q < 0) { o.vx = (o.vx - 2 * q * nx) * 0.72; o.vy = (o.vy - 2 * q * ny) * 0.72; }
      o.x = t.x + nx * (R + 1); o.y = t.y + ny * (R + 1);
      giaToc(w, o.x, o.y); o.ax = G.x; o.ay = G.y;
      bao('khien', { t, x: t.x + nx * t.r, y: t.y + ny * t.r });
      continue;
    }
    haBia(w, o, t, bao);
  }
  return '';
}

goc.DBV = { NHIP, LOAI, GOC_MIN, GOC_MAX, KHIEN, taoTheGioi, vatThe, giaToc, G, mieng, phongDan, buocBay, buocCanh, buocCho, buocDan, taoMan, cauHinh,  NAY_NGAM, quet, dem, mauViTri, khung, khungTuong, doKho, khienChe };
if (typeof module !== 'undefined') module.exports = goc.DBV;
})(typeof window !== 'undefined' ? window : globalThis);
