/* Nhịp điệu âm nhạc: luật chơi và ban nhạc.
 * Một vòng = 6 phách. Phách 0 → 4: bấm chuỗi mũi tên; đúng phách 4 (vạch vàng, 80% thanh): bấm Điểm nhấn; quá phách 5 là hụt.
 * Nhạc và thanh chạy cùng một đồng hồ (đồng hồ của Web Audio), nên vạch vàng luôn rơi đúng tiếng trống. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const DIRS = ['up', 'down', 'left', 'right'], ICON = { up: '↑', down: '↓', left: '←', right: '→' }, NGUOC = { up: 'down', down: 'up', left: 'right', right: 'left' };
  const VONG = 6, NHAN = 4, HET = 5, THOI_GIAN = 120, KY_LUC = 'musicgame_best';
  const kep = (v, a, b) => Math.max(a, Math.min(b, v));
  const phachPhut = lv => Math.min(72 + (lv - 1) * 4, 168);
  const soNot = lv => Math.min(3 + Math.floor((lv - 1) / 6), 8);

  // ---------- Đồng hồ & ban nhạc ----------
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = AC ? new AC() : null;
  let ra = null, on = null, lech = -performance.now() / 1000;
  if (ac) {
    ra = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .8; ra.connect(g); g.connect(ac.destination);
    on = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate); const d = on.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const chay = () => ac && ac.state === 'running';
  function gio() {   // giờ của nhạc, làm mượt bằng performance.now vì currentTime nhảy từng nấc
    const p = performance.now() / 1000;
    if (chay()) { const d = ac.currentTime - p; lech = Math.abs(d - lech) > .1 ? d : lech + (d - lech) * .05; }
    return p + lech;
  }
  const tre = () => ac ? kep(ac.outputLatency || ac.baseLatency || 0, 0, .25) : 0;   // tai nghe không dây nghe trễ hơn
  const nghe = () => gio() - tre();                                                  // giờ mà tai đang nghe thấy
  function tieng(f, t, d, type, vol, den) {
    if (!chay()) return;
    t = Math.max(t, ac.currentTime); const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (den) o.frequency.exponentialRampToValueAtTime(den, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ra); o.start(t); o.stop(t + d + .02);
  }
  function xi(t, d, vol, tan, loai) {
    if (!chay()) return;
    t = Math.max(t, ac.currentTime); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = on; f.type = loai || 'highpass'; f.frequency.value = tan; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(ra); s.start(t, Math.random() * .1, d + .02);
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // mỗi vòng hai hợp âm: phách 0-3 và phách 4-5 (đúng lúc Điểm nhấn thì hợp âm đổi)
  const HOP = { Am: [57, 60, 64], F: [53, 57, 60], C: [48, 52, 55], G: [55, 59, 62], Dm: [50, 53, 57] };
  const DI = [['Am', 'F'], ['C', 'G'], ['F', 'C'], ['Dm', 'G']];
  const CAU = [[0, 2, 1, 2], [2, 1, 0, 1], [1, 2, 0, 2], [0, 1, 2, 1]];
  const hopCua = (v, nua) => HOP[DI[v % 4][nua >= 8 ? 1 : 0]];
  // phát một nửa phách (0..11) của vòng, theo số nhạc cụ đang có
  function danh(v, nua, t, spb) {
    const h = hopCua(v, nua), n = S.tang, chan = nua % 2 === 0;
    if (chan) { tieng(150, t, .2, 'sine', nua === 8 ? .75 : .5, 42); }                           // 1. trống
    if (n >= 2) { xi(t, .05, chan ? .07 : .12, 7000); if (nua % 4 === 2) xi(t, .16, .26, 1500, 'bandpass'); }   // 2. gõ nhịp
    if (n >= 3 && nua % 4 !== 1) tieng(hz(h[nua % 4 === 3 ? 2 : 0] - 12), t, spb * .45, 'triangle', .3);        // 3. trầm
    if (n >= 4) tieng(hz(h[nua % 3] + 12), t, spb * .4, 'square', .03);                                        // 4. đàn rải
    if (n >= 5 && (nua >= 8 || nua % 4 === 0)) tieng(hz(h[CAU[v % 4][nua % 4]] + 24), t, spb * .8, 'sine', .11);   // 5. giai điệu
    if (nua === 0 || nua === 8) h.forEach(m => tieng(hz(m + 12), t, spb * (nua ? 1.9 : 3.6), 'sine', .035));    // nền hợp âm
  }
  function xepNhac() {
    if (!S.chay || !chay()) return;
    const toi = ac.currentTime + .16;
    for (let k = 0; k < 40; k++) {
      const v = S.nua >= VONG * 2 ? S.sau : S.nhac;
      if (!v) return;
      if (v === S.sau) { S.nhac = S.sau; S.sau = null; S.nua = 0; }
      const t = S.nhac.t0 + S.nua * S.nhac.spb / 2;
      if (t > toi) return;
      if (t > ac.currentTime - .08) danh(S.nhac.so, S.nua, t, S.nhac.spb);
      S.nua++;
    }
  }
  const HIEU = {
    not(dir, trung) {   // mũi tên là một nốt trong hợp âm đang vang, bấm đúng nhịp thì ngân thêm quãng tám
      const h = hopCua(S.vong.so, 0), m = { left: h[0], down: h[1], right: h[2], up: h[0] + 12 }[dir] + 24, t = ac ? ac.currentTime : 0;
      tieng(hz(m), t, trung ? .5 : .2, 'triangle', trung ? .24 : .14); if (trung) tieng(hz(m + 12), t, .6, 'sine', .1);
    },
    nhan(loai) {
      const t = ac ? ac.currentTime : 0, h = hopCua(S.vong.so, 8);
      if (loai === 'bad') return tieng(180, t, .22, 'sawtooth', .1, 70);
      h.concat(h[0] + 12).forEach((m, i) => tieng(hz(m + 12), t + i * .018, .7, 'triangle', loai === 'perfect' ? .16 : .1));
      if (loai === 'perfect') xi(t, .38, .22, 5000);
    },
    hut() { tieng(220, ac ? ac.currentTime : 0, .35, 'sawtooth', .12, 60); },
    sai() { tieng(130, ac ? ac.currentTime : 0, .14, 'square', .08, 90); },
    dem(cao) { tieng(cao ? 1320 : 880, ac ? ac.currentTime : 0, .12, 'triangle', .22); },
    xong() { [57, 60, 64, 69, 72].forEach((m, i) => tieng(hz(m + 12), (ac ? ac.currentTime : 0) + i * .11, .6, 'triangle', .16)); }
  };

  // ---------- Trạng thái ----------
  const S = { chay: false, tang: 1 };
  let raf = 0, henPhanHoi = 0;
  const kyLuc = () => { try { return +localStorage.getItem(KY_LUC) || 0; } catch (e) { return 0; } };
  const so = n => n.toLocaleString('vi-VN');

  function taoChuoi(lv) {
    const n = soNot(lv), dirs = [];
    for (let i = 0; i < n; i++) {
      let d, k = 0;
      do d = DIRS[Math.floor(Math.random() * 4)]; while (++k < 20 && ((dirs[i - 1] === d && dirs[i - 2] === d) || dirs.filter(x => x === d).length >= Math.ceil(n / 2)));
      dirs.push(d);
    }
    const dacBiet = lv > 1 && lv % 5 === 0 ? (n >= 4 ? 3 + Math.floor(Math.random() * (n - 3)) : n - 1) : -1;
    return dirs.map((dir, i) => ({ dir, loai: i === dacBiet ? (Math.random() < .5 ? 'red' : 'question') : 'blue', lo: false }));
  }
  function loNot() {   // nốt vàng lộ hướng khi còn cách một nốt
    for (const i of [S.i, S.i + 1]) if (S.chuoi[i] && S.chuoi[i].loai === 'question') S.chuoi[i].lo = true;
  }
  function veBang(moi) {
    const b = $('rhythmBoard');
    b.innerHTML = S.chuoi.map((n, i) => `<div class="board-note ${n.loai}${i < S.i ? ' done' : ''}${i === S.i ? ' current' : ''}">${n.loai === 'question' && !n.lo ? '?' : ICON[n.dir]}</div>`).join('');
    $('actionBtn').classList.toggle('emphasis', S.i >= S.chuoi.length && !S.xet);
    if (moi) { b.classList.remove('shine'); void b.offsetWidth; b.classList.add('shine'); }
  }
  function veHUD() {
    $('scoreDisplay').textContent = so(S.diem); $('levelDisplay').textContent = S.lv; $('comboDisplay').textContent = S.combo;
    $('bpm').textContent = phachPhut(S.lv);
    document.querySelectorAll('#tang .cot').forEach((c, i) => c.classList.toggle('co', i < S.tang));
  }
  function veGio() {
    const t = Math.ceil(S.con), el = $('timerDisplay');
    el.lastChild.textContent = ' ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); el.classList.toggle('urgent', t <= 10);
  }
  function phanHoi(chu, cls, phu) {
    const el = $('feedbackEl'); clearTimeout(henPhanHoi);
    el.innerHTML = chu + (phu ? `<small>${phu}</small>` : ''); el.className = 'feedback'; void el.offsetWidth; el.className = 'feedback ' + cls + ' show';
    henPhanHoi = setTimeout(() => { el.className = 'feedback'; }, 850);
  }

  // ---------- Vòng chơi ----------
  function vaoVong(v) {
    S.vong = v; S.lv = v.lv; S.max = Math.max(S.max, S.lv); S.xet = false; S.khoa = 0; S.i = 0; S.dung = null; S.trungNhip = 0;
    S.chuoi = taoChuoi(S.lv); loNot(); veBang(true); veHUD();
  }
  function chot(lv) { S.xet = true; S.sau = { t0: S.vong.t0 + VONG * S.vong.spb, spb: 60 / phachPhut(lv), lv, so: S.vong.so + 1 }; S.ke = S.sau; $('actionBtn').classList.remove('emphasis'); }
  const phach = () => (nghe() - S.vong.t0) / S.vong.spb;

  function hut() {
    S.hutLien++; S.hut++; S.combo = 0; S.tang = Math.max(1, S.tang - 1); HIEU.hut();
    const cham = S.hutLien >= 2 && S.lv > 1, lv = cham ? Math.max(1, S.lv - 2) : S.lv;
    if (S.hutLien >= 2) S.hutLien = 0;
    phanHoi('HỤT', 'miss', cham ? 'Nhạc chậm lại' : ''); chot(lv); veHUD();
  }
  function bamHuong(d) {
    if (!S.chay || S.xet || S.i >= S.chuoi.length || nghe() < S.khoa || phach() < -.3) return;
    const n = S.chuoi[S.i], can = n.loai === 'red' ? NGUOC[n.dir] : n.dir;
    if (d !== can) {
      const el = $('rhythmBoard').children[S.i]; if (el) el.classList.add('miss-shake');
      HIEU.sai(); S.sai++; S.combo = 0; S.khoa = nghe() + .35; S.trungNhip = 0; veHUD();
      const v = S.vong; setTimeout(() => { if (S.vong === v && !S.xet && S.chay) { S.i = 0; S.chuoi.forEach(x => x.lo = false); loNot(); veBang(); } }, 350);
      return;
    }
    const p = phach() * 2, trung = Math.abs(p - Math.round(p)) * S.vong.spb / 2 <= .055;
    HIEU.not(d, trung); S.i++; S.combo++; S.combomax = Math.max(S.combomax, S.combo); S.dungNot++;
    if (trung) { S.trungNhip++; S.nhip++; S.diem += 10; }
    loNot(); veBang(); veHUD();
    if (trung) { const el = $('rhythmBoard').children[S.i - 1]; if (el) el.classList.add('nhip'); }
  }
  function bamNhan() {
    if (!S.chay || S.xet || S.i < S.chuoi.length || nghe() < S.khoa) return;
    const p = phach(), lech = Math.abs(p - NHAN) * S.vong.spb, spb = S.vong.spb;
    const loai = lech <= kep(.1 * spb, .06, .09) ? 'perfect' : lech <= kep(.4 * spb, .15, .3) ? 'good' : 'bad';
    const goc = { perfect: 100, good: 60, bad: 10 }[loai];
    const them = Math.round((goc + S.lv * 5) * (1 + Math.min(S.combo, 50) / 50));
    S.dung = p; S.diem += them; S.dem[loai]++; HIEU.nhan(loai);
    if (loai === 'bad') { S.combo = 0; S.tang = Math.max(1, S.tang - 1); } else { S.hutLien = 0; S.tang = Math.min(5, S.tang + 1); }
    chot(loai === 'bad' ? S.lv : S.lv + 1); veHUD();
    phanHoi({ perfect: 'TUYỆT', good: 'TỐT', bad: p < NHAN ? 'SỚM' : 'MUỘN' }[loai], loai, '+' + so(them));
  }

  function khung() {
    raf = requestAnimationFrame(khung);
    const t = nghe(), dt = kep(t - S.truoc, 0, .25); S.truoc = t;
    if (S.demNguoc) {
      const k = Math.floor((S.vong.t0 - t) / S.vong.spb) + 1;
      if (k !== S.dn) { S.dn = k; const n = $('countdownNum'); if (k > 0) { n.textContent = k; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; HIEU.dem(); } else { HIEU.dem(true); S.demNguoc = false; $('countdownOverlay').classList.add('hidden'); } }
    } else {
      S.con -= dt; if (S.con <= 0) { S.con = 0; veGio(); return ketThuc(); }
      veGio();
    }
    let p = phach();
    if (!S.xet && p >= HET) hut();
    if (S.xet && p >= VONG) { const v = S.ke; if (p > VONG + 1.5) { v.t0 = gio() + .05; } vaoVong(v); p = phach(); }
    const thanh = kep((S.dung == null ? p : S.dung) / NHAN * 80, 0, 100);
    $('speedBar').style.transform = `scaleX(${thanh / 100})`; $('dauBar').style.left = thanh + '%';
    const dap = 1 - ((p % 1) + 1) % 1; document.documentElement.style.setProperty('--dap', (dap * dap).toFixed(3));
    document.querySelectorAll('#tang .cot i').forEach((c, i) => {
      const nhay = [dap, 1 - (((p * 2) % 1) + 1) % 1, Math.abs(Math.sin(p * Math.PI)), Math.abs(Math.sin(p * 4 + i)), .5 + .5 * Math.sin(p * 2.1)][i];
      c.style.transform = `scaleY(${i < S.tang ? .3 + .7 * nhay : .08})`;
    });
  }

  async function batDau() {
    if (S.vao) return; S.vao = true;
    if (ac && ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise(r => setTimeout(r, 500))]);
    S.vao = false; cancelAnimationFrame(raf);
    Object.assign(S, { chay: true, diem: 0, combo: 0, combomax: 0, max: 1, dungNot: 0, nhip: 0, hut: 0, sai: 0, hutLien: 0, tang: 1, con: THOI_GIAN, demNguoc: true, dn: -1, nua: 0, sau: null, ke: null, dem: { perfect: 0, good: 0, bad: 0 } });
    const spb = 60 / phachPhut(1), v = { t0: gio() + .15 + 3 * spb, spb, lv: 1, so: 0 };
    S.nhac = v; S.truoc = nghe(); vaoVong(v); veGio();
    $('startScreen').classList.add('hidden'); $('overScreen').classList.add('hidden'); $('gameScreen').classList.remove('hidden'); $('countdownOverlay').classList.remove('hidden'); $('countdownNum').textContent = '';
    khung();
  }
  function ketThuc() {
    S.chay = false; cancelAnimationFrame(raf); HIEU.xong();
    const cu = kyLuc(), moi = S.diem > cu;
    if (moi) try { localStorage.setItem(KY_LUC, S.diem); } catch (e) {}
    if (window.Scores && S.diem > 0) Scores.submit('musicgame', S.diem, undefined, { lv: S.max });
    $('gameScreen').classList.add('hidden'); $('overScreen').classList.remove('hidden');
    $('oDiem').textContent = so(S.diem);
    $('oKyLuc').textContent = moi ? 'Kỷ lục mới!' : 'Kỷ lục: ' + so(Math.max(cu, S.diem)); $('oKyLuc').classList.toggle('moi', moi);
    $('overStats').innerHTML = [['Cấp cao nhất', S.max], ['Combo dài nhất', S.combomax], ['Điểm nhấn tuyệt', S.dem.perfect], ['Điểm nhấn tốt', S.dem.good],
      ['Nốt đúng nhịp', S.dungNot ? Math.round(S.nhip / S.dungNot * 100) + '%' : '0%'], ['Hụt', S.hut]].map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join('');
    veKyLuc();
  }
  function veKyLuc() { const k = kyLuc(); $('mKyLuc').textContent = k ? 'Kỷ lục: ' + so(k) : ''; }

  // ---------- Điều khiển ----------
  $('btnStart').addEventListener('click', batDau); $('btnRestart').addEventListener('click', batDau);
  const bam = (el, f) => el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('active'); setTimeout(() => el.classList.remove('active'), 90); f(); });
  bam($('actionBtn'), bamNhan);
  DIRS.forEach(d => bam($('dp' + d[0].toUpperCase() + d.slice(1)), () => bamHuong(d)));
  document.addEventListener('keydown', e => {
    if (e.repeat || !S.chay) return;
    const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }[e.key];
    if (m) { e.preventDefault(); bamHuong(m); } else if (e.key === ' ') { e.preventDefault(); bamNhan(); }
  });
  // rời trang: nhạc và ván cùng dừng, quay lại thì chạy tiếp đúng chỗ
  document.addEventListener('visibilitychange', () => {
    if (!ac || !S.chay) return;
    if (document.hidden) { S.dungLuc = gio(); cancelAnimationFrame(raf); ac.suspend(); }
    else ac.resume().catch(() => {}).then(() => { if (!S.chay) return; lech = S.dungLuc - performance.now() / 1000; S.truoc = nghe(); cancelAnimationFrame(raf); khung(); });
  });
  setInterval(xepNhac, 30);
  veKyLuc();
  window.__nhip = { S, phach, bamHuong, bamNhan, gio, nghe };   // cho kiểm thử
})();
