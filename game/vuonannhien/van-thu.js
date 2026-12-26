// Vườn an nhiên - muông thú: bướm (ban đêm là ngài quanh đèn), chim sẻ vườn, đàn chim bay, vịt trên hồ, cá chép trong ao hồ suối.
// Mỗi loài một lưới InstancedMesh; vỗ cánh, uốn mình, gập cánh đều làm trong phần tô đỉnh nên gần như không tốn máy.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { MAP, TAU, clamp, lerp, sm, aoD, loiD, bonD, cao, nen, vanCau, SUOI } from './van-dat.js?v=20261226e';
const R = Math.random, chon = (a) => a[Math.floor(R() * a.length)], gocNgan = (a) => ((a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;

// ---------- khối trơn: các vòng elip nối dọc trục z ----------
class Khoi {
  constructor() { this.P = []; this.F = []; this.K = []; this.V = []; this.I = []; }
  // p: điểm khi xoè, f: điểm khi gập, k: [bên * mức sải, bộ phận], v: vùng màu
  dinh(p, k, v, f) { this.P.push(...p); this.F.push(...(f || p)); this.K.push(...k); this.V.push(v); return this.P.length / 3 - 1; }
  ong(vong, seg, k, vung) {
    let cu = null; const n = vong.length;
    vong.forEach(([z, y, rx, ry], i) => { const h = []; for (let q = 0; q < seg; q++) { const a = q / seg * TAU; h.push(this.dinh([Math.sin(a) * rx, y + Math.cos(a) * ry, z], k, vung(i / (n - 1), a))); } if (cu) for (let q = 0; q < seg; q++) { const w = (q + 1) % seg; this.I.push(cu[q], cu[w], h[q], cu[w], h[w], h[q]); } cu = h; });
  }
  tam(ds, k, v, f) { const o = ds.map((p, i) => this.dinh(p, typeof k === 'function' ? k(i) : k, Array.isArray(v) ? v[i] : v, f && f[i])); for (let i = 1; i < o.length - 1; i++) this.I.push(o[0], o[i], o[i + 1]); return o; }
  luoi() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(this.F, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(this.K, 2)); g.setAttribute('aV', new THREE.Float32BufferAttribute(this.V, 1)); g.setIndex(this.I); g.computeVertexNormals(); return g; }
}

// ---------- chim ----------
// Vùng màu: 0 lưng, 1 bụng, 2 mũ, 3 cánh, 4 mỏ và chân, 5 mắt, 6 má, 7 đầu cánh và đuôi
function hinhChim(vit) {
  const g = new Khoi(), dau = vit ? [0.36, 0.5] : [0.03, 0.27], zd = vit ? 0.42 : 0.36;
  const than = vit ? [[-0.62, 0.17, 0.01, 0.01], [-0.52, 0.13, 0.09, 0.06], [-0.34, 0.07, 0.19, 0.14], [-0.08, 0.02, 0.235, 0.185], [0.16, 0.03, 0.21, 0.18], [0.32, 0.09, 0.14, 0.15], [0.39, 0.2, 0.085, 0.11], [0.4, 0.3, 0.07, 0.07]]
    : [[-0.44, 0.1, 0.015, 0.015], [-0.38, 0.08, 0.07, 0.055], [-0.24, 0.04, 0.135, 0.12], [-0.04, 0.02, 0.175, 0.17], [0.14, 0.05, 0.165, 0.175], [0.27, 0.13, 0.125, 0.14], [0.34, 0.2, 0.09, 0.1]];
  g.ong(than, 12, [0, 0], (t, a) => (Math.cos(a) < (vit ? -0.15 : 0.12) + (t > 0.6 ? (t - 0.6) * 1.4 : 0) ? 1 : 0));
  // đầu, mỏ, mắt
  const hy = vit ? 0.42 : 0.27, r = vit ? 0.105 : 0.128, V = []; for (let i = 0; i <= 7; i++) { const a = i / 7 * Math.PI; V.push([zd - Math.cos(a) * r * 1.12, hy + (i > 4 ? -0.008 : 0), Math.sin(a) * r * 0.94 + 0.001, Math.sin(a) * r + 0.001]); }
  g.ong(V, 12, [0, 3], (t, a) => (Math.cos(a) > 0.05 ? 2 : 6));
  if (vit) g.ong([[zd + 0.08, hy - 0.02, 0.045, 0.036], [zd + 0.15, hy - 0.045, 0.044, 0.018], [zd + 0.22, hy - 0.052, 0.04, 0.011], [zd + 0.24, hy - 0.052, 0.006, 0.004]], 8, [0, 3], () => 4);
  else g.ong([[zd + 0.11, hy - 0.012, 0.036, 0.034], [zd + 0.17, hy - 0.02, 0.018, 0.016], [zd + 0.225, hy - 0.028, 0.002, 0.002]], 6, [0, 3], () => 4);
  for (const s of [-1, 1]) { const ex = s * r * 0.83, ey = hy + r * 0.24, ez = zd + r * 0.5, q = r * 0.17; const o = [[q, 0, 0], [0, q, 0], [0, 0, q], [0, -q, 0], [0, 0, -q]].map((d) => g.dinh([ex + d[0] * s, ey + d[1], ez + d[2]], [0, 3], 5)); for (const [a, b] of [[1, 2], [2, 3], [3, 4], [4, 1]]) s > 0 ? g.I.push(o[0], o[a], o[b]) : g.I.push(o[0], o[b], o[a]); }
  // đuôi xoè
  const ty = vit ? 0.17 : 0.1, tl = vit ? 0.16 : 0.42, tz = vit ? -0.52 : -0.36, w0 = vit ? 0.08 : 0.05, w1 = vit ? 0.05 : 0.11;
  g.tam([[-w0, ty, tz], [-w1, ty - (vit ? -0.05 : 0.03), tz - tl], [0, ty - (vit ? -0.06 : 0.015), tz - tl * 0.93], [w1, ty - (vit ? -0.05 : 0.03), tz - tl], [w0, ty, tz], [0, ty + 0.02, tz + 0.06]], [0, 0], [7, 7, 7, 7, 7, 0]);
  // hai cánh: lưới sải x bản, mỗi điểm có vị trí khi gập sát thân
  const sai = vit ? 0.72 : 0.68, ns = 6;
  for (const s of [-1, 1]) {
    const o = []; for (let i = 0; i <= ns; i++) { const u = i / ns, ban = (vit ? 0.3 : 0.31) * (1 - 0.32 * u) * (u > 0.8 ? 1 - (u - 0.8) * 2.9 : 1), z0 = 0.17 + 0.1 * Math.sin(u * 2.2) - 0.24 * u * u, h = [];
      for (let c = 0; c < 3; c++) { const v = c / 2, w = vit ? 0.235 : 0.178; h.push(g.dinh([s * (0.1 + sai * u), 0.13 + 0.025 * Math.sin(v * 3) , z0 - ban * v], [s * Math.max(0.001, u), 1], u > 0.62 || c === 2 ? 7 : 3, [s * (w * (1 - 0.42 * u * u) + 0.012 - 0.03 * (1 - v)), 0.17 - v * 0.2 * (1 - 0.65 * u) - 0.02 * u, 0.17 - u * (vit ? 0.68 : 0.64) - v * 0.05])); }
      o.push(h); if (i) for (let c = 0; c < 2; c++) { const a = o[i - 1][c], b = o[i - 1][c + 1], d = o[i][c], e = o[i][c + 1]; s > 0 ? g.I.push(a, d, b, d, e, b) : g.I.push(a, b, d, d, b, e); } }
  }
  if (!vit) for (const s of [-1, 1]) { g.tam([[s * 0.06 - 0.008, -0.1, 0], [s * 0.06 + 0.008, -0.1, 0], [s * 0.06 + 0.006, -0.3, 0.03], [s * 0.06 - 0.006, -0.3, 0.03]], [0, 2], 4); for (const e of [-0.5, 0, 0.5, 3.14]) g.tam([[s * 0.06, -0.296, 0.03], [s * 0.06 + Math.sin(e) * 0.075 + 0.006, -0.302, 0.03 + Math.cos(e) * 0.075], [s * 0.06 + Math.sin(e) * 0.075 - 0.006, -0.302, 0.03 + Math.cos(e) * 0.075]], [0, 2], 4); }
  return g.luoi();
}
const mau = (ds) => ds.map((h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); });
// mỗi dòng: lưng, bụng, mũ, cánh, mỏ chân, mắt, má, đầu cánh
const MAU_CHIM = mau([
  '#8a6a4a', '#e6dccb', '#8c5232', '#7a5a3c', '#3a2e24', '#0c0a08', '#efe8dc', '#4a3826',
  '#6b7a5a', '#e2682a', '#6b7a5a', '#5c6a4c', '#3c342a', '#0c0a08', '#e8702e', '#3e4836',
  '#2f6fc4', '#f0a35a', '#2a62b8', '#2a5cae', '#2a2a2c', '#0c0a08', '#e8955a', '#1c2c4c',
  '#d8b428', '#f4dc58', '#2a2a26', '#4c4a3a', '#d8905a', '#0c0a08', '#f2d23c', '#24241f',
  '#8c8f98', '#d8dade', '#5e626c', '#7c808a', '#4a4440', '#0c0a08', '#c2c5cb', '#2e3036',
  '#e8e6e0', '#ffffff', '#f4f2ec', '#f2f0ea', '#e09a3a', '#0c0a08', '#ffffff', '#3a3a3e'
]);
const MAU_VIT = mau([
  '#8a8478', '#d9d4c8', '#0f6a3c', '#a49c8e', '#e0b030', '#0c0a08', '#12774a', '#2a2622',
  '#8a6a48', '#c4a57e', '#6e5236', '#7c5e40', '#c8803a', '#0c0a08', '#b08c62', '#4a3826',
  '#f2efe8', '#ffffff', '#f6f3ec', '#ece8de', '#f0962a', '#0c0a08', '#ffffff', '#dcd6c8'
]);
const DINH_CHIM = `attribute vec3 aF; attribute vec2 aK; attribute float aV; attribute vec4 aI; uniform vec3 uMau[48]; varying vec3 vMauC;
mat2 xoay2(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }\n`;
const THAN_CHIM = `vec3 P1 = position; vMauC = uMau[int(aI.w + .5) * 8 + int(aV + .5)];
  if (aK.y > .5 && aK.y < 1.5) {
    float ben = sign(aK.x), u = abs(aK.x), g = (sin(aI.y - u * .9) * .85 + .12) * (.72 + .5 * u), d = abs(position.x) - .08;
    vec3 mo = vec3(ben * (.08 + cos(g) * d), position.y + sin(g) * d, position.z + cos(aI.y) * .03 * u);
    P1 = mix(aF, mo, aI.x); objectNormal = normalize(mix(vec3(ben, .55, 0.), vec3(-sin(g) * ben, cos(g), 0.), aI.x));
  } else if (aK.y > 1.5 && aK.y < 2.5) P1 = mix(position, vec3(position.x * .5, -.09, -.2 + position.y * .3), aI.x);
  else if (aK.y > 2.5) { vec3 co = vec3(0., .12, .22); vec3 q = P1 - co; q.yz = xoay2(aI.z) * q.yz; objectNormal.yz = xoay2(aI.z) * objectNormal.yz; P1 = q + co; }`;
