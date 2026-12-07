import bpy, bmesh, math, json
from mathutils import Vector, Matrix
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, rgb, rough=.5, emit=0):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*rgb,1); b.inputs['Roughness'].default_value=rough
    if emit: b.inputs['Emission Color'].default_value=(*rgb,1); b.inputs['Emission Strength'].default_value=emit
    m['rgb']=list(rgb); return m
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x+0.055)/1.055)**2.4 if x>0.04045 else x/12.92 for x in c)
def sphere(name, loc, scale, m, seg=20, ring=14, rot=(0,0,0), smooth=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.scale=scale; o.data.materials.append(m)
    if smooth: bpy.ops.object.shade_smooth()
    return o
def cyl(name, loc, r, depth, m, verts=16, rot=(0,0,0), r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.data.materials.append(m); return o
def cube(name, loc, scale, m, rot=(0,0,0), bevel=0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o=bpy.context.object; o.name=name; o.scale=scale; o.data.materials.append(m)
    if bevel:
        bpy.ops.object.transform_apply(scale=True)
        md=o.modifiers.new('b','BEVEL'); md.width=bevel; md.segments=3
    return o
def apply_all():
    for o in list(bpy.context.scene.objects):
        if o.type!='MESH': continue
        bpy.context.view_layer.objects.active=o; o.select_set(True)
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        o.select_set(False)
def export_js(path, var, objs=None, ndig=3):
    """Xuất lưới tam giác có màu theo vật liệu, toạ độ đổi sang Y-up của three.js: (x, z, -y)."""
    apply_all()
    dg=bpy.context.evaluated_depsgraph_get()
    P=[];C=[];N=[];I=[]
    objs=objs or [o for o in bpy.context.scene.objects if o.type=='MESH']
    for o in objs:
        me=o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles()
        mw=o.matrix_world; nm=mw.to_3x3().inverted().transposed()
        cols=[list(ms['rgb']) if ms and 'rgb' in ms else [1,1,1] for ms in me.materials] or [[1,1,1]]
        for t in me.loop_triangles:
            col=cols[t.material_index] if t.material_index<len(cols) else cols[0]
            for li in t.loops:
                lp=me.loops[li]; v=mw@me.vertices[lp.vertex_index].co
                n=(nm@(lp.normal if t.use_smooth else t.normal)).normalized()
                P+= [round(v.x,ndig), round(v.z,ndig), round(-v.y,ndig)]
                N+= [round(n.x,2), round(n.z,2), round(-n.y,2)]
                C+= [round(c,3) for c in col]
        o.evaluated_get(dg).to_mesh_clear()
    # gộp đỉnh trùng
    key={}; P2=[];N2=[];C2=[]
    for i in range(len(P)//3):
        k=tuple(P[i*3:i*3+3]+N[i*3:i*3+3]+C[i*3:i*3+3])
        if k not in key: key[k]=len(P2)//3; P2+=P[i*3:i*3+3]; N2+=N[i*3:i*3+3]; C2+=C[i*3:i*3+3]
        I.append(key[k])
    return {'p':P2,'n':N2,'c':C2,'i':I}
def render_preview(path, cam_loc, target=(0,0,0), size=(512,512), lens=50, bg=None, samples=32):
    sc=bpy.context.scene
    bpy.ops.object.light_add(type='SUN', location=(4,-4,8)); l=bpy.context.object; l.data.energy=3.5; l.rotation_euler=(math.radians(40),math.radians(15),math.radians(30))
    bpy.ops.object.light_add(type='AREA', location=(-4,-3,4)); a=bpy.context.object; a.data.energy=250; a.data.size=5
    a.rotation_euler=(Vector(target)-a.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=cam_loc); c=bpy.context.object; c.data.lens=lens
    c.rotation_euler=(Vector(target)-Vector(cam_loc)).to_track_quat('-Z','Y').to_euler(); sc.camera=c
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*(bg or (0.05,0.07,0.1)),1); w.node_tree.nodes['Background'].inputs[1].default_value=0.6
    sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.device='CPU'; sc.cycles.use_denoising=True
    sc.render.resolution_x,sc.render.resolution_y=size; sc.render.film_transparent = bg is None
    sc.render.filepath=path; bpy.ops.render.render(write_still=True)

def setup_sprite(size, ortho_scale, cam_loc, target, outline=None, samples=32):
    """Camera trực giao, nền trong suốt, đèn mềm; outline=(độ dày px, màu RGB) bật nét viền Freestyle."""
    sc = bpy.context.scene
    bpy.ops.object.light_add(type='SUN', location=(4, -4, 8)); l = bpy.context.object; l.data.energy = 3.2
    l.rotation_euler = (math.radians(35), math.radians(20), math.radians(25)); l.data.angle = math.radians(20)
    bpy.ops.object.light_add(type='AREA', location=(-3, -4, 3)); a = bpy.context.object; a.data.energy = 180; a.data.size = 6
    a.rotation_euler = (Vector(target) - a.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.camera_add(location=cam_loc); c = bpy.context.object; c.data.type = 'ORTHO'; c.data.ortho_scale = ortho_scale
    c.rotation_euler = (Vector(target) - Vector(cam_loc)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.9, 0.95, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.7
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = size; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'
    if outline:
        sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = outline[0]
        ls = sc.view_layers[0].freestyle_settings.linesets[0] if sc.view_layers[0].freestyle_settings.linesets else sc.view_layers[0].freestyle_settings.linesets.new('L')
        ls.select_by_visibility = True; ls.select_silhouette = True; ls.select_border = True; ls.select_crease = False
        if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('LS')
        ls.linestyle.color = outline[1]; ls.linestyle.thickness = outline[0]
    return c

def render_to(path):
    sc = bpy.context.scene; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    bpy.ops.render.render(write_still=True)

def clear_meshes():
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH': bpy.data.objects.remove(o, do_unlink=True)
