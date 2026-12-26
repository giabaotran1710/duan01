// Vườn an nhiên - vòng chơi: đi dạo, ngắm cận, chạm, tưới, hái, gieo hạt, chụp ảnh, sổ thực vật, bản đồ, lưu vườn.
// Điều khiển làm cho ngón cái: cần gạt bên trái để đi, nút tròn bên phải làm việc với cây trước mặt, dụng cụ nằm dưới đáy.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { taoCanh, MAP, aoD, loiD, bonD, cao, nen } from './van-canh.js?v=20261226e';
import { LOAI, LOAI_ID, doMo, nhipChu } from './van-loai.js?v=20261226e';
import { lyDo } from './van-trong.js?v=20261226e';
import { taoAm } from './van-am.js?v=20261226e';
import { rng, nuocM, cayMoc, khuO, DUONG, CT } from './van-dat.js?v=20261226e';

const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const KEY = 'vuonannhien_v1';
const qs = new URLSearchParams(location.search);
const Am = taoAm();

// ---------- chất lượng ----------
const DPR = devicePixelRatio || 1;
// co: số lá cỏ vòng gần/vừa/xa; gan, vua, xa, cay: tầm (mét) của cây đủ nét, cây rút gọn, cây hoa còn thấy, cây gỗ dựng khối
const QS = {
  thap: { pr: Math.min(DPR, 1), aa: false, sh: 1024, bong: 18, shNhip: 3, gn: 176, co: [12000, 11000, 9000], hoa: 2200, la: 900, gan: 0.45, vua: 14.3, xa: 57, cay: 14.3, rung: 330, guong: 0, buom: 4, chim: 3, dan: 1, vit: 2, ca: 7, ong: 3, mua: 900 },
  vua: { pr: Math.min(DPR, 1.5), aa: true, sh: 2048, bong: 24, shNhip: 2, gn: 264, co: [32000, 30000, 24000], hoa: 7000, la: 2700, gan: 0.9, vua: 22, xa: 86, cay: 28.6, rung: 600, guong: 512, buom: 6, chim: 4, dan: 1, vit: 3, ca: 10, ong: 4, mua: 1700 },
  cao: { pr: Math.min(DPR, 2), aa: true, sh: 2048, bong: 26, shNhip: 1, gn: 340, co: [56000, 54000, 42000], hoa: 13000, la: 4600, gan: 1.5, vua: 35, xa: 121, cay: 44, rung: 860, guong: 768, buom: 8, chim: 5, dan: 1, vit: 3, ca: 13, ong: 5, mua: 2400 }
};

