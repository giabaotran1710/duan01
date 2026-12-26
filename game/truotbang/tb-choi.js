/* Trượt băng: vòng chơi, điều khiển, âm thanh, giao diện. Luật ở tb-luat.js, màn ở tb-man.js, hình ở tb-ve.js. */
(function(){
"use strict";
var $=function(i){return document.getElementById(i);},cv=$("gameCanvas"),ctx=cv.getContext("2d"),VE=TBVe,LU=TBLuat;
var modal=$("modal"),devBtn=$("devBtn"),devHint=$("devHint"),nutDem=$("hardNightBtn");
var nhe=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- âm thanh ---------- */
var bgm=new WebAudioEl("../audio/noelsound.mp3");bgm.loop=true;var tat=false,ac=null,on=null;
function moTieng(){if(bgm.paused&&!tat)bgm.play().catch(function(){});
  if(!ac){try{var A=window.AudioContext||window.webkitAudioContext;ac=new A();on=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);var d=on.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;}catch(e){ac=null;}}}
document.addEventListener("pointerdown",moTieng,{once:true});document.addEventListener("keydown",moTieng,{once:true});
if(window.SFX)SFX.gate(function(){return !tat;});
function sfx(t,o){if(window.SFX)SFX.play(t,o);}
/* tiếng băng rạn: vài tiếng tách sắc, một tiếng vang trầm chạy dài như mặt hồ thật */
function ran(manh){if(tat||!ac||document.hidden)return;if(ac.state==="suspended")ac.resume();var t0=ac.currentTime,i;
  for(i=0;i<(manh?11:6);i++){var t=t0+(manh?.16:.11)*Math.pow(Math.random(),1.6),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=on;f.type="bandpass";f.frequency.value=1500+Math.random()*3800;f.Q.value=4+Math.random()*7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((manh?.42:.28)*(.4+Math.random()*.6),t+.001);g.gain.exponentialRampToValueAtTime(.0008,t+.02+Math.random()*.05);s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t,Math.random()*.8,.1);}
  var o=ac.createOscillator(),h=ac.createGain();o.type="sine";o.frequency.setValueAtTime(manh?330:620,t0);o.frequency.exponentialRampToValueAtTime(manh?70:170,t0+.26);h.gain.setValueAtTime(manh?.13:.05,t0);h.gain.exponentialRampToValueAtTime(.0006,t0+.32);o.connect(h);h.connect(ac.destination);o.start(t0);o.stop(t0+.34);}
function nutTieng(){$("audioBtn").querySelector("use").setAttribute("href",tat?"#i-tat":"#i-loa");$("audioBtn").setAttribute("aria-pressed",tat?"false":"true");}
$("audioBtn").addEventListener("click",function(e){e.preventDefault();e.stopPropagation();tat=!tat;if(tat)bgm.pause();else bgm.play().catch(function(){});nutTieng();});nutTieng();
function rung(p){if(navigator.vibrate)navigator.vibrate(p);}

/* ---------- trạng thái ---------- */
var W=0,H=0,dpr=1,L={x:0,y:0,w:0,h:0,tile:40},man=1,dem=false,goc=[],hatMan=1,g=[],R=0,C=0;
var ng={r:0,c:0},P={x:0,y:0},huong={dx:0,dy:1},hang=[],ket="",dang=false,thang=false,roi=null,buoc=0,cho=0,nhip=0,phanh=0,tuTe=0,gio=0,truoc=0;
var dev=false,devMo=false,devGiai=[],hoi=false,boVuot=0,focusCu=null,tuyetRoi=[],bui=[];

/* ---------- chọn màn: mỗi bậc khó một kho, không lặp cho tới khi hết ---------- */
function layMan(){var ten=dem?"dem":"ngay",kho=TB_MAN[ten],b=Math.min(man,kho.length)-1,q=kho[b],k="truotbang_da_gap",s={},da;
  try{s=JSON.parse(localStorage.getItem(k))||{};}catch(e){}da=Array.isArray(s[ten+b])?s[ten+b]:[];if(da.length>=q.length)da=[];
  var con=[];for(var i=0;i<q.length;i++)if(da.indexOf(i)<0)con.push(i);var j=con[Math.random()*con.length|0];da.push(j);s[ten+b]=da;try{localStorage.setItem(k,JSON.stringify(s));}catch(e){}
  var raw=LU.mo(q[j],Math.random()<.5,Math.random()<.5);
  // màn hình nằm ngang thì xoay bàn cho ô to hơn (luật đối xứng nên lời giải không đổi)
  if(W>H*1.3&&raw.length>raw[0].length){var o=[];for(var c=0;c<raw[0].length;c++){var d="";for(var r=0;r<raw.length;r++)d+=raw[r][c];o.push(d);}raw=o;}
  return raw;}

