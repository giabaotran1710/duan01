// Bộ giải theo "thời gian thế giới": K bản thân cùng đi, mỗi nhịp t xét mọi bản thân đang có mặt.
#pragma once
#include <bits/stdc++.h>
using namespace std;
typedef uint64_t u64; typedef uint32_t u32;
struct Muc{int w,h,T;vector<string> m;};
struct Ban{ // bảng đã nạp
  int w,h,T,n; vector<int> cell; int id[128];
  vector<int> ke[64]; bool gcan[64]; bool rcan[64]; int start; int raMau;
  int cua[64]; // 0 không; 1..3 cửa ABC; 4..5 cửa ngược XY
  int nut[64]; // tương tự
  int pha[64]; // +1 chỉ xuôi, -1 chỉ ngược
  u64 mNut[6];
  bool nap(const Muc&L){
    w=L.w;h=L.h;T=L.T;n=0;start=-1;raMau=0;cell.clear();memset(id,-1,sizeof id);memset(mNut,0,sizeof mNut);
    auto dac=[&](char c){return c=='#'||c=='M'||c=='>'||c=='<';};
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){char c=L.m[y][x];if(dac(c)){if(c=='>')raMau=1;if(c=='<')raMau=-1;continue;}
      if(n>=60)return false; id[y*w+x]=n;cell.push_back(y*w+x);
      cua[n]=0;nut[n]=0;pha[n]=0;gcan[n]=rcan[n]=false;ke[n].clear();
      if(c=='@')start=n;
      if(c>='A'&&c<='C')cua[n]=c-'A'+1; if(c=='X'||c=='Y')cua[n]=c-'X'+4;
      if(c>='a'&&c<='c')nut[n]=c-'a'+1; if(c=='x'||c=='y')nut[n]=c-'x'+4;
      if(c=='+')pha[n]=1; if(c=='-')pha[n]=-1;
      if(nut[n])mNut[nut[n]]|=1ull<<n;
      n++;}
    static const int dx[4]={0,1,0,-1},dy[4]={-1,0,1,0};
    for(int i=0;i<n;i++){int x=cell[i]%w,y=cell[i]/w;ke[i].push_back(i);
      for(int d=0;d<4;d++){int X=x+dx[d],Y=y+dy[d];if(X<0||Y<0||X>=w||Y>=h)continue;char c=L.m[Y][X];
        if(c=='M')gcan[i]=true; else if(c=='>'||c=='<')rcan[i]=true; else if(c!='#')ke[i].push_back(id[Y*w+X]);}}
    return start>=0&&raMau!=0;}
};
const int CHUA=62,XONG=63;
struct KQ{bool co=false;int cost=1e9;double nMin=0,nAll=0;size_t st=0;vector<vector<int>> duong;/*theo t: K vị trí*/};
struct O{u64 s;int c;double nm,na;u64 p;};
static inline int lay(u64 s,int i){return (s>>(6*i))&63;}
static inline u64 dat(u64 s,int i,int v){return (s&~(63ull<<(6*i)))|((u64)v<<(6*i));}
struct Bam{vector<int> t;vector<O> v;u32 m;
  void moi(size_t cap){size_t c=64;while(c<cap*2)c<<=1;t.assign(c,-1);m=c-1;v.clear();}
  void them(u64 s,int c,double nm,double na,u64 p){if((v.size()+1)*2>t.size()){vector<int> nt(t.size()*2,-1);u32 nm2=nt.size()-1;for(size_t i=0;i<v.size();i++){u32 h=(v[i].s*0x9E3779B97F4A7C15ull)>>29&nm2;while(nt[h]>=0)h=(h+1)&nm2;nt[h]=i;}t.swap(nt);m=nm2;}
    u32 h=(s*0x9E3779B97F4A7C15ull)>>29&m;while(t[h]>=0){O&o=v[t[h]];if(o.s==s){o.na+=na;if(c<o.c){o.c=c;o.nm=nm;o.p=p;}else if(c==o.c)o.nm+=nm;return;}h=(h+1)&m;}
    t[h]=v.size();v.push_back({s,c,nm,na,p});}
  O* tim(u64 s){u32 h=(s*0x9E3779B97F4A7C15ull)>>29&m;while(t[h]>=0){if(v[t[h]].s==s)return &v[t[h]];h=(h+1)&m;}return nullptr;}
};
// K đoạn. vaCham: cấm chạm chính mình. gioiHan: số trạng thái tối đa một lớp
static KQ giai(const Ban&B,int K,bool vaCham=true,size_t gioiHan=400000,bool canDuong=false){
  KQ kq; int T=B.T; if((K%2==1)!=(B.raMau==1))return kq;
  static thread_local vector<Bam> L; if((int)L.size()<T+2)L.resize(T+2);
  // kiểm một nhịp: pos[] các đoạn đang có, cặp sự kiện được trùng ô
  auto hopLe=[&](int*pos,const bool*capTrung)->bool{
    u64 occ=0;for(int i=0;i<K;i++)if(pos[i]<60)occ|=1ull<<pos[i];
    for(int i=0;i<K;i++)if(pos[i]<60){int p=pos[i];int c=B.cua[p];
      if(c>=1&&c<=3){if((occ&B.mNut[c])!=B.mNut[c]||!B.mNut[c])return false;}
      else if(c>=4){if(occ&B.mNut[c])return false;}
      int ph=B.pha[p];if(ph&&((i%2==0)?1:-1)!=ph)return false;
      if(vaCham)for(int j=i+1;j<K;j++)if(pos[j]==p&&!(j==i+1&&capTrung[i]))return false;}
    return true;};
  // sinh trạng thái đầu nhịp 0: S0 ở start; có thể kèm các cặp sinh ra ở nhịp 0 hoặc đoạn cuối ngược xuất hiện ở lối ra
  // hàm mở rộng "sinh": từ trạng thái có một số đoạn CHUA, thử tạo cặp (2j-1,2j) và đoạn cuối ngược
  vector<int> gc,rc;for(int i=0;i<B.n;i++){if(B.gcan[i])gc.push_back(i);if(B.rcan[i])rc.push_back(i);}
  auto sinh=[&](auto&&self,int*pos,bool*cap,int tu,auto&&f)->void{
    // tu: chỉ số đoạn lẻ đang xét (1,3,..)
    if(tu>=K){f(pos,cap);return;}
    self(self,pos,cap,tu+2,f);
    if(pos[tu]==CHUA){
      if(tu+1<K){ if(pos[tu+1]==CHUA) for(int c:gc){pos[tu]=pos[tu+1]=c;cap[tu]=true;self(self,pos,cap,tu+2,f);pos[tu]=pos[tu+1]=CHUA;cap[tu]=false;} }
      else for(int c:rc){pos[tu]=c;self(self,pos,cap,tu+2,f);pos[tu]=CHUA;}
    }};
  auto goi=[&](const int*pos){u64 s=0;for(int i=0;i<K;i++)s|=(u64)pos[i]<<(6*i);return s;};
  L[0].moi(64);
  {int pos[8];bool cap[8]={0};for(int i=0;i<K;i++)pos[i]=CHUA;pos[0]=B.start;
   sinh(sinh,pos,cap,1,[&](int*p,bool*c){if(hopLe(p,c))L[0].them(goi(p),0,1,1,0);});}
  double all=0;int best=1e9;double nmin=0;int bt=-1;u64 bs=0;
  for(int t=0;t<=T;t++){
    Bam&A=L[t];kq.st+=A.v.size();
    if(A.v.size()>gioiHan){kq.cost=-1;return kq;}
    if(t<T)L[t+1].moi(A.v.size()+16);
    // chỉ duyệt; A không đổi khi duyệt
    for(size_t q=0;q<A.v.size();q++){O o=A.v[q];int pos[8];for(int i=0;i<K;i++)pos[i]=lay(o.s,i);
      // sự kiện biến mất ở cuối nhịp t: cặp (2j,2j+1) cùng ô kề gương; đoạn cuối xuôi ở ô kề lối ra
      // liệt kê các tập sự kiện
      int na=0;int ev[6];
      bool batbuoc=false;
      for(int i=0;i+1<K;i+=2)if(pos[i]<60&&pos[i]==pos[i+1]&&B.gcan[pos[i]])ev[na++]=i;
      if(K%2==1&&pos[K-1]<60&&B.rcan[pos[K-1]])ev[na++]=100+K-1;
      for(int mk=0;mk<(1<<na);mk++){
        int p2[8];memcpy(p2,pos,sizeof p2);
        for(int e=0;e<na;e++)if(mk>>e&1){if(ev[e]>=100)p2[ev[e]-100]=XONG;else p2[ev[e]]=p2[ev[e]+1]=XONG;}
        // cặp trùng ô mà không tan: chỉ hợp lệ nếu không xét va chạm
        bool hong=false;if(vaCham)for(int i=0;i+1<K;i+=2)if(p2[i]<60&&p2[i]==p2[i+1])hong=true;
        if(hong)continue;
        int act=0;bool het=true;for(int i=0;i<K;i++){if(p2[i]<60)act++;if(p2[i]!=XONG)het=false;}
        if(het){all+=o.na;if(o.c<best){best=o.c;nmin=o.nm;bt=t;bs=o.s;}else if(o.c==best)nmin+=o.nm;continue;}
        if(t==T)continue;
        // bước đi
        int c1=o.c+act;int p3[8];
        auto di=[&](auto&&self,int i)->void{
          if(i==K){
            // đổi chỗ
            if(vaCham)for(int a=0;a<K;a++)if(p2[a]<60)for(int b=a+1;b<K;b++)if(p2[b]<60&&p2[a]==p3[b]&&p2[b]==p3[a]&&p2[a]!=p2[b])return;
            bool cap[8]={0};
            sinh(sinh,p3,cap,1,[&](int*p,bool*cc){
              // cặp sắp tan (2j,2j+1) được trùng ô nếu kề gương
              bool c2[8];memcpy(c2,cc,8);
              for(int i=0;i+1<K;i+=2)if(p[i]<60&&p[i]==p[i+1]&&B.gcan[p[i]]&&!(cc[i+1]))c2[i]=true;
              // đoạn i+1 vừa sinh ở nhịp này thì không được tan ngay (đoạn dài 0)
              if(hopLe(p,c2))L[t+1].them(goi(p),c1,o.nm,o.na,o.s);});
            return;}
          if(p2[i]>=60){p3[i]=p2[i];self(self,i+1);return;}
          for(int q:B.ke[p2[i]]){p3[i]=q;self(self,i+1);}
        };
        di(di,0);
      }}
  }
  kq.nAll=all;if(best<1e9){kq.co=true;kq.cost=best;kq.nMin=nmin;
    if(canDuong){vector<vector<int>> d;u64 s=bs;for(int t=bt;t>=0;t--){vector<int> p(K);for(int i=0;i<K;i++)p[i]=lay(s,i);d.push_back(p);O*o=L[t].tim(s);s=o->p;}reverse(d.begin(),d.end());kq.duong=d;}}
  return kq;}
