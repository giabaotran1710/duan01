import json,sys,re
R=[json.loads(l) for i in range(4) for l in open('dd%d.jsonl'%i)]
def kk(r): return r['kho'] if r['kho']<16 else 16+(r['n']-20)*.15-r['la']*.3
def nhan(r): return 'k%.1f T%d n%d la%.1f\ncho%d no%d mo%d th%d'%(kk(r),r['T'],r['n'],r['la'],r['cho'],r['no'],r['mo'],r['thua'])
def bang(L,cot=7):
    for i in range(0,len(L),cot):
        g=L[i:i+cot];H=max(r['h'] for r in g);b=[]
        for j,r in enumerate(g):
            b.append([('[%d]'%(i+j)).ljust(19)]+[x.ljust(19) for x in nhan(r).split('\n')]+[x.ljust(19) for x in r['m'].split('/')]+[' '*19]*(H-r['h'])+[r['s'][:18].ljust(19),r['s'][18:36].ljust(19),r['s'][36:].ljust(19)])
        for y in range(len(b[0])): print(' '.join(c[y] for c in b))
def ten(r): # hình phòng để so khác nhau
    return re.sub('[^#/]','.',r['m'])
def khac(L,N,xa=2):
    out=[];sh=set();mm=set()
    for r in L:
        if ten(r) in sh or r['m'] in mm: continue
        out.append(r);sh.add(ten(r));mm.add(r['m'])
        if len(out)>=N: break
    return out
if __name__=='__main__':
    t,a,b,N=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]);dk=sys.argv[5] if len(sys.argv)>5 else 'True'
    L=[r for r in R if r['t'] in t.split(',') and a<=kk(r)<b and eval(dk,{},r)]
    L.sort(key=lambda r:(r['la']-r['n']*.12+r['thua']*.7+max(0,r['cho']-3)*.6))
    print(len(L));bang(khac(L,N))
