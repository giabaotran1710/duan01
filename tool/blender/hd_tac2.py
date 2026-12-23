"""Heo đại chiến: quái riêng, boss riêng và món đặc trưng của bảy nơi thêm sau (nạp từ hd_tac.py, dùng chung phép tạc).
Mỗi nơi một nhóm: bida2 tulanh2 gacxep2 banhkem2 banco2 phongkhach2 xuong2. Đóng gói vào game/heodaichien/phong/<nơi>-quai.js."""
def tienS(P, hs, c=(0, 0, 0)):   # tiện tròn quanh trục y theo đường viền [(bán kính, cao)...]
    r = np.hypot(P[..., 0] - c[0], P[..., 2] - c[2]); y = P[..., 1] - c[1]; pts = [(0, hs[0][1])] + list(hs) + [(0, hs[-1][1])]; d = np.full(r.shape, 99.); trong_ = np.zeros(r.shape, bool)
    for (r0, y0), (r1, y1) in zip(pts, pts[1:]):
        ex, ey = r1 - r0, y1 - y0; l = ex * ex + ey * ey
        if l < 1e-9: continue
        t = np.clip(((r - r0) * ex + (y - y0) * ey) / l, 0, 1); d = np.minimum(d, np.hypot(r - r0 - ex * t, y - y0 - ey * t))
        if y1 != y0: q = (y0 > y) != (y1 > y); trong_ ^= q & (r < r0 + (y - y0) / (y1 - y0) * ex)
    return np.where(trong_, -d, d)
def xuyen(P, c, R, r, truc=1):   # vòng xuyến nằm ngang (truc=1) hay dựng đứng quay mặt ra trước (truc=2)
    q = tru(P, c); a, b = [(0, 2), (0, 1)][truc - 1]; return np.hypot(np.hypot(q[..., a], q[..., b]) - R, q[..., truc]) - r
KO = np.full
def phang(m, nh=.4, kl=.1, *vach):   # nền m rồi các mảng (hàm mặt nạ, màu, nhám, kim loại)
    def f(v, N):
        n = len(v); C = pha(np.ones((n, 3)), np.ones(n), m); a = KO(n, nh); b = KO(n, kl)
        for q in vach: k = np.clip(q[0](v, N), 0, 1); C = pha(C, k, q[1]); a = a + (q[2] - a) * k if len(q) > 2 else a; b = b + (q[3] - b) * k if len(q) > 3 else b
        return C, a, b
    return f
def son(m, nh, kl, *ks):   # nền m, ba lớp sơn sắc mép tính theo khoảng cách (màu ở ms)
    def f(v, N): n = len(v); L = [k(v, N) for k in ks]; L += [KO(n, -1.)] * (3 - len(L)); return pha(np.ones((n, 3)), np.ones(n), m), nh, kl, np.stack(L, -1)
    return f
def matz(sdf, x, y, z1=1.2, z0=.05): zz = np.linspace(z1, z0, 500); d = sdf(np.stack([KO(500, x), KO(500, y), zz], -1)); return [round(float(x), 3), round(float(y), 3), round(float(zz[np.argmax(d < 0)]), 3)]

# ================= bàn bi-a =================
def bida2():
    gay = lambda P: nang(P, (.50, .52, -.86), (.44, .46, 1.40), .055, .030)
    luoi_ = lambda P: np.minimum(np.maximum(np.abs(np.linalg.norm(tru(P, (0, .62, .10)) / A([1, .8, 1]), axis=-1) - .375) - .030, np.abs(P[..., 1] - .80) - .055), np.maximum(elip(P, (0, .785, .34), (.30, .030, .27)), -(P[..., 2] - .16)))
    chuot('co', ('#8d86a6', '#efe2d0', '#1f7a56'), 1.12, [(gay, phang('#e2b877', .35, 0, (lambda v, N: tron(-.18 - v[:, 2], 0, .01), '#4a1f1a'), (lambda v, N: tron(v[:, 2], 1.30, 1.305), '#5fb0ea')), (.30, .34, -1.0), (.64, .66, 1.5), .036), (luoi_, phang('#1fae6a', .3, 0), (-.44, .68, -.34), (.44, .92, .66), .036)])
    dong('phan', [(lambda P: khoet(hop(P, (0, .24, 0), (.25, .24, .25), .05), cau(P, (0, .66, 0), .27), .03), phang('#2f6fb8', .7, 0, (lambda v, N: tron(v[:, 1], .36, .37), '#6fc0f5', .95)), (-.3, -.04, -.3), (.3, .52, .3), .045)])
