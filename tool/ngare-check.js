/* Kiểm truyện của Câu chuyện kỉ niệm (game/ngare/*.js): duyệt MỌI ngả đường, báo lỗi và thống kê.
   Chạy: node tool/ngare-check.js [id truyện ...]
   Báo lỗi khi: node/kết thúc/đồ vật không tồn tại, kết thúc hay cảnh không tới được, cảnh mà mọi lựa chọn đều khóa,
   quá 5 lựa chọn một cảnh, loc/w/o lạ, chữ quá dài, trùng id giữa các truyện. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = path.join(__dirname, '..', 'game', 'ngare');
const ORDER = ['he', 'giong', 'trungthu', 'tet', 'muagat', 'khaitruong'];
const LOCS = ['nha', 'cho', 'song', 'songcong', 'dong', 'doi', 'luytre', 'ngo', 'dinh', 'truong', 'lop'];
const WS = [undefined, 'cloud', 'wind', 'rain', 'rainbow', 'drip'];
const OS = ['cat', 'fire', 'lion', 'kids', 'who', 'kite', 'nome', 'float', 'boat', 'ff', 'mieu', 'moon', 'dog', 'boats', 'treelamp', 'phao', 'dao', 'chu', 'lua', 'rom', 'trau', 'he_ruong', 'he_raica', 'g_tu', 'g_vit', 'tt_caybuoi', 'tt_mamco', 'kt_bong', 'kt_hs', 'kt_chu'];
const WHO = ['ba', 'ti', 'ong', 'na', 'co'];
const STATS = ['than', 'tomo', 'yen'];
const LIM = { text: 260, l: 44, res: 220, p: 380, n: 26, hint: 46 };

const list = [];
const ctx = { NGARE: { story(s) { list.push(s); } } };
vm.createContext(ctx);
ORDER.forEach(id => { const f = path.join(DIR, id + '.js'); if (fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); });

const only = process.argv.slice(2);
const ITEMS = {}, N = {}, ENDS = {}, NEEDF = {};
let errs = [], warn = [];
const owner = {};
list.forEach(st => {
  for (const [k, v] of Object.entries(st.items || {})) { if (ITEMS[k]) errs.push(`[${st.id}] đồ vật trùng id '${k}'`); ITEMS[k] = v; }
  for (const [k, v] of Object.entries(st.nodes)) { if (N[k]) errs.push(`[${st.id}] cảnh trùng id '${k}'`); N[k] = v; owner[k] = st.id; }
  for (const [k, v] of Object.entries(st.ends)) { if (ENDS[k]) errs.push(`[${st.id}] kết thúc trùng id '${k}'`); ENDS[k] = Object.assign({ sid: st.id }, v); }
  Object.assign(NEEDF, st.needf || {});
  Object.keys(st.newo || {}).forEach(k => { if (!OS.includes(k)) { OS.push(k); warn.push(`[${st.id}] o.${k} đang chờ vẽ: ${st.newo[k]}`); } });
});
const val = (v, s) => typeof v === 'function' ? v(s) : v;
const ok = (n, S) => !n || (n.it ? !!S.it[n.it] : n.f ? !!S.f[n.f] : S.st[n.st] >= n.v);
const clone = S => ({ st: Object.assign({}, S.st), it: Object.assign({}, S.it), f: Object.assign({}, S.f) });

// kiểm tĩnh
for (const [id, it] of Object.entries(ITEMS)) {
  if (!it.n || !it.r || it.r.length !== 8 || it.r.some(r => r.length !== 8)) errs.push(`đồ vật '${id}': cần tên và hình 8x8`);
  else it.r.forEach(r => [...r].forEach(ch => { if (ch !== '.' && !it.p[ch]) errs.push(`đồ vật '${id}': màu '${ch}' chưa khai`); }));
}
const lenChk = (where, k, v) => { if (typeof v === 'string' && v.length > LIM[k]) errs.push(`${where}: ${k} dài ${v.length} > ${LIM[k]}`); };
for (const [id, n] of Object.entries(N)) {
  const w = `[${owner[id]}] cảnh '${id}'`;
  if (!LOCS.includes(n.loc)) errs.push(`${w}: loc lạ '${n.loc}'`);
  if (!(n.t >= 0 && n.t <= 4)) errs.push(`${w}: t phải 0..4`);
  if (!WS.includes(n.w)) errs.push(`${w}: w lạ '${n.w}'`);
  Object.keys(n.o || {}).forEach(k => { if (!OS.includes(k)) errs.push(`${w}: o.${k} chưa có hình`); });
  if (Array.isArray(n.who)) n.who.forEach(k => { if (!WHO.includes(k)) errs.push(`${w}: who lạ '${k}'`); });
  if (!n.ch || n.ch.length < 2) errs.push(`${w}: cần ít nhất 2 lựa chọn`);
  if (n.ch && n.ch.length > 5) errs.push(`${w}: ${n.ch.length} lựa chọn (tối đa 5)`);
  if (typeof n.text === 'string') lenChk(w, 'text', n.text);
  (n.ch || []).forEach((c, i) => {
    const cw = `${w} lựa chọn ${i + 1}`;
    lenChk(cw, 'l', c.l); if (typeof c.res === 'string') lenChk(cw, 'res', c.res);
    if (!c.go && !c.end) errs.push(`${cw}: thiếu go/end`);
    if (c.go && !N[c.go]) errs.push(`${cw}: go tới cảnh không có '${c.go}'`);
    if (c.go && !c.res) errs.push(`${cw}: thiếu res (lời kể sau khi chọn)`);
    if (typeof c.end === 'string' && !ENDS[c.end]) errs.push(`${cw}: kết thúc không có '${c.end}'`);
    [c.give, c.take, c.need && c.need.it].forEach(x => { if (x && !ITEMS[x]) errs.push(`${cw}: đồ vật không có '${x}'`); });
    if (c.need && c.need.f && !NEEDF[c.need.f]) errs.push(`${cw}: thiếu needf['${c.need.f}'] (chữ hiện khi khóa)`);
    if (c.need && c.need.st && !STATS.includes(c.need.st)) errs.push(`${cw}: chỉ số lạ '${c.need.st}'`);
    Object.keys(c.eff || {}).forEach(k => { if (!STATS.includes(k)) errs.push(`${cw}: eff lạ '${k}'`); });
  });
}
for (const [id, e] of Object.entries(ENDS)) {
  const w = `[${e.sid}] kết thúc '${id}'`;
  if (!LOCS.includes(e.loc)) errs.push(`${w}: loc lạ`);
  if (!WS.includes(e.w)) errs.push(`${w}: w lạ`);
  Object.keys(e.o || {}).forEach(k => { if (!OS.includes(k)) errs.push(`${w}: o.${k} chưa có hình`); });
  if (!e.hint) errs.push(`${w}: thiếu hint`);
  lenChk(w, 'n', e.n); lenChk(w, 'hint', e.hint); if (typeof e.p === 'string') lenChk(w, 'p', e.p);
}

// duyệt mọi ngả đường
const report = [];
list.forEach(st => {
  if (only.length && !only.includes(st.id)) return;
  const got = {}, seenNode = new Set(), lens = {}; let paths = 0;
  const go = (id, S, depth, trail) => {
    const nd = N[id]; if (!nd) return; seenNode.add(id);
    try { val(nd.text, S); val(nd.who, S); } catch (e) { errs.push(`[${st.id}] cảnh '${id}' lỗi hàm: ${e.message}`); }
    const open = nd.ch.filter(c => ok(c.need, S));
    if (!open.length) errs.push(`[${st.id}] cảnh '${id}': mọi lựa chọn đều khóa (đường: ${trail.join(' > ')})`);
    for (const c of open) {
      const T = clone(S);
      Object.entries(c.eff || {}).forEach(([k, v]) => T.st[k] += v);
      if (c.flag) T.f[c.flag] = 1; if (c.take) delete T.it[c.take]; if (c.give) T.it[c.give] = 1;
      if (c.end) {
        let e; try { e = val(c.end, T); } catch (x) { errs.push(`[${st.id}] '${id}' hàm end lỗi: ${x.message}`); continue; }
        if (!ENDS[e]) { errs.push(`[${st.id}] '${id}' dẫn tới kết thúc không có '${e}'`); continue; }
        if (ENDS[e].sid !== st.id) errs.push(`[${st.id}] '${id}' dẫn tới kết thúc của truyện khác '${e}'`);
        try { val(ENDS[e].p, T); } catch (x) { errs.push(`[${st.id}] kết thúc '${e}' hàm p lỗi`); }
        paths++; const d = depth + 1; lens[d] = (lens[d] || 0) + 1;
        (got[e] = got[e] || { n: 0, min: 99, max: 0 }).n++; got[e].min = Math.min(got[e].min, d); got[e].max = Math.max(got[e].max, d);
      } else {
        try { val(c.res, T); } catch (x) { errs.push(`[${st.id}] '${id}' hàm res lỗi`); }
        if (trail.length > 40) { errs.push(`[${st.id}] vòng lặp vô tận quanh '${id}'`); return; }
        go(c.go, T, depth + 1, trail.concat(id));
      }
    }
  };
  go(st.start, { st: { than: 0, tomo: 0, yen: 0 }, it: {}, f: {} }, 0, []);
  const all = Object.keys(st.ends), miss = all.filter(k => !got[k]);
  const deadNodes = Object.keys(st.nodes).filter(k => !seenNode.has(k));
  miss.forEach(k => errs.push(`[${st.id}] kết thúc không tới được: '${k}'`));
  deadNodes.forEach(k => errs.push(`[${st.id}] cảnh không tới được: '${k}'`));
  report.push({ id: st.id, n: st.n, ends: all.length, reach: all.length - miss.length, nodes: Object.keys(st.nodes).length, paths, lens, got });
});

let total = 0;
report.forEach(r => {
  total += r.reach;
  const ls = Object.keys(r.lens).map(Number).sort((a, b) => a - b);
  console.log(`\n== ${r.n} (${r.id}): ${r.reach}/${r.ends} kết thúc, ${r.nodes} cảnh, ${r.paths} ngả đường`);
  console.log('   số cảnh mỗi ngả (tính cả cảnh cuối): ' + ls.map(l => `${l} cảnh: ${r.lens[l]}`).join(', '));
  if (process.env.V) Object.entries(r.got).sort((a, b) => a[1].n - b[1].n).forEach(([k, g]) => console.log(`   ${k.padEnd(14)} ${String(g.n).padStart(5)} ngả, dài ${g.min}-${g.max}`));
});
console.log(`\nTổng kết thúc tới được: ${total}`);
if (warn.length) { console.log('\nHình cần vẽ thêm:'); warn.forEach(w => console.log(' * ' + w)); }
if (errs.length) { console.log(`\n${errs.length} LỖI:`); [...new Set(errs)].forEach(e => console.log(' - ' + e)); process.exit(1); }
console.log('Không có lỗi.');
