// Kiểm máy sinh bàn Xoay gạch: mỗi mức sinh N bàn, kiểm lời giải đúng, chỉ có một lời giải,
// bàn đầu chưa khép sẵn và chạm theo lời giải thì khép kín.
// Chạy: node tool/xoaygach-gen-test.js [N]
'use strict';
const GB = require('../game/xoaygach/xoaygach-core.js');
let fail = 0;
for (const m of Object.keys(GB.MODES)) {
  let tot = 0, mx = 0, bad = 0; const n = +process.argv[2] || 15;
  for (let s = 1; s <= n; s++) {
    const b = GB.generate(m, s * 7919 + 13); tot += b.ms; mx = Math.max(mx, b.ms);
    if (!GB.won({ ...b, cur: b.sol })) bad++;
    GB.start(b); if (GB.won(b)) bad++;
    for (let i = 0; i < b.R * b.C; i++) { let g = 0; while (GB.key(b.cur[i]) !== GB.key(b.sol[i]) && g++ < 4) { if (!GB.press(b, i)) break; } }
    if (!GB.won(b)) bad++;
    const cs = b.sol.map((a, i) => { if (b.hole[i]) return []; if (b.lock[i]) return [a]; const p = GB.period(a), L = []; for (let k = 0; k < p; k++) L.push(GB.rot(a, k)); return L; });
    if (GB.solve(b.R, b.C, b.hole, cs, 2).count !== 1) bad++;
  }
  console.log(m, b2(m), 'sinh trung bình', (tot / n | 0) + 'ms', 'lâu nhất', mx + 'ms', 'lỗi', bad); fail += bad;
}
function b2(m) { const P = GB.MODES[m]; return P.R + 'x' + P.C; }
process.exit(fail ? 1 : 0);