# ================= ngăn đá =================
def tulanh2():
    th = lambda P: hoa(elip(P, (0, .50, 0), (.40, .48, .38)), cau(P, (0, .86, .02), .315), .16)
    def sdf(P):
        d = th(P)
        for s in (-1, 1): d = hoa(d, elip(xoay(P, (s * .40, .50, -.02), .15, 0, s * .45), (0, -.06, 0), (.075, .30, .16)), .05)
        return d
    bung = lambda v, N: np.where(v[:, 2] > 0, np.minimum(.285 - np.hypot(v[:, 0], (v[:, 1] - .42) * .72), .9), -1.)
    mt = lambda v, N: np.where(v[:, 2] > .1, np.maximum(.150 - np.hypot(v[:, 0] - .115, v[:, 1] - .88), .150 - np.hypot(v[:, 0] + .115, v[:, 1] - .88)), -1.)
    chan = lambda P: np.minimum(elip(P, (.17, .05, .14), (.14, .055, .21)), elip(P, (-.17, .05, .14), (.14, .055, .21)))
    mo_ = lambda P: np.minimum(nang(P, (0, .79, .28), (0, .77, .50), .095, .020), 9)
    khan = lambda P: np.minimum(xuyen(P, (0, .665, .0), .325, .070), hop(xoay(P, (.20, .52, .34), .25, .2, .12), (0, -.03, 0), (.075, .16, .030), .025))
    dong('c_canhcut', [(sdf, son('#22344f', .32, .2, bung, mt), (-.68, .0, -.48), (.68, 1.24, .48), .046), (chan, phang('#ff9a2e', .4, 0), (-.36, -.02, -.12), (.36, .14, .40), .040), (mo_, phang('#ffab2e', .35, 0), (-.13, .66, .16), (.13, .92, .56), .034), (khan, phang('#e23f4c', .8, 0, (lambda v, N: tron(np.sin(np.arctan2(v[:, 0], v[:, 2]) * 7), .1, .3), '#ffd8a8')), (-.44, .28, -.44), (.44, .78, .50), .040)],
         dict(mat=matz(th, .118, .885), rm=.080, cao=1.18, ty=.52, sau=-.38, k=1.18, ms=['#f6f8fb', '#f6f8fb', '#fff']))
    # người tuyết
    than = lambda P: hoa(cau(P, (0, .56, 0), .60) + .006 * np.sin(P[..., 0] * 17) * np.sin(P[..., 1] * 15) * np.sin(P[..., 2] * 16), cau(P, (0, 1.30, .02), .42), .10)
    xo = lambda P: np.minimum(tienS(P, [(.34, 1.62), (.42, 2.10), (.38, 2.12)]), np.minimum(xuyen(P, (0, 1.63, 0), .375, .040), xuyen(P, (0, 2.10, 0), .42, .034)))
    def tay(P):
        d = KO(P.shape[:-1], 9.)
        for s in (-1, 1): d = np.minimum(d, ongcong(P, [(s * .45, .82, .05), (s * .86, 1.05, .18), (s * 1.14, 1.32, .26)], [.060, .048, .036])); d = np.minimum(d, nang(P, (s * .98, 1.17, .22), (s * 1.22, 1.12, .34), .036, .026))
        return d
    def than_(P): return np.minimum.reduce([cau(P, (0, y, z), .062) for y, z in ((.86, .505), (.64, .590), (.42, .585))] + [cau(P, (np.sin(a) * .20, 1.23 - np.cos(a) * .11 + .04, .375 + .02 * np.cos(a)), .030) for a in (-1.1, -.55, 0, .55, 1.1)])
    kh = lambda P: np.minimum(np.minimum(xuyen(P, (0, 1.00, .01), .43, .092), hop(xoay(P, (.26, .76, .52), .12, .3, .14), (0, 0, 0), (.115, .26, .045), .035)), hop(xoay(P, (.10, .82, .54), .12, .1, -.10), (0, 0, 0), (.10, .20, .045), .035))
    dong('nguoituyet', [(than, phang('#eaf4ff', .75, 0, (lambda v, N: 1 - tron(v[:, 1], .0, .45), '#b9d6f2')), (-.72, -.06, -.70), (.72, 1.78, .70), .050), (xo, phang('#d9483f', .35, .5, (lambda v, N: tron(.05 - np.abs(v[:, 1] - 1.78), 0, .01), '#ffd257'), (lambda v, N: tron(.055 - np.abs(v[:, 1] - 2.10), 0, .01), '#c8d0d8', .3, .9)), (-.5, 1.56, -.5), (.5, 2.18, .5), .046), (tay, phang('#6a4128', .8, 0), (-1.32, .72, -.06), (1.32, 1.42, .44), .034), (than_, phang('#20242e', .5, 0), (-.26, .32, .32), (.26, 1.32, .68), .026), (lambda P: nang(P, (0, 1.30, .38), (.02, 1.25, .86), .088, .016), phang('#ff8a2a', .5, 0, (lambda v, N: tron(np.sin(v[:, 2] * 42), .5, .8) * .5, '#d9641a')), (-.13, 1.18, .30), (.13, 1.42, .92), .028), (kh, phang('#2f8f6a', .85, 0, (lambda v, N: tron(np.sin(np.where(v[:, 1] > .92, np.arctan2(v[:, 0], v[:, 2]) * 9, v[:, 1] * 26)), .0, .15), '#f6efd8')), (-.56, .44, -.56), (.56, 1.14, .66), .042)],
         dict(mat=[.150, 1.42, .400], rm=.088, cao=2.1, ty=.6))
