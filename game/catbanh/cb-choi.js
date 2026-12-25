/* Cắt bánh: vòng chơi. Một canvas cho cả cảnh, nút là HTML. */
(function () {
  'use strict';
  const L = CB_LUAT, V = CB_VE, DE = CB_DE;
  const $ = id => document.getElementById(id);
  const cv = $('cv'), g = cv.getContext('2d');
  const KHOA = 'cb_tien_do2';
  const luu = (() => { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch (e) { return {}; } })();
  luu.sao = luu.sao || []; luu.hut = luu.hut || [];
  const ghi = () => { try { localStorage.setItem(KHOA, JSON.stringify(luu)); } catch (e) { /* máy chặn lưu thì thôi */ } };

  let so = Math.min(DE.length - 1, luu.banh || 0), de, ds, nhat = [], mat, W = 0, H = 0, S = 100, cx = 0, cy = 0, cao = 10, dpr = 1;
  let pha = 'cat', t = 0, tPha = 0, keo = null, kq = null, loiT = 0, goiY = 0;
  let nhan = [];      /* chỗ đặt con số cỡ miếng */
  const viTri = [];   /* vị trí đang vẽ của từng miếng */

  /* ---------- tiếng ---------- */
  let ac = null, tat = !!luu.tat;
  function keu(f0, f1, d, kieu, to) {
    if (tat) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime;
      o.type = kieu || 'sine'; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(f1, n + d);
      a.gain.setValueAtTime(to || .12, n); a.gain.exponentialRampToValueAtTime(.001, n + d);
      o.connect(a); a.connect(ac.destination); o.start(n); o.stop(n + d);
    } catch (e) { /* không có tiếng cũng chơi được */ }
  }

  function co() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const ngang = W > H * 1.25;
    cx = ngang ? W * .66 : W / 2;
    /* bánh nằm gọn giữa nhãn khách và dòng nhắc */
    const ch = de ? choKhach(0) : null;
    const tren = ngang || !ch ? 4 : ch.y + ch.r * 2.1 + Math.max(24, ch.r * .8) + 6, duoi = H - 30;
    S = Math.max(40, Math.min(ngang ? W * .25 : W * .38, (duoi - tren) / 2.46));
    cy = tren + (duoi - tren) / 2 - S * .05;
    cao = S * .16;
    if (de) mat = V.matBanh(de, S * dpr);
  }
  function choKhach(i) {
    const k = de.khach.length, ngang = W > H * 1.25;
    const vung = ngang ? W * .36 : W;
    const r = Math.min(vung / (k * 3.2), H * (ngang ? .12 : .072));
    return { x: vung * (i + .5) / k, y: ngang ? H * .42 : Math.max(r * 2.1, H * .15), r };
  }

  function vao(n) {
    so = (n + DE.length) % DE.length; de = DE[so]; luu.banh = so; ghi();
    co(); datLai();
    $('soBanh').textContent = 'Bánh ' + (so + 1) + '/' + DE.length;
    $('tongSao').textContent = luu.sao.reduce((s, v) => s + (v || 0), 0) + '/' + DE.length * 3;
    $('can').textContent = de.can; goiY = 0;
  }
  function datLai() {
    ds = L.bia(de.hinh); nhat = []; kq = null; pha = 'cat'; tPha = t; keo = null;
    viTri.length = 0; viTri.push({ x: 0, y: 0 }); datNhan();
    $('kq').hidden = true;
    nut();
  }
  /* con số cỡ miếng nằm ở chỗ trống nhất trong miếng, đừng đè lên món nào */
  function datNhan() {
    nhan = ds.map(p => {
      const t = L.tam(p); let hay = -9, o = t;
      for (let x = -.95; x < 1; x += .07) for (let y = -.95; y < 1; y += .07) {
        if (!L.chua(p, { x, y })) continue;
        let d = .4;
        de.mon.forEach(m => { d = Math.min(d, Math.hypot(m.x - x, m.y - y) - m.r); });
        for (let i = 0; i < p.length; i++) {
          const a = p[i], b = p[(i + 1) % p.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (n > 1e-6) d = Math.min(d, Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / n);
        }
        d = Math.min(d, .2) - Math.hypot(x - t[0], y - t[1]) * .04;
        if (d > hay) { hay = d; o = [x, y]; }
      }
      return o;
    });
  }
  const phanTram = p => Math.round(L.dienTich(p) / ds.ca * 100);
  function loi(s) { $('nhac').textContent = s; loiT = t + 2.2; keu(180, 110, .18, 'triangle'); }
  function nhacThuong() {
    const k = de.khach.length, con = k - nhat.length;
    if (pha !== 'cat') return '';
    if (!con) return 'Ưng thì bấm Mời, chưa ưng thì Gắn lại';
    if (goiY) return 'Gợi ý: nhát đầu nằm trên đường màu xanh';
    if (!nhat.length && de.dan) return de.dan;
    return 'Còn ' + con + ' nhát, dao không được chạm món nào';
  }
  function nut() {
    const du = nhat.length === de.khach.length;
    $('lai').disabled = !nhat.length || pha !== 'cat';
    $('moi').disabled = !du || pha !== 'cat';
    $('day').classList.toggle('du', du && pha === 'cat');
    $('day').classList.toggle('an', pha !== 'cat');
  }

  /* thử nhát dao mà chưa cắt: dùng cho cả lúc đang kéo lẫn lúc buông tay */
  function thuCat(a, b) {
    /* nét kéo tính trên bàn: miếng đã tách ra được dời về chỗ cũ trước khi cắt */
    const giua = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let lech = { x: 0, y: 0 }, gan = 1e9;
    ds.forEach((p, i) => { const c = L.tam(p), d = Math.hypot(c[0] + viTri[i].x - giua[0], c[1] + viTri[i].y - giua[1]); if (d < gan) { gan = d; lech = viTri[i]; } });
    a = [a[0] - lech.x, a[1] - lech.y]; b = [b[0] - lech.x, b[1] - lech.y];
    return L.cat(ds, a, b, de);
  }
  function cat(a, b) {
    if (pha !== 'cat' || nhat.length >= de.khach.length) return;
    const r = thuCat(a, b);
    if (r.loi) return loi({ nho: 'Có miếng bé quá, mỗi miếng phải từ ' + Math.ceil(L.NHO_NHAT(de.khach.length) * 100) + ' trở lên', cham: 'Dao chạm món trên bánh rồi', truot: 'Kéo dài qua mặt bánh nhé' }[r.loi]);
    nhat.push({ ds, viTri: viTri.map(v => ({ x: v.x, y: v.y })) });
    const cu = viTri[r.chon];
    viTri.splice(r.chon, 1, { x: cu.x, y: cu.y }, { x: cu.x, y: cu.y });
    ds = r.ds; datNhan();
    keu(900, 200, .16, 'sawtooth', .07);
    loiT = 0; nut();
  }
  function moi() {
    if (pha !== 'cat' || nhat.length !== de.khach.length) return;
    kq = L.chiaPhan(ds, de); pha = 'moi'; tPha = t; kq.daKeu = [];
    nut(); keu(520, 780, .2);
  }
  const NGAM = 1.3, BAY = .65;
  /* nói rõ hỏng vì đâu, để lần sau nghĩ tiếp chứ không đoán mò */
  function viSao() {
    const d = kq.luot.find(x => x.doi);
    if (d) return L.TEN[d.ai] + ' dỗi: ' + { tho: 'miếng còn lại không có cà rốt', soc: 'miếng còn lại không có hạt dẻ', cao: 'không còn miếng nào có dâu', meo: 'miếng nào cũng dính dâu' }[d.ai];
    const to = kq.luot.reduce((a, b) => kq.so[b.i].dau > kq.so[a.i].dau ? b : a), n = kq.so[to.i].dau;
    return 'Bạn được ' + kq.dau + '/' + de.can + ' quả dâu' + (n > kq.dau ? '. ' + L.TEN[to.ai] + ' ôm mất ' + n + ' quả' : '');
  }
  function ketThuc() {
    pha = 'xong';
    let sao = 0;
    if (kq.qua) {
      const hut = luu.hut[so] || 0;
      sao = luu.sao[so] || (hut === 0 ? 3 : hut <= 2 ? 2 : 1);   /* sao chốt ở lần giải được đầu tiên */
      luu.sao[so] = sao;
    } else if (!luu.sao[so]) luu.hut[so] = (luu.hut[so] || 0) + 1;
    ghi();
    $('tongSao').textContent = luu.sao.reduce((s, v) => s + (v || 0), 0) + '/' + DE.length * 3;
    $('kqSao').hidden = !kq.qua; $('kqSao').dataset.sao = sao;
    $('kqSao').setAttribute('aria-label', sao + ' sao');
    $('kqTen').textContent = kq.qua ? (sao === 3 ? 'Đúng ngay lần mời đầu' : 'Giải được rồi') : 'Chưa được';
    $('kqSo').textContent = kq.qua ? 'Bạn được ' + kq.dau + ' quả dâu, không ai dỗi' : viSao();
    $('lamlai').textContent = kq.qua ? 'Chơi lại' : 'Sửa nhát cắt';
    $('tiep').hidden = !kq.qua; $('tiep').textContent = so === DE.length - 1 ? 'Về bánh đầu' : 'Bánh sau';
    $('goiy').hidden = kq.qua || (luu.hut[so] || 0) < 3;
    $('kq').hidden = false;
    if (kq.qua) [523, 659, 784].slice(0, sao).forEach((f, i) => setTimeout(() => keu(f, f, .3), i * 160));
    else keu(330, 165, .4, 'triangle');
  }

  /* ---------- vẽ ---------- */
  function monNho(x, y, r, loai) { V.mon(g, loai, x, y, r, 0); }
  const THICH = { gau: ['to nhất'], chuot: ['bé nhất'], rua: ['kề bên'], tho: ['nhiều', 'carot'], soc: ['nhiều', 'de'], cao: ['nhiều', 'dau'], meo: ['không', 'dau'] };
  function theThich(x, y, r, ai) {
    const [chu, mon] = THICH[ai];
    g.font = '600 ' + Math.max(12, Math.min(15, r * .42)) + 'px system-ui, sans-serif';
    const wc = g.measureText(chu).width, hh = Math.max(24, r * .8), w = wc + (mon ? hh * .85 : 0) + 16;
    g.fillStyle = ai === 'meo' ? '#fde3df' : '#fffaf0'; g.strokeStyle = '#6b3a2e'; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y, w, hh, hh / 2) : g.rect(x - w / 2, y, w, hh); g.fill(); g.stroke();
    g.fillStyle = '#6b3a2e'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(chu, x - w / 2 + 8, y + hh / 2 + 1);
    if (mon) monNho(x - w / 2 + 8 + wc + hh * .48, y + hh / 2, hh * .29, mon);
  }
  function so_(x, y, n, mau) {
    const f = Math.max(12, S * .12);
    g.font = '700 ' + f + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = f * .32; g.strokeStyle = '#fffaf0'; g.strokeText(n, x, y); g.fillStyle = mau || '#6b3a2e'; g.fillText(n, x, y);
  }
  function banhRa() {
    /* chỗ mỗi miếng cần tới, và cỡ của nó */
    const dich = ds.map((p, i) => {
      const c = L.tam(p), tach = ds.length > 1 ? .09 : 0;
      return { x: c[0] * tach * 1.6, y: c[1] * tach * 1.6, s: 1 };
    });
    if (kq) {
      const tg = t - tPha;
      kq.luot.forEach((lu, n) => {
        const bd = n * (NGAM + BAY) + NGAM, k = Math.max(0, Math.min(1, (tg - bd) / BAY));
        if (!k) return;
        const c = L.tam(ds[lu.i]), ch = choKhach(n), e = k * k * (3 - 2 * k), s = 1 - .7 * e;
        const tx = (ch.x + ch.r * 1.35 - cx) / S - c[0] * s, ty = (ch.y + ch.r * .35 - cy) / S - c[1] * s;
        dich[lu.i] = { x: dich[lu.i].x + (tx - dich[lu.i].x) * e, y: dich[lu.i].y + (ty - dich[lu.i].y) * e - Math.sin(k * Math.PI) * .25, s, ngay: true };
        if (!kq.daKeu[n]) { kq.daKeu[n] = true; keu(lu.doi ? 300 : 420, lu.doi ? 150 : 860, .28); }
      });
      const het = kq.luot.length * (NGAM + BAY);
      if (tg > het) {
        const e = Math.min(1, (tg - het) / .5), c = L.tam(ds[kq.ban]), v = dich[kq.ban];
        /* miếng của bạn hiện trọn phía trên bảng kết quả */
        let co_ = 1, ty = cy;
        if (W <= H * 1.25) {
          const ys = ds[kq.ban].map(q => q[1]), ch = choKhach(0);
          const tren = ch.y + ch.r * 2.1 + Math.max(24, ch.r * .8) + 4, duoi = H - 196;
          co_ = Math.min(1, (duoi - tren) / ((Math.max(...ys) - Math.min(...ys)) * S + cao));
          ty = (tren + duoi - cao * co_) / 2;
        }
        v.x += (-c[0] * co_ - v.x) * e; v.y += ((ty - cy) / S - c[1] * co_ - v.y) * e; v.s = 1 + (co_ - 1) * e; v.ngay = true;
      }
      if (pha === 'moi' && tg > het + .7) ketThuc();
    }
    ds.forEach((p, i) => {
      const v = viTri[i], d = dich[i];
      if (d.ngay) { v.x = d.x; v.y = d.y; } else { v.x += (d.x - v.x) * .22; v.y += (d.y - v.y) * .22; }
      v.s = d.s;
    });
  }
  function ve() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    V.ban(g, W, H);
    V.dia(g, cx, cy + cao * .5, S * 1.2);
    banhRa();
    const tg = kq ? t - tPha : 0;
    de.khach.forEach((ai, n) => {
      const ch = choKhach(n), lu = kq && kq.luot[n];
      let nhin = [(cx - ch.x) / W * 1.6, .8], mieng = 'thuong';
      if (keo) nhin = [Math.max(-1, Math.min(1, (keo.b[0] - ch.x) / (W * .4))), .8];
      if (lu) {
        const bd = n * (NGAM + BAY);
        if (tg > bd && tg < bd + NGAM) {
          /* liếc qua liếc lại trước khi lấy */
          const xem = ds.map((_, i) => i).filter(i => !kq.luot.slice(0, n).some(x => x.i === i));
          const i = tg > bd + NGAM * .75 ? lu.i : xem[Math.floor((tg - bd) * 3.4) % xem.length];
          const c = L.tam(ds[i]); nhin = [Math.max(-1, Math.min(1, (cx + c[0] * S * 1.4 - ch.x) / (W * .3))), .9];
        } else if (tg >= bd + NGAM) mieng = lu.doi ? 'doi' : tg < bd + NGAM + BAY + .9 ? 'nhai' : 'cuoi';
      }
      V.thu(g, ai, ch.x, ch.y, ch.r, nhin, mieng, t);
      g.fillStyle = '#6b3a2e'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = '700 ' + Math.max(12, Math.min(16, ch.r * .5)) + 'px system-ui, sans-serif';
      g.fillText((de.khach.length > 1 ? (n + 1) + '. ' : '') + L.TEN[ai], ch.x, ch.y + ch.r * 1.9);
      theThich(ch.x, ch.y + ch.r * 2.1, ch.r, ai);
    });
    /* miếng sau lưng vẽ trước; miếng đang bay vẽ trên cùng */
    ds.map((p, i) => i).sort((a, b) => (viTri[a].s < 1) - (viTri[b].s < 1) || L.tam(ds[a])[1] + viTri[a].y - L.tam(ds[b])[1] - viTri[b].y).forEach(i => {
      const v = viTri[i], s = v.s || 1;
      g.save(); g.translate(cx + v.x * S, cy + v.y * S); g.scale(s, s);
      V.mieng(g, ds[i], { c: mat.c, R: mat.R }, 0, 0, S, L.banh(de.hinh), cao, dpr);
      if (ds.length > 1 && s > .5) so_(nhan[i][0] * S, nhan[i][1] * S, phanTram(ds[i]));
      g.restore();
    });
    if (goiY && pha === 'cat' && !nhat.length) {
      const q = de.giai[0];
      g.strokeStyle = '#2f8f6b'; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([12, 12]);
      g.beginPath(); g.moveTo(cx + q[0] * S, cy + q[1] * S); g.lineTo(cx + q[2] * S, cy + q[3] * S); g.stroke(); g.setLineDash([]);
    }
    if (keo && pha === 'cat') {
      const q = Math.hypot(keo.b[0] - keo.a[0], keo.b[1] - keo.a[1]) > 24 ? thuCat(sangBanh(keo.a), sangBanh(keo.b)) : { loi: 'truot' };
      g.lineCap = 'round';
      if (q.hai) {
        /* hiện đúng đường dao sẽ đi, cỡ hai miếng, và món bị chạm */
        const v = viTri[q.chon], u = q.duong, X = x => cx + (x + v.x) * S, Y = y => cy + (y + v.y) * S;
        const m = q.hai[0].filter(z => Math.abs(z[0] * u.nx + z[1] * u.ny - u.d) < 1e-6), a = m[0], b = m[m.length - 1];
        const mau = q.loi ? '#cf2f3d' : '#2f8f6b';
        if (a && b) { g.strokeStyle = mau; g.lineWidth = 4; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); }
        q.cham.forEach(z => { g.strokeStyle = '#cf2f3d'; g.lineWidth = 4; g.beginPath(); g.arc(X(z.x), Y(z.y), z.r * S * 1.25, 0, 7); g.stroke(); });
        if (a && b) q.hai.forEach((p, i) => {
          const k = (i ? 1 : -1) * .2, gx = (a[0] + b[0]) / 2 + u.nx * k, gy = (a[1] + b[1]) / 2 + u.ny * k;
          so_(X(gx), Y(gy), Math.round(q.co[i] * 100), mau);
        });
      } else {
        g.strokeStyle = 'rgba(107,58,46,.6)'; g.lineWidth = 4; g.setLineDash([2, 10]);
        g.beginPath(); g.moveTo(keo.a[0], keo.a[1]); g.lineTo(keo.b[0], keo.b[1]); g.stroke(); g.setLineDash([]);
      }
      veDao(keo.b[0], keo.b[1], Math.atan2(keo.b[1] - keo.a[1], keo.b[0] - keo.a[0]));
    } else if (so === 0 && !nhat.length && pha === 'cat' && !luu.sao[0]) {
      const k = (t * .6) % 1;
      veDao(cx + S * .1 - S * .2 * k, cy - S * 1.15 + S * 2.3 * k, 1.66);
    }
  }
  function veDao(x, y, goc) {
    g.save(); g.translate(x, y); g.rotate(goc);
    g.fillStyle = '#e8f0f2'; g.strokeStyle = '#6b3a2e'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(26, 0); g.quadraticCurveTo(4, -13, -28, -8); g.lineTo(-28, 3); g.quadraticCurveTo(0, 5, 26, 0); g.fill(); g.stroke();
    g.fillStyle = '#b5623f'; g.beginPath(); g.rect(-52, -8, 25, 11); g.fill(); g.stroke();
    g.restore();
  }

  function khung(ms) {
    t = ms / 1000;
    if (loiT && t > loiT) loiT = 0;
    if (!loiT) { const s = nhacThuong(); if ($('nhac').textContent !== s) $('nhac').textContent = s; }
    if (de && W) ve();
    requestAnimationFrame(khung);
  }

  const diem = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const sangBanh = p => [(p[0] - cx) / S, (p[1] - cy) / S];
  const LUAT = {
    gau: 'Bác Gấu lấy miếng to nhất', chuot: 'Bé Chuột lấy miếng bé nhất',
    rua: 'Cụ Rùa lấy miếng kề miếng khách trước vừa lấy, nhiều miếng kề thì chọn miếng to',
    tho: 'Cô Thỏ lấy miếng nhiều cà rốt nhất, bằng nhau thì miếng to. Không có thì dỗi',
    soc: 'Chú Sóc lấy miếng nhiều hạt dẻ nhất, bằng nhau thì miếng to. Không có thì dỗi',
    cao: 'Cậu Cáo lấy miếng nhiều dâu nhất, bằng nhau thì miếng to. Không có thì dỗi',
    meo: 'Chị Mèo lấy miếng ít dâu nhất, bằng nhau thì miếng to. Dính dâu là dỗi'
  };
  cv.addEventListener('pointerdown', e => {
    const c = diem(e), ai = de.khach.find((_, i) => { const h = choKhach(i); return Math.abs(c[0] - h.x) < h.r * 1.2 && c[1] > h.y - h.r * 1.4 && c[1] < h.y + h.r * 2.9; });
    if (ai && pha === 'cat') { $('nhac').textContent = LUAT[ai]; loiT = t + 4.5; return; }
    if (pha !== 'cat' || nhat.length >= de.khach.length) return;
    cv.setPointerCapture(e.pointerId); const p = diem(e); keo = { a: p, b: p, id: e.pointerId };
  });
  cv.addEventListener('pointermove', e => { if (keo && e.pointerId === keo.id) keo.b = diem(e); });
  cv.addEventListener('pointerup', e => {
    if (!keo || e.pointerId !== keo.id) return;
    const { a, b } = keo; keo = null;
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 24) cat(sangBanh(a), sangBanh(b));
  });
  cv.addEventListener('pointercancel', () => { keo = null; });
  $('lai').onclick = () => {
    if (pha !== 'cat' || !nhat.length) return;
    const cu = nhat.pop(); ds = cu.ds; datNhan(); viTri.length = 0; cu.viTri.forEach(v => viTri.push(v)); keu(300, 520, .14); nut();
  };
  $('moi').onclick = moi;
  $('tiep').onclick = () => vao(so + 1);
  $('lamlai').onclick = () => {
    if (kq.qua) return datLai();
    /* chưa qua thì giữ nguyên các nhát để sửa tiếp, khỏi cắt lại từ đầu */
    kq = null; pha = 'cat'; $('kq').hidden = true;
    ds.forEach((p, i) => { const c = L.tam(p); viTri[i] = { x: c[0] * .144, y: c[1] * .144, s: 1 }; });
    nut();
  };
  $('truoc').onclick = () => vao(so - 1);
  $('goiy').onclick = () => { goiY = 1; datLai(); };
  $('sau').onclick = () => vao(so + 1);
  $('am').onclick = () => { tat = !tat; luu.tat = tat; ghi(); am(); };
  const am = () => { $('am').classList.toggle('tat', tat); $('am').setAttribute('aria-label', tat ? 'Bật tiếng' : 'Tắt tiếng'); };
  addEventListener('resize', co);
  am(); vao(so);
  requestAnimationFrame(khung);
  window.CB_THU = { cat: (a, b) => cat(a, b), moi, trang: () => ({ so, pha, nhat: nhat.length, mieng: ds.length, qua: kq && kq.qua, dau: kq && kq.dau }), vao };
})();
