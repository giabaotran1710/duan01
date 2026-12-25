/* Kiểm cách nghĩ của máy cờ vua ở mức hết sức.
   node tool/covua-ai-check.js                     kiểm nhanh luật (vài giây)
   node tool/covua-ai-check.js dau A B số_ván [hệ_số_giờ] [hạt_giống]
   node tool/covua-ai-check.js chieu số_thế [hệ_số_giờ] [hạt_giống]   có thấy đường chiếu hết không
     A, B: cu (bản cũ) | moi | moikobay (tắt bẫy) | e1500 (Stockfish giả người Elo 1500)... */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { spawn } = require('child_process');
const G = path.join(__dirname, '../game'), AI = require('../game/covua/covua-ai.js');
const html = fs.readFileSync(path.join(G, 'covua.html'), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const { ChessCore, ReviewCore } = vm.runInNewContext(js + ';({ChessCore,ReviewCore})', { console });
const RV = ReviewCore();

function may() {   // cùng giao diện với makeEngine trong covua.html
  const p = spawn(process.execPath, [path.join(G, 'stockfish/stockfish-19-lite-single.js')], { cwd: path.join(G, 'stockfish'), stdio: ['pipe', 'pipe', 'ignore'] });
  let buf = '', cho = null, nghe = null;
  p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (nghe && l.startsWith('info ')) nghe(l); if (cho && cho.p.test(l)) { const c = cho; cho = null; c.r(l); } } });
  const gui = s => p.stdin.write(s + '\n'), doi = (re, s) => new Promise(r => { cho = { p: re, r }; gui(s); });
  return { san: doi(/^uciok/, 'uci'), gui, doi, stop: () => gui('stop'), tat: () => p.kill(),
    async search(moves, opts, go, on) {
      for (const [k, v] of opts) gui(`setoption name ${k} value ${v}`);
      await doi(/^readyok/, 'isready');
      const f = { cp: null, mate: null, depth: 0, pv: [], lines: [] };
      nghe = line => {
        if (/ (lowerbound|upperbound)/.test(line) || !/ score /.test(line)) return;
        const d = /\bdepth (\d+)/.exec(line), cp = /score cp (-?\d+)/.exec(line), mt = /score mate (-?\d+)/.exec(line), pv = / pv (.+)$/.exec(line), k = +((/ multipv (\d+)/.exec(line) || [0, 1])[1]);
        const L = f.lines[k - 1] || (f.lines[k - 1] = { cp: null, mate: null, pv: [] });
        if (cp) { L.cp = +cp[1]; L.mate = null; } else { L.mate = +mt[1]; L.cp = null; }
        if (pv) L.pv = pv[1].trim().split(/\s+/);
        if (k === 1) { f.depth = +d[1]; f.cp = L.cp; f.mate = L.mate; f.pv = L.pv; if (on) on(f); }
      };
      gui('position startpos' + (moves.length ? ' moves ' + moves.join(' ') : ''));
      const l = await doi(/^bestmove/, 'go ' + go); nghe = null;
      const m = /^bestmove (\S+)(?: ponder (\S+))?/.exec(l);
      return Object.assign(f, { best: m[1] === '(none)' ? null : m[1], ponder: m[2] || null });
    } };
}
const an = (moves, u) => { const A = ChessCore(); A.reset(); for (const x of moves) A.play(x); const m = A.findUci(u); return m ? (m.flag === 2 ? 1 : AI.VAL[(m.cap || 0) & 7]) : 0; };

