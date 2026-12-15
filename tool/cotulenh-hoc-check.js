#!/usr/bin/env node
// Kiểm tra các bài "Học chơi" của Cờ Tư Lệnh: mỗi bước có thử thách đều làm được bằng đúng luật của game
// (tìm thử mọi chuỗi tối đa 3 nước), quân chọn sẵn là quân Xanh, ô gợi ý nằm trong bàn.
// Chạy:  node tool/cotulenh-hoc-check.js
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '../game/cotulenh/cotulenh-core.js'));
const L = require(path.join(__dirname, '../game/cotulenh/cotulenh-hoc.js'));

let bad = 0;
function fail(msg) { bad++; console.log('  LỖI: ' + msg); }

// Lượt trong bài học: sau mỗi nước, nếu không còn lượt tổ hợp thì trả lượt lại cho phe Xanh
function afterMove(st) { if (!st.combo) st.turn = 0; }
function solve(step, depth) {
  const start = L.setup(C, step);
  const q = [[start, []]];
  while (q.length) {
    const [st, path0] = q.shift();
    if (path0.length >= depth) continue;
    for (const m of L.moves(C, st, step)) {
      const s2 = JSON.parse(JSON.stringify(st));
      s2.hist = [];
      const r = L.play(C, s2, step, m);
      const ok = L.check(C, s2, step.goal, m, r);
      afterMove(s2);
      if (ok) return path0.concat([m]);
      if (!s2.over) q.push([s2, path0.concat([m])]);
    }
  }
  return null;
}

L.LESSONS.forEach((les, li) => {
  console.log((li + 1) + '. ' + les.title);
  if (!C.TYPES[les.icon]) fail('icon lạ ' + les.icon);
  les.steps.forEach((step, si) => {
    const tag = '   bước ' + (si + 1) + ': ';
    const st = L.setup(C, step);
    if (step.legal && (C.commanderAt(st.b, 0) < 0 || C.commanderAt(st.b, 1) < 0)) fail(tag + 'bước dùng luật đủ nhưng thiếu Tư lệnh');
    if (step.focus) {
      const p = st.b[C.idx(step.focus[0], step.focus[1])];
      if (!p || p.s !== 0) fail(tag + 'ô chọn sẵn không có quân Xanh');
      else if (step.goal && !L.moves(C, st, step).some(m => m.f === C.idx(step.focus[0], step.focus[1]))) fail(tag + 'quân chọn sẵn không đi được');
    }
    (step.hint || []).forEach(h => { if (h[0] < 0 || h[0] >= C.W || h[1] < 0 || h[1] >= C.H) fail(tag + 'ô gợi ý ngoài bàn'); });
    if (step.legal && C.legalMoves(st).length === 0) fail(tag + 'phe Xanh không có nước nào');
    if (!step.goal) { console.log(tag + 'chỉ xem'); return; }
    if (L.check(C, st, step.goal, { pass: 1 }, { dead: [], actor: null }) && step.goal.k !== 'move') fail(tag + 'chưa đi đã đạt yêu cầu');
    const sol = solve(step, 3);
    if (!sol) fail(tag + 'không có cách nào làm được yêu cầu');
    else console.log(tag + 'làm được trong ' + sol.length + ' nước');
  });
});

// Vùng bắn tính bằng luật: bộ binh giữa bàn bắn đúng 4 ô, pháo binh vượt quân chắn
(function () {
  const st = L.setup(C, { pieces: [['I', 0, 5, 3]] });
  const n = L.attackSquares(C, st, C.idx(5, 3), 0).length;
  if (n !== 4) fail('bộ binh giữa bàn có ' + n + ' ô bắn (phải là 4)');
  const s2 = L.setup(C, { pieces: [['A', 0, 5, 1], ['I', 0, 5, 2]] });
  if (L.attackSquares(C, s2, C.idx(5, 1), 0).indexOf(C.idx(5, 4)) < 0) fail('pháo binh không bắn vượt quân chắn');
  const s3 = L.setup(C, { pieces: [['N', 0, 1, 2]] });
  const sq = L.attackSquares(C, s3, C.idx(1, 2), 0);
  if (sq.indexOf(C.idx(5, 2)) >= 0 || sq.indexOf(C.idx(4, 2)) < 0) fail('tàu chiến bắn lên bờ sai tầm');
})();

console.log(bad ? '\n' + bad + ' lỗi' : '\nTất cả bài học đều làm được.');
process.exit(bad ? 1 : 0);
