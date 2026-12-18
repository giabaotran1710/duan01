/* Dũng sĩ diệt yêu: phần chơi 3D.
   Đồ hoạ: three.js r187 bản WebGPU (game/dungsidietyeu/vendor), tự lùi về WebGL 2 khi máy chưa có WebGPU.
   Mô hình dựng bằng Blender (tool/blender/dsdy_models.py) nén trong dsdy-models.js, ráp khớp và diễn hoạt bằng code.
   Lối chơi: đánh quái, nhặt trang bị 8 ô (mũ, giáp, găng, giáp chân, giày, vũ khí, nhẫn, dây chuyền), 5 phẩm rơi ra và 3 phẩm tăng bậc,
   bình máu thay cho đánh quái hồi máu, quái cao cấp hơn dũng sĩ đánh đau và khó hạ hơn.
   Áo choàng là vải mô phỏng (Verlet) chạy trên CPU; cỏ lay bằng vật liệu nút TSL; chế độ Cao thêm hậu kỳ phát sáng (bloom). */
'use strict';
const D = window.DSDY_D, A = window.DSDY_A, MODELS = window.DSDY_M;
const $ = (id) => document.getElementById(id);
const QS = new URLSearchParams(location.search);
const TOUCH = matchMedia('(hover:none)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer:fine)').matches;
let THREE, TSL;

/* ================= lưu ================= */
const SKEY = 'dsdy_save', BAG_MAX = 50;
function defSave() { return { v: 3, pot: 3, mat: { xt: 0, dh: 0, kl: 0 }, sellR: [0, 1], unl: 1, done: {}, gems: 0, q: TOUCH ? 1 : 2, sfx: 1, mus: 1, help: 0, last: 1, best: {}, inv: [], eq: {}, nid: 1, gift: 0, st: {}, lv: 1, xp: 0, pt: 0, tn: { str: 0, vit: 0, agi: 0, spi: 0 }, tower: 0 }; }
let S = defSave(), MIGR = 0, MIGR3 = 0;
try {
  const o = JSON.parse(localStorage.getItem(SKEY) || 'null');
  if (o && (o.v === 2 || o.v === 3)) S = Object.assign(defSave(), o);
  else if (o && o.v === 1) { S = Object.assign(defSave(), { unl: o.unl || 1, done: o.done || {}, gems: o.gems || 0, q: o.q != null ? o.q : S.q, sfx: o.sfx != null ? o.sfx : 1, mus: o.mus != null ? o.mus : 1, help: 0, last: o.last || 1, best: o.best || {} }); MIGR = 1; }
} catch (e) {}
if (!S.tn || typeof S.tn !== 'object') S.tn = { str: 0, vit: 0, agi: 0, spi: 0 };
if (!S.st || typeof S.st !== 'object') S.st = {};
// bản 3: hồi máu mỗi giây trên đồ cũ giảm 80%, hút máu đổi thành sát thương lên tinh anh và trùm
if (S.v < 3) {
  for (const it of S.inv) {
    if (!it.a) continue;
    if (it.a.regen != null) it.a.regen = Math.max(0.1, Math.round(it.a.regen * 2) / 10);
    if (it.a.steal != null) { it.a.elite = (it.a.elite || 0) + Math.max(1, Math.round(it.a.steal * 4)); delete it.a.steal; }
  }
  if (S.inv.length) MIGR3 = 1;
  S.v = 3;
}
if (!S.mat || typeof S.mat !== 'object') S.mat = { xt: 0, dh: 0, kl: 0 };
if (typeof S.pot !== 'number' || !(S.pot >= 0)) S.pot = 3;
if (!Array.isArray(S.sellR)) S.sellR = [0, 1];
if (QS.has('q')) S.q = Math.max(0, Math.min(2, +QS.get('q') || 0));
function save() { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} }

/* ================= trang bị trong túi ================= */
function itemById(id) { for (const it of S.inv) if (it.id === id) return it; return null; }
function eqItem(s) { return S.eq[s] != null ? itemById(S.eq[s]) : null; }
function isEq(it) { return S.eq[it.s] === it.id; }
function bagItems() { return S.inv.filter((it) => !isEq(it)); }
function addItem(it, quiet) { it.id = S.nid++; it.nw = quiet ? 0 : 1; S.inv.push(it); return it; }
function removeItem(it) { const i = S.inv.indexOf(it); if (i >= 0) S.inv.splice(i, 1); if (isEq(it)) delete S.eq[it.s]; }
const AW = { hp: 0.5, hpP: 6, def: 1, atk: 2.2, crit: 2.5, critD: 0.8, aspd: 2, spd: 1.2, regen: 20, skill: 1, skillD: 0.9, elite: 1.1, dodge: 3, red: 3.2, thorn: 0.5, cdr: 0.8, potion: 0.6, gold: 0.4, xp: 0.4 };
function power(it) {
  if (!it) return 0;
  const m = D.mainVal(it);
  let p = it.s === 'vk' ? m * D.WEAP[it.b].spd * 3 : it.s === 'nhan' ? m * 2.2 : it.s === 'dc' ? m * 0.5 : m * 1.6 + (it.hp || 0) * (1 + it.p * 0.08) * 0.5;
  for (const k in it.a) p += it.a[k] * (AW[k] || 1);
  if (it.l) p += 40 + it.lv * 2;
  if (it.l2) p += 40 + it.lv * 2;
  return Math.round(p);
}
function better(it) { const cur = eqItem(it.s); return !cur || power(it) > power(cur) * 1.03; }
function ensureGear() {
  if (!S.inv.length) {
    const w = addItem(D.makeItem({ s: 'vk', b: 'kiem', r: 0, lv: 1 }), true); S.eq.vk = w.id;
  }
  if (MIGR) {
    // bản cũ có Miếu thờ: đổi điểm nâng cấp thành một bộ đồ Thường hợp chương đã mở
    const lv = D.itemLv(Math.max(1, S.unl - 1) * 5 - 3);
    D.SLOTS.forEach((s) => { const it = addItem(D.makeItem({ s: s.id, b: s.id === 'vk' ? 'kiem' : null, r: 1, lv }), true); S.eq[s.id] = it.id; });
    MIGR = 2; save();
  }
}

/* ================= tiện ích ================= */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function angD(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
let seed = 1;
function rnd(a, b) { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return a === undefined ? r : a + (b - a) * r; }
function rint(a, b) { return Math.floor(rnd(a, b + 1)); }
// nhiễu giá trị 2D
const PERM = new Uint8Array(512); (function () { const p = []; for (let i = 0; i < 256; i++) p[i] = i; let s = 7; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; })();
function hsh(x, y) { return PERM[(PERM[x & 255] + y) & 255] / 255; }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hsh(xi, yi), hsh(xi + 1, yi), u), lerp(hsh(xi, yi + 1), hsh(xi + 1, yi + 1), u), v) * 2 - 1; }
function fbm(x, y) { return vnoise(x, y) * 0.55 + vnoise(x * 2.1 + 17, y * 2.1 + 3) * 0.28 + vnoise(x * 4.3 + 5, y * 4.3 + 41) * 0.17; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ================= giao diện chung ================= */
function gi(name, o) { return window.GI ? window.GI.svg(name, o || {}) : ''; }
function mountIcons(el) { if (window.GI) window.GI.mount(el || document); }
// ba biểu tượng bộ icon chung chưa có: găng tay, giáp chân, nỏ
const MYI = {
  gang: '<path d="M7 21v-7.5L5 9.8a1.6 1.6 0 0 1 2.8-1.5L9 10.2V4.6a1.4 1.4 0 0 1 2.8 0V10V3.6a1.4 1.4 0 0 1 2.8 0V10V4.6a1.4 1.4 0 0 1 2.8 0v6.2V7.2a1.3 1.3 0 0 1 2.6 0v6.6c0 3-1.6 5.2-3.8 6V21z"/><path d="M7 18h10"/>',
  quan: '<path d="M6 3h12l-.6 7-2.2 11h-3.4L12 11l-.2 10H8.4L6.6 10z"/><path d="M6.3 7h11.4M8 14h2.6M13.6 14h2.4"/>',
  no: '<path d="M4 7c3-3 13-3 16 0"/><path d="M4 7l8 3 8-3"/><path d="M12 4v17"/><path d="M10 17h4l-1 4h-2z"/><path d="M12 2l-1.4 2h2.8z"/>',
  dc: '<path d="M5 3.5c0 6 3 10.2 7 11.3c4-1.1 7-5.3 7-11.3"/><path d="M12 14.8v1.8"/><path d="M12 16.6l-3 3l3 2.6l3-2.6z"/>'
};
function ico(name, size, col) {
  if (MYI[name]) return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="' + (col || 'currentColor') + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + MYI[name] + '</svg>';
  return gi(name, { size: size || 20 });
}
const SLOT_ICO = { mu: 'helmet', giap: 'armor', gang: 'gang', quan: 'quan', giay: 'boots', vk: 'sword', nhan: 'ring', dc: 'dc' };
const WEAP_ICO = { kiem: 'sword', riu: 'axe', dao: 'swords', giao: 'spear', cung: 'bow', no: 'no', hoa: 'staff', bang: 'staff', sam: 'book' };
// icon món đồ vẽ từ chính mô hình 3D rơi ra (dsdy-icons.js): cùng hình, cùng màu phẩm với món nằm dưới đất
const SPEC = [0.12, 0.18, 0.28, 0.36, 0.45, 0.5, 0.55, 0.65];
function itemGlow(it) { return it.s === 'vk' && D.WEAP[it.b].glow || null; }
function itemUrl(it) {
  if (!window.DSDY_ICO) return '';
  const parts = D.lootParts(it), g = itemGlow(it), key = parts.map((q) => q[0]).join('+') + '|' + it.r + '|' + (g || '');
  return window.DSDY_ICO.url(key, parts, rarPal(it.r, g), Object.assign({ size: 96, spec: SPEC[it.r], shin: 12 + it.r * 4 }, D.icoView(it)));
}
function imgIco(u, size, cls) { return '<img class="mi' + (cls ? ' ' + cls : '') + '" src="' + u + '" width="' + size + '" height="' + size + '" alt="" draggable="false">'; }
function itemIco(it, size) { const u = itemUrl(it); return u ? imgIco(u, size) : ico(it.s === 'vk' ? WEAP_ICO[it.b] : SLOT_ICO[it.s], size); }
// bình máu và nguyên liệu cũng vẽ từ mô hình của chúng
function thingUrl(m, pal, key) { return window.DSDY_ICO ? window.DSDY_ICO.url(key, [[m, 0, 0, 0]], pal, { size: 96, yaw: -0.3, pitch: 0.25, spec: 0.4, shin: 22 }) : ''; }
function matIco(k, size) { const M = D.MAT[k], u = thingUrl(M.m, M.pal, 'mat:' + k); return u ? imgIco(u, size) : ico('crystal', size); }
function potIco(size) { const u = thingUrl(D.POT.m, D.POT.pal, 'pot'); return u ? imgIco(u, size) : ico('potion', size); }
let toastT = 0;
function toast(t, dur) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), dur || 1800); }
let banT = 0;
function banner(a, b, dur) { const e = $('banner'); e.querySelector('.a').textContent = a; e.querySelector('.b').textContent = b || ''; e.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => e.classList.remove('on'), dur || 2600); }
function show(id, on) { $(id).hidden = !on; }
function vib(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
/* ================= khởi động ================= */
let renderer, scene, camera, backend = '', pipeline = null, sun, hemi;
function setLoad(p, s) { $('loadBar').style.width = (p * 100 | 0) + '%'; if (s) $('loadS').textContent = s; }
async function boot() {
  setLoad(0.15, 'Đang tải đồ hoạ');
  try {
    THREE = await import('./vendor/three.webgpu.min.js?v=r187');
    TSL = THREE.TSL;
  } catch (e) { console.error('Dũng sĩ diệt yêu: không tải được thư viện đồ hoạ', e); fail(); return; }
  setLoad(0.5, 'Đang mở bộ dựng hình');
  try {
    const opt = { canvas: $('cv'), antialias: S.q >= 1, powerPreference: 'high-performance' };
    if (QS.has('webgl')) opt.forceWebGL = true;
    renderer = new THREE.WebGPURenderer(opt);
    await renderer.init();
    backend = renderer.backend && renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2';
    console.info('[dsdy] vẽ bằng ' + backend);
  } catch (e) { console.error('Dũng sĩ diệt yêu: không mở được WebGPU/WebGL2', e); fail(); return; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = S.q > 0;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55, 1, 0.1, 420);
  hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.1); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.castShadow = S.q > 0;
  sun.shadow.mapSize.set(S.q >= 2 ? 2048 : 1024, S.q >= 2 ? 2048 : 1024);
  const sc = sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 120;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target);
  // đèn viền ngược nắng: tách nhân vật, quái khỏi nền, viền sáng theo màu trời của chương
  rim = new THREE.DirectionalLight(0xffffff, 1.3); scene.add(rim); scene.add(rim.target);
  setupPipeline();
  resize(); addEventListener('resize', resize);
  setLoad(0.65, 'Đang dựng nhân vật');
  initShared(); initHero();
  setLoad(0.75, 'Đang dựng vùng đất');
  buildWorld(clamp(S.last || 1, 1, S.unl));
  setLoad(0.9, 'Đang chuẩn bị');
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); } catch (e) {}
  setLoad(1);
  window.__dsdyReady = true;
  hookUI();
  goMenu(true);
  renderer.setAnimationLoop(frame);
  setTimeout(() => show('load', false), 120);
}
function fail() { show('load', false); show('err', true); window.__dsdyReady = 'fail'; }
function setupPipeline() {
  pipeline = null;
  if (S.q < 2 || !THREE.RenderPipeline || !THREE.bloom) return;
  try {
    const p = new THREE.RenderPipeline(renderer);
    const sp = TSL.pass(scene, camera);
    const col = sp.getTextureNode('output');
    p.outputNode = col.add(THREE.bloom(col, 0.55, 0.4, 0.78));
    pipeline = p;
  } catch (e) { console.warn('bloom tắt', e); pipeline = null; }
}
let pxr = 1, autoDrop = 0, rim = null;
function resize() {
  const w = innerWidth, h = innerHeight;
  pxr = Math.min(devicePixelRatio || 1, S.q === 0 ? 1 : S.q === 1 ? 1.5 : 2) * (1 - autoDrop * 0.2);
  renderer.setPixelRatio(Math.max(0.6, pxr));
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w / h < 1.3 ? 62 : 55; camera.updateProjectionMatrix();
}
function applyQuality() {
  sun.castShadow = S.q > 0;
  if (S.q > 0 && !renderer.shadowMap.enabled) { renderer.shadowMap.enabled = true; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }
  autoDrop = 0; setupPipeline(); resize();
  if (W.grass) W.grass.count = S.q === 0 ? 0 : S.q === 1 ? Math.min(W.grassN, 2200) : W.grassN;
}

/* ================= lưới từ mô hình Blender ================= */

/* ================= lưới từ mô hình Blender ================= */
const geoCache = new Map();
function b64(s) { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u.buffer; }
// màu khoá trong mô hình: chính, tối, phát sáng, viền; thay bằng màu phẩm đồ hoặc màu yêu quái của chương
const KEYC = ['#ff00ff', '#800080', '#00ffff', '#ffff00'];
function geo(name, pal, split) {
  const key = name + '|' + (pal ? pal.join(',') : '') + (split ? '|s' : '');
  if (geoCache.has(key)) return geoCache.get(key);
  const d = MODELS[name]; if (!d) throw new Error('thiếu mô hình ' + name);
  const p16 = new Int16Array(b64(d.p)), n8 = new Int8Array(b64(d.n)), ci = new Uint8Array(b64(d.c)), idx = new Uint16Array(b64(d.i));
  const n = ci.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const keyIdx = d.pal.map((h) => KEYC.indexOf(h.toLowerCase()));
  const cols = d.pal.map((h, i) => new THREE.Color(pal && keyIdx[i] >= 0 ? pal[keyIdx[i]] : h));
  for (let i = 0; i < n * 3; i++) { pos[i] = p16[i] / d.q; nor[i] = n8[i] / 127; }
  for (let i = 0; i < n; i++) { const c = cols[ci[i]]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  let ix = idx;
  if (split) {
    // tách các mặt màu phát sáng ra nhóm thứ hai để vẽ bằng vật liệu tự phát sáng
    const a = [], b = [];
    for (let t = 0; t < idx.length; t += 3) (keyIdx[ci[idx[t]]] === 2 ? b : a).push(idx[t], idx[t + 1], idx[t + 2]);
    ix = new Uint16Array(a.concat(b));
    g.addGroup(0, a.length, 0); if (b.length) g.addGroup(a.length, b.length, 1);
  }
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  geoCache.set(key, g); return g;
}
function part(name, mat, parent, x, y, z, pal) {
  const m = new THREE.Mesh(geo(name, pal), mat); m.castShadow = true; m.receiveShadow = false;
  const gr = new THREE.Group(); gr.position.set(x || 0, y || 0, z || 0); gr.add(m); if (parent) parent.add(gr); return gr;
}
function charMat(rough) { return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough == null ? 0.58 : rough, metalness: 0.05, emissive: 0x000000 }); }
// vật liệu đồ theo phẩm: phẩm càng cao càng bóng, phần phát sáng càng rực
const GMAT = {};
function gearMats(r, glow) {
  const k = r + '|' + (glow || '');
  if (GMAT[k]) return GMAT[k];
  const base = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: [0.66, 0.54, 0.42, 0.34, 0.28, 0.26, 0.24, 0.2][r], metalness: [0.2, 0.35, 0.5, 0.56, 0.66, 0.66, 0.62, 0.74][r], emissive: 0x000000 });
  const gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(glow || D.RAR[r].pal.glow).multiplyScalar([1.05, 1.3, 1.8, 2.2, 2.7, 2.9, 3, 3.2][r]), toneMapped: true });
  return (GMAT[k] = [base, gm]);
}
function rarPal(r, glow) { const p = D.RAR[r].pal; return [p.main, p.dark, glow || p.glow, p.trim]; }
function gearMesh(name, it, glow) {
  const g = glow || (it.s === 'vk' && D.WEAP[it.b].glow) || null;
  const m = new THREE.Mesh(geo(name, rarPal(it.r, g), true), gearMats(it.r, g)); m.castShadow = true; return m;
}

/* ================= vật dùng chung: hạt sáng, vòng báo đòn, bóng, đạn ================= */
let PT, DOT, BLOB, SH = {};
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function initShared() {
  _m4 = new THREE.Matrix4(); _v3 = new THREE.Vector3(); _s3 = new THREE.Vector3(); _q = new THREE.Quaternion(); _c = new THREE.Color(); _e = new THREE.Euler();
  DOT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  BLOB = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(0.6, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  // vân đất: nhiễu nhiều tầng, lặp lại trên mặt đất cho đỡ phẳng
  SH.detail = canvasTex(128, 128, (g, w, h) => {
    const im = g.createImageData(w, h), sd = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 0, a = 0.5, f = 1;
      for (let o = 0; o < 4; o++) { const cx = x * f / 16, cy = y * f / 16, ix = Math.floor(cx), iy = Math.floor(cy), fx = cx - ix, fy = cy - iy, m = 8 * f;
        const q = (i, j) => sd(((ix + i) % m + m) % m, ((iy + j) % m + m) % m), ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
        v += a * ((q(0, 0) * (1 - ux) + q(1, 0) * ux) * (1 - uy) + (q(0, 1) * (1 - ux) + q(1, 1) * ux) * uy); a *= 0.5; f *= 2; }
      const c = 196 + v * 59 | 0, k = (y * w + x) * 4; im.data[k] = c; im.data[k + 1] = c; im.data[k + 2] = c; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
  SH.detail.wrapS = SH.detail.wrapT = THREE.RepeatWrapping; SH.detail.repeat.set(36, 110);
  SH.blobGeo = new THREE.PlaneGeometry(1, 1); SH.blobGeo.rotateX(-Math.PI / 2);
  SH.blobMat = new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, depthWrite: false, fog: false });
  PT = makeParticles(900);
  scene.add(PT.mesh);
  SH.amb = makeParticles(220); scene.add(SH.amb.mesh);
  SH.ringGeo = new THREE.RingGeometry(0.9, 1, 48); SH.ringGeo.rotateX(-Math.PI / 2);
  SH.discGeo = new THREE.CircleGeometry(1, 48); SH.discGeo.rotateX(-Math.PI / 2);
  SH.rectGeo = new THREE.PlaneGeometry(1, 1); SH.rectGeo.rotateX(-Math.PI / 2); SH.rectGeo.translate(0, 0, 0.5);
  SH.orbGeo = new THREE.IcosahedronGeometry(0.28, 1);
  SH.haloGeo = new THREE.PlaneGeometry(1.4, 1.4);
  SH.arcH = arcGeo(-Math.PI / 2 - 1.35, 2.7, 0.7, 2.5, 'h');
  SH.arcV = arcGeo(-0.7, 2.9, 0.7, 2.3, 'v');
  SH.arcS = arcGeo(0, Math.PI * 2, 0.8, 2.9, 'h');
  SH.arcT = arcGeo(-0.06, 0.12, 0.3, 3.2, 'h');
  SH.wallGeo = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true); SH.wallGeo.translate(0, 0.5, 0);
  const wc = SH.wallGeo.attributes.position, cols = new Float32Array(wc.count * 3);
  for (let i = 0; i < wc.count; i++) { const y = wc.getY(i); const v = y < 0.5 ? 1 : 0; cols[i * 3] = cols[i * 3 + 1] = cols[i * 3 + 2] = v; }
  SH.wallGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  // cột sáng trên đồ rơi: đáy sáng, mờ dần lên trên
  SH.beamGeo = new THREE.CylinderGeometry(0.16, 0.34, 1, 12, 1, true); SH.beamGeo.translate(0, 0.5, 0);
  const bc = SH.beamGeo.attributes.position, bcol = new Float32Array(bc.count * 3);
  for (let i = 0; i < bc.count; i++) { const v = bc.getY(i) < 0.5 ? 1 : 0; bcol[i * 3] = bcol[i * 3 + 1] = bcol[i * 3 + 2] = v; }
  SH.beamGeo.setAttribute('color', new THREE.BufferAttribute(bcol, 3));
  // đạn của dũng sĩ
  const arrow = new THREE.CylinderGeometry(0.025, 0.025, 1.0, 5); arrow.rotateX(Math.PI / 2);
  const head = new THREE.ConeGeometry(0.07, 0.2, 5); head.rotateX(Math.PI / 2); head.translate(0, 0, 0.58);
  const bolt = new THREE.CylinderGeometry(0.045, 0.045, 0.7, 6); bolt.rotateX(Math.PI / 2);
  const bhead = new THREE.ConeGeometry(0.1, 0.24, 6); bhead.rotateX(Math.PI / 2); bhead.translate(0, 0, 0.46);
  const ice = new THREE.OctahedronGeometry(0.22, 0); ice.scale(0.8, 0.8, 2.2);
  SH.pg = { arrow: mergeGeo([arrow, head]), bolt: mergeGeo([bolt, bhead]), fire: new THREE.IcosahedronGeometry(0.3, 1), ice };
  SH.pm = {
    arrow: new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0c8').multiplyScalar(1.6) }),
    bolt: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe0a0').multiplyScalar(1.6) }),
    fire: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc060').multiplyScalar(2.4) }),
    ice: new THREE.MeshBasicMaterial({ color: new THREE.Color('#c8f4ff').multiplyScalar(2) }),
    fireH: Object.assign(addMat('#ff7a2a', 0.85), { map: DOT }),
    iceH: Object.assign(addMat('#7fd8ff', 0.7), { map: DOT }),
  };
  for (const k in SH) { const v = SH[k]; if (v && v.isBufferGeometry) v.userData.keep = true; }
  for (const k in SH.pg) SH.pg[k].userData.keep = true;
}
function mergeGeo(list) {
  // ghép vài lưới đơn giản (không chỉ số) thành một
  const parts = list.map((g) => g.index ? g.toNonIndexed() : g);
  let n = 0; parts.forEach((g) => { n += g.attributes.position.count; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  parts.forEach((g) => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g;
}
function geoCacheHas(g) { if (g.userData && g.userData.keep) return true; for (const v of geoCache.values()) if (v === g) return true; return false; }
function arcGeo(t0, len, r0, r1, kind) {
  const seg = 40, pos = [], col = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const f = i / seg, a = t0 + len * f, head = kind === 'h' && len > 6 ? 0.8 : Math.pow(f, 1.6);
    for (let j = 0; j < 2; j++) {
      const r = j ? r1 : r0, c = (j ? 1 : 0.05) * head;
      if (kind === 'h') pos.push(Math.cos(a) * r, 0, -Math.sin(a) * r); else pos.push(0, Math.sin(a) * r, Math.cos(a) * r);
      col.push(c, c, c);
    }
    if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
function addMat(color, op) { return new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: op == null ? 1 : op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }); }
function addVMat(color) { return new THREE.MeshBasicMaterial({ color: color, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }); }
function makeParticles(n) {
  const g = new THREE.PlaneGeometry(1, 1);
  const m = new THREE.MeshBasicMaterial({ map: DOT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const mesh = new THREE.InstancedMesh(g, m, n); mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) mesh.setColorAt(i, c);
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  const P = []; for (let i = 0; i < n; i++) P.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, s: 1, s1: 0, r: 1, g: 1, b: 1, gr: 0, dr: 0 });
  const zero = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) mesh.setMatrixAt(i, zero);
  return { mesh, P, n, used: 0 };
}
function emit(sys, x, y, z, o) {
  const P = sys.P; let k = -1;
  for (let i = 0; i < sys.n; i++) { const j = (sys.used + i) % sys.n; if (!P[j].on) { k = j; break; } }
  if (k < 0) k = sys.used % sys.n; sys.used = k + 1;
  const p = P[k]; p.on = true; p.x = x; p.y = y; p.z = z;
  const sp = o.sp || 0, a = rnd(0, Math.PI * 2), e = o.up != null ? o.up : rnd(-1, 1);
  p.vx = (o.vx || 0) + Math.cos(a) * sp * Math.sqrt(1 - Math.min(1, e * e)); p.vz = (o.vz || 0) + Math.sin(a) * sp * Math.sqrt(1 - Math.min(1, e * e)); p.vy = (o.vy || 0) + e * sp;
  p.life = p.max = o.life || 0.6; p.s = o.s || 0.3; p.s1 = o.s1 != null ? o.s1 : 0; p.gr = o.gr || 0; p.dr = o.dr || 1.5;
  const c = o.c || SH.white || (SH.white = new THREE.Color(1, 1, 1)); p.r = c.r; p.g = c.g; p.b = c.b;
}
let _m4, _v3, _s3, _q, _c, _e;
function updParticles(sys, dt) {
  const P = sys.P, m = sys.mesh, cq = camera.quaternion;
  for (let i = 0; i < sys.n; i++) {
    const p = P[i];
    if (!p.on) continue;
    p.life -= dt;
    if (p.life <= 0) { p.on = false; _m4.makeScale(0, 0, 0); m.setMatrixAt(i, _m4); continue; }
    const k = Math.exp(-p.dr * dt);
    p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.gr * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const f = p.life / p.max, s = lerp(p.s1 || p.s * 0.2, p.s, f);
    _v3.set(p.x, p.y, p.z); _s3.set(s, s, s); _m4.compose(_v3, cq, _s3); m.setMatrixAt(i, _m4);
    const a = Math.min(1, f * 2.2); _c.setRGB(p.r * a, p.g * a, p.b * a); m.setColorAt(i, _c);
  }
  m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
}
function burst(x, y, z, n, o) { for (let i = 0; i < n; i++) emit(PT, x + rnd(-0.2, 0.2) * (o.spread || 1), y + rnd(-0.2, 0.2) * (o.spread || 1), z + rnd(-0.2, 0.2) * (o.spread || 1), o); }

