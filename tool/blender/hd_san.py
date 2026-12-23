"""Heo đại chiến: các căn phòng ban đêm (Cycles). python3 tool/blender/hd_san.py <phòng> <việc> <thư mục ra> [mức mẫu]
Phòng: dochoi | bep | tam | diahat | mainha, và bảy nơi ở hd_san2.py.
Việc: xem (ảnh thử) · san (mặt sàn nhìn thẳng xuống) · duoi (mặt đất phía dưới) · sang (lưới độ sáng) · quanh (ảnh toàn cảnh để phản chiếu) · do (nướng đồ vật + lưới).
Trục Blender: x ngang, y ra xa người chơi, z lên. Trong game: (x, z, -y)."""
import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
phong, viec, ra = sys.argv[1:4]; mau = int(sys.argv[4]) if len(sys.argv) > 4 else 24
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = mau; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 6; S.render.threads_mode = 'AUTO'
rd = random.Random(7)
def lin(h): h = h.lstrip('#'); return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
VL = {}
def vl(ten, h, nham=.45, vai=0, phat=0, go=0):
    k = (ten, h, nham, vai, phat, go)
    if k in VL: return VL[k]
    m = bpy.data.materials.new(ten); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; c = lin(h); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = nham
    if phat: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = phat
    if go or vai:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (9, 1.0, 9) if go else (26, 26, 26); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 6; r = nt.nodes.new('ShaderNodeValToRGB'); a = go or vai; r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .72; r.color_ramp.elements[0].color = (*[x * (1 - a) for x in c], 1); r.color_ramp.elements[1].color = (*[min(1, x * (1 + a * .6)) for x in c], 1)
        nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], n.inputs['Vector']); nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    VL[k] = m; return m
TINH = []   # đồ sẽ nướng
def xong(o, m, tron=True, giu=True):
    o.data.materials.append(m) if not o.data.materials else None
    if tron:
        for p in o.data.polygons: p.use_smooth = True
    if giu: TINH.append(o)
    return o
def khoi(c, s, m, bo=.07, rz=0, rx=0, ry=0, doan=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=(rx, ry, rz)); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    md = o.modifiers.new('b', 'BEVEL'); md.width = bo; md.segments = doan; md.harden_normals = True; bpy.ops.object.modifier_apply(modifier='b'); return xong(o, m)
def tru(c, r, h, m, rot=(0, 0, 0), bo=.06, v=40, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=c, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=c, rotation=rot)
    o = bpy.context.object
    if bo: md = o.modifiers.new('b', 'BEVEL'); md.width = bo; md.segments = 3; md.limit_method = 'ANGLE'; md.harden_normals = True; bpy.ops.object.modifier_apply(modifier='b')
    return xong(o, m)
def cau(c, r, m, sc=(1, 1, 1), rot=(0, 0, 0), seg=32): bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=c, rotation=rot); o = bpy.context.object; o.scale = sc; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return xong(o, m)
def chu(t, c, co, m, rot=(0, 0, 0), day=.02):
    bpy.ops.object.text_add(location=c, rotation=rot); o = bpy.context.object; o.data.body = t; o.data.size = co; o.data.extrude = day; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.offset = .02; bpy.ops.object.convert(target='MESH'); o = bpy.context.object; return xong(o, m, tron=False)

