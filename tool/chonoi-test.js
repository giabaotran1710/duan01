// Kiểm lõi luật Chợ nổi trên Node: giá lên khi mua, xuống khi bán; hàng hư; đá lạnh; thác làm vỡ gốm; kênh cạn;
// nợ chỉ trả ở nhà băng; thu nợ giữa kỳ; mỗi hợp đồng bot khéo thắng còn bot đi bến kề thua.
// Chạy:  node tool/chonoi-test.js
'use strict';
const K = require('../game/chonoi/chonoi-core.js');
const LV = require('../game/chonoi/chonoi-levels.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('SAI:', m); } };
const C0 = K.build(LV[0]);
{ // giá
  const S = K.newGame(C0); S.m = 600; const d = S.at; const g = K.GOODS.findIndex((G, i) => K.price(S, d, i) && K.price(S, d, i).stock > 3);
  const p1 = K.price(S, d, g).buy; S.cash = 1e5; K.buy(S, g, 3); const p2 = K.price(S, d, g).buy;
  ok(p2 > p1, 'mua mà giá không lên'); const s1 = K.price(S, d, g).sell; K.sell(S, g, 3); ok(K.price(S, d, g).sell < s1 + 1 && K.price(S, d, g).sell <= s1, 'bán mà giá không xuống');
}
{ // cá hỏng, đá lạnh làm chậm
  const S = K.newGame(C0); S.inv[K.GI.ca] = [{ n: 5, age: 0 }]; K.advance(S, S.m + 430); ok(K.qty(S, K.GI.ca) === 0, 'cá không hỏng sau 7 giờ');
  const T = K.newGame(C0); T.inv[K.GI.ca] = [{ n: 3, age: 0 }]; T.inv[K.GI.da] = [{ n: 6, age: 0 }]; K.advance(T, T.m + 430); ok(K.qty(T, K.GI.ca) === 3, 'có đá mà cá vẫn hỏng nhanh');
  ok(K.qty(T, K.GI.da) < 6, 'đá không tan');
}
{ // thác ghềnh, kênh cạn (vùng 2)
  const L = LV.findIndex(s => s.r === 1), C = K.build(LV[L]);
  const ri = C.R.edges.findIndex(e => e.rapids), e = C.R.edges[ri];
  const S = K.newGame(C); S.at = e.a; S.m = 400; S.inv[K.GI.gom] = [{ n: 10, age: 0 }];
  for (let k = 1; k <= C.days; k++) if (C.ev[k]) C.ev[k].block = -1;
  const r = K.sail(S, e.b); ok(r, 'không đi được qua thác');
  if (r) { K.advance(S, S.voy.arr); ok(K.qty(S, K.GI.gom) < 10, 'qua thác mà gốm không vỡ'); }
  const si = C.R.edges.findIndex(x => x.shallow), sh = C.R.edges[si];
  const x = K.route(C, sh.a, sh.b, 800, 2, 6); ok(x && x.legs.every(l => l.ei !== si || l.t0 >= 960), 'đi qua kênh cạn lúc cạn');
}
{ // trả nợ chỉ ở nhà băng
  const S = K.newGame(C0); S.cash = 99999; const home = C0.R.home; S.at = (home + 1) % C0.R.docks.length; ok(K.pay(S, 100) === 0, 'trả nợ được ở bến khác');
  S.at = home; ok(K.pay(S, S.debt) > 0 && S.won, 'trả hết nợ ở nhà băng mà không thắng');
}
{ // thu nợ giữa kỳ
  const L = LV.findIndex(s => s.mid), C = K.build(LV[L]), S = K.newGame(C);
  for (let k = 1; k < C.spec.mid[0]; k++) K.endDay(S); K.endDay(S); ok(S.over && !S.won, 'không trả đợt thu mà không thua');
}
{ // hết hạn còn nợ thì thua
  const S = K.newGame(C0); for (let k = 0; k < C0.days; k++) K.endDay(S); ok(S.over && !S.won, 'hết hạn còn nợ mà không thua');
}
LV.forEach((sp, i) => { const C = K.build(sp), g = K.runBot(C, 'good'), w = K.runBot(C, 'weak'); ok(g.win, 'hợp đồng ' + (i + 1) + ': bot khéo thua'); ok(!w.win, 'hợp đồng ' + (i + 1) + ': bot đi bến kề lại thắng'); console.log('Hợp đồng', i + 1, 'bot khéo xong ngày', g.day, '/', sp.days, '· bot yếu', w.win ? 'thắng' : 'thua'); });
{ // thử thách ngày dựng được
  const t0 = Date.now(), c = K.makeContract(K.dailySpec('2026-12-20'), 0.9, 6); ok(c && c.good && !c.weak, 'thử thách ngày không dựng được'); console.log('Thử thách ngày dựng trong', Date.now() - t0, 'ms');
}
{ // thử thách ngày dựng sẵn: lấy vài ngày kiểm lại
  const D = require('../game/chonoi/chonoi-daily.js'), keys = Object.keys(D);
  ok(keys.length > 300, 'thiếu thử thách ngày dựng sẵn');
  for (const k of [keys[0], keys[Math.floor(keys.length / 2)], keys[keys.length - 1]]) { const v = D[k], C = K.build({ r: v[0], seed: v[1], days: v[2], rate: v[3], debt: v[4], mid: null }); ok(K.runBot(C, 'good').win && !K.runBot(C, 'weak').win, 'thử thách ngày ' + k + ' sai'); }
}
{ // lưu và nạp
  const S = K.newGame(C0); S.m = 600; K.buy(S, 0, 1); const o = JSON.parse(JSON.stringify(K.dump(S))), T = K.load2(C0, o); ok(T.cash === S.cash && K.qty(T, 0) === K.qty(S, 0), 'lưu nạp sai');
}
console.log(bad ? 'CÓ LỖI: ' + bad : 'Ổn'); process.exit(bad ? 1 : 0);
