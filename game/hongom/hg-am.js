/* Hồn Gốm - âm thanh dựng tại chỗ: đàn tranh, sáo, trống, bát sứ. Lặn xuống thì tiếng ù đi, bay lên thì sáo mở ra. */
(function () {
'use strict';
const HG = window.HG, A = HG.AM = { bat: true }; let C = null, hong = false, ra, nhac, loc, fx, vang, B = {}, sao, tr, bas, dan, ben, hen = 0, buoc = 0, dien = false, dieu = 'lam', nhanh = 0, cao = 0, nuoc = false, daK = 0, hoa = 0, trum = 0, lang = 1;
const SR = 32000, F = n => 440 * Math.pow(2, (n - 69) / 12);
/* mỗi đời gốm một điệu năm cung */
const DIEU = { lam: { g: 62, c: [0, 2, 5, 7, 9], b: 88 }, nau: { g: 60, c: [0, 3, 5, 7, 10], b: 92 }, ngoc: { g: 65, c: [0, 2, 5, 7, 9], b: 84 }, tam: { g: 62, c: [0, 2, 4, 7, 9], b: 100 }, den: { g: 57, c: [0, 3, 5, 7, 10], b: 96 }, xuong: { g: 62, c: [0, 2, 5, 7, 9], b: 66 } };
const not = (d, k) => { const q = Math.floor(k / 5); return d.g + d.c[((k % 5) + 5) % 5] + q * 12; };
const mau = (s, f) => { const n = Math.floor(s * SR), b = C.createBuffer(1, n, SR); f(b.getChannelData(0), n); return b; };
function dung() {
  // dây đàn: tiếng gảy kiểu Karplus-Strong
  B.day = [50, 62, 74, 86].map(m => { const f = F(m); return { m, b: mau(1.9, (d, n) => { const p = SR / f, N = Math.floor(p), L = new Float32Array(N + 1); for (let i = 0; i <= N; i++) L[i] = (Math.random() * 2 - 1) * .8; let k = 0, tr = 0; for (let i = 0; i < n; i++) { const a = L[k], c = L[(k + 1) % (N + 1)]; const v = (a * .52 + c * .48) * .9965; L[k] = v; k = (k + 1) % (N + 1); tr += (v - tr) * .62; d[i] = tr * Math.min(1, i / 40) * (1 - i / n); } }), f: SR / (Math.floor(SR / f) + 1) }; });
  B.bat = mau(1.7, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR; d[i] = (Math.sin(6.2832 * 880 * t) * Math.exp(-t * 3.4) + .42 * Math.sin(6.2832 * 880 * 2.71 * t) * Math.exp(-t * 7) + .22 * Math.sin(6.2832 * 880 * 5.1 * t) * Math.exp(-t * 15) + .10 * (Math.random() * 2 - 1) * Math.exp(-t * 260)) * .5; } });
  B.on = mau(2, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
  B.trong = mau(.7, (d, n) => { let p = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += (62 + 95 * Math.exp(-t * 26)) / SR; d[i] = Math.sin(6.2832 * p) * Math.exp(-t * 6.5) * .9 + (Math.random() * 2 - 1) * Math.exp(-t * 90) * .22; } });
  B.phach = mau(.12, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR; d[i] = (Math.sin(6.2832 * 1450 * t) + .6 * Math.sin(6.2832 * 2320 * t)) * Math.exp(-t * 62) * .4; } });
  B.vo = mau(.9, (d, n) => { const P = Array.from({ length: 14 }, () => [Math.random() * .22, 1500 + Math.random() * 5200, 14 + Math.random() * 22]); for (let i = 0; i < n; i++) { const t = i / SR; let v = (Math.random() * 2 - 1) * Math.exp(-t * 48) * .9; for (const [a, f, k] of P) if (t > a) v += Math.sin(6.2832 * f * (t - a)) * Math.exp(-(t - a) * k) * .16; d[i] = v * .6; } });
}
A.mo = () => { if (hong) return; if (!C) { try { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; C = new K({ latencyHint: 'interactive' });
    ra = C.createGain(); ra.gain.value = A.bat ? .9 : 0; const nen = C.createDynamicsCompressor(); nen.threshold.value = -14; nen.ratio.value = 5; ra.connect(nen); nen.connect(C.destination); loc = C.createBiquadFilter(); loc.type = 'lowpass'; loc.frequency.value = 14000; loc.Q.value = .6; nhac = C.createGain(); nhac.gain.value = .62; nhac.connect(loc); loc.connect(ra); fx = C.createGain(); fx.gain.value = .85; fx.connect(ra); dung();
    vang = C.createConvolver(); vang.buffer = (() => { const n = C.sampleRate * 1.7 | 0, b = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .38; d[i] = l * Math.pow(1 - i / n, 3.2) * .55; } } return b; })(); const gv = C.createGain(); gv.gain.value = .5; vang.connect(gv); gv.connect(ra);
    const kenh = (v, vg) => { const g = C.createGain(); g.gain.value = v; g.connect(nhac); if (vg) { const s = C.createGain(); s.gain.value = vg; g.connect(s); s.connect(vang); } return g; }; dan = kenh(.75, .35); sao = kenh(0, .5); tr = kenh(0, .12); bas = kenh(.55, 0); ben = kenh(.0, .5); } catch (e) { hong = true; C = null; return; } }
  if (C.state === 'suspended') C.resume(); };
