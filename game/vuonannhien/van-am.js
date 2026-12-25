// Vườn an nhiên - âm thanh thiên nhiên tổng hợp bằng Web Audio (không tải tệp):
// gió, lá xào xạc, mưa, suối nhỏ bên ao, chim hót ban ngày, dế và ếch ban đêm, tiếng các dụng cụ làm vườn.
export function taoAm() {
  let ctx = null, master = null, on = true, ready = false;
  const N = {};
  let birdT = 2, cricketT = 0, frogT = 4, dripT = 0;
  const st = { ngay: 1, dem: 0, mua: 0, gio: 0.3, ao: 0, ong: 0 };

  function noiseBuf(sec, kind) {
    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    let l = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'nau') { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; }
      else if (kind === 'hong') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18; }
      else d[i] = w;
    }
    return b;
  }
  function loop(buf, filt, freq, q, gain) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = filt; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = gain;
    s.connect(f); f.connect(g); g.connect(master); s.start(0, Math.random() * buf.duration);
    return { s, f, g };
  }
  function batDau() {
    if (ready) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.9 : 0;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    const nau = noiseBuf(6, 'nau'), hong = noiseBuf(5, 'hong'), trang = noiseBuf(3, 'trang');
    N.gio = loop(nau, 'lowpass', 500, 0.5, 0);
    N.la = loop(hong, 'highpass', 2500, 0.4, 0);
    N.mua = loop(hong, 'bandpass', 1800, 0.35, 0);
    N.muaTram = loop(nau, 'lowpass', 300, 0.5, 0);
    N.suoi = loop(hong, 'bandpass', 900, 1.3, 0);
    N.trang = trang; N.hong = hong;
    // ong vo ve
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 215;
    const of = ctx.createBiquadFilter(); of.type = 'bandpass'; of.frequency.value = 600; of.Q.value = 2;
    const og = ctx.createGain(); og.gain.value = 0;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 11; const lg = ctx.createGain(); lg.gain.value = 14; lfo.connect(lg); lg.connect(o.frequency);
    o.connect(of); of.connect(og); og.connect(master); o.start(); lfo.start();
    N.ong = og;
    // vòi tưới
    N.tuoi = loop(hong, 'bandpass', 1400, 0.8, 0);
    ready = true;
  }
  function env(g, t0, a, peak, d) { g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); }
  function pan(x) { const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (p) { p.pan.value = x; p.connect(master); return p; } return master; }
  function chim() {
    const t0 = ctx.currentTime, out = pan(Math.random() * 1.6 - 0.8), loai = Math.floor(Math.random() * 4), vol = 0.04 + Math.random() * 0.05;
    const note = (t, f0, f1, dur, v) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      o.connect(g); g.connect(out); env(g, t, 0.008, v, dur); o.start(t); o.stop(t + dur + 0.05);
    };
    const b = 2200 + Math.random() * 1800;
    if (loai === 0) for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) note(t0 + i * 0.13, b, b * 1.35, 0.07, vol);
    else if (loai === 1) { for (let i = 0; i < 12; i++) note(t0 + i * 0.045, b * 1.2, b * 0.9, 0.035, vol * 0.7); note(t0 + 0.6, b * 0.8, b * 1.6, 0.22, vol); }
    else if (loai === 2) { note(t0, b * 0.7, b * 1.1, 0.25, vol); note(t0 + 0.32, b * 1.1, b * 0.6, 0.3, vol * 0.8); }
    else { for (let i = 0; i < 5; i++) note(t0 + i * 0.09, b * (1 + (i % 2) * 0.25), b * (1.2 - (i % 2) * 0.3), 0.06, vol * 0.8); }
  }
  function de() {
    const t0 = ctx.currentTime, out = pan(Math.random() * 1.4 - 0.7), f = 4200 + Math.random() * 700;
    for (let i = 0; i < 3; i++) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f;
      o.connect(g); g.connect(out); const t = t0 + i * 0.06; env(g, t, 0.004, 0.018, 0.035); o.start(t); o.stop(t + 0.06);
    }
  }
  function ech() {
    const t0 = ctx.currentTime, out = pan(Math.random() * 1.2 - 0.6);
    for (let i = 0; i < 1 + Math.floor(Math.random() * 2); i++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'square'; f.type = 'lowpass'; f.frequency.value = 700;
      const t = t0 + i * 0.32; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.18);
      o.connect(f); f.connect(g); g.connect(out); env(g, t, 0.01, 0.06 * st.ao, 0.2); o.start(t); o.stop(t + 0.3);
    }
  }
  function ruNoise(t0, dur, f0, f1, v, type = 'bandpass', q = 1) {
    const s = ctx.createBufferSource(); s.buffer = N.trang;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ctx.createGain(); s.connect(f); f.connect(g); g.connect(master); env(g, t0, Math.min(0.03, dur * 0.3), v, dur); s.start(t0, Math.random()); s.stop(t0 + dur + 0.1);
  }
  function phat(k) {
    if (!ready || !on) return;
    const t0 = ctx.currentTime;
    if (k === 'thoi') ruNoise(t0, 0.9, 400, 1800, 0.25, 'bandpass', 0.7);
    else if (k === 'cat') { ruNoise(t0, 0.05, 5000, 3000, 0.25, 'highpass'); ruNoise(t0 + 0.09, 0.05, 4500, 2500, 0.2, 'highpass'); }
    else if (k === 'hai') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(500, t0); o.frequency.exponentialRampToValueAtTime(180, t0 + 0.08); o.connect(g); g.connect(master); env(g, t0, 0.005, 0.15, 0.1); o.start(t0); o.stop(t0 + 0.2); ruNoise(t0, 0.25, 3000, 1500, 0.06); }
    else if (k === 'gieo') { ruNoise(t0, 0.35, 300, 120, 0.3, 'lowpass'); ruNoise(t0 + 0.25, 0.3, 260, 100, 0.22, 'lowpass'); }
    else if (k === 'cham') ruNoise(t0, 0.45, 2600, 1200, 0.08, 'bandpass', 0.6);
    else if (k === 'cup') { ruNoise(t0, 0.25, 3500, 1800, 0.06); }
    else if (k === 'chup') { ruNoise(t0, 0.03, 4000, 3000, 0.3, 'highpass'); ruNoise(t0 + 0.07, 0.04, 2500, 2000, 0.25, 'highpass'); }
    else if (k === 'canh') { for (let i = 0; i < 7; i++) ruNoise(t0 + i * 0.055, 0.045, 1500 - i * 90, 700, 0.09 * (1 - i * 0.11), 'bandpass', 0.8); }
    else if (k === 'la') ruNoise(t0, 1.2, 3000, 1500, 0.12, 'highpass');
    else if (k === 'tom') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(900, t0); o.frequency.exponentialRampToValueAtTime(380, t0 + 0.12); o.connect(g); g.connect(master); env(g, t0, 0.004, 0.12, 0.15); o.start(t0); o.stop(t0 + 0.25); }
    else if (k === 'sach') { ruNoise(t0, 0.3, 1800, 900, 0.1, 'bandpass', 0.5); }
    else if (k === 'ding') { [880, 1320, 1760].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(master); env(g, t0 + i * 0.08, 0.01, 0.06, 0.9); o.start(t0 + i * 0.08); o.stop(t0 + 1.2); }); }
  }
  function capNhat(dt, s) {
    Object.assign(st, s);
    if (!ready) return;
    const t = ctx.currentTime, k = 0.25;
    const gw = 0.05 + st.gio * 0.22;
    N.gio.g.gain.setTargetAtTime(gw * (0.7 + 0.3 * Math.sin(t * 0.4)), t, k);
    N.gio.f.frequency.setTargetAtTime(300 + st.gio * 600, t, k);
    N.la.g.gain.setTargetAtTime(0.004 + st.gio * 0.035 * (0.6 + 0.4 * Math.sin(t * 1.3)), t, k);
    N.mua.g.gain.setTargetAtTime(st.mua * 0.3, t, 0.6); N.muaTram.g.gain.setTargetAtTime(st.mua * 0.25, t, 0.6);
    N.suoi.g.gain.setTargetAtTime(st.ao * 0.09 * (0.8 + 0.2 * Math.sin(t * 2.1)), t, k);
    N.ong.gain.setTargetAtTime(st.ong * 0.035, t, 0.15);
    birdT -= dt; cricketT -= dt; frogT -= dt; dripT -= dt;
    if (birdT < 0) { birdT = 1.2 + Math.random() * 4; if (st.ngay > 0.5 && st.mua < 0.4 && on) chim(); }
    if (cricketT < 0) { cricketT = 0.35 + Math.random() * 0.6; if (st.dem > 0.5 && st.mua < 0.5 && on) de(); }
    if (frogT < 0) { frogT = 2 + Math.random() * 5; if (st.dem > 0.4 && st.ao > 0.2 && on) ech(); }
    if (dripT < 0) { dripT = 0.05 + Math.random() * 0.2; if (st.mua > 0.1 && on && Math.random() < st.mua) ruNoise(t, 0.03, 3000 + Math.random() * 3000, 2000, 0.03 * st.mua, 'bandpass', 3); }
  }
  return {
    batDau, phat, capNhat,
    tuoi(v) { if (ready) N.tuoi.g.gain.setTargetAtTime(v && on ? 0.12 : 0, ctx.currentTime, 0.08); },
    bat(v) { on = v; if (ready) master.gain.setTargetAtTime(v ? 0.9 : 0, ctx.currentTime, 0.1); },
    get on() { return on; }
  };
}
