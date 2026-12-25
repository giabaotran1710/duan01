/* Chuyển cảnh riêng của Người giữ cửa: mười hai mảnh kính màu ghép kín thành cửa sổ hoa hồng, rồi rạn từ tâm và bật tung ra ngoài.
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rng = s => () => ((s = (s * 16807) % 2147483647) / 2147483647), TAU = Math.PI * 2;
window.CANH_RIENG = {
 tinh: true,
 dai: [340, 80, 640], ngan: [240, 40, 420],
 tieng(T, pha) { if (pha === 'dong') { [784, 988, 1175].forEach((f, i) => T.not(f, f * .995, .4, 'sine', .05, .05 + i * .05)); T.xao(.05, 5200, 3600, 3, .07, .2); } else { [2349, 1976, 1568, 1175].forEach((f, i) => T.not(f, f * .99, .32, 'sine', .035, i * .035)); T.xao(.26, 3200, 6800, 1.1, .05, .02); } },
 css:`.nen{position:absolute;inset:0;background:#0d0e14;transition:opacity calc(var(--d)*.5) ease-in}.from .nen{opacity:0}.closing .nen,.closed .nen{opacity:1}.opening .nen,.open .nen{opacity:0;transition:opacity calc(var(--d)*.12) linear calc(var(--d)*.1)}
 .ca{position:absolute;will-change:transform;transition:transform calc(var(--d)*.74) cubic-bezier(.22,.86,.34,1.05);transition-delay:calc(var(--d)*.022*var(--i))}.ca canvas{width:100%;height:100%;display:block}
 .from .ca{transform:translate(var(--dx),var(--dy)) rotate(var(--g))}.closing .ca,.closed .ca{transform:none}
 .opening .ca{pointer-events:none;transition:none;animation:bat calc(var(--d)*.86) both;animation-delay:calc(var(--d)*.011*var(--i))}.open .ca,.open .tam{visibility:hidden}
 @keyframes bat{0%{transform:none;animation-timing-function:cubic-bezier(.2,1.5,.4,1)}20%{transform:translate(calc(var(--dx)*.018),calc(var(--dy)*.018)) rotate(calc(var(--g)*.03));animation-timing-function:cubic-bezier(.55,.02,.85,.5)}100%{transform:translate(var(--dx),var(--dy)) rotate(calc(var(--g)*-1))}}
 .tam{position:absolute;will-change:transform;transition:transform calc(var(--d)*.45) cubic-bezier(.2,1.5,.4,1) calc(var(--d)*.5)}.tam canvas{width:100%;height:100%;display:block}
 .from .tam{transform:scale(0) rotate(-200deg)}.closing .tam,.closed .tam{transform:none}.opening .tam{transition:none;animation:lat calc(var(--d)*.42) both}
 @keyframes lat{0%{transform:none;animation-timing-function:ease-out}35%{transform:scale(1.22) rotate(24deg);filter:brightness(2.2);animation-timing-function:ease-in}100%{transform:scale(0) rotate(170deg);filter:brightness(3)}}`,
 html:'<div class="nen"></div>',
 ve(el,W,H){const key=W+'x'+H;if(el.__k===key)return;el.__k=key;el.querySelectorAll('.ca,.tam').forEach(e=>e.remove());
  const cx=W/2,cy=H*.5,m=Math.min(W,H),n=12,k=Math.min(1.4,Math.sqrt(1.7e6/(W*H)),window.devicePixelRatio||1),xa=Math.hypot(W,H)*.62,R=rng(20261225),r0=m*.115,r1=m*.25,r2=m*.40,le=44;
  const CANH=['#e8862a','#2f6fd0','#c8452f','#f3b13a','#1fa87c','#8a4fd0'],GIUA=['#ffcf62','#7ab8ff','#ff8a5c','#ffe08a','#7ae0a8','#c79bff'],TROI=['#2b2a78','#3a2a78','#20468c','#4a2280'],DAT=['#5b2748','#7a2f52','#6e3a1e','#481826'];
  // mép ngoài: tia góc a chạm khung hình (nới thêm lề để lúc nảy không hở)
  const mep=a=>{const c=Math.cos(a),s=Math.sin(a),t=Math.min(Math.abs(c)>1e-6?(W/2+le)/Math.abs(c):1e9,Math.abs(s)>1e-6?(H/2+le)/Math.abs(s):1e9);return[c*t,s*t]},goc=[[W/2+le,H/2+le],[-W/2-le,H/2+le],[-W/2-le,-H/2-le],[W/2+le,-H/2-le]];
  const kinh=(g,p,mau,a,b)=>{g.save();g.clip(p);g.fillStyle=mau;g.fill(p);const[x,y]=a;g.translate(x,y);g.rotate(b);for(let i=0;i<9;i++){const v=(R()-.5)*m*.5;g.fillStyle=R()<.55?'rgba(255,255,255,'+(.05+R()*.11)+')':'rgba(8,6,30,'+(.08+R()*.14)+')';g.beginPath();g.ellipse((R()-.5)*m*.2,v,m*(.12+R()*.2),m*(.004+R()*.014),(R()-.5)*.24,0,7);g.fill()}g.restore();g.strokeStyle='rgba(6,5,20,.34)';g.lineWidth=11;g.stroke(p)};
  const chi=(g,p,w)=>{g.lineJoin=g.lineCap='round';g.strokeStyle='#14141c';g.lineWidth=w;g.stroke(p);g.save();g.translate(-w*.14,-w*.17);g.strokeStyle='rgba(168,174,206,.55)';g.lineWidth=w*.2;g.stroke(p);g.restore()};
  for(let i=0;i<n;i++){const a=-Math.PI/2+i*TAU/n,b=a+TAU/n,g0=(a+b)/2,A=mep(a),B=mep(b),ds=[A];goc.map(q=>{let t=Math.atan2(q[1],q[0]);while(t<a)t+=TAU;return[t,q]}).filter(q=>q[0]<b).sort((x,y)=>x[0]-y[0]).forEach(q=>ds.push(q[1]));ds.push(B);
   const xs=[0,...ds.map(q=>q[0])],ys=[0,...ds.map(q=>q[1])],x0=Math.min(...xs)-6,y0=Math.min(...ys)-6,w=Math.max(...xs)+6-x0,h=Math.max(...ys)+6-y0,c=mk(w*k,h*k),g=c.getContext('2d');g.setTransform(k,0,0,k,-x0*k,-y0*k);
   const P=f=>{const p=new Path2D();f(p);return p},D=(t,r)=>[Math.cos(t)*r,Math.sin(t)*r],vanh=(r,q)=>P(p=>{p.arc(0,0,q,a,b);if(r>0)p.arc(0,0,r,b,a,true);else p.lineTo(0,0);p.closePath()}),ca=P(p=>{p.moveTo(0,0);ds.forEach(q=>p.lineTo(q[0],q[1]));p.closePath()});
   // phần ngoài hoa: cắt lệch thành ba mảnh trời (trên) hoặc đất (dưới)
   const len=Math.hypot(...A),lb=Math.hypot(...B),ua=.5+R()*.2,ub=.45+R()*.25,p1=D(a,r2+(len-r2)*ua),p2=D(b,r2+(lb-r2)*ub),bo=Math.sin(g0)<.12?TROI:DAT;g.save();g.clip(ca);
   kinh(g,ca,bo[i%4],D(g0,len*.7),g0);const p3=P(p=>{p.arc(0,0,r2,a,b);p.lineTo(p2[0],p2[1]);p.lineTo(p1[0],p1[1]);p.closePath()});kinh(g,p3,bo[(i+1)%4],D(g0,r2*1.5),g0+.5);
   const v=vanh(r1,r2),u=vanh(r0*.7,r1);kinh(g,v,CANH[i%6],D(g0,(r1+r2)/2),g0);kinh(g,u,GIUA[(i+3)%6],D(g0,(r0+r1)/2),g0+1.57);
   const s=g.createRadialGradient(0,0,0,0,0,xa);s.addColorStop(0,'rgba(255,214,130,.85)');s.addColorStop(.2,'rgba(255,170,80,.34)');s.addColorStop(.5,'rgba(120,60,90,.06)');s.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='overlay';g.fillStyle=s;g.fill(ca);g.globalCompositeOperation='multiply';const z=g.createRadialGradient(0,0,r2,0,0,xa);z.addColorStop(0,'rgba(255,255,255,0)');z.addColorStop(1,'rgba(24,18,52,.72)');g.fillStyle=z;g.fill(ca);g.globalCompositeOperation='source-over';
   const giua=P(p=>{p.moveTo(...D(g0,r1));p.lineTo(...D(g0,r0*.7))}),noi=P(p=>{p.moveTo(p1[0],p1[1]);p.lineTo(p2[0],p2[1])}),tia=P(p=>{const e=D(g0+(R()-.5)*.1,Math.max(len,lb)*1.2);p.moveTo((p1[0]+p2[0])/2,(p1[1]+p2[1])/2);p.lineTo(e[0],e[1])});chi(g,noi,6);chi(g,tia,6);chi(g,giua,5);chi(g,vanh(r0*.7,r1),6.5);chi(g,P(p=>p.arc(0,0,r2,a-.02,b+.02)),10);g.restore();chi(g,P(p=>{p.moveTo(0,0);p.lineTo(A[0],A[1]);p.moveTo(0,0);p.lineTo(B[0],B[1])}),7);
   const d=document.createElement('div'),dai=Math.hypot(W,H)*.78;d.className='ca';d.style.cssText=`left:${cx+x0}px;top:${cy+y0}px;width:${w}px;height:${h}px;transform-origin:${-x0}px ${-y0}px;--i:${(i*5)%n};--dx:${(Math.cos(g0)*dai).toFixed(1)}px;--dy:${(Math.sin(g0)*dai).toFixed(1)}px;--g:${(i%2?1:-1)*(14+R()*16)}deg`;d.appendChild(c);el.appendChild(d)}
  // mặt trời và trăng ở tâm
  const q=r0*2.3,c=mk(q*2,q*2),g=c.getContext('2d');g.scale(2,2);g.translate(q/2,q/2);const tr=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p},mat=g.createRadialGradient(0,0,0,0,0,r0);mat.addColorStop(0,'#fff6d8');mat.addColorStop(.7,'#ffd76a');mat.addColorStop(1,'#f29a2c');g.fillStyle=mat;g.fill(tr(0,0,r0));g.save();g.clip(tr(0,0,r0));g.fillStyle='#3f8de0';g.fill(tr(r0*.5,0,r0*.98));g.fillStyle='rgba(255,255,255,.22)';g.fill(tr(r0*.72,-r0*.2,r0*.5));g.restore();g.save();g.clip(tr(0,0,r0));chi(g,tr(r0*.5,0,r0*.98),5);g.restore();chi(g,tr(0,0,r0),8);
  const d=document.createElement('div');d.className='tam';d.style.cssText=`left:${cx-q/2}px;top:${cy-q/2}px;width:${q}px;height:${q}px`;d.appendChild(c);el.appendChild(d)}
};
})();
