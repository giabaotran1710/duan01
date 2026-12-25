/* Người giữ cửa: âm thanh tổng hợp. Mỗi nhịp của đêm ứng với một hợp âm và một nốt cho mỗi bản thân.
   Người đi xuôi hát bè dưới, người đi ngược hát bè trên; hai bè được đặt nốt thuận tai với nhau ở mọi nhịp, nên nghe riêng
   thì mỗi bên là một giai điệu (người đi ngược nghe bè của mình từ cuối về đầu), xem lại cả đêm thì chúng hoà vào nhau. */
(function () {
'use strict';
const NGC = window.NGC = window.NGC || {};
const O = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, f = n => 440 * Math.pow(2, (O[n[0]] + (+n[1] + 1) * 12 - 69) / 12);
const BE = [ // một bè cho mỗi lượt gương, 17 nhịp
  'D4 F4 A4 G4 F4 E4 D4 F4 A4 C5 D5 C5 A4 G4 F4 E4 D4', 'A4 A4 C5 B4 D5 C5 B4 A4 C5 E5 F5 E5 E5 D5 C5 C5 D5',
  'D3 D3 F3 G3 D3 C3 G3 D3 F3 A3 D3 A3 A3 G3 F3 C3 D3', 'F5 D5 F5 D5 A5 G5 G5 F5 A5 A5 A5 A5 C6 B5 A5 G5 F5', 'D5 F5 A5 G5 F5 E5 D5 F5 A5 C6 D6 C6 A5 G5 F5 E5 D5'].map(s => s.split(' ').map(f));
const NEN = 'D3A3 D3A3 F3C4 G3D4 D3A3 C3G3 G3D4 D3A3 F3C4 A2E3 D3A3 A2E3 A2E3 G2D3 F2C3 C3G3 D3A3'.split(' ').map(s => [f(s.slice(0, 2)), f(s.slice(2))]);
let A = null, ra, vang, nen = null, tat = false, lucMo = 0;
const cam = () => !A || tat || A.state !== 'running' && performance.now() - lucMo > 400; // vừa gọi mở thì cứ xếp, còn lại bỏ
const Am = NGC.Am = {
  get tat() { return tat; }, set tat(v) { tat = !!v; if (A) { ra.gain.setTargetAtTime(tat ? 0 : 1.7, A.currentTime, .05); } },
  mo() { // gọi trong một cú chạm
    lucMo = performance.now();
    if (A) { if (A.state !== 'running' && A.state !== 'closed') A.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { A = new C(); } catch (e) { A = null; return; }
    ra = A.createGain(); ra.gain.value = tat ? 0 : 1.7; const ep = A.createDynamicsCompressor(); ep.threshold.value = -14; ep.ratio.value = 5; ra.connect(ep).connect(A.destination);
    const n = Math.floor(A.sampleRate * 2.4), b = A.createBuffer(2, n, A.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { const u = i / n; l += ((Math.random() * 2 - 1) - l) * (.62 - u * .5); d[i] = l * Math.pow(1 - u, 2.6) * (i < 600 ? i / 600 : 1); } }
    vang = A.createConvolver(); vang.buffer = b; const g = A.createGain(); g.gain.value = .55; vang.connect(g).connect(ra);
  },
  nghi() { if (A && A.state === 'running') A.suspend(); }, day() { if (A && A.state === 'suspended') A.resume(); }
};
// một tiếng: các hoạ âm hp [[bội, độ to]], bao âm lên/xuống; nguoc: bao âm lộn ngược như băng tua lại
function tieng(hz, dai, to, hp, nguoc, tre, kieu) {
  if (cam()) return; const t = A.currentTime + (tre || 0), g = A.createGain(), d = A.createGain(), v = A.createGain(); d.gain.value = .75; v.gain.value = .6; g.connect(d).connect(ra); g.connect(v).connect(vang);
  g.gain.setValueAtTime(.0001, t); if (nguoc) { g.gain.exponentialRampToValueAtTime(to, t + dai * .82); g.gain.linearRampToValueAtTime(.0001, t + dai); } else { g.gain.exponentialRampToValueAtTime(to, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dai); }
  for (const [k, a] of hp) { const o = A.createOscillator(), q = A.createGain(); o.type = kieu || 'sine'; o.frequency.value = hz * k; q.gain.value = a; o.connect(q).connect(g); o.start(t); o.stop(t + dai + .03); }
}
function xao(dai, f1, f2, q, to, tre, nguoc) {
  if (cam()) return; const t = A.currentTime + (tre || 0), n = Math.ceil(A.sampleRate * dai), b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = A.createBufferSource(), l = A.createBiquadFilter(), g = A.createGain(), v = A.createGain(); s.buffer = b; l.type = 'bandpass'; l.Q.value = q; l.frequency.setValueAtTime(f1, t); l.frequency.exponentialRampToValueAtTime(f2, t + dai); g.gain.setValueAtTime(.0001, t);
  if (nguoc) { g.gain.exponentialRampToValueAtTime(to, t + dai * .85); g.gain.linearRampToValueAtTime(.0001, t + dai); } else { g.gain.exponentialRampToValueAtTime(to, t + Math.min(.03, dai * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + dai); } v.gain.value = .5; s.connect(l).connect(g); g.connect(ra); g.connect(v).connect(vang); s.start(t);
}
const CHUONG = [[1, 1], [2, .42], [3, .16], [4.2, .1]], PHONG = [[1, 1], [2, .5], [3, .12], [4, .08]], THUY = [[1, 1], [2.76, .3], [5.4, .12]];
// nốt của lượt gương thứ i ở nhịp t
Am.not = (i, t, d, to, tre) => { const h = BE[Math.min(i, 4)][Math.max(0, Math.min(16, t))]; if (d > 0) tieng(h, 1.15, (to || 1) * .15, i === 2 ? PHONG : CHUONG, false, tre); else tieng(h, .52, (to || 1) * .15, PHONG, true, tre); };
// hợp âm nền giữ mãi cho tới khi thời gian trôi tiếp
Am.nen = t => {
  if (cam()) return; const x = A.currentTime, h = NEN[Math.max(0, Math.min(16, t))]; if (nen) { if (nen.t === t) return; nen.g.gain.cancelScheduledValues(x); nen.g.gain.setTargetAtTime(0, x, .28); nen.o.forEach(o => o.stop(x + 1.6)); }
  const g = A.createGain(), l = A.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 620; g.gain.setValueAtTime(0, x); g.gain.setTargetAtTime(.034, x, .35); l.connect(g); g.connect(ra); g.connect(vang);
  nen = { t, g, o: [h[0], h[0] * 1.004, h[1], h[1] * .997].map(z => { const o = A.createOscillator(); o.type = 'triangle'; o.frequency.value = z; o.connect(l); o.start(x); return o; }) };
};
Am.tatNen = () => { if (nen && A) { const x = A.currentTime; nen.g.gain.cancelScheduledValues(x); nen.g.gain.setTargetAtTime(0, x, .3); nen.o.forEach(o => o.stop(x + 1.6)); nen = null; } };
Am.buoc = () => xao(.06, 1500, 700, 1, .5);
Am.ran = () => { for (let i = 0; i < 6; i++) { xao(.03 + Math.random() * .04, 5200 + Math.random() * 3000, 3000, 3, .34, i * .028 + Math.random() * .02); tieng(2300 + Math.random() * 2600, .16, .075, THUY, false, i * .03); } tieng(294, .2, .10, [[1, 1], [1.5, .4]], false, 0, 'triangle'); tieng(92, .3, .16, [[1, 1], [2, .3]]); };
Am.tra = (t) => { const h = BE[1][Math.max(0, Math.min(16, t || 0))]; [1, 1.5, 2, 3].forEach((k, i) => tieng(h * k, .9, .07, CHUONG, false, i * .06)); xao(.16, 1500, 3200, 1.4, .16); };
Am.guong = d => { xao(.62, d < 0 ? 380 : 2600, d < 0 ? 3000 : 420, .9, .22, 0, true); tieng(d < 0 ? 220 : 330, .7, .1, THUY, true); tieng(d < 0 ? 659 : 440, .9, .06, CHUONG, false, .58); };
Am.can = () => { tieng(208, .14, .26, [[1, 1], [1.7, .4]], false, 0, 'triangle'); xao(.06, 700, 300, 1, .5); };
Am.canh = () => { tieng(294, .26, .2, [[1, 1], [1.06, .8], [2, .3]]); };
Am.lui = () => tieng(660, .13, .13, THUY, true);
Am.cham = () => { tieng(1480, .1, .15, THUY); };
Am.no = () => { xao(.09, 1200, 2400, 1.6, .2); tieng(988, .14, .1, THUY); };
Am.ra = () => [0, 1, 2, 3, 4].forEach(i => tieng(f('D4 A4 D5 F5 A5'.split(' ')[i]), 1.5, .09, CHUONG, false, i * .085));
Am.vang = () => { for (let i = 0; i < 9; i++) tieng(f('D5 A5 F5 D6 A5 F6 D6 A6 D7'.split(' ')[i].replace('7', '7')), 1.3, .06, THUY, false, .1 + i * .075); };
Am.sang = () => { tieng(f('D5'), 1.4, .07, CHUONG); tieng(f('A5'), 1.6, .05, CHUONG, false, .09); };
})();
