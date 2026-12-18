"""Mô hình cho Dũng sĩ diệt yêu: dũng sĩ (rời từng khớp để game tự cử động), 3 loại yêu quái, vương miện trùm và đồ cảnh 5 vùng.
Chạy: python3 tool/blender/dsdy_models.py <thư mục ra> [tên phần ...] [--merge] [--preview]
(--merge: chỉ dựng lại các phần kể tên rồi gộp vào dsdy-models.js sẵn có)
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

# ================= TRANG BỊ THÊM: mũ, giáp, găng, giáp chân, giày mới, nhẫn, dây chuyền =================
STRAW = '#d9c27a'; STRAWD = '#b39a55'; FUR = '#d8c8a6'; FURD = '#9a8462'; CORD = '#3b2416'; JADE = '#7fc8a0'

def half_torus(name, loc, R, r, m, rot=(0, 0, 0), keep=lambda co: co.z >= 0, seg=24):
    bpy.ops.mesh.primitive_torus_add(major_segments=seg, minor_segments=6, major_radius=R, minor_radius=r, location=(0, 0, 0))
    o = bpy.context.object; o.name = name
    bm = bmesh.new(); bm.from_mesh(o.data)
    gone = [v for v in bm.verts if not keep(v.co)]
    bmesh.ops.delete(bm, geom=gone, context='VERTS'); bm.to_mesh(o.data); bm.free()
    o.location = loc; o.rotation_euler = rot; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    return o

def a_mu4():   # nón lá chiến: nón lá vành rộng, viền kim loại, quai đỏ
    fresh()
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.3, radius2=0.0, depth=0.22, location=(0, 0.01, 0.28))
    o = bpy.context.object; o.data.materials.append(M(STRAW)); bpy.ops.object.shade_smooth()
    md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = 0.01
    for k in range(12):   # nan nón chạy từ chóp xuống vành
        a = k / 12 * math.pi * 2
        tube('rib', (math.cos(a) * 0.006, 0.01 + math.sin(a) * 0.006, 0.388), (math.cos(a) * 0.298, 0.01 + math.sin(a) * 0.298, 0.172), 0.004, M(STRAWD), verts=4)
    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=6, major_radius=0.3, minor_radius=0.013, location=(0, 0.01, 0.17))
    bpy.context.object.data.materials.append(M(Q1)); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=5, major_radius=0.166, minor_radius=0.008, location=(0, 0.01, 0.27))
    bpy.context.object.data.materials.append(M(Q4)); bpy.ops.object.shade_smooth()
    tube('band', (0, 0.005, 0.13), (0, 0.005, 0.19), 0.135, M(Q2), verts=20)
    ico('knob', (0, 0.01, 0.395), 0.022, M(Q4), sub=1)
    ico('gem', (0, -0.134, 0.165), 0.022, M(Q3), sub=1, smooth=False)
    for s in (-1, 1): tube('strap', (s * 0.12, 0.0, 0.15), (0, -0.095, 0.03), 0.006, M(RED), verts=5)
    ico('tie', (0, -0.098, 0.028), 0.016, M(RED), sub=1)
    return done()

def a_mu5():   # kim khôi rồng: mũ cao, sống lưng vảy rồng, hai vây, mắt ngọc
    fresh()
    dome('dome', (0, 0.005, 0.15), 0.165, M(Q1), (0.98, 1.02, 1.1), 0.08)
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=6, major_radius=0.162, minor_radius=0.018, location=(0, 0.005, 0.1))
    o = bpy.context.object; o.scale = (0.98, 1.02, 1.0); o.data.materials.append(M(Q4)); bpy.ops.object.shade_smooth()
    for k in range(8):   # vảy sống lưng từ trán ra sau gáy
        t = k / 7; y = -0.13 + t * 0.3
        z = 0.15 + math.sqrt(max(0.0, 0.168 ** 2 - (y * 0.98) ** 2)) * 1.1 + 0.01
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.032 - t * 0.012, depth=0.09 - t * 0.03, location=(0, y, z + 0.03), rotation=(-0.5 - t * 0.6, 0, 0))
        bpy.context.object.data.materials.append(M(Q4 if k % 2 else Q2))
    for s in (-1, 1):   # vây rồng hai bên
        f = blade_mesh('fin', [(0.0, 0.05, 0.008), (0.08, 0.045, 0.007), (0.16, 0.02, 0.005), (0.2, 0.0, 0.0)], M(Q2))
        f.location = (s * 0.16, 0.03, 0.17); f.rotation_euler = (0.6, s * 0.75, 0)
        bevel_box('cheek', (s * 0.14, -0.05, 0.05), (0.026, 0.11, 0.13), M(Q1), 0.008, rot=(0, s * 0.2, 0))
        ico('eye', (s * 0.04, -0.168, 0.25), 0.014, M(Q3), sub=1, smooth=False)
    bevel_box('snout', (0, -0.165, 0.215), (0.11, 0.035, 0.05), M(Q2), 0.012, rot=(0.25, 0, 0))
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.014, depth=0.08, location=(s * 0.05, -0.15, 0.29), rotation=(-0.7, s * 0.35, 0))
        bpy.context.object.data.materials.append(M(Q4))
    return done()

def a_giap3():   # đạo bào: áo vải giao lĩnh, đai lưng thắt nút, vạt trước
    fresh()
    ico('robe', (0, 0.0, 0.28), 0.212, M(Q1), sub=3, scale=(1.05, 0.79, 1.18))
    for s in (-1, 1):
        bevel_box('lapel', (s * 0.045, -0.15, 0.31), (0.05, 0.03, 0.3), M(Q4), 0.008, rot=(0, s * -0.5, 0))
    tube('sash', (0, 0, 0.06), (0, 0, 0.12), 0.205, M(Q2), verts=22, r2=0.2)
    bpy.context.object.scale = (1.06, 0.82, 1)
    ico('knot', (0.05, -0.175, 0.09), 0.026, M(Q4), sub=1, scale=(1.2, 0.7, 1))
    for k, x in enumerate((0.04, 0.07)):
        bevel_box('ribbon', (x, -0.182, -0.02), (0.025, 0.01, 0.18), M(Q2), 0.004, rot=(0, 0.12 * (k * 2 - 1), 0))
    bevel_box('flap', (0, -0.19, -0.06), (0.12, 0.018, 0.26), M(Q2), 0.008, rot=(0.08, 0, 0))
    bevel_box('flapT', (0, -0.197, -0.18), (0.12, 0.02, 0.03), M(Q4), 0.005, rot=(0.08, 0, 0))
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.035, depth=0.012, location=(-0.07, -0.168, 0.33), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q4))
    ico('gem', (-0.07, -0.176, 0.33), 0.018, M(Q3), sub=1, smooth=False, scale=(1, 0.5, 1))
    tube('collar', (0, 0, 0.43), (0, 0, 0.5), 0.11, M(Q4), verts=18, r2=0.088)
    return done()

def a_giap4():   # giáp da thú: áo da, giáp ngực kim loại, cổ lông
    fresh()
    ico('vest', (0, 0.0, 0.29), 0.212, M(LEATH), sub=3, scale=(1.06, 0.79, 1.14))
    bevel_box('plate', (0, -0.158, 0.3), (0.2, 0.04, 0.2), M(Q1), 0.03)
    for k in range(3):   # ba vết vuốt khắc trên giáp ngực
        bevel_box('claw', (-0.05 + k * 0.05, -0.181, 0.3), (0.012, 0.008, 0.15), M(Q2), 0.003, rot=(0, 0.35, 0))
    for s in (-1, 1):
        bevel_box('strap', (s * 0.1, -0.13, 0.25), (0.03, 0.06, 0.45), M(Q4), 0.006, rot=(0, s * 0.18, 0))
        for z in (0.16, 0.42): ico('stud', (s * 0.11, -0.168, z), 0.012, M(Q4), sub=1)
    tube('belt', (0, 0, 0.07), (0, 0, 0.12), 0.208, M(CORD), verts=22)
    bpy.context.object.scale = (1.06, 0.82, 1)
    bevel_box('buckle', (0, -0.18, 0.095), (0.06, 0.02, 0.05), M(Q4), 0.006)
    ico('gem', (0, -0.18, 0.31), 0.024, M(Q3), sub=1, smooth=False)
    for k in range(14):   # cổ lông thú
        a = k / 14 * math.pi * 2
        ico('fur', (math.cos(a) * 0.11, math.sin(a) * 0.1, 0.45 + (0.02 if math.sin(a) > 0 else 0)), 0.045, M(FUR if k % 2 else FURD), sub=1, jag=0.35, seed=k, smooth=False)
    return done()

def a_vai3(s):   # tay áo rộng của đạo bào
    fresh()
    tube('sleeve', (0, 0, 0.03), (0, 0, -0.26), 0.072, M(Q1), verts=14, r2=0.11)
    tube('cuff', (0, 0, -0.24), (0, 0, -0.27), 0.112, M(Q4), verts=14)
    ico('cap', (s * 0.015, 0, 0.02), 0.08, M(Q1), sub=2, scale=(1, 1, 0.7))
    return done()

def a_vai4(s):   # vai lông thú, chỏm kim loại
    fresh()
    ico('fur', (s * 0.02, 0, 0.0), 0.1, M(FUR), sub=2, scale=(1.15, 1.1, 0.8), jag=0.3, seed=3 + s, smooth=False)
    dome('cap', (s * 0.035, 0, 0.03), 0.07, M(Q1), (1.1, 1.0, 0.75), 0.0)
    tube('strap', (s * 0.035, -0.07, -0.02), (s * 0.035, 0.07, -0.02), 0.01, M(Q4), verts=6)
    ico('gem', (s * 0.1, -0.01, 0.03), 0.016, M(Q3), sub=1, smooth=False)
    return done()

def a_gang2(s):   # bao tay du hiệp: băng da quấn cẳng tay, găng hở ngón
    fresh()
    tube('wrap', (0, 0, -0.03), (0, 0, -0.215), 0.052, M(LEATH), verts=12, r2=0.045)
    for k in range(3):
        z = -0.06 - k * 0.055
        tube('band', (0, 0, z), (0, 0, z - 0.012), 0.055 - k * 0.003, M(Q1), verts=12)
        p = bpy.context.object; p.rotation_euler = (0.18 * (1 if k % 2 else -1), 0, 0)
    bevel_box('buckle', (s * 0.06, 0, -0.1), (0.012, 0.03, 0.03), M(Q4), 0.004)
    bpy.ops.mesh.primitive_torus_add(major_segments=16, minor_segments=5, major_radius=0.05, minor_radius=0.014, location=(0, -0.005, -0.255))
    o = bpy.context.object; o.scale = (0.9, 1.05, 1.4); o.data.materials.append(M(Q2)); bpy.ops.object.shade_smooth()
    bevel_box('plate', (0, -0.052, -0.26), (0.06, 0.012, 0.05), M(Q1), 0.006)
    ico('gem', (s * 0.058, -0.01, -0.035), 0.014, M(Q3), sub=1, smooth=False)
    return done()

def a_gang3(s):   # hổ trảo: bao tay gai, ba vuốt thép
    fresh()
    tube('bracer', (0, 0, -0.04), (0, 0, -0.2), 0.07, M(Q2), verts=12, r2=0.06)
    tube('cuff', (0, 0, -0.04), (0, 0, -0.065), 0.076, M(Q4), verts=12)
    for k in range(3):
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.014, depth=0.06, location=(s * 0.075, 0.0, -0.08 - k * 0.045), rotation=(0, s * math.pi / 2, 0))
        bpy.context.object.data.materials.append(M(Q4))
    ico('glove', (0, -0.005, -0.268), 0.06, M(Q1), sub=2, scale=(0.92, 1.05, 1.12))
    for k in (-1, 0, 1):
        tube('claw', (k * 0.024, -0.05, -0.3), (k * 0.03, -0.13, -0.38), 0.009, M(Q4), verts=5, r2=0.001)
    ico('gem', (0, -0.058, -0.24), 0.016, M(Q3), sub=1, smooth=False)
    return done()

def a_quan2(s):   # xà cạp lính: vải quấn từng vòng, dây buộc
    fresh()
    for k in range(6):
        z = -0.04 - k * 0.055
        r = 0.097 - k * 0.003
        tube('wrap', (0, 0, z), (0, 0, z - 0.05), r, M(Q1 if k % 2 == 0 else Q2), verts=14, r2=r - 0.004)
        bpy.context.object.rotation_euler = (0.16 * (1 if k % 2 else -1), 0.05 * s, 0)
    tube('tie', (0, 0, -0.03), (0, 0, -0.045), 0.102, M(Q4), verts=14)
    tube('cord', (s * 0.098, -0.02, -0.04), (s * 0.11, -0.05, -0.14), 0.006, M(Q4), verts=5)
    ico('bead', (s * 0.11, -0.05, -0.15), 0.014, M(Q3), sub=1)
    return done()

def a_quan3(s):   # giáp lá: bốn lớp lá giáp chồng lên nhau, tấm ốp ngoài
    fresh()
    for k in range(4):
        z = -0.03 - k * 0.085
        tube('lame', (0, 0, z), (0, 0, z - 0.095), 0.104 - k * 0.005, M(Q1 if k % 2 == 0 else Q2), verts=14, r2=0.092 - k * 0.005)
    bevel_box('side', (s * 0.1, 0, -0.18), (0.025, 0.08, 0.28), M(Q4), 0.008)
    for z in (-0.08, -0.18, -0.28): ico('rivet', (s * 0.115, -0.03, z), 0.011, M(Q4), sub=1)
    ico('gem', (s * 0.02, -0.105, -0.12), 0.016, M(Q3), sub=1, smooth=False)
    return done()

def a_giay2(s):   # giày gió: giày thấp mũi cong, vây cánh ở mắt cá
    fresh()
    tube('shoe', (0, 0, -0.27), (0, 0, -0.39), 0.074, M(Q1), verts=12, r2=0.078)
    tube('cuff', (0, 0, -0.255), (0, 0, -0.28), 0.08, M(Q4), verts=12)
    ico('toe', (0, -0.08, -0.385), 0.078, M(Q1), sub=2, scale=(0.82, 1.55, 0.5))
    tube('curl', (0, -0.18, -0.39), (0, -0.215, -0.35), 0.016, M(Q4), verts=6, r2=0.006)
    bevel_box('sole', (0, -0.05, -0.425), (0.13, 0.27, 0.025), M('#2a1a10'), 0.01)
    for k in range(3):   # ba lông cánh xoè ra sau
        w = blade_mesh('wing', [(0.0, 0.024, 0.006), (0.07, 0.022, 0.005), (0.14 - k * 0.025, 0.0, 0.0)], M(Q4 if k == 0 else Q2))
        w.location = (s * 0.078, 0.03, -0.29); w.rotation_euler = (0.95 + k * 0.4, s * 0.3, 0)
    ico('gem', (s * 0.08, 0.0, -0.3), 0.016, M(Q3), sub=1, smooth=False)
    return done()

def a_giay3(s):   # hài cỏ: đế rơm, quai chéo, xà cạp ở mắt cá, chuỗi hạt
    fresh()
    bevel_box('sole', (0, -0.05, -0.425), (0.14, 0.28, 0.035), M(STRAW), 0.012)
    for k in range(3):
        y = -0.13 + k * 0.06
        tube('strap', (-0.07, y, -0.405), (0.07, y + 0.04 * (1 if k % 2 else -1), -0.36), 0.008, M(Q2), verts=5)
    for k in range(3):
        z = -0.27 - k * 0.035
        tube('wrap', (0, 0, z), (0, 0, z - 0.028), 0.072, M(Q1), verts=12)
        bpy.context.object.rotation_euler = (0.2 * (1 if k % 2 else -1), 0, 0)
    for k in range(4): ico('bead', (s * 0.074, -0.02 + k * 0.018, -0.34 - k * 0.01), 0.011, M(Q4), sub=1)
    ico('gem', (s * 0.076, 0.055, -0.38), 0.015, M(Q3), sub=1, smooth=False)
    return done()

def nhan1():   # nhẫn ngọc: đai trơn, ổ đỡ bốn chấu, viên ngọc to
    fresh()
    bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=8, major_radius=0.03, minor_radius=0.0065, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q1)); bpy.ops.object.shade_smooth()
    tube('seat', (0, 0, 0.032), (0, 0, 0.042), 0.013, M(Q4), verts=10, r2=0.016)
    for k in range(4):
        a = k / 4 * math.pi * 2 + math.pi / 4
        tube('prong', (math.cos(a) * 0.012, math.sin(a) * 0.012, 0.04), (math.cos(a) * 0.012, math.sin(a) * 0.012, 0.056), 0.0028, M(Q4), verts=4)
    ico('gem', (0, 0, 0.052), 0.015, M(Q3), sub=2, smooth=False, scale=(1, 1, 0.85))
    return done()

def nhan2():   # nhẫn long xà: rồng cuộn tròn làm đai, đầu rồng có mắt ngọc
    fresh()
    n = 18
    for k in range(n):
        a = math.pi / 2 + 0.55 + k / n * math.pi * 1.85
        r = 0.0095 - k * 0.0003
        ico('coil', (math.cos(a) * 0.03, 0, math.sin(a) * 0.03), r, M(Q1 if k % 3 else Q2), sub=1)
    ico('head', (0, -0.012, 0.036), 0.014, M(Q1), sub=2, scale=(1, 1.4, 0.9))
    for s in (-1, 1):
        ico('eye', (s * 0.008, -0.022, 0.042), 0.004, M(Q3), sub=1, smooth=False)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.003, depth=0.016, location=(s * 0.006, -0.002, 0.048), rotation=(0.7, s * 0.3, 0))
        bpy.context.object.data.materials.append(M(Q4))
    ico('pearl', (0, -0.032, 0.03), 0.007, M(Q3), sub=1)
    return done()

def nhan3():   # nhẫn ấn: đai dày, mặt ấn vuông khảm ngọc
    fresh()
    bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=8, major_radius=0.03, minor_radius=0.008, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q2)); bpy.ops.object.shade_smooth()
    bevel_box('seal', (0, 0, 0.04), (0.034, 0.034, 0.012), M(Q1), 0.003)
    bevel_box('frame', (0, 0, 0.047), (0.038, 0.038, 0.004), M(Q4), 0.001)
    bevel_box('inlay', (0, 0, 0.049), (0.018, 0.018, 0.004), M(Q3), 0.001, rot=(0, 0, math.pi / 4))
    return done()

def dc1():   # ngọc bội: dây đỏ, đĩa ngọc có lỗ giữa, tua rua
    fresh()
    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=5, major_radius=0.125, minor_radius=0.005, location=(0, -0.02, 0.43), rotation=(0.45, 0, 0))
    bpy.context.object.data.materials.append(M(RED)); bpy.ops.object.shade_smooth()
    tube('thread', (0, -0.13, 0.385), (0, -0.2, 0.36), 0.004, M(RED), verts=4)
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=8, major_radius=0.026, minor_radius=0.014, location=(0, -0.205, 0.33), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object; o.scale = (1, 1, 0.55); o.data.materials.append(M(Q1)); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=4, major_radius=0.041, minor_radius=0.003, location=(0, -0.205, 0.33), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q4))
    ico('gem', (0, -0.207, 0.33), 0.011, M(Q3), sub=1, smooth=False)
    ico('knotT', (0, -0.205, 0.29), 0.008, M(Q4), sub=1)
    for k in (-1, 0, 1): tube('tassel', (k * 0.004, -0.205, 0.285), (k * 0.012, -0.21, 0.22), 0.0035, M(RED), verts=4)
    return done()

def dc2():   # chuỗi bồ đề: vòng hạt, hạt cái phát sáng, tua kim loại
    fresh()
    n = 22
    for k in range(n):
        a = k / n * math.pi * 2
        x, y = math.sin(a) * 0.12, -math.cos(a) * 0.115 - 0.02
        z = 0.44 - (math.cos(a) + 1) * 0.5 * 0.07
        ico('bead', (x, y, z), 0.014, M(Q2 if k % 2 else Q4), sub=1)
    ico('big', (0, -0.15, 0.355), 0.022, M(Q3), sub=2)
    tube('stem', (0, -0.152, 0.335), (0, -0.155, 0.31), 0.006, M(Q4), verts=6)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.016, radius2=0.004, depth=0.07, location=(0, -0.155, 0.27), rotation=(math.pi, 0, 0))
    bpy.context.object.data.materials.append(M(Q1))
    return done()

def dc3():   # bùa nanh hổ: dây da, ba chiếc nanh, đĩa kim loại khảm ngọc
    fresh()
    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=5, major_radius=0.125, minor_radius=0.006, location=(0, -0.02, 0.43), rotation=(0.45, 0, 0))
    bpy.context.object.data.materials.append(M(CORD)); bpy.ops.object.shade_smooth()
    for k, (x, ang) in enumerate(((-0.045, 0.35), (0.045, -0.35))):
        bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.012, radius2=0.002, depth=0.075, location=(x, -0.185, 0.335), rotation=(math.pi + 0.15, ang, 0))
        bpy.context.object.data.materials.append(M(BONE)); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.03, depth=0.01, location=(0, -0.2, 0.35), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q1))
    bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=4, major_radius=0.03, minor_radius=0.0035, location=(0, -0.2, 0.35), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q4))
    ico('gem', (0, -0.207, 0.35), 0.013, M(Q3), sub=1, smooth=False)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.014, radius2=0.002, depth=0.09, location=(0, -0.2, 0.29), rotation=(math.pi, 0, 0))
    bpy.context.object.data.materials.append(M(BONE)); bpy.ops.object.shade_smooth()
    return done()

# ---------- vũ khí biến thể (cùng cách cầm với vũ khí gốc) ----------
def w_kiem2():   # trảm mã kiếm: lưỡi rộng bản, chuôi vòng, chắn tay hình trăng
    fresh(); grip(-0.1, 0.08, 0.024)
    bpy.ops.mesh.primitive_torus_add(major_segments=16, minor_segments=5, major_radius=0.035, minor_radius=0.009, location=(0, 0, -0.14), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q4))
    half_torus('guard', (0, 0, 0.12), 0.1, 0.016, M(Q4), rot=(math.pi / 2, 0, 0), keep=lambda co: co.y <= 0.02)
    bevel_box('guardC', (0, 0, 0.1), (0.07, 0.05, 0.04), M(Q2), 0.01)
    ico('gem', (0, -0.03, 0.1), 0.019, M(Q3), sub=1, smooth=False)
    ico('gemB', (0, 0.03, 0.1), 0.019, M(Q3), sub=1, smooth=False)
    blade_mesh('blade', [(0.11, 0.045, 0.01), (0.4, 0.05, 0.01), (0.72, 0.055, 0.009), (0.9, 0.05, 0.007), (1.0, 0.02, 0.004), (1.05, -0.03, 0.0)], M(Q1))
    blade_mesh('edge', [(0.14, 0.01, 0.0112), (0.8, 0.01, 0.0112), (0.9, 0.0, 0.0112)], M(Q2), curve=lambda z: -0.02)
    return done()

def w_riu2():   # chuỳ gai: cán gỗ, quả chuỳ tròn đầy gai
    fresh()
    tube('haft', (0, 0, -0.2), (0, 0, 0.72), 0.026, M(WOOD), verts=8)
    for k in range(3): tube('wrap', (0, 0, -0.08 + k * 0.05), (0, 0, -0.06 + k * 0.05), 0.029, M(LEATH), verts=8)
    tube('cap', (0, 0, -0.23), (0, 0, -0.18), 0.032, M(Q4), verts=8)
    tube('collar', (0, 0, 0.64), (0, 0, 0.7), 0.045, M(Q2), verts=10, r2=0.06)
    ico('head', (0, 0, 0.8), 0.11, M(Q1), sub=2)
    for i in range(12):
        a = i / 12 * math.pi * 2; e = 0.55 if i % 2 else -0.45
        d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.025, depth=0.09, location=(d.x * 0.13, d.y * 0.13, 0.8 + d.z * 0.13))
        c = bpy.context.object; c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); c.data.materials.append(M(Q4))
    bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.025, depth=0.1, location=(0, 0, 0.94)); bpy.context.object.data.materials.append(M(Q4))
    bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=5, major_radius=0.112, minor_radius=0.012, location=(0, 0, 0.8))
    bpy.context.object.data.materials.append(M(Q2))
    for s in (-1, 1): ico('gem', (0, s * 0.11, 0.8), 0.022, M(Q3), sub=1, smooth=False)
    return done()

def w_dao2():   # song câu: lưỡi thẳng có móc câu ở đầu, chắn tay trăng khuyết
    fresh(); grip(-0.08, 0.07, 0.02)
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.018, depth=0.08, location=(0, 0, -0.12), rotation=(math.pi, 0, 0))
    bpy.context.object.data.materials.append(M(Q4))
    half_torus('moon', (0.0, 0, 0.1), 0.075, 0.01, M(Q4), rot=(math.pi / 2, 0, 0), keep=lambda co: co.y >= -0.01)
    blade_mesh('blade', [(0.09, 0.022, 0.007), (0.4, 0.024, 0.007), (0.66, 0.022, 0.006), (0.7, 0.02, 0.006)], M(Q1))
    half_torus('hook', (-0.045, 0, 0.7), 0.05, 0.016, M(Q1), rot=(math.pi / 2, 0, 0), keep=lambda co: co.y <= 0.005)
    bpy.context.object.scale = (1, 1, 0.45)
    blade_mesh('back', [(0.1, 0.005, 0.0075), (0.6, 0.005, 0.0075), (0.66, 0.0, 0.0075)], M(Q2), curve=lambda z: -0.015)
    ico('gem', (0, -0.012, 0.09), 0.014, M(Q3), sub=1, smooth=False)
    return done()

def w_giao2():   # đại đao: cán dài, lưỡi đao bản to cong vút, miệng rồng ngậm lưỡi
    fresh()
    tube('shaft', (0, 0, -0.6), (0, 0, 1.2), 0.022, M(WOODD), verts=8)
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.026, depth=0.12, location=(0, 0, -0.65), rotation=(math.pi, 0, 0))
    bpy.context.object.data.materials.append(M(Q2))
    ico('mouth', (0, 0, 1.22), 0.05, M(Q4), sub=2, scale=(0.9, 0.9, 1.3))
    cv = lambda z: 0.16 * ((z - 1.22) / 0.72) ** 2 + 0.02
    blade_mesh('blade', [(1.24, 0.06, 0.012), (1.38, 0.12, 0.012), (1.55, 0.15, 0.011), (1.72, 0.13, 0.009), (1.86, 0.07, 0.006), (1.95, 0.0, 0.0)], M(Q1), curve=cv)
    blade_mesh('spine', [(1.26, 0.01, 0.0135), (1.8, 0.01, 0.0135), (1.86, 0.0, 0.0135)], M(Q2), curve=lambda z: cv(z) - 0.1 * min(1, (z - 1.22) / 0.4))
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.022, depth=0.09, location=(-0.07, 0, 1.4), rotation=(0, -1.0, 0))
    bpy.context.object.data.materials.append(M(Q2))
    for k in range(6):
        a = k / 6 * math.pi * 2
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.016, depth=0.15, location=(math.cos(a) * 0.022, math.sin(a) * 0.022, 1.1), rotation=(math.pi + math.sin(a) * 0.25, math.cos(a) * 0.25, 0))
        bpy.context.object.data.materials.append(M(RED))
    ico('gem', (0.03, -0.035, 1.24), 0.016, M(Q3), sub=1, smooth=False)
    ico('gemB', (0.03, 0.035, 1.24), 0.016, M(Q3), sub=1, smooth=False)
    return done()

def w_cung2():   # cung sừng: cánh cong về phía dây rồi uốn ngược ở hai đầu, chóp sừng, dây ở phía +Y
    fresh()
    N = 24
    pts = []
    for k in range(N + 1):
        t = (k / N) * 2 - 1
        z = t * 0.6; y = 0.2 * t * t - 0.03 * (1 - t * t) - 2.6 * max(0.0, abs(t) - 0.74) ** 2
        pts.append((y, z))
    rad = lambda k: 0.017 + 0.013 * (1 - abs(((k + 0.5) / N) * 2 - 1))
    for k in range(N):
        (y0, z0), (y1, z1) = pts[k], pts[k + 1]
        tube('limb', (0, y0, z0), (0, y1, z1), rad(k), M(Q2 if 7 < k < 16 else Q1), verts=8, r2=rad(k) * 0.95)
    # dây nằm sát mặt trong đoạn uốn ngược rồi căng thẳng giữa hai điểm tì
    top = max(range(N // 2, N + 1), key=lambda k: pts[k][0]); bot = N - top
    def belly(k, s):
        (ya, za), (yb, zb) = pts[max(0, k - 1)], pts[min(N, k + 1)]
        dy, dz = yb - ya, zb - za; n = math.hypot(dy, dz) or 1
        ny, nz = dz / n, -dy / n
        if ny < 0: ny, nz = -ny, -nz
        r = rad(min(k, N - 1)) + 0.004
        return (0, pts[k][0] + ny * r, pts[k][1] + nz * r)
    tube('string', belly(bot, -1), belly(top, 1), 0.004, M(STRING), verts=4)
    for k in range(top, N):
        tube('string', belly(k, 1), belly(k + 1, 1), 0.004, M(STRING), verts=4)
        tube('string', belly(N - k, -1), belly(N - k - 1, -1), 0.004, M(STRING), verts=4)
    for s in (-1, 1):
        a, b = (N - 1, N) if s > 0 else (1, 0)
        dy, dz = pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]; n = math.hypot(dy, dz)
        th = math.atan2(-dy, dz)
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.02, depth=0.09, location=(0, pts[b][0] + dy / n * 0.04, pts[b][1] + dz / n * 0.04), rotation=(th, 0, 0))
        bpy.context.object.data.materials.append(M(BONE))
        k0, k1 = (3, 4) if s < 0 else (N - 3, N - 4)
        tube('nock', (0, pts[k0][0], pts[k0][1]), (0, pts[k1][0], pts[k1][1]), 0.025, M(Q4), verts=8)
    tube('gripw', (0, -0.03, -0.08), (0, -0.03, 0.08), 0.031, M(LEATH), verts=8)
    ico('gem', (0, -0.064, 0.0), 0.02, M(Q3), sub=1, smooth=False)
    return done()

def w_no2():   # nỏ liên châu: hộp tên trên báng, cần kéo, cánh nỏ ngắn dày
    fresh()
    bevel_box('stock', (0, 0.0, 0.17), (0.055, 0.065, 0.6), M(WOOD), 0.012)
    bevel_box('rail', (0, -0.036, 0.27), (0.024, 0.02, 0.5), M(Q2), 0.005)
    bevel_box('mag', (0, -0.085, 0.3), (0.06, 0.08, 0.2), M(Q2), 0.01)
    bevel_box('magT', (0, -0.128, 0.3), (0.064, 0.008, 0.21), M(Q4), 0.003)
    tube('lever', (0, -0.06, 0.4), (0, -0.16, 0.08), 0.01, M(Q4), verts=6)
    tube('pivot', (-0.04, -0.06, 0.4), (0.04, -0.06, 0.4), 0.014, M(Q1), verts=8)
    pts = []
    for k in range(9):
        t = k / 8 * 2 - 1
        pts.append((t * 0.24, 0.47 - 0.05 * t * t))
    for k in range(8):
        (x0, z0), (x1, z1) = pts[k], pts[k + 1]
        tube('prod', (x0, -0.03, z0), (x1, -0.03, z1), 0.022, M(Q1), verts=8)
    for s in (-1, 1): tube('string', (s * 0.24, -0.03, 0.42), (0, -0.03, 0.22), 0.004, M(STRING), verts=4)
    bevel_box('trigger', (0, 0.048, 0.02), (0.015, 0.04, 0.05), M(Q4), 0.004)
    ico('gem', (0.032, -0.085, 0.3), 0.017, M(Q3), sub=1, smooth=False)
    return done()

def w_hoa2():   # trượng phượng hoàng: vòng cánh ôm ngọc lửa, đầu chim, đuôi lông xoè
    fresh()
    tube('shaft', (0, 0, -0.6), (0, 0, 0.92), 0.021, M(WOODD), verts=8, r2=0.026)
    for z in (-0.55, 0.3, 0.86): tube('ring', (0, 0, z), (0, 0, z + 0.035), 0.03, M(Q4), verts=10)
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=6, major_radius=0.11, minor_radius=0.016, location=(0, 0, 1.06), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q1)); bpy.ops.object.shade_smooth()
    ico('orb', (0, 0, 1.06), 0.06, M(Q3), sub=3)
    ico('head', (0, -0.01, 1.2), 0.035, M(Q1), sub=2, scale=(0.8, 1.2, 1))
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.014, depth=0.06, location=(0, -0.055, 1.2), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M(Q4))
    for k in range(5):   # lông đuôi xoè hai bên vòng
        a = -1.1 + k * 0.55
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.022, depth=0.14, location=(math.sin(a) * 0.17, 0, 1.06 + math.cos(a) * 0.17 * 0.3 - 0.06), rotation=(0, a + math.pi / 2 * (1 if a > 0 else -1) * 0.6, 0))
        bpy.context.object.data.materials.append(M(Q4 if k % 2 else Q2))
    tube('cup', (0, 0, 0.9), (0, 0, 0.96), 0.045, M(Q2), verts=12, r2=0.03)
    return done()

def w_bang2():   # trượng tuyết liên: đài sen băng nở trên đỉnh, nhuỵ tinh thể
    fresh()
    tube('shaft', (0, 0, -0.6), (0, 0, 0.95), 0.021, M(WOODD), verts=8, r2=0.026)
    for z in (-0.55, 0.3, 0.88): tube('ring', (0, 0, z), (0, 0, z + 0.035), 0.03, M(Q4), verts=10)
    tube('cup', (0, 0, 0.93), (0, 0, 1.0), 0.03, M(Q2), verts=12, r2=0.05)
    for k in range(8):   # cánh sen
        a = k / 8 * math.pi * 2
        o = ico('petal', (math.cos(a) * 0.065, math.sin(a) * 0.065, 1.06), 0.06, M(Q1 if k % 2 else Q4), sub=2, scale=(0.45, 0.22, 1.0))
        o.rotation_euler = (0, 0.55, a); o.rotation_euler.rotate_axis('Z', 0)
        o.rotation_euler = Vector((math.cos(a), math.sin(a), 0)).to_track_quat('X', 'Z').to_euler()
        o.rotation_euler.rotate_axis('Y', -0.5)
    for k, (x, y, h) in enumerate([(0, 0, 0.16), (0.025, 0.015, 0.1), (-0.025, 0.01, 0.09), (0.0, -0.028, 0.08)]):
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.022, depth=h, location=(x, y, 1.04 + h / 2))
        bpy.context.object.data.materials.append(M(Q3))
    return done()

def w_sach2():   # lôi phù: cuộn trục mở dở, giấy vẽ chữ sấm phát sáng
    fresh()
    for x in (-0.11, 0.11):
        tube('roll', (x, 0, 0.0), (x, 0, 0.28), 0.018, M(Q2), verts=10)
        for z in (-0.01, 0.29): tube('cap', (x, 0, z - 0.012), (x, 0, z + 0.012), 0.024, M(Q4), verts=10)
    bevel_box('paper', (0, 0, 0.14), (0.21, 0.006, 0.25), M('#efe6cc'), 0.002)
    for k, (z, ang) in enumerate([(0.21, 0.6), (0.16, -0.6), (0.11, 0.6), (0.065, -0.4)]):
        bevel_box('bolt', (0.0 + (0.012 if k % 2 else -0.012), -0.006, z), (0.012, 0.004, 0.06), M(Q3), 0.001, rot=(0, ang, 0))
    bevel_box('border', (0, -0.005, 0.255), (0.19, 0.004, 0.012), M(Q1), 0.001)
    bevel_box('border2', (0, -0.005, 0.025), (0.19, 0.004, 0.012), M(Q1), 0.001)
    tube('tassel', (0.11, 0, -0.03), (0.13, -0.01, -0.12), 0.006, M(RED), verts=5)
    return done()

# ---------- bình máu và nguyên liệu tăng bậc ----------
def m_pot():   # bình máu: bầu máu phát sáng, vệt sáng giả mặt kính, cổ kính, nút gỗ
    fresh()
    ico('liquid', (0, 0, 0.1), 0.092, M(Q3), sub=3)
    ico('shine', (-0.035, -0.07, 0.135), 0.026, M('#fff4f0'), sub=2, scale=(0.7, 0.35, 1.2))
    tube('ring', (0, 0, 0.165), (0, 0, 0.185), 0.062, M('#e8dcd2'), verts=16, r2=0.04)
    tube('neck', (0, 0, 0.18), (0, 0, 0.25), 0.03, M('#e8dcd2'), verts=12)
    tube('lip', (0, 0, 0.245), (0, 0, 0.262), 0.037, M('#d6c6b8'), verts=12)
    tube('cork', (0, 0, 0.255), (0, 0, 0.3), 0.027, M('#8a5a2e'), verts=10, r2=0.032)
    tube('cord', (0, 0, 0.2), (0, 0, 0.215), 0.034, M(Q4), verts=12)
    return done()

def m_xt():   # xích tinh: cụm tinh thể đỏ mọc trên đá
    fresh()
    ico('rock', (0, 0, 0.02), 0.09, M('#5a4a44'), sub=1, scale=(1.2, 1, 0.5), jag=0.25, seed=2, smooth=False)
    for k, (x, y, h, tx, ty) in enumerate([(0, 0, 0.22, 0, 0), (0.05, 0.02, 0.15, 0.35, 0.1), (-0.05, 0.01, 0.13, -0.4, 0.15), (0.0, -0.05, 0.11, 0.1, -0.45)]):
        cyl('prism', (x, y, 0.04 + h / 2), 0.03, h, M(Q3), verts=6)
        p = bpy.context.object; p.rotation_euler = (ty, tx, 0)
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.03, depth=0.05, location=(x + math.sin(tx) * h / 2, y - math.sin(ty) * h / 2, 0.04 + h + 0.02), rotation=(ty, tx, 0))
        bpy.context.object.data.materials.append(M(Q3))
    return done()

def m_dh():   # đào hoa tinh: hoa đào năm cánh, nhuỵ vàng
    fresh()
    for k in range(5):
        a = k / 5 * math.pi * 2
        o = ico('petal', (math.cos(a) * 0.055, math.sin(a) * 0.055, 0.03), 0.052, M(Q3), sub=2, scale=(1.0, 0.75, 0.28))
        o.rotation_euler = (0, -0.25, a)
    ico('heart', (0, 0, 0.05), 0.024, M('#ffe28a'), sub=2)
    for k in range(6):
        a = k / 6 * math.pi * 2 + 0.3
        tube('sta', (0, 0, 0.05), (math.cos(a) * 0.03, math.sin(a) * 0.03, 0.085), 0.0025, M('#ffd36a'), verts=4)
    o = ico('leaf', (0.07, -0.07, 0.0), 0.04, M('#4f8f3c'), sub=1, scale=(1.4, 0.6, 0.2))
    o.rotation_euler = (0, 0, -0.8)
    return done()

def m_kl():   # kim long lân: mảnh vảy rồng, các vảy nhỏ xếp lớp thành tam giác ngược trên tấm đế
    fresh()
    def scale(loc, r, m):
        o = ico('scale', loc, r, m, sub=2, scale=(1.0, 0.3, 1.1))
        bm = bmesh.new(); bm.from_mesh(o.data)
        for v in bm.verts:
            if v.co.z < 0: v.co.x *= max(0.0, 1 + v.co.z / r * 0.85)
        bm.to_mesh(o.data); bm.free(); o.rotation_euler = (0.22, 0, 0)
        return o
    rows = [(0.2, (-0.07, 0.0, 0.07)), (0.13, (-0.035, 0.035)), (0.06, (0.0,))]
    for j, (z, xs) in enumerate(rows):
        for k, x in enumerate(xs):
            scale((x, -0.012 * j, z), 0.042, M(Q3 if (j + k) % 2 == 0 else Q1))
    o = ico('base', (0, 0.02, 0.15), 0.12, M(Q2), sub=2, scale=(0.95, 0.12, 0.95))
    bm = bmesh.new(); bm.from_mesh(o.data)
    for v in bm.verts:
        if v.co.z < 0: v.co.x *= max(0.0, 1 + v.co.z / 0.12 * 0.8)
    bm.to_mesh(o.data); bm.free()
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
    'a_mu4': a_mu4, 'a_mu5': a_mu5, 'a_giap3': a_giap3, 'a_giap4': a_giap4,
    'a_vai3_L': lambda: a_vai3(1), 'a_vai3_R': lambda: a_vai3(-1), 'a_vai4_L': lambda: a_vai4(1), 'a_vai4_R': lambda: a_vai4(-1),
    'a_gang2_L': lambda: a_gang2(1), 'a_gang2_R': lambda: a_gang2(-1), 'a_gang3_L': lambda: a_gang3(1), 'a_gang3_R': lambda: a_gang3(-1),
    'a_quan2_L': lambda: a_quan2(1), 'a_quan2_R': lambda: a_quan2(-1), 'a_quan3_L': lambda: a_quan3(1), 'a_quan3_R': lambda: a_quan3(-1),
    'a_giay2_L': lambda: a_giay2(1), 'a_giay2_R': lambda: a_giay2(-1), 'a_giay3_L': lambda: a_giay3(1), 'a_giay3_R': lambda: a_giay3(-1),
    'j_nhan1': nhan1, 'j_nhan2': nhan2, 'j_nhan3': nhan3, 'j_dc1': dc1, 'j_dc2': dc2, 'j_dc3': dc3,
    'w_kiem2': w_kiem2, 'w_riu2': w_riu2, 'w_dao2': w_dao2, 'w_giao2': w_giao2, 'w_cung2': w_cung2, 'w_no2': w_no2,
    'w_hoa2': w_hoa2, 'w_bang2': w_bang2, 'w_sach2': w_sach2,
    'm_pot': m_pot, 'm_xt': m_xt, 'm_dh': m_dh, 'm_kl': m_kl,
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
    if '--merge' in sys.argv:
        # giữ các mô hình cũ, chỉ thay hoặc thêm phần vừa dựng (để khỏi dựng lại toàn bộ)
        src = open(os.path.join(OUT, 'dsdy-models.js')).read()
        old = json.loads(src[src.index('=') + 1:src.rindex(';')])
        old.update(packed); packed = old
    js = '/* Sinh bởi tool/blender/dsdy_models.py, đừng sửa tay. */\nwindow.DSDY_M=' + json.dumps(packed, separators=(',', ':')) + ';\n'
    open(os.path.join(OUT, 'dsdy-models.js'), 'w').write(js)
    print('bytes', len(js))
