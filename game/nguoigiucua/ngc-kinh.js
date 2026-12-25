/* Người giữ cửa: bộ dựng kính màu bằng WebGL2, thuần 2D.
   Mỗi hình được "cắt kính" vào hai tấm: tấm MÀU (màu thuỷ tinh) và tấm CHÌ (đỏ: viền chì, lục: nét vẽ đen trên kính,
   lam: số của mảnh kính). Lượt cuối soi đèn từ phía sau: kính dày mỏng không đều nên đậm nhạt khác nhau, ánh trăng và
   đèn lồng rọi qua, sáng tràn lên viền chì. Độ sáng từng mảnh nằm trong một bảng nhỏ nên thắp sáng mảnh nào không phải vẽ lại. */
(function () {
'use strict';
const NGC = window.NGC = window.NGC || {};
const DAU = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
const VS = DAU + 'void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
// dán một ô của tập hình (hoặc một mảnh kính giao diện) vào lớp động
const VS_O = DAU + `uniform vec4 uR;uniform vec4 uU;uniform vec2 uMan;uniform vec3 uXoay;out vec2 vU,vP;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vP=q*uR.zw;vU=mix(uU.xy,uU.zw,q);vec2 c=(q-uXoay.yz)*uR.zw;float s=sin(uXoay.x),k=cos(uXoay.x);c=vec2(c.x*k-c.y*s,c.x*s+c.y*k);vec2 p=uR.xy+uXoay.yz*uR.zw+c;gl_Position=vec4(p.x/uMan.x*2.-1.,1.-p.y/uMan.y*2.,0,1);}`;
const FS_O = DAU + `in vec2 vU,vP;uniform sampler2D uAc,uAm;uniform float uA;uniform float uId;layout(location=0)out vec4 oC;layout(location=1)out vec4 oM;
void main(){vec4 c=texture(uAc,vU)*uA,m=texture(uAm,vU)*uA;if(m.a+c.a<.004)discard;oC=vec4(c.rgb,max(c.a,m.a));float a=max(c.a,m.a);oM=vec4(m.rg,uId*a,a);}`;
const FS_UI = DAU + `in vec2 vU,vP;uniform vec4 uR;uniform float uBo,uChi,uA,uId,uVach;uniform vec3 uMau,uMau2;layout(location=0)out vec4 oC;layout(location=1)out vec4 oM;
float hop(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 h=uR.zw*.5;float L=uChi,d=hop(vP-h,h-L*.5-1.,uBo);float cov=1.-smoothstep(L*.5-.6,L*.5+.6,d);if(cov<=0.)discard;float l=1.-smoothstep(0.,L*.5,abs(d));
if(uVach>0.){float u=abs(vP.x-uVach);l=max(l,(1.-smoothstep(0.,L*.42,u))*step(d,0.));}
vec3 c=mix(uMau,uMau2,smoothstep(.15,.95,vP.y/uR.w));oC=vec4(c,1.)*cov*uA;oM=vec4(min(1.,l*1.25),0.,uId,1.)*cov*uA;}`;
/* Cửa sổ hoa hồng: sáu cánh, mỗi cánh tám mảnh. Vẽ bằng công thức nên cánh nở ra, khép lại, xoay đều mượt mà không phải cắt lại kính.
   NGC.hoaTinh ở dưới dùng cùng công thức để biết ngón tay chạm vào mảnh nào. */
const FS_HOA = DAU + `in vec2 vU,vP;uniform vec4 uR;uniform float uGoc[7];uniform float uQuay,uTam,uBk,uPx,uA,uPha,uGio;uniform vec4 uMau[49];uniform vec3 uVien[3];uniform int uChon;layout(location=0)out vec4 oC;layout(location=1)out vec4 oM;
const float PI=3.14159265;
float bien(float j,float s,float a){float n=.935-.135*(1.-pow(max(s,0.),.55));return j<.5?a:j<1.5?mix(a,n,.325):j<2.5?mix(a,n,.655):n;}
void main(){vec2 p=vP-uR.zw*.5;float r=length(p),q=r/uBk;if(q>1.012)discard;float th=mod(atan(p.y,p.x)-uQuay,2.*PI);
 float d=1e4,mang=0.;vec3 c=vec3(.03);float id=0.,ve=0.,duong=2.5*uPx;
 float dv=abs(q-.952)*uBk;
 if(q>.952){float n=48.,u=mod(atan(p.y,p.x),2.*PI)/(2.*PI)*n,f=fract(u);int i=int(u);d=min(dv,min(f,1.-f)/n*2.*PI*r);d=min(d,abs(1.-q)*uBk);c=uVien[i%3];id=2.+float(i%6);}
 else if(q<uTam){d=(uTam-q)*uBk;id=108.;float a=atan(p.y,p.x),k=q/uTam;c=uMau[48].rgb*.55;
   float R=uTam*.60*uBk;float rm=length(p);if(rm<R){vec2 m=p/R;float z=sqrt(max(0.,1.-dot(m,m)));float ph=uPha*2.*PI;float sg=dot(vec3(m.x,m.y,z),vec3(sin(ph),0.,-cos(ph)));c=mix(vec3(.16,.22,.42),vec3(1.,.95,.78),smoothstep(-.06,.06,sg));ve=.16*smoothstep(.52,.46,length(m-vec2(.25,-.2))/.5)+.12*smoothstep(.55,.48,length(m-vec2(-.3,.3))/.42);}
   d=min(d,abs(rm-R));if(rm>R){float n=12.,f=fract((a/(2.*PI)+uGio*.004)*n);d=min(d,min(f,1.-f)/n*2.*PI*rm);if(int(floor(mod((a/(2.*PI)+uGio*.004)*n,n)))%2==0)c=uMau[48].rgb;}}
 else{int i=0;for(int k=1;k<6;k++)if(th>=uGoc[k])i=k;float g0=uGoc[i],w=uGoc[i+1]-g0,u=clamp((th-g0)/w,0.,1.),s=sin(PI*u);
   float dg=min(th-g0,uGoc[i+1]-th);float dc=r*sin(min(dg,PI*.5));float n=bien(3.,s,uTam);
   if(q>n){ // khoé giữa hai cánh: kính xanh sẫm và một nụ tròn vàng
     d=min((q-n)*uBk*.86,dv);c=vec3(.10,.14,.36);id=8.;float g=th-g0<uGoc[i+1]-th?g0:uGoc[i+1];vec2 t=vec2(cos(g+uQuay),sin(g+uQuay))*uBk*.892;float e=length(p-t),R=uBk*.036;d=min(d,abs(e-R));if(e<R){c=vec3(.98,.74,.22);id=9.;}}
   else{float j=q<bien(1.,s,uTam)?0.:q<bien(2.,s,uTam)?1.:2.;float m=j<.5?2.:3.,v=u*m,f=fract(v);int o=int(min(floor(v),m-1.));int k=i*8+(j<.5?o:j<1.5?2+o:5+o);
     d=min(abs(q-bien(j,s,uTam)),abs(q-bien(j+1.,s,uTam)))*uBk*.9;d=min(d,min(f,1.-f)*w/m*r);if(j<2.5&&j>.5||j<.5)d=min(d,(q-uTam)*uBk);
     id=60.+float(k);vec4 M=uMau[k];c=M.rgb;float tr=5.2*uPx;ve=.34*(1.-smoothstep(.45*uPx,1.1*uPx,abs(d-tr-2.*uPx)));
     if(M.a>.5){float z=smoothstep(2.*uPx,2.8*uPx,d)*(1.-smoothstep(tr,tr+.8*uPx,d));c=mix(c,vec3(1.,.80,.30),z);ve*=1.-z;}
     if(k==uChon){float z=smoothstep(2.*uPx,2.8*uPx,d)*(1.-smoothstep(4.2*uPx,5.*uPx,d));c=mix(c,vec3(1.,.97,.88),z);mang=z;}}
   if(dc<d){d=dc;}if(dc<4.*uPx)duong=mix(3.6,2.5,smoothstep(0.,4.,dc/uPx))*uPx;}
 float l=1.-smoothstep(0.,duong,d);l=max(l,1.-smoothstep(0.,4.4*uPx,abs(1.-q)*uBk));l=max(l,1.-smoothstep(0.,3.6*uPx,dv));
 float cov=(1.-smoothstep(1.002,1.012,q))*uA;oC=vec4(c,1.)*cov;oM=vec4(min(1.,l*1.2),ve,id/255.,1.)*cov;}`;
const SOI = `uniform sampler2D uCs,uMs,uCd,uMd,uN;uniform sampler2D uBang;uniform vec2 uMan;uniform float uDpr,uT,uTroi,uNgay;uniform vec3 uXa,uXb,uYa,uYb;uniform vec4 uTrang;uniform vec3 uTrangMau;uniform vec4 uDen[8];uniform vec4 uDenMau[8];uniform int uSoDen;uniform vec4 uSong;uniform float uChieu;uniform vec4 uCuaSo;uniform vec3 uPhong;
vec3 tuyen(vec3 c){return c*c*(c*.305306011+.682171111)+c*.012522878;}
// ánh sáng phía sau tấm kính tại điểm p (đơn vị css px)
vec3 anhSau(vec2 p,out float trang){
  float g=clamp((p.y-uCuaSo.y)/(uCuaSo.w-uCuaSo.y),0.,1.);
  float r=distance(p,uSong.xy),k=uSong.w>0.?mix(uChieu,-uChieu,1.-smoothstep(uSong.z-70.,uSong.z+10.,r)):uChieu;k=k*.5+.5; // k: 1 xuôi (ấm), 0 ngược (lạnh)
  vec3 a=mix(uYa,uXa,k),b=mix(uYb,uXb,k);vec3 c=mix(a,b,g*g*(3.-2.*g));
  float may=texture(uN,p*.00082+vec2(uTroi*.11+uT*.0016,uTroi*.013)).r*.65+texture(uN,p*.0021+vec2(uTroi*.17,-uT*.002)).r*.35;c*=.52+may*.96;
  vec2 q=p-uTrang.xy;float d=length(q);trang=smoothstep(uTrang.z*1.12,uTrang.z*.8,d);c+=uTrangMau*uTrang.w*(exp(-d*d/(uTrang.z*uTrang.z*7.))*1.15+exp(-d/(uTrang.z*7.))*.5);
  float v=uSong.w>0.?exp(-pow((r-uSong.z)/26.,2.))*uSong.w:0.;c+=mix(vec3(.25,.7,1.6),vec3(1.7,.95,.3),step(uChieu,0.))*v;
  for(int i=0;i<uSoDen;i++){vec2 e=p-uDen[i].xy;float s=dot(e,e)/(uDen[i].z*uDen[i].z);c+=uDenMau[i].rgb*uDen[i].w*(exp(-s*2.6)+.32*exp(-s*.62));}
  return c;}
vec3 soi(vec2 fc,float lod){
  vec2 px=vec2(fc.x,uMan.y-fc.y),ud=fc/uMan,p=px/uDpr;px=(px-uPhong.xy*uDpr)/uPhong.z+uPhong.xy*uDpr;vec2 uv=px/uMan,h=1./uMan;px=clamp(px,vec2(0),uMan-1.);
  vec4 cd=textureLod(uCd,ud,lod),md=textureLod(uMd,ud,lod);vec3 cs=textureLod(uCs,uv,lod).rgb;vec4 ms=textureLod(uMs,uv,lod);
  vec2 mx=textureLod(uMd,ud+vec2(h.x,0),lod).ra,my=textureLod(uMd,ud-vec2(0,h.y),lod).ra;
  vec3 mau=cs*(1.-cd.a)+cd.rgb;float chi=ms.r*(1.-md.a)+md.r,ve=ms.g*(1.-md.a)+md.g;
  float so=md.a>.5?md.b/md.a:texelFetch(uMs,ivec2(px),0).b;int id=int(so*255.+.5);
  vec4 b0=texelFetch(uBang,ivec2(id,0),0),b1=texelFetch(uBang,ivec2(id,1),0);
  float bongChi=textureLod(uMs,uv,3.6).r*(1.-md.a)+.25*md.a;
  float trang;vec3 L=anhSau(p,trang);
  vec3 da=vec3(0);if(id==1){float n=texture(uN,p*.011).r*.6+texture(uN,p*.041).b*.4;da=tuyen(mau)*(.55+.9*n)*(.75+.5*uNgay);} // đá quanh cửa sổ: chỉ nhận ánh sáng hắt lại
  float goc=fract(so*37.7)*6.283;vec2 e=vec2(cos(goc),sin(goc)),q=vec2(dot(p,e),dot(p,vec2(-e.y,e.x)));
  vec4 n1=texture(uN,q*vec2(.0040,.0105)+so*7.),n2=texture(uN,q*.021+so*3.);
  float day=1.+(n1.g-.5)*.72+(n1.r-.5)*.78+(n2.r-.5)*.30+bongChi*.95;
  vec3 kinh=pow(max(tuyen(mau),vec3(.0012)),vec3(max(.35,day)));kinh=mix(kinh,tuyen(b1.rgb),b1.a);
  float sang=b0.r*4.;vec3 c=kinh*L*sang+kinh*b0.g*4.;
  c+=kinh*L*n2.b*.9*sang+vec3(n2.b)*L*.05; // bọt khí
  if(trang>0.&&uTrang.w>.5&&id>1){float v=texture(uN,(p-uTrang.xy)/uTrang.z*.17+.37).r;vec3 z=pow(kinh,vec3(.34))*uTrangMau*(1.25+1.5*smoothstep(.66,.34,v));c=mix(c,z,trang*.92*(1.-md.a));} // mặt trăng nhìn qua kính
  c*=1.-ve*.94;if(id==1)c=da;
  float phu=smoothstep(.10,.34,chi);vec2 gr=vec2(textureLod(uMs,uv+vec2(h.x,0),lod).r*(1.-mx.y)+mx.x,textureLod(uMs,uv+vec2(0,h.y),lod).r*(1.-my.y)+my.x)-chi;float l=clamp(.42+dot(gr,vec2(1.7,2.2)),0.,1.6);
  vec3 kl=vec3(.021,.022,.031)*(.5+l*1.7)+vec3(.20,.21,.27)*pow(clamp(l-.35,0.,1.),2.6)*.5;kl+=L*.012;
  return mix(c,kl,phu);}`;
const FS_NHO = DAU + SOI + `out vec4 o;uniform float uBuoc;void main(){vec3 c=soi(gl_FragCoord.xy*uBuoc,1.6);float l=max(c.r,max(c.g,c.b));o=vec4(c/(1.+l*.55)*smoothstep(.02,.7,l)*.6,1.);}`;
const FS_MO = DAU + `uniform sampler2D uA;uniform vec2 uB;out vec4 o;void main(){vec2 s=vec2(textureSize(uA,0)),u=gl_FragCoord.xy/uB.x/s;vec2 d=(uB.y>.5?vec2(0,1):vec2(1,0))/s;
vec3 c=texture(uA,u).rgb*.2270;c+=(texture(uA,u+d*1.3846).rgb+texture(uA,u-d*1.3846).rgb)*.3162;c+=(texture(uA,u+d*3.2308).rgb+texture(uA,u-d*3.2308).rgb)*.0703;o=vec4(c,1);}`;
const FS_CUOI = DAU + SOI + `out vec4 o;uniform sampler2D uM1,uM2,uM3;uniform float uToi;
void main(){vec3 c=soi(gl_FragCoord.xy,0.);vec2 u=gl_FragCoord.xy/uMan;vec3 b=texture(uM1,u).rgb*.30+texture(uM2,u).rgb*.42+texture(uM3,u).rgb*.62;c+=b*1.02;
c*=uToi;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(texelFetch(uN,ivec2(gl_FragCoord.xy)&255,0).a-.5)/170.;o=vec4(c,1);}`;
// hạt sáng cộng thêm
const VS_H = DAU + `layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;uniform vec2 uMan;out vec4 vC;void main(){gl_Position=vec4(aP.x/uMan.x*2.-1.,1.-aP.y/uMan.y*2.,0,1);gl_PointSize=aP.z;vC=aC;}`;
const FS_H = DAU + `in vec4 vC;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;o=vec4(vC.rgb*(exp(-d*7.)*1.2+(1.-d)*(1.-d)*.35)*vC.a,0.);}`;

function nhieu(n) { // tấm nhiễu lặp được: r mây, g vân sợi, b bọt khí, a hạt mịn
  let s = 20261225; const R = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const luoi = (a, b) => { const g = new Float32Array(a * b); for (let i = 0; i < g.length; i++) g[i] = R(); return (x, y) => { x *= a; y *= b; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (m, k) => g[(k % b + b) % b * a + (m % a + a) % a]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; };
  const M = [luoi(4, 4), luoi(8, 8), luoi(16, 16), luoi(32, 32), luoi(64, 64)], V = [luoi(3, 12), luoi(6, 28), luoi(10, 60), luoi(16, 110)], d = new Uint8Array(n * n * 4), bot = new Float32Array(n * n);
  for (let k = 0; k < 90; k++) { const x = R() * n, y = R() * n, r = 1 + R() * R() * 3.4; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const q = Math.hypot(i, j) / r, a = Math.max(0, 1 - Math.abs(q - .72) * 2.4) * .55 + Math.max(0, 1 - Math.hypot(i + r * .3, j + r * .3) / (r * .5)) * .9; const m = ((y + j | 0) % n + n) % n * n + ((x + i | 0) % n + n) % n; bot[m] = Math.max(bot[m], a); } }
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const u = x / n, v = y / n; const m = M[0](u, v) * .42 + M[1](u, v) * .27 + M[2](u, v) * .16 + M[3](u, v) * .1 + M[4](u, v) * .05, w = M[1](u, v) * .05, g = V[0](u, v + w) * .4 + V[1](u, v + w) * .3 + V[2](u, v + w) * .2 + V[3](u, v + w) * .1;
    const keo = z => Math.max(0, Math.min(1, (z - .5) * 1.7 + .5)) * 255; d[i * 4] = keo(m); d[i * 4 + 1] = keo(g); d[i * 4 + 2] = Math.min(255, bot[i] * 255); d[i * 4 + 3] = R() * 255; }
  return d;
}

NGC.taoKinh = function (cv) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const dung = (vs, fs) => { const p = gl.createProgram(); for (const [k, m] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(k); gl.shaderSource(s, m); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Kính: ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Kính: ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const t = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[t] = gl.getUniformLocation(p, t); } return { p, u }; };
  const pR = dung(VS_O, FS_HOA), pO = dung(VS_O, FS_O), pU = dung(VS_O, FS_UI), pN = dung(VS, FS_NHO), pM = dung(VS, FS_MO), pC = dung(VS, FS_CUOI), pH = dung(VS_H, FS_H);
  const tam = (loc, lap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, loc); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, loc === gl.NEAREST ? gl.NEAREST : gl.LINEAR); const l = lap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, l); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, l); return t; };
  const tN = tam(gl.LINEAR_MIPMAP_LINEAR, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, nhieu(256)); gl.generateMipmap(gl.TEXTURE_2D);
  const tCs = tam(gl.LINEAR_MIPMAP_LINEAR), tMs = tam(gl.LINEAR_MIPMAP_LINEAR), tAc = tam(gl.LINEAR), tAm = tam(gl.LINEAR), tB = tam(gl.NEAREST);
  const bang = new Uint8Array(256 * 2 * 4); for (let i = 0; i < 256; i++) { bang[i * 4] = 64; }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, bang);
  const vao = gl.createVertexArray(), hatVao = gl.createVertexArray(), hatBuf = gl.createBuffer(); gl.bindVertexArray(hatVao); gl.bindBuffer(gl.ARRAY_BUFFER, hatBuf); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.bindVertexArray(null);
  let W = 0, H = 0, dpr = 1, D = null, B = [];
  const khung = (w, h, n, loc) => { const f = gl.createFramebuffer(), T = []; for (let i = 0; i < n; i++) { const t = tam(loc || gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); T.push(t); } gl.bindFramebuffer(gl.FRAMEBUFFER, f); T.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(T.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { f, T, w, h }; };
  const bo = k => { if (!k) return; gl.deleteFramebuffer(k.f); k.T.forEach(t => gl.deleteTexture(t)); };
  const K = { gl, cv, dpr: 1, w: 0, h: 0 };
  // độ sáng của mảnh i: nhan ánh sáng sau kính, tu tự phát sáng, nhuom [r,g,b,độ] nhuộm màu khác
  K.sang = (i, nhan, tu, nhuom) => { bang[i * 4] = Math.max(0, Math.min(255, nhan * 63.75)); bang[i * 4 + 1] = Math.max(0, Math.min(255, (tu || 0) * 63.75)); const o = 1024 + i * 4; if (nhuom) { bang[o] = nhuom[0]; bang[o + 1] = nhuom[1]; bang[o + 2] = nhuom[2]; bang[o + 3] = nhuom[3] * 255; } else bang[o + 3] = 0; };
  K.co = (w, h, d) => { const nw = Math.round(w * d), nh = Math.round(h * d); K.w = w; K.h = h; K.dpr = dpr = d; if (nw === W && nh === H) return; W = cv.width = nw; H = cv.height = nh; bo(D); B.forEach(bo); D = khung(W, H, 2); const a = Math.ceil(W / 4), b = Math.ceil(H / 4); B = [khung(a, b, 1), khung(a, b, 1), khung(a >> 1, b >> 1, 1), khung(a >> 1, b >> 1, 1), khung(a >> 2, b >> 2, 1), khung(a >> 2, b >> 2, 1)]; };
  const dua = (t, c, mip, nhan) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!nhan); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (mip) gl.generateMipmap(gl.TEXTURE_2D); };
  K.duaTinh = (c, m) => { dua(tCs, c, true); dua(tMs, m, true); };
  K.duaTap = (c, m) => { dua(tAc, c, false, true); dua(tAm, m, false, true); };
  K.duaO = (c, m, x, y) => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, tAc); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.bindTexture(gl.TEXTURE_2D, tAm); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };
  const gan = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (u) gl.uniform1i(u, i); };
  /* S: {t, troi, ngay, chieu, xa, xb, ya, yb, trang[x,y,r,s], trangMau, den[[x,y,r,s],[r,g,b]], song[x,y,r,s], cuaSo[x0,y0,x1,y1], toi, o:[{x,y,w,h,u:[..],id,a,xoay}], ui:[...], hat: Float32Array, soHat} */
  K.ve = S => {
    gl.bindTexture(gl.TEXTURE_2D, tB); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 2, gl.RGBA, gl.UNSIGNED_BYTE, bang);
    gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST);
    // lớp động
    gl.bindFramebuffer(gl.FRAMEBUFFER, D.f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (S.ui && S.ui.length) { gl.useProgram(pU.p); const u = pU.u; gl.uniform2f(u.uMan, W, H); gl.uniform3f(u.uXoay, 0, .5, .5); gl.uniform4f(u.uU, 0, 0, 1, 1); for (const e of S.ui) { gl.uniform4f(u.uR, e.x * dpr, e.y * dpr, e.w * dpr, e.h * dpr); gl.uniform1f(u.uBo, Math.min(e.bo * dpr, e.w * dpr / 2 - 2, e.h * dpr / 2 - 2)); gl.uniform1f(u.uChi, (e.chi || 5) * dpr); gl.uniform1f(u.uA, e.a === undefined ? 1 : e.a); gl.uniform1f(u.uId, e.id / 255); gl.uniform1f(u.uVach, (e.vach || 0) * dpr); gl.uniform3fv(u.uMau, e.mau); gl.uniform3fv(u.uMau2, e.mau2 || e.mau); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    if (S.hoa) { const e = S.hoa, u = pR.u; gl.useProgram(pR.p); gl.uniform2f(u.uMan, W, H); gl.uniform3f(u.uXoay, 0, .5, .5); gl.uniform4f(u.uU, 0, 0, 1, 1); gl.uniform4f(u.uR, (e.x - e.R * 1.02) * dpr, (e.y - e.R * 1.02) * dpr, e.R * 2.04 * dpr, e.R * 2.04 * dpr); gl.uniform1fv(u.uGoc, e.goc); gl.uniform1f(u.uQuay, e.quay); gl.uniform1f(u.uTam, e.tam); gl.uniform1f(u.uBk, e.R * dpr); gl.uniform1f(u.uPx, dpr); gl.uniform1f(u.uA, e.a === undefined ? 1 : e.a); gl.uniform1f(u.uPha, e.pha || 0); gl.uniform1f(u.uGio, S.t); gl.uniform4fv(u.uMau, e.mau); gl.uniform3fv(u.uVien, e.vien); gl.uniform1i(u.uChon, e.chon === undefined ? -1 : e.chon); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (S.o && S.o.length) { gl.useProgram(pO.p); const u = pO.u; gan(u.uAc, 0, tAc); gan(u.uAm, 1, tAm); gl.uniform2f(u.uMan, W, H); for (const e of S.o) { gl.uniform4f(u.uR, e.x * dpr, e.y * dpr, e.w * dpr, e.h * dpr); gl.uniform4f(u.uU, e.u[0], e.u[1], e.u[2], e.u[3]); gl.uniform3f(u.uXoay, e.xoay || 0, .5, e.tam === undefined ? 1 : e.tam); gl.uniform1f(u.uA, e.a === undefined ? 1 : e.a); gl.uniform1f(u.uId, e.id / 255); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    gl.disable(gl.BLEND);
    const soi = (P) => { const u = P.u; gl.useProgram(P.p); gan(u.uCs, 0, tCs); gan(u.uMs, 1, tMs); gan(u.uCd, 2, D.T[0]); gan(u.uMd, 3, D.T[1]); gan(u.uN, 4, tN); gan(u.uBang, 5, tB); gl.uniform2f(u.uMan, W, H); gl.uniform1f(u.uDpr, dpr); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uTroi, S.troi); gl.uniform1f(u.uNgay, S.ngay || 0); gl.uniform1f(u.uChieu, S.chieu); gl.uniform3fv(u.uXa, S.xa); gl.uniform3fv(u.uXb, S.xb); gl.uniform3fv(u.uYa, S.ya); gl.uniform3fv(u.uYb, S.yb); gl.uniform4fv(u.uTrang, S.trang); gl.uniform3fv(u.uTrangMau, S.trangMau); gl.uniform4fv(u.uCuaSo, S.cuaSo); gl.uniform4fv(u.uSong, S.song || [0, 0, 0, 0]); gl.uniform3fv(u.uPhong, S.phong || [0, 0, 1]);
      const n = Math.min(8, S.den.length); gl.uniform1i(u.uSoDen, n); if (n) { const a = new Float32Array(32), b = new Float32Array(32); for (let i = 0; i < n; i++) { a.set(S.den[i][0], i * 4); b.set(S.den[i][1], i * 4); } gl.uniform4fv(u.uDen, a); gl.uniform4fv(u.uDenMau, b); } };
    // ánh sáng tràn
    soi(pN); gl.uniform1f(pN.u.uBuoc, 4); const ra = (k) => { gl.bindFramebuffer(gl.FRAMEBUFFER, k ? k.f : null); gl.viewport(0, 0, k ? k.w : W, k ? k.h : H); }; ra(B[0]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(pM.p); const mo = (tu, den, doc, ti) => { ra(den); gan(pM.u.uA, 0, tu.T[0]); gl.uniform2f(pM.u.uB, ti || 1, doc); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    mo(B[0], B[1], 0); mo(B[1], B[0], 1); mo(B[0], B[3], 0, .5); mo(B[3], B[2], 1); mo(B[2], B[5], 0, .5); mo(B[5], B[4], 1); mo(B[4], B[5], 0); mo(B[5], B[4], 1);
    soi(pC); gan(pC.u.uM1, 6, B[0].T[0]); gan(pC.u.uM2, 7, B[2].T[0]); gan(pC.u.uM3, 8, B[4].T[0]); gl.uniform1f(pC.u.uToi, S.toi === undefined ? 1 : S.toi); ra(null); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (S.soHat) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(pH.p); gl.uniform2f(pH.u.uMan, W, H); gl.bindVertexArray(hatVao); gl.bindBuffer(gl.ARRAY_BUFFER, hatBuf); gl.bufferData(gl.ARRAY_BUFFER, S.hat.subarray(0, S.soHat * 8), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, S.soHat); gl.bindVertexArray(null); gl.disable(gl.BLEND); }
  };
  return K;
};

/* ---------- hình học của cửa sổ hoa hồng (đơn vị: bán kính = 1) ---------- */
const bienHoa = (j, s, a) => { const n = .935 - .135 * (1 - Math.pow(Math.max(s, 0), .55)); return j === 0 ? a : j === 1 ? a + (n - a) * .325 : j === 2 ? a + (n - a) * .655 : n; };
NGC.hoaTinh = {
  // tâm của mảnh k (0..47): [góc, bán kính, bề rộng cung, bề cao]
  tam(k, goc, tam) { const i = k >> 3, m = k & 7, j = m < 2 ? 0 : m < 5 ? 1 : 2, n = j ? 3 : 2, o = j === 0 ? m : j === 1 ? m - 2 : m - 5, w = goc[i + 1] - goc[i], u = (o + .5) / n, s = Math.sin(Math.PI * u), a = bienHoa(j, s, tam), b = bienHoa(j + 1, s, tam); return [goc[i] + w * u, (a + b) / 2, w / n, b - a]; },
  // điểm (dx, dy) tính theo bán kính: -1 ngoài, 48 giữa, 0..47 mảnh; cánh: số cánh
  cham(dx, dy, goc, quay, tam) { const q = Math.hypot(dx, dy); if (q > 1.06) return { m: -1, canh: -1 }; if (q < tam) return { m: 48, canh: -1 }; let th = (Math.atan2(dy, dx) - quay) % (Math.PI * 2); if (th < 0) th += Math.PI * 2; let i = 0; for (let k = 1; k < 6; k++) if (th >= goc[k]) i = k; const u = (th - goc[i]) / (goc[i + 1] - goc[i]), s = Math.sin(Math.PI * u), j = q < bienHoa(1, s, tam) ? 0 : q < bienHoa(2, s, tam) ? 1 : 2, o = Math.min(j ? 2 : 1, Math.floor(u * (j ? 3 : 2))); return { m: i * 8 + (j === 0 ? o : j === 1 ? 2 + o : 5 + o), canh: i }; },
  // điểm trong mảnh k theo toạ độ ô phòng (u, v từ 0..1)
  trong(k, goc, tam, x, y) { const i = k >> 3, m = k & 7, j = m < 2 ? 0 : m < 5 ? 1 : 2, n = j ? 3 : 2, o = j === 0 ? m : j === 1 ? m - 2 : m - 5, w = goc[i + 1] - goc[i], u = (o + .16 + x * .68) / n, s = Math.sin(Math.PI * u), a = bienHoa(j, s, tam), b = bienHoa(j + 1, s, tam); return [goc[i] + w * u, b - (b - a) * (.17 + y * .66)]; }
};

/* ---------- thợ cắt kính: vẽ cùng lúc lên tấm màu và tấm chì ---------- */
class Tho {
  constructor(w, h) { const t = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }; this.c = t(); this.m = t(); this.x = this.c.getContext('2d'); this.y = this.m.getContext('2d'); this.w = w; this.h = h; this.n = 1; for (const g of [this.x, this.y]) { g.lineJoin = 'round'; g.lineCap = 'round'; } }
  xoa(nenMau, so) { for (const g of [this.x, this.y]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, this.w, this.h); } if (nenMau) { this.x.fillStyle = nenMau; this.x.fillRect(0, 0, this.w, this.h); this.y.fillStyle = 'rgb(0,0,' + so + ')'; this.y.fillRect(0, 0, this.w, this.h); } return this; }
  mt(a, b, c, d, e, f) { this.x.setTransform(a, b, c, d, e, f); this.y.setTransform(a, b, c, d, e, f); return this; }
  luu() { this.x.save(); this.y.save(); return this; } tra() { this.x.restore(); this.y.restore(); return this; }
  doi(x, y) { this.x.translate(x, y); this.y.translate(x, y); return this; } ti(a, b) { b = b === undefined ? a : b; this.x.scale(a, b); this.y.scale(a, b); return this; } xoay(a) { this.x.rotate(a); this.y.rotate(a); return this; }
  cat(p) { this.x.clip(p); this.y.clip(p); return this; }
  // mảnh kính: màu (chuỗi hoặc gradient), số mảnh
  kinh(p, mau, so) { this.x.fillStyle = mau; this.x.fill(p); this.y.globalCompositeOperation = 'source-over'; this.y.fillStyle = 'rgb(0,0,' + (so || 0) + ')'; this.y.fill(p); return this; }
  // viền chì: ba nét chồng nhau cho sống lưng nổi
  chi(p, r) { const g = this.y; g.globalCompositeOperation = 'lighter'; for (const [k, a] of [[1, 88], [.68, 88], [.34, 88]]) { g.lineWidth = r * k; g.strokeStyle = 'rgb(' + a + ',0,0)'; g.stroke(p); } this.x.lineWidth = r * .9; this.x.strokeStyle = '#15151c'; this.x.stroke(p); g.globalCompositeOperation = 'source-over'; return this; }
  moi(x, y, r) { const g = this.y; g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgb(220,0,0)'); q.addColorStop(.6, 'rgb(120,0,0)'); q.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; return this; }
  // nét vẽ đen nung trên kính
  net(p, r, a) { const g = this.y; g.globalCompositeOperation = 'lighter'; g.lineWidth = r; g.strokeStyle = 'rgb(0,' + Math.round((a === undefined ? 1 : a) * 255) + ',0)'; g.stroke(p); g.globalCompositeOperation = 'source-over'; return this; }
  to(p, a) { const g = this.y; g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(0,' + Math.round((a === undefined ? 1 : a) * 255) + ',0)'; g.fill(p); g.globalCompositeOperation = 'source-over'; return this; }
}
NGC.Tho = Tho;
})();
