// Kiểm tra Tầng tầng lớp lớp trên Node: màn nào cũng giải được, số lần vuốt ngắn nhất ghi trong màn là đúng
// (đi lại lời giải do bộ dò riêng tìm ra), số lần cho phép đủ, và sinh lại thì ra đúng màn cũ.
// Chạy:  node tool/tanglop-test.js [số màn mỗi mức]
'use strict';
const T = require('../game/tanglop/tanglop-core.js');
const n = +process.argv[2] || 40; let bad = 0;
for (let k = 0; k < T.TUT_N; k++) { const L = T.tutorial(k); if (!L.par || !L.goal) bad++; console.log('học chơi', k + 1, 'ngắn nhất', L.par, 'được', L.limit); }
for (const m of Object.keys(T.MODES)) {
  const pars = []; let tmax = 0, sum = 0;
  for (let lv = 1; lv <= n; lv++) {
    const t0 = Date.now(), L = T.level(m, lv), dt = Date.now() - t0; tmax = Math.max(tmax, dt); sum += dt;
    if (!L) { bad++; console.log(m, lv, 'KHÔNG SINH ĐƯỢC'); continue; }
    pars.push(L.par);
    if (L.slots.length !== T.MODES[m].sheets || L.limit !== L.par + T.MODES[m].slack) { bad++; console.log(m, lv, 'sai số tờ / số lần'); }
    if (lv <= 12) { // giải lại bằng bộ dò khác rồi đi thử
      const s = T.solve(L.slots, L.start, L.goal); let p = L.start; if (s) for (const d of s) p = T.step(L.slots, p, d);
      if (!s || s.length !== L.par || p.join() !== L.goal.join()) { bad++; console.log(m, lv, 'lời giải sai', s && s.length, L.par); }
      if (JSON.stringify(T.level(m, lv)) !== JSON.stringify(L)) { bad++; console.log(m, lv, 'sinh lại ra màn khác'); }
    }
  }
  console.log(T.MODES[m].name, '| ngắn nhất từng màn:', pars.join(' '), '| sinh màn chậm nhất', tmax + 'ms, trung bình', Math.round(sum / n) + 'ms');
}
console.log(bad ? 'CÓ LỖI: ' + bad : 'Ổn'); process.exit(bad ? 1 : 0);