/* ================= vùng đất ================= */
const W = {}; // dữ liệu chương hiện tại
const PATH_W = 4.6;
function pathDist(x, z, hint) {
  // khoảng cách tới đường đi (đoạn gấp khúc) và chỉ số điểm gần nhất; hint: chỉ số đoán trước để tìm nhanh
  const P = W.pts; let best = 1e9, bi = 0, bx = 0, bz = 0;
  const lo = hint != null ? Math.max(0, Math.floor(hint) - 25) : 0, hi = hint != null ? Math.min(P.length - 2, Math.floor(hint) + 25) : P.length - 2;
  for (let i = lo; i <= hi; i++) {
    const a = P[i], b = P[i + 1], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz;
    let t = ((x - a.x) * dx + (z - a.z) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = a.x + dx * t, pz = a.z + dz * t, d = (x - px) * (x - px) + (z - pz) * (z - pz);
    if (d < best) { best = d; bi = i + t; bx = px; bz = pz; }
  }
  return { d: Math.sqrt(best), s: bi, x: bx, z: bz };
}
function pathDistFull(x, z) { return pathDist(x, z); }
function walkD(x, z) {
  // âm là đi được
  let d = pathDistFull(x, z).d - PATH_W;
  for (const a of W.arenas) { const e = Math.hypot(x - a.x, z - a.z) - a.r; if (e < d) d = e; }
  return d;
}
function hgt(x, z) {
  const dw = W.hcache ? W.hcache(x, z) : 0;
  const t = sstep(0.5, 9, dw);
  let n = fbm(x * 0.035, z * 0.035) * 5.5 + fbm(x * 0.12 + 9, z * 0.12) * 1.1 + 2.2;
  if (W.water || W.lava) n = n - 3.4 * sstep(-0.2, 0.6, fbm(x * 0.05 + 30, z * 0.05)) - 1.0;
  return lerp(fbm(x * 0.2, z * 0.2) * 0.18, n * (0.6 + t * 1.2), t) + (W.bowl ? W.bowl(x, z) : 0);
}
function groundY(x, z) { return hgt(x, z); }

function disposeWorld() {
  if (!W.group) return;
  scene.remove(W.group);
  W.group.traverse((o) => { if (o.geometry && !o.geometry.userData.keep && !geoCacheHas(o.geometry)) o.geometry.dispose(); if (o.material && o.material.userData && o.material.userData.own) o.material.dispose(); });
  W.group = null;
}

function buildWorld(ch, va) {
  disposeWorld();
  const C = D.CH[ch - 1];
  Object.keys(W).forEach((k) => delete W[k]);
  W.ch = ch; W.C = C; W.T = C.tint; W.water = !!C.water; W.lava = !!C.lava;
  W.group = new THREE.Group(); scene.add(W.group);
  seed = 1000 + ch * 77 + (va || 0) * 13;
  // đường đi: các điểm điều khiển lượn trái phải
  const ctrl = [];
  for (let i = 0; i <= 11; i++) ctrl.push(new THREE.Vector3(i === 0 ? 0 : i >= 10 ? ctrl[i - 1].x * 0.5 : rnd(-10, 10), 0, i * 21));
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'catmullrom', 0.5);
  W.pts = curve.getSpacedPoints(240).map((v) => ({ x: v.x, z: v.z }));
  W.len = W.pts.length - 1;
  const at = (f) => W.pts[Math.round(f * W.len)];
  const A1 = at(0.38), A2 = at(0.68), B = W.pts[W.len];
  W.arenas = [
    { x: A1.x, z: A1.z, r: 12.5, s: Math.round(0.38 * W.len), kind: 'a1' },
    { x: A2.x, z: A2.z, r: 13, s: Math.round(0.68 * W.len), kind: 'a2' },
    { x: B.x, z: B.z + 6, r: 17, s: W.len, kind: 'boss' }
  ];
  // bảng tra khoảng cách tới chỗ đi được, cho địa hình
  const gx0 = -75, gz0 = -40, gs = 1.5, gw = 101, gh = Math.ceil((W.pts[W.len].z + 80 - gz0) / gs) + 1;
  const grid = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) grid[j * gw + i] = walkD(gx0 + i * gs, gz0 + j * gs);
  W.hcache = (x, z) => {
    const fx = clamp((x - gx0) / gs, 0, gw - 1.001), fz = clamp((z - gz0) / gs, 0, gh - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
    const a = grid[j * gw + i], b = grid[j * gw + i + 1], c = grid[(j + 1) * gw + i], d = grid[(j + 1) * gw + i + 1];
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  };
  W.zMax = W.pts[W.len].z + 70;
  // màu trời, sương, đèn
  scene.fog = new THREE.Fog(C.fog, C.fogNear, C.fogFar);
  scene.background = new THREE.Color(C.sky[2]);
  hemi.color.set(C.hemi[0]); hemi.groundColor.set(C.hemi[1]); hemi.intensity = 1.15;
  sun.color.set(C.sun); sun.intensity = C.sunI;
  rim.color.set(C.tint && C.tint.glow ? C.tint.glow : C.sky[1]).lerp(new THREE.Color('#ffffff'), 0.45); rim.intensity = 1.25;
  W.sunDir = new THREE.Vector3(-0.45, 0.8, -0.38).normalize();
  makeEnv(C);
  makeSky(C);
  makeTerrain(C);
  makeMountains(C);
  if (W.water || W.lava) makeLiquid(C);
  makeProps(C);
  makeGrass(C);
  makeArenaDeco(C);
  makePickups(C);
  makeLanterns(C);
  W.gates = W.arenas.map((a) => makeGate(a));
  // hạt bay trong không khí theo chương
  W.decoT = 0;
}
function makeEnv(C) {
  const tex = canvasTex(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, C.sky[0]); gr.addColorStop(0.5, C.sky[1]); gr.addColorStop(0.52, C.hemi[1]); gr.addColorStop(1, C.ground[2]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,250,230,.9)'; g.beginPath(); g.arc(w * 0.62, h * 0.18, 8, 0, 7); g.fill();
  });
  tex.mapping = THREE.EquirectangularReflectionMapping;
  if (scene.environment) scene.environment.dispose();
  scene.environment = tex;
  if ('environmentIntensity' in scene) scene.environmentIntensity = 0.55;
}
function makeSky(C) {
  const g = new THREE.SphereGeometry(340, 32, 16), p = g.attributes.position, col = new Float32Array(p.count * 3);
  const c0 = new THREE.Color(C.sky[0]), c1 = new THREE.Color(C.sky[1]), c2 = new THREE.Color(C.sky[2]);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 340; const c = y > 0.05 ? c1.clone().lerp(c0, Math.pow(sstep(0.05, 0.7, y), 0.8)) : c1.clone().lerp(c2, sstep(0.05, -0.3, y)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }); m.userData.own = true;
  W.sky = new THREE.Mesh(g, m); W.sky.renderOrder = -10; W.sky.frustumCulled = false; W.group.add(W.sky);
  // mặt trời phát sáng
  const sm = addMat(C.sun, 0.9); sm.userData.own = true; sm.map = DOT;
  W.sunDisk = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), sm); W.sunDisk.renderOrder = -9; W.group.add(W.sunDisk);
}
function makeTerrain(C) {
  const x0 = -75, x1 = 75, z0 = -40, z1 = W.zMax, sx = 110, sz = Math.round((z1 - z0) / 1.35);
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, sx, sz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const G0 = new THREE.Color(C.ground[0]), G1 = new THREE.Color(C.ground[1]), G2 = new THREE.Color(C.ground[2]), P0 = new THREE.Color(C.path[0]), P1 = new THREE.Color(C.path[1]);
  const tmp = new THREE.Color(), tp = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = hgt(x, z); p.setY(i, y);
    const dw = W.hcache(x, z), pd = pathDistFull(x, z).d;
    const n = fbm(x * 0.09, z * 0.09) * 0.5 + 0.5;
    tmp.copy(G0).lerp(G1, n);
    if (y > 3) tmp.lerp(G2, sstep(3, 8, y) * 0.8);
    // đường đất: rìa lởm chởm
    const edge = PATH_W * 0.72 + vnoise(x * 0.6, z * 0.6) * 0.7;
    tp.copy(P0).lerp(P1, vnoise(x * 0.5 + 3, z * 0.5) * 0.5 + 0.5);
    let pk = 1 - sstep(edge - 0.6, edge + 0.4, pd);
    for (const a of W.arenas) { const ad = Math.hypot(x - a.x, z - a.z); pk = Math.max(pk, 1 - sstep(a.r - 3.5, a.r - 1.5, ad) + (ad < a.r - 1 && ad > a.r - 2.4 ? 0 : 0)); }
    tmp.lerp(tp, pk);
    if ((W.water || W.lava) && y < -0.3) tmp.lerp(G2, 0.6);
    if (dw < 0.5 && dw > -1.2) tmp.multiplyScalar(0.92);
    col[i * 3] = tmp.r * 1.14; col[i * 3 + 1] = tmp.g * 1.14; col[i * 3 + 2] = tmp.b * 1.14;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  // vân đất lặp lại cho mặt đất bớt phẳng màu khi nhìn gần
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, map: S.q > 0 ? SH.detail : null }); m.userData.own = true;
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; W.group.add(mesh); W.terrain = mesh;
}
function makeMountains(C) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }); m.userData.own = true;
  const c0 = new THREE.Color(C.mount[0]), c1 = new THREE.Color(C.mount[1]);
  [[95, 38, 0.9], [150, 70, 0.6]].forEach(([dist, hmax, shade], li) => {
    const N = 90, pos = [], col = [], idx = [];
    const cx = 0, cz = W.zMax / 2, rx = dist + 40, rz = W.zMax / 2 + dist;
    for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI * 2, x = cx + Math.cos(a) * rx, z = cz + Math.sin(a) * rz;
      const h = hmax * (0.45 + 0.55 * Math.abs(fbm(i * 0.21 + li * 9, li * 3.1))) + vnoise(i * 1.3, li) * 5;
      pos.push(x, -12, z, x, h, z);
      const top = c1.clone().lerp(c0, 0.3 * li), bot = c0.clone().multiplyScalar(shade);
      col.push(bot.r, bot.g, bot.b, top.r, top.g, top.b);
      if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, m); mesh.material.side = THREE.DoubleSide; W.group.add(mesh);
  });
}
function makeLiquid(C) {
  const { color, mix, time, positionWorld, mx_noise_float, vec2, float } = TSL;
  const g = new THREE.PlaneGeometry(200, W.zMax + 100, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, W.zMax / 2);
  let m;
  const uvw = positionWorld.xz;
  if (W.water) {
    m = new THREE.MeshStandardNodeMaterial({ roughness: 0.08, metalness: 0.1, transparent: true });
    const n1 = mx_noise_float(uvw.mul(0.16).add(vec2(time.mul(0.06), time.mul(0.04)))), n2 = mx_noise_float(uvw.mul(0.5).sub(vec2(time.mul(0.1), 0)));
    m.colorNode = mix(color('#1d4a5a'), color('#4f8f9c'), n1.mul(0.5).add(0.5).add(n2.mul(0.15)));
    m.opacityNode = float(0.86);
    m.emissiveNode = color('#9fd8e0').mul(n2.mul(0.5).add(0.5).pow(float(6)).mul(0.35));
    W.liqY = -0.45;
  } else {
    m = new THREE.MeshStandardNodeMaterial({ roughness: 0.6, metalness: 0 });
    const n1 = mx_noise_float(uvw.mul(0.12).add(vec2(time.mul(0.03), time.mul(0.05)))).mul(0.5).add(0.5), n2 = mx_noise_float(uvw.mul(0.45).add(vec2(0, time.mul(0.12)))).mul(0.5).add(0.5);
    const k = n1.mul(0.7).add(n2.mul(0.3));
    m.colorNode = mix(color('#1a0804'), color('#ff5a10'), k.pow(float(2.2)));
    m.emissiveNode = mix(color('#a01800'), color('#ffc040'), k.pow(float(3))).mul(k.pow(float(1.5)).mul(2.6));
    W.liqY = -0.6;
  }
  m.userData.own = true;
  const mesh = new THREE.Mesh(g, m); mesh.position.y = W.liqY; mesh.receiveShadow = W.water; W.group.add(mesh);
  if (W.lava) { const pl = new THREE.PointLight(0xff6a20, 0, 30, 1.6); W.lavaLight = pl; W.group.add(pl); }
}
function placeOut(minD, maxD, near) {
  // tìm chỗ ngoài vùng đi được, thường sát mép để thành vách
  for (let t = 0; t < 30; t++) {
    let x, z;
    if (near && rnd() < 0.75) { const p = W.pts[rint(0, W.len)], side = rnd() < 0.5 ? -1 : 1, dd = PATH_W + minD + Math.pow(rnd(), 1.6) * (maxD - minD);
      x = p.x + side * dd + rnd(-2, 2); z = p.z + rnd(-3, 3); }
    else { x = rnd(-70, 70); z = rnd(-35, W.zMax - 10); }
    const d = W.hcache(x, z);
    if (d > minD && d < (near ? maxD + 6 : 999)) return { x, z, d };
  }
  return null;
}
function inst(name, n, s0, s1, opt) {
  opt = opt || {};
  const mat = opt.mat || W.propMat;
  const mesh = new THREE.InstancedMesh(geo(name), mat, n);
  mesh.castShadow = opt.shadow !== false; mesh.receiveShadow = true;
  const col = new THREE.Color(); let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) {
    const p = opt.place ? opt.place(i) : placeOut(opt.min != null ? opt.min : 1.2, opt.max || 16, opt.near !== false);
    if (!p) continue;
    const y = opt.y != null ? opt.y : hgt(p.x, p.z) - 0.05;
    if (opt.wet === true && y > -0.6) continue;
    if (opt.wet === false && (W.water || W.lava) && y < -0.2) continue;
    const s = rnd(s0, s1) * (p.s || 1);
    _q.setFromEuler(_e.set(opt.tilt ? rnd(-opt.tilt, opt.tilt) : 0, p.ry != null ? p.ry : rnd(0, Math.PI * 2), opt.tilt ? rnd(-opt.tilt, opt.tilt) : 0));
    _v3.set(p.x, y, p.z); _s3.set(s, s * (opt.sy ? rnd(opt.sy[0], opt.sy[1]) : 1), s);
    _m4.compose(_v3, _q, _s3); mesh.setMatrixAt(k, _m4);
    const b = rnd(0.82, 1.1); col.setRGB(b, b * rnd(0.95, 1.04), b * rnd(0.92, 1.02)); mesh.setColorAt(k, col);
    k++;
  }
  mesh.count = k; mesh.computeBoundingSphere && mesh.computeBoundingSphere();
  W.group.add(mesh); return mesh;
}
function makeProps(C) {
  W.propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.03 }); W.propMat.userData.own = true;
  C.props.forEach(([name, n, s0, s1]) => {
    const big = /mesa|tree|pillar/.test(name);
    inst(name, Math.round(n * (S.q === 0 ? 0.7 : 1)), s0, s1, { min: big ? 2.5 : 0.8, max: big ? 26 : 16, tilt: /bamboo|reeds/.test(name) ? 0.08 : 0.03, wet: false, sy: /bamboo/.test(name) ? [0.8, 1.5] : null, shadow: !/bush|reeds/.test(name) || S.q >= 2 });
  });
  if (W.water) inst('p_lotus', 120, 0.8, 1.4, { min: 2, max: 30, wet: true, y: W.liqY + 0.02, shadow: false });
  if (W.lava) {
    const cm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: 0xff4010, emissiveIntensity: 0.35 }); cm.userData.own = true;
    inst('p_crystal', 30, 0.8, 1.3, { min: 1, max: 12, mat: cm });
  }
  // đá ven đường nhỏ, cho cảm giác lối mòn
  inst(W.lava ? 'p_rockD' : W.ch === 2 ? 'p_rockR' : 'p_rock', 90, 0.25, 0.55, { min: -0.6, max: 1.2, shadow: S.q >= 2 });
}
function makeGrass(C) {
  W.grass = null; if (W.lava || W.ch === 5) return;
  const tint = W.ch === 2 ? ['#7a6a2a', '#d8c070'] : W.ch === 3 ? ['#2e5a2a', '#9cc26a'] : ['#2a5a1a', '#a6d860'];
  const pos = [], col = [], c0 = new THREE.Color(tint[0]), c1 = new THREE.Color(tint[1]);
  for (let b = 0; b < 5; b++) {
    const a = b / 5 * Math.PI * 2 + rnd(0, 0.6), r = rnd(0.02, 0.12), x = Math.cos(a) * r, z = Math.sin(a) * r, w = 0.05, h = rnd(0.35, 0.6), lx = Math.cos(a + 1.57) * w, lz = Math.sin(a + 1.57) * w, tx = Math.cos(a) * rnd(0.08, 0.22), tz = Math.sin(a) * rnd(0.08, 0.22);
    pos.push(x - lx, 0, z - lz, x + lx, 0, z + lz, x + tx, h, z + tz);
    col.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b, c1.r, c1.g, c1.b);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  let m;
  try {
    // cỏ lay theo gió: lệch đỉnh lá theo thời gian, mỗi bụi một nhịp riêng
    const { positionLocal, time, sin, hash, instanceIndex, vec3 } = TSL;
    m = new THREE.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
    const ph = hash(instanceIndex).mul(6.283), k = positionLocal.y.mul(positionLocal.y).mul(0.55);
    m.positionNode = positionLocal.add(vec3(sin(time.mul(1.9).add(ph)).mul(k), 0, sin(time.mul(1.4).add(ph.mul(1.7))).mul(k).mul(0.6)));
  } catch (e) { m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }); }
  m.userData.own = true;
  W.grassN = 4200;
  const mesh = new THREE.InstancedMesh(g, m, W.grassN); mesh.castShadow = false; mesh.receiveShadow = true;
  let k = 0; const col2 = new THREE.Color();
  for (let i = 0; i < W.grassN * 3 && k < W.grassN; i++) {
    const p = W.pts[rint(0, W.len)], ang = rnd(0, Math.PI * 2), rr = PATH_W * 0.55 + Math.pow(rnd(), 0.7) * 10;
    const x = p.x + Math.cos(ang) * rr, z = p.z + Math.sin(ang) * rr, pd = pathDistFull(x, z).d;
    if (pd < PATH_W * 0.7) continue;
    let inArena = false; for (const a of W.arenas) if (Math.hypot(x - a.x, z - a.z) < a.r - 1.6) inArena = true; if (inArena) continue;
    const y = hgt(x, z); if ((W.water) && y < -0.35) continue;
    const s = rnd(0.7, 1.5);
    _q.setFromEuler(_e.set(0, rnd(0, 6.28), 0)); _v3.set(x, y - 0.02, z); _s3.set(s, s * rnd(0.8, 1.3), s); _m4.compose(_v3, _q, _s3); mesh.setMatrixAt(k, _m4);
    const b = rnd(0.75, 1.15); col2.setRGB(b, b, b); mesh.setColorAt(k, col2); k++;
  }
  W.grassN = k; mesh.count = S.q === 0 ? 0 : S.q === 1 ? Math.min(k, 2200) : k;
  W.group.add(mesh); W.grass = mesh;
}
function makeArenaDeco(C) {
  const pil = [];
  W.arenas.forEach((a) => {
    const n = a.kind === 'boss' ? 10 : 8;
    for (let i = 0; i < n; i++) {
      const ang = i / n * Math.PI * 2 + 0.2, x = a.x + Math.cos(ang) * (a.r + 0.8), z = a.z + Math.sin(ang) * (a.r + 0.8);
      if (pathDistFull(x, z).d < PATH_W + 0.5) continue;
      pil.push({ x, z, ry: -ang, s: a.kind === 'boss' ? 1.25 : 1 });
    }
  });
  let i = 0; inst(W.ch === 1 || W.ch === 3 ? 'p_lantern' : 'p_pillar', pil.length, 1, 1, { place: () => pil[i++] || null });
  const B = W.arenas[2];
  inst('p_shrine', 1, 1.6, 1.6, { place: () => ({ x: B.x, z: B.z + B.r + 4, ry: Math.PI }) });
  // giếng hồi máu ở đầu đường và trước trận trùm
  W.wells = [{ x: W.pts[6].x + 3.2, z: W.pts[6].z }, { x: W.pts[W.len - 18].x - 3.2, z: W.pts[W.len - 18].z }];
  let wi = 0; inst('p_well', 2, 1, 1, { place: () => W.wells[wi++] || null });
  W.wells.forEach((w) => { const m = addMat('#7fe0ff', 0.5); m.map = DOT; m.userData.own = true; const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), m); s.position.set(w.x, hgt(w.x, w.z) + 1.2, w.z); w.glow = s; W.group.add(s); });
}
function makeLanterns(C) {
  // cột đèn / cổng dọc đường
  const L = [];
  for (let s = 14; s < W.len - 10; s += 26) { const p = W.pts[s], q = W.pts[s + 1], dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l; L.push({ x: p.x + nx * (PATH_W + 0.6), z: p.z + nz * (PATH_W + 0.6), ry: Math.atan2(dx, dz) }); }
  let i = 0; inst(W.ch === 4 ? 'p_pillar' : 'p_lantern', L.length, 0.9, 0.9, { place: () => L[i++] || null });
  const gp = W.pts[4]; inst('p_gate', 1, 1.25, 1.25, { place: () => ({ x: gp.x, z: gp.z, ry: 0 }) });
}
function makePickups(C) {
  W.chests = [];
  // ải càng cao càng nhiều rương; Tháp Yêu không có rương
  const cf = G.mode === 'tower' ? [] : (G.st || 1) >= 7 ? [0.16, 0.3, 0.52, 0.74, 0.86] : (G.st || 1) >= 4 ? [0.22, 0.4, 0.62, 0.82] : [0.22, 0.52, 0.82];
  cf.forEach((f, k) => {
    const s = Math.round(f * W.len), p = W.pts[s], q = W.pts[s + 1], dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), side = k % 2 ? 1 : -1;
    const x = p.x + (-dz / l) * side * (PATH_W - 1.0), z = p.z + (dx / l) * side * (PATH_W - 1.0);
    const g = part('p_chest', W.propMat, W.group, x, groundY(x, z), z); g.rotation.y = Math.atan2(dx, dz) + side * Math.PI / 2;
    W.chests.push({ x, z, g, open: false, t: 0 });
  });
  W.gems = []; W.orbs = []; W.pots = [];
}
function makeGate(a) {
  // tường linh khí bao đấu trường, bật khi đánh
  const m = addVMat(W.T.glow); m.opacity = 0; m.userData.own = true;
  const wall = new THREE.Mesh(SH.wallGeo, m); wall.position.set(a.x, groundY(a.x, a.z) - 0.2, a.z); wall.scale.set(a.r + 0.4, 4.5, a.r + 0.4); wall.visible = false; W.group.add(wall);
  // gai đá chặn lối vào và ra
  const sp = [];
  [-1, 1].forEach((dir) => {
    for (let s = a.s; s >= 0 && s <= W.len; s += dir) { const p = W.pts[s]; if (Math.hypot(p.x - a.x, p.z - a.z) > a.r + 0.3) {
      const q = W.pts[clamp(s + dir, 0, W.len)], dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1;
      for (let i = -3; i <= 3; i++) sp.push({ x: p.x + (-dz / l) * i * 1.4, z: p.z + (dx / l) * i * 1.4 });
      break; } }
  });
  const mesh = new THREE.InstancedMesh(geo('p_spike'), W.propMat, sp.length); mesh.castShadow = true;
  sp.forEach((p, i) => { p.y0 = groundY(p.x, p.z); p.ry = rnd(0, 6.28); p.sc = rnd(0.9, 1.3); });
  const c = new THREE.Color(1, 1, 1); sp.forEach((p, i) => mesh.setColorAt(i, c));
  W.group.add(mesh);
  const gate = { a, wall, mesh, sp, up: 0, target: 0 };
  setGate(gate, 0); return gate;
}
function setGate(g, v) {
  g.up = v;
  g.sp.forEach((p, i) => { const h = lerp(-2.6, 0, v); _q.setFromEuler(_e.set(0, p.ry, 0)); _v3.set(p.x, p.y0 + h, p.z); _s3.set(p.sc, p.sc * 1.2, p.sc); _m4.compose(_v3, _q, _s3); g.mesh.setMatrixAt(i, _m4); });
  g.mesh.instanceMatrix.needsUpdate = true; g.mesh.visible = v > 0.01;
  g.wall.visible = v > 0.01; g.wall.material.opacity = 0.35 * v;
}

/* ================= nhân vật ================= */
const HIP = 0.885, TOR = HIP + 0.07;
// chiều dài từ chuôi tới mũi của vũ khí cận chiến, dùng cho vệt chém
const TIPL = { kiem: 1.04, dao: 0.82, riu: 0.99, giao: 1.68 };
function blob(parent, r) { const b = new THREE.Mesh(SH.blobGeo, SH.blobMat); b.scale.set(r, 1, r); b.position.y = 0.03; b.renderOrder = 1; parent.add(b); return b; }
function makeHero() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mat = charMat(0.62);
  const R = { root, body, mat, gear: [] };
  R.hip = part('h_hip', mat, body, 0, HIP, 0);
  R.torso = part('h_torso', mat, R.hip, 0, TOR - HIP, 0);
  R.head = part('h_head', mat, R.torso, 0, 0.52, 0);
  R.uL = part('h_uarm_L', mat, R.torso, 0.24, 0.43, 0); R.uR = part('h_uarm_R', mat, R.torso, -0.24, 0.43, 0);
  R.fL = part('h_farm_L', mat, R.uL, 0, -0.27, 0); R.fR = part('h_farm_R', mat, R.uR, 0, -0.27, 0);
  R.tL = part('h_thigh_L', mat, R.hip, 0.095, -0.1, 0); R.tR = part('h_thigh_R', mat, R.hip, -0.095, -0.1, 0);
  R.sL = part('h_shin_L', mat, R.tL, 0, -0.42, 0); R.sR = part('h_shin_R', mat, R.tR, 0, -0.42, 0);
  R.wR = new THREE.Group(); R.wR.position.set(0, -0.265, 0); R.fR.add(R.wR);
  R.wL = new THREE.Group(); R.wL.position.set(0, -0.265, 0); R.fL.add(R.wL);
  R.shadow = blob(root, 1.1);
  // vòng khiên Kim Cương
  R.ward = new THREE.Mesh(SH.ringGeo, addMat('#9fe8ff', 0.8)); R.ward.scale.setScalar(0.9); R.ward.position.y = 0.06; R.ward.visible = false; root.add(R.ward);
  R.cape = makeCape(R);
  return R;
}
// mặc đồ: gắn mô hình giáp lên từng khớp, đổi vũ khí theo món đang dùng
function dressHero() {
  const R = HERO;
  for (const m of R.gear) if (m.parent) m.parent.remove(m);
  R.gear.length = 0;
  const add = (name, it, parent) => { const m = gearMesh(name, it); parent.add(m); R.gear.push(m); return m; };
  const mu = eqItem('mu'), gp = eqItem('giap'), ga = eqItem('gang'), qu = eqItem('quan'), gy = eqItem('giay'), vk = eqItem('vk'), dc = eqItem('dc');
  if (mu) add(D.armorBase(mu).m, mu, R.head);
  if (gp) { const b = D.armorBase(gp); add(b.m, gp, R.torso); if (b.vai) { add(b.vai + '_L', gp, R.uL); add(b.vai + '_R', gp, R.uR); } }
  if (ga) { const m = D.armorBase(ga).m; add(m + '_L', ga, R.fL); add(m + '_R', ga, R.fR); }
  if (qu) { const b = D.armorBase(qu); add(b.m + '_L', qu, R.tL); add(b.m + '_R', qu, R.tR); if (b.vay) add('a_vay', qu, R.hip); }
  if (gy) { const m = D.armorBase(gy).m; add(m + '_L', gy, R.sL); add(m + '_R', gy, R.sR); }
  if (dc) add(D.armorBase(dc).m, dc, R.torso);
  const it = vk || { s: 'vk', b: 'kiem', r: 0 }, wk = it.b, Wd = D.WEAP[wk], wm = D.weapModel(it);
  R.wk = wk; R.cls = Wd.cls; R.wpn2 = null;
  R.wR.rotation.set(0, 0, 0); R.wL.rotation.set(0, 0, 0);
  if (wk === 'cung' || wk === 'sam') R.wpn = add(wm, it, R.wL);
  else { R.wpn = add(wm, it, R.wR); if (wk === 'no') R.wpn.rotation.z = Math.PI; }
  if (wk === 'dao') R.wpn2 = add(wm, it, R.wL);
  R.glowCol = new THREE.Color(Wd.glow || D.RAR[it.r].pal.glow);
  R.trailCol = Wd.glow || (it.r >= 2 ? D.RAR[it.r].pal.glow : '#fff6dc');
  if (TRAIL) TRAIL.mat.color.set(R.trailCol);
  document.documentElement.style.setProperty('--el', Wd.glow || (it.r >= 2 ? D.RAR[it.r].col : '#ffe28a'));
}

