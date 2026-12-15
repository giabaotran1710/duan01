// Vật thể xuyên tường - đường hầm 3D vẽ bằng Three.js trên WebGL2.
// Tệp này chỉ lo phần vẽ. Luật, phép kiểm "lọt lỗ", điểm, kỷ lục và HUD vẫn nằm trong
// xuyentuong.html, nên bản 3D và bản canvas 2D cũ chơi y hệt nhau.
// Máy không có WebGL2, hoặc tệp này không tải được, thì game tự dùng bản 2D cũ (thêm ?2d để ép 2D).
//
// Toạ độ: game tính hình trên mặt phẳng, trục y hướng xuống, vật ở độ sâu z = 1, tường từ z = 7,5 tiến lại.
// Ở đây trục y hướng lên, vật nằm ở z = 0, tường ở z = -(zGame - 1) * K, camera đứng ở z dương nhìn vào hầm.
import * as THREE from '../game-bida/vendor/three.module.min.js';

const FLOOR = -1.55, CEIL = 1.95, SIDE = 2.15;   // mặt cắt đường hầm (giống bản 2D)
const K = 2;                                      // một đơn vị độ sâu của game = K đơn vị 3D
const WALL_T = 0.5, WALL_B = 0.045;               // tường dày, mép lỗ bo tròn
const OBJ_D = 0.3, OBJ_B = 0.05;                  // vật dày 0,4 tính cả mép bo
const TUN_NEAR = 6, TUN_FAR = -36;
const CAM = new THREE.Vector3(0, 0.55, 5.0), LOOK = new THREE.Vector3(0, 0.12, -4);
const MAX_TRI = 160, MAX_DOT = 140;

const lerp = (a, b, k) => a + (b - a) * k;

