/* Tầng tầng lớp lớp: hình giấy cắt lớp. Mọi tờ giấy (thớ giấy, mép sáng, bóng đổ) vẽ sẵn một lần vào canvas phụ,
   lúc chơi chỉ dán ảnh nên nhẹ trên điện thoại. Ánh sáng rọi từ trên xuống, hơi lệch trái. */
const TLA = (() => {
  'use strict';
  const TAU = Math.PI * 2;
  // khung, 5 tờ từ ngoài vào trong, trời của cảnh, chữ sáng trên nền khung
  const PAL = [
    { frame: '#232347', s: ['#4f3a6d', '#8f4169', '#cb5650', '#ea8d4c', '#f5c266'], sky: '#fff1c4', ink: '#e9e4ff' },
    { frame: '#0d2c3b', s: ['#15495e', '#1e7083', '#339a9b', '#78c2a8', '#c9e4b2'], sky: '#fff8dc', ink: '#dff4f2' },
    { frame: '#17291f', s: ['#24493c', '#396d53', '#629557', '#a1be5d', '#e3da7a'], sky: '#fffce4', ink: '#e6f3dc' },
    { frame: '#35213f', s: ['#6d3c7a', '#b34c8d', '#e5718f', '#f8a78f', '#fcd5a3'], sky: '#fff5e0', ink: '#ffe6f3' },
    { frame: '#0e1433', s: ['#1f275d', '#34438f', '#576bbc', '#92a3e0', '#d1d5f6'], sky: '#fdf7d4', ink: '#e2e7ff' },
    { frame: '#36211d', s: ['#713829', '#ab5331', '#d87f3c', '#efb057', '#f9db8f'], sky: '#e9f7f2', ink: '#ffeeda' },
    { frame: '#113231', s: ['#1e5957', '#31867c', '#dd6d5a', '#f2a072', '#fbd6a5'], sky: '#f4fbe9', ink: '#dcf5ef' },
    { frame: '#271c3b', s: ['#47326d', '#7252a0', '#6096ab', '#82c7b0', '#cfedb7'], sky: '#fffbe2', ink: '#eee4ff' }
  ];
  const PICK = { 1: [1], 2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 2, 4], 5: [0, 1, 2, 3, 4] };
  const colors = (pal, n) => PICK[n].map(i => pal.s[i]);

  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

  // thớ giấy: hạt mịn và vài sợi xơ, trong suốt để phủ lên mọi màu
  const GS = Math.max(1, Math.min(2, window.devicePixelRatio || 1) * .8); // cỡ hạt giấy theo điểm ảnh máy
  let _grain = null;
  function grain() {
    if (_grain) return _grain;
    const S = 320, c = mk(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), r = rng(77), a = new Float32Array(S * S);
    for (let i = 0; i < a.length; i++) a[i] = r() - .5;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { // làm mềm 3x3, lặp mép để ghép ô không lộ đường nối
      let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += a[((y + j + S) % S) * S + (x + i + S) % S];
      const v = s / 9 * 2.6, k = (y * S + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v > 0 ? 255 : 0; im.data[k + 3] = Math.min(24, Math.abs(v) * 30);
    }
    g.putImageData(im, 0, 0); g.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const x = r() * S, y = r() * S, an = r() * TAU, l = 5 + r() * 13, b = r() * 5 - 2.5; g.strokeStyle = r() < .55 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.07)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(an) * l / 2 + b, y + Math.sin(an) * l / 2 - b, x + Math.cos(an) * l, y + Math.sin(an) * l); g.stroke(); }
    return _grain = c;
  }
  // dán một tờ giấy: path vẽ hình (có thể khoét lỗ, dùng evenodd), d là độ cao so với tờ dưới, px là số điểm ảnh mỗi đơn vị
  function paper(g, path, col, d, px, o) {
    o = o || {}; const rule = o.rule || 'evenodd';
    g.save();
    g.shadowColor = 'rgba(12,6,24,' + (o.sh == null ? .34 : o.sh) + ')'; g.shadowBlur = d * 1.7 * px; g.shadowOffsetX = d * .16 * px; g.shadowOffsetY = d * .62 * px;
    g.fillStyle = col; g.beginPath(); path(g); g.fill(rule);
    g.shadowColor = 'rgba(12,6,24,.36)'; g.shadowBlur = 2.6 * px; g.shadowOffsetX = .3 * px; g.shadowOffsetY = 1.3 * px; g.beginPath(); path(g); g.fill(rule);
    g.restore();
    g.save(); g.beginPath(); path(g); g.clip(rule);
    const b = o.box; if (b) { const lg = g.createLinearGradient(b[0], b[1], b[0] + b[2] * .25, b[1] + b[3]); lg.addColorStop(0, 'rgba(255,255,255,.10)'); lg.addColorStop(.55, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.10)'); g.fillStyle = lg; g.fillRect(b[0], b[1], b[2], b[3]); }
    if (o.grain !== 0) { const p = g.createPattern(grain(), 'repeat'); if (p.setTransform && window.DOMMatrix) p.setTransform(new DOMMatrix().scale(GS / (o.k || 1))); g.fillStyle = p; if (b) g.fillRect(b[0], b[1], b[2], b[3]); else { g.beginPath(); path(g); g.fill(rule); } }
    const w = (o.edge || 1) * (o.u || 1);
    g.save(); g.translate(.5 * w, .9 * w); g.strokeStyle = 'rgba(255,255,255,' + (o.rim == null ? .5 : o.rim) + ')'; g.lineWidth = 1.3 * w; g.beginPath(); path(g); g.stroke(); g.restore();
    g.save(); g.translate(-.2 * w, -.7 * w); g.strokeStyle = 'rgba(20,8,30,.16)'; g.lineWidth = 1.1 * w; g.beginPath(); path(g); g.stroke(); g.restore();
    g.restore();
  }
  // đường cong kín đi qua các điểm
  function smooth(g, P) {
    const n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(P[n - 1], P[0]); g.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const q = m(P[i], P[(i + 1) % n]); g.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]); } g.closePath();
  }
  // các kiểu lỗ khoét, bán kính quanh R
  const HOLES = [
    (k, ph) => a => 1 + .055 * Math.cos(k * a + ph) + .02 * Math.cos(2 * k * a),                 // răng lượn
    (k, ph) => a => .92 + .13 * Math.pow(Math.abs(Math.sin(k * a / 2 + ph)), .7),                 // cánh hoa
    (k, ph) => a => 1 + .045 * Math.sin(3 * a + ph) + .04 * Math.sin(5 * a + ph * 2) + .02 * Math.sin(9 * a), // xé tay
    (k, ph) => a => 1.02 - .1 * Math.pow(Math.abs(Math.sin(k * a / 2 + ph)), .7),                 // hoa văn lõm
    (k, ph) => a => { const m = 6, t = TAU / m, x = ((a + ph) % t + t) % t - t / 2; return .97 * Math.cos(t / 2) / Math.cos(x) + .1; } // lục giác mềm
  ];
  function holePts(kind, R, r) { const k = 7 + (r() * 5 | 0), ph = r() * TAU, f = HOLES[kind](k, ph), n = 120, P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = R * f(a); P.push([Math.cos(a) * q, Math.sin(a) * q]); } return P; }

  const roundRect = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  // ---------- cảnh giấy ẩn trong cùng ----------
  const hill = (r, y, amp, n) => { const P = [[-30, 130]]; for (let i = 0; i <= n; i++) P.push([-20 + i * 140 / n, y + (r() - .5) * amp * 2]); P.push([130, 130]); return g => { g.moveTo(-30, 130); g.lineTo(P[1][0], P[1][1]); for (let i = 1; i < P.length - 2; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; g.quadraticCurveTo(P[i][0], P[i][1], mx, my); } g.lineTo(130, 130); g.closePath(); }; };
  const poly = (...a) => g => { g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); };
  const disc = (x, y, r) => g => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
  const tree = (x, y, h) => g => { // một nét viền liền cho cả cây ba tầng
    const w = [.32, .25, .18].map(v => v * h), t = [.12, .37, .62].map(v => y - v * h), n = [.15, .11].map(v => v * h), e = h * .04;
    g.moveTo(x - e, y + h * .03); g.lineTo(x - e, t[0]); g.lineTo(x - w[0], t[0]); g.lineTo(x - n[0], t[1]); g.lineTo(x - w[1], t[1]); g.lineTo(x - n[1], t[2]); g.lineTo(x - w[2], t[2]); g.lineTo(x, y - h);
    g.lineTo(x + w[2], t[2]); g.lineTo(x + n[1], t[2]); g.lineTo(x + w[1], t[1]); g.lineTo(x + n[0], t[1]); g.lineTo(x + w[0], t[0]); g.lineTo(x + e, t[0]); g.lineTo(x + e, y + h * .03); g.closePath(); };
  const cloud = (x, y, s) => g => { g.moveTo(x - 9 * s, y); g.bezierCurveTo(x - 13 * s, y - 5 * s, x - 6 * s, y - 8 * s, x - 4 * s, y - 6 * s); g.bezierCurveTo(x - 2 * s, y - 12 * s, x + 6 * s, y - 10 * s, x + 6 * s, y - 5.500 * s); g.bezierCurveTo(x + 12 * s, y - 7 * s, x + 14 * s, y, x + 9 * s, y); g.closePath(); };
  const SCENES = [
    (L, c, r) => { L(disc(58, 38, 8), '#fffdf2', 3); L(poly(18, 74, 38, 36, 50, 56, 62, 42, 86, 74), c[2], 3); L(poly(38, 36, 44, 46, 40, 45, 37, 49, 33, 46), '#fffaf0', 1.500); L(hill(r, 66, 4, 5), c[3], 3); L(poly(44, 66, 44, 59, 50, 54, 56, 59, 56, 66), c[0], 2); L(hill(r, 72, 3, 5), c[1], 3); },
    (L, c, r) => { L(disc(50, 44, 13), '#ffd98a', 3); L(hill(r, 60, 2, 9), c[2], 3); L(poly(40, 58, 60, 58, 56, 64, 44, 64), c[0], 2); L(poly(50, 36, 50, 56, 62, 56), '#fffaf0', 2); L(poly(48.500, 40, 48.500, 56, 40, 56), mix(c[3], '#ffffff', .3), 2); L(hill(r, 65, 2, 9), c[1], 3); L(hill(r, 71, 2, 9), c[0], 3); },
    (L, c, r) => { L(disc(42, 36, 7), '#fff3b8', 3); L(hill(r, 60, 4, 4), c[3], 3); L(tree(36, 66, 24), c[2], 2.500); L(tree(63, 67, 28), c[1], 2.500); L(tree(50, 70, 20), c[0], 2.500); L(hill(r, 70, 2.500, 5), c[1], 3); },
    (L, c, r) => { L(disc(50, 40, 9), '#fff6d2', 3); for (let k = 0; k < 7; k++) { const x = 24 + k * 8, h = 12 + r() * 16; L(poly(x, 90, x, 66 - h, x + 7, 66 - h, x + 7, 90), k % 2 ? c[2] : c[1], 2); } L(hill(r, 66, 2, 5), c[0], 3); },
    (L, c, r) => { L(disc(56, 38, 10), '#fff8d6', 3); L(disc(60, 35, 8.500), mix(c[3], '#ffffff', .5), 1.500); L(cloud(40, 48, 1), '#ffffff', 2.500); L(cloud(64, 56, .8), mix(c[4], '#ffffff', .4), 2.500); L(hill(r, 64, 4, 4), c[2], 3); L(hill(r, 70, 3, 5), c[1], 3); },
    (L, c, r) => { L(cloud(66, 42, .7), '#ffffff', 2); L(disc(48, 43, 10), c[2], 3); L(g => { g.ellipse(48, 43, 5, 10, 0, 0, TAU); }, c[3], 1.500); L(poly(45, 56, 51, 56, 50, 61, 46, 61), c[0], 2); L(hill(r, 68, 4, 4), c[1], 3); L(hill(r, 74, 3, 5), c[0], 3); },
    (L, c, r) => { L(disc(64, 38, 6), '#fff6d2', 3); L(hill(r, 62, 2, 8), c[3], 3); L(poly(44, 66, 46, 42, 54, 42, 56, 66), '#fffaf0', 2.500); L(poly(45.200, 52, 54.800, 52, 55.300, 58, 44.700, 58), c[2], 1); L(poly(44, 42, 50, 34, 56, 42), c[2], 2); L(hill(r, 67, 3, 5), c[1], 3); L(hill(r, 73, 2, 9), c[0], 3); }
  ];
  // canvas cạnh S điểm ảnh; cảnh vẽ trong hệ 100x100
  function scene(S, pal, seed) {
    const c = mk(S, S), g = c.getContext('2d'), r = rng(seed * 31 + 7), k = S / 100;
    const rg = g.createRadialGradient(S / 2, S * .46, S * .04, S / 2, S * .46, S * .5); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.35, pal.sky); rg.addColorStop(1, mix(pal.sky, pal.s[4], .75)); g.fillStyle = rg; g.fillRect(0, 0, S, S);
    g.scale(k, k);
    SCENES[seed % SCENES.length]((path, col, d) => paper(g, path, col, d * .55, k, { rule: 'nonzero', u: 1 / k, k, box: [-20, -10, 140, 130] }), pal.s, r);
    return c;
  }
  // một tờ giấy lớn khoét lỗ: canvas rộng hơn khung để trượt không hở mép
  function sheet(W, R, col, kind, seed, depth, dpr) {
    const c = mk(W * dpr, W * dpr), g = c.getContext('2d'), r = rng(seed), P = holePts(kind, R, r); g.scale(dpr, dpr);
    paper(g, q => { q.rect(-60, -60, W + 120, W + 120); q.save(); q.translate(W / 2, W / 2); smooth(q, P); q.restore(); }, col, depth, dpr, { box: [0, 0, W, W], k: dpr });
    return c;
  }
  // khung ngoài: tờ giấy sẫm khoét cửa sổ bo góc, chừa viền pad quanh cửa sổ
  function frame(B, pad, col, dpr) {
    const W = B + pad * 2, c = mk(W * dpr, W * dpr), g = c.getContext('2d'); g.scale(dpr, dpr);
    paper(g, q => { roundRect(q, 3, 2, W - 6, W - 8, 24); roundRect(q, pad, pad, B, B, 18); }, col, 9, dpr, { box: [0, 0, W, W], k: dpr });
    return c;
  }
  // thẻ rãnh: miếng giấy cùng màu tờ giấy, khoét rãnh lõm
  function slotCard(C, col, slot, dpr) {
    const M = 10, W = C + M * 2, c = mk(W * dpr, W * dpr), g = c.getContext('2d'), u = C / 5.5, o = M + C / 2 - 2 * u;
    g.scale(dpr, dpr); paper(g, q => roundRect(q, M, M, C, C, C * .14), col, 5, dpr, { box: [M, M, C, C], k: dpr });
    const cut = (q) => { q.lineCap = q.lineJoin = 'round'; q.lineWidth = u * .74; q.beginPath(); const S = new Set(slot.cells); for (const k of slot.cells) { const x = k % 5, y = k / 5 | 0; q.moveTo(o + x * u, o + y * u); q.lineTo(o + x * u + .01, o + y * u); if (x < 4 && S.has(k + 1)) { q.moveTo(o + x * u, o + y * u); q.lineTo(o + (x + 1) * u, o + y * u); } if (y < 4 && S.has(k + 5)) { q.moveTo(o + x * u, o + y * u); q.lineTo(o + x * u, o + (y + 1) * u); } } q.stroke(); };
    const t = mk(W * dpr, W * dpr), a = t.getContext('2d'), inv = mk(W * dpr, W * dpr), b = inv.getContext('2d'); a.scale(dpr, dpr); b.scale(dpr, dpr);
    a.strokeStyle = mix(col, '#120a22', .74); cut(a);
    b.fillStyle = '#000'; b.fillRect(0, 0, W, W); b.globalCompositeOperation = 'destination-out'; b.strokeStyle = '#000'; cut(b);
    a.globalCompositeOperation = 'source-atop'; a.shadowColor = 'rgba(8,3,18,.75)'; a.shadowBlur = u * .22 * dpr; a.shadowOffsetX = u * .04 * dpr; a.shadowOffsetY = u * .16 * dpr; a.drawImage(inv, 0, 0, W, W);
    // mép dưới của rãnh hứng sáng
    g.save(); g.translate(.3, 1.1); g.strokeStyle = 'rgba(255,255,255,.42)'; cut(g); g.restore();
    g.drawImage(t, 0, 0, W, W);
    return { cv: c, M, u, o, W };
  }
  function star(g, x, y, r) { for (let j = 0; j < 10; j++) { const a = j / 10 * TAU - TAU / 4, q = j % 2 ? r * .48 : r; g[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
  function starSprite(u, dpr) { const W = u * 1.6, c = mk(W * dpr, W * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); paper(g, q => star(q, W / 2, W / 2, u * .44), '#ffd45e', 1, dpr, { box: [0, 0, W, W], k: dpr, edge: .7 }); return c; }
  function pinSprite(u, col, dpr) { const W = u * 1.9, c = mk(W * dpr, W * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); paper(g, disc(W / 2, W / 2, u * .43), '#fffaf0', 2.200, dpr, { box: [0, 0, W, W], k: dpr, edge: .8 }); paper(g, disc(W / 2, W / 2, u * .2), mix(col, '#1a1030', .12), .8, dpr, { box: [0, 0, W, W], k: dpr, edge: .5, sh: .3 }); return c; }
  // nền trang: giấy sẫm có vài lớp lượn rất nhẹ
  function backdrop(cv, w, h, pal, dpr) {
    cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); const b = [0, 0, w, h];
    g.fillStyle = mix(pal.frame, '#000000', .12); g.fillRect(0, 0, w, h);
    for (let k = 0; k < 3; k++) { const y = h * (.24 + k * .27), P = []; for (let i = 0; i <= 8; i++) P.push([w * i / 8, y + Math.sin(i * 1.3 + k * 2) * h * .035]); paper(g, q => { q.moveTo(-20, h + 40); q.lineTo(-20, P[0][1]); for (let i = 0; i < 8; i++) q.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); q.lineTo(w + 20, P[8][1]); q.lineTo(w + 20, h + 40); q.closePath(); }, mix(pal.frame, pal.s[0], .1 + k * .1), 7, dpr, { box: b, k: dpr, sh: .22, rim: .12 }); }
  }
  return { PAL, colors, rng, mix, mk, scene, sheet, frame, slotCard, starSprite, pinSprite, backdrop, paper, roundRect, disc, star, HOLES: HOLES.length, SCENES: SCENES.length };
})();
