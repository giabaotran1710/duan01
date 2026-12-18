// Phá gạch - sân chơi 3D vẽ bằng Three.js trên WebGL2.
// Tệp này chỉ lo phần vẽ. Luật, vật lý bóng, điểm, đợt gạch và vật phẩm vẫn chạy trong
// phagach.html trên toạ độ 2D cũ (điểm ảnh của khung chơi), nên bản 3D và bản 2D chơi y hệt nhau.
// Mỗi khung hình game gọi frame(); tệp này đọc trạng thái rồi vẽ, không tự chạy vòng rAF riêng.
// Máy không có WebGL2, hoặc tệp này không tải được, thì game tự dùng bản canvas 2D cũ.
//
// Three.js dùng chung bản đã có sẵn trong repo (game/game-bida/vendor) để chơi offline.
import * as THREE from '../game-bida/vendor/three.module.min.js';

// ===== Kích thước (đơn vị thế giới: bề ngang sân = 10) =====
const FIELD_W = 10;
const BRICK_H = 0.5, BOSS_H = 0.7, PADDLE_H = 0.38;
const RAIL_W = 0.34, RAIL_H = 0.55;
const TILT = 0.42;           // góc nghiêng camera so với nhìn thẳng xuống (rad)
const FOV = 30;
const STRETCH = 1.2;         // màn dọc: giãn dọc tối đa để sân lấp khung
const MAX_SHARD = 200, MAX_DUST = 160, MAX_BALL = 96, TRAIL_N = 7, MAX_TRAIL = 520, MAX_TOKEN = 8;
const CLAYS = ['#b8492b', '#a9442a', '#c05a35', '#9e3f28'];
const TOKEN_KIND = { plus: 0, x3: 1, size: 2, slow: 3 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function roundedShape(w, d, r) {
  const x = -w / 2, y = -d / 2, s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
// Khối bo cạnh, đáy ở y = 0, đỉnh ở y = h, tâm ở giữa theo x và z
function slab(w, d, h, r, bev) {
  r = Math.min(r, w / 2 - 0.01, d / 2 - 0.01);
  bev = Math.min(bev, r * 0.9, h / 3);
  const shape = roundedShape(w - 2 * bev, d - 2 * bev, Math.max(0.005, r - bev));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.005, h - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev,
    bevelSegments: 2, curveSegments: 3
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bev, 0);
  g.computeVertexNormals();
  return g;
}
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function seeded(seed) { let t = seed * 9301 + 49297; return () => { t = (t * 9301 + 49297) % 233280; return t / 233280; }; }
function tex(c, repeat) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}

