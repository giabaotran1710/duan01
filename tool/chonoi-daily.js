// Sinh sẵn hợp đồng thử thách ngày của Chợ nổi (để máy người chơi khỏi phải dò nợ lúc mở game).
// Chạy:  node tool/chonoi-daily.js 2026-12-20 2027-12-31   (ghi game/chonoi/chonoi-daily.js)
// Ngày nằm ngoài danh sách thì game tự dựng trong trình duyệt.
'use strict';
const fs = require('fs'), path = require('path');
const CNC = require('../game/chonoi/chonoi-core.js');
const [a, b] = process.argv.slice(2);
const out = {};
for (let t = Date.parse(a + 'T00:00:00Z'); t <= Date.parse(b + 'T00:00:00Z'); t += 864e5) {
  const key = new Date(t).toISOString().slice(0, 10);
  const c = CNC.makeContract(CNC.dailySpec(key), 0.9, 6);
  if (c) { const s = c.spec; out[key] = [s.r, s.seed, s.days, s.rate, s.debt]; }
  process.stdout.write(key + (c ? ' ' + c.spec.debt : ' KHÔNG') + '\n');
}
fs.writeFileSync(path.join(__dirname, '..', 'game', 'chonoi', 'chonoi-daily.js'),
  '/* Chợ nổi: thử thách ngày dựng sẵn bởi tool/chonoi-daily.js: ngày -> [vùng, seed, số ngày, lãi, nợ]. Đừng sửa tay. */\nconst CN_DAILY = ' + JSON.stringify(out) + ';\nif (typeof module !== \'undefined\') module.exports = CN_DAILY;\n');
console.log('Đã ghi', Object.keys(out).length, 'ngày');
