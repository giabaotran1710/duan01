/* Pháp sư phép - vòng chơi, giao diện, âm thanh */
import { taoVan, PHEP } from './ps-luat.js';
import { taoVe, kyHieu, banTay, KH_PHEP, MAU_PHEP } from './ps-ve.js';
import { taoTay } from './ps-tay.js';
import { taoLoc } from './ps-doc.js';

const $ = i => document.getElementById(i), cv = $('cv');
const nho = { doc: k => { try { return +localStorage.getItem('phapsuphep_' + k) || 0; } catch (e) { return 0; } }, ghi(k, v) { try { localStorage.setItem('phapsuphep_' + k, v); } catch (e) {} } };
let ve = null, pha = 'mo', V = null, daThu = false, thu = new Set(), lucKhung = 0, hetBao = 0, doiHet = 0, ac = null, tieng = true, may = { t: 1 }, soHien = -1;
const L = taoLoc(100, 2), nutPhep = [];

/* ---------- âm thanh ---------- */
let ra = null, nhieu = null;
function not(f, t0, dai, to, kieu = 'triangle', f2 = f) { if (!tieng || !ac) return; const t = ac.currentTime + t0, o = ac.createOscillator(), g = ac.createGain(); o.type = kieu; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dai); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(to, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + dai); o.connect(g).connect(ra); o.start(t); o.stop(t + dai + 0.02); }
function xi(t0, dai, to, loc, loc2 = loc, q = 0.8) { if (!tieng || !ac) return; if (!nhieu) { nhieu = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nhieu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const t = ac.currentTime + t0, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nhieu; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(loc, t); f.frequency.exponentialRampToValueAtTime(loc2, t + dai); g.gain.setValueAtTime(to, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dai); s.connect(f).connect(g).connect(ra); s.start(t, Math.random() * 0.3, dai); }
const PH = [null, () => { xi(0, 0.5, 0.6, 300, 1400); not(110, 0.16, 0.4, 0.4, 'sine', 45); xi(0.18, 0.5, 0.5, 900, 160); }, () => { [1760, 2349, 2794, 3520].forEach((f, i) => not(f, i * 0.035, 0.3, 0.08, 'sine')); xi(0.18, 0.35, 0.35, 5200, 2600, 2); }, () => { xi(0, 0.12, 0.9, 4200, 700); not(90, 0.03, 0.5, 0.5, 'sawtooth', 30); xi(0.08, 0.7, 0.35, 500, 90); }, () => { xi(0, 0.6, 0.6, 400, 2400, 3); xi(0.2, 0.5, 0.4, 1800, 500, 4); not(660, 0.1, 0.35, 0.06, 'sine', 990); }, () => { [392, 587, 784].forEach((f, i) => not(f, i * 0.03, 0.6, 0.13)); xi(0, 0.3, 0.2, 1200, 3000, 4); }];
const KEU = { ha(n) { not(523 * Math.pow(1.0595, Math.min(12, n % 13)), 0.2, 0.18, 0.13); }, sai() { not(196, 0.1, 0.3, 0.22, 'square', 98); not(207, 0.1, 0.3, 0.18, 'square', 104); }, trung() { not(130, 0, 0.5, 0.6, 'sine', 36); xi(0, 0.4, 0.7, 420, 90); }, do() { xi(0, 0.5, 0.8, 700, 120); not(98, 0, 0.5, 0.5, 'sine', 40); not(1174, 0.02, 0.6, 0.14, 'triangle'); }, huc() { not(92, 0, 0.45, 0.4, 'sawtooth', 58); not(70, 0.2, 0.4, 0.3, 'sawtooth', 50); }, trum() { [73, 69, 65, 55].forEach((f, i) => not(f, i * 0.24, 0.5, 0.45, 'sawtooth')); xi(0, 1.2, 0.4, 200, 70); }, hatrum() { [392, 494, 587, 784, 988].forEach((f, i) => not(f, 0.25 + i * 0.1, 0.5, 0.18)); }, het() { [440, 392, 330, 262, 220].forEach((f, i) => not(f, i * 0.2, 0.5, 0.2)); }, hut() { xi(0, 0.12, 0.12, 900, 400); }, moc() { not(300, 0, 0.16, 0.12, 'square', 420); }, bat() { [330, 440, 554, 659].forEach((f, i) => not(f, i * 0.09, 0.35, 0.16)); } };
let nhip = 0, buoc = 0;                                  // nhạc nền: rải La thứ, dồn dần theo độ khó, gấp hơn khi có trùm
function nhac(now) { if (pha !== 'choi' || !ac || V.het) return; const trum = V.quai.some(q => q.loai === 'trum'), d = 60000 / (92 + Math.min(1.3, V.muc()) * 34 + (trum ? 16 : 0)) / 2; if (now - nhip < d) return; nhip = now - nhip > d * 3 ? now : nhip + d; const i = buoc++, B = [[110, 220, 262, 330], [87.3, 175, 220, 262], [130.8, 196, 262, 330], [98, 196, 247, 294]][(i >> 3) % 4], k = i % 8; if (k === 0) not(B[0], 0, 0.9, 0.26, 'triangle'); if (k === 4 || (trum && k % 2 === 0)) not(B[0] / 2, 0, 0.35, 0.34, 'sine'); not(B[1 + [0, 1, 2, 1, 0, 2, 1, 2][k]] * 2, 0, 0.32, 0.045, 'sine'); if (k % 4 === 2) xi(0, 0.05, 0.07, 6000); if (trum && k % 4 === 0) not(75, 0, 0.18, 0.4, 'sine', 40); }

/* ---------- giao diện ---------- */
function datPha(p) { pha = p; document.body.dataset.pha = p; for (const i of ['mo', 'tai', 'gio', 'loi', 'het']) $(i).hidden = i !== p; }
function bao(chu, lau = 1500, nguy = false) { const e = $('bao'); if (e.textContent !== chu) e.textContent = chu; e.classList.toggle('nguy', nguy); e.classList.add('hien'); hetBao = performance.now() + lau; }
function veMang() { [...$('mang').children].forEach((e, i) => e.classList.toggle('mat', i >= V.mang)); $('mang').setAttribute('aria-label', 'Còn ' + V.mang + ' mạng'); }
function veDiem() { const e = $('diem'); if (e.textContent !== String(V.diem)) { e.textContent = V.diem; e.classList.remove('nay'); void e.offsetWidth; e.classList.add('nay'); } const h = V.heSo(); $('heso').textContent = h > 1 ? 'x' + h : ''; }
function dungNut() {
  for (let k = 1; k <= 5; k++) {
    const b = document.createElement('span'); b.setAttribute('role', 'listitem'); b.style.setProperty('--m', MAU_PHEP[k]); b.setAttribute('aria-label', k + ' ngón: ' + PHEP[k]); const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); kyHieu(x, KH_PHEP[k], 66, 78, 40, MAU_PHEP[k], '#1a1036'); x.font = '800 62px "Grenze Gotisch", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = '#1a1036'; x.strokeText(k, 118, 112); x.fillStyle = '#fff3cf'; x.fillText(k, 118, 112); b.append(c); $('phep').append(b); nutPhep[k] = b;
  }
}
function dungSach(anh) { for (let k = 1; k <= 5; k++) { const d = document.createElement('div'), a = document.createElement('canvas'), q = document.createElement('canvas'), b = document.createElement('b'); a.width = a.height = q.width = q.height = 180; q.className = 'q'; banTay(a.getContext('2d'), k, 90, 92, 76, '#f0b98c', '#3a2146'); b.textContent = PHEP[k]; const s = anh[['bang', 'lua', 'nuoc', 'khoi', 'da'][k - 1]]; q.getContext('2d').drawImage(s, s.width / 8, 0, s.width / 8, s.height, 0, 0, 180, 180); d.append(a, b, q); d.setAttribute('role', 'img'); d.setAttribute('aria-label', `${k} ngón: ${PHEP[k]}, trị ${['quái băng', 'quái dung nham', 'quái nước', 'quái khói', 'cừu đá'][k - 1]}`); $('sach').append(d); } }
function sangNut(k) { const b = nutPhep[k]; b.classList.add('dang'); clearTimeout(b.h); b.h = setTimeout(() => b.classList.remove('dang'), 260); }

