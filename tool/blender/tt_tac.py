"""Trượt tuyết: tạc người trượt, cảnh vật và người khổng lồ núi bằng trường khoảng cách (dùng phép tạc của hd_tac.py).
Chạy: python3 tool/blender/tt_tac.py <tệp ra .js> [tên...]   Hệ trục: x ngang, y lên, z ra trước."""
import os, sys
_g = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_tac.py'), encoding='utf8').read(); exec(_g[:_g.index('# ---------- heo ----------')])
min_ = lambda *a: np.minimum.reduce(a)
def hoaN(k, *a):
    d = a[0]
    for e in a[1:]: d = hoa(d, e, k)
    return d
def nen(n, m): return pha(np.ones((n, 3)), np.ones(n), m)
def nhieu(P, f=1., s=0.):  # nhiễu mềm rẻ tiền
    x, y, z = P[..., 0] * f + s, P[..., 1] * f + s * 1.7, P[..., 2] * f - s; return (np.sin(x * 1.7 + 1.3 * np.sin(y * 1.1 + z)) + np.sin(y * 1.9 + 1.2 * np.sin(z * 1.3 + x)) + np.sin(z * 1.6 + 1.4 * np.sin(x * .9 + y))) / 3
def k_(x, a, b): return tron(x, a, b)
def toi(v, sdf, N, r=.12, m=.55):  # bóng khe: dò trường dọc pháp tuyến
    o = np.zeros(len(v))
    for i in (1, 2, 3): h = r * i / 3; o += np.clip(h - sdf(v + N * h), 0, h) / h / 3
    return 1 - m * np.clip(o * 1.3, 0, 1)
TUYET, TUYETD = '#f6f9ff', '#b9cdf2'
def tuyet(C, v, N, a=.35, b=.62, them=None):
    k = k_(N[:, 1] + .12 * nhieu(v, 5), a, b)
    if them is not None: k = np.maximum(k, them)
    return pha(C, k, TUYET), k

# ================= người trượt =================
NG = dict(  # áo, áo phụ, quần, găng/giày, ván
  len=('#e8413c', '#fff1dc', '#27447e', '#ffb52e', '#ffb52e'), cao=('#1f8f86', '#ffd76a', '#3b2a52', '#f4efe6', '#ff6a3c'),
  gau=('#f2a51f', '#3d63c9', '#5a3a2c', '#e8413c', '#3d63c9'), loc=('#5b3fb0', '#ff8fb6', '#23314f', '#ffd76a', '#ff8fb6'))
def than(k):
    ao, ph, qu, ga, _ = NG[k]
    def s(P):
        d = hoaN(.09, elip(P, (0, .30, 0), (.255, .27, .205)), elip(P, (0, .12, 0), (.235, .15, .20))); d = d - .010 * np.cos((P[..., 1] - .30) * 46) * k_(P[..., 1], .08, .16)
        h = elip(P, (0, .02, 0), (.215, .13, .185)); c = np.hypot(np.hypot(P[..., 0], P[..., 2]) - .125, P[..., 1] - .535) - .062; ba = hop(P, (0, .31, -.235), (.145, .165, .085), .06); tui = hop(P, (0, .25, -.325), (.10, .075, .03), .025)
        return min_(hoa(d, c, .03), h, ba, tui)
    def to(v, N):
        C = nen(len(v), ao); y = v[:, 1]; C = pha(C, k_(y, .405, .412) * (1 - k_(y, .462, .47)), ph); C = pha(C, (np.hypot(np.hypot(v[:, 0], v[:, 2]) - .125, y - .535) < .066) * 1., ph); C = pha(C, 1 - k_(y, .035, .045), qu)
        b = (v[:, 2] < -.17) & (np.abs(v[:, 0]) < .16) & (y > .13) & (y < .5); C = pha(C, b * 1., ga); t = b & (v[:, 2] < -.31); C = pha(C, t * .28, '#40200c'); C = pha(C, (b & (np.abs(y - .40) < .014)) * 1., '#40200c')
        C = pha(C, (v[:, 2] > .15) * (np.abs(v[:, 0]) < .012) * (y > .05) * 1., ph); return C * toi(v, s, N)[:, None], .72, 0
    dong('than_' + k, [(s, to, (-.34, -.14, -.40), (.34, .64, .30), .016)])
def tay(k):
    ao, ph, qu, ga, _ = NG[k]
    def s(P): d = nang(P, (0, 0, 0), (0, -.27, .02), .098, .078) - .007 * np.cos(P[..., 1] * 48); g = hoaN(.03, elip(P, (0, -.37, .03), (.082, .098, .085)), nang(P, (.05, -.34, .06), (.085, -.37, .10), .032)); c = np.hypot(np.hypot(P[..., 0], P[..., 2] - .02) - .064, P[..., 1] + .275) - .030; return min_(d, g, c)
    def to(v, N): C = nen(len(v), ao); C = pha(C, k_(-v[:, 1], .245, .25), ph); C = pha(C, k_(-v[:, 1], .302, .306), ga); return C * toi(v, s, N)[:, None], .72, 0
    dong('tay_' + k, [(s, to, (-.14, -.50, -.14), (.16, .13, .18), .013)])
def chan(k):
    ao, ph, qu, ga, _ = NG[k]
    def s(P): return min_(nang(P, (0, 0, 0), (0, -.24, .01), .108, .098), hoaN(.05, elip(P, (0, -.345, .055), (.092, .085, .155)), nang(P, (0, -.24, 0), (0, -.34, 0), .095)), hop(P, (0, -.415, .04), (.075, .022, .165), .018))
    def to(v, N): C = nen(len(v), qu); C = pha(C, k_(-v[:, 1], .262, .266), ga); C = pha(C, k_(-v[:, 1], .398, .402), '#2a2430'); C = pha(C, (np.abs(-v[:, 1] - .315) < .013) * (v[:, 2] > .05) * 1., '#2a2430'); return C * toi(v, s, N)[:, None], .6, 0
    dong('chan_' + k, [(s, to, (-.14, -.46, -.16), (.14, .13, .25), .014)])
