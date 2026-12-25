#include "tay.hpp"
#include <random>
static mt19937 R; static int rd(int n){return R()%n;} static double rf(){return R()/4294967296.0;}
struct Kieu{int w,h,K,cuaN,nutN,xN,phaN,guongN;int Tmin,Tmax;};
struct DG{double s=-1e9;KQ kq;int T;bool vc=false;int qua=0;int dung=0;int cho=0;double la=0;string note;};
static string gop(const Muc&L){string s;for(auto&r:L.m)s+=r;return s;}
static DG cham(const Muc&L0,const Kieu&k){
  DG d;Muc L=L0;Ban B;L.T=k.Tmax;if(!B.nap(L))return d;
  // mọi ô sàn phải tới được
  {vector<int>q{B.start};u64 v=1ull<<B.start;for(size_t i=0;i<q.size();i++)for(int y:B.ke[q[i]])if(!(v>>y&1)){v|=1ull<<y;q.push_back(y);}if((int)q.size()!=B.n)return d;}
  bool g=false,r=false;for(int i=0;i<B.n;i++){g|=B.gcan[i];r|=B.rcan[i];}if(!g||!r)return d;
  if(B.n>26)return d;
  // K nhỏ hơn không được giải
  for(int K=k.K-2;K>0;K-=2){KQ a=giai(B,K,true,200000);if(a.co||a.cost==-1)return d;}
  // T nhỏ nhất giải được
  KQ kq;int T;for(T=k.Tmin;T<=k.Tmax;T++){B.T=T;kq=giai(B,k.K,true,150000);if(kq.cost==-1)return d;if(kq.co)break;}
  if(!kq.co)return d;
  B.T=T;kq=giai(B,k.K,true,300000,true);d.T=T;d.kq=kq;
  // phân tích đường đi
  u64 di=0;int qua=0,cho=0;set<int> cuaDung;set<pair<int,int>> giuBoi;
  for(size_t t=0;t<kq.duong.size();t++){u64 occ=0;for(int i=0;i<k.K;i++){int p=kq.duong[t][i];if(p<60){occ|=1ull<<p;di|=1ull<<p;}}
    for(int i=0;i<k.K;i++){int p=kq.duong[t][i];if(p>=60)continue;if(B.cua[p]){qua++;cuaDung.insert(B.cua[p]);
        for(int j=0;j<k.K;j++){int q=kq.duong[t][j];if(q<60&&B.nut[q]==B.cua[p])giuBoi.insert({j,i});}}
      if(t+1<kq.duong.size()&&kq.duong[t+1][i]==p)cho++;}}
  int cuaCo=0;for(int c=1;c<6;c++)if(B.mNut[c])cuaCo++;
  int thua=B.n-__builtin_popcountll(di);
  KQ r0=giai(B,k.K,false,300000);d.vc=r0.co&&r0.cost<kq.cost;
  d.qua=qua;d.dung=cuaDung.size();d.cho=cho;d.la=log10(max(1.0,kq.nAll));
  double s=0;s+=kq.cost*1.0;s+=giuBoi.size()*4.0;s+=cuaDung.size()*5.0;s-=(cuaCo-(int)cuaDung.size())*12.0;s+=d.vc?6:0;s-=thua*1.6;s-=max(0.0,d.la-2.5)*4;s-=max(0.0,log10(max(1.0,kq.nMin))-0.6)*5;s+=T*0.6;s-=max(0,cho-3)*1.2;s-=max(0,B.n-18)*1.2;
  d.s=s;return d;}
