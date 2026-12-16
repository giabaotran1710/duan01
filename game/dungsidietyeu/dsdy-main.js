/* Dũng sĩ diệt yêu: phần chơi 3D.
   Đồ hoạ: three.js r187 bản WebGPU (game/dungsidietyeu/vendor), tự lùi về WebGL 2 khi máy chưa có WebGPU.
   Mô hình dựng bằng Blender (tool/blender/dsdy_models.py) nén trong dsdy-models.js, ráp khớp và diễn hoạt bằng code.
   Nước, dung nham là vật liệu nút TSL chạy trên cả hai nền; chế độ Cao thêm hậu kỳ phát sáng (bloom). */
'use strict';
const D = window.DSDY_D, A = window.DSDY_A, MODELS = window.DSDY_M;
const $ = (id) => document.getElementById(id);
const QS = new URLSearchParams(location.search);
const TOUCH = matchMedia('(hover:none)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer:fine)').matches;
let THREE, TSL;

/* ================= lưu ================= */
const SKEY = 'dsdy_save';
function defSave() { return { v: 1, unl: 1, done: {}, gems: 0, up: { hp: 0, atk: 0, sp: 0 }, diff: 'thuong', q: TOUCH ? 1 : 2, sfx: 1, mus: 1, help: 0, last: 1, best: {} }; }
let S = defSave();
try { const o = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (o && o.v === 1) S = Object.assign(defSave(), o, { up: Object.assign({ hp: 0, atk: 0, sp: 0 }, o.up || {}) }); } catch (e) {}
if (QS.has('q')) S.q = Math.max(0, Math.min(2, +QS.get('q') || 0));
function save() { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} }
function owned() { const o = ['kim']; D.CH.forEach((c) => { if (S.done[c.id] && o.indexOf(c.el) < 0) o.push(c.el); }); return D.EL_ORDER.filter((e) => o.indexOf(e) >= 0); }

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

/* ================= giao diện chung ================= */
function gi(name, o) { return window.GI ? window.GI.svg(name, o || {}) : ''; }
function mountIcons(el) { if (window.GI) window.GI.mount(el || document); }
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
let pxr = 1, autoDrop = 0;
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
const geoCache = new Map();
function b64(s) { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u.buffer; }
const KEYC = ['#ff00ff', '#800080', '#00ffff'];
function geo(name, el) {
  const key = name + '|' + (el || '');
  if (geoCache.has(key)) return geoCache.get(key);
  const d = MODELS[name]; if (!d) throw new Error('thiếu mô hình ' + name);
  const p16 = new Int16Array(b64(d.p)), n8 = new Int8Array(b64(d.n)), ci = new Uint8Array(b64(d.c)), idx = new Uint16Array(b64(d.i));
  const n = ci.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const E = el && D.EL[el];
  const pal = d.pal.map((h) => { h = h.toLowerCase(); if (E) { const k = KEYC.indexOf(h); if (k >= 0) h = [E.main, E.dark, E.acc][k]; } return new THREE.Color(h); });
  for (let i = 0; i < n * 3; i++) { pos[i] = p16[i] / d.q; nor[i] = n8[i] / 127; }
  for (let i = 0; i < n; i++) { const c = pal[ci[i]]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  geoCache.set(key, g); return g;
}
function part(name, mat, el, parent, x, y, z) {
  const m = new THREE.Mesh(geo(name, el), mat); m.castShadow = true; m.receiveShadow = false;
  const gr = new THREE.Group(); gr.position.set(x || 0, y || 0, z || 0); gr.add(m); if (parent) parent.add(gr); return gr;
}
function charMat(rough) { return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough == null ? 0.58 : rough, metalness: 0.05, emissive: 0x000000 }); }

/* ================= vật dùng chung: hạt sáng, vòng báo đòn, bóng ================= */
let PT, DOT, BLOB, SH = {};
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function initShared() {
  _m4 = new THREE.Matrix4(); _v3 = new THREE.Vector3(); _s3 = new THREE.Vector3(); _q = new THREE.Quaternion(); _c = new THREE.Color(); _e = new THREE.Euler();
  DOT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  BLOB = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(0.6, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  SH.blobGeo = new THREE.PlaneGeometry(1, 1); SH.blobGeo.rotateX(-Math.PI / 2);
  SH.blobMat = new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, depthWrite: false, fog: false });
  PT = makeParticles(700);
  scene.add(PT.mesh);
  SH.amb = makeParticles(220); scene.add(SH.amb.mesh);
  // vòng báo đòn
  SH.ringGeo = new THREE.RingGeometry(0.9, 1, 48); SH.ringGeo.rotateX(-Math.PI / 2);
  SH.discGeo = new THREE.CircleGeometry(1, 48); SH.discGeo.rotateX(-Math.PI / 2);
  SH.rectGeo = new THREE.PlaneGeometry(1, 1); SH.rectGeo.rotateX(-Math.PI / 2); SH.rectGeo.translate(0, 0, 0.5);
  SH.orbGeo = new THREE.IcosahedronGeometry(0.28, 1);
  // vệt chém: cung tròn sáng dần về mép ngoài và đầu vệt
  SH.arcH = arcGeo(-Math.PI / 2 - 1.35, 2.7, 0.7, 2.5, 'h');
  SH.arcV = arcGeo(-0.7, 2.9, 0.7, 2.3, 'v');
  SH.arcS = arcGeo(0, Math.PI * 2, 0.8, 2.9, 'h');
  SH.wallGeo = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true); SH.wallGeo.translate(0, 0.5, 0);
  const wc = SH.wallGeo.attributes.position, cols = new Float32Array(wc.count * 3);
  for (let i = 0; i < wc.count; i++) { const y = wc.getY(i); const v = y < 0.5 ? 1 : 0; cols[i * 3] = cols[i * 3 + 1] = cols[i * 3 + 2] = v; }
  SH.wallGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
}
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
  const P = [], free = []; for (let i = 0; i < n; i++) { P.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, s: 1, s1: 0, r: 1, g: 1, b: 1, gr: 0, dr: 0 }); free.push(i); }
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
function geoCacheHas(g) { for (const v of geoCache.values()) if (v === g) return true; return g === SH.blobGeo || g === SH.ringGeo || g === SH.discGeo || g === SH.rectGeo || g === SH.orbGeo || g === SH.wallGeo || g === SH.arcH || g === SH.arcV || g === SH.arcS; }

function buildWorld(ch) {
  disposeWorld();
  const C = D.CH[ch - 1];
  Object.keys(W).forEach((k) => delete W[k]);
  W.ch = ch; W.C = C; W.el = C.el; W.water = !!C.water; W.lava = !!C.lava;
  W.group = new THREE.Group(); scene.add(W.group);
  seed = 1000 + ch * 77;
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
    col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }); m.userData.own = true;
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
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }); m.userData.own = true;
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
  [0.22, 0.52, 0.82].forEach((f, k) => {
    const s = Math.round(f * W.len), p = W.pts[s], q = W.pts[s + 1], dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), side = k % 2 ? 1 : -1;
    const x = p.x + (-dz / l) * side * (PATH_W - 1.0), z = p.z + (dx / l) * side * (PATH_W - 1.0);
    const g = part('p_chest', W.propMat, null, W.group, x, groundY(x, z), z); g.rotation.y = Math.atan2(dx, dz) + side * Math.PI / 2;
    W.chests.push({ x, z, g, open: false, t: 0 });
  });
  W.gems = []; W.orbs = []; W.hearts = [];
}
function makeGate(a) {
  // tường linh khí bao đấu trường, bật khi đánh
  const m = addVMat(D.EL[W.el].glow); m.opacity = 0; m.userData.own = true;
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
function blob(parent, r) { const b = new THREE.Mesh(SH.blobGeo, SH.blobMat); b.scale.set(r, 1, r); b.position.y = 0.03; b.renderOrder = 1; parent.add(b); return b; }
function makeHero() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mat = charMat(0.5);
  const bladeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.6, emissive: new THREE.Color(D.EL.kim.glow), emissiveIntensity: 0.7 });
  const R = { root, body, mat, bladeMat };
  R.hip = part('h_hip', mat, null, body, 0, HIP, 0);
  R.torso = part('h_torso', mat, null, R.hip, 0, TOR - HIP, 0);
  R.head = part('h_head', mat, null, R.torso, 0, 0.52, 0);
  R.cape = part('h_cape', mat, null, R.torso, 0, 0.45, 0);
  R.uL = part('h_uarm_L', mat, null, R.torso, 0.24, 0.43, 0); R.uR = part('h_uarm_R', mat, null, R.torso, -0.24, 0.43, 0);
  R.fL = part('h_farm_L', mat, null, R.uL, 0, -0.27, 0); R.fR = part('h_farm_R', mat, null, R.uR, 0, -0.27, 0);
  R.tL = part('h_thigh_L', mat, null, R.hip, 0.095, -0.1, 0); R.tR = part('h_thigh_R', mat, null, R.hip, -0.095, -0.1, 0);
  R.sL = part('h_shin_L', mat, null, R.tL, 0, -0.42, 0); R.sR = part('h_shin_R', mat, null, R.tR, 0, -0.42, 0);
  R.sword = part('h_sword', mat, null, R.fR, 0, -0.265, 0);
  const bl = new THREE.Mesh(geo('h_blade'), bladeMat); bl.castShadow = true; R.sword.add(bl); R.blade = bl;
  R.shadow = blob(root, 1.1);
  return R;
}
function makeEnemy(type, el, boss) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mat = charMat(type === 'wisp' ? 0.3 : 0.62); mat.userData.own = true;
  if (type === 'wisp') { mat.transparent = true; mat.opacity = 0.9; mat.emissive.set(D.EL[el].dark); mat.emissiveIntensity = 0.5; }
  const eyeM = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: new THREE.Color(boss ? '#ffdd55' : '#fff2a0'), emissiveIntensity: 1.6, roughness: 0.4 }); eyeM.userData.own = true;
  const R = { root, body, mat, eyeM, type };
  if (type === 'imp') {
    R.b = part('imp_body', mat, el, body, 0, 0.28, 0); const e = new THREE.Mesh(geo('imp_eyes'), eyeM); R.b.add(e);
    R.aL = part('imp_arm_L', mat, el, R.b, 0.22, 0.3, 0); R.aR = part('imp_arm_R', mat, el, R.b, -0.22, 0.3, 0);
    R.lL = part('imp_leg_L', mat, el, body, 0.1, 0.28, 0); R.lR = part('imp_leg_R', mat, el, body, -0.1, 0.28, 0);
    R.shadow = blob(root, 0.9);
  } else if (type === 'wisp') {
    R.b = part('wisp_body', mat, el, body, 0, 1.2, 0); const e = new THREE.Mesh(geo('wisp_eyes'), eyeM); R.b.add(e);
    R.aL = part('wisp_hand', mat, el, R.b, 0.35, -0.15, 0.1); R.aR = part('wisp_hand', mat, el, R.b, -0.35, -0.15, 0.1);
    R.shadow = blob(root, 0.8);
  } else {
    R.b = part('brute_body', mat, el, body, 0, 0.56, 0); const e = new THREE.Mesh(geo('brute_eyes'), eyeM); R.b.add(e);
    R.aL = part('brute_arm_L', mat, el, R.b, 0.42, 0.62, 0); R.aR = part('brute_arm_R', mat, el, R.b, -0.42, 0.62, 0);
    R.lL = part('brute_leg_L', mat, el, body, 0.18, 0.56 + 0.05, 0); R.lR = part('brute_leg_R', mat, el, body, -0.18, 0.56 + 0.05, 0);
    R.club = part('club', mat, el, R.aR, -0.02, -0.74, 0.12);
    if (boss) R.crown = part('crown', mat, el, R.b, 0, 0.93, 0.22);
    R.shadow = blob(root, 1.6);
  }
  return R;
}

