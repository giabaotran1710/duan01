/* Gà năng động - sân khấu phần hai: rải cảnh cho Đèo tuyết, Núi lửa, Rừng đêm; vẽ quái và ba con trùm của ba bức đó.
 * G.sanMoi(K) nhận đồ nghề của gnd-san.js, trả về { rai: ba hàm rải cảnh, vat: vẽ một vật, trum: vẽ trùm }.
 * Trùm nào cũng có hai lớp báo đòn: dáng người, và dải đĩa trên mặt đường (đỏ = đòn sát đất phải nhảy, vàng = đòn ngang đầu phải chui).
 */
(function () {
  'use strict';
  const G = window.GND, T = G.T, C = G.C, V = G.ve, kep = G.kep, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, min = Math.min, max = Math.max;
  const em = u => { u = kep(u, 0, 1); return u * u * (3 - 2 * u); }, ong = (R, p, a, b, c, i, o) => V.ong(R, p, a, b, c, i, o);

  // ------------------------------------------------------------------ quái nhỏ
  V.canhcut = function (R, x, y, z, o) { const w = sin(o.pha * 2 * PI), b = o.bep || 0; R.ma = o.ma; T.push().tr(x, y, z).ry(o.huong === undefined ? PI : o.huong).tr(0, .3, 0).rz((o.lon || 0) + w * .05).tr(0, -.3, 0).rx(w * .10).sc(1.18 * (1 + b * .3), 1.18 * (1 - b * .65), 1.18 * (1 + b * .3)); R.put(R.ten.canhcut); for (const k of [1, -1]) { T.push().tr(.14, .36, k * .24).sc(1, 1, k).rx(-.25 - w * .35); R.put(R.ten.canhcut_canh); T.pop(); } T.pop(); };
  V.doi = function (R, x, y, z, o) { const w = sin(o.pha * 2 * PI), b = o.bep || 0; R.ma = o.ma; T.push().tr(x, y - w * .06, z).ry(o.huong === undefined ? PI : o.huong).rz((o.nghieng || 0) + (o.lon || 0)).sc(1.12 * (1 + b * .3), 1.12 * (1 - b * .6), 1.12); R.put(R.ten.doi); for (const k of [1, -1]) { T.push().tr(0, .06, k * .04).sc(1, 1, k).rx(-w * .85 - .20); R.put(R.ten.doi_canh); T.pop(); } T.pop(); };
  V.soi = function (R, x, y, z, o) {
    const p = o.pha * 2 * PI, s = sin(p), b = o.bep || 0; R.ma = o.ma; T.push().tr(x, y + max(0, s) * .07, z).ry(o.huong || 0).tr(0, .5, 0).rz((o.lon || 0) + s * .07).sc(1.02 * (1 + b * .3), 1.02 * (1 - b * .6), 1.02); T.push().tr(0, .06, 0).sc(.92); R.put(R.ten.soi_than); T.pop(); T.push().tr(.64, .22, 0).rz(-s * .09 - .08).sc(.98); R.put(R.ten.soi_dau); T.pop();
    ong(R, [-.56, .10, 0, -.86, .14 + s * .06, 0, -1.10, .30 - s * .08, 0, -1.40, .20 + s * .12, .02], .10, .13, C.chuot, 40, { kieu: 3, la: 1, pat: 13, dai: 8 });
    for (const [px, q] of [[.42, 0], [-.44, 2.7]]) for (const zz of [1, -1]) { const w = p + q + (zz > 0 ? 0 : .5), fx = px + sin(w) * .40, fy = -.50 + max(0, cos(w)) * .20; ong(R, [px, -.04, zz * .17, px + .03, -.20, zz * .19, fx - .10, fy + .20, zz * .19, fx, fy + .05, zz * .18], .125, .06, C.chuot, 42, { net: 1.1 }); R.thay = C.chuot2; T.push().tr(fx + .05, fy + .04, zz * .18).sc(.10, .05, .075); R.put(R.ten.dongtu); T.pop(); R.thay = -1; } T.pop();
  };
  V.rua = function (R, x, y, z, o) { const s = sin(o.pha * 2 * PI), ty = 1.08; R.ma = o.ma; T.push().tr(x, y, z).ry(o.huong === undefined ? PI : o.huong).tr(0, .2, 0).rz((o.lon || 0) + s * .03).tr(0, -.2, 0).sc(ty); if (!o.mai) { T.push().tr(0, .02 + s * .012, 0); R.put(R.ten.rua_than); T.pop(); for (const [px, k] of [[.32, 1], [-.32, -1]]) for (const zz of [1, -1]) { T.push().tr(px + k * zz * s * .10, 0, zz * .34); R.put(R.ten.rua_chan); T.pop(); } } T.tr(0, o.mai ? .06 : .16, 0); if (o.mai) T.ry(o.mai); R.put(R.ten.rua_mai); T.pop(); };

  G.sanMoi = function (K) {
    const { R, D, CAM, dd, caoNha, troiMay, muiTen, moDat } = K, M = R.ten; let now = 0, S = null;
    // đĩa báo trên mặt đường
    const dia = (x, r, mau, y, dai) => { R.thay = mau; T.reset().tr(x, y || .06, 0).sc(r, 1, dai || r); R.put(M.dia); R.thay = -1; T.reset(); };
    // dải báo hướng đòn: từ trùm tới chân gà, đỏ là sát đất, vàng là ngang đầu; các đĩa chạy dồn về phía gà
    const daiBao = (x0, x1, mau, k) => { R.bong = false; R.ma = 2592; const n = 6; for (let i = 0; i < n; i++) { const u = (i + (now * 3.2) % 1) / n, r = (.20 + .24 * (1 - u)) * k; dia(x0 + (x1 - x0) * u, r * 1.2, mau, .062 + i * .001, r * 2.4); } R.bong = true; };

    // ---------------------------------------------------------------- một vật. Trả về true nếu đã vẽ
    function vat(e, ex, ey, ma, lon, bep, tu) {
      const tau = S.t - e.xm / G.PH.V;
      switch (e.k) {
        case 'B': V.canhcut(R, ex, ey, 0, { ma, pha: now * 1.6 + e.kieu * .2, lon, bep }); if (!e.c) { R.bong = false; R.thay = C.diep; for (let i = 0; i < 3; i++) { const u = (now * 2.4 + i / 3) % 1; R.ma = ma + 2 + i; T.reset().tr(ex + .7 + u * .9, .08 + u * .34, (i - 1) * .22).sc(.13 * (1 - u) + .03); R.put(M.dongtu); } R.thay = -1; R.bong = true; } return true; // bụi tuyết bắn sau đuôi
        case 'W': { const w = sin(now * 3 + e.xm), nem = max(0, sin(now * 2.2 + e.xm)); R.ma = ma; T.tr(ex, ey, 0).ry(PI).tr(0, .5, 0).rz(lon + w * .03).tr(0, -.5, 0).sc(1 + bep * .3, 1 - bep * .6, 1 + bep * .3); R.put(M.nguoituyet); for (const k of [1, -1]) { const h = k > 0 ? .90 + nem * .34 : .62; ong(R, [.02, .66, k * .26, .10, .74, k * .46, .22, h - .08, k * .62, .30, h, k * .70], .034, .022, C.go2, 30, {}); ong(R, [.25, h - .06, k * .65, .32, h, k * .62, .38, h + .02, k * .58, .42, h + .06, k * .55], .020, .012, C.go2, 31, {}); } return true; }
        case 'y': R.ma = ma; T.tr(ex, ey + 1.31, 0).rz(now * 7 + e.xm + lon).sc(.80 * (1 - bep * .3)); R.put(M.bongtuyet); return true;
        case 'i': { if (!e.c && ey < 3.5) { R.bong = false; R.ma = ma + 5; const g = kep((tau + 1.7) / 1.0, .25, 1); if (ey > .06) dia(ex, .52 * g, C.son); R.bong = true; } R.ma = ma + 1; if (tau < .9 && !e.c || ey > 1) { T.reset(); ong(R, [ex, 4.86, -.05, ex + .25, 5.05, -1.3, ex + .2, 4.6, -2.7, ex + .1, -.4, -3.5], .085, .17, C.go2, 30, { pat: 8, dai: 5 }); T.reset().tr(ex, 4.88, -.1).sc(.52, .55, .8); R.put(M.duntuyet); T.reset(); } R.ma = ma; const run = !e.c && ey > 3.4 && tau > -1.25 ? sin(now * 60) * .035 : 0; T.tr(ex + run, ey, 0).tr(0, .6, 0).rz(lon * .5).tr(0, -.6, 0); R.put(M.nhubang); return true; }
        case 'b': if (e.tr === 3) V.qua(R, ex, ey + .38, 0, { ma, pha: now * 2.6, lon, ty: .95 }); else V.doi(R, ex, ey + .38, 0, { ma, pha: now * (ey > .8 ? 1.4 : 4.2) + e.kieu * .3, lon, bep, nghieng: e.c ? 0 : kep(tau * 1.1, -.6, .7) }); return true;
        case 's': V.soi(R, ex, ey, 0, { ma, pha: now * 2.7 + e.kieu * .2, lon: -lon, bep }); return true;
        case 't': if (e.c && e.cach === 'dap') return true; V.rua(R, ex, ey, 0, { ma, pha: now * 1.3 + e.kieu * .2, lon }); return true;
        case 'm': V.rua(R, ex, ey, 0, { ma, pha: 0, lon, mai: now * 22 }); if (!e.c) { R.bong = false; R.thay = C.nuoc2; for (let i = 0; i < 3; i++) { const u = (now * 4 + i / 3) % 1; R.ma = ma + 2 + i; T.reset().tr(ex - .5 - u * .8, .06 + u * .3, (i - 1) * .2).sc(.10 * (1 - u) + .02); R.put(M.dongtu); } R.thay = -1; R.bong = true; } return true;
        case 'P': { // cột lửa: miệng phun nằm sẵn trên đường, sôi lên rồi phụt
          const h = e.ha || 0, soi = h > 0 ? 1 : kep((tau + 2.6) / 1.4, .25, 1); R.bong = false; R.ma = ma + 5; dia(ex, .74 * soi, C.nuoc, .055); R.ma = ma + 6; dia(ex, .44 * soi, C.nuoc2, .066); R.bong = true; for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .3; R.ma = ma + 7; R.thay = C.da2; T.reset().tr(ex + cos(a) * .62, -.02, sin(a) * .62).ry(a * 2).sc(.22, .20 + (i % 3) * .05, .22); R.put(M.dongtu); } R.thay = -1;
          if (h <= 0) { for (let i = 0; i < 3; i++) { const u = (now * 1.8 + i / 3) % 1; R.ma = ma; T.reset().tr(ex + (i - 1) * .22, .04 + u * .5 * soi, .1 * i - .1).sc(.26 * soi * (1 - u * .6)); R.put(M.bongbong); } return true; }
          const g = 1 + sin(now * 31) * .05; R.ma = ma; T.reset().tr(ex, 0, 0).ry(now * 9).sc(1.15 * g, 2.55 * h, 1.15 * g); R.put(M.cotlua); T.reset().tr(ex, 2.50 * h, 0).sc(1.05 * g, .72, 1.05 * g); R.put(M.bongbong); for (let i = 0; i < 4; i++) { const u = (now * 2.2 + i / 4) % 1, a = i * 1.7 + now; R.ma = ma + 1; T.reset().tr(ex + cos(a) * u * 1.1, 2.5 * h + u * 1.0 - u * u * 1.7, sin(a) * u * .8).sc(.24 * (1 - u * .7)); R.put(M.bongbong); } return true;
        }
        case 'z': { R.ma = ma; const n = sin(now * 14) * .05; T.tr(ex, -.06, 0).ry(PI).sc(1.0, .92 + n, 1.12); R.put(M.songdat); R.bong = false; dia(ex - 1.1, .30, C.son, .065, .9); dia(ex - 1.75, .22, C.son, .064, .7); R.bong = true; return true; }
        case 'f': { const cam = ey <= .02; if (!cam) { R.bong = false; R.ma = ma + 5; dia(e.xm, .34 * kep(1.3 - ey / 14, .3, 1), C.son); R.bong = true; } const u = tau + .60; R.ma = ma; T.tr(ex, ey - .06, 0).rz(cam ? -.22 + sin(now * 60) * .12 * max(0, 1 - u * 4) : -.42).ry(-.5 + e.kieu * .2).sc(1.12); R.put(M.longcu); return true; }
        case 'u': { // khúc rết trồi lên khỏi đường rồi lặn
          const h = tau < -1.15 ? 0 : tau < .5 ? em((tau + 1.15) / .35) : 1 - em((tau - .5) / .4); R.ma = ma + 6; if (h < 1) moDat(ex, .8); if (h <= 0) return true;
          const y = -1.0 + h * 1.0; for (let i = 0; i < 3; i++) { const a = (i - 1) * .82; R.ma = ma + i; T.reset().tr(ex + sin(a) * .62, y + cos(a) * .62 - .16, 0).rz(-a + PI).ry(0).rz(PI).sc(.86); R.put(M.ret_khuc); } if (e.cuoi) { R.ma = ma + 4; R.thay = C.vang; T.reset().tr(ex + .95, y + .15, 0).rz(-1.1).sc(.13, .55, .13); R.put(M.longdo); R.thay = -1; } return true;
        }
      } return false;
    }
    // tuyết lăn, cầu lửa bay: cùng luật với chum cáo ném (N thấp, J cao)
    function nem(e, ex, ey, ma) { if (e.tr !== 7 && e.tr !== 8) return false; const y = ey + (e.k === 'N' ? .46 : 1.42); R.ma = ma; if (e.tr === 7) { T.tr(ex, y, 0).rz(now * 8 + e.xm).sc(1.08); R.put(M.bongtuyet); } else { T.tr(ex, y, 0).rz(now * 9 + e.xm).sc(.88 + sin(now * 40) * .04); R.put(M.caulua); T.reset().tr(ex + .28, y, 0).sc(.95); R.put(M.nguon_lua); } if (!e.c) { R.bong = false; const mau = e.k === 'N' ? C.son : C.vang; R.ma = ma + 5; for (let i = 0; i < 2; i++) dia(ex - .9 - i * .7, .26 - i * .07, mau, .063, .7 - i * .18); R.bong = true; } return true; }

    // ================================================================ TRÙM
    const sao = (x, y, ty) => { for (let i = 0; i < 4; i++) { const w = now * 6 + i * PI / 2; R.ma = 2585; T.reset().tr(x + cos(w) * .62 * ty, y, sin(w) * .62 * ty).ry(-CAM.yaw).sc(.34 * ty); R.put(M.sao); } };
    const moHoi = (x, y) => { R.thay = C.nuoc2; if (S.tranh === 8) R.thay = C.diep; for (let i = 0; i < 3; i++) { const u = (now * 1.6 + i / 3) % 1; R.ma = 2575 + i; T.reset().tr(x + (i - 1) * .4 - u * .3, y + u * .6 - u * u, .4).sc(.10 * (1 - u * .5), .17, .10); R.put(M.dongtu); } R.thay = -1; };
    const mieng = ha => ha; void mieng;

    // ---- Cú chúa. canh: độ xoè -1 cụp .. 1 giơ cao; ngua: ngửa người (+) chúi xuống (-); mong: chân vươn ra trước 0..1
    V.cu = function (Q, x, y, z, o) {
      const ty = o.ty || 1, m = o.mong || 0; R.ma = o.ma; R.chop = o.chop || 0; T.push().tr(x, y, z).ry(o.huong || 0).rz((o.ngua || 0) + (o.lon || 0)).sc(ty * (o.sx || 1), ty * (o.sy || 1), ty * (o.sx || 1)); R.put(M.cu_than);
      T.push().tr(.24, .98, 0).rz(-(o.ngua || 0) * .75 + (o.dau || 0)).rx(o.xoay || 0); R.put(M.cu_dau); for (const k of [1, -1]) { T.push().tr(.555, .055, k * .27).ry(PI / 2 - k * .42); if (o.choang) { T.push().tr(0, 0, .10).sc(.17); R.put(M.ga_matX); T.pop(); } else { R.thay = o.do ? C.son : C.vang; T.push().sc(.225, .225 * (o.nheo || 1), .13); R.put(M.dongtu); T.pop(); R.thay = -1; T.push().tr(.02 * k, -.01, .10).sc(.095, .125 * (o.nheo || 1), .06); R.put(M.dongtu); T.pop(); } T.pop(); } T.pop();
      for (const k of [1, -1]) { T.push().tr(-.10, .42, k * .46).sc(1, 1, k).rx(-(o.canh || 0) * 1.05).ry(o.quat || 0); R.put(M.cu_canh); T.pop(); }
      for (const k of [1, -1]) { T.push().tr(.02 + m * .40, -.86 + m * .20, k * .30).rz(m * 1.15).sc(1.15); R.put(M.cu_mong); T.pop(); } T.pop(); R.chop = 0;
    };
    function veCu(c, x) {
      const t = c.t, tt = c.tt, o = { ma: 2520, huong: PI, canh: sin(now * 9) * .75, ngua: .05, ty: 1.0, do: 1 }, ha = 2.0, cy = c.y > ha ? ha + (c.y - ha) * (.34 + .46 * CAM.k) : c.y; let y = cy + 1.05, dx = 0; // màn ngang thấp: ép độ cao lúc lượn cho cú không ra khỏi khung, gần mặt đường thì vẽ đúng chỗ
      const gat = c.gat !== undefined ? S.t - c.gat : 9;
      if (tt === 'vao') { o.huong = 0; o.canh = sin(now * 7) * .5 + .1; o.ngua = -.12; } else if (tt === 'ngam') { o.ngua = .10; o.xoay = sin(now * 3) * .22; }
      else if (tt === 'bo0') { const u = min(1, t / .3); o.canh = .95 * u; o.ngua = .55 * u; o.mong = u; o.nheo = .62; y += sin(now * 40) * .03; daiBao(x, S.x, C.son, u); }
      else if (tt === 'bo') { o.canh = .72; o.ngua = c.r > 0 ? -.30 : .15; o.mong = 1; o.nheo = .62; o.ty = .92; y = cy + .98; o.dau = .1; }
      else if (tt === 'sa0') { const u = min(1, t / .3); o.canh = -.10 + sin(now * 26) * .06; o.ngua = -1.05 * u; o.dau = .30 * u; o.nheo = .62; y = c.y + 1.0 + sin(now * 40) * .02; daiBao(x, S.x, C.vang, u); }
      else if (tt === 'sa') { o.canh = .04; o.ngua = -1.12; o.dau = .35; o.nheo = .62; y = c.y + .95; }
      else if (tt === 'vong') { o.huong = PI * em((t - .34) / .28); o.canh = sin(now * 15) * .9; o.ngua = .2; } else if (tt === 'vongsau') { o.huong = PI + PI * em((t - .4) / .3); o.canh = sin(now * 13) * .9; o.ngua = -.1; }
      else if (tt === 'sau0') { const u = min(1, t / .25); o.huong = 0; o.canh = .85 * u; o.ngua = .45 * u; o.mong = u; o.nheo = .62; daiBao(x, S.x + 1, C.son, u); muiTen(S.x - 1.9, 2.3, 0, .01); }
      else if (tt === 'sau') { o.huong = 0; o.canh = .66; o.ngua = -.25; o.mong = 1; o.nheo = .62; o.ty = .92; y = c.y + .98; }
      else if (tt === 'long0') { const u = min(1, t / .3); o.canh = -.75 * u; o.quat = -1.0 * u; o.ngua = .22 * u; o.sx = 1 + .10 * u; o.nheo = .7; } else if (tt === 'long') { o.canh = .95; o.quat = .5; o.ngua = -.15; }
      else if (tt === 'sup') { y = c.y / Math.max(.1, c.y0) * (2.0 + (c.y0 - 2.0) * (.34 + .46 * CAM.k)) + 1.05; o.lon = sin(t * 26) * .25; o.canh = -.3 + sin(now * 30) * .3; }
      else if (tt === 'ho') { const h = sin(now * 9); o.sy = .60 + h * .025; o.sx = 1.10; o.canh = -.62 + h * .05; o.dau = -.32; o.nheo = .5; o.do = 0; y = .58; }
      else if (tt === 'choang') { o.choang = 1; o.canh = sin(now * 22) * .5; o.lon = sin(t * 16) * .3; y = 1.0 + abs(sin(min(PI, t * 5))) * 1.1; } else if (tt === 'thua') { o.choang = 1; o.lon = t * 7; dx = t * 9; y = 1.2 + t * 10 - t * t * 11; o.canh = .8; } else if (tt === 'bo_di') { y += t * 7; dx = t * 10; o.huong = 0; }
      if (gat < .26 && tt !== 'choang') o.lon = (o.lon || 0) + sin(gat / .26 * PI) * .5; if (tt === 'choang' && t < .1 || gat < .06) o.chop = .9; if (y > 14) return;
      T.reset(); V.cu(R, x + dx, y, 0, o); if (tt === 'choang') sao(x, y + 1.9, 1); if (tt === 'ho') { muiTen(x, 2.55, 0, 1.05); moHoi(x - .4, 1.7); }
    }

    // ---- Gấu trắng. tay: [góc tay phải, góc tay trái] 0 buông, 1 giơ cao; ngoi: 0 đứng .. 1 gục
    V.gau = function (Q, x, y, z, o) {
      const ty = o.ty || 1, tho = sin(now * 3) * .012, tay = o.tay || [0, 0], s = o.buoc || 0; R.ma = o.ma; R.chop = o.chop || 0; T.push().tr(x, y, z).ry(o.huong || 0).rz(o.lon || 0).sc(ty * (o.sx || 1), ty * (o.sy || 1), ty * (o.sx || 1));
      for (const k of [1, -1]) { ong(R, [-.05, .75, k * .36, .02, .5, k * .42, .06 + k * s * .1, .3, k * .42, .10 + k * s * .14, .14 + max(0, k * s) * .16, k * .40], .36, .27, C.diep, 20, { pat: 13, dai: 7, net: 1.4 }); T.push().tr(.18 + k * s * .14, .15 + max(0, k * s) * .16, k * .40).sc(1.08, .72, 1.08); R.put(M.gau_tay); T.pop(); }
      T.push().tr(-.02, 1.42 + tho, 0).rz((o.ngua || 0)); R.put(M.gau_than); T.push().tr(.34, 1.10, 0).rz(-(o.ngua || 0) * .8 + (o.dau || 0)); R.put(M.gau_dau); if (o.ha) { T.push().tr(-.02, -.02 - o.ha * .06, 0).rz(-o.ha * .16); R.put(M.gau_mieng); T.pop(); } if (o.choang) for (const k of [1, -1]) { T.push().tr(.50, .15, k * .28).ry(PI / 2 - k * .5).sc(.13); R.put(M.ga_matX); T.pop(); } T.pop();
      for (const k of [1, -1]) { const q = tay[k > 0 ? 0 : 1], g = -1.25 + q * 2.6, L = 1.06, hx = .10 + cos(g) * L * .9 + .08, hy = .52 + sin(g) * L, hz = k * (.74 + .10 * (1 - abs(q - .5))); ong(R, [.02, .52, k * .56, .10 + cos(g) * L * .35 + .05, .52 + sin(g) * L * .30, k * .84, .10 + cos(g) * L * .62 + .10, .52 + sin(g) * L * .65, k * .84, hx, hy, hz], .30, .22, C.diep, 24, { pat: 13, dai: 7, net: 1.5 }); T.push().tr(hx, hy, hz).rz(g + .25).sc(1.12); R.put(M.gau_tay); T.pop(); if (o.cam && k > 0) { T.push().tr(hx + .12, hy + .30, hz * .5).rz(now * 2).sc(1.15); R.put(M.bongtuyet); T.pop(); } }
      T.pop(); T.pop(); R.chop = 0;
    };
    function veGau(c, x) {
      const t = c.t, tt = c.tt, o = { ma: 2520, huong: PI, tay: [.12, .12], ngua: sin(now * 3) * .03, ty: 1.02 }; let y = c.y, dx = 0; const gat = c.gat !== undefined ? S.t - c.gat : 9, tron = tt === 'lan' || tt === 'lan1' || tt === 'lan2' || tt === 'ra';
      if (tt === 'lan0') { const u = min(1, t / .45); o.sy = 1 - .34 * u; o.sx = 1 + .12 * u; o.tay = [.45, .45]; o.ngua = -.25 * u; dx = sin(now * 46) * .05 * u; o.ha = .6; daiBao(x, S.x, C.son, u); if (t > .3) moDat(x + .8, 1); }
      if (tron) { const q = tt === 'lan1' ? -now * 24 : tt === 'lan2' ? -x * 1.02 : -x * 1.02 * (tt === 'ra' ? -1 : 1), yy = y + .86; R.ma = 2524; if (tt === 'lan1') { daiBao(x, S.x + 1, C.son, min(1, t / .25)); moDat(x - .6, 1.1); } T.reset().tr(x, yy, 0).rz(q).sc(.95); R.put(M.gau_bong); if (tt !== 'ra') { R.thay = C.diep; for (let i = 0; i < 4; i++) { const u = (now * 3 + i / 4) % 1, h = tt === 'lan' ? 1 : -1; R.ma = 2526 + i; T.reset().tr(x + h * (.8 + u * 1.2), .1 + u * .7 - u * u * .5, (i - 1.5) * .35).sc(.24 * (1 - u) + .04); R.put(M.dongtu); } R.thay = -1; } return; }
      if (tt === 'vao') { o.tay = [.9, .9]; o.ha = 1; } else if (tt === 'dung') { o.buoc = sin(now * 8) * .8; o.ha = max(0, sin(now * 5)) * .4; }
      else if (tt === 'dam0') { const u = em(t / .3); o.tay = [.12 + .95 * u, .12 + .95 * u]; o.ngua = .20 * u; o.ha = u; daiBao(x, S.x, C.son, u); } else if (tt === 'dam') { const u = kep(t / .34, 0, 1); o.tay = [1.05 - em((u - .55) / .4) * 1.1, 1.05 - em((u - .55) / .4) * 1.1]; o.ngua = .20 - .55 * em((u - .5) / .4); o.ha = 1; daiBao(x, S.x, C.son, 1); }
      else if (tt === 'bang0') { const u = em(t / .3); o.tay = [1.15 * u, .12]; o.dau = .45 * u; o.ngua = .12 * u; o.ha = u; } else if (tt === 'bang') { o.tay = [1.15 + sin(now * 40) * .06, 1.15]; o.dau = .5; o.ha = 1; }
      else if (tt === 'nem0') { const u = em(t / .25); o.tay = [1.15 * u, .3]; o.ngua = .16 * u; o.cam = t > .1; } else if (tt === 'nem') { const v = S.t - (c.vung === undefined ? -9 : c.vung); o.tay = [v < .16 ? .35 : .35 + .85 * em((v - .16) / .2), .3]; o.ngua = v < .16 ? -.22 : .16; o.cam = c.n > 0 && v > .2; }
      else if (tt === 'met') { const u = t / .3; o.sy = 1 - .3 * u; o.lon = sin(t * 30) * .06; } else if (tt === 'ho') { const h = sin(now * 9); o.sy = .50 + h * .02; o.sx = 1.12; o.tay = [-.12, -.12]; o.dau = -.30 + h * .05; o.ngua = -.10; o.ha = .8 + h * .2; }
      else if (tt === 'choang') { o.choang = 1; o.lon = sin(t * 14) * .22; o.tay = [.8, .8]; y += abs(sin(min(PI, t * 5))) * .7; } else if (tt === 'thua') { o.choang = 1; o.lon = -t * 6; dx = t * 8; y += t * 9 - t * t * 11; o.tay = [.9, .9]; } else if (tt === 'bo_di') dx = t * 12;
      if (gat < .26 && tt !== 'choang') o.ngua += sin(gat / .26 * PI) * .3; if (tt === 'choang' && t < .1 || gat < .06) o.chop = .9;
      T.reset(); V.gau(R, x + dx, y, 0, o); if (tt === 'choang') sao(x, y + 3.1, 1.1); if (tt === 'ho') { muiTen(x, 2.35, 0, 1.1); moHoi(x - .7, 1.6); }
    }

    // ---- Rết lửa: đầu + chuỗi khúc thân bám theo một đường cong. ds: danh sách điểm [x, y] từ cổ trở về sau
    const dau = (x, y, g, o) => { R.ma = 2530; R.chop = o.chop || 0; T.reset().tr(x, y, 0).ry(o.huong === undefined ? PI : o.huong).rz(g).sc(1.22 * (o.sx || 1), 1.22 * (o.sy || 1), 1.22 * (o.sx || 1)); R.put(M.ret_dau); if (o.lua) { T.push().tr(1.05, -.22, 0).sc(.34 + o.lua * .42 + sin(now * 40) * .04).rz(now * 9); R.put(M.caulua); T.pop(); } if (o.choang) for (const k of [1, -1]) { T.push().tr(.62, .20, k * .46).ry(PI / 2 - k * .8).sc(.16); R.put(M.ga_matX); T.pop(); } R.chop = 0; };
    const than = (ds, o) => { for (let i = 0; i < ds.length; i++) { const [x, y, g] = ds[i]; if (y < -1.1) continue; const s = 1.18 * (1 - i / ds.length * .30), w = sin(now * 12 - i * .9) * .10; R.ma = 2532 + i; T.reset().tr(x, y, 0).rz(g).rx(w).sc(s); R.put(M.ret_khuc); } void o; };
    // đường cong bậc ba qua bốn điểm, chia đều n khúc
    const cong3 = (a, b, c, d, n) => { const o = []; for (let i = 0; i < n; i++) { const u = (i + .6) / n, v = 1 - u, f = j => v * v * v * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * c[j] + u * u * u * d[j], h = j => 3 * v * v * (b[j] - a[j]) + 6 * v * u * (c[j] - b[j]) + 3 * u * u * (d[j] - c[j]); o.push([f(0), f(1), Math.atan2(h(1), h(0)) + PI]); } return o; };
    function veRet(c, x) {
      const t = c.t, tt = c.tt, gat = c.gat !== undefined ? S.t - c.gat : 9, o = {}; if (tt === 'luon' || tt === 'luon0' && t > .3) { moDat(S.x + 11 - min(1, t) * 1.5, 1.4); return; }
      if (tt === 'choang' && t < .1 || gat < .06) o.chop = .9;
      if (tt === 'vat') { // vắt qua đầu gà: từng khúc đi lại đúng đường cái đầu vừa đi
        const f = q => { const u = kep(q / 1.9 * 2.1, 0, 1.25); return [S.x - G.PH.V * (t - q) + 11 - 19 * u, u < 1 ? 4.3 * Math.pow(max(0, sin(PI * u)), .62) - (u > .97 ? 0 : 0) : -2.5 * (u - 1) * 6]; }, ds = []; for (let i = 0; i < 15; i++) { const q = t - .02 - i * .052; if (q < 0) { ds.push([S.x - G.PH.V * t + 11 + .2, 4.3 * 0 + q * 14, PI / 2 + PI]); continue; } const a = f(q), b = f(q + .02); ds.push([a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) ]); } than(ds, o); const a = f(t), b = f(t + .02); if (a[1] > -1.4) dau(a[0], a[1], -Math.atan2(b[1] - a[1], -(b[0] - a[0])) * -1, o); if (t < .5) moDat(S.x - G.PH.V * t + 11, 1.4); return;
      }
      let hx = x - .2, hy = 2.05 + c.y + sin(now * 4) * .12, g = -.12 + sin(now * 4 + 1) * .06, dat = x + 1.5; const nho = c.y < -.05;
      if (tt === 'vat0') { const u = em(t / .4); hy -= .9 * u; hx += .8 * u; g += .55 * u; o.sy = 1 - .08 * u; daiBao(x, S.x, C.vang, u); hx += sin(now * 44) * .03; } else if (tt === 'luon0') { hy -= t * 6; g = -1.2; } else if (tt === 'phun0') { const u = em(t / .35); hx += .55 * u; hy += .25 * u; g += .35 * u; o.lua = u * .7; }
      else if (tt === 'phun') { const v = S.t - (c.vung === undefined ? -9 : c.vung); hx += v < .16 ? -.55 * (1 - v / .16) : .3; g += v < .16 ? -.1 : .2; o.lua = c.n > 0 ? kep((v - .1) / .3, 0, .8) : 0; }
      else if (tt === 'cot0') { const u = em(t / .35); hy += 1.1 * u; g += .5 * u; hx += .4 * u; for (let i = 0; i < 1; i++) daiBao(S.x + 9.5, S.x + 11.5, C.nuoc, u * .01); } else if (tt === 'cot') { const u = kep(t / .14, 0, 1), v = em((t - .25) / .25); hy += 1.1 - 2.3 * u + 1.2 * v; g = -.5 * u + .4 * v; if (t < .3) moDat(x - .4, 1.5); }
      else if (tt === 'can') { const u = kep((t - .12) / .24, 0, 1); hy = 2.05 + (.8 - 2.3 * u) + c.y * .3; g = .3 - .75 * u; hx -= u * .35; } else if (tt === 'ho') { const h = sin(now * 9); hy = .58 + h * .03; g = -.34; hx = x + .1; o.sy = .94; o.choang = 0; dat = x + 2.9; moDat(x - 1.0, 1.0); }
      else if (tt === 'choang') { o.choang = 1; hy = 1.2 + abs(sin(min(PI, t * 5))) * 1.2; hx += sin(t * 22) * .25; g = sin(t * 16) * .3; } else if (tt === 'thua') { o.choang = 1; hy = 1.6 + t * 6 - t * t * 11; g = t * 3; hx += t * 5; dat += t * 4; } else if (tt === 'bo_di') hy -= t * 5;
      if (gat < .26 && tt !== 'choang') g += sin(gat / .26 * PI) * .4;
      const day = tt === 'ho' ? cong3([hx + .55, hy + .05], [hx + 1.3, 2.4], [dat - .1, 2.1], [dat, -1], 8) : cong3([hx + .55, hy - .12], [hx + 1.7, hy + .15], [dat + .4, 1.0], [dat - .15, -1.2], 7); than(day, o); if (hy > -.9) dau(hx, hy, g, o);
      if (nho || tt === 'vao' || tt === 'trom') moDat(dat - .2, 1.6); else { R.bong = false; R.ma = 2590; dia(dat - .1, 1.05, C.nuoc, .05); R.ma = 2591; dia(dat - .1, .82, C.nuoc2, .058); R.bong = true; }
      if (tt === 'choang') sao(hx, hy + 1.2, 1.1); if (tt === 'ho') { muiTen(x - .05, 2.45, 0, 1.1); moHoi(x - .6, 1.4); }
    }
    function trum() { const c = S.trum; if (!c || !TRUM[c.k] || c.tt === 'xong') return; const r = c.x - S.x; if (r < -13 || r > 26) return; R.nhan = 0; R.xa = 0; R.net = 1; R.thay = -1; R.bong = true; TRUM[c.k](c, c.x); R.thay = -1; R.bong = true; R.chop = 0; }
    const TRUM = { cu: veCu, gau: veGau, ret: veRet };

    // ================================================================ CẢNH HAI BÊN ĐƯỜNG
    const doi = (l, X, rn, mA, mB, cao) => { for (let i = 0; i < 2; i++) dd(l, 'doi', X + rn() * 16, -1, -48 - rn() * 10, 1, { sx: 13 + rn() * 7, sy: (5 + rn() * 4) * (cao || 1), sz: 8, pop: 0, thay: rn() < .5 ? mA : mB }); };
    const thap = (l, X, rn, n, m, s0) => { for (let i = 0; i < n; i++) dd(l, m[Math.floor(rn() * m.length)], X + rn() * 16, -.05, -2.75 - rn() * 1.5, (s0 || .8) * (.8 + rn() * .5), { pop: .25, ry: rn() * 6 }); };
    // cú mèo nhỏ đậu cành nhìn theo, đom đóm lập loè, cánh cụt con đứng ngó, bong bóng dung nham, chim lửa
    const domDom = (l, x, y, z, n) => dd(l, '', x, y, z, 1, { r: 3, pop: 0, f: d => { R.bong = false; R.net = 0; for (let i = 0; i < n; i++) { const a = now * (.5 + i * .13) + i * 2.4 + d.x, s = .055 + .055 * max(0, sin(now * 3 + i * 1.9)); R.thay = C.den; T.reset().tr(d.x + sin(a) * 1.6 + i * .5 - n * .25, d.y + sin(a * 1.7) * .7, d.z + cos(a) * .8).sc(s); R.put(M.dongtu); } R.thay = -1; R.net = 1; R.bong = true; } });
    const cutCon = (l, x, z, n) => { for (let i = 0; i < n; i++) dd(l, '', x + i * .95, -.05, z - (i % 2) * .5, 1, { r: 1.3, pop: .25, f: d => { const h = abs(sin(now * 4 + i * 1.7)); T.push().tr(0, h * .22, 0).ry(-.6 + (i % 3) * .5).rz(PI / 2 - .12 + sin(now * 4 + i) * .08).tr(.85, -.3, 0).sc(.92 - (i % 2) * .16); R.put(M.canhcut); for (const k of [1, -1]) { T.push().tr(.14, .36, k * .24).sc(1, 1, k).rx(-.3 - h * .8); R.put(M.canhcut_canh); T.pop(); } T.pop(); } }); };
    const boi = (l, x, z, s, y) => dd(l, 'bongbong', x, y, z, s, { r: 1.2, pop: 0, f: d => { const u = (now * .55 + d.x * .37) % 1, k = u < .8 ? em(u / .8) : 1 - em((u - .8) / .08); if (k <= .02) return; T.sc(d.s * k); R.put(M.bongbong); } });
    const khoiBay = (l, x, z) => dd(l, '', x, 0, z, 1, { r: 9, pop: 0, f: d => { R.bong = false; for (let i = 0; i < 5; i++) { const u = (now * .09 + i / 5) % 1; T.reset().tr(d.x + u * 9 + sin(i * 3) * .8, 13.6 + u * 12, d.z).sc(1.1 + u * 3.6); R.thay = i % 2 ? C.may : C.may2; R.put(M.may1); } R.thay = -1; R.bong = true; } });
    const tanLua = (l, x, y, z, n) => dd(l, '', x, y, z, 1, { r: 5, pop: 0, f: d => { R.bong = false; R.net = 0; for (let i = 0; i < n; i++) { const u = (now * (.16 + i * .013) + i * .37) % 1; R.thay = i % 2 ? C.nuoc : C.nuoc2; T.reset().tr(d.x + i * 2.1 - n + sin(now + i) * .5 - u * 2, d.y + u * 7, d.z + (i % 3) * .8).rz(now * 3 + i).sc(.075 * (1 - u * .7)); R.put(M.dongtu); } R.thay = -1; R.net = 1; R.bong = true; } });
    const tuyetRoi = (l, x, z, n) => dd(l, '', x, 0, z, 1, { r: 9, pop: 0, f: d => { R.bong = false; R.net = 0; R.thay = C.diep; for (let i = 0; i < n; i++) { const u = (now * (.13 + (i % 4) * .02) + i * .618) % 1; T.reset().tr(d.x + i * 16 / n + sin(now * .9 + i * 2) * .7 - u * 3, 9 * (1 - u), d.z + (i % 5) * .7 - 1.4).sc(.055 + (i % 3) * .018); R.put(M.dongtu); } R.thay = -1; R.net = 1; R.bong = true; } });

    const rai = [
      // ---- 8. Đèo tuyết
      function (b, X, rn, l, c) {
        const k = ((c % 5) + 5) % 5;
        if (b === 0) {
          thap(l, X, rn, 4, ['duntuyet', 'duntuyet', 'soi'], .9); for (const i of [0, 1, 2]) if (k !== 3 && rn() < .72) dd(l, 'raotuyet', X + 2.6 + i * 5.0, -.05, -3.2 - rn() * .1, 1.02);
          if (k === 0) { caoNha(l, 'nhago', X + 6.6, -.05, -7.8, 1.12, { ry: .12 }); dd(l, 'dentuyet', X + 1.4, -.05, -4.0, 1.12); dd(l, 'thongtuyet', X + 13.4, -.05, -6.4, .95); cutCon(l, X + 10.6, -4.2, 3); }
          else if (k === 1) { dd(l, 'thongtuyet', X + 2.2, -.05, -5.4, 1.0); dd(l, 'thongtuyet', X + 5.4, -.05, -8.4, 1.1); dd(l, 'xetruot', X + 9.8, -.05, -4.5, 1.05, { ry: .15 }); dd(l, 'dentuyet', X + 14, -.05, -4.1, 1.12); }
          else if (k === 2) { dd(l, 'nuibang', X + 5, -.05, -6.6, 1.15, { ry: .3 }); cutCon(l, X + 8.8, -4.3, 4); dd(l, 'thongtuyet', X + 14.2, -.05, -6.2, 1.05); }
          else if (k === 3) { dd(l, 'thongtuyet', X + 1.8, -.05, -5.0, .9); dd(l, 'xetruot', X + 5.4, -.05, -4.4, .9, { ry: -.2 }); dd(l, 'thongtuyet', X + 8.6, -.05, -6.4, 1.2); caoNha(l, 'nhago', X + 13.4, -.05, -9.0, 1.0, { ry: -.2 }); }
          else { dd(l, 'nuibang', X + 3.0, -.05, -5.6, .78, { ry: 1 }); dd(l, 'thongtuyet', X + 7.4, -.05, -5.2, 1.0); dd(l, 'dentuyet', X + 10.6, -.05, -4.0, 1.12); dd(l, 'nuibang', X + 14, -.05, -7.8, 1.3, { ry: 2 }); }
          for (let i = 0; i < 3; i++) dd(l, 'bangtroi', X + rn() * 16, -1.16, 3.9 + rn() * 7, .8 + rn() * .9, { pop: .3, ry: rn() * 6, f: d => { T.tr(0, sin(now * 1.1 + d.x) * .05, 0).ry(d.ry).sc(d.s); R.put(M.bangtroi); } }); if (k === 2 || k === 4) dd(l, 'nuibang', X + 9, -1.4, 9.4, .62, { pop: .3 }); if (k === 0) dd(l, 'thongtuyet', X + 12, -3.2, 8.4, .8, { pop: .3 }); tuyetRoi(l, X, -1.5, 14);
        } else if (b === 1) { for (let i = 0; i < 3; i++) dd(l, 'thongtuyet', X + i * 5.3 + rn() * 3, -.05, -13 - rn() * 14, 1.1 + rn() * .5, { ry: rn() * 6, pop: .5 }); if (rn() < .5) caoNha(l, 'nhago', X + rn() * 12, -.05, -19 - rn() * 8, 1.15, { ry: rn() * .5 - .25 }); if (rn() < .6) dd(l, 'nuibang', X + rn() * 14, -.4, -25 - rn() * 7, 2.6, { ry: rn() * 6, pop: 0 }); }
        else { doi(l, X, rn, C.co2, C.may2, .9); for (let i = 0; i < 2; i++) dd(l, 'nuibang', X + i * 8 + rn() * 8, -2, -66 - rn() * 22, 6.5 + rn() * 4, { pop: 0, ry: rn() * 6, thay: undefined }); if (c % 2 === 0) dd(l, 'may1', X + rn() * 10, 10 + rn() * 8, -46 - rn() * 12, 2.2 + rn(), { pop: 0, f: troiMay }); }
      },
      // ---- 9. Núi lửa
      function (b, X, rn, l, c) {
        const k = ((c % 5) + 5) % 5;
        if (b === 0) {
          thap(l, X, rn, 5, ['soi', 'soi', 'cobui'], .85);
          if (k === 0) { dd(l, 'congda', X + 5.6, -.05, -6.6, 1.1, { ry: .1 }); dd(l, 'caychay', X + 11.6, -.05, -4.8, 1.25); dd(l, 'binhda', X + 1.6, -.05, -4.1, 1.05); dd(l, 'binhda', X + 9.0, -.05, -4.4, .85); }
          else if (k === 1) { dd(l, 'dabazan', X + 2, -.05, -5.4, .8, { ry: .3 }); dd(l, 'xuongcot', X + 10.6, -.05, -5.8, .92, { ry: .15 }); }
          else if (k === 2) { dd(l, 'caychay', X + 2, -.05, -4.6, 1.1, { ry: 2 }); dd(l, 'dabazan', X + 6.8, -.05, -7.0, 1.15); dd(l, 'caychay', X + 13, -.05, -5.6, 1.4, { ry: .5 }); hoLua(l, X + 10.2, -4.6, 1.5); }
          else if (k === 3) { hoLua(l, X + 5, -5.4, 2.6); dd(l, 'dabazan', X + 12, -.05, -5.4, .75, { ry: 1.1 }); dd(l, 'dalua', X + 14.6, -.05, -4.2, 1.8); }
          else { dd(l, 'dabazan', X + 2.4, -.05, -5.2, .7, { ry: 2 }); dd(l, 'congda', X + 9.6, -.05, -8.2, 1.25, { ry: -.2 }); dd(l, 'caychay', X + 14.6, -.05, -5.0, 1.0, { ry: 1 }); }
          for (let i = 0; i < 4; i++) boi(l, X + rn() * 16, 3.6 + rn() * 7, .5 + rn() * .8, -1.14); for (let i = 0; i < 2; i++) dd(l, 'datroi', X + rn() * 16, -1.16, 4 + rn() * 6, .9 + rn() * .8, { pop: .3, ry: rn() * 6, f: d => { T.tr(sin(now * .3 + d.x) * .5, sin(now * 1.1 + d.x) * .05, 0).ry(d.ry).sc(d.s); R.put(M.datroi); } }); if (k === 1) dd(l, 'dabazan', X + 6, -2.4, 8.6, 1, { pop: .3 }); tanLua(l, X + 8, -.5, -1.6, 9);
        } else if (b === 1) { if (rn() < .6) dd(l, 'dabazan', X + rn() * 14, -.3, -13 - rn() * 6, 1.0 + rn() * .5, { ry: rn() * 6, pop: .5 }); dd(l, 'nuilua', X + rn() * 12, -.6, -24 - rn() * 7, 4.2 + rn() * 2.2, { ry: rn() * 6, pop: 0 }); dd(l, 'caychay', X + rn() * 16, -.05, -12 - rn() * 8, 1.7, { ry: rn() * 6, pop: .5 }); hoLua(l, X + 4 + rn() * 8, -15 - rn() * 4, 3.4); if (c % 6 === 4) dd(l, 'xuongcot', X + 8, -.3, -21, 2.0, { ry: -.2, pop: .5 }); tanLua(l, X + 8, 0, -12, 7); }
        else { doi(l, X, rn, C.nuiA, C.nuiA2, .8); if (c % 2 === 0) dd(l, 'nui', X + rn() * 16, -1, -80 - rn() * 14, 12 + rn() * 8, { pop: 0, ry: rn() * 2, thay: C.nuiB }); if (((c % 4) + 4) % 4 === 2) { dd(l, 'nuilua', X + 8, -1, -60, 15, { pop: 0, ry: .3 }); khoiBay(l, X + 8, -60); } if (c % 2) dd(l, 'may1', X + rn() * 10, 12 + rn() * 7, -46 - rn() * 12, 2.4 + rn(), { pop: 0, f: troiMay }); }
      },
      // ---- 10. Rừng đêm
      function (b, X, rn, l, c) {
        const k = ((c % 5) + 5) % 5;
        if (b === 0) {
          thap(l, X, rn, 5, ['namnho', 'cobui', 'duongxi', 'namnho', 'soi'], .95);
          if (k === 0) { dd(l, 'cothu', X + 4.6, -.05, -6.4, 1.0); dd(l, 'namto', X + 9.6, -.05, -5.0, .85); dd(l, 'duongxi', X + 12.6, -.05, -4.2, 1.2); }
          else if (k === 1) { dd(l, 'namto', X + 3.4, -.05, -5.2, 1.15); dd(l, 'khucgo', X + 8.6, -.05, -4.2, 1.1, { ry: .15 }); dd(l, 'thong', X + 13.4, -.05, -6.8, 1.25); }
          else if (k === 2) { dd(l, 'duongxi', X + 2, -.05, -4.2, 1.3); dd(l, 'cothu', X + 8.4, -.05, -7.2, 1.15, { ry: .5 }); dd(l, 'bingo', X + 12.4, -.05, -4.1, 1.15); dd(l, 'bingo', X + 13.6, -.05, -4.5, .85); }
          else if (k === 3) { dd(l, 'thong', X + 2.6, -.05, -5.6, 1.1); dd(l, 'namto', X + 7.0, -.05, -6.4, 1.4, { ry: 2 }); dd(l, 'goccay', X + 11, -.05, -4.3, 1.5); dd(l, 'thong', X + 14, -.05, -6.4, 1.3, { ry: 1 }); }
          else { dd(l, 'khucgo', X + 3.4, -.05, -4.4, 1.2, { ry: -.2 }); dd(l, 'cothu', X + 10.6, -.05, -6.6, .95, { ry: -.4 }); dd(l, 'namto', X + 14.6, -.05, -4.9, .7); }
          for (let i = 0; i < 3; i++) dd(l, 'lasen', X + rn() * 16, -1.12, 3.8 + rn() * 5, .5 + rn() * .45, { pop: .3 }); if (k % 2 === 0) dd(l, 'namto', X + 5 + rn() * 6, -1.5, 7.6, .55, { pop: .3 }); domDom(l, X + 4 + rn() * 4, 1.6, -3.4, 4); domDom(l, X + 11, .4, 4.4, 4);
        } else if (b === 1) { for (let i = 0; i < 2; i++) dd(l, 'thong', X + i * 8 + rn() * 5, -.05, -13 - rn() * 13, 1.15 + rn() * .5, { ry: rn() * 6, pop: .5 }); if (rn() < .45) dd(l, 'cothu', X + rn() * 14, -.05, -15 - rn() * 9, 1.3 + rn() * .3, { ry: rn() * .8 - .4, pop: .5 }); if (rn() < .8) dd(l, 'namto', X + rn() * 16, -.05, -11 - rn() * 6, 1.7, { ry: rn() * 6, pop: .5 }); domDom(l, X + rn() * 12, 3, -11, 5); dd(l, 'may2', X + rn() * 14, .3 + rn() * .8, -14 - rn() * 6, 1.5, { pop: 0, f: troiMay }); }
        else { doi(l, X, rn, C.nuiA, C.nuiA2); for (let i = 0; i < 2; i++) dd(l, 'thong', X + i * 8 + rn() * 5, -1, -37 - rn() * 8, 1.3 + rn() * .9, { ry: rn() * 6, pop: 0, thay: i % 2 ? C.nuiA : C.nuiA2 }); if (c % 2 === 0) dd(l, 'maydai', X + rn() * 10, 3 + rn() * 5, -42, 1.9, { pop: 0, f: troiMay }); }
      },
    ];
    // vũng dung nham ven đường: viền đá, mặt lửa, bong bóng
    function hoLua(l, x, z, s) { dd(l, '', x, -.02, z, s, { r: 2 * s, pop: .3, f: d => { R.bong = false; R.thay = C.da2; T.push().sc(d.s * 1.16, 1, d.s * .62); R.put(M.dia); T.pop(); R.ma++; R.thay = C.nuoc; T.push().tr(0, .02, 0).sc(d.s, 1, d.s * .50); R.put(M.dia); T.pop(); R.ma++; R.thay = C.nuoc2; T.push().tr(sin(now + d.x) * .2 * d.s, .04, 0).sc(d.s * .55, 1, d.s * .22); R.put(M.dia); T.pop(); R.thay = -1; R.bong = true; } }); boi(l, x + s * .3, z + .1 * s, s * .28, 0); boi(l, x - s * .4, z - .1 * s, s * .20, 0); }

    // miếng nổi trên mặt nước: phao băng, phiến đá trên dung nham
    const noi = tr => tr === 7 ? M.bangtroi : tr === 8 ? M.datroi : M.lasen;
    return { rai, vat, nem, trum, noi, dat: (s, n) => { S = s; now = n; } };
  };
})();