// ----- Ảnh vẽ bằng mã -----
function hazardCanvas() {
  const c = mkCanvas(128, 32), g = c.getContext('2d');
  g.fillStyle = '#f5b800'; g.fillRect(0, 0, 128, 32);
  g.fillStyle = '#16181b';
  for (let i = -32; i < 160; i += 32) {
    g.beginPath(); g.moveTo(i, 32); g.lineTo(i + 16, 32); g.lineTo(i + 48, 0); g.lineTo(i + 32, 0); g.closePath(); g.fill();
  }
  return c;
}
function clayCanvas() {
  const c = mkCanvas(128, 128), g = c.getContext('2d'), r = seeded(11);
  g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1400; i++) {
    const v = 200 + Math.floor(r() * 55);
    g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * 128, r() * 128, 2, 2);
  }
  g.fillStyle = 'rgba(70,40,30,.55)';
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * 128, r() * 128, 0.8 + r() * 1.3, 0, Math.PI * 2); g.fill(); }
  return c;
}
function concreteCanvas(aspect) {
  const w = 512, h = Math.round(clamp(512 * aspect, 256, 1024));
  const c = mkCanvas(w, h), g = c.getContext('2d'), r = seeded(7);
  const base = g.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#83878c'); base.addColorStop(1, '#6a6e73');
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 40; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)';
    g.fillRect(r() * w, r() * h, 1.5, 1.5);
  }
  const pw = w / 2, ph = Math.max(110, h / 5);
  g.lineWidth = 2;
  for (let y = 0; y < h; y += ph) {
    for (let x = 0; x < w; x += pw) {
      g.strokeStyle = 'rgba(0,0,0,.2)'; g.strokeRect(x + 1, y + 1, pw, ph);
      for (const [tx, ty] of [[0.25, 0.3], [0.75, 0.3], [0.25, 0.75], [0.75, 0.75]]) {
        g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + pw * tx, y + ph * ty, 4, 0, Math.PI * 2); g.fill();
      }
    }
  }
  // vết loang
  for (let i = 0; i < 6; i++) {
    const x = r() * w, y = r() * h, rad = 40 + r() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(40,36,30,.16)'); gr.addColorStop(1, 'rgba(40,36,30,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return c;
}
function glowCanvas() {
  const c = mkCanvas(64, 64), g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,220,160,.55)');
  gr.addColorStop(0.6, 'rgba(255,150,60,.15)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return c;
}
function zoneCanvas() {
  const c = mkCanvas(4, 64), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(245,184,0,0)'); gr.addColorStop(1, 'rgba(245,184,0,.35)');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
  return c;
}
// Biển báo tròn công trường, mặt trên của đồng xu vật phẩm
function tokenCanvas(kind) {
  const S = 128, c = mkCanvas(S, S), g = c.getContext('2d'), x = S / 2, y = S / 2, R = 60, r = 50;
  const fill = ['#2f9e44', '#e8590c', '#5f3dc4', '#1c7ed6'][kind];
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill();
  g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#16181b'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, R - 1, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.strokeStyle = '#fff';
  if (kind === 0) { const t = 13, l = 31; g.fillRect(x - l, y - t / 2, l * 2, t); g.fillRect(x - t / 2, y - l, t, l * 2); }
  else if (kind === 1) { g.font = "bold 52px 'Saira Stencil One','Saira Condensed',system-ui,sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('×3', x, y + 3); }
  else if (kind === 2) {
    g.beginPath(); g.arc(x, y, r * 0.42, 0, Math.PI * 2); g.fill(); g.lineWidth = 7;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * r * 0.58, y - r * 0.5); g.lineTo(x + s * r * 0.84, y); g.lineTo(x + s * r * 0.58, y + r * 0.5); g.stroke(); }
  } else {
    g.lineWidth = 7; g.beginPath(); g.arc(x, y, r * 0.56, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - r * 0.38); g.moveTo(x, y); g.lineTo(x + r * 0.3, y + r * 0.14); g.stroke();
  }
  // vệt bóng loáng
  const sh = g.createLinearGradient(0, 0, S, S);
  sh.addColorStop(0, 'rgba(255,255,255,.35)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.fillStyle = sh; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill();
  return c;
}

/**
 * opts.host    : canvas 2D của game (dùng làm lớp chữ + nhận chạm), canvas 3D đặt ngay dưới nó
 * opts.get()   : trả về { W, H, state, balls, paddle, particles, shake, dangerY }
 * opts.reduced : giảm chuyển động
 * opts.onLost  : gọi khi mất WebGL giữa chừng
 */
export function createView(opts) {
  const host = opts.host, get = opts.get, reduced = !!opts.reduced;
  const nav = navigator;
  const lowEnd = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 3);
  const dpr = window.devicePixelRatio || 1;

  // ----- Renderer -----
  const canvas = document.createElement('canvas');
  canvas.id = 'game3d';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;z-index:0;pointer-events:none;border-radius:4px;display:block';
  const gl = canvas.getContext('webgl2', { antialias: dpr < 2, alpha: false, powerPreference: lowEnd ? 'low-power' : 'default', stencil: false });
  if (!gl) throw new Error('Không có WebGL2');
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
  renderer.setPixelRatio(Math.min(dpr, lowEnd ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.parentNode.insertBefore(canvas, host);

  let dead = false, failed = false, quality = lowEnd ? 1 : 2;
  function fail(msg) {
    if (failed) return; failed = true;
    console.warn('[Phá gạch 3D] ' + msg);
    if (opts.onLost) opts.onLost();
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('Mất WebGL'); });

  // ----- Cảnh, ánh sáng -----
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#202327');
  scene.fog = new THREE.Fog('#202327', 30, 70);
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  const hemi = new THREE.HemisphereLight(0xfff1dc, 0x3a3f46, 0.7);
  const sun = new THREE.DirectionalLight(0xffe7c4, 2.4);
  sun.castShadow = true;
  const sm = lowEnd ? 1024 : 2048;
  sun.shadow.mapSize.set(sm, sm);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  const fill = new THREE.DirectionalLight(0xbcd8ff, 0.35);
  const ballLight = new THREE.PointLight(0xffa860, 0, 5, 2);
  scene.add(hemi, sun, sun.target, fill, ballLight);

  // môi trường: phòng tối có vài tấm đèn, cho kim loại và đồng xu có ánh phản chiếu
  const pmrem = new THREE.PMREMGenerator(renderer);
  {
    const env = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.SphereGeometry(20, 16, 8), new THREE.MeshBasicMaterial({ color: 0x3a3d42, side: THREE.BackSide }));
    env.add(room);
    const panel = (c, x, y, z, w, h) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    };
    panel(new THREE.Color(4, 3.6, 3), 0, 12, 4, 14, 6);
    panel(new THREE.Color(1.4, 1.6, 2), -12, 4, 0, 6, 8);
    panel(new THREE.Color(2, 1.6, 1.2), 10, 5, 8, 6, 6);
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    env.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }
  pmrem.dispose();

  // ----- Vật liệu, ảnh dùng chung -----
  const disposables = [];
  const keep = (x) => { disposables.push(x); return x; };
  const hazardTex = keep(tex(hazardCanvas(), true));
  const clayTex = keep(tex(clayCanvas(), true));
  const glowTex = keep(tex(glowCanvas()));
  const zoneTex = keep(tex(zoneCanvas()));
  let floorTex = null;

  const floorMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 }));
  const groundMat = keep(new THREE.MeshStandardMaterial({ color: 0x2c2f33, roughness: 1 }));
  const railMat = keep(new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.55, metalness: 0.5 }));
  const railTopMat = keep(new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.5, metalness: 0.2, map: null }));
  const brickMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, map: clayTex, roughness: 0.82, metalness: 0 }));
  const bossMat = keep(new THREE.MeshStandardMaterial({ color: 0x4a5057, roughness: 0.38, metalness: 0.75, emissive: 0xffe0a0, emissiveIntensity: 0 }));
  const hazardMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, map: hazardTex, roughness: 0.6, metalness: 0.2 }));
  const paddleMat = keep(new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.35, metalness: 0.45 }));
  const paddleCapMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, map: hazardTex, roughness: 0.5, metalness: 0.3 }));
  const stripMat = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.1, 0.5), toneMapped: false }));
  const ballMat = keep(new THREE.MeshStandardMaterial({ color: 0xcfd5da, roughness: 0.2, metalness: 0.9, emissive: 0xff8a2a, emissiveIntensity: 0.55 }));
  const trailMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const haloMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff, map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const shardMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, map: clayTex, roughness: 0.85 }));
  const dustMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }));
  const tapeMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, map: hazardTex, roughness: 0.6, emissive: 0x3a2a00 }));
  const zoneMat = keep(new THREE.MeshBasicMaterial({ map: zoneTex, transparent: true, depthWrite: false }));
  const coneMat = keep(new THREE.MeshStandardMaterial({ color: 0xff6a1a, roughness: 0.55 }));
  const coneBandMat = keep(new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4 }));
  const tokenSide = keep(new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.3, metalness: 0.6 }));
  const tokenMats = [0, 1, 2, 3].map((k) => {
    const t = keep(tex(tokenCanvas(k)));
    const top = keep(new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 }));
    return [tokenSide, top, tokenSide];
  });

  const unitSphere = keep(new THREE.SphereGeometry(1, 24, 16));
  const lowSphere = keep(new THREE.IcosahedronGeometry(1, 1));
  const quad = keep(new THREE.PlaneGeometry(1, 1));
  const shardGeo = keep(new THREE.DodecahedronGeometry(1, 0));
  const dustGeo = keep(new THREE.BoxGeometry(1, 0.8, 1));
  const tokenGeo = keep(new THREE.CylinderGeometry(1, 1, 0.14, 28));

  // ----- Các vật dựng lại theo kích thước sân -----
  const world = new THREE.Group(); scene.add(world);
  let W = 0, H = 0, s = 1, D = 1, hw = 5, hd = 1;
  let sized = [];           // geometry phụ thuộc kích thước, dispose khi đổi
  let floor, ground, rails = [], tape, zone, cones = [];
  let brickGeo = null, bw0 = 1, bh0 = 1;
  let paddleBody, paddleCaps = [], paddleStrip, paddleGroup = new THREE.Group(), paddleBuiltW = 0;
  scene.add(paddleGroup);
  let bossGroup = new THREE.Group(), bossBody = null, bossCaps = [], bossKey = '';
  scene.add(bossGroup);

  const wx = (x) => (x - W / 2) * s;
  const wz = (y) => (y - H / 2) * s;

  function clearSized() {
    sized.forEach((g) => g.dispose()); sized = [];
    while (world.children.length) world.remove(world.children[0]);
    rails = []; cones = [];
  }
  function sg(g) { sized.push(g); return g; }

  function buildField() {
    clearSized();
    if (floorTex) floorTex.dispose();
    floorTex = tex(concreteCanvas(H / W));
    floorMat.map = floorTex; floorMat.needsUpdate = true;
    floor = new THREE.Mesh(sg(new THREE.PlaneGeometry(FIELD_W, D)), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; world.add(floor);
    ground = new THREE.Mesh(sg(new THREE.PlaneGeometry(80, 80)), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; world.add(ground);
    // gờ thép hai bên và phía xa
    const sideGeo = sg(slab(RAIL_W, D + RAIL_W * 2, RAIL_H, 0.08, 0.04));
    const topGeo = sg(slab(FIELD_W + RAIL_W * 2, RAIL_W, RAIL_H, 0.08, 0.04));
    const lipGeo = sg(new THREE.BoxGeometry(0.06, 0.04, D));
    for (const sx of [-1, 1]) {
      const m = new THREE.Mesh(sideGeo, railMat); m.position.set(sx * (hw + RAIL_W / 2), 0, 0);
      m.castShadow = m.receiveShadow = true; world.add(m); rails.push(m);
      const lip = new THREE.Mesh(lipGeo, railTopMat); lip.position.set(sx * (hw + 0.05), RAIL_H + 0.01, 0); world.add(lip);
    }
    const tm = new THREE.Mesh(topGeo, railMat); tm.position.set(0, 0, -hd - RAIL_W / 2);
    tm.castShadow = tm.receiveShadow = true; world.add(tm);
    // băng cảnh báo trên sàn ở vạch nguy hiểm, hai cọc nón giao thông giữ băng
    const tapeD = 9 * s;
    const tg = sg(new THREE.PlaneGeometry(FIELD_W, tapeD));
    const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * FIELD_W / (tapeD * 4));
    tape = new THREE.Mesh(tg, tapeMat); tape.rotation.x = -Math.PI / 2; tape.receiveShadow = true; world.add(tape);
    zone = new THREE.Mesh(sg(new THREE.PlaneGeometry(FIELD_W, 30 * s)), zoneMat); zone.rotation.x = -Math.PI / 2; world.add(zone);
    const coneGeo = sg(new THREE.ConeGeometry(0.22, 0.6, 16)), bandGeo = sg(new THREE.CylinderGeometry(0.135, 0.165, 0.11, 16));
    const baseGeo = sg(new THREE.BoxGeometry(0.5, 0.06, 0.5));
    for (const sx of [-1, 1]) {
      const g = new THREE.Group();
      const c = new THREE.Mesh(coneGeo, coneMat); c.position.y = 0.36; c.castShadow = true;
      const b = new THREE.Mesh(bandGeo, coneBandMat); b.position.y = 0.36;
      const base = new THREE.Mesh(baseGeo, coneMat); base.position.y = 0.03; base.castShadow = true;
      g.add(c, b, base); g.position.x = sx * (hw + RAIL_W / 2); g.position.y = RAIL_H; world.add(g); cones.push(g);
    }
    // ánh sáng mặt trời phủ cả sân
    const ext = Math.max(hw, hd) + 1.5;
    sun.position.set(-hw * 0.7, 14, hd * 0.6 + 4); sun.target.position.set(0, 0, 0);
    const sc = sun.shadow.camera;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix();
    fill.position.set(hw, 6, -hd);
  }

  function buildBrickGeo() {
    if (brickGeo) brickGeo.dispose();
    const bw = Math.max(34, W / 7 - 10), bh = Math.max(24, Math.min(42, H * 0.045));
    bw0 = bw; bh0 = bh;
    brickGeo = slab(bw * s, bh * s, BRICK_H, 0.09, 0.05);
    if (bricks) bricks.geometry = brickGeo;
  }

  function buildPaddle(pw, ph) {
    paddleGroup.clear();
    [paddleBody, paddleStrip].forEach((m) => { if (m) m.geometry.dispose(); });
    paddleCaps.forEach((m) => m.geometry.dispose()); paddleCaps = [];
    const w = pw * s, d = Math.max(ph, 12) * s * 1.25;
    paddleBody = new THREE.Mesh(slab(w, d, PADDLE_H, 0.12, 0.05), paddleMat);
    paddleBody.castShadow = paddleBody.receiveShadow = true;
    paddleGroup.add(paddleBody);
    const capW = Math.min(18, pw * 0.14) * s;
    for (const sx of [-1, 1]) {
      const g = new THREE.BoxGeometry(capW, 0.02, d * 0.74);
      const m = new THREE.Mesh(g, paddleCapMat); m.position.set(sx * (w / 2 - capW / 2 - 0.06), PADDLE_H + 0.005, 0);
      paddleGroup.add(m); paddleCaps.push(m);
    }
    // dải đèn phía trước dầm (phía người chơi)
    paddleStrip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.05, 0.02), stripMat);
    paddleStrip.position.set(0, PADDLE_H * 0.5, d / 2 + 0.005);
    paddleGroup.add(paddleStrip);
    paddleBuiltW = pw;
  }

  function buildBoss(b) {
    const key = Math.round(b.w) + 'x' + Math.round(b.h) + 'x' + W;
    if (key === bossKey) return;
    bossKey = key;
    bossGroup.clear();
    if (bossBody) bossBody.geometry.dispose();
    bossCaps.forEach((m) => m.geometry.dispose()); bossCaps = [];
    const w = b.w * s, d = b.h * s;
    bossBody = new THREE.Mesh(slab(w, d, BOSS_H, 0.12, 0.06), bossMat);
    bossBody.castShadow = bossBody.receiveShadow = true; bossGroup.add(bossBody);
    const band = Math.min(26, b.w * 0.12) * s;
    for (const sx of [-1, 1]) {
      const g = new THREE.BoxGeometry(band, BOSS_H * 0.98, d * 0.84);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.4);
      const m = new THREE.Mesh(g, hazardMat); m.position.set(sx * (w / 2 - band / 2 - 0.09), BOSS_H * 0.5 + 0.01, 0);
      m.castShadow = true; bossGroup.add(m); bossCaps.push(m);
    }
    // đinh tán
    const rivet = new THREE.SphereGeometry(0.045, 8, 6); bossCaps.push({ geometry: rivet });
    for (let i = 0; i < 2; i++) for (const zz of [-1, 1]) {
      const m = new THREE.Mesh(rivet, railTopMat);
      m.position.set(-w / 2 + band + 0.25 + i * (w - 2 * band - 0.5), BOSS_H, zz * (d / 2 - 0.12)); bossGroup.add(m);
    }
  }

  // ----- Vật thể theo trạng thái -----
  let brickCap = 96;
  let bricks = null;
  function makeBricks(cap) {
    if (bricks) { scene.remove(bricks); bricks.dispose(); }
    brickCap = cap;
    bricks = new THREE.InstancedMesh(brickGeo || new THREE.BoxGeometry(1, 1, 1), brickMat, cap);
    bricks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    bricks.setColorAt(0, new THREE.Color());
    bricks.castShadow = bricks.receiveShadow = true;
    bricks.frustumCulled = false;
    bricks.count = 0;
    scene.add(bricks);
  }

  const balls = new THREE.InstancedMesh(unitSphere, ballMat, MAX_BALL);
  balls.castShadow = true; balls.frustumCulled = false; balls.count = 0;
  const halos = new THREE.InstancedMesh(quad, haloMat, MAX_BALL);
  halos.frustumCulled = false; halos.count = 0; halos.renderOrder = 3;
  const trails = new THREE.InstancedMesh(lowSphere, trailMat, MAX_TRAIL);
  trails.frustumCulled = false; trails.count = 0; trails.renderOrder = 2;
  trails.setColorAt(0, new THREE.Color());
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, MAX_SHARD);
  shards.castShadow = true; shards.frustumCulled = false; shards.count = 0;
  shards.setColorAt(0, new THREE.Color());
  const dust = new THREE.InstancedMesh(dustGeo, dustMat, MAX_DUST);
  dust.frustumCulled = false; dust.count = 0;
  dust.setColorAt(0, new THREE.Color());
  [balls, halos, trails, shards, dust].forEach((m) => { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); });
  const tokens = [];
  for (let i = 0; i < MAX_TOKEN; i++) {
    const m = new THREE.Mesh(tokenGeo, tokenMats[0]); m.castShadow = true; m.visible = false; scene.add(m); tokens.push(m);
  }

  // mảnh vỡ: vòng đệm cố định, đầy thì ghi đè mảnh cũ nhất
  const SH = [];
  for (let i = 0; i < MAX_SHARD; i++) SH.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), sc: new THREE.Vector3(), life: 0, max: 1, c: new THREE.Color() });
  let shHead = 0;
  function spawnShards(cx, cz, w, d, h, n, colors, big) {
    for (let i = 0; i < n; i++) {
      const o = SH[shHead]; shHead = (shHead + 1) % MAX_SHARD;
      o.on = true;
      o.p.set(cx + (Math.random() - 0.5) * w * 0.8, h * (0.3 + Math.random() * 0.6), cz + (Math.random() - 0.5) * d * 0.8);
      const ang = Math.random() * Math.PI * 2, sp = (big ? 3 : 2) + Math.random() * 3.5;
      o.v.set(Math.cos(ang) * sp + (o.p.x - cx) * 2, 3 + Math.random() * 4.5, Math.sin(ang) * sp * 0.8 + (o.p.z - cz) * 2);
      o.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      o.w.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16);
      const k = (big ? 0.14 : 0.1) + Math.random() * (big ? 0.14 : 0.1);
      o.sc.set(k * (0.8 + Math.random() * 0.6), k * (0.5 + Math.random() * 0.5), k * (0.8 + Math.random() * 0.6));
      o.max = o.life = 0.9 + Math.random() * 0.6;
      o.c.set(colors[i % colors.length]);
    }
  }

  // ----- Camera vừa khít sân -----
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
  const camBase = new THREE.Vector3(), camTarget = new THREE.Vector3();
  const dir = new THREE.Vector3(0, -Math.cos(TILT), -Math.sin(TILT));
  function fitCamera() {
    cam.aspect = W / H; cam.fov = FOV; cam.updateProjectionMatrix();
    const ex = hw + RAIL_W, ez = hd + RAIL_W;
    const pts = [];
    for (const x of [-ex, ex]) for (const z of [-ez, ez]) for (const y of [0, RAIL_H]) pts.push(new THREE.Vector3(x, y, z));
    let tz = 0, dist = 20;
    const place = (d) => {
      camTarget.set(0, 0, tz);
      cam.position.copy(camTarget).addScaledVector(dir, -d);
      cam.lookAt(camTarget); cam.updateMatrixWorld();
    };
    const extent = () => {
      let mx = 0, minY = 9, maxY = -9;
      for (const p of pts) { tmpV.copy(p).project(cam); mx = Math.max(mx, Math.abs(tmpV.x)); minY = Math.min(minY, tmpV.y); maxY = Math.max(maxY, tmpV.y); }
      return { mx, minY, maxY };
    };
    for (let it = 0; it < 5; it++) {
      let lo = 2, hi = 200;
      for (let k = 0; k < 28; k++) {
        const mid = (lo + hi) / 2; place(mid);
        const e = extent();
        if (Math.max(e.mx, e.maxY, -e.minY) > 0.985) lo = mid; else hi = mid;
      }
      dist = hi; place(dist);
      const e = extent();
      tz -= (e.maxY + e.minY) * 0.5 * D * 0.6;
    }
    place(dist);
    // Màn dọc: sân nhìn nghiêng bị thu ngắn theo chiều dọc nên chừa khoảng trống phía trên.
    // Giãn nhẹ hình chiếu theo chiều dọc (tối đa STRETCH lần) rồi đẩy sân sát mép trên khung.
    const e = extent(), half = (e.maxY - e.minY) / 2;
    const ky = clamp(0.985 / Math.max(half, 0.01), 1, STRETCH);
    const m = cam.projectionMatrix.elements;
    m[5] *= ky;
    m[9] -= 0.985 - e.maxY * ky; // dời cả hình lên để mép trên sân chạm 0.985 (ndc.y = m5·y/(-z) - m9)
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    camBase.copy(cam.position);
  }

  // ----- Kích thước -----
  function layout() {
    canvas.style.left = (host.offsetLeft + host.clientLeft) + 'px';
    canvas.style.top = (host.offsetTop + host.clientTop) + 'px';
    canvas.style.width = host.clientWidth + 'px';
    canvas.style.height = host.clientHeight + 'px';
  }
  function resize(nW, nH) {
    layout();
    if (nW === W && nH === H) return;
    W = nW; H = nH; s = FIELD_W / W; D = H * s; hw = FIELD_W / 2; hd = D / 2;
    renderer.setSize(W, H, false);
    buildField();
    buildBrickGeo();
    bossKey = '';
    paddleBuiltW = 0;
    fitCamera();
  }

  // ----- Mỗi khung hình -----
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S3 = new THREE.Vector3(), C = new THREE.Color(), C2 = new THREE.Color();
  const E = new THREE.Euler();
  const FLASH = new THREE.Color('#fff0dc');
  const DARK = new THREE.Color('#1e0e08');
  const WARM = new THREE.Color('#ffb066');
  let prevSet = new Set(), curSet = new Set();
  const lastPos = new WeakMap();
  const trailHist = new WeakMap();
  let lastT = performance.now(), slowFrames = 0, activeFrames = 0;

  function writeBricks(st, t) {
    let n = 0, boss = null;
    curSet.clear();
    let need = 0;
    for (const b of st.bricks) if (!b.boss) need++;
    if (need > brickCap) makeBricks(Math.max(need, brickCap * 2));
    for (const b of st.bricks) {
      curSet.add(b);
      const y = b.drawY ?? b.y;
      if (b.boss) { boss = b; lastPos.set(b, [b.x, y, b.w, b.h, 1]); continue; }
      if (b._seed === undefined) b._seed = Math.floor(Math.random() * 997) + 1;
      const ratio = clamp(b.hp / b.maxHp, 0, 1), fl = b.hitFlash || 0;
      P.set(wx(b.x + b.w / 2), 0, wz(y + b.h / 2));
      E.set(0, ((b._seed % 7) - 3) * 0.006, 0); Q.setFromEuler(E);
      S3.set((b.w / bw0) * (1 + fl * 0.06), 1 - fl * 0.18, (b.h / bh0) * (1 + fl * 0.06));
      M4.compose(P, Q, S3); bricks.setMatrixAt(n, M4);
      C.set(CLAYS[b._seed % CLAYS.length]).lerp(DARK, (1 - ratio) * 0.38).lerp(FLASH, fl * 0.55);
      bricks.setColorAt(n, C);
      lastPos.set(b, [b.x, y, b.w, b.h, 0, b._seed]);
      n++;
    }
    bricks.count = n;
    bricks.instanceMatrix.needsUpdate = true;
    if (bricks.instanceColor) bricks.instanceColor.needsUpdate = true;

    if (boss) {
      buildBoss(boss);
      const y = boss.drawY ?? boss.y;
      bossGroup.visible = true;
      bossGroup.position.set(wx(boss.x + boss.w / 2), 0, wz(y + boss.h / 2));
      const fl = boss.hitFlash || 0;
      bossGroup.scale.set(1 + fl * 0.03, 1 - fl * 0.1, 1 + fl * 0.03);
      bossMat.emissiveIntensity = fl * 0.6;
    } else bossGroup.visible = false;

    // gạch vừa biến mất vì bị phá: vỡ thành mảnh
    for (const b of prevSet) {
      if (curSet.has(b) || !b.dead) continue;
      const lp = lastPos.get(b); if (!lp) continue;
      const cx = wx(lp[0] + lp[2] / 2), cz = wz(lp[1] + lp[3] / 2), w = lp[2] * s, d = lp[3] * s;
      if (lp[4]) spawnShards(cx, cz, w, d, BOSS_H, reduced ? 10 : 30, ['#4a5057', '#5d646b', '#f5b800', '#16181b'], true);
      else {
        const c = CLAYS[lp[5] % CLAYS.length];
        spawnShards(cx, cz, w, d, BRICK_H, reduced ? 4 : 11, [c, c, '#d9d2c3', '#8e3a22'], false);
      }
    }
    const tmp = prevSet; prevSet = curSet; curSet = tmp;
  }

  function writeShards(dt) {
    let n = 0;
    for (const o of SH) {
      if (!o.on) continue;
      o.life -= dt;
      if (o.life <= 0) { o.on = false; continue; }
      o.v.y -= 22 * dt;
      o.p.addScaledVector(o.v, dt);
      const floorY = o.sc.y;
      if (o.p.y < floorY) {
        o.p.y = floorY;
        if (o.v.y < 0) o.v.y *= -0.32;
        o.v.x *= 0.55; o.v.z *= 0.55; o.w.multiplyScalar(0.6);
      }
      o.r.x += o.w.x * dt; o.r.y += o.w.y * dt; o.r.z += o.w.z * dt;
      const k = Math.min(1, o.life / 0.3);
      Q.setFromEuler(o.r); S3.copy(o.sc).multiplyScalar(k);
      M4.compose(o.p, Q, S3); shards.setMatrixAt(n, M4); shards.setColorAt(n, o.c);
      n++;
    }
    shards.count = n;
    shards.instanceMatrix.needsUpdate = true;
    if (shards.instanceColor) shards.instanceColor.needsUpdate = true;
  }

  const DUSTC = [new THREE.Color('#d8cfbf'), new THREE.Color('#a9442a'), new THREE.Color('#8c8478')];
  function writeDust(parts) {
    let n = 0;
    Q.identity();
    for (let i = 0; i < parts.length && n < MAX_DUST; i++) {
      const p = parts[i], k = clamp(p.life / 0.5, 0, 1), sz = p.size * 1.6 * s * (0.4 + 0.6 * k);
      P.set(wx(p.x), 0.08 + k * 0.7, wz(p.y));
      S3.set(sz, sz, sz);
      M4.compose(P, Q, S3); dust.setMatrixAt(n, M4); dust.setColorAt(n, DUSTC[i % 3]);
      n++;
    }
    dust.count = n;
    dust.instanceMatrix.needsUpdate = true;
    if (dust.instanceColor) dust.instanceColor.needsUpdate = true;
  }

  function writeBalls(list) {
    let n = 0, tn = 0;
    const qc = cam.quaternion;
    for (let i = 0; i < list.length && n < MAX_BALL; i++) {
      const b = list[i], r = b.r * s;
      P.set(wx(b.x), r, wz(b.y));
      Q.identity(); S3.set(r, r, r);
      M4.compose(P, Q, S3); balls.setMatrixAt(n, M4);
      S3.set(r * 7, r * 7, 1);
      M4.compose(P, qc, S3); halos.setMatrixAt(n, M4);
      if (n === 0) { ballLight.position.set(P.x, r + 0.5, P.z); }
      // vệt sáng: lịch sử vị trí, nội suy thêm điểm giữa để không bị đứt khi bóng nhanh
      let h = trailHist.get(b);
      if (!h) { h = { a: new Float32Array(TRAIL_N * 2), i: 0 }; for (let k = 0; k < TRAIL_N; k++) { h.a[k * 2] = P.x; h.a[k * 2 + 1] = P.z; } trailHist.set(b, h); }
      h.i = (h.i + 1) % TRAIL_N; h.a[h.i * 2] = P.x; h.a[h.i * 2 + 1] = P.z;
      if (!reduced) {
        let px = P.x, pz = P.z;
        for (let k = 1; k < TRAIL_N && tn < MAX_TRAIL - 2; k++) {
          const j = ((h.i - k) % TRAIL_N + TRAIL_N) % TRAIL_N, qx = h.a[j * 2], qz = h.a[j * 2 + 1];
          for (let m = 0; m < 2; m++) {
            const f = (k - 1 + (m + 1) / 2) / TRAIL_N, a = 1 - f;
            tmpV.set(px + (qx - px) * (m + 1) / 2, r, pz + (qz - pz) * (m + 1) / 2);
            const rr = r * (0.95 * a + 0.1);
            S3.set(rr, rr, rr); Q.identity();
            M4.compose(tmpV, Q, S3); trails.setMatrixAt(tn, M4);
            C.copy(WARM).multiplyScalar(a * a * 0.5); trails.setColorAt(tn, C);
            tn++;
          }
          px = qx; pz = qz;
        }
      }
      n++;
    }
    balls.count = halos.count = n;
    trails.count = tn;
    ballLight.intensity = n ? 1.6 : 0;
    [balls, halos, trails].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    if (trails.instanceColor) trails.instanceColor.needsUpdate = true;
  }

  function writeTokens(st, t) {
    let n = 0;
    const put = (item, kind) => {
      if (!item || !item.active || item.collected || n >= MAX_TOKEN) return;
      const m = tokens[n++], r = (item.r + 2) * s * 1.2;
      m.visible = true; m.material = tokenMats[kind];
      const bob = reduced ? 0 : Math.sin(t * 3 + n * 1.7) * 0.06;
      m.position.set(wx(item.x), r * 0.9 + 0.12 + bob, wz(item.y));
      m.scale.set(r, r, r);
      m.rotation.set(0.85, 0, reduced ? 0 : Math.sin(t * 2 + n) * 0.18, 'XYZ');
    };
    for (const it of st.powerUps) put(it, TOKEN_KIND.plus);
    put(st.x3, TOKEN_KIND.x3); put(st.sizeUp, TOKEN_KIND.size); put(st.slowDown, TOKEN_KIND.slow);
    for (let i = n; i < MAX_TOKEN; i++) tokens[i].visible = false;
  }

  function frame(nowMs) {
    if (dead || failed) return false;
    const g = get();
    if (g.W !== W || g.H !== H) resize(g.W, g.H);
    const t = nowMs / 1000, dt = Math.min(0.05, Math.max(0, (nowMs - lastT) / 1000)); lastT = nowMs;
    const st = g.state, p = g.paddle;
    const live = !st.paused;

    // vạch nguy hiểm
    const dz = wz(g.dangerY - 0.5);
    tape.position.set(0, 0.012, dz);
    zone.position.set(0, 0.008, dz - 15 * s);
    cones.forEach((c) => { c.position.z = dz; });

    if (!bricks) makeBricks(96);
    writeBricks(st, t);

    if (Math.abs(p.w - paddleBuiltW) > 0.5) buildPaddle(p.w, p.h);
    const ph = Math.max(p.h, 12);
    paddleGroup.position.set(wx(p.x + p.w / 2), 0, wz(p.y + ph / 2));
    stripMat.color.setRGB(1.6, 1.1 + Math.sin(t * 4) * (reduced ? 0 : 0.15), 0.5);

    writeBalls(g.balls);
    writeTokens(st, t);
    writeDust(g.particles);
    if (live) writeShards(dt);
    else if (!shards.count) writeShards(0);

    // rung màn
    cam.position.copy(camBase);
    if (!reduced && g.shake > 0.05) {
      const k = g.shake * s * 0.6;
      cam.position.x += (Math.random() * 2 - 1) * k;
      cam.position.z += (Math.random() * 2 - 1) * k;
    }
    cam.updateMatrixWorld();

    try { renderer.render(scene, cam); } catch (e) { fail(e && e.message || 'render'); return false; }

    // máy yếu: khung hình chậm liên tục thì hạ độ nét rồi tắt bóng đổ
    if (live && quality > 0) {
      activeFrames++;
      if (dt > 0.034) slowFrames++;
      if (activeFrames >= 60) {
        if (slowFrames > 40) {
          quality--;
          if (renderer.getPixelRatio() > 1) renderer.setPixelRatio(1);
          else { sun.castShadow = false; renderer.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); }); }
          renderer.setSize(W, H, false);
        }
        activeFrames = 0; slowFrames = 0;
      }
    }
    return true;
  }

  // ----- Đổi toạ độ cho lớp chữ và cho điều khiển -----
  const out = { x: 0, y: 0, k: 1, ky: 1 };
  function toScreen(v) { v.project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
  function project(x, y, h) {
    tmpV.set(wx(x), h, wz(y)); const a = toScreen(tmpV);
    tmpV.set(wx(x + 10), h, wz(y)); const b = toScreen(tmpV);
    tmpV.set(wx(x), h, wz(y + 10)); const c = toScreen(tmpV);
    out.x = a[0]; out.y = a[1];
    out.k = Math.hypot(b[0] - a[0], b[1] - a[1]) / 10;
    out.ky = clamp(Math.hypot(c[0] - a[0], c[1] - a[1]) / 10 / out.k, 0.4, 1);
    return out;
  }
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2();
  // điểm chạm (toạ độ ngang trong khung) -> toạ độ x của tâm dầm, đọc trên hàng dầm đang nằm
  function simXAtPaddle(px, paddle) {
    const ph = Math.max(paddle.h, 12);
    tmpV2.set(0, PADDLE_H, wz(paddle.y + ph / 2)).project(cam);
    ndc.set(px / W * 2 - 1, tmpV2.y);
    cam.position.copy(camBase); cam.updateMatrixWorld();
    ray.setFromCamera(ndc, cam);
    plane.constant = -PADDLE_H;
    if (!ray.ray.intersectPlane(plane, tmpV)) return px;
    return tmpV.x / s + W / 2;
  }

  function reset() {
    for (const o of SH) o.on = false;
    shards.count = 0; prevSet.clear(); curSet.clear();
  }

  function destroy() {
    if (dead) return; dead = true;
    reset();
    clearSized();
    if (brickGeo) brickGeo.dispose();
    if (bricks) bricks.dispose();
    [balls, halos, trails, shards, dust].forEach((m) => m.dispose());
    [paddleBody, paddleStrip, bossBody].concat(paddleCaps, bossCaps).forEach((m) => { if (m && m.geometry) m.geometry.dispose(); });
    if (floorTex) floorTex.dispose();
    disposables.forEach((d) => d.dispose());
    if (scene.environment) scene.environment.dispose();
    renderer.dispose();
    canvas.remove();
  }

  return {
    name: '3d', stats: () => ({ shards: shards.count, bricks: bricks ? bricks.count : 0, balls: balls.count }), frame, resize: (w, h) => resize(w, h), layout, project, simXAtPaddle, reset, destroy,
    brickTop: BRICK_H + 0.002, bossTop: BOSS_H + 0.002, three: THREE.REVISION
  };
}

if (typeof window !== 'undefined') {
  window.PG3D = { create: createView, three: THREE.REVISION };
  try { window.dispatchEvent(new Event('pg3d-ready')); } catch (e) {}
}
