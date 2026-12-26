// Vườn an nhiên - chỗ nào trồng được. Lúc mở vườn, mọi đồ vật cố định (công trình, đá, củi, đèn, hàng rào...) được in bóng
// xuống một lưới ô 20 cm; trồng ở đâu chỉ cần tra lưới, nên thêm đồ vật mới thì chỗ đó tự thành chỗ cấm.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { MAP, CT, aoD, loiD, cao, vanCau, ctD } from './van-dat.js?v=20261226e';

const O = 0.2, khoa = (i, j) => (i + 2048) * 4096 + j + 2048;
const LUAT = {
  ngoai: ['Ngoài ranh giới', 'Đã ra ngoài ranh giới khu vườn'],
  xa: ['Xa quá', 'Chỗ này xa quá, lại gần hơn để trồng'],
  cau: ['Vướng cầu gỗ', 'Không trồng được trên cầu gỗ'],
  loi: ['Đây là lối đi', 'Đây là lối đi, chừa đường để dạo vườn'],
  san: ['Đây là sân sỏi', 'Sân sỏi không có đất để trồng'],
  ct: ['Vướng công trình', 'Chỗ này vướng công trình'],
  vat: ['Vướng đồ vật', 'Chỗ này vướng đồ vật trong vườn'],
  da: ['Vướng tảng đá', 'Chỗ này vướng đá, rễ không bám được'],
  cui: ['Vướng khúc gỗ', 'Chỗ này vướng khúc gỗ mục'],
  goc: ['Sát gốc cây', 'Sát gốc cây lớn quá, dời ra một chút'],
  doc: ['Dốc quá', 'Đất ở đây dốc quá, cây không đứng được'],
  nuoc: ['Đây là nước', 'Chỗ này là nước, hãy trồng lên đất'],
  bo: ['Sát mép nước', 'Sát mép nước quá, lùi lên bờ một chút'],
  can: ['Cần chỗ có nước', 'Loài này phải trồng dưới nước'],
  luong: ['Lối trong nhà kính', 'Trong nhà kính chỉ trồng ở hai luống đất'],
  ghe: ['Sát chỗ ngồi', 'Chừa chỗ trống trước ghế ngồi'],
  gan: ['Gần cây khác quá', 'Gần cây khác quá, trồng cách ra một chút']
};
export const lyDo = (k, dai) => LUAT[k][dai ? 1 : 0];

