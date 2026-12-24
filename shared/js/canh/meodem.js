/* Chuyển cảnh riêng của Mèo đêm đột nhập: con ngươi mèo khép thành một khe trong bóng tối rồi giãn to, nhìn thấu vào hầm.
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rng = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const eo = t => 1 - Math.pow(1 - t, 3);
const ei = t => t * t * t;
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
window.CANH_RIENG = {
 tinh: true,
 dai: [250, 60, 520], ngan: [200, 50, 360],
 tieng(T, pha) { if (pha === 'dong') T.not(190, 70, .2, 'sine', .16); else T.xao(.3, 260, 1100, .8, .07); },
 css:`.mat{position:absolute;inset:0;width:100%;height:100%}.open .mat{visibility:hidden}`,html:'<canvas class="mat"></canvas>',
 ve(el,W,H){const cv=el.querySelector('.mat'),k=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(2e6/(W*H)));cv.width=W*k;cv.height=H*k;const g=cv.getContext('2d');
  const rm=Math.min(W,H)*.40,z=Math.ceil(rm*2.1),o=mk(z,z),q=o.getContext('2d'),c=z/2,r=rng(5);const G=q.createRadialGradient(c,c,rm*.1,c,c,rm);G.addColorStop(0,'#fff0a8');G.addColorStop(.35,'#f2c14e');G.addColorStop(.72,'#c07a1e');G.addColorStop(.94,'#5a2f0c');G.addColorStop(1,'#1c0f08');q.fillStyle=G;q.beginPath();q.arc(c,c,rm,0,7);q.fill();
  q.save();q.beginPath();q.arc(c,c,rm*.96,0,7);q.clip();for(let i=0;i<150;i++){const a=r()*6.283,l0=rm*(.16+r()*.2),l1=rm*(.5+r()*.46);q.strokeStyle=r()<.55?`rgba(255,240,170,${.12+r()*.2})`:`rgba(90,40,8,${.12+r()*.22})`;q.lineWidth=.8+r()*2.2;q.beginPath();q.moveTo(c+Math.cos(a)*l0,c+Math.sin(a)*l0);q.quadraticCurveTo(c+Math.cos(a+.05)*(l0+l1)/2,c+Math.sin(a+.05)*(l0+l1)/2,c+Math.cos(a)*l1,c+Math.sin(a)*l1);q.stroke()}
  const S=q.createLinearGradient(0,c-rm,0,c);S.addColorStop(0,'rgba(6,6,20,.75)');S.addColorStop(1,'rgba(6,6,20,0)');q.fillStyle=S;q.fillRect(0,0,z,c);q.restore();el.__m={W,H,k,o,z,rm};g.fillStyle='#070817'},
 khung(el,pha,t){const M=el.__m;if(!M)return;const cv=el.querySelector('.mat'),g=cv.getContext('2d'),{W,H,k,o,z,rm}=M;g.setTransform(k,0,0,k,0,0);g.globalCompositeOperation='source-over';
  let mi,w,zo=1;if(pha==='dong'){mi=1-eo(cl(t/.8,0,1))*.0;w=(1-eio(t));zo=1+(1-eo(t))*5}else{w=ei(cl(t/.55,0,1))*.55+.0;zo=1+ei(cl((t-.3)/.7,0,1))*9}
  g.fillStyle='#0a0b1c';g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.scale(zo,zo);g.drawImage(o,-z/2,-z/2);
  g.globalCompositeOperation='destination-out';const hh=rm*.86,hw=Math.max(.0,rm*(pha==='dong'?w*.6:w));if(hw>.5){g.beginPath();g.moveTo(0,-hh);g.quadraticCurveTo(hw*2,0,0,hh);g.quadraticCurveTo(-hw*2,0,0,-hh);g.fill()}
  g.globalCompositeOperation='source-over';if(hw<=3){g.fillStyle='#05060f';g.beginPath();g.moveTo(0,-hh);g.quadraticCurveTo(7,0,0,hh);g.quadraticCurveTo(-7,0,0,-hh);g.fill()}
  g.fillStyle='rgba(255,255,255,'+(.85*cl(1.9-zo*.9,0,1)).toFixed(3)+')';g.beginPath();g.ellipse(-rm*.36,-rm*.4,rm*.1,rm*.15,.5,0,7);g.fill();g.restore()}
};
})();
