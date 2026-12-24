/* Vườn trái cây: kỹ xảo hậu kỳ cho pháo, bom, cầu vồng và siêu combo. Chỉ để nhìn, không đụng luật hay thời gian chờ.
 * 1. Bàn chơi được chụp vào một ảnh rồi vẽ lại: bẻ cong theo sóng xung kích, tách màu ở mép sóng, tối đi một nhịp để ánh sáng nổi lên.
 * 2. Lửa, tia, vòng sáng vẽ vào một ảnh riêng ở nửa độ nét, làm nhòe thành hào quang, kéo thành tia sáng rồi phủ lên trên.
 * Toạ độ theo ô, giống vt-hieuung.js. */
const TOC = 26, SONG = 6;                         // tốc độ đầu pháo (ô/giây), số sóng cùng lúc
const VS_O = `#version 300 es
uniform vec2 c,h,d,o;uniform vec4 man;out vec2 q;
void main(){vec2 g=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=g*h;vec2 w=c+d*q.x+vec2(-d.y,d.x)*q.y,t=man.xy+w*man.z;gl_Position=vec4(t.x/o.x*2.-1.,1.-t.y/o.y*2.,0,1);}`;
const FS_SANG = `#version 300 es
precision highp float;in vec2 q;uniform int k;uniform float t,g,z;uniform vec2 l;uniform vec3 m;out vec4 F;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float nh(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.55;for(int i=0;i<4;i++){s+=a*nh(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 cv(float x){return clamp(abs(fract(x+vec3(0,.667,.333))*6.-3.)-1.,0.,1.)*.92+.08;}
vec3 lua(float x){return mix(mix(vec3(.55,.06,.01),vec3(1.5,.34,.03),smoothstep(.12,.42,x)),mix(vec3(2.3,1.05,.1),vec3(3.4,2.7,1.25),smoothstep(.66,.95,x)),smoothstep(.38,.68,x));}
void main(){vec3 c=vec3(0);float a=0.;
 if(k==0){ // pháo: hai đầu lửa chạy về hai phía, để lại vệt sáng tắt dần
  float s=q.x+(l.x+l.y)*.5,x=abs(s),dau=t*${TOC}.,het=(s<0.?-l.x:l.y)+.5,di=step(x,min(dau,het)),tuoi=max(0.,(dau-x)/${TOC}.);
  float n=nh(vec2(s*2.2-sign(s)*t*34.,q.y*4.+g)),w=.3*exp(-tuoi*4.5)+.02,y=abs(q.y+(n-.5)*.3*min(1.,tuoi*7.)),mo=exp(-tuoi*4.2)*smoothstep(.62,.4,t);
  float than=exp(-y*y/(w*w)),loi=exp(-y*y/(w*w*.13));c=(m*than*(.9+n)+vec3(1.3,1.2,1.)*loi)*mo*di;a=min(1.,than*1.1)*mo*di;
  float e=x-dau;if(dau<het+.6){vec2 v=vec2(e>0.?e*3.6:e*1.1,q.y*3.2*(1.+max(0.,-e)*.6));float f=exp(-dot(v,v));c+=(vec3(1.5,1.2,.6)*f+m*exp(-dot(v,v)*.3)*.6);a=max(a,min(1.,f*1.5));}
 }else if(k==1){ // bom: cầu lửa cuộn, cháy lụi thành khói
  float r=length(q)/z,T=t/.8,ro=1.95*(1.-exp(-t*10.));vec2 e=q/max(length(q),.001);
  float n=fb(q*1.35/z+e*(-t*2.6)+g),n2=fb(q*2.9/z-e*t*4.+g*2.),mep=ro*(.6+.66*n),than=smoothstep(mep,mep*.62,r);
  float an=smoothstep(T*1.25-.38,T*1.25-.1,n*.6+n2*.4+.12);than*=an;float nong=clamp((1.12-r/max(mep,.01)*.72)*(1.15-T*1.05)+n2*.42-.12,0.,1.);
  vec3 f=lua(nong);f=mix(f,f*(.45+m*1.1),.4*(1.-nong));float khoi=smoothstep(.34,.1,nong);f=mix(f,vec3(.2,.15,.13)*(.6+n2),khoi);c=f*than;a=than*mix(1.,.62,khoi)*smoothstep(1.,.7,T);c*=smoothstep(1.,.7,T);
  float p=3.7*(1.-exp(-t*5.)),v=(r-p)/.07;c+=vec3(1.6,1.4,1.)*exp(-v*v)*pow(max(0.,1.-T*1.2),2.);c+=vec3(1.1,.9,.5)*exp(-r*r*2.6)*exp(-t*20.);a=max(a,exp(-r*r*3.)*exp(-t*20.));
 }else if(k==2){ // tia cầu vồng: sét cong nhẹ, đổi màu dọc thân
  float L=l.y,s=q.x+L*.5,dau=min(1.,t/.12)*L;if(s<0.||s>dau){F=vec4(0);return;}
  float co=sin(3.14159*s/L),y=q.y+(nh(vec2(s*2.4+g*9.,floor(t*24.)))-.5)*.42*co+(nh(vec2(s*7.+g,floor(t*24.)+4.))-.5)*.14*co,mo=smoothstep(0.,.18,l.x-t)*(.8+.2*sin(t*40.+g));
  float v=exp(-y*y/.012),u=exp(-y*y/.0011);mo*=smoothstep(.15,.9,s);c=(cv(g+s*.09-t*.8)*v*1.15+vec3(1.1)*u)*mo;a=min(1.,v*1.2)*mo;
 }else if(k==3){ // điểm trúng, tâm cầu vồng và quả đặc biệt vừa sinh ra: sao bốn cánh trong vòng sáng
  float r=length(q)/z,G=atan(q.y,q.x)+t*(l.y>0.?5.:2.),T=t/l.x,mo=sin(3.14159*pow(clamp(T,0.,1.),.45));vec2 x=abs(q)/z;
  float sao=exp(-(x.x*22.+0.)*x.y*8.-r*3.2)*1.6,vong=exp(-pow((r-.62-.25*T)/.07,2.));vec3 mm=l.y>0.?cv(G/6.28318):m;
  c=(mm*(vong*1.1+exp(-r*r*5.)*.7)+vec3(1.1)*sao)*mo;a=min(1.,vong+sao*.8+exp(-r*r*7.)*.8)*mo;
 }else if(k==4){ // siêu combo: vành cầu vồng quét cả bàn
  float r=length(q),p=t/.045,e=r-p,G=atan(q.y,q.x),mo=smoothstep(l.x,l.x*.6,t),n=nh(vec2(G*7.,r*1.4-t*9.));
  float v=exp(-e*e/.16)*(.8+.5*n),d=e<0.?exp(e*.62)*(.25+.5*n):0.;c=(cv(G/6.28318+r*.09-t)*(v*1.7+d*.8)+vec3(1.6)*exp(-e*e/.012))*mo;a=min(1.,v+d*.6)*mo;
 }else{ // chớp nhẹ khi quả vỡ
  float r=length(q)/z,mo=pow(max(0.,1.-t/l.x),2.),G=atan(q.y,q.x)+g*6.,s=pow(.5+.5*cos(G*6.),7.);c=m*(exp(-r*r*6.)*1.15+s*exp(-r*3.8)*.7)*mo;a=min(1.,exp(-r*r*7.))*.55*mo;}
 F=vec4(c,a);}`;
