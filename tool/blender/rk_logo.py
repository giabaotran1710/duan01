"""Logo động của Rút khối trên trang chủ: một khối trượt khỏi tháp, bay lên đỉnh, thả xuống rồi lặp lại (Cycles).
   python3 tool/blender/rk_logo.py <thư mục khung tạm> [chỉ xem: các giây cách nhau dấu phẩy]
   Ra picture/icon/rutkhoi.webp (lặp) và rutkhoi-tinh.webp (ảnh đứng). Cần: pip install bpy pillow"""
import bpy, sys, os, math
from PIL import Image
TAM, XEM = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
os.makedirs(TAM, exist_ok=True); DAI, FPS, CO = 3.6, 20, 192
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.samples = 40; S.cycles.use_denoising = True; S.cycles.max_bounces = 4
S.render.resolution_x = S.render.resolution_y = CO; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .35
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
def vl(h, nham=.5):
    m = bpy.data.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = nham; return m
GO = [vl('#e8b877', .55), vl('#dfa965', .55), vl('#f0c78c', .55)]; SON = [vl('#cf3f26', .3), vl('#f0a01e', .3), vl('#0f6a78', .3)]
def khoi(i):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (3, .97, .6); bpy.ops.object.transform_apply(scale=True)
    for v in (-1.02, 1.02): bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=(v, 0, 0), plane_no=(1, 0, 0)); bpy.ops.object.mode_set(mode='OBJECT')
    o.data.materials.append(GO[i % 3]); o.data.materials.append(SON[(i * 5 + i // 3) % 3])
    for f in o.data.polygons: f.material_index = 1 if abs(f.center.x) > 1.02 else 0
    w = o.modifiers.new('b', 'BEVEL'); w.width = .075; w.segments = 3; w.limit_method = 'ANGLE'; bpy.ops.object.shade_smooth_by_angle(); return o
goc = bpy.data.objects.new('goc', None); S.collection.objects.link(goc)
TANG, DOI = 5, 2 * 3 + 1; K = []
for t in range(TANG):
    for k in range(3):
        o = khoi(len(K)); o.parent = goc; q = t % 2; o.rotation_euler.z = math.pi / 2 * q; o.location = ((k - 1) if q else 0, 0 if q else (k - 1), .6 * t + .3); K.append(o)
DOI = 3 * 2 + 0; ra_, dich = K[DOI], (-1, 0, .6 * TANG + .3)      # khối ngoài cùng của tầng giữa, nhìn thấy trọn
bpy.ops.mesh.primitive_cylinder_add(radius=4.1, depth=.5, location=(0, 0, -.25), vertices=96); b = bpy.context.object; b.data.materials.append(vl('#7a3a20', .35)); w = b.modifiers.new('b', 'BEVEL'); w.width = .12; w.segments = 4; bpy.ops.object.shade_smooth_by_angle()
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, -3)); bpy.context.object.data.materials.append(vl('#2f8f9c', .9))
bpy.ops.mesh.primitive_plane_add(size=80, location=(-14, 14, 0), rotation=(math.pi / 2, 0, math.pi / 4)); bpy.context.object.data.materials.append(vl('#3aa3ae', .9))
def den(x, y, z, r, e, m):
    l = bpy.data.lights.new('d', 'AREA'); l.energy = e; l.size = r; l.color = m; o = bpy.data.objects.new('d', l); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (-o.location).to_track_quat('-Z', 'Y').to_euler()
den(3, -8, 9, 3, 1500, (1, .84, .62)); den(-9, -3, 5, 5, 420, (.55, .8, 1)); den(-4, 8, 7, 3, 900, (1, .55, .35)); den(-5, 5, 9, 8, 3500, (1, .8, .62))
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.35, .42, .5, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .5
c = bpy.data.cameras.new('c'); c.lens = 88; cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam; cam.location = (8.6, -11.6, 6.6)
from mathutils import Vector
cam.rotation_euler = (Vector((.35, 0, 1.95)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
kep = lambda v: max(0, min(1, v)); em = lambda t, a, b: (lambda k: k * k * (3 - 2 * k))(kep((t - a) / (b - a)))
def dat(t):
    x0, y0, z0 = 0, -1, .6 * 2 + .3; k1, k2, kz, roi = em(t, .2, .85), em(t, 1.2, 1.72), em(t, .8, 1.32), kep((t - 2.0) / .17) ** 2
    lac = math.sin((t - 1.7) * 9) * .5 * em(t, 1.5, 1.8) * (1 - em(t, 1.85, 2.0)); no = kep((t - 2.17) / .5); nhun = math.exp(-no * 5) * math.sin(no * 16) * .07 if t > 2.17 else 0
    het = em(t, 3.05, 3.25); moi = em(t, 3.25, 3.5)          # khối trên đỉnh thu nhỏ rồi hiện lại đúng chỗ cũ, để vòng lặp liền mạch
    px, py = x0 + 2.7 * k1, y0
    if t < 3.25: ra_.location = (px * (1 - k2) + (0 + lac) * k2 + 0, py, z0 + (.6 * 5 + .3 + .75 - z0) * kz - .75 * roi); ra_.scale = (1 - het,) * 3
    else: ra_.location = (x0, y0, z0); ra_.scale = (moi,) * 3
    ra_.rotation_euler.z = 0
    ra_.rotation_euler.y = -.10 * math.sin(math.pi * k1) * (1 - k2) + lac * .12
    goc.scale = (1 + nhun * .5, 1 + nhun * .5, 1 - nhun); goc.rotation_euler = (.018 * math.sin(k1 * 14) * (1 - k1), 0, .10 + .06 * math.sin(t / DAI * 2 * math.pi))
ds = [float(x) for x in XEM.split(',')] if XEM else [i / FPS for i in range(int(DAI * FPS))]; anh = []
for i, t in enumerate(ds):
    dat(t); S.render.filepath = os.path.join(TAM, f'k{i:03d}.png'); bpy.ops.render.render(write_still=True); anh.append(Image.open(S.render.filepath).convert('RGB'))
if not XEM:
    I = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../picture/icon/')
    anh[0].save(I + 'rutkhoi.webp', save_all=True, append_images=anh[1:], duration=1000 // FPS, loop=0, quality=66, method=6); anh[int(1.75 * FPS)].save(I + 'rutkhoi-tinh.webp', quality=86, method=6)
    print([(f, os.path.getsize(I + f) // 1024) for f in ('rutkhoi.webp', 'rutkhoi-tinh.webp')])
