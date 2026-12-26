/* Gà năng động - sân khấu: máy quay, nền, cảnh hai bên đường của bảy bức tranh đầu (ba bức sau ở gnd-san2.js), vật và quái, chuyển tranh bằng vết xé giấy. */
(function () {
  'use strict';
  const G = window.GND, T = G.T, C = G.C, V = G.ve, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, min = Math.min, max = Math.max;
  const kep = G.kep, nay = k => { k = kep(k, 0, 1); const q = k - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; }; // bật quá đà rồi về

  // ------------------------------------------------------------------ vài mẫu riêng của sân khấu
  G.tacSan = function (R) {
    let t; const moi = () => { T.reset(); return G.Tac(); }, them = (n, o) => R.themMesh(n, t.xong(o)); let p = 1;
    // mành treo: phải trượt bụng chui qua
    for (const [ten, vai, tua] of [['manhtreo', C.son, C.vang], ['manhcham', C.cham, C.diep]]) { p = 1; // vải điều, vải chàm: tranh nền đỏ thì treo vải chàm
    t = moi().mau(C.go, 0, 1.2).phan(1); for (const z of [2.0, -2.0]) { T.push().tr(0, -.1, z); t.phan(p += 2).tru(.11, .09, 3.9, 9); T.pop(); } T.push().tr(0, 3.62, -2.35).rx(PI / 2); t.phan(p += 2).tru(.09, .09, 4.7, 9); T.pop();
    t.mau(vai, 15, 1.4).phan(p += 2).tile(1.5, 1.5); T.push().tr(0, 1.42, 0); t.hop(.07, 2.1, 3.3); T.pop(); t.mau(tua, 0, 1.1).phan(p += 2); T.push().tr(0, 1.30, 0); t.hop(.12, .16, 3.42); T.pop(); T.push().tr(0, 3.40, 0); t.hop(.12, .16, 3.42); T.pop();
    for (let i = 0; i < 13; i++) { t.mau(i % 2 ? tua : vai, 0, .9).phan(p += 1); T.push().tr(0, 1.30, -1.6 + i * .267); t.tien([[0, -.26], [.055, -.20], [.05, -.06], [.02, 0]], 7, { lien: 1 }); T.pop(); } them(ten, { hai: 1 }); }
    // ---- vật cản riêng của từng bức tranh: hình và màu khác hẳn mặt đường nên nhìn thoáng là thấy
    const tai = f => { T.push(); f(); T.pop(); };
    // bình sứ men lam: sân đình, hồ sen đêm
    t = moi().mau(C.diep, 0, 1.35).phan(1).tien([[0, 0], [.25, 0, 1], [.27, .05], [.42, .24], [.475, .44], [.43, .63], [.27, .76], [.195, .83], [.205, .90], [.30, .985], [.29, 1.01], [0, .985]], 24, { lien: 1 });
    t.mau(C.cham, 0, 1).phan(3).tien([[.452, .32], [.488, .44], [.458, .57]], 24, { lien: 1 }); t.mau(C.cham, 0, .9).phan(4).tien([[.262, 0], [.288, .055], [.34, .115]], 24, { lien: 1 }); t.phan(5).tien([[.204, .83], [.214, .90], [.31, .985], [.30, 1.02]], 24, { lien: 1 });
    for (let i = 0; i < 9; i++) tai(() => { T.ry(i / 9 * 2 * PI).tr(0, .445, .478); t.mau(C.diep, 0, .6).phan(10 + i); t.cau(.075, .075, .022, 10, 6); T.tr(0, 0, .018); t.mau(C.son, 0, .4).phan(30 + i); t.cau(.028, .028, .012, 8, 5); }); them('binh');
    // lư hương đồng ba chân: sân đình
    t = moi().mau(C.vang, 0, 1.3).phan(1).tien([[0, .15], [.22, .16], [.39, .27], [.45, .39], [.42, .50], [.37, .53, 1], [.44, .56], [.44, .61, 1], [.34, .62], [0, .61]], 22, { lien: 1 }); t.mau(C.son, 0, .9).phan(3).tien([[.436, .335], [.462, .39], [.446, .455]], 22, { lien: 1 });
    for (let k = 0; k < 3; k++) { const a = k / 3 * 2 * PI + .5, c = cos(a), s = sin(a); t.mau(C.vang2, 0, 1).phan(5 + k).ong([[c * .25, .26, s * .25], [c * .38, .13, s * .38], [c * .33, 0, s * .33]], u => .095 - .035 * u, 8); } for (const s of [1, -1]) t.mau(C.vang2, 0, .95).phan(10 + s).ong([[s * .38, .50, 0], [s * .55, .60, 0], [s * .53, .78, 0], [s * .41, .80, 0]], .046, 7);
    t.mau(C.vang, 0, 1.1).phan(14).tien([[.31, .62], [.28, .70], [.13, .765], [.05, .80], [0, .80]], 18, { lien: 1 }); tai(() => { T.tr(0, .845, 0); t.mau(C.son, 0, .8).phan(16); t.cau(.075, .075, .075, 10, 7); }); them('lu');
    // cọc bến buộc thuyền sơn trắng đỏ, treo đèn: hồ sen đêm
    t = moi(); p = 1; for (const [x, z, h, r] of [[-.21, .06, .84, .20], [.21, -.14, .66, .185], [.10, .32, .47, .175]]) tai(() => { T.tr(x, -.04, z); t.mau(C.diep, 0, 1.3).phan(p++).tien([[r, 0], [r * .97, h, 1], [r * .62, h + .045], [0, h + .045]], 14, { giu: 1 }); t.mau(C.son, 0, 1).phan(p++).tien([[r * 1.05, h * .50], [r * 1.05, h * .74]], 14, { lien: 1 }); });
    t.mau(C.rom, 0, .9).phan(p++).ong([[-.44, .29, .08], [-.20, .26, .36], [.12, .24, .53], [.38, .27, .22], [.42, .29, -.16], [.05, .30, -.33], [-.30, .30, -.16], [-.44, .29, .08]], .04, 6, { n: 34, up: [0, 1, 0] }); them('cocben');
    // tráp sơn son: trên lưng rồng
    t = moi().mau(C.son, 0, 1.35).phan(1).tien([[0, 0], [.33, 0, 1], [.36, .05], [.43, .11], [.47, .28], [.45, .45, 1], [.48, .46], [.48, .54, 1], [.45, .55], [.37, .70], [.17, .80], [.07, .83], [0, .83]], 24, { lien: 1 });
    t.mau(C.vang, 0, 1).phan(4).tien([[.484, .455], [.496, .50], [.484, .548]], 24, { lien: 1 }); t.phan(5).tien([[.335, 0], [.372, .055], [.40, .085]], 24, { lien: 1 }); t.phan(6).tien([[.392, .675], [.372, .712], [.33, .735]], 24, { lien: 1 }); tai(() => { T.tr(0, .885, 0); t.phan(7); t.cau(.085, .075, .085, 12, 8); }); for (let i = 0; i < 8; i++) tai(() => { T.ry(i / 8 * 2 * PI).tr(0, .285, .462).rz(PI / 4); t.phan(10 + i).mau(C.vang, 0, .6); t.cau(.062, .062, .022, 4, 4); }); them('trap');
    // chậu quất ngày hội: trên mái
    t = moi().mau(C.diep, 0, 1.25).phan(1).tien([[0, 0], [.24, 0, 1], [.27, .04], [.36, .27], [.395, .30], [.395, .34, 1], [.33, .34], [0, .33]], 20, { lien: 1 }); t.mau(C.cham, 0, .9).phan(3).tien([[.300, .10], [.352, .225]], 20, { lien: 1 }); t.mau(C.go2, 0, .9).phan(5).ong([[0, .32, 0], [.02, .52, 0]], .045, 6);
    t.mau(C.tre, 6, 1.2).phan(7).tile(5).nan([['e', 0, .66, 0, .37, .26, .35], ['e', -.17, .57, .12, .22, .17, .22], ['e', .19, .56, .08, .21, .17, .21], ['e', .02, .86, .02, .20, .16, .20]], .045, { k: .07 }); { const rq = G.rng(17); for (let i = 0; i < 17; i++) { const a = i * 2.399 + .3, y = -.35 + (i % 6) / 6 * 1.25, q = Math.sqrt(max(0, 1 - y * y)); tai(() => { T.tr(cos(a) * q * .385, .66 + y * .29, sin(a) * q * .37); t.mau(rq() < .75 ? C.cam : C.vang, 0, .75).phan(20 + i); t.cau(.082, .082, .082, 10, 7); }); } } them('quat');
    // nghê gốm ngồi giữ sống mái, bờm xoăn men lam, cổ đeo chuông
    t = moi().mau(C.son, 0, 1.2).phan(1).hop(.88, .08, .58); p = 5;
    t.mau(C.diep, 0, 1.3).phan(p += 1).nan([['e', -.20, .26, 0, .25, .21, .23], ['c', -.10, .30, 0, .09, .46, 0, .20, .17], ['e', .13, .40, 0, .17, .21, .185], ['c', .19, .36, .13, .25, .13, .15, .078, .072], ['c', .19, .36, -.13, .25, .13, -.15, .078, .072], ['e', .30, .115, .15, .10, .05, .075], ['e', .30, .115, -.15, .10, .05, .075], ['e', -.02, .12, .24, .17, .06, .075], ['e', -.02, .12, -.24, .17, .06, .075]], .034, { k: .035 });
    t.phan(p += 1).nan([['e', .17, .75, 0, .20, .185, .205], ['e', .21, .66, 0, .17, .11, .17]], .034, { k: .06 }); t.mau(C.son, 0, .9).phan(p += 1); tai(() => { T.tr(.335, .600, 0); t.cau(.105, .055, .125, 14, 8); }); t.mau(C.diep, 0, 1).phan(p += 1).nan([['e', .36, .69, .065, .105, .075, .085], ['e', .36, .69, -.065, .105, .075, .085]], .026, { k: .03 }); t.phan(p += 1); tai(() => { T.tr(.315, .545, 0); t.cau(.10, .038, .115, 12, 7); });
    t.mau(C.muc, 0, .8).phan(p += 1); tai(() => { T.tr(.455, .735, 0); t.cau(.035, .032, .06, 10, 6); }); for (const z of [1, -1]) { t.mau(C.vang, 0, .8).phan(p += 1); tai(() => { T.tr(.325, .815, z * .105); t.cau(.055, .064, .055, 12, 7); T.tr(.032, -.006, z * .012); t.mau(C.muc2, 0, 0).phan(p += 1); t.cau(.030, .036, .032, 8, 6); }); t.mau(C.cham, 0, .7).phan(p += 1); tai(() => { T.tr(.30, .885, z * .10).rx(z * .35); t.cau(.075, .028, .075, 10, 6); }); }
    t.mau(C.cham, 9, 1.1).tile(7); const xoan = (x, y, z, r) => { t.phan(p += 1); tai(() => { T.tr(x, y, z); t.cau(r, r, r, 12, 8); }); }; for (let i = 0; i < 9; i++) { const a = -.62 + i / 8 * (PI + 1.24); xoan(.05, .745 + sin(a) * .235, cos(a) * .245, .098); } for (let i = 0; i < 6; i++) { const a = -.3 + i / 5 * (PI + .6); xoan(-.09, .70 + sin(a) * .16, cos(a) * .17, .10); } for (const z of [1, -1]) xoan(.27, .485, z * .055, .058); xoan(-.43, .34, 0, .105); xoan(-.47, .51, 0, .09); xoan(-.41, .65, 0, .07);
    t.mau(C.son, 0, 1).phan(p += 1); tai(() => { T.tr(.09, .535, 0).rz(-.40); t.tien([[.19, -.035], [.218, 0], [.19, .035]], 18, { lien: 1 }); }); t.mau(C.vang, 0, .8).phan(p += 1); tai(() => { T.tr(.325, .425, 0); t.cau(.068, .068, .068, 10, 7); }); them('nghe');
    // pháo thăng thiên: ngày hội
    t = moi().mau(C.diep, 0, 1.25).phan(1).tien([[0, 0], [.17, 0, 1], [.17, .60, 1], [0, .60]], 16, { lien: 1 }); t.mau(C.cham, 0, .9).phan(3).tien([[.178, .06], [.182, .10], [.178, .14]], 16, { lien: 1 }); t.phan(4).tien([[.178, .44], [.182, .48], [.178, .52]], 16, { lien: 1 }); t.mau(C.son, 0, 1.1).phan(5).tien([[0, .59], [.245, .595], [.13, .76], [0, .95]], 16, { lien: 1 }); for (let i = 0; i < 6; i++) tai(() => { T.ry(i / 6 * 2 * PI).tr(0, .29, .168); t.mau(C.son, 0, .5).phan(8 + i); t.cau(.052, .052, .018, 8, 5); }); t.mau(C.go, 0, .8).phan(20); tai(() => { T.tr(.12, -.55, 0); t.tru(.026, .026, .8, 6); }); them('phaothang');
    // khiên mây của chuột lính
    t = moi(); tai(() => { T.rz(-PI / 2); t.mau(C.rom, 0, 1.2).phan(1).tien([[.265, -.03], [.27, .0], [.20, .045], [.0, .075]], 20, { lien: 1 }); t.mau(C.son, 0, .9).phan(3).tien([[.275, -.035], [.282, -.005], [.245, .024]], 20, { lien: 1 }); t.phan(5).tien([[.115, .068], [.09, .092], [0, .105]], 14, { lien: 1 }); }); them('khien', { hai: 1 });
    // đĩa báo trước chỗ vuốt mèo giáng xuống, vầng sáng sau vật giúp, cánh hoa pháo
    t = moi().mau(C.bong, 0, 0).phan(1); t.mat(2, 28, (u, v) => [cos(v * 2 * PI) * u, .0, sin(v * 2 * PI) * u], { cuc: () => [0, 1, 0], dao: 1 }); them('dia', { hai: 1 });
    t = moi().mau(C.den, 0, 1).phan(1).dun([...Array(32)].map((_, i) => { const a = i / 32 * 2 * PI, r = i % 2 ? .74 : 1; return [cos(a) * r, sin(a) * r]; }), .02, { vat: 0, ty: 1 }); them('vang_sang', { hai: 1 });
    t = moi(); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, c = cos(a), s = sin(a), k = i % 2 ? .72 : 1; t.mau(i % 2 ? C.vang : C.den, 0, .9).phan(i + 1).la([[c * .16, s * .16, 0], [c * .5 * k, s * .5 * k, .02], [c * k, s * k, 0]], u => .055 * (.4 + u * 1.3) * (u > .9 ? .5 : 1), { up: [0, 0, 1], n: 4 }); } them('phaohoa', { hai: 1 });
    // ngọn lửa ớt
    t = moi().mau(C.lua, 9, 1.2).phan(1).tile(2.2).dun('M0 0 Q26 34 60 26 Q44 14 48 2 Q74 18 104 6 Q82 -2 80 -12 Q58 -34 28 -26 Q8 -20 0 0 Z', .16, { ty: .01, vat: .03, buoc: 5 }); t.mau(C.den, 0, .9).phan(3).dun('M12 -1 Q30 16 52 10 Q46 0 60 -6 Q36 -20 12 -1 Z', .22, { ty: .01, vat: .03, buoc: 5 }); them('nguon_lua');
    // chữ nổi: tấm phẳng lấy hình từ tấm khắc chữ
    t = moi().mau(C.den, 200, 0).phan(1).hop(1, 1, .01, { bo: [1, 2, 3, 4, 5] }); { const m = t.xong({ loai: 'cat', hai: 1 }); for (let i = 0; i < m.pos.length / 3; i++) { m.pos[i * 3 + 1] -= .5; m.uv[i * 2] = m.pos[i * 3] + .5; m.uv[i * 2 + 1] = .5 - m.pos[i * 3 + 1]; } R.themMesh('chu', m); }
    // bè tre
    t = moi(); for (let i = 0; i < 7; i++) { t.mau(i % 2 ? C.tre : C.tre2, 8, 1).phan(i + 1).tile(2.2, 1); T.push().tr(-.5, -.13, (i - 3) * .42).rz(-PI / 2); t.tru(.2, .2, 1, 9); T.pop(); } them('be', {});
  };

  // ------------------------------------------------------------------ Tham số từng bức tranh
  // troi: [mặt trời x, y, bán kính, 1 nắng / 2 trăng], [mép dải, cao dải, độ gồ, số nấc]
  const TR = G.TR = [
    { troi: [.30, .105, .064, 1, .00, .34, .10, 4], fog: [30, 92, .84, 5], mat: 'p_co', thap: 'p_nuoc', yThap: -1.15 },
    { troi: [.26, .115, .058, 1, .00, .30, .10, 4], fog: [30, 92, .82, 5], mat: 'p_gach', thap: 'p_nuoc', yThap: -1.15 },
    { troi: [.24, .125, .088, 2, .00, .26, .07, 4], fog: [34, 104, .72, 5], thap: 'p_nuoc', yThap: -.95 },
    { troi: [.26, .085, .082, 1, -.05, .30, .12, 4], fog: [26, 96, .80, 5], thap: 'p_may', yThap: -4.2 },
    { troi: [.27, .110, .052, 2, .00, .30, .10, 4], fog: [32, 100, .72, 5], thap: 'p_gach', yThap: -6.4 },
    { troi: [.28, .120, .070, 1, .00, .30, .10, 4], fog: [32, 98, .82, 5], mat: 'p_co', bo: -10, thap: 'p_nuoc', yThap: -1.15 },
    { troi: [.27, .125, .078, 2, .00, .30, .10, 4], fog: [22, 74, .88, 5], mat: 'p_co', thap: 'p_nuoc', yThap: -1.15 },
    { troi: [.28, .115, .062, 1, .00, .32, .10, 4], fog: [26, 88, .84, 5], mat: 'p_tuyet', thap: 'p_nuoc', yThap: -1.15 },
    { troi: [.25, .150, .074, 1, -.04, .42, .14, 4], fog: [30, 96, .74, 5], mat: 'p_da', thap: 'p_nuoc', yThap: -1.15 },
    { troi: [.27, .120, .080, 2, .00, .30, .10, 4], fog: [24, 80, .80, 5], mat: 'p_co', thap: 'p_nuoc', yThap: -1.15 },
  ];
  const NEN = ['nen1', 'nen2', 'nen3', 'nen1', 'nen5', 'nen1', 'nen7', 'nen8', 'nen9', 'nen10'];

  G.taoSan = function (R, E) {
    const M = R.ten, D = { nho: new Map(), t: 0, tMo: -9, lac: 0, rung: 0, cy: 0, zoom: 0, kieu: 'chay', tron: 0, nhin: 13.5, gan: 1, tMeo: 0, nenTr: 0, rinh: 0, chom: 0, rongBay: null, dauRong: null };
    let S_x0 = -1e9, S_x1 = 1e9, S = null, now = 0, ga = null, hangCu = 0, cat = null, ma = 0, q0 = null; // cat: vết xé đang mở {x, a (đoạn cũ), b (đoạn mới)}

    // ---------------------------------------------------------------- máy quay: gà đứng cố định trên khung, tự lùi đủ xa để thấy trước ~13 m
    const CAM = D.CAM = {}, SAU = { cubo: .7, cusa: .7, cuvongsau: 1.5, cusau0: 1.5, cusau: 1.2, gaulan: 1.3, gaulan1: 1.5, gaulan2: 1.2, soi: 1 }; // lúc có đòn từ sau lưng thì nhích khung cho thấy phía sau
    D.mayQuay = function (dt, q) {
      const a = R.cssW / R.cssH, t = kep((1.55 - a) / (1.55 - .60), 0, 1), k = t * t * (3 - 2 * t);
      const tron = (x, y) => x + (y - x) * k, fov = tron(29, 41), ty = Math.tan(fov * PI / 360);
      let yaw = tron(.30, 1.02), pitch = tron(.155, .262), nx = tron(-.55, -.52), ny = tron(-.50, -.37);
      let cc = S.trum && S.trum.k === 'cao' ? S.trum.tt : S.trum && G.LA_TRUM_MOI[S.trum.k] ? S.trum.k + S.trum.tt : ''; if (!cc) for (const e of S.vat) if (e.k === 's' && !e.c && e.x < S.x && e.x > S.x - 17) { cc = 'soi'; break; } D.rinh += ((cc === 'duoi' || cc === 'lay' || cc === 'rap' ? 1 : SAU[cc] || 0) - D.rinh) * min(1, dt * (cc === 'vo' ? 2.2 : 3.4)); D.chom += ((cc === 'vo' ? 1 : cc === 'luot' ? .55 : 0) - D.chom) * min(1, dt * (cc === 'vo' ? 5 : 2.6));
      const K = (1 - nx) * ty * a, sn = tron(15.5, 14.2); let d = sn * (cos(yaw) - sin(yaw) * cos(pitch) * K) / K; d = kep(d, 12.4, 27);
      // theo gà lên cao
      const y = S.y, muon = max(0, y - 1.7) * .72 + (S.dat && y > .5 ? .3 : 0); D.cy += (muon - D.cy) * min(1, dt * (muon > D.cy ? 7 : 3.2)); const mm = D.meo || 0; d *= 1 + D.cy * .055 + D.zoom + mm * (1 - k) * .17 + D.chom * tron(.20, .05); nx += D.rinh * tron(.30, .50);
      let tx = S.x, tyy = D.cy + mm * (1 - k) * .55 + D.chom * tron(.75, .25), tz = 0;
      if (q && q.can > 0) { // cận cảnh lúc chờ / lúc kết
        const c = q.can, e = c * c * (3 - 2 * c), l = (x, y2) => x + (y2 - x) * e; yaw = l(yaw, q.yaw === undefined ? .16 : q.yaw); pitch = l(pitch, q.pitch === undefined ? .05 : q.pitch); d = l(d, q.d || 8.4 * tron(1, 1.12)); nx = l(nx, q.nx === undefined ? 0 : q.nx); ny = l(ny, q.ny === undefined ? -.4 : q.ny); tyy = l(tyy, q.y || 0); tx += (q.x || 0) * e;
      }
      D.che = q && q.che && q.can > .55 ? [q.troi[0] / (ty * a) + nx, (q.troi[1] + Math.tan(pitch)) / ty + ny, q.troi[2] / ty, a] : null; q0 = q && q.tua || null;
      const lac = D.lac * D.lac; const sx = (sin(now * 71) + sin(now * 113 + 1)) * .5 * lac, sy = (sin(now * 83 + 2) + sin(now * 131)) * .5 * lac;
      CAM.yaw = yaw; CAM.pitch = pitch; CAM.d = d; CAM.fov = fov; CAM.k = k; CAM.ty = ty; CAM.a = a;
      E.tyBong = tron(24, 26); E.nhin(R, { x: tx, y: tyy, z: tz, yaw, pitch, d, fov, dx: -nx, dy: -ny, lac: [sx * .05, sy * .05, sin(now * 57) * lac * .018], bx: tron(8, 9) });
      D.lac = max(0, D.lac - dt * 1.7); D.zoom += (0 - D.zoom) * min(1, dt * 5); E.bend[0] = tx + 4; E.bend[1] = 12; E.bend[2] = .0011; E.bend[3] = 0;
    };
    const ndcx = (x, y, z) => { const m = E.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return w < .5 ? 9 : (m[0] * x + m[4] * y + m[8] * z + m[12]) / w; };
    const ndcy = (x, y, z) => { const m = E.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return w < .5 ? 9 : (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; };
    const sau = (x, y, z) => { const m = E.vp; return m[3] * x + m[7] * y + m[11] * z + m[15]; };

    // ---------------------------------------------------------------- vật trang trí
    // {m, x, y, z, s, sx, sy, sz, ry, rz, r (bán kính để loại), thay, xa, net, f: hàm vẽ, pop}
    const ve1 = (d, nhan) => {
      const w = sau(d.x, d.y + d.r * .5, d.z); if (w < -d.r) return; const nx = ndcx(d.x, d.y, d.z), le = d.r / max(1.5, w * CAM.ty * CAM.a); if (w > 1 && (nx > 1.02 + le || nx < -1.02 - le)) return; if (w > 235) return;
      if (D.che && !nhan) { const h = d.r * .8 / max(1.5, w * CAM.ty), dx = (nx - D.che[0]) * D.che[3], dy = ndcy(d.x, d.y, d.z) + h * .5 - D.che[1]; if (d.r > 1.5 && (Math.hypot(dx, dy) < D.che[2] * 1.12 + h * .35 || q0 && d.r > 1.2 && d.z > -24 && nx > q0[0] && nx < q0[1])) { d.tc = -1; return; } }
      if (d.tc < 0) d.tc = now + abs(d.x - S.x) * .012 + max(0, -d.z) * .010;
      let mo = 1; if (D.hien) { /* in tờ thu nhỏ: mọi vật đã dựng xong */ } else if (d.tc) { mo = (now - d.tc) / .55; if (mo <= 0) return; } else if (d.pop) { if (d.tp === undefined) { if (nx - le * .6 > .95) return; d.tp = max(now, D.tMo + max(0, abs(d.x - S.x) * .016 + max(0, -d.z) * .012)); } mo = (now - d.tp) / d.pop; if (mo <= 0) return; }
      ma = ma >= 3900 ? 1000 : ma + 1; R.ma = ma; R.nhan = nhan; R.xa = d.xa || 0; R.net = d.net || 1; if (d.thay !== undefined) R.thay = d.thay; const bg = R.bong; if (d.ngoai || nhan && (d.x > S_x1 || d.x < S_x0)) R.bong = false;
      T.reset().tr(d.x, d.y, d.z); if (mo < 1) T.rx(-(1 - nay(mo)) * 1.45).sc(1, max(.05, min(1, mo * 1.6)), 1);
      if (d.f) d.f(d, nhan); else { if (d.ry) T.ry(d.ry); if (d.rz) T.rz(d.rz); T.sc(d.s * (d.sx || 1), d.s * (d.sy || 1), d.s * (d.sz || 1)); R.put(M[d.m]); } R.thay = -1; R.xa = 0; R.net = 1; R.bong = bg;
    };
    const dd = (l, m, x, y, z, s, o) => { const d = Object.assign({ m, x, y, z, s: s || 1, r: 5 * (s || 1), pop: .42 }, o || {}); if (!d.f && R.meshes) { const b = hopCua(m); d.r = b * d.s * max(d.sx || 1, d.sy || 1); } l.push(d); return d; };
    const hopMe = {}; function hopCua(n) { if (hopMe[n]) return hopMe[n]; const p = R.meshes[M[n]].pos; let r = 0; for (let i = 0; i < p.length; i += 3) r = max(r, Math.hypot(p[i], p[i + 1], p[i + 2])); return hopMe[n] = r; }

    // chuột rước dâu đi ở vệ đường
    const AO = [C.son, C.cham, C.luc, C.cam, C.tim];
    const chuotDi = (l, x, z, i, cam, ty, y) => dd(l, '', x, y || 0, z, 1, { r: 2.4, pop: .3, f: (d) => { const cx = (now * 1.1) % 16; void cx; T.reset(); V.chuot(R, d.x + now * 1.0 - (d.t0 === undefined ? (d.t0 = now) : d.t0) * 1.0, d.y - .02, d.z, { ma: R.ma, pha: now * 1.9 + i * .37, huong: 0, ao: AO[i % 5], cam, ty: ty || 1.15 }); } });
    // dây đèn lồng / cờ dây võng giữa hai cột
    const p0 = [0, 0, 0], p1 = [0, 0, 0], p2 = [0, 0, 0], p3 = [0, 0, 0];
    const dayDen = (l, x0, x1, y, z, n, o) => dd(l, '', (x0 + x1) / 2, y, z, 1, Object.assign({ r: (x1 - x0) / 2 + 1, pop: 0, f: (d) => { const v = sin(now * 1.3 + x0) * .12, w = x1 - x0, h = w * .13 + .3; p0[0] = x0; p0[1] = y; p0[2] = z; p1[0] = x0 + w * .3; p1[1] = y - h; p1[2] = z + v; p2[0] = x1 - w * .3; p2[1] = y - h; p2[2] = z + v; p3[0] = x1; p3[1] = y; p3[2] = z; R.curve(M.ong, p0, p1, p2, p3, .025, .025, 1, 0, 6, 0, 0, 1, C.muc, 1, 0, .8); const mn = d.nhanKe; void mn;
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, s = 1 - u, q = 3 * s * u; const yy = y - q * h, zz = z + q * v; T.reset().tr(x0 + w * u, yy - (o && o.co ? 0 : .34 * (o && o.ty || 1)), zz).rz(sin(now * 1.7 + i) * .10); if (o && o.co) { R.thay = [C.son, C.vang, C.luc, C.diep, C.cham][i % 5]; T.rz(PI).sc(.34, .42, .05).tr(0, .1, 0); R.put(M.trung); R.thay = -1; } else { T.sc(o && o.ty || 1); if (i % 2) R.thay = -1; R.put(M.longden); } } } }, o || {}));
    const caoNha = (l, m, x, y, z, s, o) => dd(l, m, x, y, z, s, Object.assign({ pop: .5 }, o || {}));

    // Mỗi hàm rải một đoạn 16 m. b: 0 gần, 1 giữa, 2 xa. X0: mép trái đoạn, rn: số ngẫu nhiên cố định theo đoạn.
    let MOI = null; const RAI = [
      // ---- 1. Gà đàn: sân làng buổi sớm
      function (b, X, rn, l, c) {
        if (b === 0) {
          const k = ((c % 5) + 5) % 5;
          if (k !== 2) for (const i of [0, 1, 2]) if (rn() < .72) dd(l, 'raotre', X + 2.6 + i * 4.2, -.05, -3.15 - rn() * .1, .92);
          for (let i = 0; i < 6; i++) dd(l, rn() < .72 ? 'cobui' : rn() < .5 ? 'hoa' : 'soi', X + rn() * 16, -.05, -2.7 - rn() * 1.6, .8 + rn() * .6, { pop: .25, ry: rn() * .6 - .3 });
          if (k === 0) { caoNha(l, 'nhatranh', X + 7, -.05, -7.6, 1, { ry: .12 }); dd(l, 'chum', X + 1.6, -.05, -4.3, .8); dd(l, 'chum', X + 2.7, -.05, -4.6, 1.05); dd(l, 'cau', X + 13.4, -.05, -5.8, .95); }
          else if (k === 1) { dd(l, 'chuoi', X + 3, -.05, -5.2, 1.1); dd(l, 'cayrom', X + 9.6, -.05, -6.2, 1); dd(l, 'cau', X + 14.6, -.05, -7.4, 1.05); gaCon(l, X + 7, -3.9, 4); }
          else if (k === 2) { dd(l, 'cayda', X + 6.5, -.05, -7.2, 1.1); trau(l, X + 13, -4.9); }
          else if (k === 3) { dd(l, 'gieng', X + 4.2, -.05, -5.4, 1); dd(l, 'chuoi', X + 8.4, -.05, -6.4, 1); caoNha(l, 'nhatranh', X + 13.6, -.05, -9.4, .92, { ry: -.18 }); }
          else { dd(l, 'tre', X + 3.4, -.05, -6.4, .9); dd(l, 'caydao', X + 9.4, -.05, -5.4, .95); dd(l, 'cayrom', X + 14, -.05, -7.2, .85); gaCon(l, X + 11, -4, 3); }
          // ruộng phía trước
          for (let i = 0; i < 2; i++) dd(l, 'lasen', X + rn() * 16, -1.14, 3.7 + rn() * 4, .42 + rn() * .3, { pop: .3 }); if (rn() < .8) for (let i = 0; i < 4; i++) dd(l, 'lasen', X + 2 + rn() * 12, -1.12, 4 + rn() * 5, .5 + rn() * .4, { pop: .3 }); if (k === 3) dd(l, 'hoasen', X + 7, -1.15, 5.2, 1, { pop: .3 }); if (k === 1 && CAM.k > .5) trau(l, X + 10, 7.6, -1.6, .85);
        } else if (b === 1) {
          for (let i = 0; i < 2; i++) dd(l, ['tre', 'cau', 'chuoi', 'cau', 'cayda'][Math.floor(rn() * 5)], X + rn() * 16, -.05, -14 - rn() * 10, .95 + rn() * .4, { pop: .5 });
          if (rn() < .55) caoNha(l, rn() < .6 ? 'nhatranh' : 'nhangoi', X + rn() * 14, -.05, -20 - rn() * 10, .95, { ry: rn() * .5 - .25 }); if (rn() < .6) dd(l, 'tre', X + rn() * 14, -.05, -27 - rn() * 6, 1.25);
        } else { doi(l, X, rn, 2); if (c % 2 === 0) dd(l, 'may1', X + rn() * 10, 9 + rn() * 7, -46 - rn() * 14, 2.0 + rn() * 1.0, { pop: 0, f: troiMay }); }
      },
      // ---- 2. Đám cưới chuột: đường làng rợp cờ
      function (b, X, rn, l, c) {
        if (b === 0) {
          const k = ((c % 4) + 4) % 4;
          for (let i = 0; i < 3; i++) dd(l, 'cohoi', X + 1.5 + i * 5.33, -.05, -3.0, .86, { ry: -.15, pop: .35 });
          for (let i = 0; i < 6; i++) chuotDi(l, X + 1 + i * 2.6, -4.3, i + c, ['ken', 'co', 'den', '', 'co', 'ken'][i], 1.1);
          if (k === 0) caoNha(l, 'nhangoi', X + 6, -.05, -9.2, 1, { ry: .1 }); else if (k === 1) { dd(l, 'cau', X + 3, -.05, -6.8, 1); caoNha(l, 'nhangoi', X + 11, -.05, -10, .95, { ry: -.12 }); } else if (k === 2) { dd(l, 'caydao', X + 4, -.05, -6.6, 1.15); dd(l, 'cayneu', X + 11, -.05, -7, .8); } else { caoNha(l, 'nhangoi', X + 8, -.05, -9.6, 1.05); dd(l, 'chuoi', X + 14.5, -.05, -6.6, 1); }
          dayDen(l, X - .6, X + 7.4, 4.9, -5.6, 5); dayDen(l, X + 7.4, X + 15.4, 4.9, -5.6, 5); dd(l, 'cotden', X + 7.4, -.05, -5.6, 1.0); dd(l, 'cotden', X + 15.4, -.05, -5.6, 1.0);
          for (let i = 0; i < 4; i++) dd(l, 'lasen', X + rn() * 16, -1.12, 3.6 + rn() * 5, .5 + rn() * .4, { pop: .3 }); if (k % 2) dd(l, 'hoasen', X + 6 + rn() * 4, -1.15, 4.6, 1, { pop: .3 }); if (k === 2) dd(l, 'thuyen', X + 8, -.95, 6.4, 1, { sx: 4.4, sz: .8, pop: .4 });
        } else if (b === 1) { if (rn() < .85) caoNha(l, 'nhangoi', X + 4 + rn() * 5, -.05, -17 - rn() * 7, 1.1, { ry: rn() * .4 - .2 }); if (rn() < .5) caoNha(l, 'thap', X + 12, -.05, -27, 2.6); dd(l, rn() < .5 ? 'cau' : 'tre', X + rn() * 16, -.05, -15 - rn() * 12, 1.2, { pop: .5 }); }
        else { doi(l, X, rn, 2); if (c % 2 === 0) dd(l, 'may1', X + rn() * 10, 9 + rn() * 7, -44 - rn() * 14, 2 + rn(), { pop: 0, f: troiMay }); }
      },
      // ---- 3. Cá chép trông trăng: đầm sen đêm
      function (b, X, rn, l, c) {
        if (b === 0) {
          for (let i = 0; i < 9; i++) { const z = i < 5 ? -3.2 - rn() * 6 : 3.4 + rn() * 6; dd(l, 'lasen', X + rn() * 16, -.86, z, .65 + rn() * .75, { pop: .3, f: noi }); } for (let i = 0; i < 4; i++) dd(l, 'hoasen', X + rn() * 16, -.55 + rn() * .5, i < 3 ? -3.2 - rn() * 4.6 : 3.6 + rn() * 3, 1.0 + rn() * .6, { pop: .35 });
          for (let i = 0; i < 3; i++) dd(l, 'lau', X + rn() * 16, -1, -5 - rn() * 4, .9 + rn() * .5, { pop: .35 }); if (rn() < .55) thuyenDen(l, X + 6 + rn() * 5, -7.5 - rn() * 3); if (c % 3 === 1) thuyenDen(l, X + 8, 7, .9);
        } else if (b === 1) { if (rn() < .7) thuyenDen(l, X + rn() * 14, -16 - rn() * 8, 1.1); for (let i = 0; i < 2; i++) dd(l, '', X + rn() * 16, 3 + rn() * 7, -11 - rn() * 16, 1, { r: 2, pop: 0, f: denTroi, k: rn() * 9, s: .9 + rn() * .5 }); for (let i = 0; i < 3; i++) dd(l, 'lau', X + rn() * 16, -1, -13 - rn() * 8, 1.4, { pop: 0 }); if (c % 4 === 2) dd(l, 'thap', X + 8, -.6, -33, 3.4, { pop: 0 }); }
        else { for (let i = 0; i < 2; i++) dd(l, 'nui', X + rn() * 16, -2, -52 - rn() * 34, 11 + rn() * 9, { pop: 0, ry: rn() * 2 - 1, sx: .8 }); if (c % 3 === 0) dd(l, 'maydai', X + rn() * 10, 10 + rn() * 8, -48, 2.6, { pop: 0, f: troiMay }); }
      },
      // ---- 4. Rồng mây
      function (b, X, rn, l, c) {
        if (b === 0) { for (let i = 0; i < 7; i++) { const z = i < 3 ? -4 - rn() * 6 : 3.6 + rn() * 7; dd(l, rn() < .6 ? 'may1' : 'may2', X + rn() * 16, i < 3 ? -3.4 + rn() * 1.2 : -4.5 + rn() * 1.1, z, .8 + rn() * .6, { pop: 0, f: troiMay }); } if (rn() < .5) dd(l, 'nuida', X + rn() * 14, -4.4, -8 - rn() * 3, 2.4 + rn() * .8, { pop: 0 }); if (rn() < .6) dd(l, '', X + rn() * 16, 3.5 + rn() * 3, -7 - rn() * 4, 1, { r: 2, pop: 0, f: hacBay, k: rn() * 9 }); }
        else if (b === 1) { if (rn() < .8) dd(l, 'nuida', X + rn() * 16, -5, -16 - rn() * 14, 4 + rn() * 2.5, { pop: 0, ry: rn() * 2 - 1 }); dd(l, 'may1', X + rn() * 16, -3 + rn() * 3, -14 - rn() * 12, 1.8 + rn(), { pop: 0, f: troiMay }); if (c % 2) dd(l, '', X + rn() * 12, 5 + rn() * 4, -14 - rn() * 8, 1, { r: 3, pop: 0, f: dieuBay, k: rn() * 9 }); if (c % 4 === 1) dd(l, 'thap', X + 8, 1.0, -26, 2.2, { pop: 0 }); if (c % 4 === 1) dd(l, 'nuida', X + 8, -6, -26.4, 4.4, { pop: 0 }); }
        else { for (let i = 0; i < 2; i++) dd(l, 'maydai', X + rn() * 16, -2 + rn() * 14, -42 - rn() * 30, 3 + rn() * 2, { pop: 0, f: troiMay }); if (rn() < .7) dd(l, 'nuida', X + rn() * 16, -8, -50 - rn() * 25, 9 + rn() * 5, { pop: 0 }); if (c % 6 === 0) dd(l, '', X + 8, -3, -34, 1, { r: 18, pop: 0, f: khucRong }); }
      },
      // ---- 5. Hội làng ngày Tết: mái đình trong đêm pháo hoa
      function (b, X, rn, l, c) {
        if (b === 0) {
          const k = ((c % 4) + 4) % 4; caoNha(l, 'nhangoi', X + 7, -6.6, -11, 1.25, { ry: .06 }); if (k === 0) dd(l, 'cayneu', X + 13.6, -6.4, -7.6, 1.15); if (k === 1) lanMua(l, X + 9, -7.6); if (k === 2) { dd(l, 'caydao', X + 3, -6.3, -7.4, 1.75); dd(l, 'cohoi', X + 12, -6.3, -7, 1.5); } if (k === 3) dd(l, 'cayneu', X + 4, -6.4, -8, 1.05);
          dayDen(l, X - .5, X + 7.5, 3.9, -6.4, 4, { ty: 1.25 }); dayDen(l, X + 7.5, X + 15.5, 3.9, -6.4, 4, { ty: 1.25 }); dd(l, 'cotden', X + 7.5, -1.6, -6.4, 1.15); dd(l, 'cotden', X + 15.5, -1.6, -6.4, 1.15);
          caoNha(l, 'nhangoi', X + 6, -10.4, 13, 1.2, { ry: PI + .1, pop: 0 }); dayDen(l, X + 1, X + 13, -2.2, 7.4, 6, { ty: 1.0 }); dd(l, 'caydao', X + 13.5, -6.6, 8, 1.1, { pop: .3 }); if (CAM.k > .5) for (let i = 0; i < 3; i++) chuotDi(l, X + 2 + i * 4.6, 6.2 + (i % 2) * 1.6, i + c, ['den', 'co', 'ken'][i], 2.0, -6.4);
        } else if (b === 1) { caoNha(l, 'nhangoi', X + rn() * 5, -6.4, -20 - rn() * 6, 1.5, { ry: rn() * .4 - .2 }); caoNha(l, 'nhangoi', X + 9 + rn() * 4, -6.4, -28 - rn() * 6, 1.6); if (c % 3 === 0) dd(l, 'thap', X + 8, -6.4, -30, 4); for (let i = 0; i < 2; i++) dd(l, '', X + rn() * 16, 4 + rn() * 7, -13 - rn() * 14, 1, { r: 2, pop: 0, f: denTroi, k: rn() * 9, s: .9 + rn() * .4 }); if (c % 2 === 0) dd(l, 'cayneu', X + 5, -6.4, -16, 1.4); }
        else { doi(l, X, rn, 1, -7); for (let i = 0; i < 2; i++) dd(l, '', X + rn() * 16, 12 + rn() * 11, -40 - rn() * 16, 1, { r: 6, pop: 0, f: phaoBong, k: rn() * 3, ck: 2.2 + rn() * 1.6, mau: [C.vang, C.den, C.hong, C.luc][Math.floor(rn() * 4)], to: 4 + rn() * 3 }); }
      },
      // ---- 6. Hứng dừa: bến sông rợp bóng dừa, buồm nâu, guồng nước
      function (b, X, rn, l, c) {
        const k = ((c % 5) + 5) % 5;
        if (b === 0) {
          for (let i = 0; i < 6; i++) dd(l, rn() < .6 ? 'cobui' : rn() < .5 ? 'hoa' : 'soi', X + rn() * 16, -.05, -2.7 - rn() * 1.8, .8 + rn() * .6, { pop: .25, ry: rn() * .6 - .3 });
          if (k === 0) { dd(l, 'dua', X + 2.4, -.05, -4.6, 1.02, { ry: .3 }); dd(l, 'thungdua', X + 5.4, -.05, -3.8, 1.25); dd(l, 'thungdua', X + 6.7, -.05, -4.3, 1.05); dd(l, 'traidua', X + 6.0, -.05, -3.1, .75, { rz: 1.2 }); caoNha(l, 'nhatranh', X + 11.6, -.05, -7, .92, { ry: -.1 }); }
          else if (k === 1) { guong(l, X + 6, -8.4); dd(l, 'dua', X + 12.6, -.05, -5.4, 1.15, { ry: 2.8 }); dd(l, 'chuoi', X + 1.2, -.05, -5.2, .95); }
          else if (k === 2) { dd(l, 'dua', X + 3.4, -.05, -6.4, 1.2, { ry: -.5 }); dd(l, 'dua', X + 6.0, -.05, -5.0, .92, { ry: 2.4 }); gaCon(l, X + 9.4, -3.7, 4); dd(l, 'thungdua', X + 13.2, -.05, -4.0, 1.3); }
          else if (k === 3) { trau(l, X + 4.6, -4.9); dd(l, 'dua', X + 10.4, -.05, -5.2, 1.08, { ry: .8 }); dd(l, 'chum', X + 13.6, -.05, -4.2, .95); dd(l, 'chum', X + 14.7, -.05, -4.5, .75); }
          else { dd(l, 'chuoi', X + 2.6, -.05, -5.6, 1.1); dd(l, 'dua', X + 7.2, -.05, -4.8, 1.0, { ry: 3.6 }); dd(l, 'cayrom', X + 12.4, -.05, -6.6, .85); }
          for (let i = 0; i < 2; i++) dd(l, 'lasen', X + rn() * 16, -1.12, 3.7 + rn() * 5, .5 + rn() * .4, { pop: .3, f: d => { T.sc(d.s); R.put(M.lasen); } }); if (k % 2 === 0) thuyenBuom(l, X + 9, 8.4 + rn() * 1.5, -1.05, .72); if (k === 1) thungHung(l, X + 6, 5.4); if (k === 3) thungHung(l, X + 11, 6.2);
        } else if (b === 1) {
          thuyenBuom(l, X + 2 + rn() * 5, -13 - rn() * 5, -.62, 1.05); if (k % 2) thuyenBuom(l, X + 9 + rn() * 6, -22 - rn() * 8, -.62, 1.35); if (k === 2) dd(l, 'nuida', X + 11, -.9, -27, 3.4, { pop: 0 });
        } else { for (let i = 0; i < 3; i++) dd(l, 'duaxa', X + i * 5.4 + rn() * 3, -.4, -39 - rn() * 5, 1.5 + rn() * .5, { ry: rn() * 6, pop: 0 }); dd(l, 'doi', X + rn() * 16, -1.2, -44, 1, { sx: 14 + rn() * 6, sy: 2.6 + rn() * 1.6, sz: 6, pop: 0, thay: C.nuiA }); dd(l, 'nui', X + rn() * 16, -1, -80 - rn() * 14, 12 + rn() * 8, { pop: 0, ry: rn() * 2, thay: C.nuiB }); if (c % 2 === 0) dd(l, 'may2', X + rn() * 10, 11 + rn() * 7, -48 - rn() * 10, 2.4 + rn(), { pop: 0, f: troiMay }); }
      },
      // ---- 7. Thầy đồ Cóc: lớp học giữa rừng trúc
      function (b, X, rn, l, c) {
        const k = ((c % 4) + 4) % 4;
        if (b === 0) {
          for (let i = 0; i < 5; i++) dd(l, rn() < .6 ? 'cobui' : 'soi', X + rn() * 16, -.05, -2.7 - rn() * 1.4, .8 + rn() * .5, { pop: .25, ry: rn() * .6 - .3 });
          if (k === 0) { for (let i = 0; i < 4; i++) lopHoc(l, X + 1.8 + i * 3.1, -4.0 - (i % 2) * .5, i + c); dd(l, 'phoichu', X + 7, -.05, -7.4, 1.35); dd(l, 'truc', X + 14.4, -.05, -6.6, .9); }
          else if (k === 1) { dd(l, 'truc', X + 2, -.05, -5.8, .95); caoNha(l, 'khuevan', X + 8.4, -.05, -9.6, .95); dd(l, 'bia', X + 4.6, -.05, -4.0, 1.5, { ry: -.25 }); dd(l, 'bia', X + 12.2, -.05, -4.0, 1.5, { ry: -.4 }); }
          else if (k === 2) { dd(l, 'phoichu', X + 3.6, -.05, -4.9, 1.05, { ry: .1 }); for (let i = 0; i < 3; i++) lopHoc(l, X + 8 + i * 2.9, -3.9 - (i % 2) * .5, i + c * 3); dd(l, 'truc', X + 9.4, -.05, -7.6, 1.05); dd(l, 'truc', X + 14.8, -.05, -8.4, 1.0); }
          else { for (let i = 0; i < 4; i++) dd(l, 'bia', X + 2 + i * 3.6, -.05, -3.9, 1.35, { ry: -.35 }); caoNha(l, 'nhangoi', X + 7.4, -.05, -10, .95); dd(l, 'truc', X + 14, -.05, -6.4, .92); }
          for (let i = 0; i < 3; i++) dd(l, 'lasen', X + rn() * 16, -1.12, 3.7 + rn() * 5, .5 + rn() * .4, { pop: .3 }); if (k === 1) dd(l, 'hoasen', X + 6 + rn() * 4, -1.15, 4.8, 1, { pop: .3 }); if (k === 3) dd(l, 'nuida', X + 9, -1.5, 8.2, 1.1, { pop: .3 });
        } else if (b === 1) { for (let i = 0; i < 4; i++) dd(l, 'trucxa', X + i * 4 + rn() * 3, -.05, -12.5 - rn() * 11, 1.1 + rn() * .4, { ry: rn() * 6, pop: .5 }); if (c % 3 === 1) caoNha(l, 'khuevan', X + 8, -.05, -25, 1.5); dd(l, 'may2', X + rn() * 14, .6 + rn() * 1.2, -13 - rn() * 6, 1.3, { pop: 0, f: troiMay }); }
        else { doi(l, X, rn, 2); for (let i = 0; i < 2; i++) dd(l, 'maydai', X + rn() * 14, 1.5 + rn() * 5, -40 - rn() * 6, 1.8 + rn(), { pop: 0, f: troiMay }); }
      },
    ];
    // đồi núi phía xa: hai lớp bản gỗ
    function doi(l, X, rn, n, y) { for (let i = 0; i < 2; i++) dd(l, 'doi', X + rn() * 16, (y || 0) - 1, -48 - rn() * 10, 1, { sx: 13 + rn() * 7, sy: 5 + rn() * 4, sz: 8, pop: 0, thay: rn() < .5 ? C.nuiA : C.nuiA2 }); if (n > 1) dd(l, 'nui', X + rn() * 16, (y || 0) - 1, -78 - rn() * 16, 15 + rn() * 10, { pop: 0, ry: rn() * 2, thay: C.nuiB }); }
    function troiMay(d) { T.reset().tr(d.x + sin(now * .16 + d.z) * 1.6, d.y + sin(now * .5 + d.x) * .16, d.z).sc(d.s); R.put(M[d.m]); }
    function noi(d) { T.sc(d.s).rz(sin(now * 1.1 + d.x) * .02); R.put(M.lasen); }
    function gaCon(l, x, z, n) { for (let i = 0; i < n; i++) dd(l, 'gacon', x + i * .72, -.05, z + (i % 2) * .32, .95, { pop: .25, f: d => { const h = abs(sin(now * 5 + i * 1.3)) * .1; T.tr(0, h, 0).ry(sin(now * .8 + i) * .9).sc(d.s); R.put(M.gacon); } }); }
    function trau(l, x, z, y, s) { s = s || .92; dd(l, 'trau', x, y || -.05, z, s, { ry: -.12 }); dd(l, 'mucdong', x - .1 * s, (y || -.05) + 2.2 * s, z, s, { ry: -.12, r: 2 }); }
    function thuyenDen(l, x, z, s) { dd(l, 'thuyen', x, -.55, z, s || 1, { r: 4, pop: .4, f: d => { const w = sin(now * .9 + d.x); T.tr(sin(now * .22 + d.x) * 1.2, w * .06, 0).rz(w * .03).sc(d.s); T.push().sc(4.4, 1, .8); R.put(M.thuyen); T.pop(); p0[0] = -1.2; p0[1] = .1; p0[2] = 0; T.push().tr(-1.3, .0, 0).sc(1, .62, 1); R.put(M.cocgo); T.pop(); T.push().tr(-1.3, 1.5, .25).rz(w * .08).sc(1.1); R.put(M.longden); T.pop(); } }); }
    // guồng nước quay chậm, thuyền buồm nâu trôi ngang, chiếc thúng trôi hứng dừa, học trò cóc gật gù bên bàn
    function guong(l, x, z) { dd(l, 'giaguong', x, 1.2, z, 1, { r: 5, pop: .5 }); dd(l, 'guong', x, 3.8, z, 1, { r: 3.5, pop: .5, f: d => { T.rz(-now * .45).sc(d.s); R.put(M.guong); } }); }
    function thuyenBuom(l, x, z, y, s) { dd(l, 'thuyen', x, y, z, s, { r: 6 * s, pop: 0, f: d => { const w = sin(now * .8 + d.x); T.reset().tr(d.x + sin(now * .10 + d.x) * 2.4, d.y + w * .07, d.z).rz(w * .025).sc(d.s); T.push().sc(5.2, 1.25, 1.05); R.put(M.thuyen); T.pop(); T.push().tr(-.2, .0, 0).ry(-.35 + sin(now * .5 + d.x) * .10); R.put(M.buom); T.pop(); } }); }
    function thungHung(l, x, z) { dd(l, 'thungdua', x, -1.2, z, 1.6, { pop: .3, f: d => { const w = sin(now * 1.2 + d.x); T.tr(0, w * .06, 0).rz(w * .07).ry(now * .12).sc(d.s); R.put(M.thungdua); } }); }
    function lopHoc(l, x, z, i) { dd(l, 'banhoc', x, -.05, z, 1.02, { ry: -.18, pop: .35 }); dd(l, '', x + .12, -.05, z - .78, 1, { r: 1.6, pop: .35, f: d => { const g = max(0, sin(now * 1.4 + i * 1.9)); V.coc(R, 0, .30, 0, { ma: R.ma, t: now + i, tia: i % 3 === 1, nen: g * g * .10, huong: -PI / 2 - .5 + (i % 2) * .3 }); } }); }
    function denTroi(d) { T.reset().tr(d.x + sin(now * .3 + d.k) * .8, d.y + sin(now * .22 + d.k) * 1.2, d.z).rz(sin(now * .7 + d.k) * .08).sc(d.s); R.put(M.dentroi); }
    function hacBay(d) { T.reset(); V.hac(R, d.x + sin(now * .2 + d.k) * 3, d.y + sin(now * .9 + d.k) * .4, d.z, { ma: R.ma, pha: now * .9 + d.k, ty: 1.1 }); }
    function dieuBay(d) { const x = d.x + sin(now * .5 + d.k) * 1.2, y = d.y + sin(now * .8 + d.k) * .5; T.reset().tr(x, y, d.z).rz(sin(now * .9 + d.k) * .18).rx(-.25).sc(1.25); R.put(M.dieu); p0[0] = x; p0[1] = y; p0[2] = d.z; p1[0] = x - 3; p1[1] = y - 4; p1[2] = d.z + 1; p2[0] = x - 5; p2[1] = y - 8; p2[2] = d.z + 1; p3[0] = x - 6; p3[1] = y - 13; p3[2] = d.z; R.curve(M.ong, p0, p1, p2, p3, .018, .018, 1, 0, 1, 0, 0, 1, C.muc, 4, 0, .5); }
    function khucRong(d) { for (let i = 0; i < 2; i++) { const x = d.x + i * 13 + sin(now * .25 + d.x) * 3, h = 9 - i * 2.5; p0[0] = x; p0[1] = -8; p0[2] = d.z; p1[0] = x + 1; p1[1] = h; p1[2] = d.z; p2[0] = x + 9; p2[1] = h; p2[2] = d.z; p3[0] = x + 10; p3[1] = -8; p3[2] = d.z; R.curve(M.ong, p0, p1, p2, p3, 1.5 - i * .3, 1.3 - i * .3, 1, 0, 10, 0, 0, 1, C.luc, 3 + i, 1, 1.5); for (let k = 1; k < 8; k++) { const u = .14 + k * .09, s = 1 - u, bx = s * s * s * p0[0] + 3 * s * s * u * p1[0] + 3 * s * u * u * p2[0] + u * u * u * p3[0], by = (s * s * s + u * u * u) * -8 + 3 * s * u * h, tx = 3 * s * s * (p1[0] - p0[0]) + 6 * s * u * (p2[0] - p1[0]) + 3 * u * u * (p3[0] - p2[0]), ty = 3 * s * s * (h + 8) - 3 * u * u * (h + 8), g = Math.atan2(ty, tx); T.reset().tr(bx - sin(g) * 1.4, by + cos(g) * 1.4, d.z).rz(g).sc(2.6); R.put(M.rong_gai); } } }
    function lanMua(l, x, z) { dd(l, '', x, -1.35, z, 1, { r: 5, pop: 0, f: d => { T.reset(); V.lan(R, d.x + sin(now * .7) * 1.6, d.y, d.z, { t: now, ma: R.ma, ty: 1.15 }); } }); dd(l, 'p_gach', x, -1.4, z, 1, { sx: 13, sz: 4, r: 9, pop: 0 }); }
    function phaoBong(d) { const ck = d.ck, u = ((now + d.k) % ck) / ck; if (u < .22) { const h = u / .22; T.reset().tr(d.x, d.y - (1 - h) * 14, d.z).sc(.5, 1.6, .5); R.thay = C.den; R.put(M.longdo); } else if (u < .75) { const h = (u - .22) / .53, s = d.to * (1 - Math.pow(1 - h, 3)); T.reset().tr(d.x, d.y - h * h * 2, d.z).rz(d.k).sc(s, s, s); R.thay = h > .6 ? C.quang : d.mau; if (h > .8) T.sc(1, 1, 1); R.put(M.phaohoa); } R.thay = -1; }

    MOI = G.sanMoi({ R, D, CAM, dd, caoNha, troiMay, muiTen: (...a) => muiTen(...a), moDat: (...a) => moDat(...a) }); RAI.push(...MOI.rai);

    function doan16(sec, b, c) { const key = sec.ma + '|' + b + '|' + c; let l = D.nho.get(key); if (!l) { l = []; RAI[sec.tranh](b, c * 16, G.rng((c * 7919 + b * 104729 + sec.hat * 31) >>> 0), l, c); D.nho.set(key, l); if (D.nho.size > 260) { let i = 0; for (const k of D.nho.keys()) { if (i++ > 90) break; D.nho.delete(k); } } } return l; }
    function secCua(i) { const m = S.moc[i]; if (!m.sec) m.sec = { ma: m.tranh + '_' + m.vong + '_' + Math.round(m.x), tranh: m.tranh, vong: m.vong, hang: G.hangCua(m.tranh, m.vong), hat: Math.round(m.x) + 50 + m.tranh * 977, x0: i ? m.x : -1e4 }; m.sec.x1 = S.moc[i + 1] ? S.moc[i + 1].x : 1e9; return m.sec; }

    // ---------------------------------------------------------------- cảnh của một đoạn tranh
    function veCanh(sec, nhan) {
      const x = S.x, pr = CAM.k, TK = TR[sec.tranh]; S_x0 = sec.x0; S_x1 = sec.x1;
      // mặt thấp và mặt sau
      R.bong = false; R.xa = 0; R.ma = 6 + (sec.hang & 1) * 4; R.nhan = nhan; R.net = 1;
      const x0 = sec.x0 - 6, x1 = sec.x1 + 6, a0 = max(x0 - (nhan ? 90 : 0), x - 90), a1 = min(x1 + (nhan ? 160 : 0), x + 190), tam = (n, y, z0, z1, xa) => { if (a1 <= a0) return; R.xa = xa || 0; T.reset().tr((a0 + a1) / 2, y - .02, (z0 + z1) / 2).sc(a1 - a0, 1, z1 - z0); R.put(M[n]); R.xa = 0; };
      if (TK.mat) { R.ma++; tam(TK.mat, -.05, TK.bo || -64, -2.32); if (TK.bo) { R.ma++; tam(TK.thap, -.75, -70, TK.bo + .1); } R.ma++; tam(TK.thap, TK.yThap, -2.4, 26); R.ma++; for (let q = Math.floor(max(a0, x - 26) / 8); q * 8 < min(a1, x + 30 + pr * 44); q++) { T.reset().tr(q * 8 + 4, -.052, -4.62).sc(8, 1, 1); R.put(M[NEN[sec.tranh]]); } }
      else { R.ma++; tam(TK.thap, TK.yThap, -80, 30); }
      R.bong = true;
      for (let b = 2; b >= 0; b--) {
        const xa = b === 2 ? x - 70 : b === 1 ? x - 34 : x - 20, xb = b === 2 ? x + 40 + pr * 110 : b === 1 ? x + 40 + pr * 40 : x + 28 + pr * 24, du = nhan ? (b === 2 ? 90 : b === 1 ? 40 : 14) : b === 2 ? 90 : b === 1 ? 40 : 10;
        const c0 = Math.floor(max(xa, sec.x0 - (nhan ? du : 0)) / 16), c1 = Math.floor(min(xb, sec.x1 + du) / 16); if (b === 2 || sec.tranh === 3) R.bong = false; for (let c = c0; c <= c1; c++) for (const d of doan16(sec, b, c)) { if (b === 0 && !nhan && (d.x > sec.x1 + 3 || d.x < sec.x0 - 3)) continue; ve1(d, nhan); } R.bong = true;
      }
      if (sec.tranh === 2) veTrangNuoc(nhan);
    }
    // vệt trăng dưới nước
    function veTrangNuoc(nhan) { R.bong = false; R.nhan = nhan; const t = TR[2].troi, q = E.q, u = (t[0] - (q.dx || 0) * E.ty * E.asp) , f = E.fwd, r = E.right; void f; for (let i = 0; i < 9; i++) { const kc = 16 + i * i * 1.15, x = E.cam[0] + (-sin(-q.yaw) * 1) * kc + r[0] * u * kc, z = E.cam[2] - cos(q.yaw) * kc + r[2] * u * kc; if (z > -3.2) continue; R.ma = 30 + i; R.thay = C.nhat; T.reset().tr(x + sin(now * 1.3 + i * 2) * .3, -.93, z).sc((.8 + i * .32) * (1 + sin(now * 2.1 + i) * .18), 1, .13 + i * .035); R.put(M.dia); } R.thay = -1; R.bong = true; }

    // ---------------------------------------------------------------- nền dưới chân
    function veNen() {
      const x = S.x, a = x - 24, b = x + 34 + CAM.k * 40; R.xa = 0; R.net = 1; R.thay = -1;
      for (let i = 0; i < S.doan.length; i++) {
        const d = S.doan[i]; if (d.x1 < a - 6 || d.x0 > b) continue; let x0 = d.x0, x1 = d.x1; const mocX = cat ? cat.x : 1e9; R.nhan = 0; if (cat) { R.nhan = (d.tr === cat.a.tranh && d.x0 < cat.x ? cat.a.hang : cat.b.hang) + 1; if (abs(x1 - mocX) < .1) x1 += 6; if (abs(x0 - mocX) < .1) x0 -= 6; }
        R.ma = d.k === '#' ? 100 + d.tr : 110 + (i % 40) * 3; const L = x1 - x0, xm = (x0 + x1) / 2, tr = d.tr;
        if (d.k === 'l') { let y = 0; if (d.chim) { const u = S.t - d.chim; y = -Math.pow(max(0, u - .06), 1.5) * 3.4; if (u < .06) y = -u; } else y = sin(now * 1.6 + d.x0) * .03; T.reset().tr(xm, y - .13, 0).sc(1.06, 1, 1.35); R.put(MOI.noi(tr)); continue; }
        if (d.cuu !== undefined) { const u = kep((S.t - d.cuu - .12) / .3, 0, 1); if (u <= 0) continue; T.reset().tr(xm, -1.4 * (1 - nay(u)), 0).sc(L, 1, 1); if (tr === 3) veMayBe(x0, x1, -1.4 * (1 - nay(u))); else R.put(M.be); continue; }
        if (d.k === 'b') { const y = sin(now * 1.3 + x0) * .03; if (tr === 2) { T.reset().tr(xm, y, 0).sc(L * 1.02, 1, 1); R.put(M.thuyen); } else if (tr === 3) veMayBe(x0, x1, y); else if (tr === 7 || tr === 8) { const n = max(1, Math.round(L / 2)); for (let k = 0; k < n; k++) { T.reset().tr(x0 + (k + .5) * L / n, y - .13, 0).sc(L / n * .52, 1, 1.35); R.put(MOI.noi(tr)); } } else { T.reset().tr(xm, y, 0).sc(L, 1, 1); R.put(M.be); } continue; }
        if (tr < 2 || tr > 4) { for (let s = x0; s < x1 - .01; s += 8) { const e = min(8, x1 - s); if (s + e < a || s > b) continue; T.reset().tr(s + e / 2, 0, 0).sc(e, 1, 1); R.put(M[NEN[tr]]); } }
        else if (tr === 2) { const n = max(1, Math.round(L / 2)); R.net = .62; for (let k = 0; k < n; k++) { const xx = x0 + (k + .5) * L / n; if (xx < a - 1 || xx > b) continue; T.reset().tr(xx, 0, 0).sc(L / n, 1, 1.42); R.put(M.nen3); } R.net = 1; for (let s = x0 + .6; s < x1; s += 4) for (const z of [2.05, -2.05]) { T.reset().tr(min(s, x1 - .5), -3.0, z).sc(1.25, 1.18, 1.25); R.put(M.cocgo); } }
        else if (tr === 3) veLungRong(x0, x1, a, b);
        else { for (let s = x0; s < x1 - .01; s += 8) { const e = min(8, x1 - s); if (s + e < a || s > b) continue; T.reset().tr(s + e / 2, 0, 0).sc(e, 1, 1); R.put(M.nen5); } T.reset().tr(x1 - .02, 0, 0); R.put(M.daudao); T.reset().tr(x0 + .02, 0, 0).ry(PI); R.put(M.daudao); }
      }
      // bệ cao
      for (let i = 0; i < S.be.length; i++) {
        const d = S.be[i]; if (d.x1 < a || d.x0 > b) continue; R.nhan = 0; R.ma = 240 + (i % 20) * 3; const L = d.x1 - d.x0, n = max(1, Math.round(L / 2));
        if (d.tr === 3) { veMayBe(d.x0, d.x1, d.y); continue; }
        R.net = .6; for (let k = 0; k < n; k++) { T.reset().tr(d.x0 + (k + .5) * L / n, d.y, 0).sc(L / n, .7, .86); R.put(M.nen3); } R.net = 1; R.ma++; const cao = d.y + .02; for (let s = d.x0 + .25; s <= d.x1 + .01; s += max(1.5, (L - .5) / max(1, Math.round(L / 3)))) for (const z of [1.2, -1.2]) { T.reset().tr(min(s, d.x1 - .25), d.tr === 2 ? -2 : 0, z).sc(.92, (cao + (d.tr === 2 ? 2 : 0)) / 3.04, .92); R.put(M.cocgo); }
      }
    }
    function veMayBe(x0, x1, y) { const n = max(1, Math.round((x1 - x0) / 2)); for (let i = 0; i < n; i++) { const xx = x0 + (i + .5) * (x1 - x0) / n; T.reset().tr(xx - .2, y - .47, .2).sc(.66, .56, 1.7).ry(i % 2 ? .06 : -.05); R.put(M[i % 2 ? 'may2' : 'may1']); T.reset().tr(xx + .3, y - .5, -.75).sc(.6, .54, 1.6); R.put(M.may1); } }
    function veLungRong(x0, x1, a, b) {
      const r = 1.42, y = -1.40, ong = (ax, ay, bx, by, cx, cy, dx, dy, r0, r1, len, u0) => { p0[0] = ax; p0[1] = ay; p0[2] = 0; p1[0] = bx; p1[1] = by; p1[2] = 0; p2[0] = cx; p2[1] = cy; p2[2] = 0; p3[0] = dx; p3[1] = dy; p3[2] = 0; void u0; R.curve(M.ong, p0, p1, p2, p3, r0, r1, 1, 0, len, 0, 0, 1, C.luc, 1, 1, 1.5); };
      if (x0 > a - 4) ong(x0 - 2.6, -7.5, x0 - 2.0, -3.6, x0 - 1.2, y, x0 + .5, y, r * .86, r, 7); if (x1 < b + 4) ong(x1 - .5, y, x1 + 1.2, y, x1 + 2.0, -3.6, x1 + 2.6, -7.5, r, r * .86, 7);
      for (let s = x0 + .5; s < x1 - .51; s += 4) { const e = min(4, x1 - .5 - s); if (s + e < a || s > b) continue; ong(s, y, s + e / 3, y, s + e * 2 / 3, y, s + e, y, r, r, e); }
      for (let s = Math.ceil(x0 / .9) * .9; s < x1; s += .9) { if (s < a || s > b) continue; const v = sin(now * 3 - s * .5) * .10; for (const z of [-.98, .98]) { T.reset().tr(s, -.36, z).rx(z * .62).rz(v).sc(.78); R.put(M.rong_gai); } }
    }
    D.veLungRong = veLungRong;

    // ---------------------------------------------------------------- vật và quái
    const AO_LINH = [[C.son, C.cham], [C.cham, C.luc], [C.cam, C.son], [C.son, C.tim], [C.diep, C.cham], [C.son, C.tim], [C.vang, C.son], [C.son, C.luc], [C.cham, C.luc], [C.son, C.vang]]; // áo chuột lính luôn khác màu mặt đường của bức tranh
    function veVat() {
      const x = S.x, a = x - 13, b = x + 34 + CAM.k * 10, ph = S.phach(); let i = 0;
      for (const e of S.vat) {
        i++; if (e.xm < a - 16 || e.xm > b + 14) continue; if (!e.c) S.vitri(e); if (e.x < a || e.x > b) continue;
        const L = G.LOAI[e.k], tu = e.c ? S.t - e.tC : 0; let ex = e.x, ey = e.y, lon = 0, bep = 0; if (e.c && e.k !== 'V' && e.k !== 'G' && e.k !== 'A') { if (e.an || L.tru || L.ho || e.k === 'z' || e.k === 'u') continue;
          if (tu > 1.1 || e.k === 'C' || e.k === '?' || e.k === 'L') continue; const c = e.cach; if (c === 'dap') { bep = tu < .12 ? 1 : max(0, 1 - (tu - .12) * 9); const u = max(0, tu - .10); ey += 5 * u - 15 * u * u; ex += u * 3; lon = -u * 9; } else if (c === 'lua') { if (tu > .55) continue; ex += tu * 5; ey += tu * 2; } else { const u = tu; ex += u * (c === 'huc' ? 19 : 11); ey += (c === 'chieng' ? 12 : 9) * u - 17 * u * u; lon = -u * 12; }
        }
        if (e.tp === undefined) { const n = ndcx(e.x, e.y, 0); if (n > 1.12) continue; e.tp = n > .6 ? now : now - 9; } const mo = kep((now - e.tp) / .26, 0, 1), k = mo < 1 ? nay(mo) : 1;
        R.nhan = 0; R.xa = 0; R.net = 1; R.thay = -1; R.bong = true; R.chop = e.c && tu < .07 ? .9 : 0; const ma = 400 + (i % 180) * 8; R.ma = ma; T.reset(); if (mo < 1 && !L.di && !L.ho && !L.tru && 'DifPm'.indexOf(e.k) < 0) { T.tr(ex, ey, 0).rx(-(1 - k) * 1.4).sc(1, max(.1, k), 1).tr(-ex, -ey, 0); }
        if (!MOI.vat(e, ex, ey, ma, lon, bep, tu)) switch (e.k) {
          case 'C': T.tr(ex, ey, 0).ry(e.kieu * .9).sc(.92); if (e.kieu === 5 && e.tr === 0) { T.reset().tr(ex, ey + .02, 0).sc(1.32); T.tr(0, .33, 0).ry(-.35); R.put(M.banhchung); } else R.put(M[['chum', 'binh', 'binh', 'trap', 'quat', 'thungdua', 'sach', 'thunggo', 'binhda', 'bingo'][e.tr]]); break;
          case 'K': T.tr(ex, ey, 0); if (e.tr === 3) { T.sc(.62, .43, .8); R.put(M.nuida); } else if (e.tr === 4) { T.ry(PI + .10).sc(.94); R.put(M.nghe); } else { T.sc(1.05, 1.1, 1.05); R.put(M[['coi', 'lu', 'cocben', '', '', 'cocben', 'bia', 'khoibang', 'dalua', 'goccay'][e.tr]]); } break;
          case 'R': T.tr(ex, ey, .05); if (e.tr > 6) { T.sc(.84, 1, .92); R.put(M.chonggo); } else { T.sc(.86, .98, .92); R.put(M.chongtre); } break;
          case 'M': V.chuot(R, ex, ey, 0, { ma, pha: ph * .5 + e.kieu * .1, ao: AO_LINH[e.tr][e.kieu % 2], linh: 1, bep, lon, ty: 1.16, so: e.x - x < 2.4 && !e.c && S.y > .6 }); break;
          case 'H': V.nhim(R, ex, ey, 0, { ma, pha: ph, lon, ty: .92 }); break;
          case 'O': { const n = e.nhun !== undefined ? S.t - e.nhun : 9; V.coc(R, ex, ey, 0, { ma, t: now, tia: e.tr === 3, nen: n < .5 ? .42 * Math.exp(-n * 9) * cos(n * 34) : sin(now * 2.4) * .02 }); if (e.tr === 2 || e.tr === 3) { T.reset().tr(ex, ey - .12, 0).sc(1.05); R.ma = ma + 3; R.put(M.lasen); } break; }
          case 'S': { const n = e.nhun !== undefined ? S.t - e.nhun : 9, q = n < .5 ? .45 * Math.exp(-n * 8) * cos(n * 30) : 0; T.tr(ex, ey, 0).sc(1.0 + q * .4, .94 * (1 - q), 1.05 + q * .4); R.put(M.rom); break; }
          case 'T': { const n = e.nhun !== undefined ? S.t - e.nhun : 9, q = n < .5 ? .30 * Math.exp(-n * 9) * cos(n * 38) : 0; T.tr(ex, ey, 0).sc(1 + q * .4, 1 - q, 1 + q * .4); R.put(M.trong); break; }
          case 'h': { const n = e.nhun !== undefined ? S.t - e.nhun : 9, q = n < .5 ? -.45 * Math.exp(-n * 7) : 0; V.hac(R, ex, ey + 1.12 + q + sin(now * 2 + e.xm) * .05, 0, { ma, pha: now * 1.2 + e.xm * .1, ty: 1.05 }); break; }
          case 'A': if (ey > -3.2 && tu < .9) V.ca(R, ex + (e.c ? tu * 2 : 0), ey + .1 - (e.c ? tu * tu * 9 : 0), 0, { ma, pha: now * 2.2, ty: 1.12, nghieng: kep((e.vy || 0) * .09, -1, .95) }); break;
          case 'X': T.tr(ex, ey, 0); R.put(e.tr > 6 ? M[['manhbang', 'manhxich', 'manhday'][e.tr - 7]] : e.tr === 1 || e.tr === 4 || e.tr === 5 ? M.manhcham : M.manhtreo); break;
          case 'G': { const q = e.c ? sin(tu * 26) * Math.exp(-tu * 1.6) * .6 : 0; T.tr(ex, ey, 0).ry(PI / 2).sc(1.22, 1.06, 1); R.put(M.khungchieng); T.push().tr(0, 1.98, 0).rx(q).tr(0, -.86, 0).ry(PI).sc(1.02); R.ma = ma + 1; R.chop = e.c && tu < .1 ? .8 : 0; R.put(M.chieng); T.pop(); break; }
          case 'w': case 'q': case 'Q': V.qua(R, ex, ey + (e.k === 'w' ? 1.24 : e.k === 'q' ? 2.0 : 3.0), 0, { ma, pha: now * 2.4 + e.kieu * .3, lon, ty: .95 }); break;
          case 'F': if (e.tr === 4) { T.tr(ex, ey - .1, 0).rz(sin(now * 30) * .06).sc(1.05); R.put(M.phaothang); T.tr(0, -.02, 0).rz(-PI / 2).sc(.62 + sin(now * 60) * .1); R.put(M.nguon_lua); } else if (e.tr === 8) { T.tr(ex, ey + .42, 0).rz(now * 6).sc(.82); R.put(M.caulua); } else V.ca(R, ex, ey + .42, 0, { ma, pha: now * 3, ty: .44, nghieng: kep(-(e.vy || 0) * .12, -1.2, 1.2), huong: PI }); break;
          case 'Z': case 'Y': veQuet(e, ex, ma); break;
          case 'E': break; /* cái đầu do veTrum vẽ */
          case 'U': case 'I': if (e.tr === 6) R.thay = C.diep; T.tr(ex, ey + .47, 0).rz(-now * 7 - e.xm).sc(1.06); R.put(M.len); R.thay = -1; break;
          case 'N': case 'J': if (MOI.nem(e, ex, ey, ma)) break; T.tr(ex, ey + (e.k === 'N' ? .46 : 1.42), 0).rz(now * 8 + e.xm).sc(.86).tr(0, -.46, 0); R.put(M.chum); break;
          case 'D': { if (ey > .06) { const g = kep(1 - ey / 11, .15, 1); R.bong = false; R.ma = ma + 5; R.thay = C.son; T.push().tr(ex, .065, 0).sc(.62 * g, 1, .62 * g); R.put(M.dia); T.pop(); R.thay = -1; R.bong = true; R.ma = ma; } if (ey < 10.9) { T.tr(ex, ey, 0).rz(ey > .06 ? ey * .5 : sin(e.xm) * .2).sc(1.08); R.put(M.traidua); } break; }
          case 'V': { if (e.an) break; R.chop = e.gat && S.t - e.gat < .07 ? .8 : 0; const q = e.c ? min(1, tu * 3.4) : 0, ha = e.c ? 1 - q : (e.ha || 0), y = (1 - ha * ha) * 7.5, zz = -(1 - ha) * 3, b2 = e.c ? max(0, 1 - tu * 6) * .7 : ha >= 1 ? max(0, .4 - (S.t - e.xm / 8 + .72) * 2.4) : 0; if (ha < 1 && !e.c && S.t - e.xm / 8 > -2.3) { const g = kep((S.t - e.xm / 8 + 2.3) / 1.1, .15, 1); R.bong = false; R.ma = ma + 5; R.thay = C.son; T.push().tr(ex, .03, 0).sc(1.05 * g, 1, 1.05 * g); R.put(M.dia); T.pop(); R.thay = C.vang; T.push().tr(ex, .045, 0).sc(.62 * g, 1, .62 * g); R.put(M.dia); T.pop(); R.thay = -1; R.bong = true; } if (ha > 0 || y < 7) { const vai = D.vaiMeo || [ex + 2, 5, -9]; if (e.tr === 6) V.luoi(R, ex, y, zz, D.mieng || vai, { ma, ty: 1.35, bep: b2 }); else V.vuot(R, ex, y, zz, 1, vai, { ma, bep: b2, mau: e.kieu % 2 ? C.cam : C.diep }); } break; }
          case 'L': V.lon(R, ex, ey, 0, { ma, pha: .25 + sin(now * 2) * .02, ty: .95 }); break;
          case '?': { const h = sin(now * 2.6) * .08; R.bong = false; T.reset().tr(ex, ey + .55 + h, -.25).ry(-CAM.yaw * .9).rz(now * .7).sc(.72 + sin(now * 4) * .04); R.thay = C.den; R.put(M.vang_sang); T.sc(.72, .72, 1.4); R.thay = C.diep; R.put(M.vang_sang); R.thay = -1; R.bong = true; R.ma = ma + 2; T.reset().tr(ex, ey + .55 + h, .05).ry(sin(now * 1.8) * .7); if (e.loai === 'non') { T.tr(0, -.14, 0).rx(.3).sc(1.35); R.put(M.non); } else if (e.loai === 'ot') { T.rz(.4).sc(1.05).tr(0, -.12, 0); R.put(M.ot); } else { T.sc(1.05); R.put(M.banhchung); } break; }
        }
        R.chop = 0;
      }
      // thóc
      R.nhan = 0; R.thay = -1; R.net = 1; for (const h of S.hat) { if (h.an || h.x > b || h.x < x - 9) continue; const n = h.n || (h.n = 1700 + Math.floor(h.x * 3) % 700); if (h.tp === undefined) { if (ndcx(h.x, h.y, 0) > 1.06) continue; h.tp = h.vang ? now : now - 1; } const k = min(1, (now - h.tp) * 5 + .1); R.ma = n; R.bong = h.y < 2; T.reset().tr(h.x, h.y + sin(now * 4 + h.x * 1.2) * .045, 0).ry(now * 2.4 + h.x * .7).rz(.32).sc(.47 * k); R.put(M.thoc); } R.bong = true;
      for (const q of S.trungRoi) if (!q.c) { R.ma = 2500; T.reset().tr(q.x, q.y + .2, 0).sc(q.to ? .82 : .5, (q.to ? .82 : .5) * 1.15, q.to ? .82 : .5); if (q.to) { T.sc(1.4); R.put(M.banhchung); } else R.put(M.trung); }
      // trùm
      veCao(); MOI.trum();
    }
    // cáo già: mỗi chiêu một dáng riêng để người chơi đọc được trước khi nó ra đòn
    const muiTen = (x, y, z, ty) => { R.bong = false; R.ma = 2590; T.reset().tr(x, y + abs(sin(now * 6)) * .45, z).ry(-CAM.yaw + sin(now * 3) * .5).sc(ty); R.put(M.muiten); R.bong = true; };
    const moDat = (x, ty) => { R.ma = 2580; for (let i = 0; i < 5; i++) { const a = i * 1.26 + now * 9, s = (.26 + .10 * sin(now * 17 + i * 2)) * ty; T.reset().tr(x + (i - 2) * .30 * ty, -.02, .12 * cos(i * 2.4)).rz(a * .1).sc(s * 1.5, s * (i === 2 ? 1.9 : 1.3), s * 1.6); R.thay = i % 2 ? C.dat2 : C.go; R.put(M.dongtu); } R.thay = -1; };
    function veCao() {
      const c = S.trum; if (!c || c.k !== 'cao' || c.tt === 'xong') return; const r = c.x - S.x, tt = c.tt; if (r < -13 || r > 24) return;
      const truoc = tt === 'quay' || tt === 'lao' || tt === 'choang' || tt === 'thua' || tt === 'nem' || tt === 'chui' || tt === 'troi' || tt === 'ho', nem = tt === 'thua' ? c.t : 0, thu = tt === 'lay' ? sin(min(1, c.t / .22) * PI / 2) : 0, gat = c.gat !== undefined ? S.t - c.gat : 9;
      let y = c.y, sx = 1, sy = 1, chom = 0, pha = S.t * (tt === 'lao' ? 2.6 : 1.9), lon = nem * 7, huong = tt === 'quay' ? PI * (u => u * u * (3 - 2 * u))(kep(c.t / .24, 0, 1)) : truoc ? PI : 0;
      if (tt === 'lay') { chom = -.20 * thu; y -= thu * .17; } else if (tt === 'vo') chom = kep(-(c.t - .49) * 1.1, -.5, .5); else if (tt === 'thua') y += nem * 9 - nem * nem * 12; else if (tt === 'choang') y += abs(sin(min(PI, c.t * 5))) * .8;
      else if (tt === 'rap') { const u = min(1, c.t / .2); sy = 1 - .34 * u; sx = 1 + .10 * u; pha = S.t * 1.9; chom = .10 * u + sin(now * 34) * .02; } else if (tt === 'luot') { sy = .58; sx = 1.28; chom = .04; pha = S.t * 3.2; }
      else if (tt === 'nem') { const u = S.t - (c.vung === undefined ? -9 : c.vung); chom = u < .18 ? -.5 * (1 - u / .18) : .22 * min(1, c.t / .3); y += u < .18 ? sin(u / .18 * PI) * .25 : 0; }
      else if (tt === 'chui') { chom = c.t < .4 ? -1.5 * kep(c.t / .3, 0, 1) : 0; } else if (tt === 'troi') { chom = c.t < .16 ? .9 : .62 + sin(c.t * 16) * .18; }
      else if (tt === 'ho') { const h = sin(now * 9); sy = .90 + h * .05; sx = 1.04 - h * .03; chom = -.16; pha = S.t * .8; }
      if (gat < .26 && tt !== 'choang') { huong += sin(gat / .26 * PI) * 2.6; }
      if (tt === 'chui' && c.t > .3) moDat(c.x, 1 + .3 * sin(now * 20)); if (tt === 'troi' && c.t < .85) moDat(c.x, 1.5); if (tt === 'chui' && c.t > .42) return;
      const troi = tt === 'troi' || tt === 'chui'; T.reset().tr(c.x, y, 0).sc(sx, sy, 1).tr(-c.x, -y, 0);
      V.cao(R, c.x + nem * 9, y - (troi ? .1 : 0), 0, { ma: 2520, t: now, pha, huong, chom, ngua: tt === 'ho' ? -.35 + sin(now * 9) * .08 : tt === 'troi' ? -.2 + sin(c.t * 22) * .25 : 0, choang: tt === 'choang' || tt === 'thua', lon, ty: 1.12, chop: (tt === 'choang' && c.t < .1) || (gat < .06) ? .9 : 0 });
      if (tt === 'nem' && c.n > 0) { R.ma = 2570; const u = min(1, c.t / .3); T.reset().tr(c.x - .75, 2.35 + sin(now * 20) * .03, 0).rz(-.3).sc(.80 * nay(u)); R.put(M.chum); }
      if (tt === 'ho') { muiTen(c.x - .5, 2.75, 0, 1.0); R.thay = C.nuoc2; for (let i = 0; i < 3; i++) { const u = (now * 1.6 + i / 3) % 1; R.ma = 2575 + i; T.reset().tr(c.x - .5 + (i - 1) * .3 - u * .3, 2.0 + u * .5 - u * u * .9, .3).sc(.09 * (1 - u * .5), .15, .09); R.put(M.dongtu); } R.thay = -1; }
    }
    // cú quét ngang của trùm vồ: Z sát đất, Y ngang đầu
    function veQuet(e, ex, ma) {
      if (e.an) return; const vai = D.vaiMeo || [ex + 2, 5, -9], coc = e.tr === 6, cao = e.k === 'Y', chop = e.gat && S.t - e.gat < .07 ? .8 : 0; R.chop = chop;
      R.bong = false; R.ma = ma + 5; R.thay = cao ? C.vang : e.tr === 1 ? C.diep : C.son; for (let i = 0; i < 3; i++) { T.reset().tr(ex - 1.3 - i * .85, .065, 0).sc(.36 - i * .08, 1, .8 - i * .16); R.put(M.dia); } R.thay = -1; R.bong = true; T.reset();
      if (!coc) V.quet(R, ex, cao ? 2.12 : .50, 0, cao ? 1.72 : .92, vai, { ma, lac: sin(now * 9 + e.xm) * .06, mau: e.kieu % 2 ? C.cam : C.diep });
      else if (!cao) V.luoi(R, ex, .06, 0, D.mieng || vai, { ma, ty: 1.25, ngang: 1 });
      else { R.ma = ma; T.reset().tr(ex, 2.14, 0).rz(sin(now * 9 + e.xm) * .05).rx(PI / 2).rz(PI / 2).sc(1.6, 1.55, .50); R.put(M.thuoc); p0[0] = ex; p0[1] = 3.1; p0[2] = -.1; p1[0] = ex; p1[1] = 5.6; p1[2] = -1; p2[0] = vai[0] + (ex - vai[0]) * .3; p2[1] = vai[1] + 2.4; p2[2] = vai[2] * .6; R.ma = ma + 1; R.curve(M.ong, p0, p1, p2, vai, .30, .95, 1, 0, 8, 0, 0, 1, C.cham, 1, 14, 1.6); }
      R.chop = 0;
    }
    // trùm rình phía sau cảnh: mèo già (đám cưới chuột) và thầy đồ cóc (rừng trúc). Lúc cúi đầu xuống đường thì đầu rời chỗ, cổ vươn theo
    function veTrum(nhan, sec) {
      const c = S.trum, coc = sec.tranh === 6, on = c && c.k === (coc ? 'coc' : 'meo'), muc = on ? (c.xong ? 0 : 1) : 0; D.meo = (D.meo || 0) + (muc - (D.meo || 0)) * min(1, D.dt * (muc ? 1.6 : 1.1)); if (D.meo < .015) { D.vaiMeo = D.mieng = null; return; }
      const k = D.meo, kk = CAM.k, bx = S.x + 7.5 + kk * 13.5 + sin(now * .4) * .8, by = -7 + k * (8.9 + kk * 1.6), bz = -12.5 - kk * 2.5, ty = 2.7 + kk * 1.0, dau = c && c.tDau !== undefined ? S.t - c.tDau : 9, xiu = !!(c && c.xong) || dau < 1.0; D.vaiMeo = [bx - 1.6, by + 1.4, bz + 2.2]; D.mieng = [bx, by + 1.25 * ty, bz + 1.1 * ty];
      let e = null; for (const q of S.vat) if (q.k === 'E' && q.x > S.x - 9 && q.x < S.x + 34 && !q.an && (!q.c || S.t - q.tC < .5)) { e = q; break; } // cái đầu đang ở trên đường
      let h = 0; if (e) { S.vitri(e); h = e.c ? kep(1 - (S.t - e.tC - .10) / .4, 0, 1) : e.ha; h = h * h * (3 - 2 * h); }
      R.nhan = nhan; const o = { t: now, ma: 2600, nhinX: -.07, nhinY: -.05, cui: .5 + sin(now * .9) * .15, san: c && !c.xong && sin(now * .7) > 0, xiu, nheo: 1, nx: -.25, khuat: h > .01 }; T.reset(); if (coc) V.thay(R, bx, by, bz, ty, o); else V.meo(R, bx, by, bz, ty, o);
      if (h > .01) {
        const s = ty + ((coc ? 1.12 : 1.22) - ty) * h, x0 = bx - .25 * ty, y0 = by + 1.62 * ty, z0 = bz + .35 * ty, rung = e.c && S.t - e.tC < .3 ? sin(now * 70) * .12 : 0, x1 = e.x + rung, y1 = coc ? .82 : .86, z1 = -.15, x = x0 + (x1 - x0) * h, y = y0 + (y1 - y0) * h + sin(PI * h) * 1.2, z = z0 + (z1 - z0) * h; if (h > .5) R.nhan = 0;
        p3[0] = bx; p3[1] = by + .7 * ty; p3[2] = bz; p0[0] = x + .1; p0[1] = y + .1 * s; p0[2] = z - .55 * s; p1[0] = x + (bx - x) * .1; p1[1] = y + 2.2 * h; p1[2] = z - 2.6; p2[0] = bx + (x - bx) * .25; p2[1] = by + 1.5 * ty; p2[2] = bz + 3.4 * h; R.ma = 2604; R.curve(M.ong, p0, p1, p2, p3, .56 * s, .74 * ty, 1, 0, 8, 0, 0, 1, coc ? C.cam : C.diep, 1, coc ? 7 : 13, 1.6);
        R.ma = 2606; R.chop = e.c && S.t - e.tC < .09 ? .9 : 0; T.reset().tr(x, y, z).ry(-.62 * h).rx(.16 * h).rz(sin(now * 2.2) * .05).sc(s * (1 + (e.c ? .10 : 0)), s * (1 - (e.c ? .16 * h : 0)), s); (coc ? V.thayDau : V.meoDau)(R, { xiu: xiu && !!e.c, nhinX: -.09, nhinY: .02 }); R.chop = 0; if (h > .9 && !e.c) muiTen(e.x, coc ? 2.75 : 2.85, 0, 1.15);
      }
      R.nhan = 0;
    }
    // rồng bay song song phía sau (tranh 4)
    function veRong(nhan, sec) {
      const vao = kep((S.x - sec.x0 - 40) / 60, 0, 1), ra = kep((sec.x1 - S.x - 10) / 40, 0, 1), k = min(vao, ra); if (k <= 0 || sec.tranh !== 3) return; const u = now * .55, kk = CAM.k, x = S.x + 5 + kk * 21 + (1 - k) * 34 + sin(u) * 2.4, y = 3.4 + kk * 5.5 + sin(u * 1.7) * .9 - (1 - k) * 6, z = -13 - kk * 4; R.nhan = nhan; T.reset(); V.rongDau(R, x, y, z, { t: now, ma: 2700, ty: 2.1 + kk * .5, ha: .35 + sin(now * 1.2) * .25, ngoc: 1, nghieng: cos(u * 1.7) * .16, huong: .12 });
      R.ma = 2701; const n = 9; const vt = (i, q) => { const s = i * 2.9; q[0] = x - 1.3 - s; q[1] = y - .15 + sin(u * 1.7 - i * .62) * (.5 + i * .16) - i * .26; q[2] = z - .2 - sin(u - i * .5) * .8 - i * .2; };
      const A = [0, 0, 0], B = [0, 0, 0], P = [0, 0, 0], N = [0, 0, 0]; for (let i = 0; i < n; i++) { vt(i - 1, P); vt(i, A); vt(i + 1, B); vt(i + 2, N); for (let j = 0; j < 3; j++) { p0[j] = A[j]; p3[j] = B[j]; p1[j] = A[j] + (B[j] - P[j]) / 6; p2[j] = B[j] - (N[j] - A[j]) / 6; } const r0 = 1.05 * (1 - i / n * .72), r1 = 1.05 * (1 - (i + 1) / n * .72); R.curve(M.ong, p0, p1, p2, p3, r0, r1, 1, 0, 3.4, 0, 0, 1, C.luc, 3, 1, 1.5); for (let g = 0; g < 2; g++) { const w = (g + .5) / 2, gx = A[0] + (B[0] - A[0]) * w, gy = A[1] + (B[1] - A[1]) * w, gz = A[2] + (B[2] - A[2]) * w; T.reset().tr(gx, gy + r0 * .86, gz).rz(Math.atan2(A[1] - B[1], A[0] - B[0])).sc(1.7 * (1 - i / n * .5)); R.put(M.rong_gai); } } R.nhan = 0;
    }

    // cá chép đủ năm lần vượt sóng thì hoá rồng: vọt khỏi mặt nước, lượn vòng sau lưng gà, lướt qua mặt trăng rồi bay sang bức tranh sau.
    // Đường bay tính theo KHUNG TRANH (gà chạy nhanh mấy rồng cũng không bị bỏ lại). Mỗi nút: [giây, dọc x, dọc y, ngang x, ngang y, xa thêm]
    const BAY = [[-.55, 1.02, -1.02, .62, -1.5, 9], [-.10, .86, -.62, .60, -.98, 8], [.32, .72, -.20, .52, -.38, 6.5], [.68, .18, .04, .22, -.06, 5.2], [1.02, -.42, .20, -.18, .06, 4.2], [1.36, -.66, .48, -.44, .40, 3], [1.70, -.34, .74, -.30, .72, 1.6], [2.06, .26, .80, .06, .72, .2], [2.46, .92, .72, .52, .50, -1], [2.90, 1.75, .80, 1.10, .62, -2], [3.4, 2.7, .95, 1.8, .8, -2.6]];
    function bay(u, o) { // điểm trong thế giới lúc u giây sau khi hoá rồng
      let i = 1; while (i < BAY.length - 3 && u > BAY[i + 1][0]) i++; const a = BAY[i - 1], b = BAY[i], c = BAY[i + 1], d = BAY[i + 2], t = kep((u - b[0]) / (c[0] - b[0]), -1, 1.6), t2 = t * t, t3 = t2 * t, kk = CAM.k;
      const cr = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3), x = cr(3) + (cr(1) - cr(3)) * kk, y = cr(4) + (cr(2) - cr(4)) * kk, xa = CAM.d + cr(5) * (.55 + .45 * kk), h = E.ty * xa, lx = (x + E.q.dx) * h * E.asp, ly = (y + E.q.dy) * h;
      for (let j = 0; j < 3; j++) o[j] = E.cam[j] + E.fwd[j] * xa + E.right[j] * lx + E.up[j] * ly; return o;
    }
    // khung toạ độ tại một điểm: t = hướng bay, n = phía có bờm, b = phía còn lại. Bờm luôn ở trên: lúc bay ngược về trái thì rồng lật mình, xoay phần sừng về phía người xem
    const bt = [0, 0, 0], bn = [0, 0, 0], bb = [0, 0, 0];
    function khungBay(P, N, u) {
      let l = 0; for (let j = 0; j < 3; j++) { bt[j] = N[j] - P[j]; l += bt[j] * bt[j]; } l = Math.sqrt(l) || 1; for (let j = 0; j < 3; j++) bt[j] /= l; const f = E.fwd;
      bn[0] = -(f[1] * bt[2] - f[2] * bt[1]); bn[1] = -(f[2] * bt[0] - f[0] * bt[2]); bn[2] = -(f[0] * bt[1] - f[1] * bt[0]); l = Math.hypot(bn[0], bn[1], bn[2]) || 1; for (let j = 0; j < 3; j++) bn[j] /= l;
      const e = kep((u - .75) / .85, 0, 1), g = PI * (1 - e * e * (3 - 2 * e)), cg = cos(g), sg = sin(g); for (let j = 0; j < 3; j++) bn[j] = bn[j] * cg - f[j] * sg; l = bn[0] * bt[0] + bn[1] * bt[1] + bn[2] * bt[2]; for (let j = 0; j < 3; j++) bn[j] -= bt[j] * l; l = Math.hypot(bn[0], bn[1], bn[2]) || 1; for (let j = 0; j < 3; j++) bn[j] /= l;
      bb[0] = bt[1] * bn[2] - bt[2] * bn[1]; bb[1] = bt[2] * bn[0] - bt[0] * bn[2]; bb[2] = bt[0] * bn[1] - bt[1] * bn[0];
    }
    function datKhung(A, s, len) { const m = T.reset().m; for (let j = 0; j < 3; j++) { m[j * 4] = bt[j] * s; m[j * 4 + 1] = bn[j] * s; m[j * 4 + 2] = bb[j] * s; m[j * 4 + 3] = A[j] + bn[j] * (len || 0); } }
    const hA = [0, 0, 0], hB = [0, 0, 0], hP = [0, 0, 0], hN = [0, 0, 0];
    function veHoaRong() {
      const tr = S.trum; if (tr && tr.k === 'ca' && tr.xong) D.rongBay = tr; const c = D.rongBay; D.dauRong = null; if (!c) return; const u = S.t - c.tXong; if (u > 5 || u < 0) { D.rongBay = null; return; }
      const n = 24, dq = .088, ty = 1.5, day = -1.15; R.nhan = 0; R.bong = false;
      bay(u, hA); if (u < 3.3) { bay(u - .03, hP); bay(u + .03, hN); khungBay(hP, hN, u); if (hA[1] > day - 1) { datKhung(hA, 1); V.rongDau(R, 0, 0, 0, { t: now, ma: 2720, ty, ha: .55 + sin(now * 6) * .3, ngoc: 1 }); } D.dauRong = [hA[0], hA[1], hA[2], u, bt[0], bt[1], bt[2]]; }
      R.ma = 2721; for (let i = 0; i < n; i++) {
        const q = u - .07 - i * dq; bay(q + dq, hP); bay(q, hA); bay(q - dq, hB); bay(q - dq * 2, hN); if ((hA[1] < day - .9 && hB[1] < day - .9) || q > 3.4) continue; for (let j = 0; j < 3; j++) { p0[j] = hA[j]; p3[j] = hB[j]; p1[j] = hA[j] + (hB[j] - hP[j]) / 6; p2[j] = hB[j] - (hN[j] - hA[j]) / 6; }
        const than = w => .74 * ty / 1.35 * (.80 + .32 * sin(PI * min(1, w * 1.5 + .12))) * (1 - w * w * w * .92), r0 = than(i / n), r1 = than((i + 1) / n); khungBay(hB, hA, q - dq * .5); R.curve(M.ong, p0, p1, p2, p3, r0, r1, 1, 0, 1, bb[0], bb[1], bb[2], C.luc, 3, 1, 1.5);
        for (let j = 0; j < 3; j++) { const lech = bn[j] * -.30; p0[j] += lech * r0; p1[j] += lech * r0; p2[j] += lech * r1; p3[j] += lech * r1; } R.curve(M.ong, p0, p1, p2, p3, r0 * .80, r1 * .80, 1, 0, 2, bb[0], bb[1], bb[2], C.den, 4, 8, 1); // bụng vàng có khía
        for (let j = 0; j < 3; j++) hA[j] = (hA[j] + hB[j]) / 2; datKhung(hA, 1.15 * ty / 1.35 * (1 - i / n * .55), r0 * .84); R.put(M.rong_gai);
        if (i === 4 || i === 13) for (const z of [1, -1]) { const w = sin(u * 9 + i + z) * .35; datKhung(hA, r0, 0); V.ong(R, [.1, -.5, z * .7, .3, -1.3, z * 1.5, .9 + w, -1.7, z * 1.7, 1.3 + w, -2.0, z * 1.5], .30, .20, C.luc, 40 + i, { ty: r0, net: 1.2, pat: 1, dai: 2 }); for (let v = 0; v < 3; v++) V.ong(R, [1.3 + w, -2.0, z * 1.5, 1.6 + w, -2.0, z * (1.3 + v * .22), 1.8 + w, -2.15, z * (1.2 + v * .34), 1.9 + w, -2.45, z * (1.15 + v * .4)], .13, .03, C.vang, 50 + v, { ty: r0, net: 1 }); R.ma = 2721; }
      }
      R.bong = true;
    }

    // ---------------------------------------------------------------- một khung hình
    D.ve = function (van, conGa, dt, gio, q) {
      S = van; ga = conGa; now = gio; D.dt = dt; MOI.dat(S, now); ma = 1000; D.mayQuay(dt, q);
      // tìm vết xé
      let k = 0; for (let i = 0; i < S.moc.length; i++) if (S.moc[i].x <= S.x) k = i; cat = null; let cur = secCua(k);
      for (let i = max(1, k); i < S.moc.length && i <= k + 1; i++) { const X = S.moc[i].x, y = D.cy; const p = E.chieu(R, X, y, 0), sl = .14, ngang = p[0] + (R.cssH * .5 - p[1]) * 0; if (p[2] > .5 && ngang > -R.cssH * sl - 60 && ngang < R.cssW + R.cssH * sl + 60) { const l = Math.hypot(1, sl), nx = 1 / l, ny = sl / l, yb = R.cssH - p[1]; cat = { x: X, a: secCua(i - 1), b: secCua(i), g: [nx, ny, nx * p[0] + ny * yb, R.tyLe] }; } else if (i === k && p[2] > .5 && ngang >= R.cssW) cur = secCua(i - 1); }
      const s0 = cat ? cat.a : cur, s1 = cat ? cat.b : cur; E.gate = cat ? cat.g : null; E.hang[0] = s0.hang; E.hang[1] = s1.hang; D.hang = S.x >= (cat ? cat.x : -1e9) ? s1.hang : s0.hang; D.tranhMau = D.hang;
      for (let i = 0; i < 8; i++) { E.troi[i] = TR[s0.tranh].troi[i]; E.troi[8 + i] = TR[s1.tranh].troi[i]; }
      const pr = CAM.k; for (const o of [0, 8]) { E.troi[o] = E.troi[o] * (1 - pr) + pr * .125; E.troi[o + 1] = E.troi[o + 1] * (1 + pr * .28); E.troi[o + 2] *= 1 - pr * .06; E.troi[o + 5] *= 1 + pr * .1; }
      if (q && q.troi) { const e = q.can * q.can * (3 - 2 * q.can); for (const o of [0, 8]) for (let i = 0; i < 3; i++) E.troi[o + i] += (q.troi[i] - E.troi[o + i]) * e; }
      const f = TR[(cat ? (S.x > cat.x ? s1 : s0) : cur).tranh].fog; for (let i = 0; i < 4; i++) E.fog[i] = f[i]; E.fog[0] += CAM.d - 12; E.fog[1] += CAM.d - 12;
      E.time = now; R.dau(); R.chop = 0; R.da = 0; R.net = 1; R.xa = 0; E.veTroi(R);
      if (cat) { veCanh(s0, s0.hang + 1); veCanh(s1, s1.hang + 1); } else veCanh(cur, 0);
      veNen(); veVat(); const coTrum = q => q.tranh === 1 || q.tranh === 6, m2 = cat ? (coTrum(cat.a) ? cat.a : cat.b) : cur; if (coTrum(m2)) veTrum(cat ? m2.hang + 1 : 0, m2); const m4 = cat ? (cat.a.tranh === 3 ? cat.a : cat.b) : cur; if (m4.tranh === 3) veRong(cat ? m4.hang + 1 : 0, m4); veHoaRong();
      // đèn: tối đa bốn chùm sáng gần gà
      E.den.fill(0); const toi = s1.tranh === 2 || s1.tranh === 4 || s0.tranh === 2 || s0.tranh === 4 || s0.tranh > 7 || s1.tranh > 7; if (toi) { E.den[0] = S.x + .4; E.den[1] = S.y + 1; E.den[2] = .3; E.den[3] = 2.6 + sin(now * 7) * .06; }
      R.nhan = 0; R.thay = -1; R.bong = true; return cat;
    };
    D.lamMoi = function () { D.nho.clear(); D.cy = 0; D.meo = 0; D.tMo = now; D.lac = 0; D.rinh = D.chom = 0; D.rongBay = D.dauRong = null; };
    D.moc = secCua; D.ndcx = ndcx; return D;
  };
})();
