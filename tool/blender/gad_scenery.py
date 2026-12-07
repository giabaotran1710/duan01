"""Gà năng động: cây lá rộng, cây dừa, bụi cây, mây. Chạy: python3 gad_scenery.py [trees palms bushes clouds]"""
from gad_common import *
import random

def leaf_mat(name, dark, mid, light, z0, z1, scale=9, bump=.9):
    """Lá: màu theo độ cao (world z) + nhiễu để có đốm lá."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo.outputs['Position'], sep.inputs[0])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = z0; mr.inputs['From Max'].default_value = z1
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 5
    nt.links.new(geo.outputs['Position'], nz.inputs['Vector'])
    add = nt.nodes.new('ShaderNodeMath'); add.operation = 'ADD'
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = .35
    nt.links.new(nz.outputs['Fac'], mul.inputs[0]); nt.links.new(mr.outputs['Result'], add.inputs[0]); nt.links.new(mul.outputs['Value'], add.inputs[1])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'LINEAR'
    cr.color_ramp.elements[0].position = .15; cr.color_ramp.elements[0].color = (*srgb(dark), 1)
    e = cr.color_ramp.elements.new(.55); e.color = (*srgb(mid), 1)
    cr.color_ramp.elements[2].position = 1.0; cr.color_ramp.elements[2].color = (*srgb(light), 1)
    cl = nt.nodes.new('ShaderNodeMath'); cl.operation = 'SUBTRACT'; cl.inputs[1].default_value = .1
    nt.links.new(add.outputs['Value'], cl.inputs[0]); nt.links.new(cl.outputs['Value'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
    nz2 = nt.nodes.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = scale * 4; nt.links.new(geo.outputs['Position'], nz2.inputs['Vector'])
    nt.links.new(nz2.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .85
    m['rgb'] = list(srgb(mid)); return m

def trunk_mat(): return tex_mat('bark', '#4A2C15', '#8A5A30', scale=18, rough=.9, bump=.8, stretch=(2, 2, .35), detail=5)

# ------------------------------------------------------------------ cây lá rộng 150 x 235
def broadleaf(v):
    new_scene(); random.seed(100 + v)
    bark = trunk_mat()
    base_z, trunkH = 0, 103.0
    # thân: nón cụt + chân loe
    o = cyl('trunk', V(75, trunkH / 2 - 2), 6.5 * U, (trunkH + 4) * U, bark, verts=20, r2=3.0 * U); o.rotation_euler = (0, 0, 0)
    o.data.transform(Matrix.Scale(1, 4)); 
    bpy.ops.object.shade_smooth()
    cone = cyl('flare', V(75, 6), 13 * U, 14 * U, bark, verts=20, r2=6.5 * U); bpy.ops.object.shade_smooth()
    ccx, ccz, rx, rz = 75, 235 * (1 - 0.36), 55.0, 63.0
    for (dx, a) in ((-30, -.15), (30, -.1), (-12, -.32), (14, -.3)):
        limb('br', V(75, trunkH * .92), V(75 + dx, ccz + rz * a * 2 - 4), 2.0 * U, bark, verts=8, r2=1.4 * U)
    pal = [('#1f5a28', '#3f9a3a', '#9fdc58'), ('#235a2c', '#46a043', '#b2e060'), ('#1c5326', '#388f38', '#8fd04e')][v % 3]
    foliage = leaf_mat('fol%d' % v, pal[0], pal[1], pal[2], (ccz - rz) * U, (ccz + rz * 1.05) * U)
    for i in range(52):
        t = random.random() * math.tau; r = math.sqrt(random.random()) * 0.82
        x = ccx + math.cos(t) * rx * r; z = ccz + math.sin(t) * rz * r * 0.88
        rad = random.uniform(10, 17) * (1.0 - 0.15 * r)
        sphere('lf', V(x, z, random.uniform(-14, 8)), (rad * U, rad * U * 0.85, rad * U), foliage, seg=14, ring=10)
    for i in range(22):   # viền ngoài
        t = i / 22 * math.tau + random.uniform(-.1, .1)
        sphere('lf2', V(ccx + math.cos(t) * rx * .92, ccz + math.sin(t) * rz * .8, random.uniform(-6, 4)), (random.uniform(9, 13) * U,) * 3, foliage, seg=12, ring=8)
    shoot('tree_%d' % v, (360, 564), (75 * U, 117.5 * U), 23.5, samples=40, soften=0.6)

# ------------------------------------------------------------------ cây dừa 130 x 250
def palm(v):
    new_scene(); random.seed(300 + v)
    bx, topX, topZ, c1x, c1z = 54.6, 78.0, 250 * (1 - .24), 46.6, 100.0
    def pt(t): return ((1 - t) ** 2 * bx + 2 * (1 - t) * t * c1x + t * t * topX, (1 - t) ** 2 * 3 + 2 * (1 - t) * t * c1z + t * t * topZ)
    bark = tex_mat('pbark', '#6B5A48', '#A69078', scale=20, rough=.9, bump=.7, stretch=(1, 1, .3), detail=3)
    ring = pm('ring', '#54463a', .9)
    N = 36
    for i in range(N):
        p, q = pt(i / N), pt((i + 1) / N)
        w = 5.5 - 2.5 * (i / N)
        limb('tr', V(*p), V(*q), w * U, bark if i % 3 else ring, verts=12, r2=(5.5 - 2.5 * ((i + 1) / N)) * U)
    gl = [(leaf_mat('fr%d_%d' % (v, k), '#1f6b2a', '#3d8f33', '#79c24a', (topZ - 30) * U, (topZ + 40) * U, scale=6, bump=.3)) for k in range(2)]
    rib = pm('rib', '#2d5a24', .7)
    K = 9
    for k in range(K):
        ang = -math.pi + (k + .5) * math.pi / K + random.uniform(-.1, .1)
        L = 42 + random.uniform(0, 14)
        ex = topX + math.cos(ang) * L; ez = topZ - (math.sin(ang) * L + 16 * abs(math.cos(ang)))
        cx2 = topX + math.cos(ang) * L * .55; cz2 = topZ - (math.sin(ang) * L * .55 - 14)
        M = 18
        pts = []
        for i in range(M + 1):
            t = i / M
            pts.append(((1 - t) ** 2 * topX + 2 * (1 - t) * t * cx2 + t * t * ex, (1 - t) ** 2 * topZ + 2 * (1 - t) * t * cz2 + t * t * ez))
        left, right = [], []
        for i, (x, z) in enumerate(pts):
            if i < M: tx, tz = pts[i + 1][0] - x, pts[i + 1][1] - z
            else: tx, tz = x - pts[i - 1][0], z - pts[i - 1][1]
            ln = math.hypot(tx, tz) or 1; nx, nz = -tz / ln, tx / ln
            t = i / M; wid = (13.0 * math.sin(math.pi * min(1, t * 1.1) ** .8) + 1.5) * (1.0 if i % 2 else .78)
            left.append((x + nx * wid, z + nz * wid * 0.9)); right.append((x - nx * wid, z - nz * wid * 0.9))
        bm = bmesh.new()
        for side, mt in ((left, 0), (right, 1)):
            vs = [bm.verts.new((x * U, (-3 if mt else 3) * U * 0 - 0.0 + (0.12 if mt else -0.12), z * U)) for x, z in side]
            rv = [bm.verts.new((x * U, 0.0, z * U)) for x, z in pts]
            for i in range(M):
                bm.faces.new((rv[i], rv[i + 1], vs[i + 1], vs[i]) if mt else (vs[i], vs[i + 1], rv[i + 1], rv[i]))
        me = bpy.data.meshes.new('frond'); bm.to_mesh(me); bm.free()
        fo = bpy.data.objects.new('frond', me); bpy.context.collection.objects.link(fo); me.materials.append(gl[k % 2])
        bpy.context.view_layer.objects.active = fo; fo.select_set(True); bpy.ops.object.shade_smooth()
        limb('rib', V(topX, topZ), V(*pts[-1]), .55 * U, rib, verts=5, r2=.2 * U) if False else None
    for c in ((-3, -5), (2, -7), (5, -3)):
        sphere('nut', V(topX + c[0], topZ + c[1], 3), (3.4 * U, 3.4 * U, 3.4 * U), pm('nut', '#5A3E22', .6), seg=12, ring=8)
    shoot('palm_%d' % v, (312, 600), (65 * U, 125 * U), 25.0, samples=40, soften=0.5)

# ------------------------------------------------------------------ bụi cây 80 x 52 (có chấm hoa)
def bush(v):
    new_scene(); random.seed(500 + v)
    foliage = leaf_mat('bf%d' % v, '#1f5a28', '#3f9a3a', '#9fdc58', 0, 3.0, scale=14, bump=.7)
    for i in range(24):
        t = random.random() * math.tau; r = math.sqrt(random.random()) * .85
        x = 40 + math.cos(t) * 33 * r; z = 19 + math.sin(t) * 13 * r
        rad = random.uniform(10, 15)
        sphere('lf', V(x, max(rad * .8, z), random.uniform(-4, 4)), (rad * U, rad * U * .85, rad * U), foliage, seg=14, ring=10)
    for i in range(10):
        cols = ['#FFFFFF', '#FFD93D', '#FF7C8A']
        sphere('fl', V(40 + random.uniform(-26, 26), random.uniform(10, 28), -10), (1.3 * U, .7 * U, 1.3 * U), pm('fc%d' % i, cols[i % 3], .5), seg=8, ring=6)
    shoot('bush_%d' % v, (240, 156), (40 * U, 26 * U), 8.0, samples=32, soften=0.5)

# ------------------------------------------------------------------ mây 220 x 100
def cloud(v):
    new_scene(); random.seed(700 + v)
    wh = pm('cw', '#FFFFFF', .95)
    lobes = [0.2 + random.random() * .1, .5 + random.random() * .1, .75 + random.random() * .08]
    def env(f): return max(0.16, max(1 - abs(f - c) * 3.2 for c in lobes))
    for i in range(34):
        f = .14 + random.random() * .72
        h = 100; base = h * .78
        top = base - env(f) * h * .46
        z = 100 - (top + (base - top) * random.random() ** .7)
        r = h * (.1 + random.random() * .08) * (.8 + env(f) * .5) * 1.25
        sphere('c', V(220 * f, z), (r * U, r * U * .9, r * U), wh, seg=16, ring=12)
    for i in range(7):   # đáy phẳng, mờ xanh
        sphere('cb', V(220 * (.2 + i * .1), 100 - 80), (14 * U, 9 * U, 14 * U), pm('cbl%d' % i, '#D6E3F2', .95), seg=12, ring=8)
    shoot('cloud_%d' % v, (440, 200), (110 * U, 50 * U), 22.0, samples=24, soften=1.4, light=1.15)

if __name__ == '__main__':
    what = sys.argv[1:] or ['trees', 'palms', 'bushes', 'clouds']
    if 'trees' in what: [broadleaf(v) for v in range(3)]
    if 'palms' in what: [palm(v) for v in range(2)]
    if 'bushes' in what: [bush(v) for v in range(3)]
    if 'clouds' in what: [cloud(v) for v in range(4)]