/* ---------- áo choàng vải: lưới hạt nối ràng buộc, mô phỏng Verlet ---------- */
const CNX = 7, CNY = 10, CLEN = 0.98;
function makeCape(R) {
  const n = CNX * CNY, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
  const red = new THREE.Color('#a8222a'), dark = new THREE.Color('#5e1016'), gold = new THREE.Color('#e9b24a');
  for (let j = 0; j < CNY; j++) for (let i = 0; i < CNX; i++) {
    const k = j * CNX + i, edge = i === 0 || i === CNX - 1 || j === CNY - 1;
    const c = edge ? gold : red.clone().lerp(dark, j / (CNY - 1) * 0.55);
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    if (i < CNX - 1 && j < CNY - 1) { const a = k, b = k + 1, c2 = k + CNX, d = k + CNX + 1; idx.push(a, c2, b, b, c2, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  g.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  // ràng buộc: ngang, dọc, chéo; độ rộng loe dần về gấu áo
  const cons = [], wAt = (j) => lerp(0.36, 0.66, j / (CNY - 1)), dy = CLEN / (CNY - 1);
  const add = (a, b, r) => cons.push(a, b, r);
  for (let j = 0; j < CNY; j++) for (let i = 0; i < CNX; i++) {
    const k = j * CNX + i, w = wAt(j) / (CNX - 1);
    if (i < CNX - 1) add(k, k + 1, w);
    if (j < CNY - 1) add(k, k + CNX, dy);
    if (i < CNX - 1 && j < CNY - 1) { const w2 = (wAt(j) + wAt(j + 1)) / 2 / (CNX - 1), d = Math.hypot(w2, dy); add(k, k + CNX + 1, d); add(k + 1, k + CNX, d); }
    if (j < CNY - 2) add(k, k + CNX * 2, dy * 2);
  }
  return { mesh, g, pos, prev: new Float32Array(n * 3), cons: new Float32Array(cons), n, init: false, last: null, wind: 0 };
}
const _cv = { a: null, b: null, c: null, f: null, s: null };
function capeReset() { if (HERO && HERO.cape) HERO.cape.init = false; }
function updCape(dt) {
  const R = HERO, C = R.cape; if (!C) return;
  if (!_cv.a) { _cv.a = new THREE.Vector3(); _cv.b = new THREE.Vector3(); _cv.c = new THREE.Vector3(); _cv.f = new THREE.Vector3(); _cv.s = new THREE.Vector3(); }
  R.root.updateMatrixWorld(true);
  const p = C.pos, q = C.prev, v = _cv.a;
  // điểm treo trên vai sau lưng, theo khung thân
  const anchor = (i, out) => out.set(lerp(-0.18, 0.18, i / (CNX - 1)), 0.4, -0.15).applyMatrix4(R.torso.matrixWorld);
  anchor((CNX - 1) / 2, v);
  if (C.last && v.distanceTo(C.last) > 2) C.init = false;
  C.last = (C.last || new THREE.Vector3()).copy(v);
  if (!C.init) {
    for (let j = 0; j < CNY; j++) for (let i = 0; i < CNX; i++) { anchor(i, v); const k = (j * CNX + i) * 3; p[k] = v.x; p[k + 1] = v.y - j * CLEN / (CNY - 1); p[k + 2] = v.z; q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; }
    C.init = true;
  }
  dt = Math.min(dt, 1 / 30);
  C.tt = (C.tt || 0) + dt; const tnow = C.tt;
  C.wind = 0.6 + Math.sin(tnow * 0.7) * 0.35 + Math.sin(tnow * 2.3) * 0.2;
  const wx = Math.sin(tnow * 0.3) * C.wind * 2.2, wz = Math.cos(tnow * 0.23) * C.wind * 2.2;
  const steps = 2, h = dt / steps, h2 = h * h;
  // khung thân: tâm và hướng mặt để giữ vạt áo phía sau lưng
  const tc = _cv.c.setFromMatrixPosition(R.torso.matrixWorld), fw = _cv.f.set(0, 0, 1).transformDirection(R.torso.matrixWorld);
  const hipC = _cv.s.setFromMatrixPosition(R.hip.matrixWorld);
  for (let st = 0; st < steps; st++) {
    for (let j = 1; j < CNY; j++) for (let i = 0; i < CNX; i++) {
      const k = (j * CNX + i) * 3, x = p[k], y = p[k + 1], z = p[k + 2];
      // gió thổi và vạt áo phần phật, càng chạy nhanh càng mạnh
      const sp = Math.min(1, (P.speed || 0) / 6), fl = (Math.sin(tnow * 7.5 - j * 0.9 + i * 0.7) + Math.sin(tnow * 12.3 - j * 1.4 - i * 0.5) * 0.45) * (1.4 + sp * 9) * (j / CNY);
      // vận tốc có trần để vạt áo không quật lên đầu khi lộn, chém
      let vx = (x - q[k]) * 0.993, vy = (y - q[k + 1]) * 0.993, vz = (z - q[k + 2]) * 0.993;
      const bx = (P.vx || 0) * h, bz = (P.vz || 0) * h, rx = vx - bx, rz = vz - bz, vm = Math.hypot(rx, vy, rz), cap = 6 * h; if (vm > cap) { const f = cap / vm; vx = bx + rx * f; vy *= f; vz = bz + rz * f; }
      p[k] += vx + (wx - fw.x * (1 + sp * 1.3) + fl * fw.z) * h2;
      p[k + 1] += vy + (-9.8 + fl * 0.5) * h2;
      p[k + 2] += vz + (wz - fw.z * (1 + sp * 1.3) - fl * fw.x) * h2;
      q[k] = x; q[k + 1] = y; q[k + 2] = z;
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < CNX; i++) { anchor(i, v); const k = i * 3; p[k] = v.x; p[k + 1] = v.y; p[k + 2] = v.z; }
      const cs = C.cons;
      for (let c = 0; c < cs.length; c += 3) {
        const a = cs[c] * 3, b = cs[c + 1] * 3, r = cs[c + 2];
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const f = (d - r) / d * 0.5, wa = a < CNX * 3 ? 0 : 1, wb = b < CNX * 3 ? 0 : 1, s = wa + wb || 1;
        p[a] += dx * f * 2 * wa / s; p[a + 1] += dy * f * 2 * wa / s; p[a + 2] += dz * f * 2 * wa / s;
        p[b] -= dx * f * 2 * wb / s; p[b + 1] -= dy * f * 2 * wb / s; p[b + 2] -= dz * f * 2 * wb / s;
      }
      // va chạm: thân, hông, không cho vạt áo lọt ra trước ngực, không xuyên đất
      for (let j = 1; j < CNY; j++) for (let i = 0; i < CNX; i++) {
        const k = (j * CNX + i) * 3;
        let dx = p[k] - tc.x, dy = p[k + 1] - tc.y - 0.18, dz = p[k + 2] - tc.z, d = Math.hypot(dx, dy, dz);
        if (d < 0.27) { const f = (0.27 - d) / (d || 1); p[k] += dx * f; p[k + 1] += dy * f; p[k + 2] += dz * f; }
        dx = p[k] - hipC.x; dy = p[k + 1] - hipC.y + 0.05; dz = p[k + 2] - hipC.z; d = Math.hypot(dx, dy, dz);
        if (d < 0.26) { const f = (0.26 - d) / (d || 1); p[k] += dx * f; p[k + 1] += dy * f; p[k + 2] += dz * f; }
        const lim = j < 5 ? -0.13 : -0.04, fd = (p[k] - tc.x) * fw.x + (p[k + 2] - tc.z) * fw.z;
        if (fd > lim && p[k + 1] > hipC.y - 0.6) { p[k] -= fw.x * (fd - lim); p[k + 2] -= fw.z * (fd - lim); }
        const gy = (G.on ? hgt(p[k], p[k + 2]) : P.pos.y) + 0.03; if (p[k + 1] < gy) p[k + 1] = gy;
        const top = v.y + 0.1 - j * 0.04; if (p[k + 1] > top) p[k + 1] = top;
      }
    }
  }
  C.g.attributes.position.needsUpdate = true; C.g.computeVertexNormals();
  C.mesh.visible = R.body.visible && R.root.visible;
}

/* ---------- vệt sáng theo mũi vũ khí cận chiến ---------- */
let TRAIL = null;
const TRN = 14;
function makeTrail() {
  const pos = new Float32Array(TRN * 2 * 3), col = new Float32Array(TRN * 2 * 3), idx = [];
  for (let i = 0; i < TRN - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  g.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const mat = addVMat('#fff6dc'); mat.opacity = 1;
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  TRAIL = { mesh, g, pos, col, mat, pts: [], on: 0 };
}
const _tA = { a: null, b: null };
function updTrail(dt, on) {
  if (!TRAIL) return;
  if (!_tA.a) { _tA.a = new THREE.Vector3(); _tA.b = new THREE.Vector3(); }
  const T = TRAIL, R = HERO, L = TIPL[R.wk];
  if (on && L) {
    const h = R.wpn2 && P.combo % 2 === 1 && R.wk === 'dao' ? R.wL : R.wR;
    _tA.a.set(0, L * 0.35, 0); h.localToWorld(_tA.a); _tA.b.set(0, L, 0); h.localToWorld(_tA.b);
    T.pts.unshift([_tA.a.x, _tA.a.y, _tA.a.z, _tA.b.x, _tA.b.y, _tA.b.z]); if (T.pts.length > TRN) T.pts.length = TRN;
    T.on = 0.18;
  } else { T.on -= dt; if (T.pts.length) T.pts.pop(); }
  if (T.pts.length < 2 || T.on <= 0) { T.mesh.visible = false; if (T.on <= 0) T.pts.length = 0; return; }
  T.mesh.visible = true;
  const n = T.pts.length;
  for (let i = 0; i < TRN; i++) {
    const s = T.pts[Math.min(i, n - 1)], f = i < n ? 1 - i / (n - 1) : 0;
    T.pos.set(s, i * 6);
    const c = f * f * 0.9; T.col[i * 6] = c * 0.25; T.col[i * 6 + 1] = c * 0.25; T.col[i * 6 + 2] = c * 0.25; T.col[i * 6 + 3] = c; T.col[i * 6 + 4] = c; T.col[i * 6 + 5] = c;
  }
  T.g.attributes.position.needsUpdate = true; T.g.attributes.color.needsUpdate = true; T.g.computeBoundingSphere();
}

/* ================= người chơi ================= */
const P = { pos: null, vel: null, yaw: 0, hp: 100, max: 100, sp: 0, st: 'idle', t: 0, combo: 0, queued: false, iT: 0, walk: 0, rollDir: 0, dead: false, lastAtk: 0, god: false,
  spin: 0, ward: 0, wardCd: 0, leg: {}, speed: 0, potCd: 0, thanT: 0, wk: 'kiem', cls: 'can' };
let HERO;
function heroStats() {
  const a = {}; for (const k in D.AFF) a[k] = 0;
  let def = 0, hp = 0, ap = 0; P.leg = {};
  D.SLOTS.forEach((s) => {
    const it = eqItem(s.id); if (!it) return;
    if (it.s === 'nhan') ap += D.mainVal(it);
    else if (it.s === 'dc') hp += D.mainVal(it);
    else if (it.s !== 'vk') { def += D.mainVal(it); hp += Math.round((it.hp || 0) * (1 + it.p * 0.08)); }
    for (const k in it.a) if (k in a) a[k] += it.a[k];
    if (it.l) P.leg[it.l] = 1;
    if (it.l2) P.leg[it.l2] = 1;
  });
  const vk = eqItem('vk'); P.wk = vk ? vk.b : 'kiem'; P.W = D.WEAP[P.wk]; P.cls = P.W.cls;
  P.wdmg = vk ? D.mainVal(vk) : 7;
  const was = P.max || 100;
  const tn = S.tn;
  P.max = Math.round((100 + hp + a.hp + (S.lv - 1) * 6 + tn.vit * 14) * (1 + a.hpP / 100)); P.def = Math.round(def + a.def); P.atkPct = (a.atk + ap + tn.str) / 100;
  P.crit = Math.min(0.75, 0.05 + (a.crit + tn.agi * 0.4) / 100); P.critD = 1.5 + a.critD / 100; P.as = 1 + (a.aspd + tn.agi * 0.6) / 100; P.mv = 1 + Math.min(60, a.spd) / 100;
  P.regen = a.regen + tn.spi * 0.03; P.spMul = 1 + (a.skill + tn.spi * 1.5) / 100; P.aff = a; P.ap = ap;
  // chỉ số mới, có mức trần: né 35%, giảm sát thương 40%, hồi lướt 50%
  P.skD = a.skillD / 100; P.eliteK = a.elite / 100; P.dodge = Math.min(35, a.dodge) / 100; P.red = Math.min(40, a.red) / 100; P.thorn = a.thorn / 100;
  P.cdr = Math.min(50, a.cdr) / 100; P.potK = a.potion / 100; P.goldK = a.gold / 100; P.xpK = a.xp / 100;
  P.hp = clamp(P.hp * P.max / was, 1, P.max);
  if (!P.leg.kc) P.ward = 0;
}
const input = { x: 0, y: 0, mag: 0, wx: 0, wz: 0 };
const cam = { yaw: 0, pitch: 0.38, dist: 8.2, shake: 0 };
// bảng đòn cận chiến: thời lượng, lúc trúng, kiểu vệt (dọc v, ngang h, xoay s, đâm t), tầm, nửa góc quét, hệ số, lao tới, đẩy lùi
const MELEE = {
  kiem: [{ dur: 0.44, hit: 0.17, arc: 'v', range: 2.6, ang: 1.25, mul: 1, lunge: 3.2, kb: 4 }, { dur: 0.44, hit: 0.17, arc: 'h', range: 2.7, ang: 1.35, mul: 1.1, lunge: 3.2, kb: 4 },
    { dur: 0.66, hit: 0.24, hit2: 0.42, arc: 's', range: 3.1, ang: 3.2, mul: 0.9, lunge: 2, kb: 7, big: 1 }],
  riu: [{ dur: 0.62, hit: 0.3, arc: 'v', range: 2.9, ang: 1.4, mul: 1, lunge: 2.4, kb: 8, big: 1, shake: 0.3 }, { dur: 0.7, hit: 0.32, arc: 'h', range: 3.1, ang: 1.9, mul: 1.25, lunge: 2, kb: 10, big: 1, shake: 0.35 }],
  dao: [{ dur: 0.28, hit: 0.1, arc: 'h', range: 2.3, ang: 1.2, mul: 1, lunge: 2.6, kb: 2, side: 1 }, { dur: 0.28, hit: 0.1, arc: 'h', range: 2.3, ang: 1.2, mul: 1, lunge: 2.6, kb: 2, side: -1 },
    { dur: 0.28, hit: 0.1, arc: 'v', range: 2.3, ang: 1.2, mul: 1.1, lunge: 2.6, kb: 2, side: 1 }, { dur: 0.5, hit: 0.16, hit2: 0.32, arc: 's', range: 2.8, ang: 3.2, mul: 0.9, lunge: 1.5, kb: 5, big: 1 }],
  giao: [{ dur: 0.42, hit: 0.17, arc: 't', range: 4.4, ang: 0.42, mul: 1, lunge: 2.8, kb: 4 }, { dur: 0.42, hit: 0.17, arc: 't', range: 4.4, ang: 0.42, mul: 1.05, lunge: 2.8, kb: 4 },
    { dur: 0.62, hit: 0.26, arc: 'h', range: 3.9, ang: 2.2, mul: 1.3, lunge: 1.6, kb: 8, big: 1 }]
};
// tầm xa và ma pháp: lúc bắn, tốc độ đạn, kiểu đạn
const RANGED = {
  cung: { dur: 0.42, hit: 0.16, sp: 30, kind: 'arrow', mul: 1 }, no: { dur: 0.72, hit: 0.26, sp: 36, kind: 'bolt', pierce: 1, mul: 1 },
  hoa: { dur: 0.6, hit: 0.27, sp: 17, kind: 'fire', r: 2.6, mul: 1 }, bang: { dur: 0.5, hit: 0.21, sp: 25, kind: 'ice', pierce: 1, mul: 1 },
  sam: { dur: 0.55, hit: 0.2, kind: 'chain', mul: 1 }
};
function curAtk() { return P.cls === 'can' ? MELEE[P.wk][P.combo] || MELEE[P.wk][0] : RANGED[P.wk]; }
function pdmg(mul) { return P.wdmg * mul * (1 + P.atkPct); }
function startAttack() {
  if (P.dead || P.spin > 0) return;
  if (P.st === 'atk') { P.queued = true; return; }
  if (P.st === 'roll' || P.st === 'hurt' && P.t < 0.15) { P.queued = true; return; }
  const melee = P.cls === 'can';
  if (melee) { const tab = MELEE[P.wk]; P.combo = (performance.now() - P.lastAtk < 650 / P.as + 120 && P.combo < tab.length - 1) ? P.combo + 1 : 0; }
  else P.combo = (P.combo + 1) % 2;
  P.st = 'atk'; P.t = 0; P.hitDone = 0; P.queued = false; P.lastAtk = performance.now();
  const dir = input.mag > 0.2 ? Math.atan2(input.wx, input.wz) : (melee ? null : P.yaw);
  const t = nearestEnemy(P.pos.x, P.pos.z, melee ? 6.5 : 16, dir);
  if (t) P.yaw = Math.atan2(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
  else if (input.mag > 0.2) P.yaw = Math.atan2(input.wx, input.wz);
  P.aim = t;
  if (melee) { A.play('swing', P.combo % 3); slashFx(curAtk()); }
}
function startRoll() {
  if (P.dead || P.st === 'roll' || P.rollCd > 0) return;
  P.st = 'roll'; P.t = 0; P.iT = Math.max(P.iT, 0.4); P.rollCd = 0.55 * (1 - (P.cdr || 0));
  if (P.leg.than) P.thanT = performance.now() + 1600;
  P.rollDir = input.mag > 0.2 ? Math.atan2(input.wx, input.wz) : P.yaw; P.yaw = P.rollDir;
  A.play('dodge');
  burst(P.pos.x, P.pos.y + 0.2, P.pos.z, 10, { sp: 2.2, up: 0.3, life: 0.5, s: 0.5, c: _c.set(W.C.path[1]), dr: 3 });
  if (P.leg.phong) {
    // Cuồng Phong: lướt né cuốn theo lốc gió
    ringFx(P.pos.x, P.pos.z, 3, '#c8fff0', 0.4);
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.28; emit(PT, P.pos.x + Math.cos(a) * 1.4, P.pos.y + 0.5, P.pos.z + Math.sin(a) * 1.4, { vx: -Math.sin(a) * 6, vz: Math.cos(a) * 6, vy: 2, life: 0.45, s: 0.35, c: _c.set('#c8fff0'), dr: 2 }); }
    areaHit(P.pos.x, P.pos.z, 2.8, pdmg(1.2), { kb: 6, src: 'proc' });
  }
}
function updPlayer(dt) {
  P.iT -= dt; P.rollCd -= dt; if (P.potCd > 0) P.potCd = Math.max(0, P.potCd - dt);
  if (P.leg.kc && !P.ward) { P.wardCd -= dt; if (P.wardCd <= 0) { P.ward = 1; ringFx(P.pos.x, P.pos.z, 1.4, '#9fe8ff', 0.35); } }
  if (!P.dead && P.regen > 0 && P.hp < P.max) P.hp = Math.min(P.max, P.hp + P.regen * dt);
  let spd = 0, mvx = 0, mvz = 0;
  const moveIn = (s) => { if (input.mag > 0.05) { const ty = Math.atan2(input.wx, input.wz), k = Math.min(1, input.mag * 1.15); mvx = Math.sin(ty) * s * k; mvz = Math.cos(ty) * s * k; return ty; } return null; };
  if (P.spin > 0) P.spin -= dt;
  if (P.dead) { P.t += dt; }
  else if (P.st === 'roll') {
    P.t += dt; const k = P.t / 0.42; spd = 11 * (1 - k * 0.7) * Math.min(1.25, P.mv);
    mvx = Math.sin(P.rollDir) * spd; mvz = Math.cos(P.rollDir) * spd;
    if (P.t > 0.42) { P.st = 'idle'; if (P.queued) { P.queued = false; startAttack(); } }
  } else if (P.st === 'atk') {
    const c = curAtk(); P.t += dt * P.as;
    if (P.cls === 'can') {
      if (P.t < c.hit + 0.05) { const l = c.lunge * (1 - P.t / (c.hit + 0.05)); mvx = Math.sin(P.yaw) * l; mvz = Math.cos(P.yaw) * l; }
      if (P.hitDone === 0 && P.t >= c.hit) { P.hitDone = 1; doSlash(c, c.hit2 ? 0.6 : 1); }
      if (c.hit2 && P.hitDone === 1 && P.t >= c.hit2) { P.hitDone = 2; doSlash(c, 0.6); }
      const last = P.combo >= MELEE[P.wk].length - 1;
      if (P.t >= c.dur) { P.st = 'idle'; if (P.queued) { P.queued = false; startAttack(); } }
      else if (P.queued && P.t > c.hit + 0.1 && !last) { P.queued = false; P.st = 'idle'; startAttack(); }
    } else {
      // vừa bắn vừa lùi chậm được
      const ty = moveIn(2.8 * P.mv);
      if (P.aim && P.aim.st !== 'dead') P.yaw += angD(P.yaw, Math.atan2(P.aim.pos.x - P.pos.x, P.aim.pos.z - P.pos.z)) * Math.min(1, dt * 20);
      else if (ty != null) P.yaw += angD(P.yaw, ty) * Math.min(1, dt * 10);
      if (!P.hitDone && P.t >= c.hit) { P.hitDone = 1; fireShot(c); }
      if (P.t >= c.dur) { P.st = 'idle'; if (P.queued) { P.queued = false; startAttack(); } }
    }
  } else if (P.st === 'hurt') {
    P.t += dt; mvx = P.kbx * (1 - P.t / 0.3); mvz = P.kbz * (1 - P.t / 0.3);
    if (P.t > 0.3) { P.st = 'idle'; if (P.queued) { P.queued = false; startAttack(); } }
  } else {
    const ty = moveIn(6.4 * P.mv * (P.spin > 0 ? 0.85 : 1));
    if (ty != null) { P.yaw += angD(P.yaw, ty) * Math.min(1, dt * 14); P.st = 'run'; } else P.st = 'idle';
  }
  if (G.atkHeld && (P.st === 'idle' || P.st === 'run') && !P.dead) startAttack();
  // di chuyển và giữ trong vùng đi được
  let nx = P.pos.x + mvx * dt, nz = P.pos.z + mvz * dt;
  const r = constrain(nx, nz, P.seg, G.lockArena); nx = r.x; nz = r.z; P.seg = r.s;
  P.pos.x = nx; P.pos.z = nz; P.pos.y = damp(P.pos.y, hgt(nx, nz), 20, dt);
  P.speed = Math.hypot(mvx, mvz); P.vx = mvx; P.vz = mvz;
  // hồi máu cạnh giếng
  for (const w of W.wells) { if (Math.hypot(P.pos.x - w.x, P.pos.z - w.z) < 3 && P.hp < P.max && !P.dead) { P.hp = Math.min(P.max, P.hp + P.max * 0.25 * dt); if (Math.random() < dt * 8) emit(PT, P.pos.x + rnd(-0.5, 0.5), P.pos.y + 0.3, P.pos.z + rnd(-0.5, 0.5), { vy: 1.6, life: 0.8, s: 0.25, c: _c.set('#8dff8a'), dr: 1 }); } }
  animHero(dt);
}
function constrain(x, z, hint, lockA) {
  if (lockA) { const dx = x - lockA.x, dz = z - lockA.z, d = Math.hypot(dx, dz), m = lockA.r - 0.6; if (d > m) { x = lockA.x + dx / d * m; z = lockA.z + dz / d * m; } return { x, z, s: hint }; }
  const pd = pathDist(x, z, hint);
  let ok = pd.d <= PATH_W;
  for (const a of W.arenas) if (Math.hypot(x - a.x, z - a.z) <= a.r - 0.4) ok = true;
  if (!ok) {
    let bx = pd.x + (x - pd.x) / (pd.d || 1) * PATH_W, bz = pd.z + (z - pd.z) / (pd.d || 1) * PATH_W, bd = Math.hypot(x - bx, z - bz);
    for (const a of W.arenas) { const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz) || 1, m = a.r - 0.4, ax = a.x + dx / d * m, az = a.z + dz / d * m, e = Math.hypot(x - ax, z - az); if (e < bd) { bd = e; bx = ax; bz = az; } }
    x = bx; z = bz;
  }
  return { x, z, s: pd.s };
}
function animHero(dt) {
  const R = HERO, k = 16, wk = R.wk, cls = R.cls;
  R.root.position.copy(P.pos); R.root.rotation.y = P.yaw;
  const t = performance.now() / 1000;
  const tg = { tx: 0, ty: 0, hy: 0, uLx: 0.1, uLz: 0.12, uRx: -0.15, uRz: -0.12, fL: -0.25, fR: -0.35, tL: 0, tR: 0, sL: 0, sR: 0, sw: 2.0, swL: 2.0, pitch: 0, by: 0, spin: 0, wa: 0.5 };
  const atk = P.st === 'atk' && !P.dead, c = atk ? curAtk() : null;
  if (P.dead) { tg.pitch = -1.45; tg.by = -0.55; tg.uLx = -2.6; tg.uRx = -2.6; }
  else if (P.st === 'run' || atk && cls !== 'can' && P.speed > 0.5) {
    P.walk += dt * P.speed * 1.55; const s = Math.sin(P.walk), cc = Math.cos(P.walk);
    tg.tL = -s * 0.75; tg.tR = s * 0.75; tg.sL = Math.max(0, -cc) * 1.1 + 0.1; tg.sR = Math.max(0, cc) * 1.1 + 0.1;
    tg.uLx = s * 0.6; tg.uRx = -0.4 - s * 0.25; tg.fL = -0.5; tg.fR = -0.6; tg.tx = 0.18; tg.by = Math.abs(cc) * 0.07;
  } else if (P.st === 'idle' || atk) {
    const b = Math.sin(t * 2.2); tg.by = b * 0.012; tg.uLx = 0.05 + b * 0.03; tg.tx = 0.03; tg.tL = -0.08; tg.tR = 0.12; tg.sL = 0.1; tg.sR = 0.12; tg.uRx = -0.35; tg.fR = -0.7;
  } else if (P.st === 'roll') {
    const f = clamp(P.t / 0.42, 0, 1); tg.pitch = f * Math.PI * 2; tg.by = -0.35 * Math.sin(f * Math.PI); tg.tL = -1.3; tg.tR = -1.3; tg.sL = 1.6; tg.sR = 1.6; tg.uLx = -1.2; tg.uRx = -1.2; tg.fL = -1; tg.fR = -1; tg.tx = 0.6;
  } else if (P.st === 'hurt') { tg.tx = -0.35; tg.uLx = -0.6; tg.uRx = -0.6; tg.hy = 0.3; }
  // tư thế cầm theo loại vũ khí
  if (!P.dead && P.st !== 'roll') {
    if (wk === 'cung') { tg.uLx = Math.min(tg.uLx, -0.2); tg.fL = -0.4; }
    else if (wk === 'no') { tg.uRx = -0.6; tg.fR = -0.95; tg.uLx = -0.5; tg.fL = -1.1; tg.uLz = -0.1; }
    else if (wk === 'hoa' || wk === 'bang') { tg.uRx = Math.min(tg.uRx, -0.3); tg.fR = -0.5; }
    else if (wk === 'sam') { tg.uLx = -0.75; tg.fL = -1.05; tg.uLz = -0.15; }
    else if (wk === 'giao') { tg.uRx = -0.45; tg.fR = -0.75; tg.wa = 0.35; }
    else if (wk === 'dao') { tg.uLx = Math.min(tg.uLx, -0.3); tg.fL = -0.7; }
  }
  if (atk) {
    const f = clamp(P.t / c.dur, 0, 1), w = c.hit / c.dur, back = f < w ? 0 : sstep(w, 1, f);
    if (cls === 'can') {
      tg.sw = Math.PI; tg.swL = Math.PI; tg.tL = -0.5; tg.tR = 0.4; tg.sL = 0.4; tg.sR = 0.2; tg.by = -0.06;
      if (wk !== 'dao') { tg.uLx = -0.4; tg.uLz = 0.6; }
      const s2 = sstep(w * 0.3, w + 0.05, f);
      if (c.arc === 's') { const sp = sstep(0.12, 0.85, f); tg.spin = sp * Math.PI * 2; tg.uRx = -1.35; tg.uRz = -1.2; tg.uLz = 1.2; tg.uLx = -1.3; tg.fR = -0.1; tg.fL = -0.1; tg.by = 0.25 * Math.sin(sp * Math.PI); tg.tx = 0.25; tg.wa = Math.PI / 2; }
      else if (c.arc === 't') { const th = sstep(w * 0.45, w, f); tg.uRx = lerp(-0.9, -1.55, th); tg.fR = lerp(-0.9, -0.05, th); tg.ty = lerp(0.35, -0.3, th); tg.tx = lerp(0, 0.3, th); tg.wa = Math.PI / 2; tg.uLx = -1.0; tg.fL = -0.9; tg.uLz = -0.2; }
      else if (c.arc === 'v') { const a = f < w * 0.6 ? sstep(0, w * 0.6, f) : 1, s3 = sstep(w * 0.55, w + 0.05, f); tg.uRx = lerp(lerp(-0.3, -2.9, a), -0.55, s3); tg.uRz = lerp(-0.2, 0.35, s3); tg.ty = lerp(0.45, -0.45, s3); tg.tx = lerp(-0.1, 0.35, s3); tg.fR = lerp(-0.8, -0.1, s3); }
      else if (c.side === -1) { tg.uLx = -1.45; tg.uLz = lerp(0.9, -0.2, s2); tg.ty = lerp(-1.1, 1.15, s2); tg.fL = -0.15; tg.tx = 0.2; tg.uRx = -0.4; tg.fR = -0.8; tg.sw = 2.0; }
      else { tg.uRx = -1.45; tg.uRz = lerp(-0.9, 0.2, s2); tg.ty = lerp(1.1, -1.15, s2); tg.fR = -0.15; tg.tx = 0.2; tg.wa = Math.PI / 2; }
      if (back && c.arc !== 's') { for (const kk of ['uRx', 'uRz', 'ty']) tg[kk] = lerp(tg[kk], kk === 'uRx' ? -0.5 : 0, back * 0.6); }
    } else if (wk === 'cung') {
      const dr = f < w ? sstep(0, w, f) : 1 - back;
      tg.uLx = -1.5; tg.uLz = 0.05; tg.fL = -0.02; tg.uRx = -1.5; tg.uRz = lerp(0.1, 0.45, dr); tg.fR = lerp(-0.4, -1.9, dr); tg.ty = 0.45; tg.hy = -0.35;
    } else if (wk === 'no') {
      const rc = f > w ? Math.max(0, 1 - (f - w) * 6) : 0;
      tg.uRx = -1.45 + rc * 0.3; tg.fR = -0.2; tg.uLx = -1.3 + rc * 0.25; tg.fL = -0.55; tg.uLz = -0.25; tg.tx = -rc * 0.08;
    } else if (wk === 'sam') {
      const th = f < w ? sstep(0, w, f) : 1 - back * 0.7;
      tg.uLx = -0.95; tg.fL = -1.0; tg.uRx = lerp(-0.9, -1.55, th); tg.fR = lerp(-1.2, -0.05, th); tg.uRz = lerp(-0.3, 0.1, th); tg.ty = lerp(0.2, -0.15, th);
    } else {
      // trượng: giơ lên rồi chỉ về phía trước
      const up = f < w * 0.7 ? sstep(0, w * 0.7, f) : 1, th = sstep(w * 0.6, w, f);
      tg.uRx = lerp(lerp(-0.3, -2.4, up), -1.45, th); tg.fR = lerp(-0.5, -0.05, th); tg.ty = lerp(0.3, -0.2, th); tg.wa = lerp(0, 1.25, th) * (1 - back * 0.6);
    }
  }
  if (P.spin > 0 && !P.dead) { tg.uRx = -1.45; tg.uRz = -1.1; tg.uLx = -1.4; tg.uLz = 1.1; tg.fR = -0.1; tg.fL = -0.1; tg.tx = 0.15; tg.wa = Math.PI / 2; tg.sw = Math.PI; tg.swL = Math.PI; }
  const L = (o, a, v, kk) => { o.rotation[a] = damp(o.rotation[a], v, kk || k, dt); };
  L(R.torso, 'x', tg.tx); L(R.torso, 'y', tg.ty, 24); L(R.head, 'y', tg.hy - tg.ty * 0.5);
  L(R.uL, 'x', tg.uLx, 24); L(R.uL, 'z', tg.uLz, 24); L(R.uR, 'x', tg.uRx, 26); L(R.uR, 'z', tg.uRz, 26);
  L(R.fL, 'x', tg.fL, 24); L(R.fR, 'x', tg.fR, 26);
  L(R.tL, 'x', tg.tL); L(R.tR, 'x', tg.tR); L(R.sL, 'x', tg.sL); L(R.sR, 'x', tg.sR);
  // tay cầm vũ khí: cận chiến theo góc vung, còn lại giữ thẳng đứng hoặc chĩa về trước
  const rR = R.uR.rotation.x + R.fR.rotation.x, rL = R.uL.rotation.x + R.fL.rotation.x;
  if (wk === 'kiem' || wk === 'riu' || wk === 'dao') { L(R.wR, 'x', tg.sw, 20); L(R.wL, 'x', tg.swL, 20); }
  else if (wk === 'giao') R.wR.rotation.x = damp(R.wR.rotation.x, tg.wa - rR, 22, dt);
  else if (wk === 'cung') R.wL.rotation.x = -rL;
  else if (wk === 'no') R.wR.rotation.x = -Math.PI / 2 - rR;
  else if (wk === 'sam') { R.wL.rotation.x = -rL - 1.1; R.wL.rotation.z = 0.25; }
  else R.wR.rotation.x = damp(R.wR.rotation.x, tg.wa - rR, 22, dt);
  R.body.position.y = damp(R.body.position.y, tg.by, 18, dt);
  if (P.st === 'roll') { R.hip.rotation.x = tg.pitch; R.body.rotation.x = 0; }
  else { R.hip.rotation.x = damp(R.hip.rotation.x % (Math.PI * 2), 0, 20, dt); R.body.rotation.x = damp(R.body.rotation.x, P.dead ? tg.pitch : 0, 8, dt); }
  R.body.rotation.y = P.spin > 0 ? (t * 15) % (Math.PI * 2) : tg.spin;
  const blink = P.iT > 0 && P.st !== 'roll' && !P.dead && (t * 18 | 0) % 2 === 0 && G.on;
  R.body.visible = !blink;
  R.mat.emissive.setRGB(P.spin > 0 ? 0.12 : 0, P.spin > 0 ? 0.1 : 0, 0);
  R.ward.visible = !!P.ward; if (P.ward) { R.ward.rotation.y = t * 2; R.ward.material.opacity = 0.5 + Math.sin(t * 6) * 0.25; }
  updCape(dt);
  updTrail(dt, (atk && cls === 'can' && P.t > c.hit * 0.4 && P.t < (c.hit2 || c.hit) + 0.12) || P.spin > 0);
}

/* ================= quái ================= */
const ENS = [];
function enemyPal() { const T = W.T; return [T.main, T.dark, T.acc, T.acc]; }
function makeEnemy(type, boss, elite) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mat = charMat(type === 'wisp' ? 0.3 : 0.62); mat.userData.own = true;
  if (type === 'wisp') { mat.transparent = true; mat.opacity = 0.9; mat.emissive.set(W.T.dark); mat.emissiveIntensity = 0.5; }
  const eyeM = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: new THREE.Color(boss || elite ? '#ffdd55' : '#fff2a0'), emissiveIntensity: 1.6, roughness: 0.4 }); eyeM.userData.own = true;
  const R = { root, body, mat, eyeM, type }, pal = enemyPal();
  if (type === 'imp') {
    R.b = part('imp_body', mat, body, 0, 0.28, 0, pal); R.b.add(new THREE.Mesh(geo('imp_eyes'), eyeM));
    R.aL = part('imp_arm_L', mat, R.b, 0.22, 0.3, 0, pal); R.aR = part('imp_arm_R', mat, R.b, -0.22, 0.3, 0, pal);
    R.lL = part('imp_leg_L', mat, body, 0.1, 0.28, 0, pal); R.lR = part('imp_leg_R', mat, body, -0.1, 0.28, 0, pal);
    R.shadow = blob(root, 0.9);
  } else if (type === 'wisp') {
    R.b = part('wisp_body', mat, body, 0, 1.2, 0, pal); R.b.add(new THREE.Mesh(geo('wisp_eyes'), eyeM));
    R.aL = part('wisp_hand', mat, R.b, 0.35, -0.15, 0.1, pal); R.aR = part('wisp_hand', mat, R.b, -0.35, -0.15, 0.1, pal);
    R.shadow = blob(root, 0.8);
  } else {
    R.b = part('brute_body', mat, body, 0, 0.56, 0, pal); R.b.add(new THREE.Mesh(geo('brute_eyes'), eyeM));
    R.aL = part('brute_arm_L', mat, R.b, 0.42, 0.62, 0, pal); R.aR = part('brute_arm_R', mat, R.b, -0.42, 0.62, 0, pal);
    R.lL = part('brute_leg_L', mat, body, 0.18, 0.56 + 0.05, 0, pal); R.lR = part('brute_leg_R', mat, body, -0.18, 0.56 + 0.05, 0, pal);
    R.club = part('club', mat, R.aR, -0.02, -0.74, 0.12, pal);
    if (boss) R.crown = part('crown', mat, R.b, 0, 0.93, 0.22, pal);
    R.shadow = blob(root, 1.6);
  }
  if (elite) {
    // quái tinh anh: vòng vàng dưới chân, ánh vàng trên người
    const am = addMat('#ffc84a', 0.75); am.userData.own = true;
    R.aura = new THREE.Mesh(SH.ringGeo, am); R.aura.position.y = 0.07; R.aura.scale.setScalar(type === 'brute' ? 1.5 : 0.95); root.add(R.aura);
  }
  return R;
}
function spawnEnemy(type, x, z, opt) {
  opt = opt || {};
  const def = D.EN[type], ch = W.ch;
  const L = G.ml || 1, elite = !opt.boss && !opt.noElite && (opt.elite || Math.random() < D.eliteP(L));
  const R = makeEnemy(type, opt.boss, elite);
  const sc = opt.boss ? 2.15 : elite ? 1.25 : 1;
  R.root.scale.setScalar(sc);
  const e = { type, def, boss: !!opt.boss, elite, R, sc, pos: new THREE.Vector3(x, hgt(x, z), z), vx: 0, vz: 0, yaw: rnd(0, 6.28),
    hp: def.hp * D.hpM(L) * (elite ? 3 : 1), dm: D.dmM(L) * (elite ? 1.3 : 1), spdK: 1, cdK: 1, afx: [], st: 'spawn', t: 0, cd: rnd(0.3, 1.2), seg: pathDistFull(x, z).s,
    flash: 0, burn: 0, slow: 0, stun: 0, poise: 0, rad: def.r * sc, tele: null };
  if (opt.boss) { e.hp = D.bossHp(ch, L, G.mode === 'tower' ? 'thap' : G.st === D.STAGES ? 'chan' : 'phan'); e.name = (G.mode !== 'tower' && G.st < D.STAGES ? 'Phân thân ' : '') + D.CH[ch - 1].boss.name; e.pat = 0; }
  if (elite) {
    const keys = Object.keys(D.AFX), n = L >= 25 ? 2 : 1;
    while (e.afx.length < n) { const k = keys[Math.floor(Math.random() * keys.length)]; if (e.afx.indexOf(k) < 0) e.afx.push(k); }
    if (e.afx.indexOf('cuong') >= 0) { e.spdK = 1.4; e.cdK = 0.55; }
    e.tag = e.afx.map((k) => D.AFX[k].name).join(' · ');
  }
  e.max = e.hp;
  R.root.position.copy(e.pos); R.body.position.y = -1.6 * (type === 'wisp' ? 0 : 1);
  if (type === 'wisp') R.body.scale.setScalar(0.01);
  W.group.add(R.root); ENS.push(e);
  burst(x, e.pos.y + 0.3, z, opt.boss ? 60 : 18, { sp: opt.boss ? 6 : 3, up: 0.6, life: 0.8, s: 0.45, c: _c.set(elite ? '#ffc84a' : W.T.glow), dr: 2.5, spread: sc });
  if (elite) floatText(x, z, e.pos.y + 2.4 * sc, 'Tinh anh: ' + e.tag, 'g');
  return e;
}
function killEnemy(e) {
  e.st = 'dead'; e.t = 0; removeTele(e);
  A.play('die');
  burst(e.pos.x, e.pos.y + 0.8 * e.sc, e.pos.z, e.boss ? 120 : 34, { sp: e.boss ? 9 : 5, life: 0.9, s: e.boss ? 0.9 : 0.5, c: _c.set(e.elite ? '#ffc84a' : W.T.glow), dr: 2.2, gr: 2, spread: e.sc });
  const [a, b] = e.def.stones, L = G.ml || 1; let n = e.boss ? 25 : rint(a, b) * (e.elite ? 3 : 1);
  if (P.goldK) n = Math.round(n * (1 + P.goldK));
  for (let i = 0; i < n; i++) dropGem(e.pos.x, e.pos.y + 0.8, e.pos.z, e.boss ? 1.6 : 1);
  if (!e.boss) {
    if (rnd() < (e.elite ? 0.3 : 0.05)) dropPot(e.pos.x, e.pos.y + 0.8, e.pos.z);
    const ch = { imp: 0.07, wisp: 0.08, brute: 0.25 }[e.type];
    if (e.elite) { if (Math.random() < 0.6) dropItem(e.pos.x, e.pos.y + 1, e.pos.z, { minR: 2, luck: 1.5 }); }
    else if (Math.random() < ch) dropItem(e.pos.x, e.pos.y + 1, e.pos.z, {});
    dropMats(D.matDrop(e.elite ? 'tinhanh' : 'thuong', L), e.pos.x, e.pos.y + 0.8, e.pos.z);
  }
  G.kills++; gainSp(9);
  gainXp(Math.round(D.xpFor(e.type, e.elite, e.boss, L) * (G.gapX || 1) * (1 + (P.xpK || 0))));
  if (e.afx && e.afx.indexOf('bo') >= 0) BOOMS.push({ x: e.pos.x, z: e.pos.z, t: 0, dm: e.dm, tl: tele('disc', e.pos.x, e.pos.z, 3.2, 1.1) });
  if (e.boss) bossDown(e);
}
function nearestEnemy(x, z, maxD, dirYaw) {
  let best = null, bs = 1e9;
  for (const e of ENS) { if (e.st === 'dead' || e.st === 'spawn') continue; const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz) - e.rad; if (d > maxD) continue;
    let s = d; if (dirYaw != null) s += Math.abs(angD(dirYaw, Math.atan2(dx, dz))) * 2.2; if (s < bs) { bs = s; best = e; } }
  return best;
}
function heal(v) { if (P.dead) return; v = Math.round(v); if (v < 1) return; P.hp = Math.min(P.max, P.hp + v); floatText(P.pos.x, P.pos.z, P.pos.y + 2.1, '+' + v, 'h'); }
function hurtEnemy(e, dmg, o) {
  if (e.st === 'dead' || e.st === 'spawn') return 0;
  o = o || {};
  let d = dmg * (o.raw ? 1 : rnd(0.9, 1.1)); const crit = !o.raw && Math.random() < P.crit; if (crit) d *= P.critD;
  if (o.src === 'hit' && P.thanT && performance.now() < P.thanT) { d *= 2; P.thanT = 0; }
  if (o.src === 'skill' && P.skD) d *= 1 + P.skD;
  if ((e.elite || e.boss) && P.eliteK) d *= 1 + P.eliteK;
  // quái cao cấp hơn dũng sĩ thì chịu ít sát thương hơn
  d *= G.gapD || 1;
  if (e.afx && e.afx.indexOf('thach') >= 0) d *= 0.5;
  d = Math.max(1, Math.round(d));
  e.hp -= d; e.flash = 0.12;
  const kb = (o.kb != null ? o.kb : 4) / (e.boss ? 8 : e.def.mass * (e.elite ? 1.6 : 1));
  if (o.dx != null) { e.vx += o.dx * kb; e.vz += o.dz * kb; }
  if (!e.boss && e.type !== 'brute' && !e.elite && o.kb !== 0 && e.st !== 'stun') { if (e.st !== 'atk') { e.st = 'hurt'; e.t = 0; removeTele(e); } }
  if (e.boss || e.type === 'brute' || e.elite) { e.poise += d; if (e.poise > (e.boss ? e.max * 0.09 : e.max * 0.4) && e.st !== 'stun') { e.poise = 0; e.st = 'stun'; e.t = 0; e.stun = e.boss ? 1.6 : 1.1; removeTele(e); floatText(e.pos.x, e.pos.z, e.pos.y + 2.6 * e.sc, 'Choáng', 'k'); } }
  floatText(e.pos.x, e.pos.z, e.pos.y + (e.type === 'wisp' ? 1.7 : 1.4) * e.sc, d + (crit ? '!' : ''), crit ? 'k' : o.cls || '');
  burst(e.pos.x, e.pos.y + 1 * e.sc, e.pos.z, crit ? 14 : 8, { sp: 5, life: 0.35, s: 0.3, c: _c.set(crit ? '#ffe36a' : o.col || HERO.trailCol), dr: 6 });
  if (o.src === 'hit') {
    if (P.leg.bangp) e.slow = Math.max(e.slow, 2);
    if (P.leg.bao && Math.random() < 0.18) explodeAt(e.pos.x, e.pos.z, 2.4, pdmg(0.7), '#ff7a2a', 'proc');
    if (P.leg.loi && crit) chainFrom(e, 3, pdmg(0.6), 'proc');
  }
  if (e.afx && e.afx.indexOf('phan') >= 0 && !e.split && e.hp > 0 && e.hp < e.max * 0.5) {
    e.split = 1; floatText(e.pos.x, e.pos.z, e.pos.y + 2.6 * e.sc, 'Phân Thân', 'g');
    for (let k = 0; k < 2; k++) { const s2 = spawnEnemy('imp', e.pos.x + (k ? 1.6 : -1.6), e.pos.z + rnd(-1, 1), { noElite: 1 }); s2.inArena = e.inArena; }
  }
  if (e.hp <= 0) killEnemy(e);
  return d;
}
const BOOMS = [];
function updBooms(dt) {
  for (let i = BOOMS.length - 1; i >= 0; i--) {
    const b = BOOMS[i]; b.t += dt;
    if (b.t >= 1.1) {
      BOOMS.splice(i, 1); ringFx(b.x, b.z, 3.2, '#ff7a2a', 0.45); burst(b.x, hgt(b.x, b.z) + 0.6, b.z, 40, { sp: 7, life: 0.6, s: 0.45, c: _c.set('#ff8a3a'), dr: 3 }); A.play('boom'); cam.shake = Math.max(cam.shake, 0.3);
      if (Math.hypot(P.pos.x - b.x, P.pos.z - b.z) < 3.2) hurtPlayer(16, { dm: b.dm }, Math.atan2(P.pos.x - b.x, P.pos.z - b.z), 9);
    }
  }
}
function gainXp(v) {
  if (S.lv >= D.LV_MAX) return;
  S.xp += v; let up = 0;
  while (S.lv < D.LV_MAX && S.xp >= D.xpNeed(S.lv)) { S.xp -= D.xpNeed(S.lv); S.lv++; S.pt += 3; up++; }
  if (S.lv >= D.LV_MAX) S.xp = 0;
  if (up) {
    heroStats(); P.hp = P.max; H.lv = -1; updGap();
    banner('Lên cấp ' + S.lv, 'Được ' + 3 * up + ' điểm tiềm năng. Mở Trang bị để cộng điểm', 2600);
    A.play('chest'); vib([30, 30, 60]);
    burst(P.pos.x, P.pos.y + 1, P.pos.z, 70, { sp: 5, up: 0.8, life: 1.1, s: 0.45, c: _c.set('#ffe28a'), dr: 2 });
    ringFx(P.pos.x, P.pos.z, 3, '#ffd36a', 0.6);
    save();
  }
}
function gainSp(v) { const was = P.sp; P.sp = Math.min(100, P.sp + v * P.spMul); if (was < 100 && P.sp >= 100) toast('Tuyệt kỹ ' + D.CLS[P.cls].skill + ' đã sẵn sàng'); }
function areaHit(x, z, r, dmg, o) {
  let n = 0;
  for (const e of ENS) { if (e.st === 'dead' || e.st === 'spawn') continue; const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz); if (d > r + e.rad) continue;
    const l = d || 1; if (o.burn) e.burn = Math.max(e.burn, o.burn); if (o.slow) e.slow = Math.max(e.slow, o.slow);
    hurtEnemy(e, dmg, Object.assign({ dx: dx / l, dz: dz / l }, o)); n++; }
  return n;
}
function explodeAt(x, z, r, dmg, col, src) {
  const y = hgt(x, z);
  A.play('boom'); ringFx(x, z, r, col, 0.4);
  burst(x, y + 0.6, z, 30, { sp: 6, up: 0.4, life: 0.55, s: 0.55, c: _c.set(col), dr: 3, gr: -1 });
  burst(x, y + 0.6, z, 12, { sp: 3, life: 0.4, s: 0.7, c: _c.set('#ffe0a0'), dr: 4 });
  areaHit(x, z, r, dmg, { kb: 6, src, burn: col === '#ff7a2a' || col === '#ff8a2a' ? 2 : 0 });
}
function doSlash(c, dmgMul) {
  let hits = 0;
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
  for (const e of ENS) {
    if (e.st === 'dead' || e.st === 'spawn') continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz) - e.rad;
    if (d > c.range) continue;
    if (c.arc === 't') { const along = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx); if (along < -0.3 || lat > 0.85 + e.rad) continue; }
    else { const a = Math.abs(angD(P.yaw, Math.atan2(dx, dz))); if (a > c.ang && d > 0.6) continue; }
    const l = Math.hypot(dx, dz) || 1;
    hurtEnemy(e, pdmg(c.mul * dmgMul), { dx: dx / l, dz: dz / l, kb: c.kb, src: 'hit' });
    hits++;
  }
  if (hits) { A.play('hit', !!c.big); gainSp(5 * hits); G.hitstop = c.big ? 0.07 : 0.045; cam.shake = Math.max(cam.shake, c.shake || (c.big ? 0.25 : 0.14)); vib(12); }
  for (const ch of W.chests) if (!ch.open && Math.hypot(ch.x - P.pos.x, ch.z - P.pos.z) < 2.4 + (c.arc === 't' ? 1.2 : 0)) openChest(ch);
}
function updEnemies(dt) {
  for (let i = ENS.length - 1; i >= 0; i--) {
    const e = ENS[i], R = e.R, def = e.def;
    e.t += dt; e.flash -= dt; if (e.slow > 0) e.slow -= dt;
    if (R.aura) { R.aura.rotation.y += dt * 1.5; R.aura.material.opacity = 0.5 + Math.sin(e.t * 5) * 0.25; }
    if (e.st === 'dead') {
      const f = e.t / 0.5; R.root.scale.setScalar(e.sc * Math.max(0.01, 1 - f)); R.body.position.y += dt * 1.5;
      if (f >= 1) { W.group.remove(R.root); R.mat.dispose(); R.eyeM.dispose(); if (R.aura) R.aura.material.dispose(); ENS.splice(i, 1); }
      continue;
    }
    if (e.st === 'spawn') {
      const f = clamp(e.t / 0.7, 0, 1);
      if (e.type === 'wisp') R.body.scale.setScalar(Math.max(0.01, f)); else R.body.position.y = lerp(-1.6, 0, sstep(0, 1, f));
      if (f >= 1) { e.st = 'idle'; e.t = 0; R.body.position.y = 0; R.body.scale.setScalar(1); }
      e.yaw = Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z); R.root.rotation.y = e.yaw;
      continue;
    }
    if (e.burn > 0) { e.burn -= dt; e.burnT = (e.burnT || 0) - dt; if (e.burnT <= 0) { e.burnT = 0.5; hurtEnemy(e, P.wdmg * 0.3, { kb: 0, raw: true, col: '#ff8a3a' }); } if (Math.random() < dt * 14) emit(PT, e.pos.x + rnd(-0.4, 0.4), e.pos.y + rnd(0.3, 1.4) * e.sc, e.pos.z + rnd(-0.4, 0.4), { vy: 2, life: 0.5, s: 0.4, c: _c.set('#ff8a3a') }); if (e.st === 'dead') continue; }
    if (e.slow > 0 && Math.random() < dt * 8) emit(PT, e.pos.x + rnd(-0.4, 0.4), e.pos.y + rnd(0.2, 1.2) * e.sc, e.pos.z + rnd(-0.4, 0.4), { vy: -0.5, life: 0.6, s: 0.25, c: _c.set('#bff0ff') });
    const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, dist = Math.hypot(dx, dz), toYaw = Math.atan2(dx, dz);
    let mv = 0, mvYaw = e.yaw;
    const slowK = e.slow > 0 ? 0.6 : 1, spd = def.spd * slowK * e.spdK * (e.boss ? (e.hp < e.max * 0.5 ? 1.6 : 1.3) : 1);
    if (e.afx.length && e.afx.indexOf('hut') >= 0 && e.flash < -1 && e.hp < e.max) { e.hp = Math.min(e.max, e.hp + e.max * 0.02 * dt); if (Math.random() < dt * 6) emit(PT, e.pos.x + rnd(-0.4, 0.4), e.pos.y + rnd(0.3, 1.4) * e.sc, e.pos.z + rnd(-0.4, 0.4), { vy: 1.6, life: 0.6, s: 0.3, c: _c.set('#7dff8a') }); }
    if (e.st === 'stun') { if (e.t > e.stun) { e.st = 'idle'; e.t = 0; } if (Math.random() < dt * 6) emit(PT, e.pos.x, e.pos.y + 1.6 * e.sc, e.pos.z, { sp: 1, life: 0.6, s: 0.25, c: _c.set('#fff2a0') }); }
    else if (e.st === 'hurt') { if (e.t > 0.28) { e.st = 'idle'; e.t = 0; } }
    else if (e.boss) bossAI(e, dt, dist, toYaw);
    else if (e.st === 'idle' || e.st === 'chase') {
      e.cd -= dt * slowK;
      if (P.dead) { e.st = 'idle'; }
      else if (e.type === 'wisp') {
        if (dist < 5) { mv = -spd; mvYaw = toYaw; } else if (dist > 8.5) { mv = spd; mvYaw = toYaw; } else { mv = spd * 0.5; mvYaw = toYaw + Math.PI / 2 * (Math.sin(e.t * 0.7 + i) > 0 ? 1 : -1); }
        e.yaw += angD(e.yaw, toYaw) * Math.min(1, dt * 6);
        if (e.cd <= 0 && dist < 13) { e.st = 'wind'; e.t = 0; }
      } else {
        const rng = def.range + e.rad * 0.5;
        if (dist > rng * 0.85) { mv = spd; mvYaw = toYaw; }
        e.yaw += angD(e.yaw, toYaw) * Math.min(1, dt * 8);
        if (e.cd <= 0 && dist < rng + 0.3) { e.st = 'wind'; e.t = 0; if (e.type === 'brute') e.tele = tele('disc', e.pos.x + Math.sin(e.yaw) * 1.5 * e.sc, e.pos.z + Math.cos(e.yaw) * 1.5 * e.sc, 2.6 * e.sc, def.wind); }
      }
    } else if (e.st === 'wind') {
      if (e.type !== 'brute') e.yaw += angD(e.yaw, toYaw) * Math.min(1, dt * 5);
      if (e.t >= def.wind / slowK) { e.st = 'atk'; e.t = 0; enemyStrike(e, dist, toYaw); }
    } else if (e.st === 'atk') {
      if (e.type === 'imp' && e.t < 0.2) { mv = 9 * slowK; mvYaw = e.yaw; if (!e.hitDone && Math.hypot(P.pos.x - e.pos.x, P.pos.z - e.pos.z) < 1.25 * e.sc) { e.hitDone = 1; hurtPlayer(def.dmg, e, e.yaw); } }
      if (e.t > (e.type === 'brute' ? 0.6 : 0.35)) { e.st = 'idle'; e.t = 0; e.cd = def.cd * e.cdK * rnd(0.8, 1.3); e.hitDone = 0; }
    }
    // tách đám đông
    for (const o of ENS) { if (o === e || o.st === 'dead') continue; const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz), md = e.rad + o.rad; if (od < md && od > 0.001) { const f = (md - od) / od * 0.5; e.pos.x += ox * f * (o.boss ? 1 : 0.5); e.pos.z += oz * f * (o.boss ? 1 : 0.5); } }
    if (dist < e.rad + 0.4 && dist > 0.001 && !P.dead) { const f = (e.rad + 0.4 - dist) / dist; if (e.boss) { P.pos.x += dx * f; P.pos.z += dz * f; } else { e.pos.x -= dx * f; e.pos.z -= dz * f; } }
    const vx = e.vx + Math.sin(mvYaw) * mv, vz = e.vz + Math.cos(mvYaw) * mv;
    e.vx *= Math.exp(-8 * dt); e.vz *= Math.exp(-8 * dt);
    const r = constrain(e.pos.x + vx * dt, e.pos.z + vz * dt, e.seg, G.lockArena && e.inArena ? G.lockArena : null);
    e.pos.x = r.x; e.pos.z = r.z; e.seg = r.s; e.pos.y = hgt(e.pos.x, e.pos.z);
    animEnemy(e, dt, mv);
  }
}
function enemyStrike(e, dist, toYaw) {
  const def = e.def;
  if (e.type === 'wisp') { A.play('shot'); shoot(e, toYaw, 7.5, def.dmg); }
  else if (e.type === 'brute') {
    A.play('slam'); cam.shake = Math.max(cam.shake, 0.3);
    const cx = e.pos.x + Math.sin(e.yaw) * 1.5 * e.sc, cz = e.pos.z + Math.cos(e.yaw) * 1.5 * e.sc;
    burst(cx, e.pos.y + 0.2, cz, 30, { sp: 6, up: 0.25, life: 0.6, s: 0.6, c: _c.set(W.C.path[1]), dr: 4 });
    if (Math.hypot(P.pos.x - cx, P.pos.z - cz) < 2.7 * e.sc) hurtPlayer(def.dmg, e, e.yaw);
    removeTele(e);
  }
}
function animEnemy(e, dt, mv) {
  const R = e.R, t = performance.now() / 1000 + e.seg;
  R.root.position.copy(e.pos); R.root.rotation.y = e.yaw;
  const k = 14, L = (o, a, v) => { if (o) o.rotation[a] = damp(o.rotation[a], v, k, dt); };
  e.walk = (e.walk || 0) + dt * Math.abs(mv) * (e.type === 'brute' ? 1.6 : 2.6) / e.sc;
  const s = Math.sin(e.walk), moving = Math.abs(mv) > 0.1;
  let bx = 0, by = 0, aL = 0, aR = 0, lL = 0, lR = 0, azL = 0, azR = 0;
  if (e.type === 'wisp') {
    by = Math.sin(t * 2.4) * 0.15; aL = Math.sin(t * 3) * 0.3; aR = -aL;
    if (e.st === 'wind') { const f = e.t / e.def.wind; aL = aR = -1.6 * f; by += f * 0.2; R.eyeM.emissiveIntensity = 1.6 + f * 4; } else R.eyeM.emissiveIntensity = 1.6;
    R.b.position.y = 1.2 + by;
  } else {
    if (moving) { lL = s * 0.7; lR = -s * 0.7; aL = -s * 0.5; aR = s * 0.5; by = Math.abs(Math.cos(e.walk)) * 0.06; }
    else { by = Math.sin(t * 2) * 0.02; }
    if (e.st === 'wind') { const f = clamp(e.t / (e.def.wind || 0.5), 0, 1); if (e.type === 'imp') { bx = -0.5 * f; aL = aR = -2.2 * f; } else { aL = aR = -2.9 * f; bx = -0.3 * f; } }
    else if (e.st === 'atk') { const f = clamp(e.t / 0.18, 0, 1); if (e.type === 'imp') { bx = 0.6; aL = aR = lerp(-2.2, -0.6, f); } else { aL = aR = lerp(-2.9, -0.5, f); bx = lerp(-0.3, 0.5, f); } }
    else if (e.st === 'hurt' || e.st === 'stun') { bx = -0.35; azL = 0.4; azR = -0.4; }
    if (e.boss && e.st === 'wind' && e.patK === 'ring') { aL = aR = -2.9; azL = 0.8; azR = -0.8; bx = -0.2; }
    if (e.boss && e.st === 'atk' && e.patK === 'charge') { bx = 0.5; aL = aR = -1.2; lL = Math.sin(t * 22) * 0.8; lR = -lL; }
    R.b.position.y = (e.type === 'imp' ? 0.28 : 0.56) + by;
    L(R.b, 'x', bx); L(R.lL, 'x', lL); L(R.lR, 'x', lR);
  }
  L(R.aL, 'x', aL); L(R.aR, 'x', aR); L(R.aL, 'z', azL); L(R.aR, 'z', azR);
  const fl = e.flash > 0 ? 1 : 0, st = e.st === 'stun' ? 0.15 : 0;
  if (fl) R.mat.emissive.setRGB(0.9, 0.9, 0.9);
  else if (e.slow > 0) R.mat.emissive.setRGB(0.05, 0.16, 0.26);
  else if (e.elite) R.mat.emissive.setRGB(0.22 + st, 0.15 + st, 0.02);
  else if (e.type === 'wisp') R.mat.emissive.set(W.T.dark);
  else R.mat.emissive.setRGB(st, st, 0);
  R.mat.emissiveIntensity = fl ? 1 : e.type === 'wisp' && !e.elite ? 0.5 : 1;
}