static Muc ngau(const Kieu&k){Muc L;L.w=k.w;L.h=k.h;L.T=k.Tmax;L.m.assign(k.h,string(k.w,'#'));
  // khoét hành lang ngẫu nhiên
  int x=1+rd(k.w-2),y=1+rd(k.h-2);L.m[y][x]='.';int can=(k.w-2)*(k.h-2)*(0.45+rf()*0.2),co=1,g=0;
  while(co<can&&g++<4000){int d=rd(4);static const int dx[4]={0,1,0,-1},dy[4]={-1,0,1,0};int X=x+dx[d],Y=y+dy[d];if(X<1||Y<1||X>=k.w-1||Y>=k.h-1)continue;
    if(L.m[Y][X]=='#'){int nb=0;for(int e=0;e<4;e++)if(L.m[Y+dy[e]][X+dx[e]]!='#')nb++;if(nb>1&&rf()<0.8){continue;}L.m[Y][X]='.';co++;}x=X;y=Y;}
  auto san=[&](char c){for(int i=0;i<200;i++){int X=1+rd(k.w-2),Y=1+rd(k.h-2);if(L.m[Y][X]=='.'){L.m[Y][X]=c;return;}}};
  auto tuong=[&](char c){for(int i=0;i<300;i++){int X=rd(k.w),Y=rd(k.h);if(L.m[Y][X]!='#')continue;static const int dx[4]={0,1,0,-1},dy[4]={-1,0,1,0};bool ok=false;for(int d=0;d<4;d++){int a=X+dx[d],b=Y+dy[d];if(a>=0&&b>=0&&a<k.w&&b<k.h&&!strchr("#M<>",L.m[b][a]))ok=true;}if(ok){L.m[Y][X]=c;return;}}};
  san('@');for(int i=0;i<k.cuaN;i++){san('A'+i);for(int j=0;j<(i==0?k.nutN-k.cuaN+1:1);j++)san('a'+i);}
  for(int i=0;i<k.xN;i++){san('X'+i);san('x'+i);} for(int i=0;i<k.phaN;i++)san(rf()<.5?'+':'-');
  for(int i=0;i<k.guongN;i++)tuong('M');tuong(k.K%2?'>':'<');return L;}
static Muc dot(Muc L,const Kieu&k){int lan=1+rd(3);while(lan--){double u=rf();
    if(u<.38){int X=1+rd(k.w-2),Y=1+rd(k.h-2);char&c=L.m[Y][X];if(c=='.')c='#';else if(c=='#')c='.';}
    else if(u<.92){ // dời/đổi hai ô
      vector<pair<int,int>> sp;for(int y=0;y<L.h;y++)for(int x=0;x<L.w;x++)if(!strchr("#.",L.m[y][x]))sp.push_back({x,y});
      auto p=sp[rd(sp.size())];char c=L.m[p.second][p.first];bool tw=strchr("M<>",c);
      for(int i=0;i<60;i++){int X,Y;if(rf()<.6){X=p.first+rd(3)-1;Y=p.second+rd(3)-1;}else{X=rd(k.w);Y=rd(k.h);}if(X<0||Y<0||X>=k.w||Y>=k.h)continue;bool bien=X==0||Y==0||X==k.w-1||Y==k.h-1;
        char e=L.m[Y][X];if(tw){if(e!='#')continue;L.m[p.second][p.first]='#';L.m[Y][X]=c;break;}
        if(bien||strchr("M<>",e)||e==c)continue;if(e=='#'&&rf()<.5)continue;L.m[p.second][p.first]=e=='#'?'.':e;L.m[Y][X]=c;break;}}
    else {for(int i=0;i<40;i++){int X=1+rd(k.w-2),Y=1+rd(k.h-2);if(L.m[Y][X]=='+'||L.m[Y][X]=='-'){L.m[Y][X]=L.m[Y][X]=='+'?'-':'+';break;}}}}
  return L;}

static bool sanBen(const Muc&L){return true;}
static string chuan(const Muc&L){string b;auto quay=[](vector<string> m){int h=m.size(),w=m[0].size();vector<string> r(w,string(h,'#'));for(int y=0;y<h;y++)for(int x=0;x<w;x++)r[x][h-1-y]=m[y][x];return r;};
  vector<string> m=L.m;for(int f=0;f<2;f++){for(int q=0;q<4;q++){ // cắt viền thừa
      string t;for(auto&r:m)t+=r+"/";if(b.empty()||t<b)b=t;m=quay(m);}for(auto&r:m)reverse(r.begin(),r.end());}return b;}
