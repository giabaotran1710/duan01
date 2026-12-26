/* Đại bác vũ trụ: phần hình.
   Troi: khung WebGL nằm dưới, vẽ tinh vân, hành tinh tự quay (bản đồ bề mặt + pháp tuyến) và hố đen (dò tia bẻ cong ánh sáng).
   Máy không có WebGL thì nướng hành tinh một lần bằng canvas 2D.
   Ve: tường, bia, pháo, mặt đất trên khung 2D nằm trên. */
(function () {
'use strict';
const DUONG = 'daibacvutru/hinh/';
const HANH = ['da', 'cat', 'bang', 'bien', 'lua', 'khi'];
const NGHIENG = { da: 0.12, cat: 0.42, bang: -0.25, bien: 0.40, lua: -0.15, khi: 0.22 };
const XOAY = { da: 0.05, cat: 0.09, bang: 0.07, bien: 0.10, lua: 0.06, khi: 0.16 };
const KHI_QUYEN = { da: [0, 0, 0, 0], cat: [1, .55, .32, .35], bang: [.55, .85, 1, .5], bien: [.35, .65, 1, .85], lua: [1, .35, .08, .45], khi: [1, .82, .58, .35] };
const anh = {};
const moAnh = src => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = loi; i.src = src; });
/* tải qua fetch để ảnh luôn được phép đưa vào WebGL; không được thì mở thẳng */
function nap(ten) {
  const u = DUONG + ten + '.webp?v=20261226a';
  return anh[ten] || (anh[ten] = fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => moAnh(URL.createObjectURL(b))).catch(() => moAnh(u)).catch(() => null).then(i => (anh[ten + '!'] = i)));
}
const co = ten => anh[ten + '!'];

