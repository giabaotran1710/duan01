// Mạt chược Ao Sen - bàn chơi 3D vẽ bằng Three.js trên WebGL2.
// Tệp này chỉ lo phần vẽ và phần chạm. Luật chơi, đồng hồ, lưu tiến độ vẫn nằm trong
// matchuoc.html và matchuoc-core.js, nên bàn 3D và bàn 2D cũ chơi y hệt nhau.
// Máy không có WebGL2, hoặc tệp này không tải được, thì game tự dùng bàn 2D cũ.
//
// Three.js dùng chung bản đã có sẵn trong repo (game/game-bida/vendor, r160) để chơi offline không tải thêm gì.
import * as THREE from '../game-bida/vendor/three.module.min.js';

// ===== Kích thước (đơn vị: một quân rộng 1) =====
const STEP_X = 1, STEP_Z = 1.25;          // mỗi quân chiếm 2x2 nửa ô: ngang 1, dọc 1.25
const BW = 0.94, BD = 1.19, BEV = 0.04;   // thân quân (chừa khe nhỏ giữa hai quân)
const JADE_H = 0.15, IVORY_H = 0.30, TH = JADE_H + IVORY_H;
const LAYER = 0.47;                        // độ cao mỗi tầng
const FW = BW - 2 * BEV, FD = BD - 2 * BEV; // mặt quân bằng đúng phần phẳng trên đỉnh
const CORNER = 0.14;

// ===== Tấm ảnh chứa mọi mặt quân =====
const ATLAS = 1024, CW = 128, CH = 165, ACOLS = 8, PAD = 2;
const BACK = 42, BLANK = 43;
const DIM_BLK = 1, DIM_LOSE = 1.35;    // mức tối của quân bị đè, và của cả bàn khi hết giờ