// ---------- lưu trữ ----------
function doc() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return s; } catch (e) {} return null; }
let S = doc();
const moi = !S;
if (!S) S = { v: 1, cay: null, so: {}, hat: {}, gio: {}, troi: 'tunhien', thoiGian: 'that', gioTay: 12, cl: null, am: true, luc: Date.now() };
const CHAM_TAY = matchMedia('(pointer:coarse)').matches;
const CL = qs.get('q') || S.cl || (CHAM_TAY ? 'vua' : 'cao');
const Q = QS[CL] || QS.vua;
function ghi() { try { S.luc = Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

// Vườn ban đầu: rải khóm cây trong từng bồn bằng cách loại điểm quá gần.
function vuonDau() {
  const r = rng(2026), out = [];
  const xa = (x, z, d) => out.every((c) => Math.hypot(c.x - x, c.z - z) > d);
  MAP.bon.forEach((b) => {
    const [bx, bz, rx, rz, a, id, n] = b, L = LOAI_ID[id], c = Math.cos(a), s = Math.sin(a);
    let k = 0, tries = 0;
    const gap = { tulip: 0.32, hong: 0.85, vantho: 0.5, muoigio: 0.42, oaihuong: 0.75, cuchoami: 0.65, huongduong: 0.7, daquy: 1.2, camtucau: 1.0, thuocduoc: 0.8, loaken: 0.5 }[id] || 0.6;
    while (k < n && tries++ < 400) {
      const u = (r() * 2 - 1) * 0.82, v = (r() * 2 - 1) * 0.82; if (u * u + v * v > 0.7) continue;
      const lx = u * rx, lz = v * rz, x = bx + lx * c + lz * s, z = bz - lx * s + lz * c;
      if (!xa(x, z, gap) || loiD(x, z) < 0.7) continue;
      out.push({ id, v: k % (L.nv || 1), x: +x.toFixed(2), z: +z.toFixed(2), yaw: +(r() * TAU).toFixed(2), s: +(0.85 + r() * 0.3).toFixed(2), g: 1 }); k++;
    }
  });
  MAP.le.forEach((l, i) => { const L = LOAI_ID[l[0]]; out.push({ id: l[0], v: i % (L.nv || 1), x: l[1], z: l[2], yaw: +(r() * TAU).toFixed(2), s: l[0] === 'lan' || l[0] === 'quynh' ? 1 : +(0.85 + r() * 0.3).toFixed(2), g: 1 }); });
  let k = 0, tries = 0;
  while (k < 18 && tries++ < 800) {
    const a = r() * TAU, rr = 4 + r() * 20, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (aoD(x, z) < 1.3 || loiD(x, z) < 1 || bonD(x, z)[0] < 1.4 || !xa(x, z, 0.8) || Math.hypot(x, z) > 25) continue;
    out.push({ id: 'bocongan', v: k % 3, x: +x.toFixed(2), z: +z.toFixed(2), yaw: +(r() * TAU).toFixed(2), s: +(0.85 + r() * 0.3).toFixed(2), g: 1 }); k++;
  }
  return out;
}
if (!S.cay) S.cay = vuonDau();
if (!S.vung) S.vung = { vuon: 1 };
if (!Array.isArray(S.chau)) S.chau = [];   // cây đã bứng, đang nằm trong chậu chờ trồng lại
// "hái" và "thổi" tính theo đồng hồ của lần mở trang trước, nên bỏ khi mở lại
S.cay.forEach((r) => { delete r.hai; delete r.thoi; });

// ---------- giao diện tĩnh ----------
const ui = {
  bao: $('bao'), goiY: $('goiY'), gio: $('gioChu'), troiChu: $('troiChu'), troiIco: $('troiIco'), soDem: $('soDem'),
  the: $('the'), tuiHat: $('tuiHat'), troiBang: $('troiBang'), soBang: $('soBang'), banDo: $('banDo'), lam: $('lam'), can: $('can'), khuTen: $('khuTen')
};
const rung = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
let baoT = 0;
function bao(t, lau = 2600) { ui.bao.textContent = t; ui.bao.classList.add('hien'); clearTimeout(baoT); baoT = setTimeout(() => ui.bao.classList.remove('hien'), lau); }

// ---------- khởi động ----------
let W = null, cam = null;
const canvas = $('cv');
function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
async function khoiDong() {
  if (!webgl2()) { $('taiChu').textContent = 'Máy này chưa hỗ trợ WebGL2 nên chưa mở được khu vườn 3D.'; $('taiVach').style.width = '0'; return; }
  const vach = $('taiVach');
  W = await taoCanh(canvas, Q, (f) => { vach.style.width = Math.round(f * 100) + '%'; });
  cam = W.camera;
  const plist = S.cay.concat(cayMoc((id) => LOAI_ID[id].nv));
  const tg = Date.now();
  for (let i = 0; i < plist.length; i++) {
    W.themCay(plist[i]);
    if (i % 24 === 0) { vach.style.width = Math.round(66 + i / plist.length * 28) + '%'; await new Promise((r) => setTimeout(r, 0)); }
  }
  // cây gỗ là thành viên sổ: gắn bản ghi ảo
  W.trees.forEach((t) => { t.rec = { id: t.id }; });
  // chỗ đứng lần trước
  if (S.cho && isFinite(S.cho[0]) && W.diDuoc(S.cho[0], S.cho[1])) { C.x = S.cho[0]; C.z = S.cho[1]; C.yaw = S.cho[2] || 0; }
  C.y = nen(C.x, C.z);
  // vòng đất mới cho cây đang lớn
  W.plants.forEach((p) => { if (p.rec.moi) p.datMoi = W.datMoi(p.x, p.z, 0.22 * p.s); });
  // tiến trình khi vắng mặt
  const vang = clamp((tg - (S.luc || tg)) / 1000, 0, 3600 * 24);
  W.plants.forEach((p) => { if (p.rec.g < 1) { const L = LOAI_ID[p.id]; p.rec.g = Math.min(1, p.rec.g + vang / (L.gieo || 200) * (p.rec.nuoc > 0.2 ? 1.6 : 1)); p.g = p.rec.g; W.capNhatMa(p); } });
  onResize();
  // vẽ vài khung sau màn chờ để máy biên dịch xong phần tô, vào vườn không bị khựng
  capNhatTroi(1, 0); T.may = 0.25; W.moiTruong(T.gio, T.may, T.mua, T.gioManh, cam.position); tuThe(tmpV, tmpL); cam.position.copy(tmpV); camL.copy(tmpL); cam.lookAt(camL);
  W.renderer.compile(W.scene, cam); await new Promise((r) => setTimeout(r, 0));   // biên dịch sẵn phần tô của mọi khu, đi tới đâu cũng không khựng
  for (let i = 0; i < 2; i++) { W.locCay(1); W.ve(); await new Promise((r) => setTimeout(r, 0)); }
  vach.style.width = '100%';
  ganNut();
  $('taiChu').textContent = 'Khu vườn đã sẵn sàng';
  $('vaoNut').hidden = false; $('taiNho').textContent = moi ? 'Cuộc dạo đầu tiên: chạm vào một cây để làm quen' : 'Vườn vẫn giữ nguyên như lần trước bạn ghé';
  last = performance.now();
  requestAnimationFrame(vong);
}

// ---------- máy quay ----------
const C = {
  mode: 'di', x: MAP.vao.x, z: MAP.vao.z, eye: 1.62, yaw: MAP.vao.yaw, pitch: -0.1, dich: null, y: 0, chay: 0,
  ng: null, ngoi: null, tr: 1, from: { p: new THREE.Vector3(), l: new THREE.Vector3() }
};
const camL = new THREE.Vector3(), camP = new THREE.Vector3(), tmpV = new THREE.Vector3(), tmpL = new THREE.Vector3();
function tuThe(outP, outL) {
  if (C.mode === 'ngam' && C.ng) {
    const n = C.ng, ce = n.c;
    outP.set(ce[0] + Math.sin(n.az) * Math.cos(n.el) * n.d, ce[1] + Math.sin(n.el) * n.d, ce[2] + Math.cos(n.az) * Math.cos(n.el) * n.d);
    const gy = aoD(outP.x, outP.z) < 1 ? MAP.nuoc : cao(outP.x, outP.z); if (outP.y < gy + 0.06) outP.y = gy + 0.06;
    outL.set(ce[0], ce[1], ce[2]);
  } else {
    outP.set(C.x, C.y + C.eye, C.z);
    if (C.mode === 'ngoi' && C.ngoi && C.ngoi.q.du && W.ct) { const g = -W.ct.du * 1.5, y = C.ngoi.q.yaw; outP.x += Math.sin(y) * g; outP.z -= Math.cos(y) * g; outP.y += g * g * 0.3; }   // đung đưa theo xích đu
    outL.set(outP.x + Math.sin(C.yaw) * Math.cos(C.pitch), outP.y + Math.sin(C.pitch), outP.z - Math.cos(C.yaw) * Math.cos(C.pitch));
  }
}
function doiCheDo(m) {
  C.from.p.copy(cam.position); C.from.l.copy(camL);
  C.mode = m; C.tr = 0;
}
function camCapNhat(dt) {
  { const g = nen(C.x, C.z); C.y += (g - C.y) * Math.min(1, dt * (Math.abs(g - C.y) > 1.5 ? 60 : 9)); }
  tuThe(tmpV, tmpL);
  if (C.tr < 1) {
    C.tr = Math.min(1, C.tr + dt / 0.9);
    const e = C.tr < 0.5 ? 4 * C.tr ** 3 : 1 - (-2 * C.tr + 2) ** 3 / 2;
    cam.position.lerpVectors(C.from.p, tmpV, e); camL.lerpVectors(C.from.l, tmpL, e);
  } else { cam.position.copy(tmpV); camL.copy(tmpL); }
  cam.lookAt(camL);
  // dời tâm khung hình sang phần không bị thẻ che
  const w = innerWidth, h = innerHeight, land = w > h;
  const ox = theP && C.mode === 'ngam' ? (land ? Math.min(372, w * 0.44) / 2 : 0) : 0, oy = theP && C.mode === 'ngam' && !land ? Math.min(h * 0.48, ui.the.offsetHeight) * 0.5 : 0;
  C.ox = lerp(C.ox || 0, ox, Math.min(1, dt * 4)); C.oy = lerp(C.oy || 0, oy, Math.min(1, dt * 4));
  if (Math.abs(C.ox) + Math.abs(C.oy) > 0.5) cam.setViewOffset(w, h, C.ox, C.oy, w, h); else if (cam.view) cam.clearViewOffset();
  const fovT = C.mode === 'ngam' ? 42 : 64; cam.fov += (fovT - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix();
}
function diChuyen(dt) {
  if (C.mode !== 'di') return;
  let mx = 0, mz = 0;
  if (keys.has('w') || keys.has('arrowup')) mz += 1; if (keys.has('s') || keys.has('arrowdown')) mz -= 1;
  if (keys.has('a') || keys.has('arrowleft')) mx -= 1; if (keys.has('d') || keys.has('arrowright')) mx += 1;
  const sp = 2.6 * (C.eye < 1 ? 0.6 : 1) * (keys.has('shift') ? 1.7 : 1);
  let vx = 0, vz = 0;
  const cl = Math.hypot(can.x, can.y);
  if (cl > 0.12) { mx = can.x; mz = -can.y; const k = cl > 0.92 ? 1.45 : clamp((cl - 0.12) / 0.62, 0.15, 1); mx *= k / cl; mz *= k / cl; } else if (mx && mz) { mx *= 0.707; mz *= 0.707; }
  if (mx || mz) { C.dich = null; const f = [Math.sin(C.yaw), -Math.cos(C.yaw)], r = [Math.cos(C.yaw), Math.sin(C.yaw)]; vx = (f[0] * mz + r[0] * mx) * sp; vz = (f[1] * mz + r[1] * mx) * sp; }
  else if (C.dich) {
    const dx = C.dich[0] - C.x, dz = C.dich[1] - C.z, d = Math.hypot(dx, dz);
    if (d < 0.08) C.dich = null;
    else { const s = Math.min(sp, d * 2.2 + 0.3); vx = dx / d * s; vz = dz / d * s; const want = Math.atan2(dx, -dz); let dy = ((want - C.yaw + Math.PI * 3) % TAU) - Math.PI; if (d > 1.2) C.yaw += dy * Math.min(1, dt * 1.5); }
  }
  if (vx || vz) {
    const nx = C.x + vx * dt, nz = C.z + vz * dt;
    if (W.diDuoc(nx, nz)) { C.x = nx; C.z = nz; } else if (W.diDuoc(nx, C.z)) C.x = nx; else if (W.diDuoc(C.x, nz)) C.z = nz; else C.dich = null;
    buocDi += Math.hypot(vx, vz) * dt;
  }
}
let buocDi = 0;

function vaoNgam(p) {
  const tree = !!p.tree, s = tree ? 1 : p.s * (0.1 + 0.9 * p.g);
  const H = tree ? p.H : p.H * s;
  const c = [p.x, p.y + H * (tree ? 0.55 : 0.62), p.z];
  let az = Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
  if (!tree && p.heads.length && ['huongduong', 'lan', 'quynh', 'loaken'].includes(p.id)) {
    const h = p.heads[0], ang = p.id === 'huongduong' ? p.yaw + p.st[1] : p.yaw;
    const lx = p.id === 'huongduong' ? 1 : h[0], lz = p.id === 'huongduong' ? 0 : h[2];
    const wx = lx * Math.cos(ang) + lz * Math.sin(ang), wz = -lx * Math.sin(ang) + lz * Math.cos(ang);
    if (Math.hypot(wx, wz) > 0.01) az = Math.atan2(wx, wz) + 0.35;
  }
  const d = tree ? clamp(Math.max(H * 1.5, p.R * 3.1), 4.5, 15) : clamp(Math.max(H, p.R * s * 1.4) * 1.7 + 0.15, 0.4, 5);
  C.ng = { p, c, az, el: tree ? 0.12 : 0.32, d, d0: d };
  if (C.mode !== 'ngam') C.truoc = { x: C.x, z: C.z };
  doiCheDo('ngam'); W.ngamCay(p);
  moThe(p);
  ghiSo(p);
}
function roiNgam() {
  if (C.mode !== 'ngam') return;
  W.ngamCay(null);
  const p = C.ng.p, s = p.tree ? 1 : p.s, a = C.ng.az;
  const dd = (p.tree ? 2.2 : p.R * s + 1.1);
  const x = p.x + Math.sin(a) * dd, z = p.z + Math.cos(a) * dd;
  if (!p.tree && W.diDuoc(x, z)) { C.x = x; C.z = z; } else if (C.truoc) { C.x = C.truoc.x; C.z = C.truoc.z; }
  C.yaw = Math.atan2(p.x - C.x, -(p.z - C.z)); C.pitch = p.tree ? 0.12 : -0.15; C.y = nen(C.x, C.z);
  doiCheDo('di');
  dongThe();
}

// ---------- sổ thực vật ----------
function diem() { let d = 0; LOAI.forEach((l) => { const o = S.so[l.id]; if (o) d += 10 + (o.no ? 5 : 0); }); return d; }
function ghiSo(p) {
  const L = LOAI_ID[p.id]; if (!L) return;
  if (!S.so[L.id]) {
    S.so[L.id] = { thay: Date.now() };
    if (L.gieo) S.hat[L.id] = (S.hat[L.id] || 0) + 2;
    Am.phat('ding'); rung(14);
    bao('Ghi vào sổ: ' + L.ten + (L.gieo ? '. Nhận 2 ' + (L.nam ? 'gói bào tử' : 'hạt giống') : ''), 3400);
    capNhatSoDem(); ghi();
    try { if (window.Scores) Scores.submit('vuonannhien', diem()); } catch (e) {}
  }
}
function capNhatSoDem() { ui.soDem.textContent = Object.keys(S.so).length + '/' + LOAI.length; }

// ---------- trạng thái cây theo giờ, mưa, tay người ----------
const T = { gio: 12, may: 0.2, mua: 0, gioManh: 0.3, gioHuong: 0.3, uot: 0, toc: 1 };
function gioThat() { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
const TROI = { nang: [0.12, 0, 0.25], may: [0.78, 0, 0.4], mua: [0.92, 1, 0.55], gio: [0.35, 0, 1] };
function troiTuNhien(t) {
  const n = (x) => Math.sin(x) * 0.5 + Math.sin(x * 2.3 + 1.7) * 0.3 + Math.sin(x * 5.1 + 0.4) * 0.2;
  const k = t / 1000 / 900;
  const may = clamp(0.35 + 0.45 * n(k), 0.05, 1), mua = clamp((n(k * 0.7 + 11) - 0.55) * 3, 0, 1) * sm(0.5, 0.8, may);
  return [may, mua, clamp(0.25 + 0.35 * n(k * 1.7 + 4) + mua * 0.2, 0.08, 1)];
}
function capNhatTroi(dt, now) {
  if (S.thoiGian === 'that') T.gio = gioThat();
  else { S.gioTay = (S.gioTay + dt / 3600 * T.toc + 24) % 24; T.gio = S.gioTay; }
  const tgt = S.troi === 'tunhien' ? troiTuNhien(Date.now()) : TROI[S.troi];
  const k = Math.min(1, dt * 0.25);
  T.may = lerp(T.may, tgt[0], k); T.mua = lerp(T.mua, tgt[1], k * 0.8); T.gioManh = lerp(T.gioManh, tgt[2], k);
  T.gioHuong += dt * 0.01 * Math.sin(now * 0.00005);
  T.uot = clamp(T.uot + (T.mua > 0.2 ? dt * 0.05 : -dt * 0.004), 0, 1);
  W.U.uWind.value.x = Math.cos(T.gioHuong); W.U.uWind.value.y = Math.sin(T.gioHuong);
  W.U.uWet.value = T.uot;
}
let luot = 0;
function capNhatCay(dt0, now) {
  const nightFold = W.env.dem > 0.6 ? 0.85 : 0;
  const sx = Math.cos((T.gio - 6) / 12 * Math.PI), sz = Math.sin((T.gio - 6) / 12 * Math.PI) * 0.85 + 0.3;
  const day = W.env.sunEl > 0.05;
  luot++;
  for (let i = 0; i < W.plants.length; i++) {
    const p = W.plants[i];
    // cây xa đổi rất chậm: mỗi khung chỉ tính một phần mười sáu số đó
    let dt = dt0; if (p.xa > 32 && p.khoi && !p.vx && !p.vz) { if ((i + luot) & 15) continue; dt = Math.min(0.8, dt0 * 16); }
    const rate = Math.min(1, dt * (T.toc > 1 ? 2 : 0.35));
    const L = LOAI_ID[p.id], r = p.rec;
    // lớn dần
    if (r.g < 1) {
      const sp = (1 + (r.nuoc > 0.2 ? 1.6 : 0) + (T.mua > 0.3 ? 0.6 : 0)) * (T.toc > 1 ? 3 : 1);
      r.g = Math.min(1, r.g + dt / (L.gieo || 200) * sp);
      if (Math.abs(r.g - p.g) > 0.002 || r.g === 1) { p.g = r.g; W.capNhatMa(p); }
      if (r.g >= 1 && p.datMoi) { W.scene.remove(p.datMoi); p.datMoi = null; delete r.moi; }
    }
    if (r.nuoc) r.nuoc = Math.max(0, r.nuoc - dt / 900);
    if (T.mua > 0.3) r.nuoc = Math.min(1, (r.nuoc || 0) + dt * 0.02);
    // nở / khép
    const bud = sm(0.55, 0.9, p.g);
    const o = doMo(L, T.gio, T.mua) * (p.g > 0.82 ? 1 : 0);
    if (!p.khoi) { p.khoi = 1; p.st[0] = o; }
    p.st[0] += (o - p.st[0]) * rate;
    // đầu hoa: nụ nhỏ khi còn non, mất khi bị hái
    let hs = 0.3 + 0.7 * bud;
    if (r.hai) { const t = (now - r.hai) / 1000; hs *= sm(90, 140, t); if (t > 140) delete r.hai; }
    p.st[3] += (hs - p.st[3]) * Math.min(1, dt * 3);
    // kênh g: xấu hổ cụp, cẩm tú cầu đổi màu, hướng dương xoay
    if (p.id === 'xauho') { const tg = p.cham && now - p.cham < 7000 ? 1 : nightFold; p.st[1] += (tg - p.st[1]) * Math.min(1, dt * (tg > p.st[1] ? 9 : 0.5)); }
    else if (p.id === 'camtucau') { const tg = r.ph ?? 0.35; p.st[1] += (tg - p.st[1]) * Math.min(1, dt * 0.25); }
    else if (p.id === 'huongduong') {
      const want = day ? Math.atan2(-sz, sx) : 0;
      let a = ((want - p.yaw + Math.PI * 3) % TAU) - Math.PI; a = clamp(a, -1.5, 1.5);
      p.st[1] += (a - p.st[1]) * Math.min(1, dt * 0.08);
    }
    // bồ công anh: hạt bay rồi mọc lại
    if (p.puff) { let tg = 1; if (r.thoi) { const t = (now - r.thoi) / 1000; tg = t < 1 ? 0 : sm(80, 120, t); if (t > 120) delete r.thoi; } p.st[2] += (tg - p.st[2]) * Math.min(1, dt * (tg < p.st[2] ? 6 : 0.5)); }
    // lò xo rung khi chạm
    const sw = p.sw;
    if (p.vx || p.vz || sw[0] || sw[1]) {
      p.vx = (p.vx || 0) + (-28 * sw[0] - 3.2 * p.vx) * dt; p.vz = (p.vz || 0) + (-28 * sw[1] - 3.2 * p.vz) * dt;
      sw[0] += p.vx * dt; sw[1] += p.vz * dt;
      if (Math.abs(sw[0]) + Math.abs(sw[1]) + Math.abs(p.vx) + Math.abs(p.vz) < 1e-4) { sw[0] = sw[1] = p.vx = p.vz = 0; }
    }
  }
  const dt = dt0;
  for (const t of W.trees) {
    const sw = t.sw;
    if (t.vx || t.vz || sw[0] || sw[1] || sw[2]) {
      t.vx = (t.vx || 0) + (-9 * sw[0] - 1.6 * t.vx) * dt; t.vz = (t.vz || 0) + (-9 * sw[1] - 1.6 * t.vz) * dt;
      sw[0] += t.vx * dt; sw[1] += t.vz * dt; sw[2] = Math.max(0, sw[2] - dt * 0.6);
      if (Math.abs(sw[0]) + Math.abs(sw[1]) + Math.abs(t.vx) + Math.abs(t.vz) + sw[2] < 1e-4) { sw[0] = sw[1] = t.vx = t.vz = sw[2] = 0; }
    }
  }
}

// ---------- việc làm vườn ----------
function viTriDau(p, h) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), k = p.s * (0.1 + 0.9 * p.g); return [p.x + (h[0] * c + h[2] * s) * k, p.y + h[1] * k, p.z + (-h[0] * s + h[2] * c) * k]; }
function cham(p) {
  const dx = p.x - cam.position.x, dz = p.z - cam.position.z, d = Math.hypot(dx, dz) || 1;
  if (p.tree) {
    t_rung(p); return;
  }
  const H = Math.max(0.15, p.H * p.s);
  const imp = 0.9 / H;
  p.vx = (p.vx || 0) + dx / d * imp; p.vz = (p.vz || 0) + dz / d * imp;
  if (p.id === 'xauho') { p.cham = performance.now(); Am.phat('cup'); bao('Lá xấu hổ cụp lại trong chớp mắt'); }
  else if (p.id === 'bocongan' && p.puff) thoi(p);
  else if (p.id === 'oaihuong') { Am.phat('cham'); bao('Mùi oải hương dịu nhẹ toả ra quanh tay'); }
  else if (p.id === 'sen') { Am.phat('cham'); W.giotNuoc(p.x, p.z, 1); }
  else if (p.id === 'lucbinh' || p.id === 'conen') { Am.phat('tom'); W.giotNuoc(p.x, p.z, 1.2); }
  else if (p.id === 'kimho' || p.id === 'taitho') { Am.phat('cup'); bao('Khẽ thôi, gai nhọn lắm'); }
  else if (p.id === 'linhlan' || p.id === 'dalanhuong') { Am.phat('cham'); bao('Hương ' + LOAI_ID[p.id].ten.toLowerCase() + ' thoảng lên rất trong'); }
  else if (LOAI_ID[p.id].nam) { Am.phat('cup'); bao(p.id === 'namda' ? 'Mũ nấm rung nhẹ, đêm xuống sẽ phát sáng' : p.id === 'namtan' ? 'Đẹp nhưng có độc, chỉ ngắm thôi nhé' : 'Bụi bào tử li ti bay ra từ dưới mũ nấm'); }
  else if (p.id === 'sung') { Am.phat('tom'); W.giotNuoc(p.x, p.z, 1.4); }
  else Am.phat('cham');
}
const ROI_CELL = { dao: 0, anhdao: 0, mai: 1, phong: 2, phuongtim: 4, tudang: 4, soi: 5, bachduong: 5, lieu: 5, bachqua: 6, tre: 5, thong: -1, co: -1 };
// Cánh hoa, lá rơi lác đác quanh người chơi khi đứng gần cây đang rụng
let roiT = 0;
function roiTuNhien(dt) {
  roiT -= dt * (0.5 + T.gioManh); if (roiT > 0) return; roiT = 0.35;
  const ds = W.trees.filter((t) => t.xa < 15 && [0, 2, 4, 6].includes(ROI_CELL[t.id])); if (!ds.length) return;
  const t = ds[Math.floor(Math.random() * ds.length)]; W.thaRoi(...W.diemLa(t), ROI_CELL[t.id], 1, 0.6);
}
function t_rung(t) {
  const dx = t.x - cam.position.x, dz = t.z - cam.position.z, d = Math.hypot(dx, dz) || 1;
  rung(10);
  t.vx = (t.vx || 0) + dx / d * 0.25; t.vz = (t.vz || 0) + dz / d * 0.25; t.sw[2] = 1;
  Am.phat('la');
  const cell = ROI_CELL[t.id];
  if (cell >= 0) for (let i = 0; i < 12; i++) W.thaRoi(...W.diemLa(t), cell, 2, 0.8);
  bao({ tre: 'Rặng tre kẽo kẹt đung đưa', phong: 'Lá phong đỏ chao nghiêng rơi xuống', bachqua: 'Một trận mưa lá vàng rơi quanh vai', thong: 'Tán thông rì rào, thoảng mùi nhựa', bachduong: 'Lá bạch dương lao xao như tiếng mưa nhỏ', soi: 'Vài chiếc lá sồi rời cành', lieu: 'Rèm liễu đung đưa trên mặt nước', co: 'Tàu lá cọ va vào nhau lạch xạch' }[t.id] || 'Cánh hoa lả tả bay theo gió');
}
function thoi(p) {
  if (p.rec.thoi || p.st[2] < 0.5 || p.g < 0.9) { bao('Quả cầu hạt chưa kịp mọc lại'); return; }
  p.rec.thoi = performance.now();
  const h = viTriDau(p, p.heads[0]);
  const fx = cam.position.x - p.x, fz = cam.position.z - p.z, fd = Math.hypot(fx, fz) || 1;
  W.thaHat(h[0], h[1], h[2], 90, -fx / fd * 1.2 + W.U.uWind.value.x * 0.5, -fz / fd * 1.2 + W.U.uWind.value.y * 0.5);
  Am.phat('thoi');
  bao('Phù... những chiếc dù nhỏ bay theo gió');
}
function hai(p) {
  if (p.tree) { bao(['tre', 'thong', 'co', 'soi', 'lieu', 'bachduong', 'bachqua', 'phong'].includes(p.id) ? LOAI_ID[p.id].ten + ' không có hoa để hái' : 'Để hoa trên cành cho cả vườn cùng ngắm nhé'); return; }
  const L = LOAI_ID[p.id];
  if (!p.heads.length || L.khong) { bao(L.ten + ' không có hoa để hái'); return; }
  if (p.rec.hai || p.st[3] < 0.7) { bao((L.nam ? 'Nấm' : 'Hoa') + ' đang mọc lại, chờ thêm chút nữa'); return; }
  if (p.g < 0.85) { bao(L.nam ? 'Nấm còn non, chưa hái được' : 'Cây còn non, chưa ra hoa'); return; }
  if (p.st[0] < 0.4 && !p.puff) { bao('Hoa đang khép, hái lúc hoa nở sẽ đẹp hơn'); return; }
  p.rec.hai = performance.now();
  const n = p.heads.length;
  S.gio[L.id] = (S.gio[L.id] || 0) + n;
  let them = '';
  if (L.gieo && Math.random() < 0.45) { S.hat[L.id] = (S.hat[L.id] || 0) + 1; them = '. Rơi ra 1 ' + (L.nam ? 'gói bào tử' : 'hạt giống'); }
  Am.phat('hai'); rung(12);
  const h = viTriDau(p, p.heads[0]);
  const cell = { hong: 0, dao: 0, tulip: 0, sen: 0, lan: 3, quynh: 3, loaken: 3, cuchoami: 3, sung: 3, huongduong: 1, daquy: 1, vantho: 1, muoigio: 0, bocongan: 3, susan: 1, thuytien: 1, linhlan: 3, hoarum: 3, conen: 5, thanhcuc: 4, lupin: 4, phiyen: 4, luuly: 4, nghetay: 4, chuongxanh: 4, dienvi: 4, lucbinh: 4, oaihuong: 4, kimho: 1, taitho: 1, nhadam: 1, thiendieu: 1, namtan: 0, namthong: 5, nammonga: 1, nammuc: 3, namtim: 4, namda: 3 }[L.id] ?? 0;
  W.thaRoi(h[0], h[1], h[2], cell, 4, 0.15);
  bao('Hái ' + n + (L.nam ? ' cây ' : ' bông ') + L.ten.toLowerCase() + ' vào giỏ' + them);
  ghi();
}
// Trồng: hạt giống đang chọn (S.chon) hoặc cây đã bứng (chauChon). Chỗ nào không trồng được thì nói rõ vì sao.
let chauChon = null;
const dangTrong = () => (chauChon ? chauChon.id : S.chon && S.hat[S.chon] > 0 ? S.chon : null);
function xetCho(pt, id) { return Math.hypot(pt.x - C.x, pt.z - C.z) > 8 ? 'xa' : W.xetCho(pt.x, pt.z, id, LOAI_ID[id].noi); }
// chỗ trống ngay trước mặt, gần tâm nhìn nhất; không có thì trả chỗ đầu tiên kèm lý do
function timCho(id) {
  let dau = null;
  for (const [x, y] of [[0, -0.25], [0, -0.42], [0.2, -0.3], [-0.2, -0.3], [0, -0.1], [0.3, -0.45], [-0.3, -0.45], [0, -0.6]]) { const q = W.chonDat(new THREE.Vector2(x, y), 9); if (!q) continue; const k = xetCho(q, id); if (!k) return { q, k }; dau = dau || { q, k }; }
  return dau;
}
let vongT = 0;
function gieo(pt) {
  const id = dangTrong(); if (!id) { moTuiHat(); bao('Chọn một gói hạt trước đã'); return; }
  const L = LOAI_ID[id], k = xetCho(pt, id);
  if (k) { bao(k === 'can' ? L.ten + ' phải trồng dưới nước' : lyDo(k, 1)); rung(20); W.datVong(pt, id, false); vongT = 1.1; return; }
  if (S.cay.length >= 800 || !W.conCho()) { bao('Vườn đã kín chỗ'); return; }
  const x = +pt.x.toFixed(2), z = +pt.z.toFixed(2), doi = chauChon;
  const rec = doi ? Object.assign(doi, { x, z }) : { id, v: Math.floor(Math.random() * (L.nv || 1)), x, z, yaw: +(Math.random() * TAU).toFixed(2), s: +(0.85 + Math.random() * 0.3).toFixed(2), g: 0.02, nuoc: 0, moi: 1 };
  const p = W.themCay(rec); if (!p) return;
  S.cay.push(rec);
  if (!doi) { p.st[0] = 0; p.st[3] = 0.3; S.hat[id]--; } else { S.chau = S.chau.filter((c) => c !== doi); chauChon = S.chau[S.chau.length - 1] || null; }
  if (L.noi !== 'ao') p.datMoi = W.datMoi(p.x, p.z, 0.22 * p.s);
  Am.phat('gieo'); rung(12);
  bao(doi ? 'Đã trồng lại ' + L.ten.toLowerCase() : 'Đã gieo ' + L.ten.toLowerCase() + '. Tưới nước để cây lớn nhanh hơn');
  veTuiHat(); ghi(); nham.t = 0;
}
// Bứng: nhấc cây do người chơi trồng ra khỏi đất. Cây có sẵn của vườn thì ở yên.
const bungDuoc = (p) => !p.tree && !p.moc && !!p.rec.moi && S.cay.includes(p.rec);
function nhacCay(p) { W.boCay(p); W.boDatMoi(p.datMoi); S.cay = S.cay.filter((c) => c !== p.rec); if (nham.p === p) nham.p = null; if (tuoi.theo === p) { tuoi.on = false; tuoi.theo = null; } nham.t = 0; }
function vaoChau(p) { const c = p.rec; nhacCay(p); delete c.hai; delete c.thoi; S.chau.push(c); return c; }
function doiCay(p) {
  const L = LOAI_ID[p.id]; roiNgam(); const c = vaoChau(p); ghi();
  if (dung !== 'gieo') chonDung('gieo'); chauChon = c; S.chon = null; veTuiHat(); Am.phat('hai'); rung(14);
  bao('Đã bứng ' + L.ten.toLowerCase() + '. Chạm lên ' + (L.noi === 'ao' ? 'mặt nước' : 'đất') + ' để trồng lại');
}
function boHan(p) {
  const L = LOAI_ID[p.id], lon = p.g > 0.95; roiNgam(); nhacCay(p); if (lon) S.hat[L.id] = (S.hat[L.id] || 0) + 1;
  Am.phat('hai'); rung(14); bao('Đã bứng bỏ ' + L.ten.toLowerCase() + (lon ? '. Nhận lại 1 ' + (L.nam ? 'gói bào tử' : 'hạt giống') : '')); ghi();
}
// Cây trồng từ trước đang đứng nhầm trên lối đi, đá, công trình: giữ nguyên, chỉ nhắc và cho bứng
let saiCho = null;
const laSai = (p) => { const k = bungDuoc(p) ? W.xetCho(p.x, p.z, p.id, LOAI_ID[p.id].noi, p) : null; return k && k !== 'gan' ? k : null; };
function demSai() { saiCho = W.plants.filter(laSai); return saiCho.length; }
function bungSai() { demSai(); const n = saiCho.length; saiCho.forEach(vaoChau); saiCho = []; ghi(); chauChon = S.chau[S.chau.length - 1] || null; if (chauChon) S.chon = null; veTuiHat(); Am.phat('hai'); rung(14); bao('Đã bứng ' + n + ' cây vào chậu, chọn từng cây để trồng lại'); }
// tưới
const tuoi = { on: false, ndc: new THREE.Vector2(), muc: null, giot: 0 };
function capNhatTuoi(dt) {
  if (!tuoi.on) { Am.tuoi(false); return; }
  let pt = null;
  if (tuoi.nut) { const p = nham.p; if (p) { const k = p.tree ? 1 : p.s; pt = { x: p.x, y: p.y + (p.tree ? 1.2 : p.H * k * 0.5), z: p.z }; } else pt = W.chonDat(new THREE.Vector2(0, -0.3), 12); }
  else if (tuoi.theo) { const p = tuoi.theo, k = p.tree ? 1 : p.s; pt = { x: p.x, y: p.y + (p.tree ? 1.2 : p.H * k * 0.6), z: p.z }; tuoi.theoT -= dt; if (tuoi.theoT < 0) { tuoi.on = false; tuoi.theo = null; } }
  else {
    const hit = W.chonCay(tuoi.ndc, 25), g = W.chonDat(tuoi.ndc, 25);
    if (hit && (!g || hit.t < g.t)) { const p = hit.p, k = p.tree ? 1 : p.s; pt = { x: p.x, y: p.y + (p.tree ? 1.2 : p.H * k * 0.5), z: p.z }; }
    else if (g) pt = g;
  }
  if (!pt) return;
  const f = new THREE.Vector3(); cam.getWorldDirection(f);
  const r = new THREE.Vector3().crossVectors(f, cam.up).normalize();
  const from = cam.position.clone().addScaledVector(f, 0.5).addScaledVector(r, 0.22).add(new THREE.Vector3(0, -0.28, 0));
  W.phunNuoc(from, pt, Math.ceil(dt * 260));
  Am.tuoi(true);
  tuoi.giot -= dt;
  if (aoD(pt.x, pt.z) < 1 && tuoi.giot < 0) { W.giotNuoc(pt.x, pt.z, 0.6); tuoi.giot = 0.5; }
  for (const p of W.plants) {
    if (Math.hypot(p.x - pt.x, p.z - pt.z) < 0.55 + p.R * p.s * 0.5) {
      const truoc = p.rec.nuoc || 0; p.rec.nuoc = Math.min(1, truoc + dt * 0.5);
      if (truoc < 0.6 && p.rec.nuoc >= 0.6) { if (p.id === 'sen') bao('Nước vo tròn thành hạt rồi lăn khỏi lá sen'); else if (p.rec.g < 1) bao(LOAI_ID[p.id].ten + ' đã đủ nước, đang lớn nhanh'); }
      p.vx = (p.vx || 0) + (Math.random() - 0.5) * dt * 0.6; p.vz = (p.vz || 0) + (Math.random() - 0.5) * dt * 0.6;
    }
  }
}

// ---------- thẻ cây (ép tiêu bản) ----------
let theP = null;
function moThe(p) {
  theP = p;
  const L = LOAI_ID[p.id];
  $('theHo').textContent = 'Họ ' + L.ho;
  $('theTen').textContent = L.ten;
  $('theKhoa').textContent = L.khoa;
  $('theMo').textContent = L.mo;
  $('theMeo').textContent = L.meo;
  $('theGoc').textContent = L.goc;
  $('theNhip').textContent = L.nam ? (L.id === 'namda' ? 'Phát sáng về đêm' : 'Mọc quanh năm') : { luon: 'Nở quanh năm', ngay: 'Nở ngày, khép đêm', trua: 'Nở khi nắng lên', dem: 'Chỉ nở về đêm', sang: 'Nở sáng sớm, khép chiều' }[L.nhip];
  const viec = $('theViec'); viec.innerHTML = ''; viec.classList.remove('bung');
  const nut = (t, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (cls) b.className = cls; b.dataset.noScene = ''; b.onclick = fn; viec.appendChild(b); };
  if (p.tree) nut('Rung cành', () => t_rung(p), 'chinh');
  else if (p.id === 'bocongan' && p.puff) nut('Thổi', () => thoi(p), 'chinh');
  else if (p.id === 'xauho') nut('Chạm nhẹ', () => cham(p), 'chinh');
  else nut('Chạm', () => cham(p), 'chinh');
  nut('Tưới', () => { tuoi.on = true; tuoi.theo = p; tuoi.theoT = 2.2; });
  if (!p.tree && p.heads.length && !LOAI_ID[p.id].khong && !(p.id === 'bocongan' && p.puff)) nut(L.nam ? 'Hái nấm' : 'Hái hoa', () => hai(p));
  if (bungDuoc(p)) nut('Bứng cây', () => { viec.innerHTML = ''; viec.classList.add('bung'); nut('Dời chỗ khác', () => doiCay(p), 'chinh'); nut('Bỏ cây', () => boHan(p), 'bo'); nut('Thôi', () => moThe(p)); $('theTrang').textContent = 'Dời sang chỗ khác hay bỏ hẳn cây này?'; });
  if (p.id === 'camtucau') { nut('Bón đất chua', () => { p.rec.ph = 0; Am.phat('gieo'); bao('Đất chua giúp cây hút nhôm, hoa sẽ ngả dần sang xanh lam'); ghi(); }); nut('Rắc vôi', () => { p.rec.ph = 1; Am.phat('gieo'); bao('Đất kiềm giữ nhôm lại trong đất, hoa sẽ ngả dần sang hồng'); ghi(); }); }
  capNhatThe();
  ui.the.scrollTop = 0; ui.the.classList.toggle('rong', innerWidth > innerHeight);
  ui.the.hidden = false; requestAnimationFrame(() => ui.the.classList.add('mo'));
  dongBang();
  document.body.classList.add('dang-ngam');
}
function capNhatThe() {
  if (!theP || $('theViec').classList.contains('bung')) return;
  const p = theP, L = LOAI_ID[p.id], r = p.rec || {};
  let t = nhipChu(L, T.gio, T.mua);
  if (!p.tree) {
    if (p.g < 0.35) t = 'Mầm non đang lớn'; else if (p.g < 0.85) t = L.nam ? 'Đang lớn, sắp bung tán' : 'Đang lớn, sắp ra nụ';
    else if (p.puff && r.thoi) t = 'Quả cầu hạt đang mọc lại';
    else if (p.id === 'bocongan' && !p.puff) t = 'Đang nở vàng';
    else if (r.hai) t = L.nam ? 'Vừa hái, nấm đang mọc lại' : 'Vừa hái, hoa đang mọc lại';
    else if (L.khong) t = L.khong;
    if (p.id === 'xauho') t = p.st[1] > 0.5 ? (W.env.dem > 0.6 ? 'Lá đang ngủ' : 'Lá đang cụp') : 'Lá đang xoè';
    const n = r.nuoc || 0;
    t += n > 0.6 ? ' · Đủ nước' : n > 0.2 ? ' · Đất còn ẩm' : '';
    if (p.g < 1) t += ' · Lớn được ' + Math.floor(p.g * 100) + '%';
    if (saiCho && saiCho.includes(p)) t += ' · Đang trồng sai chỗ';
  }
  $('theTrang').textContent = t;
  const o = S.so[L.id];
  if (o && !o.no && !p.tree && p.st[0] > 0.85 && p.g > 0.95 && !r.hai && p.heads.length && !L.khong) { o.no = 1; ghi(); bao('Đã ngắm ' + L.ten.toLowerCase() + (L.nam ? ' lúc bung tán' : ' lúc nở rộ')); try { if (window.Scores) Scores.submit('vuonannhien', diem()); } catch (e) {} }
}
function dongThe() { theP = null; ui.the.classList.remove('mo'); setTimeout(() => { if (!theP) ui.the.hidden = true; }, 300); document.body.classList.remove('dang-ngam'); }

// ---------- túi hạt ----------
function moTuiHat() { veTuiHat(); ui.tuiHat.hidden = false; }
function veTuiHat() {
  const box = $('tuiDs'); box.innerHTML = '';
  const co = LOAI.filter((l) => l.gieo && S.hat[l.id] > 0);
  const sai = demSai(); $('tuiTrong').hidden = co.length + S.chau.length + sai > 0;
  if (sai) { const b = document.createElement('button'); b.type = 'button'; b.className = 'goi sai'; b.dataset.noScene = ''; b.innerHTML = '<b></b><small>Bứng vào chậu</small>'; b.querySelector('b').textContent = sai + ' cây sai chỗ'; b.onclick = bungSai; box.appendChild(b); }
  S.chau.forEach((c) => {
    const l = LOAI_ID[c.id], b = document.createElement('button'); b.type = 'button'; b.className = 'goi chau' + (chauChon === c ? ' chon' : ''); b.dataset.noScene = '';
    b.innerHTML = '<span class="ve" style="--h:' + (l.i * 137.5 % 360) + '"></span><b></b><small></small>'; b.querySelector('b').textContent = l.ten; b.querySelector('small').textContent = 'Đã bứng' + (l.noi === 'ao' ? ' · trồng dưới nước' : '');
    b.onclick = () => { chauChon = c; S.chon = null; veTuiHat(); nham.t = 0; bao('Chạm lên ' + (l.noi === 'ao' ? 'mặt nước' : 'đất') + ' để trồng lại ' + l.ten.toLowerCase()); };
    box.appendChild(b);
  });
  co.forEach((l) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'goi' + (S.chon === l.id && !chauChon ? ' chon' : ''); b.dataset.noScene = '';
    b.innerHTML = '<span class="ve" style="--h:' + (l.i * 137.5 % 360) + '"></span><b></b><small></small>';
    b.querySelector('b').textContent = l.ten; b.querySelector('small').textContent = '× ' + S.hat[l.id] + (l.noi === 'ao' ? ' · trồng dưới ao' : '');
    b.onclick = () => { S.chon = l.id; chauChon = null; nham.t = 0; veTuiHat(); bao('Chạm lên ' + (l.noi === 'ao' ? 'mặt ao' : 'đất') + ' để gieo ' + l.ten.toLowerCase()); };
    box.appendChild(b);
  });
  if (S.chon && !(S.hat[S.chon] > 0)) S.chon = null;
}

// ---------- sổ ----------
const anhCache = {};
let soKhu = null, soLuot = 0;
function anhLoai(L, im) {
  if (anhCache[L.id]) { im.src = anhCache[L.id]; return; }
  const c = document.createElement('canvas'); c.width = 208; c.height = 260;
  W.anhSo(L.id, 0, c); onResize();
  im.src = anhCache[L.id] = c.toDataURL('image/webp', 0.88);
}
const demKhu = (id) => { const l = LOAI.filter((q) => q.khu === id); return [l.filter((q) => S.so[q.id]).length, l.length]; };
function moSo() {
  const k = khuO(C.x, C.z); soKhu = soKhu || (k ? k.id : 'vuon');
  if (k && !demKhu(soKhu)[1]) soKhu = k.id;
  veSo(); ui.soBang.hidden = false; document.body.classList.add('mo-bang');
}
function veSo() {
  const tab = $('soKhu'); tab.innerHTML = '';
  MAP.khu.forEach((k) => {
    const b = document.createElement('button'), [a, n] = demKhu(k.id); b.type = 'button'; b.dataset.noScene = ''; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k.id === soKhu ? 'true' : 'false');
    const t = document.createElement('b'), d = document.createElement('small'); t.textContent = S.vung[k.id] ? k.ten : 'Khu chưa ghé'; d.textContent = a + '/' + n; b.append(t, d); if (a === n) b.classList.add('du');
    b.onclick = () => { soKhu = k.id; veSo(); }; tab.appendChild(b);
  });
  const chon = tab.querySelector('[aria-selected=true]'); if (chon) requestAnimationFrame(() => tab.scrollTo({ left: chon.offsetLeft - (tab.clientWidth - chon.offsetWidth) / 2 }));
  const ds = $('soDs'), luotNay = ++soLuot, cho = []; ds.innerHTML = ''; ds.parentNode.scrollTop = 0;
  LOAI.filter((l) => l.khu === soKhu).forEach((L) => {
    const o = S.so[L.id], li = document.createElement('li'); li.className = o ? 'co' : 'chua';
    const them = (tag, t, cls) => { const e = document.createElement(tag); e.textContent = t; if (cls) e.className = cls; li.appendChild(e); };
    if (o) {
      const im = document.createElement('img'); im.alt = L.ten; im.width = 104; im.height = 130; im.decoding = 'async'; li.appendChild(im); cho.push([L, im]);
      them('b', L.ten); them('i', L.khoa);
      const parts = []; if (o.no) parts.push(L.nam ? 'Đã ngắm lúc bung tán' : 'Đã ngắm lúc nở'); if (S.gio[L.id]) parts.push('Đã hái ' + S.gio[L.id]); if (S.hat[L.id]) parts.push(S.hat[L.id] + (L.nam ? ' bào tử' : ' hạt')); them('small', parts.join(' · ') || 'Đã ghi vào sổ');
    } else { them('span', '?', 'an'); them('b', 'Chưa gặp'); them('small', 'Gợi ý: ' + L.goi); }
    ds.appendChild(li);
  });
  // mỗi khung vẽ một ảnh để lướt sổ không bị khựng
  const buoc = () => { if (luotNay !== soLuot || ui.soBang.hidden && !cho.length) return; const c = cho.shift(); if (!c) return; try { anhLoai(c[0], c[1]); } catch (e) {} requestAnimationFrame(buoc); }; requestAnimationFrame(buoc);
  $('soTong').textContent = Object.keys(S.so).length + ' trên ' + LOAI.length + ' loài';
}
function dongSo() { ui.soBang.hidden = true; soLuot++; document.body.classList.remove('mo-bang'); }