# ================= gác xép =================
def gacxep2():
    bung = lambda P: elip(P, (0, .50, -.20), (.43, .37, .47)); dau = lambda P: cau(P, (0, .44, .32), .265)
    def chan(P):
        d = KO(P.shape[:-1], 9.)
        for s in (-1, 1):
            for z0, z1, z2 in ((.26, .55, .80), (.14, .22, .30), (.0, -.12, -.26), (-.12, -.46, -.78)): d = np.minimum(d, ongcong(P, [(s * .20, .44, z0), (s * .62, .80, z1), (s * .92, .03, z2)], [.062, .052, .034]))
        return d
    lung = lambda v, N: np.where(v[:, 1] > .45, np.maximum(.085 - np.hypot(v[:, 0], (v[:, 2] + .06) * .8), .125 - np.hypot(v[:, 0], (v[:, 2] + .32) * .8)), -1.)
    vach = lambda v, N: np.where(v[:, 1] > .3, .022 - np.abs(np.abs(v[:, 0]) - .20 + .10 * np.cos(v[:, 2] * 12)), -1.)
    dong('c_nhen', [(lambda P: hoa(bung(P), dau(P), .08), son('#5b3f92', .30, .35, lung, vach), (-.50, .06, -.74), (.50, .94, .64), .042), (chan, phang('#3a2a5e', .35, .4, (lambda v, N: tron(np.abs(v[:, 0]) - .54, 0, .01) * tron(.72 - np.abs(v[:, 0]), 0, .01), '#ffb52a', .25, .8), (lambda v, N: tron(.10 - v[:, 1], 0, .01), '#ff7a4a')), (-1.02, -.04, -.88), (1.02, .92, .90), .040)], dict(mat=matz(dau, .105, .50), rm=.095, cao=.92, ty=.62, sau=-.60, k=1.12, ms=['#ffcf4a', '#a37be0', '#fff']))
    # hộp hề: thân hộp, nắp, đầu hề, găng đấm
    sao = lambda x, y, R: R * (.70 + .30 * np.cos(np.arctan2(x, y) * 5)) - np.hypot(x, y)
    def mathop(v, N): x, y, z = v.T; m = np.abs(N[:, 0]) > np.abs(N[:, 2]); return np.where(np.abs(N[:, 1]) > .7, -1., sao(np.where(m, z, x), y - .52, .31))
    vien = lambda v, N: np.maximum(.055 - np.abs(v[:, 1] - .06), .055 - np.abs(v[:, 1] - .98))
    def goc_(v, N): x, y, z = v.T; m = np.abs(N[:, 0]) > np.abs(N[:, 2]); return np.where(np.abs(N[:, 1]) > .7, -1., np.abs(np.where(m, z, x)) - .50)
    def hopS(P): d = hop(P, (0, .52, 0), (.60, .52, .60), .05); d = khoet(d, hop(P, (0, 1.0, 0), (.50, .42, .50), .02), .02); return d
    quay_ = lambda P: np.minimum(np.minimum(nang(P, (.58, .52, 0), (.78, .52, 0), .050), nang(P, (.78, .52, 0), (.78, .80, .0), .045)), cau(P, (.86, .84, 0), .095))
    dong('hop_he', [(hopS, son('#2f7fc4', .35, .1, mathop, vien, goc_), (-.68, -.03, -.68), (.68, 1.10, .68), .052), (quay_, phang('#c8d0d8', .25, .9, (lambda v, N: tron(v[:, 0], .80, .81) * tron(v[:, 1], .74, .75), '#ff5a4a', .3, 0)), (.50, .40, -.14), (1.0, .98, .14), .040)], dict(cao=1.1, ty=.52, ms=['#ffcf4a', '#e2473f', '#e2473f']))
    dong('nap_he', [(lambda P: hop(P, (0, 0, .60), (.63, .055, .63), .04), son('#e2473f', .35, .1, lambda v, N: sao(v[:, 0], v[:, 2] - .60, .36)), (-.70, -.09, -.08), (.70, .09, 1.28), .050)], dict(ms=['#ffcf4a', '#fff', '#fff']))
    dhe = lambda P: hoa(cau(P, (0, .52, 0), .42), elip(P, (0, .36, .12), (.30, .20, .26)), .10)
    toc = lambda P: np.minimum.reduce([cau(P, (s * (.40 + .10 * np.cos(a)), .60 + .20 * np.sin(a), -.06 - .06 * np.sin(a * 2)), .165) for s in (-1, 1) for a in (-1.5, -.5, .5, 1.5)])
    mu = lambda P: np.minimum(tienS(P, [(.24, .88), (.03, 1.52)]), np.minimum(xuyen(P, (0, .90, 0), .235, .050), cau(P, (0, 1.55, 0), .095)))
    co = lambda P: np.maximum(np.hypot(P[..., 0], P[..., 2]) - (.50 + .05 * np.cos(np.arctan2(P[..., 0], P[..., 2]) * 12)), np.abs(P[..., 1] - .10 - .04 * np.cos(np.arctan2(P[..., 0], P[..., 2]) * 12)) - .055) * .7
    mieng = lambda v, N: np.where(v[:, 2] > .15, np.minimum(.225 - np.hypot(v[:, 0], (v[:, 1] - .40) * 1.25), .40 - v[:, 1]), -1.); rg = lambda v, N: np.minimum(mieng(v, N) - .035, v[:, 1] - .325)
    ma_ = lambda v, N: np.where(v[:, 2] > .1, np.maximum(.17 - np.hypot(v[:, 0] - .155, (v[:, 1] - .66) * .75), .17 - np.hypot(v[:, 0] + .155, (v[:, 1] - .66) * .75)), -1.)
    dong('dau_he', [(dhe, son('#ffe9d8', .45, 0, ma_, mieng, rg), (-.48, .06, -.48), (.48, 1.0, .48), .040), (toc, phang('#ff7a2a', .8, 0), (-.72, .24, -.32), (.72, 1.0, .24), .050), (mu, phang('#7a4fd0', .4, 0, (lambda v, N: tron(np.sin(v[:, 1] * 24 + np.arctan2(v[:, 0], v[:, 2])), .2, .35), '#ffcf4a'), (lambda v, N: np.maximum(tron(v[:, 1], 1.455, 1.465), tron(.945 - v[:, 1], 0, .01)), '#ff5a7a', .8)), (-.32, .80, -.32), (.32, 1.68, .32), .036), (co, phang('#fff2dc', .7, 0, (lambda v, N: tron(np.hypot(v[:, 0], v[:, 2]), .45, .46), '#ff5a7a')), (-.60, -.04, -.60), (.60, .24, .60), .040), (lambda P: cau(P, (0, .54, .47), .115), phang('#ff3a3a', .15, 0), (-.14, .40, .32), (.14, .68, .62), .034)], dict(mat=[.150, .665, .355], rm=.098, cao=1.6, ty=.5, ms=['#4fa8e8', '#8a1f2a', '#fff8ec']))
    gang = lambda P: hoa(hoa(elip(P, (0, 0, .34), (.36, .33, .40)), elip(P, (.20, .20, .16), (.16, .14, .24)), .06), nang(P, (0, 0, -.16), (0, 0, .10), .22, .24), .05)
    dong('gang', [(gang, phang('#e2382f', .22, 0, (lambda v, N: tron(-.02 - v[:, 2], 0, .01), '#fff2dc', .6), (lambda v, N: tron(.03 - np.abs(v[:, 2] + .10), 0, .008), '#2f7fc4')), (-.42, -.38, -.42), (.42, .40, .80), .044)])
    # bẫy chuột
    de = lambda P: np.minimum(np.minimum(hop(P, (0, .07, 0), (.60, .07, .92), .03), np.maximum(np.hypot(P[..., 1] - .17, P[..., 2]) - .085 - .018 * np.cos(P[..., 0] * 60), np.abs(P[..., 0]) - .40)), hop(P, (0, .15, -.46), (.24, .03, .22), .02))
    pm = lambda P: khoet(np.maximum(hop(P, (0, .30, -.46), (.17, .13, .20), .03), (P[..., 1] - .30) * .8 - (P[..., 2] + .46) * .6 - .06), np.minimum(cau(P, (.17, .28, -.40), .06), cau(P, (-.16, .26, -.52), .05)), .01)
    dong('bay_de', [(de, phang('#d9a868', .6, 0, (lambda v, N: tron(np.sin(v[:, 0] * 9 + np.sin(v[:, 2] * 3)), .6, .9) * .35, '#a87438'), (lambda v, N: tron(v[:, 1], .145, .15), '#c8d0d8', .3, .9), (lambda v, N: tron(.30 - np.hypot(v[:, 0], v[:, 2] - .55), 0, .01) * tron(v[:, 1], .13, .135) * tron(.05 - np.abs(np.hypot(v[:, 0], v[:, 2] - .55) - .22), 0, .01), '#d8413a', .6, 0)), (-.68, -.04, -1.0), (.68, .30, 1.0), .046), (pm, phang('#ffcf3a', .45, 0), (-.24, .14, -.72), (.24, .48, -.20), .030)])
    dong('bay_kep', [(lambda P: ongcong(P, [(-.50, 0, 0), (-.50, 0, .80), (.50, 0, .80), (.50, 0, 0)], [.052] * 4), phang('#dfe6ec', .22, .95), (-.60, -.10, -.10), (.60, .10, .90), .038)])
