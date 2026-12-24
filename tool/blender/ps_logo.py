"""Logo động của Pháp sư phép trên trang chủ: bàn tay pháp sư giơ lần lượt 1 đến 5 ngón, mỗi số một màu phép (Cycles).
   python3 tool/blender/ps_logo.py <thư mục khung tạm> [chỉ xem: các giây cách nhau dấu phẩy]
   Ra picture/icon/phapsuphep.webp (lặp) và phapsuphep-tinh.webp (ảnh đứng). Cần: pip install bpy pillow"""
import bpy, sys, os, math
from mathutils import Vector
from PIL import Image
TAM, XEM = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
os.makedirs(TAM, exist_ok=True); FPS, CO, NHIP = 15, 192, .8; DAI = NHIP * 5
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.samples = 30; S.cycles.use_denoising = True; S.cycles.max_bounces = 4
S.render.resolution_x = S.render.resolution_y = CO; S.view_settings.view_transform = 'Standard'; S.view_settings.exposure = -.1
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
def vl(h, nham=.5, kl=0, phat=0):
    m = bpy.data.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = nham; b.inputs['Metallic'].default_value = kl
    if phat: b.inputs['Emission Color'].default_value = lin(h); b.inputs['Emission Strength'].default_value = phat
    return m
MAU = ['#ff6a14', '#4cc4ff', '#ffd934', '#5fe6a4', '#ffb23c']; DA = vl('#f2bd8e', .45); DA.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .25
# gốc ngón, hướng, độ dài: cái, trỏ, giữa, áp út, út
F = [((-.62, -.1), 42, .74), ((-.47, .5), 9, 1.02), ((-.15, .6), 2, 1.14), ((.18, .56), -5, 1.04), ((.47, .42), -14, .82)]
BO = {1: [1], 2: [1, 2], 3: [1, 2, 3], 4: [1, 2, 3, 4], 5: [0, 1, 2, 3, 4]}
mb = bpy.data.metaballs.new('tay'); mb.resolution = .07; mb.render_resolution = .045; mb.threshold = .35; tay = bpy.data.objects.new('tay', mb); S.collection.objects.link(tay); mb.materials.append(DA)
def dang(m):                                             # m[i]: 0 gập, 1 duỗi
    mb.elements.clear()
    def vien(p, r): e = mb.elements.new(); e.co = p; e.radius = r * 1.5; e.stiffness = 2.2
    for x in (-.36, -.1, .16, .4):
        for y in (-.42, -.14, .14, .38): vien((x * (1 - .1 * (y < -.3)), 0, y), .3)
    for i, ((x, y), g, L) in enumerate(F):
        a = math.radians(-g); k = m[i]; n = 9
        for j in range(n):
            t = j / (n - 1); d = t * L * (.22 + .78 * k); cong = (1 - k) * math.sin(min(1, t * 1.15) * math.pi) * .42 if i else (1 - k) * t * .34
            vien((x + math.sin(a) * d + ((1 - k) * t * .75 if i == 0 else 0), -cong - (1 - k) * .12, y + math.cos(a) * d * (1 if i else .55 + .45 * k) - (1 - k) * t * (.18 if i else .1)), .185 if i else .2)