async function nguoi(kieu, k) {
  const E = may(); await E.san; const nho = {};
  if (kieu === 'cu') E.gui('setoption name Hash value 16'); else if (kieu.startsWith('moi')) E.gui('setoption name Hash value 64');
  return { kieu, E, thay: 0, async di(moves, C) {
    if (kieu[0] === 'e') return E.search(moves, [['Skill Level', 20], ['UCI_LimitStrength', 'true'], ['UCI_Elo', +kieu.slice(1)]], 'movetime 40');
    if (kieu === 'cu') {
      const r = await E.search(moves, AI.FULL, 'movetime ' + Math.round(2500 * k)), c = RV.sacrificeMoves(moves).slice(0, 6).map(x => x.uci);
      if (!c.length || c.includes(r.best)) return r;
      const ds = [r.best].concat(c), r2 = await E.search(moves, [['MultiPV', ds.length]], `movetime ${Math.round(900 * k)} searchmoves ${ds.join(' ')}`);
      const p = RV.pickSacrifice(r.best, r2.lines, new Set(c), 1.5);
      if (p !== r.best) { this.thay++; return Object.assign({}, r, { best: p, doi: true }); }
      return r;
    }
    const r = await AI.nghi({ moves, search: E.search, stop: E.stop, now: () => performance.now(), alive: () => true, legal: C.moves().length, nho, an, nhanh: k, bay: kieu === 'moi' });
    if (r.bay) this.thay++; return r;
  } };
}
async function dau(a, b, n, k, hat) {
  let s = hat * 7919 + 1; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let diem = 0, dai = [], mat = 0, thay = 0; const kq = [];
  for (let v = 0; v < n; v++) {
    if (v % 2 === 0) dau.mo = RV.BOOK_LINES[Math.floor(rnd() * RV.BOOK_LINES.length)].split(' ').slice(0, 6);
    const A = await nguoi(a, k), B = await nguoi(b, k), C = ChessCore(); C.reset(); const mv = dau.mo.slice(); mv.forEach(u => C.play(u));
    const Atrang = v % 2 === 0; let st, truoc = null;
    while (!(st = C.status()).over && mv.length < 300) {
      const luotA = (C.turn === 0) === Atrang, r = await (luotA ? A : B).di(mv.slice(), C);
      if (luotA) { if (truoc && !(r.mate > 0 && r.mate < truoc)) mat++; truoc = r.mate > 0 ? r.mate : null; if (r.doi && r.mate > 0) { mat++; truoc = null; } }
      if (!C.play(r.best)) throw new Error('nước sai ' + r.best); mv.push(r.best);
    }
    const w = st.over && st.reason === 'checkmate' ? (C.turn === 1 ? 'T' : 'D') : '=';
    const d = w === '=' ? .5 : (w === 'T') === Atrang ? 1 : 0; diem += d; if (d === 1) dai.push(Math.ceil(mv.length / 2)); thay += A.thay; kq.push(d);
    A.E.tat(); B.E.tat();
  }
  console.log(JSON.stringify({ a, b, n, diem, kq: kq.join(' '), nuocThang: dai, tb: +(dai.reduce((x, y) => x + y, 0) / (dai.length || 1)).toFixed(1), matDuongChieu: mat, doiNuoc: thay }));
}
async function nhanh() {
  let loi = 0; const kt = (d, t) => { console.log((d ? 'đạt  ' : 'LỖI  ') + t); if (!d) loi++; };
  kt(!AI.nenDung({ depth: 20, cp: 700, mate: null, giu: 9e3, tut: 0 }, 5000, 3000), 'thắng thế mà chưa thấy chiếu hết thì nghĩ tiếp');
  kt(AI.nenDung({ depth: 20, cp: 0, mate: 3, giu: 0, tut: 0 }, 900, 3000), 'thấy chiếu hết gần thì đi ngay');
  const l = (cp, u) => ({ cp, mate: null, pv: [u] });
  kt(AI.doHiem([l(0, 'a'), l(-300, 'b'), l(-300, 'c')], x => x === 'b' ? 3 : 0) > AI.doHiem([l(0, 'a'), l(-5, 'b'), l(-9, 'c')], () => 0), 'thế chỉ có một nước đỡ được coi là bẫy');
  const E = may(); await E.san;
  const thu = async (moves, k, nho) => { const C = ChessCore(); C.reset(); moves.forEach(u => { if (!C.play(u)) throw Error(u); }); const r = await AI.nghi({ moves, search: E.search, stop: E.stop, now: () => performance.now(), alive: () => true, legal: C.moves().length, nho: nho || {}, an, nhanh: k }); return { r, C }; };
  let x = await thu('e2e4 e7e5 f1c4 b8c6 d1h5 g8f6'.split(' '), .3); kt(x.r.best === 'h5f7' && x.r.mate === 1, 'chiếu hết trong 1');
  x = await thu('f2f3 e7e5 g2g4'.split(' '), .3); kt(x.r.best === 'd8h4', 'chiếu hết kẻ ngốc');
  const nho = { chieu: { n: 4, pv: ['d1h5', 'g8f6', 'h5f7'], mate: 2 } };
  x = await thu('e2e4 e7e5 f1c4 b8c6 d1h5 g8f6'.split(' '), .05, nho); kt(x.r.best === 'h5f7', 'giữ đúng đường chiếu đã thấy');
  E.tat(); console.log(loi ? 'CÓ LỖI' : 'ĐẠT'); process.exitCode = loi ? 1 : 0;
}
// Lấy các thế đang thắng trong những ván nhanh, tìm chuẩn 2,5 giây; thế nào có chiếu hết thì hỏi bản cũ và bản mới ở hệ số giờ k
async function chieu(n, k, hat) {
  const X = may(), Y = may(), Z = may(); await Promise.all([X.san, Y.san, Z.san]); Z.gui('setoption name Hash value 128');
  let s = hat * 7919 + 1; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const o = { the: 0, cuThay: 0, moiThay: 0, cuNganNhat: 0, moiNganNhat: 0, cuXa: 0, moiXa: 0 };
  const het = Date.now() + 1e5; while (o.the < n && Date.now() < het) {
    const C = ChessCore(); C.reset(); const mv = RV.BOOK_LINES[Math.floor(rnd() * RV.BOOK_LINES.length)].split(' ').slice(0, 6); mv.forEach(u => C.play(u));
    let xong = 0;
    while (!C.status().over && mv.length < 160 && xong < 2 && o.the < n && Date.now() < het) {
      const ta = mv.length % 2 === 0, r = await X.search(mv, ta ? AI.FULL : [['UCI_LimitStrength', 'true'], ['UCI_Elo', 1500]], 'movetime 40');
      if (ta && r.mate === null && r.cp > 450 && rnd() < .4) {
        const z = await Z.search(mv, AI.FULL, 'movetime 2500');
        if (z.mate >= 3) {
          Y.gui('ucinewgame'); const c = await Y.search(mv, AI.FULL, 'movetime ' + Math.round(2500 * k));
          Y.gui('ucinewgame'); const m = await AI.nghi({ moves: mv.slice(), search: Y.search, stop: Y.stop, now: () => performance.now(), alive: () => true, legal: C.moves().length, nho: {}, an, nhanh: k });
          o.the++; xong++; const nn = Math.min(z.mate, c.mate > 0 ? c.mate : 99, m.mate > 0 ? m.mate : 99);
          if (c.mate > 0) { o.cuThay++; o.cuXa += c.mate - nn; if (c.mate === nn) o.cuNganNhat++; }
          if (m.mate > 0) { o.moiThay++; o.moiXa += m.mate - nn; if (m.mate === nn) o.moiNganNhat++; }
        }
      }
      C.play(r.best); mv.push(r.best);
    }
  }
  [X, Y, Z].forEach(e => e.tat()); console.log(JSON.stringify(o));
}
const [, , lenh, a, b, n, k, h] = process.argv;
(lenh === 'chieu' ? chieu(+a, +(b || .2), +(n || 1)) : lenh === 'dau' ? dau(a, b, +n, +(k || .1), +(h || 1)) : nhanh()).then(() => process.exit());
