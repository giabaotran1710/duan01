import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
reset()
W=mat('white',srgb('#f6f3ee'),.6); CR=mat('cream',srgb('#fbe3c8'),.6); PK=mat('pink',srgb('#ff8fb8'),.5)
BK=mat('black',srgb('#151a24'),.25); EYW=mat('hl',srgb('#ffffff'),.2); SC=mat('scarf',srgb('#ff5a6e'),.55); SC2=mat('scarf2',srgb('#ffd166'),.5)
# thân hình hạt đậu
b=sphere('body',(-0.06,0,0.46),(0.42,0.34,0.33),W,seg=18,ring=12)
sphere('belly',(0.08,0,0.4),(0.24,0.25,0.22),CR,seg=14,ring=9)
# đầu
h=sphere('head',(0.27,0,0.80),(0.27,0.255,0.24),W,seg=18,ring=12)
sphere('cheekL',(0.40,0.12,0.73),(0.10,0.09,0.08),W,seg=12,ring=8)
sphere('cheekR',(0.40,-0.12,0.73),(0.10,0.09,0.08),W,seg=12,ring=8)
sphere('muzzle',(0.48,0,0.74),(0.08,0.10,0.07),CR,seg=12,ring=8)
sphere('nose',(0.555,0,0.785),(0.035,0.045,0.03),PK,seg=12,ring=8)
for s in (1,-1):
    sphere('eye',(0.46,0.135*s,0.86),(0.035,0.03,0.05),BK,seg=12,ring=8,rot=(0,0,0.3*s))
    sphere('hl',(0.49,0.128*s,0.885),(0.011,0.011,0.013),EYW,seg=8,ring=6)
    sphere('blush',(0.47,0.175*s,0.76),(0.035,0.02,0.022),PK,seg=10,ring=6)
    # tai dài: cầu kéo dài, nghiêng ra sau và sang bên
    e=sphere('ear',(0.17,0.10*s,1.18),(0.05,0.085,0.26),W,seg=12,ring=8,rot=(0.25*s*-1,-0.35,0))
    ei=sphere('earin',(0.205,0.10*s,1.18),(0.02,0.05,0.19),PK,seg=10,ring=8,rot=(0.25*s*-1,-0.35,0))
    # chân
    sphere('footF',(0.16,0.16*s,0.12),(0.12,0.075,0.07),W,seg=12,ring=8)
    sphere('footB',(-0.30,0.19*s,0.13),(0.16,0.09,0.09),W,seg=12,ring=8)
    sphere('pad',(0.255,0.16*s,0.11),(0.02,0.04,0.035),PK,seg=8,ring=6)
# đuôi bông
sphere('tail',(-0.48,0,0.55),(0.12,0.12,0.11),W,seg=12,ring=8)
apply_all()
d=export_js(None,'BUNNY')
open('bunny.json','w').write(json.dumps(d,separators=(',',':')))
print('verts',len(d['p'])//3,'tris',len(d['i'])//3)
render_preview(f'{__import__("os").getcwd()}/bunny.png',(2.4,-1.2,1.3),(0.05,0,0.6),size=(600,600),lens=50)