def van(k):
    m, m2 = NG[k][4], NG[k][1]
    def cg(z): return .20 * np.clip(z - .55, 0, 9) ** 2 / .16 + .06 * np.clip(-z - .62, 0, 9) ** 2 / .04
    def s(P):
        z = P[..., 2]; w = .062 + .016 * (np.clip(np.abs(z) / .8, 0, 1) ** 2); w = np.where(z > .62, w * np.sqrt(np.clip(1 - ((z - .62) / .40) ** 2, 0, 1)), w); d = np.maximum(np.maximum(np.abs(P[..., 0]) - w, np.maximum(z - 1.0, -z - .84)), np.abs(P[..., 1] - cg(z)) - .016); return d * .8
    def to(v, N): C = nen(len(v), m); z = v[:, 2]; C = pha(C, (k_(z, .30, .31) * (1 - k_(z, .52, .53)) + (1 - k_(z, -.50, -.49))) * 1., m2); return C, .35, .1
    dong('van_' + k, [(s, to, (-.11, -.06, -.88), (.11, .34, 1.04), .012)])
DA = dict(len='#ffd2ae', cao='#f07b2c', gau='#fbf6ec', loc='#a56a42')
def dau(k):
    da = DA[k]; ao = NG[k]; cy = .30
    def goc(P): return elip(P, (0, cy, 0), (.315, .285, .295))
    def kinh(P): q = elip(P, (0, cy + .025, .02), (.335, .30, .315)); return np.maximum(q, np.maximum(np.abs(P[..., 1] - cy - .03) - .085, .10 - P[..., 2]))
    def day(P): q = elip(P, (0, cy + .025, .0), (.328, .296, .308)); return np.maximum(q, np.abs(P[..., 1] - cy - .03) - .030)
    def tay_(P):
        d = None
        for s in (-1, 1):
            if k == 'cao': e = latai(P, (s * .185, cy + .20, -.02), -.05, s * -.12, s * -.30, .30, .145, .040, .03)
            elif k == 'gau': e = elip(P, (s * .235, cy + .235, -.02), (.105, .105, .065))
            elif k == 'loc': e = hoaN(.03, latai(P, (s * .24, cy + .13, -.03), .0, s * -.2, s * -1.15, .22, .085, .035, .03), nang(P, (s * .10, cy + .22, 0), (s * .19, cy + .47, -.03), .036, .030), nang(P, (s * .19, cy + .47, -.03), (s * .13, cy + .66, 0), .030, .024), nang(P, (s * .18, cy + .43, -.03), (s * .33, cy + .54, -.02), .028, .022), nang(P, (s * .16, cy + .55, -.02), (s * .27, cy + .69, -.02), .026, .021))
            else: return None
            d = e if d is None else np.minimum(d, e)
        return d
    def mu(P):
        q = np.maximum(elip(P, (0, cy + .045, -.01), (.342, .33, .325)) - .006 * np.cos(np.arctan2(P[..., 0], P[..., 2]) * 26), cy + .10 - P[..., 1]); v = np.hypot(np.hypot(P[..., 0] / 1.03, P[..., 2] + .01) - .305, (P[..., 1] - cy - .13) * .72) - .046; b = cau(P, (0, cy + .43, -.02), .105) + .016 * nhieu(P, 34); return min_(hoa(q, v, .012), b)
    def mom(P):
        if k == 'cao': return hoaN(.05, nang(P, (0, cy - .06, .22), (0, cy - .075, .40), .10, .038))
        if k == 'gau': return elip(P, (0, cy - .07, .27), (.125, .092, .11))
        if k == 'loc': return elip(P, (0, cy - .075, .27), (.135, .105, .13))
        return elip(P, (0, cy - .045, .30), (.036, .032, .034))
    def mui(P): r = dict(cao=((0, cy - .058, .435), .032), gau=((0, cy - .035, .375), .036), loc=((0, cy - .055, .395), .056))[k]; return cau(P, *r)
    def s(P):
        d = hoa(goc(P), mom(P), .04); d = min_(d, kinh(P), day(P))
        if k == 'len': d = min_(d, mu(P), *(elip(P, (x * .27, cy - .10, -.02), (.075, .13, .10)) for x in (-1, 1)))
        else: d = min_(hoa(d, tay_(P), .03), mui(P))
        return d
    def to(v, N):
        C = nen(len(v), da); x, y, z = v.T; nh = np.full(len(v), .75); kl = np.zeros(len(v))
        if k == 'cao': C = pha(C, k_(-(y - cy) - .35 * np.abs(x) + .10 * (z > 0), .03, .06) * (z > -.05), '#fff3e2'); C = pha(C, (y > cy + .40) * 1., '#3a1d18')
        if k == 'gau': C = pha(C, (np.hypot(np.abs(x) - .235, y - cy - .235) < .062) * (z > .01), '#f3b9b0')
        if k == 'loc': C = pha(C, (mom(v) < .012) * 1., '#e9c39c'); C = pha(C, (y > cy + .295) * 1., '#ead9b8')
        if k == 'len': a = (mu(v) < .008) & (y > cy + .06); C = pha(C, a * 1., ao[0]); C = pha(C, (a & (np.abs(y - cy - .13) < .050)) * 1., ao[1]); C = pha(C, (a & (y > cy + .335)) * 1., ao[1]); C = pha(C, (a & (np.abs(y - cy - .262) < .016)) * 1., ao[1]); C = pha(C, (~a & (np.abs(x) > .22) & (y < cy + .02) & (z < .08)) * 1., '#6b3820'); C = pha(C, (np.hypot(np.abs(x) - .17, (y - cy + .09) * 1.2) < .05) * (z > .1) * .7, '#ff8f7a')
        else: C = pha(C, (mui(v) < .008) * 1., '#ff3b3b' if k == 'loc' else '#2a1a20')
        kd = (day(v) < .006) & (day(v) < goc(v)); C = pha(C, kd * 1., '#2b2f45'); kk = kinh(v) < .006; C = pha(C, kk * 1., '#ffffff'); g = kk & (np.abs(y - cy - .03) < .060) & (z > .135); t = k_(x * .5 + y - cy, -.18, .20); C = np.where(g[:, None], mau('#ff7a3c') * (1 - t[:, None]) + mau('#38d6ff') * t[:, None], C); nh = np.where(g, .08, nh); kl = np.where(g, .55, 0); return C * toi(v, s, N, .10, .45)[:, None], nh, kl
    dong('dau_' + k, [(s, to, (-.42, -.03, -.36), (.42, 1.04 if k == 'loc' else .88, .50), .0165)])
