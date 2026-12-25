// Kiểm bộ nghe giọng shared/js/nghe-giong.js bằng giọng giả lập (dây thanh + khoang miệng + rung nhẹ + tiếng ồn).
// Chạy: node tool/nghe-giong-test.js
'use strict';
const G = require('../shared/js/nghe-giong.js');
const SR = 48000; let loi = 0;
const dung = (ok, ten) => { console.log((ok ? 'ĐẠT  ' : 'HỎNG ') + ten); if (!ok) loi++; };
let hat = 7; const ngau = () => (hat = (hat * 16807) % 2147483647) / 2147483647 * 2 - 1;
// giọng: chuỗi hài qua hai formant; f(t) trả Hz (0 = im), to = biên độ
function giong(giay, f, to, F = [700, 1200]) {
  const n = Math.round(giay * SR), x = new Float32Array(n); let pha = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, hz = f(t); if (!hz) continue; pha += hz * (1 + 0.008 * Math.sin(2 * Math.PI * 5.5 * t)) / SR;
    let s = 0; for (let k = 1; k * hz < 4000; k++) { const h = k * hz; s += Math.sin(2 * Math.PI * k * pha) / k * (0.25 + Math.exp(-(((h - F[0]) / 250) ** 2)) + 0.6 * Math.exp(-(((h - F[1]) / 300) ** 2))); }
    x[i] = s * (typeof to === 'function' ? to(t) : to) * 0.5; }
  return x;
}
const on = (giay, to) => Float32Array.from({ length: Math.round(giay * SR) }, () => ngau() * to);
const tron = (...a) => a[0].map((v, i) => a.reduce((s, x) => s + (x[i] || 0), 0));
const chay = (L, x) => { const ra = []; for (let i = 2048; i <= x.length; i += 800) ra.push({ t: i / SR, ...L.xet(x.subarray(i - 2048, i), SR, i / SR * 1000) }); return ra; };
const nam = { nen: -60, muc: -22, gioi: 'nam', tram: 100, dinh: 220 }, nu = { nen: -60, muc: -22, gioi: 'nu', tram: 190, dinh: 420 };
const loc = h => { const L = G.taoLoc(); L.dat(h); return L; };
const lech = (ra, f) => { const c = ra.filter(k => k.co); return [c.length / ra.length, c.filter(k => Math.abs(G.nua(k.hz, f(k.t - 0.021))) > 1).length / (c.length || 1)]; };

for (const hz of [80, 110, 150, 220, 330, 500, 690]) { const r = chay(G.taoLoc(), giong(0.5, () => hz, 0.2)); const m = G.giua(r.map(k => k.hz)); dung(Math.abs(G.nua(m, hz)) < 0.3, `đo ${hz} Hz ra ${m.toFixed(1)} Hz`); }
for (const [ten, h] of [['nam', nam], ['nữ', nu]]) {
  const f = t => h.tram * Math.pow(h.dinh / h.tram, 0.5 - 0.5 * Math.cos(t * 2)), x = giong(4, f, 0.2);
  let [co, sai] = lech(chay(loc(h), tron(x, on(4, 0.0015))), f); dung(co > 0.95 && sai < 0.02, `giọng ${ten} trượt lên xuống, phòng yên: nhận ${(co * 100).toFixed(0)}%, sai nốt ${(sai * 100).toFixed(1)}%`);
  const L = loc({ ...h, nen: -36 }); [co, sai] = lech(chay(L, tron(x, on(4, 0.027))), f); dung(co > 0.85 && sai < 0.05, `giọng ${ten} trong tiếng quạt: nhận ${(co * 100).toFixed(0)}%, sai nốt ${(sai * 100).toFixed(1)}%`);
}
{ const noi = (g, bd) => t => t % 0.45 < 0.3 ? g * (1 + bd * Math.sin(t * 9)) : 0;
  for (const [g, kq] of [[105, 'nam'], [130, 'nam'], [195, 'nu'], [230, 'nu']]) { const d = G.doanGioi(chay(G.taoLoc(), giong(2, noi(g, 0.12), 0.2)).filter(k => k.co).map(k => k.hz)); dung(d.gioi === kq && d.chac, `nói quanh ${g} Hz: đoán ${d.gioi}`); }
  dung(!G.doanGioi([166, 168, 165]).chac, 'giọng sát ranh giới: báo chưa chắc'); }
{ const x = tron(giong(2, () => 105, 0.2), on(2, 0.0015)), co = chay(loc(nu), x).filter(k => k.co).length; dung(co === 0, `chỉ có giọng nam 105 Hz khi người chơi là nữ: nhận nhầm ${co} khung`); }
{ const x = tron(giong(2, () => 330, 0.2), on(2, 0.0015)), co = chay(loc(nam), x).filter(k => k.co).length; dung(co === 0, `chỉ có giọng nữ 330 Hz khi người chơi là nam: nhận nhầm ${co} khung`); }
{ const r = chay(loc(nam), tron(on(2, 0.0015), giong(2, () => 130, 0.004))); dung(!r.some(k => k.co), 'người nói ở xa, nhỏ: bỏ qua'); }
{ const f = () => 130, r = chay(loc(nam), tron(giong(3, f, 0.2), giong(3, t => t % 0.5 < 0.3 ? 240 : 0, 0.07), on(3, 0.0015))), [co, sai] = lech(r, f); dung(co > 0.8 && sai < 0.05, `giọng nữ nói chen nhỏ hơn: nhận ${(co * 100).toFixed(0)}%, sai nốt ${(sai * 100).toFixed(1)}%`); }
{ const f = t => t > 1 && t < 1.09 ? 215 : 110, r = chay(loc(nam), giong(2, f, 0.2)); dung(!r.some(k => k.co && k.hz > 180), 'tiếng chen ngắn 0,09 giây: chim không giật'); }
{ const x = tron(giong(3, t => t > 0.3 ? 150 : 0, t => t > 1.5 && t < 1.8 ? 0.75 : 0.13), on(3, 0.0015)), h = { ...nam, muc: G.doTo(giong(1, () => 150, 0.13)) }, r = chay(loc(h), x).filter(k => k.ho); dung(r.length === 1 && r[0].t > 1.5 && r[0].t < 1.65, `hô một tiếng giữa lúc ngân: bắt ${r.length} lần, trễ ${r[0] ? Math.round((r[0].t - 1.5) * 1000) : '-'} ms`);
  dung(!chay(loc(h), giong(3, () => 150, t => 0.05 + t * 0.1)).some(k => k.ho), 'ngân to dần: không tính là hô'); }
