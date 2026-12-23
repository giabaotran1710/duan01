"""Heo đại chiến: bảy nơi thêm sau (nạp từ hd_san.py, dùng chung mọi hàm dựng của tệp đó).
bida | tulanh | gacxep | banhkem | banco | phongkhach | xuong. Vị trí lỗ, băng mỏng, bẫy, nến, băng chuyền phải khớp HD.PHONG trong game/heodaichien/hd-noi.js."""
def giaocach(X, Y, a, hat=0):   # ô Voronoi: trả (khoảng cách tới biên, số ngẫu nhiên của ô)
    i, j = np.floor(X / a), np.floor(Y / a); d1 = np.full(X.shape, 9.); d2 = np.full(X.shape, 9.); q = np.zeros(X.shape)
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            p, r = i + di, j + dj; d = np.hypot((p + .15 + .7 * bam(p, r, hat)) * a - X, (r + .15 + .7 * bam(p, r, hat + 1)) * a - Y); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); q = np.where(m, bam(p, r, hat + 2), q); d1 = np.minimum(d1, d)
    return d2 - d1, q
def tien(hs, c, m, v=48, k=1.0):   # tiện tròn: danh sách (bán kính, cao)
    P = []
    for (r0, z0), (r1, z1) in zip(hs, hs[1:]):
        for t in range(4): e = t / 4; P.append((r0 + (r1 - r0) * e, z0 + (z1 - z0) * e))
    P.append(hs[-1]); V = []; F = []; n = len(P)
    for r, z in P: V += [(math.cos(i * 2 * math.pi / v) * r * k, math.sin(i * 2 * math.pi / v) * r * k, z * k) for i in range(v)]
    for i in range(n - 1): F += [(i * v + j, i * v + (j + 1) % v, (i + 1) * v + (j + 1) % v, (i + 1) * v + j) for j in range(v)]
    F += [tuple(range((n - 1) * v, n * v))]; me = bpy.data.meshes.new('tien'); me.from_pydata(V, [], F); o = bpy.data.objects.new('tien', me); S.collection.objects.link(o); o.location = c; return xong(o, m)
def tac(sdf, lo, hi, b, c, m, rz=0, k=1.0):   # khối tạc bằng trường khoảng cách
    import hd_tac as H
    v, n, f = H.luoi(sdf, lo, hi, b); me = bpy.data.meshes.new('tac'); me.from_pydata((v * k).tolist(), [], f.tolist()); o = bpy.data.objects.new('tac', me); S.collection.objects.link(o); o.location = c; o.rotation_euler = (0, 0, rz); return xong(o, m)
def vong(c, R, r, m, rot=(0, 0, 0), a=72, b=12): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=c, rotation=rot, major_segments=a, minor_segments=b); return xong(bpy.context.object, m)
def que(a, b, r, m, r2=None, v=16): a, b = Vector(a), Vector(b); d = b - a; o = tru(tuple((a + b) / 2), r, d.length, m, bo=0, v=v, r2=r2); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def van_go(X, Y, h1, h2, f=1.0, hat=2): v = nhieu(X * 2.2 * f + 1.2 * nhieu(X, Y, .25, 1), Y * .22 * f, 1.0, hat) * .6 + nhieu(X * 11 * f, Y * .5, 1.0, 6) * .4; C = np.ones(X.shape + (3,), 'f4') * M(h1); return pha(C, tron(v, .2, .9), h2), v

# ================= bàn bi-a =================
def bida():
    global DUOI
    HO = [(sx * 8.55, sy * 10.55, 1.15) for sx in (-1, 1) for sy in (-1, 1)] + [(s * 8.95, 0, 1.05) for s in (-1, 1)]
    def ni(X, Y):
        C = np.ones(X.shape + (3,), 'f4') * M('#1d7a52'); C *= (.90 + .20 * nhieu(X, Y, .5, 3))[..., None]; C *= (.93 + .14 * np.random.RandomState(2).rand(*X.shape))[..., None]; w = .05
        C = pha(C, tron(w - np.abs(Y + 5.2), 0, .02) * .55, '#d8f0dc'); r = np.hypot(X, Y + 5.2); C = pha(C, tron(w - np.abs(r - 2.9), 0, .02) * (Y < -5.2) * .55, '#d8f0dc')
        for (x, y) in ((0, -5.2), (0, 0), (0, 5.2), (-2.9, -5.2), (2.9, -5.2)): C = pha(C, tron(.13 - np.hypot(X - x, Y - y), 0, .02) * .8, '#eefaf0')
        for i in range(14): x, y, g = (bam(i, 1) - .5) * 15, (bam(i, 2) - .5) * 19, bam(i, 3) * 6.28; a = (X - x) * math.cos(g) + (Y - y) * math.sin(g); b = -(X - x) * math.sin(g) + (Y - y) * math.cos(g); C = pha(C, np.exp(-(a / .30) ** 2 - (b / .10) ** 2) * .20, '#8fc4e6')
        for (x, y, q) in HO: d = np.hypot(X - x, Y - y); C = C * (1 - .55 * np.exp(-np.maximum(d - q, 0) * 2.2))[..., None]; C = pha(C, tron(q - d, 0, .05), '#050608')
        return C.astype('f4'), np.full(X.shape, .96, 'f4')
    san_ve('san', -9.6, 9.6, -11.6, 11.6, ni); go = vl('gobida', '#6a2f1e', .22, go=.22); ni2 = vl('ni2', '#17694a', .9); dong_ = vl('dong', '#d9a441', .3); da = vl('da', '#1c1516', .55)
    dong_.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .7
    # thành băng: đệm nỉ + gỗ, chừa chỗ sáu lỗ
    for s in (-1, 1):
        for a, b in ((-9.35, -1.15), (1.15, 9.35)): khoi((s * 9.32, (a + b) / 2, .20), (.62, b - a, .50), ni2, .16); khoi((s * 10.35, (a + b) / 2, .26), (1.55, b - a + .3, .66), go, .16)
        khoi((0, s * 11.32, .20), (14.7, .62, .50), ni2, .16); khoi((0, s * 12.35, .26), (15.0, 1.55, .66), go, .16)
        for t in (-7, -4.6, -2.2, 2.2, 4.6, 7): cau((s * 10.35, t * 1.18, .60), .13, dong_, (1, 1, .25), seg=14)
        for t in (-5, -2.5, 0, 2.5, 5): cau((t, s * 12.35, .60), .13, dong_, (1, 1, .25), seg=14)
    for (x, y, q) in HO:
        k = 0 if y == 0 else 1; cx, cy = x * (1.05 if k else 1.075), y * (1.05 if k else 1); vong((x, y, .16), q + .13, .19, da, a=56); tru((x + (.62 * (1 if x > 0 else -1)), y + (.62 * (1 if y > 0 else -1) if k else 0), .02), q + .62, .70, go, bo=.16, v=48); tru((x, y, .20), q + .08, .36, vl('den_', '#020203', 1), bo=0, v=48); vong((x, y, .34), q + .30, .07, dong_, a=56, b=8)
    khoi((0, 0, -1.5), (21.6, 25.6, 2.2), go, .25)
    for sx in (-1, 1):
        for sy in (-1, 1): tien([(1.0, -9), (.8, -8.4), (.55, -7), (.9, -5), (1.15, -3.4), (1.1, -2.4)], (sx * 8.6, sy * 10.4, 0), go, 32)
    # lơ, cây cơ gác trên thành, khung tam giác
    lo_ = vl('lo', '#4f9fe0', .85)
    for (x, y, a) in ((10.4, 4.2, .3), (-10.3, -7.4, .7), (-10.5, 6.2, .1)): khoi((x, y, .95), (.72, .72, .70), vl('logiay', '#2f5f9a', .6), .06, a); khoi((x, y, 1.27), (.66, .66, .12), lo_, .05, a)
    for (a, b) in (((10.9, -11.4, .86), (9.95, 1.8, .86)),): que(a, b, .20, vl('co1', '#3a1c14', .25), .15, 20); d = Vector(b) - Vector(a); que(Vector(b), Vector(b) + d * .62, .15, vl('co2', '#e6c08a', .3), .09, 20); que(Vector(b) + d * .62, Vector(b) + d * .66, .09, lo_, .09, 16)
    # quầy phía sau: giá cơ, cúp, bi, đèn chụp xanh
    khoi((0, 19.0, -1.6), (30, 6, .6), vl('quay', '#4a2418', .3, go=.2), .12); khoi((0, 19.4, -5.4), (29, 5.4, 7), vl('quay2', '#331a14', .5, go=.2), .1); z = -1.3
    khoi((-8.4, 20.4, z + 2.6), (6.4, .5, 5.4), vl('gia', '#7a3a24', .35, go=.2), .1)
    for i in range(6): que((-10.8 + i * .95, 19.8, z), (-10.8 + i * .95, 20.0, z + 5.8), .17, vl('c' + str(i), ['#2a1810', '#8a2f2a', '#1f4a7a', '#3a6a3a', '#5a2a6a', '#b0702a'][i], .25), .09, 14)
    tien([(1.1, 0), (1.1, .5), (.5, .6), (.3, 1.3), (.45, 1.6), (1.3, 2.4), (1.6, 3.8), (1.55, 3.9), (1.2, 2.6), (.2, 2.0)], (.4, 18.6, z), dong_, 48); [vong((.4 + s * 1.75, 18.6, z + 3.1), .55, .12, dong_, (math.pi / 2, 0, 0), 28) for s in (-1, 1)]
    for i, (c, x, y, zz) in enumerate((('#f2c230', 4.6, 18.0, .8), ('#d8413a', 6.2, 18.1, .8), ('#3f6fd0', 5.4, 17.9, 2.15), ('#2a2a30', 7.8, 18.0, .8))): cau((x, y, z + zz), .8, vl('bi' + c, c, .08), seg=32)
    for x in (10.6, 12.4): tien([(.55, 0), (.6, .2), (.62, 1.6), (.3, 2.3), (.22, 3.2), (.26, 3.3)], (x, 18.4, z), vl('chai' + str(x), '#2f7a4a' if x < 11 else '#8a4a1f', .1), 28)
    def tham(X, Y): i, j = np.floor(X / 4), np.floor(Y / 4); u, v = X / 4 - i - .5, Y / 4 - j - .5; C = np.ones(X.shape + (3,), 'f4') * M('#5a1f2a'); r = np.abs(u) + np.abs(v); C = pha(C, tron(.05 - np.abs(r - .34), 0, .02), '#b98a3a'); C = pha(C, tron(.12 - r, 0, .02), '#b98a3a'); C *= (.75 + .4 * nhieu(X, Y, .4, 2))[..., None]; return C.astype('f4'), np.full(X.shape, .95, 'f4')
    DUOI = (san_ve('duoi', -30, 30, -30, 34, tham, 14, -9), -9)
    for s in (-1, 1): khoi((s * 14.6, 3, -4.6), (3.6, 4.2, 1.2), vl('ghe', '#7a2a2a', .5), .4); khoi((s * 16.2, 3, -2.0), (.9, 4.2, 5.2), vl('ghe', '#7a2a2a', .5), .35)
    troi('#5a4a6a', .75)
    for y in (-7, 0, 7): den('AREA', (0, y, 11), '#ffe6b0', 1350, size=4.4)
    den('POINT', (-10, 14, 8), '#ffb070', 2900, shadow_soft_size=.8); den('POINT', (8, 14, 8), '#ffc890', 1500, shadow_soft_size=.8); den('AREA', (15, -8, 8), '#6fb0ff', 1700, (0, 0, 0), size=8)

