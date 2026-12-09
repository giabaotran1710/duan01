"""Nén lưới JSON thành chuỗi base64: vị trí Int16 (x1000), pháp tuyến Int8, chỉ số màu Uint8, tam giác Uint16."""
import json, base64, struct, sys
def pack(d, q=1000):
    pal=[]; ci=[]
    for k in range(len(d['c'])//3):
        c=tuple(d['c'][k*3:k*3+3])
        if c not in pal: pal.append(c)
        ci.append(pal.index(c))
    n=len(d['p'])//3
    P=struct.pack('<%dh'%(n*3), *[max(-32767,min(32767,round(v*q))) for v in d['p']])
    N=struct.pack('<%db'%(n*3), *[max(-127,min(127,round(v*127))) for v in d['n']])
    C=bytes(ci)
    I=struct.pack('<%dH'%len(d['i']), *d['i'])
    hexc=['#%02x%02x%02x'%tuple(round((((x**(1/2.4))*1.055-0.055) if x>0.0031308 else x*12.92)*255) for x in c) for c in pal]
    b=lambda x: base64.b64encode(x).decode()
    return {'q':q,'pal':hexc,'p':b(P),'n':b(N),'c':b(C),'i':b(I)}
if __name__=='__main__':
    out={}
    for a in sys.argv[2:]:
        name,f=a.split('=')
        out[name]=pack(json.load(open(f)))
    open(sys.argv[1],'w').write(json.dumps(out,separators=(',',':')))
