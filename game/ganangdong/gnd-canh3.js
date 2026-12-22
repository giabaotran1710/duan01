/* Gà năng động - hai bức tranh sau: Hứng dừa (bến sông) và Thầy đồ Cóc (lớp học rừng trúc), cùng đồ nghề của các con trùm. */
(function () {
  'use strict';
  const G = window.GND, T = G.T, C = G.C, V = G.ve, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  G.tacCanh3 = function (R) {
    let t, p; const moi = () => { T.reset(); p = 1; return G.Tac(); }, them = (n, o) => R.themMesh(n, t.xong(o)), rn = G.rng(23), tai = f => { T.push(); f(); T.pop(); };
    const qua = (x, y, z, r, mau) => { t.mau(mau, 0, 1).phan(p++); tai(() => { T.tr(x, y, z); t.cau(r * .96, r * 1.06, r * .96, 14, 9); }); };

    // ================= HỨNG DỪA
    // cây dừa: thân cong có ngấn, tàu lá răng lược, buồng quả
    const ngon = [.78, 6.7, 0];
    for (const [ten, tau, n, gan] of [['dua', 11, 24, 1], ['duaxa', 8, 14, 0]]) { t = moi().mau(C.go, 8, 1.2).phan(p++).tile(1.5, 1).ong([[0, -.1, 0], [.62, 2.1, 0], [.98, 4.5, 0], ngon], u => .235 - .10 * u + (u < .06 ? .10 : 0), gan ? 10 : 6);
    for (let i = 0; i < tau; i++) {
      const a = i * 2.399 + .3, cao = i < 4 ? .95 : i < 8 ? .5 : .12, L = 2.5 + rn() * .5, c = cos(a), s = sin(a), q = (l, y) => [ngon[0] + c * l, ngon[1] + .15 + y, s * l];
      t.mau(i % 2 ? C.la : C.la2, 0, 1).phan(p++).la([q(.05, 0), q(L * .40, cao * .95), q(L * .78, cao * .55 - .15), q(L, cao * .1 - 1.05)], u => { const k = Math.round(u * n) % 2, w = .44 * Math.pow(sin(PI * Math.min(1, u * .84 + .13)), .55); return w * (k ? 1 : .42); }, { up: [-c * .25, 1, -s * .25], n, mang: -.55 });
      if (gan) t.mau(C.co, 0, .7).phan(p++).ong([q(.05, .03), q(L * .40, cao * .95 + .04), q(L * .78, cao * .55 - .11), q(L, cao * .1 - 1.02)], u => .045 * (1 - u * .8), 5);
    }
    for (let i = 0; i < (gan ? 8 : 3); i++) { const a = i * 2.2; qua(ngon[0] + cos(a) * .36, ngon[1] - .16 - (i % 3) * .22, sin(a) * .36, .22, i % 3 ? C.cam : C.co); } them(ten, { hai: 1 }); }
    // trái dừa lửa: cuống, tai lá, ba khía
    t = moi().mau(C.cam, 0, 1.35).phan(p++).tien([[0, 0], [.17, .015], [.31, .13], [.365, .32], [.33, .52], [.20, .67], [.07, .72], [0, .72]], 18, { lien: 1 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; t.mau(C.la2, 0, .9).phan(p++).la([[cos(a) * .03, .73, sin(a) * .03], [cos(a) * .15, .725, sin(a) * .15], [cos(a) * .25, .63, sin(a) * .25]], u => .085 * (1 - u * .85), { up: [0, 1, 0], n: 4 }); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI + .5; t.mau(C.cam2, 0, .6).phan(p++).ong([[cos(a) * .20, .66, sin(a) * .20], [cos(a) * .335, .50, sin(a) * .335], [cos(a) * .372, .32, sin(a) * .372], [cos(a) * .31, .13, sin(a) * .31]], .014, 4); } t.mau(C.go2, 0, .8).phan(p++).ong([[0, .70, 0], [.03, .80, 0], [.09, .86, 0]], .03, 6); them('traidua');
    // thúng tre, thúng dừa
    const thung = () => { t.mau(C.rom, 3, 1.25).phan(p++).tile(12, 3).tien([[0, 0], [.25, 0, 1], [.38, .16], [.45, .40], [.46, .50]], 22, { lien: 1 }); t.mau(C.go2, 0, 1.1).phan(p++).tien([[.445, .44], [.495, .47], [.495, .53], [.44, .55], [.41, .50]], 22, { lien: 1 }); t.mau(C.go2, 0, .9).phan(p++).tien([[.27, .02], [.31, .05], [.36, .12]], 22, { lien: 1 }); t.mau(C.rom2, 0, .8).phan(p++).tien([[.43, .50], [.33, .40], [0, .36]], 20, { lien: 1 }); };
    t = moi(); thung(); them('thung', { hai: 1 }); t = moi(); thung(); qua(-.17, .60, .12, .20, C.cam); qua(.19, .60, .08, .195, C.la); qua(.0, .60, -.20, .20, C.cam); qua(.02, .82, .02, .19, C.cam); them('thungdua', { hai: 1 });
    // guồng nước: bánh xe tre quay múc nước
    t = moi(); const vanh = (r, z, w, m) => { t.mau(m, 0, 1).phan(p++); const q = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * 2 * PI; q.push([cos(a) * r, sin(a) * r, z]); } t.ong(q, w, 6, { n: 56, ho: 1 }); };
    for (const z of [.34, -.34]) { vanh(2.5, z, .065, C.tre2); vanh(1.55, z, .045, C.tre); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + (z > 0 ? 0 : .10); t.mau(i % 2 ? C.tre : C.go, 0, .9).phan(p++).ong([[cos(a) * .12, sin(a) * .12, z * .5], [cos(a) * 1.3, sin(a) * 1.3, z * .85], [cos(a) * 2.62, sin(a) * 2.62, z]], .042, 5, { n: 4 }); } }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + .05; tai(() => { T.rz(a).tr(2.55, 0, -.42).rx(PI / 2).rz(.5); t.mau(i % 2 ? C.rom : C.tre, 0, 1).phan(p++); t.tru(.13, .13, .84, 8); }); tai(() => { T.rz(a + .26).tr(2.5, 0, 0); t.mau(C.rom2, 0, .9).phan(p++); t.hop(.05, .30, .62, { lien: 1 }); }); } t.mau(C.go2, 0, 1.1).phan(p++); tai(() => { T.tr(0, 0, -.75).rx(PI / 2); t.tru(.14, .14, 1.5, 10); }); them('guong', { hai: 1 });
    t = moi(); for (const z of [.68, -.68]) { for (const x of [1, -1]) t.mau(C.go2, 8, 1.1).phan(p++).ong([[x * 1.15, -1.6, z], [x * .1, 2.62, z]], .10, 7, { n: 3 }); t.mau(C.go, 0, 1).phan(p++).ong([[-.75, .3, z], [.75, .3, z]], .07, 6, { n: 2 }); } t.mau(C.tre, 0, 1).phan(p++).ong([[.4, 4.55, .9], [2.6, 4.3, 1.1], [4.6, 3.9, 1.3]], .11, 7, { n: 4 }); for (const x of [2.2, 4.1]) t.mau(C.go2, 0, .9).phan(p++).ong([[x, -1.6, 1.15], [x, 4.3 - (x - 2) * .16, 1.15]], .06, 6, { n: 2 }); them('giaguong', { hai: 1 });
    // cánh buồm nâu hình tai tượng
    t = moi().mau(C.go2, 0, 1.1).phan(p++).ong([[0, 0, 0], [.05, 5.3, 0]], .075, 7, { n: 3 }); const buom = (u, v) => { const y = .75 + v * 4.3, w = 2.35 * Math.pow(sin(PI * (v * .72 + .20)), .8) + .15; return [.05 - w * .30 + u * w * 1.25 - (1 - v) * .1, y + u * (.75 - v * .2), .34 * sin(PI * u) * (1 - v * .4)]; };
    for (let i = 0; i < 6; i++) { t.mau(i % 2 ? C.ngoi : C.ngoi2, 0, 1).phan(p++).mat(8, 2, (u, v) => buom(u, (i + v) / 6), { dao: 1 }); t.mau(C.rom, 0, .8).phan(p++).ong([0, .33, .66, 1].map(u => { const q = buom(u, i / 6); return [q[0], q[1], q[2] + .02]; }), .032, 5, { n: 8 }); } them('buom', { hai: 1 });

    // ================= THẦY ĐỒ CÓC
    // trúc: thân thẳng, đốt nổi, lá thành chùm
    for (const [ten, cay, gan] of [['truc', 5, 1], ['trucxa', 4, 0]]) { t = moi(); for (let i = 0; i < cay; i++) {
      const x = (i - 2) * .52 + (rn() - .5) * .3, z = (rn() - .5) * .9, h = 8.5 + rn() * 3, d = (rn() - .5) * .9; t.mau(i % 2 ? C.tre : C.tre2, 0, 1.15).phan(p++).ong([[x, -.1, z], [x + d * .3, h * .5, z], [x + d, h, z]], u => .115 - u * .06, 8, { n: 6 });
      for (let j = 1; j < 9; j++) { const q = j / 9.5, X = x + d * q * q * .8 + d * .2 * q; if (gan) tai(() => { T.tr(X, h * q, z); t.mau(C.tuong, 0, .7).phan(p++).tien([[.10 - q * .04, -.035], [.145 - q * .055, 0], [.10 - q * .04, .035]], 9, { lien: 1 }); }); if (j > 3) for (let g = 0; g < 3 + gan; g++) { const a = rn() * 6.28, l = .75 + rn() * .5; t.mau(g % 2 ? C.la : C.la2, 0, .85).phan(p++).la([[X, h * q, z], [X + cos(a) * l * .55, h * q + .12, z + sin(a) * l * .5], [X + cos(a) * l, h * q - .32, z + sin(a) * l * .9]], u => .115 * Math.pow(sin(PI * Math.min(1, u * .9 + .08)), .8), { up: [0, 1, 0], n: 4 }); } }
    } them(ten, { hai: 1 }); }
    // rùa đội bia
    t = moi().mau(C.da2, 13, 1.25).phan(p++).tile(5).nan([['e', 0, .13, 0, .40, .17, .30], ['c', .36, .15, 0, .50, .22, 0, .085, .10], ['e', .26, .05, .26, .12, .06, .10], ['e', .26, .05, -.26, .12, .06, .10], ['e', -.28, .05, .24, .12, .06, .10], ['e', -.28, .05, -.24, .12, .06, .10]], .035, { k: .05 });
    t.mau(C.muc2, 0, 0).phan(p++); for (const z of [1, -1]) tai(() => { T.tr(.55, .25, z * .07); t.cau(.018, .022, .014, 6, 5); });
    tai(() => { T.tr(0, .24, 0); t.mau(C.da, 0, 1.35).phan(p++); t.dun('M-33 0 L33 0 L33 56 Q31 72 14 74 Q0 86 -14 74 Q-31 72 -33 56 Z', .17, { ty: .01, vat: .025, buoc: 5 }); for (const z of [1, -1]) { t.mau(C.son, 0, .8).phan(p++); tai(() => { T.tr(0, .64, z * .09); t.cau(.10, .10, .02, 14, 6); }); t.mau(C.muc, 0, 0).phan(p++); for (let c = 0; c < 4; c++) for (let h = 0; h < 5; h++) { const w = .035 + rn() * .03; tai(() => { T.tr(-.21 + c * .14, .08 + h * .088, z * .092); t.hop(w * 1.5, .018 + rn() * .02, .008, { lien: 1 }); T.tr((rn() - .5) * .04, -.018, 0); t.hop(.016, .056, .008, { lien: 1 }); }); } } }); them('bia');
    // chồng sách và ống bút
    t = moi(); let y = 0; [[C.son, .78, .56, .1], [C.cham, .70, .54, -.16], [C.vang, .74, .50, .07], [C.son, .62, .48, -.05]].forEach(([m, w, d, a]) => tai(() => { T.tr(0, y, 0).ry(a); t.mau(m, 0, 1.2).phan(p += 4).hop(w, .035, d); T.tr(-.008, .035, 0); t.mau(C.diep, 0, .7).phan(p += 4).hop(w - .06, .09, d - .05); T.tr(.008, .09, 0); t.mau(m, 0, 1.2).phan(p += 4).hop(w, .035, d); y += .16; }));
    tai(() => { T.tr(.03, y, 0); t.mau(C.cham, 0, 1.1).phan(p += 4).tien([[0, 0], [.13, 0, 1], [.14, .20, 1], [.11, .20], [0, .16]], 14, { lien: 1 }); }); for (const [x, z, a] of [[-.03, .03, .22], [.07, -.03, -.20], [.03, .05, -.02]]) tai(() => { T.tr(x + .02, y + .12, z).rz(a); t.mau(C.go, 0, .8).phan(p++).tru(.018, .018, .24, 6); T.tr(0, .24, 0); t.mau(C.muc2, 0, .6).phan(p++).tien([[.018, 0], [.036, .04], [0, .12]], 8, { lien: 1 }); }); them('sach');
    // bàn học thấp, giấy, nghiên mực
    t = moi().mau(C.go, 2, 1.2).phan(p).tile(1.2, 3); tai(() => { T.tr(0, .46, 0); t.hop(1.45, .08, .72); }); p += 4; t.mau(C.go2, 0, 1).phan(p); for (const x of [-.62, .62]) for (const z of [-.27, .27]) { t.phan(p += 3); tai(() => { T.tr(x, 0, z); t.hop(.09, .46, .09); }); } t.mau(C.diep, 0, .8).phan(p += 3); tai(() => { T.tr(-.15, .545, .03).ry(.12); t.hop(.55, .012, .42); }); t.mau(C.muc, 0, 0).phan(p += 3); for (let i = 0; i < 7; i++) tai(() => { T.tr(-.33 + (i % 4) * .12, .559, -.08 + (i >> 2) * .17).ry(rn()); t.hop(.06, .006, .03, { lien: 1 }); }); t.mau(C.da2, 0, 1).phan(p += 3); tai(() => { T.tr(.42, .54, 0); t.hop(.26, .07, .34, { dinh: C.muc2 }); }); them('banhoc');
    // Khuê Văn Các: gác vuông trên bốn trụ, cửa tròn toả tia
    t = moi(); for (const x of [-1.25, 1.25]) for (const z of [-1.25, 1.25]) { t.mau(C.tuong, 0, 1.3).phan(p += 3); tai(() => { T.tr(x, 0, z); t.hop(.62, 3.1, .62); T.tr(0, .15, z > 0 ? .315 : -.315); t.mau(C.vang2, 9, .8).phan(p += 3).tile(1.6); t.hop(.34, 2.6, .02); }); }
    t.mau(C.go2, 2, 1.2).phan(p += 3).tile(1, 3); tai(() => { T.tr(0, 3.1, 0); t.hop(3.7, .26, 3.7); }); t.mau(C.son, 0, 1.3).phan(p += 3); tai(() => { T.tr(0, 3.36, 0); t.hop(2.7, 1.9, 2.7); });
    for (let k = 0; k < 4; k++) tai(() => { T.ry(k * PI / 2).tr(0, 4.25, 1.37); t.mau(C.vang, 0, 1.2).phan(p += 2); T.push().rx(PI / 2); t.tien([[.52, -.02], [.60, .05], [.70, .05], [.76, -.02]], 26, { lien: 1 }); T.pop(); t.mau(C.muc, 0, 0).phan(p += 2); T.push().tr(0, 0, -.015); t.cau(.53, .53, .012, 22, 5); T.pop(); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; t.mau(C.vang, 0, .7).phan(p += 1).ong([[cos(a) * .15, sin(a) * .15, .02], [cos(a) * .55, sin(a) * .55, .02]], .026, 5, { n: 2 }); } for (const x of [-1.27, 1.27]) { t.mau(C.vang, 0, .8).phan(p += 1); T.push().tr(x, -.9, 0); t.hop(.10, 1.9, .06, { lien: 1 }); T.pop(); } });
    for (const [y0, r, h] of [[5.2, 2.75, .95], [6.35, 1.95, 1.05]]) { tai(() => { T.tr(0, y0, 0).ry(PI / 4); t.mau(C.ngoi, 4, 1.3).phan(p += 3).tile(20, 2).tien([[r * 1.06, .20], [r * .92, 0], [r * .62, h * .30], [r * .34, h * .64], [r * .16, h]], 4, { lien: 1 }); }); for (let k = 0; k < 4; k++) tai(() => { T.tr(0, y0, 0).ry(k * PI / 2 + PI / 4); t.mau(C.ngoi2, 0, 1.1).phan(p += 1).ong([[r * .16, h + .04, 0], [r * .45, h * .50, 0], [r * .90, .03, 0], [r * 1.16, .42, 0]], u => .11 - u * .05, 6); }); } t.mau(C.son2, 0, 1.1).phan(p += 3); tai(() => { T.tr(0, 5.95, 0); t.hop(1.3, .5, 1.3); }); t.mau(C.vang, 0, 1).phan(p += 3); tai(() => { T.tr(0, 7.3, 0); t.tien([[.16, 0], [.24, .14], [.10, .28], [.15, .42], [0, .72]], 12, { lien: 1 }); }); them('khuevan', { hai: 1 });
    // dây phơi chữ viết đại tự
    t = moi(); for (const x of [-2.2, 2.2]) t.mau(C.tre2, 8, 1).phan(p++).ong([[x, 0, 0], [x * 1.02, 3.2, 0]], .06, 7, { n: 2 }); t.mau(C.muc, 0, .7).phan(p++).ong([[-2.2, 3.05, 0], [0, 2.86, 0], [2.2, 3.05, 0]], .02, 5, { n: 8 });
    const NET = ['M-30 34 L30 30 L30 21 L-30 25 Z M0 0', 'M-5 46 L6 44 L5 -44 L-7 -40 Z', 'M-26 6 L26 9 L26 0 L-26 -3 Z', 'M-8 -2 Q-18 -26 -36 -38 L-30 -44 Q-8 -30 0 -4 Z', 'M6 -2 Q18 -24 36 -34 L32 -44 Q12 -34 0 -6 Z', 'M-34 -18 L-24 -14 L-20 -30 L-28 -34 Z', 'M22 22 L32 18 L26 4 L18 8 Z'];
    [[-1.35, [0, 1, 3, 4]], [0, [0, 2, 1, 5, 6]], [1.35, [1, 2, 3, 4, 6]]].forEach(([x, ds], i) => { t.mau(i === 1 ? C.son : C.diep, 0, 1.15).phan(p += 3).mat(1, 6, (u, v) => [x + (u - .5) * 1.0, 2.90 - v * 1.65, .02 + .05 * sin(v * 4 + i)], { dao: 1 }); for (const k of ds) tai(() => { T.tr(x, 2.12, .085); t.mau(i === 1 ? C.vang : C.muc2, 0, 0).phan(p += 1); t.dun(NET[k].split(' M0')[0], .02, { ty: .0105, vat: 0, buoc: 5 }); }); }); them('phoichu', { hai: 1 });
    // đường lát đá có gờ rêu
    t = moi().mau(C.da2, 39, 1.2).phan(1); tai(() => { T.tr(0, -1.3, 0); t.hop(1, 1.3, 4.6, { dinh: C.dat, vdinh: 39 }); }); t.mau(C.co2, 0, 1).phan(9); for (const z of [-2.05, 2.05]) tai(() => { T.tr(0, -.02, z); t.hop(1, .09, .52, { dinh: C.co, vdinh: 32 }); }); them('nen7');

    // thầy đồ: cóc tía khăn đóng áo the, nhìn ra +z như mèo già
    t = moi().mau(C.cam, 7, 1.6).phan(p++).tile(3.4, 3.4).nan([['e', 0, -.05, 0, 1.12, .72, .82], ['e', 0, -.30, .34, 1.02, .44, .62], ['e', .58, .52, .22, .36, .36, .34], ['e', -.58, .52, .22, .36, .36, .34]], .075, { k: .16 }); t.mau(C.tuong, 0, 1.2).phan(p++).nan([['e', 0, -.52, .40, .86, .32, .52]], .08);
    for (const z of [1, -1]) { t.mau(C.muc2, 0, 1).phan(p++).ong([[0, -.33, .985], [z * .42, -.30, .90], [z * .80, -.16, .62], [z * .96, -.04, .34]], .032, 6); for (let i = 0; i < 3; i++) qua(z * (.62 + i * .14), .10 - i * .16, .70 - i * .13, .055 - i * .008, C.cam2); tai(() => { T.tr(z * .10, .05, .84); t.mau(C.muc2, 0, 0).phan(p++); t.cau(.04, .028, .03, 8, 5); }); for (let i = 0; i < 2; i++) t.mau(C.diep, 0, .9).phan(p++).ong([[z * (.10 + i * .10), -.42, .96], [z * (.24 + i * .16), -.75, 1.02], [z * (.20 + i * .18), -1.15, .92]], u => .05 * (1 - u * .8), 6); }
    t.mau(C.diep, 0, .9).phan(p++).ong([[0, -.62, .92], [.02, -.98, 1.0], [-.03, -1.42, .90]], u => .11 * (1 - u * .85), 7);
    t.mau(C.muc, 0, 1.4).phan(p++).tien([[.62, .52], [.70, .60], [.69, .74], [.60, .82]], 26, { lien: 1 }); t.phan(p++).tien([[.60, .80], [.66, .86], [.64, .99], [.50, 1.06], [0, 1.04]], 26, { lien: 1 }); t.mau(C.vang, 0, 1).phan(p++); tai(() => { T.tr(0, .73, .69); t.cau(.10, .10, .05, 12, 7); }); them('thay_dau');
    t = moi().mau(C.den, 0, 1.3).phan(40); t.cau(1, 1, .5, 18, 12); them('thay_mat'); // tròng mắt nằm trong gọng kính
    t = moi().mau(C.vang, 0, 1.1).phan(p++); for (const z of [1, -1]) { const q = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * 2 * PI; q.push([z * .55 + cos(a) * .36, .50 + sin(a) * .36, .66 - cos(a) * z * .06]); } t.ong(q, .035, 6, { n: 40, ho: 1 }); } t.ong([[-.20, .52, .72], [0, .60, .76], [.20, .52, .72]], .03, 6, { n: 6 }); them('kinh');
    t = moi().mau(C.cham, 14, 1.7).phan(p++).tile(1.6).nan([['e', 0, -.25, 0, 1.55, 1.30, 1.0], ['e', 0, -1.0, .1, 1.9, .9, 1.1]], .13, { k: .3 }); t.mau(C.diep, 0, 1.2).phan(p++).nan([['c', -.62, .92, .55, 0, .25, 1.02, .16, .14], ['c', .62, .92, .55, 0, .25, 1.02, .16, .14]], .09); t.mau(C.vang, 0, 1).phan(p++); for (const v of [-.05, -.45]) tai(() => { T.tr(.18, v, 1.03 + (v < -.2 ? .06 : 0)); t.cau(.09, .09, .06, 10, 6); }); them('thay_than');
    // thước gỗ thầy đồ: dài 1, dọc trục z
    t = moi().mau(C.rom, 2, 1.4).phan(p).tile(1, 4); tai(() => { T.tr(0, -.24, 0); t.hop(.13, .48, 4.6, { xoay: 1 }); }); t.mau(C.son, 0, .9).phan(p += 4); for (const z of [-1.9, 1.9]) tai(() => { T.tr(0, -.26, z); t.hop(.16, .52, .16); }); t.mau(C.muc, 0, 0).phan(p += 4); for (let i = -7; i < 8; i++) for (const x of [-1, 1]) tai(() => { T.tr(x * .068, .12, i * .24); t.hop(.004, i % 5 ? .07 : .12, .02, { lien: 1 }); }); them('thuoc');
    // cuộn len của mèo
    t = moi().mau(C.son, 0, 1.3).phan(p++).cau(.46, .46, .46, 18, 12); for (let i = 0; i < 9; i++) { const a = rn() * PI, b = rn() * PI, q = []; for (let j = 0; j <= 16; j++) { const w = j / 16 * 2 * PI, x = cos(w), z = sin(w); const y1 = z * sin(a), z1 = z * cos(a), x2 = x * cos(b) - y1 * sin(b), y2 = x * sin(b) + y1 * cos(b); q.push([x2 * .455, y2 * .455, z1 * .455]); } t.mau(i % 3 ? C.son2 : C.diep, 0, .7).phan(p++).ong(q, .026, 5, { n: 30, ho: 1 }); } them('len');
    // mũi tên vàng chỉ chỗ hở của trùm
    t = moi().mau(C.vang, 0, 1.5).phan(p++).dun('M-14 60 L14 60 L14 18 L38 18 L0 -28 L-38 18 L-14 18 Z', .20, { ty: .01, vat: .04, canh: C.son }); them('muiten');
  };

  const a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], d = [0, 0, 0];
  // thầy đồ cóc ngồi sau rặng trúc (cùng khung với mèo già)
  V.thay = function (R, x, y, z, ty, o) {
    const M = R.ten, tho = sin(o.t * 1.8) * .025; R.ma = o.ma; R.chop = 0; T.push().tr(x, y, z).sc(ty); T.push().sc(1 + tho, 1 - tho, 1 + tho); R.put(M.thay_than); T.pop(); R.ma = o.ma + 1; if (!o.khuat) { T.push().tr(o.nx || 0, 1.62 + tho, .30).rx((o.cui || 0) * .3).rz(sin(o.t * .9) * .05); V.thayDau(R, o); T.pop(); } T.pop();
  };
  V.thayDau = function (R, o) {
    const M = R.ten; R.put(M.thay_dau); R.put(M.kinh); for (const k of [1, -1]) { T.push().tr(k * .55, .50, .50); if (o.xiu) { T.push().tr(0, 0, .16).sc(.20); R.put(M.ga_matX); T.pop(); } else { T.push().sc(.27, .27, .24); R.put(M.thay_mat); T.pop(); T.push().tr(G.kep(o.nhinX || 0, -.09, .09), G.kep(o.nhinY || 0, -.06, .06), .105).sc(.17, .055, .03); R.put(M.dongtu); T.pop(); } T.pop(); }
  };
  // chỉ cái đầu mèo (lúc cúi xuống đường)
  V.meoDau = function (R, o) {
    const M = R.ten; R.put(M.meo_dau); for (const k of [1, -1]) { T.push().tr(k * .40, .13, .64).ry(k * .28).rz(k * -.10); if (o.xiu) { T.push().tr(0, 0, .08).sc(.17); R.put(M.ga_matX); T.pop(); } else { T.push().sc(.25, .235, .20); R.put(M.meo_mat); T.pop(); T.push().tr(G.kep(o.nhinX || 0, -.09, .09), G.kep(o.nhinY || 0, -.05, .05), .075).sc(.085, .135, .025); R.put(M.dongtu); T.pop(); } T.pop(); }
  };
  // bàn vuốt quét ngang: lòng bàn tay quay ra người xem, móng chỉ về phía gà
  V.quet = function (R, x, y, z, ty, vai, o) {
    R.ma = o.ma; T.push().tr(x, y, z).ry(.25).rz(PI / 2 + (o.lac || 0)).rx(-PI / 2).tr(0, -.34, 0).sc(ty); R.put(R.ten.meo_vuot); T.pt(0, 1.15, -.18, a); T.pt(0, 2.3, -.4, b); T.pop(); c[0] = x + (vai[0] - x) * .45; c[1] = y + (vai[1] - y) * .2; c[2] = z + (vai[2] - z) * .75; R.curve(R.ten.ong, a, b, c, vai, .41 * ty, .62, 1, 0, 8, 0, 0, 1, o.mau === undefined ? C.diep : o.mau, 1, 13, 1.6);
  };
  // lưỡi cóc: từ miệng m tới đầu lưỡi (x, y, z)
  V.luoi = function (R, x, y, z, m, o) {
    R.ma = o.ma; const ty = o.ty || 1; a[0] = x; a[1] = y + .34 * ty; a[2] = z; d[0] = m[0]; d[1] = m[1]; d[2] = m[2]; if (o.ngang) { b[0] = x + (m[0] - x) * .15; b[1] = y + .25; b[2] = z + (m[2] - z) * .5; c[0] = m[0]; c[1] = Math.max(.4, m[1] - 1.4); c[2] = m[2] + 2.2; } else { b[0] = x + (m[0] - x) * .12; b[1] = Math.max(y, m[1] * .5) + 2.6; b[2] = z + (m[2] - z) * .2; c[0] = m[0] + (x - m[0]) * .35; c[1] = m[1] + 1.6; c[2] = m[2] + (z - m[2]) * .3; }
    R.curve(R.ten.ong, a, b, c, d, .30 * ty, .26, 1, 0, 8, 0, 0, 1, C.hong2, 1, 0, 1.5); R.thay = C.hong; T.push().tr(x, y + .40 * ty, z).sc(.74 * ty * (1 + (o.bep || 0) * .4), .50 * ty * (1 - (o.bep || 0) * .5), .66 * ty); R.ma = o.ma + 1; R.put(R.ten.dongtu); T.pop(); R.thay = -1;
  };
})();
