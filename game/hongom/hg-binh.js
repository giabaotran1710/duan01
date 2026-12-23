/* Hồn Gốm - chiếc bình. Dáng bình nặn từ độ cao mà rồng đã bay qua, mặt bình là bức tranh của chính ván đó. */
(function () {
'use strict';
const HG = window.HG, kep = HG.kep, TAU = HG.TAU, NR = 40;
/* ---------- dáng bình ---------- */
HG.DANG = { bat: 'Bát chân cao', cho: 'Chóe', tyba: 'Bình tỳ bà', holo: 'Bình hồ lô', mai: 'Mai bình', cutoi: 'Bình củ tỏi', loc: 'Lộc bình', ong: 'Ống quyển', thap: 'Thạp', tam: 'Bình tam sơn', trang: 'Bình ôm trăng', rong: 'Độc bình rồng' };
HG.GOI_Y = { bat: 'Ván rất ngắn', cho: 'Bơi lưng chừng, ít bay', tyba: 'Ở dưới nước lâu, ít khi bay cao', holo: 'Lặn sát đáy, bay vừa tầm', mai: 'Lặn vừa phải, bay thật lâu', cutoi: 'Vừa chạm nước đã vọt lên', loc: 'Ở trên tầng mây thật lâu', ong: 'Tầng nào cũng ghé đều nhau', thap: 'Quanh quẩn gần mặt nước', tam: 'Hết sát đáy lại vọt lên tận mây', trang: 'Chạm trăng hai lần trong một ván', rong: 'Đi hết năm đời gốm' };
/* bóng dáng từng loại, cho ô chưa có trên kệ: bán kính từ chân lên miệng */
HG.BONG = { bat: [.30, .22, .20, .24, .55, .78, .90, .95], cho: [.42, .50, .78, .92, .92, .74, .50, .54], tyba: [.34, .62, .80, .72, .46, .28, .24, .36], holo: [.42, .72, .80, .58, .34, .52, .56, .30], mai: [.30, .34, .44, .60, .80, .84, .56, .32], cutoi: [.44, .74, .78, .50, .26, .24, .38, .26], loc: [.32, .42, .52, .56, .54, .36, .30, .46], ong: [.44, .43, .42, .42, .42, .42, .43, .46], thap: [.60, .68, .72, .74, .74, .72, .66, .62], tam: [.52, .66, .40, .56, .34, .48, .28, .36], trang: [.30, .58, .84, .94, .84, .58, .28, .36], rong: [.40, .36, .52, .72, .80, .62, .36, .50] };
const NEP = { thap: [0, .20, .52, .24, .04, 8], cho: [.14, .34, .32, .18, .02, 8], tyba: [.34, .26, .20, .14, .06, 11], holo: [.27, .15, .19, .24, .15, 13], mai: [.13, .13, .17, .23, .34, 22], cutoi: [0, .20, .27, .40, .13, 13], ong: [.17, .19, .21, .24, .19, 15], loc: [.20, .09, .12, .15, .44, 24], tam: [.26, .11, .14, .18, .31, 17] };
HG.nanDang = function (h, tin = {}) { // h: 48 khoang độ cao từ -12,5 m, mỗi khoang 0,77 m
  const dinh = Math.max(6, Math.min(24, tin.cao || 8)), n = Math.min(47, Math.round((dinh + 12.5) / 37 * 48)), a = Array.from(h).slice(0, n + 1); let tong = 0; a.forEach(v => tong += v); if (tong < .5) return HG.nanDang(MAU_DANG, { cao: 14 });
  const L = (x, sg) => { let s = 0, w = 0; for (let i = 0; i <= n; i++) { const k = Math.exp(-.5 * ((i - x) / sg) ** 2); s += a[i] * k; w += k; } return s / w; };
  let p = []; for (let i = 0; i <= NR; i++) p.push(L(1 + i / NR * (n - 2.5), 2.1)); const m = Math.max(...p), tb = p.reduce((s, v) => s + v, 0) / p.length; p = p.map(v => Math.pow(v / m, .72));
  const cao = 1.75 + (dinh - 6) / 18 * 1.35, r = p.map((v, i) => { const t = i / NR; let q = .25 + .62 * v; q *= 1 - .30 * Math.exp(-t * 16); const c = Math.exp(-(1 - t) * 11); q = q * (1 - c) + (.27 + .16 * v) * c; return q; });
  for (let k = 0; k < 2; k++) for (let i = 1; i < NR; i++) r[i] = (r[i - 1] + 2 * r[i] + r[i + 1]) / 4;
  // miệng loe
  for (let i = NR - 4; i <= NR; i++) { const k = (i - (NR - 4)) / 4; r[i] = r[NR - 4] * (1 - k) + (r[NR - 4] * .86 + .13) * k + (i === NR ? .02 : 0); }
  // đặt tên: đo xem ván này ở tầng nào lâu (đáy, lưng chừng, mặt nước, trên không, tầng mây) rồi so với nếp bay của từng dáng
  const F = [0, 0, 0, 0, 0]; let ts = 0; Array.from(h).forEach((v, i) => { const y = -12.5 + i * .77; F[y < -7 ? 0 : y < -3 ? 1 : y < 3 ? 2 : y < 9 ? 3 : 4] += v; ts += v; }); let ma;
  if ((tin.trang || 0) >= 2) ma = 'trang'; else if ((tin.chang || 0) >= 5) ma = 'rong'; else if ((tin.giay || 99) < 14) ma = 'bat'; else { let it = 9; for (const k in NEP) { let q = Math.pow((Math.min(26, tin.cao || 8) - NEP[k][5]) / 34, 2); for (let i = 0; i < 5; i++) q += Math.pow(F[i] / ts - NEP[k][i], 2); if (q < it) { it = q; ma = k; } } }
  if (ma === 'bat') for (let i = 0; i <= NR; i++) { const t = i / NR; r[i] = t < .26 ? .30 - .10 * Math.sin(t / .26 * Math.PI) : .24 + .70 * Math.pow(Math.sin((t - .26) / .74 * Math.PI / 2), .75); }
  return { r: r.map(v => Math.round(v * 1000) / 1000), cao: Math.round((ma === 'bat' ? 1.15 : cao) * 100) / 100, ma, ten: HG.DANG[ma], dinh };
};
const MAU_DANG = []; for (let i = 0; i < 48; i++) { const y = -12.5 + i * .77; MAU_DANG.push(6 * Math.exp(-(((y + 4.6) / 3.4) ** 2)) + 1.1 * Math.exp(-(((y - 7) / 5) ** 2))); }
HG.MAU_DANG = MAU_DANG;

/* ---------- chương trình tô bình và gian xưởng ---------- */
const D = '#version 300 es\nprecision highp float;precision highp sampler2D;\n', ON = `float hN(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+1.),f.x),f.y);}\n`;
const MT = `vec3 xuong(vec3 d){ // gian xưởng tối: cửa sổ bên trái, ánh lửa lò bên phải
 vec3 c=mix(vec3(.030,.018,.012),vec3(.10,.065,.045),smoothstep(-.4,.9,d.y));
 vec3 w=normalize(vec3(-.80,.42,.62));vec3 u=normalize(cross(vec3(0.,1.,0.),w)),v=cross(w,u);float k=dot(d,w);if(k>0.){vec2 q=vec2(dot(d,u),dot(d,v))/k;vec2 a=abs(q);float o=smoothstep(.36,.32,a.x)*smoothstep(.56,.52,a.y);o*=smoothstep(.012,.03,a.x)*smoothstep(.012,.03,abs(a.y-.0))*1.;c+=o*vec3(1.,.97,.92)*1.5;c+=vec3(.5,.52,.55)*exp(-dot(q,q)*2.2)*.35;}
 float l=max(0.,dot(d,normalize(vec3(.9,-.05,.35))));c+=vec3(1.,.42,.12)*(pow(l,9.)*.42+pow(l,60.)*.7);return c;}\n`;
const VSX = D + `layout(location=0) in vec2 aP;out vec2 vU;void main(){vU=aP;gl_Position=vec4(aP,0.,1.);}`;
const FSX = D + ON + `in vec2 vU;out vec4 o;uniform vec4 uB;uniform vec4 uK;uniform float uT;uniform vec2 uTl;
void main(){vec2 p=vec2(vU.x*uTl.x,vU.y);float yb=uB.y;vec3 c; // yb: mép bàn trên màn hình, uB.x tâm, uB.z bán kính chân
 float cs=exp(-dot((p-vec2(uB.x-.9,.7))*vec2(.55,.8),(p-vec2(uB.x-.9,.7))*vec2(.55,.8))*1.2);
 float tuong=N(p*2.1+3.)*.5+N(p*7.)*.3+N(p*19.)*.2;c=mix(vec3(.060,.036,.024),vec3(.235,.150,.100),cs)*(.75+.5*tuong);
 c+=vec3(.55,.20,.05)*exp(-length((p-vec2(uB.x+1.5,-.35))*vec2(.8,1.))*1.7)*(.40+.10*sin(uT*7.)+.06*sin(uT*17.3));
 float dt=(yb+.20)-p.y;if(dt>0.){float z=1./(dt+.16);vec2 g=vec2((p.x-uB.x)*z*.42,z);float van=N(vec2(g.x*2.,g.y*15.+N(g*2.)*3.));float th=N(vec2(g.x*1.2+3.,g.y*46.));vec3 go=mix(vec3(.105,.050,.028),vec3(.250,.130,.070),van*.75+th*.35);
  float bong=exp(-pow(length(vec2((p.x-uB.x-.05)/(uB.z*1.5),(p.y-yb+.012)/(uB.z*.42))),2.)*.9);bong=max(bong,1.-smoothstep(.9,1.12,length(vec2((p.x-uB.x)/uB.z,(p.y-yb)/(uB.z*.17)))));go*=.55+.75*exp(-dot(p-vec2(uB.x-.55,yb-.1),p-vec2(uB.x-.55,yb-.1))*1.1);go*=1.-.85*bong;
  go+=vec3(.9,.36,.10)*.10*exp(-length(p-vec2(uB.x+1.1,yb-.1))*1.6);go+=uK.x*vec3(1.,.45,.12)*bong*1.2;c=mix(c,go,smoothstep(0.,.012,dt));}
 // bụi bay trong nắng
 for(int i=0;i<14;i++){float f=float(i);vec2 q=vec2(fract(hN(vec2(f,1.))+uT*.006*(1.+hN(vec2(f,5.))))*2.4-1.7+uB.x,fract(hN(vec2(f,2.))-uT*.010*hN(vec2(f,3.)))*2.-1.);float r=length(p-q);c+=vec3(1.,.85,.6)*.10*exp(-r*r*9000.)*(.5+.5*sin(uT*.7+f*2.));}
 c+=vec3(1.,.45,.13)*uK.x*.22*exp(-length(p-vec2(uB.x,.0))*1.3);
 c*=1.-.45*smoothstep(.7,1.9,length(p*vec2(.75,.9)));o=vec4(mix(c,vec3(.955,.965,.955),uK.y),1.);}`;
const VSV = D + `layout(location=0) in vec4 aP;layout(location=1) in vec2 aN;uniform vec4 uM;uniform vec4 uV;out vec3 vN;out vec3 vP;out vec2 vS;void main(){float g=aP.x*6.2831853;vec3 p=vec3(sin(g)*aP.z,aP.y,cos(g)*aP.z);vN=vec3(sin(g)*aN.x,aN.y,cos(g)*aN.x);vP=p;vS=vec2(aP.x,aP.w);
 float c=cos(uV.x),s=sin(uV.x);vec3 q=vec3(p.x,p.y-uV.y,p.z);q=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);float z=uV.z-q.z;gl_Position=vec4(q.x*uM.x+uM.z*z,q.y*uM.y+uM.w*z,(z-uV.z)*.1*z,z);}`;
const FSV = D + ON + MT + `in vec3 vN;in vec3 vP;in vec2 vS;out vec4 o;
vec3 men(sampler2D A,vec2 s){vec2 g=vec2(1./1.06,1.);float u=fract(s.x);vec2 dx=dFdx(s)*g,dy=dFdy(s)*g;vec3 a=textureGrad(A,vec2((u+.06)/1.06,s.y),dx,dy).rgb;float k=smoothstep(.945,.995,u);if(k>0.)a=mix(a,textureGrad(A,vec2((u-.94)/1.06,s.y),dx,dy).rgb,k);return a;}uniform sampler2D uA;uniform vec4 uV;uniform vec4 uK;uniform float uX;uniform float uT;uniform int uTr;
void main(){vec3 n=normalize(vN);float c=cos(uV.x),s=sin(uV.x);vec3 mat=vec3(0.,uV.y,0.)+uV.z*vec3(0.,s,c);vec3 v=normalize(mat-vP);float nv=dot(n,v);
 if(uTr==1){n=-n;nv=-nv;float sau=smoothstep(.0,.35,1.-vS.y);vec3 k=mix(vec3(.55,.56,.54),vec3(.02),clamp(sau*2.2,0.,1.));k+=vec3(1.,.4,.1)*uK.x*1.2;o=vec4(k,1.);return;}
 vec3 a=men(uA,vec2(vS.x+uX,vS.y));vec3 a0=a;a=a*a;
 float g0=vS.x*6.2832;vec2 g=vec2(N(vec2(cos(g0)*9.,sin(g0)*9.+vS.y*30.)),N(vec2(cos(g0)*9.+9.,sin(g0)*9.+vS.y*30.)))-.5;vec3 nn=normalize(n+vec3(g.x,g.y,0.)*.035);
 vec3 L=normalize(vec3(-.72,.52,.70));float df=dot(nn,L)*.55+.45;df=max(df,0.);df*=df;vec3 as=vec3(1.05,1.0,.94)*df*1.30+vec3(.10,.11,.13)*(.5+.5*n.y)+vec3(.60,.25,.09)*pow(max(0.,dot(nn,normalize(vec3(.92,-.05,.30)))),2.)*.55;
 float ao=smoothstep(-.02,.14,vS.y);as*=.35+.65*ao;vec3 k=a*as;
 float F=.045+.955*pow(1.-clamp(nv,0.,1.),5.);vec3 r=reflect(-v,nn);vec3 e=xuong(r);if(r.y<0.)e=mix(e,vec3(.075,.036,.020)*(.4+.6*ao),smoothstep(0.,-.25,r.y));k+=e*F*1.6+e*.030;
 float va=smoothstep(.55,.9,a.r)*smoothstep(.30,.14,a.b)*smoothstep(.16,.34,a.g);k+=va*(e*vec3(1.,.72,.30)*1.5+vec3(.10,.06,.01)); // vàng vá phản chiếu mạnh
 k=k/(1.+k*.18);k=sqrt(k);
 float q=uK.x;if(q>0.){float gg=vS.x*6.2832;float h=.75+.35*N(vec2(cos(gg)*2.6+vS.y*3.,sin(gg)*2.6+vS.y*7.+uT*.3));vec3 nong=mix(vec3(.75,.10,.02),vec3(1.,.78,.36),clamp(q*1.3*h-.25+.15*nv,0.,1.))*(.55+.75*clamp(nv,0.,1.));float mm=smoothstep(0.,.75,q*h*1.25);k=mix(k,nong,mm);}
 k=mix(k,a0*1.02,uK.y);
 float al=clamp(nv/max(fwidth(nv),1e-4),0.,1.);o=vec4(k,al);}`;

HG.taoBinh = function (V, H) {
  const gl = V.gl, B = { anh: null, dang: null, goc: 0 }, pX = V.ct(VSX, FSX), pV = V.ct(VSV, FSV);
  const NG = 72, NC = 90, vao = gl.createVertexArray(), vb = gl.createBuffer(), eb = gl.createBuffer(), dv = new Float32Array((NG + 1) * (NC + 1) * 6), I = []; for (let j = 0; j < NC; j++) for (let i = 0; i < NG; i++) { const a = j * (NG + 1) + i, b = a + NG + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, dv.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null);
  const lay = (r, t) => { const x = kep(t, 0, 1) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x)), f = x - i, a = r[Math.max(0, i - 1)], b = r[i], c = r[i + 1], d = r[Math.min(r.length - 1, i + 2)]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };
  B.lay = lay;
  B.dung = dg => { B.dang = dg; let k = 0; for (let j = 0; j <= NC; j++) { const t = j / NC, r = lay(dg.r, t), e = .004, dr = (lay(dg.r, Math.min(1, t + e)) - lay(dg.r, Math.max(0, t - e))) / ((Math.min(1, t + e) - Math.max(0, t - e)) * dg.cao); const l = Math.hypot(1, dr); for (let i = 0; i <= NG; i++) { dv[k++] = i / NG; dv[k++] = t * dg.cao; dv[k++] = r; dv[k++] = t; dv[k++] = 1 / l; dv[k++] = -dr / l; } } gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dv); };
  /* bức tranh quanh bình: khổ 22 x cao, nối liền hai mép */
  const CA = HG.taoCanh(V, H); let R = null;
  B.tranh = (tin, w = 2048, h = 1024) => { if (!B.anh || B.anh.w !== w) { if (B.anh) B.anh.xoa(); B.anh = V.taoAnh(w, h, gl.RGBA8, 0, 5); } const r = HG.xucxac(tin.hat || 5), dg = tin.dang, mb = dg.r.reduce((a, v) => a + v, 0) / dg.r.length, RONG = 21, CAO = RONG / (TAU * Math.max(.45, mb)) * dg.cao, y0 = -CAO * .40, giu = { ...V.men }, nutU = V.nutU; V.men = { a: HG.MEN[tin.men || 'lam'], b: HG.MEN.lam, lua: 0, manh: 0 };
    V.batDau(w, h); V.cao = CAO; V.rong = RONG; V.cx = RONG / 2; V.cy = y0 + CAO / 2; const cx = V.cx, cy = V.cy; V.may(cx, cy, CAO); V.rong = RONG; V.rong = RONG * 1.06; V.cx = RONG * .47; V.camDat(V.cx, cy, V.rong, CAO); const t = 1.3, W = RONG;
    const lap = f => { for (const d of [-W, 0, W]) f(d); }; // vẽ ba lần để nối mép
    const tc = tin.chang || 0; V.nuoc(0, t, { troi0: y0 + CAO * .78, troi1: y0 + CAO * 1.35, troi: tin.trang ? .55 : .28 });
    lap(d => { V.ve(H.nuiXa, d + 5, 0, .62, .75); V.ve(H.nuiXa, d + 15, 0, -.6, .6); V.ve(tc >= 2 ? H.nui2 : H.nui1, d + 16.4, -.1, .50); V.ve(H.nui1, d + 4.2, -.1, -.42, .42); });
    const bo = ['dao', 'daoTre', 'dinh', 'thuyen']; lap(d => { V.ve(H[bo[Math.floor((tin.hat || 1) % 3)]], d + 3.4, .0, .82); V.ve(H.thuyen, d + 18.3, .25, .62); });
    const sg = x => .20 * Math.sin(x / W * TAU * 3) + .10 * Math.sin(x / W * TAU * 7 + 1); V.matNuoc(sg); V.nuoc(1, 0, { sau: CAO * .4, dam: .26, lien: 1 });
    lap(d => { for (let i = 0; i < 5; i++) { const x = (i + .3) * W / 5, k = ['sen', 'la', 'sen2', 'la2', 'nu'][i]; V.ve(H[k], d + x + .6, sg(x + .6) + .1, .62); } for (let i = 0; i < 3; i++) { const x = (i + .5) * W / 3; V.ve(H.song, d + x, sg(x) - .02, .62); } });
    // những gì đã gặp trong ván
    lap(d => { if (tin.trang) V.ve(H.trang, d + 17.2, y0 + CAO * .80, Math.min(.62, CAO * .06)); const nh = Math.min(5, tin.hac || 0); for (let i = 0; i < nh; i++) { const x = d + 14.2 + i * 1.7, y = y0 + CAO * (.62 + .05 * (i % 3)), f = .7 - i * .25; V.ve(H.canh, x - .02, y + .04, .62, .62 * f, 0, [.75, 1, 1, 1]); V.ve(H.hac, x, y, .62); V.ve(H.canh, x + .05, y + .05, .66, .66 * (f + .15)); } const nd = Math.min(6, tin.den || 0); for (let i = 0; i < nd; i++) V.ve(H.den, d + 1.2 + i * 1.3, y0 + CAO * (.66 + .04 * Math.sin(i * 2)), .6); for (const [x, y, k, s] of [[1.6, .80, 'may1', .6], [8.6, .88, 'may2', .62], [13.2, .82, 'may3', .7], [19.6, .70, 'may2', .5]]) V.ve(H[k], d + x, y0 + CAO * y, s); if (tin.noc) V.ve(H.noc, d + 19.4, y0 + CAO * .22, -.5, .5); for (let i = 0; i < 5; i++) V.ve(H.ca, d + 1.4 + (i % 3) * .9, y0 + CAO * .24 + Math.floor(i / 3) * .4, .5); });
    // chân bình cánh sen, cổ bình mây
    const nS = 11, w1 = W / nS; for (let i = 0; i < nS; i++) V.ve(H.canhSen, i * w1, y0 + CAO * .115, w1 / 3.8, CAO * .115 / 2.75); V.net([[-1, y0 + CAO * .945, 1], [W + 1, y0 + CAO * .945, 1]], .07, 1); V.net([[-1, y0 + CAO * .925, 1], [W + 1, y0 + CAO * .925, 1]], .03, .9); for (let i = 0; i < 22; i++) { const x = (i + .5) * W / 22; V.net(HG.xoan(x, y0 + CAO * .968, .26, .05, 0, 1.5, 1, .5), .05, .9); } V.net([[-1, y0 + CAO * .992, 1], [W + 1, y0 + CAO * .992, 1]], .22, .9);
    V.cat(); V.men = giu;
    // vết nứt vá vàng nằm trên con rồng nên cất thành lưới riêng
    if (B.nutM) { B.nutM.xoa && B.nutM.xoa(); B.nutM = null; } if ((tin.nut || []).length) { const rn = HG.xucxac((tin.hat || 3) * 13 + 5); B.nutM = V.hinh(c => tin.nut.forEach(yy => { const nut = HG.veNut(rn, (rn() * .62 + .08) * W, y0 + CAO * kep((yy + 12.5) / 30, .16, .86), CAO * .20); for (const n of nut) c.net(n, .235, .5, { tho: true }); for (const n of nut) c.net(n, .18, [0, .92, .92], { tho: true }); })); }
    // đường bơi khép kín quanh bình, lấy theo những cú nhảy của ván
    const cg = tin.cong && tin.cong.length > 6 ? tin.cong : [0, 3, 6, 7, 5, 1, -4, -6, -5, -1, 2, 5, 6, 4, 0, -4, -5, -3]; const mxY = Math.max(4, ...cg), D2 = []; for (let i = 0; i < 128; i++) { const z = i / 128 * cg.length, q = Math.floor(z), f = z - q, u = cg[q], v = cg[(q + 1) % cg.length], y = u + (v - u) * f; D2.push(y > 0 ? y / mxY * CAO * .30 : y / 12.5 * CAO * .15); } for (let z = 0; z < 26; z++) for (let i = 0; i < 128; i++) D2[i] = (D2[(i + 127) % 128] + D2[i] * 2 + D2[(i + 1) % 128]) / 4;
    B.duongY = x => { const z = ((x / W % 1) + 1) % 1 * 128, q = Math.floor(z), f = z - q; return D2[q % 128] + (D2[(q + 1) % 128] - D2[q % 128]) * f + .15; }; B.T = { W, CAO, y0, w, h, men: tin.men || 'lam', vang: tin.vang };
    B.ro = HG.taoRong(tin.rong || 'con'); B.ro.d = { ...B.ro.d, dai: 8.6 }; B.rx = 13.6; const x0 = B.rx - 12; B.ro.dat(x0, B.duongY(x0), 0); for (let i = 1; i <= 240; i++) { const x = x0 + i * .05; B.ro.buoc(1 / 60, x, B.duongY(x), Math.atan2(B.duongY(x + .1) - B.duongY(x - .1), .2), i / 60, 0); } B.ro.chop = 1; B.ro.ham = .25; B.to(0); };
  /* con rồng tỉnh dậy: bơi thêm một quãng rồi tô lại mặt bình */
  B.bo = (dt, t, v) => { const n = Math.max(1, Math.ceil(dt * v / .12)); for (let i = 0; i < n; i++) { B.rx += v * dt / n; B.ro.buoc(dt / n, B.rx, B.duongY(B.rx), Math.atan2(B.duongY(B.rx + .15) - B.duongY(B.rx - .15), .3), t, 0); } };
  B.to = t => { const T = B.T, giu = { ...V.men }, W = T.W, cy = T.y0 + T.CAO / 2; V.men = { a: HG.MEN[T.men], b: HG.MEN.lam, lua: 0, manh: 0, chieu: 1 }; V.batDau(T.w, T.h); V.trai(); const cam = d => { V.camDat(W * .47 + d, cy, W * 1.06, T.CAO); }; const k = Math.floor(B.rx / W) * W, u = B.rx - k; B.ro.vang = T.vang ? .85 : 0; B.ro.toi = T.men === 'den'; for (const d of [k, k - W, k + W]) { if (d === k - W && u > 11.5) continue; if (d === k + W && u < W - 4) continue; cam(d); B.ro.ve(V, H); V.ve(H.ngocTo, B.rx + 2.9, B.duongY(B.rx + 2.9) + .35, .58); } if (B.nutM) for (const d of [-W, 0, W]) { cam(0); V.ve(B.nutM, d, 0); } cam(0); V.xong(t, B.anh, { phang: true }); V.mip(B.anh); V.men = giu; };
  B.gocRong = () => 1 - (((B.rx - 1.5) / B.T.W % 1) + 1) % 1; // góc xoay để con rồng quay mặt ra trước
  B.ve = (t, o) => { const W = V.CW, Hh = V.CH, tl = W / Hh; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); const dg = B.dang, zoom = o.zoom || 1, nghieng = o.nghieng === undefined ? .16 : o.nghieng, xa = 7.5, cao = dg.cao, k = (o.co || .60) * zoom, my = 2 * k / 3.1 * xa, ox = (o.x || 0) / tl, oy = o.y || 0; const giua = o.giua === undefined ? cao * .5 : o.giua;
    const yc = (-(giua) * Math.cos(nghieng)) * 2 * k / 3.1 * xa / (xa + Math.sin(nghieng) * giua) + oy;
    if (o.nen !== undefined) { gl.clearColor(o.nen, o.nen, o.nen, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else { V.dungCT(pX); gl.uniform4f(pX.u.uB, ox * tl, yc, dg.r[1] * 2 * k / 3.1, 0); gl.uniform4f(pX.u.uK, o.nong || 0, o.men || 0, 0, 0); gl.uniform1f(pX.u.uT, t); gl.uniform2f(pX.u.uTl, tl, 1); V.phu(); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); V.dungCT(pV); gl.uniform4f(pV.u.uM, my / tl, my, ox, oy); gl.uniform4f(pV.u.uV, nghieng, giua, xa, 0); gl.uniform4f(pV.u.uK, o.nong || 0, o.men || 0, 0, 0); gl.uniform1f(pV.u.uX, -(o.goc || 0)); gl.uniform1f(pV.u.uT, t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, B.anh.t); gl.uniform1i(pV.u.uA, 0); gl.bindVertexArray(vao);
    gl.uniform1i(pV.u.uTr, 1); gl.cullFace(gl.BACK); gl.frontFace(gl.CW); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); gl.uniform1i(pV.u.uTr, 0); gl.frontFace(gl.CCW); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); V.quenCT(); };
  return B;
};
/* một vết nứt: vài nhánh chính toả ra, mỗi nhánh rẽ nhỏ dần */
HG.veNut = (r, x, y, co) => { const L = [], di = (x, y, g, l, w, cap) => { const P = [[x, y, w]]; const n = Math.max(3, Math.round(l / Math.min(co * .10, .62))); for (let i = 1; i <= n; i++) { g += (r() - .5) * (r() < .2 ? 1.9 : .75); x += Math.cos(g) * l / n; y += Math.sin(g) * l / n; P.push([x, y, w * (1 - i / n * .85)]); if (cap < 2 && r() < .34) di(x, y, g + (r() < .5 ? .8 : -.8) + (r() - .5) * .4, l * (.30 + r() * .3), w * .65 * (1 - i / n * .5), cap + 1); } L.push(P); }; const n = 4 + Math.floor(r() * 2), g0 = r() * TAU; for (let i = 0; i < n; i++) di(x, y, g0 + i / n * TAU + (r() - .5) * .6, co * (.65 + r() * .6), 1, 0); return L; };
})();
