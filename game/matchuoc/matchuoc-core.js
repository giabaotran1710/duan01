// Mạt chược Ao Sen - phần lõi: sinh bàn xếp tầng, luật quân mở, gán mặt quân luôn giải được, xáo lại.
// Dùng chung cho game (window.MCore) và công cụ kiểm tra tool/matchuoc-check.js (require).
//
// Toạ độ: mỗi quân chiếm 2x2 nửa ô (x, y) trên tầng z. Quân mở khi không có quân nào đè lên (tầng z+1, lệch < 2 cả hai trục)
// (luật kẹp hai bên trái phải đã bỏ). Tầng so le đặt quân giữa hai quân dưới, đè nửa mỗi quân.
//
// Luôn giải được: dựng màn ngược - trên bàn đầy, lặp lại "chọn hai quân đang mở rồi nhấc ra" cho tới hết,
// rồi gán cùng một mặt cho mỗi cặp đã nhấc. Chính thứ tự nhấc đó là một lời giải.
(function (root) {
  'use strict';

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
  function hash(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function shuffle(rng, a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ===== Mặt quân: icon trong kho icon 2D (icons/icons.js) + màu riêng cho từng mặt =====
  // Mặt quân: 12 nhóm màu đậm tách bạch nhau, mỗi nhóm 3-4 hình có dáng khác hẳn nhau,
  // để trên nền ngà vẫn rõ và hai mặt khác nhau không bị nhìn nhầm. Phần tử thứ 3 là màu viền đậm.
  var HUE = {
    do: ['#ff8a80,#e53935,#9e1b1b', '#5c0f0f'], cam: ['#ffb366,#f57c00,#a84300', '#5a2400'],
    vang: ['#ffd54f,#e0a100,#8a5a00', '#4a3000'], la: ['#9be15d,#43a047,#1b5e20', '#0d3311'],
    ngoc: ['#4dd0c4,#00897b,#004d40', '#00302a'], lam: ['#64b5f6,#1e6fd9,#0d3c8c', '#071f4d'],
    reu: ['#d4dc4a,#8f9a14,#4a5208', '#283004'], cham: ['#9fa8ff,#3f51b5,#1a237e', '#0e1450'],
    tim: ['#d59ae0,#8e24aa,#4a0f6b', '#2a0640'], hong: ['#ffa6d6,#ec4fa0,#a3145e', '#55072f'],
    nau: ['#d7a26c,#8d5524,#4e2a10', '#2b1608'], chi: ['#a7b8c0,#455a64,#1c2a30', '#0e171b']
  };
  var SYMBOLS = [
    ['heart', 'do'], ['mushroom', 'do'], ['lantern', 'do'], ['watermelon', 'do'],
    ['fish', 'cam'], ['carrot', 'cam'], ['sun', 'cam'], ['dog', 'cam'],
    ['star', 'vang'], ['bell', 'vang'], ['crown', 'vang'], ['key', 'vang'],
    ['leaf', 'la'], ['clover', 'la'], ['cactus', 'la'],
    ['pine', 'ngoc'], ['wave', 'ngoc'], ['tent', 'ngoc'],
    ['bird', 'lam'], ['drop', 'lam'], ['anchor', 'lam'], ['gem', 'lam'],
    ['tree', 'reu'], ['mountain', 'reu'], ['paw', 'reu'],
    ['moon', 'cham'], ['music', 'cham'], ['rocket', 'cham'], ['snow', 'cham'],
    ['butterfly', 'tim'], ['grapes', 'tim'], ['potion', 'tim'],
    ['flower', 'hong'], ['rabbit', 'hong'], ['balloon', 'hong'], ['icecream', 'hong'],
    ['bear', 'nau'], ['snail', 'nau'], ['coffee', 'nau'],
    ['cat', 'chi'], ['dice', 'chi'], ['hourglass', 'chi']
  ].map(function (s) { return [s[0], HUE[s[1]][0], s[1], HUE[s[1]][1]]; });
  // Chọn bộ mặt cho một màn: lần lượt lấy từ từng nhóm màu, để các mặt trong màn khác màu nhau nhiều nhất có thể
  function pickFaces(rng, n) {
    var groups = {}, keys = [];
    SYMBOLS.forEach(function (s, i) { if (!groups[s[2]]) { groups[s[2]] = []; keys.push(s[2]); } groups[s[2]].push(i); });
    keys = shuffle(rng, keys);
    keys.forEach(function (k) { shuffle(rng, groups[k]); });
    var out = [];
    for (var round = 0; out.length < n; round++) {
      var any = false;
      for (var k = 0; k < keys.length && out.length < n; k++) if (groups[keys[k]][round] != null) { out.push(groups[keys[k]][round]); any = true; }
      if (!any) break;
    }
    return out;
  }

  // ===== Mức khó =====
  // cols/rows: số quân ngang/dọc của tầng đáy, layers: số tầng tối đa, keep: tỉ lệ giữ quân khi xếp tầng trên,
  // types: số loại mặt quân, spread: mặt cùng loại nằm xa nhau trong lời giải (càng xa càng dễ ghép nhầm thành bế tắc),
  // dim: làm mờ quân đang bị chặn, undo/shuf: lượt hoàn tác/xáo, limit: giây cho mỗi cặp (0 = không giới hạn)
  // seed giữ nguyên chuỗi sinh màn: Thường hôm nay là Khó cũ, Khó là Rất khó cũ (cùng bàn, cùng thứ tự màn).
  // Rất khó mới: tháp cao chồng thẳng (nhiều quân úp mặt), mỗi hình đúng 4 quân, và bộ sinh chọn cách
  // chia hình làm người chơi cẩn thận dễ kẹt nhất trong nhiều phương án (vẫn luôn có lời giải).
  var DIFF = {
    thuong: { name: 'Thường', seed: 'kho', cols: [7, 8], rows: [7, 9], layers: [3, 4], keep: [0.55, 0.7], tiles: [64, 100], grow: 12,
      types: [18, 26], spread: 0.55, dim: 1, undo: 3, shuf: 2, limit: 0, par: 5.5 },
    kho: { name: 'Khó', seed: 'ratkho', cols: [8, 8], rows: [8, 10], layers: [4, 5], keep: [0.6, 0.76], tiles: [96, 140], grow: 14,
      types: [26, 36], spread: 1, dim: 0, undo: 0, shuf: 1, limit: 6, par: 5 },
    ratkho: { name: 'Rất khó', seed: 'ratkho2', cols: [8, 9], rows: [8, 10], layers: [5, 6], keep: [0.72, 0.86], tiles: [116, 156], grow: 10,
      types: [0, 0], four: true, offRate: 0.2, spread: 1, trap: 24, dim: 0, undo: 0, shuf: 1, shufCost: 20, limit: 4.5, par: 4.2 }
  };
  var ORDER = ['thuong', 'kho', 'ratkho'];

  // ===== Hình dáng tầng đáy: độ rộng từng hàng theo vị trí t (0 đỉnh -> 1 đáy) =====
  var SHAPES = [
    function () { return 1; },                                              // chữ nhật
    function (t) { return 1 - Math.abs(t - 0.5) * 1.1; },                   // thoi
    function (t) { return 0.45 + Math.abs(t - 0.5) * 1.1; },                // đồng hồ cát
    function (t) { return 0.5 + 0.5 * Math.sin(t * Math.PI); },             // bầu
    function (t) { return t < 0.3 ? 0.55 + t : t > 0.75 ? 1.6 - t : 1; },    // đèn lồng
    function (t) { return 0.62 + 0.38 * Math.cos(t * Math.PI * 2); },       // nơ
    function (t) { return t < 0.5 ? 0.45 + t * 1.1 : 1; },                  // tháp
    function (t) { return 0.75 + 0.25 * Math.cos(t * Math.PI * 3); }        // sóng
  ];

  function overlap(a, b) { return Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2; }

  // ===== Sinh bàn =====
  function makeLayout(rng, cfg, size) {
    var tMin = cfg.tiles[0], tMax = cfg.tiles[1];
    var target = Math.round(tMin + (tMax - tMin) * size);
    for (var tries = 0; tries < 400; tries++) {
      var C = ri(rng, cfg.cols[0], cfg.cols[1]), R = ri(rng, cfg.rows[0], cfg.rows[1]);
      var shape = SHAPES[Math.floor(rng() * SHAPES.length)], W2 = C * 2;
      var tiles = [], layer = [];
      for (var r = 0; r < R; r++) {
        var t = R > 1 ? r / (R - 1) : 0.5;
        var w = Math.round(C * shape(t) + (rng() - 0.5) * 0.9);
        w = Math.max(2, Math.min(C, w));
        var x0 = C - w;
        var hole = w >= 5 && rng() < 0.18 ? ri(rng, 1, Math.floor((w - 1) / 2) - 1) : -1;
        for (var k = 0; k < w; k++) {
          if (hole >= 0 && (k === hole || k === w - 1 - hole)) continue;
          layer.push({ x: x0 + 2 * k, y: 2 * r, z: 0 });
        }
      }
      tiles = tiles.concat(layer);
      var L = ri(rng, cfg.layers[0], cfg.layers[1]);
      var brickZ = ri(rng, 1, Math.min(2, L - 1));
      for (var z = 1; z < L && layer.length > 2; z++) {
        var cov = {};
        layer.forEach(function (q) { cov[q.x + ',' + q.y] = 1; cov[(q.x + 1) + ',' + q.y] = 1; cov[q.x + ',' + (q.y + 1)] = 1; cov[(q.x + 1) + ',' + (q.y + 1)] = 1; });
        // Tầng so le: mỗi quân nằm giữa hai quân liền nhau ở tầng dưới (như xếp gạch), đè lên nửa mỗi quân,
        // nên phải lấy quân trên đi mới mở được cả hai quân dưới. Mỗi màn có ít nhất một tầng như vậy.
        var brick = z === brickZ || rng() < (cfg.brickRate != null ? cfg.brickRate : 0.35);
        var off = !brick && rng() < (cfg.offRate != null ? cfg.offRate : 0.45); // tầng lệch nửa quân trông như kim tự tháp
        var cand = [];
        var push = function (x, y) {
          var cx = x + 1 - C, cy = y + 1 - R;
          cand.push({ x: x, y: y, z: z, d: Math.abs(cx) / C + Math.abs(cy) / R + rng() * 0.7 });
        };
        if (brick) {
          var vert = rng() < 0.25, at = {};
          layer.forEach(function (q) { at[q.x + ',' + q.y] = 1; });
          layer.forEach(function (q) {
            if (vert) { if (at[q.x + ',' + (q.y + 2)]) push(q.x, q.y + 1); }
            else if (at[(q.x + 2) + ',' + q.y]) push(q.x + 1, q.y);
          });
        } else if (!off) layer.forEach(function (q) { push(q.x, q.y); });
        else for (var y = 0; y <= 2 * R - 2; y++) for (var x = 0; x <= W2 - 2; x++) {
          if (cov[x + ',' + y] && cov[(x + 1) + ',' + y] && cov[x + ',' + (y + 1)] && cov[(x + 1) + ',' + (y + 1)]) push(x, y);
        }
        cand.sort(function (a, b) { return a.d - b.d; });
        var keep = cfg.keep[0] + rng() * (cfg.keep[1] - cfg.keep[0]);
        var want = Math.floor(layer.length * keep), next = [];
        for (var ci = 0; ci < cand.length && next.length < want; ci++) {
          var q = cand[ci], mx = W2 - 2 - q.x;
          var m = { x: mx, y: q.y, z: z };
          var clash = function (p) { return next.some(function (o) { return overlap(o, p); }); };
          if (clash(q)) continue;
          if (mx !== q.x) {
            if (overlap(q, m) || clash(m)) continue;
            next.push(q, m);
          } else next.push(q);
        }
        if (next.length < 2) break;
        next.forEach(function (q) { delete q.d; });
        tiles = tiles.concat(next);
        layer = next;
      }
      // số quân phải chẵn: bỏ một quân trên cùng nằm giữa trục đối xứng
      if (tiles.length % 2) {
        var top = -1;
        for (var i = tiles.length - 1; i >= 0; i--) if (tiles[i].x === W2 / 2 - 1) { top = i; break; }
        if (top < 0) top = tiles.length - 1;
        tiles.splice(top, 1);
      }
      if (tiles.length < tMin || tiles.length > tMax) continue;
      if (Math.abs(tiles.length - target) > Math.max(8, (tMax - tMin) * 0.3) && tries < 300) continue;
      return { tiles: tiles, cols: C, rows: R };
    }
    return null;
  }

  // ===== Quan hệ giữa các quân (tính một lần cho mỗi bàn) =====
  function links(tiles) {
    var n = tiles.length, up = [], left = [], right = [], under = [];
    for (var i = 0; i < n; i++) { up.push([]); left.push([]); right.push([]); under.push([]); }
    for (i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      if (i === j) continue;
      var a = tiles[i], b = tiles[j];
      if (b.z === a.z + 1 && overlap(a, b)) { up[i].push(j); under[j].push(i); }
      else if (b.z === a.z && Math.abs(b.y - a.y) < 2) {
        if (b.x === a.x - 2) left[i].push(j);
        else if (b.x === a.x + 2) right[i].push(j);
      }
    }
    return { up: up, left: left, right: right, under: under };
  }
  // Quân mở khi không còn quân nào ở tầng trên đè lên (đè một phần hay chồng kín đều tính).
  // Không còn luật kẹp hai bên trái phải.
  function isFree(i, on, lk) {
    if (!on[i]) return false;
    for (var k = 0; k < lk.up[i].length; k++) if (on[lk.up[i][k]]) return false;
    return true;
  }
  // Quân bị che kín: bốn ô nửa quân đều nằm dưới quân tầng trên còn trên bàn.
  // Quân như vậy úp mặt, phải lấy quân trên đi mới thấy hình.
  function isHidden(i, on, lk, tiles) {
    if (!on[i] || !lk.up[i].length) return false;
    var a = tiles[i], c = [0, 0, 0, 0];
    for (var k = 0; k < lk.up[i].length; k++) {
      var j = lk.up[i][k]; if (!on[j]) continue;
      var b = tiles[j];
      for (var q = 0; q < 4; q++) {
        var cx = a.x + (q & 1), cy = a.y + (q >> 1);
        if (cx >= b.x && cx <= b.x + 1 && cy >= b.y && cy <= b.y + 1) c[q] = 1;
      }
    }
    return c[0] && c[1] && c[2] && c[3] ? true : false;
  }
  function freeList(on, lk) {
    var out = [];
    for (var i = 0; i < on.length; i++) if (isFree(i, on, lk)) out.push(i);
    return out;
  }

  // Thứ tự nhấc ngược: trả về danh sách cặp [a, b] (a, b đều mở cùng lúc) hoặc null khi kẹt.
  // Ưu tiên nhấc quân đang đè lên nhiều quân khác (tầng cao, mép hàng) để ít khi kẹt.
  function removalOrder(tiles, lk, idxs, rng, far) {
    var n = tiles.length;
    for (var tries = 0; tries < 60; tries++) {
      var on = new Array(n).fill(false), left = idxs.length, order = [];
      idxs.forEach(function (i) { on[i] = true; });
      var stuck = false;
      while (left > 0) {
        var fr = freeList(on, lk);
        if (fr.length < 2) { stuck = true; break; }
        // trọng số: tầng cao + số quân đang nằm dưới + ngẫu nhiên
        var w = fr.map(function (i) {
          var u = 0; for (var k = 0; k < lk.under[i].length; k++) if (on[lk.under[i][k]]) u++;
          return tiles[i].z * 1.4 + u * 0.8 + rng() * 2.2;
        });
        var best = 0; for (var k = 1; k < fr.length; k++) if (w[k] > w[best]) best = k;
        var a = fr[best];
        var pool = fr.filter(function (i) { return i !== a; });
        var b;
        if (far && rng() < far) {
          // cặp xa nhau, khác tầng: người chơi khó đoán quân nào đi với quân nào
          var bestD = -1;
          for (k = 0; k < pool.length; k++) {
            var t1 = tiles[a], t2 = tiles[pool[k]];
            var d = Math.abs(t1.x - t2.x) + Math.abs(t1.y - t2.y) + Math.abs(t1.z - t2.z) * 3 + rng() * 4;
            if (d > bestD) { bestD = d; b = pool[k]; }
          }
        } else {
          var w2 = pool.map(function (i) { var u = 0; for (var k = 0; k < lk.under[i].length; k++) if (on[lk.under[i][k]]) u++; return tiles[i].z + u * 0.6 + rng() * 3; });
          var bb = 0; for (k = 1; k < pool.length; k++) if (w2[k] > w2[bb]) bb = k;
          b = pool[bb];
        }
        on[a] = false; on[b] = false; left -= 2;
        order.push([a, b]);
      }
      if (!stuck) return order;
    }
    return null;
  }

  // Gán loại mặt cho từng cặp. Mỗi loại có 1-3 cặp (thường 2 cặp = 4 quân như mạt chược).
  // spread = 0: các cặp cùng loại đứng gần nhau trong lời giải; spread = 1: rải xa nhau.
  function assignTypes(pairs, nTypes, rng, spread) {
    var P = pairs, K = Math.max(1, Math.min(nTypes, P));
    var count = [];
    for (var t = 0; t < K; t++) count.push(Math.floor(P / K));
    for (t = 0; t < P % K; t++) count[t]++;
    var slots = [];
    for (t = 0; t < K; t++) for (var c = 0; c < count[t]; c++) slots.push(t);
    if (spread <= 0) {
      // gom theo loại rồi xáo nhẹ từng đoạn ngắn
      for (var i = 0; i < slots.length; i += 3) {
        var seg = slots.slice(i, i + 3); shuffle(rng, seg);
        for (var j = 0; j < seg.length; j++) slots[i + j] = seg[j];
      }
      // xáo thứ tự các loại
      var perm = shuffle(rng, slots.map(function (_, k) { return k; }).slice(0, K));
      return slots.map(function (s) { return perm[s]; });
    }
    shuffle(rng, slots);
    if (spread >= 1) {
      // tách hai cặp cùng loại đứng liền nhau
      for (var pass = 0; pass < 3; pass++) for (i = 1; i < slots.length; i++) {
        if (slots[i] === slots[i - 1]) { var sw = Math.floor(rng() * slots.length), tmp = slots[i]; slots[i] = slots[sw]; slots[sw] = tmp; }
      }
    }
    return slots;
  }

  // ===== Người chơi máy (chỉ nhìn thấy như người thật) =====
  // Chỉ biết hình của quân không bị úp. Mỗi lượt chọn cặp mở được nhiều quân nhất, ưu tiên hình chỉ còn
  // đúng hai quân trên bàn mà mình nhìn thấy (ghép chắc chắn an toàn). Trả về true khi dọn hết bàn.
  function simPlay(tiles, lk, faces, on0, rng) {
    var n = tiles.length, on = on0 ? on0.slice() : new Array(n).fill(true), left = 0;
    for (var i = 0; i < n; i++) if (on[i]) left++;
    while (left > 0) {
      var fr = freeList(on, lk), by = {}, vis = {};
      for (i = 0; i < n; i++) if (on[i] && !isHidden(i, on, lk, tiles)) vis[faces[i]] = (vis[faces[i]] || 0) + 1;
      fr.forEach(function (i) { (by[faces[i]] = by[faces[i]] || []).push(i); });
      var best = null, bs = -1e9;
      Object.keys(by).forEach(function (f) {
        var a = by[f]; if (a.length < 2) return;
        for (var x = 0; x < a.length; x++) for (var y = x + 1; y < a.length; y++) {
          var p = a[x], q = a[y], g = 0;
          on[p] = false; on[q] = false;
          [p, q].forEach(function (t) { lk.under[t].forEach(function (u) { if (on[u] && isFree(u, on, lk)) g += 1; if (on[u] && !isHidden(u, on, lk, tiles)) g += 0.5; }); });
          on[p] = true; on[q] = true;
          var sc = g + (vis[f] === 2 ? 2 : 0) + (lk.under[p].length + lk.under[q].length) * 0.2 + rng() * 0.6;
          if (sc > bs) { bs = sc; best = [p, q]; }
        }
      });
      if (!best) return false;
      on[best[0]] = false; on[best[1]] = false; left -= 2;
    }
    return true;
  }
  // Thử nhiều cách chia hình cho các cặp của lời giải, giữ cách làm người chơi máy kẹt nhiều nhất.
  // Cách nào cũng dựa trên cùng một lời giải nên màn luôn giải được.
  function hardestTypes(tiles, lk, order, nTypes, rng, cfg) {
    var best = null, bestRate = -1, runs = 6;
    for (var c = 0; c < cfg.trap; c++) {
      var types = assignTypes(order.length, nTypes, rng, cfg.spread), faces = new Array(tiles.length), fail = 0;
      order.forEach(function (p, k) { faces[p[0]] = types[k]; faces[p[1]] = types[k]; });
      for (var r = 0; r < runs; r++) if (!simPlay(tiles, lk, faces, null, rng)) fail++;
      if (fail > bestRate) { bestRate = fail; best = types; }
      if (fail === runs) break;
    }
    return best;
  }

  // ===== Màn chơi =====
  function levelSize(cfg, n) { return Math.min(1, (n - 1) / cfg.grow); }
  function makeLevel(diff, n) {
    var cfg = DIFF[diff];
    var rng = rngOf(hash('aosen|' + (cfg.seed || diff) + '|' + n));
    var size = levelSize(cfg, n);
    for (var tries = 0; tries < 50; tries++) {
      var lay = makeLayout(rng, cfg, Math.min(1, size + rng() * 0.15));
      if (!lay) continue;
      var lk = links(lay.tiles), all = lay.tiles.map(function (_, i) { return i; });
      var order = removalOrder(lay.tiles, lk, all, rng, cfg.spread);
      if (!order) continue;
      var nTypes = cfg.four ? Math.floor(order.length / 2) : Math.round(cfg.types[0] + (cfg.types[1] - cfg.types[0]) * size);
      nTypes = Math.min(nTypes, SYMBOLS.length, order.length);
      var types = assignTypes(order.length, nTypes, rng, cfg.spread);
      if (cfg.trap) types = hardestTypes(lay.tiles, lk, order, nTypes, rng, cfg);
      // chọn bộ mặt dùng cho màn này (xáo theo màn để mỗi màn trông khác)
      var pick = pickFaces(rng, nTypes);
      var faces = new Array(lay.tiles.length);
      order.forEach(function (p, k) { faces[p[0]] = pick[types[k]]; faces[p[1]] = pick[types[k]]; });
      var pairs = order.length;
      return {
        diff: diff, n: n, tiles: lay.tiles, cols: lay.cols, rows: lay.rows, faces: faces, solution: order, links: lk,
        types: nTypes, limit: cfg.limit ? Math.round(pairs * cfg.limit / 5) * 5 + 20 : 0,
        par: Math.round(pairs * cfg.par)
      };
    }
    throw new Error('Không sinh được màn ' + diff + ' ' + n);
  }

  // Các cặp ghép được ngay bây giờ
  function moves(lv, on, faces) {
    var fr = freeList(on, lv.links), by = {}, out = [];
    fr.forEach(function (i) { (by[faces[i]] = by[faces[i]] || []).push(i); });
    Object.keys(by).forEach(function (f) {
      var a = by[f];
      for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) out.push([a[i], a[j]]);
    });
    return out;
  }

  // Xáo lại các quân còn lại sao cho vẫn giải được: dựng lại thứ tự nhấc trên các ô còn quân,
  // rồi chia lại đúng những mặt đang còn (theo cặp) vào các cặp đó.
  function reshuffle(lv, on, faces, seed) {
    var rng = rngOf(seed >>> 0), idxs = [];
    for (var i = 0; i < on.length; i++) if (on[i]) idxs.push(i);
    var cnt = {};
    idxs.forEach(function (i) { cnt[faces[i]] = (cnt[faces[i]] || 0) + 1; });
    var pairFaces = [];
    Object.keys(cnt).forEach(function (f) { for (var k = 0; k < cnt[f] / 2; k++) pairFaces.push(+f); });
    shuffle(rng, pairFaces);
    var order = removalOrder(lv.tiles, lv.links, idxs, rng, 0.3), newOn = on.slice(), map = null;
    if (!order) {
      // Các ô còn lại tự chúng đã kẹt (vd. hai quân chồng thẳng lên nhau): dời quân sang những ô
      // là phần cuối của một lời giải cho cả bàn, chọn cách giữ được nhiều ô cũ nhất.
      var all = lv.tiles.map(function (_, k) { return k; }), best = null, bestKeep = -1, need = idxs.length / 2;
      for (var t = 0; t < 24; t++) {
        var full = removalOrder(lv.tiles, lv.links, all, rng, 0);
        if (!full) continue;
        var tail = full.slice(full.length - need), keep = 0;
        tail.forEach(function (p) { if (on[p[0]]) keep++; if (on[p[1]]) keep++; });
        if (keep > bestKeep) { bestKeep = keep; best = tail; }
      }
      if (!best) return null;
      order = best;
      newOn = new Array(on.length).fill(false);
      order.forEach(function (p) { newOn[p[0]] = true; newOn[p[1]] = true; });
      var from = idxs.filter(function (k) { return !newOn[k]; }), to = [];
      for (i = 0; i < newOn.length; i++) if (newOn[i] && !on[i]) to.push(i);
      map = from.map(function (k, j) { return [k, to[j]]; });
    }
    var nf = faces.slice();
    order.forEach(function (p, k) { nf[p[0]] = pairFaces[k]; nf[p[1]] = pairFaces[k]; });
    // trùng hệt bản cũ thì thử lại với hạt khác
    var same = !map && idxs.every(function (k) { return nf[k] === faces[k]; });
    if (same && idxs.length > 4 && seed % 97 !== 3) return reshuffle(lv, on, faces, (seed * 31 + 7) >>> 0);
    return { faces: nf, solution: order, on: newOn, moved: map };
  }

  // Rất khó: lượt xáo cũng chọn trong vài cách chia lại cách khó nhất (vẫn luôn giải được).
  function reshuffleFor(lv, on, faces, seed) {
    var cfg = DIFF[lv.diff], first = reshuffle(lv, on, faces, seed);
    if (!cfg || !cfg.trap || !first) return first;
    var rng = rngOf((seed ^ 0x9e3779b9) >>> 0), best = first, bestFail = -1;
    for (var c = 0; c < 8; c++) {
      var r = c ? reshuffle(lv, on, faces, (seed + c * 7919) >>> 0) : first;
      if (!r) continue;
      var fail = 0;
      for (var k = 0; k < 4; k++) if (!simPlay(lv.tiles, lv.links, r.faces, r.on, rng)) fail++;
      if (fail > bestFail) { bestFail = fail; best = r; }
    }
    return best;
  }

  // Kiểm tra một lời giải (dùng trong công cụ kiểm tra)
  function verify(lv, faces, order, on0) {
    var on = on0 ? on0.slice() : new Array(lv.tiles.length).fill(true);
    for (var k = 0; k < order.length; k++) {
      var a = order[k][0], b = order[k][1];
      if (a === b || faces[a] !== faces[b] || !isFree(a, on, lv.links) || !isFree(b, on, lv.links)) return false;
      on[a] = false; on[b] = false;
    }
    return on.every(function (v) { return !v; });
  }

  var api = { SYMBOLS: SYMBOLS, DIFF: DIFF, ORDER: ORDER, makeLevel: makeLevel, isFree: isFree, isHidden: isHidden, freeList: freeList,
    moves: moves, reshuffle: reshuffleFor, reshuffleBasic: reshuffle, verify: verify, simPlay: simPlay, rngOf: rngOf, hash: hash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MCore = api;
})(this);
