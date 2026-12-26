// Vườn an nhiên - đồ vật trong vườn: đá, đá lát, ghế, cầu gỗ, bến, chòi, đèn lối đi.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { MAP, TAU, lerp, sm, n2, rng, aoD, cao, loiD, vanCau, DUONG, SUOI, khuK, ctD } from './van-dat.js?v=20261226e';
import { taoCt } from './van-ct.js?v=20261226e';
import { taoKho } from './van-kho.js?v=20261226e';
import { GLSL_NHIEU } from './van-nen.js?v=20261226e';

// Bộ ghép hộp: nhiều thanh gỗ/đá gộp thành một lưới.
class Hop {
  constructor() { this.P = []; this.N = []; this.C = []; this.V = []; this.I = []; this.m = new THREE.Matrix4(); this.goc = new THREE.Matrix4(); this.c = new THREE.Color(); this.dem = 0; }
  dat(x, y, z, ry) { this.goc.makeRotationY(ry).setPosition(x, y, z); return this; }
  them(cx, cy, cz, sx, sy, sz, mau, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.BoxGeometry(sx, sy, sz), p = g.attributes.position, n = g.attributes.normal, b = this.P.length / 3, v = new THREE.Vector3(), M = this.m.makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(cx, cy, cz).premultiply(this.goc), R = new THREE.Matrix3().getNormalMatrix(M), L = sx > sy && sx > sz ? 0 : sy > sz ? 1 : 2, h = this.dem++ * 0.731;
    this.c.set(mau); const t = 0.86 + 0.28 * ((h * 7.3) % 1);
    for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)]; this.V.push(q[L] + h * 3, q[(L + 1) % 3] + h, q[(L + 2) % 3]); v.set(...q).applyMatrix4(M); this.P.push(v.x, v.y, v.z); v.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(R).normalize(); this.N.push(v.x, v.y, v.z); this.C.push(this.c.r * t, this.c.g * t, this.c.b * t); }
    for (const i of g.index.array) this.I.push(b + i);
    return this;
  }
  luoi(mat) { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', this.P], ['normal', this.N], ['color', this.C], ['aV', this.V]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(this.I); const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; return o; }
}

