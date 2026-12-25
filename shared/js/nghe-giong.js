/* Bộ nghe giọng dùng chung cho game chơi bằng giọng (Họa mi ngân nga).
 * Mọi thứ tính ngay trên máy người chơi: không ghi âm, không gửi đi đâu.
 *
 *   const tai = NgheGiong.tao();
 *   await tai.mo();            xin micro, phải gọi trong lúc bấm nút
 *   const k = tai.nghe();      gọi mỗi khung hình
 *   tai.dong();                tắt micro
 *
 * k = { db     độ to (dB, 0 là to nhất)
 *       hz     cao độ đo được, 0 nếu không ra nốt (chưa lọc)
 *       ro     độ rõ của nốt 0..1
 *       co     true: đây là giọng người chơi, đã qua mọi lớp lọc
 *       vi     vì sao không nhận: 'im' | 'mo' (không rõ nốt) | 'ngoai' (ngoài khung giọng) | 'nhay' (tiếng chen ngang)
 *       cao    vị trí 0..1 giữa nốt trầm và nốt cao của người chơi (giữ giá trị cuối khi không nhận)
 *       ho     true đúng một khung khi có tiếng hô to bật lên }
 *
 * tai.ho_so = { nen, muc, gioi, tram, dinh }: tiếng ồn nền, độ to thường ngày, 'nam' | 'nu', nốt trầm, nốt cao. */
