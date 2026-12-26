/* Trượt băng: luật trượt, băng mỏng và bộ giải. Chạy được cả trên trang lẫn trong node.
   Ô: "." băng dày  "#" đá  "X" thông  "E" cờ  "P" chỗ xuất phát
      "T" băng mỏng (qua được 2 lần)  "N" băng đã nứt (qua được 1 lần)  "H" hố nước (chạm vào là rơi)
   Mỗi lần lướt vào: T thành N, N thành H. Dừng lại đúng ô vừa thành H cũng rơi. */
(function(root){
  "use strict";
  var HUONG=[{dx:0,dy:-1,name:"LÊN",arrow:"▲"},{dx:0,dy:1,name:"XUỐNG",arrow:"▼"},{dx:-1,dy:0,name:"TRÁI",arrow:"◀"},{dx:1,dy:0,name:"PHẢI",arrow:"▶"}];
  var CAN={"#":1,"X":1}, MONG={"T":1,"N":1,"H":1};
  function chan(g,r,c){return r<0||c<0||r>=g.length||c>=g[0].length||!!CAN[g[r][c]];}

  /* Tính trước cả cú trượt: buoc[i]={r,c,truoc,sau}; ket: "chan" | "dung" | "thang" | "roi" */
  function truot(g,r,c,dx,dy){
    var buoc=[], ket="dung";
    while(!chan(g,r+dy,c+dx)){
      r+=dy;c+=dx;
      var t=g[r][c], b={r:r,c:c,truoc:t,sau:t};
      buoc.push(b);
      if(t==="E"){ket="thang";break;}
      if(t==="H"){ket="roi";break;}
      if(t==="T")b.sau="N"; else if(t==="N")b.sau="H";
    }
    if(!buoc.length)return {buoc:buoc,ket:"chan"};
    if(ket==="dung"&&buoc[buoc.length-1].sau==="H")ket="roi";
    return {buoc:buoc,ket:ket};
  }

  /* Đường ngắn nhất từ trạng thái hiện tại (duyệt theo vị trí + tình trạng từng ô băng mỏng).
     Trả mảng chỉ số hướng, hoặc null nếu hết đường. */
  function giai(g,r0,c0,tran){
    var R=g.length,C=g[0].length,n=R*C,f=[],id=[],pw=[],p=1,ice=0,i;
    for(i=0;i<n;i++){f[i]=g[(i/C)|0][i%C];id[i]=-1;if(MONG[f[i]]){id[i]=pw.length;pw.push(p);ice+=p*(f[i]==="T"?0:f[i]==="N"?1:2);p*=3;}}
    var step=[-C,C,-1,1],khoa=[ice*n+r0*C+c0],cha=[-1],huong=[-1],thay=new Set(khoa);
    tran=tran||400000;
    for(var h=0;h<khoa.length&&h<tran;h++){
      var pos0=khoa[h]%n,ice0=(khoa[h]-pos0)/n;
      for(var q=0;q<4;q++){
        var pos=pos0,s=ice0,di=false,chet=false,cuoi=0,np;
        while(f[np=pos+step[q]]!=="#"&&f[np]!=="X"){
          pos=np;di=true;cuoi=0;
          if(f[pos]==="E"){var kq=[q],x=h;while(cha[x]>=0){kq.push(huong[x]);x=cha[x];}return kq.reverse();}
          var t=id[pos];
          if(t>=0){var v=Math.floor(s/pw[t])%3;if(v===2){chet=true;break;}s+=pw[t];cuoi=v+1;}
        }
        if(!di||chet||cuoi===2)continue;
        var k=s*n+pos;if(!thay.has(k)){thay.add(k);khoa.push(k);cha.push(h);huong.push(q);}
      }
    }
    return null;
  }

  /* Gói màn: ký tự đầu là số hàng, ký tự hai là số cột (cơ số 36, tính cả viền), sau đó cứ 2 ô một ký tự */
  var KY=".#XTNHEP",B64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function goi(raw){
    var R=raw.length,C=raw[0].length,s="",o="";
    for(var r=1;r<R-1;r++)s+=raw[r].slice(1,C-1);
    if(s.length&1)s+=".";
    for(var i=0;i<s.length;i+=2)o+=B64[KY.indexOf(s[i])*8+KY.indexOf(s[i+1])];
    return R.toString(36)+C.toString(36)+o;
  }
  function mo(t,latNgang,latDoc){
    var R=parseInt(t[0],36),C=parseInt(t[1],36),s="",raw=[],vien=new Array(C+1).join("#");
    for(var i=2;i<t.length;i++){var v=B64.indexOf(t[i]);s+=KY[v>>3]+KY[v&7];}
    for(var r=0;r<R-2;r++){var d=s.substr(r*(C-2),C-2);if(latNgang)d=d.split("").reverse().join("");raw.push("#"+d+"#");}
    if(latDoc)raw.reverse();
    return [vien].concat(raw,[vien]);
  }
  var L={HUONG:HUONG,truot:truot,giai:giai,goi:goi,mo:mo,chan:chan};
  if(typeof module!=="undefined"&&module.exports)module.exports=L; else root.TBLuat=L;
})(this);
