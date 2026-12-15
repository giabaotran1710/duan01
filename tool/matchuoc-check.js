// Kiểm tra Mạt chược Ao Sen: sinh nhiều màn mỗi mức khó, xác nhận lời giải đi được hết bàn,
// thử chơi ngẫu nhiên tới khi kẹt rồi xáo lại và xác nhận bàn sau khi xáo vẫn giải được.
// Chạy: node tool/matchuoc-check.js [số màn mỗi mức, mặc định 120]
'use strict';
const M = require('../game/matchuoc/matchuoc-core.js');
const N = +process.argv[2] || 120;
let bad = 0;
for (const d of M.ORDER) {
  const st = { tiles: [], types: [], layers: [], ms: 0, stuckRandom: 0, shuffleOk: 0, minW: 99, maxW: 0, maxH: 0 };
  for (let n = 1; n <= N; n++) {
    const t0 = Date.now();
    const lv = M.makeLevel(d, n);
    st.ms = Math.max(st.ms, Date.now() - t0);
    const L = lv.tiles.length;
    if (L % 2) { console.log('LẺ', d, n); bad++; }
    if (!M.verify(lv, lv.faces, lv.solution)) { console.log('KHÔNG GIẢI ĐƯỢC', d, n); bad++; }
    // không có hai quân trùng chỗ trên cùng tầng
    for (let i = 0; i < L; i++) for (let j = i + 1; j < L; j++) {
      const a = lv.tiles[i], b = lv.tiles[j];
      if (a.z === b.z && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2) { console.log('CHỒNG', d, n, i, j); bad++; }
    }
    // mỗi mặt xuất hiện số chẵn lần
    const cnt = {};
    lv.faces.forEach(f => { cnt[f] = (cnt[f] || 0) + 1; });
    if (Object.values(cnt).some(c => c % 2)) { console.log('MẶT LẺ', d, n); bad++; }
    st.tiles.push(L); st.types.push(lv.types); st.layers.push(1 + Math.max(...lv.tiles.map(t => t.z)));
    st.minW = Math.min(st.minW, lv.cols); st.maxW = Math.max(st.maxW, lv.cols); st.maxH = Math.max(st.maxH, lv.rows);
    // chơi ngẫu nhiên: mỗi lần chọn một cặp ghép được bất kỳ; kẹt thì xáo lại
    const rng = M.rngOf(n * 7919);
    let on = new Array(L).fill(true), faces = lv.faces.slice(), left = L, guard = 0;
    while (left > 0 && guard++ < 1000) {
      const mv = M.moves(lv, on, faces);
      if (!mv.length) {
        st.stuckRandom++;
        const r = M.reshuffle(lv, on, faces, n * 31 + guard);
        if (!r || !M.verify(lv, r.faces, r.solution, r.on)) { console.log('XÁO HỎNG', d, n); bad++; break; }
        st.shuffleOk++; if (r.moved) st.moved = (st.moved || 0) + 1;
        faces = r.faces; on = r.on; continue;
      }
      const p = mv[Math.floor(rng() * mv.length)];
      on[p[0]] = false; on[p[1]] = false; left -= 2;
    }
    if (left > 0) { console.log('KHÔNG XONG', d, n); bad++; }
  }
  const avg = a => (a.reduce((s, v) => s + v, 0) / a.length).toFixed(1);
  console.log(`${M.DIFF[d].name.padEnd(8)} quân ${Math.min(...st.tiles)}-${Math.max(...st.tiles)} (tb ${avg(st.tiles)}), loại mặt tb ${avg(st.types)}, tầng tb ${avg(st.layers)}, rộng ${st.minW}-${st.maxW}, cao tới ${st.maxH}, ` +
    `chơi bừa bị kẹt ${st.stuckRandom} lần (xáo lại ổn ${st.shuffleOk}, phải dời quân ${st.moved || 0}), sinh chậm nhất ${st.ms} ms`);
}
console.log(bad ? `\n${bad} lỗi.` : '\nMọi màn đều giải được.');
process.exitCode = bad ? 1 : 0;
