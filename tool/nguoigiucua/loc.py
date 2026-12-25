import re,glob,random
D={}
for f in glob.glob('kho/*.txt'):
    ten=f[4:-4]
    for l in open(f):
        m=re.match(r'KHO=(\S+) T=(\d+) K=(\d+) cost=(\d+) nMin=(\d+) la=(\S+) vc=(\d) n=(\d+) e=(\d) \| (\S+)',l)
        if not m: continue
        k=m.group(10); D.setdefault(k,{'pool':ten,'K':int(m.group(3)),'n':int(m.group(8)),'v':{}})
        D[k]['v'][int(m.group(9))]=dict(kho=float(m.group(1)),T=int(m.group(2)),cost=int(m.group(4)),nmin=int(m.group(5)),la=float(m.group(6)),vc=int(m.group(7)))
def loai(k,d):
    s=k
    co=lambda c:c in s
    if d['K']>=4: return 'dai'
    if co('X') or co('Y') : return 'sap'
    if co('+') or co('-'): return 'mau'
    if s.count('a')>1 or s.count('b')>1: return 'doi'
    if co('B'): return 'hai'
    return 'mot%d'%d['K']
import collections
C=collections.defaultdict(list)
for k,d in D.items(): C[loai(k,d)].append((k,d))
for t in C: print(t,len(C[t]))
random.seed(1)
out=[]
for t,L in C.items():
    def q(x):
        k,d=x; v=d['v'].get(0) or d['v'][min(d['v'])]
        return v['cost']*.6+v['kho']*1.2-max(0,v['la']-2)*3-max(0,d['n']-14)*1.5-max(0,len(__import__('math').log10(max(1,v['nmin'])).__class__.__name__)*0)-(2 if v['nmin']>8 else 0)+v['vc']*2
    L.sort(key=q,reverse=True)
    n=260 if t in('mot2','mot3','hai','mau','sap','doi') else 200
    ch=L[:n]+random.sample(L[n:],min(60,max(0,len(L)-n)))
    for k,d in ch:
        e=min(d['v']); out.append('T=%d K=%d %s | %s'%(d['v'][e]['T']-e,d['K'],t,k))
open('ung.txt','w').write('\n'.join(out)+'\n'); print(len(out))
