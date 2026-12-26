/* Gà năng động - nối mọi thứ lại: khắc bản gỗ lúc mở, in tranh, màn chờ, chạy, ngã, tờ tranh kết ván; điều khiển và nhịp máy. */
(function () {
  'use strict';
  const G = window.GND, T = G.T, C = G.C, V = G.ve, LUU = G.LUU, B = document.body, $ = id => document.getElementById(id), cv = $('tranh');
  const min = Math.min, max = Math.max, abs = Math.abs, sin = Math.sin, cos = Math.cos, PI = Math.PI, kep = G.kep, so = G.so;
  const r2 = (a, b) => a + (b - a) * Math.random(), em = t => { t = kep(t, 0, 1); return t * t * (3 - 2 * t); };
  const GIAM = matchMedia('(prefers-reduced-motion: reduce)'), NGON = matchMedia('(pointer: coarse)');

  let R, E, D, ga, chu, H, N, S;
  let tt = 'tai', tTt = 0, now = 0, truoc = 0, can = 1, dung = false, canVe = true, tranhCho = 0, xem = -1, tiep = 0;
  let matK = '', matT = 0, diemHien = 0, nhipLien = 0, quaKy = false, anhNga = null, liecX = 0, tGay = 3, gaGay = 0, tBuiTruot = 0, tuyet = 0;

  // ------------------------------------------------------------------ trạng thái
  const LOP = { tai: ['tai', 'vien'], in: ['vien'], cho: ['vien', 'cho'], giong: ['vien', 'xemGiong'], vao: [], choi: ['choi'], nga: ['choi', 'daNga'], ket: ['ketVan'] };
  const MOI_LOP = ['tai', 'vien', 'cho', 'xemGiong', 'choi', 'daNga', 'ketVan'];
  function doi(t) { tt = t; tTt = 0; for (const c of MOI_LOP) B.classList.toggle(c, LOP[t].indexOf(c) >= 0); }
  const dangChay = () => (tt === 'choi' || tt === 'vao') && !dung;

  // ------------------------------------------------------------------ độ nét theo sức máy
  // Các nấc xếp từ nét nhất xuống: giảm độ nét, rồi bỏ bóng đổ. Giữa ván chỉ hạ, đầu ván mới nhích lên lại để khỏi khựng lúc đang chạy.
  const may = { b: 0, co: 0, khoa: false, loi: [], ngay: Date.now(), muot: 0, goc: null, tong: 0, dai: 0, n: 0, cho: 1.5 };
  try { const c = JSON.parse(localStorage.getItem('gnd_may') || '{}'); if (c.khoa === 1) may.co = +c.k || 1; else if (abs(may.ngay - c.ngay) < 2592e5) { may.b = max(0, c.b | 0); may.khoa = !!c.het; may.ngay = c.ngay; if (Array.isArray(c.loi)) may.loi = c.loi; } } catch (e) { /* bộ nhớ bị chặn */ } // sổ ghi sức máy có hạn ba ngày
  function luuMay() { try { localStorage.setItem('gnd_may', JSON.stringify({ b: may.b, loi: may.loi, het: may.khoa ? 1 : 0, ngay: may.ngay })); } catch (e) { /* bỏ qua */ } }
  function netToiDa() { const d = min(window.devicePixelRatio || 1, 2), diem = cv.clientWidth * cv.clientHeight * d * d; return diem > 2.6e6 ? max(1, d * Math.sqrt(2.6e6 / diem)) : max(1, d); }
  function nacNet() { const a = []; for (let k = netToiDa(); k > 1.01; k *= .82) a.push([k, true]); a.push([1, true], [1, false], [.75, false]); return a; }
  function doMay(dt) { // chỉ đo lúc đang chạy; mỗi lượt đo bỏ khung dài nhất để một cú khựng lẻ không làm mờ cả ván
    if (may.khoa || may.co || tt !== 'choi' || dung) return; dt = min(dt, .25);
    if (may.cho > 0) { may.cho -= dt; return; }
    may.tong += dt; may.dai = max(may.dai, dt); if (++may.n < 12 || may.tong < .8) return;
    const tb = (may.tong - may.dai) / (may.n - 1), tg = may.tong, cuoi = nacNet().length - 1; may.tong = may.dai = may.n = 0;
    if (tb < .0215) { may.goc = null; may.muot += tg; return; }
    may.muot = 0; if (!may.goc) may.goc = { tb, b: may.b };
    if (may.b < cuoi) { may.loi[may.b] = (may.loi[may.b] || 0) + 1; may.b = min(cuoi, may.b + (tb > .045 ? 2 : 1)); }
    else { if (tb > may.goc.tb * .88) may.b = may.goc.b; may.khoa = true; } // hạ hết nấc mà không nhanh lên: máy tự khoá nhịp để tiết kiệm pin, trả lại nét cũ và thôi đo
    may.cho = .8; coMan(); luuMay();
  }
  function nangNet() { if (may.co || may.khoa || !may.b || may.muot < 12 || (may.loi[may.b - 1] || 0) > 1) return; may.b--; may.muot = 0; may.cho = 1; coMan(); luuMay(); } // chạy mượt một lúc rồi thì thử nét hơn một nấc; nấc nào hai lần không kham nổi thì thôi
  function coMan() { const w = max(2, cv.clientWidth), h = max(2, cv.clientHeight), a = nacNet(), q = may.co ? [may.co, true] : a[may.b = min(may.b, a.length - 1)]; R.coKhung(w, h, q[0]); E.bong = q[1]; canVe = true; }

  // ------------------------------------------------------------------ bố cục màn chờ: gà đứng giữa mặt trời, tựa game in phía sau
  let cho = null, tua = [];
  function boCuc() {
    const k = $('khung'), W = R.cssW, Hh = R.cssH, x0 = k.offsetLeft + 7, y0 = k.offsetTop + 7, rw = max(40, k.offsetWidth - 14), rh = max(40, k.offsetHeight - 14), ngang = W > Hh;
    k.style.backgroundImage = G.khungKhac(k.offsetWidth, k.offsetHeight, { net: 7, r: 5, doi: true, hat: 5 });
    const t = kep((1.55 - W / Hh) / .95, 0, 1), kk = t * t * (3 - 2 * t), ty = Math.tan((29 + 12 * kk) * PI / 360), pitch = .055;
    const ppm = ngang ? min(rh * .62 / 1.72, rw * .46 / 2.1) : min(rh * .50 / 1.72, rw * .74 / 2.1), d = Hh / (2 * ty * ppm);
    const fx = x0 + rw * (ngang ? .70 : .53), fy = y0 + rh * (ngang ? .90 : .905);
    cho = { che: true, yaw: .17, pitch, d, nx: fx / W * 2 - 1, ny: 1 - fy / Hh * 2, troi: [-.012, 1.02 / d - Math.tan(pitch), 1.20 / d] };
    // tựa game: GÀ lớn, NĂNG và ĐỘNG xếp hai tầng bên cạnh
    if (ngang) cho.tua = [x0 / W * 2 - 1, (x0 + rw * .50) / W * 2 - 1];
    const rong = s => chu[s].a * chu[s].k, tw = ngang ? rw * .60 : rw * .93, hai = .55, f1 = min(tw / (rong('GÀ') + hai * max(rong('NĂNG'), rong('ĐỘNG')) - .03), rh * (ngang ? .50 : .31)), f2 = f1 * hai, wG = rong('GÀ') * f1, w2 = max(rong('NĂNG'), rong('ĐỘNG')) * f2;
    const tx = ngang ? x0 + rw * .035 : x0 + (rw - (wG + w2 - f1 * .03)) / 2, ty0 = y0 + (ngang ? rh * .05 : rh * .028), xa = d + 4.2;
    const dat = (s, cx, cy, f, thay, goc) => ({ s, nx: cx / W * 2 - 1, ny: 1 - cy / Hh * 2, co: f / Hh, thay, goc, xa });
    tua = [dat('GÀ', tx + wG / 2, ty0 + chu['GÀ'].k * f1 / 2, f1, C.son, .02), dat('NĂNG', tx + wG - f1 * .03 + rong('NĂNG') * f2 / 2, ty0 + f1 * .10 + chu['NĂNG'].k * f2 / 2, f2, C.vang, -.02), dat('ĐỘNG', tx + wG - f1 * .01 + rong('ĐỘNG') * f2 / 2, ty0 + f1 * .10 + chu['NĂNG'].k * f2 * .80 + chu['ĐỘNG'].k * f2 / 2, f2, C.diep, .015)];
  }
  function veTua(k) { for (let i = 0; i < 3; i++) { const q = tua[i], e = kep((1 - k) * 1.45 - i * .2, 0, 1); H.dongChu(q.s, q.nx, q.ny + e * (2.1 * e - .30), q.co, q.thay, q.goc + e * (i - 1) * .10, 3900 + i * 3, 1.25, q.xa); } } // ba chữ lần lượt nhún xuống rồi vọt lên khỏi tranh

  // ------------------------------------------------------------------ dựng một ván
  function vanMoi(tranh) {
    S = G.taoVan({ giong: LUU.giong, tranh, hat: (Math.random() * 1e9) | 0, daHoc: LUU.lan > 0 || tranh > 0 });
    D.lamMoi(); D.tMo = now - 9; H.xoa(); E.fx[3] = 0; ga.giong = LUU.giong; ga.trui = 0; ga.non = 0; ga.dc = 0; ga.kieu = 'dung'; ga.mat = 'thuong'; ga.chop = 0; matT = 0; diemHien = 0; nhipLien = 0; quaKy = false; anhNga = null; tuyet = 0; N.vang = false; N.trum = false; N.tranh = tranh; hudMoi();
  }

  // ------------------------------------------------------------------ biểu tượng: máy in tự in từ chính hình trong game rồi tách nền
  const HINH = {};
  function inBieuTuong(ten, co, ve, q) {
    const n = 384; R.coKhung(n / 2, n / 2, 2); const luu = { rev: E.rev.slice(), net: E.net, fx: E.fx.slice(), fog: E.fog.slice() };
    E.rev[0] = E.rev[1] = E.rev[2] = E.rev[3] = q.nhat ? 0 : 1; E.net = 1; E.fx[0] = E.fx[1] = E.fx[2] = E.fx[3] = 0; E.fog[0] = 1e5; E.fog[1] = 2e5; E.bend.fill(0); E.gold[3] = 0; E.gate = null; E.hang[0] = E.hang[1] = 0; E.den.fill(0); E.khoa = true; E.netTo = q.net || 1.5; E.time = 1;
    E.nhin(R, { x: q.x || 0, y: q.y || 0, z: 0, yaw: q.yaw === undefined ? .3 : q.yaw, pitch: q.pitch === undefined ? .14 : q.pitch, d: q.d || 12, fov: q.fov || 14, bx: 0 });
    R.dau(); R.chop = 0; R.da = 0; R.net = 1; R.xa = -1; R.nhan = 0; R.thay = -1; R.bong = true; R.ma = 1; T.reset(); ve(); R.in(E);
    const a = document.createElement('canvas'); a.width = a.height = n; const x = a.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0); const im = x.getImageData(0, 0, n, n), p = im.data; for (let i = 0; i < p.length; i += 4) if (p[i] > 190 && p[i + 1] < 90 && p[i + 2] > 190) p[i + 3] = 0; x.putImageData(im, 0, 0);
    const b = document.createElement('canvas'); b.width = b.height = co; const y = b.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(a, 0, 0, co, co); HINH[ten] = b;
    E.khoa = false; E.netTo = 1; for (let i = 0; i < 4; i++) { E.rev[i] = luu.rev[i]; E.fx[i] = luu.fx[i]; E.fog[i] = luu.fog[i]; } E.net = luu.net;
  }
  const hopCua = m => { const p = R.meshes[m].pos, a = [9, 9, 9], b = [-9, -9, -9]; for (let i = 0; i < p.length; i++) { const k = i % 3; a[k] = min(a[k], p[i]); b[k] = max(b[k], p[i]); } return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 }; };
  // huy hiệu tròn: nền một màu, hình khắc bên trong, viền mực
  function huyHieu(ten, nen, k, dx, dy) { const a = HINH[ten], n = a.width, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), r = n * .455; x.translate(n / 2, n / 2); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = nen; x.fill(); x.save(); x.clip(); x.drawImage(a, -n * k / 2 + dx * n, -n * k / 2 + dy * n, n * k, n * k); x.restore(); x.lineWidth = n * .055; x.strokeStyle = '#2a1c17'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); HINH[ten] = c; }
  function catDau() { // tìm cái đầu trong hình gà đứng rồi cắt vuông quanh nó: giống to hay nhỏ đều vừa huy hiệu
    const a = HINH.gaDau, n = a.width, p = a.getContext('2d').getImageData(0, 0, n, n).data; let y0 = n, y1 = 0; for (let y = 0; y < n; y++) for (let x = Math.floor(n * .56); x < n; x += 2) if (p[(y * n + x) * 4 + 3] > 120) { if (y < y0) y0 = y; y1 = y; }
    const cao = y1 - y0; if (cao < 20) return; let tx = 0, d = 0; for (let y = y0; y < y0 + cao * .28; y++) for (let x = Math.floor(n * .56); x < n; x += 2) if (p[(y * n + x) * 4 + 3] > 120) { tx += x; d++; }
    const s = cao * .52, cx = d ? tx / d : n / 2, c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d').drawImage(a, cx - s * .5, y0 - s * .06, s, s, 0, 0, 160, 160); HINH.gaDau = c;
  }
  function veTranhNho() { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n / 2, n / 2); x.rotate(-.10); x.fillStyle = '#2a1c17'; x.fillRect(-45, -58, 90, 116); x.fillStyle = '#fbf5e6'; x.fillRect(-41, -54, 82, 108); x.fillStyle = '#edb23a'; x.fillRect(-33, -46, 66, 78); x.fillStyle = '#c93a20'; x.beginPath(); x.arc(4, -10, 24, 0, 7); x.fill(); x.drawImage(HINH.gaChay, -35, -42, 72, 72); x.strokeStyle = '#2a1c17'; x.lineWidth = 4; x.strokeRect(-33, -46, 66, 78); x.fillStyle = '#c93a20'; x.fillRect(14, 37, 16, 12); x.fillStyle = '#2a1c17'; x.fillRect(-32, 40, 34, 5); HINH.tranhNho = c; }
  function viecBieuTuong(chiGa) { // danh sách việc nhỏ, mỗi khung hình làm vài cái; chiGa: chỉ vẽ lại những hình có con gà (khi đổi giống)
    const M = R.ten, don = (ten, m, co, o) => () => { o = o || {}; const h = hopCua(M[m]); inBieuTuong(ten, co, () => { T.rz(o.rz || 0).ry(o.ry || 0).rx(o.rx || 0).tr(-h.x, -h.y, 0); if (o.da !== undefined) R.da = o.da; if (o.thay !== undefined) R.thay = o.thay; R.put(M[m]); R.thay = -1; }, { d: h.r * (o.xa || 8.6), net: o.net || 1.3, yaw: o.yaw, pitch: o.pitch }); };
    const con = (ten, co, kieu, o) => () => { const g = G.taoGa(R); g.ma = 1; g.giong = LUU.giong; g.kieu = kieu; for (let i = 0; i < 40; i++) g.capNhat(1 / 60, o.v || 0, o.vy || 0, 1 + i / 60); if (o.pha !== undefined) g.pha = o.pha; g.vay = o.vay || 0; g.mat = o.mat || 'quyet'; g.mo = o.mo || 0; inBieuTuong(ten, co, () => g.ve(0, 0, 0, { huong: o.huong || 0, quayDau: o.quay || 0, net: .62 }), o); };
    const ga4 = [
      con('gaChay', 384, 'chay', LUU.giong === 6 ? { v: 8, pha: .12, x: -.95, y: 1.05, d: 15.5, net: .66, yaw: .32 } : { v: 8, pha: .12, x: -.30, y: .84, d: 11, net: .72, yaw: .32 }), con('gaDau', 384, 'dung', { x: -.10, y: 1.0, d: 11.5, net: .80, yaw: .42, quay: -.1, mat: 'thuong' }), con('gaNhay', 220, 'nhay', { vy: 5, x: -.30, y: .88, d: 11.2, net: 1.05, yaw: .32 }), con('gaTruot', 200, 'truot', { x: -.42, y: .52, d: 11.6, net: 1.05, yaw: .32 }), con('gaLao', 200, 'lao', { x: -.10, y: .80, d: 11.4, net: 1.05, yaw: .32 }),
      () => { catDau(); huyHieu('gaDau', '#edb23a', 1.02, 0, .03); },
      () => veTranhNho(),
    ];
    return chiGa ? ga4 : ga4.concat([
      don('thoc', 'thoc', 96, { rz: .5, xa: 7.6, net: 1.2 }), don('non', 'non', 128, { pitch: .34, xa: 7.6 }), don('ot', 'ot', 128, { rz: .5, xa: 7.8 }), don('banh', 'banhchung', 128, { pitch: .34, yaw: .6, xa: 7.8 }), don('trong', 'trong', 128, { pitch: .30, xa: 7.6 }), don('long', 'longroi', 128, { rz: .5, da: 0, thay: C.luc, xa: 7.6 }),
      () => inBieuTuong('cao', 160, () => V.cao(R, 0, 0, 0, { ma: 1, t: 1, pha: .1, huong: PI }), { x: -.92, y: 1.34, d: 9.4, net: 1.15, yaw: -.1 }), don('meo', 'meo_dau', 160, { net: 1.1, yaw: .1, xa: 8.2 }), () => inBieuTuong('ca', 160, () => V.ca(R, 0, 0, 0, { ma: 1, pha: 0, ty: .5, nghieng: .5 }), { x: -.10, d: 10.4, net: 1.1 }), () => inBieuTuong('qua', 160, () => V.qua(R, 0, 0, 0, { ma: 1, pha: .1, ty: 1 }), { d: 8.8, net: .8 }), don('phao', 'phao', 160, { rz: .35, xa: 9.6 }), don('dua', 'traidua', 160, { rz: .25, xa: 9.0, pitch: .2 }), () => inBieuTuong('coc', 160, () => V.thayDau(R, { nhinX: 0, nhinY: 0 }), { y: .05, d: 13.5, net: 1.1, yaw: .1, pitch: .04 }),
      don('cu', 'cu_dau', 160, { net: 1.05, yaw: -.75, xa: 7.6 }), don('gau', 'gau_dau', 160, { net: 1.05, yaw: -.62, xa: 7.8 }), don('ret', 'ret_dau', 160, { net: 1.05, yaw: -.42, xa: 6.6 }),
      () => { huyHieu('cao', '#f3e6c6', 1.0, 0, .02); huyHieu('meo', '#3f8a63', .98, 0, .02); huyHieu('ca', '#8fc0b8', .92, .02, 0); huyHieu('qua', '#e9a23b', .94, 0, 0); huyHieu('phao', '#edb23a', .88, 0, 0); huyHieu('dua', '#7dbdb4', .86, 0, 0); huyHieu('coc', '#c9b6d6', .98, 0, .02); huyHieu('cu', '#6fae9a', .98, 0, .02); huyHieu('gau', '#5f93bd', .98, 0, .02); huyHieu('ret', '#efb866', 1.0, 0, 0); },
    ]);
  }
  let giongDung = -1; function hinhDung() { // gà đứng, một bản đủ màu và một bản chỉ có nét, cho hàng thứ bậc trong làng (in khi cần tới)
    if (giongDung === LUU.giong) return; giongDung = LUU.giong; for (const [ten, nhat] of [['gaDung', 0], ['gaNet', 1]]) { const g = G.taoGa(R), to = LUU.giong === 6; g.ma = 1; g.giong = LUU.giong; g.kieu = 'dung'; for (let i = 0; i < 40; i++) g.capNhat(1 / 60, 0, 0, 1 + i / 60); g.mat = 'thuong'; inBieuTuong(ten, 256, () => g.ve(0, 0, 0, { net: .62 }), { x: to ? -.8 : -.24, y: to ? 1.2 : 1.0, d: to ? 15 : 10.6, net: nhat ? 1 : .8, yaw: .34, nhat }); } datHinh(); coMan(); veKhung(0);
  }
  let giongHinh = 0; function hinhTheoGiong() { if (giongHinh === LUU.giong) return; giongHinh = LUU.giong; for (const f of viecBieuTuong(true)) f(); datHinh(); coMan(); veKhung(0); } // đổi giống thì hình con gà trên các nút đổi theo
  function datHinh() { const u = {}; for (const el of document.querySelectorAll('[data-hinh]')) { const k = el.dataset.hinh; if (HINH[k]) el.style.backgroundImage = u[k] || (u[k] = `url(${HINH[k].toDataURL()})`); } G.anhHinh = k => u[k] || (u[k] = HINH[k] ? `url(${HINH[k].toDataURL()})` : 'none'); }

  // ------------------------------------------------------------------ mở game
  const nghi = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  async function moGame() {
    const o = [...document.querySelectorAll('#nap li')], buoc = async i => { o[i].classList.add('co'); await nghi(); };
    G.tamTho = G.thoGiay(); await new Promise(x => G.tamTho.toBlob(b => { if (b) document.documentElement.style.setProperty('--tho', `url(${URL.createObjectURL(b)})`); x(); })); // địa chỉ blob: nhúng cả ảnh vào kiểu trang thì mỗi lần tính lại kiểu rất chậm
    B.classList.toggle('cam', NGON.matches || 'ontouchstart' in window); G.giaoViec();
    const phong = document.fonts ? Promise.race([Promise.all([document.fonts.load('40px "Dela Gothic One"', 'GÀ NĂNG ĐỘNG 0123'), document.fonts.load('700 16px "Be Vietnam Pro"', 'Chạy tới đâu')]), new Promise(r => setTimeout(r, 3500))]).catch(() => { }) : Promise.resolve();
    try { R = G.taoMayIn(cv); if (!R) throw new Error('khong co webgl2'); await nghi(); R.khoiTao(); } catch (e) { console.warn('Gà năng động: ' + e.message); return khongVe(); }
    await buoc(0); G.tacGa(R); await buoc(1); G.tacVat(R); await buoc(2); G.tacCanh(R); await buoc(3); G.tacSan(R); await phong; chu = G.khacChu(R); await nghi();
    E = G.taoMoiTruong(); ga = G.taoGa(R); ga.ma = 1; D = G.taoSan(R, E); H = G.taoHieu(R, E, D, chu); H.giam = GIAM.matches; N = G.taoNhac(); const s = document.querySelector('script[src*="gnd-nhac.js"]'); if (window.Worker && s) N.luongPhu(s.src); else N.hong = true;
    coMan(); G.khacLai(); for (const f of viecBieuTuong()) { f(); if (performance.now() - truoc > 40) { truoc = performance.now(); await nghi(); } } giongHinh = LUU.giong; datHinh();
    R.khiMat = () => { if (tt === 'choi' || tt === 'vao') tamNghi(); }; R.khiLai = () => { coMan(); veMoi(); veKhung(0); truoc = performance.now(); }; // máy thu hồi card đồ hoạ: nghỉ chân, có lại thì vẽ tiếp
    coMan(); boCuc(); vanMoi(tranhCho); capNhatCho(); nutAm(); await buoc(4);
    try { R.xongMau(); } catch (e) { console.warn('Gà năng động: ' + e.message); return khongVe(); } E.rev.fill(0); E.net = 0; veMoi(); veKhung(0); await nghi(); $('nap').classList.add('het'); setTimeout(() => { $('nap').hidden = true; }, 600);
    doi('in'); truoc = performance.now(); requestAnimationFrame(khung);
  }
  function veMoi() { R.moi = true; veKhung(0); R.moi = false; } // vẽ mồi một khung có vết xé: máy chuẩn bị sẵn mọi cách vẽ, lần sang tranh đầu tiên khỏi khựng
  function hongMo(e) { console.warn('Gà năng động: không mở được, ' + (e && e.message)); $('nap').hidden = false; $('nap').classList.remove('het'); $('napC').innerHTML = 'Bức tranh bị rách khi đang mở.<br><a href="">Mở lại</a> hoặc <a href="../index.html">về trang chủ</a>'; }
  function khongVe() { $('napC').innerHTML = 'Trình duyệt này không mở được khung tranh.<br>Hãy cập nhật trình duyệt hoặc thử máy khác.<br><a href="../index.html">Về trang chủ</a>'; }

  // ------------------------------------------------------------------ in tranh từng bản: vàng, đỏ, xanh, nâu, rồi bản nét đen
  const BAN = [[.10, .50], [.46, .50], [.82, .50], [1.16, .46], [1.52, .62]]; let banKe = 0, tIn = 0;
  function inTranh(dt) { tIn += dt; for (let i = 0; i < 5; i++) { const k = em((tIn - BAN[i][0]) / BAN[i][1]); if (i < 4) E.rev[i] = k; else E.net = k; if (banKe === i && tIn > BAN[i][0]) { banKe++; D.lac = max(D.lac, H.giam ? 0 : .22); N.tieng('go1', .5, .8 + i * .06); } } return tIn > 2.2; }
  function inXong() { tIn = 9; E.rev.fill(1); E.net = 1; banKe = 5; }
  function inLai() { tIn = 0; banKe = 0; E.rev.fill(0); E.net = 0; }

  // ------------------------------------------------------------------ bảng điều khiển trong lúc chạy (chỉ ghi vào trang khi giá trị đổi)
  const hud = {}, el = {}; for (const i of ['diem', 'lien', 'lienX', 'lienSo', 'lienT', 'cat', 'catM', 'soThoc', 'vatGiup', 'trui', 'trum', 'trungCon', 'tua', 'hoc', 'nutN', 'nutX', 'nutL']) el[i] = $(i);
  const hocB = el.hoc.querySelector('b'), hocS = el.hoc.querySelector('span'), elThoc = el.soThoc.querySelector('b'), elTrui = el.trui.querySelector('s');
  const ghi = (k, v, f) => { if (hud[k] !== v) { hud[k] = v; f(v); } };
  function hudMoi() { for (const k in hud) delete hud[k]; el.vatGiup.textContent = ''; el.trungCon.innerHTML = '<i></i>'.repeat(S.trungMax); el.trum.classList.remove('on'); el.hoc.classList.remove('on'); el.tua.classList.remove('on'); el.lien.classList.remove('on', 'nay'); B.classList.remove('goiN', 'goiX', 'goiL'); bai = null; }
  const nayLai = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  function hudVe(dt) {
    const d = S.tong(); diemHien += (d - diemHien) * min(1, dt * 14); if (d - diemHien < 1) diemHien = d; ghi('diem', Math.floor(diemHien), v => { el.diem.textContent = so(v); });
    ghi('thoc', S.thoc, v => { elThoc.textContent = so(v); });
    const he = S.he(); ghi('lien', S.combo >= 2, v => el.lien.classList.toggle('on', v)); if (S.combo >= 2) { ghi('lienX', he, v => { el.lienX.textContent = '×' + v; el.lien.classList.toggle('x1', v < 2); nayLai(el.lien, 'nay'); }); ghi('lienSo', S.combo, v => { el.lienSo.textContent = v + ' đòn'; }); ghi('lienT', Math.round(kep(S.tCombo / 2.4, 0, 1) * 40), v => { el.lienT.style.transform = `scaleX(${v / 40})`; }); }
    ghi('cat', Math.round(S.nang), v => { el.catM.style.transform = `scaleY(${v / 100})`; }); ghi('catDay', S.vang > 0, v => el.cat.classList.toggle('day', v));
    ghi('trui', S.trui, v => el.trui.classList.toggle('on', v)); if (S.trui) ghi('lot', S.lot, v => { elTrui.style.transform = `scaleX(${v / S.lotMax})`; });
    ghi('trung', S.trung, v => { for (let i = 0; i < el.trungCon.children.length; i++) el.trungCon.children[i].classList.toggle('het', i >= v); });
    const c = S.trum; if (c && !c.xong) { const mau = c.k === 'cao' || G.LA_TRUM_MOI[c.k] ? c.max - c.mau : c.k === 'dua' ? Math.floor((c.dau || 0) / 3) : c.k === 'qua' ? Math.floor((c.dau || 0) / 3) : c.dau || 0; ghi('trumM', mau, v => { [...el.trum.lastElementChild.children].forEach((q, i, a) => q.classList.toggle('mat', i >= a.length - v)); }); } ghi('trumOn', !!(c && !c.xong), v => { el.trum.classList.toggle('on', v); el.trum.parentNode.classList.toggle('coTrum', v); }); ghi('hoi', S.lon > 0 ? 0 : Math.round((1 - S.hoi / G.PH.hoi) * 40), v => { el.nutL.style.setProperty('--h', v / 40); el.nutL.classList.toggle('cho', v < 40); }); N.trum = !!(c && !c.xong);
    for (const [k, t, T0] of [['non', S.non ? 1 : 0, 0], ['ot', S.ot, 6.5], ['banh', S.banh, 8]]) { ghi('v_' + k, t > 0, v => { let q = el.vatGiup.querySelector('.' + k); if (v && !q) { q = document.createElement('div'); q.className = 'vat ' + k; q.style.backgroundImage = G.anhHinh(k); if (T0) q.appendChild(document.createElement('i')); el.vatGiup.appendChild(q); } else if (!v && q) q.remove(); }); if (t > 0 && T0) ghi('vt_' + k, Math.round(t / T0 * 40), v => { const q = el.vatGiup.querySelector('.' + k + ' i'); if (q) q.style.transform = `scaleX(${v / 40})`; }); }
  }
  const TRUM = { cao: ['Cáo già', 4, 'cao'], meo: ['Mèo già đòi lễ', 4, 'meo'], coc: ['Thầy đồ Cóc', 4, 'coc'], dua: ['Mưa dừa', 4, 'dua'], ca: ['Cá chép vượt sóng', 5, 'ca'], qua: ['Đàn quạ', 4, 'qua'], cu: ['Cú chúa', 4, 'cu'], gau: ['Gấu trắng', 4, 'gau'], ret: ['Rết lửa', 4, 'ret'], phao: ['Tràng pháo tép', 0, 'phao'] };
  function hudTrum(k) { const [ten, n, h] = TRUM[k]; el.trum.children[0].style.backgroundImage = G.anhHinh(h); el.trum.children[1].textContent = ten; el.trum.children[2].innerHTML = '<i></i>'.repeat(n); delete hud.trumM; }
  function deTua(nho, to, d) { const q = el.tua.children; q[0].textContent = nho; q[1].textContent = to; q[2].textContent = d > 0 ? '+' + so(d) : ''; q[2].hidden = !(d > 0); nayLai(el.tua, 'on'); H.tran = el.tua.offsetTop + el.tua.offsetHeight + (d > 0 ? 24 : 0); clearTimeout(hTua); hTua = setTimeout(() => { H.tran = 0; }, 2500); } // bảng tên tranh, tiền thưởng đóng triện ngay trên bảng
  let hTua = 0;

  // ------------------------------------------------------------------ luật chơi báo gì thì hình và tiếng đáp lại thế ấy
  const mat = (k, t) => { matK = k; matT = t; }, rung = ms => { if (N.coTieng && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* máy không cho */ } };
  const docMan = () => R.cssH > R.cssW, chuNoi = (s, x, y, o) => { if (!H.banLon()) H.viet(s, x + (docMan() ? .45 : 0), y, docMan() ? 2.2 : 1.3, o); }, soNoi = (d, x, y, o) => { if (d > 0 && !H.banLon()) H.so(d, x, y, docMan() ? 2.2 : 1.3, Object.assign({ co: .40, tre: 0 }, o || {})); };
  const KEU = { M: ['chit', .5, 1], H: ['chit', .4, .72], w: ['quaqua', .5, 1.05], q: ['quaqua', .5, 1], Q: ['quaqua', .5, .92], F: ['oap', .4, 1.5], phao: ['phao', .5, 1.2], B: ['cuc', .5, 1.5], W: ['chamDat', .5, .8], y: ['chamDat', .4, 1.1], b: ['chit', .5, 1.35], s: ['gu', .5, 1.9], t: ['go1', .5, .8], m: ['go1', .6, .7] };
  const keu = k => { const q = KEU[k]; if (q) N.tieng(q[0], q[1], q[2] * r2(.94, 1.08), .03); };
  const XU = {
    nhay(e) { ga.nhun(-2.6); H.bui(e.x, e.y, 3, .9); if (e.lon) { N.tieng('ut', .3, 1.3); return; } N.tieng('cuc', .34, r2(.95, 1.12)); if (e.nhip) { nhipLien++; H.vong(e.x, e.y + .05, .2, .95, .34, C.vang); if (nhipLien % 4 === 0) { chuNoi('ĐÚNG NHỊP!', e.x + .4, e.y + 2.5, { co: .42, thay: C.vang }); N.reo(3, 7, .05, .2); } } else nhipLien = 0; },
    detrung(e) { ga.dap(); H.vong(e.x, e.y + .1, .2, .8, .28, C.diep); H.bui(e.x, e.y, 2, .7); N.tieng('canh', .5, r2(1, 1.15)); N.tieng('cuc', .30, 1.25 + (S.trungMax - e.con) * .10, .02); nayLai(el.nutN, 'x'); },
    hettrung(e) { N.tieng('cuc', .22, .72); H.bui(e.x, e.y + .2, 1, .4); },
    bonhao() { N.tieng('lao', .42, 1.25); mat('quyet', .4); },
    giam(e) { H.vong(e.x, e.y + .06, .2, e.r, .40, C.diep); H.bui(e.x, e.y, 9, 2.3); H.manh(e.x, e.y + .1, 4, 4, C.dat2); H.rung(.36); H.khung(.034); H.phong(-.035); N.tieng('ram', .62, r2(.95, 1.05)); rung(12); },
    chamdat(e) { const m = min(1, e.v / 18); if (m > .25) { H.bui(e.x, e.y, 1 + Math.round(m * 5), .6 + m); ga.nhun(m * 4.4); N.tieng('chamDat', .12 + m * .3, r2(.95, 1.1)); if (S.tranh === 2) H.vong(e.x, .02, .4, 1.2 + m, .5, C.diep); } },
    truot() { N.tieng('quet', .32, r2(1, 1.1)); tBuiTruot = 0; ga.nhun(2.4); },
    trungvo(e) { if (e.nuoc && S.tranh === 8) { H.sao(e.x, -.8, 4, 4, C.nuoc, .16); N.tieng('lua', .2, 1.6); return; } if (e.nuoc) { H.nuoc(e.x, S.tranh === 3 ? -2 : -.9, 5, 4); N.tieng('tom', .22, 1.7); return; } H.manh(e.x, e.y + .15, e.to ? 9 : 4, e.to ? 5 : 3, e.to ? C.luc : C.diep); H.sao(e.x, e.y + .15, e.to ? 8 : 4, e.to ? 6 : 3, C.vang, .16); if (e.to) { H.vong(e.x, e.y + .05, .2, 2.5, .4, C.diep); H.rung(.25); N.tieng('ram', .4, 1.3); } else N.tieng('voTrung', .3, r2(.9, 1.15)); },
    thoc(e) { N.thoc(); H.sao(e.x, e.y, 2, 2.2, C.vang, .13); if (S.thoc % 10 === 0) nayLai(el.soThoc, 'nay'); },
    tronvong(e) { N.reo(5, 5, .055, .3); H.vong(e.x, e.y, 0, 1.5, .5, C.vang, true); H.sao(e.x, e.y, 9, 6); chuNoi('TUYỆT!', e.x + 1, e.y + 1.7, { co: .5, thay: C.vang }); soNoi(e.d, e.x + 1, e.y + 1.1); },
    vo(e) { H.manh(e.x, e.y, 12, 6.5, e.vat === 'K' ? C.da : e.vat === 'R' ? C.tre : e.vat === 'D' ? C.cam : [C.son, C.diep, C.diep, C.son, C.cam, C.rom, C.diep, C.go, C.ac, C.cam][S.tranh]); H.bui(e.x, e.y, 3, 1.2); chuNoi('CHOANG!', e.x + 1.2, e.y + 1.6, { co: .48, thay: C.diep }); soNoi(e.d, e.x + 1.3, e.y + 1.0); N.tieng('voChum', .6, r2(.92, 1.1)); H.khung(.03); H.rung(.20); },
    ha(e) {
      const c = e.cach, x = e.x, y = e.y; if (c === 'dap') { chuNoi('BỤP!', x + 1.5, y + 1.6, { co: .56, thay: C.vang }); H.sao(x, y + .3, 9, 7); H.vong(x, y + .2, .3, 1.3, .3, C.diep, true); H.khung(.048); H.rung(.24); N.tieng('dau', .62, 1 + min(.4, e.combo * .012)); rung(14); }
      else if (c === 'trung') { chuNoi('BỘP!', x + .9, y + 1.5, { co: .50, thay: C.diep }); H.manh(x, y, 5, 5, C.diep); H.sao(x, y, 6, 5, C.vang, .2); H.khung(.03); N.tieng('voTrung', .5); N.tieng('dau', .34, 1.25); }
      else if (c === 'lua') { chuNoi('XÈO!', x + 1.2, y + 1.4, { co: .46, thay: C.cam }); H.bui(x, y, 6, 1.6); H.sao(x, y, 6, 5, C.lua, .2); N.tieng('lua', .4, 1.4); }
      else if (c === 'chieng') { H.sao(x, y, 6, 6); H.bui(x, y, 2, 1); }
      else { chuNoi('RẦM!', x + 1.4, y + 1.5, { co: .46, thay: C.cam }); H.sao(x, y, 7, 7); H.khung(.026); H.rung(.18); N.tieng('dau', .5, .85); }
      soNoi(e.d, x + (c === 'trung' ? 1 : 1.6), y + .95); keu(e.vat === 'F' && e.tr === 4 ? 'phao' : e.vat); if (e.combo > 2 && e.combo % 5 === 0) { N.reo(4, 4 + min(8, e.combo / 5), .045, .24); }
    },
    bat(e) { ga.nhun(-3); mat('cuoi', .5); if (e.vat === 'O') { chuNoi('OẠP!', e.x + .3, e.y + 1, { co: .46, thay: C.luc }); N.tieng('oap', .6, r2(.92, 1.1)); } else if (e.vat === 'S') { chuNoi('PHỊCH!', e.x + .3, e.y + 1, { co: .42, thay: C.rom }); H.manh(e.x, e.y, 10, 5, C.rom, R.ten.ga_cua); H.bui(e.x, e.y - .3, 5, 1.4); N.tieng('quet', .4, 1.4); } else if (e.vat === 'T') { chuNoi('TÙNG!', e.x + .3, e.y + 1, { co: .50, thay: C.son }); H.vong(e.x, e.y - .1, 0, 1.7, .42, C.vang); N.tieng('cai', .85, r2(.98, 1.03)); H.rung(.16); } else if (e.vat === 'h') { H.long(e.x, e.y - .1, 3, 2.4, 3); N.tieng('canh', .5, .85); } else { chuNoi('TÕM!', e.x + .4, e.y + 1.2, { co: .46, thay: C.diep }); H.nuoc(e.x, .1, 10, 6); N.tieng('tom', .5); H.rung(.18); } soNoi(e.d, e.x + .8, e.y + .5, { co: .34 }); },
    suyt(e) { if (!H.banChu()) chuNoi('SUÝT!', e.x - .3, e.y + .5, { co: .42, thay: C.diep }); N.tieng('vut', .42, r2(1.1, 1.3)); mat('so', .35); H.phong(-.02); },
    chieng(e) { chuNoi('BOONG!', e.x + .8, e.y + 1.9, { co: .82, thay: C.vang, T: 1.1 }); for (let i = 0; i < 3; i++) H.hat(R.ten.song, e.x, e.y, 0, 0, 0, 0, .7 + i * .16, 4 + i * 5, { g: 0, kieu: 2, thay: i % 2 ? C.diep : C.vang, rx: PI / 2, tre: i * .07 }); H.nhay(.45); H.rung(.55); H.khung(.085); N.tieng('chieng', .95); N.diu(1.3, .3); rung(30); },
    meodau(e) { chuNoi('MÉO!', max(e.x, S.x) + 2.4, e.y + 1.2, { co: .84, thay: C.son, T: 1 }); soNoi(e.d, e.x + 1, e.y + .9, { co: .5 }); H.sao(e.x, e.y, 13, 9); H.vong(e.x, .06, .2, 2.4, .42, C.diep); H.rung(.62); H.khung(.09); N.tieng('meo', .8, r2(1, 1.1)); N.tieng('dau', .6, .8); rung(30); },
    meothua(e) { thang(e.d); }, quathua(e) { thang(e.d); }, caothua(e) { thang(e.d); }, cocthua(e) { thang(e.d); }, duathua(e) { thang(e.d); },
    cocdau(e) { chuNoi('UI DA!', max(e.x, S.x) + 2.4, e.y + 1.2, { co: .80, thay: C.son, T: 1 }); soNoi(e.d, e.x + 1, e.y + .9, { co: .5 }); H.sao(e.x, e.y, 13, 9); H.vong(e.x, .06, .2, 2.4, .42, C.diep); H.rung(.62); H.khung(.09); N.tieng('oap', .9, .62); N.tieng('dau', .6, .8); rung(30); },
    lao(e) { N.tieng('lao', .62, 1.35); N.tieng('cuc', .4, 1.3); ga.dap(); mat('quyet', .5); H.bui(e.x - .3, e.y, 7, 2.0); H.vong(e.x - .2, e.y + .7, .1, 1.5, .30, C.diep, true); H.long(e.x - .3, e.y + .7, 4, 3, S.vang > 0 ? 7 : LUU.giong); H.phong(.05); H.rung(.18); nayLai(el.nutL, 'x'); rung(15); },
    hetlao(e) { H.bui(e.x, e.y, 3, 1.2); }, laoday() { nayLai(el.nutL, 'day'); N.tieng('mo2', .22, 1.3); }, laocho() { nayLai(el.nutL, 'lac'); N.tieng('mo', .22, .8); },
    gattrung(e) { chuNoi('CỘP!', e.x + .6, e.y + 1.3, { co: .46, thay: C.diep }); H.manh(e.x, e.y + .2, 5, 6, C.diep); N.tieng('go1', .5, 1.2); }, chan(e) { if (!H.banChu()) chuNoi('KENG!', e.x + .8, e.y + 1.4, { co: .5, thay: C.vang }); H.sao(e.x, e.y, 8, 6); H.rung(.2); N.tieng('chap', .5, 1.2); },
    dungdau(e) { chuNoi('RẦM!', e.x + 1.4, e.y + 1.8, { co: .84, thay: C.cam, T: 1 }); H.sao(e.x, e.y, 14, 9); H.vong(e.x, e.y, .2, 2.4, .4, C.diep, true); H.rung(.6); H.khung(.10); N.tieng('dau', .8, .8); N.tieng('ram', .5, 1.2); rung(35); },
    hoarong(e) { H.cham1(.4, .7); H.nhay(.7); H.rung(.7); H.nuoc(e.x + 1.5, .1, 26, 10); N.tieng('rong', 1); N.diu(1.6, .3); manChu('HOÁ RỒNG!', C.vang, e.d); tuyet = 2.6; rung(50); },
    nhat(e) { N.reo(4, 7, .05, .34); H.vong(e.x, e.y + .8, 0, 1.4, .42, C.vang, true); H.sao(e.x, e.y + .9, 8, 5); mat('cuoi', .7); if (e.loai === 'ot') { N.tieng('lua', .4, 1.1, .1); } else if (e.loai === 'banh') { N.tieng('go1', .4); } },
    matnon(e) { H.hat(R.ten.non, e.x, e.y + 1.5, 0, 4, 9, 1.5, 1.3, 1, { g: 20, wz: -11, wx: 5, san: 0, bong: true }); H.sao(e.x + .4, e.y + 1.4, 7, 6); H.khung(.06); H.rung(.42); N.tieng('go1', .7, .8); N.tieng('cuc', .5, .8); mat('xiu', .4); rung(25); },
    truilong(e) { H.long(e.x, e.y + .8, 30, 6.4, S.vang > 0 ? 7 : LUU.giong); chuNoi('QUÁC!', e.x + .7, e.y + 2.2, { co: .80, thay: C.son, T: .95 }); H.sao(e.x + .4, e.y + 1, 7, 6); H.khung(.12); H.rung(.85); H.cham1(.36, .5); N.tieng('quac', .95); N.tieng('ram', .4, 1.2); N.diu(.6, .35); mat('xiu', .55); xam = .75; rung(60); },
    hoisinh(e) { H.long(e.x, e.y + .8, 22, 6, 6); H.vong(e.x, e.y + .8, 0, 3, .6, C.vang, true); H.sao(e.x, e.y + .9, 16, 9, C.lua, .3); H.nhay(.7); H.khung(.14); H.cham1(.35, .6); N.tieng('lua', .8, .8); N.tieng('gay', .7, 1.1, .15); },
    moclong(e) { chuNoi('MỌC LÔNG!', e.x + .4, e.y + 2.4, { co: .48, thay: C.luc, T: 1 }); H.long(e.x, e.y + .9, 10, 3.4, LUU.giong); H.vong(e.x, e.y + .8, 0, 1.7, .45, C.vang, true); ga.nhun(-5); N.reo(7, 3, .05, .32); N.tieng('canh', .5); mat('cuoi', .9); },
    roiho(e) { if (e.tr === 3) { chuNoi('PHỊCH!', e.x + .8, 1.5, { co: .56, thay: C.may }); H.bui(e.x, -1.2, 14, 3.2); N.tieng('canh', .5, .7); } else if (e.tr === 4) { chuNoi('PHỊCH!', e.x + .8, 1.5, { co: .56, thay: C.quang }); H.bui(e.x, -1.4, 10, 2.6); N.tieng('chamDat', .7, .7); } else if (e.tr === 8) { chuNoi('XÈO!', e.x + .8, 1.5, { co: .60, thay: C.cam }); H.sao(e.x, -.6, 14, 8, C.nuoc, .24); H.bui(e.x, -.6, 10, 3); N.tieng('lua', .8, .8); } else { chuNoi('TÕM!', e.x + .8, 1.5, { co: .60, thay: C.diep }); H.nuoc(e.x, -.8, 18, 9); N.tieng('tom', .8); } H.rung(.4); },
    thabe(e) { N.tieng('go1', .5, .7, .1); H.bui(e.x + 6, .1, 5, 1.6); },
    daicat(e) { H.vangBat = true; N.vang = true; manChu('ĐẠI CÁT!', C.vang); H.long(e.x, e.y + .9, 16, 6, 7); H.sao(e.x, e.y + .9, 18, 10); H.khung(.15); H.nhay(.75); H.rung(.55); H.phong(.05); H.cham1(.45, .45); N.tieng('chapdai', .5); N.tieng('gay', .85); N.reo(10, 5, .05, .3); mat('cuoi', 7); rung(50); },
    hetdaicat(e) { H.vangBat = false; N.vang = false; matT = 0; H.sao(e.x, e.y + .8, 9, 5); N.tieng('chap', .3, .8); },
    cuoilon(e) { chuNoi('ỤT ỊT!', e.x + .6, e.y + 2.8, { co: .64, thay: C.thit, T: 1 }); H.bui(e.x, .1, 8, 2.2); H.rung(.35); N.tieng('ut', .8); N.reo(4, 5, .05, .24); mat('cuoi', 7); },
    xuonglon(e) { H.bui(e.x, e.y, 8, 2.2); H.sao(e.x, e.y + .6, 6, 5); N.tieng('ut', .5, 1.15); matT = 0; ga.dap(); },
    chot(e) { soNoi(e.d, e.x + .4, e.y + 2.1, { rieng: 1, co: min(.72, .40 + e.combo * .010), thay: C.vang, T: 1 }); N.reo(min(9, 2 + Math.floor(e.combo / 4)), 5, .045, .26); nayLai(el.diem, 'nay'); },
    dutcombo() { N.tieng('chap', .25, .7); },
    caorap() { N.tieng('gu', .55, 1.45); }, caoluot() { N.tieng('lao', .5, .9); N.tieng('cao', .35, .9); mat('so', .5); }, caonem() { N.tieng('gu', .4, 1.3); }, caovung() { N.tieng('vut', .5, r2(.85, 1)); }, caochui() { const c = S.trum; N.tieng('ram', .4, 1.4); if (c) { H.bui(c.x, .05, 9, 2); H.manh(c.x, .2, 8, 5, C.dat2); } },
    caotroi() { const c = S.trum; N.tieng('voChum', .3, .6); N.tieng('cao', .5, .9); H.rung(.4); if (c) { H.bui(c.x, .1, 10, 2.6); H.manh(c.x, .2, 12, 8, C.dat2); } }, caoho() { N.tieng('cao', .35, .7); },
    sangtranh(e) { const t = G.TRANH[e.tranh]; N.tieng('xe', .8); N.tranh = e.tranh; N.reo(9, 2, .06, .28); deTua(t.phu, t.ten, e.d); H.rung(.25); if (LUU.da.indexOf(e.tranh) < 0) { LUU.da.push(e.tranh); if (e.tranh < 5) LUU.mo = max(LUU.mo, e.tranh); G.luu(); } },
    trum(e) { hudTrum(e.trum); N.tieng('cai', .8); N.tieng('cai', .8, 1, .16); N.tieng('cai', .9, .94, .32); if (e.trum === 'meo') N.tieng('meo', .6, .8, .5); else if (e.trum === 'coc') { N.tieng('oap', .9, .55, .5); N.tieng('cac', .8, .8, .9); N.tieng('cac', .8, .8, 1.1); } else if (e.trum === 'dua') for (let i = 0; i < 3; i++) N.tieng('mo', .6, .7 + i * .1, .4 + i * .16); else if (e.trum === 'cao') N.tieng('gu', .6, 1, .4); else if (e.trum === 'cu') { N.tieng('cuhu', .8, 1, .5); N.tieng('canh', .6, .7, .3); } else if (e.trum === 'gau') N.tieng('gam', .9, 1, .5); else if (e.trum === 'ret') { N.tieng('ret', .8, 1, .5); N.tieng('ram', .4, .8, .4); } else if (e.trum === 'qua') for (let i = 0; i < 4; i++) N.tieng('quaqua', .4, r2(.85, 1.1), .3 + i * .14); },
    caolay() { N.tieng('gu', .6, 1.1); }, caovo() { N.tieng('vut', .5, .8); mat('so', .6); },
    caocham(e) { const c = S.trum; if (c) H.bui(c.x, .05, 8, 2); H.rung(.34); N.tieng('chamDat', .5, .8); void e; }, caolao() { N.tieng('cao', .5, r2(.95, 1.05)); N.tieng('lao', .3); },
    caodau(e) { chuNoi('BỤP!', e.x + 2.1, 3.1, { co: .80, thay: C.vang, T: .95 }); soNoi(e.d, e.x + 2.3, 2.2, { co: .5 }); H.sao(e.x, 1.6, 13, 9); H.manh(e.x, 1.4, 6, 5, C.cam, R.ten.ga_cua); H.rung(.6); H.khung(.095); N.tieng('dau', .75, .85); N.tieng('cao', .6, 1.3, .06); rung(30); }, caobo() { N.tieng('gu', .4, 1.2); },
    // ba trùm của Rừng đêm, Đèo tuyết, Núi lửa
    cuthua(e) { thang(e.d); }, gauthua(e) { thang(e.d); }, retthua(e) { thang(e.d); },
    trumdau(e) { const tr = e.trum; chuNoi(tr === 'gau' ? 'UI DA!' : 'BỤP!', e.x + 2.1, 3.1, { co: .82, thay: C.vang, T: .95 }); soNoi(e.d, e.x + 2.3, 2.2, { co: .5 }); H.sao(e.x, 1.6, 14, 9); if (tr === 'cu') H.long(e.x, 1.4, 14, 5, 3); else H.manh(e.x, 1.4, 8, 6, tr === 'gau' ? C.diep : C.son); H.vong(e.x, .06, .2, 2.4, .42, C.diep); H.rung(.66); H.khung(.10); N.tieng('dau', .8, .8); N.tieng(tr === 'gau' ? 'gam' : tr === 'cu' ? 'cukeu' : 'ret', .7, 1.3, .06); rung(30); },
    trumho(e) { H.rung(.5); H.bui(e.x, .1, 14, 3); N.tieng('chamDat', .7, .6); N.tieng('ram', .4, .9); }, trumsup() { N.tieng('cukeu', .4, .7); },
    cuvo() { N.tieng('canh', .6, .72); }, cukeu(e) { N.tieng('cukeu', .7, r2(.95, 1.08)); mat('so', .5); void e; }, cuhu() { N.tieng('cuhu', .75, r2(.95, 1.05)); }, cubo() { N.tieng('lao', .6, .8); H.phong(.03); }, culong(e) { N.tieng('canh', .6, 1.1); N.tieng('vut', .5, 1.2, .1); H.long(e.x, e.y + 1, 7, 4, 3); },
    gaugam() { N.tieng('gam', .6, r2(1.05, 1.2)); }, gauganh() { N.tieng('gam', .75, .85); mat('so', .5); }, gaudam(e) { chuNoi('RẦM!', e.x + .2, 2.6, { co: .56, thay: C.nuoc2 }); H.bui(e.x, .1, 12, 3); H.manh(e.x, .2, 9, 7, C.diep); H.rung(.62); N.tieng('ram', .75, .8); rung(20); }, gaulan() { N.tieng('lao', .55, .62); N.tieng('ram', .3, 1.5); },
    retkeu() { N.tieng('ret', .5, r2(1.1, 1.25)); }, retlao(e) { N.tieng('ret', .8, .85); N.tieng('lao', .5, .7); H.manh(e.x, .2, 10, 7, C.dat2); H.rung(.4); mat('so', .5); }, rettroi(e) { H.sao(e.x, .2, 12, 7, C.nuoc, .24); H.bui(e.x, .1, 10, 2.6); H.rung(.4); N.tieng('voChum', .4, .55); N.tieng('lua', .4, .8); }, retphun(e) { N.tieng('lua', .55, r2(1.3, 1.5)); H.sao(e.x, e.y, 5, 5, C.lua, .18); }, retdap(e) { chuNoi('RẦM!', e.x + .2, 2.6, { co: .56, thay: C.cam }); H.rung(.62); H.sao(e.x, .2, 12, 8, C.nuoc, .24); N.tieng('ram', .7, .75); }, retcan() { N.tieng('ret', .9, .75); N.tieng('lao', .5, .9, .1); },
    soihu() { N.tieng('hu', .55, r2(.95, 1.1)); mat('so', .5); }, vangmai(e) { N.tieng('go1', .7, .7); N.tieng('quet', .4, 1.4); H.sao(e.x || S.x, .3, 5, 5, C.nuoc2, .16); },
    het(e) { nga(e); },
  };
  function manChu(s, thay, d) { // chữ lớn giữa tranh, kèm số thưởng ngay bên dưới
    const ngang = R.cssW > R.cssH, q = chu[s]; H.donChu(); if (!q) return; const co = min(ngang ? .165 : .12, (ngang ? .84 * R.cssW : R.cssW - 68) / (q.a * q.k * R.cssH)), x = ngang ? .06 : 46 / R.cssW, y = ngang ? .46 : .38, m = { man: true, thay, T: 1.35, goc: -.045 };
    H.viet(s, x, y, 0, Object.assign({ co, net: 1.3 }, m)); if (d > 0) H.so(d, x, y - co * (q.k + .50) - .012, 0, Object.assign({}, m, { co: co * .52, rieng: 1, thay: C.diep }));
  }
  function thang(d) { manChu('THẮNG RỒI!', C.vang, d); N.reo(12, 3, .06, .32); N.tieng('chapdai', .5); N.tieng('gay', .7, 1, .3); H.nhay(.4); tuyet = 2.4; mat('cuoi', 2); }
  let xam = 0, tPhao = 0;
  function phaoHoa(dt) { if (tuyet <= 0) return; tuyet -= dt; tPhao -= dt; if (tPhao > 0) return; tPhao = .15; const k = D.CAM.k; H.hat(R.ten.phaohoa, S.x + r2(-2, 13 - k * 4), S.y * .3 + r2(3.4, 6.6 + k * 4), r2(-4, -1), 0, .4, 0, .85, r2(.9, 1.7), { g: 1, kieu: 1, wz: r2(-1.4, 1.4), net: .3, thay: [C.vang, C.den, C.hong, C.lua][Math.floor(Math.random() * 4)] }); N.tieng('phao', .16, r2(.8, 1.3)); }

  let tRong = 0, rongUot = 0; // rồng bay: rẽ nước lúc vọt lên, rắc vàng và mây dọc đường
  function rongTuon(dt) {
    const q = D.dauRong; if (!q) { rongUot = 0; return; } const [x, y, z, u, tx, ty, tz] = q, M = R.ten, vx = 8 * S.tempo;
    if (!rongUot && y > -1.2) { rongUot = 1; for (let i = 0; i < 34; i++) { const a = r2(0, 6.28), v = r2(2, 6); H.hat(M.longdo, x + cos(a) * .8, -.9, z + sin(a) * .8, vx * .8 + cos(a) * v, r2(5, 13), sin(a) * v, r2(.6, 1.1), r2(.22, .5), { g: 19, sy: 1.4, thay: i % 3 ? C.nuoc2 : C.diep }); } for (let i = 0; i < 3; i++) H.vong(x + i * .8, -.92, z, 2.4 + i * 1.3, .8 + i * .2, C.diep); N.tieng('tom', .8, .7); H.rung(.4); }
    tRong += dt; while (tRong > .024) { tRong -= .024; const i = Math.floor(Math.random() * 4); H.hat(i ? M.sao : M.bui, x - tx * 1.2 + r2(-.7, .7), y - ty * 1.2 + r2(-.7, .7), z - tz * 1.2 + r2(-.5, .5), vx * .62 - tx * 2 + r2(-1, 1), -ty * 2 + r2(-.6, 1.2), r2(-1, 1), r2(.6, 1.2), i ? r2(.16, .42) : r2(.18, .34), i ? { g: 2.2, k: .8, wz: r2(-6, 6), rz: r2(0, 6), thay: i === 1 ? C.den : C.vang } : { g: -.4, k: .8, kieu: 1, thay: C.diep }); }
  }

  // ------------------------------------------------------------------ bài học đầu tiên: tới chỗ cần làm thì tranh chậm lại chờ người chơi
  let bai = null, tBai = 0, chamHoc = 1;
  const cam = () => B.classList.contains('cam');
  const BAI = {
    nhay: { c: 'Chạm bên phải để nhảy', p: 'Nhấn phím cách để nhảy', phu: '', goi: 'goiN', cham: 1, khi: () => S.dat && gan('CKRO', 3.0), xong: () => !S.dat, lo: () => !gan('CKRO', 3.6), het: 99 },
    trung: { c: 'Chạm lần nữa để thả trứng', p: 'Nhấn lần nữa để thả trứng', phu: 'Mỗi quả trứng hất gà bay cao thêm', goi: 'goiN', cham: 1, khi: () => LUU.hoc.nhay && !S.dat && S.vy < 3 && S.vy > -4 && S.y > 1 && S.trung > 0, xong: () => S.trung < S.trungMax, het: 3.2 },
    dap: { c: 'Nhảy lên đầu nó!', p: 'Nhảy lên đầu nó!', phu: 'Đạp trúng thì bật lên, chuỗi đòn càng dài điểm càng cao', goi: 'goiN', cham: 0, khi: () => S.dat && gan('MB', 5.4), xong: () => S.dem.dap > 0, het: 2.6 },
    truot: { c: 'Chạm bên trái để trượt bụng', p: 'Nhấn phím mũi tên xuống để trượt bụng', phu: '', goi: 'goiX', cham: 1, khi: () => S.dat && gan('Xw', 3.3), xong: () => S.truot > 0, lo: () => !gan('Xw', 3.9), het: 99 },
    luon: { c: 'Giữ để xoè cánh lượn', p: 'Giữ phím cách để xoè cánh lượn', phu: '', goi: 'goiN', cham: 1, khi: () => LUU.hoc.nhay && !S.dat && !S.trui && S.vy < 0 && S.vy > -6 && S.y > .7 && S.suc > .5 && hoDuoi() > 2.2, xong: () => S.luon, het: 2.4 },
    bo: { c: 'Đang bay, chạm bên trái để bổ nhào', p: 'Đang bay, nhấn mũi tên xuống để bổ nhào', phu: 'Dập vỡ mọi thứ quanh chỗ đáp', goi: 'goiX', cham: 0, khi: () => LUU.hoc.trung && LUU.hoc.dap && !S.dat && S.y > 2 && S.x > 200, xong: () => S.bo, het: 2.4 },
    lao: { c: 'Chạm nút Lao để húc thẳng tới', p: 'Nhấn phím mũi tên phải để lao đầu', phu: 'Lướt qua hố, húc vỡ vật cản. Dùng xong phải chờ hồi sức', goi: 'goiL', cham: 1, mot: 1, khi: () => LUU.hoc.nhay && LUU.hoc.truot && S.dat && S.hoi <= 0 && S.lao <= 0 && S.x > 150 && gan('CKR', 5.2), xong: () => S.lao > 0, lo: () => !S.dat || !gan('CKR', 6), het: 99 },
    trum: { c: 'Nó đang hở! Đánh đi!', p: 'Nó đang hở! Đánh đi!', phu: 'Nhảy lên đầu, thả trứng hoặc lao vào', goi: 'goiN', cham: 0, khi: () => ho() > 1.5 && ho() < 9, xong: () => ho() < 0, het: 2.4 },
  };
  function ho() { const c = S.trum; if (!c || c.xong) return -1; if (c.k === 'cao' || G.LA_TRUM_MOI[c.k]) return c.tt === 'ho' ? c.r : -1; for (const e of S.vat) if (e.k === 'E' && !e.c && e.ha > .6) return e.x - S.x; return -1; } // trùm đang hở và cách gà bao xa
  function gan(loai, tam) { for (const e of S.vat) { if (e.c || loai.indexOf(e.k) < 0) continue; const d = e.x - S.x; if (d > .5 && d < tam && e.y < 1) return true; } return false; }
  function hoDuoi() { let x = S.x, n = 0; while (n < 14) { let co = false; for (const d of S.doan) if (x > d.x0 && x < d.x1) co = true; if (co) return n; n += .5; x += .5; } return n; }
  function hocBai(dt) {
    if (bai) { const b = BAI[bai]; tBai += dt; const lo = !b.xong() && b.lo && b.lo(); if (b.xong() || lo || tBai > b.het) { if (!lo || b.mot) LUU.hoc[bai] = 1; bai = null; /* vật cản đã qua mà chưa làm được thì lần sau nhắc lại */ el.hoc.classList.remove('on'); B.classList.remove('goiN', 'goiX', 'goiL'); G.luu(); } }
    else if (S.vang <= 0 && S.lon <= 0) for (const k in BAI) if (!LUU.hoc[k] && BAI[k].khi()) { bai = k; tBai = 0; const b = BAI[k]; hocB.textContent = cam() ? b.c : b.p; hocS.textContent = b.phu; G.khacLai(el.hoc); el.hoc.classList.add('on'); B.classList.add(b.goi); break; }
    const m = bai && BAI[bai].cham ? .045 : 1; chamHoc += (m - chamHoc) * min(1, dt * (m < 1 ? 14 : 26));
  }

  // ------------------------------------------------------------------ một khung hình
  function dangGa() {
    ga.trui = S.trui ? 1 : 0; ga.non = S.non ? 1 : 0; ga.dc = S.vang > 0 ? 1 : 0;
    ga.kieu = tt === 'nga' || S.het ? 'nga' : S.lon > 0 ? 'cuoi' : S.lao > 0 ? 'lao' : S.bo ? 'bo' : S.dat ? (S.truot > 0 ? 'truot' : 'chay') : S.luon ? 'luon' : 'nhay';
    ga.mat = matT > 0 ? matK : S.trui ? 'so' : S.vang > 0 ? 'cuoi' : 'quyet'; if (S.het) ga.mat = 'xiu';
  }
  let tNga = 0;
  function veGa() {
    const o = {}; let y = S.y; if (tt === 'nga') { o.lon = chuNga ? .62 : -min(tNga, 1.2) * 7.4; o.tamLon = 1; } else if (tt === 'cho' || tt === 'in' || tt === 'giong') { o.huong = -.16; o.quayDau = -.16 + liecX * .5; }
    if (S.lon > 0) { T.reset(); V.lon(R, S.x, S.y, 0, { ma: 70, pha: S.t * 2, ty: 1.05 }); y += 1.12 + abs(sin(S.t * 4 * PI)) * .07; }
    if (S.mien > 0 && S.vang <= 0 && S.lon <= 0 && !S.het && dangChay() && sin(now * 40) > .2) ga.chop = .6; else ga.chop = 0;
    if (S.ot > 0) o.trenDau = () => { const k = 1 + sin(now * 37) * .16 + sin(now * 61) * .1; T.push().tr(.24, -.10, 0).rz(sin(now * 23) * .10).sc(.62 * k, .70 * (2 - k), .8); const m = R.ma; R.ma = m + 40; R.da = 0; R.put(R.ten.nguon_lua); R.ma = m; T.pop(); };
    T.reset(); ga.ve(S.x, y, 0, o);
  }
  let gioLao = 1, tVetLao = 0;
  let khoDuoi = 0; // đuôi phượng dài gấp đôi: máy quay lùi lại cho lọt khung tranh
  function veKhung(dt, q) {
    if (!q) q = can > .001 ? Object.assign({ can }, cho, { d: cho.d * (1 + .17 * khoDuoi), nx: cho.nx + .22 * khoDuoi * (docMan() ? 1 : .3) }) : null;
    D.ve(S, ga, dt, now, q); veGa();
    H.ve(dt, dangChay() || tt === 'nga' ? S : null, now, { lua: S.combo >= 10 || S.vang > 0, net: H.giam ? 0 : S.lao > 0 ? .95 : S.vang > 0 ? .55 : S.bo ? .7 : S.luon ? .22 : S.lon > 0 ? .4 : 0 });
    if (tuaK > .001) veTua(tuaK); if (chuNga) { const q = chu['QUẠC!']; if (q) H.dongChu('QUẠC!', R.cssW > R.cssH * 1.2 ? .52 : .46, R.cssW > R.cssH * 1.2 ? .56 : .60, min(.17, .48 * R.cssW / (q.a * q.k * R.cssH)), C.son, .10, 3950, 1.2, E.q.d * .55); }
    E.fx[3] = max(0, xam); R.in(E);
  }
  let tuaK = 1, chuNga = false, hongNhac = false, chamCuoi = 0;
  const CAP_GA = (dt, v, vy) => { const n = max(1, Math.ceil(dt * 100)); for (let i = 0; i < n; i++) ga.capNhat(dt / n, v, vy, now); };

  function khung(ts) {
    requestAnimationFrame(khung); if ((tt === 'cho' || tt === 'giong') && ts - truoc < (now - chamCuoi > 12 && gaGay <= 0 ? 30 : 10.5)) return; // màn chờ: tối đa 90 khung một giây, để yên một lúc thì còn 30
    const tho = (ts - truoc) / 1000; truoc = ts; if (!(tho > 0) || R.mat) return; doMay(tho); const dt = min(tho, 1 / 15);
    if (N.hong && !N.du) N.du = !N.chuanBi(4);
    if (dung || phu) { if (canVe && !phu) { canVe = false; veKhung(0); } return; } const veLai = canVe; canVe = false;
    now += dt; tTt += dt; if (matT > 0) matT -= dt; if (xam > 0 && tt !== 'nga') xam = max(0, xam - dt * 1.9);
    if (tt === 'in') { if (inTranh(dt)) { inXong(); doi('cho'); } }
    if (tt === 'cho' || tt === 'in' || tt === 'giong') { chayCho(dt); return; }
    if (tt === 'ket') { if (tTt < .2 || veLai) veKhung(dt); return; }
    // ---- đang chạy
    if (tt === 'vao') { can = max(0, can - dt / tVao); tuaK = max(0, tuaK - dt * 2.4); if (can <= 0) doi('choi'); }
    let f = 1; if (doc0 > 0) { doc0 = max(0, doc0 - dt); f = em(1 - doc0 / .6); } if (tiep > 0) { tiep = max(0, tiep - dt); f *= .4 + .6 * em(1 - tiep / .6); }
    if (tt === 'choi' || tt === 'vao') hocBai(dt); f *= chamHoc; gioLao += ((S.lao > 0 && !S.het ? 2.1 : 1) - gioLao) * min(1, dt * 20); f *= gioLao; // lao đầu: cả thế giới tua nhanh trong chốc lát
    const g = H.gio(dt, S.tempo * f); if (g > 0 && tt !== 'nga') { const n = max(1, Math.ceil(g * 120)), h = g / n; for (let i = 0; i < n && !S.het; i++) { S.buoc(h); xuLy(); } } else if (g > 0) { tNga += g; S.buoc(g); }
    dangGa(); if (S.truot > 0 && S.dat) { tBuiTruot -= g; if (tBuiTruot <= 0) { tBuiTruot = .05; H.bui(S.x - .4, S.y, 1, .8); } }
    if (S.lao > 0 && g > 0) { tVetLao -= g; if (tVetLao <= 0) { tVetLao = .05; H.bui(S.x - .6, S.y + (S.dat ? 0 : .5), 1, 1.2); H.sao(S.x - .5, S.y + .7, 1, 2, C.vang, .16); } }
    if (g > 0) CAP_GA(g, 8, S.vy); phaoHoa(dt); rongTuon(dt); hudVe(dt);
    if (!quaKy && LUU.ky > 500 && S.tong() > LUU.ky) { quaKy = true; deTua('Vượt kỷ lục cũ', so(LUU.ky) + ' điểm'); N.reo(9, 6, .05, .3); }
    N.muc = S.vang > 0 ? 3 : S.combo >= 8 || S.tempo > 1.12 ? 2 : 1; const m = S.tranhTai(S.x); if (tt !== 'nga' && !hongNhac) try { N.chay(dt, (S.t + H.no) * 2, max(.15, 2 * S.tempo * f), max(0, m.x) / 4); } catch (e) { hongNhac = true; console.warn('Gà năng động: tắt nhạc vì lỗi, ' + e.message); }
    if (tt === 'nga') { if (!anhNga && tNga > (S.lyDo === 'ho' ? .26 : .17)) anhNga = chup(); if (tTt > 1.25) { if (!anhNga) anhNga = chup(); doi('ket'); ket(); return; } } // đổi trạng thái trước: ghi sổ và gửi điểm đúng một lần dù khâu in có lỗi
    veKhung(dt);
  }
  function xuLy() { if (!S.ev.length) return; const e = S.ev; S.ev = []; for (const q of e) { const f = XU[q.k]; if (f) f(q); } }

  // màn chờ: gà thở, liếc theo ngón tay, thi thoảng gáy
  function chayCho(dt) {
    N.kieu = N.kieu === 'im' ? 'cho' : N.kieu; N.chay(dt, 0, 0, 0); tGay -= dt; if (tGay <= 0 && tt === 'cho') gay(); if (gaGay > 0) gaGay -= dt; liecX *= 1 - min(1, dt * .5);
    ga.kieu = gaGay > 0 ? 'gay' : 'dung'; ga.mat = gaGay > 0 ? 'cuoi' : 'thuong'; ga.liec += (liecX - ga.liec) * min(1, dt * 7); CAP_GA(dt, 0, 0); khoDuoi += ((ga.giong === 6 ? 1 : 0) - khoDuoi) * min(1, dt * 7); veKhung(dt);
  }
  function gay() { // từng tiếng "ò ó o o!" bật ra khỏi mỏ theo đúng nhịp gáy, bay chéo lên góc tranh
    tGay = r2(7, 11); gaGay = 1.75; ga.dap(); N.tieng('gay', .5); const W = R.cssW, Hh = R.cssH, k = $('khung'), m = E.chieu(R, .43, 1.74, 0), q = tua[2], ngang = W > Hh; if (!chu['Ò'] || !q) return;
    const xP = k.offsetLeft + k.offsetWidth - 12, tran = ngang ? k.offsetTop + 16 : (1 - q.ny) / 2 * Hh + q.co * chu['ĐỘNG'].k * Hh / 2 - 3, yA = m[1] - 5; let f = 46, xA = 0, dx = 0, dy = 0;
    for (; f > 20; f--) { xA = m[0] + 6 + f * .36; dx = xP - f * .75 - xA; dy = Math.sqrt(max(0, f * f * 8.1 - dx * dx)); if (yA - dy > tran + f * .66) break; } // chữ to hết mức mà vẫn lọt giữa mỏ gà, tựa game và mép tranh
    ['Ò', 'Ó', 'O', 'O!'].forEach((c, i) => { const u = [0, .275, .585, 1][i], g = f * (.80 + .115 * i); H.viet(c, (xA + dx * u) / W * 2 - 1, 1 - (yA - dy * u) / Hh * 2, 0, { man: true, nho: 1, co: g / Hh, thay: i === 3 ? C.vang : C.diep, T: 2.0 - i * .1, t: -[0, .21, .42, .80][i], goc: [.20, .02, .16, .03][i], troi: .02 }); });
  }

  // ------------------------------------------------------------------ vào chạy, ngã, kết ván
  let tVao = 1.1, doc0 = 0;
  function batDau(nhanh) {
    N.mo(); dongPhu(true); nangNet(); if (nhanh || S.x > .1 || S.tranh !== tranhCho || ga.giong !== LUU.giong || S.giongVan !== LUU.giong) { vanMoi(tranhCho); S.giongVan = LUU.giong; }
    inXong(); $('ket').hidden = true; can = nhanh ? .55 : 1; tVao = nhanh ? .7 : 1.1; tuaK = nhanh ? 0 : 1; doc0 = .6; gioLao = 1; dung = false; tiep = 0; chamHoc = 1; xam = 0; tNga = 0; N.kieu = 'choi'; N.tranh = tranhCho; N.lamLai(); N.tieng('gay', .8, 1.04); N.tieng('con', .30, 1, .1); N.tieng('con', .34, 1, .22); N.tieng('cai', .40, 1, .34); ga.dap(); H.bui(S.x, 0, 7, 1.8); H.long(S.x, .8, 4, 3, LUU.giong);
    doi('vao'); if (nhanh) deTua(G.TRANH[tranhCho].phu, G.TRANH[tranhCho].ten); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  function nga(e) {
    thaHet(); doi('nga'); tNga = 0; chamHoc = 1; S.vy = S.y < -.4 ? 15 : 10; H.long(e.x, e.y + .8, S.trui ? 5 : 26, 7, LUU.giong); H.sao(e.x + .4, e.y + 1, 12, 8); H.donChu(); H.tran = 0; el.tua.classList.remove('on'); chuNoi('QUẠC!', e.x + (R.cssW > R.cssH ? 3.1 : 1.4), max(e.y, 0) + 2.7, { co: .9, thay: C.son, T: 1.2 }); H.khung(.17); H.rung(1); H.cham1(.30, .9); xam = .92; N.kieu = 'im'; N.tieng('quac', 1, .82); N.tieng('ram', .8, .8); N.tieng('chapdai', .4, .8, .05); rung(120); el.hoc.classList.remove('on'); B.classList.remove('goiN', 'goiX', 'goiL'); bai = null;
  }
  // in lại đúng khoảnh khắc ngã ở khổ tờ tranh (cùng một nhịp xử lý nên màn hình không nháy)
  function chup() {
    const ngang = R.cssW > R.cssH, w = 988, h = ngang ? 640 : 1000, cu = [R.cssW, R.cssH, R.tyLe], x0 = xam, net = H.net, cy = D.cy; R.coKhung(w / 2, h / 2, 2); xam = 0; E.fx[0] = 0; E.netTo = 1.15; let anh = null;
    try { H.giauChu = true; tuaK = 0; chuNga = true; const cao = max(0, S.y - 1.4); veKhung(0, { can: 1, yaw: .30, pitch: .12 + min(.14, cao * .05), d: ngang ? 5.7 : 5.1, nx: ngang ? -.22 : -.16, ny: ngang ? -.24 : -.18, y: max(S.y, -.3) + .75, troi: [.12, .085, .075] }); anh = document.createElement('canvas'); anh.width = w; anh.height = h; anh.getContext('2d').drawImage(cv, 0, 0, w, h); } catch (e) { console.warn('Gà năng động: không in được tờ tranh, ' + e.message); }
    H.giauChu = false; chuNga = false; xam = x0; H.net = net; D.cy = cy; E.fx[0] = 1; E.netTo = 1; R.coKhung(...cu); return anh || document.createElement('canvas');
  }
  // ghi sổ một ván: kỷ lục, thóc, việc làng, bảng điểm. Bỏ dở giữa chừng cũng ghi để không mất công chạy
  function ghiVan() {
    const diem = S.tong(), ky = diem > LUU.ky, xa = Math.floor(S.x), dem = Object.assign({}, S.dem, { xa, comboMax: S.comboMax }), bac = G.bacLang().i, thoc = S.thoc + Math.round(S.thoc * bac * .1);
    const viec = LUU.viec.map(v => { const q = G.doViec(v, dem); if (q.ti >= 1 && !v.xong) { v.xong = 1; LUU.soViec++; LUU.xong[v.ma] = (LUU.xong[v.ma] || 0) + 1; LUU.thoc += q.thuong; q.xong = true; } return q; });
    for (const k in dem) if (typeof dem[k] === 'number') LUU.tong[k] = (LUU.tong[k] || 0) + dem[k];
    LUU.lan++; LUU.thoc += thoc; LUU.xa = max(LUU.xa, xa); if (ky) LUU.ky = diem; if (viec.some(v => v.xong)) LUU.viecMoi = 1; G.giaoViec(); G.luu();
    try { if (window.Scores && diem > 0) window.Scores.submit('ganangdong', diem); } catch (e) { console.warn('Gà năng động: chưa gửi được điểm, ' + e.message); }
    const moi = G.bacLang(); return { diem, ky, xa, viec, thoc, len: moi.i > bac ? moi : null };
  }
  const boVan = () => { if (S && !S.het && !S.daGhi && S.x > 30) { S.daGhi = true; ghiVan(); } };
  function ket() {
    const { diem, ky, xa, viec, thoc, len } = ghiVan(); B.classList.toggle('coViec', viec.some(v => v.xong));
    let ten = ''; try { ten = (localStorage.getItem('player_name') || '').trim(); } catch (e) { /* bộ nhớ bị chặn */ }
    const to = G.inTranh(anhNga, { diem, xa, tranh: G.TRANH[S.tranh].ten + (S.vong ? `, vòng ${S.vong + 1}` : ''), loi: G.loiDe(S.lyDo, ky, S.thoc), ky, ten }, $('anhKet')); to.setAttribute('aria-label', `Bức tranh của ván vừa rồi: ${so(diem)} điểm, ${so(xa)} mét${ky ? ', kỷ lục mới' : ''}`);
    $('ketD').firstElementChild.textContent = so(diem); $('ketSo').innerHTML = `<li><b><i class="hinh" style="background-image:${G.anhHinh('thoc').replace(/"/g, '&quot;')}"></i>${so(thoc)}</b>thóc mang về</li><li><b>${so(S.comboMax)}</b>đòn liền nhau</li><li><b>${ky ? 'Mới!' : so(LUU.ky)}</b>kỷ lục</li>`;
    if (len) viec.splice(viec.findIndex(v => !v.xong), viec.some(v => !v.xong) ? 1 : 0);
    $('ketViec').innerHTML = (len ? `<li class="len"><span>Lên bậc mới: ${len.ten}</span><b>thóc +${len.i * 10}%</b></li>` : '') + viec.map(v => `<li class="${v.xong ? 'xong' : ''}" style="--t:${v.ti.toFixed(3)}"><span>${v.cau}</span><b>${v.xong ? '+' + v.thuong + ' thóc' : so(v.co) + '/' + so(v.den)}</b></li>`).join('');
    doi('ket'); const k = $('ket'); k.hidden = false; k.classList.add('khoa'); setTimeout(() => k.classList.remove('khoa'), 900); requestAnimationFrame(() => requestAnimationFrame(() => { for (const li of $('ketViec').children) li.style.setProperty('--ti', li.style.getPropertyValue('--t')); })); G.khacLai(k); N.tieng('xe', .5, 1.2); N.tieng('go1', .7, .7, .5); if (ky) N.reo(9, 5, .07, .3); if (viec.some(v => v.xong)) N.tieng('trong' in N.mau ? 'trong' : 'cai', .5, 1, .7); N.kieu = 'im';
  }
  function veSan() { $('ket').hidden = true; dongPhu(true); dung = false; can = 1; tuaK = 1; xam = 0; coMan(); boCuc(); vanMoi(tranhCho); inXong(); N.kieu = 'cho'; N.lamLai(); tGay = 1.2; doi('cho'); capNhatCho(); veNut($('nutChay')); }
  function capNhatCho() { $('kyCho').textContent = so(LUU.ky); $('thocCho').textContent = so(LUU.thoc); $('thocGiong').textContent = so(LUU.thoc); $('chamViec').hidden = !LUU.viecMoi; }

  // ------------------------------------------------------------------ tạm nghỉ
  function tamNghi() { if (tt !== 'choi' && tt !== 'vao') return; if (dung) return; dung = true; thaHet(); S.thaNhay(); S.thaXuong(); N.ngu(true); $('nghi').hidden = false; G.khacLai($('nghi')); nutAm(); $('chayTiep').focus({ preventScroll: true }); }
  function chayTiep() { if (!dung) return; dung = false; $('nghi').hidden = true; N.ngu(false); N.mo(); tiep = .6; truoc = performance.now(); if (document.activeElement) document.activeElement.blur(); }
  function nutAm() { $('batNhac').setAttribute('aria-pressed', N.coNhac); $('batTieng').setAttribute('aria-pressed', N.coTieng); $('nghiNhac').setAttribute('aria-pressed', N.coNhac); $('nghiTieng').setAttribute('aria-pressed', N.coTieng); $('nghiNhac').textContent = 'Nhạc: ' + (N.coNhac ? 'bật' : 'tắt'); $('nghiTieng').textContent = 'Tiếng: ' + (N.coTieng ? 'bật' : 'tắt'); }
  const batTat = k => { N.mo(); N.dat(k, k === 'nhac' ? !N.coNhac : !N.coTieng); nutAm(); if (k === 'tieng' && N.coTieng) N.tieng('cuc', .5); };

  // ------------------------------------------------------------------ các tấm phủ: bộ tranh, việc làng
  let phu = null, goiTu = null, banPhim = false; const veNut = n => { if (banPhim && n && n.focus) n.focus({ preventScroll: true }); else if (document.activeElement) document.activeElement.blur(); };
  function moPhu(id) { N.mo(); goiTu = banPhim ? document.activeElement : null; phu = $(id); phu.hidden = false; B.classList.add('coPhu'); G.khacLai(phu); N.tieng('xe', .22, 1.5); const d = phu.querySelector('.dong'); if (d) d.focus({ preventScroll: true }); }
  function dongPhu(im) { if (!phu) return; phu.hidden = true; phu = null; B.classList.remove('coPhu'); canVe = true; truoc = performance.now(); if (!im) { N.tieng('go1', .3); if (goiTu) veNut(goiTu); else if (document.activeElement) document.activeElement.blur(); } }
  const anhTranh = [];
  function inTo(i, X0) { // in một tờ thu nhỏ của bức tranh thứ i: chưa tới thì chỉ có bản nét
    const mo = LUU.da.indexOf(i) >= 0, khoa = i + (mo ? 'm' : 'k') + LUU.giong; if (anhTranh[i] && anhTranh[i].khoa === khoa) return anhTranh[i];
    const w = 252, h = 316, cu = [R.cssW, R.cssH, R.tyLe], S0 = S, luu = { rev: E.rev.slice(), net: E.net, can, tuaK, xam, kieu: ga.kieu, mat: ga.mat, tt }; R.coKhung(w, h, 1.6);
    try {
      S = G.taoVan({ giong: LUU.giong, tranh: i, hat: 11 + i, daHoc: 1 }); const X = X0 || [38, 38, 62, 62, 30, 38, 38, 38, 38, 38][i]; while (S.x < X) { S.mien = 9; S.trui = false; S.nang = 0; if (!S.dat && S.y < -.4) { S.y = 0; S.vy = 0; S.dat = true; } S.buoc(1 / 60); S.het = false; } S.ev.length = 0; S.mien = 0; S.bamNhay(); for (let k = 0; k < 13; k++) S.buoc(1 / 60); S.ev.length = 0;
      E.rev.fill(mo ? 1 : 0); E.net = 1; E.netTo = .6; E.fx2[2] = mo ? 0 : 1; xam = 0; tuaK = 0; D.lamMoi(); D.tMo = -99; D.hien = true; H.giauChu = true; tt = 'choi'; dangGa(); CAP_GA(.4, 8, S.vy); const q = { can: 1, yaw: .46, pitch: .15, d: 10.4, nx: -.20, ny: -.52, y: .15, troi: [.13, .115, .078] }; veKhung(0, q); veKhung(0, q);
      const c = document.createElement('canvas'); c.width = Math.round(w * 1.6); c.height = Math.round(h * 1.6); c.getContext('2d').drawImage(cv, 0, 0); c.khoa = khoa; anhTranh[i] = c;
    } finally { D.hien = false; H.giauChu = false; E.netTo = 1; E.fx2[2] = 0; S = S0; tt = luu.tt; E.rev.splice(0, 4, ...luu.rev); E.net = luu.net; can = luu.can; tuaK = luu.tuaK; xam = luu.xam; ga.kieu = luu.kieu; ga.mat = luu.mat; dangLai(); R.coKhung(...cu); D.lamMoi(); D.tMo = -99; canVe = true; }
    return anhTranh[i];
  }
  function dangLai() { ga.trui = 0; ga.non = 0; ga.dc = 0; ga.vay = 0; }
  async function moBo() {
    if (tt !== 'cho' || phu) return; moPhu('bo'); const day = $('day'); day.innerHTML = G.THU.map((i, n) => { const t = G.TRANH[i], chua = LUU.da.indexOf(i) < 0; return `<article class="to3${chua ? ' khoa' : ''}" style="--g:${[-1.2, .9, -.7, 1.1, -1, .8, -.9, 1, -.8, .7][n]}deg;--n:${n}"><i class="soi"></i><div class="du"><div class="giay3"><canvas width="252" height="316" role="img" aria-label="${t.ten}${chua ? ', chưa tô màu' : ''}"></canvas><h3>${t.ten}</h3><p>${t.phu}</p></div></div>${chua ? '<button class="nut" disabled data-khac="#e6d5a8 3 8">Chưa chạy tới</button>' : `<button class="nut${i === tranhCho ? '' : ' son'}" data-no-scene data-tranh="${i}" data-khac="${i === tranhCho ? '#fbf5e6' : '#c93a20'} 3.5 8">${i === tranhCho ? 'Đang chọn' : 'Chạy từ đây'}</button>`}</article>`; }).join('');
    G.khacLai(day); const o = day.children[G.VI(tranhCho)]; if (o) day.scrollLeft = o.offsetLeft - (day.clientWidth - o.offsetWidth) / 2;
    const thu = [...G.TRANH.keys()].sort((a, b) => abs(G.VI(a) - G.VI(tranhCho)) - abs(G.VI(b) - G.VI(tranhCho))); for (const i of thu) { await nghi(); if (phu !== $('bo')) return; const a = inTo(i), o3 = day.children[G.VI(i)], c = o3 && o3.querySelector('canvas'); if (!c) return; c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); }
  }
  function chonTranh(i) { dongPhu(true); if (i !== tranhCho) { tranhCho = i; vanMoi(i); inLai(); doi('in'); } }
  function moViec() {
    if (tt !== 'cho' || phu) return; hinhDung(); const b = G.bacLang(); $('viecBac').textContent = (b.i ? `Bậc ${b.ten}: thóc mang về thêm ${b.i * 10}%. ` : '') + (b.ke ? `Làm thêm ${b.ke[0] - LUU.soViec} việc để lên bậc ${b.ke[1]}.` : 'Cả làng nể phục.');
    const th = $('thang'); th.style.setProperty('--ga', G.anhHinh('gaDung')); th.style.setProperty('--gaNet', G.anhHinh('gaNet')); th.innerHTML = b.ds.map(([, ten], i) => `<li class="${i < b.i ? 'qua' : i === b.i ? 'nay' : ''}" style="--i:${i}"${i === b.i ? ' aria-current="true"' : ''}><i></i><span>${ten}</span></li>`).join(''); if (LUU.viecMoi) { LUU.viecMoi = 0; G.luu(); }
    $('viecDs').innerHTML = LUU.viec.map(v => { const q = G.doViec(v, null); return `<li class="viec1" data-khac="#fbf5e6 3.5 8"><span>${q.cau}</span><span class="th"><i class="hinh" style="background-image:${G.anhHinh('thoc').replace(/"/g, '&quot;')}"></i>${q.thuong}</span><div class="vach"><i style="transform:scaleX(${q.ti})"></i><em>${so(q.co)} / ${so(q.den)}</em></div></li>`; }).join('') || '<li class="viec1" data-khac="#fbf5e6 3.5 8"><span>Đã làm hết việc trong làng.</span></li>'; moPhu('viec'); capNhatCho();
  }

  // ------------------------------------------------------------------ chọn giống gà: con gà trong tranh đổi ngay tại chỗ
  function moGiong() { if (tt !== 'cho' || phu) return; N.mo(); xem = LUU.giong; doi('giong'); hienGiong(); G.khacLai($('giong')); $('gSau').focus({ preventScroll: true }); }
  function hienGiong() {
    const g = G.GA[xem], co = LUU.co.indexOf(xem) >= 0, dang = xem === LUU.giong; $('gTen').textContent = g.ten.replace(/ /g, (m, i) => i === g.ten.indexOf(' ') ? ' ' : '\u00a0'); /* chỉ được xuống dòng sau chữ đầu */ $('gTai').textContent = g.tai; const n = $('gChon'); n.disabled = !co && LUU.thoc < g.gia; n.textContent = dang ? 'Đang nuôi' : co ? 'Chọn' : LUU.thoc < g.gia ? `Thiếu ${so(g.gia - LUU.thoc)} thóc` : `Đổi ${so(g.gia)} thóc`; n.dataset.khac = (n.disabled || dang ? '#e6d5a8' : '#c93a20') + ' 3.5 8'; n.classList.toggle('son', !(n.disabled || dang)); G.khacLai($('giong')); capNhatCho();
  }
  function lat(d) { if (tt !== 'giong') return; const cu = ga.giong; xem = (xem + d + G.GA.length) % G.GA.length; ga.giong = xem; H.long(0, .8, 14, 4.6, cu); H.bui(0, .1, 8, 1.8); H.sao(0, 1, 6, 5); ga.nhun(-6); ga.dap(); N.tieng('canh', .5); N.tieng('cuc', .4, [1, 1.35, .7, 1.1, 1.05, .8, 1.2][xem], .05); hienGiong(); }
  function chonGiong() {
    if (tt !== 'giong') return; // bấm đúp: lần đầu đã đóng bảng rồi
    if (LUU.co.indexOf(xem) < 0) { const g = G.GA[xem]; if (LUU.thoc < g.gia) return; LUU.thoc -= g.gia; LUU.co.push(xem); LUU.giong = xem; G.luu(); hinhTheoGiong(); inLai(); N.reo(10, 4, .06, .32); N.tieng('gay', .7); H.sao(0, 1, 16, 8); doi('in'); vanMoi(tranhCho); capNhatCho(); return; }
    LUU.giong = xem; G.luu(); dongGiong();
  }
  function dongGiong() { if (tt !== 'giong') return; ga.giong = LUU.giong; vanMoi(tranhCho); doi('cho'); hinhTheoGiong(); N.tieng('go1', .3); veNut($('nutGiong')); }

  // ------------------------------------------------------------------ lưu tờ tranh
  function luuTranh() {
    $('anhKet').toBlob(async b => {
      if (!b) return; const ten = 'ga-nang-dong-' + S.tong() + '.png'; try { const f = new File([b], ten, { type: 'image/png' }); if (NGON.matches && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = ten; B.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    }, 'image/png');
  }

  // ------------------------------------------------------------------ điều khiển
  const TREN = 'button,a,input,.tam,#ket,[role=dialog]'; let chamTay = -1e9; const tay = new Map(), giu = new Set(), PHIM = { Space: 'n', ArrowUp: 'n', KeyW: 'n', ArrowDown: 'x', KeyS: 'x', ArrowRight: 'l', KeyD: 'l', ShiftLeft: 'l', ShiftRight: 'l' };
  const nhan = (k, b) => { (k === 'n' ? el.nutN : k === 'l' ? el.nutL : el.nutX).classList.toggle('nhan', b); }, thaHet = () => { tay.clear(); giu.clear(); nhan('n', false); nhan('x', false); nhan('l', false); };
  const trungLao = e => { const q = el.nutL.getBoundingClientRect(); if (!q.width) return false; const r = q.width / 2 + 9; return Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2) < r; };
  const conGiu = k => { for (const q of tay.values()) if (q.k === k) return true; for (const c of giu) if (PHIM[c] === k) return true; return false; }; // còn ngón hay phím khác đang giữ nút này
  function bam(k) { if (k === 'n') S.bamNhay(); else if (k === 'l') S.bamLao(); else S.bamXuong(); xuLy(); nhan(k, true); }
  function tha(k) { if (conGiu(k)) return; if (k === 'n') S.thaNhay(); else if (k === 'x') S.thaXuong(); nhan(k, false); }
  function capTay() {
    addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') chamTay = e.timeStamp; if (e.target.closest && e.target.closest(TREN)) return; if (tt === 'in') { N.mo(); inXong(); doi('cho'); return; } if (tt === 'cho' && !phu) { N.mo(); const q = E.chieu(R, 0, .9, 0); if (Math.hypot(q[0] - e.clientX, q[1] - e.clientY) < R.cssH * .22 && gaGay <= 0) { gay(); H.long(0, .9, 3, 2.4, LUU.giong); } return; }
      if (!dangChay() || e.pointerType === 'mouse') return; const k = trungLao(e) ? 'l' : e.clientX < innerWidth * .38 ? 'x' : 'n'; tay.set(e.pointerId, { k, y: e.clientY, x: e.clientX }); bam(k);
    });
    addEventListener('pointermove', e => { if (tt === 'cho' || tt === 'giong') { chamCuoi = now; liecX = kep((e.clientX / innerWidth - .5) * 2.2, -1, 1); return; } const q = tay.get(e.pointerType === 'mouse' ? 'm0' : e.pointerId); if (!q || !dangChay()) return; if (q.k === 'n' && !q.vuot && e.clientY - q.y > 38 && e.clientY - q.y > abs(e.clientX - q.x)) { q.vuot = true; q.k = 'x'; tha('n'); bam('x'); } });
    const nhac = e => { if (e.pointerType !== 'mouse') chamTay = e.timeStamp; const q = tay.get(e.pointerId); if (q) { tay.delete(e.pointerId); tha(q.k); } }; addEventListener('pointerup', nhac); addEventListener('pointercancel', nhac);
    addEventListener('contextmenu', e => { if (dangChay() || e.target === cv) e.preventDefault(); }); cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); B.addEventListener('gesturestart', e => e.preventDefault());
    // hai nút chuột đi đường riêng: đang giữ nút này mà bấm thêm nút kia thì trình duyệt không báo pointerdown nữa. Chuột giả sinh ra sau cú chạm thì bỏ qua
    addEventListener('mousedown', e => { if ((e.button !== 0 && e.button !== 2) || e.timeStamp - chamTay < 1000 || !dangChay() || (e.target.closest && e.target.closest(TREN))) return; const k = trungLao(e) ? 'l' : e.button ? 'x' : 'n'; tay.set('m' + e.button, { k, y: e.clientY, x: e.clientX }); bam(k); });
    addEventListener('mouseup', e => { const m = 'm' + e.button, q = tay.get(m); if (q) { tay.delete(m); tha(q.k); } });
    addEventListener('keydown', e => {
      chamCuoi = now; if (e.code === 'Tab' || e.code === 'Enter' || /^Arrow/.test(e.code) || e.code === 'Space') banPhim = true;
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const k = PHIM[e.code];
      if (e.code === 'Escape' || e.code === 'KeyP') { if (phu) dongPhu(); else if (tt === 'giong') dongGiong(); else if (dung) chayTiep(); else tamNghi(); e.preventDefault(); return; } if (e.code === 'KeyM' && !e.repeat && N) { const b = !(N.coNhac || N.coTieng); N.mo(); N.dat('nhac', b); N.dat('tieng', b); nutAm(); return; }
      if (tt === 'giong' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { lat(e.code === 'ArrowLeft' ? -1 : 1); return; }
      if (dangChay()) { if (k) { e.preventDefault(); if (e.repeat || giu.has(e.code)) return; giu.add(e.code); B.classList.remove('cam'); bam(k); } return; }
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || phu || dung) return; if (k === 'n' || e.code === 'Enter') { e.preventDefault(); if (e.repeat) return; if (tt === 'cho') batDau(); else if (tt === 'ket' && tTt > .8) batDau(true); else if (tt === 'in') { inXong(); doi('cho'); } }
    });
    addEventListener('keyup', e => { giu.delete(e.code); const k = PHIM[e.code]; if (k && dangChay()) tha(k); }); addEventListener('blur', () => { giu.clear(); if (tt === 'choi') tamNghi(); });
    addEventListener('pagehide', () => { if (tt === 'choi') boVan(); }); addEventListener('pageshow', e => { if (e.persisted && S && S.daGhi) { dung = false; $('nghi').hidden = true; veSan(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (tt === 'choi' || tt === 'vao') tamNghi(); else if (N) N.ngu(true); } else { truoc = performance.now(); if (N && !dung) N.ngu(false); } });
    addEventListener('pointerdown', e => { banPhim = false; chamCuoi = now; if (e.pointerType === 'touch') B.classList.add('cam'); }, { capture: true, passive: true });
    const nut = (id, f) => $(id).addEventListener('click', f); nut('nutChay', () => { if (tt === 'cho') batDau(); }); nut('nutGiong', moGiong); nut('nutBo', moBo); nut('nutViec', moViec); nut('gTruoc', () => lat(-1)); nut('gSau', () => lat(1)); nut('gChon', chonGiong); nut('gVe', dongGiong); nut('batNhac', () => batTat('nhac')); nut('batTieng', () => batTat('tieng')); nut('nghiNhac', () => batTat('nhac')); nut('nghiTieng', () => batTat('tieng'));
    nut('nutDung', tamNghi); nut('chayTiep', chayTiep); nut('nghiLai', () => { $('nghi').hidden = true; N.ngu(false); boVan(); batDau(true); }); nut('nghiVe', () => { $('nghi').hidden = true; N.ngu(false); boVan(); veSan(); }); nut('chayLai', () => { if (tt === 'ket') batDau(true); }); nut('luuTranh', luuTranh); nut('veSan', () => { if (tt === 'ket') veSan(); });
    for (const b of document.querySelectorAll('.tam .dong')) b.addEventListener('click', () => dongPhu()); $('day').addEventListener('click', e => { const b = e.target.closest('[data-tranh]'); if (b) chonTranh(+b.dataset.tranh); });
    let tDoi = 0; const doiCo = () => { clearTimeout(tDoi); tDoi = setTimeout(() => { if (!R || !chu || tt === 'tai') return; coMan(); boCuc(); G.khacLai(); }, 60); }; addEventListener('resize', doiCo); addEventListener('orientationchange', doiCo);
  }

  capTay(); moGame().catch(hongMo);
  G.thu = { get S() { return S; }, get tt() { return tt; }, get R() { return R; }, get E() { return E; }, get D() { return D; }, get H() { return H; }, get N() { return N; }, get ga() { return ga; }, get dung() { return dung; }, get may() { return may; }, batDau, veSan, moBo, moViec, moGiong, tamNghi, chayTiep, chon: chonTranh, inTo }; // cửa cho máy tự kiểm thử
})();
