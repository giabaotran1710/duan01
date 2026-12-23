"""Heo đại chiến: tạc heo, chuột dây cót và đồ lặt vặt bằng trường khoảng cách (numpy), xuất lưới nén.
Chạy: python3 tool/blender/hd_tac.py game/heodaichien/hd-mau.js [tên...]
Hệ trục: x ngang, y lên, z ra trước (mũi heo). Đơn vị bằng đơn vị sân trong hd-luat.js."""
import numpy as np, sys, json, base64
from skimage.measure import marching_cubes
A = np.array
# ---------- phép tạc ----------
def tru(P, c): return P - A(c, float)
def elip(P, c, r):
    q = tru(P, c); r = A(r, float); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cau(P, c, r): return np.linalg.norm(tru(P, c), axis=-1) - r
def nang(P, a, b, r1, r2=None):
    a = A(a, float); b = A(b, float); r2 = r1 if r2 is None else r2; ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(P - a - t[..., None] * ab, axis=-1) - (r1 + (r2 - r1) * t)
def hop(P, c, h, r=0):
    q = np.abs(tru(P, c)) - (A(h, float) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def tru_z(P, c, rx, ry, h, bo=.03):   # trụ dọc trục z, mép bo
    q = tru(P, c); m = min(rx, ry); d = (np.hypot(q[..., 0] / rx, q[..., 1] / ry) - 1) * m + bo; e = np.abs(q[..., 2]) - h + bo; return np.minimum(np.maximum(d, e), 0) + np.hypot(np.maximum(d, 0), np.maximum(e, 0)) - bo
def xoay(P, c, rx=0, ry=0, rz=0):     # đưa điểm về hệ của mảnh đã xoay quanh c
    q = tru(P, c)
    for g, i, j in ((rz, 0, 1), (ry, 2, 0), (rx, 1, 2)):
        if g: k, s = np.cos(g), np.sin(g); a, b = q[..., i].copy(), q[..., j].copy(); q[..., i] = k * a + s * b; q[..., j] = -s * a + k * b
    return q
def hoa(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def khoet(a, b, k=.02): return -hoa(-a, b, k)
def ongcong(P, pts, r):
    d = np.full(P.shape[:-1], 9.); n = len(pts)
    for i in range(n - 1): d = np.minimum(d, nang(P, pts[i], pts[i + 1], r[i], r[i + 1]))
    return d
def latai(P, c, rx, ry, rz, dai, rong, day, cong=0, nhon=1.0):   # chiếc tai: phiến lá mỏng, cong về trước
    q = xoay(P, c, rx, ry, rz); y = q[..., 1] / dai; w = rong * np.sqrt(np.clip(1 - np.clip(y, 0, 1) ** (1.5 * nhon), 0, 1)) * (.72 + .5 * np.clip(y, 0, 1) * (1 - np.clip(y, 0, 1)) * 2)
    z = q[..., 2] - cong * np.clip(y, 0, 1.2) ** 2; dx = np.abs(q[..., 0]) - w; dy = np.maximum(-q[..., 1] - .05, q[..., 1] - dai); d2 = np.maximum(dx, dy) * .8
    lom = .5 * day * np.exp(-(q[..., 0] / (rong * .55 + 1e-3)) ** 2); e = np.abs(z + lom * .5) - day; return np.minimum(np.maximum(d2 + day * .6, e), 0) + np.hypot(np.maximum(d2 + day * .6, 0), np.maximum(e, 0)) - day * .6
def tron(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mau(h): h = h.lstrip('#'); return A([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def pha(C, m, h): return C * (1 - m[..., None]) + mau(h) * m[..., None]

# ---------- lấy lưới ----------
def luoi(sdf, lo, hi, b):
    lo = A(lo, float); hi = A(hi, float); n = np.ceil((hi - lo) / b).astype(int) + 1; g = [lo[i] + np.arange(n[i]) * b for i in range(3)]; P = np.stack(np.meshgrid(*g, indexing='ij'), -1); D = np.empty(P.shape[:-1])
    for i in range(0, n[0], 24): D[i:i + 24] = sdf(P[i:i + 24])
    v, f, _, _ = marching_cubes(D, 0, spacing=(b,) * 3); v = v + lo; e = .004
    for _ in range(2):   # kéo đỉnh về đúng mặt rồi lấy pháp tuyến từ trường
        N = np.stack([sdf(v + e * np.eye(3)[i]) - sdf(v - e * np.eye(3)[i]) for i in range(3)], -1) / (2 * e); L = np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6); v = v - np.clip(sdf(v)[:, None] / L, -b * .5, b * .5) * N / L
    N = np.stack([sdf(v + e * np.eye(3)[i]) - sdf(v - e * np.eye(3)[i]) for i in range(3)], -1); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9)
    # gộp đỉnh quá gần (tam giác vụn)
    k = np.round(v / (b * .42)).astype(int); _, idx, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); v = v[idx]; N = N[idx]; f = inv[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    a = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); 
    if (a * N[f[:, 0]]).sum() < 0: f = f[:, ::-1]
    return v, N, f
MAU = {}
def dong(ten, bo, kem=None):
    """bo: danh sách (sdf, tô màu, lo, hi, bước). Tô màu trả (rgb, nhám 0..1, kim loại 0..1)."""
    V = []; NN = []; F = []; C = []; M = []; SO = []; n = 0
    for sdf, to, lo, hi, b in bo:
        v, N, f = luoi(sdf, lo, hi, b); kq = to(v, N); c, nh, kl = kq[:3]; SO.append(kq[3] if len(kq) > 3 else np.full((len(v), 3), -1.)); V.append(v); NN.append(N); F.append(f + n); C.append(np.clip(c, 0, 1)); M.append(np.stack([np.broadcast_to(nh, len(v)), np.broadcast_to(kl, len(v))], -1)); n += len(v)
    V = np.concatenate(V); NN = np.concatenate(NN); F = np.concatenate(F); C = np.concatenate(C); M = np.concatenate(M); q = 12000; b6 = lambda a: base64.b64encode(a.tobytes()).decode()
    MAU[ten] = dict(q=q, p=b6(np.round(V * q).astype('<i2')), n=b6(np.round(NN * 127).astype('i1')), c=b6(np.round(np.concatenate([C, M], -1) * 255).astype('u1')), i=b6(F.astype('<u2')), **(kem or {}))
    if kem and 'ms' in kem: MAU[ten]['s'] = b6(np.round(np.clip(np.concatenate(SO) / .10, -1, 1) * 127).astype('i1'))
    print(f'{ten:9s} {len(V):6d} đỉnh {len(F):6d} tam giác'); return V, NN, F, C, M

# ---------- heo ----------
def heo(kieu):
    K = dict(gom=dict(than=(.62, .57, .74), y=.66, dau=.45, dz=.40, mui=(.215, .165), tai='gap', chan=.155, buoc=.038), caosu=dict(than=(.66, .62, .66), y=.68, dau=.50, dz=.26, mui=(.235, .19), tai='tron', chan=.17, buoc=.040), sat=dict(than=(.62, .54, .78), y=.68, dau=.46, dz=.42, mui=(.23, .19), tai='nhon', chan=.165, buoc=.034), kinh=dict(than=(.58, .58, .76), y=.68, dau=.42, dz=.44, mui=(.19, .15), tai='dai', chan=.13, buoc=.038))[kieu]
    tx, ty, tz = K['than']; y0 = K['y']; dz = K['dz']; dau = K['dau']; mz = dz + dau + .10; my = y0 + .02; mr = K['mui']
    def tai(P):
        d = None
        for s in (-1, 1):
            if K['tai'] == 'gap': e = latai(P, (s * .27, y0 + .36, dz - .02), .32, s * -.25, s * -.42, .36, .17, .035, .14)
            elif K['tai'] == 'tron': e = latai(P, (s * .33, y0 + .36, dz - .04), .10, s * -.2, s * -.62, .26, .20, .045, .06, 2.6)
            elif K['tai'] == 'nhon': e = latai(P, (s * .27, y0 + .33, dz - .02), .05, s * -.35, s * -.36, .38, .16, .04, .03, .8)
            else: e = latai(P, (s * .23, y0 + .34, dz - .06), -.30, s * -.3, s * -.34, .46, .13, .034, -.06, 1.2)
            d = e if d is None else np.minimum(d, e)
        return d
    def than(P):
        d = elip(P, (0, y0, -.04), (tx, ty, tz)); d = hoa(d, cau(P, (0, y0 + .05, dz), dau), .22)
        for s in (-1, 1): d = hoa(d, cau(P, (s * .21, y0 - .10, dz + .20), .20), .12)   # má phính
        return d
    def sdf(P):
        d = than(P); d = hoa(d, tai(P), .055)
        d = hoa(d, tru_z(P, (0, my, mz - .06), mr[0], mr[1], .13, .045), .06)
        for s in (-1, 1): d = khoet(d, elip(P, (s * mr[0] * .40, my + .005, mz + .08), (.036, .056, .055)), .018)
        for s in (-1, 1):
            for z in (.36, -.38): r = K['chan']; q = nang(P, (s * .33, .02, z), (s * .29, .34, z * .92), r * .92, r * 1.15); q = np.maximum(q, -(P[..., 1] - 0)); d = hoa(d, q, .07)
        g = np.linspace(0, 1, 22); an = g * 2 * np.pi * 1.45; R = .085 * (1 - .25 * g); pts = np.stack([np.sin(an) * R, y0 + .12 + .085 - np.cos(an) * R + g * .03, -.04 - tz - .015 - g * .17], -1); d = hoa(d, ongcong(P, pts, .040 - .012 * g), .03)
        # miệng cười mảnh dưới mũi
        for s in (-1, 1): m = ongcong(P, [(0, my - mr[1] - .075, mz - .10), (s * .09, my - mr[1] - .085, mz - .135), (s * .17, my - mr[1] - .045, mz - .20)], [.012, .012, .010]); d = khoet(d, m, .012)
        kh = hop(P, (0, y0 + ty + .02, -.12), (.034, .16, .19), .03); d = khoet(d, kh, .028)      # khe bỏ xu
        if kieu == 'sat':
            d = np.minimum(d, np.maximum(than(P) - .022, np.abs(P[..., 2] + .12) - .055) + 0)          # đai thép giữa thân
            for z in (-.12,):
                for a in np.linspace(-1.9, 1.9, 9):
                    if abs(a) < .3: continue
                    d = np.minimum(d, cau(P, (np.sin(a) * (tx + .022), y0 + np.cos(a) * (ty + .022), z), .030))
            for s in (-1, 1):
                for y, z in ((y0 + .28, .12), (y0 - .22, .10), (y0 + .28, -.42), (y0 - .2, -.44)): x = s * np.sqrt(max(.01, 1 - ((y - y0) / ty) ** 2 - ((z + .04) / tz) ** 2)) * tx; d = np.minimum(d, cau(P, (x, y, z), .030))
        if kieu == 'caosu': 
            for z in (-.34, -.45): d = np.minimum(d, np.maximum(than(P) - .016, np.abs(P[..., 2] - z) - .022))
        return d
    def to(v, N):
        x, y, z = v.T; n = len(v); C = np.ones((n, 3)); khe = tron(-hop(v, (0, y0 + ty + .02, -.12), (.045, .17, .20), .03), -.012, .006); mui = tron(z, mz - .055, mz - .03) * (np.hypot(x / mr[0], (y - my) / mr[1]) < 1.15); lo = np.zeros(n)
        for s in (-1, 1): lo = np.maximum(lo, tron(-elip(v, (s * mr[0] * .40, my + .005, mz + .08), (.040, .060, .07)), -.012, .008))
        ma = np.zeros(n)
        for s in (-1, 1): ma = np.maximum(ma, np.exp(-(((x - s * .33) / .105) ** 2 + ((y - y0 + .07) / .085) ** 2)) * (z > .3))
        td = tai(v); tr = tron(-td, -.02, .02); long = tr * tron(N[:, 2], .05, .55); mong = tron(-y, -.115, -.085); mieng = np.zeros(n)
        for s in (-1, 1): mieng = np.maximum(mieng, tron(-ongcong(v, [(0, my - mr[1] - .075, mz - .10), (s * .09, my - mr[1] - .085, mz - .135), (s * .17, my - mr[1] - .045, mz - .20)], [.012, .012, .010]), -.012, .006))
        g = tron(y, .05, 1.2)
        if kieu == 'gom':
            C = pha(C, np.ones(n), '#f2758f'); C = pha(C, 1 - g, '#dd5674'); C = pha(C, ma * .85, '#ff3f68'); C = pha(C, mui.astype(float), '#ff9fb0'); C = pha(C, long * .9, '#ffb3bf'); C = pha(C, mong, '#a8324f'); nh, kl = np.full(n, .17), np.zeros(n); toi = '#5c1530'
        elif kieu == 'caosu':
            C = pha(C, np.ones(n), '#ffc21a'); C = pha(C, 1 - g, '#f08a00'); C = pha(C, ma * .9, '#ff6a2a'); C = pha(C, mui.astype(float), '#ff8a1f'); C = pha(C, long * .9, '#ff9d2e'); C = pha(C, mong, '#e05a10'); vg = np.maximum(tron(.022 - np.abs(z + .34), -.004, .006), tron(.022 - np.abs(z + .45), -.004, .006)); C = pha(C, vg * (y > .1), '#ff7a1a'); nh, kl = np.full(n, .46), np.zeros(n); toi = '#7a2c05'
        elif kieu == 'sat':
            C = pha(C, np.ones(n), '#8fa3b5'); C = pha(C, 1 - g, '#62768a'); dai = tron(.058 - np.abs(z + .12), 0, .01) * (y > .12); C = pha(C, dai, '#d9983a'); C = pha(C, mui.astype(float), '#e0a544'); C = pha(C, mong, '#3d4a58'); C = pha(C, long * .8, '#c98a34'); dinh = np.zeros(n)
            nh = np.full(n, .34); kl = np.full(n, .88); toi = '#1d2630'
        else:
            C = pha(C, np.ones(n), '#8fe9ff'); C = pha(C, mui.astype(float), '#c8f7ff'); C = pha(C, 1 - g, '#58c8f0'); C = pha(C, long * .5, '#d6fbff'); nh, kl = np.full(n, .05), np.zeros(n); toi = '#2a86b8'
        C = pha(C, khe, toi); C = pha(C, lo, toi); C = pha(C, mieng * .85, toi); return C, nh, kl
    # chỗ đặt mắt: chiếu lên mặt thân
    ex, ey = .205, y0 + .20; zz = np.linspace(1.1, .1, 400); d = than(np.stack([np.full(400, ex), np.full(400, ey), zz], -1)); ez = zz[np.argmax(d < 0)]
    dong(kieu, [(sdf, to, (-.82, -.04, -1.12), (.82, 1.55, 1.12), K['buoc'])], dict(mat=[round(float(a), 3) for a in (ex, ey, ez)], rm=dict(gom=.098, caosu=.115, sat=.092, kinh=.095)[kieu], cao=round(y0 + ty, 3), ty=y0))

# ---------- chuột dây cót ----------
def chuot(kieu):
    s = 1.0; S = dict(linh=('#5f7fb8', '#e9dfc8', '#d8433c'), trom=('#6b5a86', '#d9cfe0', '#2a2233'), bom=('#2f3440', '#f2c14a', '#e2472f'), khien=('#4d9a80', '#f0e4c4', '#e8a33a'), trum=('#a3324a', '#f3dcb8', '#f0b63c'))[kieu]; tron_ = kieu == 'bom'
    R = (.40, .37, .56) if not tron_ else (.47, .46, .50); y0 = .42 if not tron_ else .50
    def than(P):
        d = elip(P, (0, y0, -.02), R); d = hoa(d, elip(P, (0, y0 - .02, .42 if not tron_ else .40), (.23, .22, .30)), .16); return d
    def tai(P):
        d = np.full(P.shape[:-1], 9.)
        for q in (-1, 1): p = xoay(P, (q * .30, y0 + .40, .10), .12, q * -.32, q * -.45); dd = np.hypot(p[..., 0], p[..., 1] - .06) - (.225 if kieu != 'trom' else .20); lom = .05 * np.exp(-(p[..., 0] ** 2 + (p[..., 1] - .06) ** 2) / .018); d = np.minimum(d, np.hypot(np.maximum(dd + .02, 0), np.maximum(np.abs(p[..., 2] + lom) - .022, 0)) - .022)
        return d
    def mui(P): return cau(P, (0, y0 - .01, .735 if not tron_ else .715), .075)
    def banh(P):
        d = np.full(P.shape[:-1], 9.)
        for q in (-1, 1):
            for z in (.24, -.26): p = P[..., [2, 1, 0]]; d = np.minimum(d, tru_z(p, (z, .13, q * .33), .13, .13, .055, .025))
        return d
    def sdf(P):
        d = than(P); d = np.maximum(d, -(P[..., 1] - .07)); d = hoa(d, tai(P), .03); d = np.minimum(d, mui(P))
        if kieu == 'khien': d = np.minimum(d, hop(P, (0, .38, .60), (.05, .05, .26), .03))
        if kieu == 'trom': d = np.minimum(d, hoa(elip(P, (.10, y0 + .34, -.34), (.27, .25, .25)), nang(P, (.12, y0 + .56, -.36), (.16, y0 + .70, -.40), .07, .10), .05))
        if kieu == 'bom': d = np.minimum(d, tru_z(xoay(P, (0, y0 + .47, -.10), 1.57 + .25)[...], (0, 0, 0), .115, .115, .07, .02))
        return d
    def to(v, N):
        x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), S[0]); dt = than(v); vo = .03 - np.maximum(dt, 0) * 3; nh = np.full(n, .33); kl = np.full(n, .30); am = np.full(n, -1.)
        duoi = np.minimum(y0 - .06 - y, .06 - np.maximum(dt - .02, 0) * 4); gan = np.minimum(.017 - np.abs(y - y0 + .06), .03 - np.maximum(dt - .02, 0) * 3)
        t = tron(-tai(v), -.015, .01) * tron(dt, .02, .05); C = pha(C, t * tron(N[:, 2], .3, .7), '#f3a5a0'); C = pha(C, tron(-mui(v), -.01, .005), '#ff5a5a' if kieu != 'bom' else '#ffcf4a'); so = am
        if kieu in ('linh', 'khien', 'trum'): so = np.minimum(np.minimum(.034 - np.abs(np.abs(x) - .115), y - y0 + .05), np.minimum(vo, .34 - z))
        if kieu == 'trom':
            so = np.minimum(np.minimum(.085 - np.abs(y - y0 - .10), z - .24), vo); du = hoa(elip(v, (.10, y0 + .34, -.34), (.27, .25, .25)), nang(v, (.12, y0 + .56, -.36), (.16, y0 + .70, -.40), .07, .10), .05); tui = tron(-du, -.022, .002); C = pha(C, tui, '#c79a5b'); C = pha(C, tui * tron(.02 - np.abs(y - y0 - .56), 0, .008), '#7a4a22'); nh = np.where(tui > .5, .9, nh); kl = np.where(tui > .5, 0, kl); so = np.where(tui > .1, -.1, so); gan = np.where(tui > .1, -.1, gan)
        if kieu == 'bom': so = np.minimum(np.minimum(.05 - np.abs(z + .12), y - y0 + .05), vo); co = tron(y, y0 + .40, y0 + .43) * (np.hypot(x, z + .10) < .16); C = pha(C, co, '#d9a441'); so = np.where(co > .1, -.1, so)
        return C, nh, kl, np.stack([duoi, so, gan], -1)
    def tob(v, N): x, y, z = v.T; C = pha(np.ones((len(v), 3)), np.ones(len(v)), '#3a3230'); r = np.minimum(np.hypot(y - .13, z - .24), np.hypot(y - .13, z + .26)); return C, .5, .15, np.stack([np.full(len(v), -1.), np.full(len(v), -1.), .078 - r], -1)
    bo = [(sdf, to, (-.72, .0, -.75), (.72, 1.30, .90), .038), (banh, tob, (-.45, -.02, -.45), (.45, .3, .42), .042)]
    if kieu == 'trum':   # vương miện
        def vm(P): q = tru(P, (0, y0 + .47, .02)); a = np.arctan2(q[..., 0], q[..., 2]); rr = np.hypot(q[..., 0], q[..., 2]); r0 = .185 + .12 * np.clip(q[..., 1] + .14, 0, .4); h = .10 + .075 * np.cos(a * 6); d = np.maximum(np.abs(rr - r0) - .024, np.maximum(q[..., 1] - h, -q[..., 1] - .16)) * .8; g = np.round(a / (np.pi / 3)) * np.pi / 3; return hoa(d, np.linalg.norm(q - np.stack([np.sin(g) * .235, np.full_like(g, .19), np.cos(g) * .235], -1), axis=-1) - .040, .01)
        bo.append((vm, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#ffc22e'), tron(v[:, 1], y0 + .615, y0 + .63), '#ff5a6a'), .22, .9, np.stack([np.full(len(v), -1.), np.full(len(v), -1.), np.full(len(v), -1.)], -1)), (-.34, y0 + .28, -.32), (.34, y0 + .74, .36), .026))
    ex, ey = .125, y0 + .10; zz = np.linspace(1.0, .1, 400); d = than(np.stack([np.full(400, ex), np.full(400, ey), zz], -1)); ez = zz[np.argmax(d < 0)]
    k = dict(linh=1.12, trom=1.05, bom=1.15, khien=1.22, trum=2.35)[kieu]
    dong('c_' + kieu, bo, dict(mat=[round(float(a), 3) for a in (ex, ey, ez)], rm=.082, cao=round(y0 + R[1], 3), ty=y0, sau=round(-.02 - R[2], 3), k=k, ms=[S[1], S[2], '#e0a93f']))

# ---------- đồ rời ----------
def khoa(P):   # chìa khoá dây cót: trục dọc z âm, hai cánh
    d = nang(P, (0, 0, .10), (0, 0, -.22), .042)
    for q in (-1, 1): e = np.hypot(np.hypot((P[..., 0] - q * .155) / 1.25, P[..., 1]) - .105, P[..., 2] + .30) - .042; d = hoa(d, e, .03)
    return hoa(d, hop(P, (0, 0, -.27), (.10, .035, .06), .03), .03)
def xu(P): q = np.hypot(P[..., 0], P[..., 2]); d = np.maximum(q - .215, np.abs(P[..., 1]) - .034); vien = np.maximum(np.abs(q - .185) - .022, np.abs(P[..., 1]) - .048); m = np.minimum(np.hypot(P[..., 0] - .045, P[..., 2]), np.hypot(P[..., 0] + .045, P[..., 2])) - .022; mm = np.maximum(np.hypot(P[..., 0] / 1.25, P[..., 2]) - .088, np.abs(P[..., 1]) - .047); return np.minimum(np.minimum(d, vien), khoet(mm, np.maximum(m, -9), .006))
def rang(P): q = np.hypot(P[..., 0], P[..., 2]); a = np.arctan2(P[..., 0], P[..., 2]); r = .17 + .028 * np.clip(np.cos(a * 9) * 3, -1, 1); return np.maximum(np.maximum(q - r, np.abs(P[..., 1]) - .035), .055 - q) * .8
def loxo(P): t = np.linspace(0, 1, 60); a = t * 2 * np.pi * 4; return ongcong(P, np.stack([np.cos(a) * .10, (t - .5) * .42, np.sin(a) * .10], -1), np.full(60, .020))
def khien(P): r = np.hypot(P[..., 0], P[..., 1]); a = np.arctan2(P[..., 0], P[..., 1]); R = .50 + .018 * np.cos(a * 21); z = P[..., 2] + .30 * r * r; vien = np.maximum(np.abs(r - R + .03) - .035, np.abs(z) - .07); return np.minimum(np.maximum(r - R, np.abs(z) - .030), vien) * .8
def bua(P):
    d = hop(P, (0, 0, 0), (.46, .27, .27), .06); d = khoet(d, np.maximum(np.abs(np.abs(P[..., 0]) - .30) - .022, .245 - np.maximum(np.abs(P[..., 1]), np.abs(P[..., 2]))), .01); return np.minimum(d, nang(P, (0, .30, 0), (0, -1.9, 0), .075, .10))
def mot(m, nh, kl): return lambda v, N: (pha(np.ones((len(v), 3)), np.ones(len(v)), m), nh, kl)
def vat():
    dong('khoa', [(khoa, mot('#ffd23f', .25, .85), (-.36, -.2, -.42), (.36, .2, .18), .024)])
    dong('xu', [(xu, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#ffb81f'), tron(np.abs(v[:, 1]), .040, .046), '#ffe27a'), .24, .92), (-.26, -.08, -.26), (.26, .08, .26), .0205)])
    dong('rang', [(rang, mot('#d9a441', .3, .9), (-.24, -.07, -.24), (.24, .07, .24), .026)]); dong('loxo', [(loxo, mot('#c9d3dc', .25, .95), (-.16, -.27, -.16), (.16, .27, .16), .024)])
    def tk(v, N): x, y, z = v.T; q = np.hypot(x, y); a = np.arctan2(x, y); sao = .235 * (.72 + .28 * np.cos(a * 5)) - q; return pha(np.ones((len(v), 3)), np.ones(len(v)), '#d8343a'), .28, .5, np.stack([.40 - q, np.maximum(np.minimum(.36 - q, q - .315), sao), np.full(len(v), -1.)], -1)
    dong('khien', [(khien, tk, (-.6, -.6, -.22), (.6, .6, .12), .036)], dict(ms=['#fff2d8', '#e8a33a', '#e0a93f']))
    dong('bua', [(bua, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#c98d4f'), tron(v[:, 1], -.30, -.28), '#e2553d'), .45, .05), (-.56, -2.05, -.36), (.56, .4, .36), .05)])
TAC = dict(gom=lambda: heo('gom'), caosu=lambda: heo('caosu'), sat=lambda: heo('sat'), kinh=lambda: heo('kinh'), linh=lambda: chuot('linh'), trom=lambda: chuot('trom'), bom=lambda: chuot('bom'), khienc=lambda: chuot('khien'), trum=lambda: chuot('trum'), vat=vat)
if __name__ == '__main__':
    chon = sys.argv[2:] or list(TAC)
    for t in chon: TAC[t]()
    s = 'window.HD=window.HD||{};HD.MAU=' + json.dumps(MAU, separators=(',', ':')) + ';'; open(sys.argv[1], 'w').write(s); print(len(s) // 1024, 'KB')
