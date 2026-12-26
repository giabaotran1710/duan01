/* Đại bác vũ trụ: vòng chơi, điều khiển, điểm, tiếng và vẽ từng khung. Luật nằm ở dbv-luat.js, hình ở dbv-ve.js. */
(() => {
'use strict';
const D = DBV, { Troi, Ve, nap, nuong, HANH } = DBVVe;
const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const TINH = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAU = Math.PI * 2;

let VW = 0, VH = 0, DPR = 1, w = null;      // w: màn đang chơi (toạ độ riêng, giữ nguyên khi xoay máy)
const v = { VW: 0, VH: 0, DPR: 1, s: 1, x: 0, y: 0 };
function khungNhin() {
  v.VW = VW; v.VH = VH; v.DPR = DPR;
  v.s = Math.min(VW / w.W, VH / w.H); v.x = (VW - w.W * v.s) / 2; v.y = VH - w.H * v.s;
}
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2); VW = innerWidth; VH = innerHeight;
  canvas.width = Math.round(VW * DPR); canvas.height = Math.round(VH * DPR);
  canvas.style.width = VW + 'px'; canvas.style.height = VH + 'px';
  if (!w || state === 'menu') canhMenu(); else khungNhin();
  for (const o of w.walls) o.anh = null;
}
addEventListener('resize', resize);

let state = 'menu', elapsed = 0, stateTimer = 0, shake = 0, overlayShown = false, du = 0;
let score = 0, best = Number(localStorage.getItem('dbvt_best6') || 0), bestDiff = Number(localStorage.getItem('dbvt_maxdiff6') || 0);
let level = 1, ammo = 2, maxAmmo = 2, difficulty = 0;
const cannon = { angle: -0.7, power: 0, giat: 0 };
let ball = null, vet = [], vetCu = null, nuotAnh = null, nghi = 0;
let particles = [], shockwaves = [], seo = [], mep = [];
let aiming = false, aimX = 0, aimY = 0, traj = null;

