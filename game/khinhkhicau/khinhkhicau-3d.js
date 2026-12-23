// Khinh khí cầu - phần vẽ 3D (Three.js trên WebGL2): biển mây giờ vàng, đảo nổi, khí cầu khối.
// Tệp này CHỈ vẽ. Luật, va chạm, điểm vẫn ở khinhkhicau.html; mỗi khung hình trang đưa sang trạng thái
// (vị trí khí cầu, danh sách đảo, giờ trong ngày...) và tệp này dựng cảnh tương ứng.
// Không có WebGL2, lỗi khi dựng, hoặc thêm ?2d vào địa chỉ thì game dùng bản canvas 2D cũ.
//
// Toạ độ: 1 đơn vị = 1 điểm ảnh của mô phỏng. X = x - W/2, Z = y - REF (REF = 0,75H), mặt phẳng y = 0
// là độ cao bay: tâm khí cầu và mặt đảo cùng nằm trên đó nên chỗ chạm nhìn thấy khớp với chỗ chạm thật.
import * as THREE from '../game-bida/vendor/three.module.min.js';

const TAU = Math.PI * 2;
const PITCH = 1.08;          // góc cúi của camera khi chơi (rad)
const FOVV = 50;             // góc nhìn dọc
const BAL_SCREEN = 0.74;     // khí cầu nằm ở 74% chiều cao màn khi chơi
const SEA_Y = -650;          // độ cao mặt biển mây
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Bảng màu theo buổi (cùng 7 buổi với bản 2D). Tông "giờ vàng": trời tím, chân trời cam, mây kem bóng tím.
const PAL = [
  { n: 'Rạng sáng', top: '#3b2f6e', mid: '#e88a7a', hor: '#ffd59a', lit: '#ffe3c4', sh: '#7d67b0', sun: '#ffb27a', si: 1.6 },
  { n: 'Sáng',      top: '#6a6fd0', mid: '#f0ae8e', hor: '#ffe2b0', lit: '#fff1dc', sh: '#9586cc', sun: '#ffd79a', si: 2.0 },
  { n: 'Trưa',      top: '#5b86de', mid: '#b4c6f0', hor: '#fde9cf', lit: '#ffffff', sh: '#a39bd8', sun: '#fff3d6', si: 2.2 },
  { n: 'Chiều',     top: '#5a3d8f', mid: '#f0865d', hor: '#ffc977', lit: '#ffd8ae', sh: '#8a62a8', sun: '#ff9f5a', si: 1.9 },
  { n: 'Tối',       top: '#1d1b4a', mid: '#6a3f7a', hor: '#d0706a', lit: '#e7a7a2', sh: '#4a3a78', sun: '#ff7a5a', si: 0.9 },
  { n: 'Đêm',       top: '#0b0f2e', mid: '#1f2556', hor: '#3c3f7a', lit: '#9aa0d2', sh: '#2a2b5a', sun: '#9fb2ff', si: 0.45 },
  { n: 'Khuya',     top: '#050820', mid: '#121845', hor: '#262c5e', lit: '#7c84bd', sh: '#1e2150', sun: '#8a9cff', si: 0.35 }
].map((p) => {
  const o = { n: p.n, si: p.si };
  ['top', 'mid', 'hor', 'lit', 'sh', 'sun'].forEach((k) => { o[k] = new THREE.Color(p[k]); });
  return o;
});
const cur = { top: new THREE.Color(), mid: new THREE.Color(), hor: new THREE.Color(), lit: new THREE.Color(), sh: new THREE.Color(), sun: new THREE.Color(), si: 1 };
function mixPal(dayTime) {
  const i = Math.floor(dayTime) % PAL.length, j = (i + 1) % PAL.length, t = dayTime - Math.floor(dayTime);
  const A = PAL[i], B = PAL[j];
  ['top', 'mid', 'hor', 'lit', 'sh', 'sun'].forEach((k) => { cur[k].copy(A[k]).lerp(B[k], t); });
  cur.si = lerp(A.si, B.si, t);
}