// giọng cao khi ngân thật: nhịp dây thanh mạnh yếu xen kẽ (dễ đo nhầm xuống một quãng tám), lẫn hơi, chập chờn
// 0,3 giây đầu ngân trong, sau đó mới khàn
const caoThat = (giay, f, xen0, hoi0, to = 0.2) => { let pha = 0; const n = Math.round(giay * SR), x = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; const u = t < 0.3 ? 0 : 1, xen = xen0 * u, hoi = hoi0 * u; pha += f(t) / SR; x[i] = to * ((1 + xen * Math.sin(Math.PI * pha * 1)) * Math.sin(2 * Math.PI * pha) + 0.3 * Math.sin(4 * Math.PI * pha) + hoi * ngau()) * (1 + 0.2 * Math.sin(t * 21)); } return x; };
for (const [ten, h] of [['nam', nam], ['nữ', nu]]) for (const [xen, hoi] of [[0.3, 0.2], [0.5, 0.3], [0.8, 0.5]]) {
  const r = chay(loc(h), caoThat(3, t => h.dinh * (0.95 + 0.04 * Math.sin(t * 5)), xen, hoi)).slice(10), tut = r.filter(k => k.cao < 0.7).length; dung(!tut, `giọng ${ten} cao, xen ${xen}, hơi ${hoi}: ${tut}/${r.length} khung tụt xuống, nhận ${(r.filter(k => k.co).length / r.length * 100).toFixed(0)}%`); }
for (const [ten, h] of [['nam', nam], ['nữ', nu]]) { const r = chay(loc(h), tron(giong(3, t => h.dinh * Math.min(1.5, 0.9 + t * 0.4), 0.2), on(3, 0.0015))).slice(5); dung(r.filter(k => k.co).length / r.length > 0.97 && r[r.length - 1].cao === 1, `giọng ${ten} ngân vượt quá nốt cao đã đo: vẫn nhận ${(r.filter(k => k.co).length / r.length * 100).toFixed(0)}%`); }
{ const r = chay(loc(nam), tron(giong(3, t => t < 1.5 ? 210 : 105, 0.2), on(3, 0.0015))), i = r.find(k => k.t > 1.5 && k.cao < 0.2); dung(i && i.t < 2, `cố ý hạ hẳn một quãng tám: chim theo sau ${i ? Math.round((i.t - 1.5) * 1000) : '-'} ms`); }
{ const x = giong(1, () => 150, 0.2), t0 = process.hrtime.bigint(), n = chay(loc(nam), x).length; console.log(`mỗi khung tính hết ${(Number(process.hrtime.bigint() - t0) / 1e6 / n).toFixed(2)} ms`); }
process.exit(loi ? 1 : 0);
