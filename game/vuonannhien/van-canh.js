// Vườn an nhiên - cảnh 3D: trời, ánh sáng, cây hoa, cây gỗ, côn trùng, mưa, hạt bay.
// Ánh sáng theo giờ thật (mặt trời đi từ đông sang tây qua phía nam), bóng đổ mềm, sương xa, mặt nước soi bóng.
// Để vườn rộng mà điện thoại vẫn chạy được, mỗi cây có ba mức: đủ nét khi đứng gần, rút gọn ở tầm vừa,
// và một thẻ ảnh chụp sẵn khi ở xa. Cây sau lưng thì không vẽ.
import * as THREE from '../game-bida/vendor/three.module.min.js';
import { buildSpecies, atlasTexture, HM } from './van-hinh.js?v=20261226e';
import './van-hoa.js?v=20261226e';
import { dungCay, anhLa } from './van-cay.js?v=20261226e';
import { taoDat, taoCo, taoNuoc, matNa, GLSL_NHIEU } from './van-nen.js?v=20261226e';
import { taoDo } from './van-do.js?v=20261226e';
import { taoThu } from './van-thu.js?v=20261226e';
import { taoCho } from './van-trong.js?v=20261226e';
import { MAP, TAU, clamp, lerp, sm, rng, aoD, loiD, bonD, cao, nen, vanCau, rungCanh, ctD, CT } from './van-dat.js?v=20261226e';
export { MAP, aoD, loiD, bonD, cao, nen };

