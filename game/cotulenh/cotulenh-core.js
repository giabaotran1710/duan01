/* Cờ Tư Lệnh: luật và máy chơi (không phụ thuộc giao diện, chạy được cả trong Node để kiểm tra).
 *
 * Bàn cờ: 11 đường dọc (x = 0..10) × 12 đường ngang (y = 0..11), quân đứng trên giao điểm. y = 0 là phía quân Xanh (đi trước).
 *  - Biển: x <= 1. Bờ biển: x = 2 (cả tàu lẫn quân bộ đứng được). Đất liền: x >= 2.
 *  - Sông nằm giữa y = 5 và y = 6. Hai chỗ cạn ở x = 5 và x = 7: pháo, cao xạ, tên lửa chỉ qua sông ở đó (đi thẳng dọc).
 * Luật theo trang luật Cờ Tư Lệnh của Board Game Arena và bản luật gốc (vị trí xuất phát), xem NGUON.txt.
 * Những chỗ luật để ngỏ (ghi rõ trong bảng luật trong game):
 *  - Không có cõng/chở quân (công binh cõng pháo, tàu chở quân...): quân nặng chỉ qua sông ở chỗ cạn.
 *  - Nước đi làm Tư lệnh của mình bị ăn ngay thì không được đi (như "chiếu" trong cờ tướng). Hết nước đi là thua.
 *  - 120 nước liền không ai ăn quân nào thì hoà.
 */
