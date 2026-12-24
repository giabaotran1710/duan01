/* Chuyển cảnh riêng của Chiến lược cắm cọc: nước lớn dâng kín, nước rút lộ hàng cọc rồi cọc lặn đi.
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rng = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
window.CANH_RIENG = {
 tinh: true,
 dai: [270, 40, 520], ngan: [240, 40, 440],
 tieng(T, pha) { if (pha === 'dong') T.xao(.42, 300, 900, .6, .2); else { T.xao(.45, 1000, 260, .6, .15); T.not(180, 120, .08, 'triangle', .1, .16); T.not(150, 100, .08, 'triangle', .09, .23); } },
 css:`.coc{position:absolute;left:0;right:0;bottom:0;visibility:hidden;will-change:transform}.closed .coc,.opening .coc{visibility:visible}.opening .coc{animation:coc var(--d) both cubic-bezier(.45,0,.75,.6)}
 @keyframes coc{0%,20%{transform:none}88%,100%{transform:translateY(106%)}}
 .nuoc{position:absolute;left:-30px;right:-30px;top:-46px;bottom:0;will-change:transform;transition:transform var(--d) cubic-bezier(.35,.05,.35,1)}.nuoc canvas{position:absolute;left:0;top:0}
 .from .nuoc{transform:translate(26px,104%)}.closing .nuoc,.closed .nuoc{transform:none}.opening .nuoc,.open .nuoc{transform:translate(-26px,104%);transition-timing-function:cubic-bezier(.45,0,.6,1);transition-duration:calc(var(--d)*.62)}`,
 html:'<div class="coc"></div><div class="nuoc"></div>',
 ve(el,W,H){const key=W+'x'+H;if(el.__k===key)return;el.__k=key;const k=Math.min(1.5,window.devicePixelRatio||1),r=rng(71);
  const w=W+60,h=H+46,c=mk(w*k,h*k),g=c.getContext('2d');c.style.cssText=`width:${w}px;height:${h}px`;g.scale(k,k);
  const wave=(o,a,l,p)=>{g.beginPath();g.moveTo(0,h);g.lineTo(0,o);for(let x=0;x<=w;x+=6)g.lineTo(x,o+Math.sin(x/l+p)*a+Math.sin(x/l*2.3+p*2)*a*.35);g.lineTo(w,h);g.closePath()};
  g.fillStyle='rgba(120,190,200,.55)';wave(12,6,34,.4);g.fill();g.fillStyle='#2b6f7e';wave(20,6,41,2);g.fill();
  const G=g.createLinearGradient(0,30,0,h);G.addColorStop(0,'#1f5a69');G.addColorStop(.5,'#174657');G.addColorStop(1,'#0e2f3b');g.fillStyle=G;wave(31,5,47,3.6);g.fill();
  g.save();wave(31,5,47,3.6);g.clip();for(let i=0;i<70;i++){const y=46+Math.pow(r(),1.5)*h,x=r()*w,l=14+r()*46;g.strokeStyle=`rgba(200,240,240,${.05+r()*.13})`;g.lineWidth=1+r()*1.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-4,x+l,y);g.stroke()}g.restore();
  g.strokeStyle='rgba(235,250,248,.75)';g.lineWidth=1.8;g.beginPath();for(let x=0;x<=w;x+=6){const y=12+Math.sin(x/34+.4)*6+Math.sin(x/34*2.3+.8)*2.1;g[x?'lineTo':'moveTo'](x,y)}g.stroke();
  el.querySelector('.nuoc').replaceChildren(c);
  const ch=Math.min(H*.5,400),s=mk(W*k,ch*k),q=s.getContext('2d');s.style.cssText=`width:${W}px;height:${ch}px;display:block`;q.scale(k,k);
  const n=Math.max(6,Math.round(W/58));const co=(x,top,ww,toi)=>{const a=(r()-.5)*.09;q.save();q.translate(x,ch);q.rotate(a);const hh=ch-top;
    const b=q.createLinearGradient(-ww,0,ww,0);const M=toi?['#24170c','#4a3218','#1c1108']:['#4b3018','#a8763e','#3d2511'];b.addColorStop(0,M[0]);b.addColorStop(.38,M[1]);b.addColorStop(1,M[2]);q.fillStyle=b;
    q.beginPath();q.moveTo(-ww,30);q.lineTo(-ww*.92,-hh+ww*2.1);q.lineTo(0,-hh);q.lineTo(ww*.92,-hh+ww*2.1);q.lineTo(ww,30);q.closePath();q.fill();
    q.strokeStyle='rgba(30,16,6,.35)';q.lineWidth=1;for(let j=0;j<4;j++){const xx=-ww*.6+j*ww*.4;q.beginPath();q.moveTo(xx,20);q.quadraticCurveTo(xx+(r()-.5)*6,-hh*.5,xx+(r()-.5)*4,-hh+ww*2.6);q.stroke()}
    const f=q.createLinearGradient(-ww,0,ww,0);f.addColorStop(0,'#1d1f24');f.addColorStop(.36,toi?'#3a3e46':'#8a909a');f.addColorStop(1,'#16181c');q.fillStyle=f;q.beginPath();q.moveTo(-ww*1.02,-hh+ww*2.6);q.lineTo(0,-hh-2);q.lineTo(ww*1.02,-hh+ww*2.6);q.quadraticCurveTo(0,-hh+ww*3.1,-ww*1.02,-hh+ww*2.6);q.fill();
    const wt=q.createLinearGradient(0,-hh*.42,0,20);wt.addColorStop(0,'rgba(20,40,40,0)');wt.addColorStop(1,'rgba(12,34,38,.75)');q.fillStyle=wt;q.fillRect(-ww,-hh*.42,ww*2,hh*.42+30);q.restore()};
  for(let i=0;i<=n;i++)co((i+.1)*W/n+(r()-.5)*14,ch*(.30+r()*.26),11,1);for(let i=0;i<n;i++)co((i+.55)*W/n+(r()-.5)*16,ch*(.05+r()*.30),15,0);
  el.querySelector('.coc').replaceChildren(s)}
};
})();
