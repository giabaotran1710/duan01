// Phi tiêu trăng rằm - phần vẽ 3D bằng Three.js trên WebGL2.
// Tệp này CHỈ vẽ: mỗi khung hình phitieu.html đưa sang trạng thái ván (góc xoay, phi tiêu đã cắm,
// hạt sen, mảnh vỡ...) và tệp này dựng cảnh tương ứng. Luật, va chạm, điểm, HUD vẫn ở phitieu.html,
// nên bản 3D và bản canvas 2D cũ chơi y hệt nhau. Không có WebGL2 hay thêm ?2d thì game dùng bản 2D.
//
// Đơn vị: thế giới tính bằng điểm ảnh màn hình (mặt phẳng z = 0 khớp đúng toạ độ 2D),
// còn bánh và phi tiêu dựng theo bán kính bánh = 1 rồi phóng to bằng L.R.
import * as THREE from '../game-bida/vendor/three.module.min.js';

const TAU = Math.PI * 2;
const TILT = 0.26;                 // bánh ngả ra sau một chút quanh điểm cắm dưới đáy để thấy độ dày
const FOV = 30;
const WAVY = { nuong: 16, deo: 16, tra: 16, bossNuong: 20 };
const BODY = {                     // độ dày và vát mép từng loại (đơn vị bán kính)
  def: { depth: 0.2, bt: 0.07, bs: 0.05, seg: 3 },
  trang: { depth: 0.14, bt: 0.13, bs: 0.09, seg: 5 },
  trong: { depth: 0.26, bt: 0.04, bs: 0.03, seg: 2 },
  sao: { depth: 0.16, bt: 0.06, bs: 0.05, seg: 3 }
};
const DL = 0.8, DW = 0.075, PEN = DL * 0.16;   // phi tiêu: dài, rộng, độ cắm sâu
const TEX = 512, TEXR = 250;

const radAt = (kind, a) => { const b = WAVY[kind]; return b ? 0.955 + 0.045 * Math.cos(a * b) : 1; };
const bodyOf = (kind) => BODY[kind] || BODY.def;
const frontOf = (kind) => { const b = bodyOf(kind); return b.depth / 2 + b.bt; };

