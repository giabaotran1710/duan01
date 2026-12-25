/* Cách nghĩ của máy trong Cờ Vua: mức hết sức (Elo 3200) và lối chơi "Sát thủ" ở mọi mức.
   Động cơ chỉ trả lời "nước nào điểm cao nhất"; tệp này lo phần còn lại:
   1. Chia thời gian: thế dễ đi nhanh, thế khó hoặc sắp thắng thì nghĩ lâu hơn để tìm đường chiếu hết ngắn.
   2. Đã thấy chiếu hết thì đi đúng đường đó tới cùng, không đổi ý.
   3. Đặt bẫy: giữa các nước gần như ngang nhau, chọn nước mà đối thủ chỉ có một cách đỡ, ăn nhầm hay đi nhầm là thua.
   4. Còn từ 7 quân trở xuống: hỏi bảng tàn cuộc (kết quả chính xác tuyệt đối), không có mạng thì tự nghĩ.
   5. Lối chơi Sát thủ: trong các nước không kém bao nhiêu, chọn nước dồn vào Vua đối thủ nhất.
   Không đụng tới giao diện nên chạy được cả trong Node (tool/covua-ai-check.js). */
(function (root) {
'use strict';
var FULL = [['UCI_LimitStrength', 'false'], ['Skill Level', 20]];
var opts = function (n) { return [['MultiPV', n]].concat(FULL); };
var T = { base: 3000, max: 8000, one: 250, list: 1200, reply: 450 };   // mili giây
var VAL = [0, 1, 3, 3, 5, 9, 100];
var diem = function (l) { return !l ? null : l.mate !== null && l.mate !== undefined ? (l.mate > 0 ? 10000 - 10 * l.mate : -10000 - 10 * l.mate) : l.cp; };

// Đã nghĩ `ms` mili giây, có nên dừng không? s: { depth, cp, mate, giu (ms nước tốt nhất đã đứng yên), tut (điểm vừa tụt) }
function nenDung(s, ms, base) {
  if (s.mate > 0) return s.depth >= 2 * s.mate + 8 && ms >= Math.min(base / 3, 150 * s.mate); // đã nhìn quá đường chiếu: khó còn đường ngắn hơn
  if (s.mate !== null) return ms >= base;                      // sắp thua: nghĩ thêm cũng vậy
  if (s.cp >= 450) return false;                               // thắng thế rõ: dùng hết giờ để tìm chiếu hết
  return ms >= base && s.giu >= ms * .35 && s.tut < 25;
}

// Tìm một thế, tự dừng sớm khi đã chắc
function tim(o, moves, k) {
  var t0 = o.now(), base = T.base * k, max = Math.round(T.max * k), s = { depth: 0, cp: 0, mate: null }, best = '', doi = t0, dinh = null, xong = false;
  var hen = setInterval(function () {
    if (xong || !s.depth) return;
    var ms = o.now() - t0;
    s.giu = o.now() - doi; s.tut = dinh === null ? 0 : dinh - s.cp;
    if (nenDung(s, ms, base)) { xong = true; clearInterval(hen); o.stop(); }
  }, Math.max(5, 60 * k));
  return o.search(moves, opts(1), 'movetime ' + max, function (info) {
    if (info.depth !== s.depth && s.depth) dinh = s.cp;
    s.depth = info.depth; s.mate = info.mate; s.cp = info.cp === null ? 0 : info.cp;
    if (info.pv[0] && info.pv[0] !== best) { best = info.pv[0]; doi = o.now(); }
    if (o.onInfo) o.onInfo(info);
  }).then(function (r) { xong = true; clearInterval(hen); return r; }, function (e) { xong = true; clearInterval(hen); throw e; });
}

// Đối thủ dễ sai tới đâu sau nước của máy? q.lines: các nước đáp, tốt nhất trước. an(uci): nước đáp ăn được quân giá bao nhiêu.
function doHiem(lines, an) {
  var L = (lines || []).filter(function (l) { return l && l.pv && l.pv.length; });
  if (L.length < 2) return 0;                                  // chỉ một nước: không thể sai
  var tot = diem(L[0]), tong = 0, moi = 0;
  for (var i = 1; i < L.length; i++) {
    var mat = Math.min(300, tot - diem(L[i]));
    tong += mat;
    if (mat >= 120 && an) moi = Math.max(moi, an(L[i].pv[0]));  // mồi: ăn quân ngon lành mà hoá ra hỏng
  }
  return tong / (L.length - 1) / 25 + (moi ? 3 + Math.min(5, moi) : 0);  // tối đa khoảng 20 điểm
}

// ===== Bảng tàn cuộc (Syzygy và Gaviota, qua máy chủ mở của Lichess) =====
// b: { category, dtm, moves:[{ uci, category (theo bên đối thủ), dtm, zeroing }] }, nước tốt nhất đứng trước.
function chonTan(b, r) {
  var M = b && b.moves || [];
  if (!M.length || !b.category || b.category === 'unknown') return null;
  var kieu = M[0].category, W = M.filter(function (m) { return m.category === kieu; });
  var ta = W.find(function (m) { return m.uci === r.best; });
  if (/loss/.test(kieu)) {                                     // đối thủ thua = máy thắng
    if (ta && r.mate > 0) return ta.uci;
    var D = W.filter(function (m) { return m.dtm !== null && m.dtm !== undefined; });
    if (D.length === W.length) return D.reduce(function (x, m) { return Math.abs(m.dtm) < Math.abs(x.dtm) ? m : x; }).uci;
    return ta && ta.zeroing ? ta.uci : W[0].uci;               // đẩy Tốt hay ăn quân mà vẫn thắng thì chắc chắn tiến triển
  }
  if (/win/.test(kieu)) return W[0].uci;                       // đang thua: nước cầm cự lâu nhất
  return ta ? ta.uci : W[0].uci;                               // hoà: giữ nước của máy nếu nó không làm hỏng thế hoà
}
var demQuan = function (fen) { return fen.split(' ')[0].replace(/[^a-z]/gi, '').length; };

// ===== Sát thủ =====
// Nước `uci` ở thế sau `moves` hung hăng tới đâu (0 đến khoảng 45, tính như phần trăm Tốt). C: bàn cờ (ChessCore) dùng tạm
function doNong(C, moves, uci) {
  C.reset();
  for (var i = 0; i < moves.length; i++) if (!C.play(moves[i])) return 0;
  var ta = C.turn, vua = C.kingSquare(ta ^ 1), minh = C.kingSquare(ta), HE = [0, 2, 5, 4, 5, 7, 0];
  var ep = function () {                                      // sức ép quanh Vua đối thủ
    var t = 0;
    for (var s = 0; s < 120; s++) { if (s & 0x88) continue; var q = C.pieceAt(s); if (!q || q >> 3 !== ta) continue;
      var d = Math.max(Math.abs((s >> 4) - (vua >> 4)), Math.abs((s & 7) - (vua & 7)));
      if (d <= 4) t += HE[q & 7] * (5 - d) / 4; }
    [-17, -16, -15, -1, 1, 15, 16, 17].forEach(function (x) { if (!((vua + x) & 0x88) && C.attacked(vua + x, ta)) t += 2.5; });
    return t;
  };
  var truoc = ep(), m = C.play(uci); if (!m) return 0;
  var n = (ep() - truoc) * 2.2, q = m.piece & 7, an = m.cap ? m.cap & 7 : 0, v = VAL[q], c = an ? VAL[an] : 0;
  if (C.inCheck()) n += 12;
  var lai = C.moves().some(function (x) { return x.to === m.to; });   // đối thủ ăn lại được
  var gan = Math.max(Math.abs((m.to >> 4) - (vua >> 4)), Math.abs((m.to & 7) - (vua & 7))) <= 2;
  if (lai && v - c >= 2) n += gan ? 26 : 12;                  // hy sinh quân, nhất là ngay cạnh Vua
  else if (lai && an && v === c) n -= v >= 9 ? 25 : 8;        // đổi quân ngang giá làm nguội thế trận
  if (q === 1 && Math.abs((m.to & 7) - (vua & 7)) <= 2 && Math.abs((minh & 7) - (vua & 7)) >= 3) n += 7;   // xua Tốt vào cánh Vua
  return Math.max(-25, Math.min(45, n));
}
// Đổi nước đã chọn sang nước hung hăng hơn. r: kết quả gốc; k: hệ số giờ; an toàn: không để thế cờ tụt quá `nhuong`.
async function satThu(o, r, k) {
  if (!r.best || r.mate !== null && r.mate !== undefined || o.moves.length < 4 || o.legal === 1) return r;
  var m = o.moves, C = o.ban();
  var ds = await o.search(m, opts(6), 'movetime ' + Math.round(1200 * k), o.onInfo);
  if (!o.alive()) return r;
  var U = (ds.lines || []).filter(function (l) { return l && l.pv && l.pv.length && !(l.mate < 0); }).map(function (l) { return l.pv[0]; });
  if (ds.mate > 0) return o.yeu ? r : Object.assign({}, r, { best: ds.best, mate: ds.mate, cp: null, pv: ds.pv, ponder: ds.ponder });
  (o.hySinh ? o.hySinh(m) : []).slice(0, 5).forEach(function (u) { if (U.indexOf(u) < 0) U.push(u); });
  var X = U.filter(function (u) { return u !== r.best; }).map(function (u) { return { u: u, n: doNong(C, m, u) }; })
    .sort(function (a, b) { return b.n - a.n; }).slice(0, 4);
  var goc = doNong(C, m, r.best);
  X = X.filter(function (x) { return x.n > goc + 3; });
  if (!X.length) return r;
  var q = await o.search(m, opts(X.length + 1), 'movetime ' + Math.round(1500 * k) + ' searchmoves ' + [r.best].concat(X.map(function (x) { return x.u; })).join(' '), o.onInfo);
  if (!o.alive()) return r;
  var tim = function (u) { return (q.lines || []).find(function (l) { return l && l.pv && l.pv[0] === u; }); }, nen = tim(r.best);
  if (!nen || nen.mate !== null) return r;
  // mức yếu đánh với người mới: được mạo hiểm nhiều hơn
  var nhuong = o.yeu ? 90 : 50, he = o.yeu ? 2 : 1.4, chon = null, tot = goc * he;
  X.forEach(function (x) {
    var l = tim(x.u); if (!l) return;
    if (l.mate > 0) { if (!o.yeu) { chon = l; tot = 1e9; } return; }
    if (l.mate !== null || l.cp < nen.cp - nhuong || l.cp < Math.min(nen.cp, -60)) return;
    if (o.yeu && l.cp > nen.cp + nhuong) return;               // mức yếu: không vì đổi lối chơi mà mạnh lên
    var d = l.cp - nen.cp + x.n * he;
    if (d > tot) { tot = d; chon = l; }
  });
  return chon ? Object.assign({}, r, { best: chon.pv[0], pv: chon.pv, ponder: chon.pv[1] || null, cp: chon.cp, mate: chon.mate, nong: true }) : r;
}

/* o: { moves, search(moves, opts, go, onInfo), stop(), now(), alive(), legal: số nước đi được,
        nho: trí nhớ giữa các nước (đối tượng giữ suốt ván), an(moves, uci): giá quân bị ăn, nhanh: hệ số thời gian (kiểm thử), bay: false để tắt bẫy,
        tan(): Promise dữ liệu bảng tàn cuộc hoặc null (chỉ truyền khi còn từ 7 quân trở xuống),
        sat: true là lối chơi Sát thủ, ban(): bàn cờ trống để tính, hySinh(moves): các nước hy sinh có thể đi } */
async function nghi(o) {
  var b = o.tan ? o.tan() : null;
  if (!b) return nghiMay(o);
  // bảng đã đủ để quyết (thắng mà biết số nước chiếu hết, hoặc đang thua) thì đi luôn, khỏi bắt người chơi chờ
  var du = false, may = nghiMay(Object.assign({}, o, { alive: function () { return !du && o.alive(); } }));
  var som = b.then(function (t) {
    var M = t && t.moves || [], k = M.length ? M[0].category : '';
    if (/win/.test(k) || /loss/.test(k) && M.every(function (m) { return m.category !== k || typeof m.dtm === 'number'; })) { du = true; return t; }
    return new Promise(function () {});
  });
  var x = await Promise.race([may, som]);
  if (x && x.moves && !x.lines) {
    o.stop(); may.catch(function () {});
    var m0 = x.moves[0], n = chonTan(x, {}), d = x.moves.find(function (m) { return m.uci === n; }) || m0;
    return { best: n, ponder: null, cp: null, mate: typeof d.dtm === 'number' ? (d.dtm <= 0 ? 1 : -1) * Math.ceil((Math.abs(d.dtm) + 1) / 2) : null, depth: 0, pv: [n], lines: [], tan: x.category };
  }
  var r = x;
  if (!r.best || !o.alive()) return r;
  var t = await b, u = t && chonTan(t, r);
  if (!u) return r;
  return Object.assign({}, r, { best: u, tan: t.category, ponder: u === r.best ? r.ponder : null });
}
async function nghiMay(o) {
  var k = o.nhanh || 1, m = o.moves, nho = o.nho || {}, r;
  if (o.legal === 1) return o.search(m, opts(1), 'movetime ' + Math.round(T.one * k), o.onInfo);
  r = await tim(o, m, k);
  if (!o.alive() || !r.best) return r;
  // Theo tới cùng đường chiếu hết đã thấy
  var c = nho.chieu; nho.chieu = null;
  if (c && m.length === c.n + 2 && m[c.n] === c.pv[0] && m[c.n + 1] === c.pv[1] && c.pv[2] && !(r.mate > 0 && r.mate <= c.mate - 1)) {
    r = Object.assign({}, r, { best: c.pv[2], pv: c.pv.slice(2), mate: c.mate - 1, cp: null, ponder: c.pv[3] || null });
  }
  if (r.mate > 0) { if (r.pv && r.pv[0] === r.best) nho.chieu = { n: m.length, pv: r.pv, mate: r.mate }; return r; }
  if (o.sat && !o.tan) return satThu(o, r, k);
  if (r.mate !== null || o.bay === false || m.length < 8 || r.cp > 600) return r;

  // Đặt bẫy
  var ds = await o.search(m, opts(4), 'movetime ' + Math.round(T.list * k), o.onInfo);
  if (!o.alive()) return r;
  var L = (ds.lines || []).filter(function (l) { return l && l.pv && l.pv.length; });
  var goc = L.find(function (l) { return l.pv[0] === r.best; });
  if (!goc || goc.mate !== null) return r;
  if (L[0].mate > 0) return Object.assign({}, ds, { best: L[0].pv[0] });
  var nhuong = r.cp < -80 ? 25 : 12;                           // đang kém thì liều hơn để gỡ
  var ung = L.filter(function (l) { return l === goc || l.mate === null && l.cp >= goc.cp - nhuong; }).slice(0, 3);
  if (ung.indexOf(goc) < 0) ung[ung.length - 1] = goc;
  if (ung.length < 2) return r;
  var chon = null, nen = null, bang = [];
  for (var i = 0; i < ung.length; i++) {
    var u = ung[i].pv[0], sau = m.concat(u);
    var q = await o.search(sau, opts(4), 'movetime ' + Math.round(T.reply * k), null);
    if (!o.alive()) return r;
    if (!q.lines[0]) continue;                                 // hết nước đi (hết cờ): không xét
    bang.push({ u: u, d: -diem(q.lines[0]), b: doHiem(q.lines, function (x) { return o.an ? o.an(sau, x) : 0; }), q: q });
  }
  nen = bang.find(function (x) { return x.u === r.best; });
  if (!nen) return r;
  bang.forEach(function (x) { if (x.d >= nen.d - nhuong && (!chon || x.d + x.b > chon.d + chon.b)) chon = x; });
  if (!chon || chon.u === r.best || chon.d + chon.b < nen.d + nen.b + 3) return r;
  return Object.assign({}, r, { best: chon.u, ponder: chon.q.best, pv: [chon.u].concat(chon.q.pv), bay: true });
}

root.CovuaAI = { nghi: nghi, satThu: satThu, doNong: doNong, chonTan: chonTan, demQuan: demQuan, nenDung: nenDung, doHiem: doHiem, VAL: VAL, FULL: opts(1), T: T };
if (typeof module !== 'undefined') module.exports = root.CovuaAI;
})(typeof window !== 'undefined' ? window : globalThis);
