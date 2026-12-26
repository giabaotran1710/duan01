// Chọn màn từ kết quả của gen.cpp, gói vào trang/truotbang/tb-man.js
// node chon.js <thư mục chứa a*.txt (ngày) b*.txt (đêm)>
const fs=require('fs'),path=require('path'),L=require('../../game/truotbang/tb-luat.js');
const {choiThu}=require('./kiem.js');
const dir=process.argv[2],MOI=36;
const doc=p=>fs.readdirSync(dir).filter(f=>f.startsWith(p)&&f.endsWith('.txt')).flatMap(f=>fs.readFileSync(path.join(dir,f),'utf8').trim().split('\n').filter(Boolean).map(JSON.parse));
const raw=j=>{const o=[];for(let r=0;r<j.R;r++)o.push(j.m.substr(r*j.C,j.C));return o;};
function dung(j){ // đi theo lời giải, đếm số ô mỏng thật sự dùng tới
  const g=raw(j).map(s=>s.split(''));let r,c;g.forEach((h,i)=>h.forEach((x,k)=>{if(x==='P'){r=i;c=k;h[k]='.';}}));
  let tn=0,nh=0;for(const q of j.p){const d=L.HUONG['UDLR'.indexOf(q)];const t=L.truot(g,r,c,d.dx,d.dy);if(t.ket==='roi'||t.ket==='chan')return null;
    for(const b of t.buoc){if(b.truoc==='T')tn++;if(b.truoc==='N')nh++;g[b.r][b.c]=b.sau;r=b.r;c=b.c;}if(t.ket==='thang')return {tn,nh};}return null;}
const BAC={ngay:[[20,21],[21,22],[22,23],[23,24],[24,25],[25,27],[27,28],[28,30],[30,32],[32,35]],
           dem:[[24,25],[25,26],[26,27],[27,28],[28,30],[30,31],[31,33],[33,35],[35,38],[38,46]]};
const out={};let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(const [ten,p] of [['ngay','a'],['dem','b']]){
  const used=new Set();let ds=doc(p).map(j=>{const u=dung(j);if(!u)return null;const n=x=>j.m.split(x).length-1;
    if(n('T')<2||n('N')<1||n('H')<1||u.tn<1||u.nh<1||j.opt-j.thuong<4)return null;
    {const m=[1,2,3,4,5,6,7].map(()=>choiThu(raw(j),true,rnd)).sort((x,y)=>x-y);j.mo=m[3];if(j.mo<200)return null;} // mò mẫm cũng khó ra: màn cũ chỉ khoảng 60 bước
    j.diem=Math.min(j.mo,1500)/150+j.bay+j.ket*8+Math.min(u.tn+u.nh,8)*.8+rnd()*3;return j;}).filter(Boolean);
  out[ten]=BAC[ten].map(([a,b],i)=>{const q=ds.filter(j=>j.opt>=a&&j.opt<=b&&!used.has(j)).sort((x,y)=>y.diem-x.diem).slice(0,MOI);q.forEach(j=>used.add(j));
    console.log(ten,'bậc',i+1,'bước',a+'-'+b,'số màn',q.length,'mò',q[q.length>>1]&&q.map(j=>j.mo).sort((x,y)=>x-y)[q.length>>1],'bẫy giữa',q[q.length>>1]&&q[q.length>>1].bay);return q.map(j=>L.goi(raw(j)));});
}
fs.writeFileSync(path.join(__dirname,'../../game/truotbang/tb-man.js'),'/* Kho màn Trượt băng, sinh bằng tool/truotbang/gen.cpp và chon.js. Mỗi màn đã được giải máy, luôn có đường thắng. */\nvar TB_MAN='+JSON.stringify(out)+';\nif(typeof module!=="undefined"&&module.exports)module.exports=TB_MAN;\n');
