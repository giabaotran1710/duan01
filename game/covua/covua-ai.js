/* Cách nghĩ của Stockfish ở mức hết sức (Elo 3200) trong Cờ Vua.
   Động cơ chỉ trả lời "nước nào điểm cao nhất"; tệp này lo phần còn lại:
   1. Chia thời gian: thế dễ đi nhanh, thế khó hoặc sắp thắng thì nghĩ lâu hơn để tìm đường chiếu hết ngắn.
   2. Đã thấy chiếu hết thì đi đúng đường đó tới cùng, không đổi ý.
   3. Đặt bẫy: giữa các nước gần như ngang nhau, chọn nước mà đối thủ chỉ có một cách đỡ, ăn nhầm hay đi nhầm là thua.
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

/* o: { moves, search(moves, opts, go, onInfo), stop(), now(), alive(), legal: số nước đi được,
        nho: trí nhớ giữa các nước (đối tượng giữ suốt ván), an(moves, uci): giá quân bị ăn, nhanh: hệ số thời gian (kiểm thử), bay: false để tắt bẫy } */
async function nghi(o) {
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

root.CovuaAI = { nghi: nghi, nenDung: nenDung, doHiem: doHiem, VAL: VAL, FULL: opts(1), T: T };
if (typeof module !== 'undefined') module.exports = root.CovuaAI;
})(typeof window !== 'undefined' ? window : globalThis);