// bàn chơi bẻ cong: mỗi sóng (tâm, bán kính, sức đẩy), mỗi vệt pháo đẩy hai bên
const FS_BAN = `#version 300 es
precision highp float;in vec2 q;uniform sampler2D b;uniform vec2 k,go;uniform vec4 s[${SONG}],p[${SONG}],i[${SONG}];uniform float toi;out vec4 F;
void main(){vec2 w=q+k*.5,D=vec2(0);float sang=0.;
 for(int n=0;n<${SONG};n++){vec4 S=s[n];if(S.w!=0.){vec2 v=w-S.xy;float r=length(v),e=(r-S.z)/.62,x=exp(-e*e);D-=v/max(r,.001)*x*S.w;sang+=x*abs(S.w)*.55*smoothstep(-.2,1.,-e+.6);}
  vec4 P=p[n],I=i[n];if(I.z>0.){vec2 v=w-P.xy;float a=dot(v,P.zw),t=dot(v,vec2(-P.w,P.z)),x=smoothstep(I.x-.8,I.x,a)*smoothstep(I.y+.8,I.y,a)*smoothstep(I.w+.3,I.w-.3,abs(a));D.xy-=vec2(-P.w,P.z)*sign(t)*x*I.z*exp(-pow((abs(t)-.55)/.42,2.))*(1.+.35*sin(a*5.-I.w*3.));}}
 vec2 u=w/k;vec4 g=texture(b,u);if(g.a<.5){F=vec4(0);return;}
 vec4 R=texture(b,(w+D*.72)/k),G=texture(b,(w+D)/k),B=texture(b,(w+D*1.28)/k);vec3 c=vec3(R.a<.9?g.r:R.r,G.a<.9?g.g:G.g,B.a<.9?g.b:B.b);
 float n=length((w-go)/k);c*=1.-toi*(.86+.14*min(1.,n));c+=sang*c;F=vec4(c,1.)*smoothstep(.4,.8,g.a);}`;