// ---------- tiện ích hình khối ----------
function colorize(g, fn) {
  if (g.index) g = g.toNonIndexed();
  const pos = g.attributes.position, n = pos.count, a = new Float32Array(n * 3), c = new THREE.Color();
  for (let f = 0; f < n; f += 3) {
    const cx = (pos.getX(f) + pos.getX(f + 1) + pos.getX(f + 2)) / 3;
    const cy = (pos.getY(f) + pos.getY(f + 1) + pos.getY(f + 2)) / 3;
    const cz = (pos.getZ(f) + pos.getZ(f + 1) + pos.getZ(f + 2)) / 3;
    c.set(fn(cx, cy, cz, f / 3));
    for (let k = 0; k < 3; k++) { a[(f + k) * 3] = c.r; a[(f + k) * 3 + 1] = c.g; a[(f + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  g.computeVertexNormals();
  return g;
}
function merge(list) {
  const out = new THREE.BufferGeometry();
  const gs = list.map((g) => (g.index ? g.toNonIndexed() : g));
  ['position', 'normal', 'color'].forEach((k) => {
    let len = 0; gs.forEach((g) => { len += g.attributes[k].array.length; });
    const a = new Float32Array(len); let o = 0;
    gs.forEach((g) => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; });
    out.setAttribute(k, new THREE.BufferAttribute(a, 3));
  });
  out.computeBoundingSphere();
  return out;
}
const solid = (hex) => () => hex;
// rung nhẹ đỉnh để khối mây/đá trông nặn tay, không tròn trịa máy móc
function jitter(g, amt, seed) {
  const p = g.attributes.position; let s = seed || 1;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  const map = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3);
    let d = map.get(key);
    if (!d) { d = [r() * amt, r() * amt, r() * amt]; map.set(key, d); }
    p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
  }
  return g;
}
function glowTexture(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- khí cầu ----------
const STRIPE_A = '#e8412f', STRIPE_B = '#ffcf3a', STRIPE_C = '#fff4dc';
function balloonGeometry(colA, colB) {
  const prof = [[0, 31], [9, 30], [16, 27], [21, 21.5], [24, 14], [25, 6], [24, -2], [21, -10], [16, -17], [11, -22], [7.5, -25.5]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  let env = new THREE.LatheGeometry(prof, 16);
  env = colorize(env, (x, y, z) => {
    const seg = Math.floor(((Math.atan2(z, x) + TAU) % TAU) / (TAU / 16));
    if (y > 25) return colA;
    if (y < -16) return '#7a2a22';
    if (Math.abs(y - 6) < 2.2) return STRIPE_C;     // đai sáng ngang giữa bụng
    return seg % 2 ? colA : colB;
  });
  const parts = [env];
  // dây treo: 4 thanh mảnh
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + TAU / 8;
    const top = new THREE.Vector3(Math.cos(a) * 7, -25, Math.sin(a) * 7), bot = new THREE.Vector3(Math.cos(a) * 4.4, -33.5, Math.sin(a) * 4.4);
    const len = top.distanceTo(bot);
    // CylinderGeometry dọc trục Y: xoay về hướng dây rồi đặt giữa hai đầu
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(top, bot).normalize());
    const r2 = new THREE.CylinderGeometry(0.45, 0.45, len, 3); r2.applyQuaternion(q);
    const mid = top.clone().add(bot).multiplyScalar(0.5); r2.translate(mid.x, mid.y, mid.z);
    parts.push(colorize(r2, solid('#4a3424')));
  }
  return merge(parts);
}
function basketGeometry() {
  const box = new THREE.BoxGeometry(10, 8, 10); box.translate(0, -38, 0);
  const rim = new THREE.BoxGeometry(11.4, 1.8, 11.4); rim.translate(0, -33.8, 0);
  const burner = new THREE.CylinderGeometry(2.2, 2.6, 2.4, 6); burner.translate(0, -30.5, 0);
  return merge([
    colorize(box, (x, y) => (Math.floor((y + 42) / 2) % 2 ? '#9a6232' : '#b9783e')),
    colorize(rim, solid('#6b3f1f')),
    colorize(burner, solid('#3b3b48'))
  ]);
}

// ---------- mây ----------
function cloudGeometry(seed) {
  let g = new THREE.IcosahedronGeometry(1, 2);
  g = jitter(g, 0.12, seed);
  g.scale(1, 0.72, 1);
  g = colorize(g, (x, y) => (y > 0.15 ? '#fffaf0' : y > -0.2 ? '#f1e2ee' : '#c9b6e6'));
  // pháp tuyến mượt (hướng ra từ tâm) để cụm mây tròn mềm, không lởm chởm như đá
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i) / 0.72, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  return g;
}