/* ================= trùm ================= */
const PATS = ['slam', 'charge', 'ring', 'slam', 'summon', 'charge', 'ring'];
function bossAI(e, dt, dist, toYaw) {
  const rage = e.hp < e.max * 0.5, ag = (rage ? 1.3 : 1) * (e.slow > 0 ? 0.7 : 1);
  if (!e.raged && rage) { e.raged = 1; A.play('roar'); banner(e.name + ' nổi giận', 'Đòn đánh nhanh và dày hơn', 1800); cam.shake = 0.5; burst(e.pos.x, e.pos.y + 2, e.pos.z, 80, { sp: 8, life: 1, s: 0.8, c: _c.set('#ff5a3a'), dr: 2 }); }
  if (e.st === 'idle' || e.st === 'chase') {
    e.cd -= dt;
    if (dist > 4) { const sp = e.def.spd * (rage ? 1.35 : 1.1) * (e.slow > 0 ? 0.6 : 1); e.vx += Math.sin(toYaw) * sp * dt * 6; e.vz += Math.cos(toYaw) * sp * dt * 6; }
    e.yaw += angD(e.yaw, toYaw) * Math.min(1, dt * 4);
    if (e.cd <= 0 && !P.dead) {
      let k = PATS[e.pat++ % PATS.length];
      if (k === 'summon' && ENS.filter((x) => !x.boss && x.st !== 'dead').length > 3) k = 'ring';
      if (k === 'slam' && dist > 9) k = 'charge';
      e.patK = k; e.st = 'wind'; e.t = 0; e.combo = rage && k === 'slam' ? 3 : 1;
      if (k === 'slam') { e.wt = 1.0 / ag; e.tele = tele('disc', e.pos.x + Math.sin(e.yaw) * 3, e.pos.z + Math.cos(e.yaw) * 3, 4.4, e.wt); }
      else if (k === 'charge') { e.wt = 0.95 / ag; e.yaw = toYaw; e.cdir = toYaw; e.tele = tele('rect', e.pos.x, e.pos.z, 3.2, e.wt, toYaw, 15); }
      else if (k === 'ring') { e.wt = 0.9 / ag; e.tele = tele('ring', e.pos.x, e.pos.z, 6, e.wt); }
      else { e.wt = 0.8; A.play('roar'); }
    }
  } else if (e.st === 'wind') {
    if (e.patK === 'charge') { e.yaw = e.cdir; } else if (e.patK !== 'slam') e.yaw += angD(e.yaw, toYaw) * Math.min(1, dt * 3);
    if (e.t >= e.wt) { e.st = 'atk'; e.t = 0; e.hitDone = 0; removeTele(e);
      if (e.patK === 'slam') { const cx = e.pos.x + Math.sin(e.yaw) * 3, cz = e.pos.z + Math.cos(e.yaw) * 3; A.play('slam'); cam.shake = 0.55; vib(40);
        burst(cx, e.pos.y + 0.2, cz, 60, { sp: 9, up: 0.2, life: 0.7, s: 0.8, c: _c.set(W.C.path[1]), dr: 4 }); burst(cx, e.pos.y + 0.4, cz, 30, { sp: 7, up: 0.5, life: 0.6, s: 0.5, c: _c.set(W.T.glow), dr: 3 });
        ringFx(cx, cz, 4.6, W.T.glow); if (Math.hypot(P.pos.x - cx, P.pos.z - cz) < 4.5) hurtPlayer(e.def.dmg * 1.5, e, e.yaw); }
      else if (e.patK === 'ring') { A.play('shot'); const n = 14; for (let r = 0; r < (e.raged ? 2 : 1); r++) for (let i = 0; i < n; i++) shoot(e, i / n * Math.PI * 2 + r * Math.PI / n, 6.5 - r * 1.6, e.def.dmg * 0.7, 2.2 * e.sc * 0.5); }
      else if (e.patK === 'summon') { for (let i = 0; i < 3; i++) { const a = e.yaw + (i - 1) * 1.2, x = e.pos.x + Math.sin(a) * 4, z = e.pos.z + Math.cos(a) * 4; const m = spawnEnemy('imp', x, z, { noElite: 1 }); m.inArena = true; } }
      else A.play('roar');
    }
  } else if (e.st === 'atk') {
    if (e.patK === 'charge') {
      if (e.t < 0.85) { const sp = 17 * (e.slow > 0 ? 0.7 : 1); e.vx = Math.sin(e.cdir) * sp; e.vz = Math.cos(e.cdir) * sp; if (Math.random() < 0.6) burst(e.pos.x, e.pos.y + 0.2, e.pos.z, 2, { sp: 2, up: 0.3, life: 0.5, s: 0.7, c: _c.set(W.C.path[1]) });
        if (!e.hitDone && Math.hypot(P.pos.x - e.pos.x, P.pos.z - e.pos.z) < e.rad + 0.9) { e.hitDone = 1; hurtPlayer(e.def.dmg * 1.4, e, e.cdir, 12); } }
      else { e.vx *= 0.8; e.vz *= 0.8; }
      if (e.t > 1.1) { e.st = 'idle'; e.t = 0; e.cd = 0.9 / ag; }
    } else if (e.patK === 'slam' && e.combo > 1 && e.t > 0.45) { e.combo--; e.st = 'wind'; e.t = 0; e.wt = 0.55 / ag; e.yaw = toYaw; e.tele = tele('disc', e.pos.x + Math.sin(e.yaw) * 3, e.pos.z + Math.cos(e.yaw) * 3, 4.4, e.wt); }
    else if (e.t > 0.8) { e.st = 'idle'; e.t = 0; e.cd = rnd(0.9, 1.5) / ag; }
  }
}

/* ================= đạn của quái ================= */
const SHOTS = [];
function shoot(e, yaw, sp, dmg, h) {
  const m = addMat(W.T.glow, 1); m.userData.own = true;
  const mesh = new THREE.Mesh(SH.orbGeo, m); const y = e.pos.y + (h || (e.type === 'wisp' ? 1.3 : 1.2));
  mesh.position.set(e.pos.x + Math.sin(yaw) * 0.6, y, e.pos.z + Math.cos(yaw) * 0.6);
  const halo = new THREE.Mesh(SH.haloGeo, m.clone()); halo.material.map = DOT; halo.material.opacity = 0.8; mesh.add(halo);
  W.group.add(mesh);
  let vx = Math.sin(yaw) * sp, vz = Math.cos(yaw) * sp;
  if (e.type === 'wisp') { const dx = P.pos.x - mesh.position.x, dz = P.pos.z - mesh.position.z, d = Math.hypot(dx, dz) || 1, tt = d / sp; const tx = P.pos.x + (P.vx || 0) * tt * 0.5, tz = P.pos.z + (P.vz || 0) * tt * 0.5, ex = tx - mesh.position.x, ez = tz - mesh.position.z, el = Math.hypot(ex, ez) || 1; vx = ex / el * sp; vz = ez / el * sp; }
  SHOTS.push({ mesh, halo, vx, vz, life: 3.2, dmg, e });
}
function updShots(dt) {
  for (let i = SHOTS.length - 1; i >= 0; i--) {
    const s = SHOTS[i], p = s.mesh.position; s.life -= dt;
    p.x += s.vx * dt; p.z += s.vz * dt; s.halo.quaternion.copy(camera.quaternion);
    p.y = damp(p.y, hgt(p.x, p.z) + 1.1, 2, dt);
    if (Math.random() < dt * 30) emit(PT, p.x, p.y, p.z, { sp: 0.4, life: 0.35, s: 0.3, c: _c.set(W.T.glow) });
    let gone = s.life <= 0;
    if (!gone && !P.dead && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 0.75 && Math.abs(P.pos.y + 1 - p.y) < 1.2) { if (hurtPlayer(s.dmg, s.e, Math.atan2(s.vx, s.vz), 5)) gone = true; }
    if (!gone && walkD(p.x, p.z) > 3) gone = true;
    if (gone) { burst(p.x, p.y, p.z, 10, { sp: 3, life: 0.4, s: 0.35, c: _c.set(W.T.glow), dr: 4 }); W.group.remove(s.mesh); s.mesh.material.dispose(); s.halo.material.dispose(); SHOTS.splice(i, 1); }
  }
}

