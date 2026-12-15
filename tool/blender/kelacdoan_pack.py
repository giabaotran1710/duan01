import json, numpy as np, sys
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
L = ['fixed','skin','hair','shirt','pants','shoe','hat']
meta = json.load(open(d+'/meta.json')); nf = meta['nf']
ims = {(g,f,l): Image.open(f'{d}/k{g}_{f}_{l}.png').convert('RGBA') for g in (0,1) for f in range(nf) for l in L}
bb = None
for im in ims.values():
    b = im.getbbox()
    if b: bb = b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
w, h = bb[2]-bb[0], bb[3]-bb[1]
A = Image.new('RGBA', (w*nf*2, h*len(L)))
for (g,f,l), im in ims.items():
    A.paste(im.crop(bb), ((g*nf+f)*w, L.index(l)*h))
A.save(out+'.webp', quality=88, method=6)
meta.update(cell=[w,h], layers=L, foot=[meta['foot'][0]-bb[0], meta['foot'][1]-bb[1]])
json.dump(meta, open(out+'.json','w'))
print(w,h,A.size)
