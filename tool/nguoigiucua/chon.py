import json,re,sys,random
from xemde import R,kk,bang,ten
from difflib import SequenceMatcher as SM
# khe: (canh, loại, độ khó nhắm, điều kiện)
KHE=[
(1,'mot2',4.6,'no==1 and mo==0 and n>=11'),(1,'mot2',5.8,'mo==1'),(1,'mot2',7.4,'no==1 and n>=14'),(1,'mot2',9.2,'mo==1 and n>=16'),
(2,'mot3',4.6,'K==3'),(2,'mot3',6.4,'K==3 and mo==1 and no==0'),(2,'mot3',8.2,'K==3 and no==1 and mo==1'),(2,'mot3',9.8,'K==3 and mo==2'),(2,'mot3',11.4,'K==3 and no==1'),(2,'mot3',13,'K==3 and mo>=1 and no==0'),(2,'mot3',14.6,'K==3 and no==2'),(2,'mot3',16.8,'K==3 and no>=1 and n>=26'),
(3,'hai',6.4,'K==2'),(3,'hai',8.2,'K==2 and no==2'),(3,'hai',9.9,'K==3'),(3,'hai',11.5,'K==2 and mo==2'),(3,'hai',12.9,'K==3 and no>=2'),(3,'hai',14.4,'K==3 and mo>=2'),(3,'hai',16.2,'K==3 and no>=1'),(3,'hai',17.8,'K==3 and n>=30'),
(4,'mau',4.4,'K==2 and n>=10'),(4,'mau',7,'K==2 and mo==1'),(4,'mau',9,'K==3'),(4,'mau',11,'K==2 and no==1 and mo==1'),(4,'mau',12.8,'K==3'),(4,'mau',14.4,'K==3'),(4,'mau',16.2,'K==3 and no==1'),(4,'mau',17.8,'K==3 and n>=30'),
(5,'sap',5.2,'K==2'),(5,'doi',6,'K==3'),(5,'sap',8.6,'K==3'),(5,'doi',11,'K==3 and mo>=1'),(5,'sap',13,'K==3 and no>=1'),(5,'doi',14.6,'K==3'),(5,'sap',16.6,'K==3'),(5,'doi',17.6,'K==3 and n>=30'),
(6,'dai',7.8,'K==4'),(6,'dai',10.4,'K==5'),(6,'dai',12.6,'K==4 and no>=2'),(6,'hai',17,'K==3 and mo>=3'),(6,'dai',15,'K==5'),(6,'mau',17.6,'K==3'),(6,'sap',17.2,'K==3'),(6,'dai',17,'K==4 and mo>=3'),
]
L0=[r for r in R if r['choLau']<=3]
def sim(a,b):
    x=SM(None,ten(a),ten(b)).ratio()*.5+SM(None,a['s'],b['s']).ratio()*.5
    return x
da=[]
for c,t,k,dk in KHE:
    best=None
    for r in L0:
        if r['t']!=t or abs(kk(r)-k)>1.3 or not eval(dk,{},r): continue
        if any(r['m']==d['m'] for d in da): continue
        s=-abs(kk(r)-k)*1.6-r['la']*.9-r['thua']*1.1-max(0,r['cho']-2)*.55-max(0,r['o']-11)*.5-max(0,max(r['w'],r['h'])-7)*1.5+min(r['n'],34)*.05
        s-=max([sim(r,d) for d in da[-9:]] or [0])*4
        if best is None or s>best[0]: best=(s,r)
    if best is None: print('KHÔNG CÓ',c,t,k,dk); continue
    r=dict(best[1]);r['c']=c;da.append(r)
json.dump(da,open('chon.json','w'))
for c in range(1,7):
    print('===== CANH',c);bang([r for r in da if r['c']==c],8)
