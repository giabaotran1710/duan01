"use strict";
/* ===== CONFIG ===== */
const CFG={SHUFFLE_FACTOR:30,REVEAL_MS:1500,PICS:15,KEY:'ghepTranh.best.'};
/* thứ tự trùng NAMES; ảnh ở gheptranh/tranh/<mã>.webp, vẽ bằng tool/gheptranh/ */
const KEYS=['ho','pho','bien','samac','vutru','nongtrai','ruong','denlong','damsen','vinh','meo','cauvong','khinhkhi','haidang','canhcut'];
const NAMES=['Hồ trên núi','Thành phố đêm','Đáy đại dương','Sa mạc hoàng hôn','Vũ trụ','Nông trại','Ruộng bậc thang','Phố đèn lồng','Đầm sen','Vịnh đá vôi','Mèo bên cửa sổ','Cầu vồng','Khinh khí cầu','Hải đăng','Cánh cụt và cực quang'];

/* ===== STATE (single source of truth) ===== */
const S={n:4,grid:[],er:0,ec:0,moves:0,elapsed:0,last:0,status:'ready',pic:Math.floor(Math.random()*CFG.PICS),tiles:[]};
let winTimer=0;

const $=s=>document.querySelector(s);
const board=$('#board'),modal=$('#modal');

/* ===== STORAGE ===== */
function loadBest(n){try{const v=JSON.parse(localStorage.getItem(CFG.KEY+n));if(v&&v.moves>0&&v.time>0)return v}catch(e){}return null}
function saveBest(n,v){try{localStorage.setItem(CFG.KEY+n,JSON.stringify(v))}catch(e){}}

