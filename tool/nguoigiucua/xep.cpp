// đọc các dòng ứng viên (có "| bản đồ"), in độ khó theo từng T nới
#include "tay.hpp"
int main(int c,char**v){int N=c>1?atoi(v[1]):20000;string l;set<string> co;while(getline(cin,l)){size_t p=l.find('|');string m=p==string::npos?l:l.substr(p+2);if(!co.insert(m).second)continue;int T0=0;size_t q=l.find("T=");if(q!=string::npos)T0=atoi(l.c_str()+q+2);int K=3;q=l.find("K=");if(q!=string::npos)K=atoi(l.c_str()+q+2);
    Muc L;string s;stringstream ss(m);while(getline(ss,s,'/'))L.m.push_back(s);L.h=L.m.size();L.w=L.m[0].size();
    printf("%s",m.c_str());for(int e=0;e<=3;e++){L.T=T0+e;if(L.T>16)break;Ban B;B.nap(L);KQ k=giai(B,K,true,400000);Tay y(B,7);printf(" | T%d n%d la%.1f KHO %.1f",L.T,k.cost,log10(max(1.,k.nAll)),y.kho(N));}puts("");}}
