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
    V = np.concatenate(V); NN = np.concatenate(NN); F = np.concatenate(F); C = np.concatenate(C); M = np.concatenate(M); kem = dict(kem or {}); q = kem.pop('q', 12000);   # q nhỏ cho mô hình cao quá 2,7 đơn vị
    b6 = lambda a: base64.b64encode(a.tobytes()).decode()
    MAU[ten] = dict(q=q, p=b6(np.round(V * q).astype('<i2')), n=b6(np.round(NN * 127).astype('i1')), c=b6(np.round(np.concatenate([C, M], -1) * 255).astype('u1')), i=b6(F.astype('<u2')), **(kem or {}))
    if kem and 'ms' in kem: MAU[ten]['s'] = b6(np.round(np.clip(np.concatenate(SO) / .10, -1, 1) * 127).astype('i1'))
    print(f'{ten:9s} {len(V):6d} đỉnh {len(F):6d} tam giác'); return V, NN, F, C, M

# ---------- heo ----------
def heo(kieu, nho=0):
    K = dict(gom=dict(than=(.62, .57, .74), y=.66, dau=.45, dz=.40, mui=(.215, .165), tai='gap', chan=.155, buoc=.038), caosu=dict(than=(.66, .62, .66), y=.68, dau=.50, dz=.26, mui=(.235, .19), tai='tron', chan=.17, buoc=.040), sat=dict(than=(.62, .54, .78), y=.68, dau=.46, dz=.42, mui=(.23, .19), tai='nhon', chan=.165, buoc=.034), kinh=dict(than=(.58, .58, .76), y=.68, dau=.42, dz=.44, mui=(.19, .15), tai='dai', chan=.13, buoc=.038),
        go=dict(than=(.64, .56, .72), y=.68, dau=.47, dz=.38, mui=(.24, .20), tai='khoi', chan=.17, buoc=.040), daquang=dict(than=(.60, .60, .68), y=.70, dau=.48, dz=.34, mui=(.20, .17), tai='rau', chan=.15, buoc=.040),
        phao=dict(than=(.70, .60, .74), y=.72, dau=.46, dz=.46, mui=(.25, .21), tai='bong', chan=.20, buoc=.040), vang=dict(than=(.66, .56, .72), y=.67, dau=.48, dz=.40, mui=(.225, .18), tai='gap', chan=.17, buoc=.040))[kieu]
    tx, ty, tz = K['than']; y0 = K['y']; dz = K['dz']; dau = K['dau']; mz = dz + dau + .10; my = y0 + .02; mr = K['mui']
    def tai(P):
        d = None
        for s in (-1, 1):
            if K['tai'] == 'gap': e = latai(P, (s * .27, y0 + .36, dz - .02), .32, s * -.25, s * -.42, .36, .17, .035, .14)
            elif K['tai'] == 'tron': e = latai(P, (s * .33, y0 + .36, dz - .04), .10, s * -.2, s * -.62, .26, .20, .045, .06, 2.6)
            elif K['tai'] == 'khoi': e = hop(xoay(P, (s * .30, y0 + .48, dz - .02), .12, s * -.25, s * -.42), (0, .06, 0), (.13, .16, .05), .025)
            elif K['tai'] == 'rau': e = hoa(latai(P, (s * .24, y0 + .36, dz - .04), .05, s * -.3, s * -.40, .34, .14, .04, .05, 1.0), nang(P, (s * .10, y0 + .44, dz + .05), (s * .26, y0 + .84, dz + .12), .036, .032), .04); e = hoa(e, cau(P, (s * .27, y0 + .88, dz + .13), .078), .02)
            elif K['tai'] == 'bong': e = elip(P, (s * .33, y0 + .50, dz - .02), (.17, .19, .12))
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
        if kieu == 'go':   # mộng gỗ và ván ghép
            for z in (-.40, .06): d = khoet(d, np.maximum(np.abs(P[..., 2] - z) - .010, -(than(P) + .035)), .012)
            for s in (-1, 1):
                for z in (-.30, -.02): x = s * tx * np.sqrt(max(.01, 1 - (.16 / ty) ** 2 - ((z + .04) / tz) ** 2)); d = np.minimum(d, cau(P, (x, y0 + .16, z), .042))
        if kieu == 'phao':   # đường hàn và van bơm
            d = np.minimum(d, np.maximum(than(P) - .018, np.abs(P[..., 0]) - .012)); d = hoa(d, nang(P, (.0, y0 + .30, -.62), (.0, y0 + .44, -.76), .075, .065), .03); d = np.minimum(d, nang(P, (0, y0 + .45, -.77), (0, y0 + .49, -.81), .085, .085))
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
        elif kieu == 'go':
            van = .5 + .5 * np.sin((y * 5.5 + np.sin(z * 3.1 + x * 2) * .55 + np.sin(z * 9) * .10) * 7.5); C = pha(C, np.ones(n), '#d99a55'); C = pha(C, van * .55, '#a9682f'); C = pha(C, 1 - g, '#8f5526'); C = pha(C, mui.astype(float), '#f0c48a'); C = pha(C, long * .8, '#f0c48a'); C = pha(C, ma * .7, '#e2683c'); C = pha(C, mong, '#5e3416'); chot = np.zeros(n)
            for s in (-1, 1):
                for zz_ in (-.30, -.02): xx = s * tx * np.sqrt(max(.01, 1 - (.16 / ty) ** 2 - ((zz_ + .04) / tz) ** 2)); chot = np.maximum(chot, tron(-cau(v, (xx, y0 + .16, zz_), .042), -.01, .004))
            C = pha(C, chot, '#5e3416'); nh, kl = .50 + .2 * van, np.zeros(n); toi = '#4a2810'
        elif kieu == 'daquang':
            C = pha(C, np.ones(n), '#9dff7a'); C = pha(C, 1 - g, '#2fd6a0'); C = pha(C, mui.astype(float), '#e6ffc0'); C = pha(C, long * .8, '#e6ffc0'); C = pha(C, ma * .8, '#ffe45c'); C = pha(C, mong, '#12987a'); rau_ = tron(y, y0 + .79, y0 + .82); C = pha(C, rau_, '#fff27a')
            for (a, b, q) in ((.9, .30, .10), (-.7, .12, .08), (.2, -.38, .09), (-.35, -.30, .11), (-1.0, .34, .07), (1.1, -.10, .08)): px, pz = np.sin(a) * tx * .8, b; C = pha(C, tron(q - np.hypot(np.arctan2(x, y - y0) - a, (z - pz) / tz * 1.0), 0, .02) * (y > y0 - .1) * (z < .5), '#fff27a')
            nh, kl = np.full(n, .32), np.zeros(n); toi = '#0b5a4a'
        elif kieu == 'phao':
            C = pha(C, np.ones(n), '#8a5cff'); C = pha(C, 1 - g, '#5a34d6'); C = pha(C, mui.astype(float), '#ffb1f2'); C = pha(C, long * .8, '#c79bff'); C = pha(C, ma * .8, '#ff6ad0'); C = pha(C, mong, '#3d1fa8'); C = pha(C, tron(.012 - np.abs(x), -.004, .006) * (z < dz), '#4a28c4'); C = pha(C, tron(-(nang(v, (0, y0 + .45, -.77), (0, y0 + .49, -.81), .085, .085)), -.02, 0), '#ffd84a'); nh, kl = np.full(n, .13), np.zeros(n); toi = '#2a1470'
        elif kieu == 'vang':
            C = pha(C, np.ones(n), '#ffc53a'); C = pha(C, 1 - g, '#d98a12'); C = pha(C, mui.astype(float), '#ffe48a'); C = pha(C, long * .8, '#ffe48a'); C = pha(C, mong, '#a8620a'); vg = np.maximum(tron(.026 - np.abs(z + .42), -.004, .006), tron(.026 - np.abs(z - .18), -.004, .006)); C = pha(C, vg * (y > .1), '#fff0b0'); C = pha(C, ma * .5, '#ff8a3a'); nh, kl = np.full(n, .20), np.full(n, .95); toi = '#5c3204'
        else:
            C = pha(C, np.ones(n), '#8fe9ff'); C = pha(C, mui.astype(float), '#c8f7ff'); C = pha(C, 1 - g, '#58c8f0'); C = pha(C, long * .5, '#d6fbff'); nh, kl = np.full(n, .05), np.zeros(n); toi = '#2a86b8'
        C = pha(C, khe, toi); C = pha(C, lo, toi); C = pha(C, mieng * .85, toi); return C, nh, kl
    # chỗ đặt mắt: chiếu lên mặt thân
    ex, ey = .205, y0 + .20; zz = np.linspace(1.1, .1, 400); d = than(np.stack([np.full(400, ex), np.full(400, ey), zz], -1)); ez = zz[np.argmax(d < 0)]
    rm_ = dict(gom=.098, caosu=.115, sat=.092, kinh=.095, go=.098, daquang=.108, phao=.112, vang=.098)[kieu]
    dong(('n_' if nho else '') + kieu, [(sdf, to, (-.92, -.04, -1.14), (.92, 1.78, 1.14), .082 if nho else K['buoc'] if kieu == 'sat' else max(.043, K['buoc']))], dict(mat=[round(float(a), 3) for a in (ex, ey, ez)], rm=rm_, cao=round(y0 + ty, 3), ty=y0))

