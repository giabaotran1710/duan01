/* Gà năng động - nhân vật gà: tạc hình và diễn hoạt.
 * Gà nhìn về +x, gốc toạ độ ở mặt đất giữa hai chân, cao khoảng 1,6 m tính cả mào.
 */
(function () {
  'use strict';
  const G = window.GND, T = G.T, C = G.C, L = G.L;

  // Bảy giống gà: hình dáng khác nhau thật chứ không chỉ đổi màu
  G.GIONG = [
    { id: 'dongho', than: 'ga_than', ty: 1, dui: 1, co: 0, mao: 1, tich: 1, duoi: [8, 1, 1], long: 1 },
    { id: 'tre', than: 'ga_than', ty: .86, dui: .85, co: .03, mao: .85, tich: .8, duoi: [9, 1.35, .8], long: 1 },
    { id: 'dongtao', than: 'ga_than', ty: 1.04, dui: 2.6, co: -.02, mao: .7, tich: 1.25, duoi: [6, .68, 1.1], long: 1 },
    { id: 'ac', than: 'ga_xu', ty: .92, dui: 1.05, co: -.05, mao: .62, tich: .7, duoi: [7, .62, 1.7], long: 1, bom: 1 },
    { id: 'mai', than: 'ga_dom', ty: .98, dui: .95, co: -.02, mao: .55, tich: .6, duoi: [6, .55, 1.15], long: 1 },
    { id: 'choi', than: 'ga_than', ty: 1.04, dui: 1.25, co: .12, mao: .42, tich: .45, duoi: [7, .9, .9], long: 0 },
    { id: 'phuong', than: 'ga_than', ty: 1.02, dui: 1, co: .08, mao: 1.1, tich: .6, duoi: [9, 1.75, 1.05], long: 1, phuong: 1 },
  ];

  G.tacGa = function (R) {
    let t; const moi = () => { T.reset(); return G.Tac(); }, them = (n, o) => R.themMesh(n, t.xong(o));
    // thân (3 kiểu hoa văn), mảng số 10: đùi dùng chung mảng nên liền khối
    for (const [n, pat, us, vs, g] of [['ga_than', 1, 7.6, 7.6, -.62], ['ga_dom', 7, 6.4, 6.4, -.4], ['ga_xu', 13, 5.2, 8.5, -.5]]) {
      t = moi().mau(L.than, pat, 1.15).phan(10).tile(us, vs, 0, 0, g);
      const p = [['e', -.02, .10, 0, .39, .295, .28], ['e', .18, .20, 0, .25, .27, .24], ['e', -.31, .25, 0, .21, .16, .16]];
      if (n === 'ga_xu') p.push(['e', -.1, .02, 0, .36, .25, .31], ['e', .2, .1, 0, .24, .24, .27], ['e', -.33, .2, 0, .24, .22, .22]);
      t.nan(p, .034, { k: .17 }); them(n);
    }
    // lông cổ: hai tầng lá nhọn
    t = moi(); let k = 20;
    for (const [n, r0, y0, r1, y1, r2, y2, w, lech] of [[9, .14, .20, .265, .05, .325, -.17, .128, 0], [8, .12, .36, .20, .23, .262, .04, .112, .5]])
      for (let i = 0; i < n; i++) {
        const a = (i + lech) / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), d = 1 + .10 * Math.cos(a), l = 1 - .16 * Math.cos(a);
        t.mau(i % 2 ? L.co : L.co2, 5, .72).phan(k++).tile(3.2, 1);
        t.la([[c * r0, y0, s * r0], [c * r1 * d, y0 + (y1 - y0) * .9, s * r1], [c * r2 * d, y0 + (y2 - y0) * l, s * r2]], u => w * Math.pow(Math.sin(Math.PI * Math.min(1, u * .82 + .16)), .8), { up: [c, .35, s], n: 6, mang: -.12 });
      }
    them('ga_long', { hai: 1 });
    // đầu
    t = moi().mau(L.co, 13, 1.1).phan(11).tile(8, 12, 0, 0, .5).nan([['e', 0, 0, 0, .19, .185, .165], ['e', .06, -.05, 0, .14, .12, .13], ['e', -.05, -.12, 0, .13, .12, .13]], .024, { k: .1 });
    t.mau(L.mao, 0, .8).phan(12).nan([['e', .065, -.012, .098, .118, .128, .072], ['e', .065, -.012, -.098, .118, .128, .072]], .022, { k: .02 });
    t.mau(L.mat, 0, .7).phan(13); for (const z of [1, -1]) { T.push().tr(-.045, -.105, z * .148); t.cau(.032, .05, .02, 10, 6); T.pop(); } them('ga_dau');
    // mào đùn theo nét vẽ
    t = moi().mau(L.mao, 0, 1.25).phan(16).dun('M16 10 Q19 21 12.5 26 Q9.5 22 8 19 Q9 31 2.5 34 Q-.8 28 -1.6 22.5 Q-3 33 -9 33 Q-10.6 27 -10.4 20.5 Q-14.5 28 -19.5 24.5 Q-18 14 -15.5 5 Q0 13 16 10 Z', .06, { ty: .01, vat: .02, buoc: 5 }); them('ga_mao');
    t = moi().mau(L.mao, 0, 1.2).phan(16).nan([['c', .1, .1, 0, -.12, .12, 0, .035, .04], ['e', .05, .15, 0, .04, .05, .035], ['e', -.05, .165, 0, .045, .05, .035]], .02, { k: .05 }); them('ga_mao2'); // mào dâu
    t = moi().mau(L.mo, 0, 1.1).phan(17).nan([['c', .145, .004, 0, .235, -.002, 0, .064, .047], ['c', .235, -.002, 0, .322, -.052, 0, .046, .010]], .015, { k: .03 }); them('ga_moT');
    t = moi().mau(L.mo2, 0, .9).phan(18).nan([['c', .0, 0, 0, .12, -.012, 0, .043, .014]], .014); t.mau(L.mieng, 0, .5).phan(19); T.push().tr(.03, .025, 0); t.cau(.07, .018, .03, 10, 6); T.pop(); them('ga_moD');
    t = moi().mau(L.mao, 0, 1).phan(14).nan([['c', 0, 0, 0, 0, -.05, 0, .022, .032], ['e', 0, -.085, 0, .044, .078, .028]], .016, { k: .03 }); them('ga_tich');
    // mắt, con ngươi, mí, mắt gạch chéo, mắt cười
    t = moi().mau(L.mat, 0, 1.25).phan(15).cau(1, 1, 1, 18, 10); them('ga_mat');
    t = moi().mau(L.nguoi, 0, 0).phan(1).cau(1, 1, 1, 14, 8); them('ga_nguoi');
    t = moi().mau(L.mao, 0, 1).phan(12).mat(12, 7, (u, v) => { const p = Math.PI * u, q = Math.PI * .5 * v; return [-Math.cos(p), Math.sin(p) * Math.cos(q), Math.sin(p) * Math.sin(q)]; }, { cuc: (u) => [u < .5 ? -1 : 1, 0, 0] }); them('ga_mi', { hai: 1 });
    t = moi().mau(L.nguoi, 0, 0).phan(1); for (const g of [.78, -.78]) { T.push().rz(g).tr(0, -.75, 0); t.hop(.34, 1.5, .3); T.pop(); } them('ga_matX');
    t = moi().mau(L.nguoi, 0, 0).phan(1).ong([[-.9, -.25, 0], [-.5, .38, .1], [0, .55, .15], [.5, .38, .1], [.9, -.25, 0]], .16, 6); them('ga_matC');
    // cánh: xoắn ốc ở vai (nét quen của tranh gà), lông phủ, lông cánh
    t = moi();
    for (let i = 3; i >= 0; i--) { t.mau(i % 2 ? L.lcA : L.lcB, 5, .8).phan(30 + i).tile(3.4, 1); const y = -.005 - i * .05, z = -.012 + i * .005; t.la([[-.05, y, z], [-.32, y - .035 - i * .022, z], [-.68 + i * .07, y + .025 - i * .035, z]], u => .080 * Math.pow(Math.sin(Math.PI * Math.min(1, u * .8 + .19)), .62), { n: 8, mang: .25 }); }
    for (let i = 2; i >= 0; i--) { t.mau(i % 2 ? L.canh2 : L.canh, 0, .8).phan(40 + i); const y = .055 - i * .065, z = .02 + i * .006; t.la([[.02, y, z], [-.17, y - .015 - i * .01, z + .01], [-.38 + i * .04, y - .02 - i * .02, z]], u => .066 * Math.pow(Math.sin(Math.PI * Math.min(1, u * .8 + .19)), .62), { n: 7, mang: .2 }); }
    t.mau(L.canh, 9, 1).phan(46).tile(5.9, 7.2, .1, 0).nan([['e', -.02, 0, .03, .168, .136, .046]], .022); them('ga_canh', { hai: 1 });
    // đùi, bàn chân
    t = moi().mau(L.than, 13, 1.1).phan(10).tile(6, 9).nan([['c', 0, .03, 0, .01, -.14, 0, .135, .068]], .026); them('ga_dui');
    t = moi().mau(L.chan, 0, .95).phan(50).nan([['c', 0, .012, 0, .175, 0, 0, .034, .02], ['c', 0, .012, 0, .135, 0, .10, .032, .019], ['c', 0, .012, 0, .135, 0, -.10, .032, .019], ['c', 0, .015, 0, -.09, .005, 0, .03, .016], ['c', 0, .02, 0, -.005, .09, 0, .037, .033]], .016, { k: .035 }); them('ga_ban');
    t = moi().mau(L.mo, 0, .6).phan(51).nan([['c', 0, 0, 0, -.075, .03, 0, .022, .005]], .012); them('ga_cua');
    // chân gà Đông Tảo: cẳng to nổi từng hàng vảy, ngón mập
    t = moi().mau(L.chan2, 0, 1.1).phan(52).nan([['c', 0, .02, 0, 0, -.17, 0, .066, .080], ['c', 0, -.17, 0, 0, -.32, 0, .080, .074]], .024, { k: .03 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const a = (i + (j % 2) * .5 + .2) / 4 * 2 * Math.PI; t.mau(L.chan, 0, .42).phan(60 + j * 5 + i); T.push().tr(Math.cos(a) * .058, -.055 - j * .098, Math.sin(a) * .058).ry(-a); t.cau(.042, .055, .058, 10, 7); T.pop(); } them('ga_cangto');
    t = moi().mau(L.chan, 0, 1).phan(50).nan([['c', 0, .02, 0, .17, .008, 0, .062, .040], ['c', 0, .02, 0, .135, .008, .12, .058, .038], ['c', 0, .02, 0, .135, .008, -.12, .058, .038], ['c', 0, .02, 0, -.10, .01, 0, .05, .032], ['c', 0, .02, 0, -.005, .10, 0, .078, .074]], .021, { k: .03 }); for (const [x, z, k] of [[.075, 0, 1], [.150, 0, .8], [.062, .056, .95], [.118, .106, .75], [.062, -.056, .95], [.118, -.106, .75]]) { t.mau(L.chan, 0, .38).phan(80 + Math.round(x * 100 + z * 300)); T.push().tr(x, .058 - (1 - k) * .05, z); t.cau(.030 * k, .024, .034 * k, 8, 5); T.pop(); } them('ga_banto');
    // lúc trụi lông: da gà sần, quần đùi hoa, cánh cụt
    t = moi().mau(L.da, 7, 1.15).phan(10).tile(13, 13).nan([['e', -.02, .09, 0, .33, .245, .23], ['e', .16, .16, 0, .2, .21, .185], ['e', -.31, .2, 0, .1, .085, .085]], .032, { k: .15 }); them('ga_trui');
    t = moi().mau(L.quan, 15, 1.15).phan(60).tile(6.5, 6.5).nan([['e', -.07, .06, 0, .325, .25, .262], ['c', .0, -.02, .13, .035, -.15, .15, .135, .115], ['c', .0, -.02, -.13, .035, -.15, -.15, .135, .115], ['-b', 0, .42, 0, .9, .27, .9, .01, .01], ['-b', 0, -.42, 0, .9, .22, .9, .01, .01]], .028, { k: .1 });
    t.mau(L.quan2, 0, .9).phan(61); T.push().tr(-.07, .15, 0).sc(1.02, 1, .84); t.tien([[.302, -.022], [.325, -.022], [.325, .022], [.302, .022]], 26, { lien: 1 }); T.pop(); them('ga_quan');
    t = moi().mau(L.da, 7, 1).phan(48).tile(14, 14).nan([['c', 0, 0, 0, -.13, -.07, 0, .066, .05], ['c', -.13, -.07, 0, -.27, .0, 0, .05, .03]], .022, { k: .05 }); them('ga_cutCanh');
    t = moi().mau(L.da, 7, 1.1).phan(11).tile(14, 14).nan([['e', 0, 0, 0, .178, .175, .155], ['e', .06, -.05, 0, .135, .115, .125], ['e', -.03, -.12, 0, .1, .1, .1]], .024, { k: .1 }); t.mau(L.mao, 0, .8).phan(12).nan([['e', .065, -.012, .094, .108, .118, .07], ['e', .065, -.012, -.094, .108, .118, .07]], .022, { k: .02 }); them('ga_dauTrui');
    // nón lá: chằm tròn, quai lụa
    t = moi().mau(C.rom, 0, 1.2).phan(70).tile(1, 1).tien([[.36, -.02], [.33, .015], [.17, .155], [0, .30]], 26, { lien: 1 });
    for (let i = 1; i < 6; i++) { const r = .36 * i / 6.2, y = .30 - r * .87; t.mau(C.rom2, 0, .5).phan(71 + i); t.ong([...Array(17)].map((_, j) => [Math.cos(j / 16 * 6.2832) * (r + .004), y + .006, Math.sin(j / 16 * 6.2832) * (r + .004)]), .005, 4, { n: 24, ho: 1, up: [0, 1, 0] }); }
    t.mau(C.rom2, 0, .8).phan(78).tien([[0, .045], [.30, -.0], [.355, -.022]], 26, { lien: 1 }); them('non', { hai: 1 });
    // ống cong dùng chung: lông đuôi, cổ, cẳng chân...
    if (R.ten.ong === undefined) { R.themMesh('ong', G.luoiOng(9, 9, 1)); R.themMesh('lDuoi', G.luoiOng(14, 6, 1)); }
  };

  const loxo = (o, k, dich, cung, ham, dt) => { const v = 'v_' + k; o[v] = (o[v] || 0) + ((dich - o[k]) * cung - (o[v] || 0) * ham) * dt; o[k] += o[v] * dt; };
  const kep = (v, a, b) => v < a ? a : v > b ? b : v, tron = t => t * t * (3 - 2 * t);
  G.loxo = loxo; G.kep = kep; G.tron = tron;

  // Góc xoè và độ dài từng lông đuôi (độ, tính từ phía sau lên)
  const DUOI = [[104, .74, 1.0], [86, .98, 1.05], [68, 1.12, 1], [50, 1.08, .92], [33, .96, .8], [16, .84, .62], [0, .68, .45], [-15, .52, .3], [60, .62, .5]];

  G.taoGa = function (R) {
    const M = R.ten, g = {
      giong: 0, mauDa: 0, trui: 0, kieu: 'dung', pha: 0, nen: 0, duoi: 0, xoe: 0, vay: 0, nghieng: 0, cui: 0, mo: 0, tich: 0, xoeDuoi: 0, liec: 0, mat: 'thuong', non: 0, lac: 0, dc: 0, chop: 0, moLong: 1, ma: 1,
    };
    const q0 = [0, 0, 0], q1 = [0, 0, 0], q2 = [0, 0, 0], q3 = [0, 0, 0];

    // v: tốc độ chạy (m/s trong tranh), vy: tốc độ đứng, t: đồng hồ
    g.capNhat = function (dt, v, vy, t) {
      g.t = t; const k = g.kieu;
      if (k === 'chay') g.pha += dt * v / 3.0;
      else if (k === 'dung' || k === 'gay') g.pha += dt * .4;
      // nhún
      loxo(g, 'nen', k === 'truot' ? .30 : k === 'bo' ? -.22 : k === 'lao' ? -.26 : k === 'nhay' ? kep(-vy * .012, -.16, .05) : 0, 420, 24, dt);
      loxo(g, 'nghieng', k === 'chay' ? -.10 - v * .006 : k === 'nhay' ? kep(vy * .030, -.34, .36) : k === 'luon' ? -.10 : k === 'bo' ? -1.15 : k === 'lao' ? -.62 : k === 'truot' ? .42 : k === 'gay' ? .22 : k === 'cuoi' ? -.05 : 0, 190, 20, dt);
      loxo(g, 'duoi', k === 'dung' || k === 'gay' ? 0 : kep(vy * .045, -.9, .8) + (k === 'chay' ? .32 : k === 'truot' ? -1.15 : .15), 120, 11, dt);
      loxo(g, 'tich', kep(-vy * .05, -.7, .9) - (k === 'chay' ? .35 : 0), 160, 9, dt);
      loxo(g, 'xoe', k === 'luon' ? 1 : k === 'nhay' ? .55 : k === 'bo' ? .05 : k === 'lao' ? .12 : k === 'gay' ? .5 : 0, 260, 22, dt);
      loxo(g, 'cui', k === 'truot' ? 1 : k === 'bo' ? .7 : k === 'lao' ? .55 : k === 'gay' ? -.6 : 0, 240, 22, dt);
      loxo(g, 'xoeDuoi', k === 'gay' ? .35 : g.dc ? .25 : 0, 120, 12, dt);
      g.vay = Math.max(0, g.vay - dt * 3.2); g.mo = Math.max(k === 'gay' ? .9 : 0, g.mo - dt * 3.5); g.lac = Math.max(0, g.lac - dt * 2.4);
    };
    g.dap = () => { g.vay = 1; g.mo = Math.max(g.mo, .55); g.v_nen = (g.v_nen || 0) - 3.2; }; // một cái vỗ cánh
    g.nhun = a => { g.v_nen = (g.v_nen || 0) + a; };

    const ongTo = (a, b, c, d, r0, r1, det, kieu, len, col, part, pat, lw, ux, uy, uz, mesh) => R.curve(mesh === undefined ? M.ong : mesh, a, b, c, d, r0, r1, det, kieu, len, ux || 0, uy || 0, uz === undefined ? 1 : uz, col, part, pat, lw);

    g.ve = function (x, y, z, o) {
      o = o || {}; const S = G.GIONG[g.giong], k = g.kieu, t = g.t || 0, trui = g.trui > .5, da = g.dc ? 7 : g.giong, ty = S.ty * (o.ty || 1), P2 = Math.PI * 2, run = k === 'chay';
      R.ma = g.ma; R.da = da; R.chop = g.chop; R.nhan = 0; R.net = o.net || 1; R.xa = -1; R.thay = -1; R.bong = true;
      const s = Math.sin(g.pha * P2 * 2), bob = run ? Math.abs(Math.sin(g.pha * P2)) * .07 : k === 'dung' ? Math.sin(t * 2.6) * .012 : 0, hong = (k === 'truot' ? .30 : k === 'gay' ? .64 : .585) + (S.dui > 2 ? .03 : 0);
      T.push().tr(x, y, z).ry((o.huong || 0) - .10).rz(o.lon || 0); if (o.lon) T.tr(0, -.6 * ty * (o.tamLon || 0), 0); T.sc(ty);
      // khung gốc lưu lại để tính chân
      const nen = kep(g.nen, -.35, .45);
      T.push().tr(0, hong + bob - nen * .12, 0).rz(g.nghieng + (run ? s * .035 : 0)).sc(1 + nen * .45, 1 - nen, 1 + nen * .45);
      // ---- thân
      R.put(trui ? M.ga_trui : M[S.than]); if (trui) R.put(M.ga_quan);
      // ---- đầu và cổ: gà chạy gật đầu theo nhịp chân
      const gat = run ? ((g.pha * 2) % 1) : 0, hx = .365 + (run ? (gat < .35 ? gat / .35 : 1 - (gat - .35) / .65) * .075 - .03 : 0) + g.cui * .14, hy = .665 + S.co - g.cui * .30 - (run ? bob * .6 : 0) + nen * .10;
      const goc = -g.nghieng * .72 + g.cui * -.25 + (o.ngua || 0) + (g.lac ? Math.sin(t * 40) * g.lac * .25 : 0);
      if (!trui && S.long) { T.push().tr(.205 + g.cui * .05, .285, 0).rz(-.36 - g.cui * .5).sc(1, 1.02 + S.co, 1); R.put(M.ga_long); T.pop(); }
      T.pt(.17, .26, 0, q0); T.pt(.22 + g.cui * .05, .42, 0, q1); T.pt(hx - .08, hy - .24, 0, q2); T.pt(hx - .03, hy - .05, 0, q3);
      ongTo(q0, q1, q2, q3, (trui ? .105 : S.long ? .17 : .14) * ty, (trui ? .10 : .150) * ty, 1, 0, 3, trui ? L.da : L.co, 11, trui ? 7 : 13, 1.1);
      T.push().tr(hx, hy, 0).ry(-.34 + (o.quayDau || 0)).rz(goc).sc(1.24);
      R.put(trui ? M.ga_dauTrui : M.ga_dau);
      // mào rung theo nhịp
      T.push().tr(-.01, .10, 0).rz(-g.duoi * .12 - .03 * s).shx(-g.duoi * .16).sc(S.mao).tr(0, -.10, 0); R.put(S.mao < .5 ? M.ga_mao2 : M.ga_mao); T.pop();
      const mo = kep(g.mo, 0, 1); T.push().rz(mo * .30); R.put(M.ga_moT); T.pop();
      T.push().tr(.145, -.062, 0).rz(-mo * .62); R.put(M.ga_moD);
      T.pop();
      for (const zz of [1, -1]) { T.push().tr(.125, -.105 - mo * .03, zz * .042).rz(g.tich + s * .1 * (run ? 1 : 0)).rx(zz * -.12).sc(S.tich); R.put(M.ga_tich); T.pop(); }
      // mắt
      const mt = g.mat, soH = mt === 'so' ? 1.22 : mt === 'quyet' ? 1.02 : 1.08;
      for (const zz of [1, -1]) {
        T.push().tr(.072, .022, zz * .142).rx(zz * -.16).ry(zz * .22); if (zz < 0) T.sc(1, 1, -1);
        const cx = (T.push().sc(.077 * soH, .087 * soH, .046), 0);
        if (mt === 'xiu') { T.pop(); T.push().tr(0, 0, .03).sc(.062, .062, .05); R.put(M.ga_matX); T.pop(); }
        else if (mt === 'cuoi') { T.pop(); T.push().tr(0, -.012, .040).sc(.070, .085, .07); R.put(M.ga_matC); T.pop(); }
        else {
          R.put(M.ga_mat); T.pop();
          const pt = mt === 'so' ? .55 : 1; T.push().tr(.016 + g.liec * .022 + cx, -.004 + (mt === 'so' ? 0 : -.004), .037 * soH).sc(.040 * pt, .048 * pt, .016); R.put(M.ga_nguoi); T.pop();
          R.thay = L.mat; T.push().tr(.030 + g.liec * .022, .020, .052 * soH).sc(.0135, .0145, .006); R.put(M.ga_nguoi); T.pop(); R.thay = -1;
          if (mt !== 'so') { T.push().rz(mt === 'quyet' ? -.38 : -.05).sc(.086 * soH, .097 * soH, .056).rx(mt === 'quyet' ? -.42 : -.95 + (Math.sin(t * 1.7) > .985 ? 1.6 : 0)); if (trui) R.thay = L.da; R.put(M.ga_mi); R.thay = -1; T.pop(); }
        }
        T.pop();
      }
      if (g.non) { T.push().tr(-.03, .15, 0).rz(.16 + g.duoi * .05).sc(1.02); R.da = 0; R.put(M.non); R.da = da; T.pop(); }
      if (o.trenDau) o.trenDau();
      T.pop();
      // ---- cánh
      const vay = g.vay, quat = vay > 0 ? Math.sin((1 - vay) * Math.PI * 2.0) : 0, runRay = k === 'luon' ? Math.sin(t * 46) * .10 : 0;
      for (const zz of [1, -1]) {
        T.push().tr(.07, .20, zz * (trui ? .20 : .262));
        if (trui) { T.rz(-.2 - vay * 1.6 * Math.abs(quat) - (run ? Math.abs(s) * .5 : 0) - g.xoe * .8).rx(zz * -.25); R.put(M.ga_cutCanh); }
        else {
          const nang = g.xoe * .95 + quat * 1.0 + runRay * g.xoe + (run ? s * .05 : 0);
          T.rx(zz * (.06 + g.xoe * .52)).rz(-.10 - nang).sc(1 + g.xoe * .32, 1 + g.xoe * .30, zz); R.put(M.ga_canh);
        }
        T.pop();
      }
      // ---- đuôi
      const [n, dai, rong] = S.duoi;
      if (trui) { T.pt(-.36, .24, 0, q0); T.pt(-.46, .34, 0, q1); T.pt(-.50, .44 - g.duoi * .1, 0, q2); T.pt(-.60, .47 - g.duoi * .2, 0, q3); ongTo(q0, q1, q2, q3, .05, .035, .3, 3, 5, L.duoiB, 80, 5, .9, 0, 0, 1, M.lDuoi); }
      else {
        const mc = [L.duoiA, L.duoiB, L.duoiC, L.duoiD], mo2 = g.moLong;
        for (let i = 0; i < n; i++) {
          const F = DUOI[i], w = (F[0] + (i < 8 ? (g.xoeDuoi * (F[0] - 45)) : 0)) * Math.PI / 180, tre = g.duoi * (.55 + .10 * i) + Math.sin(t * (run ? 15 : 2.2) - i * .7) * (run ? .045 : .03), a = w - tre * .55, len = F[1] * dai * mo2, b0 = a + .42, b1 = a - .12 - tre * .3, b2 = a - (.72 * F[2] + .25) - tre * .55;
          const zz = ((i * 5) % 3 - 1) * .045, by = .24 + (F[0] - 45) * .0009, bx = -.36;
          const v = (r, w2, q) => T.pt(bx - Math.cos(w2) * r, by + Math.sin(w2) * r, zz + r * zz * 1.2, q);
          T.pt(bx + .06, by - .02, zz * .5, q0); v(len * .42, b0, q1); v(len * .92, b1, q2); v(len * 1.14, b2, q3);
          ongTo(q0, q1, q2, q3, .082 * rong * ty, .098 * rong * ty, .20, 3, 7 * dai, mc[(i * (S.phuong ? 3 : 1) + (i > 7 ? 1 : 0)) % 4], 80 + i, 5, 1.05, 0, 0, 1, M.lDuoi);
        }
        if (S.phuong) for (let i = 0; i < 3; i++) { T.push().tr(hx - .06, hy + .10, 0); T.pt(0, 0, 0, q0); T.pt(-.05, .14, 0, q1); T.pt(-.15 - i * .07, .24 - i * .02, 0, q2); T.pt(-.27 - i * .09, .17 - i * .05 - g.duoi * .1, 0, q3); T.pop(); ongTo(q0, q1, q2, q3, .012, .05, .5, 3, 2, mc[i + 1], 95 + i, 5, .8, 0, 0, 1, M.lDuoi); }
      }
      T.pop();
      // ---- chân: tính trong khung gốc, gối gập ra sau như chân chim
      const hy0 = hong + bob - nen * .12, d0 = .245, d1 = S.dui > 2 ? .33 : .345;
      for (let i = 0; i < 2; i++) {
        const ph = (g.pha + i * .5) % 1, zz = i ? -.13 : .13; let fx, fy, fp;
        if (run) { if (ph < .36) { fx = .30 - ph / .36 * .60; fy = 0; fp = ph > .27 ? -(ph - .27) * 5 : 0; } else { const u = (ph - .36) / .64, e = tron(u); fx = -.30 + e * .60; fy = Math.sin(Math.PI * Math.pow(u, .8)) * .33; fp = -.95 * (1 - u) * Math.min(1, u * 5 + .5) + .35 * Math.max(0, u - .6) * 2.5; } }
        else if (k === 'nhay') { fx = i ? -.24 : .20; fy = i ? .14 : .25; fp = i ? -1.0 : -.35; }
        else if (k === 'luon') { fx = -.12 - i * .10 + Math.sin(t * 9 + i * 2) * .03; fy = .10 + i * .05; fp = -.9; }
        else if (k === 'bo') { fx = -.42 - i * .06; fy = .62 + i * .08; fp = -1.9; }
        else if (k === 'lao') { fx = -.46 - i * .08; fy = .34 + i * .10 + Math.sin(t * 40 + i * 3) * .03; fp = -1.5; }
        else if (k === 'truot') { fx = .46 - i * .10; fy = .10 + i * .05; fp = .85; }
        else if (k === 'cuoi') { fx = .16; fy = .22; fp = .1; }
        else if (k === 'nga') { fx = i ? -.25 : .28; fy = .35 + i * .1; fp = i ? .7 : -.7; }
        else { fx = (i ? .07 : -.05) * (S.dui > 2 ? 2 : 1); fy = 0; fp = 0; }
        let bx = fx, by = fy + .055, dx = bx, dy = by - hy0, dd = Math.hypot(dx, dy); const mx = (d0 + d1) * .995;
        if (dd > mx) { const q = mx / dd; dx *= q; dy *= q; dd = mx; bx = dx; by = hy0 + dy; }
        const a = (d0 * d0 - d1 * d1 + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(0, d0 * d0 - a * a)), ux = dx / dd, uy = dy / dd, ex = ux * a + uy * hh, ey = hy0 + uy * a - ux * hh;
        T.push().tr(0, hy0, zz).rz(Math.atan2(ex, hy0 - ey)); if (trui) R.thay = L.da; R.put(M.ga_dui); R.thay = -1; T.pop();
        T.pt(ex * .75, ey + (hy0 - ey) * .25, zz, q0); T.pt(ex, ey, zz, q1); T.pt(ex + (bx - ex) * .4, ey + (by - ey) * .4, zz, q2); T.pt(bx, by, zz, q3);
        const rc = .034 * Math.sqrt(S.dui) * ty; ongTo(q0, q1, q2, q3, rc * 1.05, rc, 1, 0, 9, L.chan, 50, S.dui > 2 ? 0 : 8, .95);
        if (S.dui > 2) { T.push().tr(ex, ey, zz).rz(Math.atan2(bx - ex, ey - by)).sc(1, Math.hypot(bx - ex, by - ey) / .33, 1); R.put(M.ga_cangto); T.pop(); }
        T.push().tr(bx, by, zz).rz(fp).tr(0, -.045, 0); R.put(S.dui > 2 ? M.ga_banto : M.ga_ban); T.tr(-.03, .11, 0); R.put(M.ga_cua); T.pop();
      }
      T.pop(); R.xa = 0; R.chop = 0; R.da = 0; R.net = 1;
    };
    return g;
  };
})();
