/* Gà năng động - giao diện: giấy, khung khắc tay, bảng HUD, giống gà, bộ tranh, việc làng, tờ tranh lúc hết ván và phần lưu máy. */
(function () {
  'use strict';
  const G = window.GND, $ = id => document.getElementById(id), min = Math.min, max = Math.max, floor = Math.floor;
  const so = v => floor(v).toLocaleString('vi-VN');

  // ------------------------------------------------------------------ lưu máy
  const KHOA = 'gnd_luu';
  const LUU = G.LUU = { thoc: 0, giong: 0, co: [0], ky: 0, xa: 0, lan: 0, mo: 0, da: [], hoc: {}, viec: [], xong: {}, soViec: 0, viecMoi: 0, tong: {} };
  const laVat = o => !!o && typeof o === 'object' && !Array.isArray(o), soTot = v => typeof v === 'number' && isFinite(v) && v >= 0;
  try { const c = JSON.parse(localStorage.getItem(KHOA) || '{}'); if (laVat(c)) for (const k in LUU) { const m = LUU[k], v = c[k]; if (Array.isArray(m) ? Array.isArray(v) : laVat(m) ? laVat(v) : soTot(v)) LUU[k] = v; } } catch (e) { /* bộ nhớ bị chặn hoặc hỏng: chơi như mới */ }
  for (const o of [LUU.hoc, LUU.xong, LUU.tong]) for (const k in o) if (!soTot(o[k])) delete o[k]; // số liệu lạ thì bỏ, phần còn lại vẫn giữ
  LUU.co = [0, 1, 2, 3, 4, 5, 6].filter(i => !i || LUU.co.indexOf(i) >= 0); LUU.viec = LUU.viec.filter(v => laVat(v) && soTot(v.bac) && soTot(v.dau)); if (LUU.co.indexOf(LUU.giong) < 0) LUU.giong = 0; LUU.mo = max(0, min(4, floor(LUU.mo) || 0)); /* mo: sổ cũ đếm bức xa nhất trong năm bức đầu; da: những bức đã chạy tới */ LUU.da = [...G.TRANH.keys()].filter(i => i <= LUU.mo && i < 5 || LUU.da.indexOf(i) >= 0); LUU.thoc = max(0, floor(LUU.thoc) || 0);
  G.luu = () => { try { localStorage.setItem(KHOA, JSON.stringify(LUU)); } catch (e) { /* hết chỗ hoặc bị chặn: bỏ qua */ } };

  // ------------------------------------------------------------------ giống gà
  G.GA = [
    { ten: 'Gà Đông Hồ', tai: 'Khoẻ đều mọi mặt', gia: 0 },
    { ten: 'Gà Tre', tai: 'Lượn xa hơn hẳn', gia: 250 },
    { ten: 'Gà Đông Tảo', tai: 'Bổ nhào vỡ cả cối đá', gia: 600 },
    { ten: 'Gà Ác', tai: 'Mọc lại lông nhanh gấp đôi', gia: 1000 },
    { ten: 'Gà mái mơ', tai: 'Mỗi lượt bay thêm hai quả trứng', gia: 1500 },
    { ten: 'Gà Chọi', tai: 'Trượt bụng húc đổ quái', gia: 2200 },
    { ten: 'Phượng hoàng', tai: 'Sống lại một lần, mau vào Đại cát', gia: 4000 },
  ];

  // ------------------------------------------------------------------ việc làng: [mã, câu, số đo, một ván?, các mốc]
  const VIEC = [
    ['dap', 'Đạp trúng đầu {n} con vật trong một ván', 'dap', 1, [6, 15, 30, 50]], ['trung', 'Thả trứng trúng đích {n} lần trong một ván', 'trung', 1, [2, 5, 9, 15]], ['thoc', 'Nhặt {n} hạt thóc trong một ván', 'thoc', 1, [120, 300, 600, 1000]],
    ['xa', 'Chạy xa {n} mét trong một ván', 'xa', 1, [400, 1000, 2000, 3500]], ['vong', 'Ăn trọn {n} vòng thóc', 'vong', 0, [1, 4, 10, 25]], ['luon', 'Xoè cánh lượn tổng cộng {n} mét', 'luon', 0, [80, 300, 900, 2500]],
    ['nhip', 'Nhảy đúng nhịp trống {n} lần trong một ván', 'nhip', 1, [5, 12, 22, 40]], ['lien', 'Đạt chuỗi {n} đòn liên tiếp', 'comboMax', 1, [8, 18, 32, 50]], ['vang', 'Vào Đại cát {n} lần trong một ván', 'vangLan', 1, [1, 2, 4, 6]],
    ['cao', 'Hạ gục Cáo già {n} lần', 'cao', 0, [1, 3, 7]], ['meo', 'Đuổi Mèo già đòi lễ {n} lần', 'meo', 0, [1, 3, 7]], ['coc', 'Làm Thầy đồ Cóc chịu thua {n} lần', 'coc', 0, [1, 3, 6]], ['dua', 'Đập đủ trận mưa dừa {n} lần', 'dua', 0, [1, 3, 6]], ['cu', 'Hạ Cú chúa {n} lần', 'cu', 0, [1, 3, 6]], ['gau', 'Quật ngã Gấu trắng {n} lần', 'gau', 0, [1, 3, 6]], ['ret', 'Đánh bại Rết lửa {n} lần', 'ret', 0, [1, 3, 6]], ['lao', 'Lao đầu {n} lần trong một ván', 'lao', 1, [5, 12, 25]], ['rong', 'Giúp cá chép hoá rồng {n} lần', 'hoaRong', 0, [1, 3, 6]], ['tranh', 'Chạy sang {n} bức tranh mới trong một ván', 'quaTranh', 1, [1, 2, 4, 6]],
    ['bo', 'Bổ nhào {n} lần trong một ván', 'boNhao', 1, [5, 12, 25]], ['suyt', 'Lách sát vật cản {n} lần trong một ván', 'suyt', 1, [8, 20, 40]], ['vo', 'Đập vỡ {n} cái chum', 'vo', 0, [6, 25, 70, 160]], ['lon', 'Cưỡi lợn âm dương {n} lần', 'lon', 0, [1, 3, 8]], ['chieng', 'Gõ chiêng {n} lần', 'chieng', 0, [1, 4, 10]],
  ];
  const THUONG = [60, 140, 280, 480], BAC = [[0, 'Gà con'], [2, 'Gà choai'], [5, 'Gà sân'], [9, 'Gà đình'], [14, 'Gà chọi làng'], [20, 'Gà đầu đàn'], [28, 'Gà đại cát']];
  const viecCua = ma => VIEC.find(v => v[0] === ma);
  G.bacLang = () => { let r = 0; for (let i = 0; i < BAC.length; i++) if (LUU.soViec >= BAC[i][0]) r = i; return { i: r, ten: BAC[r][1], ke: BAC[r + 1] || null, ds: BAC }; };
  G.giaoViec = function () { // luôn đủ ba việc, ưu tiên mốc thấp
    LUU.viec = LUU.viec.filter(v => v && viecCua(v.ma) && viecCua(v.ma)[4][v.bac] && !v.xong); const con = VIEC.filter(v => !LUU.viec.some(q => q.ma === v[0]) && (LUU.xong[v[0]] || 0) < v[4].length).map(v => [v, (LUU.xong[v[0]] || 0) + ({ cao: 1.0, meo: 1.8, rong: 2.4, dua: 2.0, coc: 2.8, cu: 1.9, gau: 2.6, ret: 2.9, lon: 1, chieng: 1 }[v[0]] || 0) + Math.random() * .8]).sort((a, b) => a[1] - b[1]);
    while (LUU.viec.length < 3 && con.length) { const v = con.shift()[0]; LUU.viec.push({ ma: v[0], bac: LUU.xong[v[0]] || 0, dau: LUU.tong[v[2]] || 0 }); }
  };
  G.doViec = function (v, dem) { const d = viecCua(v.ma), den = d[4][v.bac], tong = (dem && dem[d[2]]) || 0, co = d[3] ? tong : (LUU.tong[d[2]] || 0) - v.dau + tong; return { cau: d[1].replace('{n}', so(den)), co: min(den, floor(co)), den, thuong: THUONG[v.bac], ti: min(1, co / den) }; };

  // ------------------------------------------------------------------ giấy điệp và nét khắc cho phần chữ, nút
  const rnd0 = G.rng(4242);
  function thoGiay() { // tấm giấy lặp được: vệt chổi lá thông và vảy điệp
    const n = 320, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), r = G.rng(91); for (let i = 0; i < 1500; i++) { const L = 24 + r() * 90, a = (r() - .5) * .12, px = r() * n, py = r() * n, s = r() < .5; x.strokeStyle = s ? `rgba(255,252,240,${.05 + r() * .16})` : `rgba(140,96,40,${.02 + r() * .055})`; x.lineWidth = .5 + r() * 1.1; for (const dx of [0, -n]) for (const dy of [0, -n]) { x.beginPath(); x.moveTo(px + dx, py + dy); x.lineTo(px + dx + L, py + dy + L * a); x.stroke(); } }
    for (let i = 0; i < 260; i++) { x.fillStyle = r() < .6 ? `rgba(255,255,255,${.25 + r() * .5})` : `rgba(120,80,30,${.06 + r() * .12})`; x.fillRect(r() * n, r() * n, .6 + r() * 1.3, .6 + r() * .9); } return c;
  }
  G.thoGiay = thoGiay;
  // khung chữ nhật khắc tay: mảng màu lệch nhẹ khỏi nét đen, nét to nhỏ không đều
  const nhoVien = new Map();
  function duongVien(w, h, bo, r, lech) { const q = [], d = bo, b = min(r, w / 2 - bo, h / 2 - bo), buoc = 13, them = (x, y, nx, ny) => { const n = (rnd() - .5) * lech; q.push([x + nx * n, y + ny * n]); }; const rnd = duongVien.r, canh = (x0, y0, x1, y1, nx, ny) => { const L = Math.hypot(x1 - x0, y1 - y0), n = max(1, Math.round(L / buoc)); for (let i = 0; i < n; i++) { const u = (i + .5) / n; them(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, nx, ny); } }, goc = (cx, cy, a) => { for (let i = 0; i <= 2; i++) { const t = a + i * Math.PI / 4; them(cx + Math.cos(t) * b, cy + Math.sin(t) * b, Math.cos(t), Math.sin(t)); } };
    canh(d + b, d, w - d - b, d, 0, -1); goc(w - d - b, d + b, -Math.PI / 2); canh(w - d, d + b, w - d, h - d - b, 1, 0); goc(w - d - b, h - d - b, 0); canh(w - d - b, h - d, d + b, h - d, 0, 1); goc(d + b, h - d - b, Math.PI / 2); canh(d, h - d - b, d, d + b, -1, 0); goc(d + b, d + b, Math.PI); return q; }
  const noi = q => { let s = ''; const n = q.length, g = (a, b) => [((a[0] + b[0]) / 2).toFixed(1), ((a[1] + b[1]) / 2).toFixed(1)]; const m = g(q[n - 1], q[0]); s = `M${m[0]} ${m[1]}`; for (let i = 0; i < n; i++) { const e = g(q[i], q[(i + 1) % n]); s += `Q${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)} ${e[0]} ${e[1]}`; } return s + 'Z'; };
  G.khungKhac = function (w, h, o) { o = o || {}; const khoa = [w, h, o.nen, o.net, o.muc, o.r, o.doi, o.hat].join('|'); let u = nhoVien.get(khoa); if (u) return u; const net = o.net === undefined ? 3 : o.net, muc = o.muc || '#2a1c17', r = o.r === undefined ? 7 : o.r; duongVien.r = G.rng((w * 31 + h * 17 + (o.hat || 1) * 101) | 0); let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;
    if (o.nen) s += `<path transform="translate(${o.lx === undefined ? 1.4 : o.lx} 1.2)" fill="${o.nen}" d="${noi(duongVien(w, h, net * .5 + 1.2, r, 1.6))}"/>`; if (net) s += `<path fill="${muc}" fill-rule="evenodd" d="${noi(duongVien(w, h, .8, r, 1.3))}${noi(duongVien(w, h, .8 + net, max(1, r - net * .6), 1.9))}"/>`; if (o.doi) s += `<path fill="${muc}" fill-rule="evenodd" d="${noi(duongVien(w, h, net + 4, max(1, r - 4), .9))}${noi(duongVien(w, h, net + 5.2, max(1, r - 5), 1))}"/>`;
    u = `url("data:image/svg+xml,${encodeURIComponent(s + '</svg>')}")`; nhoVien.set(khoa, u); return u; };
  // <x data-khac="nen net r doi"> tự có khung khắc và tự khắc lại khi đổi cỡ
  function khac(el) { const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h || el._k === w + 'x' + h + el.dataset.khac) return; el._k = w + 'x' + h + el.dataset.khac; const [nen, net, r, doi] = el.dataset.khac.split(' '); el.style.backgroundImage = G.khungKhac(w, h, { nen: nen === '-' ? '' : nen, net: +(net || 3), r: +(r || 7), doi: doi === '1', hat: (el.id || el.className || 'x').length }); }
  G.khacLai = goc => { (goc || document).querySelectorAll('[data-khac]').forEach(khac); };

  // ------------------------------------------------------------------ tục ngữ theo kiểu ngã
  const TUC = {
    chum: ['Vắng chủ nhà, gà vọc niêu tôm', 'Tránh vỏ dưa gặp vỏ dừa'], coi: ['Gà què ăn quẩn cối xay', 'Tránh vỏ dưa gặp vỏ dừa'], treo: ['Cao không tới, thấp không thông', 'Đầu gà còn hơn đuôi trâu'], chuot: ['Cháy nhà ra mặt chuột', 'Len lét như chuột ngày'], nhim: ['Tránh vỏ dưa gặp vỏ dừa', 'Đi đêm lắm có ngày gặp ma'],
    qua: ['Quạ tắm thì ráo, sáo tắm thì mưa', 'Trông gà hoá cuốc'], ca: ['Cá không ăn muối cá ươn', 'Cá lớn nuốt cá bé'], phao: ['Chơi dao có ngày đứt tay', 'Khôn ba năm dại một giờ'], meo: ['Mèo mù vớ cá rán', 'Mèo khen mèo dài đuôi'], cao: ['Nuôi ong tay áo, nuôi cáo trong nhà', 'Cáo chết ba năm quay đầu về núi'], dua: ['Tránh vỏ dưa gặp vỏ dừa', 'Ăn quả nhớ kẻ trồng cây'], coc: ['Con cóc là cậu ông trời', 'Dốt đến đâu học lâu cũng biết'], canhcut: ['Tránh vỏ dưa gặp vỏ dừa', 'Đi một ngày đàng, học một sàng khôn'], nguoituyet: ['Ném đá giấu tay', 'Mềm nắn rắn buông'], bang: ['Tránh trời không khỏi nắng', 'Họa vô đơn chí'], doi: ['Dơi không ra dơi, chuột không ra chuột', 'Đi đêm lắm có ngày gặp ma'], soi: ['Tránh hùm mắc hổ', 'Đi đêm lắm có ngày gặp ma'], rua: ['Chậm mà chắc', 'Gậy ông đập lưng ông'], lua: ['Chơi với lửa có ngày bỏng tay', 'Lửa thử vàng, gian nan thử sức'], gau: ['Chó cậy gần nhà, gà cậy gần chuồng', 'To gan lớn mật'], cu: ['Cú nói có, vọ nói không', 'Trông gà hoá cuốc'], ret: ['Chơi với lửa có ngày bỏng tay', 'Vỏ quýt dày có móng tay nhọn'], ho: ['Nước đến chân mới nhảy', 'Ông nói gà, bà nói vịt'], ky: ['Con gà tức nhau tiếng gáy'], thoc: ['Một tiền gà, ba tiền thóc', 'Thóc đâu mà đãi gà rừng'],
  };
  G.loiDe = (lyDo, ky, thoc) => { const d = ky ? TUC.ky.slice(0, 1) : thoc > 500 && Math.random() < .35 ? TUC.thoc : TUC[lyDo] || TUC.coi; return d[floor(Math.random() * d.length)]; };

  // ------------------------------------------------------------------ dấu triện
  G.trien = function (n, mau) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), r = G.rng(17), k = n / 100; x.fillStyle = mau || '#c4301c'; x.beginPath(); const p = []; for (let i = 0; i < 48; i++) { const a = i / 48, e = floor(a * 4), u = a * 4 - e, j = (r() - .5) * 2.4; p.push(e === 0 ? [4 + u * 92, 4 + j] : e === 1 ? [96 + j, 4 + u * 92] : e === 2 ? [96 - u * 92, 96 + j] : [4 + j, 96 - u * 92]); } p.forEach((q, i) => i ? x.lineTo(q[0] * k, q[1] * k) : x.moveTo(q[0] * k, q[1] * k)); x.closePath(); x.fill();
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = 2.6 * k; x.strokeRect(10 * k, 10 * k, 80 * k, 80 * k); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${27 * k}px "Dela Gothic One",sans-serif`; x.fillText('GÀ', 50 * k, 74 * k); x.lineWidth = 6.4 * k; x.lineCap = 'round'; // triện: bàn chân gà trên chữ GÀ
    for (const a of [-.80, 0, .80]) { x.beginPath(); x.moveTo(50 * k, 46 * k); x.lineTo((50 + Math.sin(a) * 25) * k, (46 - Math.cos(a) * 27) * k); x.stroke(); } x.beginPath(); x.moveTo(50 * k, 46 * k); x.lineTo(50 * k, 53 * k); x.stroke();
    for (let i = 0; i < 90; i++) { x.globalAlpha = r() * .8; x.beginPath(); x.arc(r() * n, r() * n, r() * 1.1 * k, 0, 7); x.fill(); } return c; };

  // ------------------------------------------------------------------ tờ tranh lúc hết ván: anh = canvas hình, o = {diem, xa, loi, ky, ten}
  G.inTranh = function (anh, o, c) {
    const W = 1080, le = 46, aW = W - le * 2, aH = Math.round(aW * anh.height / anh.width), H = aH + le + 300; c = c || document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#f3e6c6'; x.fillRect(0, 0, W, H); const tho = x.createPattern(G.tamTho || (G.tamTho = thoGiay()), 'repeat'); x.save(); x.scale(2.2, 2.2); x.fillStyle = tho; x.fillRect(0, 0, W, H); x.restore();
    x.drawImage(anh, le, le, aW, aH);
    const vien = (d, net, lech, hat) => { duongVien.r = G.rng(hat); const f = (bo) => { const q = duongVien(aW + 60, aH + 60, bo, 5, lech).map(p => [p[0] + le - 30, p[1] + le - 30]); return new Path2D(noi(q)); }; const p = new Path2D(); p.addPath(f(d)); p.addPath(f(d + net)); x.fillStyle = '#2a1c17'; x.fill(p, 'evenodd'); }; vien(25, 9, 3.4, 5); vien(15, 2.6, 2, 6);
    // lời đề trong nhãn giấy dán góc trên
    x.font = '34px "Dela Gothic One",sans-serif'; const chia = (s, w) => { const d = []; let t = ''; for (const k of s.split(' ')) { const u = t ? t + ' ' + k : k; if (x.measureText(u).width > w && t) { d.push(t); t = k; } else t = u; } d.push(t); return d; }, dong = chia(o.loi, 400); const nw = max(...dong.map(s => x.measureText(s).width)) + 52, nh = dong.length * 46 + 34; x.save(); x.translate(le + 30, le + 34); x.rotate(-.012); duongVien.r = G.rng(33); x.fillStyle = 'rgba(42,28,23,.22)'; x.fillRect(5, 7, nw, nh); x.fillStyle = '#fbf5e6'; x.fill(new Path2D(noi(duongVien(nw, nh, 1, 3, 3)))); const nv = new Path2D(); nv.addPath(new Path2D(noi(duongVien(nw, nh, 6, 3, 1.6)))); nv.addPath(new Path2D(noi(duongVien(nw, nh, 9, 3, 1.8)))); x.fillStyle = '#2a1c17'; x.fill(nv, 'evenodd'); x.textBaseline = 'middle'; dong.forEach((s, i) => x.fillText(s, 26, 17 + 23 + i * 46)); x.restore();
    // phần đề dưới: tên game, điểm, quãng đường, triện
    const y0 = le + aH + 40; x.textBaseline = 'alphabetic'; x.fillStyle = '#2a1c17'; x.font = '40px "Dela Gothic One",sans-serif'; x.fillText('Gà năng động', le + 4, y0 + 42); x.fillStyle = '#c4301c'; x.font = '96px "Dela Gothic One",sans-serif'; const sd = so(o.diem); x.fillText(sd, le, y0 + 146); const wd = x.measureText(sd).width; x.fillStyle = '#2a1c17'; x.font = '700 30px "Be Vietnam Pro",sans-serif'; x.fillText('điểm', le + wd + 16, y0 + 144); x.font = '700 28px "Be Vietnam Pro",sans-serif'; x.fillText(`${so(o.xa)} mét  ·  ${o.tranh}`, le + 4, y0 + 192);
    x.save(); x.translate(W - le - 92, y0 + 98); x.rotate(.05); const t = G.trien(170); x.globalAlpha = .93; x.drawImage(t, -85, -85); x.restore(); if (o.ky) { x.save(); x.translate(W - le - 300, y0 + 60); x.rotate(-.10); x.strokeStyle = x.fillStyle = '#c4301c'; x.lineWidth = 5; x.strokeRect(-92, -34, 184, 68); x.font = '34px "Dela Gothic One",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Kỷ lục', 0, 1); x.restore(); }
    x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(42,28,23,.66)'; x.font = '700 22px "Be Vietnam Pro",sans-serif'; x.fillText('giabao1710.click', W - le - 4, H - 26); if (o.ten) { x.textAlign = 'left'; x.fillText('Người chơi: ' + String(o.ten).slice(0, 24), le + 4, H - 26); } return c;
  };
  G.so = so; void rnd0;
})();
