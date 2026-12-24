/* Chuyển cảnh riêng của Mạt chược Ao Sen: hai quân giống nhau chạm vào nhau kín màn, thu lại rồi vỡ thành cánh sen.
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
window.CANH_RIENG = {
 dai: [270, 90, 480], ngan: [210, 50, 360],
 tieng(T, pha) { if (pha === 'dong') { T.not(1250, 700, .05, 'triangle', .2, .2); T.xao(.04, 2600, 1200, 2, .25, .2); } else [784, 988, 1175].forEach((f, i) => T.not(f, f, .22, 'sine', .06, .12 + i * .05)); },
 css:`.qm{position:absolute;will-change:transform;transition:transform var(--d) cubic-bezier(.55,0,.8,.45)}.qm canvas{width:100%;height:100%;display:block}
 .from .qm{transform:var(--xa)}.closing .qm,.closed .qm{transform:none}.opening .cap{animation:thu calc(var(--d)*.62) both cubic-bezier(.6,-.25,.8,.4)}.open .cap{visibility:hidden}.cap{position:absolute;inset:0;transform-origin:50% 50%}
 @keyframes thu{0%{transform:none}22%{transform:scale(1.05)}100%{transform:scale(0) rotate(14deg)}}
 .c{position:absolute;left:50%;top:50%;width:30px;height:62px;margin:-31px 0 0 -15px;opacity:0;will-change:transform,opacity;border-radius:50% 50% 50% 50%/68% 68% 32% 32%;background:radial-gradient(ellipse at 50% 100%,#fff3f8 0 12%,#f9bcd2 45%,#e2709b 100%);box-shadow:inset 2px 0 0 rgba(255,255,255,.35)}
 .opening .c{animation:bay calc(var(--d)*.72) calc(var(--d)*.28) both cubic-bezier(.12,.7,.35,1)}
 @keyframes bay{0%{opacity:1;transform:rotate(var(--g)) translateY(-10px) scale(.2)}55%{opacity:1}100%{opacity:0;transform:rotate(var(--g2)) translateY(var(--r)) scale(1.15) rotate(50deg)}}`,
 html:'<div class="cap"></div><div class="cs"></div>',
 ve(el,W,H){const doc=H>=W,k=Math.min(1.5,window.devicePixelRatio||1),w=doc?W:W/2,h=doc?H/2:H,cap=el.querySelector('.cap');cap.replaceChildren();const anh=window.sceneFace?window.sceneFace():'';
  for(let i=0;i<2;i++){const cw=w+26,ch=h+26,c=mk(cw*k,ch*k),g=c.getContext('2d');g.scale(k,k);const rr=(x,y,a,b,r)=>{g.beginPath();g.roundRect(x,y,a,b,r)};
   g.fillStyle='#1c6f5c';rr(0,0,cw,ch,30);g.fill();const J=g.createLinearGradient(0,0,0,ch);J.addColorStop(0,'#5fc1a2');J.addColorStop(1,'#1f7f69');g.fillStyle=J;rr(3,3,cw-6,ch-6,28);g.fill();
   const G=g.createLinearGradient(0,0,cw*.4,ch);G.addColorStop(0,'#fffdf6');G.addColorStop(.6,'#fbf4e4');G.addColorStop(1,'#e9dcbd');g.fillStyle=G;rr(11,9,cw-22,ch-26,24);g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;rr(13,11,cw-26,ch-30,22);g.stroke();
   const d=document.createElement('div');d.className='qm';d.style.cssText=`width:${cw}px;height:${ch}px;`+(doc?`left:-13px;top:${i?H/2-13:-13}px;--xa:translateY(${i?105:-105}%)`:`top:-13px;left:${i?W/2-13:-13}px;--xa:translateX(${i?105:-105}%)`);d.appendChild(c);if(anh){const m=new Image(),z=Math.min(cw,ch)*.62;m.alt='';m.src=anh;m.style.cssText=`position:absolute;width:${z}px;height:${z}px;left:${(cw-z)/2}px;top:${(ch-z)/2-3}px;filter:drop-shadow(0 4px 4px rgba(90,50,20,.22))`;d.appendChild(m)}cap.appendChild(d)}
  let h2='';for(let i=0;i<16;i++){const a=i*22.5+(Math.random()-.5)*14,R1=Math.max(W,H)*(.32+Math.random()*.3);h2+=`<i class="c" style="--g:${a}deg;--g2:${a+(Math.random()-.5)*40}deg;--r:-${R1.toFixed(0)}px"></i>`}el.querySelector('.cs').innerHTML=h2}
};
})();
