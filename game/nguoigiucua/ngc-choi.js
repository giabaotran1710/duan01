/* Người giữ cửa: vòng chơi, giao diện tự biến đổi và hoạt ảnh.
   Mọi thứ nhìn thấy là kính do ngc-kinh.js soi sáng; HTML chỉ giữ chữ, biểu tượng và vùng chạm, đặt đúng lên mảnh kính tương ứng. */
(function () {
'use strict';
const NGC = window.NGC, { Van, hoaTinh, Am, CHO, DX, DY } = NGC, $ = id => document.getElementById(id), TAU = Math.PI * 2;
const kep = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, muot = k => { k = kep(k, 0, 1); return k * k * (3 - 2 * k); }, raNhanh = k => 1 - Math.pow(1 - kep(k, 0, 1), 3);
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), pha3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const GIAM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- lưu ---------- */
const KHOA = 'nguoigiucua_v1'; const luu = { dao: '', tang: {}, dem: {}, am: true, muc: 0 };
try { const a = JSON.parse(localStorage.getItem(KHOA) || '{}'); if (a && typeof a === 'object') for (const k in luu) if (typeof a[k] === typeof luu[k] && a[k] !== null) luu[k] = a[k]; } catch (e) {}
for (const kho of [luu.tang, luu.dem]) for (const k in kho) if (!kho[k] || typeof kho[k] !== 'object') delete kho[k];
const ghi = () => { try { localStorage.setItem(KHOA, JSON.stringify(luu)); } catch (e) {} };
const SO = 48, xongT = i => !!luu.tang[i], demCanh = c => { let n = 0; for (let i = 0; i < 8; i++) if (xongT(c * 8 + i)) n++; return n; }, CAN = 5, moCanh = c => c === 0 || demCanh(c - 1) >= CAN;
// trong một canh luôn có hai tầng mở sẵn để kẹt tầng này còn thử tầng kia; ba tầng dạy đầu tiên thì lần lượt
const moT = i => { if (xongT(i)) return true; const c = i >> 3; if (!moCanh(c)) return false; let n = 0; for (let j = c * 8; j < i; j++) if (!xongT(j)) n++; return n <= (i < 4 ? 0 : 1); };
const diem = () => { let s = 0; for (let i = 0; i < SO; i++) if (xongT(i)) s += ((i >> 3) + 1) * (luu.tang[i].v ? 150 : 100); for (const k in luu.dem) s += luu.dem[k].v ? 200 : 150; return s; };
const ngayKhoa = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const chuoiDem = () => { let n = 0; const d = new Date(); if (!luu.dem[ngayKhoa(d)]) d.setDate(d.getDate() - 1); while (luu.dem[ngayKhoa(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
const LAMA = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/* ---------- căn phòng ---------- */
function layMuc(id) {
  if (id === 'dao') return { id, m: NGC.PHONG.dao, T: NGC.PHONG.T, san: NGC.PHONG.san, canh: 0, hat: 31, ten: 'Khúc dạo' };
  if (id === 'dem') { const d = new Date(), tu = (d.getDay() + 6) % 7, so = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7), kho = NGC.DEM[tu], M = kho[so % kho.length]; return Object.assign({ id, canh: (so + tu) % 6, hat: 200 + so * 7 + tu, ten: 'Đêm ' + (tu === 6 ? 'chủ nhật' : 'thứ ' + ['hai', 'ba', 'tư', 'năm', 'sáu', 'bảy'][tu]) + ' ' + d.getDate() + '/' + (d.getMonth() + 1), ngay: ngayKhoa(d) }, M); }
  const M = Object.assign({ id, canh: id >> 3, hat: 31 + id * 13 }, NGC.MAN[id]);
  if (M.phongDau) { // căn phòng đầu tiên: người đi dưới kia là chính người chơi ở khúc dạo
    M.hat = 31; const v = Van.tua({ m: NGC.PHONG.dao, T: NGC.PHONG.T, san: NGC.PHONG.san }, luu.dao || 'RRRRR'), c = v && v.xong ? v.cuoi : null; M.m = NGC.PHONG.lai; M.T = NGC.PHONG.T; M.mau = -1;
    M.san = [c ? { d: 1, t0: 0, p: c.p.slice(), ra: c.ra } : { d: 1, t0: 0, p: [0, 1, 2, 3, 4].map(i => NGC.PHONG.duoi + i), ra: 1 }]; const g = NGC.giai(new Van(M), { m: 3 }); if (g && g !== 'nang') { M.b = g.buoc; M.g = g.chuoi; }
  }
  return M;
}

/* ---------- lò xo ---------- */
class Lo { constructor(v, k, c) { this.x = this.d = v; this.v = 0; this.k = k || 260; this.c = c || 2 * Math.sqrt(this.k) * .82; } buoc(dt) { if (GIAM) { this.x += (this.d - this.x) * Math.min(1, dt * 18); return; } const n = dt > .02 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { this.v += ((this.d - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } if (Math.abs(this.d - this.x) < .002 && Math.abs(this.v) < .01) { this.x = this.d; this.v = 0; } } dat(v) { this.x = this.d = v; this.v = 0; } get yen() { return this.x === this.d; } }

/* ---------- biến chung ---------- */
let K = null, N = null, T = null, L = null, W = 0, H = 0, dpr = 1, an = { t: 0, r: 0, b: 0, l: 0 };
let man = 'mo', van = null, muc = null, tau = 0, chieu = 1, bd = 0, truoc = 0, cham_ = 0; // man: dao, choi, phim, xong, hoa
let di = null, hang = [], song = null, lat = null, can = null, chop = 0, boLui = null, xem = null, phim = null, goiY = null, buocGY = false, no_ = [], giaiXong = false, thapSang = 0, thap = { v: 0 };
let chuyen = null, phong = [0, 0, 1], toi = 0, soiMo = false, soiCho = false, luiDe = 0, themMo = false, sach = false, vetHoa = {}, loiT = 0;
const hoa = { canh: 0, chon: 0, goc: [], quay: new Lo(0, 120), tam: new Lo(.2, 150), v: new Float32Array(7) };
const HAT = [], BUI = [];

/* ---------- nút: mỗi nút là một mảnh kính, có bốn cỡ: ẩn, chấm, tròn, dài ---------- */
const CO = { an: 0, cham: 16, tron: 50 }, KIEU = { // [kính trên, kính dưới, sáng, chữ sẫm]
  phu: ['#6d4a86', '#3c2a60', .5, 0], cho: ['#a8622a', '#6e3418', .62, 0], choN: ['#3568a8', '#1f3a78', .62, 0], xuoi: ['#ffcf62', '#f08a24', 1.05, 1], nguoc: ['#a8dcff', '#3f8de0', 1.05, 1], guong: ['#e6f2fa', '#8fb8dc', 1.0, 1], luc: ['#8ff0bc', '#2f9c68', .95, 1], do: ['#e25a4e', '#8e1622', .85, 0], lucMo: ['#4fb288', '#24705a', .78, 0]
};
const NUT = {}; let thuTu = 217; // 13 nút: 217 đến 229; 200 đến 216 là dải nhịp, 230 dải chữ, 232 trở đi là cửa và người
function taoNut(ten, nhom) { const el = $(ten), n = NUT[ten] = { ten, el, b: el.querySelector('b'), id: thuTu++, nhom, w: new Lo(0, 330), h: new Lo(0, 330), x: new Lo(0, 330), y: new Lo(0, 330), mo: new Lo(0, 200), co: 'an', chu: '', kieu: 'phu', rong: 0 }; return n; }
const DOCK = ['nLui', 'nCho', 'nPhim', 'nChinh', 'nSoi', 'nBuoc'], TREN = ['nThem', 'nAm', 'nSach', 'nLai', 'nNha'];
const beRong = n => n.co === 'dai' ? n.rong + 70 : CO[n.co];
function dat(ten, co, chu, kieu, hinh) {
  const n = NUT[ten]; n.co = co; if (kieu) n.kieu = kieu; if (chu !== undefined && chu !== n.chu) { n.chu = chu; n.b.textContent = chu; $('do2').textContent = chu; n.rong = $('do2').getBoundingClientRect().width; if (chu) n.el.setAttribute('aria-label', chu); }
  if (hinh && hinh !== n.hinh) { n.hinh = hinh; n.el.querySelector('use').setAttribute('href', '#i-' + hinh); } n.el.classList.toggle('dai', co === 'dai'); n.el.classList.toggle('sam', !!KIEU[n.kieu][3]); n.el.disabled = co === 'an'; n.el.tabIndex = co === 'an' ? -1 : 0;
}

/* ---------- dải chữ (mảnh kính sữa) ---------- */
const LOI = { w: new Lo(0, 240), h: new Lo(0, 240), y: new Lo(0, 240), x: new Lo(0, 240), mo: new Lo(0, 170), hien: false, html: '' };
const docLai = h => h.replace(/<svg[^>]*>\s*<use href="#k-([^"])"[^>]*>\s*(<\/use>)?\s*<\/svg>/g, (m, c) => ' ' + (TENKHOA[c] || TENKHOA[c.toUpperCase()] || (c === '+' ? 'hổ phách' : 'lam'))).replace(/<\/(b|h2|p|span)>/g, '. ').replace(/<[^>]+>/g, '').replace(/\.\. /g, '. ').replace(/\s+/g, ' ').trim();
const lien = h => h.replace(/(nhịp|tầng|Canh|canh) (\d+|[IV]+)\b/g, '$1\u00a0$2').replace(/(\d+) (bước|bạn|đêm)/g, '$1\u00a0$2').replace(/(<svg class="d"(?:(?!<\/svg>).)*<\/svg>)([.,:;])/g, '<i class="kh">$1$2</i>').replace(/Canh\u00a0([IV]+)/g, 'Canh\u00a0<em>$1</em>');
function noi(html, giay) { // chữ mới thì mảnh kính co giãn theo; '' là cất đi
  if (sach && !(html && html.startsWith('<h2>'))) return;
  if (html === LOI.html && LOI.hien === !!html) { if (giay) loiT = bd + giay; return; } LOI.html = html; LOI.hien = !!html; loiT = giay ? bd + giay : 0;
  const e = $('loi'); if (html) { e.innerHTML = lien(html); if (!LOI.mo.x) { LOI.w.x = 40; LOI.h.x = 10; } } e.classList.toggle('an', !html); $('nghe').textContent = html ? docLai(html) : ''; doLoi();
}
function doLoi() { if (!LOI.hien || !L) return; const e = $('loi'); e.classList.toggle('sach', sach); e.style.width = 'max-content'; const trong = L.doc ? W : L.dock.x - L.dock.rong / 2 - 4; e.style.maxWidth = (sach ? Math.min(trong - 20, L.doc ? 420 : 520) : L.loi.w) + 'px'; const r = e.getBoundingClientRect(), z = 1; e.style.width = Math.ceil(r.width / z) + 1 + 'px'; LOI.w.d = e.offsetWidth; LOI.h.d = e.offsetHeight; if (!L.doc && man === 'hoa' && !sach) $('dau').style.top = Math.max(an.t + 138, L.loi.tren + LOI.h.d + 6) + 'px';
  LOI.x.d = sach ? trong / 2 : L.loi.x; LOI.y.d = sach ? Math.max(6 + LOI.h.d / 2, Math.min(H / 2 - (L.doc ? 24 : 0), H - 6 - LOI.h.d / 2)) : L.loi.tren ? L.loi.tren + LOI.h.d / 2 : L.loi.y; if (!LOI.mo.x) { LOI.x.x = LOI.x.d; LOI.y.x = LOI.y.d; } }

/* ---------- bố cục theo khổ màn hình ---------- */
function doKho() { W = innerWidth; H = innerHeight; const c = getComputedStyle($('do')); an = { t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 }; }
function boCuc(B) {
  const doc = H > W * 1.02, l = { W, H, doc, w: 0, h: 0, bx: 0, by: H * .6, s: 46 }, vien = Math.max(9, Math.min(14, W * .032)); const chan = H - an.b - 18;
  if (doc) {
    const rong = Math.min(W - 14, (H - 210) * .86, 680), dock = chan - 60; l.x0 = (W - rong) / 2; l.x1 = l.x0 + rong; l.y0 = an.t + 58; l.dock = { x: W / 2, y: dock + 27, doc: false, rong: W - an.l - an.r - 14 }; l.dai = { x0: l.x0 + 4, x1: l.x1 - 4, y1: dock - 10, h: 24 };
    l.y1 = B ? l.dai.y1 - 24 - 13 : dock - 14; l.vai = l.y0 + Math.min(B ? 150 : 190, rong * (B ? .36 : .5)); l.loi = { x: W / 2, y: B ? l.y0 + (l.vai - l.y0) * .5 + 26 : l.y1 - 62, w: Math.min(rong - 70, 400) }; l.dinh = l.loi.y + 33; l.tren = { x: W - an.r - 34, y: an.t + 30 }; l.trai = { x: an.l + 34, y: an.t + 30 };
  } else {
    const cot = kep(W * .24, 172, 250); l.x0 = an.l + 68; l.x1 = Math.min(W - an.r - cot - 14, l.x0 + (H - 40) * 1.7); const du = (W - an.r - cot - 14 - l.x1) / 2; l.x0 += du; l.x1 += du; l.y0 = an.t + 9; l.dai = { x0: l.x0 + 4, x1: l.x1 - 4, y1: chan - 1, h: 22 }; l.y1 = B ? l.dai.y1 - 22 - 11 : chan - 3; l.vai = l.y0 + Math.min(80, (l.y1 - l.y0) * .27);
    const cx = (l.x1 + 8 + W - an.r) / 2; l.dock = { x: cx, y: chan - 34, doc: true, rong: W - an.r - l.x1 - 14 }; l.loi = { x: cx, y: B ? an.t + 84 : an.t + 92, tren: an.t + (B ? 52 : 56), w: W - an.r - l.x1 - 22 }; l.dinh = l.y0 + (l.vai - l.y0) * .62; l.tren = { x: an.l + 34, y: an.t + 88, doc: true }; l.trai = { x: an.l + 34, y: an.t + 32 };
  }
  if (B) {
    let a = 99, b = 99, c = 0, d = 0; B.o.forEach((q, i) => { if (q === '#') return; const x = i % B.w, y = i / B.w | 0; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }); const cw = c - a + 1, ch = d - b + 1;
    const s = l.s = Math.floor(Math.min((l.x1 - l.x0 - vien * 2 - 6) / (cw + .24), (l.y1 - vien - l.dinh) / (ch + .24), doc ? 82 : 72)); l.w = B.w; l.h = B.h; l.bx = Math.round((l.x0 + l.x1) / 2 - (a + cw / 2) * s); l.by = Math.round(l.dinh + (l.y1 - vien - l.dinh) / 2 - (b + ch / 2) * s);
  } else { const R = l.R = Math.min((l.x1 - l.x0) / 2 - vien - 7, doc ? (l.y1 - l.y0 - 210) / 2 : (l.y1 - l.y0 - 40) / 2); l.hx = (l.x0 + l.x1) / 2; l.hy = doc ? Math.min(l.y0 + 126 + R, l.y1 - R - 108) : (l.y0 + l.y1) / 2 + 9; }
  return l;
}
function veLai(B) { // cắt lại toàn bộ kính tĩnh
  L = boCuc(B); K.co(W, H, dpr); const w = Math.round(W * dpr), h = Math.round(H * dpr); if (!T || T.w !== w || T.h !== h) T = new NGC.Tho(w, h);
  NGC.veCuaSo(T, L, B, B ? muc.canh : hoa.canh < 0 ? 1 : hoa.canh, B ? muc.hat : 9); K.duaTinh(T.c, T.m); document.body.classList.toggle('ngang', !L.doc);
  LOI.x.d = L.loi.x; LOI.y.d = L.loi.y; doLoi(); $('ten').style.cssText = B ? '' : L.doc ? `left:0;right:0;top:${L.y0 + 56}px` : `left:${L.x1 + 8}px;right:${an.r + 4}px;top:${an.t + 10}px`; $('dau').style.cssText = L.doc ? `left:64px;right:64px;top:${an.t + 8}px;height:44px` : `left:${L.x1 + 8}px;right:${an.r + 6}px;top:${an.t + (B ? 4 : 138)}px;height:44px`;
  $('daiCham').style.cssText = B ? `left:${L.dai.x0}px;width:${L.dai.x1 - L.dai.x0}px;top:${L.dai.y1 - 36}px;height:46px` : 'display:none';
}

/* ---------- vào phòng, về cửa sổ hoa hồng ---------- */
function doiCanh(lam, tam) { if (chuyen) return; chuyen = { t: 0, lam, tam: tam || [W / 2, H / 2], xong: false }; hang.length = 0; }
function donViec() { huySoi(); di = song = lat = can = xem = phim = goiY = boLui = xanh = null; hang.length = 0; buocGY = false; soiMo = false; luiDe = 0; giaiXong = false; themMo = false; thapSang = 0; }
function datLai() { donViec(); tau = van.t; chieu = van.d; no_ = []; capNo(); }
function vaoPhong(id, tam) {
  Am.cham(); doiCanh(() => { muc = layMuc(id); van = new Van(muc); man = id === 'dao' ? 'dao' : 'choi'; if (typeof id === 'number') { luu.muc = id; ghi(); } sach = false; datLai(); veLai(van.B); dungDai(); noi(''); $('ten').hidden = true; $('nhanHoa').hidden = true; tieuDe(); nhacNho(); capNut(); Am.nen(0); cham_ = bd; }, tam);
}
// nút về trang chủ hiện đúng chỗ nút cửa sổ: chạm hai lần liền không được văng khỏi game
let henVe = 0; const khoaVe = () => { const e = $('nVe'); e.style.pointerEvents = 'none'; clearTimeout(henVe); henVe = setTimeout(() => { e.style.pointerEvents = ''; }, 1400); };
function veHoa(vuaXong) { khoaVe();
  if (chuyen) return; if (di && di.kieu === 'ra') { tau = di.den; di = null; thang(); } // đã ra cửa thì ghi công trước khi đi
  Am.cham(); doiCanh(() => {
    donViec(); man = 'hoa'; van = null; muc = null; sach = false; no_ = []; capNo(); Am.tatNen(); const i = vuaXong === 'dem' ? -1 : typeof vuaXong === 'number' ? vuaXong : luu.muc; if (i < 0) { hoa.canh = -1; hoa.chon = 48; } else { hoa.canh = i >> 3; hoa.chon = i; if (typeof vuaXong === 'number') { const k = keTiep(i); if (k >= 0) { hoa.canh = k >> 3; hoa.chon = k; } } }
    datHoa(true); veLai(null); dungDai(); $('ten').hidden = false; $('nhanHoa').hidden = false; song = null; chieu = 1; tieuDe(); thongTin(); capNut(); if (typeof vuaXong === 'number') { hoa.moi = { k: vuaXong, t: bd + .5 }; }
  });
}
const tangNay = () => moT(luu.muc) && !xongT(luu.muc) ? luu.muc : keTiep(luu.muc);
const keTiep = i => { for (let k = 1; k < SO; k++) { const j = (i + k) % SO; if (!xongT(j) && moT(j)) return j; } return -1; };
// sáu cánh chia nhau vòng tròn: cánh được chọn nở nửa vòng, còn lại khép
function datHoa(ngay) {
  hoa.rong = hoa.rong || Array.from({ length: 6 }, () => new Lo(1, 120)); const g = [0]; for (let i = 0; i < 6; i++) { hoa.rong[i].d = hoa.canh < 0 ? TAU / 6 : i === hoa.canh ? TAU * .5 : TAU * .1; if (ngay) hoa.rong[i].dat(hoa.rong[i].d); g.push(g[i] + hoa.rong[i].d); }
  hoa.tam.d = hoa.canh < 0 ? .47 : .2; let q = hoa.canh < 0 ? -Math.PI / 2 : -Math.PI / 2 - (g[hoa.canh] + g[hoa.canh + 1]) / 2; while (q - hoa.quay.x > Math.PI) q -= TAU; while (q - hoa.quay.x < -Math.PI) q += TAU; hoa.quay.d = q; if (ngay) { hoa.quay.dat(q); hoa.tam.dat(hoa.tam.d); }
}
const moDem = () => demCanh(0) > 3;
function chonHoa(c, k) { if (c === hoa.canh && k === hoa.chon) return; const doi = c !== hoa.canh; hoa.canh = c; hoa.chon = k; datHoa(); if (doi) { Am.no(); doiNen = { t: bd, xong: false }; } else Am.cham(); thongTin(); capNut(); }

/* ---------- chữ ---------- */
function tieuDe() {
  const a = $('dau'); if (man === 'hoa') { let n = 0; for (let i = 0; i < SO; i++) if (xongT(i)) n++; a.innerHTML = n ? `<b>${n}/48 tầng</b><span>${diem().toLocaleString('vi-VN')} điểm</span>` : ''; a.classList.remove('nho'); }
  else { const da = muc.id === 'dem' ? luu.dem[muc.ngay] : luu.tang[muc.id]; a.innerHTML = muc.id === 'dao' ? '' : `<b>${muc.ten}</b><span>${da && man === 'choi' ? `<i id="dem">${van.buoc}</i> bước, ít nhất ${muc.b}` : muc.id === 'dem' ? '' : `Canh <em>${LAMA[muc.canh]}</em>, tầng ${muc.id % 8 + 1}`}</span>`; a.classList.toggle('dem', !!da && man === 'choi'); a.classList.toggle('nho', !!van.nhatKy.length); }
}
function thongTin() { // mảnh kính sữa dưới cửa sổ hoa hồng
  if (hoa.canh < 0 && !moDem()) { noi('<b>Đêm nay</b><span>Mỗi ngày một căn phòng chung. Qua bốn tầng đầu để mở.</span>'); return; }
  if (hoa.canh < 0) { const m = layMuc('dem'), r = luu.dem[m.ngay], c = chuoiDem(); noi(`<b>${m.ten}</b><span>${r ? `Đã qua sau ${r.b} bước${r.v ? ', ít nhất có thể' : ''}.` : 'Một căn phòng chung cho mọi người, mai lại đổi.'}${c > 1 ? ` Chuỗi ${c} đêm.` : ''}</span>`); return; }
  const i = hoa.chon, c = i >> 3, M = NGC.MAN[i], r = luu.tang[i];
  if (!moCanh(c)) noi(`<b>Canh ${LAMA[c]}: ${NGC.CANH[c].ten}</b><span>Qua thêm ${CAN - demCanh(c - 1)} tầng ở canh trước để mở.</span>`);
  else if (!moT(i)) noi(`<b>Tầng ${i % 8 + 1}</b><span>Qua tầng trước đã.</span>`);
  else noi(`<b>${M.ten}</b><span>${r ? `Đã qua sau ${r.b} bước${r.v ? ', ít nhất có thể.' : '.'}` : `Canh ${LAMA[c]}, tầng ${i % 8 + 1}`}</span>`);
}
const DAU = c => `<svg class="d" viewBox="0 0 24 24" aria-hidden="true"><use href="#k-${c}"/></svg>`, TENKHOA = { A: 'lục', B: 'hồng', C: 'tím', X: 'khói', Y: 'vàng nhạt' };
// mỗi câu nhắc chỉ hiện đúng lúc
function nhacNho() {
  if (man === 'dao') { const t = van.t, x = van.o % van.B.w; noi(x >= 5 ? 'Đi tiếp ra cửa mặt trời.' : x === 4 ? 'Qua đi. Có người giữ rồi.' : t === 0 ? 'Vuốt sang phải để bước.' : van.duNut('A', t) ? 'Cửa mở. Ở phòng trên có ai đó đang đứng giữ nút.' : t > 8 ? 'Người ấy đi mất rồi. Lùi lại vài nhịp.' : `Cửa ${DAU('A')} đang khoá. Bước tiếp xem sao.`); return; }
  if (man !== 'choi') return; if (typeof muc.id === 'number' && !xongT(muc.id)) { const f = NGC.DAY[muc.id], x = f && f(van, DAU); if (x !== undefined) { noi(x); return; } if (!van.nhatKy.length && NGC.MO[muc.id]) { noi(NGC.MO[muc.id]); return; } }
  if (LOI.hien && !loiT) noi('');
}
const VI = {
  kinhmau: () => 'Đang đứng trên kính màu thì chưa vào gương được.',
  vuavao: () => 'Vừa ra khỏi gương. Bước đi đã.', saichieu: () => van.d > 0 ? 'Cửa trăng chỉ mở cho người đi ngược thời gian.' : 'Cửa mặt trời chỉ mở cho người đi xuôi thời gian.',
  conno: r => `Chưa ra được: còn nợ nhịp ${[...new Set(r.no.map(n => n.t))].sort((a, b) => a - b).join(', ')}.`, hetdau: () => 'Đã về tới đầu đêm.', hetcuoi: () => 'Đêm hết rồi.', chixuoi: () => 'Kính hổ phách chỉ cho người đi xuôi bước qua.', chinguoc: () => 'Kính lam chỉ cho người đi ngược bước qua.',
  cham: () => 'Nhịp tới, một bạn khác đứng ở đó.', xuyen: () => 'Không đi xuyên qua chính mình được.', sap: () => 'Cửa sập đang đóng: có người đứng trên nút của nó.', depsap: () => 'Có người đang ở dưới cửa sập.', khoa: () => 'Khoá rồi. Chờ một nhịp xem.'
};

/* ---------- nợ: thẻ số nhịp gắn cạnh nút ---------- */
const THE = new Map();
function capNo() {
  const moi = van ? van.no() : [], ds = new Map(); if (van) for (const n of moi) for (const o of van.B.nut[n.c] || []) if (!van.nguoi(n.t).includes(o)) ds.set(o + ':' + n.t, { o, t: n.t });
  for (const [k, e] of THE) if (!ds.has(k)) { THE.delete(k); e.el.classList.add(van && !hang.lui ? 'tra' : 'bo'); setTimeout(() => e.el.remove(), 520); }
  for (const [k, q] of ds) if (!THE.has(k)) { const el = document.createElement('i'); el.className = 'no'; el.textContent = q.t; $('the').appendChild(el); THE.set(k, Object.assign(q, { el })); }
  no_ = moi; const nh = {}; for (const e of THE.values()) (nh[e.o] = nh[e.o] || []).push(e); for (const o in nh) nh[o].sort((a, b) => a.t - b.t).forEach((e, i, a) => { e.i = i; e.n = a.length; });
}

/* ---------- đi một nước ---------- */
function lam(k) {
  if (chuyen || man !== 'choi' && man !== 'dao' || sach) return; cham_ = bd; Am.mo(); if (soiMo) { soiMo = false; } if (di || lat && bd - lat.t < .34) { if (hang.length < 2) hang.push(k); return; } lamNgay(k);
}
function lamNgay(k) {
  const x = van.xet(k); if (man === 'dao' && x.muon) { x.loai = 'khong'; x.vi = 'khoa'; } if (man === 'dao' && x.loai === 'guong') { x.loai = 'khong'; x.vi = 'tuong'; }
  if (x.loai === 'khong') { can = { k, t: bd }; hang.length = 0; const f = VI[x.vi]; if (f) { noi(f(x), 2.8); if (x.vi === 'conno') { Am.canh(); nhay = bd; } else Am.can(); if (x.ai !== undefined) xanh = { i: x.ai, t: bd }; } else Am.can(); return; }
  const r = van.lam(k); huySoi(); goiY = null; luiDe = 0; boLui = null; hang.lui = false; const p = tamO(r.q); if (loiT) { loiT = 0; noi(''); }
  if (r.loai === 'guong') { lat = { g: k, t: bd }; song = { x: p[0], y: p[1], t: bd, cu: r.d }; Am.guong(-r.d); phun(p[0], p[1], 26, r.d > 0 ? [.3, .7, 1.5] : [1.6, .9, .3], 150); tau = van.t; }
  else {
    di = { tu: r.t, den: r.loai === 'ra' ? r.t + r.d : r.den, t: bd, dai: (r.loai === 'ra' ? .34 : r.loai === 'cho' ? .16 : .19) * (GIAM ? .5 : 1), kieu: r.loai };
    if (r.loai === 'ra') { Am.ra(); phun(p[0], p[1], 40, van.d > 0 ? [1.7, 1, .35] : [.4, .9, 1.7], 220); }
    else { Am.not(van.luot - 1, r.den, van.d); Am.nen(r.den); if (r.loai === 'di') Am.buoc(); if (r.moi) { setTimeout(Am.ran, 90); setTimeout(() => { if (!L || !van) return; const z = oDai(r.den); bay(p[0], p[1], z, L.dai.y1 - 12, 14, [1.7, .22, .2]); phun(p[0], p[1], 14, [1.6, .2, .16], 120); }, 110); } if (r.tra > 0) { Am.tra(r.den); const z = oDai(r.den); bay(z, L.dai.y1 - 12, p[0], p[1], 16, [1.6, 1.1, .3]); } }
  }
  if (van.B.nut[van.B.o[r.q] && van.B.o[r.q].toUpperCase()] && r.loai === 'di') Am.no();
  capNo(); demBuoc(); $('dau').classList.add('nho'); if (r.loai !== 'ra') nhacNho(); capNut();
}
let nhay = -9, xanh = null;
function lui(n) {
  if (!van || man !== 'choi' && man !== 'dao' || chuyen || sach) return; cham_ = bd; Am.mo(); hang.length = 0; if (di) { tau = di.den; di = null; } n = n || 1; if (!van.nhatKy.length) return;
  const t0 = van.t; let dg = false; while (n-- > 0 && van.nhatKy.length) { const o = van.o, d = van.d, h = van.cuoi.h[0], g = van.doan.length; van.lui(); if (van.doan.length < g) { dg = { g: h, d }; boLui = null; } else boLui = { o }; }
  huySoi(); lat = null; goiY = null; luiDe = 0; Am.lui(); hang.lui = true; capNo(); hang.lui = false; if (dg) { const p = tamO(van.o); song = { x: p[0] + DX[dg.g] * L.s, y: p[1] + DY[dg.g] * L.s, t: bd, cu: dg.d, nhanh: true }; } if (van.t !== t0) di = { tu: t0, den: van.t, t: bd, dai: Math.min(.5, .1 + .03 * Math.abs(t0 - van.t)), kieu: 'lui' }; else tau = van.t; Am.nen(van.t); if (loiT) noi(''); demBuoc(); nhacNho(); capNut();
}
const demBuoc = () => { const e = $('dem'); if (e) e.textContent = van.buoc; };
function lamLai() { if (sach) return; if (!van || !van.nhatKy.length && man !== 'xong') return; if (man === 'xong' || man === 'phim') { vaoPhong(muc.id); return; } themMo = false; lui(van.nhatKy.length); }

/* ---------- xong tầng ---------- */
function thang() {
  giaiXong = true; const s = van.chuoi(), b = van.buoc; delete vetHoa[man === 'dao' ? 7 : muc.id]; if (man === 'dao') { luu.dao = s; ghi(); }
  else { const toiUu = b <= muc.b; const r = { s, b, v: toiUu && !buocGY }, kho = muc.id === 'dem' ? luu.dem : luu.tang, k = muc.id === 'dem' ? muc.ngay : muc.id, cu = kho[k]; if (!cu || b < cu.b || r.v && !cu.v) kho[k] = { s: !cu || b <= cu.b ? s : cu.s, b: cu ? Math.min(b, cu.b) : b, v: r.v || !!(cu && cu.v) }; ghi(); muc.kq = r; muc.lanDau = !cu; try { if (window.Scores) Scores.submit('nguoigiucua', diem()); } catch (e) {} }
  chayPhim(true);
}
function chayPhim(dau) {
  const m = vongXong(), cu = chieu; phim = { t: bd + (dau ? .75 : .3), toc: kep(m / 5, 2.6, 4.6), het: m, dau, nhip: -1, cho: true }; man = 'phim'; xem = null; soiMo = false;
  if (cu < 0) { const p = tamO(van.o); song = { x: p[0], y: p[1], t: bd + .35, cu: -1 }; } noi(''); capNut();
}
const vongXong = () => { let m = 0; for (const s of van.doan) for (const t of [s.t0, s.t0 + s.d * (s.p.length - 1)]) m = Math.max(m, t); return m; };
function hetPhim() {
  phim = null; man = 'xong'; $('dau').classList.remove('dem'); $('dau').classList.add('nho'); thapSang = bd; if (muc.id === 'dao') { noi(cauXong = 'Người ấy là ai?'); capNut(); return; } const r = muc.kq || { b: van.buoc, v: false }, n = van.doan.length;
  if (muc.id === 47 && muc.lanDau) noi(cauXong = `<b>Trời sáng rồi.</b><span>Ở căn phòng đầu tiên, có ai đó vừa bước vào.</span>`); else if (muc.phongDau) noi(cauXong = `<b>Người giữ cửa đêm ấy là bạn.</b><span>${r.b} bước.</span>`); else noi(cauXong = `<b>Đêm ấy có ${n} bạn.</b><span>${r.b} bước${r.b <= muc.b ? ': ít nhất có thể.' : `. Có cách chỉ ${muc.b} bước.`}${r.b <= muc.b && !r.v ? ' Có xem chỉ đường nên chưa viền vàng.' : ''}</span>`);
  if (r.v) Am.vang(); else Am.sang(); for (let i = 0; i < 70; i++) { const u = Math.random(); HAT.push({ x: lerp(L.x0, L.x1, Math.random()), y: lerp(L.y0 + 40, L.y1, Math.random()), vx: 0, vy: -12 - 20 * u, r: 5 + 9 * u, a: 0, s: .9 + Math.random() * 1.2, t: -Math.random() * .7, c: r.v ? [1.6, 1.15, .4] : [1.1, 1, 1.2], g: 0 }); } capNut();
}

/* ---------- soi đường ---------- */
let tho = null, thoSo = 0, thoCho = null, soiSo = 0;
function huySoi() { soiSo++; thoCho = null; if (soiCho && tho) { tho.terminate(); tho = null; } soiCho = false; }
function hoiMay(f) { const e = { so: ++thoSo, lv: { m: muc.m, T: muc.T, mau: muc.mau, san: muc.san }, nk: van.chuoi(), o: { m: 7, tran: 900000, gio: 4000 } }; thoCho = { so: e.so, f, nk: e.nk }; const dong = () => setTimeout(() => { let r; try { r = NGC.soi(e.lv, e.nk, { m: 5, tran: 220000, gio: 1500 }); } catch (x) { r = { nang: true }; } nhan({ so: e.so, r }); }, 30); const nhan = d => { if (!thoCho || d.so !== thoCho.so) return; const g = thoCho; thoCho = null; g.f(d.r); };
  if (tho === null) { try { tho = new Worker(NGC.THO); } catch (x) { tho = false; } } if (!tho) { dong(); return; } tho.onmessage = m => nhan(m.data); tho.onerror = () => { tho = false; dong(); }; tho.postMessage(e); }
function soi(kieu) {
  if (soiCho || !van || man !== 'choi') return; soiCho = true; soiMo = false; cham_ = bd; Am.cham(); capNut(); const luot = ++soiSo, s = van.chuoi(); const xong = r => {
    if (luot !== soiSo || !van || van.chuoi() !== s) return; soiCho = false; if (r.nang) noi('Thế này nhiều ngả quá, chưa soi hết được. Thử đi thêm vài bước.', 4); else if (!r.con) { luiDe = r.lui; noi(`Hết đường ra rồi. Lùi ${r.lui} bước thì còn.`); Am.canh(); }
    else if (kieu === 'con') { noi(`Vẫn còn đường ra: chừng ${r.buoc} bước nữa.`, 4.5); Am.sang(); } else { buocGY = true; goiY = { k: NGC.CHU.indexOf(r.chuoi[0]) }; Am.sang(); noi(''); } capNut(); };
  if (muc.g && muc.g.startsWith(s) && s.length < muc.g.length) { const c = muc.g.slice(s.length); setTimeout(() => xong({ con: true, buoc: muc.b - van.buoc, chuoi: c }), 260); } else hoiMay(xong);
}

/* ---------- nút nào to, nút nào nhỏ ---------- */
const coCho = () => (man === 'choi' || man === 'dao') && !sach && !soiMo && van && !van.xong;
function capNut() {
  for (const t of DOCK) if (t !== 'nChinh') dat(t, 'an'); const nghi = bd - cham_ > 6.5, lau = bd - cham_ > 32; let chinh = null;
  if (sach) chinh = ['Đã hiểu', 'xuoi', 'xong'];
  else if (man === 'hoa') { const c = hoa.canh; if (c < 0 && moDem()) chinh = [luu.dem[ngayKhoa(new Date())] ? 'Vào lại đêm nay' : 'Vào đêm nay', 'nguoc', 'cua']; else if (c >= 0 && moT(hoa.chon)) chinh = [xongT(hoa.chon) ? 'Vào lại tầng này' : 'Vào tầng ' + (hoa.chon % 8 + 1), 'xuoi', 'cua']; if (!chinh && tangNay() >= 0) chinh = ['Về tầng đang chơi', 'phu', 'cua']; if (c >= 0 && !luu.dem[ngayKhoa(new Date())] && moDem()) dat('nPhim', 'dai', 'Đêm nay', 'choN', 'trang'); }
  else if (man === 'phim') { if (!phim.dau || luu.tang[0]) dat('nPhim', nghi ? 'cham' : 'dai', 'Bỏ qua', 'phu', 'qua'); }
  else if (man === 'xong') { if (muc.id === 'dao') chinh = ['Vào tầng 1', 'xuoi', 'cua']; else { const k = typeof muc.id === 'number' ? keTiep(muc.id) : -1; chinh = k >= 0 ? [(k >> 3) !== muc.canh ? 'Sang canh ' + LAMA[k >> 3] : 'Tầng kế', 'xuoi', 'cua'] : ['Về cửa sổ', 'xuoi', 'hoa']; dat('nPhim', 'tron', 'Xem lại', 'phu', 'phim'); if (muc.kq && muc.kq.b > muc.b) dat('nLui', 'tron', 'Thử lại', 'phu', 'lai'); } }
  else if ((man === 'choi' || man === 'dao') && !van.xong && !(xem && L && L.doc)) {
    const x = [0, 1, 2, 3, 4].map(k => van.xet(k)), ra = x.find(r => r.loai === 'ra'), g = man === 'dao' ? null : x.find(r => r.loai === 'guong'), ket = x.every(r => r.loai === 'khong'), co = van.nhatKy.length, hetDao = man === 'dao' && van.t > 8 && van.o % van.B.w < 4;
    if (soiMo) { dat('nSoi', 'dai', W < 350 ? 'Lối ra?' : 'Còn lối ra?', 'luc', 'mat'); dat('nBuoc', 'dai', 'Bước kế', 'luc', 'mui'); }
    else {
      if (ra) chinh = ['Ra cửa', van.d > 0 ? 'xuoi' : 'nguoc', 'cua']; else if (g) chinh = ['Bước vào gương', 'guong', 'guong'];
      const luiTo = ket || luiDe || hetDao; if (co) dat('nLui', luiTo ? 'dai' : nghi && !lau ? 'cham' : 'tron', luiDe > 1 ? `Lùi ${luiDe} bước` : 'Lùi lại', luiTo ? 'do' : 'phu', 'lui');
      if (x[4].loai === 'cho') { const day = !chinh && !luiTo && co < 1 && muc.id === 1 && !xongT(1); dat('nCho', day ? 'dai' : nghi && co ? 'cham' : 'tron', 'Chờ một nhịp', van.d > 0 ? 'cho' : 'choN', 'cho'); }
      if (man === 'choi') dat('nSoi', soiCho ? 'tron' : lau ? 'dai' : co > 5 && !nghi ? 'tron' : 'cham', lau ? 'Soi đường' : 'Soi đường', soiCho ? 'luc' : 'lucMo', 'mat');
    }
  }
  if (chinh) dat('nChinh', 'dai', chinh[0], chinh[1], chinh[2]); else dat('nChinh', 'an');
  // chật thì nút ít cần hơn khép trước, không nút nào lòi khỏi màn hình
  for (const t of [...(man === 'hoa' ? ['nPhim'] : []), 'nCho', 'nSoi', ...(luiDe ? ['nChinh', 'nLui'] : ['nLui', 'nChinh'])]) { if (soiMo || NUT[t].co !== 'dai') continue; if (L.dock.doc ? beRong(NUT[t]) > L.dock.rong : DOCK.reduce((a, k) => a + (coCho() && (k === 'nLui' || k === 'nCho' || k === 'nSoi') ? Math.max(48, NUT[k].co === 'an' ? 0 : beRong(NUT[k])) + 11 : NUT[k].co === 'an' ? 0 : beRong(NUT[k]) + 11), -11) > L.dock.rong) dat(t, 'tron'); }
  $('nSoi').classList.toggle('quay', soiCho); const m = man === 'hoa'; dat('nTrai', m || man === 'dao' ? 'an' : nghi && man === 'choi' ? 'cham' : 'tron', '', 'phu', 'hoa'); dat('nVe', m || man === 'dao' ? 'tron' : 'an');
  dat('nThem', themMo ? 'tron' : nghi && !m ? 'cham' : 'tron', '', 'phu', themMo ? 'dong' : 'them'); dat('nAm', themMo ? 'tron' : 'an', '', 'phu', luu.am ? 'am' : 'im'); dat('nSach', themMo ? 'tron' : 'an'); dat('nLai', themMo && (man === 'choi') && van.nhatKy.length ? 'tron' : 'an'); dat('nNha', themMo && !m && man !== 'dao' ? 'tron' : 'an');
  // màn ngang: bảng luật phủ hết bên trái, nên cất nút góc và số trên dải nhịp để chữ không đè chữ
  if (sach && L && !L.doc) { dat('nTrai', 'an'); dat('nVe', 'an'); dat('nThem', 'an'); }
  document.body.classList.toggle('luatchat', sach && !!L && !L.doc && H < 340);
  document.body.classList.toggle('nghi', nghi); document.body.classList.toggle('them', themMo); trangThai = [nghi, lau, themMo].join();
}
let trangThai = '';

/* ---------- toạ độ ---------- */
const tamO = o => [L.bx + (o % van.B.w + .5) * L.s, L.by + ((o / van.B.w | 0) + .5) * L.s];
let daiX = []; const oDai = t => { const a = daiX[kep(t, 0, daiX.length - 1)]; return a ? (a[0] + a[1]) / 2 : W / 2; };
function matHuong(s, j) { for (let q = Math.min(j, s.p.length - 1); q > 0; q--) { const e = s.p[q] - s.p[q - 1]; if (e) return e === 1 ? 1 : e === -1 ? 3 : e > 0 ? 2 : 0; } return s.h[0] >= 0 && s.h[0] !== undefined ? (s.h[0] + 2) % 4 : 2; }
// đoạn i đứng đâu ở giờ u (có thể lẻ nhịp)
function theDung(i, gio) {
  const s = van.doan[i], n = s.p.length, u = (gio - s.t0) * s.d, cuoi = i === van.doan.length - 1, w = van.B.w, X = o => o % w + .5, Y = o => (o / w | 0) + .5, q = { a: 1, f: 0, di: false, j: 0 };
  const sauGuong = i > 0 && s.h[0] >= 0 && s.h[0] !== undefined, ke = van.doan[i + 1], vaoGuong = !cuoi && ke && ke.h[0] >= 0 && ke.h[0] !== undefined && i >= van.nSan - (van.nSan && muc.id === 'dao' ? 2 : 0) && ke.p[0] === s.p[n - 1];
  if (u < -1e-6) { if (!sauGuong && !(muc.id === 'dao' && i === 1)) return null; const k = 1 + u; if (k <= 0) return null; const g = sauGuong ? s.h[0] : 1; q.x = X(s.p[0]) + DX[g] * (1 - k) * .55; q.y = Y(s.p[0]) + DY[g] * (1 - k) * .55; q.a = muot((k - .35) / .65); q.h = (g + 2) % 4; q.di = true; q.f = k; return q; }
  if (u > n - 1 + 1e-6) {
    const k = u - (n - 1), a = s.p[n - 1]; if (cuoi && boLui && di && di.kieu === 'lui') { q.x = lerp(X(a), X(boLui.o), Math.min(1, k)); q.y = lerp(Y(a), Y(boLui.o), Math.min(1, k)); q.di = boLui.o !== a; q.f = k % 1; q.h = q.di ? (boLui.o - a === 1 ? 1 : boLui.o - a === -1 ? 3 : boLui.o > a ? 2 : 0) : matHuong(s, n - 1); return q; }
    if (k >= 1) return null; const g = s.ra !== undefined ? s.ra : vaoGuong ? ke.h[0] : muc.id === 'dao' && i < 2 ? (i ? 3 : 1) : -1; if (g < 0) { q.x = X(a); q.y = Y(a); q.a = 1 - muot(k * 1.6); q.h = matHuong(s, n - 1); return q; } q.x = X(a) + DX[g] * k * .55; q.y = Y(a) + DY[g] * k * .55; q.a = 1 - muot(k / .65); q.h = g; q.di = true; q.f = k; return q;
  }
  const j = Math.max(0, Math.min(n - 1, Math.floor(u + 1e-6))), f = kep(u - j, 0, 1), a = s.p[j], b = s.p[Math.min(n - 1, j + 1)]; q.x = lerp(X(a), X(b), f); q.y = lerp(Y(a), Y(b), f); q.di = a !== b && f > 1e-4; q.f = f; q.j = j; q.h = q.di ? matHuong(s, j + 1) : matHuong(s, j);
  // hai bản thân cùng đứng trước gương ở nhịp soi: người cũ sát gương, người mới lui ra
  if (vaoGuong) { const z = Math.max(0, 1 - Math.abs(u - (n - 1)) * 1.5), g = ke.h[0]; q.x += DX[g] * .25 * z - (DX[g] ? 0 : .22 * z); q.y += DY[g] * .25 * z; q.a *= 1 - .3 * z; } if (sauGuong) { const z = Math.max(0, 1 - u * 1.5), g = s.h[0]; q.x -= DX[g] * .12 * z - (DX[g] ? 0 : .16 * z); q.y -= DY[g] * .12 * z; }
  return q;
}

/* ---------- hạt sáng ---------- */
function phun(x, y, n, c, v) { if (GIAM) n = n >> 2; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, z = v * (.25 + Math.random() * .75); HAT.push({ x, y, vx: Math.cos(a) * z, vy: Math.sin(a) * z - v * .15, r: 3 + Math.random() * 7, s: .45 + Math.random() * .5, t: 0, c, g: 60 }); } }
function bay(x0, y0, x1, y1, n, c) { for (let i = 0; i < n; i++) HAT.push({ x0, y0, x1: x1 + (Math.random() - .5) * 10, y1, mx: (x0 + x1) / 2 + (Math.random() - .5) * 130, my: (y0 + y1) / 2 + (Math.random() - .5) * 90, r: 4 + Math.random() * 6, s: .5, t: -i * .018, c }); }
const HB = new Float32Array(900 * 8); let soHat = 0;
const cham1 = (x, y, r, c, a) => { if (soHat >= 900) return; const o = soHat++ * 8, z = phong[2]; HB[o] = ((x - phong[0]) * z + phong[0]) * dpr; HB[o + 1] = ((y - phong[1]) * z + phong[1]) * dpr; HB[o + 2] = r * 2 * dpr * z; HB[o + 3] = 0; HB[o + 4] = c[0]; HB[o + 5] = c[1]; HB[o + 6] = c[2]; HB[o + 7] = a; };
function capHat(dt) {
  for (let i = HAT.length - 1; i >= 0; i--) { const h = HAT[i]; h.t += dt; if (h.t > h.s) { HAT.splice(i, 1); continue; } if (h.t < 0) continue; const k = h.t / h.s; if (h.x1 !== undefined) { const e = muot(k), g = 1 - e; cham1(g * g * h.x0 + 2 * g * e * h.mx + e * e * h.x1, g * g * h.y0 + 2 * g * e * h.my + e * e * h.y1, h.r, h.c, Math.sin(Math.PI * Math.min(1, k * 1.1)) * .9); } else { h.vy += (h.g || 0) * dt; h.vx *= 1 - 2.2 * dt; h.vy *= 1 - 2.2 * dt; h.x += h.vx * dt; h.y += h.vy * dt; cham1(h.x, h.y, h.r, h.c, Math.sin(Math.PI * Math.pow(k, .5)) * .8); } }
  // bụi trong ánh trăng: trôi theo chiều thời gian
  if (!BUI.length) for (let i = 0; i < 34; i++) BUI.push({ x: Math.random(), y: Math.random(), r: 1.4 + Math.random() * 3, v: .4 + Math.random(), p: Math.random() * 9 });
  const c = chieu > 0 ? [.75, .58, .36] : [.32, .52, .85]; if (!sach) for (const b of BUI) { b.x += dt * chieu * .008 * b.v; b.y += dt * chieu * .010 * b.v * (b.p > 4 ? 1 : -.4); b.x -= Math.floor(b.x); b.y -= Math.floor(b.y); cham1(lerp(L.x0 + 14, L.x1 - 14, b.x), lerp(L.y0 + 90, L.y1 - 10, b.y), b.r, c, (.30 + .24 * Math.sin(bd * .8 + b.p)) * toi); }
}

/* ---------- dải nhịp ---------- */
let soDai = []; const no3 = new Lo(0, 260);
function dungDai() { const e = $('so'); e.innerHTML = ''; soDai = []; $('duong').innerHTML = ''; if (!van) return; for (let t = 0; t <= van.B.T; t++) { const i = document.createElement('i'); i.textContent = t; e.appendChild(i); soDai.push(i); } $('daiCham').setAttribute('aria-valuemax', van.B.T); }
let doiNen = null;
const NEN_DAU = hx('#4a3a86'), NEN_CUOI = hx('#a0644a'), M_XUOI = hx('#f29a2c'), M_NGUOC = hx('#3f8fe6'), M_XUOI2 = hx('#ffd06a'), M_NGUOC2 = hx('#8fd0ff');
function veDai(ui, dt) {
  const n = van.B.T + 1, D = L.dai, x0 = D.x0, rong = D.x1 - D.x0, gio = xem ? xem.x : tau; no3.d = xem ? 1 : 0; no3.buoc(dt); const no = kep(no3.x, 0, 1.2), h = lerp(D.h, L.doc ? 66 : kep(H * .15, 48, 66), no), y1 = D.y1 + Math.min(1, no) * (L.doc ? 40 : 13); const tr = []; let tong = 0;
  for (let t = 0; t < n; t++) { const k = 1 + (.55 + .5 * no) * Math.max(0, 1 - Math.abs(t - gio) / 1.3); tr.push(k); tong += k; } let x = x0; daiX = []; const lk = Math.max(2.6, 3.4 - n * .03);
  for (let t = 0; t < n; t++) {
    const w = rong * tr[t] / tong, g = Math.max(0, 1 - Math.abs(t - gio) / 1), hh = h + g * 7; daiX.push([x, x + w]); let xu = 0, ng = 0; for (const s of van.doan) { const p = Van.o(s, t); if (p >= 0) { if (s.d > 0) xu++; else ng++; } }
    const nen = pha3(NEN_DAU, NEN_CUOI, t / (n - 1)), c1 = xu ? (g > .5 ? M_XUOI2 : M_XUOI) : ng ? (g > .5 ? M_NGUOC2 : M_NGUOC) : nen, c2 = ng ? (g > .5 ? M_NGUOC2 : M_NGUOC) : xu ? (g > .5 ? M_XUOI2 : M_XUOI) : nen; const noN = no_.some(q => q.t === t), id = 200 + t;
    K.sang(id, .25, (xu || ng ? .34 : .13) + g * .62 + (noN ? .38 + .3 * Math.sin(bd * 5) + Math.max(0, 1 - (bd - nhay) * 1.4) * .9 : 0), noN ? [214, 16, 28, .86] : null);
    ui.push({ x: x + .6, y: y1 - hh, w: w - 1.2, h: hh, bo: 4, chi: lk, id, mau: c1, mau2: c2 }); const e = soDai[t]; if (e) { e.style.transform = `translate(${(x + w / 2).toFixed(1)}px,${(y1 - hh + (no > .5 ? 11 : hh / 2)).toFixed(1)}px) translate(-50%,-50%) scale(${(1 + g * .34).toFixed(2)})`; e.className = noN ? 'v' : g > .5 ? 'h' : xu || ng ? 'q' : ''; } x += w;
  }
  $('daiCham').setAttribute('aria-valuenow', Math.round(gio)); const sv = $('duong'); if (no > .03) { // đường đi của từng bản thân trong thời gian
    let s = ''; const m = van.doan.length, yT = y1 - h + 20, yB = y1 - 8, y = i => m < 2 ? (yT + yB) / 2 : lerp(yT, yB, i / (m - 1)), X = t => { const i = kep(Math.floor(t), 0, n - 1), f = t - i, a = (daiX[i][0] + daiX[i][1]) / 2, b = i + 1 < n ? (daiX[i + 1][0] + daiX[i + 1][1]) / 2 : a; return lerp(a, b, f); };
    van.doan.forEach((d, i) => { const a = X(d.t0), e = d.t0 + d.d * (d.p.length - 1), b = X(e), c = d.d > 0 ? '#fff2c0' : '#dff3ff'; s += `<path d="M${a} ${y(i)}H${b}" stroke="#1a1626" stroke-width="6.500"/><path d="M${a} ${y(i)}H${b}" stroke="${c}" stroke-width="2.600"/>`; if (i < m - 1 && i >= van.nSan - (muc.id === 'dao' ? 2 : 0)) { const z = van.doan[i + 1], k = X(z.t0); if (z.t0 === e) s += `<path d="M${k} ${y(i)}V${y(i + 1)}" stroke="#1a1626" stroke-width="6.500"/><path d="M${k} ${y(i)}V${y(i + 1)}" stroke="#f2f8ff" stroke-width="2.600" stroke-dasharray="2 3"/>`; }
      const u = (gio - d.t0) * d.d; if (u > -.2 && u < d.p.length - .8) s += `<circle cx="${X(kep(gio, Math.min(d.t0, e), Math.max(d.t0, e)))}" cy="${y(i)}" r="5" fill="${d.d > 0 ? '#ff9d2a' : '#3f9bff'}" stroke="#1a1626" stroke-width="2"/>`; });
    sv.innerHTML = s; sv.style.opacity = kep(no * 1.6 - .5, 0, 1); } else if (sv.innerHTML) sv.innerHTML = '';
}

/* ---------- nút và dải chữ: lò xo ---------- */
function capGiaoDien(ui, dt) {
  const ds = DOCK.map(t => NUT[t]), doc = L.dock.doc, cao = 52; let tong = 0;
  const kho = n => { n.w.d = beRong(n); n.h.d = n.co === 'dai' ? cao : CO[n.co]; n.mo.d = n.co === 'dai' ? 1 : 0; n.w.buoc(dt); n.h.buoc(dt); n.mo.buoc(dt); };
  ds.forEach(n => { kho(n); }); const hoDoc = doc ? kep((L.dock.y + cao / 2 + 6 - (LOI.hien ? LOI.y.d + LOI.h.d / 2 + 5 : 0) - ds.reduce((a, n) => a + n.h.x, 0)) / Math.max(1, ds.filter(n => n.h.x > 6).length), 3, 11) : 11, khe = n => hoDoc * kep((doc ? n.h.x : n.w.x) / 16, 0, 1); ds.forEach(n => { tong += (doc ? n.h.x : n.w.x) + khe(n); });
  if (coCho()) { const r = n => Math.max(48, n.w.x), L0 = NUT.nLui, C = NUT.nCho, G = NUT.nChinh, S0 = NUT.nSoi;
    if (doc) { const day = L.dock.y + cao / 2 + 6, hs = kep((day - an.t - 140) / 4, 50, 62); [L0, C, G, S0].forEach((n, i) => { n.x.x = L.dock.x; n.y.x = day - hs * (i + .5); }); }
    else { const trai = L.dock.x - L.dock.rong / 2, phai = L.dock.x + L.dock.rong / 2; L0.x.x = trai + r(L0) / 2; C.x.x = trai + r(L0) + 11 + r(C) / 2; S0.x.x = phai - r(S0) / 2; G.x.x = Math.max(trai + r(L0) + r(C) + 22 + G.w.x / 2, Math.min(L.dock.x, phai - r(S0) - 11 - G.w.x / 2)); for (const n of [L0, C, G, S0]) n.y.x = L.dock.y; }
  } else if (doc) { let y = L.dock.y + cao / 2 + 6; for (const n of ds.slice().reverse()) { y -= n.h.x + khe(n); n.x.x = L.dock.x; n.y.x = y + n.h.x / 2; } } else { let x = L.dock.x - (tong - 11) / 2; for (const n of ds) { n.x.x = x + n.w.x / 2; n.y.x = L.dock.y; x += n.w.x + khe(n); } }
  let k = 0; const soT = Math.max(1, TREN.filter(t => NUT[t].co !== 'an').length - 1), cach = L.tren.doc ? Math.min(56, (H - an.b - 27 - L.tren.y) / soT) : Math.min(58, (L.tren.x - L.trai.x - 53) / soT); for (const t of TREN) { const n = NUT[t]; kho(n); const b = t === 'nThem' ? 0 : n.co === 'an' ? k : ++k; n.x.d = L.tren.x - (L.tren.doc ? 0 : b * cach); n.y.d = L.tren.y + (L.tren.doc ? b * cach : 0); n.x.buoc(dt); n.y.buoc(dt); }
  for (const t of ['nTrai', 'nVe']) { const n = NUT[t]; kho(n); n.x.x = L.trai.x; n.y.x = L.trai.y; }
  for (const t in NUT) {
    const n = NUT[t], w = Math.max(0, n.w.x), h = Math.max(0, n.h.x), q = KIEU[n.kieu]; if (w < 3) { if (n.hien !== false) { n.hien = false; n.el.style.visibility = 'hidden'; } continue; } if (n.hien !== true) { n.hien = true; n.el.style.visibility = 'visible'; }
    const vw = Math.max(48, w), vh = Math.max(48, h), x = n.x.x, y = n.y.x, bam = n.el.classList.contains('bam') ? .94 : 1; n.el.style.transform = `translate(${(x - vw / 2).toFixed(1)}px,${(y - vh / 2).toFixed(1)}px)`; n.el.style.width = vw.toFixed(1) + 'px'; n.el.style.height = vh.toFixed(1) + 'px'; const nho = kep((w - 20) / 26, 0, 1); n.el.style.setProperty('--ro', nho.toFixed(2)); n.b.style.opacity = kep(n.mo.x * 1.5 - .5, 0, 1).toFixed(2); n.b.style.maxWidth = Math.max(0, w - 46) + 'px';
    const mach = t === 'nChinh' && man !== 'hoa' ? .10 * Math.sin(bd * 3.2) : t === 'nSoi' && soiCho ? .3 * Math.sin(bd * 9) : 0; K.sang(n.id, .16, (q[2] + mach) * (n.co === 'cham' ? .75 : 1) * .5); if (!n.m1 || n.kieu !== n.k0) { n.k0 = n.kieu; n.t1 = hx(q[0]); n.t2 = hx(q[1]); if (!n.m1) { n.m1 = n.t1; n.m2 = n.t2; } } n.m1 = pha3(n.m1, n.t1, Math.min(1, dt * 12)); n.m2 = pha3(n.m2, n.t2, Math.min(1, dt * 12));
    ui.push({ x: x - w * bam / 2, y: y - h * bam / 2, w: w * bam, h: h * bam, bo: 99, chi: w < 24 ? 3 : 4.6, id: n.id, mau: n.m1, mau2: n.m2, vach: n.mo.x > .7 && n.hinh ? 46 * bam : 0 });
  }
  if (loiT && bd > loiT && !sach) { loiT = 0; noi(''); nhacNho(); } LOI.mo.d = LOI.hien ? 1 : 0; if (!LOI.hien) { LOI.w.d = 46; LOI.h.d = 12; } for (const e of ['w', 'h', 'x', 'y', 'mo']) LOI[e].buoc(dt); const e = $('loi'), mo = LOI.mo.x; e.style.opacity = kep(mo * 2.2 - 1.2, 0, 1).toFixed(2);
  e.style.transform = `translate(${(LOI.x.x - LOI.w.d / 2).toFixed(1)}px,${(LOI.y.x - LOI.h.d / 2).toFixed(1)}px)`; if (mo > .04) { const w = LOI.w.x, h = Math.max(8, LOI.h.x); K.sang(230, .10, .46); ui.push({ x: LOI.x.x - w / 2, y: LOI.y.x - h / 2, w, h, bo: sach ? 22 : 16, chi: 5, id: 230, mau: hx('#f4e6c4'), mau2: hx('#e8d3a6'), a: kep(mo * 2, 0, 1) }); }
}

/* ---------- cửa sổ hoa hồng ---------- */
const MAUHOA = [['#e8862a', '#f3b13a', '#c8452f'], ['#2f6fd0', '#54a2ea', '#2a4fae'], ['#1fa87c', '#69d2a0', '#147a6a'], ['#8a4fd0', '#c08af0', '#5f35aa'], ['#d23f58', '#f08070', '#a02a48'], ['#f0c455', '#f6e19a', '#e79a86']].map(a => a.map(hx));
const mauHoa = new Float32Array(196), vienHoa = new Float32Array([...hx('#c9302c'), ...hx('#e8a02a'), ...hx('#274a9c')]), gocHoa = new Float32Array(7);
for (let i = 0; i < 48; i++) mauHoa.set(MAUHOA[i >> 3][(i * 5 + (i & 7 > 4 ? 1 : 0)) % 3], i * 4); mauHoa.set([.30, .45, .95, 0], 192);
const PHATRANG = () => { const d = (Date.now() / 864e5 - 10962.76) / 29.530588; return d - Math.floor(d); };
let nhanH = null;
function veHoaKhung(S, dt) {
  let g = 0; for (let i = 0; i < 6; i++) { hoa.rong[i].buoc(dt); } const tg = hoa.rong.reduce((a, r) => a + r.x, 0); for (let i = 0; i < 6; i++) { gocHoa[i] = g; g += hoa.rong[i].x / tg * TAU; } gocHoa[6] = TAU; hoa.quay.buoc(dt); hoa.tam.buoc(dt); const q = hoa.quay.x, tam = kep(hoa.tam.x, .1, .7), R = L.R, x = L.hx, y = L.hy, goi = keTiep(luu.muc >= 0 ? (luu.muc + SO - 1) % SO : 0);
  for (let i = 0; i < SO; i++) { const x0 = xongT(i), mo = moT(i); let s = x0 ? 1.12 + .10 * Math.sin(bd * 1.1 + i * 1.7) : mo ? .40 + (i === goi ? .20 + .20 * Math.sin(bd * 2.6) : 0) : .10, tu = x0 ? .09 : mo ? .015 : 0; if (hoa.moi && hoa.moi.k === i) { const k = bd - hoa.moi.t; if (k < 0) { s = .4; tu = 0; } else if (k < 2) { s += 2.6 * Math.exp(-k * 2.4); tu += .7 * Math.exp(-k * 2.4); if (!hoa.moi.keu) { hoa.moi.keu = 1; Am.sang(); const c = tamMang(i); phun(c[0], c[1], 34, [1.5, 1.1, .5], 150); } } } K.sang(60 + i, s, tu); mauHoa[i * 4 + 3] = x0 && luu.tang[i].v ? 1 : 0; }
  K.sang(108, .5, .42 + (hoa.canh < 0 ? .12 * Math.sin(bd * 2) : 0)); K.sang(8, .5); K.sang(9, .8, .06);
  S.hoa = { x, y, R, goc: gocHoa, quay: q, tam, mau: mauHoa, vien: vienHoa, chon: hoa.canh < 0 ? -1 : hoa.chon, pha: PHATRANG() };
  // nhãn: số tầng ở cánh đang nở, số la mã ở cánh đang khép
  if (!nhanH) { const e = $('nhanHoa'); nhanH = []; for (let i = 0; i < 8; i++) { const b = document.createElement('b'); b.textContent = i + 1; e.appendChild(b); nhanH.push(b); } for (let i = 0; i < 6; i++) { const b = document.createElement('i'); b.textContent = LAMA[i]; e.appendChild(b); nhanH.push(b); } }
  const c0 = hoa.canh < 0 ? 0 : hoa.canh, ro = hoa.canh < 0 ? 0 : muot((hoa.rong[c0].x / TAU - .3) / .16); for (let i = 0; i < 8; i++) { const c = tamMang(c0 * 8 + i), b = nhanH[i], j = c0 * 8 + i; b.style.transform = `translate(${c[0].toFixed(1)}px,${c[1].toFixed(1)}px) translate(-50%,-50%)`; b.style.opacity = (ro * (moT(j) ? 1 : .55)).toFixed(2); b.className = (xongT(j) ? luu.tang[j].v ? 'x v' : 'x' : moT(j) ? 'm' : 'k') + (j === hoa.chon ? ' c' : ''); }
  for (let i = 0; i < 6; i++) { const b = nhanH[8 + i], a = q + (gocHoa[i] + gocHoa[i + 1]) / 2, r = R * lerp(tam, .93, .52); b.style.transform = `translate(${(x + Math.cos(a) * r).toFixed(1)}px,${(y + Math.sin(a) * r).toFixed(1)}px) translate(-50%,-50%)`; b.style.opacity = (kep(1 - (hoa.rong[i].x / TAU - .17) / .12, 0, 1) * (moCanh(i) ? 1 : .5)).toFixed(2); }
  // những căn phòng đã qua tự diễn lại lời giải của người chơi
  for (let i = 0; i < SO; i++) { if (!xongT(i)) continue; let v = vetHoa[i]; if (v === undefined) { try { const m = layMuc(i); v = Van.tua(m, luu.tang[i].s) || null; } catch (e) { v = null; } if (v) { const B = v.B; let a = 99, b = 99, c = 0, d = 0; B.o.forEach((k, j) => { if (NGC.dac(k)) return; const X = j % B.w, Y = j / B.w | 0; a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y); }); v.hop = [a, b, Math.max(1, c - a), Math.max(1, d - b)]; } vetHoa[i] = v; } if (!v) continue;
    const to = (i >> 3) === hoa.canh, gio = (bd * 2.1 + i * 3.7) % (v.B.T + 3) - 1; for (const s of v.doan) { const u = (gio - s.t0) * s.d; if (u < 0 || u > s.p.length - 1) continue; const j = Math.floor(u), f = u - j, a = s.p[j], b = s.p[Math.min(s.p.length - 1, j + 1)], w = v.B.w, X = (lerp(a % w, b % w, f) - v.hop[0]) / v.hop[2], Y = (lerp(a / w | 0, b / w | 0, f) - v.hop[1]) / v.hop[3], z = hoaTinh.trong(i, gocHoa, tam, X, Y); cham1(x + Math.cos(z[0] + q) * z[1] * R, y + Math.sin(z[0] + q) * z[1] * R, to ? 7 : 4, s.d > 0 ? [1.5, 1.2, .7] : [.7, 1.1, 1.6], to ? .85 : .5); } }
}
const tamMang = k => { const c = hoaTinh.tam(k, gocHoa, kep(hoa.tam.x, .1, .7)); return [L.hx + Math.cos(c[0] + hoa.quay.x) * c[1] * L.R, L.hy + Math.sin(c[0] + hoa.quay.x) * c[1] * L.R]; };

/* ---------- căn phòng: cửa, nút, người ---------- */
const dan = (S, ten, x, y, w, h, id, o) => { const e = N.o[ten]; if (!e) return; S.o.push(Object.assign({ x, y, w, h, u: o && o.lat ? [e.u[2], e.u[1], e.u[0], e.u[3]] : e.u, id }, o)); };
function veBan(S, gio) {
  const B = van.B, s = L.s, t0 = Math.floor(gio + 1e-6), f = gio - t0, choi = man === 'choi' || man === 'dao', o = van.o; const moCua = (c, t) => t < 0 || t > B.T ? (NGC.laSap(c) ? 1 : 0) : NGC.laSap(c) ? (van.duNut(c, t) ? 0 : 1) : van.duNut(c, t) ? 1 : 0, coNguoi = (i, t) => van.nguoi(t).includes(i);
  const di4 = [0, 1, 2, 3].map(k => choi && !di && !xem ? van.xet(k) : null), gan = new Set(di4.filter(r => r && r.loai !== 'khong').map(r => r.q)), hetNo = !no_.length, sang = thapSang ? 1 + .35 * muot((bd - thapSang) * 1.4) : 1;
  for (let i = 0; i < B.o.length; i++) { const c = B.o[i]; if (c === '#') continue; let nen = .62, vat = .95, tu = 0, tv = 0, mau = null;
    if (gan.has(i) && !NGC.dac(c)) nen = .82; if (c === 'M') { vat = 1; const k = gan.has(i); nen = k ? 1.35 + .35 * Math.sin(bd * 4) : .8; tv = k ? .12 : .02; } if (c === '>' || c === '<') { const ok = hetNo && choi && van.d === (c === '>' ? 1 : -1) && i === B.ra; vat = ok ? 1.5 + .35 * Math.sin(bd * 3.4) : .7; tv = ok ? .22 : .02; nen = ok ? .9 : .5; }
    if (NGC.laNut(c) || NGC.laNutSap(c)) { const n = lerp(coNguoi(i, t0) ? 1 : 0, coNguoi(i, t0 + 1) ? 1 : 0, f), C = c.toUpperCase(), noN = no_.some(q => q.c === C && !van.nguoi(q.t).includes(i)), ngay = noN && no_.some(q => q.c === C && q.t === Math.round(gio)); vat = .85 + n * 1.0; tv = .03 + n * .30 + (ngay ? .30 + .25 * Math.sin(bd * 9) : noN ? .10 + .07 * Math.sin(bd * 4) : 0); }
    K.sang(NGC.soO(B, i), nen * sang, tu, mau); K.sang(NGC.soVat(B, i), vat * sang, tv); }
  let id = 232; for (const c in B.cua) for (const i of B.cua[c]) { const a = moCua(c, t0), b = f > .001 ? moCua(c, t0 + 1) : a, k = lerp(a, b, muot(f)), x = L.bx + (i % B.w) * s, y = L.by + (i / B.w | 0) * s; K.sang(id, .95 * sang, .03); dan(S, 'c' + c + Math.round(k * 8), x, y, s, s, id); id = Math.min(239, id + 1);
    if (!NGC.laSap(c)) { const nn = t => t >= 0 && t <= B.T && coNguoi(i, t) && !van.duNut(c, t) ? 1 : 0, z = lerp(nn(t0), f > .001 ? nn(t0 + 1) : nn(t0), f); if (z > .02) dan(S, 'ran', x, y, s, s, 249, { a: z * (.85 + .15 * Math.sin(bd * 6)) }); } }
  K.sang(249, .5, .42); const ds = []; van.doan.forEach((d, i) => { const q = theDung(i, gio); if (!q || q.a < .01) return; q.i = i; q.d = d.d; ds.push(q); });
  const cuoi = van.doan.length - 1; if (lat) { const k = (bd - lat.t) / .44; if (k >= 1) lat = null; else for (const q of ds) { const g = lat.g; if (q.i === cuoi) { const z = kep((k - .38) / .62, 0, 1), e = 1 - raNhanh(z); q.x += DX[g] * .62 * e; q.y += DY[g] * .62 * e; q.a = kep(z * 1.6, 0, 1); q.h = (g + 2) % 4; q.di = z < 1; q.f = z; } else if (q.i === cuoi - 1) { const z = kep(k / .42, 0, 1); q.a = k < .42 ? 1 - z * .9 : lerp(.1, .7, kep((k - .5) / .5, 0, 1)); if (k < .42) { q.x += DX[g] * .3 * z; q.y += DY[g] * .3 * z; q.h = g; } } } }
  if (can) { const k = (bd - can.t) / .17; if (k >= 1) can = null; else for (const q of ds) if (q.i === cuoi && can.k < 4) { const e = Math.sin(Math.PI * k) * .13; q.x += DX[can.k] * e; q.y += DY[can.k] * e; q.h = can.k; } }
  const sau = q => q.y + (q.i === cuoi ? .7 : 0); ds.sort((a, b) => sau(a) - sau(b) || a.i - b.i); S.den = []; // bản thân đang điều khiển đè lên người cùng ô
  for (const q of ds) {
    const minh = q.i === cuoi && (choi || man === 'xong' && !giaiXong), px = L.bx + q.x * s, py = L.by + (q.y + .42) * s, nhc = q.di ? Math.sin(Math.PI * q.f) * .085 * s : 0, tho_ = q.di ? 1 : 1 + .012 * Math.sin(bd * 2.3 + q.i * 1.9), z = 1.0, sw = 1.16 * s * z, sh = 1.32 * s * z * tho_, ch = !q.di && q.h !== 0 && ((bd * .31 + q.i * .37) % 1 > .965 || di && di.kieu === 'cho' && q.i === cuoi);
    const ten = 'n' + q.d + (q.h === 0 ? 'l' : q.h === 2 ? 't' : 'b') + (ch ? 'c' : q.di ? 'd' + (Math.floor(((q.j % 2) * .5 + q.f * .5) * 6) % 6) : 'y' + Math.floor(bd * 2.6 + q.i * 1.3) % 4), id = 240 + Math.min(7, q.i); let sg = minh ? 1.12 : phim || giaiXong ? .98 : .66, tu = minh ? .06 : .03; if (xanh && xanh.i === q.i) { const k = (bd - xanh.t) / .7; if (k > 1) xanh = null; else { sg += Math.sin(k * Math.PI * 3) ** 2 * .9; tu += .2; } } K.sang(id, sg * sang, tu);
    if (minh) { K.sang(248, .95, .16); const r = .94 * s; dan(S, 'q' + q.d, px - r / 2, py - .80 * s - nhc - r / 2, r, r, 248, { xoay: bd * .16 * q.d, tam: .5, a: q.a }); }
    dan(S, ten, px - .58 * s * z, py - 1.25 * s * z * tho_ - nhc, sw, sh, id, { a: q.a, lat: q.h === 3, xoay: q.di ? (q.h === 1 ? 1 : q.h === 3 ? -1 : 0) * .055 * Math.sin(Math.PI * q.f) : 0 });
    if (S.den.length < 7) S.den.push([[px + (q.h === 1 ? .27 : q.h === 3 ? -.27 : .1) * s, py - .3 * s - nhc, s * 1.2, (minh ? .60 : .32) * q.a * (1 + .05 * Math.sin(bd * 11 + q.i * 4) * Math.sin(bd * 7.3))], q.d > 0 ? [1.5, .86, .34, 0] : [.35, .85, 1.6, 0]]);
  }
  // chỗ đứng nhịp tới của các bản thân khác: chấm sáng nhỏ để khỏi đụng
  if (choi && !di && !xem && !sach) for (let i = 0; i < cuoi; i++) { const u = van.t + van.d, p = Van.o(van.doan[i], u); if (p >= 0 && p !== Van.o(van.doan[i], van.t)) { const c = tamO(p); cham1(c[0], c[1] + s * .1, s * .13, van.doan[i].d > 0 ? [1.4, .8, .3] : [.35, .8, 1.5], .55 + .25 * Math.sin(bd * 4)); } }
  if (goiY && choi) { const k = goiY.k, c = tamO(o), z = .62 + .05 * Math.sin(bd * 5), w = s * z, x = c[0] + (k < 4 ? DX[k] * s * .82 : 0), y = c[1] + (k < 4 ? DY[k] * s * .82 : -s * .86); K.sang(250, .5, .5); dan(S, k < 4 ? 'mui' : 'cho', x - w / 2, y - w / 2, w, w, 250, { xoay: k < 4 ? k * Math.PI / 2 : 0, tam: .5 }); }
  const ra = B.ra; if (ra >= 0 && hetNo && choi && van.d === B.mau && S.den.length < 8) { const c = tamO(ra); S.den.push([[c[0], c[1], s * 1.3, .42 + .12 * Math.sin(bd * 3.4)], B.mau > 0 ? [1.6, 1, .4, 0] : [.4, .9, 1.6, 0]]); }
  // thẻ nợ cạnh nút
  const coAi = (ox, oy) => ds.some(q => q.a > .2 && Math.abs(q.x - ox - .5) < .55 && Math.abs(q.y - oy - .5) < .55);
  for (const e of THE.values()) { const c = tamO(e.o), ox = e.o % B.w, oy = e.o / B.w | 0, vuong = coAi(ox, oy) || coAi(ox, oy - 1) || e.o - B.w === B.ra; // có người hay cửa ra thì thẻ xuống góc dưới
    const x = c[0] + (e.i - (e.n - 1) / 2) * 21 + (vuong ? s * .3 : 0), y = c[1] + s * (vuong ? .36 : -.56); e.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; e.el.classList.toggle('ngay', Math.round(gio) === e.t); }
}

/* ---------- một khung hình ---------- */
let doKhung = [], lanCuoi = 0, thuNet = null;
function khung(now) {
  requestAnimationFrame(khung); if (document.hidden || !K) { truoc = now; return; } const dt0 = (now - truoc) / 1000; if (dt0 < .001) return;
  // đứng yên thì vẽ thưa lại cho đỡ tốn pin
  const dong = di || lat || song || chuyen || phim || xem || HAT.length || can || bd - cham_ < 1.2; if (!dong && dt0 < 1 / 31) return; truoc = now; const dt = Math.min(.05, dt0); bd += dt; if (dong && dt0 < .2) doMay(dt0 * 1000);
  if (chuyen) { const c = chuyen; c.t += dt; const A = GIAM ? .12 : .26, D = GIAM ? .16 : .5; if (c.t < A) { const k = c.t / A; toi = 1 - k * k; phong = [c.tam[0], c.tam[1], GIAM ? 1 : 1 + .5 * k * k]; } else { if (!c.xong) { c.xong = true; toi = 0; c.t = A; truoc = 0; c.lam(); truoc = performance.now(); } else { const k = kep((c.t - A) / D, 0, 1); toi = muot(k * 1.15); phong = [W / 2, H * .45, GIAM ? 1 : lerp(.93, 1, raNhanh(k))]; if (k >= 1) { chuyen = null; toi = 1; phong = [0, 0, 1]; } } } }
  if (!L) return;
  if (di) { const k = (bd - di.t) / (hang.length ? di.dai * .62 : di.dai), e = di.kieu === 'di' && hang.length ? kep(k, 0, 1) : muot(k); tau = lerp(di.tu, di.den, e); if (k >= 1) { const d = di; di = null; tau = d.den; boLui = null; if (d.kieu === 'ra') { thang(); } else if (hang.length) lamNgay(hang.shift()); } } else if (hang.length && !(lat && bd - lat.t < .34)) lamNgay(hang.shift());
  if (man === 'xong' && !xem && !chuyen) { const n = vongXong(); tau = kep((bd - thapSang) * 2.6 % (n + 3.4) - .7, 0, n + .97); }
  if (phim) { if (bd > phim.t) { const u = (bd - phim.t) * phim.toc - .6; tau = kep(u, 0, phim.het + .95); const n = Math.floor(u); if (n > phim.nhip && n <= phim.het && n >= 0) { phim.nhip = n; let j = 0; van.doan.forEach((s, i) => { if (Van.o(s, n) >= 0) Am.not(i, n, s.d, .75, j++ * .012); }); Am.nen(n); } if (u > phim.het + 1.5) hetPhim(); } }
  let ch = chieu, sg = [0, 0, 0, 0]; if (song) { const k = (bd - song.t) / (song.nhanh ? .45 : GIAM ? .3 : .85); if (k < 0) ch = song.cu; else if (k >= 1) { chieu = -song.cu; ch = chieu; song = null; } else { ch = song.cu; const m = Math.hypot(W, H) * 1.05; sg = [song.x, song.y, m * k * k * .4 + m * k * .6, GIAM ? .0001 : 1.15 * (1 - k * .55)]; } }
  if (xem) { xem.x += (xem.d - xem.x) * Math.min(1, dt * 16); if (xem.tha && Math.abs(xem.x - van.t) < .03) { xem = null; capNut(); } }
  const gio = xem ? xem.x : tau, C = NGC.CANH[man === 'hoa' ? (hoa.canh < 0 ? 1 : hoa.canh) : muc.canh], S = { t: bd, ui: [], o: [], den: [], chieu: ch, xa: C.xa, xb: C.xb, ya: C.ya, yb: C.yb, song: sg, cuaSo: [L.x0, L.y0, L.x1, L.y1], phong, toi, ngay: 0 }; soHat = 0;
  let nenK = 1; if (doiNen) { const k = (bd - doiNen.t) / .2; if (k >= 1 && !doiNen.xong) { doiNen.xong = true; veLai(null); truoc = performance.now(); } nenK = k < 1 ? 1 - k : Math.min(1, (k - 1) / 1.6); if (k >= 2.6 || man !== 'hoa') { doiNen = null; nenK = 1; } }
  for (let i = 0; i < 24; i++) K.sang(10 + i, nenK * (.52 + .30 * ((i * 7) % 5) / 5 + .05 * Math.sin(bd * .7 + i)) * (man === 'hoa' ? .72 : 1) * (thapSang ? 1 + .55 * muot((bd - thapSang) * 1.2) : 1)); const vg = giaiXong && muc && muc.kq && muc.kq.v && thapSang ? muot((bd - thapSang) * 1.5) : 0; for (let i = 0; i < 6; i++) K.sang(2 + i, (.25 + .75 * nenK) * .85 + vg * .5, vg * .16, vg ? [255, 196, 70, vg * .72] : null); K.sang(1, 1);
  if (man === 'hoa') { S.troi = bd * .012; S.trang = [L.hx, L.hy, L.R * .5, .30]; S.trangMau = [1.1, 1, .85]; veHoaKhung(S, dt); }
  else { const T1 = van.B.T, u = kep(gio / T1, 0, 1), rong = L.x1 - L.x0, rt = kep(rong * .058, 16, 24); S.troi = gio * .16 + bd * .004; S.trang = [lerp(L.x0 + rong * .17, L.x1 - rong * .17, u), lerp(L.vai + 4, L.y0 + rt + 28, Math.sin(Math.PI * lerp(.1, .9, u))), rt, 1.05]; S.trangMau = ch > 0 ? [1.35, 1.1, .74] : [.80, 1.06, 1.42]; veBan(S, gio); veDai(S.ui, dt); }
  capGiaoDien(S.ui, dt); const an_ = sach ? 1 - kep(LOI.mo.x * 1.6, 0, 1) : 1; if (an_ < 1) { for (const e of S.o) e.a = (e.a === undefined ? 1 : e.a) * an_; S.den = []; } $('the').style.opacity = an_; capHat(dt); const z = phong[2]; if (z !== 1) for (const e of S.o) { e.x = (e.x - phong[0]) * z + phong[0]; e.y = (e.y - phong[1]) * z + phong[1]; e.w *= z; e.h *= z; } if (S.hoa && z !== 1) { S.hoa.x = (S.hoa.x - phong[0]) * z + phong[0]; S.hoa.y = (S.hoa.y - phong[1]) * z + phong[1]; S.hoa.R *= z; }
  $('lop').style.opacity = kep(toi * 1.3 - .3, 0, 1).toFixed(2); S.hat = HB; S.soHat = soHat; K.ve(S); const m = [bd - cham_ > 6.5, bd - cham_ > 32, themMo].join(); if (m !== trangThai && !chuyen) capNut();
}
// máy yếu thì hạ độ nét dần; đo bằng trung vị của 40 khung. Hạ mà không nhanh hơn thật (máy tiết kiệm pin khoá 30 khung/giây) thì trả lại và thôi hạ
function doMay(ms) { doKhung.push(ms); if (doKhung.length < 40) return; const a = doKhung.sort((x, y) => x - y)[20]; doKhung = []; if (thuNet) { const c = thuNet; thuNet = null; if (a > c.a * .85) { dpr = c.dpr; NGC.giuNet = true; veLai(van ? van.B : null); } return; } if (a > 27 && dpr > 1 && bd - lanCuoi > 3 && !NGC.giuNet && !chuyen) { lanCuoi = bd; thuNet = { a, dpr }; dpr = Math.max(1, dpr - (dpr > 1.5 ? .5 : .25)); veLai(van ? van.B : null); } }

/* ---------- chạm, vuốt, phím ---------- */
let vuot = null; const cv = $('cv');
cv.addEventListener('pointerdown', e => { if (e.button > 0) return; Am.mo(); cham_ = bd; vuot = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), di: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (themMo) { themMo = false; } if (soiMo) { soiMo = false; } capNut(); });
cv.addEventListener('pointermove', e => { if (!vuot || vuot.id !== e.pointerId || man !== 'choi' && man !== 'dao') return; const x = e.clientX - vuot.x, y = e.clientY - vuot.y, m = Math.max(Math.abs(x), Math.abs(y)); if (m < (vuot.di ? Math.max(40, L.s * .82) : 24) || Math.min(Math.abs(x), Math.abs(y)) > m * .72) return; if (vuot.di && performance.now() - vuot.luc < 280) return; vuot.di = true; vuot.x = e.clientX; vuot.y = e.clientY; vuot.luc = performance.now(); lam(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0); });
cv.addEventListener('pointerup', e => {
  if (!vuot || vuot.id !== e.pointerId) return; const v = vuot; vuot = null; if (v.di || Math.hypot(e.clientX - v.x0, e.clientY - v.y0) > 14 || chuyen) return; const x = e.clientX, y = e.clientY;
  if (sach) { dongSach(); return; } if (man === 'phim') { if (bd > phim.t + .2) hetPhimSom(); return; }
  if (man === 'hoa') { const c = hoaTinh.cham((x - L.hx) / L.R, (y - L.hy) / L.R, gocHoa, hoa.quay.x, kep(hoa.tam.x, .1, .7)); if (c.m < 0) return; if (c.m === 48) { if (hoa.canh < 0 && moDem()) vaoPhong('dem', [L.hx, L.hy]); else chonHoa(-1, 48); return; } if (c.canh !== hoa.canh) { let k = c.canh * 8; for (let i = 0; i < 8; i++) if (!xongT(k + i)) { k += i; break; } chonHoa(c.canh, k); return; } if (c.m === hoa.chon && moT(c.m)) { vaoPhong(c.m, tamMang(c.m)); return; } chonHoa(c.canh, c.m); return; }
  if (man !== 'choi' && man !== 'dao') return; const p = tamO(van.o), dx = x - p[0], dy = y - p[1]; if (y > L.y1 || y < L.dinh - 30) return; if (Math.max(Math.abs(dx), Math.abs(dy)) < L.s * .5) { lam(CHO); return; } const a = Math.abs(dx), b = Math.abs(dy); if (Math.min(a, b) > Math.max(a, b) * .8) return; lam(a > b ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
});
cv.addEventListener('pointercancel', () => { vuot = null; });
function hetPhimSom() { const t = phim.het; tau = t + .95; if (song && song.t > bd) { song = null; chieu = 1; } hetPhim(); }
// dải nhịp: chạm và kéo để xem lại từng nhịp
const dc = $('daiCham'), datXem = x => { let t = 0, m = 1e9; daiX.forEach((a, i) => { const d = Math.abs(x - (a[0] + a[1]) / 2); if (d < m) { m = d; t = i; } }); xem.d = t; };
dc.addEventListener('pointerdown', e => { if (!van || chuyen || man === 'phim' || di && di.kieu === 'ra') return; Am.mo(); cham_ = bd; if (di) { tau = di.den; di = null; hang.length = 0; } xem = { x: xem ? xem.x : tau, d: van.t }; datXem(e.clientX); capNut(); try { dc.setPointerCapture(e.pointerId); } catch (x) {} Am.cham(); });
dc.addEventListener('pointermove', e => { if (!xem || xem.tha) return; const c = xem.d; datXem(e.clientX); cham_ = bd; if (c !== xem.d) { let j = 0; van.doan.forEach((s, i) => { if (Van.o(s, xem.d) >= 0) Am.not(i, xem.d, s.d, .45, j++ * .01); }); } });
const thaXem = () => { if (xem && van) { if (man === 'xong') { xem = null; } else { xem.tha = true; xem.d = van.t; } } }; dc.addEventListener('pointerup', thaXem); dc.addEventListener('pointercancel', thaXem); dc.addEventListener('blur', thaXem);
dc.addEventListener('keydown', e => { const b = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -99, End: 99 }[e.code]; if (!b) return; e.preventDefault(); e.stopPropagation(); if (!van || chuyen || man === 'phim' || di) return; cham_ = bd; Am.mo(); xem = { x: xem ? xem.x : tau, d: kep((xem && !xem.tha ? xem.d : van.t) + b, 0, van.B.T) }; capNut(); });
let cauXong = '';
function moSach() { sach = true; themMo = false; noi(NGC.LUAT(DAU)); capNut(); } function dongSach() { sach = false; Am.cham(); noi(''); if (man === 'hoa') thongTin(); else if (man === 'xong') noi(cauXong); else nhacNho(); capNut(); }
function chinh() {
  if (sach) { dongSach(); return; } if (man === 'hoa') { if (hoa.canh < 0 && moDem()) vaoPhong('dem', [L.hx, L.hy]); else if (hoa.canh >= 0 && moT(hoa.chon)) vaoPhong(hoa.chon, tamMang(hoa.chon)); else { const k = tangNay(); if (k >= 0) chonHoa(k >> 3, k); } return; }
  if (man === 'xong') { if (muc.id === 'dao') { vaoPhong(0); return; } const k = typeof muc.id === 'number' ? keTiep(muc.id) : -1; if (k >= 0 && (k >> 3) === muc.canh) vaoPhong(k); else veHoa(muc.id); return; }
  for (const l of ['ra', 'guong']) for (let k = 0; k < 4; k++) if (van.xet(k).loai === l) { lam(k); return; }
}
const VIEC = { nLui: () => man === 'xong' ? vaoPhong(muc.id) : lui(luiDe || 1), nCho: () => lam(CHO), nChinh: chinh, nPhim: () => { if (man === 'hoa') chonHoa(-1, 48); else if (man === 'phim') hetPhimSom(); else { thapSang = 0; chayPhim(false); } }, nSoi: () => { if (soiMo) soi('con'); else { soiMo = true; Am.no(); capNut(); } }, nBuoc: () => soi('buoc'), nTrai: () => veHoa(man === 'xong' && muc.id !== 'dao' ? muc.id : muc.id === 'dem' ? 'dem' : undefined), nThem: () => { themMo = !themMo; Am.no(); capNut(); }, nAm: () => { luu.am = !luu.am; Am.tat = !luu.am; ghi(); if (luu.am) { Am.cham(); if (van) Am.nen(van.t); } else Am.tatNen(); $('nAm').setAttribute('aria-pressed', luu.am); capNut(); }, nSach: moSach, nLai: () => { themMo = false; lamLai(); } };
function ganNut() {
  for (const t of [...DOCK, ...TREN, 'nTrai', 'nVe']) { taoNut(t); const n = NUT[t], el = n.el; const u = el.querySelector('use'); n.hinh = u ? u.getAttribute('href').slice(3) : ''; el.addEventListener('pointerdown', () => { Am.mo(); el.classList.add('bam'); }); for (const v of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(v, () => el.classList.remove('bam')); if (VIEC[t]) el.addEventListener('click', () => { if (chuyen || n.co === 'an') return; const ngu = n.co === 'cham'; cham_ = bd; if (ngu && t !== 'nLui' && t !== 'nCho') { capNut(); if (t === 'nSoi' || t === 'nThem' || t === 'nTrai') VIEC[t](); return; } VIEC[t](); }); }
  // giữ nút Lùi: tua lại nhanh dần
  let g = 0; const l = $('nLui'); l.addEventListener('pointerdown', () => { clearTimeout(g); delete l.dataset.giu; let c = 260; const f = () => { if (man !== 'choi' || !van.nhatKy.length) return; l.dataset.giu = 1; lui(1); c = Math.max(55, c * .8); g = setTimeout(f, c); }; g = setTimeout(f, 420); }); for (const v of ['pointerup', 'pointerleave', 'pointercancel']) l.addEventListener(v, () => { clearTimeout(g); }); l.addEventListener('click', e => { if (l.dataset.giu) { delete l.dataset.giu; e.stopImmediatePropagation(); } }, true);
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !L) return; if (sach && !['Escape', 'Enter', 'Space', 'Tab'].includes(e.code)) { e.preventDefault(); return; } const k = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 }[e.code], nut = document.activeElement && document.activeElement.closest && document.activeElement.closest('button');
  if (k !== undefined) { e.preventDefault(); Am.mo(); if (man === 'hoa') { const c = hoa.canh < 0 ? luu.muc >> 3 : hoa.canh; if (hoa.canh < 0) chonHoa(c, c * 8); else if (k === 0 || k === 2) { const j = (c + (k ? 5 : 1)) % 6; chonHoa(j, j * 8); } else chonHoa(c, c * 8 + (hoa.chon % 8 + (k === 1 ? 1 : 7)) % 8); } else lam(k); return; }
  if (e.code === 'Escape') { if (sach) dongSach(); else if (man === 'choi' || man === 'xong') VIEC.nTrai(); return; } if (nut && (e.code === 'Space' || e.code === 'Enter')) return;
  if (e.code === 'Space' || e.code === 'Period') { e.preventDefault(); Am.mo(); if (man === 'phim') hetPhimSom(); else if (man === 'choi' || man === 'dao') lam(CHO); else chinh(); } else if (e.code === 'Enter') { Am.mo(); chinh(); } else if (e.code === 'KeyZ' || e.code === 'Backspace') { e.preventDefault(); lui(1); } else if (e.code === 'KeyR') lamLai(); else if (e.code === 'KeyH' && man === 'choi') VIEC.nSoi();
});
let henCo = 0; addEventListener('resize', () => { clearTimeout(henCo); henCo = setTimeout(() => { doKho(); if (K && L) { veLai(van ? van.B : null); capNut(); } }, 140); });
document.addEventListener('visibilitychange', () => { if (document.hidden) Am.nghi(); else Am.day(); });

