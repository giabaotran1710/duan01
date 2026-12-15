// Xây tháp - phần vẽ 3D bằng Three.js trên WebGL2.
// Tệp này chỉ vẽ. Luật, điểm, độ khó, kỷ lục và camera (độ cao, thu phóng) vẫn nằm trong xepthap.html,
// nên bản 3D và bản canvas 2D cũ chơi y hệt nhau. Máy không có WebGL2 hoặc tệp này không tải được
// thì game tự dùng bản 2D. Thêm ?2d vào địa chỉ để luôn dùng bản 2D.
//
// Camera là phép chiếu song song kiểu isometric, khớp đúng từng điểm ảnh với phép chiếu của bản 2D
// (hàm P trong xepthap.html), nên hiệu ứng hạt của shared/js/fx.js vẫn đặt đúng chỗ.
// Three.js dùng chung bản có sẵn trong repo (game/game-bida/vendor, r160) để chơi offline.
import * as THREE from '../game-bida/vendor/three.module.min.js';

const K = Math.sqrt(1.5);          // số điểm ảnh trên một đơn vị nhìn = scale * K (xem hàm P bản 2D)
const DIR = new THREE.Vector3(1, 1, 1).normalize();
const CAM_DIST = 2400;
const SPARK_MAX = 160;

// Mặt bên tối dần xuống đáy mỗi tầng (như dải màu của bản 2D) để thấy rõ đường nối giữa các tầng.
// Màu đỉnh nhân với màu từng khối (instanceColor) trong shader.
function shadeBox(g) {
  const p = g.attributes.position, n = g.attributes.normal, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const side = Math.abs(n.getY(i)) < 0.5, c = side ? (p.getY(i) > 0.5 ? 1 : 0.74) : (n.getY(i) > 0 ? 1 : 0.7);
    a[i * 3] = a[i * 3 + 1] = a[i * 3 + 2] = c;
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

/**
 * opts: onLost() (mất WebGL giữa chừng), reduced() (giảm chuyển động)
 * Trả về { canvas, resize(W, H), render(v), destroy() }. Ném lỗi nếu không dựng được.
 */
function create(opts) {
  opts = opts || {};
  const nav = navigator;
  const lowEnd = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 3);
  const dpr = window.devicePixelRatio || 1;

  // ----- Renderer -----
  const canvas = document.createElement('canvas');
  canvas.id = 'cv3';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { antialias: dpr < 2, alpha: true, premultipliedAlpha: true, stencil: false, powerPreference: lowEnd ? 'low-power' : 'default' });
  if (!gl) throw new Error('Không có WebGL2');
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(dpr, lowEnd ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let quality = lowEnd ? 1 : 2, slow = 0, frames = 0;

  // ----- Cảnh, ánh sáng -----
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, CAM_DIST * 3);
  const hemi = new THREE.HemisphereLight(0xfff6ee, 0x5a4a7a, 1.05);
  const amb = new THREE.AmbientLight(0xffffff, 0.25);
  // nắng chiếu từ trên, chếch về phía mặt trái (z+): mặt trên sáng nhất, mặt trái vừa, mặt phải tối hơn như bản 2D
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.0);
  sun.castShadow = true;
  const SM = lowEnd ? 1024 : 2048;
  sun.shadow.mapSize.set(SM, SM);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6; sun.shadow.radius = 3;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 3000;
  scene.add(hemi, amb, sun, sun.target);
  const SUN_OFF = new THREE.Vector3(-300, 1000, 330);

  // ----- Khối tầng: một InstancedMesh cho cả tháp và khối đang trượt (một lần vẽ) -----
  const boxGeo = shadeBox(new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0.5)); // gốc ở góc (x0, đáy, z0)
  const blockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.03, vertexColors: true });
  let cap = 0, blocks = null, written = 0;
  function alloc(n) {
    const old = blocks;
    cap = Math.max(256, n * 2);
    blocks = new THREE.InstancedMesh(boxGeo, blockMat, cap);
    blocks.castShadow = blocks.receiveShadow = true;
    blocks.frustumCulled = false;
    blocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    blocks.setColorAt(0, new THREE.Color());
    if (old) { scene.remove(old); old.dispose(); }
    scene.add(blocks);
    written = 0;
  }
  alloc(1);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const colorOf = (h, c) => c.setHSL((h % 360) / 360, 0.68, 0.6);
  function put(i, b, h, yb) {
    m4.makeScale(b.x1 - b.x0, h, b.z1 - b.z0);
    m4.setPosition(b.x0, yb, b.z0);
    blocks.setMatrixAt(i, m4);
    blocks.setColorAt(i, colorOf(b.hue, col));
  }

  // ----- Mảnh thừa bị cắt: mỗi mảnh một mesh (mờ dần riêng), dùng lại từ kho -----
  const debrisGeo = shadeBox(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)).translate(0, -0.5, 0);
  const debrisPool = [];
  function debrisMesh(i) {
    let d = debrisPool[i];
    if (!d) {
      d = new THREE.Mesh(debrisGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.03, vertexColors: true, transparent: true }));
      d.castShadow = true;
      debrisPool[i] = d; scene.add(d);
    }
    return d;
  }

  // ----- Vòng sáng khi thả khớp: khung vuông phẳng, tính lại 8 đỉnh mỗi khung -----
  const ringPool = [];
  const ringIdx = [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7];
  function ringMesh(i) {
    let r = ringPool[i];
    if (!r) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3).setUsage(THREE.DynamicDrawUsage));
      g.setIndex(ringIdx);
      r = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      r.frustumCulled = false; r.renderOrder = 2;
      ringPool[i] = r; scene.add(r);
    }
    return r;
  }
  function setRing(r, b, pad, th, y) {
    const p = r.geometry.attributes.position, a = p.array, o = pad, n = Math.max(0, pad - th);
    const xs = [b.x0 - o, b.x1 + o, b.x1 + o, b.x0 - o, b.x0 - n, b.x1 + n, b.x1 + n, b.x0 - n];
    const zs = [b.z0 - o, b.z0 - o, b.z1 + o, b.z1 + o, b.z0 - n, b.z0 - n, b.z1 + n, b.z1 + n];
    for (let i = 0; i < 8; i++) { a[i * 3] = xs[i]; a[i * 3 + 1] = y; a[i * 3 + 2] = zs[i]; }
    p.needsUpdate = true;
  }

  // ----- Tia sáng nhỏ: một đám Points cộng sáng -----
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  { const c = dot.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
  const dotTex = new THREE.CanvasTexture(dot);
  const sparkGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(SPARK_MAX * 3), sCol = new Float32Array(SPARK_MAX * 3);
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3).setUsage(THREE.DynamicDrawUsage));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3).setUsage(THREE.DynamicDrawUsage));
  const sparkMat = new THREE.PointsMaterial({ size: 4, map: dotTex, vertexColors: true, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: false });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  sparks.frustumCulled = false; sparks.renderOrder = 3;
  scene.add(sparks);

  // ----- Kích thước -----
  let W = 1, H = 1;
  function resize(w, h) { W = w; H = h; renderer.setSize(w, h, false); }

  // ----- Mất WebGL -----
  let dead = false, failed = false;
  function fail(msg) {
    if (failed) return; failed = true;
    try { console.warn('[Xây tháp 3D] ' + msg + ', dùng bản 2D'); } catch (e) {}
    if (opts.onLost) setTimeout(opts.onLost, 0);
  }
  const onLost = (e) => { e.preventDefault(); fail('mất WebGL'); };
  canvas.addEventListener('webglcontextlost', onLost);

  // v: { stack, mover, debris, ripples, sparks, camY, zoom, ay, scale, slab, landOff(b), dt }
  function render(v) {
    if (dead || failed) return;
    const s = v.scale * v.zoom, k = 1 / (s * K), SLAB = v.slab, reduced = opts.reduced && opts.reduced();

    // camera song song nhìn từ hướng (1,1,1), điểm (0, camY, 0) nằm ở độ cao H*ay trên màn hình
    camera.left = -W / 2 * k; camera.right = W / 2 * k;
    camera.top = H * v.ay * k; camera.bottom = -H * (1 - v.ay) * k;
    camera.position.set(0, v.camY, 0).addScaledVector(DIR, CAM_DIST);
    camera.lookAt(0, v.camY, 0);
    camera.updateProjectionMatrix();

    // nắng và vùng bóng đi theo camera
    sun.target.position.set(0, v.camY, 0);
    sun.position.copy(sun.target.position).add(SUN_OFF);
    const half = Math.max(W, H) * k * 0.75 + 60, sc2 = sun.shadow.camera;
    if (Math.abs(sc2.right - half) > 1) { sc2.left = sc2.bottom = -half; sc2.right = sc2.top = half; sc2.updateProjectionMatrix(); }

    // khối tầng
    const st = v.stack, n = st.length + (v.mover ? 1 : 0);
    if (n > cap) alloc(n);
    if (st.length < written) written = 0;                  // chơi lại: viết lại từ đầu
    const from = Math.max(0, Math.min(written, st.length - 4));
    for (let i = from; i < st.length; i++) {
      const b = st[i];
      if (i === 0) put(0, b, 2000, -2000);                  // bệ: cột dài kéo xuống dưới màn hình
      else put(i, b, SLAB, b.y - SLAB + v.landOff(b));
    }
    written = st.length;
    if (v.mover) put(st.length, v.mover, SLAB, v.mover.y - SLAB);
    blocks.count = n;
    blocks.instanceMatrix.needsUpdate = true;
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;

    // mảnh thừa: rơi, trôi ra ngoài và lật dần theo hướng bị cắt
    let di = 0;
    for (const d of v.debris) {
      const b = d.b, m = debrisMesh(di++), w = b.x1 - b.x0, dd = b.z1 - b.z0;
      m.visible = true;
      m.scale.set(w, SLAB, dd);
      m.position.set((b.x0 + b.x1) / 2, b.y - SLAB / 2, (b.z0 + b.z1) / 2);
      const r = reduced ? 0 : d.life * d.life * 2.4 * d.vr + d.life * 0.6 * d.vr;
      if (d.axis === 'x') m.rotation.set(0, 0, -r); else m.rotation.set(r, 0, 0);
      colorOf(b.hue, m.material.color);
      m.material.opacity = Math.max(0, Math.min(1, 1 - d.life / 1.6));
    }
    for (let i = di; i < debrisPool.length; i++) debrisPool[i].visible = false;

    // vòng sáng
    let ri = 0;
    for (const rp of v.ripples) {
      const kk = rp.t / 0.7, pad = 6 + kk * (rp.big ? 34 : 22), th = (2.5 * (1 - kk) + 0.5) / s * 1.4;
      const m = ringMesh(ri++);
      m.visible = true;
      setRing(m, rp.b, pad, th, rp.b.y + 0.3);
      m.material.opacity = Math.max(0, Math.min(1, 1 - kk)) * 0.9;
    }
    for (let i = ri; i < ringPool.length; i++) ringPool[i].visible = false;

    // tia sáng
    const sp = v.sparks, ns = Math.min(sp.length, SPARK_MAX);
    for (let i = 0; i < ns; i++) {
      const p = sp[i], a = Math.max(0, Math.min(1, 1 - p.t / p.life));
      sPos[i * 3] = p.x; sPos[i * 3 + 1] = p.y; sPos[i * 3 + 2] = p.z;
      sCol[i * 3] = sCol[i * 3 + 1] = sCol[i * 3 + 2] = a;
    }
    sparkGeo.setDrawRange(0, ns);
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.color.needsUpdate = true;
    sparkMat.size = 2.6 * 2 * s;

    try { renderer.render(scene, camera); } catch (e) { fail(e && e.message || 'render'); return; }

    // máy yếu: khung chậm liên tục thì hạ độ nét, rồi tắt bóng đổ
    if (quality > 0 && v.dt > 0) {
      frames++; if (v.dt > 0.034) slow++;
      if (frames >= 60) {
        if (slow > 40) {
          quality--;
          if (renderer.getPixelRatio() > 1) renderer.setPixelRatio(1);
          else { sun.castShadow = false; renderer.shadowMap.enabled = false; blockMat.needsUpdate = true; debrisPool.forEach((d) => { d.material.needsUpdate = true; }); quality = 0; }
          resize(W, H);
        }
        frames = slow = 0;
      }
    }
  }

  function destroy() {
    if (dead) return; dead = true;
    canvas.removeEventListener('webglcontextlost', onLost);
    debrisPool.forEach((d) => { scene.remove(d); d.material.dispose(); });
    ringPool.forEach((r) => { scene.remove(r); r.geometry.dispose(); r.material.dispose(); });
    if (blocks) blocks.dispose();
    boxGeo.dispose(); debrisGeo.dispose(); blockMat.dispose();
    sparkGeo.dispose(); sparkMat.dispose(); dotTex.dispose();
    renderer.dispose();
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }

  return { name: '3d', canvas, resize, render, destroy };
}

window.XT3D = { create, three: THREE.REVISION };
try { window.dispatchEvent(new Event('xt3d-ready')); } catch (e) {}
