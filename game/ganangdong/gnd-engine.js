/* Gà năng động - bộ dựng hình "mộc bản" (WebGL2, tự viết, không cần thư viện).
 *
 * Mô phỏng cách in tranh Đông Hồ: mỗi khung hình được "in" hai lượt.
 *   Lượt 1 (bản màu + bản mã): vẽ cả cảnh 3D ra hai tấm ảnh cùng lúc:
 *       tấm màu  = màu phẳng 2 tông + hoa văn khắc; kênh A = lượng mực vẽ thẳng (vân gỗ, vảy, lông...)
 *       tấm mã   = mã của từng mảng (vật + bộ phận), bề dày nét, độ đậm nét
 *   Lượt 2 (bản nét): chỗ nào mã mảng đổi thì in một nét mực; màu được in lệch bản một chút,
 *       rồi phủ thớ giấy điệp, mực loang không đều như bản in tay.
 *
 * Mọi vật đều vẽ theo lô (instancing): trò chơi chỉ việc gọi R.put(...) / R.curve(...) mỗi khung hình.
 */
(function () {
  'use strict';
  const G = window.GND = window.GND || {};

  // ------------------------------------------------------------------ Ma trận 3x4 dạng ngăn xếp
  // T.push() T.tr() T.rz() ... T.pop(); T.m là ma trận hiện tại (12 số, theo hàng)
  const T = G.T = (function () {
    const st = []; for (let i = 0; i < 64; i++) st.push(new Float32Array(12));
    let k = 0;
    const o = {
      m: st[0],
      id() { const m = st[k]; m.fill(0); m[0] = m[5] = m[10] = 1; return o; },
      reset() { k = 0; o.m = st[0]; return o.id(); },
      push() { st[k + 1].set(st[k]); k++; o.m = st[k]; return o; },
      pop() { k--; o.m = st[k]; return o; },
      tr(x, y, z) {
        const m = o.m;
        m[3] += m[0] * x + m[1] * y + m[2] * z; m[7] += m[4] * x + m[5] * y + m[6] * z; m[11] += m[8] * x + m[9] * y + m[10] * z;
        return o;
      },
      sc(x, y, z) {
        if (y === undefined) y = z = x;
        const m = o.m; m[0] *= x; m[4] *= x; m[8] *= x; m[1] *= y; m[5] *= y; m[9] *= y; m[2] *= z; m[6] *= z; m[10] *= z; return o;
      },
      rx(a) { return rot(1, 2, a); },
      ry(a) { return rot(2, 0, a); },
      rz(a) { return rot(0, 1, a); },
      // đẩy trục x theo y (nghiêng dạng xô)
      shx(s) { const m = o.m; m[1] += m[0] * s; m[5] += m[4] * s; m[9] += m[8] * s; return o; },
      pt(x, y, z, out) {
        const m = o.m; out = out || [0, 0, 0];
        out[0] = m[0] * x + m[1] * y + m[2] * z + m[3]; out[1] = m[4] * x + m[5] * y + m[6] * z + m[7]; out[2] = m[8] * x + m[9] * y + m[10] * z + m[11];
        return out;
      },
      dir(x, y, z, out) {
        const m = o.m; out = out || [0, 0, 0];
        out[0] = m[0] * x + m[1] * y + m[2] * z; out[1] = m[4] * x + m[5] * y + m[6] * z; out[2] = m[8] * x + m[9] * y + m[10] * z;
        return out;
      },
    };
    function rot(i, j, a) {
      const m = o.m, c = Math.cos(a), s = Math.sin(a);
      for (let r = 0; r < 12; r += 4) { const p = m[r + i], q = m[r + j]; m[r + i] = p * c + q * s; m[r + j] = q * c - p * s; }
      return o;
    }
    o.id();
    return o;
  })();

  const mat4 = {
    persp(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2), d = 1 / (n - f); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * d, -1, 0, 0, 2 * f * n * d, 0]); },
    ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, 2 / (n - f), 0, (l + r) / (l - r), (b + t) / (b - t), (n + f) / (n - f), 1]); },
    look(e, c, u) {
      let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = 1 / Math.hypot(zx, zy, zz); zx *= l; zy *= l; zz *= l;
      let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = 1 / Math.hypot(xx, xy, xz); xx *= l; xy *= l; xz *= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
    },
    mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; },
  };
  G.mat4 = mat4;

  // ------------------------------------------------------------------ Mã đổ bóng
  const VS = `
precision highp float; precision highp int;
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNor; layout(location=2) in vec2 aUv; layout(location=3) in uvec4 aAt;
layout(location=4) in vec4 iA0; layout(location=5) in vec4 iA1; layout(location=6) in vec4 iA2;
layout(location=7) in vec4 iB0; layout(location=8) in vec4 iB1; layout(location=9) in vec4 iB2;
layout(location=10) in vec4 iP; layout(location=11) in vec4 iQ;
uniform mat4 uVP; uniform vec4 uBend; uniform float uTime;
out vec3 vW; out vec3 vN; out vec3 vL; out vec2 vUv; flat out uvec4 vAt; flat out vec4 vP; flat out vec4 vQ;
void main(){
  vec3 P, N; vec2 uv = aUv; uvec4 at = aAt; vec3 L = aPos;
#ifdef CURVE
  float t = aPos.x, s = 1.-t;
  vec3 a=iA0.xyz, b=iA1.xyz, c=iA2.xyz, d=iB0.xyz;
  vec3 C = s*s*s*a + 3.*s*s*t*b + 3.*s*t*t*c + t*t*t*d;
  vec3 Tg = normalize(s*s*(b-a) + 2.*s*t*(c-b) + t*t*(d-c) + vec3(1e-5,2e-5,0.));
  vec3 S = normalize(cross(Tg, iB1.xyz)), B = cross(S, Tg);
  float r = mix(iA0.w, iA1.w, t);
  if (iB1.w > .5) {
    if (iB1.w < 1.5) r *= pow(max(0., sin(3.14159*(pow(t,.8)*.96+.035))), .62);        // lông: thon hai đầu
    else if (iB1.w < 2.5) r *= pow(max(0., 1.-t*t), .55);                                // đuôi: to gốc, nhọn đầu
    else r *= (.55+.45*sin(3.14159*clamp(t*1.15,0.,1.)))*pow(max(0.,1.-pow(t,6.)),.5);  // lông đuôi cong: rộng dần rồi tù
  }
  r *= aPos.z;
  float ca = cos(aPos.y), sa = sin(aPos.y);
  P = C + (S*ca + B*sa*iA2.w)*r;
  N = normalize(S*ca*iA2.w + B*sa + Tg*(aPos.z<.5 ? (t<.5?-2.:2.) : 0.));
  uv = vec2(t*iB0.w, ca*.5+.5); at = uvec4(iB2); L = vec3(t*iB0.w, ca, sa);
  if (at.z==1u) uv = vec2(aPos.y*1.27324, -t*iB0.w);          // vảy quấn quanh thân, xếp dọc chiều dài
#else
  vec4 q = vec4(aPos,1.);
  P = vec3(dot(iA0,q), dot(iA1,q), dot(iA2,q));
  N = vec3(dot(iA0.xyz,aNor.xyz), dot(iA1.xyz,aNor.xyz), dot(iA2.xyz,aNor.xyz));
  #ifdef CUT
  uv = iB0.xy + aUv*iB0.zw;
  #endif
#endif
#ifdef SHADOW
  gl_Position = uVP*vec4(P,1.);
#else
  vW = P; vN = N; vL = L; vUv = uv; vAt = at; vP = iP; vQ = iQ;
  vec3 E = P; float dx = max(0., abs(E.x-uBend.x)-uBend.y); if (at.z!=20u) E.y -= uBend.z*dx*dx;
  gl_Position = uVP*vec4(E,1.);
#endif
}`;

  const FS = `
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 vW; in vec3 vN; in vec3 vL; in vec2 vUv; flat in uvec4 vAt; flat in vec4 vP; flat in vec4 vQ;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oI;
uniform sampler2D uPal; uniform sampler2D uNoi; uniform sampler2D uAtl; uniform sampler2DShadow uSh;
uniform mat4 uSunM; uniform vec3 uSun; uniform vec4 uGate; uniform vec4 uFog; uniform vec3 uCam; uniform float uTime;
uniform vec4 uRev; uniform vec4 uGold; uniform float uShOn; uniform vec4 uDen[4]; uniform vec4 uTroi[4]; uniform vec2 uHang;
int gRow;
vec3 mau(int c){
  vec4 t = texelFetch(uPal, ivec2(c, c<64 ? gRow : 16+int(vP.y+.5)), 0);
  float g = t.a*255., lo = g<.5 ? 1. : g<1.5 ? uRev.x : g<2.5 ? uRev.y : g<3.5 ? uRev.z : uRev.w;
  if (lo>=1.) return t.rgb;
  lo = lo<=0. ? 0. : smoothstep(0., .16, lo*1.16-texture(uNoi, gl_FragCoord.xy*.0011+g*.21).r*.62-texture(uNoi, gl_FragCoord.yx*.0063+g*.13).g*.38);
  return mix(texelFetch(uPal, ivec2(0,gRow),0).rgb, t.rgb, lo);
}
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float net(float d, float w, float f){ return 1.-smoothstep(w-f*.6, w+f*.9, d); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a, e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)); }
float rach(float s){ return sin(s*.021)*9.+sin(s*.057+1.)*5.+sin(s*.19)*2.2+(texture(uNoi,vec2(s*.0031,.17)).r-.5)*26.+(texture(uNoi,vec2(s*.021,.6)).g-.5)*7.; }

// Hoa văn khắc: trả về lượng mực (0..1), có thể đổi màu mảng (c) sang màu thứ hai (c2)
float hoavan(uint id, vec2 u, vec2 fw, inout vec3 c, vec3 c2){
  float f = max(fw.x,fw.y), ro = 1.-smoothstep(.2,.55,f), k = 0.;
  if (ro<=0. && id!=14u && id!=20u) return 0.;
  if (id==1u || id==10u) {                                    // vảy (cá, lông cổ, ngói) / sóng lớp
    float R=.74, dd=9.;
    for (int j=1;j>=-1;j--){ float r=floor(u.y*2.)+float(j); vec2 o=vec2(floor(u.x+mod(r,2.)*.5)+.5-mod(r,2.)*.5, r*.5+.62); float e=length((u-o)*vec2(1.,1.1)); if(e<R){ dd=R-e; break; } }
    if (dd<9.){ k=net(dd,.035,f); if(id==10u) k=max(k,max(net(abs(dd-.2),.022,f),net(abs(dd-.38),.018,f)));
      else { c=mix(c,c2,smoothstep(.34,.6,dd)*.55); k=max(k,net(abs(u.x-floor(u.x)-.5)>.02?1.:0.,.1,.1)*0.); } }
  } else if (id==2u) {                                        // ván gỗ
    float r=floor(u.y), x=u.x+h1(r)*7.; k=net(abs(fract(u.y+.5)-.5),.03,fw.y);
    k=max(k, net(abs(fract(x*.22+.5)-.5)/.22,.03,fw.x));
    float w=fract(u.y)*3.+.35*sin(x*1.3+r*5.)+.12*sin(x*4.7); float on=step(.42,texture(uNoi,vec2(x*.09,r*.23+floor(w)*.31)).r);
    k=max(k, net(abs(fract(w)-.5)/3.,.012,fw.y)*on*.8);
  } else if (id==3u) {                                        // rơm, tranh lợp
    float row=floor(u.y+.18*sin(u.x*3.)+.12*sin(u.x*7.7)), fy=fract(u.y+.18*sin(u.x*3.)+.12*sin(u.x*7.7));
    float x=u.x*3.4+h1(row)*9.+.25*sin(u.y*5.), ci=floor(x); float L=h2(vec2(ci,row));
    k=net(abs(fract(x)-.5)/3.4,.016,fw.x)*step(fy,.35+L*.65)*step(.18,L);
    k=max(k, net(abs(fy-.02),.028,fw.y)*step(.25,h2(vec2(floor(u.x*5.),row))));
    c=mix(c,c2,smoothstep(.55,1.,fy)*.5);
  } else if (id==5u || id==6u) {                              // lông / gân lá: sống giữa và tia chéo
    float r=abs(u.y-.5)*2.; float n=id==5u?6.:3.; k=net(r,.045,fw.y*2.)*smoothstep(1.,.86,fract(u.x*.5)*0.);
    float b=u.x*n+r*(id==5u?.9:.7); float on=smoothstep(.96,.8,r);
    k=max(k, net(abs(fract(b)-.5)/n,.011,f)*on*step(.12,r)*(id==5u?step(.25,h1(floor(b)+sign(u.y-.5)*31.)):1.));
    c=mix(c,c2,smoothstep(.55,.95,r)*.5);
  } else if (id==7u) {                                        // chấm
    vec2 q=u; q.x+=mod(floor(q.y),2.)*.5; vec2 e=fract(q)-.5; float R=.13+.07*h2(floor(q)); k=net(length(e),R,f);
  } else if (id==8u) {                                        // đốt tre
    float e=abs(fract(u.x)-.5); k=max(net(e,.022,fw.x),net(abs(e-.07),.012,fw.x)); k=max(k, net(abs(u.y-.72),.012,fw.y)*step(.3,h1(floor(u.x)))*step(.14,e));
  } else if (id==9u) {                                        // xoáy (mây, lợn âm dương)
    float r=length(u), a=atan(u.y,u.x)/6.28318; float s=r*2.6-a; k=net(abs(fract(s)-.5)/2.6,.026,f)*step(.1,r)*smoothstep(1.02,.95,r);
  } else if (id==11u) {                                       // đất: gạch ngắn và sỏi
    vec2 g=floor(u), e=fract(u)-.5; float h=h2(g); vec2 o=vec2(h2(g+3.)-.5,h2(g+7.)-.5)*.5;
    if(h<.5){ float a=(h2(g+11.)-.5)*.7; vec2 d=vec2(cos(a),sin(a))*(.1+.14*h2(g+5.)); k=net(seg(e-o,-d,d),.018,f); }
    else if(h<.66){ vec2 q=(e-o)*vec2(1.,1.5); float R=.09+.09*h2(g+2.), l=length(q); k=net(abs(l-R),.018,f); if(l<R) c=mix(c,c2,.7); }
  } else if (id==12u) {                                       // cụm cỏ
    vec2 g=floor(u), e=fract(u)-.5; float h=h2(g); if(h<.62){ vec2 o=(vec2(h2(g+3.),h2(g+7.))-.5)*.45; e-=o;
      k=max(net(seg(e,vec2(0.,-.12),vec2(-.13,.13)),.018,f),max(net(seg(e,vec2(0.,-.12),vec2(.02,.19)),.018,f),net(seg(e,vec2(0.,-.12),vec2(.15,.1)),.018,f))); }
  } else if (id==13u) {                                       // lông thú: nét ngắn so le
    float r=floor(u.y*2.); float x=u.x+h1(r)*3.; vec2 e=vec2(fract(x)-.5, fract(u.y*2.)-.5); float h=h2(vec2(floor(x),r));
    k=net(abs(e.y+e.x*.3)/2.,.014,fw.y)*step(abs(e.x+.1),.16+.16*h)*step(.22,h);
  } else if (id==14u) { float s=fract(u.x); float a=fw.x*.7+.001; c=mix(c,c2,smoothstep(.5-a,.5+a,s)*(1.-smoothstep(1.-a,1.,s))); k=ro*max(net(abs(s-.5),.03,fw.x),net(min(s,1.-s),.03,fw.x)); }
  else if (id==15u) {                                         // hoa cà hoa cải
    vec2 q=u; q.x+=mod(floor(q.y),2.)*.5; vec2 g=floor(q), e=fract(q)-.5; float a=atan(e.y,e.x)+h2(g)*6., R=.25+.075*cos(a*5.), l=length(e);
    if(l<R) c=c2; k=max(net(abs(l-R),.022,f),net(l,.055,f));
  } else if (id==16u) {                                       // tia toả
    float a=atan(u.y,u.x)/6.28318*24., r=length(u); k=net(abs(fract(a)-.5)*r*.26,.02,f)*step(.35,r)*step(r,.95);
  } else if (id==18u) {                                       // mặt nước: gợn dài đứt quãng
    float y=u.y+.13*sin(u.x*1.7+uTime*.9+floor(u.y)*2.1), r=floor(y), x=u.x*.5+h1(r)*5.+uTime*.12*(h1(r+9.)-.3); float n=h2(vec2(floor(x),r)), e=abs(fract(x)-.5);
    float arc=.09*cos((fract(x)-.5)*6.28), ah=abs(fract(y)-.5-arc); k=net(ah,.017,fw.y)*step(e,.18+.25*n)*step(.22,n); k=max(k,net(abs(ah-.13),.012,fw.y)*step(e,.05+.2*n)*step(.5,n)*.9);
    c=mix(c,c2,k*.0+smoothstep(.62,.7,texture(uNoi,vec2(u.x*.03+uTime*.01,u.y*.05)).r)*.8);
  } else if (id==19u) {                                       // gạch/đá xây
    float r=floor(u.y); vec2 q=vec2(u.x*.5+mod(r,2.)*.5,u.y); vec2 e=abs(fract(q)-.5); k=max(net((.5-e.x)*2.,.035,fw.x),net(.5-e.y,.035,fw.y)); c=mix(c,c2,h2(floor(q))*.55);
  } else if (id==21u) {                                       // vân đá nứt
    vec4 n=texture(uNoi,u*.11); k=net(abs(n.r-.5)*3.,.07,f)*step(.45,n.g);
  } else if (id==22u) {                                       // hồi văn viền (gấp khúc chữ T)
    vec2 e=fract(u); float a=net(abs(e.y-.08),.04,fw.y), b=net(abs(e.y-.92),.04,fw.y);
    float m=max(net(seg(e,vec2(.15,.25),vec2(.15,.75)),.045,f),max(net(seg(e,vec2(.15,.75),vec2(.75,.75)),.045,f),max(net(seg(e,vec2(.75,.75),vec2(.75,.4)),.045,f),net(seg(e,vec2(.75,.4),vec2(.42,.4)),.045,f)))); k=max(max(a,b),m);
  }
  return k*ro;
}

void main(){
  float gx = -99.; gRow = int(uHang.x);
#ifdef GATE
  { vec2 f = gl_FragCoord.xy/uGate.w; gx = dot(f,uGate.xy)-uGate.z-rach(dot(f,vec2(-uGate.y,uGate.x)));
    if (gx>=0.) gRow = int(uHang.y);
    if (vQ.x>.5 && int(vQ.x-.5)!=gRow) discard; }
#endif
  vec4 at = vec4(1.);
#ifdef CUT
  if (vAt.z==200u) { at = texture(uAtl, vUv); if (at.a<.5) discard; }
#endif
  float vang = 0.;
  if (uGold.w>0.) { vang = step(length((vW-uCam).xy*vec2(.8,1.)-(uGold.xy-uCam.xy)*vec2(.8,1.)), uGold.z+(texture(uNoi,vW.xy*.05).r-.5)*1.6); if (vang>.5) gRow = 15; }
  int ci = vQ.w>=0. ? int(vQ.w+.5) : int(vAt.x);
  vec3 c = mau(ci), giay = mau(0), c2 = mau(min(ci+1,127));
  vec2 fw = fwidth(vUv)+1e-5;
  float dist = length(vW-uCam), ink = 0.;
  uint pt = vAt.z;

  if (pt==20u) {                                              // bầu trời: vUv tính theo góc nhìn, (0,0) là đường chân trời
    if (uGold.w>0.) { vang = step(length(vUv-vec2(-.15,-.05))+(texture(uNoi,vUv*.8).r-.5)*.12, (uGold.z-9.)*.030); if (vang>.5) gRow = 15; giay = mau(0); }
    vec2 p = vUv; int sk = gx<0.?0:2; vec4 S = uTroi[sk], B = uTroi[sk+1];
    float y = p.y+(texture(uNoi,p*vec2(.5,1.4)).r-.5)*B.z, b = clamp((y-B.x)/B.y,0.,1.); b = floor(b*B.w+.5)/B.w; c = mix(giay, mau(1), b);
    oI = vec4(.1,.1,0.,.45);
    vec2 q = (p-S.xy)/S.z; float r = length(q), a = atan(q.y,q.x)/6.28318, fr = fwidth(r)+1e-5;
    if (S.w<1.5) {                                            // mặt trời: xoáy ở giữa, tia lửa so le quanh rìa
      if (r<1.) { c = r<.8 ? mix(mau(2),mau(3),.40) : mau(2); float sw = fract(r*2.3-a); ink = max(net(abs(r-.8),.018,fr), net(abs(sw-.5)/2.3,.02,fr)*step(r,.72)*step(.06,r)); oI = vec4(.77,.3,.5,.45); }
      else if (r<1.9) { float k = a*18., f = fract(k)-.5, L = mod(floor(k),2.)<.5 ? 1.78 : 1.46; float w = .30*(L-r)/(L-1.12); float cong = f+ (r-1.12)*.35*sin(r*5.); if (r>1.14 && r<L && abs(cong)<w) { c = mau(3); oI = vec4(.33,.61,.4,.45); } }
    } else {                                                  // mặt trăng: hai vòng quầng, chú cuội gốc đa để mờ
      if (r<1.) { c = mau(2); float d = min(min(length(q-vec2(-.12,.24))-.32,length(q-vec2(.26,.28))-.27),min(length(q-vec2(-.44,.05))-.20,length(q-vec2(.52,.06))-.18)); d = min(d,length(q-vec2(.06,.45))-.25); d = min(d,max(abs(q.x-.05+.04*sin(q.y*6.))-(.055+.15*smoothstep(-.25,-.70,q.y)),max(q.y-.2,-.66-q.y))); d = min(d,max(min(abs(q.x+.34),abs(q.x-.42))-.013,max(q.y-.1,-.42-q.y))); d = min(d,min(length(q-vec2(-.27,-.40))-.058,length((q-vec2(-.26,-.57))*vec2(1.,.82))-.10)); d = min(d,length((q-vec2(.02,-.83))*vec2(.5,1.))-.20); d += (texture(uNoi,q*.45).r-.5)*.05; if (r<.86) c = mix(c, mau(3), .62*step(d,0.)); ink = net(abs(r-.9),.012,fr)*.7; oI = vec4(.77,.3,.5,.45); }
      else if (r<1.75) { float e = r<1.32 ? .34 : .17; c = mix(c, mau(3), e); }
    }
#ifdef GATE
    { float tr = 5.5+(texture(uNoi,gl_FragCoord.xy/uGate.w*.013).g-.5)*11.;
      if (gx>=0. && gx<tr) { c = vec3(.985,.965,.91)*(1.-.10*smoothstep(tr*.4,tr,gx)); ink = 0.; oI = vec4(.91,.93,0.,.45); }
      else if (gx<0. && gx>-17.) c *= mix(.62,1.,smoothstep(-1.,-17.,gx));
      oI.z *= smoothstep(1.5,6.,abs(gx-(gx>0.?tr:0.))); }
#endif
    if (vang>.5) oI.a = .5+oI.a; oC = vec4(c, ink*.9); return;
  }
#ifdef CUT
  if (pt==200u) { if (vQ.w>=0.) ink = 1.-at.r; else c = at.rgb; pt = 0u; }
#endif
  if (pt>=30u) { vec3 m = abs(vN); vec2 q = m.y>m.x&&m.y>m.z ? vW.xz : m.z>m.x ? vW.xy : vW.zy; pt -= pt>=50u ? 50u : 20u; q *= pt==11u ? 1.1 : pt==12u ? .8 : pt==18u ? .78 : pt==10u ? .30 : pt==1u ? 1.7 : pt==2u ? 1.7 : pt==3u ? 1.6 : pt==19u ? 1.25 : 1.; ink = hoavan(pt, q, fwidth(q)+1e-5, c, c2); }  // hoa văn bám mặt đất
  else if (pt>0u) ink = hoavan(pt, vUv, fw, c, c2);

  // Hai tông sáng tối như hai bản màu; ranh giới gồ ghề theo thớ giấy, có nét gạch khắc
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float gr = texture(uNoi, vL.xy*.7+vL.zx*.3).g-.5, nd = dot(n,uSun)+gr*.16, sh = 1.;
  if (uShOn>.5) { vec3 q = (uSunM*vec4(vW+n*.03,1.)).xyz*.5+.5; if (q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.) sh = texture(uSh, vec3(q.xy, q.z-.0016)); sh = smoothstep(.3,.7,sh+gr*.35); }
  float lit = smoothstep(.13,.19,nd)*sh;
#ifdef CUT
  if (vAt.z==200u) { lit = 1.; nd = .5; sh = 1.; }                // chữ khắc: in phẳng, không ăn bóng
#endif
  for (int i=0;i<4;i++) if (uDen[i].w>0.) { float l = length((vW-uDen[i].xyz)*vec3(1.,.8,1.))+gr*.6; lit = max(lit, step(l, uDen[i].w)); if (l<uDen[i].w*.55) c = mix(c, mau(26), .22); }
  float gach; { vec2 q = vL.xy+vL.zz*vec2(.7,.3); float m = max(fwidth(q.x)+fwidth(q.y),1e-4), fr = exp2(floor(log2(.13/m))), g = abs(fract((q.x+q.y)*fr)-.5); gach = 1.-smoothstep(.16,.3,g); }
  float bien = (1.-smoothstep(.19,.42,nd))*step(.13,nd)*sh;
  c = mix(c*mau(63), c, clamp(lit-bien*gach*.55,0.,1.));
  c = mix(c, min(c*1.09+.02,1.), step(.86,nd)*sh*.7);
  c *= 1.+(h1(vP.x*.37)-.5)*.05;
  c = mix(c, vec3(1.,.97,.9), clamp(vP.z,0.,1.));

  // Xa dần thì nhạt vào giấy theo từng nấc, như những bản gỗ in chồng
  float mo = clamp((dist-uFog.x)/(uFog.y-uFog.x)+vQ.z,0.,1.); mo = min(floor(mo*uFog.w+.35)/uFog.w, uFog.z);
  c = mix(c, giay, mo); ink *= 1.-mo*.75;
  float w = float(vAt.w)/64.*vQ.y*clamp(15./dist,.34,1.9), dam = 1.-mo*.62;
  uint h = (uint(vP.x)*2654435761u) ^ (uint(vAt.y)*2246822519u+77u); h ^= h>>15; h *= 2654435761u;
  oI = vec4(float((h>>8)&255u)/255., float((h>>18)&255u)/255., clamp(w/4.,0.,1.), dam*.49);
#ifdef GATE
    { float tr = 5.5+(texture(uNoi,gl_FragCoord.xy/uGate.w*.013).g-.5)*11.;
      if (gx>=0. && gx<tr) { c = vec3(.985,.965,.91)*(1.-.10*smoothstep(tr*.4,tr,gx)); ink = 0.; oI = vec4(.91,.93,0.,.45); }
      else if (gx<0. && gx>-17.) c *= mix(.62,1.,smoothstep(-1.,-17.,gx));
      oI.z *= smoothstep(1.5,6.,abs(gx-(gx>0.?tr:0.))); }
#endif
  if (vang>.5) oI.a += .5;
  oC = vec4(c, ink*.92*dam);
}`;

  const FS_SH = `
precision mediump float; void main(){}`;

  const VS_MH = `
precision highp float; out vec2 vUv; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.); vUv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;

  // Bản nét + giấy điệp
  const FS_IN = `
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uC; uniform sampler2D uI; uniform sampler2D uNoi; uniform sampler2D uGiay;
uniform vec2 uPx; uniform vec4 uK; uniform vec3 uMuc; uniform vec3 uNhu; uniform float uT; uniform vec4 uFx; uniform vec4 uFx2; uniform vec2 uCss; uniform float uNet; uniform float uKhoa;
const vec2 D[8]=vec2[8](vec2(1.,0.),vec2(.707,.707),vec2(0.,1.),vec2(-.707,.707),vec2(-1.,0.),vec2(-.707,-.707),vec2(0.,-1.),vec2(.707,-.707));
float khac(vec4 a, vec4 b){ return step(.003, abs(a.x-b.x)+abs(a.y-b.y)); }
void main(){
  vec2 uv = vUv, css = uv*uCss;
  vec4 nz = texture(uNoi, css*.0042+floor(uT*6.)*vec2(.37,.61));
  vec2 p = uv+(nz.rg-.5)*uPx*uK.y;
  vec4 a = texture(uI, p);
  float w = max(a.z*4.*uK.x*(.72+.62*nz.b), .55*step(.004,a.z)*uK.w);
  float n = 0.; float dm = a.w;
  if (w>0.) {
    for (int i=0;i<8;i++) n += khac(a, texture(uI, p+D[i]*uPx*w));
    for (int i=0;i<8;i+=2) n += khac(a, texture(uI, p+D[i]*uPx*w*.5))*.9;
  }
  float laVang = step(.497,a.w); dm = laVang>.5 ? (a.w-.5)/.49 : a.w/.49;
  float net = smoothstep(.55,2.6,n)*clamp(dm,0.,1.);
  vec4 g = texture(uGiay, css/420.), g2 = texture(uGiay, css.yx/910.+.37);
  vec4 m = texture(uC, p+vec2(uK.z,-uK.z*.6)*uPx);
  vec3 c = m.rgb;
  // màu bột in tay: loang nhẹ, hở thớ giấy
  c = mix(c, a.w>=.497 ? vec3(1.,.74,.30) : vec3(.985,.955,.88), smoothstep(.62,.95,g.r)*.13+smoothstep(.74,.98,g2.g)*.10);
  c *= .955+.09*g.r;
  float inN = uNet>=1. ? 1. : uNet<=0. ? 0. : smoothstep(0.,.16,uNet*1.16-texture(uNoi,css*.0021).b*.6-nz.g*.4);
  float muc = max(net, m.a)*inN*(1.-smoothstep(.80,.99,g2.r*.55+g.g*.45)*.55);
  vec3 mm = uMuc;
  if (laVang>.5) mm = mix(uNhu*(.86+.45*pow(g.b,2.)+.20*sin(css.x*.02+css.y*.013+uT*2.)), vec3(.21,.05,.04), smoothstep(.40,.56,dot(c,vec3(.3,.55,.15)))); // nét vàng trên nền son, nét son trên chỗ dát vàng
  if (uFx2.z>.5) c = vec3(.96,.91,.80)*(.90+.12*dot(c,vec3(.3,.55,.15)));   // tờ chưa tô màu: chỉ còn giấy và nét
  c = mix(c, mm, clamp(muc,0.,1.));
  // ánh vỏ điệp li ti
  float ld = smoothstep(.86,1.,g.b)*(.5+.5*sin(uT*1.7+g.g*40.+css.x*.01)); c += ld*.10*(1.-muc);
  // nét tốc độ khắc quanh mép
  if (uFx.z>0.) { vec2 q=(uv-uFx2.xy)*vec2(uCss.x/uCss.y,1.); float an=atan(q.y,q.x), r=length(q); float s=texture(uNoi,vec2(an*1.9+floor(uT*18.)*.13,.3)).r; float L=smoothstep(.60,.66,s)*smoothstep(.42,.95,r+ (s-.5)*.5); c=mix(c, laVang>.5?uNhu:vec3(1.,.97,.9), L*uFx.z); }
  vec2 e = min(css, uCss-css); float bo = min(e.x,e.y); float vg = 1.-smoothstep(0., 90., bo+ (g2.g-.5)*30.); c = mix(c, c*vec3(.90,.84,.74), vg*uFx.x);
  float xam = dot(c,vec3(.3,.55,.15)); c = mix(c, mix(uMuc, vec3(.96,.91,.80), smoothstep(.12,.72,xam)), uFx.w);
  c = mix(c, vec3(1.,.97,.9), uFx.y);
  if (uKhoa>.5 && a.x+a.y+a.w<.004 && muc<.30) c = vec3(1.,0.,1.);   // tách nền để làm biểu tượng
  o = vec4(c,1.);
}`;

  // ------------------------------------------------------------------ Máy in
  G.taoMayIn = function (canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', depth: false, stencil: false });
    if (!gl) return null;
    const FL = 32, MAX = 4200;
    const meshes = [], ten = {};
    const raw = new Float32Array(MAX * FL), sap = new Float32Array(MAX * FL), rawKey = new Uint16Array(MAX);
    let cnt = 0, tran = 0;
    const R = {
      gl, canvas, meshes, ten,
      // trạng thái dính: đặt rồi mới gọi put/curve/tem
      ma: 1, da: 0, chop: 0, nhan: 0, net: 1, xa: 0, thay: -1, bong: true,
      W: 0, H: 0, cssW: 1, cssH: 1, tyLe: 1, tamVe: 0, soLenh: 0, soTam: 0, moi: false,
    };

    // giao mọi chương trình vẽ cho card đồ hoạ dịch cùng lúc, tới khung đầu tiên mới hỏi kết quả: trong lúc đó máy rảnh tay nặn khối
    let san = false;
    function sh(type, src, defs) { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\n' + (defs || '') + src); gl.compileShader(s); return s; }
    function prog(vs, fs, defs) { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs, defs), b = sh(gl.FRAGMENT_SHADER, fs, defs); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return { p, a, b, u: {} }; }
    R.xongMau = function () {
      for (const k in P) {
        const q = P[k]; if (!gl.getProgramParameter(q.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('shader ' + k + ': ' + [gl.getShaderInfoLog(q.a), gl.getShaderInfoLog(q.b), gl.getProgramInfoLog(q.p)].join(' '));
        const n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(q.p, i); q.u[a.name.replace('[0]', '')] = gl.getUniformLocation(q.p, a.name); }
      }
      san = true;
    };

    let P = {}, tex = {}, fb = {}, vbI = [], vbK = 0, emptyVao;
    const SH_W = 2048, SH_H = 1024;

    function taoTex(w, h, fmt, type, ifmt, data, filt, wrap) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      return t;
    }

    // Nhiễu mượt lặp được, 4 kênh độc lập
    function taoNhieu(n, seed, oct) {
      const rnd = G.rng(seed), out = new Float32Array(n * n); let amp = 1, sum = 0;
      for (const f of oct) {
        const g = new Float32Array(f * f); for (let i = 0; i < f * f; i++) g[i] = rnd();
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const u = x / n * f, v = y / n * f, x0 = u | 0, y0 = v | 0; let a = u - x0, b = v - y0; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
          const x1 = (x0 + 1) % f, y1 = (y0 + 1) % f;
          out[y * n + x] += amp * ((g[y0 * f + x0] * (1 - a) + g[y0 * f + x1] * a) * (1 - b) + (g[y1 * f + x0] * (1 - a) + g[y1 * f + x1] * a) * b);
        }
        sum += amp; amp *= .55;
      }
      let lo = 9, hi = -9; for (let i = 0; i < n * n; i++) { lo = Math.min(lo, out[i]); hi = Math.max(hi, out[i]); }
      for (let i = 0; i < n * n; i++) out[i] = (out[i] - lo) / (hi - lo);
      return out;
    }
    function taoGiay(n) { // giấy điệp: vệt chổi lá thông gần ngang, đốm loang, hạt điệp lấp lánh
      const rnd = G.rng(77), o = new Uint8Array(n * n * 4), lo = taoNhieu(n, 5, [6, 12, 24]), s = new Float32Array(n * n).fill(.5);
      for (let k = 0; k < n * 5; k++) {
        const x0 = rnd() * n, y0 = rnd() * n, L = 30 + rnd() * 130, a = (rnd() - .5) * .16, d = (rnd() - .47) * .34, w = rnd() < .2 ? 2 : 1;
        for (let i = 0; i < L; i++) { const x = (x0 + i) % n | 0, e = Math.min(1, Math.min(i, L - i) / 10); for (let j = 0; j < w; j++) { const y = ((y0 + i * a + j) % n + n) % n | 0; s[y * n + x] += d * e; } }
      }
      for (let i = 0; i < n * n; i++) {
        const v = Math.max(0, Math.min(1, s[i] * .8 + lo[i] * .25));
        o[i * 4] = v * 255; o[i * 4 + 1] = lo[i] * 255; o[i * 4 + 2] = rnd() < .012 ? 255 : rnd() * 200; o[i * 4 + 3] = 255;
      }
      return o;
    }

    let nhieuData, giayData;
    function khoiTao() {
      san = false;
      for (const g of ['', 'G']) { const d = g ? '#define GATE\n' : ''; P['mesh' + g] = prog(VS, FS, d); P['cat' + g] = prog(VS, FS, d + '#define CUT\n'); P['cong' + g] = prog(VS, FS, d + '#define CURVE\n'); }
      P.bMesh = prog(VS, FS_SH, '#define SHADOW\n'); P.bCong = prog(VS, FS_SH, '#define SHADOW\n#define CURVE\n');
      P.in = prog(VS_MH, FS_IN, '');
      if (!nhieuData) {
        const n = 256, a = taoNhieu(n, 11, [8, 16, 32, 64]), b = taoNhieu(n, 23, [8, 16, 32, 64]), c = taoNhieu(n, 31, [16, 32]), rnd = G.rng(9);
        nhieuData = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { nhieuData[i * 4] = a[i] * 255; nhieuData[i * 4 + 1] = b[i] * 255; nhieuData[i * 4 + 2] = c[i] * 255; nhieuData[i * 4 + 3] = rnd() * 255; }
        giayData = taoGiay(512);
      }
      tex.noi = taoTex(256, 256, gl.RGBA, gl.UNSIGNED_BYTE, gl.RGBA8, nhieuData, gl.LINEAR, gl.REPEAT);
      tex.giay = taoTex(512, 512, gl.RGBA, gl.UNSIGNED_BYTE, gl.RGBA8, giayData, gl.LINEAR, gl.REPEAT);
      tex.pal = taoTex(128, 64, gl.RGBA, gl.UNSIGNED_BYTE, gl.RGBA8, G.bangMau ? G.bangMau() : new Uint8Array(128 * 64 * 4), gl.NEAREST, gl.CLAMP_TO_EDGE);
      tex.atl = taoTex(4, 4, gl.RGBA, gl.UNSIGNED_BYTE, gl.RGBA8, new Uint8Array(64), gl.LINEAR, gl.CLAMP_TO_EDGE);
      tex.sh = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.sh);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SH_W, SH_H, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      fb.sh = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.sh);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex.sh, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      vbI = [0, 1, 2].map(() => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, MAX * FL * 4, gl.DYNAMIC_DRAW); return b; });
      emptyVao = gl.createVertexArray();
      meshes.forEach(napMesh); if (R._atl) R.napAtlas(R._atl); fb.w = 0;
    }

    function napMesh(m) {
      const st = 28;
      if (!m.goi) { // lần đầu: gói lưới thành một khối nhị phân rồi bỏ các mảng gốc cho nhẹ bộ nhớ; mất card đồ hoạ thì nạp lại từ khối này
        const n = m.pos.length / 3, buf = new ArrayBuffer(n * st), f = new Float32Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf);
        for (let i = 0; i < n; i++) {
          f[i * 7] = m.pos[i * 3]; f[i * 7 + 1] = m.pos[i * 3 + 1]; f[i * 7 + 2] = m.pos[i * 3 + 2];
          for (let k = 0; k < 3; k++) i8[i * st + 12 + k] = Math.max(-127, Math.min(127, Math.round(m.nor[i * 3 + k] * 127)));
          f[i * 7 + 4] = m.uv[i * 2]; f[i * 7 + 5] = m.uv[i * 2 + 1];
          for (let k = 0; k < 4; k++) u8[i * st + 24 + k] = m.at[i * 4 + k];
        }
        m.goi = buf; m.it = n > 65535 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; m.idx = n > 65535 ? new Uint32Array(m.idx) : new Uint16Array(m.idx); m.pos = new Float32Array(m.pos); m.nor = m.uv = m.at = null;
      }
      m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao);
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.goi, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, st, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, st, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, st, 16);
      gl.enableVertexAttribArray(3); gl.vertexAttribIPointer(3, 4, gl.UNSIGNED_BYTE, st, 24);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
      for (let i = 4; i < 12; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }
      gl.bindVertexArray(null);
    }

    // m: {pos, nor, uv, at, idx, loai:'mesh'|'cat'|'cong', hai:mặt đôi}
    R.themMesh = function (name, m) { m.id = meshes.length; m.name = name; m.loai = m.loai || 'mesh'; meshes.push(m); ten[name] = m.id; if (tex.noi) napMesh(m); return m.id; };
    R.napAtlas = function (cv) { R._atl = cv; if (!tex.noi) return; gl.bindTexture(gl.TEXTURE_2D, tex.atl); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); };
    R.napBangMau = function () { gl.bindTexture(gl.TEXTURE_2D, tex.pal); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 128, 64, gl.RGBA, gl.UNSIGNED_BYTE, G.bangMau()); };

    // ---- gom vật của khung hình
    R.dau = function () { cnt = 0; };
    function ghi(o, mesh) {
      raw[o + 24] = R.ma; raw[o + 25] = R.da; raw[o + 26] = R.chop; raw[o + 27] = 0;
      raw[o + 28] = R.nhan; raw[o + 29] = R.net; raw[o + 30] = R.xa; raw[o + 31] = R.thay;
      rawKey[cnt] = mesh * 2 + (R.bong ? 0 : 1); cnt++;
    }
    R.put = function (mesh, m) {
      if (cnt >= MAX) { tran++; return; }
      const o = cnt * FL; raw.set(m || T.m, o); ghi(o, mesh);
    };
    // ống cong Bezier: p0..p3 (mảng 3 số), r0 r1 bán kính, det độ dẹt, kieu hình dáng, len chiều dài hoa văn, up trục dày
    R.curve = function (mesh, p0, p1, p2, p3, r0, r1, det, kieu, len, ux, uy, uz, col, part, pat, lw) {
      if (cnt >= MAX) { tran++; return; }
      const o = cnt * FL, r = raw;
      r[o] = p0[0]; r[o + 1] = p0[1]; r[o + 2] = p0[2]; r[o + 3] = r0; r[o + 4] = p1[0]; r[o + 5] = p1[1]; r[o + 6] = p1[2]; r[o + 7] = r1;
      r[o + 8] = p2[0]; r[o + 9] = p2[1]; r[o + 10] = p2[2]; r[o + 11] = det; r[o + 12] = p3[0]; r[o + 13] = p3[1]; r[o + 14] = p3[2]; r[o + 15] = len;
      r[o + 16] = ux; r[o + 17] = uy; r[o + 18] = uz; r[o + 19] = kieu; r[o + 20] = col; r[o + 21] = part; r[o + 22] = pat; r[o + 23] = lw;
      ghi(o, mesh);
    };
    // tem: hình phẳng lấy từ tấm atlas (chữ nổi, vệt, hoa...)
    R.tem = function (mesh, m, u, v, w, h) {
      if (cnt >= MAX) { tran++; return; }
      const o = cnt * FL; raw.set(m || T.m, o); raw[o + 12] = u; raw[o + 13] = v; raw[o + 14] = w; raw[o + 15] = h; ghi(o, mesh);
    };

    R.coKhung = function (cssW, cssH, tyLe) {
      R.cssW = cssW; R.cssH = cssH; R.tyLe = tyLe;
      const w = Math.max(2, Math.round(cssW * tyLe)), h = Math.max(2, Math.round(cssH * tyLe));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      R.W = w; R.H = h;
    };
    function taoKhung() {
      if (fb.w === R.W && fb.h === R.H) return;
      if (fb.main) { gl.deleteFramebuffer(fb.main); gl.deleteTexture(tex.col); gl.deleteTexture(tex.id); gl.deleteRenderbuffer(fb.dep); }
      fb.w = R.W; fb.h = R.H;
      tex.col = taoTex(R.W, R.H, gl.RGBA, gl.UNSIGNED_BYTE, gl.RGBA8, null, gl.LINEAR, gl.CLAMP_TO_EDGE);
      tex.id = taoTex(R.W, R.H, gl.RGBA, gl.UNSIGNED_BYTE, gl.RGBA8, null, gl.NEAREST, gl.CLAMP_TO_EDGE);
      fb.dep = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, fb.dep); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, R.W, R.H);
      fb.main = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.main);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.col, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tex.id, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fb.dep);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    }

    // env: {vp, cam, sunM, sun, gate:null|[nx,ny,c,tyLe] (đường xé trên màn hình), hang:[hàng màu trái, phải], fog, bend, time, rev, gold, bong, den, troi, ink, nhu, fx, fx2, net}
    const g1 = new Uint16Array(4096), off = new Uint32Array(4096), dem = new Uint32Array(4096);
    R.in = function (env) {
      if (gl.isContextLost()) return;
      if (!san) R.xongMau(); taoKhung();
      // xếp theo mesh, vật có bóng đứng trước
      const nk = meshes.length * 2; dem.fill(0, 0, nk + 1);
      for (let i = 0; i < cnt; i++) dem[rawKey[i]]++;
      let s = 0; for (let k = 0; k < nk; k++) { off[k] = s; s += dem[k]; g1[k] = 0; }
      for (let i = 0; i < cnt; i++) { const k = rawKey[i], d = (off[k] + g1[k]++) * FL; for (let j = 0, a = i * FL; j < FL; j++) sap[d + j] = raw[a + j]; }
      vbK = (vbK + 1) % 3; const vb = vbI[vbK]; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sap, 0, cnt * FL);
      R.soLenh = 0; R.soTam = 0; R.soVat = cnt;
      for (const m of meshes) {
        const k = m.id * 2, n = dem[k] + dem[k + 1]; m.n = n; m.nb = dem[k]; if (!n) continue;
        gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        for (let i = 0; i < 8; i++) gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, FL * 4, (off[k] * FL + i * 4) * 4);
      }
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.frontFace(gl.CCW);

      if (env.bong) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb.sh); gl.viewport(0, 0, SH_W, SH_H); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
        for (const L of ['mesh', 'cong']) {
          const p = L === 'mesh' ? P.bMesh : P.bCong; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, env.sunM);
          for (const m of meshes) if (m.nb && m.loai === L) { gl.bindVertexArray(m.vao); gl.drawElementsInstanced(gl.TRIANGLES, m.idx.length, m.it, 0, m.nb); R.soLenh++; }
        }
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, fb.main); gl.viewport(0, 0, R.W, R.H);
      gl.clearBufferfv(gl.COLOR, 0, [.95, .9, .8, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
      const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
      bind(0, tex.pal); bind(1, tex.noi); bind(2, tex.atl); bind(3, tex.sh); const xe = env.gate || (R.moi ? [.5, 0, 1, 1] : null); // khung vẽ mồi: ép qua đường vẽ có vết xé để máy dịch sẵn
      for (const L of ['mesh', 'cong', 'cat']) {
        const p = P[L + (xe ? 'G' : '')], u = p.u; gl.useProgram(p.p);
        gl.uniform1i(u.uPal, 0); gl.uniform1i(u.uNoi, 1); gl.uniform1i(u.uAtl, 2); gl.uniform1i(u.uSh, 3);
        gl.uniformMatrix4fv(u.uVP, false, env.vp); gl.uniformMatrix4fv(u.uSunM, false, env.sunM);
        gl.uniform3fv(u.uSun, env.sun); if (xe) gl.uniform4fv(u.uGate, xe); gl.uniform2fv(u.uHang, env.hang); gl.uniform4fv(u.uFog, env.fog); gl.uniform3fv(u.uCam, env.cam);
        gl.uniform4fv(u.uBend, env.bend); gl.uniform1f(u.uTime, env.time); gl.uniform4fv(u.uRev, env.rev); gl.uniform4fv(u.uGold, env.gold);
        gl.uniform1f(u.uShOn, env.bong ? 1 : 0); gl.uniform4fv(u.uDen, env.den); gl.uniform4fv(u.uTroi, env.troi);
        for (const m of meshes) if (m.n && m.loai === L) {
          if (m.hai) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); }
          gl.bindVertexArray(m.vao); gl.drawElementsInstanced(gl.TRIANGLES, m.idx.length, m.it, 0, m.n); R.soLenh++; R.soTam += m.idx.length / 3 * m.n;
        }
      }

      gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.W, R.H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      const u = P.in.u; gl.useProgram(P.in.p); bind(0, tex.col); bind(1, tex.id); bind(2, tex.noi); bind(3, tex.giay);
      gl.uniform1i(u.uC, 0); gl.uniform1i(u.uI, 1); gl.uniform1i(u.uNoi, 2); gl.uniform1i(u.uGiay, 3);
      gl.uniform2f(u.uPx, 1 / R.W, 1 / R.H); gl.uniform2f(u.uCss, R.cssW, R.cssH);
      gl.uniform4f(u.uK, 1.55 * R.tyLe * (env.netTo || 1), 1.5 * R.tyLe, .85 * R.tyLe, R.tyLe);
      gl.uniform3fv(u.uMuc, env.ink); gl.uniform3fv(u.uNhu, env.nhu); gl.uniform1f(u.uT, env.time); gl.uniform4fv(u.uFx, env.fx); gl.uniform4fv(u.uFx2, env.fx2); gl.uniform1f(u.uNet, env.net); gl.uniform1f(u.uKhoa, env.khoa ? 1 : 0);
      gl.bindVertexArray(emptyVao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
      if (tran) { if (!R._bao) { R._bao = 1; console.warn('Gà năng động: tràn ' + tran + ' vật'); } tran = 0; }
    };

    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); R.mat = true; if (R.khiMat) R.khiMat(); });
    canvas.addEventListener('webglcontextrestored', () => { tex = {}; fb = {}; P = {}; khoiTao(); R.mat = false; if (R.khiLai) R.khiLai(); });
    R.khoiTao = khoiTao;
    return R;
  };

  // Bộ sinh số ngẫu nhiên có hạt giống
  G.rng = function (seed) {
    let s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
})();