def duoi():
    def s(P): return hoaN(.10, nang(P, (0, 0, 0), (0, .06, -.22), .05, .10), nang(P, (0, .06, -.22), (0, .24, -.42), .115, .09), nang(P, (0, .24, -.42), (0, .40, -.47), .085, .02))
    def to(v, N): C = nen(len(v), DA['cao']); return pha(C, k_(v[:, 1] - .3 * v[:, 2], .33, .37), '#fff3e2') * toi(v, s, N)[:, None], .8, 0
    dong('duoi_cao', [(s, to, (-.16, -.08, -.62), (.16, .48, .10), .018)])
def gay():
    def s(P): return min_(nang(P, (0, .06, 0), (0, -.86, 0), .014), nang(P, (0, .09, 0), (0, -.10, 0), .027), np.maximum(np.hypot(P[..., 0], P[..., 2]) - .062, np.abs(P[..., 1] + .76) - .012))
    def to(v, N): C = nen(len(v), '#dfe7f5'); return pha(C, ((v[:, 1] > -.12) | (np.abs(v[:, 1] + .76) < .02)) * 1., '#2b2f45'), .35, .3
    dong('gay', [(s, to, (-.09, -.90, -.09), (.09, .14, .09), .012)])

# ================= cảnh vật =================
def thong(ten, tang, seed, xoan):
    H = tang[-1][0] + tang[-1][2]
    def la(P):
        a = np.arctan2(P[..., 0], P[..., 2]); d = None
        for i, (y0, r, h) in enumerate(tang):
            n = 9 - i // 2; tia = np.cos(a * n + i * 1.9 + seed); r_ = np.hypot(P[..., 0], P[..., 2]); u = (P[..., 1] - y0 - .10 * (1 - tia) * r * .5) / h; R = r * (1 - np.clip(u, 0, 1)) ** .82 * (1 + .085 * tia); e = np.maximum((r_ - R) * .72, -u * h - .16 * r * np.clip(1 - r_ / r, 0, 1)); d = e if d is None else hoa(d, e, .05)
        return d
    def s(P): return min_(la(P), nang(P, (0, -.6, 0), (0, H * .7, 0), .17, .06))
    def to(v, N):
        y = v[:, 1] / H; C = nen(len(v), '#1c5a55'); C = pha(C, k_(y, .1, .95) * .8, '#2f8a68'); C = pha(C, k_(-N[:, 1], .05, .7) * .75, '#0f3140'); g = la(v) > .012; C = pha(C, g * 1., '#6b432c'); C, k = tuyet(C, v, N, .46, .60); C = pha(C, k * k_(-nhieu(v, 3, 2), -.2, .6) * .25, TUYETD); return C * toi(v, s, N, .3, .5)[:, None], .9 - .15 * k, 0
    R = max(t[1] for t in tang) * 1.15; dong(ten, [(s, to, (-R, -.6, -R), (R, H + .1, R), .088)], dict(q=5000))
def da(ten, cs, seed):
    def s(P): d = hoaN(.12, *(np.max(np.abs(xoay(P, c, *g)) / A(r), -1) * min(r) - min(r) if 0 else hop(xoay(P, c, *g), (0, 0, 0), r, .16) for c, r, g in cs)); return d + .035 * nhieu(P, 3.2, seed)
    def to(v, N): C = nen(len(v), '#77809f'); C = pha(C, k_(nhieu(v, 2.3, 4), -.1, .5) * .6, '#5a6288'); C = pha(C, k_(-N[:, 1], 0, .8) * .6, '#3f4670'); C = pha(C, k_(N[:, 0], .3, .9) * .25, '#ffc9a8'); C, k = tuyet(C, v, N, .45, .62); return C * toi(v, s, N, .3)[:, None], .85, 0
    dong(ten, [(s, to, (-2.1, -.5, -1.7), (2.1, 2.4, 1.7), .085)], dict(q=5000))
def bang():
    T = [((0, -.3, 0), (.12, 2.7, 0), .46), ((.5, -.3, .15), (1.05, 1.7, .3), .32), ((-.5, -.3, .1), (-1.0, 1.95, -.1), .34), ((.1, -.3, .5), (.25, 1.15, 1.0), .28), ((-.2, -.3, -.45), (-.4, 1.4, -.95), .30)]
    def tr1(P, a, b, r):
        a = A(a, float); b = A(b, float); L = np.linalg.norm(b - a); w = (b - a) / L; u = np.cross(w, (0, 0, 1.)); u /= np.linalg.norm(u); v = np.cross(w, u); q = P - a; t = q @ w; x, y = q @ u, q @ v; rr = r * np.clip((L - t) / (r * 1.7), 0, 1); d = np.max([np.abs(x * np.cos(g) + y * np.sin(g)) for g in (0, np.pi / 3, 2 * np.pi / 3)], 0) - rr; return np.maximum(d * .75, np.maximum(-t, t - L))
    def s(P): return min_(*(tr1(P, *t) for t in T))
    def to(v, N): y = v[:, 1] / 2.7; C = nen(len(v), '#3f9fe6'); C = pha(C, k_(y, 0, .9), '#b6f0ff'); C = pha(C, k_(N[:, 0] + N[:, 1] * .4, .2, .9) * .6, '#ffffff'); C = pha(C, k_(-N[:, 0], .4, .9) * .35, '#5b5fe0'); C = pha(C, 1 - k_(v[:, 1], -.05, .22), TUYET); return C, .12, .05
    dong('bang', [(s, to, (-1.5, -.3, -1.4), (1.5, 2.75, 1.5), .062)], dict(q=5000))
