"""Gà năng động: gà (14 khung), khiên bong bóng, đại bàng (6 khung), 3 vật phẩm. Chạy: python3 gad_chicken.py [chicken|eagle|items]"""
from gad_common import *

W, H = 64.0, 70.0
CELL = (72, 74)          # ô gà theo đơn vị thiết kế, gốc ô = (0, -2) so với góc trên-trái của gà
PX = 3                   # px mỗi đơn vị thiết kế

def chicken_frame(key, fr, air, wing, blink, outline=(1.6, (0.55, 0.33, 0.05))):
    new_scene()
    bob = 0.0
    if not air and fr >= 0: bob = math.sin(fr * math.pi / 2) * 2.2
    bx, by = W / 2 - W * 0.05, H * 0.56 + bob
    rx, ry = W * 0.42, H * 0.35
    Z = lambda y: H - y                               # y canvas -> z thiết kế (đất = 0)
    body = pm('body', '#FFD94A', .7); body2 = pm('body2', '#FFEE86', .7); wingm = pm('wing', '#F2B424', .65); wingd = pm('wingd', '#E49A12', .7)
    tail = pm('tail', '#F4BC2A', .7); head = pm('head', '#FFE369', .65)
    legm = pm('leg', '#EE8B2B', .5); legd = pm('legd', '#C56A1B', .5); beak = pm('beak', '#FFAE30', .35); beak2 = pm('beak2', '#E27A0E', .4)
    eye = pm('eye', '#150e05', .15); white = pm('white', '#ffffff', .2); cheek = pm('cheek', '#FF8F7A', .6)
    # thân
    blob('body', V(bx, Z(by), 0), (rx * U, 21 * U, ry * U), body, seg=36, ring=24)
    blob('belly', V(bx + 4, Z(by + 4), -9), (rx * .7 * U, 12 * U, ry * .7 * U), body2, seg=24, ring=16)
    # đuôi lông tơ
    for i in range(3):
        blob('tail', V(bx - rx * 0.86 - i * 1.2 - 1, Z(by - ry * 0.32 + i * 3.4 + 1), 2), (5.6 * U, 3 * U, 3.6 * U), tail, seg=14, ring=10, rot=(0, 0.5 - i * 0.35, 0))
    # đầu
    hx, hy, hr = bx + W * 0.22, by - H * 0.23, W * 0.26
    blob('head', V(hx, Z(hy), 0), (hr * U, hr * U * 0.95, hr * U), head, seg=32, ring=22)
    for i in range(3):
        blob('crest', V(hx - 2.5 + i * 2.6, Z(hy - hr - 0.2 + abs(i - 1) * 0.9), 0), (1.9 * U, 1.6 * U, 3.0 * U), pm('crest%d' % i, '#FFD22E', .6), seg=10, ring=8, rot=(0, 0.4 - i * 0.4, 0))
    # mỏ (hàm trên, hàm dưới)
    mx0 = hx + hr - 1
    o = cyl('beakU', V(mx0 + 5, Z(hy - 0.4), 0), 3.0 * U, 10.5 * U, beak, verts=14, rot=(0, math.radians(90), 0), r2=0.5 * U); o.scale = (1, 1.15, 1); bpy.ops.object.shade_smooth()
    o = cyl('beakD', V(mx0 + 3.6, Z(hy + 3.6), 0), 2.2 * U, 7.5 * U, beak2, verts=12, rot=(0, math.radians(90), 0), r2=0.5 * U); bpy.ops.object.shade_smooth()
    # má hồng + mắt (mỗi bên đầu một mắt, nhìn nghiêng thấy mắt gần)
    for s in (-1, 1):
        blob('cheek', V(hx + 1.0, Z(hy + 5.4), s * hr * 0.86), (3.6 * U, 2.4 * U, 0.8 * U), cheek, seg=14, ring=8)
        ex, ey = hx + 5.5, hy - 1.5
        if not blink:
            blob('eye', V(ex, Z(ey), s * hr * 0.84), (3.3 * U, 2.0 * U, 3.3 * U), eye, seg=18, ring=12)
            blob('hl1', V(ex - 1.0, Z(ey - 1.3), s * (hr * 0.84 + 1.3)), (1.3 * U, 0.7 * U, 1.3 * U), white, seg=10, ring=8)
            blob('hl2', V(ex + 1.2, Z(ey + 1.2), s * (hr * 0.84 + 1.4)), (0.6 * U, 0.4 * U, 0.6 * U), white, seg=8, ring=6)
        else:
            blob('lid', V(ex, Z(ey + 1.2), s * hr * 0.9), (3.4 * U, 0.8 * U, 0.7 * U), eye, seg=12, ring=8, rot=(0, 0.2, 0))
    # cánh
    wf = (math.sin(wing) if air else (0 if fr < 0 else math.sin(fr * math.pi / 2) * 0.25))
    far_ang = -0.15 - wf * 0.5
    near_ang = 0.25 + wf * 1.3
    def wing_obj(px, pz, ang, L, th, y, mt, n):
        # cánh = elip dẹt, gốc ở điểm quay, hướng về phía -x, xoay quanh trục Y (góc dương = nâng ngọn cánh lên)
        o = blob(n, (0, 0, 0), (L * 0.5 * U, th * U, L * 0.26 * U), mt, seg=24, ring=16)
        o.location = (0, 0, 0); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.shade_smooth()
        pivot = Vector((px * U, y * U, pz * U))
        o.location = Vector((-L * 0.5 * U * math.cos(ang), 0, L * 0.5 * U * math.sin(ang))) + pivot
        o.rotation_euler = (0, ang, 0)
    wing_obj(bx + 3, Z(by - ry * 0.55), far_ang, 13, 3.0, 8, wingd, 'wfar')
    wing_obj(bx - W * 0.03, Z(by - H * 0.05), near_ang, 22, 3.6, -17, wingm, 'wnear')
    # chân
    footBase = H
    for i in range(2):
        hxl, hyl = bx + (-4 if i else 3), by + ry * 0.7
        if not air and fr < 0:
            fx = hxl; fy = footBase
        elif not air:
            ph = fr * math.pi / 2 + i * math.pi
            fx = hxl + math.sin(ph) * 6; fy = footBase - max(0, math.cos(ph)) * 5
        else:
            fx = hxl - 4 + i * 3; fy = by + ry + 5
        yy = -5 if i else 5
        mm = legm if i else legd
        limb('leg', V(hxl, Z(hyl), yy), V(fx, Z(fy), yy), 1.5 * U, mm)
        for a, L in ((0, 6.0), (-0.5, 4.6), (0.5, 4.2), (math.pi, 2.6)):
            tx, tz = fx + math.cos(a) * L, Z(fy) - math.sin(a) * L * 0.4
            limb('toe', V(fx, Z(fy), yy), V(tx, tz, yy + (a * 1.2 if abs(a) < 1 else 0)), 0.9 * U, mm, verts=8)
    cx0, cz0 = 36, 35   # tâm ô theo thiết kế (x 0..72, y -2..72 => z 72..-2... z = H - y)
    shoot(key, (CELL[0] * PX, CELL[1] * PX), (cx0 * U - 0 * U, (H - 35) * U), CELL[1] * U, outline=outline, samples=48)