/* ================= đạn của dũng sĩ: tên, nỏ, cầu lửa, mũi băng, sét ================= */
const PSH = [];
const PCOL = { arrow: '#fff0c8', bolt: '#ffe0a0', fire: '#ff8a2a', ice: '#9fe8ff', chain: '#ffe86a' };
function aimDir(ox, oz) {
  if (P.aim && P.aim.st !== 'dead') { const dx = P.aim.pos.x - ox, dz = P.aim.pos.z - oz, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }
  return [Math.sin(P.yaw), Math.cos(P.yaw)];
}
function fireShot(c) {
  const R = HERO;
  R.root.updateMatrixWorld(true);
  const src = c.kind === 'arrow' ? R.wL : R.wR, o = _v3.set(0, c.kind === 'fire' || c.kind === 'ice' ? 1.05 : 0.25, 0);
  if (c.kind === 'chain') o.set(0, 0.15, 0.1);
  src.localToWorld(o);
  const ox = o.x, oy = Math.max(o.y, P.pos.y + 0.9), oz = o.z, [vx, vz] = aimDir(ox, oz), base = pdmg(c.mul);
  const col = R.glowCol ? '#' + R.glowCol.getHexString() : PCOL[c.kind];
  if (c.kind === 'chain') { A.play('cast', 'sam'); castChain(ox, oy, oz, vx, vz, base); return; }
  A.play(c.kind === 'arrow' ? 'bow' : c.kind === 'bolt' ? 'bolt' : 'cast', c.kind === 'fire' ? 'hoa' : 'bang');
  const mesh = new THREE.Mesh(SH.pg[c.kind], SH.pm[c.kind]); mesh.position.set(ox, oy, oz); mesh.rotation.y = Math.atan2(vx, vz); W.group.add(mesh);
  let halo = null;
  if (c.kind === 'fire' || c.kind === 'ice') { halo = new THREE.Mesh(SH.haloGeo, SH.pm[c.kind + 'H']); halo.scale.setScalar(c.kind === 'fire' ? 1.5 : 1); mesh.add(halo); }
  PSH.push({ mesh, halo, vx: vx * c.sp, vz: vz * c.sp, life: 17 / c.sp + 0.2, dmg: base, c, hit: new Set(), y: oy, col: c.kind === 'arrow' || c.kind === 'bolt' ? (R.trailCol || col) : PCOL[c.kind] });
  burst(ox, oy, oz, 6, { sp: 2, life: 0.25, s: 0.3, c: _c.set(PCOL[c.kind]), dr: 5 });
  gainSp(1);
}
function segHit(x0, z0, x1, z1, px, pz) { const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1e-6; let t = ((px - x0) * dx + (pz - z0) * dz) / l2; t = clamp(t, 0, 1); return Math.hypot(px - (x0 + dx * t), pz - (z0 + dz * t)); }
function updPShots(dt) {
  for (let i = PSH.length - 1; i >= 0; i--) {
    const s = PSH[i], p = s.mesh.position, x0 = p.x, z0 = p.z, c = s.c;
    p.x += s.vx * dt; p.z += s.vz * dt; s.life -= dt;
    p.y = Math.max(s.y, hgt(p.x, p.z) + 0.6);
    if (s.halo) s.halo.quaternion.copy(camera.quaternion);
    if (c.kind === 'ice') s.mesh.rotation.z += dt * 12;
    const n = c.kind === 'fire' ? 3 : 1;
    for (let k = 0; k < n; k++) if (Math.random() < dt * 60) emit(PT, p.x + rnd(-0.1, 0.1), p.y + rnd(-0.1, 0.1), p.z + rnd(-0.1, 0.1), { sp: c.kind === 'fire' ? 0.8 : 0.2, vy: c.kind === 'fire' ? 1 : 0, life: c.kind === 'fire' ? 0.4 : 0.22, s: c.kind === 'fire' ? 0.45 : 0.18, c: _c.set(s.col) });
    let gone = s.life <= 0, boom = gone && c.kind === 'fire';
    for (const e of ENS) {
      if (gone) break;
      if (e.st === 'dead' || e.st === 'spawn' || s.hit.has(e)) continue;
      if (segHit(x0, z0, p.x, p.z, e.pos.x, e.pos.z) > e.rad + 0.35) continue;
      if (p.y < e.pos.y - 0.3 || p.y > e.pos.y + 2.6 * e.sc) continue;
      s.hit.add(e);
      if (c.kind === 'fire') { boom = gone = true; break; }
      const l = Math.hypot(s.vx, s.vz) || 1;
      hurtEnemy(e, s.dmg, { dx: s.vx / l, dz: s.vz / l, kb: c.kind === 'bolt' ? 6 : 3, src: 'hit' });
      if (c.kind === 'ice') { e.slow = Math.max(e.slow, 2); burst(p.x, p.y, p.z, 8, { sp: 3, life: 0.35, s: 0.3, c: _c.set('#dff8ff'), dr: 5 }); }
      if (!c.pierce) gone = true;
      if (s.hit.size === 1) { A.play('hit', c.kind === 'bolt'); gainSp(4); vib(8); }
    }
    for (const ch of W.chests) if (!gone && !ch.open && Math.hypot(ch.x - p.x, ch.z - p.z) < 1.2) { openChest(ch); gone = true; boom = c.kind === 'fire'; }
    if (!gone && walkD(p.x, p.z) > 4) { gone = true; boom = c.kind === 'fire'; }
    if (gone) {
      if (boom) { explodeAt(p.x, p.z, c.r, s.dmg, '#ff7a2a', 'hit'); gainSp(4); }
      else burst(p.x, p.y, p.z, 8, { sp: 2.5, life: 0.3, s: 0.28, c: _c.set(s.col), dr: 5 });
      W.group.remove(s.mesh); PSH.splice(i, 1);
    }
  }
}
// tia sét gấp khúc vẽ bằng hạt sáng
function zap(x0, y0, z0, x1, y1, z1, col) {
  const d = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.max(3, Math.ceil(d / 0.32));
  let px = x0, py = y0, pz = z0;
  for (let i = 1; i <= n; i++) {
    const f = i / n, j = i < n ? 0.28 : 0, x = lerp(x0, x1, f) + rnd(-j, j), y = lerp(y0, y1, f) + rnd(-j, j), z = lerp(z0, z1, f) + rnd(-j, j);
    for (let k = 0; k < 2; k++) { const u = k / 2; emit(PT, lerp(px, x, u), lerp(py, y, u), lerp(pz, z, u), { sp: 0.3, life: rnd(0.14, 0.26), s: 0.32, s1: 0.05, c: _c.set(k ? '#ffffff' : col) }); }
    px = x; py = y; pz = z;
  }
}
function castChain(ox, oy, oz, vx, vz, base) {
  let cur = P.aim && P.aim.st !== 'dead' && Math.hypot(P.aim.pos.x - ox, P.aim.pos.z - oz) < 16 ? P.aim : null;
  if (!cur) { zap(ox, oy, oz, ox + vx * 6, oy - 0.4, oz + vz * 6, PCOL.chain); return; }
  const muls = [1, 0.75, 0.55], hit = new Set();
  let fx = ox, fy = oy, fz = oz;
  for (let i = 0; i < 3 && cur; i++) {
    const ty = cur.pos.y + 1 * cur.sc;
    zap(fx, fy, fz, cur.pos.x, ty, cur.pos.z, PCOL.chain);
    hit.add(cur); hurtEnemy(cur, base * muls[i], { kb: 2, src: 'hit', col: PCOL.chain });
    fx = cur.pos.x; fy = ty; fz = cur.pos.z;
    let nb = null, nd = 6.5;
    for (const e of ENS) { if (e.st === 'dead' || e.st === 'spawn' || hit.has(e)) continue; const d = Math.hypot(e.pos.x - fx, e.pos.z - fz); if (d < nd) { nd = d; nb = e; } }
    cur = nb;
  }
  A.play('hit', false); gainSp(3 + hit.size * 2);
}
function chainFrom(e0, n, dmg, src) {
  const hit = new Set([e0]); let cur = e0;
  for (let i = 0; i < n; i++) {
    let nb = null, nd = 6;
    for (const e of ENS) { if (e.st === 'dead' || e.st === 'spawn' || hit.has(e)) continue; const d = Math.hypot(e.pos.x - cur.pos.x, e.pos.z - cur.pos.z); if (d < nd) { nd = d; nb = e; } }
    if (!nb) break;
    zap(cur.pos.x, cur.pos.y + cur.sc, cur.pos.z, nb.pos.x, nb.pos.y + nb.sc, nb.pos.z, '#bfe6ff');
    hit.add(nb); hurtEnemy(nb, dmg, { kb: 1, src, col: '#bfe6ff' }); cur = nb;
  }
}

/* ================= vòng báo đòn ================= */
const TELES = [];
function tele(kind, x, z, r, dur, yaw, len) {
  const fillM = addMat('#ff3a2a', 0.0), edgeM = addMat('#ff5a3a', 0.85); fillM.userData.own = edgeM.userData.own = true;
  const g = new THREE.Group(); const y = hgt(x, z) + 0.06; g.position.set(x, y, z);
  let fill, edge;
  if (kind === 'rect') { fill = new THREE.Mesh(SH.rectGeo, fillM); edge = new THREE.Mesh(SH.rectGeo, edgeM); g.rotation.y = yaw; edge.scale.set(r, 1, len); edgeM.opacity = 0.25; fill.scale.set(r, 1, 0.01); g.userData = { len }; }
  else { edge = new THREE.Mesh(SH.ringGeo, edgeM); fill = new THREE.Mesh(SH.discGeo, fillM); edge.scale.setScalar(r); fill.scale.setScalar(0.01); }
  g.add(fill); g.add(edge); W.group.add(g);
  const o = { g, fill, edge, kind, r, dur, t: 0 }; TELES.push(o); return o;
}
function removeTele(e) { if (e.tele) { e.tele.dead = true; e.tele = null; } }
function updTeles(dt) {
  for (let i = TELES.length - 1; i >= 0; i--) {
    const o = TELES[i]; o.t += dt; const f = clamp(o.t / o.dur, 0, 1);
    if (o.kind === 'rect') { o.fill.scale.set(o.r, 1, o.g.userData.len * f); } else o.fill.scale.setScalar(Math.max(0.01, o.r * f));
    o.fill.material.opacity = 0.18 + f * 0.25; o.edge.material.opacity = (o.kind === 'rect' ? 0.25 : 0.85) * (0.7 + Math.sin(o.t * 20) * 0.3);
    if (o.dead || o.t > o.dur + 0.2) { W.group.remove(o.g); o.fill.material.dispose(); o.edge.material.dispose(); TELES.splice(i, 1); }
  }
}

/* ================= hiệu ứng: vệt chém, vòng sóng ================= */
const FX = [];
function slashFx(c) {
  const m = addVMat(HERO.trailCol || '#fff6dc'); m.opacity = 0; m.userData.own = true;
  const geoA = c.arc === 'v' ? SH.arcV : c.arc === 'h' ? SH.arcH : c.arc === 's' ? SH.arcS : SH.arcT;
  const mesh = new THREE.Mesh(geoA, m), g = new THREE.Group(); g.add(mesh);
  const yo = c.arc === 'v' ? 0.9 : 1.0;
  if (c.arc === 'v') { mesh.rotation.z = -0.35 * (c.side || 1); mesh.position.x = -0.15 * (c.side || 1); }
  if (c.side === -1 && c.arc === 'h') mesh.scale.x = -1;
  if (c.arc === 't') mesh.scale.set(1, 1, c.range / 3.2);
  const sc = c.range / (c.arc === 's' ? 3 : 2.6);
  g.scale.setScalar(sc);
  W.group.add(g);
  FX.push({ g, m, t: 0, dur: c.arc === 's' ? 0.5 : c.arc === 't' ? 0.2 : 0.26, delay: c.hit * 0.55 / P.as, kind: 'slash', arc: c.arc, yo, sc });
}
function ringFx(x, z, r, color, dur) {
  const m = addMat(color, 0.9); m.userData.own = true; const mesh = new THREE.Mesh(SH.ringGeo, m);
  mesh.position.set(x, hgt(x, z) + 0.1, z); mesh.scale.setScalar(0.3); W.group.add(mesh);
  FX.push({ g: mesh, m, t: 0, dur: dur || 0.45, r, kind: 'ring' });
}
function updFx(dt) {
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i]; f.t += dt;
    if (f.kind === 'slash') {
      const t = f.t - f.delay; if (t < 0) continue;
      const u = t / f.dur; f.m.opacity = Math.max(0, 1 - u) * 0.95; f.g.position.copy(P.pos); f.g.position.y += f.yo;
      f.g.rotation.y = f.arc === 's' ? P.yaw + u * 4 : P.yaw;
      f.g.scale.setScalar(f.sc * (1 + u * 0.15));
      if (u >= 1) { W.group.remove(f.g); f.m.dispose(); FX.splice(i, 1); }
    } else if (f.kind === 'ring') {
      const u = f.t / f.dur; f.g.scale.setScalar(lerp(0.3, f.r, Math.sqrt(u))); f.m.opacity = (1 - u) * 0.9;
      if (u >= 1) { W.group.remove(f.g); f.m.dispose(); FX.splice(i, 1); }
    } else if (f.kind === 'obj') { if (f.upd(dt, f) === false) { W.group.remove(f.g); FX.splice(i, 1); } }
  }
}

/* ================= người chơi trúng đòn ================= */
// phản sát thương: gom lại, trả cho quái sau khi quái cập nhật xong để khỏi đổi trạng thái giữa chừng
const THQ = [];
function flushThorns() { while (THQ.length) { const q = THQ.pop(); if (q.e.st !== 'dead' && q.e.st !== 'spawn') hurtEnemy(q.e, q.d, { raw: true, kb: 0, src: 'proc', col: '#ffb86a' }); } }
function updGap() { const g = (G.ml || 1) - S.lv; G.gap = g; G.gapA = D.gapAtk(g); G.gapD = D.gapDef(g); G.gapX = D.gapXp(g); }
function hurtPlayer(dmg, e, yaw, kb) {
  if (P.dead || P.god || P.iT > 0 || G.phase === 'won') return false;
  if (P.ward) { P.ward = 0; P.wardCd = 8; P.iT = 0.4; floatText(P.pos.x, P.pos.z, P.pos.y + 2, 'Chặn', 'g'); ringFx(P.pos.x, P.pos.z, 1.8, '#9fe8ff', 0.35); A.play('khac'); return true; }
  if (P.dodge && Math.random() < P.dodge) { P.iT = 0.3; floatText(P.pos.x, P.pos.z, P.pos.y + 2, 'Né', 'g'); A.play('dodge'); return true; }
  const K = D.armorK(G.ml || 1); let d = dmg * (e ? e.dm : (G.dmS || 1)) * K / (K + P.def);
  // quái cao cấp hơn dũng sĩ thì đánh đau hơn
  d *= (G.gapA || 1) * (1 - (P.red || 0));
  if (P.leg.ho && P.hp < P.max * 0.35) d *= 0.65;
  if (P.spin > 0) d *= 0.5;
  d = Math.max(1, Math.round(d));
  if (P.thorn && e && e.max && e.st !== 'dead' && e.st !== 'spawn') THQ.push({ e, d: d * P.thorn });
  P.hp -= d; P.iT = 0.6; G.tookHit = (G.tookHit || 0) + 1;
  floatText(P.pos.x, P.pos.z, P.pos.y + 2, '-' + d, 'p');
  A.play('hurt'); vib(30); cam.shake = Math.max(cam.shake, 0.35);
  $('hurtfx').style.opacity = 1; setTimeout(() => { $('hurtfx').style.opacity = 0; }, 160);
  const heavy = P.st === 'atk' && P.cls === 'can' && P.combo >= 2;
  if (!heavy && P.spin <= 0) { P.st = 'hurt'; P.t = 0; P.kbx = Math.sin(yaw) * (kb || 6); P.kbz = Math.cos(yaw) * (kb || 6); }
  burst(P.pos.x, P.pos.y + 1, P.pos.z, 14, { sp: 4, life: 0.4, s: 0.3, c: _c.set('#ff5050'), dr: 5 });
  if (P.hp <= 0) { P.hp = 0; playerDie(); }
  updHud(true);
  return true;
}

/* ================= linh thạch, nguyên liệu, bình máu, rương ================= */
let gemMat, haloMat;
const MATM = {};
// vật liệu của nguyên liệu và bình máu: thân bóng, phần màu khoá phát sáng
function thingMats(key, glow) {
  if (MATM[key]) return MATM[key];
  const base = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.25, emissive: 0x000000 });
  const gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(glow).multiplyScalar(2.2), toneMapped: true });
  return (MATM[key] = [base, gm]);
}
// k: mã nguyên liệu (xt, dh, kl); bỏ trống là linh thạch
function dropGem(x, y, z, sp, k) {
  let g;
  if (k) { const M = D.MAT[k]; g = new THREE.Mesh(geo(M.m, M.pal, true), thingMats('m' + k, M.pal[2])); g.scale.setScalar(2.4); }
  else {
    if (!gemMat) gemMat = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffb040, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.3 });
    g = new THREE.Mesh(geo('p_gem'), gemMat); g.scale.setScalar(0.55);
  }
  g.position.set(x, y, z); W.group.add(g);
  const a = rnd(0, 6.28), v = rnd(2, 4.5) * (sp || 1);
  W.gems.push({ g, k: k || null, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rnd(4, 7), t: 0 });
}
function dropMats(o, x, y, z) { for (const k in D.MAT) for (let i = 0; i < (o[k] || 0); i++) dropGem(x, y, z, 1.1, k); }
function dropPot(x, y, z) {
  if (!haloMat) { haloMat = addMat('#ff4a5a', 0.9); haloMat.map = DOT; }
  const g = new THREE.Group(), m = new THREE.Mesh(geo(D.POT.m, D.POT.pal, true), thingMats('pot', D.POT.pal[2]));
  m.scale.setScalar(2.3); m.position.y = -0.38; m.castShadow = true; g.add(m);
  const h = new THREE.Mesh(SH.haloGeo, haloMat); h.scale.setScalar(0.85); g.add(h);
  g.position.set(x, y, z); W.group.add(g);
  const a = rnd(0, 6.28), v = rnd(0.6, 1.8);
  W.pots.push({ g, h, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 5, t: 0 });
}
function openChest(ch) {
  ch.open = true; A.play('chest'); vib(20);
  const y = groundY(ch.x, ch.z);
  burst(ch.x, y + 0.8, ch.z, 40, { sp: 5, up: 0.7, life: 0.9, s: 0.4, c: _c.set('#ffd27a'), dr: 2, gr: 3 });
  for (let i = 0; i < 10; i++) dropGem(ch.x, y + 1, ch.z, 0.8);
  if (rnd() < 0.5) dropPot(ch.x, y + 1, ch.z);
  dropItem(ch.x, y + 1.2, ch.z, { luck: 1.3 });
  ch.t = 0.0001;
}
function updPickups(dt) {
  const t = performance.now() / 1000;
  for (let i = W.gems.length - 1; i >= 0; i--) {
    const o = W.gems[i], p = o.g.position; o.t += dt;
    const dx = P.pos.x - p.x, dz = P.pos.z - p.z, dy = P.pos.y + 0.9 - p.y, d = Math.hypot(dx, dz);
    if (o.t > 0.55 && d < 5.5 && !P.dead) { const k = 22 / Math.max(0.6, d); o.vx = damp(o.vx, dx * k * 0.3, 8, dt); o.vz = damp(o.vz, dz * k * 0.3, 8, dt); o.vy = damp(o.vy, dy * 8, 8, dt); }
    else { o.vy -= 18 * dt; o.vx *= Math.exp(-2 * dt); o.vz *= Math.exp(-2 * dt); }
    p.x += o.vx * dt; p.y += o.vy * dt; p.z += o.vz * dt;
    const gy = hgt(p.x, p.z) + 0.25; if (p.y < gy) { p.y = gy; o.vy = Math.abs(o.vy) * 0.35; }
    o.g.rotation.y += dt * 3;
    if (o.t > 0.55 && d < 0.8) pickGem(o, i);
    else if (o.t > 30 && !o.k) { W.group.remove(o.g); W.gems.splice(i, 1); }
  }
  for (let i = W.pots.length - 1; i >= 0; i--) {
    const o = W.pots[i], p = o.g.position; o.t += dt; o.vy -= 14 * dt; p.y += o.vy * dt;
    const fr = Math.exp(-3 * dt); o.vx *= fr; o.vz *= fr; p.x += o.vx * dt; p.z += o.vz * dt;
    const gy = hgt(p.x, p.z) + 0.75 + Math.sin(t * 3 + i) * 0.1; if (p.y < gy) { p.y = gy; o.vy = 0; }
    o.g.children[0].rotation.y += dt * 1.8; o.h.quaternion.copy(camera.quaternion);
    if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 1.3 && !P.dead && o.t > 0.4) pickPot(o, i);
  }
  for (const ch of W.chests) if (!ch.open && !ch.hint && Math.hypot(ch.x - P.pos.x, ch.z - P.pos.z) < 2.6) { ch.hint = 1; toast(P.cls === 'can' ? 'Chém vào rương để mở' : 'Bắn vào rương để mở'); }
  for (const ch of W.chests) if (ch.open && ch.t < 1) { ch.t += dt * 2; const s = 1 - ch.t; ch.g.scale.set(1 + Math.sin(ch.t * 12) * 0.15 * s, Math.max(0.01, 1 - ch.t), 1 + Math.sin(ch.t * 12) * 0.15 * s); if (ch.t >= 1) ch.g.visible = false; }
  for (const w of W.wells) if (w.glow) { w.glow.quaternion.copy(camera.quaternion); w.glow.material.opacity = 0.35 + Math.sin(t * 2) * 0.12; }
}

function pickGem(o, i) {
  W.group.remove(o.g); W.gems.splice(i, 1);
  if (o.k) { S.mat[o.k]++; G.mats[o.k] = (G.mats[o.k] || 0) + 1; A.play('mat'); feedMat(o.k); save(); }
  else { G.gems++; S.gems++; A.play('pick'); }
  updHud(true);
}
let potFullT = 0;
function pickPot(o, i) {
  if (S.pot >= D.POT.max) { if (performance.now() - potFullT > 5000) { potFullT = performance.now(); toast('Đã mang đủ ' + D.POT.max + ' bình máu'); } return false; }
  W.group.remove(o.g); W.pots.splice(i, 1);
  S.pot++; A.play('pot'); feedLine('pot', potIco(18) + '<b style="color:#ff8a8a">Bình máu</b><span>' + S.pot + '/' + D.POT.max + '</span>', 'r1');
  updHud(true); return true;
}
// uống bình máu: hồi theo % máu tối đa, chờ vài giây giữa hai lần
function drinkPot() {
  if (!G.on || P.dead || G.paused || G.bag || G.phase === 'menu') return;
  if (P.potCd > 0) return;
  if (S.pot <= 0) { toast('Hết bình máu. Diệt quái, mở rương để nhặt thêm'); return; }
  if (P.hp >= P.max) { toast('Máu đang đầy'); return; }
  S.pot--; P.potCd = D.POT.cd;
  heal(P.max * D.POT.heal * (1 + (P.potK || 0)) * (P.leg.sinh ? 1.5 : 1));
  A.play('heal'); vib(15);
  burst(P.pos.x, P.pos.y + 1, P.pos.z, 26, { sp: 2.6, up: 0.8, life: 0.8, s: 0.36, c: _c.set('#ff6a7a'), dr: 1.5 });
  ringFx(P.pos.x, P.pos.z, 1.6, '#ff8a9a', 0.4);
  updHud(true); save();
}
// dòng báo nhặt được (bình máu, nguyên liệu): gộp các lần nhặt liền nhau thành một dòng
const FEEDK = {};
function feedLine(key, html, cls, col) {
  const f = $('feed'); let d = FEEDK[key];
  if (d && d.isConnected && !d.classList.contains('out')) { d.innerHTML = html; clearTimeout(d._t1); clearTimeout(d._t2); }
  else { d = document.createElement('div'); d.className = 'fl ' + (cls || ''); if (col) d.style.setProperty('--rc', col); d.innerHTML = html; f.appendChild(d); FEEDK[key] = d; while (f.children.length > 4) f.firstChild.remove(); }
  d._t1 = setTimeout(() => d.classList.add('out'), 2600); d._t2 = setTimeout(() => d.remove(), 3100);
}
function feedMat(k) { const M = D.MAT[k]; feedLine('m' + k, matIco(k, 18) + '<b style="color:' + M.col + '">' + M.name + '</b><span>+' + G.mats[k] + ' · có ' + S.mat[k] + '</span>', 'mat', M.col); }

/* ================= tuyệt kỹ theo loại vũ khí ================= */
function densest(r, maxD) {
  // chỗ có nhiều quái nhất quanh dũng sĩ
  let best = null, bn = 0;
  for (const e of ENS) { if (e.st === 'dead' || e.st === 'spawn') continue; if (Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) > maxD) continue;
    let n = e.boss ? 3 : 1; for (const o of ENS) if (o !== e && o.st !== 'dead' && Math.hypot(o.pos.x - e.pos.x, o.pos.z - e.pos.z) < r) n++;
    if (n > bn) { bn = n; best = e; } }
  return best ? { x: best.pos.x, z: best.pos.z } : null;
}
function useSkill() {
  if (P.dead || P.sp < 100 || G.phase === 'won' || !G.on) return;
  P.sp = 0; P.iT = Math.max(P.iT, 0.6); A.play('skill', P.cls); vib(40);
  const K = D.CLS[P.cls], col = new THREE.Color(HERO.trailCol), x = P.pos.x, z = P.pos.z;
  banner(K.skill, '', 1000);
  cam.shake = 0.4; G.slow = 0.25;
  if (P.cls === 'can') skillSpin(col);
  else if (P.cls === 'xa') skillRain(col);
  else skillMeteor(x, z);
  updHud(true);
}
function skillSpin(col) {
  // Lốc Kiếm: sáu bóng vũ khí xoay quanh người, vừa chém vừa giảm nửa sát thương nhận vào
  P.spin = 3; P.st = 'idle';
  const m = addMat(HERO.trailCol, 0.75); m.userData.own = true;
  const g = new THREE.Group(), wg = geo(D.WEAP[P.wk].m);
  for (let i = 0; i < 6; i++) { const h = new THREE.Group(), b = new THREE.Mesh(wg, m); b.rotation.z = -Math.PI / 2; b.position.x = 1.6; b.scale.setScalar(1.25); h.add(b); h.rotation.y = i / 6 * Math.PI * 2; g.add(h); }
  W.group.add(g); let tick = 0;
  FX.push({ kind: 'obj', g, t: 0, upd: (dt, f) => { f.t += dt; g.position.set(P.pos.x, P.pos.y + 0.95, P.pos.z); g.rotation.y += dt * 9;
    const s = Math.min(1, f.t * 5) * (f.t > 2.7 ? Math.max(0, 1 - (f.t - 2.7) * 3.4) : 1); g.scale.setScalar(Math.max(0.01, s));
    tick -= dt; if (tick <= 0) { tick = 0.2; if (areaHit(P.pos.x, P.pos.z, 3.4, pdmg(0.55), { kb: 2, src: 'skill' })) A.play('hit', false); }
    if (Math.random() < dt * 40) { const a = rnd(0, 6.28); emit(PT, P.pos.x + Math.cos(a) * 2.6, P.pos.y + 0.9, P.pos.z + Math.sin(a) * 2.6, { sp: 0.5, life: 0.4, s: 0.35, c: col }); }
    if (f.t > 3.05) { m.dispose(); return false; } } });
}
function skillRain(col) {
  // Mưa Tên: một vùng tên rơi liên tục ở chỗ quái đông nhất
  let p = densest(4.2, 14); if (!p) p = { x: P.pos.x + Math.sin(P.yaw) * 7, z: P.pos.z + Math.cos(P.yaw) * 7 };
  const y = hgt(p.x, p.z); ringFx(p.x, p.z, 4.2, HERO.trailCol, 0.5);
  const m = addMat(HERO.trailCol, 0.35); m.userData.own = true; const ring = new THREE.Mesh(SH.ringGeo, m); ring.scale.setScalar(4.2); ring.position.set(p.x, y + 0.08, p.z);
  let tick = 0;
  FX.push({ kind: 'obj', g: ring, t: 0, upd: (dt, f) => { f.t += dt; if (!ring.parent) W.group.add(ring); m.opacity = 0.35 * (f.t > 2.2 ? Math.max(0, 1 - (f.t - 2.2) * 5) : 1);
    for (let k = 0; k < 5; k++) { const a = rnd(0, 6.28), r = Math.sqrt(rnd()) * 4; emit(PT, p.x + Math.cos(a) * r, y + rnd(6, 9), p.z + Math.sin(a) * r, { vy: -34, life: 0.22, s: 0.16, s1: 0.5, c: k % 2 ? col : _c.set('#ffffff'), dr: 0 }); }
    tick -= dt; if (tick <= 0) { tick = 0.2; if (areaHit(p.x, p.z, 4.2, pdmg(0.4), { kb: 0.5, src: 'skill' })) A.play('bow');
      for (let k = 0; k < 6; k++) { const a = rnd(0, 6.28), r = Math.sqrt(rnd()) * 4; emit(PT, p.x + Math.cos(a) * r, y + 0.1, p.z + Math.sin(a) * r, { sp: 1.5, up: 0.5, life: 0.3, s: 0.25, c: col }); } }
    if (f.t > 2.4) { m.dispose(); return false; } } });
}
function skillMeteor(x0, z0) {
  // Thiên Thạch: báo trước vùng rơi, rồi một khối đá cháy rực đập xuống
  let p = densest(5, 15); if (!p) p = { x: x0 + Math.sin(P.yaw) * 8, z: z0 + Math.cos(P.yaw) * 8 };
  const y = hgt(p.x, p.z), T = 0.9;
  const tl = tele('disc', p.x, p.z, 5, T); tl.fill.material.color.set('#ff8a2a'); tl.edge.material.color.set('#ffb040');
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: new THREE.Color('#ff6a1a'), emissiveIntensity: 1.6, roughness: 0.6 }); m.userData.own = true;
  const g = new THREE.Group(), rock = new THREE.Mesh(geo('p_rockD'), m); rock.scale.setScalar(1.6); g.add(rock);
  const hm = Object.assign(addMat('#ff7a2a', 0.9), { map: DOT }); hm.userData.own = true; const halo = new THREE.Mesh(SH.haloGeo, hm); halo.scale.setScalar(4); g.add(halo);
  W.group.add(g);
  const sx = p.x - Math.sin(P.yaw) * 10, sz = p.z - Math.cos(P.yaw) * 10, sy = y + 22;
  FX.push({ kind: 'obj', g, t: 0, upd: (dt, f) => { f.t += dt; const u = Math.min(1, f.t / T), e = u * u;
    g.position.set(lerp(sx, p.x, e), lerp(sy, y + 0.6, e), lerp(sz, p.z, e)); rock.rotation.x += dt * 6; rock.rotation.z += dt * 4; halo.quaternion.copy(camera.quaternion);
    for (let k = 0; k < 4; k++) emit(PT, g.position.x + rnd(-0.5, 0.5), g.position.y + rnd(-0.5, 0.5), g.position.z + rnd(-0.5, 0.5), { sp: 1, life: 0.5, s: 0.9, c: _c.set(k % 2 ? '#ff8a2a' : '#ffd060'), dr: 2 });
    if (u >= 1) {
      tl.dead = true; A.play('slam'); A.play('boom'); cam.shake = 0.6; vib(50);
      ringFx(p.x, p.z, 5.5, '#ff8a2a', 0.5); ringFx(p.x, p.z, 3.5, '#ffd060', 0.4);
      burst(p.x, y + 0.5, p.z, 90, { sp: 10, up: 0.5, life: 0.8, s: 0.7, c: _c.set('#ff8a2a'), dr: 2.5, gr: -1 });
      burst(p.x, y + 0.3, p.z, 40, { sp: 6, up: 0.3, life: 0.7, s: 0.6, c: _c.set(W.C.path[1]), dr: 3, gr: 6 });
      areaHit(p.x, p.z, 5, pdmg(5), { kb: 12, src: 'skill', burn: 3 });
      m.dispose(); hm.dispose(); return false;
    } } });
}