/* ===== bầu trời WebGL ===== */
const VS = 'attribute vec2 a;uniform vec4 q;varying vec2 p;varying vec2 s;void main(){p=a;vec2 v=q.xy+a*q.zw;s=v;gl_Position=vec4(v,0.,1.);}';
const DAU = 'precision highp float;varying vec2 p;varying vec2 s;uniform vec2 K;uniform float T;';
const NEN = 'uniform sampler2D N;uniform vec4 U;vec3 nen(vec2 s){vec2 u=U.xy+s*K*U.z;u=abs(fract(u*.5)*2.-1.);vec3 c=texture2D(N,u).rgb;return c*c*1.7+c*.20;}';
const FS_NEN = DAU + NEN + 'void main(){float v=1.-.28*dot(s,s);gl_FragColor=vec4(nen(s)*v,1.);}';
const FS_HANH = DAU + `uniform sampler2D M;uniform vec4 A;uniform vec4 B;uniform float dam;
void main(){
  float L=length(p)*B.z,e=B.w;vec2 q=p*B.z;
  vec3 den=normalize(vec3(-.62,.50,.60));
  float cs=cos(B.x),sn=sin(B.x);
  vec4 ra=vec4(0.);
  if(L<1.+e){
    float z=sqrt(max(0.,1.-L*L));vec3 n=vec3(q,z);
    vec3 m=vec3(cs*n.x+sn*n.y,-sn*n.x+cs*n.y,n.z);
    float vv=acos(clamp(m.y,-.999,.999))/3.14159265,uu=atan(m.x,m.z)/6.2831853+B.y;
    vec2 u=vec2(fract(uu),clamp(vv,.004,.996)*.5);
    vec3 c=texture2D(M,u).rgb;vec3 d=texture2D(M,u+vec2(0.,.5)).rgb;
    vec2 k=d.rg*2.-1.;
    vec3 tx=normalize(vec3(m.z,0.,-m.x)+1e-4),ty=normalize(cross(m,tx));
    vec3 g=normalize(m+(tx*k.x+ty*abs(1.)*k.y)*.95);
    g=vec3(cs*g.x-sn*g.y,sn*g.x+cs*g.y,g.z);
    float th=dot(n,den),l=max(0.,dot(g,den))*smoothstep(-.12,.22,th);
    c*=c;
    vec3 o=c*(l*1.75+.035);
    float lua=step(.5,dam);
    o+=lua*c*d.b*2.6;
    float hl=pow(max(0.,dot(reflect(-den,normalize(mix(n,g,.35))),vec3(0.,0.,1.))),26.)*d.b*(1.-lua)*l*.85;
    o+=vec3(1.,.95,.85)*hl;
    float vien=pow(1.-z,2.6);
    o+=A.rgb*A.a*vien*(smoothstep(-.35,.6,th)*1.05+.05);
    o+=vec3(.25,.30,.55)*pow(1.-z,4.)*.20;
    float a=1.-smoothstep(1.-e,1.+e*.2,L);
    ra=vec4(sqrt(o/(1.+o*.18)),1.)*a;
  }
  if(A.a>0.&&L>=1.-e){float h=exp(-(L-1.)*13.)*A.a*.62*smoothstep(-.75,.75,dot(normalize(q),den.xy));h*=1.-smoothstep(1.2,B.z,L);ra+=vec4(sqrt(A.rgb)*h,h*.35)*(1.-ra.a);}
  gl_FragColor=ra;
}`;
/* hố đen: dò tia trong không gian cong, đĩa bồi tụ nghiêng, nền sao bị bẻ */
const FS_LO = DAU + NEN + `uniform vec2 V;uniform float Z;
float bam(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5);}
float nh(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);float w=24.;
  float a=bam(vec2(mod(i.x,w),i.y)),b=bam(vec2(mod(i.x+1.,w),i.y)),c=bam(vec2(mod(i.x,w),i.y+1.)),d=bam(vec2(mod(i.x+1.,w),i.y+1.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){
  vec2 q=p*Z;float l0=length(q);if(l0>Z){gl_FragColor=vec4(0.);return;}
  float cr=cos(-.34),sr=sin(-.34);vec2 q2=vec2(cr*q.x-sr*q.y,sr*q.x+cr*q.y);
  float ti=.20,ct=cos(ti),st=sin(ti);
  vec3 o=vec3(q2.x,q2.y*ct+14.*st,14.*ct-q2.y*st),v=vec3(0.,-st,-ct);
  vec3 h=cross(o,v);float h2=dot(h,h);vec3 col=vec3(0.);float con=1.;bool roi=false;
  for(int i=0;i<72;i++){
    float r2=dot(o,o),r=sqrt(r2);
    if(r<1.02){roi=true;break;}
    if(r>16.5&&dot(o,v)>0.)break;
    float dt=clamp((r-.8)*.20,.05,1.5);
    vec3 a=-1.5*h2*o/(r2*r2*r);v+=a*dt;vec3 n=o+v*dt;
    if(o.y*n.y<0.){
      vec3 c=mix(o,n,o.y/(o.y-n.y));float R=length(c);
      if(R>2.5&&R<8.2){
        float g=atan(c.z,c.x),w=T*2.6/pow(R,1.5)*3.;
        float x=(g+w)/6.2831853*24.;
        float vet=nh(vec2(x,R*3.6))*.6+nh(vec2(x*2.,R*8.+3.))*.4;
        float day=smoothstep(2.5,3.1,R)*(1.-smoothstep(4.6,8.2,R));
        float sang=day*(.35+1.25*vet)*pow(3.2/R,1.7);
        float dop=1.+.62*c.x/R;dop*=dop;
        vec3 m=mix(vec3(1.,.30,.07),vec3(1.,.86,.62),clamp(sang*dop*.85,0.,1.));
        float al=clamp(day*(.45+.7*vet),0.,1.);
        col+=con*m*sang*dop*2.1;con*=1.-al*.75;
      }
    }
    o=n;
  }
  float ria=1.-smoothstep(Z*.62,Z*.98,l0);
  vec3 goc=nen(s);
  if(!roi){vec2 lech=vec2(cr*v.x+sr*(v.y*ct-v.z*st),-sr*v.x+cr*(v.y*ct-v.z*st));lech*=ria;goc=nen(s+lech*V*2.6);}
  else goc=vec3(0.);
  float vong=exp(-pow((l0-2.62)*3.6,2.))*.32;
  vec3 c=goc*con+col+vec3(1.,.80,.55)*vong*(roi?0.:1.);
  c=c/(1.+c*.22);
  gl_FragColor=vec4(mix(goc,sqrt(clamp(c,0.,4.))*step(.0001,dot(col,col))+c*step(dot(col,col),.0001),ria),1.)*smoothstep(Z,Z*.94,l0);
}`;

