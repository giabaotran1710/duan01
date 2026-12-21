// Kiểm tra Cờ Domino trên Node: luật (tool kiểm nước đi, tính điểm, tắc ván) và sức máy.
// Máy ở từng mức đánh nhiều trận đến 100 điểm với một người chơi "tham" (luôn bỏ quân nặng trước, cũng không xem bài)
// và một người chơi ngẫu nhiên. Máy phải thắng rõ rệt, mức cao phải mạnh hơn mức thấp.
// Chạy:  node tool/codomino-test.js [số trận]
'use strict';
const D = require('../game/codomino/codomino-core.js');
let bad = 0;
const ok = (c, msg) => { if (!c) { bad++; console.log('LỖI:', msg); } };

// 1) Luật cơ bản
{
  const R = D.rng(7);
  for (let g = 0; g < 2000; g++) {
    const s = D.newHand(g % 2, R);
    ok(s.hands[0].length === 7 && s.hands[1].length === 7 && s.bone.length === 14, 'chia quân');
    let guard = 0;
    while (!s.over && guard++ < 200) {
      const p = s.turn;
      let mv = D.legal(s, p);
      while (!mv.length && D.canDraw(s)) { D.draw(s, p); mv = D.legal(s, p); }
      ok(s.bone.length >= 2, 'kho dưới 2 quân');
      if (mv.length) {
        const m = mv[(R() * mv.length) | 0]; D.play(s, p, m);
        for (let i = 1; i < s.line.length; i++) ok(s.line[i - 1].r === s.line[i].l, 'dãy nối sai số');
        ok(s.L === s.line[0].l && s.R === s.line[s.line.length - 1].r, 'hai đầu sai');
      } else D.pass(s, p);
    }
    ok(!!s.over, 'ván không kết thúc');
    const all = new Set([...s.hands[0], ...s.hands[1], ...s.bone, ...s.line.map(t => t.id)]);
    ok(all.size === 28, 'mất hoặc trùng quân');
    const o = s.over, pp = [D.handPips(s.hands[0]), D.handPips(s.hands[1])];
    if (!o.blocked) ok(s.hands[o.winner === -1 ? 0 : o.winner].length === 0 || pp[0] === pp[1], 'thắng khi hết quân');
    if (o.blocked) ok(D.legal(s, 0).length === 0 && D.legal(s, 1).length === 0 && s.bone.length === 2, 'tắc khi vẫn đi được');
    ok(o.points === Math.abs(pp[0] - pp[1]) && (o.winner < 0) === (pp[0] === pp[1]), 'tính điểm sai');
  }
  // đầu trái và phải cùng số: chỉ một nước cho mỗi quân
  const s = D.newHand(0, D.rng(1)); s.hands[0] = [D.TILES.findIndex(t => t[0] === 3 && t[1] === 3), D.TILES.findIndex(t => t[0] === 2 && t[1] === 3)];
  s.hands[1] = [D.TILES.findIndex(t => t[0] === 0 && t[1] === 0)];
  D.play(s, 0, { id: s.hands[0][0], side: 'R' });
  ok(D.legal(s, 1).length === 0, 'đôi 0 không nối được 3|3');
  s.turn = 0; ok(D.legal(s, 0).length === 1, 'hai đầu cùng số chỉ một nước');
  console.log('Luật: đã chơi 2000 ván ngẫu nhiên.');
}

// 2) Sức máy
function match(aiN, opp, seed) {
  const R = D.rng(seed); const sc = [0, 0]; let leader = (R() * 2) | 0;
  while (sc[0] < 100 && sc[1] < 100) {
    const s = D.newHand(leader, R); const tr = new D.Tracker(); tr.deal(7);
    let guard = 0;
    while (!s.over && guard++ < 200) {
      const p = s.turn;
      if (p === 1) {
        let m = D.aiChoose(s, 1, tr, { n: aiN }, R);
        while (!m && D.canDraw(s)) { D.draw(s, 1); m = D.aiChoose(s, 1, tr, { n: aiN }, R); }
        if (m) D.play(s, 1, m); else D.pass(s, 1);
      } else {
        let mv = D.legal(s, 0);
        while (!mv.length && D.canDraw(s)) { tr.void(s.L, s.R); D.draw(s, 0); tr.drew(); mv = D.legal(s, 0); }
        if (mv.length) { const m = opp === 'rand' ? mv[(R() * mv.length) | 0] : D.quickMove(s, 0, () => 0); tr.played(m.id); D.play(s, 0, m); }
        else { tr.void(s.L, s.R); D.pass(s, 0); }
      }
    }
    if (s.over.winner >= 0) sc[s.over.winner] += s.over.points;
    leader = 1 - leader;
  }
  return sc[1] >= 100 ? 1 : 0;
}
const N = +process.argv[2] || 120;
const rates = {};
for (const [lv, n] of [['Khó', 40], ['Rất khó', 150], ['Siêu khó', 400]]) {
  for (const opp of ['tham', 'rand']) {
    let w = 0; const t0 = Date.now();
    const games = opp === 'rand' ? Math.ceil(N / 2) : N;
    for (let g = 0; g < games; g++) w += match(n, opp, 1000 + g);
    rates[lv + '/' + opp] = w / games;
    console.log(`${lv.padEnd(9)} vs ${opp.padEnd(5)}: máy thắng ${w}/${games} trận (${(100 * w / games).toFixed(0)}%), ${((Date.now() - t0) / games).toFixed(0)} ms/trận`);
  }
}
ok(rates['Khó/tham'] >= 0.6, 'máy Khó chưa đủ mạnh');
ok(rates['Siêu khó/tham'] >= 0.68, 'máy Siêu khó chưa đủ mạnh');
ok(rates['Siêu khó/rand'] >= 0.85, 'máy thua cả người chơi ngẫu nhiên');
// thời gian nghĩ một nước ở mức cao nhất (đầu ván, nhiều nước nhất)
{
  const R = D.rng(5); let worst = 0;
  for (let i = 0; i < 40; i++) { const s = D.newHand(1, R); const tr = new D.Tracker(); tr.deal(7); const t0 = Date.now(); D.aiChoose(s, 1, tr, { n: 400 }, R); worst = Math.max(worst, Date.now() - t0); }
  console.log('Nước đầu ván mức Siêu khó: lâu nhất ' + worst + ' ms');
  ok(worst < 1500, 'máy nghĩ quá lâu');
}
console.log(bad ? `\n${bad} lỗi.` : '\nKhông có lỗi.');
process.exitCode = bad ? 1 : 0;
