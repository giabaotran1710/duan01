/* Rời bãi đỗ xe: luật, máy giải và cách chọn màn tất định theo số màn.
   Dùng chung cho game và tool/loira-pool.js, tool/loira-check.js (Node).
   Bàn 6x6, cửa ra ở mép phải hàng 2. Xe: {r,c,len,h} (h = nằm ngang). Xe 0 là xe của mình (ngang, hàng 2).
   Cột bê tông: walls = [[r,c],...]. Một nước = trượt một xe đi bao nhiêu ô cũng được. */
(function (root) {
  'use strict';
  var N = 6, EXIT_ROW = 2;
  /* Đổi cỡ bãi: 6 (màn 1-300, cửa ra hàng 2) hoặc 7 (từ màn 301, cửa ra hàng 3 ở giữa) */
  function use(s) { N = s; EXIT_ROW = s === 7 ? 3 : 2; }

  function rngOf(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(n, salt) {
    var h = (2166136261 ^ salt) >>> 0;
    var s = 'loira:' + n + ':' + salt;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }

  /* pos[i] = cột (xe ngang) hoặc hàng (xe dọc) của xe i */
  function posOf(cars) { return cars.map(function (v) { return v.h ? v.c : v.r; }); }
  function keyOf(pos) { var k = 0; for (var i = 0; i < pos.length; i++) k = k * N + pos[i]; return k; }
  function grid(cars, pos, walls) {
    var g = new Int8Array(N * N).fill(-1);
    for (var w = 0; w < walls.length; w++) g[walls[w][0] * N + walls[w][1]] = 99;
    for (var i = 0; i < cars.length; i++) {
      var v = cars[i], p = pos[i];
      for (var k = 0; k < v.len; k++) g[v.h ? v.r * N + p + k : (p + k) * N + v.c] = i;
    }
    return g;
  }
  /* khoảng trượt được của xe i: [lùi tối đa, tiến tối đa] (số ô) */
  function range(cars, pos, g, i) {
    var v = cars[i], p = pos[i], a = 0, b = 0;
    if (v.h) {
      while (p - a - 1 >= 0 && g[v.r * N + p - a - 1] < 0) a++;
      while (p + v.len + b < N && g[v.r * N + p + v.len + b] < 0) b++;
    } else {
      while (p - a - 1 >= 0 && g[(p - a - 1) * N + v.c] < 0) a++;
      while (p + v.len + b < N && g[(p + v.len + b) * N + v.c] < 0) b++;
    }
    return [a, b];
  }
  function solved(pos) { return pos[0] === N - 2; }
  function neighbors(cars, walls, pos, out) {
    var g = grid(cars, pos, walls);
    for (var i = 0; i < cars.length; i++) {
      var rg = range(cars, pos, g, i);
      for (var d = -rg[0]; d <= rg[1]; d++) {
        if (!d) continue;
        var np = pos.slice(); np[i] += d; out.push([i, d, np]);
      }
    }
  }

  /* Tìm đường ngắn nhất từ pos; trả về danh sách nước [i,d] hoặc null. Giới hạn số trạng thái. */
  function solve(cars, walls, pos0, cap) {
    cap = cap || 400000;
    if (solved(pos0)) return [];
    var k0 = keyOf(pos0), prev = new Map([[k0, null]]), q = [pos0], head = 0;
    while (head < q.length) {
      var p = q[head++], kp = keyOf(p), nb = [];
      neighbors(cars, walls, p, nb);
      for (var j = 0; j < nb.length; j++) {
        var np = nb[j][2], k = keyOf(np);
        if (prev.has(k)) continue;
        prev.set(k, [kp, nb[j][0], nb[j][1]]);
        if (solved(np)) {
          var path = [], cur = k;
          while (prev.get(cur)) { var e = prev.get(cur); path.unshift([e[1], e[2]]); cur = e[0]; }
          return path;
        }
        if (prev.size > cap) return null;
        q.push(np);
      }
    }
    return null;
  }

  /* Đọc chuỗi N*N ký tự (theo hàng): 'A' xe mình, chữ khác là xe, 'o' trống, 'x' cột bê tông */
  function parse(str) {
    var cars = [], walls = [], seen = {};
    for (var i = 0; i < N * N; i++) {
      var ch = str[i], r = (i / N) | 0, c = i % N;
      if (ch === 'o' || ch === '.') continue;
      if (ch === 'x') { walls.push([r, c]); continue; }
      if (seen[ch]) { var v = seen[ch]; v.len++; if (r === v.r) v.h = true; continue; }
      seen[ch] = { r: r, c: c, len: 1, h: false, ch: ch };
      if (ch === 'A') cars.unshift(seen[ch]); else cars.push(seen[ch]);
    }
    return { cars: cars.map(function (v) { return { r: v.r, c: v.c, len: v.len, h: v.h }; }), walls: walls };
  }
  function encode(cars, walls) {
    var a = new Array(N * N).fill('o'), L = 'ABCDEFGHIJKLMNOPQRSTUVWZ';
    walls.forEach(function (w) { a[w[0] * N + w[1]] = 'x'; });
    cars.forEach(function (v, i) { for (var k = 0; k < v.len; k++) a[v.h ? v.r * N + v.c + k : (v.r + k) * N + v.c] = L[i]; });
    return a.join('');
  }

  /* Số nước tối thiểu mục tiêu của màn n: tăng nhanh lúc đầu rồi chậm dần, màn chẵn chục khó vọt lên một chút */
  function target(n) {
    if (n <= 4) return n + 1;
    var r = rngOf(hash(n, 7));
    var t = Math.round(4 + 27 * (1 - Math.exp(-(n - 4) / 90)) + (r() * 2 - 1) * Math.min(2, n / 20));
    if (n % 10 === 0) t += 3;
    return Math.max(3, Math.min(MAXT, t));
  }
  var MAXT = 34;
  /* Màn n lấy từ kho đề đã kiểm (LR_POOL[d] = các đề cần đúng d nước): các màn cùng mức d lần lượt
     lấy từng đề theo một hoán vị cố định, nên ai chơi màn n cũng thấy cùng một bãi xe. */
  var orderCache = {};
  function order(d, len) {
    if (!orderCache[d]) {
      var r = rngOf(hash(d, 31)), a = [];
      for (var i = 0; i < len; i++) a.push(i);
      for (i = len - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      orderCache[d] = a;
    }
    return orderCache[d];
  }
  /* Bãi 7x7 từ màn 301: bắt đầu ở mức vừa phải cho người chơi quen bãi rộng rồi khó dần */
  var BIG = 300, MAXT7 = 45;
  function target7(n) {
    var k = n - BIG, r = rngOf(hash(n, 7));
    if (k <= 3) return 14 + k * 2;
    var t = Math.round(20 + (MAXT7 - 20) * (1 - Math.exp(-(k - 3) / 140)) + (r() * 2 - 1) * 2);
    if (n % 10 === 0) t += 3;
    return Math.max(12, Math.min(MAXT7, t));
  }
  var order7 = {}, t7 = {};
  function level7(n, pool) {
    use(7);
    pool = pool || root.LR_POOL7;
    var fit = function (d) { while (d > 1 && !(pool[d] && pool[d].length)) d--; return d; };
    var d = fit(target7(n)), k = 0;
    for (var m = BIG + 1; m < n; m++) { if (t7[m] === undefined) t7[m] = fit(target7(m)); if (t7[m] === d) k++; }
    if (!order7[d]) { var r0 = rngOf(hash(d, 77)), a = []; for (var i = 0; i < pool[d].length; i++) a.push(i); for (i = a.length - 1; i > 0; i--) { var j = Math.floor(r0() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } order7[d] = a; }
    var str = pool[d][order7[d][k % pool[d].length]], lv = parse(str), r = rngOf(hash(n, 55));
    lv.n = n; lv.min = d; lv.str = str; lv.tint = Math.floor(r() * 1e6); lv.size = 7; lv.er = 3;
    return lv;
  }
  var tCache = [0];
  function level(n, pool) {
    if (n > BIG) return level7(n, pool && pool.big);
    use(6);
    pool = pool || root.LR_POOL;
    var d = target(n);
    while (d > 1 && !(pool[d] && pool[d].length)) d--;
    /* đếm số màn trước n có cùng mức d */
    var k = 0;
    for (var m = 1; m < n; m++) {
      if (tCache[m] === undefined) { var dm = target(m); while (dm > 1 && !(pool[dm] && pool[dm].length)) dm--; tCache[m] = dm; }
      if (tCache[m] === d) k++;
    }
    var list = pool[d], ord = order(d, list.length), str = list[ord[k % list.length]];
    var lv = parse(str), r = rngOf(hash(n, 55));
    lv.n = n; lv.min = d; lv.str = str; lv.tint = Math.floor(r() * 1e6); lv.size = 6; lv.er = 2;
    return lv;
  }

  var api = { use: use, size: function () { return N; }, exitRow: function () { return EXIT_ROW; }, BIG: BIG, target7: target7, posOf: posOf, keyOf: keyOf, grid: grid, range: range, neighbors: neighbors,
    solved: solved, solve: solve, parse: parse, encode: encode, target: target, level: level, rngOf: rngOf, hash: hash, MAXT: MAXT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LR = api;
})(typeof self !== 'undefined' ? self : this);
