/* Gà năng động - "xưởng tạc": dựng lưới 3D bằng mã ngay lúc mở game (không có tệp hình nào).
 *   khối tiện (lathe), khối đùn theo hình vẽ 2D kiểu SVG (dun), ống theo đường cong (ong),
 *   khối nặn mềm (nan: gộp mượt các quả cầu, viên nhộng rồi dựng lưới "surface nets"), hộp, lá cong...
 */
(function () {
  'use strict';
  const G = window.GND, T = G.T;

  // Đường vẽ kiểu SVG (M L H V Q C Z, chữ thường là tương đối) -> đa giác
  function duong(d, buoc) {
    buoc = buoc || 7; const tk = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g), out = []; let i = 0, c = '', x = 0, y = 0, x0 = 0, y0 = 0;
    const n = () => parseFloat(tk[i++]);
    while (i < tk.length) {
      if (/[a-zA-Z]/.test(tk[i])) c = tk[i++];
      const r = c === c.toLowerCase(), k = c.toUpperCase(), bx = r ? x : 0, by = r ? y : 0;
      if (k === 'M') { x = bx + n(); y = by + n(); x0 = x; y0 = y; out.push([x, y]); c = r ? 'l' : 'L'; }
      else if (k === 'L') { x = bx + n(); y = by + n(); out.push([x, y]); }
      else if (k === 'H') { x = bx + n(); out.push([x, y]); }
      else if (k === 'V') { y = by + n(); out.push([x, y]); }
      else if (k === 'Q') { const a = bx + n(), b = by + n(), e = bx + n(), f = by + n(); for (let s = 1; s <= buoc; s++) { const t = s / buoc, u = 1 - t; out.push([u * u * x + 2 * u * t * a + t * t * e, u * u * y + 2 * u * t * b + t * t * f]); } x = e; y = f; }
      else if (k === 'C') { const a = bx + n(), b = by + n(), p = bx + n(), q = by + n(), e = bx + n(), f = by + n(); for (let s = 1; s <= buoc; s++) { const t = s / buoc, u = 1 - t; out.push([u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * p + t * t * t * e, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * q + t * t * t * f]); } x = e; y = f; }
      else if (k === 'Z') { x = x0; y = y0; }
      else i++;
    }
    const o = []; for (const p of out) { const l = o[o.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[1]) > 1e-4) o.push(p); }
    if (o.length > 1 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < 1e-4) o.pop();
    return o;
  }
  G.duong = duong;
  const dt = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };

  function catTai(p) { // ear clipping, đa giác ngược chiều kim đồng hồ
    const n = p.length, V = []; for (let i = 0; i < n; i++) V.push(i); const out = []; let g = 0;
    const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    while (V.length > 3 && g < 4 * n) {
      let ok = false;
      for (let i = 0; i < V.length; i++) {
        const a = V[(i + V.length - 1) % V.length], b = V[i], c = V[(i + 1) % V.length]; if (cr(p[a], p[b], p[c]) <= 1e-9) continue;
        let trong = false; for (const k of V) { if (k === a || k === b || k === c) continue; if (cr(p[a], p[b], p[k]) >= 0 && cr(p[b], p[c], p[k]) >= 0 && cr(p[c], p[a], p[k]) >= 0) { trong = true; break; } }
        if (trong) continue; out.push(a, b, c); V.splice(i, 1); ok = true; break;
      }
      if (!ok) { V.splice(0, 1); } g++;
    }
    if (V.length === 3) out.push(V[0], V[1], V[2]); return out;
  }

  G.Tac = function () {
    const pos = [], nor = [], uv = [], at = [], idx = [];
    let col = 0, part = 1, pat = 0, lw = 64, us = 1, vs = 1, uo = 0, vo = 0, uc = 1, uS = 0;
    const o = {
      mau(c, p, l) { col = c; pat = p || 0; if (l !== undefined) lw = Math.round(l * 64); return o; },
      phan(p) { part = p; return o; },
      net(l) { lw = Math.round(l * 64); return o; },
      tile(u, v, a, b, g) { us = u; vs = v === undefined ? u : v; uo = a || 0; vo = b || 0; uc = Math.cos(g || 0); uS = Math.sin(g || 0); return o; }, // g: xoay hoa văn
      get soDinh() { return pos.length / 3; },
    };
    const cof = m => [m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8], m[2] * m[9] - m[1] * m[10], m[0] * m[10] - m[2] * m[8], m[1] * m[8] - m[0] * m[9], m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4]];
    let cm = null, cw = null, lat = false;
    function capNhat() { cm = T.m; cw = cof(cm); const d = cm[0] * cw[0] + cm[1] * cw[1] + cm[2] * cw[2]; lat = d < 0; if (lat) cw = cw.map(v => -v); }
    function V(x, y, z, a, b, c, u, v) {
      const m = cm, w = cw; pos.push(m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]);
      const nx = w[0] * a + w[1] * b + w[2] * c, ny = w[3] * a + w[4] * b + w[5] * c, nz = w[6] * a + w[7] * b + w[8] * c, l = 1 / (Math.hypot(nx, ny, nz) || 1);
      nor.push(nx * l, ny * l, nz * l); uv.push((u * uc + v * uS) * us + uo, (v * uc - u * uS) * vs + vo); at.push(col, part, pat, lw); return pos.length / 3 - 1;
    }
    const tri = (a, b, c) => { if (lat) idx.push(a, c, b); else idx.push(a, b, c); };
    const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };

    // Mặt tham số: f(u,v)->[x,y,z]; pháp tuyến = du x dv (lat = -1 để đảo)
    o.mat = function (nu, nv, f, opt) {
      opt = opt || {}; capNhat(); const s = opt.dao ? -1 : 1, e = 1e-3, b = pos.length / 3;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const u = i / nu, v = j / nv, p = f(u, v), a0 = f(Math.max(0, u - e), v), a1 = f(Math.min(1, u + e), v), b0 = f(u, Math.max(0, v - e)), b1 = f(u, Math.min(1, v + e));
        let ax = a1[0] - a0[0], ay = a1[1] - a0[1], az = a1[2] - a0[2], bx = b1[0] - b0[0], by = b1[1] - b0[1], bz = b1[2] - b0[2];
        let nx = (ay * bz - az * by) * s, ny = (az * bx - ax * bz) * s, nz = (ax * by - ay * bx) * s; if (nx * nx + ny * ny + nz * nz < 1e-18) { const q = opt.cuc ? opt.cuc(u, v) : [0, 1, 0]; nx = q[0]; ny = q[1]; nz = q[2]; }
        const q = opt.uv ? opt.uv(u, v, p) : [u, v]; V(p[0], p[1], p[2], nx, ny, nz, q[0], q[1]);
      }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j, c = a + nv + 1; if (s > 0) quad(a, c, c + 1, a + 1); else quad(a, a + 1, c + 1, c); }
      return o;
    };

    // Khối tiện quanh trục y: prof [[r,y] hoặc [r,y,1=gãy góc, đổi phần]] từ dưới lên
    o.tien = function (prof, seg, opt) {
      opt = opt || {}; capNhat(); seg = seg || 20; const doan = [[]]; let arc = 0;
      prof.forEach((p, i) => { if (i) arc += Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]); const q = { r: p[0], y: p[1], l: arc }; doan[doan.length - 1].push(q); if (p[2] && i && i < prof.length - 1) doan.push([Object.assign({}, q)]); });
      const p0 = part, a0 = opt.tu || 0, a1 = opt.den === undefined ? Math.PI * 2 : opt.den;
      for (const D of doan) {
        const b = pos.length / 3, n = D.length;
        for (let j = 0; j < n; j++) {
          const A = D[Math.max(0, j - 1)], B = D[Math.min(n - 1, j + 1)]; let nr = B.y - A.y, ny = -(B.r - A.r); const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
          for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg, c = Math.cos(a), s = Math.sin(a); const uu = opt.phang ? c * D[j].r : i / seg; V(c * D[j].r, D[j].y, s * D[j].r, c * nr, ny, s * nr, uu, opt.phang ? D[j].y : D[j].l); }
        }
        for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = b + j * (seg + 1) + i, c = a + seg + 1; quad(a, c, c + 1, a + 1); }
        if (!opt.lien) part++;
      }
      if (!opt.lien) part = opt.giu ? p0 : part; return o;
    };
    o.cau = function (rx, ry, rz, n, m) { n = n || 16; m = m || 10; const pr = []; for (let i = 0; i <= m; i++) { const a = -Math.PI / 2 + Math.PI * i / m; pr.push([Math.cos(a), Math.sin(a)]); } T.push().sc(rx, ry, rz); o.tien(pr, n, { lien: 1, phang: 1 }); T.pop(); return o; };
    o.tru = function (r0, r1, h, seg) { o.tien([[0, 0], [r0, 0, 1], [r1, h, 1], [0, h]], seg || 14); return o; };

    // Hộp: đáy y=0, tâm x,z; mỗi hướng mặt một mã để có nét ở cạnh
    o.hop = function (w, h, d, opt) {
      opt = opt || {}; capNhat(); const x = w / 2, z = d / 2, p0 = part;
      const F = [[[-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [0, 0, 1], w, h], [[x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z], [0, 0, -1], w, h], [[x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z], [1, 0, 0], d, h], [[-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z], [-1, 0, 0], d, h], [[-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z], [0, 1, 0], w, d], [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [0, -1, 0], w, d]];
      F.forEach((f, i) => { if (opt.bo && opt.bo.indexOf(i) >= 0) return; if (!opt.lien) part = p0 + (i >> 1); const c0 = col, t0 = pat; if (opt.dinh !== undefined && i === 4) { col = opt.dinh; pat = opt.vdinh || 0; } const n = f[4], q = opt.xoay ? [[0, 0], [0, f[5]], [f[6], f[5]], [f[6], 0]] : [[0, 0], [f[5], 0], [f[5], f[6]], [0, f[6]]]; const k = [0, 1, 2, 3].map(j => V(f[j][0], f[j][1], f[j][2], n[0], n[1], n[2], q[j][0], q[j][1])); quad(k[0], k[1], k[2], k[3]); col = c0; pat = t0; });
      part = p0 + (opt.lien ? 1 : 3); return o;
    };

    // Đùn hình 2D (đường SVG hoặc mảng điểm) theo z, có vát cạnh
    o.dun = function (d, day, opt) {
      opt = opt || {}; capNhat(); let P = typeof d === 'string' ? duong(d, opt.buoc) : d.slice(); const sc = opt.ty || 1; P = P.map(p => [p[0] * sc, p[1] * sc * (opt.lat ? -1 : 1)]); if (dt(P) < 0) P.reverse();
      const n = P.length, vat = opt.vat === undefined ? day * .3 : opt.vat, z1 = day / 2, p0 = part;
      const N = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; let x = b[1] - a[1], y = -(b[0] - a[0]); const l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
      const I = P.map((p, i) => [p[0] - N[i][0] * vat, p[1] - N[i][1] * vat]), tg = catTai(I.map((q, i) => vat ? q : P[i]));
      for (const s of [1, -1]) { if (s < 0 && opt.motMat) break; const b = pos.length / 3; for (let i = 0; i < n; i++) V(I[i][0], I[i][1], z1 * s, N[i][0] * .25, N[i][1] * .25, s, I[i][0], I[i][1]); for (let i = 0; i < tg.length; i += 3) s > 0 ? tri(b + tg[i], b + tg[i + 1], b + tg[i + 2]) : tri(b + tg[i], b + tg[i + 2], b + tg[i + 1]); }
      if (opt.canh !== undefined) { part = p0 + 1; col = opt.canh; pat = 0; }
      const vong = [[I, z1, 0, .6], [P, z1 - vat, 1, .25], [P, -(z1 - vat), 1, -.25], [I, -z1, 0, -.6]], b = pos.length / 3;
      for (const [Q, z, , nz] of vong) for (let i = 0; i <= n; i++) { const k = i % n; V(Q[k][0], Q[k][1], z, N[k][0], N[k][1], nz * 1.6, Q[k][0], Q[k][1]); }
      for (let r = 0; r < (opt.motMat ? 2 : 3); r++) for (let i = 0; i < n; i++) { const a = b + r * (n + 1) + i, c = a + n + 1; quad(a, c, c + 1, a + 1); }
      part = p0 + 2; return o;
    };

    // Ống dọc đường gấp khúc làm mượt (Catmull-Rom); r là số hoặc hàm(t); det: độ dẹt theo trục phụ
    o.ong = function (pts, r, seg, opt) {
      opt = opt || {}; seg = seg || 8; const n = opt.n || (pts.length - 1) * 5, up = opt.up || [0, 0, 1], R = typeof r === 'function' ? r : () => r, det = opt.det || 1;
      const Q = t => { const k = Math.min(pts.length - 1.0001, t * (pts.length - 1)), i = Math.floor(k), f = k - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)); };
      capNhat(); const b = pos.length / 3; let len = 0, pr = null; const cx = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], nm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
      const rows = []; for (let i = 0; i <= n; i++) rows.push([i / n, 1]); if (!opt.ho) { rows.unshift([0, 0]); rows.push([1, 0]); }
      for (const [t, k] of rows) {
        const C = Q(t), A = Q(Math.max(0, t - .01)), B = Q(Math.min(1, t + .01)), Tg = nm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]); let S = cx(Tg, up); if (Math.hypot(S[0], S[1], S[2]) < 1e-3) S = cx(Tg, [1, 0, 0]); S = nm(S); const D = cx(S, Tg), rr = R(t) * k;
        if (pr) len += Math.hypot(C[0] - pr[0], C[1] - pr[1], C[2] - pr[2]); pr = C;
        for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); const cap = k ? 0 : (t < .5 ? -1 : 1); V(C[0] + (S[0] * c + D[0] * s * det) * rr, C[1] + (S[1] * c + D[1] * s * det) * rr, C[2] + (S[2] * c + D[2] * s * det) * rr, cap ? Tg[0] * cap : S[0] * c * det + D[0] * s, cap ? Tg[1] * cap : S[1] * c * det + D[1] * s, cap ? Tg[2] * cap : S[2] * c * det + D[2] * s, len, c * .5 + .5); }
      }
      for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) { const a = b + j * (seg + 1) + i, c = a + seg + 1; quad(a, c, c + 1, a + 1); }
      part++; return o;
    };

    // Lá/dải: đường giữa + bề rộng, mỏng hai mặt, cong máng
    o.la = function (pts, rong, opt) {
      opt = opt || {}; const n = opt.n || 10, mang = opt.mang || 0, up = opt.up || [0, 0, 1];
      const Q = t => { const k = Math.min(pts.length - 1.0001, t * (pts.length - 1)), i = Math.floor(k), f = k - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)); };
      const W = typeof rong === 'function' ? rong : t => rong * Math.pow(Math.sin(Math.PI * Math.min(1, t * .94 + .04)), .7);
      let L = 0; for (let i = 0; i < 8; i++) { const a = Q(i / 8), b = Q((i + 1) / 8); L += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
      o.mat(n, 4, (u, v) => { const C = Q(u), A = Q(Math.max(0, u - .02)), B = Q(Math.min(1, u + .02)); let tx = B[0] - A[0], ty = B[1] - A[1], tz = B[2] - A[2]; let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0]; const l = Math.hypot(sx, sy, sz) || 1; const k = (v - .5) * 2, w = W(u) * k / l, g = mang * W(u) * k * k; return [C[0] + sx * w + up[0] * g, C[1] + sy * w + up[1] * g, C[2] + sz * w + up[2] * g]; }, { uv: (u, v) => [u * L, v] });
      part++; return o;
    };

    // Khối nặn mềm. prims: ['e',x,y,z,rx,ry,rz,k?,xoayZ?] ['c',x,y,z,x2,y2,z2,r,r2,k?] ['b',x,y,z,hx,hy,hz,bo,k?]; '-e' '-c' là khoét
    o.nan = function (prims, h, opt) {
      opt = opt || {}; const K = opt.k === undefined ? .08 : opt.k, A = [];
      const them = q => { const s = q[0][0] === '-', t = s ? q[0][1] : q[0]; A.push({ t, s, q: q.slice(1), k: (t === 'c' ? q[9] : t === 'e' ? q[7] : q[8]) ?? K, c: t === 'e' && q[8] ? [Math.cos(q[8]), Math.sin(q[8])] : null }); };
      prims.forEach(q => { them(q); if (opt.doi) { const r = q.slice(); if (Math.abs(r[3]) > 1e-4 || (r[0].slice(-1) === 'c' && Math.abs(r[6]) > 1e-4)) { r[3] = -r[3]; if (r[0].slice(-1) === 'c') r[6] = -r[6]; them(r); } } });
      const f = (x, y, z) => {
        let d = 1e3;
        for (const p of A) {
          const q = p.q; let e;
          if (p.t === 'e') { let a = x - q[0], b = y - q[1], c = z - q[2]; if (p.c) { const t = a * p.c[0] + b * p.c[1]; b = b * p.c[0] - a * p.c[1]; a = t; } const u = a / q[3], v = b / q[4], w = c / q[5], k0 = Math.sqrt(u * u + v * v + w * w), g = Math.sqrt(u * u / (q[3] * q[3]) + v * v / (q[4] * q[4]) + w * w / (q[5] * q[5])); e = g > 1e-6 ? k0 * (k0 - 1) / g : -Math.min(q[3], q[4], q[5]); }
          else if (p.t === 'c') { const a = q[3] - q[0], b = q[4] - q[1], c = q[5] - q[2], u = x - q[0], v = y - q[1], w = z - q[2]; const t = Math.max(0, Math.min(1, (u * a + v * b + w * c) / (a * a + b * b + c * c || 1))); e = Math.sqrt((u - a * t) ** 2 + (v - b * t) ** 2 + (w - c * t) ** 2) - (q[6] + (q[7] - q[6]) * t); }
          else { const a = Math.abs(x - q[0]) - q[3] + q[6], b = Math.abs(y - q[1]) - q[4] + q[6], c = Math.abs(z - q[2]) - q[5] + q[6]; e = Math.sqrt(Math.max(a, 0) ** 2 + Math.max(b, 0) ** 2 + Math.max(c, 0) ** 2) + Math.min(Math.max(a, b, c), 0) - q[6]; }
          if (p.s) { const m = Math.max(p.k - Math.abs(d + e), 0) / (p.k || 1); d = Math.max(d, -e) + m * m * p.k * .25; } else if (d > 999) d = e; else { const m = Math.max(p.k - Math.abs(d - e), 0) / (p.k || 1); d = Math.min(d, e) - m * m * p.k * .25; }
        }
        return d;
      };
      const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
      for (const p of A) { if (p.s) continue; const q = p.q, mr = p.t === 'e' && p.c ? Math.max(q[3], q[4]) : 0; for (let i = 0; i < 3; i++) { if (p.t === 'c') { lo[i] = Math.min(lo[i], q[i] - q[6], q[i + 3] - q[7]); hi[i] = Math.max(hi[i], q[i] + q[6], q[i + 3] + q[7]); } else { const r = i < 2 && mr ? mr : q[3 + i]; lo[i] = Math.min(lo[i], q[i] - r); hi[i] = Math.max(hi[i], q[i] + r); } } }
      const N = [0, 0, 0]; for (let i = 0; i < 3; i++) { lo[i] -= h * 1.7 + K * .3; hi[i] += h * 1.7 + K * .3; N[i] = Math.ceil((hi[i] - lo[i]) / h); }
      const [nx, ny, nz] = N, sx = nx + 1, sy = ny + 1, F = new Float32Array(sx * sy * (nz + 1)), B = 4, dg = h * B * .9;
      for (let k = 0; k <= nz; k += B) for (let j = 0; j <= ny; j += B) for (let i = 0; i <= nx; i += B) {
        const c = f(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h), xa = Math.abs(c) > dg * 1.45;
        for (let c2 = k; c2 < k + B && c2 <= nz; c2++) for (let b = j; b < j + B && b <= ny; b++) for (let a = i; a < i + B && a <= nx; a++) F[(c2 * sy + b) * sx + a] = xa ? c : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c2 * h);
      }
      capNhat(); const vi = new Int32Array(nx * ny * nz).fill(-1), e = h * .5; const goc = [0, 1, sx, sx + 1, sx * sy, sx * sy + 1, sx * sy + sx, sx * sy + sx + 1], CA = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
      const mode = opt.uv || 'xy';
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const b = (k * sy + j) * sx + i; let m = 0; for (let c = 0; c < 8; c++) if (F[b + goc[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
        let x = 0, y = 0, z = 0, n = 0; for (const [p, q] of CA) { if ((m >> p & 1) === (m >> q & 1)) continue; const a = F[b + goc[p]], c = F[b + goc[q]], t = a / (a - c); x += (p & 1) + ((q & 1) - (p & 1)) * t; y += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++; }
        let X = lo[0] + (i + x / n) * h, Y = lo[1] + (j + y / n) * h, Z = lo[2] + (k + z / n) * h, gx, gy, gz;
        for (let s = 0; s < 3; s++) { gx = f(X + e, Y, Z) - f(X - e, Y, Z); gy = f(X, Y + e, Z) - f(X, Y - e, Z); gz = f(X, Y, Z + e) - f(X, Y, Z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (s < 2) { const d = Math.max(-h, Math.min(h, f(X, Y, Z))); X -= gx * d; Y -= gy * d; Z -= gz * d; } }
        vi[(k * ny + j) * nx + i] = V(X, Y, Z, gx, gy, gz, mode === 'xy' ? X : mode === 'zy' ? Z : X, mode === 'xz' ? Z : Y);
      }
      const W = (i, j, k) => vi[(k * ny + j) * nx + i];
      for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
        const b = (k * sy + j) * sx + i, s = F[b] < 0;
        if (s !== (F[b + 1] < 0)) { const q = [W(i, j - 1, k - 1), W(i, j, k - 1), W(i, j, k), W(i, j - 1, k)]; s ? quad(q[0], q[1], q[2], q[3]) : quad(q[0], q[3], q[2], q[1]); }
        if (s !== (F[b + sx] < 0)) { const q = [W(i - 1, j, k - 1), W(i - 1, j, k), W(i, j, k), W(i, j, k - 1)]; s ? quad(q[0], q[1], q[2], q[3]) : quad(q[0], q[3], q[2], q[1]); }
        if (s !== (F[b + sx * sy] < 0)) { const q = [W(i - 1, j - 1, k), W(i, j - 1, k), W(i, j, k), W(i - 1, j, k)]; s ? quad(q[0], q[1], q[2], q[3]) : quad(q[0], q[3], q[2], q[1]); }
      }
      part++; return o;
    };

    // Dán lại một lưới đã dựng (tán cây, chùm quả...) theo ma trận hiện tại
    o.dan = function (m, dMa) {
      capNhat(); const b = pos.length / 3, n = m.pos.length / 3; dMa = dMa || 0; const w = cw, q = cm;
      for (let i = 0; i < n; i++) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], a = m.nor[i * 3], c = m.nor[i * 3 + 1], d = m.nor[i * 3 + 2]; pos.push(q[0] * x + q[1] * y + q[2] * z + q[3], q[4] * x + q[5] * y + q[6] * z + q[7], q[8] * x + q[9] * y + q[10] * z + q[11]); const nx = w[0] * a + w[1] * c + w[2] * d, ny = w[3] * a + w[4] * c + w[5] * d, nz = w[6] * a + w[7] * c + w[8] * d, l = 1 / (Math.hypot(nx, ny, nz) || 1); nor.push(nx * l, ny * l, nz * l); uv.push(m.uv[i * 2], m.uv[i * 2 + 1]); at.push(m.at[i * 4], (m.at[i * 4 + 1] + dMa) & 255, m.at[i * 4 + 2], m.at[i * 4 + 3]); }
      for (let i = 0; i < m.idx.length; i += 3) tri(b + m.idx[i], b + m.idx[i + 1], b + m.idx[i + 2]); return o;
    };
    o.xong = opt => Object.assign({ pos, nor, uv, at, idx }, opt || {});
    return o;
  };

  // Lưới gốc cho ống cong (thông số t, góc, hệ số bán kính)
  G.luoiOng = function (n, seg, kin) {
    const pos = [], nor = [], uv = [], at = [], idx = [], rows = []; for (let i = 0; i <= n; i++) rows.push([i / n, 1]); if (kin) { rows.unshift([0, 0]); rows.push([1, 0]); }
    for (const [t, k] of rows) for (let i = 0; i <= seg; i++) { pos.push(t, i / seg * Math.PI * 2, k); nor.push(0, 0, 1); uv.push(0, 0); at.push(0, 0, 0, 0); }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, c = a + seg + 1; idx.push(a, c, c + 1, a, c + 1, a + 1); }
    return { pos, nor, uv, at, idx, loai: 'cong' };
  };
})();