# ================= bánh sinh nhật =================
def banhkem2():
    def non(P): return np.minimum(tienS(P, [(.185, .78), (.205, 1.00), (.19, 1.01)]), np.minimum.reduce([cau(P, (0, 1.17, .06), .20)] + [cau(P, (np.cos(a) * .19, 1.09, .06 + np.sin(a) * .19), .145) for a in np.arange(5) * 1.2566]))
    tui = lambda P: np.minimum(hoa(nang(P, (0, .34, 1.16), (0, .50, .72), .045, .19), elip(P, (0, .60, .62), (.16, .18, .12)), .06), 9)
    chuot('bepkem', ('#d99a6c', '#ffeedd', '#e8567a'), 1.12, [(non, phang('#fffaf2', .75, 0, (lambda v, N: tron(.045 - np.abs(v[:, 1] - .83), 0, .008) * (np.hypot(v[:, 0], v[:, 2]) < .30), '#e8567a')), (-.40, .74, -.32), (.40, 1.42, .44), .044), (tui, phang('#ff9ab8', .4, 0, (lambda v, N: tron(v[:, 2], 1.03, 1.04), '#c8d0d8', .25, .9), (lambda v, N: tron(np.sin((v[:, 0] + v[:, 1]) * 30), .3, .5) * (v[:, 2] < 1.0) * .8, '#fff0f4')), (-.24, .26, .44), (.24, .82, 1.24), .038)])
    # bánh quy gừng
    def h2(P):
        x, y = np.abs(P[..., 0]), P[..., 1]; Q = np.stack([x, y, np.zeros_like(x)], -1); d = np.hypot(x, y - 1.50) - .43; d = hoa(d, nang(Q, (0, .98, 0), (0, .66, 0), .33, .36), .10); d = hoa(d, nang(Q, (.16, 1.00, 0), (.74, 1.10, 0), .20, .185), .08); return hoa(d, nang(Q, (.15, .56, 0), (.34, .19, 0), .22, .20), .08)
    def sdf(P): d = h2(P) + .09; e = np.abs(P[..., 2]) - .20 + .09; return np.minimum(np.maximum(d, e), 0) + np.hypot(np.maximum(d, 0), np.maximum(e, 0)) - .09
    truoc = lambda v, a: np.where(v[:, 2] > .02, a, -1.)
    kem = lambda v, N: truoc(v, np.maximum(.030 - np.abs(h2(v) + .115 + .016 * np.sin(np.arctan2(v[:, 1] - .9, v[:, 0]) * 34)), np.where(np.abs(v[:, 0]) < .30, np.minimum((.034 - np.abs(np.hypot(v[:, 0], v[:, 1] - 1.52) - .235)), 1.405 - v[:, 1]), -1.)))
    ma_ = lambda v, N: truoc(v, np.maximum(.070 - np.hypot(v[:, 0] - .265, v[:, 1] - 1.42), .070 - np.hypot(v[:, 0] + .265, v[:, 1] - 1.42)))
    no_ = lambda P: np.minimum(np.minimum(elip(P, (.15, 1.075, .25), (.155, .105, .06)), elip(P, (-.15, 1.075, .25), (.155, .105, .06))), cau(P, (0, 1.075, .27), .065))
    nut = lambda P: np.minimum(cau(P, (0, .86, .20), .070), cau(P, (0, .66, .20), .070))
    dong('gungquy', [(sdf, son('#b8692c', .75, 0, kem, ma_), (-1.02, -.06, -.28), (1.02, 2.02, .28), .042), (no_, phang('#e2394a', .3, 0), (-.36, .94, .14), (.36, 1.22, .38), .030), (nut, phang('#5ec8e8', .12, 0, (lambda v, N: (v[:, 1] < .76) * 1., '#ffcf4a')), (-.10, .56, .10), (.10, .96, .30), .028)], dict(mat=[.140, 1.60, .195], rm=.098, cao=2.0, ty=.8, ms=['#fff6ea', '#ff9a9a', '#fff']))
    # nến
    nen = lambda P: np.minimum(tienS(P, [(.30, 0), (.30, .92), (.24, 1.00)]) + .012 * np.cos(np.arctan2(P[..., 0], P[..., 2]) * 3 + P[..., 1] * 9), np.minimum.reduce([nang(P, (np.sin(a) * .29, .90, np.cos(a) * .29), (np.sin(a) * .31, .90 - l, np.cos(a) * .31), .060, .075) for a, l in ((.3, .30), (1.7, .16), (2.9, .36), (4.4, .22), (5.4, .12))]))
    dong('nen', [(nen, son('#fff4e4', .4, 0, lambda v, N: np.where(np.hypot(v[:, 0], v[:, 2]) < .325, .075 - np.abs((np.arctan2(v[:, 0], v[:, 2]) / 6.2832 + v[:, 1] * 1.5) % .5 - .25), -1.)), (-.40, -.03, -.40), (.40, 1.06, .40), .042), (lambda P: nang(P, (0, .96, 0), (.02, 1.13, 0), .030), phang('#2a1a18', .9, 0), (-.06, .90, -.06), (.08, 1.18, .06), .022)], dict(cao=1.1, ms=['#ff5a7a', '#fff', '#fff']))
