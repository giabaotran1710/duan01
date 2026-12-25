// đọc de.json, lọc sơ, giải lại bằng bộ giải của game và tính đặc điểm lời giải
const fs=require('fs'),NGC=require(__dirname+'/../../game/nguoigiucua/ngc-luat.js'),{Van}=NGC;
const [phan,tong]=[+process.argv[2],+process.argv[3]];let D=JSON.parse(fs.readFileSync('de.json'));
D=D.filter(r=>r.n>0&&r.la<=Math.max(2.2,r.n*.17)&&r.o<=13);
if(phan===0)console.error('lọc còn',D.length);
const ra=fs.createWriteStream('dd'+phan+'.jsonl');
D.forEach((r,i)=>{if(i%tong!==phan)return;const lv={m:r.m,T:r.T};let g;try{g=NGC.giai(new Van(lv),{m:r.K,tran:4e5});}catch(e){return}if(!g||g==='nang')return;const v=Van.tua(lv,g.chuoi);if(!v||!v.xong)return;const B=v.B;
 let no=0,mo=0,choLau=0,c=0;for(const k of g.chuoi){if(k==='W'){c++;choLau=Math.max(choLau,c)}else c=0}const cho=[...g.chuoi].filter(k=>k==='W').length;const dung=new Set();
 v.doan.forEach((s,a)=>s.p.forEach((o,j)=>{dung.add(o);const t=s.t0+s.d*j,k=B.o[o];if(!NGC.laCua(k))return;if(j&&s.p[j-1]===o)return;const N=B.nut[k];const tr=v.doan.filter((q,b)=>b<a&&Van.o(q,t)>=0).map(q=>Van.o(q,t));if(N.every(x=>tr.includes(x)))mo++;else no++;}));
 const thua=r.o-dung.size;const nut=new Set();for(const k in B.nut)B.nut[k].forEach(x=>nut.add(x));
 ra.write(JSON.stringify(Object.assign(r,{n:g.buoc,K:g.m,s:g.chuoi,cho,choLau,no,mo,thua}))+'\n');});ra.end();
