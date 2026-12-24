/* Chuyển cảnh riêng của Lật ly: chiếc ly khổng lồ úp kín màn rồi nhấc lên, lộ bàn ly (màn ngang: ba ly).
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
window.CANH_RIENG = {
 dai: [280, 70, 430], ngan: [210, 40, 330],
 tieng(T, pha) { if (pha === 'dong') { T.not(230, 90, .16, 'triangle', .22, .17); T.xao(.07, 900, 300, 1, .16, .17); } else T.xao(.2, 500, 1700, .8, .05); },
 css:`.bg{position:absolute;inset:0;background:#2a1a10;opacity:.0;transition:opacity var(--d) ease-in}.closing .bg,.closed .bg{opacity:.45}.opening .bg{opacity:0}
 .ly canvas{width:100%;height:100%;display:block}.ly{position:absolute;will-change:transform;transform-origin:50% 86%;transition:transform calc(var(--d) - var(--i)*30ms) cubic-bezier(.5,.02,.85,.6) calc(var(--i)*30ms)}
 .from .ly{transform:translateY(var(--xa)) rotate(3deg)}.closing .ly,.closed .ly{transform:none}
 .opening .ly,.open .ly{transform:translateY(calc(var(--xa)*1.06)) rotate(-15deg);transition-timing-function:cubic-bezier(.55,0,.75,.35)}`,
 html:'<div class="bg"></div><div class="cac"></div>',
 ve(el,W,H){const s0=H/72,n=Math.max(1,Math.round(W/(66*s0)-.1)),s=Math.max(s0,W/n/66)*1.05,w=120*s,h=130*s,co=W+'x'+H;if(el.__k===co)return;el.__k=co;
  el.style.setProperty('--xa',-(H+30*s)+'px');
  const c=mk(w,h);const g=c.getContext('2d');g.scale(s,s);
  const L=(x0,y0,x1,y1,a)=>{const q=g.createLinearGradient(x0,y0,x1,y1);a.forEach(([o,k])=>q.addColorStop(o,k));return q};
  const body=new Path2D('M38 12c-7 1-10 6-11 13L15 100c-1 8 4 13 11 14h68c7-1 12-6 11-14L93 25c-1-7-4-12-11-13Z');
  g.fillStyle=L(14,0,106,0,[[0,'#b0b7f0'],[.18,'#8991de'],[.48,'#636bb5'],[.75,'#484f93'],[1,'#2c315d']]);g.fill(body);
  g.save();g.clip(body);
  g.fillStyle=L(0,20,0,114,[[0,'rgba(255,255,255,.12)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(20,20,60,.34)']]);g.fillRect(0,0,120,130);
  for(const y of [44,47,88,91]){g.strokeStyle=y%2?'rgba(20,24,70,.28)':'rgba(255,255,255,.22)';g.lineWidth=.8;g.beginPath();g.ellipse(60,y,60,7,0,0,Math.PI);g.stroke()}
  g.strokeStyle=L(26,0,40,0,[[0,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]);g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(37,24);g.bezierCurveTo(31,50,29,76,33,98);g.stroke();
  g.restore();g.strokeStyle='#292e62';g.lineWidth=.9;g.stroke(body);
  g.fillStyle='#171a3c';g.beginPath();g.ellipse(60,108.5,44.5,8.5,0,0,7);g.fill();g.strokeStyle='#c6ccf6';g.lineWidth=2.2;g.beginPath();g.ellipse(60,108.5,44.5,8.5,0,0,7);g.stroke();
  const o=el.querySelector('.cac');o.replaceChildren();
  for(let i=0;i<n;i++){const d=document.createElement('div');d.className='ly';d.style.cssText=`width:${w}px;height:${h}px;left:${(i+.5)*W/n-w/2}px;top:${H-103*s}px;--i:${n>1?(i===1?0:i?2:1):0}`;const v=i?mk(w,h):c;if(i)v.getContext('2d').drawImage(c,0,0);d.appendChild(v);o.appendChild(d)}}
};
})();