/* ================= người chơi ================= */
const P = { pos: null, vel: null, yaw: 0, hp: 100, max: 100, sp: 0, el: 'kim', st: 'idle', t: 0, combo: 0, queued: false, iT: 0, shield: 0, swords: 0, walk: 0, rollDir: 0, dead: false, hitList: null, swapT: 0, lastHit: 0, god: false };
let HERO;
function heroStats() { P.max = 100 + S.up.hp * 20; P.atk = 12 * (1 + S.up.atk * 0.12); P.spMul = 1 + S.up.sp * 0.15; }
function setElement(el, quiet) {
  if (P.el === el && quiet !== 'force') return;
  P.el = el; const E = D.EL[el];
  HERO.bladeMat.emissive.set(E.glow);
  document.documentElement.style.setProperty('--el', E.glow);
  if (!quiet) { burst(P.pos.x, P.pos.y + 1.1, P.pos.z, 26, { sp: 4, life: 0.6, s: 0.35, c: new THREE.Color(E.glow), dr: 3 }); A.play('khac'); }
  updEls(); updHud(true);
}
const input = { x: 0, y: 0, atk: false, dodge: false, skill: false, mag: 0 };
const cam = { yaw: 0, pitch: 0.38, dist: 8.2, shake: 0, yawV: 0 };

function startAttack() {
  if (P.dead) return;
  if (P.st === 'atk') { P.queued = true; return; }
  if (P.st === 'roll' || P.st === 'hurt' && P.t < 0.15) { P.queued = true; return; }
  P.combo = (performance.now() - P.lastAtk < 700 && P.combo < 2) ? P.combo + 1 : 0;
  P.st = 'atk'; P.t = 0; P.hitDone = 0; P.queued = false; P.lastAtk = performance.now();
  // ngắm tự động quái gần nhất
  const t = nearestEnemy(P.pos.x, P.pos.z, 6.5, input.mag > 0.2 ? Math.atan2(input.wx, input.wz) : null);
  if (t) P.yaw = Math.atan2(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
  else if (input.mag > 0.2) P.yaw = Math.atan2(input.wx, input.wz);
  A.play('swing', P.combo);
  slashFx(P.combo);
}
function startRoll() {
  if (P.dead || P.st === 'roll' || P.rollCd > 0) return;
  P.st = 'roll'; P.t = 0; P.iT = Math.max(P.iT, 0.4); P.rollCd = 0.55;
  P.rollDir = input.mag > 0.2 ? Math.atan2(input.wx, input.wz) : P.yaw; P.yaw = P.rollDir;
  A.play('dodge');
  burst(P.pos.x, P.pos.y + 0.2, P.pos.z, 10, { sp: 2.2, up: 0.3, life: 0.5, s: 0.5, c: _c.set(W.C.path[1]), dr: 3 });
}
const COMBO = [{ dur: 0.44, hit: 0.17, arc: 'v', range: 2.6, ang: 1.25, mul: 1, lunge: 3.2 }, { dur: 0.44, hit: 0.17, arc: 'h', range: 2.7, ang: 1.35, mul: 1.1, lunge: 3.2 }, { dur: 0.66, hit: 0.24, hit2: 0.42, arc: 's', range: 3.1, ang: 3.2, mul: 1.5, lunge: 2 }];
function updPlayer(dt) {
  const E = D.EL[P.el];
  P.iT -= dt; P.rollCd -= dt; P.swapT -= dt;
  if (P.shield > 0) P.shield -= dt;
  let spd = 0, mvx = 0, mvz = 0;
  if (P.dead) { P.t += dt; }
  else if (P.st === 'roll') {
    P.t += dt; const k = P.t / 0.42; spd = 11 * (1 - k * 0.7);
    mvx = Math.sin(P.rollDir) * spd; mvz = Math.cos(P.rollDir) * spd;
    if (P.t > 0.42) { P.st = 'idle'; if (P.queued) { P.queued = false; startAttack(); } }
  } else if (P.st === 'atk') {
    const c = COMBO[P.combo]; P.t += dt;
    if (P.t < c.hit + 0.05) { const l = c.lunge * (1 - P.t / (c.hit + 0.05)); mvx = Math.sin(P.yaw) * l; mvz = Math.cos(P.yaw) * l; }
    if (P.hitDone === 0 && P.t >= c.hit) { P.hitDone = 1; doSlash(c, P.combo === 2 ? 0.6 : 1); }
    if (c.hit2 && P.hitDone === 1 && P.t >= c.hit2) { P.hitDone = 2; doSlash(c, 0.6); }
    if (P.t >= c.dur) { P.st = 'idle'; if (P.queued) { P.queued = false; startAttack(); } }
    else if (P.queued && P.t > c.hit + 0.1 && P.combo < 2) { P.queued = false; P.st = 'idle'; startAttack(); }
  } else if (P.st === 'hurt') {
    P.t += dt; mvx = P.kbx * (1 - P.t / 0.3); mvz = P.kbz * (1 - P.t / 0.3);
    if (P.t > 0.3) { P.st = 'idle'; if (P.queued) { P.queued = false; startAttack(); } }
  } else {
    if (input.mag > 0.05) {
      spd = 6.4 * Math.min(1, input.mag * 1.15);
      const ty = Math.atan2(input.wx, input.wz); P.yaw += angD(P.yaw, ty) * Math.min(1, dt * 14);
      mvx = Math.sin(ty) * spd; mvz = Math.cos(ty) * spd; P.st = 'run';
    } else P.st = 'idle';
  }
  // di chuyển và giữ trong vùng đi được
  let nx = P.pos.x + mvx * dt, nz = P.pos.z + mvz * dt;
  const r = constrain(nx, nz, P.seg, G.lockArena); nx = r.x; nz = r.z; P.seg = r.s;
  P.pos.x = nx; P.pos.z = nz; P.pos.y = damp(P.pos.y, hgt(nx, nz), 20, dt);
  P.speed = Math.hypot(mvx, mvz);
  if (P.sp < 100 && !G.paused) {} // linh lực chỉ nạp khi đánh trúng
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
    // đẩy về mép gần nhất: đường hoặc đấu trường
    let bx = pd.x + (x - pd.x) / (pd.d || 1) * PATH_W, bz = pd.z + (z - pd.z) / (pd.d || 1) * PATH_W, bd = Math.hypot(x - bx, z - bz);
    for (const a of W.arenas) { const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz) || 1, m = a.r - 0.4, ax = a.x + dx / d * m, az = a.z + dz / d * m, e = Math.hypot(x - ax, z - az); if (e < bd) { bd = e; bx = ax; bz = az; } }
    x = bx; z = bz;
  }
  return { x, z, s: pd.s };
}
function animHero(dt) {
  const R = HERO, k = 16;
  R.root.position.copy(P.pos); R.root.rotation.y = P.yaw;
  const t = performance.now() / 1000;
  let tg = { tx: 0, ty: 0, hy: 0, uLx: 0.1, uLz: 0.12, uRx: -0.15, uRz: -0.12, fL: -0.25, fR: -0.35, tL: 0, tR: 0, sL: 0, sR: 0, sw: 2.3, cape: 0.15, pitch: 0, by: 0, spin: 0 };
  if (P.dead) { tg.pitch = -1.45; tg.by = -0.55; tg.uLx = -2.6; tg.uRx = -2.6; tg.sw = 2.3; }
  else if (P.st === 'run') {
    P.walk += dt * P.speed * 1.55; const s = Math.sin(P.walk), c = Math.cos(P.walk);
    tg.tL = -s * 0.75; tg.tR = s * 0.75; tg.sL = Math.max(0, -c) * 1.1 + 0.1; tg.sR = Math.max(0, c) * 1.1 + 0.1;
    tg.uLx = s * 0.6; tg.uRx = -0.4 - s * 0.25; tg.fL = -0.5; tg.fR = -0.6; tg.tx = 0.18; tg.by = Math.abs(c) * 0.07; tg.cape = 0.55 + Math.abs(s) * 0.2; tg.sw = 2.0;
  } else if (P.st === 'idle') {
    const b = Math.sin(t * 2.2); tg.by = b * 0.012; tg.uLx = 0.05 + b * 0.03; tg.tx = 0.03; tg.tL = -0.08; tg.tR = 0.12; tg.sL = 0.1; tg.sR = 0.12; tg.uRx = -0.35; tg.fR = -0.7; tg.sw = 2.0;
  } else if (P.st === 'roll') {
    const f = clamp(P.t / 0.42, 0, 1); tg.pitch = f * Math.PI * 2; tg.by = -0.35 * Math.sin(f * Math.PI); tg.tL = -1.3; tg.tR = -1.3; tg.sL = 1.6; tg.sR = 1.6; tg.uLx = -1.2; tg.uRx = -1.2; tg.fL = -1; tg.fR = -1; tg.tx = 0.6;
  } else if (P.st === 'hurt') { tg.tx = -0.35; tg.uLx = -0.6; tg.uRx = -0.6; tg.hy = 0.3; }
  else if (P.st === 'atk') {
    const c = COMBO[P.combo], f = P.t / c.dur, w = c.hit / c.dur;
    const sw = f < w ? sstep(0, w, f) : 1, back = f < w ? 0 : sstep(w, 1, f);
    tg.sw = Math.PI; tg.tL = -0.5; tg.tR = 0.4; tg.sL = 0.4; tg.sR = 0.2; tg.by = -0.06; tg.uLx = -0.4; tg.uLz = 0.6;
    if (P.combo === 0) { const a = f < w * 0.6 ? sstep(0, w * 0.6, f) : 1, s2 = sstep(w * 0.55, w + 0.05, f); tg.uRx = lerp(lerp(-0.3, -2.9, a), -0.55, s2); tg.uRz = lerp(-0.2, 0.35, s2); tg.ty = lerp(0.45, -0.45, s2); tg.tx = lerp(-0.1, 0.35, s2); tg.fR = lerp(-0.8, -0.1, s2); }
    else if (P.combo === 1) { const s2 = sstep(w * 0.3, w + 0.05, f); tg.uRx = -1.45; tg.uRz = lerp(-0.9, 0.2, s2); tg.ty = lerp(1.1, -1.15, s2); tg.fR = -0.15; tg.tx = 0.2; }
    else { const s2 = sstep(0.12, 0.85, f); tg.spin = s2 * Math.PI * 2; tg.uRx = -1.35; tg.uRz = -1.2; tg.uLz = 1.2; tg.uLx = -1.3; tg.fR = -0.1; tg.by = 0.25 * Math.sin(s2 * Math.PI); tg.tx = 0.25; }
    tg.cape = 0.5;
    if (back) { const b = back; for (const kk of ['uRx', 'uRz', 'ty']) tg[kk] = lerp(tg[kk], kk === 'uRx' ? -0.5 : 0, b * 0.6); }
  }
  const L = (o, a, v, kk) => { o.rotation[a] = damp(o.rotation[a], v, kk || k, dt); };
  L(R.torso, 'x', tg.tx); L(R.torso, 'y', tg.ty, 24); L(R.head, 'y', tg.hy - tg.ty * 0.5);
  L(R.uL, 'x', tg.uLx); L(R.uL, 'z', tg.uLz); L(R.uR, 'x', tg.uRx, 26); L(R.uR, 'z', tg.uRz, 26);
  L(R.fL, 'x', tg.fL); L(R.fR, 'x', tg.fR, 26);
  L(R.tL, 'x', tg.tL); L(R.tR, 'x', tg.tR); L(R.sL, 'x', tg.sL); L(R.sR, 'x', tg.sR);
  L(R.sword, 'x', tg.sw, 20); L(R.cape, 'x', tg.cape, 8);
  R.body.position.y = damp(R.body.position.y, tg.by, 18, dt);
  if (P.st === 'roll') { R.hip.rotation.x = tg.pitch; R.body.rotation.x = 0; }
  else { R.hip.rotation.x = damp(R.hip.rotation.x % (Math.PI * 2), 0, 20, dt); R.body.rotation.x = damp(R.body.rotation.x, P.dead ? tg.pitch : 0, 8, dt); }
  R.body.rotation.y = tg.spin;
  // chớp khi bất tử sau lúc trúng đòn
  const blink = P.iT > 0 && P.st !== 'roll' && !P.dead && (t * 18 | 0) % 2 === 0;
  R.body.visible = !blink;
  R.mat.emissive.setRGB(P.shield > 0 ? 0.25 : 0, P.shield > 0 ? 0.18 : 0, 0);
}