# ================= ngăn đá tủ lạnh =================
MANG = [(-5, 6, 2.1), (5, 6.4, 2.1), (0, 2.0, 2.3), (-5.6, -1.4, 2.0), (5.6, -1.8, 2.0), (-3.2, -7.4, 2.0), (3.8, -7.0, 2.0)]
def tulanh():
    def bang(X, Y):
        C = np.ones(X.shape + (3,), 'f4') * M('#7fb6da'); s = nhieu(X, Y, .22, 4) * .6 + nhieu(X, Y, .7, 5) * .4; C = pha(C, tron(s, .35, .75), '#a9d3ec'); C = pha(C, tron(.42 - s, 0, .2) * .7, '#5a97c6')
        d, q = giaocach(X + .5 * nhieu(X, Y, .8, 7), Y + .5 * nhieu(X, Y, .8, 8), 3.6, 3); C = pha(C, tron(.05 - d, 0, .05) * .55, '#e8f6ff'); d2, _ = giaocach(X, Y, 1.3, 9); C = pha(C, tron(.03 - d2, 0, .03) * .20 * tron(s, .5, .7), '#e8f6ff')
        for i in range(90): x, y, r = (bam(i, 1) - .5) * 19, (bam(i, 2) - .5) * 23, .05 + .13 * bam(i, 3); e = np.hypot(X - x, Y - y); C = pha(C, tron(r - e, 0, .03) * .45, '#e4f4ff'); C = pha(C, tron(r * .6 - np.hypot(X - x - r * .2, Y - y + r * .2), 0, .03) * .4, '#6aa6d0')
        for (x, y, r) in MANG:   # chỗ băng mỏng: nhìn thấy nước sẫm bên dưới
            g = np.arctan2(Y - y, X - x); e = np.hypot(X - x, Y - y) + .13 * np.sin(g * 5 + x) + .08 * np.sin(g * 9 + y); C = pha(C, tron(r - e, 0, .5) * .78, '#2f6fa6'); C = pha(C, tron(r * .7 - e, 0, .9) * .55, '#1f5288'); C = pha(C, tron(.06 - np.abs(e - r), 0, .05) * .8, '#eef9ff'); C = pha(C, tron(r - e, 0, .1) * tron(.035 - d2, 0, .03) * .35, '#cfeaff')
        tuyet = tron(np.maximum(np.abs(X) - 8.3, np.abs(Y) - 10.3) + .9 * nhieu(X, Y, .9, 12), .55, 1.1); C = pha(C, tuyet, '#f2f9ff'); return C.astype('f4'), (.30 + .5 * tuyet + .2 * s).clip(.08, 1).astype('f4')
    san_ve('san', -13, 13, -17, 17, bang); da = [vl('da' + str(i), h, .12) for i, h in enumerate(('#a8dcf4', '#8fcbee', '#c4e9f8', '#7dbce6'))]; r2 = random.Random(5)
    # hàng rào đá viên
    for s in (-1, 1):
        y = -11.6
        while y < 11.4: k = r2.uniform(.95, 1.25); khoi((s * (9.62 + r2.uniform(-.04, .1)), y + k / 2, k * .42), (1.1, k * .94, k * .9), r2.choice(da), .20, r2.uniform(-.12, .12), r2.uniform(-.08, .08), 0, doan=4); y += k
        x = -9.0
        while x < 8.9: k = r2.uniform(.95, 1.25); khoi((x + k / 2, s * (11.62 + r2.uniform(-.04, .1)), k * .42), (k * .94, 1.1, k * .9), r2.choice(da), .20, r2.uniform(-.12, .12), r2.uniform(-.08, .08), 0, doan=4); x += k
    # hộp kem
    x, y = -7.2, 15.4; tru((x, y, 1.6), 3.0, 3.2, vl('hopkem', '#e8637a', .4), bo=.1, v=64, r2=3.35); tru((x, y, 1.7), 3.22, 1.1, vl('nhankem', '#fff0d8', .6), bo=0, v=64, r2=3.33); vong((x, y, 3.2), 3.36, .16, vl('hopkem', '#e8637a', .4))
    for (a, b, r, c) in ((-1.1, -.6, 1.55, '#f7d7a0'), (1.1, -.4, 1.5, '#7a4a34'), (.1, 1.0, 1.6, '#f3a5b5')): cau((x + a, y + b, 3.5), r, vl('kem' + c, c, .75, vai=.14), (1, 1, .9), seg=36)
    # que kem
    for (x, y, a, c, t) in ((-1.6, 16.4, -.12, '#ff8a3a', -.18), (1.0, 16.8, .1, '#e2476a', -.16), (3.5, 16.2, .16, '#7fd06a', -.2)): khoi((x, y, 3.0), (2.0, .9, 4.2), vl('que' + c, c, .22), .42, a, t, a, doan=6); khoi((x - a * 2.4, y + t * -2.6 - .9, .5), (.5, .22, 1.4), vl('quego', '#e2bd86', .6), .06, a, t, a)
    # túi đậu, khay đá, hộp cá, củ cà rốt
    tac(lambda P: __import__('hd_tac').elip(P, (0, 0, 1.6), (2.6, 1.0, 1.9)) + .07 * np.sin(P[..., 0] * 4) * np.sin(P[..., 2] * 3.3), (-3, -1.4, -.2), (3, 1.4, 3.7), .12, (8.4, 15.6, 0), vl('tui', '#3f9e5b', .35), -.2); khoi((8.4, 15.5, 3.6), (4.0, .3, .5), vl('tui2', '#f2f7e8', .4), .1, -.2); cau((8.1, 14.6, 1.6), 1.0, vl('tuinhan', '#f7f2d8', .5), (1, .35, 1)); [cau((7.0 + i * .7, 13.2 + (i % 3) * .5, .28), .28, vl('dau_', '#7fc24a', .35), seg=16) for i in range(7)]
    khoi((-11.9, 3.4, .55), (2.5, 6.4, 1.1), vl('khay', '#3f7fd0', .3), .22); [khoi((-11.9 + sx * .58, 3.4 + (i - 2) * 1.2, 1.12), (.86, .92, .3), da[2], .1) for sx in (-1, 1) for i in range(5)]
    khoi((12.0, -5.2, .8), (2.4, 5.0, 1.6), vl('hopca', '#f2c14a', .5), .08, .12); khoi((12.0, -5.2, 1.62), (1.7, 3.6, .04), vl('hopca2', '#2f6fa6', .5), .01, .12)
    for (x, y, a) in ((11.8, 3.6, 1.2), (-11.9, -7.0, 1.9)): d = Vector((math.cos(a), math.sin(a), 0)); que((x - d.x * 1.6, y - d.y * 1.6, .55), (x + d.x * 1.7, y + d.y * 1.7, .3), .55, vl('carot', '#f0803a', .5), .08, 24); [que((x - d.x * 1.6, y - d.y * 1.6, .55), (x - d.x * 2.6 + t * .5, y - d.y * 2.5 + t * .3, .9), .14, vl('la', '#4f9e4a', .6), .05, 8) for t in (-1, 0, 1)]
    # vách trong, tuyết đọng, giá sắt
    khoi((0, 23.4, 6), (44, 1.4, 22), vl('vach_', '#8fbfe0', .3), .4); [que((-22, 20.6 + i * .7, 7.2), (22, 20.6 + i * .7, 7.2), .13, vl('giasat', '#dfeaf2', .3)) for i in range(4)]
    for i in range(26): cau((r2.uniform(-13, 13), r2.choice((r2.uniform(18, 22), r2.uniform(-15.6, -13.2))), r2.uniform(-.2, .1)), r2.uniform(.7, 1.9), vl('tuyet', '#eef7ff', .9), (1.3, 1, .42), seg=20)
    troi('#5a98d8', .62); den('AREA', (-2, 4, 16), '#eaf6ff', 2350, size=9); den('POINT', (10, 17, 8), '#ffd9a0', 2300, shadow_soft_size=.7); den('AREA', (15, -9, 8), '#5a8cff', 2100, (0, 0, 0), size=9)

