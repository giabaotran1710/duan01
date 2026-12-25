// Vườn an nhiên - cảnh 3D: trời, đất, cỏ gió, ao, đá, cây gỗ, côn trùng, mưa, hạt bay.
// Ánh sáng theo giờ thật (mặt trời đi từ đông sang tây qua phía nam), bóng đổ mềm, sương xa.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { buildSpecies, treeGeo, bambooGeo, cardTexture, atlasTexture, rng } from './van-hinh.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function n2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}

// ---------- bố cục vườn (mét). Lối vào ở phía +z, nhìn về -z thấy ao. ----------
export const MAP = {
  ao: { x: 2, z: -3, rx: 6.2, rz: 4.6 },
  nuoc: -0.14,
  loi: [[0, 26], [0.4, 18], [-1.5, 11], [-6, 6], [-9.5, 0], [-9.2, -7], [-5, -12.5], [2, -14.6], [9, -12], [12.5, -5], [11.2, 2], [6.5, 6.5], [0.5, 8.6], [-1.5, 11]],
  bon: [ // bồn đất: x, z, rx, rz, góc, loài, số khóm, có đất?
    [-4.6, 15, 2.6, 1.5, 0.2, 'tulip', 14, 1], [4.6, 14.6, 2.4, 1.7, -0.3, 'hong', 6, 1], [4.4, 10.6, 1.6, 1.0, 0.4, 'vantho', 6, 1],
    [-3.6, 9.6, 1.7, 0.7, 0.75, 'muoigio', 6, 1], [-13, 7, 1.2, 4, 0.15, 'oaihuong', 8, 1], [-14.5, 15.5, 3.6, 3, 0, 'cuchoami', 11, 0],
    [14, 9, 1.3, 4, -0.1, 'huongduong', 9, 1], [17.5, 1, 2.6, 2.4, 0, 'daquy', 5, 0], [-12.8, -1.5, 1.8, 2.6, 0.1, 'camtucau', 5, 1],
    [13.2, -14.6, 2, 1.4, 0.5, 'thuocduoc', 5, 1], [1.2, -18.4, 2.5, 1.2, 0.05, 'loaken', 6, 1]
  ],
  le: [ // cây lẻ: loài, x, z
    ['xauho', -7.9, 3.8], ['xauho', 10.9, -0.6], ['xauho', -3.4, -12.9], ['colau', 8.7, -1.5], ['colau', 7.9, -6.4], ['colau', -1.4, -8.3],
    ['duongxi', -4.8, -6.6], ['duongxi', -12.4, -9.6], ['duongxi', -10.2, -11.6], ['duongxi', 6.6, -9.6],
    ['lan', -7.75, -1.55], ['quynh', -7.75, -4.6],
    ['sen', 1, -3.6], ['sen', 3.6, -1.5], ['sen', -1.5, -2.2], ['sung', 4.2, -5], ['sung', -0.6, -5.6], ['sung', 5.4, -2.6], ['sung', 0.2, -0.6], ['sung', 2.6, -6.4]
  ],
  cay: [['dao', -3.4, 21.2], ['mai', 3.4, 21.2], ['phong', -11.6, -6.6], ['tre', 17.5, -17.5]],
  ghe: { x: -7.6, z: -3.05, yaw: Math.PI / 2 },
  vao: { x: 0, z: 23, yaw: 0 },
  bienR: 27
};
export function aoD(x, z) { const a = MAP.ao, dx = (x - a.x) / a.rx, dz = (z - a.z) / a.rz; return Math.sqrt(dx * dx + dz * dz) * (1 + 0.06 * Math.sin(Math.atan2(dz, dx) * 3 + 1)); }
function segD(px, pz, ax, az, bx, bz) { const vx = bx - ax, vz = bz - az, t = clamp(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(px - ax - vx * t, pz - az - vz * t); }
export function loiD(x, z) { let d = 1e9; const L = MAP.loi; for (let i = 0; i < L.length - 1; i++) d = Math.min(d, segD(x, z, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1])); return d + 0.12 * n2(x * 0.7, z * 0.7); }
export function bonD(x, z) {
  let best = 9, bi = -1;
  MAP.bon.forEach((b, i) => { const c = Math.cos(b[4]), s = Math.sin(b[4]), dx = x - b[0], dz = z - b[1]; const u = (dx * c - dz * s) / b[2], v = (dx * s + dz * c) / b[3]; const d = Math.sqrt(u * u + v * v); if (d < best) { best = d; bi = i; } });
  return [best * (1 + 0.05 * n2(x * 1.3, z * 1.3)), bi];
}
export function cao(x, z) {
  const r = Math.hypot(x, z);
  let h = 0.16 * n2(x * 0.08, z * 0.08) + 0.05 * n2(x * 0.31 + 5, z * 0.31);
  h += sm(30, 75, r) * (4 + 6 * (n2(x * 0.035 + 3, z * 0.035) * 0.5 + 0.5));
  const d = aoD(x, z);
  if (d < 1.4) h = lerp(-0.85 + 0.12 * n2(x * 0.5, z * 0.5), h, sm(0.5, 1.28, d));
  const [bd, bi] = bonD(x, z);
  if (bi >= 0 && MAP.bon[bi][7] && bd < 1.1) h += 0.06 * sm(1.1, 0.75, bd);
  return h;
}

// ---------- chèn shader cho cây cỏ ----------
const PL_HEAD = `
attribute vec3 aUv; attribute vec4 aPiv; attribute vec4 aAx; attribute vec4 aHd; attribute float aPid;
uniform sampler2D uSt; uniform float uStW; uniform float uTime; uniform vec3 uWind; uniform float uSwayK; uniform vec3 uBlue; uniform vec3 uPink;
varying vec3 vUv3;
vec3 rotA(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1. - c); }
`;
const PL_ST = `
vec4 st = texture2D(uSt, vec2((aPid + .5) / uStW, .25));
vec4 st2 = texture2D(uSt, vec2((aPid + .5) / uStW, .75));
float kw = aAx.w + .01; float kind = floor(mod(kw, 10.)); float fl = floor(kw / 10.); float isHead = mod(fl, 2.); float yawF = floor(fl / 2.);
vUv3 = aUv;
`;
const PL_DEF = `
vec3 P0 = position;
float ang = 0.;
if (abs(kind - 1.) < .5) ang = aPiv.w * (1. - st.r);
else if (abs(kind - 2.) < .5) ang = aPiv.w * st.g;
if (abs(ang) > 1e-4) { P0 = aPiv.xyz + rotA(P0 - aPiv.xyz, aAx.xyz, ang); objectNormal = rotA(objectNormal, aAx.xyz, ang); }
if (isHead > .5) {
  float hs = st.a;
  if (abs(kind - 3.) < .5 && aHd.w >= st.b) hs = 0.;
  if (yawF > .5) { P0 = aHd.xyz + rotA(P0 - aHd.xyz, vec3(0., 1., 0.), st.g); objectNormal = rotA(objectNormal, vec3(0., 1., 0.), st.g); }
  P0 = aHd.xyz + (P0 - aHd.xyz) * hs;
}
vec3 wo = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz;
float yy = max(P0.y, 0.);
float ph = uTime * 1.6 + wo.x * .37 + wo.z * .23;
vec2 wv = uWind.xy * uWind.z * (.6 + .4 * sin(ph) + .2 * sin(ph * 2.7 + 1.3));
vec2 wofs = (wv * uSwayK + st2.xy) * yy * yy + uWind.xy * uWind.z * .01 * sin(uTime * 7. + position.x * 40. + position.z * 30.) * yy;
float s2 = max(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), 1e-4);
P0 += (vec3(wofs.x, 0., wofs.y) * mat3(instanceMatrix)) / s2;
`;
const FR_HEAD = `
varying vec3 vUv3; uniform vec3 uSunV; uniform vec3 uSunCol; uniform float uTrans;
`;
const FR_COL = `
float pt = floor(vUv3.z + .5); float uu = vUv3.x; float vv = vUv3.y * 2. - 1.; float av = abs(vv);
if (pt == 1.) {
  float mid = 1. - smoothstep(.015, .07, av);
  float f = fract((uu - av * .5) * 9.); float lat = (1. - smoothstep(0., .09, min(f, 1. - f))) * step(.08, av) * (1. - av);
  diffuseColor.rgb *= (.84 + .16 * (1. - av)) * (1. + mid * .5 + lat * .25);
} else if (pt == 2.) {
  diffuseColor.rgb *= (.93 + .07 * sin(vv * 31. + uu * 4.)) * mix(.8, 1.05, smoothstep(0., .4, uu));
} else if (pt == 3.) {
  float nn = sin(vUv3.y * 25.13 + sin(uu * 37.) * 1.3) * .5 + .5;
  diffuseColor.rgb *= .8 + .3 * nn;
}
`;
const FR_TRANS = `
if (pt > .5 && pt < 2.5) { float bl = pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 3.); reflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * bl * uTrans; }
`;