# ---------- chuột dây cót ----------
def chuot(kieu, S_=None, k_=1.1, them=()):   # S_, k_, them: dành cho quái riêng của từng nơi (hd_tac2.py)
    s = 1.0; S = dict(linh=('#5f7fb8', '#e9dfc8', '#d8433c'), trom=('#6b5a86', '#d9cfe0', '#2a2233'), bom=('#2f3440', '#f2c14a', '#e2472f'), khien=('#4d9a80', '#f0e4c4', '#e8a33a'), trum=('#a3324a', '#f3dcb8', '#f0b63c'), na=('#6d8f3a', '#f0e4c0', '#f2c14a'), bay=('#c774c4', '#fbe6f2', '#ffd84a'), trong=('#c2483c', '#f5e2c0', '#2f3f7a')).get(kieu, S_); tron_ = kieu == 'bom'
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
        if kieu == 'na':   # ná cao su chữ Y
            d = np.minimum(d, nang(P, (0, .24, .74), (0, .50, .80), .045)); 
            for q in (-1, 1): d = np.minimum(d, ongcong(P, [(0, .50, .80), (q * .17, .60, .82), (q * .20, .82, .84)], [.045, .042, .040]))
        if kieu == 'trong':   # mũ trụ
            q = tru(P, (0, y0 + .52, .10)); d = np.minimum(d, np.maximum(np.hypot(q[..., 0], q[..., 2]) - (.17 + .12 * q[..., 1]), np.abs(q[..., 1]) - .16) * .9); d = np.minimum(d, elip(P, (0, y0 + .38, .22), (.22, .025, .16)))
        if kieu == 'bom': d = np.minimum(d, tru_z(xoay(P, (0, y0 + .47, -.10), 1.57 + .25)[...], (0, 0, 0), .115, .115, .07, .02))
        return d
    def to(v, N):
        x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), S[0]); dt = than(v); vo = .03 - np.maximum(dt, 0) * 3; nh = np.full(n, .33); kl = np.full(n, .30); am = np.full(n, -1.)
        duoi = np.minimum(y0 - .06 - y, .06 - np.maximum(dt - .02, 0) * 4); gan = np.minimum(.017 - np.abs(y - y0 + .06), .03 - np.maximum(dt - .02, 0) * 3)
        t = tron(-tai(v), -.015, .01) * tron(dt, .02, .05); C = pha(C, t * tron(N[:, 2], .3, .7), '#f3a5a0'); C = pha(C, tron(-mui(v), -.01, .005), '#ff5a5a' if kieu != 'bom' else '#ffcf4a'); so = am
        if kieu == 'na': bang = np.minimum(np.minimum(.055 - np.abs(y - y0 - .20 - z * .25), vo), .9 - z); so = bang; go_ = tron(.05 - np.minimum(nang(v, (0, .24, .74), (0, .50, .80), .0), np.minimum(ongcong(v, [(0, .50, .80), (.17, .60, .82), (.20, .82, .84)], [0, 0, 0]), ongcong(v, [(0, .50, .80), (-.17, .60, .82), (-.20, .82, .84)], [0, 0, 0]))), -.006, .004); C = pha(C, go_, '#a8652f')
        if kieu == 'bay': r_ = np.hypot(np.abs(x) - .125, y - y0 - .10); so = np.minimum(np.minimum(.150 - r_, r_ - .098), z - .1); so = np.maximum(so, np.minimum(np.minimum(.035 - np.abs(y - y0 - .10), vo), .2 - z))
        if kieu == 'trong': mu_ = tron(y, y0 + .355, y0 + .37) * (np.hypot(x, z - .12) < .28); C = pha(C, mu_, '#2f3f7a'); C = pha(C, mu_ * tron(.03 - np.abs(y - y0 - .43), 0, .008), '#ffcf4a'); so = np.where(mu_ > .1, -.1, np.minimum(np.minimum(.028 - np.abs(np.abs(x) - .15 - y * .1), y - y0 + .05), np.minimum(vo, .34 - z)))
        if kieu in ('linh', 'khien', 'trum') or S_: so = np.minimum(np.minimum(.034 - np.abs(np.abs(x) - .115), y - y0 + .05), np.minimum(vo, .34 - z))
        if kieu == 'trom':
            so = np.minimum(np.minimum(.085 - np.abs(y - y0 - .10), z - .24), vo); du = hoa(elip(v, (.10, y0 + .34, -.34), (.27, .25, .25)), nang(v, (.12, y0 + .56, -.36), (.16, y0 + .70, -.40), .07, .10), .05); tui = tron(-du, -.022, .002); C = pha(C, tui, '#c79a5b'); C = pha(C, tui * tron(.02 - np.abs(y - y0 - .56), 0, .008), '#7a4a22'); nh = np.where(tui > .5, .9, nh); kl = np.where(tui > .5, 0, kl); so = np.where(tui > .1, -.1, so); gan = np.where(tui > .1, -.1, gan)
        if kieu == 'bom': so = np.minimum(np.minimum(.05 - np.abs(z + .12), y - y0 + .05), vo); co = tron(y, y0 + .40, y0 + .43) * (np.hypot(x, z + .10) < .16); C = pha(C, co, '#d9a441'); so = np.where(co > .1, -.1, so)
        return C, nh, kl, np.stack([duoi, so, gan], -1)
    def tob(v, N): x, y, z = v.T; C = pha(np.ones((len(v), 3)), np.ones(len(v)), '#3a3230'); r = np.minimum(np.hypot(y - .13, z - .24), np.hypot(y - .13, z + .26)); return C, .5, .15, np.stack([np.full(len(v), -1.), np.full(len(v), -1.), .078 - r], -1)
    bo = [(sdf, to, (-.72, .0, -.75), (.72, 1.30, .94), .038 if kieu == 'trum' else .047), (banh, tob, (-.45, -.02, -.45), (.45, .3, .42), .042 if kieu == 'trum' else .055)]
    if kieu == 'trong':   # trống đeo trước ngực
        TC = (0, .30, .62)
        def tg(P): q = tru(P, TC); rr = np.hypot(q[..., 0], q[..., 1] * .0 + q[..., 2]); d = np.maximum(rr - .25, np.abs(q[..., 1]) - .17); d = np.minimum(d, np.maximum(np.abs(rr - .25) - .022, np.abs(np.abs(q[..., 1]) - .155) - .026)); return d * .9
        def tgm(v, N): q = v - A(TC); n = len(v); a = np.arctan2(q[:, 0], q[:, 2]); C = pha(np.ones((n, 3)), np.ones(n), '#d8343a'); C = pha(C, tron(np.abs(q[:, 1]), .125, .13), '#ffcf4a'); C = pha(C, tron(N[:, 1], .8, .9) * (np.hypot(q[:, 0], q[:, 2]) < .232), '#fff2d8'); zz = np.abs(((a / np.pi * 5) % 2) - 1) * .22 - .11; C = pha(C, tron(.014 - np.abs(q[:, 1] - zz), -.004, .006) * (np.abs(q[:, 1]) < .125), '#fff2d8'); return C, .38, .1, np.full((n, 3), -1.)
        bo.append((tg, tgm, (-.32, .06, .30), (.32, .54, .94), .034))
    if kieu == 'trum':   # vương miện
        def vm(P): q = tru(P, (0, y0 + .47, .02)); a = np.arctan2(q[..., 0], q[..., 2]); rr = np.hypot(q[..., 0], q[..., 2]); r0 = .185 + .12 * np.clip(q[..., 1] + .14, 0, .4); h = .10 + .075 * np.cos(a * 6); d = np.maximum(np.abs(rr - r0) - .024, np.maximum(q[..., 1] - h, -q[..., 1] - .16)) * .8; g = np.round(a / (np.pi / 3)) * np.pi / 3; return hoa(d, np.linalg.norm(q - np.stack([np.sin(g) * .235, np.full_like(g, .19), np.cos(g) * .235], -1), axis=-1) - .040, .01)
        bo.append((vm, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#ffc22e'), tron(v[:, 1], y0 + .615, y0 + .63), '#ff5a6a'), .22, .9, np.stack([np.full(len(v), -1.), np.full(len(v), -1.), np.full(len(v), -1.)], -1)), (-.34, y0 + .28, -.32), (.34, y0 + .74, .36), .026))
    ex, ey = .125, y0 + .10; zz = np.linspace(1.0, .1, 400); d = than(np.stack([np.full(400, ex), np.full(400, ey), zz], -1)); ez = zz[np.argmax(d < 0)]
    k = dict(linh=1.12, trom=1.05, bom=1.15, khien=1.22, trum=2.35, na=1.10, bay=1.10, trong=1.18).get(kieu, k_); bo += list(them)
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
    dong('rang', [(rang, mot('#d9a441', .3, .9), (-.24, -.07, -.24), (.24, .07, .24), .026)]); dong('loxo', [(loxo, mot('#c9d3dc', .25, .95), (-.16, -.27, -.16), (.16, .27, .16), .024)])
    def tk(v, N): x, y, z = v.T; q = np.hypot(x, y); a = np.arctan2(x, y); sao = .235 * (.72 + .28 * np.cos(a * 5)) - q; return pha(np.ones((len(v), 3)), np.ones(len(v)), '#d8343a'), .28, .5, np.stack([.40 - q, np.maximum(np.minimum(.36 - q, q - .315), sao), np.full(len(v), -1.)], -1)
    dong('khien', [(khien, tk, (-.6, -.6, -.22), (.6, .6, .12), .036)], dict(ms=['#fff2d8', '#e8a33a', '#e0a93f']))
    dong('bua', [(bua, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#c98d4f'), tron(v[:, 1], -.30, -.28), '#e2553d'), .45, .05), (-.56, -2.05, -.36), (.56, .4, .36), .05)])
def lon():   # chuột chui trong lon thiếc
    y0 = .56
    def vo_(P): r = np.hypot(P[..., 0], P[..., 1] - y0); g = np.where(np.abs(P[..., 2]) < .34, .012 * np.cos(P[..., 2] * 46), 0); return np.maximum(r - .50 - g, np.abs(P[..., 2] + .05) - .60) * .85
    def vanh(P): r = np.hypot(P[..., 0], P[..., 1] - y0); return np.minimum(np.hypot(r - .50, P[..., 2] + .65) - .052, np.hypot(r - .50, P[..., 2] - .55) - .052)
    def lon_(P): d = np.minimum(vo_(P), vanh(P)); return khoet(d, tru_z(P, (0, y0, .62), .44, .44, .30, .02), .01)
    def tolon(v, N): x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), '#c8d0d8'); a = np.arctan2(x, y - y0); nhan = tron(.36 - np.abs(z + .05), 0, .008) * (np.hypot(x, y - y0) > .47); C = pha(C, nhan, '#e2574c'); C = pha(C, nhan * tron(.05 - np.abs(np.abs(z + .05) - .27), 0, .01), '#fff0d0'); ca = nhan * tron(.17 - np.hypot(a * .5, (z + .05) * .95) , 0, .01); C = pha(C, ca, '#fff0d0'); ca2 = nhan * tron(np.minimum(.10 - np.hypot(a * .5 / 1.0, (z + .08) * 1.3), 9), 0, .008); C = pha(C, ca2, '#3f6fb5'); trong_ = tron(z, .30, .34) * (np.hypot(x, y - y0) < .47); C = pha(C, trong_, '#5a6068'); return C, np.where(nhan > .5, .42, .24), np.where(nhan > .5, .1, .92), np.full((n, 3), -1.)
    def dau(P):
        d = hoa(elip(P, (0, y0 - .02, .46), (.36, .34, .34)), elip(P, (0, y0 - .06, .78), (.20, .19, .24)), .14)
        for q in (-1, 1): p = xoay(P, (q * .27, y0 + .34, .52), .12, q * -.32, q * -.5); dd = np.hypot(p[..., 0], p[..., 1] - .06) - .19; d = hoa(d, np.hypot(np.maximum(dd + .02, 0), np.maximum(np.abs(p[..., 2]) - .022, 0)) - .022, .03)
        for q in (-1, 1): d = hoa(d, elip(P, (q * .34, .16, .66), (.12, .10, .15)), .03)
        return np.minimum(d, cau(P, (0, y0 - .03, 1.03), .072))
    def tod(v, N): x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), '#8a94a8'); C = pha(C, tron(y0 - .10 - y, 0, .02) * (z > .5), '#e6ddd0'); C = pha(C, tron(y, y0 + .30, y0 + .33) * tron(N[:, 2], .3, .7), '#f3a5a0'); C = pha(C, tron(-cau(v, (0, y0 - .03, 1.03), .072), -.012, .004), '#ff5a5a'); return C, .4, .2, np.full((n, 3), -1.)
    dong('c_lon', [(lon_, tolon, (-.58, .0, -.74), (.58, 1.14, .64), .050), (dau, tod, (-.62, .02, .06), (.62, 1.16, 1.14), .046)], dict(mat=[.135, round(y0 + .12, 3), .745], rm=.088, cao=1.0, ty=y0, sau=-.70, k=1.22, ms=['#fff', '#fff', '#fff']))
def latdat():
    def th(P): return hoa(cau(P, (0, .64, 0), .64), cau(P, (0, 1.40, .02), .41), .16)
    def sdf(P):
        d = th(P); d = hoa(d, elip(P, (0, 1.76, 0), (.30, .16, .30)), .05); d = np.minimum(d, np.hypot(np.hypot(P[..., 0], P[..., 2]) - .335, P[..., 1] - 1.66) - .052); d = np.minimum(d, cau(P, (0, 1.95, 0), .085))
        for s in (-1, 1): d = hoa(d, elip(P, (s * .62, .86, .16), (.13, .22, .14)), .05)
        return np.minimum(d, cau(P, (0, 1.36, .44), .060))
    def to(v, N):
        x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), '#e2413a'); C = pha(C, tron(.075 - np.abs(y - 1.045 + .03 * np.abs(x)), 0, .012) * (np.hypot(x, z) < .5), '#ffcf4a'); r = np.hypot(x, y - .62); bg = tron(.40 - r, 0, .012) * (z > 0); C = pha(C, bg, '#fff0d0'); a = np.arctan2(x, y - .62); C = pha(C, bg * tron(.27 * (.70 + .30 * np.cos(a * 5)) - r, 0, .010), '#3f6fb5'); f = np.hypot(x / 1.06, y - 1.38); C = pha(C, tron(.315 - f, 0, .012) * (z > .1), '#ffe3c2'); mu = tron(y, 1.60, 1.61); C = pha(C, mu, '#3f6fb5'); C = pha(C, mu * tron(.055 - np.abs(np.hypot(np.hypot(x, z) - .335, y - 1.66) - .0), 0, .01) , '#ffcf4a'); C = pha(C, tron(y, 1.875, 1.885), '#ffcf4a')
        for s in (-1, 1): C = pha(C, np.exp(-(((x - s * .20) / .07) ** 2 + ((y - 1.30) / .05) ** 2)) * (z > .2) * .8, '#ff7a6a')
        C = pha(C, tron(.013 - np.abs(np.hypot(x, y - 1.34) - .125), -.004, .006) * (y < 1.285) * (z > .2), '#7a1f1a'); C = pha(C, tron(-cau(v, (0, 1.36, .44), .060), -.012, .004), '#ff5a4a'); vt = tron(y, .0, .30); C = pha(C, 1 - vt, '#a82420'); truoc_ = np.where(z > .05, 9., -1.); s0 = np.maximum(np.minimum(.40 - r, truoc_), np.minimum(.315 - f, truoc_)); s0 = np.where(cau(v, (0, 1.36, .44), .075) < 0, -1., s0); vanh_ = .060 - np.hypot(np.hypot(x, z) - .335, y - 1.66); s1 = np.maximum(np.minimum(.27 * (.70 + .30 * np.cos(a * 5)) - r, truoc_), np.minimum(y - 1.61, .45 - np.hypot(x, z))); s2 = np.maximum(np.maximum(.070 - np.abs(y - 1.045 + .03 * np.abs(x)), vanh_), np.minimum(y - 1.88, .2)); return C, .22, .05, np.stack([s0, s1, np.where((np.hypot(x, z) > .52) & (y < 1.4), -1., s2)], -1)
    dong('latdat', [(sdf, to, (-.82, -.02, -.72), (.82, 2.10, .74), .044)], dict(mat=[.135, 1.45, .405], rm=.085, cao=2.0, ty=.64, ms=['#ffe6c6', '#3f6fb5', '#ffcf4a']))
