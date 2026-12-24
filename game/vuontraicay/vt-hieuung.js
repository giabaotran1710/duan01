/* Vườn trái cây: hiệu ứng quả vỡ. Chỉ để nhìn, không đụng luật, điểm hay thời gian chờ của bàn chơi.
 * - Miếng quả: khối 3D nhỏ, rơi và va nhau bằng Rapier (thư viện dùng chung với Rút khối). Chưa có Rapier thì rơi theo công thức đơn giản.
 * - Nước quả: giọt bay rồi đọng lên bàn, chảy xuống và khô dần; vẽ bằng WebGL2 (mặt nước là một ảnh độ dày, mỗi khung cho chảy xuống).
 * Toạ độ: 1 đơn vị = 1 ô, x sang phải, y xuống dưới, z hướng ra người chơi; mặt bàn ở z = 0. */
import { taoAnhSang } from './vt-anhsang.js?v=20261224a';
const G = 27, BUOC = 1 / 60, TOI_DA = 42, GIOT = 320;
// kiwi, cam, chanh, nho, dâu, dưa hấu, việt quất: cách vỡ, cỡ, màu nước
const LOAI = [
  { nua: 1, r: .36, nuoc: [.45, .74, .2] }, { nua: 1, r: .37, nuoc: [1, .56, .08] }, { nua: 1, r: .32, nuoc: [1, .86, .2] },
  { bi: 4, r: .135, nuoc: [.5, .2, .66] }, { nua: 1, r: .35, nuoc: [.9, .1, .18] }, { nua: 1, r: .39, nuoc: [1, .27, .38] }, { bi: 3, r: .17, nuoc: [.27, .3, .78] }
];

