/* Tìm điểm khác biệt — 27 phông nền theo chủ đề, cùng lối vẽ mảng phẳng với vật thể nhưng dịu hơn và KHÔNG có viền đậm, để vật nổi lên trên.
   Mỗi hàm nhận (g, m, r): m = 0..9 là tông màu của ảnh, r = bộ sinh số theo hạt giống ảnh (ảnh A và ảnh B vẽ ra y hệt nhau).
   Mốc y của đường chân trời, mặt bàn, kệ... phải khớp với vùng đặt vật trong timkhacbiet-levels.js. */
(function (root) {
  'use strict';
  var A = root.TKBArt, L = A.lib, def = A.def, hsl = A.hsl;
  var TAU = L.TAU, n1 = L.n1, dk = L.dk, lt = L.lt, O = L.O, E = L.E, R = L.R, Y = L.Y, lump = L.lump, starP = L.starP, leafP = L.leafP, F = L.F, K = L.K, I = L.I, S = L.S, T = L.T,
      at = L.at, shine = L.shine, halo = L.halo, bands = L.bands, eye = L.eye, blush = L.blush, mouth = L.mouth, spots = L.spots, flower5 = L.flower5, flagP = L.flagP, INK = L.INK,
      GR = L.GR, GD = L.GD, WD = L.WD, WL = L.WL, ST = L.ST, SL = L.SL, GOLD = L.GOLD, RED = L.RED, GLASS = L.GLASS, CREAM = L.CREAM;
  var BG = A.BG, W = A.W, H = A.H;
  /* tông trời: trên, giữa, chân trời */
  var SKY = [
    ['#58b6f0', '#a2dcf7', '#e6f7fa'], ['#86b8ea', '#ffd3a8', '#fff0d0'], ['#6a5cb4', '#ef8f9f', '#ffd09a'], ['#4c4f9c', '#a583c9', '#ffc2b6'], ['#52bfca', '#abe6e1', '#effaf1'],
    ['#93baf0', '#f7c9de', '#fff1e8'], ['#92aac6', '#bfd1e2', '#e8eff5'], ['#7893f0', '#b8cafb', '#ecf1ff'], ['#3fa9ea', '#92d8f8', '#e2f7f3'], ['#6db9f0', '#c2e5fa', '#fff7e0']];
  function vg(g, x, y0, w, y1, st) { var q = g.createLinearGradient(0, y0, 0, y1), i; for (i = 0; i < st.length; i++) q.addColorStop(i / (st.length - 1), st[i]); g.fillStyle = q; g.fillRect(x, y0, w, y1 - y0); }
  function box(x, y, w, h, c, a) { F(R(x, y, w, h, 0), c, a); }
  function late(m) { return m === 2 || m === 3; }
  /* bầu trời: dải màu chuyển, mặt trời mờ, mây dẹt */
  function sky(g, m, r, y1) {
    var s = SKY[m % 10], i, x, y, w, sx = 120 + r() * 560, sy = late(m) ? y1 * .86 : y1 * (.2 + r() * .25);
    vg(g, 0, 0, W, y1, s);
    F(O(sx, sy, y1 * .62), '#fff6d8', .14); F(O(sx, sy, y1 * .4), '#fff6d8', .17); F(O(sx, sy, y1 * .2), '#fffbe8', .32);
    for (i = 0; i < 5; i++) { x = i * 190 - 40 + r() * 120; y = y1 * (.14 + r() * .62); w = 46 + r() * 60; F(cloudP(x, y, w), '#ffffff', .24 + r() * .14); }
  }
  function cloudP(x, y, w) { var h = w * .3; return 'M' + n1(x - w) + ' ' + n1(y) + 'A' + n1(h * .55) + ' ' + n1(h * .55) + ' 0 0 1 ' + n1(x - w * .55) + ' ' + n1(y - h * .75) + 'A' + n1(w * .38) + ' ' + n1(w * .34) + ' 0 0 1 ' + n1(x + w * .2) + ' ' + n1(y - h * .95) + 'A' + n1(w * .3) + ' ' + n1(w * .28) + ' 0 0 1 ' + n1(x + w * .68) + ' ' + n1(y - h * .5) + 'A' + n1(h * .4) + ' ' + n1(h * .4) + ' 0 0 1 ' + n1(x + w) + ' ' + n1(y) + 'Z'; }
  /* đường cong mềm qua các đỉnh ngẫu nhiên, đổ xuống tới đáy y1 */
  function ridgeP(r, y, amp, n, y1) {
    var p = [], i, d, mx; for (i = 0; i <= n; i++) p.push([i * W / n, y - (i % 2 ? .35 + r() * .65 : r() * .3) * amp]);
    d = 'M0 ' + y1 + 'V' + n1(p[0][1]); for (i = 1; i <= n; i++) { mx = (p[i - 1][0] + p[i][0]) / 2; d += 'C' + n1(mx) + ' ' + n1(p[i - 1][1]) + ' ' + n1(mx) + ' ' + n1(p[i][1]) + ' ' + n1(p[i][0]) + ' ' + n1(p[i][1]); }
    return d + 'V' + y1 + 'Z';
  }
  /* dãy núi: mặt trái sáng, mặt phải tối, chóp tuyết */
  function peaks(r, base, amp, c, snow, n) {
    var i, L2 = [], x, h, w; for (i = 0; i < n; i++) L2.push([(i + .5) * W / n + (r() - .5) * 70, amp * (.55 + r() * .45)]); L2.sort(function (a, b) { return a[1] - b[1]; });
    L2.reverse().forEach(function (q) {
      x = q[0]; h = q[1]; w = h * 1.15 + 50; var t = base - h;
      F(Y([x - w, base, x - w * .42, base - h * .5, x - w * .3, base - h * .56, x, t, x + w * .34, base - h * .6, x + w * .48, base - h * .52, x + w, base]), c);
      F(Y([x, t, x + w * .34, base - h * .6, x + w * .48, base - h * .52, x + w, base, x + w * .12, base, x - w * .06, base - h * .34, x + w * .1, base - h * .62]), dk(c, 8));
      if (snow) { F(Y([x, t, x - w * .19, base - h * .72, x - w * .1, base - h * .7, x - w * .04, base - h * .62, x + w * .05, base - h * .72, x + w * .13, base - h * .66, x + w * .2, base - h * .76]), '#f6fbff'); F(Y([x, t, x + w * .04, base - h * .8, x + w * .05, base - h * .72, x + w * .13, base - h * .66, x + w * .2, base - h * .76]), '#d3e1f2'); }
    });
  }
  function bushRow(r, y, h, c) { var d = 'M-20 ' + (y + 6), x = -20, w, hh; while (x < W + 20) { w = 26 + r() * 34; hh = h * (.42 + r() * .36); d += 'A' + n1(w * .56) + ' ' + n1(hh) + ' 0 1 1 ' + n1(x + w) + ' ' + (y + 6); x += w * .94; d += 'L' + n1(x) + ' ' + (y + 6); } F(d + 'Z', c); }
  function pineRow(r, y, h, c) { var x = -10, w, hh, d = ''; while (x < W + 20) { hh = h * (.55 + r() * .5); w = hh * .36; d += 'M' + n1(x - w * .5) + ' ' + (y + 4) + 'L' + n1(x - w * .12) + ' ' + n1(y - hh * .5) + 'H' + n1(x - w * .3) + 'L' + n1(x) + ' ' + n1(y - hh) + 'L' + n1(x + w * .3) + ' ' + n1(y - hh * .5) + 'H' + n1(x + w * .12) + 'L' + n1(x + w * .5) + ' ' + (y + 4) + 'Z'; x += w * (.62 + r() * .4); } F(d, c); }
  /* bãi cỏ: các dải lượn sóng sáng tối xen nhau, bụi cỏ và hoa li ti */
  function meadow(g, m, r, y0, c, flowers) {
    var i, y, t, k, d; vg(g, 0, y0, W, H, [lt(c, 7), c, dk(c, 6)]);
    for (i = 0; i < 4; i++) { t = (i + 1) / 5; F(ridgeP(r, y0 + (H - y0) * t + 16, 24 + t * 14, 5, H), i % 2 ? lt(c, 3) : dk(c, 4), .5); }
    for (i = 0; i < 70; i++) { t = Math.pow(r(), .8); y = y0 + 8 + (H - y0 - 10) * t; k = 3 + t * 5; d = r() * W; K('M' + n1(d - k * .7) + ' ' + n1(y - k * .7) + 'L' + n1(d) + ' ' + n1(y) + 'L' + n1(d + k * .1) + ' ' + n1(y - k * 1.1) + 'M' + n1(d) + ' ' + n1(y) + 'L' + n1(d + k * .8) + ' ' + n1(y - k * .7), dk(c, 13), 1 + t * .8, .75); }
    if (flowers) for (i = 0; i < 34; i++) { t = r(); y = y0 + 12 + (H - y0 - 16) * t; F(O(r() * W, y, 1.2 + t * 1.3), ['#ffffff', '#fff0a0', '#ffd0e4'][i % 3], .85); }
    if (late(m)) box(0, y0, W, H - y0, '#5a3a94', .16);
  }
  function waterLines(r, y0, y1, n, c, a) { for (var i = 0; i < n; i++) { var t = r(), y = y0 + 6 + (y1 - y0 - 12) * t, x = r() * W, w = 8 + t * 22; K('M' + n1(x - w) + ' ' + n1(y) + 'Q' + n1(x - w * .5) + ' ' + n1(y - 3) + ' ' + n1(x) + ' ' + n1(y) + 'T' + n1(x + w) + ' ' + n1(y), c, 1.6 + t, a); } }
  function planksH(r, y0, y1, h, c, x0, x1) { x0 = x0 || 0; x1 = x1 || W; var y, i, x, k = 0; for (y = y0; y < y1; y += h, k++) { box(x0, y, x1 - x0, Math.min(h, y1 - y), k % 3 === 1 ? lt(c, 2.5) : k % 3 === 2 ? dk(c, 2.5) : c); box(x0, y, x1 - x0, 2, dk(c, 11), .75); x = x0 + 60 + r() * 200; while (x < x1) { box(x, y, 2, Math.min(h, y1 - y), dk(c, 11), .75); x += 170 + r() * 190; } for (i = 0; i < 5; i++) { x = x0 + r() * (x1 - x0 - 70); K('M' + n1(x) + ' ' + n1(y + 6 + r() * (h - 11)) + 'h' + n1(20 + r() * 46), dk(c, 6), 1.5, .8); } } }
  function planksV(r, y0, y1, w, c) { for (var i = 0, x = 0; x < W; x += w, i++) { box(x, y0, w, y1 - y0, i % 3 === 1 ? lt(c, 2.5) : i % 3 === 2 ? dk(c, 2.5) : c); box(x, y0, 2, y1 - y0, dk(c, 10), .7); K('M' + n1(x + w * (.3 + r() * .4)) + ' ' + n1(y0 + r() * (y1 - y0) * .6) + 'v' + n1(20 + r() * 40), dk(c, 6), 1.5, .8); } }
  function shelf(y, h, c) { box(0, y + h, W, 9, '#3a1f3a', .16); box(0, y, W, h, c); box(0, y, W, 3, lt(c, 12)); box(0, y + h - 3, W, 3, dk(c, 12)); }
  /* tường giấy dán: 0 sọc, 1 chấm, 2 hình thoi, 3 trơn có ô */
  function paper(m, y1, c, k) {
    var i, j, d = dk(c, 4); box(0, 0, W, y1, c); k = k == null ? m % 3 : k;
    if (k === 0) for (i = 0; i < 20; i++) box(i * 44, 0, 22, y1, d, .8);
    else if (k === 1) for (i = 0; i < 20; i++) for (j = 0; j * 40 < y1; j++) F(O(i * 44 + (j % 2) * 22, j * 40 + 18, 4.6), d);
    else if (k === 2) for (i = 0; i < 18; i++) for (j = 0; j * 26 < y1 + 20; j++) at(i * 50 + (j % 2) * 25, j * 26, 0, 1, 1, function () { F('M0 -10L8 0L0 10L-8 0Z', d); });
    box(0, y1 - 26, W, 26, dk(c, 10), .35);
  }
  function skirt(y, h, c) { box(0, y - h, W, h, c); box(0, y - h, W, 3, lt(c, 8)); box(0, y - 3, W, 3, dk(c, 16)); box(0, y, W, 12, '#3a1f3a', .14); }
  function sunPatch(x, y, w, h) { F(Y([x, y, x + w, y, x + w - h * .3, y + h, x - h * .3, y + h]), '#fff8d8', .26); }

  /* ===== ngoài trời ===== */
  BG.village = function (g, m, r) {
    sky(g, m, r, 340); F(ridgeP(r, 318, 74, 6, 345), '#9cc7c4', .85); F(ridgeP(r, 330, 50, 5, 345), '#88c08a'); bushRow(r, 334, 16, '#5fa565');
    meadow(g, m, r, 334, hsl(94 + m % 4 * 6, 46, 62), 1);
    for (var i = 0; i < 9; i++) { var x = i * 96 + r() * 30; K('M' + n1(x) + ' 341Q' + n1(x + 30) + ' 338 ' + n1(x + 60) + ' 341', '#e8d48a', 4, .55); }
  };
  BG.landscape = function (g, m, r) {
    sky(g, m, r, 336); peaks(r, 330, 150, '#93a8cc', 1, 5); F(ridgeP(r, 332, 42, 5, 340), '#86bd96'); pineRow(r, 332, 30, '#5a9a76');
    meadow(g, m, r, 330, hsl(98 + m % 3 * 8, 44, 61), 1);
  };
  BG.castle = function (g, m, r) {
    sky(g, m, r, 350); F(ridgeP(r, 330, 100, 5, 350), '#a4b8d8', .9);
    F('M388 262V226H396V234H404V226H412V234H420V214H428V206L436 188L444 206V214H452V234H460V226H468V234H476V226H484V262L500 300H372Z', '#b6bfdc'); F(ridgeP(r, 340, 60, 6, 350), '#86bd8e'); bushRow(r, 342, 20, '#62a56c');
    meadow(g, m, r, 344, hsl(100 + m % 3 * 7, 40, 61), 0);
    F('M392 344H416C426 380 330 420 360 470C390 520 520 540 500 600H270C300 540 230 500 260 440C290 392 400 380 392 344Z', '#e8d3a4'); F('M416 344C426 380 330 420 360 470C390 520 520 540 500 600H470C480 548 360 520 336 474C312 420 408 384 408 344Z', '#d3b884'); if (late(m)) box(0, 344, W, 256, '#5a3a94', .08);
  };
  BG.mountain = function (g, m, r) {
    sky(g, m, r, 360); peaks(r, 356, 140, '#b0bfdc', 0, 6); peaks(r, 358, 215, '#8298c2', 1, 4); pineRow(r, 356, 54, '#5e9d86'); pineRow(r, 360, 38, '#458468');
    meadow(g, m, r, 356, hsl(112 + m % 3 * 8, 36, 58), 1);
  };
  BG.forest = function (g, m, r) {
    var i, x, w, a, gh = 100 + m % 4 * 9; vg(g, 0, 0, W, 366, [hsl(gh + 30, 40, 74), hsl(gh, 46, 84), hsl(gh - 20, 60, 90)]);
    for (a = 0; a < 3; a++) { var c = hsl(gh + 40 - a * 14, 26 + a * 5, 72 - a * 10); for (i = 0; i < 9 + a * 2; i++) { x = r() * W; w = 10 + a * 9 + r() * 10; F('M' + n1(x - w * .5) + ' 0L' + n1(x - w * .42) + ' 330Q' + n1(x - w * .6) + ' 356 ' + n1(x - w * 1.1) + ' 368H' + n1(x + w * 1.1) + 'Q' + n1(x + w * .6) + ' 356 ' + n1(x + w * .42) + ' 330L' + n1(x + w * .5) + ' 0Z', c); if (a) box(x + w * .12, 0, w * .3, 340, dk(c, 5)); } bushRow(r, 356 + a * 4, 34 - a * 4, dk(c, 3)); }
    for (i = 0; i < 4; i++) { x = 60 + i * 190 + r() * 60; F(Y([x, 0, x + 60, 0, x - 60, 366, x - 170, 366]), '#fffbe0', .2); }
    var d = 'M0 0H800V40'; for (i = 16; i > 0; i--) d += 'A34 30 0 0 1 ' + (i - 1) * 50 + ' ' + n1(26 + r() * 26); F(d + 'Z', hsl(gh + 14, 36, 50)); meadow(g, m === 2 || m === 3 ? 0 : m, r, 362, hsl(gh + 2, 38, 56), 1);
  };
  BG.winter = function (g, m, r) {
    var i; sky(g, m, r, 345); peaks(r, 340, 150, '#b3c5e4', 1, 5); F(ridgeP(r, 340, 46, 5, 350), '#d5e3f4'); pineRow(r, 342, 44, '#8fb3c4'); vg(g, 0, 340, W, H, ['#f7fbff', '#e6effa', '#d3e1f4']);
    for (i = 0; i < 5; i++) F(ridgeP(r, 384 + i * 46, 26, 4, H), i % 2 ? '#f4f9ff' : '#d9e6f6', .6); for (i = 0; i < 26; i++) K('M' + n1(r() * W) + ' ' + n1(360 + r() * 230) + 'q9 -5 20 0', '#b9cde8', 2, .8); if (late(m)) box(0, 340, W, 260, '#8a5ac0', .1);
    for (i = 0; i < 90; i++) F(O(r() * W, r() * 340, 1 + r() * 1.8), '#ffffff', .85);
  };
  BG.desert = function (g, m, r) {
    var i, c = hsl(36 + m % 3 * 3, 74, 76); sky(g, m, r, 400);
    [[110, 230, 120], [610, 210, 150], [380, 290, 90]].forEach(function (q) { var x = q[0] + r() * 60 - 30, t = q[1], w = q[2]; F(Y([x - w * .5, t, x + w * .42, t, x + w * .5, t + 40, x + w * .72, 402, x - w * .8, 402, x - w * .56, t + 46]), '#e8a888'); F(Y([x + w * .12, t, x + w * .42, t, x + w * .5, t + 40, x + w * .72, 402, x + w * .2, 402]), '#d38f7c'); box(x - w * .5, t + 26, w * .94, 7, '#f6c4a0', .7); });
    F(ridgeP(r, 398, 62, 4, 410), '#f3cf96'); vg(g, 0, 392, W, H, [lt(c, 5), c, dk(c, 7)]); for (i = 0; i < 4; i++) { F(ridgeP(r, 440 + i * 46, 44, 3, H), i % 2 ? lt(c, 4) : dk(c, 6), .6); }
    for (i = 0; i < 34; i++) { var x = r() * W, y = 416 + r() * 176; K('M' + n1(x) + ' ' + n1(y) + 'q12 -6 24 0t24 0', dk(c, 11), 1.7, .7); } if (late(m)) box(0, 392, W, 208, '#8a3a80', .12);
  };
  BG.beach = function (g, m, r) {
    var i, c = hsl(40 + m % 4 * 3, 78, 80), B = 'C200 430 500 500 800 440'; sky(g, m, r, 302); F('M560 300Q610 262 668 276Q720 270 760 300Z', '#8fc0b8', .9);
    vg(g, 0, 298, W, 482, ['#3f9fd8', '#58bfe4', '#8fe0e2']); box(0, 298, W, 3, '#e8fbff', .6); waterLines(r, 304, 440, 42, '#e4faff', .7);
    F('M0 456' + 'C200 416 500 486 800 426V600H0Z', '#bff0ea', .75); F('M0 470' + B + 'V600H0Z', '#ffffff'); F('M0 477C200 437 500 507 800 447V600H0Z', dk(c, 9)); F('M0 488C200 448 500 518 800 458V600H0Z', c);
    for (i = 0; i < 3; i++) F(ridgeP(r, 540 + i * 26, 22, 4, H), i % 2 ? lt(c, 3) : dk(c, 3), .6); for (i = 0; i < 90; i++) F(E(r() * W, 506 + r() * 90, 1.8, 1.2), i % 3 ? dk(c, 14) : '#ffffff', .8); if (late(m)) box(0, 298, W, 302, '#a0408a', .1);
  };
  BG.sea = function (g, m, r) {
    var i, j, x, y, h = 196 + m * 3, c; vg(g, 0, 0, W, H, [hsl(h - 10, 76, 74), hsl(h, 68, 60), hsl(h + 14, 56, 48)]);
    for (i = 0; i < 6; i++) { x = i * 150 + r() * 80; F(Y([x, 0, x + 50 + r() * 30, 0, x - 40, 520, x - 180, 520]), '#ffffff', .1); }
    for (j = 0; j < 2; j++) { c = hsl(h + 6 + j * 6, 48, 55 - j * 6); F(ridgeP(r, 500 + j * 14, 110 - j * 20, 6 + j, 540), c, .75); }
    for (i = 0; i < 9; i++) { x = r() * W; y = 150 + r() * 160; K('M' + n1(x) + ' 530C' + n1(x - 22) + ' 470 ' + n1(x + 24) + ' 410 ' + n1(x - 6) + ' ' + n1(y + 80) + 'S' + n1(x + 12) + ' ' + n1(y + 30) + ' ' + n1(x) + ' ' + n1(y), hsl(168, 40, 46), 9, .4); }
    for (i = 0; i < 40; i++) K(O(r() * W, r() * 500, 2 + r() * 5), '#ffffff', 1.4, .45);
    F('M0 536Q120 516 260 528T540 524T800 530V600H0Z', '#f3dba4'); F('M0 552Q160 536 330 548T640 544T800 552V600H0Z', '#e6c888'); for (i = 0; i < 70; i++) F(E(r() * W, 545 + r() * 50, 2.2, 1.4), i % 2 ? '#c9a566' : '#fff4d0', .8);
  };
  BG.space = function (g, m, r) {
    var i, x, y, h = 222 + m * 7 % 40, s; vg(g, 0, 0, W, H, [hsl(h, 52, 17), hsl(h + 22, 48, 24), hsl(h + 46, 44, 27)]);
    for (i = 0; i < 5; i++) { x = i * 190 - 20 + r() * 90; y = 80 + r() * 440; s = 110 + r() * 90; [1, .72, .44].forEach(function (k) { F(lump(x, y, s * k * 1.5, s * k * .7, 9, i + k, .6), hsl(205 + (i * 47 + m * 23) % 125, 58, 50), .12); }); }
    for (i = 0; i < 150; i++) F(O(r() * W, r() * H, .8 + r() * 1.2), i % 5 ? '#ffffff' : '#ffe4a8', .35 + r() * .6);
    for (i = 0; i < 16; i++) { x = r() * W; y = r() * H; s = 4 + r() * 4; F('M' + n1(x) + ' ' + n1(y - s) + 'Q' + n1(x) + ' ' + n1(y) + ' ' + n1(x + s) + ' ' + n1(y) + 'Q' + n1(x) + ' ' + n1(y) + ' ' + n1(x) + ' ' + n1(y + s) + 'Q' + n1(x) + ' ' + n1(y) + ' ' + n1(x - s) + ' ' + n1(y) + 'Q' + n1(x) + ' ' + n1(y) + ' ' + n1(x) + ' ' + n1(y - s) + 'Z', '#ffffff', .7); }
  };
  function skyline(r, y, h0, h1, c, w0, win) { var x = -20, w, h, i, j, k; while (x < W) { w = w0 + r() * w0 * .7; h = h0 + r() * (h1 - h0); k = r(); box(x, y - h, w, h + 2, c); box(x + w * .66, y - h, w * .34, h + 2, dk(c, 5)); if (k < .3) box(x + w * .3, y - h - 14, w * .3, 15, c); else if (k < .5) box(x + w * .48, y - h - 24, 3, 25, c); for (i = 0; i < Math.floor(w / 15) - 1; i++) for (j = 0; j < Math.floor(h / 22) - 1; j++) box(x + 9 + i * 15, y - h + 12 + j * 22, 7, 11, (i * 7 + j * 5 + Math.floor(k * 10)) % 4 ? win : '#fff0b8', .8); x += w + 3; } }
  function pave(y0, y1, w) { box(0, y0, W, y1 - y0, '#d9d6e2'); for (var x = 0; x < W; x += w) box(x, y0, 2, y1 - y0, '#b6b2c6'); box(0, y0, W, 3, '#eeecf4'); box(0, y1 - 6, W, 6, '#b0acc2'); }
  function tar(r, y0) { box(0, y0, W, H - y0, '#8d8ca6'); box(0, y0, W, 8, '#706f8c'); for (var i = 0; i < 60; i++) K('M' + n1(r() * W) + ' ' + n1(y0 + 14 + r() * (H - y0 - 20)) + 'h' + n1(6 + r() * 22), i % 2 ? '#9b9ab3' : '#807f9a', 2, .8); }
  BG.city = function (g, m, r) {
    var i; sky(g, m, r, 445); skyline(r, 442, 150, 310, hsl(224, 38, 80), 56, '#eaf2ff'); skyline(r, 442, 60, 190, hsl(230, 32, 69), 64, '#cfdcf8'); bushRow(r, 440, 14, '#86bd96'); pave(440, 479, 44); tar(r, 479); for (i = 0; i < 9; i++) F(R(i * 92 + 14, 545, 50, 7, 3), '#ffe9a6'); if (late(m)) box(0, 440, W, 160, '#4a2f8a', .14);
  };
  BG.road = function (g, m, r) {
    var i; sky(g, m, r, 200); skyline(r, 178, 36, 120, hsl(224, 36, 80), 48, '#eef4ff'); bushRow(r, 180, 24, '#7fbf88'); box(0, 180, W, 58, '#a5d48a'); F(ridgeP(r, 214, 18, 6, 238), '#93c87c'); for (i = 0; i < 40; i++) K('M' + n1(r() * W) + ' ' + n1(196 + r() * 38) + 'l2 -6l2 6', '#74ad64', 1.6);
    pave(236, 268, 50); tar(r, 267); box(0, 274, W, 4, '#f4f2fa'); box(0, H - 9, W, 4, '#f4f2fa'); for (i = 0; i < 8; i++) F(R(560 + i * 22, 284, 13, 92, 2), '#f4f2fa'); for (i = 0; i < 12; i++) { F(R(i * 70 + 10, 384, 40, 6, 3), '#ffdf7a'); F(R(i * 70 + 40, 486, 40, 6, 3), '#ffdf7a'); } if (late(m)) box(0, 180, W, 420, '#4a2f8a', .13);
  };
  BG.stream = function (g, m, r) {
    var c = hsl(96 + m % 4 * 6, 46, 62), x, d, k, i, y; sky(g, m, r, 150); peaks(r, 138, 80, '#a3b8d6', 1, 6); bushRow(r, 140, 26, '#74b07c'); meadow(g, m, r, 132, c, 1);
    var top = function (q) { return 300 + Math.sin(q * .011 + 1) * 16 + Math.sin(q * .027) * 6; }, bot = function (q) { return 420 + Math.sin(q * .012 + 2) * 16 + Math.sin(q * .023) * 6; };
    var path = function (a, b) { d = 'M-10 ' + n1(top(-10) + a); for (x = 10; x <= 810; x += 20) d += 'L' + x + ' ' + n1(top(x) + a); for (x = 810; x >= -10; x -= 20) d += 'L' + x + ' ' + n1(bot(x) + b); return d + 'Z'; };
    F(path(-9, 9), dk(c, 14)); F(path(-5, 4), '#e6cf98'); k = path(0, 0); F(k, '#6cc6ec'); I(k, function () { F(path(-20, -96), '#4ba8d8'); F(path(76, 30), '#8edaf4'); for (i = 0; i < 11; i++) { x = r() * W; y = r() < .5 ? top(x) + 9 : bot(x) - 7; F(E(x, y, 8 + r() * 9, 5 + r() * 3), '#b9c0d4'); F(E(x - 2, y - 2, 5, 2.4), '#dfe4f0'); } waterLines(r, 300, 424, 40, '#ecfbff', .75); });
    for (i = 0; i < 70; i++) { x = r() * W; y = i % 2 ? top(x) - 5 : bot(x) + 8; K('M' + n1(x - 3) + ' ' + n1(y - 7) + 'L' + n1(x) + ' ' + n1(y) + 'L' + n1(x + 3) + ' ' + n1(y - 8), dk(c, 17), 1.7); }
  };
  BG.river = function (g, m, r) {
    var c = hsl(96 + m % 4 * 6, 46, 62), i, x; sky(g, m, r, 226); peaks(r, 216, 112, '#9db2d4', 1, 5); bushRow(r, 220, 24, '#77b486'); box(0, 218, W, 56, lt(c, 2)); F(ridgeP(r, 254, 18, 6, 274), dk(c, 5), .7); box(0, 266, W, 6, dk(c, 16));
    vg(g, 0, 271, W, 490, ['#4aa6d8', '#62bde6', '#86d8f2']); F(ridgeP(r, 292, 14, 9, 271), '#3f93c0', .4); waterLines(r, 288, 480, 70, '#e9faff', .72); if (late(m)) box(0, 218, W, 270, '#5a3a94', .14);
    meadow(g, m, r, 490, c, 1); F('M0 484Q100 478 200 486T400 484T600 487T800 483V498H0Z', dk(c, 12)); F('M0 489Q100 483 200 491T400 489T600 492T800 488V506H0Z', lt(c, 6)); for (i = 0; i < 46; i++) { x = r() * W; K('M' + n1(x - 3) + ' 482L' + n1(x) + ' 491L' + n1(x + 3) + ' 480', dk(c, 17), 1.7); }
  };
  BG.garden = function (g, m, r) {
    var i, y; vg(g, 0, 0, W, 250, ['#c4ebf7', '#dcf4ec', '#d3efc4']); F(ridgeP(r, 230, 80, 6, 250), '#bfe2b4'); bushRow(r, 236, 48, '#a9d6a0'); bushRow(r, 246, 30, '#96ca92'); for (i = 0; i < 8; i++) { F(Y([i * 100 + 30, 0, i * 100 + 62, 0, i * 100 - 10, 250, i * 100 - 42, 250]), '#ffffff', .24); } for (i = 0; i <= 8; i++) { box(i * 100 - 4, 0, 8, 250, '#ffffff'); box(i * 100 + 2, 0, 3, 250, '#cfdcea'); } box(0, 114, W, 8, '#ffffff'); box(0, 120, W, 3, '#cfdcea');
    shelf(248, 14, '#d9a878'); box(0, 262, W, 8, '#a8744c'); vg(g, 0, 270, W, 334, ['#8dc276', '#a6d688']); for (i = 0; i < 44; i++) K('M' + n1(r() * W) + ' ' + n1(292 + r() * 34) + 'l2 -7l2 7', '#72a95e', 1.7);
    box(0, 330, W, 270, '#b98a64'); F('M0 330q20 -7 40 0' + new Array(20).join('t40 0') + 'V338H0Z', '#8dc276'); for (i = 0; i < 5; i++) { y = 350 + i * 52; F('M0 ' + y + 'q50 -9 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0v26H0Z', '#c89c74'); F('M0 ' + (y + 24) + 'q50 -7 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0v14H0Z', '#a47650'); } for (i = 0; i < 90; i++) F(E(r() * W, 346 + r() * 250, 2 + r() * 2.4, 1.4 + r() * 1.4), i % 2 ? '#8f6342' : '#e0bd98', .85);
  };

  /* ===== trong nhà ===== */
  BG.desk = function (g, m, r) {
    var c = hsl(m * 36 + 190, 42, 86); paper(m, 240, c); sunPatch(150, 34, 170, 150); box(166, 104, 130, 5, dk(c, 2), .7);
    F(R(473, 36, 260, 150, 6), '#3a1f3a', .12); F(R(470, 30, 260, 150, 6), '#c58e5e'); F(R(482, 42, 236, 126, 2), '#fffaf0'); I(R(492, 52, 216, 106, 1), function () { box(490, 50, 220, 110, '#aee0f4'); F(O(660, 80, 15), '#fff0b0'); F('M480 140L560 84L610 124L650 98L720 140V170H480Z', '#93b2d4'); F('M480 146Q560 122 620 142T720 138V170H480Z', '#93cc8c'); });
    planksH(r, 240, H, 60, hsl(28 + m % 3 * 4, 50, 70)); box(0, 236, W, 7, '#b57f52'); box(0, 243, W, 12, '#3a1f3a', .1);
  };
  BG.kitchen = function (g, m, r) {
    var h = (m * 37 + 20) % 360, i, j, c = hsl(h, 42, 88); box(0, 0, W, 302, c); for (i = 0; i < 20; i++) box(i * 44, 0, 22, 122, dk(c, 3)); for (j = 0; j < 4; j++) for (i = 0; i < 21; i++) F(R(i * 40 - 18 + (j % 2) * 20 - 20, 141 + j * 40, 37, 37, 3), (i * 3 + j * 5) % 7 === 0 ? hsl(h, 46, 78) : (i + j) % 3 ? '#fdfaff' : '#f3eefa'); box(0, 131, W, 9, '#3a1f3a', .12);
    shelf(119, 14, '#d9a878'); [90, 400, 710].forEach(function (x) { F('M' + (x - 4) + ' 133H' + (x + 4) + 'V152Q' + (x + 4) + ' 156 ' + x + ' 156T' + (x - 4) + ' 152Z', '#b57f52'); });
    planksH(r, 312, H, 72, hsl(32 + m % 3 * 4, 48, 72)); box(0, 298, W, 16, '#efe3d2'); box(0, 298, W, 4, '#fffaf0'); box(0, 311, W, 4, '#b99e86'); box(0, 315, W, 10, '#3a1f3a', .1);
  };
  BG.toyroom = function (g, m, r) {
    var c = hsl(m * 36 + 40, 56, 87), i; paper(m + 1, 352, c); sunPatch(560, 214, 140, 110); [[70, 266], [230, 290], [410, 260], [610, 300], [740, 250]].forEach(function (q, k) { at(q[0], q[1], k % 2 ? .2 : 0, 1, 1, function () { F(k % 2 ? starP(5, 17, 8) : cloudP(0, 6, 24), dk(c, 6)); }); }); skirt(352, 18, '#fffaf0'); shelf(179, 13, '#d9a878');
    planksH(r, 352, H, 50, hsl(30, 48, 73)); box(0, 352, W, 9, '#3a1f3a', .12); F(E(400, 490, 344, 94), '#3a1f3a', .1); [[340, 92], [292, 77], [232, 60], [160, 40]].forEach(function (q, k) { F(E(400, 485, q[0], q[1]), k % 2 ? '#fff4e0' : hsl(m * 36 + 180, 44, 74 + k * 2)); });
  };
  BG.classroom = function (g, m, r) {
    var c = hsl(m * 36 + 60, 46, 87), i; paper(m, 330, c, 3); box(0, 236, W, 96, dk(c, 7)); box(0, 236, W, 5, '#fffaf0');
    F(R(153, 30, 500, 186, 5), '#3a1f3a', .12); F(R(150, 24, 500, 184, 5), '#c58e5e'); F(R(161, 35, 478, 160, 2), '#5d9c86'); I(R(161, 35, 478, 160, 2), function () { F(Y([200, 20, 330, 20, 230, 210, 100, 210]), '#ffffff', .07); K('M190 176h120M200 164h60', '#ffffff', 7, .1); K('M204 74q8 -14 16 0t16 0t16 0t16 0M520 80l22 -28l22 28ZM548 150a16 16 0 1 0 .1 0Z', '#eafaf0', 2.6, .45); K('M204 104h76M204 122h54', '#eafaf0', 2.6, .4); }); box(160, 204, 480, 7, '#a8744c'); F(R(300, 199, 26, 5, 2), '#fffaf0'); F(R(336, 199, 18, 5, 2), '#ffd6a0');
    planksH(r, 332, H, 66, hsl(34, 52, 74)); box(0, 326, W, 8, '#c58e5e'); box(0, 334, W, 10, '#3a1f3a', .1);
  };
  BG.music = function (g, m, r) {
    var c = hsl(m * 36 + 250, 38, 84), i, k = hsl(m * 36 + 330, 48, 66), d; paper(m, 362, c, 0); [[90, 90], [250, 210], [400, 80], [560, 200], [710, 100]].forEach(function (q, j) { at(q[0], q[1], 0, 1.5, 1.5, function () { F(E(-7, 14, 7, 5, -.4), dk(c, 7)); K('M-1 13V-16' + (j % 2 ? 'Q10 -12 9 -2' : 'L14 -20V8'), dk(c, 7), 3); if (j % 2 === 0) F(E(8, 9, 7, 5, -.4), dk(c, 7)); }); }); skirt(362, 16, '#fffaf0');
    planksH(r, 362, H, 48, hsl(26, 46, 70)); box(0, 362, W, 9, '#3a1f3a', .12); d = [[0, k], [9, '#fff0dc'], [16, k], [30, lt(k, 8)], [36, k]]; F(R(72, 424, 660, 168, 10), '#3a1f3a', .12); d.forEach(function (q) { F(R(70 + q[0], 418 + q[0], 660 - q[0] * 2, 168 - q[0] * 2, 8), q[1]); }); for (i = 0; i < 9; i++) at(140 + i * 65, 502, 0, 1, 1, function () { F('M0 -20L22 0L0 20L-22 0Z', lt(k, 12)); F('M0 -10L11 0L0 10L-11 0Z', '#fff0dc'); }); for (i = 0; i < 16; i++) { K('M70 ' + (424 + i * 10.5) + 'h-8M730 ' + (424 + i * 10.5) + 'h8', '#fff0dc', 2.4); }
  };
  BG.sports = function (g, m, r) {
    var h = m * 36 + 200, c = hsl(h, 38, 76), i, x; box(0, 0, W, 342, hsl(h, 30, 88)); for (i = 0; i < 9; i++) { x = i * 90 - 5; box(x, 0, 90, 298, i % 2 ? c : lt(c, 4)); box(x, 0, 4, 298, dk(c, 10)); box(x + 4, 0, 3, 298, lt(c, 9)); for (var j = 0; j < 4; j++) F(R(x + 26, 18 + j * 9, 38, 4, 2), dk(c, 9)); F(R(x + 72, 140, 7, 26, 3), dk(c, 13)); } box(0, 286, W, 12, dk(c, 8), .5);
    shelf(297, 14, '#e0b07c'); [120, 400, 680].forEach(function (q) { box(q, 311, 14, 34, '#a8744c'); }); planksV(r, 342, H, 50, hsl(34, 58, 74)); box(0, 338, W, 5, '#b57f52'); box(0, 343, W, 9, '#3a1f3a', .12); K('M0 392H800M400 392V600', '#ffffff', 6, .8); K(E(400, 500, 150, 70), '#ffffff', 6, .8); K('M-10 430H110V570H-10M810 430H690V570H810', hsl(h + 180, 60, 72), 6, .8);
  };
  BG.fruit = function (g, m, r) {
    var h = m * 36, i, c = hsl(h, 66, 70); planksV(r, 0, 300, 58, hsl(36, 46, 82)); box(0, 78, W, 16, '#3a1f3a', .14); for (i = 0; i < 14; i++) F('M' + (i * 60 - 6) + ' 0H' + (i * 60 + 54) + 'V66A30 17 0 0 1 ' + (i * 60 - 6) + ' 66Z', i % 2 ? '#fffaf0' : c); for (i = 0; i < 14; i++) if (i % 2) box(i * 60 - 6, 0, 60, 14, '#dccfe0', .6); else box(i * 60 - 6, 0, 60, 14, dk(c, 8), .7);
    shelf(249, 13, '#c58e5e'); box(0, 288, W, 14, '#a8744c'); box(0, 298, W, H - 298, '#dcae7c'); for (i = 0; i < 4; i++) { var y = 304 + i * 78; box(0, y, W, 70, i % 2 ? '#a9d694' : '#b8dfa2'); for (var k = 0; k < 40; k++) K('M' + n1(r() * W) + ' ' + n1(y + 12 + r() * 54) + 'q6 -8 12 0', '#93c67e', 2.2); box(0, y - 8, W, 10, '#c58e5e'); box(0, y - 8, W, 3, '#e0b07c'); box(0, y + 2, W, 7, '#3a1f3a', .12); } for (i = 0; i < 5; i++) box(i * 200 - 5, 298, 10, H, '#c58e5e');
  };
  BG.petshop = function (g, m, r) {
    var c = hsl(m * 36 + 140, 40, 85), i, j; paper(m, 342, c, 3); for (i = 0; i < 10; i++) for (j = 0; j < 4; j++) if ((i + j) % 2) at(i * 84 + 30, j * 84 + 44, (i * 5 + j) % 3 * .3 - .3, 1, 1, function () { F(E(0, 5, 10, 8), dk(c, 5)); F(E(-11, -5, 3.8, 5.4, -.4), dk(c, 5)); F(E(-4, -10, 3.8, 5.4), dk(c, 5)); F(E(4, -10, 3.8, 5.4), dk(c, 5)); F(E(11, -5, 3.8, 5.4, .4), dk(c, 5)); }); skirt(342, 16, '#fffaf0'); shelf(199, 13, '#d9a878');
    var a = hsl(m * 36 + 200, 34, 82); box(0, 342, W, H - 342, a); for (j = 0; j < 5; j++) for (i = 0; i < 15; i++) if ((i + j) % 2) box(i * 56 - 10, 342 + j * 56, 56, 56, lt(a, 8)); for (i = 0; i < 16; i++) box(i * 56 - 11, 342, 2, 260, dk(a, 6)); for (j = 0; j < 5; j++) box(0, 342 + j * 56, W, 2, dk(a, 6)); box(0, 342, W, 10, '#3a1f3a', .13);
  };
  BG.closet = function (g, m, r) {
    var c = hsl(30 + m % 5 * 5, 42 - m % 3 * 6, 78); planksV(r, 0, 380, 66, c); box(0, 0, W, 14, dk(c, 14)); box(0, 14, W, 10, '#3a1f3a', .1); box(262, 0, 12, 380, dk(c, 9)); box(274, 0, 7, 380, '#3a1f3a', .1); box(528, 0, 12, 380, dk(c, 9)); box(540, 0, 7, 380, '#3a1f3a', .1); shelf(379, 14, dk(c, 6));
    planksH(r, 393, H, 52, dk(c, 9)); box(0, 393, W, 12, '#3a1f3a', .16); F(R(120, 440, 560, 150, 70), '#3a1f3a', .1); F(R(118, 434, 560, 150, 70), hsl(m * 36 + 200, 36, 78)); K(R(134, 448, 528, 122, 58), '#fffaf0', 4, .8);
  };
  BG.bathroom = function (g, m, r) {
    var h = m * 36 + 180, c = hsl(h, 44, 86), i, j; box(0, 0, W, 382, dk(c, 8)); for (j = 0; j < 9; j++) for (i = 0; i < 18; i++) { F(R(i * 46 - 4, j * 46 - 20, 43, 43, 4), j === 5 ? hsl(h + 170, 50, 80) : (i * 5 + j * 3) % 11 === 0 ? dk(c, 4) : c); box(i * 46 + 2, j * 46 - 15, 12, 4, '#ffffff', .55); }
    shelf(205, 11, '#fffaf0'); box(0, 372, W, 12, '#fffaf0'); box(0, 381, W, 3, dk(c, 16)); var a = hsl(h + 20, 22, 84); box(0, 384, W, H - 384, a); for (j = 0; j < 6; j++) for (i = 0; i < 15; i++) at(i * 58 + (j % 2) * 29, 390 + j * 42, 0, 1, 1, function () { F('M0 -20L28 0L0 20L-28 0Z', lt(a, 7)); F('M0 -7L9 0L0 7L-9 0Z', dk(a, 9)); }); box(0, 384, W, 9, '#3a1f3a', .13);
    F(R(208, 474, 388, 108, 26), '#3a1f3a', .12); F(R(206, 468, 388, 108, 26), hsl(h + 170, 44, 78)); F(R(220, 482, 360, 80, 18), hsl(h + 170, 46, 85)); for (i = 0; i < 30; i++) K('M' + (232 + i * 11.6) + ' 466v-6M' + (232 + i * 11.6) + ' 578v6', hsl(h + 170, 44, 78), 4);
  };
  BG.workshop = function (g, m, r) {
    var c = hsl(m * 36 + 30, 34, 82), i, j, d = ''; box(0, 0, W, 330, c); for (i = 0; i < 27; i++) for (j = 0; j < 11; j++) d += O(i * 30 + 10, j * 30 + 16, 2.8); F(d, dk(c, 14)); box(0, 0, W, 9, dk(c, 16)); box(396, 0, 8, 330, dk(c, 9)); box(0, 316, W, 14, '#3a1f3a', .1);
    planksH(r, 330, H, 68, hsl(28 + m % 3 * 3, 48, 69)); box(0, 324, W, 12, '#a8744c'); box(0, 324, W, 3, '#d9a878'); box(0, 336, W, 10, '#3a1f3a', .12); for (i = 0; i < 26; i++) { var x = r() * W, y = 356 + r() * 236; K('M' + n1(x) + ' ' + n1(y) + 'q4 -7 9 -1t7 -2', '#f0cf98', 2.4); }
  };
  BG.party = function (g, m, r) {
    var h = (m * 36 + 330) % 360, i, j, c = hsl(h, 52, 88), a = hsl(h + 170, 46, 74); paper(m, 330, c); for (i = 0; i < 46; i++) at(r() * W, 60 + r() * 250, r() * 3, 1, 1, function () { F(R(-4, -2, 8, 4, 1), hsl(i * 67, 66, 78), .8); });
    K('M0 6' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (q) { return 'Q' + (q * 100 + 50) + ' 24 ' + (q * 100 + 100) + ' 6'; }).join(''), '#b59ac0', 2.4); for (i = 0; i < 16; i++) { j = i % 2; F('M' + (i * 50 + 5) + ' ' + (j ? 14 : 9) + 'L' + (i * 50 + 43) + ' ' + (j ? 9 : 14) + 'L' + (i * 50 + 25) + ' 42Z', hsl(h + i * 50, 58, 74)); }
    box(0, 334, W, H - 334, a); for (i = 0; i < 10; i++) box(i * 88, 334, 44, H - 334, lt(a, 7)); for (j = 0; j < 4; j++) box(0, 350 + j * 88, W, 44, '#ffffff', .22); box(0, 324, W, 10, dk(c, 16)); F('M0 332H800V344' + new Array(21).join('a20 11 0 0 1 -40 0') + 'Z', '#fffaf0'); box(0, 352, W, 6, '#3a1f3a', .08);
  };
})(typeof window !== 'undefined' ? window : globalThis);