/* ================= quái ================= */
const ENS = [];
function spawnEnemy(type, el, x, z, opt) {
  opt = opt || {};
  const def = D.EN[type], diff = D.DIFF[S.diff];
  const R = makeEnemy(type, el, opt.boss);
  const sc = opt.boss ? 2.15 : 1;
  R.root.scale.setScalar(sc);
  const e = { type, el, def, boss: !!opt.boss, R, sc, pos: new THREE.Vector3(x, hgt(x, z), z), vx: 0, vz: 0, yaw: rnd(0, 6.28),
    hp: def.hp * diff.hp * (opt.boss ? 1 : 1 + (W.ch - 1) * 0.18), st: 'spawn', t: 0, cd: rnd(0.3, 1.2), seg: pathDistFull(x, z).s, flash: 0, burn: 0, stun: 0, poise: 0, rad: def.r * sc, tele: null, hitBy: 0 };
  if (opt.boss) { e.hp = D.CH[W.ch - 1].boss.hp * diff.hp; e.name = D.CH[W.ch - 1].boss.name; e.pat = 0; }
  e.max = e.hp;
  R.root.position.copy(e.pos); R.body.position.y = -1.6 * (type === 'wisp' ? 0 : 1);
  if (type === 'wisp') R.body.scale.setScalar(0.01);
  W.group.add(R.root); ENS.push(e);
  burst(x, e.pos.y + 0.3, z, opt.boss ? 60 : 18, { sp: opt.boss ? 6 : 3, up: 0.6, life: 0.8, s: 0.45, c: _c.set(D.EL[el].glow), dr: 2.5, spread: sc });
  return e;
}
function killEnemy(e) {
  e.st = 'dead'; e.t = 0; removeTele(e);
  A.play('die');
  const c = new THREE.Color(D.EL[e.el].glow);
  burst(e.pos.x, e.pos.y + 0.8 * e.sc, e.pos.z, e.boss ? 120 : 34, { sp: e.boss ? 9 : 5, life: 0.9, s: e.boss ? 0.9 : 0.5, c, dr: 2.2, gr: 2, spread: e.sc });
  const [a, b] = e.def.stones; let n = e.boss ? 25 : rint(a, b);
  for (let i = 0; i < n; i++) dropGem(e.pos.x, e.pos.y + 0.8, e.pos.z, e.boss ? 1.6 : 1);
  if (!e.boss && rnd() < 0.14) dropHeart(e.pos.x, e.pos.y + 0.8, e.pos.z);
  G.kills++; gainSp(9);
  if (e.boss) bossDown(e);
}
function nearestEnemy(x, z, maxD, dirYaw) {
  let best = null, bs = 1e9;
  for (const e of ENS) { if (e.st === 'dead' || e.st === 'spawn') continue; const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz) - e.rad; if (d > maxD) continue;
    let s = d; if (dirYaw != null) s += Math.abs(angD(dirYaw, Math.atan2(dx, dz))) * 2.2; if (s < bs) { bs = s; best = e; } }
  return best;
}
function hurtEnemy(e, dmg, o) {
  if (e.st === 'dead' || e.st === 'spawn') return 0;
  o = o || {};
  const m = D.mult(o.el || P.el, e.el);
  let d = dmg * m * (o.raw ? 1 : rnd(0.9, 1.1)); const crit = !o.raw && rnd() < 0.1; if (crit) d *= 1.5;
  d = Math.max(1, Math.round(d));
  e.hp -= d; e.flash = 0.12;
  const kb = (o.kb != null ? o.kb : 4) / (e.boss ? 8 : e.def.mass);
  if (o.dx != null) { e.vx += o.dx * kb; e.vz += o.dz * kb; }
  if (!e.boss && e.type !== 'brute' && o.kb !== 0 && e.st !== 'stun') { if (e.st !== 'atk') { e.st = 'hurt'; e.t = 0; removeTele(e); } }
  if (e.boss || e.type === 'brute') { e.poise += d; if (e.poise > (e.boss ? e.max * 0.09 : 70) && e.st !== 'stun') { e.poise = 0; e.st = 'stun'; e.t = 0; e.stun = e.boss ? 1.6 : 1.1; removeTele(e); floatText(e.pos.x, e.pos.z, e.pos.y + 2.6 * e.sc, 'Choáng', 'k'); } }
  floatText(e.pos.x, e.pos.z, e.pos.y + (e.type === 'wisp' ? 1.7 : 1.4) * e.sc, (m > 1 ? 'Khắc! ' : '') + d + (crit ? '!' : ''), m > 1 ? 'k' : m < 1 ? 'w' : '');
  if (m > 1 && !G.toldKhac) { G.toldKhac = 1; }
  if (m < 1 && !G.toldWeak) { G.toldWeak = 1; toast('Quái này khắc hành của bạn. Đổi hành để đánh đau hơn.', 2600); }
  const c = _c.set(m > 1 ? '#ffe36a' : D.EL[o.el || P.el].glow);
  burst(e.pos.x, e.pos.y + 1 * e.sc, e.pos.z, m > 1 ? 14 : 8, { sp: 5, life: 0.35, s: 0.3, c, dr: 6 });
  if (e.hp <= 0) killEnemy(e);
  return d;
}
function gainSp(v) { const was = P.sp; P.sp = Math.min(100, P.sp + v * P.spMul); if (was < 100 && P.sp >= 100) { toast('Tuyệt kỹ ' + D.EL[P.el].skill + ' đã sẵn sàng'); } }
function doSlash(c, dmgMul) {
  let hits = 0;
  for (const e of ENS) {
    if (e.st === 'dead' || e.st === 'spawn') continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz) - e.rad;
    if (d > c.range) continue;
    const a = Math.abs(angD(P.yaw, Math.atan2(dx, dz)));
    if (a > c.ang && d > 0.6) continue;
    const l = Math.hypot(dx, dz) || 1;
    hurtEnemy(e, P.atk * c.mul * dmgMul, { dx: dx / l, dz: dz / l, kb: P.combo === 2 ? 7 : 4 });
    hits++;
  }
  if (hits) { A.play('hit', P.combo === 2); gainSp(5 * hits); G.hitstop = P.combo === 2 ? 0.07 : 0.045; cam.shake = Math.max(cam.shake, P.combo === 2 ? 0.25 : 0.14); vib(12); }
  // đánh vỡ rương ở gần
  for (const ch of W.chests) if (!ch.open && Math.hypot(ch.x - P.pos.x, ch.z - P.pos.z) < 2.4) openChest(ch);
}
function updEnemies(dt) {
  const diff = D.DIFF[S.diff];
  for (let i = ENS.length - 1; i >= 0; i--) {
    const e = ENS[i], R = e.R, def = e.def;
    e.t += dt; e.flash -= dt;
    if (e.st === 'dead') {
      const f = e.t / 0.5; R.root.scale.setScalar(e.sc * Math.max(0.01, 1 - f)); R.body.position.y += dt * 1.5;
      if (f >= 1) { W.group.remove(R.root); R.mat.dispose(); R.eyeM.dispose(); ENS.splice(i, 1); }
      continue;
    }
    if (e.st === 'spawn') {
      const f = clamp(e.t / 0.7, 0, 1);
      if (e.type === 'wisp') R.body.scale.setScalar(Math.max(0.01, f)); else R.body.position.y = lerp(-1.6, 0, sstep(0, 1, f));
      if (f >= 1) { e.st = 'idle'; e.t = 0; R.body.position.y = 0; R.body.scale.setScalar(1); }
      e.yaw = Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z); R.root.rotation.y = e.yaw;
      continue;
    }
    if (e.burn > 0) { e.burn -= dt; e.burnT = (e.burnT || 0) - dt; if (e.burnT <= 0) { e.burnT = 0.5; hurtEnemy(e, P.atk * 0.35, { el: 'hoa', kb: 0, raw: true }); } if (Math.random() < dt * 14) emit(PT, e.pos.x + rnd(-0.4, 0.4), e.pos.y + rnd(0.3, 1.4) * e.sc, e.pos.z + rnd(-0.4, 0.4), { vy: 2, life: 0.5, s: 0.4, c: _c.set('#ff8a3a') }); if (e.st === 'dead') continue; }
    const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, dist = Math.hypot(dx, dz), toYaw = Math.atan2(dx, dz);
    let mv = 0, mvYaw = e.yaw;
    const spd = def.spd * diff.spd * (e.boss ? (e.hp < e.max * 0.5 ? 1.6 : 1.3) : 1);
    if (e.st === 'stun') { if (e.t > e.stun) { e.st = 'idle'; e.t = 0; } if (Math.random() < dt * 6) emit(PT, e.pos.x, e.pos.y + 1.6 * e.sc, e.pos.z, { sp: 1, life: 0.6, s: 0.25, c: _c.set('#fff2a0') }); }
    else if (e.st === 'hurt') { if (e.t > 0.28) { e.st = 'idle'; e.t = 0; } }
    else if (e.boss) bossAI(e, dt, dist, toYaw);
    else if (e.st === 'idle' || e.st === 'chase') {
      e.cd -= dt;
      if (P.dead) { e.st = 'idle'; }
      else if (e.type === 'wisp') {
        if (dist < 5) { mv = -spd; mvYaw = toYaw; } else if (dist > 8.5) { mv = spd; mvYaw = toYaw; } else { mv = spd * 0.5; mvYaw = toYaw + Math.PI / 2 * (Math.sin(e.t * 0.7 + i) > 0 ? 1 : -1); }
        e.yaw += angD(e.yaw, toYaw) * Math.min(1, dt * 6);
        if (e.cd <= 0 && dist < 13) { e.st = 'wind'; e.t = 0; }
      } else {
        const rng = def.range + e.rad * 0.5;
        if (dist > rng * 0.85) { mv = spd; mvYaw = toYaw; }
        e.yaw += angD(e.yaw, toYaw) * Math.min(1, dt * 8);
        if (e.cd <= 0 && dist < rng + 0.3) { e.st = 'wind'; e.t = 0; if (e.type === 'brute') e.tele = tele('disc', e.pos.x + Math.sin(e.yaw) * 1.5, e.pos.z + Math.cos(e.yaw) * 1.5, 2.6, def.wind / diff.agg); }
      }
    } else if (e.st === 'wind') {
      const wt = def.wind / diff.agg;
      if (e.type !== 'brute') e.yaw += angD(e.yaw, toYaw) * Math.min(1, dt * 5);
      if (e.t >= wt) { e.st = 'atk'; e.t = 0; enemyStrike(e, dist, toYaw); }
    } else if (e.st === 'atk') {
      if (e.type === 'imp' && e.t < 0.2) { mv = 9; mvYaw = e.yaw; if (!e.hitDone && Math.hypot(P.pos.x - e.pos.x, P.pos.z - e.pos.z) < 1.25) { e.hitDone = 1; hurtPlayer(def.dmg, e, e.yaw); } }
      if (e.t > (e.type === 'brute' ? 0.6 : 0.35)) { e.st = 'idle'; e.t = 0; e.cd = def.cd / diff.agg * rnd(0.8, 1.3); e.hitDone = 0; }
    }
    // tách đám đông
    for (const o of ENS) { if (o === e || o.st === 'dead') continue; const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz), md = e.rad + o.rad; if (od < md && od > 0.001) { const f = (md - od) / od * 0.5; e.pos.x += ox * f * (o.boss ? 1 : 0.5); e.pos.z += oz * f * (o.boss ? 1 : 0.5); } }
    if (dist < e.rad + 0.4 && dist > 0.001 && !P.dead) { const f = (e.rad + 0.4 - dist) / dist; if (e.boss) { P.pos.x += dx * f; P.pos.z += dz * f; } else { e.pos.x -= dx * f; e.pos.z -= dz * f; } }
    let vx = e.vx + Math.sin(mvYaw) * mv, vz = e.vz + Math.cos(mvYaw) * mv;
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
    const cx = e.pos.x + Math.sin(e.yaw) * 1.5, cz = e.pos.z + Math.cos(e.yaw) * 1.5;
    burst(cx, e.pos.y + 0.2, cz, 30, { sp: 6, up: 0.25, life: 0.6, s: 0.6, c: _c.set(W.C.path[1]), dr: 4 });
    if (Math.hypot(P.pos.x - cx, P.pos.z - cz) < 2.7) hurtPlayer(def.dmg, e, e.yaw);
    removeTele(e);
  }
}
function animEnemy(e, dt, mv) {
  const R = e.R, t = performance.now() / 1000 + e.seg;
  R.root.position.copy(e.pos); R.root.rotation.y = e.yaw;
  const k = 14, L = (o, a, v) => { if (o) o.rotation[a] = damp(o.rotation[a], v, k, dt); };
  e.walk = (e.walk || 0) + dt * Math.abs(mv) * (e.type === 'brute' ? 1.6 : 2.6);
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
    const baseY = e.type === 'imp' ? 0.28 : 0.56;
    R.b.position.y = baseY + by;
    L(R.b, 'x', bx); L(R.lL, 'x', lL); L(R.lR, 'x', lR);
  }
  L(R.aL, 'x', aL); L(R.aR, 'x', aR); L(R.aL, 'z', azL); L(R.aR, 'z', azR);
  const fl = e.flash > 0 ? 1 : 0;
  R.mat.emissive.setRGB(fl * 0.9 + (e.st === 'stun' ? 0.15 : 0), fl * 0.9 + (e.st === 'stun' ? 0.15 : 0), fl * 0.9);
  if (e.type === 'wisp' && !fl) R.mat.emissive.set(D.EL[e.el].dark);
  R.mat.emissiveIntensity = fl ? 1 : e.type === 'wisp' ? 0.5 : 1;
}

