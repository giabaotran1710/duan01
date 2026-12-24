/* Tìm điểm khác biệt — vật thể của vườn cây, đường xá, bàn làm việc, dòng suối, dòng sông, rừng núi, cảnh đồng quê; thêm vật cho vũ trụ.
   Bút vẽ (S, F, K, T...) giải thích ở timkhacbiet-art.js. Mỗi vật có hoạ tiết đếm được (pat): điểm khác "hoạ tiết" chỉ hơn/kém đúng 1. */
(function (root) {
  'use strict';
  var A = root.TKBArt, L = A.lib, def = A.def, hsl = A.hsl;
  var TAU = L.TAU, n1 = L.n1, dk = L.dk, lt = L.lt, O = L.O, E = L.E, R = L.R, Y = L.Y, lump = L.lump, starP = L.starP, leafP = L.leafP, F = L.F, K = L.K, I = L.I, S = L.S, T = L.T,
      at = L.at, shine = L.shine, halo = L.halo, bands = L.bands, eye = L.eye, blush = L.blush, mouth = L.mouth, spots = L.spots, flower5 = L.flower5, flagP = L.flagP, INK = L.INK,
      GR = L.GR, GD = L.GD, WD = L.WD, WL = L.WL, ST = L.ST, SL = L.SL, GOLD = L.GOLD, RED = L.RED, GLASS = L.GLASS, CREAM = L.CREAM;
  function pane(x, y, w, h) { S(R(x, y, w, h, 1.8), GLASS, 0, function () { F(Y([x, y + h, x, y + h * .45, x + w * .55, y, x + w, y]), '#e6f8ff'); }, null, 1.5); }

  /* ===== vườn cây, thực vật ===== */
  def('potplant', { w: 64, h: 84, zone: 'ground', hue: [0, 360], sat: 55, lit: 55, vmax: 2, pat: [1, 3], draw: function (o, c) {
    var i, LV;
    if (o.v === 0) { LV = [[-2.75, 26, 8], [-.4, 26, 8], [-2.3, 34, 9], [-.85, 34, 9], [-1.9, 40, 9], [-1.25, 40, 9], [-1.57, 36, 9]]; for (i = 0; i < 7; i++) { S(leafP(0, -6, LV[i][1], LV[i][0], LV[i][2]), i % 2 ? '#3f9f4c' : '#58b84f', 0, null, GD, 1.8); K('M' + n1(Math.cos(LV[i][0]) * 6) + ' ' + n1(-6 + Math.sin(LV[i][0]) * 6) + 'L' + n1(Math.cos(LV[i][0]) * LV[i][1] * .8) + ' ' + n1(-6 + Math.sin(LV[i][0]) * LV[i][1] * .8), '#a4e07a', 1.6); } }
    else for (i = 0; i < 5; i++) { var q = [-2, 2, -1, 1, 0][i], h = -47 + Math.abs(q) * 7; S('M' + (q * 5 - 4) + ' -2C' + (q * 9 - 6) + ' -18 ' + (q * 9 - 4) + ' ' + (h + 14) + ' ' + q * 9 + ' ' + h + 'C' + (q * 9 + 6) + ' ' + (h + 14) + ' ' + (q * 7 + 6) + ' -18 ' + (q * 5 + 4) + ' -2Z', '#4fae5e', 0, function () { F('M' + q * 9 + ' ' + (h - 4) + 'C' + (q * 9 + 10) + ' ' + (h + 14) + ' ' + (q * 8 + 10) + ' -18 ' + (q * 5 + 8) + ' 0H' + q * 5 + 'Z', '#2f8a4c'); }, GD, 1.8); }
    S('M-21 -2H21L15 38H-15Z', c(), 4.4, function () { bands(o.p, -24, 24, 2, 38, 4.4, c(0, 6, 24), false, 2); F('M-24 -4H24V3H-24Z', c(0, 0, -20)); });
    S(R(-25, -9, 50, 9.5, 3), c(0, 0, 4), 2.6);
  } });
  def('sunflower', { w: 58, h: 120, zone: 'ground', hue: [42, 50], sat: 95, lit: 56, pat: [9, 13], line: '#7a3f06', draw: function (o, c) {
    var i, n = o.p;
    T('M0 -18C3 8 -3 34 0 58', GR, 3.6, GD); S(leafP(0, 30, 24, -2.7, 7.5), GR, 2.4, null, GD, 1.7); S(leafP(0, 42, 24, -.45, 7.5), GR, 2.4, null, GD, 1.7);
    K('M-4 28L-16 23M4 40L16 34', '#a4e07a', 1.5);
    for (i = 0; i < n; i++) at(0, -32, i * TAU / n, 1, 1, function () { S('M0 -9C-7 -14 -5 -25 0 -28C5 -25 7 -14 0 -9Z', c(), 0, function () { F('M0 -30C8 -24 8 -12 0 -8Z', c(-10, 0, -8)); }, null, 1.5); });
    S(O(0, -32, 12.5), '#7a4220', 3, function () { for (i = 0; i < 14; i++) F(O(Math.cos(i * 2.4) * Math.sqrt(i) * 2.7, -32 + Math.sin(i * 2.4) * Math.sqrt(i) * 2.7, 1.2), i % 3 ? '#4a2410' : '#b9743a'); }, null, 1.8);
  } });
  def('tulip', { w: 42, h: 86, zone: 'ground', hue: [0, 360], sat: 80, lit: 56, pat: [1, 3], draw: function (o, c) {
    T('M0 -9C2 8 -2 24 0 41', GR, 3, GD);
    var Q = [[-1, 38], [1, 32], [-1, 12]], i;
    for (i = 0; i < o.p; i++) at(0, Q[i][1], 0, Q[i][0] * .8, .8, function () { S('M0 0C10 -2 17 -12 17 -27C9 -22 2 -12 0 0Z', GR, 2, function () { K('M1 -2C7 -8 12 -15 15 -23', '#a4e07a', 1.5); }, GD, 1.6); });
    S('M-13 -31C-14 -38 -8 -34 -5 -31L0 -40L5 -31C8 -34 14 -38 13 -31C16 -14 9 -6 0 -6S-16 -14 -13 -31Z', c(), 3.4, function () { F('M0 -42C9 -30 8 -14 0 -4C-8 -14 -9 -30 0 -42Z', c(8, 0, 11)); K('M0 -42C9 -30 8 -14 0 -4C-8 -14 -9 -30 0 -42Z', c(0, 0, -17), 1.4); });
  } });
  def('fern', { w: 84, h: 72, zone: 'ground', hue: [80, 105], sat: 55, lit: 50, pat: [3, 6], draw: function (o, c) {
    var n = o.p, i, j, k, a;
    for (j = 0; j < n; j++) {
      i = j % 2 ? n - 1 - (j >> 1) : j >> 1; a = (i - (n - 1) / 2) * (1.9 / (n - 1));
      at(0, 31, a, 1, 1, function () {
        var d = 'M0 0', b = a >= 0 ? 1 : -1, x, y;
        for (k = 1; k < 9; k++) { y = -k * 6.8; x = k * k * .16 * b; d += 'M' + n1(x) + ' ' + y + 'l' + n1(-(11 - k)) + ' -5M' + n1(x) + ' ' + y + 'l' + n1(11 - k) + ' -5'; }
        d += 'M0 0Q' + 1 * b + ' -30 ' + n1(11 * b) + ' -60'; K(d, dk(c(), 34), 4.6); K(d, c(0, 0, i % 2 ? 6 : -2), 2.5);
      });
    }
  } });
  def('wateringcan', { w: 76, h: 54, zone: 'ground', hue: [0, 360], sat: 55, lit: 55, vmax: 2, asym: true, pat: [0, 2], draw: function (o, c) {
    T('M-20 -10C-20 -32 12 -32 13 -11', c(0, 0, -8), 4);
    S('M16 14C26 8 27 -6 34 -19L40 -16C36 0 32 14 18 21Z', c(0, 0, -5), 2.2);
    if (o.v === 0) at(38, -20, .6, 1, 1, function () { S('M-8 -3H8L4 5H-4Z', c(0, 0, 8), 1.6); F(E(0, -3, 6, 1.6), LNC(c)); });
    S('M-24 -13H18L21 23H-24Z', c(), 4.4, function () { bands(o.p, -28, 24, -9, 23, 4.6, c(0, 6, 24), false, 1); });
    S(R(-26, -15, 46, 5.6, 2.6), c(0, 0, 8), 1.8, null, null, 1.8);
  } });
  function LNC(c) { return dk(c(), 34); }
  def('birdhouse', { w: 48, h: 74, zone: 'ground', hue: [0, 360], sat: 50, lit: 58, pat: [1, 3], draw: function (o, c) {
    S(R(-3, 6, 6, 33, 1.5), WD, 2, null, WL, 1.8);
    S('M-15 -20L0 -32L15 -20V9H-15Z', c(), 0, function () { F('M5 -40H20V12H5Z', c(0, 0, -11)); K('M-16 4H16', c(0, 0, -18), 1.5); });
    S('M0 -37L22 -18L18 -13L0 -28L-18 -13L-22 -18Z', c(180, 12, -20), 2.4);
    var Q = [[0, -13], [-7, -2.5], [7, -2.5]], i;
    for (i = 0; i < o.p; i++) { F(O(Q[i][0], Q[i][1], 5), '#fff0d0'); F(O(Q[i][0], Q[i][1], 3.9), '#3a1f14'); }
    T('M0 5V9', '#d9a66c', 1.8, WL);
  } });
  def('cactuspot', { w: 46, h: 66, zone: 'ground', hue: [130, 150], sat: 45, lit: 42, vmax: 2, pat: [2, 4], draw: function (o, c) {
    var i, x;
    S('M0 -31C13 -31 17 -18 16 -6C15 4 11 11 0 11S-15 4 -16 -6C-17 -18 -13 -31 0 -31Z', c(0, 0, 3), 4, function () { for (i = 0; i < o.p; i++) { x = -12 + (i + 1) * 24 / (o.p + 1); K('M' + n1(x * .5) + ' -30Q' + n1(x * 1.7) + ' -10 ' + n1(x) + ' 9', c(-14, 6, 18), 2.4); } K('M-10 -18l-3 -2M-2 -22l0 -3M9 -20l3 -2M-11 -6l-3 -1M11 -8l3 -1M1 -9l0 -3', '#fff8d8', 1.4); });
    if (o.v === 1) { for (i = 0; i < 5; i++) at(0, -31, i * TAU / 5, 1, 1, function () { S(E(0, -4.6, 3.2, 4.2), '#ff78a8', 0, null, '#7a1a44', 1.2); }); F(O(0, -31, 2.5), GOLD); }
    S('M-15 9H15L11 31H-11Z', '#d9763f', 3.4, function () { F('M-18 7H18V12H-18Z', '#a34e28'); }, '#4a1a10'); S(R(-18, 3, 36, 7.5, 2.4), '#ea8d55', 2, null, '#4a1a10', 1.9);
  } });

  /* ===== đường xá ===== */
  function wheel(x, y, r, sp) {
    S(O(x, y, r), '#343a52', sp ? 0 : r * .28, null, '#14162a', 1.7); F(O(x, y, r * (sp ? .68 : .52)), '#dfe5f2');
    if (sp) for (var i = 0; i < sp; i++) { var a = i * TAU / sp; K('M' + x + ' ' + y + 'L' + n1(x + Math.cos(a) * r * .66) + ' ' + n1(y + Math.sin(a) * r * .66), '#5a6582', 1.3); }
    F(O(x, y, r * .2), '#5a6582');
  }
  def('truck', { w: 138, h: 66, zone: 'ground', hue: [0, 360], sat: 55, lit: 55, asym: true, pat: [2, 5], draw: function (o, c) {
    S(R(-66, 11, 132, 9, 2), '#4a546e', 0, null, SL);
    S(R(-65, -31, 87, 45, 3), c(0, -8, 20), 5, function () { bands(o.p, -65, 22, -32, 16, 3.2, c(0, 6, -6), true); F('M-68 -32H24V-26H-68Z', c(0, 6, 2)); });
    S('M25 15V-14C25 -19 28 -20 32 -20H49C55 -20 58 -10 62 -3C66 0 66 8 66 15Z', c(150, 10, -6), 4, function () { F('M20 6H70V9.6H20Z', '#ffffff', .85); });
    S('M39 -3V-15H49C53 -15 55 -8 58 -3Z', GLASS, 0, function () { F('M39 -3V-10L45 -15H52L42 -3Z', '#e6f8ff'); }, null, 1.6); K('M37 2h5', LNC(c), 2); S(R(62, 3, 4.6, 6, 1.6), '#fff0a0', 0, null, null, 1.3);
    wheel(-46, 21, 10); wheel(-23, 21, 10); wheel(47, 21, 10);
  } });
  def('bus', { w: 148, h: 64, zone: 'ground', hue: [0, 360], sat: 70, lit: 52, asym: true, pat: [4, 6], draw: function (o, c) {
    var n = o.p, i, ww = 104 / n;
    S('M-71 17V-20C-71 -27 -67 -30 -60 -30H58C66 -30 70 -24 71 -14L72 17Z', c(), 4.6, function () { F('M-76 -34H76V-26H-76Z', c(0, 0, 14)); F('M-76 1H76V5H-76Z', '#ffffff'); F('M-76 11H76V22H-76Z', c(0, 0, -14)); });
    for (i = 0; i < n; i++) pane(n1(-64 + i * ww), -22, n1(ww - 5), 16);
    S(R(43, -22, 12, 35, 1.8), GLASS, 0, function () { K('M49 -24V16', LNC(c), 1.5); F('M43 6L43 -10L49 -22H53Z', '#e6f8ff'); }, null, 1.5); S('M59 -22H64C67 -20 68 -12 68 -6H59Z', GLASS, 0, null, null, 1.5);
    S(R(68, 5, 4.6, 6, 1.6), '#fff0a0', 0, null, null, 1.3); S(R(-73, 5, 4, 6, 1.4), '#ff5b5b', 0, null, null, 1.3);
    wheel(-42, 19, 10.5); wheel(30, 19, 10.5);
  } });
  def('moto', { w: 76, h: 52, zone: 'ground', hue: [0, 360], sat: 75, lit: 52, vmax: 2, asym: true, draw: function (o, c) {
    T('M26 14L18 -14', ST, 2.6, SL); T('M-24 14L-6 10', ST, 2.6, SL);
    wheel(-24, 14, 11.5, 5); wheel(26, 14, 11.5, 5);
    S('M-14 14C-14 4 -4 2 6 4L8 14Z', '#8d97ad', 2, function () { K('M-10 8H6M-10 11H6', SL, 1.2); }, SL, 1.7);
    if (o.v === 1) S(R(-37, -24, 17, 15, 3), c(0, 0, -14), 2.6, function () { K('M-38 -18H-18', c(0, 0, 12), 1.8); }, null, 1.8);
    S('M-32 -2C-30 -8 -20 -9 -12 -7H0L-2 3C-12 4 -24 2 -32 -2Z', c(0, 0, -6), 2); S('M-24 -8C-20 -13 -6 -12 0 -9L-1 -4.500H-22Z', '#343a52', 1.6, null, '#14162a', 1.7);
    S('M-3 2C-4 -10 6 -14 17 -12L22 -2C16 4 6 6 -3 2Z', c(), 3, function () { F('M0 -4C6 -9 12 -9 18 -8L19 -5C12 -6 6 -5 1 -1Z', c(0, 0, 22)); });
    T('M18 -12L14 -21H8', '#343a52', 2.4, '#14162a'); S(E(22, -11, 3.6, 4.6), '#fff0a0', 0, null, null, 1.6); S('M15 2C20 -4 32 -3 37 5C31 1 22 2 18 6Z', c(0, 0, -4), 0, null, null, 1.6);
  } });
  def('cone', { w: 32, h: 46, zone: 'ground', hue: [18, 28], sat: 95, lit: 55, pat: [1, 3], line: '#6b1f06', draw: function (o, c) {
    S('M-15 21C-15 15 -12 14 -9 14H9C12 14 15 15 15 21Z', c(-6, 0, -10), 2, null, null, 1.9);
    S('M-3.5 -20Q0 -23 3.5 -20L11 16Q0 20 -11 16Z', c(), 3.4, function () { bands(o.p, -14, 14, -21, 17, 5, '#fff8ea', false, 1.6); });
  } });
  def('roadsign', { w: 42, h: 88, zone: 'ground', hue: [0, 8], sat: 80, lit: 50, vmax: 3, pat: [1, 3], draw: function (o, c) {
    S(R(-2.6, -10, 5.2, 53, 1.5), ST, 2, null, SL, 1.8);
    var i, y, yb = o.v === 1 ? -15 : -20;
    if (o.v === 0) { S(O(0, -22, 18.5), c(), 3); F(O(0, -22, 13), '#ffffff'); }
    else if (o.v === 1) { S('M0 -45Q3 -45 5 -41L22 -9Q24 -4 19 -4H-19Q-24 -4 -22 -9L-5 -41Q-3 -45 0 -45Z', c(), 2.4); F('M0 -36L15 -9H-15Z', '#ffe27a'); }
    else at(0, -22, Math.PI / 4, 1, 1, function () { S(R(-14, -14, 28, 28, 4), GOLD, 2.6, null, '#5a3408'); K(R(-10, -10, 20, 20, 2), c(), 3.4); });
    for (i = 0; i < o.p; i++) { y = yb + (i - (o.p - 1) / 2) * 6.4; K('M-6 ' + n1(y + 2.4) + 'L0 ' + n1(y - 2.6) + 'L6 ' + n1(y + 2.4), '#2b2140', 3); }
  } });
  def('barrier', { w: 86, h: 42, zone: 'ground', hue: [0, 10], sat: 85, lit: 50, pat: [3, 6], draw: function (o, c) {
    T('M-29 -4L-35 20M-29 -4L-23 20M29 -4L35 20M29 -4L23 20', '#8d97ad', 2.6, SL);
    S(R(-41, -17, 82, 16, 3), '#fff8ea', 3, function () { for (var i = 0; i < o.p; i++) { var x = -41 + (i + .5) * 82 / o.p; F(Y([x - 7, 1, x + 1, -19, x + 8, -19, x, 1]), c()); } });
    [-29, 29].forEach(function (x) { S(O(x, -20, 4), GOLD, 1.4, null, '#7a4206', 1.6); });
  } });
  def('bicycle', { w: 76, h: 48, zone: 'ground', hue: [0, 360], sat: 70, lit: 50, asym: true, pat: [3, 6], draw: function (o, c) {
    [-22, 22].forEach(function (x) { K(O(x, 10, 13), '#2b3044', 4.2); for (var i = 0; i < o.p; i++) { var a = i * Math.PI / o.p; K('M' + n1(x - Math.cos(a) * 11.4) + ' ' + n1(10 - Math.sin(a) * 11.4) + 'L' + n1(x + Math.cos(a) * 11.4) + ' ' + n1(10 + Math.sin(a) * 11.4), '#3c4560', 1.7); } K(O(x, 10, 11), '#dfe5f2', 1.2); F(O(x, 10, 2.6), '#2b3044'); });
    T('M-22 10L-5 -9H14L22 10M-5 -9L0 10H-22M0 10L14 -9M-5 -9L-7 -16M14 -9L12 -19', c(), 3);
    S(O(0, 10, 3.6), ST, 0, null, SL, 1.6); S('M-15 -20C-10 -22 -4 -20 1 -18C-2 -15 -8 -15 -14 -16Z', '#4a3040', 0, null, '#1a1020', 1.6); T('M12 -19C14 -23 20 -22 21 -18', '#4a546e', 2.2, SL);
  } });
  def('bench', { w: 86, h: 46, zone: 'ground', hue: [20, 35], sat: 50, lit: 45, pat: [2, 4], draw: function (o, c) {
    T('M-32 -21L-29 2L-35 21M32 -21L29 2L35 21M-29 3L-25 21M29 3L25 21', '#5a6582', 2.6, SL);
    var n = o.p, i;
    for (i = 0; i < n; i++) S(R(-41, n1(-22 + i * (15 / Math.max(1, n - 1)) - (n === 4 ? .5 : 0)), 82, 4.4, 1.8), c(4, 0, i % 2 ? 8 : 3), 1.4, null, WL, 1.4);
    S(R(-43, 0, 86, 6.4, 2.4), c(4, 0, 0), 2, null, WL, 1.8);
  } });
  def('hydrant', { w: 30, h: 46, zone: 'ground', hue: [0, 8], sat: 80, lit: 48, pat: [1, 3], draw: function (o, c) {
    S(R(-3, -23, 6, 6, 1.5), c(0, 0, -6), 0, null, null, 1.6); S('M-10 -9C-10 -21 10 -21 10 -9Z', c(0, 0, 4), 2.6);
    S(R(-9, -9, 18, 29, 2), c(), 3.4, function () { for (var i = 0; i < o.p; i++) F(R(-12, 13.5 - i * 7, 24, 3.6, 0), GOLD); });
    S(R(-15.5, -7.5, 7, 8.5, 2), c(0, 0, -4), 1.4, null, null, 1.6); S(R(8.5, -7.5, 7, 8.5, 2), c(0, 0, -10), 1.4, null, null, 1.6); S(O(0, -3.2, 4), c(0, 0, 14), 1.2, null, null, 1.5);
    S(R(-12, -10.5, 24, 4, 1.6), c(0, 0, 8), 0, null, null, 1.5); S(R(-13, 18.5, 26, 5, 2), c(0, 0, -6), 1.4, null, null, 1.7);
  } });

  /* ===== bàn làm việc ===== */
  def('laptop', { w: 114, h: 74, zone: 'desk', hue: [180, 280], sat: 55, lit: 55, pat: [2, 5], draw: function (o, c) {
    S(R(-43, -37, 86, 56, 5), '#3c4560', 0, null, '#14162a');
    S(R(-38, -32, 76, 46, 2), c(), 0, function () { F('M-40 16V2C-24 -6 -14 6 2 0C18 -8 26 -2 40 -10V16Z', c(24, 0, -14)); F(O(22, -18, 7), c(-30, 10, 26)); F(Y([-10, -34, 6, -34, -20, 16, -36, 16]), '#ffffff', .16); }, '#14162a', 1.2);
    for (var i = 0; i < o.p; i++) { F(R(-34, -29 + i * 8.8, 9, 6.8, 1.6), '#ffffff'); F(R(-32, -27 + i * 8.8, 5, 2.8, .8), c(0, 0, 4)); }
    S('M-49 18H49L56 28Q56 32 52 32H-52Q-56 32 -56 28Z', '#c3ccdd', 2.6, function () { F('M-42 20.500H42L45 25.500H-45Z', '#6d7896'); K('M-43 23H43', '#c3ccdd', 1); }, '#2b3044', 1.9); F(R(-9, 27, 18, 3, 1), '#8f9ab4');
  } });
  def('mug', { w: 50, h: 50, zone: 'desk', hue: [0, 360], sat: 60, lit: 55, vmax: 2, asym: true, pat: [0, 3], draw: function (o, c) {
    T('M14 -6C28 -9 28 13 13 12', c(0, 0, -7), 3.8);
    S('M-17 -14H17L15 17Q14 22 9 22H-9Q-14 22 -15 17Z', c(), 4.4, function () { bands(o.p, -20, 20, -13, 21, 3.8, '#fff8ea', false, 1.6); });
    S(E(0, -14, 17, 4.8), c(0, 0, 14), 0, null, null, 1.8); F(E(0, -13.4, 13.4, 3), '#6e3d20'); F(E(-4, -14, 5, 1), '#b9774a');
    if (o.v === 1) K('M-5 -21q-4 -4 0 -7t0 -6M5 -21q-4 -4 0 -7t0 -6', '#ffffff', 2.6, .9);
  } });
  def('pencup', { w: 44, h: 76, zone: 'desk', hue: [0, 360], sat: 50, lit: 45, pat: [2, 5], draw: function (o, c) {
    var Q = [[-9, -34, 10], [4, -40, 130], [-2, -30, 210], [10, -32, 45], [-12, -26, 300]], i;
    for (i = 0; i < o.p; i++) at(Q[i][0], 0, Q[i][0] * .013, 1, 1, function () { var y = Q[i][1], k = hsl(Q[i][2], 78, 56); S('M-3 0V' + y + 'L0 ' + (y - 8) + 'L3 ' + y + 'V0Z', k, 0, function () { F('M-4 ' + y + 'L0 ' + (y - 10) + 'L4 ' + y + 'Z', '#f8dcae'); F('M-1.5 ' + (y - 4) + 'L0 ' + (y - 9) + 'L1.5 ' + (y - 4) + 'Z', '#2b2140'); F('M1 ' + y + 'H4V2H1Z', dk(k, 14)); }, null, 1.4); });
    S('M-16 -6H16L14 32Q14 35 11 35H-11Q-14 35 -14 32Z', c(), 4, function () { F('M-20 10H20V19H-20Z', c(0, 0, 18)); }); S(R(-17.5, -9, 35, 6, 2.6), c(0, 0, 8), 1.6, null, null, 1.8);
  } });
  def('books', { w: 76, h: 66, zone: 'desk', hue: [0, 360], sat: 55, lit: 48, pat: [2, 4], draw: function (o, c) {
    var i, y, w, x;
    for (i = 0; i < o.p; i++) {
      y = 24 - (i + 1) * 12; w = 64 - (i % 2) * 8; x = -w / 2 + (i % 2 ? 4 : -2);
      S(R(x, y, w, 11.4, 2.6), c(i * 70), 0, function () { F(R(x + 13, y + 2.2, w, 7, 0), '#fff4dc'); K('M' + (x + 13) + ' ' + (y + 4.6) + 'H60M' + (x + 13) + ' ' + (y + 7) + 'H60', '#d9bd94', 1); F(R(x + 4, y, 3, 12, 0), GOLD); F(R(x, y, w * .6, 1.8, 0), '#ffffff', .4); }, null, 1.7);
    }
  } });
  def('notebook', { w: 76, h: 56, zone: 'desk', hue: [0, 360], sat: 55, lit: 55, pat: [4, 7], draw: function (o, c) {
    S('M-30 24H34V-17', CREAM, 0, null, null, 2); S(R(-32, -20, 64, 43, 4), c(), 3.6, function () { F('M22 -22H27V26H22Z', c(0, 0, -16)); });
    S(R(-20, -5, 30, 15, 2.4), CREAM, 0, null, null, 1.4); K('M-15 0H4M-15 5H-1', c(0, 0, -10), 1.8);
    for (var i = 0; i < o.p; i++) { var x = n1(-27 + i * 54 / (o.p - 1)); F(O(x, -15, 1.9), LNC(c)); K('M' + x + ' -15V-22.5', SL, 4); K('M' + x + ' -15V-22.5', ST, 1.7); }
  } });
  def('clock', { w: 56, h: 56, zone: 'wall', hue: [0, 360], sat: 55, lit: 50, vmax: 2, pat: [3, 6], draw: function (o, c) {
    S(O(0, 0, 25), c(), 3.4); S(O(0, 0, 18.5), '#fffaf0', 0, function () { F(O(-3, -3, 18), '#ffffff'); }, null, 1.6);
    for (var i = 0; i < o.p; i++) { var a = -Math.PI / 2 + i * TAU / o.p; K('M' + n1(Math.cos(a) * 13) + ' ' + n1(Math.sin(a) * 13) + 'L' + n1(Math.cos(a) * 16) + ' ' + n1(Math.sin(a) * 16), c(0, 0, -14), 2.8); }
    var h = o.v === 0 ? -.6 : 2.2, m = o.v === 0 ? 1.4 : -1.1;
    K('M0 0L' + n1(Math.cos(h) * 8) + ' ' + n1(Math.sin(h) * 8), INK, 2.8); K('M0 0L' + n1(Math.cos(m) * 12.5) + ' ' + n1(Math.sin(m) * 12.5), INK, 2); F(O(0, 0, 2.6), RED); shine(-13, -17, 5, 1.8, -.75, .7);
  } });
  def('desklamp', { w: 76, h: 86, zone: 'desk', hue: [0, 360], sat: 65, lit: 50, vmax: 2, asym: true, draw: function (o, c) {
    if (o.v === 0) { F('M4 -14L40 -2L30 34H2Z', '#fff0a0', .4); }
    S('M-32 40C-32 32 -22 30 -10 30S12 32 12 40Z', c(0, 0, -6), 2.6);
    T('M-10 32L-19 -2L10 -26', c(0, 0, 4), 3.6); S(O(-19, -2, 4.6), GOLD, 1.4, null, null, 1.7);
    at(15, -24, .55, 1, 1, function () { if (o.v === 0) S(O(0, 14, 6), '#fff6b8', 0, null, '#7a4206', 1.6); S('M-7 -9C-7 -14 7 -14 7 -9L17 13Q0 17 -17 13Z', c(), 3.4); S(R(-4, -17, 8, 5, 1.6), c(0, 0, -10), 0, null, null, 1.6); });
  } });
  def('clips', { w: 56, h: 36, zone: 'desk', hue: [0, 360], sat: 70, lit: 55, pat: [2, 5], draw: function (o, c) {
    var Q = [[-16, -6, .3], [4, -8, -.4], [-6, 8, .9], [16, 6, .1], [-20, 10, -.6]], i, d = 'M2.6 -5V5A3.6 3.6 0 0 1 -4.6 5V-5A2.6 2.6 0 0 1 .4 -5V3';
    for (i = 0; i < o.p; i++) at(Q[i][0], Q[i][1], Q[i][2], 1.1, 1.1, function () { T(d, c(i * 50, 0, 2), 1.7, c(i * 50, -10, -32)); });
  } });
  def('phone', { w: 40, h: 70, zone: 'desk', hue: [180, 300], sat: 60, lit: 55, pat: [4, 9], draw: function (o, c) {
    S(R(-16.5, -33, 33, 66, 6.5), '#3c4560', 2, null, '#14162a');
    S(R(-13.5, -27.5, 27, 54, 2.6), c(), 0, function () { F('M-16 30V6C-6 -4 2 10 16 0V30Z', c(24, 0, -14)); F(Y([-2, -30, 8, -30, -10, 30, -20, 30]), '#ffffff', .14); }, '#14162a', 1);
    for (var i = 0; i < o.p; i++) { F(R(-11.6 + (i % 3) * 8.2, -24.5 + Math.floor(i / 3) * 9.2, 6.9, 6.9, 2), '#ffffff'); F(R(-10.4 + (i % 3) * 8.2, -23.3 + Math.floor(i / 3) * 9.2, 4.5, 4.5, 1.2), hsl(i * 47, 84, 56)); }
    F(R(-4, -31, 8, 1.8, .9), '#8f9ab4'); F(R(-5, 28.6, 10, 1.8, .9), '#8f9ab4');
  } });
  def('sticky', { w: 46, h: 46, zone: 'wall', hue: [44, 60], sat: 95, lit: 72, pat: [1, 4], line: '#7a5a10', draw: function (o, c) {
    S('M-19 -19H19V9L9 19H-19Z', c(), 0, function () { F('M-22 -22H22V-13H-22Z', c(-4, 0, -9)); }, null, 1.8); S('M19 9H11Q9 9 9 11V19Z', c(-6, 0, -16), 0, null, null, 1.5);
    for (var i = 0; i < o.p; i++) { var y = -8 + i * 6.8; K('M-13 ' + y + 'q4 -3 8 0t8 0' + (i % 2 ? '' : 't7 0'), '#3a4a8a', 2.5); }
    S(O(0, -18, 3), RED, 1, null, '#5a0f1c', 1.4);
  } });
  def('calculator', { w: 48, h: 66, zone: 'desk', hue: [200, 230], sat: 20, lit: 32, low: true, pat: [3, 5], draw: function (o, c) {
    S(R(-20.5, -31, 41, 62, 5.5), c(0, 0, 4), 3); S(R(-15.5, -26, 31, 13, 2), '#c4e8b4', 0, function () { F('M-18 -28H18V-24H-18Z', '#8fc088'); K('M2 -18H5M8 -18H12', '#2f5a3a', 2.6); }, null, 1.5);
    var n = o.p, i, j, rh = 35 / n;
    for (j = 0; j < n; j++) for (i = 0; i < 4; i++) { S(R(-15.5 + i * 8.1, n1(-8.5 + j * rh), 6.6, n1(rh - 2.6), 1.6), i === 3 ? '#ff9d3a' : '#eef2fa', 0, null, null, .9); }
  } });
  def('ruler', { w: 106, h: 24, zone: 'desk', hue: [44, 52], sat: 80, lit: 62, pat: [6, 10], line: '#6b4206', draw: function (o, c) {
    S(R(-51, -9.5, 102, 19, 2.6), c(), 2.8, function () { F('M-54 -12H54V-7H-54Z', c(4, 0, 12)); }); F(O(45, 4, 2.4), '#6b4206');
    var i, x;
    for (i = 0; i < o.p; i++) { x = n1(-45 + i * 90 / (o.p - 1)); K('M' + x + ' -8.500V0', '#5a3408', 2); }
    for (i = 0; i < o.p - 1; i++) { x = n1(-45 + (i + .5) * 90 / (o.p - 1)); K('M' + x + ' -8.500V-4.5', '#5a3408', 1.5); }
  } });

  /* ===== dòng suối ===== */
  def('lilypad', { w: 62, h: 36, zone: 'water', hue: [100, 135], sat: 50, lit: 42, vmax: 2, pat: [3, 6], draw: function (o, c) {
    S('M4 -2L10 -14C24 -12 30 -6 29 1C28 10 14 15 -1 15C-18 15 -29 9 -29 0C-29 -9 -16 -15 -2 -15Z', c(0, 0, 4), 3.4, function () { for (var i = 0; i < o.p; i++) { var a = .7 + i * (4.2 / o.p); K('M2 0L' + n1(Math.cos(a) * 24) + ' ' + n1(Math.sin(a) * 12), c(-14, 6, 21), 2); } });
    if (o.v === 1) { [-1.2, 1.2, -.6, .6, 0].forEach(function (a) { at(8, -4, a, 1, 1, function () { S('M0 0C-6 -4 -5 -13 0 -16C5 -13 6 -4 0 0Z', a ? '#ff9fc4' : '#ffc4da', 0, null, '#7a1a50', 1.4); }); }); F(E(8, -4, 3.4, 2), GOLD); }
  } });
  def('reeds', { w: 46, h: 98, zone: 'bank', hue: [90, 130], sat: 45, lit: 40, pat: [2, 4], draw: function (o, c) {
    var i, x, X = [-6, 6, 0, -12];
    [-3, 3, -2, 2, -1, 1, 0].forEach(function (i) { var tx = i * 7.5, ty = -20 + Math.abs(i) * 8 - (i % 2 ? 0 : 6); S('M' + (i * 3 - 2.4) + ' 47C' + (i * 4 - 3) + ' 20 ' + (tx - i) + ' ' + (ty + 26) + ' ' + tx + ' ' + ty + 'C' + (tx - i + 3) + ' ' + (ty + 26) + ' ' + (i * 4 + 3) + ' 20 ' + (i * 3 + 2.4) + ' 47Z', c(0, 0, i % 2 ? 9 : 1), 0, null, null, 1.5); });
    for (i = 0; i < o.p; i++) { x = X[i]; K('M' + x + ' 46V' + (-41 + i * 4), GD, 3.2); K('M' + x + ' 46V' + (-41 + i * 4), '#7fa84a', 1.4); S(R(x - 3.4, -38 + i * 4, 6.8, 15, 3.4), '#a0602e', 2, null, WL, 1.3); }
  } });
  def('bridge', { w: 152, h: 66, zone: 'bridge', hue: [22, 34], sat: 45, lit: 42, pat: [5, 9], line: '#3a1f0e', draw: function (o, c) {
    var i, t, x, y, k;
    function by(x) { t = (x + 72) / 144; return 18 - 72 * t * (1 - t); }
    for (k = 0; k <= 4; k++) { x = -66 + 33 * k; y = by(x); T('M' + x + ' ' + n1(y - 2) + 'V' + n1(y - 22), c(0, 0, -8), 3); }
    T('M-68 -1Q0 -38 68 -1', c(0, 0, -4), 2.8);
    S('M-74 19Q0 -19 74 19V31H60Q0 -5 -60 31H-74Z', c(4, 0, 8), 0, function () { K('M-76 31Q0 -7 76 31', c(0, 0, -14), 9); for (i = 0; i < o.p; i++) { x = -72 + 144 * (i + .5) / o.p; y = by(x); K('M' + n1(x) + ' ' + n1(y - 2) + 'V' + n1(y + 8), c(0, 0, -24), 2.2); } });
    for (k = 0; k <= 4; k++) { x = -66 + 33 * k; y = by(x); S(R(x - 2.6, n1(y - 12), 5.2, 17, 1.5), c(4, 0, 4), 1.5, null, null, 1.6); }
    T('M-68 10Q0 -27 68 10', c(4, 0, 6), 3);
  } });
  def('stones', { w: 76, h: 40, zone: 'bank', hue: [200, 240], sat: 10, lit: 60, low: true, pat: [2, 4], draw: function (o, c) {
    var Q = [[-14, 4, 16, 11], [12, 6, 14, 10], [-1, -6, 11, 8], [24, -4, 9, 7]], i, q;
    for (i = 0; i < o.p; i++) { q = Q[i]; S('M' + (q[0] - q[2]) + ' ' + (q[1] + q[3] * .6) + 'C' + (q[0] - q[2] * 1.1) + ' ' + (q[1] - q[3] * .8) + ' ' + (q[0] - q[2] * .4) + ' ' + (q[1] - q[3] * 1.2) + ' ' + (q[0] + q[2] * .2) + ' ' + (q[1] - q[3]) + 'C' + (q[0] + q[2] * 1.1) + ' ' + (q[1] - q[3] * .9) + ' ' + (q[0] + q[2] * 1.15) + ' ' + (q[1] + q[3]) + ' ' + q[0] + ' ' + (q[1] + q[3]) + 'Q' + (q[0] - q[2] * .9) + ' ' + (q[1] + q[3]) + ' ' + (q[0] - q[2]) + ' ' + (q[1] + q[3] * .6) + 'Z', c(0, 2, i * 5 - 5), 3.6); F(E(q[0] - q[2] * .35, q[1] - q[3] * .5, q[2] * .34, q[3] * .2, -.3), '#ffffff', .6); }
  } });
  def('dragonfly', { w: 58, h: 36, zone: 'sky', hue: [170, 220], sat: 70, lit: 50, asym: true, pat: [2, 5], draw: function (o, c) {
    [[3, 1, -1.05, 19], [-3, 1, -1.95, 18], [3, -1, 1.05, 19], [-3, -1, 1.95, 18]].forEach(function (w) { S(leafP(w[0], 0, w[3], w[2], 5), '#d8f2ff', 0, function () { K('M' + w[0] + ' 0L' + n1(w[0] + Math.cos(w[2]) * 15) + ' ' + n1(Math.sin(w[2]) * 15), '#7fb4dc', 1.2); }, '#2a5a8c', 1.3); });
    S('M-27 0Q-26 -3 -8 -3.200V3.200Q-26 3 -27 0Z', c(), 0, function () { for (var i = 0; i < o.p; i++) F(R(-25 + i * (22 / o.p), -5, 3.2, 10, 0), c(0, 0, -28)); }, null, 1.7);
    S(E(0, 0, 9, 5), c(0, 0, 4), 2); S(O(11, 0, 5), c(0, 0, -4), 0, null, null, 1.7); F(O(12.5, -3, 2.6), '#ff5b70'); F(O(12.5, 3, 2.6), '#ff5b70'); F(O(12, -3.7, .8), '#ffffff'); F(O(12, 2.3, .8), '#ffffff');
  } });
  def('log', { w: 86, h: 36, zone: 'bank', hue: [22, 32], sat: 45, lit: 40, vmax: 2, asym: true, pat: [2, 4], draw: function (o, c) {
    T('M-6 -10L-12 -19', c(0, 0, 2), 5); S('M-34 -12H32V12H-34C-42 10 -42 -10 -34 -12Z', c(0, 0, 4), 4.6, function () { K('M-32 -4H-12M-4 -5H20M-28 4H2M10 3H26', c(0, 0, -16), 2); F('M-36 -14H-14C-20 -6 -28 -8 -36 -5Z', '#6fb04a'); });
    S(E(33, 0, 8.5, 12), '#f0cd94', 0, null, null, 1.9);
    for (var i = 0; i < o.p; i++) K(E(33, 0, 8.5 * (i + 1) / (o.p + 1), 12 * (i + 1) / (o.p + 1)), '#a5713a', 1.5);
    if (o.v === 1) { S(R(8, -19, 5, 9, 1.5), CREAM, 0, null, WL, 1.5); S('M1 -17C2 -29 19 -29 20 -17Z', RED, 2, null, '#5a0f1c', 1.7); F(O(8, -21, 1.5), '#ffffff'); F(O(14, -20, 1.3), '#ffffff'); }
  } });

  /* ===== dòng sông ===== */
  def('rowboat', { w: 106, h: 44, zone: 'water', hue: [0, 360], sat: 55, lit: 48, vmax: 2, asym: true, pat: [1, 3], draw: function (o, c) {
    S('M-44 -8C-20 -14 26 -16 46 -11L40 -5H-38Z', '#8a5230', 0, null, null, 1.7); S(R(-22, -12, 9, 8, 1), '#d9a66c', 0, null, WL, 1.4); S(R(8, -13, 9, 8, 1), '#d9a66c', 0, null, WL, 1.4);
    S('M-50 -9C-24 -2 26 -4 50 -12C47 4 38 15 24 15H-28C-40 14 -48 2 -50 -9Z', c(), 4, function () { bands(o.p, -52, 52, -7, 16, 2.8, c(0, 6, 25), false, 1.5); });
    K('M-49 -9C-24 -2 26 -4 49 -12', c(0, 0, 14), 2.4);
    if (o.v === 0) { T('M-10 -9L-32 13', '#d9a66c', 2, WL); S(leafP(-29, 10, 14, 2.35, 3.5), '#d9a66c', 0, null, WL, 1.5); T('M16 -10L36 13', '#d9a66c', 2, WL); S(leafP(33, 10, 14, .85, 3.5), '#d9a66c', 0, null, WL, 1.5); }
  } });
  def('buoy', { w: 32, h: 46, zone: 'water', hue: [0, 12], sat: 85, lit: 50, pat: [1, 3], draw: function (o, c) {
    T('M0 -12V-23', ST, 1.8, SL); flagP(1, -25, 10, 8, GOLD);
    S('M-6 -13H6L13.5 13Q0 18 -13.5 13Z', c(), 3.6, function () { bands(o.p, -16, 16, -14, 15, 4.6, '#fff8ea', false, 1.5); });
    F('M-17 15q4 -4 8.5 0t8.5 0t8.5 0t8.5 0q-3 5 -17 5t-17 -5Z', '#ffffff', .85);
  } });
  def('lotus', { w: 56, h: 42, zone: 'water', hue: [320, 350], sat: 70, lit: 72, pat: [5, 8], draw: function (o, c) {
    S('M-27 11C-27 3 27 3 27 11S-27 20 -27 11Z', '#3f9f58', 2.4, null, GD);
    var n = o.p, i, j, t;
    for (j = 0; j < n; j++) { i = j % 2 ? n - 1 - (j >> 1) : j >> 1; t = (i / (n - 1)) * 2 - 1; at(t * 7, 10, t * 1.15, 1, 1, function () { S('M0 0C-8 -5 -7 -18 0 -25C7 -18 8 -5 0 0Z', c(0, 0, i % 2 ? 9 : 1), 0, function () { F('M0 -28C10 -18 10 -4 0 2Z', c(-4, 0, i % 2 ? 0 : -8)); }, null, 1.5); }); }
    F(E(0, 7, 5, 2.6), GOLD);
  } });
  def('houseboat', { w: 136, h: 76, zone: 'water', hue: [0, 360], sat: 45, lit: 60, asym: true, pat: [2, 4], draw: function (o, c) {
    S(R(18, -44, 8, 14, 1.5), '#5a6582', 2, null, SL, 1.7);
    S(R(-45, -21, 80, 34, 2), c(), 4, function () { F('M-48 -22H40V-15H-48Z', c(0, 0, -20)); F('M-48 7H40V14H-48Z', c(0, 0, -12)); });
    for (var i = 0; i < o.p; i++) pane(n1(-40 + i * (70 / o.p)), -11, n1(70 / o.p - 6), 12);
    S('M-53 -20C-48 -30 -44 -34 -38 -34H28C36 -34 40 -30 43 -20Z', c(180, 14, -20), 3);
    K('M40 10V0H56V10M48 0V10', WL, 2);
    S('M-64 11C-30 15 34 15 64 9C62 22 54 32 44 32H-50C-58 30 -63 20 -64 11Z', '#a8693a', 4, function () { F('M-70 10C-30 14 34 14 70 8V14C34 19 -30 19 -70 16Z', '#fff4dc'); K('M-62 25H60', '#7a4420', 1.7); }, WL);
  } });

  /* ===== rừng núi ===== */
  def('signpost', { w: 56, h: 76, zone: 'ground', hue: [22, 34], sat: 45, lit: 48, asym: true, pat: [1, 3], line: WL, draw: function (o, c) {
    S(R(-3.4, -33, 6.8, 69, 2), c(0, 0, -8), 2, null, null, 1.9);
    for (var i = 0; i < o.p; i++) { var y = -29 + i * 15.5, d = i % 2 ? -1 : 1; at(0, y, d * -.05, d, 1, function () { S('M-9 0H18L26 6L18 12H-9Z', c(6, 4, 12), 2.4, function () { K('M-5 4H8M0 8H14', c(0, 0, -10), 1.7); }, null, 1.8); F(O(0, 2.6, 1.1), WL); }); }
    S('M-10 38C-9 31 -5 33 -2 31C2 30 6 32 10 38Z', GR, 2, null, GD, 1.6);
  } });
  def('campfire', { w: 58, h: 48, zone: 'ground', hue: [16, 40], sat: 95, lit: 55, pat: [2, 4], line: '#8a2a0a', draw: function (o, c) {
    halo(0, -4, 27, '#ffb04a');
    S('M-14 13C-20 0 -8 -6 -10 -16C-3 -13 -3 -8 -1 -10C1 -16 0 -21 3 -27C6 -16 18 -8 14 13Z', c(), 0, function () { F('M-9 14C-12 4 -4 2 -3 -7C3 -4 10 2 8 14Z', c(20, 0, 8)); F('M-4 14C-6 7 0 6 1 0C5 5 6 9 4 14Z', '#fff6c0'); });
    for (var i = 0; i < o.p; i++) { var a = (i - (o.p - 1) / 2) * (1.2 / (o.p - 1)); at(0, 15, a, 1, 1, function () { S(R(-23, -3.8, 46, 7.6, 3.8), '#9c5e34', 2.4, null, WL, 1.7); F(E(20.5, 0, 2, 3), '#f0cd94'); }); }
  } });

  /* ===== cảnh quan đồng quê ===== */
  def('barn', { w: 126, h: 106, zone: 'ground', hue: [0, 12], sat: 60, lit: 42, asym: true, pat: [3, 6], draw: function (o, c) {
    var i, x;
    S('M-50 -6L-34 -42H34L50 -6V52H-50Z', c(0, 0, 4), 0, function () { for (i = 1; i <= o.p; i++) { x = n1(-50 + i * 100 / (o.p + 1)); K('M' + x + ' -44V54', c(0, 0, -13), 1.6); } F('M30 -50H56V56H30Z', '#5a1030', .22); F('M-60 -8H60V1H-60Z', '#5a1030', .22); });
    S('M-57 -6L-38 -49H38L57 -6L49 -2L33 -40H-33L-49 -2Z', '#fff4e4', 2.4, null, null, 1.9);
    S(R(-20, 12, 40, 40, 1), '#fff4e4', 0, null, null, 1.8); F(R(-16, 16, 32, 36, 0), c(0, 0, -4)); K('M-16 16L16 52M16 16L-16 52M0 14V52', '#fff4e4', 3.2);
    S(R(-10, -31, 20, 16, 1), '#5a2a1c', 0, function () { F('M-12 -18C-6 -26 4 -20 12 -26V-12H-12Z', '#ffcf5a'); }, '#fff4e4', 1.8);
  } });
  def('haystack', { w: 74, h: 60, zone: 'ground', hue: [40, 48], sat: 70, lit: 60, pat: [1, 3], line: '#6b3f08', draw: function (o, c) {
    S('M-35 27C-39 8 -30 -24 -8 -28C-4 -33 5 -33 8 -28C30 -24 39 8 35 27Z', c(), 5, function () { K('M-24 -8l6 9M-10 -20l3 9M6 -22l-1 10M20 -14l-5 9M-28 14l6 6M-8 2l3 8M10 4l-2 9M26 6l-5 8M0 18l2 6M16 -2l-3 7', c(-6, 0, -20), 2); });
    for (var i = 0; i < o.p; i++) { var y = n1(20 - (i + 1) * 42 / (o.p + 1)); K('M-36 ' + y + 'Q0 ' + n1(y + 9) + ' 36 ' + y, '#8a4a20', 3.6); }
    K('M-36 27l-3 3M-28 27l2 3M30 27l3 3M22 27l-2 3', '#6b3f08', 1.8);
  } });
  def('scarecrow', { w: 60, h: 98, zone: 'ground', hue: [0, 360], sat: 55, lit: 50, pat: [1, 3], mood: true, draw: function (o, c) {
    var i, s;
    S(R(-2.8, 10, 5.6, 39, 1.5), WD, 1.8, null, WL, 1.7);
    for (s = -1; s <= 1; s += 2) K('M' + s * 27 + ' -11l' + s * 8 + ' -4M' + s * 27 + ' -9l' + s * 8 + ' 0M' + s * 27 + ' -7l' + s * 7 + ' 4', '#c98a2a', 2.4);
    S('M-10 -17L-28 -15V-4L-16 -3L-18 19H18L16 -3L28 -4V-15L10 -17Z', c(), 3.6); K('M-14 19l-2 5M-6 19l-1 5M6 19l1 5M14 19l2 5', '#c98a2a', 2.2);
    var Q = [[-9, 3], [7, -6], [6, 11]];
    for (i = 0; i < o.p; i++) { S(R(Q[i][0] - 4.7, Q[i][1] - 4.7, 9.4, 9.4, 1), c(150, 0, 12), 0, null, null, 1); K('M' + (Q[i][0] - 3) + ' ' + Q[i][1] + 'h6M' + Q[i][0] + ' ' + (Q[i][1] - 3) + 'v6', c(150, 0, -12), 1.2); }
    S(O(0, -26, 11.5), '#f3dca4', 2.8, null, WL); F(O(-4.4, -28, 1.9), INK); F(O(4.4, -28, 1.9), INK); F('M0 -27L3 -23.500H-3Z', '#ff8a2e'); mouth(o.m || 0, 0, -21.5, 11, INK);
    S('M-9 -36L-6 -48Q0 -53 6 -48L9 -36Z', '#e0a93a', 2.6, function () { F('M-12 -41H12V-37H-12Z', '#b5462f'); }, WL, 1.8); S(E(0, -35.5, 18.5, 3.8), '#e0a93a', 1.6, null, WL, 1.8);
  } });
  def('tractor', { w: 98, h: 66, zone: 'ground', hue: [0, 360], sat: 70, lit: 45, asym: true, pat: [3, 6], draw: function (o, c) {
    var i, a, x = -18, y = 13;
    T('M29 -12V-27', '#5a6582', 3, SL); S(R(-33, -39, 33, 5.6, 2), c(0, 0, 6), 1.6, null, null, 1.8); K('M-28 -34V-10M-4 -34V-10', LNC(c), 3.4); F('M-26 -33H-6V-12H-26Z', GLASS); F('M-26 -14V-24L-16 -33H-10L-24 -12Z', '#e6f8ff');
    S('M-10 -13H34C40 -13 44 -8 44 -2V9H-10Z', c(0, 0, 4), 3.6, function () { K('M14 -8H34M14 -4H34M14 0H34', c(0, 0, -16), 2); }); S(E(43, -4, 2.6, 4), '#fff0a0', 0, null, null, 1.4);
    S('M-40 6C-40 -18 4 -18 4 6Z', c(0, 0, -5), 0);
    S(O(x, y, 19.5), '#343a52', 4, function () { for (i = 0; i < 16; i++) { a = i * TAU / 16; K('M' + n1(x + Math.cos(a) * 15) + ' ' + n1(y + Math.sin(a) * 15) + 'L' + n1(x + Math.cos(a) * 21) + ' ' + n1(y + Math.sin(a) * 21), '#5a6582', 2.2); } }, '#14162a');
    F(O(x, y, 11.5), GOLD); for (i = 0; i < o.p; i++) { a = -Math.PI / 2 + i * TAU / o.p; K('M' + x + ' ' + y + 'L' + n1(x + Math.cos(a) * 10) + ' ' + n1(y + Math.sin(a) * 10), '#8a5210', 2.8); } F(O(x, y, 3.4), '#8a5210');
    S(O(31, 21, 11), '#343a52', 2.6, null, '#14162a'); F(O(31, 21, 5.4), GOLD); F(O(31, 21, 2), '#8a5210');
  } });

  /* ===== thêm cho vũ trụ ===== */
  def('moon', { w: 66, h: 66, zone: 'any', hue: [200, 240], sat: 8, lit: 76, low: true, pat: [2, 5], draw: function (o, c) {
    halo(0, 0, 32, '#e6ecff'); S(O(0, 0, 25.5), c(0, 4, 2), 6.5);
    var Q = [[-8, -10, 5.6], [8, 4, 6.4], [-6, 13, 4.6], [11, -12, 4.2], [-16, 2, 4]];
    for (var i = 0; i < o.p; i++) { F(O(Q[i][0], Q[i][1], Q[i][2]), c(6, 8, -23)); F(O(Q[i][0] + 1, Q[i][1] + 1.1, Q[i][2] * .7), c(0, 6, -11)); }
  } });
  def('comet', { w: 98, h: 46, zone: 'any', hue: [180, 220], sat: 80, lit: 70, asym: true, pat: [2, 4], draw: function (o, c) {
    var i, y, d;
    for (i = 0; i < o.p; i++) { y = (i - (o.p - 1) / 2) * 9.5; d = 'M30 ' + n1(y * .5 - 3) + 'Q-4 ' + n1(y - 3) + ' ' + n1(-46 + Math.abs(y) * .9) + ' ' + n1(y * 1.5) + 'Q-4 ' + n1(y + 3) + ' 30 ' + n1(y * .5 + 3) + 'Z'; S(d, c(i * 12, 0, i % 2 ? 4 : -6), 0, function () { K('M30 ' + n1(y * .5) + 'Q-4 ' + n1(y) + ' ' + n1(-20) + ' ' + n1(y * 1.2), '#ffffff', 1.8); }, null, 1.5); }
    S(O(31, 0, 11), '#fff0a8', 3, null, '#7a4206', 2); F(O(27, -3, 2.2), '#e0a93a'); F(O(34, 4, 2.6), '#e0a93a'); F(O(35, -4, 1.6), '#e0a93a');
  } });
})(typeof window !== 'undefined' ? window : globalThis);
