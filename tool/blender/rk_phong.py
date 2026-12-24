"""Rút khối: căn phòng lúc chạng vạng, chụp toàn cảnh 360 độ từ chỗ đặt tháp (Cycles). python3 phong.py <ra.exr> <rộng> <mẫu>
Trục Blender: x phải, y về phía cửa sổ, z lên. Gốc = mặt bàn; sàn ở -0.75 m."""
import bpy, sys, math, random
ra, RONG, MAU = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; rd = random.Random(5)
S.render.engine = 'CYCLES'; S.cycles.samples = MAU; S.cycles.use_denoising = True; S.cycles.max_bounces = 7; S.cycles.sample_clamp_indirect = 6
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
kho = {}
def vl(h, nham=.6, phat=0, kl=0):
    k = (h, nham, phat, kl)
    if k not in kho:
        m = bpy.data.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = nham; b.inputs['Metallic'].default_value = kl
        if phat: b.inputs['Emission Color'].default_value = lin(h); b.inputs['Emission Strength'].default_value = phat
        kho[k] = m
    return kho[k]
def hop(x, y, z, a, b, c, m, xoay=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(0, 0, xoay)); o = bpy.context.object; o.scale = (a, b, c); o.data.materials.append(m)
    w = o.modifiers.new('b', 'BEVEL'); w.width = min(.012, min(a, b, c) * .3) / 1; w.segments = 2; return o
def cau(x, y, z, r, m, dep=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=24, ring_count=14); o = bpy.context.object; o.scale.z = dep; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def tru(x, y, z, r, h, m, r2=None):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z), vertices=36); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(); return o
SAN, TRAN = -.75, 2.05
TUONG, SANG, GO, GOD = vl('#24484d', .85), vl('#d9c3a0', .8), vl('#8a5a34', .5), vl('#4a2c1a', .45)
# sàn ván, trần, tường
for i in range(-14, 15): hop(i * .24, 0, SAN - .02, .236, 7, .04, vl(['#7a4c2b', '#855531', '#6f4426', '#8e5d38'][rd.randrange(4)], .4))
hop(0, 0, TRAN + .05, 7, 7, .1, vl('#6e5a47', .9))
hop(-3.05, 0, .65, .1, 6.6, 2.9, TUONG); hop(3.05, 0, .65, .1, 6.6, 2.9, vl('#a8472f', .9)); hop(0, -3.05, .65, 6.6, .1, 2.9, TUONG)
# cửa sổ lớn phía +y
WX, W0, W1 = 2.05, -.35, 1.75
hop(-(3.1 + WX) / 2, 3.05, .65, 3.1 - WX, .12, 2.9, TUONG); hop((3.1 + WX) / 2, 3.05, .65, 3.1 - WX, .12, 2.9, TUONG)
hop(0, 3.05, (SAN + W0) / 2, 2 * WX, .12, W0 - SAN, TUONG); hop(0, 3.05, (W1 + TRAN) / 2, 2 * WX, .12, TRAN - W1, TUONG)
for x in (-WX, -WX / 3, WX / 3, WX): hop(x, 3.02, (W0 + W1) / 2, .07, .1, W1 - W0, GOD)
for z in (W0, 1.15, W1): hop(0, 3.02, z, 2 * WX + .1, .1, .07, GOD)
hop(0, 2.9, W0 - .03, 2 * WX + .3, .34, .05, GO)
# trời chạng vạng
m = bpy.data.materials.new('troi'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); r = nt.nodes.new('ShaderNodeValToRGB'); g = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); mp = nt.nodes.new('ShaderNodeMapRange')
mp.inputs[1].default_value = -1.2; mp.inputs[2].default_value = 6.5; L = nt.links; L.new(g.outputs['Position'], s.inputs[0]); L.new(s.outputs['Z'], mp.inputs[0]); L.new(mp.outputs[0], r.inputs[0]); L.new(r.outputs[0], e.inputs[0]); L.new(e.outputs[0], o.inputs[0]); e.inputs[1].default_value = 3.4
el = r.color_ramp.elements; el[0].position = 0; el[0].color = lin('#ffb45a'); el[1].position = 1; el[1].color = lin('#2f4f86')
for p, c in ((.16, '#ff9a4d'), (.32, '#f07b5e'), (.52, '#a5648c')): q = el.new(p); q.color = lin(c)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 14, 3), rotation=(math.pi / 2, 0, 0)); p = bpy.context.object; p.scale = (40, 16, 1); p.data.materials.append(m)
for i in range(26):      # nhà xa và đèn thành phố
    x = -13 + i + rd.random() * .5; h = .5 + rd.random() * 2.2; hop(x, 12.5, -1.5 + h / 2, .8, .3, h, vl('#3a2f4e', .9))
    for k in range(5):
        if rd.random() < .75: cau(x + rd.uniform(-.3, .3), 12.2, -1.3 + rd.random() * h * .85, .05, vl(['#ffd27a', '#ffb45a', '#fff0c8'][k % 3], .5, 38))