const ease = {
  outBack: (k) => { const c = 1.6; k -= 1; return 1 + k * k * ((c + 1) * k + c); },
  outCubic: (k) => 1 - Math.pow(1 - k, 3),
  inQuad: (k) => k * k,
  inOut: (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;

function roundedShape(w, d, r) {
  const x = -w / 2, y = -d / 2, s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
// Khối bo góc, đáy ở y = 0, đỉnh ở y = h
function slab(w, d, h, r, bev, seg) {
  const shape = roundedShape(w - 2 * bev, d - 2 * bev, Math.max(0.005, r - bev));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.005, h - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev,
    bevelSegments: 2, curveSegments: seg || 4
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bev, 0);
  return g.index ? g.toNonIndexed() : g;
}
function paint(g, hex) {
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
function merge(list) {
  const out = new THREE.BufferGeometry();
  ['position', 'normal', 'color'].forEach((k) => {
    let len = 0; list.forEach((g) => { len += g.attributes[k].array.length; });
    const a = new Float32Array(len); let o = 0;
    list.forEach((g) => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; });
    out.setAttribute(k, new THREE.BufferAttribute(a, 3));
  });
  list.forEach((g) => g.dispose());
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function cellOf(c) {
  const col = c % ACOLS, row = Math.floor(c / ACOLS);
  return [(col * CW + PAD) / ATLAS, 1 - (row * CH + PAD + (CH - 2 * PAD)) / ATLAS];
}

/**
 * Tạo bàn 3D. Ném lỗi nếu không dựng được (khi đó game dùng bàn 2D).
 * opts: host (khung #game), wrap (#boardWrap: vùng đặt bàn), getG (trạng thái ván), core (MCore),
 *       faceSrc(k) (ảnh mặt quân), colorsOf(k), onTap(i), onLost(), reduced, makeCanvas, renderer (để thử nghiệm)
 */
export function createView(opts) {
  const M = opts.core, host = opts.host, wrap = opts.wrap, G = opts.getG;
  const reduced = !!opts.reduced;
  const mk = opts.makeCanvas || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const lowEnd = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 3);
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

  // ----- Renderer -----
  let canvas, renderer, quality = lowEnd ? 1 : 2;
  if (opts.renderer) { renderer = opts.renderer; canvas = renderer.domElement; }
  else {
    canvas = document.createElement('canvas');
    canvas.id = 'gl';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('webgl2', { antialias: dpr < 2, alpha: true, premultipliedAlpha: true, powerPreference: lowEnd ? 'low-power' : 'default', stencil: false });
    if (!ctx) throw new Error('Không có WebGL2');
    renderer = new THREE.WebGLRenderer({ canvas, context: ctx, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(dpr, lowEnd ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    host.insertBefore(canvas, host.firstChild);
  }

  // ----- Cảnh -----
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(opts.fov || 22, 1, 0.1, 400);
  const hemi = new THREE.HemisphereLight(0xfff3dc, 0x1f4f49, 1.25);
  const sun = new THREE.DirectionalLight(0xffe6bf, 2.3);
  const fill = new THREE.DirectionalLight(0xbfe6ff, 0.45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lowEnd ? 512 : 1024, lowEnd ? 512 : 1024);
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target, fill);

  // ----- Ảnh mặt quân -----
  const atlasCanvas = mk(ATLAS, ATLAS), actx = atlasCanvas.getContext('2d');
  const atlas = new THREE.CanvasTexture(atlasCanvas);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 4;
  function drawCell(c, img) {
    const col = c % ACOLS, row = Math.floor(c / ACOLS);
    const x = col * CW + PAD, y = row * CH + PAD, w = CW - 2 * PAD, h = CH - 2 * PAD, r = 15;
    const back = c === BACK;
    actx.clearRect(col * CW, row * CH, CW, CH);
    actx.save();
    rr(actx, x, y, w, h, r); actx.clip();
    const g = actx.createLinearGradient(x, y, x + w * 0.6, y + h);
    if (back) { g.addColorStop(0, '#f3ead2'); g.addColorStop(1, '#e8dcbd'); }
    else { g.addColorStop(0, '#fffdf6'); g.addColorStop(0.45, '#fbf4e4'); g.addColorStop(1, '#efe3c8'); }
    actx.fillStyle = g; actx.fillRect(x, y, w, h);
    if (back) {
      actx.strokeStyle = 'rgba(47,143,122,.26)'; actx.lineWidth = 3;
      for (let k = 0; k < w + h; k += 10) { actx.beginPath(); actx.moveTo(x + k, y); actx.lineTo(x + k - h, y + h); actx.stroke(); }
      // bông sen nhỏ ở giữa mặt úp
      actx.fillStyle = 'rgba(47,143,122,.5)';
      for (let p = 0; p < 6; p++) {
        actx.save(); actx.translate(x + w / 2, y + h / 2); actx.rotate(p / 6 * Math.PI * 2);
        actx.beginPath(); actx.ellipse(0, -12, 5, 11, 0, 0, Math.PI * 2); actx.fill(); actx.restore();
      }
    }
    rr(actx, x + 9, y + 9, w - 18, h - 18, 9);
    actx.strokeStyle = 'rgba(217,154,53,.45)'; actx.lineWidth = 2; actx.stroke();
    if (img) {
      const iw = w * 0.74, ih = iw * ((img.height || 1) / (img.width || 1));
      actx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
    }
    const sh = actx.createLinearGradient(x, y, x + w * 0.55, y + h * 0.45);
    sh.addColorStop(0, 'rgba(255,255,255,.42)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    actx.fillStyle = sh; actx.fillRect(x, y, w, h);
    actx.restore();
  }
  const faceImg = [], faceAsked = [];
  function needFace(k) {
    if (faceAsked[k] || k >= M.SYMBOLS.length || typeof Image === 'undefined') return;
    faceAsked[k] = 1;
    const src = opts.faceSrc(k); if (!src) return;
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      faceImg[k] = img; drawCell(k, img);
      try { actx.getImageData(col0(k), row0(k), 1, 1); } catch (e) { fail('Ảnh mặt quân không dùng được'); return; }
      atlas.needsUpdate = true; dirty = true;
    };
    img.src = src;
  }
  const col0 = (c) => (c % ACOLS) * CW + CW / 2, row0 = (c) => Math.floor(c / ACOLS) * CH + CH / 2;
  for (let k = 0; k < M.SYMBOLS.length; k++) drawCell(k, null);
  drawCell(BACK, null); drawCell(BLANK, null);

  // vệt sáng quanh quân (chọn, sai, đang đè)
  const glowCanvas = mk(128, 160), gctx = glowCanvas.getContext('2d');
  (function () {
    gctx.clearRect(0, 0, 128, 160);
    gctx.shadowColor = '#fff'; gctx.shadowBlur = 12;
    gctx.strokeStyle = '#fff'; gctx.lineWidth = 5;
    rr(gctx, 15, 17, 98, 126, 14); gctx.stroke();
    gctx.shadowBlur = 0; gctx.lineWidth = 3; gctx.stroke();
  })();
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const petalCanvas = mk(32, 64), pctx = petalCanvas.getContext('2d');
  (function () {
    const g = pctx.createRadialGradient(16, 30, 2, 16, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.75, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    pctx.fillStyle = g; pctx.beginPath(); pctx.ellipse(16, 32, 13, 30, 0, 0, Math.PI * 2); pctx.fill();
  })();
  const petalTex = new THREE.CanvasTexture(petalCanvas);
  const blobCanvas = mk(128, 128), bctx = blobCanvas.getContext('2d');
  (function () {
    const g = bctx.createRadialGradient(64, 64, 10, 64, 64, 64);
    g.addColorStop(0, 'rgba(2,14,16,.6)'); g.addColorStop(0.6, 'rgba(2,14,16,.3)'); g.addColorStop(1, 'rgba(2,14,16,0)');
    bctx.fillStyle = g; bctx.fillRect(0, 0, 128, 128);
  })();
  const blobTex = new THREE.CanvasTexture(blobCanvas);

  // ----- Vật liệu, khối dùng chung -----
  const bodyGeo = (function () {
    const jade = paint(slab(BW, BD, JADE_H + 0.02, CORNER, BEV), '#2f9a80');
    const ivory = paint(slab(BW, BD, IVORY_H, CORNER, BEV), '#f6eedb');
    ivory.translate(0, JADE_H, 0);
    const g = merge([jade, ivory]);
    g.translate(0, -TH / 2, 0);
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  })();
  const facePlane = new THREE.PlaneGeometry(FW, FD).rotateX(-Math.PI / 2).translate(0, TH / 2 + 0.003, 0);
  const bodyMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const faceMat = new THREE.MeshLambertMaterial({ map: atlas, alphaTest: 0.5 });
  const cellScale = new THREE.Vector2((CW - 2 * PAD) / ATLAS, (CH - 2 * PAD) / ATLAS);
  faceMat.onBeforeCompile = (sh) => {
    sh.uniforms.uCell = { value: cellScale };
    sh.vertexShader = 'attribute vec2 aCell;\nuniform vec2 uCell;\n' + sh.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\n#ifdef USE_MAP\n\tvMapUv = uv * uCell + aCell;\n#endif');
  };
  faceMat.customProgramCacheKey = () => 'mc-face';

  // Bàn đặt quân: mặt nỉ xanh ngọc trên khung gỗ, bóng mờ in xuống mặt nước
  const tableGroup = new THREE.Group();
  scene.add(tableGroup);
  const feltMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });

  const glows = [];
  function glowMesh() {
    let g = glows.find((o) => !o.on);
    if (!g) {
      const mat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.23, 1.55).rotateX(-Math.PI / 2), mat);
      mesh.renderOrder = 5; mesh.visible = false; scene.add(mesh);
      g = { mesh, on: false }; glows.push(g);
    }
    return g;
  }

  // Hạt cánh sen
  const MAXP = 260;
  const partMat = new THREE.MeshBasicMaterial({ map: petalTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: 0.04 });
  const parts = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.26), partMat, MAXP);
  parts.frustumCulled = false; parts.count = 0; parts.renderOrder = 6;
  parts.setColorAt(0, new THREE.Color(1, 1, 1));
  scene.add(parts);
  const P = [];
  const rings = [];
  function ringMesh() {
    let r = rings.find((o) => !o.on);
    if (!r) {
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      mesh.renderOrder = 6; mesh.visible = false; scene.add(mesh);
      r = { mesh, on: false }; rings.push(r);
    }
    return r;
  }

  // ----- Trạng thái từng quân -----
  let bodies = null, faces = null, aCell = null, T = [], N = 0;
  let box = { cx: 0, cz: 0, w: 1, d: 1, top: 1 };
  let tweens = [], dirty = true, dead = false, lastT = now();
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

  // owner: quân mà hiệu ứng này đang điều khiển, để huỷ khi quân đổi trạng thái giữa chừng
  function tween(dur, fn, delay, end, owner) {
    const t0 = now() + (delay || 0);
    if (reduced || dur <= 0) { if (!delay || reduced) { fn(1); if (end) end(); return null; } }
    const tw = { t0, dur: Math.max(0.001, dur), fn, end, owner }; tweens.push(tw); return tw;
  }
  function cancel(i) {
    const t = T[i]; if (!t) return;
    tweens.forEach((tw) => { if (tw.owner === t) tw.dead = true; });
    if (t.lock) { t.lock = 0; if (t.next >= 0) setCell(i, t.next); }
  }
  function runTweens(t) {
    if (!tweens.length) return false;
    const keep = [];
    for (let i = 0; i < tweens.length; i++) {
      const tw = tweens[i];
      if (tw.dead) continue;
      if (t < tw.t0) { keep.push(tw); continue; }
      const k = Math.min(1, (t - tw.t0) / tw.dur);
      tw.fn(k);
      if (tw.dead) continue;
      if (k >= 1) { if (tw.end) tw.end(); } else keep.push(tw);
    }
    tweens = keep;
    return true;
  }

  function basePos(q) {
    return new THREE.Vector3((q.x + 1) / 2 * STEP_X - box.cx, q.z * LAYER + TH / 2, (q.y + 1) / 2 * STEP_Z - box.cz);
  }
  function tileState(i, q, alive) {
    return { alive, vis: alive, base: basePos(q), off: new THREE.Vector3(), hop: 0, lift: 0, liftTo: 0, rx: 0, ry: 0, rz: 0, s: 1,
      dim: 0, dimTo: 0, cell: BLANK, next: -1, lock: 0, hid: false, sel: false, glow: null };
  }
  function worldOf(t, out) {
    return (out || new THREE.Vector3()).copy(t.base).add(t.off).setY(t.base.y + t.off.y + t.lift + t.hop);
  }
  function setCell(i, c) {
    const t = T[i]; if (t.cell === c) return;
    t.cell = c; needFace(c);
    const uv = cellOf(c); aCell.setXY(i, uv[0], uv[1]); aCell.needsUpdate = true; dirty = true;
  }
  function wantCell(i, c) { const t = T[i]; if (t.lock) t.next = c; else setCell(i, c); }

  function writeTiles() {
    if (!bodies) return;
    for (let i = 0; i < N; i++) {
      const t = T[i];
      if (!t.vis || t.s <= 0.001) { bodies.setMatrixAt(i, ZERO); faces.setMatrixAt(i, ZERO); }
      else {
        worldOf(t, _v); _e.set(t.rx, t.ry, t.rz); _q.setFromEuler(_e); _s.set(t.s, t.s, t.s);
        _m.compose(_v, _q, _s); bodies.setMatrixAt(i, _m); faces.setMatrixAt(i, _m);
      }
      const k = t.dim, b = t.sel ? 1.07 : 1;
      _c.setRGB(lerp(1, 0.58, k) * b, lerp(1, 0.55, k) * b, lerp(1, 0.5, k) * (t.sel ? 0.98 : 1));
      bodies.setColorAt(i, _c); faces.setColorAt(i, _c);
    }
    bodies.instanceMatrix.needsUpdate = true; faces.instanceMatrix.needsUpdate = true;
    bodies.instanceColor.needsUpdate = true; faces.instanceColor.needsUpdate = true;
  }

  // ----- Camera -----
  const DEF_PITCH = (opts.pitch || 64) * Math.PI / 180;
  const camS = { yaw: 0, pitch: DEF_PITCH, dist: 20, sx: 0, sy: 0 }, camT = { yaw: 0, pitch: DEF_PITCH, dist: 20, sx: 0, sy: 0 };
  let W = 1, H = 1, rect = { left: 0, top: 0, width: 1, height: 1 }, drag = null, springAt = Infinity;
  const target = new THREE.Vector3();
  function placeCam(c, w, h) {
    cam.aspect = w / h;
    const cp = Math.cos(c.pitch);
    cam.position.set(target.x + Math.sin(c.yaw) * cp * c.dist, target.y + Math.sin(c.pitch) * c.dist, target.z + Math.cos(c.yaw) * cp * c.dist);
    cam.up.set(0, 1, 0); cam.lookAt(target);
  }
  const corners = [];
  function boardCorners() {
    corners.length = 0;
    const hw = box.w / 2 + 0.12, hd = box.d / 2 + 0.12;
    [-hw, hw].forEach((x) => [-hd, hd].forEach((z) => [0, box.top + 0.35].forEach((y) => corners.push(new THREE.Vector3(x, y, z)))));
  }
  function extent(c, w, h) {
    placeCam(c, w, h); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    corners.forEach((p) => { _v.copy(p).project(cam); x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); });
    return { x0, x1, y0, y1 };
  }
  // Tìm khoảng cách camera vừa khít vùng đặt bàn, rồi dời ảnh cho bàn nằm giữa vùng đó
  function fit(c) {
    const w = rect.width, h = rect.height, mx = w < 420 ? 0.96 : 0.92, my = 0.93;
    let lo = 2, hi = 120;
    for (let k = 0; k < 32; k++) {
      const mid = (lo + hi) / 2, e = extent({ yaw: c.yaw, pitch: c.pitch, dist: mid }, w, h);
      if ((e.x1 - e.x0) / 2 <= mx && (e.y1 - e.y0) / 2 <= my) hi = mid; else lo = mid;
    }
    const e = extent({ yaw: c.yaw, pitch: c.pitch, dist: hi }, w, h);
    c.dist = hi; c.sx = (e.x0 + e.x1) / 2 * w / 2; c.sy = -(e.y0 + e.y1) / 2 * h / 2;
    return c;
  }
  function applyCam() {
    placeCam(camS, rect.width, rect.height);
    cam.setViewOffset(rect.width, rect.height, -rect.left + camS.sx, -rect.top + camS.sy, W, H);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function updateCam(dt) {
    if (!drag && now() >= springAt) { camT.yaw = 0; camT.pitch = DEF_PITCH; springAt = Infinity; }
    const k = reduced ? 1 : 1 - Math.exp(-dt * 7);
    let moving = false;
    ['yaw', 'pitch', 'dist', 'sx', 'sy'].forEach((p) => {
      const d = camT[p] - camS[p];
      if (Math.abs(d) > (p === 'sx' || p === 'sy' ? 0.05 : 0.0005)) { camS[p] += d * k; moving = true; }
      else camS[p] = camT[p];
    });
    applyCam();
    return moving || springAt !== Infinity;
  }
  function measure() {
    const hr = host.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    W = Math.max(1, Math.round(hr.width)); H = Math.max(1, Math.round(hr.height));
    rect = { left: wr.left - hr.left, top: wr.top - hr.top, width: Math.max(1, wr.width), height: Math.max(1, wr.height) };
    if (!opts.renderer) renderer.setSize(W, H, false);
  }
  function layout(intro) {
    measure();
    target.set(0, box.top / 2, 0);
    // camera xoay quanh tâm bàn: khoảng cách lấy theo góc nhìn mặc định cho ổn định
    const c = fit({ yaw: 0, pitch: DEF_PITCH, dist: 20 });
    camT.dist = c.dist; camT.sx = c.sx; camT.sy = c.sy;
    if (intro && !reduced) { camS.dist = c.dist * 1.22; camS.pitch = DEF_PITCH + 0.2; camS.yaw = -0.18; camS.sx = c.sx; camS.sy = c.sy; }
    else if (intro) { Object.assign(camS, camT); }
    applyCam();
    sun.position.set(target.x - 5, 13, target.z + 7); sun.target.position.copy(target);
    fill.position.set(8, 6, -4);
    const sc = sun.shadow.camera, ext = Math.max(box.w, box.d) / 2 + 2.5;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix();
    dirty = true;
  }

  // ----- Dựng bàn -----
  function clearBoard() {
    tweens = [];
    if (bodies) { scene.remove(bodies, faces); faces.geometry.dispose(); bodies.dispose(); faces.dispose(); }
    bodies = faces = null;
    while (tableGroup.children.length) { const o = tableGroup.children.pop(); if (o.geometry) o.geometry.dispose(); }
    glows.forEach((g) => { g.on = false; g.mesh.visible = false; });
    P.length = 0; parts.count = 0;
    rings.forEach((r) => { r.on = false; r.mesh.visible = false; });
  }
  function build(noDeal) {
    const g = G(), tiles = g.lv.tiles;
    clearBoard();
    let x0 = 99, x1 = -99, z0 = 99, z1 = -99, zt = 0;
    tiles.forEach((q) => { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x + 2); z0 = Math.min(z0, q.y); z1 = Math.max(z1, q.y + 2); zt = Math.max(zt, q.z); });
    box = { cx: (x0 + x1) / 4 * STEP_X, cz: (z0 + z1) / 4 * STEP_Z, w: (x1 - x0) / 2 * STEP_X, d: (z1 - z0) / 2 * STEP_Z, top: zt * LAYER + TH };
    boardCorners();
    N = tiles.length;
    bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, N);
    const fg = facePlane.clone();
    aCell = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2);
    fg.setAttribute('aCell', aCell);
    faces = new THREE.InstancedMesh(fg, faceMat, N);
    [bodies, faces].forEach((m) => { m.frustumCulled = false; m.setColorAt(0, _c.setRGB(1, 1, 1)); });
    bodies.castShadow = true; bodies.receiveShadow = true; faces.receiveShadow = true;
    scene.add(bodies, faces);
    T = tiles.map((q, i) => tileState(i, q, !!g.on[i]));
    const blank = cellOf(BLANK);
    for (let i = 0; i < N; i++) aCell.setXY(i, blank[0], blank[1]);
    // bàn gỗ
    const tw = box.w + 0.9, td = box.d + 0.9;
    const felt = paint(slab(tw, td, 0.16, 0.42, 0.05, 6), '#1c5b53'); felt.translate(0, -0.16, 0);
    const rim = paint(slab(tw + 0.42, td + 0.42, 0.3, 0.6, 0.08, 6), '#8a5a2e'); rim.translate(0, -0.36, 0);
    const tm = new THREE.Mesh(merge([felt, rim]), feltMat); tm.receiveShadow = true;
    const blob = new THREE.Mesh(new THREE.PlaneGeometry((tw + 0.4) * 1.45, (td + 0.4) * 1.4).rotateX(-Math.PI / 2), blobMat);
    blob.position.y = -0.5; blob.renderOrder = -1;
    tableGroup.add(blob, tm);
    refresh(true);
    // chia quân: rơi xuống theo tầng, từ trên xuống dưới
    if (!noDeal && !reduced) {
      T.forEach((t, i) => {
        if (!t.alive) return;
        const q = tiles[i], delay = (420 + q.z * 150 + q.y * 14 + (i % 5) * 12) / 1000;
        t.s = 0; t.off.y = 3.2; t.rz = -0.14;
        tween(0.55, (k) => { const e = ease.outBack(k); t.s = 0.55 + 0.45 * Math.min(1, e); t.off.y = 3.2 * (1 - ease.outCubic(k)); t.rz = -0.14 * (1 - e); }, delay,
          () => { t.s = 1; t.off.y = 0; t.rz = 0; }, t);
      });
    }
    layout(true);
    dirty = true;
  }

  // ----- Trạng thái mở / bị đè / úp mặt -----
  function refresh(first) {
    const g = G(); if (!g || !bodies) return;
    const on = g.on, lk = g.lv.links, tiles = g.lv.tiles;
    for (let i = 0; i < N; i++) {
      const t = T[i]; if (!t.alive) continue;
      const blk = !M.isFree(i, on, lk), hid = M.isHidden(i, on, lk, tiles);
      t.dimTo = blk ? DIM_BLK : 0;
      if (first) t.dim = t.dimTo;
      const c = hid ? BACK : g.faces[i];
      if (t.hid && !hid && !first && !reduced && !t.lock) flip(i, c, 0, 0.5, 0.35);
      else wantCell(i, c);
      t.hid = hid;
    }
    dirty = true;
  }
  // Lật quân: xoay quanh trục dọc, tới lúc đứng cạnh thì đổi mặt
  function flip(i, c, delay, dur, hop) {
    const t = T[i]; t.lock++; t.next = c;
    let swapped = false;
    tween(dur, (k) => {
      const e = ease.inOut(k);
      t.rz = Math.sin(e * Math.PI) * Math.PI / 2;
      t.hop = Math.sin(e * Math.PI) * hop;
      if (!swapped && k >= 0.5) { swapped = true; t.lock--; setCell(i, t.next); }
    }, delay, () => { t.rz = 0; t.hop = 0; if (!swapped) { t.lock--; setCell(i, t.next); } }, t);
  }
  function updateDim(dt) {
    let moving = false;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 14);
    for (let i = 0; i < N; i++) {
      const t = T[i];
      if (Math.abs(t.dimTo - t.dim) > 0.003) { t.dim += (t.dimTo - t.dim) * k; moving = true; } else t.dim = t.dimTo;
      if (Math.abs(t.liftTo - t.lift) > 0.002) { t.lift += (t.liftTo - t.lift) * Math.min(1, k * 1.3); moving = true; } else t.lift = t.liftTo;
    }
    return moving;
  }

  // ----- Vệt sáng -----
  function glowOn(i, color, dur, hold) {
    const t = T[i]; if (!t) return null;
    const g = glowMesh();
    g.on = true; g.i = i; g.t0 = now(); g.dur = dur || 0; g.hold = hold || 0;
    g.mesh.material.color.set(color); g.mesh.material.opacity = 1; g.mesh.visible = true;
    dirty = true;
    return g;
  }
  function glowOff(g) { if (g) { g.on = false; g.mesh.visible = false; dirty = true; } }
  function updateGlows(t) {
    let active = false;
    glows.forEach((g) => {
      if (!g.on) return;
      const tile = T[g.i];
      if (!tile || !tile.vis) { glowOff(g); return; }
      worldOf(tile, g.mesh.position); g.mesh.position.y += TH / 2 * tile.s + 0.012;
      g.mesh.rotation.set(tile.rx, tile.ry, tile.rz); g.mesh.scale.setScalar(tile.s);
      if (g.dur) {
        const k = (t - g.t0) / g.dur;
        if (k >= 1) { glowOff(g); return; }
        g.mesh.material.opacity = k < g.hold ? 1 : 1 - (k - g.hold) / (1 - g.hold);
      } else g.mesh.material.opacity = 0.75 + 0.25 * Math.sin(t * 5);
      active = true;
    });
    return active;
  }

  // ----- Hạt -----
  function burst(p, k, big) {
    if (reduced) return;
    const cols = opts.colorsOf(k), n = big ? 34 : 22;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 1.4 + Math.random() * (big ? 4.2 : 3), petal = i % 3 === 0;
      if (P.length >= MAXP) P.shift();
      P.push({ p: p.clone(), v: new THREE.Vector3(Math.cos(a) * sp, 2 + Math.random() * 3, Math.sin(a) * sp * 0.8),
        r: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6), vr: new THREE.Vector3(Math.random() * 8 - 4, Math.random() * 8 - 4, Math.random() * 8 - 4),
        s: petal ? 1 + Math.random() * 0.7 : 0.38 + Math.random() * 0.3, t: 0, life: 0.7 + Math.random() * 0.6,
        c: new THREE.Color(petal ? (Math.random() < 0.5 ? '#f7a8c4' : '#ffe3ee') : cols[Math.floor(Math.random() * cols.length)]) });
    }
    const r = ringMesh();
    r.on = true; r.t = 0; r.mesh.position.copy(p); r.mesh.position.y = Math.max(0.05, p.y - 0.4);
    r.mesh.material.color.set(cols[1] || '#fff'); r.mesh.visible = true;
  }
  function updateParts(dt) {
    let active = false;
    if (P.length) {
      let n = 0;
      for (let i = P.length - 1; i >= 0; i--) {
        const q = P[i]; q.t += dt;
        if (q.t >= q.life) { P.splice(i, 1); continue; }
      }
      for (let i = 0; i < P.length; i++) {
        const q = P[i], k = 1 - q.t / q.life;
        q.v.multiplyScalar(1 - dt * 2.2); q.v.y -= 7 * dt;
        q.p.addScaledVector(q.v, dt);
        q.r.x += q.vr.x * dt; q.r.y += q.vr.y * dt; q.r.z += q.vr.z * dt;
        _q.setFromEuler(q.r); _s.setScalar(q.s * Math.min(1, k * 2.2));
        _m.compose(q.p, _q, _s); parts.setMatrixAt(n, _m); parts.setColorAt(n, q.c); n++;
      }
      parts.count = n; parts.instanceMatrix.needsUpdate = true; if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
      active = true;
    } else if (parts.count) { parts.count = 0; active = true; }
    rings.forEach((r) => {
      if (!r.on) return;
      r.t += dt; const k = r.t / 0.45;
      if (k >= 1) { r.on = false; r.mesh.visible = false; return; }
      r.mesh.scale.setScalar(0.3 + 1.6 * ease.outCubic(k)); r.mesh.material.opacity = (1 - k) * 0.85;
      active = true;
    });
    return active;
  }

  // ----- Điểm nổi lên -----
  function screenOf(p) {
    _v.copy(p).project(cam);
    return { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H };
  }
  function ptsLabel(p, pts, mult) {
    if (typeof document === 'undefined') return;
    const s = screenOf(p), el = document.createElement('div');
    el.className = 'pts'; el.innerHTML = '+' + pts + (mult > 1 ? '<small>×' + mult + '</small>' : '');
    el.style.left = s.x + 'px'; el.style.top = (s.y - 10) + 'px';
    host.appendChild(el); setTimeout(() => el.remove(), 950);
  }

  // ----- Chạm -----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(cx, cy) {
    if (!bodies) return -1;
    const r = canvas.getBoundingClientRect();
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    bodies.boundingSphere = null; // quân di chuyển liên tục nên tính lại vùng bao mỗi lần chạm
    const hits = ray.intersectObject(bodies, false);
    for (let k = 0; k < hits.length; k++) {
      const i = hits[k].instanceId;
      if (i != null && T[i] && T[i].alive && T[i].vis) return i;
    }
    return -1;
  }
  function onDown(e) {
    if (dead) return;
    const i = pick(e.clientX, e.clientY);
    if (i >= 0) { e.preventDefault(); opts.onTap(i); return; }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: camT.yaw, pitch: camT.pitch };
    springAt = Infinity;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    camT.yaw = clamp(drag.yaw - (e.clientX - drag.x) * 0.005, -0.62, 0.62);
    camT.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.004, 36 * Math.PI / 180, 84 * Math.PI / 180);
  }
  function onUp(e) { if (drag && e.pointerId === drag.id) { drag = null; springAt = now() + 1.6; } }
  function onLost(e) { e.preventDefault(); if (!dead && opts.onLost) opts.onLost(); }
  if (canvas.addEventListener) {
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('webglcontextlost', onLost);
  }

  // ----- Khung hình -----
  let slowFrames = 0, activeFrames = 0, failed = false;
  function fail(msg) {
    if (failed) return; failed = true;
    if (typeof console !== 'undefined') console.warn('[Ao Sen 3D] ' + msg);
    if (opts.onLost) opts.onLost();
  }
  function frame() {
    if (dead) return;
    const t = now(), dt = Math.min(0.05, t - lastT); lastT = t;
    if (!bodies || (host.hidden)) return;
    let active = runTweens(t);
    active = updateGlows(t) || active;
    active = updateParts(dt) || active;
    active = updateCam(dt) || active;
    active = updateDim(dt) || active;
    if (!active && !dirty) return;
    writeTiles();
    try { renderer.render(scene, cam); } catch (e) { fail(e && e.message || 'render'); return; }
    dirty = false;
    // máy yếu: khung hình chậm liên tục thì hạ độ nét và tắt bóng đổ
    if (active && quality > 0 && !opts.renderer) {
      activeFrames++;
      if (dt > 0.034) slowFrames++;
      if (activeFrames >= 45) {
        if (slowFrames > 30) {
          quality--;
          if (quality <= 1 && renderer.getPixelRatio() > 1) renderer.setPixelRatio(1);
          if (quality <= 0) { sun.castShadow = false; renderer.shadowMap.enabled = false; bodyMat.needsUpdate = faceMat.needsUpdate = feltMat.needsUpdate = true; }
          measure(); dirty = true;
        }
        activeFrames = 0; slowFrames = 0;
      }
    }
  }

  // ----- Các thao tác game gọi -----
  const api = {
    name: '3d',
    build(noDeal) { build(noDeal); },
    layout() { if (bodies) layout(false); },
    refresh(first) { refresh(first); },
    select(i, on) {
      const t = T[i]; if (!t) return;
      t.sel = !!on; t.liftTo = on ? 0.28 : 0;
      if (on) { glowOff(t.glow); t.glow = glowOn(i, '#f4c76b', 0); }
      else { glowOff(t.glow); t.glow = null; }
      dirty = true;
    },
    shake(i) {
      const t = T[i]; if (!t) return;
      tween(0.32, (k) => { t.off.x = Math.sin(k * Math.PI * 4) * 0.08 * (1 - k); }, 0, () => { t.off.x = 0; }, t);
      dirty = true;
    },
    bad(i) { glowOn(i, '#ff6b6b', 0.45, 0.4); api.shake(i); },
    blockers(list) { list.forEach((j) => glowOn(j, '#ff9f43', 0.9, 0.6)); },
    match(a, b, k, pts, mult) {
      const ta = T[a], tb = T[b]; if (!ta || !tb) return;
      cancel(a); cancel(b);
      ta.off.x = tb.off.x = 0; ta.hop = tb.hop = 0; ta.rz = tb.rz = 0; ta.s = tb.s = Math.max(ta.s, 0.6);
      [ta, tb].forEach((t) => { t.alive = false; t.sel = false; t.liftTo = 0; glowOff(t.glow); t.glow = null; t.dimTo = 0; });
      const pa = worldOf(ta), pb = worldOf(tb);
      const m = pa.clone().add(pb).multiplyScalar(0.5);
      m.y = Math.max(pa.y, pb.y) + 1.1;
      const dir = pa.x <= pb.x ? -1 : 1;
      ptsLabel(m, pts, mult);
      if (reduced) { ta.vis = tb.vis = false; dirty = true; return; }
      [[ta, pa, dir], [tb, pb, -dir]].forEach(([t, p0, d]) => {
        const end = m.clone().add(new THREE.Vector3(d * 0.5, 0, 0)).sub(t.base), o0 = t.off.clone().setY(t.off.y + t.lift);
        t.lift = 0;
        tween(0.27, (kk) => {
          const e = ease.inQuad(kk);
          t.off.lerpVectors(o0, end, e); t.s = 1 + 0.12 * e; t.rz = -d * 0.1 * e; t.ry = d * 0.25 * e;
        }, 0, () => {
          tween(0.18, (kk) => { t.s = kk < 0.45 ? lerp(1.12, 1.35, kk / 0.45) : 1.35 * (1 - (kk - 0.45) / 0.55); }, 0, () => { t.vis = false; t.s = 0; }, t);
        }, t);
      });
      tween(0.27, () => {}, 0, () => { burst(m, k, mult >= 3); });
      dirty = true;
    },
    restore(i) {
      const t = T[i]; if (!t) return;
      cancel(i);
      t.alive = true; t.vis = true; t.off.set(0, 0, 0); t.lift = t.liftTo = 0; t.rx = t.ry = t.rz = 0; t.hop = 0; t.hid = false; t.lock = 0;
      t.s = 0;
      tween(0.4, (k) => { t.s = ease.outBack(k); }, 0, () => { t.s = 1; }, t);
      dirty = true;
    },
    shuffle(r) {
      const g = G(), tiles = g.lv.tiles;
      if (r.moved) {
        const old = r.moved.map(([from]) => ({ from, t: T[from], p: worldOf(T[from]) }));
        old.forEach(({ from }) => { T[from] = tileState(from, tiles[from], false); });
        r.moved.forEach(([from, to], j) => {
          const src = old[j].t, nt = tileState(to, tiles[to], true);
          nt.cell = -1; nt.dim = src.dim; nt.hid = src.hid;
          T[to] = nt;
          const o0 = old[j].p.clone().sub(nt.base);
          nt.off.copy(o0);
          tween(0.5, (k) => { nt.off.copy(o0).multiplyScalar(1 - ease.inOut(k)); }, 0, () => { nt.off.set(0, 0, 0); }, nt);
          setCell(to, src.cell >= 0 ? src.cell : BLANK);
        });
      }
      for (let i = 0; i < N; i++) {
        const t = T[i]; if (!t.alive) continue;
        if (reduced) continue;
        flip(i, t.cell, Math.random() * 0.16, 0.5, 0.5);
      }
      dirty = true;
    },
    dimAll() { T.forEach((t) => { if (t.alive) t.dimTo = DIM_LOSE; }); dirty = true; },
    frame,
    destroy() {
      dead = true;
      clearBoard();
      if (canvas.removeEventListener) {
        canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp);
        canvas.removeEventListener('webglcontextlost', onLost);
      }
      try { renderer.dispose(); } catch (e) {}
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
    // cho công cụ kiểm tra
    _debug: { T: () => T, cam, pick, screenOf, worldOf: (i) => worldOf(T[i]), scene, box: () => box, tweens: () => tweens.length, rect: () => rect, size: () => [W, H] }
  };
  return api;
}

if (typeof window !== 'undefined') {
  window.M3D = { create: createView, three: THREE.REVISION };
  try { window.dispatchEvent(new Event('m3d-ready')); } catch (e) {}
}
