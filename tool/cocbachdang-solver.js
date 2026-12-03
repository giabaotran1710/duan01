// Máy giải Chiến lược cắm cọc: đếm số cách thắng và tìm một lời giải cho từng ải.
// Chạy: node tool/cocbachdang-solver.js            (kiểm mọi ải trong game/cocbachdang/cocbachdang-levels.js)
//       node tool/cocbachdang-solver.js gen <seed>  (sinh thử ải ngẫu nhiên để chọn)
const C = require('../game/cocbachdang/cocbachdang-core.js');

function solve(lv, cap = 1e6) {
  const g = C.parse(lv), memo = new Map();
  let nodes = 0;
  function rec(s) {
    if (s.over) return s.over === 1 ? 1 : 0;
    // cắt nhánh: số cọc còn + cọc đã cắm không đủ cho số giặc
    if (s.left + s.stakes.length < s.ships.length) return 0;
    const k = C.key(s); if (memo.has(k)) return memo.get(k);
    nodes++;
    let n = 0;
    for (let a = 0; a < 6; a++) {
      if (!C.legal(g, s, a)) continue;
      const t = C.clone(s); C.step(g, t, a);
      n += rec(t); if (n > cap) { n = cap; break; }
    }
    memo.set(k, n); return n;
  }
  const s0 = C.initState(g), wins = rec(s0);
  // dựng một lời giải
  let path = [];
  if (wins) { let s = s0; while (!s.over) { for (let a = 0; a < 6; a++) { if (!C.legal(g, s, a)) continue; const t = C.clone(s); C.step(g, t, a); if ((t.over === 1) || (!t.over && memo.get(C.key(t)) > 0)) { path.push(a); s = t; break; } } } }
  // số chuỗi thao tác không thua sớm (để ước độ khó)
  return { wins, nodes, path: path.map(a => 'URDLWP'[a]).join('') };
}

if (require.main === module) {
  const arg = process.argv[2];
  if (arg !== 'gen') {
    const L = require('../game/cocbachdang/cocbachdang-levels.js');
    let bad = 0;
    L.forEach((lv, i) => {
      const t0 = Date.now(), r = solve(lv);
      // độ khó: log10 tổng số chuỗi có thể (≈ 5^T) chia số cách thắng
      const hard = (lv.T * Math.log10(5) - Math.log10(Math.max(1, r.wins))).toFixed(1);
      console.log(String(i + 1).padStart(2), lv.name.padEnd(22), 'T=' + lv.T, 'K=' + lv.K, 'thắng=' + r.wins, 'khó≈' + hard, r.path, (Date.now() - t0) + 'ms');
      if (!r.wins) bad++;
    });
    if (bad) { console.log('CÓ ẢI KHÔNG GIẢI ĐƯỢC:', bad); process.exit(1); }
  }
}
module.exports = { solve };
