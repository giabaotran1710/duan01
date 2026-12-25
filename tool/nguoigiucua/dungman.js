// dựng game/nguoigiucua/ngc-man.js: 48 tầng (chọn tay) + kho đề "Đêm nay" (chọn máy theo thứ trong tuần)
const fs=require('fs'),goc_=__dirname+'/../../game/nguoigiucua/',NGC=require(goc_+'ngc-luat.js'),{Van}=NGC;process.chdir(__dirname);
const chon=JSON.parse(fs.readFileSync('chon.json')),c=(k,i)=>{const L=chon.filter(r=>r.c===k);return[L[i].m,L[i].T]};
const D=[ // [tên, bản đồ, T, xoay?]  xoay: số 0..7 cố định, bỏ trống thì máy chọn
 ['Món nợ đầu tiên','#######/#@.A..M/#####a#/####<.#/#######',8,0],
 ['Nán lại một nhịp','#######/#@.A.M#/####.##/####a<#/#######',8,0],
 ['Theo gót chính mình','####<####/#@.A.a.M#/#########',8,0],
 ['Đường vòng','#M###/#.a##/##..#/##<A#/###.#/##@.#/#####',7,0],
 ['Để dành','######/#<####/#A.###/##.#a#/##@..#/##M###',6,0],
 ['Hai lối về',...c(1,2)],
 ['Người đứng đợi',...c(1,3)],
 null, // căn phòng đầu tiên
 ['Quay lại lần nữa',...c(2,0)],
 ['Ba nhịp',...c(2,1)],
 ['Nhường đường',...c(2,2)],
 ['Vòng quanh cột',...c(2,3)],
 ['Chật như nêm',...c(2,4)],
 ['Bóng đổ ngược',...c(2,5)],
 ['Trước sau như một',...c(2,6)],
 ['Người thứ ba','######/##.###/##.a.#/>.A#.M/##.@##/######',8],
 ['Chìa này, khoá kia',...c(3,0)],
 ['Hành lang dài',...c(3,1)],
 ['Bên trong, bên ngoài',...c(3,2)],
 ['Xếp hàng',...c(3,3)],
 ['Ngã tư',...c(3,4)],
 ['Đổi ca gác',...c(3,5)],
 ['Ai mở cho ai',...c(3,6)],
 ['Sáu lần mượn lối',...c(3,7)],
 ['Lối hổ phách',...c(4,0)],
 ['Lối lam',...c(4,1)],
 ['Một chiều',...c(4,2)],
 ['Ngã ba hai màu',...c(4,3)],
 ['Bậc thềm',...c(4,4)],
 ['Nửa đêm',...c(4,5)],
 ['Ô kính nhỏ','#>###/#aA@#/#.-.M/#####',10],
 ['Xuôi ngược','#####/#M###/#.###/#@.-#/#-A##/#.a##/##>##',12],
 ['Đừng đứng ở đó',...c(5,0)],
 ['Hai bàn chân',...c(5,1)],
 ['Nhẹ bước',...c(5,2)],
 ['Cùng một lúc',...c(5,3)],
 ['Giếng trời',...c(5,4)],
 ['Đôi bạn',...c(5,5)],
 ['Khoá trái',...c(5,6)],
 ['Bốn tay một cửa',...c(5,7)],
 ['Bạn thứ tư',...c(6,0)],
 ['Năm ô, năm bạn','#####/###>#/#a-.#/#@AM#/#####',6],
 ['Sương tan','#####/#aM##/#..##/##A@#/###<#/#####',4],
 ['Vòng tay','#####/#.###/#aAB</#bM@#/#####',5],
 ['Đèn sắp cạn','#####/#M@x#/###.#/###X#/#.Aa#/##>##',13],
 ['Bốn nhịp, năm bạn','####/##.#/#a-#/#M@#/#.A>/####',4],
 ['Hồi chuông cuối','#####/###<#/#@Ab#/##.B#/##Ma#/#####',4],
 ['Rạng đông','#####/#bM##/#@###/#.a##/##A##/#B..#/#>###',14],
];
const quay=m=>{const R=m.split('/'),h=R.length,w=R[0].length,o=[];for(let x=0;x<w;x++){let s='';for(let y=h-1;y>=0;y--)s+=R[y][x];o.push(s)}return o.join('/')},lat=m=>m.split('/').map(r=>[...r].reverse().join('')).join('/');
const xoay=(m,k)=>{for(let i=0;i<(k&3);i++)m=quay(m);return k&4?lat(m):m};
function hop(m){const R=m.split('/');let a=99,b=99,c=0,d=0;R.forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='#'){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}}));return[c-a+1,d-b+1,R]}
const bam=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
function dep(m,hat){let best=null;for(let k=0;k<8;k++){const q=xoay(m,k),[w,h,R]=hop(q),s=Math.min(318/(w+.24),372/(h+.24),82);const y0=R.findIndex(r=>r.includes('@')),yr=R.findIndex(r=>/[<>]/.test(r));const d=s+(y0>yr?1.2:0)+(bam(m+k+hat)%100)/40;if(!best||d>best.d)best={d,q}}return best.q}
// cắt viền: chỉ giữ một lớp tường quanh phòng (gương và cửa ra nằm trên lớp tường ấy)
const cat=m=>{let R=m.split('/');const tr=r=>/^#*$/.test(r);const co=x=>R.every(r=>r[x]==='#');while(R.length>3&&tr(R[0])&&tr(R[1]))R.shift();while(R.length>3&&tr(R[R.length-1])&&tr(R[R.length-2]))R.pop();while(R[0].length>3&&co(0)&&co(1))R=R.map(r=>r.slice(1));while(R[0].length>3&&co(R[0].length-1)&&co(R[0].length-2))R=R.map(r=>r.slice(0,-1));return R.join('/')};
const giai=(m,T,K)=>{const v=new Van({m,T});return NGC.giai(v,{m:7,tran:3e6})};
const ra=[];let loi=0;D.forEach((x,i)=>{if(!x){ra.push({ten:'Căn phòng đầu tiên',phongDau:1});return}let[ten,m,T,k]=x;m=cat(k===undefined?dep(m,i):xoay(m,k));const g=giai(m,T);if(!g||g==='nang'){console.log('HỎNG',i,ten,m,T);loi++;return}const v=Van.tua({m,T},g.chuoi);if(!v||!v.xong||v.buoc!==g.buoc){console.log('SAI',i);loi++}ra.push({ten,m,T,b:g.buoc,g:g.chuoi,k:g.m})});
if(process.argv[2]==='xem'){const L=ra.filter(r=>r.m);for(let i=0;i<ra.length;i+=8){const g=ra.slice(i,i+8);console.log('=== CANH',i/8+1);const c=g.map((r,j)=>r.m?[`[${j+1}] ${r.ten}`,`T${r.T} n${r.b} K${r.k}`,...r.m.split('/'),r.g.slice(0,20),r.g.slice(20,40)]:[`[${j+1}] ${r.ten}`]);const H=Math.max(...c.map(a=>a.length));for(let y=0;y<H;y++)console.log(c.map(a=>(a[y]||'').padEnd(21)).join(' '))}process.exit()}
// ---- Đêm nay
const R=[0,1,2,3].flatMap(i=>fs.readFileSync('dd'+i+'.jsonl','utf8').trim().split('\n').map(l=>JSON.parse(l)));const kk=r=>r.kho<16?r.kho:16+(r.n-20)*.15-r.la*.3,ten=m=>m.replace(/[^#\/]/g,'.');
const KHUNG=[[5,7.2],[7.2,9.2],[9.2,10.9],[10.9,12.4],[12.4,13.8],[13.8,15.4],[15.7,19]],da=new Set(ra.filter(r=>r.m).map(r=>r.ten));const goc=new Set(D.filter(Boolean).map(x=>x[1])),hinh=new Set([...goc].map(ten));
const DEM=KHUNG.map(([a,b],thu)=>{const L=R.filter(r=>kk(r)>=a&&kk(r)<b&&r.cho<=5&&r.choLau<=3&&r.thua<=1&&Math.max(r.w,r.h)<=7&&!goc.has(r.m)).map(r=>({r,s:r.la-r.n*.05+(bam(r.m)%100)/60})).sort((x,y)=>x.s-y.s),o=[],nhom={};for(const {r} of L){if(o.length>=40)break;const h=ten(r.m);if(hinh.has(h))continue;if((nhom[r.t]||0)>=9)continue;hinh.add(h);nhom[r.t]=(nhom[r.t]||0)+1;o.push(r)}
 // xáo để loại phòng đổi mỗi tuần
 const ks=Object.keys(nhom).sort(),xep=[];const q={};o.forEach(r=>(q[r.t]=q[r.t]||[]).push(r));while(xep.length<o.length)for(const t of ks)if(q[t].length)xep.push(q[t].shift());
 return xep.map((r,i)=>{const m=cat(dep(r.m,thu*50+i)),g=giai(m,r.T);if(!g||g==='nang'||!Van.tua({m,T:r.T},g.chuoi)){console.log('HỎNG đêm',thu,i);loi++;return null}return{m,T:r.T,b:g.buoc,g:g.chuoi}}).filter(Boolean)});
console.log('đêm',DEM.map(a=>a.length),'lỗi',loi);
// ---- ghi tệp
const dong=r=>r.phongDau?`{ten:'${r.ten}',phongDau:1,b:13}`:`{ten:'${r.ten}',m:'${r.m}',T:${r.T},b:${r.b},g:'${r.g}'}`;
const w=7,T=12,o=(x,y)=>y*w+x,pa=[[1,3],[2,3],[3,3],[4,3],[5,3]].map(p=>o(...p));while(pa.length<13)pa.push(o(5,3));const pb=[[5,3],[5,2],[5,1],[4,1],[3,1],[3,1],[3,1],[3,1],[3,1],[3,1],[3,1],[2,1],[1,1]].map(p=>o(...p));
fs.writeFileSync(goc_+'ngc-man.js',`/* Người giữ cửa: các phòng. Tệp này do máy ghi (tool/nguoigiucua/dungman.js, cách chạy ở README.md cạnh đó), đừng sửa tay.
   ten: tên, m: bản đồ, T: số nhịp của đêm, b: số bước ít nhất, g: một lời giải ít bước nhất. */
(function(G){'use strict';const N=G.NGC=G.NGC||{};
// khúc dạo và căn phòng đầu tiên là cùng một chỗ: lần đầu có hai người lạ đi ở phòng trên, lần sau người chơi ở phòng trên
N.PHONG={T:${T},duoi:${o(1,5)},dao:'#######/<..a..#/#.###.#/#..A..M/#######/#@..A.>/#######',lai:'#######/<..a..#/#.###.#/#@.A..M/#######/#...A.>/#######',san:[{d:1,t0:0,p:${JSON.stringify(pa)}},{d:-1,t0:${T},p:${JSON.stringify(pb)}}]};
N.MAN=[
${ra.map(dong).join(',\n')}];
// mỗi ngày một phòng, từ thứ hai tới chủ nhật khó dần
N.DEM=[
${DEM.map(a=>'['+a.map(r=>`{m:'${r.m}',T:${r.T},b:${r.b},g:'${r.g}'}`).join(',')+']').join(',\n')}];
if(typeof module!=='undefined'&&module.exports)module.exports=N;
})(typeof window!=='undefined'?window:globalThis);
`);