const VS_QUA = `#version 300 es
in vec3 p,n;in vec3 u;uniform vec4 q;uniform vec3 c;uniform vec4 man;uniform vec2 o;uniform float s;out vec3 N,U,L;
vec3 xoay(vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 w=c+xoay(p*s);N=xoay(n);U=u;L=p;float g=1.+w.z*.07;vec2 t=man.xy+w.xy*man.z;vec2 m=man.xy+c.xy*man.z;t=m+(t-m)*g;
gl_Position=vec4(t.x/o.x*2.-1.,1.-t.y/o.y*2.,-w.z*.2,1.);}`;
const FS_QUA = `#version 300 es
precision highp float;in vec3 N,U,L;uniform int t;uniform float a;out vec4 F;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float nh(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 mui(float r,float g,float so,vec3 vo,vec3 cui,vec3 thit,vec3 sang){ // cam, chanh cắt ngang
 float x=fract(g/6.28318*so),k=min(x,1.-x)*6.28318/so*r;float v=smoothstep(.022,.05,k)*smoothstep(.07,.12,r)*(1.-smoothstep(.79,.83,r));
 vec3 m=mix(thit,sang,.55*nh(vec2(g*so*1.6,r*5.))+.25*r);m=mix(cui,m,v);return mix(m,vo,smoothstep(.89,.93,r));}
void main(){vec3 n=normalize(N),m;float r=length(U.xy),g=atan(U.y,U.x)+3.14159,bong=.5,ruot=U.z;
 if(ruot>.5){
  if(t==0){m=mix(vec3(.86,.93,.6),vec3(.42,.72,.16),smoothstep(.2,.42,r));m=mix(m,vec3(.3,.58,.12),smoothstep(.6,.92,r));m+=.1*nh(vec2(g*9.,r*2.));
   float x=(fract(g/6.28318*16.)-.5)*6.28318/16.*r,y=(r-.43-.03*sin(g*8.));m=mix(vec3(.09,.07,.05),m,smoothstep(.8,1.1,length(vec2(x/.034,y/.07))));m=mix(m,vec3(.45,.31,.15),smoothstep(.93,.96,r));}
  else if(t==1)m=mui(r,g,10.,vec3(.96,.45,.03),vec3(1.,.9,.68),vec3(1.,.5,.05),vec3(1.,.72,.24));
  else if(t==2)m=mui(r,g,9.,vec3(.97,.78,.08),vec3(1.,.98,.82),vec3(.98,.85,.25),vec3(1.,.96,.58));
  else if(t==4){vec2 q=vec2(U.x*1.1,U.y);float d=length(vec2(q.x*2.2,q.y+.12)*vec2(1.,.95));m=mix(vec3(1.,.93,.88),vec3(.98,.36,.36),smoothstep(.12,.6,d));m=mix(m,vec3(.82,.06,.12),smoothstep(.5,1.05,length(q*vec2(1.35,1.))));m+=.08*nh(vec2(g*14.,r*3.));}
  else{m=mix(vec3(1.,.36,.42),vec3(.93,.16,.26),r)+.06*nh(U.xy*9.);float x=(fract(g/6.28318*9.)-.5)*6.28318/9.*r,y=r-.52-.07*sin(floor(g/6.28318*9.)*2.4);m=mix(vec3(.1,.06,.05),m,smoothstep(.8,1.15,length(vec2(x/.04,y/.075))));
   m=mix(m,vec3(.97,.98,.85),smoothstep(.79,.82,r));m=mix(m,vec3(.62,.84,.42),smoothstep(.86,.9,r));m=mix(m,vec3(.1,.42,.18),smoothstep(.93,.96,r));}
  bong=.75;
 }else{vec3 e=normalize(L);float k=atan(e.y,e.x),z=e.z;
  if(t==0){m=vec3(.5,.35,.17)*(.8+.4*nh(vec2(k*9.,z*22.)));bong=.08;}
  else if(t==1){m=vec3(1.,.5,.04)*(.9+.16*nh(e.xy*17.+z*9.));bong=.45;}
  else if(t==2){m=vec3(1.,.83,.1)*(.92+.12*nh(e.xy*15.+z*9.));bong=.5;}
  else if(t==3){m=mix(vec3(.36,.1,.5),vec3(.66,.36,.86),.5-.5*n.y);bong=.9;}
  else if(t==4){m=mix(vec3(.93,.13,.17),vec3(.75,.03,.1),.5+.5*e.y);vec2 w=vec2(k*3.2+floor(z*6.)*.5,z*6.);vec2 f=fract(w)-.5;m=mix(vec3(1.,.86,.5),m,smoothstep(.1,.17,length(f*vec2(.8,1.))));m=mix(vec3(.2,.56,.2),m,smoothstep(-.9,-.74,e.y));bong=.6;}
  else if(t==5){float w=sin(k*9.+2.*nh(vec2(k*4.,z*5.)));m=mix(vec3(.08,.36,.14),vec3(.36,.68,.28),smoothstep(.1,.6,w));bong=.6;}
  else{m=mix(vec3(.16,.2,.52),vec3(.5,.58,.95),.5-.5*n.y);m=mix(m,vec3(.78,.83,1.),.25*nh(e.xy*5.));bong=.35;}
 }
 vec3 l=normalize(vec3(-.45,-.7,.75));float d=max(dot(n,l),0.),s=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),40.)*bong,v=pow(1.-max(n.z,0.),3.)*.25;
 m=m*(.5+.62*d)+s*vec3(1.,.98,.92)*.75+v*m;F=vec4(m*a,a);}`;
const VS_GIOT = `#version 300 es
in vec4 p;in vec4 m;uniform vec4 man;uniform vec2 o;uniform float k;out vec4 M;
void main(){M=m;vec2 t=man.xy+p.xy*man.z;gl_Position=vec4(t.x/o.x*2.-1.,1.-t.y/o.y*2.,0,1);gl_PointSize=max(2.,p.w*man.z*k*(1.+p.z*.12));}`;
const FS_GIOT = `#version 300 es
precision highp float;in vec4 M;out vec4 F;void main(){vec2 d=gl_PointCoord*2.-1.;float r=1.-dot(d,d);if(r<=0.)discard;float v=r*r*M.a;F=vec4(M.rgb*v,v);}`;
const VS_KHUNG = `#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
// mỗi nhịp: chỗ dày thì chảy xuống một điểm ảnh, chỗ mỏng bám lại; khô dần
const FS_CHAY = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D a;uniform vec2 e;uniform float kho;out vec4 F;
float h(float x){return fract(sin(x*91.7)*4375.5);}
float k(float d,float x){float c=floor(x/e.x/5.);return smoothstep(.3,1.,d)*(.3+.7*h(c));}
void main(){vec4 c=texture(a,v),t=texture(a,v+vec2(0,e.y)),l=texture(a,v-vec2(e.x,0)),r=texture(a,v+vec2(e.x,0));
 vec4 m=c*(1.-k(c.a,v.x))+t*k(t.a,v.x);m=mix(m,(l+r+m)/3.,.045);m*=kho;F=m.a<.012?vec4(0):m;}`;