# ================= bàn cờ =================
def banco2():
    DE = [(.44, 0), (.46, .12), (.40, .22), (.27, .30), (.24, .42), (.31, .47), (.30, .53)]
    ngua = lambda P: hoa(hoa(hoa(nang(P, (0, .48, -.08), (0, .92, -.06), .25, .22), elip(P, (0, 1.05, .12), (.17, .21, .28)), .10), nang(P, (0, 1.00, .24), (0, .86, .46), .145, .115), .08), np.minimum.reduce([latai(P, (s * .10, 1.18, -.02), -.1, 0, s * -.15, .24, .085, .035, .02) for s in (-1, 1)]), .04)
    bom = lambda P: np.maximum(np.hypot(P[..., 0], np.maximum(np.abs(np.hypot(P[..., 1] - .80, (P[..., 2] - .10)) - .42) - .09, 0)) - .055 - .018 * np.cos(np.arctan2(P[..., 1] - .8, P[..., 2] - .1) * 22), P[..., 2] + .02) * .8
    dong('c_ma', [(ngua, phang('#5a2530', .16, .1, (lambda v, N: np.exp(-(((np.abs(v[:, 0]) - .06) / .035) ** 2 + ((v[:, 1] - .88) / .03) ** 2)) * (v[:, 2] > .4), '#1a0a10'), (lambda v, N: tron(np.abs(v[:, 0]), .03, .07) * tron(v[:, 1], 1.22, 1.24) * tron(N[:, 2], .2, .6) * .7, '#d98a8a')), (-.34, .40, -.44), (.34, 1.50, .64), .040), (lambda P: tienS(P, DE), phang('#5a2530', .16, .1, (lambda v, N: np.maximum(tron(.035 - np.abs(v[:, 1] - .50), 0, .008), tron(.03 - np.abs(v[:, 1] - .15), 0, .008)), '#e8b64a', .22, .9)), (-.54, -.04, -.54), (.54, .60, .54), .046), (bom, phang('#e8b64a', .25, .85), (-.12, .36, -.60), (.12, 1.40, .06), .036)], dict(mat=[.150, 1.085, .235], rm=.078, cao=1.42, ty=.50, sau=-.42, k=1.08))
    V = [(.60, 0), (.62, .16), (.54, .28), (.38, .40), (.29, .62), (.25, 1.05), (.36, 1.12), (.37, 1.22), (.27, 1.28), (.36, 1.55), (.40, 1.72), (.36, 1.76), (.16, 1.84), (.02, 1.86)]
    tg = lambda P: np.minimum(hop(P, (0, 2.03, 0), (.055, .21, .050), .02), hop(P, (0, 2.06, 0), (.155, .055, .050), .02)); rau = lambda P: np.minimum.reduce([elip(xoay(P, (s * .13, 1.335, .325), 0, s * .35, s * -.38), (0, 0, 0), (.165, .060, .060)) for s in (-1, 1)])
    ao = lambda P: np.maximum(np.maximum(np.abs(np.hypot(P[..., 0], P[..., 2]) - (.36 + .30 * np.clip(1.25 - P[..., 1], 0, 1.2) ** 1.2 + .022 * np.cos(np.arctan2(P[..., 0], P[..., 2]) * 14))) - .040, P[..., 2] - .10 + np.abs(P[..., 0]) * .1), np.abs(P[..., 1] - .68) - .60) * .7
    dong('vuaco', [(lambda P: tienS(P, V), son('#f3e2bd', .20, .05, lambda v, N: np.maximum(.060 - np.abs(v[:, 1] - 1.17), .055 - np.abs(v[:, 1] - .21)), lambda v, N: v[:, 1] - 1.655), (-.70, -.04, -.70), (.70, 1.90, .70), .046), (tg, phang('#e8b64a', .2, .9), (-.22, 1.78, -.10), (.22, 2.28, .10), .030), (rau, phang('#6a3a2a', .7, 0), (-.34, 1.20, .20), (.34, 1.46, .44), .026), (ao, phang('#b02a3a', .8, 0, (lambda v, N: np.maximum(tron(.17 - v[:, 1], 0, .01), tron(v[:, 1], 1.17, 1.18)), '#fff2dc', .9)), (-.98, .02, -.98), (.98, 1.34, .20), .050)], dict(mat=[.120, 1.52, .335], rm=.090, cao=2.2, ty=.7, ms=['#e8b64a', '#e8b64a', '#fff']))
    X = [(.62, 0), (.64, .18), (.55, .32), (.41, .46), (.35, .75), (.33, 1.25), (.44, 1.40), (.50, 1.50), (.50, 1.92)]
    def xe(P): d = tienS(P, X); d = khoet(d, np.maximum(np.hypot(P[..., 0], P[..., 2]) - .35, 1.62 - P[..., 1]), .01); a = np.arctan2(P[..., 0], P[..., 2]); k = np.abs((a / np.pi * 3 + .25) % 1 - .5); return khoet(d, np.maximum((.13 - k) * -1.2, 1.68 - P[..., 1]), .01)
    dong('xe_co', [(xe, son('#f3e2bd', .18, .05, lambda v, N: np.maximum(.055 - np.abs(v[:, 1] - 1.46), .055 - np.abs(v[:, 1] - .24))), (-.72, -.04, -.72), (.72, 2.0, .72), .050)], dict(cao=2, ms=['#e8b64a', '#fff', '#fff']))
