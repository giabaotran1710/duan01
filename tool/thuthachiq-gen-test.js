// Kiểm máy sinh đề Thử thách IQ: mọi đề phải sinh được, qua verify, đúng một đáp án, không trùng phương án.
// Chạy: node tool/thuthachiq-gen-test.js [số lượt]
const Q = require('../game/thuthachiq/iq-core.js');
const N = +process.argv[2] || 3000;
let fail = 0, nul = 0; const kinds = {}, t0 = Date.now(); let slow = 0;
for (let s = 1; s <= N; s++) {
  const n = 1 + (s % 40); let prev = null;
  const a = Date.now();
  const q = Q.make(n, s * 7919, prev);
  const dt = Date.now() - a; if (dt > slow) slow = dt;
  if (!q) { nul++; continue; }
  kinds[q.kind + q.tier] = (kinds[q.kind + q.tier] || 0) + 1;
  if (!Q.verify(q)) { fail++; console.log('FAIL', JSON.stringify(q).slice(0, 300)); }
  const ks = q.opts.map(o => JSON.stringify(o)); if (new Set(ks).size !== ks.length) { fail++; console.log('DUP', q.kind); }
}
console.log('lượt', N, 'lỗi', fail, 'không sinh được', nul, 'chậm nhất', slow + 'ms', 'tổng', (Date.now() - t0) + 'ms');
console.log(Object.keys(kinds).sort().map(k => k + ':' + kinds[k]).join(' '));
process.exit(fail || nul ? 1 : 0);