def hutbui():
    def sdf(P):
        r = np.hypot(P[..., 0], P[..., 2]); q = np.stack([r - .74, np.abs(P[..., 1] - .24) - .13], -1); d = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - .06; vg = np.maximum(np.abs(r - .80) - .018, np.abs(P[..., 1] - .24) - .07); d = np.minimum(d, vg); q = np.stack([np.hypot(P[..., 0], P[..., 2] + .22) - .16, np.abs(P[..., 1] - .47) - .06], -1); d = np.minimum(d, np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - .03)
        m = hop(P, (0, .17, .74), (.46, .075, .22), .05); d = khoet(d, m, .02)
        for s in (-1, 1): d = np.minimum(d, hop(xoay(P, (s * .56, .435, .30), 0, 0, 0), (0, 0, 0), (.055, .02, .14), .015))
        return d
    def to(v, N):
        x, y, z = v.T; n = len(v); r = np.hypot(x, z); C = pha(np.ones((n, 3)), np.ones(n), '#39424f'); tr_ = tron(N[:, 1], .5, .7) * tron(.70 - r, 0, .01); C = pha(C, tr_, '#4d5a6b'); C = pha(C, tr_ * tron(.015 - np.abs(r - .58), -.004, .006), '#ff8a3a'); C = pha(C, tron(.05 - np.abs(y - .24), 0, .01) * (r > .775), '#ff8a3a'); lo = tron(-hop(v, (0, .17, .74), (.47, .085, .23), .05), -.02, .0); C = pha(C, lo, '#12141a'); C = pha(C, tron(y, .505, .515) * (np.hypot(x, z + .22) < .2), '#ff5a3a')
        for s in (-1, 1): C = pha(C, tron(-hop(v, (s * .56, .435, .30), (.06, .025, .145), .015), -.012, .002), '#8fe9ff')
        return C, np.where(lo > .5, .9, .30), np.where(lo > .5, 0, .35)
    def choi(P):
        d = np.full(P.shape[:-1], 9.)
        for i in range(5): a = i * np.pi * 2 / 5; d = np.minimum(d, nang(P, (0, .05, 0), (np.cos(a) * .24, .03, np.sin(a) * .24), .030, .014))
        return np.minimum(d, elip(P, (0, .06, 0), (.07, .05, .07)))
    dong('hutbui', [(sdf, to, (-.88, .0, -.88), (.88, .62, .92), .038)], dict(mat=[.26, .33, .74], rm=.10, cao=.55, ty=.3)); dong('choi', [(choi, lambda v, N: (pha(np.ones((len(v), 3)), np.ones(len(v)), '#ffcf4a'), .8, 0), (-.30, -.02, -.30), (.30, .14, .30), .024)])
