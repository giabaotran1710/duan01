"""Pháp sư phép: ghép 8 khung mỗi con thành dải hình và nén nền. python3 tool/blender/ps_goi.py <thư mục khung quái> <thư mục nền>"""
import sys
from PIL import Image
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/phapsuphep/hinh/'); os.makedirs(R,exist_ok=True)
for c in ['bang','lua','nuoc','khoi','da','trum','phapsu']:
    try: a=[Image.open(f'{sys.argv[1]}/{c}-{i}.png').convert('RGBA') for i in range(8)]
    except FileNotFoundError: print('chưa có',c); continue
    w=a[0].width; o=Image.new('RGBA',(w*8,w)); [o.paste(x,(w*i,0)) for i,x in enumerate(a)]; o.save(R+c+'.webp',quality=86,method=5)
    # viền có bị cắt không
    bb=[x.getbbox() for x in a]; print(c,w,'bbox',min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb),os.path.getsize(R+c+'.webp')//1024,'KB')
for n in ['nen-doc','nen-ngang']:
    p=f'{sys.argv[2]}/{n}.png'
    if os.path.exists(p): Image.open(p).convert('RGB').save(R+n+'.webp',quality=84,method=6); print(n,os.path.getsize(R+n+'.webp')//1024,'KB')
    else: print('chưa có',n)