export function taoCho({ goc, vatCan, chan }) {
  const luoi = new Map(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Matrix4(), mi = new THREE.Matrix4();
  const dau = (x, y, z, ma) => { const k = khoa(Math.floor(x / O), Math.floor(z / O)), o = luoi.get(k); if (!o) luoi.set(k, [y, y, ma]); else { if (y < o[0]) o[0] = y; if (y > o[1]) o[1] = y; if (ma !== 'loi') o[2] = ma; } };
  goc.forEach((g0) => { g0.updateMatrixWorld(true); g0.traverse((o) => {
    if (!o.isMesh || !(o.layers.mask & 1) || o.material.transparent) return;   // lớp 1: lá khô, cành khô, quầng đèn, mặt kính: không cản trồng
    const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, ma = o.userData.ten || 'vat', so = o.isInstancedMesh ? o.count : 1;
    for (let q = 0; q < so; q++) {
      m.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(q, mi); m.multiply(mi); }
      const D = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); D[i * 3] = v.x; D[i * 3 + 1] = v.y; D[i * 3 + 2] = v.z; }
      for (let i = 0; i < n; i += 3) {
        a.fromArray(D, (I ? I.getX(i) : i) * 3); b.fromArray(D, (I ? I.getX(i + 1) : i + 1) * 3); c.fromArray(D, (I ? I.getX(i + 2) : i + 2) * 3);
        const e = Math.max(Math.hypot(a.x - b.x, a.z - b.z), Math.hypot(a.x - c.x, a.z - c.z), Math.hypot(b.x - c.x, b.z - c.z)), k = Math.min(60, Math.ceil(e / (O * 0.8)));
        if (k <= 1) { dau(a.x, a.y, a.z, ma); dau(b.x, b.y, b.z, ma); dau(c.x, c.y, c.z, ma); continue; }
        for (let s = 0; s <= k; s++) for (let t = 0; t <= k - s; t++) { const p = s / k, w = t / k, u = 1 - p - w; dau(a.x * u + b.x * p + c.x * w, a.y * u + b.y * p + c.y * w, a.z * u + b.z * p + c.z * w, ma); }
      }
    }
  }); });
  // giữ lại phần ở sát mặt đất: bỏ mái hiên, cánh quạt trên cao và phần chôn dưới đất
  const cam = new Map(); luoi.forEach((o, k) => { const x = (Math.floor(k / 4096) - 2048 + 0.5) * O, z = (k % 4096 - 2048 + 0.5) * O, y = aoD(x, z) < 1 ? MAP.nuoc : cao(x, z); if (o[1] > y - 0.02 && o[0] < y + 1.3) cam.set(k, o[2]); });
  const vuong = (x, z, R) => { const i0 = Math.floor((x - R) / O), i1 = Math.floor((x + R) / O), j0 = Math.floor((z - R) / O), j1 = Math.floor((z + R) / O); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const dx = Math.max(i * O - x, 0, x - (i + 1) * O), dz = Math.max(j * O - z, 0, z - (j + 1) * O); if (dx * dx + dz * dz > R * R) continue; const q = cam.get(khoa(i, j)); if (q) return q; } return null; };
  const N = CT.nhakinh, nk = Math.cos(N.yaw), ns = Math.sin(N.yaw);

  // Trả về null nếu trồng được, ngược lại là mã lý do (xem LUAT). R: bán kính gốc cây khi lớn.
  return function xetCho(x, z, noi, R) {
    const r0 = Math.max(0.12, Math.min(0.32, R * 0.6));
    if (Math.hypot(x, z) > MAP.bienR - 0.5) return 'ngoai';
    if ([[0, 0], [r0, 0], [-r0, 0], [0, r0], [0, -r0]].some(([p, q]) => vanCau(x + p, z + q) != null)) return 'cau';
    const w = aoD(x, z);
    if (noi === 'ao') { if (w >= 0.9) return 'can'; if (ctD(x, z) < 0) return 'ct'; const q = vuong(x, z, r0); return q === 'loi' ? 'da' : q; }
    if (w < 1.12) return w < 1 ? 'nuoc' : 'bo';
    if (loiD(x, z) < 0.88 + r0 * 0.5) return 'loi';
    if (Math.hypot(x - MAP.chong.x, z - MAP.chong.z) < 3.4) return 'ct';
    for (const c of MAP.ct) if (c.s && c.id !== 'nhakinh' && Math.hypot(x - c.x, z - c.z) < c.s + 0.1) return Math.hypot(x - c.x, z - c.z) < c.r ? 'ct' : 'san';
    const dx = x - N.x, dz = z - N.z;
    if (Math.hypot(dx, dz) < N.r) { const p = Math.abs(dx * nk - dz * ns), q = dx * ns + dz * nk; if (p < 2.6 && Math.abs(q) < 4) { if (p < 0.8 || p > 2.35 || q < -3 || q > 3.5) return p > 2.35 || q < -3 ? 'ct' : 'luong'; } else return 'ct'; }
    else if (ctD(x, z) < 0) return 'ct';
    if (chan.some((c) => { const e = x - c[0], f = z - c[1]; return Math.abs(e * c[2] - f * c[3]) < c[4] + r0 && Math.abs(e * c[3] + f * c[2]) < c[5] + r0; })) return 'ct';
    const q = vuong(x, z, r0); if (q) return q;
    for (const o of vatCan) if (o[3] === 'goc' && Math.abs(o[0] - x) < 2 && Math.hypot(x - o[0], z - o[1]) < o[2] + 0.3) return 'goc';
    if (Math.hypot(x - MAP.tham[0], z - MAP.tham[1]) < 1.3) return 'vat';
    if (MAP.ngoi.some((g) => Math.hypot(x - g.x - Math.sin(g.yaw) * 0.7, z - g.z + Math.cos(g.yaw) * 0.7) < 0.75)) return 'ghe';
    const e = 0.35; if (Math.hypot(cao(x + e, z) - cao(x - e, z), cao(x, z + e) - cao(x, z - e)) / (2 * e) > 0.5) return 'doc';
    return null;
  };
}
