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
  const g = NGC.giai(new Van(M), { m: 7, tran: 260000 }); if (g === 'nang') nang++; else if (!g) bao(ten + ': máy bảo không có lời giải'); else if (g.buoc !== M.b) bao(`${ten}: máy tìm ra ${g.buoc} bước, ghi ${M.b}`); else khop++;
});
console.log(`Đã kiểm ${dem} phòng: ${khop} phòng khớp số bước ít nhất, ${nang} phòng quá nhiều ngả để máy này soát lại, ${loi} lỗi.`); process.exit(loi ? 1 : 0);
