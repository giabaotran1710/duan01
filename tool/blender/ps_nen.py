"""Pháp sư phép: cầu đá trước cổng cổ lúc chạng vạng. python3 tool/blender/ps_nen.py <ra.png> <rộng> <cao> <mẫu> <tiêu cự theo chiều dọc>
Trục: x phải, y đi xa, z lên. Pháp sư đứng ở y=0, quái ra từ cổng y=30. Bản dọc 1000 1660 36 62, bản ngang 1920 900 36 62. Máy quay ở (0,-8.5,6.2) nhìn tới (0,9,0.9)."""
import bpy, sys, math, random
from mathutils import Vector
RA, RW, RH, MAU, GOCDOC = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; rd = random.Random(11); S.render.engine = 'CYCLES'; S.cycles.samples = MAU; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.sample_clamp_indirect = 5; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .5
S.render.resolution_x, S.render.resolution_y = RW, RH
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
kho = {}
def vl(h, nham=.85, phat=0, h2=None, co=2):
    k = (h, nham, phat, h2, co)
    if k in kho: return kho[k]
    m = bpy.data.materials.new(h); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = nham
    if phat: b.inputs['Emission Color'].default_value = lin(h); b.inputs['Emission Strength'].default_value = phat
    if h2:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = co; n.inputs['Detail'].default_value = 8; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = lin(h); r.color_ramp.elements[1].color = lin(h2); g = N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'], n.inputs['Vector']); L.new(n.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color']); q = N.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .5; q.inputs['Distance'].default_value = .06; L.new(n.outputs['Fac'], q.inputs['Height']); L.new(q.outputs['Normal'], b.inputs['Normal'])
    if not phat:       # sương xa: càng xa càng ngả màu trời
        ra = N['Material Output']; mx = N.new('ShaderNodeMixShader'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = lin('#c987a6'); em.inputs[1].default_value = .62; cd = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 28; mr.inputs[2].default_value = 190; mr.inputs[4].default_value = .86; pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = .62; L.new(cd.outputs['View Distance'], mr.inputs[0]); L.new(mr.outputs[0], pw.inputs[0]); L.new(pw.outputs[0], mx.inputs[0]); L.new(b.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], ra.inputs['Surface'])
    kho[k] = m; return m
def hop(x, y, z, a, b, c, m, xoay=(0, 0, 0), tron=.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=xoay); o = bpy.context.object; o.scale = (a, b, c); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m)
    w = o.modifiers.new('b', 'BEVEL'); w.width = min(tron, min(a, b, c) * .3); w.segments = 2; return o
def tru(x, y, z, r1, r2, h, m, v=20): bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=h, location=(x, y, z), vertices=v); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(); return o
def cau(x, y, z, r, m, s=(1, 1, 1)): bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=(x, y, z), subdivisions=3); o = bpy.context.object; o.scale = s; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
DA = [vl('#6f6d80', .85, 0, '#8f8b98', 1.5), vl('#625f75', .85, 0, '#83808f', 1.8), vl('#7a7686', .85, 0, '#9a95a0', 1.3)]; TOI = vl('#4a4760', .9, 0, '#66627a', 1.2); REU = vl('#4c6b3c', .95, 0, '#6f8f4e', 3); VANG = vl('#ffb95a', .5, 14)
# mặt cầu lát đá
y = -9.0
while y < 31:
    d = .95 + rd.random() * .35; x = -3.1
    while x < 3.05:
        w = min(.8 + rd.random() * .9, 3.1 - x); w = w if 3.1 - x - w > .45 else 3.1 - x; hop(x + w / 2, y + d / 2, -.12 + rd.uniform(-.025, .025), w - .06, d - .06, .3, DA[rd.randrange(3)], (rd.uniform(-.008, .008), rd.uniform(-.008, .008), 0), .06); x += w
    y += d