// ---------- bản đồ ----------
const BAN_R = 130, banX = (v) => (v + BAN_R) / (2 * BAN_R);
let banNen = null;
function veBanNen() {
  const S0 = 720, cv = document.createElement('canvas'); cv.width = cv.height = S0; const c = cv.getContext('2d'), P = (v) => banX(v) * S0, k = S0 / (2 * BAN_R), n = 240, im = document.createElement('canvas'); im.width = im.height = n; const g = im.getContext('2d'), d = g.createImageData(n, n);
  const mau = { dong: [214, 206, 132], doi: [196, 184, 214], rung: [142, 170, 122], ho: [180, 200, 148], thu: [226, 192, 116], anhdao: [238, 206, 206], da: [218, 200, 168], vuon: [186, 208, 142], coi: [226, 210, 128], phetich: [204, 198, 176], trai: [206, 216, 158], nam: [128, 150, 112], thonggia: [120, 156, 128] };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n * 2 * BAN_R - BAN_R, z = (j + 0.5) / n * 2 * BAN_R - BAN_R, o = (j * n + i) * 4; let q = [192, 204, 156];
    for (const kh of MAP.khu) { const e = sm(1.15, 0.6, Math.hypot(x - kh.x, z - kh.z) / kh.r); q = q.map((v, t) => lerp(v, mau[kh.id][t], e)); }
    const doc = clamp((cao(x + 1.2, z + 1.2) - cao(x - 1.2, z - 1.2)) * 0.16, -0.22, 0.22), a = aoD(x, z); if (a < 1) q = [134, 176, 190]; else q = q.map((v) => v * (1 - doc)); if (a >= 1 && a < 1.08) q = q.map((v) => v * 0.84);
    d.data.set([q[0], q[1], q[2], sm(1.02, 0.94, Math.hypot(x, z) / 126) * 255], o);
  }
  g.putImageData(d, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, S0, S0);
  c.lineCap = c.lineJoin = 'round'; for (const [w, m] of [[2.5, 'rgba(110,84,50,.55)'], [1.7, '#efe2c2']]) { c.strokeStyle = m; c.lineWidth = w * k; [MAP.loi, ...DUONG.map((q) => q[1])].forEach((L) => { c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(P(p[0]), P(p[1])) : c.moveTo(P(p[0]), P(p[1])))); c.stroke(); }); }
  MAP.cau.forEach((b) => { c.save(); c.translate(P(b.x), P(b.z)); c.rotate(b.a); c.fillStyle = '#8a6240'; c.fillRect(-b.l * k, -1.3 * k, 2 * b.l * k, 2.6 * k); c.restore(); });
  const mc = { soi: '#5f8a42', bachduong: '#8fb457', thong: '#3f6d48', bachqua: '#e0b02a', phong: '#c8452a', anhdao: '#f2a8be', dao: '#f08fae', mai: '#f2c22a', phuongtim: '#8d74d6', tudang: '#a48ae4', lieu: '#a4bc52', tre: '#7a9a3a', co: '#5a8a50' };
  W.trees.forEach((t) => { const x = P(t.x), y = P(t.z), r0 = Math.max(4, t.R * k * 0.72); c.fillStyle = 'rgba(40,50,24,.28)'; c.beginPath(); c.arc(x + 1.5, y + 2.2, r0, 0, TAU); c.fill(); c.fillStyle = mc[t.id]; c.beginPath(); c.arc(x, y, r0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(x - r0 * 0.25, y - r0 * 0.3, r0 * 0.5, 0, TAU); c.fill(); });
  // công trình: mái nhà nhỏ, cối xay có cánh, đài phun nước hình tròn
  MAP.ct.forEach((q) => {
    const co = { coixay: 9, nhago: 9, nhakinh: 9, guong: 7, daiphun: 7, gieng: 5, congda: 6, luatrai: 5 }[q.id]; if (!co) return; c.save(); c.translate(P(q.x), P(q.z)); c.strokeStyle = '#fff6e0'; c.lineWidth = 2; c.fillStyle = { nhakinh: '#a9d4cc', daiphun: '#86b6c4', gieng: '#8f897d', congda: '#8f897d', luatrai: '#e0762e' }[q.id] || '#8a4c3a';
    c.beginPath(); if (['daiphun', 'gieng', 'luatrai'].includes(q.id)) c.arc(0, 0, co, 0, TAU); else { c.moveTo(-co, 1); c.lineTo(0, -co); c.lineTo(co, 1); c.lineTo(co * 0.75, 1); c.lineTo(co * 0.75, co * 0.9); c.lineTo(-co * 0.75, co * 0.9); c.lineTo(-co * 0.75, 1); c.closePath(); } c.stroke(); c.fill();
    if (q.id === 'coixay') { c.strokeStyle = '#6a4a32'; c.lineWidth = 2.4; c.beginPath(); for (const e of [0.6, 2.17]) { c.moveTo(-Math.cos(e) * 14, -3 - Math.sin(e) * 14); c.lineTo(Math.cos(e) * 14, -3 + Math.sin(e) * 14); } c.stroke(); } c.restore();
  });
  c.fillStyle = '#7a5236'; c.beginPath(); c.arc(P(MAP.chong.x), P(MAP.chong.z), 3 * k, 0, TAU); c.fill(); c.strokeStyle = '#4f3423'; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(P(MAP.chong.x), P(MAP.chong.z)); c.lineTo(P(MAP.chong.x) + Math.cos(a) * 3 * k, P(MAP.chong.z) + Math.sin(a) * 3 * k); c.stroke(); }
  return cv;
}
// Điểm trên lối đi gần tâm khu nhất, để tới nơi là đứng trên đường và nhìn vào khu
function cuaKhu(k) { let b = 1e9, q = [k.x, k.z]; const xet = (x, z) => { const d = Math.abs(Math.hypot(x - k.x, z - k.z) - Math.min(9, k.r * 0.4)); if (d < b && W.diDuoc(x, z)) { b = d; q = [x, z]; } }; (k.id === 'vuon' ? [MAP.loi.slice(0, 2)] : DUONG.map((d) => d[1])).forEach((L) => { for (let i = 0; i < L.length - 1; i++) for (let t = 0; t < 1; t += 0.2) xet(lerp(L[i][0], L[i + 1][0], t), lerp(L[i][1], L[i + 1][1], t)); }); return q; }
function moBan() {
  if (!banNen) banNen = veBanNen();
  const cv = $('banVe'), c = cv.getContext('2d'), P = (v) => banX(v) * 720; c.clearRect(0, 0, 720, 720); c.drawImage(banNen, 0, 0);
  const nhan = $('banNhan'); nhan.innerHTML = ''; let da = 0;
  MAP.khu.forEach((k) => {
    const co = !!S.vung[k.id]; if (co) da++;
    else { const g = c.createRadialGradient(P(k.x), P(k.z), 0, P(k.x), P(k.z), k.r * 1.25 * 360 / BAN_R); g.addColorStop(0, 'rgba(243,236,218,.97)'); g.addColorStop(0.72, 'rgba(243,236,218,.93)'); g.addColorStop(1, 'rgba(243,236,218,0)'); c.fillStyle = g; c.fillRect(0, 0, 720, 720); }
    const b = document.createElement('button'), [a, n] = demKhu(k.id); b.type = 'button'; b.dataset.noScene = ''; b.style.left = banX(k.x) * 100 + '%'; b.style.top = banX(k.z) * 100 + '%'; b.className = co ? '' : 'an'; b.disabled = !co;
    const t = document.createElement('b'), s2 = document.createElement('small'); t.textContent = co ? k.ten : '?'; s2.textContent = !co ? 'Chưa ghé' : n ? a + '/' + n + ' loài' : 'Đã ghé'; b.append(t, s2); b.setAttribute('aria-label', co ? 'Tới ' + k.ten : 'Khu chưa ghé');
    b.onclick = () => denKhu(k); nhan.appendChild(b);
  });
  demSai(); saiCho.forEach((p) => { c.fillStyle = '#d9472b'; c.strokeStyle = '#fffaf0'; c.lineWidth = 2.5; c.beginPath(); c.arc(P(p.x), P(p.z), 7, 0, TAU); c.fill(); c.stroke(); });
  $('banTong').textContent = (saiCho.length ? saiCho.length + ' cây sai chỗ (chấm đỏ) · ' : '') + 'Đã ghé ' + da + ' trên ' + MAP.khu.length + ' khu';
  capNhatToi(); dongBang(); ui.banDo.hidden = false; Am.phat('sach');
}
function capNhatToi() { const e = $('banToi'); e.style.left = clamp(banX(C.x), 0.02, 0.98) * 100 + '%'; e.style.top = clamp(banX(C.z), 0.02, 0.98) * 100 + '%'; e.style.transform = 'translate(-50%,-50%) rotate(' + (C.yaw * 180 / Math.PI) + 'deg)'; }
function denKhu(k) {
  ui.banDo.hidden = true; if (C.mode === 'ngam') roiNgam(); if (C.mode === 'ngoi') dungDay(); $('toi').classList.add('hien'); Am.phat('la');
  setTimeout(() => { const q = cuaKhu(k); C.x = q[0]; C.z = q[1]; C.y = nen(C.x, C.z); C.dich = null; C.yaw = Math.atan2(k.x - C.x, -(k.z - C.z)); if (Math.hypot(k.x - C.x, k.z - C.z) < 1) C.yaw = 0; C.pitch = -0.08; C.eye = 1.62; doiCheDo('di'); C.tr = 1; vungNay = null; setTimeout(() => $('toi').classList.remove('hien'), 160); }, 380);
}
// Vào một khu: hiện tên, lần đầu thì đánh dấu lên bản đồ
let vungNay = null, khuT = 0;
function xetKhu() {
  const k = khuO(C.x, C.z); if (!k || k.id === vungNay || C.mode === 'ngam') return; vungNay = k.id;
  const moiGhe = !S.vung[k.id]; if (moiGhe) { S.vung[k.id] = 1; Am.phat('ding'); rung(14); ghi(); }
  ui.khuTen.querySelector('b').textContent = k.ten; ui.khuTen.querySelector('span').textContent = moiGhe || !demKhu(k.id)[1] ? k.mo : demKhu(k.id).join('/') + ' loài đã ghi vào sổ';
  ui.khuTen.classList.add('hien'); clearTimeout(khuT); khuT = setTimeout(() => ui.khuTen.classList.remove('hien'), 3200);
}