/* ---------- mở đầu ---------- */
function moDau() {
  doKho(); dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)); const q = new URLSearchParams(location.search).get('net'); if (q) { dpr = +q || 1; NGC.giuNet = true; } try { K = NGC.taoKinh(cv); } catch (e) { K = null; if (window.console) console.error(e); } if (!K) { hong(); return; }
  Am.tat = !luu.am; window.sceneMuted = () => !luu.am; ganNut(); K.co(W, H, dpr); N = NGC.nuong(Math.round(Math.min(64, W / 6) * dpr)); K.duaTap(N.c, N.m); N.c.width = N.m.width = 1;
  cv.addEventListener('webglcontextlost', e => {
    e.preventDefault(); let a = []; const gio = Date.now(); try { a = JSON.parse(sessionStorage.getItem('ngc_mat') || '[]').filter(t => gio - t < 30000); } catch (x) {}
    if (a.length >= 2) { K = null; hong('Máy không giữ được hình kính màu. Hãy đóng bớt ứng dụng rồi mở lại game.'); return; }
    try { sessionStorage.setItem('ngc_mat', JSON.stringify(a.concat(gio))); if (van && man === 'choi') sessionStorage.setItem('ngc_do', JSON.stringify({ id: muc.id, s: van.chuoi() })); } catch (x) {}
    location.reload();
  });
  truoc = performance.now(); if (!luu.dao) { muc = layMuc('dao'); van = new Van(muc); man = 'dao'; datLai(); veLai(van.B); dungDai(); $('ten').hidden = true; $('nhanHoa').hidden = true; tieuDe(); nhacNho(); capNut(); toi = 1; } else { hoa.chon = kep(luu.muc | 0, 0, SO - 1); hoa.canh = hoa.chon >> 3; if (xongT(hoa.chon)) { const k = keTiep(hoa.chon); if (k >= 0) { hoa.chon = k; hoa.canh = k >> 3; } } man = 'hoa'; $('ten').hidden = $('nhanHoa').hidden = false; datHoa(true); veLai(null); toi = 1; tieuDe(); thongTin(); capNut(); }
  try { const d = JSON.parse(sessionStorage.getItem('ngc_do') || 'null'); sessionStorage.removeItem('ngc_do'); if (d && luu.dao) { const m = layMuc(d.id), v = Van.tua(m, d.s); if (v && !v.xong) { muc = m; van = v; man = 'choi'; datLai(); veLai(van.B); dungDai(); noi(''); $('ten').hidden = $('nhanHoa').hidden = true; tieuDe(); nhacNho(); capNut(); } } } catch (x) {}
  requestAnimationFrame(khung);
}
function hong(cau) { document.body.classList.add('hong'); $('lop').hidden = true; if (cau) $('hong').querySelector('p').textContent = cau; $('hong').hidden = false; }
function batDau() { try { moDau(); } catch (e) { if (window.console) console.error(e); K = null; hong('Game chưa mở được trên máy này. Hãy tải lại trang hoặc thử trình duyệt mới hơn.'); } }
for (const v of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(v, () => Am.mo(), { capture: true, passive: true });
NGC.thu = { get man() { return man; }, get van() { return van; }, get muc() { return muc; }, get L() { return L; }, get bd() { return bd; }, get dpr() { return dpr; }, get K() { return K; }, luu, hoa, NUT, vaoPhong, veHoa, lam, lui, soi, diem, tamMang, tamO, ban: () => !!(di || lat || song || chuyen || phim || hang.length), hoaDo: gocHoa, get loi() { return LOI.html; } };
document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('600 17px Grenze', 'Đêm ấy'), document.fonts.load('700 20px Grenze', 'Chờ một nhịp'), document.fonts.load('700 30px "Grenze Gotisch"', 'Người 12')]), new Promise(r => setTimeout(r, 1800))]).then(batDau, batDau) : batDau();
})();