def ketsat():
    H_ = (.66, .62, .52); cy = .78
    def th(P):
        d = hop(P, (0, cy, 0), H_, .09); d = khoet(d, hop(P, (0, cy, .40), (.50, .46, .52), .04), .02)
        for s in (-1, 1):
            for z in (-.32, .32): d = np.minimum(d, tru_z(P[..., [0, 2, 1]], (s * .44, z, .10), .11, .11, .10, .03))
            for y in (.34, 1.22): d = np.minimum(d, cau(P, (s * .60, y, .505), .036))
        return d
    def to(v, N): x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), '#2f6d62'); C = pha(C, 1 - tron(y, .2, 1.3), '#1f4a44'); t = (np.maximum(np.abs(x) - .505, np.abs(y - cy) - .465) < 0) & (z > -.13) & (z < .50); C = pha(C, t.astype(float), '#ffb52a'); C = pha(C, tron(.19 - y, 0, .01), '#d9a441'); vien = tron(z, .47, .485) * (np.maximum(np.abs(x) - .57, np.abs(y - cy) - .53) < 0); C = pha(C, vien * (1 - t), '#d9a441'); return C, np.where(t, .3, .42), np.where(t, .9, .55)
    def cua(P):   # bản lề ở x = 0, cửa trải về +x
        d = hop(P, (.50, 0, 0), (.49, .45, .055), .035); d = np.minimum(d, hop(P, (.50, 0, .05), (.40, .36, .03), .02)); d = np.minimum(d, tru_z(P, (.50, -.15, .12), .145, .145, .055, .02)); d = np.minimum(d, tru_z(P, (.50, -.15, .19), .055, .055, .05, .015))
        for i in range(3): a = i * np.pi * 2 / 3 + .5; d = np.minimum(d, nang(P, (.50, -.15, .19), (.50 + np.cos(a) * .19, -.15 + np.sin(a) * .19, .20), .022, .030))
        return d
    def toc(v, N): x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), '#3a8577'); C = pha(C, tron(np.maximum(np.abs(x - .5) - .405, np.abs(y) - .365), 0, .008), '#d9a441'); r = np.hypot(x - .5, y + .15); C = pha(C, tron(.150 - r, 0, .006) * (z > .085), '#f3e6c8'); a = np.arctan2(x - .5, y + .15); C = pha(C, tron(.150 - r, 0, .006) * (r > .11) * (z > .16) * (np.cos(a * 16) > .3), '#2a2430'); C = pha(C, tron(.24 - r, 0, .01) * (z > .178), '#d9a441'); return C, .34, .6
    dong('ketsat', [(th, to, (-.72, -.02, -.58), (.72, 1.46, .58), .038)], dict(cao=1.40, ty=.78)); dong('cuaket', [(cua, toc, (-.04, -.50, -.10), (1.04, .50, .28), .030)], dict(mat=[.18, .20, .085], rm=.105))
