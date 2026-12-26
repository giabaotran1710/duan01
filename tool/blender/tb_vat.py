# Dựng đá phủ tuyết, thông, cờ và người trượt băng cho game Trượt băng.  python3 tb_vat.py <thư mục ra> [đá|thong|co|nguoi ...]
import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector, Matrix, noise
from skimage import measure
RA=sys.argv[1]; VIEC=sys.argv[2:] or ['da','thong','co','nguoi']; os.makedirs(RA,exist_ok=True)
CAO=46 # góc nhìn xuống (độ)
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x+0.055)/1.055)**2.4 if x>0.04045 else x/12.92 for x in c)
def moi():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    d=bpy.data.lights.new('nang','SUN'); d.energy=3.1; d.angle=math.radians(4); d.color=(1,.93,.82)
    o=bpy.data.objects.new('nang',d); sc.collection.objects.link(o)
    # nắng từ trên-trái màn hình, hơi thấp; bóng ngả xuống phải
    o.rotation_euler=Vector((.62,-.36,-.95)).to_track_quat('-Z','Y').to_euler()
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.42,.62,.95,1); bg.inputs[1].default_value=.62
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=72; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6
    sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.render.image_settings.color_mode='RGBA'; sc.render.threads_mode='FIXED'; sc.render.threads=2
    bpy.ops.mesh.primitive_plane_add(size=30); p=bpy.context.object; p.is_shadow_catcher=True; p.name='nen'
    m=bpy.data.materials.new('nen'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.6,.75,.9,1); p.data.materials.append(m)
    return sc
def chup(sc,ten,rong,cao,oPx=128,chanY=.5):
    """rong, cao theo ô; chanY: tâm ô nằm cách đáy ảnh bao nhiêu ô. Một ô = oPx điểm ảnh."""
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(rong,cao); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co)
    e=math.radians(CAO); huong=Vector((0,-math.cos(e),math.sin(e)))
    len_=Vector((0,math.sin(e),math.cos(e))) # trục "lên" của màn hình
    tam=len_*(cao/2-chanY)
    co.location=huong*20+tam; co.rotation_euler=(-huong).to_track_quat('-Z','Y').to_euler(); sc.camera=co
    sc.render.resolution_x=round(rong*oPx); sc.render.resolution_y=round(cao*oPx); sc.render.filepath=f'{RA}/{ten}.png'
    bpy.ops.render.render(write_still=True)
def luoi(ten,v,f,m,min_=True):
    me=bpy.data.meshes.new(ten); me.from_pydata([tuple(map(float,x)) for x in v],[],[tuple(map(int,x)) for x in f]); me.validate(); me.update()
    if min_: me.shade_smooth()
    o=bpy.data.objects.new(ten,me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); return o
def cl(ten,mau,nham=.6,sheen=0,coat=0):
    m=bpy.data.materials.get(ten)
    if m: return m
    m=bpy.data.materials.new(ten); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*srgb(mau),1); b.inputs['Roughness'].default_value=nham
    b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Coat Weight'].default_value=coat; return m
