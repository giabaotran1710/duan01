/* Gà năng động - hiệu ứng: hạt, chữ khắc bật lên, dải lụa sau lưng, khựng khung, sóng vàng Đại cát.
 * Mọi hạt đều là vật khắc gỗ thật của máy in (lông, mảnh chum, sao...) nên nhìn cùng một chất với bức tranh.
 */
(function () {
  'use strict';
  const G = window.GND, T = G.T, C = G.C, L = G.L, PI = Math.PI, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, kep = G.kep, rd = Math.random;
  const r2 = (a, b) => a + (b - a) * rd();

  // ------------------------------------------------------------------ tấm khắc chữ: trắng = màu bôi lên, đen = mực, trong = giấy
  const CHU = ['BỤP!', 'BỘP!', 'CHOANG!', 'BOONG!', 'TÙNG!', 'OẠP!', 'SUÝT!', 'TUYỆT!', 'RẦM!', 'XÈO!', 'QUÁC!', 'MÉO!', 'TÕM!', 'PHỊCH!', 'ĐẠI CÁT!', 'Ò', 'Ó', 'O', 'O!', 'ỤT ỊT!', 'HOÁ RỒNG!', 'THẮNG RỒI!', 'ĐÚNG NHỊP!', 'MỌC LÔNG!', 'QUẠC!', 'GÀ', 'NĂNG', 'ĐỘNG', '!', '×', '+', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  G.khacChu = function (R) {
    const W = 2048, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.lineJoin = 'round'; c.miterLimit = 2; c.textBaseline = 'alphabetic';
    const o = {}; let x = 4, y = 4, cao = 0; const viet = (s, co, net) => {
      c.font = `${co}px "Dela Gothic One", "Arial Black", sans-serif`; const m = c.measureText(s), tr = Math.ceil((m.actualBoundingBoxLeft || 0) + net), ph = Math.ceil((m.actualBoundingBoxRight || m.width) + net), len = Math.ceil((m.actualBoundingBoxAscent || co) + net), xg = Math.ceil((m.actualBoundingBoxDescent || co * .3) + net), w = tr + ph, h = len + xg;
      if (x + w + 4 > W) { x = 4; y += cao + 6; cao = 0; } if (y + h > H) { console.warn('Gà năng động: tấm chữ hết chỗ cho ' + s); return; } c.lineWidth = net * 2; c.strokeStyle = '#000'; c.strokeText(s, x + tr, y + len); c.fillStyle = '#fff'; c.fillText(s, x + tr, y + len); o[s] = { u: x / W, v: y / H, w: w / W, h: h / H, a: w / h, k: h / co }; x += w + 8; cao = max(cao, h);
    };
    for (const s of ['GÀ', 'NĂNG', 'ĐỘNG']) viet(s, 250, 17); x = 4; y += cao + 6; cao = 0; for (const s of CHU) if (!o[s]) viet(s, s.length > 8 ? 82 : 96, 11); R.napAtlas(cv); G.TAM_CHU = cv; return o;
  };

  G.taoHieu = function (R, E, D, chu) {
    const M = R.ten, H = { dung: 0, no: 0, cham: 0, mucCham: 1, giam: false, chop: 0, net: 0, vang: 0, vangTat: 0, vx: 0, vy: 0, chu, soHat: 0 };
    const N = 420, ho = []; for (let i = 0; i < N; i++) ho.push({ song: false }); let tro = 0; const chus = [];

    // {m, x,y,z, vx,vy,vz, g, k (cản gió), T (đời), s, sx,sy,sz, rx,ry,rz, wx,wy,wz, thay, da, kieu, san, bong, tre, lac}
    function hat(m, x, y, z, vx, vy, vz, T0, s, o) {
      if (m === undefined) return null; const h = ho[tro]; tro = (tro + 1) % N; h.song = true; h.m = m; h.x = x; h.y = y; h.z = z; h.vx = vx; h.vy = vy; h.vz = vz; h.T = T0; h.s = s; h.t = 0; h.g = 14; h.k = 0; h.sx = h.sy = h.sz = 1; h.rx = h.ry = h.rz = 0; h.wx = h.wy = h.wz = 0; h.thay = -1; h.da = 0; h.kieu = 0; h.san = -99; h.bong = false; h.lac = 0; h.net = 1; if (o) for (const k in o) h[k] = o[k]; if (h.tre) { h.t = -h.tre; h.tre = 0; } return h;
    }
    H.hat = hat;
    const MAU_BUI = () => (D.tranhMau || 0) % 5 === 3 ? C.may : C.may;
    H.bui = function (x, y, n, manh, z) { for (let i = 0; i < n; i++) { const a = r2(-.2, PI + .2), v = r2(.5, 1) * manh; hat(M.bui, x + r2(-.2, .2), y + .1, (z || 0) + r2(-.3, .5), cos(a) * v * 1.2, sin(a) * v * .7 + .4, r2(-.5, .7) * manh * .4, r2(.28, .5), r2(.22, .42) * (.7 + manh * .09), { g: -1, k: 4, kieu: 1, rz: r2(0, 6), wz: r2(-2, 2), thay: MAU_BUI() }); } };
    H.sao = function (x, y, n, manh, thay, s) { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + r2(-.2, .2), v = manh * r2(.75, 1.1); hat(M.sao, x, y, r2(.2, .8), cos(a) * v, sin(a) * v, r2(-1, 1), r2(.34, .55), (s || .26) * r2(.7, 1.1), { g: 6, k: 3.4, rz: r2(0, 6), wz: r2(-9, 9), thay: thay === undefined ? C.vang : thay }); } };
    H.long = function (x, y, n, manh, giong, z) { const mau = [L.than, L.canh, L.co, L.lcA, L.lcB, L.duoiA, L.duoiC, L.duoiD]; for (let i = 0; i < n; i++) { const a = r2(0, 2 * PI), v = manh * r2(.35, 1); hat(M.longroi, x + r2(-.3, .3), y + r2(-.2, .5), (z || 0) + r2(-.3, .5), cos(a) * v, sin(a) * v * .8 + manh * .45, r2(-1.6, 1.8), r2(1.0, 2.1), r2(.36, .74), { g: 3.4, k: 2.6, lac: r2(1.5, 3.2), rx: r2(0, 6), ry: r2(0, 6), rz: r2(0, 6), wx: r2(-3, 3), wz: r2(-4, 4), thay: mau[i % 8], da: giong || 0, san: 0, bong: i % 3 === 0 }); } };
    H.manh = function (x, y, n, manh, thay, m) { for (let i = 0; i < n; i++) { const a = r2(.1, PI - .1), v = manh * r2(.5, 1.1); hat(m === undefined ? M.manh : m, x + r2(-.3, .3), y + r2(-.35, .35), r2(-.3, .3), cos(a) * v + 3.2, sin(a) * v, r2(-2.4, 2.6), r2(.6, 1.0), r2(.16, .34), { g: 20, wx: r2(-14, 14), wy: r2(-14, 14), wz: r2(-14, 14), rx: r2(0, 6), thay: thay === undefined ? C.son : thay, san: 0, bong: true }); } };
    H.vong = function (x, y, z, s, T0, thay, dung, net) { hat(M.song, x, y, z, 0, 0, 0, T0, s, { g: 0, kieu: 2, thay: thay === undefined ? C.diep : thay, rx: dung ? PI / 2 : 0, net: net || 1.1 }); };
    H.nuoc = function (x, y, n, manh, thay) { for (let i = 0; i < n; i++) { const a = r2(.7, PI - .7), v = manh * r2(.5, 1.1); hat(M.longdo, x + r2(-.35, .35), y, r2(-.4, .7), cos(a) * v * .8 + 2, sin(a) * v, r2(-1.4, 1.8), r2(.4, .75), r2(.12, .30), { g: 19, sy: 1.3, thay: thay === undefined ? C.nuoc2 : thay }); } H.vong(x, y, .1, manh * .30, .55, C.diep); H.vong(x, y, .1, manh * .18, .42, C.diep); };

    let xCu = 0, cuoi = null;
    H.viet = function (s, x, y, z, o) { const r = chu[s]; if (!r) return null; const c = Object.assign({ s, r, x, y, z: z || 1.2, vx: .7, vy: 1.3, t: 0, T: .75, co: .72, goc: r2(-.13, .13), thay: C.den, man: false }, o || {}); c.gop = 0; if (!c.man) for (const q of chus) { if (!q.man && q.r === r && q.t < .4 && Math.abs(q.x - c.x) < 6) { c.gop += q.tong || 0; q.t = q.T; if (q.so) q.so.t = q.so.T; continue; } if (q.man || Math.abs(q.x - c.x) > 3.4 || Math.abs(q.y - c.y) > (q.co + c.co) * .75) continue; if (q.t > .22) q.t = max(q.t, q.T * .86); else if (q.r) c.y = q.y + (q.co + c.co) * .95; } if (chus.length > 11) chus.shift(); chus.push(c); if (!c.man) cuoi = c; return c; }; // chữ mới tới thì chữ cũ nhường chỗ
    H.banChu = () => chus.some(c => !c.man && c.r && c.t < .45); H.banLon = () => chus.some(c => c.man && !c.nho && c.t < c.T * .82); // đang có chữ lớn giữa tranh
    H.tran = 0; // mép dưới của bảng tên tranh (px): chữ nổi phải nằm dưới mép này
    H.donChu = () => { chus.length = 0; }; H.giauChu = false; // giauChu: tạm giấu chữ khi chụp tờ tranh
    // dãy số ghép từ từng chữ khắc
    H.so = function (s, x, y, z, o) { const gan = cuoi && cuoi.t === 0 && !cuoi.so && !(o && o.rieng) && Math.abs(cuoi.x - x) < 5; if (typeof s === 'number') { if (gan) s = cuoi.tong = s + cuoi.gop; s = '+' + s; } const c = Object.assign({ day: String(s).split('').map(k => chu[k]).filter(Boolean), x, y, z: z || 1.2, vx: .7, vy: 1.6, t: 0, T: .75, co: .5, goc: r2(-.06, .06), thay: C.diep, man: false }, o || {}); if (gan) { cuoi.so = c; c.duoi = cuoi; c.T = cuoi.T; c.goc = cuoi.goc * .5; } if (chus.length > 11) chus.shift(); chus.push(c); return c; };

    H.khung = (s) => { if (!H.giam) H.dung = max(H.dung, s); };
    H.rung = (a) => { D.lac = min(1, max(D.lac, H.giam ? a * .15 : a)); };
    H.cham1 = (k, t) => { if (!H.giam) { H.mucCham = k; H.cham = t; } };
    H.nhay = (a) => { H.chop = max(H.chop, H.giam ? a * .3 : a); };
    H.phong = (a) => { if (!H.giam) D.zoom = a; };
    // trả về thời gian trong tranh ứng với dt thật: khựng khung thì nợ lại rồi trả dần để nhạc không lệch
    H.gio = function (dt, tempo) {
      if (H.dung > 0) { H.dung -= dt; H.no += dt * tempo; return 0; } let k = 1; if (H.cham > 0) { H.cham -= dt; const u = kep(H.cham / .22, 0, 1); k = 1 + (H.mucCham - 1) * u; }
      let g = dt * tempo * k; if (H.no > 0) { const tra = min(H.no, dt * tempo * .30); g += tra; H.no -= tra; } return g;
    };

    // ------------------------------------------------------------------ dải lụa bay sau đuôi
    const vet = []; let tVet = 0; const p0 = [0, 0, 0], p1 = [0, 0, 0], p2 = [0, 0, 0], p3 = [0, 0, 0];
    H.moLua = 0;
    function lua(dt, S, now, muon) {
      H.moLua += ((muon ? 1 : 0) - H.moLua) * min(1, dt * (muon ? 9 : 5)); tVet += dt; if (tVet > .028) { tVet = 0; vet.unshift([S.x, S.y]); if (vet.length > 30) vet.pop(); } if (H.moLua < .04 || vet.length < 14) return;
      const lay = (i, k, o) => { const j = min(vet.length - 1, i), v = vet[j], dx = S.x - v[0]; o[0] = S.x - .55 - dx * 1.0; o[1] = v[1] + .92 + (k - 1) * .20 + sin(now * 9 - i * .62 + k * 2.1) * (.05 + i * .013); o[2] = (k - 1) * .16 + cos(now * 7 - i * .5 + k) * i * .012; };
      const n = Math.floor(vet.length * H.moLua), B = max(2, Math.floor(n / 3)), a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], d = [0, 0, 0]; R.bong = false; R.xa = -1; R.nhan = 0; R.da = 0;
      for (let k = 0; k < 3; k++) for (let q = 0; q < 3; q++) { lay(max(0, (q - 1) * B), k, a); lay(q * B, k, b); lay((q + 1) * B, k, c); lay((q + 2) * B, k, d); for (let j = 0; j < 3; j++) { p0[j] = b[j]; p3[j] = c[j]; p1[j] = b[j] + (c[j] - a[j]) / 6; p2[j] = c[j] - (d[j] - b[j]) / 6; } if (q === 0) { p1[0] = p0[0] - .3; } R.ma = 3500 + k; R.curve(M.ong, p0, p1, p2, p3, .10 * (1 - q * .28) * H.moLua, .10 * (1 - (q + 1) * .28) * H.moLua + .004, .22, 0, 2, 0, 0, 1, [C.vang, C.son, C.diep][k], 1, 0, .8); }
      R.bong = true; R.xa = 0;
    }

    // ------------------------------------------------------------------ chữ
    function veChu(c) {
      const u = c.t / c.T, k = c.t < .16 ? G.kep(c.t / .16, 0, 1) : 1, no = k < 1 ? 1.35 * Math.sin(k * PI * .62) : 1 + .06 * Math.exp(-(c.t - .16) * 14) * cos((c.t - .16) * 40), tan = u > .84 ? max(0, 1 - (u - .84) / .16) : 1; let s = c.co * no * (c.man ? 1 : tan), sy = c.man ? s * tan : s; if (s < .01 || sy < .01) return;
      const r = E.right, up = E.up, f = E.fwd; let x, y, z, he = 1; if (c.man) { const Dd = c.xa || 6, nx = c.x - (E.q.dx || 0) * 0, h = E.ty * Dd; const lx = (nx + (E.q.dx || 0)) * h * E.asp, ly = (c.y + (E.q.dy || 0)) * h; x = E.cam[0] + f[0] * Dd + r[0] * lx + up[0] * ly; y = E.cam[1] + f[1] * Dd + r[1] * lx + up[1] * ly; z = E.cam[2] + f[2] * Dd + r[2] * lx + up[2] * ly; he = h * 2; } else { x = c.x - f[0] * c.z; y = c.y - f[1] * c.z; z = -f[2] * c.z; }
      if (!c.man) { let rong = 0; if (c.day) for (const q of c.day) rong += q.a * q.k * .86; else rong = c.r.a * c.r.k; const v = E.vp, W = v[3] * x + v[7] * y + v[11] * z + v[15], kn = W * E.ty * E.asp, nx = (v[0] * x + v[4] * y + v[8] * z + v[12]) / W, nua0 = rong * c.co * .53 / kn, nua = min(nua0, .60), le = max(0, .97 - nua), tr = max(0, 1 - 112 / R.cssW - nua), dn = (nx < -tr ? -tr - nx : nx > le ? le - nx : 0) * kn; x += r[0] * dn; y += r[1] * dn; z += r[2] * dn; if (nua0 > nua) { s *= nua / nua0; sy *= nua / nua0; } const kd = W * E.ty, ny = (v[1] * x + v[5] * y + v[9] * z + v[13]) / W + (c.r ? c.r.k : 1) * s * .5 / kd - (H.tran ? 1 - 2 * (H.tran + 8) / R.cssH : .97); if (ny > 0) { x -= up[0] * ny * kd; y -= up[1] * ny * kd; z -= up[2] * ny * kd; } } // không để chữ tràn mép khung
      if (c.duoi && c.duoi.px !== undefined) { const d = c.duoi, h = -(d.cao + c.co) * .53; x = d.px + up[0] * h; y = d.py + up[1] * h; z = d.pz + up[2] * h; } else if (!c.man) { c.px = x; c.py = y; c.pz = z; c.cao = c.r ? c.co * c.r.k * (s / max(.001, c.co * no * tan)) : c.co; } // số điểm luôn nằm ngay dưới chữ
      const ca = cos(c.goc), sa = sin(c.goc), m = T.reset().m, dat = (R0, dx, w, h) => { const X = x + (r[0] * ca + up[0] * sa) * dx, Y = y + (r[1] * ca + up[1] * sa) * dx, Z = z + (r[2] * ca + up[2] * sa) * dx; for (let i = 0; i < 3; i++) { m[i * 4] = (r[i] * ca + up[i] * sa) * w; m[i * 4 + 1] = (up[i] * ca - r[i] * sa) * h; m[i * 4 + 2] = -f[i]; } m[3] = X; m[7] = Y; m[11] = Z; R.tem(M.chu, m, R0.u, R0.v, R0.w, R0.h); };
      R.bong = false; R.xa = -1; R.thay = c.thay; R.nhan = 0; R.da = 0; R.net = c.net || 1; R.ma = c.ma || 3600; const H0 = s * he, Hy = sy * he;
      if (c.day) { let tong = 0; for (const q of c.day) tong += q.a * q.k; let dx = -tong * H0 / 2; for (const q of c.day) { const w = q.a * q.k * H0; R.ma++; dat(q, dx + w / 2, w, q.k * Hy); dx += w * .86; } } else dat(c.r, 0, c.r.a * c.r.k * H0, c.r.k * Hy);
      R.thay = -1; R.bong = true; R.xa = 0; R.net = 1;
    }
    // chữ gắn cố định trên màn hình (tựa game): nx, ny toạ độ khung -1..1, co = chiều cao chữ so với chiều cao khung
    // xa = khoảng cách tới máy quay (mét): xa hơn con gà thì gà đứng đè lên chữ
    H.dongChu = function (s, nx, ny, co, thay, goc, ma, net, xa) { const r = chu[s]; if (r) veChu({ r, x: nx, y: ny, co: co, thay, goc: goc || 0, man: true, t: 9, T: 99, ma, net, xa }); };

    // ------------------------------------------------------------------ một khung
    H.ve = function (dt, S, now, o) {
      let n = 0; const hang = D.tranhMau || 0; void hang;
      for (let i = 0; i < N; i++) {
        const h = ho[i]; if (!h.song) continue; h.t += dt; if (h.t < 0) { continue; } if (h.t >= h.T) { h.song = false; continue; }
        if (h.k) { const q = Math.exp(-h.k * dt); h.vx *= q; h.vy *= q; h.vz *= q; } h.vy -= h.g * dt; if (h.lac) h.vx += sin(h.t * 6 + i) * h.lac * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; if (h.y < h.san + .05 && h.vy < 0 && h.san > -9) { h.y = h.san + .05; h.vy *= -.32; h.vx *= .6; h.wx *= .4; h.wz *= .4; } h.rx += h.wx * dt; h.ry += h.wy * dt; h.rz += h.wz * dt;
        const u = h.t / h.T; let s = h.s, sy = 1; if (h.kieu === 0) s *= min(1, h.t * 24) * (1 - u * u); else if (h.kieu === 1) s *= (.35 + .65 * (1 - (1 - u) * (1 - u))) * (u > .55 ? max(0, 1 - (u - .55) / .45) : 1); else { const e = 1 - Math.pow(1 - u, 2.4); s *= .12 + .88 * e; sy = max(.02, 1 - u * 1.05) / max(.2, s); } if (s < .012) continue;
        R.ma = 3000 + i; R.thay = h.thay; R.da = h.da; R.bong = h.bong; R.nhan = 0; R.xa = -.5; R.net = h.net; T.reset().tr(h.x, h.y, h.z); if (h.kieu === 2 && h.rx) T.ry(-D.CAM.yaw); if (h.rz) T.rz(h.rz); if (h.ry) T.ry(h.ry); if (h.rx) T.rx(h.rx); T.sc(s * h.sx, s * h.sy * sy, s * h.sz); R.put(h.m); n++;
      }
      R.thay = -1; R.da = 0; R.bong = true; R.xa = 0; R.net = 1; H.soHat = n;
      if (S) lua(dt, S, now, o && o.lua);
      const dcx = E.q.x - xCu, keo = Math.abs(dcx) < 3 ? dcx * .86 : 0; xCu = E.q.x; // chữ nổi đi theo máy quay, không trôi ngược đè lên gà
      for (let i = 0; i < chus.length; i++) { const c = chus[i]; c.t += dt; if (c.t >= c.T) { chus.splice(i--, 1); continue; } if (!c.man) { const q = Math.exp(-3.2 * dt); c.vx *= q; c.vy *= q; c.x += keo + c.vx * dt * 2; c.y += c.vy * dt * 2; } else if (c.troi && c.t > 0) { c.y += c.troi * dt; } c.ma = 3600 + i * 12; if (c.t > 0 && !H.giauChu) veChu(c); }
      // chớp trắng, nét tốc độ, sóng vàng
      H.chop = max(0, H.chop - dt * 4.2); H.net += (((o && o.net) || 0) - H.net) * min(1, dt * 8); E.fx[1] = H.chop * .85; E.fx[2] = H.net; if (S) { const p = E.chieu(R, S.x + .3, S.y + .8, 0); E.fx2[0] = p[0] / R.cssW; E.fx2[1] = 1 - p[1] / R.cssH; }
      if (H.vangBat) { H.vang = min(900, H.vang + dt * (40 + H.vang * 5)); /* đủ xa để phủ tới dãy núi cuối chân trời */ H.vx = S.x; H.vy = S.y + .8; E.gold[0] = H.vx; E.gold[1] = H.vy; E.gold[2] = H.vang; E.gold[3] = 1; } else if (H.vang > 0) { H.vang = min(H.vang, 24); H.vang -= dt * (24 + (24 - H.vang) * 3); E.gold[0] = S ? S.x : H.vx; E.gold[1] = S ? S.y + .8 : H.vy; E.gold[2] = max(0, H.vang); E.gold[3] = H.vang > 0 ? 1 : 0; } else E.gold[3] = 0;
    };
    H.xoa = function () { for (const h of ho) h.song = false; chus.length = 0; vet.length = 0; H.dung = H.no = H.cham = H.chop = H.net = 0; H.vang = 0; H.vangBat = false; H.moLua = 0; E.gold[3] = 0; };
    return H;
  };
})();
