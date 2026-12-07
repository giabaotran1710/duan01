"""Gà năng động: vật cản, bệ, vách hố, sỏi, hoa, trăng và bộ phận giao diện (trứng, ổ, biển gỗ, nút). Chạy: python3 gad_props.py [crate haystack spike platform wall pebble flower moon ui]"""
from gad_common import *
import random

def wood(n, c1, c2, st=(1, 14, 1), sc=9):
    return tex_mat(n, c1, c2, scale=sc, rough=.7, bump=.35, stretch=st)

# ------------------------------------------------------------------ thùng gỗ
CRATE_T = [('#B58750', '#D8AE78'), ('#A97A46', '#C7965E'), ('#BB8D57', '#D2A46B')]
def crate(v):
    new_scene()
    c1, c2 = CRATE_T[v]
    pl = wood('pl', c1, c2, (1, 18, 1)); fr = wood('fr', '#8A5E37', '#B58750', (14, 1, 1), 7); nail = pm('nail', '#3a3a3a', .35, Metallic=.8)
    S = 3.2                                                       # cạnh thùng (đơn vị Blender)
    cube('back', (0, 0.2, 0), (S / 2 - .1, .1, S / 2 - .1), pl, bevel=0.02)
    n = 5; h = S / n
    for i in range(n):
        z = -S / 2 + h * (i + .5)
        cube('plank', (0, -0.05, z), (S / 2 - .1, .16, h / 2 - .028), wood('p%d' % i, c1, c2, (1, 18 + i, 1)), bevel=0.03)
    t = .26
    for sx in (-1, 1): cube('vb', (sx * (S / 2 - t / 2), -.2, 0), (t / 2, .22, S / 2), fr, bevel=.04)
    for sz in (-1, 1): cube('hb', (0, -.2, sz * (S / 2 - t / 2)), (S / 2 - t, .22, t / 2), fr, bevel=.04)
    L = math.hypot(S - 2 * t, S - 2 * t)
    cube('brace', (0, -.28, 0), (L / 2, .2, t / 2.2), fr, rot=(0, math.radians(-45 if v % 2 == 0 else 45), 0), bevel=.04)
    for sx in (-1, 1):
        for sz in (-1, 1): sphere('nail', (sx * (S / 2 - t / 2), -.44, sz * (S / 2 - t / 2)), (.07, .04, .07), nail, seg=10, ring=8)
    shoot('crate_%d' % v, (160, 160), (0, 0), 3.5, outline=(1.4, (0.25, 0.14, 0.05)), samples=48)

# ------------------------------------------------------------------ đống rơm
def haystack(v):
    new_scene()
    straw = tex_mat('straw', '#9E7020', '#F2D46A', scale=26, rough=.9, bump=.8, stretch=(1, 1, 3), detail=6)
    rope = pm('rope', '#6E4F1A', .9)
    random.seed(40 + v)
    W, Hh = 3.6, 3.0
    o = blob('dome', (0, 0, -1.5), (W * .5, 1.05, Hh), straw, seg=64, ring=40)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1.5001], context='VERTS')
    bm.to_mesh(o.data); bm.free()
    # nửa dưới bị chôn: cắt bằng cách đặt mặt đất che đi (tắt bằng boolean đơn giản: dịch xuống thấp)
    # chóp xù
    for i in range(14):
        a = random.uniform(-.45, .45)
        limb('s', (a * 1.0, 0, 1.0 - abs(a) * 0.9), (a * 1.9 + random.uniform(-.2, .2), random.uniform(-.2, .2), 1.62 - abs(a) * .7), .035, pm('st%d' % i, random.choice(['#E8C55A', '#C9962F', '#F3DC84']), .8), verts=5)
    # dây buộc
    for sgn in (0,):
        o = cyl('rope', (0, 0, -0.55), 1.52, 0.07, rope, verts=40); o.scale = (1.0, .75, 1); bpy.ops.object.shade_smooth()
    shoot('haystack_%d' % v, (220, 190), (0, 0.12), 4.4, outline=(1.4, (0.36, 0.22, 0.04)), samples=48)