hop(0, 11, -.75, 6.5, 41, .9, TOI)
for s in (-1, 1):
    y = -9.0; i = 0
    while y < 30.5:
        hop(s * 3.35, y + .6, .32, .52, 1.14, .62, DA[i % 3], (0, 0, rd.uniform(-.02, .02)), .08)
        if i % 4 == 0:
            hop(s * 3.35, y + .6, .62, .8, .8, 1.35, DA[(i // 4) % 3], tron=.08); hop(s * 3.35, y + .6, 1.36, .98, .98, .16, TOI, tron=.05)
            tru(s * 3.35, y + .6, 1.5, .2, .24, .14, vl('#2a2630', .4)); cau(s * 3.35, y + .6, 1.78, .2, VANG, (1, 1, 1.2)); tru(s * 3.35, y + .6, 2.08, .3, .03, .24, vl('#2a2630', .4), 6)
            for a in range(4): tru(s * 3.35 + .23 * math.cos(a * 1.571 + .78), y + .6 + .23 * math.sin(a * 1.571 + .78), 1.78, .02, .02, .5, vl('#2a2630', .4), 6)
            l = bpy.data.lights.new('l', 'POINT'); l.energy = 95; l.color = (1, .62, .28); l.shadow_soft_size = .2; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = (s * 2.9, y + .6, 1.9)
        if rd.random() < .35: cau(s * (3.1 + rd.random() * .3), y + rd.random(), .62, .16 + rd.random() * .12, REU, (1.2, 1.4, .4))
        y += 1.2; i += 1
# cổng cổ
G = 30.5
for s in (-1, 1):
    for k in range(9): hop(s * 3.9, G, .5 + k * .95, 1.7 + rd.uniform(-.06, .06), 1.9, .93, DA[k % 3], (0, 0, rd.uniform(-.02, .02)), .09)
    hop(s * 3.9, G, 9.25, 2.2, 2.3, .5, TOI); tru(s * 3.9, G, 10.6, 1.25, .05, 2.3, vl('#3b3a6a', .7, 0, '#50508a', 2), 6)
    hop(s * 7.0, G + 1, 2.6, 4.6, 1.4, 6.6, DA[1], tron=.1); 
    for k in range(4): hop(s * (5.6 + k * 1.0), G + 1, 6.3, .6, 1.5, .8, DA[k % 3], tron=.07)
    for k in range(5): cau(s * (3.2 + rd.random() * 3), G - 1, 1 + k * 1.3 + rd.random(), .3 + rd.random() * .25, REU, (1, .5, 1.4))
for i in range(15):
    a = math.pi * (i + .5) / 15; hop(3.35 * math.cos(a), G, 6.1 + 3.35 * math.sin(a), .72, 1.95, 1.05, DA[i % 3], (0, -a + math.pi / 2, 0), .08)
bpy.ops.mesh.primitive_circle_add(radius=2.95, location=(0, G + .35, 6.1), rotation=(math.pi / 2, 0, 0), vertices=64, fill_type='NGON'); PO = vl('#7a4dff', .5, 1.5); bpy.context.object.data.materials.append(PO); hop(0, G + .35, 3.05, 5.9, .02, 6.1, PO, tron=.001)
N, L = PO.node_tree.nodes, PO.node_tree.links; b = N['Principled BSDF']; w = N.new('ShaderNodeTexWave'); w.wave_type = 'RINGS'; w.rings_direction = 'Y'; w.inputs['Scale'].default_value = .22; w.inputs['Distortion'].default_value = 9; w.inputs['Detail'].default_value = 3; w.inputs['Detail Scale'].default_value = .6; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeVectorMath'); mp.operation = 'SUBTRACT'; mp.inputs[1].default_value = (0, G, 5); L.new(g.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], w.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = lin('#2a1470'); e[1].color = lin('#c98cff'); q = e.new(.55); q.color = lin('#6a2fe0'); L.new(w.outputs['Color'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Emission Color']); L.new(r.outputs['Color'], b.inputs['Base Color'])
l = bpy.data.lights.new('p', 'AREA'); l.energy = 2600; l.size = 6; l.color = (.62, .42, 1); o = bpy.data.objects.new('p', l); S.collection.objects.link(o); o.location = (0, G - .6, 4.5); o.rotation_euler = (math.pi / 2 + .25, 0, math.pi); o.rotation_euler = (Vector((0, 8, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
# núi, đảo đá, thông, thác sương
NUI = [vl('#5a6aa0', .95, 0, '#7f8cc4', .3), vl('#6a70a8', .95, 0, '#8a8ec8', .2), vl('#8c7fb4', .95, 0, '#a896c8', .15)]
def nui(x, y, r, h, m):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=0, depth=h, location=(x, y, h / 2 - 16), vertices=32); o = bpy.context.object; s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 5; t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = r * .22; t.noise_depth = 6; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = r * .38; d.texture_coords = 'GLOBAL'; o.data.materials.append(m)
for x, y, r, h, k in [(-34, 62, 20, 34, 0), (36, 66, 22, 38, 0), (-15, 95, 24, 48, 1), (22, 105, 26, 56, 1), (-52, 110, 32, 58, 1), (60, 115, 32, 60, 1), (0, 160, 40, 84, 2), (-60, 170, 44, 80, 2), (66, 170, 44, 86, 2)]: nui(x, y, r, h, NUI[k])
VACH = vl('#7a7290', .95, 0, '#a59ab0', .5)
for x, y, r, h in [(-9.5, 10, 3.2, 14), (10.5, 15, 3.6, 15.5), (-12.5, 24, 4.5, 17), (13, 28, 4.5, 18), (-9, 0, 2.4, 10.5), (9.2, 3, 2.3, 11)]:
    bpy.ops.mesh.primitive_cone_add(radius1=r * .55, radius2=r, depth=h, location=(x, y, -14 + h / 2), vertices=20); o = bpy.context.object; s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 3; t = bpy.data.textures.new('n', 'VORONOI'); t.noise_scale = 1.6; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .9; d.texture_coords = 'GLOBAL'; o.data.materials.append(VACH); tz = -14 + h; cau(x, y, tz, r * .98, REU, (1, 1, .16))
    for _ in range(int(r * 2.2)):
        a, q = rd.random() * 6.28, rd.random() * r * .7; k = .7 + rd.random() * .7; px, py = x + math.cos(a) * q, y + math.sin(a) * q
        tru(px, py, tz + .5 * k, .1 * k, .08 * k, 1 * k, vl('#4a3226', .9), 8)
        for j in range(4): tru(px, py, tz + (1.0 + j * .62) * k, (.85 - j * .18) * k, .03, 1.05 * k, vl('#28584e', .95, 0, '#3b7a5e', 4), 12)
# biển sương
for z, a_ in [(-9, .9), (-11.5, 1)]:
    bpy.ops.mesh.primitive_plane_add(size=500, location=(0, 120, z)); o = bpy.context.object; m = bpy.data.materials.new('s'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = lin('#e8a9b4'); b.inputs['Roughness'].default_value = 1; b.inputs['Emission Color'].default_value = lin('#d98fa8'); b.inputs['Emission Strength'].default_value = .32; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .07; n.inputs['Detail'].default_value = 6; g = N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'], n.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .32; r.inputs[2].default_value = .62; r.inputs[4].default_value = a_; L.new(n.outputs['Fac'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Alpha']); o.data.materials.append(m)
# trời
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; N, L = W.node_tree.nodes, W.node_tree.links; bg = N['Background']; g = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); L.new(g.outputs['Generated'], s.inputs[0]); L.new(s.outputs['Z'], r.inputs['Fac']); L.new(r.outputs['Color'], bg.inputs['Color']); e = r.color_ramp.elements; e[0].position = 0; e[0].color = lin('#ffb27a'); e[1].position = .75; e[1].color = lin('#1c2a5e')
for p, h in ((.10, '#f58a86'), (.22, '#b06aa8'), (.42, '#4d4f9c')): q = e.new(p); q.color = lin(h)
bg.inputs['Strength'].default_value = .85
su = bpy.data.lights.new('su', 'SUN'); su.energy = 2.4; su.angle = .06; su.color = (1, .62, .45); o = bpy.data.objects.new('su', su); S.collection.objects.link(o); o.rotation_euler = (Vector((.75, -.55, -.42))).to_track_quat('-Z', 'Y').to_euler()
f = bpy.data.lights.new('f', 'AREA'); f.energy = 900; f.size = 8; f.color = (.6, .72, 1); o = bpy.data.objects.new('f', f); S.collection.objects.link(o); o.location = (-4, -10, 12); o.rotation_euler = (Vector((0, 6, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(GOCDOC); c.clip_end = 600; cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam; cam.location = (0, -8.5, 6.2); cam.rotation_euler = (Vector((0, 9, .9)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
S.render.filepath = RA; bpy.ops.render.render(write_still=True)
