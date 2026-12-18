/* Dũng sĩ diệt yêu: tiếng động và nhạc nền tự tổng hợp bằng Web Audio (không cần tải file).
   Nhạc theo thang năm cung, tiếng đàn gảy kiểu đàn tranh, trống khi vào trận. A.mode('explore'|'battle'|'boss'|'menu'|'off'). */
(function () {
  'use strict';
  var ctx = null, master, sfxBus, musBus, verb, noiseBuf;
  var on = { sfx: true, mus: true };
  var mode = 'menu', nextT = 0, step = 0, timer = null, chord = 0, root = 50;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ctx = new C();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = on.sfx ? 0.8 : 0; sfxBus.connect(master);
    musBus = ctx.createGain(); musBus.gain.value = on.mus ? 0.42 : 0; musBus.connect(master);
    // vang đơn giản bằng hai đường trễ
    verb = ctx.createGain(); verb.gain.value = 0.28;
    var d1 = ctx.createDelay(1), d2 = ctx.createDelay(1), f1 = ctx.createGain(), f2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    d1.delayTime.value = 0.23; d2.delayTime.value = 0.37; f1.gain.value = 0.38; f2.gain.value = 0.3; lp.type = 'lowpass'; lp.frequency.value = 2600;
    verb.connect(lp); lp.connect(d1); lp.connect(d2); d1.connect(f1); f1.connect(d1); d2.connect(f2); f2.connect(d2);
    d1.connect(master); d2.connect(master);
    var n = ctx.sampleRate * 1.2; noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    var ch = noiseBuf.getChannelData(0); for (var i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    nextT = ctx.currentTime + 0.1;
    timer = setInterval(sched, 60);
    document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function tone(type, f, t, a, peak, dec, bus, glide, rev) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, glide), t + a + dec);
    env(g, t, a, peak, dec); o.connect(g); g.connect(bus || sfxBus); if (rev) g.connect(verb);
    o.start(t); o.stop(t + a + dec + 0.05); return o;
  }
  function noise(t, dur, peak, ftype, f0, f1, q, bus, rev) {
    var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = ftype || 'bandpass'; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f0, t);
    if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, 0.005, peak, dur); s.connect(fl); fl.connect(g); g.connect(bus || sfxBus); if (rev) g.connect(verb);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  // đàn gảy: hai dao động lệch nhau + lọc đóng dần
  function pluck(m, t, v, dur) {
    var f = hz(m), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(f * 7, t); fl.frequency.exponentialRampToValueAtTime(f * 1.3, t + dur);
    env(g, t, 0.004, v, dur); fl.connect(g); g.connect(musBus); g.connect(verb);
    [['triangle', 1], ['sawtooth', 0.35]].forEach(function (k, i) {
      var o = ctx.createOscillator(), og = ctx.createGain(); o.type = k[0]; o.frequency.value = f * (i ? 1.003 : 1); og.gain.value = k[1];
      // rung nhẹ cuối nốt như nhấn dây đàn tranh
      o.frequency.setValueAtTime(f, t + dur * 0.4); o.frequency.linearRampToValueAtTime(f * 1.012, t + dur * 0.7);
      o.connect(og); og.connect(fl); o.start(t); o.stop(t + dur + 0.1);
    });
  }
  function pad(m, t, dur, v) {
    var g = ctx.createGain(), fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    fl.connect(g); g.connect(musBus); g.connect(verb);
    [0, 7, 12].forEach(function (iv, i) { var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(m + iv) * (1 + (i - 1) * 0.002); o.connect(fl); o.start(t); o.stop(t + dur + 0.05); });
  }
  function drum(t, f, v, dec) { tone('sine', f, t, 0.003, v, dec, musBus, f * 0.45); noise(t, 0.05, v * 0.3, 'lowpass', 900, 0, 1, musBus); }
  // ngũ cung (cung Bắc): 0 2 5 7 9
  var SC = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24];
  var CHORDS = [0, -3, 5, -5];
  var mel = 4;
  function sched() {
    if (!ctx || ctx.state !== 'running') return;
    var bpm = mode === 'boss' ? 132 : mode === 'battle' ? 118 : mode === 'menu' ? 72 : 84;
    var st = 60 / bpm / 2;
    while (nextT < ctx.currentTime + 0.25) {
      var t = nextT, s = step % 16;
      if (mode !== 'off' && on.mus) {
        if (s === 0) { chord = (step / 16 | 0) % 4; pad(root + CHORDS[chord] - 12, t, st * 16, mode === 'menu' ? 0.09 : 0.06); }
        var busy = mode === 'boss' ? 0.75 : mode === 'battle' ? 0.6 : mode === 'menu' ? 0.28 : 0.38;
        if (Math.random() < busy && (s % 2 === 0 || mode !== 'menu')) {
          mel = Math.max(0, Math.min(SC.length - 1, mel + [-2, -1, -1, 0, 1, 1, 2][Math.random() * 7 | 0]));
          pluck(root + CHORDS[chord] + SC[mel], t, 0.13, mode === 'menu' ? 1.4 : 0.8);
        }
        if (s % 4 === 0 && Math.random() < 0.5) pluck(root + CHORDS[chord] - 12 + (s % 8 ? 7 : 0), t, 0.1, 1.2);
        if (mode === 'battle' || mode === 'boss') {
          if (s % 8 === 0 || (mode === 'boss' && s % 8 === 6)) drum(t, 70, 0.5, 0.35);
          if (s % 8 === 4) drum(t, 150, 0.32, 0.18);
          if (mode === 'boss' && s % 2 === 1) noise(t, 0.03, 0.06, 'highpass', 6000, 0, 1, musBus);
        } else if (mode === 'explore' && s === 8 && Math.random() < 0.5) drum(t, 90, 0.18, 0.4);
      }
      nextT += st; step++;
    }
  }
  var last = {};
  function lim(k, gap) { var n = performance.now(); if (last[k] && n - last[k] < gap) return true; last[k] = n; return false; }
  var S = {
    swing: function (k) { if (lim('sw', 60)) return; var t = ctx.currentTime; noise(t, 0.16, 0.35, 'bandpass', 900 + k * 300, 3800, 1.5); tone('triangle', 520 + k * 90, t, 0.005, 0.05, 0.1, 0, 300); },
    hit: function (big) { if (lim('hit', 35)) return; var t = ctx.currentTime; tone('sine', big ? 120 : 170, t, 0.003, big ? 0.7 : 0.5, 0.16, 0, 50); noise(t, 0.09, big ? 0.5 : 0.35, 'lowpass', 3000, 400, 1); tone('square', big ? 900 : 1300, t, 0.002, 0.05, 0.05, 0, 400); },
    khac: function () { var t = ctx.currentTime; [76, 83].forEach(function (m, i) { tone('triangle', hz(m), t + i * 0.05, 0.004, 0.12, 0.3, 0, 0, 1); }); },
    die: function () { if (lim('die', 50)) return; var t = ctx.currentTime; tone('sawtooth', 300, t, 0.01, 0.12, 0.4, 0, 60); noise(t, 0.35, 0.3, 'bandpass', 1500, 200, 0.8, 0, 1); },
    dodge: function () { var t = ctx.currentTime; noise(t, 0.22, 0.28, 'bandpass', 500, 2400, 2); },
    hurt: function () { if (lim('hurt', 120)) return; var t = ctx.currentTime; tone('sine', 140, t, 0.003, 0.7, 0.25, 0, 60); noise(t, 0.15, 0.3, 'lowpass', 1200, 200, 1); },
    shot: function () { if (lim('shot', 80)) return; var t = ctx.currentTime; tone('sine', 700, t, 0.01, 0.12, 0.25, 0, 300, 1); },
    slam: function () { var t = ctx.currentTime; tone('sine', 70, t, 0.005, 0.9, 0.6, 0, 30); noise(t, 0.5, 0.5, 'lowpass', 900, 100, 0.7, 0, 1); },
    roar: function () { var t = ctx.currentTime; tone('sawtooth', 110, t, 0.12, 0.25, 1.1, 0, 55, 1); tone('sawtooth', 82, t, 0.12, 0.2, 1.2, 0, 40); noise(t, 1.0, 0.2, 'bandpass', 500, 200, 0.7); },
    pick: function () { if (lim('pk', 40)) return; var t = ctx.currentTime; tone('triangle', hz(88 + (Math.random() * 3 | 0) * 2), t, 0.003, 0.12, 0.18, 0, 0, 1); },
    heal: function () { var t = ctx.currentTime; [72, 76, 79, 84].forEach(function (m, i) { tone('sine', hz(m), t + i * 0.07, 0.01, 0.12, 0.5, 0, 0, 1); }); },
    chest: function () { var t = ctx.currentTime; [67, 71, 74, 79, 83].forEach(function (m, i) { tone('triangle', hz(m), t + i * 0.06, 0.005, 0.14, 0.4, 0, 0, 1); }); },
    gate: function () { var t = ctx.currentTime; tone('sawtooth', 60, t, 0.05, 0.3, 0.8, 0, 45); noise(t, 0.8, 0.3, 'lowpass', 600, 120, 0.7); },
    ui: function () { var t = ctx.currentTime; tone('triangle', 880, t, 0.003, 0.08, 0.08); },
    win: function () { var t = ctx.currentTime; [60, 64, 67, 72, 76, 79, 84].forEach(function (m, i) { pluck(m, t + i * 0.09, 0.2, 1.6); }); },
    lose: function () { var t = ctx.currentTime; [67, 64, 60, 55].forEach(function (m, i) { pluck(m, t + i * 0.22, 0.18, 1.4); }); },
    // tuyệt kỹ theo lớp vũ khí: cận chiến (lốc kiếm), tầm xa (mưa tên), ma pháp (thiên thạch)
    skill: function (c) {
      var t = ctx.currentTime;
      if (c === 'can') { for (var i = 0; i < 6; i++) tone('triangle', hz(84 + i * 2), t + i * 0.04, 0.003, 0.08, 0.4, 0, 0, 1); noise(t, 0.7, 0.3, 'bandpass', 700, 3000, 1.5); }
      else if (c === 'xa') { for (var j = 0; j < 8; j++) noise(t + j * 0.06, 0.12, 0.18, 'bandpass', 2400 - j * 120, 900, 3); tone('triangle', hz(79), t, 0.005, 0.1, 0.5, 0, 0, 1); }
      else { tone('sawtooth', 90, t, 0.3, 0.35, 0.9, 0, 40, 1); noise(t, 1.1, 0.35, 'lowpass', 300, 2500, 0.7, 0, 1); }
    },
    bow: function () { if (lim('bow', 50)) return; var t = ctx.currentTime; tone('triangle', 260, t, 0.002, 0.18, 0.12, 0, 120); noise(t, 0.12, 0.22, 'highpass', 2500, 6000, 1); },
    bolt: function () { var t = ctx.currentTime; tone('square', 140, t, 0.002, 0.16, 0.1, 0, 70); noise(t, 0.08, 0.35, 'bandpass', 1800, 600, 2); },
    cast: function (k) {
      if (lim('cast', 60)) return; var t = ctx.currentTime;
      if (k === 'hoa') { noise(t, 0.35, 0.35, 'bandpass', 600, 2200, 1); tone('sawtooth', 160, t, 0.02, 0.1, 0.3, 0, 320); }
      else if (k === 'bang') { [91, 96].forEach(function (m, i) { tone('sine', hz(m), t + i * 0.03, 0.003, 0.1, 0.35, 0, 0, 1); }); noise(t, 0.2, 0.18, 'highpass', 5000, 0, 1); }
      else { noise(t, 0.25, 0.4, 'highpass', 3000, 9000, 0.8); tone('square', 1200, t, 0.002, 0.06, 0.12, 0, 300); }
    },
    boom: function () { if (lim('boom', 70)) return; var t = ctx.currentTime; tone('sine', 90, t, 0.004, 0.55, 0.35, 0, 35); noise(t, 0.4, 0.4, 'lowpass', 2500, 200, 0.8, 0, 1); },
    // tiếng nhặt đồ: phẩm càng cao càng nhiều nốt
    loot: function (r) { r = Math.min(r || 0, 7); var t = ctx.currentTime, ns = [[76], [76, 83], [76, 81, 88], [72, 79, 84, 91], [72, 76, 79, 84, 88, 91], [72, 76, 79, 84, 88, 91, 96], [74, 79, 83, 86, 91, 95, 98], [72, 76, 79, 84, 88, 91, 96, 100]][r]; if (r >= 5) tone('sine', hz(96 + r), t + 0.3, 0.02, 0.07, 1.2, 0, 0, 1); ns.forEach(function (m, i) { tone('triangle', hz(m), t + i * 0.055, 0.004, 0.12, 0.45 + r * 0.1, 0, 0, 1); }); },
    drop: function (r) { var t = ctx.currentTime; if (r >= 4) { [60, 67, 72, 79, 84].forEach(function (m, i) { pluck(m, t + i * 0.08, 0.2, 1.8); }); tone('sine', hz(96), t, 0.02, 0.08, 1.4, 0, 0, 1); } else { [67, 74, 79].forEach(function (m, i) { tone('sine', hz(m + r * 2), t + i * 0.07, 0.01, 0.1, 0.7, 0, 0, 1); }); } },
    equip: function () { var t = ctx.currentTime; noise(t, 0.12, 0.3, 'bandpass', 1500, 700, 1.5); tone('triangle', hz(79), t + 0.04, 0.003, 0.1, 0.25); tone('triangle', hz(86), t + 0.1, 0.003, 0.1, 0.3, 0, 0, 1); },
    // tăng bậc: tiếng búa gõ đe rồi chuỗi nốt ngân lên
    tier: function (r) { var t = ctx.currentTime; noise(t, 0.16, 0.5, 'bandpass', 2600, 1400, 4); tone('square', hz(55), t, 0.002, 0.18, 0.3, 0, 0, 1); tone('triangle', hz(88), t, 0.002, 0.14, 0.9, 0, 0, 1); [72, 76, 79, 84, 88, 91, 96].forEach(function (m, i) { pluck(m + (r >= 7 ? 2 : 0), t + 0.22 + i * 0.06, 0.18, 1.6); }); tone('sine', hz(100), t + 0.6, 0.06, 0.08, 1.6, 0, 0, 1); },
    // nhặt nguyên liệu: tiếng pha lê
    mat: function () { if (lim('mat', 50)) return; var t = ctx.currentTime, k = (Math.random() * 3 | 0) * 3; tone('sine', hz(93 + k), t, 0.002, 0.13, 0.35, 0, 0, 1); tone('sine', hz(100 + k), t + 0.05, 0.002, 0.07, 0.4, 0, 0, 1); },
    // bình máu: tiếng nước óc ách
    pot: function () { var t = ctx.currentTime; noise(t, 0.16, 0.18, 'lowpass', 700, 300, 1); [0, 0.08, 0.15].forEach(function (d, i) { tone('sine', 260 + i * 80, t + d, 0.004, 0.2, 0.09, 0, 560 + i * 140); }); },
    salv: function () { var t = ctx.currentTime; noise(t, 0.25, 0.3, 'bandpass', 900, 3500, 2); [84, 88].forEach(function (m, i) { tone('triangle', hz(m), t + 0.1 + i * 0.05, 0.003, 0.1, 0.3, 0, 0, 1); }); }
  };
  var A = {
    init: init,
    play: function (k, a) { if (!ctx || !on.sfx || !S[k]) return; try { S[k](a); } catch (e) {} },
    mode: function (m) { if (m === mode) return; mode = m; if (m === 'boss') root = 48; else if (m === 'menu') root = 52; else root = 50; },
    set: function (k, v) { on[k] = !!v; if (!ctx) return; (k === 'sfx' ? sfxBus : musBus).gain.setTargetAtTime(v ? (k === 'sfx' ? 0.8 : 0.42) : 0, ctx.currentTime, 0.05); },
    get: function (k) { return on[k]; }
  };
  window.DSDY_A = A;
})();