/* ===== PHÒNG TRANH: mỗi bức một phòng, màu ở gheptranh.css (.p-<mã>) ===== */
const TU=new URL('gheptranh/tranh/',location.href).href;
/* hoạ tiết giấy dán tường, ô lặp 112 */
const HOA = {
  ho: '<path d="M30 12 48 44H38L52 66H34V78H26V66H8L22 44H12Z"/><path d="M86 68 104 100H94L108 122H64L78 100H68Z"/>',
  khinhkhi: '<path d="M14 46a12 12 0 0 1 4-23a17 17 0 0 1 32 2a11 11 0 0 1 0 21ZM70 102a12 12 0 0 1 4-23a17 17 0 0 1 32 2a11 11 0 0 1-2 21Z"/>',
  bien: '<path d="M0 30Q14 14 28 30T56 30T84 30T112 30V40Q98 24 84 40T56 40T28 40T0 40ZM0 86Q14 70 28 86T56 86T84 86T112 86V96Q98 80 84 96T56 96T28 96T0 96Z"/>',
  pho: '<path d="M30 8Q30 28 50 28Q30 28 30 48Q30 28 10 28Q30 28 30 8ZM86 66Q86 84 104 84Q86 84 86 102Q86 84 68 84Q86 84 86 66Z"/><circle cx="86" cy="24" r="4"/><circle cx="28" cy="84" r="4"/>',
  meo: '<path d="M28 34c10 0 16 8 14 15c-3 7-9 3-14 3s-11 4-14-3c-2-7 4-15 14-15Z"/><circle cx="11" cy="32" r="5"/><circle cx="21" cy="22" r="6"/><circle cx="35" cy="22" r="6"/><circle cx="45" cy="32" r="5"/><path d="M84 90c10 0 16 8 14 15c-3 7-9 3-14 3s-11 4-14-3c-2-7 4-15 14-15Z"/><circle cx="67" cy="88" r="5"/><circle cx="77" cy="78" r="6"/><circle cx="91" cy="78" r="6"/><circle cx="101" cy="88" r="5"/>',
  canhcut: [[28, 28], [84, 84]].map(([x, y]) => [0, 60, 120].map(a => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-2.6" y="-20" width="5.2" height="40" rx="2.6"/><path d="M-9-17 0-8 9-17 6-20 0-14-6-20ZM-9 17 0 8 9 17 6 20 0 14-6 20Z"/></g>`).join('')).join(''),
  samac: '<path d="M24 60V34a5 5 0 0 1 10 0V42H38V32a4 4 0 0 1 8 0V44a6 6 0 0 1-6 6H34V60ZM24 48H18a6 6 0 0 1-6-6V38a4 4 0 0 1 8 0V41H24Z"/><path d="M66 104a20 20 0 0 1 40 0ZM84 80V72h4v8ZM70 86l-6-6 3-3 6 6ZM102 86l6-6-3-3-6 6Z"/>',
  vutru: '<circle cx="32" cy="32" r="13"/><path d="M8 42Q2 36 16 30L18 34Q12 38 14 40Q24 42 38 34T51 23Q49 21 45 22L43 19Q56 16 56 22Q54 32 38 40T8 42Z"/><path d="M84 70Q84 86 100 86Q84 86 84 102Q84 86 68 86Q84 86 84 70ZM88 18Q88 26 96 26Q88 26 88 34Q88 26 80 26Q88 26 88 18Z"/><circle cx="26" cy="86" r="4"/>',
  nongtrai: [[28,28,1],[84,84,1],[84,28,.5],[28,84,.5]].map(([x,y,s])=>[0,45,90,135].map(a=>`<ellipse rx="5" ry="19" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`).join('')).join(''),
  ruong: [[0,56],[112,56],[56,112],[56,0]].map(([x,y])=>`<path d="M${x-54} ${y}a54 54 0 0 1 108 0h-9a45 45 0 0 0-90 0ZM${x-34} ${y}a34 34 0 0 1 68 0h-9a25 25 0 0 0-50 0ZM${x-14} ${y}a14 14 0 0 1 28 0Z"/>`).join(''),
  denlong: '<path d="M26 8h4v8h8v4c10 4 12 20 0 26v4h-8v12h-4V50h-8v-4c-12-6-10-22 0-26v-4h8ZM82 64h4v8h8v4c10 4 12 20 0 26v4h-8v6h-4v-6h-8v-4c-12-6-10-22 0-26v-4h8ZM82 0h4v6h-4Z"/>',
  damsen: [[28,46],[84,102]].map(([x,y])=>[-70,-36,0,36,70].map(a=>`<path d="M0 0C-9-10-8-24 0-32C8-24 9-10 0 0Z" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')).join(''),
  vinh: '<path d="M30 14 48 42H30ZM26 20V42H14ZM10 46H50L44 54H16ZM86 70l18 28H86ZM82 76V98H70ZM66 102h40l-6 8H72Z"/>',
  cauvong: '<path d="M6 46a22 22 0 0 1 44 0H42a14 14 0 0 0-28 0ZM20 46a8 8 0 0 1 16 0ZM62 102a22 22 0 0 1 44 0H98a14 14 0 0 0-28 0ZM76 102a8 8 0 0 1 16 0Z"/><path d="M84 22q8 11 0 15q-8-4 0-15ZM28 78q8 11 0 15q-8-4 0-15Z"/>',
  haidang: [[28,28],[84,84]].map(([x,y])=>`<path d="M0-24a7 7 0 0 1 3 13V-6H11V0H3V15Q13 13 15 5L10 6 18-4 23 8 19 6Q15 21 0 23Q-15 21-19 6L-23 8-18-4-10 6-15 5Q-13 13-3 15V0H-11V-6H-3V-11a7 7 0 0 1 3-13Z" transform="translate(${x} ${y})"/>`).join(''),
};
/* khung tranh: nẹp vát góc, hoa góc, đèn soi */
const goc = '<path d="M1 1H12.4Q7.6 3 7.2 7.2Q3 7.6 1 12.4Z" fill="var(--kh3)" stroke="var(--kh)" stroke-width=".7" stroke-linejoin="round"/><circle cx="3.9" cy="3.9" r="1.4" fill="var(--nut)" stroke="var(--kh)" stroke-width=".6"/>';
$('#khung').insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M3 4H103V104H3Z" fill="var(--bong)"/><rect width="100" height="100" rx="1.6" fill="var(--muc)"/><rect x=".8" y=".8" width="98.4" height="98.4" rx="1" fill="var(--kh1)"/><path d="M99.2 .8V99.2L95 95V5Z" fill="var(--kh2)"/><path d="M.8 99.2H99.2L95 95H5Z" fill="var(--kh2)"/><path d="M.8 .8H99.2L98.1 1.9H1.9V98.1L.8 99.2Z" fill="var(--kh3)"/><rect x="2.9" y="2.9" width="94.2" height="94.2" fill="none" stroke="var(--kh)" stroke-width=".5" opacity=".5"/><rect x="4.8" y="4.8" width="90.4" height="90.4" fill="var(--kh)"/><rect x="5.3" y="5.3" width="89.4" height="89.4" fill="#fff6e2"/><path d="M5.3 5.3H94.7L93.6 6.4H6.4V93.6L5.3 94.7Z" fill="#d9c4a0"/>${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 50 50)">${goc}</g>`).join('')}
<path d="M50 .4V-3.6" stroke="var(--muc)" stroke-width="2.6"/><rect x="35" y="-6.4" width="30" height="4.4" rx="2.2" fill="var(--nut)" stroke="var(--muc)" stroke-width=".8"/><path d="M37.4-5.2H60" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".7"/><rect x="38" y="-2" width="24" height="1.2" rx=".6" fill="#fff2b0"/></svg>`);
const N=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
$('#bShuffle').insertAdjacentHTML('afterbegin', N('<path d="M3 7h4l9 10h5M3 17h4l2.6-2.9M13.4 9.9 16 7h5M18.4 4.2 21.2 7l-2.8 2.8M18.4 14.2l2.8 2.8-2.8 2.8"/>'));
$('#bPic').insertAdjacentHTML('afterbegin', N('<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="m5 16 4.4-4.6 3.4 3.4 2.4-2.2 4 3.8"/><circle cx="15.6" cy="9" r="1"/>'));
/* chậu cây và ghế để màu vẽ, chỉ hiện ở màn hình rộng */
$('#cay').innerHTML = `<ellipse cx="88" cy="222" rx="62" ry="8" fill="#000" opacity=".25"/>` + [[-150, 74], [-118, 100], [-88, 112], [-58, 98], [-28, 72]].map(([a, l]) => `<g transform="translate(85 142) rotate(${a})"><path d="M0 0H${l * .5}" stroke="#1d5c3a" stroke-width="6"/><path d="M${l * .24} 0C${l * .4} ${-l * .4} ${l} ${-l * .34} ${l * 1.18} 0C${l} ${l * .34} ${l * .4} ${l * .4} ${l * .24} 0Z" fill="#2f9a55" stroke="#17402b" stroke-width="5" stroke-linejoin="round"/><path d="M${l * .3} -2C${l * .44} ${-l * .32} ${l * .96} ${-l * .28} ${l * 1.1} -2Z" fill="#63c96f"/><path d="M${l * .3} 0H${l * 1.04}M${l * .56} 0l${l * .14} ${-l * .15}M${l * .56} 0l${l * .14} ${l * .15}M${l * .78} 0l${l * .12} ${-l * .12}M${l * .78} 0l${l * .12} ${l * .12}" stroke="#17402b" stroke-width="2.6" fill="none"/></g>`).join('') + '<path d="M42 150H128L116 222H54Z" fill="#fff6e2" stroke="var(--muc)" stroke-width="6" stroke-linejoin="round"/><path d="M96 153H125L114 219H92Z" fill="#dcc3a0"/><path d="M46 172l10-9 10 9 10-9 10 9 10-9 10 9 10-9 8 8" fill="none" stroke="var(--nut)" stroke-width="6"/><rect x="36" y="138" width="98" height="20" rx="6" fill="#fff6e2" stroke="var(--muc)" stroke-width="6"/>';
$('#ghe').innerHTML = '<ellipse cx="106" cy="222" rx="88" ry="8" fill="#000" opacity=".25"/><path d="M52 122 34 222M158 122l18 100M105 122v92" stroke="var(--muc)" stroke-width="19" stroke-linecap="round"/><path d="M52 122 34 222M158 122l18 100M105 122v92" stroke="#c98550" stroke-width="9" stroke-linecap="round"/><path d="M45 182H165" stroke="var(--muc)" stroke-width="15"/><path d="M45 182H165" stroke="#9c5d35" stroke-width="6"/><rect x="22" y="104" width="168" height="24" rx="9" fill="#d8935a" stroke="var(--muc)" stroke-width="6"/><path d="M32 111H176" stroke="#f6c896" stroke-width="5" stroke-linecap="round"/><path d="M62 60 48 14M76 60V6M90 60l16-42" stroke="var(--muc)" stroke-width="11" stroke-linecap="round"/><path d="M62 60 50 22M76 60V18M90 60l12-32" stroke="#efb27a" stroke-width="4.6"/><path d="M42 20Q38 4 46-4Q58 4 55 16ZM69 12Q68-4 76-12Q84-4 83 12ZM99 24Q100 8 114 4Q118 16 112 29Z" fill="var(--kh1)" stroke="var(--muc)" stroke-width="5" stroke-linejoin="round" transform="translate(0 6)"/><path d="M46 56H106L100 104H52Z" fill="#8fd3ea" stroke="var(--muc)" stroke-width="6" stroke-linejoin="round"/><path d="M50 78H102L99 101H53Z" fill="var(--nut)"/><path d="M57 64l3 30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><g stroke="var(--muc)" stroke-width="5" stroke-linejoin="round"><path d="M122 84h22v20h-22Z" fill="#ff5f5a"/><path d="M152 78h24v26h-24Z" fill="#ffd84d"/><path d="M119 76h28v9h-28ZM149 70h30v9h-30Z" fill="#fff6e2"/></g>';
function setPic(){
  const k=KEYS[S.pic],root=document.documentElement.style;
  document.body.className='p-'+k;
  root.setProperty('--nho',`url("${TU+k}-nho.webp")`);   // bản nhỏ hiện trước trong lúc tải bản lớn
  root.setProperty('--anh',`url("${TU+k}.webp")`);
  $('#hoa-tiet').innerHTML=`<g fill="currentColor">${HOA[k]}</g>`;
  $('#picName').textContent=NAMES[S.pic]||'';
}
addEventListener('load',()=>KEYS.forEach(k=>{new Image().src=TU+k+'-nho.webp'}));

/* ===== BOARD ===== */
const LAST=()=>S.n*S.n-1;
function build(){
  const n=S.n;board.innerHTML='';board.style.setProperty('--n',n);S.tiles=[];
  for(let id=0;id<n*n;id++){
    const t=document.createElement('div');t.className='t';
    t.style.setProperty('--d',id%n+Math.floor(id/n));
    t.innerHTML=`<u style="background-position:${(id%n)/(n-1)*100}% ${Math.floor(id/n)/(n-1)*100}%"></u><b>${id+1}</b>`;board.appendChild(t);S.tiles[id]=t;
  }
  S.tiles[LAST()].classList.add('miss');
  const pv=document.createElement('div');pv.id='pv';board.appendChild(pv);
}
function place(){
  const n=S.n;
  S.grid.forEach((id,idx)=>{const t=S.tiles[id].style;t.setProperty('--c',idx%n);t.setProperty('--r',Math.floor(idx/n))});
}
function isSolved(){return S.grid.every((id,i)=>id===i)}
function shuffle(){
  const n=S.n;
  do{
    S.grid=[...Array(n*n).keys()];S.er=S.ec=n-1;let prev=-1;
    for(let k=0;k<n*n*CFG.SHUFFLE_FACTOR;k++){
      const e=S.er*n+S.ec,opts=[];
      if(S.er>0)opts.push(e-n);if(S.er<n-1)opts.push(e+n);if(S.ec>0)opts.push(e-1);if(S.ec<n-1)opts.push(e+1);
      const cand=opts.filter(o=>o!==prev),to=cand[Math.floor(Math.random()*cand.length)];
      [S.grid[e],S.grid[to]]=[S.grid[to],S.grid[e]];prev=e;S.er=Math.floor(to/n);S.ec=to%n;
    }
  }while(isSolved());
}

/* ===== GAMEPLAY ===== */
function moveTile(r,c){
  if(S.status!=='ready'&&S.status!=='playing')return false;
  const n=S.n;
  if(r<0||c<0||r>=n||c>=n||(r===S.er&&c===S.ec)||(r!==S.er&&c!==S.ec))return false;
  if(S.status==='ready'){S.status='playing';S.last=performance.now()}
  const before=S.grid.slice();
  const sr=Math.sign(r-S.er),sc=Math.sign(c-S.ec);
  while(S.er!==r||S.ec!==c){
    const nr=S.er+sr,nc=S.ec+sc,a=S.er*n+S.ec,b=nr*n+nc;
    [S.grid[a],S.grid[b]]=[S.grid[b],S.grid[a]];S.er=nr;S.ec=nc;
  }
  S.moves++;place();ui();
  if(window.SFX){let k=0;S.grid.forEach((id,idx)=>{if(before[idx]!==id&&id===idx)k++});SFX.play('move',{pitch:.9+Math.random()*.2});if(k)setTimeout(()=>SFX.play('pick',{pitch:1+Math.min(k,4)*.06}),120)}
  try{
    S.grid.forEach((id,idx)=>{
      if(before[idx]===id)return;
      const t=S.tiles[id];t.classList.remove('slid','ok');void t.offsetWidth;t.classList.add('slid');
      if(id===idx)t.classList.add('ok');   // về đúng chỗ thì sáng lên
      setTimeout(()=>{const q=FX.center(t);FX.burst(q.x,q.y+t.offsetHeight*.35,{n:4,colors:['#ffffff','#d8c8a8'],speed:70,spread:2.2,angle:-1.57,gravity:60,drag:2,size:5,life:.4});if(id===idx)FX.ring(q.x,q.y,'#ffe27a',t.offsetWidth*.7,3)},210);
    });
  }catch(e){}
  if(isSolved())finish();
  return true;
}
// dx,dy = hướng mảnh trượt
function moveDir(dx,dy){moveTile(S.er-dy,S.ec-dx)}

function finish(){
  S.status='revealing';
  if(window.SFX)setTimeout(()=>SFX.play('win'),300);
  const t=S.tiles[LAST()];t.classList.remove('miss');board.classList.add('done');
  try{
    const n=S.n,q=FX.center(board);
    setTimeout(()=>{FX.ring(q.x,q.y,'#ffe27a',Math.max(board.offsetWidth,board.offsetHeight)*.7,6);FX.burst(q.x,q.y,{n:46,colors:['#ffe27a','#ffffff','#7dd3fc','#f9a8d4'],shapes:['star','circle'],speed:440,gravity:300,size:10,life:1.1});FX.rain({n:60,colors:['#ffe27a','#7dd3fc','#f9a8d4','#a7f3d0'],shapes:['square','tri'],size:10});},(n*2-2)*70+100);
  }catch(e){}
  winTimer=setTimeout(showWin,CFG.REVEAL_MS);
}
function showWin(){
  S.status='won';
  const time=Math.max(1,Math.round(S.elapsed/1000)),old=loadBest(S.n);
  // kỷ lục là cặp (lượt, thời gian) của cùng một ván: ưu tiên ít lượt, bằng lượt thì ít thời gian
  const rec=!old||S.moves<old.moves||(S.moves===old.moves&&time<old.time);
  const nb=rec?{moves:S.moves,time:time}:old;
  if(rec)saveBest(S.n,nb);
  S.elapsed=time*1000;   // thời gian hiển thị khớp với giá trị được lưu
  $('#mt').textContent=fmt(S.elapsed)+' với '+S.moves+' lượt';
  $('#mb').textContent=rec?'Kỷ lục mới!':'Kỷ lục: '+nb.moves+' lượt, '+fmt(nb.time*1000);
  modal.hidden=false;ui();$('#mAgain').focus({preventScroll:true});
}

function newGame(){
  clearTimeout(winTimer);modal.hidden=true;board.classList.remove('done');
  S.moves=0;S.elapsed=0;S.status='ready';
  build();setPic();shuffle();place();ui();
}

/* ===== UI ===== */
function fmt(ms){const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function ui(){
  $('#time').textContent=fmt(S.elapsed);$('#moves').textContent=S.moves;
  const b=loadBest(S.n);$('#best').textContent=b?b.moves+' lượt':'-';
  document.querySelectorAll('.sz').forEach(x=>x.setAttribute('aria-checked',+x.dataset.n===S.n));
  $('#sizeTxt').textContent=S.n+'×'+S.n+' · '+(S.n*S.n-1)+' mảnh';
}
setInterval(()=>{ // chỉ đồng hồ hiển thị; clamp để tab nền không cộng giờ
  if(S.status!=='playing')return;
  const now=performance.now();S.elapsed+=Math.min(now-S.last,500);S.last=now;
  $('#time').textContent=fmt(S.elapsed);
},250);

/* ===== INPUT ===== */
let ptr=null;
board.addEventListener('pointerdown',e=>{ptr={id:e.pointerId,x:e.clientX,y:e.clientY};try{board.setPointerCapture(e.pointerId)}catch(_){}});
board.addEventListener('pointerup',e=>{
  if(!ptr||ptr.id!==e.pointerId)return;
  const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;ptr=null;
  if(Math.hypot(dx,dy)<14){
    const r=board.getBoundingClientRect(),n=S.n;
    moveTile(Math.floor((e.clientY-r.top)/r.height*n),Math.floor((e.clientX-r.left)/r.width*n));
  }else if(Math.abs(dx)>Math.abs(dy))moveDir(Math.sign(dx),0);else moveDir(0,Math.sign(dy));
});
board.addEventListener('pointercancel',()=>{ptr=null});
board.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{
  const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(m){e.preventDefault();moveDir(m[0],m[1])}
});
document.querySelectorAll('.sz').forEach(b=>b.addEventListener('click',()=>{S.n=+b.dataset.n;newGame()}));
$('#bShuffle').addEventListener('click',newGame);
$('#mAgain').addEventListener('click',newGame);
const nextPic=()=>{let p;do{p=Math.floor(Math.random()*CFG.PICS)}while(p===S.pic);S.pic=p;newGame()};
$('#bPic').addEventListener('click',nextPic);$('#mPic').addEventListener('click',nextPic);
$('#bNum').addEventListener('click',e=>{e.currentTarget.setAttribute('aria-pressed',board.classList.toggle('nums'))});
const pvBtn=$('#bPrev'),pvShow=on=>{const p=$('#pv');if(p)p.classList.toggle('on',on)};
pvBtn.addEventListener('pointerdown',()=>pvShow(true));
['pointerup','pointerleave','pointercancel','blur','keyup'].forEach(ev=>pvBtn.addEventListener(ev,()=>pvShow(false)));
pvBtn.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')pvShow(true)});
pvBtn.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());

newGame();