# ================= phòng khách =================
def phongkhach2():
    def soi(P):   # quả len: ba lớp sợi quấn theo ba hướng
        r = np.linalg.norm(P - A([0, .55, 0]), axis=-1); q = (P - A([0, .55, 0])) / np.maximum(r, 1e-3)[..., None]; H3 = [(1, .3, .2), (-.3, 1, .4), (.4, -.2, 1)]; k = np.argmax(np.stack([np.sin(q @ A(h) * 3.1 + i * 2.1) for i, h in enumerate(H3)], -1), -1); t = np.stack([q @ A(h) for h in H3], -1); return r, np.take_along_axis(t, k[..., None], -1)[..., 0], k
    def len_(P): r, t, k = soi(P); return (r - .52 - .026 * np.cos(t * 30)) * .8
    def tl(v, N): r, t, k = soi(v); n = len(v); C = pha(np.ones((n, 3)), np.ones(n), '#2f9e9a'); C = pha(C, tron(np.cos(t * 30), .2, -.9) * .55, '#125a5c'); C = pha(C, (k == 1) * .35, '#7fe0cf'); return C, .9, 0
    dong('c_len', [(len_, tl, (-.62, -.08, -.62), (.62, 1.18, .62), .038)], dict(mat=[.155, .66, .478], rm=.098, cao=1.1, ty=.55, sau=-.5, k=1.10))
    # quạt điện
    de = lambda P: np.minimum(np.minimum(tienS(P, [(.56, 0), (.58, .08), (.46, .17), (.14, .22)]), nang(P, (0, .15, -.06), (0, 1.02, -.12), .085, .070)), np.minimum(hoa(elip(P, (0, 1.24, -.24), (.27, .27, .36)), nang(P, (0, 1.24, .0), (0, 1.24, .16), .10), .05), 9))
    nutb = lambda P: np.minimum.reduce([hop(P, (x, .185, .36), (.055, .035, .05), .02) for x in (-.21, -.07, .07, .21)])
    dong('quat_de', [(de, phang('#3f86c9', .30, .2, (lambda v, N: tron(.05 - np.abs(v[:, 1] - .05), 0, .01), '#dfe6ec', .25, .9), (lambda v, N: tron(.03 - np.abs(v[:, 2] + .30), 0, .008) * (v[:, 1] > .9), '#ffcf4a')), (-.64, -.04, -.66), (.64, 1.58, .64), .050), (nutb, phang('#ff5a4a', .4, 0, (lambda v, N: (v[:, 0] > -.14) * 1., '#fff2dc')), (-.30, .12, .28), (.30, .24, .44), .026)], dict(mat=[.105, 1.27, .33], rm=.092, cao=2.0, ty=1.24))
    def canh(P):
        d = KO(P.shape[:-1], 9.)
        for i in range(3): q = xoay(P, (0, 0, 0), 0, 0, i * 2.0944); e = xoay(q, (0, .40, 0), 0, .42, .18); d = np.minimum(d, elip(e, (0, 0, 0), (.225, .33, .040)))
        return np.minimum(d, tru_z(P, (0, 0, 0), .15, .15, .09, .04))
    dong('quat_canh', [(canh, phang('#8fe0f0', .15, 0, (lambda v, N: tron(.17 - np.hypot(v[:, 0], v[:, 1]), 0, .01), '#ffcf4a')), (-.78, -.78, -.16), (.78, .78, .16), .040)])
    dong('quat_mat', [(lambda P: tru_z(P, (0, 0, 0), .27, .27, .07, .05), phang('#ffcf4a', .3, .1, (lambda v, N: tron(.235 - np.hypot(v[:, 0], v[:, 1]), 0, .01), '#fff2dc'), (lambda v, N: tron(.024 - np.abs(np.hypot(v[:, 0], v[:, 1] + .22) - .10), -.004, .010) * (v[:, 1] > -.185) * (v[:, 2] > .02), '#7a1f1a')), (-.31, -.31, -.10), (.31, .31, .10), .020)])
    # chân mèo: nhìn từ trên, cổ chân vươn lên về phía ghế
    def chan(P):
        d = hoa(elip(P, (0, .62, .05), (.98, .62, 1.05)), nang(P, (0, 1.0, -.3), (0, 5.2, -3.4), .80, 1.05), .4)
        for x, z in ((-.66, .82), (-.23, 1.08), (.23, 1.08), (.66, .82)): d = hoa(d, elip(P, (x, .46, z), (.34, .44, .42)), .10)
        return d
    vuot = lambda P: np.minimum.reduce([ongcong(P, [(x, .34, z + .30), (x * 1.04, .26, z + .52), (x * 1.06, .06, z + .60)], [.080, .060, .018]) for x, z in ((-.66, .82), (-.23, 1.08), (.23, 1.08), (.66, .82))])
    dong('chanmeo', [(chan, phang('#e08a3a', .92, 0, (lambda v, N: tron(np.sin(v[:, 1] * 3.3 + np.abs(v[:, 0]) * .8), .55, .75) * (v[:, 1] > 1.5) * tron(N[:, 2] + N[:, 1], -.2, .2), '#b05c1c'), (lambda v, N: tron(1.28 + .10 * np.sin(np.arctan2(v[:, 0], v[:, 2]) * 7) - v[:, 1], 0, .08) * tron(v[:, 2], -.55, -.35), '#fff2e0')), (-1.4, -.05, -4.6), (1.4, 6.3, 1.62), .115), (vuot, phang('#f7f0e4', .2, 0), (-.86, .0, .98), (.86, .46, 1.78), .045)], dict(q=4500))
