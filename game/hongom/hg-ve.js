/* Hồn Gốm - bộ cọ và men.
   Lượt một: mọi nét cọ ghi "độ đậm của màu men" (ba thứ men) vào một tấm phôi, không ghi màu.
   Lượt hai: tấm phôi được phủ men: màu ngấm và đọng ở mép nét, men trắng loang, bóng cửa sổ, vết nứt vá vàng.
   Vì vậy đổi đời gốm (lam, ngọc, nâu, tam thái, đen) chỉ là đổi công thức men. */
(function () {
'use strict';
const HG = window.HG = window.HG || {};
const TAU = Math.PI * 2, kep = (x, a, b) => x < a ? a : x > b ? b : x, tron = (a, b, k) => a + (b - a) * k;
HG.kep = kep; HG.tron = tron; HG.TAU = TAU;
HG.xucxac = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- đường cong qua các điểm [x, y, sức cọ] ---------- */
function cong(P, kin, buoc) {
  const n = P.length, R = [], g = i => kin ? P[(i % n + n) % n] : P[i < 0 ? 0 : i >= n ? n - 1 : i], m = kin ? n : n - 1;
  for (let i = 0; i < m; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), l = Math.hypot(c[0] - b[0], c[1] - b[1]), k = kep(Math.ceil(l / buoc), 2, 14);
    for (let j = 0; j < k; j++) { const t = j / k, u = t * t, v = u * t, q = z => .5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * v), bw = b[2] === undefined ? 1 : b[2], cw = c[2] === undefined ? 1 : c[2]; R.push([q(0), q(1), bw + (cw - bw) * t]); } }
  if (!kin) { const z = P[n - 1]; R.push([z[0], z[1], z[2] === undefined ? 1 : z[2]]); } return R;
}
HG.cong = cong;
function thang(P, kin, b) { const R = [], n = P.length, m = kin ? n : n - 1; for (let i = 0; i < m; i++) { const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(l / b)), a = p[2] === undefined ? 1 : p[2], c = q[2] === undefined ? 1 : q[2]; for (let j = 0; j < k; j++) { const t = j / k; R.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, a + (c - a) * t]); } } if (!kin) { const z = P[n - 1]; R.push([z[0], z[1], z[2] === undefined ? 1 : z[2]]); } return R; }
HG.thang = thang;
/* cắt tai: đủ dùng cho hình vài trăm đỉnh */
function catTai(P) {
  let s = 0; const n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; }
  const I = []; for (let i = 0; i < n; i++) I.push(s > 0 ? i : n - 1 - i); const T = []; let dem = 0, i = 0;
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (I.length > 2 && dem < I.length * 2 + 4) { const m = I.length, a = P[I[(i + m - 1) % m]], b = P[I[i % m]], c = P[I[(i + 1) % m]]; let ok = cr(a, b, c) > 1e-9;
    if (ok) for (let k = 0; k < m; k++) { const p = P[I[k]]; if (p === a || p === b || p === c) continue; if (cr(a, b, p) > 0 && cr(b, c, p) > 0 && cr(c, a, p) > 0) { ok = false; break; } }
    if (ok) { T.push(I[(i + m - 1) % m], I[i % m], I[(i + 1) % m]); I.splice(i % m, 1); dem = 0; if (i >= I.length) i = 0; } else { i = (i + 1) % m; dem++; } }
  return T;
}
/* ---------- cây cọ: đỉnh gồm x y | lệch nx ny | s t | men1 men2 men3 che | loại nặng ---------- */
const SO = 12;
class Co {
  constructor() { this.v = []; this.i = []; this.w = 0; this.seed = 1; }
  dinh(x, y, nx, ny, s, t, d, c, k) { const v = this.v, n = v.length / SO; v.push(x, y, nx, ny, s, t, d[0], d[1], d[2], c, k, typeof this.w === 'function' ? this.w(x, y) : this.w); return n; }
  // nét cọ: P = [[x, y, sức]], o: {d: men, r: bề rộng, kin, mem: nét loang, kho: cọ khô}
  net(P, r, d, o = {}) {
    const L = o.tho ? P : cong(P, o.kin, o.buoc || Math.max(r * .8, .04)), n = L.length, k = o.mem ? 2 : o.kho ? 3 : 1, c = o.che !== undefined ? o.che : o.mem ? 0 : 1; d = men(d); let t = (this.seed = (this.seed * 1.37 + 3.1) % 97), tr = -1; const m = o.kin ? n + 1 : n;
    for (let j = 0; j < m; j++) { const p = L[j % n], a = L[o.kin ? (j - 1 + n) % n : Math.max(0, j - 1)], b = L[o.kin ? (j + 1) % n : Math.min(n - 1, j + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const e = o.kin ? 1 : o.mem ? 1 : Math.min(1, Math.min(j + .6, (n - 1 - j) * 1 + .25) / 2.2), h = r * .5 * p[2] * (o.tho || o.deu ? 1 : e), A = this.dinh(p[0], p[1], -dy * h, dx * h, 1, t, d, c, k), B = this.dinh(p[0], p[1], dy * h, -dx * h, -1, t, d, c, k);
      if (tr >= 0) this.i.push(tr, tr + 1, A, A, tr + 1, B); tr = A; const q = L[(j + 1) % n]; t += Math.hypot(q[0] - p[0], q[1] - p[1]); }
    if (o.mem && !o.kin) { for (const [p, q] of [[L[0], L[1]], [L[n - 1], L[n - 2]]]) { let dx = p[0] - q[0], dy = p[1] - q[1]; const l = Math.hypot(dx, dy) || 1, h = r * .5 * p[2]; dx = dx / l * h; dy = dy / l * h; const a = this.dinh(p[0], p[1], -dy, dx, 1, 0, d, c, 5), b = this.dinh(p[0], p[1], dy, -dx, -1, 0, d, c, 5), e = this.dinh(p[0], p[1], -dy + dx, dx + dy, 1, 1, d, c, 5), f = this.dinh(p[0], p[1], dy + dx, -dx + dy, -1, 1, d, c, 5); this.i.push(a, b, e, e, b, f); } }
    return this;
  }
  // mảng men phẳng, che những gì phía sau. d có thể là hàm (x, y) => men để chuyển đậm nhạt
  mang(P, d, o = {}) { const L = o.tho ? P : cong(P, true, o.buoc || .12), f = typeof d === 'function' ? d : null, D = f ? 0 : men(d), n0 = this.v.length / SO; for (const p of L) this.dinh(p[0], p[1], 0, 0, 0, 0, f ? men(f(p[0], p[1])) : D, o.che === undefined ? 1 : o.che, 0); for (const k of catTai(L)) this.i.push(n0 + k); return this; }
  // hình có viền: nền + viền cọ run tay
  hinh(P, r, nen, vien, o = {}) { this.mang(P, nen, o); const L = o.tho ? thang(P, true, Math.max(r * 1.5, .06)) : cong(P, true, Math.max(r * .8, .04)); const n = L.length, ph = o.ph || 0; for (let j = 0; j < n; j++) L[j][2] *= .72 + .38 * Math.sin(j / n * TAU * 2 + ph); return this.net(L, r, vien === undefined ? 1 : vien, { kin: true, tho: true }); }
  cham(x, y, r, d, c = 1, k = 4) { d = men(d); const a = this.dinh(x, y, -r, -r, -1, -1, d, c, k), b = this.dinh(x, y, r, -r, 1, -1, d, c, k), e = this.dinh(x, y, r, r, 1, 1, d, c, k), f = this.dinh(x, y, -r, r, -1, 1, d, c, k); this.i.push(a, b, e, a, e, f); return this; }
  loang(x, y, r, d) { return this.cham(x, y, r, d, 0, 6); }
}
function men(d) { return typeof d === 'number' ? [d, 0, 0] : d; }
HG.Co = Co; HG.VANG = [0, .92, .92]; HG.vang = k => [0, k, k];

/* ---------- chương trình tô ---------- */
const DAU = '#version 300 es\nprecision highp float;precision highp sampler2D;\n';
const ON = `float hN(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+1.),f.x),f.y);}\n`;
const VS = DAU + `layout(location=0) in vec2 aP;layout(location=1) in vec2 aN;layout(location=2) in vec2 aS;layout(location=3) in vec4 aD;layout(location=4) in vec2 aK;
uniform vec4 uM;uniform vec4 uT;uniform vec4 uCam;uniform vec4 uMau;uniform vec4 uUon;uniform float uMin;out vec2 vS;out vec4 vD;flat out float vK;out vec2 vP;
void main(){float l=length(aN),k=aK.x;vec2 n=aN;if(l>1e-6&&(k==1.||k==3.||k==4.||k==7.))n*=max(1.,uMin/l);vec2 p=aP+n;
 p+=uUon.xy*aK.y*sin(uUon.z+p.y*uUon.w+p.x*uUon.w*.6);p=mat2(uM.xy,uM.zw)*p+uT.xy;vP=p;vS=aS;vD=aD*uMau;vK=k;gl_Position=vec4((p-uCam.xy)*uCam.zw,0.,1.);}`;
const FS = DAU + ON + `in vec2 vS;in vec4 vD;flat in float vK;in vec2 vP;out vec4 o;
void main(){float a=1.,m=1.,s=abs(vS.x);if(vK==1.||vK==3.){float w=fwidth(vS.x);float g=(N(vec2(vS.y*5.,vS.x*1.5))-.5)*.34;a=1.-smoothstep(1.-w*1.4-.02,1.,s+g*step(w,.6));m=.8+.42*N(vec2(vS.y*2.3,vS.x*2.));m-=.16*(1.-s*s);if(vK==3.){float r=N(vec2(vS.x*7.,vS.y*.9));a*=smoothstep(.28,.6,r+.12);}}
 else if(vK==2.){float q=1.-s*s;a=q*q*(.82+.36*N(vP*3.1));}
 else if(vK==5.){float q=max(0.,1.-dot(vS,vS));a=q*q*(.82+.36*N(vP*3.1));}
 else if(vK==6.){float q=max(0.,1.-dot(vS,vS));a=q*q*(.7+.6*N(vP*2.2));}
 else if(vK==7.){float r=length(vS),w=fwidth(r);a=1.-smoothstep(1.-w*1.5,1.,r);}
 else if(vK==4.){float r=length(vS)+(N(vS*2.+vP*3.)-.5)*.2;float w=fwidth(r);a=1.-smoothstep(1.-w*1.5,1.,r);m=.8+.35*smoothstep(.3,.95,r);}
 if(a<.004)discard;o=vec4(vD.rgb*m*a,vD.a*a);}`;
/* nước và trời: một tấm phủ khắp khung, tính theo toạ độ thế giới */
const VSN = DAU + `layout(location=0) in vec2 aP;out vec2 vP;uniform vec4 uCam;void main(){vP=aP/uCam.zw+uCam.xy;gl_Position=vec4(aP,0.,1.);}`;
const FSN = DAU + ON + `in vec2 vP;out vec4 o;uniform sampler2D uMat;uniform vec4 uMx;uniform vec4 uS;uniform vec4 uD;uniform float uPx;uniform int uLop;
float mat(float x){return (texture(uMat,vec2((x-uMx.x)*uMx.y,.5)).r-.5)*uMx.z;}
void main(){float t=uS.x,y0=mat(vP.x),d=y0-vP.y;
 if(uLop==0){float h=smoothstep(uD.x,uD.y,vP.y);float n=N(vP*.11+vec2(t*.01,0.))*.6+N(vP*.4)*.4;float w=h*uD.z*(.86+.3*n);o=vec4(w,0.,0.,1.);return;}
 if(d<-.3){discard;}
 float a=smoothstep(-uPx,uPx,d);
 if(uLop==2){ // lớp nước phủ lên những gì đang ở dưới nước
  o=vec4(vec3(.03+.05*smoothstep(0.,9.,d),0.,0.)*a,0.);return;}
 float sau=smoothstep(0.,uS.y,d),w=.05+uS.z*sau+.06*N(vP*vec2(.25,.7));
 // vân nước: những đường chạy song song mặt sóng, thưa dần khi xuống sâu
 float g=d+.42*sin(vP.x*.62+t*.5)*smoothstep(0.,3.,d)+.8*(N(vec2(vP.x*.16-t*.12,d*.22))-.5)*smoothstep(.2,2.5,d);
 float q=log2(1.+g*1.55)*3.1;float f=abs(fract(q)-.5),fw=fwidth(q)*.9;float tho=N(vec2(vP.x*.42+floor(q+.5)*7.3+t*.25,floor(q+.5)*3.7));
 float met=(1.+g*1.55)/(3.1*1.55*1.4427),kc=(.5-f)*met;float day=(.022+.075*smoothstep(.34,.72,tho))*(1.-.35*sau);float ln=1.-smoothstep(day,day+max(uPx*1.2,.02),kc);ln+=.55*(1.-smoothstep(.012,.012+max(uPx*1.2,.02),abs(kc-day-.13)))*smoothstep(.5,.62,tho);ln*=smoothstep(.34,.44,tho)*(1.-smoothstep(7.,15.,d))*smoothstep(.12,.4,d);
 w+=ln*(.42-.16*sau)*uS.w;
 float me=max(uPx*1.7,.07*(.7+.6*N(vec2(vP.x*1.3-t,1.))));w=max(w,.92*(1.-smoothstep(me*.6,me,abs(d-me*.7)))); // mép nước
 w+=.14*exp(-d*1.6);
 o=vec4(vec3(w,0.,0.)*a,a);}`;
/* thân rồng: dải uốn, vảy và bụng tính theo toạ độ trên thân */
const VSR = DAU + `layout(location=0) in vec4 aP;layout(location=1) in vec4 aS;uniform vec4 uCam;out vec4 vS;out vec2 vP;void main(){vP=aP.xy;vS=aS;gl_Position=vec4((aP.xy-uCam.xy)*uCam.zw,0.,1.);}`;
const FSR = DAU + ON + `in vec4 vS;in vec2 vP;out vec4 o;uniform vec4 uA;uniform vec4 uB;uniform vec3 uNet;uniform vec3 uVay;uniform vec3 uBung;uniform int uLop;uniform float uDai;
void main(){float s=vS.x,t=vS.y,w=vS.z; // s: -1 bụng .. 1 lưng, t: mét tính từ đầu, w: nửa bề rộng
 float fs=fwidth(s),ft=fwidth(t);
 if(uLop==1){ // vây lưng: ngọn lửa nối nhau. vS.x 0 gốc..1 ngọn
  float u=t*uA.z-s*.55,k=floor(u),f=fract(u);float co=.62+.38*N(vec2(k*3.1,2.));float cao=co*pow(sin(3.14159*pow(f,.72)),.8);float e=cao-s;float fe=fwidth(s)+fwidth(u)*.9;float a=smoothstep(0.,fe,e);if(a<.01)discard;
  float net=1.-smoothstep(fe*1.3+.06,fe*2.2+.1,e);float g=mix(.18,.62,smoothstep(.0,.8,s/cao));vec3 c=uVay*g;c=mix(c,uNet,net);o=vec4(c*a,a);return;}
 float n=(N(vec2(t*6.,s*2.))-.5)*.12;float a=1.-smoothstep(1.-fs*1.2,1.,abs(s));if(a<.01)discard;
 vec3 c=vec3(0.);float bung=uB.x; // ranh bụng
 float px=ft;
 if(s>bung){ // vảy lợp
  float v=(s-bung)/(1.-bung);float hang=uA.x,cot=uA.y;float r=v*hang,h=floor(r);
  float dam=0.,ln=0.;for(int k=1;k>=0;k--){float hh=h+float(k);vec2 q=vec2(fract(t*cot+.5*mod(hh,2.))-.5,(r-hh));q.x/=1.;float rd=length(vec2(q.x*1.05,q.y*.62+.0));if(q.y>-.02&&rd<.62){float e=.62-rd;float lw=max(.09,fwidth(r)*.75);ln=1.-smoothstep(lw*.6,lw,e);dam=(1.-smoothstep(0.,.5,rd))*.75+.12;break;}}
  float xa=smoothstep(.10,.32,fwidth(r)*.62);float sac=mix(max(ln*.9,dam*.5),.36,xa);sac*=.55+.75*v;c=uVay*sac;
  c+=uVay*.30*smoothstep(.45,1.,v);
 }else{ // bụng khoanh
  float v=(s+1.)/(bung+1.);float f=fract(t*uA.w+v*.35);float lw=max(.10,fwidth(t*uA.w)*1.1);float ln=1.-smoothstep(lw*.5,lw,min(f,1.-f));c=uBung*(ln*.62+.12*(1.-v));}
 float g=1.-smoothstep(max(fs*1.1,.05)*.7,max(fs*1.5,.07),abs(s-bung));c=mix(c,uNet*.8,g*.8);
 float vi=smoothstep(1.-max(fs*2.3,.15)+n*.5,1.-max(fs*1.3,.09)+n*.5,abs(s));c=mix(c,uNet,vi);
 o=vec4(c*a,a);}`;
/* phủ men */
const FSM = DAU + ON + `in vec2 vU;out vec4 o;uniform sampler2D uP;uniform sampler2D uL;uniform sampler2D uNut;uniform vec4 uCam;uniform vec4 uKh;uniform vec3 uNen[2];uniform vec3 uK1[2];uniform vec3 uK2[2];uniform vec3 uK3[2];uniform vec4 uKi[2];uniform vec4 uLua;uniform vec4 uCo;uniform vec4 uCh;uniform float uT;uniform vec4 uVo;
vec3 vang(float h,vec2 q){float s=.5+.5*sin(q.x*3.+q.y*2.+h*3.+uT*.9);return mix(vec3(.62,.38,.07),vec3(1.,.86,.42),clamp(h*.5+s*.55,0.,1.))+pow(s,14.)*.35;}
vec3 phu(int i,vec3 d,float g,vec2 q,vec2 gr,float mo,vec2 sc){
 vec3 nen=uNen[i];vec2 qr=mat2(.8,.6,-.6,.8)*q;float hat=N(qr*.55)*.5+N(qr*1.7+3.)*.35+N(q*4.1)*.15;nen*=.955+.075*hat;
 float dom=smoothstep(.86,.93,N(q*7.3+7.))*smoothstep(.62,.85,N(q*1.1+3.));nen*=1.-dom*uKi[i].z*vec3(.6,.85,1.); // đốm sắt trong xương gốm
 vec3 c=nen*exp(-(uK1[i]*d.x+uK2[i]*d.y+uK3[i]*d.z));
 c=mix(c,mix(nen,uK1[i],clamp(d.x*1.05+d.y*.8+d.z*.8,0.,1.)),uKi[i].w); // men đen: nét khắc sáng
 float noi=uKi[i].x;if(noi>0.){float l=clamp(dot(gr,vec2(-.62,.78))*6.,-1.,1.);c*=1.+l*.26*noi;c+=max(l,0.)*.10*noi;c*=1.-mo*.22*noi;}
 if(uKi[i].y>0.){vec2 r=q*.95+vec2(N(q*.7),N(q*.7+9.))*1.3;vec2 iv=floor(r),fv=fract(r);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 w=vec2(x,y);vec2 z=w+vec2(hN(iv+w),hN(iv+w+31.))-fv;float e=dot(z,z);if(e<a){b=a;a=e;}else if(e<b)b=e;}float k=sqrt(b)-sqrt(a);c*=1.-uKi[i].y*(1.-smoothstep(.0,.035+uKh.w*1.4,k));}
 if(g>.01){vec3 v=vang(clamp(.45+dot(gr,vec2(-3.,4.)),0.,1.),sc*3.);c=mix(c,v,smoothstep(.12,.42,g));}
 return c;}
void main(){vec2 s=vU*2.-1.;float kc=uCo.x;float u=kc>.01?asin(clamp(s.x*sin(kc),-1.,1.))/kc:s.x;vec2 uv=vec2(u,s.y)*.5+.5;vec2 q=uCam.xy+vec2(u,s.y)/uCam.zw;
 vec2 r=(vec2(N(q*3.7),N(q*3.7+19.))-.5)*uKh.xy*1.1;uv+=r;
 vec4 p=texture(uP,uv),b=texture(uL,uv);vec2 e=uKh.xy*1.5;vec2 gr=vec2(dot(texture(uP,uv+vec2(e.x,0.)).rgb-texture(uP,uv-vec2(e.x,0.)).rgb,vec3(1.,.6,.6)),dot(texture(uP,uv+vec2(0.,e.y)).rgb-texture(uP,uv-vec2(0.,e.y)).rgb,vec3(1.,.6,.6)));
 vec3 d=p.rgb;d+=max(p.rgb-b.rgb,0.)*.28+b.rgb*.10-min(b.rgb,p.rgb)*.06;d*=.93+.16*N(mat2(.6,.8,-.8,.6)*q*2.2+40.);
 float g=min(d.y,d.z);d.yz-=g;
 float f=s.x*uLua.z-uLua.x+(N(vec2(s.y*4.,uT*2.))-.5)*.16+(N(vec2(s.y*13.,uT*5.))-.5)*.05;float k=smoothstep(-.02,.02,f);
 vec3 c;if(uLua.y<=0.)c=phu(0,d,g,q,gr,b.r,s);else{vec3 c0=phu(0,d,g,q,gr,b.r,s),c1=phu(1,d,g,q,gr,b.r,s);c=mix(c1,c0,k);}
 // vết nứt trên bình: mực đen lúc mới nứt, vàng khi được vá
 vec4 nu=texture(uNut,vec2(q.x*uVo.x+uVo.w,(q.y-uVo.y)*uVo.z));if(nu.r+nu.g>.02&&uKh.z<.5){float a=smoothstep(.25,.75,nu.r),v=smoothstep(.25,.75,nu.g);c=mix(c,vec3(.10,.07,.06),a*.9);c=mix(c,vang(.6,s*4.),v);c+=nu.b*.12;}
 // khối trụ: mép bình tối dần, bóng cửa sổ đứng yên trong khi bình xoay
 float x=s.x*sin(max(kc,.35));float sh=sqrt(max(0.,1.-x*x));c*=mix(vec3(.70,.74,.80),vec3(1.02),smoothstep(.50,1.,sh));
 vec2 wv=vec2(N(q*.8+uT*.02),N(q*.8+5.))-.5;vec2 cs=(vec2(s.x*uCo.z,s.y)-vec2(uCo.y*uCo.z,uCo.z<1.?.60:.42))*(uCo.z<1.?1.9:1.)+wv*.05;vec2 o1=abs(cs)-vec2(.085,.30);float ho=(1.-smoothstep(-.03,.03,max(o1.x,o1.y)));ho*=smoothstep(.006,.018,abs(cs.x))*smoothstep(.006,.018,abs(cs.y+.02));c+=ho*uCo.w;c+=uCo.w*.30*exp(-pow((s.x-uCo.y)*3.2,2.));
 // lửa lò quét qua lúc đổi đời gốm, ánh lửa khi Hoả biến
 if(uLua.y>0.){float a=abs(f);c=mix(c,c*vec3(1.25,.62,.35),exp(-a*3.2)*uLua.y);c+=vec3(1.,.42,.08)*exp(-a*8.)*1.2*uLua.y+vec3(1.,.85,.5)*exp(-a*34.)*uLua.y;}
 c+=vec3(1.,.5,.12)*uCh.x*(.10+.55*smoothstep(.55,1.25,length(s*vec2(.9,.8)))*(.75+.5*N(vec2(atan(s.y,s.x)*3.,uT*3.))));
 c=mix(c,vec3(1.,.93,.8),uCh.y);c*=1.-uCh.z;c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),uCh.w);
 o=vec4(c,1.);}`;
const VSM = DAU + `layout(location=0) in vec2 aP;out vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const FSB = DAU + `in vec2 vU;out vec4 o;uniform sampler2D uP;uniform vec2 uE;void main(){vec4 c=texture(uP,vU)*.28;c+=(texture(uP,vU+uE)+texture(uP,vU-uE))*.22;c+=(texture(uP,vU+uE*2.4)+texture(uP,vU-uE*2.4))*.14;o=c;}`;

/* ---------- công thức men các đời ---------- */
const hut = (r, g, b) => [-Math.log(r), -Math.log(g), -Math.log(b)];
HG.MEN = {
  lam:  { ten: 'Hoa lam', nen: [.945, .962, .955], k1: hut(.055, .150, .470), k2: hut(.62, .20, .13), k3: hut(.20, .48, .38), ki: [0, 0, .10, 0] },
  ngoc: { ten: 'Men ngọc', nen: [.700, .835, .735], k1: hut(.36, .58, .46), k2: hut(.62, .50, .30), k3: hut(.45, .62, .42), ki: [1, .10, .04, 0] },
  nau:  { ten: 'Hoa nâu', nen: [.945, .905, .800], k1: hut(.250, .120, .055), k2: hut(.60, .20, .10), k3: hut(.42, .40, .16), ki: [.55, .16, .20, 0] },
  tam:  { ten: 'Tam thái', nen: [.965, .945, .890], k1: hut(.080, .180, .430), k2: hut(.80, .15, .10), k3: hut(.10, .50, .30), ki: [0, 0, .08, 0] },
  den:  { ten: 'Men đen', nen: [.105, .080, .085], k1: [.93, .84, .66], k2: [.93, .45, .2], k3: [.5, .8, .6], ki: [.25, 0, 0, 1] },
};

HG.taoVe = function (cv) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return null;
  const V = { gl, cv, W: 1, H: 1, q: 1, dem: 0 };
  const sh = (l, s) => { const x = gl.createShader(l); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) + '\n' + s.split('\n').map((d, i) => (i + 1) + ' ' + d.slice(0, 160)).join('\n').slice(0, 3000)); return x; };
  const ct = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  V.ct = ct; const pV = ct(VS, FS), pN = ct(VSN, FSN), pR = ct(VSR, FSR), pM = ct(VSM, FSM), pB = ct(VSM, FSB);
  /* lưới tĩnh */
  const noi = () => { [[0, 2, 0], [1, 2, 8], [2, 2, 16], [3, 4, 24], [4, 2, 40]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, SO * 4, o); }); };
  V.hinh = f => { const c = new Co(); f(c); const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(c.v), gl.STATIC_DRAW); noi(); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(c.i), gl.STATIC_DRAW); gl.bindVertexArray(null); if (c.v.length / SO > 65535) console.warn('hình quá nhiều đỉnh'); return { vao, n: c.i.length, xoa() { gl.deleteVertexArray(vao); gl.deleteBuffer(b); gl.deleteBuffer(e); } }; };
  /* nét vẽ tức thời */
  const DV = 9000 * SO, DI = 30000; const dv = new Float32Array(DV), di = new Uint16Array(DI), dvao = gl.createVertexArray(), db = gl.createBuffer(), de = gl.createBuffer(); let nv = 0, ni = 0; gl.bindVertexArray(dvao); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferData(gl.ARRAY_BUFFER, dv.byteLength, gl.DYNAMIC_DRAW); noi(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, de); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, di.byteLength, gl.DYNAMIC_DRAW); gl.bindVertexArray(null);
  const cam = new Float32Array(4); let mau = [1, 1, 1, 1], dang = null;
  const dung = p => { if (dang !== p) { gl.useProgram(p.p); dang = p; } };
  const camU = p => gl.uniform4fv(p.u.uCam, cam);
  V.may = (x, y, cao) => { V.cao = cao; V.rong = cao * V.W / V.H; V.cx = x; V.cy = y; cam[0] = x; cam[1] = y; cam[2] = 2 / V.rong; cam[3] = 2 / cao; V.px = cao / V.H; };
  V.camDat = (x, y, r, c) => { V.rong = r; V.cao = c; V.cx = x; V.cy = y; cam[0] = x; cam[1] = y; cam[2] = 2 / r; cam[3] = 2 / c; V.px = c / V.H; };
  V.ve = (h, x, y, sx = 1, sy = sx, goc = 0, m, uon) => { V.xa(); dung(pV); const c = Math.cos(goc), s = Math.sin(goc); gl.uniform4f(pV.u.uM, c * sx, s * sx, -s * sy, c * sy); gl.uniform4f(pV.u.uT, x, y, 0, 0); camU(pV); m = m || mau; gl.uniform4f(pV.u.uMau, m[0], m[1], m[2], m[3]); if (uon) gl.uniform4f(pV.u.uUon, uon[0], uon[1], uon[2], uon[3]); else gl.uniform4f(pV.u.uUon, 0, 0, 0, 0); gl.uniform1f(pV.u.uMin, V.px * .62 / Math.max(.05, Math.abs(sx))); gl.bindVertexArray(h.vao); gl.drawElements(gl.TRIANGLES, h.n, gl.UNSIGNED_SHORT, 0); V.dem++; };
  const du = (n, m) => { if (nv + n > 8900 || ni + m > 29000) V.xa(); };
  const dn = (x, y, nx, ny, s, t, d, c, k) => { let o = nv * SO; dv[o++] = x; dv[o++] = y; dv[o++] = nx; dv[o++] = ny; dv[o++] = s; dv[o++] = t; dv[o++] = d[0]; dv[o++] = d[1]; dv[o++] = d[2]; dv[o++] = c; dv[o++] = k; dv[o] = 0; return nv++; };
  // nét tức thời: P = [[x, y, sức]] đã đủ dày
  V.net = (P, r, d, k = 1, c = k === 2 ? 0 : 1, t = 0) => { const n = P.length; if (n < 2) return; du(n * 2, n * 6); d = men(d); let tr = -1; for (let j = 0; j < n; j++) { const p = P[j], a = P[j ? j - 1 : 0], b = P[j < n - 1 ? j + 1 : j]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1, h = r * .5 * p[2]; dx = dx / l * h; dy = dy / l * h; const A = dn(p[0], p[1], -dy, dx, 1, t, d, c, k); dn(p[0], p[1], dy, -dx, -1, t, d, c, k); if (tr >= 0) { di[ni++] = tr; di[ni++] = tr + 1; di[ni++] = A; di[ni++] = A; di[ni++] = tr + 1; di[ni++] = A + 1; } tr = A; t += l * .5; } };
  V.cham = (x, y, r, d, c = 1, k = 4) => { du(4, 6); d = men(d); const a = dn(x, y, -r, -r, -1, -1, d, c, k); dn(x, y, r, -r, 1, -1, d, c, k); dn(x, y, r, r, 1, 1, d, c, k); dn(x, y, -r, r, -1, 1, d, c, k); di[ni++] = a; di[ni++] = a + 1; di[ni++] = a + 2; di[ni++] = a; di[ni++] = a + 2; di[ni++] = a + 3; };
  V.xa = () => { if (!ni) return; dung(pV); gl.uniform4f(pV.u.uM, 1, 0, 0, 1); gl.uniform4f(pV.u.uT, 0, 0, 0, 0); camU(pV); gl.uniform4f(pV.u.uMau, 1, 1, 1, 1); gl.uniform4f(pV.u.uUon, 0, 0, 0, 0); gl.uniform1f(pV.u.uMin, V.px * .62); gl.bindVertexArray(dvao); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dv, 0, nv * SO); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, di, 0, ni); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0); nv = ni = 0; V.dem++; };
  /* tấm phủ toàn khung */
  const tam = gl.createVertexArray(); gl.bindVertexArray(tam); { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(null);
  V.phu = () => { gl.bindVertexArray(tam); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  /* mặt nước: 256 độ cao */
  const MN = 256, mdu = new Float32Array(MN), tMat = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tMat); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, MN, 1); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  let mx0 = 0, mxr = 1; V.matNuoc = f => { mxr = V.rong * 1.3; mx0 = V.cx - mxr / 2; for (let i = 0; i < MN; i++) mdu[i] = f(mx0 + (i + .5) / MN * mxr) / 16 + .5; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tMat); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MN, 1, gl.RED, gl.FLOAT, mdu); };
  V.nuoc = (lop, t, o) => { V.xa(); dung(pN); camU(pN); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tMat); gl.uniform1i(pN.u.uMat, 0); gl.uniform4f(pN.u.uMx, mx0, 1 / mxr, 16, 0); gl.uniform4f(pN.u.uS, t, o.sau || 14, o.dam || .27, o.van === undefined ? 1 : o.van); gl.uniform4f(pN.u.uD, o.troi0 || 12, o.troi1 || 46, o.troi === undefined ? .95 : o.troi, 0); gl.uniform1f(pN.u.uPx, V.px); gl.uniform1i(pN.u.uLop, lop); V.phu(); V.dem++; };
  /* thân rồng */
  const RN = 160, rv = new Float32Array(RN * 2 * 8), rvao = gl.createVertexArray(), rb = gl.createBuffer(); gl.bindVertexArray(rvao); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, rv.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.bindVertexArray(null);
  // X = [{x, y, nx, ny, t, w}], s0..s1: khoảng ngang thân
  V.than = (X, lop, o, s0 = -1, s1 = 1, u0 = -1, u1 = 1) => { V.xa(); const n = Math.min(X.length, RN); let k = 0; for (let i = 0; i < n; i++) { const p = X[i]; for (const [s, u] of [[s0, u0], [s1, u1]]) { rv[k++] = p.x + p.nx * p.w * s; rv[k++] = p.y + p.ny * p.w * s; rv[k++] = 0; rv[k++] = 1; rv[k++] = u; rv[k++] = p.t; rv[k++] = p.w; rv[k++] = 0; } }
    dung(pR); camU(pR); gl.uniform4fv(pR.u.uA, o.a); gl.uniform4fv(pR.u.uB, o.b); gl.uniform3fv(pR.u.uNet, o.net); gl.uniform3fv(pR.u.uVay, o.vay); gl.uniform3fv(pR.u.uBung, o.bung); gl.uniform1i(pR.u.uLop, lop); gl.bindVertexArray(rvao); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, rv, 0, k); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2); V.dem++; };
  /* tấm phôi */
  const taoAnh = (w, h, f, loc, muc) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, muc || 1, f || gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, muc ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, loc || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, b, w, h, xoa() { gl.deleteTexture(t); gl.deleteFramebuffer(b); } }; };
  V.taoAnh = taoAnh; V.mip = a => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.generateMipmap(gl.TEXTURE_2D); };  let bo = {}; const layBo = (w, h) => { const k = w + 'x' + h; if (!bo[k]) { const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); bo[k] = { P: taoAnh(w, h), A: taoAnh(a, b), B: taoAnh(a, b) }; } return bo[k]; };
  V.co = (w, h) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; for (const k in bo) { bo[k].P.xoa(); bo[k].A.xoa(); bo[k].B.xoa(); } bo = {}; } V.CW = w; V.CH = h; V.W = w; V.H = h; };
  let P = null; V.batDau = (w, h) => { V.W = w || V.CW; V.H = h || V.CH; P = layBo(V.W, V.H); gl.bindFramebuffer(gl.FRAMEBUFFER, P.P.b); gl.viewport(0, 0, V.W, V.H); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); V.dem = 0; };
  /* vết nứt: vẽ bằng canvas 2D nhỏ, đỏ = nứt, lục = vàng */
  const nutCv = document.createElement('canvas'); nutCv.width = 2048; nutCv.height = 1024; V.nutG = nutCv.getContext('2d', { willReadFrequently: false }); const tNut = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tNut); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); V.nutXong = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tNut); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nutCv); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); }; V.nutG.fillStyle = '#000'; V.nutG.fillRect(0, 0, 2048, 1024); V.nutXong(); V.nutCv = nutCv; V.tNut = tNut;
  const M0 = HG.MEN.lam; V.men = { a: M0, b: M0, lua: 0, manh: 0, chieu: 1 }; V.hieu = { hoa: 0, choi: 0, toi: 0, xam: 0 }; V.nutU = [1 / 72, -16, 1 / 36, 0];
  // phủ men ra màn hình (dich = null) hoặc ra một tấm ảnh
  // cất lớp nét tĩnh rồi trải lại mỗi khung, để chỉ phải vẽ lại con rồng
  let kho = null; V.cat = () => { V.xa(); const w = P.P.w, h = P.P.h; if (kho && (kho.w !== w || kho.h !== h)) { kho.xoa(); kho = null; } if (!kho) kho = taoAnh(w, h); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, P.P.b); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, kho.b); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, P.P.b); };
  V.trai = () => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, kho.b); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.P.b); gl.blitFramebuffer(0, 0, kho.w, kho.h, 0, 0, kho.w, kho.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, P.P.b); };
  V.xong = (t, dich, o = {}) => { V.xa(); gl.disable(gl.BLEND); dung(pB); gl.uniform1i(pB.u.uP, 0); gl.activeTexture(gl.TEXTURE0); for (const [f, to, x, y] of [[P.P, P.A, 1.5 / P.A.w, 0], [P.A, P.B, 0, 1.5 / P.A.h]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, to.b); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.uniform2f(pB.u.uE, x, y); V.phu(); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, dich ? dich.b : null); gl.viewport(0, 0, dich ? dich.w : V.CW, dich ? dich.h : V.CH); dung(pM); const u = pM.u; gl.bindTexture(gl.TEXTURE_2D, P.P.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, P.B.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tNut); gl.uniform1i(u.uP, 0); gl.uniform1i(u.uL, 1); gl.uniform1i(u.uNut, 2); gl.uniform4fv(u.uCam, cam); gl.uniform4f(u.uKh, 1 / V.W, 1 / V.H, o.phang ? 1 : 0, V.px); const a = V.men.a, b = V.men.b; gl.uniform3fv(u.uNen, [...a.nen, ...b.nen]); gl.uniform3fv(u.uK1, [...a.k1, ...b.k1]); gl.uniform3fv(u.uK2, [...a.k2, ...b.k2]); gl.uniform3fv(u.uK3, [...a.k3, ...b.k3]); gl.uniform4fv(u.uKi, [...a.ki, ...b.ki]); gl.uniform4f(u.uLua, V.men.lua, V.men.manh, 1, 0); const doc = V.H > V.W; gl.uniform4f(u.uCo, o.phang ? 0 : doc ? .55 : .95, doc ? -.62 : -.66, V.W / V.H, o.phang ? 0 : .20); const h = V.hieu; gl.uniform4f(u.uCh, o.phang ? 0 : h.hoa, o.phang ? 0 : h.choi, o.phang ? 0 : h.toi, o.phang ? 0 : h.xam); gl.uniform1f(u.uT, t); gl.uniform4fv(u.uVo, V.nutU); V.phu(); gl.activeTexture(gl.TEXTURE0); dang = null; };
  V.dungCT = p => dung(p); V.quenCT = () => { dang = null; }; V.tam = tam;
  return V;
};
})();
