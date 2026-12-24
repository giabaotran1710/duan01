/* Chuyển cảnh riêng của Tầng tầng lớp lớp: bốn tờ giấy khoét lỗ trượt vào, lỗ lệch thì kín, lỗ thẳng hàng thì bay xuyên qua.
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
window.CANH_RIENG = {
 tinh: true,
 dai: [330, 60, 560], ngan: [230, 40, 380],
 tieng(T, pha) { if (pha === 'dong') { T.xao(.22, 2600, 1400, .7, .09); T.xao(.16, 3200, 1800, .7, .07, .1); } else { T.not(820, 640, .05, 'square', .035, .1); T.xao(.05, 2400, 1200, 1.5, .12, .1); } },
 css:`.to{position:absolute;will-change:transform;transition:transform calc(var(--d)*.72) cubic-bezier(.25,.8,.35,1.04);transition-delay:calc(var(--i)*30ms)}.to canvas{width:100%;height:100%;display:block}
 .from .to{transform:translate(var(--fx),var(--fy))}.closing .to,.closed .to{transform:translate(var(--lx),var(--ly))}
 .opening .to{transition:none;pointer-events:none;animation:thang var(--d) both;animation-delay:0s}.open .to{visibility:hidden}
 @keyframes thang{0%{transform:translate(var(--lx),var(--ly));animation-timing-function:cubic-bezier(.3,1.5,.5,1)}38%{transform:none;animation-timing-function:cubic-bezier(.6,0,.9,.5)}46%{transform:none;animation-timing-function:cubic-bezier(.55,0,.85,.55)}100%{transform:scale(var(--z))}}`,
 html:'',
 ve(el,W,H){const A=typeof TLA==='undefined'?null:TLA;if(!A)throw new Error('chưa có TLA');const key=W+'x'+H;if(el.__k===key)return;el.__k=key;
  const P=A.PAL[0],col=[P.s[3],P.s[2],P.s[1],P.s[0]],m=Math.min(W,H),r=m*.27,dx=r*1.12,k=Math.min(1,Math.sqrt(1.5e6/(W*H)));el.replaceChildren();
  const D=[[dx,0,W*1.4,0],[-dx,0,-W*1.4,0],[0,dx,0,H*1.3],[0,-dx,0,-H*1.3]];
  for(let i=0;i<4;i++){const w=W+dx*2+24,h=H+dx*2+24,c=mk(w*k,h*k),g=c.getContext('2d');g.scale(k,k);const R0=r*(1.0+i*.13),n=6+i,ph=i*1.7;
   A.paper(g,q=>{q.rect(-60,-60,w+120,h+120);for(let j=0;j<=96;j++){const a=j/96*Math.PI*2,rr=R0*(1+.06*Math.cos(n*a+ph));q[j?'lineTo':'moveTo'](w/2+Math.cos(a)*rr,h/2+Math.sin(a)*rr)}q.closePath()},col[i],8,k,{box:[0,0,w,h],k});
   const d=document.createElement('div');d.className='to';d.style.cssText=`left:${W/2-w/2}px;top:${H/2-h/2}px;width:${w}px;height:${h}px;--i:${i};--lx:${D[i][0]}px;--ly:${D[i][1]}px;--fx:${D[i][2]}px;--fy:${D[i][3]}px;--z:${(Math.hypot(W,H)/2/r*1.12*(1+i*.12)).toFixed(2)}`;d.appendChild(c);el.appendChild(d)}}
};
})();
