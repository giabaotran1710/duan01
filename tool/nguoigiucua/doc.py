import re,json,collections
U={}
for l in open('ung.txt'):
    a,m=l.rstrip('\n').split(' | ');p=a.split();U[m]=(p[2],int(p[1][2:]))
R=[]
for l in open('cham.txt'):
    s=l.rstrip('\n').split(' | ');m=s[0]
    if m not in U: continue
    for x in s[1:]:
        q=re.match(r'T(\d+) n(-?\d+) la(\S+) KHO (\S+)',x)
        if q: R.append(dict(m=m,t=U[m][0],K=U[m][1],T=int(q[1]),n=int(q[2]),la=float(q[3]),kho=float(q[4]),o=sum(c not in '#/M<>' for c in m),w=len(m.split('/')[0]),h=len(m.split('/'))))
json.dump(R,open('de.json','w'))
C=collections.defaultdict(list)
for r in R: C[r['t']].append(r)
def pct(a,p): a=sorted(a);return a[int(p*(len(a)-1))]
for t,L in C.items():
    print(t,len(L),'n',[pct([r['n'] for r in L],p) for p in(0,.25,.5,.75,1)],'kho',[pct([r['kho'] for r in L],p) for p in(0,.1,.25,.5,.75,1)],'la',[pct([r['la'] for r in L],p) for p in(0,.25,.5,.75,1)],'o',[pct([r['o'] for r in L],p) for p in(0,.25,.5,.75,1)])
