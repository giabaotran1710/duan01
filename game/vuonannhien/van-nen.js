// Vườn an nhiên - mặt đất, cỏ, hoa dại li ti, lá rụng và mặt nước.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { MAP, TAU, clamp, lerp, sm, n2, hash2, rng, aoD, nuocM, loiD, loiG, bonD, cao, khuK, DUONG, vanCau, ctD, CT } from './van-dat.js?v=20261226e';

export const GLSL_NHIEU = `
float vh21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(vh21(i), vh21(i + vec2(1., 0.)), f.x), mix(vh21(i + vec2(0., 1.)), vh21(i + vec2(1., 1.)), f.x), f.y); }
vec3 goGhe(vec3 n, vec3 p, float h, float k){ vec3 dx = dFdx(p), dy = dFdy(p); vec3 r1 = cross(dy, n), r2 = cross(n, dx); float d = dot(dx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - k * g); }
`;
const BAN = 134;              // nửa cạnh vùng có bản đồ chất đất (mét)
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return [c, c.getContext('2d', { willReadFrequently: true })]; };
function anhLap(cv, color) { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; }
const boc = (S, m, f) => (x, y) => { for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) { const X = x + ox, Y = y + oy; if (X > -m && X < S + m && Y > -m && Y < S + m) f(X, Y); } };

// Ảnh chi tiết: nét cỏ, sỏi, mùn lá. Lặp lại được, vẽ một lần lúc mở.
function anhCo() {
  const S = 512, [cv, c] = cvs(S), im = c.createImageData(S, S), r = rng(5);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = (n2(x * 0.03, y * 0.03) + n2(x * 0.11, y * 0.11) * 0.5) * 0.3 + 0.5, k = (y * S + x) * 4, v = (100 + a * 70 + (hash2(x, y) - 0.5) * 44) | 0; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
  c.putImageData(im, 0, 0); c.lineCap = 'round';
  for (let i = 0; i < 24000; i++) { const x = r() * S, y = r() * S, a = r() * TAU, l = 3 + r() * 9, v = (58 + (i / 24000) * 90 + r() * 100) | 0; c.strokeStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; c.lineWidth = 0.7 + r() * 1.3; boc(S, 13, (X, Y) => { c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + Math.cos(a) * l * 0.6, Y + Math.sin(a) * l * 0.6, X + Math.cos(a + 0.5) * l, Y + Math.sin(a + 0.5) * l); c.stroke(); })(x, y); }
  return anhLap(cv);
}
function anhSoi() {
  const S = 512, [cv, c] = cvs(S), r = rng(8); c.fillStyle = '#5c5346'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) { const v = 60 + r() * 90; c.fillStyle = 'rgba(' + (v * 1.05 | 0) + ',' + (v * 0.95 | 0) + ',' + (v * 0.8 | 0) + ',.5)'; c.fillRect(r() * S, r() * S, 1.6, 1.6); }
  for (let i = 0; i < 2300; i++) {
    const x = r() * S, y = r() * S, R = 2.6 + Math.pow(r(), 2.2) * 11, e = 0.62 + r() * 0.38, a = r() * TAU, v = 0.62 + r() * 0.5, b = [[176, 164, 146], [150, 142, 132], [190, 176, 150], [128, 120, 114], [168, 146, 122]][Math.floor(r() * 5)].map((q) => q * v);
    boc(S, 16, (X, Y) => { c.save(); c.translate(X + R * 0.18, Y + R * 0.24); c.rotate(a); c.fillStyle = 'rgba(24,18,12,.55)'; c.beginPath(); c.ellipse(0, 0, R * 1.05, R * e * 1.08, 0, 0, TAU); c.fill(); c.restore(); c.save(); c.translate(X, Y); c.rotate(a); const g = c.createRadialGradient(-R * 0.3 * Math.cos(a), R * 0.3 * Math.sin(a) - R * 0.25, R * 0.1, 0, 0, R * 1.1); g.addColorStop(0, 'rgb(' + b.map((q) => Math.min(255, q * 1.22) | 0) + ')'); g.addColorStop(0.7, 'rgb(' + b.map((q) => q | 0) + ')'); g.addColorStop(1, 'rgb(' + b.map((q) => q * 0.62 | 0) + ')'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, R, R * e, 0, 0, TAU); c.fill(); c.restore(); })(x, y);
  }
  return anhLap(cv, true);
}
function anhMun() {
  const S = 512, [cv, c] = cvs(S), r = rng(12), im = c.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = n2(x * 0.05, y * 0.05) * 0.2 + n2(x * 0.21, y * 0.21) * 0.16 + (hash2(x, y) - 0.5) * 0.24, k = (y * S + x) * 4, v = 0.72 + a; im.data[k] = 104 * v; im.data[k + 1] = 78 * v; im.data[k + 2] = 54 * v; im.data[k + 3] = 255; }
  c.putImageData(im, 0, 0);
  for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, L = 7 + r() * 15, W = L * (0.2 + r() * 0.2), a = r() * TAU, b = [[122, 86, 48], [146, 104, 56], [96, 66, 40], [160, 124, 70], [84, 74, 42]][Math.floor(r() * 5)], k = 0.55 + (i / 1500) * 0.55; boc(S, 24, (X, Y) => { c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = 'rgba(16,10,6,.35)'; c.beginPath(); c.ellipse(1.5, 2, L * 0.52, W * 0.56, 0, 0, TAU); c.fill(); c.fillStyle = 'rgb(' + b.map((q) => q * k | 0) + ')'; c.beginPath(); c.moveTo(-L / 2, 0); c.quadraticCurveTo(0, -W, L / 2, 0); c.quadraticCurveTo(0, W, -L / 2, 0); c.fill(); c.strokeStyle = 'rgba(40,26,14,.5)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(L / 2, 0); c.stroke(); c.restore(); })(x, y); }
  return anhLap(cv, true);
}

// Bản đồ chất đất: đỏ = lối sỏi, lục = đất trồng, lam = bóng rợp dưới tán và quanh gốc.
export function banDat(bong) {
  const S = 1536, [cv, c] = cvs(S), k = S / (BAN * 2), X = (v) => (v + BAN) * k; c.fillStyle = '#000'; c.fillRect(0, 0, S, S); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';
  const net = (pts, w) => { for (const [f, a] of [[1.35, 0.2], [1.12, 0.3], [0.86, 0.5]]) { c.strokeStyle = 'rgba(255,0,0,' + a + ')'; c.lineWidth = w * f * k; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(X(p[0]), X(p[1])) : c.moveTo(X(p[0]), X(p[1])))); c.stroke(); } };
  net(MAP.loi, 1.45); DUONG.forEach((d) => net(d[1], 1.45 + d[0] * 2));
  const tron = (x, z, rx, rz, a, mau, k0) => { c.save(); c.translate(X(x), X(z)); c.rotate(-a); c.scale(rx * k, rz * k); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, mau); g.addColorStop(k0, mau); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };
  MAP.bon.forEach((b) => { if (b[7]) tron(b[0], b[1], b[2] * 1.12, b[3] * 1.12, b[4], 'rgba(0,255,0,1)', 0.82); });
  tron(MAP.chong.x, MAP.chong.z, 3.8, 3.8, 0, 'rgba(255,0,0,.9)', 0.75);
  MAP.ct.forEach((c) => { if (c.s) tron(c.x, c.z, c.s, c.s, 0, 'rgba(255,0,0,.95)', 0.8); });
  { const c = CT.nhakinh; for (const e of [-1, 1]) tron(c.x + e * 1.7, c.z, 1, 3.9, 0, 'rgba(0,255,0,1)', 0.88); tron(c.x, c.z - 1.4, 1, 6, 0, 'rgba(255,0,0,.95)', 0.85); }
  for (const [w, ...p] of [[1.4, [-103, 12], [-95, 12]], [1.2, [-100.5, 20], [-96, 14]], [1.5, [99.3, -25], [98, -14]], [1.2, [-6, 101.6], [-5, 97.6]]]) net(p, w);
  bong.forEach(([x, z, r, a]) => tron(x, z, r, r, 0, 'rgba(0,0,255,' + a + ')', 0.15));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 4; return t;
}

