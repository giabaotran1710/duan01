/* Pháp sư phép - luật chơi thuần, không vẽ. Cầu dài từ z = 1 (cổng) về 0 (pháp sư).
   Phép: 1 lửa, 2 băng, 3 sét, 4 gió, 5 khiên. Hệ của quái: 0 băng, 1 lửa, 2 nước, 3 khói, 4 đá. Phép k khắc hệ k - 1. */
export const PHEP = ['', 'Lửa', 'Băng', 'Sét', 'Gió', 'Khiên'], HE = ['bang', 'lua', 'nuoc', 'khoi', 'da'];
const KEP = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const VUNG_KHIEN = 0.13, KHIEN_LAU = 0.95, GHEP = 2.4, DAU_TRUM = 24;
export function taoVan(rnd = Math.random) {
  const V = { t: 0, quai: [], mang: 3, diem: 0, ha: 0, chuoi: 0, chuoiMax: 0, trum: 0, khien: 0, hoi: 0, het: false, su: [], so: 0, ra: 1.1, doi: 0, choTrum: DAU_TRUM };
  const bao = (k, o = {}) => V.su.push({ k, ...o });
  const muc = () => KEP(V.t / 165) + Math.max(0, V.t - 165) / 400;                    // 0 lúc đầu, 1 sau gần ba phút, rồi vẫn tăng
  V.muc = muc;
  V.heSo = () => 1 + Math.min(4, Math.floor(V.chuoi / 8));
  const lan = () => { const c = [-0.62, 0, 0.62].filter(x => !V.quai.some(q => q.z > 0.72 && Math.abs(q.x - x) < 0.3)); return c.length ? c[Math.floor(rnd() * c.length)] : (rnd() - 0.5); };
  function sinh() {
    const m = muc(), i = V.so++;
    if (V.choTrum <= 0 && !V.quai.length) {                                          // trùm: lõi đổi hệ sau mỗi phép trúng
      const n = 6 + Math.min(6, V.trum * 2), l = []; while (l.length < n) { const h = Math.floor(rnd() * 4); if (h !== l[l.length - 1]) l.push(h); }
      V.quai.push({ id: i, loai: 'trum', lop: l, goc: [...l], x: 0, z: 1, v: 1 / Math.max(9, 15 - V.trum * 1.6), dien: 0, choang: 0, vo: 0, sinh: V.t }); V.choTrum = DAU_TRUM + V.trum * 3; bao('trum'); bao('ra', { q: V.quai[0] }); V.ra = 5; return;
    }
    if (V.choTrum <= 0) { V.ra = 0.3; return; }
    const loaiMo = i < 2 ? 1 : i < 4 ? 2 : i < 7 ? 3 : i < 10 ? 4 : 5; let he = i < 4 ? i % loaiMo : Math.floor(rnd() * loaiMo); if (i === 10 || i === 4 || i === 7) he = loaiMo - 1;
    const tg = 8.2 - 4.0 * Math.min(1.35, m);                                         // giây đi hết cầu
    if (he === 4) V.quai.push({ id: i, loai: 'da', lop: [4], x: (rnd() - 0.5) * 0.5, z: 1, v: 1 / (tg * 0.8), dien: 0, choang: 0, vo: 0, sinh: V.t, huc: 0 });
    else {
      const p2 = V.t < 32 ? 0 : KEP((V.t - 32) / 90) * 0.55, p3 = V.t < 100 ? 0 : KEP((V.t - 100) / 90) * 0.3, r = rnd(), n = r < p3 ? 3 : r < p3 + p2 ? 2 : 1, l = [he];
      while (l.length < n) { const h = Math.floor(rnd() * 4); if (h !== l[0]) l.unshift(h); }                      // lớp ngoài cùng đứng đầu, thân đứng cuối
      V.quai.push({ id: i, loai: HE[he], lop: l, goc: [...l], x: lan(), z: 1, v: 1 / (tg * (1 + 0.16 * (n - 1))), dien: 0, choang: 0, vo: 0, sinh: V.t });
    }
    bao('ra', { q: V.quai[V.quai.length - 1] }); V.choTrum--; V.ra = Math.max(0.62, 2.7 - 1.75 * m) * (0.8 + rnd() * 0.45) + (V.quai[V.quai.length - 1].lop.length - 1) * 0.45;
  }
  /* mục tiêu là con gần nhất không phải cừu đá; cừu đá chỉ khiên đỡ được */
  V.muc_tieu = () => V.quai.reduce((a, q) => q.loai !== 'da' && q.z < 0.97 && (!a || q.z < a.z) ? q : a, null);
  V.ra_phep = k => {
    if (V.het || !k) return null;
    if (k === 5) { if (V.hoi > 0) { bao('hut', { k5: 1 }); return null; } V.khien = KHIEN_LAU; V.hoi = KHIEN_LAU + 0.75; bao('khien'); return null; }
    const q = V.muc_tieu(); if (!q) { bao('hut', { phep: k }); return null; }
    if (q.lop[0] === k - 1) {
      q.lop.shift(); q.vo = GHEP; V.chuoi++; V.chuoiMax = Math.max(V.chuoiMax, V.chuoi); q.choang = q.loai === 'trum' ? 0.35 : 0.22;
      const d = 10 * V.heSo(); V.diem += d;
      if (!q.lop.length) { V.quai.splice(V.quai.indexOf(q), 1); V.ha++; if (q.loai === 'trum') { V.trum++; V.diem += 100 * V.heSo(); bao('hatrum', { q, phep: k, d }); V.ra = 1.6; } else bao('ha', { q, phep: k, d }); }
      else bao('vo', { q, phep: k, d });
    } else { V.chuoi = 0; q.dien = Math.min(3, q.dien + 1); if (q.loai === 'trum' && q.lop.length < q.goc.length) q.lop.unshift(q.goc[q.goc.length - q.lop.length - 1]); bao('sai', { q, phep: k }); }
    return q;
  };
  V.buoc = dt => {
    if (V.het) return; V.t += dt; V.khien = Math.max(0, V.khien - dt); V.hoi = Math.max(0, V.hoi - dt); V.ra -= dt; if (V.ra <= 0) sinh();
    for (const q of [...V.quai]) {
      if (q.choang > 0) q.choang -= dt; else {
        let v = q.v * (1 + 0.38 * q.dien); if (q.loai === 'da' && q.z < 0.55) { if (!q.huc) { q.huc = 1; bao('huc', { q }); } v *= 2.1; } q.z -= v * dt; }
      if (q.goc && q.goc.length > 1 && q.loai !== 'trum' && q.lop.length < q.goc.length && (q.vo -= dt) <= 0) { q.lop = [...q.goc]; bao('moc', { q }); }      // chậm tay thì lớp giáp mọc lại
      if (q.loai === 'da' && V.khien > 0 && q.z < VUNG_KHIEN) { V.quai.splice(V.quai.indexOf(q), 1); V.ha++; V.chuoi++; V.chuoiMax = Math.max(V.chuoiMax, V.chuoi); const d = 15 * V.heSo(); V.diem += d; bao('do', { q, d }); continue; }
      if (q.z <= 0.02) { V.quai.splice(V.quai.indexOf(q), 1); V.mang -= q.loai === 'trum' ? 2 : 1; V.chuoi = 0; if (q.loai === 'trum') V.ra = 1.6; V.mang = Math.max(0, V.mang); bao('trung', { q }); if (V.mang <= 0) { V.het = true; bao('het'); return; } }
    }
  };
  return V;
}
