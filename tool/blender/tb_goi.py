# Gói mọi hình vào một tấm truotbang/vat.webp + bảng toạ độ tb-anh.js.  python3 tb_goi.py <thư mục ra trong trang> <thư mục hình> ...
import sys, os, glob, json
import numpy as np
from PIL import Image
RA=sys.argv[1]; F={}
for d in sys.argv[2:]:
    for f in sorted(glob.glob(d+'/*.png')): F[os.path.basename(f)[:-4]]=f
E=96; DS=[]
def cat(im,ax,ay,ten):
    a=np.asarray(im)[...,3]; ys,xs=np.where(a>5); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; DS.append([ten,im.crop((x0,y0,x1,y1)),ax-x0,ay-y0])
def co(im,k): # thu nhỏ theo alpha nhân trước để mép không bị viền đen
    a=np.asarray(im).astype('float32')/255; a[...,:3]*=a[...,3:]; w,h=round(im.width*k),round(im.height*k)
    ch=[np.asarray(Image.fromarray(a[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)]; o=np.clip(np.stack(ch,-1),0,1); al=np.maximum(o[...,3:],1e-4); o[...,:3]=np.clip(o[...,:3]/al,0,1); return Image.fromarray((o*255+.5).astype('uint8'))
for ten,f in F.items():
    if ten in('ho','tuyet'): continue
    im=Image.open(f).convert('RGBA')
    if ten[:3] in('mon','nut','ho_'): k=E/144; im=co(im,k); cat(im,im.width/2,im.height/2,ten); continue
    a=np.asarray(im).astype('float32').copy(); L=a[...,:3].max(-1); bong=(L<40)&(a[...,3]<235)
    a[...,3]=np.where(bong,a[...,3]*.62,a[...,3]); a[bong,:3]=(10,38,72) # bóng xanh dịu
    if ten!='mu': # cột bóng dài: mờ dần về mép phải
        x=np.arange(im.width)[None]/im.width; a[...,3]*=np.where(bong,np.clip((1-x)/.16,0,1),1)
    a[...,3][a[...,3]<4]=0; im=Image.fromarray(a.astype('uint8')); k=E/128; chan={'co':.42,'mu':.3}.get(ten.rstrip('0123456789'),.5); g=co(im,k); cat(g,g.width/2,g.height-chan*E,ten)
DS.sort(key=lambda d:-d[1].height); W=1024; x=y=h=0; B={}; vt=[]
for t,im,ax,ay in DS:
    if x+im.width+2>W: x=0; y+=h+2; h=0
    vt.append((im,x,y)); B[t]=[x,y,im.width,im.height,round(float(ax),1),round(float(ay),1)]; x+=im.width+2; h=max(h,im.height)
A=Image.new('RGBA',(W,y+h)); [A.paste(i,(a,b)) for i,a,b in vt]; os.makedirs(RA,exist_ok=True)
A.save(RA+'/vat.webp',quality=88,method=6,alpha_quality=92)
for t,q in (('ho',84),('tuyet',80)): 
    im=Image.open(F[t]).convert('RGB'); im=im if t=='ho' else im.resize((512,512),Image.LANCZOS); im.save(f'{RA}/{t}.webp',quality=q,method=6)
open(RA+'/tb-anh.js','w').write('/* Toạ độ hình trong vat.webp: [x,y,rộng,cao,neo x,neo y], một ô = 96 điểm ảnh. Sinh bằng blender/tb_goi.py */\nvar TB_ANH='+json.dumps(B,separators=(',',':'))+';\n')
print(A.size,len(B),{f:os.path.getsize(RA+'/'+f)//1024 for f in os.listdir(RA)})
