// Vườn an nhiên - vòng chơi: đi dạo, ngắm cận, chạm, tưới, hái, gieo hạt, chụp ảnh, sổ thực vật, lưu vườn.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { taoCanh, MAP, aoD, loiD, bonD, cao } from './van-canh.js';
import { LOAI, LOAI_ID, doMo, nhipChu } from './van-loai.js';
import { taoAm } from './van-am.js';
import { rng } from './van-hinh.js';

const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const KEY = 'vuonannhien_v1';
const qs = new URLSearchParams(location.search);
const Am = taoAm();

// ---------- chất lượng ----------
const QS = {
  thap: { pr: 1, aa: false, sh: 1024, gn: 120, grass: 45000, tile: 16, xa: 50, buom: 6, ong: 5, mua: 900 },
  vua: { pr: Math.min(devicePixelRatio || 1, 1.5), aa: true, sh: 2048, gn: 160, grass: 110000, tile: 22, xa: 80, buom: 10, ong: 8, mua: 1700 },
  cao: { pr: Math.min(devicePixelRatio || 1, 2), aa: true, sh: 2048, gn: 200, grass: 190000, tile: 26, xa: 120, buom: 12, ong: 10, mua: 2400 }
};

// ---------- lưu trữ ----------
function doc() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return s; } catch (e) {} return null; }
let S = doc();
const moi = !S;
if (!S) S = { v: 1, cay: null, so: {}, hat: {}, gio: {}, troi: 'tunhien', thoiGian: 'that', gioTay: 12, cl: null, am: true, luc: Date.now() };
const CL = qs.get('q') || S.cl || (matchMedia('(pointer:coarse)').matches ? 'vua' : 'cao');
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

// ---------- giao diện tĩnh ----------
const ui = {
  bao: $('bao'), goiY: $('goiY'), gio: $('gioChu'), troiChu: $('troiChu'), troiIco: $('troiIco'), soDem: $('soDem'),
  the: $('the'), tuiHat: $('tuiHat'), troiBang: $('troiBang'), soBang: $('soBang')
};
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
  const plist = S.cay.slice();
  const tg = Date.now();
  for (let i = 0; i < plist.length; i++) {
    W.themCay(plist[i]);
    if (i % 12 === 0) { vach.style.width = Math.round((56 + i / plist.length * 40) * 1) + '%'; await new Promise((r) => setTimeout(r, 0)); }
  }
  // cây gỗ là thành viên sổ: gắn bản ghi ảo
  W.trees.forEach((t) => { t.rec = { id: t.id }; });
  // vòng đất mới cho cây đang lớn
  W.plants.forEach((p) => { if (p.rec.moi) p.datMoi = W.datMoi(p.x, p.z, 0.22 * p.s); });
  // tiến trình khi vắng mặt
  const vang = clamp((tg - (S.luc || tg)) / 1000, 0, 3600 * 24);
  W.plants.forEach((p) => { if (p.rec.g < 1) { const L = LOAI_ID[p.id]; p.rec.g = Math.min(1, p.rec.g + vang / (L.gieo || 200) * (p.rec.nuoc > 0.2 ? 1.6 : 1)); p.g = p.rec.g; W.capNhatMa(p); } });
  vach.style.width = '100%';
  onResize();
  ganNut();
  $('taiChu').textContent = 'Khu vườn đã sẵn sàng';
  $('vaoNut').hidden = false; $('taiNho').textContent = moi ? 'Cuộc dạo đầu tiên: chạm vào một cây để làm quen' : 'Vườn vẫn giữ nguyên như lần trước bạn ghé';
  last = performance.now();
  requestAnimationFrame(vong);
}