function tinhKho(){
  var ngang=W>H*1.3,trai=ngang?222:0,tren=ngang?10:(H<670?128:158),duoi=ngang?10:(H<670?92:102),n=C-2,m=R-2,le=.78;
  var a=(W-trai)/(n+le),b=(H-tren-duoi)/(m+le);L.tile=Math.max(18,Math.min(a,b,66));L.w=n*L.tile;L.h=m*L.tile;L.x=trai+(W-trai-L.w)/2;
  var du=H-tren-duoi-L.h-le*L.tile;L.y=ngang?(H-L.h)/2:tren+le/2*L.tile+Math.max(0,du)*.5;}
function doiCo(){W=innerWidth;H=innerHeight;var d=Math.min(2,Math.max(1,window.devicePixelRatio||1));dpr=Math.min(d,Math.sqrt(2.6e6/(W*H)));dpr=Math.max(.8,dpr);
  cv.width=Math.ceil(W*dpr);cv.height=Math.ceil(H*dpr);cv.style.width=W+"px";cv.style.height=H+"px";taoTuyet();if(g.length){var u=L.tile,ox=(P.x-L.x)/u,oy=(P.y-L.y)/u;tinhKho();P={x:L.x+ox*L.tile,y:L.y+oy*L.tile};VE.xoa();if(roi){roi.x=P.x;roi.y=P.y;}dungCanh();}}
function dungCanh(){VE.dung({W:W,H:H,dpr:dpr,L:L,g:g,hat:hatMan,dem:dem});taoToi();}
function manMoi(){goc=layMan();hatMan=1+(Math.random()*1e6|0);nap();}
function nap(){R=goc.length;C=goc[0].length;g=goc.map(function(s,r){return s.split("").map(function(o,c){if(o==="P"){ng={r:r,c:c};return ".";}return o;});});
  buoc=0;hang=[];dang=thang=false;roi=null;cho=0;tuTe=0;huong={dx:0,dy:1};VE.xoa();tinhKho();P={x:L.x+(ng.c-.5)*L.tile,y:L.y+(ng.r-.5)*L.tile};modal.classList.remove("active");$("roiBang").classList.remove("hien");
  VE.khi(function(){dungCanh();});noi("Màn "+man+". Trượt tới lá cờ, tránh các hố nước.");capNhat();chiDuong();}
function capNhat(){$("levelText").textContent="Màn "+man;$("movesText").textContent=buoc;nutDem.classList.toggle("active",dem);$("modeLabel").textContent=dem?"Đêm · khó":"Ngày · dễ";nutDem.querySelector(".sw-knob use").setAttribute("href",dem?"#i-trang":"#i-troi");document.body.classList.toggle("night-mode",dem);}
function noi(t){var e=$("liveMsg");e.textContent="";setTimeout(function(){e.textContent=t;},30);}

/* ---------- trượt ---------- */
function truot(dx,dy){
  if(dang||thang||roi||cho>0||hoi||modal.classList.contains("active")||!VE.san())return;
  var t=LU.truot(g,ng.r,ng.c,dx,dy);
  if(t.ket==="chan"){huong={dx:dx,dy:dy};sfx("bump");if(!nhe)document.body.animate([{transform:"translateX(0)"},{transform:"translateX(-4px)"},{transform:"translateX(4px)"},{transform:"translateX(0)"}],{duration:160});rung(30);noi("Hướng đó bị chặn.");return;}
  buoc++;capNhat();huong={dx:dx,dy:dy};hang=t.buoc;ket=t.ket;dang=true;nhip=0;tuTe=0;devHint.classList.add("hidden");
  sfx("whoosh",{pitch:.9+Math.min(hang.length,8)*.04});rung(10);
  VE.vun(P.x-dx*L.tile*.15,P.y+L.tile*.2,5,{goc:Math.atan2(-dy,-dx),toe:1.1,v:L.tile*2.4,vz:L.tile*1.1,rong:L.tile*.2,s:L.tile*.04,l:.4,k:"tuyet"});
  VE.vet.push({x:P.x,y:P.y+L.tile*.2,X:P.x,Y:P.y+L.tile*.2,ngang:!!dx,m:0});if(VE.vet.length>14)VE.vet.shift();}