# rèm
for s_ in (-1, 1):
    for k in range(9): tru(s_ * (WX + .02 + k * .055), 2.86 + .03 * (k % 2), .62, .042, 2.6, vl('#c8a066', .95))
# kệ sách bên trái
for z in (-.35, .1, .55, 1.0, 1.45): hop(-2.82, .1, z, .34, 3.6, .035, GO)
for y in (-1.7, -.5, .7, 1.9): hop(-2.82, y, .55, .34, .035, 2.2, GO)
MAUS = ['#c8432f', '#e0a02e', '#1f5a63', '#e8dcc0', '#2d3e66', '#7a2e3a', '#5d7a4a', '#d9764a']
for z in (-.35, .1, .55, 1.0, 1.45):
    hop(-2.72, .1, z - .025, .02, 3.5, .012, vl('#ffcf8a', .5, 7))
    y = -1.62
    while y < 1.8:
        t = rd.random()
        if t < .72:
            n = rd.randrange(3, 9)
            for _ in range(n):
                w = rd.uniform(.022, .05); h = rd.uniform(.2, .33)
                if y > 1.8: break
                hop(-2.8, y, z + .02 + h / 2, .2, w * .92, h, vl(MAUS[rd.randrange(8)], .6)); y += w
            y += .03
        else:
            y += .1; k = rd.randrange(3); c = vl(MAUS[rd.randrange(8)], .25)
            (cau(-2.78, y, z + .11, .09, c) if k == 0 else tru(-2.78, y, z + .13, .075, .22, c, .04) if k == 1 else hop(-2.78, y, z + .1, .14, .14, .16, c)); y += .14
# phía sau: ghế dài, tranh, đèn cây
hop(.2, -2.5, -.5, 2.3, .85, .28, vl('#d08a3a', .9)); hop(.2, -2.86, -.15, 2.3, .22, .62, vl('#d08a3a', .9))
for s_ in (-1, 1): hop(.2 + s_ * 1.2, -2.5, -.3, .22, .85, .5, vl('#c47d30', .9))
for x, c in ((-.5, '#1f5a63'), (.05, '#e8dcc0'), (.8, '#c8432f')): q = hop(x, -2.62, -.18, .42, .16, .4, vl(c, .95)); q.rotation_euler = (-.25, 0, rd.uniform(-.1, .1))
for x, z, a, b, c in ((-1.0, .95, .62, .8, '#e0a02e'), (-.15, 1.05, .75, .55, '#c8432f'), (.75, .95, .6, .85, '#e8dcc0'), (-.15, .5, .5, .34, '#2d3e66')):
    hop(x, -2.98, z, a, .04, b, GOD); hop(x, -2.955, z, a - .08, .03, b - .08, vl('#efe6d2', .8)); (cau(x, -2.95, z, min(a, b) * .24, vl(c, .8)).scale.__setitem__(1, .08))
