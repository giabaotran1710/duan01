/* Trượt băng: vẽ mặt hồ, băng mỏng, vật cản và hiệu ứng (canvas 2D, hình dựng sẵn trong vat.webp, ho.webp, tuyet.webp).
   Cảnh tĩnh vẽ một lần vào hai tấm phụ: NEN (tuyết, hồ) và SAN (NEN + băng mỏng + vật cản). Ô nào đổi thì chỉ vá quanh ô đó. */
(function(root){
"use strict";
var E=96, anh={}, san_sang=false, cho=[];
var goc=(document.currentScript&&document.currentScript.src||"").replace(/[^\/]*$/,"");
function tai(ten){return new Promise(function(ok){var i=new Image();i.onload=function(){(i.decode?i.decode():Promise.resolve()).catch(function(){}).then(ok);};i.onerror=ok;i.src=goc+ten+".webp?v=20261226";anh[ten]=i;});}
Promise.all([tai("vat"),tai("ho"),tai("tuyet")]).then(function(){san_sang=true;cho.forEach(function(f){f();});});

/* số ngẫu nhiên có hạt giống: cùng một màn luôn ra cùng một cảnh */
function hat(s){s=(s*2654435761>>>0)||1;return function(){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function hinh(c,ten,x,y,t,k,lat,mo){var a=root.TB_ANH[ten];if(!a||!anh.vat.width)return;k=(k||1)*t/E;
  if(mo!=null)c.globalAlpha=mo;
  if(lat){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(anh.vat,a[0],a[1],a[2],a[3],-a[4]*k,-a[5]*k,a[2]*k,a[3]*k);c.restore();}
  else c.drawImage(anh.vat,a[0],a[1],a[2],a[3],x-a[4]*k,y-a[5]*k,a[2]*k,a[3]*k);
  if(mo!=null)c.globalAlpha=1;}

var V={W:0,H:0,dpr:1,L:null,g:null,R:0,C:0,hat:1,nen:document.createElement("canvas"),san:document.createElement("canvas")};
function px(r,c){var L=V.L;return {x:L.x+(c-.5)*L.tile,y:L.y+(r-.5)*L.tile};} // r, c tính cả viền
function bien(r,c){return (r*7919+c*104729+V.hat*31)>>>0;}

/* đường bờ hồ: chữ nhật bo góc, mép gợn sóng */
function duongBo(no){var L=V.L,t=L.tile,p=.32*t+no,x0=L.x-p,y0=L.y-p,w=L.w+2*p,h=L.h+2*p,b=Math.min(1.1*t,w/3),P=[],rd=hat(V.hat+5),pha=[rd()*6.3,rd()*6.3,rd()*6.3];
  function them(x,y,nx,ny){var s=(x*1.0+y*1.3)/t;var g=(Math.sin(s*1.15+pha[0])*.075+Math.sin(s*2.3+pha[1])*.045+Math.sin(s*5.1+pha[2])*.02)*t;P.push([x+nx*g,y+ny*g]);}
  var n,i,a,q=Math.max(4,t*.22);
  n=Math.ceil((w-2*b)/q);for(i=0;i<n;i++)them(x0+b+(w-2*b)*i/n,y0,0,-1);
  for(i=0;i<8;i++){a=-Math.PI/2+i/8*Math.PI/2;them(x0+w-b+Math.cos(a)*b,y0+b+Math.sin(a)*b,Math.cos(a),Math.sin(a));}
  n=Math.ceil((h-2*b)/q);for(i=0;i<n;i++)them(x0+w,y0+b+(h-2*b)*i/n,1,0);
  for(i=0;i<8;i++){a=i/8*Math.PI/2;them(x0+w-b+Math.cos(a)*b,y0+h-b+Math.sin(a)*b,Math.cos(a),Math.sin(a));}
  n=Math.ceil((w-2*b)/q);for(i=0;i<n;i++)them(x0+w-b-(w-2*b)*i/n,y0+h,0,1);
  for(i=0;i<8;i++){a=Math.PI/2+i/8*Math.PI/2;them(x0+b+Math.cos(a)*b,y0+h-b+Math.sin(a)*b,Math.cos(a),Math.sin(a));}
  n=Math.ceil((h-2*b)/q);for(i=0;i<n;i++)them(x0,y0+h-b-(h-2*b)*i/n,-1,0);
  for(i=0;i<8;i++){a=Math.PI+i/8*Math.PI/2;them(x0+b+Math.cos(a)*b,y0+b+Math.sin(a)*b,Math.cos(a),Math.sin(a));}
  return P;}
function theo(P){var d=new Path2D(),n=P.length;d.moveTo((P[n-1][0]+P[0][0])/2,(P[n-1][1]+P[0][1])/2);for(var i=0;i<n;i++){var q=P[(i+1)%n];d.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+q[0])/2,(P[i][1]+q[1])/2);}d.closePath();return d;}

function dungNen(){
  var c0=V.nen,L=V.L,t=L.tile,W=V.W,H=V.H,d=V.dpr,rd=hat(V.hat);c0.width=Math.ceil(W*d);c0.height=Math.ceil(H*d);
  var c=c0.getContext("2d");c.setTransform(d,0,0,d,0,0);c.imageSmoothingQuality="high";
  // tuyết
  c.fillStyle="#dfeaf7";c.fillRect(0,0,W,H);
  if(anh.tuyet.width){var k=Math.max(.55,t/62),pt=c.createPattern(anh.tuyet,"repeat");c.save();c.scale(k,k);c.translate(-rd()*500,-rd()*500);c.fillStyle=pt;c.fillRect(0,0,W/k+500,H/k+500);c.restore();}
  var i,x,y,r,g;
  for(i=0;i<9;i++){x=rd()*W;y=rd()*H;r=(1.6+rd()*3)*t;g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%2?"rgba(126,160,208,.20)":"rgba(255,252,244,.55)");g.addColorStop(1,"rgba(200,215,240,0)");c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}
  var P=duongBo(0),bo=theo(P),ngoai=new Path2D();ngoai.rect(-50,-50,W+100,H+100);ngoai.addPath(bo);
  // sườn tuyết thoải xuống mặt băng
  c.save();c.clip(ngoai,"evenodd");c.shadowColor="rgba(84,122,176,.75)";c.shadowBlur=t*.55*d;c.shadowOffsetX=-t*.05*d;c.shadowOffsetY=-t*.07*d;c.fillStyle="#6f97c4";c.fill(bo);c.restore();
  // mặt hồ
  c.save();c.clip(bo);c.fillStyle="#4c96b8";c.fillRect(L.x-t,L.y-t,L.w+2*t,L.h+2*t);
  if(anh.ho.width){var kk=t/72,w=1080*kk,h=1224*kk,sx=rd()<.5?-1:1,sy=rd()<.5?-1:1,nw=L.w+1.2*t,nh=L.h+1.2*t,p=Math.max(1,nw/w,nh/h);w*=p;h*=p;c.save();c.translate(L.x+L.w/2+(rd()-.5)*Math.max(0,w-nw),L.y+L.h/2+(rd()-.5)*Math.max(0,h-nh));c.scale(sx,sy);c.drawImage(anh.ho,-w/2,-h/2,w,h);c.restore();}
  // lưới ô thật nhạt để ước quãng trượt
  c.strokeStyle="rgba(235,250,255,.17)";c.lineWidth=1;c.beginPath();for(i=1;i<V.C-2;i++){x=Math.round(L.x+i*t)+.5;c.moveTo(x,L.y);c.lineTo(x,L.y+L.h);}for(i=1;i<V.R-2;i++){y=Math.round(L.y+i*t)+.5;c.moveTo(L.x,y);c.lineTo(L.x+L.w,y);}c.stroke();
  // bờ tuyết đổ bóng lên băng (nắng từ trên-trái)
  c.shadowColor="rgba(8,42,84,.62)";c.shadowBlur=t*.22*d;c.shadowOffsetX=t*.12*d;c.shadowOffsetY=t*.17*d;c.fillStyle="#fff";c.fill(ngoai,"evenodd");c.restore();
  // mép tuyết gồ ghề nhô ra trên mặt băng: gộp nhiều ụ tuyết nhỏ thành một dải
  var u=new Path2D(),us=[],n=P.length;
  for(i=0;i<n;i++){var A=P[(i+n-1)%n],B=P[(i+1)%n],nx=B[1]-A[1],ny=A[0]-B[0],l=Math.hypot(nx,ny)||1;r=t*(.13+rd()*rd()*rd()*.30);x=P[i][0]+nx/l*(r*.62)+(rd()-.5)*t*.06;y=P[i][1]+ny/l*(r*.62)+(rd()-.5)*t*.06;u.moveTo(x+r,y);u.arc(x,y,r,0,6.2832);us.push([x,y,r]);}
  c.save();c.clip(bo);c.shadowColor="rgba(8,46,92,.55)";c.shadowBlur=t*.09*d;c.shadowOffsetX=t*.05*d;c.shadowOffsetY=t*.075*d;c.fillStyle="#dbe7f5";c.fill(u);c.restore();
  c.fillStyle="#dde9f6";c.fill(u);
  us.forEach(function(q){if(q[2]<t*.17)return;var x=q[0],y=q[1],r=q[2]*1.02,g=c.createRadialGradient(x-r*.35,y-r*.45,0,x-r*.1,y-r*.12,r);g.addColorStop(0,"rgba(255,255,255,.72)");g.addColorStop(.6,"rgba(246,250,255,.42)");g.addColorStop(1,"rgba(226,236,248,0)");c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();});
  // rừng quanh hồ: chỉ đặt ở chỗ không che mặt băng
  var ds=[],x0=L.x-.7*t,x1=L.x+L.w+.7*t,y0=L.y-.55*t,y1=L.y+L.h+.75*t,b=t*.92;
  for(y=-.2*t;y<H+t;y+=b)for(x=-.2*t;x<W+t;x+=b){var X=x+(rd()-.5)*b*.8,Y=y+(rd()-.5)*b*.7,s=1.05+rd()*.5,cao=1.25*s*t;
    if(X>x0&&X<x1&&Y>y0&&Y-cao<y1)continue; // tránh hồ, tính cả ngọn cây
    if((X>x0-.2*t&&X<x0+.4*t||X>x1-.4*t&&X<x1+.2*t)&&Y>y0&&Y-cao<y1&&rd()<.6)continue;
    var u=rd();if(u<.56)ds.push([Y,X,"thong"+(rd()*3|0),s,rd()<.5]);else if(u<.65)ds.push([Y,X,"da"+(rd()*5|0),.7+rd()*.5,rd()<.5]);}
  ds.sort(function(a,b){return a[0]-b[0];});ds.forEach(function(q){hinh(c,q[2],q[1],q[0],t,q[3],false);});
}
function veO(c,r,k){ // băng mỏng ở ô (r,k)
  var o=V.g[r]&&V.g[r][k],p,b;if(o!=="T"&&o!=="N"&&o!=="H")return;p=px(r,k);b=bien(r,k)%4;hinh(c,(o==="T"?"mong":o==="N"?"nut":"ho_nuoc")+b,p.x,p.y,V.L.tile,1.02);}
function veVat(c,r,k){var o=V.g[r]&&V.g[r][k],p,b;if((o!=="#"&&o!=="X")||r<1||k<1||r>V.R-2||k>V.C-2)return;p=px(r,k);b=bien(r,k);
  if(o==="#")hinh(c,"da"+b%5,p.x,p.y+V.L.tile*.14,V.L.tile,1.02);else hinh(c,"thong"+b%3,p.x,p.y+V.L.tile*.24,V.L.tile,1.0);}
function dungSan(){var c0=V.san;c0.width=V.nen.width;c0.height=V.nen.height;var c=c0.getContext("2d"),r,k;c.drawImage(V.nen,0,0);c.setTransform(V.dpr,0,0,V.dpr,0,0);c.imageSmoothingQuality="high";
  for(r=1;r<V.R-1;r++)for(k=1;k<V.C-1;k++)veO(c,r,k);
  for(r=1;r<V.R-1;r++)for(k=1;k<V.C-1;k++)veVat(c,r,k);nhuomDem(c,0,0,V.W,V.H);}
function nhuomDem(c,x,y,w,h){if(!V.dem)return;c.save();c.globalCompositeOperation="multiply";c.fillStyle="#8ea6d8";c.fillRect(x,y,w,h);c.restore();} // ban đêm: ngả xanh sẵn vào tấm tĩnh
function va(r,k){ // vá lại quanh một ô vừa đổi
  var c=V.san.getContext("2d"),p=px(r,k),t=V.L.tile,x=p.x-.62*t,y=p.y-.62*t,d=V.dpr,a,b;c.save();c.setTransform(d,0,0,d,0,0);c.beginPath();c.rect(x,y,1.24*t,1.24*t);c.clip();
  c.setTransform(1,0,0,1,0,0);c.drawImage(V.nen,0,0);c.setTransform(d,0,0,d,0,0);
  for(a=r-1;a<=r+1;a++)for(b=k-1;b<=k+1;b++)veO(c,a,b);for(a=r-1;a<=r+2;a++)for(b=k-2;b<=k+1;b++)veVat(c,a,b);nhuomDem(c,x-1,y-1,1.24*t+2,1.24*t+2);c.restore();}

/* ---- hiệu ứng ngắn ---- */
var hat_=[],vong=[],vet=[];
function vun(x,y,n,o){for(var i=0;i<n;i++){var a=(o.goc==null?Math.random()*6.28:o.goc+(Math.random()-.5)*o.toe),v=o.v*(.35+Math.random()*.9);hat_.push({x:x+(Math.random()-.5)*o.rong,y:y+(Math.random()-.5)*o.rong*.7,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.75,z:0,vz:(o.vz||0)*(.4+Math.random()*.8),s:o.s*(.45+Math.random()*.9),q:Math.random()*6.3,w:(Math.random()-.5)*14,l:o.l*(.6+Math.random()*.6),m:0,k:o.k});}if(hat_.length>260)hat_.splice(0,hat_.length-260);}
function buocHieu(dt){var i,h;for(i=hat_.length;i--;){h=hat_[i];h.m+=dt;if(h.m>h.l){hat_.splice(i,1);continue;}h.x+=h.vx*dt;h.y+=h.vy*dt;h.vx*=1-2.2*dt;h.vy*=1-2.2*dt;h.vz-=9.5*V.L.tile*dt;h.z=Math.max(0,h.z+h.vz*dt);if(!h.z&&h.vz<0)h.vz*=-.3;h.q+=h.w*dt;}
  for(i=vong.length;i--;){vong[i].m+=dt;if(vong[i].m>vong[i].l)vong.splice(i,1);}for(i=vet.length;i--;){vet[i].m+=dt;if(vet[i].m>4.5)vet.splice(i,1);}}
function veVet(c){var t=V.L.tile;c.save();c.lineCap="round";c.lineWidth=Math.max(1,t*.028);for(var i=0;i<vet.length;i++){var v=vet[i],a=(1-v.m/4.5)*.5;c.strokeStyle="rgba(255,255,255,"+a.toFixed(3)+")";var ox=v.ngang?0:t*.075,oy=v.ngang?t*.05:0;c.beginPath();c.moveTo(v.x-ox,v.y-oy);c.lineTo(v.X-ox,v.Y-oy);c.moveTo(v.x+ox,v.y+oy);c.lineTo(v.X+ox,v.Y+oy);c.stroke();}c.restore();}
function veVong(c){c.save();for(var i=0;i<vong.length;i++){var v=vong[i],u=v.m/v.l;if(u<0)continue;c.strokeStyle="rgba(214,242,252,"+((1-u)*.8).toFixed(3)+")";c.lineWidth=Math.max(1,V.L.tile*.045*(1-u*.6));c.beginPath();c.ellipse(v.x,v.y,v.r*(.25+u*.75),v.r*(.25+u*.75)*.72,0,0,7);c.stroke();}c.restore();}
function veHat(c){for(var i=0;i<hat_.length;i++){var h=hat_[i],a=1-Math.pow(h.m/h.l,2.2),y=h.y-h.z;c.globalAlpha=a;
    if(h.k==="bang"){c.fillStyle="rgba(8,40,66,.3)";c.beginPath();c.ellipse(h.x+h.z*.35,h.y+h.z*.2,h.s,h.s*.5,0,0,7);c.fill();c.save();c.translate(h.x,y);c.rotate(h.q);c.fillStyle="#e9f8fd";c.beginPath();c.moveTo(-h.s,-h.s*.4);c.lineTo(h.s*.5,-h.s*.8);c.lineTo(h.s,h.s*.5);c.lineTo(-h.s*.4,h.s*.7);c.fill();c.fillStyle="rgba(92,172,200,.75)";c.beginPath();c.moveTo(h.s,h.s*.5);c.lineTo(-h.s*.4,h.s*.7);c.lineTo(-h.s*.1,h.s*.1);c.fill();c.restore();}
    else{c.fillStyle=h.k==="nuoc"?"#c9ecf7":h.k==="vang"?"#ffd766":"#ffffff";c.beginPath();c.ellipse(h.x,y,h.s,h.s*(h.k==="nuoc"?1.5:1),0,0,7);c.fill();}}c.globalAlpha=1;}

root.TBVe={V:V,anh:anh,hinh:hinh,px:px,va:va,vun:vun,buocHieu:buocHieu,veVet:veVet,veVong:veVong,veHat:veHat,veVat:veVat,vong:vong,vet:vet,hat:hat_,
  xoa:function(){hat_.length=vong.length=vet.length=0;},
  khi:function(f){if(san_sang)f();else cho.push(f);},san:function(){return san_sang;},
  dung:function(o){V.W=o.W;V.H=o.H;V.dpr=o.dpr;V.L=o.L;V.g=o.g;V.R=o.g.length;V.C=o.g[0].length;V.hat=o.hat;V.dem=o.dem;dungNen();dungSan();}};
})(window);
