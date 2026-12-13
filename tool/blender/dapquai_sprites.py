"""Nhân vật Đập chuột chũi: render chính diện, đơn vị Blender = s (cỡ hố) trong code.
Khung mỗi ô: x -1.6..1.6, z -0.4..4.0 (gốc = tâm miệng hố). Chạy: python3 dapquai_sprites.py <thư mục ra>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
PX = 56   # điểm ảnh cho mỗi đơn vị s
reset()
M = {}
def m(name, hexc='#ff00ff', rough=.6, metal=0, emit=0):
    if name not in M:
        M[name] = mat(name, srgb(hexc), rough, emit)
        if metal: M[name].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal
    return M[name]

FUR = {'normal': ('#8d5b3b', '#f1cfa6'), 'fast': ('#6b6f86', '#d9dbe8'), 'helmet': ('#8d5b3b', '#f1cfa6'), 'bare': ('#8d5b3b', '#f1cfa6'),
       'gold': ('#f2b51f', '#fff3b8'), 'boss': ('#5e3a26', '#f1cfa6')}

def eyes(z, ex, er, dizzy, white='#ffffff', pupil='#1d1209', y=-0.78):
    for sx in (-ex, ex):
        if dizzy:
            for a in (0.785, -0.785):
                cube('x', (sx, y - 0.04, z), (er * 1.2, 0.03, er * 0.22), m('dk', '#2a160a', .5), rot=(0, a, 0))
        else:
            sphere('ew', (sx, y + 0.04, z), (er * 1.25, 0.1, er * 1.45), m('ew', white, .2), seg=16, ring=10)
            sphere('pu', (sx, y - 0.04, z - er * 0.1), (er * 0.82, 0.06, er * 0.9), m('pu', pupil, .15), seg=14, ring=8)
            sphere('hl', (sx + er * 0.3, y - 0.09, z + er * 0.35), (er * 0.28, 0.03, er * 0.28), m('ew', white), seg=8, ring=6)

def mole(kind, dizzy):
    fur, belly = FUR[kind]
    F = m('fur_' + kind, fur, .75 if kind != 'gold' else .3, .6 if kind == 'gold' else 0)
    sphere('head', (0, 0, 1.05), (1.0, 0.8, 1.0), F, seg=28, ring=18)
    cyl('trunk', (0, 0, 0.3), 1.0, 1.5, F, verts=32); bpy.context.object.scale = (1, 0.8, 1); bpy.ops.object.shade_smooth()
    sphere('belly', (0, -0.55, 0.62), (0.66, 0.32, 0.62), m('belly_' + kind, belly, .7), seg=20, ring=12)
    for sx in (-0.62, 0.62): sphere('cheek', (sx, -0.7, 0.95), (0.17, 0.05, 0.11), m('ck', '#ff9aa8', .6), seg=10, ring=6)
    eyes(1.32, 0.36, 0.15, dizzy)
    sphere('nose', (0, -0.84, 0.98), (0.22, 0.12, 0.16), m('nose', '#ff7f9c', .35), seg=14, ring=8)
    if dizzy:
        sphere('mouth', (0, -0.8, 0.6), (0.2, 0.06, 0.16), m('mo', '#c0392b', .5), seg=12, ring=8)
        sphere('tongue', (0.05, -0.84, 0.52), (0.12, 0.04, 0.1), m('tg', '#ff8fa3', .5), seg=10, ring=6)
    else:
        for sx in (-0.08, 0.08): cube('tooth', (sx, -0.86, 0.68), (0.07, 0.03, 0.09), m('tooth', '#ffffff', .3), bevel=0.015)
    for sx in (-1, 1):
        for dz in (0.04, -0.06):
            cyl('wh', (sx * 0.56, -0.83, 0.9 + dz), 0.012, 0.5, m('whk', '#3a2412', .5), verts=5, rot=(0, math.pi / 2 + dz * 1.5 * sx, 0))
        sphere('paw', (sx * 0.7, -0.75, 0.02), (0.28, 0.16, 0.18), m('paw', '#f5b9a3', .6), seg=14, ring=8)
        for k in (-0.1, 0.1): cyl('claw', (sx * 0.7 + k, -0.9, 0.0), 0.02, 0.14, m('clw', '#a8705a', .5), verts=5)
    if kind == 'fast':
        bpy.ops.mesh.primitive_torus_add(location=(0, 0, 1.66), major_radius=0.86, minor_radius=0.12, major_segments=32, minor_segments=8)
        t = bpy.context.object; t.scale = (1.1, 0.88, 1); t.data.materials.append(m('band', '#e8453c', .6)); bpy.ops.object.shade_smooth()
        for (z, r) in ((1.78, 0.25), (1.55, -0.25)): cube('tailb', (1.3, 0.1, z), (0.32, 0.03, 0.08), m('band'), rot=(0, r, 0))
        if not dizzy:
            for sx in (-1, 1): cube('brow', (sx * 0.4, -0.79, 1.56), (0.2, 0.03, 0.04), m('dk', '#2a160a'), rot=(0, sx * 0.25, 0))
    if kind == 'helmet':
        sphere('helm', (0, 0, 1.9), (1.06, 0.88, 0.62), m('helm', '#ffc928', .35), seg=24, ring=12)
        cyl('brim', (0, 0, 1.72), 1.24, 0.12, m('brim', '#f0a500', .4), verts=32); bpy.context.object.scale = (1, 0.86, 1)
        cyl('lamp', (0, -0.82, 2.0), 0.24, 0.12, m('lamp', '#fff6c4', .2, emit=1.5), verts=20, rot=(math.pi / 2, 0, 0))
        cyl('lampR', (0, -0.8, 2.0), 0.3, 0.1, m('lampR', '#8a6100', .4), verts=20, rot=(math.pi / 2, 0, 0))
    if kind == 'bare':
        sphere('bump', (0.25, -0.2, 2.0), (0.2, 0.2, 0.18), m('bump', '#ff9aa8', .5), seg=12, ring=8)
    if kind == 'boss':
        crown = m('crown', '#ffcf3f', .25, .7)
        cyl('crownB', (0, 0, 2.02), 0.72, 0.28, crown, verts=24); bpy.context.object.scale = (1, 0.8, 1)
        for (x, h) in ((-0.62, 0.5), (-0.32, 0.36), (0, 0.66), (0.32, 0.36), (0.62, 0.5)):
            cyl('spike', (x, -0.45 + abs(x) * 0.25, 2.16 + h / 2), 0.13, h, crown, verts=4, r2=0.0)
        sphere('gem', (0, -0.58, 2.04), (0.1, 0.05, 0.1), m('gem', '#e8453c', .1), seg=10, ring=6)
        for sx in (-0.45, 0.45): sphere('gemb', (sx, -0.54, 2.04), (0.07, 0.04, 0.07), m('gemb', '#4fc3f7', .1), seg=8, ring=6)
        for sx in (-1, 1): sphere('stache', (sx * 0.24, -0.86, 0.82), (0.27, 0.07, 0.08), m('dk', '#2a160a'), seg=12, ring=6, rot=(0, -sx * 0.25, 0))

def bunny(dizzy):
    W = m('bun', '#fbfbfb', .7); P = m('bunP', '#ffc1d0', .6)
    sphere('head', (0, 0, 1.0), (0.95, 0.78, 0.98), W, seg=28, ring=18)
    cyl('trunk', (0, 0, 0.25), 0.95, 1.5, W, verts=32); bpy.context.object.scale = (1, 0.78, 1); bpy.ops.object.shade_smooth()
    for sx in (-1, 1):
        e = sphere('ear', (sx * 0.55, 0, 2.55), (0.3, 0.16, 0.85), W, seg=16, ring=12, rot=(0, sx * 0.2, 0))
        sphere('earin', (sx * 0.55 - sx * 0.02, -0.12, 2.58), (0.15, 0.06, 0.65), P, seg=12, ring=10, rot=(0, sx * 0.2, 0))
        sphere('cheek', (sx * 0.58, -0.72, 0.95), (0.17, 0.05, 0.11), m('ck', '#ff9aa8', .6), seg=10, ring=6)
        sphere('paw', (sx * 0.55, -0.7, 0.0), (0.24, 0.14, 0.16), m('bpaw', '#f7c9b8', .6), seg=12, ring=8)
    eyes(1.25, 0.34, 0.14, dizzy)
    cyl('nose', (0, -0.82, 0.97), 0.13, 0.08, m('bnose', '#ff8fab', .4), verts=3, rot=(math.pi / 2, 0, math.pi))
    cyl('mouthL', (-0.06, -0.8, 0.84), 0.018, 0.13, m('dk', '#2a160a'), verts=6, rot=(0, 0.9, 0)); cyl('mouthR', (0.06, -0.8, 0.84), 0.018, 0.13, m('dk'), verts=6, rot=(0, -0.9, 0))
    # bông hoa trên tai
    for k in range(5):
        a = k * 2 * math.pi / 5
        sphere('pet', (0.72 + math.cos(a) * 0.13, -0.2, 2.05 + math.sin(a) * 0.13), (0.1, 0.05, 0.1), m('pet', '#ff6f91', .5), seg=10, ring=6)
    sphere('ctr', (0.72, -0.25, 2.05), (0.07, 0.05, 0.07), m('ctr', '#ffd54f', .5), seg=10, ring=6)

def bomb():
    B = m('bomb', '#23262e', .25, .3)
    sphere('ball', (0, 0, 1.0), (0.92, 0.92, 0.92), B, seg=32, ring=20)
    cyl('cap', (0, 0, 1.97), 0.26, 0.24, m('cap', '#2b2e36', .4, .5), verts=20)
    # ngòi cong (đốm lửa vẽ bằng code)
    pts = [(0, 0, 2.05), (0.1, 0, 2.3), (0.3, 0, 2.43), (0.5, 0, 2.38)]
    for i in range(3):
        a, b = Vector(pts[i]), Vector(pts[i + 1]); d = b - a
        cyl('fuse', tuple((a + b) / 2), 0.045, d.length + 0.03, m('fuse', '#c8a46a', .7), verts=8)
        bpy.context.object.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    for sx in (-1, 1):
        sphere('ew', (sx * 0.3, -0.86, 0.95), (0.18, 0.06, 0.15), m('ew', '#ffffff', .2), seg=12, ring=8)
        sphere('pr', (sx * 0.28, -0.91, 0.95), (0.085, 0.04, 0.085), m('pr', '#e8453c', .2), seg=10, ring=6)
        cube('brow', (sx * 0.32, -0.9, 1.2), (0.2, 0.03, 0.045), m('ew'), rot=(0, -sx * 0.4, 0))

FRAMES = [('normal', 0), ('normal', 1), ('fast', 0), ('fast', 1), ('helmet', 0), ('helmet', 1), ('bare', 0), ('bare', 1),
          ('gold', 0), ('gold', 1), ('boss', 0), ('boss', 1), ('bunny', 0), ('bunny', 1), ('bomb', 0)]
if __name__ == '__main__':
    setup_sprite((round(3.2 * PX), round(4.4 * PX)), 4.4, (0, -10, 1.8), (0, 0, 1.8), outline=(1.4, (0.16, 0.08, 0.03)), samples=40)
    for kind, dz in FRAMES:
        clear_meshes()
        if kind == 'bunny': bunny(dz)
        elif kind == 'bomb': bomb()
        else: mole(kind, dz)
        render_to(os.path.join(OUT, '%s_%d.png' % (kind, dz)))
    print('done', len(FRAMES))