function doiO(b,sau){if(g[b.r][b.c]===sau)return;g[b.r][b.c]=sau;VE.va(b.r,b.c);var p=VE.px(b.r,b.c),t=L.tile;
  if(sau==="N"){ran(false);VE.vun(p.x,p.y,8,{v:t*1.6,vz:t*1.9,rong:t*.5,s:t*.05,l:.5,k:"bang"});rung(14);}
  else{ran(true);sfx("splash",{vol:.35,pitch:1.25});VE.vun(p.x,p.y,15,{v:t*2.1,vz:t*2.6,rong:t*.6,s:t*.075,l:.65,k:"bang"});VE.vun(p.x,p.y,10,{v:t*1.4,vz:t*3,rong:t*.4,s:t*.035,l:.6,k:"nuoc"});VE.vong.push({x:p.x,y:p.y,r:t*.42,l:.7,m:0},{x:p.x,y:p.y,r:t*.42,l:.9,m:-.2});rung(24);}}
function di(dt){
  if(!hang.length){dang=false;return;}
  var b=hang[0],p=VE.px(b.r,b.c),dx=p.x-P.x,dy=p.y-P.y,d=Math.hypot(dx,dy),s=Math.max(330,L.tile*7.6)*dt,v=VE.vet[VE.vet.length-1];
  if(d>s){P.x+=dx/d*s;P.y+=dy/d*s;if(v){v.X=P.x;v.Y=P.y+L.tile*.2;v.m=0;}return;}
  P={x:p.x,y:p.y};if(v){v.X=P.x;v.Y=P.y+L.tile*.2;}ng={r:b.r,c:b.c};hang.shift();
  if(di.truoc){doiO(di.truoc,"H");di.truoc=null;} // ô vừa lướt qua lần hai vỡ ngay sau lưng
  if(b.truoc==="H"){dang=false;rot();return;}
  if(b.truoc==="T")doiO(b,"N");else if(b.truoc==="N"){if(hang.length)di.truoc=b;else{dang=false;doiO(b,"H");rot();return;}}
  if(!hang.length){dang=false;if(ket==="thang"){xong();return;}
    phanh=.26;sfx("bump",{pitch:.8});VE.vun(P.x+huong.dx*L.tile*.2,P.y+L.tile*.2+huong.dy*L.tile*.1,11,{goc:Math.atan2(huong.dy,huong.dx),toe:1.9,v:L.tile*3,vz:L.tile*1.8,rong:L.tile*.25,s:L.tile*.045,l:.45,k:"tuyet"});noi("Đã dừng. Bước "+buoc+".");chiDuong();}}
function rot(){roi={x:P.x,y:P.y,m:0};sfx("splash",{vol:1});rung([60,40,110]);noi("Băng vỡ, bạn rơi xuống hồ. Làm lại màn này.");var t=L.tile;setTimeout(function(){if(!roi)return;VE.vun(roi.x,roi.y+t*.1,26,{v:t*1.9,vz:t*4.6,rong:t*.35,s:t*.05,l:.8,k:"nuoc"});for(var i=0;i<4;i++)VE.vong.push({x:roi.x,y:roi.y+t*.05,r:t*.46,l:1,m:-i*.22});},110);}
function xong(){thang=true;sfx("win");rung([70,40,90]);chiDuong();VE.vun(P.x,P.y,26,{v:L.tile*3.4,vz:L.tile*5,rong:L.tile*.3,s:L.tile*.06,l:1.2,k:"vang"});VE.vun(P.x,P.y,18,{v:L.tile*2.6,vz:L.tile*4,rong:L.tile*.3,s:L.tile*.05,l:1.1,k:"tuyet"});
  $("winText").textContent="Bạn đã hoàn thành Màn "+man+" trong "+buoc+" bước.";setTimeout(function(){if(!thang)return;modal.classList.add("active");noi("Bạn đã thắng Màn "+man+" sau "+buoc+" bước.");focusCu=document.activeElement;$("modalNext").focus();},520);}