# ------------------------------------------------------------------ gai
def spike():
    new_scene()
    base = wood('base', '#4E3320', '#8B6238', (1, 6, 1), 5); steel = pm('steel', '#C5CED5', .22, Metallic=.95); dark = pm('dk', '#2b2b2b', .4, Metallic=.8)
    cube('base', (0, 0, -0.18), (1.82, .35, .2), base, bevel=.04)
    n = 5; sw = 3.4 / n
    for i in range(n):
        x = -1.7 + sw * (i + .5)
        cyl('sp', (x, 0, 1.07), sw * 0.5, 2.1, steel, verts=4, r2=0.01, rot=(0, 0, math.radians(45)))
        bpy.ops.object.shade_flat()
    for sx in (-1, 1): sphere('rivet', (sx * 1.7, -.34, -.18), (.1, .06, .1), dark, seg=10, ring=8)
    shoot('spike', (192, 144), (0, 1.0), 4.8, outline=(1.4, (0.18, 0.2, 0.22)), samples=40)

# ------------------------------------------------------------------ bệ gỗ (cap trái, mảnh giữa lặp, cap phải)
def platform():
    new_scene()
    PW = 34.0                      # một tấm ván dài 34 đơn vị thiết kế
    Hh = 15.0
    plank = wood('plank', '#6B4222', '#B3804A', (.5, 3.5, 1), 5); nail = pm('nail', '#2f2a26', .4, Metallic=.7)
    moss = tex_mat('moss', '#3F8F3A', '#7CCB57', scale=40, rough=.9, bump=.5)
    def board(x0, w, capL=False, capR=False):
        cube('board', V(x0 + w / 2, -Hh / 2 + 3.5, 0), (w * U / 2 - .01, .55, (Hh / 2) * U), plank, bevel=.05)
        cube('moss', V(x0 + w / 2, 4.2 - 1 + 1.4, 0), (w * U / 2, .58, .21), moss, bevel=.09)
        if w > 8:
            for dx in (6, w - 6): sphere('nail', V(x0 + dx, -Hh / 2 + 3.5 - 0.5, 0, ), (.07, .05, .07), nail, seg=8, ring=6)
    board(0, PW)
    for gz in (-.18, .35): cube('groove', V(PW / 2, -Hh / 2 + 3.5, 0, ), (PW * U / 2, .6, .012), pm('gv', '#3a2210', .9)).location.z = gz
    cube('seam', V(0.4, -Hh / 2 + 3.5, -0.0), (.025, .6, (Hh / 2 - .5) * U), pm('seam', '#1d0f05', .9))
    # lá cỏ nhỏ mọc trên mặt
    random.seed(5)
    for i in range(7):
        x = 3 + i * (PW - 6) / 6
        limb('g', V(x, 5.2, -.5), V(x + random.uniform(-1, 3), 9.5 + random.uniform(0, 2.5), -.5), .035, pm('gr%d' % i, random.choice(['#3F8F3A', '#5DB050']), .7), verts=5, r2=.01)
    shoot('platform_mid', (int(PW * 4), int(26 * 4)), (PW * U / 2, 0.1), PW * U, samples=40)  # ô 34 x 26, mặt trên gỗ cách đỉnh ô 10.5 đv


# ------------------------------------------------------------------ vách hố (18 x 130 đơn vị, mờ dần ở mép trong và phía dưới)
def wall():
    new_scene()
    earth = tex_mat('earth', '#4A2C14', '#8A5B30', scale=9, rough=.95, bump=.9, stretch=(1, 1, 1.6), detail=6)
    cube('slab', V(9, -65), (0.9, .5, 6.5), earth, bevel=.0)
    random.seed(11)
    for i in range(8):
        x = random.uniform(1.5, 14); z = -random.uniform(8, 100)
        r = random.uniform(.12, .3)
        sphere('stone', V(x, z, -5.2), (r * 1.2, r * .7, r), pm('stn%d' % i, random.choice(['#6f5c48', '#8a7660', '#5e4e3c']), .85), seg=12, ring=8)
    root = pm('root', '#7b5a35', .85)
    limb('root', V(0.5, -4, -5.4), V(5, -14, -5.4), .06, root, verts=6)
    limb('root', V(5, -14, -5.4), V(4, -30, -5.4), .05, root, verts=6, r2=.02)
    grass = [pm('g%d' % i, c, .7) for i, c in enumerate(('#4FA044', '#3F8F3A', '#5DB050'))]
    for i in range(5):
        x0 = -i * 3 * 0.8 + 2.5
        limb('gb', V(x0, 1.5, -5.4), V(x0 + 4 + i * 1.5, -3 - i * 1.5, -5.4), .06, grass[i % 3], verts=5, r2=.015)
    shoot('wall_raw', (72, 520), (0.9, -6.5 * 1.0 + 0.0), 13.2, samples=40)
    # đồng bộ khung: cao 13.2 -> ảnh 520, rộng 72 px ~ 1.8 đv Blender (18 đv thiết kế)
    im = Image.open(os.path.join(TMP, 'wall_raw.png')).convert('RGBA'); w, h = im.size
    a = np.asarray(im).astype(float)
    X = np.linspace(0, 1, w)[None, :]; Y = np.linspace(0, 1, h)[:, None]
    fade_x = np.clip((1 - X) / 0.45, 0, 1) ** 1.0                 # 1 ở mép hố, 0 ở phía trong
    dark = np.clip((Y - 0.25) / 0.75, 0, 1)
    rgb = a[..., :3] * (1 - dark[..., None]) + np.array([12, 6, 2]) * dark[..., None]
    alpha = a[..., 3] * np.maximum(fade_x, 0.0) * 1.0
    # cỏ ở góc trên vẫn giữ (không mờ ở 6% đầu)
    out = np.dstack([rgb, alpha]); Image.fromarray(out.round().astype('uint8'), 'RGBA').save(os.path.join(TMP, 'wall.png'))

