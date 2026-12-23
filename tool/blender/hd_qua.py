"""Heo đại chiến: 16 món quà, một ảnh 4x4 nền trong. python3 tool/blender/hd_qua.py <tệp ra .webp> [mức mẫu]
Thứ tự ô theo HD.BUA trong hd-luat.js."""
import bpy, sys, math, os, numpy as np
from mathutils import Vector, Matrix
from PIL import Image
ra = sys.argv[1]; mau = int(sys.argv[2]) if len(sys.argv) > 2 else 40; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; PI = math.pi
lin = lambda h: [(lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)]
kho = {}
def vl(h, nham=.35, kl=0, phat=0, trong=0):
    k = (h, nham, kl, phat, trong)
    if k in kho: return kho[k]
    m = bpy.data.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; c = (*lin(h), 1); b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = nham; b.inputs['Metallic'].default_value = kl
    if phat: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = phat
    if trong: b.inputs['Transmission Weight'].default_value = trong
    kho[k] = m; return m
O = []
def xong(m, bo=0, muot=True, doan=3):
    o = bpy.context.object; o.data.materials.append(m)
    if bo: q = o.modifiers.new('b', 'BEVEL'); q.width = bo; q.segments = doan; q.limit_method = 'ANGLE'
    if muot:
        for f in o.data.polygons: f.use_smooth = True
        q = o.modifiers.new('n', 'WEIGHTED_NORMAL')
    O.append(o); return o
def khoi(c, d, m, bo=.06, r=(0, 0, 0)): bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=r); bpy.context.object.scale = d; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return xong(m, bo, doan=4)
def tru(c, r, h, m, rot=(0, 0, 0), bo=.04, r2=None, v=48): bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=c, rotation=rot); return xong(m, bo)
def cau(c, r, m, sc=(1, 1, 1), rot=(0, 0, 0)): bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=20, radius=r, location=c, rotation=rot); bpy.context.object.scale = sc; return xong(m)
def vong(c, R, r, m, rot=(0, 0, 0)): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=c, rotation=rot, major_segments=56, minor_segments=16); return xong(m)
def ong(P, r, m):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; s = cu.splines.new('POLY'); s.points.add(len(P) - 1)
    for i, p in enumerate(P): s.points[i].co = (*p, 1)
    cu.use_fill_caps = True; o = bpy.data.objects.new('c', cu); S.collection.objects.link(o); cu.materials.append(m); O.append(o); return o
VANG, DO, LAM, KEM, HONG, XANH, TIM, GO, DEN = '#f2b01e', '#e0453c', '#3a74c9', '#fff0d2', '#ff86a8', '#38b08a', '#8a5bd0', '#b5733c', '#2a2430'
kim = vl('#c9d3dc', .2, .9); vg = vl(VANG, .22, .85)
def keo(): tru((0, 0, -.25), .62, 1.3, vl(KEM, .3), bo=.14); tru((0, 0, -.25), .635, .62, vl(LAM, .4), bo=.02); tru((0, 0, .62), .5, .5, vl(KEM, .3), bo=.06, r2=.24); tru((0, 0, 1.02), .2, .5, vl(DO, .3), bo=.05, r2=.10); cau((.12, -.6, -.22), .20, vl(VANG, .3), (1, .3, 1))
def loxo(): ong([(.55 * math.cos(t), .55 * math.sin(t), -.95 + t / 34.6 * 1.9) for t in np.linspace(0, 34.6, 220)], .115, vl(LAM, .2, .7)); tru((0, 0, -1.0), .74, .16, vl(DO), bo=.05); tru((0, 0, 1.0), .74, .16, vl(DO), bo=.05)
def ghim():
    for (x, z, c, a) in ((-.5, .1, DO, .35), (.42, .35, VANG, -.25), (.1, -.5, XANH, .05)):
        d = Vector((math.sin(a), 0, math.cos(a))); p = Vector((x, -.2 * (z < 0), z)); r = (0, a, 0); tru(p + d * .42, .36, .16, vl(c, .25), r, .05); tru(p + d * .16, .17, .44, vl(c, .25), r, .02, .24); tru(p - d * .10, .32, .12, vl(c, .25), r, .04); tru(p - d * .48, .035, .7, kim, r, 0, .07)