// ---------- đảo nổi ----------
function plateGeometry(seed, top, side) {
  let g = new THREE.CylinderGeometry(0.5, 0.46, 1, 9, 1);
  g = jitter(g, 0.06, seed);
  return colorize(g, (x, y) => (y > 0.3 ? top : side));
}
function rockGeometry(seed) {
  let g = new THREE.ConeGeometry(0.5, 1, 7, 2);
  g.rotateX(Math.PI);
  g = jitter(g, 0.12, seed);
  return colorize(g, (x, y) => (y > 0.15 ? '#a9775a' : y > -0.2 ? '#86573f' : '#5e3b2c'));
}
function pineGeometry() {
  const t = new THREE.CylinderGeometry(1, 1.2, 5, 5); t.translate(0, 2.5, 0);
  const c1 = new THREE.ConeGeometry(6.5, 10, 6); c1.translate(0, 9, 0);
  const c2 = new THREE.ConeGeometry(4.8, 8, 6); c2.translate(0, 14.5, 0);
  return merge([colorize(t, solid('#6b4428')), colorize(c1, solid('#2f8a62')), colorize(c2, solid('#3fae78'))]);
}
function roundTreeGeometry() {
  const t = new THREE.CylinderGeometry(1, 1.3, 6, 5); t.translate(0, 3, 0);
  let c = new THREE.IcosahedronGeometry(6.5, 0); c = jitter(c, 1.2, 7); c.translate(0, 11, 0);
  return merge([colorize(t, solid('#6b4428')), colorize(c, (x, y) => (y > 11 ? '#ffb347' : '#e8793a'))]);
}
function mineGeometry() {   // quả bóng gai treo lơ lửng như thuỷ lôi trên trời
  const b = new THREE.IcosahedronGeometry(5, 0); b.translate(0, 0, 0);
  const parts = [colorize(b, solid('#3a3346'))];
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  dirs.forEach(([x, y, z]) => {
    const s = new THREE.ConeGeometry(1.6, 4, 4);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z));
    s.applyQuaternion(q); s.translate(x * 6, y * 6, z * 6);
    parts.push(colorize(s, solid('#f4c430')));
  });
  const band = new THREE.TorusGeometry(5.1, 0.7, 3, 10); band.rotateX(Math.PI / 2);
  parts.push(colorize(band, solid('#e8412f')));
  return merge(parts);
}

