// Vườn an nhiên - bản đồ: khu vườn cũ ở giữa (giữ nguyên toạ độ để vườn đã lưu không lệch), hai vòng khu mới bao quanh,
// hồ lớn, con suối, cầu gỗ, lối đi. Mọi hàm ở đây chỉ là toán, không đụng tới đồ hoạ.
// Đơn vị mét. Cổng vườn ở phía +z, nhìn về -z thấy ao. Đông là +x.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function rng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
export function n2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}

export const MAP = {
  ao: { x: 2, z: -3, rx: 6.2, rz: 4.6 },
  ho: { x: -33, z: -55, rx: 19, rz: 13 },
  // suối chảy từ hồ xuống phía nam, nửa bề rộng 1,5 m
  suoi: [[-36, -44], [-36, -30], [-39, -16], [-35.5, 0], [-38, 16], [-33, 32], [-25, 42], [-22, 54], [-26, 70], [-36, 96], [-40, 125], [-36, 152], [-44, 184]],
  rongSuoi: 1.5,
  nuoc: -0.14,
  // lối đá lát của khu vườn cũ
  loi: [[0, 26], [0.4, 18], [-1.5, 11], [-6, 6], [-9.5, 0], [-9.2, -7], [-5, -12.5], [2, -14.6], [9, -12], [12.5, -5], [11.2, 2], [6.5, 6.5], [0.5, 8.6], [-1.5, 11]],
  // lối sỏi nối các khu: [bề rộng cộng thêm, các điểm]
  duong: [
    [0.1, [[0, 26], [0.8, 34], [2, 46], [1.5, 58], [3, 70], [4, 78]]],
    [0.1, [[12.5, -5], [22, -5], [33, -2], [45, 3], [57, 1], [69, -5], [76, -8]]],
    [0.1, [[45, 3], [51, -14], [48, -30], [41, -42], [38, -51]]],
    [0.1, [[38, -51], [27, -57], [15, -58], [3, -52], [-7, -46], [-14, -36]]],
    [0.05, [[2, -14.6], [1, -25], [-4, -33], [-14, -36], [-24, -36.5], [-36, -36.5], [-46, -36], [-55, -26], [-60, -10], [-59, 5], [-52, 21], [-47, 36], [-43, 49]]],
    [-0.15, [[-9.5, 0.2], [-13.1, 2.15], [-20, 1.6], [-28, 0], [-35.5, 0], [-44, 0.5], [-59, 5]]],
    [0.05, [[-43, 49], [-33, 57], [-22.6, 60], [-11, 61], [1.5, 58]]],
    [0.05, [[2, 46], [16, 45], [30, 44], [45, 46], [58, 40], [63, 24], [60, 10], [57, 1]]],
    // các nhánh ra vòng ngoài và đường vòng nối năm khu xa
    [0.05, [[4, 78], [5, 88], [6, 97]]],
    [0.05, [[76, -8], [86, -13], [97, -14], [106, -19]]],
    [0.05, [[58, 40], [68, 50], [78, 60], [86, 68]]],
    [0.05, [[-59, 5], [-70, 4.5], [-82, 9], [-95, 12]]],
    [0.05, [[15, -58], [11, -70], [5, -84], [2, -96]]],
    [0, [[106, -19], [110, 0], [107, 22], [97, 45], [86, 68]]],
    [0, [[-95, 12], [-97, -14], [-86, -42], [-66, -71], [-36, -88], [-12, -97], [2, -96]]],
    [0, [[2, -96], [26, -92], [54, -84], [80, -64], [103, -52], [114, -35], [106, -19]]],
    [0, [[6, 97], [30, 97.5], [56, 90], [76, 77], [86, 68]]],
    [0, [[6, 97], [-10, 97.5], [-24, 93.6], [-33.5, 90], [-44, 86], [-62, 72], [-80, 50], [-92, 30], [-95, 12]]]
  ],
  // cầu gỗ và cầu cảng: tâm, hướng (rad, dọc cầu), nửa dài, nửa rộng, độ vồng
  cau: [
    { x: -35.5, z: 0, a: 0, l: 3.6, w: 0.95, v: 0.55 },
    { x: -36, z: -36.5, a: 0, l: 3.6, w: 0.95, v: 0.55 },
    { x: -22.6, z: 60, a: 0.17, l: 3.7, w: 0.95, v: 0.55 },
    { x: -33.5, z: 90, a: 0.367, l: 3.9, w: 0.95, v: 0.55 },
    { x: -16.4, z: -50.5, a: -0.12, l: 5.6, w: 1.05, v: 0, ben: true }
  ],
  bon: [ // bồn đất: x, z, rx, rz, góc, loài, số khóm, có đất?
    [-4.6, 15, 2.6, 1.5, 0.2, 'tulip', 14, 1], [4.6, 14.6, 2.4, 1.7, -0.3, 'hong', 6, 1], [4.4, 10.6, 1.6, 1.0, 0.4, 'vantho', 6, 1],
    [-3.6, 9.6, 1.7, 0.7, 0.75, 'muoigio', 6, 1], [-13, 7, 1.2, 4, 0.15, 'oaihuong', 8, 1], [-14.5, 15.5, 3.6, 3, 0, 'cuchoami', 11, 0],
    [14, 9, 1.3, 4, -0.1, 'huongduong', 9, 1], [17.5, 1, 2.6, 2.4, 0, 'daquy', 5, 0], [-12.8, -1.5, 1.8, 2.6, 0.1, 'camtucau', 5, 1],
    [13.2, -14.6, 2, 1.4, 0.5, 'thuocduoc', 5, 1], [1.2, -18.4, 2.5, 1.2, 0.05, 'loaken', 6, 1]
  ],
  le: [ // cây lẻ trong vườn cũ: loài, x, z
    ['xauho', -7.9, 3.8], ['xauho', 10.9, -0.6], ['xauho', -3.4, -12.9], ['colau', 8.7, -1.5], ['colau', 7.9, -6.4], ['colau', -1.4, -8.3],
    ['duongxi', -4.8, -6.6], ['duongxi', -12.4, -9.6], ['duongxi', -10.2, -11.6], ['duongxi', 6.6, -9.6],
    ['lan', -7.75, -1.55], ['quynh', -7.75, -4.6],
    ['sen', 1, -3.6], ['sen', 3.6, -1.5], ['sen', -1.5, -2.2], ['sung', 4.2, -5], ['sung', -0.6, -5.6], ['sung', 5.4, -2.6], ['sung', 0.2, -0.6], ['sung', 2.6, -6.4]
  ],
  // cây gỗ ghi được vào sổ: loài, x, z, cỡ. Bốn cây đầu là của vườn cũ.
  cay: [
    ['dao', -3.4, 21.2, 1], ['mai', 3.4, 21.2, 1], ['phong', -11.6, -6.6, 1], ['tre', 17.5, -17.5, 1],
    ['anhdao', -3.6, 33, 1], ['anhdao', 5.2, 37.5, 0.92], ['anhdao', -2.4, 43, 1.06], ['anhdao', 6.2, 51.5, 1], ['anhdao', -3.2, 55, 0.95], ['anhdao', 6.6, 64, 1.05], ['anhdao', -1.2, 69, 0.92],
    ['bachqua', -49, 53, 1.1], ['bachqua', -37, 47, 0.95], ['bachqua', -53, 43, 1], ['bachqua', -41, 58, 0.9], ['phong', -40.5, 42, 1.25], ['phong', -36, 62, 1.15], ['phong', -55, 51, 1.3],
    ['bachduong', -50, -9, 1], ['bachduong', -53.5, -5, 0.9], ['bachduong', -47, -14, 1.1], ['bachduong', -66, 0, 1], ['bachduong', -54, 12, 1.05], ['bachduong', -47, 8, 0.95],
    ['thong', -68, -14, 1.1], ['thong', -63, -20, 1], ['thong', -70, 10, 1.15], ['thong', -64, 16, 1], ['soi', -45, 17, 1], ['soi', 57.5, -9.5, 1.15],
    ['lieu', -14.5, -44.5, 1], ['lieu', -46.5, -42, 1.05], ['lieu', -57.5, -57, 1], ['lieu', -24, -70, 0.95],
    ['phuongtim', 31, -49, 1], ['phuongtim', 46, -46, 1.1], ['phuongtim', 47.5, -61, 0.95], ['phuongtim', 29, -64, 1],
    ['tudang', 9, -55, 1, 0.4636], ['co', 41, 38, 1], ['co', 57, 50, 1.1], ['co', 38.5, 52, 0.9]
  ],
  ghe: { x: -7.6, z: -3.05, yaw: Math.PI / 2 },
  // chỗ ngồi: x, z, hướng nhìn (yaw máy quay), tên nút
  ngoi: [
    { x: -7.6, z: -3.05, yaw: Math.PI / 2, ten: 'Ngồi ghế đá', bao: 'Ngồi ghế đá, ngắm ao và nghe gió' },
    { x: 38, z: -57.2, yaw: -2.55, ten: 'Ngồi trong chòi', bao: 'Từ chòi gỗ nhìn được cả khu vườn' },
    { x: -20.6, z: -50, yaw: -1.6, ten: 'Ngồi đầu bến', bao: 'Mặt hồ rộng, liễu buông sát nước' },
    { x: 55.2, z: -6.4, yaw: 2.4, ten: 'Ngồi dưới gốc sồi', bao: 'Bóng sồi mát rượi giữa đồng hoa' },
    { x: 4.6, z: 57.4, yaw: -1.3, ten: 'Ngồi ngắm anh đào', bao: 'Cánh anh đào rơi chầm chậm quanh ghế' },
    { x: 63.5, z: 3.2, yaw: 0.5, ten: 'Ngồi xích đu', bao: 'Xích đu đung đưa giữa đồng hoa', rieng: 1, du: 1 },
    { x: -98.9, z: 20, yaw: -Math.PI / 2, ten: 'Ngồi bên lửa trại', bao: 'Đêm xuống là bếp lửa bén lên', rieng: 1 },
    { x: -103.25, z: 10.3, yaw: Math.PI / 2, ten: 'Ngồi hiên nhà gỗ', bao: 'Hiên nhà nhìn ra rừng nấm', rieng: 1 }
  ],
  chong: { x: 38, z: -56, r: 2.7 },
  vao: { x: 0, z: 23, yaw: 0 },
  bienR: 122,
  // các khu: tên, tâm, bán kính, câu giới thiệu
  khu: [
    { id: 'vuon', ten: 'Vườn cũ', x: 0, z: 0, r: 27, mo: 'Ao sen, bồn hoa và ghế đá' },
    { id: 'dong', ten: 'Đồng hoa dại', x: 58, z: -2, r: 24, mo: 'Thảm hoa trải tới chân đồi' },
    { id: 'doi', ten: 'Đồi tím', x: 38, z: -55, r: 22, mo: 'Oải hương, phượng tím và chòi ngắm cảnh' },
    { id: 'ho', ten: 'Hồ liễu', x: -33, z: -55, r: 27, mo: 'Bến gỗ, liễu rủ và diên vĩ ven bờ' },
    { id: 'rung', ten: 'Rừng bạch dương', x: -58, z: 2, r: 25, mo: 'Bóng râm, chuông xanh và linh lan' },
    { id: 'thu', ten: 'Vườn lá vàng', x: -45, z: 50, r: 19, mo: 'Bạch quả vàng, phong đỏ và mẫu đơn' },
    { id: 'anhdao', ten: 'Lối anh đào', x: 2, z: 52, r: 22, mo: 'Hàng anh đào phủ kín lối sỏi' },
    { id: 'da', ten: 'Vườn đá', x: 48, z: 47, r: 17, mo: 'Xương rồng, sen đá trên nền sỏi ấm' },
    { id: 'coi', ten: 'Đồi cối xay', x: 99, z: -24, r: 23, mo: 'Cối xay gió, kiện rơm và ruộng hướng dương' },
    { id: 'phetich', ten: 'Phế tích đá', x: 87, z: 68, r: 20, mo: 'Cổng vòm cổ và hàng cột phủ dây leo' },
    { id: 'trai', ten: 'Vườn nhà kính', x: 8, z: 102, r: 20, mo: 'Nhà kính, giếng đá và thùng ong' },
    { id: 'nam', ten: 'Rừng nấm', x: -98, z: 13, r: 23, mo: 'Nhà gỗ, củi mục và nấm mọc khắp nơi' },
    { id: 'thonggia', ten: 'Rừng thông già', x: 2, z: -98, r: 22, mo: 'Lá khô, cành gãy và những thân cây đổ' }
  ],
  // công trình: r là vùng trống quanh công trình, p là vùng san phẳng, s là sân sỏi
  ct: [
    { id: 'daiphun', x: 2, z: 46, r: 3.9, p: 4.4, s: 4.7 },
    { id: 'coixay', x: 100, z: -28, yaw: -0.25, r: 3.7, p: 3.6, s: 3.2 },
    { id: 'nhago', x: -106, z: 12, yaw: Math.PI / 2, r: 5, p: 5, s: 0 },
    { id: 'luatrai', x: -100.5, z: 20, yaw: 0, r: 2.7, p: 2.6, s: 2.6 },
    { id: 'nhakinh', x: 17, z: 104.2, yaw: Math.PI, r: 5.2, p: 5.4, s: 0 },
    { id: 'guong', x: -38.4, z: 27.1, yaw: 0.303, r: 2.9, p: 0, s: 0 },
    { id: 'gieng', x: -6, z: 103, yaw: 0.4, r: 1.8, p: 1.8, s: 2 },
    { id: 'congda', x: 72, z: 54, yaw: Math.PI / 4, r: 1.6, p: 2.2, s: 0 },
    { id: 'cong', x: 0.35, z: 28, yaw: 0, r: 1.4, p: 0, s: 0 },
    { id: 'xichdu', x: 63.5, z: 3.2, yaw: Math.PI - 0.5, r: 1.9, p: 2, s: 0 },
    { id: 'be', x: 91.5, z: 72.5, r: 2.4, p: 6.4, s: 6.2 }
  ],
  cot: [[96.7, 71, 5], [96.2, 76.2, 6], [92.3, 78.2, 2], [87.4, 76.6, 4], [86.6, 72.6, 3], [95, 67.6, 6], [91, 66.9, 1]], cotDo: [82, 73.5],
  vom: [[0.9, 32.2, -0.1], [1.15, 34.9, -0.08], [1.4, 37.6, -0.06]],
  khuc: [[1.6, 0, Math.PI / 2], [-0.8, 1.4, -0.52], [-0.8, -1.4, 0.52]],
  thuyen: [[-19.6, -52, 1.69, '#5f7f86'], [-34, -60.5, 0.6, '#a8644a']],
  bien: [[5.6, 41.4, ['vuon', 'da', 'thu', 'trai']], [43.2, 5.2, ['vuon', 'dong', 'coi', 'doi']], [17.6, -55.4, ['doi', 'ho', 'thonggia']], [-57, 7.4, ['vuon', 'rung', 'nam', 'thu']], [8.2, 94.8, ['anhdao', 'trai', 'phetich', 'nam']], [57.2, 43, ['da', 'phetich', 'dong']]],
  rom: [[93, -21.4, 0.4], [94.8, -24.2, 1.2], [106.6, -26, 0.2], [109, -12.5, 0.9], [90, -30.5, 2], [103, -9.6, 1.5]],
  ong: [[24.6, 106.6, -0.2], [26.3, 105.6, 0.1], [28, 105, -0.1], [29.7, 104, 0.25]],
  thung: [[-101.6, 7.4], [-101.1, 6.5], [13, 98.9], [-40.9, 30.6], [96.6, -30.2]],
  xe: [21.8, 98.9, 0.6],
  tochim: [[-92.4, 8.6, 1.2], [4.8, -88, -0.6], [46.6, 12.4, 0.8], [-3.2, 94.8, 2.6]],
  quang: [[-99, 11], [-97.6, 13], [-99.5, 14], [-96, 11], [95, -17], [98, -19], [101, -17], [82, 64], [86, 72], [12, 97], [17, 95.5], [-4, 99.6]],   // chỗ giữ thoáng tầm nhìn
  tham: [-3.6, 49.4, 0.3],
  rao: [[[84, -19], [87, -31], [96, -39], [109, -36]], [[-6, 110], [6, 114.5], [24, 114]]]
};
export const KHU = Object.fromEntries(MAP.khu.map((k, i) => [k.id, Object.assign(k, { i })]));

