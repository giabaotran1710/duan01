/* Lùa vịt về chuồng: luật chơi dùng chung cho game, máy sinh màn và máy giải (tool/luavit-solver.js).
   Ô: '#' bờ đất, '.' cỏ, '~' ao, 'H' chuồng, '^>v<' mương (vịt đứng trên mương bị cuốn thêm 1 ô).
   Thú trên bản đồ gốc: 'd' vịt, 'c' vịt con (bám vịt lớn gần nhất), 'b' vịt bướng (đi xa cờ), 'F' cáo.
   Mỗi lượt người chơi đổi đúng một món (đặt / dời / cất cờ hoặc chó) hoặc chờ, rồi cả đàn đi một bước. */
(function (root) {
  'use strict';
  var DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  var CUR = { '^': [0, -1], '>': [1, 0], 'v': [0, 1], '<': [-1, 0] };
  var DOG_R = 2, FOX_R = 5;

  function parse(lv) {
    var m = lv.map, H = m.length, W = m[0].length, g = [], ducks = [], foxes = [];
    for (var y = 0; y < H; y++) {
      var row = '';
      for (var x = 0; x < W; x++) {
        var c = m[y][x];
        if (c === 'd' || c === 'c' || c === 'b') { ducks.push({ x: x, y: y, k: c }); c = '.'; }
        else if (c === 'F') { foxes.push([x, y]); c = '.'; }
        row += c;
      }
      g.push(row);
    }
    return { W: W, H: H, g: g, ducks: ducks, foxes: foxes, flags: lv.flags || 0, dogs: lv.dogs || 0, turns: lv.turns };
  }
  function init(P) {
    return { ducks: P.ducks.map(function (d) { return { x: d.x, y: d.y, k: d.k }; }), foxes: P.foxes.map(function (f) { return f.slice(); }),
      flags: [], dogs: [], inC: 0, total: P.ducks.length, turn: 0, dead: null };
  }
  function clone(s) {
    return { ducks: s.ducks.map(function (d) { return { x: d.x, y: d.y, k: d.k }; }), foxes: s.foxes.map(function (f) { return f.slice(); }),
      flags: s.flags.map(function (f) { return f.slice(); }), dogs: s.dogs.map(function (f) { return f.slice(); }),
      inC: s.inC, total: s.total, turn: s.turn, dead: s.dead };
  }
  function T(P, x, y) { return (x < 0 || y < 0 || x >= P.W || y >= P.H) ? '#' : P.g[y][x]; }
  function md(ax, ay, bx, by) { return Math.abs(ax - bx) + Math.abs(ay - by); }
  function nearH(P, x, y) { for (var i = 0; i < 4; i++) if (T(P, x + DIRS[i][0], y + DIRS[i][1]) === 'H') return true; return false; }
  function duckPass(t) { return t === '.' || CUR[t] !== undefined; }
  function placeable(P, s, x, y) {
    if (T(P, x, y) !== '.') return false;
    var k = x + ',' + y, i;
    for (i = 0; i < s.ducks.length; i++) if (s.ducks[i].x === x && s.ducks[i].y === y) return false;
    for (i = 0; i < s.foxes.length; i++) if (s.foxes[i][0] === x && s.foxes[i][1] === y) return false;
    for (i = 0; i < s.flags.length; i++) if (s.flags[i][0] === x && s.flags[i][1] === y) return false;
    for (i = 0; i < s.dogs.length; i++) if (s.dogs[i][0] === x && s.dogs[i][1] === y) return false;
    return !!k;
  }
  function minDog(s, x, y) { var b = 99; for (var i = 0; i < s.dogs.length; i++) b = Math.min(b, md(x, y, s.dogs[i][0], s.dogs[i][1])); return b; }
  /* bước tham lam về đích: trục xa hơn trước, bị chặn thì thử trục còn lại */
  function toward(x, y, tx, ty, free) {
    var dx = tx - x, dy = ty - y, o = [], sx = dx > 0 ? 1 : dx < 0 ? -1 : 0, sy = dy > 0 ? 1 : dy < 0 ? -1 : 0;
    if (Math.abs(dy) >= Math.abs(dx)) { if (sy) o.push([0, sy]); if (sx) o.push([sx, 0]); }
    else { if (sx) o.push([sx, 0]); if (sy) o.push([0, sy]); }
    for (var i = 0; i < o.length; i++) if (free(x + o[i][0], y + o[i][1])) return [x + o[i][0], y + o[i][1]];
    return [x, y];
  }
  function flee(s, x, y, free) {
    var best = minDog(s, x, y), r = [x, y];
    for (var i = 0; i < 4; i++) { var nx = x + DIRS[i][0], ny = y + DIRS[i][1]; if (free(nx, ny)) { var v = minDog(s, nx, ny); if (v > best) { best = v; r = [nx, ny]; } } }
    return r;
  }
  /* gần nhất; hoà thì ưu tiên ô ở trên rồi ô bên trái, để thứ tự đặt cờ không làm đổi kết quả */
  function nearest(list, x, y) { var b = null, bd = 1e9; for (var i = 0; i < list.length; i++) { var c = list[i], d = md(x, y, c[0], c[1]); if (d < bd || (d === bd && (c[1] < b[1] || (c[1] === b[1] && c[0] < b[0])))) { bd = d; b = c; } } return b; }
  function lone(s, d) {
    for (var i = 0; i < s.ducks.length; i++) { var e = s.ducks[i]; if (e !== d && Math.abs(e.x - d.x) <= 1 && Math.abs(e.y - d.y) <= 1) return false; }
    return true;
  }
  /* Kế hoạch một bước: trả về [{from,to,in,drift}] cho từng vịt (theo thứ tự xử lý) và nước đi của cáo.
     Không đổi s. */
  function plan(P, s) {
    var occ = {}, i, j, out = [];
    function key(x, y) { return x + ',' + y; }
    s.ducks.forEach(function (d) { occ[key(d.x, d.y)] = 1; });
    s.dogs.forEach(function (g) { occ[key(g[0], g[1])] = 1; });
    s.foxes.forEach(function (f) { occ[key(f[0], f[1])] = 1; });
    var free = function (x, y) { return duckPass(T(P, x, y)) && !occ[key(x, y)]; };
    var order = [];
    for (i = 0; i < s.ducks.length; i++) if (s.ducks[i].k !== 'c') order.push(i);
    for (i = 0; i < s.ducks.length; i++) if (s.ducks[i].k === 'c') order.push(i);
    var pos = s.ducks.map(function (d) { return [d.x, d.y]; }), gone = s.ducks.map(function () { return false; });
    var res = new Array(s.ducks.length);
    for (j = 0; j < order.length; j++) {
      i = order[j];
      var d = s.ducks[i], x = d.x, y = d.y, t = [x, y];
      delete occ[key(x, y)];
      if (minDog(s, x, y) <= DOG_R) t = flee(s, x, y, free);
      else if (d.k === 'd') { var f = nearest(s.flags, x, y); if (f) t = toward(x, y, f[0], f[1], free); }
      else if (d.k === 'b') {
        var fb = nearest(s.flags, x, y);
        if (fb) { var bd = md(x, y, fb[0], fb[1]); for (var q = 0; q < 4; q++) { var nx = x + DIRS[q][0], ny = y + DIRS[q][1]; if (free(nx, ny) && md(nx, ny, fb[0], fb[1]) > bd) { bd = md(nx, ny, fb[0], fb[1]); t = [nx, ny]; } } }
      } else { /* vịt con: bám vịt lớn gần nhất; không còn vịt lớn thì về chuồng */
        var moms = [];
        for (var k2 = 0; k2 < s.ducks.length; k2++) if (s.ducks[k2].k !== 'c' && !gone[k2]) moms.push(pos[k2]);
        if (moms.length) { var mm = nearest(moms, x, y); if (md(x, y, mm[0], mm[1]) > 1) t = toward(x, y, mm[0], mm[1], free); }
        else { var hh = P.hc; t = toward(x, y, hh[0], hh[1], free); }
      }
      var r = { i: i, from: [x, y], to: t, drift: null, inn: false };
      var cu = CUR[T(P, t[0], t[1])];
      if (cu && free(t[0] + cu[0], t[1] + cu[1])) { r.mid = t; r.drift = [t[0] + cu[0], t[1] + cu[1]]; t = r.drift; r.to = t; }
      if (nearH(P, t[0], t[1])) { r.inn = true; gone[i] = true; }
      else occ[key(t[0], t[1])] = 1;
      pos[i] = t; res[i] = r;
    }
    /* cáo */
    var foxOut = [], eaten = [];
    var after = [];
    for (i = 0; i < s.ducks.length; i++) if (!gone[i]) after.push({ x: pos[i][0], y: pos[i][1], k: s.ducks[i].k, i: i });
    var sAfter = { ducks: after };
    var fpass = function (x, y) { return T(P, x, y) === '.' && !occ[key(x, y)]; };
    for (i = 0; i < s.foxes.length; i++) {
      var fx = s.foxes[i][0], fy = s.foxes[i][1], ft = [fx, fy];
      delete occ[key(fx, fy)];
      if (minDog(s, fx, fy) <= DOG_R) ft = flee(s, fx, fy, fpass);
      else {
        var targets = [];
        after.forEach(function (a) { if (lone(sAfter, a) && md(fx, fy, a.x, a.y) <= FOX_R) targets.push([a.x, a.y]); });
        var tg = nearest(targets, fx, fy);
        if (tg && md(fx, fy, tg[0], tg[1]) > 1) ft = toward(fx, fy, tg[0], tg[1], fpass);
      }
      occ[key(ft[0], ft[1])] = 1;
      foxOut.push({ from: [fx, fy], to: ft });
      after.forEach(function (a) { if (md(ft[0], ft[1], a.x, a.y) === 1 && lone(sAfter, a)) eaten.push(a.i); });
    }
    return { ducks: res, foxes: foxOut, eaten: eaten };
  }
  function step(P, s) {
    var p = plan(P, s), nd = [];
    p.ducks.forEach(function (r) { if (r.inn) s.inC++; else nd.push({ x: r.to[0], y: r.to[1], k: s.ducks[r.i].k }); });
    s.ducks = nd;
    s.foxes = p.foxes.map(function (f) { return f.to.slice(); });
    s.turn++;
    if (p.eaten.length) s.dead = 'fox';
    return p;
  }
  function won(s) { return s.inC === s.total && !s.dead; }
  function prep(P) { /* tâm chuồng cho vịt con mồ côi */
    var hx = 0, hy = 0, n = 0;
    for (var y = 0; y < P.H; y++) for (var x = 0; x < P.W; x++) if (P.g[y][x] === 'H') { hx += x; hy += y; n++; }
    P.hc = [Math.round(hx / n), Math.round(hy / n)];
    return P;
  }
  function load(lv) { return prep(parse(lv)); }
  /* các hành động hợp lệ: chờ, đặt, dời, cất */
  function actions(P, s, cells) {
    var a = [{ t: 'wait' }], i, c;
    for (var n = 0; n < cells.length; n++) {
      c = cells[n];
      if (!placeable(P, s, c[0], c[1])) continue;
      if (s.flags.length < P.flags) a.push({ t: 'add', k: 'f', c: c });
      if (s.dogs.length < P.dogs) a.push({ t: 'add', k: 'g', c: c });
      for (i = 0; i < s.flags.length; i++) a.push({ t: 'move', k: 'f', i: i, c: c });
      for (i = 0; i < s.dogs.length; i++) a.push({ t: 'move', k: 'g', i: i, c: c });
    }
    for (i = 0; i < s.flags.length; i++) a.push({ t: 'del', k: 'f', i: i });
    for (i = 0; i < s.dogs.length; i++) a.push({ t: 'del', k: 'g', i: i });
    return a;
  }
  function apply(s, a) {
    var arr = a.k === 'f' ? s.flags : s.dogs;
    if (a.t === 'add') arr.push(a.c.slice());
    else if (a.t === 'move') arr[a.i] = a.c.slice();
    else if (a.t === 'del') arr.splice(a.i, 1);
  }
  function key(s) {
    var d = s.ducks.map(function (q) { return q.k + q.x + '.' + q.y; }).sort().join(' ');
    var f = s.flags.map(String).sort().join(' '), g = s.dogs.map(String).sort().join(' '), x = s.foxes.map(String).sort().join(' ');
    return d + '|' + f + '|' + g + '|' + x + '|' + s.inC;
  }
  /* khoảng cách BFS từ ô tới cửa chuồng (bỏ qua thú), dùng cho cắt tỉa */
  function distMap(P) {
    var D = [], q = [], x, y;
    for (y = 0; y < P.H; y++) { D.push([]); for (x = 0; x < P.W; x++) D[y].push(99); }
    for (y = 0; y < P.H; y++) for (x = 0; x < P.W; x++) if (duckPass(P.g[y][x]) && nearH(P, x, y)) { D[y][x] = 1; q.push([x, y]); }
    for (var h = 0; h < q.length; h++) {
      var c = q[h];
      for (var i = 0; i < 4; i++) { var nx = c[0] + DIRS[i][0], ny = c[1] + DIRS[i][1]; if (duckPass(T(P, nx, ny)) && D[ny][nx] > D[c[1]][c[0]] + 1) { D[ny][nx] = D[c[1]][c[0]] + 1; q.push([nx, ny]); } }
    }
    return D;
  }
  /* Máy giải: BFS theo lượt, ô ứng viên = ô cỏ cách thú ≤ R hoặc sát cửa chuồng. Trả về {sol:[actions], turns} hoặc null. */
  function solve(P, opt) {
    opt = opt || {};
    var lim = opt.turns || P.turns, budget = opt.budget || 3e5, R = opt.R || 3;
    var D = distMap(P), hasCur = /[\^><v]/.test(P.g.join(''));
    var s0 = init(P), seen = {}, fr = [{ s: s0, p: [] }], n = 0;
    seen[key(s0)] = 1;
    function h(s) { var m = 0; s.ducks.forEach(function (d) { m = Math.max(m, D[d.y][d.x]); }); return hasCur ? Math.ceil(m / 2) : m; }
    if (h(s0) >= 99) return null;
    var near = [];
    for (var y = 0; y < P.H; y++) for (var x = 0; x < P.W; x++) if (P.g[y][x] === '.') near.push([x, y]);
    for (var t = 0; t < lim; t++) {
      var nf = [];
      for (var a = 0; a < fr.length; a++) {
        var s = fr[a].s, cells = near.filter(function (c) {
          if (nearH(P, c[0], c[1])) return true;
          for (var i = 0; i < s.ducks.length; i++) if (md(c[0], c[1], s.ducks[i].x, s.ducks[i].y) <= R) return true;
          for (i = 0; i < s.foxes.length; i++) if (md(c[0], c[1], s.foxes[i][0], s.foxes[i][1]) <= DOG_R) return true;
          return false;
        });
        var acts = actions(P, s, cells);
        for (var b = 0; b < acts.length; b++) {
          var ns = clone(s); apply(ns, acts[b]); step(P, ns);
          if (ns.dead) continue;
          if (ns.inC === ns.total) return { sol: fr[a].p.concat([acts[b]]), turns: t + 1, nodes: n };
          if (ns.turn + h(ns) > lim) continue;
          var k = key(ns); if (seen[k]) continue; seen[k] = 1;
          if (++n > budget) return opt.partial ? { fail: 'budget', nodes: n } : null;
          nf.push({ s: ns, p: fr[a].p.concat([acts[b]]) });
        }
      }
      fr = nf;
      if (!fr.length) break;
    }
    return null;
  }
  /* Máy giải nhanh (tìm theo ưu tiên, không bảo đảm ít lượt nhất): ưu tiên = lượt + w * tổng khoảng cách tới chuồng. */
  function solveFast(P, opt) {
    opt = opt || {};
    var lim = opt.turns || P.turns, budget = opt.budget || 6e4, w = opt.w || 0.6, R = opt.R || 3;
    var D = distMap(P), s0 = init(P), seen = {}, n = 0;
    var cellsAll = [];
    for (var y = 0; y < P.H; y++) for (var x = 0; x < P.W; x++) if (P.g[y][x] === '.') cellsAll.push([x, y]);
    function hs(s) { var m = 0, sum = 0; s.ducks.forEach(function (d) { var v = D[d.y][d.x]; m = Math.max(m, v); sum += v; }); return [m, sum]; }
    var heap = [];
    function push(e) { heap.push(e); var i = heap.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (heap[p].f <= e.f) break; heap[i] = heap[p]; i = p; } heap[i] = e; }
    function pop() { var top = heap[0], e = heap.pop(); if (heap.length) { var i = 0, L = heap.length; for (;;) { var a = 2 * i + 1, b = a + 1, m = i; var fm = e.f; if (a < L && heap[a].f < fm) { m = a; fm = heap[a].f; } if (b < L && heap[b].f < fm) m = b; if (m === i) break; heap[i] = heap[m]; i = m; } heap[i] = e; } return top; }
    var h0 = hs(s0); if (h0[0] >= 99) return null;
    seen[key(s0)] = 1; push({ s: s0, p: null, a: null, f: 0 });
    while (heap.length) {
      var e = pop(), s = e.s;
      var cells = cellsAll.filter(function (c) {
        if (nearH(P, c[0], c[1])) return true;
        for (var i = 0; i < s.ducks.length; i++) if (md(c[0], c[1], s.ducks[i].x, s.ducks[i].y) <= R) return true;
        for (i = 0; i < s.foxes.length; i++) if (md(c[0], c[1], s.foxes[i][0], s.foxes[i][1]) <= DOG_R) return true;
        return false;
      });
      var acts = actions(P, s, cells);
      for (var b = 0; b < acts.length; b++) {
        var ns = clone(s); apply(ns, acts[b]); step(P, ns);
        if (ns.dead) continue;
        var node = { s: ns, p: e, a: acts[b] };
        if (ns.inC === ns.total) { var sol = []; for (var q = node; q.a; q = q.p) sol.unshift(q.a); return { sol: sol, turns: ns.turn, nodes: n }; }
        var hh = hs(ns);
        if (ns.turn + hh[0] > lim) continue;
        var k = key(ns); if (seen[k]) continue; seen[k] = 1;
        if (++n > budget) return null;
        node.f = ns.turn + w * hh[1] + 0.5 * hh[0] + 0.01 * (ns.flags.length + ns.dogs.length);
        push(node);
      }
    }
    return null;
  }
  var api = { DIRS: DIRS, CUR: CUR, DOG_R: DOG_R, FOX_R: FOX_R, load: load, init: init, clone: clone, T: T, nearH: nearH, plan: plan, step: step,
    won: won, placeable: placeable, actions: actions, apply: apply, key: key, solve: solve, solveFast: solveFast, distMap: distMap, lone: lone };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LVC = api;
})(typeof self !== 'undefined' ? self : this);