A.tieng = b => { A.bat = b; if (C) ra.gain.setTargetAtTime(b ? .9 : 0, C.currentTime, .03); };
A.nghi = b => { if (!C) return; if (b) C.suspend(); else if (A.bat) C.resume(); };
const choi = (b, t, v, rate, dich, f2) => { const s = C.createBufferSource(); s.buffer = b; s.playbackRate.value = rate || 1; const g = C.createGain(); g.gain.value = v; s.connect(g); if (f2) { const q = C.createBiquadFilter(); q.type = f2[0]; q.frequency.setValueAtTime(f2[1], t); if (f2[2]) q.frequency.exponentialRampToValueAtTime(f2[2], t + f2[3]); q.Q.value = f2[4] || .8; g.connect(q); q.connect(dich || fx); } else g.connect(dich || fx); s.start(t); return { s, g }; };
const gay = (m, t, v, dich) => { let b = B.day[0]; for (const q of B.day) if (Math.abs(q.m - m) < Math.abs(b.m - m)) b = q; choi(b.b, t, v, F(m) / b.f, dich || dan); };
const batSu = (m, t, v, dich) => { const c = choi(B.bat, t, v, F(m) / 880, dich); const s = C.createGain(); s.gain.value = .35; c.g.connect(s); s.connect(vang); };
const thoi = (m, t, d, v, tu) => { const o = C.createOscillator(), g = C.createGain(), f = F(m), l = C.createOscillator(), lg = C.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(tu ? F(tu) : f * .985, t); o.frequency.linearRampToValueAtTime(f, t + (tu ? .09 : .05)); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .009, t + d * .7); l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v * .85, t + Math.max(.06, d - .08)); g.gain.linearRampToValueAtTime(0, t + d + .07); o.connect(g); g.connect(sao); o.start(t); l.start(t); o.stop(t + d + .1); l.stop(t + d + .1); const n = C.createBufferSource(), ng = C.createGain(), nf = C.createBiquadFilter(); n.buffer = B.on; nf.type = 'bandpass'; nf.frequency.value = f * 2; nf.Q.value = 3; ng.gain.setValueAtTime(v * .30, t); ng.gain.exponentialRampToValueAtTime(.001, t + Math.min(d, .25)); n.connect(nf); nf.connect(ng); ng.connect(sao); n.start(t, Math.random()); n.stop(t + .3); };
/* giai điệu: câu tám ô nhịp, mỗi điệu một câu riêng, tự viết theo lối năm cung */
const CAU = {
  lam: [[7, 4], [8, 2], [9, 2], [10, 6], [9, 2], [8, 4], [7, 2], [5, 2], [6, 8], [5, 4], [6, 2], [7, 2], [9, 4], [8, 4], [7, 3], [6, 1], [5, 4], [5, 8], [7, 4], [9, 2], [10, 2], [12, 6], [11, 2], [10, 4], [9, 2], [8, 2], [9, 8], [10, 2], [9, 2], [8, 2], [7, 2], [6, 4], [7, 4], [5, 12], [-1, 4]],
  nau: [[5, 6], [6, 2], [7, 4], [8, 4], [7, 6], [5, 2], [4, 8], [5, 3], [6, 1], [7, 4], [9, 4], [8, 4], [7, 12], [-1, 4], [10, 6], [9, 2], [8, 4], [7, 4], [8, 3], [7, 1], [6, 4], [5, 8], [4, 4], [5, 2], [6, 2], [7, 4], [6, 4], [5, 12], [-1, 4]],
  ngoc: [[9, 8], [8, 4], [7, 4], [8, 6], [7, 2], [5, 8], [6, 4], [7, 4], [9, 4], [10, 4], [9, 12], [-1, 4], [12, 6], [11, 2], [10, 4], [9, 4], [10, 4], [8, 4], [7, 8], [6, 4], [8, 4], [7, 4], [6, 4], [5, 12], [-1, 4]],
  tam: [[7, 2], [7, 2], [9, 2], [10, 2], [9, 4], [7, 4], [8, 2], [9, 2], [8, 2], [7, 2], [5, 8], [6, 2], [7, 2], [8, 2], [9, 2], [10, 4], [12, 4], [10, 3], [9, 1], [8, 4], [7, 8], [10, 2], [10, 2], [12, 2], [10, 2], [9, 4], [8, 4], [9, 2], [8, 2], [7, 2], [6, 2], [7, 8], [5, 2], [6, 2], [7, 2], [9, 2], [8, 4], [6, 4], [5, 8], [-1, 8]],
  den: [[10, 4], [9, 2], [8, 2], [7, 8], [8, 3], [7, 1], [6, 4], [5, 8], [7, 4], [8, 4], [10, 4], [11, 4], [10, 12], [-1, 4], [12, 4], [11, 2], [10, 2], [8, 8], [9, 2], [8, 2], [7, 4], [5, 8], [6, 4], [5, 2], [4, 2], [5, 4], [7, 4], [5, 12], [-1, 4]],
}; CAU.xuong = CAU.lam;
const TRAI = {}; for (const k in CAU) { const T = new Array(128).fill(null); let i = 0; for (const [n, d] of CAU[k]) { if (i < 128 && n >= 0) T[i] = [n, d]; i += d; } TRAI[k] = T; }
const BAS = { lam: [0, 3, 2, 0, 0, 4, 3, 0], nau: [0, 2, 3, 0, 0, 3, 2, 0], ngoc: [0, 4, 3, 0, 2, 3, 0, 0], tam: [0, 3, 0, 3, 0, 4, 3, 0], den: [0, 2, 0, 3, 4, 3, 2, 0] }; BAS.xuong = BAS.lam;
A.nhacNen = d => { if (dieu !== d) { dieu = d; buoc = 0; } dien = true; if (C) hen = Math.max(hen, C.currentTime + .08); };
A.dungNhac = () => { dien = false; };
A.trangThai = (y, n, da, h, tb, l) => { cao = y; nuoc = n; daK = da; hoa = h; trum = tb; lang = l === undefined ? 1 : l; };
A.buoc = () => { if (!C || C.state !== 'running') return; const t = C.currentTime, x = dieu === 'xuong'; loc.frequency.setTargetAtTime(x ? 5200 : nuoc ? Math.max(420, 1500 + cao * 90) : 15000, t, .07); sao.gain.setTargetAtTime(x ? .16 : nuoc ? 0 : Math.min(.34, .06 + cao * .022) + (hoa ? .08 : 0), t, .18); tr.gain.setTargetAtTime(x ? 0 : trum ? .85 : hoa ? .8 : Math.min(.7, .16 + daK * .10), t, .3); nhac.gain.setTargetAtTime(.62 * lang, t, .12);
  if (!dien) return; const D = DIEU[dieu]; while (hen < t + .13) { if (hen < t - .3) hen = t + .05; const bpm = D.b * (hoa ? 1.12 : trum ? 1.1 : 1), s = 60 / bpm / 4, i = buoc % 128, o = i % 16, T = TRAI[dieu]; const q = hen + (o % 2 ? s * .10 : 0);
      if (T[i]) { const [n, d] = T[i], truoc = T[(i + 127) % 128]; thoi(not(D, n) + (x ? 0 : 0), q, d * s * .92, .5, d >= 6 ? not(D, n - 1) : 0); if (d >= 2) gay(not(D, n), q, x ? .34 : .42); }
      const goc = BAS[dieu][Math.floor(i / 16)]; if (o === 0 || (o === 8 && !x) || (o === 11 && (hoa || trum))) { gay(not(D, goc - 5) - 12, q, .62, bas); if (o === 0) gay(not(D, goc - 5), q, .3, bas); }
      if (!x || o % 4 === 2) { const M = [0, , 2, 4, , 2, 5, , 4, , 2, 7, , 5, 4, ,][o]; if (M !== undefined) gay(not(D, goc + M), q, (o % 4 ? .15 : .22)); }
      if (o === 0 || o === 10) choi(B.trong, q, o ? .55 : .85, 1, tr); if (o === 6 && (trum || hoa || daK > 3)) choi(B.trong, q, .5, 1.25, tr); if (o === 4 || o === 12) choi(B.phach, q, .5, 1, tr); if ((o % 2 === 0 && daK > 2) || trum || hoa) choi(B.phach, q, .16, 1.5, tr); if (trum && (o === 3 || o === 14)) choi(B.trong, q, .4, 1.6, tr);
      buoc++; hen += s; } };