// Gộp nhiều khối (không chỉ mục) thành một, giữ position/normal/uv/color nếu có
function merge(list) {
  const out = new THREE.BufferGeometry();
  const gs = list.map((g) => (g.index ? g.toNonIndexed() : g));
  ['position', 'normal', 'uv', 'color'].forEach((k) => {
    if (!gs.every((g) => g.attributes[k])) return;
    const size = gs[0].attributes[k].itemSize;
    let len = 0; gs.forEach((g) => { len += g.attributes[k].array.length; });
    const a = new Float32Array(len); let o = 0;
    gs.forEach((g) => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; });
    out.setAttribute(k, new THREE.BufferAttribute(a, size));
  });
  list.forEach((g) => g.dispose()); gs.forEach((g) => g.dispose());
  out.computeBoundingSphere();
  return out;
}
function paint(g, hex) {
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}
function extrude(shape, depth, bt, bs, seg) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bt > 0, bevelThickness: bt, bevelSize: bs, bevelSegments: seg, curveSegments: 24 });
  g.translate(0, 0, -depth / 2);
  return g;
}
function starShape(n, ro, ri, rot) {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + i * Math.PI / n, r = i % 2 ? ri : ro;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}
function glowTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.35, inner.replace(/[\d.]+\)$/, '0.35)')); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createView(opts) {
  const host = opts.host || document.body;
  const RM = !!opts.reduced;
  const nav = navigator;
  const lowEnd = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 3);
  const dpr = window.devicePixelRatio || 1;

  // ----- Renderer -----
  const canvas = document.createElement('canvas');
  canvas.id = 'cv3';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;display:block;width:100%;height:100%;pointer-events:none';
  const gl = canvas.getContext('webgl2', { antialias: dpr < 2, alpha: false, powerPreference: lowEnd ? 'low-power' : 'default', stencil: false });
  if (!gl) throw new Error('Không có WebGL2');
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
  renderer.setPixelRatio(Math.min(dpr, lowEnd ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.insertBefore(canvas, opts.before || host.firstChild);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(FOV, 1, 1, 10000);
  const disposables = [];
  const keep = (x) => { disposables.push(x); return x; };

  // ----- Môi trường: bầu trời đêm có trăng và đèn lồng, chỉ để phản chiếu -----
  const pmrem = new THREE.PMREMGenerator(renderer);
  {
    const es = new THREE.Scene();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 top = vec3(0.10,0.12,0.32); vec3 mid = vec3(0.30,0.24,0.42); vec3 low = vec3(0.45,0.25,0.18); gl_FragColor = vec4(h > 0. ? mix(mid, top, h) : mix(mid, low, -h), 1.); }'
    }));
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.3, 2.8) }));
    moon.position.set(-4, 6, 5);
    const lan = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.1, 0.3) }));
    lan.position.set(5, -3, 4);
    es.add(sky, moon, lan);
    const rt = pmrem.fromScene(es, 0.04);
    scene.environment = keep(rt.texture);
    es.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    keep(rt);
  }

  // ----- Ánh sáng: trăng vàng ấm từ trên trái, ánh đèn lồng cam từ dưới, viền xanh đêm -----
  const hemi = new THREE.HemisphereLight(0x8d9cff, 0x3a2140, 0.55);
  const moonL = new THREE.DirectionalLight(0xffe0a6, 2.6);
  moonL.castShadow = true;
  moonL.shadow.mapSize.set(lowEnd ? 512 : 1024, lowEnd ? 512 : 1024);
  moonL.shadow.radius = 4;
  moonL.shadow.bias = -0.0006;
  const warm = new THREE.PointLight(0xff8a3c, 0.9, 0, 0);
  const rim = new THREE.DirectionalLight(0x7f8cff, 0.7);
  scene.add(hemi, moonL, moonL.target, warm, rim, rim.target);

  // ----- Nền: ảnh trời đêm 2D của game (gradient, quầng trăng, mái đình) -----
  let bgTex = null;

  // ----- Sao lấp lánh -----
  const starMat = keep(new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uPR: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute float aP; attribute float aS; attribute float aR; uniform float uT; uniform float uPR; varying float vA;' +
      'void main(){ vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uT * aS + aP)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = aR * uPR * 2.2; }',
    fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(1., 0.965, 0.88, a * vA); }'
  }));
  let stars = null;

  // ----- Đèn trời (đèn lồng giấy 3D bay lơ lửng) -----
  const lanProfile = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10, y = -0.55 + t * 1.1; lanProfile.push(new THREE.Vector2(0.12 + 0.4 * Math.sin(Math.PI * t), y)); }
  const lanGeo = keep(new THREE.LatheGeometry(lanProfile, 10));
  const lanMat = keep(new THREE.MeshStandardMaterial({ color: 0xd8382f, emissive: 0xff5a1f, emissiveIntensity: 1.25, roughness: 0.85, flatShading: true }));
  const capGeo = keep(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10));
  const goldMat = keep(new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 0.85, roughness: 0.35 }));
  const lanGlowTex = keep(glowTexture('rgba(255,159,67,0.75)', 'rgba(255,159,67,0)'));
  const lanGlowMat = keep(new THREE.SpriteMaterial({ map: lanGlowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  const lanterns = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(lanGeo, lanMat);
    const c1 = new THREE.Mesh(capGeo, goldMat); c1.position.y = 0.57;
    const c2 = new THREE.Mesh(capGeo, goldMat); c2.position.y = -0.57;
    const glow = new THREE.Sprite(lanGlowMat); glow.scale.set(3.4, 3.4, 1);
    g.add(glow, body, c1, c2);
    scene.add(g);
    lanterns.push({ g, body, sx: 0, sy: 0, z: 0, s: 1, v: 0, p: Math.random() * TAU, spin: (Math.random() - 0.5) * 0.6 });
  }

  // ----- Bóng đổ lên tấm "màn" vô hình sau bánh -----
  const catcherMat = keep(new THREE.ShadowMaterial({ opacity: 0.2, color: 0x05030f }));
  const catcher = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), catcherMat);
  catcher.receiveShadow = true;
  scene.add(catcher);

  // ----- Phi tiêu: mũi thép + thân tre có tua (gộp thành hai khối) -----
  const TIP = DL * 0.14, TAS = DL * 0.24, SHAFT = DL - TIP - TAS * 0.6;
  const tipGeo = keep((() => { const g = new THREE.ConeGeometry(DW * 0.45, TIP, 12); g.rotateZ(Math.PI / 2); g.translate(TIP / 2, 0, 0); return g; })());
  function dartBody(old) {
    const parts = [];
    const cyl = (r0, r1, len, x, col) => { const g = new THREE.CylinderGeometry(r0, r1, len, 12); g.rotateZ(Math.PI / 2); g.translate(x + len / 2, 0, 0); parts.push(paint(g, col)); };
    cyl(DW * 0.42, DW * 0.48, SHAFT + 0.01, TIP - 0.005, old ? 0x8f7244 : 0xe0bf73);
    for (const k of [0.42, 0.66]) cyl(DW * 0.53, DW * 0.53, DW * 0.3, DL * k, old ? 0x4a3418 : 0x7a5018);
    cyl(DW * 0.62, DW * 0.62, DW * 0.6, DL - TAS - DW * 0.4, old ? 0x3e2850 : 0xffd24a);
    const s = new THREE.Shape();
    s.moveTo(DL - TAS, -DW * 0.5); s.lineTo(DL, -DW * 1.3); s.lineTo(DL - TAS * 0.25, 0); s.lineTo(DL, DW * 1.3); s.lineTo(DL - TAS, DW * 0.5); s.closePath();
    for (let k = 0; k < 2; k++) {
      const g = new THREE.ExtrudeGeometry(s, { depth: DW * 0.14, bevelEnabled: false });
      g.translate(0, 0, -DW * 0.07);
      if (k) g.rotateX(Math.PI / 2);
      parts.push(paint(g, old ? 0x5b3b6e : 0xd8382f));
    }
    return merge(parts);
  }
  const dartGeoNew = keep(dartBody(false)), dartGeoOld = keep(dartBody(true));
  const steelMat = keep(new THREE.MeshStandardMaterial({ color: 0xd7dce6, metalness: 0.95, roughness: 0.25, envMapIntensity: 1.2 }));
  const dartMat = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 }));
  const trailGeo = keep((() => { const g = new THREE.PlaneGeometry(DL * 0.5, DW * 0.6); g.translate(DL * 1.25, 0, 0); return g; })());
  const trailMat = keep(new THREE.MeshBasicMaterial({ color: 0xffe7a3, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
  function makeDart(trail) {
    const g = new THREE.Group();
    const tip = new THREE.Mesh(tipGeo, steelMat), body = new THREE.Mesh(dartGeoNew, dartMat);
    tip.castShadow = body.castShadow = true; body.receiveShadow = true;
    g.add(tip, body); g.userData.body = body;
    if (trail) g.add(new THREE.Mesh(trailGeo, trailMat));
    return g;
  }
  function setOld(d, old) { d.userData.body.geometry = old ? dartGeoOld : dartGeoNew; }
  function pool(parent, trail) {
    const list = [];
    return {
      get(i) { if (!list[i]) { list[i] = makeDart(trail); parent.add(list[i]); } list[i].visible = true; return list[i]; },
      hideFrom(n) { for (let i = n; i < list.length; i++) list[i].visible = false; }
    };
  }

  // ----- Hạt sen -----
  const seedGeo = keep(new THREE.SphereGeometry(1, 16, 10));
  const seedMat = keep(new THREE.MeshStandardMaterial({ color: 0xe9f2d2, roughness: 0.5 }));
  const seedDotMat = keep(new THREE.MeshStandardMaterial({ color: 0x5f8a3b, roughness: 0.6 }));

  // ----- Cây cảnh: bánh xoay -----
  const tiltG = new THREE.Group(); scene.add(tiltG);           // xoay ngả quanh điểm cắm đáy bánh
  const cakeG = new THREE.Group(); tiltG.add(cakeG);
  const shardG = new THREE.Group(); tiltG.add(shardG);          // mảnh vỡ và phi tiêu văng khi qua màn
  const flatG = new THREE.Group(); scene.add(flatG);            // phi tiêu bay/chờ/rơi, nằm trên mặt màn hình
  const bossGlowTex = keep(glowTexture('rgba(255,120,80,0.6)', 'rgba(255,120,80,0)'));
  const bossGlow = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: bossGlowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
  bossGlow.scale.set(3.4, 3.4, 1); bossGlow.position.z = -0.4;
  cakeG.add(bossGlow);
  const stuckPool = pool(cakeG, false), debrisPool = pool(shardG, false), flyPool = pool(flatG, true), soloPool = pool(flatG, false);
  const seeds = [];

  // Mô hình từng loại bánh, dựng một lần rồi dùng lại
  const kinds = {};
  function kindModel(kind) {
    if (kinds[kind]) return kinds[kind];
    const pal = opts.palette(kind), B = bodyOf(kind), F = frontOf(kind);
    // ảnh mặt bánh: dùng chính hàm vẽ 2D của game làm vân mặt, phần nổi dựng thêm bằng khối thật
    const c = document.createElement('canvas'); c.width = c.height = TEX;
    const b = c.getContext('2d');
    b.fillStyle = pal[1]; b.fillRect(0, 0, TEX, TEX);
    b.translate(TEX / 2, TEX / 2);
    opts.drawBody(b, kind, TEXR);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    tex.repeat.set(TEXR / TEX, TEXR / TEX); tex.offset.set(0.5, 0.5);
    const metal = kind === 'trong';
    const face = new THREE.MeshStandardMaterial({
      map: tex, bumpMap: tex, bumpScale: kind === 'trang' ? 3 : 2, roughness: metal ? 0.42 : kind === 'trang' ? 0.95 : 0.72, metalness: metal ? 0.55 : 0,
      emissive: kind === 'trang' ? 0xffe7a3 : 0xffffff, emissiveMap: kind === 'trang' ? tex : null, emissiveIntensity: 0, envMapIntensity: 0.7
    });
    const side = new THREE.MeshStandardMaterial({ color: new THREE.Color(pal[1]).lerp(new THREE.Color(pal[2]), 0.35), roughness: metal ? 0.4 : 0.85, metalness: metal ? 0.6 : 0, envMapIntensity: 0.7 });
    const outline = (a0, a1, wedge) => {
      const s = new THREE.Shape(), N = Math.max(8, Math.ceil(160 * (a1 - a0) / TAU));
      if (wedge) s.moveTo(0, 0);
      for (let i = 0; i <= N; i++) {
        const a = a0 + (a1 - a0) * i / N, r = radAt(kind, a) - B.bs;
        (i || wedge) ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      s.closePath();
      return s;
    };
    const bodyGeo = extrude(outline(0, TAU, false), B.depth, B.bt, B.bs, B.seg);
    const body = new THREE.Mesh(bodyGeo, [face, side]);
    body.castShadow = body.receiveShadow = true;
    const group = new THREE.Group(); group.add(body);

    // phần nổi trên mặt bánh
    const reliefParts = [];
    let reliefMat;
    if (WAVY[kind]) {
      const petals = kind === 'bossNuong' ? 10 : 8;
      const ps = new THREE.Shape(); ps.absellipse(0, 0.42, 0.085, 0.25, 0, TAU, false, 0);
      for (let i = 0; i < petals; i++) { const g = extrude(ps, 0.012, 0.016, 0.014, 2); g.rotateZ(i / petals * TAU); g.translate(0, 0, F + 0.01); reliefParts.push(g); }
      for (const rr of kind === 'bossNuong' ? [0.78, 0.7] : [0.78]) { const t = new THREE.TorusGeometry(rr, 0.016, 6, 96); t.translate(0, 0, F); reliefParts.push(t); }
      const bead = new THREE.SphereGeometry(0.13, 20, 10); bead.scale(1, 1, 0.35); bead.translate(0, 0, F); reliefParts.push(bead);
      const col = new THREE.Color(pal[0]).lerp(new THREE.Color(kind === 'deo' ? '#ffffff' : '#ffe2a0'), 0.25);
      reliefMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, envMapIntensity: 0.7 });
    } else if (kind === 'sao') {
      const g = extrude(starShape(5, 0.72, 0.3, Math.PI / 2), 0.03, 0.03, 0.025, 2); g.translate(0, 0, F + 0.02); reliefParts.push(g);
      const t = new THREE.TorusGeometry(0.9, 0.022, 6, 96); t.translate(0, 0, F); reliefParts.push(t);
      reliefMat = new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 0.7, roughness: 0.3, emissive: 0xff9a20, emissiveIntensity: 0.18 });
    } else if (kind === 'trong') {
      const g = extrude(starShape(14, 0.4, 0.12, 0), 0.015, 0.015, 0.012, 2); g.translate(0, 0, F + 0.01); reliefParts.push(g);
      for (const rr of [0.92, 0.78, 0.62, 0.46]) { const t = new THREE.TorusGeometry(rr, 0.011, 5, 96); t.translate(0, 0, F); reliefParts.push(t); }
      reliefMat = new THREE.MeshStandardMaterial({ color: 0xd9ad62, metalness: 0.8, roughness: 0.35 });
    }
    if (reliefParts.length) {
      const relief = new THREE.Mesh(merge(reliefParts), reliefMat);
      relief.castShadow = relief.receiveShadow = true;
      group.add(relief);
    }
    cakeG.add(group);
    group.visible = false;
    kinds[kind] = { group, face, side, tex, outline, wedges: [], reliefMat };
    return kinds[kind];
  }
  // mảnh vỡ: cùng đường viền và vân mặt, cắt theo cung như bản 2D
  function wedge(km, kind, i, a0, a1) {
    if (km.wedges[i]) return km.wedges[i];
    const B = bodyOf(kind);
    const geo = extrude(km.outline(-a1, -a0, true), B.depth, B.bt * 0.7, B.bs * 0.5, 1);
    const mid = -(a0 + a1) / 2, c = new THREE.Vector3(Math.cos(mid) * 0.5, Math.sin(mid) * 0.5, 0);
    const holder = new THREE.Group(), spin = new THREE.Group(), mesh = new THREE.Mesh(geo, [km.face, km.side]);
    mesh.castShadow = true; mesh.receiveShadow = true;
    spin.position.copy(c); mesh.position.copy(c).multiplyScalar(-1);
    spin.add(mesh); holder.add(spin);
    holder.userData = { spin, rx: (Math.random() - 0.5) * 7, ry: (Math.random() - 0.5) * 7 };
    shardG.add(holder);
    km.wedges[i] = holder;
    return holder;
  }

  // ----- Kích thước -----
  let W = 1, H = 1, D = 1, R = 50, L = null;
  function toWorld(v, x, y, z) { return v.set(x - W / 2, H / 2 - y, z || 0); }
  function spreadAt(sx, sy, z, v) { const k = (D - z) / D; return v.set((sx - W / 2) * k, (H / 2 - sy) * k, z); }
  function resize(w, h, lay, bgCanvas) {
    W = w; H = h; L = lay; R = lay.R;
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    D = (H / 2) / Math.tan(FOV / 2 * Math.PI / 180);
    cam.near = D * 0.2; cam.far = D * 4; cam.updateProjectionMatrix();
    starMat.uniforms.uPR.value = renderer.getPixelRatio();
    if (bgCanvas) {
      if (bgTex) bgTex.dispose();
      bgTex = new THREE.CanvasTexture(bgCanvas); bgTex.colorSpace = THREE.SRGBColorSpace;
      scene.background = bgTex;
    }
    // sao ở xa phía sau
    if (stars) { scene.remove(stars); stars.geometry.dispose(); }
    const n = Math.round(W * H / 5200), pos = new Float32Array(n * 3), aP = new Float32Array(n), aS = new Float32Array(n), aR = new Float32Array(n), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      spreadAt(Math.random() * W, Math.random() * H * 0.8, -D * 1.4, v);
      pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
      aP[i] = Math.random() * TAU; aS[i] = 0.6 + Math.random() * 1.8; aR[i] = 0.5 + Math.random() * 1.3;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('aP', new THREE.BufferAttribute(aP, 1)); sg.setAttribute('aS', new THREE.BufferAttribute(aS, 1)); sg.setAttribute('aR', new THREE.BufferAttribute(aR, 1));
    stars = new THREE.Points(sg, starMat); stars.renderOrder = -2; stars.frustumCulled = false;
    scene.add(stars);
    lanterns.forEach((l, i) => {
      l.sx = (i + 0.2 + Math.random() * 0.6) / lanterns.length * W;
      l.sy = H * (0.15 + Math.random() * 0.75);
      l.z = -D * (0.15 + Math.random() * 0.6);
      l.s = (20 + Math.random() * 12) * (D - l.z) / D * Math.min(1.4, Math.max(0.8, Math.min(W, H) / 500));
      l.v = 8 + Math.random() * 10;
    });
    // ánh sáng và bóng theo cỡ bánh
    const sc = moonL.shadow.camera, ext = R * 2.6;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = R * 0.5; sc.far = R * 10; sc.updateProjectionMatrix();
    moonL.shadow.normalBias = R * 0.01;
    catcher.scale.set(W * 2, H * 2, 1);
  }

  // ----- Mỗi khung hình -----
  const tmp = new THREE.Vector3();
  let lastT = 0, slow = 0, frames = 0, quality = 2, dead = false, curKind = null;
  function render(S) {
    if (dead) return;
    const t = S.time, dt = lastT ? Math.min(0.05, Math.max(0, t - lastT)) : 0; lastT = t;
    const st = S.st, Lc = L;
    starMat.uniforms.uT.value = t;
    cam.position.set(S.shx, -S.shy, D);
    cam.lookAt(S.shx, -S.shy, 0);

    for (const l of lanterns) {
      if (!RM) { l.sy -= l.v * dt * 0.6; if (l.sy < -H * 0.15) { l.sy = H * 1.05; } }
      const x = l.sx + Math.sin(t * 0.4 + l.p) * 10;
      spreadAt(x, l.sy, l.z, l.g.position);
      l.g.scale.setScalar(l.s);
      l.g.rotation.z = Math.sin(t * 0.9 + l.p) * 0.08;
      l.body.rotation.y = t * l.spin + l.p;
    }

    // tâm bánh và điểm cắm
    const cx = Lc.cx - W / 2, cy = H / 2 - Lc.cy;
    toWorld(tiltG.position, Lc.cx, Lc.cy + Lc.R, 0);
    tiltG.rotation.x = -TILT;
    moonL.position.set(cx - R * 2.2, cy + R * 3.6, R * 4.2);
    moonL.target.position.set(cx, cy, 0);
    rim.position.set(cx + R * 3, cy - R * 1, -R * 3); rim.target.position.set(cx, cy, 0);
    warm.position.set(cx + R * 0.6, cy - R * 2.6, R * 2);
    catcher.position.set(cx, cy, -R * 1.1);

    const playing = st && S.state !== 'break';
    const kind = st ? st.kind : null;
    const km = kind ? kindModel(kind) : null;
    if (curKind !== kind) { for (const k in kinds) kinds[k].group.visible = false; curKind = kind; }
    cakeG.visible = !!playing;
    shardG.visible = !!st && S.state === 'break';
    if (playing) {
      km.group.visible = true;
      const sc = S.spawn < 1 ? Math.max(0.001, S.easeBack(S.spawn)) : 1;
      cakeG.position.set(0, R + S.kick * R * 0.06, 0);
      cakeG.scale.setScalar(R * sc);
      cakeG.rotation.z = -st.ang;
      bossGlow.visible = !!st.boss;
      km.face.emissiveIntensity = (kind === 'trang' ? 0.22 : 0) + S.flash * 0.22;
      // phi tiêu đã cắm
      let i = 0;
      for (const o of st.stuck) {
        const d = stuckPool.get(i++);
        setOld(d, o.old);
        const a = -o.a;
        let wob = 0;
        if (o.wob > 0 && !RM) wob = Math.sin(o.wob * 30) * 0.06 * o.wob;
        d.position.set(Math.cos(a) * (1 - PEN), Math.sin(a) * (1 - PEN), 0);
        d.rotation.set(0, 0, a - wob);
        d.scale.setScalar(1);
      }
      stuckPool.hideFrom(i);
      // hạt sen ở mép
      let j = 0;
      for (const sd of st.seedList) {
        let s = seeds[j];
        if (!s) {
          s = new THREE.Group();
          const e = new THREE.Mesh(seedGeo, seedMat); e.scale.set(0.075, 0.055, 0.055); e.castShadow = true;
          const dot = new THREE.Mesh(seedGeo, seedDotMat); dot.scale.setScalar(0.016); dot.position.set(0.06, 0, 0.03);
          s.add(e, dot); cakeG.add(s); seeds[j] = s;
        }
        s.visible = true;
        const a = -sd.a, r = 1 + 0.055;
        s.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
        s.rotation.set(0, 0, a);
        j++;
      }
      for (; j < seeds.length; j++) seeds[j].visible = false;
    } else {
      stuckPool.hideFrom(0);
    }
    // mảnh vỡ 3D
    if (st && S.state === 'break' && km) {
      for (const k in kinds) for (const w of kinds[k].wedges) if (w) w.visible = false;
      S.pieces.forEach((p, i) => {
        const h = wedge(km, kind, i, p.a0, p.a1);
        h.visible = true;
        h.position.set(p.x - Lc.cx, Lc.cy + Lc.R - p.y, 0);
        h.scale.setScalar(R);
        h.rotation.set(0, 0, -p.rot);
        const u = h.userData, k = RM ? 0.3 : 1;
        u.spin.rotation.set(u.rx * S.stateT * k, u.ry * S.stateT * k, 0);
      });
      let i = 0;
      for (const d of S.debris) {
        const m = debrisPool.get(i++);
        setOld(m, d.old);
        m.position.set(d.x - Lc.cx, Lc.cy + Lc.R - d.y, 0);
        m.scale.setScalar(R);
        m.rotation.set(RM ? 0 : S.stateT * 4, 0, -d.rot);
      }
      debrisPool.hideFrom(i);
    } else {
      for (const k in kinds) for (const w of kinds[k].wedges) if (w) w.visible = false;
      debrisPool.hideFrom(0);
    }

    // phi tiêu bay, phi tiêu chờ, phi tiêu rơi
    let f = 0;
    if (st && S.state !== 'menu') for (const fl of S.flying) {
      const d = flyPool.get(f++);
      toWorld(d.position, Lc.tx, fl.tip, 0); d.scale.setScalar(R); d.rotation.set(0, 0, -Math.PI / 2);
    }
    flyPool.hideFrom(f);
    let s = 0;
    if (st && S.state === 'play' && st.left > 0) {
      const rise = Math.min(1, S.ready), y = Lc.ty - Lc.dl + (1 - S.easeOut(rise)) * Lc.dl * 0.5;
      const d = soloPool.get(s++);
      toWorld(d.position, Lc.tx, y, 0); d.scale.setScalar(R); d.rotation.set(0, 0, -Math.PI / 2);
    }
    if (S.falling) {
      const d = soloPool.get(s++);
      toWorld(d.position, S.falling.x, S.falling.y, 0); d.scale.setScalar(R); d.rotation.set(RM ? 0 : t * 5, 0, -S.falling.rot);
    }
    soloPool.hideFrom(s);

    renderer.render(scene, cam);

    // máy yếu: khung chậm liên tục thì hạ độ nét, rồi tắt bóng đổ
    if (quality > 0 && dt > 0) {
      frames++; if (dt > 0.034) slow++;
      if (frames >= 60) {
        if (slow > 40) {
          quality--;
          if (quality === 1) renderer.setPixelRatio(1);
          else { renderer.shadowMap.enabled = false; moonL.castShadow = false; scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); }); }
          renderer.setSize(W, H, false);
          starMat.uniforms.uPR.value = renderer.getPixelRatio();
        }
        frames = 0; slow = 0;
      }
    }
  }

  function onLost(e) { e.preventDefault(); if (!dead && opts.onLost) opts.onLost(); }
  canvas.addEventListener('webglcontextlost', onLost);

  function destroy() {
    if (dead) return; dead = true;
    canvas.removeEventListener('webglcontextlost', onLost);
    const mats = new Set(), geos = new Set();
    scene.traverse((o) => {
      if (o.geometry) geos.add(o.geometry);
      if (o.material) [].concat(o.material).forEach((m) => mats.add(m));
    });
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    for (const k in kinds) kinds[k].tex.dispose();
    disposables.forEach((x) => { try { x.dispose(); } catch (e) {} });
    if (bgTex) bgTex.dispose();
    try { pmrem.dispose(); } catch (e) {}
    try { renderer.dispose(); } catch (e) {}
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }

  return { name: '3d', render, resize, destroy };
}

if (typeof window !== 'undefined') {
  window.PT3D = { create: createView, three: THREE.REVISION };
  try { window.dispatchEvent(new Event('pt3d-ready')); } catch (e) {}
}
