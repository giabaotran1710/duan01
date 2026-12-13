# Bida: dựng phòng + bàn đúng toạ độ game (VW 1600 x VH 900, 1 đơn vị game = 0.01 m) rồi chụp thẳng từ trên xuống.
# Chạy: python3 tool/blender/bida_table.py  ->  game/game-bida/table.webp, game/game-bida/ballshade.webp
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
from lib import *
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'game', 'game-bida')
TMP = '/tmp/bida_r'; os.makedirs(TMP, exist_ok=True)
VW, VH = 1600, 900
TX, TY, TW, TH = 130, 106, 1340, 688
NOSE = 17

def P(gx, gy): return ((gx - VW / 2) / 100, (VH / 2 - gy) / 100)

def rrect(x, y, w, h, r, seg=10):
    pts = []
    for cx, cy, a0 in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append(P(cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def slab(name, outer, inner, z0, z1, m, bevel=0):
    bm = bmesh.new()
    def loop(pts, z): return [bm.verts.new((p[0], p[1], z)) for p in pts]
    if inner is None:
        top = loop(outer, z1); bm.faces.new(top)
        bot = loop(outer, z0); bm.faces.new(list(reversed(bot)))
        n = len(outer)
        for i in range(n): bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i]))
    else:
        assert len(outer) == len(inner)
        n = len(outer)
        ot, ob, it, ib = loop(outer, z1), loop(outer, z0), loop(inner, z1), loop(inner, z0)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((it[i], it[j], ot[j], ot[i]))
            bm.faces.new((ob[i], ob[j], ib[j], ib[i]))
            bm.faces.new((ob[i], ot[i], ot[j], ob[j])[::-1])
            bm.faces.new((ib[i], ib[j], it[j], it[i])[::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 4; md.limit_method = 'ANGLE'
    return o

def nodes_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']

def wood_mat(name, c1, c2, scale=(1, 30, 1), rough=.35, coat=.4, axis='X'):
    m, nt, b = nodes_mat(name)
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = scale
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = axis; wv.inputs['Scale'].default_value = 2.2
    wv.inputs['Distortion'].default_value = 2.5; wv.inputs['Detail'].default_value = 3
    nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6
    nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'FLOAT'; mx.inputs['Factor'].default_value = .35
    nt.links.new(wv.outputs['Fac'], mx.inputs['A']); nt.links.new(nz.outputs['Fac'], mx.inputs['B'])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (*srgb(c1), 1); cr.color_ramp.elements[1].color = (*srgb(c2), 1)
    nt.links.new(mx.outputs['Result'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .15
    return m

def build_table():
    reset()
    sc = bpy.context.scene
    # sàn: chỉ hứng bóng bàn (nền trong suốt), sàn gỗ vẫn do game vẽ để khớp nền trang
    fl = slab('floor', rrect(-200, -200, VW + 400, VH + 400, 1, 1), None, -0.02, 0, mat('gap', (.2, .2, .2), .9))
    fl.is_shadow_catcher = True
    # bàn: chân đế tối (vùng bóng cũ), khung gỗ, mặt nỉ
    slab('base', rrect(TX - 68, TY - 68, TW + 136, TH + 136, 58, 12), None, 0.012, 0.78, mat('base', srgb('#24120a'), .6))
    rail = wood_mat('rail', '#4a230c', '#7a3f18', scale=(.6, 5, 1), rough=.3, coat=.6, axis='Y')
    ro = slab('rail', rrect(TX - 52, TY - 52, TW + 104, TH + 104, 44, 12), rrect(TX, TY, TW, TH, 24, 12), 0.76, 0.86, rail, bevel=.03)
    ro.data.materials.append(wood_mat('rail2', '#4a230c', '#7a3f18', scale=(5, .6, 1), rough=.3, coat=.6, axis='X'))
    lx = (TW / 2 - 10) / 100
    for f in ro.data.polygons:
        if abs(f.center.x) > lx and abs(f.center.y) < (TH / 2 + 20) / 100: f.material_index = 1
    fm, nt, b = nodes_mat('felt')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; nz.inputs['Detail'].default_value = 4
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (*srgb('#0b5c2c'), 1); cr.color_ramp.elements[1].color = (*srgb('#137540'), 1)
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = .1; b.inputs['Sheen Weight'].default_value = .25
    slab('felt', rrect(TX - 4, TY - 4, TW + 8, TH + 8, 26, 12), None, 0.70, 0.80, fm)
    # kim cương xà cừ
    pm, nt, b = nodes_mat('pearl')
    b.inputs['Base Color'].default_value = (*srgb('#f4ead2'), 1); b.inputs['Roughness'].default_value = .18
    b.inputs['Coat Weight'].default_value = 1; b.inputs['Thin Film Thickness'].default_value = 380
    playL, playW = TW - 2 * NOSE, TH - 2 * NOSE
    spots = []
    for i in range(1, 8):
        x = TX + NOSE + playL * i / 8; spots += [(x, TY - 27), (x, TY + TH + 27)]
    for i in range(1, 4):
        y = TY + NOSE + playW * i / 4; spots += [(TX - 27, y), (TX + TW + 27, y)]
    for gx, gy in spots:
        d = [(gx, gy - 8), (gx + 8, gy), (gx, gy + 8), (gx - 8, gy)]
        slab('dia', [P(*q) for q in d], None, 0.85, 0.863, pm, bevel=.003)
    # đèn treo trên giữa bàn + ánh phòng rất tối
    cx, cy = P(VW / 2, VH * 0.46)
    bpy.ops.object.light_add(type='AREA', location=(cx, cy, 3.4)); l = bpy.context.object
    l.data.shape = 'RECTANGLE'; l.data.size = 5.0; l.data.size_y = 2.2; l.data.energy = 700; l.data.color = (1, .88, .7)
    bpy.ops.object.light_add(type='POINT', location=(cx, cy, 6)); l2 = bpy.context.object; l2.data.energy = 2600; l2.data.shadow_soft_size = 2
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.06, .05, .04, 1)
    bpy.ops.object.camera_add(location=(0, 0, 20)); c = bpy.context.object; c.data.type = 'ORTHO'; c.data.ortho_scale = VW / 100
    sc.camera = c
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('SAMPLES', 96)); sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = 2400, 1350
    sc.render.resolution_percentage = int(os.environ.get('PCT', 100))
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.9
    sc.render.film_transparent = True
    render_to(TMP + '/table.png')
    # bóng bàn chỉ giữ một dải mềm quanh mép, không phủ tối cả sàn
    import numpy as np
    from PIL import ImageDraw, ImageFilter
    im = Image.open(TMP + '/table.png').convert('RGBA'); W, H = im.size; k = W / VW
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).rounded_rectangle([(TX - 68) * k, (TY - 68) * k, (TX + TW + 68) * k, (TY + TH + 68) * k], radius=58 * k, fill=255)
    soft = np.asarray(m.filter(ImageFilter.GaussianBlur(22 * k))).astype(float) / 255
    hard = np.asarray(m).astype(float) / 255
    arr = np.asarray(im).astype(float)
    arr[..., 3] *= np.maximum(hard, np.clip(soft * 1.6, 0, 1) * .85)
    Image.fromarray(arr.round().astype('uint8'), 'RGBA').save(os.path.join(OUT, 'table.webp'), quality=85, method=6)

def build_ball():
    # Lớp phủ ánh sáng cho bi (không phụ thuộc màu, mặt số): S = độ sáng khuếch tán, H = phản chiếu đèn
    # Ghép thành ảnh RGBA để dán đè kiểu source-over: a = 1 - S(1 - H), màu = H / a
    #  -> kết quả = màu bi * S(1 - H) + H
    import numpy as np
    N = 160; half = (21 + 2) / 21
    def shot(name, diffuse):
        reset(); sc = bpy.context.scene
        m, nt, b = nodes_mat('m')
        if diffuse:
            b.inputs['Base Color'].default_value = (1, 1, 1, 1); b.inputs['Roughness'].default_value = 1
            b.inputs['Specular IOR Level'].default_value = 0
        else:
            b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = .12
            b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .03
        sphere('ball', (0, 0, 0), (1, 1, 1), m, seg=96, ring=64)
        bpy.ops.object.light_add(type='AREA', location=(-2.2, 2.4, 4.2)); l = bpy.context.object
        l.data.shape = 'RECTANGLE'; l.data.size = 2.2; l.data.size_y = .8; l.data.energy = 900 if diffuse else 260
        l.rotation_euler = (Vector((0, 0, 0)) - l.location).to_track_quat('-Z', 'Y').to_euler()
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
        w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .42, .36, 1) if diffuse else (.05, .06, .05, 1)
        bpy.ops.object.camera_add(location=(0, 0, 10)); c = bpy.context.object; c.data.type = 'ORTHO'; c.data.ortho_scale = 2 * half
        sc.camera = c
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 128; sc.cycles.use_denoising = True
        sc.render.resolution_x = sc.render.resolution_y = N; sc.render.film_transparent = True
        sc.view_settings.view_transform = 'Standard'
        render_to(TMP + '/' + name + '.png')
        return np.asarray(Image.open(TMP + '/' + name + '.png').convert('RGBA')).astype(float) / 255
    D = shot('diff', True); G = shot('spec', False)
    S = np.clip(D[..., 0], 0, 1); H = np.clip(G[..., :3].max(-1), 0, 1); cov = D[..., 3]
    S = np.clip(S / np.percentile(S[cov > .99], 99.5), 0, 1) * .92 + .08 * (S > 0)  # đỉnh sáng = màu gốc
    a = (1 - S * (1 - H)) * cov
    col = np.where(a[..., None] > 1e-4, (G[..., :3] / np.maximum(a, 1e-4)[..., None]).clip(0, 1), 0)
    out = np.dstack([col, a]); Image.fromarray((out * 255).round().astype('uint8'), 'RGBA').save(os.path.join(OUT, 'ballshade.webp'), lossless=True, quality=100)

if __name__ == '__main__':
    what = sys.argv[1:] or ['table', 'ball']
    if 'table' in what: build_table()
    if 'ball' in what: build_ball()