static Muc cat(Muc L){ // bỏ hàng/cột toàn tường thừa
  auto trong=[&](int y){return L.m[y].find_first_not_of('#')==string::npos;};
  while(L.h>3&&trong(0)&&trong(1)){L.m.erase(L.m.begin());L.h--;}while(L.h>3&&trong(L.h-1)&&trong(L.h-2)){L.m.pop_back();L.h--;}
  auto cot=[&](int x){for(auto&r:L.m)if(r[x]!='#')return false;return true;};
  while(L.w>3&&cot(0)&&cot(1)){for(auto&r:L.m)r.erase(0,1);L.w--;}while(L.w>3&&cot(L.w-1)&&cot(L.w-2)){for(auto&r:L.m)r.pop_back();L.w--;}return L;}
int main(int c,char**v){ // seed giay w h K cua nut x pha guong Tmin Tmax buoc
  R.seed(atoi(v[1]));double giay=atof(v[2]);Kieu k{atoi(v[3]),atoi(v[4]),atoi(v[5]),atoi(v[6]),atoi(v[7]),atoi(v[8]),atoi(v[9]),atoi(v[10]),atoi(v[11]),atoi(v[12])};int BUOC=c>13?atoi(v[13]):300;
  auto bd=chrono::steady_clock::now();auto qua=[&]{return chrono::duration<double>(chrono::steady_clock::now()-bd).count();};
  set<string> daCo;long ra=0;
  while(qua()<giay){Muc L;DG d;do{L=ngau(k);d=cham(L,k);}while(d.s<-1e8&&qua()<giay);if(d.s<-1e8)break;
    int buoc=20+rd(BUOC);double nh=5;Muc bL=L;DG b=d;for(int i=0;i<buoc&&qua()<giay;i++){Muc M=dot(L,k);DG e=cham(M,k);nh*=0.99;if(e.s>d.s||rf()<exp((e.s-d.s)/max(.15,nh))){L=M;d=e;}if(d.s>b.s){b=d;bL=L;}}
    // lược: ô sàn nào bỏ đi mà lời giải tốt nhất không đổi thì bỏ (7 phần 10)
    Muc G=bL;G.T=b.T;auto thu=[&](const Muc&M)->KQ{Ban B;if(!B.nap(M))return KQ();vector<int>q{B.start};u64 z=1ull<<B.start;for(size_t i=0;i<q.size();i++)for(int y:B.ke[q[i]])if(!(z>>y&1)){z|=1ull<<y;q.push_back(y);}if((int)q.size()!=B.n)return KQ();return giai(B,k.K,true,200000);};
    KQ g0=thu(G);if(!g0.co)continue;
    for(int y=1;y<G.h-1;y++)for(int x=1;x<G.w-1;x++)if(G.m[y][x]=='.'&&rf()<.7){Muc M=G;M.m[y][x]='#';KQ q=thu(M);if(q.co&&q.cost==g0.cost)G=M;}
    // phần tử nào cũng phải có ý nghĩa
    bool on=true;for(int y=0;y<G.h&&on;y++)for(int x=0;x<G.w&&on;x++){char e=G.m[y][x];if(strchr("#.@<>",e))continue;Muc M=G;bool nut=strchr("abcxy",e);if(nut)continue;M.m[y][x]=e=='M'?'#':'.';KQ q=thu(M);if(e=='M'){if(k.guongN>1&&q.co&&q.cost==g0.cost)on=false;}else if(q.co&&q.cost==g0.cost)on=false;}
    if(!on)continue;
    // T nhỏ nhất sau khi lược
    Muc H=cat(G);if(!daCo.insert(chuan(H)).second)continue;
    for(int e=0;e<4;e+=1){H.T=b.T+e;if(H.T>16)break;Ban B;B.nap(H);KQ q=giai(B,k.K,true,400000);bool thap=false;for(int K2=k.K-2;K2>0;K2-=2)if(giai(B,K2,true,200000).co)thap=true;if(thap||!q.co)break;KQ r0=giai(B,k.K,false,400000);Tay y(B,11);double kh=y.kho(4000);
      printf("KHO=%.1f T=%d K=%d cost=%d nMin=%.0f la=%.1f vc=%d n=%d e=%d | ",kh,H.T,k.K,q.cost,q.nMin,log10(max(1.,q.nAll)),r0.cost<q.cost,B.n,e);for(int yy=0;yy<H.h;yy++)printf("%s%s",yy?"/":"",H.m[yy].c_str());puts("");}
    ra++;fflush(stdout);}
  fprintf(stderr,"ra %ld\n",ra);}