# ================= gác xép =================
def gacxep():
    def van(X, Y):
        a = 1.9; i = np.floor(X / a); u = X / a - i - .5; dl = np.floor((Y + bam(i, 3) * 9) / 8.5); C, v = van_go(X + 7 * i, Y + 13 * dl, '#4a3122', '#7d573b', .9); C *= (.78 + .42 * bam(i, dl, 2))[..., None]; C = pha(C, tron(np.abs(u), .474, .490), '#120b0a'); e = np.abs(((Y + bam(i, 3) * 9) / 8.5) - dl - .5); C = pha(C, tron(e, .4955, .498), '#120b0a')
        for s in (-1, 1): d = np.hypot((u - s * .34) * a, (.5 - e) * 8.5 - .28); C = pha(C, tron(.075 - d, 0, .02), '#1c1514')
        # hình nhảy lò cò vẽ phấn
        ph = np.zeros(X.shape); k = .055
        for (x, y, w) in ((0, -7.6, 1), (0, -5.7, 1), (-.95, -3.8, 1), (.95, -3.8, 1), (0, -1.9, 1), (-.95, 0, 1), (.95, 0, 1), (0, 1.9, 1)): b = np.maximum(np.abs(X - x), np.abs(Y - y)); ph = np.maximum(ph, tron(k - np.abs(b - .95), 0, .03))
        r = np.hypot(X, Y - 3.8); ph = np.maximum(ph, tron(k - np.abs(r - .95), 0, .03)); C = pha(C, ph * (.35 + .5 * tron(nhieu(X, Y, 3.1, 4), .3, .7)), '#dfe6ee'); C = pha(C, tron(nhieu(X, Y, .3, 9), .55, .9) * .16, '#c9b49a'); return C.astype('f4'), (.55 + .3 * v).astype('f4')
    san_ve('san', -13, 13, -17, 17, van); g1, g2 = vl('xa', '#6a4329', .6, go=.3), vl('xa2', '#50311f', .7, go=.3)
    for s in (-1, 1):
        khoi((s * 9.55, -5.9, .42), (1.05, 11.9, .9), g1, .12); khoi((s * 9.5, 5.9, .42), (1.0, 11.5, .9), g2, .12); khoi((0, s * 11.55, .42), (20.2, 1.05, .9), g1 if s < 0 else g2, .12)
        for y in (-10.4, 0, 10.4): khoi((s * 9.55, y, .50), (1.25, .42, 1.06), vl('dai', '#3a3f4a', .4), .05); [cau((s * 9.55 + t * .4, y, 1.05), .09, vl('dinh', '#8a93a0', .35), seg=10) for t in (-1, 1)]
    # rương mở
    x, y = -6.8, 15.2; rm = vl('ruong', '#8a5228', .5, go=.28); sat = vl('satr', '#c79a4a', .35); khoi((x, y, 1.5), (5.4, 3.2, 3.0), rm, .14); khoi((x, y + 1.7, 4.0), (5.4, .5, 2.8), rm, .2, 0, .35); [khoi((x + t * 1.8, y - .02, 1.5), (.42, 3.3, 3.08), sat, .05) for t in (-1, 0, 1)]; khoi((x, y - 1.68, 2.2), (.9, .2, 1.0), sat, .06)
    for i in range(16): cau((x + rd.uniform(-2.2, 2.2), y + rd.uniform(-1, 1), 3.05 + rd.uniform(0, .35)), rd.uniform(.35, .6), vl('do' + str(i % 4), ['#d8b04a', '#5a8ab0', '#b0504a', '#7a9a5a'][i % 4], .6), seg=16)
    # ngựa bập bênh
    import hd_tac as H
    def ngua(P):
        Q = np.stack([P[..., 1], P[..., 2], P[..., 0]], -1); d = H.elip(Q, (0, 2.5, 0), (.75, .85, 1.7)); d = H.hoa(d, H.nang(Q, (0, 2.7, 1.2), (0, 4.4, 2.0), .62, .46), .25); d = H.hoa(d, H.nang(Q, (0, 4.5, 1.9), (0, 3.9, 3.0), .48, .33), .15)
        for s in (-1, 1): d = H.hoa(d, H.nang(Q, (s * .4, 4.9, 1.75), (s * .45, 5.4, 1.7), .15, .06), .06); d = H.hoa(d, H.nang(Q, (s * .5, 2.0, 1.1), (s * .75, .5, 1.5), .30, .2), .12); d = H.hoa(d, H.nang(Q, (s * .5, 2.0, -1.1), (s * .75, .5, -1.5), .30, .2), .12)
        return d
    tac(ngua, (-2.2, -1.2, .2), (3.6, 1.2, 5.6), .11, (1.4, 15.8, 0), vl('ngua', '#d8c4a0', .6), -.25)
    for s in (-1, 1): P_ = [Vector((1.4 + t * 2.9 * math.cos(-.25) - s * .75 * math.sin(.25), 15.8 - t * 2.9 * math.sin(.25) + s * .75, .12 + t * t * .8)) for t in np.linspace(-1, 1, 11)]; [que(p, q, .16, vl('bapbenh', '#a8473a', .4), .16, 10) for p, q in zip(P_, P_[1:])]
    khoi((1.2, 15.8, 3.32), (1.3, 1.6, .3), vl('yen', '#a8473a', .5), .12, -.25); [cau((1.0 - i * .36, 15.9 + .02 * i, 4.9 - i * .42), .3, vl('bom_', '#6a3a26', .9), (.8, 1.3, 1), seg=14) for i in range(-3, 4) if i > -3 and 0]
    # thùng giấy, khung tranh, đèn bão, quả cầu, đèn lồng
    tg_ = vl('thung', '#b58a58', .85, vai=.1)
    for (x, y, z, w, d, h, a) in ((7.6, 15.4, 1.5, 4.4, 3.4, 3.0, .12), (7.2, 15.6, 4.1, 3.2, 2.8, 2.2, -.15), (11.6, 14.0, 1.1, 2.6, 2.6, 2.2, .4), (-12.2, 9.6, 1.3, 2.8, 3.2, 2.6, .1), (12.2, -8.8, 1.0, 2.6, 3.0, 2.0, -.2)): khoi((x, y, z), (w, d, h), tg_, .05, a); khoi((x, y, z + h / 2 + .01), (w * .16, d + .02, .03), vl('bang', '#e2c890', .5), .01, a)
    for i, (w, h, c, a) in enumerate(((4.4, 5.6, '#4a7a8a', .14), (3.4, 4.2, '#b0604a', -.02))): khoi((-1.9 - i * 2.4, 19.2 - i * .5, h / 2), (w, .3, h), vl('khung', '#c79a4a', .4), .08, a, -.12); khoi((-1.9 - i * 2.4, 19.0 - i * .5, h / 2), (w - .7, .3, h - .7), vl('tranh' + str(i), c, .6), .02, a, -.12)
    x, y = -11.9, 1.6; tru((x, y, .25), .9, .5, vl('baosat', '#3a3f4a', .4), bo=.08); tru((x, y, 1.5), .62, 1.9, vl('baokinh', '#ffb04a', .3, phat=5.5), bo=.25, r2=.5); tru((x, y, 2.65), .8, .4, vl('baosat', '#3a3f4a', .4), bo=.08, r2=.3); vong((x, y, 3.0), .75, .06, vl('baosat', '#3a3f4a', .4), (math.pi / 2, 0, .4), 32)
    x, y = 11.9, 6.2; cau((x, y, 2.1), 1.35, vl('diacau', '#3f7f9a', .3, vai=.5)); vong((x, y, 2.1), 1.55, .09, sat, (math.pi / 2, .4, 0), 48); tru((x, y, .3), .8, .3, rm, bo=.08); que((x, y, .3), (x, y, .9), .12, sat)
    for (x, y, c) in ((-11.8, -4.4, '#a8473a'), (-11.9, -5.6, '#3f6a8a'), (11.8, -2.4, '#5a7a4a')): [khoi((x, y, .25 + i * .5), (2.4, 1.8, .42), vl('sach' + c + str(i), c if i % 2 else '#c9a86a', .6), .05, .2 * i) for i in range(3)]
    # vì kèo nghiêng, mạng nhện
    for s in (-1, 1): que((s * 13.6, 18, -1), (s * 5, 21, 13), .7, g2, .7, 8); que((s * 14.2, 4, -1), (s * 12.4, 6, 12), .55, g2, .55, 8)
    khoi((0, 22.6, 5), (44, .8, 16), vl('vachgo', '#3a261b', .8, go=.3), .1)
    troi('#4a5a8a', .85); den('POINT', (-11.0, 2.6, 4.0), '#ffae5a', 3600, shadow_soft_size=.9); den('AREA', (2, 1, 15), '#ffd9b0', 2500, size=12); cuaso((1.8, 1.0, 0), (.9, -.5, -1.05), 9.0, 11, '#9ab8ff', 8.0); den('POINT', (9, 11, 7), '#ff9a5a', 1100, shadow_soft_size=1)