/* ================= trùm ================= */
const PATS = ['slam', 'charge', 'ring', 'slam', 'summon', 'charge', 'ring'];
function bossAI(e, dt, dist, toYaw) {
  const diff = D.DIFF[S.diff], rage = e.hp < e.max * 0.5, ag = diff.agg * (rage ? 1.3 : 1);
  if (!e.raged && rage) { e.raged = 1; A.play('roar'); banner(e.name + ' nổi giận', 'Đòn đánh nhanh và dày hơn', 1800); cam.shake = 0.5; burst(e.pos.x, e.pos.y + 2, e.pos.z, 80, { sp: 8, life: 1, s: 0.8, c: _c.set('#ff5a3a'), dr: 2 }); }
  if (e.st === 'idle' || e.st === 'chase') {
    e.cd -= dt;
    if (dist > 4) { const sp = e.def.spd * diff.spd * (rage ? 1.35 : 1.1); e.vx += Math.sin(toYaw) * sp * dt * 6; e.vz += Math.cos(toYaw) * sp * dt * 6; }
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
        burst(cx, e.pos.y + 0.2, cz, 60, { sp: 9, up: 0.2, life: 0.7, s: 0.8, c: _c.set(W.C.path[1]), dr: 4 }); burst(cx, e.pos.y + 0.4, cz, 30, { sp: 7, up: 0.5, life: 0.6, s: 0.5, c: _c.set(D.EL[e.el].glow), dr: 3 });
        ringFx(cx, cz, 4.6, D.EL[e.el].glow); if (Math.hypot(P.pos.x - cx, P.pos.z - cz) < 4.5) hurtPlayer(e.def.dmg * 1.5, e, e.yaw); }
      else if (e.patK === 'ring') { A.play('shot'); const n = S.diff === 'de' ? 10 : 14; for (let r = 0; r < (e.raged ? 2 : 1); r++) for (let i = 0; i < n; i++) shoot(e, i / n * Math.PI * 2 + r * Math.PI / n, 6.5 - r * 1.6, e.def.dmg * 0.7, 2.2 * e.sc * 0.5); }
      else if (e.patK === 'summon') { for (let i = 0; i < 3; i++) { const a = e.yaw + (i - 1) * 1.2, x = e.pos.x + Math.sin(a) * 4, z = e.pos.z + Math.cos(a) * 4; const m = spawnEnemy('imp', mixEl(), x, z); m.inArena = true; } }
      else A.play('roar');
    }
  } else if (e.st === 'atk') {
    if (e.patK === 'charge') {
      if (e.t < 0.85) { const sp = 17; e.vx = Math.sin(e.cdir) * sp; e.vz = Math.cos(e.cdir) * sp; if (Math.random() < 0.6) burst(e.pos.x, e.pos.y + 0.2, e.pos.z, 2, { sp: 2, up: 0.3, life: 0.5, s: 0.7, c: _c.set(W.C.path[1]) });
        if (!e.hitDone && Math.hypot(P.pos.x - e.pos.x, P.pos.z - e.pos.z) < e.rad + 0.9) { e.hitDone = 1; hurtPlayer(e.def.dmg * 1.4, e, e.cdir, 12); } }
      else { e.vx *= 0.8; e.vz *= 0.8; }
      if (e.t > 1.1) { e.st = 'idle'; e.t = 0; e.cd = 0.9 / ag; }
    } else if (e.patK === 'slam' && e.combo > 1 && e.t > 0.45) { e.combo--; e.st = 'wind'; e.t = 0; e.wt = 0.55 / ag; e.yaw = toYaw; e.tele = tele('disc', e.pos.x + Math.sin(e.yaw) * 3, e.pos.z + Math.cos(e.yaw) * 3, 4.4, e.wt); }
    else if (e.t > 0.8) { e.st = 'idle'; e.t = 0; e.cd = rnd(0.9, 1.5) / ag; }
  }
}
function mixEl() {
  // từ chương 3, quái lẫn hành của các chương trước
  const main = W.el; if (W.ch < 3 || rnd() < 0.68) return main;
  const prev = D.CH.slice(0, W.ch - 1).map((c) => c.el); return prev[rint(0, prev.length - 1)];
}

/* ================= đạn, báo đòn, hiệu ứng ================= */
const SHOTS = [];
function shoot(e, yaw, sp, dmg, h) {
  const m = addMat(D.EL[e.el].glow, 1); m.userData.own = true;
  const mesh = new THREE.Mesh(SH.orbGeo, m); const y = e.pos.y + (h || (e.type === 'wisp' ? 1.3 : 1.2));
  mesh.position.set(e.pos.x + Math.sin(yaw) * 0.6, y, e.pos.z + Math.cos(yaw) * 0.6);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), m.clone()); halo.material.map = DOT; halo.material.opacity = 0.8; mesh.add(halo);
  W.group.add(mesh);
  let vx = Math.sin(yaw) * sp, vz = Math.cos(yaw) * sp;
  if (e.type === 'wisp') { const dx = P.pos.x - mesh.position.x, dz = P.pos.z - mesh.position.z, d = Math.hypot(dx, dz) || 1, tt = d / sp; const tx = P.pos.x + (P.vx || 0) * tt * 0.5, tz = P.pos.z + (P.vz || 0) * tt * 0.5, ex = tx - mesh.position.x, ez = tz - mesh.position.z, el = Math.hypot(ex, ez) || 1; vx = ex / el * sp; vz = ez / el * sp; }
  SHOTS.push({ mesh, halo, vx, vz, vy: 0, life: 3.2, dmg, e, el: e.el });
}
function updShots(dt) {
  for (let i = SHOTS.length - 1; i >= 0; i--) {
    const s = SHOTS[i], p = s.mesh.position; s.life -= dt;
    p.x += s.vx * dt; p.z += s.vz * dt; s.halo.quaternion.copy(camera.quaternion);
    p.y = damp(p.y, hgt(p.x, p.z) + 1.1, 2, dt);
    if (Math.random() < dt * 30) emit(PT, p.x, p.y, p.z, { sp: 0.4, life: 0.35, s: 0.3, c: _c.set(D.EL[s.el].glow) });
    let gone = s.life <= 0;
    if (!gone && !P.dead && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 0.75 && Math.abs(P.pos.y + 1 - p.y) < 1.2) { if (hurtPlayer(s.dmg, s.e, Math.atan2(s.vx, s.vz), 5)) gone = true; else if (P.st === 'roll') {} }
    if (!gone && walkD(p.x, p.z) > 3) gone = true;
    if (gone) { burst(p.x, p.y, p.z, 10, { sp: 3, life: 0.4, s: 0.35, c: _c.set(D.EL[s.el].glow), dr: 4 }); W.group.remove(s.mesh); s.mesh.material.dispose(); s.halo.material.dispose(); s.halo.geometry.dispose(); SHOTS.splice(i, 1); }
  }
}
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
const FX = [];
function slashFx(k) {
  const E = D.EL[P.el], m = addVMat(E.glow); m.opacity = 0.95; m.userData.own = true;
  const geoA = k === 0 ? SH.arcV : k === 1 ? SH.arcH : SH.arcS;
  const mesh = new THREE.Mesh(geoA, m), g = new THREE.Group(); g.add(mesh);
  g.position.set(P.pos.x, P.pos.y + (k === 0 ? 0.9 : 1.0), P.pos.z); g.rotation.y = P.yaw;
  if (k === 0) { mesh.rotation.z = -0.35; mesh.scale.setScalar(1.05); mesh.position.x = -0.15; }
  W.group.add(g);
  FX.push({ g, m, t: 0, dur: k === 2 ? 0.5 : 0.26, delay: COMBO[k].hit * 0.55, kind: 'slash', k });
  m.opacity = 0;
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
      const u = t / f.dur; f.m.opacity = Math.max(0, 1 - u) * 0.95; f.g.position.copy(P.pos); f.g.position.y += f.k === 0 ? 0.9 : 1;
      if (f.k === 2) f.g.rotation.y = P.yaw + u * 4; else f.g.rotation.y = P.yaw;
      f.g.scale.setScalar(1 + u * 0.15);
      if (u >= 1) { W.group.remove(f.g); f.m.dispose(); FX.splice(i, 1); }
    } else if (f.kind === 'ring') {
      const u = f.t / f.dur; f.g.scale.setScalar(lerp(0.3, f.r, Math.sqrt(u))); f.m.opacity = (1 - u) * 0.9;
      if (u >= 1) { W.group.remove(f.g); f.m.dispose(); FX.splice(i, 1); }
    } else if (f.kind === 'obj') { if (f.upd(dt, f) === false) { W.group.remove(f.g); FX.splice(i, 1); } }
  }
}