/* ===== chuyển cảnh ===== */
const tr = { active: false, type: 'iris', mode: 'closing', progress: 0, duration: 0.4, callback: null };
function transitionTo(sau, o = {}) {
  if (tr.active) return;
  aiming = false; traj = null;
  Object.assign(tr, { active: true, type: o.type || 'iris', mode: 'closing', progress: 0, duration: o.closeDur || 0.35 });
  tr.callback = () => { sau(); tr.mode = 'opening'; tr.progress = 0; tr.duration = o.openDur || 0.4; tr.callback = null; };
}
function updateTransition(dt) {
  if (!tr.active) return;
  tr.progress += dt / tr.duration;
  if (tr.progress >= 1) { if (tr.mode === 'closing' && tr.callback) tr.callback(); else if (tr.mode === 'opening') tr.active = false; }
}
const em = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const bat = t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
function drawTransition() {
  if (!tr.active) return;
  const q = Math.min(tr.progress, 1), p = em(q), dong = tr.mode === 'closing';
  if (tr.type === 'iris') {
    const m = Math.hypot(VW, VH) / 2 + 60, r = Math.max(0, dong ? m * (1 - p) : m * p);
    ctx.fillStyle = '#05060c'; ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.arc(VW / 2, VH / 2, r, 0, TAU, true); ctx.fill('evenodd');
    if (r > 2) { ctx.strokeStyle = `rgba(255,180,100,${0.4 * Math.sin(q * Math.PI)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(VW / 2, VH / 2, r, 0, TAU); ctx.stroke(); }
  } else { ctx.fillStyle = `rgba(5,6,12,${dong ? p : 1 - p})`; ctx.fillRect(0, 0, VW, VH); }
}

/* ===== tiếng ===== */
let audioCtx = null;
function initAudio() { if (audioCtx) return; try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; } }
function beep(freq, dur, type, vol, toi) {
  if (!audioCtx || audioCtx.state === 'suspended') return;
  const t = audioCtx.currentTime, o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, toi || freq * 0.5), t + dur);
  g.gain.setValueAtTime(vol || 0.07, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + dur + 0.02);
}

/* ===== bảng, số ===== */
const overlay = $('overlay'), menuScreen = $('menuScreen'), overScreen = $('overScreen'), hud = $('hud');
function updateHUD() {
  $('scoreVal').textContent = score; $('levelVal').textContent = level; $('ammoVal').textContent = ammo; $('diffVal').textContent = difficulty.toFixed(1);
  $('ammoVal').classList.toggle('low', ammo <= 1 && state === 'aiming');
}

/* ===== màn ===== */
let tho = null, sanCo = null;
try { tho = new Worker('daibacvutru/dbv-tho.js?v=20261226a'); tho.onmessage = e => { sanCo = e.data; }; tho.onerror = () => { tho = null; }; } catch (e) { tho = null; }
function layMan(n) {
  const c = sanCo; sanCo = null;
  return c && c.w && c.n === n && c.W === VW && c.H === VH ? c.w : D.taoMan(n, VW, VH);
}
function canhMenu() {   // cảnh sau bảng giới thiệu
  w = D.taoTheGioi(VW, VH); const ng = VW > VH;
  w.bodies = [D.vatThe(w, 'khi', VW * (ng ? .86 : .80), w.gy * (ng ? .30 : .20)), D.vatThe(w, 'bien', VW * (ng ? .14 : .16), w.gy * (ng ? .34 : .42)), D.vatThe(w, 'lo', VW * (ng ? .76 : .74), w.gy * (ng ? .80 : .80))];
  khungNhin();
}
function startGame() {
  if (tr.active) return;
  initAudio(); if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  overlay.classList.add('hidden');
  transitionTo(() => {
    score = 0; level = window.DBV_MAN || 1; startLevel();   // DBV_MAN: bản chơi thử cho vào thẳng màn sau
    menuScreen.classList.add('hidden'); overScreen.classList.add('hidden'); hud.classList.remove('hidden');
  }, { type: 'iris', closeDur: 0.5, openDur: 0.5 });
}
function startLevel() {
  w = layMan(level); khungNhin();
  w.bodies.forEach((b, i) => { b.dau = (level * .37 + i * .29) % 1; });
  w.targets.forEach((t, i) => { t.nhip = i * 1.7; });
  Object.assign(cannon, { angle: -0.7, power: 0, giat: 0 });
  state = 'aiming'; stateTimer = 0; overlayShown = false; aiming = false; traj = null; ball = null; vet = []; vetCu = null; nuotAnh = null; nghi = 0;
  particles = []; shockwaves = []; seo = []; mep = [];
  maxAmmo = ammo = w.maxAmmo; difficulty = w.difficulty;
  if (difficulty > bestDiff) { bestDiff = difficulty; localStorage.setItem('dbvt_maxdiff6', bestDiff); }
  updateHUD();
  if (tho) tho.postMessage({ n: level + 1, W: VW, H: VH });
}

/* ===== bắn ===== */
function fire() {
  if (tr.active || state !== 'aiming' || ammo <= 0) return;
  ball = D.phongDan(w, cannon.angle, cannon.power);
  vet = [[ball.x, ball.y]]; ammo--; state = 'flying'; cannon.giat = 1; updateHUD();
  burst(ball.x, ball.y, 18, 320, 40); rung(4, 10); beep(200, 0.18, 'sawtooth', 0.09);
}
function rung(them, tran) { shake = Math.min(shake + them, tran); }
const mult = () => 1 + difficulty * 0.03;
function bao(ten, t) {
  if (ten === 'ha') {
    if (t.type === 'swing') for (let i = 0; i < 5; i++) burst(t.pivotX + (t.x - t.pivotX) * i / 5, t.pivotY + (t.y - t.pivotY) * i / 5, i ? 2 : 10, 150, 270);
    if (t.type === 'bomb') score += Math.round(150 * mult());
    else {
      score += Math.round(100 * mult()); burst(t.x, t.y, 24, 420, t.hue); song(t.x, t.y, t.r * .5, t.r * 4, t.hue);
      rung(4, 12); beep(360 + Math.random() * 220, 0.12, 'triangle', 0.07);
    }
  } else if (ten === 'bom') {
    burst(t.x, t.y, 50, 560, 30); shockwaves.push({ x: t.x, y: t.y, r: 10, maxR: t.blastRadius, life: 1, hue: 30, blast: true });
    rung(16, 22); beep(80, 0.32, 'sawtooth', 0.12);
  } else if (ten === 'lay') { score += Math.round(80 * mult()); burst(t.x, t.y, 12, 320, t.hue); }
  else if (ten === 'nay') { burst(t.x, t.y, 6, 160, 200); beep(240, 0.06, 'square', 0.03); }
  else if (ten === 'khien') { burst(t.x, t.y, 10, 280, 210); song(t.x, t.y, 3, 28, 210); beep(520, 0.09, 'square', 0.06); }
  updateHUD();
}
function song(x, y, r, maxR, hue) { shockwaves.push({ x, y, r, maxR, life: 1, hue }); }
function ketThucDan(e) {
  const o = ball; vetCu = vet; vet = []; ball = null; nghi = 0.32;
  if (e === 'nuot') { nuotAnh = { b: o.dung, a: Math.atan2(o.y - o.dung.y, o.x - o.dung.x), t: 0 }; nghi = 0.75; beep(420, 0.7, 'sine', 0.1, 32); }
  else if (e === 'dam') {
    const b = o.dung, a = Math.atan2(o.y - b.y, o.x - b.x), x = b.x + Math.cos(a) * b.r, y = b.y + Math.sin(a) * b.r;
    seo.push({ x, y, a, t: 0, r: 9 * w.k }); burst(x, y, 26, 300, 26, a); song(x, y, 4, 46 * w.k, 26); rung(7, 14); beep(95, 0.3, 'sawtooth', 0.1);
  } else if (e === 'dat') { burst(o.x, w.gy, 20, 260, 280, -Math.PI / 2); song(o.x, w.gy, 3, 34 * w.k, 270); rung(5, 12); beep(110, 0.22, 'triangle', 0.1); }
  else if (e === 'xa') mep.push({ x: Math.max(12, Math.min(w.W - 12, o.x)), y: Math.max(12, o.y), a: Math.atan2(o.vy, o.vx), t: 0 });
  else { burst(o.x, o.y, 16, 240, 40); beep(180, 0.15, 'triangle', 0.06); }
}
function xongPhat() {
  if (w.targets.every(t => t.hit)) {
    score += Math.round((300 + level * 150 + ammo * 200) * (1 + difficulty * 0.02)); updateHUD(); state = 'win'; stateTimer = 0;
    beep(880, 0.22, 'sine', 0.08); setTimeout(() => beep(1320, 0.25, 'sine', 0.08), 110); setTimeout(() => beep(1760, 0.3, 'sine', 0.08), 240);
  } else if (ammo <= 0) {
    state = 'over'; stateTimer = 0; overlayShown = false;
    if (score > best) { best = score; localStorage.setItem('dbvt_best6', best); }
    if (window.Scores) Scores.submit('daibacvutru', Math.floor(score));
    beep(150, 0.5, 'sawtooth', 0.1); setTimeout(() => beep(80, 0.6, 'sine', 0.1), 100);
  } else { state = 'aiming'; updateHUD(); if (giu) { aiming = true; updateAim(); } }
}
function showOverlay() {
  $('finalScore').textContent = score; $('bestScore').textContent = 'Kỷ lục: ' + best; $('levelReached').textContent = 'Đạt màn: ' + level;
  $('maxDiff').textContent = 'Độ khó cao nhất: ' + bestDiff.toFixed(1); $('overTitle').textContent = 'HẾT ĐẠN';
  menuScreen.classList.add('hidden'); overScreen.classList.remove('hidden'); overlay.classList.remove('hidden'); hud.classList.add('hidden');
}

/* ===== ngắm: kéo từ khẩu pháo, hướng kéo là hướng bắn, kéo xa là bắn mạnh ===== */
let giu = false;
function updateAim() {
  const x = (aimX - v.x) / v.s - w.px, y = (aimY - v.y) / v.s - w.py;
  cannon.angle = Math.max(D.GOC_MIN, Math.min(D.GOC_MAX, Math.atan2(y, x)));
  cannon.power = Math.min(Math.hypot(x, y) / keoMax(), 1);
}
function keoMax() { return Math.min(300 * Math.max(1, w.k), w.py * .92, Math.hypot(w.W - w.px, w.py) * .8); }
/* chỉ tính đoạn đầu của đường bay, cùng phép tính với viên đạn thật */
function duongNgam() {
  const o = D.phongDan(w, cannon.angle, cannon.power), dai = D.tamNgam(level) * w.S, pts = []; let L = 0, trung = null, ket = '';
  for (let i = 0; i < 2000 && L < dai; i++) {
    const x = o.x, y = o.y; ket = D.buocBay(w, o); L += Math.hypot(o.x - x, o.y - y); pts.push([o.x, o.y, L / dai]);
    if (ket) break;
    for (const t of w.targets) if (!t.hit && Math.hypot(o.x - t.x, o.y - t.y) < t.r + w.br) { trung = { t, che: t.type === 'shield' && D.khienChe(t, o.x, o.y) }; break; }
    if (trung) break;
  }
  return { pts, trung, ket };
}
canvas.addEventListener('pointerdown', e => {
  giu = true; aimX = e.clientX; aimY = e.clientY;
  if (tr.active || state !== 'aiming' || ammo <= 0) return;
  try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
  aiming = true; updateAim();
});
canvas.addEventListener('pointermove', e => { aimX = e.clientX; aimY = e.clientY; if (aiming && !tr.active) updateAim(); });
function tha(e) {
  giu = false; if (!aiming) return; aiming = false; traj = null;
  if (e.type === 'pointerup' && state === 'aiming' && !tr.active && cannon.power > 0.08) fire();
}
canvas.addEventListener('pointerup', tha); canvas.addEventListener('pointercancel', tha);
$('startBtn').addEventListener('click', startGame); $('retryBtn').addEventListener('click', startGame);

/* ===== cập nhật ===== */
function nhip() {
  D.buocCanh(w); D.buocCho(w, bao);
  if (state === 'flying' && ball) {
    const e = D.buocDan(w, ball, bao);
    if (ball.t * 240 % 3 < 1) vet.push([ball.x, ball.y]);
    if (e) { vet.push([ball.x, ball.y]); ketThucDan(e); }
    else if (w.targets.every(t => t.hit) && !(w.cho && w.cho.length)) { ball.xongT = (ball.xongT || 0) + D.NHIP; if (ball.xongT > .45) ketThucDan('xong'); }
  } else if (state === 'flying' && (nghi -= D.NHIP) <= 0 && !(w.cho && w.cho.length)) xongPhat();
}
function update(dt) {
  elapsed += dt;
  if (tr.active) { updateTransition(dt); return; }
  if (shake > 0) shake = Math.max(0, shake - dt * 70);
  cannon.giat = Math.max(0, cannon.giat - dt * 5);
  if (state === 'menu') { cannon.angle = -0.7 + Math.sin(elapsed * 0.6) * 0.35; cannon.power = 0.45 + Math.sin(elapsed * 1.2) * 0.3; }
  du += dt; while (du >= D.NHIP) { du -= D.NHIP; nhip(); }
  if (nuotAnh && (nuotAnh.t += dt / .7) > 1) nuotAnh = null;
  for (const s of seo) s.t += dt; seo = seo.filter(s => s.t < 3); for (const s of mep) s.t += dt; mep = mep.filter(s => s.t < 1.2);
  /* mảnh vỡ và bia văng cũng bị hành tinh hút */
  for (const t of w.targets) if (t.hit && !t.tan) {
    D.giaToc(w, t.x, t.y); t.vx = (t.vx + D.G.x * dt) * (1 - dt * .3); t.vy = (t.vy + D.G.y * dt) * (1 - dt * .3); t.x += t.vx * dt; t.y += t.vy * dt; t.rot += t.rotSpeed * dt;
    t.troi = (t.troi || 0) + dt;
    const b = w.bodies.find(b => Math.hypot(b.x - t.x, b.y - t.y) < b.r);
    if (b) { if (b.bac < 4) { burst(t.x, t.y, 12, 200, t.hue); seo.push({ x: t.x, y: t.y, t: .8, r: 6 * w.k }); } t.tan = true; }
    else if (t.y > w.gy - 4) { burst(t.x, w.gy, 10, 180, t.hue, -Math.PI / 2); t.tan = true; }
    else if (t.troi > 2.6) t.tan = true;
  }
  for (let i = particles.length; i--;) {
    const p = particles[i]; if ((p.life -= dt) <= 0) { particles.splice(i, 1); continue; }
    D.giaToc(w, p.x, p.y); p.vx = (p.vx + D.G.x * dt * .6) * (1 - dt * 1.6); p.vy = (p.vy + D.G.y * dt * .6) * (1 - dt * 1.6); p.x += p.vx * dt; p.y += p.vy * dt;
  }
  for (let i = shockwaves.length; i--;) { const s = shockwaves[i]; if ((s.life -= dt * (s.blast ? 1.5 : 3.2)) <= 0) { shockwaves.splice(i, 1); continue; } s.r += (s.maxR - s.r) * Math.min(1, dt * 9); }
  if (state === 'win') { stateTimer += dt; if (stateTimer > 1.4 && !tr.active && (!tho || sanCo || stateTimer > 5)) transitionTo(() => { level++; startLevel(); }, { type: 'fade', closeDur: 0.35, openDur: 0.4 }); }
  if (state === 'over') { stateTimer += dt; if (!overlayShown && stateTimer > 0.85 && !tr.active) { overlayShown = true; transitionTo(showOverlay, { type: 'fade', closeDur: 0.4, openDur: 0.45 }); } }
}
function burst(x, y, n, vmax, hue, huong) {
  for (let i = 0; i < n && particles.length < 260; i++) {
    const a = huong === undefined ? Math.random() * TAU : huong + (Math.random() - .5) * 2.4, s = 50 + Math.random() * vmax;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .4 + Math.random() * .7, size: 1.4 + Math.random() * 2.4, hue: hue === undefined ? 40 : hue });
  }
}

/* ===== vẽ ===== */
const nuongSan = {};
function veHanhTinh2D() {   // chỉ dùng khi không có WebGL
  const g = ctx.createLinearGradient(0, 0, 0, w.H); g.addColorStop(0, '#080818'); g.addColorStop(.6, '#1a1036'); g.addColorStop(1, '#0e0420');
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  const n = DBVVe.co('nen1'); if (n) { const s = Math.max(VW / n.width, VH / n.height); ctx.drawImage(n, 0, 0, n.width * s, n.height * s); } ctx.restore();
  for (const b of w.bodies) {
    const px = Math.round(b.r * 2 * v.s * DPR * (b.bac === 4 ? 3.2 : 1)), kh = b.loai + px, a = nuongSan[kh] || (nuongSan[kh] = nuong(b.loai, px));
    if (a) { const r = px / (v.s * DPR) / 2; ctx.drawImage(a, b.x - r, b.y - r, r * 2, r * 2); } else { ctx.fillStyle = b.bac === 4 ? '#000' : '#7a86a8'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); }
  }
}
function veGio() {
  const m = Math.min(Math.abs(w.wind) / 170, 1), d = Math.sign(w.wind);
  if (Math.abs(w.wind) > 15) {
    ctx.strokeStyle = `rgba(180,220,255,${.08 + m * .13})`; ctx.lineWidth = 1.4;
    for (let i = 0; i < 14; i++) { const y = (i * 67 + 40) % w.gy, x = ((elapsed * (120 + m * 160) * d + i * 130) % (w.W + 200) + w.W + 200) % (w.W + 200) - 100, l = 30 + m * 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l * d, y); ctx.stroke(); }
  }
}
function veBangGio() {
  if (!w || Math.abs(w.wind) < 12 || state === 'menu') return;
  const m = Math.min(Math.abs(w.wind) / 170, 1), d = Math.sign(w.wind), cx = VW > 600 ? VW / 2 + 88 : VW / 2, cy = VW > 600 ? 26 : 70, l = 24 + m * 34;
  ctx.fillStyle = 'rgba(6,6,20,.5)'; ctx.beginPath(); ctx.roundRect(cx - 52, cy - 11, 104, 34, 12); ctx.fill();
  ctx.strokeStyle = ctx.fillStyle = `rgba(180,220,255,${.6 + m * .4})`; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - l / 2 * d, cy); ctx.lineTo(cx + l / 2 * d, cy); ctx.stroke();
  const x = cx + l / 2 * d; ctx.beginPath(); ctx.moveTo(x + 4 * d, cy); ctx.lineTo(x - 6 * d, cy - 6); ctx.lineTo(x - 6 * d, cy + 6); ctx.closePath(); ctx.fill();
  ctx.font = '800 11px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('GIÓ ' + Math.round(Math.abs(w.wind)), cx, cy + 8);
}
function veNgam() {
  if (vetCu && state !== 'win' && state !== 'over') {   // vệt của phát trước
    ctx.strokeStyle = 'rgba(255,190,120,.26)'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 7]); ctx.beginPath(); vetCu.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
  }
  if (!aiming || state !== 'aiming') return;
  traj = duongNgam(); const P = traj.pts; let L = 0, cho = 0;
  for (let i = 1; i < P.length; i++) {
    L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (L < cho) continue; cho += 9 * w.k;
    const f = P[i][2]; ctx.fillStyle = `rgba(255,222,150,${Math.max(.05, .95 - f * .85)})`; ctx.beginPath(); ctx.arc(P[i][0], P[i][1], 2.9 - f * 1.5, 0, TAU); ctx.fill();
  }
  const q = P[P.length - 1];
  if (traj.trung) { const t = traj.trung.t; ctx.strokeStyle = traj.trung.che ? 'rgba(96,165,250,.95)' : 'rgba(255,210,100,.95)'; ctx.lineWidth = 3; if (traj.trung.che) ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(t.x, t.y, t.r + 14 + Math.sin(elapsed * 8) * 3, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  else if (traj.ket === 'dam' || traj.ket === 'nuot' || traj.ket === 'dat') { ctx.strokeStyle = 'rgba(255,96,86,.95)'; ctx.lineWidth = 2.6; const s = 5.5; ctx.beginPath(); ctx.moveTo(q[0] - s, q[1] - s); ctx.lineTo(q[0] + s, q[1] + s); ctx.moveTo(q[0] + s, q[1] - s); ctx.lineTo(q[0] - s, q[1] + s); ctx.stroke(); }
  // thước lực quanh nòng
  const r = 62 * w.k; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(w.px, w.py, r, -Math.PI * .5, .28); ctx.stroke();
  ctx.strokeStyle = `hsl(${46 - cannon.power * 40},100%,60%)`; ctx.beginPath(); ctx.arc(w.px, w.py, r, -Math.PI * .5, -Math.PI * .5 + (Math.PI * .5 + .28) * cannon.power); ctx.stroke();
  ctx.font = `800 ${Math.round(12 * Math.max(1, w.k * .95))}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,226,170,.95)';
  ctx.fillText(`GÓC ${Math.round(-cannon.angle * 57.2958)}°  LỰC ${Math.round(cannon.power * 100)}`, w.px + 48 * w.k, w.gy + 17);
}
function veDan() {
  if (ball) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const n = Math.min(vet.length, 46);
    for (let i = 1; i < n; i++) { const k = i / n, a = vet[vet.length - n + i - 1], b = vet[vet.length - n + i]; ctx.strokeStyle = `rgba(255,${90 + k * 110 | 0},${30 + k * 60 | 0},${k * k * .6})`; ctx.lineWidth = w.br * 1.5 * k; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const x = ball.x + ball.vx * du, y = ball.y + ball.vy * du, r = w.br, g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4);
    g.addColorStop(0, 'rgba(255,225,150,.95)'); g.addColorStop(.3, 'rgba(255,150,60,.5)'); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, TAU); ctx.fill(); ctx.restore();
    const m = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); m.addColorStop(0, '#fffbe8'); m.addColorStop(.4, '#ffd873'); m.addColorStop(1, '#e0701a'); ctx.fillStyle = m; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  if (nuotAnh) {   // bị hố đen kéo dãn rồi nuốt
    const { b, a, t } = nuotAnh; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const q = Math.min(1, t * 1.25 + i * .006), A = a + q * 9 - i * .075, R = b.r * (1.25 * (1 - q) + .12 * i / 26 * (1 - q)); ctx.fillStyle = `rgba(255,${200 - i * 5},${120 - i * 4},${(1 - t) * (1 - i / 26) * .8})`; ctx.beginPath(); ctx.ellipse(b.x + Math.cos(A) * R, b.y + Math.sin(A) * R * .8, w.br * .55 * (1 - q * .7), w.br * .3 * (1 - q * .7), A + 1.57, 0, TAU); ctx.fill(); }
    ctx.restore(); ctx.strokeStyle = `rgba(225,130,255,${(1 - t) * .8})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1 + (1 - t) * 1.6), 0, TAU); ctx.stroke();
  }
}
function veChopNo() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const s of seo) { const q = 1 - s.t / 3, r = s.r * (1 + (1 - q) * .4), g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 1.8); g.addColorStop(0, `rgba(255,210,120,${q})`); g.addColorStop(.4, `rgba(255,90,20,${q * .7})`); g.addColorStop(1, 'rgba(160,20,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.8, 0, TAU); ctx.fill(); }
  for (const p of particles) { const a = Math.min(1, p.life * 1.6); ctx.fillStyle = `hsla(${p.hue},100%,68%,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a, 0, TAU); ctx.fill(); }
  for (const s of shockwaves) { ctx.strokeStyle = `hsla(${s.hue},100%,70%,${s.life * .8})`; ctx.lineWidth = 2 + s.life * 4; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.stroke(); }
  ctx.restore();
  for (const s of mep) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.fillStyle = `rgba(255,190,120,${1 - s.t / 1.2})`; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -7); ctx.lineTo(-2, 0); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