function lamLai(){boVuot=performance.now()+450;di.truoc=null;nap();}
function chuyen(f){if(window.sceneTransition)window.sceneTransition(f);else f();}
function hoiLai(){if(hoi||roi)return;hoi=true;vuot=null;var ok=confirm("Bạn có chắc muốn chơi lại màn này không?");hoi=false;boVuot=performance.now()+700;if(ok){dang=false;hang=[];chuyen(lamLai);}}
function doiCheDo(){if(hoi)return;vuot=null;hoi=true;var ok=confirm(dem?"Tắt Chế độ khó - Ban đêm và sinh màn mới?":"Bật Chế độ khó - Ban đêm? Màn hiện tại sẽ được đổi sang màn mới.");hoi=false;boVuot=performance.now()+700;if(!ok)return;dem=!dem;man=1;di.truoc=null;manMoi();}

/* ---------- chỉ đường (chỉ tài khoản quản trị) ---------- */
function chiDuong(){devBtn.classList.toggle("active",dev);devBtn.textContent="Chỉ đường: "+(dev?"bật":"tắt");if(!dev||thang||roi){devGiai=[];devHint.classList.add("hidden");return;}
  devGiai=LU.giai(g,ng.r,ng.c)||[];devHint.classList.remove("hidden");var d=LU.HUONG[devGiai[0]];
  devHint.innerHTML=d?'<span class="dev-arrow">'+d.arrow+'</span><span class="dev-text">Đi '+d.name+' · Còn '+devGiai.length+' bước</span>':'<span class="dev-arrow">!</span><span class="dev-text">Hết đường từ vị trí này</span>';}
devBtn.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();if(!devMo){var p=prompt("Nhập mật khẩu Developed Mode:");if(p!=="2417"){alert("Sai mật khẩu.");return;}devMo=true;}dev=!dev;chiDuong();});

/* ---------- vẽ mỗi khung ---------- */
function taoTuyet(){tuyetRoi=[];var i,n=Math.min(60,W*H/13000|0);for(i=0;i<n;i++)tuyetRoi.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.7+.6,s:Math.random()*24+12,d:Math.random()*16+3,p:Math.random()*6.3});bui=[];for(i=0;i<4;i++)bui.push({x:Math.random()*W,y:Math.random()*H,w:W*(.35+Math.random()*.3),h:14+Math.random()*20,v:26+Math.random()*30,a:.10+Math.random()*.10});}
var toi=document.createElement("canvas");
function taoToi(){ // tấm bóng đêm: tầm nhìn quanh nhân vật giữ y như bản cũ
  var q=.25,far=Math.max(W,H)*.34,S=Math.ceil(far*2*q),c;toi.width=toi.height=S;c=toi.getContext("2d");var a=c.createRadialGradient(S/2,S/2,L.tile*.38*q,S/2,S/2,S/2);
  a.addColorStop(0,"rgba(2,8,28,.06)");a.addColorStop(.16,"rgba(2,8,28,.26)");a.addColorStop(.34,"rgba(2,8,28,.70)");a.addColorStop(.62,"rgba(0,3,16,.91)");a.addColorStop(1,"rgba(0,1,8,.985)");c.fillStyle=a;c.fillRect(0,0,S,S);toi.far=far;}
function veDem(){var f=toi.far,x=P.x-f,y=P.y-f,c=ctx;c.save();c.fillStyle="rgba(0,1,8,.985)";
  if(y>0)c.fillRect(0,0,W,y+1);if(y+2*f<H)c.fillRect(0,y+2*f-1,W,H);if(x>0)c.fillRect(0,y,x+1,2*f);if(x+2*f<W)c.fillRect(x+2*f-1,y,W,2*f);c.drawImage(toi,x,y,2*f,2*f);
  var r=L.tile*2.1,a=c.createRadialGradient(P.x,P.y,0,P.x,P.y,r);a.addColorStop(0,"rgba(255,206,132,.22)");a.addColorStop(1,"rgba(255,190,110,0)");c.globalCompositeOperation="lighter";c.fillStyle=a;c.fillRect(P.x-r,P.y-r,2*r,2*r);c.restore();}