(function (goc) {
  'use strict';
  var KHUNG = { nam: [75, 350], nu: [150, 700], tudo: [70, 1000] };
  var RANH = 165;                 // Hz: giọng nói thường ngày thấp hơn là nam, cao hơn là nữ
  var nua = function (a, b) { return 12 * Math.log(a / b) / Math.LN2; };   // khoảng cách theo nửa cung
  var kep = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var giua = function (a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s.length ? s[s.length >> 1] : 0; };

  /* Đo cao độ bằng thuật toán YIN. buf: mẫu âm, sr: tần số lấy mẫu, quen: nốt đang theo (0 nếu chưa có).
   * Giọng cao hay có nhịp mạnh yếu xen kẽ nên chu kỳ gấp đôi, gấp ba cũng khớp, đo ra thấp hơn một quãng tám:
   * vì vậy phải xét cả các chu kỳ con, ưu tiên cái gần nốt đang theo. */
  function doCao(buf, sr, quen) {
    var buoc = Math.max(1, Math.round(sr / 16000)), n = Math.floor(buf.length / buoc), r = sr / buoc, x = new Float32Array(n), i, j, s, tong = 0;
    for (i = 0; i < n; i++) { s = 0; for (j = 0; j < buoc; j++) s += buf[i * buoc + j]; x[i] = s / buoc; tong += x[i]; }
    for (tong /= n, i = 0; i < n; i++) x[i] -= tong;
    var xa = Math.min(Math.ceil(r / 70), n >> 1), gan = Math.max(2, Math.floor(r / 1000)), w = n - xa - 1, d = new Float32Array(xa + 2), cong = 0, t, h;
    d[0] = 1;
    for (t = 1; t <= xa + 1; t++) {
      for (s = 0, i = 0; i < w; i++) { h = x[i] - x[i + t]; s += h * h; }
      cong += s; d[t] = cong > 0 ? s * t / cong : 1;
    }
    var tot = 0, nho = 1;
    for (t = gan; t <= xa; t++) {
      if (d[t] < 0.15) { while (t < xa && d[t + 1] < d[t]) t++; tot = t; nho = d[t]; break; }
      if (d[t] < nho) { nho = d[t]; tot = t; }
    }
    if (!tot) return { hz: 0, ro: 0 };
    var goc0 = tot, chon = quen ? Math.abs(nua(r / tot, quen)) : 0;
    for (j = 2; j <= 4; j++) {
      var v = Math.round(goc0 / j), q = 0; if (v - 1 < gan) break;
      for (t = Math.max(gan, v - 2); t <= v + 2; t++) if (d[t] <= d[t - 1] && d[t] <= d[t + 1] && (!q || d[t] < d[q])) q = t;
      if (!q || d[q] > (quen ? 0.5 : 0.4)) continue;
      if (quen) { h = Math.abs(nua(r / q, quen)); if (h < chon - 3 && h < 5) { chon = h; tot = q; } }
      else if (d[q] < nho + 0.3) tot = q;
    }
    var a = d[tot - 1], b = d[tot], c = d[tot + 1], m = a - 2 * b + c, le = m > 0 ? kep((a - c) / (2 * m), -0.5, 0.5) : 0;
    return { hz: r / (tot + le), ro: kep(1 - nho, 0, 1) };
  }
  function doTo(buf) { for (var s = 0, i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.max(-90, 10 * Math.log10(s / buf.length + 1e-9)); }

  function quangTam(n) { n = Math.abs(n); return Math.abs(n - 12) < 1.2 || Math.abs(n - 19) < 1.2; }

  /* Các lớp lọc. Tách khỏi micro để kiểm được bằng tệp âm giả lập. */
  function taoLoc() {
    var L = { ho_so: null, loc: true }, cu = 0, tCu = -9e9, la = 0, tLa = 0, cao = 0.5, dangCo = false, vet = [], tHo = -9e9;
    L.dat = function (h) { L.ho_so = h; cu = la = 0; dangCo = false; vet = []; };
    L.khung = function () {
      var h = L.ho_so; if (!L.loc || !h || !h.gioi) return KHUNG.tudo;
      if (!h.tram || !h.dinh) return KHUNG[h.gioi];
      return [h.tram / 1.26, h.dinh * 1.26];                   // rộng hơn giọng đã đo 4 nửa cung mỗi đầu
    };
    L.nguong = function () { return Math.max(-62, (L.ho_so ? L.ho_so.nen : -60) + 8); };
    L.xet = function (buf, sr, t) {
      var h = L.ho_so, db = doTo(buf), ng = L.nguong(), theo = cu && t - tCu < 300, p = db > ng - 6 ? doCao(buf, sr, theo && L.loc ? cu : 0) : { hz: 0, ro: 0 }, k = L.khung(), vi = '', ho = false;
      // tiếng hô: to bật lên hơn hẳn lúc trước đó 0,15 giây và hơn hẳn độ to thường ngày
      vet.push([t, db]); while (vet.length && t - vet[0][0] > 220) vet.shift();
      var truoc = 0; for (var i = 0; i < vet.length; i++) if (t - vet[i][0] >= 80) truoc = Math.min(truoc, vet[i][1]);
      if (h && h.muc && t - tHo > 450 && db > h.muc + 7 && truoc && db - truoc > 9) { ho = true; tHo = t; }
      if (db < (theo ? ng - 6 : ng)) vi = 'im';
      else if (p.ro < 0.75) vi = 'mo';
      // đang theo giọng mà trượt liền ra ngoài khung thì vẫn là người chơi, chỉ chặn tiếng lạ xuất hiện ngoài khung
      else if ((p.hz < k[0] || p.hz > k[1]) && !(theo && Math.abs(nua(p.hz, cu)) < 3)) vi = 'ngoai';
      else if (L.loc && theo && Math.abs(nua(p.hz, cu)) > 7) {
        // nhảy quá 7 nửa cung giữa chừng: phải giữ nốt mới 0,12 giây mới tin; đúng một quãng tám thì hay là đo nhầm, chờ 0,26 giây
        if (!la || Math.abs(nua(p.hz, la)) > 2) { la = p.hz; tLa = t; }
        if (t - tLa < (quangTam(nua(p.hz, cu)) ? 260 : 120)) { vi = 'nhay'; tCu = t; }
      }
      if (!vi) {
        la = 0; cu = theo && Math.abs(nua(p.hz, cu)) < 7 ? cu * Math.pow(p.hz / cu, 0.5) : p.hz; tCu = t;
        if (h && h.tram && h.dinh) cao = kep(nua(cu, h.tram) / nua(h.dinh, h.tram), 0, 1);
      }
      dangCo = !vi;
      return { db: db, hz: p.ro >= 0.75 ? p.hz : 0, ro: p.ro, co: !vi, vi: vi, cao: cao, ho: ho };
    };
    return L;
  }

  /* Đoán giọng từ các cao độ lúc nói thường. chac = false khi sát ranh giới. */
  function doanGioi(ds) { var g = giua(ds); return { gioi: g < RANH ? 'nam' : 'nu', hz: g, chac: Math.abs(nua(g, RANH)) > 1.5 }; }

  function tao() {
    var L = taoLoc(), T = { loc: L }, ctx = null, luong = null, nut = null, buf = null;
    Object.defineProperty(T, 'ho_so', { get: function () { return L.ho_so; }, set: L.dat });
    T.mo = async function () {
      if (luong && luong.active) return;
      var md = navigator.mediaDevices;
      if (!md || !md.getUserMedia) throw Object.assign(new Error('không có micro'), { name: 'KhongHoTro' });
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var chay = ctx.resume();
      // tắt mọi bộ xử lý của máy: chúng coi tiếng ngân đều là tiếng ồn hay tiếng vọng rồi làm nhỏ dần
      luong = await md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      await chay;
      nut = ctx.createAnalyser(); nut.fftSize = 2048; buf = new Float32Array(2048);
      T.nguon = ctx.createMediaStreamSource(luong); T.nguon.connect(nut);
    };
    T.nghe = function () { if (ctx.state !== 'running') ctx.resume(); nut.getFloatTimeDomainData(buf); return L.xet(buf, ctx.sampleRate, performance.now()); };
    T.dong = function () { if (T.nguon) T.nguon.disconnect(); if (luong) luong.getTracks().forEach(function (t) { t.stop(); }); luong = nut = T.nguon = null; };
    Object.defineProperty(T, 'dang', { get: function () { return !!(nut && luong && luong.active); } });
    return T;
  }

  var ra = { tao: tao, taoLoc: taoLoc, doCao: doCao, doTo: doTo, doanGioi: doanGioi, giua: giua, nua: nua };
  if (typeof module !== 'undefined' && module.exports) module.exports = ra; else goc.NgheGiong = ra;
})(typeof window !== 'undefined' ? window : this);