tru(2.0, -2.3, .1, .015, 1.7, vl('#caa25a', .3, 0, 1)); tru(2.0, -2.3, 1.05, .24, .34, vl('#ffd9a0', .8, 9), .15); tru(2.0, -2.3, SAN + .02, .16, .03, vl('#caa25a', .3, 0, 1))
# bên phải: bàn thợ, bảng treo, cây
hop(2.62, .2, .02, .72, 2.4, .06, GO); [hop(2.62, y, -.37, .6, .07, .74, GOD) for y in (-.9, 1.3)]
hop(2.98, .2, .85, .03, 2.2, .95, vl('#caa06a', .8))
for i in range(11): hop(2.94, -.7 + i * .18, .9 + .12 * (i % 3) - .1, .03, .035 + .03 * (i % 2), .24 + .1 * (i % 4), vl(MAUS[i % 8], .4))
for y in (-.4, .85): tru(2.5, y, 1.78, .006, .55, GOD); tru(2.5, y, 1.45, .17, .16, vl('#1f5a63', .4), .04); cau(2.5, y, 1.38, .055, vl('#ffe2b0', .5, 60))
for i in range(6): hop(2.6 + rd.uniform(-.15, .1), -.7 + i * .33, .12, .12, .16 + .1 * rd.random(), .13, vl(MAUS[(i * 3) % 8], .6), rd.random())
def cay(x, y, z, r, n, h):
    tru(x, y, z + .16, r * .7, .32, vl('#c9b08a', .8), r)
    for i in range(n):
        a = i * 2.4; k = .3 + .7 * rd.random(); q = cau(x + math.cos(a) * r * 1.5 * k, y + math.sin(a) * r * 1.5 * k, z + .4 + h * rd.random(), .15, vl(['#3f6b3a', '#547f45', '#2f5434'][i % 3], .6)); q.scale = (1, .45, .22); q.rotation_euler = (rd.uniform(-.7, .7), rd.uniform(-.7, .7), a)
cay(2.55, 2.35, SAN, .24, 34, 1.3); cay(-2.45, 2.5, SAN, .22, 28, 1.0); cay(-2.5, -2.5, SAN, .24, 30, 1.2)
# dây đèn tròn vắt trần
for d in range(3):
    for i in range(15):
        t = i / 14; x = -2.9 + 5.8 * t; y = (-1.9, .1, 1.9)[d] + .5 * math.sin(t * 3 + d); cau(x, y, 1.92 - .3 * math.sin(math.pi * ((t * 2) % 1)), .03, vl('#ffd08a', .5, 55))
tham = tru(0, 0, SAN + .008, 1.7, .016, vl('#c9653f', .95)); tru(0, 0, SAN + .012, 1.45, .016, vl('#ead9b8', .95)); tru(0, 0, SAN + .016, 1.15, .016, vl('#1f5a63', .95))
def den(kieu, vt, nl, mau, co, huong=None):
    l = bpy.data.lights.new('l', kieu); l.energy = nl; l.color = lin(mau)[:3]; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = vt
    if kieu == 'AREA': l.size = co; o.rotation_euler = huong
    else: l.shadow_soft_size = co
den('AREA', (0, 2.75, .8), 70, '#ff9d63', 2.6, (-math.pi / 2, 0, 0)); den('POINT', (.3, -.6, 1.6), 13, '#ffd9a8', .2); den('POINT', (2.0, -2.0, .9), 12, '#ffc27a', .15); den('POINT', (2.2, .2, 1.2), 13, '#ffd09a', .1); den('POINT', (-1.7, .2, 1.3), 13, '#ffd09a', .15)
c = bpy.data.cameras.new('c'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; co = bpy.data.objects.new('c', c); S.collection.objects.link(co); co.location = (0, 0, .12); co.rotation_euler = (math.pi / 2, 0, 0); S.camera = co
S.render.resolution_x = RONG; S.render.resolution_y = RONG // 2; S.view_settings.view_transform = 'Raw' if ra.endswith('.exr') else 'Standard'
S.render.image_settings.file_format = 'OPEN_EXR'; S.render.filepath = ra; bpy.ops.render.render(write_still=True)
