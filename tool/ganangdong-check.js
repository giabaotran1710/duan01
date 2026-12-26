/* Gà năng động: máy tự chơi để kiểm mọi mẫu màn có đường qua mà không dính đòn.
 *   node tool/ganangdong-check.js            kiểm từng mẫu, rồi chạy vài ván dài
 *   node tool/ganangdong-check.js mau        chỉ kiểm từng mẫu
 *   node tool/ganangdong-check.js van 5 900  5 ván, mỗi ván 900 giây trong tranh
 */
'use strict';
const path = require('path'); globalThis.window = globalThis;
const D = path.join(__dirname, '..', 'game', 'ganangdong');
for (const f of ['gnd-engine.js', 'gnd-man.js', 'gnd-trum.js', 'gnd-choi.js']) require(path.join(D, f));
const G = globalThis.GND, DT = 1 / 60, NHIP = 6, TAM = 15;

const mo = G.taoVan({ mau: ['cho'], hat: 1 }); mo.sao = true; // ván nháp để máy nghĩ trước
const SO = Object.keys(mo).filter(k => ['number', 'boolean', 'string'].includes(typeof mo[k])).concat(['tTruot', 'tRoi', 'nhayNay', 'mat', 'don', 'coLon']);
function chup(S) { const o = {}; for (const k of SO) o[k] = S[k]; const x = S.x; o.vat = []; for (const e of S.vat) if (!e.c && e.xm > x - 5 && e.xm < x + 34) o.vat.push(Object.assign({}, e)); o.doan = S.doan.filter(d => d.x1 > x - 4 && d.x0 < x + 34); o.be = S.be.filter(d => d.x1 > x - 4 && d.x0 < x + 34); o.trungRoi = S.trungRoi.filter(q => !q.c).map(q => Object.assign({}, q)); o.trum = S.trum ? Object.assign({}, S.trum) : null; return o; }
function nap(c) { for (const k of SO) mo[k] = c[k]; mo.vat = c.vat.map(e => Object.assign({}, e)); mo.doan = c.doan; mo.be = c.be; mo.trungRoi = c.trungRoi.map(q => Object.assign({}, q)); mo.trum = c.trum ? Object.assign({}, c.trum) : null; mo.trumCho = null; mo.hat = []; mo.sao = true; mo.moc = [{ x: -99, tranh: c.tranh, vong: c.vong }]; }
const lam = (S, a) => { if (a === 'j') S.bamNhay(); else if (a === 'r') S.thaNhay(); else if (a === 'd') S.bamXuong(); else if (a === 'u') S.thaXuong(); };
const dinh = (a, b) => b.het || (b.trui && !a.trui) || (a.non && !b.non) || (b.trui && a.trui && b.mien > a.mien + .5);

// tìm chuỗi phím tránh mọi đòn trong TAM nhịp tới
function nghi(S, cam) {
  let lop = [{ c: chup(S), p: [], d: 0 }]; const goc = lop[0].c;
  for (let i = 0; i < TAM; i++) {
    const moi = new Map();
    for (const n of lop) {
      const c = n.c, ds = ['n']; if (!c.giu) { if (c.dat || c.coyote > 0 || c.nho <= 0) { if (c.dat || !cam.trung || c.vy < 0) ds.push('j'); } } else ds.push('r'); if (!c.giuXuong) { if (c.lon <= 0) ds.push('d'); } else ds.push('u');
      for (const a of ds) {
        nap(c); if (cam.trung) mo.trung = 0; lam(mo, a); let loi = false; for (let s = 0; s < NHIP; s++) { mo.buoc(DT); if (dinh(goc, mo)) { loi = true; break; } } if (loi) continue;
        const d = n.d + (a === 'n' ? 0 : a === 'u' || a === 'r' ? .1 : 1) + (mo.dat ? 0 : .04) + (mo.y < -.05 ? .8 : 0) - Math.max(0, mo.combo - c.combo) * .9, k = `${Math.round(mo.y * 6)}|${Math.round(mo.vy)}|${mo.dat ? 1 : 0}${mo.giu ? 1 : 0}${mo.bo ? 1 : 0}${mo.giuXuong ? 1 : 0}|${mo.trung}|${mo.truot > 0 ? Math.round(mo.truot * 8) : 0}`, cu = moi.get(k);
        if (!cu || cu.d > d) moi.set(k, { c: chup(mo), p: n.p.concat(a), d });
      }
    }
    lop = [...moi.values()]; if (!lop.length) return null; lop.sort((a, b) => a.d - b.d); if (lop.length > 70) lop.length = 70;
  }
  return lop[0].p;
}
// chạy một ván theo kế hoạch của máy; trả về nơi dính đòn
function chay(S, giay, cam) {
  const loi = []; let kh = null, i = 0; const t1 = S.t + giay;
  while (S.t < t1 && !S.het) {
    if (!kh || i >= 4) { kh = nghi(S, cam); i = 0; if (!kh) { loi.push({ x: S.x, tranh: S.tranh, vong: S.vong, gan: S.vat.filter(e => !e.c && e.xm > S.x - 2 && e.xm < S.x + 14).map(e => e.k + '@' + (e.xm - S.x).toFixed(1) + (e.y ? '^' + e.y.toFixed(1) : '')).join(' ') }); kh = ['n', 'n', 'n', 'n']; } }
    if (cam.trung) S.trung = 0; lam(S, kh[i++]); for (let s = 0; s < NHIP; s++) { S.ev.length = 0; S.buoc(DT); if (cam.ghi) cam.ghi(S); }
  }
  return loi;
}
module.exports = { G, nghi, chay, chup, lam };

