// Luật chơi, giao diện và ba chế độ: vượt tường, xem khối đã giải, tạc khối của riêng mình
(function () {
  'use strict';
  const $ = id => document.getElementById(id), DS = window.XT_KHOI_DS, HINH = window.XT_HINH, A = window.XTA;
  const kep = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a), chon = a => a[Math.random() * a.length | 0], tron = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NOI = .075, XA = 10, CHAM = 1.18, MAX_MANG = 3;

  // ---------- lưu (giữ khoá cũ: best = số tường cao nhất) ----------
  const KHOA = 'xuyentuong_v2'; let luu = { best: 0 };
  try { const s = JSON.parse(localStorage.getItem(KHOA)); if (s && typeof s.best === 'number') luu = s; } catch (e) { }
  if (!Array.isArray(luu.khoi)) luu.khoi = [];
  const cat = () => { try { localStorage.setItem(KHOA, JSON.stringify(luu)); } catch (e) { } };

  // ---------- hình bóng trên giao diện ----------
  const goc = id => id.length > 1 && id.endsWith('-') ? id.slice(0, -1) : id, laLat = id => id.length > 1 && id.endsWith('-');
  const hopLe = id => typeof id === 'string' && (id[0] === '=' ? /^[\p{L}\p{N}]$/u.test(id.slice(1)) : Object.prototype.hasOwnProperty.call(HINH, goc(id)));
  function svg(id) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-120 -112 240 224'); s.setAttribute('class', 'bongSvg'); s.setAttribute('aria-hidden', 'true');
    if (id[0] === '=') { const t = document.createElementNS(s.namespaceURI, 'text'); t.textContent = id.slice(1); t.setAttribute('text-anchor', 'middle'); t.setAttribute('y', '88'); t.setAttribute('style', "font:800 172px 'Be Vietnam Pro',sans-serif"); s.append(t); return s; }
    const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('fill-rule', 'evenodd'); p.setAttribute('d', XTK.giaiMa(HINH[goc(id)][1]).map(q => 'M' + q.map(([x, y]) => (laLat(id) ? -x : x) * 100 + ' ' + -y * 100).join('L') + 'Z').join('')); s.append(p); return s;
  }
  const o = (cls, ...con) => { const d = document.createElement('div'); d.className = cls; d.append(...con); return d; };
  const nut = (cls, chu, f) => { const b = document.createElement('button'); b.className = cls; b.dataset.noScene = ''; b.append(chu); b.onclick = f; return b; };

  // ---------- thợ tạc: chạy ngầm nếu máy cho, không thì tạc tại chỗ ----------
  let tho = null, soTho = 0; const cho = {};
  try { tho = new Worker('xuyentuong/xt-tho.js?v=20261223a'); tho.onmessage = e => { const f = cho[e.data.so]; delete cho[e.data.so]; f && f(e.data.K); }; tho.onerror = () => { tho = null; for (const k in cho) { cho[k](null); delete cho[k]; } }; } catch (e) { tho = null; }
  function tacNgam(ids) { return new Promise(ok => { if (!tho) return setTimeout(() => ok(XTK.tac(ids)), 0); cho[++soTho] = K => ok(K || XTK.tac(ids)); tho.postMessage({ so: soTho, ids }); }); }

  // ---------- trạng thái ----------
  let C, tt = 'nap', dung = false, t = 0, K = null, V = null, q = 25, n = 12, vq = 0, vn = 0, keo = null, dungYen = 0, tuDo = true, dich = null, khopTruoc = false, tams = [], phongT = [], lan = 0, xemO = null, lechGoc = 90, cham = 0;
  const ph = { lech: 0 };

  function hien(id, b) { $(id).hidden = !b; }
  function man(ten) { for (const m of ['menu', 'xem', 'bo', 'tac', 'cach', 'dung', 'het']) hien(m, m === ten); hien('hud', ten === 'hud' || ten === 'dung' || ten === 'het'); hien('nDung', ten === 'hud'); document.body.classList.toggle('chay', !$('hud').hidden); if (ten !== 'hud') { $('vach').className = ''; $('tay').className.baseVal = ''; } }
  let hTin; function tin(s) { $('baoTin').textContent = s; $('baoTin').className = 'on'; clearTimeout(hTin); hTin = setTimeout(() => $('baoTin').className = '', 2400); }
  function chuLon(s, nho, cls) { const e = $('chu'); e.className = ''; e.textContent = s; if (nho) { const m = document.createElement('small'); m.textContent = nho; e.append(m); } void e.offsetWidth; e.className = 'on ' + (cls || ''); }
  const nhac = s => { if ($('nhac').textContent !== s) $('nhac').textContent = s; };

  // góc quay thật giữa hai thế (độ)
  function lechThe(q1, n1, q2, n2) { const a = XTK.truc(q1, n1), b = XTK.truc(q2, n2); let s = 0; for (let i = 0; i < 9; i++) s += a[i] * b[i]; return Math.acos(kep((s - 1) / 2, -1, 1)) * 180 / Math.PI; }
  const gan = (a, b) => { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

  // ---------- phòng ba bức giấy ----------
  function moPhong(kho, d) { dongPhong(); phongT = [0, 1, 2].map(i => { const a = C.taoTam({ giay: 1, truc: i, kho: [kho || 2.25, kho || 2.25] }); a.dat(d || 2.25); return a; }); }
  function dongPhong() { phongT.forEach(a => a.xoa()); phongT = []; }
  function donTam() { tams.forEach(a => a.xoa()); tams = []; }
  function datKhoi(k) { K = k; C.datKhoi(k); C.hienKhoi(true); }

  // ================= VƯỢT TƯỜNG =================
  // Mỗi khối: ba tường đầu tìm ra ba hình, vài tường ôn lại nhanh hơn, rồi ba tường cùng lúc.
  function khoiKe() { // khối chưa giải trước, dễ trước
    if (V.rieng) return V.rieng;
    const moi = DS.map((_, i) => i).filter(i => !luu.khoi.includes(i) && !V.da.includes(i)), cu = DS.map((_, i) => i).filter(i => !V.da.includes(i));
    if (!luu.khoi.length && !V.da.length) return 0; const a = moi.length ? moi.slice(0, 8) : cu.length ? cu : DS.map((_, i) => i); return chon(a);
  }
  const idsCua = s => Array.isArray(s) ? s : DS[s];
  function chuanBiKe() { V.keSo = khoiKe(); if (!V.rieng) V.da.push(V.keSo); V.ke = V.rieng ? Promise.resolve(K) : tacNgam(idsCua(V.keSo)); }

  async function batDau(rieng) {
    const L = ++lan; donTam(); dongPhong(); man('hud'); tt = 'cho'; nhac(''); A.mo();
    V = { dem: 0, mang: MAX_MANG, khoi: 0, da: [], rieng: rieng || null, giai: [], lien: 0, buoc: null, p: 0, thu: 0 };
    veMang(); $('dem').textContent = '0'; C.may.phong = 0; canhPhong(); ph.lech = 0; tuDo = false;
    if (rieng) V.ke = Promise.resolve(K), V.keSo = rieng; else chuanBiKe();
    await vaoKhoi(L);
  }
  function lichKhoi(b) { // các tường của khối thứ b
    const ba = tron([0, 1, 2]).map(m => ({ m, moi: 1 })), on = []; const so = Math.min(6, 2 + (b >> 1)); let cu = ba[2].m;
    for (let i = 0; i < so; i++) { let m; do m = Math.random() * 3 | 0; while (m === cu); cu = m; const w = { m }; if (b >= 2 && m < 2 && Math.random() < .5) w.soi = 1; if (b >= 3 && m === 2) w.xoay = chon([45, -45, 90, -90, 135, 180]); if (b >= 4 && Math.random() < Math.min(.6, .2 + b * .05)) w.tat = 1; on.push(w); }
    if (b === 0) { ba.sort((x, y) => x.m - y.m); on.length = 1; } return [...ba, ...on, { ba: 1 }];
  }
  async function vaoKhoi(L) {
    const k = await V.ke; if (L !== lan) return; V.so = V.keSo; datKhoi(k); V.biet = [0, 0, 0]; V.lich = lichKhoi(V.khoi); veMat(); q = rnd(30, 60) * chon([1, -1]); n = rnd(14, 28); vq = 260; V.vao = 0; tt = 'vao'; C.may.phong = 0;
    if (V.khoi) chuLon('Khối mới', 'Lại ba hình nữa đang giấu trong đó'); if (!V.rieng) chuanBiKe();
  }
  function thoiGian(w) { const m = V.dem; if (w.ba) return Math.max(6, 17 - m * .16); return w.moi ? Math.max(5, 16 - m * .20) : Math.max(2.4, 9 - m * .11); }
  function loCua(w) { let s = K.dac[w.m]; if (w.soi) s = XTK.lat(s); if (w.xoay) { const N = XTK.N, R = XTK.R, a = w.xoay * Math.PI / 180, c = Math.cos(a), i = Math.sin(a), d = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + .5) / N * 2 * R - R, v = (y + .5) / N * 2 * R - R; d[y * N + x] = XTK.lay(s, c * u + i * v, -i * u + c * v); } s = d; } return s; }
  function tuongKe(lai) {
    if (!lai) { V.buoc = V.lich.shift(); V.thu = 0; } const w = V.buoc; if (!w) return; donTam(); V.p = 0; V.lao = false; khopTruoc = false; dich = [];
    if (w.ba) return vaoBa();
    if (!w.lo) { w.lo = loCua(w); if (w.xoay && XTK.doLech(K, w.xoay, 90, w.lo, NOI) > 0) { w.xoay = 90; w.lo = loCua(w); } } // hình vươn quá xa thì chỉ xoay vuông góc
    w.T = thoiGian(w) * (1 + .35 * Math.min(2, V.thu)); const a = C.taoTam({ lo: w.lo, noi: NOI, mat: w.m }); a.u.uTat.value = 0; tams = [a]; tt = 'bay';
    const g = C.lechTuong(); a.dat(XA, g[0], g[1]);
    // mọi thế lọt được đều là đích của nam châm, kể cả khi hình đối xứng
    const ung = w.m === 2 ? [0, 45, 90, 135, 180, 225, 270, 315].map(x => [x, 90]) : [0, 90, 180, 270].map(x => [x, 0]); dich = ung.filter(([a1, b1]) => XTK.doLech(K, a1, b1, w.lo, NOI) <= 0);
    if (!dich.length) dich = [w.m === 0 ? [w.soi ? 180 : 0, 0] : w.m === 1 ? [w.soi ? -90 : 90, 0] : [w.xoay || 0, 90]];
    // tránh vừa vào đã khớp sẵn
    if (!lai && dich.some(d => lechThe(q, n, d[0], d[1]) < 25)) { q += 50; n = kep(n + 25, -60, 60); }
    goiY(w);
  }
  function goiY(w) {
    let s = ''; if (V.dem === 0 && !V.rieng) s = 'Vuốt để xoay khối, cho bóng nằm gọn trong lỗ'; else if (V.thu) s = 'Phần bóng tràn ra ngoài lỗ sẽ va vào tường';
    else if (V.khoi === 0 && w.moi) s = w.m === 2 ? 'Vuốt xuống để nhìn khối từ trên đỉnh' : 'Vẫn khối đó, nhưng là hình khác';
    else if (V.khoi === 1 && w.moi) s = ['Mẹo: trước lỗ đỏ, xoay tới khi khối hết mặt đỏ', 'Mẹo: trước lỗ xanh, xoay tới khi khối hết mặt xanh', 'Mẹo: trước lỗ vàng, xoay tới khi khối hết mặt vàng'][w.m];
    else if (w.tat) s = 'Tắt đèn giữa chừng: nhớ thế xoay'; else if (w.soi) s = 'Hình bị lật: vòng ra phía sau khối'; else if (w.xoay) s = 'Lỗ bị xoay nghiêng'; nhac(s);
    $('tay').className.baseVal = V.dem === 0 && !V.thu && V.khoi === 0 ? 'on' : '';
  }
  function vaoBa() {
    tt = 'ba'; const w = V.buoc; w.T = thoiGian(w) * (1 + .3 * V.thu); chuLon('Ba tường cùng lúc', 'Một thế xoay, lọt cả ba lỗ'); nhac(V.khoi < 2 ? 'Nhìn ba cái bóng, xoay cho cả ba cùng khớp' : '');
    tams = [0, 1, 2].map(i => { const a = C.taoTam({ lo: K.dac[i], noi: NOI, mat: i, truc: i, kho: [1.95, 1.95] }); a.dat(XA_BA); return a; });
    dich = []; for (const a of [0, 90, 180, 270]) for (const b of [0, 90, -90]) if (XTK.doLechBa(K, a, b, NOI).every(x => x <= 0)) dich.push([a, b]); if (!dich.length) dich = [[0, 0]];
    if (dich.some(d => lechThe(q, n, d[0], d[1]) < 35)) { q += 65; n = 30; } V.xong = 0;
  }
  const XA_BA = 3.3;
  function trungTuong(w) { // đã lọt
    V.dem += w.ba ? 3 : 1; $('dem').textContent = V.dem; if (V.lao) { V.lien++; if (V.lien % 5 === 0 && V.mang < MAX_MANG) { V.mang++; veMang(); chuLon('+1 lượt', 'Năm lần lao liên tiếp'); } } else V.lien = 0;
  }
  function hong(a) { V.mang--; V.lien = 0; V.thu++; veMang(); C.rung(1); A.va(); a.forEach(x => { C.manhVo(x); x.xoa(); }); tams = []; chuLon('Va rồi!', '', 'va'); C.uK.uDo.value = 1; tt = 'nghi'; V.doi = V.mang > 0 ? 1.0 : 1.5; V.sau = V.mang > 0 ? () => tuongKe(true) : ketThuc; if (navigator.vibrate) try { navigator.vibrate(120); } catch (e) { } }
  function ketThuc() {
    lan++; tt = 'het'; const kl = !V.rieng && V.dem > (luu.best || 0); if (kl) luu.best = V.dem; cat(); A.het();
    $('hetH').textContent = V.rieng ? 'Chưa mở được khối' : kl ? 'Kỷ lục mới' : 'Hết lượt'; $('hetSo').textContent = V.dem; $('hetChu').textContent = 'tường' + (V.rieng ? '' : ', cao nhất ' + luu.best); $('hetKhoi').replaceChildren(...V.giai.map(s => oKhoi(s)));
    $('hetP').textContent = V.rieng ? 'Khối này còn giữ bí mật. Thử lại nhé.' : V.giai.length ? 'Đã giải ' + V.giai.length + ' khối trong lượt này.' : 'Tìm đủ ba hình của một khối để giữ nó lại.'; man('het');
    if (!V.rieng) try { if (window.Scores && luu.best > 0) Scores.submit('xuyentuong', luu.best); } catch (e) { }
  }
  function veMang() { $('mang').replaceChildren(...Array.from({ length: MAX_MANG }, (_, i) => { const e = document.createElement('i'); if (i >= V.mang) e.className = 'mat'; return e; })); }
  function veMat(moi) { $('matK').replaceChildren(...idsCua(V.so).map((id, i) => { const d = o('m' + i + (V.biet[i] ? '' : ' chua') + (moi === i ? ' moi' : ''), V.biet[i] ? svg(id) : '?'); d.title = V.biet[i] ? XTK.ten(id) : 'Chưa tìm ra'; return d; })); }
  function oKhoi(s) { const d = o('oBo co'); const h = document.createElement('span'); idsCua(s).forEach((id, i) => { const v = svg(id); v.classList.add('m' + i); h.append(v); }); d.append(h); return d; }

  const moPhongSau = () => { // giải xong một khối: ba bóng hiện cùng lúc trên giấy
    tt = 'mo'; V.doi = 3.6; donTam(); moPhong(); if (!V.rieng && typeof V.so === 'number' && !luu.khoi.includes(V.so)) { luu.khoi.push(V.so); cat(); } V.giai.push(V.so); A.ruc(); C.uK.uSang.value = 1;
    const ten = idsCua(V.so).map(XTK.ten); nhac(''); $('chu').className = ''; nhac(ten.join(', ')); V.khoi++;
  };
  function lao() { if (dung || (tt !== 'bay' && tt !== 'ba') || V.lao) return; V.lao = true; A.lao(); }

  // ================= XEM KHỐI =================
  function xem(ids, tuyChon) {
    lan++; tt = 'xem'; V = null; donTam(); moPhong(); C.may.phong = 1; tuDo = true; cham = 0; man('xem'); xemO = tuyChon; $('xemTen').textContent = tuyChon.ten; $('xemPhu').textContent = tuyChon.phu || '';
    $('xemHinh').replaceChildren(...ids.map((id, i) => o('hinhTen m' + i, svg(id), XTK.ten(id)))); $('xemNut').replaceChildren(...tuyChon.nut); C.uK.uSang.value = 1; canhPhong();
  }
  async function xemBo(i) { const L = ++lan; const k = await tacNgam(DS[i]); if (L !== lan) return; datKhoi(k); const a = luu.khoi, j = a.indexOf(i); xem(DS[i], { ten: 'Khối số ' + (i + 1), ve: moBo, nut: [nut('nut vien', 'Lưu ảnh', luuAnh), a.length > 1 ? nut('nut vien', 'Khối kế tiếp', () => xemBo(a[(j + 1) % a.length])) : ''] }); }
  function luuAnh() { C.ve(0, t, [0, 1, 2]); const a = document.createElement('a'); a.href = C.anh(); a.download = 'khoi-ba-hinh.jpg'; a.click(); tin('Đã lưu ảnh khối'); }
  function moBo() { man('bo'); tt = 'menu'; tuDo = true; $('boP').textContent = 'Đã giải ' + luu.khoi.length + ' trên ' + DS.length + ' khối. Bấm vào khối để ngắm ba cái bóng của nó.'; $('luoiBo').replaceChildren(...DS.map((_, i) => { const co = luu.khoi.includes(i); if (!co) { const d = o('oBo', String(i + 1)); d.title = 'Chưa giải'; return d; } const b = nut('oBo co', oKhoi(i).firstChild, () => xemBo(i)); b.setAttribute('aria-label', 'Khối ' + (i + 1) + ': ' + DS[i].map(XTK.ten).join(', ')); const s = document.createElement('small'); s.textContent = i + 1; b.append(s); return b; })); }

  // ================= TẠC KHỐI RIÊNG =================
  const tac = { o: [null, null, null], i: 0 };
  function moTac() { man('tac'); tt = 'menu'; veTac(); if (!$('luoiHinh').firstChild) $('luoiHinh').append(...Object.keys(HINH).map(id => { const b = nut('', svg(id), () => { tac.o[tac.i] = id; const tr = tac.o.findIndex(x => !x); if (tr >= 0) tac.i = tr; $('goChu').value = ''; A.cham(); veTac(); }); b.dataset.id = id; b.setAttribute('aria-label', HINH[id][0]); b.title = HINH[id][0]; return b; })); veTac(); }
  function veTac() {
    $('oTac').replaceChildren(...tac.o.map((id, i) => { const b = nut('oT m' + i + (tac.i === i ? ' chon' : ''), id ? svg(id) : '', () => { tac.i = i; veTac(); }); b.append(id ? XTK.ten(id) : ['Mặt trước', 'Mặt bên', 'Từ trên'][i]); return b; }));
    $('luoiHinh').querySelectorAll('button').forEach(b => b.classList.toggle('dang', tac.o.includes(b.dataset.id))); $('tacDi').disabled = tac.o.some(x => !x);
  }
  $('goChu').addEventListener('input', () => { const a = [...$('goChu').value.normalize('NFC').toUpperCase()].filter(c => hopLe('=' + c)).slice(0, 3); a.forEach((c, i) => tac.o[i] = '=' + c); for (let i = a.length; i < 3; i++) if (tac.o[i] && tac.o[i][0] === '=') tac.o[i] = null; tac.i = Math.min(2, a.length); veTac(); });
  async function tacDi() {
    const ids = tac.o.slice(), L = ++lan; $('goChu').blur(); try { await document.fonts.load("800 100px 'Be Vietnam Pro'", ids.join('')); } catch (e) { } if (L !== lan) return;
    man('xem'); $('xemTen').textContent = 'Đang tạc'; $('xemPhu').textContent = ''; $('xemHinh').replaceChildren(); $('xemNut').replaceChildren(); hien('xemVe', false); donTam(); moPhong(); C.may.phong = 1; canhPhong(); tt = 'duc'; tuDo = false; q = 0; n = 0; vq = vn = 0;
    const xong = XTK.tac(ids, { bu: 1 }), S = xong.S, ngu = ms => new Promise(r => setTimeout(r, ms));
    const buoc = [[null, null, null], [S[0], null, null], [S[0], S[1], null]];
    for (let i = 0; i < 4; i++) { // khối vuông, rồi từng nhát tạc
      if (L !== lan) return; if (i) { A.duc(i); C.rung(.55); for (let v = 0; v < 2; v++) C.giayVun({ truc: i - 1, lx: 0, ly: 0 }); }
      if (i < 3) { const m = XTK.luoi(buoc[i], 56); datKhoi({ P: m.P, I: m.I, S: buoc[i], dac: buoc[i] }); } else datKhoi(xong);
      if (i) $('xemHinh').append(o('hinhTen m' + (i - 1), svg(ids[i - 1]), XTK.ten(ids[i - 1]))); await ngu(i ? 850 : 700);
    }
    if (L !== lan) return; A.ruc(); hien('xemVe', true); xemRieng(ids);
  }
  function xemRieng(ids) { xem(ids, { ten: ids.every(x => x[0] === '=') ? ids.map(x => x.slice(1)).join('') : 'Khối của bạn', phu: 'Vuốt để xoay khối', ve: moTac, nut: [nut('nut son', 'Gửi bạn bè giải', () => guiKhoi(ids)), nut('nut vien', 'Tự giải thử', () => batDau(ids))] }); }
  async function guiKhoi(ids) { const u = location.origin + location.pathname + '?k=' + encodeURIComponent(ids.join('.')); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: 'Vật thể xuyên tường', text: 'Khối này giấu ba hình. Bạn tìm ra không?', url: u }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(u); tin('Đã sao chép liên kết. Gửi cho bạn bè nhé.'); } catch (e) { prompt('Sao chép liên kết này:', u); } }

  // ================= MÀN CHÍNH =================
  let khoiMenu = 1;
  async function menu() {
    const L = ++lan; V = null; tt = 'menu'; donTam(); man('menu'); $('kyLuc').textContent = luu.best ? 'Cao nhất ' + luu.best + ' tường' : ''; $('demBo').textContent = luu.khoi.length + '/' + DS.length; if (!phongT.length || phongT.length < 3) moPhong(); C.may.phong = 1; canhPhong(); tuDo = true; cham = 0;
    const k = await tacNgam(DS[luu.khoi.length ? chon(luu.khoi) : khoiMenu]); if (L !== lan) return; datKhoi(k);
  }
  function canhPhong() { if (!C) return; const d = C.laDoc(); C.may.canX = d ? 0 : -2.0; C.may.canY = d ? (tt === 'xem' || tt === 'duc' ? -.35 : -.25) : 0; C.may.dichX = 0; C.may.hep = !V; if (V) { C.may.canX = 0; C.may.canY = d ? -.2 : 0; } }

  // ================= VÒNG LẶP =================
  function xoayKhoi(dt) {
    if (keo) { dungYen += dt; } else { q += vq * dt; n = kep(n + vn * dt, -90, 90); const g = Math.exp(-dt * 5); vq *= g; vn *= g; dungYen += dt; }
    lechGoc = 90; let d0 = null; if (dich) for (const d of dich) { const l = lechThe(q, n, d[0], d[1]); if (l < lechGoc) { lechGoc = l; d0 = d; } }
    const hut = (tt === 'bay' || tt === 'ba') && d0 ? Math.max(8, 15 - V.dem * .09) : 0; // nam châm yếu dần khi đi xa
    if (hut && lechGoc < hut && dungYen > (keo ? .10 : 0) && Math.hypot(vq, vn) < 60) { const k = 1 - Math.exp(-dt * 13); if (Math.abs(d0[1]) === 90) n += (d0[1] - n) * k; else n += (d0[1] - n) * k; q -= gan(q, d0[0]) * k; vq = vn = 0; }
    if (tuDo && !keo && t - cham > 1.6) { // tự xoay: thỉnh thoảng dừng đúng thế để ba bóng cùng hiện hình
      const c = (t * .16) % 1, g = c < .42 ? 0 : Math.sin((c - .42) / .58 * Math.PI); const qd = g * 62 * (Math.floor(t * .16) % 2 ? -1 : 1), nd = g * 26, k = 1 - Math.exp(-dt * 4); q -= gan(q, qd) * k; n += (nd - n) * k; vq = vn = 0;
    }
    C.goc(q, n);
  }
  function buoc(dt) {
    xoayKhoi(dt); const u = C.uK; u.uSang.value = Math.max(0, u.uSang.value - dt * .9); u.uDo.value = Math.max(0, u.uDo.value - dt * 2.2);
    const pd = tt === 'ba' || tt === 'mo' || tt === 'nghiBa' || tt === 'menu' || tt === 'xem' || tt === 'duc' ? 1 : 0; C.may.phong += (pd - C.may.phong) * (1 - Math.exp(-dt * 5)); if (Math.abs(pd - C.may.phong) < .002) C.may.phong = pd;
    let toc = 2.2;
    if (tt === 'vao') { V.vao += dt; const e = Math.min(1, V.vao / .9); u.uHien.value = e; C.nhomK.position.y = (1 - e) * (1 - e) * -1.4; ph.lech += (1 - ph.lech) * Math.min(1, dt * 5); if (e >= 1) { C.nhomK.position.y = 0; tuongKe(); } }
    else if (tt === 'bay') {
      const w = V.buoc, a = tams[0]; V.p += dt / w.T * (V.lao ? Math.max(5, w.T / 1.1) : 1); const d = XA + (CHAM - XA) * Math.min(1, V.p), f = Math.pow(kep((d - CHAM) / (XA - CHAM), 0, 1), .8), g = C.lechTuong(); a.dat(d, g[0] * f, g[1] * f); ph.lech = f; toc = V.lao ? 16 : (XA - CHAM) / w.T;
      const l = XTK.doLech(K, q, n, w.lo, NOI), k = l <= 0; khopHien(k, l); a.u.uKhop.value += ((k ? 1 : 0) - a.u.uKhop.value) * Math.min(1, dt * 12); a.u.uBao.value = kep((V.p - .62) / .3, 0, 1) * (k ? 0 : .6 + .4 * Math.sin(t * 14)); a.u.uMem.value = f * 2.2; if (w.tat) a.u.uTat.value = kep((V.p - .30) / .12, 0, 1);
      thanhGio(1 - V.p, k);
      if (V.p >= 1) { if (k) { const moi = w.moi && !V.biet[w.m]; V.biet[w.m] = 1; trungTuong(w); if (d0Gan()) { q = d0Gan()[0]; n = d0Gan()[1]; } vq = vn = 0; tt = 'xuyen'; V.d = CHAM; V.cham = .16; A.xuyen(V.dem, moi); C.giayVun(a); C.rung(.35); u.uSang.value = 1; $('tay').className.baseVal = ''; nhac(''); if (moi) { chuLon(XTK.ten(idsCua(V.so)[w.m]) + '!', V.khoi === 0 && V.dem === 2 ? 'Cùng một khối, đã ra hai hình' : ''); $('chu').style.color = ['#ff8a6e', '#6fe0d0', '#ffd27a'][w.m]; } else { chuLon(V.lao ? 'Lao gọn!' : 'Lọt!'); $('chu').style.color = ''; } veMat(moi ? w.m : -1); thanhGio(0); khopHien(false, 9); } else { $('chu').style.color = ''; hong([a]); thanhGio(0); } }
    }
    else if (tt === 'xuyen') { const a = tams[0]; let h = 1; if (V.cham > 0) { V.cham -= dt; h = .16; } V.d -= 17 * dt * h; a.dat(V.d); a.u.uXe.value = Math.min(1, a.u.uXe.value + dt * 4.5); a.u.uMo.value = kep(1 - (-V.d - 1.0) / 5.5, 0, 1); toc = 17 * h; ph.lech = 0; if (V.d < -6.5) { donTam(); tt = 'nghi'; V.doi = .28; V.sau = () => tuongKe(); } }
    else if (tt === 'ba') {
      const w = V.buoc; V.p += dt / w.T * (V.lao ? w.T / .8 : 1); const d = XA_BA + (CHAM - XA_BA) * Math.min(1, V.p); const l = XTK.doLechBa(K, q, n, NOI), k = l.every(x => x <= 0);
      if (!V.xong) { tams.forEach((a, i) => { a.dat(d); a.u.uKhop.value += ((l[i] <= 0 ? 1 : 0) - a.u.uKhop.value) * Math.min(1, dt * 12); a.u.uBao.value = kep((V.p - .6) / .3, 0, 1) * (l[i] <= 0 ? 0 : .6 + .4 * Math.sin(t * 14)); a.u.uMem.value = .4; }); khopHien(k, Math.max(...l)); thanhGio(1 - V.p, k); if (V.p >= 1) { thanhGio(0); if (!k) { khopHien(false, 9); $('chu').style.color = ''; hong(tams); return; } const e = d0Gan(); if (e) { q = e[0]; n = e[1]; } vq = vn = 0; dich = []; V.xong = .001; V.nhip = 0; nhac(''); khopHien(false, 9); } }
      else { V.xong += dt; tams.forEach((a, i) => { const s = V.xong - i * .30; if (s > 0) { if (V.nhip === i) { V.nhip++; A.ba(i); C.giayVun(a); C.rung(.5); u.uSang.value = 1; } a.dat(CHAM - s * 15); a.u.uXe.value = Math.min(1, s * 6); a.u.uMo.value = kep(1 - (s * 15 - 2.0) / 3.5, 0, 1); } }); if (V.xong > 1.15) { trungTuong(w); moPhongSau(); } }
    }
    else if (tt === 'mo') { V.doi -= dt; const k = 1 - Math.exp(-dt * 3); const g = Math.sin(kep((3.6 - V.doi - 1.1) / 2.2, 0, 1) * Math.PI) * 24; if (!keo) { q -= gan(q, g) * k * 2; n += (g * .4 - n) * k * 2; } if (V.doi <= 0) { dongPhong(); nhac(''); if (V.rieng) { const ids = V.rieng; hien('hud', false); A.ruc(); xem(ids, { ten: 'Đã mở khối', phu: ids.every(x => x[0] === '=') ? 'Ba chữ giấu bên trong: ' + ids.map(x => x.slice(1)).join('') : 'Ba hình giấu bên trong', ve: menu, nut: [nut('nut son', 'Tạc khối của bạn', () => { lan++; moTac(); }), nut('nut vien', 'Chơi vượt tường', () => batDau())] }); } else { tt = 'cho'; u.uHien.value = 0; vaoKhoi(lan); } } }
    else if (tt === 'nghi') { V.doi -= dt; ph.lech += (1 - ph.lech) * Math.min(1, dt * 6); if (V.doi <= 0) { const f = V.sau; V.sau = null; tt = 'cho'; f && f(); } }
    if (tt === 'menu' || tt === 'xem' || tt === 'duc') { u.uHien.value = 1; C.nhomK.position.y = 0; }
    phongT.forEach(a => { a.u.uMem.value = 0; a.u.uMo.value = C.may.phong; }); C.may.lech = ph.lech; C.troi(toc * dt);
    A.ngan(!!keo && Math.hypot(vq, vn) > 8 && (tt === 'bay' || tt === 'ba'), lechGoc); A.nhac(dt, tt === 'ba' || (tt === 'bay' && !V.buoc.moi));
  }
  const d0Gan = () => dich && dich.slice().sort((a, b) => lechThe(q, n, a[0], a[1]) - lechThe(q, n, b[0], b[1]))[0];
  function khopHien(k) { if (k && !khopTruoc) { A.khop(); if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) { } if (V.dem < 3 && !V.lao) nhac('Khớp rồi, bấm Lao tới'); } if (k !== khopTruoc) $('lao').classList.toggle('khop', k); khopTruoc = k; }
  function thanhGio(p, k) { const v = $('vach'); if (p <= 0) { v.className = ''; return; } v.className = 'on' + (p < .35 && !k ? ' gap' : ''); v.firstChild.style.transform = 'scaleX(' + p.toFixed(3) + ')'; }

  let truoc = 0;
  function vong(ts) { requestAnimationFrame(vong); const dt = Math.min(.05, (ts - truoc) / 1000 || 0); truoc = ts; if (dung || document.hidden) return; t += dt; if (K) buoc(dt); C.ve(dt, t, C.may.phong > .01 ? [0, 1, 2] : [0]); }

  // ---------- chạm, chuột, phím ----------
  const cv = $('cv');
  cv.addEventListener('pointerdown', e => { if (keo) return; A.mo(); keo = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; try { cv.setPointerCapture(e.pointerId); } catch (_) { } vq = vn = 0; $('tay').className.baseVal = ''; });
  cv.addEventListener('pointermove', e => { if (!keo || keo.id !== e.pointerId) return; const s = 215 / kep(Math.min(innerWidth, innerHeight), 320, 620), dx = (e.clientX - keo.x) * s, dy = (e.clientY - keo.y) * s, now = performance.now(), dt = Math.max(.004, (now - keo.t) / 1000); keo.x = e.clientX; keo.y = e.clientY; keo.t = now; if (dung || tt === 'xuyen' || tt === 'duc' || (tt === 'ba' && V && V.xong)) return; q += dx; n = kep(n + dy, -90, 90); vq += (dx / dt - vq) * .4; vn += (dy / dt - vn) * .4; if (Math.abs(dx) + Math.abs(dy) > .4) dungYen = 0; cham = t; });
  const tha = e => { if (!keo || keo.id !== e.pointerId) return; if (performance.now() - keo.t > 70) vq = vn = 0; vq = kep(vq, -500, 500); vn = kep(vn, -400, 400); keo = null; cham = t; }; cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha); cv.addEventListener('lostpointercapture', tha);
  document.addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const b = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (b && !$('hud').hidden && !dung) { e.preventDefault(); if (tt === 'xuyen') return; vq = b[0] * 95 || vq; vn = b[1] * 95 || vn; } else if (e.code === 'Space' && tt !== 'menu' && !$('hud').hidden && !dung) { e.preventDefault(); lao(); } else if (e.key === 'Escape') { if (!$('nDung').hidden) tamDung(true); } });

  function tamDung(b) { if (b && (!V || $('nDung').hidden)) return; dung = b; if (b) { man('dung'); A.ngan(false, 0); } else man('hud'); }
  $('nDung').onclick = () => tamDung(true); $('dTiep').onclick = () => tamDung(false); $('dLai').onclick = () => { dung = false; const r = V.rieng; batDau(r); }; $('dMenu').onclick = () => { dung = false; menu(); };
  $('hLai').onclick = () => batDau(V.rieng); $('hMenu').onclick = menu; $('lao').onclick = lao; $('bChoi').onclick = () => batDau(); $('bBo').onclick = () => { lan++; moBo(); }; $('bTac').onclick = () => { lan++; moTac(); }; $('tacDi').onclick = tacDi; $('xemVe').onclick = () => { const f = xemO && xemO.ve; (f || menu)(); };
  $('bCach').onclick = () => hien('cach', true); $('cach').querySelector('.dong').onclick = () => hien('cach', false); for (const m of ['bo', 'tac']) $(m).querySelector('.dong').onclick = menu;
  const TIENG = ['<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9l5 6M21 9l-5 6"/></svg>', '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>'];
  const veTieng = () => { $('nTieng').innerHTML = TIENG[+A.bat()]; $('nTieng').setAttribute('aria-pressed', A.bat()); }; $('nTieng').onclick = () => { A.doi(); veTieng(); }; veTieng();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (V && !$('nDung').hidden) tamDung(true); A.ngu(true); } else A.ngu(false); });

  // ---------- khởi động ----------
  async function khoi() {
    if (!window.XTC) { await new Promise(r => { let i = 0; const h = setInterval(() => { if (window.XTC || ++i > 200) { clearInterval(h); r(); } }, 50); }); }
    try { C = XTC.tao(cv); } catch (e) { hien('menu', true); $('bChoi').disabled = $('bTac').disabled = $('bBo').disabled = true; $('menu').querySelector('p').textContent = 'Máy này chưa bật được đồ hoạ 3D (WebGL2) nên chưa chơi được trò này.'; return; }
    const kich = () => { C.kich(); canhPhong(); }; addEventListener('resize', kich); if (window.ResizeObserver) new ResizeObserver(kich).observe(cv);
    let k = null; try { k = new URLSearchParams(location.search).get('k'); } catch (e) { } const ids = k ? k.split('.') : [];
    if (ids.length === 3 && ids.every(hopLe)) { // khối bạn bè gửi: giấu tên ba hình
      const L = ++lan; try { await document.fonts.load("800 100px 'Be Vietnam Pro'", k); } catch (e) { } datKhoi(XTK.tac(ids, { bu: 1 })); if (L === lan) { C.may.phong = 0; C.may.dichX = -1.9; ph.lech = 0; q = 40; n = 25; man('xem'); tt = 'thach'; $('xemTen').textContent = 'Có người gửi bạn một khối'; $('xemPhu').textContent = 'Nó giấu ba hình. Xoay cho lọt từng bức tường để tìm ra.'; $('xemNut').replaceChildren(nut('nut son', 'Giải khối này', () => batDau(ids)), nut('nut vien', 'Về màn hình chính', menu)); hien('xemVe', false); const v = $('xemVe'); $('xemNut').addEventListener('click', () => v.hidden = false, { once: true }); }
    } else menu();
    try { if (window.Scores && luu.best > 0) Scores.submit('xuyentuong', luu.best); } catch (e) { }
    requestAnimationFrame(vong);
  }
  khoi();
  window.__XT = { get tt() { return tt; }, get V() { return V; }, get K() { return K; }, get C() { return C; }, get goc() { return [q, n]; }, dat(a, b) { q = a; n = b; vq = vn = 0; }, get dich() { return dich; }, lao, batDau, buoc, get khop() { return khopTruoc; }, luu, menu, ngung(b) { dung = b; }, ve(dt) { t += dt; C.ve(dt, t, [0, 1, 2]); }, tienT(d) { t += d; } };
})();