def nha():
    def mai(P, d_=0): x = np.abs(P[..., 0]); return np.maximum(np.maximum((P[..., 1] - 3.75 + .78 * x) * .78, -(P[..., 1] - 3.42 + .78 * x) * .78), np.maximum(x - 2.55, np.abs(P[..., 2]) - 2.35 - d_))
    def tuong(P): return np.maximum(np.maximum(np.abs(P[..., 0]) - 1.85 - .05 * np.abs(np.sin(P[..., 1] * 7.5)), np.abs(P[..., 2]) - 1.85 - .05 * np.abs(np.sin(P[..., 1] * 7.5))), np.maximum((P[..., 1] - 3.45 + .78 * np.abs(P[..., 0])) * .78, -P[..., 1] - .8))
    def tm(P): x = np.abs(P[..., 0]); return hoa(np.maximum(np.maximum((P[..., 1] - 4.12 + .74 * x - .07 * nhieu(P, 2)) * .78, -(P[..., 1] - 3.72 + .78 * x) * .78), np.maximum(x - 2.62, np.abs(P[..., 2]) - 2.45)), elip(P, (1.0, 4.62, -.7), (.36, .16, .36)), .05) - .05
    def kh(P): return hop(P, (1.0, 3.7, -.7), (.27, .85, .27), .04)
    CS = [(0, 1.0, 1.9, .42, 1.0), (-1.18, 1.45, 1.9, .32, .38), (1.18, 1.45, 1.9, .32, .38), (0, 2.62, 1.9, .24, .24)]
    def cs(P): return min_(*(np.maximum(hop(P, (x, y, z), (w + .09, h + .09, .10), .03), -hop(P, (x, y, z + .1), (w, h, .10), .01)) for x, y, z, w, h in CS))
    def s(P): return min_(mai(P), tuong(P), tm(P), kh(P), cs(P), hop(P, (0, -.35, 2.2), (.75, .28, .4), .05))
    def to(v, N):
        x, y, z = v.T; C = nen(len(v), '#9a5636'); C = pha(C, k_(np.sin(y * 7.5), -.1, .3) * .3, '#6a3524'); C = pha(C, (mai(v) < .02) * 1., '#4a2536'); C = pha(C, (kh(v) < .02) * 1., '#8a86a0'); C = pha(C, (cs(v) < .02) * 1., '#fff0d6'); a = np.zeros(len(v))
        for cx, cy, cz, w, h in CS[1:]: a = np.maximum(a, (np.abs(x - cx) < w) * (np.abs(y - cy) < h) * (z > 1.8) * (z < 2.0) * (cs(v) > .02))
        C = pha(C, a, '#ffc24a'); C = pha(C, (np.abs(x) < .42) * (np.abs(y - 1) < 1.0) * (z > 1.8) * (z < 2.0) * (cs(v) > .02) * 1., '#c8393c'); C = pha(C, (tm(v) < .02) * 1., TUYET); C, _ = tuyet(C, v, N, .75, .9); return C * np.maximum(toi(v, s, N, .3), a)[:, None], np.where(a > 0, 1., .85), a * .9   # kim loại .9 + nhám 1 = cửa sổ phát sáng
    dong('nha', [(s, to, (-2.8, -.8, -2.6), (2.8, 5.0, 2.75), .085)], dict(q=5000))
def nguoituyet():
    def tt(P): return hoaN(.05, elip(P, (0, .42, 0), (.62, .55, .60)), elip(P, (0, 1.15, 0), (.44, .40, .42)), elip(P, (0, 1.70, 0), (.33, .31, .32)))
    def mu(P): return min_(np.maximum(np.hypot(P[..., 0], P[..., 2]) - .24, np.abs(P[..., 1] - 2.16) - .20), np.maximum(np.hypot(P[..., 0], P[..., 2]) - .38, np.abs(P[..., 1] - 1.95) - .03)) - .015
    def kh(P): return min_(np.hypot(np.hypot(P[..., 0], P[..., 2]) - .30, P[..., 1] - 1.42) - .085, nang(P, (.2, 1.40, .28), (.30, .95, .42), .08))
    def cr(P): return nang(P, (0, 1.70, .28), (0, 1.67, .66), .065, .012)
    def cu(P): return min_(*(cau(P, c, r) for c, r in [((-.11, 1.79, .295), .04), ((.11, 1.79, .295), .04), ((0, 1.25, .415), .045), ((0, 1.02, .415), .045)]))
    def ta(P): return min_(*(min_(nang(P, (s * .36, 1.22, 0), (s * .92, 1.52, .1), .034, .024), nang(P, (s * .72, 1.41, .06), (s * .80, 1.66, .05), .022, .016)) for s in (-1, 1)))
    def s(P): return min_(tt(P), mu(P), kh(P), cr(P), cu(P), ta(P))
    def to(v, N):
        C = nen(len(v), TUYET); C = pha(C, k_(-N[:, 1], -.1, .8) * .5, TUYETD)
        for f, m in ((mu, '#2b2f45'), (kh, '#e8413c'), (cr, '#ff8a2a'), (cu, '#23202c'), (ta, '#6b432c')): C = pha(C, (f(v) < .010) * 1., m)
        C = pha(C, (np.abs(v[:, 1] - 2.03) < .045) * (np.hypot(v[:, 0], v[:, 2]) > .2) * (mu(v) < .01), '#e8413c'); return C * toi(v, s, N, .15)[:, None], .85, 0
    dong('nguoituyet', [(s, to, (-1, -.2, -.7), (1, 2.45, .75), .040)], dict(q=10000))
