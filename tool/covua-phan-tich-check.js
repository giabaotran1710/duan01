/* Kiểm phần chấm nước đi của Cờ Vua (nút Phân tích).
   node tool/covua-phan-tich-check.js                  các nước mẫu phải bị/được chấm đúng mức
   node tool/covua-phan-tich-check.js van [elo] [hạt]  cho máy giả người mức elo tự đánh một ván rồi in bảng chấm
   Biến COVUA_HTML: đường dẫn covua.html khác để so (ví dụ bản cũ). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { spawn } = require('child_process');
const G = path.join(__dirname, '../game');
const html = fs.readFileSync(process.env.COVUA_HTML || path.join(G, 'covua.html'), 'utf8');
const { ChessCore, ReviewCore } = vm.runInNewContext(html.split('<script>')[1].split('</script>')[0] + ';({ChessCore,ReviewCore})', { console });
const RV = ReviewCore();
const may = () => {
  const f = path.join(G, 'covua/stockfish/stockfish-19-lite-single.js'), p = spawn(process.execPath, [f], { cwd: path.dirname(f), stdio: ['pipe', 'pipe', 'ignore'] });
  let buf = '', cho = null, nghe = () => {};
  p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); nghe(l); if (cho && cho[0].test(l)) { const c = cho; cho = null; c[1](l); } } });
  const gui = s => p.stdin.write(s + '\n'), doi = (re, s) => new Promise(r => { cho = [re, r]; gui(s); });
  return { doi, gui, tat: () => p.kill(), async tim(vitri, opts, go) {
    for (const o of opts) gui('setoption name ' + o); await doi(/^readyok/, 'isready');
    const f = { cp: null, mate: null, pv: [], lines: [] };
    nghe = l => { const s = / score (cp|mate) (-?\d+)/.exec(l); if (!s || /bound/.test(l)) return; const k = +((/ multipv (\d+)/.exec(l) || [0, 1])[1]);
      const L = f.lines[k - 1] = { cp: s[1] === 'cp' ? +s[2] : null, mate: s[1] === 'mate' ? +s[2] : null, pv: ((/ pv (.+)$/.exec(l) || [])[1] || '').split(' ') }; if (k === 1) Object.assign(f, L); };
    gui('position ' + vitri); const b = await doi(/^bestmove/, 'go ' + go); nghe = () => {}; f.best = b.split(' ')[1]; return f; } };
};
const MANH = ['MultiPV value 2', 'UCI_LimitStrength value false', 'Skill Level value 20'];
// tên, thế, nước, các mức chấp nhận
const MAU = [
  ['Chiếu hết', '6k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1', 'd2d8', ['best']],
  ['Đang hơn nhiều, biếu không Hậu', '4r1k1/5ppp/8/8/8/2N5/1Q3PPP/2RR2K1 w - - 0 1', 'b2b8', ['mistake', 'blunder', 'miss']],
  ['Đang hơn Xe, biếu không Mã', '3r2k1/pp3ppp/8/8/8/2N5/PP3PPP/R2R2K1 w - - 0 1', 'c3d5', ['mistake', 'blunder', 'miss']],
  ['Đang kém nhiều, mất thêm Xe', 'r5k1/1q3ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'd1d5', ['mistake', 'blunder']],
  ['Cân bằng, mất Mã', 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', 'f3g5', ['mistake', 'blunder']],
  ['Cân bằng, mất Tốt', 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', 'f3e5', ['mistake', 'blunder']],
  ['Bỏ chiếu hết một nước', '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'd1d2', ['miss']],
  ['Ăn lại Hậu là chuyện thường', 'rnb1kbnr/ppp2ppp/8/3qp3/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 4', 'c3d5', ['best']],
  ['Mã ra tốt, không phải thiên tài', 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'g1f3', ['best', 'excellent', 'book']],
  ['Bẫy Légal: bỏ Mã, bỏ cả Hậu', 'rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5', 'f3e5', ['brilliant']],
];
(async () => {
  const E = may(); await E.doi(/^uciok/, 'uci');
  if (process.argv[2] === 'van') {
    const elo = +(process.argv[3] || 1400), A = ChessCore(), moves = []; A.reset();
    while (!A.status().over && moves.length < 90) {
      const f = await E.tim('startpos moves ' + moves.join(' '), ['MultiPV value 1', 'UCI_LimitStrength value true', 'UCI_Elo value ' + elo], 'movetime 40'); A.play(f.best); moves.push(f.best); }
    const meta = RV.prepare(moves), P = [];
    const cham = async (i, go) => RV.engineResult(await E.tim('startpos moves ' + moves.slice(0, i).join(' '), MANH, go), meta[i].nLegal);
    for (let i = 0; i <= moves.length; i++) P[i] = meta[i].term ? RV.terminalResult(meta[i]) : await cham(i, 'depth 16 movetime 500');
    let cls = moves.map((_, i) => RV.classify(moves, meta, P, i));
    if (RV.canXemLai) { const l = RV.canXemLai(cls, P, 24); for (const i of l) { P[i] = await cham(i, 'depth 22 movetime 1000'); P[i].sau = true; } const c2 = moves.map((_, i) => RV.classify(moves, meta, P, i)); console.log('xem lại', l.length, 'thế, đổi', c2.filter((c, i) => c.kind !== cls[i].kind).length, 'nước'); cls = c2; }
    fs.writeFileSync(process.env.LUU || '/dev/null', JSON.stringify({ moves, P }));
    const d = {}; cls.forEach(c => d[c.kind] = (d[c.kind] || 0) + 1); console.log(elo, moves.length, 'nước', JSON.stringify(d), [0, 1].map(s => RV.gameAccuracy(cls, s).toFixed(1)).join(' / '));
  } else {
    let hong = 0;
    for (const [ten, fen, u, muc] of MAU) {
      const A = ChessCore(); A.load(fen); const nA = A.status().legal.length; if (!A.play(u)) { console.log('NƯỚC SAI', ten); hong++; continue; }
      const f2 = A.fen(), st = A.status(), meta = [{ fen, nLegal: nA, term: null }, { fen: f2, nLegal: st.legal.length, term: st.over ? (st.reason === 'checkmate' ? 'mate' : 'draw') : null }];
      const a = RV.engineResult(await E.tim('fen ' + fen, MANH, 'depth 18'), nA), b = meta[1].term ? RV.terminalResult(meta[1]) : RV.engineResult(await E.tim('fen ' + f2, MANH, 'depth 18'), st.legal.length);
      const c = RV.classify([u], meta, [a, b], 0), ok = !muc || muc.includes(c.kind); if (!ok) hong++;
      console.log(ok ? 'ok  ' : 'HỎNG', ten, u, '→', c.kind, 'thiệt', c.loss.toFixed(2), `(${a.mate ? '#' + a.mate : a.cp} → ${b.term || (b.mate ? '#' + -b.mate : -b.cp)}, máy chọn ${a.best})`);
    }
    console.log(hong ? hong + ' MỤC HỎNG' : 'ĐẠT'); process.exitCode = hong ? 1 : 0;
  }
  E.tat();
})();
