/* Pháp sư phép - đọc 21 điểm bàn tay của MediaPipe thành số ngón đang giơ, và lọc thành một lần ra phép. Không vẽ gì. */
const xa = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export function docTay(l, W, w, h, cu) {
  const D = W || l.map(p => ({ x: p.x * w, y: p.y * h, z: p.z * w })), ck = xa(D[0], D[9]) || 1e-6, tre = i => (cu ? (cu.bit[i] ? -1 : 1) : 0), bit = [0, 0, 0, 0, 0];
  bit[0] = xa(D[4], D[9]) / ck > 0.67 + 0.05 * tre(0) ? 1 : 0;                       // ngón cái: đầu ngón rời lòng bàn tay
  for (let f = 1; f < 5; f++) { const i = 1 + f * 4; bit[f] = xa(D[i + 3], D[0]) / xa(D[i + 1], D[0]) > 1.05 + 0.05 * tre(f) ? 1 : 0; }   // đầu ngón xa cổ tay hơn khớp giữa
  const q = l.map(p => [1 - p.x, p.y]);                                              // toạ độ như soi gương, 0..1
  return { bit, so: bit.reduce((a, b) => a + b, 0), q, co: Math.hypot((q[0][0] - q[9][0]) * w, (q[0][1] - q[9][1]) * h) / h };
}
/* Mỗi lần số ngón đổi và giữ yên đủ lâu thì ra một phép. Muốn ra lại phép cũ phải nắm tay (hoặc đổi số) rồi giơ lại.
   giu: mili giây phải giữ yên; ngón đang bung dở từ 0 tới 5 sẽ lướt qua các số ở giữa nên không được tính. */
export function taoLoc(giu = 150, mau = 3) {
  let s = -1, tu = 0, dem = 0, da = 0;
  return { get so() { return s; }, get giu() { return tu; }, xoa() { s = -1; dem = 0; da = 0; },
    nhan(so, t) {
      if (so !== s) { s = so; tu = t; dem = 1; return 0; }
      dem++; if (t - tu < giu || dem < mau) return 0;
      if (so === 0) { da = 0; return 0; }
      if (so === da) return 0; da = so; return so;
    } };
}
/* Phòng tối: đo độ sáng mỗi 12 khung, tối thì làm mờ nhẹ cho bớt nhiễu hạt rồi nhân sáng trước khi nhận tay. Đủ sáng thì trả nguyên khung.
   he: hệ số nhân; không để vùng sáng nhất (bàn tay có đèn rọi) bị cháy trắng. */
export function taoSang(taoCv) {
  let n = 0, he = 1, c = null, x = null; const o = taoCv(16, 16), ox = o.getContext('2d', { willReadFrequently: true });
  return { get he() { return he; }, sua(anh) {
    if (n++ % 12 === 0) { ox.drawImage(anh, 0, 0, 16, 16); const d = ox.getImageData(0, 0, 16, 16).data, v = []; for (let i = 0; i < d.length; i += 4) v.push(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); v.sort((a, b) => a - b); const tb = v.reduce((a, b) => a + b, 0) / 256; he = tb > 75 ? 1 : Math.max(1, Math.min(3.2, 105 / Math.max(tb, 1), 235 / Math.max(v[243], 1))); }
    if (he < 1.15) return anh;
    if (!c || c.width !== anh.width || c.height !== anh.height) { c = taoCv(anh.width, anh.height); x = c.getContext('2d'); }
    x.filter = `blur(${(anh.height / 400).toFixed(2)}px) brightness(${he.toFixed(2)})`; x.drawImage(anh, 0, 0); return c;
  } };
}
