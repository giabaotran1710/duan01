/* Pháp sư phép - vẽ cảnh bằng canvas 2D: nền và quái chụp sẵn từ Blender, hiệu ứng phép vẽ bằng hạt sáng. Không giữ luật chơi. */
const TAU = 6.2832, KEP = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), R = (a = 1, b = 0) => b + Math.random() * (a - b);
export const MAU_PHEP = ['#fff', '#ff7a1e', '#69d2ff', '#ffe45c', '#8ff0c4', '#ffc861'], MAU_HE = ['#7fd4ff', '#ff6a1c', '#3b8cff', '#b9aec6', '#c9b07a'];
const CON = { bang: [4.03, 0.818, 3.25], lua: [4.03, 0.864, 3.58], nuoc: [4.03, 0.818, 3.25], khoi: [4.03, 0.818, 3.58], da: [4.03, 0.818, 2.86], trum: [5.6, 0.85, 4.8], phapsu: [3.0, 0.892, 2.65] };      // cỡ khung (mét), chỗ chân, chiều cao

/* ---------- hình ký hiệu ---------- */
export function kyHieu(c, loai, x, y, r, mau, nen) {
  c.save(); c.translate(x, y); c.scale(r, r); c.fillStyle = mau; c.strokeStyle = mau; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (loai === 'lua') { c.moveTo(0, -1); c.bezierCurveTo(0.15, -0.5, 0.75, -0.2, 0.68, 0.35); c.bezierCurveTo(0.62, 0.8, 0.3, 0.98, 0, 0.98); c.bezierCurveTo(-0.35, 0.98, -0.68, 0.75, -0.68, 0.3); c.bezierCurveTo(-0.68, 0, -0.5, -0.2, -0.38, -0.42); c.bezierCurveTo(-0.3, -0.2, -0.2, -0.12, -0.12, -0.1); c.bezierCurveTo(-0.2, -0.45, -0.12, -0.8, 0, -1); c.fill(); c.fillStyle = nen; c.beginPath(); c.moveTo(0.04, 0.05); c.bezierCurveTo(0.12, 0.3, 0.34, 0.36, 0.3, 0.6); c.bezierCurveTo(0.26, 0.8, -0.26, 0.8, -0.28, 0.56); c.bezierCurveTo(-0.28, 0.36, -0.02, 0.32, 0.04, 0.05); c.fill(); }
  else if (loai === 'bang') { c.lineWidth = 0.2; for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -0.92); c.moveTo(-0.26, -0.78); c.lineTo(0, -0.52); c.lineTo(0.26, -0.78); c.stroke(); c.restore(); } }
  else if (loai === 'set') { c.moveTo(0.22, -1); c.lineTo(-0.58, 0.14); c.lineTo(-0.06, 0.14); c.lineTo(-0.24, 1); c.lineTo(0.6, -0.22); c.lineTo(0.08, -0.22); c.closePath(); c.fill(); }
  else if (loai === 'gio') { c.lineWidth = 0.2; for (const [yy, x0, q] of [[-0.34, -0.85, 0.3], [0.08, -0.95, 0.34], [0.5, -0.6, 0.24]]) { c.beginPath(); c.moveTo(x0, yy); c.lineTo(0.35, yy); const s = yy > 0.3 ? 1 : -1; c.arc(0.38, yy + s * q, q, -s * TAU / 4, s * TAU * 0.42, s < 0 ? false : true); c.stroke(); } }
  else if (loai === 'khien') { c.moveTo(0, -0.98); c.bezierCurveTo(0.3, -0.74, 0.6, -0.66, 0.84, -0.66); c.bezierCurveTo(0.9, 0.2, 0.55, 0.75, 0, 1); c.bezierCurveTo(-0.55, 0.75, -0.9, 0.2, -0.84, -0.66); c.bezierCurveTo(-0.6, -0.66, -0.3, -0.74, 0, -0.98); c.fill(); c.fillStyle = nen; c.beginPath(); c.moveTo(0, -0.6); c.bezierCurveTo(0.2, -0.46, 0.38, -0.4, 0.54, -0.38); c.bezierCurveTo(0.55, 0.2, 0.32, 0.48, 0, 0.64); c.closePath(); c.fill(); }
  else if (loai === 'nuoc') { c.moveTo(0, -1); c.bezierCurveTo(0.25, -0.45, 0.72, -0.05, 0.72, 0.34); c.bezierCurveTo(0.72, 0.75, 0.38, 0.98, 0, 0.98); c.bezierCurveTo(-0.38, 0.98, -0.72, 0.75, -0.72, 0.34); c.bezierCurveTo(-0.72, -0.05, -0.25, -0.45, 0, -1); c.fill(); c.strokeStyle = nen; c.lineWidth = 0.17; c.beginPath(); c.arc(0, 0.32, 0.4, TAU * 0.3, TAU * 0.48); c.stroke(); }
  else if (loai === 'khoi') { c.arc(-0.45, 0.25, 0.45, 0, TAU); c.arc(0.05, -0.2, 0.55, 0, TAU); c.arc(0.52, 0.28, 0.42, 0, TAU); c.rect(-0.45, 0.2, 0.97, 0.5); c.fill(); }
  c.restore();
}
export const KH_HE = ['bang', 'lua', 'nuoc', 'khoi', 'da'], KH_PHEP = ['', 'lua', 'bang', 'set', 'gio', 'khien'];
/* bàn tay giơ n ngón */
export function banTay(c, n, x, y, r, mau, vien) {
  const B = [[], [1], [1, 2], [1, 2, 3], [1, 2, 3, 4], [0, 1, 2, 3, 4]][n], F = [[-0.46, 0.3, -0.95, -0.12], [-0.34, 0, -0.42, -0.8], [-0.1, -0.05, -0.1, -0.98], [0.14, -0.03, 0.2, -0.88], [0.36, 0.08, 0.5, -0.62]];
  c.save(); c.translate(x, y + r * 0.1); c.scale(r, r); c.lineCap = c.lineJoin = 'round';
  for (const p of [vien && [vien, 0.16], [mau, 0]]) { if (!p) continue; c.strokeStyle = c.fillStyle = p[0];
    for (let i = 0; i < 5; i++) { const f = F[i], g = B.includes(i); c.lineWidth = (i ? 0.225 : 0.24) + p[1]; c.beginPath(); c.moveTo(f[0], f[1]); if (g) c.lineTo(f[2], f[3]); else c.lineTo(f[0] * 0.95, f[1] + (i ? -0.13 : 0.02)); c.stroke(); }
    c.lineWidth = 0.3 + p[1]; c.beginPath(); c.moveTo(-0.3, 0.14); c.lineTo(0.33, 0.14); c.lineTo(0.24, 0.72); c.lineTo(-0.2, 0.72); c.closePath(); c.fill(); c.stroke(); }
  if (n < 5) { c.strokeStyle = vien || '#0003'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.46, 0.3); c.quadraticCurveTo(-0.1, 0.42, 0.12, 0.22); c.stroke(); }
  c.restore();
}