function segD(px, pz, ax, az, bx, bz) { const vx = bx - ax, vz = bz - az, t = clamp(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(px - ax - vx * t, pz - az - vz * t); }
// Làm mềm các khúc gãy (Chaikin) để lối đi và suối uốn tự nhiên.
function mem(p, n) { for (let k = 0; k < n; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; if (i) q.push([lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)]); if (i < p.length - 2) q.push([lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75)]); } q.push(p[p.length - 1]); p = q; } return p; }
export const SUOI = mem(MAP.suoi, 2), DUONG = MAP.duong.map((d) => [d[0], mem(d[1], 2)]);
// Danh sách đoạn thẳng: [ax, az, bx, bz, cộng thêm, hộp bao]
const doan = (pts, w) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; o.push([a[0], a[1], b[0], b[1], w, Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]); } return o; };
const LOI_S = doan(MAP.loi, 0).concat(...DUONG.map((d) => doan(d[1], d[0])));
const SUOI_S = doan(SUOI, 0);
function gan(S, x, z, best = 1e9) {
  for (const s of S) {
    const dx = Math.max(s[5] - x, 0, x - s[6]), dz = Math.max(s[7] - z, 0, z - s[8]), k = best + s[4];
    if (k <= 0 || dx * dx + dz * dz > k * k) continue;
    const d = segD(x, z, s[0], s[1], s[2], s[3]) - s[4]; if (d < best) best = d;
  }
  return best;
}
// Khoảng cách tới lối đi gần nhất (mét, tính từ tim đường; mép đường quanh 0,8).
export function loiD(x, z) { return gan(LOI_S, x, z) + 0.12 * n2(x * 0.7, z * 0.7); }
// Bản nhanh khi chỉ cần biết trong vòng 3 m quanh lối
export function loiG(x, z) { return gan(LOI_S, x, z, 3) + 0.12 * n2(x * 0.7, z * 0.7); }
export function suoiM(x, z) { return gan(SUOI_S, x, z); }
// Khoảng cách "chuẩn hoá" tới mặt nước: dưới 1 là trong nước, trên 1 là trên bờ.
export function aoD(x, z) {
  const a = MAP.ao; let dx = (x - a.x) / a.rx, dz = (z - a.z) / a.rz;
  let d = Math.sqrt(dx * dx + dz * dz) * (1 + 0.06 * Math.sin(Math.atan2(dz, dx) * 3 + 1));
  if (x > -14 && x < 16 && z > -14 && z < 8) return d;
  const h = MAP.ho; dx = (x - h.x) / h.rx; dz = (z - h.z) / h.rz;
  const g = Math.atan2(dz, dx), e = Math.sqrt(dx * dx + dz * dz) * (1 + 0.07 * Math.sin(g * 3 + 0.6) + 0.045 * Math.sin(g * 5 + 2));
  if (e < d) d = e;
  if (x < -14) { const s = suoiM(x, z) / (MAP.rongSuoi * (1 + 0.16 * n2(x * 0.3, z * 0.3))); if (s < d) d = s; }
  return d;
}
// Khoảng cách tới mép nước tính bằng mét (gần đúng), để san phẳng hai bờ.
export function nuocM(x, z) {
  const a = MAP.ao, h = MAP.ho;
  const d = Math.hypot((x - a.x) / a.rx, (z - a.z) / a.rz), e = Math.hypot((x - h.x) / h.rx, (z - h.z) / h.rz);
  return Math.min((d - 1) * 5, (e - 1) * 14, suoiM(x, z) - MAP.rongSuoi);
}
export function bonD(x, z) {
  let best = 9, bi = -1;
  if (x * x + z * z < 900) MAP.bon.forEach((b, i) => { const c = Math.cos(b[4]), s = Math.sin(b[4]), dx = x - b[0], dz = z - b[1]; const u = (dx * c - dz * s) / b[2], v = (dx * s + dz * c) / b[3]; const d = Math.sqrt(u * u + v * v); if (d < best) { best = d; bi = i; } });
  return [best * (1 + 0.05 * n2(x * 1.3, z * 1.3)), bi];
}
export const CT = Object.fromEntries(MAP.ct.map((c) => [c.id, c]));
// Khoảng cách (mét) tới vùng trống quanh công trình gần nhất, âm là đang ở trong
export function ctD(x, z) { let b = 99; if (x * x + z * z < 600) return b; for (const c of MAP.ct) { const dx = x - c.x, dz = z - c.z; if (Math.abs(dx) > c.r + 4 || Math.abs(dz) > c.r + 4) continue; const d = Math.hypot(dx, dz) - c.r; if (d < b) b = d; } return b; }
// Độ cao mặt đất.
export function cao(x, z) {
  const r = Math.hypot(x, z);
  let h = 0.16 * n2(x * 0.08, z * 0.08) + 0.05 * n2(x * 0.31 + 5, z * 0.31);
  if (r > 26) {
    const bo = sm(0.4, 11, nuocM(x, z)), ra = sm(26, 44, r);
    let g = ra * (0.9 + 1.5 * n2(x * 0.028 + 7, z * 0.028 + 3) + 0.35 * n2(x * 0.11, z * 0.11));
    g += 7.2 * sm(27, 2, Math.hypot(x - 38, (z + 56) * 1.05));       // đồi tím
    g += 2.6 * sm(22, 2, Math.hypot(x + 49, z - 51));                 // gò lá vàng
    g += 1.5 * sm(20, 2, Math.hypot(x - 60, z + 6));                  // gốc sồi giữa đồng
    if (x > 70) { g += 4.6 * sm(27, 3, Math.hypot(x - 100, z + 27)); g += 1.8 * sm(22, 4, Math.hypot(x - 90, z - 71)); }   // đồi cối xay, gò phế tích
    h += g * bo;
    h += sm(126, 240, r) * (13 + 16 * (n2(x * 0.017 + 3, z * 0.017) * 0.5 + 0.5)) * (0.25 + 0.75 * bo);   // vòng đồi xa
  }
  if (r > 26) for (const c of MAP.ct) { const dx = x - c.x, dz = z - c.z; if (c.y == null || !c.p || Math.abs(dx) > c.p * 1.8 || Math.abs(dz) > c.p * 1.8) continue; h = lerp(c.y, h, sm(c.p, c.p * 1.8, Math.hypot(dx, dz))); }
  const d = aoD(x, z);
  if (d < 1.4) h = lerp(-0.85 + 0.12 * n2(x * 0.5, z * 0.5), h, sm(0.5, 1.28, d));
  const [bd, bi] = bonD(x, z);
  if (bi >= 0 && MAP.bon[bi][7] && bd < 1.1) h += 0.06 * sm(1.1, 0.75, bd);
  return h;
}
MAP.ct.map((c) => cao(c.x, c.z)).forEach((y, i) => { MAP.ct[i].y = y; });
// Mặt cầu gỗ: trả về độ cao mặt ván, hoặc null khi không đứng trên cầu.
MAP.cau.forEach((c) => {
  const ca = Math.cos(c.a), sa = Math.sin(c.a);
  c.y0 = c.ben ? 0.2 : cao(c.x - ca * c.l, c.z - sa * c.l) + 0.07; c.y1 = c.ben ? cao(c.x + ca * c.l, c.z + sa * c.l) + 0.07 : cao(c.x + ca * c.l, c.z + sa * c.l) + 0.07;
  if (c.ben) c.y1 = Math.max(0.2, c.y1);
});
export function vanCau(x, z) {
  for (const c of MAP.cau) {
    const dx = x - c.x, dz = z - c.z, ca = Math.cos(c.a), sa = Math.sin(c.a), u = dx * ca + dz * sa, w = -dx * sa + dz * ca;
    if (Math.abs(u) < c.l && Math.abs(w) < c.w) { const t = u / c.l; return lerp(c.y0, c.y1, t * 0.5 + 0.5) + c.v * (1 - t * t); }
  }
  return null;
}
// Chỗ đặt chân: mặt đất, ván cầu hoặc sàn chòi.
export function nen(x, z) {
  const v = vanCau(x, z), g = cao(x, z);
  if (v != null) return Math.max(v, g);
  if (Math.hypot(x - MAP.chong.x, z - MAP.chong.z) < MAP.chong.r) return cao(MAP.chong.x, MAP.chong.z) + 0.32;
  { const c = CT.nhago; if (x - c.x > 2.05 && x - c.x < 3.9 && Math.abs(z - c.z) < 2.85) return c.y + 0.41; }   // hiên nhà gỗ
  return g;
}
export function khuO(x, z) { let k = null, b = 1; for (const q of MAP.khu) { const d = Math.hypot(x - q.x, z - q.z) / q.r; if (d < b) { b = d; k = q; } } return k; }
export const khuK = (id, x, z) => { const q = KHU[id], dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz > q.r * q.r * 1.48) return 0; return sm(1.12, 0.72, Math.hypot(x - q.x, z - q.z) / q.r + 0.09 * n2(x * 0.16, z * 0.16)); };

