// Mạt chược Ao Sen - âm thanh và nhạc nền.
// Nhạc nền soạn bằng mã: giai điệu ngũ cung (Sol# thứ ngũ cung: G# B C# D# F#) gảy trên mẫu đàn tranh có sẵn của game Nhạc công
// (audio/nhaccong/dantranh, VCSL - CC0), có luyến láy và nhấn nhá kiểu đàn tranh, điểm kalimba, nền pad êm và tiếng giọt nước.
// Mỗi vòng 16 nhịp sinh lại một giai điệu mới theo khuôn A A' B A' nên nghe lâu không nhàm.
(function (root) {
  'use strict';
  var BASE = '../audio/nhaccong/';
  var DT = ['B2', 'B3', 'B4', 'Cs2', 'Cs3', 'Cs4', 'Ds2', 'Ds3', 'Ds4', 'Fs2', 'Fs3', 'Fs4', 'Gs2', 'Gs3', 'Gs4'];
  var KL = ['B4', 'Cs5', 'Cs6', 'Fs5', 'Gs5', 'Ds4', 'G4'];
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midiOf(n) { var m = /^([A-G])(s?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] ? 1 : 0); }
  // Sol# thứ ngũ cung
  var SCALE = [8, 11, 13, 15, 18]; // G# B C# D# F# (tính từ C)
  function deg(d, oct) { var o = Math.floor(d / 5), i = ((d % 5) + 5) % 5; return 12 * (oct + o + 1) + SCALE[i]; }

  var ac = null, master, sfxG, musG, rev, revG, banks = { dt: [], kl: [] }, loading = false;
  var sfxOn = true, musOn = true, started = false, timer = 0, hidden = false;

  function ctx() {
    if (ac) return ac;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    try { ac = new AC(); } catch (e) { return null; }
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    sfxG = ac.createGain(); sfxG.gain.value = sfxOn ? 0.8 : 0; sfxG.connect(master);
    musG = ac.createGain(); musG.gain.value = 0; musG.connect(master);
    // vang nhẹ cho cảm giác mặt hồ rộng
    rev = ac.createConvolver();
    var len = Math.floor(ac.sampleRate * 2.6), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    rev.buffer = ir; revG = ac.createGain(); revG.gain.value = 0.32; rev.connect(revG); revG.connect(master);
    return ac;
  }
  function load() {
    if (loading || !ctx()) return;
    loading = true;
    function get(dir, name, bank) {
      fetch(BASE + dir + '/' + name + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
        return new Promise(function (ok, no) { var p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); });
      }).then(function (buf) { bank.push({ m: midiOf(name), b: buf }); bank.sort(function (a, b) { return a.m - b.m; }); }).catch(function () {});
    }
    DT.forEach(function (n) { get('dantranh', n, banks.dt); });
    KL.forEach(function (n) { get('kalimba', n, banks.kl); });
  }
  function nearest(bank, m) {
    var best = null;
    for (var i = 0; i < bank.length; i++) if (!best || Math.abs(bank[i].m - m) < Math.abs(best.m - m) || (Math.abs(bank[i].m - m) === Math.abs(best.m - m) && bank[i].m > m)) best = bank[i];
    return best;
  }
  // gảy một nốt mẫu; bend: nhấn lên nửa cung rồi trả về (kiểu đàn tranh)
  function pluck(bankName, m, t, vel, out, o) {
    o = o || {};
    var s = nearest(banks[bankName], m);
    if (!s) return synth(m, t, vel * 0.8, out, o.dur || 1.2);
    var src = ac.createBufferSource(), g = ac.createGain(), rate = Math.pow(2, (m - s.m) / 12);
    src.buffer = s.b; src.playbackRate.setValueAtTime(rate, t);
    if (o.bend) {
      src.playbackRate.setValueAtTime(rate, t + 0.18);
      src.playbackRate.linearRampToValueAtTime(rate * Math.pow(2, o.bend / 12), t + 0.32);
      src.playbackRate.linearRampToValueAtTime(rate, t + 0.62);
    }
    var dur = o.dur || 2.2;
    g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0, t + dur * 0.6, dur * 0.25);
    src.connect(g); g.connect(out);
    if (o.wet !== 0) { var w = ac.createGain(); w.gain.value = o.wet || 0.5; g.connect(w); w.connect(rev); }
    src.start(t); src.stop(t + dur + 1);
  }
  // nốt tổng hợp dự phòng khi mẫu chưa tải xong
  function synth(m, t, vel, out, dur) {
    var o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = 440 * Math.pow(2, (m - 69) / 12);
    o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.01;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel * 0.5, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); o2.connect(g); g.connect(out);
    var w = ac.createGain(); w.gain.value = 0.4; g.connect(w); w.connect(rev);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  function noise(t, dur, f0, f1, vel, q, out) {
    var len = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; bp.type = 'bandpass'; bp.Q.value = q || 1.2;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + dur * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp); bp.connect(g); g.connect(out || sfxG);
    s.start(t); s.stop(t + dur + 0.02);
  }
  function tone(type, f0, f1, t, dur, vel, out) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out || sfxG); o.start(t); o.stop(t + dur + 0.02);
  }
  // tiếng gõ quân ngà xuống bàn gỗ
  function clack(t, pitch, vel) {
    tone('triangle', 1500 * pitch, 900 * pitch, t, 0.05, vel * 0.5);
    tone('sine', 520 * pitch, 380 * pitch, t, 0.09, vel * 0.55);
    noise(t, 0.04, 3200, 2000, vel * 0.25, 2);
  }

  // ===== Hiệu ứng =====
  var SFX = {
    tap: function (t) { clack(t, 1, 0.7); },
    select: function (t) { clack(t, 1.15, 0.8); },
    blocked: function (t) { tone('sine', 190, 120, t, 0.16, 0.5); noise(t, 0.08, 600, 300, 0.12, 3); },
    match: function (t, combo) {
      var c = Math.min(combo || 1, 9), d0 = 5 + c;
      clack(t, 1.25, 0.6);
      pluck('dt', deg(d0, 2), t + 0.05, 0.75, sfxG, { dur: 1.6, wet: 0.6 });
      pluck('dt', deg(d0 + 2, 2), t + 0.11, 0.5, sfxG, { dur: 1.4, wet: 0.6 });
      noise(t + 0.2, 0.32, 900, 5200, 0.16, 0.8);
      for (var i = 0; i < 3; i++) tone('sine', 2600 + i * 700 + c * 90, 2600 + i * 700 + c * 90, t + 0.24 + i * 0.05, 0.22, 0.06);
      if (c >= 3) pluck('kl', deg(d0 + 5, 2), t + 0.22, 0.35, sfxG, { dur: 1.2 });
    },
    shuffle: function (t) {
      noise(t, 0.55, 300, 3400, 0.22, 0.9);
      for (var i = 0; i < 7; i++) clack(t + 0.06 * i + Math.random() * 0.03, 0.9 + Math.random() * 0.4, 0.35);
    },
    undo: function (t) { tone('sine', 900, 500, t, 0.16, 0.25); clack(t + 0.1, 0.9, 0.5); },
    deal: function (t) { for (var i = 0; i < 9; i++) clack(t + i * 0.045 + Math.random() * 0.02, 0.85 + Math.random() * 0.4, 0.28); },
    tick: function (t) { tone('square', 1800, 1800, t, 0.03, 0.06); },
    warn: function (t) { tone('sine', 660, 660, t, 0.14, 0.18); tone('sine', 660, 660, t + 0.2, 0.14, 0.18); },
    win: function (t) {
      for (var i = 0; i < 10; i++) pluck('dt', deg(i, 3), t + i * 0.07, 0.6, sfxG, { dur: 2, wet: 0.7 });
      [0, 2, 4].forEach(function (d, k) { pluck('kl', deg(10 + d, 3), t + 0.8 + k * 0.12, 0.45, sfxG, { dur: 2 }); });
    },
    star: function (t, k) { pluck('kl', deg(7 + (k || 0) * 2, 3), t, 0.55, sfxG, { dur: 1.6 }); tone('sine', 3200, 3200, t, 0.2, 0.05); },
    lose: function (t) { [6, 5, 3, 1].forEach(function (d, k) { pluck('dt', deg(d, 3), t + k * 0.22, 0.55, sfxG, { dur: 1.8, bend: k === 3 ? -1 : 0 }); }); },
    open: function (t) { pluck('dt', deg(7, 3), t, 0.4, sfxG, { dur: 1.2 }); pluck('dt', deg(9, 3), t + 0.08, 0.3, sfxG, { dur: 1.2 }); },
    page: function (t) { noise(t, 0.18, 1200, 3800, 0.1, 1); }
  };
  function play(name, a) {
    if (!sfxOn || !ctx() || ac.state !== 'running') return;
    try { SFX[name](ac.currentTime + 0.01, a); } catch (e) {}
  }

  // ===== Nhạc nền =====
  var BPM = 64, BEAT = 60 / BPM, EIGHTH = BEAT / 2;
  var PROG = [0, 0, 3, 3, 1, 1, 4, 2, 0, 0, 3, 3, 1, 4, 2, 0]; // bậc gốc của từng nhịp (theo thang ngũ cung)
  var rnd = Math.random, song = null, nextT = 0, step = 0;
  // khuôn tiết tấu cho một nhịp (8 móc đơn): 1 = gảy nốt, 2 = nốt dài
  var RHY = [[2, 0, 0, 0, 1, 0, 1, 0], [2, 0, 0, 1, 2, 0, 0, 0], [1, 0, 1, 0, 2, 0, 0, 0], [2, 0, 0, 0, 0, 0, 1, 1], [1, 1, 2, 0, 0, 0, 1, 0], [2, 0, 0, 0, 2, 0, 0, 0]];
  function phrase(len, startDeg) {
    var out = [], d = startDeg;
    for (var b = 0; b < len; b++) {
      var r = RHY[Math.floor(rnd() * RHY.length)], bar = [];
      for (var i = 0; i < 8; i++) {
        if (!r[i]) { bar.push(null); continue; }
        var stepD = [-2, -1, -1, 0, 1, 1, 2][Math.floor(rnd() * 7)];
        d = Math.max(4, Math.min(13, d + stepD));
        bar.push({ d: d, long: r[i] === 2, orn: rnd() < 0.16, bend: rnd() < 0.12 });
      }
      out.push(bar);
    }
    // kết câu về nốt chủ (bậc 5 hoặc 10)
    var last = out[len - 1];
    for (var k = last.length - 1; k >= 0; k--) if (last[k]) { last[k].d = d > 8 ? 10 : 5; last[k].long = true; last[k].bend = false; break; }
    return out;
  }
  function vary(p) {
    return p.map(function (bar, bi) {
      return bar.map(function (n) {
        if (!n) return null;
        if (bi === p.length - 1 || rnd() > 0.25) return { d: n.d, long: n.long, orn: n.orn, bend: n.bend };
        return { d: Math.max(4, Math.min(13, n.d + (rnd() < 0.5 ? -1 : 1))), long: n.long, orn: rnd() < 0.2, bend: false };
      });
    });
  }
  function newSong() {
    var A = phrase(4, 7), B = phrase(4, 9);
    var bars = [].concat(A, vary(A), B, vary(A));
    // thỉnh thoảng để trống vài phách cho giai điệu thở
    bars.forEach(function (bar, i) { if (i % 4 === 3 && rnd() < 0.5) for (var k = 5; k < 8; k++) bar[k] = null; });
    return bars;
  }
  function schedule() {
    if (!ac || !musOn || hidden) return;
    var ahead = ac.currentTime + 0.4;
    if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05;
    while (nextT < ahead) {
      if (!song || step >= 16 * 8) { song = newSong(); step = 0; }
      var bar = Math.floor(step / 8), pos = step % 8, t = nextT;
      var n = song[bar][pos];
      if (n) {
        if (n.orn) pluck('dt', deg(n.d - 1, 2), t - 0.07, 0.22, musG, { dur: 0.4, wet: 0.5 });
        pluck('dt', deg(n.d, 2), t, n.long ? 0.42 : 0.32, musG, { dur: n.long ? 2.6 : 1.4, bend: n.bend ? 1 : 0, wet: 0.55 });
      }
      var root0 = PROG[bar];
      if (pos === 0) {
        pluck('dt', deg(root0, 1) + 12, t, 0.36, musG, { dur: 3.4, wet: 0.4 });
        pad(root0, t, BEAT * 4);
      }
      if (pos === 4 && bar % 2 === 1) pluck('dt', deg(root0 + 2, 2), t, 0.2, musG, { dur: 2, wet: 0.5 });
      if (pos === 6 && bar % 4 === 2) [0, 1, 2].forEach(function (k) { pluck('kl', deg(5 + root0 + k * 2, 3), t + k * EIGHTH * 0.5, 0.12, musG, { dur: 1.6, wet: 0.7 }); });
      if (pos === 3 && rnd() < 0.12) drip(t);
      nextT += EIGHTH * (pos % 2 ? 0.94 : 1.06); // nhịp hơi đung đưa
      step++;
    }
  }
  function pad(rootDeg, t, dur) {
    [0, 2, 4].forEach(function (k, i) {
      var o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
      o.type = i === 1 ? 'triangle' : 'sine';
      o.frequency.value = 440 * Math.pow(2, (deg(rootDeg + k, 3) - 69) / 12);
      lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.028, t + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur * 1.05);
      o.connect(lp); lp.connect(g); g.connect(musG);
      var w = ac.createGain(); w.gain.value = 0.6; g.connect(w); w.connect(rev);
      o.start(t); o.stop(t + dur * 1.1);
    });
  }
  function drip(t) {
    var o = ac.createOscillator(), g = ac.createGain(), f = 1400 + Math.random() * 900;
    o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.06);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); g.connect(musG); var w = ac.createGain(); w.gain.value = 1; g.connect(w); w.connect(rev);
    o.start(t); o.stop(t + 0.15);
  }
  function startMusic() {
    if (!ac || started) return;
    started = true;
    nextT = ac.currentTime + 0.3;
    timer = setInterval(schedule, 120);
    musG.gain.cancelScheduledValues(ac.currentTime);
    musG.gain.setValueAtTime(musG.gain.value, ac.currentTime);
    musG.gain.linearRampToValueAtTime(musOn ? 0.55 : 0, ac.currentTime + 2.5);
  }

  var api = {
    unlock: function () {
      if (!ctx()) return;
      if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      load();
      if (musOn) startMusic();
    },
    play: play,
    setSfx: function (on) { sfxOn = !!on; if (ac) sfxG.gain.setTargetAtTime(on ? 0.8 : 0, ac.currentTime, 0.05); },
    setMusic: function (on) {
      musOn = !!on;
      if (!ac) return;
      if (on && !started) startMusic();
      musG.gain.cancelScheduledValues(ac.currentTime);
      musG.gain.setTargetAtTime(on ? 0.55 : 0, ac.currentTime, on ? 0.6 : 0.15);
    },
    // màn chơi căng thẳng hơn thì nhạc nhỏ lại một chút
    duck: function (v) { if (ac && musOn) musG.gain.setTargetAtTime(0.55 * v, ac.currentTime, 0.4); },
    suspend: function () { hidden = true; if (ac && ac.state === 'running') { try { ac.suspend(); } catch (e) {} } },
    resume: function () { hidden = false; if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} } nextT = 0; }
  };
  root.MAudio = api;
})(this);
