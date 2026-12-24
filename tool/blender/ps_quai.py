"""Pháp sư phép: dựng quái và pháp sư (Cycles), mỗi con 8 khung bước đi. python3 tool/blender/ps_quai.py <con> <thư mục ra> [khung xem thử]
con: bang lua nuoc khoi da trum phapsu"""
import bpy, sys, math, random, os
from mathutils import Vector
CON, RA = sys.argv[1], sys.argv[2]; XEM = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
os.makedirs(RA, exist_ok=True); rd = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = 36; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.cycles.transparent_max_bounces = 8
S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.view_settings.exposure = -.45
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
def vl(h, nham=.6, phat=0, kl=0, sss=0, h2=None, co=3, son=0, mp=None):
    m = bpy.data.materials.new(h); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = nham; b.inputs['Metallic'].default_value = kl
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.3, .25, .2); b.inputs['Subsurface Scale'].default_value = .35
    if son: b.inputs['Coat Weight'].default_value = son; b.inputs['Coat Roughness'].default_value = .12
    if phat: b.inputs['Emission Color'].default_value = lin(mp or h); b.inputs['Emission Strength'].default_value = phat
    if h2:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = co; n.inputs['Detail'].default_value = 6; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .64; r.color_ramp.elements[0].color = lin(h); r.color_ramp.elements[1].color = lin(h2); t = N.new('ShaderNodeTexCoord'); L.new(t.outputs['Object'], n.inputs['Vector']); L.new(n.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
        q = N.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .35; q.inputs['Distance'].default_value = .08; L.new(n.outputs['Fac'], q.inputs['Height']); L.new(q.outputs['Normal'], b.inputs['Normal'])
    return m
def nut(m, mau, manh, co=2.2, rong=.045):      # vết nứt phát sáng
    N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = co; t = N.new('ShaderNodeTexCoord'); L.new(t.outputs['Object'], v.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = rong * .35; r.color_ramp.elements[0].color = (1, 1, 1, 1); r.color_ramp.elements[1].position = rong * 2.2; r.color_ramp.elements[1].color = (0, 0, 0, 1); L.new(v.outputs['Distance'], r.inputs['Fac']); q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = manh; L.new(r.outputs['Color'], q.inputs[0]); L.new(q.outputs[0], b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value = lin(mau); return m
goc = bpy.data.objects.new('goc', None); S.collection.objects.link(goc)
def vao(o, m, cha=None):
    o.data.materials.append(m); o.parent = cha or goc; return o
def cau(x, y, z, r, m=None, s=(1, 1, 1), cha=None, xoay=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=40, ring_count=24, rotation=xoay); o = bpy.context.object; o.scale = s; bpy.ops.object.shade_smooth(); return vao(o, m, cha) if m else o
def non(x, y, z, r1, r2, h, m=None, xoay=(0, 0, 0), cha=None, v=40, tron=.03):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=h, location=(x, y, z), rotation=xoay, vertices=v); o = bpy.context.object
    if tron: w = o.modifiers.new('b', 'BEVEL'); w.width = tron; w.segments = 3; w.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth_by_angle(); return vao(o, m, cha) if m else o
def dat(ds, m, co=.05, muot=6, cha=None, xoc=0):            # gộp khối rồi tạc lại thành đất nặn liền mạch
    bpy.ops.object.select_all(action='DESELECT')
    for o in ds: o.select_set(True)
    bpy.context.view_layer.objects.active = ds[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = co; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = muot; s.factor = .6
    if xoc: t = bpy.data.textures.new('t', 'VORONOI'); t.noise_scale = .5; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = xoc; d.mid_level = .4
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth(); return vao(o, m, cha)
def tay(x, y, z, cha=None): e = bpy.data.objects.new('k', None); S.collection.objects.link(e); e.location = (x, y, z); e.parent = cha or goc; return e
def mat(x, y, z, r, mau='#fff7e0', con='#1a1014', phat=0, nhin=0, cha=None):
    for s in (-1, 1): cau(s * x, y, z, r, vl(mau, .2, phat), (1, .7, 1.1), cha); cau(s * x * .93 + nhin, y - r * .52, z - r * .05, r * .5, vl(con, .15), (1, .6, 1.15), cha); cau(s * x * .93 + r * .18, y - r * .86, z + r * .22, r * .14, vl('#ffffff', .1, 1.2), cha=cha)
P = []         # hàm đặt tư thế theo pha 0..1
K = 1.0; TAMZ = 1.05; KHO = 3.1
if CON == 'bang':          # quái băng: khối tuyết mọc tinh thể
    than = dat([cau(0, 0, .95, .78, s=(1, .9, 1)), cau(0, 0, .5, .62, s=(1.1, 1, .8)), cau(0, -.05, 1.55, .5)], vl('#8fd0f0', .4, sss=.5, h2='#e2f6ff', co=2.2, son=.5), .045, 5)
    tt = vl('#3aa2ea', .08, .5, sss=.2, son=1, mp='#1f7fe0')
    for a, z, r, h, n in [(-.75, 1.55, .17, .85, -.65), (.75, 1.5, .17, .8, .65), (-.3, 2.05, .15, .75, -.22), (.28, 2.1, .17, .95, .2), (0, 2.12, .13, .6, 0), (-.9, 1.05, .12, .55, -1.05), (.92, 1.02, .12, .55, 1.05)]: non(a, .15, z, r, .0, h, tt, (.1, n, 0), v=6, tron=0)
    mat(.2, -.45, 1.6, .13, '#103a63', '#9fe6ff', 0); 
    for s in (-1, 1): non(s * .2, -.5, 1.8, .16, .05, .1, tt, (1.3, s * .5, 0), v=6, tron=0)
    for i in range(5): non((i - 2) * .1, -.5, 1.33, .04, 0, .13, vl('#ffffff', .2), (math.pi, 0, 0), v=8, tron=0)
    for s in (-1, 1):
        t = tay(s * .78, -.05, 1.15); dat([cau(s * .92, -.1, .95, .24), cau(s * 1.05, -.2, .68, .28)], than.data.materials[0], .04, 3, None).parent = t; bpy.context.view_layer.update(); o = bpy.context.object; o.matrix_parent_inverse = t.matrix_world.inverted(); P.append(lambda f, t=t, s=s: setattr(t, 'rotation_euler', (.5 * math.sin(6.283 * f) * s, 0, 0)))
        c = cau(s * .38, -.1, .16, .27, than.data.materials[0], (1, 1.25, .7)); P.append(lambda f, c=c, s=s: setattr(c, 'location', (s * .38, -.1 - .22 * math.cos(6.283 * f) * s, .16 + .16 * max(0, math.sin(6.283 * f) * s))))
elif CON == 'lua' and not globals().update(TAMZ=1.2):         # quái dung nham: đá đen nứt lửa, ngọn lửa trên đầu
    da = nut(vl('#2a1a1c', .75, .1, h2='#4a2a22', co=4), '#ff5a0c', 4.2, 1.7, .03)
    dat([cau(0, 0, .85, .85, s=(1.05, .92, .95)), cau(-.45, -.05, 1.3, .36), cau(.45, -.05, 1.3, .36), cau(0, -.2, .45, .6)], da, .04, 3, xoc=.07)
    lu = [vl('#f03a08', .5, 1.5), vl('#ff8a10', .5, 1.7), vl('#ffd84a', .5, 1.8)]; NG = []
    for i, (x, h, r, k) in enumerate([(-.38, .75, .24, 0), (.36, .8, .24, 0), (0, 1.15, .32, 0), (-.18, .75, .2, 1), (.2, .8, .2, 1), (0, .7, .17, 2)]):
        o = non(x, .1 - k * .16, 1.55 + h * .42, r, .0, h, lu[k], (0, x * .35, 0), v=24); NG.append(o); P.append(lambda f, o=o, i=i, x=x: (setattr(o, 'scale', (1, 1, 1 + .22 * math.sin(6.283 * (f * 2 + i * .37)))), setattr(o, 'rotation_euler', (0, x * .35 + .14 * math.sin(6.283 * (f + i * .21)), 0))))
    mat(.32, -.74, 1.05, .16, '#ffdf5a', '#7a1204', 1.6)
    for s in (-1, 1): non(s * .34, -.82, 1.26, .22, .08, .1, da, (1.35, s * .45, 0), v=12)
    cau(0, -.8, .66, .3, vl('#ffa21e', .4, 2), (1.15, .35, .42)); 
    for x in (-.2, -.07, .07, .2): non(x, -.88, .75, .05, .01, .16, da, (math.pi, 0, 0), v=8, tron=0)
    for s in (-1, 1):
        t = tay(s * .8, 0, 1.0); o = dat([cau(s * 1.0, -.1, .85, .24), cau(s * 1.12, -.25, .55, .32)], da, .04, 2, xoc=.05); o.parent = t; bpy.context.view_layer.update(); o.matrix_parent_inverse = t.matrix_world.inverted(); P.append(lambda f, t=t, s=s: setattr(t, 'rotation_euler', (.5 * math.sin(6.283 * f) * s, 0, 0)))
        c = cau(s * .42, -.05, .17, .3, da, (1, 1.2, .7)); P.append(lambda f, c=c, s=s: setattr(c, 'location', (s * .42, -.05 - .22 * math.cos(6.283 * f) * s, .17 + .16 * max(0, math.sin(6.283 * f) * s))))
elif CON == 'nuoc':        # quái nước: giọt nước lớn có vây, bong bóng
    n = vl('#1f86d8', .06, .12, sss=.5, son=1, mp='#1a7fe0'); n.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .55; n.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.2
    b = dat([cau(0, 0, .75, .85, s=(1.1, 1, .85)), cau(0, .02, 1.3, .55), cau(.02, .05, 1.75, .3), cau(.1, .1, 2.05, .14), cau(-.7, -.2, .28, .35, s=(1, 1, .7)), cau(.7, -.2, .28, .35, s=(1, 1, .7)), cau(0, -.5, .25, .4, s=(1, 1, .6))], n, .04, 8)
    P.append(lambda f: setattr(b, 'scale', (1 + .07 * math.sin(6.283 * f), 1 + .05 * math.sin(6.283 * f), 1 - .08 * math.sin(6.283 * f))))
    va = vl('#0c4fa8', .25, sss=.3, son=.8)
    for s in (-1, 1): o = non(s * .95, .05, 1.15, .32, .02, .75, va, (.1, s * 1.05, 0), v=20); o.scale = (.35, 1, 1); P.append(lambda f, o=o, s=s: setattr(o, 'rotation_euler', (.1, s * (1.05 + .3 * math.sin(6.283 * f)), 0)))
    o = non(0, .25, 2.0, .3, .02, .8, va, (-.5, 0, 0), v=20); o.scale = (.3, 1, 1)
    mat(.3, -.6, 1.25, .2, '#f4fbff', '#07224d'); cau(0, -.86, .82, .2, vl('#06224f', .3), (1.5, .3, .6)); 
    for x, y, z, r in [(-.35, -.75, .6, .07), (.42, -.7, .72, .05), (.3, -.8, .45, .09), (-.5, -.6, .95, .045), (.12, -.55, 1.75, .05)]: cau(x, y, z, r, vl('#d8f4ff', .05, .6))
elif CON == 'khoi':        # quái khói: đám mây tro có sừng, lơ lửng
    k = vl('#6a5f78', .95, .02, sss=.4, h2='#b3a6b8', co=1.6); D = []
    for i, (x, y, z, r) in enumerate([(0, 0, 1.25, .72), (-.6, .05, 1.2, .46), (.6, .05, 1.18, .46), (-.32, -.1, 1.75, .44), (.34, -.05, 1.72, .46), (0, .1, 1.95, .4), (-.35, -.15, .8, .4), (.35, -.12, .78, .4), (.05, 0, .5, .32), (.2, .05, .25, .2), (.42, .1, .1, .11)]):
        o = cau(x, y, z, r, k); D.append((o, (x, y, z), i))
    P.append(lambda f: [(setattr(o, 'location', (p[0] + .05 * math.sin(6.283 * (f + i * .31)), p[1], p[2] + .07 * math.sin(6.283 * (f + i * .17)))), setattr(o, 'scale', (1 + .06 * math.sin(6.283 * (f + i * .4)),) * 3)) for o, p, i in D] and None)
    mat(.27, -.68, 1.5, .17, '#ffe45c', '#2b1040', 1.2); cau(0, -.78, 1.1, .24, vl('#241530', .8), (1.25, .35, .6))
    for s in (-1, 1): non(s * .42, 0, 2.3, .15, .01, .62, vl('#2e2438', .5), (.1, s * .5, 0), v=20)
    for s in (-1, 1): h = cau(s * 1.05, -.35, .95, .24, k); P.append(lambda f, h=h, s=s: setattr(h, 'location', (s * 1.05, -.35 - .1 * math.cos(6.283 * f) * s, .95 + .16 * math.sin(6.283 * f + s))))
elif CON == 'da':          # cừu đá húc: phải dựng khiên
    d = vl('#7d7a72', .9, h2='#a39c8c', co=3); r = vl('#5f7a3a', .95, h2='#86a04c', co=5); sg = vl('#d9b46a', .4, h2='#f0d79a', co=4, son=.3)
    dat([cau(0, .3, 1.0, .85, s=(1.1, 1.1, .92)), cau(0, -.45, .95, .55), cau(0, -.75, .75, .38)], d, .05, 1, xoc=.12)
    for x, y, z, q in [(-.4, .3, 1.72, .32), (.3, .5, 1.75, .36), (0, .05, 1.8, .3), (.65, .2, 1.45, .24), (-.72, .4, 1.4, .26)]: cau(x, y, z, q, r, (1.2, 1.2, .45))
    for s in (-1, 1):
        for i in range(11): a = i * .46; q = .5 * (1 - i * .045); cau(s * (.5 + .16 * i * .3 + .0), -.55 - .42 * math.sin(a) * q * 1.6 + .1, 1.25 + .5 * math.cos(a) * q * 1.4 - .15, .21 * (1 - i * .065), sg)
        c = non(s * .42, -.25, .28, .24, .28, .56, d, v=10, tron=.06); P.append(lambda f, c=c, s=s: (setattr(c, 'location', (s * .42, -.25 - .3 * math.cos(6.283 * f) * s, .28 + .14 * max(0, math.sin(6.283 * f) * s)))))
        c2 = non(s * .5, .7, .28, .24, .28, .56, d, v=10, tron=.06); P.append(lambda f, c=c2, s=s: (setattr(c, 'location', (s * .5, .7 + .3 * math.cos(6.283 * f) * s, .28 + .14 * max(0, -math.sin(6.283 * f) * s)))))
    mat(.24, -.95, 1.08, .1, '#ff4a2a', '#3a0500', 1.6)
    for s in (-1, 1): non(s * .24, -1.0, 1.24, .16, .05, .09, d, (1.35, s * .5, 0), v=10); cau(s * .1, -1.1, .72, .055, vl('#2a2622', .8))
elif CON == 'trum':        # trùm: vua đá ngũ sắc, lõi sáng giữa ngực
    KHO = 4.7; TAMZ = 1.75; d = nut(vl('#3c3350', .7, .1, h2='#5b4a70', co=2.5), '#a44dff', 3.4, 1.2, .024); v = vl('#e8b040', .25, kl=.9)
    dat([cau(0, .05, 1.75, 1.05, s=(1.15, .85, .95)), cau(0, .05, 1.05, .72), cau(-.95, 0, 2.2, .5), cau(.95, 0, 2.2, .5), cau(0, -.1, 2.75, .55)], d, .055, 1, xoc=.12)
    cau(0, -.82, 1.7, .36, vl('#e9b8ff', .2, 1.8, mp='#c070ff')); 
    for i in range(10): a = i / 10 * 6.283; cau(.42 * math.cos(a), -.84, 1.7 + .42 * math.sin(a), .075, v)
    mat(.22, -.58, 2.8, .13, '#f7d8ff', '#5a10a0', 1.5); 
    for s in (-1, 1): non(s * .23, -.62, 2.98, .19, .05, .1, d, (1.35, s * .5, 0), v=10)
    for i in range(7): a = (i - 3) * .42; non(.46 * math.sin(a), .0 - .38 * math.cos(a) + .1, 3.32 + (.1 if i % 2 else .22), .13, .0, .5 if i % 2 else .72, v, (.15 * math.cos(a), .25 * math.sin(a), 0), v=6, tron=0)
    bpy.ops.mesh.primitive_torus_add(location=(0, .02, 3.12), major_radius=.47, minor_radius=.075, major_segments=48); bpy.ops.object.shade_smooth(); vao(bpy.context.object, v)
    for i, m in enumerate(['#4fb4ea', '#ff7a1a', '#2f7fe8', '#b9b2c4', '#8aa84a']): a = (i - 2) * .5; non(1.25 * math.sin(a), .55, 2.75 + .55 * math.cos(a), .16, 0, .95, vl(m, .15, .8, son=1), (-.3, a * .9, 0), v=6, tron=0)
    for s in (-1, 1):
        t = tay(s * 1.15, 0, 2.2); o = dat([cau(s * 1.35, -.1, 1.75, .36), cau(s * 1.5, -.25, 1.25, .42), cau(s * 1.52, -.4, .85, .52)], d, .055, 1, xoc=.1); o.parent = t; bpy.context.view_layer.update(); o.matrix_parent_inverse = t.matrix_world.inverted(); P.append(lambda f, t=t, s=s: setattr(t, 'rotation_euler', (.35 * math.sin(6.283 * f) * s, 0, 0)))
        c = dat([cau(s * .55, 0, .55, .38), cau(s * .6, -.12, .22, .42, s=(1, 1.2, .6))], d, .055, 1, xoc=.08); P.append(lambda f, c=c, s=s: setattr(c, 'location', (0, -.2 * math.cos(6.283 * f) * s, .16 * max(0, math.sin(6.283 * f) * s))))
elif CON == 'phapsu':      # pháp sư nhìn từ sau lưng
    KHO = 3.5; TAMZ = 1.46; ao = vl('#23508f', .75, h2='#2c62a8', co=2); la = vl('#f0c04a', .3, kl=.7); mu = vl('#1d437c', .7, h2='#2a5da0', co=2); da = vl('#f0c39a', .5, sss=.4); go = vl('#6b4226', .6, h2='#8a5a34', co=6)
    prof = [(.0, 0), (.82, 0), (.84, .06), (.7, .35), (.56, .8), (.46, 1.2), (.4, 1.45), (.2, 1.55), (0, 1.56)]
    def xoayt(pf, m, x=0, y=0, z=0):
        me = bpy.data.meshes.new('p'); me.from_pydata([(r, 0, h) for r, h in pf], [(i, i + 1) for i in range(len(pf) - 1)], []); o = bpy.data.objects.new('p', me); S.collection.objects.link(o); o.location = (x, y, z); w = o.modifiers.new('s', 'SCREW'); w.steps = w.render_steps = 64; w.use_normal_calculate = True; w.use_merge_vertices = True; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth_by_angle(); return vao(o, m)
    A = xoayt(prof, ao)
    for v_ in A.data.vertices: a = math.atan2(v_.co.y, v_.co.x); k = max(0, 1 - v_.co.z / 1.3); q = 1 + .07 * k * math.sin(a * 9); v_.co.x *= q; v_.co.y *= q
    bpy.ops.mesh.primitive_torus_add(location=(0, 0, .07), major_radius=.84, minor_radius=.05, major_segments=64); vao(bpy.context.object, la); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(location=(0, 0, 1.0), major_radius=.51, minor_radius=.055, major_segments=64); vao(bpy.context.object, vl('#7a3b1c', .5)); bpy.ops.object.shade_smooth()
    cau(0, 0, 1.78, .34, da); cau(0, .1, 1.72, .36, vl('#efe9df', .8, h2='#ffffff', co=8), (1.02, .9, 1.0))
    xoayt([(0, 1.9), (.86, 1.86), (.9, 1.9), (.86, 1.95), (.44, 2.02), (.4, 2.1), (.33, 2.35), (.22, 2.68), (.1, 2.98), (0, 3.1)], mu); M = bpy.context.object
    for v_ in M.data.vertices:
        k = max(0, v_.co.z - 2.3); v_.co.x += .42 * k * k; v_.co.z -= .16 * k * k
    bpy.ops.mesh.primitive_torus_add(location=(0, 0, 2.09), major_radius=.42, minor_radius=.055, major_segments=64); vao(bpy.context.object, la); bpy.ops.object.shade_smooth()
    for i in range(6): a = 1.2 + i * 1.1; cau(.33 * math.cos(a), .33 * math.sin(a), 2.3 + .05 * (i % 3), .035, la)
    t = tay(.5, 0, 1.35); con = [dat([cau(.62, -.02, 1.2, .2), cau(.76, .14, 1.02, .19), cau(.86, .3, .95, .2)], ao, .04, 5), cau(.92, .42, .96, .12, da)]
    g = [non(.95, .42, 1.25, .045, .04, 2.6, go, v=14, tron=.01), cau(.95, .42, 2.78, .17, vl('#dff4ff', .1, 1.0, mp='#bfe6ff', son=1), (1, 1, 1.25))]
    for i in range(3): a = i * 2.094; g.append(non(.95 + .15 * math.cos(a), .42 + .15 * math.sin(a), 2.66, .035, .02, .42, la, (.3 * math.sin(a) * -1, .3 * math.cos(a), 0), v=10, tron=0))
    bpy.context.view_layer.update()
    for o in con + g: o.parent = t; o.matrix_parent_inverse = t.matrix_world.inverted()
    t2 = tay(-.5, 0, 1.35); c2 = [dat([cau(-.62, -.02, 1.2, .2), cau(-.78, .1, 1.05, .19), cau(-.9, .22, 1.05, .19)], ao, .04, 5), cau(-1.02, .32, 1.1, .12, da)]; bpy.context.view_layer.update()
    for o in c2: o.parent = t2; o.matrix_parent_inverse = t2.matrix_world.inverted()
    # khung 0-3 đứng thở, 4-7 vung gậy
    def tu(f):
        i = round(f * 8); k = [0, 0, 0, 0, .55, 1, .9, .45][i % 8]; h = math.sin(i * 1.57) * .02 if i < 4 else 0; t.rotation_euler = (-.95 * k, .12 * k, 0); t2.rotation_euler = (-.8 * k, -.2 * k, 0); goc.scale = (1 - h, 1 - h, 1 + h); goc.rotation_euler = (-.10 * k, 0, 0)
    P.append(tu); goc.rotation_euler.z = 0
# đèn và máy quay: nhìn từ phía pháp sư, chếch xuống
def den(x, y, z, r, e, m):
    l = bpy.data.lights.new('d', 'AREA'); l.energy = e; l.size = r; l.color = m; o = bpy.data.objects.new('d', l); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (Vector((0, 0, 1.2)) - o.location).to_track_quat('-Z', 'Y').to_euler()
den(-4.5, -5, 6, 3, 620, (1, .86, .68)); den(5, -3, 3.5, 4, 210, (.6, .78, 1)); den(2.5, 5, 5, 2.5, 760, (1, .55, .42)); den(-4, 4, 3, 2, 330, (.45, .75, 1))
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.36, .42, .62, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .55
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = KHO; cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam; ng = math.radians(20); cam.location = (0, -20 * math.cos(ng), TAMZ + 20 * math.sin(ng)); cam.rotation_euler = (math.pi / 2 - ng, 0, 0)
CO = 384 if CON == 'trum' else 288; S.render.resolution_x = S.render.resolution_y = CO
for i in (XEM if XEM is not None else range(8)):
    for p in P: p(i / 8)
    S.render.filepath = f'{RA}/{CON}-{i}.png'; bpy.ops.render.render(write_still=True)