def cl_tuyet(ten,mau1,mau2,nguong,mem=.12,do=7,nham=.85):
    """Vật liệu nền (hai màu trộn nhiễu) có tuyết đọng ở mặt hướng lên."""
    m=bpy.data.materials.new(ten); m.use_nodes=True; n=m.node_tree.nodes; k=m.node_tree.links; b=n['Principled BSDF']
    tx=n.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value=do; tx.inputs['Detail'].default_value=8; co=n.new('ShaderNodeTexCoord'); k.new(co.outputs['Object'],tx.inputs['Vector'])
    r1=n.new('ShaderNodeMix'); r1.data_type='RGBA'; r1.inputs['A'].default_value=(*srgb(mau1),1); r1.inputs['B'].default_value=(*srgb(mau2),1)
    mr=n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.36; mr.inputs['From Max'].default_value=.64; k.new(tx.outputs['Fac'],mr.inputs['Value']); k.new(mr.outputs[0],r1.inputs['Factor'])
    g=n.new('ShaderNodeNewGeometry'); sx=n.new('ShaderNodeSeparateXYZ'); k.new(g.outputs['Normal'],sx.inputs[0])
    a=n.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; k.new(tx.outputs['Fac'],a.inputs[0]); a.inputs[1].default_value=.9; k.new(sx.outputs['Z'],a.inputs[2])
    q=n.new('ShaderNodeMapRange'); q.interpolation_type='SMOOTHSTEP'; q.inputs['From Min'].default_value=nguong+.45-mem; q.inputs['From Max'].default_value=nguong+.45+mem; k.new(a.outputs[0],q.inputs['Value'])
    r2=n.new('ShaderNodeMix'); r2.data_type='RGBA'; k.new(r1.outputs['Result'],r2.inputs['A']); r2.inputs['B'].default_value=(.93,.96,1,1); k.new(q.outputs[0],r2.inputs['Factor']); k.new(r2.outputs['Result'],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=nham
    bm=n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value=.35; bm.inputs['Distance'].default_value=.03; k.new(tx.outputs['Fac'],bm.inputs['Height']); k.new(bm.outputs[0],b.inputs['Normal'])
    return m
# ---------- đá ----------
def da(i):
    rd=random.Random(40+i); sc=moi()
    M=cl_tuyet('da','#4b5563','#8592a3',.50,.10,5); 
    ds=[(0,0,.0,.40,.36,.40)] if i%3 else [(-.10,.03,0,.31,.30,.38),(.19,-.09,0,.22,.21,.24)]
    if i==4: ds=[(.05,.06,0,.33,.28,.30),(-.21,-.10,0,.19,.18,.22),(.24,-.14,0,.13,.13,.13)]
    for q,(x,y,z,a,b,c) in enumerate(ds):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1); o=bpy.context.object; me=o.data
        off=Vector((rd.random()*50,rd.random()*50,rd.random()*50))
        # mặt phẳng cắt cho ra góc cạnh của đá
        cat=[(Vector((rd.gauss(0,1),rd.gauss(0,1),rd.gauss(.2,.7))).normalized(),rd.uniform(.68,.9)) for _ in range(11)]
        for v in me.vertices:
            p=v.co.copy()
            for n_,d in cat:
                t=p.dot(n_)
                if t>d: p-=n_*(t-d)*.9
            p*=1+.10*noise.fractal(p*2.2+off,1.0,2.0,4)+.03*noise.noise(p*9+off)
            v.co=Vector((p.x*a,p.y*b,max(-.02,(p.z*.95+.45)*c)))
        me.shade_smooth(); me.materials.append(M); o.location=(x,y,z)
        # mũ tuyết dày: khối tròn đặt trên đỉnh, phình theo nhiễu
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1); s=bpy.context.object
        tp=max((v.co for v in me.vertices),key=lambda v:v.z)
        for v in s.data.vertices:
            p=v.co.copy(); r=1+.22*noise.fractal(p*1.7+off,1,2,3); v.co=Vector((p.x*a*.80*r,p.y*b*.78*r,p.z*(.13 if p.z<0 else .19)*c/.38*r))
        s.data.shade_smooth(); s.data.materials.append(cl('tuyet','#f3f7ff',.8)); s.location=(x-.01,y+.02,tp.z*.90)
    # chân tuyết vun quanh đá
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1); s=bpy.context.object; off=Vector((i*7.1,3,1))
    for v in s.data.vertices:
        p=v.co.copy(); r=1+.25*noise.fractal(Vector((p.x,p.y,0))*2+off,1,2,3); v.co=Vector((p.x*.47*r,p.y*.43*r,max(-.02,p.z*.085)))
    s.data.shade_smooth(); s.data.materials.append(cl('tuyet','#f3f7ff',.8))
    chup(sc,f'da{i}',1.75,1.3,128,.5)
