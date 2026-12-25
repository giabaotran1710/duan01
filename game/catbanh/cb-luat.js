/* Cắt bánh: hình học và luật. Chạy được cả trong trình duyệt lẫn node (tool/catbanh-de.js).
   Bánh có bán kính 1. Mọi miếng đều lồi vì chỉ cắt thẳng. */
(function (root) {
  'use strict';
  const L = {};
  L.TEN = { gau: 'Bác Gấu', tho: 'Cô Thỏ', soc: 'Chú Sóc', meo: 'Chị Mèo', cao: 'Cậu Cáo', chuot: 'Bé Chuột', rua: 'Cụ Rùa' };
  L.NHO_NHAT = k => .4 / (k + 1);

  L.banh = function (hinh) {
    const p = [];
    if (hinh === 'vuong') {
      const a = .86, r = .2;
      [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([sx, sy, g]) => {
        for (let i = 0; i <= 8; i++) {
          const t = (g + i * 90 / 8) * Math.PI / 180;
          p.push([sx * (a - r) + r * Math.cos(t), sy * (a - r) + r * Math.sin(t)]);
        }
      });
    } else for (let i = 0; i < 80; i++) { const t = i / 80 * Math.PI * 2; p.push([Math.cos(t), Math.sin(t)]); }
    return p;
  };
  L.dienTich = function (p) {
    let s = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }
    return Math.abs(s) / 2;
  };
  L.tam = function (p) {
    let x = 0, y = 0, s = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1];
      s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c;
    }
    return [x / (3 * s), y / (3 * s)];
  };
  /* giữ phần có (n · điểm) <= d */
  function xen(p, nx, ny, d) {
    const r = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const fa = a[0] * nx + a[1] * ny - d, fb = b[0] * nx + b[1] * ny - d;
      if (fa <= 0) r.push(a);
      if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) {
        const t = fa / (fa - fb);
        r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    return r;
  }
  L.chia = (p, nx, ny, d) => [xen(p, nx, ny, d), xen(p, -nx, -ny, -d)];
  L.duong = function (a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const nx = -dy / n, ny = dx / n;
    return { nx, ny, d: a[0] * nx + a[1] * ny };
  };
  /* đoạn ab nằm trong miếng lồi p dài bao nhiêu */
  L.trong = function (p, a, b) {
    let t0 = 0, t1 = 1;
    const dx = b[0] - a[0], dy = b[1] - a[1], c = L.tam(p);
    for (let i = 0; i < p.length; i++) {
      const u = p[i], v = p[(i + 1) % p.length];
      let nx = v[1] - u[1], ny = u[0] - v[0];
      if ((c[0] - u[0]) * nx + (c[1] - u[1]) * ny > 0) { nx = -nx; ny = -ny; }
      const q = (a[0] - u[0]) * nx + (a[1] - u[1]) * ny, m = dx * nx + dy * ny;
      if (Math.abs(m) < 1e-12) { if (q > 0) return 0; continue; }
      const t = -q / m;
      if (m > 0) t1 = Math.min(t1, t); else t0 = Math.max(t0, t);
      if (t0 >= t1) return 0;
    }
    return (t1 - t0) * Math.hypot(dx, dy);
  };
  L.bia = function (hinh) { const ds = [L.banh(hinh)]; ds.hinh = hinh; ds.ca = L.dienTich(ds[0]); return ds; };
  L.chua = function (p, m) {
    let am = 0, duong = 0;
    for (let i = 0; i < p.length; i++) {
      const u = p[i], v = p[(i + 1) % p.length], c = (v[0] - u[0]) * (m.y - u[1]) - (v[1] - u[1]) * (m.x - u[0]);
      if (c > 1e-9) duong++; else if (c < -1e-9) am++;
    }
    return !am || !duong;
  };
  /* chia miếng i bằng đường (nx, ny, d); không được chạm món nào, không được để miếng quá bé */
  L.catMieng = function (ds, i, u, de) {
    const cham = de.mon.filter(m => Math.abs(m.x * u.nx + m.y * u.ny - u.d) < m.r * .7 && L.chua(ds[i], m));
    const hai = L.chia(ds[i], u.nx, u.ny, u.d);
    if (hai.some(p => p.length < 3)) return { loi: 'truot' };
    const co = hai.map(p => L.dienTich(p) / ds.ca);
    const ra = { chon: i, duong: u, hai, co, cham };
    if (cham.length) { ra.loi = 'cham'; return ra; }
    if (Math.min(co[0], co[1]) < L.NHO_NHAT(de.khach.length)) { ra.loi = 'nho'; return ra; }
    const moi = ds.slice(); moi.splice(i, 1, hai[0], hai[1]); moi.hinh = ds.hinh; moi.ca = ds.ca;
    ra.ds = moi; return ra;
  };
  /* nét kéo ab: chia đúng một miếng, là miếng nét đi qua nhiều nhất */
  L.cat = function (ds, a, b, de) {
    let chon = -1, dai = .12;
    ds.forEach((p, i) => { const l = L.trong(p, a, b); if (l > dai) { dai = l; chon = i; } });
    return chon < 0 ? { loi: 'truot' } : L.catMieng(ds, chon, L.duong(a, b), de);
  };
  /* hai miếng có chung đường cắt không */
  L.ke = function (p, q) {
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < .02) continue;
      const tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
      for (let j = 0; j < q.length; j++) {
        const c = q[j], d = q[(j + 1) % q.length];
        if (Math.abs((c[0] - a[0]) * ty - (c[1] - a[1]) * tx) > 1e-6 || Math.abs((d[0] - a[0]) * ty - (d[1] - a[1]) * tx) > 1e-6) continue;
        const s = (c[0] - a[0]) * tx + (c[1] - a[1]) * ty, e = (d[0] - a[0]) * tx + (d[1] - a[1]) * ty;
        if (Math.min(l, Math.max(s, e)) - Math.max(0, Math.min(s, e)) > .04) return true;
      }
    }
    return false;
  };
  /* cỡ miếng tính tròn phần trăm, đúng con số người chơi nhìn thấy */
  L.dem = function (p, de, ca) {
    const s = { to: Math.round(L.dienTich(p) / ca * 100), dau: 0, carot: 0, de: 0 };
    de.mon.forEach(m => { if (L.chua(p, m)) s[m.t]++; });
    return s;
  };
  /* mỗi khách chỉ nhìn một thứ; bằng nhau thì lấy miếng to hơn, vẫn bằng thì lấy miếng nhiều dâu hơn */
  const NHIN = {
    gau: s => [s.to, s.dau], chuot: s => [-s.to, s.dau],
    tho: s => [s.carot, s.to, s.dau], soc: s => [s.de, s.to, s.dau],
    cao: s => [s.dau, s.to], meo: s => [-s.dau, s.to],
    rua: s => [s.ke ? 1 : 0, s.to, s.dau]
  };
  const DOI = { tho: s => !s.carot, soc: s => !s.de, cao: s => !s.dau, meo: s => s.dau > 0 };
  L.chiaPhan = function (ds, de) {
    const so = ds.map(p => L.dem(p, de, ds.ca)), con = ds.map((_, i) => i), luot = [];
    let truoc = -1;
    de.khach.forEach(ai => {
      if (ai === 'rua') con.forEach(i => { so[i].ke = truoc >= 0 && L.ke(ds[i], ds[truoc]); });
      let hay = con[0];
      con.forEach(i => {
        const a = NHIN[ai](so[i]), b = NHIN[ai](so[hay]);
        for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) { if (a[k] > b[k]) hay = i; break; }
      });
      con.splice(con.indexOf(hay), 1); truoc = hay;
      luot.push({ ai, i: hay, doi: !!(DOI[ai] && DOI[ai](so[hay])) });
    });
    const dau = so[con[0]].dau;
    return { so, luot, ban: con[0], dau, qua: dau >= de.can && !luot.some(l => l.doi) };
  };

  root.CB_LUAT = L;
  if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
