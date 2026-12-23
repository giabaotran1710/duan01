/* Trượt tuyết: bớt tam giác cho mô hình sau khi tạc (tt_tac.py), chỉ bỏ đỉnh nên màu và pháp tuyến giữ nguyên.
   npm i meshoptimizer ở một thư mục tạm, rồi: node tool/truottuyet-gon.mjs <thư mục tạm> <ra.js> <vào1.json> [vào2.json...] */
import fs from 'fs'; import { pathToFileURL } from 'url';
const [, , tam, ra, ...vao] = process.argv, { MeshoptSimplifier: M } = await import(pathToFileURL(tam + '/node_modules/meshoptimizer/index.js')); await M.ready;
const MAU = {}; for (const v of vao) Object.assign(MAU, JSON.parse(fs.readFileSync(v, 'utf8')));
const DICH = { than: 2200, tay: 850, chan: 1000, van: 800, dau: 4600, duoi: 700, gay: 300, thong1: 1900, thong2: 1100, da1: 900, da2: 700, bang: 900, nha: 5200, nguoituyet: 2600, den: 900, co: 260, de: 2600, sao: 500, mat: 19000, bantay: 6000, ngon: 1700, khonglo: 26000, cavoi: 4200 };
const doc = (s, L) => { const b = Buffer.from(s, 'base64'); return new L(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, ghi = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'); let t0 = 0, t1 = 0;
/* bản nhẹ cho vật ở xa */
for (const [t, n] of Object.entries({ thong1: 420, thong2: 300, bang: 240, nha: 1300 })) { MAU[t + '_x'] = { ...MAU[t] }; DICH[t + '_x'] = n; }
for (const [ten, d] of Object.entries(MAU)) {
  const p = doc(d.p, Int16Array), i = new Uint32Array(doc(d.i, Uint16Array)), n = p.length / 3, P = new Float32Array(p.length), N = new Float32Array(p.length), n8 = doc(d.n, Int8Array), col = doc(d.c, Uint8Array); for (let k = 0; k < p.length; k++) { P[k] = p[k] / d.q; N[k] = n8[k] / 127; }
  const son = d.s ? doc(d.s, Int8Array) : null, A = new Float32Array(n * (son ? 9 : 6)), m = son ? 9 : 6; for (let k = 0; k < n; k++) { for (let j = 0; j < 3; j++) { A[k * m + j] = N[k * 3 + j]; A[k * m + 3 + j] = col[k * 5 + j] / 255; if (son) A[k * m + 6 + j] = son[k * 3 + j] / 127; } }
  const T = i.length / 3, dich = DICH[ten] || DICH[ten.split('_')[0]] || T; t0 += T; if (dich >= T) { t1 += T; continue; }
  const [j, sai] = M.simplifyWithAttributes(i, P, 3, A, m, son ? [.25, .25, .25, .6, .6, .6, .5, .5, .5] : [.25, .25, .25, .6, .6, .6], null, dich * 3, ten.endsWith('_x') ? .4 : .05, ['LockBorder']);
  const map = new Int32Array(n).fill(-1); let v = 0; const jj = new Uint16Array(j.length), thu = []; for (let k = 0; k < j.length; k++) { if (map[j[k]] < 0) { map[j[k]] = v++; thu.push(j[k]); } jj[k] = map[j[k]]; }
  const lay = (a, w) => { const b = new a.constructor(v * w); thu.forEach((o, k) => { for (let q = 0; q < w; q++) b[k * w + q] = a[o * w + q]; }); return ghi(b); }; d.p = lay(p, 3); d.n = lay(n8, 3); d.c = lay(col, 5); if (son) d.s = lay(son, 3); d.i = ghi(jj); t1 += jj.length / 3; console.log(ten.padEnd(12), T, '→', jj.length / 3, 'sai số', sai.toFixed(4));
}
fs.writeFileSync(ra, 'window.TT=window.TT||{};TT.MAU=' + JSON.stringify(MAU) + ';'); console.log('tổng', t0, '→', t1, '|', fs.statSync(ra).size >> 10, 'KB');
