// Tìm số bước ít nhất thật của từng phòng: xét mọi số bản thân (1, 3, 5, 7 hoặc 2, 4, 6), không dừng ở số đầu tiên có lời giải.
// Đọc mỗi dòng "mã T b bản_đồ"; chỉ phòng có cách ngắn hơn số đang ghi mới in "MOI mã bước K" kèm chỗ đứng từng nhịp.
// TOIDA là số bản thân lớn nhất được xét; 7 rất chậm với phòng lớn.
#include "giai.hpp"
#ifndef TOIDA
#define TOIDA 6
#endif
int main(){
  int id,T,b;string m;
  while(cin>>id>>T>>b>>m){
    Muc M;M.T=T;string r;for(char c:m+"/"){if(c=='/'){M.m.push_back(r);r="";}else r+=c;}M.h=M.m.size();M.w=M.m[0].size();
    Ban B;if(!B.nap(M)){printf("HONG %d\n",id);continue;}
    int tot=b,tk=0;
    for(int K=1;K<=TOIDA;K++){if((K%2==1)!=(B.raMau==1))continue;KQ q=giai(B,K,true,3000000);if(q.cost==-1){printf("QUA %d %d\n",id,K);continue;}if(q.co&&q.cost<tot){tot=q.cost;tk=K;}}
    if(tk){KQ q=giai(B,tk,true,3000000,true);printf("MOI %d %d %d",id,tot,tk);for(auto&v:q.duong){printf(" ");for(int i=0;i<tk;i++)printf("%s%d",i?",":"",v[i]<60?B.cell[v[i]]:-1);}printf("\n");}
    printf("XONG %d\n",id);fflush(stdout);
  }
}
