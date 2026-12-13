"""Cây thông, tảng đá, khúc gỗ, nhà gỗ cho Trượt tuyết (low-poly, tuyết phủ). Chạy: python3 truottuyet_props.py <thư mục ra>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import bmesh, random
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
SNOW = None

def mats():
    global SNOW
    SNOW = mat('snow', srgb('#f4f8ff'), .9)
    return dict(
        bark=mat('bark', srgb('#4a2f1b'), .9), barkL=mat('barkL', srgb('#6b4527'), .9), ring=mat('ring', srgb('#c99a5b'), .8),
        pine=mat('pine', srgb('#1e5a3a'), .85), pineD=mat('pineD', srgb('#16442c'), .85),
        rock=mat('rock', srgb('#6c7080'), .95), rockD=mat('rockD', srgb('#545866'), .95),
        roof=mat('roof', srgb('#5a2a1a'), .9), win=mat('win', srgb('#ffd27a'), .3), door=mat('door', srgb('#3a2010'), .9),
        stone=mat('stone', srgb('#7a7a86'), .95), frame=mat('frame', srgb('#f1e4c8'), .7))

def obj_mats(o, *ms):
    o.data.materials.clear()
    for m in ms: o.data.materials.append(m)

def paint_up(o, thr, idx, zmin=-99):
    """Mặt hướng lên (và cao hơn zmin) dùng vật liệu idx, tạo lớp tuyết."""
    mw = o.matrix_world
    for p in o.data.polygons:
        n = (mw.to_3x3() @ p.normal).normalized(); c = mw @ p.center
        if n.z > thr and c.z > zmin: p.material_index = idx

def tree(M):
    reset(); M = mats()
    random.seed(3)
    t = cyl('trunk', (0, 0, 0.55), 0.17, 1.1, M['bark'], verts=7, r2=0.11)
    tiers = [(0.75, 1.3, 1.7), (1.75, 1.02, 1.5), (2.7, 0.74, 1.3), (3.5, 0.45, 1.05)]
    for k, (z, r, h) in enumerate(tiers):
        bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=r, radius2=0, depth=h, location=(0, 0, z + h / 2), rotation=(0, 0, k * 0.6))
        o = bpy.context.object; obj_mats(o, M['pine'] if k % 2 == 0 else M['pineD'], SNOW)
        # mép dưới lởm chởm như cành rủ
        bm = bmesh.new(); bm.from_mesh(o.data)
        for v in bm.verts:
            if v.co.z < -h / 2 + 1e-3:
                i = round(math.atan2(v.co.y, v.co.x) / (2 * math.pi / 9))
                v.co.z -= 0.12 if i % 2 else 0
                v.co.x *= 1.06 if i % 2 else 0.92; v.co.y *= 1.06 if i % 2 else 0.92
        bm.to_mesh(o.data); bm.free()
        # chóp tuyết: phần trên của tầng
        bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=r * 0.62, radius2=0, depth=h * 0.42, location=(0, 0, z + h * 0.58 + 0.04 + h * 0.21), rotation=(0, 0, k * 0.6 + 0.35))
        s = bpy.context.object; obj_mats(s, SNOW)
    return export_js(None, None)

def rock(M):
    reset(); M = mats()
    random.seed(11)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.8, location=(0, 0, 0.32))
    o = bpy.context.object; obj_mats(o, M['rock'], SNOW, M['rockD'])
    bm = bmesh.new(); bm.from_mesh(o.data)
    for v in bm.verts:
        f = 0.82 + 0.3 * random.random() + 0.12 * math.sin(v.co.x * 5 + v.co.y * 3)
        v.co *= f; v.co.z *= 0.72
        if v.co.z < -0.4: v.co.z = -0.4
    bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons:
        if p.normal.z < 0.2: p.material_index = 2 if (p.index % 3 == 0) else 0
    paint_up(o, 0.62, 1, zmin=0.35)
    # tảng nhỏ ghé bên
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.38, location=(0.72, -0.35, 0.12))
    o2 = bpy.context.object; o2.scale = (1, 0.9, 0.7); obj_mats(o2, M['rockD'], SNOW)
    bpy.ops.object.transform_apply(scale=True); paint_up(o2, 0.7, 1)
    return export_js(None, None)

def log(M):
    reset(); M = mats()
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.32, depth=3.5, location=(0, 0, 0.3), rotation=(0, math.pi / 2, math.pi / 10))
    o = bpy.context.object; obj_mats(o, M['bark'], M['ring'], SNOW, M['barkL'])
    bpy.ops.object.transform_apply(rotation=True)
    for p in o.data.polygons:
        if abs(p.normal.x) > 0.9: p.material_index = 1
        elif p.normal.z > 0.75: p.material_index = 2
        elif p.index % 2: p.material_index = 3
    # vòng gỗ đậm giữa mặt cắt
    for sx in (-1, 1):
        cyl('core', (sx * 1.752, 0, 0.3), 0.13, 0.01, M['bark'], verts=10, rot=(0, math.pi / 2, 0))
    # nhánh cụt
    cyl('stub', (0.7, -0.22, 0.52), 0.08, 0.42, M['bark'], verts=6, rot=(0.6, 0.4, 0))
    # tuyết đọng dọc thân
    s = sphere('snowtop', (0, 0, 0.6), (1.6, 0.24, 0.1), SNOW, seg=10, ring=6, smooth=False)
    return export_js(None, None)

def house(M):
    reset(); M = mats()
    # tường bằng các khúc gỗ chồng ngang; mặt trước (cửa) hướng -Y (tức +z của three.js)
    for i in range(6):
        z = 0.27 + i * 0.53
        for (x, y, ln, rot) in ((0, 2.5, 6.4, (0, math.pi / 2, 0)), (0, -2.5, 6.4, (0, math.pi / 2, 0)), (3.0, 0, 5.4, (math.pi / 2, 0, 0)), (-3.0, 0, 5.4, (math.pi / 2, 0, 0))):
            c = cyl('wl', (x, y, z + (0.26 if x else 0)), 0.27, ln, M['barkL'] if i % 2 else M['bark'], verts=8, rot=rot)
    cube('core', (0, 0, 1.6), (2.9, 2.4, 1.6), M['barkL'])
    # đầu hồi: lăng trụ tam giác khớp dưới mái (mái: z = 5.12 - 0.656|x|)
    for y in (2.42, -2.42):
        me = bpy.data.meshes.new('gable'); g = bpy.data.objects.new('gable', me); bpy.context.collection.objects.link(g)
        t = 0.12; V = []
        for dy in (-t / 2, t / 2): V += [(-3.0, y + dy, 3.05), (3.0, y + dy, 3.05), (0, y + dy, 5.0)]
        F = [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
        me.from_pydata(V, [], F); me.update(); g.data.materials.append(M['barkL'])
    # mái hai dốc + tuyết dày
    for sx in (-1, 1):
        cube('roof', (sx * 1.6, 0, 4.05), (1.95, 3.2, 0.09), M['roof'], rot=(0, sx * 0.58, 0))
        cube('snowroof', (sx * 1.56, 0, 4.2), (1.9, 3.15, 0.13), SNOW, rot=(0, sx * 0.58, 0), bevel=0.06)
    # ống khói đá
    cube('chim', (1.4, 1.3, 4.8), (0.32, 0.32, 0.8), M['stone'], bevel=0.03)
    cube('chimS', (1.4, 1.3, 5.62), (0.36, 0.36, 0.08), SNOW, bevel=0.04)
    # cửa và cửa sổ mặt trước
    cube('door', (0, -2.78, 1.0), (0.5, 0.06, 1.0), M['door'])
    cube('doorF', (0, -2.76, 1.02), (0.6, 0.04, 1.08), M['frame'])
    for x in (-1.75, 1.75):
        cube('win', (x, -2.79, 1.9), (0.42, 0.05, 0.42), M['win'])
        cube('winF', (x, -2.77, 1.9), (0.52, 0.04, 0.52), M['frame'])
        cube('bar', (x, -2.82, 1.9), (0.03, 0.02, 0.42), M['frame']); cube('bar2', (x, -2.82, 1.9), (0.42, 0.02, 0.03), M['frame'])
        cube('sill', (x, -2.85, 1.44), (0.6, 0.12, 0.05), SNOW)
    # ụ tuyết quanh chân tường
    sphere('drift', (0, -2.8, 0.05), (3.4, 0.7, 0.25), SNOW, seg=12, ring=6, smooth=False)
    return export_js(None, None)

if __name__ == '__main__':
    M = None
    for name, fn in (('tree', tree), ('rock', rock), ('log', log), ('house', house)):
        d = fn(M)
        json.dump(d, open(os.path.join(OUT, name + '.json'), 'w'), separators=(',', ':'))
        print(name, 'verts', len(d['p']) // 3, 'tris', len(d['i']) // 3)
        if len(sys.argv) > 2:
            cam = {'tree': ((7, -7, 4), (0, 0, 2.2)), 'rock': ((3, -3, 2), (0, 0, 0.3)), 'log': ((4, -4, 2.4), (0, 0, 0.3)), 'house': ((11, -13, 7), (0, 0, 2.3))}[name]
            render_preview(os.path.abspath(os.path.join(OUT, name + '.png')), cam[0], cam[1], size=(400, 400), bg=(0.55, 0.65, 0.8), samples=24)
