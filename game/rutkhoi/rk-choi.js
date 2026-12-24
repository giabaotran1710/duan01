/* Rút khối - điều khiển, giao diện, âm thanh */
import * as T from '../game-bida/vendor/three.module.min.js';
import { taoVan, CHO_THA } from './rk-luat.js?v=20261224a';
import { taoCanh } from './rk-canh.js?v=20261224a';

const $ = id => document.getElementById(id), cv = $('cv'), than = document.body;
const nho = { doc() { try { return +localStorage.getItem('rutkhoi_kyluc') || 0; } catch (e) { return 0; } }, ghi(v) { try { localStorage.setItem('rutkhoi_kyluc', v); } catch (e) {} } };
let R, C, V = null, dangChoi = false, kyLuc = nho.doc(), tieng = true, ac = null, ngon = null, luc = 0, hienThua = 0, hetNhac = 0, pha = '', daNhac = 0;
const tay = new Map();

/* ---------- âm thanh: tiếng gỗ gồm vài dao động tắt nhanh và một tiếng gõ ---------- */
function go(t0, cao, to, dai = 0.09) {
  const t = ac.currentTime + t0, ra = ac.createGain(); ra.gain.value = to; ra.connect(ac.destination);
  [[1, 0.5], [2.71, 0.26], [5.15, 0.1]].forEach(([k, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = cao * k; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dai / Math.sqrt(k)); o.connect(g).connect(ra); o.start(t); o.stop(t + dai); });
  const n = ac.sampleRate * 0.02 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = ac.createBufferSource(), l = ac.createBiquadFilter(); s.buffer = b; l.type = 'lowpass'; l.frequency.value = cao * 6; s.connect(l).connect(ra); s.start(t);
}
function am(k) {
  if (!tieng || !ac) return;
  if (k === 'nam') go(0, 620, 0.12, 0.05);
  if (k === 'rut') { go(0, 430, 0.3); go(0.06, 640, 0.18, 0.07); }
  if (k === 'dat') { go(0, 300, 0.55, 0.13); go(0.05, 410, 0.22); }
  if (k === 'chinh') [0, 0.09, 0.18].forEach((t, i) => go(t, [523, 659, 784][i], 0.22, 0.32));
  if (k === 'thua') for (let i = 0; i < 22; i++) go(0.05 + i * 0.055 + Math.random() * 0.06, 200 + Math.random() * 330, 0.2 + Math.random() * 0.25, 0.12);
}

/* ---------- chữ báo ---------- */
function nhac(chu, lau) { $('nhac').textContent = chu; $('nhac').classList.add('hien'); hetNhac = performance.now() + lau; }
function khen(chu) { const e = $('khen'); e.textContent = chu; e.classList.remove('hien'); void e.offsetWidth; e.classList.add('hien'); }
function veDiem(nay) { $('so').textContent = V.diem; if (nay) { const e = $('dem'); e.classList.remove('nay'); void e.offsetWidth; e.classList.add('nay'); } }

function vanMoi() {
  if (V) V.huy();
  V = taoVan(R); C.dung(V); C.to(null); C.veGoc(); ngon = null; tay.clear(); hienThua = 0; pha = 'rut'; $('tha').hidden = true; veDiem();
}
function batDau() {
  if (!R) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
  if (V.pha === 'thua' || V.diem || dangChoi || V.gio < V.han) vanMoi();
  $('mo').hidden = $('het').hidden = true; than.classList.add('dang'); dangChoi = true; C.lechDich = 0; C.veGoc();
  if (daNhac++ < 2) nhac('Kéo khối để rút, vuốt nền để xoay', 4200);
}
function ketThuc() {
  dangChoi = false; hienThua = 0; than.classList.remove('dang'); const moi = V.diem > kyLuc; if (moi) { kyLuc = V.diem; nho.ghi(kyLuc); }
  $('lyDo').textContent = moi ? 'Kỷ lục mới của bạn' : V.lyDo === 'gio' ? 'Hết giờ mất rồi' : 'Tháp rơi mất khối';
  $('hDiem').textContent = V.diem; $('hKy').textContent = kyLuc; $('hTang').textContent = (V.tangMoi + (V.oMoi ? 1 : 0)) + ' tầng'; $('hChinh').textContent = V.chinh;
  try { if (window.Scores && V.diem > 0) Scores.submit('rutkhoi', V.diem); } catch (e) {}
  $('het').hidden = false;
}
function thaKhoi() { if (dangChoi && V.pha === 'treo' && V.treo.den === 1) V.tha(); }

