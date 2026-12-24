/* Tầng tầng lớp lớp: màn hình, điều khiển, âm thanh. Luật ở tanglop-core.js, hình giấy ở tanglop-art.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), T = TLC, A = TLA;
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const PTS = { kho: 1, rkho: 3, skho: 10 }, MODES = ['kho', 'rkho', 'skho'];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  const SAVE = 'tanglop_v1';
  let save = { lv: { kho: 1, rkho: 1, skho: 1 }, pts: 0, tut: 0, snd: 1 };
  try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s) save = Object.assign(save, s, { lv: Object.assign(save.lv, s.lv) }); } catch (e) {}
  const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (e) {} };
  const submit = () => { try { if (window.Scores && save.pts > 0) Scores.submit('tanglop', save.pts); } catch (e) {} };

  // ================= ÂM THANH (làm bằng mã) =================
  let AC = null, master = null, nb = null, musicTm = 0, chord = 0;
  function ac() {
    if (AC) return AC;
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    master = AC.createGain(); master.gain.value = .8; const c = AC.createDynamicsCompressor(); master.connect(c); c.connect(AC.destination);
    nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return AC;
  }
  function env(g, t, a, p, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function tone(t, f, type, p, d, f2, a) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, a || .004, p, d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + (a || 0) + .06); }
  function hiss(t, f1, f2, q, p, d, a) { const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nb; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f1, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, a || .01, p, d); s.connect(b); b.connect(g); g.connect(master); s.start(t, Math.random() * .5, d + .2); }
  const bell = (t, f, p) => { tone(t, f, 'sine', p, 1.1); tone(t, f * 2.01, 'sine', p * .3, .5); tone(t, f * 4.02, 'sine', p * .1, .18); };
  const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880];
  const SND = {
    slide() { const t = AC.currentTime, k = .9 + Math.random() * .25; hiss(t, 1700 * k, 4200 * k, .8, .2, .12, .02); hiss(t + .1, 3000, 1500, 1.2, .1, .05); }, // giấy trượt trên giấy
    bump() { const t = AC.currentTime; tone(t, 150, 'sine', .3, .08, 90); hiss(t, 900, 500, 1, .16, .05, .003); },
    on(n) { bell(AC.currentTime + .06, SCALE[n % SCALE.length], .2); },
    win() { const t = AC.currentTime; [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(t + i * .1, f, .22)); tone(t, 196, 'triangle', .16, 1.8, 0, .2); for (let i = 0; i < 5; i++) hiss(t + .55 + i * .24, 700, 3600, .7, .16, .3, .08); },
    lose() { const t = AC.currentTime; for (let i = 0; i < 9; i++) hiss(t + i * .045 + Math.random() * .03, 1500 + Math.random() * 2600, 900, 2, .2, .05, .003); tone(t + .1, 220, 'triangle', .2, .6, 110); },
    tap() { const t = AC.currentTime; hiss(t, 2400, 1600, 1.4, .18, .04, .003); tone(t, 260, 'sine', .12, .06, 200); }
  };
  function sfx(n, x) { if (!save.snd || !ac()) return; if (AC.state === 'suspended') AC.resume(); try { SND[n](x); } catch (e) {} }
  // nhạc nền: hoà âm ngân dài thật nhỏ và vài nốt gõ thưa
  const CH = [[196, 246.94, 293.66], [164.81, 196, 246.94], [130.81, 164.81, 196], [146.83, 185, 220]];
  function music(on) {
    clearInterval(musicTm); musicTm = 0; if (!on || !save.snd || !ac()) return;
    const bar = () => { if (document.hidden || AC.state !== 'running') return; const t = AC.currentTime + .05, c = CH[chord++ % 4]; c.forEach(f => tone(t, f, 'sine', .028, 3.4, 0, 1.4)); for (let k = 0; k < 3; k++) if (Math.random() < .6) tone(t + .6 + k * 1.1 + Math.random() * .2, c[Math.random() * 3 | 0] * 4, 'sine', .022, .9); };
    bar(); musicTm = setInterval(bar, 4400);
  }
  document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : save.snd && AC.resume(); });
  function sndUI() { for (const b of document.querySelectorAll('.snd')) b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/>${save.snd ? '<path d="M15.500 9a4.500 4.500 0 010 6M18.300 6.500a8 8 0 010 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`; }
  for (const b of document.querySelectorAll('.snd')) b.onclick = () => { save.snd = save.snd ? 0 : 1; store(); sndUI(); if (AC) save.snd ? AC.resume() : AC.suspend(); sfx('tap'); music(!!save.snd && inPlay()); };
  sndUI();

  // ================= TRẠNG THÁI =================
  const cv = $('cv'), g = cv.getContext('2d');
  let st = 'menu', L = null, pos = [], left = 0, used = 0, pal = A.PAL[0], lay = null, spr = null, glow = 0, tWin = 0, tLose = 0, bits = [], anim = null, queued = -1, busy = false;
  let hit = [], ring = [], dirty = true, W = 0, H = 0;
  const inPlay = () => $('play').classList.contains('on');
  const N = () => L.slots.length;
  const okAt = i => pos[i] === L.goal[i];

  function css(p) { const r = document.documentElement.style; r.setProperty('--f', p.frame); r.setProperty('--ink', p.ink); p.s.forEach((c, i) => r.setProperty('--c' + i, c)); }
  // nền menu: đường hầm giấy với một cảnh nhỏ ở trong cùng
  function paintBg() {
    const b = $('bg'), w = innerWidth, h = innerHeight; if (!w || !h) return;
    if (inPlay()) { A.backdrop(b, w, h, pal, DPR); return; }
    const P = A.PAL[0]; A.backdrop(b, w, h, P, DPR); const q = b.getContext('2d'), wide = w >= 860 && w > h;
    const cx = wide ? w * .3 : w / 2, h1 = document.querySelector('h1').getBoundingClientRect(), md = document.querySelector('.modes').getBoundingClientRect();
    const cy = wide ? h / 2 : (h1.bottom + 8 + md.top) / 2, room = wide ? Math.min(h * .4, w * .27) : Math.max(44, Math.min((md.top - h1.bottom - 8) * .4, w * .36));
    const S = room * 2.1, sc = A.scene(S * DPR, P, 0), col = A.colors(P, 5); q.save(); q.beginPath(); q.arc(cx, cy, room, 0, 7); q.clip(); q.drawImage(sc, cx - S / 2, cy - S / 2 + room * .02, S, S); q.restore();
    for (let i = 4; i >= 0; i--) { // từ trong ra ngoài
      const R = room * (.66 + (4 - i) * .19) * (wide ? .72 : 1), k = 7 + i, ph = i * 1.7;
      A.paper(q, c => { c.rect(-60, -60, w + 120, h + 120); for (let j = 0; j <= 140; j++) { const a = j / 140 * Math.PI * 2, r = R * (1 + .05 * Math.cos(k * a + ph)), sx = wide ? 1.04 : 1.24; c[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r); } c.closePath(); }, col[i], 9, DPR, { box: [0, 0, w, h], k: DPR });
    }
  }

  // bố cục: chọn cỡ khung và cỡ thẻ rãnh vừa chỗ nhất
  function layout() {
    const r = $('stage').getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H || !L) return;
    const n = N(), gap = 10, wide = W > H * 1.15; let best = null;
    for (let rows = 1; rows <= Math.min(3, n); rows++) {
      const cols = Math.ceil(n / rows);
      if (wide) { const B = Math.min(H - 26, W * .52), aw = Math.min(560, W - B - 70), C = Math.min((aw - (cols - 1) * gap) / cols, (H - 30 - (rows - 1) * gap) / rows, 190); if (!best || C > best.C + 1) best = { rows, cols, C, B }; }
      else for (const f of [.62, .56, .5, .45, .4]) { const B = Math.min(W - 24, H * f, 520), ah = H - B - 34, C = Math.min((Math.min(W, 520) - (cols - 1) * gap) / cols, (ah - (rows - 1) * gap) / rows, 170), s = Math.min(C, 112) * 2.300 + Math.min(B, 340); if (C > 40 && (!best || s > best.s)) best = { rows, cols, C, B, s }; }
    }
    if (!best) best = { rows: 1, cols: n, C: 48, B: Math.min(W - 24, H * .5) };
    const { rows, cols, C, B } = best, pad = 12, gw = cols * C + (cols - 1) * gap, gh = rows * C + (rows - 1) * gap;
    const tot = wide ? B + 60 + gw : B, bx = (W - tot) / 2, by = wide ? (H - B) / 2 : Math.max(pad, (H - (B + 24 + gh)) * .4), X0 = wide ? bx + B + 60 : (W - gw) / 2, Y0 = wide ? (H - gh) / 2 : by + B + 24;
    const cards = []; for (let i = 0; i < n; i++) { const rw = (i / cols) | 0, inRow = Math.min(cols, n - rw * cols), sx = (gw - (inRow * C + (inRow - 1) * gap)) / 2; cards.push([X0 + sx + (i - rw * cols) * (C + gap), Y0 + rw * (C + gap)]); }
    lay = { B, C, bx, by, pad, cards, wide, u: B * .046, X0, Y0, gw, gh };
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    const res = $('res').style, rw = wide ? Math.max(gw, 300) : W; res.left = (wide ? X0 + gw / 2 - rw / 2 : 0) + 'px'; res.width = rw + 'px';
    const rh = Math.max(gh, 190), ry = wide ? H / 2 - rh / 2 : Math.min(H - rh, Y0 + gh / 2 - rh / 2); res.top = ry + 'px'; res.height = rh + 'px';
    const hd = $('hand').style; hd.left = bx + B / 2 + 'px'; hd.top = by + B * .62 + 'px';
    bake();
  }
  function bake() {
    const { B, C, pad, u } = lay, n = N(), col = A.colors(pal, n), WS = B + u * 8.500 + 20;
    spr = { WS, scene: A.scene(B * DPR, pal, L.seed), frame: A.frame(B, pad, A.mix(pal.frame, '#ffffff', .07), DPR), sheets: [], cards: [], star: null, pins: [] };
    for (let i = 0; i < n; i++) { const R = B * (.405 - i * (n > 4 ? .044 : n > 3 ? .053 : .066)); spr.sheets.push(A.sheet(WS, R, col[i], (L.seed + i * 2) % A.HOLES, L.seed * 13 + i * 97, 7, DPR)); spr.cards.push(A.slotCard(C, col[i], L.slots[i], DPR)); spr.pins.push(A.pinSprite(C / 5.5, col[i], DPR)); }
    spr.star = A.starSprite(C / 5.5, DPR); dirty = true;
  }

  // ================= VẼ =================
  const P2 = [0, 0];
  function pinAt(i, now) { // vị trí chốt theo ô, có tính chuyển động
    const a = T.xy(L.slots[i], pos[i]); P2[0] = a[0]; P2[1] = a[1];
    if (anim) { const t = (now - anim.t0) / anim.ms, f = T.xy(L.slots[i], anim.from[i]); if (anim.from[i] === pos[i]) { const b = Math.sin(clamp(t * 1.5, 0, 1) * Math.PI) * .13; P2[0] += T.DX[anim.d] * b; P2[1] += T.DY[anim.d] * b; } else { const e = out(t); P2[0] = f[0] + (a[0] - f[0]) * e; P2[1] = f[1] + (a[1] - f[1]) * e; } }
    return P2;
  }
  function render(now) {
    const { B, bx, by, pad, u, C, cards } = lay, n = N(), cx = bx + B / 2, cy = by + B / 2, WS = spr.WS;
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    const w = tWin ? (now - tWin) / 1000 : 0, lo = tLose ? (now - tLose) / 1000 : 0;
    g.save(); g.beginPath(); A.roundRect(g, bx, by, B, B, 18); g.clip();
    const zs = 1 + ease((w - .4) / 1.6) * .16; g.drawImage(spr.scene, cx - B / 2 * zs, cy - B / 2 * zs, B * zs, B * zs);
    let al = 0; for (let i = 0; i < n; i++) if (okAt(i)) al++;
    const dim = .34 * (1 - glow) * (w ? 1 - ease(w / .5) : 1); if (dim > .005) { g.fillStyle = 'rgba(28,14,40,' + dim + ')'; g.fillRect(bx, by, B, B); }
    for (let i = n - 1; i >= 0; i--) {
      const p = pinAt(i, now), q = T.xy(L.slots[i], L.goal[i]); let ox = (p[0] - q[0]) * u, oy = (p[1] - q[1]) * u, s = 1, a = 1, ro = 0;
      if (w) { const t = ease((w - .45 - i * .2) / .75); s = 1 + t * 1.5; a = 1 - ease((t - .45) / .55); } // máy quay đi xuyên từng lớp
      if (lo) { const t = Math.min(lo, .7); oy += t * t * B * .1 * (1 + i * .3); ro = Math.sin(t * 9 + i * 2) * .02 * (1 - t / .7) + (i % 2 ? 1 : -1) * t * .045; }
      if (a <= 0) continue;
      g.globalAlpha = a; g.save(); g.translate(cx + ox, cy + oy); if (ro) g.rotate(ro); g.scale(s, s); g.drawImage(spr.sheets[i], -WS / 2, -WS / 2, WS, WS); g.restore(); g.globalAlpha = 1;
    }
    const gl = glow * .55 + (w ? Math.sin(clamp(w / .9, 0, 1) * Math.PI) * .5 : 0);
    if (gl > .01) { g.globalCompositeOperation = 'screen'; const rg = g.createRadialGradient(cx, cy, 0, cx, cy, B * .62); rg.addColorStop(0, 'rgba(255,236,170,' + gl * .75 + ')'); rg.addColorStop(.45, 'rgba(255,205,120,' + gl * .3 + ')'); rg.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = rg; g.fillRect(bx, by, B, B); g.globalCompositeOperation = 'source-over'; }
    g.restore();
    g.drawImage(spr.frame, bx - pad, by - pad, B + pad * 2, B + pad * 2);
    // thẻ rãnh
    const fade = w ? 1 - ease((w - .5) / .6) : lo ? 1 - ease((lo - .5) / .4) : 1;
    if (fade > 0) for (let i = 0; i < n; i++) {
      const [x, y] = cards[i], c = spr.cards[i], k = c.u, X = x - c.M + c.o, Y = y - c.M + c.o, gq = T.xy(L.slots[i], L.goal[i]), p = pinAt(i, now), dy = w ? ease((w - .5) / .6) * 26 : 0;
      g.globalAlpha = fade; g.drawImage(c.cv, x - c.M, y - c.M + dy, c.W, c.W);
      const on = okAt(i) && !anim; ring[i] += ((on ? 1 : 0) - ring[i]) * .22;
      if (ring[i] > .02) { g.save(); g.globalAlpha = fade * ring[i]; g.strokeStyle = '#ffd45e'; g.lineWidth = 3.5; g.beginPath(); A.roundRect(g, x + 1.75, y + 1.75 + dy, C - 3.5, C - 3.5, C * .125); g.stroke(); g.restore(); g.globalAlpha = fade; }
      const sw = k * 1.6; g.drawImage(spr.star, X + gq[0] * k - sw / 2, Y + gq[1] * k - sw / 2 + dy, sw, sw);
      const pw = k * 1.9 * (1 + hit[i] * .18); hit[i] *= .86; g.drawImage(spr.pins[i], X + p[0] * k - pw / 2, Y + p[1] * k - pw / 2 + dy, pw, pw);
      if (on) { g.fillStyle = '#ffd45e'; g.beginPath(); A.star(g, X + gq[0] * k, Y + gq[1] * k + dy, k * .3); g.fill(); }
      g.globalAlpha = 1;
    }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += .016; if (b.t > b.l) { bits.splice(i, 1); continue; } b.vy += .16; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.a += b.w; g.save(); g.globalAlpha = Math.min(1, (b.l - b.t) * 3); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, Math.cos(b.a * 2.3)); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66); g.restore(); }
    // độ sáng đi theo số tờ đã thẳng hàng
    const want = L.slots.length ? al / n * .8 : 0; glow += (want - glow) * .09;
    return Math.abs(want - glow) > .004 || hit.some(h => h > .01) || ring.some((v, i) => Math.abs(v - (okAt(i) && !anim ? 1 : 0)) > .02) || bits.length > 0;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!inPlay() || !L || !lay || !spr || document.hidden) return;
    if (anim && now - anim.t0 >= anim.ms) { const a = anim; anim = null; dirty = true; settle(a); }
    if (!dirty && !anim && !(tWin && now - tWin < 3400) && !(tLose && now - tLose < 1400)) return; // đứng yên thì không vẽ lại
    dirty = render(now);
  }
  requestAnimationFrame(frame);

  // ================= CHƠI =================
  function count() { $('left').textContent = left; $('cnt').classList.toggle('low', left <= 3); }
  function move(d) {
    if (st !== 'play' || !L) return;
    if (anim) { queued = d; return; }
    const nx = T.step(L.slots, pos, d); $('hand').hidden = true;
    if (nx.every((v, i) => v === pos[i])) { anim = { t0: performance.now(), ms: 120, d, from: pos.slice(), nil: 1 }; sfx('bump'); return; } // không chốt nào đi được: không tính lượt
    anim = { t0: performance.now(), ms: RM ? 60 : 135, d, from: pos, was: pos.map((v, i) => v === L.goal[i]) }; pos = nx; left--; used++; count(); sfx('slide');
    if (nx.some((v, i) => v === anim.from[i])) sfx('bump');
    const c = $('cnt'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  }
  function settle(a) {
    if (a.nil || st !== 'play') { queued = -1; return; }
    let on = 0; for (let i = 0; i < N(); i++) if (okAt(i)) on++;
    if (on === N()) { queued = -1; return win(); }
    let fresh = false; for (let i = 0; i < N(); i++) if (okAt(i) && !a.was[i]) { hit[i] = 1; fresh = true; } if (fresh) sfx('on', on);
    if (left <= 0) { queued = -1; return lose(); }
    if (queued >= 0) { const d = queued; queued = -1; move(d); }
  }
  function result(t, p, btns) {
    $('rT').textContent = t; $('rP').textContent = p; $('rP').hidden = !p; $('rB').innerHTML = '';
    for (const [lab, fn, alt] of btns) { const b = document.createElement('button'); b.className = 'cb pc' + (alt ? ' alt' : ''); b.textContent = lab; b.onclick = () => { sfx('tap'); fn(); }; $('rB').appendChild(b); }
    $('res').classList.add('on'); const f = $('rB').querySelector('button'); f && f.focus({ preventScroll: true });
  }
  function win() {
    st = 'won'; tWin = performance.now(); sfx('win'); dirty = true; const w = L, tut = L.mode === 'tut', col = A.colors(pal, N()).concat('#fffaf0', '#ffd45e');
    if (!RM) for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 5; bits.push({ x: lay.bx + lay.B / 2, y: lay.by + lay.B / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, a: a, w: (Math.random() - .5) * .3, s: 5 + Math.random() * 8, c: col[i % col.length], t: 0, l: 1.2 + Math.random() }); }
    if (tut) save.tut = Math.max(save.tut, L.lv); else if (L.lv >= save.lv[L.mode]) { save.lv[L.mode] = L.lv + 1; save.pts += PTS[L.mode]; submit(); }
    store();
    setTimeout(() => {
      if (L !== w || st !== 'won') return;
      if (tut) result(L.lv < T.TUT_N ? 'Thẳng hàng!' : 'Học xong rồi!', '', L.lv < T.TUT_N ? [['Tiếp', () => start('tut', w.lv + 1)]] : [['Vào mức Khó', () => start('kho')], ['Về menu', menu, 1]]);
      else result('Thẳng hàng!', used <= w.par ? used + ' lần vuốt, ngắn nhất có thể' : used + ' lần vuốt', [['Màn ' + (w.lv + 1), () => start(w.mode, w.lv + 1)], ['Về menu', menu, 1]]);
    }, RM ? 500 : 1750);
  }
  function lose() {
    st = 'lost'; tLose = performance.now(); sfx('lose'); dirty = true; const w = L;
    setTimeout(() => { if (L !== w || st !== 'lost') return; result('Hết lượt vuốt', '', [['Chơi lại', reset], ['Về menu', menu, 1]]); }, 950);
  }
  function reset() { pos = L.start.slice(); left = L.limit; used = 0; anim = null; queued = -1; tWin = tLose = 0; bits = []; glow = 0; hit = pos.map(() => 0); ring = pos.map(() => 0); st = 'play'; $('res').classList.remove('on'); count(); dirty = true; $('hand').hidden = !(L.mode === 'tut' && L.lv === 1); }
  function show(id) { for (const s of ['menu', 'play']) $(s).classList.toggle('on', s === id); document.body.classList.toggle('m', id === 'menu'); }
  function start(mode, lv) {
    if (busy) return; busy = true; lv = lv || (mode === 'tut' ? Math.min(save.tut + 1, T.TUT_N) : save.lv[mode]); st = 'load'; L = null; spr = null; lay = null;
    pal = A.PAL[mode === 'tut' ? [0, 1, 3][lv - 1] : (lv - 1 + MODES.indexOf(mode) * 3) % A.PAL.length]; css(pal); show('play'); $('res').classList.remove('on'); $('hand').hidden = true;
    $('lv').textContent = mode === 'tut' ? 'Bài ' + lv : 'Màn ' + lv; $('md').textContent = mode === 'tut' ? 'Học chơi' : T.MODES[mode].name; $('left').textContent = ''; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); $('wait').hidden = false;
    const cat = new Promise(ok => setTimeout(() => { try { L = mode === 'tut' ? T.tutorial(lv - 1) : T.level(mode, lv); paintBg(); reset(); layout(); music(true); } finally { $('wait').hidden = true; busy = false; ok(); } }, 40));
    if (window.sceneTransition) sceneTransition.cho(cat);   // đang che màn thì cắt giấy xong mới mở
  }
  function stats() { for (const m of MODES) $('s-' + m).textContent = 'Màn ' + save.lv[m]; $('s-tut').textContent = save.tut >= T.TUT_N ? 'Đã xong' : save.tut + '/' + T.TUT_N; }
  function menu() { st = 'menu'; L = null; css(A.PAL[0]); show('menu'); music(false); stats(); paintBg(); }

  // biểu tượng các lớp giấy lồng nhau trên nút mức khó
  for (const s of document.querySelectorAll('.mb svg[data-n]')) {
    const n = +s.dataset.n, c = A.colors(A.PAL[0], n); let h = ''; s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true');
    for (let i = 0; i <= n; i++) { const R = 22 - i * 16 / n, p = []; for (let j = 0; j < 40; j++) { const a = j / 40 * 6.2832, r = R * (1 + (i ? .05 : 0) * Math.cos((6 + i) * a + i)); p.push((24 + Math.cos(a) * r).toFixed(1) + ' ' + (24 + Math.sin(a) * r).toFixed(1)); } h += `<path d="M${p.join('L')}z" fill="${i === n ? '#fff1c4' : c[i]}" stroke="rgba(255,255,255,.45)" stroke-width=".8"/>`; }
    s.innerHTML = h;
  }
  for (const b of document.querySelectorAll('.mb')) b.onclick = () => { sfx('tap'); const f = () => start(b.dataset.m); window.sceneTransition ? sceneTransition(f) : f(); };
  window.sceneMuted = () => !save.snd;
  $('back').onclick = () => { sfx('tap'); menu(); };
  $('again').onclick = () => { if (L && (st === 'play' || st === 'lost')) { sfx('tap'); reset(); } };
  $('help').onclick = () => { sfx('tap'); $('modal').classList.add('on'); $('ok').focus({ preventScroll: true }); };
  $('ok').onclick = () => { sfx('tap'); $('modal').classList.remove('on'); };
  $('modal').onclick = e => { if (e.target === $('modal')) $('modal').classList.remove('on'); };

  // vuốt ở bất kỳ đâu trên màn chơi, mỗi lần chạm một cú vuốt
  let sw = null;
  $('play').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sw = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => {
    if (!sw || e.pointerId !== sw.id) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y, ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.max(ax, ay) < 22 || Math.abs(ax - ay) < 6) return; sw = null; move(ax > ay ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3));
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (sw && e.pointerId === sw.id) sw = null; });
  const KEY = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3, d: 0, s: 1, a: 2, w: 3, D: 0, S: 1, A: 2, W: 3 };
  addEventListener('keydown', e => {
    if ($('modal').classList.contains('on')) { if (e.key === 'Escape') $('modal').classList.remove('on'); return; }
    if (!inPlay()) return; if (e.key in KEY) { e.preventDefault(); if (!e.repeat) move(KEY[e.key]); } else if (e.key === 'r' || e.key === 'R') $('again').onclick(); else if (e.key === 'Escape') menu();
  });
  let rz = 0; new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { paintBg(); if (inPlay() && L) layout(); }); }).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!inPlay()) paintBg(); });
  css(A.PAL[0]); stats(); paintBg(); submit();
  window.__tl = { start, move, menu, reset, get L() { return L; }, get st() { return st; }, get pos() { return pos; }, get left() { return left; }, get anim() { return anim; }, get lay() { return lay; }, set left(v) { left = v; count(); } };
})();