// ---------- bảng trời ----------
function veTroi() {
  document.querySelectorAll('#troiBang [data-troi]').forEach((b) => b.classList.toggle('chon', b.dataset.troi === S.troi));
  document.querySelectorAll('#troiBang [data-tg]').forEach((b) => b.classList.toggle('chon', b.dataset.tg === S.thoiGian));
  document.querySelectorAll('#troiBang [data-cl]').forEach((b) => b.classList.toggle('chon', b.dataset.cl === CL));
  $('gioTruot').value = T.gio.toFixed(2);
}
const icoTroi = {
  nang: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  dem: '<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/>',
  may: '<path d="M7 18.5h10.2a3.8 3.8 0 0 0 .4-7.6 5.4 5.4 0 0 0-10.5 1.2A3.2 3.2 0 0 0 7 18.5z"/>',
  mua: '<path d="M7 14.5h10.2a3.8 3.8 0 0 0 .4-7.6 5.4 5.4 0 0 0-10.5 1.2A3.2 3.2 0 0 0 7 14.5z"/><path d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>',
  gio: '<path d="M3 9h11.5a2.8 2.8 0 1 0-2.8-2.8M3 13.5h15a2.8 2.8 0 1 1-2.8 2.8M3 18h7"/>'
};
let troiCu = '';
function capNhatDongHo() {
  const h = Math.floor(T.gio), m = Math.floor((T.gio - h) * 60);
  ui.gio.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  const k = T.mua > 0.35 ? 'mua' : T.gioManh > 0.7 ? 'gio' : T.may > 0.6 ? 'may' : W.env.dem > 0.5 ? 'dem' : 'nang';
  const chu = { mua: 'Mưa rơi', gio: 'Gió lộng', may: 'Nhiều mây', dem: T.may > 0.4 ? 'Đêm mây' : 'Đêm trong', nang: W.env.sunEl < 0.25 ? (T.gio < 12 ? 'Bình minh' : 'Hoàng hôn') : 'Nắng nhẹ' }[k];
  if (k + chu !== troiCu) { troiCu = k + chu; ui.troiIco.innerHTML = icoTroi[k]; ui.troiChu.textContent = chu; }
}