# ------------------------------------------------------------------ sỏi
PEBBLE = [('#6E5030', '#A88C5C'), ('#8A6C42', '#C9AE7C'), ('#A88C5C', '#E0CDA0'), ('#C9AE7C', '#F1E0B8')]
def pebbles():
    for k, (c1, c2) in enumerate(PEBBLE):
        new_scene()
        m = tex_mat('peb', c1, c2, scale=14, rough=.8, bump=.6, detail=5)
        o = blob('peb', (0, 0, 0), (1.5, 0.9, 0.85), m, seg=24, ring=16)
        shoot('pebble_%d' % k, (90, 54), (0, 0), 3.4, samples=32, light=1.0)

# ------------------------------------------------------------------ hoa
FLOWER = ['#FFFFFF', '#FFD93D', '#FF7C8A', '#FF5A5A', '#C9A7FF']
def flowers():
    for k, c in enumerate(FLOWER):
        new_scene()
        pet = pm('pet', c, .5); cen = pm('cen', '#FFB300', .5)
        for i in range(5):
            a = i / 5 * math.pi * 2 + .3
            blob('p', (math.cos(a) * .6, -.1, math.sin(a) * .6), (.45, .18, .45), pet, seg=14, ring=10)
        blob('c', (0, -.3, 0), (.38, .2, .38), cen, seg=14, ring=10)
        shoot('flower_%d' % k, (64, 64), (0, 0), 2.6, outline=(0.8, (0.3, 0.2, 0.1)), samples=24)

# ------------------------------------------------------------------ trăng
def moon():
    new_scene()
    m = tex_mat('moon', '#7F89A2', '#E6E9F4', scale=2.0, rough=.9, bump=0.5, detail=7)
    sphere('moon', (0, 0, 0), (1, 1, 1), m, seg=64, ring=48)
    shoot('moon', (160, 160), (0, 0), 2.4, samples=48, light=1.1)


# ------------------------------------------------------------------ giao diện: trứng, ổ rơm, biển gỗ, bảng giấy, nút, cọc tre
def rr(w, h, r, seg=10):
    pts = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg); pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts

def ui_egg():
    new_scene()
    shell = pm('shell', '#FFF1CF', .45, Subsurface_Weight=.3)
    top = blob('egg1', (0, 0, 0.08), (.62, .62, .72), shell, seg=40, ring=28)
    blob('egg2', (0, 0, -0.1), (.7, .7, .7), shell, seg=40, ring=28)
    blob('hl', (-.2, -.55, .25), (.1, .03, .2), pm('hl', '#ffffff', .2, Emission_Strength=1.5), seg=12, ring=8, rot=(0, .3, 0))
    shoot('ui_egg', (100, 120), (0, 0), 2.0, outline=(1.4, (0.54, 0.35, 0.13)), samples=48)
    new_scene()
    ghost = pm('ghost', '#1a0f06', .8, Alpha=.5)
    blob('e1', (0, 0, 0.08), (.62, .62, .72), ghost, seg=40, ring=28); blob('e2', (0, 0, -0.1), (.7, .7, .7), ghost, seg=40, ring=28)
    shoot('ui_egg_empty', (100, 120), (0, 0), 2.0, outline=(1.4, (0.9, 0.8, 0.6)), samples=32)

