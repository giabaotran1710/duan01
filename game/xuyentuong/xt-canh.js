// Cảnh 3D của "Vật thể xuyên tường": khối sơn mài ba màu, tường có lỗ dán giấy, bóng đổ thật.
// Bóng trên tường không phải hình vẽ sẵn: mỗi khung hình khối được chiếu song song đúng theo hướng bay.
import * as THREE from '../game-bida/vendor/three.module.min.js';
const T = THREE, NUA = 1.5; // nửa cạnh khung chiếu bóng
const MAU = [[.70, .050, .022], [.012, .27, .23], [.86, .46, .060]];             // mặt son, mặt ngọc, mặt vàng
const TUONG = [[.25, .017, .010], [.005, .088, .082], [.27, .125, .010]];         // tường cùng tông, trầm hơn
const giua = (a, b, t) => a + (b - a) * t, kep = (x, a, b) => Math.max(a, Math.min(b, x)), em = t => t * t * (3 - 2 * t);

const NHIEU = `
float bam(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nh(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bam(i),bam(i+vec2(1,0)),f.x),mix(bam(i+vec2(0,1)),bam(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return nh(p)*.55+nh(p*2.1+7.)*.28+nh(p*4.3+3.)*.17;}`;

function anhSDF(ds) { // tối đa 4 lưới khoảng cách vào một ảnh
  const n = XTK.N * XTK.N, a = new Uint16Array(n * 4), h = T.DataUtils.toHalfFloat; ds.forEach((d, c) => { for (let i = 0; i < n; i++) a[i * 4 + c] = h(d[i]); });
  const t = new T.DataTexture(a, XTK.N, XTK.N, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

function tao(cv) {
  const gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.autoClear = false;
  const canh = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 90);
  let W = 1, H = 1, doc = true, tl = 1, dem = 0, tongDt = 0;

  // ---------- nền ----------
  const nen = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: { value: 0 }, uM: { value: new T.Vector3(.4, .1, .06) }, uP: { value: 0 }, uA: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.999,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uP,uA;uniform vec3 uM;${NHIEU}
void main(){vec2 p=v*vec2(uA,1.);float r=length(p-vec2(0.,.12)); vec3 c=mix(vec3(.021,.0065,.0055),vec3(.0035,.0016,.0024),smoothstep(.1,1.3,r)); c+=uM*.10*exp(-r*r*2.6); c*=.86+.22*fbm(p*3.+vec2(uT*.02,0.)); vec3 g=mix(vec3(.085,.033,.017),vec3(.011,.0045,.004),smoothstep(0.,1.5,length(p-vec2(.1,.1)))); c=mix(c,g*(.94+.1*fbm(p*5.)),uP); gl_FragColor=vec4(pow(c,vec3(.4545))+(bam(v*917.)-.5)/255.,1.);}` }));
  nen.frustumCulled = false; nen.renderOrder = -10; canh.add(nen);

  // ---------- khối ----------
  const uK = { uS: { value: null }, uC: { value: MAU.map(c => new T.Vector3(...c)) }, uSang: { value: 0 }, uDo: { value: 0 }, uHien: { value: 1 }, uTr: { value: 0 } };
  const vK = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: uK,
    vertexShader: 'varying vec3 vP,vW;varying mat3 vM;void main(){vP=position;vM=mat3(modelMatrix);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vP,vW;varying mat3 vM;uniform sampler2D uS;uniform vec3 uC[3];uniform float uSang,uDo,uHien,uTr;${NHIEU}
vec2 q(vec2 p){return (p+1.3)/2.6;}
vec3 S(vec3 p){return vec3(texture2D(uS,q(p.xy)).r,texture2D(uS,q(p.zy)).g,texture2D(uS,q(vec2(p.x,-p.z))).b);}
float F(vec3 p){vec3 s=S(p);return min(s.x,min(s.y,s.z));}
float hop(vec3 r,vec3 d,float a){return smoothstep(a-.10,a+.03,dot(r,normalize(d)));}
void main(){
  if(uHien<1.&&vW.y>mix(-2.,2.,uHien)+.12*nh(vW.xz*6.)) discard;
  vec3 s=S(vP);float e=.018;vec3 n;int k=0;vec2 uv;
  if(s.x<=s.y&&s.x<=s.z){k=0;n=-vec3(texture2D(uS,q(vP.xy+vec2(e,0.))).r-texture2D(uS,q(vP.xy-vec2(e,0.))).r,texture2D(uS,q(vP.xy+vec2(0.,e))).r-texture2D(uS,q(vP.xy-vec2(0.,e))).r,0.);uv=vec2(vP.z,vP.x+vP.y);}
  else if(s.y<=s.z){k=1;n=-vec3(0.,texture2D(uS,q(vP.zy+vec2(0.,e))).g-texture2D(uS,q(vP.zy-vec2(0.,e))).g,texture2D(uS,q(vP.zy+vec2(e,0.))).g-texture2D(uS,q(vP.zy-vec2(e,0.))).g);uv=vec2(vP.x,vP.z+vP.y);}
  else{k=2;vec2 c=vec2(vP.x,-vP.z);n=-vec3(texture2D(uS,q(c+vec2(e,0.))).b-texture2D(uS,q(c-vec2(e,0.))).b,0.,-(texture2D(uS,q(c+vec2(0.,e))).b-texture2D(uS,q(c-vec2(0.,e))).b));uv=vec2(vP.y,vP.x+vP.z);}
  vec3 no=normalize(n+1e-5);
  float ao=1.;ao*=clamp(1.-(F(vP+no*.10)+.10)*2.6,.35,1.);ao*=clamp(1.-(F(vP+no*.30)+.30)*1.15,.35,1.);
  vec3 nn=normalize(vM*no),V=normalize(cameraPosition-vW),r=reflect(-V,nn);
  vec3 c=k==0?uC[0]:k==1?uC[1]:uC[2];
  float vet=fbm(uv*vec2(2.2,5.));c*=.80+.42*vet;
  float vay=smoothstep(.83,.88,nh(uv*vec2(17.,21.)))*smoothstep(.45,.7,nh(uv*2.3+4.)); c=mix(c,vec3(.95,.60,.18),vay*.65);
  float a=min(max(s.x,s.y),min(max(s.y,s.z),max(s.x,s.z)));float w=max(fwidth(a),.004);float canhV=1.-smoothstep(.013,.013+w*1.5,a); 
  c=mix(c,vec3(1.,.64,.20),canhV);
  float d1=max(dot(nn,normalize(vec3(-.45,.75,.65))),0.),d2=max(dot(nn,normalize(vec3(.8,.1,.35))),0.),tr=.5+.5*nn.y;
  vec3 L=vec3(1.,.93,.82)*d1*1.18+vec3(.45,.60,.72)*d2*.42+mix(vec3(.16,.09,.07),vec3(.26,.24,.24),tr);
  vec3 o=c*L*ao;
  float fr=pow(1.-max(dot(nn,V),0.),4.);
  float sp=hop(r,vec3(-.6,.8,.5),.90)*.62+hop(r,vec3(.9,.25,.25),.93)*.35+hop(r,vec3(0.,.15,1.),.985)*.25;
  o+=sp*(.30+.5*canhV+.3*fr)*ao*vec3(1.,.95,.86)*(.75+.35*vet)+fr*.16*ao*vec3(1.,.8,.6);
  o+=vec3(1.,.72,.28)*uSang*(.10+.5*canhV+fr*.5);
  o=mix(o,vec3(.9,.10,.05),uDo*.65);
  if(uHien<1.) o+=vec3(1.,.7,.3)*smoothstep(.16,0.,abs(vW.y-mix(-2.,2.,uHien)));
  gl_FragColor=vec4(pow(o/(1.+max(o-.75,0.)*.55),vec3(.4545)),1.);}` });
  let khoi = new T.Mesh(new T.BufferGeometry(), vK); khoi.matrixAutoUpdate = false; khoi.frustumCulled = false; const nhomK = new T.Group(); nhomK.add(khoi); canh.add(nhomK);

  // ---------- chiếu bóng theo ba trục ----------
  const cBong = new T.Scene(); cBong.background = new T.Color(0); const khoiB = new T.Mesh(khoi.geometry, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide })); khoiB.matrixAutoUpdate = false; khoiB.frustumCulled = false; cBong.add(khoiB);
  const rt = [0, 1, 2].map(() => new T.WebGLRenderTarget(320, 320, { samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthBuffer: false }));
  const cb = [[0, 0, 5, 0, 1, 0], [-5, 0, 0, 0, 1, 0], [0, 5, 0, 0, 0, -1]].map(a => { const c = new T.OrthographicCamera(-NUA, NUA, NUA, -NUA, .1, 12); c.position.set(a[0], a[1], a[2]); c.up.set(a[3], a[4], a[5]); c.lookAt(0, 0, 0); return c; });

  // ---------- tấm tường ----------
  const vsT = 'varying vec2 vU;varying vec3 vW;void main(){vU=position.xy;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const fsT = `varying vec2 vU;varying vec3 vW;uniform sampler2D uL,uB;uniform vec3 uM;uniform vec2 uKho;uniform float uNoi,uCo,uXe,uKhop,uBao,uTat,uMo,uGiay,uT,uMem,uNut;${NHIEU}