/* ---------- tiếng động ---------- */
const co = f => (...a) => { if (!C || !A.bat || C.state !== 'running') return; try { f(C.currentTime + .004, ...a); } catch (e) { /* bỏ qua tiếng lỗi */ } };
const xi = (t, d, v, f) => { const c = choi(B.on, t, v, 1, fx, f); c.g.gain.setValueAtTime(v, t); c.g.gain.exponentialRampToValueAtTime(.0008, t + d); c.s.stop(t + d + .05); return c; };
const kr = (t, f0, f1, d, v, k) => { const o = C.createOscillator(), g = C.createGain(); o.type = k || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(fx); o.start(t); o.stop(t + d + .03); };
let cau = 0; A.ngoc = co((t, n) => { const D = DIEU[dieu], L = CAU[dieu].filter(q => q[0] >= 0); if (n === 1) cau = Math.floor(Math.random() * 3) * 7; const k = L[(cau + n) % L.length][0]; batSu(not(D, k) + 12, t, .26); });
A.den = co(t => { batSu(not(DIEU[dieu], 10 + Math.floor(Math.random() * 5)) + 12, t, .2); });
A.tron = co(t => { const D = DIEU[dieu]; [5, 7, 9, 10].forEach((k, i) => batSu(not(D, k) + 12, t + i * .055, .24)); });
A.vot = co((t, v) => { xi(t, .42, Math.min(.5, v * .018), ['bandpass', 900, 3800, .3, .9]); });
A.ngot = co((t, n, tuyet) => { kr(t, 320, 92, .22, .34); xi(t, .30, .20, ['lowpass', 1500, 320, .25]); if (tuyet) { const D = DIEU[dieu]; batSu(not(D, 5 + Math.min(8, n)) + 12, t, .22); batSu(not(D, 7 + Math.min(8, n)) + 12, t + .05, .16); } });
A.vao = co(t => { kr(t, 260, 100, .18, .22); xi(t, .3, .22, ['lowpass', 1800, 400, .25]); });
A.bet = co(t => { xi(t, .5, .62, ['lowpass', 4200, 420, .4]); kr(t, 150, 60, .2, .4); });
A.nut = co(t => { choi(B.vo, t, .95); kr(t, 190, 48, .35, .5); });
A.vaVang = co(t => { [9, 11, 12, 14, 16].forEach((k, i) => batSu(not(DIEU[dieu], k) + 12, t + i * .07, .22)); xi(t, .8, .07, ['highpass', 5000, 9000, .7]); });
A.pha = co((t, k) => { if (k === 'giac') { xi(t, .4, .6, ['lowpass', 2600, 300, .3]); [0, .05, .11].forEach((d, i) => choi(B.phach, t + d, .9, .45 + i * .14)); choi(B.trong, t, .6, 1.2); } else { choi(B.vo, t, .34, .7); choi(B.trong, t, .5, 1.5); } });
A.hoa = co(t => { xi(t, 1.2, .5, ['bandpass', 200, 3200, .8, .7]); choi(B.trong, t, 1, .7); [5, 7, 9, 10, 12, 14].forEach((k, i) => gay(not(DIEU[dieu], k), t + i * .045, .5, fx)); });
A.hetHoa = co(t => { xi(t, .7, .2, ['lowpass', 2400, 200, .6]); });
A.trang = co(t => { [5, 7, 10, 12, 15].forEach((k, i) => batSu(not(DIEU[dieu], k), t + i * .10, .34)); choi(B.trong, t, .5, .55); });
A.hac = co(t => { kr(t, 980, 1480, .13, .10, 'triangle'); kr(t + .10, 1500, 1100, .16, .08, 'triangle'); xi(t, .25, .16, ['bandpass', 700, 1900, .2]); });
A.nay = co(t => { kr(t, 210, 620, .22, .30); });
A.sat = co(t => { xi(t, .16, .16, ['bandpass', 2600, 5200, .14, 1.4]); });
A.cua = co(t => { xi(t, 2.4, .55, ['lowpass', 160, 1500, 1.1]); choi(B.trong, t, .9, .6); choi(B.trong, t + .5, .8, .6); });
A.set = co(t => { xi(t, .16, .8, ['highpass', 1800]); xi(t + .04, 1.5, .7, ['lowpass', 900, 70, 1.2]); });
A.cot = co(t => { xi(t, .8, .5, ['bandpass', 420, 1800, .5]); kr(t, 90, 190, .4, .3); });
A.gam = co(t => { kr(t, 130, 46, 1.2, .5, 'sawtooth'); kr(t, 92, 38, 1.3, .4, 'square'); xi(t, 1.1, .3, ['lowpass', 700, 120, 1]); });
A.phun = co(t => { kr(t, 420, 130, .2, .25); });
A.trungTrum = co(t => { choi(B.trong, t, 1, .8); choi(B.vo, t, .5, .55); kr(t, 260, 70, .5, .35, 'sawtooth'); });
A.haTrum = co(t => { for (let i = 0; i < 5; i++) choi(B.trong, t + i * .16, .9, .7 + i * .1); [5, 7, 9, 10, 12, 14, 15].forEach((k, i) => batSu(not(DIEU[dieu], k), t + .3 + i * .09, .3)); });
A.bam = co(t => { choi(B.phach, t, .35, .9); batSu(86, t, .10); });
A.loNung = co(t => { const c = choi(B.on, t, 0, .6, fx, ['lowpass', 220, 520, 1.5]); c.s.loop = true; c.g.gain.setValueAtTime(0, t); c.g.gain.linearRampToValueAtTime(.55, t + .7); c.g.gain.linearRampToValueAtTime(0, t + 3.2); c.s.stop(t + 3.3); });
A.raLo = co(t => { batSu(74, t, .5); batSu(81, t + .02, .3); batSu(86, t + .35, .24); });
})();
