/* Rút khối - cảnh 3D (Three.js). Chỉ đọc trạng thái từ rk-luat.js để vẽ.
   Căn phòng là ảnh toàn cảnh dựng sẵn bằng Blender (tool/blender/rk_phong.py, rk_goi.py); gỗ, sơn và mặt bàn tính trong shader. */
import { DAI, RONG, CAO, TANG } from './rk-luat.js?v=20261224a';
import { SH } from './rk-anhsang.js?v=20261224a';

const NHIEU = `
float bam(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nh(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(bam(i),bam(i+vec3(1,0,0)),f.x),mix(bam(i+vec3(0,1,0)),bam(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(bam(i+vec3(0,0,1)),bam(i+vec3(1,0,1)),f.x),mix(bam(i+vec3(0,1,1)),bam(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* gỗ khối đặc: vòng năm quanh trục x, thớ chạy dọc x */
float van(vec3 q,float s,float day){vec3 o=vec3(s*37.,.9+s*2.3,.6+fract(s*7.3)*2.);
 float r=length((q+o).yz+.32*vec2(nh(vec3(q.x*.45+s*9.,q.yz*1.3)),nh(vec3(q.x*.4,q.zy*1.2+5.))));
 float v=fract(r*day+nh(q*vec3(.5,2.,2.)+s*5.)*.5);return smoothstep(0.,.75,v)*(1.-smoothstep(.86,1.,v));}
float tho(vec3 q,float s){return nh(vec3(q.x*2.2+s*11.,q.y*46.,q.z*46.));}
`;
const PHONG = `
uniform sampler2D uPhong; uniform float uSang;
vec3 phong(vec3 d,float mo){d=normalize(d);vec2 u=vec2(.5+atan(d.x,-d.z)*.15915494,.5+asin(clamp(d.y,-1.,1.))*.31830989);
 vec3 c=texture2D(uPhong,u,mo).rgb;return c*c;}
`;

