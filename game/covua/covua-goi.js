/* Gói Stockfish đầy đủ của Cờ Vua: tải một lần (khoảng 77 MB), cất trong bộ nhớ trình duyệt, mở khoá Elo từ 2400 tới tối đa.
   - Dữ liệu nằm ở stockfish/day-du (tạo bằng tool/covua-goi-day-du.py), chia khúc nên đứt mạng thì tải tiếp được.
   - Chạy nhiều nhân cần trang được "cách ly" (COOP/COEP). GitHub Pages không gửi được hai tiêu đề đó nên sw.js thêm vào,
     chỉ cho trang Cờ Vua và chỉ sau khi đã tải gói. Không cách ly được thì chạy bản một nhân. */
(function () {
'use strict';
var KHO = 'gb-covua-sf', CO = 'covua-goi', THU = 'covua-goi-thu', BAC = 'covua-goi-bac', LAP = 'covua-cach-ly';
var goc = new URL('covua/stockfish/', document.baseURI).href, dd = goc + 'day-du/';
var khoa = function (t) { return dd + '_' + t; };
var ho = 'caches' in window && 'DecompressionStream' in window && window.isSecureContext && window.crypto && !!crypto.subtle;
var doc = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
var ghi = function (k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
var urls = {}, dangTai = null;

async function layMuc() {
  var r = await fetch(dd + 'goi.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('mang');
  return r.json();
}
var hex = function (b) { return Array.from(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); };

// Tải một tệp có báo tiến độ và kiểm mã; đã có trong kho thì bỏ qua
async function layTep(c, t, sig, tien) {
  var k = khoa(t[0]), co = await c.match(k);
  if (co && +co.headers.get('x-dai') === t[1]) { tien(t[1]); return; }
  for (var lan = 0; ; lan++) {
    var nhan = 0;
    try {
      var r = await fetch(dd + t[0], { signal: sig }); if (!r.ok || !r.body) throw new Error('mang');
      var d = r.body.getReader(), khuc = [];
      for (;;) { var x = await d.read(); if (x.done) break; khuc.push(x.value); nhan += x.value.length; tien(x.value.length); }
      var b = await new Blob(khuc).arrayBuffer();
      if (b.byteLength !== t[1] || hex(await crypto.subtle.digest('SHA-256', b)) !== t[2]) throw new Error('hong');
      await c.put(k, new Response(b, { headers: { 'x-dai': String(t[1]) } }));
      return;
    } catch (e) {
      tien(-nhan);
      if (sig.aborted || lan >= 2 || (e && e.name === 'QuotaExceededError')) throw e;
      await new Promise(function (ok) { setTimeout(ok, 1500 * (lan + 1)); });
    }
  }
}
async function giaiNen(c, tep, loai) {
  var bs = []; for (var i = 0; i < tep.length; i++) bs.push(await (await c.match(khoa(tep[i][0]))).blob());
  return new Response(new Blob(bs).stream().pipeThrough(new DecompressionStream('gzip')), { headers: { 'Content-Type': loai } });
}
// tien({ pha: 'tai' | 'ghep', xong, tong })
function tai(tien) {
  if (dangTai) return dangTai.hua;
  var ctl = new AbortController();
  var hua = (async function () {
    var m = await layMuc(), het = m.tep.concat([m.va]), tong = het.reduce(function (s, t) { return s + t[1]; }, 0), xong = 0;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    var c = await caches.open(KHO), q = het.slice(), bao = function (n) { xong += n; tien({ pha: 'tai', xong: xong, tong: tong }); };
    bao(0);
    var tho = async function () { var t; while ((t = q.shift())) await layTep(c, t, ctl.signal, bao); };
    try { await Promise.all([tho(), tho()]); } catch (e) { ctl.abort(); throw e; }
    tien({ pha: 'ghep', xong: tong, tong: tong });
    await c.put(khoa('nhieu'), await giaiNen(c, m.tep, 'application/wasm'));
    await c.put(khoa('va'), await giaiNen(c, [m.va], 'application/octet-stream'));
    var b = await (await c.match(khoa('nhieu'))).blob();
    if (b.size !== m.dai) { await c.delete(khoa('nhieu')); throw new Error('hong'); }
    await c.put(khoa('muc'), new Response(JSON.stringify(m)));
    for (var i = 0; i < het.length; i++) await c.delete(khoa(het[i][0]));
    ghi(CO, m.v); ghi(BAC, null); ghi(THU, null);
  })();
  dangTai = { ctl: ctl, hua: hua };
  var thoi = function () { dangTai = null; }; hua.then(thoi, thoi);
  return hua;
}
function huy() { if (dangTai) dangTai.ctl.abort(); }
async function xoa() {
  huy(); ghi(CO, null); ghi(BAC, null); ghi(THU, null);
  Object.keys(urls).forEach(function (k) { URL.revokeObjectURL(urls[k]); }); urls = {};
  await caches.delete(KHO);
  try {
    ghi(LAP, null);
    var rs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(rs.map(function (r) { return /\/game\/covua$/.test(r.scope) ? r.unregister() : null; }));
  } catch (e) {}
}
// Trình duyệt có thể tự dọn kho: xem gói còn thật không
async function kiem() {
  if (!doc(CO)) return false;
  var con = false;
  try { if (ho && await caches.has(KHO)) { var c = await caches.open(KHO); con = !!(await c.match(khoa('muc'))) && !!(await c.match(khoa('nhieu'))); } } catch (e) {}
  if (!con) ghi(CO, null);
  return con;
}
// Địa chỉ tệp wasm đã ghép. Bản một nhân = các đoạn chép từ bản nhiều nhân xen với phần khác (Blob.slice không nạp vào bộ nhớ).
async function duongDan(nhieu) {
  var ten = nhieu ? 'nhieu' : 'mot'; if (urls[ten]) return urls[ten];
  var c = await caches.open(KHO), A = await (await c.match(khoa('nhieu'))).blob(), b = A;
  if (!nhieu) {
    var m = await (await c.match(khoa('muc'))).json(), V = await (await c.match(khoa('va'))).blob(), p = 0;
    b = new Blob(m.ghep.map(function (o) { if (o.length === 2) return A.slice(o[0], o[0] + o[1]); p += o[0]; return V.slice(p - o[0], p); }));
    if (b.size !== m.dai1) throw new Error('hong');
  }
  return (urls[ten] = URL.createObjectURL(new Blob([b], { type: 'application/wasm' })));
}

// ----- nhiều nhân -----
var cachLy = function () { return !!window.crossOriginIsolated && typeof SharedArrayBuffer !== 'undefined'; };
if (cachLy()) ghi(LAP, null);
function soNhan() {
  if (!cachLy()) return 1;
  var tay = window.matchMedia && matchMedia('(pointer:coarse)').matches;      // điện thoại: ít nhân hơn cho đỡ nóng máy
  return Math.max(1, Math.min(tay ? 4 : 8, (navigator.hardwareConcurrency || 2) - 1));
}
// Bật cách ly: đăng ký sw.js riêng cho trang này rồi tải lại đúng một lần. Trả về true nếu trang sắp tải lại.
async function batCachLy() {
  if (cachLy() || !('serviceWorker' in navigator) || (navigator.hardwareConcurrency || 1) < 3) return false;
  try {
    if (Date.now() - (+doc(LAP) || 0) < 864e5) return false;        // vừa thử mà không được: mai mới thử lại, không tải lại trang liên tục
    var r = await navigator.serviceWorker.register('../sw.js', { scope: './covua' });
    if (!r.active) await new Promise(function (ok, no) {
      var w = r.installing || r.waiting; if (!w) return no(new Error('sw'));
      w.addEventListener('statechange', function () { if (w.state === 'activated') ok(); else if (w.state === 'redundant') no(new Error('sw')); });
      setTimeout(function () { no(new Error('sw')); }, 6000);
    });
    ghi(LAP, String(Date.now()));
    if (!doc(LAP)) return false;
    location.reload(); return true;
  } catch (e) { return false; }
}

// ----- chống treo máy yếu: ghi dấu trước khi mở, mở xong thì xoá. Lần sau còn dấu nghĩa là trang đã sập: lùi một bậc. -----
// bậc 0: nhiều nhân, 1: một nhân, 2: chỉ dùng bản gọn
function bac() { var b = +(doc(BAC) || 0); return cachLy() && soNhan() > 1 ? b : Math.max(1, b); }
(function () { var t = doc(THU); if (t !== null) { ghi(THU, null); ghi(BAC, String(Math.min(2, +t + 1))); } })();
window.addEventListener('pagehide', function () { ghi(THU, null); });

window.CovuaGoi = {
  hoTro: ho, co: function () { return !!doc(CO); }, kiem: kiem, tai: tai, huy: huy, xoa: xoa, dang: function () { return !!dangTai; },
  soNhan: soNhan, batCachLy: batCachLy, bac: bac, lui: function (b) { ghi(THU, null); ghi(BAC, String(b)); }, lamLai: function () { ghi(BAC, null); },
  truocMo: function () { ghi(THU, String(bac())); }, moXong: function () { ghi(THU, null); },
  // cách mở động cơ theo bậc hiện tại: { url, nhan }
  mo: async function () {
    var b = bac(); if (b > 1) return null;
    var js = 'covua/stockfish/' + (b ? 'stockfish-19-single.js' : 'stockfish-19.js'), r = await fetch(js).catch(function () {});
    if (!r || !r.ok) throw Object.assign(new Error('mang'), { mang: true });      // mất mạng, không phải máy yếu: đừng lùi bậc
    return { url: js + '#' + encodeURIComponent(await duongDan(!b)), nhan: b ? 1 : soNhan() };
  }
};
})();