export function taoDat({ scene, U, Q }, bong) {
  // Lưới dày trong vùng đi được, thưa dần ra đồi xa.
  const N = Q.gn, toa = (s) => { const a = Math.abs(s); return Math.sign(s) * (a < 0.45 ? a / 0.45 * 62 : a < 0.8 ? 62 + (a - 0.45) / 0.35 * (BAN - 62) : BAN + Math.pow((a - 0.8) / 0.2, 1.6) * 260); };
  const P = new Float32Array((N + 1) * (N + 1) * 3), Cl = new Float32Array(P.length), K = new Float32Array((N + 1) * (N + 1) * 2), I = new Uint32Array(N * N * 6);
  const c = new THREE.Color(), H = (h) => new THREE.Color(h), t = new THREE.Color();
  const cGr = H('#40682a'), cGr2 = H('#6b8a3a'), cXa = H('#34552a'), cDong = H('#7d8f42'), cRung = H('#4a5a30'), cThu = H('#8d8440'), cCat = H('#a08a66'), cBun = H('#5a5038'), cDay = H('#2b2719');
  for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++, k++) {
    const x = toa(i / N * 2 - 1), z = toa(j / N * 2 - 1), r = Math.hypot(x, z), y = cao(x, z);
    P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z;
    const a = n2(x * 0.15, z * 0.15) * 0.5 + 0.5, b = n2(x * 0.9 + 4, z * 0.9) * 0.5 + 0.5, m = n2(x * 0.045 + 2, z * 0.045) * 0.5 + 0.5;
    c.copy(cGr).lerp(cGr2, a * 0.55 + b * 0.15 + m * 0.2);
    let cat = 0, mun = 0;
    if (r > 24 && r < 136) { c.lerp(cDong, Math.max(khuK('dong', x, z), khuK('coi', x, z)) * 0.55); const kr = Math.max(khuK('rung', x, z), khuK('nam', x, z), khuK('thonggia', x, z)), kt = khuK('thu', x, z); cat = khuK('da', x, z); mun = Math.max(kr * 0.85, kt * 0.55, khuK('anhdao', x, z) * 0.12); c.lerp(cRung, kr * 0.6); c.lerp(cThu, kt * 0.5); c.lerp(cCat, cat); }
    c.lerp(cXa, sm(122, 150, r) * 0.85);
    if (y < 0.05 && r < 230) { const w = aoD(x, z); if (w < 1.3) { c.lerp(t.copy(cBun).multiplyScalar(0.8 + b * 0.4), sm(1.28, 1.02, w)); c.lerp(cDay, sm(1, 0.72, w)); mun = Math.max(mun, sm(1.25, 1.05, w)); } }
    Cl[k * 3] = c.r; Cl[k * 3 + 1] = c.g; Cl[k * 3 + 2] = c.b; K[k * 2] = cat; K[k * 2 + 1] = mun;
  }
  for (let j = 0, q = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I[q++] = a; I[q++] = b; I[q++] = a + 1; I[q++] = b; I[q++] = b + 1; I[q++] = a + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cl, 3)); g.setAttribute('aK', new THREE.BufferAttribute(K, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals();
  const uni = { uBan: { value: banDat(bong) }, uCo_: { value: anhCo() }, uSoi: { value: anhSoi() }, uMun: { value: anhMun() }, uWet: U.uWet, uRain: U.uRain, uTime: U.uTime };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = 'attribute vec2 aK; varying vec2 vK; varying vec3 vDat;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aK; vDat = position;');
    s.fragmentShader = 'uniform sampler2D uBan, uCo_, uSoi, uMun; uniform float uWet, uRain, uTime; varying vec2 vK; varying vec3 vDat;\n' + GLSL_NHIEU + s.fragmentShader
      .replace('#include <color_fragment>', `
        vec2 xz = vDat.xz; float xaD = length(vViewPosition);
        float nh = vn2(xz * 2.7), nh2 = vn2(xz * .6 + 3.);
        vec3 bd = texture2D(uBan, (xz + (nh - .5) * .32 + ${BAN}.) / ${BAN * 2}.).rgb * step(max(abs(xz.x), abs(xz.y)), ${BAN - 0.5});
        float c1 = texture2D(uCo_, xz * .46).r, c2 = texture2D(uCo_, xz * .087 + .37).r, c3 = texture2D(uCo_, xz * 1.4).r;
        vec3 co = vColor * (c1 * 1.1 + .28) * (c2 * .85 + .5) * (c3 * .45 + .76) * (.86 + .28 * nh2);
        vec3 soi = texture2D(uSoi, xz * .62).rgb, soi2 = texture2D(uSoi, xz * .17 + .3).rgb, mun = texture2D(uMun, xz * .5).rgb;
        soi = soi * (.7 + soi2.r * .8); float hs = dot(soi, vec3(.33)), hm = dot(mun, vec3(.33));
        vec3 dat = mun * vec3(.86, .72, .62);
        float kM = smoothstep(.3, .75, vK.y + (hm * 2.2 - .5) * .6 + (nh2 - .5) * .7) * step(.02, vK.y);
        vec3 col = mix(co, mun * (1.05 + vColor * 2.4), kM);
        float kC = smoothstep(.32, .68, vK.x + (nh - .5) * .5);
        col = mix(col, mix(soi, vec3(.36, .28, .19) * (.7 + nh * .5), .45) * 1.12, kC);
        float kD = smoothstep(.35, .62, bd.g + (hm * 2. - .45) * .35); col = mix(col, dat, kD);
        float kS = smoothstep(.38, .62, bd.r + (hs * 2.2 - .6) * .34); col = mix(col, soi * 1.06, kS);
        float go = mix(mix(c1 * .5, hm * 1.6, max(kM, kD)), hs * 1.7, max(kS, kC));
        col *= 1. - bd.b * .3; col *= .8 + .42 * vn2(xz * .13 + 21.);
        float vung_ = smoothstep(.58, .78, vn2(xz * .9 + 7.)) * kS * uWet;
        diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, .5, uWet), .06, vung_); diffuseColor.rgb *= mix(1., .62, uWet) * (1. - vung_ * .5);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float gk = (1. - vung_) * smoothstep(26., 4., xaD); if (gk > .01) normal = goGhe(normal, -vViewPosition, go, .024 * gk);
        if (vung_ > .01) normal = normalize(mix(normal, normalize(vNormal), vung_));`);
  };
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; scene.add(o); return o;
}