// ---------- máy quay ----------
const C = {
  mode: 'di', x: MAP.vao.x, z: MAP.vao.z, eye: 1.62, yaw: MAP.vao.yaw, pitch: -0.1, dich: null,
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
    const gy = C.mode === 'ngoi' ? cao(C.x, C.z) : cao(C.x, C.z);
    outP.set(C.x, gy + C.eye, C.z);
    outL.set(C.x + Math.sin(C.yaw) * Math.cos(C.pitch), outP.y + Math.sin(C.pitch), C.z - Math.cos(C.yaw) * Math.cos(C.pitch));
  }
}
function doiCheDo(m) {
  C.from.p.copy(cam.position); C.from.l.copy(camL);
  C.mode = m; C.tr = 0;
}
function camCapNhat(dt) {
  tuThe(tmpV, tmpL);
  if (C.tr < 1) {
    C.tr = Math.min(1, C.tr + dt / 0.9);
    const e = C.tr < 0.5 ? 4 * C.tr ** 3 : 1 - (-2 * C.tr + 2) ** 3 / 2;
    cam.position.lerpVectors(C.from.p, tmpV, e); camL.lerpVectors(C.from.l, tmpL, e);
  } else { cam.position.copy(tmpV); camL.copy(tmpL); }
  cam.lookAt(camL);
  // dời tâm khung hình sang phần không bị thẻ che
  const w = innerWidth, h = innerHeight, land = w > h;
  const ox = theP && C.mode === 'ngam' ? (land ? -Math.min(372, w * 0.4) / 2 : 0) : 0, oy = theP && C.mode === 'ngam' && !land ? Math.min(h * 0.48, ui.the.offsetHeight) * 0.5 : 0;
  C.ox = lerp(C.ox || 0, ox, Math.min(1, dt * 4)); C.oy = lerp(C.oy || 0, oy, Math.min(1, dt * 4));
  if (Math.abs(C.ox) + Math.abs(C.oy) > 0.5) cam.setViewOffset(w, h, C.ox, C.oy, w, h); else if (cam.view) cam.clearViewOffset();
  const fovT = C.mode === 'ngam' ? 42 : 58; cam.fov += (fovT - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix();
}
function diChuyen(dt) {
  if (C.mode !== 'di') return;
  let mx = 0, mz = 0;
  if (keys.has('w') || keys.has('arrowup')) mz += 1; if (keys.has('s') || keys.has('arrowdown')) mz -= 1;
  if (keys.has('a') || keys.has('arrowleft')) mx -= 1; if (keys.has('d') || keys.has('arrowright')) mx += 1;
  const sp = 2.3 * (C.eye < 1 ? 0.6 : 1);
  let vx = 0, vz = 0;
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
  const d = tree ? Math.max(5, H * 1.35) : clamp(Math.max(H, p.R * s * 1.4) * 1.7 + 0.15, 0.4, 5);
  C.ng = { p, c, az, el: tree ? 0.12 : 0.32, d, d0: d };
  if (C.mode !== 'ngam') C.truoc = { x: C.x, z: C.z };
  doiCheDo('ngam');
  moThe(p);
  ghiSo(p);
}
function roiNgam() {
  if (C.mode !== 'ngam') return;
  const p = C.ng.p, s = p.tree ? 1 : p.s, a = C.ng.az;
  const dd = (p.tree ? 2.2 : p.R * s + 1.1);
  const x = p.x + Math.sin(a) * dd, z = p.z + Math.cos(a) * dd;
  if (W.diDuoc(x, z)) { C.x = x; C.z = z; } else if (C.truoc) { C.x = C.truoc.x; C.z = C.truoc.z; }
  C.yaw = Math.atan2(p.x - C.x, -(p.z - C.z)); C.pitch = -0.15;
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
    Am.phat('ding');
    bao('Ghi vào sổ: ' + L.ten + (L.gieo ? '. Nhận 2 hạt giống' : ''), 3400);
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
function capNhatCay(dt, now) {
  const nightFold = W.env.dem > 0.6 ? 0.85 : 0;
  const sx = Math.cos((T.gio - 6) / 12 * Math.PI), sz = Math.sin((T.gio - 6) / 12 * Math.PI) * 0.85 + 0.3;
  const day = W.env.sunEl > 0.05;
  const rate = Math.min(1, dt * (T.toc > 1 ? 2 : 0.35));
  for (const p of W.plants) {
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
  else if (p.id === 'sung') { Am.phat('tom'); W.giotNuoc(p.x, p.z, 1.4); }
  else Am.phat('cham');
}
function t_rung(t) {
  const dx = t.x - cam.position.x, dz = t.z - cam.position.z, d = Math.hypot(dx, dz) || 1;
  t.vx = (t.vx || 0) + dx / d * 0.25; t.vz = (t.vz || 0) + dz / d * 0.25; t.sw[2] = 1;
  Am.phat('la');
  const cell = { dao: 0, mai: 1, phong: 2, tre: -1 }[t.id];
  if (cell >= 0) {
    for (let i = 0; i < 10; i++) { const c = t.cards[Math.floor(Math.random() * t.cards.length)]; W.thaRoi(c[0], c[1], c[2], cell, 3, 0.8); }
    bao(t.id === 'phong' ? 'Lá phong đỏ chao nghiêng rơi xuống' : 'Cánh hoa lả tả bay theo gió');
  } else bao('Rặng tre kẽo kẹt đung đưa');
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
  if (p.tree) { bao(p.id === 'tre' ? 'Tre không có hoa để hái' : 'Để hoa trên cành cho cả vườn cùng ngắm nhé'); return; }
  const L = LOAI_ID[p.id];
  if (!p.heads.length || p.id === 'duongxi') { bao(L.ten + ' không có hoa để hái'); return; }
  if (p.rec.hai || p.st[3] < 0.7) { bao('Hoa đang mọc lại, chờ thêm chút nữa'); return; }
  if (p.g < 0.85) { bao('Cây còn non, chưa ra hoa'); return; }
  if (p.st[0] < 0.4 && !p.puff) { bao('Hoa đang khép, hái lúc hoa nở sẽ đẹp hơn'); return; }
  p.rec.hai = performance.now();
  const n = p.heads.length;
  S.gio[L.id] = (S.gio[L.id] || 0) + n;
  let them = '';
  if (L.gieo && Math.random() < 0.45) { S.hat[L.id] = (S.hat[L.id] || 0) + 1; them = '. Rơi ra 1 hạt giống'; }
  Am.phat('hai');
  const h = viTriDau(p, p.heads[0]);
  const cell = { hong: 0, dao: 0, tulip: 0, sen: 0, lan: 3, quynh: 3, loaken: 3, cuchoami: 3, sung: 3, huongduong: 1, daquy: 1, vantho: 1, muoigio: 0, bocongan: 3 }[L.id] ?? 0;
  W.thaRoi(h[0], h[1], h[2], cell, 4, 0.15);
  bao('Hái ' + n + ' bông ' + L.ten.toLowerCase() + ' vào giỏ' + them);
  ghi();
}
function gieo(pt) {
  const id = S.chon; const L = LOAI_ID[id];
  if (!id || !(S.hat[id] > 0)) { moTuiHat(); bao('Chọn một gói hạt trước đã'); return; }
  if (!W.trongDuoc(pt.x, pt.z, L.noi)) { bao(L.noi === 'ao' ? L.ten + ' cần trồng dưới nước ao' : pt.nuoc ? 'Chỗ này là ao nước, hãy gieo lên đất' : 'Chỗ này không gieo được'); return; }
  if (W.plants.some((p) => Math.hypot(p.x - pt.x, p.z - pt.z) < Math.max(0.3, p.R * p.s * 0.55))) { bao('Gần cây khác quá, gieo cách ra một chút'); return; }
  if (W.plants.length >= 470) { bao('Vườn đã kín chỗ'); return; }
  const rec = { id, v: Math.floor(Math.random() * (L.nv || 1)), x: +pt.x.toFixed(2), z: +pt.z.toFixed(2), yaw: +(Math.random() * TAU).toFixed(2), s: +(0.85 + Math.random() * 0.3).toFixed(2), g: 0.02, nuoc: 0, moi: 1 };
  S.cay.push(rec);
  const p = W.themCay(rec);
  if (!p) return;
  p.st[0] = 0; p.st[3] = 0.3;
  if (L.noi !== 'ao') p.datMoi = W.datMoi(p.x, p.z, 0.22 * p.s);
  S.hat[id]--;
  Am.phat('gieo');
  bao('Đã gieo ' + L.ten.toLowerCase() + '. Tưới nước để cây lớn nhanh hơn');
  veTuiHat(); ghi();
}
// tưới
const tuoi = { on: false, ndc: new THREE.Vector2(), muc: null, giot: 0 };
function capNhatTuoi(dt) {
  if (!tuoi.on) { Am.tuoi(false); return; }
  let pt = null;
  if (tuoi.theo) { const p = tuoi.theo, k = p.tree ? 1 : p.s; pt = { x: p.x, y: p.y + (p.tree ? 1.2 : p.H * k * 0.6), z: p.z }; tuoi.theoT -= dt; if (tuoi.theoT < 0) { tuoi.on = false; tuoi.theo = null; } }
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
  $('theNhip').textContent = { luon: 'Nở quanh năm', ngay: 'Nở ngày, khép đêm', trua: 'Nở khi nắng lên', dem: 'Chỉ nở về đêm', sang: 'Nở sáng sớm, khép chiều' }[L.nhip];
  const viec = $('theViec'); viec.innerHTML = '';
  const nut = (t, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (cls) b.className = cls; b.dataset.noScene = ''; b.onclick = fn; viec.appendChild(b); };
  if (p.tree) nut('Rung cành', () => t_rung(p), 'chinh');
  else if (p.id === 'bocongan' && p.puff) nut('Thổi', () => thoi(p), 'chinh');
  else if (p.id === 'xauho') nut('Chạm nhẹ', () => cham(p), 'chinh');
  else nut('Chạm', () => cham(p), 'chinh');
  nut('Tưới', () => { tuoi.on = true; tuoi.theo = p; tuoi.theoT = 2.2; });
  if (!p.tree && p.heads.length && p.id !== 'duongxi' && !(p.id === 'bocongan' && p.puff)) nut('Hái hoa', () => hai(p));
  if (p.id === 'camtucau') { nut('Bón đất chua', () => { p.rec.ph = 0; Am.phat('gieo'); bao('Đất chua giúp cây hút nhôm, hoa sẽ ngả dần sang xanh lam'); ghi(); }); nut('Rắc vôi', () => { p.rec.ph = 1; Am.phat('gieo'); bao('Đất kiềm giữ nhôm lại trong đất, hoa sẽ ngả dần sang hồng'); ghi(); }); }
  capNhatThe();
  ui.the.hidden = false; requestAnimationFrame(() => ui.the.classList.add('mo'));
  document.body.classList.add('dang-ngam');
}
function capNhatThe() {
  if (!theP) return;
  const p = theP, L = LOAI_ID[p.id], r = p.rec || {};
  let t = nhipChu(L, T.gio, T.mua);
  if (!p.tree) {
    if (p.g < 0.35) t = 'Mầm non đang lớn'; else if (p.g < 0.85) t = 'Đang lớn, sắp ra nụ';
    else if (p.puff && r.thoi) t = 'Quả cầu hạt đang mọc lại';
    else if (p.id === 'bocongan' && !p.puff) t = 'Đang nở vàng';
    else if (r.hai) t = 'Vừa hái, hoa đang mọc lại';
    else if (p.id === 'duongxi') t = 'Lá xanh mướt';
    if (p.id === 'xauho') t = p.st[1] > 0.5 ? (W.env.dem > 0.6 ? 'Lá đang ngủ' : 'Lá đang cụp') : 'Lá đang xoè';
    const n = r.nuoc || 0;
    t += n > 0.6 ? ' · Đủ nước' : n > 0.2 ? ' · Đất còn ẩm' : '';
    if (p.g < 1) t += ' · Lớn được ' + Math.floor(p.g * 100) + '%';
  }
  $('theTrang').textContent = t;
  const o = S.so[L.id];
  if (o && !o.no && !p.tree && p.st[0] > 0.85 && p.g > 0.95 && !r.hai && p.heads.length && p.id !== 'duongxi') { o.no = 1; ghi(); bao('Đã ngắm ' + L.ten.toLowerCase() + ' lúc nở rộ'); try { if (window.Scores) Scores.submit('vuonannhien', diem()); } catch (e) {} }
}
function dongThe() { theP = null; ui.the.classList.remove('mo'); setTimeout(() => { if (!theP) ui.the.hidden = true; }, 300); document.body.classList.remove('dang-ngam'); }

// ---------- túi hạt ----------
function moTuiHat() { veTuiHat(); ui.tuiHat.hidden = false; }
function veTuiHat() {
  const box = $('tuiDs'); box.innerHTML = '';
  const co = LOAI.filter((l) => l.gieo && S.hat[l.id] > 0);
  $('tuiTrong').hidden = co.length > 0;
  co.forEach((l) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'goi' + (S.chon === l.id ? ' chon' : ''); b.dataset.noScene = '';
    b.innerHTML = '<span class="ve" style="--h:' + (l.i * 47 % 360) + '"></span><b></b><small></small>';
    b.querySelector('b').textContent = l.ten; b.querySelector('small').textContent = '× ' + S.hat[l.id] + (l.noi === 'ao' ? ' · trồng dưới ao' : '');
    b.onclick = () => { S.chon = l.id; veTuiHat(); bao('Chạm lên ' + (l.noi === 'ao' ? 'mặt ao' : 'đất') + ' để gieo ' + l.ten.toLowerCase()); };
    box.appendChild(b);
  });
  if (S.chon && !(S.hat[S.chon] > 0)) S.chon = null;
}

// ---------- sổ ----------
const anhCache = {};
function anhLoai(L) {
  if (anhCache[L.id]) return anhCache[L.id];
  const c = document.createElement('canvas'); c.width = 160; c.height = 200; const g = c.getContext('2d');
  const p = W.plants.find((q) => q.id === L.id) || W.trees.find((q) => q.id === L.id);
  if (!p) return null;
  // dựng cảnh tạm chỉ có cây đó rồi chụp vào góc dưới khung vẽ
  const sc = new THREE.Scene(), cm = new THREE.PerspectiveCamera(30, 0.8, 0.02, 100);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x445533, 1.3)); const dl = new THREE.DirectionalLight(0xfff4e0, 2.4); dl.position.set(2, 3, 2); sc.add(dl);
  const B = W.banCay(p);
  const swaps = [];
  const mm = new THREE.Matrix4();
  B.forEach((src) => {
    // bản 0 của lưới mang cây này: đổi tạm vị trí và mã cây của bản 0
    const m = new THREE.InstancedMesh(src.mesh.geometry, src.mesh.material, 1);
    src.mesh.getMatrixAt(src.idx, mm); m.setMatrixAt(0, mm);
    const a = src.mesh.geometry.attributes.aPid;
    if (a && src.idx) { swaps.push([a, a.array[0]]); a.array[0] = a.array[src.idx]; a.needsUpdate = true; }
    if (src.all) { m.count = src.mesh.count; m.instanceMatrix = src.mesh.instanceMatrix; }
    sc.add(m);
  });
  const box = new THREE.Box3();
  if (p.tree) box.setFromCenterAndSize(new THREE.Vector3(p.x, p.y + p.H * 0.5, p.z), new THREE.Vector3(p.R * 2, p.H, p.R * 2));
  else { const k = p.s * (0.1 + 0.9 * p.g); box.setFromCenterAndSize(new THREE.Vector3(p.x, p.y + p.H * k * 0.5, p.z), new THREE.Vector3(p.R * k * 2, p.H * k, p.R * k * 2)); }
  const cen = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  const R = Math.max(size.y * 0.62, size.x * 0.45) || 1;
  cm.position.set(cen.x + R * 2.4, cen.y + R * 0.8, cen.z + R * 2.4); cm.lookAt(cen); cm.updateProjectionMatrix();
  const rd = W.renderer, pr0 = rd.getPixelRatio(), cvs = rd.domElement;
  const wind = W.U.uWind.value.z; W.U.uWind.value.z = 0;
  rd.setScissorTest(true); rd.setViewport(0, 0, 160 / pr0, 200 / pr0); rd.setScissor(0, 0, 160 / pr0, 200 / pr0);
  rd.setClearColor(0xf2ead6, 1); rd.clear();
  rd.render(sc, cm);
  g.drawImage(cvs, 0, cvs.height - 200, 160, 200, 0, 0, 160, 200);
  rd.setScissorTest(false); rd.setClearColor(0x000000, 0);
  onResize();
  W.U.uWind.value.z = wind;
  swaps.forEach(([a, v]) => { a.array[0] = v; a.needsUpdate = true; });
  const url = c.toDataURL('image/webp', 0.85);
  anhCache[L.id] = url;
  return url;
}
function moSo() {
  const ds = $('soDs'); ds.innerHTML = '';
  let n = 0;
  LOAI.forEach((L) => {
    const o = S.so[L.id], li = document.createElement('li');
    li.className = o ? 'co' : 'chua';
    if (o) {
      n++;
      const im = document.createElement('img'); im.alt = L.ten; im.width = 80; im.height = 100; im.decoding = 'async';
      try { const u = anhLoai(L); if (u) im.src = u; } catch (e) {}
      li.appendChild(im);
      const b = document.createElement('b'); b.textContent = L.ten; li.appendChild(b);
      const i = document.createElement('i'); i.textContent = L.khoa; li.appendChild(i);
      const s = document.createElement('small'); const parts = []; if (o.no) parts.push('Đã ngắm lúc nở'); if (S.gio[L.id]) parts.push('Đã hái ' + S.gio[L.id]); if (S.hat[L.id]) parts.push(S.hat[L.id] + ' hạt'); s.textContent = parts.join(' · ') || 'Đã ghi vào sổ'; li.appendChild(s);
    } else {
      const q = document.createElement('span'); q.className = 'an'; q.textContent = '?'; li.appendChild(q);
      const b = document.createElement('b'); b.textContent = 'Chưa gặp'; li.appendChild(b);
      const s = document.createElement('small'); s.textContent = 'Gợi ý: ' + L.goi; li.appendChild(s);
    }
    ds.appendChild(li);
  });
  $('soTong').textContent = n + ' trên ' + LOAI.length + ' loài';
  ui.soBang.hidden = false;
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
let keo = null, pinch = null;
function ndcOf(e) { const r = canvas.getBoundingClientRect(); return new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
function ganNut() {
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; keo = null; tuoi.on = false; return; }
    keo = { id: e.pointerId, moved: 0 };
    if (dung === 'tuoi' && C.mode !== 'anh') { tuoi.on = true; tuoi.theo = null; tuoi.ndc.copy(ndcOf(e)); }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); thuPhong(pinch.d / Math.max(1, d)); pinch.d = d; return; }
    if (!keo || keo.id !== e.pointerId) return;
    keo.moved += Math.abs(dx) + Math.abs(dy);
    if (dung === 'tuoi' && tuoi.on && !tuoi.theo) { tuoi.ndc.copy(ndcOf(e)); return; }
    if (keo.moved < 6) return;
    const k = 0.0052 * (cam.fov / 58);
    if (C.mode === 'ngam') { C.ng.az -= dx * k * 1.2; C.ng.el = clamp(C.ng.el + dy * k, -0.15, 1.35); }
    else { C.yaw -= dx * k; C.pitch = clamp(C.pitch + dy * k, -1.25, 1.1); }
  });
  const len = (e) => {
    const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
    if (pinch) { if (ptrs.size < 2) pinch = null; return; }
    if (!p || !keo || keo.id !== e.pointerId) return;
    const tap = keo.moved < 10 && performance.now() - p.t < 450;
    keo = null;
    if (dung === 'tuoi') { if (!tuoi.theo) tuoi.on = false; return; }
    if (tap && e.type === 'pointerup') cham_(ndcOf(e));
  };
  canvas.addEventListener('pointerup', len); canvas.addEventListener('pointercancel', len);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); thuPhong(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase(); keys.add(k);
    if (k === 'escape') { if (!ui.soBang.hidden) ui.soBang.hidden = true; else if (C.mode === 'ngam') roiNgam(); else if (C.mode === 'ngoi') dungDay(); }
    if (C.mode === 'ngoi' && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) dungDay();
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  addEventListener('resize', onResize);
  document.querySelectorAll('#dai [data-dung]').forEach((b) => b.addEventListener('click', () => chonDung(b.dataset.dung)));
  $('theDong').onclick = roiNgam;
  $('soNut').onclick = () => { Am.phat('sach'); moSo(); };
  $('soDong').onclick = () => { ui.soBang.hidden = true; };
  $('tuiDong').onclick = () => { ui.tuiHat.hidden = true; if (dung === 'gieo') chonDung('tay'); };
  $('troiNut').onclick = () => { ui.troiBang.hidden = !ui.troiBang.hidden; veTroi(); };
  $('troiDong').onclick = () => { ui.troiBang.hidden = true; };
  document.querySelectorAll('#troiBang [data-troi]').forEach((b) => b.onclick = () => { S.troi = b.dataset.troi; veTroi(); ghi(); });
  document.querySelectorAll('#troiBang [data-tg]').forEach((b) => b.onclick = () => { S.thoiGian = b.dataset.tg; if (S.thoiGian !== 'that') S.gioTay = T.gio; T.toc = S.thoiGian === 'nhanh' ? 120 : 1; veTroi(); ghi(); });
  document.querySelectorAll('#troiBang [data-cl]').forEach((b) => b.onclick = () => { if (b.dataset.cl === CL) return; S.cl = b.dataset.cl; ghi(); location.reload(); });
  $('gioTruot').addEventListener('input', (e) => { if (S.thoiGian === 'that') { S.thoiGian = 'tay'; T.toc = 1; } S.gioTay = +e.target.value; T.gio = S.gioTay; veTroi(); });
  $('gioTruot').addEventListener('change', ghi);
  $('amNut').onclick = () => { S.am = !S.am; Am.bat(S.am); $('amNut').setAttribute('aria-pressed', S.am ? 'true' : 'false'); ghi(); };
  $('amNut').setAttribute('aria-pressed', S.am ? 'true' : 'false');
  $('chupNut').onclick = chup;
  $('anhThoat').onclick = () => chonDung('tay');
  $('ngoiNut').onclick = () => (C.mode === 'ngoi' ? dungDay() : ngoiGhe());
  $('vaoNut').onclick = () => {
    Am.batDau(); Am.bat(S.am);
    document.body.dataset.pha = 'choi';
    setTimeout(() => { $('mo').hidden = true; }, 900);
    bao(moi ? 'Kéo để nhìn quanh. Chạm vào cây để ngắm, chạm đất để bước tới' : 'Chào mừng bạn trở lại vườn', 4200);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) ghi(); });
  addEventListener('pagehide', ghi);
  capNhatSoDem();
  chonDung('tay');
}
function thuPhong(f) {
  if (C.mode === 'ngam') { const n = C.ng; n.d = clamp(n.d * f, Math.max(0.16, n.d0 * 0.28), n.d0 * 2.6); }
  else if (C.mode === 'di' || C.mode === 'ngoi') { C.eye = clamp(C.eye * (f > 1 ? 1.04 : 0.96), C.mode === 'ngoi' ? 0.9 : 0.32, C.mode === 'ngoi' ? 1.2 : 1.7); }
}
const GOIY = {
  tay: 'Chạm vào cây để ngắm kỹ · Chạm đất để bước tới · Kéo để nhìn quanh',
  tuoi: 'Giữ ngón tay lên chỗ cần tưới, kéo để di vòi nước',
  hai: 'Chạm vào khóm hoa đang nở để hái vào giỏ',
  gieo: 'Chọn gói hạt, rồi chạm lên đất để gieo',
  anh: ''
};
function chonDung(d) {
  if (d === dung && d !== 'tay') { d = 'tay'; }
  dung = d;
  document.querySelectorAll('#dai [data-dung]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dung === d ? 'true' : 'false'));
  ui.goiY.textContent = GOIY[d];
  ui.tuiHat.hidden = d !== 'gieo'; if (d === 'gieo') veTuiHat();
  document.body.classList.toggle('che-anh', d === 'anh');
  document.body.dataset.dung = d;
}
function cham_(ndc) {
  if (!ui.troiBang.hidden) { ui.troiBang.hidden = true; return; }
  const hit = W.chonCay(ndc, 32), g = W.chonDat(ndc, 45);
  const plantFirst = hit && (!g || hit.t < g.t + 0.3);
  if (dung === 'hai') { if (plantFirst) hai(hit.p); else bao('Chạm trúng một khóm hoa để hái'); return; }
  if (dung === 'gieo') { if (g) gieo(g); return; }
  if (dung === 'anh') return;
  // Tay
  if (plantFirst) {
    if (C.mode === 'ngam' && C.ng.p === hit.p) cham(hit.p);
    else vaoNgam(hit.p);
    return;
  }
  if (g) {
    if (Math.hypot(g.x - MAP.ghe.x, g.z - MAP.ghe.z) < 1.1) { ngoiGhe(); return; }
    if (C.mode === 'ngam') roiNgam();
    if (C.mode === 'ngoi') dungDay();
    if (g.nuoc) { W.giotNuoc(g.x, g.z, 0.8); Am.phat('tom'); }
    C.dich = [g.x, g.z];
  }
}
function ngoiGhe() {
  if (C.mode === 'ngam') { dongThe(); }
  C.x = MAP.ghe.x + 0.05; C.z = MAP.ghe.z; C.eye = 1.08; C.yaw = Math.PI / 2; C.pitch = -0.08; C.dich = null;
  doiCheDo('ngoi');
  $('ngoiNut').textContent = 'Đứng dậy';
  bao('Ngồi ghế đá, ngắm ao và nghe gió');
}
function dungDay() { C.x = MAP.ghe.x - 0.9; C.eye = 1.62; doiCheDo('di'); $('ngoiNut').textContent = 'Ngồi ghế đá'; }

// ---------- chụp ảnh ----------
function chup() {
  W.renderer.render(W.scene, cam);
  canvas.toBlob((b) => {
    if (!b) { bao('Chưa lưu được ảnh'); return; }
    const a = document.createElement('a'); const d = new Date();
    a.download = 'vuon-an-nhien-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.png';
    a.href = URL.createObjectURL(b); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/png');
  Am.phat('chup');
  const f = $('loe'); f.classList.remove('nhay'); void f.offsetWidth; f.classList.add('nhay');
}

// ---------- vòng chính ----------
function onResize() {
  if (!W) return;
  const w = innerWidth, h = innerHeight;
  W.renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  W.datPx(h * W.renderer.getPixelRatio());
}
let last = 0, tGame = 0, luuT = 0, theT = 0, hoT = 0, fpsT = 0, fpsN = 0, pr = Q.pr;
function vong(now) {
  requestAnimationFrame(vong);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; tGame += dt;
  W.U.uTime.value = tGame;
  capNhatTroi(dt, now);
  diChuyen(dt);
  camCapNhat(dt);
  W.moiTruong(T.gio, T.may, T.mua, T.gioManh, cam.position);
  capNhatCay(dt, now);
  capNhatTuoi(dt);
  W.capNhatVat(dt, tGame, cam.position);
  const walking = C.mode === 'di' && (C.dich || keys.size);
  W.U.uPush.value.set(C.x, C.z, 0.55, walking ? 1 : 0.35);
  W.capNhatSun(cam);
  W.camMua(cam.position);
  W.dayTrangThai();
  W.renderer.render(W.scene, cam);
  // âm thanh theo nơi đứng
  const dAo = aoD(cam.position.x, cam.position.z);
  let ongGan = 0;
  for (const p of W.plants) if ((p.id === 'oaihuong' || p.id === 'huongduong') && W.env.sunEl > 0.1 && T.mua < 0.4) { const d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); if (d < 3) ongGan = Math.max(ongGan, 1 - d / 3); }
  Am.capNhat(dt, { ngay: W.env.dem < 0.5 ? 1 : 0, dem: W.env.dem, mua: T.mua, gio: T.gioManh, ao: clamp(1.8 - dAo * 0.6, 0, 1), ong: ongGan });
  hoT -= dt; if (hoT < 0) { hoT = 1; capNhatDongHo(); document.body.classList.toggle('gan-ghe', C.mode === 'di' && Math.hypot(C.x - MAP.ghe.x, C.z - MAP.ghe.z) < 4); document.body.classList.toggle('dang-ngoi', C.mode === 'ngoi'); }
  theT -= dt; if (theT < 0) { theT = 0.5; capNhatThe(); }
  luuT -= dt; if (luuT < 0) { luuT = 8; ghi(); }
  // tự hạ độ nét khi máy chậm
  fpsT += dt; fpsN++;
  if (fpsT > 4) { const fps = fpsN / fpsT; if (fps < 26 && pr > 0.75) { pr = Math.max(0.75, pr - 0.25); W.doiChatLuong(pr); onResize(); } fpsT = 0; fpsN = 0; }
}

khoiDong().catch((e) => { console.error(e); $('taiChu').textContent = 'Chưa mở được khu vườn. Thử tải lại trang nhé.'; });
window.__vuon = { get W() { return W; }, C, T, S };
window.__ngam = (p) => vaoNgam(p);