function veDanConLai() {
  if (state === 'menu' || state === 'over' || tr.active) return;
  for (let i = 0; i < maxAmmo; i++) {
    const x = 22 + i * 18, y = w.gy + Math.min(38, (w.H - w.gy) * .62); ctx.beginPath(); ctx.arc(x, y, 5.5, 0, TAU);
    if (i < ammo) { const g = ctx.createRadialGradient(x - 2, y - 2, .5, x, y, 5.5); g.addColorStop(0, '#fff6d6'); g.addColorStop(.5, '#ffcc55'); g.addColorStop(1, '#c4601a'); ctx.fillStyle = g; } else ctx.fillStyle = 'rgba(255,204,85,.10)';
    ctx.fill(); ctx.strokeStyle = i < ammo ? 'rgba(255,240,200,.8)' : 'rgba(255,204,85,.35)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
}
function veThang() {
  if (state !== 'win') return;
  ctx.fillStyle = `rgba(0,0,0,${Math.min(.35, stateTimer * .5)})`; ctx.fillRect(0, 0, VW, VH);
  const p = Math.min(1, stateTimer * 2.5); ctx.strokeStyle = `rgba(255,210,100,${(1 - p) * .9})`; ctx.lineWidth = 5 * (1 - p) + 1; ctx.beginPath(); ctx.arc(VW / 2, VH / 2, p * Math.max(VW, VH) * .7, 0, TAU); ctx.stroke();
  ctx.save(); ctx.translate(VW / 2, VH / 2 - 30); const s = bat(p); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 ' + Math.min(64, VW * .12) + 'px system-ui,sans-serif';
  ctx.shadowBlur = 30; ctx.shadowColor = 'rgba(255,150,60,.9)'; ctx.fillStyle = `rgba(255,214,120,${Math.min(1, p * 1.5)})`; ctx.fillText('MÀN ' + level + ' QUA!', 0, 0); ctx.restore();
  const q = ammo > 0 ? Math.min(1, Math.max(0, (stateTimer - .3) * 2.5)) : 0;
  if (q) { ctx.fillStyle = `rgba(255,255,255,${q * .9})`; ctx.font = '800 ' + Math.min(24, VW * .05) + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ THƯỞNG ' + Math.round((300 + level * 150 + ammo * 200) * (1 + difficulty * .02)), VW / 2, VH / 2 + 20); }
}
function render() {
  const rx = shake > .5 ? (Math.random() - .5) * shake : 0, ry = shake > .5 ? (Math.random() - .5) * shake : 0, k = DPR * v.s;
  const T = TINH ? 0 : elapsed, day = (VH - v.y) / v.s + 6, trai = -v.x / v.s - 8, phai = (VW - v.x) / v.s + 8;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
  const co3 = Troi.ve(w.bodies, v, T, rx, ry, state === 'menu' ? 0 : level);
  ctx.setTransform(k, 0, 0, k, (v.x + rx * v.s) * DPR, (v.y + ry * v.s) * DPR);
  if (!co3) veHanhTinh2D();
  for (const b of w.bodies) Ve.vungHut(ctx, b, elapsed, TINH);
  veGio();
  Ve.matDat(ctx, w, trai, phai, day);
  for (const o of w.walls) { if (!o.anh || o.anh.d !== k) o.anh = Ve.tuong(o, k); ctx.drawImage(o.anh, o.x - 4 / k, o.y - 4 / k, o.anh.width / k, o.anh.height / k); }
  for (const t of w.targets) if (!t.tan) { if (t.troi) ctx.globalAlpha = Math.max(0, Math.min(1, (2.6 - t.troi) * 1.6)); Ve.bia(ctx, t, T, w.k); ctx.globalAlpha = 1; }
  veNgam(); veDan(); Ve.phao(ctx, w, cannon.angle, cannon.giat);
  if (aiming && state === 'aiming') { const m = D.mieng(w, cannon.angle), r = 26 * w.k, g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r); g.addColorStop(0, `rgba(255,200,100,${.25 + cannon.power * .7})`); g.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, TAU); ctx.fill(); }
  veChopNo(); veDanConLai();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  veBangGio(); veThang(); drawTransition();
}

