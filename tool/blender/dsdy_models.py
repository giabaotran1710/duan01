"""Mô hình cho Dũng sĩ diệt yêu: dũng sĩ (rời từng khớp để game tự cử động), 3 loại yêu quái, vương miện trùm và đồ cảnh 5 vùng.
Chạy: python3 tool/blender/dsdy_models.py <thư mục ra> [--preview]
Ra: <thư mục ra>/dsdy-models.js (window.DSDY_M = { tên: lưới nén meshpack }), và ảnh xem trước nếu có --preview.
Quy ước: mỗi phần dựng quanh gốc toạ độ = khớp xoay của nó; nhân vật nhìn về -Y của Blender (= +Z của three.js).
Màu khoá (#ff00ff chính, #800080 tối, #00ffff phát sáng, #ffff00 viền) được game thay bằng màu của chương (yêu quái) hoặc màu của phẩm trang bị."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from pack import pack
import bmesh, random
from mathutils import noise
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
PREVIEW = '--preview' in sys.argv
C = {}

def M(hexc, rough=.6):
    if hexc not in C or C[hexc].name not in bpy.data.materials: C[hexc] = mat('m' + hexc, srgb(hexc), rough)
    return C[hexc]

def fresh():
    reset(); C.clear()

def ico(name, loc, r, m, sub=2, scale=(1, 1, 1), smooth=True, seed=0, jag=0.0, flat_bottom=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.object; o.name = name; o.scale = scale; o.data.materials.append(m)
    if jag:
        bm = bmesh.new(); bm.from_mesh(o.data)
        for v in bm.verts:
            n = noise.noise(v.co * 2.3 + Vector((seed, seed * 1.7, 0)))
            v.co *= 1 + jag * n
            if flat_bottom is not None and v.co.z < flat_bottom: v.co.z = flat_bottom
        bm.to_mesh(o.data); bm.free()
    if smooth: bpy.ops.object.shade_smooth()
    return o

def tube(name, a, b, r, m, verts=10, r2=None):
    """Hình trụ (hoặc nón cụt) nối hai điểm a, b."""
    a = Vector(a); b = Vector(b); d = b - a
    o = cyl(name, (a + b) / 2, r, d.length, m, verts=verts, r2=r2)
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    bpy.ops.object.shade_smooth()
    return o

def bevel_box(name, loc, size, m, bev=0.02, rot=(0, 0, 0)):
    o = cube(name, loc, (size[0] / 2, size[1] / 2, size[2] / 2), m, rot=rot)
    bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 1
    return o

def done():
    return export_js(None, None)

# ================= DŨNG SĨ =================
ARM = '#2c6f78'; ARMD = '#1d4d55'; GOLD = '#d9a441'; RED = '#b3282d'; REDD = '#7d1a1f'
SKIN = '#e9b48c'; HAIR = '#1b1514'; CLOTH = '#33283d'; BOOT = '#4a2e1e'; LEATH = '#6b4428'; LINEN = '#d8cdb4'; LINENW = '#b9a98a'; BONE = '#efe3c4'

def h_hip():
    fresh()
    tube('belt', (0, 0, -0.04), (0, 0, 0.07), 0.175, M(LEATH), verts=16)
    bevel_box('buckle', (0, -0.172, 0.015), (0.09, 0.02, 0.08), M(GOLD), 0.008)
    tube('hips', (0, 0, -0.16), (0, 0, -0.03), 0.165, M(CLOTH), verts=14, r2=0.17)
    # dải vải đỏ trước bụng và sau lưng
    bevel_box('flap', (0, -0.19, -0.2), (0.13, 0.02, 0.34), M(RED), 0.01, rot=(0.12, 0, 0))
    bevel_box('flapB', (0, 0.18, -0.17), (0.12, 0.02, 0.26), M(REDD), 0.01, rot=(-0.12, 0, 0))
    return done()

def h_torso():
    fresh()
    ico('chest', (0, 0.0, 0.3), 0.2, M(LINEN), sub=3, scale=(1.05, 0.72, 1.15))
    ico('belly', (0, 0.0, 0.1), 0.16, M(CLOTH), sub=2, scale=(1.05, 0.8, 0.9))
    # áo vải chéo vạt, đường viền đỏ
    bevel_box('lapel', (0.03, -0.128, 0.3), (0.035, 0.03, 0.34), M(RED), 0.008, rot=(0, -0.55, 0))
    bevel_box('sash', (0, -0.01, 0.27), (0.06, 0.27, 0.46), M(CLOTH), 0.02, rot=(0, 0.55, 0))
    tube('neck', (0, 0, 0.42), (0, 0, 0.55), 0.06, M(SKIN), verts=10)
    tube('collar', (0, 0, 0.44), (0, 0, 0.49), 0.095, M(CLOTH), verts=16, r2=0.075)
    return done()

def h_head():
    fresh()
    ico('skull', (0, 0, 0.14), 0.125, M(SKIN), sub=3, scale=(0.92, 0.98, 1.08))
    ico('jaw', (0, -0.03, 0.085), 0.09, M(SKIN), sub=2, scale=(0.95, 0.9, 0.75))
    ico('nose', (0, -0.122, 0.125), 0.022, M(SKIN), sub=1, scale=(0.8, 1, 1.2))
    for s in (-1, 1):
        ico('eye', (s * 0.045, -0.108, 0.155), 0.019, M('#f5f0e8'), sub=1, scale=(1.2, 0.6, 0.8))
        ico('iris', (s * 0.045, -0.118, 0.155), 0.011, M('#1a120c'), sub=1, scale=(1, 0.5, 1))
        bevel_box('brow', (s * 0.047, -0.112, 0.185), (0.05, 0.015, 0.014), M(HAIR), 0.004, rot=(0, s * -0.25, 0))
        ico('ear', (s * 0.118, 0.0, 0.135), 0.03, M(SKIN), sub=1, scale=(0.5, 0.9, 1.2))
    # tóc và búi tó
    ico('hair', (0, 0.018, 0.17), 0.13, M(HAIR), sub=3, scale=(0.97, 1.0, 1.02))
    bm_cut = bpy.context.object
    bm = bmesh.new(); bm.from_mesh(bm_cut.data)
    gone = [v for v in bm.verts if v.co.y < -0.06 and v.co.z < 0.07]
    bmesh.ops.delete(bm, geom=gone, context='VERTS'); bm.to_mesh(bm_cut.data); bm.free()
    ico('bun', (0, 0.05, 0.3), 0.055, M(HAIR), sub=2)
    tube('bunband', (0, 0.05, 0.255), (0, 0.05, 0.275), 0.04, M(GOLD), verts=12)
    # khăn đỏ quấn trán + đuôi khăn bay sau gáy
    bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=6, major_radius=0.128, minor_radius=0.02, location=(0, 0.005, 0.2), rotation=(0.12, 0, 0))
    o = bpy.context.object; o.data.materials.append(M(RED)); bpy.ops.object.shade_smooth()
    for s in (-1, 1):
        bevel_box('tail', (s * 0.035, 0.17, 0.15), (0.04, 0.012, 0.16), M(RED), 0.004, rot=(0.6, s * 0.25, 0))
    # râu quai nón mỏng
    bevel_box('beard', (0, -0.1, 0.055), (0.08, 0.02, 0.03), M(HAIR), 0.008)
    return done()

def h_uarm(s):
    fresh()
    tube('upper', (0, 0, 0), (0, 0, -0.27), 0.06, M(LINEN), verts=10, r2=0.05)
    ico('shoulder', (s * 0.02, 0, 0.0), 0.075, M(LINEN), sub=2, scale=(1.0, 1.0, 0.8))
    tube('cuffU', (0, 0, -0.2), (0, 0, -0.24), 0.056, M(RED), verts=10)
    return done()

def h_farm(s):
    fresh()
    tube('fore', (0, 0, 0), (0, 0, -0.22), 0.05, M(SKIN), verts=10, r2=0.042)
    for k in range(3):
        tube('wrap', (0, 0, -0.08 - k * 0.045), (0, 0, -0.105 - k * 0.045), 0.052, M(LINENW), verts=10)
    ico('fist', (0, -0.005, -0.265), 0.05, M(SKIN), sub=2, scale=(0.85, 1.0, 1.1))
    return done()

def h_thigh(s):
    fresh()
    tube('thigh', (0, 0, 0), (0, 0, -0.42), 0.085, M(CLOTH), verts=12, r2=0.065)
    return done()

def h_shin(s):
    fresh()
    tube('shin', (0, 0, 0), (0, 0, -0.33), 0.065, M(CLOTH), verts=10, r2=0.055)
    for k in range(3):
        tube('wrap', (0, 0, -0.12 - k * 0.05), (0, 0, -0.15 - k * 0.05), 0.064, M(LINENW), verts=10)
    tube('shoe', (0, 0, -0.29), (0, 0, -0.39), 0.066, M(LEATH), verts=12, r2=0.07)
    ico('toe', (0, -0.065, -0.385), 0.068, M(LEATH), sub=2, scale=(0.9, 1.45, 0.5))
    bevel_box('sole', (0, -0.04, -0.42), (0.12, 0.23, 0.025), M('#2a1a10'), 0.01)
    return done()

# ================= TRANG BỊ (màu khoá theo phẩm) =================
# Q1 kim loại chính, Q2 tối, Q4 viền, Q3 ngọc phát sáng. Game thay theo phẩm Cơ bản..Huyền thoại.
Q1 = '#ff00ff'; Q2 = '#800080'; Q3 = '#00ffff'; Q4 = '#ffff00'

def dome(name, c, r, m, sc, cut):
    o = ico(name, c, r, m, sub=3, scale=sc)
    bm = bmesh.new(); bm.from_mesh(o.data)
    gone = [v for v in bm.verts if (v.co.z * sc[2] + c[2]) < cut]
    bmesh.ops.delete(bm, geom=gone, context='VERTS'); bm.to_mesh(o.data); bm.free()
    md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = 0.012
    return o

def a_mu1():   # mũ sắt có sống mũi, chóp và chùm lông
    fresh()
    dome('dome', (0, 0.005, 0.15), 0.162, M(Q1), (0.97, 1.0, 1.0), 0.1)
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=6, major_radius=0.158, minor_radius=0.017, location=(0, 0.005, 0.105))
    o = bpy.context.object; o.scale = (0.97, 1.0, 1.0); o.data.materials.append(M(Q4)); bpy.ops.object.shade_smooth()
    bevel_box('ridge', (0, 0.005, 0.265), (0.03, 0.3, 0.05), M(Q2), 0.01)
    bevel_box('nasal', (0, -0.162, 0.08), (0.03, 0.02, 0.13), M(Q1), 0.006)
    for s in (-1, 1):
        bevel_box('cheek', (s * 0.135, -0.05, 0.06), (0.025, 0.1, 0.12), M(Q2), 0.008, rot=(0, s * 0.18, 0))
        ico('rivet', (s * 0.15, -0.04, 0.11), 0.012, M(Q4), sub=1)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.03, depth=0.07, location=(0, 0.01, 0.33))
    bpy.context.object.data.materials.append(M(Q4))
    ico('gem', (0, -0.155, 0.17), 0.022, M(Q3), sub=1, smooth=False)
    for k in range(6):   # chùm lông đỏ cong ra sau
        t = k / 5
        ico('plume', (0, 0.03 + t * 0.2, 0.36 - t * t * 0.18), 0.05 - t * 0.012, M(RED), sub=1, scale=(0.5, 1.3, 0.8))
    return done()

def a_mu2():   # mũ sừng
    fresh()
    dome('dome', (0, 0.005, 0.15), 0.163, M(Q2), (0.97, 1.0, 1.02), 0.09)
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=6, major_radius=0.16, minor_radius=0.02, location=(0, 0.005, 0.12))
    o = bpy.context.object; o.scale = (0.97, 1.0, 1.0); o.data.materials.append(M(Q1)); bpy.ops.object.shade_smooth()
    bevel_box('brow', (0, -0.152, 0.15), (0.17, 0.03, 0.04), M(Q1), 0.01)
    for s in (-1, 1):
        for k in range(7):   # sừng cong lên và ra sau
            t = k / 6
            x = s * (0.145 + t * 0.12); z = 0.2 + t * 0.16 - t * t * 0.04; y = 0.0 + t * 0.06
            ico('horn', (x, y, z), 0.04 * (1 - t * 0.8) + 0.006, M(BONE), sub=1)
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.012, depth=0.05, location=(s * 0.275, 0.07, 0.34), rotation=(0, s * 0.6, 0))
        bpy.context.object.data.materials.append(M(BONE))
    ico('gem', (0, -0.172, 0.15), 0.026, M(Q3), sub=1, smooth=False)
    bevel_box('ridge', (0, 0.02, 0.29), (0.03, 0.24, 0.04), M(Q4), 0.01)
    return done()

def a_mu3():   # nón pháp sư rộng vành
    fresh()
    bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=0.33, radius2=0.12, depth=0.05, location=(0, 0.01, 0.2))
    o = bpy.context.object; o.data.materials.append(M(Q2)); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.14, radius2=0.0, depth=0.34, location=(0, 0.04, 0.38), rotation=(0.18, 0, 0))
    o = bpy.context.object; o.data.materials.append(M(Q1)); bpy.ops.object.shade_smooth()
    tube('band', (0, 0.012, 0.2), (0, 0.016, 0.27), 0.156, M(Q4), verts=24, r2=0.14)
    ico('gem', (0, -0.152, 0.235), 0.026, M(Q3), sub=1, smooth=False)
    for k in range(5):
        a = math.radians(-150 + k * 30)
        x, y = math.cos(a) * 0.3, math.sin(a) * 0.3
        tube('tassel', (x, y + 0.01, 0.18), (x, y + 0.01, 0.1), 0.006, M(Q4), verts=6)
        ico('bead', (x, y + 0.01, 0.09), 0.014, M(Q3), sub=1)
    return done()

def a_giap1():   # giáp trụ kim loại
    fresh()
    ico('cuirass', (0, 0.0, 0.3), 0.215, M(Q1), sub=3, scale=(1.07, 0.8, 1.12))
    for k in range(3):
        bevel_box('ab', (0, -0.14 + k * 0.004, 0.09 + k * 0.05), (0.26 - k * 0.02, 0.04, 0.045), M(Q2 if k % 2 == 0 else Q1), 0.012)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.075, depth=0.03, location=(0, -0.168, 0.34), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object; o.data.materials.append(M(Q4)); bpy.ops.object.shade_smooth()
    ico('gem', (0, -0.185, 0.34), 0.03, M(Q3), sub=2, smooth=False, scale=(1, 0.5, 1))
    tube('gorget', (0, 0, 0.43), (0, 0, 0.5), 0.12, M(Q4), verts=18, r2=0.095)
    for s in (-1, 1):
        bevel_box('edge', (s * 0.1, -0.15, 0.32), (0.02, 0.03, 0.3), M(Q4), 0.006, rot=(0, s * -0.3, 0))
    return done()

def a_giap2():   # áo giáp vảy, đai chéo
    fresh()
    ico('coat', (0, 0.0, 0.29), 0.214, M(Q2), sub=3, scale=(1.06, 0.78, 1.14))
    for k in range(5):
        tube('band', (0, 0.0, 0.08 + k * 0.075), (0, 0.0, 0.12 + k * 0.075), 0.205 - abs(k - 2.4) * 0.012, M(Q1), verts=20, r2=0.2 - abs(k - 2.4) * 0.012)
    o = bpy.context.scene.objects
    for ob in [x for x in bpy.context.scene.objects if x.name.startswith('band')]: ob.scale = (1.07, 0.8, 1)
    bevel_box('strap', (0, -0.16, 0.27), (0.05, 0.03, 0.48), M(Q4), 0.01, rot=(0, -0.6, 0))
    ico('gem', (0, -0.172, 0.26), 0.026, M(Q3), sub=1, smooth=False)
    tube('collar', (0, 0, 0.43), (0, 0, 0.5), 0.115, M(Q1), verts=18, r2=0.09)
    return done()

def a_vai(s, big):   # giáp vai
    fresh()
    r = 0.108 if big else 0.092
    dome('pauld', (s * 0.03, 0, 0.0), r, M(Q1), (1.12, 1.05, 0.78), -0.05)
    for k in range(2 if big else 3):
        bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=6, major_radius=r * (0.92 - k * 0.12), minor_radius=0.013, location=(s * 0.035, 0, -0.03 - k * 0.04), rotation=(0, s * 0.4, 0))
        o = bpy.context.object; o.data.materials.append(M(Q4 if k == 0 else Q2)); bpy.ops.object.shade_smooth()
    if big:
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.025, depth=0.1, location=(s * 0.08, 0, 0.08), rotation=(0, s * 0.5, 0))
        bpy.context.object.data.materials.append(M(Q2))
        ico('gem', (s * 0.12, -0.02, 0.0), 0.018, M(Q3), sub=1, smooth=False)
    return done()

def a_gang(s):   # găng tay giáp
    fresh()
    tube('bracer', (0, 0, -0.04), (0, 0, -0.21), 0.068, M(Q1), verts=12, r2=0.058)
    tube('cuff', (0, 0, -0.04), (0, 0, -0.07), 0.074, M(Q4), verts=12)
    tube('ridge', (0, 0, -0.14), (0, 0, -0.155), 0.066, M(Q2), verts=12)
    ico('glove', (0, -0.005, -0.268), 0.058, M(Q2), sub=2, scale=(0.9, 1.05, 1.12))
    for k in (-1, 0, 1):
        ico('knuck', (k * 0.022, -0.05, -0.29), 0.014, M(Q1), sub=1)
    ico('gem', (s * 0.066, 0, -0.12), 0.018, M(Q3), sub=1, smooth=False)
    return done()

def a_quan(s):   # giáp đùi
    fresh()
    tube('cuisse', (0, 0, -0.03), (0, 0, -0.36), 0.1, M(Q1), verts=14, r2=0.084)
    tube('band', (0, 0, -0.03), (0, 0, -0.06), 0.104, M(Q4), verts=14)
    bevel_box('plate', (s * 0.01, -0.09, -0.18), (0.11, 0.03, 0.2), M(Q2), 0.012, rot=(-0.06, 0, 0))
    ico('stud', (s * 0.01, -0.108, -0.18), 0.014, M(Q3), sub=1)
    return done()

def a_vay():   # vạt giáp quanh hông, hiện khi mặc giáp chân
    fresh()
    for i in range(12):
        a = math.radians(-90 + i * 30)
        if i in (3, 9): continue      # chừa hai bên đùi cho chân bước
        x, y = math.cos(a) * 0.178, math.sin(a) * 0.178
        for k in range(2):
            z = -0.1 - k * 0.085
            p = bevel_box('lame', (x * (1.04 + k * 0.08), y * (1.04 + k * 0.08), z), (0.085, 0.022, 0.1), M(Q1 if k == 0 else Q2), 0.008, rot=(0, 0, a + math.pi / 2))
            p.rotation_euler.rotate_axis('X', 0.22 if y > 0 else -0.22)
        bevel_box('trim', (x * 1.2, y * 1.2, -0.235), (0.085, 0.026, 0.02), M(Q4), 0.005, rot=(0, 0, a + math.pi / 2))
    return done()

def a_giay(s):   # ủng giáp có ốp gối
    fresh()
    ico('knee', (0, -0.05, 0.0), 0.066, M(Q1), sub=2, scale=(1, 0.75, 1.05))
    bpy.ops.mesh.primitive_torus_add(major_segments=16, minor_segments=5, major_radius=0.05, minor_radius=0.01, location=(0, -0.08, 0.0), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q4))
    tube('greave', (0, 0, -0.04), (0, 0, -0.21), 0.075, M(Q1), verts=12, r2=0.07)
    bevel_box('shinp', (0, -0.066, -0.13), (0.07, 0.02, 0.16), M(Q2), 0.008)
    tube('boot', (0, 0, -0.21), (0, 0, -0.39), 0.08, M(Q2), verts=12, r2=0.08)
    tube('cuff', (0, 0, -0.2), (0, 0, -0.23), 0.086, M(Q4), verts=12)
    ico('toe', (0, -0.075, -0.385), 0.08, M(Q2), sub=2, scale=(0.92, 1.5, 0.56))
    ico('toecap', (0, -0.16, -0.38), 0.035, M(Q1), sub=1, scale=(1.2, 1, 0.8))
    bevel_box('sole', (0, -0.045, -0.425), (0.14, 0.26, 0.03), M('#2a1a10'), 0.01)
    return done()

# ================= VŨ KHÍ (cầm ở gốc, thân chạy theo +Z) =================
WOOD = '#5a3a22'; WOODD = '#3b2416'; STRING = '#e8e0c8'

def blade_mesh(name, rows, m, curve=None):
    me = bpy.data.meshes.new(name); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    V = []; F = []
    for z, w, th in rows:
        cx = curve(z) if curve else 0
        V += [(cx - w, 0, z), (cx, -th, z), (cx + w, 0, z), (cx, th, z)]
    for i in range(len(rows) - 1):
        a, b = i * 4, (i + 1) * 4
        for k in range(4): F.append((a + k, a + (k + 1) % 4, b + (k + 1) % 4, b + k))
    F.append((3, 2, 1, 0))
    me.from_pydata(V, [], F); me.update(); o.data.materials.append(m)
    return o

def grip(z0, z1, r=0.022):
    tube('grip', (0, 0, z0), (0, 0, z1), r, M(WOODD), verts=8)
    n = int((z1 - z0) / 0.04)
    for k in range(n): tube('wrap', (0, 0, z0 + 0.01 + k * 0.04), (0, 0, z0 + 0.022 + k * 0.04), r + 0.003, M(RED), verts=8)

def w_kiem():
    fresh(); grip(-0.1, 0.08)
    ico('pommel', (0, 0, -0.125), 0.035, M(Q4), sub=2)
    bevel_box('guard', (0, 0, 0.095), (0.22, 0.05, 0.035), M(Q4), 0.012)
    for s in (-1, 1): ico('guardEnd', (s * 0.115, 0, 0.1), 0.026, M(Q2), sub=1)
    ico('gem', (0, -0.028, 0.095), 0.018, M(Q3), sub=1, smooth=False)
    ico('gemB', (0, 0.028, 0.095), 0.018, M(Q3), sub=1, smooth=False)
    blade_mesh('blade', [(0.11, 0.034, 0.009), (0.3, 0.033, 0.009), (0.6, 0.03, 0.008), (0.84, 0.026, 0.007), (0.96, 0.016, 0.005), (1.04, 0.0, 0.0)], M(Q1))
    blade_mesh('fuller', [(0.13, 0.008, 0.0102), (0.75, 0.007, 0.0102), (0.85, 0.0, 0.0102)], M(Q2))
    return done()

def w_dao():   # đao cong, cầm hai tay mỗi tay một thanh
    fresh(); grip(-0.08, 0.07, 0.02)
    ico('pommel', (0, 0, -0.1), 0.028, M(Q4), sub=1)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.055, depth=0.02, location=(0, 0, 0.085))
    bpy.context.object.data.materials.append(M(Q4))
    cv = lambda z: 0.09 * ((z - 0.1) / 0.7) ** 2
    blade_mesh('blade', [(0.1, 0.026, 0.007), (0.3, 0.03, 0.007), (0.5, 0.034, 0.006), (0.68, 0.03, 0.005), (0.78, 0.012, 0.003), (0.82, 0.0, 0.0)], M(Q1), curve=cv)
    blade_mesh('back', [(0.1, 0.006, 0.0075), (0.6, 0.006, 0.0075), (0.7, 0.0, 0.0075)], M(Q2), curve=lambda z: cv(z) - 0.022)
    ico('gem', (0, -0.012, 0.085), 0.014, M(Q3), sub=1, smooth=False)
    return done()

def w_riu():   # rìu chiến cán dài
    fresh()
    tube('haft', (0, 0, -0.25), (0, 0, 0.92), 0.024, M(WOOD), verts=8)
    for k in range(3): tube('wrap', (0, 0, -0.1 + k * 0.05), (0, 0, -0.08 + k * 0.05), 0.027, M(LEATH), verts=8)
    tube('cap', (0, 0, -0.27), (0, 0, -0.22), 0.03, M(Q4), verts=8)
    tube('socket', (0, 0, 0.62), (0, 0, 0.84), 0.034, M(Q2), verts=10)
    # lưỡi rìu hình trăng khuyết bên +X
    me = bpy.data.meshes.new('head'); o = bpy.data.objects.new('head', me); bpy.context.collection.objects.link(o)
    prof = []
    for k in range(13):
        t = k / 12; a = math.radians(-70 + 140 * t)
        prof.append((0.03 + 0.3 * math.cos(a) * 0.95, 0.73 + 0.24 * math.sin(a)))
    inner = [(0.03 + 0.1 + 0.04 * math.cos(math.radians(-60 + 120 * k / 12)), 0.73 + 0.08 * math.sin(math.radians(-60 + 120 * k / 12))) for k in range(13)]
    V = []; F = []
    th = [0.022, 0.004]
    for (x, z), (ix, iz) in zip(prof, inner):
        V += [(x, -th[1], z), (x, th[1], z), (ix, -th[0], iz), (ix, th[0], iz)]
    for k in range(12):
        a, b = k * 4, (k + 1) * 4
        F += [(a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1), (a, a + 1, b + 1, b)]
    F += [(2, 3, 1, 0), (48, 49, 51, 50)]
    me.from_pydata(V, [], F); me.update(); o.data.materials.append(M(Q1))
    md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = 0.01
    bevel_box('cheekA', (0.08, 0, 0.73), (0.13, 0.03, 0.17), M(Q2), 0.01)
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.035, depth=0.2, location=(-0.12, 0, 0.73), rotation=(0, -math.pi / 2, 0))
    bpy.context.object.data.materials.append(M(Q2))
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.03, depth=0.16, location=(0, 0, 0.99))
    bpy.context.object.data.materials.append(M(Q2))
    tube('ring', (0, 0, 0.6), (0, 0, 0.63), 0.04, M(Q4), verts=10)
    ico('gem', (0.06, -0.026, 0.73), 0.022, M(Q3), sub=1, smooth=False)
    ico('gemB', (0.06, 0.026, 0.73), 0.022, M(Q3), sub=1, smooth=False)
    return done()

def w_giao():   # trường thương có tua đỏ
    fresh()
    tube('shaft', (0, 0, -0.75), (0, 0, 1.25), 0.02, M(WOODD), verts=8)
    tube('butt', (0, 0, -0.8), (0, 0, -0.72), 0.026, M(Q2), verts=8)
    tube('socket', (0, 0, 1.2), (0, 0, 1.3), 0.03, M(Q4), verts=10, r2=0.024)
    blade_mesh('head', [(1.3, 0.03, 0.012), (1.38, 0.055, 0.012), (1.5, 0.04, 0.01), (1.62, 0.012, 0.004), (1.68, 0.0, 0.0)], M(Q1))
    for k in range(8):
        a = k / 8 * math.pi * 2
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.016, depth=0.16, location=(math.cos(a) * 0.022, math.sin(a) * 0.022, 1.15), rotation=(math.pi + math.sin(a) * 0.25, math.cos(a) * 0.25, 0))
        bpy.context.object.data.materials.append(M(RED))
    tube('ring', (0, 0, 0.2), (0, 0, 0.24), 0.026, M(Q4), verts=8)
    ico('gem', (0, -0.012, 1.4), 0.012, M(Q3), sub=1, smooth=False)
    return done()

def w_cung():   # cung, tay cầm ở gốc, hai cánh theo trục Z, dây ở phía +Y
    fresh()
    pts = []
    for k in range(15):
        t = (k / 14) * 2 - 1
        z = t * 0.62; y = 0.17 * t * t - 0.03 * (1 - t * t)
        pts.append((y, z))
    for k in range(14):
        (y0, z0), (y1, z1) = pts[k], pts[k + 1]
        r = 0.018 + 0.012 * (1 - abs(((k + 0.5) / 14) * 2 - 1))
        tube('limb', (0, y0, z0), (0, y1, z1), r, M(Q2), verts=8, r2=r * 0.95)
    for s in (-1, 1):
        ico('tip', (0, 0.14, s * 0.62), 0.025, M(Q1), sub=1, scale=(1, 1, 1.6))
        tube('nock', (0, 0.1, s * 0.5), (0, 0.13, s * 0.58), 0.022, M(Q4), verts=8)
    tube('string', (0, 0.15, -0.62), (0, 0.15, 0.62), 0.004, M(STRING), verts=4)
    tube('gripw', (0, -0.03, -0.08), (0, -0.03, 0.08), 0.028, M(LEATH), verts=8)
    ico('gem', (0, -0.06, 0.0), 0.02, M(Q3), sub=1, smooth=False)
    return done()

def w_no():   # nỏ
    fresh()
    bevel_box('stock', (0, 0.0, 0.18), (0.05, 0.06, 0.62), M(WOOD), 0.012)
    bevel_box('rail', (0, -0.035, 0.28), (0.022, 0.018, 0.52), M(Q2), 0.005)
    bevel_box('trigger', (0, 0.045, 0.02), (0.015, 0.04, 0.05), M(Q4), 0.004)
    pts = []
    for k in range(9):
        t = k / 8 * 2 - 1
        pts.append((t * 0.3, 0.48 - 0.07 * t * t))
    for k in range(8):
        (x0, z0), (x1, z1) = pts[k], pts[k + 1]
        tube('prod', (x0, -0.03, z0), (x1, -0.03, z1), 0.017, M(Q1), verts=8)
    for s in (-1, 1):
        tube('string', (s * 0.3, -0.03, 0.41), (0, -0.03, 0.2), 0.004, M(STRING), verts=4)
    blade_mesh('bolt', [(0.2, 0.005, 0.005), (0.55, 0.005, 0.005), (0.56, 0.016, 0.004), (0.62, 0.0, 0.0)], M(Q4))
    tube('cap', (0, -0.03, 0.46), (0, -0.03, 0.52), 0.03, M(Q4), verts=10)
    ico('gem', (0, -0.062, 0.12), 0.018, M(Q3), sub=1, smooth=False)
    return done()

def w_truong(kind):   # trượng phép: lửa có móng ôm ngọc, băng có chùm tinh thể
    fresh()
    tube('shaft', (0, 0, -0.6), (0, 0, 0.95), 0.021, M(WOODD), verts=8, r2=0.026)
    for z in (-0.55, 0.3, 0.88): tube('ring', (0, 0, z), (0, 0, z + 0.035), 0.03, M(Q4), verts=10)
    if kind == 'hoa':
        ico('orb', (0, 0, 1.08), 0.075, M(Q3), sub=3)
        for k in range(4):
            a = k / 4 * math.pi * 2
            for j in range(5):
                t = j / 4
                r = 0.03 + math.sin(t * math.pi) * 0.07
                ico('claw', (math.cos(a) * r, math.sin(a) * r, 0.96 + t * 0.2), 0.018 - t * 0.006, M(Q1), sub=1)
        tube('cup', (0, 0, 0.92), (0, 0, 0.99), 0.045, M(Q2), verts=12, r2=0.03)
    else:
        tube('fork', (0, 0, 0.92), (0, 0, 0.99), 0.045, M(Q2), verts=12, r2=0.032)
        for s in (-1, 1):
            for j in range(6):
                t = j / 5
                ico('horn', (s * (0.03 + math.sin(t * 2.4) * 0.08), 0, 0.98 + t * 0.2), 0.016 - t * 0.005, M(Q1), sub=1)
        for k, (x, y, h, tilt) in enumerate([(0, 0, 0.26, 0), (0.04, 0.02, 0.17, 0.4), (-0.04, -0.01, 0.15, -0.45), (0.01, -0.04, 0.12, 0.2)]):
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.035, depth=h, location=(x, y, 1.0 + h / 2), rotation=(tilt * 0.5, tilt, 0))
            bpy.context.object.data.materials.append(M(Q3))
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.035, depth=0.05, location=(x, y, 1.0 - 0.01), rotation=(math.pi + tilt * 0.5, tilt, 0))
            bpy.context.object.data.materials.append(M(Q3))
    return done()

def w_sach():   # quyển sấm cầm tay
    fresh()
    bevel_box('coverF', (0, -0.04, 0.14), (0.2, 0.014, 0.26), M(Q1), 0.006)
    bevel_box('coverB', (0, 0.04, 0.14), (0.2, 0.014, 0.26), M(Q1), 0.006)
    bevel_box('pages', (0.006, 0, 0.14), (0.19, 0.07, 0.245), M('#efe6cc'), 0.004)
    bevel_box('spine', (-0.1, 0, 0.14), (0.02, 0.095, 0.265), M(Q2), 0.006)
    for x in (-0.09, 0.09):
        for z in (0.02, 0.26): bevel_box('corner', (x, -0.048, z), (0.03, 0.006, 0.03), M(Q4), 0.003)
    bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=4, major_radius=0.055, minor_radius=0.006, location=(0, -0.05, 0.14), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q3))
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.04, depth=0.004, location=(0, -0.05, 0.14), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q3))
    bevel_box('clasp', (0.1, 0, 0.14), (0.015, 0.1, 0.05), M(Q4), 0.004)
    return done()

# ================= YÊU QUÁI (màu khoá) =================
K1 = '#ff00ff'; K2 = '#800080'; K3 = '#00ffff'; BONE = '#efe3c4'; CLAW = '#2a2222'; MOUTH = '#3a0c10'

def imp_body():
    fresh()
    ico('belly', (0, 0, 0.18), 0.22, M(K1), sub=3, scale=(1.0, 0.92, 1.0))
    ico('chestD', (0, 0.05, 0.27), 0.19, M(K2), sub=2, scale=(1.05, 0.9, 0.9))
    ico('head', (0, -0.04, 0.5), 0.2, M(K1), sub=3, scale=(1.1, 1.0, 0.92))
    ico('brow', (0, -0.15, 0.56), 0.1, M(K2), sub=2, scale=(1.7, 0.6, 0.45))
    ico('mouth', (0, -0.19, 0.43), 0.08, M(MOUTH), sub=2, scale=(1.4, 0.4, 0.55))
    for i in range(5):
        x = -0.08 + i * 0.04
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.016, depth=0.05, location=(x, -0.215, 0.465 if i % 2 else 0.455), rotation=(math.pi, 0, 0))
        bpy.context.object.data.materials.append(M(BONE))
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.05, depth=0.26, location=(s * 0.15, 0.0, 0.7))
        h = bpy.context.object; h.data.materials.append(M(BONE)); h.rotation_euler = (0.35, s * 0.55, 0); bpy.ops.object.shade_smooth()
        ico('earP', (s * 0.21, 0.0, 0.5), 0.07, M(K2), sub=1, scale=(1.2, 0.4, 0.7))
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.035, depth=0.09, location=(s * 0.05 + s * 0.03 * 0, 0.13, 0.3 - 0.0), rotation=(-1.2, 0, 0))
        bpy.context.object.data.materials.append(M(K3))
    for k in range(3):   # gai sống lưng
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.035, depth=0.11, location=(0, 0.19, 0.18 + k * 0.1), rotation=(-0.9, 0, 0))
        bpy.context.object.data.materials.append(M(K3))
    bevel_box('loin', (0, -0.1, 0.02), (0.22, 0.12, 0.12), M('#4a3326'), 0.03)
    return done()

def imp_eyes():
    fresh()
    for s in (-1, 1): ico('eye', (s * 0.075, -0.175, 0.52), 0.032, M('#ffe14a'), sub=2, scale=(1.2, 0.6, 0.9))
    return done()

def imp_arm(s):
    fresh()
    tube('arm', (0, 0, 0), (0, -0.05, -0.32), 0.05, M(K1), verts=10, r2=0.04)
    ico('hand', (0, -0.06, -0.35), 0.06, M(K2), sub=2)
    for k in (-1, 0, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.014, depth=0.08, location=(k * 0.03, -0.1, -0.38), rotation=(math.pi * 0.75, 0, 0))
        bpy.context.object.data.materials.append(M(CLAW))
    return done()

def imp_leg(s):
    fresh()
    tube('thigh', (0, 0, 0), (0, -0.04, -0.14), 0.07, M(K2), verts=10)
    tube('shin', (0, -0.04, -0.14), (0, 0.02, -0.24), 0.05, M(K1), verts=8)
    ico('foot', (0, -0.04, -0.27), 0.07, M(K2), sub=2, scale=(0.9, 1.4, 0.5))
    return done()

def wisp_body():
    fresh()
    o = ico('body', (0, 0, 0), 0.3, M(K1), sub=3)
    bm = bmesh.new(); bm.from_mesh(o.data)
    for v in bm.verts:
        if v.co.z < 0:
            t = -v.co.z / 0.3
            v.co.x *= 1 - 0.75 * t; v.co.y *= 1 - 0.75 * t
            v.co.z = -t * 0.75
            a = t * 2.2; x, y = v.co.x, v.co.y + 0.12 * t * t
            v.co.x, v.co.y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
    bm.to_mesh(o.data); bm.free()
    ico('inner', (0, 0.02, 0.02), 0.25, M(K2), sub=2, scale=(1, 1.05, 1))
    # mặt nạ xương
    m = ico('mask', (0, -0.24, 0.05), 0.17, M(BONE), sub=3, scale=(0.95, 0.35, 1.15))
    for s in (-1, 1):
        ico('socket', (s * 0.06, -0.29, 0.09), 0.04, M('#140a12'), sub=2, scale=(1, 0.4, 1.2))
        bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.035, depth=0.2, location=(s * 0.12, -0.15, 0.28))
        h = bpy.context.object; h.data.materials.append(M(K3)); h.rotation_euler = (-0.3, s * 0.6, 0); bpy.ops.object.shade_smooth()
    bevel_box('mouthslit', (0, -0.295, -0.02), (0.1, 0.02, 0.018), M('#140a12'), 0.006)
    bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=6, major_radius=0.33, minor_radius=0.012, location=(0, 0, -0.05), rotation=(0.35, 0, 0))
    bpy.context.object.data.materials.append(M(K3))
    return done()

def wisp_eyes():
    fresh()
    for s in (-1, 1): ico('eye', (s * 0.06, -0.3, 0.09), 0.018, M('#fff6b0'), sub=1)
    return done()

def wisp_hand(s):
    fresh()
    ico('hand', (0, 0, 0), 0.07, M(K2), sub=2, scale=(0.8, 0.8, 1.1))
    for k in (-1, 0, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.014, depth=0.09, location=(k * 0.025, -0.03, -0.08), rotation=(math.pi * 0.85, 0, 0))
        bpy.context.object.data.materials.append(M(CLAW))
    return done()

def brute_body():
    fresh()
    ico('torso', (0, 0.02, 0.42), 0.36, M(K1), sub=3, scale=(1.15, 0.85, 1.0))
    ico('belly', (0, -0.08, 0.25), 0.28, M(K2), sub=2, scale=(1.05, 0.9, 0.85))
    ico('hump', (0, 0.18, 0.62), 0.25, M(K2), sub=2, scale=(1.3, 0.8, 0.7))
    for s in (-1, 1): ico('shoulder', (s * 0.4, 0.04, 0.62), 0.17, M(K1), sub=2)
    # đầu cúi ra trước
    ico('head', (0, -0.22, 0.75), 0.17, M(K1), sub=3, scale=(1.1, 1.0, 0.9))
    ico('jaw', (0, -0.3, 0.68), 0.13, M(K2), sub=2, scale=(1.25, 0.8, 0.6))
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.03, depth=0.1, location=(s * 0.08, -0.38, 0.74))
        bpy.context.object.data.materials.append(M(BONE))
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.06, depth=0.3, location=(s * 0.17, -0.18, 0.92))
        h = bpy.context.object; h.data.materials.append(M(BONE)); h.rotation_euler = (-0.2, s * 0.9, 0); bpy.ops.object.shade_smooth()
    for k in range(4):
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.05, depth=0.16, location=((k - 1.5) * 0.14, 0.32, 0.68 - abs(k - 1.5) * 0.05), rotation=(-0.7, 0, 0))
        bpy.context.object.data.materials.append(M(K3))
    # khố da + đai xương
    bevel_box('loin', (0, -0.18, 0.06), (0.34, 0.1, 0.22), M('#4a3326'), 0.03)
    tube('belt', (0, 0, 0.1), (0, 0, 0.16), 0.33, M('#3a2a20'), verts=16)
    for k in range(5):
        a = math.radians(-90 + (k - 2) * 25)
        ico('skullbead', (math.cos(a) * 0.34, math.sin(a) * 0.34, 0.13), 0.04, M(BONE), sub=1)
    return done()

def brute_eyes():
    fresh()
    for s in (-1, 1): ico('eye', (s * 0.065, -0.36, 0.8), 0.025, M('#ff5a2a'), sub=2, scale=(1.2, 0.5, 0.8))
    return done()

def brute_arm(s):
    fresh()
    tube('upper', (0, 0, 0), (s * 0.03, -0.02, -0.35), 0.11, M(K1), verts=12, r2=0.1)
    tube('fore', (s * 0.03, -0.02, -0.35), (s * 0.02, -0.1, -0.66), 0.12, M(K2), verts=12, r2=0.1)
    tube('band', (s * 0.03, -0.04, -0.42), (s * 0.03, -0.05, -0.47), 0.13, M(K3), verts=12)
    ico('fist', (s * 0.02, -0.12, -0.74), 0.13, M(K1), sub=2)
    return done()

def brute_leg(s):
    fresh()
    tube('thigh', (0, 0, 0), (0, -0.03, -0.28), 0.14, M(K2), verts=12, r2=0.12)
    tube('shin', (0, -0.03, -0.28), (0, 0, -0.5), 0.11, M(K1), verts=10, r2=0.12)
    ico('foot', (0, -0.07, -0.53), 0.13, M(K2), sub=2, scale=(1, 1.35, 0.45))
    for k in (-1, 0, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.025, depth=0.07, location=(k * 0.06, -0.24, -0.55), rotation=(math.pi / 2, 0, 0))
        bpy.context.object.data.materials.append(M(CLAW))
    return done()

def club():
    fresh()
    tube('shaft', (0, 0, 0.1), (0, 0, -0.9), 0.05, M('#5a3a22'), verts=8, r2=0.11)
    ico('head', (0, 0, -0.95), 0.17, M('#4a3020'), sub=2, scale=(1, 1, 1.3), jag=0.15, seed=3, smooth=False)
    for i in range(7):
        a = i / 7 * math.pi * 2; z = -0.85 - (i % 3) * 0.09
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.03, depth=0.13, location=(math.cos(a) * 0.17, math.sin(a) * 0.17, z))
        c = bpy.context.object; c.data.materials.append(M('#b8b8c0')); c.rotation_euler = (0, math.pi / 2, a);
    tube('wrapc', (0, 0, -0.05), (0, 0, 0.05), 0.06, M(K3), verts=8)
    return done()

def crown():
    fresh()
    tube('ring', (0, 0, 0), (0, 0, 0.07), 0.16, M(GOLD), verts=16)
    for i in range(7):
        a = i / 7 * math.pi * 2
        h = 0.2 if i % 2 == 0 else 0.13
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.035, depth=h, location=(math.cos(a) * 0.15, math.sin(a) * 0.15, 0.07 + h / 2))
        bpy.context.object.data.materials.append(M(GOLD if i % 2 else K3))
    ico('gem', (0, -0.165, 0.04), 0.035, M(K3), sub=1, smooth=False)
    return done()

# ================= ĐỒ CẢNH =================
def bamboo():
    fresh(); random.seed(5)
    for k in range(6):
        x, y = random.uniform(-0.6, 0.6), random.uniform(-0.6, 0.6)
        h = random.uniform(3.5, 6.0); lean = Vector((random.uniform(-.25, .25), random.uniform(-.25, .25), 1)).normalized()
        segs = int(h / 0.55); r = random.uniform(0.06, 0.085)
        for i in range(segs):
            a = Vector((x, y, 0)) + lean * (i * h / segs); b = Vector((x, y, 0)) + lean * ((i + 1) * h / segs - 0.03)
            tube('seg', a, b, r, M('#5e9c3c' if i % 2 else '#4f8a33'), verts=7)
            tube('node', b, b + lean * 0.04, r * 1.18, M('#8fbf5a'), verts=7)
            if i > segs * 0.45 and random.random() < 0.55:
                for j in range(3):
                    d = Vector((random.uniform(-1, 1), random.uniform(-1, 1), 0.2)).normalized()
                    o = sphere('leaf', b + d * 0.32, (0.32, 0.06, 0.012), M('#3f7d2a' if j % 2 else '#5aa03a'), seg=6, ring=4)
                    o.rotation_euler = (random.uniform(-.3, .3), random.uniform(-.4, .2), math.atan2(d.y, d.x))
    return done()

def tree():
    fresh(); random.seed(7)
    for i in range(5):   # rễ
        a = i / 5 * math.pi * 2 + 0.3
        tube('root', (math.cos(a) * 0.55, math.sin(a) * 0.55, 0), (0, 0, 0.9), 0.1, M('#5b3d27'), verts=6, r2=0.18)
    tube('trunk', (0, 0, 0), (0.15, 0.1, 2.4), 0.32, M('#6b4a2f'), verts=10, r2=0.22)
    tube('branch1', (0.15, 0.1, 2.0), (1.1, 0.3, 3.0), 0.13, M('#6b4a2f'), verts=7, r2=0.07)
    tube('branch2', (0.1, 0.1, 2.2), (-0.9, -0.4, 3.1), 0.12, M('#6b4a2f'), verts=7, r2=0.06)
    for (x, y, z, r, c) in ((0.2, 0.1, 3.3, 1.25, '#3f7a35'), (1.2, 0.3, 3.1, 0.9, '#4d8c3c'), (-0.9, -0.4, 3.2, 0.95, '#356b2e'), (0.1, -0.6, 3.7, 0.8, '#5a9a44'), (0.0, 0.7, 3.6, 0.85, '#447f38')):
        ico('canopy', (x, y, z), r, M(c), sub=2, scale=(1, 1, 0.8), jag=0.18, seed=x * 3 + y, smooth=False)
    return done()

def bush():
    fresh()
    for (x, y, z, r, c) in ((0, 0, 0.35, 0.55, '#3f7a35'), (0.45, 0.2, 0.28, 0.4, '#4d8c3c'), (-0.4, 0.15, 0.25, 0.38, '#356b2e'), (0.1, -0.3, 0.25, 0.35, '#5a9a44')):
        ico('b', (x, y, z), r, M(c), sub=2, scale=(1, 1, 0.8), jag=0.2, seed=x * 5, smooth=False)
    for k in range(5):
        ico('flower', (math.cos(k * 1.3) * 0.45, math.sin(k * 1.3) * 0.4, 0.55 + (k % 2) * 0.12), 0.06, M('#f2d24a' if k % 2 else '#f08ab0'), sub=1, smooth=False)
    return done()

def rock(seed, col, colD):
    fresh()
    ico('r', (0, 0, 0.45), 0.8, M(col), sub=2, scale=(1.2, 1, 0.8), jag=0.35, seed=seed, smooth=False, flat_bottom=-0.55)
    ico('r2', (0.8, -0.4, 0.2), 0.42, M(colD), sub=1, scale=(1, 0.9, 0.7), jag=0.3, seed=seed + 2, smooth=False)
    ico('moss', (-0.1, 0.05, 1.0), 0.45, M('#4f7f3a'), sub=1, scale=(1.3, 1.1, 0.25), jag=0.2, seed=seed, smooth=False) if seed < 5 else None
    return done()

def lotus():
    fresh(); random.seed(9)
    for k in range(4):
        x, y = math.cos(k * 1.9) * 0.9, math.sin(k * 1.9) * 0.8
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=random.uniform(0.45, 0.65), depth=0.03, location=(x, y, 0.02))
        o = bpy.context.object; o.data.materials.append(M('#3c8a4a' if k % 2 else '#2f7a3f'))
        bm = bmesh.new(); bm.from_mesh(o.data)
        for v in bm.verts:
            a = math.atan2(v.co.y, v.co.x)
            if abs(a) < 0.25 and v.co.length > 0.05: v.co *= 0.15
        bm.to_mesh(o.data); bm.free()
    tube('stem', (0.1, 0.1, 0), (0.1, 0.1, 0.55), 0.025, M('#4f8f3c'), verts=6)
    for r, n, col, tilt in ((0.0, 1, '#f6d34a', 0), (0.12, 6, '#f7a8c4', 0.5), (0.18, 8, '#f08ab0', 0.95)):
        for i in range(n):
            a = i / n * math.pi * 2
            if n == 1: ico('core', (0.1, 0.1, 0.6), 0.06, M(col), sub=1); continue
            o = sphere('pet', (0.1 + math.cos(a) * r, 0.1 + math.sin(a) * r, 0.62), (0.07, 0.035, 0.16), M(col), seg=8, ring=6)
            o.rotation_euler = (math.sin(a) * -tilt, math.cos(a) * tilt, a)   # nghiêng cánh ra ngoài
    return done()

def reeds():
    fresh(); random.seed(13)
    for k in range(14):
        x, y = random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.5); h = random.uniform(1.0, 1.9)
        tip = Vector((x + random.uniform(-.25, .25), y + random.uniform(-.25, .25), h))
        tube('reed', (x, y, 0), tip, 0.02, M('#7a9a3a' if k % 2 else '#5f8a30'), verts=5, r2=0.008)
        if k % 3 == 0: tube('cat', tip - Vector((0, 0, 0.3)), tip - Vector((0, 0, 0.08)), 0.04, M('#6b4428'), verts=6)
    return done()

def lantern():
    fresh()
    S = '#8a8a86'; SD = '#6e6e6a'
    bevel_box('base', (0, 0, 0.08), (0.6, 0.6, 0.16), M(SD), 0.03)
    tube('post', (0, 0, 0.16), (0, 0, 0.9), 0.1, M(S), verts=8)
    bevel_box('plate', (0, 0, 0.95), (0.5, 0.5, 0.1), M(SD), 0.02)
    bevel_box('box', (0, 0, 1.2), (0.36, 0.36, 0.4), M(S), 0.02)
    for (x, y) in ((0, -0.18), (0, 0.18), (-0.18, 0), (0.18, 0)):
        bevel_box('win', (x, y, 1.2), (0.16 if x == 0 else 0.03, 0.03 if x == 0 else 0.16, 0.2), M('#ffcf6a'), 0.005)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.48, depth=0.25, location=(0, 0, 1.52), rotation=(0, 0, math.pi / 4))
    bpy.context.object.data.materials.append(M(SD))
    ico('top', (0, 0, 1.7), 0.08, M(S), sub=1, smooth=False)
    return done()

def gate():
    fresh()
    W = '#7a2e22'; WD = '#5a2018'; ROOF = '#3f3a44'; ROOFE = '#c9a24a'
    for s in (-1, 1):
        bevel_box('pillarBase', (s * 1.6, 0, 0.2), (0.6, 0.6, 0.4), M('#8a8a86'), 0.04)
        tube('pillar', (s * 1.6, 0, 0.4), (s * 1.6, 0, 3.6), 0.2, M(W), verts=12)
        tube('ringP', (s * 1.6, 0, 3.0), (s * 1.6, 0, 3.12), 0.23, M(ROOFE), verts=12)
    bevel_box('beam1', (0, 0, 3.3), (3.9, 0.3, 0.22), M(WD), 0.03)
    bevel_box('plaque', (0, -0.16, 3.0), (1.1, 0.06, 0.45), M('#1d3a2e'), 0.02)
    bevel_box('plaqueT', (0, -0.18, 3.0), (0.8, 0.03, 0.22), M(ROOFE), 0.01)
    bevel_box('beam2', (0, 0, 3.65), (4.4, 0.4, 0.2), M(W), 0.03)
    # mái cong
    me = bpy.data.meshes.new('roof'); o = bpy.data.objects.new('roof', me); bpy.context.collection.objects.link(o)
    V = []; F = []; N = 12
    for i in range(N + 1):
        x = -2.7 + 5.4 * i / N; curl = 0.35 * (abs(x) / 2.7) ** 3
        for (y, z) in ((-0.9, 3.8 + curl), (0, 4.35 + curl * 0.6), (0.9, 3.8 + curl)):
            V.append((x, y, z))
    for i in range(N):
        a = i * 3; b = (i + 1) * 3
        F += [(a, b, b + 1, a + 1), (a + 1, b + 1, b + 2, a + 2)]
    me.from_pydata(V, [], F); me.update(); o.data.materials.append(M(ROOF))
    md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = 0.12
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.08, depth=0.45, location=(s * 2.75, 0, 4.3), rotation=(0, s * -0.6, 0))
        bpy.context.object.data.materials.append(M(ROOFE))
    tube('ridge', (-2.4, 0, 4.42), (2.4, 0, 4.42), 0.07, M(ROOFE), verts=8)
    ico('pearl', (0, 0, 4.6), 0.14, M(ROOFE), sub=2)
    return done()

def shrine():
    fresh()
    bevel_box('step', (0, 0, 0.15), (2.4, 2.0, 0.3), M('#8a8a86'), 0.04)
    bevel_box('body', (0, 0.1, 0.95), (1.5, 1.2, 1.3), M('#c9b28a'), 0.03)
    bevel_box('door', (0, -0.52, 0.85), (0.6, 0.05, 0.9), M('#5a2018'), 0.01)
    for s in (-1, 1): tube('col', (s * 0.85, -0.6, 0.3), (s * 0.85, -0.6, 1.65), 0.08, M('#7a2e22'), verts=8)
    bevel_box('lintel', (0, -0.6, 1.62), (1.9, 0.15, 0.12), M('#7a2e22'), 0.02)
    me = bpy.data.meshes.new('roof'); o = bpy.data.objects.new('roof', me); bpy.context.collection.objects.link(o)
    V = []; F = []; N = 8
    for i in range(N + 1):
        x = -1.35 + 2.7 * i / N; curl = 0.25 * (abs(x) / 1.35) ** 3
        for (y, z) in ((-1.0, 1.7 + curl), (0.1, 2.35 + curl * 0.6), (1.2, 1.7 + curl)): V.append((x, y, z))
    for i in range(N):
        a = i * 3; b = (i + 1) * 3; F += [(a, b, b + 1, a + 1), (a + 1, b + 1, b + 2, a + 2)]
    me.from_pydata(V, [], F); me.update(); o.data.materials.append(M('#3f3a44'))
    md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = 0.1
    tube('ridge', (-1.2, 0.1, 2.42), (1.2, 0.1, 2.42), 0.06, M('#c9a24a'), verts=8)
    ico('pearl', (0, 0.1, 2.6), 0.12, M('#c9a24a'), sub=2)
    bevel_box('altar', (0, -0.85, 0.45), (0.7, 0.35, 0.3), M('#7a2e22'), 0.02)
    tube('incense', (0, -0.85, 0.6), (0, -0.85, 0.72), 0.1, M('#b08a3a'), verts=10, r2=0.12)
    for k in (-1, 0, 1): tube('stick', (k * 0.03, -0.85, 0.7), (k * 0.04, -0.85, 0.95), 0.006, M('#a33a2a'), verts=4)
    return done()

def crystal(col, colD):
    fresh(); random.seed(17)
    ico('base', (0, 0, 0.1), 0.55, M('#5a5a66'), sub=1, scale=(1.2, 1, 0.4), jag=0.3, seed=2, smooth=False)
    for k in range(7):
        d = Vector((random.uniform(-.5, .5), random.uniform(-.5, .5), 1)).normalized()
        h = random.uniform(0.7, 1.9) * (1.4 if k == 0 else 1); r = random.uniform(0.1, 0.22) * (1.4 if k == 0 else 1)
        p0 = Vector((random.uniform(-.35, .35), random.uniform(-.35, .35), 0.1)) if k else Vector((0, 0, 0.1))
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r, radius2=r * 0.85, depth=h, location=p0 + d * h / 2)
        o = bpy.context.object; o.data.materials.append(M(col if k % 2 == 0 else colD)); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r * 0.85, depth=r * 1.6, location=p0 + d * (h + r * 0.8))
        o = bpy.context.object; o.data.materials.append(M(col)); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    return done()

def deadtree():
    fresh(); random.seed(21)
    tube('trunk', (0, 0, 0), (0.2, 0, 2.6), 0.25, M('#2e2420'), verts=7, r2=0.08)
    for k in range(6):
        z = 0.9 + k * 0.3; a = k * 2.1
        tip = Vector((0.15 + math.cos(a) * 1.1, math.sin(a) * 1.1, z + 0.8))
        tube('br', (0.1, 0, z), tip, 0.08 - k * 0.008, M('#3a2e28'), verts=5, r2=0.01)
    for i in range(4):
        a = i / 4 * math.pi * 2
        tube('root', (math.cos(a) * 0.6, math.sin(a) * 0.6, 0), (0, 0, 0.6), 0.06, M('#2e2420'), verts=5, r2=0.16)
    return done()

def spike(col):
    fresh(); random.seed(23)
    for k in range(5):
        d = Vector((random.uniform(-.4, .4), random.uniform(-.4, .4), 1)).normalized(); h = random.uniform(0.8, 2.2)
        p0 = Vector((random.uniform(-.4, .4), random.uniform(-.4, .4), 0))
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=random.uniform(0.18, 0.3), depth=h, location=p0 + d * h / 2)
        o = bpy.context.object; o.data.materials.append(M(col if k % 2 else '#1a1418')); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    ico('b', (0, 0, 0.05), 0.6, M('#2a1f1c'), sub=1, scale=(1.2, 1.1, 0.35), jag=0.3, seed=4, smooth=False)
    return done()

def pillar():
    fresh()
    bevel_box('base', (0, 0, 0.15), (0.9, 0.9, 0.3), M('#8f8778'), 0.04)
    for k in range(3):
        o = tube('drum', (0, 0, 0.3 + k * 0.7), (0, 0, 0.98 + k * 0.7), 0.34 - k * 0.02, M('#a39a88' if k % 2 else '#958c7a'), verts=12)
    bevel_box('broken', (0.05, 0, 2.45), (0.6, 0.62, 0.3), M('#958c7a'), 0.06, rot=(0.25, 0.15, 0.3))
    ico('rubble', (0.6, -0.3, 0.1), 0.2, M('#8f8778'), sub=1, jag=0.3, seed=7, smooth=False)
    return done()

def mesa():
    fresh()
    layers = ('#c98a4f', '#b8743f', '#d9a066', '#a8643a')
    for k in range(4):
        r = 1.5 - k * 0.22
        ico('l', (0, 0, 0.4 + k * 0.55), r, M(layers[k]), sub=2, scale=(1, 0.9, 0.32), jag=0.15, seed=k * 3, smooth=False)
    return done()

def chest():
    fresh()
    bevel_box('box', (0, 0, 0.22), (0.8, 0.5, 0.44), M('#7a4a26'), 0.03)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.25, depth=0.8, location=(0, 0, 0.44), rotation=(0, math.pi / 2, 0))
    o = bpy.context.object; o.data.materials.append(M('#8a5a2e')); o.scale = (1, 1, 0.7)
    for x in (-0.3, 0, 0.3):
        bevel_box('band', (x, 0, 0.3), (0.06, 0.52, 0.62), M('#c9a24a'), 0.01)
    bevel_box('lock', (0, -0.26, 0.42), (0.12, 0.04, 0.14), M('#e8c45a'), 0.01)
    return done()

def gem():
    fresh()
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.16, depth=0.22, location=(0, 0, 0.11))
    bpy.context.object.data.materials.append(M('#7fe8ff'))
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.16, depth=0.12, location=(0, 0, -0.06), rotation=(math.pi, 0, 0))
    bpy.context.object.data.materials.append(M('#3fb8e0'))
    return done()

def well():
    fresh()
    for i in range(14):
        a = i / 14 * math.pi * 2
        bevel_box('stone', (math.cos(a) * 1.0, math.sin(a) * 1.0, 0.35), (0.42, 0.3, 0.7), M('#8a8a86' if i % 2 else '#777772'), 0.05, rot=(0, 0, a))
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.85, depth=0.05, location=(0, 0, 0.55))
    bpy.context.object.data.materials.append(M('#0b0710'))
    for s in (-1, 1): tube('post', (s * 1.05, 0, 0.6), (s * 1.05, 0, 1.9), 0.07, M('#5a3a22'), verts=6)
    tube('bar', (-1.15, 0, 1.75), (1.15, 0, 1.75), 0.05, M('#5a3a22'), verts=6)
    return done()

PARTS = {
    'h_hip': h_hip, 'h_torso': h_torso, 'h_head': h_head,
    'h_uarm_L': lambda: h_uarm(1), 'h_uarm_R': lambda: h_uarm(-1), 'h_farm_L': lambda: h_farm(1), 'h_farm_R': lambda: h_farm(-1),
    'h_thigh_L': lambda: h_thigh(1), 'h_thigh_R': lambda: h_thigh(-1), 'h_shin_L': lambda: h_shin(1), 'h_shin_R': lambda: h_shin(-1),
    'a_mu1': a_mu1, 'a_mu2': a_mu2, 'a_mu3': a_mu3, 'a_giap1': a_giap1, 'a_giap2': a_giap2,
    'a_vai1_L': lambda: a_vai(1, True), 'a_vai1_R': lambda: a_vai(-1, True), 'a_vai2_L': lambda: a_vai(1, False), 'a_vai2_R': lambda: a_vai(-1, False),
    'a_gang_L': lambda: a_gang(1), 'a_gang_R': lambda: a_gang(-1), 'a_quan_L': lambda: a_quan(1), 'a_quan_R': lambda: a_quan(-1), 'a_vay': a_vay,
    'a_giay_L': lambda: a_giay(1), 'a_giay_R': lambda: a_giay(-1),
    'w_kiem': w_kiem, 'w_dao': w_dao, 'w_riu': w_riu, 'w_giao': w_giao, 'w_cung': w_cung, 'w_no': w_no,
    'w_hoa': lambda: w_truong('hoa'), 'w_bang': lambda: w_truong('bang'), 'w_sach': w_sach,
    'imp_body': imp_body, 'imp_eyes': imp_eyes, 'imp_arm_L': lambda: imp_arm(1), 'imp_arm_R': lambda: imp_arm(-1),
    'imp_leg_L': lambda: imp_leg(1), 'imp_leg_R': lambda: imp_leg(-1),
    'wisp_body': wisp_body, 'wisp_eyes': wisp_eyes, 'wisp_hand': lambda: wisp_hand(1),
    'brute_body': brute_body, 'brute_eyes': brute_eyes, 'brute_arm_L': lambda: brute_arm(1), 'brute_arm_R': lambda: brute_arm(-1),
    'brute_leg_L': lambda: brute_leg(1), 'brute_leg_R': lambda: brute_leg(-1), 'club': club, 'crown': crown,
    'p_bamboo': bamboo, 'p_tree': tree, 'p_bush': bush,
    'p_rock': lambda: rock(1, '#7a7a74', '#62625c'), 'p_rockR': lambda: rock(7, '#b8743f', '#8f5a32'), 'p_rockD': lambda: rock(9, '#3a302c', '#2a2220'),
    'p_lotus': lotus, 'p_reeds': reeds, 'p_lantern': lantern, 'p_gate': gate, 'p_shrine': shrine,
    'p_crystal': lambda: crystal('#bfe6ff', '#8ab8e0'), 'p_crystalG': lambda: crystal('#ffe08a', '#e0b050'),
    'p_dead': deadtree, 'p_spike': lambda: spike('#5a1e14'), 'p_pillar': pillar, 'p_mesa': mesa,
    'p_chest': chest, 'p_gem': gem, 'p_well': well,
}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    only = [a for a in sys.argv[2:] if not a.startswith('--')]
    packed = {}
    for name, fn in PARTS.items():
        if only and name not in only: continue
        d = fn()
        packed[name] = pack(d)
        print(name, 'verts', len(d['p']) // 3, 'tris', len(d['i']) // 3)
        json.dump(d, open(os.path.join(OUT, name + '.json'), 'w'), separators=(',', ':')) if PREVIEW else None
    js = '/* Sinh bởi tool/blender/dsdy_models.py, đừng sửa tay. */\nwindow.DSDY_M=' + json.dumps(packed, separators=(',', ':')) + ';\n'
    open(os.path.join(OUT, 'dsdy-models.js'), 'w').write(js)
    print('bytes', len(js))