if (require.main === module) {
  const kieu = process.argv[2] || '', cp = require('child_process');
  if (!kieu) { // chia việc cho nhiều tiến trình
    let con = 0, hong = 0; const goi = a => { con++; const p = cp.spawn(process.execPath, [__filename].concat(a), { stdio: ['ignore', 'inherit', 'inherit'] }); p.on('exit', c => { if (c) hong = 1; if (!--con) process.exit(hong); }); };
    goi(['mau', '0/2']); goi(['mau', '1/2']); goi(['van', '1', '300', '0']); goi(['van', '1', '300', '1']);
  } else if (kieu === 'mau') {
    const [a, b] = (process.argv[3] || '0/1').split('/').map(Number), hong = [], can = [];
    Object.keys(G.MAU).forEach((ma, i) => {
      if (i % b !== a) return; const m = G.MAU[ma]; const thu = cam => { const S = G.taoVan({ mau: ['di', ma, 'di', 'cho', 'cho', 'cho', 'cho', 'cho'], hat: 3, tranh: m.tranh ? (+m.tranh[0] + 9) % 10 : 0 }); S.nang = -1e6; S.trumCho = null; const l = chay(S, (12 + m.dai * 2 + 10) / 8, cam); return l.length || S.trui || S.het ? (l[0] || { gan: 'dính' }) : null; };
      const q = thu({}); if (q) hong.push(ma + '  ' + q.gan); else if (thu({ trung: 1 })) can.push(ma);
    });
    console.log(`[mẫu ${a + 1}/${b}] không có đường qua:`, hong.length ? '\n  ' + hong.join('\n  ') : 'không có', '| cần đến trứng:', can.join(' ') || 'không có'); process.exit(hong.length ? 1 : 0);
  } else {
    const n = +process.argv[3] || 1, giay = +process.argv[4] || 300, dau = +process.argv[5] || 0; let hong = 0; for (let k = dau; k < dau + n; k++) { const t0 = Date.now(), S = G.taoVan({ hat: 100 + k * 37, tranh: k % G.SO, daHoc: k > 2 }), l = chay(S, giay, {}); console.log(`[ván ${k + 1}] ${S.x | 0} m, tới tranh ${S.tranh + 1} vòng ${S.vong + 1}, điểm ${S.diem | 0}, chỗ kẹt ${l.length}${S.het ? ' (thua vì ' + S.lyDo + ')' : ''}, ${JSON.stringify(S.dem)} [${((Date.now() - t0) / 1000).toFixed(1)} s]`); l.slice(0, 6).forEach(q => console.log('   kẹt tại', q.x | 0, 'tranh', q.tranh + 1, 'vòng', q.vong + 1, q.gan)); hong += l.length; }
    process.exit(hong ? 1 : 0);
  }
}
