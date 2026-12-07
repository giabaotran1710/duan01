"""Hàm dùng chung cho các sprite Gà năng động. Đơn vị Blender: 1 = 10 đơn vị thiết kế của game (canvas)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import numpy as np
from PIL import Image

TMP = os.environ.get('GAD_TMP', '/tmp/gad'); os.makedirs(TMP, exist_ok=True)
U = 0.1  # 1 đơn vị thiết kế = 0.1 đơn vị Blender

def V(x, z, y=0.0): return (x * U, y * U, z * U)

def limb(name, p0, p1, r, m, verts=10, r2=None):
    """Hình trụ nối hai điểm (toạ độ Blender)."""
    a, b = Vector(p0), Vector(p1); d = b - a; L = d.length
    o = cyl(name, tuple((a + b) / 2), r, L, m, verts=verts, r2=r2)
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    bpy.ops.object.shade_smooth()
    return o

def blob(name, loc, rad, m, seg=20, ring=14, rot=(0, 0, 0)):
    """Elip: rad là bán trục (x,y,z) theo toạ độ Blender."""
    return sphere(name, loc, rad, m, seg=seg, ring=ring, rot=rot)

def poly_solid(name, pts2d, thick, m, y0=0.0, bevel=0.0, subsurf=0):
    """Đa giác phẳng (x, z) đùn dày theo trục Y, trung tâm quanh y0."""
    bm = bmesh.new()
    top = [bm.verts.new((x * U, y0 - thick * U / 2, z * U)) for x, z in pts2d]
    bot = [bm.verts.new((x * U, y0 + thick * U / 2, z * U)) for x, z in pts2d]
    n = len(pts2d)
    bm.faces.new(top); bm.faces.new(list(reversed(bot)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((top[i], top[j], bot[j], bot[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel * U; md.segments = 3
    if subsurf:
        md = o.modifiers.new('s', 'SUBSURF'); md.levels = subsurf; md.render_levels = subsurf
    bpy.ops.object.shade_smooth()
    return o

def tex_mat(name, c1, c2, scale=8, rough=.6, kind='noise', bump=.0, detail=4, stretch=(1, 1, 1), **kw):
    """Vật liệu 2 màu theo noise/voronoi (toạ độ đối tượng), tuỳ chọn bump."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    t = nt.nodes.new('ShaderNodeTexNoise' if kind == 'noise' else 'ShaderNodeTexVoronoi')
    t.inputs['Scale'].default_value = scale
    if kind == 'noise': t.inputs['Detail'].default_value = detail
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (*srgb(c1), 1); cr.color_ramp.elements[1].color = (*srgb(c2), 1)
    nt.links.new(t.outputs['Fac' if kind == 'noise' else 'Distance'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    if bump:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        nt.links.new(t.outputs['Fac' if kind == 'noise' else 'Distance'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    m['rgb'] = list(srgb(c1))
    return m

def pm(name, hexc, rough=.55, **kw):
    m = mat(name, srgb(hexc), rough)
    b = m.node_tree.nodes['Principled BSDF']
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m

def shoot(key, size, center, span, outline=None, samples=48, cam_dir=(0, -10, 0), light=1.0, soften=0, flat=False):
    """Chụp cảnh hiện tại: size=(w,h) px; center=(x,z) toạ độ Blender; span=cạnh dài (đơn vị Blender)."""
    cx, cz = center
    sc = bpy.context.scene
    for o in list(sc.objects):
        if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o, do_unlink=True)
    setup_sprite(size, span, (cx + cam_dir[0], cam_dir[1], cz + cam_dir[2]), (cx, 0, cz), outline=outline, samples=samples)
    sc.render.use_freestyle = bool(outline)
    if flat:
        for o in list(sc.objects):
            if o.type == 'LIGHT' and o.data.type == 'AREA': bpy.data.objects.remove(o, do_unlink=True)
        for o in sc.objects:
            if o.type == 'LIGHT': o.data.energy = 1.4
        sc.world.node_tree.nodes['Background'].inputs[1].default_value = 1.15
        light = 1.0
    for o in sc.objects:
        if o.type == 'LIGHT': o.data.energy *= light
    path = os.path.join(TMP, key + '.png')
    render_to(path)
    if soften:
        from PIL import ImageFilter
        im = Image.open(path).convert('RGBA'); a = im.getchannel('A').filter(ImageFilter.GaussianBlur(soften)); im.putalpha(a); im.save(path)
    return path

def new_scene():
    reset()
    bpy.context.scene.render.film_transparent = True