# ================= bánh sinh nhật =================
def banhkem():
    global DUOI
    def kem(X, Y):
        r = np.hypot(X, Y); g = np.arctan2(Y, X); C = np.ones(X.shape + (3,), 'f4') * M('#f4a9bb'); xo = np.sin(r * 5.2 - g * 2 + .6 * nhieu(X, Y, .6, 2)); C = pha(C, tron(xo, -.6, 1) * .5, '#fbd0d8'); C = pha(C, tron(-xo, .5, 1) * .35, '#e58aa2')
        # vòng kem trắng và trái tim ở giữa
        C = pha(C, tron(.16 - np.abs(r - 8.1 - .14 * np.sin(g * 26)), 0, .05), '#fff6ee'); x, y = X / 2.15, (Y - .1) / 2.15; tim = (x * x + y * y - 1) ** 3 - x * x * y ** 3; C = pha(C, tron(-tim, 0, .02), '#d8425c'); C = pha(C, tron(.07 - np.abs(np.cbrt(tim)), 0, .06), '#fff6ee')
        mc = ['#ffd23a', '#5ec8e8', '#7fd06a', '#ff7a4a', '#a070d8', '#fff6ee']
        for i in range(420):
            q, a = 9.4 * math.sqrt(bam(i, 1)), bam(i, 2) * 6.283; x, y, t = math.cos(a) * q, math.sin(a) * q, bam(i, 4) * 3.14; b0, b1, c0, c1 = max(0, int((x - .4 + 10) * 52)), int((x + .4 + 10) * 52), max(0, int((y - .4 + 10) * 52)), int((y + .4 + 10) * 52)
            if b1 <= 0 or c1 <= 0: continue
            s = (slice(c0, c1), slice(b0, b1)); dx, dy = X[s] - x, Y[s] - y; u = np.clip(dx * math.cos(t) + dy * math.sin(t), -.13, .13); d = np.hypot(dx - u * math.cos(t), dy - u * math.sin(t)); bg = np.exp(-(np.hypot(dx - .05 - u * math.cos(t), dy + .07 - u * math.sin(t)) / .09) ** 2) * .4; C[s] = pha(pha(C[s], bg, '#b04a68'), tron(.075 - d, 0, .02), mc[i % 6]); C[s] = pha(C[s], tron(.025 - np.hypot(dx - u * math.cos(t) + .02, dy - u * math.sin(t) - .03), 0, .02) * .7, '#ffffff')
        return C.astype('f4'), np.full(X.shape, .42, 'f4')
    san_ve('san', -10, 10, -10, 10, kem); o = bpy.data.objects['san']; me = o.data; me.clear_geometry(); vv = [(10 * math.cos(a * math.pi / 60), 10 * math.sin(a * math.pi / 60), 0) for a in range(120)]; me.from_pydata([(0, 0, 0)] + vv, [], [(0, i + 1, (i + 1) % 120 + 1) for i in range(120)]); u = me.uv_layers.new()
    for li, l in enumerate(me.loops): q = me.vertices[l.vertex_index].co; u.data[li].uv = ((q.x + 10) / 20, (q.y + 10) / 20)
    tr_, hg = vl('kemtrang', '#fff0e2', .5), vl('kemhong', '#f08aa4', .45)
    tru((0, 0, -2.55), 10.35, 5.0, vl('cotbanh', '#f7d9b8', .8, vai=.12), bo=.2, v=128); tru((0, 0, -1.7), 10.40, .5, vl('mut', '#c4304a', .3), bo=0, v=128); tru((0, 0, -3.5), 10.40, .5, vl('mut', '#c4304a', .3), bo=0, v=128); tru((0, 0, -.3), 10.42, .55, hg, bo=.18, v=128)
    for i in range(36): a = i * math.pi / 18; l = .5 + .9 * bam(i, 7); que((math.cos(a) * 10.36, math.sin(a) * 10.36, -.3), (math.cos(a) * 10.42, math.sin(a) * 10.42, -.4 - l), .34, hg, .26, 12); cau((math.cos(a) * 10.42, math.sin(a) * 10.42, -.4 - l), .30, hg, seg=14)
    def bong_(x, y, z, k, m): tien([(1.0, 0), (1.06, .22), (.86, .42), (.90, .56), (.62, .80), (.62, .92), (.30, 1.18), (.04, 1.5)], (x, y, z), m, 20, k)
    for i in range(40):
        a = i * math.pi / 20
        if i % 5 == 0:   # dâu tây
            x, y = math.cos(a) * 9.95, math.sin(a) * 9.95; bong_(x, y, -.02, .62, tr_); HH = [(.50, 0), (.72, .16), (.70, .48), (.54, .92), (.30, 1.32), (.12, 1.50), (.01, 1.55)]; tien(HH, (x, y, .34), vl('dautay', '#dd2436', .25), 24, 1.05); [que((x, y, .44), (x + math.cos(k * .9) * 1.12, y + math.sin(k * .9) * 1.12, .30), .17, vl('cuong', '#58ab46', .5), .02, 6) for k in range(7)]; [cau((x + math.cos(t) * r_ * 1.05, y + math.sin(t) * r_ * 1.05, .34 + h_ * 1.05), .052, vl('hatdau', '#ffdf7a', .4), (1, 1, 1.35), seg=6) for j, (h_, r_, n_) in enumerate(((.22, .715, 10), (.46, .70, 10), (.70, .625, 9), (.94, .53, 7), (1.16, .41, 5))) for t in [(m_ + j % 2 * .5) * 6.283 / n_ for m_ in range(n_)]]
        else: bong_(math.cos(a) * 9.95, math.sin(a) * 9.95, -.02, .72, tr_)
    for i in range(48): a = i * math.pi / 24; cau((math.cos(a) * 10.9, math.sin(a) * 10.9, -4.7), .72, tr_ if i % 2 else hg, (1, 1, .8), seg=16)
    tru((0, 0, -5.25), 13.4, .3, vl('dia_', '#5ec8d8', .15), bo=.1, v=96); vong((0, 0, -5.1), 13.3, .16, vl('viendia', '#ffd98a', .3))
    # quà, mũ, cốc, bóng bay phía sau
    z = -5.6
    for (x, y, w, h, c, c2, a) in ((-10.8, 16.8, 5.2, 5.0, '#5a7fe0', '#ffd23a', .2), (-5.0, 19.4, 4.2, 7.4, '#3fb39a', '#fff0e2', -.1), (9.8, 17.2, 5.6, 4.6, '#a070d8', '#ff8ab0', -.25)):
        khoi((x, y, z + h / 2), (w, w, h), vl('qua' + c, c, .45), .12, a); khoi((x, y, z + h / 2), (w + .08, .8, h + .08), vl('no' + c2, c2, .4), .04, a); khoi((x, y, z + h / 2), (.8, w + .08, h + .08), vl('no' + c2, c2, .4), .04, a); [vong((x + s * .8, y, z + h + .7), .75, .22, vl('no' + c2, c2, .4), (math.pi / 2, 0, a + s * .5), 28) for s in (-1, 1)]
    for (x, y, c, h) in ((1.6, 18.2, '#ff7a4a', 8.6), (5.0, 21, '#ffd23a', 9.6)): tien([(2.0, 0), (.06, h)], (x, y, z), vl('mu' + c, c, .5), 40); [vong((x, y, z + h * t), 2.0 * (1 - t) + .02, .12, vl('mu2' + c, '#fff0e2', .5), a=40) for t in (.12, .4, .66)]; cau((x, y, z + h), .55, vl('mubong', '#ff8ab0', .9))
    for (x, y, zz, c) in ((-14.5, 21, 7, '#ff6a7a'), (-11.6, 23, 10, '#ffd23a'), (13.6, 22, 8, '#5ec8e8'), (16.0, 20, 5, '#ff9ac0')): cau((x, y, zz), 2.1, vl('bong' + c, c, .15), (1, 1, 1.18)); que((x, y, zz - 2.4), (x + .5, y, z), .04, vl('daybong', '#fff0e2', .6))
    for (x, y, c) in ((14.6, 4, '#ff7a4a'), (-14.8, -3, '#5a7fe0')): tru((x, y, z + 2.2), 1.7, 4.4, vl('coc' + c, c, .35), bo=.12, r2=2.1); tru((x, y, z + 4.3), 1.95, .2, vl('nuoc', '#ffb04a', .1), bo=0); que((x, y, z + 3), (x + .9, y + .6, z + 7.6), .18, vl('ongh', '#fff0e2', .4))
    def khan(X, Y):
        i, j = np.floor(X / 2.6), np.floor(Y / 2.6); a, b = (i % 2 == 0), (j % 2 == 0); C = np.ones(X.shape + (3,), 'f4') * M('#8a3f62'); C = pha(C, (a ^ b) * 1., '#b0608a'); C = pha(C, (a & b) * 1., '#d890b0'); C *= (.9 + .2 * nhieu(X, Y, .5, 2))[..., None]
        for i in range(260): x, y, t = (bam(i, 1) - .5) * 56, (bam(i, 2) - .5) * 56 + 2, bam(i, 3) * 3; u, v = (X - x) * math.cos(t) + (Y - y) * math.sin(t), -(X - x) * math.sin(t) + (Y - y) * math.cos(t); C = pha(C, (np.maximum(np.abs(u) / .42, np.abs(v) / .24) < 1) * 1., ['#ffd23a', '#5ec8e8', '#7fd06a', '#ff7a4a'][i % 4])
        return C.astype('f4'), np.full(X.shape, .9, 'f4')
    DUOI = (san_ve('duoi', -30, 30, -30, 34, khan, 12, -5.6), -5.6); troi('#7a4a8a', .62); den('AREA', (-3, 3, 14), '#ffe0c0', 2700, size=8); den('POINT', (11, 12, 8), '#ffb070', 2100, shadow_soft_size=.8); den('AREA', (-15, -8, 8), '#ff7ab8', 1700, (0, 0, 0), size=8); den('AREA', (14, -10, 8), '#8f8fff', 1100, (0, 0, 0), size=8)

