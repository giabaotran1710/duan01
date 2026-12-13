/* Lùa vịt về chuồng: máy sinh màn (dùng cho đồng xa vô hạn trong Web Worker và tool chọn màn).
   gen(seed, feat) -> level {map, flags, dogs, turns, par} đã được máy giải kiểm, hoặc null. */
(function (root) {
  'use strict';
  if (typeof importScripts === 'function' && !root.LVC) importScripts('luavit-core.js?v=20261209a');
  var C = root.LVC || (typeof require !== 'undefined' ? require('./luavit-core.js') : null);
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var W = 9, H = 11;
  function build(r, f) {
    var g = [], x, y, i;
    var R = function (a, b) { return a + Math.floor(r() * (b - a + 1)); };
    for (y = 0; y < H; y++) { g.push([]); for (x = 0; x < W; x++) g[y].push(x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : '.'); }
    var side = r() < 0.6 ? 'top' : (r() < 0.5 ? 'left' : 'right');
    if (side === 'top') { x = R(1, W - 3); g[0][x] = g[0][x + 1] = 'H'; }
    else { y = R(1, 4); g[y][side === 'left' ? 0 : W - 1] = g[y + 1][side === 'left' ? 0 : W - 1] = 'H'; }
    var walls = R(f.walls[0], f.walls[1]);
    for (i = 0; i < walls; i++) {
      var hz = r() < 0.6, len = R(2, 5); x = R(1, W - 2); y = R(2, H - 3);
      for (var k = 0; k < len; k++) { var xx = hz ? x + k : x, yy = hz ? y : y + k; if (xx > 0 && xx < W - 1 && yy > 1 && yy < H - 1) g[yy][xx] = '#'; }
    }
    var ponds = R(f.ponds[0], f.ponds[1]);
    for (i = 0; i < ponds; i++) { x = R(1, W - 3); y = R(3, H - 3); var pw = R(1, 2), ph = R(1, 2); for (var a = 0; a <= pw; a++) for (var b = 0; b <= ph; b++) if (x + a < W - 1 && y + b < H - 1) g[y + b][x + a] = '~'; }
    if (f.cur) {
      var nc = f.cur;
      for (i = 0; i < nc; i++) {
        var hz2 = r() < 0.5, dir = hz2 ? (r() < 0.5 ? '>' : '<') : (r() < 0.5 ? '^' : 'v'), len2 = R(3, 6);
        x = R(1, W - 2); y = R(2, H - 2);
        for (var k2 = 0; k2 < len2; k2++) { var cx = hz2 ? x + k2 : x, cy = hz2 ? y : y + k2; if (cx > 0 && cx < W - 1 && cy > 1 && cy < H - 1) g[cy][cx] = dir; }
      }
    }
    /* thú */
    function freeCell(minY, maxY) {
      for (var t = 0; t < 60; t++) { var px = R(1, W - 2), py = R(minY, maxY); if (g[py][px] === '.') return [px, py]; }
      return null;
    }
    var far = side === 'top' ? [6, H - 2] : [5, H - 2];
    var n = R(f.ducks[0], f.ducks[1]);
    for (i = 0; i < n; i++) { var c = freeCell(far[0], far[1]); if (!c) return null; g[c[1]][c[0]] = 'd'; }
    for (i = 0; i < (f.kids || 0); i++) { var c2 = freeCell(far[0] - 2, far[1]); if (!c2) return null; g[c2[1]][c2[0]] = 'c'; }
    for (i = 0; i < (f.stub || 0); i++) { var c3 = freeCell(far[0] - 1, far[1]); if (!c3) return null; g[c3[1]][c3[0]] = 'b'; }
    for (i = 0; i < (f.fox || 0); i++) { var c4 = freeCell(2, 6); if (!c4) return null; g[c4[1]][c4[0]] = 'F'; }
    return { map: g.map(function (row) { return row.join(''); }), flags: R(f.flags[0], f.flags[1]), dogs: R(f.dogs[0], f.dogs[1]) };
  }
  function naiveWins(lv) {
    /* chỉ cắm một cờ ở cửa chuồng rồi chờ */
    var P = C.load(lv), s = C.init(P), door = null;
    for (var y = 0; y < P.H && !door; y++) for (var x = 0; x < P.W; x++) if (P.g[y][x] === '.' && C.nearH(P, x, y)) { door = [x, y]; break; }
    if (!door) return true;
    s.flags.push(door);
    for (var t = 0; t < 40 && !s.dead; t++) { C.step(P, s); if (C.won(s)) return true; }
    return false;
  }
  function gen(seed, f, opt) {
    opt = opt || {};
    var r = rng(seed);
    for (var tries = 0; tries < (opt.tries || 40); tries++) {
      var lv = build(r, f); if (!lv) continue;
      lv.turns = 40;
      var P = C.load(lv), D = C.distMap(P), ok = true;
      P.ducks.forEach(function (d) { if (D[d.y][d.x] >= 99 || C.nearH(P, d.x, d.y)) ok = false; });
      if (!ok || naiveWins(lv)) continue;
      var res = C.solveFast(P, { budget: opt.budget || 25000, turns: f.maxT || 24 });
      if (!res || res.turns < (f.minT || 8)) continue;
      if (lv.dogs) { var nd = JSON.parse(JSON.stringify(lv)); nd.dogs = 0; var r0 = C.solveFast(C.load(nd), { budget: 8000, turns: f.maxT || 24 }); if (r0) { lv.dogs = 0; res = r0; } }
      if (f.needDog && !lv.dogs) continue;
      lv.par = res.turns; lv.turns = res.turns + (f.slack || 3); lv.nodes = res.nodes; lv.sol = res.sol;
      return lv;
    }
    return null;
  }
  /* bộ đặc tính theo số màn ở đồng xa */
  function featFor(n, r) {
    var pick = Math.floor(r() * 5);
    var base = { walls: [3, 5], ponds: [0, 2], ducks: [2, 4], flags: [1, 2], dogs: [1, 1], minT: 10, maxT: 22, slack: 2 };
    if (pick === 1) base.kids = 2;
    if (pick === 2) base.cur = 2;
    if (pick === 3) base.fox = 1;
    if (pick === 4) { base.stub = 1; base.kids = 1; }
    if (n > 40) base.minT = 12;
    return base;
  }
  function endless(n) {
    for (var k = 0; k < 30; k++) {
      var seed = (n * 7919 + k * 104729) >>> 0, f = featFor(n, rng(seed ^ 0x9e37));
      var lv = gen(seed, f, { tries: 25 });
      if (lv) { lv.n = n; return lv; }
    }
    return null;
  }
  var api = { gen: gen, endless: endless, rng: rng, naiveWins: naiveWins };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LVG = api;
  if (typeof importScripts === 'function' && typeof document === 'undefined') {
    root.onmessage = function (e) { var lv = endless(e.data.n); delete (lv || {}).sol; root.postMessage({ n: e.data.n, lv: lv }); };
  }
})(typeof self !== 'undefined' ? self : this);