# ---------- thông ----------
def thong(i):
    rd=random.Random(70+i); sc=moi(); La=cl_tuyet('la','#0b3a2a','#2f7a50',.43,.11,14,.9); Go=cl('go','#4a3222',.9); T=cl('tuyet','#f3f7ff',.8)
    H=[1.02,.92,1.08][i]; bk=[.36,.38,.34][i]
    bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=.055,radius2=.01,depth=H,location=(0,0,H/2)); bpy.context.object.data.materials.append(Go)
    V=[];F=[]
    tang=15
    for t in range(tang):
        f=t/(tang-1); z=.13+f*(H-.17); r=bk*(1-f)**.85+.035; n=round(21-11*f); q0=rd.random()*6.28
        for k in range(n):
            a=q0+k*6.283/n+rd.uniform(-.13,.13); L=r*rd.uniform(.82,1.12); ru=.34+.12*(1-f)
            ca,sa=math.cos(a),math.sin(a); wd=L*.17+.016
            S=7; b0=len(V)
            for s in range(S):
                u=s/(S-1); x=L*u; h=z+.05*(1-f)+(-ru*x-.35*x*x/L+.10*x*(u**3)); w=wd*math.sin(math.pi*min(1,.16+u*.86))**.8*(1 if s%2 else .72)
                for sd,dz in ((-1,-.028),(0,.022),(1,-.028)):
                    V.append((ca*x-sa*w*sd,sa*x+ca*w*sd,h+dz*(1+rd.random()*.5)))
            for s in range(S-1):
                j=b0+s*3; F+= [(j,j+3,j+4,j+1),(j+1,j+4,j+5,j+2)]
    luoi('la',V,F,La,False)
    # cụm tuyết nằm trên cành
    for _ in range(9):
        f=rd.random()**1.2*.86; z=.16+f*(H-.2); r=(bk*(1-f)**.85)*rd.uniform(.45,.85); a=rd.uniform(math.pi*.75,math.pi*2.25)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=(math.cos(a)*r,math.sin(a)*r,z-r*.30+.045)); o=bpy.context.object
        q=rd.uniform(.028,.062)*(1.15-f*.6); o.scale=(q*1.7,q*1.3,q*.42); o.rotation_euler=(0,.35,a); o.data.shade_smooth(); o.data.materials.append(T)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1); s=bpy.context.object
    for v in s.data.vertices:
        p=v.co.copy(); r=1+.3*noise.fractal(Vector((p.x*2+i*9,p.y*2,0)),1,2,3); v.co=Vector((p.x*.36*r,p.y*.33*r,max(-.02,p.z*.075)))
    s.data.shade_smooth(); s.data.materials.append(T)
    chup(sc,f'thong{i}',2.0,1.6,128,.5)
def cl_co():
    m=cl('co','#f0202e',.6); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*srgb('#ff2a30'),1); b.inputs['Emission Strength'].default_value=.22; return m
# ---------- cờ đích ----------
def co(i,N=8):
    sc=moi(); V=[];F=[];A,B=26,14
    bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=.026,depth=1.12,location=(-.16,0,.56)); o=bpy.context.object; o.data.shade_smooth(); o.data.materials.append(cl('cot','#c98a4b',.5))
    for z,m in ((.30,'#f4f6fb'),(.52,'#f4f6fb')):
        bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=.029,depth=.07,location=(-.16,0,z)); bpy.context.object.data.materials.append(cl('khoanh',m,.5))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,location=(-.16,0,1.14)); o=bpy.context.object; o.data.shade_smooth(); o.data.materials.append(cl('vang','#ffc93c',.25))
    ph=i/N*2*math.pi
    for a in range(A):
        u=a/(A-1); x=-.14+.58*u
        for b in range(B):
            v=b/(B-1); y=.13*u**.8*math.sin(7.5*u-ph+v*.6)+.03*u*math.sin(13*u-2*ph); h=1.07-.40*v*(1-.10*u)-.05*u+.02*u*math.sin(6*u-ph)
            if u>.8: # đuôi cờ khoét chữ V
                x2=-.14+.58*(.8+(u-.8)*abs(v-.5)*2)
            else: x2=x
            V.append((x2,y,h))
    for a in range(A-1):
        for b in range(B-1):
            j=a*B+b; F.append((j,j+1,j+B+1,j+B))
    luoi('co',V,F,cl_co())
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1); s=bpy.context.object
    for v in s.data.vertices:
        p=v.co.copy(); r=1+.25*noise.fractal(Vector((p.x*2+3,p.y*2,0)),1,2,3); v.co=Vector((p.x*.27*r-.13,p.y*.24*r,max(-.02,p.z*.13)))
    s.data.shade_smooth(); s.data.materials.append(cl('tuyet','#f3f7ff',.8))
    chup(sc,f'co{i}',1.9,1.5,128,.42)
