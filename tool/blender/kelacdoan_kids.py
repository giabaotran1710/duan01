# Kẻ lạc đoàn - bản thử nhân vật dựng bằng Blender (bán tả thực).
# Mỗi bạn (nam/nữ) render 8 khung bước, mỗi khung 3 ảnh:
#   shade: hình có bóng thật, vùng tô màu (da, tóc, áo, quần, giày) dựng bằng vật liệu trắng xám
#   mask : mã vùng ở kênh R (0 nền, 1 cố định, 2 da, 3 tóc, 4 áo, 5 quần, 6 giày, 7 nón)
#   nón tách riêng một lớp (thân làm holdout) để bạn không đội nón vẫn có tóc
# Chạy: python3 tool/blender/kelacdoan_kids.py <thư mục ra>
import bpy, math, sys, os, json
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(__file__))
from lib import reset

OUT = sys.argv[-1] if len(sys.argv) > 1 and not sys.argv[-1].endswith('.py') else '/tmp/kld'
os.makedirs(OUT, exist_ok=True)
NF = int(os.environ.get("KLD_NF", 8))
RES = (216, 324)
ORTHO = 1.35            # chiều cao khung tính bằng đơn vị Blender
CAM_C = (0.0, 0.625)    # tâm khung (x, z)
TURN = math.radians(-42)  # xoay 3/4 về phía máy quay
REG = {'fixed': 1, 'skin': 2, 'hair': 3, 'shirt': 4, 'pants': 5, 'shoe': 6, 'hat': 7}
BASE = .78  # độ sáng gốc của vùng tô màu (game nhân lại)

ROT = Matrix.Rotation(TURN, 4, 'Z')
def R(p): return ROT @ Vector(p)

MATS = {}
def mat(name, rgb, reg, rough=.55, sss=0.0, sheen=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (1.0, .35, .2)
        b.inputs['Subsurface Scale'].default_value = .02
    if sheen:
        b.inputs['Sheen Weight'].default_value = sheen
    m['reg'] = reg; MATS[name] = m; return m

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)

def materials():
    W = (BASE,) * 3
    mat('skin', W, REG['skin'], .5, sss=.25)
    mat('hair', W, REG['hair'], .38, sheen=.3)
    mat('shirt', W, REG['shirt'], .85, sheen=.4)
    mat('pants', W, REG['pants'], .9, sheen=.3)
    mat('shoe', W, REG['shoe'], .45)
    mat('hat', W, REG['hat'], .8)
    mat('white', lin('#f3eee6'), REG['fixed'], .3)
    mat('iris', lin('#3b2216'), REG['fixed'], .2)
    mat('pupil', lin('#0b0606'), REG['fixed'], .1)
    mat('lip', lin('#b8565c'), REG['fixed'], .4)
    mat('brow', lin('#2b1c22'), REG['fixed'], .6)
    mat('sock', lin('#ece6dc'), REG['fixed'], .9)
    mat('sole', lin('#e4d8c2'), REG['fixed'], .6)
    mat('strap', lin('#c8475e'), REG['fixed'], .5)

def link(o):
    bpy.context.scene.collection.objects.link(o); return o

