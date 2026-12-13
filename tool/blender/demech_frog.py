"""Ếch cho Đếm ếch: render 2 tư thế (ngồi, bật nhảy), mặt quay sang phải. Chạy: python3 demech_frog.py <thư mục ra>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
reset()
G = mat('g', srgb('#4fb447'), .45); GD = mat('gd', srgb('#2f8f3e'), .5); GL = mat('gl', srgb('#72c95a'), .45)
BL = mat('belly', srgb('#eef8c8'), .55); EW = mat('ew', srgb('#ffffff'), .2); PU = mat('pu', srgb('#10241a'), .15)
CK = mat('ck', srgb('#ff8f9a'), .5); MO = mat('mo', srgb('#1d5a2c'), .5)

def head_and_body(tilt):
    sphere('body', (0, 0, 0.36), (0.46, 0.38, 0.3), G, seg=24, ring=16, rot=(0, tilt, 0))
    sphere('belly', (0.12, 0, 0.27), (0.32, 0.3, 0.2), BL, seg=18, ring=12, rot=(0, tilt, 0))
    sphere('head', (0.36, 0, 0.56), (0.3, 0.36, 0.22), G, seg=24, ring=16)
    sphere('chin', (0.42, 0, 0.47), (0.22, 0.28, 0.12), BL, seg=16, ring=10)
    sphere('mouth', (0.6, 0, 0.53), (0.035, 0.24, 0.012), MO, seg=12, ring=6)
    for s in (1, -1):
        sphere('eyeB', (0.4, 0.2 * s, 0.74), (0.13, 0.13, 0.12), G, seg=16, ring=12)
        sphere('eye', (0.45, 0.22 * s, 0.77), (0.1, 0.1, 0.1), EW, seg=16, ring=12)
        sphere('pupil', (0.53, 0.25 * s, 0.79), (0.035, 0.05, 0.06), PU, seg=12, ring=8)
        sphere('hl', (0.565, 0.24 * s, 0.82), (0.012, 0.014, 0.016), EW, seg=8, ring=6)
        sphere('cheek', (0.55, 0.26 * s, 0.56), (0.05, 0.05, 0.03), CK, seg=10, ring=6)
    for (x, y, z, r) in ((-0.1, 0.12, 0.6, 0.07), (0.05, -0.15, 0.62, 0.06), (-0.25, -0.05, 0.55, 0.055), (0.18, 0.05, 0.75, 0.04)):
        sphere('spot', (x, y, z), (r, r, r * 0.5), GD, seg=10, ring=6)

def sit():
    head_and_body(-0.45)
    for s in (1, -1):
        sphere('thigh', (-0.18, 0.3 * s, 0.26), (0.3, 0.13, 0.17), G, seg=16, ring=10, rot=(0, -0.2, 0.15 * s))
        sphere('shin', (-0.02, 0.38 * s, 0.12), (0.26, 0.09, 0.09), GL, seg=14, ring=8, rot=(0, 0.2, -0.2 * s))
        sphere('foot', (0.2, 0.42 * s, 0.03), (0.17, 0.1, 0.03), GD, seg=12, ring=6, rot=(0, 0, -0.3 * s))
        sphere('arm', (0.36, 0.22 * s, 0.17), (0.06, 0.06, 0.16), GL, seg=12, ring=8, rot=(0, 0.15, 0))
        sphere('hand', (0.42, 0.25 * s, 0.03), (0.1, 0.08, 0.025), GD, seg=10, ring=6)

def jump():
    head_and_body(0.05)
    for s in (1, -1):
        sphere('thigh', (-0.42, 0.26 * s, 0.32), (0.3, 0.12, 0.13), G, seg=16, ring=10, rot=(0, 0.25, 0.25 * s))
        sphere('shin', (-0.78, 0.33 * s, 0.24), (0.3, 0.08, 0.08), GL, seg=14, ring=8, rot=(0, 0.15, 0.1 * s))
        sphere('foot', (-1.08, 0.36 * s, 0.2), (0.2, 0.12, 0.03), GD, seg=12, ring=6, rot=(0, 0.5, 0))
        sphere('arm', (0.55, 0.22 * s, 0.25), (0.18, 0.055, 0.055), GL, seg=12, ring=8, rot=(0, 0.5, 0))
        sphere('hand', (0.72, 0.25 * s, 0.15), (0.09, 0.08, 0.025), GD, seg=10, ring=6, rot=(0, 0.6, 0))

setup_sprite((280, 220), 2.35, (3.2, -5.2, 2.6), (-0.18, 0, 0.4), outline=(2.2, (0.11, 0.32, 0.17)))
for name, fn in (('sit', sit), ('jump', jump)):
    clear_meshes(); fn()
    render_to(os.path.abspath(os.path.join(OUT, 'frog_' + name + '.png')))
    print('rendered', name)