def den():
    def go(P): return min_(nang(P, (0, -.6, 0), (0, 2.6, 0), .075, .06), nang(P, (0, 2.45, 0), (.62, 2.62, 0), .045), nang(P, (0, 2.05, 0), (.34, 2.53, 0), .032))
    def l(P): return hop(P, (.60, 2.18, 0), (.165, .23, .165), .05)
    def n(P): return min_(np.maximum(np.max(np.abs(P[..., [0, 2]] - A([.60, 0])), -1) - .24 + (P[..., 1] - 2.42) * .8, np.abs(P[..., 1] - 2.50) - .10), hop(P, (.60, 1.93, 0), (.18, .03, .18), .01))
    def s(P): return min_(go(P), l(P), n(P), elip(P, (0, 2.66, 0), (.13, .08, .13)))
    def to(v, N): C = nen(len(v), '#6b432c'); a = (l(v) < .01) * 1.; C = pha(C, a, '#ffc24a'); C = pha(C, (n(v) < .01) * 1., '#2b2f45'); C, _ = tuyet(C, v, N, .6, .8); return C, np.where(a > 0, 1., .8), a * .9
    dong('den', [(s, to, (-.2, -.6, -.3), (.9, 2.8, .3), .034)], dict(q=10000))
def co():
    def g(P): return nang(P, (0, -.6, 0), (0, 2.75, 0), .055)
    def s(P): return min_(g(P), cau(P, (0, 2.8, 0), .10))
    def to(v, N): C = nen(len(v), '#ffffff'); C = pha(C, (np.sin(v[:, 1] * 9) > 0) * 1., '#ff4a3c'); return pha(C, (v[:, 1] > 2.7) * 1., '#ffc83d'), .5, 0
    dong('co', [(s, to, (-.13, -.6, -.13), (.13, 2.95, .13), .032)], dict(q=10000))
def de():
    def th(P): return hoaN(.10, elip(P, (0, .82, 0), (.30, .30, .50)), elip(P, (0, .95, .38), (.21, .26, .22)), nang(P, (0, 1.0, .42), (0, 1.32, .60), .15, .13))
    def da_(P): return hoaN(.04, elip(P, (0, 1.40, .66), (.145, .155, .17)), nang(P, (0, 1.36, .74), (0, 1.27, .92), .10, .072))
    def su(P): return min_(*(min_(nang(P, (s * .07, 1.52, .62), (s * .12, 1.80, .50), .045, .035), nang(P, (s * .12, 1.80, .50), (s * .16, 1.92, .28), .035, .018)) for s in (-1, 1)))
    def ch(P): return min_(*(nang(P, (x * .16, .70, z), (x * .17, .04, z + .03), .085, .055) for x in (-1, 1) for z in (-.30, .32)))
    def ta(P): return min_(*(elip(xoay(P, (s * .20, 1.44, .60), 0, 0, s * .4), (0, 0, 0), (.13, .045, .06)) for s in (-1, 1)))
    def ra(P): return nang(P, (0, 1.22, .86), (0, 1.02, .84), .05, .015)
    def s(P): return min_(hoa(th(P) + .022 * nhieu(P, 16), da_(P), .04), su(P), ch(P), ta(P), ra(P), nang(P, (0, .98, -.45), (0, 1.12, -.60), .06, .03))
    def to(v, N): C = nen(len(v), '#fff6ea'); C = pha(C, k_(-N[:, 1], .1, .9) * .4, '#c3b7d6'); C = pha(C, (su(v) < .01) * 1., '#6d5a63'); C = pha(C, (v[:, 1] < .12) * 1., '#4a3b46'); C = pha(C, (np.linalg.norm(v - A([0, 1.29, 1.0]), axis=-1) < .06) * 1., '#d98a8a'); C = pha(C, (np.hypot(np.hypot(np.abs(v[:, 0]) - .125, v[:, 1] - 1.45), v[:, 2] - .74) < .038) * 1., '#23202c'); return C * toi(v, s, N, .15)[:, None], .9, 0
    dong('de', [(s, to, (-.42, -.03, -.70), (.42, 1.98, 1.02), .036)], dict(q=10000))
def sao():
    def s(P): a = np.arctan2(P[..., 0], P[..., 1]); r = np.hypot(P[..., 0], P[..., 1]); k = np.abs(((a / (2 * np.pi) * 5 + .5) % 1) - .5) * 2; R = .50 - .235 * k ** .85; return hoa((r - R) * .7, np.abs(P[..., 2]) - .15 * np.clip(1.15 - r / .55, .1, 1), .06) if 0 else np.maximum((r - R) * .7, np.abs(P[..., 2]) - .17 * np.sqrt(np.clip(1 - r / np.maximum(R, .05) * .9, 0, 1)) - .015) - .035
    def to(v, N): C = nen(len(v), '#ffd64a'); return pha(C, k_(v[:, 1], -.5, .5) * .6, '#fff3a8'), 1., .9
    dong('sao', [(s, to, (-.62, -.62, -.26), (.62, .62, .26), .034)])

