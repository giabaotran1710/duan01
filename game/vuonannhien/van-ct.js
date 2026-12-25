// Vườn an nhiên - công trình và đồ vật: đài phun nước, cối xay gió, nhà gỗ, nhà kính, nhà guồng nước, giếng đá,
// cổng đá cổ, cổng vườn, vòm hồng leo, xích đu, lửa trại, thuyền, biển chỉ đường và các món lặt vặt.
// Vị trí nằm ở MAP.ct (van-dat.js) để cỏ, cây và mặt đất biết đường tránh.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { MAP, TAU, lerp, clamp, rng, cao, CT } from './van-dat.js?v=20261226c';
import { GLSL_NHIEU } from './van-nen.js?v=20261226c';

const g1 = '#9a7350', g2 = '#7d5a3e', g3 = '#6a4a32', da1 = '#a39d90', da2 = '#8f897d', voi = '#e4dccb', sat = '#2e3133';

export function taoCt({ scene, U, Q, Hop, go, da, px }) {
  const vat = [], chan = [], sang = [], r = rng(77), nho = Q.gn < 180;
  class Khoi extends Hop {
    // khối bất kỳ: thớ gỗ chạy dọc trục y của khối
    hinh(g, cx, cy, cz, mau, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
      const p = g.attributes.position, n = g.attributes.normal, b = this.P.length / 3, v = new THREE.Vector3(), M = new THREE.Matrix4().compose(new THREE.Vector3(cx, cy, cz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz)).premultiply(this.goc), R = new THREE.Matrix3().getNormalMatrix(M), h = this.dem++ * 0.731;
      this.c.set(mau); const t = 0.9 + 0.2 * ((h * 7.3) % 1);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); this.V.push(v.y + h * 3, Math.atan2(v.z, v.x) * 0.3 + h, Math.hypot(v.x, v.z)); v.applyMatrix4(M); this.P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(R).normalize(); this.N.push(v.x, v.y, v.z); this.C.push(this.c.r * t, this.c.g * t, this.c.b * t); }
      if (g.index) for (const i of g.index.array) this.I.push(b + i); else for (let i = 0; i < p.count; i++) this.I.push(b + i);
      return this;
    }
    tru(cx, cy, cz, r0, r1, h, mau, o = {}) { return this.hinh(new THREE.CylinderGeometry(r1, r0, h, o.n || 12, 1, !!o.ho), cx, cy, cz, mau, o.rx, o.ry, o.rz); }
    tien(pts, cx, cy, cz, mau, n = 24) { return this.hinh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), nho ? Math.round(n * 0.7) : n), cx, cy, cz, mau); }
    // mái lợp ván: một mặt dốc, từ mép dưới lên nóc. dai: dọc nóc, doc: chiều dài mặt dốc
    mai(cx, cy, cz, dai, rong, len, phia, maus, ngang) {
      const dg = Math.hypot(rong, len), k = Math.atan2(len, rong), hang = Math.max(3, Math.round(dg / 0.3)), cot = Math.max(3, Math.round(dai / 0.34));
      for (let i = 0; i < hang; i++) for (let j = 0; j < cot; j++) { const t = (i + 0.5) / hang, w = phia * rong * (1 - t), u = ((j + 0.5 + (i % 2 ? 0.22 : -0.22)) / cot - 0.5) * dai, y = cy + len * t + 0.02 + (r() - 0.5) * 0.012, m = maus[Math.floor(r() * maus.length)], n = dg / hang * 1.35; if (ngang) this.them(cx + u, y, cz + w, dai / cot - 0.012, 0.035, n, m, phia * (k - 0.05), 0, 0); else this.them(cx + w, y, cz + u, n, 0.035, dai / cot - 0.012, m, 0, 0, -phia * (k - 0.05)); }
      return this;
    }
    dem_() { return this.P.length; }
  }
  const them = (H, mat, cha = scene) => { if (!H.P.length) return null; const o = H.luoi(mat); cha.add(o); return o; };
  const vach = (c, lx, lz, hx, hz) => { const s = Math.sin(c.yaw || 0), k = Math.cos(c.yaw || 0); chan.push([c.x + lx * k + lz * s, c.z - lx * s + lz * k, k, s, hx, hz]); };
  const raNgoai = (c, lx, lz) => { const s = Math.sin(c.yaw || 0), k = Math.cos(c.yaw || 0); return [c.x + lx * k + lz * s, c.z - lx * s + lz * k]; };
  const bo = (c, y = cao(c.x, c.z)) => { const G = new Khoi(), D = new Khoi(); G.dat(c.x, y, c.z, c.yaw || 0); D.dat(c.x, y, c.z, c.yaw || 0); c.y = y; return [G, D]; };
  const cuaM = new THREE.MeshStandardMaterial({ color: '#57707a', roughness: 0.12, emissive: '#ffb45a', emissiveIntensity: 0 });
  const cuaH = new Khoi(); // mọi ô cửa kính sáng đèn gộp một lưới
  const kinhM = new THREE.MeshStandardMaterial({ color: '#e2f2ec', roughness: 0.06, transparent: true, opacity: 0.17, side: THREE.DoubleSide, depthWrite: false });
  const la = [];   // lá và hoa leo: [x, y, z, cỡ, màu]
  const leo = (x, y, z, n, rong, hoa) => { n = Math.ceil(n * (nho ? 1 : 2.2)); for (let i = 0; i < n; i++) { const h = r() < 0.13 && hoa; la.push([x + (r() - 0.5) * rong, y + (r() - 0.5) * rong, z + (r() - 0.5) * rong, h ? 0.036 + r() * 0.022 : (nho ? 0.075 : 0.055) + r() * 0.04, h ? hoa[Math.floor(r() * hoa.length)] : ['#3f6a2c', '#527f36', '#6b9a44', '#34592a'][Math.floor(r() * 4)], h ? 1 : 0]); } };
  const cua = (H, x, y, z, w, h, mat) => { // cửa sổ có khung, song ngang dọc; mat: 'x' hoặc 'z' là trục pháp tuyến
    const X = mat === 'x'; cuaH.goc.copy(H.goc); const b = (a, bb, c, sx, sy, sz, m, HH = H) => (X ? HH.them(x + c, y + bb, z + a, sz, sy, sx, m) : HH.them(x + a, y + bb, z + c, sx, sy, sz, m));
    b(0, 0, 0, w, h, 0.05, '#ffffff', cuaH); for (const s of [-1, 1]) { b(s * w / 2, 0, 0, 0.07, h + 0.1, 0.1, voi); b(0, s * h / 2, 0, w + 0.14, 0.07, 0.12, voi); } b(0, 0, 0, 0.035, h, 0.08, voi); b(0, 0, 0, w, 0.035, 0.08, voi);
  };

  // ---------- đài phun nước ----------
  const nuocM = new THREE.MeshStandardMaterial({ color: '#7fa5aa', roughness: 0.05, transparent: true, opacity: 0.78 });
  nuocM.onBeforeCompile = (s) => { s.uniforms.uTime = U.uTime; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vW; uniform float uTime;\n' + GLSL_NHIEU + s.fragmentShader.replace('#include <normal_fragment_maps>', '{ vec2 q = vW.xz * 7.; float a = vn2(q + uTime * 1.3), b = vn2(q.yx * 1.3 - uTime * 1.1 + 9.); normal = normalize(normal + (viewMatrix * vec4((a - .5) * .5, 0., (b - .5) * .5, 0.)).xyz); }'); };
  let phunM = null;
  {
    const c = CT.daiphun, [, D] = bo(c), mau = '#b8b1a1', y = c.y;
    D.tien([[2.12, 0], [2.12, 0.1], [2.0, 0.14], [1.96, 0.4], [2.1, 0.46], [2.12, 0.54], [1.76, 0.54], [1.72, 0.44], [1.72, 0.08], [0, 0.08]], 0, 0, 0, mau, 40);
    D.tien([[0.5, 0.08], [0.46, 0.3], [0.24, 0.4], [0.17, 0.7], [0.2, 0.95], [0.3, 1.04], [0.8, 1.14], [1.0, 1.3], [1.03, 1.36], [0.94, 1.36], [0.72, 1.24], [0, 1.2]], 0, 0, 0, mau, 32);
    D.tien([[0.2, 1.2], [0.12, 1.36], [0.1, 1.66], [0.16, 1.78], [0.42, 1.86], [0.52, 1.97], [0.53, 2.01], [0.47, 2.01], [0.36, 1.94], [0, 1.92]], 0, 0, 0, mau, 26); D.tien([[0.1, 1.92], [0.05, 2.02], [0.1, 2.1], [0.075, 2.18], [0, 2.24]], 0, 0, 0, mau, 14);
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; D.them(Math.cos(a) * 2.42, 0.015, Math.sin(a) * 2.42, 0.62, 0.05, 0.5, i % 2 ? da1 : da2, 0, -a + Math.PI / 2, 0); }
    them(D, da); vat.push([c.x, c.z, 2.3]);
    for (const [R, h] of [[1.74, 0.4], [0.92, 1.32], [0.46, 1.985]]) { const g = new THREE.CircleGeometry(R, 32); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, nuocM); m.position.set(c.x, y + h, c.z); m.layers.set(1); scene.add(m); }
    // hạt nước: vọt lên đỉnh, tràn qua hai tầng chậu
    const n = nho ? 200 : 420, A = [], B = [], P0 = []; for (let i = 0; i < n; i++) { const k = i % 7 < 2 ? 0 : i % 7 < 4 ? 1 : 2, a = k ? Math.floor(r() * (k === 1 ? 10 : 18)) / (k === 1 ? 10 : 18) * TAU + (r() - 0.5) * 0.1 : r() * TAU; A.push(a, [0.02, 0.5, 1.0][k], [2.2, 2.0, 1.35][k], r()); const v = [[0.18 + r() * 0.34, 2.3 + r() * 0.5, 0.62], [0.28 + r() * 0.1, 0.12, 0.39], [0.3 + r() * 0.12, 0.12, 0.46]][k]; B.push(...v); P0.push(c.x, y, c.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 3));
    phunM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uNight: U.uNight, uPx: px, uWind: U.uWind }, vertexShader: 'attribute vec4 aA; attribute vec3 aB; uniform float uTime, uPx; uniform vec3 uWind; varying float vT; void main(){ float t = fract(aA.w + uTime / aB.z) * aB.z; vT = t / aB.z; float R = aA.y + aB.x * t; vec3 p = position + vec3(cos(aA.x) * R + uWind.x * uWind.z * t * t * .3, aA.z + aB.y * t - 4.9 * t * t, sin(aA.x) * R + uWind.y * uWind.z * t * t * .3); vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * .034 / -mv.z, 1.2, 14.); }', fragmentShader: 'uniform float uNight; varying float vT; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; gl_FragColor = vec4(vec3(.88, .95, 1.) * mix(1., .3, uNight), (1. - d * d) * .62); }' });
    const o = new THREE.Points(g, phunM); o.frustumCulled = false; o.layers.set(1); scene.add(o); c.hat = o;
  }

  // ---------- cối xay gió ----------
  let canh = null;
  {
    const c = CT.coixay, [G, D] = bo(c), W = new Khoi(); W.dat(c.x, c.y, c.z, c.yaw);
    D.tien([[2.3, -0.3], [2.3, 0.32], [2.12, 0.4], [2.02, 0.95], [1.84, 3], [1.62, 5.9], [1.7, 5.95], [1.7, 6.1], [0, 6.1]], 0, 0, 0, '#d9cfbb', 28);
    for (let k = 0; k < 5; k++) for (let i = 0; i < 20; i++) { const a = (i + (k % 2) * 0.5) / 20 * TAU, R = 2.13 - k * 0.022; if (k < 5 && Math.abs(((a + Math.PI * 3 - Math.PI / 2) % TAU) - Math.PI) < 0.3) continue; if (k > 2 && r() < 0.35 + (k - 3) * 0.3) continue; D.them(Math.cos(a) * R, 0.2 + k * 0.23, Math.sin(a) * R, 0.6 + r() * 0.08, 0.215, 0.16, [da1, da2, '#b0a793'][Math.floor(r() * 3)], 0, -a + Math.PI / 2, 0); }
    const ng = ['#7c4334', '#8a4c3a', '#6d3a2e', '#935544']; for (let i = 0; i < 8; i++) { const t = i / 8, R = 1.86 * Math.pow(1 - t, 0.8) + 0.04, n = Math.max(6, Math.round(R * 11)); for (let j = 0; j < n; j++) { const a = (j + (i % 2) * 0.5) / n * TAU; G.them(Math.cos(a) * R, 6.16 + t * 1.75, Math.sin(a) * R, TAU * R / n, 0.05, 0.46, ng[Math.floor(r() * 4)], 0.72, -a + Math.PI / 2, 0); } } G.tru(0, 7.95, 0, 0.08, 0.04, 0.5, g3, { n: 6 });
    // cửa gỗ vòm, bậc đá, cửa sổ
    G.them(0, 1.32, 2.0, 1.02, 1.9, 0.12, g2, -0.045); for (let i = -2; i <= 2; i++) G.them(i * 0.2, 1.32, 2.07, 0.17, 1.8, 0.04, i % 2 ? '#5d7a72' : '#68867d', -0.045); G.them(0, 2.34, 1.97, 1.3, 0.16, 0.2, g3, -0.045); for (const s of [-0.58, 0.58]) G.them(s, 1.3, 1.99, 0.14, 1.96, 0.16, g3, -0.045); G.them(0.3, 1.25, 2.12, 0.04, 0.14, 0.05, sat);
    D.them(0, 0.12, 2.55, 1.5, 0.3, 0.5, da1); D.them(0, 0.0, 2.95, 1.7, 0.22, 0.5, da2);
    cua(G, 0, 4.1, 1.8, 0.52, 0.7, 'z'); cua(G, 1.88, 2.6, 0, 0.5, 0.66, 'x'); cua(G, -1.88, 2.6, 0, 0.5, 0.66, 'x');
    G.tru(0, 5.95, 1.95, 0.17, 0.13, 1.1, g3, { rx: Math.PI / 2, n: 8 });
    them(G, go); them(D, da); vat.push([c.x, c.z, 2.55]); sang.push([...raNgoai(c, 0.95, 2.4), c.y + 2.1, 3.6]);
    // cánh quạt: tay đòn, nan và vải buồm
    canh = new THREE.Group(); const q = raNgoai(c, 0, 2.5); canh.position.set(q[0], c.y + 5.95, q[1]); canh.rotation.order = 'YXZ'; canh.rotation.y = c.yaw; scene.add(canh);
    const S = new Khoi(); S.tru(0, 0, 0, 0.24, 0.24, 0.3, g3, { rx: Math.PI / 2, n: 10 });
    for (let k = 0; k < 4; k++) { S.goc.makeRotationZ(k * Math.PI / 2); S.them(0, 2.2, 0, 0.13, 4.5, 0.11, g3); for (let i = 0; i < 9; i++) S.them(0.44, 0.95 + i * 0.42, 0.03, 0.95, 0.04, 0.035, g1, 0, 0, 0); for (const x of [0.42, 0.9]) S.them(x, 2.63, 0.03, 0.035, 3.45, 0.035, g1); S.them(0.47, 2.6, 0.065, 0.84, 3.3, 0.012, '#efe6d0', 0, 0.07, 0); }
    them(S, go, canh);
  }

  // ---------- nhà gỗ trong rừng ----------
  const khoi = [];
  {
    const c = CT.nhago, [G, D] = bo(c), H = 2.35, a = 2.7, b = 2.1; // a: nửa dài theo x (nóc chạy dọc x), b: nửa sâu theo z, cửa quay về +z
    for (let i = 0; i < 11; i++) { const y = 0.42 + i * 0.19, m = i % 2 ? '#8a6343' : '#7f5a3c'; for (const s of [-1, 1]) { G.tru(0, y, s * b, 0.105, 0.105, a * 2 + 0.35, m, { rz: Math.PI / 2, n: 7 }); G.tru(s * a, y + 0.09, 0, 0.105, 0.105, b * 2 + 0.35, m, { rx: Math.PI / 2, n: 7 }); } }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y = 2.55 + i * 0.17, w = b * (1 - i / 9.4); G.them(s * a, y, 0, 0.12, 0.165, w * 2, i % 2 ? '#8a6343' : '#7a5639'); }
    D.them(0, 0.12, 0, a * 2 + 0.5, 0.55, b * 2 + 0.5, da2); G.them(0, 0.36, 2.95, a * 2 + 0.3, 0.09, 1.7, g1); for (const x of [-2.6, 0.9, 2.6]) G.them(x, 1.3, 3.65, 0.13, 1.9, 0.13, g2); G.them(0, 2.28, 3.65, a * 2 + 0.3, 0.13, 0.13, g3); D.them(-0.85, 0.1, 4.05, 1.4, 0.26, 0.5, da1);
    for (const [x0, x1] of [[0.9, 2.6]]) { const m = (x0 + x1) / 2; G.them(m, 0.98, 3.65, x1 - x0, 0.07, 0.07, g2); for (let i = 1; i < 6; i++) G.them(lerp(x0, x1, i / 6), 0.68, 3.65, 0.045, 0.6, 0.045, g2); }
    const n = ['#5f6b52', '#6a7659', '#556048', '#737d60']; G.mai(0, 2.3, 0, a * 2 + 0.9, b + 0.45, 1.75, 1, n, true).mai(0, 2.3, 0, a * 2 + 0.9, b + 0.45, 1.75, -1, n, true); G.them(0, 4.1, 0, a * 2 + 0.9, 0.09, 0.22, g3); G.mai(0, 2.16, 2.0, a * 2 + 0.5, 1.95, 0.62, 1, n, true);
    G.them(-0.85, 1.32, b + 0.1, 0.98, 1.95, 0.08, '#4f6f6a'); for (let i = -2; i <= 2; i++) G.them(-0.85 + i * 0.19, 1.32, b + 0.15, 0.165, 1.85, 0.03, i % 2 ? '#587a74' : '#64877f'); for (const s of [-0.55, 0.55]) G.them(-0.85 + s, 1.35, b + 0.13, 0.1, 2.1, 0.12, voi); G.them(-0.85, 2.36, b + 0.13, 1.22, 0.1, 0.12, voi); G.them(-0.5, 1.3, b + 0.19, 0.05, 0.05, 0.06, '#c8a04a');
    cua(G, 1.35, 1.5, b + 0.12, 0.95, 0.85, 'z'); cua(G, a + 0.12, 1.5, -0.2, 0.85, 0.85, 'x'); cua(G, -a - 0.12, 1.5, 0.2, 0.85, 0.85, 'x'); cua(G, 0, 1.5, -b - 0.12, 0.95, 0.8, 'z'); G.them(1.35, 0.98, b + 0.28, 1.05, 0.2, 0.24, g2); { const q = raNgoai(c, 1.35, b + 0.28); leo(q[0], c.y + 1.17, q[1], 46, 0.3, ['#e2458a', '#f6dc60', '#ffffff']); leo(q[0] + 0.3 * Math.cos(c.yaw), c.y + 1.17, q[1] - 0.3 * Math.sin(c.yaw), 30, 0.3, ['#e2458a', '#f6dc60']); }
    for (let k = 0; k < 17; k++) for (let i = 0; i < 6; i++) { const e = [[-0.24, 0.3], [0.24, 0.3], [0, 0.3]][i % 3]; D.them(1.75 + (i < 3 ? e[0] : 0) + (i > 2 ? (i - 4) * 0.33 : 0), 0.3 + k * 0.28, -b - 0.36 + (i < 3 ? 0 : 0) + (i > 2 ? (k % 2 ? 0.12 : -0.12) : 0), 0.36, 0.265, i < 3 ? 0.52 : 0.3, [da1, da2, '#9c8f7e', '#7f796e'][Math.floor(r() * 4)]); } D.them(1.75, 5.1, -b - 0.36, 1.05, 0.13, 0.72, da2);
    khoi.push([...raNgoai(c, 1.75, -b - 0.36), c.y + 5.2, 0]);
    // ghế hiên, chồng củi, thùng
    G.them(1.7, 0.82, 2.75, 1.3, 0.05, 0.42, g1); G.them(1.7, 1.15, 2.52, 1.3, 0.4, 0.04, g1, -0.1); for (const s of [1.15, 2.25]) G.them(s, 0.6, 2.75, 0.06, 0.42, 0.38, g2);
    for (let i = 0; i < 26; i++) { const h = Math.floor(i / 7); G.tru(-a - 0.42, 0.22 + h * 0.2, -1.5 + (i % 7) * 0.24 + (h % 2) * 0.12, 0.105, 0.1, 0.62, ['#a58258', '#8f6c48', '#b8956a'][i % 3], { rz: Math.PI / 2, n: 7 }); }
    them(G, go); them(D, da); vach(c, 0, 0, a + 0.2, b + 0.22); vach(c, 1.75, 3.65, 0.95, 0.1); vach(c, 1.7, 2.75, 0.65, 0.3); vach(c, -a - 0.45, -0.8, 0.35, 0.95); vach(c, 1.75, -b - 0.4, 0.5, 0.36); c.san = 0.41;
    sang.push([...raNgoai(c, -0.05, b + 0.35), c.y + 2.05, 4.6]); G.dat(0, 0, 0, 0);
  }

  // ---------- nhà kính ----------
  {
    const c = CT.nhakinh, [G, D] = bo(c), K = new Khoi(); K.dat(c.x, c.y, c.z, c.yaw); const a = 2.6, b = 4, h = 2.15, n = 1.4, tr = '#e9ece6', doc = Math.hypot(a, n), k = Math.atan2(n, a);
    for (const s of [-1, 1]) { for (let i = 0; i < 15; i++) for (let q = 0; q < 2; q++) D.them(s * a, 0.14 + q * 0.24, -b + 0.28 + i * 0.53 + (q % 2) * 0.12, 0.24, 0.225, 0.5, i % 3 ? '#a5705a' : '#94604c'); for (let i = 0; i <= 8; i++) { const z = -b + i * b / 4; G.them(s * a, h / 2 + 0.2, z, 0.075, h - 0.35, 0.075, tr); G.them(s * a / 2, h + n / 2 + 0.02, z, doc, 0.07, 0.06, tr, 0, 0, -s * k); } G.them(s * a, h, 0, 0.1, 0.09, b * 2 + 0.1, tr); G.them(s * a, 1.3, 0, 0.05, 0.05, b * 2, tr); G.them(s * a / 2, h + n / 2 + 0.02, 0, 0.05, 0.05, b * 2, tr); }
    G.them(0, h + n + 0.04, 0, 0.12, 0.12, b * 2 + 0.2, tr); for (let i = 0; i < 12; i++) G.them(0, h + n + 0.16, -b + 0.3 + i * 0.67, 0.03, 0.18, 0.03, tr);
    for (const s of [-1, 1]) { const mo = s > 0 ? 0.62 : 0; for (const t of [-1, 1]) { const w = a - mo; if (w > 0.1) for (let i = 0; i < Math.round(w / 0.5); i++) for (let q = 0; q < 2; q++) D.them(t * (mo + (i + 0.5) * w / Math.round(w / 0.5)), 0.14 + q * 0.24, s * b, w / Math.round(w / 0.5) - 0.02, 0.225, 0.24, i % 3 ? '#a5705a' : '#94604c'); for (const x of [mo || 0.02, 1.3, 1.95]) G.them(t * x, (h + n * (1 - x / a)) / 2 + 0.2, s * b, 0.07, h + n * (1 - x / a) - 0.4, 0.07, tr); } G.them(0, h, s * b, a * 2, 0.08, 0.08, tr); }
    for (const t of [-1, 1]) { G.them(t * 1.18, 1.1, b + 0.09, 1.1, 0.06, 0.05, tr); for (const x of [0.65, 1.7]) G.them(t * x, 1.1, b + 0.09, 0.06, 2.0, 0.05, tr); G.them(t * 1.18, 2.08, b + 0.09, 1.1, 0.06, 0.05, tr); G.them(t * 1.18, 0.12, b + 0.09, 1.1, 0.1, 0.05, tr); }
    // kệ gỗ và chậu ở vách sau
    for (const y of [0.55, 1.05]) G.them(0, y, -b + 0.42, 3.4, 0.05, 0.42, g1); for (const x of [-1.6, 0, 1.6]) G.them(x, 0.55, -b + 0.42, 0.06, 1.05, 0.38, g2);
    for (let i = 0; i < 11; i++) { const x = -1.5 + (i % 6) * 0.58 + (i > 5 ? 0.28 : 0), y = i > 5 ? 0.6 : 1.1; D.tien([[0.07, 0], [0.11, 0.2], [0.125, 0.2], [0.125, 0.24], [0.1, 0.24], [0, 0.2]], x, y, -b + 0.42, ['#b0674a', '#a45a3e', '#c07a58'][i % 3], 12); const q = raNgoai(c, x, -b + 0.42); leo(q[0], c.y + y + 0.34, q[1], 16, 0.24, [['#f6dc60'], ['#e2458a'], ['#ffffff'], ['#8a7ae8']][i % 4]); }
    G.tru(1.95, 0.32, 3.1, 0.24, 0.24, 0.6, g2, { n: 12 }); them(G, go); them(D, da);
    const tam = (x, y, z, w, hh, rx, ry, rz) => K.hinh(new THREE.PlaneGeometry(w, hh), x, y, z, '#ffffff', rx, ry, rz);
    for (const s of [-1, 1]) { tam(s * a, 1.35, 0, b * 2, 1.6, 0, Math.PI / 2, 0); const p = new THREE.PlaneGeometry(b * 2, doc); K.hinh(p, s * a / 2, h + n / 2, 0, '#ffffff', -Math.PI / 2 + k, s * Math.PI / 2, 0); }
    const sh = (o, z) => { const s = new THREE.Shape(); if (o) { s.moveTo(o, 0.55); s.lineTo(a, 0.55); s.lineTo(a, h); s.lineTo(0, h + n); s.lineTo(-a, h); s.lineTo(-a, 0.55); s.lineTo(-o, 0.55); s.lineTo(-o, h); s.lineTo(o, h); } else { s.moveTo(-a, 0.55); s.lineTo(a, 0.55); s.lineTo(a, h); s.lineTo(0, h + n); s.lineTo(-a, h); } s.closePath(); K.hinh(new THREE.ShapeGeometry(s), 0, 0, z, '#ffffff'); }; sh(0.62, b); sh(0, -b);
    const o = K.luoi(kinhM); o.castShadow = false; o.receiveShadow = false; o.layers.set(1); o.renderOrder = 3; scene.add(o);
    for (const s of [-1, 1]) { vach(c, s * a, 0, 0.14, b + 0.12); vach(c, s * (a + 0.62) / 2, b, (a - 0.62) / 2, 0.16); } vach(c, 0, -b + 0.2, a, 0.45); vat.push([...raNgoai(c, 1.95, 3.1), 0.4]);
  }

  // ---------- nhà guồng nước bên suối ----------
  let guong = null;
  {
    const c = CT.guong, [G, D] = bo(c), a = 1.7, b = 1.5; // guồng nằm phía +x của nhà
    D.them(0, 0.35, 0, a * 2 + 0.12, 1.5, b * 2 + 0.12, '#aaa294'); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) D.them(-a + 0.25 + i * 0.5 + (k % 2) * 0.12, 0.0 + k * 0.24, s * (b + 0.08), 0.46, 0.215, 0.12, [da1, da2, '#b0a793'][Math.floor(r() * 3)]); for (let i = 0; i < 6; i++) D.them(s * (a + 0.08), 0.0 + k * 0.24, -b + 0.25 + i * 0.5 + (k % 2) * 0.1, 0.12, 0.215, 0.46, [da1, da2, '#b0a793'][Math.floor(r() * 3)]); }
    for (let i = 0; i < 15; i++) for (const s of [-1, 1]) G.them(-a + 0.12 + i * 0.232, 1.85, s * b, 0.21, 1.55, 0.09, i % 2 ? '#8d6b4b' : '#7d5d40'); for (let i = 0; i < 13; i++) for (const s of [-1, 1]) { const z = -b + 0.12 + i * 0.23, h = 1.55 + 1.05 * (1 - Math.abs(z) / b); G.them(s * a, 1.08 + h / 2, z, 0.09, h, 0.21, i % 2 ? '#8d6b4b' : '#7d5d40'); }
    const n = ['#8a5a44', '#7c4f3c', '#96664e']; G.mai(0, 2.5, 0, a * 2 + 0.6, b + 0.35, 1.3, 1, n, true).mai(0, 2.5, 0, a * 2 + 0.6, b + 0.35, 1.3, -1, n, true); G.them(0, 3.86, 0, a * 2 + 0.6, 0.08, 0.2, g3);
    G.them(-0.4, 1.35, b + 0.08, 0.95, 1.75, 0.08, g3); for (let i = -2; i <= 2; i++) G.them(-0.4 + i * 0.18, 1.35, b + 0.13, 0.155, 1.65, 0.03, '#a5673f'); D.them(-0.4, 0.2, b + 0.5, 1.3, 0.5, 0.7, da1); cua(G, 0.95, 1.85, b + 0.06, 0.6, 0.6, 'z'); cua(G, -a - 0.06, 1.85, 0, 0.7, 0.6, 'x');
    G.tru(a + 0.75, 1.12, 0, 0.11, 0.11, 2.1, g3, { rz: Math.PI / 2, n: 8 }); for (const z of [-0.55, 0.55]) G.them(a + 1.75, 0.35, z * 0.4, 0.14, 1.7, 0.14, g3, z * 0.35, 0, 0);
    them(G, go); them(D, da); vach(c, 0, 0, a + 0.25, b + 0.25); vach(c, a + 0.8, 0, 0.9, 1.5); sang.push([...raNgoai(c, 0.35, b + 0.3), c.y + 1.95, 3.4]);
    guong = new THREE.Group(); const q = raNgoai(c, a + 0.95, 0); guong.position.set(q[0], c.y + 1.12, q[1]); guong.rotation.order = 'YXZ'; guong.rotation.y = c.yaw; scene.add(guong);
    const S = new Khoi(), R = 1.45, m = 14; for (let k = 0; k < m; k++) { const t = k / m * TAU, y = Math.cos(t), z = Math.sin(t); for (const x of [-0.36, 0.36]) { S.them(x, y * R, z * R, 0.07, 0.15, TAU * R / m * 1.05, g2, t); S.them(x, y * R * 0.72, z * R * 0.72, 0.05, 0.1, TAU * R * 0.72 / m * 1.05, g3, t); if (k % 2 === 0) S.them(x, y * R / 2, z * R / 2, 0.06, R, 0.09, g2, t); } S.them(0, y * R * 1.0, z * R * 1.0, 0.7, 0.42, 0.045, g1, t); }
    S.tru(0, 0, 0, 0.17, 0.17, 0.9, g3, { rz: Math.PI / 2, n: 10 }); them(S, go, guong);
  }

  // ---------- giếng đá ----------
  {
    const c = CT.gieng, [G, D] = bo(c); for (let k = 0; k < 4; k++) for (let i = 0; i < 13; i++) { const a = (i + (k % 2) * 0.5) / 13 * TAU; D.them(Math.cos(a) * 0.82, 0.08 + k * 0.215, Math.sin(a) * 0.82, 0.42, 0.2, 0.3, [da1, da2, '#9a9a84', '#b0a793'][Math.floor(r() * 4)], 0, -a + Math.PI / 2, 0); } D.tru(0, 0.42, 0, 0.72, 0.72, 0.04, '#1c2628', { n: 16 });
    for (const s of [-1, 1]) G.them(s * 0.86, 1.25, 0, 0.12, 1.9, 0.12, g2); G.tru(0, 1.5, 0, 0.09, 0.09, 1.75, g3, { rz: Math.PI / 2, n: 8 }); G.them(0.98, 1.5, 0.1, 0.04, 0.04, 0.3, sat); G.them(1.04, 1.5, 0.24, 0.16, 0.04, 0.04, g1); G.tru(0, 1.18, 0, 0.012, 0.012, 0.6, '#c8b48a', { n: 4 });
    G.tien([[0.1, 0], [0.13, 0.24], [0.115, 0.24], [0.09, 0.03], [0, 0.03]], 0, 0.72, 0, g1, 12); G.mai(0, 2.1, 0, 2.2, 0.85, 0.62, 1, ['#7a6656', '#6b584a', '#86705c'], true).mai(0, 2.1, 0, 2.2, 0.85, 0.62, -1, ['#7a6656', '#6b584a', '#86705c'], true);
    them(G, go); them(D, da); vat.push([c.x, c.z, 1.15]);
  }

  // ---------- cổng đá cổ và hàng cột trong Vườn đá ----------
  {
    const c = CT.congda, [, D] = bo(c), m = ['#b3a68d', '#a3977f', '#c0b49a', '#98907c'], R = 1.55; // cổng bắc qua lối, lối chạy dọc trục z của cổng
    for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) for (let q = 0; q < 2; q++) D.them(s * (R + 0.36) + (q - 0.5) * (k % 2 ? 0.02 : 0.05), 0.16 + k * 0.33, (q - 0.5) * 0.44, 0.74 + (r() - 0.5) * 0.06, 0.315, 0.43, m[Math.floor(r() * 4)]); D.them(s * (R + 0.36), 2.42, 0, 0.94, 0.16, 1.02, m[2]); vat.push([...raNgoai(c, s * (R + 0.36), 0), 0.62]); }
    for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * Math.PI, x = Math.cos(a) * (R + 0.26), y = 2.48 + Math.sin(a) * (R + 0.26); D.them(x, y, 0, 0.56, 0.5, 0.84, m[i % 4], 0, 0, a); } D.them(0.1, 4.46, 0, 1.7, 0.26, 0.8, m[1], 0, 0, 0.02); D.them(-0.9, 4.38, 0.05, 0.6, 0.24, 0.7, m[3], 0, 0.1, 0.12);
    MAP.cot.forEach(([x, z, h], i) => { D.dat(x, cao(x, z), z, i); D.them(0, 0.08, 0, 0.92, 0.3, 0.92, m[1]); for (let k = 0; k < h; k++) D.tru((r() - 0.5) * 0.03, 0.5 + k * 0.56, 0, 0.32, 0.31, 0.55, m[(i + k) % 4], { n: 12, ry: r() }); if (h > 4) { D.them(0, 0.3 + h * 0.56, 0, 0.8, 0.18, 0.8, m[2]); } vat.push([x, z, 0.55]); });
    { const [x, z] = MAP.cotDo; D.dat(x, cao(x, z), z, 0.7); for (let k = 0; k < 3; k++) D.tru(-0.75 + k * 0.66, 0.24, k * 0.05, 0.3, 0.3, 0.58, m[k], { n: 12, rz: Math.PI / 2 + 0.03 * k }); vat.push([x, z, 0.75]); }
    them(D, da); for (const s of [-1, 1]) { const q = raNgoai(c, s * (R + 0.4), 0.46); for (let k = 0; k < 5; k++) leo(q[0], c.y + 0.5 + k * 0.5, q[1], 16, 0.5); }
  }

  // ---------- cổng vườn, hàng rào, vòm hồng leo ----------
  {
    const c = CT.cong, [G, D] = bo(c); for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) D.them(s * 1.45, 0.12 + k * 0.24, 0, 0.5 + (k % 2) * 0.03, 0.225, 0.5 + (k % 2) * 0.03, [da1, da2, '#b0a793'][k % 3]); D.them(s * 1.45, 1.84, 0, 0.64, 0.12, 0.64, da2); G.them(s * 1.45, 1.93, 0, 0.2, 0.05, 0.2, sat); G.them(s * 1.45, 2.24, 0, 0.24, 0.04, 0.24, sat); G.tru(s * 1.45, 2.32, 0, 0.13, 0.01, 0.12, sat, { n: 4, ry: Math.PI / 4 }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) G.them(s * 1.45 + a * 0.085, 2.08, b * 0.085, 0.018, 0.28, 0.018, sat); cuaH.goc.copy(G.goc); cuaH.them(s * 1.45, 2.08, 0, 0.13, 0.24, 0.13, '#ffffff'); const q = raNgoai(c, s * 1.45, 0); vat.push([q[0], q[1], 0.42]); sang.push([q[0], q[1], c.y + 2.08, 4.2]);
      for (let i = 0; i < 14; i++) { const x = s * (1.95 + i * 0.27), yy = cao(c.x + x, c.z) - c.y; G.them(x, yy + 0.45, 0, 0.1, 0.86 + (i % 2) * 0.06, 0.03, voi); if (i % 7 === 6) G.them(x + s * 0.12, yy + 0.5, -0.05, 0.1, 1.1, 0.1, voi); } for (const h of [0.28, 0.66]) G.them(s * 3.7, h + cao(c.x + s * 3.7, c.z) - c.y, -0.03, 3.8, 0.07, 0.035, voi); vach(c, s * 3.75, 0, 1.95, 0.08);
      // cánh cổng sắt mở
      for (let i = 0; i < 6; i++) G.them(s * 1.2, 0.62 + 0.06 * Math.sin(i / 5 * Math.PI), -0.18 - i * 0.17, 0.022, 1.0 + 0.12 * Math.sin(i / 5 * Math.PI), 0.022, sat); for (const h of [0.2, 0.95]) G.them(s * 1.2, h, -0.6, 0.026, 0.026, 0.95, sat); vach(c, s * 1.2, -0.6, 0.05, 0.48); }
    MAP.vom.forEach(([x, z, yaw]) => { const y = cao(x, z), k = Math.cos(yaw), s = Math.sin(yaw); G.dat(x, y, z, yaw); for (const e of [-1, 1]) { for (const d of [-0.32, 0.32]) G.them(e * 1.35, 1.05, d, 0.06, 2.1, 0.06, voi); for (let i = 0; i < 5; i++) G.them(e * 1.35, 0.35 + i * 0.4, 0, 0.035, 0.035, 0.64, voi); vat.push([x + e * 1.35 * k, z - e * 1.35 * s, 0.34]); } for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * Math.PI; for (const d of [-0.32, 0.32]) G.them(Math.cos(a) * 1.35, 2.1 + Math.sin(a) * 1.0, d, 0.06, 0.42, 0.06, voi, 0, 0, Math.atan2(1.35 * Math.sin(a), Math.cos(a))); G.them(Math.cos(a) * 1.35, 2.1 + Math.sin(a) * 1.0, 0, 0.035, 0.035, 0.64, voi); }
      const hoa = [['#f27cb0', '#e2458a', '#fbd0e0'], ['#ffffff', '#fbe4ec', '#f8c4da'], ['#e8304a', '#c81c34', '#f27c8c']][Math.floor(r() * 3)]; for (let i = 0; i < 30; i++) { const t = i / 29, a = t * Math.PI; let lx, ly; if (t < 0.28) { lx = 1.35; ly = t / 0.28 * 2.1; } else if (t > 0.72) { lx = -1.35; ly = (1 - t) / 0.28 * 2.1; } else { const e = (t - 0.28) / 0.44 * Math.PI; lx = Math.cos(e) * 1.35; ly = 2.1 + Math.sin(e); } leo(x + lx * k, y + ly, z - lx * s, 15, 0.46, hoa); } });
    them(G, go); them(D, da);
  }

  // ---------- xích đu ----------
  const du = new THREE.Group();
  {
    const c = CT.xichdu, [G] = bo(c), h = 2.35; for (const s of [-1.35, 1.35]) { for (const d of [-1, 1]) G.them(s, h / 2, d * 0.5, 0.1, h * 1.06, 0.1, g2, -d * 0.4, 0, 0); G.them(s, 0.75, 0, 0.07, 0.08, 1.3, g3); } G.them(0, h, 0, 3.0, 0.13, 0.13, g3); G.mai(0, h + 0.05, 0, 3.1, 0.75, 0.32, 1, ['#c9b48c', '#bda67c'], true).mai(0, h + 0.05, 0, 3.1, 0.75, 0.32, -1, ['#c9b48c', '#bda67c'], true); them(G, go);
    const S = new Khoi(); for (let i = 0; i < 4; i++) S.them(0, -1.83, -0.15 + i * 0.115, 1.6, 0.03, 0.1, g1); for (let i = 0; i < 4; i++) S.them(0, -1.68 + i * 0.12, -0.25 - i * 0.02, 1.6, 0.09, 0.025, g1, -0.15); for (const s of [-0.78, 0.78]) { S.them(s, -1.6, 0.03, 0.06, 0.04, 0.5, g2); S.them(s, -1.72, 0.22, 0.05, 0.24, 0.05, g2); S.tru(s, -0.82, 0.11, 0.012, 0.012, 1.6, '#d8c8a0', { n: 4, rx: -0.13 }); S.tru(s, -0.72, -0.14, 0.012, 0.012, 1.45, '#d8c8a0', { n: 4, rx: 0.19 }); } S.them(-0.4, -1.72, 0.0, 0.36, 0.14, 0.34, '#c86a5a', 0.1, 0.2); them(S, go, du); du.position.set(c.x, c.y + h, c.z); du.rotation.order = 'YXZ'; du.rotation.y = c.yaw; scene.add(du); vach(c, 0, 0, 1.5, 0.55);
  }

  // ---------- lửa trại ----------
  let lua = null, than = null;
  {
    const c = CT.luatrai, [G, D] = bo(c); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; D.hinh(new THREE.IcosahedronGeometry(0.17, 1), Math.cos(a) * 0.62, 0.07, Math.sin(a) * 0.62, [da1, da2, '#7a756b'][i % 3], r() * 3, r() * 3, 0, 1.1, 0.8, 1); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.tru(Math.cos(a) * 0.2, 0.24, Math.sin(a) * 0.2, 0.06, 0.05, 0.72, '#4a3426', { n: 7, rx: 0.8, ry: -a - Math.PI / 2 }); }
    MAP.khuc.forEach(([lx, lz, ry]) => { G.tru(lx, 0.22, lz, 0.22, 0.21, 1.5, '#7a5a40', { n: 10, rz: Math.PI / 2, ry }); const q = raNgoai(c, lx, lz); vat.push([q[0], q[1], 0.55]); }); them(G, go); them(D, da); vat.push([c.x, c.z, 0.85]);
    than = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1a1512', emissive: '#ff5a14', emissiveIntensity: 0, roughness: 1 })); than.position.set(c.x, c.y + 0.05, c.z); than.layers.set(1); scene.add(than);
    khoi.push([c.x, c.z, c.y + 0.9, 1]); sang.push([c.x, c.z, c.y + 0.45, 8.5]);
    const n = 46, P = [], A = []; for (let i = 0; i < n; i++) { P.push(c.x, c.y + 0.12, c.z); A.push(r(), r(), r(), i < 38 ? 0 : 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4));
    lua = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: px, uK: { value: 0 } }, vertexShader: 'attribute vec4 aA; uniform float uTime, uPx; varying float vT, vL; void main(){ float d = aA.w > .5 ? 2.4 : .8 + aA.y * .5; float t = fract(aA.x + uTime / d); vT = t; vL = aA.w; float a = aA.z * 6.28, R = .22 * (1. - t) * aA.y; vec3 p = position + vec3(cos(a) * R + sin(uTime * 5. + aA.x * 20.) * .05 * t, t * (aA.w > .5 ? 2.2 : .95 * (.6 + .6 * aA.z)), sin(a) * R + cos(uTime * 4.3 + aA.y * 20.) * .05 * t); vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * (aA.w > .5 ? .03 : .42 * (1. - t * .75)) / -mv.z; }', fragmentShader: 'uniform float uK; varying float vT, vL; void main(){ float d = length(gl_PointCoord - .5) * 2.; float g = pow(max(1. - d, 0.), 1.6); vec3 c = mix(vec3(1., .72, .28), vec3(1., .22, .03), smoothstep(0., .7, vT)); gl_FragColor = vec4(c * g * uK * (vL > .5 ? 1.6 * (1. - vT) : .42 * smoothstep(0., .1, vT) * (1. - vT)), 1.); }' })); lua.frustumCulled = false; lua.layers.set(1); scene.add(lua);
  }
  // khói bếp và khói lửa trại
  const khoiN = nho ? 9 : 16, kP = [], kA = []; khoi.forEach((k) => { for (let i = 0; i < khoiN; i++) { kP.push(k[0], k[2], k[1]); kA.push(i / khoiN, r(), k[3]); } });
  const kG = new THREE.BufferGeometry(); kG.setAttribute('position', new THREE.Float32BufferAttribute(kP, 3)); kG.setAttribute('aA', new THREE.Float32BufferAttribute(kA, 3));
  const khoiO = new THREE.Points(kG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uPx: px, uNight: U.uNight, uWind: U.uWind, uK: { value: new THREE.Vector2(1, 0) } }, vertexShader: 'attribute vec3 aA; uniform float uTime, uPx; uniform vec3 uWind; uniform vec2 uK; varying float vA, vG; void main(){ float t = fract(aA.x + uTime / 11.); vA = smoothstep(0., .12, t) * (1. - t) * (aA.z > .5 ? uK.y * .5 : uK.x); vG = aA.y * 6.28 + uTime * .1; float h = aA.z > .5 ? 3.4 : 4.6; vec3 p = position + vec3(uWind.x * uWind.z * t * t * 5. + sin(uTime * .5 + aA.y * 9.) * .25 * t, t * h, uWind.y * uWind.z * t * t * 5. + cos(uTime * .4 + aA.y * 7.) * .25 * t); vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = min(uPx * (.45 + 2.2 * t) / -mv.z, 420.); }', fragmentShader: 'uniform float uNight; varying float vA, vG; ' + GLSL_NHIEU + ' void main(){ vec2 q = gl_PointCoord - .5; float d = length(q) * 2.; float c = cos(vG), s = sin(vG); vec2 w = mat2(c, -s, s, c) * q; float n = vn2(w * 5. + vG); float a = smoothstep(1., .1, d + (n - .5) * .7) * vA * .3; gl_FragColor = vec4(vec3(.86, .87, .89) * mix(1., .16, uNight), a); }' })); khoiO.frustumCulled = false; khoiO.layers.set(1); scene.add(khoiO);

  // ---------- thuyền gỗ ----------
  const thuyen = MAP.thuyen.map(([x, z, yaw, mau], i) => {
    const T = new Khoi(), g = new THREE.BufferGeometry(), n = 14, m = 8, P = [], I = [], rg = (u) => 0.58 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.75) + 0.02, sau = (u) => 0.36 - 0.2 * u * u * u * u, len = (u) => 0.3 + 0.16 * u * u;
    for (const lop of [0, 1]) for (let a = 0; a <= n; a++) for (let b = 0; b <= m; b++) { const u = a / n * 2 - 1, t = b / m * Math.PI, k = lop ? 0.92 : 1; P.push(Math.cos(t) * rg(u) * k, (len(u) - Math.pow(Math.sin(t), 0.6) * (sau(u) + 0.1) * (lop ? 0.88 : 1)), u * 1.75 * (lop ? 0.97 : 1)); }
    for (const lop of [0, 1]) for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const o = lop * (n + 1) * (m + 1) + a * (m + 1) + b, p = o + m + 1; if (lop) I.push(o, p, o + 1, p, p + 1, o + 1); else I.push(o, o + 1, p, p, o + 1, p + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); T.hinh(g, 0, 0, 0, mau); const s0 = T.V.length / 3; { const e = new THREE.Color('#7a5a3e'); for (let k = s0 / 2; k < s0; k++) { T.C[k * 3] = e.r; T.C[k * 3 + 1] = e.g; T.C[k * 3 + 2] = e.b; } } for (let k = 0; k < s0; k++) { T.V[k * 3] = P[k * 3 + 2]; T.V[k * 3 + 1] = P[k * 3 + 1] * 1.6; T.V[k * 3 + 2] = P[k * 3]; }
    for (let k = 0; k < n; k++) for (const e of [-1, 1]) { const u = (k + 0.5) / n * 2 - 1, x0 = rg(k / n * 2 - 1), x1 = rg((k + 1) / n * 2 - 1); T.them(e * (x0 + x1) / 2, len(u) + 0.01, u * 1.75, 0.06, 0.045, Math.hypot(0.25, x1 - x0) * 1.08, g3, 0, e * Math.atan2(x1 - x0, 0.25), 0); }
    for (const zz of [-0.75, 0.25]) T.them(0, 0.2, zz, rg(zz / 1.75) * 1.85, 0.04, 0.26, g1); for (const e of [-1, 1]) { T.tru(e * 0.24, 0.27, -0.1, 0.02, 0.02, 2.1, '#b08a5c', { n: 6, rx: Math.PI / 2 - 0.05, ry: e * 0.1 }); T.them(e * 0.34, 0.32, 0.95, 0.13, 0.02, 0.42, '#b08a5c', -0.05, e * 0.1); }
    const o = new THREE.Group(); them(T, go, o); o.position.set(x, MAP.nuoc + 0.15, z); o.rotation.order = 'YXZ'; o.rotation.y = yaw; scene.add(o); return { o, ph: i * 2.1, yaw };
  });

  // ---------- biển chỉ đường ----------
  {
    const ten = [...new Set(MAP.bien.flatMap((b) => b[2]))], cv = document.createElement('canvas'), hc = 64; cv.width = 512; cv.height = hc * 16; const c = cv.getContext('2d'); c.fillStyle = '#a37a52'; c.fillRect(0, 0, 512, cv.height);
    ten.forEach((id, i) => { const y = i * hc; for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(' + (k % 2 ? '70,44,24' : '210,170,120') + ',' + (0.05 + r() * 0.1) + ')'; c.fillRect(r() * 512, y + r() * hc, 80 + r() * 260, 1 + r() * 2); } c.fillStyle = '#fbf2dc'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 42; const t = CT[id] ? CT[id].ten : MAP.khu.find((k) => k.id === id).ten; do { c.font = '700 ' + f + 'px "Be Vietnam Pro", system-ui, sans-serif'; f -= 2; } while (c.measureText(t).width > 440 && f > 20); c.fillText(t, 262, y + hc / 2 + 2); });
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const P = [], N = [], UV = [], I = [], G = new Khoi(), v = new THREE.Vector3(), M = new THREE.Matrix4();
    MAP.bien.forEach(([x, z, ds]) => {
      const y = cao(x, z); G.dat(x, y, z, 0.3); G.them(0, 1.1, 0, 0.12, 2.3, 0.12, g3); G.tru(0, 2.3, 0, 0.1, 0.01, 0.14, g3, { n: 4, ry: Math.PI / 4 }); vat.push([x, z, 0.25]);
      ds.forEach((id, k) => { const q = CT[id] || MAP.khu.find((e) => e.id === id), a = Math.atan2(-(q.z - z), q.x - x), yy = 1.98 - k * 0.3, i = ten.indexOf(id), v0 = 1 - (i + 1) * hc / cv.height, v1 = 1 - i * hc / cv.height; G.dat(x, y, z, a); G.them(0.4, yy, 0, 1.16, 0.24, 0.035, '#a37a52'); G.them(0.98, yy, 0, 0.17, 0.17, 0.033, '#a37a52', 0, 0, Math.PI / 4);
        M.makeRotationY(a).setPosition(x, y, z); for (const s of [1, -1]) { const b = P.length / 3; for (const [px_, py] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(0.41 + s * px_ * 0.57, yy + py * 0.115, s * 0.0195).applyMatrix4(M); P.push(v.x, v.y, v.z); N.push(Math.sin(a) * s, 0, Math.cos(a) * s); UV.push((px_ + 1) / 2, py > 0 ? v1 : v0); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } });
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); o.receiveShadow = true; o.layers.set(1); scene.add(o); them(G, go);
  }

  // ---------- đồ lặt vặt: kiện rơm, thùng ong, xe cút kít, thùng gỗ, tổ chim, thảm dã ngoại, rào gỗ ----------
  {
    const G = new Khoi(), D = new Khoi(), dat = (x, z, yaw = 0) => { G.dat(x, cao(x, z), z, yaw); D.dat(x, cao(x, z), z, yaw); };
    MAP.rom.forEach(([x, z, yaw], i) => { dat(x, z, yaw); G.tru(0, 0.55, 0, 0.58, 0.58, 1.05, ['#d0b05a', '#c4a24c', '#d8bc6c'][i % 3], { n: 18, rz: Math.PI / 2 }); for (const e of [-0.3, 0.3]) G.tru(e, 0.55, 0, 0.59, 0.59, 0.03, '#8a7038', { n: 18, rz: Math.PI / 2 }); vat.push([x, z, 0.8]); });
    MAP.ong.forEach(([x, z, yaw], i) => { dat(x, z, yaw); const m = ['#e8d9a8', '#a8c4c8', '#e0b8a0', '#c8d4a8'][i % 4]; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) G.them(a * 0.2, 0.14, b * 0.17, 0.05, 0.3, 0.05, g3); for (let k = 0; k < 3; k++) { G.them(0, 0.42 + k * 0.23, 0, 0.52, 0.22, 0.44, m); G.them(0, 0.42 + k * 0.23, 0.23, 0.16, 0.03, 0.02, g3); } G.them(0, 1.04, 0, 0.6, 0.05, 0.52, '#8f8a80'); G.them(0, 0.33, 0.27, 0.36, 0.02, 0.12, g1); vat.push([x, z, 0.45]); });
    MAP.thung.forEach(([x, z], i) => { dat(x, z, i); G.tien([[0.22, 0], [0.27, 0.2], [0.285, 0.36], [0.27, 0.52], [0.22, 0.72], [0.19, 0.72], [0.19, 0.68], [0, 0.68]], 0, 0, 0, '#8d6644', 16); for (const h of [0.14, 0.58]) G.tru(0, h, 0, 0.262, 0.262, 0.045, sat, { n: 16, ho: 1 }); vat.push([x, z, 0.36]); });
    { const [x, z, yaw] = MAP.xe; dat(x, z, yaw); G.them(0, 0.42, 0, 0.62, 0.04, 0.8, '#5d7f6a'); for (const e of [-1, 1]) { G.them(e * 0.33, 0.56, 0, 0.04, 0.3, 0.84, '#5d7f6a', 0, 0, -e * 0.25); G.them(e * 0.22, 0.4, -0.55, 0.05, 0.05, 1.7, g2, 0.08); G.them(e * 0.24, 0.2, -0.32, 0.05, 0.42, 0.05, g2); } G.them(0, 0.56, 0.42, 0.66, 0.3, 0.04, '#5d7f6a', 0.25); G.them(0, 0.56, -0.42, 0.66, 0.26, 0.04, '#5d7f6a', -0.15); G.tru(0, 0.2, 0.66, 0.2, 0.2, 0.08, g3, { n: 14, rz: Math.PI / 2 }); G.them(0, 0.58, 0, 0.56, 0.12, 0.74, '#4a3426'); vat.push([x, z, 0.7]); const y = cao(x, z); leo(x, y + 0.78, z, 60, 0.5, ['#f6dc60', '#e2458a', '#ffffff', '#8a7ae8']); }
    MAP.tochim.forEach(([x, z, yaw], i) => { dat(x, z, yaw); G.them(0, 1.05, 0, 0.08, 2.1, 0.08, g3); G.them(0, 2.2, 0, 0.26, 0.3, 0.24, ['#7fa0a8', '#c88a6a', '#d8c480'][i % 3]); G.tru(0, 2.22, 0.125, 0.04, 0.04, 0.02, '#1c1410', { n: 10, rx: Math.PI / 2 }); for (const e of [-1, 1]) G.them(e * 0.09, 2.42, 0, 0.28, 0.03, 0.34, g2, 0, 0, -e * 0.7); vat.push([x, z, 0.25]); });
    { const [x, z, yaw] = MAP.tham, y = cao(x, z), cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#f3ebdc'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(186,58,52,.55)'; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 32, 0, 32, 256); c.fillRect(0, i * 32, 256, 32); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 6; const g = new THREE.PlaneGeometry(2.2, 1.9, 14, 12); g.rotateX(-Math.PI / 2); g.rotateY(yaw); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, cao(x + p.getX(i), z + p.getZ(i)) - y + 0.05 + 0.015 * Math.sin(i * 2.3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 })); o.position.set(x, y, z); o.receiveShadow = true; o.layers.set(1); scene.add(o);
      dat(x, z, yaw); G.tien([[0.2, 0], [0.26, 0.24], [0.24, 0.24], [0.2, 0.04], [0, 0.04]], 0.45, 0.07, 0.25, '#b88a52', 16); for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * Math.PI; G.them(0.45 + Math.cos(a) * 0.24, 0.3 + Math.sin(a) * 0.22, 0.25, 0.03, 0.1, 0.035, '#a87a44', 0, 0, a); } G.them(-0.5, 0.13, -0.3, 0.42, 0.14, 0.42, '#6f93a8', 0, 0.4); G.them(-0.45, 0.12, 0.45, 0.4, 0.13, 0.4, '#d8a24a', 0, -0.3); D.tien([[0.05, 0], [0.09, 0.05], [0.08, 0.12], [0.04, 0.15], [0, 0.16]], 0.05, 0.07, -0.1, '#eef0ea', 14); for (const e of [[0.3, -0.25], [-0.1, 0.2]]) D.tien([[0.025, 0], [0.04, 0.06], [0.035, 0.06], [0.02, 0.01], [0, 0.01]], e[0], 0.07, e[1], '#eef0ea', 10); vat.push([x, z, 0.0]); }
    MAP.rao.forEach((L) => { for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2)); for (let k = 0; k < n; k++) { const x0 = lerp(ax, bx, k / n), z0 = lerp(az, bz, k / n), x1 = lerp(ax, bx, (k + 1) / n), z1 = lerp(az, bz, (k + 1) / n), y0 = cao(x0, z0), y1 = cao(x1, z1), l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0); G.dat(x0, y0, z0, a); G.them(0, 0.5, 0, 0.12, 1.1, 0.12, g3); for (const h of [0.42, 0.82]) G.tru(l / 2, h + (y1 - y0) / 2, 0, 0.045, 0.05, l * 1.04, '#8f7458', { n: 6, rz: Math.PI / 2 - Math.atan2(y0 - y1, l) * -1 }); if (k === n - 1 && i === L.length - 2) { G.dat(x1, y1, z1, a); G.them(0, 0.5, 0, 0.12, 1.1, 0.12, g3); } chan.push([(x0 + x1) / 2, (z0 + z1) / 2, Math.cos(a), Math.sin(a), l / 2, 0.08]); } } });
    them(G, go); them(D, da);
  }
  { const o = cuaH.luoi(cuaM); o.castShadow = false; scene.add(o); }

  // lá và hoa leo: một lưới, mỗi lá là một phiến gập nhẹ
  {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -0.5, 0, 0.42, 0.05, 0.12, 0, 0.6, 0, -0.42, 0.05, 0.12, 0, 0.05, -0.02], 3)); g.setIndex([0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]); g.computeVertexNormals();
    // hoa leo: hai lớp năm cánh cụp vào nhau
    const h = new THREE.BufferGeometry(), P = [], I = []; for (let k = 0; k < 10; k++) { const L = k < 5 ? 1 : 0.62, a = (k + (k < 5 ? 0 : 0.5)) / 5 * TAU, y = k < 5 ? 0.12 : 0.34, p = (e, l, yy) => P.push(Math.cos(a + e) * l, yy, Math.sin(a + e) * l), b = P.length / 3; P.push(0, 0, 0); p(-0.52, L * 0.72, y); p(-0.24, L, y * 1.7); p(0.24, L, y * 1.7); p(0.52, L * 0.72, y); I.push(b, b + 2, b + 1, b, b + 3, b + 2, b, b + 4, b + 3); } h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.setIndex(I); h.computeVertexNormals();
    const d = new THREE.Object3D(), c = new THREE.Color(), lm = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }); for (const [geo, ds] of [[g, la.filter((l) => !l[5])], [h, la.filter((l) => l[5])]]) { const im = new THREE.InstancedMesh(geo, lm, ds.length); ds.forEach((l, i) => { d.position.set(l[0], l[1], l[2]); d.rotation.set(r() * 6, r() * 6, r() * 6); d.scale.setScalar(l[3] * 1.5); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(l[4]).multiplyScalar(0.8 + r() * 0.4)); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); }
  }

  let gocC = 0, gocG = 0;
  const ra = { vat, chan, sang, du: 0, dem(k, mua = 0) { cuaM.emissiveIntensity = k * 2.4; const l = clamp((k - 0.12) * 2.2, 0, 1) * (1 - mua * 0.85); lua.material.uniforms.uK.value = l; than.material.emissiveIntensity = l * 2.2; khoiO.material.uniforms.uK.value.set(0.55 + k * 0.45, l); },
    capNhat(dt, t, cam, ngoiDu) {
      const gio = U.uWind.value.z; gocC -= dt * (0.22 + gio * 0.85); canh.rotation.z = gocC; gocG += dt * 0.62; guong.rotation.x = gocG;
      CT.daiphun.hat.visible = Math.hypot(cam.x - CT.daiphun.x, cam.z - CT.daiphun.z) < 60;
      const bien = ngoiDu ? 0.085 : 0.03 + gio * 0.05; ra.bien = lerp(ra.bien || 0.03, bien, Math.min(1, dt * 0.8)); ra.du = Math.sin(t * 1.75) * ra.bien; du.rotation.x = ra.du;
      thuyen.forEach((b) => { b.o.position.y = MAP.nuoc + 0.15 + Math.sin(t * 1.1 + b.ph) * 0.014; b.o.rotation.set(Math.sin(t * 0.8 + b.ph) * 0.012, b.yaw + Math.sin(t * 0.23 + b.ph) * 0.05, Math.sin(t * 0.95 + b.ph * 2) * 0.025); });
    } };
  return ra;
}