/* ================= chữ nổi, thanh máu quái ================= */
const NUMS = []; let numsEl;
function floatText(x, z, y, txt, cls) {
  numsEl = numsEl || $('nums');
  let n = NUMS.find((o) => !o.on);
  if (!n) { if (NUMS.length >= 40) { n = NUMS[0]; NUMS.push(NUMS.shift()); } else { const d = document.createElement('div'); d.className = 'dn'; numsEl.appendChild(d); n = { d }; NUMS.push(n); } }
  n.on = true; n.x = x + rnd(-0.3, 0.3); n.y = y; n.z = z + rnd(-0.3, 0.3); n.t = 0; n.d.textContent = txt; n.d.className = 'dn ' + (cls || ''); n.d.style.display = '';
}
let _pv;
function updNums(dt) {
  _pv = _pv || new THREE.Vector3();
  const w = innerWidth, h = innerHeight;
  for (const n of NUMS) {
    if (!n.on) continue; n.t += dt;
    if (n.t > 0.85) { n.on = false; n.d.style.display = 'none'; continue; }
    _pv.set(n.x, n.y + n.t * 1.4, n.z).project(camera);
    if (_pv.z > 1) { n.d.style.display = 'none'; continue; }
    const sx = (_pv.x * 0.5 + 0.5) * w, sy = (-_pv.y * 0.5 + 0.5) * h, sc = n.t < 0.12 ? 0.6 + n.t / 0.12 * 0.7 : 1.3 - Math.min(0.3, (n.t - 0.12) * 1.5);
    n.d.style.display = ''; n.d.style.opacity = n.t > 0.55 ? 1 - (n.t - 0.55) / 0.3 : 1;
    n.d.style.transform = 'translate(' + (sx | 0) + 'px,' + (sy | 0) + 'px) translate(-50%,-50%) scale(' + sc.toFixed(2) + ')';
  }
}
const BARS = []; let barsEl;
function updBars() {
  barsEl = barsEl || $('nums'); _pv = _pv || new THREE.Vector3();
  const w = innerWidth, h = innerHeight; let k = 0;
  for (const e of ENS) {
    if (e.boss || e.st === 'dead' || e.st === 'spawn' || (e.hp >= e.max && !e.elite)) continue;
    if (k >= 14) break;
    _pv.set(e.pos.x, e.pos.y + (e.type === 'wisp' ? 2.05 : e.type === 'brute' ? 2.25 : 1.35) * e.sc, e.pos.z).project(camera);
    if (_pv.z > 1 || Math.abs(_pv.x) > 1.1 || Math.abs(_pv.y) > 1.1) continue;
    let b = BARS[k];
    if (!b) { const d = document.createElement('div'); d.className = 'ebar'; const f = document.createElement('i'); d.appendChild(f); const t = document.createElement('s'); d.appendChild(t); barsEl.appendChild(d); b = BARS[k] = { d, f, t, tag: '' }; }
    const tg = e.elite ? e.tag || '' : ''; if (b.tag !== tg) { b.tag = tg; b.t.textContent = tg; }
    b.d.style.display = ''; b.d.style.transform = 'translate(' + (((_pv.x * 0.5 + 0.5) * w - 22) | 0) + 'px,' + (((-_pv.y * 0.5 + 0.5) * h) | 0) + 'px)';
    b.d.classList.toggle('el', !!e.elite);
    b.f.style.width = (Math.max(0, e.hp) / e.max * 100).toFixed(0) + '%';
    k++;
  }
  for (let i = k; i < BARS.length; i++) BARS[i].d.style.display = 'none';
}

/* ================= đồ rơi ================= */
const LOOT = [];
const BEAM_H = [0, 1.6, 3.2, 5, 7, 8, 9, 10];
function dropItem(x, y, z, o) {
  o = o || {};
  const it = D.makeItem({ s: o.s, b: o.b, r: o.r, lv: o.lv || D.itemLv(G.ml || 1), luck: o.luck, minR: o.minR });
  return spawnLoot(it, x, y, z, o.fly);
}
// hình đồ rơi ghép từ các phần trong D.lootParts, đúng như icon trong túi (đôi găng, đôi giày, áo kèm vai...)
function lootModel(it) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const bb = new THREE.Box3(), tmp = new THREE.Box3();
  for (const q of D.lootParts(it)) {
    const m = gearMesh(q[0], it); m.position.set(q[1] || 0, q[2] || 0, q[3] || 0); m.rotation.y = q[4] || 0; inner.add(m);
    m.updateMatrix(); tmp.copy(m.geometry.boundingBox).applyMatrix4(m.matrix); bb.union(tmp);
  }
  const c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()), mx = Math.max(sz.x, sz.y, sz.z) || 1;
  inner.position.set(-c.x, -c.y, -c.z);
  g.scale.setScalar(it.s === 'vk' ? 0.85 * Math.min(1, 1.3 / mx) : it.s === 'nhan' || it.s === 'dc' ? 0.62 / mx : 1.7 * Math.min(1, 0.7 / mx));
  if (it.s === 'vk') g.rotation.z = 1.1;
  return g;
}
function spawnLoot(it, x, y, z, fly) {
  const root = new THREE.Group(); root.position.set(x, y, z); W.group.add(root);
  const mdl = lootModel(it); const spin = new THREE.Group(); spin.add(mdl); root.add(spin);
  const col = D.RAR[it.r].col, gy = hgt(x, z);
  let beam = null, ring = null;
  const bm = addVMat(col); bm.opacity = it.r ? 0.55 : 0; bm.userData.own = true;
  if (it.r >= 1) { beam = new THREE.Mesh(SH.beamGeo, bm); beam.scale.set(it.r >= 3 ? 1.3 : 1, BEAM_H[it.r], it.r >= 3 ? 1.3 : 1); W.group.add(beam); }
  const rm = addMat(col, 0.7); rm.userData.own = true; ring = new THREE.Mesh(SH.ringGeo, rm); ring.scale.setScalar(0.6 + it.r * 0.12); W.group.add(ring);
  const a = rnd(0, 6.28), v = fly ? rnd(3, 5.5) : rnd(1.2, 2.6);
  const L = { it, root, spin, beam, ring, bm, rm, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: fly ? rnd(9, 11) : rnd(5, 7), t: 0, land: 0, gy };
  LOOT.push(L);
  if (it.r >= 3) { A.play('drop', it.r); if (it.r >= 4) { cam.shake = Math.max(cam.shake, 0.25); toast('Đồ ' + D.RAR[it.r].name + ' rơi ra'); } }
  return L;
}
function removeLoot(L) {
  W.group.remove(L.root); if (L.beam) W.group.remove(L.beam); W.group.remove(L.ring); L.bm.dispose(); L.rm.dispose();
  const i = LOOT.indexOf(L); if (i >= 0) LOOT.splice(i, 1);
  if (L.lbl) { L.lbl.remove(); L.lbl = null; }
}
let bagFullT = 0;
function updLoot(dt) {
  const t = performance.now() / 1000;
  for (let i = LOOT.length - 1; i >= 0; i--) {
    const L = LOOT[i], p = L.root.position; L.t += dt;
    if (!L.land) {
      L.vy -= 22 * dt; p.x += L.vx * dt; p.y += L.vy * dt; p.z += L.vz * dt; L.vx *= Math.exp(-1.2 * dt); L.vz *= Math.exp(-1.2 * dt);
      if (walkD(p.x, p.z) > -0.6) { const r = constrain(p.x, p.z, pathDistFull(p.x, p.z).s, G.lockArena); p.x = r.x; p.z = r.z; L.vx *= -0.3; L.vz *= -0.3; }
      L.gy = hgt(p.x, p.z);
      if (p.y < L.gy + 0.7) { if (L.vy < -4) { L.vy = -L.vy * 0.35; } else { L.land = 1; p.y = L.gy + 0.7; } if (L.vy > 0 && L.it.r >= 2) burst(p.x, L.gy + 0.1, p.z, 8, { sp: 2, up: 0.4, life: 0.4, s: 0.3, c: _c.set(D.RAR[L.it.r].col), dr: 3 }); }
      L.spin.rotation.y += dt * 9;
    } else {
      p.y = L.gy + 0.75 + Math.sin(t * 2.2 + i) * 0.12; L.spin.rotation.y += dt * 1.6;
    }
    if (L.beam) { L.beam.position.set(p.x, L.gy, p.z); L.bm.opacity = (0.4 + Math.sin(t * 3 + i) * 0.12) * (L.land ? 1 : 0.6); }
    L.ring.position.set(p.x, L.gy + 0.07, p.z); L.ring.rotation.y = t; L.rm.opacity = 0.45 + Math.sin(t * 4 + i) * 0.2;
    if (L.it.r >= 3 && Math.random() < dt * (L.it.r >= 4 ? 14 : 7)) emit(PT, p.x + rnd(-0.4, 0.4), L.gy + rnd(0.2, 1.2), p.z + rnd(-0.4, 0.4), { vy: rnd(1, 2.5), life: 0.9, s: 0.22, c: _c.set(D.RAR[L.it.r].col), dr: 1 });
    // tự nhặt khi đi ngang qua; lại gần thì đồ tự bay vào người, dọn xong đấu trường thì hút hết đồ quanh đó
    const dx = P.pos.x - p.x, dz = P.pos.z - p.z, dd = Math.hypot(dx, dz);
    if (!P.dead && L.land && (dd < 3.2 || (G.magT && t > G.magT && t < G.magT + 6 && dd < 30))) { const sp = Math.min(dd, dt * (6 + 14 / (dd + 0.5))); p.x += dx / (dd || 1) * sp; p.z += dz / (dd || 1) * sp; L.gy = hgt(p.x, p.z); }
    if (!P.dead && L.t > 0.6 && dd < 1.2) pickLoot(L);
  }
}
function pickLoot(L) {
  if (bagItems().length >= BAG_MAX) {
    // túi đầy: tự bán một món yếu nhất không khoá để lấy chỗ (món rơi từ Hiếm trở lên được bán cả đồ Thường)
    const cap = L.it.r >= 2 ? 1 : 0;
    const low = bagItems().filter((x) => x.r <= cap && !x.k).sort((a, b) => a.r - b.r || power(a) - power(b))[0];
    if (low) { removeItem(low); S.gems += D.salvage(low); }
    else { if (performance.now() - bagFullT > 4000) { bagFullT = performance.now(); toast('Túi đồ đã đầy. Mở túi để bán bớt'); } return; }
  }
  const it = addItem(L.it);
  removeLoot(L);
  A.play('loot', it.r); vib(10);
  burst(P.pos.x, P.pos.y + 1, P.pos.z, 10 + it.r * 6, { sp: 3, life: 0.5, s: 0.3, c: _c.set(D.RAR[it.r].col), dr: 3 });
  G.found.push(it);
  const up = better(it);
  if (!eqItem(it.s)) { feed(it, false); equipItem(it); toast('Đã mặc ' + it.n); }
  else { feed(it, up); if (up) showQE(it); }
  save(); updHud(true);
}
function itemName(it) { return '<b style="color:' + D.RAR[it.r].col + '">' + esc(it.n) + '</b>'; }
function feed(it, up) {
  const f = $('feed'), d = document.createElement('div');
  d.className = 'fl r' + it.r; d.innerHTML = itemIco(it, 22) + itemName(it) + (up ? '<i>▲</i>' : '');
  f.appendChild(d); while (f.children.length > 4) f.firstChild.remove();
  setTimeout(() => d.classList.add('out'), 3200); setTimeout(() => d.remove(), 3700);
}
let qeIt = null, qeT = 0;
function showQE(it) {
  qeIt = it; const b = $('qe');
  b.innerHTML = itemIco(it, 26) + '<span>Mặc ' + itemName(it) + '</span>' + (TOUCH ? '' : '<kbd>F</kbd>');
  b.hidden = false; clearTimeout(qeT); qeT = setTimeout(hideQE, 6000);
}
function hideQE() { qeIt = null; $('qe').hidden = true; }
function quickEquip() { if (!qeIt || !itemById(qeIt.id)) { hideQE(); return; } equipItem(qeIt); toast('Đã mặc ' + qeIt.n); hideQE(); }
// nhãn tên đồ trên mặt đất
let _lv;
function updLootLabels() {
  const box = $('lbls'); _lv = _lv || new THREE.Vector3();
  const w = innerWidth, h = innerHeight; let k = 0;
  const near = LOOT.filter((L) => L.land && Math.hypot(L.root.position.x - P.pos.x, L.root.position.z - P.pos.z) < 13).slice(0, 10);
  for (const L of LOOT) if (L.lbl && near.indexOf(L) < 0) { L.lbl.remove(); L.lbl = null; }
  const pl = [];
  for (const L of near) {
    _lv.copy(L.root.position); _lv.y += 0.75; _lv.project(camera);
    if (_lv.z > 1) { if (L.lbl) L.lbl.style.display = 'none'; continue; }
    if (!L.lbl) { const d = document.createElement('div'); d.className = 'll r' + L.it.r; d.innerHTML = esc(L.it.n) + (better(L.it) ? ' <i>▲</i>' : ''); box.appendChild(d); L.lbl = d; L.lw = 0; }
    L.lbl.style.display = '';
    if (!L.lw) L.lw = L.lbl.offsetWidth || 90;
    pl.push({ L, x: (_lv.x * 0.5 + 0.5) * w, y: (-_lv.y * 0.5 + 0.5) * h });
    k++;
  }
  // xếp nhãn không đè nhau: nhãn ở gần (thấp hơn trên màn) giữ chỗ, nhãn sau đẩy lên trên
  pl.sort((a, b) => b.y - a.y);
  const LH = 21, done = [];
  for (const q of pl) {
    let y = q.y;
    for (let t = 0; t < 8; t++) {
      const hit = done.find((o) => Math.abs(o.x - q.x) < (o.L.lw + q.L.lw) / 2 + 4 && Math.abs(o.y - y) < LH);
      if (!hit) break; y = hit.y - LH;
    }
    q.y = y; done.push(q);
    q.L.lbl.style.transform = 'translate(' + (q.x | 0) + 'px,' + (y | 0) + 'px) translate(-50%,-100%)';
  }
}
function collectAll() {
  for (const L of LOOT.slice()) pickLoot(L);
  for (let i = W.gems.length - 1; i >= 0; i--) pickGem(W.gems[i], i);
  for (let i = W.pots.length - 1; i >= 0; i--) if (!pickPot(W.pots[i], i)) break;
}

/* ================= mặc, tháo, cường hoá, phân giải ================= */
function equipItem(it) {
  S.eq[it.s] = it.id; it.nw = 0;
  heroStats(); dressHero(); A.play('equip'); save(); updHud(true);
  if (HERO) burst(P.pos.x, P.pos.y + 1, P.pos.z, 18, { sp: 3, life: 0.5, s: 0.32, c: _c.set(D.RAR[it.r].col), dr: 3 });
}
function unequip(s) {
  if (s === 'vk') return false; // luôn cầm một món vũ khí
  delete S.eq[s]; heroStats(); dressHero(); A.play('equip'); save(); updHud(true); return true;
}
function upgradeItem(it) {
  if (it.p >= D.UP_MAX) return false;
  const c = D.upCost(it); if (S.gems < c) return false;
  S.gems -= c; it.p++; A.play('chest'); if (isEq(it)) { heroStats(); updHud(true); } save(); return true;
}
// bán lấy linh thạch (đồ đang mặc hoặc đã khoá thì không bán)
function salvageItem(it) {
  if (isEq(it) || it.k) return 0;
  const v = D.salvage(it); removeItem(it); S.gems += v; A.play('salv'); save(); updHud(true); return v;
}
// tăng bậc đồ Huyền thoại trở lên bằng nguyên liệu và linh thạch
function canTier(it) { const c = D.tierCost(it); return !!c && S.gems >= c.gem && S.mat.xt >= c.xt && S.mat.dh >= c.dh && S.mat.kl >= c.kl; }
function tierItem(it) {
  if (!it || !canTier(it)) return false;
  const c = D.tierCost(it);
  S.gems -= c.gem; S.mat.xt -= c.xt; S.mat.dh -= c.dh; S.mat.kl -= c.kl;
  D.tierUp(it); A.play('tier', it.r); vib([20, 40, 80]);
  if (isEq(it)) { heroStats(); dressHero(); updHud(true); if (HERO && G.on) burst(P.pos.x, P.pos.y + 1, P.pos.z, 40, { sp: 4, up: 0.6, life: 0.9, s: 0.4, c: _c.set(D.RAR[it.r].col), dr: 2 }); }
  save(); return true;
}
function affText(k, v) { const a = D.AFF[k]; if (!a) return ''; return '+' + (a.dec ? (+v).toFixed(1) : Math.round(v)) + (a.pct ? '%' : '') + ' ' + a.name; }
function mainText(it) {
  if (it.s === 'vk') return D.mainVal(it) + ' sát thương';
  if (it.s === 'nhan') return '+' + D.mainVal(it) + '% sát thương';
  if (it.s === 'dc') return '+' + D.mainVal(it) + ' máu tối đa';
  return D.mainVal(it) + ' giáp' + (it.hp ? ' · +' + Math.round(it.hp * (1 + it.p * 0.08)) + ' máu' : '');
}