# ================= bàn cờ =================
TOT = [(1.0, 0), (1.05, .25), (.95, .5), (.62, .7), (.5, 1.0), (.36, 1.9), (.62, 2.05), (.62, 2.2), (.40, 2.3), (.56, 2.55), (.64, 2.9), (.54, 3.25), (.28, 3.46), (.02, 3.5)]
TUONG = [(1.15, 0), (1.2, .3), (1.05, .6), (.7, .85), (.52, 1.4), (.40, 3.0), (.72, 3.2), (.72, 3.4), (.42, 3.55), (.66, 4.1), (.70, 4.5), (.50, 5.1), (.18, 5.5), (.24, 5.7), (.02, 5.95)]
HAU = [(1.3, 0), (1.35, .35), (1.15, .7), (.78, 1.0), (.56, 1.7), (.44, 3.6), (.82, 3.8), (.82, 4.05), (.48, 4.2), (.62, 5.0), (.95, 5.9), (.80, 5.95), (.45, 5.7), (.30, 6.1), (.30, 6.35), (.02, 6.55)]
XE = [(1.25, 0), (1.3, .35), (1.1, .65), (.82, .95), (.70, 1.5), (.64, 2.6), (.86, 2.9), (.98, 3.1), (.98, 3.9), (.72, 3.9), (.72, 3.45), (.02, 3.45)]
def banco():
    def ban(X, Y):
        o = 2.25; i, j = np.floor(X / o), np.floor(Y / o); q = ((i + j) % 2 == 0); A1, _ = van_go(X + 5 * i, Y + 3 * j, '#c9a26a', '#ecd2a0', 1.2, 2); B1, _ = van_go(Y + 5 * i, X + 7 * j, '#4a2318', '#7a3d28', 1.2, 5); C = np.where(q[..., None], B1, A1); C *= (.90 + .2 * bam(i, j))[..., None]; u, v = X / o - i - .5, Y / o - j - .5; C = pha(C, tron(np.maximum(np.abs(u), np.abs(v)), .484, .494), '#2a130e'); ra_ = np.maximum(np.abs(X), np.abs(Y)); b, _ = van_go(Y, X, '#2a4a50', '#3a666a', .5, 8); C = np.where((ra_ > 9.0)[..., None], b, C); return C.astype('f4'), np.where(ra_ > 9, .5, .16 + .1 * bam(i, j)).astype('f4')
    san_ve('san', -13, 13, -17, 17, ban); vien = vl('vienco', '#4a2016', .22, go=.25); vang_ = vl('vangco', '#d9a441', .3)
    vang_.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .7
    for s in (-1, 1): khoi((s * 9.72, 0, .26), (1.36, 20.9, .70), vien, .16); khoi((0, s * 9.72, .26), (18.2, 1.36, .70), vien, .16); khoi((s * 9.72, 0, .605), (.14, 19.4, .05), vang_, .01); khoi((0, s * 9.72, .605), (19.4, .14, .05), vang_, .01)
    for sx in (-1, 1):
        for sy in (-1, 1): khoi((sx * 9.72, sy * 9.72, .32), (1.5, 1.5, .80), vien, .16); cau((sx * 9.72, sy * 9.72, .74), .34, vang_, (1, 1, .5))
    for i in range(8): chu('ABCDEFGH'[i], ((i - 3.5) * 2.25, -9.36, .62), .42, vang_, day=.01); chu(str(i + 1), (-9.36, (i - 3.5) * 2.25, .62), .42, vang_, day=.01)
    tr_, dn = vl('quantrang', '#f0dcb4', .22), vl('quanden', '#3a1a22', .18)
    for (hs, x, y, m, k) in ((HAU, -7.6, 14.4, dn, 1.12), (TOT, -5.0, 13.2, tr_, 1.05), (TUONG, -4.2, 16.2, tr_, 1.1), (XE, .2, 14.8, dn, 1.12), (TOT, 2.6, 13.0, dn, 1.0), (TOT, -11.9, 9.4, tr_, .95), (TOT, 12.0, -7.4, dn, .9), (TUONG, 12.1, 4.6, dn, .85), (TOT, -12.0, -4.0, dn, .9)):
        tien(hs, (x, y, 0), m, 40, k); [vong((x, y, z * k), r * k, .07, vang_, a=36) for z, r in ((hs[2][1] + .05, hs[2][0] - .02),)]
        if hs is HAU: [cau((x + math.cos(a * .785) * .88 * k, y + math.sin(a * .785) * .88 * k, 6.0 * k), .15, vang_, seg=10) for a in range(8)]
        if hs is XE: [khoi((x + math.cos(a * 1.047) * .85 * k, y + math.sin(a * 1.047) * .85 * k, 4.1 * k), (.40, .42, .62), m, .06, a * 1.047) for a in range(6)]
    o = tien(TOT, (-12.0, 2.6, .85), tr_, 40, .85); o.rotation_euler = (math.pi / 2, 0, .5)
    # đồng hồ cờ, chồng sách, tách trà
    khoi((7.4, 15.4, 1.7), (6.0, 2.2, 3.4), vl('dhco', '#7a3a24', .3, go=.25), .3)
    for s in (-1, 1): tru((7.4 + s * 1.45, 14.24, 1.75), 1.12, .1, vl('matdh', '#fff4dc', .5, phat=.15), (math.pi / 2, 0, 0), .02, 48); vong((7.4 + s * 1.45, 14.2, 1.75), 1.14, .1, vang_, (math.pi / 2, 0, 0), 48); [khoi((7.4 + s * 1.45 + math.sin(a) * l / 2, 14.14, 1.75 + math.cos(a) * l / 2), (.09, .03, l), vl('kimdh', '#2a1a18', .5), .01, 0, 0, a) for a, l in ((.6 * s, .8), (2.2 - s, .55))]; tru((7.4 + s * 1.45, 15.4, 3.65 - .12 * (s > 0)), .34, .5, vang_, bo=.08, v=28)
    for i, (c, w) in enumerate((('#8a2f3a', 5.6), ('#2f5f7a', 5.0), ('#c79a4a', 4.4))): khoi((13.0, 11.4, .42 + i * .84), (3.6, w, .74), vl('sachco' + c, c, .55), .06, .1 - i * .12)
    x, y = 12.0, -1.6; tru((x, y, .12), 1.5, .2, tr_, bo=.08, v=48); tien([(.55, .1), (.95, .5), (1.15, 1.5), (1.18, 1.6), (1.0, 1.5), (.02, 1.45)], (x, y, .1), vl('tach', '#e8e0d0', .15), 48); tru((x, y, 1.42), 1.02, .04, vl('tra', '#a8542a', .08), bo=0, v=40); vong((x + 1.4, y, .95), .42, .11, vl('tach', '#e8e0d0', .15), (math.pi / 2, 0, 0), 28)
    khoi((0, 23.0, 5), (44, .8, 16), vl('tuongco', '#2a3f4a', .8), .1); khoi((-3, 21.6, 3.4), (18, 2.4, .4), vien, .08); [khoi((-10.6 + i * 1.05, 21.4, 5.2 + .3 * bam(i, 3)), (.86, 1.9, 3.2 + .6 * bam(i, 3)), vl('gs' + str(i % 5), ['#7a3a2a', '#2f5f5a', '#b08a3a', '#4a3a6a', '#8a5a3a'][i % 5], .6), .05) for i in range(14)]
    troi('#3f5f7a', .5); den('AREA', (-4, 2, 14), '#ffdcaa', 2600, size=6); den('POINT', (-11, 13, 9), '#ffb060', 1700, shadow_soft_size=.8); den('AREA', (15, -8, 8), '#6fc0ff', 1500, (0, 0, 0), size=8)

