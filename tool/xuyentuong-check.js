// Kiểm mọi khối của Vật thể xuyên tường: đủ ba bóng, liền một mảnh, lọt đúng lỗ, xoay bừa không lọt.
// Chạy: node tool/xuyentuong-check.js (không cần trình duyệt, khoảng 10 giây)
require('../game/xuyentuong/xt-hinh.js'); require('../game/xuyentuong/xt-khoi.js'); const K = globalThis.XTK, DS = globalThis.XT_KHOI_DS;
const NOI = .075; let te = 0; const t0 = Date.now(); const gh = [], lx = [];
DS.forEach((ids, i) => { const t = Date.now(), k = K.tac(ids), dt = Date.now() - t; const ra = K.HUONG.map(h => { const lo = h.soi ? K.lat(k.dac[h.mat]) : k.dac[h.mat]; return { l: K.doLech(k, h.q, h.n, lo, NOI), lo, h }; });
  // góc lệch tối đa còn lọt; và tỉ lệ hướng bừa cũng lọt
  const goc = ra.slice(0, 3).map(r => { let a = 0; while (a < 20 && K.doLech(k, r.h.q + a, r.h.n, r.lo, NOI) <= 0) a++; return a; });
  const bua = ra.slice(0, 3).map(r => { let c = 0; for (let q = 0; q < 360; q += 30) for (const n of [-60, -30, 0, 30, 60]) if (K.doLech(k, q + 15, n, r.lo, NOI) <= 0) c++; return c; });
  gh.push(...goc); lx.push(...bua); const xau = ra.some(r => r.l > 0) || k.manh > 1 || Math.min(...goc) < 3 || Math.max(...bua) > 3; if (xau) te++; if (i < 6 || xau || k.manh > 1) console.log(i, ids.join(' '), 'đỉnh', k.P.length / 3, 'tam giác', k.I.length / 3, 'mảnh', k.manh, dt + 'ms', 'lệch', ra.map(r => r.l.toFixed(3)).join(' '), 'góc', goc.join('/'), 'bừa', bua.join('/')); });
console.log('hỏng', te, 'góc trung bình', gh.reduce((a, b) => a + b) / gh.length, 'nhỏ nhất', Math.min(...gh), 'bừa/60 tb', lx.reduce((a, b) => a + b) / lx.length, 'max', Math.max(...lx), (Date.now() - t0) + 'ms');
process.exit(te ? 1 : 0);