# ================= người khổng lồ núi =================
DAKL, DAKL2, MA = '#96a6de', '#6f7cc4', '#ee95b2'
def da_kl(v, N, f=1., m=DAKL): C = nen(len(v), m); C = pha(C, k_(nhieu(v, 5 * f, 2), -.1, .6) * .45, DAKL2); C = pha(C, k_(-N[:, 1], .1, .9) * .5, '#3d4384'); return C
def mat():
    """gương mặt nhìn thẳng: trán, gò má, mũi, râu tuyết, tóc thông mọc sau trán. Mắt vẽ riêng."""
    M = (.40, .22, .86)
    def dau_(P): d = hoaN(.18, elip(P, (0, .15, 0), (1.05, 1.12, .95)), elip(P, (0, -.35, .25), (.95, .75, .80)), *(elip(P, (s * .52, -.18, .66), (.36, .28, .30)) for s in (-1, 1))); return khoet(d, min_(*(elip(P, (s * M[0], M[1], M[2] + .02), (.255, .215, .16)) for s in (-1, 1))), .07)
    def mui(P): return hoaN(.10, elip(P, (0, -.10, 1.10), (.235, .20, .235)), nang(P, (0, .28, .88), (0, -.05, 1.05), .10, .15), *(elip(P, (s * .175, -.15, 1.02), (.125, .105, .14)) for s in (-1, 1)))
    def tai_(P): return min_(*(elip(P, (s * 1.06, .10, -.02), (.18, .30, .20)) for s in (-1, 1)))
    def may(P): return min_(*(hoaN(.07, *(cau(P, (s * (.16 + i * .115), .475 + .075 * np.sin(i * .75 + .5), .985 - .045 * i * i * .5), .098 - .009 * abs(i - 1.6)) for i in range(5))) for s in (-1, 1))) + .018 * nhieu(P, 24)
    def rau(P):
        d = None
        for i in range(-6, 7):
            a = i / 6; x = a * .92; y0 = -.42 + .26 * a * a; z0 = .80 - .55 * a * a; L = 1.05 * (1 - .55 * a * a) + .12 * (i % 2); e = nang(P, (x, y0, z0), (x * .82, y0 - L, z0 + .10), .20, .045); d = e if d is None else hoa(d, e, .05)
        ria = min_(*(hoaN(.05, nang(P, (s * .07, -.33, 1.03), (s * .42, -.40, .98), .125, .10), nang(P, (s * .42, -.40, .98), (s * .68, -.26, .82), .10, .03)) for s in (-1, 1))); return hoa(d, ria, .02) + .010 * np.cos(P[..., 0] * 34 + 3 * np.sin(P[..., 1] * 4))
    def moi(P): return elip(P, (0, -.56, .99), (.17, .06, .10))
    rs = np.random.RandomState(4); TOC = []
    for i in range(46):
        a = rs.uniform(-1.45, 1.45); b = rs.uniform(-.55, .62); d0 = A([np.sin(a) * np.cos(b), np.cos(a) * np.cos(b), -np.sin(b) - .05]); p = A([0, .15, 0]) + d0 * A([1.03, 1.10, .93]); TOC.append((p, rs.uniform(.30, .48), rs.uniform(.115, .165)))
    def toc(P):
        d = np.full(P.shape[:-1], 9.)
        for p, h, r in TOC: q = P - p; rr = np.hypot(q[..., 0], q[..., 2]); u = q[..., 1] / h; e = (rr - r * np.clip(1 - u, 0, 1) * (.72 + .28 * ((u * 3.0) % 1 < .5))) * .6; d = np.minimum(d, np.maximum(e, np.maximum(-u * h - .1, u * h - h)))
        return d
    def s(P): return min_(hoaN(.05, dau_(P), mui(P), tai_(P)), may(P), rau(P), moi(P), toc(P))
    def to(v, N):
        C = da_kl(v, N); C = pha(C, np.clip(1.2 - np.linalg.norm((v - A([0, -.12, 1.15])) / A([.30, .26, .4]), axis=-1), 0, 1) * 1.6 * (mui(v) < .03), MA); C = pha(C, np.clip(1.1 - np.linalg.norm((np.abs(v) * A([1, 0, 0]) + v * A([0, 1, 1]) - A([.62, -.12, .86])) / A([.26, .2, .4]), axis=-1), 0, 1) * .8, MA); o = v[:, 1] > .95; C, k = tuyet(C, v, N, .55, .8)
        C = pha(C, (toc(v) < .02) * 1., '#1f5f5c'); C = pha(C, (toc(v) < .02) * k_(N[:, 1], .1, .5) * .9, TUYET); C = pha(C, (may(v) < .02) * 1., '#f4f7ff'); r = (rau(v) < .015) * 1.; C = pha(C, r, '#f4f7ff'); C = pha(C, r * k_(-np.cos(v[:, 0] * 34 + 3 * np.sin(v[:, 1] * 4)), .2, 1) * .35, '#a9bdf0'); C = pha(C, (moi(v) < .012) * 1., '#8a4f7c'); return C * toi(v, s, N, .16, .6)[:, None], .85, 0
    dong('mat', [(s, to, (-1.45, -1.95, -1.1), (1.45, 1.85, 1.45), .037)], dict(q=10000, mat=[M[0], M[1], M[2] - .045]))