export function taoVe(cv, anh, taoCv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })) {
  const c = cv.getContext('2d', { alpha: false }); let W = 0, H = 0, K = 1, HA = 1, F = 1, ngang = false;
  const G0 = Math.atan2(5.3, 17.5), cg = Math.cos(G0), sg = Math.sin(G0);
  const chieu = (x, y, z) => { const dy = y + 8.5, dz = z - 6.2, sau = dy * cg - dz * sg, len = dy * sg + dz * cg, k = F / sau; return { x: W / 2 + x * k, y: H / 2 - len * k, k }; };      // k: điểm ảnh trên một mét
  const cau = z => 0.4 + z * 29.6, noi = (q, cao = 0) => chieu(q.x * 2.9 * (q.z > 0.9 ? 1 - (q.z - 0.9) * 4 : 1), cau(q.z), cao);
  // hạt dùng chung: đốm sáng, mảnh tinh thể, khói
  const kho = {}, dom = m => kho[m] ||= (() => { const s = taoCv(64, 64), x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.22, m); g.addColorStop(0.5, m + '66'); g.addColorStop(1, m + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s; })();
  const mo = m => kho['k' + m] ||= (() => { const s = taoCv(64, 64), x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, m + 'cc'); g.addColorStop(0.6, m + '55'); g.addColorStop(1, m + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s; })();
  const manh = (m, m2) => kho['m' + m] ||= (() => { const s = taoCv(32, 64), x = s.getContext('2d'); x.fillStyle = m; x.beginPath(); x.moveTo(16, 0); x.lineTo(28, 24); x.lineTo(18, 64); x.lineTo(5, 28); x.closePath(); x.fill(); x.fillStyle = m2; x.beginPath(); x.moveTo(16, 0); x.lineTo(18, 64); x.lineTo(5, 28); x.closePath(); x.fill(); return s; })();
  let hat = [], tia = [], dan = [], xac = [], chu = [], vong = [], rung = 0, dau = 0, chop = 0, vung = 9, mauGay = '#cfefff', loe = 0, khienHien = 0, khienVo = 0, t = 0;
  const them = o => { if (hat.length < 420) hat.push({ vx: 0, vy: 0, g: 0, dr: 0, q: 0, vq: 0, d: 0, cong: 1, kg: 1, ...o }); };
  const dauGay = () => { const p = chieu(0, -1.3, 0), s = 3.0 * p.k, v = vung < 0.42 ? Math.sin(KEP(vung / 0.42) * Math.PI) : 0; return { x: p.x + s * (0.268 + 0.01 * v), y: p.y - s * (0.79 - 0.12 * v), s }; };
  const than = q => { const p = noi(q), k = CON[q.loai]; return { x: p.x, y: p.y - k[2] * 0.5 * p.k * 0.94, r: k[2] * p.k * 0.5, k: p.k, chan: p.y }; };
  function no(phep, m) {                                 // nổ ở chỗ trúng
    const { x, y, r } = m; vong.push({ x, y, r: r * 0.4, dr: r * 5, t: 0, d: 0.4, m: MAU_PHEP[phep] }); them({ x, y, r: r * 1.5, dr: r * 2, d: 0.22, a: dom(MAU_PHEP[phep]) });
    if (phep === 1) { for (let i = 0; i < 26; i++) { const a = R(TAU), v = r * R(5, 1); them({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - r * 1.5, g: -r * 2, r: r * R(0.5, 0.14), dr: -r * 0.5, d: R(0.7, 0.25), a: dom(i % 3 ? '#ff7a1e' : '#ffc23c'), kg: 0.04 }); } for (let i = 0; i < 6; i++) them({ x: x + R(r, -r) * 0.5, y, vy: -r * R(2, 1), r: r * R(0.7, 0.4), dr: r * 0.6, d: R(1, 0.6), a: mo('#3a2a30'), cong: 0 }); }
    if (phep === 2) { for (let i = 0; i < 20; i++) { const a = R(TAU), v = r * R(5.5, 1.5); them({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - r, g: r * 9, r: r * R(0.34, 0.14), d: R(0.8, 0.4), a: manh('#d8f6ff', '#6cc6f4'), q: R(TAU), vq: R(9, -9), cong: 0, kg: 0.3, dai: 2 }); } for (let i = 0; i < 9; i++) them({ x: x + R(r, -r), y: y + R(r, -r) * 0.6, vy: -r * 0.3, r: r * R(0.8, 0.4), dr: r * 0.4, d: R(0.9, 0.5), a: mo('#dff6ff'), cong: 0 }); }
    if (phep === 3) for (let i = 0; i < 22; i++) { const a = R(TAU), v = r * R(9, 3); them({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * R(0.24, 0.08), d: R(0.45, 0.15), a: dom(i % 2 ? '#ffe45c' : '#9fd0ff'), kg: 0.02 }); }
    if (phep === 4) for (let i = 0; i < 30; i++) { const a = i / 30 * TAU * 2, q = r * R(1.2, 0.3); them({ x: x + Math.cos(a) * q, y: y + Math.sin(a) * q * 0.6, vx: -Math.sin(a) * r * 5, vy: Math.cos(a) * r * 2.5 - r * 2.4, r: r * R(0.32, 0.12), d: R(0.7, 0.35), a: i % 3 ? dom('#8ff0c4') : mo('#e9fff6'), cong: i % 3 ? 1 : 0, kg: 0.2 }); }
    if (phep === 5) for (let i = 0; i < 26; i++) { const a = R(TAU), v = r * R(6, 2); them({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - r * 2, g: r * 14, r: r * R(0.3, 0.1), d: R(0.9, 0.4), a: i % 3 ? manh('#a39c8c', '#6d685e') : dom('#ffc861'), cong: i % 3 ? 0 : 1, q: R(TAU), vq: R(10, -10), kg: 0.4 }); }
  }
  const giatSet = (x0, y0, x1, y1, d, w, nhanh = 1) => { const P = [[x0, y0]], n = 9, L = Math.hypot(x1 - x0, y1 - y0); for (let i = 1; i < n; i++) { const k = i / n; P.push([x0 + (x1 - x0) * k + R(1, -1) * L * 0.075, y0 + (y1 - y0) * k + R(1, -1) * L * 0.05]); } P.push([x1, y1]); tia.push({ P, t: 0, d, w }); if (nhanh) for (let i = 2; i < n; i += 3) { const [a, b] = P[i]; giatSet(a, b, a + R(1, -1) * L * 0.3, b - R(0.1, -0.25) * L, d * 0.7, w * 0.45, 0); } };
  function veCon(ten, i, x, y, k, o = {}) {
    const A = anh[ten], m = CON[ten]; if (!A) return; const w = A.width / 8, s = m[0] * k; c.save(); c.translate(x, y); if (o.q) c.rotate(o.q); c.scale(o.sx || 1, o.sy || 1); if (o.mo != null) c.globalAlpha = KEP(o.mo);
    c.drawImage(A, w * i, 0, w, A.height, -s / 2, -s * m[1], s, s); if (o.sang > 0.01) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = KEP(o.sang) * (o.mo ?? 1); c.drawImage(A, w * i, 0, w, A.height, -s / 2, -s * m[1], s, s); } c.restore();
  }
  const bong = (x, y, k, r, a) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(1, 0.42); c.drawImage(mo('#0d0820'), -r * k, -r * k, 2 * r * k, 2 * r * k); c.restore(); };
  function ngoc(he, x, y, r, dam) { c.globalAlpha = 1; c.fillStyle = '#1a1036'; c.beginPath(); c.arc(x, y, r * 1.22, 0, TAU); c.fill(); c.fillStyle = MAU_HE[he]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#ffffff44'; c.beginPath(); c.arc(x, y, r, Math.PI, TAU); c.fill(); kyHieu(c, KH_HE[he], x, y, r * 0.62, '#1a1036', MAU_HE[he]); if (dam) { c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, r * 0.16); c.beginPath(); c.arc(x, y, r * 1.22, 0, TAU); c.stroke(); } }
  const M = {
    co(w, h, net) { W = w; H = h; K = net; cv.width = Math.round(w * net); cv.height = Math.round(h * net); const a = anh.doc.width / anh.doc.height; ngang = w / h > a; const A = ngang ? anh.ngang : anh.doc; HA = Math.max(h, w * A.height / A.width); F = HA / 2 / Math.tan(31 * Math.PI / 180); },
    get cho() { return than; },
    xoa() { hat = []; tia = []; dan = []; xac = []; chu = []; vong = []; rung = dau = chop = 0; },
    vungGay(k) { vung = 0; mauGay = MAU_PHEP[k]; loe = 1; },
    ban(k, q, ket) {                                     // ket: 'ha' | 'vo' | 'sai' | 'hatrum'
      const g = dauGay(), m = than(q), b = { k, q, ket, t: 0, d: k === 3 ? 0.06 : 0.2, x0: g.x, y0: g.y }; dan.push(b); if (ket === 'ha' || ket === 'hatrum') { xac.push({ q: { ...q }, k, t: -b.d, m, trum: ket === 'hatrum' }); }
      if (k === 3) { giatSet(g.x, g.y, m.x, m.y, 0.26, Math.max(3, m.r * 0.13)); chop = 0.16; }
    },
    truot(k) { const g = dauGay(); for (let i = 0; i < 8; i++) them({ x: g.x, y: g.y, vx: R(60, -60), vy: R(20, -90), r: R(12, 5), d: R(0.5, 0.2), a: dom(MAU_PHEP[k]) }); },
    do(q) { const m = than({ ...q, z: 0.12 }); no(5, m); khienVo = 1; rung = Math.max(rung, 0.5); },
    trung(q) { rung = 1; dau = 1; const p = chieu(0, -1.3, 1.1); for (let i = 0; i < 16; i++) them({ x: p.x, y: p.y, vx: R(260, -260), vy: R(80, -260), g: 500, r: R(16, 5), d: R(0.6, 0.3), a: dom('#ff4a4a') }); },
    chu(s, q, mau = '#ffe9b0') { const m = than(q); chu.push({ s, x: m.x, y: m.y, t: 0, mau, co: KEP(m.r * 0.55, 18, 44) }); },
    hien(q) { const p = chieu(0, 30, 4); them({ x: p.x, y: p.y, r: p.k * 4, dr: p.k * 4, d: 0.4, a: dom(q.loai === 'trum' ? '#ff5ad0' : '#a06bff') }); }, rung(v) { rung = Math.max(rung, v); },
    ve(V, dt, o = {}) {
      t += dt; vung += dt; loe *= Math.exp(-dt * 4); const g = o.im ? 0 : 1;
      c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const lac = rung * 9; if (lac > 0.2) c.translate(Math.sin(t * 71) * lac, Math.cos(t * 59) * lac * 0.7); rung *= Math.exp(-dt * 6);
      const A = ngang ? anh.ngang : anh.doc, aw = HA * A.width / A.height; c.drawImage(A, (W - aw) / 2 - 10, (H - HA) / 2 - 10 * HA / aw, aw + 20, HA + 20 * HA / aw);
      // cổng xoáy, đèn chập chờn, bụi sáng
      c.globalCompositeOperation = 'lighter'; const pc = chieu(0, 30.2, 4.4), pr = pc.k; c.save(); c.beginPath(); c.rect(pc.x - pr * 2.95, pc.y - pr * 1.6, pr * 5.9, pr * 6.3); c.arc(pc.x, pc.y - pr * 1.6, pr * 2.95, 0, TAU); c.clip(); for (let i = 0; i < 3; i++) { c.save(); c.translate(pc.x, pc.y); c.rotate(t * (0.7 + i * 0.35) * (i % 2 ? -1 : 1) + i); c.globalAlpha = 0.34; c.drawImage(dom('#a06bff'), -pr * 4.2, -pr * 1.5, pr * 8.4, pr * 3); c.restore(); } c.restore();
      c.globalAlpha = 0.26 + 0.07 * Math.sin(t * 2.1); c.drawImage(dom('#8a5cff'), pc.x - pr * 7, pc.y - pr * 7, pr * 14, pr * 14);
      for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const p = chieu(s * 3.35, -8.4 + 4.8 * i, 1.78); if (p.k > 140 * HA / 800 || p.k < 0) continue; c.globalAlpha = 0.34 + 0.1 * Math.sin(t * 9 + i * 5 + s) + 0.06 * Math.sin(t * 23 + i); const r = p.k * 1.15; c.drawImage(dom('#ff9a3c'), p.x - r, p.y - r, r * 2, r * 2); }
      if (g && Math.random() < dt * 5) them({ x: R(W), y: H * R(0.95, 0.35), vx: R(14, -14), vy: -R(26, 8), r: R(5, 2), d: R(5, 2.5), a: dom(Math.random() < 0.5 ? '#ffb36b' : '#c79bff') });
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      // quái, xa vẽ trước
      const DS = [...V.quai.map(q => ({ q, z: q.z })), ...xac.map(x => ({ x, z: x.q.z }))].sort((a, b) => b.z - a.z);
      for (const { q: q0, x } of DS) {
        const q = q0 || x.q, p = noi(q), T = CON[q.loai], hien = KEP((1 - q.z) / 0.035), nhip = q.loai === 'khoi' ? 0.16 * Math.sin(t * 2.4 + q.id) : 0; let i = Math.floor((t * (q.huc ? 15 : 7 + (q.dien || 0) * 2.5) + q.id * 3) % 8);
        if (x) { x.t += dt; const e = KEP(x.t / (x.trum ? 0.9 : 0.42)); if (x.t >= 0 && !x.no) { x.no = 1; no(x.k, x.m); if (x.trum) { rung = 1; for (let j = 1; j < 5; j++) no(j, { ...x.m, r: x.m.r * 0.8, x: x.m.x + R(1, -1) * x.m.r, y: x.m.y + R(1, -1) * x.m.r }); } } bong(p.x, p.y, p.k, 1.2, 0.6 * (1 - e)); veCon(q.loai, i, p.x, p.y, p.k, { mo: 1 - e * e, sx: 1 + (x.k === 4 ? -0.5 : 0.25) * e, sy: x.k === 4 ? 1 + 0.5 * e : 1 - 0.55 * e, q: x.k === 4 ? e * 1.2 : 0, sang: x.t < 0 ? 0 : 0.9 * (1 - e) }); continue; }
        bong(p.x, p.y, p.k, q.loai === 'trum' ? 2.5 : 1.55, 0.75 * hien);
        if (q.dien) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = (0.22 + 0.1 * Math.sin(t * 14)) * Math.min(2, q.dien); const r = p.k * T[2] * 0.95; c.drawImage(dom('#ff2a2a'), p.x - r, p.y - p.k * T[2] * 0.48 - r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; }
        veCon(q.loai, q.choang > 0 ? 0 : i, p.x + (q.dien ? Math.sin(t * 40 + q.id) * p.k * 0.03 : 0), p.y - nhip * p.k, p.k, { mo: hien, sx: q.choang > 0 ? 1.08 : 1, sy: q.choang > 0 ? 0.92 : 1, sang: q.choang > 0 ? 0.7 : 0 });
        if (q.huc && Math.random() < dt * 30) them({ x: p.x + R(1, -1) * p.k, y: p.y, vy: -p.k * 0.5, r: p.k * R(0.7, 0.3), dr: p.k * 0.5, d: 0.5, a: mo('#b9a89a'), cong: 0 });
        q.dinh = [p.x, p.y - (T[2] + 0.45) * p.k * 0.94, p.k];
      }
      for (const { q } of DS) if (q && q.dinh && q.z < 0.97 && q.loai !== 'da') {               // ngọc hệ trên đầu quái nhiều lớp
        const [x, y, k] = q.dinh; if (q.loai === 'trum') { const r = Math.max(15, k * 0.5); ngoc(q.lop[0], x, y - r, r, 1); for (let i = 0; i < q.goc.length; i++) { c.fillStyle = i < q.lop.length - 1 ? '#fff' : '#ffffff3a'; if (i === q.goc.length - 1) break; c.beginPath(); c.arc(x + (i - (q.goc.length - 2) / 2) * r * 0.42, y - r * 2.7, r * 0.14, 0, TAU); c.fill(); } }
        else if (q.goc.length > 1) { const r = Math.max(11, k * 0.34), n = q.lop.length; q.lop.forEach((h, i) => ngoc(h, x + (i - (n - 1) / 2) * r * 2.7, y - r, i ? r * 0.86 : r * 1.08, !i)); if (n < q.goc.length) { c.strokeStyle = '#ffd36b'; c.lineWidth = Math.max(2, r * 0.22); c.beginPath(); c.arc(x - (n - 1) / 2 * r * 2.7, y - r, r * 1.62, -TAU / 4, -TAU / 4 + TAU * KEP(q.vo / 2.4)); c.stroke(); } } }
      // pháp sư
      const f = vung < 0.42 ? [4, 5, 5, 6, 7][Math.min(4, Math.floor(vung / 0.084))] : Math.floor(t * 4) % 4, pp = chieu(0, -1.3, 0); bong(pp.x, pp.y, pp.k, 1.4, 0.8); veCon('phapsu', f, pp.x, pp.y, pp.k, { sang: dau * 0.8 });
      c.globalCompositeOperation = 'lighter'; const gay = dauGay(), rg = gay.s * (0.1 + 0.02 * Math.sin(t * 5) + loe * 0.2); c.globalAlpha = 0.75; c.drawImage(dom(mauGay), gay.x - rg, gay.y - rg, rg * 2, rg * 2);
      // khiên
      khienHien += ((V.khien > 0 ? 1 : 0) - khienHien) * (1 - Math.exp(-dt * (V.khien > 0 ? 22 : 9))); khienVo *= Math.exp(-dt * 5);
      if (khienHien > 0.02) { const p = chieu(0, 0.2, 1.1), r = p.k * 1.7 * (0.8 + 0.2 * khienHien); c.save(); c.translate(p.x, p.y); c.globalAlpha = khienHien * (0.5 + khienVo); c.drawImage(dom('#ffb63c'), -r * 1.35, -r * 1.35, r * 2.7, r * 2.7); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.globalAlpha = khienHien * 0.9; c.lineWidth = r * 0.045; c.strokeStyle = '#ffe2a0'; c.stroke(); c.clip(); c.lineWidth = r * 0.018; c.strokeStyle = '#ffd27a'; c.globalAlpha = khienHien * (0.42 + khienVo * 0.5); const h = r * 0.25; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = (i + (j & 1) * 0.5) * h * 1.732, y = j * h * 1.5; c.beginPath(); for (let a = 0; a < 6; a++) c.lineTo(x + Math.sin(a * TAU / 6) * h * 0.92, y + Math.cos(a * TAU / 6) * h * 0.92); c.closePath(); c.stroke(); } c.restore(); }
      // đạn phép
      for (const b of dan) {
        b.t += dt; const s = KEP(b.t / b.d), m = than(b.q), x = b.x0 + (m.x - b.x0) * s, y = b.y0 + (m.y - b.y0) * s - Math.sin(s * Math.PI) * 26, r = gay.s * 0.13 * (1 - s) + m.r * 0.42 * s, goc = Math.atan2(m.y - b.y0, m.x - b.x0); c.globalAlpha = 1;
        if (b.k === 1) { c.drawImage(dom('#ff7a1e'), x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2); c.drawImage(dom('#ffd23c'), x - r, y - r, r * 2, r * 2); for (let i = 0; i < 3; i++) them({ x: x + R(r, -r) * 0.4, y: y + R(r, -r) * 0.4, r: r * R(0.9, 0.4), dr: -r, d: R(0.32, 0.14), a: dom('#ff6a14') }); }
        if (b.k === 2) { c.globalCompositeOperation = 'source-over'; for (let i = -1; i <= 1; i++) { c.save(); c.translate(x + i * r * 0.7, y + Math.abs(i) * r * 0.5); c.rotate(goc + TAU / 4 + i * 0.12); c.drawImage(manh('#d8f6ff', '#6cc6f4'), -r * 0.36, -r * 0.8, r * 0.72, r * 1.7); c.restore(); } c.globalCompositeOperation = 'lighter'; c.drawImage(dom('#69d2ff'), x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); them({ x, y, r: r * 0.6, d: 0.3, a: mo('#dff6ff'), cong: 0 }); }
        if (b.k === 4) { c.strokeStyle = '#d6ffee'; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.lineWidth = r * 0.16; c.globalAlpha = 0.85; c.beginPath(); c.arc(x, y, r * (0.5 + i * 0.32), t * 26 + i * 2, t * 26 + i * 2 + 2.6); c.stroke(); } c.globalAlpha = 0.6; c.drawImage(dom('#8ff0c4'), x - r * 1.5, y - r * 1.5, r * 3, r * 3); them({ x: x + R(r, -r), y: y + R(r, -r), vx: R(90, -90), r: r * 0.3, d: 0.3, a: dom('#8ff0c4') }); }
        if (s >= 1 && !b.xong) { b.xong = 1; if (b.ket === 'vo') { no(b.k, { ...m, r: m.r * 0.75 }); rung = Math.max(rung, 0.18); } else if (b.ket === 'sai') { for (let i = 0; i < 12; i++) them({ x: m.x, y: m.y, vx: R(1, -1) * m.r * 6, vy: -R(6, 1) * m.r, g: m.r * 16, r: m.r * R(0.2, 0.08), d: 0.5, a: dom(MAU_PHEP[b.k]) }); vong.push({ x: m.x, y: m.y, r: m.r * 0.9, dr: m.r * 1.2, t: 0, d: 0.35, m: '#ff3a3a' }); } else rung = Math.max(rung, 0.25); }
      } dan = dan.filter(b => !b.xong);
      for (const b of tia) { b.t += dt; const a = KEP(1 - b.t / b.d); for (const [w, m, k] of [[3.4, '#4a8cff', 0.35], [1.5, '#ffe45c', 0.8], [0.6, '#ffffff', 1]]) { c.globalAlpha = a * k * (0.7 + 0.3 * Math.sin(t * 90)); c.strokeStyle = m; c.lineWidth = b.w * w; c.lineJoin = 'round'; c.beginPath(); b.P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); } } tia = tia.filter(b => b.t < b.d);
      for (const v of vong) { v.t += dt; const e = KEP(v.t / v.d); c.globalAlpha = (1 - e) * 0.9; c.strokeStyle = v.m; c.lineWidth = Math.max(1, v.r * 0.22 * (1 - e)); c.beginPath(); c.arc(v.x, v.y, v.r + v.dr * (1 - (1 - e) * (1 - e)) * 0.45, 0, TAU); c.stroke(); } vong = vong.filter(v => v.t < v.d);
      for (const cong of [0, 1]) { c.globalCompositeOperation = cong ? 'lighter' : 'source-over'; for (const p of hat) { if (p.cong !== cong) continue; p.t = (p.t || 0) + dt; const k = p.t / p.d; if (k >= 1) continue; const m = Math.pow(p.kg, dt); p.vx *= m; p.vy = p.vy * m + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r = Math.max(0.1, p.r + p.dr * dt); p.q += p.vq * dt; c.globalAlpha = Math.min(1, k * 12 + 0.3) * (1 - k); const h = p.r * (p.dai || 1); if (p.vq) { c.save(); c.translate(p.x, p.y); c.rotate(p.q); c.drawImage(p.a, -p.r, -h, p.r * 2, h * 2); c.restore(); } else c.drawImage(p.a, p.x - p.r, p.y - h, p.r * 2, h * 2); } } hat = hat.filter(p => !(p.t >= p.d));
      c.globalCompositeOperation = 'source-over'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const s of chu) { s.t += dt; const e = s.t / 0.8; c.globalAlpha = KEP((1 - e) * 2); c.font = `700 ${s.co * (1 + 0.25 * Math.max(0, 1 - e * 5))}px "Grenze Gotisch", serif`; c.lineWidth = s.co * 0.18; c.lineJoin = 'round'; c.strokeStyle = '#1a1036'; c.strokeText(s.s, s.x, s.y - e * 34); c.fillStyle = s.mau; c.fillText(s.s, s.x, s.y - e * 34); } chu = chu.filter(s => s.t < 0.8);
      if (chop > 0.01) { c.globalAlpha = chop; c.fillStyle = '#dfe9ff'; c.fillRect(-20, -20, W + 40, H + 40); chop *= Math.exp(-dt * 14); }
      if (dau > 0.01 || o.nguy) { const a = Math.max(dau, o.nguy ? 0.35 + 0.15 * Math.sin(t * 5) : 0), v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.55); v.addColorStop(0, '#c0102000'); v.addColorStop(1, '#c01020'); c.globalAlpha = KEP(a) * 0.75; c.fillStyle = v; c.fillRect(-20, -20, W + 40, H + 40); dau *= Math.exp(-dt * 3); }
      c.globalAlpha = 1;
    } };
  return M;
}