def make_chicken():
    # hàng 1: chạy 0..3, trên không 3 cánh; hàng 2: giống hàng 1 nhưng nhắm mắt
    frames = [('stand', -1, False, 0), ('run0', 0, False, 0), ('run1', 1, False, 0), ('run2', 2, False, 0), ('run3', 3, False, 0),
              ('air0', 0, True, 1.5707963), ('air1', 0, True, 0), ('air2', 0, True, -1.5707963)]
    for k, fr, air, ph in frames:
        chicken_frame('chicken_%s' % k, fr, air, ph, False)
        chicken_frame('chicken_%s_b' % k, fr, air, ph, True)

# ---------------- khiên bong bóng ----------------
def make_shield():
    new_scene()
    m = bpy.data.materials.new('bub'); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .2
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*srgb('#9fe3ff'), 1); em.inputs['Strength'].default_value = 1.4
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader')
    ramp = nt.nodes.new('ShaderNodeMapRange'); ramp.inputs['From Min'].default_value = .74; ramp.inputs['From Max'].default_value = 1; ramp.inputs['To Max'].default_value = .55
    nt.links.new(lw.outputs['Fresnel'], ramp.inputs['Value']); nt.links.new(ramp.outputs['Result'], mx.inputs['Fac'])
    nt.links.new(tr.outputs['BSDF'], mx.inputs[1]); nt.links.new(em.outputs['Emission'], mx.inputs[2]); nt.links.new(mx.outputs['Shader'], out.inputs['Surface'])
    # nền bong bóng xanh rất nhạt
    fill = nt.nodes.new('ShaderNodeEmission')
    sphere('bubble', (0, 0, 0), (1, 1, 1), m, seg=64, ring=48)
    # điểm sáng phản chiếu cửa sổ
    hl = pm('hl', '#ffffff', .2, Emission_Strength=3)
    hl.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, 1, 1, 1)
    blob('hl', (-0.36, -0.9, 0.45), (0.16, 0.02, 0.07), hl, seg=16, ring=10, rot=(0, -0.7, 0))
    blob('hl2', (0.4, -0.9, -0.5), (0.05, 0.02, 0.05), hl, seg=10, ring=8)
    shoot('shield', (330, 330), (0, 0), 2.2, samples=32)