const FS_NUOC = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D a,b;uniform vec2 e;out vec4 F;
float d(vec2 p){return min(texture(a,p).a,1.6)+texture(b,p).a*1.5;}
void main(){vec4 A=texture(a,v),B=texture(b,v)*1.5;float f=min(A.a,1.6)+B.a,vien=max(fwidth(f),.02);float m=smoothstep(.3-vien,.3+vien,f);if(m<=0.){F=vec4(0);return;}
 vec3 c=(A.rgb+B.rgb)/max(A.a+B.a,1e-4);float bay=B.a/max(A.a+B.a,1e-4);
 vec2 g=vec2(d(v+vec2(e.x,0))-d(v-vec2(e.x,0)),d(v+vec2(0,e.y))-d(v-vec2(0,e.y)));vec3 n=normalize(vec3(-g*1.5,.55));
 vec3 l=normalize(vec3(-.45,.75,.7));float s=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),46.);float w=pow(1.-n.z,1.5),bo=1.-smoothstep(.3,.62,f);
 c=mix(c*1.06,c*.62,max(w*.7,bo*.55))+.06*max(dot(n,l),0.);float al=m*mix(.4+.22*bo+.12*min(f,1.),.93,bay);al=max(al,s*.9*m);F=vec4(c*al+s*.85*m,al);}`;
const FS_BONG = `#version 300 es
precision highp float;in vec4 M;out vec4 F;void main(){float r=length(gl_PointCoord*2.-1.);F=vec4(0,0,0,(1.-smoothstep(.2,1.,r))*M.a);}`;

/* nửa quả: mặt cắt ở z = 0 quay về +z, vỏ cong về -z */
function luoi(t) {
  const V = [], M = 22, K = 7, L = LOAI[t], keo = (x, y, z) => t === 4 ? (() => { const w = y > -.3 ? 1 - .72 * Math.pow((y + .3) / 1.3, 1.7) : 1 - .25 * Math.pow((-.3 - y) / .7, 2); return [x * w * .96, y * 1.08, z * w * .8]; })() : t === 2 ? [x, y, z * 1.32] : t === 5 ? [x, y, z * .8] : [x, y, z];
  const dinh = (x, y, z, ruot) => { const p = keo(x, y, z); let n = ruot ? [0, 0, 1] : [x, y, z / (t === 2 ? 1.32 : t === 4 || t === 5 ? .8 : 1)]; if (!ruot && t === 4) n = [x, y * .75 + .28, z]; const d = Math.hypot(...n) || 1; V.push(...p, n[0] / d, n[1] / d, n[2] / d, x, y, ruot); };
  const cau = (a, b) => { const s = Math.sin(a); return [s * Math.cos(b), s * Math.sin(b), -Math.cos(a)]; };
  const cuoi = L.nua ? Math.PI / 2 : Math.PI, tang = L.nua ? K : K * 2;
  for (let i = 0; i < tang; i++) for (let j = 0; j < M; j++) {
    const a0 = cuoi * i / tang, a1 = cuoi * (i + 1) / tang, b0 = 6.28318 * j / M, b1 = 6.28318 * (j + 1) / M, A = cau(a0, b0), B = cau(a1, b0), C = cau(a1, b1), D = cau(a0, b1);
    [A, B, C, A, C, D].forEach(p => dinh(...p, 0));
  }
  if (L.nua) for (let j = 0; j < M; j++) { const b0 = 6.28318 * j / M, b1 = 6.28318 * (j + 1) / M; dinh(0, 0, 0, 1); dinh(Math.cos(b0), Math.sin(b0), 0, 1); dinh(Math.cos(b1), Math.sin(b1), 0, 1); }
  return V;
}

export function taoHieuUng(canvas, tuyChon = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'default' });
  if (!gl) return null;
  const nuaThuc = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  const ct = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; return { p, u: n => n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)), a: n => gl.getAttribLocation(p, n) }; };
  const P = { qua: ct(VS_QUA, FS_QUA), giot: ct(VS_GIOT, FS_GIOT), bong: ct(VS_GIOT, FS_BONG), chay: ct(VS_KHUNG, FS_CHAY), nuoc: ct(VS_KHUNG, FS_NUOC) };

  // lưới của bảy loại quả nằm chung một bộ đệm
  const doan = [], tat = []; let dau = 0; for (let t = 0; t < 7; t++) { const v = luoi(t); doan.push([dau / 9, v.length / 9]); dau += v.length; tat.push(v); }
  const vaoQua = gl.createVertexArray(); gl.bindVertexArray(vaoQua); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tat.flat()), gl.STATIC_DRAW);
  [['p', 0], ['n', 12], ['u', 24]].forEach(([n, o]) => { const a = P.qua.a(n); if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, o); } });
  const dem = new Float32Array((GIOT + TOI_DA * 2) * 8), bufGiot = gl.createBuffer();
  const vaoCho = c => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, bufGiot); [['p', 0], ['m', 16]].forEach(([n, o]) => { const a = c.a(n); if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 32, o); } }); return v; };
  gl.bindBuffer(gl.ARRAY_BUFFER, bufGiot); gl.bufferData(gl.ARRAY_BUFFER, dem.byteLength, gl.DYNAMIC_DRAW);
  const vaoGiot = vaoCho(P.giot), vaoBong = vaoCho(P.bong), vaoTrong = gl.createVertexArray();

  const S = taoAnhSang(gl, ct, VS_KHUNG, nuaThuc, (ds, k) => X.cham(ds, 1, 1.6, k));
  let W = 1, H = 1, net = 1, w2 = 1, h2 = 1, A = null, B = null, D = null, man = [0, 0, 40, 1];
  const taoAnh = () => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); nuaThuc ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w2, h2, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w2, h2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f }; };
  const bo = o => { if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); } };

  const manh = [], giot = []; let R = null, w = null, tinh = [], khoa = '', uot = 0, song = false, muc = 0, du = 0, chamT = 0, chamN = 0, khung = { l: 0, r: 8, d: 10 };
  const rd = (a, b) => a + Math.random() * (b - a), hull = {};

  function canh() {                                 // thành bàn và vật cản đứng yên
    if (!w) return; tinh.forEach(c => w.removeCollider(c, false)); tinh = [];
    const hop = (x, y, z, a, b, c, nay) => tinh.push(w.createCollider(R.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setRestitution(nay).setFriction(.5)));
    const { l, r, d } = khung, g = (l + r) / 2, n = (r - l) / 2 + 2;
    hop(g, d - 10, -.5, n, 30, .5, .25); hop(g, d - 10, 1.95, n, 30, .5, .1);                    // mặt bàn, tấm kính vô hình phía trước
    hop(l - .5, d - 10, .7, .5, 30, 1, .5); hop(r + .5, d - 10, .7, .5, 30, 1, .5); hop(g, d + .5, .7, n, .5, 1, .42);
    (khung.vat || []).forEach(([y, x]) => hop(x + .5, y + .5, .25, .47, .47, .3, .45));
  }
  function thanCua(t, r) {
    const L = LOAI[t]; if (L.bi) return R.ColliderDesc.ball(r);
    if (!hull[t]) { const v = luoi(t), o = [], co = new Set(); for (let i = 0; i < v.length; i += 9 * 5) { const k = [v[i], v[i + 1], v[i + 2]].map(x => x.toFixed(2)).join(); if (!co.has(k)) { co.add(k); o.push(v[i], v[i + 1], v[i + 2]); } } hull[t] = o; }
    return R.ColliderDesc.convexHull(new Float32Array(hull[t].map(x => x * r))) || R.ColliderDesc.ball(r * .8);
  }
  const boManh = i => { const m = manh[i]; if (m.b && w) w.removeRigidBody(m.b); manh.splice(i, 1); };
  function phun(x, y, z, mau, n, manhTay, ngan = 1) {
    n = Math.round(n * (muc ? .5 : 1));
    for (let i = 0; i < n && giot.length < GIOT; i++) { const a = rd(0, 6.283), s = rd(.25, 1) * manhTay, to = Math.random() < .3; giot.push({ x: x + Math.cos(a) * .12, y: y + Math.sin(a) * .12, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s - manhTay * .35, vz: rd(1, 5.5) * ngan, r: to ? rd(.16, .24) : rd(.07, .14), m: mau, t: 0 }); }
    song = true;
  }
  function themManh(x, y, t, d, huong) {
    if (manh.length >= (muc ? 16 : TOI_DA)) { if (manh[0].tuoi < .3) return; boManh(0); }
    const L = LOAI[t], r = L.r * rd(.92, 1.06), m = { t, r, p: { x: x + d[0] * .16, y: y + d[1] * .16, z: .45 }, song: rd(.8, 1.35), tuoi: 0, tat: 0, v: { x: d[0] * rd(1.4, 3.4), y: d[1] * rd(1, 2.4) - rd(3, 6.5), z: rd(.4, 2.4) } };
    // quay mặt cắt về phía người chơi để thấy ruột quả
    const n = [huong * d[0] * .55, huong * d[1] * .55 - .15, 1], k = Math.hypot(...n), nz = n[2] / k, tr = [-n[1] / k, n[0] / k], gc = Math.sqrt(2 * (1 + nz));
    m.q = { x: tr[0] / gc * 1, y: tr[1] / gc * 1, z: 0, w: gc / 2 }; m.w = { x: rd(-7, 7), y: rd(-7, 7), z: rd(-9, 9) };
    if (w) { m.b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(m.p.x, m.p.y, m.p.z).setRotation(m.q).setLinvel(m.v.x, m.v.y, m.v.z).setAngvel(m.w).setAngularDamping(.4)); w.createCollider(thanCua(t, r).setRestitution(.45).setFriction(.5).setDensity(1), m.b); }
    manh.push(m); song = true;
  }

  const X = {
    get coRapier() { return !!w; }, get so() { return { manh: manh.length, giot: giot.length, uot, muc, song, ...S.so }; },
    async napRapier(nguon) { const m = await nguon(); const r = m.default && m.default.World ? m.default : m; await r.init(); R = r; w = new R.World({ x: 0, y: G, z: 0 }); w.timestep = BUOC; canh(); },
    co(rong, cao, tiLe) { W = rong; H = cao; net = Math.min(tiLe || 1, muc ? 1 : 1.5); canvas.width = Math.round(W * net); canvas.height = Math.round(H * net); const k = Math.min(.8, 760 / Math.max(W, H)); w2 = Math.max(2, Math.round(W * k)); h2 = Math.max(2, Math.round(H * k)); [A, B, D].forEach(bo); A = taoAnh(); B = taoAnh(); D = taoAnh(); uot = 0; S.co(W, H, muc); },
    /* kỹ xảo hậu kỳ: xem vt-anhsang.js */
    tia(f, mau) { S.tia(f, mau); song = true; }, chop(x, y, mau) { S.chop(x, y, mau); song = true; }, sinh(x, y, mau) { S.sinh(x, y, mau); song = true; }, datAnh(...a) { S.datAnh(...a); },
    /* bàn nằm ở đâu trên màn (điểm ảnh CSS), ô rộng bao nhiêu, vùng chơi, các ô có vật cản, và laBan(y, x) cho biết ô đó có mặt bàn để nước đọng */
    datBan(x0, y0, o, l, r, d, vat, laBan) { man = [x0, y0, o, 1]; const k = [l, r, d, vat.join(';')].join('|'); khung = { l, r, d, vat, laBan }; if (k !== khoa) { khoa = k; canh(); } },
    /* quả loại t ở ô (cột x, hàng y) vỡ; coManh = false thì chỉ bắn nước */
    vo(x, y, t, coManh = true, mau) {
      const L = LOAI[t], cx = x + .5, cy = y + .5; phun(cx, cy, .35, mau || L.nuoc, 11, 5.2);
      if (!coManh || !L) return;
      if (L.bi) { for (let i = 0; i < (muc ? 2 : L.bi); i++) { const a = rd(0, 6.283); themManh(cx, cy, t, [Math.cos(a), Math.sin(a)], 1); } return; }
      const a = rd(-.7, .7) + (Math.random() < .5 ? 0 : Math.PI), d = [Math.cos(a), Math.sin(a)]; themManh(cx, cy, t, d, 1); if (!muc && manh.length < TOI_DA - 8) themManh(cx, cy, t, [-d[0], -d[1]], 1);
    },
    nuoc(x, y, mau, n = 14) { phun(x + .5, y + .5, .35, mau, n, 5.5); },
    xoa() { while (manh.length) boManh(0); giot.length = 0; uot = 0; du = 0; S.xoa(); if (A) for (const o of [A, B]) { gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } if (song) { song = false; this.lau(); } },
    lau() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    chay(dt) {
      if (!song || !A || gl.isContextLost()) return;
      // máy yếu: bớt giọt, bớt miếng, giảm nét; vẫn chậm thì báo cho game dùng lại hạt cũ
      if (dt > 0 && !this.giuNet) { chamT += dt; if (++chamN === 45) { const tb = chamT / 45; chamT = chamN = 0; if (tb > .028) { muc++; if (muc > 2) { this.hong = true; this.xoa(); return; } this.co(W, H, 1); } } }
      du = Math.min(du + dt, .08); let nhip = 0; const dong = [];
      while (du >= BUOC) { du -= BUOC; nhip++; this.nhip(dong); }
      if (nhip) this.chayNuoc(nhip, dong);
      S.nhip(dt); this.ve();
      if (!manh.length && !giot.length && uot <= 0 && !S.song) { song = false; this.lau(); }
    },
    nhip(dong) {
      if (w && manh.length) w.step();
      for (let i = manh.length - 1; i >= 0; i--) {
        const m = manh[i]; m.tuoi += BUOC;
        if (m.b) { const v = m.b.linvel(), va = Math.hypot(v.x - m.v.x, v.y - m.v.y - G * BUOC, v.z - m.v.z); m.p = m.b.translation(); m.q = m.b.rotation(); m.v = v; if (va > 4.5 && m.tuoi - m.tat > .12) { m.tat = m.tuoi; phun(m.p.x, m.p.y, m.p.z, LOAI[m.t].nuoc, 2, Math.min(3, va * .35), .6); } }
        else { const v = m.v; v.y += G * BUOC; m.p.x += v.x * BUOC; m.p.y += v.y * BUOC; m.p.z += v.z * BUOC; if (m.p.z < m.r || m.p.z > 1.2) { v.z *= -.4; m.p.z = Math.min(1.2, Math.max(m.r, m.p.z)); } if (m.p.y > khung.d - m.r) { m.p.y = khung.d - m.r; v.y *= -.42; v.x *= .8; } if (m.p.x < khung.l + m.r || m.p.x > khung.r - m.r) { v.x *= -.6; m.p.x = Math.min(khung.r - m.r, Math.max(khung.l + m.r, m.p.x)); }
          const q = m.q, o = m.w, h = BUOC / 2; const nx = q.x + h * (o.x * q.w + o.y * q.z - o.z * q.y), ny = q.y + h * (o.y * q.w + o.z * q.x - o.x * q.z), nz = q.z + h * (o.z * q.w + o.x * q.y - o.y * q.x), nw = q.w - h * (o.x * q.x + o.y * q.y + o.z * q.z), d = Math.hypot(nx, ny, nz, nw); m.q = { x: nx / d, y: ny / d, z: nz / d, w: nw / d }; }
        if (m.tuoi > m.song && !m.het) { m.het = m.tuoi; phun(m.p.x, m.p.y, m.p.z, LOAI[m.t].nuoc, 3, 2.2, .5); }
        if (m.het && m.tuoi - m.het > .16 || m.p.y > khung.d + 6) boManh(i);
      }
      for (let i = giot.length - 1; i >= 0; i--) {
        const g = giot[i]; g.t += BUOC; g.vy += G * .62 * BUOC; g.vz -= 17 * BUOC; g.x += g.vx * BUOC; g.y += g.vy * BUOC; g.z += g.vz * BUOC;
        if (g.z <= 0) { if (g.x > khung.l && g.x < khung.r && g.y < khung.d && (!khung.laBan || khung.laBan(Math.floor(g.y), Math.floor(g.x)))) { dong.push(g); uot = 1.9; } giot.splice(i, 1); } else if (g.t > 1.6) giot.splice(i, 1);
      }
      uot -= BUOC;
    },
    chayNuoc(nhip, dong) {
      gl.disable(gl.DEPTH_TEST); gl.viewport(0, 0, w2, h2); gl.disable(gl.BLEND); gl.bindVertexArray(vaoTrong); gl.useProgram(P.chay.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.chay.u('a'), 0); gl.uniform2f(P.chay.u('e'), 1 / w2, 1 / h2); gl.uniform1f(P.chay.u('kho'), .986);
      if (uot > 0) for (let i = 0; i < nhip * 2; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, B.f); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.drawArrays(gl.TRIANGLES, 0, 3); [A, B] = [B, A]; }
      if (dong.length) this.diem(A, dong, .62, 2.5);
    },
    diem(dich, ds, dam, to) {                       // cộng các giọt vào ảnh độ dày
      gl.bindFramebuffer(gl.FRAMEBUFFER, dich.f); gl.viewport(0, 0, w2, h2); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); this.cham(ds, dam, to, w2 / W);
    },
    cham(ds, dam, to, k) {
      gl.useProgram(P.giot.p); let n = 0; for (const g of ds) { if (n >= GIOT) break; dem.set([g.x, g.y, Math.max(0, g.z), g.r * to, ...g.m, dam], n++ * 8); }
      gl.bindBuffer(gl.ARRAY_BUFFER, bufGiot); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dem, 0, n * 8); gl.bindVertexArray(vaoGiot); gl.uniform4f(P.giot.u('man'), ...man); gl.uniform2f(P.giot.u('o'), W, H); gl.uniform1f(P.giot.u('k'), k * 2); if (n) gl.drawArrays(gl.POINTS, 0, n);
    },
    ve() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, D.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); if (giot.length) this.diem(D, giot, .8, 1.25); const sang = S.song; if (sang) S.chuanBi(man); gl.clearColor(0, 0, 0, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (sang) S.veBan(man);
      if (manh.length) {                            // bóng đổ của miếng quả lên bàn
        let n = 0; for (const m of manh) { const k = m.het ? Math.max(0, 1 - (m.tuoi - m.het) / .16) : 1; dem.set([m.p.x + m.p.z * .22, m.p.y + m.p.z * .3, 0, m.r * (1.15 + m.p.z * .4) * k, 0, 0, 0, .3 / (1 + m.p.z * .8)], n++ * 8); }
        gl.useProgram(P.bong.p); gl.bindBuffer(gl.ARRAY_BUFFER, bufGiot); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dem, 0, n * 8); gl.bindVertexArray(vaoBong); gl.uniform4f(P.bong.u('man'), ...man); gl.uniform2f(P.bong.u('o'), W, H); gl.uniform1f(P.bong.u('k'), net * 2); gl.drawArrays(gl.POINTS, 0, n);
      }
      if (uot > 0 || giot.length) { gl.useProgram(P.nuoc.p); gl.bindVertexArray(vaoTrong); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, D.t); gl.uniform1i(P.nuoc.u('a'), 0); gl.uniform1i(P.nuoc.u('b'), 1); gl.uniform2f(P.nuoc.u('e'), 1 / w2, 1 / h2); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0); }
      if (manh.length) {
        gl.enable(gl.DEPTH_TEST); gl.useProgram(P.qua.p); gl.bindVertexArray(vaoQua); const u = P.qua.u; gl.uniform4f(u('man'), ...man); gl.uniform2f(u('o'), W, H);
        for (const m of manh) { const k = m.het ? Math.max(.01, 1 - (m.tuoi - m.het) / .16) : Math.min(1, .55 + m.tuoi * 6); gl.uniform4f(u('q'), m.q.x, m.q.y, m.q.z, m.q.w); gl.uniform3f(u('c'), m.p.x, m.p.y, m.p.z); gl.uniform1f(u('s'), m.r * k); gl.uniform1f(u('a'), 1); gl.uniform1i(u('t'), m.t); gl.drawArrays(gl.TRIANGLES, ...doan[m.t]); }
        gl.disable(gl.DEPTH_TEST);
      }
      if (sang) S.vePhu(man);
    }
  };
  return X;
}