# ---------- người trượt băng ----------
def sdf_nang(ten,khoi,m,hoa=.03,buoc=.0125,goc=None):
    """khoi: ('c',a,b,r1,r2) viên nang thuôn | ('e',tâm,bán kính 3 trục). Hoà mềm rồi lấy lưới."""
    P=[]
    for k in khoi:
        if k[0]=='c': P+= [np.array(k[1])-max(k[3],k[4]),np.array(k[1])+max(k[3],k[4]),np.array(k[2])-max(k[3],k[4]),np.array(k[2])+max(k[3],k[4])]
        else: P+=[np.array(k[1])-np.array(k[2]),np.array(k[1])+np.array(k[2])]
    lo=np.min(P,0)-.05; hi=np.max(P,0)+.05; n=np.ceil((hi-lo)/buoc).astype(int)+1
    X=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*buoc for i in range(3)],indexing='ij'),-1); D=None
    for k in khoi:
        if k[0]=='c':
            a,b=np.array(k[1],float),np.array(k[2],float); ab=b-a; t=np.clip(((X-a)@ab)/max(ab@ab,1e-9),0,1)[...,None]; d=np.linalg.norm(X-(a+ab*t),axis=-1)-(k[3]+(k[4]-k[3])*t[...,0])
        else:
            c,r=np.array(k[1],float),np.array(k[2],float); q=np.linalg.norm((X-c)/r,axis=-1); d=(q-1)*r.min()
        if D is None: D=d
        else:
            h=np.clip(.5+.5*(D-d)/hoa,0,1); D=D*(1-h)+d*h-hoa*h*(1-h)
    v,f,_,_=measure.marching_cubes(D,0,spacing=(buoc,)*3); return luoi(ten,v+lo,f[:,::-1],m)
TU={ # hông(x lệch,z), nghiêng thân (dx ngang, dy trước), chân trái/phải: gối, bàn; tay trái/phải: khuỷu, bàn. Mặt nhìn về -y
 'dung':dict(h=(0,0,.44),n=(0,-.02),ct=((-.09,-.05,.25),(-.10,.0,.07)),cp=((.09,-.05,.25),(.10,.0,.07)),tt=((-.23,.0,.58),(-.24,-.09,.43)),tp=((.23,.0,.58),(.24,-.09,.43)),xt=0,xp=0),
 'luotA':dict(h=(.02,.03,.39),n=(-.03,-.17),ct=((-.07,-.11,.24),(-.06,-.03,.07)),cp=((.13,.10,.26),(.25,.27,.12)),tt=((-.21,.11,.58),(-.26,.26,.53)),tp=((.22,-.12,.55),(.10,-.30,.52)),xt=0,xp=.5),
 'luotB':dict(h=(-.02,.03,.39),n=(.03,-.17),ct=((-.13,.10,.26),(-.25,.27,.12)),cp=((.07,-.11,.24),(.06,-.03,.07)),tt=((-.22,-.12,.55),(-.10,-.30,.52)),tp=((.21,.11,.58),(.26,.26,.53)),xt=-.5,xp=0),
 'phanh':dict(h=(0,.06,.37),n=(0,.05),ct=((-.10,-.10,.25),(-.13,-.13,.07)),cp=((.10,-.10,.25),(.13,-.13,.07)),tt=((-.27,-.02,.62),(-.37,-.10,.70)),tp=((.27,-.02,.62),(.37,-.10,.70)),xt=.6,xp=-.6),
 'roi':dict(h=(0,.0,.43),n=(0,.03),ct=((-.13,-.12,.30),(-.20,-.02,.14)),cp=((.14,-.02,.29),(.19,.14,.17)),tt=((-.25,.0,.83),(-.31,-.03,1.02)),tp=((.25,.0,.83),(.30,-.03,1.03)),xt=0,xp=0)}