// ---------- cây mọc sẵn ở các khu mới (tính lại mỗi lần mở, không nằm trong phần lưu) ----------
// [khu, loài, số cụm, cây mỗi cụm, bán kính cụm, khoảng cách tối thiểu, cờ: 'nuoc' dưới nước, 'bo' ven bờ, 'loi' dọc lối]
const MOC = [
  ['dong', 'mynhan', 8, 6, 1.7, 0.45], ['dong', 'thanhcuc', 7, 5, 1.5, 0.4], ['dong', 'saonhay', 7, 5, 1.8, 0.6], ['dong', 'cuctim', 5, 4, 1.4, 0.55], ['dong', 'lupin', 6, 5, 1.6, 0.5],
  ['dong', 'susan', 5, 5, 1.5, 0.5], ['dong', 'cohong', 6, 3, 1.8, 0.95], ['dong', 'cuchoami', 4, 4, 1.8, 0.65],
  ['doi', 'oaihuong', 11, 5, 2.1, 0.75], ['doi', 'phiyen', 5, 4, 1.3, 0.55], ['doi', 'dalanhuong', 5, 6, 1.1, 0.35], ['doi', 'luuly', 5, 5, 1.2, 0.4], ['doi', 'nghetay', 4, 6, 1.1, 0.3],
  ['ho', 'dienvi', 9, 5, 1.5, 0.45, 'bo'], ['ho', 'conen', 9, 4, 1.5, 0.6, 'mep'], ['ho', 'hoarum', 5, 4, 1.2, 0.55, 'bo'], ['ho', 'sen', 5, 3, 2.6, 1.3, 'nuoc'], ['ho', 'sung', 7, 3, 2, 1.0, 'nuoc'], ['ho', 'lucbinh', 6, 5, 1.6, 0.5, 'nuoc'], ['ho', 'colau', 5, 2, 1.4, 1.0, 'bo'],
  ['rung', 'chuongxanh', 10, 6, 1.8, 0.45], ['rung', 'maodia', 6, 4, 1.4, 0.55], ['rung', 'linhlan', 6, 5, 1.0, 0.35], ['rung', 'duongxi', 12, 2, 1.6, 1.0],
  ['thu', 'maudon', 7, 3, 1.5, 0.95], ['thu', 'doquyen', 6, 2, 1.6, 1.35], ['thu', 'pangxe', 5, 6, 1.0, 0.32, 'loi'],
  ['anhdao', 'thuytien', 8, 6, 1.2, 0.35, 'loi'], ['anhdao', 'tulip', 7, 6, 1.2, 0.34, 'loi'], ['anhdao', 'dalanhuong', 4, 6, 1, 0.34, 'loi'], ['anhdao', 'pangxe', 4, 6, 1, 0.32, 'loi'], ['anhdao', 'doquyen', 3, 2, 1.5, 1.35],
  ['da', 'kimho', 6, 3, 1.3, 0.75], ['da', 'taitho', 5, 2, 1.3, 1.1], ['da', 'senda', 7, 5, 0.9, 0.34], ['da', 'nhadam', 5, 3, 1.1, 0.65], ['da', 'thua', 5, 2, 1.4, 1.2], ['da', 'thiendieu', 4, 2, 1.3, 1.0],
  ['nam', 'namtan', 9, 3, 1.3, 0.42, 'cui'], ['nam', 'namthong', 7, 3, 1.3, 0.42, 'cui'], ['nam', 'nammonga', 7, 4, 1.2, 0.34, 'cui'], ['nam', 'nammuc', 6, 3, 1.1, 0.4, 'loi'], ['nam', 'namtim', 6, 3, 1.2, 0.4, 'cui'], ['nam', 'namda', 10, 4, 1.2, 0.3, 'cui'], ['nam', 'duongxi', 9, 2, 1.6, 1.0], ['nam', 'maodia', 3, 3, 1.3, 0.55],
  ['thonggia', 'namthong', 5, 3, 1.3, 0.42, 'cui'], ['thonggia', 'namtan', 5, 3, 1.3, 0.42, 'cui'], ['thonggia', 'namda', 4, 4, 1.2, 0.3, 'cui'], ['thonggia', 'duongxi', 10, 2, 1.6, 1.0], ['thonggia', 'linhlan', 4, 5, 1.0, 0.35],
  ['rung', 'namtan', 3, 3, 1.2, 0.42, 'cui'], ['thu', 'namtim', 3, 3, 1.2, 0.4], ['thu', 'nammonga', 3, 4, 1.2, 0.34],
  ['coi', 'huongduong', 9, 5, 2, 0.72], ['coi', 'mynhan', 6, 6, 1.8, 0.45], ['coi', 'lupin', 4, 5, 1.6, 0.5], ['coi', 'thanhcuc', 5, 5, 1.5, 0.4],
  ['phetich', 'oaihuong', 4, 4, 1.7, 0.75], ['phetich', 'phiyen', 4, 4, 1.3, 0.55], ['phetich', 'doquyen', 4, 2, 1.6, 1.35], ['phetich', 'senda', 4, 4, 0.9, 0.34], ['phetich', 'duongxi', 4, 2, 1.5, 1.0],
  ['trai', 'hong', 4, 4, 1.7, 0.85], ['trai', 'thuocduoc', 4, 4, 1.6, 0.8], ['trai', 'camtucau', 3, 3, 1.7, 1.1], ['trai', 'vantho', 4, 5, 1.3, 0.5], ['trai', 'tulip', 4, 6, 1.2, 0.34], ['trai', 'pangxe', 3, 6, 1, 0.32, 'loi']
];
// Cây trồng trong nhà kính: loài, ngang, dọc (theo trục nhà kính)
const TRONG_NHA = [['lan', -1.7, 2.6], ['lan', -1.9, 1.6], ['lan', -1.6, 0.6], ['quynh', -1.85, -0.5], ['thiendieu', -1.75, -1.9], ['hoarum', 1.75, 1.6], ['hoarum', 1.6, 0.8], ['thuocduoc', 1.8, -0.2], ['dalanhuong', 1.55, -1.1], ['dalanhuong', 1.9, -1.4], ['dalanhuong', 1.6, -1.75], ['loaken', 1.75, -2.5], ['loaken', 1.35, -2.2]];