export function taoDo({ scene, U, Q }) {
  const vat = [], r = rng(9);
  // gỗ: thớ dọc theo thanh; đá: vân loang, rêu ở mặt trên
  const go = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
  go.onBeforeCompile = (s) => {
    s.uniforms.uWet = U.uWet;
    s.vertexShader = 'attribute vec3 aV; varying vec3 vV;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvV = aV;');
    s.fragmentShader = 'varying vec3 vV; uniform float uWet;\n' + GLSL_NHIEU + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat th = vn2(vec2(vV.x * 2.2, (vV.y + vV.z) * 60.)) * .6 + vn2(vec2(vV.x * 7., (vV.y - vV.z) * 130.)) * .4; float mat_ = smoothstep(.72, .9, vn2(vV.xy * vec2(3., 14.))); diffuseColor.rgb *= (.62 + .62 * th) * (1. - mat_ * .35) * mix(1., .68, uWet);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .38, uWet);').replace('#include <normal_fragment_maps>', 'normal = goGhe(normal, -vViewPosition, th, .004 * smoothstep(14., 2., length(vViewPosition)));');
  };
  const da = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  da.onBeforeCompile = (s) => {
    s.uniforms.uWet = U.uWet;
    s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;\n#ifdef USE_INSTANCING\nvP = (instanceMatrix * vec4(position, 1.)).xyz;\n#endif');
    s.fragmentShader = 'varying vec3 vP; uniform float uWet;\n' + GLSL_NHIEU + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 w = vP; float a1 = vn2(w.xz * 3.1 + w.y * 2.3) * .24 + vn2(vec2(w.x + w.y * .6, w.z - w.y * .5) * 11.) * .3 + vn2(vec2(w.x - w.y, w.z + w.y) * 31.) * .26 + vn2(vec2(w.x + w.y, w.z + w.y * .7) * 83.) * .2; float dom = smoothstep(.62, .75, vn2(w.xz * 5. + w.y * 4. + 13.));
      diffuseColor.rgb *= (.55 + .95 * a1) * mix(1., .6, uWet); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .43, .33), dom * .3);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .3, uWet);').replace('#include <normal_fragment_maps>', 'normal = goGhe(normal, -vViewPosition, a1, .022 * smoothstep(24., 3., length(vViewPosition)));');
  };
  function hinhDa(seed, det, re = 0.7) {
    const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, q = rng(seed), o = [q() * 10, q() * 10], col = new Float32Array(p.count * 3), c = new THREE.Color(), reu = new THREE.Color('#4a6428'), acc = new Map(), key = (i) => p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); let k = 1 + 0.3 * n2(x * 1.4 + o[0], z * 1.4 + y + o[1]) + 0.14 * n2(x * 3.4 + y * 2, y * 3.4 + z) + 0.05 * n2(x * 9, y * 9 + z * 5); for (let f = 0; f < 5; f++) { const a = f * 2.4 + o[0], e = Math.sin(f * 1.7 + o[1]) * 0.7, d = x * Math.cos(a) * Math.cos(e) + y * Math.sin(e) + z * Math.sin(a) * Math.cos(e); if (d > 0.62) k *= lerp(1, 0.62 / d, 0.75); } p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals(); const nr = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)) || [0, 0, 0]; a[0] += nr.getX(i); a[1] += nr.getY(i); a[2] += nr.getZ(i); acc.set(key(i), a); }
    for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)), l = Math.hypot(...a) || 1; nr.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); c.set('#8d877b').multiplyScalar(0.8 + 0.3 * n2(p.getX(i) * 3, p.getZ(i) * 3)); c.lerp(reu, sm(0.35, 0.85, a[1] / l + 0.35 * n2(p.getX(i) * 4 + 3, p.getZ(i) * 4)) * re); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
  }
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), V = (x, y, z) => new THREE.Vector3(x, y, z), eu = (x, y, z) => q4.setFromEuler(new THREE.Euler(x, y, z));
  const rai = (geo, ds, ten = 'da') => { const im = new THREE.InstancedMesh(geo, da, ds.length); ds.forEach((d, i) => { eu(d[7] || 0, d[6], d[8] || 0); im.setMatrixAt(i, m4.compose(V(d[0], d[1], d[2]), q4, V(d[3], d[4], d[5]))); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); im.userData.ten = ten; scene.add(im); return im; };
  const det = Q.gn > 180 ? 5 : 3, D1 = [], D2 = [], D3 = [];
  // quanh ao: đá to nhỏ xen kẽ, có quãng trống
  for (let i = 0; i < 58; i++) { const a = i / 58 * TAU + r() * 0.12, k = 1.03 + r() * 0.12; if (Math.sin(a * 2 + 1) > 0.86) continue; const x = MAP.ao.x + Math.cos(a) * MAP.ao.rx * k, z = MAP.ao.z + Math.sin(a) * MAP.ao.rz * k, s = 0.14 + Math.pow(r(), 2) * 0.62; [D1, D2][i % 2].push([x, cao(x, z) + s * 0.1, z, s * (1 + r() * 0.5), s * (0.6 + r() * 0.2), s * (1 + r() * 0.4), r() * 6, (r() - 0.5) * 0.4, (r() - 0.5) * 0.4]); }
  // hồ và suối: đá rải thưa hai bờ
  const venBo = (x, z, s) => { const w = aoD(x, z); if (w < 0.9 || w > 1.35 || vanCau(x, z) != null || loiD(x, z) < 1.2 || ctD(x, z) < 0.3) return; [D1, D2][Math.floor(r() * 2)].push([x, cao(x, z) + s * 0.05, z, s * (1 + r() * 0.5), s * (0.55 + r() * 0.25), s * (1 + r() * 0.4), r() * 6, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5]); };
  for (let i = 0; i < 120; i++) { const a = r() * TAU, k = 0.94 + r() * 0.26; venBo(MAP.ho.x + Math.cos(a) * MAP.ho.rx * k, MAP.ho.z + Math.sin(a) * MAP.ho.rz * k, 0.12 + Math.pow(r(), 2.4) * 0.7); }
  for (let i = 0; i < SUOI.length - 1; i++) { const a = SUOI[i], b = SUOI[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.5), nx = -(b[1] - a[1]), nz = b[0] - a[0], l = Math.hypot(nx, nz); if (a[1] > 125) break; for (let k = 0; k < n; k++) { const t = r(), s = (r() < 0.5 ? 1 : -1) * MAP.rongSuoi * (0.92 + r() * 0.4); venBo(lerp(a[0], b[0], t) + nx / l * s, lerp(a[1], b[1], t) + nz / l * s, 0.1 + Math.pow(r(), 2.2) * 0.42); } }
  // vườn đá: tảng lớn và cụm đá nhỏ
  for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 15, x = 48 + Math.cos(a) * q, z = 47 + Math.sin(a) * q; if (loiD(x, z) < 1.9) continue; const s = i < 7 ? 0.8 + r() * 0.75 : 0.18 + r() * 0.35; if (MAP.cay.some((c) => Math.hypot(c[1] - x, c[2] - z) < s + 0.6)) continue; D3.push([x, cao(x, z) + s * 0.18, z, s * (1 + r() * 0.6), s * (0.7 + r() * 0.35), s * (1 + r() * 0.3), r() * 6, (r() - 0.5) * 0.3, (r() - 0.5) * 0.3]); if (s > 0.5) vat.push([x, z, s * 1.35]); }
  // vài tảng rêu trong rừng và trên đồi
  for (let i = 0; i < 90; i++) { const a = r() * TAU, q = 30 + r() * 88, x = Math.cos(a) * q, z = Math.sin(a) * q, k = Math.max(khuK('rung', x, z), khuK('doi', x, z) * 0.6, khuK('thu', x, z) * 0.5, khuK('nam', x, z), khuK('thonggia', x, z), khuK('phetich', x, z)); if (r() > k || ctD(x, z) < 0.6 || loiD(x, z) < 1.8 || aoD(x, z) < 1.3 || MAP.cay.some((c) => Math.hypot(c[1] - x, c[2] - z) < 1.4)) continue; const s = 0.25 + r() * 0.55; D1.push([x, cao(x, z) + s * 0.1, z, s * 1.3, s * 0.75, s * 1.15, r() * 6]); if (s > 0.5) vat.push([x, z, s * 1.2]); }
  rai(hinhDa(3, det), D1); rai(hinhDa(17, det), D2); rai(hinhDa(29, det, 0.05), D3);
  // đá lát lối vườn cũ
  const gd = new THREE.CylinderGeometry(0.94, 1.02, 1, 22, 3), gp = gd.attributes.position, mc = new Float32Array(gp.count * 3);
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), y = gp.getY(i), z = gp.getZ(i), a = Math.atan2(z, x), k = 1 + 0.13 * Math.sin(a * 2 + 1) + 0.08 * Math.sin(a * 5 + 2) + 0.03 * Math.sin(a * 11), v = 0.3 + 0.05 * n2(x * 4, z * 4); gp.setXYZ(i, x * k * (y > 0.4 ? 0.95 : 1), y - (Math.hypot(x, z) > 0.8 && y > 0.4 ? 0.16 : 0), z * k * (y > 0.4 ? 0.95 : 1)); mc[i * 3] = v * 1.12; mc[i * 3 + 1] = v * 1.02; mc[i * 3 + 2] = v * 0.86; }
  gd.computeVertexNormals(); gd.setAttribute('color', new THREE.BufferAttribute(mc, 3)); const lat = [];
  for (let i = 0; i < MAP.loi.length - 1; i++) { const [ax, az] = MAP.loi[i], [bx, bz] = MAP.loi[i + 1], m = Math.floor(Math.hypot(bx - ax, bz - az) / 0.72); for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, x = lerp(ax, bx, t) + (r() - 0.5) * 0.25, z = lerp(az, bz, t) + (r() - 0.5) * 0.25, s = 0.26 + r() * 0.09; lat.push([x, cao(x, z) + 0.012, z, s * (1 + r() * 0.35), 0.07, s, r() * 6, (r() - 0.5) * 0.05, (r() - 0.5) * 0.05]); } }
  rai(gd, lat, 'loi').castShadow = false;

  // ---------- đồ gỗ ----------
  const H = new Hop(), g1 = '#9a7350', g2 = '#7d5a3e', g3 = '#6a4a32', xam = '#8f8a80';
  const ghe = (x, z, yaw, y = cao(x, z)) => { H.dat(x, y, z, yaw); for (let k = 0; k < 4; k++) H.them(0, 0.46, -0.16 + k * 0.105, 1.7, 0.035, 0.09, g1); for (let k = 0; k < 3; k++) H.them(0, 0.66 + k * 0.12, -0.25 - k * 0.018, 1.7, 0.085, 0.028, g1, -0.15); for (const s of [-0.72, 0.72]) { H.them(s, 0.22, 0, 0.1, 0.44, 0.4, xam); H.them(s, 0.7, -0.265, 0.06, 0.56, 0.05, g2, -0.15); H.them(s, 0.62, 0.02, 0.07, 0.035, 0.44, g2); } };
  ghe(MAP.ghe.x, MAP.ghe.z, MAP.ghe.yaw); vat.push([MAP.ghe.x, MAP.ghe.z, 0.9]);
  MAP.ngoi.slice(3).filter((g) => !g.rieng).forEach((g) => { ghe(g.x, g.z, Math.PI - g.yaw); vat.push([g.x, g.z, 0.8]); });
  // cầu và bến: mặt ván ngang, dầm, lan can
  MAP.cau.forEach((c) => {
    const ry = -c.a, n = Math.round(c.l * 2 / 0.2), Y = (u) => lerp(c.y0, c.y1, u * 0.5 + 0.5) + c.v * (1 - u * u); H.dat(c.x, 0, c.z, ry);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, k = Math.atan2(Y(u + 0.02) - Y(u - 0.02), 0.04 * c.l); H.them(u * c.l, Y(u) - 0.025, (r() - 0.5) * 0.03, 0.18, 0.045, c.w * 2 + 0.1, g1, 0, 0, k); }
    const m = 8; for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const u0 = i / m * 2 - 1, u1 = (i + 1) / m * 2 - 1, um = (u0 + u1) / 2, k = Math.atan2(Y(u1) - Y(u0), (u1 - u0) * c.l), L = (u1 - u0) * c.l * 1.03; H.them(um * c.l, Y(um) - 0.13, s * (c.w - 0.1), L, 0.16, 0.1, g3, 0, 0, k); if (c.ben) continue; H.them(um * c.l, Y(um) + 0.86, s * c.w, L, 0.07, 0.09, g2, 0, 0, k); H.them(um * c.l, Y(um) + 0.46, s * c.w, L, 0.05, 0.05, g2, 0, 0, k); }
    if (!c.ben) for (const s of [-1, 1]) for (let i = 0; i <= 6; i++) { const u = (i / 6 * 2 - 1) * 0.97; H.them(u * c.l, Y(u) + 0.4, s * c.w, 0.085, 1.02, 0.085, g3); }
    else for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = -0.96 + i * 0.36; H.them(u * c.l, Y(u) - 0.55, s * c.w, 0.15, i % 2 ? 1.35 : 2.1, 0.15, g3); }
  });
  // ghế thấp đầu bến
  { const g = MAP.ngoi[2], y = vanCau(g.x, g.z); H.dat(g.x, y, g.z, Math.PI - g.yaw); H.them(0, 0.4, 0, 1.3, 0.05, 0.36, g1); for (const s of [-0.5, 0.5]) H.them(s, 0.2, 0, 0.09, 0.4, 0.3, g3); }
  // chòi sáu cột
  {
    const { x, z } = MAP.chong, y = cao(x, z); H.dat(x, y, z, 0);
    for (let i = -13; i <= 13; i++) { const w = Math.sqrt(Math.max(0, 2.72 * 2.72 - (i * 0.2) ** 2)) * 2; H.them(0, 0.29, i * 0.2, w, 0.05, 0.19, g1); }
    for (let k = 0; k < 3; k++) H.them(0, 0.08 + k * 0.004, 0, 2.86, 0.34, 4.95, xam, 0, k * TAU / 6, 0);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.PI / 6, cx = Math.cos(a) * 2.45, cz = Math.sin(a) * 2.45; H.them(cx, 1.5, cz, 0.15, 2.5, 0.15, g2); const b = a + TAU / 12, mx = Math.cos(b) * 2.12, mz = Math.sin(b) * 2.12; H.them(mx, 2.72, mz, 2.55, 0.14, 0.13, g3, 0, -b + Math.PI / 2, 0); if (k !== 0 && k !== 3) { H.them(mx, 1.05, mz, 2.4, 0.07, 0.08, g2, 0, -b + Math.PI / 2, 0); for (let i = -4; i <= 4; i++) H.them(mx + Math.sin(b) * i * 0.26, 0.68, mz - Math.cos(b) * i * 0.26, 0.045, 0.72, 0.045, g2); } vat.push([x + cx, z + cz, 0.22]); }
    // mái: các hàng ván lợp chồng nhau
    for (let k = 0; k < 6; k++) { const b = k / 6 * TAU + Math.PI / 3; for (let i = 0; i < 9; i++) { const t = i / 9, rr = 2.95 * (1 - t) + 0.02; const wd = rr * 1.01 + 0.1, n = Math.max(1, Math.round(wd / 0.27)); for (let q = 0; q < n; q++) { const u = ((q + 0.5) / n - 0.5) * wd; H.them(Math.cos(b) * rr * 0.87 + Math.sin(b) * u, 2.78 + t * 1.46 + (r() - 0.5) * 0.012, Math.sin(b) * rr * 0.87 - Math.cos(b) * u, wd / n - 0.008, 0.035, 0.43, ['#7a6656', '#6b584a', '#86705c', '#5f4e42'][Math.floor(r() * 4)], 0.44 + r() * 0.03, -b + Math.PI / 2, 0); } } const e = k / 6 * TAU + Math.PI / 6; H.them(Math.cos(e) * 1.5, 3.56, Math.sin(e) * 1.5, 0.11, 0.07, 3.36, g3, 0.462, -e + Math.PI / 2, 0); }
    H.them(0, 4.32, 0, 0.2, 0.4, 0.2, g3);
    H.them(0, 0.72, -1.3, 1.7, 0.05, 0.42, g1); for (const s of [-0.65, 0.65]) H.them(s, 0.52, -1.3, 0.09, 0.4, 0.34, g3);
  }
  // đèn lối đi
  const den = [];
  DUONG.forEach((d, di) => { let du = 5; for (let i = 0; i < d[1].length - 1; i++) { const a = d[1][i], b = d[1][i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = du; while (t < L) { const x = lerp(a[0], b[0], t / L), z = lerp(a[1], b[1], t / L), s = (den.length + di) % 2 ? 1 : -1, px = x - (b[1] - a[1]) / L * 1.12 * s, pz = z + (b[0] - a[0]) / L * 1.12 * s; if (Math.hypot(px, pz) > 25 && loiD(px, pz) > 0.85 && ctD(px, pz) > 0.4 && aoD(px, pz) > 1.3 && vanCau(px, pz) == null && den.every((e) => Math.hypot(e[0] - px, e[2] - pz) > 8)) den.push([px, cao(px, pz), pz]); t += 13; } du = t - L; } });
  den.forEach(([x, y, z], i) => { H.dat(x, y, z, i); H.them(0, 0.36, 0, 0.085, 0.8, 0.085, g3); H.them(0, 0.99, 0, 0.24, 0.035, 0.24, g3); H.them(0, 1.03, 0, 0.14, 0.05, 0.14, g3); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) H.them(a * 0.085, 0.87, b * 0.085, 0.018, 0.22, 0.018, g3); });
  scene.add(H.luoi(go));
  const px = { value: 300 }, ct = taoCt({ scene, U, Q, Hop, go, da, px }), kho = taoKho({ scene, U, Q, go });
  const sang = den.map((d) => [d[0], d[1] + 0.87, d[2], 4.6]).concat(ct.sang.map((q) => [q[0], q[2], q[1], q[3]]));
  const kinhM = new THREE.MeshStandardMaterial({ color: '#f4e6c4', emissive: '#ffb45a', emissiveIntensity: 0, roughness: 0.4 }), kinh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.19, 0.13), kinhM, den.length);
  den.forEach((d, i) => kinh.setMatrixAt(i, m4.makeTranslation(d[0], d[1] + 0.865, d[2]))); scene.add(kinh);
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(sang.flatMap((d) => [d[0], d[1], d[2]]), 3));
  const quang = new THREE.Points(hg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: U.uNight, uPx: px, uTime: U.uTime }, vertexShader: 'uniform float uPx; varying float vD; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); mv.z += .15; vD = length(mv.xyz); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * 2.1 / -mv.z; }', fragmentShader: 'uniform float uNight, uTime; varying float vD; void main(){ float d = length(gl_PointCoord - .5) * 2.; float g = pow(max(1. - d, 0.), 2.6) * .55 + exp(-d * d * 60.) * .5; gl_FragColor = vec4(vec3(1., .62, .26) * g * uNight * smoothstep(90., 30., vD) * (.94 + .06 * sin(uTime * 7. + vD)), 1.); }' }));
  quang.frustumCulled = false; quang.layers.set(1); scene.add(quang);
  // quầng sáng hắt xuống đất quanh đèn
  const vg = new THREE.PlaneGeometry(1, 1); vg.rotateX(-Math.PI / 2); const vm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { uNight: U.uNight }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uNight; varying vec2 vU; void main(){ float d = length(vU - .5) * 2.; float g = pow(max(1. - d, 0.), 2.); gl_FragColor = vec4(vec3(.5, .27, .09) * g * uNight * .55, 1.); }' });
  const vs = new THREE.InstancedMesh(vg, vm, sang.length); sang.forEach((d, i) => { const e = 1.2, nx = cao(d[0] - e, d[2]) - cao(d[0] + e, d[2]), nz = cao(d[0], d[2] - e) - cao(d[0], d[2] + e); q4.setFromUnitVectors(V(0, 1, 0), V(nx / (2 * e), 1, nz / (2 * e)).normalize()); vs.setMatrixAt(i, m4.compose(V(d[0], cao(d[0], d[2]) + 0.1, d[2]), q4, V(d[3], 1, d[3]))); }); vs.frustumCulled = false; vs.layers.set(1); scene.add(vs);
  return { vat: vat.concat(ct.vat, kho.vat), chan: ct.chan, den, px, ct, capNhat(dt, t, cam, ngoiDu) { ct.capNhat(dt, t, cam, ngoiDu); kho.capNhat(cam); }, dem(k, mua) { kinhM.emissiveIntensity = k * 3.2; ct.dem(k, mua); } };
}
