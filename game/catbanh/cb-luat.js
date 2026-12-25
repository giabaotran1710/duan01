/* Cắt bánh: hình học và luật. Chạy được cả trong trình duyệt lẫn node (tool/catbanh-de.js).
   Bánh có bán kính 1. Mọi miếng đều lồi vì chỉ cắt thẳng. */
(function (root) {
  'use strict';
  const L = {};
  L.TEN = { gau: 'Bác Gấu', tho: 'Cô Thỏ', soc: 'Chú Sóc', meo: 'Chị Mèo', cao: 'Cậu Cáo' };
  /* to = giá của cả chiếc bánh tính theo diện tích; các số còn lại là giá mỗi món trên mặt */
  L.KHAU_VI = {
    ban:  { to: 1.5, dau: 1 },
    gau:  { to: 1 },
    tho:  { to: 2, carot: 1 },
    soc:  { to: 2, de: 1 },
    meo:  { to: 3, dau: -.7 },
    cao:  { to: 3.5, dau: .6 }
  };
  L.NHO_NHAT = k => .45 / (k + 1);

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
  /* một nhát: chia đúng một miếng, là miếng mà nét kéo đi qua nhiều nhất */
  L.cat = function (ds, a, b, k) {
    let chon = -1, dai = .12;
    ds.forEach((p, i) => { const l = L.trong(p, a, b); if (l > dai) { dai = l; chon = i; } });
    if (chon < 0) return { loi: 'truot' };
    const u = L.duong(a, b), hai = L.chia(ds[chon], u.nx, u.ny, u.d);
    const ca = L.dienTich(L.banh(ds.hinh));
    if (hai.some(p => p.length < 3 || L.dienTich(p) / ca < L.NHO_NHAT(k))) return { loi: 'nho' };
    const moi = ds.slice(); moi.splice(chon, 1, hai[0], hai[1]); moi.hinh = ds.hinh;
    return { ds: moi, chon, duong: u };
  };
  L.bia = function (hinh) { const ds = [L.banh(hinh)]; ds.hinh = hinh; return ds; };

  const TRON = []; for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2; TRON.push([Math.cos(t), Math.sin(t)]); }
  /* phần của một món (tính là hình tròn) rơi vào miếng p */
  function phan(p, m) {
    let q = TRON.map(v => [m.x + v[0] * m.r, m.y + v[1] * m.r]);
    const goc = L.dienTich(q), c = L.tam(p);
    for (let i = 0; i < p.length && q.length; i++) {
      const u = p[i], v = p[(i + 1) % p.length];
      let nx = v[1] - u[1], ny = u[0] - v[0];
      if (nx * nx + ny * ny < 1e-12) continue;
      let d = u[0] * nx + u[1] * ny;
      if (c[0] * nx + c[1] * ny > d) { nx = -nx; ny = -ny; d = -d; }
      const n = Math.hypot(nx, ny);
      if ((m.x * nx + m.y * ny - d) / n <= -m.r) continue;
      q = xen(q, nx, ny, d);
    }
    return q.length > 2 ? L.dienTich(q) / goc : 0;
  }
  L.phanTich = function (p, de, ca) {
    const s = { to: L.dienTich(p) / ca, dau: 0, carot: 0, de: 0 };
    de.mon.forEach(m => { s[m.t] += phan(p, m); });
    return s;
  };
  L.gia = function (ai, s) {
    const k = L.KHAU_VI[ai];
    let g = 0;
    for (const t in k) g += k[t] * s[t];
    return g;
  };
  L.caBanh = function (ai, de) {
    const s = { to: 1, dau: 0, carot: 0, de: 0 };
    de.mon.forEach(m => { s[m.t] += 1; });
    return L.gia(ai, s);
  };
  /* khách chọn lần lượt, bạn lấy miếng còn lại. Hai miếng gần bằng nhau thì khách lấy miếng bạn thích hơn. */
  L.chiaPhan = function (ds, de) {
    const ca = L.dienTich(L.banh(de.hinh));
    const so = ds.map(p => L.phanTich(p, de, ca));
    const con = so.map((_, i) => i), luot = [];
    de.khach.forEach(ai => {
      const nguong = Math.abs(L.caBanh(ai, de)) * .015;
      const max = Math.max(...con.map(i => L.gia(ai, so[i])));
      const ngang = con.filter(i => L.gia(ai, so[i]) >= max - nguong);
      const i = ngang.reduce((a, b) => L.gia('ban', so[b]) > L.gia('ban', so[a]) ? b : a);
      con.splice(con.indexOf(i), 1);
      luot.push({ ai, i, doi: L.gia(ai, so[i]) < .6 * L.caBanh(ai, de) / (de.khach.length + 1) });
    });
    return { so, luot, ban: con[0], gia: L.gia('ban', so[con[0]]) };
  };
  /* 0 = nhát tệ nhất, 100 = nhát tốt nhất máy tìm được */
  L.diem = (gia, de) => Math.max(0, Math.min(100, Math.round((gia - de.te) / (de.tot - de.te) * 100)));
  L.sao = d => d >= 85 ? 3 : d >= 60 ? 2 : d >= 30 ? 1 : 0;

  root.CB_LUAT = L;
  if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
