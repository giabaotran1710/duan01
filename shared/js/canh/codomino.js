/* Chuyển cảnh riêng của Cờ Domino: các quân khổng lồ nối đúng số, đổ dây chuyền kín màn rồi bật đi theo thứ tự.
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const PIP={0:[],1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.27],[.73,.27],[.27,.5],[.73,.5],[.27,.73],[.73,.73]]};
window.CANH_RIENG = {
 dai: [360, 60, 400], ngan: [280, 40, 320],
 tieng(T, pha) { const n = 4; if (pha === 'dong') for (let i = 0; i < n; i++) { T.not(520 - i * 40, 260, .05, 'triangle', .14, .12 + i * .05); T.xao(.03, 2200, 900, 1.5, .18, .12 + i * .05); } else T.xao(.16, 700, 1900, .8, .05); },
 css:`.nen{position:absolute;inset:0;background:radial-gradient(circle at 50% 30%,#175a49,#0a3027);visibility:hidden}.closed .nen{visibility:visible}
 .q{position:absolute;will-change:transform;backface-visibility:hidden;transition:transform calc(var(--d)*.46) cubic-bezier(.5,0,.9,.6);transition-delay:calc(var(--d)*.54*var(--t))}.q canvas{width:100%;height:100%;display:block}.root{perspective:900px}
 .from .q{transform:var(--dung)}.closing .q,.closed .q{transform:none}.opening .q,.open .q{transform:var(--nga)}`,
 html:'<div class="nen"></div><div class="b"></div>',
 ve(el,W,H){const doc=H>=W,cols=doc?2:Math.max(1,Math.round(W/H)),k=Math.min(1.5,window.devicePixelRatio||1);
  const nc=doc?2:cols,rows=doc?Math.max(1,Math.round(H/W)):2,qw=W/nc,qh=H/rows,u0=doc?Math.min(qw,qh/2):Math.min(qh,qw/2);
  const b=el.querySelector('.b');b.replaceChildren();const N=nc*rows;let so=1+(Math.random()*6|0);
  for(let i=0;i<N;i++){let r,c,xuoi;if(doc){c=(i/rows)|0;const j=i%rows;r=c%2?rows-1-j:j;xuoi=c%2===0}else{r=(i/nc)|0;const j=i%nc;c=r%2?nc-1-j:j;xuoi=r%2===0}
   const a=so;so=(so+(Math.random()*5|0))%6+1;let p=[a,so];if(!xuoi)p.reverse();
   const w=qw-1.5,h=qh-1.5,cv=mk(w*k,h*k),g=cv.getContext('2d');g.scale(k,k);const rr=(x,y,ww,hh,q)=>{g.beginPath();g.roundRect(x,y,ww,hh,q)};const un=doc?w:h;
   g.fillStyle='#a8946c';rr(0,0,w,h,un*.07);g.fill();const G=g.createLinearGradient(0,0,w*.5,h);G.addColorStop(0,'#fffcf3');G.addColorStop(.55,'#f4ecda');G.addColorStop(1,'#e0d2b2');g.fillStyle=G;rr(1,1,w-2,h-un*.03,un*.07);g.fill();
   g.strokeStyle='#b6a27a';g.lineWidth=un*.028;g.beginPath();if(doc){g.moveTo(w*.14,h/2);g.lineTo(w*.86,h/2)}else{g.moveTo(w/2,h*.14);g.lineTo(w/2,h*.86)}g.stroke();
   const pip=(x0,y0,s,n)=>{for(const[px,py]of PIP[n]){const cx=x0+s*(.1+px*.8),cy=y0+s*(.1+py*.8),pr=s*.088;g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(cx,cy+pr*.3,pr,0,7);g.fill();const D=g.createRadialGradient(cx,cy+pr*.4,pr*.1,cx,cy,pr);D.addColorStop(0,'#3a342d');D.addColorStop(1,'#12100d');g.fillStyle=D;g.beginPath();g.arc(cx,cy,pr,0,7);g.fill()}};
   if(doc){pip((w-u0)/2,(h/2-u0)/2,u0,p[0]);pip((w-u0)/2,h/2+(h/2-u0)/2,u0,p[1])}else{pip((w/2-u0)/2,(h-u0)/2,u0,p[0]);pip(w/2+(w/2-u0)/2,(h-u0)/2,u0,p[1])}
   const pr=un*.06,C=g.createRadialGradient(w/2-pr*.3,h/2-pr*.3,pr*.1,w/2,h/2,pr);C.addColorStop(0,'#fff0bf');C.addColorStop(.55,'#c99a3e');C.addColorStop(1,'#6d4c14');g.fillStyle=C;g.beginPath();g.arc(w/2,h/2,pr,0,7);g.fill();
   const d=document.createElement('div');d.className='q';const ax=doc?'X':'Y',s=doc?(xuoi?1:-1):(xuoi?-1:1);
   d.style.cssText=`left:${qw*c+.75}px;top:${qh*r+.75}px;width:${w}px;height:${h}px;z-index:${i};--t:${N>1?(i/(N-1)).toFixed(3):0};transform-origin:${doc?(xuoi?'50% 0':'50% 100%'):(xuoi?'0 50%':'100% 50%')};--dung:rotate${ax}(${s*92}deg);--nga:rotate${ax}(${s*92}deg)`;d.appendChild(cv);b.appendChild(d)}}
};
})();