def namcham():
    ong([(.62 * math.cos(t), 0, .25 + .62 * math.sin(t)) for t in np.linspace(0, PI, 40)], .27, vl(DO, .25))
    for s in (-1, 1): tru((s * .62, 0, -.1), .27, .72, vl(DO, .25), bo=.01); tru((s * .62, 0, -.66), .272, .42, kim, bo=.05)
def daycot(): tru((0, 0, -.42), .15, 1.15, vg, bo=.03); [vong((s * .46, 0, .48), .34, .135, vg, (PI / 2, 0, 0)) for s in (-1, 1)]; tru((0, 0, .18), .24, .2, vg, bo=.05); khoi((.2, 0, -.72), (.34, .14, .16), vg, .03); khoi((.17, 0, -.44), (.26, .14, .14), vg, .03)
def xucxac():
    o0 = len(O); khoi((0, 0, 0), (1.35, 1.35, 1.35), vl(KEM, .22), .20); ch = vl(DO, .3)
    for i in (-1, 1): [cau((i * .32, -.665, j * .38), .135, ch, (1, .35, 1)) for j in (-1, 0, 1)]
    [cau((i * .33, i * .33, .665), .14, ch, (1, 1, .35)) for i in (-1, 0, 1)]; [cau((.665, i * .3, j * .3), .13, ch, (.35, 1, 1)) for i in (-1, 1) for j in (-1, 1)]; quay(o0, (.10, 0, -.55))
def domino():
    for (x, a, d) in ((-.42, .0, (2, 3)), (.42, .28, (5, 1))):
        o0 = len(O); khoi((0, 0, 0), (.86, .28, 1.72), vl(DEN if a else KEM, .22), .09); q = vl(KEM if a else DEN, .3); khoi((0, -.142, 0), (.66, .02, .05), vl(VANG, .3), .005)
        for z, n in ((.42, d[0]), (-.42, d[1])): [cau((px * .22, -.14, z + pz * .22), .085, q, (1, .3, 1)) for px, pz in {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)]}[n]]
        quay(o0, (0, a, 0), (x, .25 if a == 0 else -.25, 0))
def keodeo():
    m = vl('#ff5a7a', .12, 0, .25); cau((0, 0, -.35), .62, m, (1, .85, 1.05)); cau((0, -.06, .52), .5, m); [cau((s * .36, 0, .92), .19, m) for s in (-1, 1)]; [cau((s * .58, -.25, -.08), .22, m, (1, 1, 1.25)) for s in (-1, 1)]; [cau((s * .38, -.4, -.88), .28, m) for s in (-1, 1)]; cau((0, -.5, .42), .19, vl('#ff8aa0', .12, 0, .3)); [cau((s * .19, -.47, .64), .06, vl(DEN, .1)) for s in (-1, 1)]
def giay():
    o0 = len(O); a = vl(HONG, .4); khoi((-.32, 0, .42), (.72, .62, 1.1), a, .24); khoi((.12, 0, -.08), (1.55, .64, .52), a, .24); cau((.62, 0, -.06), .34, vl(KEM, .4), (1, .98, .86)); khoi((.05, 0, -.40), (1.72, .56, .16), vl(LAM, .3), .06); [tru((x, y, -.68), .23, .17, vl(VANG, .3), (PI / 2, 0, 0), .05) for x in (-.5, .56) for y in (-.24, .24)]; [khoi((.02 - i * .10, 0, .30 + i * .19), (.36, .66, .07), vl(KEM, .5), .03, (0, .5, 0)) for i in range(3)]; quay(o0, (0, 0, -.35))
