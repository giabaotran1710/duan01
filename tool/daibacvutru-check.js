/* chứng minh màn giải được: máy tự bắn bằng đúng luật thật (bia, khiên, tường đều đang chuyển động) và phải hạ hết bia trong số đạn của màn.
   node tool/daibacvutru-check.js <W> <H> <số ván mỗi màn> [màn đầu] [màn cuối] */
const D=require('../game/daibacvutru/dbv-luat.js');
const [W=390,H=844,N=1,A=1,B=25]=process.argv.slice(2).map(Number);
const sao=o=>structuredClone(o);
function ban(w,a,p,cho){const q=sao(w);for(let i=0;i<cho*4;i++)D.buocCanh(q);const o=D.phongDan(q,a,p);let i=0;while(i++<2300){D.buocCanh(q);D.buocCho(q,()=>{});if(D.buocDan(q,o,()=>{}))break}while(q.cho&&q.cho.length)D.buocCho(q,()=>{});return q}
function giai(w){let tk=w,dan=w.maxAmmo;
 while(dan>0){const con=t=>t.targets.filter(x=>!x.hit).length,c=con(tk);if(!c)return true;
  const can=Math.max(1,c-(dan-1));   // phát này phải hạ được mấy bia
  const f=sao(tk),F=[];for(let k=0;k<12*60;k++){F.push(f.targets.map(t=>[t.x,t.y]));for(let i=0;i<4;i++)D.buocCanh(f)}
  let xong=null,thu=0;const P=[];
  for(let a=0;a<150;a++)for(let p=0;p<14;p++){const A=D.GOC_MIN+(D.GOC_MAX-D.GOC_MIN)*a/149,Q=.09+.91*p/13,o=D.phongDan(tk,A,Q),r=[];for(let i=0;i<2200;i++){if(D.buocBay(tk,o))break;if(i%4===3)r.push(o.x,o.y)}P.push([A,Q,r])}
  const R=tk.br;const uv=[];
  for(const[A,Q,r]of P)for(let t0=0;t0<=180;t0+=15){let n=0;tk.targets.forEach((t,j)=>{if(t.hit)return;for(let k=0;k<r.length/2;k++){const g=F[t0+k];if(!g)break;if((g[j][0]-r[2*k])**2+(g[j][1]-r[2*k+1])**2<(t.r+R*.8)**2){n+=t.type==='bomb'?1.5:1;break}}});if(n)uv.push([n,A,Q,t0])}
  uv.sort((x,y)=>y[0]-x[0]);
  let tot=null;for(const[,A,Q,t0]of uv){if(++thu>500)break;const q=ban(tk,A,Q,t0);const h=c-con(q);if(h>=can&&(!tot||h>tot.h)){tot={h,q};break}}
  if(!tot)return false;tk=tot.q;dan--}
 return tk.targets.every(t=>t.hit)}
let ok=0,tong=0,hong=[],khuat=0,lot=0,bot={};
for(let n=A;n<=B;n++)for(let i=0;i<N;i++){const w=D.taoMan(n,W,H);tong++;if(!w){hong.push([n,'không sinh được']);continue}
 bot[w.bot]=(bot[w.bot]||0)+1;
 // bia khuất: tắt lực hút rồi quét lưới dày gấp nhiều lần, không phát nào được trúng
 const kq=D.quet(w,900,w.wind?8:1,false,0);for(const t of w.targets)if(t.khuat){khuat++;if(D.mauViTri(t).some(p=>D.dem(kq,p[0],p[1],t.r+w.br,1)))lot++}
 if(giai(w))ok++;else hong.push(n)}
console.log(`${W}x${H} màn ${A}-${B}: ${ok}/${tong} màn máy bắn hạ hết; bia khuất ${khuat}, bắn thẳng lọt ${lot}; bớt`,JSON.stringify(bot),'hỏng',JSON.stringify(hong));
process.exit(hong.length ? 1 : 0);
