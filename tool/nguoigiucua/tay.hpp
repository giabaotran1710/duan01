// Người chơi mô phỏng: nghĩ theo "đi tới đâu", không tính trước nhiều. Đo độ khó = -log2(xác suất qua màn)
#pragma once
#include "giai.hpp"
struct Tay{const Ban&B;mt19937 r;int D[2][64][64];vector<int> moc[2];vector<int> gc,rc;vector<int> hoc;
  Tay(const Ban&b,int seed):B(b),r(seed){
    for(int s=0;s<2;s++){int d=s?-1:1;for(int a=0;a<B.n;a++){for(int z=0;z<B.n;z++)D[s][a][z]=99;deque<int>q{a};D[s][a][a]=0;while(q.size()){int u=q.front();q.pop_front();for(int v:B.ke[u])if(D[s][a][v]>D[s][a][u]+1&&(!B.pha[v]||B.pha[v]==d)){D[s][a][v]=D[s][a][u]+1;q.push_back(v);}}}}
    for(int i=0;i<B.n;i++){if(B.gcan[i])gc.push_back(i);if(B.rcan[i])rc.push_back(i);if(B.ke[i].size()==2)hoc.push_back(i);}
  }
  double rf(){return r()/4294967296.0;}
  int P[8][24];u64 occ[24];int seg,t,dir,pos;int buoc;
  bool di(int q){int u=t+dir;if(u<0||u>B.T)return false;if(B.pha[q]&&B.pha[q]!=dir)return false;if(occ[u]>>q&1)return false;
    for(int s=0;s<seg;s++)if(P[s][t]==q&&P[s][u]==pos&&q!=pos)return false;
    int c=B.cua[q];if(c>=4&&(occ[u]&B.mNut[c]))return false;int k=B.nut[q];if(k>=4){for(int i=0;i<B.n;i++)if(B.cua[i]==k&&(occ[u]>>i&1))return false;}
    t=u;pos=q;P[seg][t]=q;occ[t]|=1ull<<q;buoc++;return true;}
  bool no(){for(int u=0;u<=B.T;u++)for(int i=0;i<B.n;i++)if((occ[u]>>i&1)&&B.cua[i]&&B.cua[i]<4&&((occ[u]&B.mNut[B.cua[i]])!=B.mNut[B.cua[i]]))return true;return false;}
  bool noNut(int q,int u){int k=B.nut[q];if(!k||k>3||(occ[u]>>q&1))return false;for(int i=0;i<B.n;i++)if((occ[u]>>i&1)&&B.cua[i]==k)return true;return false;}
  bool mot(){memset(P,-1,sizeof P);memset(occ,0,sizeof occ);seg=0;t=0;dir=1;pos=B.start;P[0][0]=pos;occ[0]=1ull<<pos;buoc=0;int vong=0;
    while(vong++<30&&buoc<70){
      int s=dir>0?0:1;
      // tới được lối ra?
      if(B.rcan[pos]&&dir==B.raMau&&!no())return true;
      // chọn đích
      int dich=-1;double u=rf();
      // có nợ có thể trả ở phía trước (theo chiều thời gian)
      vector<pair<int,int>> tra;for(int q=0;q<B.n;q++)if(B.nut[q]&&B.nut[q]<4)for(int k=t+dir;k>=0&&k<=B.T;k+=dir)if(noNut(q,k)&&D[s][pos][q]<=abs(k-t)){tra.push_back({q,k});break;}
      int choT=-1;
      if(tra.size()&&u<.72){auto x=tra[r()%tra.size()];dich=x.first;choT=x.second;}
      else{double v=rf();if(v<.42&&seg<5)dich=gc[r()%gc.size()];else if(v<.72&&dir==B.raMau)dich=rc[r()%rc.size()];else if(v<.86&&hoc.size())dich=hoc[r()%hoc.size()];else dich=r()%B.n;}
      if(D[s][pos][dich]>=99)continue;
      int w=rf()<.62?0:1+r()%3;if(rf()<.05)w+=r()%4;while(w--)if(!di(pos))break;
      int kt=0;while(pos!=dich&&kt<4){vector<int> c;for(int v:B.ke[pos])if(v!=pos&&D[s][v][dich]<D[s][pos][dich])c.push_back(v);if(c.empty())break;int q=c[r()%c.size()];if(!di(q)){kt++;if(!di(pos))break;}else kt=0;}
      if(choT>=0&&pos==dich)while(t!=choT)if(!di(pos))break;
      if(choT>=0&&pos==dich){ // giữ tiếp nếu nhịp kề cũng nợ
        while(t+dir>=0&&t+dir<=B.T&&noNut(pos,t+dir))if(!di(pos))break;}
      if(B.gcan[pos]&&(P[seg][t-dir>=0&&t-dir<=B.T?t-dir:t]>=0)&&rf()<(dir==B.raMau&&!no()?.15:.8)&&seg<6){seg++;dir=-dir;P[seg][t]=pos;}
    }
    return false;}
  double kho(int N){int ok=0;for(int i=0;i<N;i++)ok+=mot();return -log2((ok+.5)/N);}
};
