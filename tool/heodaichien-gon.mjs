/* Heo đại chiến: bớt tam giác cho mô hình sau khi tạc, chỉ bỏ đỉnh chứ không dời đỉnh nên màu, nước sơn và pháp tuyến giữ nguyên.
   npm i meshoptimizer ở một thư mục tạm, rồi: node tool/heodaichien-gon.mjs <thư mục tạm> <hd-mau.js vào> <hd-mau.js ra>
   Quái và boss riêng của một nơi: vào là tệp .json do hd_tac.py xuất, ra là game/heodaichien/phong/<nơi>-quai.js */
import fs from 'fs'; import vm from 'vm'; import { pathToFileURL } from 'url';
const [, , tam, vao, ra] = process.argv, { MeshoptSimplifier: M } = await import(pathToFileURL(tam + '/node_modules/meshoptimizer/index.js')); await M.ready;
const c = { HD: {} }; c.window = c; vm.createContext(c); const rieng = vao.endsWith('.json'); if (!rieng) vm.runInContext(fs.readFileSync(vao, 'utf8'), c); const MAU = rieng ? JSON.parse(fs.readFileSync(vao, 'utf8')) : JSON.parse(JSON.stringify(c.HD.MAU));
const DICH = { sat: 9000, ketsat: 9000, phao: 9000, go: 8500, c_trum: 7600, dautau: 6000, toatau: 4000, c_lon: 6000, hutbui: 7600, latdat: 7600, c_trong: 4000, c_trom: 3000, c_na: 3000, c_bom: 3000, c_khien: 2900, c_linh: 2500, c_bay: 2900, napqua: 2800, khien: 2200, bualon: 5000, cuaket: 4000, bongbay: 900, khoa: 1200, hopqua: 1200, loxo: 900, rang: 600,
  c_co: 3600, c_canhcut: 3000, c_nhen: 3800, c_bepkem: 3800, c_ma: 3400, c_len: 3000, c_tho: 3600, nguoituyet: 7000, hop_he: 3400, nap_he: 1400, dau_he: 6000, gang: 1600, gungquy: 5200, vuaco: 7000, quat_de: 2600, quat_canh: 1500, quat_mat: 1500, xetang: 6000, xetang_thap: 2800, bay_de: 2600, bay_kep: 700, nen: 1800, xe_co: 3800, chanmeo: 4200, ep: 2600 };
const doc = (s, L) => { const b = Buffer.from(s, 'base64'); return new L(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, ghi = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'); let t0 = 0, t1 = 0;
for (const [ten, d] of Object.entries(MAU)) {
  const p = doc(d.p, Int16Array), i = new Uint32Array(doc(d.i, Uint16Array)), n = p.length / 3, P = new Float32Array(p.length), N = new Float32Array(p.length), n8 = doc(d.n, Int8Array), col = doc(d.c, Uint8Array); for (let k = 0; k < p.length; k++) { P[k] = p[k] / d.q; N[k] = n8[k] / 127; }
  const son = d.s ? doc(d.s, Int8Array) : null, A = new Float32Array(n * (son ? 9 : 6)), m = son ? 9 : 6; for (let k = 0; k < n; k++) { for (let j = 0; j < 3; j++) { A[k * m + j] = N[k * 3 + j]; A[k * m + 3 + j] = col[k * 5 + j] / 255; if (son) A[k * m + 6 + j] = son[k * 3 + j] / 127; } }
  const T = i.length / 3, dich = ten.startsWith('n_') ? 1250 : DICH[ten] || T; t0 += T; if (dich >= T) { t1 += T; continue; }
  const [j, sai] = M.simplifyWithAttributes(i, P, 3, A, m, son ? [.25, .25, .25, .6, .6, .6, .5, .5, .5] : [.25, .25, .25, .6, .6, .6], null, dich * 3, .05, ['LockBorder']);
  const map = new Int32Array(n).fill(-1); let v = 0; const jj = new Uint16Array(j.length), thu = []; for (let k = 0; k < j.length; k++) { if (map[j[k]] < 0) { map[j[k]] = v++; thu.push(j[k]); } jj[k] = map[j[k]]; }
  const lay = (a, w) => { const b = new a.constructor(v * w); thu.forEach((o, k) => { for (let q = 0; q < w; q++) b[k * w + q] = a[o * w + q]; }); return ghi(b); }; d.p = lay(p, 3); d.n = lay(n8, 3); d.c = lay(col, 5); if (son) d.s = lay(son, 3); d.i = ghi(jj); t1 += jj.length / 3; console.log(ten.padEnd(12), T, '→', jj.length / 3, 'sai số', sai.toFixed(4));
}
fs.writeFileSync(ra, rieng ? 'Object.assign(HD.MAU,' + JSON.stringify(MAU) + ');' : 'window.HD=window.HD||{};HD.MAU=' + JSON.stringify(MAU) + ';'); console.log('tổng', t0, '→', t1, '|', fs.statSync(ra).size >> 10, 'KB');
