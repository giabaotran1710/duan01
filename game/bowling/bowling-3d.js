// Bowling - làn chơi 3D vẽ bằng Three.js trên WebGL2.
// Tệp này chỉ VẼ: mỗi khung hình bowling.html đưa vào trạng thái mô phỏng (bowling-core.js) và máy quay,
// tệp này dựng lại cảnh từ đó. Luật, điểm, vật lý, kéo ná vẫn nằm ở bowling.html nên bản 3D và bản 2D chơi y hệt nhau.
// Máy quay 3D dùng ĐÚNG phép chiếu của bản 2D (tiêu cự f, đường chân trời hor, tâm cxS, độ cao camH),
// nên toạ độ kéo ná, dây ná, hạt bay vẽ trên lớp canvas 2D phía trên trùng khít với bóng 3D.
// Toạ độ: mô phỏng (x, y, z) -> Three.js (x, y, -z).
import * as THREE from '../game-bida/vendor/three.module.min.js';

const PIN_H = 0.38;
const PROF = [[0, .026], [.08, .043], [.24, .061], [.4, .053], [.56, .03], [.66, .024], [.78, .032], [.9, .029], [.97, .016], [1, 0]];
const SPOTS = [[0, 0], [-0.1524, 0.264], [0.1524, 0.264], [-0.3048, 0.528], [0, 0.528], [0.3048, 0.528],
  [-0.4572, 0.792], [-0.1524, 0.792], [0.1524, 0.792], [0.4572, 0.792]];

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

