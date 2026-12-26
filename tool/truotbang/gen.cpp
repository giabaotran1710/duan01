// Sinh màn Trượt băng có băng nứt. Ô: . trống  # đá  X thông  T băng mỏng  P đầu  E cờ
// g++ -O3 -o gen gen.cpp && ./gen <0 ngày|1 đêm> <hạt giống> <số giây> <ít ô mỏng nhất> <nhiều nhất> <số bước ít nhất> <cộng thêm tối đa> > a1.txt (ngày) hoặc b1.txt (đêm), rồi node chon.js <thư mục>, node kiem.js
#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u64;
mt19937_64 rng; int ri(int a,int b){return a+rng()%(b-a+1);} double rf(){return (rng()>>11)*(1.0/9007199254740992.0);}
const int DX[4]={0,0,-1,1},DY[4]={-1,1,0,0};
struct Map{int R,C;vector<char>g;int s,e; char&at(int r,int c){return g[r*C+c];}};
struct Res{int opt=0;int states=0;double dead=0;int nsol=0;int early=0;vector<int> path;bool over=false;};
// BFS trên (vị trí, trạng thái từng ô băng mỏng). crack=false: coi như băng thường
Res solve(const Map&m,bool crack,int cap,bool full){
  Res R; int n=m.g.size(); vector<int> tid(n,-1); int k=0; vector<u64> pw; u64 p=1;
  u64 ice00=0;if(crack)for(int i=0;i<n;i++)if(m.g[i]=='T'||m.g[i]=='N'||m.g[i]=='H'){tid[i]=k++;pw.push_back(p);if(m.g[i]!='T')ice00+=p*(m.g[i]=='N'?1:2);p*=3;}
  unordered_map<u64,int> id; id.reserve(cap*2); vector<u64> st; vector<int> d,par,pd; vector<array<int,4>> nx;
  auto add=[&](u64 key,int dd,int pa,int dir){auto it=id.find(key);if(it!=id.end())return it->second;int i=st.size();id[key]=i;st.push_back(key);d.push_back(dd);par.push_back(pa);pd.push_back(dir);nx.push_back({-2,-2,-2,-2});return i;};
  add(ice00*n+m.s,0,-1,-1); int best=INT_MAX,goal=-1,gd=-1; const int step[4]={-m.C,m.C,-1,1};
  for(size_t h=0;h<st.size();h++){
    if((int)st.size()>cap){R.over=true;break;}
    if(!full&&d[h]>=best)break;
    u64 key=st[h];int pos0=key%n;u64 ice0=key/n;
    for(int q=0;q<4;q++){int pos=pos0;u64 ice=ice0;bool moved=false,win=false,die=false;int last=0;
      while(true){int np=pos+step[q];char ch=m.g[np];if(ch=='#'||ch=='X')break;pos=np;moved=true;last=0;
        if(pos==m.e){win=true;break;}
        int t=tid[pos];if(t>=0){int s=(ice/pw[t])%3;if(s==2){die=true;break;}ice+=pw[t];last=s+1;}
      }
      if(!moved){nx[h][q]=-2;continue;}
      if(win){nx[h][q]=-3;if(d[h]+1<best){best=d[h]+1;goal=h;gd=q;}continue;}
      if(die||last==2){nx[h][q]=-4;continue;}
      nx[h][q]=add(ice*n+pos,d[h]+1,h,q);
    }
  }
  R.states=st.size(); if(goal<0){R.opt=0;return R;} R.opt=best;
  {int x=goal;R.path.push_back(gd);while(par[x]>=0){R.path.push_back(pd[x]);x=par[x];}reverse(R.path.begin(),R.path.end());}
  if(full&&!R.over){ // trạng thái nào còn thắng được
    int N=st.size();vector<vector<int>> rev(N);vector<char> ok(N,0);vector<int> qv;
    for(int i=0;i<N;i++)for(int q=0;q<4;q++){int t=nx[i][q];if(t>=0)rev[t].push_back(i);else if(t==-3&&!ok[i]){ok[i]=1;qv.push_back(i);}}
    vector<int> dist(N,INT_MAX);for(int x:qv)dist[x]=1;
    for(size_t h=0;h<qv.size();h++)for(int j:rev[qv[h]])if(!ok[j]){ok[j]=1;dist[j]=dist[qv[h]]+1;qv.push_back(j);}
    int dead=0;for(int i=0;i<N;i++)dead+=!ok[i];R.dead=(double)dead/N;
    // số bẫy ngay cạnh đường ngắn nhất: rời đường là kẹt hẳn hoặc rơi
    int x=0;for(int q:R.path){for(int z=0;z<4;z++)if(z!=q){int t=nx[x][z];if(t==-4||(t>=0&&!ok[t]))R.early++;}int t=nx[x][q];if(t<0)break;x=t;}
    // đếm lời giải ngắn nhất
    vector<double> cnt(N,0);cnt[0]=1;double tot=0;vector<int> ord(N);iota(ord.begin(),ord.end(),0);
    for(int i=0;i<N;i++)for(int q=0;q<4;q++){int t=nx[i][q];if(t==-3&&d[i]+1==best)tot+=cnt[i];else if(t>=0&&d[t]==d[i]+1)cnt[t]+=cnt[i];}
    R.nsol=min(tot,1e6);
  }
  return R;
}
bool dense(Map&m,int r,int c){int G[4][2]={{-1,-1},{-1,1},{1,-1},{1,1}};for(auto&g:G){int b=0;int P[4][2]={{0,0},{g[0],0},{0,g[1]},{g[0],g[1]}};for(auto&p:P){int rr=r+p[0],cc=c+p[1];if(rr<1||cc<1||rr>=m.R-1||cc>=m.C-1)continue;char ch=m.at(rr,cc);if(ch=='#'||ch=='X')b++;}if(b>=3)return true;}return false;}
bool anyDense(Map&m){for(int r=1;r<m.R-2;r++)for(int c=1;c<m.C-2;c++){int b=0;for(int a=0;a<2;a++)for(int d=0;d<2;d++){char h=m.at(r+a,c+d);b+=(h=='#'||h=='X');}if(b>=4)return true;}return false;}
Map base(bool night){Map m;m.R=night?ri(13,17):ri(12,16);m.C=night?ri(12,14):ri(11,13);double ch=night?.24+rf()*.12:.18+rf()*.12;m.g.assign(m.R*m.C,'.');
  for(int r=0;r<m.R;r++)for(int c=0;c<m.C;c++)if(!r||!c||r==m.R-1||c==m.C-1)m.at(r,c)='#';
  for(int r=1;r<m.R-1;r++)for(int c=1;c<m.C-1;c++)if(rf()<ch&&!dense(m,r,c))m.at(r,c)=rf()<.72?'#':'X';
  do m.s=ri(0,m.g.size()-1);while(m.g[m.s]!='.'); m.g[m.s]='P'; m.e=-1; return m;}