/* ================= người chơi trúng đòn ================= */
function hurtPlayer(dmg, e, yaw, kb) {
  if (P.dead || P.god || P.iT > 0 || G.phase === 'won') return false;
  const diff = D.DIFF[S.diff];
  let d = dmg * diff.dmg;
  if (e) { if (D.EL[e.el].khac === P.el) d *= 1.5; else if (D.EL[P.el].khac === e.el) d *= 0.75; }
  if (P.shield > 0) d *= 0.3;
  d = Math.max(1, Math.round(d));
  P.hp -= d; P.iT = 0.6; G.tookHit = (G.tookHit || 0) + 1;
  floatText(P.pos.x, P.pos.z, P.pos.y + 2, '-' + d, 'p');
  A.play('hurt'); vib(30); cam.shake = Math.max(cam.shake, 0.35);
  $('hurtfx').style.opacity = 1; setTimeout(() => { $('hurtfx').style.opacity = 0; }, 160);
  if (P.st !== 'atk' || P.combo < 2) { P.st = 'hurt'; P.t = 0; P.kbx = Math.sin(yaw) * (kb || 6); P.kbz = Math.cos(yaw) * (kb || 6); }
  burst(P.pos.x, P.pos.y + 1, P.pos.z, 14, { sp: 4, life: 0.4, s: 0.3, c: _c.set('#ff5050'), dr: 5 });
  if (P.hp <= 0) { P.hp = 0; playerDie(); }
  updHud(true);
  return true;
}

/* ================= vật nhặt ================= */
let gemMesh, heartMat;
function dropGem(x, y, z, sp) {
  if (!gemMesh) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffb040, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.3 }); gemMesh = m; }
  const g = new THREE.Mesh(geo('p_gem'), gemMesh); g.scale.setScalar(0.55); g.position.set(x, y, z); W.group.add(g);
  const a = rnd(0, 6.28), v = rnd(2, 4.5) * (sp || 1);
  W.gems.push({ g, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rnd(4, 7), t: 0 });
}
function dropHeart(x, y, z) {
  if (!heartMat) heartMat = addMat('#ff5a6a', 1);
  const g = new THREE.Mesh(SH.orbGeo, heartMat); g.position.set(x, y, z); W.group.add(g);
  const h = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), heartMat.clone()); h.material.map = DOT; g.add(h);
  W.hearts.push({ g, h, vy: 5, t: 0 });
}
function openChest(ch) {
  ch.open = true; A.play('chest'); vib(20);
  burst(ch.x, groundY(ch.x, ch.z) + 0.8, ch.z, 40, { sp: 5, up: 0.7, life: 0.9, s: 0.4, c: _c.set('#ffd27a'), dr: 2, gr: 3 });
  for (let i = 0; i < 14; i++) dropGem(ch.x, groundY(ch.x, ch.z) + 1, ch.z, 0.8);
  if (rnd() < 0.5) dropHeart(ch.x, groundY(ch.x, ch.z) + 1, ch.z);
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
    if (o.t > 0.55 && d < 0.8) { W.group.remove(o.g); W.gems.splice(i, 1); G.gems++; S.gems++; A.play('pick'); updHud(true); }
    else if (o.t > 30) { W.group.remove(o.g); W.gems.splice(i, 1); }
  }
  for (let i = W.hearts.length - 1; i >= 0; i--) {
    const o = W.hearts[i], p = o.g.position; o.t += dt; o.vy -= 14 * dt; p.y += o.vy * dt; const gy = hgt(p.x, p.z) + 0.6 + Math.sin(t * 3) * 0.1; if (p.y < gy) { p.y = gy; o.vy = 0; }
    o.h.quaternion.copy(camera.quaternion);
    if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 1.3 && !P.dead && o.t > 0.4) { const v = Math.round(P.max * 0.18); P.hp = Math.min(P.max, P.hp + v); floatText(P.pos.x, P.pos.z, P.pos.y + 2, '+' + v, 'h'); A.play('heal'); W.group.remove(o.g); o.h.material.dispose(); W.hearts.splice(i, 1); updHud(true); }
  }
  for (const ch of W.chests) if (!ch.open && !ch.hint && Math.hypot(ch.x - P.pos.x, ch.z - P.pos.z) < 2.6) { ch.hint = 1; toast('Chém vào rương để mở'); }
  for (const ch of W.chests) if (ch.open && ch.t < 1) { ch.t += dt * 2; const s = 1 - ch.t; ch.g.scale.set(1 + Math.sin(ch.t * 12) * 0.15 * s, Math.max(0.01, 1 - ch.t), 1 + Math.sin(ch.t * 12) * 0.15 * s); if (ch.t >= 1) ch.g.visible = false; }
  for (const w of W.wells) if (w.glow) { w.glow.quaternion.copy(camera.quaternion); w.glow.material.opacity = 0.35 + Math.sin(t * 2) * 0.12; }
}

/* ================= tuyệt kỹ ================= */
function useSkill() {
  if (P.dead || P.sp < 100 || G.phase === 'won' || !G.on) return;
  P.sp = 0; P.iT = Math.max(P.iT, 0.6); A.play('skill', P.el); vib(40);
  const E = D.EL[P.el], col = new THREE.Color(E.glow), x = P.pos.x, z = P.pos.z, y = P.pos.y;
  banner(E.skill, '', 1000);
  cam.shake = 0.4; G.slow = 0.25;
  if (P.el === 'kim') {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: col, emissiveIntensity: 1.4, metalness: 0.7, roughness: 0.2 }); m.userData.own = true;
    const g = new THREE.Group(); const sw = [];
    for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(geo('h_blade'), m); b.scale.setScalar(1.6); const h = new THREE.Group(); h.add(b); b.rotation.z = -Math.PI / 2; b.position.x = 2.7; h.rotation.y = i / 8 * Math.PI * 2; g.add(h); sw.push(h); }
    W.group.add(g); let tick = 0;
    FX.push({ kind: 'obj', g, t: 0, upd: (dt, f) => { f.t += dt; g.position.set(P.pos.x, P.pos.y + 0.9, P.pos.z); g.rotation.y += dt * 7; const s = Math.min(1, f.t * 4) * (f.t > 5 ? Math.max(0, 1 - (f.t - 5) * 3) : 1); g.scale.setScalar(Math.max(0.01, s));
      tick -= dt; if (tick <= 0) { tick = 0.2; for (const e of ENS) if (e.st !== 'dead' && Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) < 3.4 + e.rad) { const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, l = Math.hypot(dx, dz) || 1; hurtEnemy(e, P.atk * 0.5, { el: 'kim', dx: dx / l, dz: dz / l, kb: 2 }); } }
      if (Math.random() < dt * 30) { const a = rnd(0, 6.28); emit(PT, P.pos.x + Math.cos(a) * 2.7, P.pos.y + 0.9, P.pos.z + Math.sin(a) * 2.7, { sp: 0.5, life: 0.4, s: 0.3, c: col }); }
      if (f.t > 5.4) { m.dispose(); return false; } } });
  } else if (P.el === 'moc') {
    const v = Math.round(P.max * 0.25); P.hp = Math.min(P.max, P.hp + v); floatText(x, z, y + 2.2, '+' + v, 'h'); A.play('heal');
    ringFx(x, z, 9, E.glow, 0.7);
    for (const e of ENS) if (e.st !== 'dead' && Math.hypot(e.pos.x - x, e.pos.z - z) < 9) { hurtEnemy(e, P.atk * 1.6, { el: 'moc', kb: 0 }); if (e.st !== 'dead') { e.st = 'stun'; e.t = 0; e.stun = e.boss ? 1.8 : 3.5; removeTele(e); for (let k = 0; k < 20; k++) emit(PT, e.pos.x + rnd(-0.5, 0.5), e.pos.y + rnd(0, 0.4), e.pos.z + rnd(-0.5, 0.5), { vy: rnd(1, 3), life: rnd(0.6, 1.2), s: 0.35, c: col, dr: 1 }); } }
    for (let k = 0; k < 80; k++) { const a = rnd(0, 6.28), r = rnd(0, 8.5); emit(PT, x + Math.cos(a) * r, y + 0.2, z + Math.sin(a) * r, { vy: rnd(1.5, 4), life: rnd(0.6, 1.3), s: 0.4, c: col, dr: 1 }); }
  } else if (P.el === 'thuy') {
    const yaw = P.yaw, m = addVMat(E.glow); m.userData.own = true; m.opacity = 1;
    const g = new THREE.Group(), arc = new THREE.Mesh(SH.arcH, m); arc.scale.set(1.3, 1, 1.3); g.add(arc);
    g.position.set(x, y + 0.6, z); g.rotation.y = yaw; W.group.add(g);
    const hit = new Set();
    FX.push({ kind: 'obj', g, t: 0, upd: (dt, f) => { f.t += dt; const d = f.t * 16; g.position.set(x + Math.sin(yaw) * d * 0.7, y + 0.6, z + Math.cos(yaw) * d * 0.7); g.scale.setScalar(1 + f.t * 3); m.opacity = Math.max(0, 1 - f.t / 0.7);
      for (let k = 0; k < 6; k++) { const a = yaw + rnd(-1, 1); emit(PT, g.position.x + Math.sin(a) * 2 * g.scale.x, y + rnd(0.2, 1.6), g.position.z + Math.cos(a) * 2 * g.scale.x, { vy: rnd(0, 3), sp: 1, life: 0.6, s: 0.45, c: col, gr: 6 }); }
      for (const e of ENS) { if (e.st === 'dead' || hit.has(e)) continue; const dx = e.pos.x - x, dz = e.pos.z - z, dd = Math.hypot(dx, dz); if (dd < d + 1.5 && dd < 12 && Math.abs(angD(yaw, Math.atan2(dx, dz))) < 0.85) { hit.add(e); hurtEnemy(e, P.atk * 2.3, { el: 'thuy', dx: Math.sin(yaw), dz: Math.cos(yaw), kb: 22 }); } }
      if (f.t > 0.7) { m.dispose(); return false; } } });
  } else if (P.el === 'hoa') {
    ringFx(x, z, 7, E.glow, 0.5); ringFx(x, z, 5, '#ffd040', 0.4);
    for (let k = 0; k < 120; k++) emit(PT, x, y + 0.5, z, { sp: rnd(5, 11), up: rnd(0, 0.5), life: rnd(0.4, 0.9), s: 0.6, c: _c.set(k % 3 ? E.glow : '#ffd040'), dr: 3, gr: -1 });
    for (const e of ENS) if (e.st !== 'dead') { const dx = e.pos.x - x, dz = e.pos.z - z, dd = Math.hypot(dx, dz); if (dd < 7 + e.rad) { hurtEnemy(e, P.atk * 2.6, { el: 'hoa', dx: dx / (dd || 1), dz: dz / (dd || 1), kb: 10 }); e.burn = 3.2; } }
    if (W.lavaLight) {} 
  } else {
    P.shield = 6.5;
    const m = new THREE.MeshStandardMaterial({ color: E.glow, transparent: true, opacity: 0.22, emissive: col, emissiveIntensity: 0.4, flatShading: true, depthWrite: false }); m.userData.own = true;
    const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), m); W.group.add(dome);
    const spikes = []; const near = ENS.filter((e) => e.st !== 'dead' && Math.hypot(e.pos.x - x, e.pos.z - z) < 8).slice(0, 10);
    const spots = near.map((e) => ({ x: e.pos.x, z: e.pos.z, e }));
    for (let k = spots.length; k < 10; k++) { const a = k / 10 * 6.28; spots.push({ x: x + Math.cos(a) * 4, z: z + Math.sin(a) * 4 }); }
    spots.forEach((s) => { const g = part('p_spike', W.propMat, null, W.group, s.x, hgt(s.x, s.z) - 2, s.z); g.scale.setScalar(rnd(1.3, 1.8)); spikes.push({ g, y0: hgt(s.x, s.z) }); if (s.e) { hurtEnemy(s.e, P.atk * 1.9, { el: 'tho', kb: 0 }); if (s.e.st !== 'dead') { s.e.st = 'stun'; s.e.t = 0; s.e.stun = s.e.boss ? 0.8 : 1.4; removeTele(s.e); } }
      burst(s.x, hgt(s.x, s.z) + 0.3, s.z, 12, { sp: 4, up: 0.6, life: 0.6, s: 0.5, c: _c.set(W.C.path[1]), gr: 8 }); });
    A.play('slam');
    FX.push({ kind: 'obj', g: dome, t: 0, upd: (dt, f) => { f.t += dt; dome.position.set(P.pos.x, P.pos.y + 1, P.pos.z); dome.rotation.y += dt; const s = Math.min(1, f.t * 5); dome.scale.setScalar(Math.max(0.01, s * (P.shield > 0 ? 1 : 0)));
      spikes.forEach((sp) => { const u = f.t < 0.15 ? f.t / 0.15 : f.t > 1.4 ? Math.max(0, 1 - (f.t - 1.4) / 0.4) : 1; sp.g.position.y = sp.y0 - 2 + u * 2; });
      if (f.t > 1.85 && spikes.length) { spikes.forEach((sp) => W.group.remove(sp.g)); spikes.length = 0; }
      if (P.shield <= 0 && f.t > 1.9) { m.dispose(); dome.geometry.dispose(); return false; } } });
  }
  updHud(true);
}

