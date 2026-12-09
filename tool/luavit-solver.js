// Lùa vịt về chuồng: kiểm và chọn màn.
// Chạy: node tool/luavit-solver.js        (kiểm mọi màn trong game/luavit/luavit-levels.js)
//       node tool/luavit-solver.js pick   (sinh ứng viên theo từng chặng, in ra màn đã chọn)
const C = require('../game/luavit/luavit-core.js');
const G = require('../game/luavit/luavit-gen.js');
const enc = a => a.t === 'wait' ? 'w' : a.t === 'add' ? 'a' + a.k + a.c.join(',') : a.t === 'move' ? 'm' + a.k + a.i + ':' + a.c.join(',') : 'd' + a.k + a.i;
if (process.argv[2] === 'pick') {
  const B = [
    { n: 2, f: { walls: [2, 4], ponds: [0, 1], ducks: [2, 3], flags: [1, 2], dogs: [0, 0], minT: 8, maxT: 16, slack: 4 } },
    { n: 3, f: { walls: [3, 5], ponds: [0, 2], ducks: [3, 4], flags: [1, 2], dogs: [0, 0], minT: 10, maxT: 18, slack: 3 } },
    { n: 5, f: { walls: [3, 4], ponds: [0, 1], ducks: [2, 3], flags: [1, 1], dogs: [1, 1], needDog: 1, minT: 8, maxT: 18, slack: 3 } },
    { n: 6, f: { walls: [3, 5], ponds: [1, 2], ducks: [3, 4], flags: [1, 2], dogs: [1, 1], needDog: 1, minT: 10, maxT: 20, slack: 3 } },
    { n: 7, f: { walls: [2, 4], ponds: [0, 1], ducks: [1, 2], kids: 2, flags: [1, 2], dogs: [0, 1], minT: 9, maxT: 18, slack: 3 } },
    { n: 8, f: { walls: [3, 5], ponds: [0, 2], ducks: [2, 2], kids: 2, flags: [1, 2], dogs: [1, 1], minT: 10, maxT: 20, slack: 3 } },
    { n: 9, f: { walls: [3, 5], ponds: [1, 2], ducks: [2, 3], kids: 3, flags: [1, 2], dogs: [1, 1], minT: 11, maxT: 20, slack: 3 } },
    { n: 10, f: { walls: [2, 3], ponds: [0, 1], ducks: [2, 3], cur: 1, flags: [1, 2], dogs: [0, 1], minT: 8, maxT: 18, slack: 3 } },
    { n: 11, f: { walls: [3, 4], ponds: [0, 1], ducks: [2, 3], cur: 2, flags: [1, 2], dogs: [1, 1], minT: 10, maxT: 20, slack: 3 } },
    { n: 12, f: { walls: [3, 5], ponds: [0, 2], ducks: [3, 4], cur: 2, kids: 1, flags: [1, 2], dogs: [1, 1], minT: 11, maxT: 20, slack: 3 } },
    { n: 13, f: { walls: [2, 4], ponds: [0, 1], ducks: [2, 3], fox: 1, flags: [1, 2], dogs: [1, 1], minT: 9, maxT: 20, slack: 3 } },
    { n: 14, f: { walls: [3, 4], ponds: [0, 2], ducks: [3, 3], fox: 1, flags: [1, 2], dogs: [1, 1], minT: 10, maxT: 20, slack: 3 } },
    { n: 15, f: { walls: [3, 5], ponds: [0, 2], ducks: [2, 3], kids: 1, fox: 1, flags: [1, 2], dogs: [1, 1], minT: 11, maxT: 20, slack: 3 } },
    { n: 16, f: { walls: [3, 5], ponds: [0, 1], ducks: [3, 4], cur: 1, fox: 1, flags: [2, 2], dogs: [1, 1], minT: 12, maxT: 22, slack: 2 } },
    { n: 17, f: { walls: [2, 4], ponds: [0, 1], ducks: [2, 2], stub: 1, flags: [1, 2], dogs: [0, 1], minT: 9, maxT: 20, slack: 3 } },
    { n: 18, f: { walls: [3, 4], ponds: [0, 2], ducks: [2, 3], stub: 1, flags: [2, 2], dogs: [1, 1], minT: 11, maxT: 20, slack: 3 } },
    { n: 19, f: { walls: [3, 5], ponds: [0, 2], ducks: [2, 3], stub: 1, kids: 1, cur: 1, flags: [2, 2], dogs: [1, 1], minT: 12, maxT: 22, slack: 2 } },
    { n: 20, f: { walls: [3, 5], ponds: [0, 2], ducks: [2, 3], stub: 1, kids: 1, fox: 1, flags: [2, 2], dogs: [1, 1], minT: 13, maxT: 24, slack: 2 } },
  ];
  const out = {};
  const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  for (const b of B) {
    if (only && !only.includes(b.n)) continue;
    const c = [];
    for (let s = 1; s <= 120; s++) { const lv = G.gen(b.n * 100003 + s * 7, b.f, { tries: 6, budget: 20000 }); if (lv) c.push(lv); }
    c.sort((a, z) => a.nodes - z.nodes);
    const q = c[Math.floor(c.length * Math.min(0.9, 0.45 + b.n * 0.02))];
    out[b.n] = q;
    console.error(b.n, c.length + ' ứng viên', q ? 'par ' + q.par + ' nodes ' + q.nodes : 'KHÔNG CÓ');
  }
  console.log(JSON.stringify(out));
} else {
  const L = require('../game/luavit/luavit-levels.js');
  let bad = 0;
  L.forEach((lv, i) => {
    const P = C.load(lv), r = C.solveFast(P, { budget: 2e5 });
    // chạy lại lời giải lưu sẵn
    let ok = false;
    if (lv.sol) { const s = C.init(P); for (const a of lv.sol) { C.apply(s, dec(a)); if (s.flags.length > lv.flags || s.dogs.length > lv.dogs) { s.dead = 'limit'; break; } C.step(P, s); if (s.dead) break; } ok = C.won(s) && s.turn <= lv.turns; }
    if (!r || !ok) bad++;
    console.log('Màn ' + (i + 1), r ? 'giải ' + r.turns + ' lượt' : 'KHÔNG GIẢI ĐƯỢC', '/ giới hạn ' + lv.turns, '/ par ' + lv.par, ok ? 'lời giải lưu: đúng' : 'lời giải lưu: SAI');
  });
  process.exit(bad ? 1 : 0);
}
function dec(s) {
  if (s === 'w') return { t: 'wait' };
  const k = s[1];
  if (s[0] === 'a') return { t: 'add', k, c: s.slice(2).split(',').map(Number) };
  if (s[0] === 'm') { const [i, c] = s.slice(2).split(':'); return { t: 'move', k, i: +i, c: c.split(',').map(Number) }; }
  return { t: 'del', k, i: +s.slice(2) };
}