export async function taoCanh(canvas, Q, tienDo) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: Q.aa, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  renderer.setPixelRatio(Q.pr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.03, 900);
  scene.fog = new THREE.Fog(0xcfd8e0, 30, 190);
  const nhuong = () => new Promise((r) => setTimeout(r, 0));

  // ----- đồng phục dùng chung -----
  const ST_W = 512;
  const stData = new Float32Array(ST_W * 2 * 4);
  const stTex = new THREE.DataTexture(stData, ST_W, 2, THREE.RGBAFormat, THREE.FloatType);
  stTex.minFilter = stTex.magFilter = THREE.NearestFilter; stTex.needsUpdate = true;
  const U = {
    uTime: { value: 0 }, uWind: { value: new THREE.Vector3(1, 0, 0.3) }, uSt: { value: stTex }, uStW: { value: ST_W },
    uSunV: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uTrans: { value: 0.5 },
    uBlue: { value: new THREE.Color('#5a7ee0') }, uPink: { value: new THREE.Color('#f08ab8') },
    uPush: { value: new THREE.Vector4(0, 0, 0.6, 0) }, uRain: { value: 0 }, uNight: { value: 0 }, uWet: { value: 0 }
  };

  function plantMaterial(swayK) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.62, metalness: 0 });
    const uk = { value: swayK };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uSwayK: uk });
      s.vertexShader = PL_HEAD + s.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n' + PL_ST + 'if (abs(kind - 4.) < .5) vColor.rgb = mix(uBlue, uPink, st.g) * vColor.r;')
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + PL_DEF)
        .replace('#include <begin_vertex>', 'vec3 transformed = P0;');
      s.fragmentShader = FR_HEAD + s.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + FR_COL)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + FR_TRANS);
    };
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    d.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uSwayK: uk });
      s.vertexShader = PL_HEAD + s.vertexShader.replace('#include <begin_vertex>', PL_ST + 'vec3 objectNormal = vec3(0., 1., 0.);\n' + PL_DEF + 'vec3 transformed = P0;');
    };
    return { m, d, uk };
  }
  const PM = plantMaterial(0.07), PMtree = plantMaterial(0.0035);

  // ---------- trời ----------
  const skyU = {
    uSun: { value: new THREE.Vector3(0, 1, 0) }, uMoon: { value: new THREE.Vector3(0, 1, 0) }, uTime: U.uTime, uCloud: { value: 0.3 },
    uNight: U.uNight, uZen: { value: new THREE.Color('#4f86d8') }, uHor: { value: new THREE.Color('#cfe0ee') }, uSunCol: { value: new THREE.Color('#fff2dc') }
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `
      uniform vec3 uSun; uniform vec3 uMoon; uniform float uTime; uniform float uCloud; uniform float uNight; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSunCol;
      varying vec3 vDir;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++){ s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
      void main(){
        vec3 d = normalize(vDir); float y = d.y;
        vec3 col = mix(uHor, uZen, pow(clamp(y, 0., 1.), .5));
        if (y < 0.) col = uHor * mix(1., .6, clamp(-y * 5., 0., 1.));
        float sd = max(dot(d, uSun), 0.);
        float day = 1. - uNight;
        col += uSunCol * (pow(sd, 6.) * .28 + pow(sd, 80.) * .6) * day * (1. - uCloud * .6);
        col += uSunCol * smoothstep(.99935, .9997, sd) * 14. * (1. - uCloud * .85) * day;
        if (uNight > .01) {
          vec3 sp = floor(d * 380.); float h = h31(sp);
          col += vec3(.85, .9, 1.) * smoothstep(.9965, 1., h) * uNight * 2.2 * (1. - uCloud) * smoothstep(0., .25, y);
          float md = dot(d, uMoon);
          col += vec3(.92, .94, 1.) * smoothstep(.99945, .9997, md) * uNight * 2.5 + vec3(.15, .2, .35) * pow(max(md, 0.), 30.) * uNight * .4;
        }
        if (y > .005) {
          vec2 cp = d.xz / (y + .1) * 1.15 + vec2(uTime * .004, uTime * .0015);
          float c = fbm(cp * 1.25);
          float cov = mix(.62, .28, uCloud);
          float a = smoothstep(cov, cov + .22, c) * smoothstep(.005, .18, y);
          float th = smoothstep(cov, cov + .5, fbm(cp * 1.25 + uSun.xz * .05));
          vec3 cc = mix(vec3(1.), uHor, .25) * mix(1.12, .62, th);
          cc = mix(cc, vec3(.55, .58, .62), uCloud * .55);
          cc += uSunCol * pow(sd, 5.) * .55 * day;
          cc = mix(cc, uZen * .5 + vec3(.02), uNight * .9);
          col = mix(col, cc, a * .95);
        }
        float az = atan(d.z, d.x); vec2 ac = vec2(cos(az), sin(az));
        float m1 = .028 + .05 * fbm(ac * 2.2 + 3.); float m2 = .012 + .035 * fbm(ac * 3.7 + 9.);
        vec3 haze = uHor * .78 + vec3(.0, .015, .03);
        if (y < m1) col = mix(col, haze, .6);
        if (y < m2) col = mix(col, haze * .85, .7);
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), skyMat);
  sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);
  const envScene = new THREE.Scene();
  const envSky = new THREE.Mesh(sky.geometry, skyMat); envScene.add(envSky);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null, envKey = '';
  function capNhatEnv(force) {
    const k = [skyU.uSun.value.y.toFixed(2), skyU.uCloud.value.toFixed(1), U.uNight.value.toFixed(1)].join();
    if (!force && k === envKey) return;
    envKey = k;
    const old = envRT;
    envRT = pmrem.fromScene(envScene, 0, 0.1, 1000);
    scene.environment = envRT.texture;
    if (old) old.dispose();
  }

  // ---------- ánh sáng ----------
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(Q.sh, Q.sh);
  const sc = sun.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 140;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025;
  scene.add(sun); scene.add(sun.target);
  const hemi = new THREE.HemisphereLight(0xbcd6ff, 0x4a5a2a, 0.5);
  scene.add(hemi);
  tienDo(0.08);
  await nhuong();

  // ---------- mặt đất ----------
  const GS = 230, GN = Q.gn;
  const gg = new THREE.PlaneGeometry(GS, GS, GN, GN); gg.rotateX(-Math.PI / 2);
  {
    const p = gg.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), t = new THREE.Color();
    const cGr = new THREE.Color('#3f6a24'), cGr2 = new THREE.Color('#6a8a34'), cFar = new THREE.Color('#3a5a26'), cLoi = new THREE.Color('#8a7a60'), cDat = new THREE.Color('#5a3f2c'), cBun = new THREE.Color('#4a4030'), cDay = new THREE.Color('#2a2418');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z);
      p.setY(i, cao(x, z));
      const nz = n2(x * 0.15, z * 0.15) * 0.5 + 0.5, nz2 = n2(x * 0.9 + 4, z * 0.9) * 0.5 + 0.5;
      c.copy(cGr).lerp(cGr2, nz * 0.7 + nz2 * 0.2);
      c.lerp(cFar, sm(28, 50, r));
      const ld = loiD(x, z); if (ld < 0.95) c.lerp(t.copy(cLoi).multiplyScalar(0.85 + nz2 * 0.3), sm(0.95, 0.6, ld));
      const [bd, bi] = bonD(x, z); if (bi >= 0 && MAP.bon[bi][7] && bd < 1.08) c.lerp(t.copy(cDat).multiplyScalar(0.8 + nz2 * 0.4), sm(1.08, 0.92, bd));
      const ad = aoD(x, z); if (ad < 1.18) c.lerp(cBun, sm(1.18, 0.98, ad)); if (ad < 0.95) c.lerp(cDay, sm(0.95, 0.7, ad));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    gg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    gg.computeVertexNormals();
  }
  function noiseTex(S, fn) {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), im = c.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const v = fn(x, y), k = (y * S + x) * 4; im.data[k] = v[0]; im.data[k + 1] = v[1]; im.data[k + 2] = v[2]; im.data[k + 3] = 255; }
    c.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  // ảnh chi tiết mặt đất: nền nhiễu + hàng nghìn nét lá cỏ nhỏ (chỉ độ sáng, màu do đỉnh lưới quyết định)
  const gTex = (() => {
    const S2 = 512, cv = document.createElement('canvas'); cv.width = cv.height = S2; const c = cv.getContext('2d'), im = c.createImageData(S2, S2), r = rng(5);
    for (let y = 0; y < S2; y++) for (let x = 0; x < S2; x++) { const a = (n2(x * 0.03, y * 0.03) + n2(x * 0.11, y * 0.11) * 0.5) * 0.3 + 0.5, k = (y * S2 + x) * 4, v = (110 + a * 70 + (hash2(x, y) - 0.5) * 50) | 0; im.data[k] = v; im.data[k + 1] = v; im.data[k + 2] = v; im.data[k + 3] = 255; }
    c.putImageData(im, 0, 0); c.lineCap = 'round';
    for (let i = 0; i < 26000; i++) { const x = r() * S2, y = r() * S2, a = r() * TAU, l = 2 + r() * 6, v = (70 + r() * 170) | 0; c.strokeStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; c.lineWidth = 0.7 + r() * 1.1; for (const ox of [0, -S2, S2]) for (const oy of [0, -S2, S2]) { if ((ox || oy) && (x > 10 && x < S2 - 10 && y > 10 && y < S2 - 10)) continue; c.beginPath(); c.moveTo(x + ox, y + oy); c.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); c.stroke(); } }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
  })();
  gTex.repeat.set(GS / 2.2, GS / 2.2);
  const groundMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: gTex, roughness: 0.95 });
  groundMat.onBeforeCompile = (s) => {
    s.uniforms.uWet = U.uWet;
    s.fragmentShader = 'uniform float uWet;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec3 t1 = texture2D(map, vMapUv).rgb; vec3 t2 = texture2D(map, vMapUv * .19 + .37).rgb; vec3 t3 = texture2D(map, vMapUv * 3.1).rgb;\ndiffuseColor.rgb *= (t1 * 1.15 + .25) * (t2 * .8 + .55) * (t3 * .4 + .8);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .35, uWet);\ndiffuseColor.rgb *= mix(1., .72, uWet);');
  };
  const ground = new THREE.Mesh(gg, groundMat);
  ground.receiveShadow = true;
  scene.add(ground);
  tienDo(0.15); await nhuong();

  // ---------- cỏ: thảm lá dày đi theo máy quay ----------
  // Mỗi lá cỏ có toạ độ cố định trong một ô vuông lặp lại (uTile mét). Ô này "trượt" theo máy quay nên
  // lúc nào quanh người chơi cũng có cỏ dày, còn lá cỏ vẫn đứng yên trên mặt đất khi đi.
  // Mặt nạ (256x256, phủ 64 m) cho biết chỗ nào có cỏ, độ cao mặt đất và vạt cỏ đậm nhạt.
  const RR = rng(42);
  const MK = 256, mkData = new Uint16Array(MK * MK * 4), toH = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < MK; j++) for (let i = 0; i < MK; i++) {
    const x = (i + 0.5) / MK * 64 - 32, z = (j + 0.5) / MK * 64 - 32, r = Math.hypot(x, z);
    const [bd, bi] = bonD(x, z), bed = bi >= 0 && MAP.bon[bi][7];
    let d = sm(1.08, 1.22, aoD(x, z)) * sm(0.5, 0.78, loiD(x, z)) * (bed ? sm(0.97, 1.1, bd) : 1) * sm(31, 27, r);
    const patch = n2(x * 0.22, z * 0.22) * 0.5 + 0.5;
    const k = (j * MK + i) * 4;
    mkData[k] = toH(d); mkData[k + 1] = toH(cao(x, z)); mkData[k + 2] = toH(patch); mkData[k + 3] = toH(sm(0.5, 1.3, loiD(x, z)));
  }
  const mkTex = new THREE.DataTexture(mkData, MK, MK, THREE.RGBAFormat, THREE.HalfFloatType);
  mkTex.minFilter = mkTex.magFilter = THREE.LinearFilter; mkTex.needsUpdate = true;
  const GU = { uCam: { value: new THREE.Vector3() }, uTile: { value: Q.tile }, uMask: { value: mkTex } };
  {
    const bg = new THREE.InstancedBufferGeometry(), seg = 4, P = [], Cc = [], I = [];
    const cRoot = new THREE.Color('#1f3a12'), cTip = new THREE.Color('#8fb04a'), tc = new THREE.Color();
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, w = 0.5 * (1 - Math.pow(t, 1.4) * 0.95), bend = t * t * 0.3;
      tc.copy(cRoot).lerp(cTip, Math.pow(t, 0.75));
      P.push(-w, t, bend, w, t, bend); Cc.push(tc.r, tc.g, tc.b, tc.r, tc.g, tc.b);
      if (i < seg) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); bg.setIndex(I);
    bg.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(P.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
    const N = Q.grass, ag = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { ag[i * 4] = RR(); ag[i * 4 + 1] = RR(); ag[i * 4 + 2] = RR(); ag[i * 4 + 3] = RR(); }
    bg.setAttribute('aG', new THREE.InstancedBufferAttribute(ag, 4));
    bg.instanceCount = N;
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 });
    gm.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, GU);
      s.vertexShader = 'attribute vec4 aG; uniform float uTime; uniform vec3 uWind; uniform vec4 uPush; uniform vec3 uCam; uniform float uTile; uniform sampler2D uMask; varying float vGT;\n' + s.vertexShader
        .replace('#include <color_vertex>', `#include <color_vertex>
          vec2 wxz = uCam.xz + (fract(aG.xy - uCam.xz / uTile) - .5) * uTile;
          vec4 mk = texture2D(uMask, (wxz + 32.) / 64.);
          float dcam = length(wxz - uCam.xz);
          vColor.rgb *= mix(vec3(.78, .86, .7), vec3(1.12, 1.08, .9), aG.w) * (.78 + .38 * mk.b);
          if (fract(aG.z * 13.7) < .05) vColor.rgb *= vec3(1.35, 1.15, .7);
          vGT = position.y;`)
        .replace('#include <beginnormal_vertex>', `float yaw = aG.z * 43.98; vec2 dir = vec2(cos(yaw), sin(yaw)); vec2 side = vec2(-dir.y, dir.x);
          vec3 objectNormal = normalize(vec3(dir.x * .45, 1., dir.y * .45));`)
        .replace('#include <begin_vertex>', `
          float fade = 1. - smoothstep(uTile * .3, uTile * .49, dcam);
          float h = (.06 + .2 * aG.w * aG.w + .08 * mk.b) * mk.r * fade * (.55 + .45 * mk.a);
          float w = (.011 + .012 * fract(aG.z * 7.1)) * step(.001, h);
          vec3 transformed = vec3(wxz.x, mk.g - .015, wxz.y);
          transformed.xz += side * position.x * w + dir * position.z * h;
          transformed.y += position.y * h;
          float t = position.y;
          float ph = uTime * 1.8 + wxz.x * .42 + wxz.y * .31 + sin(wxz.x * .11 + uTime * .35) * 2.5;
          vec2 wv = uWind.xy * (uWind.z * (.55 + .45 * sin(ph)) + .1);
          vec2 pd = wxz - uPush.xy; float pl = length(pd) + 1e-4; float pf = (1. - smoothstep(0., uPush.z, pl)) * uPush.w;
          vec2 b = (wv * .5 + pd / pl * pf * 1.2) * t * t * h * 1.4;
          transformed.xz += b; transformed.y -= dot(b, b) * .7 / max(h, .03);`);
      s.fragmentShader = 'uniform vec3 uSunV; uniform vec3 uSunCol; uniform float uTrans; varying float vGT;\n' + s.fragmentShader
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 3.) * uTrans * .7 * vGT;\nreflectedLight.indirectDiffuse *= .55 + .45 * vGT;');
    };
    const gmesh = new THREE.Mesh(bg, gm);
    gmesh.frustumCulled = false; gmesh.receiveShadow = true;
    scene.add(gmesh);
  }
  tienDo(0.25); await nhuong();

  // ---------- ao nước ----------
  const waterU = Object.assign({ uZen: skyU.uZen, uHor: skyU.uHor, uSun: skyU.uSun, uSunC: skyU.uSunCol, uFogC: { value: new THREE.Color() }, uFogN: { value: 30 }, uFogF: { value: 190 }, uDrop: { value: new THREE.Vector4(0, 0, -100, 0) } }, { uTime: U.uTime, uRain: U.uRain, uNight: U.uNight });
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterU, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform vec3 uZen, uHor, uSun, uSunC, uFogC; uniform float uTime, uRain, uNight, uFogN, uFogF; uniform vec4 uDrop; varying vec3 vW;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec2 wave(vec2 p, vec2 d, float f, float sp, float a){ float ph = dot(p, d) * f + uTime * sp; return d * cos(ph) * a * f; }
      void main(){
        vec2 p = vW.xz; vec2 g = vec2(0.);
        g += wave(p, normalize(vec2(1., .3)), 2.1, 1.3, .012); g += wave(p, normalize(vec2(-.4, 1.)), 3.3, 1.7, .008);
        g += wave(p, normalize(vec2(.7, -.8)), 6.1, 2.6, .004); g += wave(p, normalize(vec2(-1., -.2)), 11., 3.4, .002);
        if (uRain > .01) {
          vec2 cell = floor(p * 3.); vec2 f = fract(p * 3.) - .5;
          for (int i = 0; i < 4; i++) {
            vec2 o = vec2(float(i - (i / 2) * 2), float(i / 2)) - .5; vec2 c = cell + o; float r = h21(c);
            float t = fract(uTime * (.7 + r * .5) + r * 7.);
            vec2 q = f - o - (vec2(h21(c + 3.), h21(c + 7.)) - .5) * .6; float d = length(q);
            float ring = sin((d - t * .45) * 70.) * smoothstep(.12, 0., abs(d - t * .45)) * (1. - t);
            g += q / (d + .001) * ring * .05 * uRain;
          }
        }
        float dd = length(p - uDrop.xy); float tt = uTime - uDrop.z;
        if (tt > 0. && tt < 3.) g += (p - uDrop.xy) / (dd + .01) * sin((dd - tt * .6) * 30.) * smoothstep(.25, 0., abs(dd - tt * .6)) * (1. - tt / 3.) * .06 * uDrop.w;
        vec3 n = normalize(vec3(-g.x, 1., -g.y));
        vec3 v = normalize(cameraPosition - vW);
        float fr = .02 + .98 * pow(1. - max(dot(n, v), 0.), 5.);
        vec3 r = reflect(-v, n);
        vec3 sk = mix(uHor, uZen, pow(clamp(r.y, 0., 1.), .5)) * mix(1., .55, uRain);
        vec3 deep = mix(vec3(.04, .07, .05), vec3(.08, .12, .09), smoothstep(-.5, .5, sin(p.x * .3) * sin(p.y * .4))) * (1. - uNight * .8);
        vec3 col = mix(deep, sk * .85, fr * .85);
        col += uSunC * pow(max(dot(r, uSun), 0.), 400.) * 6. * (1. - uNight) * (1. - uRain * .8);
        float a = mix(.86, .98, fr);
        float fd = length(cameraPosition - vW); col = mix(col, uFogC, smoothstep(uFogN, uFogF, fd));
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  {
    const wg = new THREE.CircleGeometry(1, 64); wg.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(wg, waterMat);
    water.scale.set(MAP.ao.rx * 1.12, 1, MAP.ao.rz * 1.12); water.position.set(MAP.ao.x, MAP.nuoc, MAP.ao.z);
    water.renderOrder = 2;
    scene.add(water);
  }

  // ---------- đá ven ao, đá lát lối đi, ghế ----------
  function rockGeo(seed, det) {
    const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, r = rng(seed), col = new Float32Array(p.count * 3), c = new THREE.Color();
    const ofs = [r() * 10, r() * 10];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.25 * n2(x * 2 + ofs[0], z * 2 + y + ofs[1]) + 0.1 * n2(x * 5, y * 5 + z); p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals();
    // làm mượt pháp tuyến: gộp các đỉnh trùng chỗ
    { const nr0 = g.attributes.normal, acc = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); const a = acc.get(k) || [0, 0, 0]; a[0] += nr0.getX(i); a[1] += nr0.getY(i); a[2] += nr0.getZ(i); acc.set(k, a); }
      for (let i = 0; i < p.count; i++) { const a = acc.get(p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3)), l = Math.hypot(a[0], a[1], a[2]) || 1; nr0.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } }
    const nr = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const up = nr.getY(i); c.set('#6a675f').multiplyScalar(0.6 + 0.35 * (n2(p.getX(i) * 4, p.getZ(i) * 4) * 0.5 + 0.5)); if (up > 0.55) c.lerp(new THREE.Color('#4f6a2a'), sm(0.55, 0.9, up) * 0.7); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }
  const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  const vatCan = [];
  {
    const g = rockGeo(3, 3), n = 46, im = new THREE.InstancedMesh(g, rockMat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), r = rng(9);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + r() * 0.1, k = 1.04 + r() * 0.08, x = MAP.ao.x + Math.cos(a) * MAP.ao.rx * k, z = MAP.ao.z + Math.sin(a) * MAP.ao.rz * k;
      const s = 0.22 + r() * 0.35 * (i % 5 === 0 ? 1.8 : 1);
      q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3));
      m4.compose(new THREE.Vector3(x, cao(x, z) - s * 0.2, z), q, new THREE.Vector3(s * (1 + r() * 0.5), s * 0.55, s * (1 + r() * 0.4)));
      im.setMatrixAt(i, m4);
    }
    im.castShadow = im.receiveShadow = true; scene.add(im);
    // đá lát
    const sg = new THREE.CylinderGeometry(1, 1.05, 1, 10, 1); const sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), k = 1 + 0.12 * n2(x * 3 + 2, z * 3); sp.setX(i, x * k); sp.setZ(i, z * k); }
    sg.computeVertexNormals();
    const scol = new Float32Array(sp.count * 3); for (let i = 0; i < sp.count; i++) { const v = 0.75 + 0.2 * (n2(sp.getX(i) * 6, sp.getZ(i) * 6) * 0.5 + 0.5); scol[i * 3] = 0.15 * v; scol[i * 3 + 1] = 0.145 * v; scol[i * 3 + 2] = 0.135 * v; }
    sg.setAttribute('color', new THREE.BufferAttribute(scol, 3));
    const pts = [];
    const L = MAP.loi;
    for (let i = 0; i < L.length - 1; i++) {
      const ax = L[i][0], az = L[i][1], bx = L[i + 1][0], bz = L[i + 1][1], d = Math.hypot(bx - ax, bz - az), m = Math.floor(d / 0.72);
      for (let k = 0; k < m; k++) { const t = (k + 0.5) / m; pts.push([lerp(ax, bx, t) + (r() - 0.5) * 0.25, lerp(az, bz, t) + (r() - 0.5) * 0.25]); }
    }
    const im2 = new THREE.InstancedMesh(sg, rockMat, pts.length);
    pts.forEach((p, i) => { const s = 0.26 + r() * 0.08; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.06, r() * 3, (r() - 0.5) * 0.06)); m4.compose(new THREE.Vector3(p[0], cao(p[0], p[1]) + 0.01, p[1]), q, new THREE.Vector3(s * (1 + r() * 0.3), 0.05, s)); im2.setMatrixAt(i, m4); });
    im2.receiveShadow = true; scene.add(im2);
    // ghế gỗ
    const ghe = new THREE.Group(), go = new THREE.MeshStandardMaterial({ color: '#7a5034', roughness: 0.75 }), da = new THREE.MeshStandardMaterial({ color: '#8a8478', roughness: 0.9 });
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.035, 0.09), go); b.position.set(0, 0.46, -0.16 + k * 0.105); ghe.add(b); }
    for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.09, 0.03), go); b.position.set(0, 0.72 + k * 0.14, -0.25); b.rotation.x = -0.15; ghe.add(b); }
    for (const sx of [-0.72, 0.72]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.42), da); l.position.set(sx, 0.22, 0); ghe.add(l); const bk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.05), go); bk.position.set(sx, 0.7, -0.24); bk.rotation.x = -0.15; ghe.add(bk); }
    ghe.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    ghe.position.set(MAP.ghe.x, cao(MAP.ghe.x, MAP.ghe.z), MAP.ghe.z); ghe.rotation.y = MAP.ghe.yaw;
    scene.add(ghe);
    vatCan.push([MAP.ghe.x, MAP.ghe.z, 0.9]);
  }
  tienDo(0.32); await nhuong();

  // ---------- hệ cây hoa (InstancedMesh theo biến thể) ----------
  const VAR = new Map(), plants = [], freePid = [];
  for (let i = ST_W - 1; i >= 0; i--) freePid.push(i);
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), vv = new THREE.Vector3(), ss = new THREE.Vector3(), yAx = new THREE.Vector3(0, 1, 0);
  function taoBien(key, id, vi, seed) {
    const meta = buildSpecies(id, vi, seed);
    const v = { key, meta, cap: 0, mesh: null, list: [] };
    grow(v, 8);
    VAR.set(key, v);
    return v;
  }
  function grow(v, cap) {
    const old = v.mesh;
    const im = new THREE.InstancedMesh(v.meta.geo, PM.m, cap);
    im.customDepthMaterial = PM.d;
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    const pidA = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
    v.meta.geo.setAttribute('aPid', pidA);
    im.count = v.list.length;
    v.list.forEach((p, i) => { pidA.array[i] = p.pid; p.idx = i; datMa(p, im); });
    pidA.needsUpdate = true;
    if (old) { scene.remove(old); old.dispose(); }
    scene.add(im);
    v.mesh = im; v.cap = cap; v.pidA = pidA;
  }
  function datMa(p, im) {
    const s = p.s * (0.1 + 0.9 * Math.pow(p.g, 0.7));
    qq.setFromAxisAngle(yAx, p.yaw); vv.set(p.x, p.y, p.z); ss.set(s, s, s);
    m4.compose(vv, qq, ss); (im || VAR.get(p.key).mesh).setMatrixAt(p.idx, m4);
  }
  function themCay(rec) {
    if (!freePid.length) return null;
    const vi = rec.v || 0, key = rec.id + ':' + vi;
    let v = VAR.get(key); if (!v) v = taoBien(key, rec.id, vi, (vi + 1) * 31 + rec.id.length);
    if (v.list.length >= v.cap) grow(v, v.cap * 2);
    const pid = freePid.pop();
    const water = !!v.meta.water;
    const p = { rec, id: rec.id, key, pid, idx: v.list.length, x: rec.x, z: rec.z, y: water ? MAP.nuoc + 0.005 : cao(rec.x, rec.z) - 0.01, yaw: rec.yaw || 0, s: rec.s || 1, g: rec.g ?? 1,
      H: v.meta.h, R: v.meta.r, heads: v.meta.heads, puff: !!v.meta.puff, sw: [0, 0, 0, 0], st: [1, 0, 1, 1], wet: 0 };
    v.list.push(p); v.pidA.array[p.idx] = pid; v.pidA.needsUpdate = true; v.mesh.count = v.list.length;
    datMa(p); v.mesh.instanceMatrix.needsUpdate = true;
    plants.push(p);
    return p;
  }
  function boCay(p) {
    const v = VAR.get(p.key); if (!v) return;
    const last = v.list[v.list.length - 1];
    v.list[p.idx] = last; last.idx = p.idx; v.pidA.array[last.idx] = last.pid; datMa(last);
    v.list.pop(); v.mesh.count = v.list.length; v.mesh.instanceMatrix.needsUpdate = true; v.pidA.needsUpdate = true;
    freePid.push(p.pid); plants.splice(plants.indexOf(p), 1);
  }
  function capNhatMa(p) { datMa(p); VAR.get(p.key).mesh.instanceMatrix.needsUpdate = true; }

  // ---------- cây gỗ: thân (vật liệu cây) + thẻ lá ----------
  const cardTex = {}, cardMats = {};
  function cardMaterial(kind) {
    if (cardMats[kind]) return cardMats[kind];
    const tex = cardTex[kind] || (cardTex[kind] = cardTexture(kind));
    const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7 });
    const proj = `
      vec4 mvPosition = instanceMatrix * vec4(transformed, 1.);
      vec3 wo = instanceMatrix[3].xyz;
      vec4 st2 = texture2D(uSt, vec2((aPid + .5) / uStW, .75));
      float ph = uTime * 1.2 + wo.x * .3 + wo.z * .2;
      vec2 sway = uWind.xy * uWind.z * (.5 + .5 * sin(ph)) * .03 * wo.y + st2.xy * wo.y * .5;
      float fl = sin(uTime * (3.5 + uWind.z * 6.) + wo.x * 7. + wo.y * 5. + position.x * 3.) * .025 * (.3 + uWind.z) + st2.z * sin(uTime * 23. + wo.x * 9.) * .05;
      mvPosition.xz += sway + vec2(fl, fl * .7); mvPosition.y += fl * .5;
      mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute float aPid; attribute vec3 aNrm; uniform sampler2D uSt; uniform float uStW; uniform float uTime; uniform vec3 uWind;\n' + s.vertexShader
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize((aNrm * mat3(instanceMatrix)) + normal * .25);')
        .replace('#include <project_vertex>', proj);
      s.fragmentShader = 'uniform vec3 uSunV; uniform vec3 uSunCol; uniform float uTrans;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 3.) * uTrans;');
    };
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.45 });
    d.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute float aPid; uniform sampler2D uSt; uniform float uStW; uniform float uTime; uniform vec3 uWind;\n' + s.vertexShader.replace('#include <project_vertex>', proj);
    };
    return (cardMats[kind] = { m, d });
  }
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const trees = [];
  function themCayGo(id, x, z, seed) {
    const r = rng(seed);
    const T = id === 'tre' ? bambooGeo(r) : treeGeo(id, r);
    const pid = freePid.pop();
    const y = cao(x, z);
    const trunk = new THREE.InstancedMesh(T.geo, PMtree.m, 1);
    trunk.customDepthMaterial = PMtree.d;
    T.geo.setAttribute('aPid', new THREE.InstancedBufferAttribute(new Float32Array([pid]), 1));
    trunk.setMatrixAt(0, m4.makeTranslation(x, y, z));
    trunk.castShadow = trunk.receiveShadow = true;
    scene.add(trunk);
    const kind = id === 'xa' ? 'la' : id;
    const CM = cardMaterial(kind);
    const n = T.cards.length * (id === 'tre' ? 2 : 3);
    const cm = new THREE.InstancedMesh(cardGeo, CM.m, n);
    cm.customDepthMaterial = CM.d;
    const pa = new Float32Array(n), na = new Float32Array(n * 3);
    let cen = [0, 0, 0]; T.cards.forEach((c) => { cen[0] += c[0]; cen[1] += c[1]; cen[2] += c[2]; }); cen = cen.map((v) => v / T.cards.length);
    const e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      const c = T.cards[i % T.cards.length], j = id === 'tre' ? 0.25 : 0.45;
      const px = c[0] + (r() - 0.5) * T.card * j, py = c[1] + (r() - 0.5) * T.card * j, pz = c[2] + (r() - 0.5) * T.card * j;
      e.set((r() - 0.5) * 1.2, r() * TAU, (r() - 0.5) * 0.8); qq.setFromEuler(e);
      const s = T.card * (0.75 + r() * 0.5);
      m4.compose(vv.set(x + px, y + py, z + pz), qq, ss.set(s, s, s)); cm.setMatrixAt(i, m4);
      pa[i] = pid;
      const nn = new THREE.Vector3(px - cen[0], (py - cen[1]) * 0.7 + 0.35, pz - cen[2]).normalize();
      na[i * 3] = nn.x; na[i * 3 + 1] = nn.y; na[i * 3 + 2] = nn.z;
    }
    cardGeo.setAttribute('aPid', new THREE.InstancedBufferAttribute(pa, 1));
    cardGeo.setAttribute('aNrm', new THREE.InstancedBufferAttribute(na, 3));
    // mỗi cây cần lưới thẻ riêng (thuộc tính theo bản) nên nhân bản hình thẻ
    const myCard = cardGeo.clone(); cm.geometry = myCard;
    cm.castShadow = true; cm.receiveShadow = true;
    scene.add(cm);
    let H = 0; T.cards.forEach((c) => { H = Math.max(H, c[1]); });
    const t = { id, x, z, y, pid, cm, H: H + T.card * 0.5, R: id === 'tre' ? 1.4 : id === 'xa' ? 2.6 : 1.9, tree: true, trunk, cards: T.cards.map((c) => [x + c[0], y + c[1], z + c[2]]), sw: [0, 0, 0, 0], st: [1, 0, 1, 1] };
    trees.push(t);
    vatCan.push([x, z, id === 'tre' ? 1.1 : 0.45]);
    return t;
  }
  const rT = rng(77);
  MAP.cay.forEach((c, i) => themCayGo(c[0], c[1], c[2], 100 + i * 13));
  tienDo(0.42); await nhuong();
  // cây xa bao quanh vườn
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + rT() * 0.25, rr = 25 + rT() * 6, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (z > 18 && Math.abs(x) < 7) continue;
    if (Math.hypot(x - 17.5, z + 17.5) < 5) continue;
    themCayGo('xa', x, z, 300 + i * 7);
  }
  // rừng xa bằng thẻ lớn
  {
    const CM = cardMaterial('rung'), n = Q.xa, cm = new THREE.InstancedMesh(cardGeo.clone(), CM.m, n), pa = new Float32Array(n), na = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = rT() * TAU, rr = 34 + rT() * 28, x = Math.cos(a) * rr, z = Math.sin(a) * rr, s = 5 + rT() * 5;
      qq.setFromEuler(new THREE.Euler(0, a + Math.PI / 2 + (rT() - 0.5) * 0.6, 0));
      m4.compose(vv.set(x, cao(x, z) + s * 0.42, z), qq, ss.set(s * 1.2, s, s)); cm.setMatrixAt(i, m4);
      pa[i] = 0; na[i * 3] = -Math.cos(a) * 0.6; na[i * 3 + 1] = 0.5; na[i * 3 + 2] = -Math.sin(a) * 0.6;
    }
    cm.geometry.setAttribute('aPid', new THREE.InstancedBufferAttribute(pa, 1));
    cm.geometry.setAttribute('aNrm', new THREE.InstancedBufferAttribute(na, 3));
    scene.add(cm);
  }
  tienDo(0.5); await nhuong();

  // ---------- hạt: cánh hoa rơi, hạt bồ công anh, giọt nước, bướm, ong, đom đóm, mưa ----------
  // Cánh hoa và lá rơi (atlas 4 ô: hồng, vàng, phong đỏ, trắng)
  const roiTex = atlasTexture('roi');
  const roiMat = new THREE.MeshStandardMaterial({ map: roiTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7 });
  roiMat.onBeforeCompile = (s) => { s.vertexShader = 'attribute float aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x + aCell) / 4., uv.y);'); };
  const ROI_N = 320, roiGeo = new THREE.PlaneGeometry(1, 1), roiCell = new THREE.InstancedBufferAttribute(new Float32Array(ROI_N), 1);
  roiGeo.setAttribute('aCell', roiCell);
  const roiIM = new THREE.InstancedMesh(roiGeo, roiMat, ROI_N); roiIM.count = 0; roiIM.frustumCulled = false; scene.add(roiIM);
  const roi = [];
  function thaRoi(x, y, z, cell, n, spread = 1.2) {
    for (let i = 0; i < n && roi.length < ROI_N; i++) {
      roi.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread * 0.6, z: z + (Math.random() - 0.5) * spread, vx: 0, vy: 0, vz: 0, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, w: Math.random() * 6, s: cell === 2 ? 0.08 + Math.random() * 0.04 : 0.025 + Math.random() * 0.015, cell, life: 0, land: 0 });
    }
  }
  // Hạt bồ công anh bay
  const seedG = new THREE.BufferGeometry();
  {
    const P = [0, 0, 0, 0, 0.018, 0];
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; P.push(0, 0.018, 0, Math.cos(a) * 0.008, 0.022, Math.sin(a) * 0.008); }
    seedG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  }
  const SEED_N = 400, seedPos = new Float32Array(SEED_N * 18 * 3);
  const seedLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf6f6f0, transparent: true, opacity: 0.9 }));
  seedLines.geometry.setAttribute('position', new THREE.BufferAttribute(seedPos, 3));
  seedLines.frustumCulled = false; scene.add(seedLines);
  const seeds = [];
  function thaHat(x, y, z, n, wx, wz) {
    for (let i = 0; i < n && seeds.length < SEED_N; i++) {
      const a = Math.random() * TAU, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u);
      seeds.push({ x: x + Math.cos(a) * r * 0.03, y: y + u * 0.03, z: z + Math.sin(a) * r * 0.03, vx: wx * (0.6 + Math.random() * 0.8) + Math.cos(a) * r * 0.3, vy: 0.25 + Math.random() * 0.4, vz: wz * (0.6 + Math.random() * 0.8) + Math.sin(a) * r * 0.3, life: 0, max: 8 + Math.random() * 6, ph: Math.random() * 6 });
    }
  }
  // Giọt nước tưới (và giọt đọng)
  const DROP_N = 600, dropPos = new Float32Array(DROP_N * 3), dropA = new Float32Array(DROP_N);
  const dropG = new THREE.BufferGeometry(); dropG.setAttribute('position', new THREE.BufferAttribute(dropPos, 3)); dropG.setAttribute('aA', new THREE.BufferAttribute(dropA, 1));
  const dropMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uPx: { value: 300 } },
    vertexShader: `attribute float aA; varying float vA; uniform float uPx; void main(){ vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = aA > 0. ? uPx * .012 / -mv.z : 0.; }`,
    fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float d = length(c); if (d > .5) discard; float h = smoothstep(.5, .0, d); vec3 col = mix(vec3(.55, .7, .85), vec3(1.), smoothstep(.25, .0, length(c + vec2(.15, .15)))); gl_FragColor = vec4(col, vA * h * .85); }`
  });
  const dropPts = new THREE.Points(dropG, dropMat); dropPts.frustumCulled = false; scene.add(dropPts);
  const drops = [];
  function phunNuoc(from, to, n) {
    for (let i = 0; i < n && drops.length < DROP_N; i++) {
      const t = 0.85 + Math.random() * 0.3, sp = 0.18;
      const vx = (to.x - from.x) / t + (Math.random() - 0.5) * sp, vz = (to.z - from.z) / t + (Math.random() - 0.5) * sp;
      const vy = (to.y - from.y) / t + 4.9 * t + (Math.random() - 0.5) * sp;
      drops.push({ x: from.x, y: from.y, z: from.z, vx, vy, vz, life: 0 });
    }
  }
  // Bướm
  const buomTex = atlasTexture('buom');
  const BUOM_N = Q.buom;
  const bg2 = new THREE.BufferGeometry();
  bg2.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 1, 0, -0.5, 1, 0, 0.5, 0, 0, 0.5, 0, 0, -0.5, -1, 0, -0.5, -1, 0, 0.5, 0, 0, 0.5], 3));
  bg2.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  bg2.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(24).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  bg2.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]);
  const buomCell = new THREE.InstancedBufferAttribute(new Float32Array(BUOM_N * 2), 2);
  bg2.setAttribute('aB', buomCell);
  const buomMat = new THREE.MeshStandardMaterial({ map: buomTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
  buomMat.onBeforeCompile = (s) => {
    s.uniforms.uTime = U.uTime;
    s.vertexShader = 'attribute vec2 aB; uniform float uTime;\n' + s.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x * .97 + aB.x) / 4., uv.y);')
      .replace('#include <begin_vertex>', 'vec3 transformed = position; float fa = (sin(uTime * aB.y) * .55 + .35) * sign(position.x); float cs = cos(fa), sn = sin(fa); transformed.xy = vec2(position.x * cs, abs(position.x) * sn);');
  };
  const buomIM = new THREE.InstancedMesh(bg2, buomMat, BUOM_N); buomIM.frustumCulled = false; buomIM.castShadow = true; scene.add(buomIM);
  const buom = [];
  for (let i = 0; i < BUOM_N; i++) { buomCell.array[i * 2] = i % 4; buomCell.array[i * 2 + 1] = 16 + Math.random() * 8; buom.push({ x: (Math.random() - 0.5) * 30, y: 1 + Math.random(), z: (Math.random() - 0.5) * 30, tx: 0, ty: 1, tz: 0, vx: 0, vy: 0, vz: 0, nghi: 0, t: Math.random() * 5, yaw: 0, s: 0.045 + Math.random() * 0.02, dau: null }); }
  buomCell.needsUpdate = true;
  // Ong (chấm vàng sẫm nhỏ, vo ve quanh hoa)
  const ongG = new THREE.SphereGeometry(0.008, 6, 4); ongG.scale(1, 0.8, 1.6);
  const ongIM = new THREE.InstancedMesh(ongG, new THREE.MeshStandardMaterial({ color: '#c89a2a', roughness: 0.5 }), Q.ong); ongIM.frustumCulled = false; scene.add(ongIM);
  const ong = []; for (let i = 0; i < Q.ong; i++) ong.push({ x: 0, y: -5, z: 0, dau: null, t: Math.random() * 10, ph: Math.random() * 6 });
  // Đom đóm
  const FF_N = 90, ffP = new Float32Array(FF_N * 3), ffS = new Float32Array(FF_N * 4);
  for (let i = 0; i < FF_N; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 20; ffP[i * 3] = Math.cos(a) * r; ffP[i * 3 + 2] = Math.sin(a) * r; ffP[i * 3 + 1] = cao(ffP[i * 3], ffP[i * 3 + 2]) + 0.3 + Math.random() * 1.2; ffS[i * 4] = Math.random() * 100; ffS[i * 4 + 1] = Math.random() * 100; ffS[i * 4 + 2] = 0.3 + Math.random() * 0.7; ffS[i * 4 + 3] = Math.random(); }
  const ffG = new THREE.BufferGeometry(); ffG.setAttribute('position', new THREE.BufferAttribute(ffP, 3)); ffG.setAttribute('aS', new THREE.BufferAttribute(ffS, 4));
  const ffMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uNight: U.uNight, uPx: dropMat.uniforms.uPx },
    vertexShader: `attribute vec4 aS; uniform float uTime, uNight, uPx; varying float vA; void main(){ vec3 p = position + vec3(sin(uTime * .3 * aS.z + aS.x) * 1.2, sin(uTime * .5 + aS.y) * .3, cos(uTime * .27 * aS.z + aS.y) * 1.2); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float bl = pow(max(sin(uTime * (.8 + aS.w) + aS.x), 0.), 6.); vA = bl * uNight; gl_PointSize = uPx * .09 / -mv.z * (.6 + bl); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); float g = exp(-d * d * 28.) + exp(-d * d * 400.) * .8; gl_FragColor = vec4(vec3(.75, 1., .35) * g * vA * 1.4, 1.); }`
  });
  const ff = new THREE.Points(ffG, ffMat); ff.frustumCulled = false; scene.add(ff);
  // Mưa: vạch rơi quanh máy quay
  const RAIN_N = Q.mua, rP = new Float32Array(RAIN_N * 2 * 3), rS = new Float32Array(RAIN_N * 2 * 4);
  for (let i = 0; i < RAIN_N; i++) { const a = [Math.random(), Math.random(), Math.random(), Math.random()]; for (let k = 0; k < 2; k++) { rP[(i * 2 + k) * 3 + 1] = k; rS.set(a, (i * 2 + k) * 4); } }
  const rG = new THREE.BufferGeometry(); rG.setAttribute('position', new THREE.BufferAttribute(rP, 3)); rG.setAttribute('aS', new THREE.BufferAttribute(rS, 4));
  const rainU = { uTime: U.uTime, uRain: U.uRain, uCam: { value: new THREE.Vector3() }, uWind: U.uWind };
  const rainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: rainU,
    vertexShader: `attribute vec4 aS; uniform float uTime, uRain; uniform vec3 uCam, uWind; varying float vA; void main(){
      vec3 box = vec3(24., 14., 24.); vec3 v = vec3(uWind.x * uWind.z * 2., -9., uWind.y * uWind.z * 2.);
      vec3 p = aS.xyz * box + v * uTime * (.9 + aS.w * .2); p = mod(p - uCam + box * .5, box) + uCam - box * .5;
      p += v * .035 * position.y;
      vA = step(aS.w, uRain) * (.25 + .2 * position.y);
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(.78, .82, .88, vA); }`
  });
  const rain = new THREE.LineSegments(rG, rainMat); rain.frustumCulled = false; scene.add(rain);
  tienDo(0.56); await nhuong();

  // ---------- cập nhật môi trường theo giờ ----------
  const sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3(), tmpC = new THREE.Color(), tmpC2 = new THREE.Color();
  const K = {
    zenD: new THREE.Color('#3f78d0'), horD: new THREE.Color('#cfe2f0'), zenS: new THREE.Color('#3a4f8a'), horS: new THREE.Color('#f4a66a'),
    zenN: new THREE.Color('#050a1c'), horN: new THREE.Color('#141c34'), zenO: new THREE.Color('#7a8590'), horO: new THREE.Color('#b8bfc4'),
    sunH: new THREE.Color('#ff8a3a'), sunD: new THREE.Color('#fff1dc'), moon: new THREE.Color('#9fb4ff')
  };
  const env = { gio: 12, may: 0.2, mua: 0, gio_: 0.3, sunEl: 1, dem: 0 };
  function moiTruong(gio, may, mua, gioManh, camPos) {
    const a = (gio - 6) / 12 * Math.PI, maxEl = 62 * Math.PI / 180;
    const el = Math.sin(a) * maxEl * (gio >= 6 && gio <= 18 ? 1 : 1);
    sunDir.set(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el) * 0.85 + 0.3).normalize();
    const am = a + Math.PI; moonDir.set(Math.cos(am) * 0.8, Math.abs(Math.sin(am)) * 0.7 + 0.15, 0.35).normalize();
    const sy = sunDir.y, day = sm(-0.12, 0.12, sy), dusk = sm(0.45, 0.02, Math.abs(sy)) * sm(-0.2, 0.0, sy);
    const dem = 1 - sm(-0.16, 0.04, sy);
    env.sunEl = sy; env.dem = dem;
    // màu trời
    const zen = skyU.uZen.value, hor = skyU.uHor.value;
    zen.copy(K.zenN).lerp(K.zenD, day).lerp(K.zenS, dusk * 0.6);
    hor.copy(K.horN).lerp(K.horD, day).lerp(K.horS, dusk);
    zen.lerp(tmpC.copy(K.zenO).multiplyScalar(0.15 + day * 0.85), may * 0.75);
    hor.lerp(tmpC.copy(K.horO).multiplyScalar(0.12 + day * 0.88), may * 0.7);
    skyU.uSun.value.copy(sunDir); skyU.uMoon.value.copy(moonDir); skyU.uCloud.value = clamp(may + mua * 0.4, 0, 1);
    const sunC = skyU.uSunCol.value; sunC.copy(K.sunH).lerp(K.sunD, sm(0.02, 0.4, sy));
    U.uNight.value = dem;
    // đèn
    if (sy > -0.04) {
      sun.color.copy(sunC); sun.intensity = 3.1 * sm(-0.04, 0.14, sy) * (1 - may * 0.72) * (1 - mua * 0.5);
      sun.position.copy(camPos).addScaledVector(sunDir, 70);
    } else {
      sun.color.copy(K.moon); sun.intensity = 0.55 * (1 - may * 0.75);
      sun.position.copy(camPos).addScaledVector(moonDir, 70);
    }
    sun.target.position.set(camPos.x, 0, camPos.z);
    hemi.color.copy(zen).lerp(hor, 0.5); hemi.groundColor.set('#3a4a22').multiplyScalar(0.25 + day * 0.75);
    hemi.intensity = 0.35 + 0.25 * dem;
    U.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity * 0.35);
    U.uTrans.value = 0.55;
    // sương
    scene.fog.color.copy(hor).lerp(tmpC2.set('#9aa4ac').multiplyScalar(0.2 + day * 0.8), mua * 0.6);
    scene.fog.near = lerp(32, 8, mua); scene.fog.far = lerp(200, 70, mua);
    waterU.uFogC.value.copy(scene.fog.color); waterU.uFogN.value = scene.fog.near; waterU.uFogF.value = scene.fog.far;
    renderer.toneMappingExposure = lerp(0.72, 1.6, dem) * (1 + may * 0.12);
    U.uRain.value = mua;
    U.uWind.value.z = gioManh;
    scene.environmentIntensity = 1;
    capNhatEnv(false);
  }

  // ---------- vòng mô phỏng các vật nhỏ ----------
  const dummy = new THREE.Object3D();
  function capNhatVat(dt, t, camPos) {
    const wx = U.uWind.value.x * U.uWind.value.z, wz = U.uWind.value.y * U.uWind.value.z;
    // cánh rơi
    for (let i = roi.length - 1; i >= 0; i--) {
      const p = roi[i]; p.life += dt;
      if (!p.land) {
        p.w += dt * 3;
        p.vx += (wx * 0.8 - p.vx) * dt * 1.5 + Math.sin(p.w * 1.3) * dt * 0.8; p.vz += (wz * 0.8 - p.vz) * dt * 1.5 + Math.cos(p.w) * dt * 0.8;
        p.vy = -0.35 - 0.15 * Math.sin(p.w * 2);
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += dt * 3; p.rz += dt * 2.3;
        const gy = aoD(p.x, p.z) < 1 ? MAP.nuoc + 0.003 : cao(p.x, p.z) + 0.01;
        if (p.y <= gy) { p.y = gy; p.land = 1; p.rx = -Math.PI / 2 + (Math.random() - 0.5) * 0.3; p.rz = 0; }
      }
      if (p.life > 40) roi.splice(i, 1);
    }
    roiIM.count = roi.length;
    roi.forEach((p, i) => { dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.rx, p.ry, p.rz); const s = p.s * (p.life > 36 ? (40 - p.life) / 4 : 1); dummy.scale.set(s, s * 1.3, s); dummy.updateMatrix(); roiIM.setMatrixAt(i, dummy.matrix); roiCell.array[i] = p.cell; });
    roiIM.instanceMatrix.needsUpdate = true; roiCell.needsUpdate = true;
    // hạt bồ công anh
    let k = 0;
    for (let i = seeds.length - 1; i >= 0; i--) {
      const s = seeds[i]; s.life += dt;
      s.vx += (wx * 1.2 + Math.sin(t * 0.7 + s.ph) * 0.3 - s.vx) * dt * 0.8; s.vz += (wz * 1.2 + Math.cos(t * 0.6 + s.ph) * 0.3 - s.vz) * dt * 0.8;
      s.vy += (0.05 + Math.sin(t * 0.9 + s.ph) * 0.12 - s.vy) * dt * 0.6;
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      if (s.life > s.max || s.y < cao(s.x, s.z)) seeds.splice(i, 1);
    }
    seeds.forEach((s) => { const P = seedG.attributes.position.array; for (let q = 0; q < P.length; q += 3) { seedPos[k++] = s.x + P[q]; seedPos[k++] = s.y + P[q + 1]; seedPos[k++] = s.z + P[q + 2]; } });
    seedLines.geometry.setDrawRange(0, k / 3); seedLines.geometry.attributes.position.needsUpdate = true;
    // giọt nước
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]; d.life += dt; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      const gy = aoD(d.x, d.z) < 1 ? MAP.nuoc : cao(d.x, d.z);
      if (d.y < gy || d.life > 3) drops.splice(i, 1);
    }
    dropA.fill(0);
    drops.forEach((d, i) => { dropPos[i * 3] = d.x; dropPos[i * 3 + 1] = d.y; dropPos[i * 3 + 2] = d.z; dropA[i] = 1; });
    dropG.attributes.position.needsUpdate = true; dropG.attributes.aA.needsUpdate = true;
    // bướm: bay lượn giữa các đầu hoa đang nở, ban ngày
    const ngay = env.dem < 0.5 && env.sunEl > 0.08 && U.uRain.value < 0.4;
    buom.forEach((b, i) => {
      b.t -= dt;
      if (b.t < 0 || !b.dau) {
        if (b.nghi > 0) b.nghi = 0;
        const cands = plants.filter((p) => p.heads.length && p.st[0] > 0.7 && p.st[3] > 0.8 && p.g > 0.9 && Math.hypot(p.x - camPos.x, p.z - camPos.z) < 24);
        const p = cands.length ? cands[Math.floor(Math.random() * cands.length)] : null;
        if (p) { const h = p.heads[Math.floor(Math.random() * p.heads.length)], c = Math.cos(p.yaw), s = Math.sin(p.yaw), sc2 = p.s; b.dau = [p.x + (h[0] * c + h[2] * s) * sc2, p.y + h[1] * sc2 + 0.02, p.z + (-h[0] * s + h[2] * c) * sc2]; }
        else b.dau = [camPos.x + (Math.random() - 0.5) * 16, 1 + Math.random() * 1.5, camPos.z + (Math.random() - 0.5) * 16];
        b.t = 6 + Math.random() * 8;
      }
      const tgt = ngay ? b.dau : [b.x, -3, b.z];
      const dx = tgt[0] - b.x, dy = tgt[1] - b.y, dz = tgt[2] - b.z, d = Math.hypot(dx, dy, dz);
      if (d < 0.05 && ngay) { b.nghi = Math.min(1, b.nghi + dt * 2); b.vx *= 0.8; b.vy *= 0.8; b.vz *= 0.8; }
      else {
        b.nghi = Math.max(0, b.nghi - dt * 3);
        const sp = d > 1 ? 1.4 : 0.6;
        b.vx += (dx / (d + 0.01) * sp - b.vx) * dt * 2 + Math.sin(t * 5 + i) * dt * 2.5;
        b.vy += (dy / (d + 0.01) * sp - b.vy) * dt * 2 + Math.sin(t * 7.3 + i * 2) * dt * 3;
        b.vz += (dz / (d + 0.01) * sp - b.vz) * dt * 2 + Math.cos(t * 4.6 + i) * dt * 2.5;
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (Math.hypot(b.vx, b.vz) > 0.1) b.yaw = Math.atan2(b.vx, b.vz);
      dummy.position.set(b.x, b.y, b.z); dummy.rotation.set(0, b.yaw, 0); dummy.scale.setScalar(b.s); dummy.updateMatrix(); buomIM.setMatrixAt(i, dummy.matrix);
      buomCell.array[i * 2 + 1] = b.nghi > 0.5 ? 3 : 18 + (i % 5);
    });
    buomIM.instanceMatrix.needsUpdate = true; buomCell.needsUpdate = true;
    // ong
    ong.forEach((o, i) => {
      o.t -= dt;
      if (o.t < 0 || !o.dau) {
        const cands = plants.filter((p) => (p.id === 'oaihuong' || p.id === 'huongduong' || p.id === 'daquy' || p.id === 'cuchoami' || p.id === 'vantho') && p.st[0] > 0.6 && Math.hypot(p.x - camPos.x, p.z - camPos.z) < 18);
        const p = cands.length ? cands[Math.floor(Math.random() * cands.length)] : null;
        o.dau = p ? [p.x + (Math.random() - 0.5) * p.R * p.s, p.y + p.H * p.s * (0.7 + Math.random() * 0.3), p.z + (Math.random() - 0.5) * p.R * p.s] : null;
        o.t = 3 + Math.random() * 4;
      }
      if (o.dau && ngay) { o.x = o.dau[0] + Math.sin(t * 3.1 + o.ph) * 0.12; o.y = o.dau[1] + Math.sin(t * 5.3 + o.ph) * 0.05; o.z = o.dau[2] + Math.cos(t * 2.7 + o.ph) * 0.12; }
      else o.y = -5;
      dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(0, t * 2 + o.ph, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); ongIM.setMatrixAt(i, dummy.matrix);
    });
    ongIM.instanceMatrix.needsUpdate = true;
  }

  // ---------- trạng thái từng cây vào kết cấu ----------
  function dayTrangThai() {
    for (const p of plants) { const o = p.pid * 4; stData.set(p.st, o); stData.set(p.sw, ST_W * 4 + o); }
    for (const t of trees) { const o = t.pid * 4; stData.set(t.st, o); stData.set(t.sw, ST_W * 4 + o); }
    stTex.needsUpdate = true;
  }

  // ---------- chọn bằng tia ----------
  const ray = new THREE.Raycaster();
  function chonCay(ndc, maxD = 30) {
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    let best = null, bt = maxD;
    const test = (p, x, y, z, R, H) => {
      // tia gặp hình trụ đứng bán kính R, cao H
      const ox = o.x - x, oz = o.z - z, a = d.x * d.x + d.z * d.z, b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - R * R;
      const disc = b * b - 4 * a * c; if (disc < 0 || a < 1e-6) return;
      const sq = Math.sqrt(disc);
      for (const t of [(-b - sq) / (2 * a), (-b + sq) / (2 * a)]) {
        if (t < 0 || t > bt) continue;
        const yy = o.y + d.y * t; if (yy < y - 0.1 || yy > y + H) continue;
        bt = t; best = p; break;
      }
      // nhìn từ trên xuống: mặt đỉnh
      if (Math.abs(d.y) > 1e-4) { const t = (y + H - o.y) / d.y; if (t > 0 && t < bt) { const px = o.x + d.x * t - x, pz = o.z + d.z * t - z; if (px * px + pz * pz < R * R) { bt = t; best = p; } } }
    };
    for (const p of plants) { const s = p.s * (0.1 + 0.9 * p.g); test(p, p.x, p.y, p.z, Math.max(0.1, p.R * s * 0.8), Math.max(0.12, p.H * s)); }
    for (const t of trees) if (t.id !== 'xa') test(t, t.x, t.y, t.z, t.id === 'tre' ? 1.2 : 0.35, t.H);
    return best ? { p: best, t: bt } : null;
  }
  function chonDat(ndc, maxD = 45) {
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    let prev = 0;
    for (let t = 0.2; t < maxD; t += 0.2 + t * 0.02) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      const inWater = aoD(x, z) < 1.0;
      const gy = inWater ? MAP.nuoc : cao(x, z);
      if (y <= gy) {
        let a = prev, b = t;
        for (let k = 0; k < 8; k++) { const m = (a + b) / 2, xx = o.x + d.x * m, zz = o.z + d.z * m, w = aoD(xx, zz) < 1.0; if (o.y + d.y * m <= (w ? MAP.nuoc : cao(xx, zz))) b = m; else a = m; }
        const xx = o.x + d.x * b, zz = o.z + d.z * b;
        return { x: xx, y: o.y + d.y * b, z: zz, t: b, nuoc: aoD(xx, zz) < 1.0 };
      }
      prev = t;
    }
    return null;
  }
  function diDuoc(x, z) {
    if (Math.hypot(x, z) > MAP.bienR) return false;
    if (aoD(x, z) < 1.08) return false;
    for (const v of vatCan) if (Math.hypot(x - v[0], z - v[1]) < v[2]) return false;
    return true;
  }
  function trongDuoc(x, z, noi) {
    if (noi === 'ao') return aoD(x, z) < 0.86;
    if (aoD(x, z) < 1.12 || loiD(x, z) < 0.55 || Math.hypot(x, z) > MAP.bienR - 0.5) return false;
    for (const v of vatCan) if (Math.hypot(x - v[0], z - v[1]) < v[2] + 0.3) return false;
    return true;
  }

  // ---------- đổ bóng đất ướt dưới chân (vòng đất mới gieo) ----------
  const datMoiMat = new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 1, transparent: true, opacity: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const datMoiG = new THREE.CircleGeometry(1, 14); datMoiG.rotateX(-Math.PI / 2);
  function datMoi(x, z, r) { const m = new THREE.Mesh(datMoiG, datMoiMat); m.position.set(x, cao(x, z) + 0.012, z); m.scale.setScalar(r); m.receiveShadow = true; scene.add(m); return m; }

  capNhatEnv(true);
  return {
    renderer, scene, camera, U, plants, trees, env,
    themCay, boCay, capNhatMa, dayTrangThai, moiTruong, capNhatVat, chonCay, chonDat, diDuoc, trongDuoc, datMoi,
    thaRoi, thaHat, phunNuoc,
    giotNuoc(x, z, w) { waterU.uDrop.value.set(x, z, U.uTime.value, w); },
    datPx(px) { dropMat.uniforms.uPx.value = px; },
    camMua(pos) { rainU.uCam.value.copy(pos); GU.uCam.value.copy(pos); },
    capNhatSun(cam) { U.uSunV.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse); },
    doiChatLuong(pr) { renderer.setPixelRatio(pr); },
    banCay(p) { if (p.tree) return [{ mesh: p.trunk, idx: 0 }, { mesh: p.cm, idx: 0, all: true }]; const v = VAR.get(p.key); return [{ mesh: v.mesh, idx: p.idx }]; }
  };
}