/* ================= luồng màn chơi ================= */
const G = { on: false, phase: 'menu', paused: false, kills: 0, gems: 0, time: 0, hitstop: 0, slow: 0, lockArena: null, fps: 60, found: [], bag: false };
function clearActors() {
  for (const e of ENS) { W.group.remove(e.R.root); e.R.mat.dispose(); e.R.eyeM.dispose(); if (e.R.aura) e.R.aura.material.dispose(); } ENS.length = 0;
  for (const s of SHOTS) { W.group.remove(s.mesh); } SHOTS.length = 0;
  for (const s of PSH) { W.group.remove(s.mesh); } PSH.length = 0;
  for (const t of TELES) W.group.remove(t.g); TELES.length = 0;
  for (const f of FX) W.group.remove(f.g); FX.length = 0;
  for (const L of LOOT.slice()) removeLoot(L);
  P.spin = 0; hideQE(); $('lbls').innerHTML = '';
}
function stageOf(ch) { return S.st[ch] || 0; }
function canStage(ch, st) { return ch <= S.unl && st <= Math.min(D.STAGES, stageOf(ch) + 1); }
async function startChapter(ch, st, floor) {
  ch = clamp(ch, 1, 5); st = clamp(st || 1, 1, D.STAGES);
  const tower = !!floor;
  A.init();
  ['menu', 'sChap', 'sBag', 'sRes', 'sPause', 'sHelp', 'sSet'].forEach((id) => show(id, false)); G.bag = false;
  show('load', true); setLoad(0.3, tower ? 'Đang dựng Tháp Yêu tầng ' + floor : 'Đang dựng ' + D.CH[ch - 1].name);
  await new Promise((r) => setTimeout(r, 30));
  clearActors(); BOOMS.length = 0; G.boss = null; show('boss', false);
  const ml = tower ? floor + 2 : D.ml(ch, st);
  Object.assign(G, { mode: tower ? 'tower' : 'stage', floor: floor || 0, st, ml });
  buildWorld(ch, tower ? 400 + floor : st - 1);
  if (!tower) S.last = ch; save();
  heroStats(); dressHero(); updGap();
  if (S.pot < 2) S.pot = 2;
  P.hp = P.max; P.sp = 0; P.dead = false; P.st = 'idle'; P.iT = 1; P.combo = 0; P.queued = false; P.ward = P.leg.kc ? 1 : 0; P.potCd = 0; P.thanT = 0; THQ.length = 0;
  placePlayer(3);
  Object.assign(G, { on: true, phase: 'explore', paused: false, kills: 0, gems: 0, mats: { xt: 0, dh: 0, kl: 0 }, time: 0, hitstop: 0, slow: 0, lockArena: null, arenaI: -1, wave: 0, waveDelay: 0, ch, tookHit: 0, found: [], atkHeld: false });
  const wv = D.waves(ch, st, floor);
  G.groups = wv.groups.map((g) => Object.assign({ done: false }, g)); G.wv = wv;
  G.arenaDone = tower ? [true, true, true] : [false, false, false];
  G.cp = { s: 3 };
  setLoad(0.8, 'Đang chuẩn bị');
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); } catch (e) {}
  show('load', false);
  show('hud', true); show('ctl', TOUCH || QS.has('touch'));
  updHud(true);
  if (tower) {
    const boss = floor % 5 === 0, i = boss ? 2 : 0, a = W.arenas[i];
    placePlayer(clamp(a.s - 6, 1, W.len - 2));
    const dx = a.x - P.pos.x, dz = a.z - P.pos.z, d = Math.hypot(dx, dz) || 1;
    P.pos.x = a.x - dx / d * (a.r * 0.5); P.pos.z = a.z - dz / d * (a.r * 0.5); P.pos.y = hgt(P.pos.x, P.pos.z);
    P.yaw = cam.yaw = Math.atan2(dx, dz); HERO.root.position.copy(P.pos); HERO.root.rotation.y = P.yaw; capeReset();
    G.cp = { s: arenaEntry(a) };
    banner('Tháp Yêu · Tầng ' + floor, G.gap > 3 ? gapWarn() : 'Quái cấp ' + ml + (floor % 10 === 0 ? '. Tầng này chắc chắn rơi đồ Huyền thoại' : boss ? '. Trùm canh tầng' : ''), 3000);
    G.towerT = 1.6;
    setObj('Chuẩn bị, yêu quái sắp tới');
  } else {
    setObj('Theo đường mòn, diệt yêu quái');
    const C = D.CH[ch - 1];
    banner('Chương ' + ch + ' · Ải ' + st + ': ' + C.name, G.gap > 3 ? gapWarn() : st === D.STAGES ? 'Quái cấp ' + ml + '. Chân thân ' + C.boss.name + ' đang chờ ở cuối đường' : st === 1 ? C.intro : 'Quái cấp ' + ml + '. Yêu quái đông và mạnh hơn ải trước', 4200);
  }
  if (MIGR === 2) { MIGR = 3; setTimeout(() => toast('Miếu thờ đã đổi thành Túi đồ. Bạn được tặng một bộ đồ Thường', 3600), 4400); }
  if (MIGR3) { MIGR3 = 0; setTimeout(() => toast('Đánh quái không còn hồi máu. Bấm Bình máu để hồi. Đồ có hút máu đã đổi sang sát thương lên tinh anh', 5200), 4600); }
  A.mode(tower ? 'battle' : 'explore');
  perf.reset();
}
function gapWarn() { return 'Quái cấp ' + G.ml + ', cao hơn bạn ' + G.gap + ' cấp: đánh đau hơn, khó hạ hơn'; }
function startTower(f) { return startChapter(((f - 1) % 5) + 1, 1, Math.max(1, f)); }
function towerOpen() { return S.tower > 0 || stageOf(1) >= 3 || S.unl > 1; }
function retry() { if (G.mode === 'tower') startTower(G.floor); else startChapter(G.ch, G.st); }
function placePlayer(s) {
  const p = W.pts[s], q = W.pts[s + 1];
  P.pos.set(p.x, hgt(p.x, p.z), p.z); P.seg = s; P.yaw = Math.atan2(q.x - p.x, q.z - p.z); cam.yaw = P.yaw;
  HERO.root.position.copy(P.pos); HERO.root.rotation.y = P.yaw; HERO.root.updateMatrixWorld(true); capeReset();
}
function setObj(t) { if (G.obj !== t) { G.obj = t; $('obj').textContent = t; } }
function aliveArena() { let n = 0; for (const e of ENS) if (e.st !== 'dead' && e.inArena) n++; return n; }
function updFlow(dt) {
  if (G.mode === 'tower' && G.phase === 'explore') {
    G.towerT -= dt; if (G.towerT <= 0) { if (G.floor % 5 === 0) startBoss(2); else startArena(0); }
  } else if (G.phase === 'explore') {
    for (const g of G.groups) if (!g.done && P.seg > g.z - 20) {
      g.done = true; const p = W.pts[Math.min(W.len, g.z + 4)];
      ['imp', 'wisp', 'brute'].forEach((t) => { for (let i = 0; i < (g[t] || 0); i++) spawnEnemy(t, p.x + rnd(-3, 3), p.z + rnd(-3, 3)); });
    }
    W.arenas.forEach((a, i) => {
      if (G.arenaDone[i] || G.phase !== 'explore') return;
      const d = Math.hypot(P.pos.x - a.x, P.pos.z - a.z);
      if (d < a.r - 2.6 || (P.seg > a.s - 4 && d < a.r + 0.5)) { if (a.kind === 'boss') startBoss(i); else startArena(i); }
    });
    const left = ENS.filter((e) => e.st !== 'dead').length;
    setObj(left ? 'Diệt yêu quái trên đường: còn ' + left : P.seg > W.arenas[1].s ? 'Đi tiếp tới điện của trùm' : 'Theo đường mòn, tiến về phía trước');
  } else if (G.phase === 'arena') {
    const list = G.arenaI === 0 ? G.wv.a1 : G.wv.a2;
    const n = aliveArena();
    if (n === 0) {
      if (G.waveDelay <= 0) G.waveDelay = 1.3;
      G.waveDelay -= dt;
      if (G.waveDelay <= 0) { if (G.wave < list.length - 1) { G.wave++; spawnWave(list[G.wave]); } else endArena(); }
    }
    setObj('Đấu trường: đợt ' + (G.wave + 1) + '/' + list.length + ' · còn ' + n + ' yêu quái');
  } else if (G.phase === 'boss') {
    setObj('Hạ ' + (G.boss ? G.boss.name : 'trùm'));
  } else if (G.phase === 'won') setObj('Nhặt chiến lợi phẩm');
  for (const g of W.gates) if (Math.abs(g.up - g.target) > 0.001) setGate(g, damp(g.up, g.target, 6, dt));
  for (const g of W.gates) if (g.wall.visible) g.wall.material.opacity = 0.28 * g.up * (0.75 + Math.sin(performance.now() / 300) * 0.25);
}
function arenaEntry(a) { let s = a.s; while (s > 0 && Math.hypot(W.pts[s].x - a.x, W.pts[s].z - a.z) < a.r + 2) s--; return s; }
function startArena(i) {
  const a = W.arenas[i]; G.phase = 'arena'; G.arenaI = i; G.lockArena = a; G.wave = 0; G.waveDelay = 0;
  W.gates[i].target = 1; A.play('gate'); A.mode('battle'); cam.shake = 0.2;
  G.cp = { s: arenaEntry(a) };
  for (const e of ENS) if (e.st !== 'dead' && Math.hypot(e.pos.x - a.x, e.pos.z - a.z) < a.r) e.inArena = true;
  banner('Đấu trường', 'Cổng đá đã đóng. Diệt hết yêu quái để mở đường', 2200);
  spawnWave((i === 0 ? G.wv.a1 : G.wv.a2)[0]);
}
function spawnWave(w) {
  const a = G.lockArena, base = Math.atan2(P.pos.x - a.x, P.pos.z - a.z) + Math.PI;
  let k = 0;
  ['imp', 'wisp', 'brute'].forEach((t) => { for (let i = 0; i < (w[t] || 0); i++) { const ang = base + rnd(-1.7, 1.7), r = rnd(a.r * 0.35, a.r - 2); const e = spawnEnemy(t, a.x + Math.sin(ang) * r, a.z + Math.cos(ang) * r); e.inArena = true; e.cd = 0.8 + k * 0.25; k++; } });
}
function endArena() {
  const i = G.arenaI, a = W.arenas[i], y = hgt(a.x, a.z);
  if (G.mode === 'tower') { towerLoot(a.x, y + 1.5, a.z); return; }
  G.arenaDone[i] = true; G.phase = 'explore'; G.magT = performance.now() / 1000 + 2.2; G.lockArena = null; W.gates[i].target = 0; A.play('gate'); A.play('chest'); A.mode('explore');
  for (let k = 0; k < 10; k++) dropGem(a.x, y + 1.5, a.z, 1.2);
  dropItem(a.x, y + 1.5, a.z, { luck: 1.2, fly: true });
  dropPot(a.x + rnd(-1, 1), y + 1.2, a.z + rnd(-1, 1));
  if (W.ch === 1 && i === 0 && !S.gift) {
    // lần đầu: tặng một cây cung và một cây trượng để thử lối đánh tầm xa, ma pháp
    S.gift = 1; dropItem(a.x, y + 1.5, a.z, { s: 'vk', b: 'cung', r: 1, fly: true }); dropItem(a.x, y + 1.5, a.z, { s: 'vk', b: 'hoa', r: 1, fly: true });
    setTimeout(() => toast('Cung và trượng lửa vừa rơi ra. Mở túi đồ để đổi vũ khí', 3400), 1800);
  }
  burst(a.x, y + 0.5, a.z, 60, { sp: 7, up: 0.7, life: 1, s: 0.5, c: _c.set(W.T.glow), dr: 2 });
  toast('Đấu trường đã sạch yêu khí. Cổng đá đã mở');
  G.cp = { s: Math.min(W.len - 2, a.s + Math.round(a.r) + 2) };
  save();
}
function startBoss(i) {
  const a = W.arenas[i]; G.phase = 'boss'; G.arenaI = i; G.lockArena = a;
  W.gates[i].target = 1; A.play('gate'); A.mode('boss');
  G.cp = { s: W.len - 22 };
  const bx = a.x, bz = a.z + a.r * 0.45;
  const b = spawnEnemy('brute', bx, bz, { boss: true }); b.inArena = true; b.cd = 2.2; b.yaw = Math.PI; G.boss = b;
  if (W.ch >= 3 || G.ml >= 12) { for (let k = 0; k < 2; k++) { const e = spawnEnemy('wisp', bx + (k ? 5 : -5), bz - 2, { noElite: 1 }); e.inArena = true; } }
  setTimeout(() => { if (G.phase === 'boss') { A.play('roar'); cam.shake = 0.6; vib(60); } }, 700);
  banner(b.name, 'Lướt né khi thấy vòng đỏ, đánh mạnh lúc trùm choáng', 2800);
  show('boss', true); $('bossN').textContent = b.name;
}
function bossDown(e) {
  G.phase = 'won'; G.slow = 1.2; cam.shake = 0.8; vib([60, 40, 120]);
  for (const o of ENS) if (o !== e && o.st !== 'dead') killEnemy(o);
  for (const s of SHOTS) s.life = 0;
  A.play('roar'); show('boss', false); G.boss = null;
  setTimeout(() => {
    A.play('win');
    // trùm rơi hai món, có một món từ Sử thi trở lên, kèm bình máu và nguyên liệu tăng bậc
    dropItem(e.pos.x, e.pos.y + 1.5, e.pos.z, { minR: 3, luck: 1.6, fly: true });
    dropItem(e.pos.x, e.pos.y + 1.5, e.pos.z, { luck: 1.4, fly: true });
    for (let k = 0; k < 2; k++) dropPot(e.pos.x + rnd(-1.5, 1.5), e.pos.y + 1.2, e.pos.z + rnd(-1.5, 1.5));
    const tw = G.mode === 'tower';
    if (tw && G.floor % 10 === 0) dropItem(e.pos.x, e.pos.y + 1.5, e.pos.z, { r: 4, fly: true });
    dropMats(D.matDrop(tw ? 'thap' : G.st === D.STAGES ? 'chan' : 'phan', tw ? G.floor : G.ml), e.pos.x, e.pos.y + 1.2, e.pos.z);
    burst(e.pos.x, e.pos.y + 1, e.pos.z, 80, { sp: 7, life: 1, s: 0.5, c: _c.set(W.T.glow), dr: 2 });
    banner('Đã hạ ' + e.name, 'Nhặt chiến lợi phẩm', 2000);
  }, 1300);
  setTimeout(() => { if (G.on && G.phase === 'won') { collectAll(); if (G.mode === 'tower') towerWin(); else chapterWin(); } }, 5200);
}
// Tháp Yêu: dọn sạch tầng thì rơi đồ, tầng chẵn chục chắc chắn có đồ Huyền thoại
function towerLoot(x, y, z) {
  const f = G.floor;
  G.phase = 'won'; G.lockArena = null; A.play('chest'); A.play('win'); A.mode('explore');
  for (let k = 0; k < 8 + Math.min(20, f); k++) dropGem(x, y, z, 1.2);
  if (f % 10 === 0) dropItem(x, y, z, { r: 4, fly: true });
  dropMats(D.matDrop('thap', f), x, y, z); dropPot(x, y, z);
  dropItem(x, y, z, { luck: 1.3 + f * 0.03, minR: f >= 15 ? 2 : 1, fly: true });
  if (f % 3 === 0) dropItem(x, y, z, { luck: 1.3 + f * 0.03, fly: true });
  burst(x, y - 1, z, 60, { sp: 7, up: 0.7, life: 1, s: 0.5, c: _c.set(W.T.glow), dr: 2 });
  banner('Tầng ' + f + ' đã sạch', 'Nhặt chiến lợi phẩm', 1800);
  setTimeout(() => { if (G.on && G.phase === 'won' && G.mode === 'tower' && G.floor === f) { collectAll(); towerWin(); } }, 3200);
}
function towerWin() {
  const f = G.floor, first = f > S.tower;
  S.tower = Math.max(S.tower, f);
  const bonus = first ? 20 + f * 4 : 8 + f; S.gems += bonus;
  save(); G.on = false; A.mode('menu'); hideQE(); $('lbls').innerHTML = '';
  show('hud', false); show('ctl', false);
  $('rT').textContent = 'Tháp Yêu · Tầng ' + f + ' đã sạch';
  $('rS').textContent = (first ? 'Kỷ lục mới của bạn là tầng ' + f + '. ' : 'Kỷ lục của bạn là tầng ' + S.tower + '. ') + 'Tầng ' + (f + 1) + ' có quái cấp ' + (f + 3) + ((f + 1) % 10 === 0 ? ' và chắc chắn rơi đồ Huyền thoại.' : (f + 1) % 5 === 0 ? ' và một trùm canh tầng.' : '.');
  resultList(bonus);
  $('rB').innerHTML = '<button class="btn pri" id="rNext" data-no-scene>' + gi('tower', { size: 18 }) + 'Tầng ' + (f + 1) + '</button><button class="btn" id="rBag" data-no-scene>' + gi('bag', { size: 18 }) + 'Túi đồ</button><button class="btn" id="rMenu" data-no-scene>' + gi('menu', { size: 18 }) + 'Về menu</button>';
  show('sRes', true);
  $('rNext').onclick = () => { A.play('ui'); startTower(f + 1); };
  resultBtns();
}
function resultList(bonus) {
  const top = G.found.filter((x) => itemById(x.id)).sort((a, b) => b.r - a.r || power(b) - power(a)).slice(0, 3);
  $('rL').innerHTML = '<span>' + gi('skull', { size: 18 }) + G.kills + ' yêu quái</span><span>' + gi('gem', { size: 18, grad: 'vang' }) + '+' + (G.gems + bonus) + ' linh thạch</span><span>' + gi('bag', { size: 18 }) + G.found.length + ' món đồ</span>' +
    Object.keys(D.MAT).filter((k) => G.mats && G.mats[k]).map((k) => '<span>' + matIco(k, 18) + '+' + G.mats[k] + ' ' + D.MAT[k].name + '</span>').join('') + '<span>' + gi('star', { size: 18 }) + 'Cấp ' + S.lv + (S.pt ? ' · ' + S.pt + ' điểm chưa cộng' : '') + '</span><span>' + gi('clock', { size: 18 }) + fmtT(G.time) + '</span>' +
    (top.length ? '<div class="rf">' + top.map((it) => '<span class="r' + it.r + '">' + itemIco(it, 16) + esc(it.n) + '</span>').join('') + '</div>' : '');
}
function resultBtns() {
  $('rBag').onclick = () => { A.play('ui'); show('sRes', false); goMenu(); openBag(); };
  $('rMenu').onclick = () => { A.play('ui'); show('sRes', false); goMenu(); };
}
function chapterWin() {
  const ch = G.ch, st = G.st, firstSt = st > stageOf(ch), fin = st === D.STAGES;
  S.st[ch] = Math.max(stageOf(ch), st);
  if (fin) { S.done[ch] = 1; S.unl = Math.max(S.unl, Math.min(5, ch + 1)); }
  const bonus = firstSt ? 12 + G.ml * 3 + (fin ? 40 * ch : 0) : 6 + G.ml;
  S.gems += bonus;
  const bk = ch + '-' + st; if (!S.best[bk] || G.time < S.best[bk]) S.best[bk] = Math.round(G.time);
  save(); G.on = false; A.mode('menu'); hideQE(); $('lbls').innerHTML = '';
  show('hud', false); show('ctl', false);
  const allDone = fin && ch === 5;
  const nx = st < D.STAGES ? { ch, st: st + 1 } : ch < 5 ? { ch: ch + 1, st: Math.min(D.STAGES, stageOf(ch + 1) + 1) } : null;
  $('rT').textContent = allDone ? 'Năm vùng đã sạch yêu khí' : fin ? 'Chương ' + ch + ' hoàn thành' : 'Chương ' + ch + ' · Ải ' + st + ' hoàn thành';
  $('rS').textContent = allDone ? 'Chân thân Kim Giáp Yêu Vương đã ngã. Leo Tháp Yêu để săn đồ Huyền thoại mạnh hơn nữa.' :
    fin ? 'Chương ' + (ch + 1) + ' đã mở, quái ở đó từ cấp ' + D.ml(ch + 1, 1) + '.' :
    'Ải ' + (st + 1) + ' có quái cấp ' + D.ml(ch, st + 1) + (st + 1 === D.STAGES ? ' và chân thân của trùm.' : ', đồ rơi mạnh hơn.') + (st === 3 && ch === 1 && !S.tower ? ' Tháp Yêu đã mở ở menu.' : '');
  resultList(bonus);
  $('rB').innerHTML = (nx ? '<button class="btn pri" id="rNext" data-no-scene>' + gi('next', { size: 18 }) + (nx.ch !== ch ? 'Chương ' + nx.ch : 'Ải ' + nx.st) + '</button>' : '<button class="btn pri" id="rNext" data-no-scene>' + gi('tower', { size: 18 }) + 'Tháp Yêu</button>') + '<button class="btn" id="rBag" data-no-scene>' + gi('bag', { size: 18 }) + 'Túi đồ</button><button class="btn" id="rMenu" data-no-scene>' + gi('menu', { size: 18 }) + 'Về menu</button>';
  show('sRes', true);
  $('rNext').onclick = () => { A.play('ui'); if (nx) startChapter(nx.ch, nx.st); else startTower(S.tower + 1); };
  resultBtns();
}
function fmtT(t) { t = Math.round(t); return (t / 60 | 0) + ' phút ' + (t % 60) + ' giây'; }
function playerDie() {
  P.dead = true; P.st = 'dead'; P.t = 0; P.spin = 0; A.play('lose'); G.slow = 0.6; G.atkHeld = false;
  setTimeout(() => {
    if (!P.dead || !G.on) return;
    if (G.mode === 'tower') {
      $('rT').textContent = 'Dũng sĩ đã ngã ở tầng ' + G.floor;
      $('rS').textContent = 'Trong Tháp Yêu không có điểm hồi sinh. Đồ đã nhặt vẫn còn. Mặc đồ tốt hơn, cộng điểm tiềm năng rồi thử lại.';
      $('rL').innerHTML = '';
      $('rB').innerHTML = '<button class="btn pri" id="rRev" data-no-scene>' + gi('replay', { size: 18 }) + 'Thử lại tầng ' + G.floor + '</button><button class="btn" id="rBag2" data-no-scene>' + gi('bag', { size: 18 }) + 'Túi đồ</button><button class="btn" id="rMenu" data-no-scene>' + gi('menu', { size: 18 }) + 'Về menu</button>';
      show('sRes', true);
      $('rRev').onclick = () => { A.play('ui'); show('sRes', false); startTower(G.floor); };
      $('rBag2').onclick = () => { A.play('ui'); openBag(() => show('sRes', true)); show('sRes', false); };
      $('rMenu').onclick = () => { A.play('ui'); show('sRes', false); goMenu(); };
      return;
    }
    $('rT').textContent = 'Dũng sĩ đã ngã';
    $('rS').textContent = G.phase === 'boss' && G.boss ? 'Trùm vẫn còn ' + Math.round(G.boss.hp / G.boss.max * 100) + '% máu. Nhớ lướt né khi thấy vòng đỏ, và thử mặc đồ tốt hơn.' : 'Đứng dậy ở điểm hồi sinh gần nhất. Đồ và linh thạch đã nhặt vẫn còn.';
    $('rL').innerHTML = '';
    $('rB').innerHTML = '<button class="btn pri" id="rRev" data-no-scene>' + gi('heart', { size: 18 }) + 'Hồi sinh</button><button class="btn" id="rBag2" data-no-scene>' + gi('bag', { size: 18 }) + 'Túi đồ</button><button class="btn" id="rMenu" data-no-scene>' + gi('menu', { size: 18 }) + 'Về menu</button>';
    show('sRes', true);
    $('rRev').onclick = () => { A.play('ui'); show('sRes', false); revive(); };
    $('rBag2').onclick = () => { A.play('ui'); openBag(() => show('sRes', true)); show('sRes', false); };
    $('rMenu').onclick = () => { A.play('ui'); show('sRes', false); goMenu(); };
  }, 1700);
}
function revive() {
  const i = G.arenaI;
  if (G.phase === 'arena' || G.phase === 'boss') { for (const e of ENS) if (e.inArena) { W.group.remove(e.R.root); e.st = 'gone'; } for (let k = ENS.length - 1; k >= 0; k--) if (ENS[k].st === 'gone') ENS.splice(k, 1); W.gates[i].target = 0; G.phase = 'explore'; G.lockArena = null; G.boss = null; show('boss', false); A.mode('explore'); }
  for (const s of SHOTS) s.life = 0;
  for (const t of TELES) t.dead = true;
  P.hp = P.max; P.dead = false; P.st = 'idle'; P.iT = 2; placePlayer(clamp(G.cp.s, 1, W.len - 2));
  burst(P.pos.x, P.pos.y + 1, P.pos.z, 40, { sp: 4, life: 0.9, s: 0.4, c: _c.set('#ffe7a0'), dr: 2 });
  updHud(true);
}

/* ================= góc máy ================= */
const _ct = { v: null };
function updCam(dt) {
  if (!_ct.v) _ct.v = new THREE.Vector3();
  const tgt = _ct.v;
  let yaw = cam.yaw, pitch = cam.pitch, dist = cam.dist;
  if (G.on) {
    tgt.set(P.pos.x, P.pos.y + 1.25, P.pos.z);
    if (!drag.on && input.mag > 0.3 && P.st === 'run') { const d = angD(cam.yaw, P.yaw); if (Math.abs(d) < 2.0) cam.yaw += d * dt * 0.9 * input.mag; }
    if (G.phase === 'boss' && G.boss && G.boss.st !== 'dead' && !drag.on) { const by = Math.atan2(G.boss.pos.x - P.pos.x, G.boss.pos.z - P.pos.z); cam.yaw += angD(cam.yaw, by) * dt * 0.6; dist = cam.dist + 2.2; pitch += 0.06; }
    if (P.cls !== 'can') dist += 0.8;
    yaw = cam.yaw;
  } else {
    const t = performance.now() / 1000; yaw = P.yaw + Math.PI + 0.6 + Math.sin(t * 0.12) * 0.5; pitch = 0.16; dist = 4.6;
    const rx = -Math.cos(yaw), rz = Math.sin(yaw);
    tgt.set(P.pos.x - rx * 1.5, P.pos.y + 1.15, P.pos.z - rz * 1.5);
  }
  let cx = tgt.x - Math.sin(yaw) * Math.cos(pitch) * dist, cz = tgt.z - Math.cos(yaw) * Math.cos(pitch) * dist, cy = tgt.y + Math.sin(pitch) * dist;
  for (let k = 1; k <= 3; k++) { const f = k / 3, x = lerp(tgt.x, cx, f), z = lerp(tgt.z, cz, f), y = lerp(tgt.y, cy, f), g = hgt(x, z) + 0.5; if (y < g) cy += (g - y) / f * 0.6; }
  cy = Math.max(cy, hgt(cx, cz) + 0.6);
  if (cam.shake > 0) { const s = cam.shake * 0.35; cx += rnd(-s, s); cy += rnd(-s, s); cz += rnd(-s, s); cam.shake = Math.max(0, cam.shake - dt * 1.6); }
  const k = G.on ? 14 : 3;
  camera.position.x = damp(camera.position.x, cx, k, dt); camera.position.y = damp(camera.position.y, cy, k, dt); camera.position.z = damp(camera.position.z, cz, k, dt);
  camera.lookAt(tgt);
  if (W.sky) W.sky.position.copy(camera.position);
  if (W.sunDisk) { W.sunDisk.position.copy(camera.position).addScaledVector(W.sunDir, 300); W.sunDisk.lookAt(camera.position); }
  sun.position.set(P.pos.x + W.sunDir.x * 60, P.pos.y + W.sunDir.y * 60, P.pos.z + W.sunDir.z * 60); sun.target.position.copy(P.pos);
  if (rim) { rim.position.set(P.pos.x - W.sunDir.x * 50, P.pos.y + 18, P.pos.z - W.sunDir.z * 50); rim.target.position.copy(P.pos); }
}
function updAmbient(dt) {
  W.decoT = (W.decoT || 0) + dt * (S.q === 0 ? 10 : 22);
  const kind = W.C.deco;
  while (W.decoT > 1) {
    W.decoT -= 1;
    const x = camera.position.x + rnd(-18, 18), z = camera.position.z + rnd(-18, 18), y = hgt(x, z);
    if (kind === 'leaf') emit(SH.amb, x, y + rnd(4, 9), z, { vx: rnd(0.3, 1), vy: -0.7, vz: rnd(-0.3, 0.3), life: 6, s: 0.16, s1: 0.16, c: _c.set(rnd() < 0.5 ? '#c8e070' : '#f0c050'), dr: 0.1 });
    else if (kind === 'dust') emit(SH.amb, x, y + rnd(0.3, 4), z, { vx: rnd(0.5, 1.4), vy: rnd(-0.1, 0.2), life: 5, s: 0.22, s1: 0.22, c: _c.set('#f6d8a0').multiplyScalar(0.5), dr: 0.1 });
    else if (kind === 'firefly') emit(SH.amb, x, y + rnd(0.4, 2.5), z, { sp: 0.4, life: 4, s: 0.18, s1: 0.05, c: _c.set('#e8ff80'), dr: 0.3 });
    else if (kind === 'ember') emit(SH.amb, x, y + rnd(0, 2), z, { vy: rnd(0.8, 2), vx: rnd(-0.3, 0.3), life: 3.5, s: 0.14, s1: 0.03, c: _c.set('#ff8a3a'), dr: 0.2 });
    else emit(SH.amb, x, y + rnd(0.5, 5), z, { sp: 0.2, vy: 0.2, life: 3.5, s: 0.14, s1: 0.02, c: _c.set('#e0d8ff'), dr: 0.3 });
  }
}

/* ================= điều khiển ================= */
const keys = {};
const drag = { on: false, id: null, x: 0, y: 0, moved: 0, mouse: false };
const stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
function readInput() {
  let ix = 0, iy = 0;
  if (keys.KeyW || keys.ArrowUp) iy += 1; if (keys.KeyS || keys.ArrowDown) iy -= 1; if (keys.KeyD || keys.ArrowRight) ix += 1; if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  if (stick.id != null) { ix = stick.x; iy = -stick.y; }
  if (window.__dsdyInput) { ix = window.__dsdyInput.x; iy = window.__dsdyInput.y; }
  let m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; m = 1; }
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -Math.cos(cam.yaw), rz = Math.sin(cam.yaw);
  input.wx = fx * iy + rx * ix; input.wz = fz * iy + rz * ix; input.mag = m;
}
function hookInput() {
  addEventListener('keydown', (e) => {
    if (e.repeat) return; keys[e.code] = true;
    if (e.code === 'KeyI' || e.code === 'KeyB') { if (G.bag) closeBag(); else if (G.on && !G.paused || !G.on && !$('menu').hidden) openBag(); return; }
    if (e.code === 'Escape' && G.bag) { closeBag(); return; }
    if (!G.on) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(); return; }
    if (G.paused) return;
    if (e.code === 'KeyJ' || e.code === 'Enter') { G.atkHeld = true; startAttack(); }
    else if (e.code === 'KeyK' || e.code === 'Space' || e.code === 'ShiftLeft') { startRoll(); e.preventDefault(); }
    else if (e.code === 'KeyL' || e.code === 'KeyE') useSkill();
    else if (e.code === 'KeyF') quickEquip();
    else if (e.code === 'KeyQ' || e.code === 'KeyH') drinkPot();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'KeyJ' || e.code === 'Enter') G.atkHeld = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; G.atkHeld = false; });
  const cv = $('cv');
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => { if (drag.id != null) return; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.mouse = e.pointerType === 'mouse'; drag.btn = e.button; drag.on = false; drag.t0 = performance.now(); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (drag.mouse && e.button === 0 && G.on && !G.paused) { drag.hold = setTimeout(() => { if (!drag.on && drag.id === e.pointerId) G.atkHeld = true; }, 220); } });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 7) { drag.on = true; if (!G.atkHeld) clearTimeout(drag.hold); }
    if (drag.on && G.on) { cam.yaw -= dx * 0.0065; cam.pitch = clamp(cam.pitch + dy * 0.004, 0.12, 0.95); }
  });
  const up = (e) => { if (e.pointerId !== drag.id) return; clearTimeout(drag.hold); if (drag.mouse && !drag.on && drag.btn === 0 && G.on && !G.paused && !G.atkHeld) startAttack(); if (drag.mouse) G.atkHeld = false; drag.id = null; drag.on = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const z = $('stickZone'), st = $('stick'), knob = st.querySelector('i');
  z.addEventListener('pointerdown', (e) => { if (stick.id != null) return; stick.id = e.pointerId; stick.x0 = e.clientX; stick.y0 = e.clientY; stick.x = stick.y = 0; const r = z.getBoundingClientRect(); st.style.left = (e.clientX - r.left) + 'px'; st.style.top = (e.clientY - r.top) + 'px'; st.hidden = false; st.classList.add('on'); knob.style.transform = ''; try { z.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); });
  z.addEventListener('pointermove', (e) => { if (e.pointerId !== stick.id) return; let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const d = Math.hypot(dx, dy), R = 52; if (d > R) { dx = dx / d * R; dy = dy / d * R; } stick.x = dx / R; stick.y = dy / R; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; });
  const sup = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; st.classList.remove('on'); knob.style.transform = ''; setTimeout(() => { if (stick.id == null) st.hidden = true; }, 200); };
  z.addEventListener('pointerup', sup); z.addEventListener('pointercancel', sup);
  // nút đánh: giữ để đánh liên tục
  const bA = $('bAtk');
  bA.addEventListener('pointerdown', (e) => { e.preventDefault(); A.init(); if (!G.on || G.paused) return; bA.classList.add('down'); G.atkHeld = true; startAttack(); });
  const aoff = () => { bA.classList.remove('down'); G.atkHeld = false; }; bA.addEventListener('pointerup', aoff); bA.addEventListener('pointercancel', aoff); bA.addEventListener('pointerleave', aoff);
  const tap = (id, fn) => { const b = $(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); A.init(); if (!G.on || G.paused) return; b.classList.add('down'); fn(); });
    const off = () => b.classList.remove('down'); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off); };
  tap('bDodge', startRoll); tap('bSkill', useSkill); tap('bPot', drinkPot);
  $('bPot').querySelector('.pi').innerHTML = potIco(36); $('potH').querySelector('.pi').innerHTML = potIco(24);
  $('potH').hidden = TOUCH && !QS.has('keys');
  $('potH').addEventListener('click', (e) => { drinkPot(); e.currentTarget.blur(); });
  $('qe').addEventListener('click', () => quickEquip());
  $('bBag').addEventListener('click', () => { if (G.on && !G.paused) openBag(); });
  document.addEventListener('pointerdown', () => A.init(), { once: false, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.on && !G.paused && !G.bag) togglePause(); });
  addEventListener('pagehide', save);
  addEventListener('rotatelock', (e) => { if (e.detail && e.detail.locked && G.on && !G.paused && !G.bag) togglePause(); });
}
function togglePause() { if (!G.on || P.dead && !G.paused || G.bag) return; G.paused = !G.paused; G.atkHeld = false; show('sPause', G.paused); if (G.paused) show('sSet', false); A.play('ui'); }

/* ================= HUD ================= */
const H = {};
function updHud(force) {
  const hp = Math.max(0, Math.round(P.hp)), sp = Math.floor(P.sp);
  if (force || H.hp !== hp || H.max !== P.max) { H.hp = hp; H.max = P.max; const w = (hp / P.max * 100).toFixed(1) + '%'; const b = $('hpB'); b.querySelector('.v').style.width = w; b.querySelector('.lag').style.width = w; b.querySelector('b').textContent = hp + ' / ' + P.max; }
  if (force || H.sp !== sp) { H.sp = sp; $('spB').querySelector('.v').style.width = sp + '%'; $('bSkill').style.setProperty('--p', sp); $('bSkill').classList.toggle('ready', sp >= 100); }
  const vk = eqItem('vk'), key = (vk ? vk.id + ':' + vk.p : '') + P.wk;
  if (force || H.wk !== key) { H.wk = key; const it = vk || { s: 'vk', b: 'kiem', r: 0, n: 'Kiếm' }; $('clsB').innerHTML = itemIco(it, 16) + '<b style="color:' + D.RAR[it.r].col + '">' + esc(D.WEAP[it.b].name) + '</b> · ' + D.CLS[P.cls].skill; $('bSkill').dataset.c = P.cls; }
  if (force || H.lv !== S.lv || H.xp !== S.xp) { H.lv = S.lv; H.xp = S.xp; $('lvN').textContent = S.lv; $('xpB').querySelector('.v').style.width = (S.lv >= D.LV_MAX ? 100 : S.xp / D.xpNeed(S.lv) * 100).toFixed(1) + '%'; $('lvB').classList.toggle('pt', S.pt > 0); }
  if (force || H.gems !== S.gems) { H.gems = S.gems; $('gemN').textContent = S.gems; }
  const pc = P.potCd > 0 ? Math.ceil(P.potCd / D.POT.cd * 20) : 0;
  if (force || H.pot !== S.pot || H.pc !== pc) {
    H.pot = S.pot; H.pc = pc; const f = (pc / 20 * 100).toFixed(0);
    for (const id of ['bPot', 'potH']) { const b = $(id); b.querySelector('b').textContent = S.pot; b.style.setProperty('--cd', f); b.classList.toggle('empty', S.pot <= 0); b.classList.toggle('cd', pc > 0); }
  }
  const nb = bagItems().length, nw = S.inv.some((x) => x.nw);
  if (force || H.bag !== nb || H.nw !== nw) { H.bag = nb; H.nw = nw; $('bagN').textContent = nb; $('bBag').classList.toggle('nw', nw); }
  if (G.boss && G.phase === 'boss') { const f = Math.max(0, G.boss.hp / G.boss.max * 100); if (H.boss !== (f | 0)) { H.boss = f | 0; const b = $('bossB'); b.querySelector('.v').style.width = f + '%'; b.querySelector('.lag').style.width = f + '%'; } }
}

