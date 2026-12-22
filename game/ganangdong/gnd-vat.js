/* Gà năng động - vật thể trong màn: đồ trong sân, quái, vật giúp. Hàm G.ve.* vẽ từng con có cử động. */
(function () {
  'use strict';
  const G = window.GND, T = G.T, C = G.C, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const V = G.ve = {};

  G.tacVat = function (R) {
    let t; const moi = () => { T.reset(); return G.Tac(); }, them = (n, o) => R.themMesh(n, t.xong(o)), lap = (n, f) => { for (let i = 0; i < n; i++) f(i); };
    const M = R.ten;

    // ---- hạt thóc, trứng, mảnh vỡ, bụi
    t = moi().mau(C.vang, 0, 1.1).phan(1).tien([[0, -.5], [.17, -.36], [.245, -.08], [.2, .22], [.07, .42], [0, .5]], 10, { lien: 1 }); t.mau(C.vang2, 0, .7).phan(2); for (const z of [1, -1]) { T.push().tr(0, -.02, z * .205); t.cau(.045, .36, .05, 6, 6); T.pop(); } t.mau(C.co2, 0, .8).phan(3); T.push().tr(0, .52, 0); t.cau(.035, .10, .035, 6, 4); T.pop(); them('thoc');
    t = moi().mau(C.diep, 0, 1.2).phan(1).tien([[0, -.5], [.24, -.44], [.385, -.2], [.4, .02], [.31, .3], [.16, .46], [0, .52]], 16, { lien: 1 }); them('trung');
    t = moi().mau(C.vang, 0, .9).phan(1).cau(.5, .42, .5, 10, 7); them('longdo');
    t = moi().mau(C.diep, 0, .9).phan(1).dun([[-.5, -.3], [.1, -.5], [.55, -.05], [.2, .45], [-.35, .35]], .3, { vat: .06 }); them('manh');
    t = moi().mau(C.may, 0, .9).phan(1).nan([['e', 0, 0, 0, .42, .36, .36], ['e', .36, -.08, .05, .28, .26, .26], ['e', -.34, -.06, .02, .27, .24, .26], ['e', .05, .24, 0, .26, .22, .24]], .075, { k: .12 }); them('bui');
    t = moi().mau(C.giay, 0, .8).phan(1).tile(4, 1).la([[-.5, 0, 0], [0, .12, 0], [.5, -.05, 0]], .15, { up: [0, 0, 1], n: 6, mang: .4 }); them('longroi', { hai: 1 });
    t = moi().mau(C.son, 0, .9).phan(1).hop(.5, .5, .5); them('khoi');
    t = moi().mau(C.vang, 0, .9).phan(1).dun([...Array(10)].map((_, i) => { const a = i * PI / 5 + PI / 2, r = i % 2 ? .42 : 1; return [cos(a) * r * .5, sin(a) * r * .5]; }), .2, { vat: .05 }); them('sao');
    // vòng sóng khi giậm đất
    t = moi().mau(C.diep, 0, 1).phan(1).tien([[.82, 0], [.90, .10], [.97, .10], [1, 0]], 30, { lien: 1 }); them('song', { hai: 1 });

    // ---- đồ trong sân
    t = moi().mau(C.ngoi, 0, 1.3).phan(1).tien([[0, 0], [.29, 0, 1], [.44, .20], [.52, .50], [.47, .80], [.33, .98], [.32, 1.03]], 22, { lien: 1 }); t.mau(C.go2, 0, 1).phan(4).tien([[.32, 1.0], [.385, 1.03], [.385, 1.10], [.30, 1.12], [.27, 1.05], [0, 1.04]], 22, { lien: 1 });
    t.mau(C.tuong, 22, .9).phan(6).tile(15, 5.6, 0, .24); t.tien([[.508, .39], [.532, .46], [.53, .56]], 22, { lien: 1 }); t.mau(C.son, 0, 1).phan(8).tile(1); T.push().tr(0, .76, .475).rx(-.32).rz(PI / 4); t.hop(.2, .2, .02, { lien: 1 }); T.pop(); them('chum');
    t = moi().mau(C.da, 21, 1.35).phan(1).tile(7, 2).tien([[0, 0], [.40, 0, 1], [.43, .09, 1], [.27, .19], [.25, .30], [.58, .46], [.62, .70, 1]], 22, { giu: 1 }); t.mau(C.da2, 0, 1.1).phan(9).tien([[.62, .70], [.50, .71, 1], [.40, .56], [0, .50]], 22); them('coi');
    // chồng tre: đầu tròn nhìn thấy rõ từ mặt bên
    t = moi(); let k = 1; for (const [x, y] of [[-.42, .2], [0, .2], [.42, .2], [-.21, .56], [.21, .56], [0, .92]]) { T.push().tr(x, y, 0).rx(PI / 2); T.tr(0, -1.15 - .1 * ((k * 7) % 3), 0); t.mau(C.tre, 0, 1.15).phan(k).tien([[.205, 0, 1], [.205, 2.4, 1]], 14, { giu: 1 }); t.mau(C.rom, 0, 1).phan(k + 10).tien([[.205, 2.4], [.12, 2.4, 1]], 14); t.mau(C.go2, 0, .8).phan(k + 20).tien([[.12, 2.4], [.11, 2.32], [0, 2.32]], 12, { lien: 1 }); T.pop(); k++; } them('chongtre');
    t = moi().mau(C.rom, 3, 1.3).phan(1).tile(16, 2.6).tien([[.98, 0], [1.02, .16], [.90, .48], [.58, .78], [.20, .93], [0, .95]], 26, { lien: 1 }); t.mau(C.rom2, 0, .9).phan(2); T.push().tr(0, .9, 0); t.tru(.045, .035, .34, 8); T.pop(); them('rom');
    t = moi().mau(C.son, 0, 1.3).phan(1).tien([[.62, .06], [.74, .3], [.76, .5], [.74, .7], [.62, .94]], 26, { lien: 1 }); t.mau(C.rom, 0, 1.1).phan(2).tien([[.62, .94], [.64, .99], [.55, 1.0, 1], [0, 1.0]], 26, { lien: 1 }); t.mau(C.vang, 7, .9).phan(4).tile(26, 9).tien([[.735, .74], [.745, .82], [.70, .90]], 26, { lien: 1 }); t.mau(C.son2, 9, .8).phan(5); T.push().tr(0, 1.004, 0).rx(-PI / 2); t.tile(3.4).mat(1, 20, (u, v) => [cos(v * 2 * PI) * .3 * u, sin(v * 2 * PI) * .3 * u, 0], { uv: (u, v, p) => [p[0], p[1]], cuc: () => [0, 0, 1] }); T.pop(); them('trong');
    t = moi().mau(C.vang, 0, 1.3).phan(1); T.push().rx(PI / 2); t.tien([[0, -.05], [.56, -.05], [.67, 0], [.67, .07, 1], [.60, .105, 1], [.52, .06, 1]], 32, { giu: 1 }); t.mau(C.vang2, 0, 1).phan(2).tien([[.52, .06], [.36, .06, 1]], 32, { giu: 1 }); t.mau(C.vang, 0, 1.1).phan(3).tien([[.36, .06], [.33, .10, 1], [.27, .10, 1], [.25, .075, 1]], 28, { giu: 1 }); t.mau(C.son, 0, .9).phan(4).tien([[.25, .075], [.17, .085, 1]], 24, { giu: 1 }); t.mau(C.vang, 0, 1.1).phan(5).tien([[.17, .085], [.155, .17], [.10, .235], [0, .255]], 20, { lien: 1 }); // vành, lòng, núm chiêng
    for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; T.push().tr(cos(a) * .44, .065, sin(a) * .44); t.mau(C.vang, 0, .7).phan(8 + k); t.cau(.045, .032, .045, 8, 5); T.pop(); } T.pop(); them('chieng');
    t = moi().mau(C.go, 0, 1.1).phan(1); for (const x of [-.95, .95]) { T.push().tr(x, 0, 0); t.tru(.085, .07, 2.35, 10); T.pop(); } T.push().tr(0, 2.2, 0).rz(PI / 2).tr(0, -1.2, 0); t.tru(.075, .075, 2.4, 10); T.pop(); them('khungchieng');

    // ---- vật giúp
    t = moi().mau(C.son, 0, 1.25).phan(1).nan([['c', 0, .28, 0, .05, 0, 0, .17, .14], ['c', .05, 0, 0, .24, -.32, 0, .14, .02]], .03, { k: .1 }); t.mau(C.luc, 0, 1).phan(3).nan([['c', 0, .38, 0, -.03, .42, 0, .14, .07], ['c', -.03, .42, 0, .05, .62, 0, .04, .03]], .025, { k: .06 }); them('ot');
    t = moi().mau(C.luc, 14, 1.25).phan(1).tile(7, 7); T.push().tr(0, -.36, 0); t.hop(.74, .74, .30); T.pop(); t.mau(C.diep, 0, .7).phan(9).tile(1); for (const x of [-.14, .14]) { T.push().tr(x, -.375, 0); t.hop(.045, .77, .33, { lien: 1 }); T.pop(); T.push().tr(0, x - .022, 0); t.hop(.77, .045, .33, { lien: 1 }); T.pop(); } them('banhchung');

    // ---- chuột (đứng hai chân, mặc áo như trong tranh Đám cưới chuột)
    t = moi().mau(C.chuot, 13, 1.1).phan(1).tile(9, 14).nan([['e', 0, 0, 0, .23, .20, .20], ['c', .08, -.03, 0, .36, -.07, 0, .14, .055]], .024, { k: .1 }); t.mau(C.muc, 0, .4).phan(4); T.push().tr(.40, -.065, 0); t.cau(.045, .045, .05, 8, 6); T.pop();
    for (const z of [1, -1]) { T.push().tr(-.08, .18, z * .15).rx(z * .35).ry(-.35 * z); t.mau(C.chuot, 0, 1).phan(5); t.cau(.15, .16, .04, 14, 8); T.tr(.01, 0, z * .032); t.mau(C.hong, 0, .6).phan(6); t.cau(.095, .105, .02, 12, 6); T.pop(); T.push().tr(.13, .055, z * .135).rx(-z * .25); t.mau(C.diep, 0, .9).phan(7); t.cau(.062, .072, .035, 12, 8); T.tr(.018, -.004, z * .022); t.mau(C.muc2, 0, 0).phan(8); t.cau(.032, .038, .022, 10, 6); T.pop(); } them('chuot_dau');
    t = moi().mau(C.son, 15, 1.2).phan(1).tile(22, 7).tien([[.27, 0], [.265, .1], [.22, .30], [.15, .46], [.09, .52]], 18, { lien: 1 }); t.mau(C.vang, 0, .8).phan(3).tile(1).tien([[.283, -.005], [.29, .03], [.278, .065]], 18, { lien: 1 }); them('chuot_ao');
    t = moi().mau(C.chuot, 0, .9).phan(2).nan([['c', 0, .03, 0, .13, .025, 0, .055, .042]], .022); them('chuot_ban');
    t = moi().mau(C.muc, 0, 1).phan(1).tien([[.15, 0], [.165, .03], [.155, .10], [.13, .13], [0, .13]], 14, { lien: 1 }); them('khandong');
    // kèn, trống con, cờ, lồng đèn
    t = moi().mau(C.vang, 0, 1).phan(1); T.push().rz(-PI / 2); t.tien([[.022, 0], [.03, .42], [.05, .5], [.15, .64], [.13, .635], [0, .5]], 14, { lien: 1 }); T.pop(); them('ken', { hai: 1 });
    t = moi().mau(C.go, 0, .9).phan(1).tru(.022, .02, 1.5, 6); t.mau(C.son, 0, 1.1).phan(4).mat(8, 4, (u, v) => [-.02 - u * .62, 1.46 - v * (.5 - u * .16) - u * .05, sin(u * 5) * .07 * u], { uv: (u, v) => [u, v] }); t.mau(C.vang, 0, .7).phan(6).mat(8, 1, (u, v) => [-.02 - u * .64, 1.47 - (v ? .5 - u * .16 : 0) - u * .05 + (v ? -.05 : .0) * (sin(u * 40) * .5 + .5), sin(u * 5) * .07 * u - .012], {}); them('co', { hai: 1 });
    t = moi().mau(C.den2 || C.son, 0, 1.15).phan(1).tile(10, 1).tien([[.10, -.26], [.23, -.14], [.27, 0], [.23, .14], [.10, .26]], 18, { lien: 1 }); t.mau(C.vang, 0, .9).phan(3).tien([[0, .25], [.12, .25], [.12, .31], [0, .32]], 12, { lien: 1 }).tien([[0, -.32], [.12, -.31], [.12, -.25], [0, -.25]], 12, { lien: 1 }); t.mau(C.son, 0, .7).phan(5); T.push().tr(0, -.62, 0); t.tru(.05, .02, .3, 6); T.pop(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .2; t.mau(C.vang2, 0, .4).phan(8 + i).ong([[cos(a) * .10, -.26, sin(a) * .10], [cos(a) * .235, -.14, sin(a) * .235], [cos(a) * .276, 0, sin(a) * .276], [cos(a) * .235, .14, sin(a) * .235], [cos(a) * .10, .26, sin(a) * .10]], .009, 4, { n: 8 }); } them('longden');

    // ---- nhím: gai nhọn, chỉ trứng và bổ nhào có sóng mới hạ được
    t = moi().mau(C.go2, 13, 1.1).phan(1).tile(7, 10).nan([['e', -.08, .30, 0, .46, .33, .34], ['e', .22, .22, 0, .26, .22, .25]], .04, { k: .12 }); t.mau(C.tuong, 0, 1).phan(2).nan([['e', .36, .20, 0, .17, .15, .17], ['c', .40, .19, 0, .56, .18, 0, .10, .045]], .028, { k: .07 }); t.mau(C.muc2, 0, 0).phan(3); T.push().tr(.60, .185, 0); t.cau(.045, .045, .045, 8, 6); T.pop();
    for (const z of [1, -1]) { T.push().tr(.44, .275, z * .125); t.mau(C.diep, 0, .8).phan(4); t.cau(.05, .055, .03, 10, 6); T.tr(.012, 0, z * .02); t.mau(C.muc2, 0, 0).phan(5); t.cau(.026, .03, .018, 8, 6); T.pop(); T.push().tr(.24, .42, z * .19); t.mau(C.tuong2, 0, .8).phan(6); t.cau(.06, .07, .03, 8, 6); T.pop(); }
    k = 10; const rn = G.rng(5); for (let i = 0; i < 54; i++) { const a = -.2 + (i % 9) / 8 * 2.7, b = (Math.floor(i / 9) / 5 - .5) * 2.7 + (i % 2) * .22, cx = -.10 - cos(a) * cos(b) * .43, cy = .30 + sin(a) * cos(b) * .32, cz = sin(b) * .33; if (cy < .12) continue; const nx = cx + .10, ny = (cy - .30) * 1.5, nz = cz * 1.5, l = Math.hypot(nx, ny, nz), q = .30 + rn() * .1; t.mau(i % 3 ? C.ac : C.ac2, 0, .75).phan(k++).ong([[cx, cy, cz], [cx + nx / l * q * .5 - .02, cy + ny / l * q * .5, cz + nz / l * q * .5], [cx + nx / l * q - .07, cy + ny / l * q, cz + nz / l * q]], u => .048 * (1 - u) + .004, 5, { n: 3 }); } them('nhim');

    // ---- cóc: đệm nảy, đội khăn thầy đồ
    for (const [ten, da, da2] of [['coc', C.luc, C.luc2], ['coctia', C.cam, C.cam2]]) { // cóc tía dành cho tranh nền xanh
    t = moi().mau(da, 7, 1.25).phan(1).tile(6, 6).nan([['e', -.05, .28, 0, .50, .30, .44], ['e', .20, .36, 0, .34, .25, .36], ['e', -.28, .16, .30, .24, .17, .16], ['e', -.28, .16, -.30, .24, .17, .16], ['c', .24, .20, .27, .34, .05, .36, .09, .08], ['c', .24, .20, -.27, .34, .05, -.36, .09, .08], ['-c', .30, .30, -.4, .30, .30, .4, .0, .0]], .042, { k: .1 }); t.mau(C.tuong, 0, .9).phan(2).nan([['e', .18, .19, 0, .33, .15, .31]], .045);
    for (const z of [1, -1]) { T.push().tr(.20, .60, z * .20); t.mau(da, 0, 1).phan(1); t.cau(.13, .13, .12, 14, 8); T.tr(.045, .02, z * .05); t.mau(C.vang, 0, 1).phan(4); t.cau(.095, .095, .085, 12, 8); T.tr(.03, 0, z * .062); t.mau(C.muc2, 0, 0).phan(5); t.cau(.062, .035, .03, 10, 6); T.pop(); T.push().tr(.30, .015, z * .38); t.mau(da2, 0, 1).phan(6); t.cau(.16, .04, .10, 10, 6); T.pop(); } t.mau(da2, 0, .8).phan(7).ong([[.47, .34, .22], [.56, .325, .1], [.575, .32, 0], [.56, .325, -.1], [.47, .34, -.22]], .016, 5); them(ten); }

    // ---- quạ / diều hâu
    t = moi().mau(C.ac, 13, 1.15).phan(1).tile(9, 12).nan([['e', 0, 0, 0, .34, .19, .19], ['e', .30, .10, 0, .17, .155, .15]], .03, { k: .12 }); t.mau(C.diep, 0, .9).phan(9); T.push().tr(.165, .045, 0).rz(-PI / 2 + .32); t.tien([[.172, -.055], [.198, -.02], [.198, .03], [.170, .06]], 16, { lien: 1 }); T.pop(); /* quạ khoang: khoang cổ trắng */ t.mau(C.vang2, 0, 1).phan(2).nan([['c', .42, .11, 0, .58, .06, 0, .06, .012], ['c', .42, .06, 0, .53, .03, 0, .04, .01]], .017, { k: .02 }); for (const z of [1, -1]) { T.push().tr(.35, .145, z * .125); t.mau(C.diep, 0, .8).phan(3); t.cau(.058, .058, .03, 10, 6); T.tr(.012, 0, z * .02); t.mau(C.muc2, 0, 0).phan(4); t.cau(.028, .03, .018, 8, 6); T.tr(-.01, .05, 0).rz(-.4); t.mau(C.ac, 0, 0).phan(1); t.cau(.075, .022, .035, 8, 5); T.pop(); }
    lap(3, i => { t.mau(C.ac, 5, .9).phan(10 + i).tile(5, 1).la([[-.25, .02, (i - 1) * .05], [-.5, .0, (i - 1) * .12], [-.72, -.05, (i - 1) * .18]], .075, { up: [0, 1, 0], n: 5 }); }); them('qua', { hai: 1 });
    t = moi(); lap(5, i => { const a = -.15 - i * .28; t.mau(C.ac, 5, .9).phan(20 + i).tile(5, 1).la([[-.05, 0, .1], [-.05 - sin(-a) * .3, .03, .1 + cos(a) * .42 + .1], [-.05 - sin(-a) * .62, 0, .1 + cos(a) * .82 + .1]], .11, { up: [0, 1, 0], n: 6 }); }); t.mau(C.ac, 1, 1).phan(30).tile(6).nan([['c', .05, 0, .05, .0, .03, .42, .12, .08]], .035); them('qua_canh', { hai: 1 });

    // ---- lợn âm dương
    t = moi().mau(C.thit, 0, 1.35).phan(1).nan([['e', 0, .78, 0, .86, .56, .48], ['e', -.52, .84, 0, .46, .50, .44], ['e', .52, .82, 0, .44, .46, .42], ['e', .92, .86, 0, .34, .33, .32], ['c', 1.0, .80, 0, 1.32, .76, 0, .22, .165]], .05, { k: .18 }); t.mau(C.hong2, 0, 1).phan(2); T.push().tr(1.44, .755, 0).rz(-PI / 2 + .08); t.tru(.165, .17, .06, 14); T.pop(); for (const z of [1, -1]) { T.push().tr(1.515, .77, z * .06); t.mau(C.muc2, 0, 0).phan(5); t.cau(.02, .045, .03, 8, 6); T.pop(); T.push().tr(.98, 1.0, z * .265).rx(-z * .4); t.mau(C.diep, 0, .9).phan(6); t.cau(.085, .06, .03, 12, 8); T.tr(.02, 0, z * .02); t.mau(C.muc2, 0, 0).phan(7); t.cau(.036, .05, .02, 8, 6); T.pop();
      t.mau(C.hong, 0, 1.1).phan(8).la([[.80, 1.10, z * .22], [.72, 1.20, z * .42], [.86, 1.06, z * .56]], .15, { up: [.5, .6, z * .3], n: 6 });
      T.push().tr(-.44, .87, z * .455).ry(z < 0 ? PI : 0).rx(-.10); t.mau(C.diep, 9, 1.1).phan(9).tile(2.95); t.mat(1, 24, (u, v) => [cos(v * 2 * PI) * .335 * u, sin(v * 2 * PI) * .335 * u, .09 * (1 - u * u)], { uv: (u, v, p) => [p[0], p[1]], cuc: () => [0, 0, 1] }); T.pop(); T.push().tr(.34, .85, z * .475).ry(z < 0 ? PI : 0); t.mau(C.vang, 9, 1).phan(10).tile(4.4); t.mat(1, 20, (u, v) => [cos(v * 2 * PI) * .225 * u, sin(v * 2 * PI) * .225 * u, .05 * (1 - u * u)], { uv: (u, v, p) => [p[0], p[1]], cuc: () => [0, 0, 1] }); T.pop(); }
    lap(8, i => { t.mau(C.muc, 0, .8).phan(20 + i).ong([[.62 - i * .19, 1.26 - Math.abs(i - 3) * .008, 0], [.55 - i * .19, 1.40, 0], [.44 - i * .19, 1.44, 0]], u => .05 * (1 - u) + .006, 5, { n: 4 }); }); them('lon');
    t = moi().mau(C.thit, 0, 1.2).phan(1).nan([['c', 0, .04, 0, .0, -.36, 0, .155, .105]], .04); t.mau(C.muc, 0, .9).phan(3); T.push().tr(0, -.50, 0); t.tien([[.105, 0], [.115, .1], [0, .12]], 10, { lien: 1 }); T.pop(); them('lon_chan');

    // ---- cáo (trùm tranh 1): khăn mỏ quạ, đuôi xù
    t = moi().mau(C.cao, 13, 1.35).phan(1).tile(4, 7).nan([['e', 0, 0, 0, .50, .40, .42], ['c', .22, -.08, 0, .86, -.20, 0, .25, .085]], .05, { k: .16 }); t.mau(C.diep, 0, 1).phan(2).nan([['e', .26, -.24, 0, .46, .17, .30], ['c', .40, -.24, 0, .80, -.27, 0, .13, .06]], .04, { k: .1 }); t.mau(C.muc2, 0, 0).phan(3); T.push().tr(.93, -.18, 0); t.cau(.085, .075, .085, 10, 8); T.pop();
    for (const z of [1, -1]) { t.mau(C.cao, 0, 1.2).phan(1).nan([['c', -.16, .24, z * .24, -.26, .66, z * .34, .19, .03]], .045); t.mau(C.muc, 0, .8).phan(5).nan([['c', -.10, .32, z * .27, -.21, .58, z * .345, .10, .02]], .035); T.push().tr(.30, .09, z * .285).rx(-z * .22).rz(.28); t.mau(C.diep, 0, 1.1).phan(6); t.cau(.15, .095, .05, 14, 8); T.tr(.04, 0, z * .03); t.mau(C.muc2, 0, 0).phan(7); t.cau(.04, .082, .035, 10, 6); T.pop(); T.push().tr(.27, .20, z * .29).rz(-.42); t.mau(C.muc, 0, 0).phan(8); t.cau(.20, .035, .05, 10, 5); T.pop(); } them('cao_dau');
    t = moi().mau(C.cao, 13, 1.35).phan(1).tile(4, 7).nan([['e', 0, 0, 0, .74, .44, .40], ['e', .46, .14, 0, .40, .42, .37], ['e', -.48, .02, 0, .40, .40, .37]], .055, { k: .2 }); t.mau(C.diep, 0, .9).phan(2).nan([['e', .60, -.08, 0, .30, .34, .30], ['e', .1, -.28, 0, .5, .2, .25]], .05, { k: .1 }); t.mau(C.son, 15, 1.1).phan(4).tile(5).nan([['e', .62, .30, 0, .27, .16, .36]], .04); them('cao_than');
    t = moi().mau(C.muc, 0, 1.2).phan(1).nan([['c', 0, .06, 0, .20, .05, 0, .12, .085]], .035); them('cao_ban');
    if (R.ten.ong === undefined) { R.themMesh('ong', G.luoiOng(9, 9, 1)); R.themMesh('lDuoi', G.luoiOng(14, 6, 1)); }
  };

  // ------------------------------------------------------------------ Hàm vẽ có cử động
  const a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], d = [0, 0, 0];
  // ống cong trong khung toạ độ hiện tại
  const ong = V.ong = (R, p, r0, r1, col, part, o) => { o = o || {}; T.pt(p[0], p[1], p[2], a); T.pt(p[3], p[4], p[5], b); T.pt(p[6], p[7], p[8], c); T.pt(p[9], p[10], p[11], d); const s = o.ty || 1; R.curve(o.la ? R.ten.lDuoi : R.ten.ong, a, b, c, d, r0 * s, r1 * s, o.det || 1, o.kieu || 0, o.dai || 6, 0, 0, 1, col, part, o.pat || 0, o.net === undefined ? 1 : o.net); };

  // chuột đi đứng: ao = số màu áo, cam = 'ken' | 'co' | 'den' | 'trong' | null, nhip = pha bước (vòng)
  V.chuot = function (R, x, y, z, o) {
    const M = R.ten, s = sin(o.pha * 2 * PI), e = Math.abs(cos(o.pha * 2 * PI)), nen = o.bep || 0, ty = o.ty || 1; R.ma = o.ma; R.chop = o.chop || 0;
    T.push().tr(x, y, z).ry(o.huong === undefined ? PI : o.huong).rz(o.lon || 0).sc(ty * (1 + nen * .5), ty * (1 - nen * .72), ty * (1 + nen * .5));
    for (const k of [1, -1]) { T.push().tr(-.02 + k * s * .13, Math.max(0, k * cos(o.pha * 2 * PI)) * .10, k * .12); R.put(M.chuot_ban); T.pop(); }
    T.push().tr(0, .07 + e * .035, 0).rz(-.10 + s * .03); R.thay = o.ao; R.put(M.chuot_ao); R.thay = -1;
    ong(R, [-.20, .08, 0, -.45, -.02, .04, -.60, .22 + s * .05, .04, -.82, .16 - s * .08, 0], .04, .014, C.hong, 20, { ty, kieu: 2, net: .8 });
    T.push().tr(.07, .64, 0).rz(-.04 - s * .05 + (o.ngua || 0)); R.put(M.chuot_dau); if (o.linh) { T.push().tr(-.03, .10, 0).rz(.16).sc(.86); R.put(M.non); R.thay = C.son; T.tr(0, .29, 0).sc(.10, .16, .10); R.put(M.longdo); R.thay = -1; T.pop(); } else if (o.khan !== 0) { T.push().tr(-.05, .13, 0).rz(.22).sc(1.05); R.put(M.khandong); T.pop(); }
    if (o.so) { R.thay = C.son; T.push().tr(.30, -.12, 0).sc(.06, .07, .06); R.put(M.longdo); T.pop(); R.thay = -1; } T.pop();
    const cam = o.cam, tx = cam === 'ken' ? .36 : cam ? .30 : .16, tY = cam === 'ken' ? .50 : cam === 'co' || cam === 'den' ? .42 : .30;
    for (const k of [1, -1]) ong(R, [.02, .42, k * .13, .10, .30, k * .22, tx - .10, tY - .08, k * .14, tx, tY + (cam ? 0 : k * s * .1), k * .05], .05, .036, C.chuot, 12, { ty, net: .8 });
    if (cam === 'ken') { T.push().tr(.36, .56, 0).rz(.20 + s * .06).sc(1.15); R.put(M.ken); T.pop(); } else if (cam === 'co') { T.push().tr(tx, .02, 0).rz(-.06 + s * .04).sc(1.05); R.thay = -1; R.put(M.co); T.pop(); }
    else if (cam === 'den') { T.push().tr(tx, .10, 0); ong(R, [0, 0, 0, 0, .4, 0, .02, .8, 0, .16, .92, 0], .018, .014, C.go, 30, { ty }); T.tr(.18, .62, 0).rz(s * .12).sc(.8); R.put(M.longden); T.pop(); }
    if (o.linh) { T.push().tr(.36, .29 + e * .02, .10).rz(-.10 - s * .05).ry(-.30); R.put(M.khien); T.pop(); }
    T.pop(); T.pop(); R.chop = 0;
  };
  V.nhim = function (R, x, y, z, o) {
    const s = sin(o.pha * 2 * PI); R.ma = o.ma; R.chop = o.chop || 0; const ty = (o.ty || 1) * 1.15; T.push().tr(x, y + Math.abs(s) * .03, z).ry(o.huong === undefined ? PI : o.huong).rz(s * .03 + (o.lon || 0)).sc(ty); R.put(R.ten.nhim);
    for (const [px, k] of [[.22, 1], [-.22, -1]]) for (const zz of [1, -1]) { T.push().tr(px + k * zz * s * .08, .02, zz * .18).sc(.6); R.put(R.ten.chuot_ban); T.pop(); } T.pop(); R.chop = 0;
  };
  V.coc = function (R, x, y, z, o) { const n = o.nen || 0; R.ma = o.ma; T.push().tr(x, y, z).ry(o.huong === undefined ? PI - .3 : o.huong).sc(1.15 * (1 + n * .5), 1.15 * (1 - n), 1.15 * (1 + n * .5)); R.put(o.tia ? R.ten.coctia : R.ten.coc); T.push().tr(-.03, .60 + sin(o.t * 3) * .008, 0).rz(.12).sc(1.35); R.put(R.ten.khandong); T.pop(); T.pop(); };
  V.qua = function (R, x, y, z, o) {
    const w = sin(o.pha * 2 * PI); R.ma = o.ma; R.chop = o.chop || 0; T.push().tr(x, y - w * .05, z).ry(o.huong === undefined ? PI : o.huong).rz((o.nghieng || 0) + (o.lon || 0)).sc((o.ty || 1) * 1.15); R.put(R.ten.qua); for (const k of [1, -1]) { T.push().tr(.02, .08, 0).sc(1, 1, k).rx(-w * .85 - .25); R.put(R.ten.qua_canh); T.pop(); } T.pop(); R.chop = 0;
  };
  V.lon = function (R, x, y, z, o) {
    const p = o.pha * 2 * PI, s = sin(p), ty = o.ty || 1; R.ma = o.ma; T.push().tr(x, y + Math.abs(s) * .07, z).ry((o.huong || 0) - .10).rz(s * .05).sc(ty); R.put(R.ten.lon);
    for (const [px, q] of [[.50, 0], [-.52, 2.4]]) for (const zz of [1, -1]) { T.push().tr(px, .48, zz * .24).rz(sin(p + q + (zz > 0 ? 0 : .7)) * .75); R.put(R.ten.lon_chan); T.pop(); }
    ong(R, [-.92, .98, 0, -1.12, 1.18, .10, -1.24, .86, -.08, -1.18 - s * .04, 1.16 + s * .05, .02], .05, .02, C.thit, 40, { ty, kieu: 2 }); T.pop();
  };
  // cáo: tt = 'chay' | 'gian' | 'dau' (choáng)
  V.cao = function (R, x, y, z, o) {
    const p = o.pha * 2 * PI, s = sin(p), ty = o.ty || 1; R.ma = o.ma; R.chop = o.chop || 0; const M = R.ten;
    T.push().tr(x, y + Math.max(0, sin(p * 1)) * .10, z).ry(o.huong || 0).rz(o.lon || 0).sc(ty); T.push().tr(0, 1.0, 0).rz(s * .10 + (o.chom || 0)); R.put(M.cao_than);
    T.push().tr(.78, .52, 0).rz(-s * .10 + (o.ngua || 0) - (o.chom || 0) * .6); R.put(M.cao_dau); if (o.choang) for (let i = 0; i < 3; i++) { const w = o.t * 6 + i * 2.1; T.push().tr(cos(w) * .5 - .05, .95, sin(w) * .5).sc(.32); R.put(M.sao); T.pop(); } T.pop();
    const v = o.t * 9; ong(R, [-.72, .12, 0, -1.25, .10 + sin(v) * .1, 0, -1.55, .75 + sin(v - .8) * .18, 0, -2.05, .62 + sin(v - 1.6) * .3, 0], .16, .30, C.cao, 60, { ty, kieu: 3, pat: 13, dai: 9, net: 1.3, la: 1 }); ong(R, [-1.78, .70 + sin(v - 1.1) * .22, 0, -1.92, .70 + sin(v - 1.3) * .25, 0, -2.05, .66 + sin(v - 1.5) * .28, 0, -2.24, .56 + sin(v - 1.7) * .32, 0], .25, .03, C.diep, 61, { ty, kieu: 2 });
    for (const [px, q, i] of [[.50, 0, 0], [-.55, 2.9, 1]]) for (const zz of [1, -1]) { const w = p + q + (zz > 0 ? 0 : .55), fx = px + sin(w) * .50, fy = -1.0 + Math.max(0, cos(w)) * .30; ong(R, [px, -.10, zz * .24, px + .02, -.45, zz * .28, fx - .12, fy + .42, zz * .28, fx, fy + .08, zz * .27], .19, .085, i ? C.cao : C.cao, 62, { ty, net: 1.2 }); T.push().tr(fx, fy, zz * .27).rz(-Math.max(0, -cos(w)) * 0 - (fy > -.99 ? .6 : 0)); R.put(M.cao_ban); T.pop(); }
    T.pop(); T.pop(); R.chop = 0;
  };
})();
