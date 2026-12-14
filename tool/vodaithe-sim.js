/* Cho AI tự đấu để cân bằng và đo tốc độ.
 *   node tool/vodaithe-sim.js [số ván]          đối đầu giữa các mức AI
 *   node tool/vodaithe-sim.js [số ván] the [mức]  thống kê thẻ: tướng thắng bao nhiêu, thẻ mỗi mức Quân lệnh được ra lúc nào, át chủ bài quyết định ván ra sao */
const V = require('../game/vodaithe/vodaithe-core.js');
const AI = require('../game/vodaithe/vodaithe-ai.js');
const N = +process.argv[2] || 100;

function play(seed, lv0, lv1, gens, rec) {
  const s = V.newGame(seed, gens);
  const ai = [AI.create(lv0, seed * 2 + 1), AI.create(lv1, seed * 2 + 2)];
  let guard = 0;
  while (s.winner === null && guard++ < 400) {
    const p = s.turn;
    // Như trong game: nước đã tính không còn hợp lệ (mục tiêu ngẫu nhiên đổi) hoặc vừa rút thêm lá thì tính lại phần còn lại.
    let plan = ai[p].plan(V.viewFor(s, p)), rep = 0;
    for (let i = 0; i < plan.length; i++) {
      const a = plan[i], r = s.round, h0 = s.hand[p].length;
      if (a.t === 'end') { V.apply(s, a); break; }
      const ok = V.apply(s, a);
      if (ok && rec) rec.push({ p, k: a.k, r });
      if (s.winner !== null) break;
      if ((!ok || s.hand[p].length >= h0) && rep < 4 && s.turn === p) { rep++; plan = ai[p].plan(V.viewFor(s, p)); i = -1; }
    }
    const flips = s.log.filter(e => e.e === 'flip');
    ai[0].observe(flips, 0); ai[1].observe(flips, 1);
    s.log = [];
  }
  if (s.winner === null) throw new Error('kẹt');
  return s;
}
function match(lvA, lvB, n) {
  let a = 0, b = 0, rounds = 0, ms = 0;
  for (let i = 1; i <= n; i++) {
    const swap = i % 2 === 0;
    const t = Date.now();
    const s = play(i * 7919, swap ? lvB : lvA, swap ? lvA : lvB);
    ms += Date.now() - t;
    const wA = swap ? s.winner === 1 : s.winner === 0;
    if (wA) a++; else b++;
    rounds += s.round;
  }
  console.log(`mức ${lvA} - mức ${lvB}: ${a}-${b} (${Math.round(100 * a / n)}%), TB ${(rounds / n).toFixed(1)} vòng, ${(ms / n).toFixed(0)} ms/ván`);
}

function cardStats(n, lv) {
  const G = V.GEN_KEYS, gw = {}, gp = {}, card = {}, tier = {};
  let aceGames = 0, aceOnly = 0, aceOnlyWin = 0, rounds = 0, ms = 0;
  const C = V.CARDS;
  for (let i = 1; i <= n; i++) {
    const g0 = G[i % 4], g1 = G[Math.floor(i / 4) % 4];
    const rec = [], t = Date.now();
    const s = play(i * 104729 + (+process.env.SEED || 17), lv, lv, [g0, g1], rec);
    ms += Date.now() - t; rounds += s.round;
    if (g0 !== g1) for (const [g, p] of [[g0, 0], [g1, 1]]) { gp[g] = (gp[g] || 0) + 1; if (s.winner === p) gw[g] = (gw[g] || 0) + 1; }
    const ace = [false, false];
    for (const p of [0, 1]) for (const k of new Set(s.list[p])) { (card[k] = card[k] || { inDeck: 0, played: 0, win: 0, games: 0, round: 0 }).inDeck++; }
    const seen = [new Set(), new Set()];
    for (const e of rec) {
      const c = card[e.k] = card[e.k] || { inDeck: 0, played: 0, win: 0, games: 0, round: 0 };
      c.played++; c.round += e.r;
      if (!seen[e.p].has(e.k)) { seen[e.p].add(e.k); c.games++; if (s.winner === e.p) c.win++; }
      const cost = C[e.k].t === 'sp' ? 'TK' : C[e.k].c;
      const tt = tier[cost] = tier[cost] || { n: 0, r: 0 };
      tt.n++; tt.r += e.r;
      if (V.isAce(e.k)) ace[e.p] = true;
    }
    if (ace[0] || ace[1]) aceGames++;
    if (ace[0] !== ace[1]) { aceOnly++; if (s.winner === (ace[0] ? 0 : 1)) aceOnlyWin++; }
  }
  console.log(`${n} ván mức ${lv} tự đấu, TB ${(rounds / n).toFixed(1)} vòng, ${(ms / n).toFixed(0)} ms/ván`);
  console.log('Tỉ lệ thắng của tướng (chỉ tính ván hai tướng khác nhau): ' + G.map(g => V.GENERALS[g].n + ' ' + Math.round(100 * (gw[g] || 0) / (gp[g] || 1)) + '%').join(', '));
  console.log(`Ván có át chủ bài được tung ra: ${Math.round(100 * aceGames / n)}%. Ván chỉ một bên tung át: ${aceOnly}, bên đó thắng ${Math.round(100 * aceOnlyWin / Math.max(1, aceOnly))}%.`);
  console.log('Theo mức Quân lệnh (lượt ra mỗi ván, vòng ra trung bình):');
  for (const k of Object.keys(tier).sort((a, b) => (a === 'TK' ? 99 : +a) - (b === 'TK' ? 99 : +b))) console.log(`  ${k}: ${(tier[k].n / n).toFixed(2)} lượt/ván, vòng ${(tier[k].r / tier[k].n).toFixed(1)}`);
  console.log('Thẻ giá từ 5 (có trong bộ / được ra / ván có ra thì thắng / vòng ra TB):');
  for (const k of Object.keys(card).filter(k => C[k].t !== 'sp' && C[k].c >= 5).sort((a, b) => C[a].c - C[b].c)) {
    const c = card[k];
    console.log(`  ${C[k].c} ${C[k].n.padEnd(18)} bộ ${String(c.inDeck).padStart(4)}  ra ${String(c.played).padStart(4)} (${Math.round(100 * c.games / Math.max(1, c.inDeck))}% số bộ)  thắng ${Math.round(100 * c.win / Math.max(1, c.games))}%  vòng ${(c.round / Math.max(1, c.played)).toFixed(1)}`);
  }
  const low = Object.keys(card).filter(k => C[k].t !== 'sp' && C[k].c < 5 && card[k].games >= 20).map(k => [k, card[k].win / card[k].games]).sort((a, b) => b[1] - a[1]);
  console.log('Thẻ rẻ thắng nhiều nhất: ' + low.slice(0, 5).map(([k, w]) => C[k].n + ' ' + Math.round(100 * w) + '%').join(', '));
  console.log('Thẻ rẻ thắng ít nhất: ' + low.slice(-5).map(([k, w]) => C[k].n + ' ' + Math.round(100 * w) + '%').join(', '));
}

if (process.argv[3] === 'the') cardStats(N, +(process.argv[4] || 2));
else { match(0, 0, N); match(1, 0, N); match(2, 1, N); match(3, 2, N); match(2, 0, N); match(3, 0, Math.max(10, N / 2)); }