float bong(vec2 p){vec2 q=(p/${NUA.toFixed(1)}+1.)*.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return texture2D(uB,q,uMem).r;}
void main(){
  vec2 p=vU;vec2 g=abs(p)-uKho+.16;float vien=length(max(g,0.))+min(max(g.x,g.y),0.)-.16; if(vien>0.) discard;
  vec2 t=(p+1.3)/2.6;vec2 kt=clamp(t,.004,.996);float d=uCo>.5?texture2D(uL,kt).r-length(t-kt)*2.6+uNoi:-1.;
  float s=smoothstep(.25,.75,bong(p))*(1.-uTat);
  float th=fbm(p*vec2(1.3,1.)*3.2),so=nh(vec2(p.x*46.,p.y*5.))*.5+nh(vec2(p.x*7.,p.y*60.))*.5;
  float dn=exp(-dot(p,p)*.13);
  vec3 giay=vec3(1.02,.70,.34)*(.74+.22*so+.18*th)*(.55+.48*dn);
  vec3 c;
  if(d>0.){
    float x=uXe*1.5-.25*length(p)-.35*nh(p*9.)-.12; if(x>0.) discard;
    c=giay*(1.0+.55*uKhop);
    c=mix(c,mix(vec3(.030,.008,.007),vec3(.50,.12,.012),uKhop*.42),s*.94);
    c+=vec3(1.,.75,.35)*smoothstep(.07,0.,d)*(.12+.6*uKhop);
    c+=vec3(1.,.55,.15)*smoothstep(-.12,0.,x)*step(.001,uXe);
  }else{
    vec3 m=mix(uM*(.52+.75*th),giay*.92,uGiay);
    float van=smoothstep(.62,.66,nh(p*2.1+9.))*smoothstep(.5,.8,nh(p*13.)); m+=vec3(.6,.33,.08)*van*.10*(1.-uGiay);
    c=m*(.45+1.05*dn);
    float kh=-vien; float net=smoothstep(.012,.0,abs(kh-.15)-.010)+smoothstep(.012,.0,abs(kh-.22)-.003); c=mix(c,vec3(.80,.46,.13)*(.45+.6*dn),clamp(net,0.,1.)*(1.-.65*uGiay));
    c=mix(c,mix(c*.10,vec3(.026,.009,.008),uGiay),s*(uGiay>.5?.90:.88));
    c=mix(c,vec3(1.,.13,.05),s*uBao*.62*(1.-uGiay));
    if(uCo>.5){c=mix(c,vec3(1.,.62,.20)*(.7+.9*uKhop),smoothstep(.034,.022,-d)*.95);c*=.72+.28*smoothstep(.034,.16,-d)+.28*step(-.034,d);}
    if(uNut>0.){float v=min(abs(nh(p*2.6+2.)-.5),abs(nh(p*4.7+11.)-.5));c*=1.-uNut*.8*smoothstep(.035,.0,v);}
  }
  gl_FragColor=vec4(pow(c/(1.+max(c-.8,0.)*.5),vec3(.4545)),uMo);}`;
  const vsC = 'attribute vec3 normal2;varying vec3 vN;varying float vZ;void main(){vN=mat3(modelMatrix)*normal2;vZ=position.z;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}';
  const fsC = 'varying vec3 vN;varying float vZ;uniform vec3 uM;uniform float uMo,uKhop;void main(){vec3 n=normalize(vN);float l=.35+.65*max(dot(n,normalize(vec3(-.3,.8,.4))),0.);vec3 c=mix(uM*.8,vec3(1.,.72,.30),.55+.35*uKhop)*l*(1.+vZ*2.2+.35*uKhop);gl_FragColor=vec4(pow(max(c,0.),vec3(.4545)),uMo);}';
  const DAY = .30;
  function thanh(d, noi, kho) { // thành trong của lỗ và cạnh ngoài của tấm
    const P = [], Q = [], n = XTK.N, b = 2 * XTK.R / n, tt = i => (i + .5) * b - XTK.R;
    const doan = (x0, y0, x1, y1, nx, ny) => { P.push(x0, y0, 0, x1, y1, 0, x1, y1, -DAY, x0, y0, 0, x1, y1, -DAY, x0, y0, -DAY); for (let i = 0; i < 6; i++) Q.push(nx, ny, 0); };
    if (d) for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) {
      const v = [d[r * n + c] + noi, d[r * n + c + 1] + noi, d[r * n + n + c + 1] + noi, d[r * n + n + c] + noi], X = [tt(c), tt(c + 1), tt(c + 1), tt(c)], Y = [tt(r), tt(r), tt(r + 1), tt(r + 1)], g = [];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (v[i] < 0 !== v[j] < 0) { const t = v[i] / (v[i] - v[j]); g.push([X[i] + (X[j] - X[i]) * t, Y[i] + (Y[j] - Y[i]) * t]); } }
      if (g.length < 2) continue; const gx = v[1] + v[2] - v[0] - v[3], gy = v[2] + v[3] - v[0] - v[1], l = Math.hypot(gx, gy) || 1;
      for (let i = 0; i + 1 < g.length; i += 2) doan(g[i][0], g[i][1], g[i + 1][0], g[i + 1][1], gx / l, gy / l);
    }
    const [a, h] = kho, k = .16; for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) for (let i = 0; i < 4; i++) { const u = i * Math.PI / 8, v = u + Math.PI / 8, f = t => [sx * (a - k + k * Math.cos(t)), sy * (h - k + k * Math.sin(t))]; doan(...f(u), ...f(v), sx * Math.cos(u), sy * Math.sin(u)); } doan(-a + k, h, a - k, h, 0, 1); doan(-a + k, -h, a - k, -h, 0, -1); doan(-a, -h + k, -a, h - k, -1, 0); doan(a, -h + k, a, h - k, 1, 0);
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal2', new T.Float32BufferAttribute(Q, 3)); return o;
  }
  function taoTam(o) { // {lo, noi, mat, kho:[a,b], truc:0|1|2, giay}
    const kho = o.kho || [2.15, 2.15], m = o.giay ? [.9, .75, .5] : TUONG[o.mat], mo = { value: 1 }, khop = { value: 0 }, uM = { value: new T.Vector3(...m) }, lo = o.lo ? anhSDF([o.lo]) : null;
    const u = { uL: { value: lo }, uB: { value: rt[o.truc || 0].texture }, uM, uKho: { value: new T.Vector2(...kho) }, uNoi: { value: o.noi || 0 }, uCo: { value: o.lo ? 1 : 0 }, uXe: { value: 0 }, uKhop: khop, uBao: { value: 0 }, uTat: { value: 0 }, uMo: mo, uGiay: { value: o.giay ? 1 : 0 }, uT: { value: 0 }, uMem: { value: 0 }, uNut: { value: 0 } };
    const g = new T.Group(), a = new T.Mesh(new T.PlaneGeometry(kho[0] * 2, kho[1] * 2), new T.ShaderMaterial({ uniforms: u, vertexShader: vsT, fragmentShader: fsT, transparent: true }));
    const b = new T.Mesh(thanh(o.lo, o.noi, kho), new T.ShaderMaterial({ uniforms: { uM, uMo: mo, uKhop: khop }, vertexShader: vsC, fragmentShader: fsC, side: T.DoubleSide, transparent: true }));
    b.visible = !o.giay; g.add(a, b); canh.add(g); g.matrixAutoUpdate = false; a.renderOrder = 1;
    const tam = { g, u, a, b, truc: o.truc || 0, mat: o.mat, kho, d: 20, lx: 0, ly: 0, dat(d, lx, ly) { this.d = d; this.lx = lx || 0; this.ly = ly || 0; const m = g.matrix, t = this.truc; if (t === 0) m.set(1, 0, 0, this.lx, 0, 1, 0, this.ly, 0, 0, 1, -d, 0, 0, 0, 1); else if (t === 1) m.set(0, 0, -1, d, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1); else m.set(1, 0, 0, 0, 0, 0, 1, -d, 0, -1, 0, 0, 0, 0, 0, 1); g.matrixWorldNeedsUpdate = true; }, xoa() { canh.remove(g); a.geometry.dispose(); a.material.dispose(); b.geometry.dispose(); b.material.dispose(); if (lo) lo.dispose(); } };
    tam.dat(20); return tam;
  }

  // ---------- khung vàng lướt qua, bụi vàng ----------
  const khung = (() => { const P = [], w = 3.1, h = 3.9; for (let i = 0; i < 9; i++) { const z = -i * 5; for (const [a, b, c, d] of [[-w, -h, w, -h], [w, -h, w, h], [w, h, -w, h], [-w, h, -w, -h]]) P.push(a, b, z, c, d, z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const m = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uZ: { value: 0 }, uA: { value: 1 }, uL: { value: new T.Vector2() } }, vertexShader: 'uniform float uZ;uniform vec2 uL;varying float z;void main(){vec3 p=position;p.z=mod(p.z+uZ+45.,45.)-37.;z=p.z;p.xy+=uL*clamp(-p.z/10.,0.,2.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float uA;varying float z;void main(){float a=smoothstep(-37.,-8.,z)*smoothstep(8.,3.,z);gl_FragColor=vec4(.86,.60,.28,a*.34*uA);}' })); m.frustumCulled = false; canh.add(m); return m; })();
  const bui = (() => { const n = 110, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = (Math.random() - .5) * 11; P[i * 3 + 1] = (Math.random() - .5) * 11; P[i * 3 + 2] = Math.random() * 30; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uZ: { value: 0 }, uT: { value: 0 }, uC: { value: 6 } }, vertexShader: 'uniform float uZ,uT,uC;varying float a;void main(){vec3 p=position;p.z=mod(p.z+uZ,30.)-22.;p.x+=sin(uT*.3+p.y)*.3;p.y+=cos(uT*.23+p.x*2.)*.3;vec4 v=viewMatrix*vec4(p,1.);a=smoothstep(-22.,-8.,p.z)*(.5+.5*sin(uT*2.+position.x*30.));gl_Position=projectionMatrix*v;gl_PointSize=uC*9./-v.z;}', fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.78,.40,smoothstep(.5,.1,r)*a*.55);}' })); m.frustumCulled = false; canh.add(m); return m; })();

  // ---------- mảnh vỡ và giấy vụn ----------
  const NM = 170, manh = new T.InstancedMesh((() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.4, 0, .6, -.3, 0, .1, .6, 0], 3)); return g; })(), new T.MeshBasicMaterial({ side: T.DoubleSide }), NM); manh.frustumCulled = false; canh.add(manh);
  const M = Array.from({ length: NM }, () => ({ t: 0 })), ma = new T.Matrix4(), mq = new T.Quaternion(), me = new T.Euler(), mv = new T.Vector3(), ms = new T.Vector3(), mc = new T.Color(); let ip = 0;
  for (let i = 0; i < NM; i++) manh.setColorAt(i, mc.setRGB(1, 1, 1));
  function van(o) { const i = ip = (ip + 1) % NM; Object.assign(M[i], { g: -3, c: .12, rx: Math.random() * 6, ry: Math.random() * 6, wx: (Math.random() - .5) * 12, wy: (Math.random() - .5) * 12 }, o, { t0: o.t }); manh.setColorAt(i, mc.setRGB(...o.m)); manh.instanceColor.needsUpdate = true; }
  function theoTruc(t, x, y, z) { return t === 0 ? [x, y, z] : t === 1 ? [-z, y, x] : [x, z, -y]; }
  function giayVun(tam) { const n = 42; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * .9, p = theoTruc(tam.truc, Math.cos(a) * r, Math.sin(a) * r, 0), v = theoTruc(tam.truc, Math.cos(a) * (1 + Math.random() * 3), Math.sin(a) * (1 + Math.random() * 3) + .8, 2 + Math.random() * 6); van({ x: p[0] + tam.lx, y: p[1] + tam.ly, z: p[2], vx: v[0], vy: v[1], vz: v[2], t: .7 + Math.random() * .6, c: .05 + Math.random() * .09, m: i % 4 ? [.98, .86, .62] : [1, .70, .25], g: -2.2 }); } }
  function manhVo(tam) { const m = TUONG[tam.mat].map(c => Math.pow(c, .4545)); for (let i = 0; i < 90; i++) { const x = (Math.random() - .5) * 2 * tam.kho[0], y = (Math.random() - .5) * 2 * tam.kho[1], p = theoTruc(tam.truc, x, y, 0), v = theoTruc(tam.truc, x * 1.6 + (Math.random() - .5) * 2, y * 1.4 + Math.random() * 2, 1 + Math.random() * 5), k = .7 + Math.random() * .6; van({ x: p[0] + tam.lx, y: p[1] + tam.ly, z: p[2] - (tam.truc ? 0 : tam.d), vx: v[0], vy: v[1], vz: v[2], t: .8 + Math.random() * .6, c: .16 + Math.random() * .42, m: i % 9 ? m.map(c => c * k) : [.95, .72, .32], g: -9 }); } }
  function capManh(dt) { for (let i = 0; i < NM; i++) { const m = M[i]; if (m.t > 0) { m.t -= dt; m.vy += m.g * dt; const k = 1 - 1.2 * dt; m.vx *= k; m.vz *= k; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.rx += m.wx * dt; m.ry += m.wy * dt; } const c = m.t > 0 ? m.c * Math.min(1, m.t / m.t0 * 2.5) : 0; mq.setFromEuler(me.set(m.rx || 0, m.ry || 0, 0)); ma.compose(mv.set(m.x || 0, m.y || 0, m.z || 0), mq, ms.setScalar(c)); manh.setMatrixAt(i, ma); } manh.instanceMatrix.needsUpdate = true; }

  // ---------- máy quay ----------
  // chạy: khối ở gần, tường ở xa lệch lên (màn dọc) hoặc lệch sang phải (màn ngang). phòng: nhìn vào góc ba bức
  const mq0 = { phong: 0, can: 0, rung: 0, zoom: 0, lech: 1, canX: 0, canY: 0, dichX: 0, hep: false }; const vt = new T.Vector3(), nt = new T.Vector3();
  function lechTuong() { return doc ? [0, 2.75] : [3.7, .15]; }
  function datCam() {
    const p = em(mq0.phong), [lx, ly] = lechTuong(), k = mq0.lech;
    const x0 = doc ? 0 : lx * .40 * k + mq0.dichX, y0 = doc ? .42 + ly * .27 * k : .1, z0 = 12, rong = doc ? 3.35 * Math.max(1, 1.95 * W / H) : 3.45 * W / H, f0 = 2 * Math.atan(rong / 2 / z0 * H / W);
    const xa = 15.5, dx = -.62, dy = .56, dz = .80, l = Math.hypot(dx, dy, dz), r2 = doc ? Math.max(7.5 * H / W, mq0.hep ? 7.3 * H / Math.max(200, H - 385) : 0) : 7.0, f1 = 2 * Math.atan(r2 / 2 / xa) * (1 - mq0.zoom * .22), d2 = doc ? -.35 : -.45;
    const nx = .3; const rx = dz / Math.hypot(dx, dz), rz = -dx / Math.hypot(dx, dz), tx = mq0.canX, ty = mq0.canY, ax = nx + rx * tx, ay = d2 + ty, az = -.3 + rz * tx; vt.set(giua(x0, dx / l * xa + ax, p), giua(y0, dy / l * xa + ay, p), giua(z0, dz / l * xa + az, p)); nt.set(giua(x0, ax, p), giua(y0, ay, p), giua(0, az, p));
    if (mq0.rung > 0) { const a = mq0.rung * mq0.rung * .30; vt.x += (Math.random() - .5) * a; vt.y += (Math.random() - .5) * a; nt.x += (Math.random() - .5) * a * .6; nt.y += (Math.random() - .5) * a * .6; }
    cam.position.copy(vt); cam.fov = giua(f0, f1, p) * 180 / Math.PI; cam.aspect = W / H; cam.lookAt(nt); cam.updateProjectionMatrix();
  }

  const A = {
    MAU, TUONG, may: mq0, uK, khung, nen, lechTuong, taoTam, giayVun, manhVo,
    datKhoi(K) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(K.P, 3)); g.setIndex(new T.BufferAttribute(K.I, 1)); khoi.geometry.dispose(); khoi.geometry = khoiB.geometry = g; if (uK.uS.value) uK.uS.value.dispose(); const day = new Float32Array(XTK.N * XTK.N).fill(9); uK.uS.value = anhSDF(K.S.map(s => s || day)); },
    goc(q, n) { const r = XTK.truc(q, n); khoi.matrix.set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1); khoi.matrixWorldNeedsUpdate = true; khoiB.matrix.copy(khoi.matrix); khoiB.matrixWorldNeedsUpdate = true; },
    nhomK, hienKhoi(b) { nhomK.visible = b; khoiB.visible = b; },
    rung(a) { mq0.rung = Math.max(mq0.rung, a); },
    kich() { const r = cv.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); doc = W / H < 1; const d = Math.min(window.devicePixelRatio || 1, 2) * tl; gl.setPixelRatio(d); gl.setSize(W, H, false); bui.material.uniforms.uC.value = H * d * .0045; nen.material.uniforms.uA.value = W / H; },
    laDoc: () => doc,
    ve(dt, t, trucs) {
      mq0.rung = Math.max(0, mq0.rung - dt * 2.4); khung.material.uniforms.uA.value = 1 - mq0.phong; bui.material.uniforms.uT.value = nen.material.uniforms.uT.value = t; nen.material.uniforms.uP.value = mq0.phong; khung.material.uniforms.uL.value.set(...lechTuong()).multiplyScalar(mq0.lech);
      capManh(dt); datCam();
      for (const i of trucs || [0]) { gl.setRenderTarget(rt[i]); gl.clear(); gl.render(cBong, cb[i]); }
      gl.setRenderTarget(null); gl.clear(); gl.render(canh, cam);
      // máy yếu: hạ độ nét dần thay vì để giật
      if (dt > 0 && dt < .2) { tongDt += dt; if (++dem >= 90) { const tb = tongDt / dem; dem = 0; tongDt = 0; if (tb > .026 && tl > .55) { tl = Math.max(.55, tl - .15); A.kich(); } } }
    },
    troi(v) { khung.material.uniforms.uZ.value += v; bui.material.uniforms.uZ.value += v; },
    anh() { return cv.toDataURL('image/jpeg', .92); }, gl, cam, canh,
  };
  A.kich(); return A;
}
window.XTC = { tao };
