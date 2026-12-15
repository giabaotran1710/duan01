/* Cờ Tư Lệnh: các bài học chơi (màn "Học chơi").
 * Mỗi bài có nhiều bước. Mỗi bước bày một thế cờ nhỏ; ô đi được, ô bắn được và vùng phòng không đều do chính
 * bộ luật cotulenh-core.js tính ra, nên bài học không bao giờ dạy khác với ván thật.
 *
 * Bước: { text, task (yêu cầu, bỏ trống = chỉ xem), pieces: [[loại, phe, x, y, {h, c:[loại]}]], focus: [x, y] (quân chọn sẵn),
 *         legal (true = cần đủ hai Tư lệnh, dùng đúng luật "không để Tư lệnh bị ăn"), goal, hint: [[x, y]] (ô gợi ý),
 *         areas (tô vùng địa hình), mode ('battle'), lost (quân đã mất từ trước, cho chế độ Chiến trận) }
 * Toạ độ: x = 0..10 (cột a..k, trái sang phải), y = 0..11 (hàng 1..12, phe Xanh ở dưới). Người học luôn cầm phe Xanh.
 */
(function (root) {
  'use strict';
  var LESSONS = [
    { id: 'ban', icon: 'H', title: 'Bàn cờ', sub: 'Biển, sông và cách thắng', steps: [
      { text: 'Quân cờ đứng trên các <b>giao điểm</b> như cờ tướng. Bàn có 11 đường dọc (a đến k) và 12 đường ngang. Phe <b>Xanh</b> ở dưới, đi trước.',
        pieces: [['C', 0, 6, 0], ['C', 1, 6, 11]], areas: [] },
      { text: 'Hai đường dọc bên trái (a, b) là <b>biển</b>: chỉ tàu chiến và máy bay vào được. Đường c là <b>bờ biển</b>: tàu và quân bộ đều đứng được.',
        pieces: [['N', 0, 1, 2], ['T', 0, 2, 3], ['N', 1, 1, 9]], areas: ['sea', 'coast'] },
      { text: 'Giữa bàn là <b>sông</b>. Hai <b>ngầm cạn</b> (cầu gỗ, cột f và h) cho pháo binh, cao xạ, tên lửa tự qua. Đoạn <b>cửa sông</b> sát biển thì tàu vào được. Các quân khác qua sông chỗ nào cũng được.',
        pieces: [['A', 0, 5, 4], ['N', 0, 3, 5]], areas: ['river', 'ford', 'mouth'] },
      { text: 'Mục tiêu: <b>ăn Tư lệnh địch</b> (quân có ngôi sao) là thắng. Các bài sau dạy cách đi của từng quân, mỗi bài có một thử thách nhỏ.',
        pieces: [['C', 0, 6, 0], ['H', 0, 5, 1], ['H', 0, 7, 1], ['C', 1, 6, 11], ['H', 1, 5, 10], ['H', 1, 7, 10]], areas: [] }
    ] },
    { id: 'I', icon: 'I', title: 'Bộ binh', sub: 'Đi và ăn 1 ô thẳng', steps: [
      { text: 'Bộ binh đi <b>1 ô</b> theo đường thẳng (lên, xuống, trái, phải). Chấm tròn là ô đi được.',
        task: 'Chạm bộ binh rồi đi 1 ô.', pieces: [['I', 0, 5, 3]], focus: [5, 3], goal: { k: 'move', t: 'I' } },
      { text: 'Bộ binh ăn quân cũng chỉ <b>1 ô thẳng</b>. Ô viền đỏ là ô bắn được. Quân địch đứng chéo thì bộ binh không ăn được.',
        task: 'Ăn dân quân địch đứng ngay trước mặt.', pieces: [['I', 0, 5, 3], ['M', 1, 5, 4], ['I', 1, 6, 4]], focus: [5, 3],
        goal: { k: 'cap', t: 'I' }, hint: [[5, 4]] }
    ] },
    { id: 'M', icon: 'M', title: 'Dân quân', sub: 'Đi 1 ô, cả đường chéo', steps: [
      { text: 'Dân quân giống bộ binh nhưng đi được cả <b>đường chéo</b>, 1 ô.',
        task: 'Đi dân quân 1 ô chéo.', pieces: [['M', 0, 5, 3]], focus: [5, 3], goal: { k: 'diag', t: 'M' } },
      { text: 'Dân quân ăn được quân đứng chéo sát bên.',
        task: 'Ăn bộ binh địch ở góc chéo.', pieces: [['M', 0, 5, 3], ['I', 1, 6, 4]], focus: [5, 3], goal: { k: 'cap', t: 'M' }, hint: [[6, 4]] }
    ] },
    { id: 'E', icon: 'E', title: 'Công binh', sub: 'Phá Sở chỉ huy, cõng pháo', steps: [
      { text: 'Công binh đi và ăn <b>1 ô thẳng</b>. Công binh phá được <b>Sở chỉ huy</b>, bộ binh thì không (chạm thử bộ binh xem).',
        task: 'Dùng công binh phá Sở chỉ huy địch.', pieces: [['E', 0, 5, 3], ['I', 0, 6, 4], ['H', 1, 5, 4]], focus: [5, 3],
        goal: { k: 'cap', t: 'E' }, hint: [[5, 4]] },
      { text: 'Công binh <b>cõng</b> được 1 quân nặng (pháo binh, cao xạ, tên lửa). Cho pháo binh đi vào ô công binh, hoặc công binh đi vào ô pháo binh. Vòng xanh lá là ô lên xe.',
        task: 'Ghép pháo binh với công binh.', pieces: [['E', 0, 8, 4], ['A', 0, 8, 3]], focus: [8, 3], goal: { k: 'stack', t: 'E', with: 'A' } },
      { text: 'Pháo binh chỉ tự qua sông ở ngầm cạn. Được công binh cõng thì qua <b>chỗ nào cũng được</b>: công binh đi, pháo trên lưng đi theo.',
        task: 'Đưa công binh cõng pháo sang bờ bên kia.', pieces: [['E', 0, 8, 5, { c: ['A'] }]], focus: [8, 5],
        goal: { k: 'reach', t: 'A', y: 6 }, hint: [[8, 6]] }
    ] },
    { id: 'T', icon: 'T', title: 'Xe tăng', sub: 'Đi và ăn 2 ô thẳng', steps: [
      { text: 'Xe tăng đi <b>1 hoặc 2 ô</b> thẳng. Xe tăng không nhảy qua quân khác được.',
        task: 'Cho xe tăng tiến 2 ô.', pieces: [['T', 0, 5, 2], ['I', 0, 6, 2]], focus: [5, 2], goal: { k: 'dist', t: 'T', n: 2 } },
      { text: 'Xe tăng ăn quân cách <b>2 ô</b> nếu ô giữa trống. Quân địch có quân khác chắn trước thì không ăn được.',
        task: 'Ăn pháo binh địch.', pieces: [['T', 0, 5, 2], ['A', 1, 5, 4], ['I', 0, 6, 2], ['M', 1, 7, 2]], focus: [5, 2],
        goal: { k: 'cap', t: 'T' }, hint: [[5, 4]] }
    ] },
    { id: 'A', icon: 'A', title: 'Pháo binh', sub: 'Bắn xa 3 ô, vượt quân chắn', steps: [
      { text: 'Pháo binh đi và bắn <b>1 đến 3 ô</b>, thẳng hoặc chéo, <b>vượt qua</b> quân chắn đường.',
        task: 'Bắn xe tăng địch phía sau bộ binh.', pieces: [['A', 0, 5, 1], ['I', 0, 5, 2], ['T', 1, 5, 4]], focus: [5, 1],
        goal: { k: 'cap', t: 'A' }, hint: [[5, 4]] },
      { text: 'Pháo binh tự qua sông chỉ ở <b>ngầm cạn</b> (cột f và h), đi thẳng dọc. Pháo đang đứng ngay đầu ngầm cạn cột f.',
        task: 'Đưa pháo binh qua sông.', pieces: [['A', 0, 5, 4]], focus: [5, 4], goal: { k: 'reach', t: 'A', y: 6 }, areas: ['ford'] },
      { text: 'Khi <b>bắn</b> quân địch thì pháo bắn qua sông chỗ nào cũng được.',
        task: 'Bắn xe tăng địch bên kia sông.', pieces: [['A', 0, 8, 4], ['T', 1, 8, 7]], focus: [8, 4], goal: { k: 'cap', t: 'A' }, hint: [[8, 7]] }
    ] },
    { id: 'G', icon: 'G', title: 'Pháo cao xạ', sub: 'Phòng không 1 ô', steps: [
      { text: 'Cao xạ đi và ăn <b>1 ô thẳng</b>. Nó che bầu trời quanh mình (ô tô xanh): máy bay địch không bay vào vùng này được.',
        task: 'Ăn máy bay địch đang đậu sát bên.', pieces: [['G', 0, 5, 3], ['F', 1, 6, 3]], focus: [5, 3], goal: { k: 'cap', t: 'G' }, hint: [[6, 3]] }
    ] },
    { id: 'S', icon: 'S', title: 'Tên lửa', sub: '2 ô thẳng, 1 ô chéo', steps: [
      { text: 'Tên lửa đi và ăn <b>2 ô thẳng</b> hoặc <b>1 ô chéo</b>. Vùng phòng không rộng hơn cao xạ: 2 ô thẳng, 1 ô chéo.',
        task: 'Ăn xe tăng địch ở góc chéo.', pieces: [['S', 0, 5, 3], ['T', 1, 6, 4]], focus: [5, 3], goal: { k: 'cap', t: 'S' }, hint: [[6, 4]] }
    ] },
    { id: 'F', icon: 'F', title: 'Máy bay', sub: 'Bay 4 ô, ném bom, sợ phòng không', steps: [
      { text: 'Máy bay bay <b>1 đến 4 ô</b>, thẳng hoặc chéo, bay qua đầu mọi quân, cả trên biển.',
        task: 'Bay máy bay ra xa 3 ô trở lên.', pieces: [['F', 0, 5, 2], ['I', 0, 5, 3], ['T', 0, 6, 3], ['I', 0, 4, 3]], focus: [5, 2],
        goal: { k: 'dist', t: 'F', n: 3 } },
      { text: 'Ăn quân xong, máy bay được chọn <b>đậu lại</b> ô đó hoặc <b>ném bom rồi bay về</b> chỗ cũ.',
        task: 'Ném bom xe tăng địch rồi bay về.', pieces: [['F', 0, 5, 2], ['T', 1, 5, 5]], focus: [5, 2],
        goal: { k: 'cap', t: 'F', stay: 1 }, hint: [[5, 5]] },
      { text: 'Ô tô đỏ là <b>vùng phòng không</b> địch: máy bay không bay vào hay bay qua được. Máy bay có thể <b>lao vào</b> quân phòng không ở ngay rìa vùng, cả hai cùng mất (vòng cam).',
        task: 'Lao máy bay vào cao xạ địch.', pieces: [['F', 0, 8, 3], ['G', 1, 5, 6], ['T', 1, 6, 6]], focus: [8, 3],
        goal: { k: 'cap', t: 'F', kam: 1 }, hint: [[5, 6]] }
    ] },
    { id: 'N', icon: 'N', title: 'Tàu chiến', sub: 'Chạy trên biển, bắn lên bờ', steps: [
      { text: 'Tàu chiến chạy <b>1 đến 4 ô</b>, thẳng hoặc chéo, chỉ trên biển, bờ biển và cửa sông.',
        task: 'Chạy tàu đi một nước.', pieces: [['N', 0, 1, 2]], focus: [1, 2], goal: { k: 'move', t: 'N' } },
      { text: 'Tàu bắn tàu địch tới <b>4 ô</b>, bắn quân trên bờ tới <b>3 ô</b>. Mục tiêu trên đất liền thì tàu bắn tại chỗ (ô ngắm), không lên bờ.',
        task: 'Bắn xe tăng địch trên bờ.', pieces: [['N', 0, 1, 2], ['T', 1, 4, 2], ['I', 1, 5, 2]], focus: [1, 2],
        goal: { k: 'cap', t: 'N' }, hint: [[4, 2]] }
    ] },
    { id: 'C', icon: 'C', title: 'Tư lệnh', sub: 'Đi xa, chỉ ăn sát bên', steps: [
      { text: 'Tư lệnh đi thẳng <b>bao xa cũng được</b> trên đất liền khi đường trống. Không được đi vào ô hay đi xuyên qua ô quân địch đang khống chế.',
        task: 'Đi Tư lệnh từ 2 ô trở lên.', legal: true, pieces: [['C', 0, 6, 1], ['C', 1, 3, 10], ['T', 1, 9, 5]], focus: [6, 1],
        goal: { k: 'dist', t: 'C', n: 2 } },
      { text: 'Tư lệnh chỉ ăn quân <b>đứng sát bên</b>. Quân địch đang đe doạ Tư lệnh (vòng đỏ) thì phải xử lý ngay.',
        task: 'Cho Tư lệnh ăn bộ binh địch.', legal: true, pieces: [['C', 0, 6, 3], ['I', 1, 6, 4], ['C', 1, 3, 10]], focus: [6, 3],
        goal: { k: 'cap', t: 'C' }, hint: [[6, 4]] },
      { text: '<b>Lộ mặt:</b> hai Tư lệnh đứng trơ trên cùng một đường thẳng, không quân nào chắn giữa, thì bên đến lượt ăn được Tư lệnh kia ngay, dù xa.',
        task: 'Bắt Tư lệnh địch đang lộ mặt.', legal: true, pieces: [['C', 0, 6, 2], ['C', 1, 6, 9], ['I', 1, 3, 9]], focus: [6, 2],
        goal: { k: 'win' }, hint: [[6, 9]] }
    ] },
    { id: 'H', icon: 'H', title: 'Sở chỉ huy', sub: 'Hầm trú của Tư lệnh', steps: [
      { text: 'Sở chỉ huy đứng yên và <b>chứa Tư lệnh</b>. Tư lệnh ngồi trong hầm thì không lộ mặt. Chỉ công binh, xe tăng, pháo binh, máy bay, tàu chiến phá được hầm.',
        task: 'Đưa Tư lệnh vào Sở chỉ huy.', legal: true, pieces: [['C', 0, 6, 2], ['H', 0, 6, 0], ['C', 1, 3, 11], ['I', 1, 8, 8]], focus: [6, 2],
        goal: { k: 'stack', t: 'H', with: 'C' }, hint: [[6, 0]] }
    ] },
    { id: 'cho', icon: 'T', title: 'Chở quân', sub: 'Xe, máy bay, tàu chở quân', steps: [
      { text: 'Quân đi vào ô có quân chở của mình là <b>lên xe</b> (tốn một nước). Xe tăng chở 1 Tư lệnh, bộ binh hoặc dân quân. Máy bay chở thêm được xe tăng. Tàu chở 2 quân.',
        task: 'Cho bộ binh lên xe tăng.', pieces: [['T', 0, 5, 3], ['I', 0, 5, 2]], focus: [5, 2], goal: { k: 'stack', t: 'T', with: 'I' }, hint: [[5, 3]] },
      { text: 'Xe đi thì quân trên xe đi theo. Chồng quân bị ăn thì <b>mất cả chồng</b>.',
        task: 'Lái xe tăng chở bộ binh đi.', pieces: [['T', 0, 5, 3, { c: ['I'] }]], focus: [5, 3], goal: { k: 'move', t: 'T' } }
    ] },
    { id: 'tohop', icon: 'I', title: 'Nước tổ hợp', sub: 'Cả chồng quân cùng đánh', steps: [
      { text: 'Đến lượt mà một chồng có từ 2 quân, <b>mỗi quân trong chồng được đi hoặc đánh một lần</b> trong cùng lượt. Quân viền vàng còn đánh được. Muốn dừng thì bấm <b>Kết thúc lượt</b>.',
        task: 'Chở bộ binh lên 2 ô, rồi cho bộ binh ăn dân quân địch.', pieces: [['T', 0, 5, 3, { c: ['I'] }], ['M', 1, 6, 5]], focus: [5, 3],
        goal: { k: 'cap', t: 'I' }, hint: [[5, 5], [6, 5]] }
    ] },
    { id: 'anhhung', icon: 'T', title: 'Anh hùng', sub: 'Quân chiếu Tư lệnh được thăng cấp', steps: [
      { text: 'Quân nào <b>chiếu</b> được Tư lệnh địch (đe doạ ăn ngay) thì thành <b>anh hùng</b> (viền vàng, ngôi sao): thêm 1 ô tầm đi và ăn, đi chéo được. Máy bay anh hùng không sợ phòng không. Quân cuối cùng còn lại bên Tư lệnh cũng thành anh hùng.',
        task: 'Đi xe tăng anh hùng theo đường chéo.', pieces: [['T', 0, 5, 3, { h: 1 }]], focus: [5, 3], goal: { k: 'diag', t: 'T' } }
    ] },
    { id: 'thang', icon: 'C', title: 'Thắng thua', sub: 'Tổng lực và Chiến trận', steps: [
      { text: '<b>Tổng lực:</b> ăn được Tư lệnh địch là thắng, kể cả khi Tư lệnh đang ngồi trên xe, máy bay, tàu hay trong hầm (ăn cả chồng). Bên nào hết nước đi hợp lệ thì thua. 120 nước liền không ai ăn quân thì hoà.',
        task: 'Dùng xe tăng ăn Tư lệnh địch.', legal: true, pieces: [['C', 0, 9, 0], ['T', 0, 6, 7], ['C', 1, 6, 9], ['I', 1, 3, 9]], focus: [6, 7],
        goal: { k: 'win' }, hint: [[6, 9]] },
      { text: '<b>Chiến trận:</b> như Tổng lực, thêm ba cách thắng sớm: diệt cả <b>2 tàu chiến</b>, bắn rơi cả <b>2 máy bay</b>, hoặc diệt 2 xe tăng, 2 pháo binh và 2 bộ binh. Ở đây địch đã mất 1 tàu.',
        task: 'Bắn chìm tàu chiến còn lại của địch.', legal: true, mode: 'battle', lost: { N: 1 },
        pieces: [['C', 0, 9, 0], ['A', 0, 5, 3], ['C', 1, 8, 11], ['N', 1, 2, 6]], focus: [5, 3], goal: { k: 'win' }, hint: [[2, 6]] }
    ] }
  ];

  // Dựng thế cờ của một bước. C: bộ luật (CTL).
  function setup(C, step) {
    var st = C.newGame(step.mode || 'full'), id = 0;
    for (var i = 0; i < C.N; i++) st.b[i] = null;
    step.pieces.forEach(function (p) {
      var o = p[4] || {}, pc = { id: id++, t: p[0], s: p[1], h: !!o.h, c: [] };
      (o.c || []).forEach(function (t) { pc.c.push({ id: id++, t: t, s: p[1], h: false, c: [] }); });
      st.b[C.idx(p[2], p[3])] = pc;
    });
    if (step.lost) st.lost[1] = JSON.parse(JSON.stringify(step.lost));
    return st;
  }
  // Nước đi được trong bài: bước "legal" dùng đúng luật ván thật, bước khác chỉ xét cách đi của quân (không cần Tư lệnh)
  function moves(C, st, step) { return step.legal ? C.legalMoves(st) : C.genAll(st); }
  // Đi một nước trong bài. Trả về { dead, actor (quân đi, trước khi đi) }.
  function play(C, st, step, m) {
    var actor = m.pass ? null : C.actorOf(st, m), a0 = actor ? { id: actor.id, t: actor.t } : null;
    var rec = C.make(st, m);
    rec.dead.forEach(function (p) { st.lost[p.s][p.t] = (st.lost[p.s][p.t] || 0) + 1; });
    if (!st.over && st.mode === 'battle') C.checkEnd(st);
    if (st.over && st.over.why === 'het') st.over = null; // bài học: không xử thua vì hết nước
    return { dead: rec.dead, actor: a0 };
  }
  // Đã làm đúng yêu cầu chưa (xét sau khi đi nước m)
  function check(C, st, goal, m, r) {
    if (!goal) return true;
    if (goal.k === 'win') return !!(st.over && st.over.win === 0);
    if (goal.k === 'reach') {
      for (var i = 0; i < C.N; i++) {
        var top = st.b[i]; if (!top || top.s !== 0) continue;
        if (C.members(top).some(function (p) { return p.t === goal.t; }) && C.Y(i) >= goal.y) return true;
      }
      return false;
    }
    if (goal.k === 'stack') {
      for (var j = 0; j < C.N; j++) {
        var tp = st.b[j]; if (!tp || tp.s !== 0) continue;
        var ts = C.members(tp).map(function (p) { return p.t; });
        if (ts.indexOf(goal.t) >= 0 && ts.indexOf(goal.with) >= 0) return true;
      }
      return false;
    }
    if (!r.actor || r.actor.t !== goal.t || m.pass) return false;
    var dx = Math.abs(C.X(m.t) - C.X(m.f)), dy = Math.abs(C.Y(m.t) - C.Y(m.f));
    if (goal.k === 'cap') return !!m.cap && (!goal.stay || !!m.stay) && (!goal.kam || !!m.kam);
    if (m.cap || m.join) return false;
    if (goal.k === 'move') return true;
    if (goal.k === 'diag') return dx > 0 && dy > 0;
    if (goal.k === 'dist') return Math.max(dx, dy) >= goal.n;
    return false;
  }
  // Ô mà quân `aid` (đứng ở ô i) bắn/ăn được nếu có quân địch đứng đó: đặt thử một quân địch vào từng ô trống
  function attackSquares(C, st, i, aid) {
    var res = [], b = st.b, foe = 1 - st.turn, keepCombo = st.combo;
    st.combo = null;
    for (var j = 0; j < C.N; j++) {
      if (j === i) continue;
      var had = b[j];
      if (had && had.s === st.turn) continue;
      if (!had) b[j] = { id: 9999, t: C.offshore(C.X(j)) ? 'N' : 'I', s: foe, h: false, c: [] };
      var ms = C.genAll(st);
      for (var k = 0; k < ms.length; k++) if (ms[k].cap && ms[k].f === i && ms[k].a === aid && ms[k].t === j) { res.push(j); break; }
      b[j] = had;
    }
    st.combo = keepCombo;
    return res;
  }

  var api = { LESSONS: LESSONS, setup: setup, moves: moves, play: play, check: check, attackSquares: attackSquares };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CTL_HOC = api;
})(this);