// ---------- nhập liệu ----------
let dung = 'tay';
const keys = new Set();
const ptrs = new Map();
const can = { x: 0, y: 0, id: null };
let keo = null, pinch = null;
function dongBang() { ui.troiBang.hidden = true; ui.banDo.hidden = true; $('troiNut').setAttribute('aria-expanded', 'false'); }
function ndcOf(e) { const r = canvas.getBoundingClientRect(); return new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }

// Cần gạt: đẩy nhẹ là thong thả, đẩy hết là chạy bộ
function ganCan() {
  const nut = ui.can.firstElementChild;
  const dat = (e) => {
    const r = ui.can.getBoundingClientRect(), R = r.width * 0.36; let x = (e.clientX - r.left - r.width / 2) / R, y = (e.clientY - r.top - r.height / 2) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    can.x = x; can.y = y; nut.style.transform = 'translate(' + x * R + 'px,' + y * R + 'px)'; ui.can.classList.toggle('het', l > 0.92);
  };
  const tha = (e) => { if (e.pointerId !== can.id) return; can.id = null; can.x = can.y = 0; nut.style.transform = ''; ui.can.classList.remove('giu', 'het'); };
  ui.can.addEventListener('pointerdown', (e) => { if (can.id !== null) return; e.preventDefault(); can.id = e.pointerId; try { ui.can.setPointerCapture(e.pointerId); } catch (x) {} ui.can.classList.add('giu'); if (C.mode === 'ngoi') dungDay(); dongBang(); dat(e); anGoiY(); });
  ui.can.addEventListener('pointermove', (e) => { if (e.pointerId === can.id) dat(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => ui.can.addEventListener(n, tha));
}
// Nút tròn: làm việc của dụng cụ đang cầm với cây ở ngay trước mặt
const ICO = {}; document.querySelectorAll('#dai [data-dung]').forEach((b) => { ICO[b.dataset.dung] = b.querySelector('svg').outerHTML; });
ICO.tay = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3.500 16S8 8 16 8s12.500 8 12.500 8S24 24 16 24 3.500 16 3.500 16z"/><circle cx="16" cy="16" r="3.800"/></svg>';
const nham = { p: null, t: 0 };
let lamCu = '';
function timNham(dt) {
  if (vongT > 0) vongT -= dt;
  nham.t -= dt; if (nham.t > 0) return; nham.t = 0.14;
  let best = null, bs = 1e9;
  if (C.mode === 'di') {
    const fx = Math.sin(C.yaw), fz = -Math.cos(C.yaw);
    const xet = (p, tam, R) => { const dx = p.x - C.x, dz = p.z - C.z, d = Math.hypot(dx, dz); if (d - R > tam) return; const c = (dx * fx + dz * fz) / (d || 1); if (c < 0.62 && d > 0.5) return; const k = Math.max(0, d - R) + (1 - c) * 5 - (p === nham.p ? 0.25 : 0); if (k < bs) { bs = k; best = p; } };
    for (const p of W.plants) if (p.xa < 6) xet(p, 2.7, Math.min(0.5, p.R * p.s * 0.5));
    if (!best || bs > 1.6) for (const t of W.trees) if (t.xa < 9) xet(t, 4.2, 0.5);
  }
  nham.p = best;
  let chu = '', cam_ = false; const dang = C.mode === 'di';
  if (dang && dung === 'tay' && best) chu = LOAI_ID[best.id].ten;
  else if (dang && dung === 'tuoi') chu = 'Giữ để tưới';
  else if (dang && dung === 'hai' && best && !best.tree) chu = 'Hái ' + LOAI_ID[best.id].ten.toLowerCase();
  else if (dang && dung === 'gieo' && dangTrong()) { const id = dangTrong(), t = timCho(id); if (vongT <= 0) W.datVong(t && t.q, id, t && !t.k); cam_ = !t || !!t.k; chu = !t ? 'Nhìn xuống đất' : t.k ? lyDo(t.k) : chauChon ? 'Trồng xuống' : 'Gieo xuống'; }
  if (!(dang && dung === 'gieo' && dangTrong())) W.datVong(null);
  const key = dung + chu; if (key === lamCu) return; lamCu = key;
  ui.lam.classList.toggle('hien', !!chu); ui.lam.classList.toggle('cam', cam_);
  if (chu) { ui.lam.querySelector('.ic').innerHTML = ICO[dung]; ui.lam.querySelector('b').textContent = chu; ui.lam.setAttribute('aria-label', dung === 'tay' ? 'Ngắm ' + chu : chu); }
}
function lamViec() {
  if (dung === 'tay') { if (nham.p) { rung(8); vaoNgam(nham.p); } }
  else if (dung === 'hai') { if (nham.p) hai(nham.p); }
  else if (dung === 'gieo') { const id = dangTrong(), t = id && timCho(id); if (!id) gieo(); else if (t) gieo(t.q); else bao('Nhìn xuống đất một chút để trồng'); }
}
let gheGan = null;
function ganNut() {
  canvas.addEventListener('pointerdown', (e) => {
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
    if (e.pointerType !== 'mouse') document.body.classList.add('cham-tay');
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; keo = null; tuoi.on = false; return; }
    keo = { id: e.pointerId, moved: 0 };
    if (dung === 'tuoi' && C.mode !== 'anh') { tuoi.on = true; tuoi.theo = null; tuoi.nut = false; tuoi.ndc.copy(ndcOf(e)); }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); thuPhong(pinch.d / Math.max(1, d)); pinch.d = d; return; }
    if (!keo || keo.id !== e.pointerId) return;
    keo.moved += Math.abs(dx) + Math.abs(dy);
    if (dung === 'tuoi' && tuoi.on && !tuoi.theo && !tuoi.nut) { tuoi.ndc.copy(ndcOf(e)); return; }
    if (keo.moved < 6) return;
    const k = 0.0052 * (cam.fov / 64) * (e.pointerType === 'mouse' ? 1 : 1.12);
    if (C.mode === 'ngam') { C.ng.az -= dx * k * 1.2; C.ng.el = clamp(C.ng.el + dy * k, -0.15, 1.35); }
    else { C.yaw += dx * k; C.pitch = clamp(C.pitch - dy * k, -1.25, 1.1); }   // kéo về phía nào thì nhìn về phía đó
  });
  const len = (e) => {
    const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
    if (pinch) { if (ptrs.size < 2) pinch = null; return; }
    if (!p || !keo || keo.id !== e.pointerId) return;
    const tap = keo.moved < 10 && performance.now() - p.t < 450;
    keo = null;
    if (dung === 'tuoi') { if (!tuoi.theo && !tuoi.nut) tuoi.on = false; return; }
    if (tap && e.type === 'pointerup') cham_(ndcOf(e));
  };
  canvas.addEventListener('pointerup', len); canvas.addEventListener('pointercancel', len);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); thuPhong(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  ganCan();
  const tuoiNut = (e) => { if (dung !== 'tuoi') return; e.preventDefault(); try { ui.lam.setPointerCapture(e.pointerId); } catch (x) {} tuoi.on = true; tuoi.nut = true; tuoi.theo = null; ui.lam.classList.add('giu'); };
  const thoiTuoi = () => { if (tuoi.nut) { tuoi.on = false; tuoi.nut = false; } ui.lam.classList.remove('giu'); };
  ui.lam.addEventListener('pointerdown', tuoiNut);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => ui.lam.addEventListener(n, thoiTuoi));
  ui.lam.addEventListener('contextmenu', (e) => e.preventDefault());
  ui.lam.onclick = lamViec;
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || document.body.dataset.pha === 'mo') return;
    const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; keys.add(k);
    if (k === 'escape') { if (!ui.soBang.hidden) dongSo(); else if (!ui.banDo.hidden || !ui.troiBang.hidden) dongBang(); else if (C.mode === 'ngam') roiNgam(); else if (C.mode === 'ngoi') dungDay(); else if (dung !== 'tay') chonDung('tay'); }
    if (e.repeat) return;
    const tool = ['tay', 'tuoi', 'hai', 'gieo', 'anh'][+k - 1]; if (tool) chonDung(tool);
    if (k === 'm') { if (ui.banDo.hidden) moBan(); else dongBang(); }
    if (k === 'e' && C.mode === 'di') { if (dung === 'tuoi') { tuoi.on = true; tuoi.nut = true; tuoi.theo = null; } else lamViec(); } else if (k === 'e' && C.mode === 'ngam') roiNgam();
    if (C.mode === 'ngoi' && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) dungDay();
  });
  addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); keys.delete(k); if (k === 'e') thoiTuoi(); });
  addEventListener('blur', () => { keys.clear(); thoiTuoi(); });
  addEventListener('resize', onResize);
  document.querySelectorAll('#dai [data-dung]').forEach((b) => b.addEventListener('click', () => { rung(6); chonDung(b.dataset.dung); }));
  $('theDong').onclick = roiNgam;
  // thẻ cây: vuốt lên xem đủ, vuốt xuống thu lại rồi đi tiếp
  const the = ui.the; let vuot = null;
  const mo = (v) => { the.classList.toggle('rong', v); if (!v) the.scrollTop = 0; $('theKeo').setAttribute('aria-label', v ? 'Thu gọn thẻ' : 'Mở rộng thẻ'); };
  $('theKeo').onclick = () => mo(!the.classList.contains('rong'));
  the.addEventListener('pointerdown', (e) => { if (!e.target.closest('#theViec,#theDong')) vuot = { y: e.clientY, top: the.scrollTop }; });
  the.addEventListener('pointerup', (e) => { if (!vuot || innerWidth > innerHeight) { vuot = null; return; } const d = e.clientY - vuot.y; if (d < -28) mo(true); else if (d > 40 && vuot.top <= 0) { if (the.classList.contains('rong')) mo(false); else roiNgam(); } vuot = null; });
  the.addEventListener('pointercancel', () => { vuot = null; });
  $('soNut').onclick = () => { Am.phat('sach'); dongBang(); moSo(); };
  $('soDong').onclick = dongSo;
  ui.soBang.addEventListener('click', (e) => { if (e.target === ui.soBang) dongSo(); });
  $('tuiDong').onclick = () => { ui.tuiHat.hidden = true; if (dung === 'gieo') chonDung('tay'); };
  $('troiNut').onclick = () => { const m = ui.troiBang.hidden; dongBang(); ui.troiBang.hidden = !m; $('troiNut').setAttribute('aria-expanded', m ? 'true' : 'false'); veTroi(); };
  $('troiDong').onclick = dongBang;
  $('banNut').onclick = () => { if (ui.banDo.hidden) moBan(); else dongBang(); };
  $('banDong').onclick = dongBang;
  document.querySelectorAll('#troiBang [data-troi]').forEach((b) => b.onclick = () => { S.troi = b.dataset.troi; veTroi(); ghi(); });
  document.querySelectorAll('#troiBang [data-tg]').forEach((b) => b.onclick = () => { S.thoiGian = b.dataset.tg; if (S.thoiGian !== 'that') S.gioTay = T.gio; T.toc = S.thoiGian === 'nhanh' ? 120 : 1; veTroi(); ghi(); });
  document.querySelectorAll('#troiBang [data-cl]').forEach((b) => b.onclick = () => { if (b.dataset.cl === CL) return; S.cl = b.dataset.cl; ghi(); location.reload(); });
  const tm = $('toanMan'), goc = document.documentElement;
  if (goc.requestFullscreen && document.fullscreenEnabled) { tm.hidden = false; tm.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else goc.requestFullscreen().catch(() => bao('Máy này chưa cho mở toàn màn hình')); }; document.addEventListener('fullscreenchange', () => tm.classList.toggle('chon', !!document.fullscreenElement)); }
  $('gioTruot').addEventListener('input', (e) => { if (S.thoiGian === 'that') { S.thoiGian = 'tay'; T.toc = 1; } S.gioTay = +e.target.value; T.gio = S.gioTay; veTroi(); });
  $('gioTruot').addEventListener('change', ghi);
  $('amNut').onclick = () => { S.am = !S.am; Am.bat(S.am); $('amNut').setAttribute('aria-pressed', S.am ? 'true' : 'false'); ghi(); };
  $('amNut').setAttribute('aria-pressed', S.am ? 'true' : 'false');
  $('chupNut').onclick = chup;
  $('anhThoat').onclick = () => chonDung('tay');
  $('ngoiNut').onclick = () => { if (C.mode === 'ngoi') dungDay(); else if (gheGan) ngoiGhe(gheGan); };
  $('vaoNut').onclick = () => {
    Am.batDau(); Am.bat(S.am);
    document.body.dataset.pha = 'choi'; demVao = 0;
    setTimeout(() => { $('mo').hidden = true; }, 900);
    chonDung('tay');
    const sai = demSai(); if (sai) setTimeout(() => bao(sai + ' cây đang trồng sai chỗ. Mở Gieo để bứng lên trồng lại', 5200), S.moi2 ? 600 : 5200);
    if (!moi && !S.moi2) bao('Vườn đã mở rộng ra mười ba khu, xem trên bản đồ nhé', 4600);
    S.moi2 = 1; ghi();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) ghi(); });
  addEventListener('pagehide', ghi);
  if (CHAM_TAY) document.body.classList.add('cham-tay');
  capNhatSoDem();
  chonDung('tay');
}
function thuPhong(f) {
  if (C.mode === 'ngam') { const n = C.ng; n.d = clamp(n.d * f, Math.max(0.16, n.d0 * 0.28), n.d0 * 2.6); }
  else if (C.mode === 'di' || C.mode === 'ngoi') { C.eye = clamp(C.eye * (f > 1 ? 1.04 : 0.96), C.mode === 'ngoi' ? 0.9 : 0.32, C.mode === 'ngoi' ? 1.2 : 1.7); }
}
const GOIY = {
  tay: ['Đẩy cần gạt để đi, kéo màn hình để nhìn quanh', 'WASD để đi, giữ Shift để chạy, kéo chuột để nhìn quanh'],
  tuoi: ['Giữ ngón tay lên chỗ cần tưới', 'Giữ chuột lên chỗ cần tưới'],
  hai: ['Chạm vào khóm hoa đang nở để hái', 'Bấm vào khóm hoa đang nở để hái'],
  gieo: ['Chọn gói hạt rồi chạm lên đất, chạm cây đã trồng để bứng', 'Chọn gói hạt rồi bấm lên đất, bấm cây đã trồng để bứng'],
  anh: ['', '']
};
let goiT = 0;
function anGoiY() { clearTimeout(goiT); goiT = setTimeout(() => ui.goiY.classList.remove('hien'), 900); }
function chonDung(d) {
  if (d === dung && d !== 'tay') { d = 'tay'; }
  dung = d; tuoi.on = false; tuoi.nut = false;
  document.querySelectorAll('#dai [data-dung]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dung === d ? 'true' : 'false'));
  const g = GOIY[d][document.body.classList.contains('cham-tay') ? 0 : 1];
  ui.goiY.textContent = g; ui.goiY.classList.toggle('hien', !!g); clearTimeout(goiT); goiT = setTimeout(() => ui.goiY.classList.remove('hien'), 4200);
  ui.tuiHat.hidden = d !== 'gieo'; if (d === 'gieo') veTuiHat();
  if (d !== 'tay') dongBang();
  document.body.classList.toggle('che-anh', d === 'anh');
  document.body.dataset.dung = d; nham.t = 0;
}
function cham_(ndc) {
  if (!ui.troiBang.hidden || !ui.banDo.hidden) { dongBang(); return; }
  const hit = W.chonCay(ndc, 32), g = W.chonDat(ndc, 60);
  const plantFirst = hit && (!g || hit.t < g.t + 0.3);
  if (dung === 'hai') { if (plantFirst) hai(hit.p); else bao('Chạm trúng một khóm hoa để hái'); return; }
  if (dung === 'gieo') { if (plantFirst && bungDuoc(hit.p) && hit.t < 9) { chonDung('tay'); vaoNgam(hit.p); return; } if (g) gieo(g); return; }
  if (dung === 'anh') return;
  // Tay
  if (plantFirst) {
    // cây ở xa thì bước lại gần trước, cây trong tầm tay thì ngắm luôn
    if (C.mode === 'ngam' && C.ng.p === hit.p) cham(hit.p);
    else if (C.mode === 'di' && hit.t > (hit.p.tree ? 16 : 9)) { const p = hit.p, dx = C.x - p.x, dz = C.z - p.z, d = Math.hypot(dx, dz), k = (p.tree ? 3 : 1.4) / d; C.dich = [p.x + dx * k, p.z + dz * k]; }
    else vaoNgam(hit.p);
    return;
  }
  if (g) {
    const ghe = MAP.ngoi.find((q) => Math.hypot(g.x - q.x, g.z - q.z) < 1.1 && Math.hypot(C.x - q.x, C.z - q.z) < 7);
    if (ghe) { ngoiGhe(ghe); return; }
    if (C.mode === 'ngam') { roiNgam(); return; }
    if (C.mode === 'ngoi') dungDay();
    if (g.nuoc) { W.giotNuoc(g.x, g.z, 0.8); W.goiCa(g.x, g.z); Am.phat('tom'); if (Math.hypot(g.x - C.x, g.z - C.z) < 9) return; }   // chạm mặt nước gần bờ: gọi cá tới
    C.dich = [g.x, g.z];
  }
}
function ngoiGhe(q) {
  if (C.mode === 'ngam') { W.ngamCay(null); dongThe(); }
  C.ngoi = { q, x: C.x, z: C.z };
  C.x = q.x; C.z = q.z; C.y = nen(C.x, C.z); C.eye = 1.08; C.yaw = q.yaw; C.pitch = -0.08; C.dich = null;
  doiCheDo('ngoi');
  $('ngoiNut').textContent = 'Đứng dậy';
  bao(q.bao);
}
function dungDay() { const o = C.ngoi; if (o && W.diDuoc(o.x, o.z)) { C.x = o.x; C.z = o.z; } C.eye = 1.62; doiCheDo('di'); $('ngoiNut').textContent = gheGan ? gheGan.ten : 'Ngồi nghỉ'; }

// ---------- chụp ảnh ----------
function chup() {
  W.ve();
  canvas.toBlob((b) => {
    if (!b) { bao('Chưa lưu được ảnh'); return; }
    const a = document.createElement('a'); const d = new Date();
    a.download = 'vuon-an-nhien-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.png';
    a.href = URL.createObjectURL(b); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/png');
  Am.phat('chup'); rung(18);
  const f = $('loe'); f.classList.remove('nhay'); void f.offsetWidth; f.classList.add('nhay');
}

// ---------- vòng chính ----------
function onResize() {
  if (!W) return;
  const w = innerWidth, h = innerHeight;
  W.renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  W.datPx(h * W.renderer.getPixelRatio());
  if (theP) ui.the.classList.toggle('rong', w > h);
}
let last = 0, tGame = 0, luuT = 0, theT = 0, hoT = 0, fpsT = 0, fpsN = 0, pr = Q.pr, demVao = -1, giam = 0, rungBuoc = 0;
const GIAM = [1, 0.7, 0.45, 0.32];
function vong(now) {
  requestAnimationFrame(vong);
  const thuc = (now - last) / 1000, dt = Math.min(0.05, thuc); last = now;
  if (document.hidden) return;
  // sổ che hết màn hình thì nghỉ vẽ cho mát máy
  if (!ui.soBang.hidden) return;
  tGame += dt;
  W.U.uTime.value = tGame;
  capNhatTroi(dt, now);
  diChuyen(dt);
  camCapNhat(dt);
  // nhịp bước chân rất nhẹ
  const buoc = C.mode === 'di' ? Math.min(1, (buocDi - rungBuoc) / Math.max(dt, 0.001) / 2.4) : 0; rungBuoc = buocDi; C.chay += (buoc - C.chay) * Math.min(1, dt * 7);
  if (C.tr >= 1 && C.chay > 0.01) cam.position.y += Math.sin(buocDi * 4.6) * 0.016 * C.chay;
  W.moiTruong(T.gio, T.may, T.mua, T.gioManh, cam.position);
  capNhatCay(dt, now);
  capNhatTuoi(dt);
  roiTuNhien(dt);
  if (W.capNhatVat(dt, tGame, cam.position, C.mode === 'ngoi' && C.ngoi && C.ngoi.q.du)) Am.phat('canh');
  W.U.uPush.value.set(C.x, C.z, 0.55, C.mode === 'di' ? 0.35 + 0.65 * C.chay : 0.2);
  W.capNhatSun(cam);
  W.camMua(cam.position);
  W.locCay(dt); W.dungDan(dt);
  W.dayTrangThai();
  W.ve();
  timNham(dt);
  // âm thanh theo nơi đứng
  let ongGan = 0;
  for (const p of W.plants) if (p.xa < 5 && (p.id === 'oaihuong' || p.id === 'huongduong' || p.id === 'lupin') && W.env.sunEl > 0.1 && T.mua < 0.4) { const d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); if (d < 3) ongGan = Math.max(ongGan, 1 - d / 3); }
  hoT -= dt;
  if (hoT < 0) {
    hoT = 0.4; capNhatDongHo(); xetKhu();
    nuocTai = Math.max(clamp(1.1 - nuocM(cam.position.x, cam.position.z) / 7, 0, 1), clamp(1.1 - Math.hypot(cam.position.x - CT.daiphun.x, cam.position.z - CT.daiphun.z) / 11, 0, 1));
    gheGan = C.mode === 'di' ? MAP.ngoi.find((q) => Math.hypot(C.x - q.x, C.z - q.z) < 3) || null : null;
    if (gheGan) $('ngoiNut').textContent = gheGan.ten;
    document.body.classList.toggle('gan-ghe', !!gheGan); document.body.classList.toggle('dang-ngoi', C.mode === 'ngoi');
    if (!ui.banDo.hidden) capNhatToi();
  }
  Am.capNhat(dt, { ngay: W.env.dem < 0.5 ? 1 : 0, dem: W.env.dem, mua: T.mua, gio: T.gioManh, ao: nuocTai, ong: ongGan });
  theT -= dt; if (theT < 0) { theT = 0.5; capNhatThe(); }
  luuT -= dt; if (luuT < 0) { luuT = 8; if (C.mode === 'di') S.cho = [+C.x.toFixed(2), +C.z.toFixed(2), +C.yaw.toFixed(2)]; ghi(); }
  // máy chậm thì hạ dần: độ nét trước, rồi độ dày của cỏ và tầm cây
  if (demVao < 0) return; demVao += thuc; if (demVao < 3 || thuc > 0.6) { fpsT = fpsN = 0; return; }
  fpsT += thuc; fpsN++;
  if (fpsT > 3) {
    const fps = fpsN / fpsT; fpsT = 0; fpsN = 0;
    if (fps < 30 && !qs.get('giu')) { if (pr > 1.05) { pr = Math.max(1, pr - 0.35); W.doiChatLuong(pr); onResize(); } else if (giam < GIAM.length - 1) W.giamTai(GIAM[++giam]); else if (pr > 0.7) { pr = Math.max(0.7, pr - 0.15); W.doiChatLuong(pr); onResize(); } }
  }
}
let nuocTai = 0;

khoiDong().catch((e) => { console.error(e); $('taiChu').textContent = 'Chưa mở được khu vườn. Thử tải lại trang nhé.'; });
window.__vuon = { get W() { return W; }, C, T, S, denKhu, moBan, vong: () => ({ pr, giam }) };
window.__ngam = (p) => vaoNgam(p);