/* ================= chữ nổi, thanh máu quái ================= */
const NUMS = []; let numsEl;
function floatText(x, z, y, txt, cls) {
  numsEl = numsEl || $('nums');
  let n = NUMS.find((o) => !o.on);
  if (!n) { if (NUMS.length >= 36) { n = NUMS[0]; NUMS.push(NUMS.shift()); } else { const d = document.createElement('div'); d.className = 'dn'; numsEl.appendChild(d); n = { d }; NUMS.push(n); } }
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
  barsEl = barsEl || $('nums');
  const w = innerWidth, h = innerHeight; let k = 0;
  for (const e of ENS) {
    if (e.boss || e.st === 'dead' || e.st === 'spawn' || e.hp >= e.max) continue;
    if (k >= 14) break;
    _pv.set(e.pos.x, e.pos.y + (e.type === 'wisp' ? 2.05 : e.type === 'brute' ? 2.25 : 1.35) * e.sc, e.pos.z).project(camera);
    if (_pv.z > 1 || Math.abs(_pv.x) > 1.1 || Math.abs(_pv.y) > 1.1) continue;
    let b = BARS[k];
    if (!b) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:44px;height:6px;border-radius:3px;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.35);overflow:hidden'; const f = document.createElement('i'); f.style.cssText = 'display:block;height:100%'; d.appendChild(f); barsEl.appendChild(d); b = BARS[k] = { d, f }; }
    b.d.style.display = ''; b.d.style.transform = 'translate(' + (((_pv.x * 0.5 + 0.5) * w - 22) | 0) + 'px,' + (((-_pv.y * 0.5 + 0.5) * h) | 0) + 'px)';
    b.f.style.width = (e.hp / e.max * 100).toFixed(0) + '%'; b.f.style.background = D.EL[e.el].glow;
    k++;
  }
  for (let i = k; i < BARS.length; i++) BARS[i].d.style.display = 'none';
}

