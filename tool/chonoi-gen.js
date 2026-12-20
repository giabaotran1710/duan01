// Sinh 15 hợp đồng cho Chợ nổi: mỗi hợp đồng được bot khéo trả hết nợ, còn bot chỉ đi bến kề bên thì thua.
// Chạy:  node tool/chonoi-gen.js   (ghi game/chonoi/chonoi-levels.js)
'use strict';
const fs = require('fs'), path = require('path');
const CNC = require('../game/chonoi/chonoi-core.js');
const PLAN = [
  // [vùng, số ngày, lãi/ngày, tỉ lệ nợ so với mức bot khéo trả nổi, đợt thu giữa kỳ: [ngày, phần nợ] | null]
  [0, 7, 0.020, 0.78, null], [0, 7, 0.025, 0.82, null], [0, 6, 0.030, 0.86, null], [0, 6, 0.035, 0.89, null], [0, 6, 0.040, 0.91, [3, 0.25]],
  [1, 8, 0.030, 0.80, null], [1, 8, 0.035, 0.84, null], [1, 7, 0.040, 0.87, null], [1, 7, 0.045, 0.89, null], [1, 7, 0.050, 0.91, [4, 0.3]],
  [2, 9, 0.035, 0.80, null], [2, 9, 0.040, 0.84, null], [2, 8, 0.045, 0.87, null], [2, 8, 0.050, 0.89, null], [2, 8, 0.060, 0.92, [4, 0.3]],
];
const out = [];
PLAN.forEach(([r, days, rate, ratio, mid], i) => {
  const t0 = Date.now();
  const base = { r, seed: 4000 + i * 37, days, rate };
  if (mid) { base.midDay = mid[0]; base.midFrac = mid[1]; }
  const c = CNC.makeContract(base, ratio, 12);
  if (!c) { console.log('Hợp đồng', i + 1, 'KHÔNG SINH ĐƯỢC'); process.exit(1); }
  out.push(c.spec);
  console.log('Hợp đồng', i + 1, JSON.stringify(c.spec), 'bot khéo xong ngày', c.gday, '· nợ tối đa', c.dmax, '·', Date.now() - t0, 'ms');
});
const txt = '/* Chợ nổi: 15 hợp đồng do tool/chonoi-gen.js sinh (đã kiểm bằng bot). Đừng sửa tay. */\n' +
  'const CN_LEVELS = ' + JSON.stringify(out) + ';\nif (typeof module !== \'undefined\') module.exports = CN_LEVELS;\n';
fs.writeFileSync(path.join(__dirname, '..', 'game', 'chonoi', 'chonoi-levels.js'), txt);
console.log('Đã ghi chonoi-levels.js');