def nguoi(tu,huong,quay):
    sc=moi(); q=TU[tu]; h=np.array(q['h']); nx,ny=q['n']; vai=h+np.array((nx,ny,.27)); co_=vai+np.array((nx*.2,ny*.25,.05)); dau=vai+np.array((nx*.25,ny*.35,.205))
    ao=cl('ao','#e0343f',.62,.4); ao2=cl('ao2','#f6f3ee',.65,.3); quan=cl('quan','#1f2f4d',.7,.3); da_=cl('da','#f3bf98',.5); mu=cl('mu','#f5b52a',.8,.6); bong=cl('bong','#fff6e2',.9,.8); khan=cl('khan','#ffd34d',.8,.6); gang=cl('gang','#22314f',.7); giay=cl('giay','#f7f8fb',.4,0,.4); thep=cl('thep','#cfd9e6',.18); thep.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1; toc=cl('toc','#4b2a1a',.6); den=cl('den','#1b1d26',.3)
    T=lambda a:np.array(a,float)
    # thân áo phao
    sdf_nang('than',[('c',h+T((0,0,.03)),vai+T((0,0,-.05)),.135,.150),('e',(h+vai)/2,(.165,.135,.17)),('c',vai+T((-.10,0,-.03)),vai+T((.10,0,-.03)),.085,.085)],ao,.05)
    sdf_nang('vien',[('c',h+T((-.05,0,-.005)),h+T((.05,0,-.005)),.118,.118)],ao2,.03)
    for s,c,xo in ((-1,q['ct'],q['xt']),(1,q['cp'],q['xp'])):
        g,b=T(c[0]),T(c[1]); hg=h+T((s*.075,0,-.03)); sdf_nang('chan',[('c',hg,g,.092,.075),('c',g,b+T((0,0,.05)),.075,.058)],quan,.03)
        # giày trượt: mũi hướng -y, xoay xo
        cs,sn=math.cos(xo),math.sin(xo); R=lambda v:T((v[0]*cs-v[1]*sn,v[0]*sn+v[1]*cs,v[2]))
        sdf_nang('giay',[('c',b+T((0,0,.075)),b+T((0,0,.02)),.060,.055),('c',b+R((0,.02,.0)),b+R((0,-.085,-.004)),.050,.042)],giay,.025,.009)
        bpy.ops.mesh.primitive_cube_add(size=1,location=tuple(b+R((0,-.03,-.062)))); o=bpy.context.object; o.scale=(.014,.23,.034); o.rotation_euler=(0,0,xo); o.data.materials.append(thep)
    for s,t in ((-1,q['tt']),(1,q['tp'])):
        v=vai+T((s*.135,0,-.03)); k,b=T(t[0]),T(t[1]); sdf_nang('tay',[('c',v,k,.066,.056),('c',k,k+(b-k)*.72,.056,.050)],ao,.02)
        sdf_nang('co tay',[('c',k+(b-k)*.70,k+(b-k)*.80,.053,.053)],ao2,.01,.01); sdf_nang('gang',[('e',b,(.056,.056,.058))],gang,.01,.01)
    # khăn quàng, đuôi khăn bay về sau
    bpy.ops.mesh.primitive_torus_add(major_radius=.088,minor_radius=.042,location=tuple(co_+T((0,0,-.005)))); o=bpy.context.object; o.scale=(1,.92,.9); o.data.shade_smooth(); o.data.materials.append(khan)
    if tu=='dung' or tu=='phanh': sdf_nang('duoi',[('c',co_+T((.06,-.08,-.02)),co_+T((.09,-.13,-.17)),.030,.034)],khan,.01,.01)
    else: sdf_nang('duoi',[('c',co_+T((.05,.07,.0)),co_+T((.09,.20,.02)),.032,.034),('c',co_+T((.09,.20,.02)),co_+T((.07,.33,-.03)),.034,.030)],khan,.02,.01)
    # đầu
    sdf_nang('dau',[('e',dau,(.150,.142,.150))],da_,.01,.01)
    sdf_nang('toc',[('e',dau+T((0,.030,-.012)),(.157,.135,.150))],toc,.01,.01)
    sdf_nang('mu',[('e',dau+T((0,.030,.068)),(.164,.152,.130))],mu,.01,.01)
    bpy.ops.mesh.primitive_torus_add(major_radius=.148,minor_radius=.034,location=tuple(dau+T((0,.022,.055))),rotation=(.10,0,0)); o=bpy.context.object; o.scale=(1.03,1,.95); o.data.shade_smooth(); o.data.materials.append(cl('vanhmu','#fff1cf',.85,.6))
    sdf_nang('bong',[('e',dau+T((0,.02,.215)),(.060,.060,.058))],bong,.01,.009)
    for s in (-1,1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.021,location=tuple(dau+T((s*.055,-.136,-.012)))); o=bpy.context.object; o.scale=(1,.6,1.35); o.data.materials.append(den)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.030,location=tuple(dau+T((s*.092,-.110,-.055)))); o=bpy.context.object; o.scale=(1,.4,.7); o.data.materials.append(cl('ma','#ee8f7c',.7))
    sdf_nang('mui',[('e',dau+T((0,-.146,-.035)),(.019,.022,.017))],cl('mui','#e79a78',.5),.01,.005)
    # xoay cả người theo hướng
    e=bpy.data.objects.new('goc',None); sc.collection.objects.link(e)
    for o in list(sc.objects):
        if o.type=='MESH' and o.name!='nen': o.parent=e
    e.rotation_euler=(0,0,quay); e.scale=(1.12,1.12,1.12)
    chup(sc,f'ng-{huong}-{tu}',2.2,1.75,128,.5)