/* ================= luồng màn chơi ================= */
const G = { on: false, phase: 'menu', paused: false, kills: 0, gems: 0, time: 0, hitstop: 0, slow: 0, lockArena: null, fps: 60 };
function clearActors() {
  for (const e of ENS) { W.group.remove(e.R.root); e.R.mat.dispose(); e.R.eyeM.dispose(); } ENS.length = 0;
  for (const s of SHOTS) { W.group.remove(s.mesh); } SHOTS.length = 0;
  for (const t of TELES) W.group.remove(t.g); TELES.length = 0;
  for (const f of FX) W.group.remove(f.g); FX.length = 0;
}
async function startChapter(ch) {
  ch = clamp(ch, 1, 5);
  A.init();
  ['menu', 'sChap', 'sShrine', 'sRes', 'sPause', 'sHelp', 'sSet'].forEach((id) => show(id, false));
  show('load', true); setLoad(0.3, 'Đang dựng ' + D.CH[ch - 1].name);
  await new Promise((r) => setTimeout(r, 30));
  clearActors(); G.boss = null; show('boss', false);
  buildWorld(ch);
  S.last = ch; save();
  heroStats();
  P.hp = P.max; P.sp = 0; P.dead = false; P.st = 'idle'; P.iT = 1; P.shield = 0; P.combo = 0; P.queued = false;
  placePlayer(3);
  const own = owned(), counter = own.find((e) => D.EL[e].khac === W.el);
  setElement(counter || (own.indexOf(P.el) >= 0 ? P.el : 'kim'), 'force');
  Object.assign(G, { on: true, phase: 'explore', paused: false, kills: 0, gems: 0, time: 0, hitstop: 0, slow: 0, lockArena: null, arenaI: -1, wave: 0, waveDelay: 0, ch, toldWeak: 0, tookHit: 0 });
  const wv = D.waves(ch);
  G.groups = wv.groups.map((g) => Object.assign({ done: false }, g)); G.wv = wv;
  G.arenaDone = [false, false, false];
  G.cp = { s: 3 };
  setLoad(0.8, 'Đang chuẩn bị');
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); } catch (e) {}
  show('load', false);
  show('hud', true); show('ctl', TOUCH || QS.has('touch'));
  setObj('Theo đường mòn, diệt yêu quái');
  updEls(); updHud(true);
  banner('Chương ' + ch + ': ' + D.CH[ch - 1].name, D.CH[ch - 1].intro, 4200);
  if (counter && counter !== 'kim') setTimeout(() => toast('Đang cầm hành ' + D.EL[counter].name + ', khắc quái ' + D.EL[W.el].name), 4400);
  A.mode('explore');
  perf.reset();
}
function placePlayer(s) {
  const p = W.pts[s], q = W.pts[s + 1];
  P.pos.set(p.x, hgt(p.x, p.z), p.z); P.seg = s; P.yaw = Math.atan2(q.x - p.x, q.z - p.z); cam.yaw = P.yaw;
  HERO.root.position.copy(P.pos);
}
function setObj(t) { if (G.obj !== t) { G.obj = t; $('obj').textContent = t; } }
function aliveArena() { let n = 0; for (const e of ENS) if (e.st !== 'dead' && e.inArena) n++; return n; }
function updFlow(dt) {
  if (G.phase === 'explore') {
    for (const g of G.groups) if (!g.done && P.seg > g.z - 20) {
      g.done = true; const p = W.pts[Math.min(W.len, g.z + 4)];
      ['imp', 'wisp', 'brute'].forEach((t) => { for (let i = 0; i < (g[t] || 0); i++) spawnEnemy(t, mixEl(), p.x + rnd(-3, 3), p.z + rnd(-3, 3)); });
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
  }
  // cổng mọc lên / hạ xuống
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
  ['imp', 'wisp', 'brute'].forEach((t) => { for (let i = 0; i < (w[t] || 0); i++) { const ang = base + rnd(-1.7, 1.7), r = rnd(a.r * 0.35, a.r - 2); const e = spawnEnemy(t, mixEl(), a.x + Math.sin(ang) * r, a.z + Math.cos(ang) * r); e.inArena = true; e.cd = 0.8 + k * 0.25; k++; } });
}
function endArena() {
  const i = G.arenaI, a = W.arenas[i];
  G.arenaDone[i] = true; G.phase = 'explore'; G.lockArena = null; W.gates[i].target = 0; A.play('gate'); A.play('chest'); A.mode('explore');
  for (let k = 0; k < 10; k++) dropGem(a.x, hgt(a.x, a.z) + 1.5, a.z, 1.2);
  burst(a.x, hgt(a.x, a.z) + 0.5, a.z, 60, { sp: 7, up: 0.7, life: 1, s: 0.5, c: _c.set(D.EL[P.el].glow), dr: 2 });
  toast('Đấu trường đã sạch yêu khí. Cổng đá đã mở');
  G.cp = { s: Math.min(W.len - 2, a.s + Math.round(a.r) + 2) };
  save();
}
function startBoss(i) {
  const a = W.arenas[i]; G.phase = 'boss'; G.arenaI = i; G.lockArena = a;
  W.gates[i].target = 1; A.play('gate'); A.mode('boss');
  G.cp = { s: W.len - 22 };
  const bx = a.x, bz = a.z + a.r * 0.45;
  const b = spawnEnemy('brute', W.el, bx, bz, { boss: true }); b.inArena = true; b.cd = 2.2; b.yaw = Math.PI; G.boss = b;
  if (W.ch >= 3) { for (let k = 0; k < 2; k++) { const e = spawnEnemy('wisp', mixEl(), bx + (k ? 5 : -5), bz - 2); e.inArena = true; } }
  setTimeout(() => { if (G.phase === 'boss') { A.play('roar'); cam.shake = 0.6; vib(60); } }, 700);
  banner(b.name, 'Hành ' + D.EL[W.el].name + ' · Dùng hành ' + D.EL[D.EL_ORDER.find((e) => D.EL[e].khac === W.el)].name + ' để khắc', 2800);
  show('boss', true); $('bossN').textContent = b.name;
}
function bossDown(e) {
  G.phase = 'won'; G.slow = 1.2; cam.shake = 0.8; vib([60, 40, 120]);
  for (const o of ENS) if (o !== e && o.st !== 'dead') killEnemy(o);
  for (const s of SHOTS) s.life = 0;
  A.play('roar'); show('boss', false);
  setTimeout(() => {
    // ngọc ngũ hành bay lên
    const E = D.EL[W.el], m = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: new THREE.Color(E.glow), emissiveIntensity: 1.8, roughness: 0.2, metalness: 0.4 }); m.userData.own = true;
    const g = part('p_gem', m, null, W.group, e.pos.x, e.pos.y + 1, e.pos.z); g.scale.setScalar(2.4);
    A.play('win');
    FX.push({ kind: 'obj', g, t: 0, upd: (dt, f) => { f.t += dt; g.rotation.y += dt * 2.5; const u = Math.min(1, f.t / 1.6);
      g.position.set(lerp(e.pos.x, P.pos.x, sstep(0.5, 1, u)), lerp(e.pos.y + 1, P.pos.y + 1.4, sstep(0.5, 1, u)) + Math.sin(u * Math.PI) * 2.5, lerp(e.pos.z, P.pos.z, sstep(0.5, 1, u)));
      if (Math.random() < dt * 40) emit(PT, g.position.x, g.position.y, g.position.z, { sp: 1.5, life: 0.7, s: 0.4, c: _c.set(E.glow) });
      if (f.t > 1.7) { burst(P.pos.x, P.pos.y + 1.2, P.pos.z, 80, { sp: 6, life: 1, s: 0.5, c: _c.set(E.glow), dr: 2 }); chapterWin(); return false; } } });
  }, 1600);
}
function chapterWin() {
  const ch = G.ch, first = !S.done[ch], C = D.CH[ch - 1];
  S.done[ch] = 1; S.unl = Math.max(S.unl, Math.min(5, ch + 1));
  const bonus = first ? 40 * ch : 15; S.gems += bonus;
  if (!S.best[ch] || G.time < S.best[ch]) S.best[ch] = Math.round(G.time);
  save(); G.on = false; A.mode('menu');
  show('hud', false); show('ctl', false);
  const E = D.EL[C.el], fin = ch === 5;
  $('rT').textContent = fin ? 'Năm vùng đã sạch yêu khí' : 'Thu hồi ngọc ' + E.name;
  $('rS').textContent = fin ? 'Kim Giáp Yêu Vương đã ngã. Ngũ hành trở lại cân bằng, dân làng đã có thể về nhà.' : (first && C.el !== 'kim' ? 'Bạn đã có hành ' + E.name + ' (' + E.skill + '). ' : '') + 'Chương ' + Math.min(5, ch + 1) + ' đã mở.';
  $('rL').innerHTML = '<span>' + gi('skull', { size: 18 }) + G.kills + ' yêu quái</span><span>' + gi('gem', { size: 18, grad: 'vang' }) + '+' + (G.gems + bonus) + ' linh thạch</span><span>' + gi('clock', { size: 18 }) + fmtT(G.time) + '</span>';
  $('rB').innerHTML = (fin ? '' : '<button class="btn pri" id="rNext" data-no-scene>' + gi('next', { size: 18 }) + 'Chương ' + (ch + 1) + '</button>') + '<button class="btn" id="rShrine" data-no-scene>' + gi('tower', { size: 18 }) + 'Miếu thờ</button><button class="btn" id="rMenu" data-no-scene>' + gi('menu', { size: 18 }) + 'Về menu</button>';
  show('sRes', true);
  if (!fin) $('rNext').onclick = () => { A.play('ui'); startChapter(ch + 1); };
  $('rShrine').onclick = () => { A.play('ui'); show('sRes', false); goMenu(); openShrine(); };
  $('rMenu').onclick = () => { A.play('ui'); show('sRes', false); goMenu(); };
}
function fmtT(t) { t = Math.round(t); return (t / 60 | 0) + ' phút ' + (t % 60) + ' giây'; }
function playerDie() {
  P.dead = true; P.st = 'dead'; P.t = 0; A.play('lose'); G.slow = 0.6;
  setTimeout(() => {
    if (!P.dead || !G.on) return;
    $('rT').textContent = 'Dũng sĩ đã ngã';
    $('rS').textContent = G.phase === 'boss' ? 'Trùm vẫn còn ' + Math.round(G.boss.hp / G.boss.max * 100) + '% máu. Nhớ lướt né khi thấy vòng đỏ.' : 'Đứng dậy ở điểm hồi sinh gần nhất, linh thạch đã nhặt vẫn còn.';
    $('rL').innerHTML = '';
    $('rB').innerHTML = '<button class="btn pri" id="rRev" data-no-scene>' + gi('heart', { size: 18 }) + 'Hồi sinh</button><button class="btn" id="rMenu" data-no-scene>' + gi('menu', { size: 18 }) + 'Về menu</button>';
    show('sRes', true);
    $('rRev').onclick = () => { A.play('ui'); show('sRes', false); revive(); };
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
    yaw = cam.yaw;
  } else {
    const t = performance.now() / 1000; yaw = P.yaw + Math.PI + 0.6 + Math.sin(t * 0.12) * 0.5; pitch = 0.16; dist = 4.6;
    const rx = -Math.cos(yaw), rz = Math.sin(yaw);
    tgt.set(P.pos.x - rx * 1.5, P.pos.y + 1.15, P.pos.z - rz * 1.5);
  }
  let cx = tgt.x - Math.sin(yaw) * Math.cos(pitch) * dist, cz = tgt.z - Math.cos(yaw) * Math.cos(pitch) * dist, cy = tgt.y + Math.sin(pitch) * dist;
  // không để máy quay chui vào đồi
  for (let k = 1; k <= 3; k++) { const f = k / 3, x = lerp(tgt.x, cx, f), z = lerp(tgt.z, cz, f), y = lerp(tgt.y, cy, f), g = hgt(x, z) + 0.5; if (y < g) cy += (g - y) / f * 0.6; }
  cy = Math.max(cy, hgt(cx, cz) + 0.6);
  if (cam.shake > 0) { const s = cam.shake * 0.35; cx += rnd(-s, s); cy += rnd(-s, s); cz += rnd(-s, s); cam.shake = Math.max(0, cam.shake - dt * 1.6); }
  const k = G.on ? 14 : 3;
  camera.position.x = damp(camera.position.x, cx, k, dt); camera.position.y = damp(camera.position.y, cy, k, dt); camera.position.z = damp(camera.position.z, cz, k, dt);
  camera.lookAt(tgt);
  // trời, mặt trời, bóng nắng đi theo
  if (W.sky) W.sky.position.copy(camera.position);
  if (W.sunDisk) { W.sunDisk.position.copy(camera.position).addScaledVector(W.sunDir, 300); W.sunDisk.lookAt(camera.position); }
  sun.position.set(P.pos.x + W.sunDir.x * 60, P.pos.y + W.sunDir.y * 60, P.pos.z + W.sunDir.z * 60); sun.target.position.copy(P.pos);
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
    if (!G.on) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(); return; }
    if (G.paused) return;
    if (e.code === 'KeyJ' || e.code === 'Enter') startAttack();
    else if (e.code === 'KeyK' || e.code === 'Space' || e.code === 'ShiftLeft') { startRoll(); e.preventDefault(); }
    else if (e.code === 'KeyL' || e.code === 'KeyE') useSkill();
    else if (/^Digit[1-5]$/.test(e.code)) { const o = owned(), el = o[+e.code.slice(5) - 1]; if (el) setElement(el); }
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const cv = $('cv');
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => { if (drag.id != null) return; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.mouse = e.pointerType === 'mouse'; drag.btn = e.button; drag.on = false; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 7) drag.on = true;
    if (drag.on && G.on) { cam.yaw -= dx * 0.0065; cam.pitch = clamp(cam.pitch + dy * 0.004, 0.12, 0.95); }
  });
  const up = (e) => { if (e.pointerId !== drag.id) return; if (drag.mouse && !drag.on && drag.btn === 0 && G.on && !G.paused) startAttack(); drag.id = null; drag.on = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const z = $('stickZone'), st = $('stick'), knob = st.querySelector('i');
  z.addEventListener('pointerdown', (e) => { if (stick.id != null) return; stick.id = e.pointerId; stick.x0 = e.clientX; stick.y0 = e.clientY; stick.x = stick.y = 0; const r = z.getBoundingClientRect(); st.style.left = (e.clientX - r.left) + 'px'; st.style.top = (e.clientY - r.top) + 'px'; st.hidden = false; st.classList.add('on'); knob.style.transform = ''; try { z.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); });
  z.addEventListener('pointermove', (e) => { if (e.pointerId !== stick.id) return; let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const d = Math.hypot(dx, dy), R = 52; if (d > R) { dx = dx / d * R; dy = dy / d * R; } stick.x = dx / R; stick.y = dy / R; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; });
  const sup = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; st.classList.remove('on'); knob.style.transform = ''; setTimeout(() => { if (stick.id == null) st.hidden = true; }, 200); };
  z.addEventListener('pointerup', sup); z.addEventListener('pointercancel', sup);
  const hold = (id, fn, rep) => { const b = $(id); let t = 0; b.addEventListener('pointerdown', (e) => { e.preventDefault(); A.init(); if (!G.on || G.paused) return; b.classList.add('down'); fn(); if (rep) { clearInterval(t); t = setInterval(() => { if (G.on && !G.paused) fn(); }, rep); } });
    const off = () => { b.classList.remove('down'); clearInterval(t); }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off); };
  hold('bAtk', startAttack, 230); hold('bDodge', startRoll); hold('bSkill', useSkill);
  document.addEventListener('pointerdown', () => A.init(), { once: false, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.on && !G.paused) togglePause(); });
  addEventListener('rotatelock', (e) => { if (e.detail && e.detail.locked && G.on && !G.paused) togglePause(); });
}
function togglePause() { if (!G.on || P.dead && !G.paused) return; G.paused = !G.paused; show('sPause', G.paused); if (G.paused) show('sSet', false); A.play('ui'); }

/* ================= HUD ================= */
const H = {};
function updHud(force) {
  const hp = Math.max(0, Math.round(P.hp)), sp = Math.floor(P.sp);
  if (force || H.hp !== hp || H.max !== P.max) { H.hp = hp; H.max = P.max; const w = (hp / P.max * 100).toFixed(1) + '%'; const b = $('hpB'); b.querySelector('.v').style.width = w; b.querySelector('.lag').style.width = w; b.querySelector('b').textContent = hp + ' / ' + P.max; }
  if (force || H.sp !== sp) { H.sp = sp; $('spB').querySelector('.v').style.width = sp + '%'; $('bSkill').style.setProperty('--p', sp); $('bSkill').classList.toggle('ready', sp >= 100); }
  if (force || H.el !== P.el) { H.el = P.el; const E = D.EL[P.el]; $('elB').innerHTML = gi(E.icon, { size: 16 }) + 'Hành ' + E.name + ' · khắc ' + D.EL[E.khac].name; }
  if (force || H.gems !== S.gems) { H.gems = S.gems; $('gemN').textContent = S.gems; }
  if (G.boss && G.phase === 'boss') { const f = Math.max(0, G.boss.hp / G.boss.max * 100); if (H.boss !== (f | 0)) { H.boss = f | 0; const b = $('bossB'); b.querySelector('.v').style.width = f + '%'; b.querySelector('.lag').style.width = f + '%'; } }
}
function updEls() {
  const o = owned(), box = $('els');
  box.innerHTML = o.length < 2 ? '' : o.map((e, i) => '<button data-el="' + e + '" class="' + (e === P.el ? 'on' : '') + '" style="color:' + D.EL[e].glow + '" aria-label="Hành ' + D.EL[e].name + '" data-no-scene>' + gi(D.EL[e].icon, { size: 20 }) + '</button>').join('');
  box.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (G.on && !G.paused) setElement(b.dataset.el); }));
}