const FS_NHOE = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D a;uniform vec2 e;out vec4 F;
void main(){F=texture(a,v)*.227+(texture(a,v+e*1.385)+texture(a,v-e*1.385))*.316+(texture(a,v+e*3.231)+texture(a,v-e*3.231))*.0703;}`;
const FS_PHU = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D a,b,d;uniform vec3 tam;out vec4 F;
void main(){vec4 L=texture(a,v);vec3 g=texture(b,v).rgb*.6+texture(d,v).rgb*.7,r=vec3(0);
 if(tam.z>0.){vec2 e=(tam.xy-v)/18.,p=v;float w=1.;for(int i=0;i<16;i++){p+=e;r+=texture(b,p).rgb*w;w*=.93;}r*=tam.z*.05;}
 g+=r;g/=1.+1.7*max(g.r,max(g.g,g.b));vec3 c=1.-exp(-(L.rgb+g)*1.15);float s=max(c.r,max(c.g,c.b));F=vec4(c,clamp(max(L.a,s*.72),0.,1.));}`;

export function taoAnhSang(gl, ct, VS_KHUNG, nuaThuc, choGiot) {
  const P = { sang: ct(VS_O, FS_SANG), ban: ct(VS_O, FS_BAN), nhoe: ct(VS_KHUNG, FS_NHOE), phu: ct(VS_KHUNG, FS_PHU) };
  const vao = gl.createVertexArray(), anhBan = gl.createTexture(); let W = 1, H = 1, A = [], cv = null, kb = [0, 0, 1, 1], ds = [], lua = [], muc = 0;
  gl.bindTexture(gl.TEXTURE_2D, anhBan); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const anh = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); nuaThuc ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const rd = (a, b) => a + Math.random() * (b - a), VANG = [1, .72, .25], sac = h => [0, 2 / 3, 1 / 3].map(x => Math.min(1, Math.max(0, Math.abs((h + x) % 1 * 6 - 3) - 1)) * .9 + .1);
  const them = o => { if (ds.length > 70) { const i = ds.findIndex(e => e.k === 5); if (i < 0) return; ds.splice(i, 1); } ds.push(Object.assign({ t: 0, g: Math.random(), z: 1, l: [0, 0], m: VANG, d: [1, 0], cho: 0 }, o)); };
  const tia = (x, y, n, s, m) => { for (let i = 0; i < (muc ? n / 2 : n) && lua.length < 150; i++) { const a = rd(0, 6.283), v = rd(.3, 1) * s; lua.push({ x, y, z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - s * .2, r: rd(.035, .085), t: 0, L: rd(.3, .75), m0: m }); } };
  // độ tối, sóng đẩy của từng loại theo tuổi của nó
  const dinh = (t, len, xuong) => Math.min(1, t / len) * Math.max(0, 1 - Math.max(0, t - len) / xuong), em = x => x * x * (3 - 2 * x);

  return {
    get song() { return ds.length > 0 || lua.length > 0; }, get so() { return { sang: ds.length, lua: lua.length }; },
    co(w, h, m) { W = w; H = h; muc = m; A.forEach(o => { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); }); const k = Math.min(.75, 700 / Math.max(w, h)), c = (n) => [Math.max(2, Math.round(W * k / n)), Math.max(2, Math.round(H * k / n))]; A = [anh(...c(1)), anh(...c(3)), anh(...c(3)), anh(...c(9)), anh(...c(9))]; },
    datAnh(canvas, x, y, w, h) { cv = canvas; kb = [x, y, w, h]; },
    xoa() { ds.length = lua.length = 0; },
    /* f là một mục fx của game: h, v (pháo), r (bom), rb (tia cầu vồng), w (sóng cả bàn); mau là màu quả */
    tia(f, mau) {
      const m = mau || VANG; if (f.k !== 'rb') ds = ds.filter(e => e.k !== 5 || e.t > 0); // nổ lớn thì bỏ chớp nhỏ của từng quả
      if (f.k === 'h' || f.k === 'v') {
        const ng = f.k === 'h', lo = f.lo != null ? f.lo : f.dau, hi = f.hi != null ? f.hi : f.cuoi, o = f.o != null ? f.o : (lo + hi) / 2, a = lo - o, b = hi - o, x = ng ? o + .5 : f.a + .5, y = ng ? f.a + .5 : o + .5;
        them({ k: 0, x, y, d: ng ? [1, 0] : [0, 1], l: [a, b], m, L: .62 }); tia(x, y, 8, 7, m);
        [[a, -1], [b, 1]].forEach(([e]) => { if (Math.abs(e) > .5) them({ k: 5, x: x + (ng ? e : 0), y: y + (ng ? 0 : e), z: 1.2, l: [.3, 0], m, L: .3, cho: Math.abs(e) / TOC }); });
      } else if (f.k === 'r') { const z = f.z || 1; them({ k: 1, x: f.c + .5, y: f.r + .5, z, m, L: .8 }); tia(f.c + .5, f.r + .5, 26 * z, 11 * z, [1, .6, .18]); }
      else if (f.k === 'rb') { const x = f.c + .5, y = f.r + .5, dx = f.tc - f.c, dy = f.tr - f.r, L = Math.hypot(dx, dy) || 1; them({ k: 2, x: x + dx / 2, y: y + dy / 2, d: [dx / L, dy / L], l: [f.L - f.d, L], g: f.hu / 360, L: f.L - f.d, cho: f.d }); them({ k: 3, x: x + dx, y: y + dy, z: .62, l: [f.L - f.d - .1, 0], m: sac(f.hu / 360), L: f.L - f.d - .1, cho: f.d + .1 });
        if (!f.d) them({ k: 3, x, y, z: 1.7, l: [f.L, 1], L: f.L, goc: 1 }); }
      else if (f.k === 'w') { them({ k: 4, x: f.c + .5, y: f.r + .5, z: f.D * 1.2, l: [f.L, 0], L: f.L }); tia(f.c + .5, f.r + .5, 50, 16, [1, .85, .5]); }
    },
    chop(x, y, m) { if (ds.some(e => e.k < 2 || e.k === 4 || e.goc)) return; them({ k: 5, x: x + .5, y: y + .5, z: 1.15, l: [.32, 0], m, L: .32 }); },
    sinh(x, y, m) { them({ k: 3, x: x + .5, y: y + .5, z: 1.15, l: [.5, 0], m, L: .5, sinh: 1 }); },
    nhip(dt) {
      for (let i = ds.length - 1; i >= 0; i--) { const e = ds[i]; if (e.cho > 0) { e.cho -= dt; continue; } e.t += dt; if (e.t >= e.L) ds.splice(i, 1); }
      for (let i = lua.length - 1; i >= 0; i--) { const s = lua[i]; s.t += dt; s.vx *= 1 - 2.6 * dt; s.vy = s.vy * (1 - 2.6 * dt) + 9 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > s.L) lua.splice(i, 1); }
    },
    /* vẽ lại bàn chơi đã bẻ cong, nằm dưới miếng quả */
    veBan(man) {
      if (!cv || !cv.width || muc > 1) return; const S = new Float32Array(SONG * 4), Q = new Float32Array(SONG * 4), I = new Float32Array(SONG * 4), k = [kb[2] / man[2], kb[3] / man[2]], gx = (kb[0] - man[0]) / man[2], gy = (kb[1] - man[1]) / man[2]; let s = 0, p = 0, toi = 0, go = [k[0] / 2, k[1] / 2];
      for (const e of ds) { if (e.cho > 0) continue; const x = e.x - gx, y = e.y - gy; let a = 0;
        if (e.k === 1) { a = .5 * dinh(e.t, .05, .6); if (s < SONG) S.set([x, y, 3.7 * e.z * (1 - Math.exp(-e.t * 5)), .5 * Math.pow(1 - e.t / e.L, 1.6) * Math.min(1, e.t * 20)], s++ * 4); }
        else if (e.k === 4) { a = .62 * em(Math.min(1, e.t / .12)) * Math.min(1, Math.max(0, (e.L - .15 - e.t) / .3)); if (s < SONG) S.set([x, y, e.t / .045, .42 * Math.min(1, (e.L - e.t) / .3)], s++ * 4); }
        else if (e.k === 0) { a = .34 * dinh(e.t, .06, .5); if (p < SONG) { Q.set([x, y, ...e.d], p * 4); I.set([e.l[0], e.l[1], .34 * Math.pow(1 - e.t / e.L, 1.5), e.t * TOC], p++ * 4); } }
        else if (e.goc) a = .55 * em(Math.min(1, e.t / .15)) * Math.min(1, (e.L - e.t) / .25);
        else if (e.sinh && s < SONG) S.set([x, y, 1.5 * (1 - e.t / e.L), -.13 * Math.sin(3.14 * e.t / e.L)], s++ * 4);
        if (a > toi) { toi = a; go = [x, y]; } }
      if (!s && !p && !toi) return;
      gl.useProgram(P.ban.p); gl.bindVertexArray(vao); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, anhBan); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      const u = P.ban.u; gl.uniform1i(u('b'), 0); gl.uniform4f(u('man'), ...man); gl.uniform2f(u('o'), W, H); gl.uniform2f(u('c'), gx + k[0] / 2, gy + k[1] / 2); gl.uniform2f(u('h'), k[0] / 2, k[1] / 2); gl.uniform2f(u('d'), 1, 0); gl.uniform2f(u('k'), ...k); gl.uniform2f(u('go'), ...go); gl.uniform1f(u('toi'), toi);
      gl.uniform4fv(u('s[0]'), S); gl.uniform4fv(u('p[0]'), Q); gl.uniform4fv(u('i[0]'), I); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    /* ánh sáng: vẽ vào ảnh riêng trước khi vẽ ra màn */
    chuanBi(man) {
      if (!A.length) return; gl.bindFramebuffer(gl.FRAMEBUFFER, A[0].f); gl.viewport(0, 0, A[0].w, A[0].h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.sang.p); gl.bindVertexArray(vao); const u = P.sang.u; gl.uniform4f(u('man'), ...man); gl.uniform2f(u('o'), W, H);
      for (const e of ds) { if (e.cho > 0) continue; const h = e.k === 0 ? [(e.l[1] - e.l[0]) / 2 + 1.6, 1.3] : e.k === 1 ? [4.1 * e.z, 4.1 * e.z] : e.k === 2 ? [e.l[1] / 2, .55] : e.k === 4 ? [e.z + 2, e.z + 2] : [e.z * 1.3, e.z * 1.3], g = e.k === 0 ? (e.l[0] + e.l[1]) / 2 : 0;
        gl.uniform1i(u('k'), e.k); gl.uniform1f(u('t'), e.t); gl.uniform1f(u('g'), e.g); gl.uniform1f(u('z'), e.z); gl.uniform2f(u('l'), ...e.l); gl.uniform3f(u('m'), ...e.m); gl.uniform2f(u('c'), e.x + e.d[0] * g, e.y + e.d[1] * g); gl.uniform2f(u('h'), ...h); gl.uniform2f(u('d'), ...e.d); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      if (lua.length) { gl.blendFunc(gl.ONE, gl.ONE); choGiot(lua.map(s => { const k = 1 - s.t / s.L; return { x: s.x, y: s.y, z: 0, r: s.r * (.4 + .6 * k), m: s.m0.map(v => (v * 1.4 + .5 * k) * 1.9 * k) }; }), A[0].w / W); }
      // hào quang hai cỡ
      gl.disable(gl.BLEND); gl.useProgram(P.nhoe.p); gl.bindVertexArray(vao); gl.uniform1i(P.nhoe.u('a'), 0); gl.activeTexture(gl.TEXTURE0);
      const lan = (tu, den, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, den.f); gl.viewport(0, 0, den.w, den.h); gl.bindTexture(gl.TEXTURE_2D, tu.t); gl.uniform2f(P.nhoe.u('e'), x / den.w, y / den.h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      lan(A[0], A[1], 1, 0); lan(A[1], A[2], 0, 1); lan(A[2], A[1], 1.4, 0); lan(A[1], A[2], 0, 1.4); lan(A[2], A[3], 1, 0); lan(A[3], A[4], 0, 1); lan(A[4], A[3], 1.6, 0); lan(A[3], A[4], 0, 1.6);
    },
    vePhu(man) {
      if (!A.length) return; let tam = [0, 0, 0]; for (const e of ds) { if (e.cho > 0 || !(e.k === 1 || e.k === 4 || e.goc)) continue; const m = e.k === 1 ? 1.5 * Math.pow(1 - e.t / e.L, 1.2) : .8 * Math.min(1, e.t * 6, (e.L - e.t) * 4); if (m > tam[2]) tam = [(man[0] + e.x * man[2]) / W, 1 - (man[1] + e.y * man[2]) / H, m]; }
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P.phu.p); gl.bindVertexArray(vao); [A[0], A[2], A[4]].forEach((o, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, o.t); }); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(P.phu.u('a'), 0); gl.uniform1i(P.phu.u('b'), 1); gl.uniform1i(P.phu.u('d'), 2); gl.uniform3f(P.phu.u('tam'), ...tam.slice(0, 2), muc ? 0 : tam[2]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