def ui_nest():
    new_scene()
    random.seed(8)
    base = tex_mat('nb', '#5a3c18', '#8a622c', scale=40, rough=.95, bump=.6)
    blob('basin', V(0, -1, 0), (11.0, 0.9, 0.9), base, seg=48, ring=24)
    mats = [pm('s%d' % i, c, .85) for i, c in enumerate(('#E3BD6E', '#C99A44', '#F1D590', '#A87A30'))]
    for i in range(520):
        t = random.random() * math.pi; r = 1.0 - random.random() * .25
        x = -math.cos(t) * 10.8 * r; z = (math.sin(t) * 0.75 * r) - 0.5 + 0.2
        ang = random.uniform(-.7, .7)
        L = random.uniform(.5, 1.0)
        limb('st', (x, random.uniform(-.7, -.3), z), (x + math.cos(ang) * L, random.uniform(-.8, -.3), z + math.sin(ang) * L * .5), .035, mats[i % 4], verts=4)
    shoot('ui_nest', (660, 132), (0, 0.15), 22.0, samples=24)

def ui_plank():
    new_scene()
    W, Hh, R = 30.0, 14.0, 3.0
    rim = pm('rim', '#E3BD6E', .4, Metallic=.15)
    wd = tex_mat('wd', '#3A2614', '#5A3B1F', scale=5, rough=.7, bump=.5, stretch=(.4, 3, 1))
    poly_solid('rim', [(x / U, z / U) for x, z in rr(W, Hh, R)], 0.5 / U, rim, bevel=.9)
    poly_solid('plank', [(x / U, z / U) for x, z in rr(W - .45, Hh - .45, R - .2)], 0.4 / U, wd, y0=-.3 / U * U, bevel=.7)
    shoot('ui_plank', (int(W * 14), int(Hh * 14)), (0, 0), W, samples=40, flat=True)

def ui_board():
    new_scene()
    W, Hh, R = 24.0, 16.0, 2.0
    pap = tex_mat('paper', '#E8D3A4', '#F6E8C2', scale=60, rough=.95, bump=.3, detail=6)
    poly_solid('paper', [(x / U, z / U) for x, z in rr(W, Hh, R)], 0.3 / U, pap, bevel=.4)
    shoot('ui_board', (int(W * 14), int(Hh * 14)), (0, 0), W, samples=32, flat=True)

def ui_button():
    new_scene()
    W, Hh, R = 24.0, 9.6, 2.4
    lip = pm('lip', '#B02F1A', .4); top = pm('top', '#E04A2F', .3)
    poly_solid('lip', [(x / U, (z - .3) / U) for x, z in rr(W, Hh, R)], 0.6 / U, lip, bevel=.5)
    poly_solid('top', [(x / U, z / U) for x, z in rr(W, Hh - .3, R)], 0.8 / U, top, y0=-.4 / U * U, bevel=.5)
    poly_solid('gloss', [(x / U, (z + 3.3) / U) for x, z in rr(W - 5, 1.2, 0.6)], 0.1 / U, pm('gloss', '#ff9a85', .3), y0=-.9 / U * U, bevel=.2)
    shoot('ui_button', (int(W * 14), int(Hh * 14)), (0, 0), W, samples=32, flat=True)

def ui_post():
    new_scene()
    seg = pm('seg', '#E3BD6E', .45); dk = pm('dk', '#A67C32', .5); node = pm('node', '#7C5A22', .55)
    o = cyl('stalk', (0, 0, 0), 0.5, 4.0, seg, verts=24); bpy.ops.object.shade_smooth()
    o2 = cyl('stalk2', (0.17, 0.2, 0), 0.36, 4.0, dk, verts=24); bpy.ops.object.shade_smooth(); o2.location = (0.22, 0.2, 0)
    cyl('node', (0, 0, -1.92), 0.55, 0.16, node, verts=24); bpy.ops.object.shade_smooth()
    shoot('ui_post', (60, 240), (0, 0), 4.2, samples=32)


if __name__ == '__main__':
    what = sys.argv[1:] or ['all']
    A = 'all' in what
    if A or 'crate' in what: [crate(v) for v in range(3)]
    if A or 'haystack' in what: [haystack(v) for v in range(2)]
    if A or 'spike' in what: spike()
    if A or 'platform' in what: platform()
    if A or 'wall' in what: wall()
    if A or 'pebble' in what: pebbles()
    if A or 'flower' in what: flowers()
    if A or 'moon' in what: moon()
    if A or 'ui' in what: ui_egg(); ui_nest(); ui_plank(); ui_board(); ui_button(); ui_post()