function canvasTex(w, h, draw, srgb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// hình phẳng của game (y xuống) -> mảng Vector2 (y lên)
const v2 = (p) => p.map(([x, y]) => new THREE.Vector2(x, -y));

export function createView(opts) {
  const host = opts.host, SH = opts.SH, ptsOf = opts.ptsOf;
  const nav = navigator;
  const lowEnd = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 3);
  const dpr = window.devicePixelRatio || 1;

  // ----- Renderer -----
  const canvas = document.createElement('canvas');
  canvas.className = 'gl3d';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('webgl2', { antialias: dpr < 2, alpha: false, powerPreference: lowEnd ? 'low-power' : 'default', stencil: false });
  if (!ctx) throw new Error('Không có WebGL2');
  const renderer = new THREE.WebGLRenderer({ canvas, context: ctx });
  renderer.setPixelRatio(Math.min(dpr, lowEnd ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let quality = lowEnd ? 1 : 2;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x10262e);
  scene.fog = new THREE.Fog(0x1c3e48, 11, 42);
  const cam = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
  cam.position.copy(CAM); cam.lookAt(LOOK);

  // ----- Ánh sáng: một đèn hướng có bóng + đèn bầu trời + môi trường cho nhựa bóng -----
  scene.add(new THREE.HemisphereLight(0xd9f1ff, 0x3a5048, 1.35));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
  sun.position.set(1.6, 7.5, 3.2); sun.target.position.set(0, -1.2, -1.6);
  sun.castShadow = true;
  const sm = lowEnd ? 512 : 1024;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 6, bottom: -6, near: 1, far: 24 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const back = new THREE.PointLight(0xffe3b0, 14, 30, 1.6);   // ánh sáng cuối hầm hắt ra
  back.position.set(0, 0.4, -24);
  scene.add(back);
  {
    const pm = new THREE.PMREMGenerator(renderer);
    const es = new THREE.Scene();
    const box = new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x1d4652, side: THREE.BackSide }));
    const end = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ color: 0xffe6b8 }));
    end.position.set(0, 0, -9.5);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    top.position.set(2, 9.5, 3); top.rotation.x = Math.PI / 2;
    es.add(box, end, top);
    const rt = pm.fromScene(es, 0.04);
    scene.environment = rt.texture;
    es.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    pm.dispose();
    var envRT = rt;
  }

  // ----- Đường hầm -----
  const LEN = TUN_NEAR - TUN_FAR, MID = (TUN_NEAR + TUN_FAR) / 2, TW = SIDE * 2, TH = CEIL - FLOOR;
  const owned = [];   // geometry, material, texture để dispose
  const own = (x) => { owned.push(x); return x; };
  const floorTex = own(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#27525d'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 260; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    g.strokeStyle = 'rgba(170,225,235,.32)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
  }));
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, LEN / 1.45); floorTex.anisotropy = 4;
  const wallTex = own(canvasTex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a5a66'); gr.addColorStop(1, '#346a76');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, 4, h);
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(4, 0, 2, h);
  }));
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(LEN / 2.2, 1);
  const floorMat = own(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0, envMapIntensity: 0.35 }));
  const sideMat = own(new THREE.MeshLambertMaterial({ map: wallTex, emissive: 0x0d2a31 }));
  const ceilMat = own(new THREE.MeshLambertMaterial({ color: 0x1d4048, emissive: 0x0a1f25 }));
  const pFloor = own(new THREE.PlaneGeometry(TW, LEN)), pSide = own(new THREE.PlaneGeometry(LEN, TH));
  const floor = new THREE.Mesh(pFloor, floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR, MID); floor.receiveShadow = true;
  const ceil = new THREE.Mesh(pFloor, ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL, MID);
  const left = new THREE.Mesh(pSide, sideMat);
  left.rotation.y = Math.PI / 2; left.position.set(-SIDE, (FLOOR + CEIL) / 2, MID);
  const right = new THREE.Mesh(pSide, sideMat);
  right.rotation.y = -Math.PI / 2; right.position.set(SIDE, (FLOOR + CEIL) / 2, MID);
  scene.add(floor, ceil, left, right);
  // đèn trần: một InstancedMesh cho cả dãy
  {
    const n = 16, g = own(new THREE.BoxGeometry(1.1, 0.05, 0.28)), m = own(new THREE.MeshBasicMaterial({ color: 0xffeac0 }));
    const im = new THREE.InstancedMesh(g, m, n), mx = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { mx.makeTranslation(0, CEIL - 0.02, 3.5 - i * 2.5); im.setMatrixAt(i, mx); }
    scene.add(im);
  }
  // cuối hầm sáng loá
  {
    const t = own(canvasTex(256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * .62);
      gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.35, '#ffe9c2'); gr.addColorStop(1, '#78b9c4');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }));
    const end = new THREE.Mesh(own(new THREE.PlaneGeometry(TW, TH)), own(new THREE.MeshBasicMaterial({ map: t, fog: false })));
    end.position.set(0, (FLOOR + CEIL) / 2, TUN_FAR + 0.01);
    scene.add(end);
  }

  // ----- Tường gỗ có lỗ -----
  const woodTex = own(canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f3dcb0'); gr.addColorStop(1, '#dcb47c');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const y0 = (i + Math.random() * .6) * h / 46;
      g.strokeStyle = `rgba(${130 + (Math.random() * 30 | 0)},${82 + (Math.random() * 20 | 0)},38,${.12 + Math.random() * .16})`;
      g.lineWidth = .8 + Math.random() * 2.2;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) { const y = y0 + 4 * Math.sin(x * .013 + i * 1.7) + 2 * Math.sin(x * .041 + i); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    for (let k = 0; k < 3; k++) {   // mắt gỗ
      const x = Math.random() * w, y = Math.random() * h;
      for (let r = 14; r > 2; r -= 3) { g.strokeStyle = 'rgba(120,70,30,.18)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, r * 2.2, r, 0, 0, Math.PI * 2); g.stroke(); }
    }
  }));
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(0.22, 0.22); woodTex.offset.set(0.5, 0.5); woodTex.anisotropy = 4;
  const woodFace = own(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62, metalness: 0, envMapIntensity: 0.5 }));
  const woodSide = own(new THREE.MeshStandardMaterial({ map: woodTex, color: 0xb07a45, roughness: 0.75, metalness: 0, envMapIntensity: 0.4 }));
  const wallMats = [woodFace, woodSide];
  const wall = new THREE.Mesh(new THREE.BufferGeometry(), wallMats);
  wall.castShadow = wall.receiveShadow = true;
  wall.visible = false;
  scene.add(wall);
  let wallOf = null, wallOpaque = true;
  function buildWall(W) {
    const s = new THREE.Shape(v2([[-SIDE, -CEIL], [SIDE, -CEIL], [SIDE, -FLOOR], [-SIDE, -FLOOR]]));
    s.holes.push(new THREE.Path(v2(W.hole)));
    const g = new THREE.ExtrudeGeometry(s, { depth: WALL_T - 2 * WALL_B, bevelEnabled: true, bevelThickness: WALL_B, bevelSize: WALL_B, bevelOffset: -WALL_B, bevelSegments: 2, curveSegments: 1 });
    g.translate(0, 0, -(WALL_T - WALL_B));   // mặt trước ở z = 0, mặt sau ở z = -WALL_T
    wall.geometry.dispose(); wall.geometry = g; wallOf = W;
  }
  function setWallAlpha(a) {
    const op = a < 0.999;
    if (op === wallOpaque) { wallOpaque = !op; wallMats.forEach((m) => { m.transparent = op; m.depthWrite = !op; m.needsUpdate = true; }); }
    wallMats.forEach((m) => { m.opacity = a; });
    wall.visible = a > 0.01;
  }

  // ----- Vật -----
  const geoCache = new Map(), matCache = new Map();
  function objGeo(o) {
    const key = o.sid + '|' + (o.mir ? 1 : 0) + '|' + o.sc;
    let g = geoCache.get(key);
    if (!g) {
      const s = new THREE.Shape(v2(ptsOf(o)));
      g = new THREE.ExtrudeGeometry(s, { depth: OBJ_D, bevelEnabled: true, bevelThickness: OBJ_B, bevelSize: OBJ_B, bevelOffset: -OBJ_B, bevelSegments: 3, curveSegments: 1 });
      g.translate(0, 0, -OBJ_D / 2);
      g.computeVertexNormals();
      geoCache.set(key, g);
    }
    return g;
  }
  function objMat(o) {
    const col = SH[o.sid].col;
    let m = matCache.get(col);
    if (!m) { m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.28, metalness: 0, envMapIntensity: 1.1, transparent: true }); matCache.set(col, m); }
    return m;
  }
  const obj = new THREE.Mesh(new THREE.BufferGeometry(), woodFace);
  obj.castShadow = true; obj.visible = false;
  scene.add(obj);
  let objOf = null, objOp = 1;

  // dấu "?" khi chưa chọn vật, và bốn vòng cung khi đã khóa góc
  function spriteTex(draw) { return own(canvasTex(256, 256, (g, w, h) => draw(g, w, h))); }
  function drawGhost(g, w) {
    g.clearRect(0, 0, w, w);
    g.setLineDash([16, 14]); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 6;
    g.beginPath(); g.arc(w / 2, w / 2, w * .4, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `800 ${w * .36 | 0}px 'Baloo 2','Be Vietnam Pro',sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', w / 2, w / 2 + 6);
  }
  const ghostTex = spriteTex(drawGhost);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (dead) return; drawGhost(ghostTex.image.getContext('2d'), 256); ghostTex.needsUpdate = true; });
  const ghost = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: ghostTex, transparent: true, depthWrite: false, fog: false })));
  ghost.scale.set(2, 2, 1); ghost.visible = false;
  const lockTex = spriteTex((g, w) => {
    g.strokeStyle = 'rgba(255,181,71,.95)'; g.lineWidth = 9; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.arc(w / 2, w / 2, w * .44, a - .3, a + .3); g.stroke(); }
  });
  const lockMk = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: lockTex, transparent: true, depthTest: false, fog: false })));
  lockMk.scale.set(2.55, 2.55, 1); lockMk.visible = false; lockMk.renderOrder = 5;
  scene.add(ghost, lockMk);

  // ----- Mảnh vỡ và tia sáng (mỗi loại một lần vẽ) -----
  const triPos = new Float32Array(MAX_TRI * 9), triCol = new Float32Array(MAX_TRI * 12), triNrm = new Float32Array(MAX_TRI * 9);
  for (let i = 0; i < MAX_TRI * 3; i++) triNrm[i * 3 + 2] = 1;
  const triGeo = own(new THREE.BufferGeometry());
  triGeo.setAttribute('position', new THREE.BufferAttribute(triPos, 3).setUsage(THREE.DynamicDrawUsage));
  triGeo.setAttribute('color', new THREE.BufferAttribute(triCol, 4).setUsage(THREE.DynamicDrawUsage));
  triGeo.setAttribute('normal', new THREE.BufferAttribute(triNrm, 3));
  const tris = new THREE.Mesh(triGeo, own(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, roughness: 0.35, depthWrite: false })));
  tris.frustumCulled = false; tris.visible = false;
  const dotPos = new Float32Array(MAX_DOT * 3), dotCol = new Float32Array(MAX_DOT * 4);
  const dotGeo = own(new THREE.BufferGeometry());
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3).setUsage(THREE.DynamicDrawUsage));
  dotGeo.setAttribute('color', new THREE.BufferAttribute(dotCol, 4).setUsage(THREE.DynamicDrawUsage));
  const dotTex = own(canvasTex(64, 64, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  }));
  const dots = new THREE.Points(dotGeo, own(new THREE.PointsMaterial({ size: 0.16, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  dots.frustumCulled = false; dots.visible = false;
  scene.add(tris, dots);
  const tmpC = new THREE.Color();
  function writeParts(parts) {
    let nt = 0, nd = 0;
    for (const q of parts) {
      const al = Math.max(0, 1 - q.t / q.life);
      tmpC.set(q.c);
      if (q.tri) {
        if (nt >= MAX_TRI) continue;
        const c = Math.cos(q.rot), s = Math.sin(q.rot), zz = 0.15 + q.t * 1.6;
        for (let k = 0; k < 3; k++) {
          const [x, y] = q.tri[k], o = (nt * 3 + k) * 3, oc = (nt * 3 + k) * 4;
          triPos[o] = q.x + x * c - y * s; triPos[o + 1] = -(q.y + x * s + y * c); triPos[o + 2] = zz;
          triCol[oc] = tmpC.r; triCol[oc + 1] = tmpC.g; triCol[oc + 2] = tmpC.b; triCol[oc + 3] = al;
        }
        nt++;
      } else {
        if (nd >= MAX_DOT) continue;
        dotPos[nd * 3] = q.x; dotPos[nd * 3 + 1] = -q.y; dotPos[nd * 3 + 2] = 0.3;
        dotCol[nd * 4] = tmpC.r * al; dotCol[nd * 4 + 1] = tmpC.g * al; dotCol[nd * 4 + 2] = tmpC.b * al; dotCol[nd * 4 + 3] = al;
        nd++;
      }
    }
    tris.visible = nt > 0; dots.visible = nd > 0;
    if (nt) { triGeo.setDrawRange(0, nt * 3); triGeo.attributes.position.needsUpdate = triGeo.attributes.color.needsUpdate = true; }
    if (nd) { dotGeo.setDrawRange(0, nd); dotGeo.attributes.position.needsUpdate = dotGeo.attributes.color.needsUpdate = true; }
  }

  // ----- Khung hình -----
  let W0 = 0, H0 = 0, dirty = true, dead = false, failed = false, activeFrames = 0, slowFrames = 0, lastT = 0;
  function resize(w, h) {
    if (!w || !h) return;
    W0 = w; H0 = h;
    renderer.setSize(w, h, false);
    const asp = w / h, d = CAM.z;
    // luôn thấy đủ bề ngang đường hầm ở chỗ vật đứng; màn ngang thì giữ đủ bề cao
    const half = Math.max(1.95, 2.3 / asp);
    cam.aspect = asp; cam.fov = 2 * Math.atan(half / d) * 180 / Math.PI;
    cam.updateProjectionMatrix();
    dirty = true;
  }
  function fail(msg) {
    if (failed) return; failed = true;
    try { console.warn('[Xuyên tường 3D] ' + msg); } catch (e) {}
    if (opts.onLost) opts.onLost();
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('mất WebGL'); });

  function render(s) {
    if (dead || failed) return;
    const t = performance.now() / 1000, dt = Math.min(0.05, t - (lastT || t)); lastT = t;
    const busy = !s.paused || s.shake > 0 || s.parts.length > 0;
    if (!busy && !dirty) return;
    const W = s.W;
    // tường
    if (W) {
      if (W !== wallOf) buildWall(W);
      wall.position.z = -(s.z - 1) * K;
      setWallAlpha(s.wallAlpha);
    } else wall.visible = false;
    // vật
    const o = s.showObj ? s.obj : null;
    if (o) {
      if (o !== objOf) { obj.geometry = objGeo(o); obj.material = objMat(o); objOf = o; }
      objOp = s.paused ? objOp : lerp(objOp, s.objAlpha, Math.min(1, dt * 14));
      if (s.instant) objOp = s.objAlpha;
      obj.material.opacity = objOp; obj.material.depthWrite = objOp > 0.98;
      obj.position.set(s.ps.dx, 0, 0);
      obj.rotation.set(0, 0, -s.ps.th);
      obj.visible = true;
    } else { obj.visible = false; objOf = null; }
    ghost.visible = !!(W && s.showObj && !s.obj);
    if (ghost.visible) ghost.position.set(s.ps.dx, 0, 0);
    lockMk.visible = !!(W && s.showObj && s.locked);
    if (lockMk.visible) lockMk.position.set(s.ps.dx, 0, 0.3);
    writeParts(s.parts);
    // rung màn: dời camera
    cam.position.copy(CAM);
    if (s.shake > 0) { const a = s.shake * 0.2; cam.position.x += (Math.random() * 2 - 1) * a; cam.position.y += (Math.random() * 2 - 1) * a; }
    cam.lookAt(LOOK.x + cam.position.x - CAM.x, LOOK.y + cam.position.y - CAM.y, LOOK.z);
    try { renderer.render(scene, cam); } catch (e) { fail(e && e.message || 'render'); return; }
    dirty = false;
    // máy yếu: khung hình chậm liên tục thì hạ độ nét rồi làm bóng cứng hơn
    if (busy && quality > 0) {
      activeFrames++;
      if (dt > 0.034) slowFrames++;
      if (activeFrames >= 60) {
        if (slowFrames > 40) {
          quality--;
          if (renderer.getPixelRatio() > 1) renderer.setPixelRatio(1);
          if (quality <= 0) { renderer.shadowMap.type = THREE.PCFShadowMap; sun.shadow.mapSize.set(512, 512); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
          resize(W0, H0);
        }
        activeFrames = 0; slowFrames = 0;
      }
    }
  }
  function destroy() {
    if (dead) return; dead = true;
    wall.geometry.dispose();
    geoCache.forEach((g) => g.dispose()); geoCache.clear();
    matCache.forEach((m) => m.dispose()); matCache.clear();
    owned.forEach((x) => { try { x.dispose(); } catch (e) {} });
    envRT.dispose();
    try { renderer.dispose(); } catch (e) {}
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }

  host.insertBefore(canvas, opts.before || null);
  return { name: '3d', canvas, resize, render, destroy, invalidate() { dirty = true; } };
}

window.XT3D = { create: createView, three: THREE.REVISION };
try { window.dispatchEvent(new Event('xt3d-ready')); } catch (e) {}