/* ================= menu ================= */
function nextChapter() { for (let c = 1; c <= 5; c++) if (!S.done[c]) return Math.min(c, S.unl); return S.last || 5; }
function goMenu(first) {
  G.on = false; G.paused = false; G.phase = 'menu';
  ['hud', 'ctl', 'sPause', 'sRes', 'boss'].forEach((id) => show(id, false));
  if (!first) { clearActors(); }
  heroStats(); P.dead = false; P.st = 'idle'; P.hp = P.max; P.iT = 0; P.shield = 0;
  if (P.pos) placePlayer(3);
  const own = owned(); if (own.indexOf(P.el) < 0) P.el = 'kim'; setElement(P.el, 'force');
  const any = Object.keys(S.done).length > 0, nc = nextChapter();
  $('mPlayT').textContent = any ? 'Chơi tiếp' : 'Bắt đầu';
  $('mPlaySub').textContent = 'Chương ' + nc + ': ' + D.CH[nc - 1].short;
  $('mGem').textContent = S.gems;
  show('menu', true); A.mode('menu');
}
function openChap() {
  const box = $('chaps');
  box.innerHTML = D.CH.map((c) => {
    const lock = c.id > S.unl, E = D.EL[c.el], done = S.done[c.id];
    return '<button class="chap' + (lock ? ' lock' : '') + '" data-ch="' + c.id + '" style="background:linear-gradient(170deg,' + c.sky[0] + ',' + c.sky[2] + ' 70%);color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7)" data-no-scene>' +
      '<span class="elx" style="color:' + E.glow + '">' + gi(E.icon, { size: 22 }) + '</span><span class="n">Chương ' + c.id + '</span><span class="nm">' + c.name + '</span>' +
      '<span class="badge">' + (lock ? gi('lock', { size: 13 }) + 'Chưa mở' : done ? gi('check', { size: 13 }) + 'Đã có ngọc ' + E.name : gi('demon', { size: 13 }) + c.boss.name) + '</span></button>';
  }).join('');
  box.querySelectorAll('.chap').forEach((b) => b.onclick = () => { const ch = +b.dataset.ch; if (ch > S.unl) { A.play('ui'); toast('Hạ trùm chương ' + (ch - 1) + ' để mở chương này'); return; } A.play('ui'); show('sChap', false); play(ch); });
  show('sChap', true);
}
function openShrine() {
  const box = $('ups');
  const draw = () => {
    $('shGem').textContent = S.gems; $('mGem').textContent = S.gems;
    box.innerHTML = Object.keys(D.UP).map((k) => {
      const u = D.UP[k], lv = S.up[k], max = lv >= u.max, cost = D.upCost(k, lv);
      return '<div class="up"><div class="t">' + gi(k === 'hp' ? 'heart' : k === 'atk' ? 'sword' : 'mana', { size: 18, grad: k === 'hp' ? 'lua' : k === 'atk' ? 'vang' : 'bang' }) + u.name + '</div>' +
        '<div class="pips">' + Array.from({ length: u.max }, (_, i) => '<i class="' + (i < lv ? 'on' : '') + '"></i>').join('') + '</div><small>' + u.tip + '</small>' +
        '<button data-k="' + k + '" ' + (max || S.gems < cost ? 'disabled' : '') + ' data-no-scene>' + (max ? 'Đã tối đa' : gi('gem', { size: 15 }) + cost) + '</button></div>';
    }).join('');
    box.querySelectorAll('button[data-k]').forEach((b) => b.onclick = () => { const k = b.dataset.k, c = D.upCost(k, S.up[k]); if (S.gems < c || S.up[k] >= D.UP[k].max) return; S.gems -= c; S.up[k]++; save(); A.play('chest'); heroStats(); P.hp = P.max; draw(); });
  };
  draw(); show('sShrine', true);
}
function seg(id, opts, cur, fn) {
  const b = $(id); b.innerHTML = opts.map((o) => '<button data-v="' + o[0] + '" class="' + (String(o[0]) === String(cur) ? 'on' : '') + '" data-no-scene>' + o[1] + '</button>').join('');
  b.querySelectorAll('button').forEach((x) => x.onclick = () => { A.play('ui'); fn(x.dataset.v); b.querySelectorAll('button').forEach((y) => y.classList.toggle('on', y === x)); });
}
function openSet() {
  seg('segDiff', Object.keys(D.DIFF).map((k) => [k, D.DIFF[k].name]), S.diff, (v) => { S.diff = v; save(); });
  seg('segQ', [[0, 'Thấp'], [1, 'Vừa'], [2, 'Cao']], S.q, (v) => { S.q = +v; save(); applyQuality(); });
  seg('segSfx', [[1, 'Bật'], [0, 'Tắt']], S.sfx, (v) => { S.sfx = +v; A.set('sfx', S.sfx); save(); });
  seg('segMus', [[1, 'Bật'], [0, 'Tắt']], S.mus, (v) => { S.mus = +v; A.set('mus', S.mus); save(); });
  $('gpuInfo').textContent = 'Đang chạy ' + backend + (S.q >= 2 ? ', có hậu kỳ phát sáng' : '');
  show('sSet', true);
}
function openHelp(then) {
  $('wheel').innerHTML = '<b style="color:var(--gold)">Tương khắc:</b>' + D.EL_ORDER.map((e) => '<span style="color:' + D.EL[e].glow + '">' + gi(D.EL[e].icon, { size: 15 }) + D.EL[e].name + ' khắc ' + D.EL[D.EL[e].khac].name + '</span>').join('');
  show('sHelp', true);
  $('hpOk').onclick = $('hpX').onclick = () => { A.play('ui'); show('sHelp', false); S.help = 1; save(); if (then) then(); };
}
function play(ch) { if (!S.help) { openHelp(() => startChapter(ch)); return; } startChapter(ch); }
function hookUI() {
  A.set('sfx', !!S.sfx); A.set('mus', !!S.mus);
  $('mPlay').onclick = () => { A.init(); A.play('ui'); play(nextChapter()); };
  $('mChap').onclick = () => { A.init(); A.play('ui'); openChap(); };
  $('mShrine').onclick = () => { A.init(); A.play('ui'); openShrine(); };
  $('mSet').onclick = () => { A.init(); A.play('ui'); openSet(); };
  $('mHelp').onclick = () => { A.init(); A.play('ui'); openHelp(); };
  $('chX').onclick = () => { A.play('ui'); show('sChap', false); };
  $('shX').onclick = () => { A.play('ui'); show('sShrine', false); };
  $('stX').onclick = () => { A.play('ui'); show('sSet', false); };
  $('bPause').onclick = () => togglePause();
  $('pResume').onclick = () => togglePause();
  $('pSet').onclick = () => { A.play('ui'); openSet(); };
  $('pRetry').onclick = () => { A.play('ui'); startChapter(G.ch); };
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
  const live = G.on && !G.paused;
  if (live) {
    readInput();
    P.vx = input.wx * (P.speed || 0); P.vz = input.wz * (P.speed || 0);
    updPlayer(dt); updEnemies(dt); updShots(dt); updTeles(dt); updFx(dt); updPickups(dt); updFlow(dt);
    G.time += dt;
    saveT += real; if (saveT > 6) { saveT = 0; save(); }
  } else if (!G.on && HERO) { P.st = 'idle'; animHero(real); updFx(real); }
  if (!G.paused) { updParticles(PT, dt); updParticles(SH.amb, dt); updAmbient(real); }
  updCam(real);
  updNums(real); if (G.on) { updBars(); updHud(); }
  if (pipeline) pipeline.render(); else renderer.render(scene, camera);
  // đo khung hình, máy yếu thì tự hạ độ phân giải
  if (live) { perf.t += real; perf.n++; if (perf.t > 4) { G.fps = Math.round(perf.n / perf.t); if (G.fps < 27 && autoDrop < 2 && !QS.has('noauto')) { autoDrop++; if (autoDrop === 2 && pipeline) pipeline = null; resize(); } perf.reset(); } }
}

/* ================= cho công cụ kiểm tra tự động ================= */
window.__dsdy = {
  state: () => ({ phase: G.phase, on: G.on, ch: W.ch, hp: Math.round(P.hp), sp: Math.round(P.sp), el: P.el, enemies: ENS.filter((e) => e.st !== 'dead').length, wave: G.wave, seg: P.seg, backend, fps: G.fps, gems: S.gems, kills: G.kills, dead: P.dead, q: S.q, bloom: !!pipeline }),
  start: (ch) => startChapter(ch || 1),
  menu: () => goMenu(),
  move: (x, y) => { window.__dsdyInput = x == null ? null : { x, y }; },
  attack: () => startAttack(), roll: () => startRoll(), skill: () => { P.sp = 100; useSkill(); }, setEl: (e) => setElement(e),
  warp: (k) => { const i = k === 'a1' ? 0 : k === 'a2' ? 1 : 2, a = W.arenas[i]; placePlayer(arenaEntry(a)); },
  goto: (s) => placePlayer(clamp(s, 1, W.len - 2)),
  enter: (k) => { const i = k === 'a1' ? 0 : k === 'a2' ? 1 : 2, a = W.arenas[i]; placePlayer(clamp(a.s - 6, 1, W.len - 2));
    const dx = a.x - P.pos.x, dz = a.z - P.pos.z, d = Math.hypot(dx, dz) || 1; P.pos.x = a.x - dx / d * (a.r * 0.45); P.pos.z = a.z - dz / d * (a.r * 0.45); P.pos.y = hgt(P.pos.x, P.pos.z);
    P.yaw = cam.yaw = Math.atan2(dx, dz); HERO.root.position.copy(P.pos); if (i === 2) startBoss(i); else startArena(i); },
  killAll: () => { for (const e of ENS.slice()) if (e.st !== 'dead' && e.st !== 'spawn') { e.hp = 1; hurtEnemy(e, 9999, { raw: true, kb: 0 }); } },
  god: (v) => { P.god = !!v; P.iT = 0; },
  unlockAll: () => { S.unl = 5; for (let c = 1; c <= 4; c++) S.done[c] = 1; save(); },
  look: (yaw) => { cam.yaw = yaw; },
  hunt: () => { const e = nearestEnemy(P.pos.x, P.pos.z, 99); if (!e) return -1; cam.yaw = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z); return Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) - e.rad; },
  steer: (ahead) => { const q = W.pts[Math.min(W.len, Math.round(P.seg) + (ahead || 6))]; cam.yaw = Math.atan2(q.x - P.pos.x, q.z - P.pos.z); },
  dbg: () => ({ px: +P.pos.x.toFixed(1), pz: +P.pos.z.toFixed(1), ai: G.arenaI, done: G.arenaDone, a0: [+W.arenas[0].x.toFixed(1), +W.arenas[0].z.toFixed(1)] }),
  boss: () => G.boss ? { hp: Math.round(G.boss.hp), max: Math.round(G.boss.max), st: G.boss.st, pat: G.boss.patK } : null
};

/* ================= khởi đầu ================= */
function initHero() {
  HERO = makeHero(); scene.add(HERO.root);
  P.pos = new THREE.Vector3(); P.vel = new THREE.Vector3(); P.rollCd = 0; P.lastAtk = 0;
  heroStats(); P.hp = P.max;
}
boot();