/* ---------- ra phép ---------- */
function raPhep(k) {
  if (pha === 'gio') { ve.vungGay(k); ve.truot(k); PH[k](); sangNut(k); thu.add(k); nutPhep[k].classList.add('xong'); if (thu.size === 5) { daThu = true; $('gioChu').textContent = 'Đủ năm phép'; setTimeout(() => { if (pha === 'gio') vanMoi(); }, 700); } return; }
  if (pha !== 'choi' || V.het) return; sangNut(k); ve.vungGay(k); PH[k](); V.ra_phep(k); xuLy();
}
function xuLy() {
  for (const e of V.su.splice(0)) {
    const im = pha !== 'choi';
    if (e.k === 'ha' || e.k === 'vo' || e.k === 'hatrum') { ve.ban(e.phep, e.q, e.k); if (!im) { KEU.ha(V.chuoi); veDiem(); const q = { ...e.q }; setTimeout(() => ve.chu('+' + (e.k === 'hatrum' ? e.d * 11 : e.d), q), 180); if (e.k === 'hatrum') { KEU.hatrum(); bao('Đã hạ vua đá', 1800); } } }
    else if (e.k === 'sai') { ve.ban(e.phep, e.q, 'sai'); if (!im) { KEU.sai(); veDiem(); } }
    else if (e.k === 'do') { ve.do(e.q); if (!im) { KEU.do(); veDiem(); ve.chu('+' + e.d, { ...e.q, z: 0.12 }); } }
    else if (e.k === 'trung') { ve.trung(e.q); if (!im) { KEU.trung(); veMang(); veDiem(); if (navigator.vibrate) navigator.vibrate(120); } }
    else if (e.k === 'hut') { if (!im) KEU.hut(); if (e.phep) ve.truot(e.phep); }
    else if (e.k === 'ra') ve.hien(e.q);
    else if (e.k === 'moc') { if (!im) KEU.moc(); }
    else if (e.k === 'huc') { if (!im) { KEU.huc(); ve.rung(0.15); } }
    else if (e.k === 'trum') { if (!im) { KEU.trum(); bao('Vua đá xuất hiện', 2200, true); ve.rung(0.6); } }
    else if (e.k === 'het' && !im) { KEU.het(); doiHet = performance.now() + 1300; }
  }
}
function vanMoi() { V = taoVan(); ve.xoa(); doiHet = 0; L.xoa(); veMang(); $('diem').textContent = 0; $('heso').textContent = ''; nutPhep.forEach(b => b.classList.remove('xong')); datPha('choi'); bao('Giữ lấy cây cầu', 1600); KEU.bat(); }
function ketThuc() { const cu = nho.doc('kyluc'), moi = V.diem > cu; if (moi) nho.ghi('kyluc', V.diem); try { if (window.Scores && V.diem > 0) Scores.submit('phapsuphep', V.diem); } catch (e) {} $('hTen').textContent = moi ? 'Kỷ lục mới' : 'Cầu đã thất thủ'; $('hDiem').textContent = V.diem; $('hKy').textContent = Math.max(cu, V.diem); $('hHa').textContent = V.ha; $('hChuoi').textContent = V.chuoiMax; datPha('het'); }

