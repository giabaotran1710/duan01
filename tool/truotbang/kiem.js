// Kiểm mọi màn bằng bộ giải viết riêng (không dùng TBLuat.giai) rồi so với bộ giải của game; so thêm với màn cũ
const L=require('../../game/truotbang/tb-luat.js');const cp=require('child_process');
function bfs(raw,nut){ // nut=false: coi mọi ô mỏng là băng dày
  let s;const g0=raw.map(h=>h.split(''));g0.forEach((h,r)=>h.forEach((x,c)=>{if(x==='P'){s=[r,c];h[c]='.';}}));
  if(!nut)g0.forEach(h=>h.forEach((x,c)=>{if('TNH'.includes(x))h[c]='.';}));
  let lop=[[g0.map(h=>h.join('')).join('/'),s[0],s[1],'']];const W=g0[0].length+1;const thay=new Set([lop[0].slice(0,3).join()]);
  for(let b=1;lop.length;b++){const kt=[];for(const [g,r,c,p] of lop)for(const [ch,dr,dc] of [['U',-1,0],['D',1,0],['L',0,-1],['R',0,1]]){
      let G=g,y=r,x=c,roi=false,k=0;for(;;){const o=G[(y+dr)*W+x+dc];if(o==='#'||o==='X')break;y+=dr;x+=dc;k++;if(o==='E')return {b,p:p+ch,n:thay.size};if(o==='H'){roi=true;break;}
        if(o==='T'||o==='N')G=G.slice(0,y*W+x)+(o==='T'?'N':'H')+G.slice(y*W+x+1);}
      if(!k||roi||G[y*W+x]==='H')continue;const key=G+','+y+','+x;if(!thay.has(key)){thay.add(key);kt.push([G,y,x,p+ch]);}}
    lop=kt;}return null;}
function choiThu(raw,nut,rnd){ // người chơi mò: tránh cú rơi thấy ngay, ưu tiên chỗ chưa tới; đếm số bước tới khi thắng
  let tong=0;for(let van=0;van<400;van++){const g=raw.map(h=>h.split(''));let r,c;g.forEach((h,i)=>h.forEach((x,k)=>{if(x==='P'){r=i;c=k;h[k]='.';}else if(!nut&&'TNH'.includes(x))h[k]='.';}));
    const v={};for(let i=0;i<150;i++){const cs=[];for(const d of L.HUONG){const t=L.truot(g,r,c,d.dx,d.dy);if(t.ket==='chan'||t.ket==='roi')continue;const e=t.buoc[t.buoc.length-1];cs.push([t.ket==='thang'?-1:(v[e.r+','+e.c]||0)+rnd()*.9,t]);}
      if(!cs.length)break;cs.sort((a,b)=>a[0]-b[0]);const t=cs[0][1];tong++;for(const b of t.buoc)g[b.r][b.c]=b.sau;const e=t.buoc[t.buoc.length-1];r=e.r;c=e.c;v[r+','+c]=(v[r+','+c]||0)+1;if(t.ket==='thang')return tong;}}
  return tong;}
module.exports={bfs,choiThu};
if(require.main===module){const M=require('../../game/truotbang/tb-man.js');let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];let loi=0,so=0;const thayMan=new Set();
  for(const k of ['ngay','dem']){M[k].forEach((q,i)=>{const o=[],w=[],mo=[];for(const t of q){so++;if(thayMan.has(t)){loi++;console.log('trùng màn');}thayMan.add(t);
      const raw=L.mo(t,rnd()<.5,rnd()<.5);const A=bfs(raw,true);let r,c;const g=raw.map(h=>h.split(''));g.forEach((h,y)=>h.forEach((x,z)=>{if(x==='P'){r=y;c=z;h[z]='.';}}));const B=L.giai(g,r,c);
      if(!A||!B||A.b!==B.length){loi++;console.log('LỖI',k,i,t,A&&A.b,B&&B.length);continue;}
      const N=bfs(raw,false);if(N.b>=A.b){loi++;console.log('băng nứt vô ích',t);}
      o.push(A.b);w.push(N.b);mo.push(choiThu(raw,true,rnd));}
    console.log(k,'bậc',i+1,'| ngắn nhất',Math.min(...o),'giữa',med(o),'dài nhất',Math.max(...o),'| nếu băng không nứt',med(w),'| mò mẫm',med(mo),'bước');});}
  console.log('tổng',so,'màn, lỗi',loi);process.exit(loi?1:0);}
