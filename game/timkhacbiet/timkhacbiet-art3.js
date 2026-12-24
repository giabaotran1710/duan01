/* Tìm điểm khác biệt — đồ vật trong nhà: nhà bếp, phòng đồ chơi, lớp học, phòng nhạc, dụng cụ thể thao, sạp trái cây, cửa hàng thú cưng,
   tủ quần áo, phòng tắm, xưởng đồ nghề. Bút vẽ (S, F, K, T...) giải thích ở timkhacbiet-art.js.
   Vùng mặc định của vật: 'table' (mặt bàn/kệ bếp), 'floor' (sàn), 'wall' (treo tường, tự có móc), 'shelf' (kệ). */
(function (root) {
  'use strict';
  var A = root.TKBArt, L = A.lib, def = A.def, hsl = A.hsl;
  var TAU = L.TAU, n1 = L.n1, dk = L.dk, lt = L.lt, O = L.O, E = L.E, R = L.R, Y = L.Y, lump = L.lump, starP = L.starP, leafP = L.leafP, F = L.F, K = L.K, I = L.I, S = L.S, T = L.T,
      at = L.at, shine = L.shine, halo = L.halo, bands = L.bands, eye = L.eye, blush = L.blush, mouth = L.mouth, spots = L.spots, flower5 = L.flower5, flagP = L.flagP, INK = L.INK,
      GR = L.GR, GD = L.GD, WD = L.WD, WL = L.WL, ST = L.ST, SL = L.SL, GOLD = L.GOLD, RED = L.RED, GLASS = L.GLASS, CREAM = L.CREAM;
  function lnc(c) { return dk(c(), 34); }
  function ngonP(x, y, r, n, rot) { var p = [], i, a; for (i = 0; i < n; i++) { a = (rot || 0) + i * TAU / n; p.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } return Y(p); }
  function hook(y) { K('M0 ' + (y + 8) + 'V' + y, SL, 2.4); S(O(0, y - 1, 3.4), GOLD, 1.2, null, '#7a4206', 1.5); }
  function hanger(y) { K('M0 ' + y + 'V' + (y - 3) + 'C6 ' + (y - 5) + ' 4 ' + (y - 11) + ' 0 ' + (y - 11) + 'Q-4 ' + (y - 11) + ' -4 ' + (y - 8), SL, 2.2); T('M-27 ' + (y + 9) + 'L0 ' + y + 'L27 ' + (y + 9), '#d9a66c', 2, WL); }
  function leafy(x, y, l, a, w) { S(leafP(x, y, l, a, w), GR, 1.8, null, GD, 1.6); K('M' + n1(x + Math.cos(a) * 2) + ' ' + n1(y + Math.sin(a) * 2) + 'L' + n1(x + Math.cos(a) * l * .75) + ' ' + n1(y + Math.sin(a) * l * .75), '#a4e07a', 1.3); }
  function gloss(x, y, h, w) { F(R(x, y, w || 3, h, (w || 3) / 2), '#ffffff', .6); }

  /* ===== nhà bếp ===== */
  def('pot', { w: 104, h: 64, zone: 'table', hue: [0, 360], sat: 50, lit: 50, vmax: 2, asym: true, pat: [1, 3], draw: function (o, c) {
    if (o.v === 0) { T('M-32 -8H-42V0H-32M32 -8H42V0H32', '#4a546e', 3.4, SL); } else S(R(28, -12, 31, 8.5, 4.2), '#4a546e', 2.4, null, SL, 1.8);
    S('M-32 -14H32V14Q32 23 23 23H-23Q-32 23 -32 14Z', c(), 5, function () { bands(o.p, -34, 34, -13, 24, 5, c(0, 6, 24), false, 1.4); });
    S(R(-35, -18, 70, 6.5, 3), c(0, 0, 8), 1.8, null, null, 1.9); S('M-32 -18C-26 -26 26 -26 32 -18Z', c(0, 0, 2), 2.4, null, null, 1.9); S(R(-6, -30, 12, 6.5, 3), '#4a546e', 1.6, null, SL, 1.7); gloss(-26, -8, 22, 3.4);
  } });
  def('pan', { w: 110, h: 64, zone: 'table', hue: [200, 230], sat: 12, lit: 28, low: true, asym: true, pat: [1, 3], draw: function (o, c) {
    S(R(18, -5.5, 49, 11, 5.5), '#a8693a', 2.6, function () { F(O(61, 0, 2), WL); }, WL);
    S(O(-8, 0, 30), c(0, 0, 8), 4); S(O(-8, 0, 24), c(0, 0, -4), 0, function () { F('M-32 -14C-26 -26 -8 -28 4 -22C-8 -22 -22 -16 -28 -4Z', c(0, 0, 8)); }, null, 1.4);
    var Q = [[-16, -7], [3, 5], [-13, 12]], i;
    for (i = 0; i < o.p; i++) { S(lump(Q[i][0] + 1, Q[i][1] + 1, 9.4, 7, 6, i, .6), '#ffffff', 2, null, '#6a7088', 1.3); S(O(Q[i][0] + 1, Q[i][1], 4.4), '#ffb52e', 1.4, null, '#b06a10', 1); F(O(Q[i][0] - .4, Q[i][1] - 1.4, 1.2), '#ffffff', .9); }
  } });
  def('kettle', { w: 86, h: 70, zone: 'table', hue: [0, 360], sat: 60, lit: 52, asym: true, pat: [2, 5], draw: function (o, c) {
    T('M-17 -12C-18 -40 18 -40 17 -12', '#4a546e', 4.4, SL);
    S('M-20 10C-34 6 -40 -4 -42 -17L-34 -19C-31 -8 -28 -4 -18 -4Z', c(0, 0, -6), 2.4);
    S('M-28 24C-34 -4 -18 -18 0 -18S34 -4 28 24Z', c(), 5.4); S('M-12 -16C-10 -22 10 -22 12 -16Q0 -12 -12 -16Z', c(0, 0, 8), 1.8, null, null, 1.8); S(O(0, -23, 3.8), GOLD, 1.4, null, '#7a4206', 1.6);
    var Q = [[-12, 7], [8, -4], [13, 13], [-2, 17], [-5, -7]];
    for (var i = 0; i < o.p; i++) F(O(Q[i][0], Q[i][1], 4.7), '#fff8ea');
    S(R(-30, 22, 60, 6.5, 3), '#4a546e', 1.8, null, SL, 1.8); F('M-22 6C-21 -4 -16 -10 -10 -13C-14 -6 -17 0 -18 8Z', '#ffffff', .5);
  } });
  def('jar', { w: 50, h: 66, zone: 'shelf', hue: [0, 360], sat: 60, lit: 50, vmax: 2, pat: [2, 5], draw: function (o, c) {
    S('M-16 -17H16C20 -12 21 -9 21 -4V24Q21 31 14 31H-14Q-21 31 -21 24V-4C-21 -9 -20 -12 -16 -17Z', '#e2f3fc', 0, function () { F('M13 -20H24V34H15Z', '#b9dcee'); }, '#2a4a78', 2);
    var Q = [[-9.5, 21], [8, 21.5], [-1, 9], [11, 6], [-11, 2]], i;
    for (i = 0; i < o.p; i++) { S(O(Q[i][0], Q[i][1], 6.4), hsl(o.h + 120 + i * 70, 82, 60), 2.4, null, hsl(o.h + 120 + i * 70, 60, 26), 1.4); F(O(Q[i][0] - 2, Q[i][1] - 2, 1.5), '#ffffff', .9); }
    F('M-17 -4Q-17 -10 -13 -13V22Q-17 20 -17 16Z', '#ffffff', .75);
    if (o.v === 0) S(R(-19, -27, 38, 11, 3), c(), 2.6, function () { K('M-12 -28V-14M-4 -28V-14M4 -28V-14M12 -28V-14', c(0, 0, -12), 1.5); }, null, 1.9);
    else { S('M-20 -16C-18 -30 18 -30 20 -16Z', c(), 3, null, null, 1.9); S(O(0, -29, 4), c(0, 0, 10), 1.4, null, null, 1.7); }
  } });
  def('plates', { w: 76, h: 50, zone: 'shelf', hue: [0, 360], sat: 55, lit: 60, pat: [2, 5], draw: function (o, c) {
    for (var i = 0; i < o.p; i++) { var y = 17 - i * 7.2, f = i % 2 ? '#fffaf0' : c(); S('M-33 ' + y + 'C-30 ' + (y - 6) + ' 30 ' + (y - 6) + ' 33 ' + y + 'C28 ' + (y + 7) + ' 14 ' + (y + 8) + ' 0 ' + (y + 8) + 'S-28 ' + (y + 7) + ' -33 ' + y + 'Z', dk(f, 12), 0, null, null, 1.7); F(E(0, y - .6, 31, 4.2), f); if (i === o.p - 1) { F(E(0, y - .6, 20, 2.4), dk(f, 8)); F(E(-1, y - .2, 18, 1.7), lt(f, 5)); } }
  } });
  def('toaster', { w: 80, h: 66, zone: 'table', hue: [0, 360], sat: 45, lit: 58, asym: true, pat: [0, 2], draw: function (o, c) {
    var X = [-13, 11], i;
    for (i = 0; i < o.p; i++) S('M' + (X[i] - 9) + ' -8V-23C' + (X[i] - 14) + ' -36 ' + (X[i] + 14) + ' -36 ' + (X[i] + 9) + ' -23V-8Z', '#d98d45', 0, function () { F('M' + (X[i] - 6) + ' -6V-22C' + (X[i] - 9) + ' -31 ' + (X[i] + 9) + ' -31 ' + (X[i] + 6) + ' -22V-6Z', '#fbd99a'); }, WL, 1.8);
    S(R(-27, 20, 11, 6, 2), '#4a546e', 0, null, SL, 1.6); S(R(15, 20, 11, 6, 2), '#4a546e', 0, null, SL, 1.6); S(R(29, -5, 10, 6, 2.6), '#4a546e', 1.4, null, SL, 1.7);
    S('M-31 22V-6Q-31 -18 -19 -18H17Q30 -18 30 -6V22Z', c(), 5, function () { F('M-34 12H34V26H-34Z', c(0, 0, -14)); }); for (i = 0; i < 2; i++) F(R(X[i] - 11, -17, 22, 3.4, 1.7), SL);
    gloss(-25, -10, 18); S(O(18, 5, 3.6), '#fffaf0', 0, null, null, 1.5); K('M18 5V2.6', lnc(c), 1.4);
  } });
  def('board', { w: 96, h: 50, zone: 'table', hue: [26, 36], sat: 45, lit: 55, asym: true, pat: [2, 5], draw: function (o, c) {
    S('M-36 -20H24Q32 -20 33 -10C36 -7 46 -8 48 0C46 8 36 7 33 10Q32 20 24 20H-36Q-44 20 -44 12V-12Q-44 -20 -36 -20Z', c(0, 0, 6), 4, function () { K('M-38 -13H-12M-2 -13H18M-36 14H4M12 15H22M-40 2H-34M22 4H28', c(-4, 0, -9), 1.8); }); F(O(41, 0, 3), WL);
    var Q = [[-26, 2], [-8, -6], [10, 4], [-12, 11], [18, -9]];
    for (var i = 0; i < o.p; i++) { S(O(Q[i][0], Q[i][1], 6.6), '#ff8f2e', 1.8, null, '#7a2f08', 1.5); F(O(Q[i][0], Q[i][1], 3.2), '#ffc27a'); K('M' + (Q[i][0] - 2) + ' ' + Q[i][1] + 'h4M' + Q[i][0] + ' ' + (Q[i][1] - 2) + 'v4', '#ff8f2e', 1); }
  } });
  def('eggbox', { w: 84, h: 52, zone: 'table', hue: [30, 45], sat: 30, lit: 70, low: true, pat: [3, 6], draw: function (o, c) {
    S(R(-39, -21, 78, 43, 8), c(), 4);
    var ORD = [0, 4, 2, 3, 1, 5], i, k, x, y;
    for (i = 0; i < 6; i++) { x = -25 + (i % 3) * 25; y = -9 + Math.floor(i / 3) * 19; S(O(x, y + 1, 9), c(0, 2, -20), 0, function () { F('M' + (x - 10) + ' ' + (y + 5) + 'Q' + x + ' ' + (y + 12) + ' ' + (x + 10) + ' ' + (y + 5) + 'V' + (y + 14) + 'H' + (x - 10) + 'Z', c(0, 2, -8)); }, null, 1.2); }
    for (i = 0; i < o.p; i++) { k = ORD[i]; x = -25 + (k % 3) * 25; y = -9 + Math.floor(k / 3) * 19; S('M' + x + ' ' + (y - 11) + 'C' + (x + 6) + ' ' + (y - 11) + ' ' + (x + 8.4) + ' ' + (y - 3) + ' ' + (x + 8) + ' ' + (y + 2) + 'C' + (x + 7) + ' ' + (y + 9) + ' ' + (x - 7) + ' ' + (y + 9) + ' ' + (x - 8) + ' ' + (y + 2) + 'C' + (x - 8.4) + ' ' + (y - 3) + ' ' + (x - 6) + ' ' + (y - 11) + ' ' + x + ' ' + (y - 11) + 'Z', k % 2 ? '#eab88a' : '#fff6e6', 2.8, null, WL, 1.6); shine(x - 3, y - 5, 1.8, 2.6, .4, .8); }
  } });
  def('utensils', { w: 96, h: 104, zone: 'wall', hue: [0, 360], sat: 55, lit: 50, pat: [2, 4], draw: function (o, c) {
    S(R(-45, -47, 90, 8.5, 4), ST, 2.4, null, SL); F(O(-38, -42.8, 1.8), SL); F(O(38, -42.8, 1.8), SL);
    var X = [-28, 8, -10, 26], i;
    for (i = 0; i < o.p; i++) at(X[i], -38, 0, 1, 1, function () {
      var k = c(i * 50), l = c(i * 50, 0, -33); K('M0 -1V8', SL, 2.4);
      if (i === 2) { K('M0 42C-11 50 -10 70 0 70S11 50 0 42C-5 50 -5 70 0 70S5 50 0 42', SL, 4.4); K('M0 42C-11 50 -10 70 0 70S11 50 0 42C-5 50 -5 70 0 70S5 50 0 42', ST, 1.7); }
      else { T('M0 40V50', ST, 2.4, SL); if (i === 0) S(E(0, 57, 7.5, 11), ST, 2.6, null, SL, 1.7); else if (i === 1) S('M-8 47H8L9 68Q0 71 -9 68Z', ST, 2.6, function () { K('M-4 51V64M0 51V64M4 51V64', SL, 1.6); }, SL, 1.7); else { S('M-10 54H10C10 68 -10 68 -10 54Z', ST, 2.6, null, SL, 1.7); S(E(0, 54, 10, 3), '#8d97ad', 0, null, SL, 1.5); } }
      S(R(-3.2, 7, 6.4, 35, 3), k, 2, null, l, 1.6); F(O(0, 11, 1.2), l);
    });
  } });
  def('mitt', { w: 50, h: 80, zone: 'wall', hue: [0, 360], sat: 65, lit: 52, asym: true, pat: [1, 3], draw: function (o, c) {
    hook(-38);
    S('M-14 28L-16 -10C-17 -36 14 -36 14 -10V-3C18 -11 28 -11 27 -1C26 10 20 17 14 19V28Z', c(), 4.4, function () { bands(o.p, -20, 30, -30, 28, 5, '#fff8ea', false, 1); K('M14 -3C13 4 14 10 14 19', c(0, 0, -20), 1.6); });
    S(R(-18, 25, 36, 11, 4), '#fff8ea', 2.6, function () { K('M-11 24V38M-4 24V38M4 24V38M11 24V38', '#d9cdb8', 1.4); }, null, 1.9);
  } });
  def('teapot', { w: 92, h: 66, zone: 'shelf', hue: [0, 360], sat: 45, lit: 60, asym: true, pat: [1, 4], draw: function (o, c) {
    T('M-24 -6C-44 -14 -44 18 -22 16', c(0, 0, -6), 4.6); S('M20 14C36 14 34 -8 46 -15L39 -19C28 -14 28 0 18 -1Z', c(0, 0, -3), 2.4);
    S('M-12 -15H12C24 -12 30 -2 29 8C28 20 18 27 0 27S-28 20 -29 8C-30 -2 -24 -12 -12 -15Z', c(), 5.4); S(R(-14, 24, 28, 5, 2.4), c(0, 0, -10), 0, null, null, 1.7);
    S('M-15 -14C-13 -22 13 -22 15 -14Q0 -10 -15 -14Z', c(0, 0, 8), 2, null, null, 1.8); S(O(0, -23, 3.8), GOLD, 1.2, null, '#7a4206', 1.6);
    var Q = [[-13, 4], [9, 11], [4, -6], [-6, 18]]; for (var i = 0; i < o.p; i++) flower5(Q[i][0], Q[i][1], 7.4, '#fff8ea', '#ff8f2e');
    F('M-24 2C-22 -6 -16 -10 -11 -11C-16 -6 -19 0 -20 7Z', '#ffffff', .5);
  } });

  /* ===== phòng đồ chơi ===== */
  def('robot', { w: 64, h: 100, zone: 'floor', hue: [180, 240], sat: 30, lit: 62, vmax: 2, pat: [1, 4], mood: true, draw: function (o, c) {
    if (o.v === 0) { T('M0 -45V-54', ST, 2, SL); S(O(0, -57, 4.6), RED, 1.6, null, '#5a0f1c', 1.7); }
    else { T('M-10 -45L-15 -53M10 -45L15 -53', ST, 2, SL); S(O(-15.5, -55, 3.8), GOLD, 1.2, null, '#7a4206', 1.6); S(O(15.5, -55, 3.8), GOLD, 1.2, null, '#7a4206', 1.6); }
    T('M-23 0L-29 14M23 0L29 14', ST, 5, SL); S('M-35 14H-24V20Q-24 26 -29.5 26T-35 20Z', c(0, 10, -12), 1.8, null, null, 1.7); S('M35 14H24V20Q24 26 29.5 26T35 20Z', c(0, 10, -12), 1.8, null, null, 1.7);
    T('M-11 28V36M11 28V36', ST, 6, SL); S('M-22 43C-22 34 -2 34 -2 43Z', c(0, 10, -12), 2.2, null, null, 1.8); S('M22 43C22 34 2 34 2 43Z', c(0, 10, -12), 2.2, null, null, 1.8);
    S(R(-6, -13, 12, 8, 1), ST, 0, null, SL, 1.7); S(R(-22, -8, 44, 37, 7), c(), 4.4); S(R(-15.5, -3.5, 31, 27, 4), c(0, 6, 14), 0, null, null, 1.5);
    var Q = [[-7.5, 3, '#ff4f5e'], [7.5, 3, '#ffc93c'], [-7.5, 16, '#3fce7a'], [7.5, 16, '#3f8ff0']], i;
    for (i = 0; i < o.p; i++) { S(O(Q[i][0], Q[i][1], 4.9), Q[i][2], 1.8, null, null, 1.5); F(O(Q[i][0] - 1.6, Q[i][1] - 1.7, 1.3), '#ffffff', .9); }
    S(R(-26, -37, 6, 14, 2.5), RED, 0, null, '#5a0f1c', 1.6); S(R(20, -37, 6, 14, 2.5), RED, 0, null, '#5a0f1c', 1.6);
    S(R(-21, -46, 42, 34, 9), c(0, 0, 8), 4); S(O(-9, -33, 6.6), '#ffffff', 0, null, null, 1.7); S(O(9, -33, 6.6), '#ffffff', 0, null, null, 1.7); F(O(-9, -32.6, 3.5), INK); F(O(9, -32.6, 3.5), INK); F(O(-10.2, -34, 1.2), '#ffffff'); F(O(7.8, -34, 1.2), '#ffffff');
    mouth(o.m || 0, 0, -21, 17);
  } });
  def('blocks', { w: 56, h: 100, zone: 'floor', hue: [0, 360], sat: 70, lit: 55, pat: [2, 4], draw: function (o, c) {
    for (var i = 0; i < o.p; i++) {
      var y = 28 - i * 22, x = i % 2 ? 3 : -2, k = i % 3, b = c(i * 85), l = c(i * 85, -10, -36);
      S(R(x - 11, y - 11, 22, 22, 3.6), b, 2.6, null, l, 1.9); F(R(x - 7, y - 7, 14, 14, 2.5), '#fff8ea');
      if (k === 0) F(O(x, y, 4.5), dk(b, 8)); else if (k === 1) F(Y([x - 5, y + 4, x, y - 5, x + 5, y + 4]), dk(b, 8)); else F(R(x - 4.3, y - 4.3, 8.6, 8.6, 1), dk(b, 8));
    }
  } });
  def('toytrain', { w: 130, h: 56, zone: 'floor', hue: [0, 360], sat: 70, lit: 52, asym: true, pat: [1, 3], draw: function (o, c) {
    var i, x;
    function wh(x, y, r) { S(O(x, y, r), '#4a546e', 1.6, null, '#14162a', 1.7); F(O(x, y, r * .42), GOLD); }
    for (i = 0; i < o.p; i++) {
      x = 4 - i * 30; K('M' + (x + 10) + ' 8H' + (x + 20), '#14162a', 3.4);
      F(O(x - 5, -7, 4), i % 2 ? RED : GOLD); F(O(x + 4, -8, 4.6), i % 2 ? '#58b84f' : '#58c8f0'); S(R(x - 12.5, -6, 25, 18, 3), c(70 + i * 70), 2.8, function () { F(R(x - 14, 0, 28, 4, 0), '#fff8ea'); }, c(70 + i * 70, -10, -34), 1.9);
      wh(x - 7, 16, 5.6); wh(x + 7, 16, 5.6);
    }
    S('M22 -10V-19L18 -25H34L30 -19V-10Z', '#4a546e', 1.8, null, '#14162a', 1.8); S(R(36, -27, 22, 22, 3), c(0, 0, 4), 2.6); S(R(40, -22, 13, 10, 1.8), GLASS, 0, null, null, 1.5); S(R(33, -31, 28, 6, 2.6), c(0, 0, -8), 1.6, null, null, 1.8);
    S(R(17, -9, 42, 21, 5), c(), 3.6, function () { F('M10 3H64V7H10Z', GOLD); }); S(O(18, 1, 4), '#fff0a0', 0, null, null, 1.5); S('M17 12H8L15 4Z', '#8d97ad', 0, null, SL, 1.6); wh(27, 15, 7.5); wh(48, 15, 7.5);
  } });
  def('drum', { w: 64, h: 64, zone: 'floor', hue: [0, 360], sat: 70, lit: 50, vmax: 2, pat: [3, 6], draw: function (o, c) {
    var n = o.p, k, d = '';
    S('M-28 -14H28V18C28 28 -28 28 -28 18Z', c(), 5, function () { for (k = 0; k <= n * 2; k++) d += (k ? 'L' : 'M') + n1(-27 + k * 54 / (n * 2)) + ' ' + (k % 2 ? 20 : -9); K(d, '#fff8ea', 2.8); });
    S('M-29 13C-29 25 29 25 29 13V19C29 31 -29 31 -29 19Z', GOLD, 1.6, null, '#7a4206', 1.7); S('M-29 -15V-9C-29 2 29 2 29 -9V-15Z', GOLD, 1.6, null, '#7a4206', 1.7); S(E(0, -15, 29, 7.5), '#fff8ea', 0, function () { F(E(2, -13.6, 24, 5.2), '#e9dcc4'); }, '#7a4206', 1.8);
    if (o.v === 1) { T('M-22 -32L4 -17M22 -32L-4 -17', '#d9a66c', 2.2, WL); S(O(-22.5, -32, 4), '#fff8ea', 1.2, null, WL, 1.5); S(O(22.5, -32, 4), '#fff8ea', 1.2, null, WL, 1.5); }
  } });
  def('spintop', { w: 52, h: 62, zone: 'floor', hue: [0, 360], sat: 75, lit: 55, pat: [2, 4], draw: function (o, c) {
    S(R(-2.6, -30, 5.2, 18, 2.4), '#d9a66c', 1.6, null, WL, 1.7); S(O(0, -30, 4), RED, 1.4, null, '#5a0f1c', 1.6);
    S('M-3 22H3L1 30H-1Z', ST, 0, null, SL, 1.6);
    S('M-25 -4C-22 -15 22 -15 25 -4C22 6 8 14 4 25H-4C-8 14 -22 6 -25 -4Z', c(), 4.4, function () { bands(o.p, -28, 28, -13, 24, 4.8, '#fff8ea', false, 2.4); });
  } });
  def('rockhorse', { w: 104, h: 84, zone: 'floor', hue: [0, 40], sat: 60, lit: 50, asym: true, pat: [1, 4], draw: function (o, c) {
    var i;
    T('M-48 20Q0 46 48 20', '#d9a66c', 4.6, WL); T('M-20 6L-27 29M20 6L27 29', c(0, 0, -8), 5); T('M-12 8L-14 32M12 8L14 32', c(0, 0, -2), 5);
    S('M-28 -6C-40 -8 -46 4 -44 16C-38 10 -34 8 -26 6Z', '#6e3d20', 2, null, WL, 1.8);
    S('M-30 0C-30 -14 -10 -13 4 -11C14 -10 18 -20 24 -32L27 -41L32 -35C40 -36 48 -30 49 -24C48 -19 42 -19 37 -21C35 -10 34 12 14 13H-16C-26 13 -30 8 -30 0Z', c(), 4);
    S('M25 -38C14 -34 14 -20 6 -12L14 -10C20 -16 24 -24 28 -34Z', '#6e3d20', 0, null, WL, 1.7);
    var Q = [[-20, 2], [2, 6], [-9, -5], [16, 1]]; for (i = 0; i < o.p; i++) F(O(Q[i][0], Q[i][1], 4.4), '#fff8ea');
    S('M-13 -13C-8 -20 6 -19 9 -11L7 -5H-11Z', RED, 2.2, null, '#5a0f1c', 1.7); eye(36, -29, 2.4); K('M44 -23H48', lnc(c), 1.5); K('M30 -22L42 -26', GOLD, 2.2);
  } });

  /* ===== lớp học ===== */
  def('globe', { w: 66, h: 88, zone: 'table', hue: [195, 215], sat: 70, lit: 52, asym: true, pat: [2, 4], draw: function (o, c) {
    S('M-19 41C-19 32 19 32 19 41Z', '#a8693a', 2.2, null, WL, 1.8); S(R(-2.6, 25, 5.2, 10, 1), '#a8693a', 0, null, WL, 1.7); T('M-6 26A31 31 0 1 1 27 -20', GOLD, 3.2, '#7a4206');
    var Q = ['M-18 -20C-10 -26 0 -22 -2 -14C-6 -12 -8 -6 -13 -8C-19 -10 -22 -16 -18 -20Z', 'M3 -8C10 -13 18 -8 15 0C12 6 10 12 6 12C3 6 0 0 3 -8Z', 'M-19 3C-13 0 -6 4 -8 9C-10 14 -13 17 -16 13C-20 10 -22 6 -19 3Z', 'M5 -26C11 -27 19 -22 18 -17C14 -14 8 -16 6 -19C3 -22 3 -25 5 -26Z'], i;
    S(O(0, -4, 24.5), c(), 6, function () { for (i = 0; i < o.p; i++) S(Q[i], '#6cc25f', 0, null, '#2a6b3a', 1.2); }); shine(-13, -16, 4.6, 2.6, -.7, .7); S(O(-3, 25, 3), GOLD, 0, null, '#7a4206', 1.5); S(O(20, -25.5, 3), GOLD, 0, null, '#7a4206', 1.5);
  } });
  def('backpack', { w: 66, h: 82, zone: 'floor', hue: [0, 360], sat: 65, lit: 50, vmax: 2, pat: [1, 3], draw: function (o, c) {
    T('M-9 -29C-9 -42 9 -42 9 -29', c(0, 0, -10), 3.6); S(R(-31, 2, 9, 25, 4), c(0, 0, -10), 2, null, null, 1.8); S(R(22, 2, 9, 25, 4), c(0, 0, -14), 2, null, null, 1.8);
    S('M-26 -10C-26 -26 -16 -32 0 -32S26 -26 26 -10V27Q26 36 17 36H-17Q-26 36 -26 27Z', c(), 5, function () { K('M-28 -1C-16 6 16 6 28 -1', c(0, 0, -18), 2); });
    S(o.v === 0 ? R(-18, 7, 36, 25, 7) : 'M-18 32V25C-18 4 18 4 18 25V32Z', c(0, 0, -5), 3, null, null, 1.8); K('M-11 14.500H11', c(0, 0, 24), 2.2); S(R(-2, 13, 4, 7, 1.6), GOLD, 0, null, '#7a4206', 1.3);
    var Q = [[-12, -16], [11, -15], [0, -6]];
    for (var i = 0; i < o.p; i++) { S(O(Q[i][0], Q[i][1], 5.3), hsl(o.h + 150 + i * 60, 84, 64), 1.4, null, null, 1.4); F(starP(5, 3.2, 1.5).replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, function (a, b, x, y) { return b + n1(+x + Q[i][0]) + ' ' + n1(+y + Q[i][1]); }), '#ffffff'); }
  } });
  def('crayons', { w: 60, h: 72, zone: 'table', hue: [40, 55], sat: 85, lit: 55, pat: [3, 6], draw: function (o, c) {
    for (var i = 0; i < o.p; i++) { var x = -18.5 + i * 7.3, k = hsl(i * 57 + 5, 84, 58), y = -27 - (i % 2) * 6; S('M' + (x - 3.4) + ' 6V' + y + 'L' + (x - 1.2) + ' ' + (y - 8) + 'H' + (x + 1.2) + 'L' + (x + 3.4) + ' ' + y + 'V6Z', k, 0, function () { F(R(x - 4, y + 3, 8, 3, 0), dk(k, 16)); F(R(x + 1, y, 3, 40, 0), dk(k, 10)); }, dk(k, 38), 1.4); }
    S('M-25 -8Q0 2 25 -8L23 31H-23Z', c(), 4, function () { F('M-28 6Q0 15 28 6V19Q0 28 -28 19Z', '#3f74dc'); }); at(0, 16, 0, 1, 1, function () { F(starP(5, 6, 2.8), '#ffffff'); });
  } });
  def('apple', { w: 46, h: 52, zone: 'table', hue: [0, 10], sat: 80, lit: 48, vmax: 2, asym: true, pat: [0, 2], draw: function (o, c) {
    T('M0 -9C0 -14 1 -18 4 -22', '#8a5230', 2.2, WL);
    for (var i = 0; i < o.p; i++) leafy(i ? -1 : 2, -13, 17, i ? -2.7 : -.45, 5.5);
    S('M0 -9C6 -14 22 -13 22 3C22 14 14 23 7 23C4 23 2 21.5 0 21.500S-4 23 -7 23C-14 23 -22 14 -22 3C-22 -13 -6 -14 0 -9Z', c(), 5, function () { F('M-8 -13Q0 -3 8 -13V-20H-8Z', c(0, 0, -16)); }); shine(-13, -2, 3, 5.5, .4, .7);
    if (o.v === 1) { S('M23 -5C16 -8 13 -4 15 0C10 1 10 7 15 8C14 12 18 14 23 12Z', '#fff4cf', 0, null, null, 1.6); }
  } });
  def('abacus', { w: 84, h: 72, zone: 'table', hue: [20, 34], sat: 50, lit: 42, pat: [2, 6], draw: function (o, c, r) {
    var j, i, n, y;
    F(R(-32, -24, 64, 50, 0), c(8, 0, 30));
    for (j = 0; j < 3; j++) { y = -13 + j * 14; K('M-31 ' + y + 'H31', '#5a6582', 1.8); n = j === 0 ? o.p : 2 + Math.floor(r() * 5); for (i = 0; i < n; i++) { S(E(-24 + i * 9.4, y, 4.2, 6), hsl(j * 120 + 10, 80, 58), 1.6, null, hsl(j * 120 + 10, 60, 22), 1.3); F(E(-25.4 + i * 9.4, y - 2.6, 1, 1.5), '#ffffff', .85); } }
    S(R(-38, -29, 76, 8.5, 2.4), c(0, 0, 6), 2.4); S(R(-38, 22, 76, 8.5, 2.4), c(0, 0, 4), 2.4); S(R(-39, -30, 9, 62, 2.6), c(0, 0, 8), 2.4); S(R(30, -30, 9, 62, 2.6), c(0, 0, 4), 2.4);
  } });
  def('palette', { w: 80, h: 60, zone: 'table', hue: [30, 40], sat: 45, lit: 62, asym: true, pat: [3, 6], draw: function (o, c) {
    S('M-37 2C-38 -18 -12 -28 10 -26C32 -24 40 -8 36 3C33 10 25 7 21 11C17 16 24 21 18 25C2 30 -36 24 -37 2ZM13 6A5 5 0 1 0 13.1 6Z', c(0, 0, 4), 0); F('M-36 8C-28 22 -4 28 19 24C14 30 -30 28 -36 8Z', c(-4, 0, -14)); F(O(13, 11, 5), WL);
    var Q = [[-24, -5], [-13, -16], [3, -18], [19, -11], [-20, 10], [-3, 14]];
    for (var i = 0; i < o.p; i++) { S(lump(Q[i][0], Q[i][1], 6.2, 5.2, 6, i, .58), hsl(i * 60 + 5, 84, 58), 1.8, null, hsl(i * 60 + 5, 60, 24), 1.2); shine(Q[i][0] - 2, Q[i][1] - 1.8, 1.7, 1, -.4, .85); }
  } });
  def('scissors', { w: 84, h: 44, zone: 'table', hue: [0, 360], sat: 70, lit: 50, vmax: 2, asym: true, draw: function (o, c) {
    var a = o.v === 0 ? .16 : .4, k;
    for (k = -1; k <= 1; k += 2) at(0, 0, k * a, 1, k, function () {
      S('M-4 -3.500C12 -5 32 -3 42 1.500C30 3.5 8 3.5 -4 3Z', '#d5deed', 0, function () { F('M-4 0C14 0 30 1 44 2V6H-6Z', '#9aa5bf'); }, SL, 1.7);
      T('M-4 0H-11', c(0, 0, -6), 4); K(E(-21, 1, 10.5, 7), LNx(c), 9.6); K(E(-21, 1, 10.5, 7), c(), 5.4); K('M-30 -3C-28 -6 -22 -7 -17 -5.6', c(0, 0, 24), 1.7);
    });
    S(O(0, 0, 3), GOLD, 0, null, '#7a4206', 1.5);
  } });
  function LNx(c) { return c(0, -10, -34); }
  def('chart', { w: 70, h: 82, zone: 'wall', hue: [0, 360], sat: 70, lit: 55, pat: [3, 5], draw: function (o, c, r) {
    var Q = [], i;
    for (i = 0; i < 5; i++) Q.push(12 + Math.floor(r() * 30));
    S(R(-30.5, -34, 61, 70, 3), '#fffdf6', 2.6, function () { K('M-30 14H30M-30 2H30M-30 -10H30', '#dfe5f2', 1.5); }, '#4a5478', 1.9);
    for (i = 0; i < o.p; i++) S(R(-18.5 + i * 9, 26 - Q[i], 7, Q[i], 1), c(i * 30), 1.6, null, c(i * 30, -10, -30), 1);
    K('M-22 -22V26H25', '#2b3044', 2.2); F(R(-14, -29, 30, 3, 1.5), '#aeb8d0'); S(O(0, -34, 3.6), RED, 1.2, null, '#5a0f1c', 1.5);
  } });

  /* ===== phòng nhạc ===== */
  def('guitar', { w: 60, h: 132, zone: 'floor', hue: [20, 36], sat: 65, lit: 46, pat: [1, 3], draw: function (o, c) {
    S('M-7 -73H7L8.5 -59H-8.500Z', '#6e3d20', 2, null, WL, 1.8); K('M-10 -70h3M-10 -65h3M7 -70h3M7 -65h3', '#5a6582', 2.6);
    S('M0 -9C12 -10 20 -4 19 6C18 14 26 18 26 34C26 50 14 57 0 57S-26 50 -26 34C-26 18 -18 14 -19 6C-20 -4 -12 -10 0 -9Z', c(4, 0, 6), 5);
    for (var i = o.p - 1; i >= 0; i--) K(O(0, 14, 9.4 + i * 3.4), i % 2 ? '#ffe9b8' : '#7a4420', 2.2); F(O(0, 14, 7.6), '#3a1f14');
    S(R(-4.5, -60, 9, 68, 1), '#8a5230', 0, function () { K('M-6 -50H6M-6 -41H6M-6 -32H6M-6 -23H6M-6 -14H6M-6 -5H6', '#e8c890', 1.3); }, WL, 1.7); S(R(-10, 38, 20, 5.5, 2), '#6e3d20', 0, null, WL, 1.5);
    K('M-2.4 -66V40M0 -66V40M2.4 -66V40', '#fff8ea', .8); shine(-18, 26, 2.6, 7, .3, .55);
  } });
  def('keyboard', { w: 120, h: 70, zone: 'floor', hue: [200, 240], sat: 15, lit: 24, low: true, pat: [2, 5], draw: function (o, c) {
    var k, i;
    T('M-46 4L-29 34M-29 4L-46 34M29 4L46 34M46 4L29 34', '#8d97ad', 2.6, SL);
    S(R(-57, -33, 114, 38, 5), c(0, 4, 10), 3.6); S(R(-51, -11, 102, 15, 1.5), '#ffffff', 0, function () { F('M-54 0H54V6H-54Z', '#d5deed'); for (k = 1; k < 10; k++) K('M' + (-51 + k * 10.2) + ' -12V6', '#7f8aa6', 1.3); [1, 2, 4, 5, 6, 8, 9].forEach(function (b) { F(R(-51 + b * 10.2 - 3.2, -13, 6.4, 10.5, 1.2), '#241730'); }); }, '#14162a', 1.5);
    for (i = 0; i < o.p; i++) { S(O(-44 + i * 11.5, -22, 4.6), hsl(i * 70 + 10, 84, 62), 1.4, null, '#14162a', 1.4); F(O(-45.4 + i * 11.5, -23.4, 1.2), '#ffffff', .85); }
    S(R(20, -28, 30, 11, 2), '#7fe0ff', 0, function () { K('M22 -20l5 -5l4 3l6 -4l5 4l6 -3', '#1f5a8c', 1.5); }, '#14162a', 1.5);
  } });
  def('trumpet', { w: 100, h: 50, zone: 'table', hue: [40, 50], sat: 85, lit: 55, asym: true, pat: [1, 3], line: '#7a3f06', draw: function (o, c) {
    T(R(-26, -3, 40, 17, 8), c(-4, 0, -6), 3.4);
    for (var i = 0; i < o.p; i++) { var x = -13 + i * 10; S(R(x - 3, -17, 6, 28, 2), c(0, 0, 4), 1.8, null, null, 1.5); S(R(x - 4.5, -22, 9, 5, 2.4), '#fff8ea', 0, null, null, 1.5); }
    S('M12 -5C26 -5 32 -10 38 -18Q46 0 38 18C32 10 26 5 12 4Z', c(), 3.6, function () { F('M36 -20Q44 0 36 20H50V-20Z', c(0, 0, 14)); }); S(R(-41, -4.2, 58, 8.4, 3.6), c(0, 0, 4), 2.6, null, null, 1.8); S('M-50 -5.500L-42 -3V3L-50 5.500Z', c(0, 0, -6), 0, null, null, 1.7);
  } });
  def('maracas', { w: 72, h: 72, zone: 'table', hue: [0, 360], sat: 75, lit: 55, pat: [2, 5], draw: function (o, c) {
    var Q = [[-5, -16], [5, -8], [-4, -3], [5, -20], [0, -11]], i, k;
    for (k = -1; k <= 1; k += 2) at(k * 13, 0, k * .35, 1, 1, function () { S(R(-3.2, 4, 6.4, 30, 3), '#d9a66c', 1.8, null, WL, 1.7); S(E(0, -10, 13, 16), c(k > 0 ? 40 : 0), 4, null, c(k > 0 ? 40 : 0, -10, -34)); for (i = 0; i < o.p; i++) F(O(Q[i][0], Q[i][1], 3.2), '#fff8ea'); S(R(-6, 4, 12, 4.5, 2), GOLD, 0, null, '#7a4206', 1.4); });
  } });
  def('musicnote', { w: 64, h: 72, zone: 'wall', hue: [260, 330], sat: 65, lit: 46, pat: [1, 3], draw: function (o, c) {
    var n = o.p, i, X = [-18, 0, 18], x, d = '', b, e = n - 1, k = c(0, 0, 8);
    for (i = 0; i < n; i++) { x = X[i]; d += 'M' + (x + 1) + ' ' + (20 - i * 4) + 'V' + (-22 - i * 4); }
    b = n === 1 ? 'M-19 -26C-14 -18 -2 -16 -5 0C-7 -7 -12 -9 -19 -10Z' : 'M' + (X[0] - .6) + ' -26L' + (X[e] + 2.6) + ' ' + (-26 - e * 4) + 'V' + (-17 - e * 4) + 'L' + (X[0] - .6) + ' -17Z';
    K(d, LNx(c), 3.2 + 4); K(b, LNx(c), 4); for (i = 0; i < n; i++) K(E(X[i] - 6, 22 - i * 4, 8, 6, -.4), LNx(c), 4);
    K(d, k, 3.2); F(b, k); for (i = 0; i < n; i++) { F(E(X[i] - 6, 22 - i * 4, 8, 6, -.4), k); F(E(X[i] - 8.5, 20.5 - i * 4, 2.6, 1.6, -.4), '#ffffff', .7); }
  } });
  def('metronome', { w: 56, h: 78, zone: 'table', hue: [18, 32], sat: 55, lit: 42, vmax: 2, pat: [3, 6], draw: function (o, c) {
    S('M-9 -35H9L23 31H-23Z', c(4, 0, 6), 4); S('M-6 -28H6L14 23H-14Z', CREAM, 0, null, null, 1.5);
    for (var i = 0; i < o.p; i++) { var y = -21 + i * 7.6, hw = n1(5 + (y + 28) * .12); K('M' + -hw + ' ' + n1(y) + 'H' + hw, '#7a4420', 2.6); }
    at(0, 18, o.v === 0 ? -.32 : .32, 1, 1, function () { K('M0 0V-44', SL, 3); S('M-6 -33H6L4.5 -24H-4.500Z', GOLD, 1.6, null, '#7a4206', 1.5); }); F(O(0, 18, 2.8), SL);
    S(R(-27.5, 28.5, 55, 9, 3), c(0, 0, -2), 2.4, null, null, 1.9);
  } });
  def('xylophone', { w: 104, h: 60, zone: 'floor', hue: [20, 32], sat: 45, lit: 40, pat: [4, 7], draw: function (o, c) {
    T('M-46 -9L46 -15M-46 18L46 10', c(4, 0, 8), 3.6);
    for (var i = 0; i < o.p; i++) { var x = -38 + i * 12, h = 36 - i * 2.8, y = n1(-13 - i * .5 + (36 - h) / 2 - 2), k = hsl(i * 45, 84, 62), l = hsl(i * 45, 60, 24); S(R(x - 5, y, 10, h, 3), k, 2.2, null, l, 1.7); F(O(x, y + 4, 1.5), l); F(O(x, n1(y + h - 4), 1.5), l); }
    T('M18 25L44 31', '#d9a66c', 2, WL); S(O(16, 24, 5), RED, 1.8, null, '#5a0f1c', 1.7);
  } });
  def('speaker', { w: 56, h: 92, zone: 'floor', hue: [200, 240], sat: 12, lit: 26, low: true, pat: [1, 3], draw: function (o, c) {
    S(R(-25, -43, 50, 86, 6), c(0, 4, 12), 4);
    var Q = [[8, 16], [-26, 10], [32, 6]];
    for (var i = 0; i < o.p; i++) { var y = Q[i][0], r = Q[i][1]; S(O(0, y, r), ST, 0, null, '#14162a', 1.7); S(O(0, y, r * .74), '#343a52', 0, function () { F(O(-r * .1, y - r * .12, r * .6), '#4a546e'); }, '#14162a', 1.2); F(O(0, y, r * .27), GOLD); }
    [[-20, -38], [20, -38], [-20, 38], [20, 38]].forEach(function (p) { F(O(p[0], p[1], 1.5), ST); });
  } });
  def('accordion', { w: 98, h: 64, zone: 'table', hue: [0, 360], sat: 70, lit: 48, pat: [4, 7], draw: function (o, c) {
    var n = o.p, k, w = 58 / n, x, m;
    for (k = 0; k < n; k++) { x = -29 + k * w; m = x + w / 2; S(Y([x, -21, m, -26, x + w, -21, x + w, 21, m, 26, x, 21]), k % 2 ? '#fff4dc' : c(0, 0, -8), 0, function () { F(Y([m, -30, x + w + 1, -24, x + w + 1, 24, m, 30]), k % 2 ? '#dcc8a4' : c(0, 0, -19)); }, null, 1.5); }
    S(R(-47, -28, 19, 56, 5), c(0, 0, 4), 3); S(R(-43.5, -23, 11, 46, 1.5), '#ffffff', 0, function () { K('M-44 -14H-31M-44 -5H-31M-44 4H-31M-44 13H-31', '#7f8aa6', 1.2); for (k = 0; k < 4; k++) F(R(-44, -16.5 + k * 9, 6, 5, 1), '#241730'); }, null, 1.5);
    S(R(28, -28, 19, 56, 5), c(0, 0, 4), 3); for (k = 0; k < 4; k++) S(O(37.5, -16 + k * 10.6, 3), '#fff8ea', 0, null, null, 1.2);
  } });
  def('tambourine', { w: 66, h: 66, zone: 'wall', hue: [20, 40], sat: 60, lit: 50, pat: [3, 6], draw: function (o, c) {
    K('M-18 18Q-26 22 -26 32M-18 18Q-20 26 -17 32', RED, 2.6);
    S(O(0, 0, 26), c(0, 0, 4), 4); S(O(0, 0, 18.5), CREAM, 0, function () { F(O(-3, -3, 18), '#ffffff'); }, null, 1.7);
    for (var i = 0; i < o.p; i++) { var a = -Math.PI / 2 + i * TAU / 6; at(Math.cos(a) * 22.5, Math.sin(a) * 22.5, a + Math.PI / 2, 1, 1, function () { S(E(0, 0, 6.8, 3.8), '#e6ecf8', 1.4, null, SL, 1.6); K('M-4 0H4', SL, 1.2); }); }
  } });
  def('headphones', { w: 72, h: 66, zone: 'table', hue: [0, 360], sat: 65, lit: 50, vmax: 2, pat: [0, 2], draw: function (o, c) {
    T('M-26 2C-26 -32 26 -32 26 2', c(0, 0, -8), 4.6); K('M-23 -8C-18 -22 0 -24 8 -20', c(0, 0, 14), 1.8);
    for (var k = -1; k <= 1; k += 2) { var x = k * 25; S(R(x - k * 9 - 3.5, 0, 7, 23, 3.4), '#3c4560', 0, null, '#14162a', 1.7); S(o.v === 0 ? R(x - 8, -4, 17, 31, 8) : O(x + k, 11.5, 12.5), c(), 3.6, function () { bands(o.p, x - 14, x + 14, -4, 27, 3.8, '#fff8ea', false, 0); }); }
  } });
  def('mic', { w: 50, h: 100, zone: 'floor', hue: [200, 240], sat: 10, lit: 30, low: true, pat: [2, 4], draw: function (o, c) {
    T('M0 2V40M0 38L-17 48M0 38L17 48', '#8d97ad', 2.6, SL); S('M-5 -18H5L3.5 8H-3.500Z', c(0, 4, 12), 2, null, null, 1.8);
    S(O(0, -29, 13), ST, 0, function () { F('M4 -44H16V-14H-6C8 -20 10 -32 4 -44Z', '#8d97ad'); bands(o.p, -14, 14, -42, -16, 2.8, '#4a546e', false, 1); K('M-6 -44V-14M0 -44V-14M6 -44V-14', '#8d97ad', 1); }, SL, 1.9); S(R(-9.5, -18.5, 19, 5, 2.2), GOLD, 0, null, '#7a4206', 1.6); shine(-5, -36, 3, 1.7, -.6, .8);
  } });

  /* ===== dụng cụ thể thao ===== */
  def('soccer', { w: 50, h: 50, zone: 'floor', hue: [0, 360], sat: 0, lit: 96, low: true, pat: [2, 5], line: '#241730', draw: function (o, c) {
    var Q = [[0, 0, 7], [0, -19.5, 7], [18.5, -6, 7], [11.5, 16, 7], [-11.5, 16, 7], [-18.5, -6, 7]], i, a;
    S(O(0, 0, 22), c(), 5, function () { for (i = 0; i < 5; i++) { a = -Math.PI / 2 + i * TAU / 5; K('M' + n1(Math.cos(a) * 6) + ' ' + n1(Math.sin(a) * 6) + 'L' + n1(Math.cos(a) * 14) + ' ' + n1(Math.sin(a) * 14), '#7f8aa6', 1.5); } for (i = 0; i < o.p; i++) F(ngonP(Q[i][0], Q[i][1], Q[i][2], 5, -Math.PI / 2 + (i ? Math.PI : 0)), '#2b2140'); });
  } });
  def('basketball', { w: 50, h: 50, zone: 'floor', hue: [20, 30], sat: 85, lit: 50, vmax: 2, line: '#4a1a08', draw: function (o, c) {
    S(O(0, 0, 22), c(0, 0, 6), 5, function () { at(0, 0, o.v === 1 ? .7 : 0, 1, 1, function () { K('M-24 0H24M0 -24V24M-17 -20C-6 -8 -6 8 -17 20M17 -20C6 -8 6 8 17 20', '#4a1a08', 2.2); }); }); shine(-11, -13, 5, 2.6, -.7, .6);
  } });
  def('racket', { w: 56, h: 112, zone: 'floor', hue: [0, 360], sat: 70, lit: 50, pat: [3, 5], draw: function (o, c) {
    S(R(-4.2, 14, 8.4, 41, 3.4), '#4a3040', 2, function () { K('M-6 24L6 20M-6 32L6 28M-6 40L6 36M-6 48L6 44', '#8a5a6a', 1.7); }, '#1a1020', 1.8);
    S('M-13 4Q0 10 13 4L4.5 19H-4.500Z', c(0, 0, -5), 1.8, null, null, 1.7); I(E(0, -22, 21, 29), function () { F(E(0, -22, 21, 29), '#eaf6ff', .6); var k; for (k = 0; k < 6; k++) K('M-22 ' + (-44 + k * 9) + 'H22', '#8d97ad', 1.3); var X = [0, -8, 8, -15, 15]; for (k = 0; k < o.p; k++) K('M' + X[k] + ' -52V8', '#4a5478', 2.4); });
    K(E(0, -22, 21, 29), LNx(c), 8.4); K(E(0, -22, 21, 29), c(), 4.4); K('M-20.5 -30C-18 -42 -10 -50 -2 -51.4', c(0, 0, 24), 1.7);
  } });
  def('trophy', { w: 64, h: 86, zone: 'shelf', hue: [42, 50], sat: 85, lit: 52, vmax: 2, pat: [1, 3], line: '#7a3f06', draw: function (o, c) {
    T(o.v === 0 ? 'M-20 -25C-36 -27 -34 -4 -15 -5M20 -25C36 -27 34 -4 15 -5' : 'M-20 -26H-31V-12L-16 -3M20 -26H31V-12L16 -3', c(-4, 0, -2), 3.2);
    S('M-5 5H5L8 20H-8Z', c(-4, 0, -4), 2, null, null, 1.8); S(R(-21, 27, 42, 13, 2.5), '#8a5230', 2.6, null, WL, 1.9); S(R(-13, 18, 26, 10, 2.4), c(-4, 0, -2), 2, null, null, 1.8); S(R(-9, 30.5, 18, 6, 1), GOLD, 0, null, '#7a4206', 1.2);
    S('M-22 -31H22C23 -6 12 9 0 9S-23 -6 -22 -31Z', c(0, 0, 4), 5); S(R(-24, -35, 48, 6.5, 3), c(4, 0, 12), 1.8, null, null, 1.8); F('M-17 -26C-17 -14 -14 -7 -9 -2C-12 -10 -13 -18 -12 -26Z', '#ffffff', .65);
    var Q = [[0, -12], [-10, -20], [11, -20]]; for (var i = 0; i < o.p; i++) at(Q[i][0], Q[i][1], 0, 1, 1, function () { S(starP(5, 6.6, 3), '#fff8d8', 0, null, null, 1.2); });
  } });
  def('medal', { w: 44, h: 84, zone: 'wall', hue: [0, 360], sat: 70, lit: 50, pat: [1, 3], draw: function (o, c) {
    hook(-44); S('M-14 -38H14V-6L0 3L-14 -6Z', c(), 3, function () { bands(o.p, -14, 14, -39, 6, 4.4, '#fff8ea', true); });
    S(O(0, 17, 17), '#f5b52e', 3.6, null, '#7a4206'); S(O(0, 17, 11.5), '#ffd85c', 0, null, '#c98a1a', 1.5); at(0, 17, 0, 1, 1, function () { S(starP(5, 7.5, 3.4), '#fff4c0', 0, null, '#a86a10', 1.2); });
  } });
  def('sneaker', { w: 92, h: 50, zone: 'floor', hue: [0, 360], sat: 70, lit: 52, asym: true, pat: [2, 5], draw: function (o, c) {
    S('M-41 14C-40 4 -41 -6 -39 -13C-34 -17 -28 -13 -22 -19L-13 -18C-6 -6 8 -2 24 0C36 2 43 7 43 14Z', c(), 4, function () { F('M22 -4C36 -2 46 6 48 18H24C28 10 28 4 22 -4Z', '#fff8ea'); F('M-44 -18H-31C-30 -4 -30 6 -28 18H-46Z', c(0, 0, -14)); K('M-26 10C-14 12 2 10 12 2', '#ffffff', 4); });
    S('M-43 13H44C45 19 42 22 38 22H-39C-43 22 -44 18 -43 13Z', '#ffffff', 2.4, function () { K('M-46 18H48', c(0, 0, 4), 1.8); }, null, 1.9);
    for (var i = 0; i < o.p; i++) { var x = -16 + i * 6.2, y = -13 + i * 3; K('M' + n1(x - 3) + ' ' + n1(y + 4) + 'L' + n1(x + 3) + ' ' + n1(y - 3), LNx(c), 4.6); K('M' + n1(x - 3) + ' ' + n1(y + 4) + 'L' + n1(x + 3) + ' ' + n1(y - 3), '#ffffff', 2.6); }
  } });
  def('dumbbell', { w: 100, h: 40, zone: 'floor', hue: [200, 240], sat: 12, lit: 28, low: true, pat: [1, 3], draw: function (o, c) {
    S(R(-45, -3.6, 90, 7.2, 3), ST, 2, function () { F('M-12 -5H12V5H-12Z', '#8d97ad'); }, SL, 1.8);
    for (var k = -1; k <= 1; k += 2) for (var i = 0; i < o.p; i++) { var x = k * (19 + i * 8.6); S(R(x - 4, -17 + i * 2.6, 8, 34 - i * 5.2, 2.6), c(0, 4, 14), 2, null, null, 1.8); }
  } });
  def('skateboard', { w: 100, h: 40, zone: 'floor', hue: [0, 360], sat: 75, lit: 52, pat: [1, 3], draw: function (o, c) {
    [[-29, -13], [29, -13], [-29, 13], [29, 13]].forEach(function (p) { S(R(p[0] - 6, p[1] - 4.5, 12, 9, 3), GOLD, 1.6, null, '#7a4206', 1.7); });
    S(R(-47, -12, 94, 24, 12), c(), 3.6, function () { bands(o.p, -47, 47, -14, 14, 5.2, '#fff8ea', true); }); [[-33, -5], [-25, -5], [-33, 5], [-25, 5], [33, -5], [25, -5], [33, 5], [25, 5]].forEach(function (p) { F(O(p[0], p[1], 1.3), LNx(c)); });
  } });
  def('cap', { w: 72, h: 44, zone: 'shelf', hue: [0, 360], sat: 70, lit: 50, asym: true, pat: [1, 3], draw: function (o, c) {
    S('M-28 15C-32 -30 26 -30 26 13C14 16 -10 17 -28 15Z', c(), 4.4, function () { bands(o.p, -28, 26, -24, 18, 5, '#fff8ea', true, 12); });
    S('M2 14C14 6 34 6 40 15C38 22 18 20 2 17Z', c(0, 0, -10), 2, null, null, 1.9); S(E(-1, -20, 4, 2.6), c(0, 0, -10), 0, null, null, 1.6);
  } });
  var PIN = 'M0 -41C9 -41 10 -32 8 -24C6 -17 6 -14 10 -5C15 6 15 24 8 40H-8C-15 24 -15 6 -10 -5C-6 -14 -6 -17 -8 -24C-10 -32 -9 -41 0 -41Z';
  def('bowlingpin', { w: 32, h: 86, zone: 'floor', hue: [0, 8], sat: 80, lit: 50, pat: [1, 3], line: '#3a2a4a', draw: function (o, c) {
    S(PIN, '#ffffff', 4.4, function () { for (var i = 0; i < o.p; i++) F('M-16 ' + (-17 + i * 7.5) + 'Q0 ' + (-14 + i * 7.5) + ' 16 ' + (-17 + i * 7.5) + 'v4.500Q0 ' + (-9.5 + i * 7.5) + ' -16 ' + (-12.5 + i * 7.5) + 'Z', c()); });
  } });
  def('shuttle', { w: 46, h: 58, zone: 'floor', hue: [0, 360], sat: 70, lit: 55, pat: [4, 7], draw: function (o, c) {
    var n = o.p, i, j;
    for (j = 0; j < n; j++) { i = j % 2 ? n - 1 - (j >> 1) : j >> 1; at(0, 14, (i - (n - 1) / 2) * (1.1 / (n - 1)), 1, 1, function () { S('M-2 -4C-7 -16 -8 -26 -4 -35Q0 -38 4 -35C8 -26 7 -16 2 -4Z', '#ffffff', 0, function () { F('M0 -40H10V0H0Z', '#d5deed'); }, '#4a5478', 1.5); K('M0 -5V-31', '#8d97ad', 1.2); }); }
    K('M-9 -8Q0 -4 9 -8', c(0, 0, 4), 2.2); S('M-9.5 12C-9.5 26 9.5 26 9.5 12Z', CREAM, 2.2, null, null, 1.8); S(R(-10.5, 7.5, 21, 6.5, 2.4), c(), 1.6, null, null, 1.7);
  } });
  def('pennant', { w: 88, h: 46, zone: 'wall', hue: [0, 360], sat: 75, lit: 50, asym: true, pat: [1, 3], draw: function (o, c) {
    S('M-38 -17L43 0L-38 17Z', c(), 3.6, function () { bands(o.p, -38, 42, -18, 18, 5, '#fff8ea', true); }); S(R(-42.5, -22, 5.5, 44, 2), '#d9a66c', 1.6, null, WL, 1.7);
  } });

  /* ===== sạp trái cây ===== */
  def('bananas', { w: 74, h: 60, zone: 'table', hue: [48, 56], sat: 90, lit: 58, pat: [2, 5], line: '#6b3f08', draw: function (o, c) {
    for (var i = 0; i < o.p; i++) at(-22, -16, -.35 + i * .26, 1, 1, function () { S('M-1 0C2 20 18 32 47 27C51 26 52 21 49 20C28 19 14 12 7 -3Z', c(i % 2 ? -4 : 0, 0, i % 2 ? -4 : 0), 0, function () { F('M-4 0C2 26 20 36 52 27L50 23C28 26 12 18 3 -4Z', c(-6, 0, -12)); }, null, 1.7); F(O(49, 23, 2.6), '#6b3f08'); });
    S('M-29 -21L-22 -26L-14 -17L-20 -10Z', '#8fae3a', 1.8, null, '#3a4a10', 1.7);
  } });
  def('grapes', { w: 54, h: 70, zone: 'table', hue: [270, 300], sat: 50, lit: 42, pat: [6, 10], draw: function (o, c) {
    T('M0 -20C0 -26 -2 -30 -5 -33', '#8a5230', 2.4, WL); leafy(2, -23, 20, -.3, 7);
    var Q = [[-10, -14], [2, -15], [13, -12], [-4, -4], [8, -3], [-15, -3], [2, 7], [-9, 8], [13, 7], [-3, 18], [8, 18]];
    for (var i = 0; i < o.p; i++) { S(O(Q[i][0], Q[i][1], 6.7), c(i % 2 ? 6 : 0, 0, i % 2 ? 9 : 4), 2.4, null, null, 1.6); F(O(Q[i][0] - 2.2, Q[i][1] - 2.4, 1.7), '#ffffff', .75); }
  } });
  def('watermelon', { w: 76, h: 50, zone: 'table', hue: [350, 360], sat: 80, lit: 55, vmax: 2, pat: [3, 7], line: '#0f3f26', draw: function (o, c) {
    var a = o.v === 0;
    S(a ? 'M-35 -10H35C34 13 18 25 0 25S-34 13 -35 -10Z' : 'M-35 -11C-12 -14 12 -14 35 -11L3 33Q0 36 -3 33Z', '#3f9f4c', 0, function () { K(a ? 'M-30 6l5 -3M-18 19l3 -5M0 26v-5M18 19l-3 -5M30 6l-5 -3' : 'M-26 4l4 -3M-14 19l4 -3M14 19l-4 -3M26 4l-4 -3', '#1f6b34', 2.6); });
    F(a ? 'M-30 -9H30C29 10 16 20 0 20S-29 10 -30 -9Z' : 'M-28 -9.500C-10 -12 10 -12 28 -9.500L0 28Z', '#eaf7c8'); I(a ? 'M-26.5 -9H26.500C25.5 8 14 17 0 17S-25.5 8 -26.5 -9Z' : 'M-24.5 -9C-10 -11 10 -11 24.5 -9L0 24Z', function () { F('M-40 -20H40V40H-40Z', c(0, 0, 4)); F('M8 -20H40V40H-6C10 24 14 2 8 -20Z', c(0, 0, -7)); });
    var Q = [[-12, -2], [0, 4], [12, -2], [-6, 11], [6, 11], [-18, -5], [18, -5]];
    for (var i = 0; i < o.p; i++) { F('M' + Q[i][0] + ' ' + (Q[i][1] - 5) + 'C' + (Q[i][0] + 4.5) + ' ' + Q[i][1] + ' ' + (Q[i][0] + 3.6) + ' ' + (Q[i][1] + 5) + ' ' + Q[i][0] + ' ' + (Q[i][1] + 5) + 'S' + (Q[i][0] - 4.5) + ' ' + Q[i][1] + ' ' + Q[i][0] + ' ' + (Q[i][1] - 5) + 'Z', '#2a1420'); F(E(Q[i][0] - 1, Q[i][1] + .5, .8, 1.5), '#ffffff', .7); }
  } });
  def('berries', { w: 66, h: 52, zone: 'table', hue: [0, 8], sat: 80, lit: 50, pat: [2, 5], line: '#5a0f1c', draw: function (o, c) {
    var Q = [[-15, -6], [2, -9], [16, -5], [-6, 1], [10, 2]], i, x, y;
    for (i = 0; i < o.p; i++) { x = Q[i][0]; y = Q[i][1]; S('M' + x + ' ' + (y - 7) + 'C' + (x + 6) + ' ' + (y - 9) + ' ' + (x + 11) + ' ' + (y - 4) + ' ' + (x + 8) + ' ' + (y + 3) + 'Q' + (x + 5) + ' ' + (y + 10) + ' ' + x + ' ' + (y + 12) + 'Q' + (x - 5) + ' ' + (y + 10) + ' ' + (x - 8) + ' ' + (y + 3) + 'C' + (x - 11) + ' ' + (y - 4) + ' ' + (x - 6) + ' ' + (y - 9) + ' ' + x + ' ' + (y - 7) + 'Z', c(0, 0, 4), 2.6, null, null, 1.6); S('M' + (x - 7) + ' ' + (y - 6) + 'L' + (x - 2) + ' ' + (y - 8) + 'L' + x + ' ' + (y - 12) + 'L' + (x + 2) + ' ' + (y - 8) + 'L' + (x + 7) + ' ' + (y - 6) + 'Q' + x + ' ' + (y - 1) + ' ' + (x - 7) + ' ' + (y - 6) + 'Z', GR, 0, null, GD, 1.2); F(O(x - 3, y + 1, 1), '#ffe9a0'); F(O(x + 3, y + 2, 1), '#ffe9a0'); }
    S('M-31 5H31L28 25H-28Z', '#5fb0ea', 3, function () { F('M-34 9H34V13H-34Z', '#a4d8fa'); K('M-18 4L-16 26M0 4V26M18 4L16 26', '#2f78b8', 1.8); }, '#1a3a6a', 1.9);
  } });
  def('pineapple', { w: 52, h: 92, zone: 'table', hue: [38, 46], sat: 80, lit: 50, pat: [3, 5], line: '#6b3408', draw: function (o, c) {
    var n = o.p, i, j, d;
    for (j = 0; j < n; j++) { i = j % 2 ? n - 1 - (j >> 1) : j >> 1; d = i - (n - 1) / 2; at(0, -10, d * .42, 1, 1, function () { var h = -36 + Math.abs(d) * 5; S('M-6 2C-8 -10 -4 ' + (h + 8) + ' 0 ' + h + 'C4 ' + (h + 8) + ' 8 -10 6 2Z', d ? '#3f9f4c' : '#63c057', 0, function () { F('M0 ' + (h - 2) + 'C8 -20 8 -8 4 4H0Z', d ? '#2a7a3e' : '#3f9f4c'); }, GD, 1.7); }); }
    S('M0 -10C14 -10 19 2 19 16C19 32 12 43 0 43S-19 32 -19 16C-19 2 -14 -10 0 -10Z', c(0, 0, 4), 5, function () { for (i = -5; i <= 5; i++) { K('M' + (i * 9 - 24) + ' -14L' + (i * 9 + 24) + ' 46M' + (i * 9 + 24) + ' -14L' + (i * 9 - 24) + ' 46', c(-10, 0, -15), 1.7); } });
  } });
  def('orange', { w: 54, h: 54, zone: 'table', hue: [26, 34], sat: 95, lit: 55, pat: [6, 9], line: '#7a2f08', draw: function (o, c) {
    S(O(0, 0, 24), c(), 3.4); F(O(0, 0, 19.6), '#fff4d8');
    var n = o.p, k, a, b, m;
    for (k = 0; k < n; k++) { a = -Math.PI / 2 + k * TAU / n; b = a + TAU / n; m = (a + b) / 2; F('M' + n1(Math.cos(m) * 3) + ' ' + n1(Math.sin(m) * 3) + 'L' + n1(Math.cos(a + .11) * 16.5) + ' ' + n1(Math.sin(a + .11) * 16.5) + 'Q' + n1(Math.cos(m) * 19.8) + ' ' + n1(Math.sin(m) * 19.8) + ' ' + n1(Math.cos(b - .11) * 16.5) + ' ' + n1(Math.sin(b - .11) * 16.5) + 'Z', c(4, 0, 6)); F(E(Math.cos(m) * 11, Math.sin(m) * 11, 2.4, 1.1, m), c(10, 0, 20)); }
  } });
  def('carrots', { w: 72, h: 62, zone: 'table', hue: [22, 30], sat: 90, lit: 55, pat: [2, 4], line: '#7a2f08', draw: function (o, c) {
    for (var i = 0; i < o.p; i++) at(-14 + i * 10, -14, -.5 + i * .3, 1, 1, function () { [-.6, .6, 0].forEach(function (a) { S(leafP(0, 1, 18, -1.57 + a, 3.6), a ? GR : '#6fc85f', 0, null, GD, 1.5); }); S('M-7 -1C-4 -4 4 -4 7 -1C7 12 3 30 0 41C-3 30 -7 12 -7 -1Z', c(), 2.6, function () { K('M-7 9H-1M1 17H6M-5 24H0', c(-6, 0, -16), 1.7); }, null, 1.8); });
  } });
  def('cherries', { w: 52, h: 58, zone: 'table', hue: [348, 358], sat: 80, lit: 42, pat: [1, 3], draw: function (o, c) {
    var Q = [[-12, 14], [10, 16], [-1, 21]], i;
    leafy(3, -22, 21, -.35, 7);
    for (i = 0; i < o.p; i++) T('M2 -22Q' + n1(Q[i][0] * .4) + ' -6 ' + Q[i][0] + ' ' + (Q[i][1] - 7), '#7fae3a', 1.7, GD);
    for (i = 0; i < o.p; i++) { S(O(Q[i][0], Q[i][1], 9.4), c(0, 0, 6), 3, null, null, 1.9); F(O(Q[i][0] - 3.2, Q[i][1] - 3.4, 2.2), '#ffffff', .8); }
  } });
  def('corn', { w: 44, h: 92, zone: 'table', hue: [46, 54], sat: 90, lit: 55, pat: [3, 5], line: '#6b3f08', draw: function (o, c) {
    var n = o.p, w = 24 / n, j, k;
    S('M0 -38C10 -38 13 -18 13 -2C13 14 8 28 0 28S-13 14 -13 -2C-13 -18 -10 -38 0 -38Z', c(-6, 0, -12), 0, function () { for (j = 0; j < 12; j++) for (k = 0; k < n; k++) F(R(-12 + k * w + .7, -36 + j * 5.7 + .5, w - 1.4, 4.7, 1.9), c(0, 0, (j + k) % 3 ? 5 : 11)); });
    S('M-2 43C-24 34 -22 4 -15 -13C-14 6 -6 16 1 24Z', '#63b84f', 3, function () { K('M-16 4C-14 20 -8 30 -2 40', '#a4e07a', 1.6); }, GD, 1.9); S('M2 43C24 34 22 4 15 -13C14 6 6 16 -1 24Z', '#4fa04a', 3, function () { K('M16 4C14 20 8 30 2 40', '#8fd06a', 1.6); }, GD, 1.9);
  } });
  def('pear', { w: 44, h: 62, zone: 'table', hue: [70, 85], sat: 60, lit: 55, vmax: 2, asym: true, draw: function (o, c) {
    T('M0 -15C0 -20 2 -24 5 -28', '#8a5230', 2.2, WL); if (o.v === 1) leafy(2, -20, 17, -.4, 5.5);
    S('M0 -18C8 -18 10 -11 10 -5C11 1 18 5 18 14C18 24 9 28 0 28S-18 24 -18 14C-18 5 -11 1 -10 -5C-10 -11 -8 -18 0 -18Z', c(), 5, function () { [[4, 2], [9, 14], [-3, 18], [-8, 6], [2, 11]].forEach(function (p) { F(O(p[0], p[1], 1), c(-20, 0, -16)); }); }); shine(-9, 9, 2.8, 6, .35, .7);
  } });

  /* ===== cửa hàng thú cưng ===== */
  def('fishbowl', { w: 70, h: 68, zone: 'shelf', hue: [0, 40], sat: 90, lit: 55, pat: [1, 3], line: '#1f3f78', draw: function (o, c) {
    var Q = [[-8, 8, 1], [10, -3, -1], [2, 18, 1]], i, k, B = 'M-16 -25C-32 -16 -34 12 -18 27Q0 32 18 27C34 12 32 -16 16 -25Z';
    S(B, '#e2f6ff', 0, function () {
      F('M-40 -11Q-20 -15 0 -11T40 -11V40H-40Z', '#5cc0f0'); F('M12 -16C26 0 22 18 10 32H40V-16Z', '#3a9fdc'); F('M-40 24Q-20 19 0 23T40 22V40H-40Z', '#f0c98a'); [[-14, 25, '#ff8f9f'], [-4, 27, '#8f7ae8'], [6, 25, '#ffd85c'], [14, 27, '#6fd08a']].forEach(function (p) { F(O(p[0], p[1], 2.6), p[2]); }); K('M-20 25C-24 16 -16 10 -20 2M20 25C24 18 16 12 20 6', '#2f9f5a', 2.6);
      for (i = 0; i < o.p; i++) at(Q[i][0], Q[i][1], 0, Q[i][2], 1, function () { k = c(i * 20); S('M-6 0L-14 -6Q-11 0 -14 6Z', dk(k, 8), 0, null, '#5a1a08', 1.3); S('M9 0C6 -7 -4 -7 -8 0C-4 7 6 7 9 0Z', k, 2, null, '#5a1a08', 1.4); F(O(4.5, -1, 1.5), INK); });
    }, null, 2);
    F('M-22 -14C-28 -4 -27 8 -21 16C-24 4 -23 -6 -17 -16Z', '#ffffff', .8); S(E(0, -25, 17, 4), '#e2f6ff', 0, null, null, 1.8);
  } });
  def('birdcage', { w: 62, h: 96, zone: 'wall', hue: [40, 50], sat: 70, lit: 52, pat: [4, 7], line: '#6b3408', draw: function (o, c) {
    K(O(0, -44, 4.5), '#6b3408', 5); K(O(0, -44, 4.5), c(0, 0, 4), 2); F('M-25 30V-8C-24 -44 24 -44 25 -8V30Z', '#fff4d8', .55);
    T('M-14 13H14', '#a8693a', 2, WL); S('M-10 3L-18 9L-8 10Z', '#58a8f0', 0, null, '#1a3a78', 1.4); S('M-9 6C-9 -2 -2 -3 1 -6C3 -12 13 -11 12 -3C12 8 4 13 -2 12C-6 12 -9 10 -9 6Z', '#6fc0ff', 2.6, function () { F(E(5, 8, 6, 5), '#ffe884'); }, '#1a3a78', 1.6); S('M12 -5L17 -2L11 0Z', '#ff9d2e', 0, null, '#7a2f08', 1.2); F(O(7.5, -4.5, 1.7), INK); F(O(7, -5.2, .6), '#ffffff');
    var n = o.p, k, x, y;
    for (k = 0; k < n; k++) { x = -23 + k * 46 / (n - 1); y = -9 - Math.sqrt(Math.max(0, 625 - x * x)) * .97; K('M' + n1(x) + ' ' + n1(y) + 'V30', '#6b3408', 3.6); K('M' + n1(x) + ' ' + n1(y) + 'V30', c(0, 0, 8), 1.7); }
    T('M-25 30V-8C-24 -43 24 -43 25 -8V30', c(), 2.2); S(R(-28.5, 28, 57, 9, 3.4), c(), 2.6, null, null, 1.9);
  } });
  def('petbowl', { w: 64, h: 40, zone: 'floor', hue: [0, 360], sat: 70, lit: 52, pat: [3, 6], draw: function (o, c) {
    var Q = [[-12, -8], [0, -9], [12, -8], [-6, -13.5], [6, -13.5], [0, -18.5]], i;
    S(E(0, -6, 25, 5), c(0, 0, -16), 0, null, null, 1.8); for (i = 0; i < o.p; i++) S(O(Q[i][0], Q[i][1], 5.2), '#b06a38', 1.8, null, WL, 1.5);
    S('M-26 -6Q0 1 26 -6C27 4 30 10 30 15Q0 21 -30 15C-30 10 -27 4 -26 -6Z', c(), 4); S('M-6 5H6C6 1 12 2 10.5 6C13 9 8 11.5 6 9H-6C-8 11.5 -13 9 -10.5 6C-12 2 -6 1 -6 5Z', '#fff8ea', 0, null, null, 1.2);
  } });
  def('bone', { w: 62, h: 28, zone: 'floor', hue: [36, 44], sat: 40, lit: 90, low: true, line: '#5a3a24', draw: function (o, c) {
    S('M-15 -4.500H15C13 -13 25 -16 26 -7C33 -8 33 8 26 7C25 16 13 13 15 4.500H-15C-13 13 -25 16 -26 7C-33 8 -33 -8 -26 -7C-25 -16 -13 -13 -15 -4.500Z', c(), 2.8); K('M-10 -1H4', '#ffffff', 1.8);
  } });
  def('yarn', { w: 52, h: 48, zone: 'floor', hue: [0, 360], sat: 70, lit: 55, pat: [2, 5], draw: function (o, c) {
    T('M8 17C18 24 26 24 25 16', c(), 1.8);
    S(O(0, 0, 18.5), c(), 4.4, function () { for (var i = 0; i < o.p; i++) at(0, 0, i * .750, 1, 1, function () { K(E(0, 5, 20, 8.5), c(0, 0, -19), 2.5); K('M-15 -9Q0 -16 14 -10', c(0, 0, 14), 1.6); }); });
  } });
  def('doghouse', { w: 96, h: 92, zone: 'floor', hue: [0, 40], sat: 55, lit: 48, pat: [2, 4], draw: function (o, c) {
    var i, y, h;
    S('M-36 -10L0 -40L36 -10V41H-36Z', c(4, 0, 10), 0, function () { K('M-38 1H38M-38 11H38M-38 21H38M-38 31H38', c(0, 0, -8), 1.7); F('M22 -20H40V46H22Z', '#5a1030', .18); });
    S('M0 -46L48 -5L42 3L0 -31L-42 3L-48 -5Z', '#d0503a', 0, function () { for (i = 0; i < o.p; i++) { y = -9 - i * 8.5; h = 48 * (y + 46) / 41; K('M' + n1(-h - 4) + ' ' + y + 'l14 10M' + n1(h + 4) + ' ' + y + 'l-14 10', '#8a2a20', 2.6); } }, '#4a1210');
    S('M-15 41V16C-15 -4 15 -4 15 16V41Z', '#4a2618', 0, function () { F('M-4 4C10 4 10 20 10 44H20V0Z', '#2e1610'); }, null, 1.9); S(R(-12, -15, 24, 8, 2), CREAM, 0, null, null, 1.5); K('M-7 -11H7', '#a8693a', 2);
  } });
  def('scratchpost', { w: 58, h: 102, zone: 'floor', hue: [0, 360], sat: 55, lit: 52, pat: [4, 7], draw: function (o, c) {
    S(R(-27, 38, 54, 11, 4), c(), 2.8); S(R(-11, -38, 22, 78, 1), '#e8c890', 0, function () { F('M5 -40H12V44H5Z', '#c79a5a'); for (var i = 0; i < o.p; i++) K('M-13 ' + (32 - i * 9.5) + 'Q0 ' + (36 - i * 9.5) + ' 13 ' + (32 - i * 9.5), '#94632e', 3.2); }, WL, 1.9);
    S(R(-25, -46, 50, 10.5, 4.5), c(0, 0, 4), 2.6); K('M19 -36V-18', SL, 1.5); S(O(19, -13, 5.4), RED, 1.8, null, '#5a0f1c', 1.6); F(O(17.2, -15, 1.4), '#ffffff', .85);
  } });

  /* ===== tủ quần áo ===== */
  def('shirt', { w: 80, h: 90, zone: 'wall', hue: [0, 360], sat: 55, lit: 58, vmax: 2, pat: [2, 5], draw: function (o, c) {
    hanger(-38);
    S(o.v === 1 ? 'M-10 -30L-27 -25C-33 -14 -37 2 -39 17L-28 20L-22 -4V38Q0 41 22 38V-4L28 20L39 17C37 2 33 -14 27 -25L10 -30Q0 -20 -10 -30Z' : 'M-10 -30L-27 -25L-37 -6L-26 0L-22 -8V38Q0 41 22 38V-8L26 0L37 -6L27 -25L10 -30Q0 -20 -10 -30Z', c(), 4, function () { K('M-22 -8Q-23 -14 -20 -20M22 -8Q23 -14 20 -20', c(0, 0, -17), 1.7); K('M4 -22V42', c(0, 0, -15), 1.7); });
    S('M-10 -31L0 -22L-7 -14L-14 -28Z', '#fffaf0', 0, null, null, 1.6); S('M10 -31L0 -22L7 -14L14 -28Z', '#fffaf0', 0, null, null, 1.6);
    for (var i = 0; i < o.p; i++) S(O(0, -11 + i * 10.8, 3.2), '#fffaf0', 0, null, null, 1.4);
  } });
  def('dress', { w: 72, h: 98, zone: 'wall', hue: [0, 360], sat: 60, lit: 55, pat: [2, 6], draw: function (o, c) {
    hanger(-44);
    S('M-13 -36H-8Q0 -24 8 -36H13C13 -26 16 -20 14 -10C20 6 30 24 32 40C26 47 20 41 14 45S2 41 -4 45S-14 41 -20 45S-30 45 -32 40C-30 24 -20 6 -14 -10C-16 -20 -13 -26 -13 -36Z', c(), 4.4, function () { K('M-8 -6C-12 12 -16 28 -18 48M8 -6C12 12 16 28 18 48', c(0, 0, -11), 1.8); });
    var Q = [[-8, 1], [8, 6], [-16, 22], [1, 19], [17, 27], [-5, 34]]; for (var i = 0; i < o.p; i++) F(O(Q[i][0], Q[i][1], 4.6), '#fff8ea');
    S('M-15 -13Q0 -9 15 -13V-7Q0 -3 -15 -7Z', c(0, 0, -16), 0, null, null, 1.5); S('M0 -8L-7 -13V-3ZM0 -8L7 -13V-3Z', c(0, 0, 18), 0, null, null, 1.3);
  } });
  def('sweater', { w: 88, h: 84, zone: 'wall', hue: [0, 360], sat: 50, lit: 50, pat: [1, 3], draw: function (o, c) {
    hanger(-38);
    S('M-11 -30L-29 -24C-36 -10 -40 8 -43 25L-31 29L-24 2V36H24V2L31 29L43 25C40 8 36 -10 29 -24L11 -30Q0 -21 -11 -30Z', c(), 4.2, function () { bands(o.p, -46, 46, -22, 32, 6, '#fff4dc', false, 0); K('M-24 2Q-25 -8 -21 -16M24 2Q25 -8 21 -16', c(0, 0, -18), 1.7); });
    S(R(-24.5, 32, 49, 7.5, 2.5), c(0, 0, -8), 0, function () { K('M-18 30V42M-12 30V42M-6 30V42M0 30V42M6 30V42M12 30V42M18 30V42', c(0, 0, -20), 1.4); }, null, 1.8); T('M-10 -30Q0 -20 10 -30', c(0, 0, -8), 2.8);
  } });
  def('hat', { w: 86, h: 46, zone: 'shelf', hue: [36, 46], sat: 60, lit: 66, pat: [1, 3], line: '#6b3f08', draw: function (o, c) {
    S('M-42 11C-40 2 -22 2 0 2S40 2 42 11C40 20 20 20 0 20S-40 20 -42 11Z', c(), 3, function () { K('M-34 14C-20 18 20 18 34 14M-30 8Q0 3 30 8', c(-4, 0, -14), 1.7); });
    S('M-21 9C-24 -14 -14 -22 -6 -19Q0 -16 6 -19C14 -22 24 -14 21 9Q0 14 -21 9Z', c(0, 0, 3), 4.2, function () { K('M-18 -8Q0 -4 18 -8M-14 -14Q0 -10 14 -14', c(-4, 0, -12), 1.5); F('M-26 -1Q0 5 26 -1V8Q0 14 -26 8Z', c(150, 0, -20)); });
    var X = [-13, 13, 0]; for (var i = 0; i < o.p; i++) { F(O(X[i], X[i] ? 4 : 5.5, 7.6), '#7a3a5a'); flower5(X[i], X[i] ? 4 : 5.5, 7.2, '#ffffff', '#ff8f2e'); }
  } });
  def('socks', { w: 64, h: 74, zone: 'wall', hue: [0, 360], sat: 70, lit: 55, asym: true, pat: [1, 3], draw: function (o, c) {
    K('M-31 -33Q0 -30 31 -33', SL, 2);
    for (var k = -1; k <= 1; k += 2) { var x = k * 13 - 3; S('M' + (x - 8) + ' -30H' + (x + 8) + 'V10C' + (x + 9) + ' 15 ' + (x + 22) + ' 14 ' + (x + 21) + ' 24C' + (x + 20) + ' 32 ' + (x + 10) + ' 33 ' + (x + 3) + ' 32C' + (x - 6) + ' 31 ' + (x - 9) + ' 24 ' + (x - 8) + ' 16Z', c(), 3, function () { for (var i = 0; i < o.p; i++) F(R(x - 10, -20 + i * 9, 22, 4.8, 0), '#fff8ea'); F(E(x + 21, 24, 7, 10), c(0, 0, -17)); F(E(x - 8, 26, 7, 8), c(0, 0, -17)); }, null, 1.9); S(R(x - 9.5, -33, 19, 7, 2.4), c(0, 0, -8), 1.6, null, null, 1.7); S(R(x - 2.6, -38, 5.2, 10, 1.5), '#e8c890', 0, null, WL, 1.4); }
  } });
  def('boots', { w: 76, h: 72, zone: 'floor', hue: [16, 30], sat: 50, lit: 34, asym: true, pat: [1, 3], draw: function (o, c) {
    for (var k = 0; k < 2; k++) {
      var x = -29 + k * 27; S('M' + x + ' -31H' + (x + 18) + 'V8C' + (x + 20) + ' 13 ' + (x + 33) + ' 11 ' + (x + 33) + ' 24H' + x + 'Z', c(k * 4, 0, 8), 4); S('M' + (x - 1) + ' 22H' + (x + 34) + 'V29H' + (x + 12) + 'L' + (x + 10) + ' 27V29H' + (x - 1) + 'Z', '#3a2030', 0, null, '#1a1020', 1.7); S(R(x - 1.5, -35, 21, 7, 2.5), c(k * 4, 0, 18), 1.6, null, null, 1.7);
      for (var i = 0; i < o.p; i++) { S(R(x, -23 + i * 10.5, 18, 5, 1), GOLD, 0, null, '#5a3408', 1.3); F(R(x + 7, -22 + i * 10.5, 4, 3, .5), '#5a3408'); }
    }
  } });
  def('scarf', { w: 52, h: 104, zone: 'wall', hue: [0, 360], sat: 70, lit: 50, pat: [2, 4], draw: function (o, c) {
    var Yy = [-22, -6, 10, 26], i, s;
    hook(-48);
    [[3, 1, 36], [-17, 0, 44]].forEach(function (q) { var x = q[0], b = q[2]; for (s = 0; s < 4; s++) K('M' + (x + 1.8 + s * 3.6) + ' ' + (b - 1) + 'v8', LNx(c), 3); for (s = 0; s < 4; s++) K('M' + (x + 1.8 + s * 3.6) + ' ' + (b - 1) + 'v7', c(0, 0, 8), 1.3); S(R(x, -42, 14.5, b + 42, 1.5), c(0, 0, q[1] ? -5 : 2), 2.8, function () { for (i = 0; i < o.p; i++) F(R(x - 1, Yy[i], 18, 5.4, 0), '#fff4dc'); }, null, 1.9); });
    S('M-19 -40C-18 -48 18 -48 19 -40C18 -34 -18 -34 -19 -40Z', c(0, 0, -4), 2.2, null, null, 1.9);
  } });
  def('tie', { w: 38, h: 92, zone: 'wall', hue: [0, 360], sat: 65, lit: 45, pat: [2, 4], draw: function (o, c) {
    hook(-46);
    S('M-5 -28H5C7 -8 12 14 13 30L0 43L-13 30C-12 14 -7 -8 -5 -28Z', c(0, 0, 4), 3.6, function () { for (var i = 0; i < o.p; i++) { var y = -13 + i * 13; F('M-16 ' + (y + 5) + 'L16 ' + (y - 8) + 'V' + (y - 3) + 'L-16 ' + (y + 10) + 'Z', '#fff4dc'); } }); S('M-8.5 -39H8.500L5 -27H-5Z', c(0, 0, 0), 2.4, null, null, 1.9);
  } });
  def('handbag', { w: 68, h: 66, zone: 'shelf', hue: [0, 360], sat: 60, lit: 46, vmax: 2, pat: [2, 5], draw: function (o, c) {
    T(o.v === 0 ? 'M-16 -8C-16 -32 16 -32 16 -8' : 'M-18 -7C-18 -21 -2 -21 -2 -7M2 -7C2 -21 18 -21 18 -7', c(0, 0, -8), 3.6);
    S('M-26 -9H26C29 4 32 18 30 26Q29 30 25 30H-25Q-29 30 -30 26C-32 18 -29 4 -26 -9Z', c(0, 0, 4), 4.6);
    var Q = [[-19, 18], [19, 18], [-7, 23], [7, 23], [0, 15]]; for (var i = 0; i < o.p; i++) S(O(Q[i][0], Q[i][1], 4), '#ffd6e6', 0, null, null, 1.2);
    S('M-27 -10H27C28 -2 24 8 16 9H-16C-24 8 -28 -2 -27 -10Z', c(0, 0, -5), 2.6, null, null, 1.9); S(R(-4.5, 4, 9, 9, 2.5), GOLD, 1.6, null, '#7a4206', 1.6);
  } });
  def('sunglasses', { w: 72, h: 32, zone: 'shelf', hue: [0, 360], sat: 70, lit: 45, vmax: 2, draw: function (o, c) {
    T('M-27 -6L-34 -10M27 -6L34 -10', c(), 2.6); T('M-6 -3Q0 -7 6 -3', c(), 2.4);
    for (var k = -1; k <= 1; k += 2) { var x = k * 16; S(o.v === 0 ? O(x, 1, 12) : 'M' + (x - 13) + ' -9H' + (x + 13) + 'L' + (x + 11) + ' 6Q' + (x + 9) + ' 11 ' + (x + 4) + ' 11H' + (x - 4) + 'Q' + (x - 9) + ' 11 ' + (x - 11) + ' 6Z', c(0, 0, 4), 0); I(o.v === 0 ? O(x, 1, 8.8) : 'M' + (x - 9.6) + ' -5.800H' + (x + 9.6) + 'L' + (x + 8) + ' 5Q' + (x + 7) + ' 8 ' + (x + 4) + ' 8H' + (x - 4) + 'Q' + (x - 7) + ' 8 ' + (x - 8) + ' 5Z', function () { F(R(x - 14, -14, 28, 28, 0), '#2a2f55'); F(Y([x - 12, 10, x - 12, 2, x - 2, -10, x + 4, -10]), '#5f78c8'); F(Y([x - 4, 12, x + 7, -10, x + 9, -10, x - 1, 12]), '#5f78c8'); }); }
  } });

  /* ===== phòng tắm ===== */
  def('toothcup', { w: 46, h: 80, zone: 'shelf', hue: [0, 360], sat: 55, lit: 62, pat: [1, 3], draw: function (o, c) {
    var Q = [[-6, -.22, 205], [6, .26, 350], [0, .04, 130]];
    for (var i = 0; i < o.p; i++) at(Q[i][0], 0, Q[i][1], 1, 1, function () { var k = hsl(Q[i][2], 80, 60), l = hsl(Q[i][2], 60, 24); S(R(-2.6, -38, 5.2, 42, 2), k, 1.6, null, l, 1.5); S(R(-3.2, -50, 4, 13, 1.8), k, 0, null, l, 1.5); S(R(.6, -49, 6, 11, 1.5), '#ffffff', 0, function () { K('M0 -45.500H8M0 -42H8', '#a9b6d0', 1.1); }, l, 1.4); });
    S('M-15 -10H15L12 27H-12Z', c(), 4, function () { F('M-18 2H18V8H-18Z', c(0, 0, 18)); }); S(R(-16, -12.5, 32, 5, 2.3), c(0, 0, 10), 1.4, null, null, 1.7);
  } });
  def('soap', { w: 62, h: 50, zone: 'shelf', hue: [0, 360], sat: 55, lit: 70, pat: [2, 5], draw: function (o, c) {
    S('M-30 11H30C28 21 18 23 0 23S-28 21 -30 11Z', '#a9d8ee', 3, null, '#1f3f78', 1.9); S(R(-21, -4, 42, 17, 8), c(), 4); K('M-8 3H8', c(0, 0, -16), 2);
    var Q = [[-10, -11, 6], [6, -15, 5.4], [16, -7, 4.8], [-2, -24, 4.8], [-17, -23, 4.4]];
    for (var i = 0; i < o.p; i++) { F(O(Q[i][0], Q[i][1], Q[i][2] + 1.5), '#2f5f9f'); F(O(Q[i][0], Q[i][1], Q[i][2]), '#eafaff'); F('M' + (Q[i][0] + Q[i][2] * .9) + ' ' + Q[i][1] + 'A' + Q[i][2] * .9 + ' ' + Q[i][2] * .9 + ' 0 0 1 ' + Q[i][0] + ' ' + (Q[i][1] + Q[i][2] * .9) + 'Q' + (Q[i][0] + Q[i][2] * .4) + ' ' + (Q[i][1] + Q[i][2] * .4) + ' ' + (Q[i][0] + Q[i][2] * .9) + ' ' + Q[i][1] + 'Z', '#ffb8dc'); F(E(Q[i][0] - 1.7, Q[i][1] - 1.9, 1.7, 1.1, -.6), '#7fd0ff'); }
  } });
  def('towel', { w: 80, h: 92, zone: 'wall', hue: [0, 360], sat: 55, lit: 60, pat: [1, 3], draw: function (o, c) {
    var i; for (i = 0; i < 8; i++) K('M' + (-24 + i * 6.9) + ' 41v7', LNx(c), 3.6); for (i = 0; i < 8; i++) K('M' + (-24 + i * 6.9) + ' 41v6.5', c(0, 0, 10), 1.7);
    S(R(-28, -38, 56, 80, 2.5), c(), 4.6, function () { F('M-30 -40H30V-26H-30Z', c(0, 0, -10)); K('M-14 -26V10M8 -26V6', c(0, 0, -9), 1.8); for (i = 0; i < o.p; i++) F(R(-30, 9 + i * 9.8, 60, 5, 0), '#fff8ea'); });
    S(R(-41, -43.5, 82, 7, 3.4), ST, 1.8, null, SL, 1.8); S(O(-39, -40, 4.6), '#e6ecf8', 1.6, null, SL, 1.7); S(O(39, -40, 4.6), '#e6ecf8', 1.6, null, SL, 1.7);
  } });
  def('rubberduck', { w: 66, h: 56, zone: 'floor', hue: [48, 54], sat: 95, lit: 58, vmax: 2, asym: true, line: '#7a3f06', draw: function (o, c) {
    S('M-34 -8C-28 0 -20 0 -8 -2C-2 -4 -2 -8 -1 -12C2 -30 28 -28 26 -8C26 -4 22 0 20 3C26 12 18 25 0 25H-12C-30 25 -36 8 -34 -8Z', c(), 5); S('M-22 6C-16 2 -4 2 2 7C0 16 -14 19 -21 13L-17 11Z', c(-4, 0, -9), 2, null, null, 1.7);
    S('M23 -13C30 -14 36 -12 37 -8C35 -3 28 -2 22 -4Z', '#ff8f2e', 1.6, function () { K('M22 -8H37', '#a8480e', 1.3); }, '#8a2f08', 1.7); F(E(12, -3, 3.6, 2.2), '#ff8f6f', .6);
    if (o.v === 0) eye(15, -13, 3.2); else { K('M0 -15H8', INK, 2.2); S(R(7, -19, 11, 8.5, 3.5), '#2a2f55', 0, null, INK, 1.4); S(R(19, -19, 7, 8.5, 3), '#2a2f55', 0, null, INK, 1.4); F(E(10.5, -16.5, 1.8, 1.1, -.5), '#8fa8f0'); }
  } });
  def('shampoo', { w: 38, h: 88, zone: 'shelf', hue: [0, 360], sat: 60, lit: 55, vmax: 2, pat: [1, 3], draw: function (o, c) {
    if (o.v === 0) { S(R(-3, -41, 6, 11, 1), '#e6ecf8', 0, null, SL, 1.6); S('M-6 -48H8C13 -48 14 -45 14 -41H10Q10 -43 7 -43H-6Z', '#e6ecf8', 1.4, null, SL, 1.7); S(R(-8, -36, 16, 6, 2), '#e6ecf8', 1.4, null, SL, 1.6); }
    else S('M-9 -31L-7 -43H7L9 -31Z', c(0, 0, 16), 2.4, null, null, 1.9);
    S('M-8 -32H8C15 -30 15 -24 15 -18V32Q15 38 9 38H-9Q-15 38 -15 32V-18C-15 -24 -15 -30 -8 -32Z', c(), 4.2); S(R(-11, -12, 22, 34, 4), '#fffaf0', 0, function () { for (var i = 0; i < o.p; i++) F(R(-8, -4.5 + i * 8.6, 16, 5, 1.5), c(0, 0, -6)); }, null, 1.5); gloss(-11.5, -26, 11, 2.8); F(O(0, 29.5, 2.8), c(0, 0, 20));
  } });
  def('mirror', { w: 78, h: 92, zone: 'wall', hue: [36, 46], sat: 60, lit: 55, vmax: 2, pat: [3, 6], line: '#6b3408', draw: function (o, c) {
    var a = o.v === 0, i, t, A6 = [-90, -30, 30, 90, 150, 210];
    S(a ? E(0, 0, 31, 39) : R(-31, -39, 62, 78, 10), c(), 4.2); S(a ? E(0, 0, 22.5, 30.5) : R(-22.5, -30.5, 45, 61, 5), '#a9d8ee', 0, function () { F(Y([-30, 40, -30, -6, 6, -40, 24, -40]), '#d8f2ff'); F(Y([-16, 40, 26, -20, 34, -20, -6, 40]), '#d8f2ff'); }, null, 1.7);
    for (i = 0; i < o.p; i++) { t = A6[i] * Math.PI / 180; S(O(Math.cos(t) * 26.8, Math.sin(t) * 34.8, 4.2), '#fff6c8', 1.4, null, null, 1.5); }
  } });
  def('sponge', { w: 58, h: 42, zone: 'shelf', hue: [48, 56], sat: 85, lit: 62, pat: [3, 7], line: '#6b3f08', draw: function (o, c) {
    S('M-25 -6H25C28 0 24 4 26 9C27 15 24 17 20 17H-20C-24 17 -27 15 -26 9C-24 4 -28 0 -25 -6Z', c(), 3.8); S('M-26 -5C-28 -10 -26 -15 -21 -15H21C26 -15 28 -10 26 -5Q0 -1 -26 -5Z', '#3fb868', 2.4, function () { K('M-18 -11h3M-8 -9h3M2 -11h3M12 -9h3', '#1f7a42', 1.8); }, GD, 1.9);
    var Q = [[-16, 3], [-3, 8], [11, 3], [18, 10], [-10, 11.5], [3, 1], [-20, 10.5]]; for (var i = 0; i < o.p; i++) { F(E(Q[i][0], Q[i][1], 3.7, 3), c(-8, 0, -25)); F(E(Q[i][0] + .6, Q[i][1] + .8, 2.4, 1.7), c(-6, 0, -14)); }
  } });
  def('toiletroll', { w: 50, h: 66, zone: 'shelf', hue: [0, 360], sat: 30, lit: 94, low: true, pat: [1, 3], line: '#4a5478', draw: function (o) {
    S('M-19 -24H19V14C19 22 -19 22 -19 14Z', '#ffffff', 4.2, function () { for (var i = 0; i < o.p; i++) F('M-22 ' + (-14 + i * 9.8) + 'Q0 ' + (-6 + i * 9.8) + ' 22 ' + (-14 + i * 9.8) + 'v4.800Q0 ' + (-1.2 + i * 9.8) + ' -22 ' + (-9.2 + i * 9.8) + 'Z', hsl(o.h, 72, 64)); });
    S('M3 17V33l3 -2.500l3 2.500l3 -2.500l3 2.500l3.5 -2.500V12C16 16 10 17 3 17Z', '#ffffff', 2.4, null, null, 1.7); S(E(0, -25, 19, 6.5), '#eef2fa', 0, function () { K(E(0, -25, 12.5, 4.2), '#c9d2e6', 1.4); }, null, 1.8); S(E(0, -25, 6.2, 2.4), '#b9804a', 0, null, WL, 1.4);
  } });
  def('comb', { w: 78, h: 32, zone: 'shelf', hue: [0, 360], sat: 65, lit: 55, pat: [6, 10], draw: function (o, c) {
    var n = o.p, k, x; for (k = 0; k < n; k++) { x = n1(-30 + k * 60 / (n - 1)); S('M' + (x - 2) + ' -7V10Q' + x + ' 14 ' + (x + 2) + ' 10V-7Z', c(0, 0, -5), 0, null, null, 1.4); }
    S('M-36 -5C-37 -12 -33 -14 -28 -14H28C33 -14 37 -12 36 -5Z', c(), 2.6); K('M-28 -10.500H16', c(0, 0, 20), 1.7);
  } });
  def('hairdryer', { w: 80, h: 72, zone: 'shelf', hue: [0, 360], sat: 65, lit: 55, asym: true, pat: [1, 3], draw: function (o, c) {
    K('M-8 33C-14 42 -30 42 -33 33', SL, 2.6);
    S('M-10 -2H8L1 33Q0 37 -4 37H-9Q-13 37 -13 33Z', c(0, 0, -7), 3); S(R(-6, 9, 7, 9, 2), '#fff8ea', 0, null, null, 1.4);
    S('M14 -20L37 -23V1L14 -2Z', '#4a546e', 2.6, null, SL, 1.9); S('M-12 -26C0 -27 12 -24 20 -21V-1C12 2 0 5 -12 4C-32 3 -32 -25 -12 -26Z', c(), 4.2, function () { bands(o.p, -20, 22, -28, 6, 4.6, '#fff8ea', true); }); S(O(-16, -11, 8), c(0, 0, 14), 0, function () { K('M-26 -14H-6M-26 -10.500H-6M-26 -7H-6', c(0, 0, -16), 1.5); }, null, 1.6);
  } });
  def('slippers', { w: 72, h: 44, zone: 'floor', hue: [0, 360], sat: 60, lit: 62, pat: [1, 3], draw: function (o, c) {
    for (var k = -1; k <= 1; k += 2) { var x = k * 16; S('M' + x + ' -19C' + (x + 15) + ' -19 ' + (x + 13) + ' 0 ' + (x + 11) + ' 8C' + (x + 10) + ' 24 ' + (x - 10) + ' 24 ' + (x - 11) + ' 8C' + (x - 13) + ' 0 ' + (x - 15) + ' -19 ' + x + ' -19Z', c(0, 0, -14), 0); F(E(x, 9, 7.5, 10), c(0, -10, 14)); S('M' + (x - 13.5) + ' 2C' + (x - 16) + ' -16 ' + (x - 8) + ' -20.5 ' + x + ' -20.500S' + (x + 16) + ' -16 ' + (x + 13.5) + ' 2Q' + x + ' -5 ' + (x - 13.5) + ' 2Z', c(), 3.2, function () { bands(o.p, x - 14, x + 14, -22, 4, 4, '#fff8ea', true, 0); }); }
  } });
  def('bucket', { w: 60, h: 66, zone: 'floor', hue: [0, 360], sat: 65, lit: 55, vmax: 2, pat: [1, 3], draw: function (o, c) {
    T('M-22 -14C-20 -44 20 -44 22 -14', ST, 2, SL); S(E(0, -16, 23, 5.5), c(0, 0, -18), 0, null, null, 1.9);
    if (o.v === 1) S('M-18 -14C-20 -22 -10 -26 -7 -21C-4 -31 8 -30 9 -22C14 -26 20 -20 17 -13Q0 -8 -18 -14Z', '#ffffff', 2.8, null, '#3f5a8c', 1.7);
    S('M-23 -16Q0 -6 23 -16L17.5 24Q17 28 12 28H-12Q-17 28 -17.5 24Z', c(), 4.6, function () { bands(o.p, -26, 26, -12, 28, 5, '#fff8ea', false, 2); }); S(O(-21, -12, 2.8), ST, 0, null, SL, 1.5); S(O(21, -12, 2.8), ST, 0, null, SL, 1.5);
  } });
  def('laundry', { w: 72, h: 72, zone: 'floor', hue: [30, 45], sat: 45, lit: 60, pat: [2, 4], line: WL, draw: function (o, c) {
    S('M-26 -12C-28 -28 -14 -32 -8 -26C-2 -34 10 -28 8 -12Z', '#6fb0f0', 3, function () { K('M-16 -24q4 6 2 14M-4 -26q4 8 2 16', '#3f7fc8', 1.8); }, '#1a3a6a', 1.9); S('M2 -12C2 -24 12 -28 18 -23C26 -24 28 -16 25 -12Z', '#ff9db8', 2.6, null, '#7a1a44', 1.9);
    S('M-30 -14H30L25 30Q24 33 21 33H-21Q-24 33 -25 30Z', c(), 4.6, function () { K('M-22 -14L-18 34M-10 -14L-8 34M2 -14V34M14 -14L11 34M25 -14L20 34', c(0, 0, -9), 1.7); bands(o.p, -34, 34, -14, 34, 4.8, c(-6, 4, -20), false, 1.4); }); S(R(-32.5, -18.5, 65, 8.5, 3.6), c(0, 0, 6), 2.2, null, null, 1.9); F(R(-8, -6, 16, 6, 3), WL);
  } });

  /* ===== xưởng đồ nghề ===== */
  def('hammer', { w: 52, h: 98, zone: 'wall', hue: [0, 360], sat: 70, lit: 48, vmax: 2, asym: true, draw: function (o, c) {
    S(R(-4, -30, 8, 46, 2), '#e0b074', 2, null, WL, 1.8); S('M-6 12H6L7 42Q7 46 3 46H-3Q-7 46 -7 42Z', c(0, 0, 4), 2.6, function () { K('M-8 22H8M-8 29H8M-8 36H8', c(0, 0, -14), 1.7); });
    if (o.v === 0) S('M-22 -45H-14L-12 -43H8C20 -44 28 -38 31 -26L25 -27C22 -32 16 -32 8 -30H-12L-14 -28H-22Z', '#a4b0c8', 2.6, null, SL, 1.9); else { S(R(-13, -44, 26, 17, 1), '#a4b0c8', 2.4, null, SL, 1.9); S(R(-20, -46, 9, 21, 2.5), '#c3ccdd', 1.8, null, SL, 1.8); S(R(11, -46, 9, 21, 2.5), '#c3ccdd', 1.8, null, SL, 1.8); }
  } });
  def('wrench', { w: 32, h: 102, zone: 'wall', hue: [210, 220], sat: 8, lit: 62, low: true, vmax: 2, draw: function (o, c) {
    S(o.v === 0 ? 'M-5 -26C-15 -30 -15 -44 -10 -51L-5 -48V-38L0 -34L5 -38V-48L10 -51C15 -44 15 -30 5 -26L4.5 30C12 34 11 50 0 50S-12 34 -4.5 30Z' : 'M-5 -27C-15 -32 -15 -51 0 -51S15 -32 5 -27L4.5 30C12 34 11 50 0 50S-12 34 -4.5 30Z', c(0, 8, 8), 3.2);
    if (o.v === 1) S(ngonP(0, -39, 6.5, 6, 0), '#4a546e', 0, null, null, 1.5); S(O(0, 40.5, 4.2), '#4a546e', 0, null, null, 1.5); F(R(-1.5, -18, 3, 40, 1.5), c(0, 4, -12)); F(R(-1.5, -18, 1.4, 40, .7), c(0, 4, -24));
  } });
  def('screwdriver', { w: 26, h: 98, zone: 'wall', hue: [0, 360], sat: 75, lit: 50, pat: [2, 4], draw: function (o, c) {
    S('M-2.5 2V-42L-3.5 -49H3.500L2.5 -42V2Z', '#c3ccdd', 1.6, null, SL, 1.7); S(R(-5, -4, 10, 9, 1.5), '#8d97ad', 1.6, null, SL, 1.7);
    S('M-6 3H6C10 6 7 12 9 18V38Q9 47 0 47T-9 38V18C-7 12 -10 6 -6 3Z', c(0, 0, 4), 3, function () { for (var i = 0; i < o.p; i++) F(R(-12, 10 + i * 8.4, 24, 4.4, 0), c(0, 0, -20)); F(R(-6, 5, 2.2, 34, 1), '#ffffff', .5); });
  } });
  def('saw', { w: 112, h: 48, zone: 'wall', hue: [0, 360], sat: 70, lit: 45, asym: true, pat: [7, 10], draw: function (o, c) {
    var n = o.p, k, t, u, p = [-34, -15, 47, -7, 47, 4];
    for (k = 0; k < n; k++) { t = (k + .4) / n; u = (k + 1) / n; p.push(47 - 81 * t, 10.5 + 8 * t, 47 - 81 * u, 4 + 8 * u); }
    S(Y(p), '#d5deed', 0, function () { F('M-40 -20L50 -10V-3L-40 -8Z', '#ffffff'); F('M-40 6L50 -2V20H-40Z', '#aab5cc'); }, SL, 1.8);
    S('M-36 -20C-28 -18 -28 14 -34 17C-42 20 -56 18 -57 8C-52 4 -58 -2 -54 -8C-58 -16 -48 -22 -36 -20ZM-46 -9V7H-39V-9Z', c(0, 0, 4), 0); F(R(-46, -9, 7.5, 16, 3), LNx(c)); K('M-51 -13C-46 -17 -40 -17 -35 -16', c(0, 0, 24), 2); F(O(-32.5, -9, 1.5), GOLD); F(O(-32.5, 7, 1.5), GOLD);
  } });
  def('pliers', { w: 42, h: 98, zone: 'wall', hue: [0, 360], sat: 75, lit: 48, vmax: 2, draw: function (o, c) {
    var a = o.v === 0 ? .1 : .3;
    for (var k = -1; k <= 1; k += 2) at(0, 0, k * a, k, 1, function () { S('M-4 2H4C7 14 6 32 4 46Q0 50 -3 46C-1 30 -1 16 -4 2Z', c(0, 0, 4), 2.4, null, null, 1.9); S('M-1 -40C5 -38 8 -20 7 -2L-3 7L-5 -2C-2 -12 -1 -26 -1 -40Z', '#a4b0c8', 2.4, function () { K('M-3 -34h4M-3 -29h4M-3 -24h4', SL, 1.5); }, SL, 1.7); });
    S(O(0, 0, 4.6), '#d5deed', 1.4, null, SL, 1.7); K('M-2 0H2', SL, 1.4);
  } });
  def('toolbox', { w: 96, h: 68, zone: 'table', hue: [0, 12], sat: 75, lit: 46, pat: [1, 3], draw: function (o, c) {
    T('M-18 -26V-33H18V-26', '#4a546e', 4.2, SL); S(R(-44, -26, 88, 55, 4), c(0, 0, 4), 5);
    for (var i = 0; i < o.p; i++) { var y = -9 + i * 12; K('M-44 ' + y + 'H44', LNx(c), 2.2); S(R(-9, y + 2.2, 18, 5.5, 2.6), '#d5deed', 1.2, null, SL, 1.4); }
    S(R(-47, -28, 94, 10.5, 4), c(0, 0, 0), 2.6); S(R(-33, -22, 8, 9, 1.5), GOLD, 1.4, null, '#7a4206', 1.5); S(R(25, -22, 8, 9, 1.5), GOLD, 1.4, null, '#7a4206', 1.5);
  } });
  def('paintcan', { w: 54, h: 64, zone: 'table', hue: [0, 360], sat: 75, lit: 52, pat: [1, 4], draw: function (o, c) {
    T('M-20 -14C-22 -44 22 -44 20 -14', '#8d97ad', 1.7, SL);
    S('M-20 -18H20V22C20 29 -20 29 -20 22Z', '#d5deed', 4.2, function () { F('M-22 -4Q0 3 22 -4V14Q0 21 -22 14Z', '#fffaf0'); F(O(0, 9, 5), c(0, 0, 10)); }, SL);
    var X = [-13, 3, 14, -5], N = [16, 24, 12, 20]; for (var i = 0; i < o.p; i++) S('M' + (X[i] - 3.6) + ' -18V' + (N[i] - 20) + 'Q' + X[i] + ' ' + (N[i] - 14) + ' ' + (X[i] + 3.6) + ' ' + (N[i] - 20) + 'V-18Z', c(), 0, null, null, 1.4);
    S(E(0, -18, 21, 5.5), c(), 0, function () { F(E(-3, -19, 12, 2.4), c(0, 0, 16)); }, null, 1.9);
  } });
  def('drill', { w: 92, h: 74, zone: 'table', hue: [20, 45], sat: 90, lit: 52, asym: true, pat: [2, 4], line: '#6b2f06', draw: function (o, c) {
    S('M34 -14H46L48 -12L46 -10H34Z', '#c3ccdd', 0, null, SL, 1.5); S('M-16 -3H6L1 31H-20Z', c(-4, 0, -4), 3); S('M5 0C10 2 9 9 4 10Z', '#4a546e', 0, null, SL, 1.5); S(R(-26, 29, 33, 11, 3.5), '#4a546e', 2.4, null, SL, 1.9);
    S('M22 -19L35 -17V-7L22 -5Z', '#4a546e', 2, null, SL, 1.8); S('M-24 -25H18Q29 -25 29 -12T18 1H-22C-34 0 -34 -24 -24 -25Z', c(), 4.2);
    for (var i = 0; i < o.p; i++) F(R(-23 + i * 8, -18, 4.6, 13, 2.2), '#4a3040'); K('M12 -20Q22 -20 23 -13', '#ffffff', 2.2, .8);
  } });
  def('nuts', { w: 62, h: 42, zone: 'table', hue: [210, 220], sat: 8, lit: 64, low: true, pat: [2, 5], draw: function (o, c) {
    var Q = [[-14, 4], [6, 6], [18, -4], [-4, -8], [-21, -9]]; for (var i = 0; i < o.p; i++) { S(ngonP(Q[i][0], Q[i][1], 8.6, 6, i * .3), c(0, 8, i % 2 ? 14 : 6), 2.4, null, null, 1.7); S(O(Q[i][0], Q[i][1], 3.5), '#4a546e', 0, null, null, 1.3); }
  } });
  def('bulb', { w: 44, h: 64, zone: 'table', hue: [48, 56], sat: 95, lit: 70, vmax: 2, line: '#6b3f08', draw: function (o, c) {
    if (o.v === 0) halo(0, -8, 25, '#ffe884');
    S('M0 -25C11 -25 17 -17 17 -8C17 0 10 4 8 11H-8C-10 4 -17 0 -17 -8C-17 -17 -11 -25 0 -25Z', o.v === 0 ? c() : c(0, -28, -8), 4); K('M-4 10V-4L-7 -10L-2.5 -7L0 -11L2.5 -7L7 -10L4 -4V10', o.v === 0 ? '#c9780e' : '#7f8aa6', 1.7); shine(-9, -14, 2.6, 4.6, .5, .85);
    S('M-8 10H8V20Q5 25 0 25T-8 20Z', '#a4b0c8', 2.2, function () { K('M-10 14L10 16M-10 18.500L10 20.5', SL, 1.6); }, SL, 1.8);
  } });
  def('gear', { w: 58, h: 58, zone: 'wall', hue: [210, 220], sat: 10, lit: 55, low: true, pat: [6, 10], draw: function (o, c) {
    var n = o.p, d = '', k, a, b = Math.min(.3, 1.5 / n), t;
    for (k = 0; k < n; k++) { a = k * TAU / n; [[a - b * 1.25, 18.5], [a - b * .75, 26], [a + b * .75, 26], [a + b * 1.25, 18.5]].forEach(function (q) { d += (d ? 'L' : 'M') + n1(Math.cos(q[0]) * q[1]) + ' ' + n1(Math.sin(q[0]) * q[1]); }); t = a + TAU / n / 2; d += 'L' + n1(Math.cos(t) * 19) + ' ' + n1(Math.sin(t) * 19); }
    S(d + 'Z', c(0, 8, 8), 3.2); S(O(0, 0, 12.5), c(0, 8, -2), 0, null, null, 1.4); S(O(0, 0, 6.5), '#4a546e', 0, null, null, 1.7); for (k = 0; k < 4; k++) F(O(Math.cos(k * TAU / 4 + .780) * 9.6, Math.sin(k * TAU / 4 + .780) * 9.6, 1.2), '#4a546e');
  } });
})(typeof window !== 'undefined' ? window : globalThis);
