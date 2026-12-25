/* Kiểm mọi căn phòng của Người giữ cửa: bản đồ hợp lệ, lời giải đi trọn, và máy tìm lại đúng số bước ít nhất.
   Cách chạy: node tool/nguoigiucua-check.js [phần thứ mấy] [tổng số phần]   (chia phần để chạy song song) */
const NGC = require('../game/nguoigiucua/ngc-luat.js'); require('../game/nguoigiucua/ngc-man.js'); const { Van } = NGC, [, , tu = 0, chia = 1] = process.argv;
let loi = 0, dem = 0, khop = 0, nang = 0; const bao = s => { loi++; console.log('LỖI', s); };
const phong = NGC.MAN.map((m, i) => ({ ten: `tầng ${i + 1} ${m.ten}`, m })).concat(...NGC.DEM.map((d, t) => d.map((m, i) => ({ ten: `đêm thứ ${t + 2} số ${i}`, m }))));
phong.forEach(({ ten, m }, i) => {
  if (i % chia != tu) return; dem++; let M = m;
  if (m.phongDau) { M = Object.assign({}, m, { m: NGC.PHONG.lai, T: NGC.PHONG.T, mau: -1, san: [{ d: 1, t0: 0, p: [0, 1, 2, 3, 4].map(k => NGC.PHONG.duoi + k), ra: 1 }] }); const g = NGC.giai(new Van(M), { m: 3 }); if (!g || g === 'nang') return bao(ten + ': không giải được'); M.b = g.buoc; M.g = g.chuoi; }
  const R = M.m.split('/'); if (R.some(r => r.length !== R[0].length)) return bao(ten + ': hàng lệch'); if ((M.m.match(/@/g) || []).length !== 1 || !/[<>]/.test(M.m)) return bao(ten + ': thiếu người hoặc cửa ra');
  const v = Van.tua(M, M.g); if (!v || !v.xong) return bao(ten + ': lời giải không ra được'); if (v.buoc !== M.b) return bao(`${ten}: lời giải ${v.buoc} bước, ghi ${M.b}`); if (v.B.T > 16) return bao(ten + ': đêm quá dài cho dải nhịp');
  const g = NGC.giai(new Van(M), { m: 7, tran: 260000 }); if (g === 'nang') nang++; else if (!g) bao(ten + ': máy bảo không có lời giải'); else if (g.buoc < M.b) bao(`${ten}: máy tìm ra ${g.buoc} bước, ghi ${M.b}`); else khop++; // máy trong game dừng ở số lượt gương ít nhất nên có thể ra dài hơn số ghi
});
// tầng 8 dùng lại đúng đường người chơi đã đi ở khúc dạo: mọi cách đi có thể có đều phải giải được
if (+tu === 0) {
  const P = NGC.PHONG, duong = new Map(), buoc = {}; let cach = 0;
  (function di(s) { const v = Van.tua({ m: P.dao, T: P.T, san: P.san }, s); if (!v) return; if (v.xong) { cach++; duong.set(v.cuoi.p.join(), [s, v.cuoi]); return; } if (s.length <= P.T) for (const c of 'RLW') di(s + c); })('');
  for (const [s, c] of duong.values()) { const M = { m: P.lai, T: P.T, mau: -1, san: [{ d: 1, t0: 0, p: c.p.slice(), ra: c.ra }] }, g = NGC.giai(new Van(M), { m: 3 }); if (!g || g === 'nang') { bao(`tầng 8 bí khi khúc dạo đi ${s}`); continue; } const v = Van.tua(M, g.chuoi); if (!v || !v.xong || v.buoc !== g.buoc) bao(`tầng 8: lời giải sai khi khúc dạo đi ${s}`); buoc[g.buoc] = (buoc[g.buoc] || 0) + 1; }
  console.log(`Khúc dạo có ${cach} cách đi qua được (${duong.size} đường khác nhau); số bước ít nhất ở tầng 8:`, buoc);
}
console.log(`Đã kiểm ${dem} phòng: ${khop} phòng không có cách nào ngắn hơn số ghi, ${nang} phòng quá nhiều ngả để máy này soát lại, ${loi} lỗi.`); process.exit(loi ? 1 : 0);