/* ---------- bàn tay ---------- */
const xt = $('hinhTay').getContext('2d');
let tay = null;
const T = taoTay($('vd'), { tai: v => { $('taiVach').style.width = 4 + v * 92 + '%'; },
  tay(t) {
    tay = t; const k = L.nhan(t.so, performance.now()); if (k) raPhep(k);
  } });
function moTieng() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const n = ac.createDynamicsCompressor(); ra = ac.createGain(); ra.gain.value = 0.8; ra.connect(n).connect(ac.destination); } ac.resume(); } catch (e) {} }
async function batDau() {
  moTieng();
  datPha('tai'); $('taiChu').textContent = 'Đang xin camera'; $('taiNho').textContent = 'Bấm Cho phép khi trình duyệt hỏi';
  try { await T.moCam(); } catch (e) { return loi(e, true); }
  $('taiChu').textContent = 'Đang tải phần nhận bàn tay'; $('taiNho').textContent = 'Chỉ lâu ở lần đầu';
  try { await T.nap(); } catch (e) { T.dong(); return loi(e, false); }
  tay = null; L.xoa(); if (daThu) return vanMoi(); thu.clear(); soHien = -2; $('gioChu').textContent = 'Giơ lần lượt từ 1 đến 5 ngón'; datPha('gio');
}
function loi(e, cam) {
  console.warn('Pháp sư phép:', e); datPha('loi'); const khung = cam && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
  $('loiTen').textContent = cam ? 'Chưa mở được camera' : 'Chưa tải được phần nhận tay';
  $('loiChu').textContent = !cam ? 'Mạng có thể đang yếu. Bạn thử lại nhé.' : khung ? 'Bấm Thử lại rồi chọn Cho phép. Nếu đang mở trang trong một ứng dụng khác, hãy mở lại bằng Chrome hoặc Safari.' : e.name === 'NotFoundError' ? 'Máy này không có camera.' : 'Có thể một ứng dụng khác đang dùng camera.';
  $('chep').hidden = !khung;
}
$('choi').onclick = $('thuLai').onclick = batDau;
$('nua').onclick = () => { if (T.mo) vanMoi(); else batDau(); };
$('am').onclick = () => { tieng = !tieng; $('am').setAttribute('aria-pressed', tieng); };
$('chep').onclick = async () => { try { await navigator.clipboard.writeText(location.href); $('chep').textContent = 'Đã chép, dán vào Chrome'; } catch (e) { $('chep').textContent = location.href; } };
document.addEventListener('visibilitychange', () => { if (document.hidden && T.mo && pha === 'gio') { T.dong(); moDau(); } });