export function taoCanh(T, canvas, anhPhong, context) {
  const rd = new T.WebGLRenderer({ canvas, context, antialias: true, powerPreference: 'high-performance' });
  rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap;
  rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.12;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.5, 200), U = { uPhong: { value: anhPhong }, uSang: { value: 1 }, uAo: { value: 1 } };
  anhPhong.wrapS = T.RepeatWrapping; anhPhong.minFilter = T.LinearMipmapLinearFilter; anhPhong.magFilter = T.LinearFilter; anhPhong.generateMipmaps = true; anhPhong.needsUpdate = true;

  // Ánh sáng: toàn cảnh căn phòng (SH), đèn trần đổ bóng, ánh chiều từ cửa sổ
  const lp = new T.LightProbe(); SH.forEach((c, i) => lp.sh.coefficients[i].set(c[0], c[1], c[2])); lp.intensity = 1.15; sc.add(lp);
  const den = new T.DirectionalLight(0xffdfb4, 3.1); den.position.set(-9, 21, 10); den.castShadow = true;
  den.shadow.mapSize.set(2048, 2048); den.shadow.bias = -0.0005; den.shadow.normalBias = 0.025; den.shadow.radius = 5;
  Object.assign(den.shadow.camera, { left: -11, right: 11, top: 13, bottom: -11, near: 2, far: 55 });
  den.target.position.set(0, 4, 0); sc.add(den, den.target);
  const chieu = new T.DirectionalLight(0xffb08c, 0.85); chieu.position.set(5, 6, -14); sc.add(chieu);

  // Căn phòng
  // Nền trải rộng hơn góc máy thật và nghiêng ít hơn, để lúc nào cũng thấy cửa sổ, kệ sách, dây đèn
  Object.assign(U, { uGoc: { value: 0 }, uNghieng: { value: 0 }, uRong: { value: new T.Vector2(1, 1) } });
  const vom = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: U,
    vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: PHONG + `uniform float uGoc,uNghieng;uniform vec2 uRong;varying vec2 u;
    void main(){vec3 d=vec3(u*uRong,-1.);float a=cos(uNghieng),b=sin(uNghieng);d=vec3(d.x,d.y*a+d.z*b,d.z*a-d.y*b);
     a=cos(uGoc);b=sin(uGoc);d=vec3(d.x*a+d.z*b,d.y,d.z*a-d.x*b);
     vec3 c=sqrt(phong(d,-12.));gl_FragColor=vec4(c*uSang,1.);}` }));
  vom.renderOrder = -1; vom.frustumCulled = false; sc.add(vom);

  const phanChieu = (sh, bong) => sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
   vec3 huong=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float fr=.035+.965*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);
   outgoingLight+=phong(huong,${bong})*fr*bongMat;
   #include <opaque_fragment>`);

  // Mặt bàn gỗ óc chó, viền đồng khảm
  const BK = 12.5, hg = [[0, 0], [BK - 0.35, 0], [BK - 0.12, -0.06], [BK, -0.22], [BK, -0.62], [BK - 0.12, -0.8], [BK - 0.4, -0.86], [0, -0.86]].map(p => new T.Vector2(p[0], p[1])).reverse();
  const mBan = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  mBan.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform float uAo;float bongMat=1.;' + NHIEU + PHONG)
      .replace('#include <color_fragment>', `
      float tam=floor(vO.z/2.1+.5),s=fract(tam*.37+.21);vec3 q=vec3(vO.x+tam*7.,vO.y,vO.z-tam*2.1)*.62;
      float v=van(q,s,3.2),t=tho(q*vec3(.6,.8,.8),s);
      vec3 go=mix(vec3(.115,.047,.02),vec3(.27,.128,.055),v*.75+.25*s)*(.72+.5*t);
      float ke=abs(vO.z-(tam*2.1))-1.05;go*=1.-.6*smoothstep(-.035,-.008,ke);
      float r=length(vO.xz),dong=smoothstep(.055,.035,abs(r-4.7));
      go=mix(go,vec3(.62,.36,.11),dong);bongMat=mix(.85+.4*t,2.6,dong);
      vec2 g=max(abs(vO.xz)-1.5,0.);float ao=1.-.72*uAo*exp(-length(g)*1.25);diffuseColor.rgb=go*ao;bongMat*=ao;`);
    phanChieu(sh, '5.');
  };
  const ban = new T.Mesh(new T.LatheGeometry(hg, 96), mBan); ban.receiveShadow = true; sc.add(ban);

  // Khối gỗ bo cạnh, hai đầu nhúng sơn
  const hinh = khoiBo(T, DAI, CAO, RONG, 0.07, 3);
  const mGo = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
  mGo.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSon;attribute vec2 aHat;varying vec4 vSon;varying vec2 vHat;varying vec3 vO,vNo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vNo=normal;vSon=aSon;vHat=aHat;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSon;varying vec2 vHat;varying vec3 vO,vNo;float bongMat=1.,laSon=0.;' + NHIEU + PHONG)
      .replace('#include <color_fragment>', `
      float s=vHat.x,v=van(vO,s,4.6),t=tho(vO,s);
      vec3 go=mix(vec3(.80,.56,.32),vec3(.60,.355,.165),v*.8)*(.84+.26*t)*(.9+.2*fract(s*13.7));
      laSon=smoothstep(-.006,.006,abs(vO.x)-(1.5-.36-.05*fract(s*5.1))+.012*(nh(vO*9.+s*20.)-.5));
      vec3 son=vSon.rgb*(.93+.1*t);
      float ke=1.-max(abs(vNo.x),max(abs(vNo.y),abs(vNo.z)));
      diffuseColor.rgb=mix(go,son,laSon)*(1.-1.1*ke);bongMat=mix(.42,1.35,laSon)*(1.-1.5*ke);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.62,.36,laSon);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vHat.y*(vec3(.30,.16,.05)+.7*vec3(1.,.62,.25)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5));');
    phanChieu(sh, '2.');
  };
  const TOI = 160, luoi = new T.InstancedMesh(hinh, mGo, TOI); luoi.castShadow = luoi.receiveShadow = true; luoi.frustumCulled = false; sc.add(luoi);
  const aSon = new T.InstancedBufferAttribute(new Float32Array(TOI * 4), 4), aHat = new T.InstancedBufferAttribute(new Float32Array(TOI * 2), 2);
  hinh.setAttribute('aSon', aSon); hinh.setAttribute('aHat', aHat);
  const SON = [[0.50, 0.055, 0.03], [0.80, 0.36, 0.035], [0.018, 0.125, 0.145]];

  // Bụi trong nắng và bụi bật lên khi đặt khối
  const NB = 70, NP = 36, vt = new Float32Array((NB + NP) * 3), co = new Float32Array(NB + NP), mo = new Float32Array(NB + NP), bay = [];
  for (let i = 0; i < NB; i++) { const a = i * 2.4, r = 3 + (i * 7 % 23) / 23 * 9; vt.set([Math.cos(a) * r, 1 + (i * 13 % 37) / 37 * 13, Math.sin(a) * r], i * 3); co[i] = 0.05 + (i % 5) * 0.022; }
  const hb = new T.BufferGeometry(); hb.setAttribute('position', new T.BufferAttribute(vt, 3)); hb.setAttribute('co', new T.BufferAttribute(co, 1)); hb.setAttribute('mo', new T.BufferAttribute(mo, 1));
  const uH = { value: 800 }, bui = new T.Points(hb, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uH },
    vertexShader: 'attribute float co,mo;uniform float uH;varying float m;void main(){m=mo;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(co*uH*1.74/-p.z,uH*.012);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying float m;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.78,.5)*m*smoothstep(1.,.15,d),1.);}' }));
  bui.frustumCulled = false; sc.add(bui);
  let ip = 0;

  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), rc = new T.Raycaster(), v2 = new T.Vector2();
  const NGHI = { goc: 0.62, cao: 0.26, phong: 1, y: 0 };
  const C = {
    cam, rd, W: 1, H: 1, sang: null, V: null,
    nguoi: { ...NGHI },                               // góc nhìn do người chơi chỉnh lúc rút khối
    dat: { goc: 0, cao: 0.5, phong: 1 },              // góc nhìn lúc đặt khối, vuốt được riêng
    goc: NGHI.goc, cao: NGHI.cao, xa: 30, yNhin: 4, lan: 0, tamXa: 0,
    dung(V) {
      C.V = V; luoi.count = V.khoi.length;
      V.khoi.forEach((o, i) => { const c = SON[(i * 5 + (i / 3 | 0)) % 3]; aSon.setXYZW(i, c[0], c[1], c[2], 1); aHat.setXY(i, ((i * 0.6180339 + 0.17) % 1), 0); });
      aSon.needsUpdate = aHat.needsUpdate = true; C.sang = null; U.uAo.value = 1;
    },
    veGoc() { C.nguoi = { ...NGHI, goc: C.goc }; },
    co(W, H, dpr) { C.W = W; C.H = H; rd.setPixelRatio(dpr); rd.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); uH.value = H * dpr; },
    to(o) { if (C.sang) aHat.setY(C.sang.id, 0); C.sang = o; if (o) aHat.setY(o.id, 1); aHat.needsUpdate = true; },
    xoay(dx, dy) {                                    // vuốt nền: lúc rút và lúc đặt có góc riêng
      const g = C.V && C.V.pha === 'treo' ? C.dat : C.nguoi; g.goc -= dx * 0.008; g.cao = Math.max(g === C.dat ? 0.12 : 0.03, Math.min(1.25, g.cao + dy * 0.006));
    },
    chum(ti, dy) {                                    // hai ngón: phóng to và dời lên xuống
      const g = C.V && C.V.pha === 'treo' ? C.dat : C.nguoi; g.phong = Math.max(0.42, Math.min(1.25, g.phong / ti));
      if (g === C.nguoi) g.y = Math.max(-6, Math.min(8, g.y + dy * 2 * C.xa * Math.tan(cam.fov * Math.PI / 360) / C.H));
    },
    tia(x, y) {
      rc.setFromCamera(v2.set(x / C.W * 2 - 1, 1 - y / C.H * 2), cam); luoi.boundingSphere = null;
      const k = rc.intersectObject(luoi)[0]; return k ? { o: C.V.khoi[k.instanceId], p: k.point, xa: k.distance } : null;
    },
    keo(dx, dy, xa) {
      const u = 2 * xa * Math.tan(cam.fov * Math.PI / 360) / C.H, a = C.goc;
      return { x: (Math.cos(a) * dx + Math.sin(a) * dy * 1.7) * u, z: (-Math.sin(a) * dx + Math.cos(a) * dy * 1.7) * u };
    },
    batTreo(T_) {                                     // bắt đầu đặt: quay cho khối đung đưa ngang màn hình
      const g = T_.truc === 'x' ? 0 : Math.PI / 2; C.dat = { goc: g + Math.round((C.goc - g) / Math.PI) * Math.PI + 0.32, cao: 0.52, phong: 1 };
    },
    tungBui(x, y, z, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = NB + ip; ip = (ip + 1) % NP; vt.set([x + Math.cos(a) * 1.2, y, z + Math.sin(a) * 0.9], k * 3); co[k] = 0.1 + Math.random() * 0.12; bay[ip] = { k, t: 0, vx: Math.cos(a) * (0.6 + Math.random()), vy: 0.3 + Math.random() * 0.8, vz: Math.sin(a) * (0.6 + Math.random()) }; } hb.attributes.co.needsUpdate = true; },
    ve(V, dt, t = 0) {
      let dinh = 0;
      for (const o of V.khoi) {
        const p = o.b.translation(), r = o.b.rotation(); M.compose(P.set(p.x, p.y, p.z), Q.set(r.x, r.y, r.z, r.w), S.set(1, o.h / CAO, 1)); luoi.setMatrixAt(o.id, M);
        if (o !== (V.treo && V.treo.o) && Math.hypot(p.x, p.z) < 4) dinh = Math.max(dinh, p.y + o.h / 2);
      }
      luoi.instanceMatrix.needsUpdate = true;
      if (V.pha === 'thua') U.uAo.value += (0.25 - U.uAo.value) * Math.min(1, dt * 2);

      const treo = V.pha === 'treo' || V.pha === 'cho', g = treo ? C.dat : C.nguoi, k = 1 - Math.exp(-dt * (treo ? 4.5 : 5.5));
      const tg = Math.tan(cam.fov * Math.PI / 360), cao = Math.max(CAO * TANG, V.tangMoi * CAO);
      let xa, y;
      if (treo) { xa = Math.max(3.55 / (tg * cam.aspect), 5.4 / tg) * g.phong; y = dinh - 0.9; }
      else { xa = Math.max((cao / 2 + 2.1) / tg, 3.1 / (tg * cam.aspect)) * g.phong + 1.5; y = cao / 2 - 0.1 + g.y; }
      if (V.pha === 'thua') { xa *= 1.18; y = 3; C.nguoi.goc += dt * 0.12; }
      C.goc += (g.goc - C.goc) * (C.nhanh ? 1 : k); C.cao += (g.cao - C.cao) * (C.nhanh ? 1 : k); C.xa += (xa - C.xa) * k; C.yNhin += (y - C.yNhin) * k;
      const c = Math.cos(C.cao); let yc = C.yNhin + Math.sin(C.cao) * C.xa; yc = Math.max(0.7, yc);
      cam.position.set(Math.sin(C.goc) * c * C.xa, yc, Math.cos(C.goc) * c * C.xa); C.lech += (C.lechDich - C.lech) * k; cam.lookAt(0, C.yNhin + C.lech * C.xa * tg, 0);
      U.uGoc.value = C.goc; U.uNghieng.value = C.cao * 0.42 - 0.07; U.uRong.value.set(0.52 * Math.max(0.62, cam.aspect), 0.52 * Math.max(1, 0.62 / cam.aspect));

      for (let i = 0; i < NB; i++) { const j = i * 3; vt[j] += Math.sin(t * 0.3 + i) * dt * 0.12; vt[j + 1] += dt * (0.05 + (i % 4) * 0.02); if (vt[j + 1] > 14) vt[j + 1] = 0.5; mo[i] = 0.1 + 0.12 * Math.sin(t * 0.7 + i * 1.7); }
      for (const b of bay) if (b && b.t < 1) { b.t += dt * 1.3; const j = b.k * 3, h = Math.exp(-b.t * 2.5); vt[j] += b.vx * dt * h; vt[j + 1] += b.vy * dt * h; vt[j + 2] += b.vz * dt * h; mo[b.k] = Math.max(0, 0.3 * (1 - b.t)); }
      hb.attributes.position.needsUpdate = hb.attributes.mo.needsUpdate = true;
      rd.render(sc, cam);
    },
    lech: 0, lechDich: 0, nhanh: false
  };
  return C;
}

/* Hộp bo tròn cạnh, pháp tuyến mượt ở phần bo */
function khoiBo(T, a, b, c, r, n) {
  const g = new T.BoxGeometry(1, 1, 1, n * 2 + 1, n * 2 + 1, n * 2 + 1).toNonIndexed(), p = g.attributes.position, N = g.attributes.normal, h = [a / 2 - r, b / 2 - r, c / 2 - r], v = new T.Vector3(), d = new T.Vector3();
  const m = n * 2 + 1;
  for (let i = 0; i < p.count; i++) {
    const L = [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round((x + 0.5) * m));      // chỉ số lưới 0..m
    const ax = [], lo = [];
    L.forEach((l, k) => { if (l <= n) { lo[k] = -h[k]; ax[k] = -(n - l) / n; } else { lo[k] = h[k]; ax[k] = (l - n - 1) / n; } });
    d.set(Math.tan(ax[0] * Math.PI / 4), Math.tan(ax[1] * Math.PI / 4), Math.tan(ax[2] * Math.PI / 4)).normalize();
    v.set(lo[0] + d.x * r, lo[1] + d.y * r, lo[2] + d.z * r); p.setXYZ(i, v.x, v.y, v.z); N.setXYZ(i, d.x, d.y, d.z);
  }
  return g;
}
