/* Hình vẽ kiểu sách tranh cho Cắt bánh. Mặt bánh vẽ sẵn một lần, mỗi miếng chỉ cắt ra từ tấm đó. */
(function () {
  'use strict';
  const V = {}, VIEN = '#6b3a2e', PI = Math.PI, HAI = PI * 2;
  let h = 7;
  const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647;
  function tron(g, x, y, rx, ry, mau, vien, goc) {
    g.beginPath(); g.ellipse(x, y, rx, ry, goc || 0, 0, HAI);
    if (mau) { g.fillStyle = mau; g.fill(); }
    if (vien) { g.lineWidth = vien; g.strokeStyle = VIEN; g.stroke(); }
  }
  function toa(g, x, y, r, a, b) {
    const t = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.15);
    t.addColorStop(0, a); t.addColorStop(1, b); return t;
  }
  function hinh(g, ds, mau, vien) {
    g.beginPath(); g.moveTo(ds[0], ds[1]);
    for (let i = 2; i < ds.length; i += 6) g.bezierCurveTo(ds[i], ds[i + 1], ds[i + 2], ds[i + 3], ds[i + 4], ds[i + 5]);
    g.closePath();
    if (mau) { g.fillStyle = mau; g.fill(); }
    if (vien) { g.lineWidth = vien; g.strokeStyle = VIEN; g.lineJoin = 'round'; g.stroke(); }
  }

  V.mon = function (g, t, x, y, r, goc) {
    g.save(); g.translate(x, y); g.rotate(goc || 0);
    tron(g, r * .14, r * .22, r, r * .92, 'rgba(120,50,40,.22)');
    if (t === 'dau') {
      hinh(g, [0, r * 1.02, -r * .7, r * .7, -r * 1.25, -r * .2, -r * .7, -r * .72, -r * .35, -r * 1.02, -r * .1, -r * .8, 0, -r * .66,
        r * .1, -r * .8, r * .35, -r * 1.02, r * .7, -r * .72, r * 1.25, -r * .2, r * .7, r * .7, 0, r * 1.02],
      toa(g, 0, 0, r, '#ff7a6b', '#c31f3a'), r * .09);
      g.fillStyle = '#ffd977';
      [[-.45, -.2], [0, -.1], [.45, -.22], [-.25, .25], [.25, .28], [0, .62], [-.62, .12], [.62, .1]].forEach(p => tron(g, p[0] * r, p[1] * r, r * .055, r * .09, '#ffd977'));
      tron(g, -r * .45, -r * .42, r * .2, r * .12, 'rgba(255,255,255,.65)', 0, -.6);
      for (let i = -2; i <= 2; i++) {
        g.save(); g.translate(0, -r * .66); g.rotate(i * .62);
        hinh(g, [0, 0, -r * .2, -r * .15, -r * .16, -r * .42, 0, -r * .52, r * .16, -r * .42, r * .2, -r * .15, 0, 0], '#4f9d4a', r * .06);
        g.restore();
      }
    } else if (t === 'carot') {
      g.rotate(.7);
      for (let i = -1; i <= 1; i++) {
        g.save(); g.translate(0, -r * .55); g.rotate(i * .55);
        hinh(g, [0, 0, -r * .28, -r * .2, -r * .22, -r * .6, 0, -r * .68, r * .22, -r * .6, r * .28, -r * .2, 0, 0], '#5cab55', r * .07);
        g.restore();
      }
      hinh(g, [0, r * 1.12, -r * .2, r * .8, -r * .62, -r * .1, -r * .56, -r * .42, -r * .46, -r * .78, r * .46, -r * .78, r * .56, -r * .42,
        r * .62, -r * .1, r * .2, r * .8, 0, r * 1.12], toa(g, 0, -r * .2, r, '#ffb14e', '#e06513'), r * .09);
      g.strokeStyle = '#b64d0c'; g.lineWidth = r * .08; g.lineCap = 'round';
      [[-.5, -.18, -.1, -.1], [.45, .08, .1, .16], [-.3, .42, 0, .48]].forEach(p => { g.beginPath(); g.moveTo(p[0] * r, p[1] * r); g.lineTo(p[2] * r, p[3] * r); g.stroke(); });
    } else {
      hinh(g, [0, -r, r * .4, -r * .72, r * 1.14, -r * .3, r, r * .25, r * .86, r * .98, -r * .86, r * .98, -r, r * .25,
        -r * 1.14, -r * .3, -r * .4, -r * .72, 0, -r], toa(g, 0, 0, r, '#b9713c', '#5f2c14'), r * .09);
      hinh(g, [-r * .86, r * .46, -r * .3, r * .2, r * .3, r * .2, r * .86, r * .46, r * .5, r * .98, -r * .5, r * .98, -r * .86, r * .46], '#e9c58f', r * .06);
      tron(g, -r * .42, -r * .28, r * .2, r * .11, 'rgba(255,255,255,.55)', 0, -.7);
    }
    g.restore();
  };

  /* tấm mặt bánh: kem, bông kem viền, món trang trí; S = số điểm ảnh ứng với bán kính 1 */
  V.matBanh = function (de, S) {
    const c = document.createElement('canvas'), R = Math.ceil(S * 1.1);
    c.width = c.height = R * 2;
    const g = c.getContext('2d'), p = CB_LUAT.banh(de.hinh);
    g.translate(R, R);
    const duong = () => { g.beginPath(); p.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](v[0] * S, v[1] * S)); g.closePath(); };
    duong(); g.fillStyle = toa(g, 0, 0, S, '#fff6e4', '#f6d7b4'); g.fill();
    g.save(); duong(); g.clip();
    h = 11; g.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = (rnd() * 2 - 1) * S, y = (rnd() * 2 - 1) * S, a = rnd() * HAI, d = S * (.05 + rnd() * .09);
      g.strokeStyle = rnd() < .5 ? 'rgba(255,255,255,.55)' : 'rgba(214,160,120,.16)';
      g.lineWidth = S * .022; g.beginPath(); g.arc(x, y, d, a, a + 1.6); g.stroke();
    }
    ['#ef7f8e', '#7fbfb0', '#f2b441'].forEach(m => { for (let i = 0; i < 14; i++) tron(g, (rnd() * 1.6 - .8) * S, (rnd() * 1.6 - .8) * S, S * .011, S * .011, m); });
    duong(); g.strokeStyle = 'rgba(236,128,140,.5)'; g.lineWidth = S * .2; g.stroke();
    g.restore();
    /* bông kem quanh mép */
    const n = 30;
    let chu = 0; const L = p.map((v, i) => { const u = p[(i + 1) % p.length], l = Math.hypot(u[0] - v[0], u[1] - v[1]); chu += l; return l; });
    for (let k = 0; k < n; k++) {
      let s = (k + .5) / n * chu, i = 0;
      while (s > L[i]) s -= L[i++];
      const a = p[i], b = p[(i + 1) % p.length], t = s / L[i];
      const x = (a[0] + (b[0] - a[0]) * t) * S * .92, y = (a[1] + (b[1] - a[1]) * t) * S * .92, r = S * .072;
      tron(g, x + r * .15, y + r * .25, r, r, 'rgba(160,80,60,.2)');
      tron(g, x, y, r, r, toa(g, x, y, r, '#ffffff', '#f4cfc4'), S * .007);
      g.beginPath(); g.arc(x, y, r * .5, .3, 3.9); g.strokeStyle = 'rgba(190,110,100,.5)'; g.lineWidth = S * .009; g.stroke();
    }
    de.mon.forEach(m => V.mon(g, m.t, m.x * S, m.y * S, m.r * S, m.g));
    return { c, R };
  };

  /* một miếng bánh có bề dày: cạnh ngoài phủ kem, mặt cắt lộ bông lan và lớp mứt */
  V.mieng = function (g, p, mat, x, y, S, goc, cao, dpr) {
    const ca = goc || CB_LUAT.banh('tron');
    g.save(); g.translate(x, y);
    const ve = (dy) => { g.beginPath(); p.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](v[0] * S, v[1] * S + dy)); g.closePath(); };
    ve(cao + S * .05); g.fillStyle = 'rgba(110,50,40,.2)'; g.fill();
    const c = CB_LUAT.tam(p);
    const tren = q => ca.some((v, i) => {
      const u = ca[(i + 1) % ca.length], dx = u[0] - v[0], dy = u[1] - v[1];
      return Math.abs((q[0] - v[0]) * dy - (q[1] - v[1]) * dx) / Math.hypot(dx, dy) < .004;
    });
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      if ((a[0] - c[0]) * nx + (a[1] - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
      if (ny <= 0) return;
      const ngoai = tren([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      const dai = (t0, t1, mau) => {
        g.beginPath(); g.moveTo(a[0] * S, a[1] * S + t0 * cao); g.lineTo(b[0] * S, b[1] * S + t0 * cao);
        g.lineTo(b[0] * S, b[1] * S + t1 * cao); g.lineTo(a[0] * S, a[1] * S + t1 * cao); g.closePath();
        g.fillStyle = mau; g.fill(); g.strokeStyle = mau; g.lineWidth = 1; g.stroke();
      };
      const toi = ny / Math.hypot(nx, ny);
      if (ngoai) { dai(0, 1, toi > .8 ? '#ee9aa0' : '#d97f89'); dai(.82, 1, '#c96a76'); }
      else { dai(0, 1, '#f3c56b'); dai(.4, .58, '#d8455a'); dai(.58, .68, '#fff0d8'); dai(0, .1, '#fff6e4'); dai(.9, 1, '#cf9440'); }
    });
    ve(0); g.save(); g.clip(); g.drawImage(mat.c, -mat.R / dpr, -mat.R / dpr, mat.c.width / dpr, mat.c.height / dpr); g.restore();
    ve(0); g.strokeStyle = VIEN; g.lineWidth = Math.max(1.2, S * .012); g.lineJoin = 'round'; g.stroke();
    g.beginPath();
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      if ((a[0] - c[0]) * nx + (a[1] - c[1]) * ny < 0) ny = -ny;
      if (ny > 0) { g.moveTo(a[0] * S, a[1] * S + cao); g.lineTo(b[0] * S, b[1] * S + cao); }
    });
    g.stroke();
    g.restore();
  };

  /* đầu thú; nhin = [-1..1, -1..1], mieng: 'cuoi' | 'thuong' | 'doi' | 'nhai' */
  V.thu = function (g, ai, x, y, r, nhin, mieng, t) {
    const M = { gau: ['#c48a58', '#8f5a34', '#f1d6b2'], tho: ['#fbf3ee', '#d9c4bd', '#ffffff'], meo: ['#f4b25c', '#c97a2c', '#ffeeda'],
      soc: ['#cf7440', '#94481f', '#f6dcc0'], cao: ['#ee7a32', '#b4491a', '#fff4e8'],
      chuot: ['#b9b6c4', '#85809a', '#f3eef2'], rua: ['#9cc46a', '#5f8c3f', '#e4eec0'] }[ai];
    const net = r * .065;
    g.save(); g.translate(x, y + Math.sin(t * 1.8 + x) * r * .03);
    /* vai áo */
    const AO = { gau: '#5b8fb0', tho: '#e88c9c', meo: '#7fae6e', soc: '#e6b04a', cao: '#8a6fb0', chuot: '#d9607a', rua: '#a8743f' }[ai];
    hinh(g, [-r * 1.05, r * 1.4, -r, r * .7, -r * .55, r * .6, 0, r * .6, r * .55, r * .6, r, r * .7, r * 1.05, r * 1.4], AO, net);
    if (ai === 'rua') {
      tron(g, 0, r * .75, r * 1.25, r * .8, toa(g, 0, r * .5, r * 1.2, '#c99455', '#7c4f28'), net);
      g.strokeStyle = 'rgba(80,45,25,.6)'; g.lineWidth = net * .8; g.beginPath();
      [-1, 1].forEach(q => { g.moveTo(q * r * .95, r * .25); g.lineTo(q * r * 1.05, r * .95); }); g.stroke();
    }
    const tai = (s) => {
      g.save(); g.scale(s, 1);
      if (ai === 'tho') { tron(g, r * .38, -r * 1.12, r * .24, r * .68, M[0], net, .2); tron(g, r * .38, -r * 1.1, r * .11, r * .48, '#f6b7bd', 0, .2); }
      else if (ai === 'chuot') { tron(g, r * .8, -r * .66, r * .52, r * .52, M[0], net); tron(g, r * .8, -r * .64, r * .34, r * .34, '#f6b7bd'); }
      else if (ai === 'rua') { /* rùa không có tai, chỉ có mai sau lưng */ }
      else if (ai === 'gau') { tron(g, r * .66, -r * .68, r * .34, r * .34, M[0], net); tron(g, r * .66, -r * .68, r * .17, r * .17, M[2]); }
      else {
        hinh(g, [r * .2, -r * .72, r * .45, -r, r * .7, -r * 1.3, r * .88, -r * 1.34, r * .98, -r * 1.1, r, -r * .7, r * .9, -r * .35], M[0], net);
        hinh(g, [r * .46, -r * .74, r * .6, -r * .92, r * .7, -r * 1.06, r * .8, -r * 1.1, r * .84, -r * .94, r * .84, -r * .72, r * .8, -r * .56], ai === 'cao' ? '#5a2c1c' : '#f6b7bd');
      }
      g.restore();
    };
    tai(1); tai(-1);
    tron(g, 0, 0, r, r * .9, toa(g, 0, 0, r, M[0], M[1]), net);
    if (ai === 'cao') hinh(g, [-r * .98, r * .05, -r * .5, -r * .02, -r * .2, r * .2, 0, r * .3, r * .2, r * .2, r * .5, -r * .02, r * .98, r * .05,
      r * .8, r * .7, r * .35, r * .9, 0, r * .9, -r * .35, r * .9, -r * .8, r * .7, -r * .98, r * .05], M[2], net * .6);
    else tron(g, 0, r * .36, r * .55, r * .4, M[2]);
    if (ai === 'meo') { g.strokeStyle = M[1]; g.lineWidth = r * .09; g.lineCap = 'round'; [-.22, 0, .22].forEach(d => { g.beginPath(); g.moveTo(d * r, -r * .84); g.lineTo(d * r * .8, -r * .6); g.stroke(); }); }
    if (ai === 'rua') {
      [-1, 1].forEach(q => { tron(g, q * r * .5, -r * .6, r * .12, r * .08, 'rgba(80,120,50,.45)', 0, q * .5); });
      tron(g, 0, -r * .72, r * .13, r * .07, 'rgba(80,120,50,.45)');
      g.strokeStyle = VIEN; g.lineWidth = net * .7;
      [-1, 1].forEach(q => { g.beginPath(); g.arc(q * r * .38, -r * .12, r * .3, 0, HAI); g.stroke(); });
      g.beginPath(); g.moveTo(-r * .08, -r * .14); g.lineTo(r * .08, -r * .14); g.stroke();
    }
    if (ai === 'chuot') {
      g.strokeStyle = VIEN; g.lineWidth = net * .5; g.beginPath();
      [-1, 1].forEach(q => [.2, .36].forEach(y => { g.moveTo(q * r * .5, y * r); g.lineTo(q * r * 1.12, (y * 1.5 - .16) * r); })); g.stroke();
    }
    const chop = (t + x * .013) % 3.6 < .14;
    for (const s of [-1, 1]) {
      const ex = s * r * .38, ey = -r * .12;
      if (chop || mieng === 'nhai') { g.beginPath(); g.arc(ex, ey + (mieng === 'nhai' ? r * .05 : 0), r * .13, PI * 1.1, PI * 1.9); g.strokeStyle = VIEN; g.lineWidth = net; g.stroke(); }
      else {
        tron(g, ex, ey, r * .19, r * .22, '#fff', net * .7);
        tron(g, ex + nhin[0] * r * .07, ey + nhin[1] * r * .09, r * .11, r * .13, '#3a221c');
        tron(g, ex + nhin[0] * r * .07 - r * .035, ey + nhin[1] * r * .09 - r * .05, r * .04, r * .04, '#fff');
      }
      if (mieng === 'doi') { g.beginPath(); g.moveTo(ex - s * r * .18, ey - r * .25); g.lineTo(ex + s * r * .16, ey - r * .36); g.strokeStyle = VIEN; g.lineWidth = net * 1.2; g.stroke(); }
      tron(g, s * r * .62, r * .24, r * .16, r * .1, 'rgba(235,100,110,.38)');
    }
    tron(g, 0, r * .2, r * .13, r * .09, ai === 'tho' || ai === 'meo' || ai === 'chuot' ? '#d9697a' : '#3a221c');
    g.strokeStyle = VIEN; g.lineWidth = net; g.lineCap = 'round'; g.beginPath();
    if (mieng === 'doi') g.arc(0, r * .66, r * .17, PI * 1.15, PI * 1.85);
    else if (mieng === 'nhai') { const o = Math.abs(Math.sin(t * 14)); g.ellipse(0, r * .48, r * .15, r * (.04 + o * .1), 0, 0, HAI); g.fillStyle = '#9c3b43'; g.fill(); }
    else if (mieng === 'cuoi') { g.arc(0, r * .34, r * .24, .25, PI - .25); }
    else { g.arc(-r * .11, r * .38, r * .11, .1, PI * .85); g.moveTo(r * .22, r * .42); g.arc(r * .11, r * .38, r * .11, .15, PI * .9); }
    g.stroke();
    if (ai === 'tho' || ai === 'chuot') { g.fillStyle = '#fff'; g.fillRect(-r * .09, r * .48, r * .18, r * .14); g.lineWidth = net * .6; g.strokeRect(-r * .09, r * .48, r * .18, r * .14); }
    g.restore();
  };

  /* khăn trải bàn kẻ ô và đĩa */
  V.ban = function (g, w, hh) {
    g.fillStyle = '#f7e7cd'; g.fillRect(0, 0, w, hh);
    const o = Math.max(34, w / 9);
    g.fillStyle = 'rgba(214,92,86,.09)';
    for (let x = 0; x < w; x += o * 2) g.fillRect(x, 0, o, hh);
    for (let y = 0; y < hh; y += o * 2) g.fillRect(0, y, w, o);
  };
  V.dia = function (g, x, y, r) {
    tron(g, x, y + r * .1, r * 1.04, r * 1.02, 'rgba(110,60,40,.18)');
    tron(g, x, y, r, r, toa(g, x, y, r, '#ffffff', '#d9ecec'), Math.max(1.5, r * .012));
    tron(g, x, y, r * .9, r * .9, '', 0);
    g.beginPath(); g.arc(x, y, r * .93, 0, HAI); g.strokeStyle = '#6fb3b8'; g.lineWidth = r * .025; g.setLineDash([r * .05, r * .06]); g.stroke(); g.setLineDash([]);
  };
  window.CB_VE = V;
})();