function dangNguoi(){if(roi)return "roi";if(dang)return (nhip%.62)<.31?"luotA":"luotB";if(phanh>0)return "phanh";if(thang)return "roi";return "dung";}
function veNguoi(){var t=L.tile,h=huong.dx?"ngang":huong.dy<0?"sau":"truoc",lat=huong.dx<0,ten="ng-"+h+"-"+dangNguoi(),k=.98,y=P.y+t*.24,nho=dang||phanh>0?0:Math.sin(gio*2.2)*t*.008;
  if(roi){var u=roi.m;if(u<.42){var s=Math.min(1,u/.42);ctx.save();ctx.beginPath();ctx.rect(P.x-t*1.5,P.y-t*2.2,t*3,t*2.42);ctx.clip();VE.hinh(ctx,ten,P.x,y+s*s*t*1.25,t,k,lat);ctx.restore();}
    else{var n=Math.min(1,(u-.42)/.3);VE.hinh(ctx,"mu",P.x+Math.sin(gio*1.7)*t*.03,P.y+t*(.16-.10*n)+Math.sin(gio*3.1)*t*.025,t,.95,false,n);}return;}
  // ảnh phản chiếu mờ trên băng
  var a=TB_ANH[ten];ctx.save();ctx.translate(P.x,y+t*.02);ctx.scale(1,-.62);ctx.beginPath();ctx.rect(-t*.52,-t*1.5,t*1.04,t*1.5);ctx.clip();VE.hinh(ctx,ten,0,0,t,k,lat,.17);ctx.restore();
  VE.hinh(ctx,ten,P.x,y+nho-(thang?Math.abs(Math.sin(gio*7))*t*.16:0),t,k,lat);}
function ve(){var c=ctx,r,k,t=L.tile,x;c.setTransform(1,0,0,1,0,0);if(!VE.san()){c.fillStyle="#dfeaf7";c.fillRect(0,0,cv.width,cv.height);return;}
  c.drawImage(VE.V.san,0,0);c.setTransform(dpr,0,0,dpr,0,0);
  // nước trong hố lấp loáng
  c.save();c.lineCap="round";for(r=1;r<R-1;r++)for(k=1;k<C-1;k++)if(g[r][k]==="H"){var p=VE.px(r,k),q=gio*1.1+r*1.7+k*2.3;for(x=0;x<2;x++){var s=Math.sin(q+x*2.4);c.strokeStyle="rgba(170,226,244,"+(.10+.22*Math.max(0,s)).toFixed(3)+")";c.lineWidth=Math.max(1,t*.03);c.beginPath();c.ellipse(p.x+Math.cos(q*.5+x)*t*.07,p.y+t*(.02+.13*x),t*(.10+.05*s),t*.03,0,.2,2.9);c.stroke();}}c.restore();
  VE.veVet(c);VE.veVong(c);
  if(dev&&!dang&&devGiai.length){var d=LU.HUONG[devGiai[0]],e=VE.px(ng.r+d.dy,ng.c+d.dx);c.fillStyle="rgba(255,214,102,.95)";c.beginPath();c.arc(e.x,e.y,t*.3,0,7);c.fill();c.fillStyle="#06384c";c.font="900 "+t*.34+"px Arial";c.textAlign="center";c.textBaseline="middle";c.fillText(d.arrow,e.x,e.y+1);}
  var co=-1,cc=0;for(r=1;r<R-1;r++)for(k=1;k<C-1;k++)if(g[r][k]==="E"){co=r;cc=k;}
  function veCo(){var p=VE.px(co,cc),w=.5+.5*Math.sin(gio*2.6);c.save();c.translate(p.x,p.y+t*.1);c.scale(1,.8);var rr=t*(.62+.10*w),gg=c.createRadialGradient(0,0,0,0,0,rr);gg.addColorStop(0,"rgba(255,244,214,.75)");gg.addColorStop(.5,"rgba(255,214,120,"+(.28+.2*w).toFixed(3)+")");gg.addColorStop(1,"rgba(255,206,110,0)");c.fillStyle=gg;c.fillRect(-rr,-rr,2*rr,2*rr);c.restore();VE.hinh(c,"co"+((gio*11|0)%8),p.x-t*.02,p.y+t*.16,t,.92);}
  var hr=(P.y-L.y)/t+.5;if(co<=hr)veCo();veNguoi();if(co>hr)veCo();
  // đá, thông ở hàng ngay dưới che chân người cho đúng gần xa
  if(!roi){var a=Math.floor(hr+.35)+1,b=Math.round((P.x-L.x)/t+.5);for(k=b-1;k<=b+1;k++)if(a<R-1&&P.y+t*.24<VE.px(a,k).y-t*.1)VE.veVat(c,a,k);}
  VE.veHat(c);
  if(!dem){for(x=0;x<bui.length;x++){var u=bui[x],gr=c.createLinearGradient(u.x-u.w/2,0,u.x+u.w/2,0);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.5,"rgba(255,255,255,"+u.a+")");gr.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=gr;c.beginPath();c.ellipse(u.x,u.y+Math.sin(gio*.5+x)*8,u.w/2,u.h/2,-.05,0,7);c.fill();}}
  else veDem();
  c.fillStyle=dem?"rgba(190,215,255,.65)":"rgba(255,255,255,.92)";c.beginPath();for(x=0;x<tuyetRoi.length;x++){var f=tuyetRoi[x];c.moveTo(f.x+f.r,f.y);c.arc(f.x,f.y,f.r,0,7);}c.fill();}
