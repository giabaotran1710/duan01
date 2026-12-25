/* Cắt bánh: vòng chơi. Một canvas cho cả cảnh, nút là HTML. */
(function () {
  'use strict';
  const L = CB_LUAT, V = CB_VE, DE = CB_DE;
  const $ = id => document.getElementById(id);
  const cv = $('cv'), g = cv.getContext('2d');
  const KHOA = 'cb_tien_do';
  const luu = (() => { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch (e) { return {}; } })();
  luu.sao = luu.sao || [];
  const ghi = () => { try { localStorage.setItem(KHOA, JSON.stringify(luu)); } catch (e) { /* máy chặn lưu thì thôi */ } };

  let so = Math.min(DE.length - 1, luu.banh || 0), de, ds, nhat = [], mat, W = 0, H = 0, S = 100, cx = 0, cy = 0, cao = 10, dpr = 1;
  let pha = 'cat', t = 0, tPha = 0, keo = null, kq = null, doi = 0, thua = false, loiT = 0;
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
    $('mon').textContent = de.khach.length === 1 ? 'Bạn cắt, khách chọn trước' : 'Bạn cắt, hai khách chọn trước';
  }
  function datLai() {
    ds = L.bia(de.hinh); nhat = []; kq = null; pha = 'cat'; tPha = t; keo = null;
    viTri.length = 0; viTri.push({ x: 0, y: 0 });
    $('kq').hidden = true;
    nut();
  }
  function loi(s) { $('nhac').textContent = s; loiT = t + 2.2; keu(180, 110, .18, 'triangle'); }
  function nhacThuong() {
    const k = de.khach.length, con = k - nhat.length;
    if (pha !== 'cat') return '';
    if (!con) return 'Ưng thì bấm Mời, chưa ưng thì Gắn lại';
    if (so === 0 && !nhat.length) return 'Vuốt ngang qua bánh để cắt một nhát';
    if (so === 10 && !nhat.length) return 'Hai khách: khách nào phải lấy miếng quá tệ sẽ dỗi';
    return con === 1 && !nhat.length ? 'Cắt một nhát' : 'Còn ' + con + ' nhát';
  }
  function nut() {
    const du = nhat.length === de.khach.length;
    $('lai').disabled = !nhat.length || pha !== 'cat';
    $('moi').disabled = !du || pha !== 'cat';
    $('day').classList.toggle('du', du && pha === 'cat');
    $('day').classList.toggle('an', pha !== 'cat');
  }

  function cat(a, b) {
    if (pha !== 'cat' || nhat.length >= de.khach.length) return;
    /* nét kéo tính trên bàn: miếng đã tách ra được dời về chỗ cũ trước khi cắt */
    const giua = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let lech = { x: 0, y: 0 }, gan = 1e9;
    ds.forEach((p, i) => { const c = L.tam(p), d = Math.hypot(c[0] + viTri[i].x - giua[0], c[1] + viTri[i].y - giua[1]); if (d < gan) { gan = d; lech = viTri[i]; } });
    a = [a[0] - lech.x, a[1] - lech.y]; b = [b[0] - lech.x, b[1] - lech.y];
    const r = L.cat(ds, a, b, de.khach.length);
    if (r.loi) return loi(r.loi === 'nho' ? 'Miếng bé quá, khách không nhận' : 'Kéo dài qua mặt bánh nhé');
    nhat.push({ ds, viTri: viTri.map(v => ({ x: v.x, y: v.y })) });
    const cu = viTri[r.chon];
    viTri.splice(r.chon, 1, { x: cu.x, y: cu.y }, { x: cu.x, y: cu.y });
    ds = r.ds;
    keu(900, 200, .16, 'sawtooth', .07);
    loiT = 0; nut();
  }
  function moi() {
    if (pha !== 'cat' || nhat.length !== de.khach.length) return;
    kq = L.chiaPhan(ds, de); pha = 'moi'; tPha = t; kq.daKeu = [];
    nut(); keu(520, 780, .2);
  }
  const NGAM = 1.3, BAY = .65;
  function ketThuc() {
    pha = 'xong';
    const d = L.diem(kq.gia, de), sao = L.sao(d), doiMoi = kq.luot.filter(x => x.doi).length;
    doi += doiMoi; thua = doi >= 3;
    luu.sao[so] = Math.max(luu.sao[so] || 0, sao); ghi();
    $('tongSao').textContent = luu.sao.reduce((s, v) => s + (v || 0), 0) + '/' + DE.length * 3;
    $('kqSao').dataset.sao = sao;
    $('kqSao').setAttribute('aria-label', sao + ' sao');
    $('kqTen').textContent = thua ? 'Khách bỏ về cả rồi' : doiMoi ? 'Có khách dỗi (' + doi + '/3)' : ['Hụt mất miếng ngon', 'Cũng có phần', 'Khéo tay đấy', 'Nhát dao thần sầu'][sao];
    const dau = Math.round(kq.so[kq.ban].dau * 10) / 10, ca = de.mon.filter(m => m.t === 'dau').length;
    $('kqSo').textContent = 'Bạn được ' + String(dau).replace('.', ',') + '/' + ca + ' quả dâu · ' + d + ' điểm trên 100';
    $('tiep').textContent = thua ? 'Chơi lại từ đầu' : so === DE.length - 1 ? 'Về bánh đầu' : 'Bánh sau';
    $('kq').hidden = false;
    [523, 659, 784].slice(0, sao).forEach((f, i) => setTimeout(() => keu(f, f, .3), i * 160));
  }

  /* ---------- vẽ ---------- */
  function monNho(x, y, r, loai) { V.mon(g, loai, x, y, r, 0); }
  function theThich(x, y, r, ai) {
    const k = L.KHAU_VI[ai], mon = Object.keys(k).filter(n => n !== 'to');
    const chu = ai === 'gau' ? 'thích miếng to' : mon.length && k[mon[0]] < 0 ? 'ghét' : ai === 'cao' ? 'to và' : 'mê';
    g.font = '600 ' + Math.max(12, Math.min(15, r * .44)) + 'px system-ui, sans-serif';
    const wc = g.measureText(chu).width, wm = mon.length ? r * .8 : 0, w = wc + wm + 18, hh = Math.max(24, r * .8);
    g.fillStyle = mon.length && k[mon[0]] < 0 ? '#fde3df' : '#fffaf0'; g.strokeStyle = '#6b3a2e'; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y, w, hh, hh / 2) : g.rect(x - w / 2, y, w, hh); g.fill(); g.stroke();
    g.fillStyle = '#6b3a2e'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(chu, x - w / 2 + 9, y + hh / 2 + 1);
    if (mon.length) monNho(x - w / 2 + 9 + wc + wm * .55, y + hh / 2, hh * .3, mon[0]);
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
      g.restore();
    });
    if (keo && pha === 'cat') {
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(107,58,46,.75)'; g.lineWidth = 5; g.setLineDash([2, 11]);
      g.beginPath(); g.moveTo(keo.a[0], keo.a[1]); g.lineTo(keo.b[0], keo.b[1]); g.stroke(); g.setLineDash([]);
      veDao(keo.b[0], keo.b[1], Math.atan2(keo.b[1] - keo.a[1], keo.b[0] - keo.a[0]));
    } else if (so === 0 && !nhat.length && pha === 'cat') {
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
  cv.addEventListener('pointerdown', e => {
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
    const cu = nhat.pop(); ds = cu.ds; viTri.length = 0; cu.viTri.forEach(v => viTri.push(v)); keu(300, 520, .14); nut();
  };
  $('moi').onclick = moi;
  $('tiep').onclick = () => { if (thua) { doi = 0; thua = false; vao(0); } else vao(so + 1); };
  $('lamlai').onclick = () => { if (!thua) datLai(); else { doi = 0; thua = false; vao(0); } };
  $('truoc').onclick = () => vao(so - 1);
  $('sau').onclick = () => vao(so + 1);
  $('am').onclick = () => { tat = !tat; luu.tat = tat; ghi(); am(); };
  const am = () => { $('am').classList.toggle('tat', tat); $('am').setAttribute('aria-label', tat ? 'Bật tiếng' : 'Tắt tiếng'); };
  addEventListener('resize', co);
  am(); vao(so);
  requestAnimationFrame(khung);
  window.CB_THU = { cat: (a, b) => cat(a, b), moi, trang: () => ({ so, pha, nhat: nhat.length, mieng: ds.length, gia: kq && L.diem(kq.gia, de) }), vao };
})();