def bualon():
    def sdf(P):
        q = np.abs(P); r8 = np.maximum(np.maximum(q[..., 0], q[..., 2]), (q[..., 0] + q[..., 2]) * .7071); y = P[..., 1]; R = np.where((y < .20) | (y > .94), .47, .40); d = np.maximum(r8 - R, np.abs(y - .57) - .57) + 0; d = np.maximum(d, (np.abs(y - .57) + r8 - .97)) * .8
        d = np.minimum(d, nang(P, (0, .58, -.2), (0, .74, -2.35), .10, .125)); d = np.minimum(d, nang(P, (0, .72, -2.05), (0, .745, -2.42), .155, .16)); return np.minimum(d, tru_z(P, (0, .60, -.44), .17, .17, .06, .02))
    def to(v, N): x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), '#c4483f'); dau_ = (z > -.50); th = (((y < .205) | (y > .935)) & dau_).astype(float); C = pha(C, th, '#b8c2cc'); C = pha(C, tron(.03 - np.minimum(np.abs(y - .25), np.abs(y - .89)), 0, .006) * dau_, '#ffcf4a'); van = .5 + .5 * np.sin(z * 9 + np.sin(x * 20 + z * 3) * .8); C = np.where(dau_[:, None], C, pha(pha(np.ones((n, 3)), np.ones(n), '#d99a55'), van * .5, '#a9682f')); C = np.where((z < -1.98)[:, None], mau('#3f6fb5'), C); return C, np.where(th > .5, .25, .42), np.where(th > .5, .9, .1)
    dong('bualon', [(sdf, to, (-.54, -.03, -2.62), (.54, 1.18, .54), .048)], dict(mat=[.17, .62, .385], rm=.115, cao=1.15, ty=.57))