# ---------- sàn gỗ ----------
def san_go():
    m = bpy.data.materials.new('san'); m.use_nodes = True; nt = m.node_tree; L = nt.links.new; N = nt.nodes.new; b = nt.nodes['Principled BSDF']; tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.pi / 2); L(tc.outputs['Object'], mp.inputs['Vector'])
    br = N('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = 7.4; br.inputs['Row Height'].default_value = 1.62; br.inputs['Mortar Size'].default_value = .014; br.inputs['Mortar Smooth'].default_value = .3; br.inputs['Color1'].default_value = (0, 0, 0, 1); br.inputs['Color2'].default_value = (1, 1, 1, 1); br.inputs['Mortar'].default_value = (.5, .5, .5, 1); br.offset = .37; L(mp.outputs['Vector'], br.inputs['Vector'])
    # vân gỗ: nhiễu kéo dài, lệch theo từng thanh
    ad = N('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = (37, 11, 0); L(br.outputs['Color'], ad.inputs[0]); L(mp.outputs['Vector'], ad.inputs[2]); m2 = N('ShaderNodeMapping'); m2.inputs['Scale'].default_value = (.22, 2.4, 1); L(ad.outputs['Vector'], m2.inputs['Vector'])
    n1 = N('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.6; n1.inputs['Detail'].default_value = 8; n1.inputs['Distortion'].default_value = 1.3; L(m2.outputs['Vector'], n1.inputs['Vector']); m3 = N('ShaderNodeMapping'); m3.inputs['Scale'].default_value = (.5, 16, 1); L(ad.outputs['Vector'], m3.inputs['Vector']); n2 = N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.4; n2.inputs['Detail'].default_value = 5; L(m3.outputs['Vector'], n2.inputs['Vector'])
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .30; e[0].color = (*lin('#6b4a35'), 1); e[1].position = .74; e[1].color = (*lin('#bf9166'), 1); x = r.color_ramp.elements.new(.5); x.color = (*lin('#96704f'), 1); L(n1.outputs['Fac'], r.inputs['Fac'])
    mx = N('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = .45; r2 = N('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .35; r2.color_ramp.elements[0].color = (.45, .38, .34, 1); r2.color_ramp.elements[1].position = .62; L(n2.outputs['Fac'], r2.inputs['Fac']); L(r.outputs['Color'], mx.inputs['Color1']); L(r2.outputs['Color'], mx.inputs['Color2'])
    hs = N('ShaderNodeHueSaturation'); mr = N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .74; mr.inputs['To Max'].default_value = 1.16; L(br.outputs['Color'], mr.inputs['Value']); L(mr.outputs['Result'], hs.inputs['Value']); L(mx.outputs['Color'], hs.inputs['Color']); m4 = N('ShaderNodeMixRGB'); m4.inputs['Color2'].default_value = (.018, .010, .008, 1); L(br.outputs['Fac'], m4.inputs['Fac']); L(hs.outputs['Color'], m4.inputs['Color1']); L(m4.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .42; bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .02; L(n2.outputs['Fac'], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal']); return m

PHANG = []   # đồ in phẳng trên mặt sàn: có trong ảnh sàn, không có trong lưới đồ vật
def tam(x0, x1, y0, y1, m, ten, z=0):
    me = bpy.data.meshes.new(ten); me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], 'uv', c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; o = bpy.data.objects.new(ten, me); S.collection.objects.link(o); o.data.materials.append(m); return o
class nhom:   # dời cả cụm đồ vừa tạo
    def __init__(s, dx=0, dy=0, dz=0): s.d = Vector((dx, dy, dz))
    def __enter__(s): s.n = len(TINH)
    def __exit__(s, *a):
        for o in TINH[s.n:]: o.location += s.d
def phang_hoa(tu):   # chuyển đồ vừa tạo sang nhóm in phẳng
    PHANG.extend(TINH[tu:]); del TINH[tu:]
# sàn vẽ bằng numpy: màu + độ nhám
def san_ve(ten, x0, x1, y0, y1, ve_, dpu=52, z=0):
    w, h = int((x1 - x0) * dpu), int((y1 - y0) * dpu); X, Y = np.meshgrid(x0 + (np.arange(w) + .5) / dpu, y0 + (np.arange(h) + .5) / dpu); C, R = ve_(X, Y); m = bpy.data.materials.new(ten); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    def anh_(d, khong): im = bpy.data.images.new(ten, w, h, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; q = np.ones((h, w, 4), 'f4'); q[..., :3] = d if d.ndim == 3 else d[..., None]; im.pixels.foreach_set(q.ravel()); im.pack(); n = nt.nodes.new('ShaderNodeTexImage'); n.image = im; return n
    nt.links.new(anh_(C, 0).outputs['Color'], b.inputs['Base Color']); nt.links.new(anh_(R, 1).outputs['Color'], b.inputs['Roughness']); return tam(x0, x1, y0, y1, m, ten, z)
def M(h): return np.array(lin(h), 'f4')
def tron(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def pha(C, m, h): return C * (1 - m[..., None]) + (M(h) if isinstance(h, str) else h) * m[..., None]
def nhieu(X, Y, f, hat=0):   # nhiễu mượt
    r = np.random.RandomState(hat); g = r.rand(64, 64); x = X * f + 900; y = Y * f + 900; i = np.floor(x).astype(int); j = np.floor(y).astype(int); a = x - i; b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); G = lambda p, q: g[p % 64, q % 64]; return (G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b
def bam(i, j, hat=0): v = np.sin(i * 127.1 + j * 311.7 + hat * 74.7) * 43758.5453; return v - np.floor(v)
BM = ['#e2574c', '#f2b33d', '#2f9e93', '#8a5bb0', '#3f6fb5', '#f08a4b', '#7fb069']
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
def troi(h, l): W.node_tree.nodes['Background'].inputs[0].default_value = (*lin(h), 1); W.node_tree.nodes['Background'].inputs[1].default_value = l
def den(loai, c, h, luc, den_=None, **k):
    bpy.ops.object.light_add(type=loai, location=c); o = bpy.context.object; o.data.energy = luc; o.data.color = lin(h); [setattr(o.data, a, b) for a, b in k.items()]
    if loai != 'SUN': o.visible_glossy = False
    if den_: o.rotation_euler = (Vector(den_) - Vector(c)).to_track_quat('-Z', 'Y').to_euler()
    return o
def cuaso(tam_, h, w, hh, mau_, luc, goc=.012):   # ánh trăng qua cửa sổ: mặt trời bị khung che
    sun = den('SUN', (14, -4, 14), mau_, luc, angle=goc); h = Vector(h).normalized(); sun.rotation_euler = h.to_track_quat('-Z', 'Y').to_euler(); tam_ = Vector(tam_) - h * 26; trai = h.cross(Vector((0, 0, 1))).normalized(); len_ = trai.cross(h).normalized(); toi = vl('toi', '#000000', 1)
    def che(u, v, a_, b_): me = bpy.data.meshes.new('che'); c = tam_ + trai * u + len_ * v; me.from_pydata([c + trai * (a * a_ / 2) + len_ * (b * b_ / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('che', me); S.collection.objects.link(o); o.data.materials.append(toi); o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False
    for u in (-1, 1): che(u * (w / 2 + 25), 0, 50, 110)
    for v in (-1, 1): che(0, v * (hh / 2 + 25), w, 50)
    che(0, 0, .34, hh); che(0, hh / 6, w, .30); che(0, -hh / 6, w, .30)
DUOI = None; RONG = (13, 17)   # nửa bề rộng, bề dài ảnh sàn

# ================= phòng đồ chơi =================
# ---------- đồ quanh sân ----------
def do():
    with nhom(-3.4, 3.0):
        # chồng sách
        for i, (c, w, d, a) in enumerate([('#2d5d8a', 6.6, 4.6, .10), ('#c4483f', 5.8, 4.2, -.06), ('#e0b04a', 5.0, 3.7, .16)]):
            z = i * .92; x, y = -4.6, 13.2; khoi((x, y, z + .06), (w, d, .12), vl('bia', c, .5), .03, a); khoi((x, y, z + .86), (w, d, .12), vl('bia', c, .5), .03, a); khoi((x + .10 * math.cos(a), y, z + .46), (w - .34, d - .26, .70), vl('giay', '#efe4cc', .85), .03, a); q = Vector((-(w / 2 - .06), 0, 0)); q.rotate(Matrix.Rotation(a, 3, 'Z')); khoi((x + q.x, y + q.y, z + .46), (.14, d, .92), vl('bia', c, .5), .05, a)
    with nhom(0.6, 2.4):
        # khối chữ H E O
        for (x, y, z, a, t, c) in ((2.0, 11.9, .85, .18, 'H', '#2f9e93'), (4.0, 12.4, .85, -.22, 'E', '#e2574c'), (3.0, 12.3, 2.55, .06, 'O', '#f2b33d')):
            khoi((x, y, z), (1.7, 1.7, 1.7), vl('khoi', '#f0e2c4', .42, go=.14), .12, a); R = Matrix.Rotation(a, 3, 'Z')
            for rz in (0, math.pi / 2, -math.pi / 2, math.pi):
                n = R @ (Matrix.Rotation(rz, 3, 'Z') @ Vector((0, -.86, 0))); chu(t, (x + n.x, y + n.y, z), 1.35, vl('chu', c, .4), (math.pi / 2, 0, a + rz))
            chu(t, (x, y, z + .86), 1.35, vl('chu', c, .4), (0, 0, a))
    with nhom(3.0, 2.6):
        # đồng hồ báo thức
        cx, cy = 8.7, 10.8; g = .55; R = Matrix.Rotation(g, 4, 'Z'); T = Matrix.Translation((cx, cy, 0)) @ R
        def p(*v): return T @ Vector(v)
        tru(p(0, 0, 1.95), 1.6, 1.0, vl('dh', '#d6453d', .3), (math.pi / 2, 0, g), .16, 56); tru(p(0, -.50, 1.95), 1.36, .08, vl('mat', '#fff4dc', .5, phat=.12), (math.pi / 2, 0, g), .02, 56)
        for i in range(12): a = i * math.pi / 6; khoi(p(math.sin(a) * 1.12, -.56, 1.95 + math.cos(a) * 1.12), (.09 if i % 3 else .14, .03, .22 if i % 3 else .32), vl('kim', '#2a2430', .5), .01, g, 0, 0, 1).rotation_euler = (0, a, g)
        for a, l, w in ((-1.05, .62, .12), (.52, .95, .08)): khoi(p(math.sin(a) * l / 2, -.60, 1.95 + math.cos(a) * l / 2), (w, .03, l), vl('kim', '#2a2430', .5), .01, 0, 0, 0, 1).rotation_euler = (0, a, g)
        for s in (-1, 1): cau(p(s * .92, 0, 3.62), .60, vl('chuong', '#e8b64a', .3), (1, 1, .72), (0, s * .5, g)); tru(p(s * .95, 0, .42), .13, 1.0, vl('chuong', '#e8b64a', .3), (0, s * -.5, g), .03, 16)
        tru(p(0, 0, 3.95), .07, .7, vl('chuong', '#e8b64a', .3), (0, 0, 0), 0, 12); cau(p(0, 0, 4.35), .17, vl('dh', '#d6453d', .3))
    with nhom(-3.4, 1.6):
        # đèn ngủ hình nấm
        dx, dy = -9.4, 7.6; tru((dx, dy, .9), .62, 1.8, vl('than', '#f4e6cf', .5, phat=.5), (0, 0, 0), .1, 40, .48); cau((dx, dy, 2.0), 1.75, vl('mu', '#ff9a5c', .5, phat=2.6), (1, 1, .74)); 
        for a, e in ((.3, .5), (1.6, .75), (2.9, .45), (4.1, .7), (5.2, .55), (0, 1.35)): cau((dx + math.cos(a) * math.cos(e) * 1.70, dy + math.sin(a) * math.cos(e) * 1.70, 2.0 + math.sin(e) * 1.70 * .74), .26, vl('dom', '#fff1d6', .5, phat=3.4), (1, 1, .6))
    with nhom(4.2, -1.0):
        # bóng sọc
        o = cau((8.2, -1.6, 1.5), 1.5, vl('b1', '#f0e2c4', .3), seg=48); o.data.materials.append(vl('b2', '#e2574c', .3)); o.data.materials.append(vl('b3', '#3f6fb5', .3))
        for q in o.data.polygons: a = int((math.atan2(q.center.y, q.center.x) + math.pi) / (math.pi / 4)) % 8; q.material_index = 0 if a % 2 else (1 if a % 4 == 0 else 2)
        o.rotation_euler = (.6, .5, .2)
    # bút sáp
    def but(x, y, a, c, l=3.0):
        m = vl('sap', c, .55); d = Vector((math.cos(a), math.sin(a), 0)); tru((x, y, .24), .24, l, m, (0, math.pi / 2, a), .02, 24); khoi((x, y, .24), (.02, .02, .02), m, .001, 0, 0, 0, 1); tru((x + d.x * (l / 2 + .22), y + d.y * (l / 2 + .22), .24), .19, .44, m, (0, math.pi / 2, a), .02, 24, .05); tru((x, y, .24), .252, l * .72, vl('giaysap', '#f3ead6', .8), (0, math.pi / 2, a), 0, 24); tru((x, y, .24), .256, l * .44, m, (0, math.pi / 2, a), 0, 24)
    but(-11.8, -.6, 1.25, '#3f6fb5'); but(-12.6, -1.4, 1.65, '#e2574c'); but(-11.8, -8.4, .5, '#7fb069'); but(11.9, -8.6, 2.3, '#f2b33d'); but(-3.2, -13.4, .12, '#2f9e93'); but(4.9, -13.7, -.2, '#e2574c', 2.4)
    with nhom(-3.6, -1.4):
        # xe đồ chơi
        x, y, a = -8.6, -2.4, -1.2; T2 = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, 'Z'); q = lambda *v: T2 @ Vector(v); khoi(q(0, 0, .72), (3.0, 1.5, .62), vl('xe', '#2f9e93', .3), .2, a); khoi(q(-.15, 0, 1.28), (1.6, 1.28, .72), vl('xe2', '#f0e2c4', .3), .24, a)
        for i in (-.95, .95):
            for j in (-.74, .74): tru(q(i, j, .40), .40, .28, vl('lop', '#2a2430', .7), (math.pi / 2, 0, a), .06, 28); tru(q(i, j * 1.10, .40), .20, .16, vl('chuong', '#e8b64a', .3), (math.pi / 2, 0, a), .03, 20)
    # bi ve, khối lẻ, tẩy
    for (x, y, r, c) in ((-10.9, -11.6, .42, '#5ec8e8'), (10.8, 6.6, .42, '#9ad66b'), (11.6, 7.3, .34, '#ff8fb0'), (8.4, 13.0, .38, '#5ec8e8'), (8.4, -13.3, .40, '#ffcf4a')): cau((x, y, r), r, vl('bi', c, .08))
    khoi((-7.9, -13.5, .42), (1.7, 1.05, .82), vl('tay', '#ff8fb0', .7), .16, .35); khoi((11.4, 5.0, .42), (.82, 2.4, .82), vl('khoi', '#7fb069', .38, go=.16), .075, .5); khoi((-11.3, 5.6, .42), (.82, .82, .82), vl('khoi', '#f2b33d', .38, go=.16), .075, .7)
    with nhom(0.4, 1.2):
        # gấu bông ngồi tận trong
        import hd_tac as H
        def gau(P):
            Q = np.stack([P[..., 0], P[..., 1], P[..., 2]], -1); d = H.elip(Q, (0, 0, 1.7), (1.35, 1.15, 1.5)); d = H.hoa(d, H.cau(Q, (0, -.15, 3.7), 1.18), .25); d = H.hoa(d, H.elip(Q, (0, -1.15, 3.42), (.52, .42, .42)), .12)
            for s in (-1, 1): d = H.hoa(d, H.elip(Q, (s * .92, -.05, 4.62), (.46, .26, .46)), .10); d = H.hoa(d, H.nang(Q, (s * 1.05, -.2, 2.5), (s * 1.75, -1.0, 1.5), .46, .40), .16); d = H.hoa(d, H.nang(Q, (s * .75, -.7, .62), (s * 1.25, -2.2, .56), .56, .52), .18)
            return d
        v, n, f = H.luoi(gau, (-2.6, -3.1, -.1), (2.6, 1.6, 5.4), .13); me = bpy.data.meshes.new('gau'); me.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new('gau', me); S.collection.objects.link(o); o.location = (-.2, 16.4, 0); o.rotation_euler = (0, 0, .12); xong(o, vl('gau', '#b07a4c', .95, vai=.3))
        for s in (-1, 1): cau((-.2 + s * .40, 16.4 - 1.22, 3.95), .13, vl('kim', '#1a1418', .2))
        cau((-.25, 16.4 - 1.6, 3.55), .16, vl('kim', '#1a1418', .3), (1.2, .8, .8))
    # chăn rủ từ giường
    me = bpy.data.meshes.new('chan'); V = []; F = []; nx = 120
    for i in range(nx + 1):
        x = -26 + 52 * i / nx; w = math.sin(x * 1.3) * .35 + math.sin(x * 2.9 + 1) * .16
        for z in (-.0, 2.5, 5.5, 9): V.append((x, 22.4 + w * (1.2 - z * .1) , z + .4))
    for i in range(nx):
        for j in range(3): a = i * 4 + j; F.append((a, a + 4, a + 5, a + 1))
    me.from_pydata(V, [], F); o = bpy.data.objects.new('chan', me); S.collection.objects.link(o); xong(o, vl('chan', '#46508c', .9, vai=.12))

def rao(ax, ay, ho=None, day=.86):
    truoc = [None]
    def mau_(): c = rd.choice([x for x in BM if x != truoc[0]]); truoc[0] = c; return vl('khoi', c, .38, go=.16)
    def hang(a, b, tao):
        y = a
        while y < b - .02:
            d = min(rd.choice([1.3, 1.9, 2.5, 3.1]), b - y); d = d if b - y - d > 1 or b - y - d < .02 else b - y; tao(y + d / 2, d - .04, rd.choice([.62, .62, .82])); y += d
    for s in (-1, 1):
        for a, b in ([(-ay, ay)] if ho is None else [(-ay, ho - 1.15), (ho + 1.15, ay)]): hang(a, b, lambda y, d, h: khoi((s * (ax + day / 2), y, h / 2), (day - .04, d, h), mau_(), .075))
        hang(-ax, ax, lambda x, d, h: khoi((x, s * (ay + day / 2), h / 2), (d, day - .04, h), mau_(), .075))
    for sx in (-1, 1):
        for sy in (-1, 1): tru((sx * (ax + day / 2), sy * (ay + day / 2), .50), .54, 1.0, vl('khoi', '#e8c98a', .38, go=.16)); cau((sx * (ax + day / 2), sy * (ay + day / 2), 1.22), .37, vl('khoi', '#e2574c' if sx * sy > 0 else '#3f6fb5', .3))
def dochoi():
    global RONG
    PHANG_N = tam(-30, 30, -30, 30, san_go(), 'san'); n = len(TINH)
    # thảm tròn in hành tinh
    def tham(X, Y):
        r = np.hypot(X, Y + 3.6); C = np.ones(X.shape + (3,), 'f4') * M('#2c4a78'); C = pha(C, tron(np.sin(r * 3.4 + .6), .2, .35) * .35, '#3a6093'); C = pha(C, tron(r, 4.55, 4.6), '#e0a63e'); C = pha(C, tron(r, 4.95, 5.0), '#c4483f')
        for (x, y, q, c, vn) in ((-1.7, -2.4, .95, '#e2844c', 1), (2.0, -4.9, .70, '#5fb0a0', 0), (-2.4, -5.6, .52, '#d9bd6a', 0), (2.3, -1.9, .42, '#b96aa6', 0)):
            d = np.hypot(X - x, Y - y); C = pha(C, tron(q - d, 0, .03), c); C = pha(C, tron(q - d, 0, .03) * tron(np.sin((Y - y) * 11 / q + 1), .3, .5) * .3, '#ffffff')
            if vn: a, b = (X - x) * .94 + (Y - y) * .34, -(X - x) * .34 + (Y - y) * .94; e = np.hypot(a / 1.75, b / .42); C = pha(C, tron(.10 - np.abs(e - .92), 0, .03) * np.maximum((b < 0), (d > q)), '#ffe0a0')
        for i in range(46): a, b = bam(i, 1) * 6.283, 4.3 * math.sqrt(bam(i, 2)); x, y, q = math.cos(a) * b, math.sin(a) * b - 3.6, .07 + .09 * bam(i, 3); g = np.arctan2(X - x, Y - y); d = np.hypot(X - x, Y - y); C = pha(C, tron(q * (.62 + .38 * np.cos(g * 5)) - d, 0, .02), '#ffe9b0')
        soi = .90 + .2 * np.random.RandomState(1).rand(*X.shape); return (C * soi[..., None]).astype('f4'), np.full(X.shape, .95, 'f4')
    o = san_ve('tham', -5, 5, -8.6, 1.4, tham, 60, .03); bpy.context.view_layer.objects.active = o; me = o.data; me.clear_geometry(); vv = [(0, -3.6, .03)] + [(5 * math.cos(a * math.pi / 48), 5 * math.sin(a * math.pi / 48) - 3.6, .03) for a in range(96)]; me.from_pydata(vv, [], [(0, i + 1, (i + 1) % 96 + 1) for i in range(96)]); u = me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices: q = me.vertices[me.loops[li].vertex_index].co; u.data[li].uv = ((q.x + 5) / 10, (q.y + 8.6) / 10)
    PHANG.append(o)
    # đường ray
    for i in range(38): khoi((-13.9 + i * .75, 2.6, .025), (.26, 1.56, .05), vl('ta', '#8a5a34', .6, go=.2), .02)
    for s in (-1, 1): khoi((0, 2.6 + s * .50, .06), (28, .13, .10), vl('ray', '#c9d3dc', .25), .03); khoi((0, 2.6 + s * .50, .035), (28, .24, .03), vl('ray2', '#5b6a78', .4), .01)
    phang_hoa(n); rao(9.02, 11.02, 2.6)
    for s in (-1, 1):   # cổng hầm cho tàu
        for t in (-1, 1): khoi((s * 9.45, 2.6 + t * 1.42, 1.0), (1.0, .55, 2.0), vl('khoi', '#e2574c' if t > 0 else '#2f9e93', .38, go=.16), .08)
        khoi((s * 9.45, 2.6, 2.22), (1.1, 3.6, .48), vl('khoi', '#f2b33d', .38, go=.16), .08); tru((s * 9.45, 2.6, 2.62), .5, 1.0, vl('khoi', '#3f6fb5', .38, go=.16), (0, math.pi / 2, 0), .06, 32)
    do(); troi('#3a4f9a', .62); den('POINT', (-12.4, 9.8, 4.9), '#ffb676', 4300, shadow_soft_size=1.1); den('AREA', (-3, 2, 17), '#ffe6cc', 2300, size=16); cuaso((2.6, -2.2, 0), (-1.0, .42, -1.05), 9.6, 8.4, '#86b4ff', 9.0)

# ================= bàn bếp =================
def bep():
    global DUOI
    def gach(X, Y):
        a = 1.5; i, j = np.floor(X / a), np.floor(Y / a); u, v = X / a - i - .5, Y / a - j - .5; q = bam(i, j); C = np.ones(X.shape + (3,), 'f4') * M('#4f8f84'); C *= (.86 + .26 * q)[..., None]; C = pha(C, (nhieu(X, Y, 2.3, 3) - .5) * .3 + .1, '#2f6a66'); r = np.hypot(u, v); g = np.arctan2(u, v); hoa_ = ((i + j) % 2 == 0)
        C = pha(C, hoa_ * tron(.34 * (.66 + .34 * np.cos(g * 8)) - r, 0, .02) * .85, '#a9d2bf'); C = pha(C, hoa_ * tron(.10 - r, 0, .02), '#e8a24a'); goc_ = np.hypot(np.abs(u) - .5, np.abs(v) - .5); C = pha(C, hoa_ * tron(.17 - goc_, 0, .02) * tron(goc_, .10, .12), '#a9d2bf')
        m = tron(np.maximum(np.abs(u), np.abs(v)), .478, .490); C = pha(C, m, '#2b4a48'); return C.astype('f4'), (.20 + .6 * m + .15 * nhieu(X, Y, 1.1, 5)).astype('f4')
    san_ve('san', -9.05, 9.05, -11.05, 11.05, gach); n = len(TINH)
    for (x, y) in ((-4.6, 4.4), (4.6, -3.6)):
        tru((x, y, .02), 2.12, .05, vl('bep1', '#0c0d12', .08), bo=.015, v=72)
        for r in (1.95, 1.35, .72): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.035, location=(x, y, .035), major_segments=72, minor_segments=8); xong(bpy.context.object, vl('vongbep', '#8a4a3a', .4))
        for i in range(4): khoi((x + math.cos(i * math.pi / 2) * 1.65, y + math.sin(i * math.pi / 2) * 1.65, .04), (.42, .05, .02), vl('vach', '#c9b8a0', .5), .005, i * math.pi / 2)
    phang_hoa(n)
    go = vl('vien', '#b5733c', .4, go=.10)
    for s in (-1, 1): khoi((s * 9.32, 0, -.16), (.62, 23.3, .50), go, .14); khoi((0, s * 11.32, -.16), (19.2, .62, .50), go, .14)
    for sx in (-1, 1):
        for sy in (-1, 1): tru((sx * 9.32, sy * 11.32, -.14), .46, .60, go, bo=.12, v=40)
    khoi((0, 0, -1.2), (18.6, 22.6, 1.5), vl('than', '#7a4a28', .6, go=.2), .1)
    for sx in (-1, 1):
        for sy in (-1, 1): tru((sx * 8.4, sy * 10.4, -6), .55, 9, go, bo=.05)
    # bàn thấp hơn ở phía sau: ấm, lò nướng, hũ kẹo, bát
    khoi((0, 17.2, -2.6), (30, 6.2, .6), vl('ban2', '#3d5f8f', .4), .12); khoi((0, 17.4, -6), (29, 5.6, 6.4), vl('tu', '#2c4a78', .5), .08)
    for x in (-10.5, -3.5, 3.5, 10.5): khoi((x, 14.55, -5.6), (6.2, .18, 4.8), vl('cua', '#375a8c', .45), .10); cau((x + 2.3, 14.35, -4.4), .2, vl('num', '#e0b04a', .3))
    z = -2.3; tru((-9, 16.4, z + 1.5), 1.75, 2.9, vl('am', '#d8513f', .25), bo=.7, v=56, r2=1.35); cau((-9, 16.4, z + 3.1), .42, vl('num', '#e0b04a', .3)); tru((-7.0, 16.2, z + 1.9), .28, 1.8, vl('am', '#d8513f', .25), (0, .9, 0), .08, 24, .18); bpy.ops.mesh.primitive_torus_add(major_radius=1.5, minor_radius=.16, location=(-9, 16.4, z + 3.0), rotation=(math.pi / 2, 0, 0)); xong(bpy.context.object, vl('quai', '#3a2a22', .5))
    khoi((-3.2, 16.8, z + 1.3), (3.6, 2.1, 2.6), vl('lo', '#e0a63e', .28), .5); [khoi((-3.2 + 0 * i, 16.4 + i * .8, z + 2.62), (2.7, .34, .1), vl('khe', '#2a2024', .8), .04) for i in (0, 1)]; [khoi((-3.2, 16.4 + i * .8, z + 2.9), (2.2, .26, 1.4), vl('banh', '#c98745', .9), .3) for i in (0, 1)]; khoi((-1.25, 16.8, z + 1.7), (.4, .5, .2), vl('khe', '#2a2024', .8), .05)
    tru((2.4, 16.6, z + 1.5), 1.35, 3.0, vl('hu', '#9fd0d8', .1), bo=.25, v=48); tru((2.4, 16.6, z + 3.2), 1.2, .5, vl('nap', '#c4483f', .4), bo=.12, v=48); [cau((2.4 + math.cos(i * 2.4) * .9, 16.6 + math.sin(i * 2.4) * .9, z + .5 + i * .13), .36, vl('keo' + str(i % 4), ['#e2574c', '#f2b33d', '#7fb069', '#8a5bb0'][i % 4], .3), seg=16) for i in range(18)]
    for i in range(4): tru((7.2, 16.6, z + .5 + i * .55), 1.0, .8, vl('bat' + str(i), ['#3f6fb5', '#d8b27a', '#c4483f', '#d8b27a'][i], .25), bo=.1, v=48, r2=1.7)
    khoi((11.6, 16.8, z + 1.7), (1.7, 1.5, 3.4), vl('giado', '#7a4a28', .5, go=.2), .15); [tru((11.2 + i * .38, 16.7 + (i % 2) * .4, z + 4.1), .13, 2.4, vl('thia' + str(i), ['#d99a55', '#c9d3dc', '#a9682f'][i], .4), (.1 * (i - 1), .12 * (i - 1), 0), .04, 14) for i in range(3)]
    for s in (-1, 1):   # lưng ghế hai bên
        for y in (-5, 4.5): khoi((s * 12.2, y, -.6), (.5, 4.0, .7), go, .2); [tru((s * 12.2, y + t, -3.4), .2, 5.6, go, bo=.03, v=16) for t in (-1.7, -.6, .6, 1.7)]; khoi((s * 11.6, y, -6.0), (3.4, 4.2, .5), vl('nem', '#c4483f', .9, vai=.2), .2)
    def san2(X, Y): i, j = np.floor(X / 3.2), np.floor(Y / 3.2); q = ((i + j) % 2 == 0).astype('f4'); C = np.ones(X.shape + (3,), 'f4') * M('#54433f'); C = pha(C, q, '#b79c78'); C *= (.86 + .2 * bam(i, j))[..., None]; C *= (.8 + .4 * nhieu(X, Y, .5, 2))[..., None]; return C.astype('f4'), np.full(X.shape, .35, 'f4')
    DUOI = (san_ve('duoi', -30, 30, -30, 34, san2, 14, -11), -11); troi('#5a4a6a', .5); den('AREA', (-2, 1, 14), '#ffd9a8', 3300, size=7); den('POINT', (-10, 13, 6), '#ffb070', 1500, shadow_soft_size=.8); den('AREA', (14, -10, 9), '#8fb4ff', 1500, (0, 0, 0), size=9); den('AREA', (0, 0, -2.4), '#ffb070', 900, (0, 0, -11), size=20)

# ================= phòng tắm =================
def tam_():
    def gach(X, Y):
        a = .62; X2 = X; i, j = np.floor(X2 / a), np.floor(Y / a); u, v = X2 / a - i - .5, Y / a - j - .5; q = bam(i, j); q2 = bam(i, j, 5); C = np.ones(X.shape + (3,), 'f4') * M('#2b7f96'); C = pha(C, (q > .66) * 1., '#328a9f'); C = pha(C, (q < .16) * 1., '#25728b'); C = pha(C, (q2 > .982) * 1., '#d99a62')
        # con cá ghép gạch ở giữa
        xc, yc = (i + .5) * a, (j + .5) * a; e = np.hypot((xc + .6) / 3.5, yc / 2.1); than_ = e < 1; duoi_ = (xc > 2.3) & (xc < 5.2) & (np.abs(yc) < (xc - 1.7) * .8); C = pha(C, (than_ | duoi_) * 1., '#f0a04a'); C = pha(C, (than_ & (np.floor((xc + 4) / 1.24) % 2 == 0)) * 1., '#e2683f'); C = pha(C, (np.hypot(xc + 2.5, yc - .6) < .5) * 1., '#1d3440')
        C *= (.93 + .14 * q2)[..., None]; m = tron(np.maximum(np.abs(u), np.abs(v)), .44, .47); C = pha(C, m, '#6fa6ac'); uot = tron(nhieu(X, Y, .42, 8) + .3 * nhieu(X, Y, 1.3, 4), .72, .80); C = C * (1 - .28 * uot[..., None]); return C.astype('f4'), (.24 + .55 * m * (1 - uot) - .20 * uot + .06).clip(.03, 1).astype('f4')
    san_ve('san', -13, 13, -17, 17, gach); n = len(TINH); h = vl('go_', '#f08a6a', .22)
    for s in (-1, 1): khoi((s * 9.5, 0, .30), (.96, 23.9, .74), h, .30, doan=6); khoi((0, s * 11.5, .30), (19.9, .96, .74), h, .30, doan=6)
    for sx in (-1, 1):
        for sy in (-1, 1): tru((sx * 9.5, sy * 11.5, .36), .74, .92, h, bo=.30, v=44)
    # vịt cao su
    x, y = -4.6, 14.6; v = vl('vit', '#ffc928', .3); cau((x, y, 1.5), 2.0, v, (1.15, 1.35, .80)); cau((x - .1, y - 1.0, 3.6), 1.35, v); cau((x, y + 2.3, 2.5), .7, v, (.8, 1.1, .9)); cau((x - .1, y - 2.35, 3.35), .62, vl('mo', '#f0642f', .3), (1.15, .85, .34)); [cau((x - .1 + s * .55, y - 2.12, 4.0), .20, vl('mat', '#1a1418', .1)) for s in (-1, 1)]; [cau((x + s * 2.05, y + .2, 1.8), 1.0, v, (.35, 1.1, .62)) for s in (-1, 1)]
    # chai lọ
    for (x, y, c, c2, hh, r) in ((1.0, 14.4, '#8a5bb0', '#f2d9a0', 3.6, 1.0), (3.6, 15.2, '#3f9e6b', '#f2b33d', 4.4, .92), (6.0, 14.2, '#e2574c', '#f0e2c4', 2.8, 1.15)): tru((x, y, hh / 2), r, hh, vl('ch', c, .2), bo=.3, v=44); tru((x, y, hh + .35), r * .42, .8, vl('na', c2, .35), bo=.08, v=30); tru((x, y, hh * .5), r * 1.012, hh * .42, vl('nh', c2, .6), bo=0, v=44)
    # cốc bàn chải
    tru((9.2, 14.0, 1.2), 1.1, 2.4, vl('coc', '#5ec8d8', .15), bo=.12, v=40, r2=1.25); [(tru((9.0 + q, 14.0, 3.2), .16, 4.2, vl('bc' + c, c, .3), (.1, q * .5, 0), .05, 14), khoi((9.0 + q * 3.0, 13.8, 5.2), (.42, .5, 1.1), vl('long', '#e8f0f0', .8), .08, 0, .1, q * .5)) for q, c in ((-.35, '#e2574c'), (.4, '#3f6fb5'))]
    # khăn cuộn, xà phòng, bọt
    for (x, y, c, a) in ((-11.6, 6.0, '#c9a0d8', .2), (-11.9, 8.2, '#f0c46a', -.1), (-11.7, 7.1, '#8fd0c0', .06)): tru((x, y, 1.0 if c != '#8fd0c0' else 2.6), 1.05, 3.0, vl('kh', c, .95, vai=.2), (0, math.pi / 2, a), .16, 36)
    for (x, y, c, a) in ((11.7, 3.2, '#ff9ab8', .3), (11.8, -7.2, '#a8e08a', -.4), (-11.8, -5.4, '#ffd27a', .6)): khoi((x, y, .45), (2.2, 1.5, .85), vl('xp', c, .25), .32, a, doan=6)
    r2 = random.Random(4); b = vl('bot', '#cfe6ee', .12)
    for (x, y, k) in ((-11.4, -1.0, 13), (11.6, 9.4, 12), (-7.8, 13.4, 9), (11.7, -1.6, 10), (-11.6, -10.6, 11), (4.6, -13.2, 9), (-3.0, -13.0, 8)):
        for i in range(k): r = r2.uniform(.22, .72); a = r2.uniform(0, 6.28); d = r2.uniform(0, 1.2); cau((x + math.cos(a) * d, y + math.sin(a) * d, r * .8 + r2.uniform(0, .3)), r, b, seg=20)
    # bồn tắm phía sau
    khoi((0, 21.5, 2.6), (30, 6, 5.6), vl('bon', '#3f7f9a', .25), 1.4, doan=8); troi('#3a6a8a', .75); den('AREA', (0, 3, 16), '#fff0d8', 3300, size=8); den('POINT', (9, 12, 9), '#ffc48a', 1100, shadow_soft_size=.7); den('AREA', (-15, -8, 9), '#7fd0ff', 1700, (0, 0, 0), size=9)

# ================= máy hát đĩa =================
def diahat():
    def go_(X, Y): v = nhieu(X * .22, Y * 2.2 + 1.2 * nhieu(X, Y, .25, 1), 1.0, 2) * .6 + nhieu(X * .5, Y * 11, 1.0, 6) * .4; C = np.ones(X.shape + (3,), 'f4') * M('#5a3020'); C = pha(C, tron(v, .2, .9), '#82492c'); r = np.hypot(X, Y); C = pha(C, tron(11.0 - r, 0, .04), '#14121a'); return C.astype('f4'), np.where(r < 11, .25, .35).astype('f4')
    san_ve('san', -13, 13, -17, 17, go_); n = len(TINH); kl = vl('kl', '#b9c2cc', .22)
    b_ = bpy.data.materials['kl' ] if 'kl' in bpy.data.materials else kl
    kl.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .85
    # mâm quay: vành kim loại có chấm
    bpy.ops.mesh.primitive_torus_add(major_radius=10.35, minor_radius=.42, location=(0, 0, -.02), major_segments=160, minor_segments=16); xong(bpy.context.object, kl)
    for i in range(120): a = i * math.pi / 60; cau((math.cos(a) * 10.35, math.sin(a) * 10.35, .40), .085, vl('cham', '#ff9a4a', .4, phat=2.2), seg=10)
    # cần đĩa
    tru((11.6, 12.4, .55), 1.35, 1.1, vl('de', '#2a2430', .3), bo=.15, v=56); tru((11.6, 12.4, 1.5), .75, 1.2, kl, bo=.12, v=48)
    P = [Vector((12.6, 14.6, 2.0)), Vector((11.6, 12.4, 2.05)), Vector((11.2, 9.2, 1.9)), Vector((9.6, 7.3, 1.35)), Vector((8.4, 6.5, .95))]
    for a, b in zip(P, P[1:]): d = b - a; o = tru(tuple((a + b) / 2), .15, d.length + .1, kl, bo=.02, v=20); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    o = tru((12.75, 15.0, 2.0), .62, 1.2, vl('doi', '#2a2430', .3), bo=.12, v=40); o.rotation_euler = (P[1] - P[0]).to_track_quat('Z', 'Y').to_euler(); a = math.atan2(-.8, -1.2); khoi((8.2, 6.36, .82), (1.5, .72, .34), vl('dauk', '#e2574c', .3), .1, a)
    # nút bấm, cần gạt
    for i, c in enumerate(('#e2574c', '#f2b33d', '#5ec8a8')): tru((-11.7 + i * 1.5, -14.6, .25), .58, .5, vl('nut' + c, c, .3, phat=.8), bo=.1, v=40)
    khoi((11.7, -12.4, .06), (.9, 5.4, .12), vl('ranh', '#17141c', .5), .05); khoi((11.7, -11.6, .35), (1.3, .8, .5), kl, .12)
    for (x, y) in ((8.0, -15.0), (-11.9, 14.6)): tru((x, y, .45), .95, .9, vl('num', '#d9a441', .3), bo=.14, v=48); khoi((x + .3, y + .3, .95), (.7, .12, .08), vl('vach', '#2a1810', .5), .02, .78)
    # vỏ đĩa và tai nghe dựng phía sau
    for i, (c, c2) in enumerate((('#c4483f', '#f2d9a0'), ('#2f7f8f', '#f2b33d'), ('#6a4aa0', '#ff9ab8'))): x = -7.6 + i * 3.0; khoi((x, 18.6 + i * .3, 2.9), (6.6, .3, 6.6), vl('vo' + c, c, .6), .04, .10 - i * .08, .22); 
    bpy.ops.mesh.primitive_torus_add(major_radius=2.7, minor_radius=.34, location=(6.4, 18.2, 2.7), rotation=(1.25, 0, .15), major_segments=64); xong(bpy.context.object, vl('tn', '#2a2430', .35)); [tru((6.4 + s * 2.6, 17.9 - .1 * s, 1.5), 1.35, .95, vl('tn2', '#e0673f', .5), (0, math.pi / 2, .15), .3, 44) for s in (-1, 1)]
    troi('#4a2a78', .6); den('AREA', (-4, 4, 15), '#ffc890', 2100, size=7); den('AREA', (15, -6, 9), '#ff5fb0', 2300, (0, 0, 0), size=7); den('AREA', (-15, -4, 9), '#5f7fff', 2700, (0, 0, 0), size=7); den('POINT', (2, 15, 6), '#ffb070', 1400, shadow_soft_size=.8)

# ================= mái nhà =================
def mainha():
    global DUOI
    def ngoi(X, Y):
        a, b = 1.25, .92; j0 = np.floor(Y / b); C = np.zeros(X.shape + (3,), 'f4'); best = np.full(X.shape, -1.); 
        for dj in (1, 0, -1):   # vảy ngói chồng nhau, hàng trên đè hàng dưới
            j = j0 + dj; i = np.floor(X / a + (j % 2) * .5); u = X / a + (j % 2) * .5 - i - .5; v = Y - j * b; d = np.hypot(u * a, np.maximum(-(v - .42), 0)) ; trong = (v > -.20 + 0 * u) & (d < .62) & (v < 1.6); trong &= (best < 0); q = bam(i, j); c = np.ones(X.shape + (3,), 'f4') * M('#56608f'); c = pha(c, (q > .7) * 1., '#6a6fa6'); c = pha(c, (q < .2) * 1., '#454d7c'); c = pha(c, (bam(i, j, 9) > .95) * 1., '#a0656f'); c *= (.62 + .55 * tron(v, -.1, .9))[..., None]; c = pha(c, tron(d, .545, .60), '#23284a'); c = pha(c, tron(.05 - np.abs(d - .50), 0, .03) * .45, '#a3abdc'); C = np.where(trong[..., None], c, C); best = np.where(trong, 1, best)
        C = np.where((best < 0)[..., None], M('#23284a'), C); C *= (.86 + .28 * nhieu(X, Y, .7, 3))[..., None]; reu = tron(nhieu(X, Y, .35, 11), .74, .86) * .5; C = pha(C, reu, '#4f8a6a'); return C.astype('f4'), np.full(X.shape, .55, 'f4')
    san_ve('san', -9.1, 9.1, -11.1, 11.1, ngoi); n = len(TINH)
    # cửa sổ trời hắt sáng
    for (x, y) in ((-4.8, -5.2), (5.0, 5.6)):
        khoi((x, y, .03), (3.0, 3.8, .06), vl('kvien', '#c98745', .5, go=.2), .02); [khoi((x + sx * .69, y + sy * .88, .07), (1.22, 1.6, .02), vl('kinh', '#ffb04a', .2, phat=1.0), .01) for sx in (-1, 1) for sy in (-1, 1)]
    phang_hoa(n); gm = [vl('g' + c, c, .75) for c in ('#a8523f', '#934636', '#b9634a', '#87402f')]
    for s in (-1, 1):
        for hg in range(2):
            y = -11.7 + hg * .5
            while y < 11.6: khoi((s * 9.45, y + .5, .20 + hg * .38 - .1), (.84, .96, .34), rd.choice(gm), .05); y += 1.0
            x = -9.0 + hg * .5
            while x < 8.9: khoi((x + .5, s * 11.45, .20 + hg * .38 - .1), (.96, .84, .34), rd.choice(gm), .05); x += 1.0
    khoi((0, 0, -3.4), (19.7, 23.7, 6.4), vl('tuong', '#7a6a86', .8), .08)
    for i in range(6): [khoi((-7.5 + i * 3, -11.9, -3.2), (1.5, .12, 2.2), vl('cs', '#ffb860', .3, phat=3.2) if i % 3 else vl('cst', '#2a2a44', .2), .04)]
    # ống khói, chong chóng gió, ăng ten
    for (x, y, hh) in ((-6.6, 14.0, 4.2), (6.4, 14.6, 3.0)):
        khoi((x, y, -1.5), (3.2, 2.6, 4), gm[1], .06)
        for hg in range(int(hh / .5)):
            for t in range(3): khoi((x - .95 + t * .95 + (hg % 2) * .1, y - .9, .7 + hg * .5), (.9, .4, .44), rd.choice(gm), .04)
        khoi((x, y, .5 + hh / 2), (2.8, 1.7, hh), gm[3], .05); khoi((x, y, hh + .7), (3.4, 2.4, .5), vl('mu', '#4a3a4a', .7), .08); [tru((x + s * .7, y, hh + 1.4), .45, 1.1, vl('ong', '#b9634a', .7), bo=.06, v=28) for s in (-1, 1)]
    tru((0, 13.4, 1.6), .09, 5.2, vl('sat', '#2a2a3a', .4), bo=0, v=12); khoi((0, 13.4, 3.6), (3.6, .1, .12), vl('sat', '#2a2a3a', .4), .02); khoi((1.9, 13.4, 3.6), (.7, .1, .7), vl('chg', '#e0a63e', .35), .02, 0, 0, .78); khoi((-1.7, 13.4, 3.6), (.6, .1, .8), vl('chg', '#e0a63e', .35), .02); cau((0, 13.4, 4.3), .35, vl('chg', '#e0a63e', .35))
    # dây đèn
    cot = [(-9.45, -11.45), (-9.45, 0), (-9.45, 11.45), (0, 11.45), (9.45, 11.45), (9.45, 0), (9.45, -11.45)]
    for (x, y) in cot: tru((x, y, 1.8), .11, 3.0, vl('cot', '#3a2a2a', .5), bo=0, v=12)
    mb = ['#ffd27a', '#ff8a6a', '#8fe0c0', '#ffd27a', '#9ab8ff']
    for (a, b) in zip(cot, cot[1:]):
        T_ = [Vector((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 3.2 - math.sin(t * math.pi) * 1.0)) for t in np.linspace(0, 1, 13)]
        for p, q in zip(T_, T_[1:]): d = q - p; o = tru(tuple((p + q) / 2), .028, d.length, vl('day', '#1c1820', .8), bo=0, v=6); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        for i, p in enumerate(T_[1:-1]): cau((p.x, p.y, p.z - .22), .19, vl('bd' + str(i % 5), mb[i % 5], .4, phat=7), (1, 1, 1.25), seg=12)
    def pho(X, Y):   # thị trấn nhìn từ trên cao
        C = np.ones(X.shape + (3,), 'f4') * M('#1a2440'); C = pha(C, tron(nhieu(X, Y, .10, 7), .5, .6), '#1c3a3c'); duong = np.minimum(np.abs((X + 6 * np.sin(Y * .05)) % 26 - 13), np.abs((Y + 5 * np.sin(X * .06)) % 30 - 15)); C = pha(C, tron(1.6 - duong, 0, .3), '#3a3f5c'); i, j = np.floor(X / 6.5), np.floor(Y / 6.5); u, v = X - (i + .5) * 6.5, Y - (j + .5) * 6.5; w, h2 = 1.5 + bam(i, j, 1) * 1.2, 1.5 + bam(i, j, 2) * 1.2; nha = (np.abs(u) < w) & (np.abs(v) < h2) & (duong > 3.2) & (bam(i, j, 3) > .18); q = bam(i, j, 4)[..., None]; mc = np.where(q < .33, M('#6a3f4a'), np.where(q < .66, M('#3f4f7a'), M('#5a4a6a'))); C = np.where(nha[..., None], mc * np.where((u > 0)[..., None], .75, 1.15), C); return C.astype('f4'), np.full(X.shape, .9, 'f4')
    DUOI = (san_ve('duoi', -70, 70, -70, 78, pho, 7, -34), -34); r3 = random.Random(9)
    for i in range(170): cau((r3.uniform(-62, 62), r3.uniform(-62, 70), -33), r3.uniform(.35, .8), vl('ds' + str(i % 3), ['#ffc46a', '#ffe0a8', '#ff9a5a'][i % 3], .5, phat=16), seg=8, sc=(1, 1, .3)); PHANG.append(TINH.pop())
    troi('#2a3a7a', .85); sun = den('SUN', (0, 0, 20), '#a8c4ff', 3.4, angle=.03); sun.rotation_euler = Vector((.62, -.38, -1.0)).to_track_quat('-Z', 'Y').to_euler(); den('AREA', (0, 0, 12), '#ffcf9a', 900, size=16); den('AREA', (14, 12, 6), '#ffb070', 900, (0, 0, 0), size=5)
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_san2.py'), encoding='utf8').read(), 'hd_san2.py', 'exec'))   # bảy nơi thêm sau
{'dochoi': dochoi, 'bep': bep, 'tam': tam_, 'diahat': diahat, 'mainha': mainha, 'bida': bida, 'tulanh': tulanh, 'gacxep': gacxep, 'banhkem': banhkem, 'banco': banco, 'phongkhach': phongkhach, 'xuong': xuong}[phong]()

# ---------- xuất ----------
def aces(x): return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)
def anh(ten, a, phoi=1.0, tone=True, q=80):
    from PIL import Image
    x = a[..., :3] * phoi; x = aces(x * .82) if tone else np.clip(x, 0, 1); x = np.where(x > .0031308, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055, x * 12.92); Image.fromarray((x[::-1] * 255 + .5).astype('u1')).save(os.path.join(ra, ten), quality=q, method=6)
def ve(w, h, cam):
    S.render.resolution_x = w; S.render.resolution_y = h; S.render.resolution_percentage = 100; S.camera = cam; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.filepath = os.path.join(ra, phong + '_' + viec + '.exr'); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(S.render.filepath); a = np.empty(w * h * 4, 'f4'); im.pixels.foreach_get(a); return a.reshape(h, w, 4)
def cam(loc, to=None, **k):
    bpy.ops.object.camera_add(location=loc); c = bpy.context.object
    if to is not None: c.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    for a, b in k.items(): setattr(c.data, a, b)
    c.data.clip_end = 300; return c
GX, GY = RONG
def an(ds):
    for o in ds: o.visible_camera = False
if viec == 'xem': anh('xem_' + phong + '.png', ve(390, 560, cam((0, -23, 41), (0, 1.2, 0), sensor_fit='VERTICAL', angle=math.radians(38))))
elif viec == 'gan': anh('gan_' + phong + '.png', ve(390, 700, cam((1.5, -13.6, 16.6), (1.5, -1.6, 0), sensor_fit='VERTICAL', angle=math.radians(46))))
elif viec == 'san':   # nhìn thẳng xuống, giấu đồ khỏi ống kính nhưng vẫn giữ bóng của chúng
    an(TINH); an([DUOI[0]] if DUOI else []); c = cam((0, 0, 40)); c.data.type = 'ORTHO'; c.data.ortho_scale = GY * 2; c.data.sensor_fit = 'VERTICAL'; anh('san.webp', ve(GX * 112, GY * 112, c), q=80)
elif viec == 'duoi':
    if DUOI:
        an(TINH); an([o for o in S.objects if o.name.startswith('san')]); an([o for o in PHANG if o.location.z > -20]); n = 70 if phong == 'mainha' else 30; c = cam((0, 2, 40)); c.data.type = 'ORTHO'; c.data.ortho_scale = n * 2; c.data.sensor_fit = 'VERTICAL'; anh('duoi.webp', ve(1024, 1024, c), q=74)
elif viec == 'sang':
    m = vl('trang', '#ffffff', 1)
    for o in S.objects:
        if o.type == 'MESH' and (o.name.startswith('san') or o in PHANG): o.data.materials.clear(); o.data.materials.append(m)
    an(TINH); c = cam((0, 0, 40)); c.data.type = 'ORTHO'; c.data.ortho_scale = GY * 2; c.data.sensor_fit = 'VERTICAL'; a = ve(GX * 4, GY * 4, c); np.save(os.path.join(ra, 'sang.npy'), a[..., :3])
elif viec == 'quanh':
    c = cam((0, 0, 1.4)); c.data.type = 'PANO'
    for q in (c.data, getattr(c.data, 'cycles', None)):
        try: q.panorama_type = 'EQUIRECTANGULAR'
        except Exception: pass
    c.rotation_euler = (math.pi / 2, 0, 0); a = ve(512, 256, c); np.save(os.path.join(ra, 'quanh.npy'), a[..., :3])
elif viec == 'do':
    import json, base64
    bpy.ops.object.select_all(action='DESELECT')
    for o in TINH: o.select_set(True)
    bpy.context.view_layer.objects.active = TINH[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); me = o.data
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bm.normal_update(); xo = [f for f in bm.faces if (f.normal.z < -.55 and f.calc_center_median().z < 1.6) or f.calc_center_median().y > 25 or f.calc_center_median().z < -9 or (f.normal.y > .5 and f.calc_center_median().y > 10)]; bmesh.ops.delete(bm, geom=xo, context='FACES'); bm.to_mesh(me); bm.free()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.0015, area_weight=.3); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.002, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    W2 = 2048; im = bpy.data.images.new('b', W2, W2, float_buffer=True)
    for m in me.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
    S.render.bake.margin = 6; S.render.bake.use_pass_glossy = False; bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}); a = np.empty(W2 * W2 * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(W2, W2, 4); np.save(os.path.join(ra, 'do.npy'), a[..., :3]); anh('do.webp', a, q=80)
    me.calc_loop_triangles(); uv = me.uv_layers.active.data; key = {}; P = []; U = []; I = []
    for t in me.loop_triangles:
        for l in t.loops:
            v = me.vertices[me.loops[l].vertex_index].co; w = uv[l].uv; k = (round(v.x * 500), round(v.z * 500), round(-v.y * 500), round(w.x * 65535), round(w.y * 65535))
            if k not in key: key[k] = len(P); P.append(k[:3]); U.append(k[3:])
            I.append(key[k])
    b6 = lambda x, d: base64.b64encode(np.array(x, d).tobytes()).decode(); print('đồ vật', len(P), 'đỉnh', len(I) // 3, 'tam giác'); open(os.path.join(ra, 'do.json'), 'w').write(json.dumps(dict(p=b6(P, '<i2'), u=b6(U, '<u2'), i=b6(I, '<u4'))))