# ---------------- vật phẩm (bán kính xu = 1 đơn vị Blender, ô 3 x 3) ----------------
def D(pts): return [(x / U, z / U) for x, z in pts]
def star_pts(r_out, r_in, cy=0.0, sy=1.0):
    out = []
    for i in range(10):
        rr = r_in if i % 2 else r_out; a = math.pi / 2 - i * math.pi / 5
        out.append((math.cos(a) * rr, math.sin(a) * rr * sy + cy))
    return out

def make_items():
    PXI = 120
    for k in range(8):
        new_scene()
        gold = pm('gold', '#FFCB2E', .25, Metallic=.85); gold2 = pm('gold2', '#E8A800', .3, Metallic=.85); star = pm('star', '#FFF0A0', .3, Metallic=.6)
        parts = [cyl('coin', (0, 0, 0), 1.0, 0.22, gold, verts=56, rot=(math.radians(90), 0, 0))]
        for sgn in (-1, 1):
            parts.append(cyl('disc', (0, sgn * 0.115, 0), 0.76, 0.04, gold2, verts=56, rot=(math.radians(90), 0, 0)))
            parts.append(poly_solid('star', D(star_pts(.4, .17)), 0.04 / U, star, y0=sgn * 0.14, bevel=0.1))
        par = bpy.data.objects.new('pivot', None); bpy.context.collection.objects.link(par)
        for o in parts: o.parent = par
        par.rotation_euler = (0, 0, k / 8 * math.pi)
        bpy.context.view_layer.update()
        shoot('item_gold_%d' % k, (PXI, PXI), (0, 0), 3.0, outline=(1.4, (0.45, 0.28, 0.0)), samples=40)
    # bình năng lượng
    new_scene()
    glass = pm('glass', '#d9f1ff', .05, Alpha=.2)
    liq = pm('liq', '#27c5ff', .2, Emission_Strength=1.2); liq.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*srgb('#27c5ff'), 1)
    cork = pm('cork', '#B5835A', .8); neck = pm('neck', '#dcecf5', .1, Alpha=.8)
    sphere('flask', (0, 0, -0.18), (0.78, 0.78, 0.78), glass, seg=40, ring=28)
    sphere('liq', (0, 0, -0.25), (0.68, 0.68, 0.66), liq, seg=40, ring=28)
    cyl('neck', (0, 0, 0.62), 0.26, 0.55, neck, verts=24); bpy.ops.object.shade_smooth()
    cyl('cork', (0, 0, 0.98), 0.3, 0.3, cork, verts=24, r2=0.34); bpy.ops.object.shade_smooth()
    bolt = [(0.16, 0.3), (-0.28, -0.32), (-0.04, -0.32), (-0.16, -0.82), (0.3, -0.12), (0.06, -0.12)]
    hlm = pm('bolt', '#ffffff', .3, Emission_Strength=1.5); hlm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, 1, 1, 1)
    poly_solid('bolt', D([(x, z + 0.12) for x, z in bolt]), 0.05 / U, hlm, y0=-0.72, bevel=0.1)
    shoot('item_stamina', (PXI, PXI), (0, 0.04), 3.0, outline=(1.4, (0.05, 0.3, 0.5)), samples=48)
    # khiên
    new_scene()
    blue = pm('blue', '#2f86e0', .35, Metallic=.15); blue2 = pm('blue2', '#7fdbff', .3); goldm = pm('goldrim', '#F2C230', .28, Metallic=.85)
    pts = [(0, 1.0), (0.85, 0.62), (0.85, -0.1)]
    for i in range(1, 14):
        t = i / 14; pts.append(((1 - t) ** 2 * 0.85 + 2 * (1 - t) * t * 0.8, -((1 - t) ** 2 * 0.1 + 2 * (1 - t) * t * 0.7 + t * t * 1.05)))
    pts.append((0, -1.05))
    outer = pts + [(-x, z) for x, z in reversed(pts[1:-1])]
    poly_solid('rim', D(outer), 0.32 / U, goldm, bevel=0.5)
    poly_solid('face', D([(x * .84, z * .84) for x, z in outer]), 0.16 / U, blue, y0=-0.15, bevel=0.3)
    poly_solid('hl', D([(x * .72, z * .72) for x, z in outer if x < 0.0] + [(0, 0.72)]), 0.05 / U, blue2, y0=-0.25, bevel=0.1)
    poly_solid('star', D(star_pts(.42, .17, cy=0.0, sy=1.05)), 0.07 / U, pm('star', '#FFE066', .3, Metallic=.6), y0=-0.3, bevel=0.3)
    shoot('item_shield', (PXI, PXI), (0, 0), 3.0, outline=(1.4, (0.35, 0.25, 0.0)), samples=48)