/* ================= túi đồ ================= */
const BG = { sel: null, flt: 'all', conf: null, then: null, fx: null };
function openBag(then) {
  G.bag = true; G.atkHeld = false; BG.then = then || null; BG.conf = null;
  if (BG.sel != null && BG.sel !== 'pot' && !itemById(BG.sel)) BG.sel = null;
  if (BG.sel == null) { const nw = S.inv.find((x) => x.nw && !isEq(x)); BG.sel = nw ? nw.id : S.eq.vk; }
  drawBag(); show('sBag', true); hideQE(); A.play('ui');
}
function closeBag() {
  G.bag = false; show('sBag', false);
  S.inv.forEach((x) => { x.nw = 0; }); save(); updHud(true); A.play('ui');
  if (!G.on && !$('menu').hidden) $('mGem').textContent = S.gems;
  const t = BG.then; BG.then = null; if (t) t();
}
function curMl() { if (G.on && G.ml) return G.ml; const n = nextStage(); return D.ml(n.ch, n.st); }
function statRows() {
  const a = P.aff || {}, f = (v, d) => (+v).toFixed(d || 0), pc = (v) => f(v * 100) + '%';
  const rows = [['heart', 'Máu', P.max], ['armor', 'Giáp', P.def + ' (giảm ' + Math.round(P.def / (D.armorK(curMl()) + P.def) * 100) + '%)'], [WEAP_ICO[P.wk], 'Sát thương', Math.round(pdmg(1))],
    ['gem', 'Chí mạng', f(P.crit * 100) + '% · x' + f(P.critD, 2)], ['clock', 'Tốc độ đánh', '+' + f((P.as - 1) * 100) + '%'], ['boots', 'Tốc độ chạy', '+' + f((P.mv - 1) * 100) + '%']];
  if (P.regen) rows.push(['heal', 'Hồi máu', f(P.regen, 1) + '/giây']);
  if (P.dodge) rows.push(['speed', 'Né đòn', pc(P.dodge)]);
  if (P.red) rows.push(['shield', 'Giảm sát thương nhận', pc(P.red)]);
  if (P.thorn) rows.push(['bolt', 'Phản sát thương', pc(P.thorn)]);
  if (P.eliteK) rows.push(['skull', 'Đánh tinh anh, trùm', '+' + pc(P.eliteK)]);
  if (P.skD) rows.push(['magic', 'Sát thương tuyệt kỹ', '+' + pc(P.skD)]);
  if (a.skill) rows.push(['next', 'Nạp tuyệt kỹ', '+' + f(a.skill) + '%']);
  if (P.cdr) rows.push(['speed', 'Hồi lướt né', '-' + pc(P.cdr)]);
  if (P.potK) rows.push(['potion', 'Bình máu hồi thêm', '+' + pc(P.potK)]);
  if (P.goldK) rows.push(['coins', 'Linh thạch rơi thêm', '+' + pc(P.goldK)]);
  if (P.xpK) rows.push(['star', 'Kinh nghiệm', '+' + pc(P.xpK)]);
  return rows;
}
function tnBox() {
  const need = S.lv >= D.LV_MAX ? 0 : D.xpNeed(S.lv), used = Object.values(S.tn).reduce((a, b) => a + b, 0);
  return '<div class="tn"><div class="tnh">' + ico('star', 14) + '<span>Cấp ' + S.lv + '</span><small>' + (need ? S.xp + ' / ' + need + ' kinh nghiệm' : 'Cấp tối đa') + '</small></div>' +
    '<div class="tnh2">Tiềm năng' + (S.pt ? '<b>còn ' + S.pt + ' điểm</b>' : '<small>lên cấp để có thêm điểm</small>') + '</div>' +
    Object.keys(D.TN).map((k) => '<div class="tnr"><span>' + D.TN[k].name + '<small>' + D.TN[k].tip + '</small></span><b>' + S.tn[k] + '</b>' +
      (S.pt ? '<button data-tn="' + k + '" aria-label="Cộng ' + D.TN[k].name + '" data-no-scene>' + gi('plus', { size: 14 }) + '</button>' : '') + '</div>').join('') +
    (used ? '<button id="tnReset" class="tnreset' + (BG.conf === 'tn' ? ' warn' : '') + '" data-no-scene>' + (BG.conf === 'tn' ? 'Bấm lần nữa để tẩy ' + used + ' điểm' : 'Tẩy điểm, cộng lại từ đầu') + '</button>' : '') + '</div>';
}
// ô đang mặc xếp 3 x 3: nhẫn, mũ, dây chuyền / vũ khí, giáp, găng / giày, giáp chân, bình máu
const SLOT_ORDER = ['nhan', 'mu', 'dc', 'vk', 'giap', 'gang', 'giay', 'quan'];
const FLT = [['all', 'Tất cả'], ['vk', 'Vũ khí'], ['giap', 'Giáp'], ['ts', 'Trang sức']];
function inFlt(it, f) { return f === 'all' || (f === 'vk' ? it.s === 'vk' : f === 'ts' ? it.s === 'nhan' || it.s === 'dc' : it.s !== 'vk' && it.s !== 'nhan' && it.s !== 'dc'); }
function sellList() { return bagItems().filter((x) => S.sellR.indexOf(x.r) >= 0 && !x.k); }
function drawBag() {
  heroStats();
  $('bgGem').textContent = S.gems;
  $('bgMat').innerHTML = Object.keys(D.MAT).map((k) => '<span title="' + D.MAT[k].name + '">' + matIco(k, 20) + '<b>' + S.mat[k] + '</b></span>').join('');
  const list = bagItems();
  $('bgCnt').textContent = list.length + '/' + BAG_MAX;
  $('bgSlots').innerHTML = SLOT_ORDER.map((sid) => {
    const it = eqItem(sid), nm = D.SLOTS.find((x) => x.id === sid).name;
    return '<button class="sl' + (it ? ' r' + it.r : '') + (it && BG.sel === it.id ? ' on' : '') + '" data-id="' + (it ? it.id : '') + '" data-s="' + sid + '" aria-label="' + nm + (it ? ': ' + esc(it.n) : ', trống') + '" data-no-scene>' +
      (it ? itemIco(it, 44) + (it.p ? '<em>+' + it.p + '</em>' : '') : ico(SLOT_ICO[sid], 24)) + '<small>' + nm + '</small></button>';
  }).join('') + '<button class="sl pot' + (BG.sel === 'pot' ? ' on' : '') + '" data-pot="1" aria-label="Bình máu: ' + S.pot + ' bình" data-no-scene>' + potIco(40) + '<em>' + S.pot + '/' + D.POT.max + '</em><small>Bình máu</small></button>';
  const legs = Object.keys(P.leg || {});
  $('bgStats').innerHTML = tnBox() + statRows().map((r) => '<div>' + ico(r[0], 14) + '<span>' + r[1] + '</span><b>' + r[2] + '</b></div>').join('') +
    '<div>' + ico(WEAP_ICO[P.wk], 14) + '<span>Tuyệt kỹ</span><b>' + D.CLS[P.cls].skill + '</b></div>' +
    legs.map((k) => '<div class="lg"><span>' + D.LEG[k].name + '</span><small>' + D.LEG[k].tip + '</small></div>').join('');
  // bộ lọc và lưới đồ
  $('bgFlt').innerHTML = FLT.map((f) => '<button data-f="' + f[0] + '" class="' + (BG.flt === f[0] ? 'on' : '') + '" data-no-scene>' + f[1] + '</button>').join('');
  const shown = list.filter((it) => inFlt(it, BG.flt)).sort((a, b) => b.r - a.r || power(b) - power(a));
  $('bgGrid').innerHTML = shown.length ? shown.map((it) => '<button class="it r' + it.r + (BG.sel === it.id ? ' on' : '') + '" data-id="' + it.id + '" aria-label="' + esc(it.n) + ', ' + D.RAR[it.r].name + '" data-no-scene>' + itemIco(it, 40) +
    (it.p ? '<em>+' + it.p + '</em>' : '') + (it.k ? '<b class="lk">' + gi('lock', { size: 12 }) + '</b>' : it.nw ? '<u></u>' : '') + (better(it) ? '<i>▲</i>' : '') + '<small>' + it.lv + '</small></button>').join('') : '<p class="empty">' + (list.length ? 'Không có món nào trong mục này.' : 'Chưa có đồ nào. Diệt yêu quái, mở rương để nhặt.') + '</p>';
  // bán nhanh: chọn phẩm muốn bán, đồ đã khoá được giữ lại
  const cand = sellList(), tot = cand.reduce((a, it) => a + D.salvage(it), 0);
  $('bgBulk').innerHTML = '<div class="chips"><span>Bán nhanh:</span>' + [0, 1, 2, 3].map((r) => '<button data-r="' + r + '" class="chip r' + r + (S.sellR.indexOf(r) >= 0 ? ' on' : '') + '" aria-pressed="' + (S.sellR.indexOf(r) >= 0) + '" data-no-scene>' + D.RAR[r].name + '</button>').join('') + '</div>' +
    '<button id="bgSalv" class="' + (BG.conf === 'bulk' ? 'warn' : '') + '" ' + (cand.length ? '' : 'disabled') + ' data-no-scene>' + gi('coins', { size: 14 }) +
    (!cand.length ? 'Không có món nào để bán' : BG.conf === 'bulk' ? 'Bấm lần nữa để bán ' + cand.length + ' món' : 'Bán ' + cand.length + ' món · +' + tot + ' linh thạch') + '</button>';
  drawDetail();
  // sự kiện
  $('bgSlots').querySelectorAll('.sl').forEach((b) => b.onclick = () => {
    A.play('ui');
    if (b.dataset.pot) { BG.sel = 'pot'; BG.conf = null; drawBag(); return; }
    if (b.dataset.id) { BG.sel = +b.dataset.id; BG.conf = null; drawBag(); }
    else { const sid = b.dataset.s; BG.flt = sid === 'vk' ? 'vk' : sid === 'nhan' || sid === 'dc' ? 'ts' : 'giap'; drawBag(); }
  });
  $('bgFlt').querySelectorAll('button').forEach((b) => b.onclick = () => { A.play('ui'); BG.flt = b.dataset.f; drawBag(); });
  $('bgGrid').querySelectorAll('.it').forEach((b) => b.onclick = () => { A.play('ui'); const it = itemById(+b.dataset.id); if (it) it.nw = 0; BG.sel = +b.dataset.id; BG.conf = null; drawBag(); });
  $('bgBulk').querySelectorAll('.chip').forEach((b) => b.onclick = () => {
    const r = +b.dataset.r, i = S.sellR.indexOf(r); if (i >= 0) S.sellR.splice(i, 1); else S.sellR.push(r);
    BG.conf = null; A.play('ui'); save(); drawBag();
  });
  $('bgStats').querySelectorAll('[data-tn]').forEach((b) => b.onclick = () => {
    const k = b.dataset.tn, n = Math.min(S.pt, b.dataset.n === 'all' ? S.pt : 1); if (!n) return;
    S.tn[k] += n; S.pt -= n; A.play('equip'); save(); drawBag(); updHud(true);
  });
  const tr = $('tnReset'); if (tr) tr.onclick = () => {
    if (BG.conf !== 'tn') { BG.conf = 'tn'; A.play('ui'); drawBag(); return; }
    for (const k in S.tn) { S.pt += S.tn[k]; S.tn[k] = 0; } BG.conf = null; A.play('salv'); save(); drawBag(); updHud(true);
  };
  const bs = $('bgSalv'); if (bs) bs.onclick = () => {
    const c = sellList(); if (!c.length) return;
    if (BG.conf !== 'bulk') { BG.conf = 'bulk'; A.play('ui'); drawBag(); return; }
    let g = 0; for (const it of c) { g += D.salvage(it); removeItem(it); }
    S.gems += g; A.play('salv'); save(); BG.conf = null; if (BG.sel != null && BG.sel !== 'pot' && !itemById(BG.sel)) BG.sel = S.eq.vk; toast('Đã bán ' + c.length + ' món, được ' + g + ' linh thạch'); drawBag(); updHud(true);
  };
}
function costHtml(c) {
  const row = (have, need, icoH, nm) => '<span class="' + (have >= need ? 'ok' : 'no') + '">' + icoH + '<b>' + have + '/' + need + '</b><small>' + nm + '</small></span>';
  return '<div class="cost">' + Object.keys(D.MAT).filter((k) => c[k]).map((k) => row(S.mat[k], c[k], matIco(k, 22), D.MAT[k].name)).join('') + row(S.gems, c.gem, gi('gem', { size: 18, grad: 'vang' }), 'Linh thạch') + '</div>';
}
let detSel;
function drawDetail() {
  const box = $('bgDet');
  if (detSel !== BG.sel) { detSel = BG.sel; box.scrollTop = 0; }
  if (BG.sel === 'pot') {
    const c = D.potCost(S.lv), full = S.pot >= D.POT.max;
    box.innerHTML = '<div class="dh r1">' + potIco(56) + '<div><b>Bình máu</b><small>Đang mang ' + S.pot + '/' + D.POT.max + ' bình</small></div></div>' +
      '<p class="tp">Hồi ' + Math.round(D.POT.heal * 100 * (1 + (P.potK || 0)) * (P.leg.sinh ? 1.5 : 1)) + '% máu tối đa, chờ ' + D.POT.cd + ' giây giữa hai lần uống. ' + (TOUCH ? 'Bấm nút bình máu cạnh nút đánh.' : 'Phím Q hoặc bấm ô bình máu góc trên.') + '</p>' +
      '<p class="tp">Đánh quái không hồi máu. Bình máu rơi từ quái, rương, trùm, và mỗi ải được tặng đủ 2 bình.</p>' +
      '<div class="acts"><button class="pri" id="bgBuy" ' + (full || S.gems < c ? 'disabled' : '') + ' data-no-scene>' + (full ? 'Đã mang đủ bình máu' : 'Mua 1 bình · ' + gi('gem', { size: 13 }) + c) + '</button></div>';
    const bb = $('bgBuy'); if (bb) bb.onclick = () => { if (S.pot >= D.POT.max || S.gems < c) return; S.gems -= c; S.pot++; A.play('pot'); save(); updHud(true); drawBag(); };
    return;
  }
  const it = BG.sel != null ? itemById(BG.sel) : null;
  if (!it) { box.innerHTML = '<p class="empty">Chọn một món để xem.</p>'; return; }
  const R = D.RAR[it.r], eq = isEq(it), cur = eqItem(it.s), slot = D.SLOTS.find((s) => s.id === it.s).name;
  let h = '<div class="dh r' + it.r + (BG.fx === it.id ? ' up' : '') + '">' + itemIco(it, 56) + '<div><b>' + esc(it.n) + (it.p ? ' +' + it.p : '') + '</b><small>' + slot + ' · ' + R.name + ' · Cấp đồ ' + it.lv + '</small></div>' +
    '<button class="lkb' + (it.k ? ' on' : '') + '" id="bgLk" aria-label="' + (it.k ? 'Mở khoá' : 'Khoá') + ' món này" title="' + (it.k ? 'Đã khoá: không bán nhầm' : 'Khoá để không bán nhầm') + '" data-no-scene>' + gi(it.k ? 'lock' : 'unlock', { size: 16 }) + '</button></div>';
  BG.fx = null;
  if (it.s === 'vk') { const Wd = D.WEAP[it.b]; h += '<div class="cl">' + D.CLS[Wd.cls].name + ' · ' + Wd.name + ' · Tuyệt kỹ ' + D.CLS[Wd.cls].skill + '</div><p class="tp">' + Wd.tip + '</p>'; }
  h += '<div class="mv">' + mainText(it) + '</div><ul class="af">' + Object.keys(it.a).map((k) => '<li>' + affText(k, it.a[k]) + '</li>').join('') + '</ul>';
  for (const l of [it.l, it.l2]) if (l) h += '<div class="lg"><b>' + D.LEG[l].name + '</b><span>' + D.LEG[l].tip + '</span></div>';
  if (!eq) { const d = power(it) - power(cur); h += '<div class="cmp ' + (d >= 0 ? 'cu' : 'cd') + '">' + (cur ? 'So với ' + esc(cur.n) + ': ' + (d >= 0 ? '+' : '') + d + ' sức mạnh' : 'Ô ' + slot + ' đang trống') + '</div>'; }
  else h += '<div class="cmp eq">Đang mặc · sức mạnh ' + power(it) + '</div>';
  const tc = D.tierCost(it);
  if (tc) h += '<div class="tier"><div class="th">Tăng bậc lên <b class="r' + (it.r + 1) + '">' + D.RAR[it.r + 1].name + '</b><small>chỉ số mạnh hơn' + (D.RAR[it.r + 1].aff > D.RAR[it.r].aff ? ', thêm ' + (D.RAR[it.r + 1].aff - D.RAR[it.r].aff) + ' dòng phụ' : '') + (it.r + 1 === 7 ? ', thêm một sức mạnh huyền thoại' : '') + '</small></div>' + costHtml(tc) + '</div>';
  else if (it.r < 4) h += '<p class="tp tierhint">Đồ Huyền thoại có thể tăng bậc lên Thần thoại, Tiên phẩm, Chí tôn bằng nguyên liệu quái rơi.</p>';
  const maxed = it.p >= D.UP_MAX, cost = D.upCost(it), sv = D.salvage(it);
  h += '<div class="acts">' +
    (eq ? (it.s !== 'vk' ? '<button id="bgOff" data-no-scene>Tháo ra</button>' : '') : '<button class="pri" id="bgOn" data-no-scene>Mặc vào</button>') +
    (tc ? '<button id="bgTier" class="tierb r' + (it.r + 1) + '" ' + (canTier(it) ? '' : 'disabled') + ' data-no-scene>' + gi('anvil', { size: 15 }) + 'Tăng bậc</button>' : '') +
    '<button id="bgUp" ' + (maxed || S.gems < cost ? 'disabled' : '') + ' data-no-scene>' + (maxed ? 'Đã cường hoá tối đa' : 'Cường hoá +' + (it.p + 1) + ' · ' + gi('gem', { size: 13 }) + cost) + '</button>' +
    (eq ? '' : it.k ? '<button disabled data-no-scene>' + gi('lock', { size: 13 }) + 'Đã khoá, mở khoá để bán</button>' : '<button id="bgSv" class="' + (BG.conf === it.id ? 'warn' : '') + '" data-no-scene>' + (BG.conf === it.id ? 'Bấm lần nữa để bán' : 'Bán · ' + gi('gem', { size: 13 }) + sv) + '</button>') + '</div>';
  box.innerHTML = h;
  const on = $('bgOn'), off = $('bgOff'), up = $('bgUp'), svb = $('bgSv'), lk = $('bgLk'), tb = $('bgTier');
  if (on) on.onclick = () => { equipItem(it); drawBag(); };
  if (off) off.onclick = () => { unequip(it.s); drawBag(); };
  if (up) up.onclick = () => { if (upgradeItem(it)) { toast(it.n + ' lên +' + it.p); drawBag(); } };
  if (lk) lk.onclick = () => { it.k = it.k ? 0 : 1; A.play('ui'); save(); BG.conf = null; drawBag(); };
  if (tb) tb.onclick = () => { if (tierItem(it)) { BG.fx = it.id; toast(it.n + ' đã lên phẩm ' + D.RAR[it.r].name, 2600); drawBag(); updHud(true); } };
  if (svb) svb.onclick = () => {
    if (it.r >= 2 && BG.conf !== it.id) { BG.conf = it.id; A.play('ui'); drawDetail(); return; }
    const v = salvageItem(it); if (!v) return; toast('Được ' + v + ' linh thạch'); BG.sel = null; BG.conf = null; drawBag();
  };
}

/* ================= menu ================= */
function nextStage() { for (let c = 1; c <= Math.min(5, S.unl); c++) if (stageOf(c) < D.STAGES) return { ch: c, st: stageOf(c) + 1 }; return { ch: 5, st: D.STAGES }; }
function goMenu(first) {
  save();
  G.on = false; G.paused = false; G.phase = 'menu'; G.atkHeld = false;
  ['hud', 'ctl', 'sPause', 'sRes', 'boss'].forEach((id) => show(id, false));
  if (!first) { clearActors(); }
  heroStats(); dressHero(); P.dead = false; P.st = 'idle'; P.hp = P.max; P.iT = 0; P.spin = 0;
  if (P.pos) placePlayer(3);
  const any = Object.keys(S.st).length > 0 || Object.keys(S.done).length > 0, n = nextStage();
  $('mPlayT').textContent = any ? 'Chơi tiếp' : 'Bắt đầu';
  $('mPlaySub').textContent = 'Chương ' + n.ch + ' · Ải ' + n.st;
  $('mTower').classList.toggle('lock', !towerOpen());
  $('mTowerSub').textContent = towerOpen() ? (S.tower ? 'Kỷ lục tầng ' + S.tower : 'Tầng 1') : 'Qua ải 3 để mở';
  $('mLv').textContent = 'Cấp ' + S.lv + (S.pt ? ' · ' + S.pt + ' điểm' : '');
  $('mGem').textContent = S.gems;
  show('menu', true); A.mode('menu');
}
function openChap() {
  const box = $('chaps'); box.className = 'route';
  $('chT').textContent = 'Chọn chương';
  box.innerHTML = D.CH.map((c) => {
    const lock = c.id > S.unl, st = stageOf(c.id), done = st >= D.STAGES, cur = !lock && !done;
    return '<button class="chap node' + (lock ? ' lock' : '') + (done ? ' done' : '') + (cur ? ' cur' : '') + '" data-ch="' + c.id + '" data-no-scene>' +
      '<span class="orb" style="--a:' + c.sky[0] + ';--b:' + c.sky[2] + '">' + (lock ? gi('lock', { size: 22 }) : c.id) + '</span>' +
      '<span class="nm">' + c.name + '</span><span class="lv' + (!lock && D.ml(c.id, 1) - S.lv > 3 ? ' hi' : '') + '">Quái cấp ' + D.ml(c.id, 1) + ' đến ' + D.ml(c.id, D.STAGES) + '</span>' +
      '<span class="pg">' + (lock ? 'Chưa mở' : done ? 'Đã hạ chân thân' : 'Ải ' + st + '/' + D.STAGES) + '</span></button>';
  }).join('');
  let k = 1; while (k <= 5 && stageOf(k) >= D.STAGES) k++;
  box.style.setProperty('--d', (k > 5 ? 1 : Math.min(1, (k - 1 + stageOf(k) / D.STAGES) / 4)).toFixed(3));
  box.querySelectorAll('.chap').forEach((b) => b.onclick = () => { const ch = +b.dataset.ch; A.play('ui'); if (ch > S.unl) { toast('Qua ải ' + D.STAGES + ' của chương ' + (ch - 1) + ' để mở chương này'); return; } openStages(ch); });
  show('sChap', true);
}
function openStages(ch) {
  const box = $('chaps'), C = D.CH[ch - 1], cur = stageOf(ch);
  box.className = 'route ai10';
  box.style.setProperty('--d', (Math.min(cur, D.STAGES - 1) / (D.STAGES - 1)).toFixed(3));
  $('chT').textContent = 'Chương ' + ch + ': ' + C.name;
  let h = '';
  for (let st = 1; st <= D.STAGES; st++) {
    const lock = !canStage(ch, st), done = st <= cur, bt = S.best[ch + '-' + st], fin = st === D.STAGES;
    h += '<button class="stg node' + (lock ? ' lock' : '') + (done ? ' done' : '') + (fin ? ' fin' : '') + (st === cur + 1 ? ' cur' : '') + '" data-st="' + st + '" aria-label="Ải ' + st + '" data-no-scene>' +
      '<span class="orb">' + (fin ? gi('crown', { size: 22 }) : st) + '</span>' +
      (fin ? '<span class="nm">Chân thân</span>' : '') + '<span class="lv' + (!lock && D.ml(ch, st) - S.lv > 3 ? ' hi' : '') + '"' + (!lock && D.ml(ch, st) - S.lv > 3 ? ' title="Cao hơn bạn ' + (D.ml(ch, st) - S.lv) + ' cấp"' : '') + '>Quái cấp ' + D.ml(ch, st) + '</span>' +
      '<span class="pg">' + (lock ? '' : done ? (bt ? fmtS(bt) : 'Đã qua') : 'Tiếp theo') + '</span></button>';
  }
  box.innerHTML = h + '<button class="stgback" id="stBack" data-no-scene>' + gi('map', { size: 16 }) + 'Về danh sách chương</button>';
  box.querySelectorAll('.stg').forEach((b) => b.onclick = () => { const st = +b.dataset.st; A.play('ui'); if (!canStage(ch, st)) { toast('Qua ải ' + (st - 1) + ' để mở ải này'); return; } show('sChap', false); play(ch, st); });
  $('stBack').onclick = () => { A.play('ui'); openChap(); };
}
function fmtS(t) { return (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'); }
function seg(id, opts, cur, fn) {
  const b = $(id); b.innerHTML = opts.map((o) => '<button data-v="' + o[0] + '" class="' + (String(o[0]) === String(cur) ? 'on' : '') + '" data-no-scene>' + o[1] + '</button>').join('');
  b.querySelectorAll('button').forEach((x) => x.onclick = () => { A.play('ui'); fn(x.dataset.v); b.querySelectorAll('button').forEach((y) => y.classList.toggle('on', y === x)); });
}
function openSet() {
  seg('segQ', [[0, 'Thấp'], [1, 'Vừa'], [2, 'Cao']], S.q, (v) => { S.q = +v; save(); applyQuality(); });
  seg('segSfx', [[1, 'Bật'], [0, 'Tắt']], S.sfx, (v) => { S.sfx = +v; A.set('sfx', S.sfx); save(); });
  seg('segMus', [[1, 'Bật'], [0, 'Tắt']], S.mus, (v) => { S.mus = +v; A.set('mus', S.mus); save(); });
  $('gpuInfo').textContent = 'Đang chạy ' + backend + (S.q >= 2 ? ', có hậu kỳ phát sáng' : '');
  show('sSet', true);
}
function openHelp(then) {
  $('wheel').innerHTML = '<b style="color:var(--gold)">Phẩm đồ:</b>' + D.RAR.map((r, i) => '<span style="color:' + r.col + '">' + r.name + '</span>' + (i === 4 ? '<em>tăng bậc</em>' : '')).join('');
  show('sHelp', true);
  $('hpOk').onclick = $('hpX').onclick = () => { A.play('ui'); show('sHelp', false); S.help = 1; save(); if (then) then(); };
}
function play(ch, st, floor) { const go = () => floor ? startTower(floor) : startChapter(ch, st); if (!S.help) { openHelp(go); return; } go(); }
function hookUI() {
  A.set('sfx', !!S.sfx); A.set('mus', !!S.mus);
  $('mPlay').onclick = () => { A.init(); A.play('ui'); const n = nextStage(); play(n.ch, n.st); };
  $('mTower').onclick = () => { A.init(); A.play('ui'); if (!towerOpen()) { toast('Qua ải 3 của chương 1 để mở Tháp Yêu'); return; } play(0, 0, S.tower + 1); };
  $('mChap').onclick = () => { A.init(); A.play('ui'); openChap(); };
  $('mBag').onclick = () => { A.init(); openBag(); };
  $('mSet').onclick = () => { A.init(); A.play('ui'); openSet(); };
  $('mHelp').onclick = () => { A.init(); A.play('ui'); openHelp(); };
  $('chX').onclick = () => { A.play('ui'); show('sChap', false); };
  $('bgX').onclick = () => closeBag();
  $('stX').onclick = () => { A.play('ui'); show('sSet', false); };
  $('bPause').onclick = () => togglePause();
  $('lvB').onclick = () => { if (G.on && !G.paused) openBag(); };
  $('pResume').onclick = () => togglePause();
  $('pBag').onclick = () => { show('sPause', false); openBag(() => show('sPause', true)); };
  $('pSet').onclick = () => { A.play('ui'); openSet(); };
  $('pRetry').onclick = () => { A.play('ui'); retry(); };
  $('pMenu').onclick = () => { A.play('ui'); goMenu(); };
  hookInput();
  mountIcons();
}

/* ================= vòng lặp ================= */
const perf = { t: 0, n: 0, acc: 0, reset() { this.t = 0; this.n = 0; this.acc = 0; } };
let lastT = 0, saveT = 0;
function frame(now) {
  now = now || performance.now();
  let dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016; lastT = now;
  const real = dt;
  if (G.hitstop > 0) { G.hitstop -= dt; dt *= 0.06; }
  if (G.slow > 0) { G.slow -= real; dt *= 0.35; }
  const live = G.on && !G.paused && !G.bag;
  if (live) {
    readInput();
    updPlayer(dt); updEnemies(dt); flushThorns(); updShots(dt); updPShots(dt); updTeles(dt); updBooms(dt); updFx(dt); updPickups(dt); updLoot(dt); updFlow(dt);
    G.time += dt;
    saveT += real; if (saveT > 6) { saveT = 0; save(); }
  } else if (!G.on && HERO) { P.st = 'idle'; P.speed = 0; animHero(real); updFx(real); }
  if (!G.paused && !(G.on && G.bag)) { updParticles(PT, dt); updParticles(SH.amb, dt); updAmbient(real); }
  updCam(real);
  updNums(real); if (G.on) { updBars(); updHud(); updLootLabels(); }
  if (pipeline) pipeline.render(); else renderer.render(scene, camera);
  if (live) { perf.t += real; perf.n++; if (perf.t > 4) { G.fps = Math.round(perf.n / perf.t); if (G.fps < 27 && autoDrop < 2 && !QS.has('noauto')) { autoDrop++; if (autoDrop === 2 && pipeline) pipeline = null; resize(); } perf.reset(); } }
}

/* ================= cho công cụ kiểm tra tự động ================= */
function giveItem(o) { const it = addItem(D.makeItem(Object.assign({ lv: D.itemLv(G.ml || 1) }, o)), true); save(); return it; }
window.__dsdy = {
  state: () => ({ phase: G.phase, on: G.on, ch: W.ch, st: G.st, ml: G.ml, mode: G.mode, floor: G.floor, lv: S.lv, xp: S.xp, pt: S.pt, tower: S.tower, stages: Object.assign({}, S.st), hp: Math.round(P.hp), max: P.max, sp: Math.round(P.sp), wk: P.wk, cls: P.cls, enemies: ENS.filter((e) => e.st !== 'dead').length, elites: ENS.filter((e) => e.elite && e.st !== 'dead').length, wave: G.wave, seg: P.seg, backend, fps: G.fps, gems: S.gems, kills: G.kills, dead: P.dead, q: S.q, bloom: !!pipeline,
    inv: S.inv.length, bag: bagItems().length, loot: LOOT.length, found: G.found.length, eq: Object.fromEntries(D.SLOTS.map((s) => { const it = eqItem(s.id); return [s.id, it ? it.b + ':' + it.r : null]; })), shots: PSH.length }),
  start: (ch, st) => startChapter(ch || 1, st || 1),
  tower: (f) => startTower(f || 1),
  setLv: (lv) => { S.lv = lv; S.xp = 0; S.pt = (lv - 1) * 3; save(); heroStats(); },
  tn: (k, n) => { n = Math.min(S.pt, n || 1); S.tn[k] += n; S.pt -= n; heroStats(); save(); },
  unlockStages: (ch, st) => { S.st[ch] = st; if (st >= D.STAGES) { S.done[ch] = 1; S.unl = Math.max(S.unl, Math.min(5, ch + 1)); } save(); },
  menu: () => goMenu(),
  move: (x, y) => { window.__dsdyInput = x == null ? null : { x, y }; },
  attack: () => startAttack(), hold: (v) => { G.atkHeld = !!v; }, roll: () => startRoll(), skill: () => { P.sp = 100; useSkill(); },
  give: (o) => giveItem(o).id,
  equip: (id) => { const it = itemById(id); if (it) equipItem(it); return !!it; },
  wear: (b, r) => { const it = giveItem({ s: 'vk', b, r: r == null ? 3 : r }); equipItem(it); return it.id; },
  dressAll: (r) => { D.SLOTS.forEach((s) => { if (s.id === 'vk') return; const it = giveItem({ s: s.id, r: r == null ? 3 : r }); S.eq[s.id] = it.id; }); heroStats(); dressHero(); save(); },
  drop: (o) => { o = o || {}; const a = P.yaw + (o.a || 0) + (LOOT.length % 3 - 1) * 0.5, d = o.d || 5; dropItem(P.pos.x + Math.sin(a) * d, P.pos.y + 1.2, P.pos.z + Math.cos(a) * d, o); return LOOT.length; },
  bag: (open) => { if (open) openBag(); else if (G.bag) closeBag(); },
  collect: () => collectAll(),
  warp: (k) => { const i = k === 'a1' ? 0 : k === 'a2' ? 1 : 2, a = W.arenas[i]; placePlayer(arenaEntry(a)); },
  goto: (s) => placePlayer(clamp(s, 1, W.len - 2)),
  enter: (k) => { const i = k === 'a1' ? 0 : k === 'a2' ? 1 : 2, a = W.arenas[i]; placePlayer(clamp(a.s - 6, 1, W.len - 2));
    const dx = a.x - P.pos.x, dz = a.z - P.pos.z, d = Math.hypot(dx, dz) || 1; P.pos.x = a.x - dx / d * (a.r * 0.45); P.pos.z = a.z - dz / d * (a.r * 0.45); P.pos.y = hgt(P.pos.x, P.pos.z);
    P.yaw = cam.yaw = Math.atan2(dx, dz); HERO.root.position.copy(P.pos); capeReset(); if (i === 2) startBoss(i); else startArena(i); },
  killAll: () => { for (const e of ENS.slice()) if (e.st !== 'dead' && e.st !== 'spawn') { e.hp = 1; hurtEnemy(e, 9999, { raw: true, kb: 0 }); } },
  god: (v) => { P.god = !!v; P.iT = 0; },
  unlockAll: () => { S.unl = 5; for (let c = 1; c <= 4; c++) { S.done[c] = 1; S.st[c] = D.STAGES; } save(); },
  look: (yaw) => { cam.yaw = yaw; },
  hunt: () => { const e = nearestEnemy(P.pos.x, P.pos.z, 99); if (!e) return -1; cam.yaw = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z); return Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) - e.rad; },
  steer: (ahead) => { const q = W.pts[Math.min(W.len, Math.round(P.seg) + (ahead || 6))]; cam.yaw = Math.atan2(q.x - P.pos.x, q.z - P.pos.z); },
  dbg: () => ({ px: +P.pos.x.toFixed(1), pz: +P.pos.z.toFixed(1), ai: G.arenaI, done: G.arenaDone }),
  cape: () => { const c = HERO.cape; if (!c || !c.pos) return null; const k = (c.n - 4) * 3, r = HERO.root.position; return { tipY: +(c.pos[k + 1] - r.y).toFixed(2), tipBack: +Math.hypot(c.pos[k] - r.x, c.pos[k + 2] - r.z).toFixed(2) }; },
  boss: () => G.boss ? { hp: Math.round(G.boss.hp), max: Math.round(G.boss.max), st: G.boss.st, pat: G.boss.patK } : null,
  pot: (n) => { if (n != null) { S.pot = n; updHud(true); } return S.pot; },
  drink: () => { drinkPot(); return { pot: S.pot, hp: Math.round(P.hp), cd: P.potCd }; },
  hurt: (v) => { P.hp = Math.max(1, P.hp - (v || P.max * 0.5)); updHud(true); return Math.round(P.hp); },
  mat: (o) => { if (o) { Object.assign(S.mat, o); save(); } return Object.assign({}, S.mat); },
  gems: (n) => { if (n != null) { S.gems = n; save(); } return S.gems; },
  item: (id) => { const it = itemById(id); return it ? JSON.parse(JSON.stringify(it)) : null; },
  tier: (id) => tierItem(itemById(id)),
  gap: () => ({ gap: G.gap, a: G.gapA, d: G.gapD, x: G.gapX }),
  stats: () => ({ max: P.max, def: P.def, atk: P.atkPct, crit: P.crit, regen: P.regen, dodge: P.dodge, red: P.red, thorn: P.thorn, cdr: P.cdr, leg: Object.keys(P.leg) }),
  pickups: () => ({ gems: W.gems.length, mats: W.gems.filter((o) => o.k).length, pots: W.pots.length }),
  potDrop: (d) => { dropPot(P.pos.x + Math.sin(P.yaw) * (d || 9), P.pos.y + 1.2, P.pos.z + Math.cos(P.yaw) * (d || 9)); },
  potAt: () => W.pots.map((o) => ({ x: +o.g.position.x.toFixed(2), z: +o.g.position.z.toFixed(2), vx: +o.vx.toFixed(3), vz: +o.vz.toFixed(3) })),
  icons: () => Object.keys(window.DSDY_ICO ? window.DSDY_ICO.cache : {}).length
};

/* ================= khởi đầu ================= */
function initHero() {
  ensureGear();
  makeTrail();
  HERO = makeHero(); scene.add(HERO.root);
  P.pos = new THREE.Vector3(); P.vel = new THREE.Vector3(); P.rollCd = 0; P.lastAtk = 0;
  heroStats(); dressHero(); P.hp = P.max;
}
boot();
