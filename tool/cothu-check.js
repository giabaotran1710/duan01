#!/usr/bin/env node
// Kiểm tra Cờ Thú: nước đi hợp lệ của luật (game/cothu/cothu.js) phải khớp với bộ sinh nước của AI (cothu-ai.js)
// trên hàng nghìn thế cờ ngẫu nhiên ở mọi chế độ, và có đủ hình cho mọi loài.  Chạy: node tool/cothu-check.js
'use strict';
const path = require('path'), D = path.join(__dirname, '..', 'game', 'cothu');
global.CothuAI = require(path.join(D, 'cothu-ai.js'));
const tao = require(path.join(D, 'cothu.js')), { THU_MAU } = require(path.join(D, 'cothu-thu.js')), AI = CothuAI._test;
let the = 0, lech = 0; const loai = new Set();
for (const ban of ['thuong', 'trieu', 'rung', 'tu']) for (const up of [false, true]) {
  if (ban === 'tu' && up) continue;
  const g = tao({ ve() {}, noi() {}, ketThuc() {} });
  for (let v = 0; v < 40; v++) {
    g.datBan(ban, up); const t = g._t, s = g.state; s.pieces.forEach(p => loai.add(p.type));
    for (let k = 0; k < 120; k++) {
      // thủy triều dâng ngẫu nhiên để thử cả lúc hàng giữa ngập
      if (ban === 'trieu') { s.tideActive = Math.random() < .3; if (s.tideActive) s.pieces = s.pieces.filter(p => p.y !== 4 || p.type === 'rat'); }
      const ds = [];
      for (const p of s.pieces) if (p.side === s.turn) { if (g.an(p)) ds.push({ p }); else for (const m of t.legalMoves(p)) ds.push({ p, m }); }
      const b = AI.setup(t.toAIPosition(s)), so = new Set(AI.gen(b.b || b)).size;
      the++; if (so !== new Set(ds.map(d => d.p.id + (d.m ? d.m.x + ',' + d.m.y : 'lật'))).size) { lech++; if (lech < 5) console.log('LỆCH', ban, up ? 'cờ úp' : '', 'nước', k, 'AI', so, 'luật', ds.length); }
      if (!ds.length) break;
      const c = ds[Math.random() * ds.length | 0];
      if (!c.m) t.hien(c.p.id); else { t.di(c.p, c.m); if (/^den/.test(g.diaHinh(c.p.x, c.p.y))) break; }
      s.turn = s.turn === 'blue' ? 'red' : 'blue'; if (s.turn === 'blue') { t.decreaseStatuses(s.pieces); t.decreaseStatuses(s.pieces); }
    }
  }
}
const thieu = [...loai].filter(k => !THU_MAU.ds.includes(k));
console.log(`${the} thế cờ, ${lech} chỗ lệch giữa luật và AI; ${loai.size} loài${thieu.length ? ', THIẾU HÌNH: ' + thieu.join(', ') : ', đủ hình'}.`);
process.exit(lech || thieu.length ? 1 : 0);