(function (root) {
  'use strict';
  var W = 11, H = 12, N = W * H;
  var RIVER_LO = 5, FORDS = [5, 7];

  // r: tầm đi/ăn theo đường thẳng; d: tầm theo đường chéo (0 = không đi chéo); jump: bay/bắn vượt quân chắn
  var TYPES = {
    C: { name: 'Tư lệnh',    short: 'TL', v: 900, r: 99, d: 0 },
    H: { name: 'Sở chỉ huy', short: 'SC', v: 15,  r: 0,  d: 0 },
    I: { name: 'Bộ binh',    short: 'BB', v: 10,  r: 1,  d: 0 },
    M: { name: 'Dân quân',   short: 'DQ', v: 10,  r: 1,  d: 1 },
    E: { name: 'Công binh',  short: 'CB', v: 10,  r: 1,  d: 0 },
    T: { name: 'Xe tăng',    short: 'XT', v: 20,  r: 2,  d: 0 },
    A: { name: 'Pháo binh',  short: 'PB', v: 30,  r: 3,  d: 3, jump: true, heavy: true },
    G: { name: 'Pháo cao xạ', short: 'CX', v: 10, r: 1,  d: 0, heavy: true },
    S: { name: 'Tên lửa',    short: 'TN', v: 20,  r: 2,  d: 1, heavy: true },
    F: { name: 'Máy bay',    short: 'MB', v: 40,  r: 4,  d: 4, jump: true },
    N: { name: 'Tàu chiến',  short: 'HQ', v: 80,  r: 4,  d: 4 }
  };
  // Quân phá được Sở chỉ huy
  var HQ_BREAKERS = { E: 1, T: 1, A: 1, F: 1 };

  // Vị trí xuất phát của bên Xanh (x, y); bên Đỏ đối xứng qua giữa sông (y -> 11 - y)
  var START = [
    ['C', 6, 0], ['H', 5, 1], ['H', 7, 1], ['N', 1, 1], ['N', 2, 3],
    ['F', 4, 2], ['F', 8, 2], ['G', 3, 2], ['G', 9, 2], ['S', 6, 2],
    ['A', 4, 3], ['A', 8, 3], ['T', 5, 3], ['T', 7, 3],
    ['I', 2, 4], ['I', 10, 4], ['E', 3, 4], ['E', 9, 4], ['M', 6, 4]
  ];

  var ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

  function idx(x, y) { return y * W + x; }
  function X(i) { return i % W; }
  function Y(i) { return (i / W) | 0; }
  function onBoard(x, y) { return x >= 0 && x < W && y >= 0 && y < H; }
  function water(x) { return x <= 2; }
  function canStand(t, x) {
    if (t === 'F') return true;
    if (t === 'N') return x <= 2;
    return x >= 2;
  }
  function crossesRiver(y1, y2) { return (y1 <= RIVER_LO) !== (y2 <= RIVER_LO); }
  function riverOk(t, x1, y1, x2, y2) {
    if (!TYPES[t].heavy || !crossesRiver(y1, y2)) return true;
    return x1 === x2 && FORDS.indexOf(x1) >= 0;
  }

  function newGame(mode) {
    var b = new Array(N);
    for (var i = 0; i < N; i++) b[i] = null;
    START.forEach(function (p) {
      b[idx(p[1], p[2])] = { t: p[0], s: 0, h: false, inn: null };
      b[idx(p[1], H - 1 - p[2])] = { t: p[0], s: 1, h: false, inn: null };
    });
    return { b: b, turn: 0, quiet: 0, ply: 0, mode: mode || 'full', lost: [{}, {}], over: null, hist: [] };
  }

  // Vành đai phòng không của bên `s` (ô bị bắn nếu máy bay bên kia bay vào)
  function airZones(b, s) {
    var z = new Uint8Array(N);
    for (var i = 0; i < N; i++) {
      var p = b[i]; if (!p || p.s !== s) continue;
      var x = X(i), y = Y(i), r = 0, d = 0;
      if (p.t === 'G' || p.t === 'N') r = 1;
      else if (p.t === 'S') { r = 2; d = 1; }
      else continue;
      if (p.h) { r++; if (d) d++; }
      z[i] = 1;
      for (var k = 0; k < 4; k++) {
        for (var s1 = 1; s1 <= r; s1++) { var xx = x + ORTH[k][0] * s1, yy = y + ORTH[k][1] * s1; if (onBoard(xx, yy)) z[idx(xx, yy)] = 1; }
        for (var s2 = 1; s2 <= d; s2++) { var xd = x + DIAG[k][0] * s2, yd = y + DIAG[k][1] * s2; if (onBoard(xd, yd)) z[idx(xd, yd)] = 1; }
      }
    }
    return z;
  }

  function canCapture(att, tgt) {
    if (tgt.t === 'H') return !!HQ_BREAKERS[att.t];
    return true;
  }

  // Sinh nước đi giả hợp lệ (chưa xét Tư lệnh mình có bị ăn sau đó không).
  // Nước đi: {f, t, cap (ăn), stay (bắn tại chỗ), kam (máy bay lao vào trận địa phòng không), hq (Tư lệnh vào hầm), out (Tư lệnh ra khỏi hầm)}
  function genPiece(st, i, out, zones) {
    var b = st.b, p = b[i], s = st.turn;
    if (!p || p.s !== s) return;
    var x = X(i), y = Y(i), k, step, xx, yy, j, q;
    if (p.t === 'H') {
      if (p.inn) genCommander(b, i, out, p.inn, true);
      return;
    }
    if (p.t === 'C') { genCommander(b, i, out, p, false); return; }
    var T = TYPES[p.t];
    var r = T.r + (p.h ? 1 : 0), d = T.d ? T.d + (p.h ? 1 : 0) : (p.h ? r : 0);
    if (p.t === 'S' && p.h) d = 2;
    if (p.t === 'N') { genNavy(b, i, p, out, r); return; }
    var isAir = p.t === 'F', ez = isAir && !p.h ? zones : null;
    for (var pass = 0; pass < 2; pass++) {
      var dirs = pass ? DIAG : ORTH, rng = pass ? d : r;
      if (!rng) continue;
      for (k = 0; k < 4; k++) {
        var zoneHit = false;
        for (step = 1; step <= rng; step++) {
          xx = x + dirs[k][0] * step; yy = y + dirs[k][1] * step;
          if (!onBoard(xx, yy)) break;
          j = idx(xx, yy); q = b[j];
          if (ez && ez[j]) zoneHit = true;
          if (!q) {
            if (zoneHit) { if (T.jump) continue; break; }
            if (canStand(p.t, xx) && riverOk(p.t, x, y, xx, yy)) out.push({ f: i, t: j });
            else if (!T.jump && !canStand(p.t, xx)) break;
            continue;
          }
          if (q.s !== s) {
            if (canCapture(p, q)) {
              if (isAir && !p.h && (q.t === 'G' || q.t === 'S')) out.push({ f: i, t: j, cap: 1, kam: 1 });
              else if (!zoneHit) {
                var stay = !canStand(p.t, xx);
                if (stay || riverOk(p.t, x, y, xx, yy)) out.push({ f: i, t: j, cap: 1, stay: stay ? 1 : 0 });
              }
            }
          }
          if (!T.jump) break;
        }
      }
    }
  }

  function genCommander(b, i, out, c, inHq) {
    var x = X(i), y = Y(i), s = c.s;
    for (var k = 0; k < 4; k++) {
      for (var step = 1; step < 12; step++) {
        var xx = x + ORTH[k][0] * step, yy = y + ORTH[k][1] * step;
        if (!onBoard(xx, yy) || xx < 2) break;
        var j = idx(xx, yy), q = b[j];
        if (!q) { out.push({ f: i, t: j, out: inHq ? 1 : 0 }); continue; }
        if (q.s === s) { if (q.t === 'H' && !q.inn) out.push({ f: i, t: j, hq: 1, out: inHq ? 1 : 0 }); break; }
        if (step === 1 && q.t !== 'H') out.push({ f: i, t: j, cap: 1, out: inHq ? 1 : 0 });
        break;
      }
    }
    // Ăn tàu địch sát bờ (Tư lệnh không xuống biển nên bắn tại chỗ)
    if (x === 2) {
      var jn = idx(1, y), qn = b[jn];
      if (qn && qn.s !== s) out.push({ f: i, t: jn, cap: 1, stay: 1, out: 0, fromHq: inHq ? 1 : 0 });
    }
  }

  function genNavy(b, i, p, out, r) {
    var x = X(i), y = Y(i), s = p.s, landR = r - 1;
    var all = ORTH.concat(DIAG);
    for (var k = 0; k < 8; k++) {
      var moving = true;
      for (var step = 1; step <= r; step++) {
        var xx = x + all[k][0] * step, yy = y + all[k][1] * step;
        if (!onBoard(xx, yy)) break;
        var j = idx(xx, yy), q = b[j];
        if (moving) {
          if (!water(xx)) moving = false;
          else if (!q) { out.push({ f: i, t: j }); continue; }
        }
        if (!q) continue;
        if (q.s === s) { if (q.t === 'N') break; continue; }
        // quân địch: tàu bắn tàu tới r ô, bắn mục tiêu trên bờ tới r - 1 ô
        if (q.t === 'N' || step <= landR) {
          if (canCapture(p, q)) out.push({ f: i, t: j, cap: 1, stay: (moving && water(xx)) ? 0 : 1 });
        }
        if (q.t === 'N') break;
      }
    }
  }

  function genAll(st) {
    var out = [], zones = airZones(st.b, 1 - st.turn);
    for (var i = 0; i < N; i++) { var p = st.b[i]; if (p && p.s === st.turn) genPiece(st, i, out, zones); }
    return out;
  }

  // Làm/hoàn tác nước đi (dùng cho máy tìm nước). Trả về bản ghi để hoàn tác.
  function make(st, m) {
    var b = st.b, from = b[m.f], to = b[m.t];
    var rec = { m: m, from: from, to: to, fromInn: from ? from.inn : null, toInn: to ? to.inn : null, quiet: st.quiet, over: st.over };
    var mover = (from.t === 'H') ? from.inn : from;
    if (m.cap) {
      st.quiet = 0;
      if (to.t === 'C' || (to.t === 'H' && to.inn)) st.over = { win: st.turn, why: 'tl' };
      if (m.kam) { b[m.t] = null; vacate(b, m.f, from); }
      else if (m.stay) { b[m.t] = null; }
      else { b[m.t] = mover; vacate(b, m.f, from); }
    } else {
      st.quiet++;
      if (m.hq) { to.inn = mover; vacate(b, m.f, from); }
      else { b[m.t] = mover; vacate(b, m.f, from); }
    }
    st.turn ^= 1; st.ply++;
    return rec;
  }
  function vacate(b, i, from) { if (from.t === 'H' && from.inn) from.inn = null; else b[i] = null; }
  function unmake(st, rec) {
    var b = st.b, m = rec.m;
    st.turn ^= 1; st.ply--;
    b[m.f] = rec.from; if (rec.from) rec.from.inn = rec.fromInn;
    b[m.t] = rec.to; if (rec.to) rec.to.inn = rec.toInn;
    st.quiet = rec.quiet; st.over = rec.over;
  }

  function commanderAt(b, s) {
    for (var i = 0; i < N; i++) {
      var p = b[i]; if (!p || p.s !== s) continue;
      if (p.t === 'C' || (p.t === 'H' && p.inn)) return i;
    }
    return -1;
  }
  // Bên `s` có đang bị chiếu (Tư lệnh bị ăn được ngay) không
  function inCheck(st, s) {
    var c = commanderAt(st.b, s);
    if (c < 0) return true;
    var keep = st.turn; st.turn = 1 - s;
    var ms = genAll(st); st.turn = keep;
    for (var k = 0; k < ms.length; k++) if (ms[k].cap && ms[k].t === c) return true;
    return false;
  }
  function attackers(st, s) { // các ô quân bên 1-s đang chiếu Tư lệnh bên s
    var c = commanderAt(st.b, s), res = [];
    if (c < 0) return res;
    var keep = st.turn; st.turn = 1 - s;
    var ms = genAll(st); st.turn = keep;
    ms.forEach(function (m) { if (m.cap && m.t === c && res.indexOf(m.f) < 0) res.push(m.f); });
    return res;
  }
  function legalMoves(st) {
    if (st.over) return [];
    var ms = genAll(st), res = [], s = st.turn;
    for (var k = 0; k < ms.length; k++) {
      var rec = make(st, ms[k]);
      var bad = !st.over && inCheck(st, s);
      unmake(st, rec);
      if (!bad) res.push(ms[k]);
    }
    return res;
  }

  // Đi một nước thật trong ván: ghi lịch sử, phong anh hùng, xét thắng thua.
  function play(st, m) {
    var mover = st.b[m.f].t === 'H' ? st.b[m.f].inn : st.b[m.f];
    var victim = m.cap ? (st.b[m.t].t === 'H' && st.b[m.t].inn ? st.b[m.t].inn : st.b[m.t]) : null;
    var snap = JSON.stringify({ b: st.b, turn: st.turn, quiet: st.quiet, ply: st.ply, lost: st.lost, over: st.over });
    var s = st.turn;
    make(st, m);
    var info = { mover: mover, victim: victim, heroes: [], check: false, lostSelf: m.kam ? mover : null };
    if (m.cap) {
      var add = function (side, t) { st.lost[side][t] = (st.lost[side][t] || 0) + 1; };
      if (victim) add(1 - s, victim.t);
      if (m.kam) add(s, 'F');
    }
    st.hist.push(snap);
    if (!st.over) {
      // Quân đang chiếu Tư lệnh địch được phong anh hùng
      var at = attackers(st, 1 - s);
      if (at.length) {
        info.check = true;
        at.forEach(function (i) {
          var p = st.b[i]; if (p && p.t !== 'C' && p.t !== 'H' && !p.h) { p.h = true; info.heroes.push(i); }
        });
      }
    }
    checkEnd(st);
    return info;
  }
  function undo(st) {
    if (!st.hist.length) return false;
    var o = JSON.parse(st.hist.pop());
    st.b = o.b; st.turn = o.turn; st.quiet = o.quiet; st.ply = o.ply; st.lost = o.lost; st.over = o.over;
    return true;
  }
  function checkEnd(st) {
    if (st.over) return st.over;
    if (st.mode === 'battle') {
      for (var s = 0; s < 2; s++) {
        var L = st.lost[s], w = 1 - s;
        if ((L.N || 0) >= 2) { st.over = { win: w, why: 'hai' }; break; }
        if ((L.F || 0) >= 2) { st.over = { win: w, why: 'khong' }; break; }
        if ((L.T || 0) >= 2 && (L.A || 0) >= 2 && (L.I || 0) >= 2) { st.over = { win: w, why: 'bo' }; break; }
      }
      if (st.over) return st.over;
    }
    if (st.quiet >= 120) { st.over = { win: -1, why: 'hoa' }; return st.over; }
    if (!legalMoves(st).length) st.over = { win: 1 - st.turn, why: 'het' };
    return st.over;
  }

  // ===== Máy chơi: negamax cắt tỉa alpha-beta, có tìm thêm các nước ăn quân =====
  var WIN = 100000;
  function evaluate(st) {
    var b = st.b, sc = 0, cx = [-1, -1], cy = [0, 0];
    for (var s = 0; s < 2; s++) { var ci = commanderAt(b, s); if (ci >= 0) { cx[s] = X(ci); cy[s] = Y(ci); } }
    for (var i = 0; i < N; i++) {
      var p = b[i]; if (!p) continue;
      var v = TYPES[p.t].v + (p.h ? 10 : 0);
      if (p.inn) v += TYPES.C.v + 6;
      var y = Y(i), x = X(i), adv = p.s === 0 ? y : H - 1 - y, e = 1 - p.s;
      if (p.t === 'C') v -= adv * 2;
      else if (p.t !== 'H' && p.t !== 'G' && p.t !== 'S' && cx[e] >= 0) {
        // áp sát Tư lệnh địch
        var dist = Math.abs(x - cx[e]) + Math.abs(y - cy[e]);
        v += Math.max(0, 14 - dist) * (p.t === 'N' ? 0.3 : 1.1);
        if (p.t === 'I' || p.t === 'M' || p.t === 'T' || p.t === 'E') v += adv * 0.9;
        if (adv >= 6 && (p.t === 'T' || p.t === 'A' || p.t === 'I' || p.t === 'M')) v += 3; // đã sang sông
      }
      if (x >= 3 && x <= 8) v += 0.5;
      sc += p.s === st.turn ? v : -v;
    }
    return sc;
  }
  function order(st, ms) {
    var b = st.b;
    ms.forEach(function (m) {
      var k = 0;
      if (m.cap) {
        var q = b[m.t], a = b[m.f];
        k = 1000 + (q.inn ? 5000 : TYPES[q.t].v * 10) - (a.t === 'H' ? 0 : TYPES[a.t].v);
        if (m.kam) k -= 400;
      }
      m.k = k;
    });
    ms.sort(function (a, c) { return c.k - a.k; });
    return ms;
  }
  function search(st, depth, alpha, beta, ctx, qd) {
    if (st.over) return st.over.win === -1 ? 0 : (st.over.win === st.turn ? WIN : -WIN + st.ply);
    if ((++ctx.nodes & 1023) === 0 && Date.now() > ctx.deadline) ctx.stop = true;
    if (ctx.stop) return 0;
    var stand = depth <= 0;
    if (stand) {
      var e = evaluate(st);
      if (qd >= 4) return e;
      if (e >= beta) return e;
      if (e > alpha) alpha = e;
    }
    var ms = order(st, genAll(st)), best = stand ? alpha : -WIN * 2, any = false;
    for (var k = 0; k < ms.length; k++) {
      var m = ms[k];
      if (stand && !m.cap) continue;
      var rec = make(st, m);
      var v = -search(st, depth - 1, -beta, -alpha, ctx, stand ? qd + 1 : 0);
      unmake(st, rec); any = true;
      if (ctx.stop) return 0;
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    if (!stand && !any) return -WIN + st.ply;
    return best;
  }
  // level: 0 Dễ, 1 Vừa, 2 Khó
  function think(st, level, rnd) {
    rnd = rnd || Math.random;
    var root = legalMoves(st);
    if (!root.length) return null;
    var maxD = [1, 2, 4][level] || 2, budget = [300, 900, 1800][level] || 900;
    var ctx = { nodes: 0, deadline: Date.now() + budget, stop: false };
    var bestM = root[0], scores = null;
    order(st, root);
    for (var d = 1; d <= maxD; d++) {
      var sc = [], alpha = -WIN * 2, cur = null;
      for (var k = 0; k < root.length; k++) {
        var rec = make(st, root[k]);
        var v = -search(st, d - 1, -WIN * 2, -alpha + (level === 0 ? 40 : 0), ctx, 0);
        unmake(st, rec);
        if (ctx.stop) break;
        sc.push([root[k], v]);
        if (v > alpha) { alpha = v; cur = root[k]; }
      }
      if (ctx.stop && d > 1) break;
      if (cur) bestM = cur;
      scores = sc;
      // nước tốt nhất lên đầu cho vòng sau
      root.sort(function (a, c) { return (a === bestM ? -1 : 0) - (c === bestM ? -1 : 0); });
      ctx.depth = d;
      if (ctx.stop) break;
    }
    think.last = ctx;
    if (level === 0 && scores && scores.length) {
      // Dễ: chọn ngẫu nhiên trong các nước không quá tệ so với nước tốt nhất
      var top = scores.reduce(function (a, c) { return Math.max(a, c[1]); }, -WIN * 2);
      var ok = scores.filter(function (c) { return c[1] >= top - 25; });
      if (rnd() < 0.85) bestM = ok[Math.floor(rnd() * ok.length)][0];
    }
    return bestM;
  }

  var api = { W: W, H: H, N: N, TYPES: TYPES, FORDS: FORDS, RIVER_LO: RIVER_LO, idx: idx, X: X, Y: Y,
    newGame: newGame, legalMoves: legalMoves, play: play, undo: undo, think: think, inCheck: inCheck,
    attackers: attackers, airZones: airZones, commanderAt: commanderAt, genAll: genAll, make: make, unmake: unmake, evaluate: evaluate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CTL = api;
})(this);