def ban_tay():
    """bàn tay úp, ngón chỉ ra +z"""
    NG_ = [(-.62, .55, 1.00, .175), (-.22, .72, 1.28, .19), (.20, .72, 1.30, .19), (.58, .58, 1.10, .17)]
    def ngon_(P): d = None; L = [hoaN(.05, nang(P, (x, .30, z0 - .1), (x * 1.08, .40, (z0 + z1) / 2 + .05), r, r * .96), nang(P, (x * 1.08, .40, (z0 + z1) / 2 + .05), (x * 1.14, .19, z1 + .10), r * .96, r * .84)) for x, z0, z1, r in NG_]; L.append(hoaN(.05, nang(P, (.55, .26, -.15), (.98, .28, .22), .22, .19), nang(P, (.98, .28, .22), (1.10, .17, .55), .19, .155))); return L
    def mong(P): return min_(*(elip(P, (x * 1.14, .19 + r * .62, z1 + .15), (r * .56, r * .34, r * .62)) for x, z0, z1, r in NG_), elip(P, (1.105, .275, .60), (.09, .07, .11)))
    def s(P): return min_(hoaN(.10, elip(P, (0, .30, .05), (.80, .27, .74)), nang(P, (0, .34, -.5), (0, .50, -1.75), .40, .46), *ngon_(P)), mong(P))
    def to(v, N): C = da_kl(v, N); C = pha(C, k_(v[:, 2], .95, 1.35) * .45, MA); C = pha(C, (mong(v) < .008) * 1., '#d5dcff'); C, k = tuyet(C, v, N, .80, .95); C = pha(C, k_(-v[:, 2], 1.15, 1.2), '#c94b5a'); C = pha(C, k_(-v[:, 2], 1.15, 1.2) * (np.sin(np.arctan2(v[:, 0], v[:, 1] - .45) * 9) > 0) * 1., '#ffe6c0'); return C * toi(v, s, N, .14, .6)[:, None], .8, 0
    dong('bantay', [(s, to, (-1.1, -.15, -2.1), (1.4, 1.0, 1.65), .045)], dict(q=10000))
def ngon():
    """ngón tay (và ngón chân) dựng đứng, móng quay về +z"""
    def mo(P): return elip(P, (0, 2.28, .30), (.27, .42, .20))
    def s(P): return min_(hoaN(.10, nang(P, (0, -.6, -.15), (0, 1.2, -.08), .52, .47), nang(P, (0, 1.2, -.08), (0, 2.35, .02), .47, .42)) + .022 * np.exp(-((P[..., 1] - 1.25) / .16) ** 2) * np.cos(P[..., 1] * 60), mo(P))
    def to(v, N): C = da_kl(v, N, .6); C = pha(C, k_(v[:, 1], 1.7, 2.6) * .5, MA); C = pha(C, (mo(v) < .012) * 1., '#d5dcff'); C, _ = tuyet(C, v, N, .55, .75); C = pha(C, 1 - k_(v[:, 1] + .08 * nhieu(v, 4), .05, .25), TUYET); return C * toi(v, s, N, .3, .5)[:, None], .8, 0
    dong('ngon', [(s, to, (-.65, -.6, -.75), (.65, 2.85, .62), .062)], dict(q=10000))
MANH = ['#e8566a', '#ffd98a', '#4aa7c9', '#f7f0e4', '#8f6fd1', '#ff9a5c', '#5cc49a']
def khong_lo():
    """cả người khổng lồ nằm ngủ: nhìn từ trên cao ở cảnh cuối. Đầu ở -z, chân ở +z."""
    def dau_(P): return hoaN(.05, elip(P, (0, .24, -1.62), (.36, .33, .37)), elip(P, (0, .20, -1.38), (.32, .28, .24)))
    def mui(P): return hoaN(.04, elip(P, (0, .60, -1.52), (.085, .10, .085)), nang(P, (0, .50, -1.68), (0, .57, -1.55), .05, .06))
    def rau(P): return min_(*(nang(P, (i * .07, .42 - .03 * abs(i), -1.36), (i * .065, .40 - .03 * abs(i), -.95 + .05 * abs(i)), .10, .03) for i in range(-3, 4)))
    def chan_(P):
        d = hoaN(.22, elip(P, (0, .10, -.45), (.78, .42, .62)), elip(P, (0, .20, .10), (.72, .50, .55)), elip(P, (-.26, .22, .95), (.33, .40, .42)), elip(P, (.28, .26, .90), (.33, .46, .40)), elip(P, (0, .06, .75), (.72, .24, .95)), elip(P, (-.24, .14, 1.55), (.24, .22, .32)), elip(P, (.24, .14, 1.55), (.24, .22, .32))); return d + .018 * np.sin(P[..., 0] * 13 + 3 * nhieu(P, 2.2)) * np.sin(P[..., 2] * 9)
    def tay_(P): return hoaN(.05, nang(P, (.72, .22, -.62), (.86, .26, -.05), .17, .15), nang(P, (.86, .26, -.05), (.32, .70, .02), .14, .115), elip(P, (.20, .76, .02), (.20, .085, .17)), *(nang(P, (.12, .76, -.10 + i * .075), (-.06, .74, -.11 + i * .08), .045, .036) for i in range(4)))
    def banchan(P): return min_(*(hoaN(.04, elip(P, (s * .24, .26, 1.92), (.15, .26, .13)), *(cau(P, (s * .24 - .11 + i * .056, .50 - abs(i - 1.6) * .022, 1.96), .040 + (.016 if (i == 0) == (s > 0) and i in (0, 4) else 0)) for i in range(5))) for s in (-1, 1)))
    def goi(P): return hop(P, (0, .02, -1.66), (.85, .16, .46), .14)
    def s(P): return min_(hoa(dau_(P), mui(P), .03), rau(P), chan_(P), tay_(P), banchan(P), goi(P))
    def to(v, N):
        C = da_kl(v, N, 2); n = len(v); c = (chan_(v) < .012); gx = np.floor(v[:, 0] / .23 + 50).astype(int); gz = np.floor(v[:, 2] / .23 + 50).astype(int); i = (gx * 3 + gz * 5 + (gx * gz) % 3) % 7; Q = np.stack([mau(m) for m in MANH])[i]; fx = np.abs((v[:, 0] / .23 + 50) % 1 - .5); fz = np.abs((v[:, 2] / .23 + 50) % 1 - .5); ch = np.maximum(fx, fz) > .455; Q = np.where(ch[:, None], mau('#fff6e4'), Q); C = np.where(c[:, None], Q, C)
        bien = c & (v[:, 2] < -.72); C = np.where(bien[:, None], mau('#fff6e4'), C); C = pha(C, c * k_(N[:, 1] + .35 * nhieu(v, 4, 1), .95, 1.15) * .95, TUYET); C = pha(C, (goi(v) < .01) * 1., '#eef0ff'); C = pha(C, (rau(v) < .01) * 1., '#ffffff'); C = pha(C, (mui(v) < .015) * k_(v[:, 1], .52, .60), MA); C = pha(C, (tay_(v) < .01) * (v[:, 0] > .42) * 1., '#c94b5a')
        m = (np.abs(np.abs(v[:, 0]) - .145) < .085) & (np.abs(v[:, 2] + 1.60 - 1.2 * (np.abs(v[:, 0]) - .145) ** 2 / .03 * .04) < .014) & (v[:, 1] > .4); C = pha(C, m * 1., '#252a5c'); toc = (dau_(v) < .02) & (v[:, 2] < -1.80); C = pha(C, toc * 1., '#1f5f5c'); return C * toi(v, s, N, .10, .55)[:, None], .9, 0
    rs = np.random.RandomState(2); T = []
    for _ in range(70): a = rs.uniform(-1.5, 1.5); b = rs.uniform(-.2, 1.1); p = A([.35 * np.sin(a) * np.cos(b * .7), .24 + .31 * np.sin(b) * np.cos(a), -1.64 - .35 * np.cos(a) * np.cos(b * .8)]); T.append((p, rs.uniform(.10, .17)))
    def toc(P):
        d = np.full(P.shape[:-1], 9.)
        for p, h in T: q = P - p; u = q[..., 1] / h; d = np.minimum(d, np.maximum((np.hypot(q[..., 0], q[..., 2]) - .042 * np.clip(1 - u, 0, 1)) * .7, np.maximum(-q[..., 1] - .05, q[..., 1] - h)))
        return d
    dong('khonglo', [(s, to, (-1.1, -.2, -2.2), (1.15, 1.0, 2.15), .0245), (toc, lambda v, N: (pha(nen(len(v), '#1f5f5c'), k_(N[:, 1], .2, .6) * .7, TUYET), .9, 0), (-.5, .0, -2.15), (.5, .8, -1.4), .020)], dict(q=12000))