export function createView(opts) {
  const BW = opts.BW, host = opts.host || document.body;
  const nav = navigator;
  const lowEnd = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 3);
  const dpr = window.devicePixelRatio || 1;
  const LANE = BW.LANE, GUT = BW.GUT, HEAD = BW.HEAD, PIT = BW.PIT, DECK = BW.DECK, BALL_R = BW.BALL_R;
  const SIDE = GUT + 0.35, PITB = PIT + 0.6;

  // ----- Renderer -----
  const canvas = document.createElement('canvas');
  canvas.id = 'gl';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  const ctx = canvas.getContext('webgl2', { antialias: dpr < 2, alpha: false, powerPreference: lowEnd ? 'low-power' : 'default', stencil: false });
  if (!ctx) throw new Error('Không có WebGL2');
  const renderer = new THREE.WebGLRenderer({ canvas, context: ctx });
  renderer.setPixelRatio(Math.min(dpr, lowEnd ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (opts.before && opts.before.parentNode) opts.before.parentNode.insertBefore(canvas, opts.before);
  else host.insertBefore(canvas, host.firstChild);

  const scene = new THREE.Scene();
  const NIGHT = new THREE.Color(0x1a1236);
  scene.background = NIGHT;
  scene.fog = new THREE.Fog(0x1a1236, 16, 46);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.05, 70);
  cam.matrixAutoUpdate = true;

  const disposables = [];
  const keep = (o) => { disposables.push(o); return o; };
  const tex = (c, srgb = true) => {
    const t = keep(new THREE.CanvasTexture(c));
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };

  // ----- Môi trường phản chiếu: căn phòng tối với dải đèn trần trắng, viền neon hồng/xanh -----
  (function () {
    const pm = new THREE.PMREMGenerator(renderer);
    const env = new THREE.Scene();
    const box = new THREE.Mesh(new THREE.BoxGeometry(20, 8, 40), new THREE.MeshBasicMaterial({ color: 0x1c1438, side: THREE.BackSide }));
    box.position.y = 3; env.add(box);
    const panel = (w, h, d, col, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); env.add(m); return m; };
    for (let z = -16; z <= 16; z += 4) panel(3.2, 0.1, 1.1, 0xfff1d8, 0, 6.9, z);
    panel(0.15, 0.15, 36, 0xff4f9a, -4, 5.5, 0); panel(0.15, 0.15, 36, 0x3de3ff, 4, 5.5, 0);
    panel(4, 1, 0.1, 0x3d2a7a, 0, 2.5, -19.8);
    const rt = pm.fromScene(env, 0.04);
    scene.environment = rt.texture;
    keep(rt);
    env.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    pm.dispose();
  })();

  // ----- Ánh sáng -----
  const hemi = new THREE.HemisphereLight(0xd9ccff, 0x2a1830, 0.55);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.2);
  sun.castShadow = true;
  const SMX = lowEnd ? 256 : 512, SMZ = lowEnd ? 1024 : 2048;
  sun.shadow.mapSize.set(SMX, SMZ);
  sun.shadow.camera.up.set(0, 0, 1);
  sun.shadow.camera.left = -1.5; sun.shadow.camera.right = 1.5;
  sun.shadow.camera.top = 11.5; sun.shadow.camera.bottom = -11.5;
  sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 14;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  const deckLight = new THREE.PointLight(0xffe2b8, 3.2, 6, 1.6);
  deckLight.position.set(0, 1.3, -(HEAD + 0.1));
  const pinkL = new THREE.PointLight(0xff4f9a, 1.6, 4, 2); pinkL.position.set(-GUT - 0.1, 0.5, -(PIT + 0.1));
  const cyanL = new THREE.PointLight(0x3de3ff, 1.6, 4, 2); cyanL.position.set(GUT + 0.1, 0.5, -(PIT + 0.1));
  scene.add(hemi, sun, sun.target, deckLight, pinkL, cyanL);

  // ----- Mặt làn: ảnh ván gỗ vẽ bằng canvas (dầu, mũi tên, mũi tên dốc vẽ lại khi đổi khung) -----
  const LW = 256, LH = 2048;
  const laneC = mkCanvas(LW, LH), lg = laneC.getContext('2d');
  const laneRC = mkCanvas(4, 512), lrg = laneRC.getContext('2d');
  const boardC = mkCanvas(LW, 512), bgc = boardC.getContext('2d');
  const zy = (z) => (1 - z / PIT) * LH;          // z (m) -> hàng điểm ảnh trên ảnh làn
  const xpx = (x) => (x + LANE) / (2 * LANE) * LW;
  function drawBoards(c2, w, h, seed, base) {
    const r = rnd(seed), n = 39, bw = w / n;
    for (let i = 0; i < n; i++) {
      const l = (r() - 0.5) * 14;
      c2.fillStyle = `hsl(${30 + (r() - 0.5) * 4},${base[0]}%,${base[1] + l * 0.4}%)`;
      c2.fillRect(i * bw, 0, bw + 1, h);
      // vân gỗ chạy dọc ván
      for (let k = 0; k < 6; k++) {
        c2.strokeStyle = `rgba(${r() < 0.5 ? '120,70,30' : '255,230,190'},${0.05 + r() * 0.07})`;
        c2.lineWidth = 0.6 + r() * 0.8;
        const x0 = i * bw + r() * bw;
        c2.beginPath(); c2.moveTo(x0, 0);
        for (let y = 0; y <= h; y += h / 16) c2.lineTo(x0 + Math.sin(y * 0.01 + r() * 6) * 0.6, y);
        c2.stroke();
      }
      c2.fillStyle = 'rgba(90,48,18,.35)'; c2.fillRect(Math.round(i * bw), 0, 1, h);
    }
  }
  drawBoards(bgc, LW, 512, 7, [52, 62]);
  const laneBase = mkCanvas(LW, LH), lbg = laneBase.getContext('2d');
  drawBoards(lbg, LW, LH, 3, [55, 64]);
  // phần đầu làn gỗ thích sáng hơn, giữa làn gỗ thông sậm hơn một chút
  (function () {
    const gr = lbg.createLinearGradient(0, 0, 0, LH);
    gr.addColorStop(0, 'rgba(255,240,215,.10)'); gr.addColorStop(zy(HEAD - 1) / LH, 'rgba(120,60,20,.06)');
    gr.addColorStop(zy(5) / LH, 'rgba(120,60,20,.10)'); gr.addColorStop(zy(4.6) / LH, 'rgba(255,240,215,.08)'); gr.addColorStop(1, 'rgba(255,240,215,.12)');
    lbg.fillStyle = gr; lbg.fillRect(0, 0, LW, LH);
  })();
  const laneTex = tex(laneC); laneTex.generateMipmaps = true;
  const laneRough = tex(laneRC, false);
  const boardTex = tex(boardC);
  boardTex.wrapS = boardTex.wrapT = THREE.RepeatWrapping;
  let laneKey = '';
  function drawLane(cond, dir) {
    const key = cond.oil + '|' + (cond.tilt ? dir : 0);
    if (key === laneKey) return;
    laneKey = key;
    lg.drawImage(laneBase, 0, 0);
    // dầu: hơi sáng, kèm mép dầu
    lg.fillStyle = 'rgba(255,250,235,.06)'; lg.fillRect(0, zy(cond.oil), LW, LH - zy(cond.oil));
    lg.fillStyle = 'rgba(255,250,235,.10)'; lg.fillRect(0, zy(cond.oil + 0.05), LW, zy(cond.oil - 0.05) - zy(cond.oil + 0.05));
    // sàn ki sáng hơn + chấm vị trí ki
    lg.fillStyle = 'rgba(255,236,200,.18)'; lg.fillRect(0, 0, LW, zy(HEAD - 0.35));
    lg.fillStyle = 'rgba(90,40,14,.55)';
    SPOTS.forEach((s) => { lg.beginPath(); lg.ellipse(xpx(s[0]), zy(HEAD + s[1]), 3.2, 1.4, 0, 0, 6.29); lg.fill(); });
    // mũi tên ngắm và chấm
    lg.fillStyle = '#7d3f1d';
    for (let ar = 0; ar < 7; ar++) {
      const ax = -LANE + (5 + ar * 5) * (2 * LANE / 39) - 0.013, off = Math.abs(ar - 3) * 0.12;
      lg.beginPath(); lg.moveTo(xpx(ax), zy(4.9 - off)); lg.lineTo(xpx(ax - 0.022), zy(4.5 - off)); lg.lineTo(xpx(ax + 0.022), zy(4.5 - off)); lg.closePath(); lg.fill();
      lg.beginPath(); lg.ellipse(xpx(ax), zy(2.1), 2.6, 1.2, 0, 0, 6.29); lg.fill();
    }
    // làn nghiêng: mũi tên chỉ hướng dốc
    if (cond.tilt) {
      lg.fillStyle = 'rgba(61,227,255,.55)';
      for (let tz = 6; tz < 17; tz += 3.5) for (let tx = -0.3; tx <= 0.31; tx += 0.3) {
        lg.beginPath(); lg.moveTo(xpx(tx + dir * 0.06), zy(tz)); lg.lineTo(xpx(tx - dir * 0.05), zy(tz - 0.25)); lg.lineTo(xpx(tx - dir * 0.05), zy(tz + 0.25)); lg.closePath(); lg.fill();
      }
    }
    laneTex.needsUpdate = true;
    // độ nhám: lớp dầu bóng loáng, phần khô mờ hơn
    for (let y = 0; y < 512; y++) {
      const z = (1 - y / 512) * PIT, k = z < cond.oil ? 0 : Math.min(1, (z - cond.oil) / 2.2);
      const r = z > HEAD - 0.35 ? 0.3 : 0.12 + 0.26 * k;
      const v = Math.round(r * 255);
      lrg.fillStyle = `rgb(${v},${v},${v})`; lrg.fillRect(0, y, 4, 1);
    }
    laneRough.needsUpdate = true;
  }

  // ----- Dựng sàn -----
  const geos = [], mats = [];
  const G = (g) => { geos.push(g); return g; };
  const Mt = (m) => { mats.push(m); return m; };
  function flat(w, d, x, y, z0, z1, mat, recv = true) {
    const m = new THREE.Mesh(G(new THREE.PlaneGeometry(w, z1 - z0)), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, -(z0 + z1) / 2); m.receiveShadow = recv; scene.add(m); return m;
  }
  const laneMat = Mt(new THREE.MeshStandardMaterial({ map: laneTex, roughnessMap: laneRough, roughness: 1, metalness: 0, envMapIntensity: 0.9 }));
  flat(2 * LANE, 0, 0, 0, 0, PIT, laneMat);
  // sàn ném (approach) và vạch ném
  const appTex = boardTex.clone(); keep(appTex); appTex.needsUpdate = true; appTex.repeat.set(2 * SIDE / (2 * LANE), 2.6);
  const appMat = Mt(new THREE.MeshStandardMaterial({ map: appTex, color: 0xf0d8b8, roughness: 0.32, envMapIntensity: 0.7 }));
  flat(2 * SIDE, 0, 0, -0.001, -6, 0, appMat);
  const foul = new THREE.Mesh(G(new THREE.BoxGeometry(2 * SIDE, 0.004, 0.06)), Mt(new THREE.MeshStandardMaterial({ color: 0xd8283a, roughness: 0.4, emissive: 0x3a0008 })));
  foul.position.set(0, 0.001, 0); foul.receiveShadow = true; scene.add(foul);
  // chấm đứng trên sàn ném
  (function () {
    const dg = G(new THREE.CircleGeometry(0.011, 12)), dm = Mt(new THREE.MeshStandardMaterial({ color: 0x5a2a10, roughness: 0.5 }));
    [-0.4, -0.25, -0.1, 0.1, 0.25, 0.4, 0].forEach((x) => [-0.9, -3.6].forEach((z) => {
      const d = new THREE.Mesh(dg, dm); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.0005, -z); scene.add(d);
    }));
  })();
  // rãnh hai bên: nửa ống kim loại
  const gutR = (GUT - LANE) / 2;
  const gutMat = Mt(new THREE.MeshStandardMaterial({ color: 0x4a4266, metalness: 0.75, roughness: 0.32, side: THREE.DoubleSide }));
  const gutGeo = G(new THREE.CylinderGeometry(gutR, gutR, PIT, 20, 1, true, -Math.PI / 2, Math.PI));
  [-1, 1].forEach((sg) => {
    const m = new THREE.Mesh(gutGeo, gutMat);
    m.rotation.x = Math.PI / 2; m.position.set(sg * (LANE + gutR), -0.07 + gutR, -PIT / 2);
    m.receiveShadow = true; scene.add(m);
  });
  // gờ ngăn giữa các làn
  const capMat = Mt(new THREE.MeshStandardMaterial({ color: 0x241a46, roughness: 0.45, metalness: 0.2 }));
  const capGeo = G(new THREE.BoxGeometry(0.35, 0.05, PIT + 6));
  [-1, 1].forEach((sg) => { const m = new THREE.Mesh(capGeo, capMat); m.position.set(sg * (GUT + 0.175), 0.0, -(PIT - 6) / 2); m.receiveShadow = true; scene.add(m); });
  // làn bên cạnh (sậm, gợi cả dãy làn)
  const nbTex = boardTex.clone(); keep(nbTex); nbTex.needsUpdate = true; nbTex.repeat.set(1, 10);
  const nbMat = Mt(new THREE.MeshStandardMaterial({ map: nbTex, color: 0x9a7a66, roughness: 0.25, envMapIntensity: 0.6 }));
  const nbGut = Mt(new THREE.MeshStandardMaterial({ color: 0x1e1838, roughness: 0.6 }));
  const LS = 2 * SIDE;
  [-2, -1, 1, 2].forEach((k) => {
    flat(2 * LANE, 0, k * LS, 0, 0, PIT, nbMat);
    flat(2 * SIDE - 0.35, 0, k * LS, -0.03, 0, PIT, nbGut, false).position.y = -0.03;
    flat(2 * SIDE, 0, k * LS, -0.001, -6, 0, appMat);
    [-1, 1].forEach((sg) => { const m = new THREE.Mesh(capGeo, capMat); m.position.set(k * LS + sg * (GUT + 0.175), 0, -(PIT - 6) / 2); scene.add(m); });
  });
  // hố ki: nền đen, vách bật hai bên có viền neon
  const black = Mt(new THREE.MeshStandardMaterial({ color: 0x07040f, roughness: 1 }));
  flat(2 * SIDE + 4 * LS, 0, 0, -0.12, PIT, PITB + 0.3, black, false);
  const backPit = new THREE.Mesh(G(new THREE.PlaneGeometry(2 * SIDE + 4 * LS, 0.75)), black);
  backPit.position.set(0, 0.25, -PITB); scene.add(backPit);
  const wallMat = Mt(new THREE.MeshStandardMaterial({ color: 0x2a1d52, roughness: 0.6 }));
  const wallGeo = G(new THREE.BoxGeometry(0.04, 0.62, PITB - DECK));
  const neonGeo = G(new THREE.BoxGeometry(0.03, 0.025, PITB - DECK));
  const neonPink = Mt(new THREE.MeshBasicMaterial({ color: 0xff4f9a })), neonCyan = Mt(new THREE.MeshBasicMaterial({ color: 0x3de3ff }));
  [-1, 1].forEach((sg) => {
    const w = new THREE.Mesh(wallGeo, wallMat); w.position.set(sg * (GUT + 0.02), 0.31, -(DECK + PITB) / 2); w.receiveShadow = true; scene.add(w);
    const n = new THREE.Mesh(neonGeo, sg < 0 ? neonPink : neonCyan); n.position.set(sg * (GUT + 0.02), 0.63, -(DECK + PITB) / 2); scene.add(n);
  });
  // khung che ki (masking unit) có số làn phát sáng
  function maskTex(num, bright) {
    const c = mkCanvas(512, 216), m = c.getContext('2d');
    const draw = () => {
      const gr = m.createLinearGradient(0, 0, 0, 216); gr.addColorStop(0, '#1b1240'); gr.addColorStop(1, '#2c1f5c');
      m.fillStyle = gr; m.fillRect(0, 0, 512, 216);
      m.globalAlpha = bright;
      m.strokeStyle = '#ff4f9a'; m.lineWidth = 7; m.shadowColor = '#ff4f9a'; m.shadowBlur = 18; m.strokeRect(12, 12, 488, 192);
      m.fillStyle = '#3de3ff'; m.shadowColor = '#3de3ff'; m.shadowBlur = 22;
      m.font = '130px Monoton, "Be Vietnam Pro", sans-serif'; m.textAlign = 'center'; m.textBaseline = 'middle';
      m.fillText(String(num), 256, 116); m.shadowBlur = 0; m.globalAlpha = 1;
    };
    draw();
    const t = tex(c); t.userData.redraw = () => { draw(); t.needsUpdate = true; };
    return t;
  }
  const maskTexes = [maskTex(7, 1), maskTex(6, 0.55), maskTex(8, 0.55), maskTex(5, 0.4), maskTex(9, 0.4)];
  const maskGeo = G(new THREE.PlaneGeometry(2 * SIDE, 0.93));
  [0, -1, 1, -2, 2].forEach((k, i) => {
    const m = new THREE.Mesh(maskGeo, Mt(new THREE.MeshBasicMaterial({ map: maskTexes[i], toneMapped: false })));
    m.position.set(k * LS, 1.085, -PITB); scene.add(m);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) maskTexes.forEach((t) => t.userData.redraw()); });
  // tường sau và trần, ống neon chạy dọc trần
  const wallBack = new THREE.Mesh(G(new THREE.PlaneGeometry(40, 3)), Mt(new THREE.MeshStandardMaterial({ color: 0x150e2e, roughness: 0.9 })));
  wallBack.position.set(0, 3.0, -PITB); scene.add(wallBack);
  const ceil = new THREE.Mesh(G(new THREE.PlaneGeometry(40, PITB + 8)), Mt(new THREE.MeshStandardMaterial({ color: 0x120c28, roughness: 0.9 })));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.45, -(PITB - 8) / 2); scene.add(ceil);
  const tubeGeo = G(new THREE.BoxGeometry(0.05, 0.05, PITB + 6));
  [-2.8, -1.4, 1.4, 2.8].forEach((x) => {
    const t = new THREE.Mesh(tubeGeo, x < 0 ? neonPink : neonCyan); t.position.set(x, 3.2, -(PITB - 6) / 2); scene.add(t);
  });

  // ----- Ki: một geometry tiện (lathe) dùng chung cho 20 ki -----
  const pinGeo = (function () {
    const pts = [new THREE.Vector2(0, 0)], n = 44;
    const rAt = (t) => {
      let i = 0; while (i < PROF.length - 2 && PROF[i + 1][0] < t) i++;
      const a = PROF[Math.max(0, i - 1)], b = PROF[i], c = PROF[i + 1], d = PROF[Math.min(PROF.length - 1, i + 2)];
      const u = (t - b[0]) / (c[0] - b[0] || 1);
      // Catmull-Rom trên bán kính cho dáng ki mượt
      const p0 = a[1], p1 = b[1], p2 = c[1], p3 = d[1];
      return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
    };
    for (let k = 0; k <= n; k++) {
      const t = k / n, r = k === n ? 0 : Math.max(0.004, rAt(t));
      pts.push(new THREE.Vector2(r, t * PIN_H));
    }
    // đỉnh ki tròn
    pts.splice(pts.length - 1, 1, new THREE.Vector2(0.011, PIN_H - 0.002), new THREE.Vector2(0, PIN_H));
    const g = G(new THREE.LatheGeometry(pts, lowEnd ? 18 : 28));
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / PIN_H);
    uv.needsUpdate = true;
    return g;
  })();
  const pinC = mkCanvas(4, 512), pc = pinC.getContext('2d');
  (function () {
    const gr = pc.createLinearGradient(0, 512, 0, 0);
    gr.addColorStop(0, '#e9e1d2'); gr.addColorStop(0.3, '#fbf8f1'); gr.addColorStop(1, '#f6f1e7');
    pc.fillStyle = gr; pc.fillRect(0, 0, 4, 512);
    pc.fillStyle = '#d8283a';
    [[.6, .635], [.68, .705]].forEach((r) => pc.fillRect(0, (1 - r[1]) * 512, 4, (r[1] - r[0]) * 512));
  })();
  const pinTex = tex(pinC);
  const pinMat = Mt(new THREE.MeshStandardMaterial({ map: pinTex, roughness: 0.2, metalness: 0, envMapIntensity: 0.75 }));
  const pinFadeOut = Mt(pinMat.clone()); pinFadeOut.transparent = true;
  const pinFadeIn = Mt(pinMat.clone()); pinFadeIn.transparent = true;
  const pinMesh = [], newMesh = [];
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(pinGeo, pinMat); m.castShadow = true; m.receiveShadow = true; m.visible = false; scene.add(m);
    (i < 10 ? pinMesh : newMesh).push(m);
  }

  // ----- Bóng: hình cầu có vân đá cẩm thạch và ba lỗ ngón tay -----
  const ballC = mkCanvas(512, 256), bc = ballC.getContext('2d');
  (function () {
    const r = rnd(11);
    const gr = bc.createLinearGradient(0, 0, 512, 256);
    gr.addColorStop(0, '#2a1478'); gr.addColorStop(0.5, '#4b2bb0'); gr.addColorStop(1, '#22105e');
    bc.fillStyle = gr; bc.fillRect(0, 0, 512, 256);
    for (let k = 0; k < 70; k++) {
      const pink = r() < 0.45;
      bc.strokeStyle = pink ? `rgba(255,79,154,${0.15 + r() * 0.35})` : `rgba(${150 + r() * 80},${120 + r() * 60},255,${0.1 + r() * 0.3})`;
      bc.lineWidth = 1 + r() * 5;
      const y0 = r() * 256, a = 10 + r() * 40, fq = 0.01 + r() * 0.03, ph = r() * 6;
      bc.beginPath();
      for (let x = -10; x <= 522; x += 8) bc.lineTo(x, y0 + Math.sin(x * fq + ph) * a + Math.sin(x * fq * 2.7 + ph) * a * 0.3);
      bc.stroke();
    }
    // lỗ ngón tay ở xích đạo (u = 0,75 nằm trên vòng lăn)
    const hole = (x, y, rr) => {
      const hg = bc.createRadialGradient(x - rr * 0.2, y - rr * 0.2, rr * 0.1, x, y, rr);
      hg.addColorStop(0, '#000'); hg.addColorStop(0.75, '#08031c'); hg.addColorStop(1, 'rgba(150,120,255,.6)');
      bc.fillStyle = hg; bc.beginPath(); bc.arc(x, y, rr, 0, 6.29); bc.fill();
    };
    hole(384 - 15, 120, 7.5); hole(384 + 15, 120, 7.5); hole(384, 150, 8.5);
  })();
  const ballTex = tex(ballC);
  const ballMat = Mt(new THREE.MeshPhysicalMaterial({ map: ballTex, roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.1 }));
  const ballGeo = G(new THREE.SphereGeometry(BALL_R, lowEnd ? 28 : 40, lowEnd ? 18 : 28));
  const ballM = new THREE.Mesh(ballGeo, ballMat);
  ballM.castShadow = true; ballM.rotation.order = 'YXZ'; ballM.visible = false; scene.add(ballM);

  // ----- Tấm chắn trượt, cọc giữa làn, thanh gạt ki -----
  const blkC = mkCanvas(128, 64), kc = blkC.getContext('2d');
  kc.fillStyle = '#ff4f9a'; kc.fillRect(0, 0, 128, 64);
  kc.strokeStyle = 'rgba(20,14,42,.8)'; kc.lineWidth = 12;
  for (let i = -2; i < 8; i++) { kc.beginPath(); kc.moveTo(i * 24, 64); kc.lineTo(i * 24 + 64, 0); kc.stroke(); }
  const blkTex = tex(blkC);
  const blkMat = Mt(new THREE.MeshStandardMaterial({ map: blkTex, roughness: 0.45, emissive: 0x40102a }));
  const blkGeo = G(new THREE.BoxGeometry(0.26, 0.15, 0.12));
  const blocks = [0, 1].map(() => { const m = new THREE.Mesh(blkGeo, blkMat); m.castShadow = true; m.receiveShadow = true; m.visible = false; scene.add(m); return m; });
  const post = new THREE.Group();
  const postM = new THREE.Mesh(G(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 24)), Mt(new THREE.MeshStandardMaterial({ color: 0x3fd6ea, metalness: 0.6, roughness: 0.25, emissive: 0x0a3a44 })));
  postM.position.y = 0.275; postM.castShadow = true;
  const band = new THREE.Mesh(G(new THREE.CylinderGeometry(0.053, 0.053, 0.07, 24)), Mt(new THREE.MeshBasicMaterial({ color: 0xff4f9a })));
  band.position.y = 0.365;
  const cap = new THREE.Mesh(G(new THREE.SphereGeometry(0.05, 16, 8, 0, 6.29, 0, Math.PI / 2)), postM.material);
  cap.position.y = 0.55;
  post.add(postM, band, cap); post.visible = false; scene.add(post);
  const rake = new THREE.Group();
  const rakeBar = new THREE.Mesh(G(new THREE.BoxGeometry(2 * GUT, 0.12, 0.05)), Mt(new THREE.MeshStandardMaterial({ color: 0x2c1f5c, roughness: 0.5, metalness: 0.3 })));
  rakeBar.position.y = 0.06; rakeBar.castShadow = true;
  const rakeTrim = new THREE.Mesh(G(new THREE.BoxGeometry(2 * GUT, 0.02, 0.055)), Mt(new THREE.MeshBasicMaterial({ color: 0xffc35a })));
  rakeTrim.position.y = 0.01;
  rake.add(rakeBar, rakeTrim); rake.visible = false; scene.add(rake);

  // ----- Máy quay: khớp đúng phép chiếu của bản 2D -----
  let W = 1, H = 1, dead = false;
  function resize(w, h) { W = Math.max(1, w); H = Math.max(1, h); renderer.setSize(W, H, false); }
  function setCam(S) {
    const n = cam.near, k = n / S.f, cx = S.cxS + (S.sx || 0), hy = S.hor + (S.sy || 0);
    cam.position.set(S.camX, S.camH, -S.camZ);
    cam.projectionMatrix.makePerspective(-cx * k, (W - cx) * k, hy * k, -(H - hy) * k, n, cam.far);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    // bóng đổ phủ một đoạn làn 23 m tính từ chỗ máy quay
    const fz = S.camZ + 11;
    sun.target.position.set(0, 0, -fz);
    sun.position.set(0.9, 7, -fz + 2.2);
  }

  const UP = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3();
  function placePin(m, p, lift) {
    if (p.q && p.st !== 3) { m.quaternion.set(p.q.x, p.q.y, p.q.z, p.q.w); m.position.set(p.x, p.y + (lift || 0), -p.z); return; }   // ki do Rapier tính
    let tilt = p.st === 0 ? 0 : p.tilt, dx = p.dx, dz = p.dz;
    if (p.st === 0 && p.wob > 0) { tilt = p.wob * 0.35 * Math.sin(p.wobT * 26); dx = 1; dz = 0; }
    const sT = Math.sin(tilt), cT = Math.cos(tilt);
    // ki đổ nằm hẳn thì nhấc trục lên bằng bán kính thân ki
    const baseY = p.st === 0 ? 0 : 0.056 * Math.pow(Math.abs(sT), 6);
    ax.set(dx * sT, cT, -dz * sT).normalize();
    m.quaternion.setFromUnitVectors(UP, ax);
    m.position.set(p.x, baseY + (lift || 0), -p.z);
  }
  const rackPins = SPOTS.map((s) => ({ x: s[0], z: HEAD + s[1], st: 0, tilt: 0, dx: 0, dz: 1, wob: 0 }));

  function render(S) {
    if (dead) return;
    setCam(S);
    drawLane(S.cond, S.tiltDir);
    // ki
    pinFadeOut.opacity = S.fadeA; pinFadeIn.opacity = Math.max(0, S.drop);
    for (let i = 0; i < 10; i++) {
      const p = S.pins[i], m = pinMesh[i];
      if (!p || p.st === 3) { m.visible = false; continue; }
      const fading = S.sweep && (p.st !== 0 || S.sweepFull);
      if (fading && S.fadeA <= 0) { m.visible = false; continue; }
      m.visible = true; m.material = fading && S.fadeA < 1 ? pinFadeOut : pinMat;
      placePin(m, p, 0);
    }
    for (let i = 0; i < 10; i++) {
      const m = newMesh[i];
      if (S.drop < 0) { m.visible = false; continue; }
      m.visible = true; m.material = S.drop < 1 ? pinFadeIn : pinMat;
      placePin(m, rackPins[i], (1 - S.drop) * 0.8);
    }
    // bóng
    const b = S.ball;
    if (b) {
      ballM.visible = true;
      ballM.position.set(b.x, b.y || (b.gutter ? BALL_R - 0.07 : BALL_R), -b.z);
      if (b.q) ballM.quaternion.set(b.q.x, b.q.y, b.q.z, b.q.w); else
      ballM.rotation.set(-b.roll, -0.35 + b.spin * 0.35, b.spin * 0.25);
    } else ballM.visible = false;
    // vật cản
    for (let i = 0; i < 2; i++) {
      const bl = S.blocks[i], m = blocks[i];
      if (!bl) { m.visible = false; continue; }
      m.visible = true; m.position.set(bl.x, 0.075, -bl.z);
    }
    if (S.post) { post.visible = true; post.position.set(S.post.x, 0, -S.post.z); } else post.visible = false;
    if (S.rake >= 0) { rake.visible = true; rake.position.set(0, 0.75 - 0.68 * S.rake, -(HEAD - 0.5)); } else rake.visible = false;
    renderer.render(scene, cam);
  }

  function onLost(e) { e.preventDefault(); if (!dead && opts.onLost) opts.onLost(); }
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    name: '3d', canvas, render, resize,
    destroy() {
      if (dead) return;
      dead = true;
      canvas.removeEventListener('webglcontextlost', onLost);
      geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); disposables.forEach((d) => d.dispose && d.dispose());
      try { renderer.dispose(); } catch (e) {}
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
    _debug: { scene, cam, renderer, info: () => renderer.info }
  };
}

if (typeof window !== 'undefined') {
  window.BW3D = { create: createView, three: THREE.REVISION };
  try { window.dispatchEvent(new Event('bw3d-ready')); } catch (e) {}
}