function vatLieuChim(bang) {
  const uMau = { value: bang.concat(Array(48 - bang.length).fill(new THREE.Vector3())) }, m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.78 });
  m.onBeforeCompile = (s) => { s.uniforms.uMau = uMau; s.vertexShader = DINH_CHIM + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + THAN_CHIM).replace('#include <begin_vertex>', 'vec3 transformed = P1;'); s.fragmentShader = 'varying vec3 vMauC;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vMauC;'); };
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = (s) => { s.uniforms.uMau = uMau; s.vertexShader = DINH_CHIM + s.vertexShader.replace('#include <begin_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);\n' + THAN_CHIM + '\nvec3 transformed = P1;'); };
  return [m, d];
}
function damChim(scene, geo, bang, n) { const [m, d] = vatLieuChim(bang), im = new THREE.InstancedMesh(geo, m, n), a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aI', a); im.customDepthMaterial = d; im.castShadow = true; im.frustumCulled = false; scene.add(im); return [im, a]; }

// ---------- cá chép ----------
function hinhCa() {
  const g = new Khoi(), th = [[-0.34, 0, 0.018, 0.045], [-0.26, 0, 0.034, 0.062], [-0.14, 0, 0.062, 0.092], [0, 0.004, 0.084, 0.115], [0.14, 0.004, 0.088, 0.112], [0.26, 0, 0.074, 0.09], [0.35, -0.004, 0.052, 0.06], [0.405, -0.008, 0.024, 0.028], [0.415, -0.008, 0.002, 0.002]];
  g.ong(th, 12, [0, 0], (t, a) => (Math.cos(a) < -0.45 ? 1 : 0));
  g.tam([[0, 0.03, -0.32], [0, 0.15, -0.6], [0, 0.03, -0.5], [0, -0.13, -0.6], [0, -0.03, -0.32]], [0, 1], 2);
  g.tam([[0, 0.09, 0.12], [0, 0.185, 0.06], [0, 0.15, -0.08], [0, 0.085, -0.18]], [0, 1], 2);
  for (const s of [-1, 1]) { g.tam([[s * 0.07, -0.04, 0.24], [s * 0.21, -0.08, 0.15], [s * 0.2, -0.085, 0.07], [s * 0.075, -0.05, 0.17]], [s, 1], 2); g.tam([[s * 0.05, -0.08, -0.04], [s * 0.12, -0.12, -0.12], [s * 0.05, -0.08, -0.12]], [s, 1], 2); const e = [[0, 0.014, 0], [0, 0, 0.014], [0, -0.014, 0], [0, 0, -0.014]].map((q) => [s * 0.056 + s * 0.004, 0.018 + q[1], 0.325 + q[2]]); g.tam(e, [0, 0], 3); }
  return g.luoi();
}
function vatLieuCa(U) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.42, transparent: true, depthWrite: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uNightC = U.uNight;
    s.vertexShader = 'attribute vec2 aK; attribute float aV; attribute vec4 aI; varying vec3 vO, vWc; varying vec2 vLo; varying float vVg;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; vO = position; vVg = aV; vLo = aI.zw;
      float du = smoothstep(.34, -.6, position.z), uon = sin(aI.x + position.z * 7.) * aI.y * (.012 + .12 * du * du); transformed.x += uon + (aK.x != 0. ? 0. : 0.); if (aK.x != 0.) transformed.y += sin(aI.x * .5 + aK.x) * .03 * smoothstep(.06, .2, abs(position.x));
      vWc = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;`);
    s.fragmentShader = `uniform float uNightC; varying vec3 vO, vWc; varying vec2 vLo; varying float vVg;
      float hC(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float nC(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hC(i), hC(i + vec3(1,0,0)), f.x), mix(hC(i + vec3(0,1,0)), hC(i + vec3(1,1,0)), f.x), f.y), mix(mix(hC(i + vec3(0,0,1)), hC(i + vec3(1,0,1)), f.x), mix(hC(i + vec3(0,1,1)), hC(i + vec3(1,1,1)), f.x), f.y), f.z); }\n` + s.fragmentShader.replace('#include <color_fragment>', `
      float lo = floor(vLo.x + .5); vec3 q = vO * vec3(9., 7., 6.) + vLo.y * 17.; float n1 = nC(q) * .7 + nC(q * 2.3) * .3, n2_ = nC(q * 1.3 + 40.);
      vec3 trang = vec3(.92, .87, .8), cam = vec3(.86, .2, .035), den = vec3(.03, .03, .04), vang = vec3(.9, .5, .08), c;
      float tr = smoothstep(-.06, .05, vO.y);
      if (lo < .5) c = mix(trang, cam, smoothstep(.5, .54, n1) * tr); else if (lo < 1.5) { c = mix(trang, cam, smoothstep(.46, .5, n1) * tr); c = mix(c, den, smoothstep(.62, .66, n2_)); } else if (lo < 2.5) c = mix(vang, vang * 1.3, n1); else if (lo < 3.5) c = mix(cam, cam * vec3(1.05, 1.6, 1.4), n2_); else c = mix(vec3(.16, .17, .13), vec3(.34, .34, .25), n1 * .6 + .4 * (1. - tr));
      float vay = .9 + .16 * step(.5, fract((vO.z * 26. + floor(vO.y * 30.) * .5))) ; if (vVg < 1.5) c *= vay; if (vVg > .5 && vVg < 1.5) c = mix(c, trang, .35); if (vVg > 1.5) c = mix(c, trang, .35) * (.8 + .3 * fract(vO.y * 40.)); if (vVg > 2.5) c = vec3(.01);
      float sau = clamp((${MAP.nuoc.toFixed(3)} - vWc.y) * 3., 0., 1.), kin = 1. - pow(1. - max(normalize(cameraPosition - vWc).y, 0.), 4.);
      float duoi = smoothstep(-.01, .02, ${MAP.nuoc.toFixed(3)} - vWc.y);
      diffuseColor.rgb = mix(c, vec3(.07, .13, .08), sau * .5 * duoi); diffuseColor.a = mix(1., (.95 - .4 * sau) * smoothstep(.08, .6, kin), duoi) * (vVg > 1.5 && vVg < 2.5 ? .72 : 1.); if (diffuseColor.a < .02) discard;`);
  };
  return m;
}

// ---------- ảnh cánh bướm: 8 ô, 6 bướm ngày và 2 ngài đêm ----------
function anhBuom() {
  const S = 160, cv = document.createElement('canvas'); cv.width = S * 8; cv.height = S; const c = cv.getContext('2d');
  const truoc = () => { c.beginPath(); c.moveTo(3, 86); c.bezierCurveTo(14, 34, 84, 2, 150, 8); c.bezierCurveTo(159, 30, 148, 64, 116, 86); c.bezierCurveTo(80, 98, 30, 94, 3, 86); }, sau = (duoi) => { c.beginPath(); c.moveTo(3, 82); c.bezierCurveTo(42, 84, 100, 84, 116, 100); c.bezierCurveTo(126, 124, 104, 146, 84, 148); if (duoi) { c.bezierCurveTo(82, 156, 76, 160, 70, 159); c.bezierCurveTo(72, 152, 68, 148, 62, 146); } c.bezierCurveTo(34, 144, 12, 114, 3, 82); };
  const LO = [['#f08a1c', '#f7b046', '#1c1008', 1, 0], ['#3f8cf0', '#7cc4ff', '#0a1430', 0, 0], ['#fbe66a', '#fff3a8', '#22190c', 0, 1], ['#fdfbf4', '#ffffff', '#5a5650', 2, 0], ['#ef6f9c', '#ffc0d4', '#4a1428', 1, 0], ['#8a62d8', '#c4a4f8', '#1e1238', 0, 1], ['#cfc4a8', '#efe8d2', '#7a6c52', 3, 0], ['#b9d8b8', '#e6f4dc', '#6a8a6a', 3, 1]];
  LO.forEach(([m1, m2, den, kieu, duoi], i) => {
    c.save(); c.translate(i * S, 0); c.beginPath(); c.rect(0, 0, S, S); c.clip();
    for (const ve of [() => sau(duoi), truoc]) {
      const g = c.createRadialGradient(4, 84, 8, 20, 84, 150); g.addColorStop(0, den); g.addColorStop(0.16, m1); g.addColorStop(0.6, m2); g.addColorStop(1, m1); ve(); c.fillStyle = g; c.fill();
      c.save(); ve(); c.clip(); c.strokeStyle = den; c.globalAlpha = kieu === 2 ? 0.3 : 0.75; c.lineWidth = kieu === 1 ? 2.6 : 1.2;
      for (let k = -5; k <= 6; k++) { const a = k * 0.24 - 0.12; c.beginPath(); c.moveTo(3, 84); c.quadraticCurveTo(60, 84 + Math.sin(a) * 50, 170 * Math.cos(a), 84 + Math.sin(a) * 180); c.stroke(); }
      c.globalAlpha = 1; ve(); c.lineWidth = kieu === 2 ? 5 : kieu === 3 ? 6 : 22; c.strokeStyle = den; c.stroke();
      if (kieu !== 2) { c.fillStyle = kieu === 3 ? den : '#fffbe8'; const vien = ve === truoc ? [[146, 20], [146, 34], [139, 50], [129, 66], [112, 80], [128, 14], [110, 14]] : [[112, 104], [114, 118], [105, 131], [92, 140], [76, 142], [60, 138]]; if (kieu !== 3) vien.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }); }
      if (kieu === 2 || kieu === 3) { c.fillStyle = den; for (const [x, y, r] of ve === truoc ? [[96, 44, 6], [78, 66, 4]] : [[78, 114, 6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (kieu === 3) { c.fillStyle = '#f6e6a8'; c.beginPath(); c.arc(x, y, r * 0.45, 0, TAU); c.fill(); c.fillStyle = den; } } }
      if (duoi && ve !== truoc) { c.fillStyle = '#e0482a'; c.beginPath(); c.arc(56, 136, 5, 0, TAU); c.fill(); c.fillStyle = '#4a8af0'; c.beginPath(); c.arc(74, 134, 4, 0, TAU); c.fill(); }
      c.restore();
    }
    c.fillStyle = '#17110c'; c.fillRect(0, 150, 12, 10); c.restore();
  });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function taoThu({ scene, U, Q, den, giotNuoc }) {
  const d = new THREE.Object3D(); d.rotation.order = 'YXZ';
  // phần lớn thú xuất hiện phía trước mặt người chơi
  let hx = 0, hz = -1; const gocNhin = () => (R() < 0.45 ? Math.atan2(hz, hx) + (R() - 0.5) * 1.5 : R() * TAU);
  // ---------- bướm ----------
  const nB = Q.buom, bg = new THREE.BufferGeometry(), bp = [0, 0, -0.5, 1, 0, -0.5, 1, 0, 0.5, 0, 0, 0.5, 0, 0, -0.5, -1, 0, -0.5, -1, 0, 0.5, 0, 0, 0.5], bu = [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], bi = [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6];
  for (const [a, b] of [[-0.045, 0], [0.0225, 0.04], [0.0225, -0.04]].map((q, i, o) => [q, o[(i + 1) % 3]])) { const n = bp.length / 3; bp.push(b[1], a[0] * 0 + b[0], -0.22, a[1], a[0], -0.22, a[1], a[0], 0.26, b[1], b[0], 0.26); for (let k = 0; k < 4; k++) bu.push(0.03, 0.03); bi.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(bu, 2)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(bp.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); bg.setIndex(bi);
  const bA = new THREE.InstancedBufferAttribute(new Float32Array(nB * 3), 3); bA.setUsage(THREE.DynamicDrawUsage); bg.setAttribute('aB', bA);
  const bm = new THREE.MeshStandardMaterial({ map: anhBuom(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.6 });
  bm.onBeforeCompile = (s) => {
    s.uniforms.uSunCol = U.uSunCol;
    s.vertexShader = 'attribute vec3 aB;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x * .985 + .004 + aB.x) / 8., uv.y);')
      .replace('#include <begin_vertex>', 'vec3 transformed = position; if (abs(position.x) > .5 || abs(position.y) < 1e-5) { float fa = mix(.12 + .95 * (.5 + .5 * sin(aB.y)), 1.32 + .12 * sin(aB.y), aB.z); transformed.xy = vec2(position.x * cos(fa), abs(position.x) * sin(fa)); }');
    s.fragmentShader = 'uniform vec3 uSunCol;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * .28;');
  };
  const bIM = new THREE.InstancedMesh(bg, bm, nB); bIM.frustumCulled = false; bIM.castShadow = true; bIM.layers.set(1); scene.add(bIM);
  const buom = Array.from({ length: nB }, (_, i) => ({ i, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, nghi: 0, t: 0, yaw: R() * 6, s: 0.09 + R() * 0.06, dau: null, ph: R() * 6, o: i % 6, moi: 1 }));
  const banDem = den.map((q) => [q[0], q[1] + 0.95, q[2]]);
  function choBuom(plants, cam, ngay) {
    if (!ngay) { const g = banDem.filter((q) => Math.hypot(q[0] - cam.x, q[2] - cam.z) < 34); if (g.length && R() < 0.75) { const q = chon(g), a = R() * TAU, l = 0.2 + R() * 0.8; return [q[0] + Math.cos(a) * l, q[1] + (R() - 0.35) * 0.8, q[2] + Math.sin(a) * l, 0]; } }
    const ds = plants.filter((p) => p.xa < 11 && p.heads.length && p.st[0] > 0.6 && p.st[3] > 0.7 && p.g > 0.9);
    if (ds.length && R() < 0.7) { const p = chon(ds), h = chon(p.heads), c = Math.cos(p.yaw), s = Math.sin(p.yaw), k = p.s; return [p.x + (h[0] * c + h[2] * s) * k, p.y + h[1] * k + 0.03, p.z + (-h[0] * s + h[2] * c) * k, 1]; }
    const a = gocNhin(), l = 1.8 + R() * 7.5, x = cam.x + Math.cos(a) * l, z = cam.z + Math.sin(a) * l; return [x, Math.max(cao(x, z), MAP.nuoc) + 0.6 + R() * 1.5, z, 0];
  }
  function capBuom(dt, t, cam, plants, ngay, tanh) {
    const cu = ngay ? nB : Math.ceil(nB * 0.5);
    buom.forEach((b, i) => {
      const k = i * 3, xa = Math.hypot(b.x - cam.x, b.z - cam.z);
      if (i >= cu || !tanh) { b.y -= dt * 0.5; if (b.y < cao(b.x, b.z) - 0.3) { b.moi = 1; d.scale.setScalar(0); d.updateMatrix(); bIM.setMatrixAt(i, d.matrix); return; } }
      else {
        if (b.moi || xa > 20) { const a = gocNhin(), l = b.moi ? 2.5 + R() * 9 : 12 + R() * 6; b.x = cam.x + Math.cos(a) * l; b.z = cam.z + Math.sin(a) * l; b.y = Math.max(cao(b.x, b.z), 0) + 0.7 + R() * 1.6; b.moi = 0; b.dau = null; b.o = ngay ? i % 6 : 6 + i % 2; }
        b.t -= dt; if (b.t < 0 || !b.dau) { b.dau = choBuom(plants, cam, ngay); b.t = 5 + R() * 8; b.nghi = 0; }
        const dx = b.dau[0] - b.x, dy = b.dau[1] - b.y, dz = b.dau[2] - b.z, l = Math.hypot(dx, dy, dz);
        if (l < 0.09 && b.dau[3]) { b.nghi = Math.min(1, b.nghi + dt * 3); b.vx = b.vy = b.vz = 0; b.x += dx * dt * 4; b.y += dy * dt * 4; b.z += dz * dt * 4; if (xa < 0.9 && b.t > 0.3) b.t = 0.3; }
        else {
          b.nghi = Math.max(0, b.nghi - dt * 4); const sp = l > 1 ? 1.5 : 0.35 + l, gan = Math.min(1, l * 1.4);
          b.vx += (dx / (l + 0.01) * sp - b.vx) * dt * 2.2 + Math.sin(t * 5.1 + b.ph * 7) * dt * 4 * gan; b.vy += (dy / (l + 0.01) * sp - b.vy) * dt * 2.2 + Math.sin(t * 7.7 + b.ph * 5) * dt * 6 * gan; b.vz += (dz / (l + 0.01) * sp - b.vz) * dt * 2.2 + Math.cos(t * 4.3 + b.ph * 3) * dt * 4 * gan;
          if (Math.hypot(b.vx, b.vz) > 0.12) b.yaw += gocNgan(Math.atan2(b.vx, b.vz) - b.yaw) * Math.min(1, dt * 7);
        }
        b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const gy = Math.max(cao(b.x, b.z), MAP.nuoc) + 0.08; if (b.y < gy) b.y = gy;
      }
      b.ph2 = (b.ph2 || 0) + dt * lerp(19 + (i % 5) * 1.6, 2.4, b.nghi);
      d.position.set(b.x, b.y, b.z); d.rotation.set(-0.25 * (1 - b.nghi) - clamp(b.vy, -0.5, 0.5) * 0.5, b.yaw, 0); d.scale.setScalar(b.s); d.updateMatrix(); bIM.setMatrixAt(i, d.matrix);
      bA.array[k] = b.o; bA.array[k + 1] = b.ph2; bA.array[k + 2] = b.nghi;
    });
    bIM.instanceMatrix.needsUpdate = bA.needsUpdate = true;
  }

  // ---------- chim sẻ vườn và đàn chim trên cao ----------
  const nS = Q.chim, nD = Q.dan * 5, [cIM, cA] = damChim(scene, hinhChim(false), MAU_CHIM, nS + nD);
  const CHO = [];   // chỗ đậu: đỉnh đèn, lưng ghế, bãi cỏ cạnh lối
  den.forEach((q) => CHO.push([q[0], q[1] + 1.06, q[2], 1])); [MAP.ghe, ...MAP.ngoi.slice(3).filter((q) => !q.rieng)].forEach((q) => CHO.push([q.x, cao(q.x, q.z) + 0.52, q.z, 1]));
  // lan can cầu
  MAP.cau.forEach((c) => { if (!c.ben) for (const e of [-1, 1]) for (const u of [-0.5, 0.1, 0.6]) { const x = c.x + Math.cos(c.a) * u * c.l - Math.sin(c.a) * e * c.w, z = c.z + Math.sin(c.a) * u * c.l + Math.cos(c.a) * e * c.w; CHO.push([x, lerp(c.y0, c.y1, u * 0.5 + 0.5) + c.v * (1 - u * u) + 0.9, z, 1]); } });
  for (let i = 0; i < 16000 && CHO.length < 620; i++) { const a = R() * TAU, l = Math.sqrt(R()) * 118, x = Math.cos(a) * l, z = Math.sin(a) * l, q = loiD(x, z); if (q > 0.8 || aoD(x, z) < 1.25 || vanCau(x, z) != null || (l < 27 && bonD(x, z)[0] < 1.15)) continue; CHO.push([x, cao(x, z), z, 0]); }
  const se = Array.from({ length: nS }, (_, i) => ({ i, lo: i % 4, s: 0.23 + (i % 3) * 0.022, x: 0, y: -9, z: 0, yaw: R() * 6, bay: 0, tu: null, toi: null, T: 1, mo: 0, ph: 0, cui: 0, t: R() * 3, an: 1 }));
  let hoang = 0;
  function timCho(cam, gan, xa) { for (let k = 0; k < 130; k++) { const q = chon(CHO), l = Math.hypot(q[0] - cam.x, q[2] - cam.z); if ((q[0] - cam.x) * hx + (q[2] - cam.z) * hz < l * (k < 25 ? 0.8 : -1)) continue; if (l > gan && l < xa && se.every((b) => !b.toi || Math.hypot(b.toi[0] - q[0], b.toi[2] - q[2]) > 0.9)) return q[3] ? q : [q[0] + (R() - 0.5) * 0.3, 0, q[2] + (R() - 0.5) * 0.3, 0]; } return null; }
  const datCho = (q) => { if (!q[3]) q[1] = cao(q[0], q[2]); return q; };
  function batDauBay(b, q) { b.tu = [b.x, b.y, b.z]; b.toi = datCho(q.slice()); const l = Math.hypot(q[0] - b.x, q[2] - b.z); b.T = 0.5 + l / 6.5; b.bay = 1e-4; b.vong = 0.8 + l * 0.12 + R(); }
  function capSe(dt, cam, ngay) {
    se.forEach((b, i) => {
      const k = i * 4, l = Math.hypot(b.x - cam.x, b.z - cam.z);
      if (b.an) { cA.array[k + 3] = b.lo; d.scale.setScalar(0); d.updateMatrix(); cIM.setMatrixAt(i, d.matrix); b.t -= dt; if (ngay && b.t < 0) { b.t = 1.5; const q = timCho(cam, 4.5, 15); if (q) { const a = R() * TAU; b.x = q[0] + Math.cos(a) * 16; b.z = q[2] + Math.sin(a) * 16; b.y = cao(b.x, b.z) + 9; b.an = 0; batDauBay(b, q); } } return; }
      if (b.bay > 0) {
        b.bay += dt / b.T; const e = Math.min(1, b.bay), u = e * e * (3 - 2 * e) * 0.5 + e * 0.5, A = b.tu, B = b.toi, px = b.x, pz = b.z, py = b.y;
        b.x = lerp(A[0], B[0], u); b.z = lerp(A[2], B[2], u); b.y = lerp(A[1], B[1], u) + Math.sin(Math.PI * Math.pow(u, 0.8)) * b.vong; b.y = Math.max(b.y, Math.max(cao(b.x, b.z), MAP.nuoc) + (e > 0.9 || e < 0.1 ? 0 : 0.4));
        if (Math.hypot(b.x - px, b.z - pz) > 1e-4) b.yaw += gocNgan(Math.atan2(b.x - px, b.z - pz) - b.yaw) * Math.min(1, dt * 9); b.doc = lerp(b.doc || 0, clamp((b.y - py) / Math.max(dt, 0.001) * 0.16, -0.5, 0.7), Math.min(1, dt * 6));
        b.mo = Math.min(1, b.mo + dt * 9); if (e > 0.93) b.doc += dt * 3; b.ph += dt * (30 + (i % 4) * 2) * (Math.sin(b.bay * 14) > 0.75 && e > 0.25 && e < 0.8 ? 0.15 : 1); b.cui = 0;
        if (e >= 1) { if (B[1] < -5 || B[4]) { b.an = 1; b.t = 3 + R() * 5; } b.bay = 0; b.t = 0.4 + R(); b.x = B[0]; b.y = B[1]; b.z = B[2]; }
      } else {
        b.mo = Math.max(0, b.mo - dt * 6); b.doc = (b.doc || 0) * Math.max(0, 1 - dt * 8); b.t -= dt;
        if (!ngay) { const a = R() * TAU; batDauBay(b, [b.x + Math.cos(a) * 26, b.y + 13, b.z + Math.sin(a) * 26, 1]); b.toi[4] = 1; }
        else if (l < 2.4 + (b.i % 3) * 0.6) { const q = timCho(cam, 7, 19); if (q) { batDauBay(b, q); hoang = 1; } }
        else if (l > 26) { b.an = 1; b.t = R() * 2; }
        else if (b.t < 0) {
          const dat = b.toi && !b.toi[3], v = R();
          if (dat && v < 0.42) { b.mo_ = 1; b.gat = 1; b.t = 0.7 + R() * 0.8; } else if (dat && v < 0.8) { const a = b.yaw + (R() - 0.5) * 1.8, x = b.x + Math.sin(a) * 0.22, z = b.z + Math.cos(a) * 0.22; if (loiD(x, z) < 1 && aoD(x, z) > 1.15) { b.nhay = [b.x, b.z, x, z, 0]; b.yaw = a; } b.t = 0.35 + R() * 1.1; }
          else if (v < 0.95) { b.yaw += (R() - 0.5) * 1.6; b.t = 0.6 + R() * 1.6; } else { const q = timCho(cam, 4.5, 16); if (q) batDauBay(b, q); b.t = 1; }
        }
        if (b.nhay) { const n = b.nhay; n[4] = Math.min(1, n[4] + dt * 5.5); b.x = lerp(n[0], n[2], n[4]); b.z = lerp(n[1], n[3], n[4]); b.y = cao(b.x, b.z) + Math.sin(n[4] * Math.PI) * 0.07; if (n[4] >= 1) b.nhay = null; }
        if (b.gat) { b.gat -= dt * 1.4; b.cui = b.gat > 0 ? Math.abs(Math.sin(b.gat * 9)) : 0; if (b.gat <= 0) b.gat = 0; } else b.cui *= Math.max(0, 1 - dt * 10);
      }
      const dung = b.bay > 0 ? 0 : 0.18;
      d.position.set(b.x, b.y + 0.3 * b.s, b.z); d.rotation.set(-(b.doc || 0) - dung + b.cui * 0.75, b.yaw, 0); d.scale.setScalar(b.s); d.updateMatrix(); cIM.setMatrixAt(i, d.matrix);
      cA.array[k] = b.mo; cA.array[k + 1] = b.ph; cA.array[k + 2] = b.cui * 0.5 + (b.bay > 0 ? -0.1 : 0.16); cA.array[k + 3] = b.lo;
    });
  }
  const dan = Array.from({ length: Q.dan }, (_, i) => ({ r: 34 + i * 17, h: 19 + i * 5, w: (i % 2 ? -1 : 1) * (0.075 - i * 0.012), a: R() * TAU, cx: i * 9 - 8, cz: 8 - i * 12, lo: i % 2 ? 4 : 5, con: Array.from({ length: 5 }, (_, k) => ({ ph: R() * 6, dx: (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (1.9 + R() * 0.3), dz: -Math.ceil(k / 2) * (1.7 + R() * 0.4), hh: (R() - 0.5) * 0.8, s: 0.95 + R() * 0.15 })) }));
  function capDan(dt, t, ngay, tanh) {
    dan.forEach((g, gi) => {
      g.a += g.w * dt * (0.9 + 0.2 * Math.sin(t * 0.1 + gi)); const co = tanh && (ngay || gi === 0) && Math.sin(t * 0.021 + gi * 2) > 0.1, rr = g.r + Math.sin(t * 0.05 + gi * 2) * 9, x = g.cx + Math.cos(g.a) * rr, z = g.cz + Math.sin(g.a) * rr, yaw = Math.atan2(-Math.sin(g.a) * Math.sign(g.w), Math.cos(g.a) * Math.sign(g.w)), c = Math.cos(yaw), s = Math.sin(yaw);
      g.con.forEach((b, j) => {
        const i = nS + gi * 5 + j, k = i * 4, lx = b.dx + Math.sin(t * 0.6 + b.ph) * 0.25, lz = b.dz + Math.cos(t * 0.45 + b.ph) * 0.3, luon = Math.sin(t * 0.22 + gi * 2 - j * 0.12) > 0.35; b.nh = lerp(b.nh ?? 1, luon ? 0.06 : 1, Math.min(1, dt * 2)); b.p = (b.p || b.ph) + dt * 7.5 * b.nh;
        d.position.set(x + lx * c + lz * s, g.h + b.hh + Math.sin(t * 0.3 + b.ph) * 0.3, z - lx * s + lz * c); d.rotation.set(0, yaw, -0.22 * Math.sign(g.w)); d.scale.setScalar(co ? b.s : 0); d.updateMatrix(); cIM.setMatrixAt(i, d.matrix); cA.array[k] = 1; cA.array[k + 1] = b.p; cA.array[k + 2] = 0; cA.array[k + 3] = g.lo;
      });
    });
    cIM.instanceMatrix.needsUpdate = cA.needsUpdate = true;
  }

  // ---------- vịt trên hồ ----------
  const nV = Q.vit, [vIM, vA] = damChim(scene, hinhChim(true), MAU_VIT, nV), ho = MAP.ho, trongHo = () => { for (let k = 0; k < 30; k++) { const a = R() * TAU, l = Math.sqrt(R()) * 0.72, x = ho.x + Math.cos(a) * l * ho.rx, z = ho.z + Math.sin(a) * l * ho.rz; if (aoD(x, z) < 0.72 && vanCau(x, z) == null) return [x, z]; } return [ho.x, ho.z]; };
  const vit = Array.from({ length: nV }, (_, i) => { const p = i ? null : trongHo(); return { x: 0, z: 0, yaw: R() * 6, lo: i === 0 ? 0 : i < 3 ? 1 : i % 3, s: 0.5 + (i % 2) * 0.04, v: 0, t: R() * 8, dich: p, up: 0, ph: R() * 6, p }; });
  vit.forEach((v) => { const p = trongHo(); v.x = p[0]; v.z = p[1]; v.dich = trongHo(); });
  function capVit(dt, t, ngay) {
    vit.forEach((v, i) => {
      v.t -= dt; if (v.t < 0) { if (ngay && R() < 0.3) { v.up = 1; v.t = 4; } else { v.dich = i && R() < 0.6 ? [vit[0].x + (R() - 0.5) * 4, vit[0].z + (R() - 0.5) * 4] : trongHo(); if (aoD(v.dich[0], v.dich[1]) > 0.8) v.dich = trongHo(); v.t = 7 + R() * 12; } }
      const dx = v.dich[0] - v.x, dz = v.dich[1] - v.z, l = Math.hypot(dx, dz), mt = l < 0.5 || v.up > 0 || !ngay ? 0 : 0.36; v.v += (mt - v.v) * Math.min(1, dt * 1.2); if (l > 0.5) v.yaw += clamp(gocNgan(Math.atan2(dx, dz) - v.yaw), -1, 1) * dt * 0.9 * (v.v / 0.36);
      const x = v.x + Math.sin(v.yaw) * v.v * dt, z = v.z + Math.cos(v.yaw) * v.v * dt; if (aoD(x, z) < 0.88) { v.x = x; v.z = z; } else { v.dich = trongHo(); v.yaw += dt * 1.5; }
      if (v.up > 0) { v.up -= dt / 3.6; if (v.up < 0) v.up = 0; } const u = sm(0, 0.18, v.up) * sm(1, 0.82, v.up);
      d.position.set(v.x, MAP.nuoc + 0.055 + Math.sin(t * 1.4 + v.ph) * 0.006 - u * 0.03, v.z); d.rotation.set(Math.sin(t * 1.1 + v.ph) * 0.025 + u * 1.15, v.yaw + (u > 0.5 ? Math.sin(t * 7) * 0.06 : 0), Math.sin(t * 0.9 + v.ph) * 0.03); d.scale.setScalar(v.s); d.updateMatrix(); vIM.setMatrixAt(i, d.matrix);
      const k = i * 4; vA.array[k] = 0; vA.array[k + 1] = 0; vA.array[k + 2] = ngay ? Math.sin(t * 0.7 + v.ph * 3) * 0.1 : 0.55; vA.array[k + 3] = v.lo;
    });
    vIM.instanceMatrix.needsUpdate = vA.needsUpdate = true;
  }

  // ---------- cá ----------
  const nC = Q.ca, cg = hinhCa(), aC = new THREE.InstancedBufferAttribute(new Float32Array(nC * 4), 4); aC.setUsage(THREE.DynamicDrawUsage); cg.setAttribute('aI', aC);
  const caIM = new THREE.InstancedMesh(cg, vatLieuCa(U), nC); caIM.frustumCulled = false; caIM.renderOrder = 3; caIM.layers.set(1); scene.add(caIM);
  const sauDu = (x, z) => aoD(x, z) < 0.86 && MAP.nuoc - cao(x, z) > 0.3;
  const suoiTrong = SUOI.filter((p) => Math.hypot(p[0], p[1]) < 82 && sauDu(p[0], p[1]));
  const trongAo = (b, vungs) => { for (let k = 0; k < 24; k++) { let x, z; if (vungs === 2) { const ds = b ? suoiTrong.filter((p) => Math.hypot(p[0] - b.x, p[1] - b.z) < 7) : suoiTrong; if (!ds.length) break; const p = chon(ds); x = p[0] + (R() - 0.5) * 0.7; z = p[1] + (R() - 0.5) * 0.7; } else { const o = vungs ? MAP.ho : MAP.ao, a = R() * TAU, l = Math.sqrt(R()) * 0.85; x = o.x + Math.cos(a) * l * o.rx; z = o.z + Math.sin(a) * l * o.rz; } if (sauDu(x, z) && (vungs !== 1 || !b || Math.hypot(x - b.x, z - b.z) < 12)) return [x, z]; } return b ? [b.x, b.z] : [MAP.ao.x, MAP.ao.z]; };
  const ca = Array.from({ length: nC }, (_, i) => { const v = i < nC * 0.36 ? 0 : i < nC * 0.82 || !suoiTrong.length ? 1 : 2, p = trongAo(null, v); return { v, x: p[0], z: p[1], y: MAP.nuoc - 0.16, yaw: R() * 6, dich: null, t: 0, sp: 0.3, ph: R() * 6, lo: v === 2 ? 4 : i % 5 === 4 ? 1 : i % 4, s: (v === 2 ? 0.3 : 0.44) + R() * (v === 2 ? 0.1 : 0.26), sau: 0.1 + R() * 0.14, goi: 0, hat: R() }; });
  let nhayT = 9;
  function goiCa(x, z) { ca.forEach((b) => { if (Math.hypot(b.x - x, b.z - z) < 11) { const a = R() * TAU, l = 0.15 + R() * 0.55, q = [x + Math.cos(a) * l, z + Math.sin(a) * l]; if (sauDu(q[0], q[1])) { b.dich = q; b.goi = 6 + R() * 3; b.t = 9; } } }); }
  function capCa(dt, t, cam) {
    nhayT -= dt; if (nhayT < 0) { nhayT = 9 + R() * 14; const ds = ca.filter((b) => b.v < 2 && !b.nhay && !b.goi && Math.hypot(b.x - cam.x, b.z - cam.z) < 26 && aoD(b.x, b.z) < 0.6); if (ds.length) { const b = chon(ds); b.nhay = 1e-4; b.nx = b.x; b.nz = b.z; giotNuoc(b.x, b.z, 1.2); } }
    ca.forEach((b, i) => {
      const l0 = Math.hypot(b.x - cam.x, b.z - cam.z), k = i * 4; if (l0 > 46) { d.scale.setScalar(0); d.updateMatrix(); caIM.setMatrixAt(i, d.matrix); return; }
      let doc = 0;
      if (b.nhay) {
        b.nhay += dt / 0.95; const u = Math.min(1, b.nhay), dai = 0.9; b.x = b.nx + Math.sin(b.yaw) * dai * u; b.z = b.nz + Math.cos(b.yaw) * dai * u; b.y = MAP.nuoc - 0.12 + Math.sin(u * Math.PI) * 0.72; doc = -Math.cos(u * Math.PI) * 1.05; b.ph += dt * 26; if (u >= 1) { b.nhay = 0; giotNuoc(b.x, b.z, 1.8); b.y = MAP.nuoc - 0.12; b.sp = 0.9; }
      } else {
        b.t -= dt; b.goi = Math.max(0, b.goi - dt); if (!b.dich || b.t < 0) { b.dich = trongAo(b, b.v); b.t = 5 + R() * 9; }
        const dx = b.dich[0] - b.x, dz = b.dich[1] - b.z, l = Math.hypot(dx, dz), mt = b.goi ? clamp(l * 1.3, 0.05, 1.25) : l < 0.3 ? 0.05 : 0.22 + 0.16 * Math.sin(t * 0.4 + b.hat * 20); b.sp += (mt - b.sp) * Math.min(1, dt * 1.8);
        const g = gocNgan(Math.atan2(dx, dz) - b.yaw), quay = l > 0.2 ? clamp(g * 2, -1.7, 1.7) * (b.goi ? 1.6 : 0.7) : Math.sin(t * 0.5 + b.hat * 9) * 0.25; b.yaw += quay * dt;
        const x = b.x + Math.sin(b.yaw) * b.sp * dt, z = b.z + Math.cos(b.yaw) * b.sp * dt; if (sauDu(x, z)) { b.x = x; b.z = z; } else { b.yaw += dt * 2.4; if (b.t > 1) b.t = 1; }
        b.y += (MAP.nuoc - (b.goi && l < 1 ? 0.07 : b.sau) - b.y) * Math.min(1, dt * 1.5); b.ph += dt * (3 + b.sp * 11);
      }
      d.position.set(b.x, b.y, b.z); d.rotation.set(doc, b.yaw, 0); d.scale.setScalar(b.s); d.updateMatrix(); caIM.setMatrixAt(i, d.matrix);
      aC.array[k] = -b.ph; aC.array[k + 1] = 0.55 + Math.min(1, b.sp) * 0.9; aC.array[k + 2] = b.lo; aC.array[k + 3] = b.hat;
    });
    caIM.instanceMatrix.needsUpdate = aC.needsUpdate = true;
  }

  // trả về 1 khi có chim giật mình bay lên, để phát tiếng vỗ cánh
  return { goiCa, buom, se, ca, vit, dan, capNhat(dt, t, cam, plants, env, mua, huong) { const hl = Math.hypot(huong.x, huong.z) || 1; hx = huong.x / hl; hz = huong.z / hl; const ngay = env.sunEl > 0.03, tanh = mua < 0.45; hoang = 0; capBuom(dt, t, cam, plants, ngay, tanh); capSe(dt, cam, ngay && mua < 0.7); capDan(dt, t, ngay, tanh); capVit(dt, t, ngay); capCa(dt, t, cam); return hoang; } };
}