def ca():
    def th(P): return hoaN(.18, elip(P, (0, 0, .3), (.72, .62, 1.25)), nang(P, (0, .05, -.8), (0, .35, -2.0), .42, .12))
    def vy(P): q = P.copy(); q[..., 0] = np.abs(q[..., 0]); return hoaN(.06, elip(xoay(q, (.95, -.25, .45), .15, .5, -.35), (0, 0, 0), (.62, .07, .24)), elip(xoay(q, (.36, .42, -2.15), .25, -.6, .15), (0, 0, 0), (.48, .06, .22)))
    def s(P): d = hoa(th(P), vy(P), .10); return d + .014 * np.cos(P[..., 0] * 30) * k_(-P[..., 1], .12, .3) * k_(P[..., 2], -.4, .2)
    def to(v, N): C = nen(len(v), '#5a4fe0'); C = pha(C, k_(v[:, 1], -.1, .6) * .7, '#8f6bff'); C = pha(C, k_(-v[:, 1] - .15 + .1 * v[:, 2], .02, .10) * (np.abs(v[:, 0]) < .8), '#ffe3f4'); h = np.modf(np.sin(np.floor(v[:, 0] * 5) * 12.9 + np.floor(v[:, 2] * 5) * 78.2 + np.floor(v[:, 1] * 5) * 37.7) * 43758.5)[0]; q = np.linalg.norm((v * 5) % 1 - .5, axis=-1); C = pha(C, (np.abs(h) > .82) * (q < .33) * (v[:, 1] > 0) * 1., '#ffe98a'); C = pha(C, (np.hypot(np.hypot(np.abs(v[:, 0]) - .62, v[:, 1] - .02), v[:, 2] - .95) < .085) * 1., '#1a1440'); C = pha(C, (np.hypot(np.hypot(np.abs(v[:, 0]) - .60, v[:, 1] + .20), v[:, 2] - 1.0) < .13) * .8, '#ff9ac8'); return C, .5, .1
    dong('cavoi', [(s, to, (-1.7, -.75, -2.7), (1.7, .85, 1.65), .058)], dict(q=10000))

if __name__ == '__main__':
    VIEC = {}
    for k in NG:
        for f in (than, tay, chan, van, dau): VIEC[f.__name__ + '_' + k] = (lambda f=f, k=k: f(k))
    VIEC.update(duoi_cao=duoi, gay=gay, thong1=lambda: thong('thong1', [(.55, 1.55, 1.75), (1.55, 1.25, 1.6), (2.55, .95, 1.4), (3.4, .62, 1.25)], 0, 0), thong2=lambda: thong('thong2', [(.35, 1.15, 1.35), (1.1, .88, 1.2), (1.8, .58, 1.1)], 2, 0),
        da1=lambda: da('da1', [((0, .5, 0), (1.0, .8, .8), (.2, .4, .15)), ((.95, .2, .3), (.6, .5, .55), (.1, -.5, -.3)), ((-.85, .25, -.2), (.6, .55, .6), (-.2, .9, .3))], 1), da2=lambda: da('da2', [((0, .8, 0), (.6, 1.2, .6), (.12, .6, .18)), ((.6, .2, .2), (.5, .55, .5), (.2, .2, -.2))], 5),
        bang=bang, nha=nha, nguoituyet=nguoituyet, den=den, co=co, de=de, sao=sao, mat=mat, bantay=ban_tay, ngon=ngon, khonglo=khong_lo, cavoi=ca)
    ra_, chon = sys.argv[1], sys.argv[2:] or list(VIEC)
    for t in chon: VIEC[t]()
    json.dump(MAU, open(ra_, 'w'), separators=(',', ':'))
