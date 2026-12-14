#!/usr/bin/env node
// Kiểm Rời bãi đỗ xe: màn 1..N lấy từ kho đề phải giải được đúng số nước ghi, và tất định (gọi lại cho cùng kết quả).
//   node tool/loira-check.js [N=400]   (từ màn 301 là bãi 7x7)
'use strict';
global.self = global;
const L = require('../game/loira/loira-core.js');
require('../game/loira/loira-pool.js');
require('../game/loira/loira-pool7.js');
const N = +process.argv[2] || 400;
let bad = 0, prev = null;
const curve = [];
for (let n = 1; n <= N; n++) {
  const a = L.level(n, self.LR_POOL), b = L.level(n, self.LR_POOL);
  if (a.str !== b.str) { console.log('KHÔNG TẤT ĐỊNH', n); bad++; }
  const sol = L.solve(a.cars, a.walls, L.posOf(a.cars), 2e6);
  if (!sol || sol.length !== a.min) { console.log('SAI', n, a.str, a.min, sol && sol.length); bad++; }
  if (n <= 60 && a.str === prev) { console.log('TRÙNG MÀN KỀ', n); bad++; }
  prev = a.str;
  if (n % 25 === 0 || n <= 5 || (n > 300 && n <= 305)) curve.push(n + ':' + a.min + (a.size === 7 ? '*' : ''));
}
console.log('độ khó:', curve.join(' '));
console.log(bad ? bad + ' lỗi' : 'OK ' + N + ' màn');
process.exit(bad ? 1 : 0);
