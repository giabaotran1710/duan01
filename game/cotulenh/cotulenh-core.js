/* Cờ Tư Lệnh: luật và máy chơi (không phụ thuộc giao diện, chạy được cả trong Node để kiểm tra).
 *
 * Bàn cờ: 11 đường dọc (x = 0..10) × 12 đường ngang (y = 0..11), quân đứng trên giao điểm. y = 0 là phía quân Xanh (đi trước).
 *  - Biển: x <= 1. Bờ biển: x = 2 (tàu lẫn quân bộ đứng được). Đất liền: x >= 2.
 *  - Sông nằm giữa y = 5 và y = 6. Hai ngầm cạn ở x = 5 và x = 7. Đoạn cửa sông (x = 3, 4 sát sông) tàu vào được.
 *  - Pháo binh, cao xạ, tên lửa qua đoạn nước sâu phải được công binh cõng; qua ngầm cạn thì tự đi (thẳng dọc);
 *    khi ăn quân ở bờ bên kia thì qua sông chỗ nào cũng được.
 * Luật theo trang luật Cờ Tư Lệnh của Board Game Arena và bản luật gốc (vị trí xuất phát, chở quân), xem NGUON.txt.
 *
 * Quân cờ: { id, t (loại), s (phe), h (anh hùng), c: [quân đang được chở] }. Ô bàn cờ giữ quân đứng trên cùng (quân chở).
 * Chở quân: xe tăng chở 1 (Tư lệnh, bộ binh, dân quân); máy bay chở 1 (thêm xe tăng); tàu chiến chở 2 (thêm máy bay);
 *   công binh cõng 1 quân nặng (pháo binh, cao xạ, tên lửa); Sở chỉ huy chứa Tư lệnh. Lên xe mất một nước.
 * Nước tổ hợp: chồng quân có từ 2 quân trở lên khi đến lượt, mỗi quân trong chồng được đi/đánh một lần trong cùng lượt
 *   (quân chở chở cả chồng đi, quân trên lưng đánh từ chỗ đang đứng), kết thúc lượt lúc nào cũng được.
 * Những chỗ luật để ngỏ (ghi rõ trong bảng luật trong game):
 *  - Nước đi làm Tư lệnh của mình bị ăn ngay thì không được đi (như "chiếu" trong cờ tướng). Hết nước đi là thua.
 *  - Lộ mặt Tư lệnh tính cả hàng ngang lẫn hàng dọc. Tư lệnh ngồi trong xe, máy bay, tàu hay Sở chỉ huy thì không lộ mặt.
 *  - 120 nước liền không ai ăn quân nào thì hoà.
 */