def mu_noi(): # chiếc mũ nổi trên hố nước sau khi rơi
    sc=moi(); T=lambda a:np.array(a,float); d=T((0,0,.05))
    sdf_nang('mu',[('e',d+T((0,.012,.062)),(.166,.160,.135))],cl('mu','#f5b52a',.8,.6),.01,.01)
    bpy.ops.mesh.primitive_torus_add(major_radius=.148,minor_radius=.036,location=(0,.01,.09)); o=bpy.context.object; o.data.shade_smooth(); o.data.materials.append(cl('vanhmu','#fff1cf',.85,.6))
    sdf_nang('bong',[('e',d+T((0,.02,.215)),(.060,.060,.058))],cl('bong','#fff6e2',.9,.8),.01,.009)
    bpy.data.objects['nen'].hide_render=True; chup(sc,'mu',.8,.8,128,.3)
if 'mu' in VIEC: mu_noi()
if 'da' in VIEC: [da(i) for i in range(5)]
if 'thong' in VIEC: [thong(i) for i in range(3)]
if 'co' in VIEC: [co(i) for i in range(8)]
if 'nguoi' in VIEC:
    for huong,quay in (('truoc',0),('sau',math.pi),('ngang',math.pi/2)):
        for tu in TU: nguoi(tu,huong,quay)
