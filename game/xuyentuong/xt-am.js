// Âm thanh tổng hợp tại chỗ: đàn tranh thưa, tiếng ngân khi xoay (càng lệch càng rung), giấy xé, gỗ vỡ, trống ba nhịp
(function () {
  'use strict';
  let ac, ra, nhac, nganA, nganB, nganG, on = localStorage.getItem('xt_tieng') !== '0', hen = 0, nhip = 0, tAt = 0;
  const NG = [0, 2, 5, 7, 9], ton = (b, i) => b * Math.pow(2, (NG[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
  let on1;
  function mo() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
      ra = ac.createGain(); ra.gain.value = on ? .9 : 0; const nen = ac.createDynamicsCompressor(); ra.connect(nen); nen.connect(ac.destination); nhac = ac.createGain(); nhac.gain.value = .5; nhac.connect(ra);
      const tre = ac.createDelay(1), hoi = ac.createGain(), loc = ac.createBiquadFilter(); tre.delayTime.value = .33; hoi.gain.value = .34; loc.type = 'lowpass'; loc.frequency.value = 1800; nhac.connect(tre); tre.connect(loc); loc.connect(hoi); hoi.connect(tre); hoi.connect(ra);
      on1 = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = on1.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      nganG = ac.createGain(); nganG.gain.value = 0; nganG.connect(ra); nganA = ac.createOscillator(); nganB = ac.createOscillator(); nganA.type = nganB.type = 'triangle'; nganA.frequency.value = 196; nganB.frequency.value = 294; nganA.connect(nganG); nganB.connect(nganG); nganA.start(); nganB.start();
    }
    if (ac.state === 'suspended') ac.resume(); return true;
  }
  function gay(f, t, v, dai, dich) { const o = ac.createOscillator(), p = ac.createOscillator(), g = ac.createGain(), h = ac.createGain(); o.type = 'triangle'; p.type = 'sine'; o.frequency.value = f; p.frequency.value = f * 3.01; h.gain.setValueAtTime(.35, t); h.gain.exponentialRampToValueAtTime(.001, t + dai * .3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + dai); o.connect(g); p.connect(h); h.connect(g); g.connect(dich || ra); o.start(t); p.start(t); o.stop(t + dai); p.stop(t + dai); }
  function xi(t, v, dai, loai, f0, f1) { const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = on1; s.loop = true; l.type = loai; l.frequency.setValueAtTime(f0, t); l.frequency.exponentialRampToValueAtTime(f1, t + dai); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + dai); s.connect(l); l.connect(g); g.connect(ra); s.start(t, Math.random() * .5); s.stop(t + dai); }
  function trong(t, f, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * 2.2, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .55); o.connect(g); g.connect(ra); o.start(t); o.stop(t + .6); }
  const K = f => (...a) => { if (on && mo()) try { f(ac.currentTime + .005, ...a); } catch (e) {} };
  const cau = [[0, 4, 7, 9], [2, 5, 7, 11], [-1, 4, 6, 9], [1, 5, 8, 10]];
  window.XTA = {
    bat: () => on,
    doi() { on = !on; localStorage.setItem('xt_tieng', on ? '1' : '0'); if (on) mo(); if (ra) ra.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .03); return on; },
    mo() { if (on) mo(); }, ngu(b) { if (ac) b ? ac.suspend() : on && ac.resume(); },
    cham: K(t => gay(660, t, .10, .18)),
    khop: K(t => { xi(t, .10, .04, 'bandpass', 2600, 1800); gay(784, t, .16, .5); gay(1176, t + .03, .10, .6); }),
    lao: K(t => xi(t, .12, .45, 'bandpass', 300, 1900)),
    xuyen: K((t, i, moi) => { xi(t, .30, .28, 'highpass', 1400, 5200); trong(t, 82, .5); const a = moi ? [0, 2, 4, 7] : [0, 3]; a.forEach((k, j) => gay(ton(294, i % 6 + k), t + .05 + j * .075, .22, 1.1)); }),
    va: K(t => { xi(t, .55, .5, 'lowpass', 1800, 140); trong(t, 58, .8); [0, .06, .13, .21].forEach(d => xi(t + d, .16, .05, 'bandpass', 900 + Math.random() * 1200, 500)); gay(147, t, .2, .7); gay(156, t, .2, .7); }),
    duc: K((t, i) => { xi(t, .35, .10, 'bandpass', 1500, 500); trong(t, 95 + i * 22, .55); gay(ton(220, i * 2), t + .02, .2, .9); }),
    ba: K((t, i) => { trong(t, 70 + i * 14, .75); xi(t, .26, .2, 'highpass', 1500, 5000); gay(ton(294, [0, 2, 4][i]), t, .28, 1.4); }),
    ruc: K(t => { [0, 2, 4, 5, 7, 9, 10].forEach((k, j) => gay(ton(294, k), t + j * .07, .2, 2.2)); gay(98, t, .4, 3); }),
    het: K(t => [7, 5, 4, 2, 0].forEach((k, j) => gay(ton(220, k), t + j * .16, .2, 1.3))),
    ngan(bat, lech) { if (!nganG || !on) return; const t = ac.currentTime; nganG.gain.setTargetAtTime(bat ? .030 : 0, t, bat ? .05 : .18); nganB.frequency.setTargetAtTime(294 * (1 + Math.min(1, lech / 60) * .055), t, .05); },
    nhac(dt, nhanh) { if (!on || !ac || ac.state !== 'running') return; hen -= dt; if (hen > 0) return; const b = nhanh ? .30 : .42; hen = b; const c = cau[(nhip >> 4) % 4], t = ac.currentTime + .03; if (nhip % 8 === 0) gay(ton(98, c[0]), t, .30, 2.4, nhac); if (nhip % 2 === 0 ? Math.random() < .62 : Math.random() < .22) gay(ton(294, c[Math.random() * 4 | 0] - (Math.random() < .3 ? 5 : 0)), t, .085 + Math.random() * .05, 1.5, nhac); if (nhanh && nhip % 4 === 0) trong(t, 62, .16); nhip++; },
  };
})();
