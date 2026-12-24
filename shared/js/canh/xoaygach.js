/* Chuyển cảnh riêng của Xoay gạch: gạch bông lát kín, cả sàn xoay một nhịp cho hoa văn khép vòng, mỗi vòng mở thành một ô cửa.
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rng = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const eo = t => 1 - Math.pow(1 - t, 3);
const ei = t => t * t * t;
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const back = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
window.CANH_RIENG = {
 dai: [340, 60, 560], ngan: [230, 40, 400],
 tieng(T, pha) { if (pha === 'dong') for (let i = 0; i < 6; i++) T.xao(.03, 1500 + i * 130, 700, 2, .13, i * .034); else { T.not(420, 250, .07, 'triangle', .14, .1); T.xao(.05, 1900, 800, 2, .2, .1); } },
 css:`.mat{position:absolute;inset:0;width:100%;height:100%}.open .mat{visibility:hidden}`,html:'<canvas class="mat"></canvas>',
 ve(el,W,H){const S=Math.ceil(Math.min(W,H)/2.6),k=Math.min(1.5,window.devicePixelRatio||1),cv=el.querySelector('.mat');cv.width=W*k;cv.height=H*k;const DPR=k;
  const COL={1:{b:'#bb3a2c',h:'#f0907e',d:'#5e1a13'},2:{b:'#1f6f78',h:'#efe4cc',d:'#0b343a'},3:{b:'#d49a26',h:'#fbecc0',d:'#6e4b0c'}};
  const ts=(ca,cb)=>{const z=Math.round(S*k),c=mk(z,z),g=c.getContext('2d'),m=z*.012,rr=(a,b,w,h,r)=>{g.beginPath();g.roundRect(a,b,w,h,r)};g.fillStyle='#3b2616';g.fillRect(0,0,z,z);
   const gr=g.createLinearGradient(0,0,z,z);gr.addColorStop(0,'#f3e9d2');gr.addColorStop(1,'#dccba7');g.fillStyle=gr;rr(m,m,z-2*m,z-2*m,z*.03);g.fill();const rn=rng(ca*77+cb*13+5);for(let i=0;i<160;i++){g.fillStyle=rn()<.5?'rgba(90,60,30,.07)':'rgba(255,255,255,.16)';g.fillRect(rn()*z,rn()*z,z*.012,z*.012)}
   g.save();rr(m,m,z-2*m,z-2*m,z*.03);g.clip();
   for(const[x,y]of[[0,0],[z,0],[0,z],[z,z]]){for(let q=0;q<8;q++){const an=q*Math.PI/4;g.beginPath();g.ellipse(x+Math.cos(an)*z*(q%2?.1:.13),y+Math.sin(an)*z*(q%2?.1:.13),z*(q%2?.07:.12),z*(q%2?.03:.05),an,0,7);g.fillStyle=q%2?'rgba(104,120,74,.5)':'rgba(176,122,79,.55)';g.fill()}g.beginPath();g.arc(x,y,z*.05,0,7);g.fillStyle='rgba(150,90,50,.7)';g.fill()}
   const w=z*.2;for(const[x,y,c]of[[0,0,ca],[z,z,cb]]){const C=COL[c];g.save();g.shadowColor='rgba(40,20,5,.4)';g.shadowBlur=w*.35;g.shadowOffsetY=w*.12;g.beginPath();g.arc(x,y,z/2,0,7);g.strokeStyle=C.d;g.lineWidth=w+2.4*k;g.stroke();g.restore();g.strokeStyle=C.b;g.lineWidth=w;g.stroke();g.strokeStyle=C.h;g.globalAlpha=c===1?.55:1;g.lineWidth=w*.2;g.stroke();g.globalAlpha=1}
   g.restore();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.4*k;g.beginPath();g.moveTo(m+4,m+k);g.lineTo(z-m-4,m+k);g.stroke();return c};
  const cols=Math.ceil(W/S/2)*2+2,rows=Math.ceil(H/S/2)*2+2,ox=W/2-cols*S/2,oy=H/2-rows*S/2,sp={};const f=r=>r%2?1:2;const rn=rng(9);const cell=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const ev=(r+c)%2===0,a=f(r),b=f(r+1),K=a+''+b;sp[K]=sp[K]||ts(a,b);cell.push({r,c,s:sp[K],rot:ev?0:1,lech:rn()<.6?1:(rn()<.5?2:-1),tre:cl((r/rows)*.5+rn()*.16,0,.6)})}
  // viên lẻ quay 90 độ: cung trên phải + dưới trái, giữ đúng màu theo hàng
  el.__x={S,k,cell,ox,oy,rows,cols,san:null}},
 khung(el,pha,t){const X=el.__x;if(!X)return;const cv=el.querySelector('.mat'),g=cv.getContext('2d'),{S,k,cell,ox,oy}=X;g.setTransform(k,0,0,k,0,0);
  const dt=(q,rot,sc,al)=>{g.save();g.globalAlpha=al;g.translate(ox+(q.c+.5)*S,oy+(q.r+.5)*S);g.rotate(rot*Math.PI/2);g.scale(sc,sc);g.drawImage(q.s,-S/2,-S/2,S+.6,S+.6);g.restore()};
  g.globalCompositeOperation='source-over';
  if(pha==='dong'){g.clearRect(0,0,cv.width,cv.height);if(t>=1){g.fillStyle='#3b2616';g.fillRect(0,0,cv.width,cv.height)}for(const q of cell){const u=cl((t-q.tre)/.36,0,1);if(u<=0)continue;dt(q,q.rot+q.lech,1.28-.28*eo(u),cl(u*7,0,1))}return}
  const a=cl(t/.42,0,1),b=cl((t-.36)/.64,0,1);g.globalAlpha=1;g.fillStyle='#3b2616';g.fillRect(0,0,cv.width,cv.height);
  for(const q of cell)dt(q,q.rot+q.lech*(1-back(a)),1,1);
  if(b>0){g.globalCompositeOperation='destination-out';const rad=S*(b<.35?.39*eo(b/.35):.39+.66*ei((b-.35)/.65));for(let r=0;r<=X.rows;r++)for(let c=0;c<=X.cols;c++)if((r+c)%2===0){g.beginPath();g.arc(ox+c*S,oy+r*S,rad,0,7);g.fill()}g.globalCompositeOperation='source-over'}}
};
})();
