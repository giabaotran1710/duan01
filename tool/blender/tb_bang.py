# Vẽ mặt hồ băng, tuyết và ba tình trạng băng mỏng bằng numpy.  python3 tb_bang.py <thư mục ra> [ho tuyet o]
import sys, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
RA=sys.argv[1]; VIEC=sys.argv[2:] or ['ho','tuyet','o']; os.makedirs(RA,exist_ok=True); O=72; W,H=15*O,17*O
rg=np.random.default_rng(11)
def fbm(w,h,co,oc=6,g=.5,ty=1.0,sd=0):
    """nhiễu nhiều tầng, co = cỡ mảng to nhất (px), ty = kéo dài theo ngang"""
    r=np.random.default_rng(sd); o=np.zeros((h,w)); a=1;t=0
    for i in range(oc):
        c=max(co/2**i,1.5); gh,gw=int(h/c)+4,int(w/(c*ty))+4; n=r.standard_normal((gh,gw))
        yy,xx=np.mgrid[0:h,0:w]; o+=a*nd.map_coordinates(n,[yy/c+1,xx/(c*ty)+1],order=3,mode='reflect'); t+=a*a; a*=g
    return o/math.sqrt(t)
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)])/255.
def tron(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def ss(x,a,b):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def luu(a,ten,alpha=None):
    a=np.clip(a,0,1); im=(a*255+.5).astype('uint8')
    if alpha is not None: im=np.dstack([im,(np.clip(alpha,0,1)*255+.5).astype('uint8')])
    Image.fromarray(im).save(f'{RA}/{ten}.png')
def anhsang(z,dx=.62,dy=.55,m=1.0): # tô nổi theo độ cao, nắng từ trên-trái
    gy,gx=np.gradient(z); return (gx*dx+gy*dy)*m
# ================= mặt hồ =================
def ho():
    A=fbm(W,H,330,6,.5,1.25,1); B=fbm(W,H,150,6,.55,1.6,2); Cc=fbm(W,H,46,5,.6,1,3)
    sau,giua,nhat,sua=hx('#2b6f95'),hx('#4c96b8'),hx('#7dbdd4'),hx('#c3e2ec')
    t=np.clip(.5+.23*A+.07*B,0,1); c=tron(np.broadcast_to(sau,(H,W,3)),giua,ss(t,.08,.5)); c=tron(c,nhat,ss(t,.45,.92))
    mo=ss(.5*A+.6*B+.22*Cc,.75,2.1); c=tron(c,sua,mo*.62) # vệt băng đục
    # nứt sâu: mặt nứt là tấm mờ cắm xéo xuống, mép trên là đường trắng
    S=2; sau_=np.zeros((H,W)); mat=np.zeros((H,W)); toi=np.zeros((H,W))
    def di(x,y,g,L,b=0):
        P=[(x,y)]; w=g; n=int(L/9)
        for i in range(n):
            w+=rg.normal(0,.10)-(w-g)*.06
            if rg.random()<.05: w+=rg.normal(0,.5)
            x+=9*math.cos(w); y+=9*math.sin(w); P.append((x,y))
            if b<2 and rg.random()<(.045 if b==0 else .03): yield from di(x,y,w+rg.choice([-1,1])*rg.uniform(.45,1.2),L*rg.uniform(.2,.5),b+1)
            if not(-60<x<W+60 and -60<y<H+60): break
        yield P,b
    V=[]
    for i in range(13):
        s=rg.integers(4); x,y=[(rg.uniform(0,W),-20),(rg.uniform(0,W),H+20),(-20,rg.uniform(0,H)),(W+20,rg.uniform(0,H))][s]
        g=math.atan2(rg.uniform(.15,.85)*H-y,rg.uniform(.15,.85)*W-x); V+=list(di(x,y,g,rg.uniform(500,1500)))
    for P,b in V:
        dv=np.array([rg.uniform(-26,26),rg.uniform(8,34)])*(1,.7,.45)[b]; K=12; dam=rg.uniform(.35,1)
        for k in range(K):
            L=Image.new('L',(W,H)); d=ImageDraw.Draw(L); o=dv*(k+.5)/K; d.line([(x+o[0],y+o[1]) for x,y in P],fill=255,width=3,joint='curve'); sau_+=np.asarray(L,float)/255*.17*dam*(1-k/K)**1.3
        L=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(L)
        q0=rg.uniform(0,9)
        for i in range(len(P)-1):
            u=.5+.5*math.sin(i*.23+q0)*math.sin(i*.071+q0*2); d.line([(P[i][0]*S,P[i][1]*S),(P[i+1][0]*S,P[i+1][1]*S)],fill=int(255*min(1,dam*(.65+.5*u))),width=max(2,round(((3+6*u),(2+4*u),(2+2*u))[b]*min(1,(len(P)-i)/6))),joint='curve')
        l=np.asarray(L.resize((W,H),Image.BOX),float)/255; mat=np.maximum(mat,l); toi=np.maximum(toi,np.roll(l,(2,2),(0,1)))
    sau_=nd.gaussian_filter(np.clip(sau_,0,.85),1.0)*(.72+.28*np.clip(1+.5*Cc,0,1.6)); c=tron(c,hx('#d5eef6'),np.clip(sau_*.72,0,1))
    # chùm bọt khí chìm
    B_=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(B_)
    for _ in range(34):
        x0,y0=rg.uniform(0,W),rg.uniform(0,H); q=rg.uniform(10,42)
        for _ in range(int(rg.uniform(8,34))):
            x,y=x0+rg.normal(0,q),y0+rg.normal(0,q*.7); r=rg.uniform(.7,3.4)*rg.uniform(.6,1); f=int(rg.uniform(60,170))
            d.ellipse([(x-r)*S,(y-r*.8)*S,(x+r)*S,(y+r*.8)*S],fill=f)
            if r>1.6: d.ellipse([(x-r*.55)*S,(y-r*.35)*S,(x+r*.75)*S,(y+r*.7)*S],fill=f//3)
    c=tron(c,hx('#e6f6fb'),np.asarray(B_.resize((W,H),Image.BOX),float)/255*.6)
    c=c*(1-.20*toi[...,None]*(1-mat[...,None])); c=tron(c,hx('#f6fdff'),np.clip(mat*.92,0,1))
    # vết lưỡi giày cũ, mảnh và cong
    G=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(G)
    for _ in range(150):
        x,y,g,k=rg.uniform(0,W),rg.uniform(0,H),rg.uniform(0,6.28),rg.normal(0,.05); P=[]
        for i in range(int(rg.uniform(8,34))):
            P.append((x*S,y*S)); g+=k; x+=6*math.cos(g); y+=6*math.sin(g)
        d.line(P,fill=int(rg.uniform(40,130)),width=1)
    c=tron(c,np.ones(3),np.asarray(G.resize((W,H),Image.BOX),float)/255*.55)
    # mặt băng hơi gợn, sương muối li ti
    z=nd.gaussian_filter(fbm(W,H,26,4,.55,1.4,9),1); c=c*(1+.035*np.clip(anhsang(z,m=3),-1,1)[...,None]); c=c+rg.normal(0,.010,(H,W,1))
    # tuyết gió thổi vương trên băng
    T=fbm(W,H,210,7,.52,2.0,21)+.35*fbm(W,H,30,4,.6,3.2,22); a=ss(T,1.15,2.3)*(.62+.38*ss(fbm(W,H,40,4,.6,4.0,23),-.9,.9)); n=np.clip(.965+.05*anhsang(nd.gaussian_filter(a*6+T,2),m=1.2),.80,1.03)
    bong=np.roll(nd.gaussian_filter(a,2.5),(3,4),(0,1))*(1-a); c=c*(1-.16*bong[...,None]); c=tron(c,np.stack([n*.955,n*.978,n*1.0],-1),a*.80)
    # ánh trời loáng chéo
    yy,xx=np.mgrid[0:H,0:W]; u=(xx/W*.8+yy/H*.6); lo=np.exp(-((u-.42+.03*B)/.11)**2)*.16+np.exp(-((u-.70+.03*A)/.05)**2)*.08; c=1-(1-c)*(1-lo[...,None])
    luu(c,'ho')
# ================= nền tuyết quanh hồ =================
def tuyet():
    n=768 # lặp được: trộn mép
    z0=fbm(n*2,n*2,200,8,.5,1.7,31)*13+fbm(n*2,n*2,22,4,.6,1.5,32)*.8; z0=nd.gaussian_filter(z0,.8)
    w=ss(np.arange(n)/n,0,1); X_=z0[:n,n:2*n]*(1-w)[None]+z0[:n,:n]*w[None]; Y_=z0[n:2*n,n:2*n]*(1-w)[None]+z0[n:2*n,:n]*w[None]; Z=Y_*(1-w)[:,None]+X_*w[:,None]
    e=np.pad(Z,8,mode='wrap'); s=np.clip(.5+anhsang(e,m=.62)[8:-8,8:-8],0,1)
    c=tron(tron(np.broadcast_to(hx('#a9c4e4'),(n,n,3)),hx('#dfeaf7'),ss(s,.12,.52)),hx('#fffdf8'),ss(s,.5,.86)); r=np.random.default_rng(5); c=c+r.normal(0,.008,(n,n,1)); c[r.random((n,n))>.9992]=1.15
    luu(c,'tuyet')
# ================= ô băng mỏng =================
N=176; Q=4; TAM=N/2; O2=144 # ảnh 176 px, một ô = 144 px
def hinh(sd,ban=.468,rang=.022,goc=3.4): # mặt nạ ô vuông bo tròn, mép gợn
    yy,xx=np.mgrid[0:N,0:N]; x=(xx-TAM+.5)/O2; y=(yy-TAM+.5)/O2; r=(np.abs(x)**goc+np.abs(y)**goc)**(1/goc); a=np.arctan2(y,x); g=np.random.default_rng(sd)
    w=sum(g.normal(0,1)/k*np.cos(k*a+g.uniform(0,6.3)) for k in range(2,11)); return ban+rang*w-r,x,y
def nut(sd): # vết nứt toả: tia và vòng
    g=np.random.default_rng(sd); cx,cy=g.uniform(-.09,.09,2); m=int(g.integers(8,10)); G=np.sort(np.arange(m)*6.283/m+g.normal(0,.16,m)); D=[]; T=[]
    for a in G:
        P=[(cx,cy)]
        for q in (.06,.12,.19,.25,.32,.38,.46,.56):
            b=a+g.normal(0,.07); P.append((cx+math.cos(b)*q,cy+math.sin(b)*q))
        T.append(P); D.append((P,3))
        if g.random()<.6:
            i=int(g.integers(3,6)); b=a+g.choice([-1,1])*.6; x,y=P[i]; D.append(([(x,y),(x+math.cos(b)*.10,y+math.sin(b)*.10),(x+math.cos(b+.2)*.2,y+math.sin(b+.2)*.2)],2))
    for i in range(m):
        for v,j in ((0,2),(1,4),(2,6)):
            if g.random()<(.72,.62,.45)[v]:
                p,q=T[i][j],T[(i+1)%m][j]; D.append(([p,((p[0]+q[0])/2+g.normal(0,.012),(p[1]+q[1])/2+g.normal(0,.012)),q],2))
    return D
def ve(D,he=1.0,doi=(0,0)):
    L=Image.new('L',(N*Q,N*Q)); d=ImageDraw.Draw(L)
    for P,w in D: d.line([((x*O2+TAM+doi[0])*Q,(y*O2+TAM+doi[1])*Q) for x,y in P],fill=255,width=max(1,int(w*he*Q)),joint='curve')
    return np.asarray(L.resize((N,N),Image.BOX),float)/255
def nuoc_trong(sd):
    f,x,y=hinh(sd); A=fbm(N,N,60,4,.5,1.2,sd+50); c=tron(np.broadcast_to(hx('#11506c'),(N,N,3)),hx('#2b83a3'),np.clip(ss(f,.20,.0)*.8+.16*A,0,1))
    a=ss(f,-.006,.012); vien=np.exp(-((f-.014)/.011)**2); trong=np.exp(-((f-.055)/.03)**2); c=tron(c,hx('#5fb3cc'),trong*.42)
    lo=np.exp(-(((x*.8+y*.6)+.16+.02*A)/.045)**2)*.26+np.exp(-(((x*.8+y*.6)+.045)/.016)**2)*.15; c=1-(1-c)*(1-(lo*ss(f,.02,.10))[...,None])
    return c,a,vien,f,x,y
def mong(i):
    c,a,vien,f,x,y=nuoc_trong(100+i); g=np.random.default_rng(i); L=Image.new('L',(N*Q,N*Q)); d=ImageDraw.Draw(L)
    for _ in range(11): # bọt khí kẹt dưới lớp băng trong
        px,py=TAM+g.normal(0,28),TAM+g.normal(6,28); r=g.uniform(1.6,5.6); d.ellipse([(px-r)*Q,(py-r*.85)*Q,(px+r)*Q,(py+r*.85)*Q],outline=230,width=int(1.5*Q),fill=70)
    c=tron(c,hx('#d8f3fb'),np.asarray(L.resize((N,N),Image.BOX),float)/255*.75*ss(f,.03,.07)); c=tron(c,hx('#d9f1f8'),vien*.9); luu(c,f'mong{i}',a)
def danut(i):
    c,a,vien,f,x,y=nuoc_trong(100+i); D=nut(300+i); trong=ss(f,.0,.02)
    L=Image.new('L',(N*2,N*2),0); d=ImageDraw.Draw(L) # các mảng nghiêng nhẹ: sáng tối lệch nhau
    for P,w in D: d.line([((px*O2+TAM)*2,(py*O2+TAM)*2) for px,py in P],fill=255,width=2)
    lb,k=nd.label(np.asarray(L)<60); g=np.random.default_rng(i+9); v=np.append(0,g.uniform(-1,1,k)); m=v[lb][::2,::2]; c=np.clip(c*(1-.10+.16*m[...,None])+.02*np.maximum(m,0)[...,None],0,1)
    c=c*(1-.55*(ve(D,1.5,(2.2,2.6))*trong)[...,None]); c=tron(c,hx('#bfe6f2'),nd.gaussian_filter(ve(D,2.6),2.2)*.50*trong); c=tron(c,hx('#ffffff'),np.clip(ve(D,1.55)*1.1,0,1)*trong); c=tron(c,hx('#eaf8fc'),vien*.95); luu(c,f'nut{i}',a)
def ho_nuoc(i):
    g=np.random.default_rng(500+i); m=15; an=np.sort(np.arange(m)*6.283/m+g.normal(0,.09,m)); R=[.47/max(abs(math.cos(a)),abs(math.sin(a)),.84)*g.uniform(.86,1.0) for a in an]; P=[(math.cos(a)*r,math.sin(a)*r) for a,r in zip(an,R)]
    def dg(P,doi=(0,0),k=1.0):
        L=Image.new('L',(N*Q,N*Q)); ImageDraw.Draw(L).polygon([((x*k*O2+TAM+doi[0])*Q,(y*k*O2+TAM+doi[1])*Q) for x,y in P],fill=255); return np.asarray(L.resize((N,N),Image.BOX),float)/255
    ngoai=dg(P); mieng=dg(P,k=.925); nuoc=mieng*dg(P,(0,9),.925)*dg(P,(5,4),.925) # thành băng lộ ở phía trên và trái
    yy,xx=np.mgrid[0:N,0:N]; A=fbm(N,N,44,5,.5,1.9,600+i); y=(yy-TAM)/O2
    c=np.broadcast_to(hx('#eefafd'),(N,N,3))*(1+.03*A[...,None]); c=tron(c,tron(np.broadcast_to(hx('#8fd0e2'),(N,N,3)),hx('#3f93ad'),np.clip(.5+.4*A,0,1)),mieng)
    w=tron(np.broadcast_to(hx('#020c13'),(N,N,3)),hx('#0a3244'),np.clip(.32+.28*A+.55*y,0,1)); gl=ss(np.sin(yy*.33+A*2.1+xx*.02),.90,1)*ss(A,.1,1.0)*.42; w=tron(w,hx('#8ecbe0'),gl); w=w*(1-.5*(1-nd.gaussian_filter(nuoc,6)))[...,None] if w.ndim==2 else w*(1-.5*(1-nd.gaussian_filter(nuoc,6)))[...,None]; c=tron(c,w,nuoc)
    for j in range(4+i%2): # tảng băng vỡ trôi trong hố
        ax,ay=g.uniform(-.25,.27),g.uniform(-.18,.30); r=g.uniform(.055,.115); k=int(g.integers(4,6)); a0=g.uniform(0,6.3); M=[(ax+math.cos(a0+t*6.283/k)*r*g.uniform(.7,1.25),ay+math.sin(a0+t*6.283/k)*r*.8*g.uniform(.7,1.2)) for t in range(k)]
        bg=nd.gaussian_filter(dg(M,(3,6)),2)*nuoc; c=c*(1-.6*bg[...,None]); day=dg(M,(0,4))*nuoc; tr=dg(M)*nuoc; c=tron(c,hx('#5aa9c2'),day); c=tron(c,hx('#d9f2f9')*(1-.05*(j%2)),tr); c=tron(c,hx('#ffffff'),np.clip(tr-dg(M,(1.6,2.0))*tr,0,1)*.9)
    luu(c,f'ho_nuoc{i}',ngoai)
if __name__=='__main__':
    if 'ho' in VIEC: ho()
    if 'tuyet' in VIEC: tuyet()
    if 'o' in VIEC:
        for i in range(4): mong(i); danut(i); ho_nuoc(i)
