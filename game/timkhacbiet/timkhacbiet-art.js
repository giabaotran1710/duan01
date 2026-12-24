/* Tìm điểm khác biệt — bộ bút vẽ và vật thể ngoài trời. Mọi hình ghép từ mảng màu phẳng: nền, mảng tối ở phía dưới phải, mép sáng ở phía
   trên trái, viền đậm cùng tông; không dùng ảnh. Vật khác nằm ở timkhacbiet-art2.js (vườn, đường, bàn, sông núi), -art3.js (trong nhà),
   -art4.js (con vật), phông nền ở -bg.js, số đo ở -meta.js (sửa hình thì chạy lại tool/timkhacbiet-meta/run.js).
   Mọi chi tiết "ngẫu nhiên" của vật thể đều lấy từ hạt giống riêng của vật đó (o.k) nên ảnh A và ảnh B luôn vẽ giống hệt nhau,
   trừ đúng những chỗ khác biệt. Toạ độ vật thể: gốc (0,0) ở giữa vật, kích thước w × h ở tỉ lệ 1. */
(function (root) {
  'use strict';
  var TAU = Math.PI * 2, W = 800, H = 600;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hsl(h, s, l, a) {
    h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100); l = clamp(l, 0, 100);
    return a == null ? 'hsl(' + h.toFixed(1) + ',' + s.toFixed(1) + '%,' + l.toFixed(1) + '%)'
                     : 'hsla(' + h.toFixed(1) + ',' + s.toFixed(1) + '%,' + l.toFixed(1) + '%,' + a + ')';
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- màu ---------- */
  var CC = {};
  function parse(c) {
    var v = CC[c], m, r, g, b, mx, mn, d, h, s, l;
    if (v) return v;
    if (c.charAt(0) === '#') {
      r = parseInt(c.substr(1, 2), 16) / 255; g = parseInt(c.substr(3, 2), 16) / 255; b = parseInt(c.substr(5, 2), 16) / 255;
      mx = Math.max(r, g, b); mn = Math.min(r, g, b); d = mx - mn; l = (mx + mn) / 2; s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
      h = !d ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      v = [h * 60, s * 100, l * 100];
    } else { m = c.match(/-?[\d.]+/g); v = [+m[0], +m[1], +m[2]]; }
    return (CC[c] = v);
  }
  /* tối đi / sáng lên kiểu tranh vẽ: tối thì ngả lạnh, sáng thì ngả ấm */
  function dk(c, n) { var p = parse(c), h = p[0]; n = n == null ? 13 : n; return hsl(h + (h < 70 ? -.6 : h < 250 ? .6 : -.3) * n, p[1] + (p[1] > 8 ? 4 : 0), p[2] - n); }
  function lt(c, n) { var p = parse(c), h = p[0]; n = n == null ? 12 : n; return hsl(h + (h < 60 ? .5 : h < 190 ? -.8 : h < 260 ? -.6 : .3) * n, p[1], p[2] + n); }

  /* ---------- đường nét (chuỗi path kiểu SVG) ---------- */
  function n1(v) { return Math.round(v * 100) / 100; }
  function O(x, y, r) { return E(x, y, r, r); }
  function E(x, y, rx, ry, rot) {
    var c = Math.cos(rot || 0) * rx, s = Math.sin(rot || 0) * rx, a = n1((rot || 0) * 180 / Math.PI);
    return 'M' + n1(x - c) + ' ' + n1(y - s) + 'A' + n1(rx) + ' ' + n1(ry) + ' ' + a + ' 1 1 ' + n1(x + c) + ' ' + n1(y + s) + 'A' + n1(rx) + ' ' + n1(ry) + ' ' + a + ' 1 1 ' + n1(x - c) + ' ' + n1(y - s) + 'Z';
  }
  function R(x, y, w, h, r) {
    r = Math.min(r || 0, w / 2, h / 2);
    if (!r) return 'M' + n1(x) + ' ' + n1(y) + 'h' + n1(w) + 'v' + n1(h) + 'h' + n1(-w) + 'Z';
    var q = 'a' + n1(r) + ' ' + n1(r) + ' 0 0 1 ';
    return 'M' + n1(x + r) + ' ' + n1(y) + 'h' + n1(w - 2 * r) + q + n1(r) + ' ' + n1(r) + 'v' + n1(h - 2 * r) + q + n1(-r) + ' ' + n1(r) + 'h' + n1(2 * r - w) + q + n1(-r) + ' ' + n1(-r) + 'v' + n1(2 * r - h) + q + n1(r) + ' ' + n1(-r) + 'Z';
  }
  function Y(p, open) { var s = 'M' + n1(p[0]) + ' ' + n1(p[1]), i; for (i = 2; i < p.length; i += 2) s += 'L' + n1(p[i]) + ' ' + n1(p[i + 1]); return open ? s : s + 'Z'; }
  /* khối nhiều múi (tán cây, bụi, lông cừu) */
  function lump(x, y, rx, ry, n, rot, k) {
    var s = '', i, a, px, py, qx, qy, q;
    for (i = 0; i <= n; i++) {
      a = (rot || 0) + i * TAU / n; qx = x + Math.cos(a) * rx; qy = y + Math.sin(a) * ry;
      if (!i) s = 'M' + n1(qx) + ' ' + n1(qy); else { q = n1(Math.sqrt((qx - px) * (qx - px) + (qy - py) * (qy - py)) * (k || .56)); s += 'A' + q + ' ' + q + ' 0 0 1 ' + n1(qx) + ' ' + n1(qy); }
      px = qx; py = qy;
    }
    return s + 'Z';
  }
  function starP(n, ro, ri, rot) { var p = [], i, a, r; for (i = 0; i < n * 2; i++) { a = (rot == null ? -Math.PI / 2 : rot) + i * Math.PI / n; r = i % 2 ? ri : ro; p.push(Math.cos(a) * r, Math.sin(a) * r); } return Y(p); }
  /* lá: gốc (x,y), dài l, góc a, bề rộng w */
  function leafP(x, y, l, a, w) {
    var c = Math.cos(a), s = Math.sin(a), f = function (u, v) { return n1(x + u * c - v * s) + ' ' + n1(y + u * s + v * c); };
    return 'M' + f(0, 0) + 'C' + f(l * .25, -w) + ' ' + f(l * .7, -w * .9) + ' ' + f(l, 0) + 'C' + f(l * .7, w * .9) + ' ' + f(l * .25, w) + ' ' + f(0, 0) + 'Z';
  }

  /* ---------- bút vẽ (vẽ lên G, viền mặc định LN) ---------- */
  var G = null, LN = '#2a1a30', FX = 1, LW = 2.1, PC = {}, PN = 0;
  function P(d) { var p = PC[d]; if (!p) { if (++PN > 6000) { PC = {}; PN = 0; } p = PC[d] = new Path2D(d); } return p; }
  function F(d, c, a) { G.globalAlpha = a == null ? 1 : a; G.fillStyle = c; G.fill(P(d)); G.globalAlpha = 1; }
  function K(d, c, w, a) { G.globalAlpha = a == null ? 1 : a; G.strokeStyle = c; G.lineWidth = w; G.stroke(P(d)); G.globalAlpha = 1; }
  /* cắt theo hình d rồi vẽ bên trong */
  function I(d, fn) { G.save(); G.clip(P(d)); fn(); G.restore(); }
  var BIG = 'M-400 -400H400V400H-400Z';
  function rim(p, dx, dy, c, mul) {
    var q = new Path2D(BIG); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx * FX, dy]));
    G.save(); if (mul) G.globalCompositeOperation = 'multiply'; G.fillStyle = c; G.fill(q, 'evenodd'); G.restore();
  }
  /* vật có khối: viền đậm, nền, hoạ tiết bên trong (fn), mảng tối dưới phải và mép sáng trên trái; k = bề dày mảng tối (0 = phẳng) */
  function S(d, f, k, fn, l, w) {
    var p = P(d), q;
    w = w == null ? LW : w;
    if (w) { G.strokeStyle = l || LN; G.lineWidth = w * 2; G.stroke(p); }
    G.fillStyle = f; G.fill(p);
    if (!k && !fn) return;
    G.save(); G.clip(p);
    if (fn) fn();
    if (k) {
      q = f.indexOf('rgba') < 0 ? parse(f) : [200, 40, 80];
      rim(p, -k, -k * .8, q[1] < 30 && q[2] > 60 ? '#c3c9e0' : q[0] > 70 && q[0] < 250 ? '#a9b6cf' : '#d29a9c', 1);
      if (k > 1.6) rim(p, Math.min(2, k * .45), Math.min(2, k * .45), 'rgba(255,255,255,.42)');
    }
    G.restore();
  }
  /* nét có viền: dây, cành, chân mảnh */
  function T(d, c, w, l) { K(d, l || LN, w + LW * 2); K(d, c, w); }
  function at(x, y, r, sx, sy, fn) { G.save(); G.translate(x, y); if (r) G.rotate(r); if (sx !== 1 || sy !== 1) G.scale(sx, sy); fn(); G.restore(); }
  /* đốm bóng loáng */
  function shine(x, y, rx, ry, rot, a) { F(E(x, y, rx, ry, rot), '#ffffff', a == null ? .5 : a); }
  function halo(x, y, r, c) { F(O(x, y, r), c, .16); F(O(x, y, r * .72), c, .2); }
  /* n sọc song song, vẽ trong hình đã cắt; b = độ cong */
  function bands(n, x0, x1, y0, y1, w, c, vert, b) {
    var i, t, d;
    for (i = 0; i < n; i++) {
      t = (i + 1) / (n + 1);
      if (vert) { t = x0 + (x1 - x0) * t; d = 'M' + n1(t) + ' ' + y0 + 'Q' + n1(t + (b || 0) * (t - (x0 + x1) / 2) / (x1 - x0) * 2) + ' ' + n1((y0 + y1) / 2) + ' ' + n1(t) + ' ' + y1; }
      else { t = y0 + (y1 - y0) * t; d = 'M' + x0 + ' ' + n1(t) + 'Q' + n1((x0 + x1) / 2) + ' ' + n1(t + (b || 0) * 2) + ' ' + x1 + ' ' + n1(t); }
      G.lineCap = 'butt'; K(d, c, w); G.lineCap = 'round';
    }
  }

  /* ---------- nét mặt, chi tiết chung ---------- */
  var INK = '#241730';
  function eye(x, y, r, iris) {
    if (iris) { F(O(x, y, r + .9), INK); F(O(x, y, r), iris); F(E(x, y, r * .55, r * .72), INK); }
    else F(E(x, y, r * .86, r), INK);
    F(O(x - r * .28, y - r * .38, r * .36), '#ffffff'); F(O(x + r * .3, y + r * .4, r * .17), '#ffffff', .85);
  }
  function blush(x, y, r) { F(E(x, y, r, r * .62), '#ff6f7f', .5); }
  /* nét mặt của con vật: m = 0 cười, 1 bình thường (không cười, không buồn), 2 buồn; (x,y) = giữa miệng, w = bề rộng miệng */
  function mouth(m, x, y, w, c) {
    var d = m === 1 ? 'M' + n1(x - w * .42) + ' ' + n1(y + w * .12) + 'H' + n1(x + w * .42)
      : m === 2 ? 'M' + n1(x - w * .5) + ' ' + n1(y + w * .36) + 'Q' + x + ' ' + n1(y - w * .3) + ' ' + n1(x + w * .5) + ' ' + n1(y + w * .36)
      : 'M' + n1(x - w * .5) + ' ' + n1(y - w * .08) + 'Q' + x + ' ' + n1(y + w * .7) + ' ' + n1(x + w * .5) + ' ' + n1(y - w * .08);
    K(d, c || INK, Math.max(1.7, w * .14));
  }
  /* các điểm rải trong một vùng theo hạt giống của vật: n điểm đầu luôn giống nhau dù n đổi,
     nên thêm/bớt 1 hoạ tiết (đốm, quả...) chỉ làm xuất hiện/mất đúng 1 cái */
  function spots(r, n, x0, y0, x1, y1, md, inside) {
    var out = [], tries = 0, x, y, i, ok, dx, dy;
    /* nếu chật chỗ thì nới dần khoảng cách tối thiểu: luôn đủ đúng n điểm (n điểm đầu vẫn giữ nguyên) */
    while (out.length < n) {
      if (++tries > 300) { tries = 0; md *= .85; if (md < 1) break; }
      x = x0 + r() * (x1 - x0); y = y0 + r() * (y1 - y0);
      if (inside && !inside(x, y)) continue;
      ok = true;
      for (i = 0; i < out.length; i++) { dx = out[i][0] - x; dy = out[i][1] - y; if (dx * dx + dy * dy < md * md) { ok = false; break; } }
      if (ok) out.push([x, y]);
    }
    return out;
  }
  function flower5(x, y, r, col, mid) { for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + k * TAU / 5; F(O(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .48), col); } F(O(x, y, r * .34), mid); }
  function flagP(x, y, w, h, c) { S('M' + x + ' ' + y + 'Q' + (x + w * .5) + ' ' + (y - h * .2) + ' ' + (x + w) + ' ' + (y + h * .5) + 'Q' + (x + w * .5) + ' ' + (y + h * .7) + ' ' + x + ' ' + (y + h) + 'Z', c, 0, null, null, 1.5); }

  /* ---------- các loại vật thể ----------
     w,h: kích thước ở tỉ lệ 1; zone: vùng mặc định; hue:[a,b] sat lit: màu chủ đạo; vmax: số biến thể (kiểu dáng);
     pat:[a,b]: số hoạ tiết lặp lại (sọc, đốm, cửa sổ, cánh hoa...) — điểm khác "hoạ tiết" là đổi số này đúng 1 đơn vị;
     asym: lật ngang nhìn thấy được; max: số lượng tối đa mỗi ảnh; low: màu nhạt/xám (đổi màu bằng độ sáng); line: màu viền riêng */
  var TY = {};
  function def(name, o) { o.name = name; o.vmax = o.vmax || 1; TY[name] = o; }
  /* màu dùng chung */
  var GR = '#4fb04f', GD = '#17402c', WD = '#a8693a', WL = '#43230f', ST = '#b7c1d3', SL = '#2b3044', GOLD = '#ffc93c', RED = '#e8434a', GLASS = '#a9e1fb', CREAM = '#fff4dc';

  /* ===== trên trời ===== */
  def('sun', { w: 84, h: 84, zone: 'sky', hue: [40, 50], sat: 96, lit: 56, vmax: 2, max: 1, pat: [7, 12], mood: true, line: '#7a3a08', moodOn: function (o) { return o.v === 1; }, draw: function (o, c) {
    var n = o.p, i;
    for (i = 0; i < n; i++) at(0, 0, i * TAU / n, 1, 1, function () { S('M-6.5 -27Q-5 -36 0 -42Q5 -36 6.5 -27Z', c(-10, 0, 0), 0, null, null, 1.6); F('M0 -42Q5 -36 6.5 -27H1Z', c(-20, 0, -4)); });
    S(O(0, 0, 25), c(4, 0, 4), 6);
    F(E(-9, -13, 7, 3.6, -.5), '#fff6c8', .9);
    if (o.v === 1) {
      F(E(-8.5, -3, 2.6, 3.6), '#6b2f06'); F(E(8.5, -3, 2.6, 3.6), '#6b2f06'); blush(-15, 4, 4.4); blush(15, 4, 4.4);
      mouth(o.m || 0, 0, 5, 17, '#6b2f06');
      if (o.m === 2) K('M-13 -9.5L-5.5 -11.5M13 -9.5L5.5 -11.5', '#6b2f06', 2.2);
    }
  } });
  def('cloud', { w: 112, h: 74, zone: 'sky', hue: [195, 215], sat: 55, lit: 93, low: true, pat: [0, 4], line: '#3d5a86', draw: function (o, c) {
    var xs = [-26, 22, -2, 42], i;
    for (i = 0; i < o.p; i++) S('M' + xs[i] + ' 28C' + (xs[i] - 6.4) + ' 35 ' + (xs[i] - 4) + ' 41 ' + xs[i] + ' 41S' + (xs[i] + 6.4) + ' 35 ' + xs[i] + ' 28Z', '#4aa8f5', 1.6, null, '#1c4a86', 1.2);
    S('M-42 24C-60 23 -60 1 -43 0C-45 -18 -25 -24 -17 -15C-10 -32 16 -32 22 -15C35 -23 49 -11 45 2C60 4 58 24 43 24Z', c(), 0, function () {
      F('M-62 13C-46 22 -34 8 -20 15C-8 24 6 8 20 15C32 22 44 8 60 12V30H-62Z', c(4, 6, -11));
      F('M-62 20C-44 27 -30 17 -14 21C2 27 20 17 34 21C44 24 54 19 60 18V30H-62Z', c(8, 8, -20));
      F(E(-31, -6, 8, 5, -.6), '#ffffff'); F(E(-2, -19, 10, 5, -.35), '#ffffff'); F(E(33, -7, 6, 3.6, -.3), '#ffffff');
    });
  } });
  def('balloon', { w: 62, h: 98, zone: 'sky', hue: [0, 360], sat: 80, lit: 55, vmax: 2, pat: [2, 5], draw: function (o, c) {
    K('M-9 23L-7 38M9 23L7 38M0 24V38', LN, 1.5);
    S(R(-10, 36, 20, 14, 3.5), '#c98a48', 2.6, function () { K('M-12 41H12M-12 45.5H12', '#8f5526', 1.6); }, WL, 1.8);
    S('M0 -50C19 -50 30 -36 30 -20C30 -3 14 10 9 24H-9C-14 10 -30 -3 -30 -20C-30 -36 -19 -50 0 -50Z', c(), 5, function () {
      var i, t;
      for (i = 0; i < o.p; i++) {
        t = (i + 1) / (o.p + 1) * 2 - 1;
        if (o.v === 0) K('M0 -52C' + n1(t * 42) + ' -44 ' + n1(t * 40) + ' -2 ' + n1(t * 9) + ' 26', c(42, 4, 18), 6);
        else K('M-34 ' + n1(-20 + t * 34) + 'Q0 ' + n1(-10 + t * 34) + ' 34 ' + n1(-20 + t * 34), c(42, 4, 18), 6);
      }
      F('M-20 -34C-15 -45 -7 -47 -4 -46C-12 -40 -17 -31 -18 -22C-22 -24 -22 -30 -20 -34Z', '#ffffff', .55);
    });
    S('M-9 22H9L7 28H-7Z', c(0, 0, -16), 0, null, null, 1.4);
  } });
  def('star', { w: 54, h: 54, zone: 'sky', hue: [40, 55], sat: 95, lit: 58, pat: [4, 7], line: '#7a4206', draw: function (o, c) {
    var n = o.p, i, ro = 24, ri = n === 4 ? 9 : 12, a, b;
    S(starP(n, ro, ri), c(), 0, function () {
      for (i = 0; i < n; i++) { a = -Math.PI / 2 + i * TAU / n; b = a + Math.PI / n; F(Y([0, 0, Math.cos(a) * ro, Math.sin(a) * ro, Math.cos(b) * ri, Math.sin(b) * ri]), c(-9, 0, -9)); b = a - Math.PI / n; F(Y([0, 0, Math.cos(a) * ro, Math.sin(a) * ro, Math.cos(b) * ri, Math.sin(b) * ri]), c(5, 0, i % 2 ? 8 : 14)); }
    });
  } });
  def('plane', { w: 100, h: 46, zone: 'sky', hue: [0, 360], sat: 65, lit: 55, vmax: 2, asym: true, pat: [3, 6], draw: function (o, c) {
    S('M-33 -7L-45 -22H-34L-17 -7Z', c(), 2.4);
    S('M10 -8L-6 -18H1L22 -8Z', c(0, 0, -10), 0, null, null, 1.6);
    S('M-46 -3C-42 -9 -32 -10 -22 -10H22C36 -10 46 -4 46 1C46 7 34 10 20 10H-20C-34 10 -44 4 -46 -3Z', '#f6f8fd', 3.4, function () { if (o.v === 1) F('M-50 2H50V5.6H-50Z', c()); else F('M-50 5H50V14H-50Z', '#cdd6ea'); });
    for (var i = 0; i < o.p; i++) S(R(-26 + i * 9.6, -5.6, 5.4, 6.2, 2.4), '#4d9fe0', 0, null, '#1f3a66', .9);
    S('M31 -8.6C38 -7.6 43 -4.4 44.6 -1.6H33Z', GLASS, 0, null, '#1f3a66', 1.2);
    S(R(-7, 12, 15, 7, 3.4), '#cfd7e6', 1.6, null, null, 1.5);
    S('M-4 4H15L-9 21H-19Z', c(), 2.6);
  } });
  def('kite', { w: 54, h: 90, zone: 'sky', hue: [0, 360], sat: 80, lit: 58, pat: [2, 5], draw: function (o, c) {
    var n = o.p, i, t, x, y;
    K('M0 23C-9 29 9 35 0 45', LN, 1.7);
    for (i = 0; i < n; i++) { t = (i + 1) / (n + 1); x = i % 2 ? 1.5 : -1.5; y = 25 + t * 18; S('M' + x + ' ' + n1(y) + 'l-6.5 -2.3v4.6zl6.5 -2.3v4.6z', c(150, 0, 0), 0, null, null, 1); }
    S('M0 -42L24 -9L0 24L-24 -9Z', c(), 0, function () { F('M0 -44L-26 -9H0Z', c(40, 0, 16)); F('M0 -9H26L0 26Z', c(40, 0, 2)); F('M0 -9H-26L0 26Z', c(0, 0, -9)); });
    K('M0 -41V23M-23 -9H23', LN, 1.5);
  } });
  def('butterfly', { w: 54, h: 44, zone: 'sky', hue: [0, 360], sat: 75, lit: 62, vmax: 2, pat: [0, 3], draw: function (o, c) {
    var P3 = [[-15.5, -9], [-22, -13], [-10.5, -3]], i, s;
    K('M-1 -13C-3 -19 -7 -21 -10 -20M1 -13C3 -19 7 -21 10 -20', '#3a2230', 1.7); F(O(-10, -20, 1.8), '#3a2230'); F(O(10, -20, 1.8), '#3a2230');
    for (s = -1; s <= 1; s += 2) at(0, 0, 0, s, 1, function () {
      S('M1 2C8 0 20 3 20 11C20 20 9 20 5 15C2 12 1 7 1 2Z', c(28, 0, 4), 2.4);
      S('M1 1C3 -14 16 -21 24 -18C30 -15 27 -4 20 0C14 4 6 4 1 1Z', c(), 2.6, function () { F('M16 -22C32 -22 32 -4 18 2C24 -5 25 -13 16 -22Z', c(-14, 0, -20)); });
      if (o.v === 1) F(O(11, 11, 3.4), c(0, 0, -26));
    });
    for (i = 0; i < o.p; i++) { F(O(P3[i][0], P3[i][1], 3.4), '#ffffff'); F(O(-P3[i][0], P3[i][1], 3.4), '#ffffff'); }
    F(R(-2.6, -14, 5.2, 29, 2.6), '#3a2230'); F(R(-1.4, -12, 1.4, 20, .7), '#8a5a6a');
  } });
  def('rainbow', { w: 160, h: 84, zone: 'sky', hue: [0, 360], sat: 80, lit: 58, pat: [4, 7], draw: function (o, c) {
    var n = o.p, i, r0;
    for (i = 0; i < n; i++) { r0 = 72 - i * 9; F('M' + -(r0 + 4.7) + ' 36A' + (r0 + 4.7) + ' ' + (r0 + 4.7) + ' 0 0 1 ' + (r0 + 4.7) + ' 36H' + (r0 - 4.6) + 'A' + (r0 - 4.6) + ' ' + (r0 - 4.6) + ' 0 0 0 ' + -(r0 - 4.6) + ' 36Z', c(i * (300 / n), 0, 4)); }
    K('M-76.8 36A76.8 76.8 0 0 1 76.8 36', '#3a3f7a', 1.8); r0 = 72 - (n - 1) * 9 - 4.6; K('M' + -r0 + ' 36A' + r0 + ' ' + r0 + ' 0 0 1 ' + r0 + ' 36', '#3a3f7a', 1.8);
    [-1, 1].forEach(function (s) { at(s * 60, 34, 0, s, 1, function () { S('M-20 10C-27 9 -27 0 -19 -1C-18 -10 -7 -12 -3 -6C3 -11 12 -7 11 0C19 0 19 10 12 10Z', '#ffffff', 3, null, '#3d5a86', 1.8); }); });
  } });

  /* ===== trên mặt đất ===== */
  function trunk(x, y, w, h) { S('M' + (x - w * .62) + ' ' + (y + h) + 'C' + (x - w * .3) + ' ' + (y + h * .7) + ' ' + (x - w * .45) + ' ' + (y + h * .3) + ' ' + (x - w * .4) + ' ' + y + 'H' + (x + w * .4) + 'C' + (x + w * .45) + ' ' + (y + h * .3) + ' ' + (x + w * .3) + ' ' + (y + h * .7) + ' ' + (x + w * .62) + ' ' + (y + h) + 'Z', WD, w * .32, null, WL); }
  def('tree', { w: 86, h: 118, zone: 'ground', hue: [95, 140], sat: 52, lit: 42, vmax: 2, pat: [3, 8], draw: function (o, c, r) {
    var i, Q;
    trunk(0, 20, 15, 38); K('M-2 34L-12 24M3 30L12 22', WL, 3);
    S(lump(0, -14, 35, 36, 11, .3), c(0, 0, -8), 0, function () {
      F(lump(-5, -19, 29, 29, 10, .1), c(-4, 2, 0)); F(lump(-10, -27, 18, 16, 8, .4), c(-10, 4, 8)); F(E(-15, -35, 8, 4, -.5), c(-16, 8, 18));
      K('M8 -2q4 4 8 0M-24 -2q4 4 8 0M12 -24q4 4 8 0M-4 8q4 4 8 0', c(2, 0, -16), 2);
    });
    Q = spots(r, o.p, -29, -41, 29, 17, 13, function (x, y) { return (x * x) / 850 + ((y + 13) * (y + 13)) / 860 <= 1; });
    for (i = 0; i < Q.length; i++) {
      if (o.v === 0) { S(O(Q[i][0], Q[i][1], 5.6), RED, 2, null, '#5a0f1c', 1.3); F(O(Q[i][0] - 1.8, Q[i][1] - 1.9, 1.5), '#ffffff', .85); }
      else { F(O(Q[i][0], Q[i][1], 6), '#a13a63'); flower5(Q[i][0], Q[i][1], 5.6, '#ffdcea', GOLD); }
    }
  } });
  function pineShape(o, c, snow) {
    var n = o.p, i, y, hw;
    S('M-6 34H6L7.5 60H-7.5Z', WD, 4, null, WL);
    [['M0 -22C12 2 26 20 40 32L28 31L22 38L11 33L0 40L-11 33L-22 38L-28 31L-40 32C-26 20 -12 2 0 -22Z', 0], ['M0 -44C9 -24 20 -8 32 4L22 3L16 10L8 5L0 12L-8 5L-16 10L-22 3L-32 4C-20 -8 -9 -24 0 -44Z', 4], ['M0 -62C6 -46 14 -32 24 -22L15 -22L10 -16L0 -20L-10 -16L-15 -22L-24 -22C-14 -32 -6 -46 0 -62Z', 8]].forEach(function (t) {
      S(t[0], c(0, 0, t[1]), 0, function () { F('M0 -70L60 0V60H6L8 0Z', c(6, 0, t[1] - 9)); F('M-4 -60C-14 -30 -30 -10 -44 40L-34 30L-14 0Z', c(-14, 4, t[1] + 10)); });
      if (snow) { var a = +t[0].split(' ')[1].split('C')[0]; S('M0 ' + a + 'C4 ' + (a + 8) + ' 9 ' + (a + 17) + ' 14 ' + (a + 23) + 'L8 ' + (a + 21) + 'L4 ' + (a + 27) + 'L0 ' + (a + 22) + 'L-5 ' + (a + 28) + 'L-9 ' + (a + 21) + 'L-14 ' + (a + 24) + 'C-9 ' + (a + 17) + ' -4 ' + (a + 8) + ' 0 ' + a + 'Z', '#ffffff', 2.4, null, '#5a7aa8', 1.2); }
    });
    /* các dải dây trang trí ngang thân cây */
    for (i = 0; i < n; i++) {
      y = -44 + (i + .5) * (76 / n);
      hw = y < -22 ? (y + 62) * 20 / 38 : y < 4 ? (y + 44) * 28 / 46 : (y + 22) * 34 / 52;
      hw = n1(Math.max(6, hw - 4)); y = n1(y);
      T('M' + -hw + ' ' + n1(y - 3) + 'Q0 ' + n1(y + 6) + ' ' + hw + ' ' + n1(y - 3), snow ? '#ff5b70' : GOLD, 2.8, snow ? '#7a1430' : '#7a4206');
    }
    if (o.v === 1) at(0, -63, 0, 1, 1, function () { S(starP(5, 9, 4.2), GOLD, 2, null, '#7a4206', 1.6); });
  }
  def('pine', { w: 76, h: 124, zone: 'ground', hue: [130, 160], sat: 45, lit: 32, vmax: 2, pat: [2, 5], line: '#0f3327', draw: function (o, c) { pineShape(o, c, false); } });
  def('spine', { w: 76, h: 124, zone: 'ground', hue: [130, 160], sat: 45, lit: 32, vmax: 2, pat: [2, 5], line: '#0f3327', draw: function (o, c) { pineShape(o, c, true); } });
  def('bush', { w: 76, h: 48, zone: 'ground', hue: [105, 150], sat: 50, lit: 40, vmax: 2, pat: [2, 7], draw: function (o, c, r) {
    S('M-32 21C-42 20 -42 5 -32 4C-34 -9 -20 -15 -13 -9C-8 -22 10 -22 14 -10C22 -16 35 -9 32 4C42 6 41 20 32 21Z', c(0, 0, -7), 0, function () {
      F('M-44 24C-46 -4 -30 -20 -13 -12C-7 -26 12 -24 14 -8C22 -14 32 -6 27 4C18 14 -8 10 -18 17C-26 14 -34 18 -44 24Z', c(-4, 2, 1)); F(E(-20, -5, 8, 4.4, -.4), c(-14, 6, 13)); F(E(-2, -13, 8, 3.6, -.2), c(-14, 6, 13)); F(E(21, -4, 5.4, 3, -.2), c(-14, 6, 11));
      K('M-28 13l4 -4l4 4M10 11l4 -4l4 4M-8 6l4 -4l4 4', c(4, 0, -17), 1.8);
    });
    var Q = spots(r, o.p, -30, -14, 30, 15, 11, function (x, y) { return (x * x) / 950 + (y * y) / 280 <= 1; }), i;
    for (i = 0; i < Q.length; i++) {
      if (o.v === 0) { S(O(Q[i][0], Q[i][1], 4.7), RED, 1.8, null, '#5a0f1c', 1.2); F(O(Q[i][0] - 1.5, Q[i][1] - 1.6, 1.3), '#ffffff', .85); }
      else { F(O(Q[i][0], Q[i][1], 6), '#7a4206'); flower5(Q[i][0], Q[i][1], 5.8, GOLD, '#ffffff'); }
    }
  } });
  def('flower', { w: 42, h: 78, zone: 'ground', hue: [0, 360], sat: 85, lit: 60, vmax: 2, pat: [5, 8], draw: function (o, c) {
    var n = o.p, i;
    T('M0 -6C2 10 -2 24 0 37', GR, 2.6, GD);
    S(leafP(0, 27, 16, -2.6, 5), GR, 1.8, null, GD, 1.5); S(leafP(0, 34, 17, -.5, 5), GR, 1.8, null, GD, 1.5);
    for (i = 0; i < n; i++) at(0, -18, i * TAU / n, 1, 1, function () { S('M0 -4C-8 -9 -7 -21 0 -22C7 -21 8 -9 0 -4Z', c(), 0, function () { F('M0 -24C10 -21 9 -8 0 -2Z', c(-8, 0, -9)); }, null, 1.6); });
    S(O(0, -18, 7), o.v === 0 ? GOLD : '#8a4a24', 2.4, null, null, 1.6); F(O(-2.2, -20.2, 1.9), '#ffffff', .6);
  } });
  function pane(x, y, w, h, l) { S(R(x, y, w, h, 1.5), GLASS, 0, function () { F(Y([x, y + h, x, y + h * .4, x + w * .7, y, x + w, y]), '#e6f8ff'); K('M' + n1(x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + n1(y + h / 2) + 'h' + w, '#ffffff', 1.8); }, l || LN, 1.6); }
  def('house', { w: 114, h: 112, zone: 'ground', hue: [0, 360], sat: 55, lit: 72, vmax: 2, asym: true, pat: [1, 3], draw: function (o, c) {
    if (o.v === 0) { S(R(21, -43, 14, 32, 1.5), '#c9694f', 4, function () { K('M20 -34H36M20 -27H36M28 -34V-27', '#8a3a30', 1.4); }, '#4a1a18'); S(R(18, -46, 20, 6, 2), '#e8917a', 1.6, null, '#4a1a18', 1.7); }
    S('M-39 -2H39V54H-39Z', c(), 0, function () { F('M12 -4H42V56H12Z', c(0, 0, -11)); F('M-42 -4H42V8H-42Z', c(0, 0, -20)); F('M-42 47H42V56H-42Z', c(0, -20, -18)); });
    S('M0 -53L54 4L48 11L0 -38L-48 11L-54 4Z', c(180, 12, -22), 0, null);
    S('M0 -46L44 0H-44Z', c(180, 12, -14), 0, function () { F('M0 -50L50 4H8Z', c(180, 12, -23)); K('M-30 -8Q-24 -3 -18 -8T-6 -8T6 -8T18 -8T30 -8M-18 -20Q-12 -15 -6 -20T6 -20T18 -20', c(180, 14, -34), 1.6); });
    S(O(0, -17, 7), GLASS, 0, function () { F(O(-3, -20, 5), '#e6f8ff'); K('M0 -25V-9M-8 -17H8', '#ffffff', 1.6); }, null, 1.8);
    S('M-9 54V31C-9 20 9 20 9 31V54Z', '#9c5a30', 3, function () { K('M0 20V56', WL, 1.4); }, WL); F(O(5, 41, 1.8), GOLD);
    var Q = [[-33, 14], [17, 14], [-33, 34]], i;
    for (i = 0; i < o.p; i++) pane(Q[i][0], Q[i][1], 16, 14);
  } });
  def('fence', { w: 114, h: 52, zone: 'ground', hue: [25, 40], sat: 55, lit: 62, pat: [4, 7], draw: function (o, c) {
    var n = o.p, i, x;
    S(R(-55, -9, 110, 7.5, 2), c(0, 0, -12), 2.2); S(R(-55, 9, 110, 7.5, 2), c(0, 0, -12), 2.2);
    for (i = 0; i < n; i++) { x = n1(-47 + i * (94 / (n - 1))); S('M' + (x - 6.5) + ' 25V-14L' + x + ' -23L' + (x + 6.5) + ' -14V25Z', c(), 3, function () { K('M' + (x - 2) + ' -6V2M' + (x + 1) + ' 6V18', c(-6, 0, -14), 1.4); }); F(O(x, -5.4, 1.2), LN); F(O(x, 12.6, 1.2), LN); }
  } });
  def('windmill', { w: 92, h: 136, zone: 'ground', hue: [0, 360], sat: 55, lit: 62, vmax: 2, pat: [3, 5], draw: function (o, c) {
    var i, n = o.p, a = [.2, .55][o.v];
    S('M-12 -16H12L20 66H-20Z', c(), 0, function () { F('M3 -18H24V70H8Z', c(0, 0, -12)); K('M-22 8H22M-24 30H24', c(0, 0, -20), 1.6); });
    S('M-15 -12C-14 -26 -6 -34 0 -36C6 -34 14 -26 15 -12Z', c(180, 12, -20), 3.4);
    S('M-7 66V50C-7 42 7 42 7 50V66Z', '#9c5a30', 2.6, null, WL); pane(-5, 14, 10, 11);
    for (i = 0; i < n; i++) at(0, -22, a + i * TAU / n, 1, 1, function () {
      S(R(-2, -45, 4, 45, 1), WD, 0, null, WL, 1.5); S('M2.5 -44H15V-12H2.5Z', CREAM, 0, function () { K('M2 -36H16M2 -28H16M2 -20H16M8.6 -46V-10', '#c9a878', 1.3); }, WL, 1.6);
    });
    S(O(0, -22, 5.4), WD, 2, null, WL); F(O(-1.4, -23.4, 1.5), '#ffffff', .6);
  } });
  def('rock', { w: 62, h: 44, zone: 'ground', hue: [200, 260], sat: 12, lit: 62, vmax: 2, low: true, pat: [0, 3], draw: function (o, c) {
    if (o.v === 1) S('M-36 20L-32 8L-25 4L-17 9L-15 20Z', c(0, 4, -12), 0, function () { F('M-32 8L-25 4L-24 12L-30 16Z', c(0, 0, 4)); });
    S('M-28 20L-25 -5L-10 -21L11 -18L27 -1L28 20Z', c(0, 2, -10), 0, function () {
      F('M-25 -5L-10 -21L-4 -6L-13 6L-30 22Z', c(0, 0, 4)); F('M-10 -21L11 -18L7 -7L-4 -6Z', c(0, -4, 16)); F('M-4 -6L7 -7L15 6L4 22H-20L-13 6Z', c(0, 0, -2)); F('M15 6L27 -1V22H4Z', c(6, 6, -20));
    });
    var Q = [[-14, 7], [11, 10], [-1, -9]], i;
    for (i = 0; i < o.p; i++) { F(lump(Q[i][0], Q[i][1], 6.8, 4.8, 6, .3), '#4f8f3a'); F(E(Q[i][0] - 1.2, Q[i][1] - 1.4, 4.4, 2.5), '#8fd05c'); }
  } });
  def('mushroom', { w: 48, h: 54, zone: 'ground', hue: [0, 20], sat: 75, lit: 50, pat: [2, 6], draw: function (o, c) {
    S('M-7 -1C-6 9 -10 18 -10 25C-6 29 6 29 10 25C10 18 6 9 7 -1Z', CREAM, 3.6, function () { F('M-12 -2H12V7Q0 11 -12 7Z', '#d9bd94'); });
    S('M-24 4C-25 -34 25 -34 24 4C14 10 -14 10 -24 4Z', c(), 5, function () { F('M-26 3C-12 8 12 8 26 3V14H-26Z', c(0, 0, -20)); });
    var sp = [[-11, -11, 5], [9, -14, 5], [0, -3, 4.4], [15.5, -3, 3.8], [-17, -1.4, 3.4], [-1, -20, 3.6]];
    for (var i = 0; i < o.p; i++) { F(E(sp[i][0], sp[i][1], sp[i][2] + .3, sp[i][2]), '#fff8ea'); F('M' + (sp[i][0] - sp[i][2] * .8) + ' ' + (sp[i][1] + sp[i][2] * .5) + 'Q' + sp[i][0] + ' ' + (sp[i][1] + sp[i][2] * 1.3) + ' ' + (sp[i][0] + sp[i][2] * .8) + ' ' + (sp[i][1] + sp[i][2] * .5) + 'Q' + sp[i][0] + ' ' + (sp[i][1] + sp[i][2] * .7) + ' ' + (sp[i][0] - sp[i][2] * .8) + ' ' + (sp[i][1] + sp[i][2] * .5) + 'Z', '#e8c9a8'); }
  } });
  def('lamp', { w: 34, h: 114, zone: 'ground', hue: [40, 50], sat: 90, lit: 62, vmax: 2, pat: [1, 3], line: '#1a1c30', draw: function (o, c) {
    if (o.v === 0) halo(0, -43, 26, c(0, 0, 10));
    S('M-3 -33H3L4 50H-4Z', '#4a546e', 2); S('M-9 58C-9 52 -5 50 -4 46H4C5 50 9 52 9 58Z', '#4a546e', 2.4);
    for (var i = 0; i < o.p; i++) S(R(-6, 30 - i * 15, 12, 7, 2.4), '#8f9bb8', 1.8, null, null, 1.4);
    S('M-9 -55H9L6 -33H-6Z', o.v === 0 ? c() : c(0, -40, -16), 2.6, function () { F('M-7 -55L-2 -55L-3 -33H-5Z', '#ffffff', .6); });
    S('M-12 -54C-9 -61 -4 -62 0 -66C4 -62 9 -61 12 -54Z', '#4a546e', 2.4); S(R(-7.5, -35, 15, 4.5, 2), '#4a546e', 1.2, null, null, 1.6);
  } });

  /* ===== bãi biển ===== */
  def('umbrella', { w: 98, h: 98, zone: 'ground', hue: [0, 360], sat: 80, lit: 56, vmax: 2, pat: [4, 7], draw: function (o, c) {
    var i, n = 7, ws = 92 / n, d = 'M-46 2C-44 -50 44 -50 46 2', a, b, D = [[0, -14], [-19, -10], [19, -10], [-33, -3], [33, -3], [-9, -27], [10, -28]];
    S('M-2.4 -6H2.4V44L0 50L-2.4 44Z', '#d9a66c', 1.6, null, WL, 1.8);
    for (i = n - 1; i >= 0; i--) d += 'Q' + n1(-46 + (i + .5) * ws) + ' ' + n1(2 + ws * .55) + ' ' + n1(-46 + i * ws) + ' 2';
    S(d + 'Z', c(), 5, function () {
      for (i = 0; i < n; i++) if (i % 2 === 0) { a = -46 + i * ws; b = a + ws; F('M0 -40C' + n1(a * .8) + ' -34 ' + n1(a) + ' -14 ' + n1(a) + ' 14H' + n1(b) + 'C' + n1(b) + ' -14 ' + n1(b * .8) + ' -34 0 -40Z', o.v === 1 ? c(0, 0, -17) : '#fff8ea'); }
      for (i = 0; i < o.p; i++) F(O(D[i][0], D[i][1], 4.8), o.v === 1 ? '#fff8ea' : c(0, 0, -20));
    });
    S(O(0, -40, 3), c(0, 0, -14), 0, null, null, 1.6);
  } });
  def('sailboat', { w: 98, h: 96, zone: 'sea', hue: [0, 360], sat: 70, lit: 52, vmax: 2, asym: true, pat: [0, 3], draw: function (o, c) {
    K('M0 -44V26', WL, 4.6); K('M0 -44V26', '#d9a66c', 1.8);
    if (o.v === 0) S('M-4 -37C-10 -16 -20 4 -33 17C-22 19 -12 18 -4 18Z', CREAM, 3, null, null, 1.8);
    S('M4 -43C22 -28 34 -6 35 17C24 20 14 19 4 18Z', '#ffffff', 3.4, function () { bands(o.p, 0, 40, -40, 20, 5.4, c(0, 0, 8), false, 2); }, null, 1.8);
    flagP(1, -47, 13, 9, '#ff5b5b');
    S('M-40 24H40C38 34 32 42 26 43H-26C-33 42 -38 34 -40 24Z', c(), 4, function () { F('M-44 24H44V29H-44Z', '#fff8ea'); F('M-44 38H44V46H-44Z', c(0, 0, -20)); });
    K('M-34 45q6 -5 12 0t12 0t12 0t12 0t12 0', '#ffffff', 2.6);
  } });
  def('palm', { w: 98, h: 138, zone: 'ground', hue: [110, 140], sat: 55, lit: 40, asym: true, pat: [1, 4], draw: function (o, c) {
    var i, A6 = [[-2.75, 46, 2], [-2.2, 44, -8], [-.35, 48, 8], [.2, 44, 2], [-1.1, 42, -6], [-1.65, 38, -8]];
    S('M-10 67C-6 24 3 -8 15 -41L25 -39C16 -6 11 28 11 67Z', '#c78d54', 4, function () { for (i = 0; i < 8; i++) K('M' + (-12 + i * 3) + ' ' + (58 - i * 12) + 'q10 7 24 1', '#8a5427', 2); }, WL);
    for (i = 0; i < 6; i++) at(20, -42, A6[i][0], 1, 1, function () {
      var l = A6[i][1], b = A6[i][0] < -1.57 ? -1 : 1;
      S('M0 0C' + l * .3 + ' ' + -14 * b + ' ' + l * .8 + ' ' + -10 * b + ' ' + l + ' ' + 12 * b + 'L' + l * .8 + ' ' + 5 * b + 'L' + l * .74 + ' ' + 11 * b + 'L' + l * .58 + ' ' + 3 * b + 'L' + l * .5 + ' ' + 9 * b + 'L' + l * .36 + ' ' + 2 * b + 'L' + l * .26 + ' ' + 6 * b + 'Z', c(0, 0, i % 2 ? 6 : -1), 0, function () { K('M2 0C' + l * .3 + ' ' + -7 * b + ' ' + l * .7 + ' ' + -5 * b + ' ' + l * .94 + ' ' + 8 * b, c(-14, 6, 18), 2); }, null, 1.8);
    });
    var Q = [[13, -34], [26, -32], [19, -26], [7, -28]];
    for (i = 0; i < o.p; i++) { S(O(Q[i][0], Q[i][1], 6), '#8a5830', 2.4, null, WL, 1.7); F(O(Q[i][0] - 2, Q[i][1] - 2, 1.4), '#e8b888'); }
  } });
  def('starfish', { w: 50, h: 50, zone: 'ground', hue: [10, 40], sat: 85, lit: 58, pat: [0, 5], draw: function (o, c) {
    var i, a, d = '', q = [];
    for (i = 0; i < 5; i++) { a = -Math.PI / 2 + i * TAU / 5; q.push([Math.cos(a - .16) * 22, Math.sin(a - .16) * 22, Math.cos(a) * 26, Math.sin(a) * 26, Math.cos(a + .16) * 22, Math.sin(a + .16) * 22, Math.cos(a + TAU / 10) * 9, Math.sin(a + TAU / 10) * 9]); }
    d = 'M' + n1(q[4][6]) + ' ' + n1(q[4][7]); for (i = 0; i < 5; i++) d += 'L' + n1(q[i][0]) + ' ' + n1(q[i][1]) + 'Q' + n1(q[i][2]) + ' ' + n1(q[i][3]) + ' ' + n1(q[i][4]) + ' ' + n1(q[i][5]) + 'L' + n1(q[i][6]) + ' ' + n1(q[i][7]);
    S(d + 'Z', c(), 3.6);
    for (i = 0; i < 5; i++) { a = -Math.PI / 2 + i * TAU / 5; K('M' + n1(Math.cos(a) * 4) + ' ' + n1(Math.sin(a) * 4) + 'L' + n1(Math.cos(a) * 20) + ' ' + n1(Math.sin(a) * 20), c(-8, 0, -13), 1.5); }
    for (i = 0; i < o.p; i++) { a = -Math.PI / 2 + i * TAU / 5; F(O(Math.cos(a) * 12, Math.sin(a) * 12, 4), '#fff0cf'); }
  } });
  def('beachball', { w: 50, h: 50, zone: 'ground', hue: [0, 360], sat: 80, lit: 56, pat: [2, 4], draw: function (o, c) {
    var i, n = o.p * 2, a, b;
    S(O(0, 0, 22), '#fffaf0', 5, function () {
      for (i = 0; i < n; i += 2) { a = i * TAU / n; b = a + TAU / n; F('M-4 -5Q' + n1(Math.cos(a - .3) * 14) + ' ' + n1(Math.sin(a - .3) * 14) + ' ' + n1(Math.cos(a) * 32) + ' ' + n1(Math.sin(a) * 32) + 'L' + n1(Math.cos((a + b) / 2) * 44) + ' ' + n1(Math.sin((a + b) / 2) * 44) + 'L' + n1(Math.cos(b) * 32) + ' ' + n1(Math.sin(b) * 32) + 'Q' + n1(Math.cos(b - .3) * 14) + ' ' + n1(Math.sin(b - .3) * 14) + ' -4 -5Z', (i / 2) % 2 ? c(150, 0, 0) : c()); }
    });
    S(O(-4, -5, 3.6), '#ffffff', 0, null, null, 1.3); shine(-11, -12, 4.6, 2.6, -.7, .8);
  } });
  def('lighthouse', { w: 54, h: 138, zone: 'ground', hue: [0, 360], sat: 75, lit: 55, pat: [2, 5], draw: function (o, c) {
    var n = o.p, i, ya = -34, yb = 62, ht = (yb - ya) / (2 * n);
    halo(0, -52, 24, '#fff2a0');
    S('M-24 69C-24 60 -16 58 -8 60C0 56 14 57 24 69Z', '#8f97ab', 3, null, SL, 1.8);
    S('M-11 -34H11L18 64H-18Z', '#fffaf0', 0, function () { for (i = 0; i < n; i++) F('M-22 ' + n1(ya + (2 * i + .5) * ht) + 'Q0 ' + n1(ya + (2 * i + .5) * ht + 4) + ' 22 ' + n1(ya + (2 * i + .5) * ht) + 'v' + n1(ht) + 'Q0 ' + n1(ya + (2 * i + 1.5) * ht + 4) + ' -22 ' + n1(ya + (2 * i + 1.5) * ht) + 'Z', c()); G.globalCompositeOperation = 'multiply'; F('M5 -36H24V70H9Z', '#c3bcd6'); G.globalCompositeOperation = 'source-over'; });
    S('M-5 64V53C-5 46 5 46 5 53V64Z', '#9c5a30', 2, null, WL, 1.7);
    S(R(-8, -61, 16, 21, 2), '#ffe884', 0, function () { F('M-9 -62H-2V-38H-9Z', '#fffbe0'); K('M0 -62V-38', '#b98a2a', 1.5); }, SL, 1.8);
    S(R(-16, -42, 32, 8, 2.4), '#5a6582', 2.4, null, SL); S('M-12 -60C-8 -68 -4 -70 0 -75C4 -70 8 -68 12 -60Z', c(0, 0, -6), 3);
  } });
  def('sandcastle', { w: 78, h: 60, zone: 'ground', hue: [38, 44], sat: 60, lit: 68, vmax: 2, pat: [1, 3], draw: function (o, c) {
    var ts = o.v === 1 ? [[-24, 14], [24, 14]] : [[-26, 12], [0, 20], [26, 12]], i, x, y;
    K('M0 -18V-39', WL, 3); flagP(1, -40, 13, 9, '#ff5b5b');
    if (o.v !== 1) ts.reverse();
    ts.forEach(function (t) { x = t[0]; y = -t[1]; S('M' + (x - 10) + ' ' + (y - 6) + 'h5v4h3v-4h4v4h3v-4h5v36h-20z', c(0, 0, x ? 0 : 5), 3.2); });
    S('M-37 30C-36 14 -32 7 -22 6H22C32 7 36 14 37 30Z', c(0, 0, 2), 4, function () { K('M-26 13h5M-6 11h4M20 13h5M-30 24h4M24 24h6', c(-6, 0, -18), 1.8); });
    var X = [-14, 14, 0];
    for (i = 0; i < o.p; i++) S('M' + (X[i] - 4.5) + ' 27V19a4.5 5 0 0 1 9 0V27Z', c(-10, 0, -34), 0, null, null, 1.3);
  } });

  /* ===== dưới biển ===== */
  def('jelly', { w: 56, h: 80, zone: 'water', hue: [280, 340], sat: 70, lit: 70, vmax: 2, pat: [3, 6], mood: true, draw: function (o, c) {
    var i, n = o.p, x;
    for (i = 0; i < n; i++) { x = n1(-18 + i * (36 / (n - 1))); T('M' + x + ' 4C' + (x - 7) + ' 15 ' + (x + 7) + ' 25 ' + x + ' 37', c(0, 0, i % 2 ? 4 : -8), 3, null); }
    S('M-25 6C-28 -36 28 -36 25 6C21 13 16 12 12.5 7C8 13 3 13 0 7C-3 13 -8 13 -12.5 7C-16 12 -21 13 -25 6Z', c(), 5, function () { F('M-30 2C-14 6 14 6 30 2V16H-30Z', c(0, 0, -14)); });
    shine(-11, -16, 6, 3.4, -.6, .75);
    F(O(-7.5, -6, 2.8), INK); F(O(7.5, -6, 2.8), INK); F(O(-8.4, -7, .9), '#ffffff'); F(O(6.6, -7, .9), '#ffffff'); blush(-13, -1, 3.4); blush(13, -1, 3.4); mouth(o.m || 0, 0, -1, 13);
    if (o.v === 1) { F(O(8, -17, 3.4), c(0, 0, -19)); F(O(15, -10, 2.6), c(0, 0, -19)); F(O(0, -21, 2.4), c(0, 0, -19)); }
  } });
  def('seaweed', { w: 36, h: 106, zone: 'floor', hue: [110, 150], sat: 60, lit: 38, pat: [2, 4], draw: function (o, c) {
    var n = o.p, i, x, y, t, k;
    for (i = 0; i < n; i++) {
      x = (i - (n - 1) / 2) * 11; t = -48 + i * 8; y = (50 - t) / 6;
      T('M' + n1(x) + ' 50C' + n1(x - 12) + ' ' + n1(50 - y * 1.6) + ' ' + n1(x + 12) + ' ' + n1(50 - y * 3) + ' ' + n1(x) + ' ' + n1(50 - y * 4) + 'S' + n1(x - 5) + ' ' + n1(t + 6) + ' ' + n1(x + 1) + ' ' + t, c(0, 0, i % 2 ? 6 : -2), 6);
      K('M' + n1(x - 1) + ' 46C' + n1(x - 13) + ' ' + n1(50 - y * 1.6) + ' ' + n1(x + 11) + ' ' + n1(50 - y * 3) + ' ' + n1(x - 1) + ' ' + n1(50 - y * 4), c(-14, 6, i % 2 ? 20 : 13), 1.7);
    }
  } });
  def('coral', { w: 74, h: 86, zone: 'floor', hue: [320, 360], sat: 75, lit: 60, pat: [2, 5], draw: function (o, c) {
    var n = o.p, i, y, sd, D = ['M0 42C-2 20 2 4 0 -14'], j;
    for (i = 0; i < n; i++) { y = n1(26 - i * (62 / n)); sd = i % 2 ? 1 : -1; D.push('M0 ' + y + 'C' + sd * 14 + ' ' + (y - 2) + ' ' + sd * 21 + ' ' + (y - 10) + ' ' + sd * 23 + ' ' + (y - 25) + 'M' + sd * 17 + ' ' + (y - 9) + 'L' + sd * 30 + ' ' + (y - 14)); }
    for (j = 0; j < D.length; j++) K(D[j], LN, (j ? 8 : 11) + LW * 2);
    for (j = 0; j < D.length; j++) K(D[j], c(), j ? 8 : 11);
    for (j = 0; j < D.length; j++) at(-1.8 * FX, -1, 0, 1, 1, function () { K(D[j], c(6, 0, 16), 2); });
    F(O(0, -15, 2.4), c(0, 0, -16));
  } });
  def('bubbles', { w: 38, h: 58, zone: 'water', hue: [190, 200], sat: 80, lit: 80, low: true, pat: [2, 4], draw: function (o) {
    var Q = [[0, 18, 10], [8, -2, 8], [-4, -22, 6], [6, -34, 4.4]], i, q;
    for (i = 0; i < o.p; i++) { q = Q[i]; F(O(q[0], q[1], q[2] + 1.4), '#2f6f9f', .8); F(O(q[0], q[1], q[2]), '#dff6ff', .85); F('M' + (q[0] + q[2] * .85) + ' ' + q[1] + 'A' + q[2] * .85 + ' ' + q[2] * .85 + ' 0 0 1 ' + q[0] + ' ' + (q[1] + q[2] * .85) + 'Q' + (q[0] + q[2] * .5) + ' ' + (q[1] + q[2] * .5) + ' ' + (q[0] + q[2] * .85) + ' ' + q[1] + 'Z', '#ffffff', .9); F(E(q[0] - q[2] * .35, q[1] - q[2] * .4, q[2] * .32, q[2] * .22, -.6), '#ffffff'); }
  } });
  def('chest', { w: 74, h: 58, zone: 'floor', hue: [20, 30], sat: 55, lit: 40, vmax: 2, pat: [1, 3], draw: function (o, c) {
    var X = [-20, 20, 0], i;
    if (o.v === 1) {
      S('M-34 -6L-28 -27H28L34 -6Z', c(0, 0, -10), 3.4, function () { F('M-30 -9L-25 -22H25L30 -9Z', c(0, 0, -20)); });
      S('M-29 0C-26 -12 -18 -10 -14 -14C-6 -18 2 -13 8 -16C18 -17 24 -10 29 0Z', GOLD, 2.4, null, '#7a4206', 1.6); F(O(-13, -8, 3), '#fff3b0'); F(O(8, -10, 3), '#fff3b0'); F(O(18, -5, 2.4), '#ff5b70'); F(O(-3, -6, 2.4), '#58c8f0');
    } else S('M-33 -1V-7C-33 -28 33 -28 33 -7V-1Z', c(0, 0, 3), 4, function () { K('M-34 -8H34M-32 -15H32', c(0, 0, -10), 1.6); });
    S(R(-33, -1, 66, 29, 3), c(), 4, function () { K('M-34 9H34M-34 18H34', c(0, 0, -11), 1.6); });
    for (i = 0; i < o.p; i++) S(R(X[i] - 3.4, -1, 6.8, 29, 0), '#e0a93a', 1.8, null, '#5a3408', 1.3);
    S(R(-7, -3, 14, 14, 3.4), GOLD, 2.4, null, '#5a3408', 1.7); F(O(0, 3, 2.2), '#5a3408'); F('M-1 3H1L1.6 8H-1.6Z', '#5a3408');
  } });
  def('submarine', { w: 106, h: 58, zone: 'water', hue: [40, 52], sat: 92, lit: 56, asym: true, pat: [2, 5], draw: function (o, c) {
    var n = o.p, i;
    T('M6 -20V-29H15', '#8d97ad', 3.4, SL);
    S(E(-51, 5, 3, 10), '#8d97ad', 1.4, null, SL, 1.7); S(R(-52, 2, 8, 6, 1.5), '#5a6582', 0, null, SL, 1.6);
    S('M-44 0L-50 -12H-40L-28 -4Z', c(0, 0, -12), 1.6); S('M-9 -12L-5 -25H17L22 -12Z', c(0, 0, -5), 2.8);
    S('M-47 4C-42 -12 -20 -16 4 -16C34 -16 47 -6 47 4C47 16 30 24 2 24C-24 24 -42 18 -47 4Z', c(), 5, function () { F('M-52 13H52V28H-52Z', '#ff8a4a'); K('M-52 13H52', '#c9572a', 1.6); });
    for (i = 0; i < n; i++) { S(O(-26 + i * 13, 2, 4.7), '#8fe0ff', 0, null, null, 1.9); F(O(-27.4 + i * 13, .6, 1.5), '#ffffff'); }
  } });

  /* ===== vũ trụ ===== */
  def('planet', { w: 88, h: 88, zone: 'any', hue: [0, 360], sat: 65, lit: 55, vmax: 2, pat: [1, 4], draw: function (o, c) {
    var i, ring = o.v === 0, y, q = 'M-43 0A43 12 0 0 1 43 0L34 0A34 7 0 0 0 -34 0Z', q2 = 'M-43 0A43 12 0 0 0 43 0L34 0A34 7 0 0 1 -34 0Z';
    if (ring) at(0, 0, -.4, 1, 1, function () { S(q, c(40, -6, 10), 0, null, null, 1.8); });
    S(O(0, 0, 27.5), c(), 7, function () { for (i = 0; i < o.p; i++) { y = n1(-20 + i * (40 / o.p) + 6); F('M-32 ' + (y - 2) + 'Q-14 ' + (y - 6) + ' 0 ' + (y - 2) + 'T32 ' + (y - 3) + 'V' + (y + 3) + 'Q14 ' + (y + 7) + ' 0 ' + (y + 3.4) + 'T-32 ' + (y + 3) + 'Z', c(26, 4, 19)); } });
    shine(-13, -15, 5.4, 3, -.7, .7);
    if (ring) at(0, 0, -.4, 1, 1, function () { S(q2, c(40, -6, 18), 0, function () { K('M-38.5 0A38.5 9.6 0 0 0 38.5 0', c(40, 0, -4), 1.6); }, null, 1.8); });
    else { S(O(34, -26, 8), '#dfe4f2', 2.6, null, SL, 1.8); F(O(31.5, -27.5, 2), '#a9b2cb'); F(O(36, -23.6, 1.3), '#a9b2cb'); }
  } });
  def('rocket', { w: 50, h: 112, zone: 'any', hue: [0, 360], sat: 70, lit: 55, vmax: 2, pat: [1, 3], draw: function (o, c) {
    S('M-10 40C-14 52 -4 58 0 70C4 58 14 52 10 40Z', '#ff8a2e', 0, function () { F('M-5 38C-8 48 -2 52 0 60C2 52 8 48 5 38Z', '#fff0a0'); }, '#8a2a0a', 1.8);
    S('M-14 14C-26 20 -30 32 -29 44L-14 36Z', c(150, 0, -4), 3); S('M14 14C26 20 30 32 29 44L14 36Z', c(150, 0, -4), 3);
    S('M0 -56C18 -42 21 -8 13 36H-13C-21 -8 -18 -42 0 -56Z', '#f6f8fd', 0, function () { F('M4 -60C30 -40 24 10 14 40H6C14 0 14 -34 4 -60Z', '#c5cde2'); if (o.v === 1) F('M-24 21H24V28H-24Z', c()); });
    S('M0 -56C9 -49 14 -38 16 -27Q0 -21 -16 -27C-14 -38 -9 -49 0 -56Z', c(), 3.6);
    S(R(-9, 35, 18, 7, 2), '#5a6582', 2, null, SL, 1.8);
    for (var i = 0; i < o.p; i++) { S(O(0, -14 + i * 14, 5.6), '#58c0f5', 0, null, null, 2); F(E(-1.8, -16 + i * 14, 2, 1.4, -.6), '#ffffff'); }
  } });
  def('crescent', { w: 62, h: 62, zone: 'any', hue: [42, 52], sat: 90, lit: 70, asym: true, pat: [0, 3], line: '#7a4c0c', draw: function (o, c) {
    halo(0, 0, 32, c(0, 0, 10));
    S('M12 -23A26 26 0 1 0 24 11A21 21 0 0 1 12 -23Z', c(), 4.4);
    var Q = [[-17, 0, 4.4], [-9, 15, 3.8], [-13, -14, 3.6]];
    for (var i = 0; i < o.p; i++) { F(O(Q[i][0], Q[i][1], Q[i][2]), c(-8, 0, -20)); F(O(Q[i][0] + .8, Q[i][1] + .9, Q[i][2] * .66), c(-6, 0, -10)); }
  } });
  def('ufo', { w: 100, h: 60, zone: 'any', hue: [190, 330], sat: 20, lit: 78, vmax: 2, low: true, pat: [3, 6], draw: function (o, c) {
    var n = o.p, i;
    S('M-19 0C-20 -30 20 -30 19 0Z', '#8fe6ff', 0, function () { if (o.v === 1) { F(E(0, -8, 8, 9), '#2f7a3a'); F(E(0, -8, 6.6, 7.6), '#8be86a'); F(E(-2.8, -9, 1.7, 2.6), INK); F(E(2.8, -9, 1.7, 2.6), INK); } F('M-15 -6C-15 -17 -8 -21 -3 -21C-9 -17 -11 -11 -11 -5Z', '#ffffff', .8); }, null, 2);
    S('M-47 6C-40 -6 -20 -7 0 -7S40 -6 47 6C42 18 22 21 0 21S-42 18 -47 6Z', c(), 0, function () { F('M-50 8C-30 16 30 16 50 8V26H-50Z', c(0, 6, -20)); F('M-36 -2C-22 -6 0 -6 6 -5C-10 -3 -24 0 -36 4Z', '#ffffff', .8); });
    for (i = 0; i < n; i++) S(O(-32 + i * (64 / (n - 1)), 6 + (Math.abs(i - (n - 1) / 2) < (n - 1) / 2 - .1 ? 3 : 0), 3.7), i % 2 ? GOLD : '#ff5b70', 0, null, null, 1.4);
  } });
  def('satellite', { w: 100, h: 66, zone: 'any', hue: [40, 52], sat: 15, lit: 76, vmax: 2, low: true, pat: [2, 4], line: '#1c2140', draw: function (o, c) {
    var i, n = o.p, s;
    K('M-20 0H20', LN, 6); K('M-20 0H20', ST, 2);
    for (s = -1; s <= 1; s += 2) at(s * 30, 0, 0, 1, 1, function () { S(R(-15, -11, 30, 22, 1.5), '#3f74dc', 0, function () { F(Y([-15, 11, -15, 2, 6, -11, 15, -11]), '#6fa2f5'); for (i = 1; i < n; i++) K('M' + n1(-15 + i * 30 / n) + ' -12V12', '#cfe2ff', 1.8); K('M-16 0H16', '#cfe2ff', 1.2); }); });
    if (o.v === 0) { S('M-16 -33C-15 -17 15 -17 16 -33Z', '#c3ccdf', 2, null, null, 1.8); S(E(0, -33, 16, 4.2), '#f4f7fd', 0, null, null, 1.7); T('M0 -33V-36', ST, 1.4); S(O(0, -37, 3), '#ff5b70', 0, null, null, 1.4); }
    else { T('M0 -14V-34', ST, 2); S(O(0, -35, 3.8), '#ff5b70', 0, null, null, 1.5); T('M-8 14V25M8 14V25', ST, 2); }
    S(R(-14, -14, 28, 28, 4), c(), 4); S(R(-8, -8, 16, 16, 2.5), c(0, 4, -22), 0, null, null, 1.4); K('M-4 -3H4M-4 1H4M-4 5H1', '#fff3c8', 1.7);
  } });
  def('astronaut', { w: 56, h: 76, zone: 'any', hue: [10, 30], sat: 85, lit: 55, vmax: 2, asym: true, pat: [1, 3], line: '#27304f', draw: function (o, c) {
    var B = '#f4f7fd';
    S(R(-26, -8, 14, 30, 4.5), '#aeb8d0', 3);
    S('M-15 28H-1V46C-1 53 -15 53 -16 47Z', B, 3); S('M0 28H13L15 47C14 53 1 53 0 46Z', B, 3); K('M-15 43H-1M1 43H14', c(), 3);
    T('M-14 4L-22 19', B, 8.4); if (o.v === 1) T('M11 3L24 -18', B, 8.4); else T('M11 4L20 21', B, 8.4);
    F(O(-22.6, 20, 4.4), c()); if (o.v === 1) F(O(24.6, -19, 4.4), c()); else F(O(20.6, 22, 4.4), c());
    S(R(-17, -7, 31, 39, 9), B, 5); S(R(-11, 6, 18, 14, 3), '#cdd6ea', 0, null, null, 1.4);
    for (var i = 0; i < o.p; i++) F(O(-7 + i * 5.6, 13, 2.7), i % 2 ? '#2fbf6a' : c());
    S(O(-2, -22, 19.5), B, 4.6); S('M-13 -23C-13 -34 15 -34 15 -23C15 -12 -13 -12 -13 -23Z', '#2b3c74', 0, function () { F('M-14 -14C-4 -20 10 -22 18 -30V-8H-14Z', '#4465b0'); }, null, 1.8); F(E(-6, -27, 4, 2.2, -.4), '#ffffff', .95); F(O(11, -20, 1.4), '#ffffff', .9);
  } });
  def('alien', { w: 52, h: 68, zone: 'any', hue: [90, 150], sat: 65, lit: 55, pat: [1, 3], mood: true, draw: function (o, c) {
    var n = o.p, i, x;
    T('M-8 -25Q-9 -31 -14 -34M8 -25Q9 -31 14 -34', c(0, 0, -8), 2.4); S(O(-14, -36, 3.8), '#ff6bd0', 0, null, '#6a1450', 1.4); S(O(14, -36, 3.8), '#ff6bd0', 0, null, '#6a1450', 1.4);
    T('M-13 13L-21 22M13 13L21 22', c(0, 0, -4), 4.6);
    S('M-13 24L-14 34H-3V26Z', c(0, 0, -8), 0); S('M13 24L14 34H3V26Z', c(0, 0, -8), 0);
    S('M0 6C13 6 16 16 14 27C8 31 -8 31 -14 27C-16 16 -13 6 0 6Z', c(0, 0, -4), 3.4, function () { F(E(0, 21, 7, 8), c(-14, 4, 18)); });
    S('M0 -31C16 -31 24 -18 22 -5C20 8 9 14 0 14S-20 8 -22 -5C-24 -18 -16 -31 0 -31Z', c(), 5);
    for (i = 0; i < n; i++) { x = (i - (n - 1) / 2) * 13; S(O(x, -9, 5.8), '#ffffff', 0, null, null, 1.6); F(O(x, -8.6, 3.1), INK); F(O(x - 1, -10, 1.1), '#ffffff'); }
    mouth(o.m || 0, 0, 3.4, 13, '#173a22');
    if (o.m === 2) K('M-11 -16.5L-5 -18.5M11 -16.5L5 -18.5', '#173a22', 2);
    shine(-12, -21, 4, 2, -.7, .6);
  } });

  /* ===== thành phố ===== */
  def('building', { w: 76, h: 160, zone: 'ground', hue: [0, 360], sat: 35, lit: 58, vmax: 2, pat: [5, 8], draw: function (o, c, r) {
    var rows = o.p, i, j, rh = 112 / rows, lit = [], y, h;
    for (i = 0; i < 24; i++) lit.push(r() > .45);
    if (o.v === 0) { T('M0 -62V-80', ST, 1.8); S(O(0, -82, 3.2), '#ff5b5b', 0, null, null, 1.4); S(R(-22, -68, 14, 8, 1), c(0, -10, -14), 2, null, null, 1.7); }
    else { K('M-9 -62V-66M9 -62V-66', LN, 3); S(R(-13, -78, 26, 13, 1.5), WD, 3, function () { K('M-5 -80V-60M4 -80V-60', WL, 1.2); }, WL, 1.8); S('M-16 -77L0 -88L16 -77Z', '#8a4a30', 0, null, WL, 1.8); }
    S(R(-34, -60, 68, 140, 2), c(), 0, function () { F('M19 -62H36V82H19Z', c(0, 0, -11)); F('M-36 -62H36V-56H-36Z', c(0, 0, 12)); });
    for (j = 0; j < rows; j++) for (i = 0; i < 3; i++) { y = n1(-51 + j * rh); h = n1(Math.min(12.5, rh - 4.6)); S(R(-26 + i * 19.6, y, 12.8, h, 1.2), lit[j * 3 + i] ? '#ffe07a' : '#3c5580', 0, function () { F(R(-26 + i * 19.6, y, 4.6, h, 0), lit[j * 3 + i] ? '#fff6c8' : '#6d8fc0'); }, null, 1.2); }
    S(R(-9, 62, 18, 18, 1.5), '#3c5580', 0, function () { K('M0 60V82', LN, 1.6); }, null, 1.6); S('M-14 58H14L11 63H-11Z', c(180, 14, -8), 0, null, null, 1.4);
  } });
  function wheel(x, y, r) { S(O(x, y, r), '#343a52', r * .28, null, '#14162a', 1.8); F(O(x, y, r * .52), '#dfe5f2'); F(O(x, y, r * .2), '#5a6582'); }
  def('car', { w: 104, h: 50, zone: 'ground', hue: [0, 360], sat: 75, lit: 52, vmax: 2, asym: true, pat: [1, 3], draw: function (o, c) {
    if (o.v === 1) S(R(-10, -29, 20, 9, 2.5), GOLD, 2, function () { F('M-6 -26H-2V-22H-6ZM2 -26H6V-22H2Z', '#3a2a10'); }, null, 1.7);
    S('M-28 1C-25 -14 -20 -21 -12 -21H14C22 -21 28 -10 33 1Z', c(0, 0, 4), 0);
    S('M-47 19C-49 8 -46 0 -36 -2C-16 -5 14 -5 30 -3C42 -1 48 5 48 19Z', c(), 0, function () { F('M-52 10H52V24H-52Z', c(0, 0, -13)); F('M-42 0C-20 -3 10 -3 34 0L30 2.6C10 0 -20 0 -40 3Z', c(0, 0, 18)); if (o.v === 1) F('M-52 7H52V10.6H-52Z', '#ffffff'); });
    var n = o.p, i, x0 = -21, x1 = 25, w = (x1 - x0) / n, a, b;
    for (i = 0; i < n; i++) { a = x0 + i * w + 1.4; b = x0 + (i + 1) * w - 1.4; S(Y([a, -4, i === 0 ? a + 7 : a, -17, i === n - 1 ? b - 8 : b, -17, b, -4]), GLASS, 0, function () { F(Y([a, -4, a, -17, (a + b) / 2, -17, (a + b) / 2 - 6, -4]), '#e6f8ff'); }, null, 1.6); }
    F(R(-4, 4, 7, 2, 1), LN); S(E(45, 5, 2.6, 3.6), '#fff0a0', 0, null, null, 1.4); S(R(-49, 3, 4.6, 6, 1.6), '#ff5b5b', 0, null, null, 1.4);
    wheel(-27, 18, 9); wheel(28, 18, 9);
  } });
  def('traffic', { w: 34, h: 100, zone: 'ground', hue: [0, 0], sat: 0, lit: 30, vmax: 3, line: '#14162a', draw: function (o) {
    S('M-3 8H3V52H-3Z', '#5a6582', 1.8); S('M-11 57C-11 51 -5 50 -4 47H4C5 50 11 51 11 57Z', '#5a6582', 2.4);
    S(R(-13, -49, 26, 59, 8), '#3c4560', 4);
    var cs = ['#ff4747', '#ffc933', '#35d876'], i, y;
    for (i = 0; i < 3; i++) { y = -37 + i * 18; F(O(0, y, 7.6), '#14162a'); F(O(0, y, 6.2), i === o.v ? cs[i] : dk(cs[i], 42)); if (i === o.v) { F(O(0, y, 10.5), cs[i], .28); F(E(-2, y - 2, 2, 1.4, -.6), '#ffffff', .9); } }
  } });

  /* ===== xứ tuyết ===== */
  def('snowman', { w: 66, h: 100, zone: 'ground', hue: [0, 360], sat: 75, lit: 52, vmax: 2, pat: [2, 4], mood: true, draw: function (o, c) {
    var B = '#3f5a8c', i, Yy = [-5, 4, 19, 30];
    T('M-15 -6L-33 -18M-26 -13L-27 -21M15 -6L33 -14M26 -11L28 -19', '#9c6238', 2.4, WL);
    S(O(0, 28, 23.5), '#ffffff', 6, null, B); S(O(0, -3, 17.5), '#ffffff', 4.6, null, B); S(O(0, -31, 13.5), '#ffffff', 3.4, null, B);
    for (i = 0; i < o.p; i++) { F(O(0, Yy[i], 3.6), '#2b3044'); F(O(-1.1, Yy[i] - 1.1, 1), '#ffffff', .8); }
    F(O(-5, -35, 2.2), INK); F(O(5, -35, 2.2), INK); F(O(-5.6, -35.8, .7), '#ffffff'); F(O(4.4, -35.8, .7), '#ffffff'); mouth(o.m || 0, 0, -26, 12);
    S('M0 -33.5L15 -30L0 -28.6Z', '#ff8a2e', 0, null, '#7a2f08', 1.4);
    S('M-15 -21Q0 -14 15 -21L15 -15Q0 -8 -15 -15Z', c(), 2, null, null, 1.7); S('M6 -14L15 -15L16 1H8Z', c(0, 0, -6), 1.8, function () { K('M5 -3H18', c(0, 0, 22), 2.4); }, null, 1.7);
    if (o.v === 0) { S(R(-9.5, -63, 19, 21, 2), '#3c4560', 3, function () { F('M-12 -51H12V-46H-12Z', c()); }, '#14162a', 1.8); S(R(-16, -46, 32, 5.6, 2.6), '#3c4560', 1.8, null, '#14162a', 1.8); }
    else { S('M-13 -42C-13 -60 13 -60 13 -42Z', c(150, 0, 0), 3.4, function () { K('M-6 -58V-40M0 -58V-40M6 -58V-40', c(150, 0, -12), 1.4); }); S(R(-15, -45, 30, 6, 3), '#fff8ea', 1.6, null, null, 1.7); S(O(0, -57, 4), '#fff8ea', 1.4, null, null, 1.5); }
  } });
  def('igloo', { w: 106, h: 74, zone: 'ground', hue: [200, 210], sat: 50, lit: 92, vmax: 2, low: true, pat: [2, 4], line: '#35568c', draw: function (o, c) {
    var i, j, q, a;
    if (o.v === 1) { T('M0 -25V-41', '#c98a48', 2, WL); flagP(1, -44, 15, 10, '#ff5b5b'); }
    S('M-45 22C-45 -44 45 -44 45 22Z', c(), 7, function () {
      for (i = 0; i < o.p; i++) { q = 44 * (i + 1) / (o.p + 1); K('M' + n1(-q) + ' 24A' + n1(q) + ' ' + n1(q * 1.06) + ' 0 0 1 ' + n1(q) + ' 24', '#7fa3d0', 2.2); }
      for (j = -3; j <= 3; j++) { a = j * .42; K('M' + n1(Math.sin(a) * 16) + ' ' + n1(20 - Math.cos(a) * 16) + 'L' + n1(Math.sin(a) * 50) + ' ' + n1(20 - Math.cos(a) * 50), '#9dbade', 1.6); }
      F(E(-22, -14, 9, 4, -.8), '#ffffff');
    });
    S('M-18 24V12C-18 -8 18 -8 18 12V24Z', c(0, 0, -6), 3); S('M-11 24V13C-11 1 11 1 11 13V24Z', '#2b4470', 0, function () { F('M0 0H14V26H4Z', '#1c2f55'); }, null, 1.7);
  } });
  def('snowflake', { w: 52, h: 52, zone: 'sky', hue: [195, 215], sat: 85, lit: 56, pat: [1, 3], draw: function (o, c) {
    var i, k, d = 'M0 0V-22', y;
    for (k = 0; k < o.p; k++) { y = -7 - k * 6; d += 'M0 ' + y + 'L-6 ' + (y - 6) + 'M0 ' + y + 'L6 ' + (y - 6); }
    for (i = 0; i < 6; i++) at(0, 0, i * Math.PI / 3, 1, 1, function () { K(d, c(10, -30, -34), 4.6); });
    for (i = 0; i < 6; i++) at(0, 0, i * Math.PI / 3, 1, 1, function () { K(d, c(0, 0, 14), 2.1); });
    F(starP(6, 6, 4.4), '#ffffff');
  } });
  function bow(x, y, s, c, l) { at(x, y, 0, s, s, function () { S('M0 0C-4 -9 -16 -12 -16 -4C-16 3 -6 3 0 0Z', c, 1.8, null, l, 1.7); S('M0 0C4 -9 16 -12 16 -4C16 3 6 3 0 0Z', c, 1.8, null, l, 1.7); S(O(0, -1, 3.6), lt(c, 8), 0, null, l, 1.5); }); }
  def('gift', { w: 52, h: 52, zone: 'ground', hue: [0, 360], sat: 75, lit: 55, vmax: 2, pat: [2, 5], draw: function (o, c) {
    var i, Q = [[-13, -4], [13, -4], [-13, 14], [13, 14], [-14, 5]];
    S(R(-21.5, -13, 43, 36, 2.5), c(), 4.4, function () {
      F('M-24 -14H24V-8H-24Z', c(0, 0, -18));
      if (o.v === 0) for (i = 0; i < o.p; i++) F(O(Q[i][0], Q[i][1], 3.9), '#fff8ea'); else bands(o.p, -22, 22, -14, 24, 4.2, c(0, 0, 22), true);
    });
    S(R(-4.2, -13, 8.4, 36, 0), GOLD, 2, null, '#7a4206', 1.4); S(R(-24, -22, 48, 11, 2.5), c(0, 0, 3), 2.6); S(R(-4.8, -22, 9.6, 11, 0), GOLD, 1.6, null, '#7a4206', 1.4);
    bow(0, -22, .8, GOLD, '#7a4206');
  } });
  def('cabin', { w: 114, h: 104, zone: 'ground', hue: [20, 32], sat: 55, lit: 42, vmax: 2, asym: true, pat: [3, 6], line: WL, draw: function (o, c) {
    var i, y;
    for (i = 0; i < 3; i++) F(O(28 + i * 6, -52 - i * 9, 5 + i * 1.8), '#ffffff', .75 - i * .16);
    S(R(21, -41, 14, 32, 1), '#b8604a', 3.6, function () { K('M20 -30H36M20 -22H36M28 -30V-22', '#7a3428', 1.4); }, '#4a1a18'); S('M18 -40C17 -47 22 -47 27 -46C33 -48 39 -46 38 -40Z', '#ffffff', 1.6, null, '#5a7aa8', 1.7);
    S(R(-40, -2, 80, 52, 2), c(4, 0, 6), 0, function () { F('M14 -4H42V54H14Z', c(0, 0, -6)); for (i = 1; i <= o.p; i++) { y = n1(i * 50 / (o.p + 1)); K('M-42 ' + y + 'H42', c(-4, 0, -22), 2.4); K('M-42 ' + n1(y + 2.2) + 'H42', c(6, 0, 14), 1.4); } F('M-42 -4H42V5H-42Z', c(-4, 0, -22), .7); });
    [-40, 40].forEach(function (x) { for (i = 0; i < 4; i++) S(O(x, 8 + i * 11.6, 4), '#e2ae74', 0, null, null, 1.4); });
    S('M0 -45L56 3L50 10L0 -31L-50 10L-56 3Z', '#ffffff', 0, null, '#5a7aa8', 2); F('M0 -36L51 7L50 10L0 -31L-50 10L-51 7Z', '#b9cbe8');
    S('M0 -29L30 -3H-30Z', c(4, 0, 0), 0, function () { K('M-30 -10H30M-30 -18H30', c(0, 0, -16), 1.6); }, null, 1.6);
    S('M-9 50V24H9V50Z', '#6e3d20', 3, function () { K('M-3 22V52M3 22V52', WL, 1.2); }, null, 1.8); F(O(5, 38, 1.8), GOLD);
    if (o.v === 0) { S(R(-34, 13, 18, 16, 1.5), '#ffd65c', 0, function () { F(Y([-34, 29, -34, 20, -22, 13, -16, 13]), '#fff3b0'); K('M-25 12V30M-35 21H-15', WL, 1.7); }, null, 1.8); }
    else S(R(-33, 14, 15, 14, 1.5), '#8fbdf5', 0, function () { F(Y([-33, 28, -33, 20, -23, 14, -18, 14]), '#cfe4ff'); K('M-25.5 13V29M-34 21H-17', WL, 1.7); }, null, 1.8);
  } });

  /* ===== sa mạc ===== */
  def('cactus', { w: 58, h: 108, zone: 'ground', hue: [130, 150], sat: 45, lit: 40, vmax: 3, asym: true, pat: [1, 3], draw: function (o, c) {
    var i, x;
    if (o.v === 0 || o.v === 1) { T('M-8 12H-15Q-22 12 -22 5V-10', c(0, 0, -2), 10); K('M-24 5V-9', c(-12, 4, 16), 2); }
    if (o.v === 0 || o.v === 2) { T('M8 24H15Q22 24 22 17V2', c(0, 0, -4), 10); K('M20 17V3', c(-12, 4, 14), 2); }
    S(R(-11.5, -50, 23, 104, 11.5), c(0, 0, 2), 5.4, function () { for (i = 0; i < o.p; i++) { x = n1((i - (o.p - 1) / 2) * 6.4); K('M' + x + ' -40V50', c(-14, 6, 19), 2.2); } });
    K('M-8 -26l-3 -2M-8 -8l-3 -2M9 -20l3 -2M9 0l3 -2M-8 34l-3 -2M9 38l3 -2M-5 -34l0 -3M4 14l3 -1', '#fff8d8', 1.4);
    if (o.v === 1) { for (i = 0; i < 5; i++) at(0, -51, i * TAU / 5, 1, 1, function () { S(E(0, -5, 3.4, 4.6), '#ff78a8', 0, null, '#7a1a44', 1.2); }); F(O(0, -51, 2.8), GOLD); }
  } });
  def('pyramid', { w: 118, h: 86, zone: 'ground', hue: [36, 42], sat: 70, lit: 62, vmax: 2, pat: [2, 5], draw: function (o, c) {
    S('M0 -41L55 40H-55Z', c(), 0, function () {
      F('M0 -44L60 42H14Z', c(-6, -4, -17));
      for (var i = 1; i <= o.p; i++) { var y = n1(40 - i * 80 / (o.p + 1)); K('M-60 ' + y + 'H' + n1(14 * (y + 40) / 80), c(-6, 0, -20), 2); K('M' + n1(14 * (y + 40) / 80) + ' ' + y + 'H60', c(-10, 0, -34), 2); }
      K('M-34 32h8M-22 14h7M-14 -4h6M-40 38h6', c(-4, 0, -12), 1.7); K('M0 -40L-52 38', c(6, 6, 18), 2.4);
    });
    if (o.v === 1) S('M-15 40V26L-8 20L-1 26V40Z', '#4a2c18', 0, function () { F('M-6 18H2V42H-6Z', '#2e180c'); }, null, 1.8);
  } });
  def('tent', { w: 106, h: 74, zone: 'ground', hue: [0, 360], sat: 60, lit: 55, vmax: 2, asym: true, pat: [0, 4], draw: function (o, c) {
    if (o.v === 0) { K('M-4 -31V-43', LN, 3.4); flagP(-3, -45, 16, 10, GOLD); }
    K('M-40 18L-52 31M42 20L52 31', LN, 1.6);
    S('M-4 -33C6 -10 26 14 50 30H-48C-28 14 -12 -8 -4 -33Z', c(), 0, function () { F('M-4 -38C2 -10 14 14 24 32H54V-38Z', c(0, 0, -11)); bands(o.p, -50, 50, -34, 32, 5.4, c(150, 4, 16), true, 0); F('M-60 26H60V34H-60Z', c(0, 0, -20)); });
    S('M-4 -4C-2 10 4 22 10 30H-18C-12 22 -6 10 -4 -4Z', '#3a2030', 0, null, null, 1.7); S('M-4 -4C-8 10 -14 22 -22 30H-14C-9 22 -6 12 -4 -4Z', c(0, 0, 14), 0, null, null, 1.4);
  } });

  /* ===== lâu đài ===== */
  function merlon(x, y, w, n, c) { var i, s = w / (n * 2 - 1), d = 'M' + n1(x) + ' ' + (y + 11); for (i = 0; i < n; i++) d += 'V' + y + 'h' + n1(s) + 'V' + (y + 5) + (i < n - 1 ? 'h' + n1(s) : ''); S(d + 'V' + (y + 11) + 'Z', c, 0); }
  function slit(x, y, w, h) { S('M' + x + ' ' + (y + h) + 'V' + (y + w / 2) + 'a' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + w + ' 0V' + (y + h) + 'Z', '#33406a', 0, null, null, 1.3); }
  def('castle', { w: 154, h: 150, zone: 'ground', hue: [215, 225], sat: 14, lit: 78, vmax: 2, low: true, pat: [2, 4], line: '#2a2f52', draw: function (o, c) {
    var i, s;
    K('M-54 -48V-66M54 -48V-66', WL, 2.6); flagP(-53, -67, 14, 10, '#ff5b5b'); if (o.v === 0) flagP(55, -67, 14, 10, '#ff5b5b');
    for (s = -1; s <= 1; s += 2) at(s * 54, 0, 0, 1, 1, function () {
      S('M0 -54L18 -14H-18Z', c(0, 46, -22), 0, function () { F('M0 -56L20 -12H5Z', c(4, 46, -32)); });
      S(R(-15, -8, 30, 80, 0), c(0, 0, -3), 0, function () { F('M5 -10H17V74H5Z', c(4, 4, -15)); K('M-15 24h7M-4 40h8M-14 54h7M-2 22h6', c(0, 4, -16), 1.8); }); merlon(-17.5, -16, 35, 4, c(0, 0, 2)); slit(-4, 8, 8, 13);
    });
    S(R(-38, -34, 76, 106, 0), c(), 0, function () { F('M24 -36H40V74H24Z', c(4, 4, -12)); F('M-40 -36H40V-26H-40Z', c(4, 4, -14)); K('M-34 14h8M-30 24h8M24 10h8M-32 48h8M22 34h9M26 54h8M-12 8h8', c(0, 4, -14), 1.8); });
    merlon(-41, -45, 82, 7, c(0, 0, 5));
    S('M-15 72V40C-15 18 15 18 15 40V72Z', '#8a5230', 0, function () { K('M-7.5 20V74M0 18V74M7.5 20V74', WL, 1.8); K('M-16 44H16M-16 58H16', '#33406a', 3); }, null, 2.6);
    for (i = 0; i < o.p; i++) slit(-30 + i * 52 / (o.p - 1), -20, 8, 14);
  } });
  def('tower', { w: 64, h: 150, zone: 'ground', hue: [215, 225], sat: 14, lit: 76, low: true, pat: [1, 4], line: '#2a2f52', draw: function (o, c) {
    K('M0 -80V-100', WL, 2.6); flagP(1, -101, 15, 11, '#ff5b5b');
    S('M0 -86C6 -66 16 -52 25 -39H-25C-16 -52 -6 -66 0 -86Z', c(0, 50, -20), 0, function () { F('M0 -90L30 -36H7Z', c(4, 50, -31)); K('M-20 -46q5 4 10 0t10 0t10 0t10 0M-14 -58q4.6 4 9.3 0t9.3 0t9.3 0', c(4, 50, -38), 1.6); });
    S('M-16 -30H16L18 68H-18Z', c(), 0, function () { F('M6 -32H20V70H6Z', c(4, 4, -13)); K('M-15 -8h6M-16 18h7M-15 36h6M8 6h6M7 44h7M-16 56h6', c(0, 4, -15), 1.8); });
    merlon(-20, -40, 40, 5, c(0, 0, 3));
    for (var i = 0; i < o.p; i++) slit(-4.5, -25 + i * 18.5, 9, 13);
    S('M-7 68V57C-7 47 7 47 7 57V68Z', '#8a5230', 2, null, WL, 1.8);
  } });
  def('flag', { w: 40, h: 70, zone: 'ground', hue: [0, 360], sat: 75, lit: 52, vmax: 2, asym: true, pat: [1, 3], draw: function (o, c) {
    S(R(-2.2, -32, 4.4, 67, 2), WD, 1.6, null, WL, 1.8);
    S('M2 -29C12 -34 20 -24 34 -29L28 -17L34 -5C20 0 12 -10 2 -5Z', c(), 3, function () { bands(o.p, 0, 36, -29, -5, 3.4, '#fff8ea', false, 0); });
    if (o.v === 1) at(13, -17, 0, 1, 1, function () { S(starP(5, 6, 2.7), GOLD, 0, null, '#7a4206', 1.1); });
    S(O(0, -34, 3.8), GOLD, 1.4, null, '#7a4206', 1.6);
  } });
  def('crown', { w: 56, h: 44, zone: 'any', hue: [42, 50], sat: 92, lit: 55, pat: [3, 5], line: '#7a3f06', draw: function (o, c) {
    var n = o.p, i, d = 'M-24 14L-26 -16', x, w = 52 / n;
    for (i = 0; i < n; i++) { x = -26 + i * w; d += 'L' + n1(x + w / 2) + ' -1L' + n1(x + w) + ' -16'; }
    S(d + 'L24 14Z', c(), 3.6, function () { F('M-28 4H28V9H-28Z', c(-6, 0, -9)); });
    S('M-25 9Q0 15 25 9V16Q0 22 -25 16Z', c(-6, 0, -4), 2, null, null, 1.8);
    for (i = 0; i <= n; i++) S(O(-26 + i * w, -18, 3.3), ['#ff4f5e', '#4aa8f5', '#4fce7a'][i % 3], 1.2, null, null, 1.3);
    F(E(0, 15.4, 3.4, 2.6), '#ff4f5e'); F(E(-13, 14.4, 2.6, 2), '#4aa8f5'); F(E(13, 14.4, 2.6, 2), '#4aa8f5');
  } });

  /* ===== tiệc ngọt ===== */
  function cherry(x, y, r) { K('M' + x + ' ' + (y - r) + 'q1 -5 5 -7', '#2f6b34', 1.8); S(O(x, y, r), '#e8344a', r * .36, null, '#5a0f1c', 1.6); F(O(x - r * .35, y - r * .35, r * .28), '#ffffff', .9); }
  def('cupcake', { w: 52, h: 64, zone: 'any', hue: [0, 360], sat: 80, lit: 70, vmax: 2, pat: [2, 4], draw: function (o, c) {
    var n = o.p, i, t, y, w, top = -24;
    S('M-19 0H19L13 28H-13Z', '#f0b56a', 0, function () { F('M-13 0L-9 30H-5L-7 0ZM-1 0V30H4L5 0ZM12 0L9 30H14L20 0Z', '#cf8a45'); }, WL, 1.9);
    for (i = 0; i < n; i++) { t = i / (n - 1); y = n1(-3 - i * (21 / (n - 1))); w = n1(23 - t * 12); S('M' + -w + ' ' + y + 'C' + (-w - 4) + ' ' + (y - 11) + ' ' + (w + 4) + ' ' + (y - 13) + ' ' + w + ' ' + (y - 1) + 'C' + n1(w * .7) + ' ' + (y + 8) + ' ' + n1(-w * .7) + ' ' + (y + 8) + ' ' + -w + ' ' + y + 'Z', c(0, 0, i % 2 ? 5 : 0), 3.2); top = y - 9; }
    if (o.v === 0) cherry(0, top - 3, 5); else S('M-3 ' + (top + 2) + 'Q0 ' + (top - 8) + ' 4 ' + (top - 6) + 'Q2 ' + (top - 2) + ' 3 ' + (top + 2) + 'Z', c(0, 0, 5), 0, null, null, 1.5);
  } });
  def('icecream', { w: 46, h: 106, zone: 'any', hue: [0, 360], sat: 75, lit: 72, pat: [1, 3], draw: function (o, c) {
    var n = o.p, i, y;
    G.translate(0, 13);
    S('M-14.5 2H14.500L1.5 40Q0 42 -1.5 40Z', '#f0b56a', 3, function () { K('M-16 4L6 40M-6 0L12 30M4 0L16 16M16 4L-6 40M6 0L-12 30M-4 0L-16 16', '#c07a38', 1.5); }, WL, 1.9);
    for (i = 0; i < n; i++) { y = -5 - i * 20; S('M-17 ' + (y + 4) + 'C-19 ' + (y - 21) + ' 19 ' + (y - 21) + ' 17 ' + (y + 4) + 'C18 ' + (y + 12) + ' 11 ' + (y + 12) + ' 9 ' + (y + 7) + 'C6 ' + (y + 13) + ' 0 ' + (y + 13) + ' -2 ' + (y + 7) + 'C-5 ' + (y + 12) + ' -10 ' + (y + 12) + ' -11 ' + (y + 7) + 'C-14 ' + (y + 11) + ' -18 ' + (y + 9) + ' -17 ' + (y + 4) + 'Z', c(i * 55), 4); shine(-8, y - 8, 4, 2.4, -.7, .7); }
    cherry(0, -5 - (n - 1) * 20 - 17, 4.6);
  } });
  def('lollipop', { w: 52, h: 88, zone: 'any', hue: [0, 360], sat: 85, lit: 62, vmax: 2, pat: [1, 3], draw: function (o, c) {
    var i, a, n = o.p * 2;
    S(R(-2.4, 2, 4.8, 41, 2.2), '#ffffff', 1.8, null, '#5a5f80', 1.7);
    S(O(0, -20, 23.5), c(), 5, function () {
      if (o.v === 0) for (i = 0; i < o.p; i++) K(O(0, -20, 18.5 - i * 6.4), c(150, 0, 18), 3.4);
      else for (i = 0; i < n; i += 2) { a = i * TAU / n; F('M0 -20Q' + n1(Math.cos(a - .5) * 14) + ' ' + n1(-20 + Math.sin(a - .5) * 14) + ' ' + n1(Math.cos(a) * 26) + ' ' + n1(-20 + Math.sin(a) * 26) + 'L' + n1(Math.cos(a + TAU / n * .45) * 34) + ' ' + n1(-20 + Math.sin(a + TAU / n * .45) * 34) + 'L' + n1(Math.cos(a + TAU / n * .9) * 26) + ' ' + n1(-20 + Math.sin(a + TAU / n * .9) * 26) + 'Q' + n1(Math.cos(a + TAU / n * .9 - .5) * 14) + ' ' + n1(-20 + Math.sin(a + TAU / n * .9 - .5) * 14) + ' 0 -20Z', c(150, 0, 18)); }
    });
    shine(-11, -31, 5.4, 2.8, -.7, .75);
  } });
  def('donut', { w: 62, h: 62, zone: 'any', hue: [0, 360], sat: 80, lit: 70, pat: [3, 8], draw: function (o, c, r) {
    var i, Q, a, x, y;
    S(O(0, 0, 27), '#e2a055', 5, null, WL);
    S(lump(0, 0, 22.5, 22.5, 9, .4, .6), c(), 3.4, null, null, 1.4);
    Q = spots(r, o.p, -19, -19, 19, 19, 9, function (x, y) { var d = Math.sqrt(x * x + y * y); return d > 13 && d < 18; });
    for (i = 0; i < Q.length; i++) { a = Math.atan2(Q[i][1], Q[i][0]) + 1.2; x = Math.cos(a) * 3.6; y = Math.sin(a) * 3.6; T('M' + n1(Q[i][0] - x) + ' ' + n1(Q[i][1] - y) + 'L' + n1(Q[i][0] + x) + ' ' + n1(Q[i][1] + y), [GOLD, '#3f9af0', '#ffffff', '#4fce7a'][i % 4], 3.2, LN); }
    S(O(0, 0, 7.6), '#b9753a', 0, null, WL, 1.7); F('M-7.6 0A7.6 7.6 0 0 1 7.6 0A8.6 6 0 0 0 -7.6 0Z', '#7a4420');
  } });
  def('candy', { w: 66, h: 40, zone: 'any', hue: [0, 360], sat: 85, lit: 60, pat: [2, 5], draw: function (o, c) {
    [-1, 1].forEach(function (s) { at(0, 0, 0, s, 1, function () { S('M18 0C24 -8 28 -14 35 -14C32 -9 36 -6 33 0C36 6 32 9 35 14C28 14 24 8 18 0Z', c(150, 0, 10), 2, function () { K('M20 0L34 -6M20 0L34 6', c(150, 0, -8), 1.5); }, null, 1.7); }); });
    S(E(0, 0, 21.5, 14.5), c(), 4, function () { bands(o.p, -22, 22, -16, 16, 4, '#fff4f8', true, 8); });
    shine(-8, -8, 5, 2, -.3, .75);
  } });
  def('cookie', { w: 56, h: 56, zone: 'any', hue: [28, 36], sat: 60, lit: 60, vmax: 2, pat: [3, 7], draw: function (o, c, r) {
    S(o.v === 1 ? 'M15.5 -18C4 -28 -14 -25 -21 -12C-28 4 -20 20 -4 24C12 27 25 14 24 -2C20 0 17 -2 16.5 -5C11 -5 9 -10 12 -13C11 -16 13 -18 15.5 -18Z' : lump(0, 0, 23.5, 23.5, 16, .1, .54), c(), 4.4, function () { K('M-12 10q3 3 6 1M8 14q3 0 5 -3M-4 -16q3 -2 6 0M-18 -2q0 3 2 5', c(-4, 0, -14), 1.8); });
    var Q = spots(r, o.p, -18, -18, 18, 18, 11, function (x, y) { return x * x + y * y < 300 && !(o.v === 1 && x > 4 && y < 0); }), i;
    for (i = 0; i < Q.length; i++) { F(E(Q[i][0], Q[i][1], 5, 4.6), '#4a2412'); F(E(Q[i][0] - 1, Q[i][1] - 1.3, 2.4, 1.6, -.4), '#8f5230'); }
  } });
  def('cake', { w: 64, h: 56, zone: 'any', hue: [330, 355], sat: 70, lit: 78, vmax: 2, pat: [1, 3], draw: function (o, c) {
    var i, y;
    S('M-29 -4L29 -4V20C10 24 -10 24 -29 20Z', '#f7d794', 0, function () { F('M12 -6H32V26H12Z', '#dcae66'); for (i = 0; i < o.p; i++) { y = n1(22 - (i + 1) * 25 / (o.p + 1)); K('M-32 ' + y + 'Q0 ' + (y + 5) + ' 32 ' + y, c(0, 4, -18), 4.2); } }, WL);
    S('M-30 -5C-24 -16 8 -25 26 -22C31 -21 31 -10 30 -2C27 3 23 2 22 -2C19 5 13 5 11 -1C8 7 1 7 -1 0C-4 5 -10 5 -12 0C-15 5 -20 4 -21 0C-25 3 -31 1 -30 -5Z', c(), 3, function () { F('M-26 -8C-16 -16 8 -22 22 -20C10 -17 -8 -12 -14 -7Z', '#ffffff', .65); });
    if (o.v === 0) cherry(10, -23, 5);
  } });

  /* ---------- phông nền ---------- */
  var BG = {};
  function drawBackground(g, theme, mood, seed) {
    var r = mulberry32((seed | 0) ^ 0x5bd1e995);
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; G = g; FX = 1;
    BG[theme](g, mood, r);
    g.restore();
  }

  /* ---------- vẽ một vật thể ---------- */
  function drawRaw(g, o) {
    var t = TY[o.t];
    g.translate(o.x, o.y);
    if (o.r) g.rotate(o.r);
    g.scale(o.s * (o.f || 1) * (o.sx || 1), o.s);
    g.lineCap = 'round'; g.lineJoin = 'round';
    G = g; FX = o.f < 0 ? -1 : 1; LN = t.line || hsl(o.h, 46, 17);
    var c = function (dh, ds, dl, a) { return hsl(o.h + (dh || 0), o.sat + (ds || 0), o.l + (dl || 0), a); };
    t.draw(o, c, mulberry32(o.k | 0));
  }
  /* bóng của vật: 'f' = đứng trên mặt phẳng (bóng bầu dục dưới chân), 'w' = treo/dán trên tường (bóng lệch xuống dưới), 'n' = nổi trên mặt nước, còn lại không bóng */
  var OFF = null, OG = null;
  function drawObject(g, o, kind) {
    var t = TY[o.t], e = t.ext || [-t.w / 2, -t.h / 2, t.w / 2, t.h / 2], sx = o.s * (o.sx || 1), m, R0, ds, cx, cy, rp, bx, by, bw;
    if (kind === 'f' || kind === 'n') {
      var rx = (e[2] - e[0]) * sx * (kind === 'n' ? .46 : .45), ry = clamp(rx * .17, 2.4, 7);
      g.save(); g.fillStyle = kind === 'n' ? 'rgba(8,44,92,.3)' : 'rgba(34,18,48,.3)'; g.beginPath();
      g.ellipse(o.x + (e[0] + e[2]) / 2 * sx * (o.f || 1), o.y + e[3] * o.s - ry * (kind === 'n' ? .5 : .55), rx, ry, 0, 0, TAU); g.fill(); g.restore();
    }
    if (kind === 'w' && typeof document !== 'undefined' && (m = g.getTransform && g.getTransform())) {
      /* vẽ ra canvas phụ rồi dán kèm bóng phẳng, để bóng ôm đúng dáng vật */
      if (!OFF) { OFF = document.createElement('canvas'); OG = OFF.getContext('2d'); }
      R0 = Math.max(Math.abs(e[0]), Math.abs(e[2]), Math.abs(e[1]), Math.abs(e[3])) * o.s * Math.max(1, o.sx || 1) * 1.2 + 6;
      ds = Math.sqrt(m.a * m.a + m.b * m.b) || 1;
      cx = m.a * o.x + m.c * o.y + m.e; cy = m.b * o.x + m.d * o.y + m.f; rp = Math.ceil(R0 * ds);
      bx = Math.floor(cx - rp); by = Math.floor(cy - rp); bw = rp * 2 + 2;
      if (OFF.width < bw) { OFF.width = OFF.height = bw; }
      OG.setTransform(1, 0, 0, 1, 0, 0); OG.clearRect(0, 0, bw, bw);
      OG.setTransform(m.a, m.b, m.c, m.d, m.e - bx, m.f - by);
      OG.save(); drawRaw(OG, o); OG.restore();
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      g.shadowColor = 'rgba(40,20,56,.24)'; g.shadowBlur = 0; g.shadowOffsetX = 2.6 * ds; g.shadowOffsetY = 3.6 * ds;
      g.drawImage(OFF, 0, 0, bw, bw, bx, by, bw, bw);
      g.restore();
      return;
    }
    g.save(); drawRaw(g, o); g.restore();
  }

  /* Gắn số đo thật (timkhacbiet-meta.js) vào từng loại vật: e = khung bao [x0,y0,x1,y1] gồm cả viền và ánh sáng;
     a = diện tích; f[v] = điểm ảnh đổi khi lật; v[a][b] = khi đổi kiểu dáng; p[i] = khi hoạ tiết đổi từ pat[0]+i sang pat[0]+i+1;
     c / c2 = khi đổi màu 30° / 14°; t = khi nghiêng ~11°; x = khi kéo giãn ngang 1,2 lần; d = khi đổi độ sáng ±10.
     Gọi lại được nhiều lần (sau khi nạp thêm loại vật mới). */
  function finalize() {
    var META = root.TKBArt.META || {};
    Object.keys(TY).forEach(function (n) {
      var m = META[n] || {}, t = TY[n];
      t.ext = m.e ? m.e.slice() : [-t.w / 2, -t.h / 2, t.w / 2, t.h / 2];
      t.area = m.a || t.w * t.h * .4; t.flipPx = m.f || []; t.varPx = m.v || []; t.patPx = m.p || [];
      t.colorPx = m.c == null ? 1e9 : m.c; t.colorPx2 = m.c2 == null ? 1e9 : m.c2;
      t.tiltPx = m.t == null ? 1e9 : m.t; t.stretchPx = m.x == null ? 1e9 : m.x; t.shadePx = m.d == null ? 1e9 : m.d;
      t.moodPx = m.mo || 0; t.moodOn = t.moodOn || function () { return true; };
    });
    /* vật trong suốt/nhạt: đổi màu hay độ sáng gần như không thấy → không dùng */
    /* vài kiểu khác biệt của vài vật quá mờ trong tranh thật (đo kiểm bằng so điểm ảnh) → không dùng */
    if (TY.reeds) TY.reeds.stretchPx = 0;
    if (TY.log) TY.log.patPx = [0, 0, 0];
    if (TY.eagle) TY.eagle.patPx = [0, 0, 0];
    ['bubbles', 'bowlingpin'].forEach(function (n) { if (TY[n]) { TY[n].colorPx = 0; TY[n].colorPx2 = 0; TY[n].shadePx = 0; } });
    /* công trình/vật đứng không nghiêng được (nghiêng trông như bị đổ) */
    ['tree', 'pine', 'spine', 'house', 'cabin', 'fence', 'windmill', 'lamp', 'palm', 'lighthouse', 'building', 'traffic', 'cactus', 'pyramid',
     'castle', 'tower', 'igloo', 'umbrella', 'flag', 'seaweed', 'coral', 'barn', 'signpost', 'roadsign', 'reeds', 'bridge', 'scarecrow',
     'sunflower', 'tulip', 'birdhouse', 'hydrant', 'houseboat', 'bus', 'truck',
     'doghouse', 'scratchpost', 'keyboard', 'speaker', 'parrot', 'mic', 'globe', 'birdcage', 'bowlingpin'].forEach(function (n) { if (TY[n]) TY[n].notilt = true; });
  }

  root.TKBArt = {
    W: W, H: H, TYPES: TY, BG: BG, META: (root.TKBArt && root.TKBArt.META) || {}, def: def, drawObject: drawObject,
    drawPlain: function (g, o) { g.save(); drawRaw(g, o); g.restore(); }, drawBackground: drawBackground,
    finalize: finalize, mulberry32: mulberry32, hsl: hsl,
    lib: { TAU: TAU, n1: n1, dk: dk, lt: lt, O: O, E: E, R: R, Y: Y, lump: lump, starP: starP, leafP: leafP, F: F, K: K, I: I, S: S, T: T, at: at, shine: shine, halo: halo,
           bands: bands, eye: eye, blush: blush, mouth: mouth, spots: spots, flower5: flower5, flagP: flagP, INK: INK,
           GR: GR, GD: GD, WD: WD, WL: WL, ST: ST, SL: SL, GOLD: GOLD, RED: RED, GLASS: GLASS, CREAM: CREAM }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TKBArt;
})(typeof window !== 'undefined' ? window : globalThis);