// bỏ băng nứt: độ dài khi coi hồ là băng dày, và đường đó có rơi không
bool naiveDies(const Map&m,const vector<int>&path){vector<int> s(m.g.size(),0);for(size_t i=0;i<s.size();i++)s[i]=m.g[i]=='N'?1:m.g[i]=='H'?2:0;int pos=m.s;const int step[4]={-m.C,m.C,-1,1};
  for(int q:path){int last=0;while(true){int np=pos+step[q];char ch=m.g[np];if(ch=='#'||ch=='X')break;pos=np;last=0;if(pos==m.e)return false;if(strchr("TNH",m.g[pos])){if(s[pos]==2)return true;last=++s[pos];}}if(last==2)return true;}return false;}
int main(int ac,char**av){ bool night=atoi(av[1]);int seed=atoi(av[2]);double secs=atof(av[3]);int kmin=atoi(av[4]),kmax=atoi(av[5]);int want=atoi(av[6]);rng.seed(seed);
  auto T0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-T0).count();};
  while(el()<secs){
    // gốc: vài chục thế thường, lấy thế dài nhất
    Map b;int bo=0;for(int i=0;i<60;i++){Map m=base(night);
      // cờ ở chỗ xa nhất (BFS thường)
      vector<int> cand;for(int j=0;j<(int)m.g.size();j++)if(m.g[j]=='.')cand.push_back(j);
      for(int t=0;t<6;t++){m.e=cand[ri(0,cand.size()-1)];char o=m.g[m.e];m.g[m.e]='E';Res r=solve(m,false,1000,false);if(r.opt>bo){bo=r.opt;b=m;}m.g[m.e]=o;}}
    if(bo<8)continue;
    int k=ri(kmin,kmax);auto put=[&](Map&m){for(int i=0;i<200;i++){int j=ri(0,m.g.size()-1);if(m.g[j]=='.'){double z=rf();m.g[j]=z<.5?'T':z<.82?'N':'H';return;}}};
    for(int i=0;i<k;i++)put(b);
    int tgt=want+ri(0,atoi(av[7])),gmin=4; if(tgt>want+atoi(av[7])*.6)gmin=6; auto score=[&](Map&m,Res&A,Res&N)->double{ if(anyDense(m))return -1; A=solve(m,true,40000,false);if(!A.opt||A.over)return -1;N=solve(m,false,1000,false);
      int gap=A.opt-N.opt; return min(A.opt,tgt+2)*1.0+min(gap,14)*1.2;};
    Res A,N;double cur=score(b,A,N);Map best=b;double bs=cur;
    for(int it=0;it<1500&&el()<secs*1.05;it++){Map m=b;int op=ri(0,9);
      auto pick=[&](const char*set){for(int i=0;i<300;i++){int r=ri(1,m.R-2),c=ri(1,m.C-2);if(strchr(set,m.at(r,c)))return r*m.C+c;}return -1;};
      if(op==0){int a=pick("TNH");if(a<0)continue;double z=rf();m.g[a]=z<.5?'T':z<.82?'N':'H';}else if(op<4){int a=pick("TNH"),z=pick(".");if(a<0||z<0)continue;swap(m.g[a],m.g[z]);}
      else if(op<6){int a=pick("#X"),z=pick(".");if(a<0||z<0)continue;swap(m.g[a],m.g[z]);}
      else if(op<7){int a=pick("#X");if(a<0)continue;m.g[a]='.';}
      else if(op<8){int a=pick(".");if(a<0)continue;m.g[a]=rf()<.7?'#':'X';}
      else if(op<9){int z=pick(".");if(z<0)continue;swap(m.g[m.e],m.g[z]);m.e=z;}
      else {int z=pick(".");if(z<0)continue;swap(m.g[m.s],m.g[z]);m.s=z;}
      Res a2,n2;double s=score(m,a2,n2);double temp=1.2*(1-it/1500.0)+.05;
      if(s>=cur||(s>0&&rf()<exp((s-cur)/temp))){b=m;cur=s;if(s>bs){bs=s;best=m;}}
      if(it==500&&bs<0)break; if(s>=cur&&a2.opt>=tgt&&a2.opt<=tgt+2&&a2.opt-n2.opt>=gmin){bs=1e9;best=m;break;}
    }
    if(getenv("DBG"))fprintf(stderr,"t=%.1f bo=%d k=%d bs=%.1f\n",el(),bo,k,bs); if(bs<0)continue; Map&m=best; A=solve(m,true,1200000,true);N=solve(m,false,1000,false); if(getenv("DBG"))fprintf(stderr,"bs=%g over=%d opt=%d N=%d st=%d nd=%d\n",bs,A.over,A.opt,N.opt,A.states,naiveDies(m,N.path)); if(bs<1e8||A.over||!naiveDies(m,N.path))continue;
    // bỏ ô mỏng không ai chạm tới / không đổi gì: giữ, nhưng đếm số ô thật sự có tác dụng
    string s;for(char c:m.g)s+=c; string p;for(int q:A.path)p+="UDLR"[q];
    printf("{\"R\":%d,\"C\":%d,\"opt\":%d,\"thuong\":%d,\"tt\":%d,\"ket\":%.3f,\"bay\":%d,\"ng\":%d,\"k\":%d,\"m\":\"%s\",\"p\":\"%s\"}\n",m.R,m.C,A.opt,N.opt,A.states,A.dead,A.early,A.nsol,(int)(count(s.begin(),s.end(),'T')+count(s.begin(),s.end(),'N')+count(s.begin(),s.end(),'H')),s.c_str(),p.c_str());fflush(stdout);
  }
}