# ---------------- đại bàng (quay mặt sang trái, 6 khung vỗ cánh) ----------------
def eagle_wing_pts():
    tips = [(3, 41), (9, 38), (14, 32), (18, 25), (20, 17), (18, 9), (13, 3)]   # z dương = lên
    pts = [(0, 0)]
    for i in range(1, 12):
        t = i / 12
        pts.append(((1 - t) ** 3 * 0 + 3 * (1 - t) ** 2 * t * -9 + 3 * (1 - t) * t * t * -9 + t ** 3 * -4,
                    (1 - t) ** 3 * 0 + 3 * (1 - t) ** 2 * t * 10 + 3 * (1 - t) * t * t * 28 + t ** 3 * 42))
    for i, t in enumerate(tips):
        pts.append(t)
        if i < len(tips) - 1:
            pts.append(((t[0] + tips[i + 1][0]) / 2 - 3.2, (t[1] + tips[i + 1][1]) / 2 - 1.5))
    pts.append((6, 0))
    return pts

def eagle_frame(key, k, n=6):
    new_scene()
    flap = math.sin(2 * math.pi * k / n)
    A = flap * 1.1 + 0.7
    brown = pm('brown', '#5A3A22', .75); dark = pm('dark', '#2A180C', .8); wmid = pm('wmid', '#8A6038', .8); wdk = pm('wdk', '#1e1109', .85)
    white = pm('white', '#F6F3EC', .7); yel = pm('yel', '#FFC83A', .4); claw = pm('claw', '#3a2a10', .4); tailm = pm('tail', '#EAE6DA', .7); eyem = pm('eye', '#FFD23F', .3); pup = pm('pup', '#000000', .2)
    # đơn vị thiết kế: x phải, z lên (y canvas đảo dấu)
    blob('body', V(-2, 0), (22 * U, 9 * U, 8.5 * U), brown, seg=32, ring=20)
    blob('chest', V(5, -5), (6 * U, 6 * U, 3.8 * U), wmid, seg=14, ring=10)
    blob('neck', V(-16, 2), (8 * U, 7 * U, 7 * U), white, seg=20, ring=14)
    blob('head', V(-22, 3), (7.5 * U, 7.5 * U, 7.5 * U), white, seg=24, ring=16)
    # mỏ khoằm
    o = cyl('beak', V(-33, 1.2), 3.2 * U, 11 * U, yel, verts=14, rot=(0, math.radians(-90), 0), r2=0.5 * U); bpy.ops.object.shade_smooth()
    blob('hook', V(-37.4, -1.0), (1.6 * U, 1.6 * U, 3.2 * U), yel, seg=10, ring=8, rot=(0, 0.5, 0))
    for sgn in (-1, 1):
        blob('eyeb', V(-24.2, 5.2, sgn * 6.2), (2.4 * U, 1.2 * U, 2.3 * U), eyem, seg=14, ring=10)
        blob('pup', V(-24.8, 5.2, sgn * 7.3), (1.2 * U, 0.5 * U, 1.2 * U), pup, seg=10, ring=8)
        limb('brow', V(-20.5, 9.2, sgn * 6.6), V(-27, 6.6, sgn * 6.6), 0.9 * U, pm('brow', '#8a7756', .8))
    # đuôi trắng
    poly_solid('tail', [(10, 3), (30, 8), (33, 2), (33, -3), (30, -8), (10, -3)], 1.6, tailm, bevel=0.4)
    # chân + móng
    for x0, x1 in ((2, -1), (6, 4)):
        limb('leg', V(x0, -6, 0), V(x1, -13, 0), 1.1 * U, yel)
        for dx, dz in ((-3, -2), (1, -3)):
            limb('claw', V(x1, -13), V(x1 + dx, -13 + dz), 0.6 * U, claw, verts=6)
    # cánh: đa giác lông, xoay quanh gốc cánh
    base = eagle_wing_pts()
    def wing(px, pz, ang, scale, y, mt, mt2, th):
        pts = [(x * scale, z * scale) for x, z in base]
        o = poly_solid('wing', pts, th, mt, bevel=0.5, subsurf=0)
        patch = poly_solid('cov', [(x * scale, z * scale) for x, z in [(0, 0), (-7, 8), (-6, 18), (-3, 22), (8, 20), (11, 8), (5, 0)]], th * 1.15, mt2, bevel=0.4)
        par = bpy.data.objects.new('wp', None); bpy.context.collection.objects.link(par)
        o.parent = par; patch.parent = par
        par.location = V(px, pz, y); par.rotation_euler = (0, ang, 0)
        # canvas rotate dương = ngọn cánh nghiêng về +x ; Blender quay quanh Y dương: z -> x. đồng nhất với canvas
    wing(-3, 4, A - 0.35, 0.85, 4.0, wdk, pm('c1', '#6b4a2c', .85), 2.0)
    wing(-2, 3, A, 1.0, -4.5, brown, wmid, 2.4)
    CW, CH = 90, 70
    shoot(key, (int(CW * 2.5), int(CH * 2.5)), (-1 * U, 15 * U), CW * U, outline=(1.4, (0.1, 0.05, 0.02)), samples=40)

def make_eagle():
    for k in range(6): eagle_frame('eagle_%d' % k, k)

if __name__ == '__main__':
    what = sys.argv[1:] or ['chicken', 'shield', 'items', 'eagle']
    if 'chicken' in what: make_chicken()
    if 'shield' in what: make_shield()
    if 'items' in what: make_items()
    if 'eagle' in what: make_eagle()
