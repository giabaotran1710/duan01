"""Ki và bóng cho Bowling. Ki: 1 ảnh đứng thẳng (khung cao 0.40 m, đáy ki ở mép dưới).
Bóng: 16 khung lăn, khung k = cụm lỗ ngón tay xoay k/16 vòng quanh trục ngang (khớp công thức cũ trong drawBall).
Chạy: python3 bowling_sprites.py <thư mục ra>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
PROF = [[0, .026], [.08, .043], [.24, .061], [.4, .053], [.56, .03], [.66, .024], [.78, .032], [.9, .029], [.97, .016], [1, 0]]
PIN_H = 0.38

def pin():
    reset()
    W = mat('pinW', srgb('#fbf8f1'), .18); R = mat('pinR', srgb('#d8283a'), .22)
    # biên dạng mịn: nội suy Catmull-Rom giữa các điểm PROF
    pts = []
    for i in range(len(PROF) - 1):
        p0, p1 = PROF[max(0, i - 1)], PROF[i]; p2, p3 = PROF[i + 1], PROF[min(len(PROF) - 1, i + 2)]
        for k in range(6):
            t = k / 6
            f = lambda a, b, c, d: 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
            pts.append((f(p0[0], p1[0], p2[0], p3[0]), max(0.0, f(p0[1], p1[1], p2[1], p3[1]))))
    pts.append((1, 0))
    seg = 40; V = []; F = []
    for (h, r) in pts:
        for j in range(seg):
            a = 2 * math.pi * j / seg; V.append((r * math.cos(a), r * math.sin(a), h * PIN_H))
    for i in range(len(pts) - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            F.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new('pin'); me.from_pydata(V, [], F); me.update()
    o = bpy.data.objects.new('pin', me); bpy.context.collection.objects.link(o)
    o.data.materials.append(W); o.data.materials.append(R)
    for p in o.data.polygons:
        z = p.center.z / PIN_H
        if .6 <= z <= .635 or .68 <= z <= .705: p.material_index = 1
        p.use_smooth = True
    setup_sprite((80, 240), 0.40, (0, -3, 0.20), (0, 0, 0.20), samples=48)
    render_to(os.path.join(OUT, 'pin.png'))

def ball():
    reset()
    m = bpy.data.materials.new('marble'); m.use_nodes = True; nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.12
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 3; nz.inputs['Distortion'].default_value = 1.4
    cr = nt.nodes.new('ShaderNodeValToRGB'); E = cr.color_ramp.elements
    E[0].position = 0.3; E[0].color = (*srgb('#170b45'), 1); E[1].position = 0.72; E[1].color = (*srgb('#6a45ee'), 1)
    for pos, col in ((0.47, '#4b2bb0'), (0.5, '#ff4f9a'), (0.53, '#4b2bb0')):
        e = E.new(pos); e.color = (*srgb(col), 1)
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], bsdf.inputs['Base Color'])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1); b = bpy.context.object; b.data.materials.append(m); bpy.ops.object.shade_smooth()
    H = mat('hole', srgb('#06021a'), .7)
    piv = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(piv); b.parent = piv
    # 3 lỗ ngón tay quanh đỉnh (0,0,1): đĩa tối nằm sát mặt bóng
    for (x, y) in ((-0.22, 0.0), (0.22, 0.0), (0.0, -0.34)):
        d = Vector((x, y, 1)).normalized()
        h = sphere('hole', tuple(d * 0.975), (0.11, 0.11, 0.035), H, seg=20, ring=8)
        h.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); h.parent = piv
    setup_sprite((96, 96), 2.04, (0, -6, 0), (0, 0, 0), samples=40)
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.08, 0.05, 0.2, 1)
    for k in range(16):
        piv.rotation_euler = (2 * math.pi * k / 16, 0, 0)
        render_to(os.path.join(OUT, 'ball_%02d.png' % k))

pin(); ball()
print('done')