def vat2():
    def hq(P): d = hop(P, (0, .36, 0), (.42, .34, .42), .04); return np.minimum(d, 9)
    def nap(P):
        d = hop(P, (0, .10, 0), (.47, .10, .47), .035); d = np.minimum(d, np.maximum(np.minimum(np.abs(P[..., 0]), np.abs(P[..., 2])) - .085, hop(P, (0, .10, 0), (.485, .115, .485), .035)))
        for s in (-1, 1): q = xoay(P, (s * .15, .32, 0), 0, 0, s * -.5); d = np.minimum(d, np.maximum(np.abs(np.hypot(q[..., 0] / 1.5, q[..., 1]) - .115) - .028, np.abs(q[..., 2]) - .075) * .8)
        return np.minimum(d, elip(P, (0, .24, 0), (.08, .07, .10)))
    dong('hopqua', [(hq, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#ffffff'), tron(.085 - np.minimum(np.abs(v[:, 0]), np.abs(v[:, 2])), 0, .008), '#ffcf4a'), .45, 0), (-.5, -.02, -.5), (.5, .76, .5), .05)]); dong('napqua', [(nap, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#ffffff'), np.maximum(tron(.088 - np.minimum(np.abs(v[:, 0]), np.abs(v[:, 2])), 0, .006), tron(v[:, 1], .205, .215)), '#ffcf4a'), .4, 0), (-.56, -.04, -.56), (.56, .56, .56), .036)])
    def banh(P, zs, r=.16, x_=.36):
        d = np.full(P.shape[:-1], 9.)
        for q in (-1, 1):
            for z in zs: d = np.minimum(d, tru_z(P[..., [2, 1, 0]], (z, r, q * x_), r, r, .05, .02))
        return d
    def dt(P):
        d = tru_z(P, (0, .56, .24), .30, .30, .56, .05); d = np.minimum(d, hop(P, (0, .62, -.52), (.38, .42, .30), .05)); d = khoet(d, hop(P, (0, .82, -.52), (.5, .13, .17), .03), .02); d = np.minimum(d, hop(P, (0, 1.08, -.52), (.45, .05, .38), .04)); d = np.minimum(d, hop(P, (0, .26, -.02), (.32, .10, .80), .04)); q = tru(P, (0, 1.0, .50)); d = np.minimum(d, np.maximum(np.hypot(q[..., 0], q[..., 2]) - (.09 + .10 * np.clip(q[..., 1] + .05, 0, 1)), np.abs(q[..., 1]) - .22) * .9); d = np.minimum(d, cau(P, (0, .88, .10), .12)); d = np.minimum(d, cau(P, (0, .58, .82), .10))
        q = P.copy(); q[..., 0] = np.abs(q[..., 0]); return np.minimum(d, np.maximum(hop(q, (0, .16, .92), (.34, .12, .10), .02), q[..., 0] * .8 + (P[..., 2] - .92) * 1.6 - .22) * .7)
    def to_dt(v, N): x, y, z = v.T; n = len(v); C = pha(np.ones((n, 3)), np.ones(n), '#d8413a'); C = pha(C, (z < -.2).astype(float), '#2f6db0'); C = pha(C, tron(y, 1.02, 1.03) * (z < -.1), '#ffcf4a'); C = pha(C, tron(.03 - np.abs(z - .28), 0, .01) * (y > .3) * (z > -.1), '#ffcf4a'); C = pha(C, tron(y, .80, .82) * (z > .3), '#2a2a34'); C = pha(C, tron(-cau(v, (0, .88, .10), .12), -.012, 0), '#ffcf4a'); C = pha(C, tron(-cau(v, (0, .58, .82), .10), -.012, 0), '#fff2b0'); C = pha(C, tron(.34 - y, 0, .01), '#2a2a34'); C = pha(C, (z > .83) * (y < .30) * 1., '#ffcf4a'); return C, .32, .25
    tb_ = lambda zs: (lambda v, N: (np.where((np.minimum.reduce([np.hypot(v[:, 1] - .16, v[:, 2] - z) for z in zs]) < .09)[:, None], mau('#ffcf4a'), mau('#2a2a34')), .4, .4))
    dong('dautau', [(dt, to_dt, (-.50, .02, -.96), (.50, 1.30, 1.10), .045), (lambda P: banh(P, (.46, .06, -.42)), tb_((.46, .06, -.42)), (-.46, -.02, -.62), (.46, .36, .66), .040)])
    def toa(P): d = hop(P, (0, .52, 0), (.40, .26, .66), .05); d = khoet(d, hop(P, (0, .80, 0), (.33, .30, .58), .03), .02); return np.minimum(d, hop(P, (0, .24, 0), (.30, .06, .76), .03))
    dong('toatau', [(toa, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#2f9e93'), np.maximum(tron(v[:, 1], .74, .75), tron(.04 - np.abs(v[:, 1] - .5), 0, .01) * (np.maximum(np.abs(v[:, 0]) / .40, np.abs(v[:, 2]) / .66) > .97)), '#ffcf4a'), .4, 0), (-.46, .10, -.82), (.46, .84, .82), .046), (lambda P: banh(P, (.38, -.38)), tb_((.38, -.38)), (-.46, -.02, -.58), (.46, .36, .58), .040)])
    def bb(P): d = elip(P, (0, .62, 0), (.46, .54, .46)); return hoa(d, elip(P, (0, .05, 0), (.07, .06, .07)), .05)
    dong('bongbay', [(bb, lambda v, N: (pha(pha(np.ones((len(v), 3)), np.ones(len(v)), '#ff5a6a'), tron(.10 - v[:, 1], 0, .02), '#c4304a'), .12, 0), (-.5, -.05, -.5), (.5, 1.2, .5), .062)])
TAC = dict(gom=lambda: heo('gom'), caosu=lambda: heo('caosu'), sat=lambda: heo('sat'), kinh=lambda: heo('kinh'), linh=lambda: chuot('linh'), trom=lambda: chuot('trom'), bom=lambda: chuot('bom'), khienc=lambda: chuot('khien'), trum=lambda: chuot('trum'), vat=vat, go=lambda: heo('go'), daquang=lambda: heo('daquang'), phao=lambda: heo('phao'), vang=lambda: heo('vang'), nho=lambda: [heo(k, 1) for k in ('gom', 'caosu', 'sat', 'kinh', 'go', 'daquang', 'phao', 'vang')], na=lambda: chuot('na'), bay=lambda: chuot('bay'), trong=lambda: chuot('trong'), lon=lon, latdat=latdat, hutbui=hutbui, ketsat=ketsat, bualon=bualon, vat2=vat2)
if __name__ == '__main__':
    import os; exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_tac2.py'), encoding='utf8').read(), 'hd_tac2.py', 'exec'))   # quái, boss và đồ của bảy nơi thêm sau
    chon = sys.argv[2:] or list(TAC)
    for t in chon: TAC[t]()
    if sys.argv[1].endswith('.json'): json.dump(MAU, open(sys.argv[1], 'w')); sys.exit()
    s = 'window.HD=window.HD||{};HD.MAU=' + json.dumps(MAU, separators=(',', ':')) + ';'; open(sys.argv[1], 'w').write(s); print(len(s) // 1024, 'KB')