def skin_obj(name, pts, edges, radii, m, sub=2, root=0):
    """Ống thịt/vải hữu cơ bằng Skin modifier: pts (điểm local trước khi xoay), radii (rx, ry)."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([R(p) for p in pts], edges, [])
    o = link(bpy.data.objects.new(name, me))
    sk = o.modifiers.new('skin', 'SKIN')
    for i, r in enumerate(radii):
        v = me.skin_vertices[0].data[i]; v.radius = r if isinstance(r, tuple) else (r, r)
        v.use_root = i == root
    o.modifiers.new('sub', 'SUBSURF').levels = sub
    o.modifiers['sub'].render_levels = sub
    me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return o

def blob(name, elems, m, res=.007):
    """Khối hữu cơ bằng metaball: elems = [(kiểu, tâm, kích thước, hướng trục x)], đổi ra lưới."""
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res
    ob = link(bpy.data.objects.new(name, mb))
    for kind, c, size, d in elems:
        e = mb.elements.new(); e.type = kind; e.co = R(c); e.radius = size[0]
        if kind == 'ELLIPSOID': e.size_x, e.size_y, e.size_z = size[1:]
        if kind == 'CAPSULE': e.size_x = size[1]
        rot = Vector(d).to_track_quat('X', 'Z') if d else None
        q = ROT.to_quaternion()
        e.rotation = (q @ rot) if rot else q
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob, do_unlink=True)
    o = link(bpy.data.objects.new(name, me)); me.materials.clear(); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return o

def cap(a, b, r):
    """phần tử capsule nối a-b bán kính r"""
    return ('CAPSULE', (a + b) / 2, (r, (b - a).length / 2), tuple(b - a))

def ell(name, c, s, m, rot=None, seg=24, ring=16):
    me = bpy.data.meshes.new(name)
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1)
    for v in bm.verts:
        q = Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
        if rot: q = rot @ q
        v.co = R(Vector(c) + q)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return o

def head_obj(c, r):
    """Đầu: cầu biến dạng - hàm thon, má, trán; mặt hướng +X."""
    import bmesh
    me = bpy.data.meshes.new('head'); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=28, radius=1)
    for v in bm.verts:
        x, y, z = v.co
        sx, sy, sz = .92, .86, 1.0
        if z < 0:  # hàm thon và nhỏ dần về cằm
            t = -z; sx *= 1 - .22 * t * t; sy *= 1 - .3 * t * t
            if x > 0: sx *= 1 + .08 * t  # cằm nhô nhẹ ra trước
        if z > .2: sx *= 1.03; sy *= 1.02  # sọ sau
        if x < -.2: sx *= 1.06
        if x > .5 and -.1 < z < .25: sx *= .97  # hốc mắt
        q = Vector((x * sx * r, y * sy * r, z * sz * r * 1.08))
        v.co = R(Vector(c) + q)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new('head', me)); me.materials.append(MATS['skin'])
    for p in me.polygons: p.use_smooth = True
    return o

def hair_obj(c, r, girl):
    """Tóc: vỏ ôm sọ, cắt viền trán và gáy, nhiễu thành lọn."""
    import bmesh
    me = bpy.data.meshes.new('hair'); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=72, v_segments=48, radius=1)
    kill = []
    for v in bm.verts:
        x, y, z = v.co
        # viền tóc: trán ở trước (x lớn) cao, hai bên tai, gáy thấp
        front = z < .28 + .35 * max(0, x) if x > .25 else False
        side = (z < -.05 and x > -.35 and abs(y) > .5) if not girl else (z < -.6 and x > -.2)
        nape = z < (-.55 if not girl else -1.2)
        if front or side or nape: kill.append(v); continue
        k = 1.07 + .03 * math.sin(7 * math.atan2(y, x) + 3 * z) + .02 * math.sin(13 * z + 5 * y)
        if girl and x < 0 and z < .2: k += .05 * (1 - z)  # tóc dài phủ gáy
        q = Vector((x * .94 * r * k, y * .9 * r * k, z * r * 1.1 * k))
        if girl and z < 0 and x < .3:  # tóc rủ xuống vai
            q.z -= (-z) * r * .9 * (1 if x < -.1 else .6)
        v.co = R(Vector(c) + q)
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new('hair', me)); me.materials.append(MATS['hair'])
    o.modifiers.new('solid', 'SOLIDIFY').thickness = .012
    o.modifiers.new('sub', 'SUBSURF').levels = 2
    for p in me.polygons: p.use_smooth = True
    return o

def build(girl, t):
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH': bpy.data.objects.remove(o, do_unlink=True)
    ph = t * 2 * math.pi
    bob = .012 - .026 * abs(math.sin(ph))
    sw = .42 * math.sin(ph)          # góc đùi
    def leg_pts(side, ang):
        y = .065 * side
        hip = Vector((0, y, .58 + bob))
        bend = .1 + .6 * max(0, -math.sin(ph * side if side > 0 else ph + math.pi)) if False else .1
        # gập gối khi chân đưa về phía trước rồi duỗi khi tiếp đất
        swing = math.cos(ph) * side
        bend = .12 + .55 * max(0, swing)
        knee = hip + Vector((math.sin(ang) * .27, 0, -math.cos(ang) * .27))
        a2 = ang - bend
        ank = knee + Vector((math.sin(a2) * .26, 0, -math.cos(a2) * .26))
        if ank.z < .055: ank.z = .055
        return hip, knee, ank
    legs = {1: leg_pts(1, sw), -1: leg_pts(-1, -sw)}  # 1 = chân xa (y+), -1 = chân gần
    pel = Vector((0, 0, .6 + bob)); chest = Vector((.01, 0, .8 + bob)); neck = Vector((.015, 0, .9 + bob))
    sh = {1: Vector((-.005, .125, .86 + bob)), -1: Vector((-.005, -.125, .86 + bob))}
    # tay xa đung đưa ngược chân xa; tay gần cầm cán đèn trước ngực
    aa = -sw * .8
    el_f = sh[1] + Vector((math.sin(aa) * .19, .01, -math.cos(aa) * .19))
    wr_f = el_f + Vector((math.sin(aa + .35) * .17, 0, -math.cos(aa + .35) * .17))
    el_n = sh[-1] + Vector((.07, -.03, -.17))
    wr_n = Vector((.2, -.07, .78 + bob))
    # --- da: chân (cẳng), tay, cổ
    for s, (hip, knee, ank) in legs.items():
        skin_obj('leg%d' % s, [hip + (knee - hip) * .4, knee, ank], [(0, 1), (1, 2)], [.058, .045, .034], MATS['skin'])
        skin_obj('sock%d' % s, [ank + Vector((0, 0, .055)), ank], [(0, 1)], [.036, .034], MATS['sock'], sub=1)
        # giày: gót -> mũi
        fwd = Vector((1, 0, 0))
        heel = ank + Vector((-.035, 0, -.03)); toe = ank + Vector((.1, 0, -.035))
        skin_obj('shoe%d' % s, [heel, ank + Vector((.03, 0, -.02)), toe], [(0, 1), (1, 2)],
                 [(.045, .04), (.05, .045), (.04, .035)], MATS['shoe'], sub=2)
        skin_obj('sole%d' % s, [heel + Vector((0, 0, -.022)), toe + Vector((.005, 0, -.016))], [(0, 1)],
                 [(.042, .012), (.038, .012)], MATS['sole'], sub=1)
    skin_obj('armf', [sh[1], el_f, wr_f], [(0, 1), (1, 2)], [.042, .035, .029], MATS['skin'])
    skin_obj('armn', [sh[-1], el_n, wr_n], [(0, 1), (1, 2)], [.042, .035, .029], MATS['skin'])
    ell('handf', wr_f + Vector((math.sin(aa + .35) * .03, 0, -.03)), (.03, .022, .038), MATS['skin'])
    ell('handn', wr_n + Vector((.01, 0, .0)), (.034, .03, .03), MATS['skin'])
    skin_obj('neck', [chest, neck + Vector((0, 0, .05))], [(0, 1)], [.045, .042], MATS['skin'])
    # --- quần đùi: hông + hai ống tới giữa đùi
    el = [('ELLIPSOID', pel + Vector((0, 0, .01)), (.08, 1.25, 1.55, 1.0), None)]
    for s in (1, -1):
        hip, knee, _ = legs[s]
        el.append(cap(hip + Vector((0, 0, .02)), hip + (knee - hip) * .5, .074))
    blob('pants', el, MATS['pants'])
    # --- áo: ngực, bụng, vai, tay áo ngắn
    el = [('ELLIPSOID', chest + Vector((0, 0, -.015)), (.11, .95, 1.3, 1.25), None),
          ('ELLIPSOID', pel + Vector((.01, 0, .1)), (.105, .95, 1.2, 1.2), None),
          ('BALL', neck + Vector((0, 0, -.03)), (.06,), None)]
    for s, el_ in ((1, el_f), (-1, el_n)):
        el.append(('BALL', sh[s] + Vector((0, -s * .012, -.01)), (.06,), None))
        el.append(cap(sh[s], sh[s] + (el_ - sh[s]) * .5, .05))
    blob('shirt', el, MATS['shirt'])
    # --- đầu
    hc = Vector((.03, 0, 1.035 + bob)); hr = .145
    head_obj(hc, hr)
    for s in (1, -1):  # tai
        ell('ear%d' % s, hc + Vector((-.012, s * hr * .86, -.012)), (.026, .012, .036), MATS['skin'])
    # mắt: lòng trắng + tròng + con ngươi + điểm sáng nằm trên mặt trước
    eyes = []
    for s, sc in ((1, .85), (-1, 1.0)):
        yy, zz = s * .05, .005
        xs = .92 * hr * math.sqrt(max(0, 1 - (yy / (.86 * hr)) ** 2 - (zz / (1.08 * hr)) ** 2))
        ec = hc + Vector((xs - .006, yy, zz))
        ell('eyew%d' % s, ec, (.012, .024 * sc, .017), MATS['white'])
        ell('iris%d' % s, ec + Vector((.009, 0, 0)), (.007, .0135 * sc, .0135), MATS['iris'])
        ell('pup%d' % s, ec + Vector((.013, 0, 0)), (.004, .006 * sc, .006), MATS['pupil'])
        brow = [ec + Vector((-.002, -.022, .026)), ec + Vector((.004, 0, .032)), ec + Vector((-.002, .022, .027))]
        skin_obj('brow%d' % s, brow, [(0, 1), (1, 2)], [.0045, .006, .004], MATS['brow'], sub=1)
        eyes.append(ec)
    ell('nose', hc + Vector((hr * .86, -.002, -.03)), (.022, .015, .02), MATS['skin'])
    ell('mouth', hc + Vector((hr * .74, -.004, -.082)), (.008, .022, .006), MATS['lip'])
    hair_obj(hc, hr, girl)
    if girl:  # đuôi tóc buộc sau gáy, lắc theo bước
        swg = math.sin(ph * 2) * .03
        base = hc + Vector((-hr * .95, 0, .02))
        skin_obj('tail', [base, base + Vector((-.06, 0, -.05)), base + Vector((-.07 + swg, 0, -.16)),
                          base + Vector((-.05 + swg * 1.6, 0, -.25))], [(0, 1), (1, 2), (2, 3)],
                 [.035, .042, .034, .012], MATS['hair'])
        ell('tie', base + Vector((-.012, 0, -.006)), (.018, .03, .026), MATS['strap'])
    # nón lá: hình nón thấp, viền dày, quai
    hat = None
    import bmesh
    me = bpy.data.meshes.new('hat'); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=.3, radius2=.0, depth=.16)
    for v in bm.verts:
        q = Vector((v.co.x, v.co.y, v.co.z + .08))
        q = Matrix.Rotation(math.radians(-6), 3, 'Y') @ q
        v.co = R(hc + Vector((.0, 0, hr * .78)) + q)
    bm.to_mesh(me); bm.free()
    hat = link(bpy.data.objects.new('hat', me)); me.materials.append(MATS['hat'])
    hat.modifiers.new('solid', 'SOLIDIFY').thickness = .008
    # gân nón: các vòng nổi nhẹ
    for k, rr in enumerate((.1, .17, .24)):
        o = skin_obj('ring%d' % k, [], [], [], MATS['hat']) if False else None
    info = {
        'hand': [wr_n.x, wr_n.z],
        'head': [hc.x, hc.z, hr],
    }
    def proj(v):
        w = R(Vector((v[0], 0, v[1]))) if len(v) == 2 else v
        return w
    hw = R(wr_n); hh = R(hc)
    info = {'hand': [round(hw.x * 100, 1), round(-hw.z * 100, 1)], 'head': [round(hh.x * 100, 1), round(-hh.z * 100, 1), round(hr * 100, 1)]}
    return hat, info

def setup():
    reset(); materials()
    sc = bpy.context.scene
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); link(cam)
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = ORTHO
    cam.location = (CAM_C[0], -5, CAM_C[1]); cam.rotation_euler = (math.radians(90), 0, 0); sc.camera = cam
    def light(kind, loc, energy, rot=None, size=None, col=(1, 1, 1)):
        d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = col
        if size: d.size = size
        o = link(bpy.data.objects.new(kind, d)); o.location = loc
        o.rotation_euler = (Vector((0, 0, .7)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        return o
    light('AREA', (2.2, -3, 2.4), 240, size=2.5, col=(1, .93, .82))     # đèn chính ấm phía trước-phải
    light('AREA', (-2.5, -2.5, 1.2), 60, size=3, col=(.75, .82, 1))    # đèn phụ lạnh
    light('AREA', (-1.5, 2.5, 2.2), 200, size=1.5, col=(.85, .9, 1))    # viền sau
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.55, .58, .7, 1); bg.inputs[1].default_value = .2
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = RES; sc.render.resolution_percentage = 100
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

LAYERS = ['fixed', 'skin', 'hair', 'shirt', 'pants', 'shoe', 'hat']

def render_layers(base):
    """Mỗi vùng một lớp: vật của vùng đó hiện, vật khác làm holdout để che đúng chỗ.
    Nón ẩn hẳn khỏi các lớp thân (bạn không đội nón vẫn đủ tóc)."""
    sc = bpy.context.scene
    sc.cycles.samples = 48; sc.cycles.use_denoising = True
    objs = [o for o in sc.objects if o.type == 'MESH']
    for L in LAYERS:
        reg = REG[L]
        for o in objs:
            r = o.data.materials[0]['reg']
            o.hide_render = (L != 'hat' and r == REG['hat'])
            o.is_holdout = r != reg
        sc.render.filepath = '%s_%s.png' % (base, L)
        bpy.ops.render.render(write_still=True)

setup()
meta = {'nf': NF, 'res': RES, 'ppu': RES[1] / ORTHO / 100, 'foot': [RES[0] / 2 - CAM_C[0] * RES[1] / ORTHO, RES[1] / 2 + CAM_C[1] * RES[1] / ORTHO], 'kids': {}}
for girl in (0, 1):
    fr = []
    for f in range(NF):
        hat, info = build(girl, f / NF)
        b = os.path.join(OUT, 'k%d_%d' % (girl, f))
        render_layers(b)
        fr.append(info)
    meta['kids'][girl] = fr
json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'))
print('xong', OUT)