ao = vl('#2a5cb0', .7); la = vl('#f3bd4c', .3, .7)
def tru(z, r1, r2, h, m): bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=h, location=(.02, 0, z), vertices=64); o = bpy.context.object; w = o.modifiers.new('b', 'BEVEL'); w.width = .05; w.segments = 3; bpy.ops.object.shade_smooth_by_angle(); o.data.materials.append(m)
tru(-1.5, 1.05, .74, 1.4, ao); bpy.ops.mesh.primitive_torus_add(location=(.02, 0, -.8), major_radius=.72, minor_radius=.11, major_segments=64); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(la)
NEN = bpy.data.materials.new('nen'); NEN.use_nodes = True; N, L_ = NEN.node_tree.nodes, NEN.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = 1; b.inputs['Emission Strength'].default_value = 1; g = N.new('ShaderNodeNewGeometry'); v = N.new('ShaderNodeVectorMath'); v.operation = 'DISTANCE'; v.inputs[1].default_value = (0, 3, .35); L_.new(g.outputs['Position'], v.inputs[0]); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .4; r.inputs[2].default_value = 2.9; L_.new(v.outputs['Value'], r.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L_.new(r.outputs[0], mx.inputs['Factor']); mx.inputs[7].default_value = lin('#2a1560'); L_.new(mx.outputs[2], b.inputs['Emission Color'])
bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 3, 0), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(NEN)
QUA = vl('#ffffff', .2, 0, 1); qb = QUA.node_tree.nodes['Principled BSDF']; HAT = []
for i in range(7): bpy.ops.mesh.primitive_ico_sphere_add(radius=.1 if i % 2 else .14, subdivisions=3, location=(0, 0, 0)); o = bpy.context.object; o.data.materials.append(QUA); HAT.append(o)
def den(x, y, z, r, e, m):
    l = bpy.data.lights.new('d', 'AREA'); l.energy = e; l.size = r; l.color = m; o = bpy.data.objects.new('d', l); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (Vector((0, 0, .2)) - o.location).to_track_quat('-Z', 'Y').to_euler(); return l
den(-3, -5, 4, 2.5, 620, (1, .9, .78)); den(4, -3, 1, 3, 170, (.7, .75, 1)); VI = [den(-2.6, 1.6, 1.5, 1.5, 260, (1, 1, 1)), den(2.6, 1.6, 1.5, 1.5, 260, (1, 1, 1))]
c = bpy.data.cameras.new('c'); c.lens = 80; cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam; cam.location = (0, -8.2, .5); cam.rotation_euler = (Vector((0, 0, .32)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
em = lambda x: x * x * (3 - 2 * x)
def dat(t):
    t %= DAI; i = int(t / NHIP); u = t / NHIP - i; n = i + 1; tr = (i - 1) % 5; k = em(min(1, u / .28)); A, B = BO[tr + 1], BO[n]; dang([(0 if q not in A else 1) * (1 - k) + (0 if q not in B else 1) * k for q in range(5)])
    a, b_ = lin(MAU[tr]), lin(MAU[i]); m = tuple(a[q] * (1 - k) + b_[q] * k for q in range(3)); mx.inputs[6].default_value = (*m, 1); qb.inputs['Emission Color'].default_value = (*m, 1); qb.inputs['Base Color'].default_value = (*m, 1); nay = math.exp(-((u - .3) / .16) ** 2)
    for l in VI: l.color = m; l.energy = 260 + 420 * nay
    b.inputs['Emission Strength'].default_value = .85 + .35 * nay; s = 1 + .05 * nay; tay.scale = (s, s, s); tay.rotation_euler.y = .05 * math.sin(6.283 * t / DAI)
    for j, o in enumerate(HAT): q = 6.283 * (j / 7 + t / DAI); o.location = (1.52 * math.cos(q), .5, .35 + 1.42 * math.sin(q)); o.scale = (1 + .5 * nay,) * 3
def khung(t, f): dat(t); S.render.filepath = f; bpy.ops.render.render(write_still=True)
if XEM:
    for i, t in enumerate(XEM.split(',')): khung(float(t), f'{TAM}/xem{i}.png')
else:
    N_ = round(DAI * FPS); TU, BUOC = int(os.environ.get('TU', 0)), int(os.environ.get('BUOC', 1))
    for i in range(TU, N_, BUOC): khung(i / FPS, f'{TAM}/k{i:03d}.png')
    if all(os.path.exists(f'{TAM}/k{i:03d}.png') for i in range(N_)):
        I = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../picture/icon/'); anh = [Image.open(f'{TAM}/k{i:03d}.png').convert('RGB') for i in range(N_)]
        anh[0].save(I + 'phapsuphep.webp', save_all=True, append_images=anh[1:], duration=round(1000 / FPS), loop=0, quality=70, method=6); anh[round(4.6 * NHIP * FPS)].save(I + 'phapsuphep-tinh.webp', quality=86, method=6)
        print([(f, os.path.getsize(I + f) // 1024) for f in ('phapsuphep.webp', 'phapsuphep-tinh.webp')])