// ---------- cỏ: ba vòng (gần, vừa, xa) trượt theo máy quay ----------
// Mỗi lá cỏ có chỗ cố định trong một ô vuông lặp lại; ô trượt theo máy quay nên quanh người chơi luôn có cỏ,
// còn từng lá vẫn đứng yên trên đất. Vòng xa dùng lá to và thưa để nền không bị trống.
const NK = 262;                // cạnh vùng phủ của mặt nạ cỏ (mét)
export function matNa(S = 400) {
  const d1 = new Uint16Array(S * S * 4), d2 = new Uint8Array(S * S * 4), H = THREE.DataUtils.toHalfFloat;
  const RUNG = { anhdao: [7, 4.6], dao: [7, 2.4], bachqua: [8, 3.6], phong: [9, 3.2], mai: [8, 2], phuongtim: [10, 4.6], tudang: [10, 3.4] }, cayRung = MAP.cay.filter((t) => RUNG[t[0]]).map((t) => [t[1], t[2], RUNG[t[0]]]);
  for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k += 4) {
    const x = (i + 0.5) / S * NK - NK / 2, z = (j + 0.5) / S * NK - NK / 2, r = Math.hypot(x, z);
    if (r > 133) { d1[k + 1] = H(0); continue; }
    const w = aoD(x, z), l = loiG(x, z), [bd, bi] = bonD(x, z), y = cao(x, z), pa = n2(x * 0.22, z * 0.22) * 0.5 + 0.5;
    const q = { dong: 0, rung: 0, thu: 0, da: 0, doi: 0, ho: 0, anhdao: 0, coi: 0, nam: 0, thonggia: 0, phetich: 0, trai: 0 }; if (r > 24) for (const id in q) q[id] = khuK(id, x, z); q.dong = Math.max(q.dong, q.coi * 0.9); q.rung = Math.max(q.rung, q.nam, q.thonggia); const trongCt = r > 24 && ctD(x, z) < 0;
    let d = sm(1.1, 1.26, w) * sm(0.62, 0.95, l) * (bi >= 0 && MAP.bon[bi][7] ? sm(0.97, 1.1, bd) : 1) * sm(132, 124, r);
    if (vanCau(x, z) != null || Math.hypot(x - MAP.chong.x, z - MAP.chong.z) < 3.1 || trongCt) d = 0;
    d *= 1 - q.da * 0.93; d *= 1 - q.rung * (0.35 + 0.5 * sm(0.35, 0.7, n2(x * 0.3 + 5, z * 0.3) * 0.5 + 0.5)); d *= 1 - q.thu * 0.3;
    let cao_ = 0.8 + sm(27, 36, r) * 0.35; cao_ += q.dong * 0.75 + q.ho * 0.35 + q.doi * 0.1 - q.anhdao * 0.35; cao_ *= 0.55 + 0.45 * sm(0.7, 1.9, l); cao_ *= 1 + 0.9 * sm(1.5, 1.2, w) * sm(26, 30, r);
    d1[k] = H(d); d1[k + 1] = H(y); d1[k + 2] = H(pa); d1[k + 3] = H(cao_);
    // hoa li ti: mật độ + bảng màu; lá rụng: mật độ + bảng màu
    const ds = [[q.dong, 1, 0.95], [q.doi, 2, 0.75], [q.rung, 3, 0.5], [q.anhdao, 4, 0.5], [q.ho, 5, 0.4], [q.da, 6, 0.12], [q.thu, 0, 0.2], [q.phetich, 2, 0.35], [q.trai, 4, 0.4]];
    let b = 0.13, id = 0, v = 0.4; ds.forEach((e) => { if (e[0] > v) { v = e[0]; id = e[1]; b = e[2]; } });
    const cum = sm(0.25, 0.75, n2(x * 0.17 + 40, z * 0.17) * 0.5 + 0.5);
    d2[k] = clamp(b * (0.25 + 0.95 * cum) * sm(1.12, 1.3, w) * sm(0.85, 1.25, l) * (bi >= 0 && bd < 1.15 ? 0 : 1) * sm(128, 120, r) * (vanCau(x, z) != null || Math.hypot(x - MAP.chong.x, z - MAP.chong.z) < 3.4 || trongCt ? 0 : 1), 0, 1) * 255; d2[k + 1] = id;
    let rl = 0, ri = 7; for (const [cx, cz, m] of cayRung) { const ex = cx - x, ez = cz - z; if (ex * ex + ez * ez > 25) continue; const e = Math.sqrt(ex * ex + ez * ez); { const f = sm(m[1], m[1] * 0.25, e); if (f > rl) { rl = f; ri = m[0]; } } }
    if (q.rung > 0.3 && rl < 0.3) { rl = (0.45 + 0.4 * sm(0.3, 0.7, n2(x * 0.45 + 8, z * 0.45) * 0.5 + 0.5)) * q.rung; ri = 11; } else if (q.thu > 0.4 && rl < 0.35) { rl = 0.6 * q.thu; ri = n2(x * 0.4, z * 0.4) > 0 ? 8 : 9; }
    if (rl < 0.12 && r > 27) { const v = sm(0.62, 0.86, n2(x * 0.21 + 60, z * 0.21) * 0.5 + 0.5) * 0.34; if (v > rl) { rl = v; ri = 11; } }   // lá khô gom thành đám
    d2[k + 2] = rl * sm(1.04, 1.12, w) * (trongCt ? 0.25 : 1) * 255; d2[k + 3] = ri;
  }
  const a = new THREE.DataTexture(d1, S, S, THREE.RGBAFormat, THREE.HalfFloatType), b = new THREE.DataTexture(d2, S, S, THREE.RGBAFormat, THREE.UnsignedByteType);
  for (const t of [a, b]) { t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; }
  return [a, b];
}
const TRANS = (k) => `#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 3.) * uTrans * ${k};`;
export function taoCo({ scene, U, Q }, mk, tam) {
  const GU = { uTam: tam, uMask: { value: mk[0] }, uMask2: { value: mk[1] }, uNK: { value: NK } }, R = rng(42), luoi = [];
  const chung = 'uniform float uTime; uniform vec3 uWind; uniform vec4 uPush; uniform vec4 uTam; uniform float uO, uTrong; uniform sampler2D uMask, uMask2; uniform float uNK;\n';
  const vong = (N, seg, o, trong, w0, hk) => {
    const bg = new THREE.InstancedBufferGeometry(), P = [], Cc = [], I = [], cR = new THREE.Color('#33501c'), cT = new THREE.Color('#9db35a'), tc = new THREE.Color();
    for (let i = 0; i <= seg; i++) { const t = i / seg, w = 0.5 * (1 - Math.pow(t, 1.5) * 0.96); tc.copy(cR).lerp(cT, Math.pow(t, 0.8)); if (i === seg) { P.push(0, 1, 0); Cc.push(tc.r, tc.g, tc.b); } else { P.push(-w, t, 0, w, t, 0); Cc.push(tc.r, tc.g, tc.b, tc.r, tc.g, tc.b); } if (i < seg - 1) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } else if (i === seg - 1) { const a = i * 2; I.push(a, a + 1, a + 2); } }
    bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); bg.setIndex(I);
    bg.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
    const ag = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) ag[i] = R();
    bg.setAttribute('aG', new THREE.InstancedBufferAttribute(ag, 4)); bg.instanceCount = N;
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.78 }), rieng = { uO: { value: o }, uTrong: { value: trong }, uW0: { value: w0 }, uHk: { value: hk } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, GU, rieng);
      s.vertexShader = 'attribute vec4 aG; uniform float uW0, uHk; varying float vGT;\n' + chung + GLSL_NHIEU.split('vec3 goGhe')[0] + s.vertexShader
        .replace('#include <color_vertex>', `#include <color_vertex>
          vec2 cen = uTam.xy + uTam.zw * uO * .33;
          vec2 wxz = cen + (fract(aG.xy - cen / uO) - .5) * uO;
          vec2 cl = floor(wxz / .42); vec2 cj = vec2(vh21(cl), vh21(cl + 9.)); float ck = vh21(cl + 21.);
          wxz = mix(wxz, (cl + .2 + cj * .6) * .42, .42 * ck * step(uO, 60.));
          vec2 mu = (wxz + uNK * .5) / uNK; vec4 mk = texture2D(uMask, mu) * step(abs(mu.x - .5), .5) * step(abs(mu.y - .5), .5);
          vec2 rel = abs(wxz - cen) / uO; float dcam = length(wxz - uTam.xy);
          float kho = smoothstep(.62, .95, vn2(wxz * .35 + 11.)) * .8;
          vColor.rgb *= mix(vec3(.74, .88, .62), vec3(1.16, 1.06, .82), aG.w) * (.74 + .42 * mk.b);
          vColor.rgb = mix(vColor.rgb, vColor.rgb * vec3(1.45, 1.12, .7), kho * position.y * step(1.2, mk.a));
          if (fract(aG.z * 13.7) < .045) vColor.rgb *= vec3(1.5, 1.2, .72);
          vGT = position.y;`)
        .replace('#include <beginnormal_vertex>', `float yaw = aG.z * 43.98 + ck * 2.; vec2 dir = vec2(cos(yaw), sin(yaw)); vec2 side = vec2(-dir.y, dir.x);
          vec3 objectNormal = normalize(vec3(dir.x * .5 + side.x * position.x * 1.4, 1., dir.y * .5 + side.y * position.x * 1.4));`)
        .replace('#include <begin_vertex>', `
          float fade = (1. - smoothstep(.4, .495, max(rel.x, rel.y))) * smoothstep(uTrong * .72, uTrong, dcam + .001 * step(uTrong, 0.));
          float h = (.085 + .17 * aG.w * aG.w + .07 * mk.b) * (.62 + .75 * ck) * mk.a * uHk * fade * smoothstep(aG.w * .55, aG.w * .55 + .35, mk.r);
          float w = (uW0 + uW0 * fract(aG.z * 7.1)) * step(.004, h);
          vec3 transformed = vec3(wxz.x, mk.g - .02, wxz.y);
          float t = position.y, uon = .3 + .55 * fract(aG.z * 3.3);
          transformed.xz += side * position.x * w + dir * t * t * h * uon;
          transformed.y += t * h * (1. - .22 * uon * t);
          float ph = uTime * 1.8 + wxz.x * .42 + wxz.y * .31 + sin(wxz.x * .11 + uTime * .35) * 2.5;
          float giat = vn2(wxz * .09 - uWind.xy * uTime * .55);
          vec2 wv = uWind.xy * (uWind.z * (.35 + .4 * sin(ph) + 1.1 * giat * giat) + .08);
          vec2 pd = wxz - uPush.xy; float pl = length(pd) + 1e-4; float pf = (1. - smoothstep(0., uPush.z, pl)) * uPush.w;
          vec2 b = (wv * .55 + pd / pl * pf * 1.2) * t * t * h * 1.4;
          transformed.xz += b; transformed.y -= dot(b, b) * .7 / max(h, .03);`);
      s.fragmentShader = 'uniform vec3 uSunV; uniform vec3 uSunCol; uniform float uTrans; varying float vGT;\n' + s.fragmentShader
        .replace('#include <lights_fragment_end>', TRANS('.75 * vGT') + '\nreflectedLight.indirectDiffuse *= .55 + .6 * vGT; reflectedLight.directDiffuse *= .7 + .55 * vGT;');
    };
    const o3 = new THREE.Mesh(bg, m); o3.frustumCulled = false; o3.receiveShadow = true; o3.layers.set(1); scene.add(o3); luoi.push([o3, N]);
  };
  vong(Q.co[0], 4, 12, 0, 0.0085, 1);
  vong(Q.co[1], 3, 32, 4.2, 0.017, 1.1);
  vong(Q.co[2], 2, 78, 11.5, 0.045, 1.2);

  // Hoa dại li ti: cuống + 6 cánh; bảng màu theo khu. Bảng 2 xếp cánh dọc thân thành bông dài.
  const BM = [['#ffffff', '#ffe27a', '#ffffff', '#f4ecff'], ['#e8301c', '#4a6cf0', '#ffffff', '#ffc81e'], ['#7a5ad8', '#9a7cf0', '#6a48c4', '#b8a4f8'], ['#6a6cf0', '#ffffff', '#8a7cf4', '#c8d0ff'], ['#ffd83a', '#ffffff', '#ff9ac0', '#fff0a0'], ['#ffe04a', '#ffffff', '#b49cf4', '#ffd01e'], ['#ffa62a', '#ffe04a', '#ff7a5a', '#ffe9a0'],
    ['#fbd0de', '#f8b4c8', '#ffe6ee', '#f4a0ba'], ['#f0c02a', '#e2a416', '#f8d860', '#c88c18'], ['#c42a18', '#e0561c', '#8c1a18', '#e8882a'], ['#8a6ce0', '#a88cf0', '#6e50c4', '#c4b2f8'], ['#8a6438', '#a88046', '#6a4a2c', '#5a5a30']].flat().map((h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); });
  const uBM = { value: BM };
  {
    const g = new THREE.InstancedBufferGeometry(), P = [], A = [], I = [];
    const tam3 = (ps, as) => { const b = P.length / 3; ps.forEach((p) => P.push(...p)); as.forEach((a) => A.push(...a)); for (let i = 1; i < ps.length - 1; i++) I.push(b, b + i, b + i + 1); };
    tam3([[-0.5, 0, 0], [0.5, 0, 0], [0, 1, 0]], [[0, 0, 0], [0, 0, 0], [0, 1, 0]]);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, d = 0.36, q = (an, l, y) => [Math.cos(an) * l, y, Math.sin(an) * l]; tam3([q(a, 0.12, 0), q(a - d, 0.72, 0.16), q(a, 1, 0.1), q(a + d, 0.72, 0.16)], [[1, 0, k], [1, 0.7, k], [1, 1, k], [1, 0.7, k]]); }
    tam3([0, 1, 2, 3, 4].map((k) => [Math.cos(k * 1.2566) * 0.26, 0.14, Math.sin(k * 1.2566) * 0.26]), [0, 1, 2, 3, 4].map(() => [2, 0, 0]));
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I);
    const N = Q.hoa, ag = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) ag[i] = R(); g.setAttribute('aG', new THREE.InstancedBufferAttribute(ag, 4)); g.instanceCount = N;
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.65 }), rieng = { uO: { value: 46 }, uTrong: { value: 0 }, uBM };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, GU, rieng);
      s.vertexShader = 'attribute vec4 aG; attribute vec3 aP; uniform vec3 uBM[48]; varying vec3 vMau;\n' + chung + s.vertexShader
        .replace('#include <begin_vertex>', `
          vec2 cen = uTam.xy + uTam.zw * uO * .33; vec2 wxz = cen + (fract(aG.xy - cen / uO) - .5) * uO;
          vec2 mu = (wxz + uNK * .5) / uNK; float trongO = step(abs(mu.x - .5), .5) * step(abs(mu.y - .5), .5);
          vec4 mk = texture2D(uMask, mu), m2 = texture2D(uMask2, mu); int id = int(texelFetch(uMask2, ivec2(mu * vec2(textureSize(uMask2, 0))), 0).g * 255. + .5);
          vec2 rel = abs(wxz - cen) / uO; float con = step(aG.z, m2.r) * trongO * (1. - smoothstep(.4, .49, max(rel.x, rel.y)));
          float ho = fract(aG.w * 7.3), bong = float(id == 2 || (id == 3 && ho > .5));
          float H = mix(.12, .34, aG.w) * (.55 + .5 * mk.a) * con * (id == 0 ? .5 : 1.) * (1. + bong * .35), S = mix(.016, .027, ho) * (id == 1 ? 1.25 : 1.) * (id == 0 ? .75 : 1.) * con;
          float a = aG.w * 40.; vec2 cs = vec2(cos(a), sin(a)); vec3 q = position; vec3 transformed;
          vMau = uBM[id * 4 + int(floor(fract(aG.w * 31.7) * 3.999))];
          if (aP.x < .5) { transformed = vec3(q.x * .004, q.y * H, 0.); vMau = vec3(.07, .16, .035); }
          else if (bong > .5) { float t = .5 + .5 * (aP.x < 1.5 ? aP.z / 6. : 1.); float k = (1.25 - t) * 1.1; transformed = vec3(q.x * S * k, H * t + (q.y - .1) * S * 1.6 + abs(q.x + q.z) * S * .3, q.z * S * k); vMau *= .75 + .4 * aP.y; }
          else { vec3 v = q * S; float ng = .5 * (ho - .3); v = vec3(v.x, v.y * cos(ng) - v.z * sin(ng), v.y * sin(ng) + v.z * cos(ng)); transformed = v + vec3(0., H, 0.); vMau = aP.x > 1.5 ? vec3(.75, .42, .04) : vMau * (.7 + .4 * aP.y); }
          transformed.xz = mat2(cs.x, cs.y, -cs.y, cs.x) * transformed.xz;
          float ph = uTime * 2.1 + wxz.x * .5 + wxz.y * .4; transformed.xz += uWind.xy * uWind.z * (.5 + .5 * sin(ph)) * transformed.y * .35;
          transformed += vec3(wxz.x, mk.g - .01, wxz.y);`);
      s.fragmentShader = 'uniform vec3 uSunV; uniform vec3 uSunCol; uniform float uTrans; varying vec3 vMau;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vMau;').replace('#include <lights_fragment_end>', TRANS('.9'));
    };
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.layers.set(1); scene.add(o); luoi.push([o, N]);
  }
  {
    // cánh hoa và lá rụng nằm trên cỏ, trên lối
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1, 0.62, 0.12, 0.1, 0, 0.05, 1, -0.62, 0.12, 0.1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
    const N = Q.la, ag = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) ag[i] = R(); g.setAttribute('aG', new THREE.InstancedBufferAttribute(ag, 4)); g.instanceCount = N;
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, GU, { uO: { value: 26 }, uTrong: { value: 0 }, uBM });
      s.vertexShader = 'attribute vec4 aG; uniform vec3 uBM[48]; varying vec3 vMau;\n' + chung + s.vertexShader.replace('#include <begin_vertex>', `
          vec2 cen = uTam.xy + uTam.zw * uO * .33; vec2 wxz = cen + (fract(aG.xy - cen / uO) - .5) * uO; vec2 mu = (wxz + uNK * .5) / uNK;
          vec4 mk = texture2D(uMask, mu), m2 = texture2D(uMask2, mu); int id = int(texelFetch(uMask2, ivec2(mu * vec2(textureSize(uMask2, 0))), 0).a * 255. + .5); id = clamp(id, 0, 11);
          vec2 rel = abs(wxz - cen) / uO; float con = step(aG.z, m2.b) * step(abs(mu.x - .5), .5) * step(abs(mu.y - .5), .5) * (1. - smoothstep(.4, .49, max(rel.x, rel.y)));
          float S = mix(.014, .024, aG.w) * (id == 7 ? .85 : id == 10 ? .9 : 1.45) * con; float a = aG.w * 60.; vec3 v = position * S; v.y += v.x * (fract(aG.w * 9.) - .5) * 1.1;
          v.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * v.xz; vMau = uBM[id * 4 + int(floor(fract(aG.w * 31.7) * 3.999))];
          vec3 transformed = v + vec3(wxz.x, mk.g + .012 + .05 * fract(aG.w * 5.) * mk.r, wxz.y);`);
      s.fragmentShader = 'varying vec3 vMau;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vMau;');
    };
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.layers.set(1); scene.add(o); luoi.push([o, N]);
  }
  return { mat(k) { luoi.forEach(([o, n]) => { o.geometry.instanceCount = Math.floor(n * k); }); } };
}