def trong():
    tru((0, 0, -.2), .86, 1.0, vl(DO, .3), bo=.02); [vong((0, 0, z), .87, .085, vl(VANG, .25)) for z in (-.7, .3)]; tru((0, 0, .34), .82, .08, vl(KEM, .5), bo=.03)
    for i in range(9): a, b = i * 2 * PI / 9, (i + .5) * 2 * PI / 9; ong([(.89 * math.cos(a), .89 * math.sin(a), .24), (.89 * math.cos(b), .89 * math.sin(b), -.64), (.89 * math.cos(a + 2 * PI / 9), .89 * math.sin(a + 2 * PI / 9), .24)], .025, vl(KEM, .5))
    for s in (-1, 1): d = Vector((s * .75, -.15, .55)); p = Vector((-s * .12, -.1, .62)); ong([p, p + d], .055, vl(GO, .5)); cau(p, .13, vl(GO, .4))
def chuong(): khoi((0, 0, .92), (1.5, .3, .2), vl(GO, .5), .07); vong((0, 0, 1.12), .14, .04, kim, (PI / 2, 0, 0)); [(ong([(x, 0, .85), (x, 0, .5)], .018, vl(KEM, .6)), tru((x, 0, .5 - h / 2), .115, h, vl(c, .16, .7), bo=.02)) for x, h, c in ((-.57, .95, HONG), (-.19, 1.35, VANG), (.19, 1.15, XANH), (.57, .75, LAM))]
def phaogiay():
    o0 = len(O); tru((0, 0, -.45), .08, 1.15, vl(TIM, .3), bo=.02, r2=.46); [vong((0, 0, z), r, .045, vl(VANG, .3)) for z, r in ((-.72, .20), (-.42, .30), (.12, .46))]; quay(o0, (0, .55, 0), (-.18, 0, -.15)); r = np.random.RandomState(4)
    for i in range(26): a = .55 + r.uniform(-.75, .75); d = r.uniform(.55, 1.45); khoi((-.10 + math.sin(a) * d, r.uniform(-.5, .3), -.05 + math.cos(a) * d), (.19, .19, .04) if i % 2 else (.10, .28, .04), vl([DO, VANG, XANH, LAM, HONG][i % 5], .4), .015, tuple(r.uniform(0, 3, 3)))
def bive():
    cau((0, 0, -.42), .74, vl('#7a4a9a', .75), (1, .9, .78)); tru((0, 0, .22), .56, .42, vl('#7a4a9a', .75), bo=.05, r2=.70); vong((0, 0, .08), .52, .07, vl(VANG, .5))
    for i, (x, y, z, c) in enumerate(((-.3, -.12, .48, '#5ec8e8'), (.26, -.2, .52, '#ff5f8a'), (0, .2, .62, '#ffcf4a'), (.0, -.35, .42, '#9ad66b'), (.86, -.5, -.72, '#ff9a4a'), (-.85, -.45, -.76, '#c79bff'))): cau((x, y, z), .26, vl(c, .04, 0, .12))
def denpin():
    o0 = len(O); tru((0, 0, -.55), .28, 1.1, vl(VANG, .3), bo=.06); tru((0, 0, .18), .28, .4, vl(DO, .3), bo=.02, r2=.5); tru((0, 0, .46), .52, .2, vl(DO, .3), bo=.05); tru((0, 0, .55), .42, .06, vl('#fff6c0', .2, 0, 6), bo=.01); khoi((0, -.28, -.35), (.16, .1, .3), vl(DEN, .4), .04); quay(o0, (.35, .85, 0), (-.25, 0, -.2)); d = Matrix.Rotation(.35, 3, 'X') ; e = (Matrix.Rotation(.85, 3, 'Y') @ Vector((0, 0, 1)))
    for i in (-1, 0, 1): g = .85 + i * .42; p = Vector((-.25 + math.sin(.85) * .62, -.3, -.2 + math.cos(.85) * .62)); q = Vector((math.sin(g), 0, math.cos(g))); ong([p + q * .28, p + q * .72], .06, vl('#ffe27a', .4, 0, 2.5))