const Troi = { gl: null, tl: 1, tex: {}, nenU: [0.3, 0.4, 0.42, 0] };
Troi.mo = function (cv) {
  Troi.cv = cv;
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return false;
  const dung = (fs) => {
    const p = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  try { Troi.pn = dung(FS_NEN); Troi.ph = dung(FS_HANH); Troi.pl = dung(FS_LO); } catch (e) { console.warn('daibacvutru: không dựng được WebGL', e.message); return false; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  Troi.gl = gl; Troi.tex = {};
  if (!Troi.nghe) {
    Troi.nghe = true;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); Troi.gl = null; });
    cv.addEventListener('webglcontextrestored', () => Troi.mo(cv));
  }
  return true;
};
/* thu nhỏ từng nấc một nửa: hành tinh vẽ nhỏ mà lấy thẳng ảnh lớn thì lấm tấm */
function thuNho(i, co) {
  let c = i;
  for (let n = 512; ; n /= 2) { const k = Math.max(co, n), t = document.createElement('canvas'); t.width = t.height = k; const g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, k, k); c = t; if (k <= co) return c; }
}
function tamAnh(ten, co_) {
  const gl = Troi.gl, kh = ten + (co_ || ''); if (Troi.tex[kh]) return Troi.tex[kh];
  const i = co(ten); if (!i) { nap(ten); return null; }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  let ng = i;
  if (ten === 'nen1') { ng = document.createElement('canvas'); ng.width = 2048; ng.height = 1024; ng.getContext('2d').drawImage(i, 0, 0, 2048, 1024); }
  else if (co_ < 1024) ng = thuNho(i, co_);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, ng);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, ten === 'nen1' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, ten === 'nen1' ? gl.CLAMP_TO_EDGE : gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return Troi.tex[kh] = t;
}
/* v: { VW, VH, DPR, s, x, y } đổi toạ độ màn chơi ra màn hình; rung: độ lệch khi rung */
Troi.ve = function (...a) {
  try { return veTroi(...a); } catch (e) { console.warn('daibacvutru: bỏ WebGL', e.message); Troi.gl = null; Troi.cv.style.display = 'none'; return false; }
};
function veTroi(bodies, v, T, rx, ry, dm) {
  const gl = Troi.gl; if (!gl) return false;
  const d = v.DPR * Troi.tl, w = Math.max(1, Math.round(v.VW * d)), h = Math.max(1, Math.round(v.VH * d));
  if (Troi.cv.width !== w || Troi.cv.height !== h) { Troi.cv.width = w; Troi.cv.height = h; }
  gl.viewport(0, 0, w, h);
  const nen = tamAnh('nen1'), K = [v.VW / v.VH > 1 ? 1 : v.VW / v.VH, v.VW / v.VH > 1 ? v.VH / v.VW : 1], U = [.5 + Math.sin(dm * 2.4) * .42, .5 + Math.cos(dm * 1.7) * .4 + T * .0009, .42, 0];
  K[0] *= .5;   // ảnh nền trải 2:1
  gl.clearColor(.008, .01, .03, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  const chung = (P) => { gl.useProgram(P.p); gl.uniform2f(P.u.K, K[0], K[1]); gl.uniform1f(P.u.T, T); if (P.u.U) gl.uniform4fv(P.u.U, U); };
  gl.activeTexture(gl.TEXTURE0);
  if (nen) { chung(Troi.pn); gl.bindTexture(gl.TEXTURE_2D, nen); gl.uniform1i(Troi.pn.u.N, 0); gl.uniform4f(Troi.pn.u.q, 0, 0, 1, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  for (const b of bodies) {
    const X = (v.x + (b.x + rx) * v.s) / v.VW * 2 - 1, Y = 1 - (v.y + (b.y + ry) * v.s) / v.VH * 2, R = b.r * v.s;
    if (b.bac === 4) {
      if (!nen) continue;
      const Z = 9.4, m = R / 2.62 * Z; chung(Troi.pl);
      gl.bindTexture(gl.TEXTURE_2D, nen); gl.uniform1i(Troi.pl.u.N, 0);
      gl.uniform4f(Troi.pl.u.q, X, Y, m / v.VW * 2, m / v.VH * 2); gl.uniform1f(Troi.pl.u.Z, Z);
      gl.uniform2f(Troi.pl.u.V, m / v.VW * .5, m / v.VH * .5);
    } else {
      const t = tamAnh(b.loai, Math.min(1024, Math.max(128, 2 ** Math.ceil(Math.log2(R * d * 4))))); if (!t) continue;
      const Z = 1.5, m = R * Z; chung(Troi.ph);
      gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(Troi.ph.u.M, 0);
      gl.uniform4f(Troi.ph.u.q, X, Y, m / v.VW * 2, m / v.VH * 2);
      gl.uniform4fv(Troi.ph.u.A, KHI_QUYEN[b.loai]);
      gl.uniform4f(Troi.ph.u.B, NGHIENG[b.loai], (b.dau || 0) + T * XOAY[b.loai] * .16, Z, 1.5 / (R * d));
      gl.uniform1f(Troi.ph.u.dam, b.loai === 'lua' ? 1 : 0);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return true;
}

/* ===== nướng hành tinh bằng canvas 2D: dùng cho bảng giới thiệu và máy không có WebGL ===== */
const diem = {};
function banDo(ten, n) {
  const kh = ten + n; if (diem[kh]) return diem[kh];
  const i = co(ten); if (!i) { nap(ten); return null; }
  try { return diem[kh] = thuNho(i, n).getContext('2d').getImageData(0, 0, n, n).data; } catch (e) { return null; }
}
function nuong(ten, px) {
  const c = document.createElement('canvas'), n = Math.max(8, Math.round(px)); c.width = c.height = n; const g = c.getContext('2d');
  if (ten === 'lo') {
    g.translate(n / 2, n / 2);
    const dia = (a0, a1) => { for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(255,${120 + i * 13},${40 + i * 14},${.16 + i * .05})`; g.lineWidth = n * .018; g.beginPath(); g.ellipse(0, 0, n * (.47 - i * .022), n * (.12 - i * .006), -.34, a0, a1); g.stroke(); } };
    const q = g.createRadialGradient(0, 0, n * .12, 0, 0, n * .3); q.addColorStop(0, 'rgba(255,200,120,.95)'); q.addColorStop(.35, 'rgba(255,130,50,.35)'); q.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, n * .3, 0, 7); g.fill();
    dia(Math.PI, 2 * Math.PI); g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, n * .155, 0, 7); g.fill(); dia(0, Math.PI); return c;
  }
  const B = n > 160 ? 512 : n > 70 ? 256 : 128, M = banDo(ten, B); if (!M) return null;
  const D = g.createImageData(n, n), o = D.data, ti = NGHIENG[ten], cs = Math.cos(ti), sn = Math.sin(ti), A = KHI_QUYEN[ten], R = n / 2 - 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + .5 - n / 2) / R, y = -(j + .5 - n / 2) / R, r2 = x * x + y * y; if (r2 > 1.04) continue;
    const z = Math.sqrt(Math.max(0, 1 - r2)), mx = cs * x + sn * y, my = -sn * x + cs * y;
    const u = ((Math.atan2(mx, z) / 6.2832 + 1.2) % 1) * (B - 1) | 0, v = Math.min(B / 2 - 1, Math.acos(Math.max(-1, Math.min(1, my))) / Math.PI * B / 2 | 0), k = (v * B + u) * 4, k2 = ((v + B / 2) * B + u) * 4;
    const nx = x + (M[k2] / 127.5 - 1) * z * .9, ny = y + (M[k2 + 1] / 127.5 - 1) * .9, L = Math.max(0, (-.62 * nx + .5 * ny + .6 * z) / Math.hypot(nx, ny, z || .01)), vi = Math.pow(1 - z, 2.6) * A[3] * (L * .8 + .1);
    const p = (j * n + i) * 4, sg = ten === 'lua' ? Math.pow(M[k2 + 2] / 255, 1) * 1.6 : 0;
    for (let q = 0; q < 3; q++) { const c0 = M[k + q] / 255; o[p + q] = 255 * Math.min(1, Math.sqrt(c0 * c0 * (L * 1.75 + .035 + sg) + A[q] * vi)); }
    o[p + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(r2)) * R + .5));
  }
  g.putImageData(D, 0, 0); return c;
}

/* ===== khung 2D ===== */
const Ve = {};
const MAU_HUT = { 1: '150,190,255', 2: '110,225,255', 3: '255,190,110', 4: '225,130,255' };
/* vòng hút: mép vòng là chỗ bắt đầu bị kéo; số vòng co vào và tốc độ co cho biết hút mạnh hay nhẹ */
Ve.vungHut = function (c, b, T, tinh) {
  const m = MAU_HUT[b.bac], g = c.createRadialGradient(b.x, b.y, b.r, b.x, b.y, b.R);
  g.addColorStop(0, `rgba(${m},${.05 + b.bac * .035})`); g.addColorStop(.5, `rgba(${m},${.025 + b.bac * .012})`); g.addColorStop(1, `rgba(${m},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, b.R, 0, 7); c.fill();
  c.lineWidth = 1.2; c.strokeStyle = `rgba(${m},.42)`; c.setLineDash([2, 7]); c.lineDashOffset = tinh ? 0 : T * 6; c.beginPath(); c.arc(b.x, b.y, b.R, 0, 7); c.stroke(); c.setLineDash([]);
  const n = b.bac, r0 = b.bac === 4 ? b.r * 1.3 : b.r * 1.08;
  for (let i = 0; i < n; i++) {
    const f = tinh ? (i + .5) / n : (T * (.10 + b.bac * .05) + i / n) % 1, r = r0 + (b.R - r0) * Math.pow(1 - f, 1.35);
    c.strokeStyle = `rgba(${m},${Math.sin(f * Math.PI) * .42})`; c.lineWidth = 1 + f * 1.4; c.beginPath(); c.arc(b.x, b.y, r, 0, 7); c.stroke();
  }
};
Ve.matDat = function (c, w, x0, x1, day) {
  const i = co('dat'), gy = w.gy, cao = Math.max(day - gy, 10) + 6;
  if (i) {
    const rong = x1 - x0, tl = Math.max(cao / i.height, rong / i.width, .42 * w.k); let x = x0;
    c.drawImage(i, x, gy - 12 * tl, i.width * tl, i.height * tl);
  } else { c.fillStyle = '#4a4458'; c.fillRect(x0, gy, x1 - x0, cao); }
  const g = c.createLinearGradient(0, gy, 0, day); g.addColorStop(0, 'rgba(14,8,34,.10)'); g.addColorStop(.45, 'rgba(10,6,28,.48)'); g.addColorStop(1, 'rgba(6,3,18,.86)');
  c.fillStyle = g; c.fillRect(x0, gy, x1 - x0, cao);
};
Ve.phao = function (c, w, ang, giat) {
  const k = w.k, de = co('de'), no = co('nong'), x = w.px, y = w.py;
  c.fillStyle = 'rgba(4,2,14,.5)'; c.beginPath(); c.ellipse(x + 8 * k, w.gy + 1, 40 * k, 5 * k, 0, 0, 7); c.fill();
  c.save(); c.translate(x, y); c.rotate(ang); c.translate(-giat * 9 * k, 0);
  const lat = Math.cos(ang) < 0; if (lat) c.scale(1, -1);
  if (no) c.drawImage(no, -26 * k, -15 * k, 90 * k, 30 * k); else { c.fillStyle = '#6a4aa8'; c.fillRect(0, -11 * k, 58 * k, 22 * k); }
  c.restore();
  if (de) c.drawImage(de, x - 38 * k, y - 12 * k, 76 * k, 56 * k);
};
/* tường: tấm thép nướng sẵn theo đúng cỡ */
Ve.tuong = function (o, d) {
  const pw = Math.ceil(o.w * d), ph = Math.ceil(o.h * d), cv = document.createElement('canvas'); cv.width = pw + 8; cv.height = ph + 8;
  const c = cv.getContext('2d'); c.scale(d, d); c.translate(4 / d, 4 / d);
  const { w, h } = o, ng = w > h, D = ng ? h : w, r = Math.min(5, D * .2);
  c.beginPath(); c.roundRect(0, 0, w, h, r); c.save(); c.clip();
  let g = ng ? c.createLinearGradient(0, 0, 0, h) : c.createLinearGradient(0, 0, w, 0);
  [[0, '#c9cfe2'], [.08, '#8d95b0'], [.3, '#5c6380'], [.62, '#3a3f58'], [.9, '#23263a'], [1, '#3d425c']].forEach(q => g.addColorStop(q[0], q[1])); c.fillStyle = g; c.fillRect(0, 0, w, h);
  let s = (o.x * 7 + o.y * 13) | 0; const R = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < w * h / 26; i++) { c.fillStyle = R() < .5 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.07)'; const a = R() * w, b = R() * h; c.fillRect(a, b, ng ? 2 + R() * 9 : .6, ng ? .6 : 2 + R() * 9); }
  const L = ng ? w : h, n = Math.max(2, Math.round(L / (D * 1.15))), b = L / n;
  for (let i = 0; i < n; i++) {
    const a = i * b; if (i) { c.fillStyle = 'rgba(0,0,0,.55)'; ng ? c.fillRect(a - .8, 0, 1.6, h) : c.fillRect(0, a - .8, w, 1.6); c.fillStyle = 'rgba(255,255,255,.22)'; ng ? c.fillRect(a + .8, 0, .7, h) : c.fillRect(0, a + .8, w, .7); }
    for (const [u, v] of [[.14, .17], [.86, .17], [.14, .83], [.86, .83]]) { const X = ng ? a + u * b : v * w, Y = ng ? v * h : a + u * b; c.fillStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.arc(X + .4, Y + .5, 1.7, 0, 7); c.fill(); c.fillStyle = '#aab2cc'; c.beginPath(); c.arc(X, Y, 1.25, 0, 7); c.fill(); }
    if (i > 0 && i < n - 1 || n === 2) { const X = ng ? a + b * .3 : w * .36, Y = ng ? h * .36 : a + b * .3, ww = ng ? b * .4 : w * .28, hh = ng ? h * .28 : b * .4; c.fillStyle = 'rgba(8,8,18,.75)'; c.fillRect(X, Y, ww, hh); c.fillStyle = o.mv ? 'rgba(255,150,70,.9)' : 'rgba(120,150,255,.55)'; for (let e = 0; e < 3; e++) ng ? c.fillRect(X + 1.5, Y + 1.2 + e * hh / 3, ww - 3, hh / 6) : c.fillRect(X + 1.2 + e * ww / 3, Y + 1.5, ww / 6, hh - 3); }
  }
  if (o.mv) for (const e of [0, 1]) { const a = e ? L - D * .3 : 0; c.save(); c.beginPath(); ng ? c.rect(a, 0, D * .3, h) : c.rect(0, a, w, D * .3); c.clip(); c.fillStyle = '#e8a028'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1a1626'; c.lineWidth = 3; for (let q = -h; q < w + h; q += 7.5) { c.beginPath(); c.moveTo(q, h); c.lineTo(q + h, 0); c.stroke(); } g = ng ? c.createLinearGradient(0, 0, 0, h) : c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore(); }
  c.restore(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(8,8,20,.9)'; c.stroke(); c.lineWidth = .9; c.strokeStyle = 'rgba(220,228,255,.5)'; c.beginPath(); c.roundRect(1, 1, w - 2, h - 2, r); c.stroke();
  cv.d = d; return cv;
};
/* bia: viên đá quý, mỗi mặt hứng sáng khác nhau khi xoay */
Ve.bia = function (c, t, T, k) {
  const nh = 1 + Math.sin(T * 3 + (t.nhip || 0)) * .05, r = t.r * nh, H = t.hue;
  if (!t.hit) {
    c.lineWidth = 1.5; c.strokeStyle = `hsla(${H},100%,70%,.30)`; c.fillStyle = `hsla(${H},100%,72%,.6)`;
    const day = (x0, y0, x1, y1) => { c.setLineDash([3, 6]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); for (const [x, y] of [[x0, y0], [x1, y1]]) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } };
    if (t.type === 'oscillate') day(t.x, t.baseY - t.amplitude, t.x, t.baseY + t.amplitude);
    if (t.type === 'patrol') day(t.x, t.topY, t.x, t.bottomY);
    if (t.type === 'patrolX') day(t.leftX, t.y, t.rightX, t.y);
    if (t.type === 'swing') { c.strokeStyle = 'rgba(20,14,40,.9)'; c.lineWidth = 4; c.beginPath(); c.moveTo(t.pivotX, t.pivotY); c.lineTo(t.x, t.y); c.stroke(); c.strokeStyle = 'rgba(196,176,255,.95)'; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#2a2244'; c.beginPath(); c.arc(t.pivotX, t.pivotY, 6, 0, 7); c.fill(); c.fillStyle = '#c4b0ff'; c.beginPath(); c.arc(t.pivotX - 1, t.pivotY - 1, 3, 0, 7); c.fill(); }
  }
  const g = c.createRadialGradient(t.x, t.y, r * .6, t.x, t.y, r * 2.5); g.addColorStop(0, `hsla(${H},100%,60%,.42)`); g.addColorStop(1, `hsla(${H},100%,60%,0)`); c.fillStyle = g; c.beginPath(); c.arc(t.x, t.y, r * 2.5, 0, 7); c.fill();
  const n = t.sides, P = [], Q = []; for (let i = 0; i < n; i++) { const a = i / n * 6.28318 - 1.5708 + t.rot; P.push([t.x + Math.cos(a) * r, t.y + Math.sin(a) * r]); Q.push([t.x + Math.cos(a) * r * .55, t.y + Math.sin(a) * r * .55]); }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = (i + .5) / n * 6.28318 - 1.5708 + t.rot, l = Math.cos(a + 2.45);
    c.fillStyle = `hsl(${H},${88 - l * 8}%,${44 + l * 26}%)`; c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[j]); c.lineTo(...Q[j]); c.lineTo(...Q[i]); c.closePath(); c.fill();
    c.strokeStyle = c.fillStyle; c.lineWidth = .7; c.stroke();
  }
  const m = c.createLinearGradient(t.x - r * .5, t.y - r * .5, t.x + r * .5, t.y + r * .5); m.addColorStop(0, `hsl(${H},100%,88%)`); m.addColorStop(.45, `hsl(${H},95%,62%)`); m.addColorStop(1, `hsl(${H},90%,40%)`);
  c.fillStyle = m; c.beginPath(); Q.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fill(); c.strokeStyle = `hsla(${H},100%,92%,.75)`; c.lineWidth = .9; c.lineJoin = 'round'; c.stroke();
  c.strokeStyle = `hsla(${H},100%,86%,.9)`; c.lineWidth = 1.4; c.beginPath(); P.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.stroke();
  if (t.type === 'bomb') { c.save(); c.translate(t.x, t.y); c.rotate(t.rot); const s = r * .26; c.strokeStyle = '#2a0308'; c.lineWidth = r * .24; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, s); c.moveTo(s, -s); c.lineTo(-s, s); c.stroke(); c.strokeStyle = '#ffe27a'; c.lineWidth = r * .12; c.stroke(); c.restore(); }
  if (t.type === 'shield' && !t.hit) {
    const a0 = t.shieldAngle - DBV.KHIEN, a1 = t.shieldAngle + DBV.KHIEN; c.lineCap = 'round';
    c.strokeStyle = 'rgba(70,140,255,.35)'; c.lineWidth = 11 * k; c.beginPath(); c.arc(t.x, t.y, t.r + 7 * k, a0, a1); c.stroke();
    c.strokeStyle = '#7db8ff'; c.lineWidth = 5.5 * k; c.stroke(); c.strokeStyle = '#eaf4ff'; c.lineWidth = 1.8 * k; c.beginPath(); c.arc(t.x, t.y, t.r + 8 * k, a0 + .05, a1 - .05); c.stroke();
  }
};

window.DBVVe = { Troi, Ve, nap, co, nuong, HANH };
})();