// ---------- thân cây đổ, củi mục và gốc cụt: [x, z, hướng, dài, bán kính, kiểu, khu] (kiểu 3 là gốc cụt) ----------
export const CUI = (() => {
  const r = rng(6021), out = [], moc = MAP.cay.concat(MAP.cot.map((c) => ['', c[0], c[1]]));
  const NHIEU = { nam: 17, thonggia: 15, rung: 7, thu: 4, phetich: 3, doi: 2, ho: 2 };
  for (const id in NHIEU) { const K = KHU[id]; let c = 0, t = 0; while (c < NHIEU[id] && t++ < 400) {
    const a = r() * TAU, q = Math.sqrt(r()) * K.r * 0.92, x = K.x + Math.cos(a) * q, z = K.z + Math.sin(a) * q, k = r() < 0.24 ? 3 : Math.floor(r() * 3), l = k === 3 ? 0.6 : 1.7 + r() * 2.1, y = r() * TAU, ex = Math.cos(y) * l / 2, ez = -Math.sin(y) * l / 2;
    if (Math.hypot(x, z) > MAP.bienR - 2 || [-1, 0, 1].some((e) => loiD(x + ex * e, z + ez * e) < 1.7 || aoD(x + ex * e, z + ez * e) < 1.35 || ctD(x + ex * e, z + ez * e) < 0.4 || moc.some((m) => Math.hypot(m[1] - x - ex * e, m[2] - z - ez * e) < 1.1)) || out.some((o) => Math.hypot(o[0] - x, o[1] - z) < 3.6)) continue;
    out.push([x, z, y, l, k === 3 ? 0.26 + r() * 0.12 : 0.17 + r() * 0.13, k, id]); c++;
  } }
  return out;
})();
// Điểm có nằm trong thân củi không
export function trongCui(o, x, z, du = 0.06) { const dx = x - o[0], dz = z - o[1], c = Math.cos(o[2]), s = Math.sin(o[2]); return Math.abs(dx * c - dz * s) < o[3] / 2 + du && Math.abs(dx * s + dz * c) < o[4] + du; }
export function cayMoc(nv) {
  const r = rng(90125), out = [], o = new Map(), key = (x, z) => Math.floor(x / 2) + ',' + Math.floor(z / 2);
  const du = (x, z, d) => { const a = Math.floor(x / 2), b = Math.floor(z / 2); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const c of o.get((a + i) + ',' + (b + j)) || []) if (Math.hypot(c.x - x, c.z - z) < Math.max(d, c.d * 0.8)) return false; return true; };
  for (const [kid, id, nc, m, rc, gap, co] of MOC) {
    const K = KHU[kid]; let c = 0, thu = 0;
    while (c < nc && thu++ < nc * 40) {
      const a = r() * TAU, q = Math.sqrt(r()) * K.r * 0.94; let cx = K.x + Math.cos(a) * q, cz = K.z + Math.sin(a) * q;
      if (co === 'cui') { const ds = CUI.filter((o) => o[6] === kid), o = ds[Math.floor(r() * ds.length)], e = (r() - 0.5) * o[3]; cx = o[0] + Math.cos(o[2]) * e; cz = o[1] - Math.sin(o[2]) * e; }
      if (Math.hypot(cx, cz) > MAP.bienR - 3) continue;
      const w = aoD(cx, cz);
      if (co === 'nuoc' ? w > 0.82 || w < 0.35 : co === 'mep' ? w < 0.86 || w > 1.06 : co === 'bo' ? w < 1.13 || w > 1.42 : w < 1.3) continue;
      if (ctD(cx, cz) < 0.3) continue;
      const l = loiD(cx, cz); if (co === 'loi' ? l < 1.1 || l > 3.4 : l < 1) continue;
      let n = 0, t2 = 0; const v = Math.floor(r() * 9);
      while (n < m && t2++ < 40) {
        const b = r() * TAU, e = Math.sqrt(r()) * rc, x = cx + Math.cos(b) * e, z = cz + Math.sin(b) * e, d = aoD(x, z);
        if (co === 'nuoc' ? d > 0.86 : co === 'mep' ? d < 0.82 || d > 1.1 : d < 1.12) continue;
        if (loiD(x, z) < 0.85 || ctD(x, z) < 0.1 || CUI.some((o) => trongCui(o, x, z)) || MAP.cot.some((o) => Math.hypot(o[0] - x, o[1] - z) < 0.8) || vanCau(x, z) != null || Math.hypot(x - MAP.chong.x, z - MAP.chong.z) < 3.4 || !du(x, z, gap)) continue;
        if (MAP.cay.some((t) => Math.hypot(t[1] - x, t[2] - z) < (t[0] === 'tudang' ? 2.4 : 0.8))) continue;
        const p = { id, v: (v + (r() < 0.25 ? 1 : 0)) % (nv(id) || 1), x: +x.toFixed(2), z: +z.toFixed(2), yaw: +(r() * TAU).toFixed(2), s: +(0.82 + r() * 0.36).toFixed(2), g: 1, moc: 1, d: gap };
        out.push(p); const k = key(x, z); if (!o.has(k)) o.set(k, []); o.get(k).push(p); n++;
      }
      if (n) c++;
    }
  }
  { const c = CT.nhakinh, k = Math.cos(c.yaw), s = Math.sin(c.yaw); TRONG_NHA.forEach(([id, u, w], i) => out.push({ id, v: i % (nv(id) || 1), x: +(c.x + u * k + w * s).toFixed(2), z: +(c.z - u * s + w * k).toFixed(2), yaw: i * 1.7, s: 0.95, g: 1, moc: 1, d: 0.4 })); }
  return out;
}