def hopnhac():
    khoi((0, 0, -.42), (1.5, 1.05, .82), vl(LAM, .3), .10); khoi((0, 0, -.42), (1.53, 1.08, .16), vl(VANG, .3), .03); khoi((0, .52, .42), (1.5, .14, .92), vl(LAM, .3), .06, (-.22, 0, 0)); tru((0, -.05, .06), .36, .14, vl(KEM, .4), bo=.03); cau((0, -.05, .42), .26, vl(HONG, .2)); cau((0, -.1, .76), .16, vl(KEM, .3)); vong((0, -.05, .24), .28, .06, vl(HONG, .3)); ong([(.76, 0, -.42), (1.0, 0, -.42), (1.0, 0, -.12), (1.2, 0, -.12)], .05, kim); cau((1.22, 0, -.12), .10, vl(DO, .3))
def trung():
    r = np.random.RandomState(2)
    for i in range(46): a = r.uniform(0, 6.28); R = r.uniform(.72, .98); z = r.uniform(-.72, -.2); ong([(R * math.cos(a + t) * (1 + .05 * math.sin(t * 9)), R * math.sin(a + t) * .95, z + r.uniform(-.05, .05)) for t in np.linspace(0, r.uniform(.8, 1.6), 9)], .055, vl(['#c98a4a', '#a8692f', '#e0ac66'][i % 3], .8))
    tru((0, 0, -.6), .8, .3, vl('#8a5528', .9), bo=.05)
    for (x, y, c, a) in ((-.36, 0, HONG, .2), (.38, .05, '#ffd0a0', -.2), (.02, -.28, KEM, 0)): o0 = len(O); cau((0, 0, 0), .40, vl(c, .25), (1, 1, 1.25)); [cau((math.cos(q) * .3, -.24, math.sin(q) * .36), .06, vl(DO if c == KEM else KEM, .3), (1, .5, 1)) for q in (.4, 1.6, 2.7, 4.6)]; quay(o0, (0, a, 0), (x, y, .02))
def quay(o0, r, d=(0, 0, 0)):
    bpy.context.view_layer.update(); M = Matrix.Translation(d) @ (Matrix.Rotation(r[2], 4, 'Z') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[0], 4, 'X'))
    for o in O[o0:]: o.matrix_world = M @ o.matrix_world
C = [keo, loxo, ghim, namcham, daycot, xucxac, domino, keodeo, giay, trong, chuong, phaogiay, bive, denpin, hopnhac, trung]; ng = .42; phai = Vector((1, 0, 0)); len_ = Vector((0, math.sin(ng), math.cos(ng))); sau = Vector((0, math.cos(ng), -math.sin(ng)))
for i, f in enumerate(C): o0 = len(O); f(); quay(o0, (0, 0, 0), phai * ((i % 4 - 1.5) * 3) + len_ * ((1.5 - i // 4) * 3))
c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); S.collection.objects.link(co); S.camera = co; c.type = 'ORTHO'; c.ortho_scale = 12; co.location = -sau * 30; co.rotation_euler = sau.to_track_quat('-Z', 'Y').to_euler(); c.clip_end = 99
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.75, .82, 1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .75
for d, h, e, g in (((.55, .7, -1), '#ffe8c8', 3.6, .25), ((-.9, .15, -.25), '#8fb4ff', 1.6, .3), ((.2, -1, .15), '#ffb0c0', 1.2, .3)): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = lin(h); l.angle = g; o = bpy.data.objects.new('s', l); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
S.render.engine = 'CYCLES'; S.cycles.samples = mau; S.cycles.use_denoising = True; S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = 1024; S.render.resolution_percentage = 100; S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; t = os.path.splitext(ra)[0] + '_.png'; S.render.filepath = t; bpy.ops.render.render(write_still=True)
Image.open(t).resize((640, 640), Image.LANCZOS).save(ra, quality=88, method=6); os.remove(t); print('xong', os.path.getsize(ra) // 1024, 'KB')
