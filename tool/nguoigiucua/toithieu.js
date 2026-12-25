// Hạ số bước ghi trong ngc-man.js xuống mức ít nhất thật (xét tới 6 bản thân). Chạy sau dungman.js:
//   g++ -O3 -std=c++17 toithieu.cpp -o toithieu && node toithieu.js
const fs = require('fs'), { execFileSync } = require('child_process'), tep = __dirname + '/../../game/nguoigiucua/ngc-man.js';
const NGC = require(__dirname + '/../../game/nguoigiucua/ngc-luat.js'); require(tep); const { Van } = NGC;
const phong = NGC.MAN.map((m, i) => m.phongDau ? null : [i, m]).filter(Boolean).concat(...NGC.DEM.map((d, t) => d.map((m, i) => [1000 + t * 100 + i, m]))), theo = new Map(phong);
const ra = execFileSync(__dirname + '/toithieu', { input: phong.map(([id, m]) => `${id} ${m.T} ${m.b} ${m.m}`).join('\n') + '\n', maxBuffer: 1 << 26 }).toString();
let s = fs.readFileSync(tep, 'utf8'), sua = 0;
for (const dong of ra.split('\n')) {
  if (dong.startsWith('QUA') || dong.startsWith('HONG')) console.log('chưa soát được:', dong);
  if (!dong.startsWith('MOI')) continue;
  const [, id, buoc, K, ...nhip] = dong.split(' '), M = theo.get(+id), duong = [];
  for (let i = 0; i < +K; i++) { const P = []; nhip.forEach((h, t) => { const o = +h.split(',')[i]; if (o >= 0) P.push([t, o]); }); if (i % 2) P.reverse(); duong.push(P); }
  const g = NGC.thanhChuoi(new Van(M), duong), v = Van.tua(M, g); if (!v || !v.xong || v.buoc !== +buoc) { console.log('KHÔNG KHỚP', id, buoc, g); process.exitCode = 1; continue; }
  s = s.split(`m:'${M.m}',T:${M.T},b:${M.b},g:'${M.g}'`).join(`m:'${M.m}',T:${M.T},b:${buoc},g:'${g}'`); sua++; console.log('phòng', id, M.b, '->', buoc);
}
fs.writeFileSync(tep, s); console.log('đã hạ', sua, 'phòng');