# ================= xưởng =================
def xuong2():
    mu = lambda P: np.minimum(np.minimum(np.maximum(elip(P, (0, .74, .02), (.335, .34, .37)), .74 - P[..., 1]), np.maximum(elip(P, (0, .755, .14), (.40, .045, .47)), -9 + 0 * P[..., 1])), np.maximum(elip(P, (0, .74, .02), (.07, .385, .41)), .74 - P[..., 1]))
    co = lambda P: np.minimum(nang(P, (.42, .36, -.10), (.42, .46, .66), .055), khoet(tru_z(P[..., [0, 2, 1]], (.42, .80, .47), .16, .16, .050, .02), hop(P, (.42, .47, .90), (.070, .12, .13), .01), .01))
    chuot('tho', ('#e07b34', '#f6e6cc', '#2f6db0'), 1.10, [(mu, phang('#ffd02e', .25, .05, (lambda v, N: tron(.045 - np.abs(v[:, 0]), 0, .008) * (v[:, 1] > .8), '#fff6d8')), (-.46, .66, -.44), (.46, 1.18, .66), .044), (co, phang('#c8d3dc', .22, .95), (.24, .28, -.18), (.60, .56, 1.0), .036)])
    # xe tăng thiếc
    def xich(P):
        d = KO(P.shape[:-1], 9.)
        for s in (-1, 1):
            q = tru(P, (s * .60, .30, 0)); z = np.maximum(np.abs(q[..., 2]) - .62, 0); r = np.hypot(z, q[..., 1]); a = np.where(np.abs(q[..., 2]) > .62, np.arctan2(q[..., 1], np.abs(q[..., 2]) - .62) * .30, q[..., 2]); e = np.maximum(r - .285 - .018 * np.sign(np.cos(a * 34)) * .8, np.abs(q[..., 0]) - .165); d = np.minimum(d, e)
        return d * .8
    than = lambda P: np.minimum(np.minimum(np.maximum(hop(P, (0, .47, 0), (.50, .22, .84), .06), (P[..., 1] - .47) * .7 + np.abs(P[..., 2]) * .7 - .66), hop(P, (0, .68, 0), (.72, .035, .80), .025)), np.minimum(cau(P, (.34, .52, .80), .085), cau(P, (-.34, .52, .80), .085)))
    sao = lambda x, y, R: R * (.70 + .30 * np.cos(np.arctan2(x, y) * 5)) - np.hypot(x, y)
    banhx = lambda v, N: tron(np.maximum.reduce([.150 - np.hypot(v[:, 1] - .30, v[:, 2] - z) for z in (-.60, -.20, .20, .60)]), 0, .01) * (np.abs(N[:, 0]) > .7)
    dong('xetang', [(xich, phang('#2b2d36', .6, .4, (banhx, '#ffcf4a', .3, .5), (lambda v, N: tron(np.maximum.reduce([.055 - np.hypot(v[:, 1] - .30, v[:, 2] - z) for z in (-.60, -.20, .20, .60)]), 0, .01) * (np.abs(N[:, 0]) > .7), '#c4483f')), (-.82, -.04, -.98), (.82, .64, .98), .050), (than, phang('#4f8a5a', .28, .55, (lambda v, N: tron(.030 - np.abs(v[:, 1] - .68), 0, .008), '#ffcf4a', .25, .8), (lambda v, N: tron(-np.minimum(cau(v, (.34, .52, .80), .085), cau(v, (-.34, .52, .80), .085)), -.012, 0), '#fff2b0')), (-.78, .20, -.92), (.78, .80, .94), .048)], dict(cao=1.4, ty=.5))
    thap = lambda P: np.minimum(np.minimum(hoa(np.maximum(elip(P, (0, 0, 0), (.47, .36, .52)), -P[..., 1]), nang(P, (0, .16, .30), (0, .20, 1.10), .115, .10), .05), np.maximum(np.abs(np.hypot(P[..., 0], P[..., 1] - .202) - .115) - .050, np.abs(P[..., 2] - 1.14) - .10)), tienS(P, [(.24, .28), (.26, .38), (.22, .42)], (0, 0, -.16)))
    dong('xetang_thap', [(lambda P: khoet(thap(P), np.minimum(nang(P, (0, .20, 1.0), (0, .21, 1.4), .070), np.maximum(np.hypot(P[..., 0], P[..., 2] + .16) - .18, .33 - P[..., 1])), .01), son('#5fa06a', .28, .5, lambda v, N: np.where(np.abs(N[:, 0]) > .55, sao(v[:, 2] + .06, v[:, 1] - .17, .13), -1.), lambda v, N: np.maximum(.025 - np.abs(v[:, 1] - .035), np.where(v[:, 2] > .9, .03 - np.abs(v[:, 2] - 1.14), -1.))), (-.54, -.04, -.58), (.54, .50, 1.30), .040)], dict(ms=['#fff2dc', '#ffcf4a', '#fff'], cao=.9, ty=.2))
    # máy dập
    ep = lambda P: np.minimum(np.minimum(hop(P, (0, .34, 0), (1.50, .30, 1.50), .06), hop(P, (0, .92, 0), (1.05, .34, 1.05), .10)), nang(P, (0, 1.1, 0), (0, 6.5, 0), .42))
    dong('ep', [(ep, son('#5a6a80', .30, .7, lambda v, N: np.where((v[:, 1] < .66) & (np.abs(N[:, 1]) < .7), .11 - np.abs(((np.where(np.abs(N[:, 0]) > np.abs(N[:, 2]), v[:, 2], v[:, 0]) + v[:, 1]) % .60) - .30), -1.), lambda v, N: np.where((v[:, 1] > .5) & (v[:, 1] < 1.35), .05 - np.abs(np.maximum(np.abs(v[:, 0]), np.abs(v[:, 2])) - 1.0), -1.)), (-1.60, -.04, -1.60), (1.60, 6.9, 1.60), .110)], dict(q=4500, ms=['#ffb52a', '#ffb52a', '#fff']))
NHOM = dict(bida=bida2, tulanh=tulanh2, gacxep=gacxep2, banhkem=banhkem2, banco=banco2, phongkhach=phongkhach2, xuong=xuong2)
TAC.update({k + '2': f for k, f in NHOM.items()})