/* bảng giới thiệu: hình nhỏ của từng loại hành tinh */
Promise.all(['khi', 'da', 'bien', 'nen1', 'dat', 'de', 'nong'].map(nap)).then(() => {
  for (const c of document.querySelectorAll('canvas[data-hanh]')) { const px = 44 * DPR, a = nuong(c.dataset.hanh, px); c.width = c.height = px; if (a) c.getContext('2d').drawImage(a, 0, 0); }
  HANH.forEach(nap);
});

resize(); Troi.mo($('troi'));
/* máy yếu thì giảm độ nét của khung hành tinh trước, không giảm nhịp chơi */
let last = performance.now(), cham = 0, dem = 0;
function loop(now) {
  let dt = (now - last) / 1000; last = now;
  if (dt > .024 && dt < .2) cham++; if (++dem >= 90) { if (cham > 45 && Troi.tl > .5) Troi.tl -= .25; dem = cham = 0; }
  dt = Math.min(.05, Math.max(0, dt)); update(dt); render(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (window.DBV_THU) window.__dbv = { get w() { return w; }, get state() { return state; }, get level() { return level; }, get ammo() { return ammo; }, get score() { return score; }, get v() { return v; }, get traj() { return traj; }, get ball() { return ball; }, cannon, tl: () => Troi.tl, gl: () => !!Troi.gl,
  man(n) { level = n; startLevel(); }, ban(a, p) { cannon.angle = a; cannon.power = p; fire(); }, keoMax };
})();
