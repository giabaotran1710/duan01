"""Heo đại chiến: sàn phòng ngủ ban đêm (Cycles). python3 tool/blender/hd_san.py <việc> <thư mục ra> [mức mẫu]
Việc: xem | xemngang (ảnh thử) · san (mặt sàn nhìn thẳng xuống) · sang (lưới độ sáng) · quanh (ảnh toàn cảnh để phản chiếu) · do (nướng đồ vật + lưới).
Trục Blender: x ngang, y ra xa người chơi, z lên. Trong game: (x, z, -y)."""
import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
viec, ra = sys.argv[1], sys.argv[2]; mau = int(sys.argv[3]) if len(sys.argv) > 3 else 24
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
GO = san_go()
def tam(x0, x1, y0, y1, m, ten): 
    me = bpy.data.meshes.new(ten); me.from_pydata([(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new(ten, me); S.collection.objects.link(o); o.data.materials.append(m); return o
SX, SY = 6.0, 10.6; san = tam(-SX, SX, -SY, SY, GO, 'san'); ngoai = [tam(-30, 30, SY, 34, GO, 'n1'), tam(-30, 30, -30, -SY, GO, 'n2'), tam(-30, -SX, -SY, SY, GO, 'n3'), tam(SX, 30, -SY, SY, GO, 'n4')]

# ---------- hàng rào khối gỗ ----------
BM = ['#e2574c', '#f2b33d', '#2f9e93', '#8a5bb0', '#3f6fb5', '#f08a4b', '#7fb069']
def rao():
    truoc = None
    def mau_(): 
        nonlocal truoc; c = rd.choice([x for x in BM if x != truoc]); truoc = c; return vl('khoi', c, .38, go=.16)
    for s in (-1, 1):
        y = -8.86
        while y < 8.8:
            d = min(rd.choice([1.3, 1.9, 2.5, 3.1]), 8.86 - y); d = d if 8.86 - y - d > 1 or 8.86 - y - d < .01 else 8.86 - y; h = rd.choice([.62, .62, .80]); khoi((s * (5.42 + rd.uniform(0, .03)), y + d / 2, h / 2), (.82, d - .04, h), mau_(), .075); y += d
    for s in (-1, 1):
        x = -4.86
        while x < 4.8:
            d = min(rd.choice([1.5, 2.1, 2.7]), 4.86 - x); d = d if 4.86 - x - d > 1 or 4.86 - x - d < .01 else 4.86 - x; h = rd.choice([.62, .80]) if s > 0 else .55; khoi((x + d / 2, s * 9.42, h / 2), (d - .04, .82, h), mau_(), .075); x += d
    for sx in (-1, 1):
        for sy in (-1, 1): tru((sx * 5.42, sy * 9.42, .50), .52, 1.0, vl('khoi', '#f0e2c4', .38, go=.16)); cau((sx * 5.42, sy * 9.42, 1.22), .36, vl('khoi', '#e2574c' if sx * sy > 0 else '#3f6fb5', .3))
# ---------- đồ quanh sân ----------
def do():
    # chồng sách
    for i, (c, w, d, a) in enumerate([('#2d5d8a', 6.6, 4.6, .10), ('#c4483f', 5.8, 4.2, -.06), ('#e0b04a', 5.0, 3.7, .16)]):
        z = i * .92; x, y = -4.6, 13.2; khoi((x, y, z + .06), (w, d, .12), vl('bia', c, .5), .03, a); khoi((x, y, z + .86), (w, d, .12), vl('bia', c, .5), .03, a); khoi((x + .10 * math.cos(a), y, z + .46), (w - .34, d - .26, .70), vl('giay', '#efe4cc', .85), .03, a); q = Vector((-(w / 2 - .06), 0, 0)); q.rotate(Matrix.Rotation(a, 3, 'Z')); khoi((x + q.x, y + q.y, z + .46), (.14, d, .92), vl('bia', c, .5), .05, a)
    # khối chữ H E O
    for (x, y, z, a, t, c) in ((2.0, 11.9, .85, .18, 'H', '#2f9e93'), (4.0, 12.4, .85, -.22, 'E', '#e2574c'), (3.0, 12.3, 2.55, .06, 'O', '#f2b33d')):
        khoi((x, y, z), (1.7, 1.7, 1.7), vl('khoi', '#f0e2c4', .42, go=.14), .12, a); R = Matrix.Rotation(a, 3, 'Z')
        for rz in (0, math.pi / 2, -math.pi / 2, math.pi):
            n = R @ (Matrix.Rotation(rz, 3, 'Z') @ Vector((0, -.86, 0))); chu(t, (x + n.x, y + n.y, z), 1.35, vl('chu', c, .4), (math.pi / 2, 0, a + rz))
        chu(t, (x, y, z + .86), 1.35, vl('chu', c, .4), (0, 0, a))
    # đồng hồ báo thức
    cx, cy = 8.7, 10.8; g = .55; R = Matrix.Rotation(g, 4, 'Z'); T = Matrix.Translation((cx, cy, 0)) @ R
    def p(*v): return T @ Vector(v)
    tru(p(0, 0, 1.95), 1.6, 1.0, vl('dh', '#d6453d', .3), (math.pi / 2, 0, g), .16, 56); tru(p(0, -.50, 1.95), 1.36, .08, vl('mat', '#fff4dc', .5, phat=.12), (math.pi / 2, 0, g), .02, 56)
    for i in range(12): a = i * math.pi / 6; khoi(p(math.sin(a) * 1.12, -.56, 1.95 + math.cos(a) * 1.12), (.09 if i % 3 else .14, .03, .22 if i % 3 else .32), vl('kim', '#2a2430', .5), .01, g, 0, 0, 1).rotation_euler = (0, a, g)
    for a, l, w in ((-1.05, .62, .12), (.52, .95, .08)): khoi(p(math.sin(a) * l / 2, -.60, 1.95 + math.cos(a) * l / 2), (w, .03, l), vl('kim', '#2a2430', .5), .01, 0, 0, 0, 1).rotation_euler = (0, a, g)
    for s in (-1, 1): cau(p(s * .92, 0, 3.62), .60, vl('chuong', '#e8b64a', .3), (1, 1, .72), (0, s * .5, g)); tru(p(s * .95, 0, .42), .13, 1.0, vl('chuong', '#e8b64a', .3), (0, s * -.5, g), .03, 16)
    tru(p(0, 0, 3.95), .07, .7, vl('chuong', '#e8b64a', .3), (0, 0, 0), 0, 12); cau(p(0, 0, 4.35), .17, vl('dh', '#d6453d', .3))
    # đèn ngủ hình nấm
    dx, dy = -9.4, 7.6; tru((dx, dy, .9), .62, 1.8, vl('than', '#f4e6cf', .5, phat=.5), (0, 0, 0), .1, 40, .48); cau((dx, dy, 2.0), 1.75, vl('mu', '#ff9a5c', .5, phat=2.6), (1, 1, .74)); 
    for a, e in ((.3, .5), (1.6, .75), (2.9, .45), (4.1, .7), (5.2, .55), (0, 1.35)): cau((dx + math.cos(a) * math.cos(e) * 1.70, dy + math.sin(a) * math.cos(e) * 1.70, 2.0 + math.sin(e) * 1.70 * .74), .26, vl('dom', '#fff1d6', .5, phat=3.4), (1, 1, .6))
    # bóng sọc
    o = cau((8.2, -1.6, 1.5), 1.5, vl('b1', '#f0e2c4', .3), seg=48); o.data.materials.append(vl('b2', '#e2574c', .3)); o.data.materials.append(vl('b3', '#3f6fb5', .3))
    for q in o.data.polygons: a = int((math.atan2(q.center.y, q.center.x) + math.pi) / (math.pi / 4)) % 8; q.material_index = 0 if a % 2 else (1 if a % 4 == 0 else 2)
    o.rotation_euler = (.6, .5, .2)
    # bút sáp
    def but(x, y, a, c, l=3.0):
        m = vl('sap', c, .55); d = Vector((math.cos(a), math.sin(a), 0)); tru((x, y, .24), .24, l, m, (0, math.pi / 2, a), .02, 24); khoi((x, y, .24), (.02, .02, .02), m, .001, 0, 0, 0, 1); tru((x + d.x * (l / 2 + .22), y + d.y * (l / 2 + .22), .24), .19, .44, m, (0, math.pi / 2, a), .02, 24, .05); tru((x, y, .24), .252, l * .72, vl('giaysap', '#f3ead6', .8), (0, math.pi / 2, a), 0, 24); tru((x, y, .24), .256, l * .44, m, (0, math.pi / 2, a), 0, 24)
    but(-8.0, 1.2, 1.25, '#3f6fb5'); but(-9.0, .2, 1.65, '#e2574c'); but(-7.6, -5.4, .5, '#7fb069'); but(7.8, -5.6, 2.3, '#f2b33d'); but(-1.2, -11.4, .12, '#2f9e93'); but(2.9, -11.7, -.2, '#e2574c', 2.4)
    # xe đồ chơi
    x, y, a = -8.6, -2.4, -1.2; T2 = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, 'Z'); q = lambda *v: T2 @ Vector(v); khoi(q(0, 0, .72), (3.0, 1.5, .62), vl('xe', '#2f9e93', .3), .2, a); khoi(q(-.15, 0, 1.28), (1.6, 1.28, .72), vl('xe2', '#f0e2c4', .3), .24, a)
    for i in (-.95, .95):
        for j in (-.74, .74): tru(q(i, j, .40), .40, .28, vl('lop', '#2a2430', .7), (math.pi / 2, 0, a), .06, 28); tru(q(i, j * 1.10, .40), .20, .16, vl('chuong', '#e8b64a', .3), (math.pi / 2, 0, a), .03, 20)
    # bi ve, khối lẻ, tẩy
    for (x, y, r, c) in ((-7.0, -8.6, .42, '#5ec8e8'), (6.9, 4.6, .42, '#9ad66b'), (7.6, 5.3, .34, '#ff8fb0'), (.6, 10.8, .38, '#5ec8e8'), (5.4, -11.3, .40, '#ffcf4a')): cau((x, y, r), r, vl('bi', c, .08))
    khoi((-4.9, -11.5, .42), (1.7, 1.05, .82), vl('tay', '#ff8fb0', .7), .16, .35); khoi((7.4, 1.9, .42), (.82, 2.4, .82), vl('khoi', '#7fb069', .38, go=.16), .075, .5); khoi((-7.3, 4.2, .42), (.82, .82, .82), vl('khoi', '#f2b33d', .38, go=.16), .075, .7)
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
    tam(-30, 30, 0, 0, vl('a', '#000000'), 'x').hide_render = True
    me = bpy.data.meshes.new('chan'); V = []; F = []; nx = 120
    for i in range(nx + 1):
        x = -26 + 52 * i / nx; w = math.sin(x * 1.3) * .35 + math.sin(x * 2.9 + 1) * .16
        for z in (-.0, 2.5, 5.5, 9): V.append((x, 19.8 + w * (1.2 - z * .1) , z + .4))
    for i in range(nx):
        for j in range(3): a = i * 4 + j; F.append((a, a + 4, a + 5, a + 1))
    me.from_pydata(V, [], F); o = bpy.data.objects.new('chan', me); S.collection.objects.link(o); xong(o, vl('chan', '#46508c', .9, vai=.12))
rao(); do()
# ---------- ánh sáng ----------
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (*lin('#3a4f9a'), 1); W.node_tree.nodes['Background'].inputs[1].default_value = .62
def den(loai, c, h, luc, **k): bpy.ops.object.light_add(type=loai, location=c); o = bpy.context.object; o.data.energy = luc; o.data.color = lin(h); [setattr(o.data, a, b) for a, b in k.items()]; return o
den('POINT', (-9.4, 7.6, 4.9), '#ffb676', 2900, shadow_soft_size=1.1)
den('AREA', (-3, 2, 15), '#ffe6cc', 1250, size=12)
# trăng qua cửa sổ sáu ô: mặt trời giả chiếu qua khung che
sun = den('SUN', (14, -4, 14), '#86b4ff', 9.5, angle=.012); h = Vector((-1.0, .42, -1.05)).normalized(); sun.rotation_euler = h.to_track_quat('-Z', 'Y').to_euler()
tam_ = Vector((1.1, -1.4, 0)) - h * 22; trai = h.cross(Vector((0, 0, 1))).normalized(); len_ = trai.cross(h).normalized(); toi = vl('toi', '#000000', 1)
def che(u, v, w, hh):
    me = bpy.data.meshes.new('che'); c = tam_ + trai * u + len_ * v; me.from_pydata([c + trai * (a * w / 2) + len_ * (b * hh / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('che', me); S.collection.objects.link(o); o.data.materials.append(toi); o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False
WW, HH = 6.4, 5.6
for u in (-1, 1): che(u * (WW / 2 + 20), 0, 40, 90)
for v in (-1, 1): che(0, v * (HH / 2 + 20), WW, 40)
che(0, 0, .30, HH); che(0, HH / 6, WW, .26); che(0, -HH / 6, WW, .26)

# ---------- xuất ----------
def aces(x): return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)
def anh(ten, a, phoi=1.0, tone=True, q=80):
    from PIL import Image
    x = a[..., :3] * phoi; x = aces(x * .82) if tone else np.clip(x, 0, 1); x = np.where(x > .0031308, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055, x * 12.92); Image.fromarray((x[::-1] * 255 + .5).astype('u1')).save(os.path.join(ra, ten), quality=q, method=6)
def ve(w, h, cam):
    S.render.resolution_x = w; S.render.resolution_y = h; S.render.resolution_percentage = 100; S.camera = cam; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.filepath = os.path.join(ra, viec + '.exr'); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(S.render.filepath); a = np.empty(w * h * 4, 'f4'); im.pixels.foreach_get(a); return a.reshape(h, w, 4)
def cam(loc, to=None, **k):
    bpy.ops.object.camera_add(location=loc); c = bpy.context.object
    if to is not None: c.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    for a, b in k.items(): setattr(c.data, a, b)
    c.data.clip_end = 300; return c
if viec == 'xem': anh('xem.png', ve(390, 844, cam((0, -17.6, 34), (0, -.4, 0), sensor_fit='VERTICAL', angle=math.radians(37))))
elif viec == 'xemngang': c = cam((13.0, 0, 21), (-.1, 0, 0), sensor_fit='VERTICAL', angle=math.radians(29)); anh('xemngang.png', ve(844, 390, c))
elif viec == 'san':   # nhìn thẳng xuống, giấu đồ khỏi ống kính nhưng vẫn giữ bóng của chúng
    for o in TINH: o.visible_camera = False
    c = cam((0, 0, 40)); c.data.type = 'ORTHO'; c.data.ortho_scale = SY * 2; c.data.sensor_fit = 'VERTICAL'; anh('san.webp', ve(1408, 2488, c), q=82)
elif viec == 'sang':
    m = vl('trang', '#ffffff', 1)
    for o in [san] + ngoai: o.data.materials.clear(); o.data.materials.append(m)
    for o in TINH: o.visible_camera = False
    c = cam((0, 0, 40)); c.data.type = 'ORTHO'; c.data.ortho_scale = SY * 2; c.data.sensor_fit = 'VERTICAL'; a = ve(60, 106, c); np.save(os.path.join(ra, 'sang.npy'), a[..., :3]); anh('sang.png', a)
elif viec == 'quanh':
    c = cam((0, 0, 1.1)); c.data.type = 'PANO'; 
    for q in (c.data, getattr(c.data, 'cycles', None)):
        try: q.panorama_type = 'EQUIRECTANGULAR'
        except Exception: pass
    c.rotation_euler = (math.pi / 2, 0, 0); a = ve(512, 256, c); np.save(os.path.join(ra, 'quanh.npy'), a[..., :3]); anh('quanh.png', a)
elif viec == 'ngoai':
    for o in TINH: o.visible_camera = False
    c = cam((0, 2, 60)); c.data.type = 'ORTHO'; c.data.ortho_scale = 40; c.data.sensor_fit = 'VERTICAL'; anh('ngoai.webp', ve(1024, 1138, c), q=78)
elif viec == 'do':
    import json, base64
    bpy.ops.object.select_all(action='DESELECT')
    for o in TINH: o.select_set(True)
    bpy.context.view_layer.objects.active = TINH[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); me = o.data
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bm.normal_update(); xo = [f for f in bm.faces if (f.normal.z < -.55 and f.calc_center_median().z < 1.2) or f.calc_center_median().y > 21]; bmesh.ops.delete(bm, geom=xo, context='FACES'); bm.to_mesh(me); bm.free()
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