// ---------- chèn shader cho cây cỏ ----------
const PL_HEAD = `
attribute vec3 aUv; attribute vec4 aPiv; attribute vec4 aAx; attribute vec4 aHd; attribute float aPid;
uniform sampler2D uSt; uniform float uStW; uniform float uTime; uniform vec3 uWind; uniform float uSwayK; uniform vec3 uBlue; uniform vec3 uPink;
varying vec3 vUv3; varying vec3 vOP; varying float vGoc;
vec3 rotA(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1. - c); }
`;
const PL_ST = `
vec4 st = texture2D(uSt, vec2((aPid + .5) / uStW, .25));
vec4 st2 = texture2D(uSt, vec2((aPid + .5) / uStW, .75));
float kw = aAx.w + .01; float kind = floor(mod(kw, 10.)); float fl = floor(kw / 10.); float isHead = mod(fl, 2.); float yawF = floor(fl / 2.);
vUv3 = aUv; vOP = position; vGoc = smoothstep(0., .3, position.y);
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
const FR_HEAD = GLSL_NHIEU + `
varying vec3 vUv3; varying vec3 vOP; varying float vGoc; uniform float uChup; uniform float uWet; uniform vec3 uSunV; uniform vec3 uSunCol; uniform float uTrans, uNight, uTime;
`;
const FR_COL = `
float pt = floor(vUv3.z + .5); float uu = vUv3.x; float vv = vUv3.y * 2. - 1.; float av = abs(vv); float vo = 0.;
if (pt == 1.) {
  float mid = 1. - smoothstep(.015, .07, av);
  float f = fract((uu - av * .5) * 9.); float lat = (1. - smoothstep(0., .09, min(f, 1. - f))) * step(.08, av) * (1. - av);
  diffuseColor.rgb *= (.84 + .16 * (1. - av)) * (1. + mid * .5 + lat * .25);
} else if (pt == 2.) {
  float soc = vn2(vec2(vv * 15., uu * 2.5)); diffuseColor.rgb *= (.84 + .3 * soc) * mix(.72, 1.08, smoothstep(0., .45, uu)) * (1. - .1 * smoothstep(.8, 1., av));
} else if (pt == 3.) {
  float nn = sin(vUv3.y * 25.13 + sin(uu * 37.) * 1.3) * .5 + .5;
  diffuseColor.rgb *= .8 + .3 * nn;
} else if (pt == 4.) {
  float ba = vUv3.y * 6.2832; vec2 bq = vec2(cos(ba), sin(ba)) * 2.6; float n1 = vn2(vec2(ba * 5.1, vOP.y * 1.7 + bq.x)), n3 = vn2(vec2(ba * 13., vOP.y * 5.)); float fw = fwidth(vUv3.y * 6.2832); vo = smoothstep(.2, .8, n1 * .65 + mix(n3, .5, smoothstep(.02, .1, fw)) * .35); vo = mix(.55, vo, 1. - smoothstep(.1, .42, fw));
  diffuseColor.rgb *= .6 + .75 * vo; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.1, .14, .04), smoothstep(.62, .85, vn2(vOP.xz * 6. + vOP.y * 1.5)) * smoothstep(2.2, 0., vOP.y) * .55);
} else if (pt == 8.) {
  float ba = vUv3.y * 6.2832, dc = vOP.y + length(vOP.xz) * .8; float fw = max(fwidth(ba) * 6., fwidth(dc) * 4.); float w1 = vn2(vec2(ba * 2., dc * 2.2)) * 2.2, r1 = abs(vn2(vec2(ba * 5.5 + w1, dc * 2.6)) - .5) * 2., r2 = abs(vn2(vec2(ba * 13. - w1, dc * 9. + 9.)) - .5) * 2.;
  vo = mix(smoothstep(.02, .4, r1) * .68 + smoothstep(0., .55, r2) * .32, .66, smoothstep(.3, 1.1, fw));
  diffuseColor.rgb *= .42 + .82 * vo; float la = vn2(vec2(ba * 1.1 + 4., dc * .9)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.2, 1.02) + vec3(.02, .028, .018), smoothstep(.55, .8, la) * vo);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .1, .03), smoothstep(.6, .85, vn2(vOP.xz * 6. + vOP.y * 1.5)) * smoothstep(1.6, 0., vOP.y) * .55);
} else if (pt == 6.) {
  if (uChup < .5) totalEmissiveRadiance += diffuseColor.rgb * vec3(.55, 1.5, .9) * uNight * (.7 + .3 * sin(uTime * 1.3 + vOP.x * 30.)) * (.35 + .75 * vn2(vec2(vUv3.y * 14., uu * 3.)));
} else if (pt == 7.) {
  diffuseColor.rgb *= .88 + .2 * vn2(vec2(vUv3.y * 26., uu * 5.));
} else if (pt == 5.) {
  float ba = vUv3.y * 6.2832; float vs = smoothstep(.7, .8, vn2(vec2(ba * 1.6 + 3., vOP.y * 11.))); float gs = smoothstep(.62, .8, vn2(vec2(ba * 2.5, vOP.y * 1.3 + 7.))) * smoothstep(1.8, .1, vOP.y); vo = 1. - max(vs, gs);
  diffuseColor.rgb = mix(diffuseColor.rgb * (.82 + .25 * vn2(vec2(ba * 3., vOP.y * 4.))), vec3(.05, .042, .038), max(vs, gs) * .9);
}
if (pt < 2.5) diffuseColor.rgb *= .5 + .5 * vGoc;
`;
const FR_TRANS = `
if (pt > .5 && pt < 2.5 && uChup < .5) { float bl = pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 3.); reflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * bl * uTrans; }
`;


// Ảnh chụp thẻ xa: lưu căn bậc hai của màu để vùng tối không bị vỡ dải.
const CHUP = '#include <dithering_fragment>\nif (uChup > .5) gl_FragColor.rgb = sqrt(clamp(gl_FragColor.rgb, 0., 1.));';
// Mép lá mịn: đổi alpha thành bề rộng một điểm ảnh, bù phần lá bị mỏng đi khi nhìn xa.
const SACMEP = (co, bu = .22) => `{ vec2 tx = vMapUv * ${co}.; vec2 dx = dFdx(tx), dy = dFdy(tx); float lod = max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))); float a0 = diffuseColor.a * (1. + lod * (${bu.toFixed(3)} + uChup * .12)); a0 = clamp((a0 - .45) / max(fwidth(a0), .08) + .5, 0., 1.); if (a0 < .04) discard; diffuseColor.a = uMin > .5 ? a0 : step(.5, a0); if (diffuseColor.a < .04) discard; }`;

// Tông màu như phim: vùng sáng mềm của AgX, thêm tương phản và độ tươi cho hoa lá.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { vec3 c = AgXToneMapping(color); c = pow(c, vec3(1.32)) * 1.24; float l = dot(c, vec3(.2126, .7152, .0722)); return clamp(mix(vec3(l), c, 1.3), 0., 1.); }');
export async function taoCanh(canvas, Q, tienDo) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: Q.aa, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Q.pr);
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 900);
  camera.layers.enable(1); camera.layers.enable(2);
  scene.fog = new THREE.Fog(0xcfd8e0, 30, 190);
  const nhuong = () => new Promise((r) => setTimeout(r, 0));

  // ----- đồng phục dùng chung -----
  const ST_W = 4096;                       // số cây tối đa có trạng thái riêng; ô 0 để dành cho cây tạo cảnh
  const stData = new Float32Array(ST_W * 2 * 4);
  stData.set([1, 0.35, 1, 1], 0);
  const stTex = new THREE.DataTexture(stData, ST_W, 2, THREE.RGBAFormat, THREE.FloatType);
  stTex.minFilter = stTex.magFilter = THREE.NearestFilter; stTex.needsUpdate = true;
  const U = {
    uTime: { value: 0 }, uWind: { value: new THREE.Vector3(1, 0, 0.3) }, uSt: { value: stTex }, uStW: { value: ST_W },
    uSunV: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uTrans: { value: 0.5 },
    uBlue: { value: new THREE.Color('#5a7ee0') }, uPink: { value: new THREE.Color('#f08ab8') }, uChup: { value: 0 }, uMin: { value: Q.aa ? 1 : 0 },
    uPush: { value: new THREE.Vector4(0, 0, 0.6, 0) }, uRain: { value: 0 }, uNight: { value: 0 }, uWet: { value: 0 }
  };

  function plantMaterial(swayK) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.58, metalness: 0 });
    const uk = { value: swayK };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uSwayK: uk });
      s.vertexShader = PL_HEAD + s.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n' + PL_ST + 'if (abs(kind - 4.) < .5) vColor.rgb = mix(uBlue, uPink, st.g) * vColor.r;')
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + PL_DEF)
        .replace('#include <begin_vertex>', 'vec3 transformed = P0;');
      s.fragmentShader = FR_HEAD + s.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + FR_COL)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = pt > 7.5 ? .94 : pt > 5.5 ? mix(.55, .2, uWet) : pt > 3.5 ? .92 : mix(roughnessFactor, .24, uWet);')
        .replace('#include <normal_fragment_maps>', 'if ((pt > 3.5 && pt < 5.5) || pt > 7.5) normal = goGhe(normal, -vViewPosition, vo, (pt > 7.5 ? .045 : .03) * smoothstep(16., 2., length(vViewPosition)));')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + FR_TRANS)
        .replace('#include <dithering_fragment>', CHUP);
    };
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    d.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uSwayK: uk });
      s.vertexShader = PL_HEAD + s.vertexShader.replace('#include <begin_vertex>', PL_ST + 'vec3 objectNormal = vec3(0., 1., 0.);\n' + PL_DEF + 'vec3 transformed = P0;');
    };
    return { m, d };
  }
  const PM = plantMaterial(0.07), PMtree = plantMaterial(0.0026);

  // ---------- trời ----------
  const skyU = {
    uSun: { value: new THREE.Vector3(0, 1, 0) }, uMoon: { value: new THREE.Vector3(0, 1, 0) }, uTime: U.uTime, uCloud: { value: 0.3 },
    uNight: U.uNight, uZen: { value: new THREE.Color('#4f86d8') }, uHor: { value: new THREE.Color('#cfe0ee') }, uSunCol: { value: new THREE.Color('#fff2dc') }, uPxA: { value: 0.0015 }
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `
      uniform vec3 uSun; uniform vec3 uMoon; uniform float uTime; uniform float uCloud; uniform float uNight; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSunCol; uniform float uPxA;
      varying vec3 vDir;
      float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      // mỗi lớp nhiễu xoay một góc khác nhau để mây không lộ ô lưới; ct: bớt chi tiết ở gần chân trời
      const mat2 XO = mat2(1.62, 1.18, -1.18, 1.62);
      float fbm(vec2 p, float ct){ float a = .5, s = 0.; for (int i = 0; i < 5; i++){ float k = i > 1 ? ct : 1.; s += a * mix(.5, vn(p), k); p = XO * p + 17.1; a *= .5; } return s; }
      float fbm(vec2 p){ return fbm(p, 1.); }
      // sao: chấm tròn mịn đặt lệch trong ô, cỡ tính theo điểm ảnh nên máy nào cũng tròn
      vec3 sao(vec3 d, float N, float ty, float to){
        vec3 a = abs(d); vec2 u; float m; if (a.x > a.y && a.x > a.z) { u = d.yz / a.x; m = d.x > 0. ? 1. : 2.; } else if (a.y > a.z) { u = d.xz / a.y; m = d.y > 0. ? 3. : 4.; } else { u = d.xy / a.z; m = d.z > 0. ? 5. : 6.; }
        vec2 q = u * N, c = floor(q); float h = h21(c + m * 71.3); if (h > ty) return vec3(0.);
        vec2 o = vec2(h21(c + m * 13.7 + 3.1), h21(c + m * 29.1 + 7.7)) * .6 + .2; float sang = h21(c + m * 5.3 + 11.); float r = uPxA * to * (.75 + 1.1 * sang * sang) * N, l = length(q - c - o);
        float nh = .78 + .22 * sin(uTime * (1.2 + 2.6 * h21(c + 5.)) + h * 300.);
        return mix(vec3(1., .82, .64), vec3(.72, .84, 1.), h21(c + m + 19.)) * exp(-l * l / (r * r)) * (.18 + 1.5 * sang * sang * sang) * nh;
      }
      void main(){
        vec3 d = normalize(vDir); float y = d.y; vec3 ss = vec3(0.);
        vec3 col = mix(uHor, uZen, pow(clamp(y, 0., 1.), .5));
        if (y < 0.) col = uHor * mix(1., .6, clamp(-y * 5., 0., 1.));
        float sd = max(dot(d, uSun), 0.);
        float day = 1. - uNight;
        col += uSunCol * (pow(sd, 6.) * .28 + pow(sd, 80.) * .6) * day * (1. - uCloud * .6);
        col += uSunCol * smoothstep(.99935, .9997, sd) * 14. * (1. - uCloud * .85) * day;
        if (uNight > .01) {
          float troi = uNight * (1. - uCloud * .9) * smoothstep(0., .22, y);
          vec3 truc = normalize(vec3(.42, .5, -.76)); float ng = dot(d, truc); float dai = exp(-ng * ng * 30.);
          if (dai > .02) { vec3 e1 = normalize(cross(truc, vec3(0., 1., 0.))), e2 = cross(truc, e1); vec2 g2 = vec2(atan(dot(d, e2), dot(d, e1)) * 2.4 + 9., ng * 2.6 + 4.); float b1 = fbm(g2 * 1.7), b2 = fbm(g2 * 2.6 + 31.); col += mix(vec3(.10, .12, .22), vec3(.24, .19, .24), b2) * dai * smoothstep(.3, .75, b1) * troi * .42; }
          ss = (sao(d, 17., .3, 1.15) * 1.7 + sao(d, 41., .26, .85) * .8 + sao(d, 83., .14 + dai * .45, .7) * .45) * troi;
          float md = dot(d, uMoon);
          { vec3 mx = normalize(cross(uMoon, vec3(0., 1., 0.))), my = cross(mx, uMoon); vec2 mp = vec2(dot(d, mx), dot(d, my)) * 42.; float dia = smoothstep(1.02, .96, length(mp)) * step(0., md); float bien = smoothstep(.42, .62, fbm(mp * 1.7 + 3.)); col = mix(col, vec3(1., .98, .92) * mix(1.5, .95, bien) * (.72 + .28 * sqrt(max(0., 1. - dot(mp, mp)))), dia * uNight * (1. - uCloud * .7)); }
          col += vec3(.15, .2, .35) * pow(max(md, 0.), 30.) * uNight * .4;
        }
        if (y > .005) {
          vec2 cp = d.xz / (y + .14) * 1.05 + vec2(uTime * .004, uTime * .0015); float ct = smoothstep(.02, .3, y);
          vec2 vo = vec2(vn(cp * .9 + 5.), vn(cp * .9 + 23.)) - .5; cp += vo * .55;
          float c = fbm(cp * 1.15, ct);
          float cov = mix(.6, .28, uCloud);
          float a = smoothstep(cov, cov + .2, c) * smoothstep(.01, .2, y);
          float th = smoothstep(cov - .02, cov + .42, fbm(cp * 1.15 + uSun.xz * .1, ct));
          vec3 cc = mix(vec3(1.), uHor, .25) * mix(1.12, .62, th);
          cc = mix(cc, vec3(.55, .58, .62), uCloud * .55);
          cc += uSunCol * pow(sd, 5.) * .55 * day;
          cc *= mix(vec3(1.), uSunCol, .8 * day); cc = mix(cc, uZen * 1.5 + vec3(.004), uNight * .97);
          col = mix(col, cc, a * .95); ss *= 1. - a;
        }
        col += ss;
        float az = atan(d.z, d.x); vec2 ac = vec2(cos(az), sin(az));
        float m0 = .045 + .15 * fbm(ac * 1.7 + 7.); float m1 = .035 + .095 * fbm(ac * 2.6 + 3.); float m2 = .015 + .05 * fbm(ac * 4.2 + 9.);
        vec3 haze = uHor * .78 + vec3(.0, .015, .03) * day;
        col = mix(col, haze * vec3(.98, 1.01, 1.05), .5 * smoothstep(m0 + .002, m0 - .002, y)); col = mix(col, haze * vec3(.86, .92, .96), .6 * smoothstep(m1 + .002, m1 - .002, y));
        col = mix(col, haze * vec3(.72, .8, .8), .7 * smoothstep(m2 + .0015, m2 - .0015, y));
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 160.;   // xoá vệt màu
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
  const sun = new THREE.DirectionalLight(0xffffff, 3), BONG = Q.bong;
  sun.castShadow = true;
  sun.shadow.mapSize.set(Q.sh, Q.sh);
  const sc = sun.shadow.camera; sc.left = -BONG; sc.right = BONG; sc.top = BONG; sc.bottom = -BONG; sc.near = 1; sc.far = 170;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target);
  const hemi = new THREE.HemisphereLight(0xbcd6ff, 0x4a5a2a, 0.5);
  scene.add(hemi);
  // quầng nắng
  const hv = document.createElement('canvas'); hv.width = hv.height = 128; { const c = hv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,240,210,.55)'); g.addColorStop(0.4, 'rgba(255,220,170,.16)'); g.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  const quang = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); quang.scale.setScalar(300); quang.layers.set(1); scene.add(quang);
  tienDo(0.04); await nhuong();

  // ---------- cây gỗ: danh sách trước, để biết chỗ nào rợp bóng ----------
  const goDs = MAP.cay.map((c, i) => [c[0], c[1], c[2], c[3], c[4] ?? (i * 2.4) % TAU, 1]).concat(rungCanh(Q.rung).map((c) => [...c, Math.hypot(c[1], c[2]) < MAP.bienR ? 1 : 0]));
  const RT = { soi: 4.1, bachduong: 2.1, bachqua: 2.4, phong: 2.5, dao: 1.8, mai: 1.6, anhdao: 3.5, phuongtim: 3.7, thong: 2.5, lieu: 3.4, tre: 1.9, co: 1.6, tudang: 2.8 };
  const bong = goDs.filter((t) => t[5]).map((t) => [t[1], t[2], RT[t[0]] * t[3] * 1.25, 0.72]);
  MAP.le.concat().forEach((l) => bong.push([l[1], l[2], 0.7, 0.35]));
  taoDat({ scene, U, Q }, bong);
  tienDo(0.14); await nhuong();
  const tamCo = { value: new THREE.Vector4(0, 0, 0, -1) }, mk = matNa(Q.gn > 180 ? 560 : 420);
  tienDo(0.2); await nhuong();
  const co = taoCo({ scene, U, Q }, mk, tamCo);
  const { u: waterU, o: nuoc } = taoNuoc({ scene, U, skyU });
  tienDo(0.27); await nhuong();
  const truocDo = scene.children.length, doVat = taoDo({ scene, U, Q }), doGoc = scene.children.slice(truocDo), vatCan = doVat.vat.slice(), chan = doVat.chan;
  tienDo(0.33); await nhuong();

  // ---------- chụp cây thành thẻ ảnh cho tầm xa ----------
  const chupCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 60), chupSc = new THREE.Scene();
  chupSc.add(new THREE.HemisphereLight(0xffffff, 0x8a9070, Math.PI * 0.92)); { const d = new THREE.DirectionalLight(0xffffff, 0.75); d.position.set(0.5, 2, 1.2); chupSc.add(d); }
  // Vẽ vào khung tạm có khử răng cưa rồi chép sang ô của bảng ảnh: bảng ảnh có khử răng cưa sẽ bị máy di động xoá các ô cũ sau mỗi lần vẽ.
  const tamRT = {}, chepSc = new THREE.Scene(), chepCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const chepMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor = texture2D(t, v); }' });
  chepSc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), chepMat));
  function chup(rt, x, y, w, h, vatThe, rong, day, dinh, goc = 0, xoay = 0) {
    const nhom = new THREE.Group(); vatThe.forEach(([geo, mat]) => { const im = new THREE.InstancedMesh(geo, mat, 1); im.setMatrixAt(0, new THREE.Matrix4()); if (!geo.attributes.aPid) geo.setAttribute('aPid', new THREE.InstancedBufferAttribute(new Float32Array(1), 1)); im.frustumCulled = false; im.userData.luu = geo.attributes.aPid; nhom.add(im); });
    const hh = (dinh - day) / 2, ty = (day + dinh) / 2; chupCam.left = -rong; chupCam.right = rong; chupCam.top = hh; chupCam.bottom = -hh; chupCam.updateProjectionMatrix();
    chupCam.position.set(Math.sin(xoay) * 25 * Math.cos(goc), ty + 25 * Math.sin(goc), Math.cos(xoay) * 25 * Math.cos(goc)); chupCam.lookAt(0, ty, 0);
    chupSc.add(nhom); const gio = U.uWind.value.z, ca = new THREE.Color(), al = renderer.getClearAlpha(); renderer.getClearColor(ca); U.uWind.value.z = 0; U.uChup.value = 1;
    const cu = renderer.getRenderTarget(), tam = tamRT[w] || (tamRT[w] = new THREE.WebGLRenderTarget(w, h, { samples: 4, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
    renderer.setRenderTarget(tam); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(chupSc, chupCam);
    rt.viewport.set(x, y, w, h); rt.scissor.set(x, y, w, h); rt.scissorTest = true; chepMat.uniforms.t.value = tam.texture;
    renderer.setRenderTarget(rt); renderer.render(chepSc, chepCam); renderer.setRenderTarget(cu);
    renderer.setClearColor(ca, al); U.uWind.value.z = gio; U.uChup.value = 0; chupSc.remove(nhom);
  }
  const hopBao = (ds) => { let R = 0, H = 0; ds.forEach((g) => { if (!g) return; const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const q = p[i] * p[i] + p[i + 2] * p[i + 2]; if (q > R) R = q; if (p[i + 1] > H) H = p[i + 1]; } }); return [Math.sqrt(R) * 1.03, H * 1.03]; };
  const khungAnh = (w, h) => new THREE.WebGLRenderTarget(w, h, { generateMipmaps: false, minFilter: THREE.LinearFilter, depthBuffer: false });
  // Thẻ xa: một lưới cho mọi loài, mỗi thẻ quay mặt về máy quay, pháp tuyến giả khối tròn.
  function taoThe(rt, cot, hang, toiDa, goc, hinhTron) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const a = new THREE.InstancedBufferAttribute(new Float32Array(toiDa * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(toiDa * 4), 4); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aA', a); g.setAttribute('aB', b); g.instanceCount = 0;
    const m = new THREE.MeshStandardMaterial({ map: rt.texture, side: THREE.DoubleSide, roughness: 0.85, alphaToCoverage: Q.aa }); m.customProgramCacheKey = () => 'the' + cot + hinhTron;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec4 aA, aB; uniform float uTime; uniform vec3 uWind; varying float vTon;\n' + s.vertexShader
        .replace('#include <uv_vertex>', `#include <uv_vertex>\nfloat oc = aB.x; vMapUv = (vec2(mod(oc, ${cot}.), floor(oc / ${cot}.)) + mix(vec2(.02), vec2(.98), vec2(aB.w > 0. ? uv.x : 1. - uv.x, uv.y))) / vec2(${cot}., ${hang}.); vTon = abs(aB.w);`)
        .replace('#include <beginnormal_vertex>', `vec2 huong = normalize(cameraPosition.xz - aA.xz + vec2(1e-4)); vec3 phai = vec3(huong.y, 0., -huong.x); vec3 objectNormal = normalize(phai * position.x * ${hinhTron ? '2.1' : '1.'} + vec3(0., ${hinhTron ? '(position.y - .42) * 1.7' : '1.1'}, 0.) + vec3(huong.x, .22, huong.y) * ${hinhTron ? '.75' : '.35'});`)
        .replace('#include <begin_vertex>', 'vec3 transformed = aA.xyz + phai * position.x * aB.y + vec3(0., position.y * aB.z, 0.); transformed.xz += uWind.xy * uWind.z * (.5 + .5 * sin(uTime * 1.2 + aA.x * .3 + aA.z * .2)) * position.y * position.y * aB.z * .018;');
      s.fragmentShader = 'uniform vec3 uSunV, uSunCol; uniform float uTrans, uMin, uChup; varying float vTon;\n' + s.fragmentShader
        .replace('#include <map_fragment>', `vec4 tA = texture2D(map, vMapUv); if (tA.a < .03) discard; vec3 cT = min(tA.rgb / tA.a, vec3(1.)); diffuseColor = vec4(cT * cT * vTon, tA.a);\n` + SACMEP(rt.width, hinhTron && Q.aa ? .1 : .24))
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 3.) * uTrans * .8;');
    };
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = false; o.layers.set(goc); scene.add(o);
    let n = 0;
    return { dau() { n = 0; }, them(x, y, z, oc, w, h, ton) { if (n >= toiDa) return; const i = n * 4; a.array[i] = x; a.array[i + 1] = y; a.array[i + 2] = z; b.array[i] = oc; b.array[i + 1] = w; b.array[i + 2] = h; b.array[i + 3] = ton; n++; }, xong() { g.instanceCount = n; a.needsUpdate = b.needsUpdate = true; } };
  }
  const AT = khungAnh(2048, 1024), OGO = 384, AG = khungAnh(OGO * 8, OGO * 4);
  for (const t of [AT, AG]) { t.texture.generateMipmaps = true; t.texture.minFilter = THREE.LinearMipmapLinearFilter; t.texture.anisotropy = 4; }
  const theHoa = taoThe(AT, 16, 8, 2800, 1, false), theGo = taoThe(AG, 8, 4, goDs.length, 0, true);

  // ---------- hệ cây hoa ----------
  const VAR = new Map(), plants = [], freePid = [];
  for (let i = ST_W - 1; i > 0; i--) freePid.push(i);
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), vv = new THREE.Vector3(), ss = new THREE.Vector3(), yAx = new THREE.Vector3(0, 1, 0);
  let soO = 0;
  const hat_ = (id, vi) => (vi + 1) * 31 + id.length;
  // Lưới của một mức chi tiết, chứa những cây đang ở mức đó
  function mucCay(geo, mat, dep, bongDo, lop) {
    const v = { geo, im: null, cap: 0, n: 0 };
    v.lon = (cap) => { if (v.im) { scene.remove(v.im); v.im.dispose(); } const im = new THREE.InstancedMesh(geo, mat, cap); im.customDepthMaterial = dep; im.castShadow = bongDo; im.receiveShadow = true; im.frustumCulled = false; im.layers.set(lop); im.count = 0; const a = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1); geo.setAttribute('aPid', a); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); v.im = im; v.pid = a; v.cap = cap; };
    v.dau = () => { v.n = 0; };
    v.them = (mat16, pid) => { if (v.n >= v.cap) { const cu = v.im, cp = v.pid, n = v.n; v.lon(Math.max(4, v.cap * 2)); if (cu) { v.im.instanceMatrix.array.set(cu.instanceMatrix.array.subarray(0, n * 16)); v.pid.array.set(cp.array.subarray(0, n)); } } v.im.instanceMatrix.array.set(mat16, v.n * 16); v.pid.array[v.n++] = pid; };
    v.xong = () => { if (!v.im) return; v.im.count = v.n; v.im.visible = v.n > 0; if (v.n) { v.im.instanceMatrix.needsUpdate = true; v.pid.needsUpdate = true; } };
    return v;
  }
  function bienThe(id, vi) {
    const key = id + ':' + vi; let v = VAR.get(key); if (v) return v;
    const meta = buildSpecies(id, vi, hat_(id, vi), 1);
    v = { key, id, vi, meta, m1: mucCay(meta.geo, PM.m, PM.d, true, 1), m0: null, oc: soO++ };
    const R = Math.max(meta.r * 1.15, meta.h * 0.12), day = meta.water ? -0.02 : -0.01, H = meta.h * 1.08;
    chup(AT, (v.oc % 16) * 128, Math.floor(v.oc / 16) * 128, 128, 128, [[meta.geo, PM.m]], R, day, H, 0.16); v.w = R * 2; v.hh = H - day;
    v.m1.lon(4); VAR.set(key, v); return v;
  }
  function duNet(v) { if (!v.m0) { const g = buildSpecies(v.id, v.vi, hat_(v.id, v.vi), 0).geo; v.m0 = mucCay(g, PM.m, PM.d, true, 1); v.m0.lon(4); } return v.m0; }
  function datMa(p) { const s = p.s * (0.1 + 0.9 * Math.pow(p.g, 0.7)); qq.setFromAxisAngle(yAx, p.yaw); m4.compose(vv.set(p.x, p.y, p.z), qq, ss.set(s, s, s)); m4.toArray(p.ma); p.co = s; }
  function themCay(rec) {
    if (!freePid.length) return null;
    const vi = rec.v || 0, v = bienThe(rec.id, vi), pid = freePid.pop(), M = v.meta;
    const p = { rec, id: rec.id, key: v.key, V: v, pid, x: rec.x, z: rec.z, y: M.water ? MAP.nuoc + 0.005 : cao(rec.x, rec.z) - 0.01, yaw: rec.yaw || 0, s: rec.s || 1, g: rec.g ?? 1,
      H: M.h, R: M.r, heads: M.heads, puff: !!M.puff, sw: [0, 0, 0, 0], st: [1, 0, 1, 1], ma: new Float32Array(16), xa: 99, moc: !!rec.moc };
    datMa(p); plants.push(p); canLoc = true; return p;
  }
  function boCay(p) { const i = plants.indexOf(p); if (i < 0) return; plants.splice(i, 1); freePid.push(p.pid); canLoc = true; }
  function capNhatMa(p) { datMa(p); canLoc = true; }

  // ---------- cây gỗ ----------
  const cardMats = {}, trees = [], MAU = new Map(), goTat = [];
  function cardMaterial(kind) {
    if (cardMats[kind]) return cardMats[kind];
    const tex = anhLa(kind), uk = { value: kind === 'lieu' || kind === 'tudang' ? 1 : 0 };
    const m = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.72, alphaToCoverage: Q.aa });
    const dau = 'attribute float aPid; attribute vec3 aC, aT; uniform sampler2D uSt; uniform float uStW, uTime, uRu; uniform vec3 uWind; varying vec3 vT;\n';
    const than = `vT = aT; vec3 wo = (instanceMatrix * vec4(aC, 1.)).xyz; vec4 st2 = texture2D(uSt, vec2((aPid + .5) / uStW, .75)); vec3 transformed = position;
      float ph = uTime * 1.2 + instanceMatrix[3].x * .3 + instanceMatrix[3].z * .2; vec3 lay = vec3(0.);
      lay.xz += (uWind.xy * uWind.z * (.5 + .5 * sin(ph)) * .012 + st2.xy * .12) * aC.y * aC.y * .3;
      float fl = sin(uTime * (3. + uWind.z * 5.) + wo.x * 5. + wo.y * 4. + position.x * 3.) * .02 * (.35 + uWind.z) + st2.z * sin(uTime * 23. + wo.x * 9.) * .05;
      lay += vec3(fl, fl * .5, fl * .7); if (uRu > .5) { float tr = 1. - aT.z; lay.xz += uWind.xy * uWind.z * (.35 + .5 * sin(uTime * 1.1 + wo.x * .6 + wo.z * .5 + tr * 1.2)) * tr * tr * .55; }
      transformed += lay * mat3(instanceMatrix) / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);`;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uRu: uk });
      s.vertexShader = dau + s.vertexShader.replace('#include <begin_vertex>', than);
      s.fragmentShader = 'uniform vec3 uSunV, uSunCol; uniform float uTrans, uChup, uMin; varying vec3 vT;\n' + s.fragmentShader
        .replace('#include <map_fragment>', '#include <map_fragment>\n{ float gm = length(vViewPosition); if (uChup < .5 && gm < 1.9 && fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) > smoothstep(.7, 1.9, gm)) discard; }\n' + '\n{ vec3 mt = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); diffuseColor.a *= smoothstep(.18, .58, abs(dot(mt, normalize(vViewPosition)))); }\n' + SACMEP(512, kind === 'tudang' ? 0.22 : kind === 'thong' ? (Q.aa ? 0.15 : 0.26) : Q.aa ? 0.05 : 0.09) + '\ndiffuseColor.rgb *= vT.x * mix(vec3(.84, .92, .8), vec3(1.14, 1.06, .92), vT.y);')
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (uChup < .5) reflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 3.) * uTrans * vT.x * 1.2; reflectedLight.indirectDiffuse *= .7 + .55 * vT.x;')
        .replace('#include <dithering_fragment>', CHUP);
    };
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.45 });
    d.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, { uRu: uk }); s.vertexShader = dau + s.vertexShader.replace('#include <begin_vertex>', than); };
    return (cardMats[kind] = { m, d });
  }
  let oGo = 0; const loai = [...new Set(goDs.map((t) => t[0]))];
  for (const kind of loai) {
    const soMau = ['soi', 'bachduong', 'thong', 'anhdao', 'phong'].includes(kind) ? 3 : ['tudang', 'tre', 'mai', 'dao'].includes(kind) ? 1 : 2, ds = [];
    for (let vi = 0; vi < soMau; vi++) {
      const b = dungCay(kind, vi), cm = b.la && cardMaterial(b.anh), [R, H] = hopBao([b.than, b.la]), oc = oGo++;
      chup(AG, (oc % 8) * OGO, Math.floor(oc / 8) * OGO, OGO, OGO, [[b.than, PMtree.m]].concat(b.la ? [[b.la, cm.m]] : []), R, -0.05, H, 0.05, vi * 1.3);
      const q = { ...b, oc, w: R * 2, hh: H + 0.05, than: mucCay(b.than, PMtree.m, PMtree.d, true, 0), la: b.la && mucCay(b.la, cm.m, cm.d, true, 0) }; q.than.lon(2); if (q.la) q.la.lon(2);
      ds.push(q);
    }
    MAU.set(kind, ds); tienDo(0.33 + 0.27 * (loai.indexOf(kind) + 1) / loai.length); await nhuong();
  }
  goDs.forEach(([id, x, z, s, yaw, gan], i) => {
    const ds = MAU.get(id), q = ds[i % ds.length], y = cao(x, z) - 0.05, ma = new Float32Array(16), sy = s * (0.94 + ((i * 37) % 13) / 100);
    m4.compose(vv.set(x, y, z), qq.setFromAxisAngle(yAx, yaw), ss.set(s, sy, s)); m4.toArray(ma);
    const t = { id, x, z, y, q, ma, s, ton: (0.86 + ((i * 53) % 29) / 100) * (i % 2 ? 1 : -1), pid: 0, H: q.H * sy, R: q.R * s, tree: true, sw: [0, 0, 0, 0], st: [1, 0, 1, 1], xa: 99 };
    if (gan) { t.pid = freePid.pop(); t.cards = null; trees.push(t); if (id === 'tudang') { for (const u of [-2.7, 0, 2.7]) for (const w of [-1.45, 1.45]) vatCan.push([x + u * Math.cos(yaw) + w * Math.sin(yaw), z - u * Math.sin(yaw) + w * Math.cos(yaw), 0.24, 'goc']); } else vatCan.push([x, z, { tre: 1.2, soi: 0.55, lieu: 0.5 }[id] ?? 0.36, 'goc']); }
    goTat.push(t);
  });
  const diemLa = (t) => { const c = t.q.tam[Math.floor(Math.random() * t.q.tam.length)]; vv.set(c[0], c[1], c[2]).applyMatrix4(m4.fromArray(t.ma)); return [vv.x, vv.y, vv.z]; };
  tienDo(0.62); await nhuong();

  // ---------- chọn mức chi tiết theo khoảng cách và hướng nhìn ----------
  let canLoc = true, locT = 0, hY = 9, hX = 1e9, hZ = 1e9, xep = 1, chamCay = null; const cho = [], huong = new THREE.Vector3();
  function locCay(dt) {
    const c = camera.position; camera.getWorldDirection(huong); const yaw = Math.atan2(huong.x, huong.z); locT -= dt;
    const doi = Math.abs(((yaw - hY + Math.PI * 3) % TAU) - Math.PI) > 0.12 || Math.hypot(c.x - hX, c.z - hZ) > 0.7;
    if (!canLoc && !doi && locT > 0) return; if (locT > 0.4 && !canLoc && !doi) return;
    canLoc = false; locT = 0.5; hY = yaw; hX = c.x; hZ = c.z;
    const l = Math.hypot(huong.x, huong.z) || 1, fx = huong.x / l, fz = huong.z / l, doc = l < 0.55, half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.max(camera.aspect, 1)) + 0.42, ch = Math.cos(Math.min(1.5, half));
    const trong = (dx, dz, d, r) => doc || d < 7 + r || dx * fx + dz * fz > ch * d - r;
    for (const v of VAR.values()) { v.m1.dau(); if (v.m0) v.m0.dau(); }
    theHoa.dau(); cho.length = 0;
    const g0 = Q.gan * xep, g1 = Q.vua * xep, g2 = Q.xa * xep;
    for (const p of plants) {
      const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); p.xa = d; if (d > g2 || !trong(dx, dz, d, 1)) { p.an = true; continue; } p.an = false;
      const co = Math.max(p.H, p.R) * p.co, n0 = g0 * (1.6 + 2.6 * co), v = p.V;
      if (p === chamCay || d < n0) { if (!v.m0) { if (p === chamCay || Q.gan === 0) duNet(v); else cho.push([d, v]); } (v.m0 || v.m1).them(p.ma, p.pid); }
      else if (d < g1 * (0.35 + 0.8 * Math.min(1.3, co))) v.m1.them(p.ma, p.pid);
      else theHoa.them(p.x, p.y - 0.01 * p.co, p.z, v.oc, v.w * p.co, v.hh * p.co, 0.82);
    }
    for (const v of VAR.values()) { v.m1.xong(); if (v.m0) v.m0.xong(); }
    theHoa.xong();
    for (const ds of MAU.values()) ds.forEach((q) => { q.than.dau(); if (q.la) q.la.dau(); });
    theGo.dau(); const gc = Q.cay * xep;
    for (const t of goTat) {
      const dx = t.x - c.x, dz = t.z - c.z, d = Math.hypot(dx, dz); t.xa = d;
      if (d < gc && (d < 16 || trong(dx, dz, d, t.R + 2))) { t.q.than.them(t.ma, t.pid); if (t.q.la) t.q.la.them(t.ma, t.pid); }
      else theGo.them(t.x, t.y, t.z, t.q.oc, t.q.w * t.s, t.q.hh * t.s, t.ton);
    }
    for (const ds of MAU.values()) ds.forEach((q) => { q.than.xong(); if (q.la) q.la.xong(); });
    theGo.xong();
  }
  // Dựng dần bản đủ nét cho những loài sắp tới gần, mỗi lần một loài để không khựng hình.
  let choT = 0;
  function dungDan(dt) { choT -= dt; if (choT > 0 || !cho.length) return; cho.sort((a, b) => a[0] - b[0]); const v = cho.shift()[1]; if (!v.m0) { duNet(v); canLoc = true; } choT = 0.12; }

  // ---------- hạt: cánh hoa rơi, hạt bồ công anh, giọt nước, bướm, ong, đom đóm, mưa ----------
  // Cánh hoa và lá rơi (atlas 8 ô: hồng, vàng, phong đỏ, trắng, tím, lá xanh, bạch quả)
  const roiTex = atlasTexture('roi');
  const roiMat = new THREE.MeshStandardMaterial({ map: roiTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7 });
  roiMat.onBeforeCompile = (s) => { s.vertexShader = 'attribute float aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x + aCell) / 8., uv.y);'); };
  const ROI_N = 320, roiGeo = new THREE.PlaneGeometry(1, 1), roiCell = new THREE.InstancedBufferAttribute(new Float32Array(ROI_N), 1);
  roiGeo.setAttribute('aCell', roiCell);
  const roiIM = new THREE.InstancedMesh(roiGeo, roiMat, ROI_N); roiIM.count = 0; roiIM.frustumCulled = false; scene.add(roiIM);
  const roi = [];
  function thaRoi(x, y, z, cell, n, spread = 1.2) {
    for (let i = 0; i < n && roi.length < ROI_N; i++) {
      roi.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread * 0.6, z: z + (Math.random() - 0.5) * spread, vx: 0, vy: 0, vz: 0, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, w: Math.random() * 6, s: cell === 2 || cell > 4 ? 0.06 + Math.random() * 0.04 : 0.025 + Math.random() * 0.015, cell, life: 0, land: 0 });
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
  // Ong (chấm vàng sẫm nhỏ, vo ve quanh hoa)
  const ongG = new THREE.SphereGeometry(0.008, 6, 4); ongG.scale(1, 0.8, 1.6);
  const ongIM = new THREE.InstancedMesh(ongG, new THREE.MeshStandardMaterial({ color: '#c89a2a', roughness: 0.5 }), Q.ong); ongIM.frustumCulled = false; scene.add(ongIM);
  const ong = []; for (let i = 0; i < Q.ong; i++) ong.push({ x: 0, y: -5, z: 0, dau: null, t: Math.random() * 10, ph: Math.random() * 6 });
  const thu = taoThu({ scene, U, Q, den: doVat.den, giotNuoc: (x, z, w) => waterU.uDrop.value.set(x, z, U.uTime.value, w) });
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
  const rain = new THREE.LineSegments(rG, rainMat); rain.frustumCulled = false; scene.add(rain);  tienDo(0.66); await nhuong();

  // ---------- cập nhật môi trường theo giờ ----------
  const tR = new THREE.Vector3(), tU = new THREE.Vector3(), tD = new THREE.Vector3(0, 1, 0);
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
      tD.copy(sunDir);
    } else {
      sun.color.copy(K.moon); sun.intensity = 0.55 * (1 - may * 0.75);
      tD.copy(moonDir);
    }
    // tâm vùng bóng nhích theo từng điểm ảnh của bản đồ bóng, để bóng không rung khi đi
    tR.crossVectors(yAx, tD).normalize(); tU.crossVectors(tD, tR); const o1 = 2 * BONG / Q.sh, tx = camPos.x + huong.x * BONG * 0.45, tz = camPos.z + huong.z * BONG * 0.45, ty = cao(camPos.x, camPos.z), pr = tx * tR.x + ty * tR.y + tz * tR.z, pu = tx * tU.x + ty * tU.y + tz * tU.z;
    sun.target.position.set(tx, ty, tz).addScaledVector(tR, Math.round(pr / o1) * o1 - pr).addScaledVector(tU, Math.round(pu / o1) * o1 - pu);
    sun.position.copy(sun.target.position).addScaledVector(tD, 80);
    sky.position.copy(camPos); quang.position.copy(camPos).addScaledVector(sunDir, 420); quang.material.color.copy(sunC); quang.material.opacity = 0.62 * sm(-0.06, 0.08, sy) * (1 - may * 0.75) * (1 - mua); quang.visible = quang.material.opacity > 0.01;
    doVat.dem(dem, mua);
    hemi.color.copy(zen).lerp(hor, 0.5); hemi.groundColor.set('#6e7446').multiplyScalar(0.25 + day * 0.75);
    hemi.intensity = 0.95 + 0.4 * dem;
    U.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity * 0.35);
    U.uTrans.value = 0.55;
    // sương
    scene.fog.color.copy(hor).lerp(tmpC2.set('#9aa4ac').multiplyScalar(0.2 + day * 0.8), mua * 0.6);
    scene.fog.near = lerp(lerp(26, 18, dusk), 6, mua); scene.fog.far = lerp(lerp(363, 286, may), 85, mua);
    waterU.uFogC.value.copy(scene.fog.color); waterU.uFogN.value = scene.fog.near; waterU.uFogF.value = scene.fog.far;
    renderer.toneMappingExposure = lerp(1.25, 2.7, dem) * (1 + may * 0.12);
    U.uRain.value = mua;
    U.uWind.value.z = gioManh;
    scene.environmentIntensity = 1;
    capNhatEnv(false);
  }
  // ---------- vòng mô phỏng các vật nhỏ ----------
  const dummy = new THREE.Object3D();
  function capNhatVat(dt, t, camPos, ngoiDu) {
    doVat.capNhat(dt, t, camPos, ngoiDu);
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
    const ngay = env.dem < 0.5 && env.sunEl > 0.08 && U.uRain.value < 0.4;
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
    return thu.capNhat(dt, t, camPos, plants, env, U.uRain.value, huong);
  }

  // ---------- trạng thái từng cây vào kết cấu ----------
  let ban = true;
  function dayTrangThai() {
    const ghi = (p) => { const o = p.pid * 4, o2 = ST_W * 4 + o, a = p.st, b = p.sw; if (Math.abs(stData[o] - a[0]) + Math.abs(stData[o + 1] - a[1]) + Math.abs(stData[o + 2] - a[2]) + Math.abs(stData[o + 3] - a[3]) > 1e-3 || Math.abs(stData[o2] - b[0]) + Math.abs(stData[o2 + 1] - b[1]) + Math.abs(stData[o2 + 2] - b[2]) > 1e-5) { stData.set(a, o); stData.set(b, o2); ban = true; } };
    for (const p of plants) ghi(p); for (const t of trees) ghi(t);
    if (ban) { stTex.needsUpdate = true; ban = false; }
  }

  // ---------- mặt nước soi bóng ----------
  const guong = Q.guong ? new THREE.WebGLRenderTarget(Q.guong, Q.guong, { type: THREE.HalfFloatType, samples: 0 }) : null, camG = new THREE.PerspectiveCamera(), vG = new THREE.Vector3(), lG = new THREE.Vector3();
  let khung = 0, coGuong = !!guong;
  waterU.uGuong.value = guong && guong.texture; waterU.uCoG.value = guong ? 1 : 0;
  function soiBong() {
    if (!coGuong) { waterU.uCoG.value = 0; return; }
    const c = camera.position, h = MAP.ho, dx = h.x - c.x, dz = h.z - c.z, d = Math.min(Math.hypot(dx, dz) - 18, Math.hypot(2 - c.x, -3 - c.z) - 5, c.x < -14 && c.x > -66 ? 6 : 99);
    if (d > 46 || (khung % (d < 14 ? 2 : 4))) return;
    // máy quay lật qua mặt nước
    camera.getWorldDirection(lG); vG.set(c.x, 2 * MAP.nuoc - c.y, c.z); lG.y = -lG.y; lG.add(vG);
    camG.position.copy(vG); camG.up.set(0, -1, 0); camG.up.set(0, 1, 0).reflect(new THREE.Vector3(0, 1, 0)); camG.lookAt(lG); camG.near = 0.3; camG.far = 700; camG.updateMatrixWorld(); camG.projectionMatrix.copy(camera.projectionMatrix); camG.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    waterU.uGM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camG.projectionMatrix).multiply(camG.matrixWorldInverse);
    // mặt phẳng cắt nghiêng: bỏ phần nằm dưới nước
    const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -MAP.nuoc + 0.04).applyMatrix4(camG.matrixWorldInverse), cp = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = camG.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
    cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w;
    const cu = renderer.getRenderTarget(); renderer.setRenderTarget(guong); renderer.clear(); renderer.render(scene, camG); renderer.setRenderTarget(cu); waterU.uCoG.value = 1;
  }
  function ve() {
    khung++;
    camera.updateMatrixWorld(); camera.getWorldDirection(huong); const l = Math.hypot(huong.x, huong.z) || 1; tamCo.value.set(camera.position.x, camera.position.z, huong.x / l * Math.min(1, l * 1.4), huong.z / l * Math.min(1, l * 1.4));
    renderer.shadowMap.needsUpdate = false; soiBong();
    renderer.shadowMap.needsUpdate = khung % (Q.shNhip || 1) === 0 || khung < 4;
    renderer.render(scene, camera);
  }

  // ---------- chọn bằng tia ----------
  const ray = new THREE.Raycaster();
  function chonCay(ndc, maxD = 30) {
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    let best = null, bt = maxD;
    const test = (p, x, y, z, R, H) => {
      const ox = o.x - x, oz = o.z - z, a = d.x * d.x + d.z * d.z, b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - R * R;
      const disc = b * b - 4 * a * c; if (disc < 0 || a < 1e-6) return;
      const sq = Math.sqrt(disc);
      for (const t of [(-b - sq) / (2 * a), (-b + sq) / (2 * a)]) { if (t < 0 || t > bt) continue; const yy = o.y + d.y * t; if (yy < y - 0.1 || yy > y + H) continue; bt = t; best = p; break; }
      if (Math.abs(d.y) > 1e-4) { const t = (y + H - o.y) / d.y; if (t > 0 && t < bt) { const px = o.x + d.x * t - x, pz = o.z + d.z * t - z; if (px * px + pz * pz < R * R) { bt = t; best = p; } } }
    };
    for (const p of plants) { if (p.xa > maxD + 2) continue; const s = p.s * (0.1 + 0.9 * p.g); test(p, p.x, p.y, p.z, Math.max(0.1 + p.xa * 0.006, p.R * s * 0.8), Math.max(0.12, p.H * s)); }
    for (const t of trees) { if (t.xa > maxD + 2) continue; if (t.id === 'tudang') { for (const v of vatCan) if (v[2] === 0.24 && Math.hypot(v[0] - t.x, v[1] - t.z) < 3.4) test(t, v[0], t.y, v[1], 0.3, 2.6); test(t, t.x, t.y + 2.2, t.z, 2.4, 1); } else { test(t, t.x, t.y, t.z, t.id === 'tre' ? 1.2 : 0.42 * t.s, t.H); if (t.H > 2.5 && t.id !== 'tre') test(t, t.x, t.y + t.H * 0.42, t.z, t.R * 0.62, t.H * 0.5); } }
    return best ? { p: best, t: bt } : null;
  }
  const matDat = (x, z) => { const v = vanCau(x, z); return v != null ? v : Math.max(nen(x, z), aoD(x, z) < 1 ? MAP.nuoc : -9); };
  function chonDat(ndc, maxD = 60) {
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    let prev = 0;
    for (let t = 0.2; t < maxD; t += 0.2 + t * 0.02) {
      if (o.y + d.y * t <= matDat(o.x + d.x * t, o.z + d.z * t)) {
        let a = prev, b = t; for (let k = 0; k < 8; k++) { const m = (a + b) / 2; if (o.y + d.y * m <= matDat(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; }
        const xx = o.x + d.x * b, zz = o.z + d.z * b; return { x: xx, y: o.y + d.y * b, z: zz, t: b, nuoc: aoD(xx, zz) < 1.0 && vanCau(xx, zz) == null };
      }
      prev = t;
    }
    return null;
  }
  function diDuoc(x, z) {
    if (Math.hypot(x, z) > MAP.bienR) return false;
    for (const v of vatCan) if (Math.abs(x - v[0]) < v[2] && Math.hypot(x - v[0], z - v[1]) < v[2]) return false;
    for (const c of chan) { const dx = x - c[0], dz = z - c[1]; if (Math.abs(dx) > 5 || Math.abs(dz) > 5) continue; if (Math.abs(dx * c[2] - dz * c[3]) < c[4] + 0.24 && Math.abs(dx * c[3] + dz * c[2]) < c[5] + 0.24) return false; }
    const c = vanCau(x, z); if (c != null) return true;
    return aoD(x, z) >= 1.06;
  }
  // Chỗ trồng: null nếu được, ngược lại là mã lý do. Cây to cần chỗ rộng, cây nhỏ trồng sát nhau hơn.
  const xetDat = taoCho({ goc: doGoc, vatCan, chan });
  const banKinh = (id, vi = 0) => bienThe(id, vi).meta.r;
  function xetCho(x, z, id, noi, bo) {
    const R = banKinh(id), k = xetDat(x, z, noi, R); if (k) return k;
    return plants.some((p) => p !== bo && Math.abs(p.x - x) < 1.3 && Math.abs(p.z - z) < 1.3 && Math.hypot(p.x - x, p.z - z) < clamp((R + p.R * p.s) * 0.8, 0.4, 1.2)) ? 'gan' : null;
  }
  // Vòng báo chỗ trồng: xanh là trồng được, đỏ là không
  const vongG = new THREE.RingGeometry(0.8, 1, 40); vongG.rotateX(-Math.PI / 2);
  const vong = new THREE.Mesh(vongG, new THREE.MeshBasicMaterial({ color: '#8fe06a', transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, fog: false, toneMapped: false }));
  vong.visible = false; vong.renderOrder = 20; vong.layers.set(1); scene.add(vong);
  const huongDat = new THREE.Vector3(), LEN = new THREE.Vector3(0, 1, 0);
  function datVong(q, id, duoc) {
    vong.visible = !!q; if (!q) return;
    const nuoc = aoD(q.x, q.z) < 1, e = 0.3; vong.position.set(q.x, nuoc ? MAP.nuoc + 0.03 : cao(q.x, q.z) + 0.05, q.z); vong.scale.setScalar(clamp(banKinh(id) + 0.06, 0.2, 0.7));
    if (nuoc) huongDat.copy(LEN); else huongDat.set(cao(q.x - e, q.z) - cao(q.x + e, q.z), 2 * e, cao(q.x, q.z - e) - cao(q.x, q.z + e)).normalize();
    vong.quaternion.setFromUnitVectors(LEN, huongDat); vong.material.color.set(duoc ? '#8fe06a' : '#ff5a3c');
  }

  // ---------- vòng đất mới gieo ----------
  const datMoiMat = new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 1, transparent: true, opacity: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const datMoiG = new THREE.CircleGeometry(1, 14); datMoiG.rotateX(-Math.PI / 2);
  function datMoi(x, z, r) { const m = new THREE.Mesh(datMoiG, datMoiMat); m.position.set(x, cao(x, z) + 0.012, z); m.scale.setScalar(r); m.receiveShadow = true; m.layers.set(1); scene.add(m); return m; }
  function boDatMoi(m) { if (m) scene.remove(m); }

  // Ảnh một loài cho Sổ thực vật (nền giấy, vẽ ra canvas)
  let rtSo = null;
  function anhSo(id, vi, cv) {
    const W = cv.width, Hh = cv.height; if (!rtSo) { rtSo = khungAnh(W, Hh); }
    const q = MAU.get(id); let R, H, vt;
    if (q) { const b = q[0]; R = b.R * 1.05; H = b.H * 1.03; vt = [[b.than.geo, PMtree.m]].concat(b.la ? [[b.la.geo, cardMats[b.anh].m]] : []); }
    else { const v = bienThe(id, vi), M = v.meta; R = M.r * 1.1; H = M.h * 1.04; vt = [[(Q.gan ? duNet(v) : v.m1).geo, PM.m]]; }
    const ty = Hh / W; let rong = R, cao_ = H; if (cao_ / (rong * 2) > ty) rong = cao_ / ty / 2; else cao_ = rong * 2 * ty;
    chup(rtSo, 0, 0, W, Hh, vt, rong, -cao_ * 0.03 - (cao_ - H) * 0.35, cao_ * 0.97 - (cao_ - H) * 0.35, 0.22, 0.6);
    const buf = new Uint8Array(W * Hh * 4); renderer.readRenderTargetPixels(rtSo, 0, 0, W, Hh, buf);
    const c = cv.getContext('2d'), im = c.createImageData(W, Hh);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = ((Hh - 1 - y) * W + x) * 4, o = (y * W + x) * 4, a = buf[i + 3]; if (!a) continue; for (let k = 0; k < 3; k++) im.data[o + k] = Math.min(255, buf[i + k] * 255 / a * 1.02); im.data[o + 3] = a; }
    c.putImageData(im, 0, 0);
  }

  capNhatEnv(true);
  return {
    renderer, scene, camera, U, plants, trees, env,
    themCay, boCay, capNhatMa, dayTrangThai, moiTruong, capNhatVat, chonCay, chonDat, diDuoc, xetCho, datVong, datMoi, boDatMoi, conCho: () => freePid.length > 0, locCay, dungDan, ve, anhSo, diemLa,
    thaRoi, thaHat, phunNuoc,
    ngamCay(p) { chamCay = p && !p.tree ? p : null; canLoc = true; },
    thu, ct: doVat.ct, goiCa: thu.goiCa,
    giotNuoc(x, z, w) { waterU.uDrop.value.set(x, z, U.uTime.value, w); },
    datPx(px) { dropMat.uniforms.uPx.value = px; skyU.uPxA.value = 1.05 / px; doVat.px.value = px; },
    camMua(pos) { rainU.uCam.value.copy(pos); },
    capNhatSun(cam) { U.uSunV.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse); },
    // Giảm tải khi máy chậm: k từ 1 xuống 0,35
    giamTai(k) { co.mat(k); xep = 0.55 + 0.45 * k; if (k < 0.6) { coGuong = false; Q.shNhip = 3; } canLoc = true; },
    doiChatLuong(pr) { renderer.setPixelRatio(pr); }
  };
}