// ---------- mặt nước ----------
export function taoNuoc({ scene, U, skyU, coGuong }) {
  const u = Object.assign({ uZen: skyU.uZen, uHor: skyU.uHor, uSun: skyU.uSun, uSunC: skyU.uSunCol, uFogC: { value: new THREE.Color() }, uFogN: { value: 30 }, uFogF: { value: 190 }, uDrop: { value: new THREE.Vector4(0, 0, -100, 0) }, uGuong: { value: null }, uGM: { value: new THREE.Matrix4() }, uCoG: { value: 0 }, uWind: U.uWind }, { uTime: U.uTime, uRain: U.uRain, uNight: U.uNight });
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'attribute float aSau; varying float vSau; varying vec3 vW; varying vec4 vG; uniform mat4 uGM; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vSau = aSau; vG = uGM * w; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform vec3 uZen, uHor, uSun, uSunC, uFogC, uWind; uniform float uTime, uRain, uNight, uFogN, uFogF, uCoG; uniform vec4 uDrop; uniform sampler2D uGuong; varying vec3 vW; varying float vSau; varying vec4 vG;
      ${GLSL_NHIEU}
      vec2 gon(vec2 p, vec2 d, float f, float sp, float a){ float ph = dot(p, d) * f + uTime * sp; return d * cos(ph) * a * f; }
      float cao_(vec2 p){ return vn2(p) * .6 + vn2(p * 2.1 + 5.) * .3 + vn2(p * 4.3 + 9.) * .15; }
      void main(){
        vec2 p = vW.xz; float fd = length(cameraPosition - vW);
        float k = (.45 + uWind.z * .9) * smoothstep(120., 8., fd); vec2 tr = uWind.xy * uTime * .16; vec2 e = vec2(.06, 0.);
        vec2 q = p * 1.25; float h0 = cao_(q - tr) + cao_(q * 1.7 + tr * 1.3 + 3.), hx = cao_(q + e.xy - tr) + cao_((q + e.xy) * 1.7 + tr * 1.3 + 3.), hy = cao_(q + e.yx - tr) + cao_((q + e.yx) * 1.7 + tr * 1.3 + 3.);
        vec2 g = vec2(hx - h0, hy - h0) / .06 * .055 * k;
        g += (gon(p, normalize(vec2(1., .3)), 2.1, 1.3, .006) + gon(p, normalize(vec2(-.4, 1.)), 3.3, 1.7, .004)) * k;
        if (uRain > .01 && fd < 30.) {
          vec2 cell = floor(p * 3.); vec2 f = fract(p * 3.) - .5;
          for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i - (i / 2) * 2), float(i / 2)) - .5; vec2 c = cell + o; float r = vh21(c); float t = fract(uTime * (.7 + r * .5) + r * 7.); vec2 q2 = f - o - (vec2(vh21(c + 3.), vh21(c + 7.)) - .5) * .6; float d = length(q2); float ring = sin((d - t * .45) * 70.) * smoothstep(.12, 0., abs(d - t * .45)) * (1. - t); g += q2 / (d + .001) * ring * .05 * uRain; }
        }
        float dd = length(p - uDrop.xy); float tt = uTime - uDrop.z;
        if (tt > 0. && tt < 3.) g += (p - uDrop.xy) / (dd + .01) * sin((dd - tt * .6) * 30.) * smoothstep(.25, 0., abs(dd - tt * .6)) * (1. - tt / 3.) * .06 * uDrop.w;
        vec3 n = normalize(vec3(-g.x, 1., -g.y)); vec3 v = normalize(cameraPosition - vW);
        float fr = .025 + .975 * pow(1. - max(dot(n, v), 0.), 5.);
        vec3 r = reflect(-v, n); r.y = abs(r.y);
        vec3 sk = mix(uHor, uZen, pow(clamp(r.y, 0., 1.), .5)) * mix(1., .55, uRain);
        if (uCoG > .5) { vec2 uv = vG.xy / vG.w + g * vec2(.5, 1.1) * .32; sk = texture2D(uGuong, clamp(uv, .002, .998)).rgb; }
        float ng = 1. - uNight * .86; vec3 day = mix(vec3(.16, .17, .09), vec3(.035, .075, .06), smoothstep(.05, .75, vSau + (h0 - .9) * .1)) * ng * (.55 + .5 * uSunC);
        vec3 col = mix(day, sk, clamp(fr * 1.05 + .06, 0., 1.));
        col += uSunC * pow(max(dot(r, uSun), 0.), 260.) * 5. * (1. - uNight) * (1. - uRain * .8);
        float mep = smoothstep(.0, .07, vSau); float bot = smoothstep(.12, .0, vSau) * smoothstep(.55, .85, vn2(p * 7. + tr * 3.) + .25 * sin(uTime * 1.3 + vSau * 60.));
        col = mix(col, (uHor * .8 + uSunC * .25) * ng, bot * .4);
        float a = mix(smoothstep(-.02, .55, vSau) * .5 + .42, .98, fr) * mep;
        col = mix(col, uFogC, smoothstep(uFogN, uFogF, fd));
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const P = [], D = [], I = [], id = new Map(), b = 0.8;
  const dinh = (i, j) => { const k = i + ',' + j; let v = id.get(k); if (v == null) { v = P.length / 3; const x = i * b, z = j * b; P.push(x, MAP.nuoc, z); D.push(MAP.nuoc - cao(x, z)); id.set(k, v); } return v; };
  for (let i = -100; i < 14; i++) for (let j = -96; j < 232; j++) { const x = (i + 0.5) * b, z = (j + 0.5) * b; if (nuocM(x, z) > 3.4) continue; if (Math.min(aoD(x, z), aoD(x - b, z), aoD(x + b, z), aoD(x, z - b), aoD(x, z + b)) > 1.2) continue; const A = dinh(i, j), B = dinh(i + 1, j), C = dinh(i, j + 1), E = dinh(i + 1, j + 1); I.push(A, C, B, C, E, B); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aSau', new THREE.Float32BufferAttribute(D, 1)); g.setIndex(I);
  const o = new THREE.Mesh(g, m); o.renderOrder = 2; o.frustumCulled = false; o.layers.set(2); scene.add(o);
  return { u, o };
}
