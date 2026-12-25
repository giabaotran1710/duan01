/* Kiểm luật Khách quen: node tool/phache-quen-check.js
   Mọi lần ghé đều giải được bằng món có trong sổ, không ly nào hợp hết, đủ các kết, bản lưu cũ không hỏng. */
const PC = require('../game/phache/phache-core.js'), Q = require('../game/phache/phache-quen.js');
const loi = [], lan = [];
const kt = (dk, m) => { if (!dk) loi.push(m); };
Q.KHACH.forEach(k => k.lan.forEach((l, b) => lan.push({ k, l, b, o: Q.don(k.id, b) })));
const trung = {};
for (const x of lan) {
  const kq = PC.RECIPES.map(r => { const s = Q.cham(x.o, r.ings).kq; if (s === 'hieu') trung[r.name] = (trung[r.name] || 0) + 1; return s; });
  const h = kq.filter(s => s === 'hieu').length, y = kq.filter(s => s === 'xin').length;
  console.log(x.k.id, x.b + 1, 'hiểu', h, 'xin', y, 'lệch', kq.length - h - y);
  kt(h >= 2, `${x.k.id} ${x.b + 1}: quá ít món đúng ý`);
  if (y) { const g = PC.RECIPES.filter(r => Q.cham(x.o, r.ings).kq === 'hieu'); console.log('   ', g.slice(0, 4).map(r => r.name).join(', ')); }
  kt(h < PC.RECIPES.length * .6, `${x.k.id} ${x.b + 1}: món nào cũng đúng`);
  kt(kq.length - h - y > 0 || Q.cham(x.o, ['sua_tuoi', 'ot', 'da']).kq === 'lech', `${x.k.id} ${x.b + 1}: không bao giờ lệch`);
  if (y) kt(x.l.dxin && x.l.so.xin, `${x.k.id} ${x.b + 1}: thiếu lời cho ly khách xin`);
  kt(x.l.hieu.length === 2 && x.l.lech && x.l.so.hieu && x.l.so.lech, `${x.k.id} ${x.b + 1}: thiếu lời`);
}
const nhat = Object.entries(trung).sort((a, b) => b[1] - a[1]).slice(0, 3);
console.log('món hợp nhiều lần nhất:', nhat); kt(nhat[0][1] <= lan.length * .4, 'một ly hợp quá nhiều lần');
// chạy cả câu chuyện qua các ngày với từng kiểu người chơi
const kieu = { hieu: () => 'hieu', xin: o => 'xin', lech: () => 'lech', lan: () => ['hieu', 'xin', 'lech'][Math.random() * 3 | 0] };
for (const [ten, f] of Object.entries(kieu)) {
  const st = PC.fixState({ day: 9, inDay: 3, xu: 5, total: 40 }); let het = 0, max = 0;
  for (let d = 0; d < 80 && !het; d++) {
    let n = 0;
    for (; st.inDay < PC.DAY_LEN; st.inDay++) { const o = PC.newOrder(st, Math.random, -1); if (o.type === 'quen') { n++; Q.ghi(st, o, f(o)); } }
    max = Math.max(max, n); st.day++; st.inDay = 0;
    if (Q.KHACH.every(k => st.quen[k.id].ket)) het = d + 1;
  }
  console.log(ten, 'xong sau', het, 'ngày, nhiều nhất', max, 'người/ngày', Q.KHACH.map(k => st.quen[k.id].ket).join('')); kt(het && max <= 2, ten + ': lịch ghé sai');
}
kt(Q.ketCua(['hieu', 'hieu', 'hieu', 'hieu', 'xin']) === 'a' && Q.ketCua(['hieu', 'hieu', 'xin', 'xin', 'xin']) === 'b' && Q.ketCua(['xin']) === 'c', 'kết sai');
// bản lưu cũ và bản lưu hỏng
const cu = PC.fixState({ v: 1, xu: 7, day: 12, inDay: 2, known: ['tra_da'], made: { tra_da: 3 }, total: 90, order: { type: 'known', recipe: 'tra_da', cust: 3, text: 'x' } });
kt(cu.day === 12 && cu.total === 90 && cu.made.tra_da === 3 && cu.order && cu.quen.tu === 12, 'bản lưu cũ hỏng');
const cuLai = PC.fixState(JSON.parse(JSON.stringify(cu))); kt(cuLai.quen.tu === 12, 'lưu lại hỏng');
for (const q of [null, 5, [], { na: 3 }, { na: { log: ['x', 'hieu'], co: ['z', 'a'] } }]) { const s = PC.fixState({ day: 3, quen: q }); kt(s.quen.na.log.length <= 1, 'quen hỏng'); }
kt(PC.fixState({ day: 3, order: { type: 'quen', q: 'na', b: 0, cust: 4, text: '' } }).order, 'mất đơn khách quen đang dở');
kt(!PC.fixState({ day: 3, order: { type: 'quen', q: 'na', b: 3, cust: 4, text: '' } }).order, 'nhận đơn khách quen sai');
if (loi.length) { console.log('LỖI:\n' + loi.join('\n')); process.exit(1); } console.log('ĐẠT');
