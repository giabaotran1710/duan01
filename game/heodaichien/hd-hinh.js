/* Heo đại chiến - vật liệu và mô hình 3D (Three.js). Lưới tạc sẵn ở hd-mau.js; vết nứt và mảnh vỡ dùng chung một bộ hạt
   nên heo nứt ở đâu thì khi vỡ sẽ tách ra đúng ở đó. */
(function () {
'use strict';
const HD = window.HD = window.HD || {};
HD.dungHinh = THREE => {
  const K = {}, V3 = THREE.Vector3; K.THREE = THREE; const SO_HAT = 13;
  const b6 = s => { const a = atob(s), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); return u.buffer; };
  const kho = {};
  const thang = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4), T8 = Float32Array.from({ length: 256 }, (_, i) => thang(i / 255));
  K.luoi = ten => { if (kho[ten]) return kho[ten]; const d = HD.MAU[ten], p = new Int16Array(b6(d.p)), n8 = new Int8Array(b6(d.n)), c = new Uint8Array(b6(d.c)), i = new Uint16Array(b6(d.i)), n = p.length / 3, P = new Float32Array(n * 3), C = new Float32Array(n * 3), M = new Float32Array(n * 2);
    for (let k = 0; k < n * 3; k++) P[k] = p[k] / d.q; for (let k = 0; k < n; k++) { C[k * 3] = T8[c[k * 5]]; C[k * 3 + 1] = T8[c[k * 5 + 1]]; C[k * 3 + 2] = T8[c[k * 5 + 2]]; M[k * 2] = c[k * 5 + 3] / 255; M[k * 2 + 1] = c[k * 5 + 4] / 255; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n8, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('chat', new THREE.BufferAttribute(M, 2)); g.setAttribute('son', d.s ? new THREE.BufferAttribute(new Int8Array(b6(d.s)), 3, true) : new THREE.BufferAttribute(new Int8Array(n * 3).fill(-127), 3, true)); g.setIndex(new THREE.BufferAttribute(i, 1)); g.computeBoundingSphere(); return kho[ten] = g; };

  /* hạt nứt: rải đều quanh thân */
  const hatNut = {}; K.hatNut = ten => { if (hatNut[ten]) return hatNut[ten]; let r = ten.length * 77 + ten.charCodeAt(0); const R = () => (r = (r * 16807) % 2147483647) / 2147483647, y0 = HD.MAU[ten].ty || .6, L = []; for (let i = 0; i < SO_HAT; i++) { const v = 1 - (i + .5) / SO_HAT * 2, a = i * 2.39996 + R() * .7, q = Math.sqrt(1 - v * v); L.push(new V3(Math.cos(a) * q * .48 + (R() - .5) * .16, y0 + v * .46 + (R() - .5) * .14, Math.sin(a) * q * .62 + (R() - .5) * .16)); } return hatNut[ten] = L; };

  /* vật liệu chung: nhám và kim loại theo đỉnh, viền sáng, chớp khi trúng, vết nứt */
  K.vatLieu = (o = {}) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: o.env || 1, transparent: !!o.kinh, side: o.side || THREE.FrontSide, depthWrite: o.depthWrite !== false });
    const U = m.U = { uChop: { value: 0 }, uMauChop: { value: new THREE.Color(1, 1, 1) }, uNut: { value: 0 }, uTam: { value: new V3(0, .6, .8) }, uHat: { value: o.hat || Array.from({ length: SO_HAT }, () => new V3()) }, uVien: { value: new THREE.Color(o.vien || '#7fa8ff') }, uVienDo: { value: o.vienDo === undefined ? .35 : o.vienDo }, uMauNut: { value: new THREE.Color(o.mauNut || '#3a0d1c') }, uSang: { value: new THREE.Color(1, 1, 1) }, uSon: { value: (o.son || ['#fff', '#fff', '#fff']).map(c => new THREE.Color(c)) } };
    m.defines = Object.assign(m.defines || {}, { SO_HAT }); if (o.nut) m.defines.CO_NUT = 1; if (o.kinh) m.defines.LA_KINH = 1; m.customProgramCacheKey = () => (o.nut ? 'n' : '') + (o.kinh ? 'k' : '') + 'hd';
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 chat; attribute vec3 son; varying vec3 vSon; varying vec2 vChat; varying vec3 vVat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvChat = chat; vSon = son; vVat = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vChat; varying vec3 vVat; uniform float uChop, uNut, uVienDo; varying vec3 vSon; uniform vec3 uSang; uniform vec3 uSon[3]; uniform vec3 uMauChop, uTam, uVien, uMauNut; uniform vec3 uHat[SO_HAT];
float nutO(vec3 p, out float khe) { float a = 1e9, b = 1e9; vec3 A = vec3(0.), B = vec3(0.); for (int i = 0; i < SO_HAT; i++) { vec3 h = uHat[i]; float d = dot(p - h, p - h); if (d < a) { b = a; B = A; a = d; A = h; } else if (d < b) { b = d; B = h; } } khe = (b - a) / (2. * max(length(B - A), .001)); return fract(dot(A, vec3(7.1, 3.7, 5.3))); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vChat.x, .045, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vChat.y;')
      .replace('#include <color_fragment>', `#include <color_fragment>
 { vec3 w = fwidth(vSon) * .7 + .004; vec3 k = smoothstep(-w, w, vSon); diffuseColor.rgb = mix(diffuseColor.rgb, uSon[0], k.x); diffuseColor.rgb = mix(diffuseColor.rgb, uSon[1], k.y); diffuseColor.rgb = mix(diffuseColor.rgb, uSon[2], k.z); }
#ifdef CO_NUT
 float nKhe, nLo = 0.; if (uNut > .01) { vec3 q = vVat + .018 * sin(vVat.yzx * 31.) ; float o = nutO(q, nKhe); float xa = distance(vVat, uTam) + (o - .5) * .35; float toi = smoothstep(0., .22, uNut * 2.1 - xa); float w = .010 + .016 * uNut; float px = fwidth(nKhe); nLo = toi * (1. - smoothstep(w - px, w + px, nKhe)); float mep = toi * (1. - smoothstep(w + .004, w + .035, nKhe)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.25 + .05, mep * .5); diffuseColor.rgb = mix(diffuseColor.rgb, uMauNut, nLo); }
#endif`)
      .replace('#include <opaque_fragment>', `float vienF = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.);
 outgoingLight *= uSang; outgoingLight += uVien * vienF * uVienDo; outgoingLight = mix(outgoingLight, uMauChop, uChop);
#ifdef LA_KINH
 float sang = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); diffuseColor.a = clamp(.16 + vienF * .75 + smoothstep(.75, 1.6, sang) * .7 + uChop, 0., 1.);
#ifdef CO_NUT
 diffuseColor.a = max(diffuseColor.a, nLo * .9);
#endif
#endif
#include <opaque_fragment>`); }; return m; };

  /* mắt: một quả cầu, tròng, mí và nét giận đều nằm trong shader */
  const cauMat = new THREE.SphereGeometry(1, 20, 14);
  K.matMoi = (da, trong_ = '#23120e') => new THREE.ShaderMaterial({ uniforms: { nhin: { value: new THREE.Vector2() }, mi: { value: 1 }, gian: { value: 0 }, ben: { value: 1 }, da: { value: new THREE.Color(da) }, trong_: { value: new THREE.Color(trong_) }, sang: { value: 0 }, chop: { value: 0 } },
    vertexShader: 'varying vec3 p; varying vec3 n; void main() { p = position; n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; varying vec3 n; uniform vec2 nhin; uniform float mi, gian, ben, sang, chop; uniform vec3 da, trong_; void main() { vec3 q = normalize(p); vec3 g = normalize(vec3(nhin, 1.)); float d = acos(clamp(dot(q, g), -1., 1.)), w = fwidth(d) + .01; float bong = .62 + .38 * n.y;
 vec3 c = vec3(.97, .96, .93) * (.72 + .28 * smoothstep(-.6, .5, q.y)); c = mix(trong_, c, smoothstep(.74 - w, .74 + w, d)); c = mix(mix(trong_ * 2.4 + .05, trong_ * .3, smoothstep(.1, .74, d)) , c, smoothstep(.70 - w, .74 + w, d)); c += sang * vec3(1., .25, .12) * (1. - smoothstep(.3, .8, d));
 vec3 h = normalize(vec3(-.34 + nhin.x * .5, .42 + nhin.y * .4, .86)); c = mix(c, vec3(1.), 1. - smoothstep(.17, .17 + w * 1.6, acos(clamp(dot(q, h), -1., 1.)))); vec3 h2 = normalize(vec3(.26 + nhin.x * .5, -.24 + nhin.y * .4, .9)); c = mix(c, vec3(1.), .7 * (1. - smoothstep(.08, .08 + w, acos(clamp(dot(q, h2), -1., 1.)))));
 float tren = mix(-.75, 1.05, mi) + gian * ben * q.x * -.75 - max(gian, 0.) * .18, duoi = mix(-.55, -1.1, mi); float m = max(smoothstep(tren - .04, tren + .04, q.y), 1. - smoothstep(duoi - .04, duoi + .04, q.y)); c = mix(c, da * (bong + .1) * (1. - .45 * (1. - smoothstep(0., .1, abs(q.y - tren)))), m); gl_FragColor = vec4(mix(c, vec3(1.), chop), 1.); 
 #include <colorspace_fragment>
 }` });

  /* ---------- con heo ---------- */
  const DA = { gom: '#e8607e', caosu: '#ffb01c', sat: '#7f93a5', kinh: '#7fdcf5' }, NUT = { gom: '#4a0f22', caosu: '#6b2600', sat: '#141b22', kinh: '#ffffff' };
  K.heo = loai => { const g = new THREE.Group(), D = HD.MAU[loai], hat = K.hatNut(loai), kinh = loai === 'kinh', than = new THREE.Group(); g.add(than); let m, sau;
    if (kinh) { sau = new THREE.Mesh(K.luoi(loai), K.vatLieu({ kinh: 1, side: THREE.BackSide, depthWrite: false, vien: '#aef0ff', vienDo: .5, env: 1.5 })); sau.renderOrder = 1; than.add(sau); }
    m = new THREE.Mesh(K.luoi(loai), K.vatLieu({ nut: 1, hat, kinh, mauNut: NUT[loai], vien: { gom: '#ffd0dc', caosu: '#fff0a0', sat: '#a8d0ff', kinh: '#dffaff' }[loai], vienDo: kinh ? .9 : .3, env: kinh ? 2.2 : loai === 'sat' ? 1.5 : 1.1 })); m.castShadow = true; m.renderOrder = kinh ? 3 : 0; than.add(m);
    const mat = [-1, 1].map(s => { const e = new THREE.Mesh(cauMat, K.matMoi(DA[loai])); e.material.uniforms.ben.value = s; e.position.set(s * D.mat[0], D.mat[1], D.mat[2] - D.rm * .42); e.scale.set(D.rm, D.rm * 1.12, D.rm * .8); e.rotation.y = s * .32; e.rotation.x = -.16; e.renderOrder = kinh ? 4 : 0; than.add(e); return e; });
    const bung = new THREE.InstancedMesh(K.luoi('xu'), K.vlXu, 46); bung.count = 0; bung.renderOrder = 2; than.add(bung); bung.visible = kinh; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    if (kinh) for (let i = 0; i < 46; i++) { const t = Math.floor(i / 9), a = i * 2.4, r = .30 * Math.sqrt((i % 9 + .5) / 9) * (1 + t * .12); E.set(Math.sin(i * 3.1) * .5, i, Math.cos(i * 1.7) * .5); M.compose(new V3(Math.cos(a) * r, .27 + t * .085, Math.sin(a) * r * 1.25 - .04), Q.setFromEuler(E), new V3(.62, .62, .62)); bung.setMatrixAt(i, M); }
    const o = { g, than, m, sau, mat, bung, loai, D, U: m.material.U, cao: D.cao }; o.xu = n => { bung.count = Math.min(46, n); }; return o; };

  /* ---------- con chuột ---------- */
  const DAC = { linh: '#5f7fb8', trom: '#1a1522', bom: '#2f3440', khien: '#4d9a80', trum: '#a3324a' };
  K.chuot = loai => { const g = new THREE.Group(), D = HD.MAU['c_' + loai], than = new THREE.Group(); than.scale.setScalar(D.k); g.add(than); const m = new THREE.Mesh(K.luoi('c_' + loai), K.vatLieu({ vien: '#9fc0ff', vienDo: .28, env: 1.2, son: D.ms })); m.castShadow = true; than.add(m);
    const mat = [-1, 1].map(s => { const e = new THREE.Mesh(cauMat, K.matMoi(DAC[loai], '#1c0b08')); e.material.uniforms.ben.value = s; e.position.set(s * D.mat[0], D.mat[1], D.mat[2] - D.rm * .3); e.scale.set(D.rm, D.rm * 1.15, D.rm * .8); e.rotation.y = s * .3; e.rotation.x = -.35; than.add(e); return e; });
    const khoa = new THREE.Group(); khoa.position.set(0, D.ty + .10, D.sau + .02); khoa.rotation.x = .42; const km = new THREE.Mesh(K.luoi('khoa'), K.vatLieu({ vien: '#fff2a8', vienDo: .6, env: 1.5 })); km.scale.setScalar(1.45); km.castShadow = true; khoa.add(km); than.add(khoa); let kh = null;
    if (loai === 'khien') { kh = new THREE.Mesh(K.luoi('khien'), K.vatLieu({ vien: '#fff', vienDo: .25, son: HD.MAU.khien.ms })); kh.position.set(0, .47, .86); kh.scale.setScalar(1.05); kh.castShadow = true; than.add(kh); }
    const du = new THREE.Mesh(K.ongDuoi(), K.vlDuoi); du.position.set(0, .22, D.sau + .05); than.add(du); return { g, than, m, mat, khoa: km, khien: kh, duoi: du, loai, D, U: m.material.U, cao: D.cao * D.k }; };
  let oDuoi = null; K.ongDuoi = () => oDuoi || (oDuoi = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, 0, 0), new V3(.05, -.02, -.16), new V3(-.10, .02, -.34), new V3(.08, .10, -.50), new V3(-.02, .22, -.58)]), 18, .026, 6)); K.vlDuoi = new THREE.MeshStandardMaterial({ color: '#e59a94', roughness: .5 });
  K.vlXu = K.vatLieu({ vien: '#fff0a0', vienDo: .5, env: 1.6 });

  /* ---------- mảnh vỡ: cắt vỏ theo đúng đường nứt, dựng thêm mặt trong và thành dày ---------- */
  const khoManh = {};
  K.manh = loai => { if (khoManh[loai]) return khoManh[loai]; const g = K.luoi(loai), P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, M = g.attributes.chat.array, SO = g.attributes.son && g.attributes.son.array, I = g.index.array, S = K.hatNut(loai), day = .07, ra = S.map(() => ({ p: [], n: [], c: [], m: [], s: [], t: new V3(), k: 0 })), trongC = { gom: [.62, .30, .25], caosu: [.9, .5, .06], sat: [.16, .2, .25], kinh: [.55, .9, 1] }[loai] || [.62, .60, .58], MAT = S.map((a, i) => S.map((b, j) => i === j ? null : { n: new V3().subVectors(b, a), d: (b.lengthSq() - a.lengthSq()) / 2 })), D9 = 14;
    const dinh = k => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2], N[k * 3] / 127, N[k * 3 + 1] / 127, N[k * 3 + 2] / 127, C[k * 3], C[k * 3 + 1], C[k * 3 + 2], M[k * 2], M[k * 2 + 1], ...(SO ? [SO[k * 3] / 127, SO[k * 3 + 1] / 127, SO[k * 3 + 2] / 127] : [-1, -1, -1])], tron = (a, b, t) => { const o = new Array(D9 + 1); for (let i = 0; i < D9; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; };
    const day3 = (o, a, b, c) => { for (const v of [a, b, c]) { o.p.push(v[0], v[1], v[2]); o.n.push(v[3], v[4], v[5]); o.c.push(v[6], v[7], v[8]); o.m.push(v[9], v[10]); o.s.push(v[11], v[12], v[13]); } }, trongV = v => [v[0] - v[3] * day, v[1] - v[4] * day, v[2] - v[5] * day, -v[3], -v[4], -v[5], ...trongC, .8, 0, -1, -1, -1], xa = (v, s) => (v[0] - s.x) ** 2 + (v[1] - s.y) ** 2 + (v[2] - s.z) ** 2, gan = v => { let q = 0, m = 1e9; for (let i = 0; i < S.length; i++) { const d = xa(v, S[i]); if (d < m) { m = d; q = i; } } return q; };
    for (let t = 0; t < I.length; t += 3) { const T = [dinh(I[t]), dinh(I[t + 1]), dinh(I[t + 2])], o3 = T.map(gan), can = o3[0] === o3[1] && o3[1] === o3[2] ? [o3[0]] : S.map((_, i) => i);
      for (const i of can) { let D = T.map(v => { const w = v.slice(); w[D9] = 0; return w; }); if (can.length > 1) for (let j = 0; j < S.length && D.length; j++) { const pl = MAT[i][j]; if (!pl) continue; const R = [], f = v => v[0] * pl.n.x + v[1] * pl.n.y + v[2] * pl.n.z - pl.d; for (let a = 0; a < D.length; a++) { const A = D[a], B = D[(a + 1) % D.length], fa = f(A), fb = f(B); if (fa <= 0) { R.push(A); if (fb > 0) { const c = tron(A, B, fa / (fa - fb)); c[D9] = 1; R.push(c); } } else if (fb <= 0) { const c = tron(A, B, fa / (fa - fb)); c[D9] = A[D9]; R.push(c); } } D = R; }
        if (D.length < 3) continue; const o = ra[i]; for (let a = 1; a + 1 < D.length; a++) { day3(o, D[0], D[a], D[a + 1]); day3(o, trongV(D[0]), trongV(D[a + 1]), trongV(D[a])); }
        for (let a = 0; a < D.length; a++) if (D[a][D9] && can.length > 1) { const A = D[a], B = D[(a + 1) % D.length], a2 = trongV(A), b2 = trongV(B), e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], n = [e[1] * A[5] - e[2] * A[4], e[2] * A[3] - e[0] * A[5], e[0] * A[4] - e[1] * A[3]], l = Math.hypot(...n) || 1, v = q => [q[0], q[1], q[2], -n[0] / l, -n[1] / l, -n[2] / l, ...trongC, .85, 0, -1, -1, -1]; day3(o, v(A), v(a2), v(b2)); day3(o, v(A), v(b2), v(B)); } } }
    return khoManh[loai] = ra.filter(o => o.p.length > 30).map(o => { const n = o.p.length / 3, t = [0, 0, 0]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) t[k] += o.p[i * 3 + k] / n; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) o.p[i * 3 + k] -= t[k]; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); q.setAttribute('chat', new THREE.Float32BufferAttribute(o.m, 2)); q.setAttribute('son', new THREE.Float32BufferAttribute(o.s, 3)); return { g: q, t: new V3(...t) }; }); };
  return K;
};
})();
