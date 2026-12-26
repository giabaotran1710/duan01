// Vườn an nhiên - củi mục, thân cây đổ, gốc cụt, cành khô rụng và lá khô thành đống. Lá khô lác đác do vòng lá trong van-nen.js lo.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { MAP, TAU, lerp, sm, n2, rng, aoD, cao, loiD, vanCau, khuK, ctD, CUI, trongCui, rungCanh } from './van-dat.js?v=20261226e';
import { GLSL_NHIEU } from './van-nen.js?v=20261226e';

export function taoKho({ scene, U, Q }) {
  const vat = [], r = rng(4711), nho = Q.gn < 180, cum = [];
  // vỏ mục: rãnh dọc, mảng rêu xanh ở mặt trên (màu đỉnh), mặt cắt có vân vòng
  const vo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
  vo.onBeforeCompile = (s) => {
    s.uniforms.uWet = U.uWet;
    s.vertexShader = 'attribute vec3 aV; varying vec3 vV;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvV = aV;');
    s.fragmentShader = 'varying vec3 vV; uniform float uWet;\n' + GLSL_NHIEU + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float ra = vn2(vec2(vV.x * 3., vV.y * 14.)) * .55 + vn2(vec2(vV.x * 9., vV.y * 34.)) * .45; if (vV.z > .5) ra = .5 + .5 * sin(vV.y * 90. + vn2(vV.xy * 9.) * 3.);
      diffuseColor.rgb *= (.5 + .95 * ra) * mix(1., .6, uWet);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .42, uWet);').replace('#include <normal_fragment_maps>', 'normal = goGhe(normal, -vViewPosition, ra, .012 * smoothstep(14., 2., length(vViewPosition)));');
  };
  const reu = new THREE.Color('#5d7a2c'), c = new THREE.Color();
  // Thân đổ nằm dọc trục x, dài 1, bán kính 1 (co giãn khi đặt). kieu: 0 đặc, 1 rỗng ruột, 2 gãy nhọn, 3 gốc cụt đứng
  function hinhCui(kieu, seed) {
    const P = [], C = [], V = [], I = [], q = rng(seed), o = q() * 20, dung = kieu === 3, nu = nho ? 7 : 12, nv = nho ? 9 : 14, m1 = new THREE.Color('#6d5640'), m2 = new THREE.Color('#8d7355');
    const luoi = (nu, nv, f) => { const b = P.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const e = f(i / nu, j / nv); P.push(...e.p); C.push(e.c.r, e.c.g, e.c.b); V.push(...e.v); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j, d = a + nv + 1; I.push(a, d, a + 1, d, d + 1, a + 1); } };
    const R = (u, a) => { let k = 1 - (dung ? u * 0.18 : u * 0.22) + 0.13 * n2(Math.cos(a) * 1.6 + o, u * 5 + Math.sin(a) * 1.6) + 0.05 * n2(a * 5, u * 14 + o); if (dung) k *= 1 + 0.75 * Math.pow(1 - u, 4) * (0.6 + 0.4 * Math.sin(a * 5 + o)); return k; };
    const dau = (u, a) => (kieu === 2 && u > 0.99 ? 0.12 * n2(a * 3 + o, 3) : u > 0.99 && dung ? 0.3 * n2(Math.cos(a) * 2 + o, Math.sin(a) * 2) : 0);
    const diem = (u, a, k) => { const y = Math.cos(a) * k, z = Math.sin(a) * k, x = u - 0.5 + dau(u, a); return dung ? [y, u + dau(u, a), z] : [x, y, z]; };
    luoi(nu, nv, (u, v) => { const a = v * TAU, k = R(u, a), p = diem(u, a, k), len = dung ? sm(0.7, 0, u) * 0.8 : sm(0.1, 0.85, Math.cos(a) + 0.5 * n2(u * 6 + o, a)); return { p, c: c.copy(m1).lerp(m2, 0.5 + 0.5 * n2(u * 7, a * 2 + o)).lerp(reu, len * 0.85).clone(), v: [u * (dung ? 1 : 3), v * 1.2 + o, 0] }; });
    for (const u of dung ? [1] : [0, 1]) luoi(kieu === 1 ? 2 : 3, nv, (t, v) => { const a = v * TAU, k = R(u, a), rong = kieu === 1 || (kieu === 0 && u === 0) ? 0.62 : 0, w = lerp(1, rong, t), p = diem(u, a, k * w); if (rong && t > 0.9) p[0] += u ? -0.16 : 0.16; if (dung) p[1] -= 0.1 * t; const g = c.set(rong && t > 0.6 ? '#231a12' : '#b08d62').lerp(m1, 0.2 + 0.3 * q()).clone(); return { p, c: g, v: [0, w * 0.5, 1] }; });
    // mẩu cành gãy
    if (!dung) for (let k = 0; k < 3; k++) { const u = 0.2 + q() * 0.6, a = -0.9 + q() * 1.8, r0 = 0.2 + q() * 0.12, L = 0.8 + q() * 1.1; luoi(3, 6, (t, v) => { const w = v * TAU, k2 = r0 * (1 - t * 0.55), d = 0.85 + t * L; return { p: [u - 0.5 + Math.cos(w) * k2 * 0.12 + t * 0.03, Math.cos(a) * d + Math.sin(w) * k2 * Math.sin(a), Math.sin(a) * d - Math.sin(w) * k2 * Math.cos(a)], c: m1.clone(), v: [t, v, 0] }; }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  const lon = [[], [], [], []]; CUI.forEach(([x, z, y, l, R, k]) => {
    const co = Math.cos(y), si = Math.sin(y), ya = cao(x + co * l / 2, z - si * l / 2), yb = cao(x - co * l / 2, z + si * l / 2);
    if (k === 3) { q4.setFromEuler(new THREE.Euler(0, y, 0)); lon[3].push(m4.compose(v3.set(x, cao(x, z) - 0.05, z), q4, s3.set(R, 0.42 + R * 0.8, R)).clone()); vat.push([x, z, R * 1.15]); return; }
    q4.setFromEuler(new THREE.Euler(0, y, Math.atan2(ya - yb, l), 'YXZ')); lon[k].push(m4.compose(v3.set(x, (ya + yb) / 2 + R * 0.72, z), q4, s3.set(l, R, R)).clone());
    const n = Math.max(2, Math.round(l / 0.5)); for (let i = 0; i < n; i++) { const e = (i + 0.5) / n - 0.5; vat.push([x + co * l * e, z - si * l * e, R + 0.12]); }
  });
  lon.forEach((ds, k) => { if (!ds.length) return; const im = new THREE.InstancedMesh(hinhCui(k, 31 + k * 7), vo, ds.length); ds.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); im.userData.ten = 'cui'; scene.add(im); });

  // Vật nhỏ chia theo ô đất 28 m để ô khuất hoặc ở xa khỏi phải vẽ
  const chiaO = (ds, geo, mat, tam) => { const o = new Map(); ds.forEach((d) => { const k = Math.floor(d.x / 28) + ',' + Math.floor(d.z / 28); if (!o.has(k)) o.set(k, []); o.get(k).push(d); }); o.forEach((L) => { const im = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((d, i) => { im.setMatrixAt(i, d.m); if (d.c) im.setColorAt(i, d.c); }); im.receiveShadow = true; im.layers.set(1); im.computeBoundingSphere(); scene.add(im); cum.push([im, im.boundingSphere.center, im.boundingSphere.radius + tam]); }); };
  // cành khô: một nhánh chính cong, ba nhánh con
  function hinhCanh(seed) {
    const q = rng(seed), P = [], C = [], V = [], I = [], ong = (a, b, r0, r1, uon) => { const n = 4, m = 4, g0 = P.length / 3, d = b.clone().sub(a).normalize(), t = new THREE.Vector3(0, 1, 0).cross(d).normalize(), w = d.clone().cross(t); for (let i = 0; i <= n; i++) { const u = i / n, k = lerp(r0, r1, u), p = a.clone().lerp(b, u).addScaledVector(t, Math.sin(u * Math.PI) * uon); for (let j = 0; j <= m; j++) { const e = j / m * TAU; P.push(p.x + (t.x * Math.cos(e) + w.x * Math.sin(e)) * k, p.y + (t.y * Math.cos(e) + w.y * Math.sin(e)) * k, p.z + (t.z * Math.cos(e) + w.z * Math.sin(e)) * k); const s = 0.75 + q() * 0.3; C.push(0.3 * s, 0.215 * s, 0.14 * s); V.push(u * 1.5, j / m, 0); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const e = g0 + i * (m + 1) + j, f = e + m + 1; I.push(e, e + 1, f, f, e + 1, f + 1); } };
    const A = new THREE.Vector3(-0.5, 0.012, 0), B = new THREE.Vector3(0.5, 0.03, 0.05); ong(A, B, 0.015, 0.005, 0.07); for (let k = 0; k < 4; k++) { const u = 0.3 + k * 0.17, p = A.clone().lerp(B, u); p.z -= 0; const s = k % 2 ? 1 : -1, L = 0.36 - k * 0.06; ong(p, p.clone().add(new THREE.Vector3(L * 0.8, 0.02 + q() * 0.07, s * L * 0.62)), 0.0085, 0.003, 0.02 * s); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  const goc = MAP.cay.map((t) => [t[1], t[2]]).concat(rungCanh(0).map((t) => [t[1], t[2]])), canh = [[], []], N = nho ? 420 : 950;
  const datCanh = (x, z, k) => { if (loiD(x, z) < 0.6 || aoD(x, z) < 1.12 || vanCau(x, z) != null || ctD(x, z) < 0 || CUI.some((o) => Math.abs(o[0] - x) < 3 && trongCui(o, x, z))) return; const y = r() * TAU, e = 0.4, nx = cao(x - e, z) - cao(x + e, z), nz = cao(x, z - e) - cao(x, z + e); q4.setFromUnitVectors(v3.set(0, 1, 0), s3.set(nx / (2 * e), 1, nz / (2 * e)).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), y)); canh[canh[0].length > canh[1].length ? 1 : 0].push({ x, z, m: m4.compose(v3.set(x, cao(x, z) + 0.01, z), q4, s3.set(k, k * 1.25, k)).clone() }); };
  for (let i = 0; i < N; i++) { const t = goc[Math.floor(r() * goc.length)], a = r() * TAU, l = 0.6 + r() * 2.8; datCanh(t[0] + Math.cos(a) * l, t[1] + Math.sin(a) * l, 0.35 + r() * r() * 1.1); }
  chiaO(canh[0], hinhCanh(5), vo, 34); chiaO(canh[1], hinhCanh(19), vo, 34);

  // đống lá khô quanh gốc cây và cạnh củi mục: lá cong nằm chồng nhau
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 0.3, 0.1, -0.08, 0.2, 0.07, 0.25, 0, 0.02, 0.55, -0.2, 0.09, 0.25, -0.3, 0.12, -0.08, 0, -0.01, 0], 3)); lg.setIndex([0, 6, 1, 1, 6, 2, 2, 6, 3, 3, 6, 4, 4, 6, 5, 5, 6, 0]); lg.computeVertexNormals();
  const lm = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.88 }), la = [], mauLa = ['#8a5a2c', '#a5713a', '#6f4a28', '#b98a48', '#94693a', '#7c5c34', '#c29a54'].map((h) => new THREE.Color(h)), E = new THREE.Euler();
  const dong = (x, z, n, R) => { if (loiD(x, z) < 0.9 || aoD(x, z) < 1.2 || ctD(x, z) < 0.2 || vanCau(x, z) != null) return; for (let i = 0; i < n; i++) { const a = r() * TAU, l = Math.pow(r(), 0.75) * R, px = x + Math.cos(a) * l, pz = z + Math.sin(a) * l; if (loiD(px, pz) < 0.4) continue; const k = 0.075 + r() * 0.07; q4.setFromEuler(E.set((r() - 0.5) * 0.9, r() * TAU, (r() - 0.5) * 0.9)); la.push({ x: px, z: pz, m: m4.compose(v3.set(px, cao(px, pz) + 0.018 + Math.max(0, 1 - l / R) * r() * 0.1, pz), q4, s3.set(k, k, k)).clone(), c: mauLa[Math.floor(r() * 7)].clone().multiplyScalar(0.75 + r() * 0.45) }); } };
  CUI.forEach((o) => { const a = r() * TAU; dong(o[0] + Math.cos(a) * 0.5, o[1] + Math.sin(a) * 0.5, nho ? 34 : 80, 0.9 + r() * 0.5); });
  goc.forEach(([x, z], i) => { const k = Math.max(khuK('nam', x, z), khuK('thonggia', x, z), khuK('rung', x, z) * 0.8, khuK('thu', x, z) * 0.8, 0.22); if (r() < k * 0.6) dong(x + (r() - 0.5) * 1.6, z + (r() - 0.5) * 1.6, nho ? 24 : 60, 0.8 + r() * 0.7); });
  chiaO(la, lg, lm, 30);

  return { vat, capNhat(cam) { for (const [im, c0, R] of cum) im.visible = Math.hypot(cam.x - c0.x, cam.z - c0.z) < R; } };
}