// ---------- cây tạo cảnh (không ghi sổ): rừng trong khu và vành rừng ngoài rìa ----------
export function rungCanh(nXa) {
  const VAT_ = MAP.cot.concat(MAP.rom, MAP.ong, MAP.bien, MAP.tochim, MAP.thung, MAP.quang, [MAP.tham, MAP.cotDo, MAP.xe]);
  const r = rng(5150), out = [], xa = (x, z, d) => out.every((c) => Math.abs(c[1] - x) > d || Math.abs(c[2] - z) > d || Math.hypot(c[1] - x, c[2] - z) > d) && MAP.cay.every((c) => Math.hypot(c[1] - x, c[2] - z) > d);
  const thoang = (x, z) => aoD(x, z) > 1.35 && loiD(x, z) > 1.7 && vanCau(x, z) == null && ctD(x, z) > 1.5 && VAT_.every((o) => Math.abs(o[0] - x) > 2 || Math.abs(o[1] - z) > 2 || Math.hypot(o[0] - x, o[1] - z) > 2) && CUI.every((o) => Math.abs(o[0] - x) > 3 || Math.abs(o[1] - z) > 3 || !trongCui(o, x, z, 0.7));
  const rai = (kid, ds, n, d, r0 = 0, r1 = 1) => { const K = KHU[kid]; let c = 0, t = 0; while (c < n && t++ < n * 30) { const a = r() * TAU, q = (r0 + (r1 - r0) * Math.sqrt(r())) * K.r, x = K.x + Math.cos(a) * q, z = K.z + Math.sin(a) * q; if (Math.hypot(x, z) < 30 || !thoang(x, z) || !xa(x, z, d)) continue; out.push([ds[Math.floor(r() * ds.length)], x, z, 0.8 + r() * 0.45, r() * TAU]); c++; } };
  rai('rung', ['bachduong', 'bachduong', 'thong', 'soi'], 44, 3.1);
  rai('thu', ['phong', 'bachqua', 'soi'], 9, 4.2, 0.4, 1.05);
  rai('ho', ['lieu', 'soi', 'bachduong'], 7, 5, 0.86, 1.05);
  rai('doi', ['phuongtim', 'soi'], 5, 6, 0.72, 1.05);
  rai('dong', ['soi', 'bachduong'], 4, 9, 0.8, 1.05);
  rai('anhdao', ['anhdao', 'soi'], 7, 5, 0.45, 1.05);
  rai('nam', ['soi', 'soi', 'thong', 'bachduong'], 40, 3.6);
  rai('thonggia', ['thong', 'thong', 'thong', 'bachduong'], 46, 3.1);
  rai('coi', ['soi', 'bachduong'], 4, 9, 0.8, 1.05);
  rai('phetich', ['soi', 'thong', 'phuongtim'], 7, 6, 0.6, 1.05);
  rai('trai', ['anhdao', 'soi', 'bachqua'], 7, 6, 0.6, 1.05);
  // khoảng giữa hai vòng khu: lùm cây thưa
  { let t = 0, c = 0; while (c < 92 && t++ < 2600) { const a = r() * TAU, q = 62 + r() * 60, x = Math.cos(a) * q, z = Math.sin(a) * q; if (khuO(x, z) || n2(x * 0.05 + 3, z * 0.05) < -0.25 || !thoang(x, z) || !xa(x, z, 4.6)) continue; out.push([['soi', 'soi', 'bachduong', 'thong', 'thong', 'phong'][Math.floor(r() * 6)], x, z, 0.8 + r() * 0.5, r() * TAU]); c++; } }
  // cây rải giữa các khu: vành quanh vườn cũ
  let t = 0, c = 0;
  while (c < 26 && t++ < 900) { const a = r() * TAU, q = 28 + r() * 13, x = Math.cos(a) * q, z = Math.sin(a) * q; if (!thoang(x, z) || !xa(x, z, 4.4) || (z > 18 && Math.abs(x) < 7)) continue; out.push([['soi', 'soi', 'bachduong', 'thong', 'phong'][Math.floor(r() * 5)], x, z, 0.72 + r() * 0.4, r() * TAU]); c++; }
  const gan_ = out.length; t = 0;
  while (out.length < gan_ + nXa && t++ < nXa * 12) { const a = r() * TAU, q = 125 + Math.pow(r(), 1.4) * 110, x = Math.cos(a) * q, z = Math.sin(a) * q; if (aoD(x, z) < 1.6 || out.slice(gan_).some((o) => Math.abs(o[1] - x) < 2.6 && Math.abs(o[2] - z) < 2.6)) continue; const k = n2(x * 0.03 + 9, z * 0.03) + (r() - 0.5) * 0.7; out.push([k > 0.12 ? 'thong' : k > -0.2 ? 'soi' : r() < 0.6 ? 'bachduong' : 'soi', x, z, 0.95 + r() * 0.65, r() * TAU]); }
  return out;
}