# ================= phòng khách =================
def phongkhach():
    def tham(X, Y):
        W_, V_ = 9.0, 11.0; bx = np.minimum(W_ - np.abs(X), V_ - np.abs(Y)); C = np.ones(X.shape + (3,), 'f4') * M('#a8322e'); C = pha(C, tron(bx, 2.6, 2.62), '#8a2430')
        # hoa văn lặp ở lòng thảm
        a = 2.2; i, j = np.floor(X / a), np.floor(Y / a); u, v = X / a - i - .5, Y / a - j - .5; lech = (j % 2) * .5; u = X / a + lech - np.floor(X / a + lech) - .5; r = np.hypot(u, v); g = np.arctan2(u, v); lg = tron(bx, 2.6, 2.62); C = pha(C, lg * tron(.20 * (.6 + .4 * np.cos(g * 6)) - r, 0, .015), '#e0a24a'); C = pha(C, lg * tron(.055 - r, 0, .015), '#24506a'); C = pha(C, lg * tron(.018 - np.abs(np.abs(u) + np.abs(v) - .42), 0, .01) * .8, '#d97a4a')
        # huy hiệu giữa
        r = np.hypot(X / 3.4, Y / 4.4); g = np.arctan2(X / 3.4, Y / 4.4); R = 1 + .07 * np.cos(g * 16); C = pha(C, tron(R - r, 0, .02), '#24506a'); C = pha(C, tron(R * .92 - r, 0, .02), '#e8c07a'); C = pha(C, tron(R * .86 - r, 0, .02), '#b8443a'); C = pha(C, tron(.62 * (.72 + .28 * np.cos(g * 8)) - r, 0, .02), '#e8c07a'); C = pha(C, tron(.50 * (.72 + .28 * np.cos(g * 8)) - r, 0, .02), '#24506a'); C = pha(C, tron(.16 - r, 0, .02), '#e8c07a')
        # ba đường viền
        for lo, hi, c in ((0, .5, '#24506a'), (.5, .62, '#e8c07a'), (2.3, 2.42, '#e8c07a'), (2.42, 2.6, '#24506a')): C = pha(C, ((bx > lo) & (bx <= hi)) * 1., c)
        t = np.where(W_ - np.abs(X) < V_ - np.abs(Y), Y, X); m = ((bx > .62) & (bx <= 2.3)); q = np.abs((t / 1.5) % 1 - .5) * 1.5; h = np.abs(bx - 1.46); C = pha(C, m * 1., '#c9553a'); C = pha(C, m * tron(.52 - (q + h * .9), 0, .03), '#24506a'); C = pha(C, m * tron(.30 - (q + h * .9), 0, .03), '#e8c07a')
        soi = .84 + .16 * np.sin(Y * 42) * .5 + .16 * np.random.RandomState(1).rand(*X.shape); C = C * soi[..., None] * (.86 + .28 * nhieu(X, Y, .35, 3))[..., None]
        a = 1.3; k = np.floor(X / a); w1, _ = van_go(X + 3 * k, Y + 11 * k, '#7a5236', '#a97a50', .9, 4); w1 *= (.8 + .35 * bam(k, np.floor((Y + 5 * bam(k, 2)) / 6)))[..., None]; w1 = pha(w1, tron(np.abs(X / a - k - .5), .482, .494), '#2a1810'); ng_ = bx < 0; C = np.where(ng_[..., None], w1, C)
        tua = ng_ & (np.abs(X) < W_) & (np.abs(Y) < V_ + 1.7) & (np.abs((X * 3.2) % 1 - .5) < .33); C = np.where(tua[..., None], M('#efd9ac') * (.7 + .5 * np.random.RandomState(4).rand(*X.shape))[..., None], C); return C.astype('f4'), np.where(ng_ & ~tua, .35, .97).astype('f4')
    san_ve('san', -13, 13, -17, 17, tham); r1, r2_ = vl('thung1', '#e8b64a', .7), vl('thung2', '#c4483f', .7)
    # dây thừng xoắn viền thảm
    for s in (-1, 1):
        for i in range(56): o = cau((s * 9.42, -11.3 + i * .411, .30), .36, r1 if i % 2 else r2_, (1, .62, 1), seg=14); o.rotation_euler = (0, 0, .62)
        for i in range(45): o = cau((-9.04 + i * .411, s * 11.42, .30), .36, r1 if i % 2 else r2_, (.62, 1, 1), seg=14); o.rotation_euler = (0, 0, -.62)
    for sx in (-1, 1):
        for sy in (-1, 1): cau((sx * 9.42, sy * 11.42, .42), .62, r1); [que((sx * 9.6, sy * 11.6, .35), (sx * (10.4 + .35 * k), sy * (12.7 - .35 * k), .12), .13, r2_ if k % 2 else r1, .16, 8) for k in range(-1, 4)]
    # ghế dài phía sau
    nm = vl('sofa', '#2f7a7a', .92, vai=.14); khoi((0, 20.5, 1.6), (32, 7, 3.2), nm, .6, doan=6); [khoi((-9.4 + i * 9.4, 18.8, 3.9), (9.1, 6.6, 1.9), nm, .7, doan=7) for i in range(3)]; khoi((0, 23.4, 7), (32, 2.4, 8), nm, .9, doan=7)
    for (x, y, c, a) in ((-10.2, 20.6, '#f2b33d', .5), (10.6, 20.8, '#e2684a', -.4)): khoi((x, y, 7.0), (4.4, 1.6, 4.2), vl('goi' + c, c, .9, vai=.1), .75, a, -.3, .2, doan=7)
    # mèo cam nằm rình
    import hd_tac as H
    def meo(P):
        Q = np.stack([P[..., 0], P[..., 2], -P[..., 1]], -1); d = H.elip(Q, (.6, 1.5, -1.2), (3.0, 1.6, 1.8)); d = H.hoa(d, H.elip(Q, (-1.7, 2.5, .8), (1.45, 1.25, 1.2)), .35); d = H.hoa(d, H.elip(Q, (-1.75, 2.15, 1.8), (.72, .48, .42)), .15)
        for s in (-1, 1): d = H.hoa(d, H.latai(Q, (-1.7 + s * .85, 3.3, .6), 0, 0, s * -.25, 1.25, .62, .14, .1), .12); d = H.hoa(d, H.nang(Q, (-1.7 + s * .9, 1.0, .3), (-1.7 + s * 1.0, .42, 2.5), .55, .50), .2)
        return H.hoa(d, H.ongcong(Q, [(3.3, 1.2, -1.4), (4.3, .8, -.4), (4.2, .6, 1.0), (3.0, .5, 1.8)], [.45, .4, .38, .34]), .2)
    o = tac(meo, (-4, -3.4, -.4), (5.2, 3.4, 5.2), .13, (1.4, 17.8, 4.75), vl('meocam', '#d9853a', .95, vai=.12)); m2, m3 = vl('meotrang', '#f7e6cf', .95), vl('meosoc', '#a8551f', .95); o.data.materials.append(m2); o.data.materials.append(m3)
    for q in o.data.polygons:
        x, y, z = q.center; dau_ = math.hypot((x + 1.75) / .9, (z - 2.1) / .62) < 1 and y < -1.2; q.material_index = 1 if dau_ or (y < -2.35 and z < 1.1) else 2 if (z > 1.9 and x > -.4 and math.sin(x * 4.2) > .45) or (x < -.4 and z > 3.0 and abs(math.sin((x + 1.7) * 5)) < .35 and y > -1.9) or (x > 2.9 and z < 1.6 and math.sin(y * 4 + x * 3) > .4) else 0
    for s in (-1, 1): cau((1.4 - 1.7 + s * .58, 17.8 - 1.92, 4.75 + 2.72), .27, vl('matmeo', '#c8ff5a', .2, phat=6), (1, .5, .8)); cau((1.4 - 1.7 + s * .58, 17.8 - 2.07, 4.75 + 2.72), .13, vl('conguoi', '#0a0a0a', .2), (.45, .4, 1.4), seg=14)
    cau((-.35, 17.8 - 2.24, 4.75 + 2.36), .13, vl('muimeo', '#d8606a', .4), (1.2, .7, .8), seg=14)
    # điều khiển, bắp rang, dép, cuộn len
    khoi((-11.8, 1.6, .42), (1.7, 5.2, .8), vl('dk', '#2a2a34', .4), .22, .08); [tru((-11.8 + (i % 3 - 1) * .45, -.2 + (i // 3) * .55, .84), .17, .1, vl('dkn' + str(i % 4), ['#e2574c', '#dfe4ea', '#5ec8a8', '#f2b33d'][i % 4], .5), bo=.03, v=16) for i in range(12)]
    x, y = 11.9, 5.2; tien([(1.1, 0), (1.5, 1.2), (1.95, 2.3), (1.85, 2.4), (.02, 2.0)], (x, y, 0), vl('bat', '#3f6fb5', .3), 48); [cau((x + rd.gauss(0, .75), y + rd.gauss(0, .75), 2.2 + rd.uniform(0, .6)), rd.uniform(.26, .42), vl('bap' + str(i % 2), '#fff0c4' if i % 2 else '#ffd98a', .8), seg=10) for i in range(34)]; [cau((x + rd.uniform(-1.4, 1.2), y - 2.6 + rd.uniform(-1, 1), .25), .3, vl('bap1', '#fff0c4', .8), seg=10) for i in range(7)]
    for (x, y, a) in ((11.6, -6.6, .35), (12.4, -9.4, .05)): khoi((x, y, .22), (1.8, 4.0, .44), vl('de', '#e8d9c0', .8), .2, a); tac(lambda P: np.maximum(H.elip(P, (0, .7, .3), (1.05, 1.4, 1.1)), -H.elip(P, (0, .1, .3), (.85, 1.5, .85))), (-1.2, -.8, .3), (1.2, 2.2, 1.6), .1, (x, y, 0), vl('dep', '#6a8ad0', .95, vai=.2), a)
    for (x, y, c, r) in ((-11.7, -6.8, '#8a5bb0', 1.25), (-12.0, 8.6, '#5fb0a0', 1.05)):
        cau((x, y, r), r, vl('len' + c, c, .95)); [vong((x, y, r), r * 1.0, .07, vl('len2' + c, c, .95), (rd.uniform(0, 3), rd.uniform(0, 3), rd.uniform(0, 3)), 40, 6) for _ in range(12)]
    troi('#4a3a6a', .5); den('AREA', (-3, 2, 15), '#ffd2a0', 2300, size=8); den('POINT', (12.5, 14.5, 9), '#ffb060', 2700, shadow_soft_size=1.0); den('AREA', (-15, -11, 7), '#5f9fff', 2900, (0, 0, 0), size=7)

# ================= xưởng đồ chơi =================
def xuong():
    def thep(X, Y):
        a = 3.0; i, j = np.floor(X / a), np.floor((Y + 1.5) / a); u, v = X / a - i - .5, (Y + 1.5) / a - j - .5; C = np.ones(X.shape + (3,), 'f4') * M('#4f5d70'); C *= (.86 + .26 * bam(i, j))[..., None]
        # gân chống trượt
        p = .38; e, f = np.floor(X / p), np.floor(Y / p); x, y = X / p - e - .5, Y / p - f - .5; g = np.where((e + f) % 2 == 0, .785, -.785); s, t = x * np.cos(g) + y * np.sin(g), -x * np.sin(g) + y * np.cos(g); gan_ = tron(1 - np.hypot(s / .40, t / .13), 0, .3); C = pha(C, gan_ * .45, '#8494a8'); C = C * (1 - .35 * tron(1 - np.hypot(s / .46, (t + .10) / .15), 0, .3) * (1 - gan_))[..., None]
        C = pha(C, tron(np.maximum(np.abs(u), np.abs(v)), .484, .493), '#1f2530')
        for sx in (-1, 1):
            for sy in (-1, 1): C = pha(C, tron(.10 - np.hypot(u * a - sx * 1.28, v * a - sy * 1.28), 0, .02), '#a4b0bf')
        soc = (np.floor((X + Y) / .55) % 2 == 0); vang_ = np.where(soc[..., None], M('#f2b52a'), M('#1d1c22'))
        for y0 in (3.6, -3.4):   # hai băng chuyền
            d = np.abs(Y - y0); C = np.where(((d < 1.72) & (d > 1.36) & (np.abs(X) < 9.1))[..., None], vang_ * .9, C); C = np.where(((d <= 1.36) & (np.abs(X) < 9.1))[..., None], M('#23262e'), C)
        for (x, y) in ((6.4, 3.6), (-6.4, -3.4)): d = np.maximum(np.abs(X - x), np.abs(Y - y)); C = np.where(((d < 1.95) & (d > 1.60))[..., None], vang_, C)
        dau_ = tron(nhieu(X, Y, .5, 6), .70, .84) * .4; C = pha(C, dau_, '#1a1c22'); ri = tron(nhieu(X, Y, 1.4, 9), .78, .9) * .3; C = pha(C, ri, '#9a5a34'); return C.astype('f4'), (.42 - .2 * gan_ + .1 * dau_).clip(.1, 1).astype('f4')
    san_ve('san', -13, 13, -17, 17, thep); vg, dn, th = vl('vang', '#f2b52a', .4), vl('dens', '#23232b', .5), vl('thep_', '#8a98aa', .3)
    th.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .7
    for s in (-1, 1):   # lan can sọc
        for i in range(14):
            y = -10.7 + i * 1.645
            if abs(y - 3.6) < 1.5 or abs(y + 3.4) < 1.5: continue
            khoi((s * 9.5, y, .36), (.88, 1.62, .76), vg if i % 2 else dn, .10)
        for i in range(11): khoi((-8.2 + i * 1.64, s * 11.5, .36), (1.61, .88, .76), vg if i % 2 else dn, .10)
        for y0 in (3.6, -3.4): khoi((s * 10.4, y0, 1.05), (2.6, 3.5, 2.1), th, .2); khoi((s * 9.08, y0, .72), (.16, 2.7, 1.44), vl('mieng', '#0c0d12', .9), .03); khoi((s * 10.4, y0, 2.2), (2.2, 2.6, .3), vg, .08); cau((s * 10.4, y0, 2.5), .34, vl('coihu', '#ff5a3a', .3, phat=2.5))
    for sx in (-1, 1):
        for sy in (-1, 1): tru((sx * 9.5, sy * 11.5, .48), .74, 1.0, th, bo=.14, v=6)
    # bánh răng trên vách
    def rang(x, y, z, R, n, m, a=0):
        tru((x, y, z), R, .9, m, (math.pi / 2, 0, 0), .08, 64); [khoi((x + math.cos(a + i * 6.283 / n) * R, y, z + math.sin(a + i * 6.283 / n) * R), (R * .30, .86, R * .26), m, .06, 0, 0, -(a + i * 6.283 / n)) for i in range(n)]; tru((x, y - .5, z), R * .68, .3, vl('rang2', '#3a4250', .5), (math.pi / 2, 0, 0), .05, 48); tru((x, y - .7, z), R * .24, .7, vg, (math.pi / 2, 0, 0), .06, 28); [khoi((x + math.cos(k * 1.257 + a) * R * .45, y - .62, z + math.sin(k * 1.257 + a) * R * .45), (R * .5, .24, R * .14), m, .04, 0, 0, -(k * 1.257 + a)) for k in range(5)]
    khoi((0, 21.4, 5), (44, 1, 18), vl('vachx', '#2f3a4a', .6), .1); rang(-8.4, 19.6, 4.2, 3.3, 14, vl('dongr', '#c98a3a', .35)); rang(-2.6, 19.8, 6.4, 2.4, 11, th, .2); rang(1.2, 19.5, 3.2, 1.9, 9, vl('dor', '#c4483f', .4), .1)
    # thùng linh kiện: lò xo, chìa vặn, tai chuột
    for (x, y, c, a) in ((5.4, 14.6, '#3f7fb5', .1), (9.4, 15.0, '#2f9e7a', -.12)):
        R = Matrix.Rotation(a, 3, 'Z'); [khoi(tuple(Vector((x, y, 1.15)) + R @ Vector(v)), s, vl('khay' + c, c, .45), .06, a) for v, s in (((0, -1.6, 0), (3.6, .24, 2.3)), ((0, 1.6, 0), (3.6, .24, 2.3)), ((-1.7, 0, 0), (.24, 3.2, 2.3)), ((1.7, 0, 0), (.24, 3.2, 2.3)))]; khoi((x, y, .9), (3.3, 3.0, 1.6), dn, .05, a)
        for i in range(15): p = Vector((x + rd.uniform(-1.2, 1.2), y + rd.uniform(-1.1, 1.1), 2.0 + rd.uniform(0, .6))); (cau(tuple(p), .42, vl('taic' + str(i % 2), '#b9c2cc' if i % 2 else '#f3a5a0', .4), (1, .3, 1), (rd.uniform(0, 1), 0, rd.uniform(0, 3)), 14) if x < 7 else vong(tuple(p), .36, .12, vl('chia', '#e8b64a', .3), (rd.uniform(0, 3), rd.uniform(0, 3), 0), 20, 8))
    # cánh tay máy
    P_ = [Vector((-13.2, 13.4, 0)), Vector((-13.0, 13.4, 3.4)), Vector((-10.4, 12.8, 6.4)), Vector((-7.2, 12.6, 4.2))]; tru((-13.2, 13.4, .5), 1.7, 1.0, dn, bo=.15); [que(p, q, .62, vg, .5, 24) for p, q in zip(P_, P_[1:])]; [cau(tuple(p), .85, dn) for p in P_[1:3]]; cau(tuple(P_[3]), .6, th); [que(P_[3], P_[3] + Vector((s * .7, 0, -1.0)), .16, th, .12, 10) for s in (-1, 1)]
    # ống, thùng phuy, bảng điều khiển, chuột dở dang
    for (x, y, c) in ((-11.9, -7.6, '#c4483f'), (-12.2, -10.2, '#3f7fb5'), (12.0, 8.4, '#2f9e7a')): tru((x, y, 1.4), 1.15, 2.8, vl('phuy' + c, c, .4), bo=.1, v=40); [vong((x, y, z), 1.16, .09, vl('phuy' + c, c, .4), a=40, b=8) for z in (.9, 1.9)]
    khoi((12.0, -8.6, 1.0), (2.4, 4.2, 2.0), th, .15); khoi((11.7, -8.6, 2.1), (2.2, 3.8, .3), dn, .06, 0, 0, -.25); [cau((11.3 + (i % 2) * .8, -9.9 + (i // 2) * .85, 2.36 + (i % 2) * .2), .20, vl('led' + str(i % 4), ['#ff5a3a', '#ffd23a', '#5aff9a', '#5ec8ff'][i % 4], .3, phat=4), (1, 1, .6), seg=14) for i in range(8)]
    for x in (-13.4, 13.4): [que((x, -14, z), (x, 20, z), .34, vl('ong' + str(z), c, .35), .34, 18) for z, c in ((.4, '#c98a3a'), (1.3, '#5a7a9a'))]
    troi('#4a5f8a', .55); den('AREA', (-3, 3, 14), '#ffe2b8', 2700, size=7); den('POINT', (3, 16.4, 7), '#ff9a4a', 2300, shadow_soft_size=.8); den('AREA', (15, -8, 8), '#5fc0ff', 1900, (0, 0, 0), size=8); den('AREA', (-15, 8, 8), '#ffb060', 1100, (0, 0, 0), size=8)