/* ---------- ngón tay ---------- */
const giua = () => { const [a, b] = [...tay.values()]; return { xa: Math.hypot(a.x - b.x, a.y - b.y) || 1, y: (a.y + b.y) / 2 }; };
cv.addEventListener('pointerdown', e => {
  if (!dangChoi) return;
  tay.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  if (tay.size === 2 && !(ngon && ngon.khoi)) { ngon = null; tay.hai = giua(); return; }
  if (ngon || tay.size > 1) return;
  ngon = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), khoi: null, di: 0 };
  const k = V.pha === 'rut' ? C.tia(e.clientX, e.clientY) : null;
  if (!k) return;
  if (V.duocRut(k.o)) { const p = { x: k.p.x, y: k.p.y, z: k.p.z }; V.nam(k.o, p); Object.assign(ngon, { khoi: k.o, p, xa: k.xa }); C.to(k.o); am('nam'); }
  else nhac('Hai tầng trên cùng không được rút', 1700);
});
cv.addEventListener('pointermove', e => {
  const t = tay.get(e.pointerId); if (!t) return; t.x = e.clientX; t.y = e.clientY;
  if (tay.size === 2 && tay.hai) { const g = giua(); C.chum(g.xa / tay.hai.xa, g.y - tay.hai.y); tay.hai = g; return; }
  if (!ngon || e.pointerId !== ngon.id) return;
  if (ngon.khoi) { const d = C.keo(e.clientX - ngon.x, e.clientY - ngon.y, ngon.xa); V.dua({ x: ngon.p.x + d.x, z: ngon.p.z + d.z }); return; }
  ngon.di = Math.max(ngon.di, Math.hypot(e.clientX - ngon.x0, e.clientY - ngon.y0));
  if (ngon.di > 7) C.xoay(e.clientX - ngon.x, e.clientY - ngon.y);
  ngon.x = e.clientX; ngon.y = e.clientY;
});
const nhaTay = e => {
  tay.delete(e.pointerId); if (tay.size < 2) tay.hai = null;
  if (!ngon || e.pointerId !== ngon.id) return;
  if (ngon.khoi && V.keo) V.buong();
  if (e.type === 'pointerup' && ngon.di <= 7 && !ngon.khoi && performance.now() - ngon.t < 350) thaKhoi();
  C.to(null); ngon = null;
};
cv.addEventListener('pointerup', nhaTay); cv.addEventListener('pointercancel', nhaTay);
cv.addEventListener('wheel', e => { e.preventDefault(); if (dangChoi) C.chum(e.deltaY > 0 ? 0.92 : 1.08, 0); }, { passive: false });
$('tha').addEventListener('pointerdown', e => { e.preventDefault(); thaKhoi(); });
$('tha').addEventListener('click', thaKhoi);
addEventListener('keydown', e => {
  if (!dangChoi) return;
  if (e.code === 'Space' && V.pha === 'treo') { e.preventDefault(); thaKhoi(); }
  const d = { ArrowLeft: [14, 0], ArrowRight: [-14, 0], ArrowUp: [0, 14], ArrowDown: [0, -14] }[e.key]; if (d) C.xoay(...d);
});
$('choi').onclick = $('nua').onclick = batDau;
$('lai').onclick = () => { if (dangChoi) { vanMoi(); nhac('Tháp mới', 1200); } };
$('am').onclick = () => { tieng = !tieng; $('am').setAttribute('aria-pressed', tieng); };

/* ---------- vòng lặp ---------- */
function khung(t) {
  const dt = Math.min(0.05, (t - luc) / 1000 || 0); if (luc) doMuot(t - luc); luc = t;
  if (dangChoi) {
    V.chay(dt);
    for (const s of V.su.splice(0)) {
      if (s === 'rut') { am('rut'); C.to(null); ngon = null; C.batTreo(V.treo); if (V.diem < 2) nhac('Vuốt để xoay, bấm Thả khi khối ở giữa', 3600); }
      if (s === 'diem') { veDiem(true); if (V.lech < 0.16) { khen('Chính giữa'); am('chinh'); } else if (V.lech > 0.9) khen('Suýt rơi'); }
      if (s === 'cham') { am('dat'); const p = V.dang.b.translation(); C.tungBui(p.x, p.y - 0.3, p.z, 12); }
      if (s === 'thua') { am('thua'); C.to(null); ngon = null; hienThua = t + 2300; }
    }
    if (V.pha !== pha) { pha = V.pha; if (pha === 'cho') $('tha').hidden = true; if (pha === 'thua') $('tha').hidden = true; }
    if (pha === 'treo' && V.treo && V.treo.den === 1 && $('tha').hidden) $('tha').hidden = false;
    const g = V.pha === 'rut' ? V.gio / V.han : V.pha === 'treo' ? 1 - V.treo.t / CHO_THA : 1;
    $('vong').style.strokeDashoffset = 100 * (1 - Math.max(0, g)); $('dem').classList.toggle('gap', V.pha !== 'thua' && g < 0.28);
    if (hienThua && t > hienThua) ketThuc();
  } else if (!$('mo').hidden) C.nguoi.goc += dt * 0.16;
  if (hetNhac && t > hetNhac) { hetNhac = 0; $('nhac').classList.remove('hien'); }
  C.ve(V, dt, t / 1000); requestAnimationFrame(khung);
}
/* Máy yếu thì tự giảm độ nét cho mượt */
let net = Math.min(2, devicePixelRatio || 1), dem = 0, tong = 0;
const co = () => C.co(innerWidth, innerHeight, net);
function doMuot(ms) { if (ms > 200) return; tong += ms; if (++dem === 50) { if (tong / 50 > 23 && net > 1) { net = Math.max(1, net * 0.8); co(); } dem = tong = 0; } }

(async () => {
  try {
    const r = await import('./vendor/rapier3d.js'); R = r.default && r.default.World ? r.default : r;
    const [anh] = await Promise.all([new T.TextureLoader().loadAsync(new URL('phong.webp?v=20261224a', import.meta.url).href).catch(() => {    // không tải được ảnh phòng: nền chuyển màu
      const d = new Uint8Array(64 * 4); for (let i = 0; i < 64; i++) d.set([60 + i, 34 + i * 0.7, 26 + i * 0.6, 255], i * 4); return new T.DataTexture(d, 1, 64); }), R.init()]);
    C = taoCanh(T, cv, anh); co(); addEventListener('resize', co); vanMoi(); C.lech = C.lechDich = innerHeight > innerWidth ? 0.24 : 0; C.nguoi.phong = 1.17; C.nguoi.cao = 0.2;
    $('choi').disabled = false; $('choi').textContent = 'Bắt đầu'; window.__rutkhoi = { van: () => V, canh: C }; requestAnimationFrame(khung); than.classList.remove('cho');
  } catch (e) {
    R = null; console.error('Rút khối: không mở được', e); $('choi').textContent = 'Máy này chưa mở được 3D';
  }
})();