(function (root) {
  'use strict';
  var W = 11, H = 12, N = W * H;
  var RIVER_LO = 5, FORDS = [5, 7];

  // r: tầm đi/ăn theo đường thẳng; d: tầm theo đường chéo (0 = không đi chéo); jump: bay/bắn vượt quân chắn
  // v: giá trị cho máy tính toán; pt: điểm theo luật (khi bị diệt)
  var TYPES = {
    C: { name: 'Tư lệnh',     v: 900, pt: 100, r: 99, d: 0 },
    H: { name: 'Sở chỉ huy',  v: 15,  pt: 0,   r: 0,  d: 0 },
    I: { name: 'Bộ binh',     v: 10,  pt: 10,  r: 1,  d: 0 },
    M: { name: 'Dân quân',    v: 10,  pt: 10,  r: 1,  d: 1 },
    E: { name: 'Công binh',   v: 10,  pt: 10,  r: 1,  d: 0 },
    T: { name: 'Xe tăng',     v: 20,  pt: 20,  r: 2,  d: 0 },
    A: { name: 'Pháo binh',   v: 30,  pt: 30,  r: 3,  d: 3, jump: true, heavy: true },
    G: { name: 'Pháo cao xạ', v: 10,  pt: 10,  r: 1,  d: 0, heavy: true },
    S: { name: 'Tên lửa',     v: 20,  pt: 20,  r: 2,  d: 1, heavy: true },
    F: { name: 'Máy bay',     v: 40,  pt: 40,  r: 4,  d: 4, jump: true },
    N: { name: 'Tàu chiến',   v: 80,  pt: 80,  r: 4,  d: 4 }
  };
  // Quân phá được Sở chỉ huy
  var HQ_BREAKERS = { E: 1, T: 1, A: 1, F: 1, N: 1 };
  // Quân chở: số chỗ và loại quân chở được
  var CARRY = { T: { n: 1, can: 'CIM' }, F: { n: 1, can: 'CIMT' }, N: { n: 2, can: 'CIMTF' }, E: { n: 1, can: 'AGS' }, H: { n: 1, can: 'C' } };

  // Vị trí xuất phát của bên Xanh (x, y); bên Đỏ đối xứng qua giữa sông (y -> 11 - y)
  var START = [
    ['C', 6, 0], ['H', 5, 1], ['H', 7, 1], ['N', 1, 1], ['N', 2, 3],
    ['F', 4, 2], ['F', 8, 2], ['G', 3, 2], ['G', 9, 2], ['S', 6, 2],
    ['A', 4, 3], ['A', 8, 3], ['T', 5, 3], ['T', 7, 3],
    ['I', 2, 4], ['I', 10, 4], ['E', 3, 4], ['E', 9, 4], ['M', 6, 4]
  ];

  var ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var ALL8 = ORTH.concat(DIAG);

  function idx(x, y) { return y * W + x; }
  function X(i) { return i % W; }
  function Y(i) { return (i / W) | 0; }
  function onBoard(x, y) { return x >= 0 && x < W && y >= 0 && y < H; }
  // Đoạn cửa sông tàu vào được (sát sông, phía ngoài ngầm cạn thứ nhất)
  function mouth(x, y) { return (x === 3 || x === 4) && (y === RIVER_LO || y === RIVER_LO + 1); }
  function water(x, y) { return x <= 2 || mouth(x, y); }
  function offshore(x) { return x <= 1; }
  function canStand(t, x, y) {
    if (t === 'F') return true;
    if (t === 'N') return water(x, y);
    return x >= 2;
  }
  function crossesRiver(y1, y2) { return (y1 <= RIVER_LO) !== (y2 <= RIVER_LO); }
  // Quân nặng tự qua sông chỉ ở ngầm cạn, theo đường thẳng dọc
  function riverOk(t, x1, y1, x2, y2) {
    if (!TYPES[t].heavy || !crossesRiver(y1, y2)) return true;
    return x1 === x2 && FORDS.indexOf(x1) >= 0;
  }

  function mk(id, t, s) { return { id: id, t: t, s: s, h: false, c: [] }; }
  function newGame(mode) {
    var b = new Array(N), id = 0;
    for (var i = 0; i < N; i++) b[i] = null;
    START.forEach(function (p) {
      b[idx(p[1], p[2])] = mk(id++, p[0], 0);
      b[idx(p[1], H - 1 - p[2])] = mk(id++, p[0], 1);
    });
    return { b: b, turn: 0, quiet: 0, ply: 0, mode: mode || 'full', lost: [{}, {}], pts: [0, 0], over: null, combo: null, hist: [] };
  }

  function members(p) { return p ? [p].concat(p.c) : []; }
  function hasType(p, t) { if (!p) return false; if (p.t === t) return true; for (var k = 0; k < p.c.length; k++) if (p.c[k].t === t) return true; return false; }
  function hasC(p) { return hasType(p, 'C'); }
  // Quân `car` (đang chở `car.c`) nhận thêm các quân `list` được không
  function canLoad(car, list) {
    var cy = CARRY[car.t]; if (!cy) return false;
    if (car.c.length + list.length > cy.n) return false;
    for (var k = 0; k < list.length; k++) if (cy.can.indexOf(list[k].t) < 0) return false;
    return true;
  }
  // Ghép chồng `mv` (quân đi, cùng quân nó chở) với chồng `at` ở ô đích: 'in' (mv lên at), 'up' (mv chở at), 0 (không được)
  function joinKind(mv, at, x, y) {
    if (!at || at.s !== mv.s) return 0;
    if (canLoad(at, members(mv))) return 'in';
    if (canStand(mv.t, x, y) && canLoad(mv, members(at))) return 'up';
    return 0;
  }
  // Quân trên lưng khi tách ra đi một mình
  function soloOf(p) { return { id: p.id, t: p.t, s: p.s, h: p.h, c: [] }; }
  function findIn(top, id) { for (var k = 0; k < top.c.length; k++) if (top.c[k].id === id) return top.c[k]; return null; }

  // Vành đai phòng không của bên `s` (ô bị bắn nếu máy bay bên kia bay vào)
  function airZones(b, s) {
    var z = new Uint8Array(N);
    for (var i = 0; i < N; i++) {
      var top = b[i]; if (!top || top.s !== s) continue;
      var ms = members(top);
      for (var m = 0; m < ms.length; m++) {
        var p = ms[m], x = X(i), y = Y(i), r = 0, d = 0;
        if (p.t === 'G' || p.t === 'N') r = 1;
        else if (p.t === 'S') { r = 2; d = 1; }
        else continue;
        z[i] = 1;
        for (var k = 0; k < 4; k++) {
          for (var s1 = 1; s1 <= r; s1++) { var xx = x + ORTH[k][0] * s1, yy = y + ORTH[k][1] * s1; if (onBoard(xx, yy)) z[idx(xx, yy)] = 1; }
          for (var s2 = 1; s2 <= d; s2++) { var xd = x + DIAG[k][0] * s2, yd = y + DIAG[k][1] * s2; if (onBoard(xd, yd)) z[idx(xd, yd)] = 1; }
        }
      }
    }
    return z;
  }
  function isAA(p) { return hasType(p, 'G') || hasType(p, 'S') || hasType(p, 'N'); }

  function canCapture(att, tgt) {
    if (tgt.t === 'H') return !!HQ_BREAKERS[att.t];
    return true;
  }
  // Tầm đi [thẳng, chéo] của một quân (anh hùng: thêm 1 ô, đi chéo được; Sở chỉ huy anh hùng đi như bộ binh anh hùng)
  function ranges(p) {
    var T = TYPES[p.t === 'H' ? 'I' : p.t], r = T.r, d = T.d;
    if (p.h) { r++; d = d ? d + 1 : r; }
    return [r, d];
  }

  // ===== Sinh nước đi giả hợp lệ (chưa xét Tư lệnh mình có bị ăn sau đó không) =====
  // Nước đi: { f, t, a (id quân đi), sub (1 = quân trên lưng tách ra), cap, stay (bắn tại chỗ / ném bom rồi về),
  //            kam (máy bay lao vào trận địa phòng không), join ('in' lên xe / 'up' chở quân ở ô đích), pass (kết thúc lượt) }
  function genActor(st, i, p, sub, out, zones) {
    var b = st.b, s = p.s, x = X(i), y = Y(i);
    if (p.t === 'C') { genCommander(st, i, p, sub, out); return; }
    if (p.t === 'H' && !p.h) return;
    if (p.t === 'N') { genNavy(b, i, p, sub, out); return; }
    var T = TYPES[p.t === 'H' ? 'I' : p.t], rg = ranges(p), isAir = p.t === 'F', ez = isAir && !p.h ? zones : null;
    var self = sub ? soloOf(p) : p;
    for (var pass = 0; pass < 2; pass++) {
      var dirs = pass ? DIAG : ORTH, rng = pass ? rg[1] : rg[0];
      if (!rng) continue;
      for (var k = 0; k < 4; k++) {
        var zoneBefore = false;
        for (var step = 1; step <= rng; step++) {
          var xx = x + dirs[k][0] * step, yy = y + dirs[k][1] * step;
          if (!onBoard(xx, yy)) break;
          var j = idx(xx, yy), q = b[j], inZone = ez ? ez[j] : 0, clear = !inZone && !zoneBefore;
          if (!q) {
            if (clear && canStand(p.t, xx, yy) && riverOk(p.t, x, y, xx, yy)) out.push({ f: i, t: j, a: p.id, sub: sub });
            else if (!T.jump && !canStand(p.t, xx, yy)) break;
          } else if (q.s === s) {
            if (clear && riverOk(p.t, x, y, xx, yy)) {
              var jk = joinKind(self, q, xx, yy);
              if (jk) out.push({ f: i, t: j, a: p.id, sub: sub, join: jk });
            }
          } else if (canCapture(p, q)) {
            if (isAir && !p.h && isAA(q)) {
              if (!zoneBefore) out.push({ f: i, t: j, a: p.id, sub: sub, cap: 1, kam: 1 });
            } else if (clear) {
              if (!canStand(p.t, xx, yy)) out.push({ f: i, t: j, a: p.id, sub: sub, cap: 1, stay: 1 });
              else {
                out.push({ f: i, t: j, a: p.id, sub: sub, cap: 1 });
                // máy bay ném bom rồi quay về (ăn máy bay địch thì phải thế chỗ)
                if (isAir && !hasType(q, 'F')) out.push({ f: i, t: j, a: p.id, sub: sub, cap: 1, stay: 1 });
              }
            }
          }
          if (inZone) zoneBefore = true;
          if (q && !T.jump) break;
        }
      }
    }
  }

  function genCommander(st, i, c, sub, out) {
    var b = st.b, x = X(i), y = Y(i), s = c.s, me = soloOf(c);
    for (var k = 0; k < 4; k++) {
      for (var step = 1; step < 12; step++) {
        var xx = x + ORTH[k][0] * step, yy = y + ORTH[k][1] * step;
        if (!onBoard(xx, yy) || xx < 2) break;
        var j = idx(xx, yy), q = b[j];
        if (!q) { out.push({ f: i, t: j, a: c.id, sub: sub }); continue; }
        if (q.s === s) { if (joinKind(me, q, xx, yy) === 'in') out.push({ f: i, t: j, a: c.id, sub: sub, join: 'in' }); break; }
        // ăn quân sát bên; lộ mặt: Tư lệnh địch đứng trơ trên cùng đường, không quân nào chắn giữa, thì ăn được dù xa
        if (q.t !== 'H' && (step === 1 || (q.t === 'C' && !sub))) {
          if (q.t === 'N' && offshore(xx)) out.push({ f: i, t: j, a: c.id, sub: sub, cap: 1, stay: 1 });
          else out.push({ f: i, t: j, a: c.id, sub: sub, cap: 1 });
        }
        break;
      }
    }
    // Ăn tàu địch ngoài khơi sát bờ (Tư lệnh không xuống biển nên bắn tại chỗ)
    if (x === 2) {
      var jn = idx(1, y), qn = b[jn];
      if (qn && qn.s !== s) out.push({ f: i, t: jn, a: c.id, sub: sub, cap: 1, stay: 1 });
    }
  }

  function genNavy(b, i, p, sub, out) {
    var x = X(i), y = Y(i), s = p.s, r = ranges(p)[0], landR = r - 1;
    for (var k = 0; k < 8; k++) {
      var moving = true;
      for (var step = 1; step <= r; step++) {
        var xx = x + ALL8[k][0] * step, yy = y + ALL8[k][1] * step;
        if (!onBoard(xx, yy)) break;
        var j = idx(xx, yy), q = b[j];
        if (moving) {
          if (!water(xx, yy)) moving = false;
          else if (!q) { out.push({ f: i, t: j, a: p.id, sub: sub }); continue; }
        }
        if (!q) continue;
        if (q.s === s) {
          if (q.t === 'N') break;
          if (moving) { var jk = joinKind(p, q, xx, yy); if (jk) out.push({ f: i, t: j, a: p.id, sub: sub, join: jk }); }
          continue;
        }
        // quân địch: tàu bắn tàu tới r ô, bắn mục tiêu trên bờ tới r - 1 ô; mục tiêu sát bờ (đi tới được) thì phải thế chỗ
        if ((q.t === 'N' || step <= landR) && canCapture(p, q)) out.push({ f: i, t: j, a: p.id, sub: sub, cap: 1, stay: (moving && water(xx, yy)) ? 0 : 1 });
        if (q.t === 'N') break;
      }
    }
  }

  function genAll(st) {
    var out = [], zones = airZones(st.b, 1 - st.turn), combo = st.combo;
    for (var i = 0; i < N; i++) {
      var top = st.b[i]; if (!top || top.s !== st.turn) continue;
      if (!combo || combo.ids.indexOf(top.id) >= 0) genActor(st, i, top, 0, out, zones);
      for (var k = 0; k < top.c.length; k++) {
        var p = top.c[k];
        if (!combo || combo.ids.indexOf(p.id) >= 0) genActor(st, i, p, 1, out, zones);
      }
    }
    if (combo) out.push({ pass: 1 });
    return out;
  }

  // ===== Làm / hoàn tác một nước (dùng cho máy tìm nước). Trả về bản ghi để hoàn tác. =====
  function make(st, m) {
    var b = st.b;
    var rec = { m: m, turn: st.turn, quiet: st.quiet, over: st.over, combo: st.combo, ply: st.ply, dead: [] };
    if (m.pass) { st.combo = null; st.turn ^= 1; st.ply++; st.quiet++; return rec; }
    var top = b[m.f], to = b[m.t];
    var actor = m.sub ? findIn(top, m.a) : top;
    rec.bf = top; rec.bt = to; rec.fc = top.c; rec.tc = to ? to.c : null; rec.ac = actor.c;
    // Ai trong chồng còn được đánh tiếp trong lượt này
    var group = st.combo ? st.combo.ids : (top.c.length ? members(top).map(function (p) { return p.id; }) : null);
    var dead = [];
    var leave = function () { // quân đi rời ô xuất phát
      if (m.sub) top.c = top.c.filter(function (p) { return p.id !== m.a; });
      else b[m.f] = null;
    };
    if (m.cap) {
      st.quiet = 0;
      dead = members(to);
      if (hasC(to)) st.over = { win: st.turn, why: 'tl' };
      if (m.kam) {
        b[m.t] = null; leave();
        dead = dead.concat(members(actor));
        if (hasC(actor) && !st.over) st.over = { win: 1 - st.turn, why: 'tl' };
      } else if (m.stay) {
        b[m.t] = null;
      } else {
        leave(); b[m.t] = actor;
      }
    } else {
      st.quiet++;
      if (m.join === 'in') { leave(); to.c = to.c.concat(members(actor)); if (actor.c.length) actor.c = []; }
      else if (m.join === 'up') { leave(); actor.c = actor.c.concat(members(to)); to.c = []; b[m.t] = actor; }
      else { leave(); b[m.t] = actor; }
    }
    rec.dead = dead;
    // Nước tổ hợp: các quân còn lại trong chồng (chưa đánh, chưa chết) đánh tiếp; lên xe hay lao vào phòng không thì hết lượt
    var left = null;
    if (group && !m.join && !m.kam && !st.over) {
      left = group.filter(function (id) { return id !== m.a && !dead.some(function (d) { return d.id === id; }); });
      if (!left.length) left = null;
    }
    if (left) st.combo = { ids: left };
    else { st.combo = null; st.turn ^= 1; }
    st.ply++;
    return rec;
  }
  function unmake(st, rec) {
    var b = st.b, m = rec.m;
    st.turn = rec.turn; st.ply = rec.ply; st.quiet = rec.quiet; st.over = rec.over; st.combo = rec.combo;
    if (m.pass) return;
    b[m.f] = rec.bf; rec.bf.c = rec.fc;
    b[m.t] = rec.bt; if (rec.bt) rec.bt.c = rec.tc;
    var actor = m.sub ? findIn(rec.bf, m.a) : rec.bf;
    if (actor) actor.c = rec.ac;
  }

  // Ô có Tư lệnh bên `s` (kể cả đang ngồi trên xe, máy bay, tàu hay trong Sở chỉ huy)
  function commanderAt(b, s) {
    for (var i = 0; i < N; i++) { var p = b[i]; if (p && p.s === s && hasC(p)) return i; }
    return -1;
  }
  function enemyMoves(st, s) { var keep = st.turn, kc = st.combo; st.turn = 1 - s; st.combo = null; var ms = genAll(st); st.turn = keep; st.combo = kc; return ms; }
  // Bên `s` có đang bị chiếu (Tư lệnh bị ăn được ngay) không
  function inCheck(st, s) {
    var c = commanderAt(st.b, s);
    if (c < 0) return true;
    var ms = enemyMoves(st, s);
    for (var k = 0; k < ms.length; k++) if (ms[k].cap && ms[k].t === c) return true;
    return false;
  }
  // id các quân bên 1-s đang chiếu Tư lệnh bên s
  function attackers(st, s) {
    var c = commanderAt(st.b, s), res = [];
    if (c < 0) return res;
    enemyMoves(st, s).forEach(function (m) { if (m.cap && m.t === c && res.indexOf(m.a) < 0) res.push(m.a); });
    return res;
  }
  // Vùng kiểm soát: Tư lệnh bên `s` (id cid, đang ở ô from) đi ngang qua ô j thì có bị quân địch ăn ngay không
  function controlled(st, s, from, cid, j) {
    var b = st.b, top = b[from], keepC = top.c, keepJ = b[j];
    if (top.id === cid) b[from] = null; else top.c = top.c.filter(function (p) { return p.id !== cid; });
    b[j] = mk(cid, 'C', s);
    var hit = inCheck(st, s);
    b[from] = top; top.c = keepC; b[j] = keepJ;
    return hit;
  }
  function actorOf(st, m) { if (m.pass) return null; var top = st.b[m.f]; return m.sub ? findIn(top, m.a) : top; }
  function legalMoves(st) {
    if (st.over) return [];
    var ms = genAll(st), res = [], s = st.turn, memo = {};
    for (var k = 0; k < ms.length; k++) {
      var m = ms[k];
      if (!m.pass && !m.cap && actorOf(st, m).t === 'C') {
        // Tư lệnh không được đi qua ô quân địch đang khống chế
        var x1 = X(m.f), y1 = Y(m.f), x2 = X(m.t), y2 = Y(m.t), dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), bad0 = false;
        for (var xx = x1 + dx, yy = y1 + dy; xx !== x2 || yy !== y2; xx += dx, yy += dy) {
          var j = idx(xx, yy);
          if (memo[j] == null) memo[j] = controlled(st, s, m.f, m.a, j);
          if (memo[j]) { bad0 = true; break; }
        }
        if (bad0) continue;
      }
      var rec = make(st, m);
      var bad = !st.over && inCheck(st, s);
      unmake(st, rec);
      if (!bad) res.push(m);
    }
    return res;
  }

  function count(b, s) {
    var n = 0, last = null;
    for (var i = 0; i < N; i++) {
      var top = b[i]; if (!top || top.s !== s) continue;
      members(top).forEach(function (p) { if (p.t !== 'C') { n++; last = p; } });
    }
    return [n, last];
  }
  function byId(b, id) {
    for (var i = 0; i < N; i++) { var top = b[i]; if (!top) continue; if (top.id === id) return top; var q = findIn(top, id); if (q) return q; }
    return null;
  }
  function whereId(b, id) {
    for (var i = 0; i < N; i++) { var top = b[i]; if (!top) continue; if (top.id === id || findIn(top, id)) return i; }
    return -1;
  }

  // Đi một nước thật trong ván: ghi lịch sử, phong anh hùng, xét thắng thua.
  function play(st, m) {
    var snap = JSON.stringify({ b: st.b, turn: st.turn, quiet: st.quiet, ply: st.ply, lost: st.lost, pts: st.pts, over: st.over, combo: st.combo });
    var s = st.turn, actor = actorOf(st, m);
    var info = { actor: actor ? soloOf(actor) : null, carried: actor && !m.sub ? actor.c.map(soloOf) : [], victims: [], heroes: [], check: false, combo: false };
    var rec = make(st, m);
    st.hist.push(snap);
    rec.dead.forEach(function (p) {
      st.lost[p.s][p.t] = (st.lost[p.s][p.t] || 0) + 1;
      st.pts[1 - p.s] += TYPES[p.t].pt + (p.h ? 10 : 0);
      info.victims.push(soloOf(p));
    });
    if (!st.over) {
      // Quân chiếu được Tư lệnh địch thành anh hùng
      var at = attackers(st, 1 - s);
      if (at.length) {
        info.check = true;
        at.forEach(function (id) { var p = byId(st.b, id); if (p && p.t !== 'C' && !p.h) { p.h = true; info.heroes.push(id); } });
      }
      // Quân cuối cùng bảo vệ Tư lệnh cũng thành anh hùng
      for (var side = 0; side < 2; side++) {
        var cn = count(st.b, side);
        if (cn[0] === 1 && !cn[1].h) { cn[1].h = true; info.heroes.push(cn[1].id); }
      }
    }
    info.combo = !!st.combo;
    checkEnd(st);
    return info;
  }
  function undo(st) {
    if (!st.hist.length) return false;
    var o = JSON.parse(st.hist.pop());
    st.b = o.b; st.turn = o.turn; st.quiet = o.quiet; st.ply = o.ply; st.lost = o.lost; st.pts = o.pts; st.over = o.over; st.combo = o.combo;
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
    if (!st.combo && !legalMoves(st).length) st.over = { win: 1 - st.turn, why: 'het' };
    return st.over;
  }

  // ===== Máy chơi: negamax cắt tỉa alpha-beta, có tìm thêm các nước ăn quân =====
  var WIN = 100000;
  function evaluate(st) {
    var b = st.b, sc = 0, cx = [-1, -1], cy = [0, 0];
    for (var s = 0; s < 2; s++) { var ci = commanderAt(b, s); if (ci >= 0) { cx[s] = X(ci); cy[s] = Y(ci); } }
    for (var i = 0; i < N; i++) {
      var top = b[i]; if (!top) continue;
      var y = Y(i), x = X(i), ms = members(top);
      for (var k = 0; k < ms.length; k++) {
        var p = ms[k], v = TYPES[p.t].v + (p.h ? 10 : 0);
        var adv = p.s === 0 ? y : H - 1 - y, e = 1 - p.s;
        if (p.t === 'C') { v -= adv * 2; if (k > 0) v += 4; }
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
    }
    return sc;
  }
  function stackVal(p) { var v = 0; members(p).forEach(function (q) { v += q.t === 'C' ? 5000 : TYPES[q.t].v * 10; }); return v; }
  function order(st, ms) {
    var b = st.b;
    ms.forEach(function (m) {
      var k = 0;
      if (m.pass) k = -50;
      else if (m.cap) {
        var a = actorOf(st, m);
        k = 1000 + stackVal(b[m.t]) - (a.t === 'H' ? 0 : TYPES[a.t].v);
        if (m.kam) k -= 400 + stackVal(a) / 10;
      }
      m.k = k;
    });
    ms.sort(function (a, c) { return c.k - a.k; });
    return ms;
  }
  function score(st, side) { return st.over.win === -1 ? 0 : (st.over.win === side ? WIN - st.ply : -WIN + st.ply); }
  function search(st, depth, alpha, beta, ctx, qd) {
    if (st.over) return score(st, st.turn);
    if ((++ctx.nodes & 1023) === 0 && Date.now() > ctx.deadline) ctx.stop = true;
    if (ctx.stop) return 0;
    var stand = depth <= 0;
    if (stand) {
      var e = evaluate(st);
      if (qd >= 4) return e;
      if (e >= beta) return e;
      if (e > alpha) alpha = e;
    }
    var ms = order(st, genAll(st)), best = stand ? alpha : -WIN * 2, any = false, me = st.turn;
    for (var k = 0; k < ms.length; k++) {
      var m = ms[k];
      if (stand && !m.cap) continue;
      var rec = make(st, m), v;
      if (st.over) v = score(st, me);
      else if (st.turn === me) v = search(st, depth - 1, alpha, beta, ctx, stand ? qd + 1 : 0); // nước tổ hợp: vẫn lượt mình
      else v = -search(st, depth - 1, -beta, -alpha, ctx, stand ? qd + 1 : 0);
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
    var bestM = root[0], scores = null, me = st.turn;
    order(st, root);
    for (var d = 1; d <= maxD; d++) {
      var sc = [], alpha = -WIN * 2, cur = null, slack = level === 0 ? 40 : 0;
      for (var k = 0; k < root.length; k++) {
        var rec = make(st, root[k]), v;
        if (st.over) v = score(st, me);
        else if (st.turn === me) v = search(st, d - 1, alpha - slack, WIN * 2, ctx, 0);
        else v = -search(st, d - 1, -WIN * 2, -alpha + slack, ctx, 0);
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
  // So khớp nước đi (gửi qua Worker) với danh sách nước hợp lệ
  function sameMove(a, b) {
    if (!a || !b) return false;
    if (a.pass || b.pass) return !!a.pass && !!b.pass;
    return a.f === b.f && a.t === b.t && a.a === b.a && (a.stay || 0) === (b.stay || 0) && (a.join || 0) === (b.join || 0);
  }

  var api = { W: W, H: H, N: N, TYPES: TYPES, CARRY: CARRY, FORDS: FORDS, RIVER_LO: RIVER_LO, idx: idx, X: X, Y: Y,
    water: water, mouth: mouth, offshore: offshore, members: members, hasC: hasC,
    newGame: newGame, legalMoves: legalMoves, play: play, undo: undo, think: think, inCheck: inCheck, sameMove: sameMove,
    attackers: attackers, airZones: airZones, commanderAt: commanderAt, genAll: genAll, make: make, unmake: unmake,
    evaluate: evaluate, actorOf: actorOf, byId: byId, whereId: whereId, checkEnd: checkEnd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CTL = api;
})(this);