/* ---------- màn mở: pháp sư tự đánh ---------- */
function moDau() { V = taoVan(); V.t = 40; V.so = 12; V.choTrum = 1e9; may.t = 1.5; ve.xoa(); datPha('mo'); }
function tuDanh(dt) { V.mang = 3; V.t = Math.min(V.t, 60); const da = V.quai.find(q => q.loai === 'da' && q.z < 0.2); if (da && !V.khien && !V.hoi) { ve.vungGay(5); V.ra_phep(5); } if ((may.t -= dt) <= 0) { const q = V.muc_tieu(); if (q && q.z < 0.8) { ve.vungGay(q.lop[0] + 1); V.ra_phep(q.lop[0] + 1); may.t = 0.9 + Math.random() * 0.5; } } }

/* ---------- vòng lặp ---------- */
function khung(now) {
  const dt = Math.min(0.05, (now - lucKhung) / 1000 || 0); if (lucKhung) doMuot(now - lucKhung); lucKhung = now; T.chay(now);
  const thay = now - T.lucTay < Math.max(500, T.ms * 2.5), choi = pha === 'choi';
  if (pha === 'mo') { tuDanh(dt); V.buoc(dt); xuLy(); }
  if (choi) { V.buoc(dt); xuLy(); nhac(now); if (doiHet && now > doiHet) ketThuc(); if (!thay && !V.het) bao('Đưa bàn tay ra trước camera', 300, true); nutPhep[5].classList.toggle('hoi', V.hoi > 0 && V.khien <= 0); }
  if (choi || pha === 'gio') { $('cam').classList.toggle('lac', !thay); const s = thay && tay ? tay.so : -1; if (s !== soHien) { soHien = s; $('so').textContent = s < 0 ? '' : s; $('camChu').textContent = s < 0 ? 'Camera bật, chưa thấy tay' : 'Camera đang bật'; xt.clearRect(0, 0, 420, 420); banTay(xt, Math.max(0, s), 210, 214, 178, '#f0b98c', '#1a1036'); } }
  if (pha === 'gio' && thu.size < 5) $('gioNho').textContent = !thay ? 'Dựng điện thoại lên, để tay cách camera chừng hai gang' : tay.co > 0.42 ? 'Đưa tay ra xa một chút' : tay.co < 0.05 ? 'Đưa tay lại gần một chút' : 'Muốn ra lại phép cũ thì nắm tay rồi giơ lại';
  if (hetBao && now > hetBao) { hetBao = 0; $('bao').classList.remove('hien'); }
  ve.ve(pha === 'gio' || pha === 'tai' || pha === 'loi' ? TRONG : V, dt, { nguy: choi && V.mang === 1 }); requestAnimationFrame(khung);
}
const TRONG = { quai: [], khien: 0 };
let net = Math.min(1.75, devicePixelRatio || 1), dem = 0, tong = 0;                                    // máy yếu thì tự giảm độ nét
const datCo = () => ve.co(innerWidth, innerHeight, net);
function doMuot(ms) { if (ms > 200) return; tong += ms; if (++dem === 40) { if (tong / 40 > 22 && net > 0.7) { net = Math.max(0.7, net * 0.82); datCo(); } dem = tong = 0; } }

const TEP = { bang: 'bang', lua: 'lua', nuoc: 'nuoc', khoi: 'khoi', da: 'da', trum: 'trum', phapsu: 'phapsu', doc: 'nen-doc', ngang: 'nen-ngang' };
const taiAnh = window.__taiAnh || (t => new Promise((ok, h) => { const a = new Image(); a.onload = () => ok(a); a.onerror = () => h(new Error(t)); a.src = new URL('hinh/' + t + '.webp', import.meta.url).href; }));
(async () => {
  try { const k = Object.keys(TEP), a = await Promise.all(k.map(i => taiAnh(TEP[i]))), anh = Object.fromEntries(k.map((i, j) => [i, a[j]])); try { await Promise.race([document.fonts.load('800 40px "Grenze Gotisch"', 'Phép'), new Promise(r => setTimeout(r, 2500))]); } catch (e) {} ve = taoVe(cv, anh, window.__taoCv); dungNut(); dungSach(anh); datCo(); addEventListener('resize', datCo); moDau(); requestAnimationFrame(khung); window.__phapsuphep = { T, L, V: () => V, pha: () => pha, raPhep }; }
  catch (e) { console.error('Pháp sư phép:', e); $('choi').disabled = true; $('choi').textContent = 'Chưa tải được hình, hãy tải lại trang'; }
})();