export function create(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: (window.devicePixelRatio || 1) < 2, alpha: false, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2) { renderer.dispose(); throw new Error('no webgl2'); }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  let pr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pr);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 700, 5200);
  const camera = new THREE.PerspectiveCamera(FOVV, 1, 5, 12000);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x8070b0, 1.1);
  const sunL = new THREE.DirectionalLight(0xffd79a, 2);
  sunL.position.set(-0.5, 0.85, 0.35);
  scene.add(hemi, sunL);

  // bầu trời: quả cầu lớn tô màu theo độ cao
  const skyGeo = new THREE.SphereGeometry(9000, 32, 16);
  const skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
  skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
  const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -10;
  scene.add(sky);
  function paintSky() {
    const p = skyGeo.attributes.position, c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const e = p.getY(i) / 9000;        // -1..1
      if (e > 0.25) c.copy(cur.mid).lerp(cur.top, clamp((e - 0.25) / 0.55, 0, 1));
      else if (e > 0) c.copy(cur.hor).lerp(cur.mid, e / 0.25);
      else c.copy(cur.hor).lerp(cur.sh, clamp(-e * 4, 0, 1));
      skyCol[i * 3] = c.r; skyCol[i * 3 + 1] = c.g; skyCol[i * 3 + 2] = c.b;
    }
    skyGeo.attributes.color.needsUpdate = true;
  }

  // mặt trời / trăng: đĩa + quầng
  const sunDir = new THREE.Vector3(-0.32, 0.2, -1).normalize();
  const sunTex = glowTexture([[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,250,235,1)'], [0.22, 'rgba(255,230,180,.55)'], [0.5, 'rgba(255,190,120,.18)'], [1, 'rgba(255,160,90,0)']]);
  const sunSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  sunSpr.scale.set(2600, 2600, 1);
  scene.add(sunSpr);

  // sao
  const starN = 260, starPos = new Float32Array(starN * 3);
  for (let i = 0; i < starN; i++) {
    const a = Math.random() * TAU, e = 0.08 + Math.random() * 0.9, r = 8500;
    starPos[i * 3] = Math.cos(a) * Math.cos(e) * r; starPos[i * 3 + 1] = Math.sin(e) * r; starPos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
  }
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starTex = glowTexture([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(230,235,255,.6)'], [1, 'rgba(200,210,255,0)']]);
  const starMat = new THREE.PointsMaterial({ map: starTex, size: 70, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0 });
  scene.add(new THREE.Points(starGeo, starMat));

  // ---------- biển mây + cột mây ----------
  const cloudMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const cloudGeos = [cloudGeometry(3), cloudGeometry(11), cloudGeometry(29)];
  const SEA_N = 440, TOWER_N = 12, TOWER_PUFFS = 9;
  const seaMeshes = cloudGeos.map((g) => new THREE.InstancedMesh(g, cloudMat, Math.ceil((SEA_N + TOWER_N * TOWER_PUFFS) / 3) + 2));
  seaMeshes.forEach((m) => { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); });
  const puffs = [];   // {x,y,z,s,sy,kind,mesh,idx,tower}
  let fieldHalf = 400, zNear = 900, zFar = -5200, towerLimit = zNear + 200;
  function addPuff(o) {
    const mi = puffs.length % 3, m = seaMeshes[mi];
    o.mesh = m; o.idx = m.userData.n = (m.userData.n || 0); m.userData.n++;
    puffs.push(o);
  }
  const seaX = () => (Math.random() - 0.5) * (Math.random() < 0.6 ? 1800 : 6000);
  function seedSea() {
    puffs.length = 0; seaMeshes.forEach((m) => { m.userData.n = 0; });
    for (let i = 0; i < SEA_N; i++) {
      const s = 45 + Math.random() * 95;
      addPuff({ x: seaX(), y: SEA_Y - Math.random() * 50 + s * 0.15, z: lerp(zFar, zNear, Math.random()), s, sy: 0.55 + Math.random() * 0.3, rot: Math.random() * TAU, tower: -1 });
    }
    for (let t = 0; t < TOWER_N; t++) placeTower(t, lerp(zFar, -400, t / TOWER_N));
    seaMeshes.forEach((m) => { m.count = m.userData.n; });
  }
  const towers = [];
  function placeTower(t, z) {
    const side = t % 2 ? 1 : -1;
    const x = side * (fieldHalf + 380 + Math.random() * 1200), h = 420 + Math.random() * 520;
    if (!towers[t]) {
      towers[t] = [];
      for (let k = 0; k < TOWER_PUFFS; k++) { const o = { tower: t }; addPuff(o); towers[t].push(o); }
    }
    towers[t].forEach((o, k) => {
      const f = k / (TOWER_PUFFS - 1);
      o.s = lerp(170, 85, f) * (0.8 + Math.random() * 0.4);
      o.x = x + (Math.random() - 0.5) * 160 * (1 - f * 0.6);
      o.y = SEA_Y + f * h + 20;
      o.z = z + (Math.random() - 0.5) * 110;
      o.sy = 0.95; o.rot = Math.random() * TAU;
    });
  }
  // nền mây liền dưới các cụm để không hở lỗ
  const seaFloor = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), new THREE.MeshLambertMaterial({ color: 0xf2e6f2 }));
  seaFloor.rotation.x = -Math.PI / 2; seaFloor.position.y = SEA_Y - 20;
  scene.add(seaFloor);
  const mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), vv = new THREE.Vector3(), ss = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  function stepSea(flow) {
    for (const o of puffs) {
      o.z += flow;
      if (o.tower < 0 && o.z > zNear) { o.z -= (zNear - zFar); o.x = seaX(); }
    }
    for (let t = 0; t < towers.length; t++) {
      const z = towers[t][0].z;
      if (z > towerLimit) placeTower(t, zFar + Math.random() * 300);
    }
    for (const o of puffs) {
      qq.setFromAxisAngle(up, o.rot);
      mtx.compose(vv.set(o.x, o.y, o.z), qq, ss.set(o.s, o.s * o.sy, o.s));
      o.mesh.setMatrixAt(o.idx, mtx);
    }
    seaMeshes.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  }

  // ---------- khí cầu người chơi ----------
  const bodyMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const balloon = new THREE.Group();
  const envMesh = new THREE.Mesh(balloonGeometry(STRIPE_A, STRIPE_B), bodyMat);
  const basket = new THREE.Group();
  basket.add(new THREE.Mesh(basketGeometry(), bodyMat));
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb030, transparent: true, opacity: 0.95, fog: false });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(2.4, 7, 6), flameMat);
  flame.position.y = -26;
  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4.5, 5), new THREE.MeshBasicMaterial({ color: 0xfff3c0, fog: false }));
  flameCore.position.y = -27;
  const glowTex = glowTexture([[0, 'rgba(255,200,110,1)'], [0.35, 'rgba(255,150,60,.45)'], [1, 'rgba(255,120,40,0)']]);
  const flameGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  flameGlow.position.y = -24;
  const flameLight = new THREE.PointLight(0xff9a40, 0, 160, 1.6);
  flameLight.position.y = -18;
  // cờ nhỏ trên đỉnh
  const pole = new THREE.Mesh(colorize(new THREE.CylinderGeometry(0.4, 0.4, 9, 3), solid('#4a3424')), bodyMat); pole.position.y = 35;
  const flagShape = new THREE.Shape(); flagShape.moveTo(0, 0); flagShape.lineTo(8, -2); flagShape.lineTo(0, -4.5);
  const flag = new THREE.Mesh(new THREE.ShapeGeometry(flagShape), new THREE.MeshLambertMaterial({ color: 0xffcf3a, side: THREE.DoubleSide }));
  flag.position.set(0.3, 39.3, 0);
  balloon.add(envMesh, basket, flame, flameCore, flameGlow, flameLight, pole, flag);
  scene.add(balloon);

  // khí cầu xa trang trí (như khinh khí cầu khác đang trôi ngoài kia)
  const farMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const farCols = [['#4fb6a6', '#fff0d0'], ['#7a5cc8', '#ffcf3a'], ['#e86a8a', '#ffe6f0'], ['#3f7fd8', '#ffffff'], ['#ef8a2c', '#7a2a22']];
  const farBalloons = farCols.map(([a, b], i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(balloonGeometry(a, b), farMat));
    const bk = new THREE.Mesh(basketGeometry(), farMat); g.add(bk);
    const s = 0.9 + Math.random() * 0.8; g.scale.setScalar(s);
    g.userData = { ph: i * 1.7, s };
    scene.add(g);
    return g;
  });
  function placeFar(g, first) {
    const side = Math.random() < 0.5 ? -1 : 1;
    g.position.set(side * (fieldHalf + 150 + Math.random() * 1400), -40 + Math.random() * 260, first ? lerp(zFar * 0.6, 200, Math.random()) : zFar * 0.6 - Math.random() * 600);
  }
  farBalloons.forEach((g) => placeFar(g, true));

  // ---------- đảo nổi ----------
  const islandMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const plateGeos = [plateGeometry(5, '#7ccf5a', '#b98b5e'), plateGeometry(13, '#8fdc66', '#a97a52'), plateGeometry(21, '#f0d070', '#b98b5e')];
  const edgePlate = plateGeometry(33, '#9b9ab0', '#6e6a86');
  const rockGeos = [rockGeometry(2), rockGeometry(9), rockGeometry(17)];
  const pineGeo = pineGeometry(), roundGeo = roundTreeGeometry(), mineGeo = mineGeometry();
  const pool = [];
  const live = new Map();
  function buildIsland(o) {
    const g = pool.pop() || new THREE.Group();
    g.clear();
    const sd = o.seed === undefined ? (o.seed = Math.random()) : o.seed;
    const v = Math.floor(sd * 997) % 3;
    const w = o.w, d = o.h * 1.15, thick = 9;
    const plate = new THREE.Mesh(o.edgeBlock ? edgePlate : plateGeos[v], islandMat);
    plate.scale.set(w, thick, d); plate.position.y = 2;
    const rock = new THREE.Mesh(rockGeos[v], islandMat);
    const rh = w * (0.55 + sd * 0.35);
    rock.scale.set(w * 0.92, rh, d * 0.95); rock.position.y = -1.5 - rh / 2;
    g.add(plate, rock);
    if (o.edgeBlock) {
      // cột đá xám chặn mép, không cây
      const spire = new THREE.Mesh(rockGeos[(v + 1) % 3], islandMat);
      spire.scale.set(w * 0.5, w * 0.9, d * 0.8); spire.rotation.x = Math.PI; spire.position.y = 5.5 + w * 0.45;
      g.add(spire);
    } else {
      const n = Math.max(1, Math.round(w / 24));
      const kind = sd < 0.55 ? 'pine' : sd < 0.85 ? 'round' : 'mine';
      for (let i = 0; i < n; i++) {
        const fx = n === 1 ? 0 : lerp(-0.32, 0.32, i / (n - 1));
        const s = 0.55 + ((sd * 7 + i * 0.37) % 1) * 0.35;
        const t = new THREE.Mesh(kind === 'round' ? roundGeo : pineGeo, islandMat);
        t.scale.setScalar(s * (kind === 'mine' ? 0.8 : 1)); t.position.set(fx * w, 5.5, ((i % 2) - 0.5) * d * 0.25);
        g.add(t);
      }
      if (kind === 'mine') {
        const m = new THREE.Mesh(mineGeo, islandMat);
        m.position.set(0, 26, 0); m.userData.spin = 1;
        g.add(m);
      }
    }
    scene.add(g);
    return g;
  }

  // ---------- hạt: tia lửa + mảnh vỡ ----------
  const SPK = 60, spkPos = new Float32Array(SPK * 3), spk = [];
  const spkGeo = new THREE.BufferGeometry(); spkGeo.setAttribute('position', new THREE.BufferAttribute(spkPos, 3));
  const spkMat = new THREE.PointsMaterial({ map: glowTex, size: 9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const spkPts = new THREE.Points(spkGeo, spkMat); spkPts.frustumCulled = false; scene.add(spkPts);
  const SCRAP = 34, scrapMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.6, 1.4), new THREE.MeshLambertMaterial({ color: 0xffffff }), SCRAP);
  scrapMesh.frustumCulled = false; scrapMesh.count = 0; scene.add(scrapMesh);
  const scrapCols = [STRIPE_A, STRIPE_B, STRIPE_A, STRIPE_B, '#b9702f', STRIPE_C].map((c) => new THREE.Color(c));
  for (let i = 0; i < SCRAP; i++) scrapMesh.setColorAt(i, scrapCols[i % scrapCols.length]);
  const PUFF = 14, puffMesh = new THREE.InstancedMesh(cloudGeos[0], cloudMat, PUFF);
  puffMesh.frustumCulled = false; puffMesh.count = 0; scene.add(puffMesh);
  let scraps = [], smoke = [];

  // ---------- camera ----------
  let W = 1, H = 1, REF = 0, playDist = 900;
  const play = { pos: new THREE.Vector3(), look: new THREE.Vector3(), offY: 0, offX: 0 };
  const cam = { pos: new THREE.Vector3(0, 200, 600), look: new THREE.Vector3(), offY: 0, offX: 0, ready: false };
  function fitPlay() {
    const asp = W / H, tv = Math.tan(FOVV * Math.PI / 360), th = tv * asp;
    // khoảng cách để bề ngang sân chơi (W) vừa khít màn ở độ sâu của khí cầu
    const D = (W / 2) / th * 1.01;
    play.look.set(0, 0, 0);
    play.pos.set(0, Math.sin(PITCH) * D, Math.cos(PITCH) * D);
    play.offY = (BAL_SCREEN - 0.5) * 2;     // dời tâm chiếu để điểm nhìn rơi xuống 74% màn
    play.offX = 0;
  }
  function resize(w, h) {
    W = w; H = h; REF = H * 0.75;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    fieldHalf = W / 2;
    fitPlay();
    playDist = play.pos.length();
    if (!cam.ready) seedSea();
  }

  // ---------- vòng vẽ ----------
  let last = performance.now(), slow = 0, fast = 0;
  let crashY0 = null, crashZ = 0, wasCrash = false;
  const tmpV = new THREE.Vector3(), tmpL = new THREE.Vector3();

  function setViewShift(offX, offY) {
    // dịch khung chiếu (không xoay camera) bằng setViewOffset: offY > 0 đẩy điểm nhìn xuống dưới
    const fw = W * 1000, fh = H * 1000;
    camera.setViewOffset(fw, fh, -offX * fw / 2, -offY * fh / 2, fw, fh);
  }

  function render(s) {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    // máy yếu: tự hạ độ phân giải
    if (dt > 0.028) { slow += dt; fast = 0; } else { fast += dt; slow = Math.max(0, slow - dt * 0.5); }
    if (slow > 1.5 && pr > 1) { pr = Math.max(1, pr - 0.375); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); slow = 0; }

    mixPal(s.dayTime);
    paintSky();
    scene.fog.color.copy(cur.hor).lerp(cur.mid, 0.25);
    const camD = cam.pos.distanceTo(cam.look);
    scene.fog.near = camD + 500; scene.fog.far = camD + 5200;
    seaFloor.material.color.copy(cur.sh).lerp(cur.lit, 0.15);
    towerLimit = s.mode === 'menu' ? zNear + 200 : -500;
    hemi.color.copy(cur.lit); hemi.groundColor.copy(cur.sh); hemi.intensity = lerp(0.6, 1.05, clamp(cur.si / 2, 0, 1));
    sunL.color.copy(cur.sun); sunL.intensity = cur.si * 1.25;
    starMat.opacity = s.nightFade * 0.95;
    flameLight.intensity = (0.4 + s.nightFade * 2.2) * (0.6 + s.burn * 0.5) * 1800;

    // biển mây chảy về phía camera
    stepSea(s.flow);
    for (const g of farBalloons) {
      g.visible = s.mode === 'menu';    // khi chơi giấu đi để sân chơi chỉ có đảo cần né
      g.position.z += s.flow * 0.35;
      g.position.y += Math.sin(s.T * 0.6 + g.userData.ph) * 0.08;
      g.rotation.y += 0.002;
      if (g.position.z > zNear) placeFar(g, false);
    }

    // khí cầu
    const bx = s.balloon.x - W / 2;
    let bz = s.balloon.y - REF, by = 0;
    if (s.crash) {
      if (!wasCrash) { crashY0 = s.balloon.y; crashZ = bz; burst(bx, bz); }
      by = -(s.balloon.y - crashY0) * 1.6;
      bz = crashZ;
    }
    wasCrash = !!s.crash;
    balloon.visible = !s.gone;
    balloon.position.set(bx, by + (s.mode === 'menu' ? Math.sin(s.T * 1.4) * 4 : 0), bz);
    balloon.rotation.set(0, s.mode === 'menu' ? s.T * 0.25 : 0, -(s.lean || 0) * 1.3 + (s.crash ? -s.crash.rot : 0));
    basket.rotation.z = -(s.swing || 0);
    const sc = s.crash ? clamp(1 - (s.crash.t - 14) / 38, 0.001, 1) : 1;
    balloon.scale.setScalar(sc);
    const b = s.crash ? 0.2 : s.burn;
    flame.scale.set(1, 0.6 + b * 0.55, 1); flameCore.scale.set(1, 0.6 + b * 0.5, 1);
    flameGlow.scale.setScalar(18 + b * 14 + s.nightFade * 16);
    flameGlow.material.opacity = 0.55 + s.nightFade * 0.4;
    flag.rotation.y = Math.sin(s.T * 6) * 0.35;

    // đảo nổi: một nhóm cho mỗi vật cản đang có
    const seen = new Set();
    for (const o of s.obstacles) {
      let g = live.get(o);
      if (!g) { g = buildIsland(o); live.set(o, g); }
      seen.add(o);
      // đảo hiện ra từ màn sương ở mép trên sân chơi thay vì bật ra đột ngột
      const e = clamp((o.y + 40) / 90, 0, 1), k2 = 1 - Math.pow(1 - e, 3);
      g.scale.setScalar(0.25 + 0.75 * k2);
      g.position.set(o.x + o.w / 2 - W / 2, Math.sin(s.T * 1.3 + o.seed * 9) * 1.2 - (1 - k2) * 60, o.y + o.h / 2 - REF);
      g.children.forEach((c) => { if (c.userData.spin) { c.rotation.y += dt * 1.5; c.position.y = 26 + Math.sin(s.T * 2 + o.seed * 5) * 2; } });
    }
    for (const [o, g] of live) {
      if (!seen.has(o)) { scene.remove(g); pool.push(g); live.delete(o); }
    }

    // hạt
    if (!s.crash && !s.gone && Math.random() < 0.55) {
      spk.push({ x: bx + (Math.random() - 0.5) * 3, y: by - 26, z: bz + (Math.random() - 0.5) * 3, vx: (Math.random() - 0.5) * 10, vy: 18 + Math.random() * 16, vz: (Math.random() - 0.5) * 10, life: 0.35 + Math.random() * 0.3 });
    }
    for (const p of spk) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + s.flow * 0.2; p.life -= dt; }
    spk.splice(0, spk.length - SPK);
    for (let i = spk.length - 1; i >= 0; i--) if (spk[i].life <= 0) spk.splice(i, 1);
    for (let i = 0; i < SPK; i++) {
      const p = spk[i];
      if (p) { spkPos[i * 3] = p.x; spkPos[i * 3 + 1] = p.y; spkPos[i * 3 + 2] = p.z; } else { spkPos[i * 3 + 1] = -1e5; }
    }
    spkGeo.attributes.position.needsUpdate = true;
    stepBurst(dt);

    // camera: màn chờ = cận cảnh khí cầu, chơi = nhìn từ trên-sau, chuyển mượt giữa hai thế
    let tp, tl, tox, toy;
    if (s.mode === 'menu') {
      const land = W > H * 1.05;
      const a = 0.35 + Math.sin(s.T * 0.12) * 0.22;
      const R = land ? 380 : 430;
      tp = tmpV.set(bx + Math.sin(a) * R, 40 + Math.sin(s.T * 0.3) * 8, bz + Math.cos(a) * R);
      tl = tmpL.set(bx, 30, bz);
      tox = land ? 0.08 : 0; toy = land ? -0.05 : -0.14;
    } else {
      tp = tmpV.copy(play.pos).add(new THREE.Vector3(bx * 0.06, 0, 0));
      tl = tmpL.copy(play.look).add(new THREE.Vector3(bx * 0.06, 0, 0));
      tox = play.offX; toy = play.offY;
    }
    const k = cam.ready ? 1 - Math.exp(-dt * (s.mode === 'menu' ? 2.2 : 3.2)) : 1;
    cam.pos.lerp(tp, k); cam.look.lerp(tl, k);
    cam.offX = lerp(cam.offX, tox, k); cam.offY = lerp(cam.offY, toy, k);
    cam.ready = true;
    camera.position.copy(cam.pos);
    if (s.shake > 0.3) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * s.shake * 1.6, (Math.random() - 0.5) * s.shake * 1.6, 0));
    camera.lookAt(cam.look);
    setViewShift(cam.offX, cam.offY);
    camera.updateProjectionMatrix();

    // mặt trời/trăng nằm xa phía trước camera
    sunSpr.position.copy(camera.position).addScaledVector(sunDir, 7000);
    sunSpr.material.color.copy(cur.sun);
    sunSpr.material.opacity = 0.55 + clamp(cur.si / 2, 0, 1) * 0.45;
    sky.position.copy(camera.position);

    renderer.render(scene, camera);
  }

  function burst(x, z) {
    scraps = [];
    for (let i = 0; i < SCRAP; i++) {
      const a = Math.random() * TAU, e = (Math.random() - 0.3) * 1.4, sp = 60 + Math.random() * 160;
      scraps.push({ x, y: 0, z, vx: Math.cos(a) * Math.cos(e) * sp, vy: Math.sin(e) * sp + 40, vz: Math.sin(a) * Math.cos(e) * sp, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 12, s: 2 + Math.random() * 3, life: 1.2 + Math.random() * 0.6 });
    }
    smoke = [];
    for (let i = 0; i < PUFF; i++) {
      const a = Math.random() * TAU, sp = 10 + Math.random() * 40;
      smoke.push({ x, y: 0, z, vx: Math.cos(a) * sp, vy: Math.random() * 20, vz: Math.sin(a) * sp, s: 5 + Math.random() * 7, life: 0.8 + Math.random() * 0.5, max: 1.3 });
    }
  }
  function stepBurst(dt) {
    let n = 0;
    for (const p of scraps) {
      if (p.life <= 0) continue;
      p.life -= dt; p.vy -= 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt;
      qq.setFromAxisAngle(vv.set(0.3, 1, 0.5).normalize(), p.r);
      const sz = p.s * clamp(p.life * 2, 0, 1);
      mtx.compose(vv.set(p.x, p.y, p.z), qq, ss.set(sz, sz, sz));
      scrapMesh.setMatrixAt(n, mtx); scrapMesh.setColorAt(n, scrapCols[n % scrapCols.length]); n++;
    }
    scrapMesh.count = n; scrapMesh.instanceMatrix.needsUpdate = true; if (scrapMesh.instanceColor) scrapMesh.instanceColor.needsUpdate = true;
    let m = 0;
    for (const p of smoke) {
      if (p.life <= 0) continue;
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 0.96; p.vz *= 0.96;
      const sz = p.s * (1.8 - p.life / p.max * 0.8) * clamp(p.life * 3, 0, 1);
      mtx.compose(vv.set(p.x, p.y, p.z), qq.identity(), ss.set(sz, sz, sz));
      puffMesh.setMatrixAt(m++, mtx);
    }
    puffMesh.count = m; puffMesh.instanceMatrix.needsUpdate = true;
  }

  function reset() {
    for (const [, g] of live) { scene.remove(g); pool.push(g); }
    live.clear(); scraps = []; smoke = []; spk.length = 0; wasCrash = false;
  }

  return { resize, render, reset, renderer };
}