function khung(t){var dt=Math.min(.034,(t-truoc)/1000||0),i;truoc=t;gio+=dt;if(dang){nhip+=dt;di(dt);}if(phanh>0)phanh-=dt;
  if(roi){roi.m+=dt;if(roi.m>.55&&!roi.b){roi.b=1;$("roiBang").style.top=roi.y>H*.34&&roi.y<H*.56?(roi.y+L.tile*2.2)+"px":"";$("roiBang").classList.add("hien");}if(roi.m>1.75&&!roi.x2){roi.x2=1;chuyen(lamLai);}}
  if(!nhe)for(i=0;i<tuyetRoi.length;i++){var f=tuyetRoi[i];f.y+=f.s*dt;f.x+=(f.d+Math.sin(gio+f.p)*8)*dt;if(f.y>H+8){f.y=-8;f.x=Math.random()*W;}if(f.x>W+8)f.x=-8;}
  if(!nhe)for(i=0;i<bui.length;i++){var u=bui[i];u.x+=u.v*dt;if(u.x-u.w/2>W){u.x=-u.w/2;u.y=Math.random()*H;}}
  VE.buocHieu(dt);ve();requestAnimationFrame(khung);}

/* ---------- điều khiển ---------- */
nutDem.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();doiCheDo();});
$("restartBtn").addEventListener("click",function(e){e.preventDefault();e.stopPropagation();hoiLai();});
$("modalRestart").addEventListener("click",function(e){e.preventDefault();e.stopPropagation();hoiLai();});
$("modalNext").addEventListener("click",function(){man++;manMoi();});
new MutationObserver(function(){if(!modal.classList.contains("active")&&focusCu){try{focusCu.focus();}catch(e){}focusCu=null;}}).observe(modal,{attributes:true,attributeFilter:["class"]});
modal.addEventListener("keydown",function(e){if(e.key!=="Tab")return;var o=[$("modalRestart"),$("modalNext")],i=o.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();o[1].focus();}else if(!e.shiftKey&&i===1){e.preventDefault();o[0].focus();}});
addEventListener("keydown",function(e){if(e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key.toLowerCase(),d={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];if(d){if(/^arrow/.test(k))e.preventDefault();truot(d[0],d[1]);}else if(k==="r")hoiLai();});
var vuot=null;
cv.addEventListener("pointerdown",function(e){if(performance.now()<boVuot||hoi||dang||thang||roi)return;e.preventDefault();vuot={x:e.clientX,y:e.clientY};if(cv.setPointerCapture)try{cv.setPointerCapture(e.pointerId);}catch(_){}} ,{passive:false});
cv.addEventListener("pointerup",function(e){if(!vuot||hoi||performance.now()<boVuot)return;e.preventDefault();var x=e.clientX-vuot.x,y=e.clientY-vuot.y;vuot=null;if(Math.hypot(x,y)<30)return;if(Math.abs(x)>Math.abs(y))truot(x>0?1:-1,0);else truot(0,y>0?1:-1);},{passive:false});
cv.addEventListener("pointercancel",function(){vuot=null;});
addEventListener("resize",doiCo);
VE.khi(function(){[["mong","mong1"],["nut","nut2"],["ho","ho_nuoc1"]].forEach(function(q){var e=document.querySelector(".o-"+q[0]),a=TB_ANH[q[1]],k,i=document.createElement("canvas");if(!e)return;i.width=i.height=78;k=i.getContext("2d");k.imageSmoothingQuality="high";k.drawImage(VE.anh.vat,a[0],a[1],a[2],a[3],0,0,78,78);e.style.background="url("+i.toDataURL()+") 0 0/100% 100%";});});
doiCo();manMoi();requestAnimationFrame(khung);
/* cho bài thử tự động */
if(/[?&]thu\b/.test(location.search))window.TBThu={xem:function(){return {g:g.map(function(r){return r.join("");}),r:ng.r,c:ng.c,ket:ket,dang:dang,thang:thang,roi:!!roi,buoc:buoc,man:man,dem:dem,tile:L.tile,san:VE.san()};},giai:function(){return LU.giai(g,ng.r,ng.c);},truot:truot};
})();
