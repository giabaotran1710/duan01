/* Dũng sĩ diệt yêu: vẽ icon trang bị từ chính mô hình 3D rơi ra (không cần WebGL).
   Giải nén lưới, đổi màu khoá theo phẩm, chiếu song song rồi tô từng tam giác từ xa tới gần,
   nên icon trong túi luôn cùng hình, cùng màu với món đồ nằm dưới đất. */
(function () {
  'use strict';
  const KEYC = ['#ff00ff', '#800080', '#00ffff', '#ffff00'];
  const DEC = {}, URL = {};
  function b64(s) { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u.buffer; }
  function rgb(h) { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
  function nrm(x, y, z) { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }
  function load(name) {
    if (DEC[name]) return DEC[name];
    const d = window.DSDY_M[name]; if (!d) throw new Error('thiếu mô hình ' + name);
    const p16 = new Int16Array(b64(d.p)), n8 = new Int8Array(b64(d.n));
    const o = { p: new Float32Array(p16.length), n: new Float32Array(n8.length), c: new Uint8Array(b64(d.c)), i: new Uint16Array(b64(d.i)), pal: d.pal.map(rgb), key: d.pal.map((h) => KEYC.indexOf(h.toLowerCase())) };
    for (let k = 0; k < p16.length; k++) { o.p[k] = p16[k] / d.q; o.n[k] = n8[k] / 127; }
    return (DEC[name] = o);
  }
  const L = nrm(-0.5, 0.72, 0.62), HV = nrm(L[0], L[1], L[2] + 1);
  const cs = (c) => 'rgb(' + (c[0] > 255 ? 255 : c[0] | 0) + ',' + (c[1] > 255 ? 255 : c[1] | 0) + ',' + (c[2] > 255 ? 255 : c[2] | 0) + ')';
  // parts: [[mô hình, x, y, z, xoay riêng quanh trục đứng]]; pal: [chính, tối, phát sáng, viền]
  function draw(parts, pal, o) {
    o = o || {};
    const S = o.size || 96, roll = o.roll || 0, yaw = o.yaw == null ? -0.5 : o.yaw, pitch = o.pitch == null ? 0.3 : o.pitch;
    const sp = o.spec == null ? 0.3 : o.spec, sh = o.shin || 18;
    const kc = pal.map(rgb), gc = kc[2].map((v) => v + (255 - v) * 0.22);
    const cr = Math.cos(roll), sr = Math.sin(roll), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), spp = Math.sin(pitch);
    const T = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const pt of parts) {
      const d = load(pt[0]), n = d.c.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3);
      const q = pt[4] || 0, cq = Math.cos(q), sq = Math.sin(q), px = pt[1] || 0, py = pt[2] || 0, pz = pt[3] || 0;
      for (let i = 0; i < n; i++) {
        const k = i * 3;
        let x = d.p[k], y = d.p[k + 1], z = d.p[k + 2], a = d.n[k], b = d.n[k + 1], c = d.n[k + 2], t;
        t = x * cq + z * sq; z = -x * sq + z * cq; x = t + px; y += py; z += pz;
        t = a * cq + c * sq; c = -a * sq + c * cq; a = t;
        t = x * cr - y * sr; y = x * sr + y * cr; x = t; t = a * cr - b * sr; b = a * sr + b * cr; a = t;
        t = x * cy + z * sy; z = -x * sy + z * cy; x = t; t = a * cy + c * sy; c = -a * sy + c * cy; a = t;
        t = y * cp - z * spp; z = y * spp + z * cp; y = t; t = b * cp - c * spp; c = b * spp + c * cp; b = t;
        P[k] = x; P[k + 1] = -y; P[k + 2] = z; N[k] = a; N[k + 1] = b; N[k + 2] = c;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (-y < y0) y0 = -y; if (-y > y1) y1 = -y;
      }
      for (let t3 = 0; t3 < d.i.length; t3 += 3) {
        const i0 = d.i[t3] * 3, i1 = d.i[t3 + 1] * 3, i2 = d.i[t3 + 2] * 3, ki = d.key[d.c[d.i[t3]]], glow = ki === 2;
        let a = N[i0] + N[i1] + N[i2], b = N[i0 + 1] + N[i1 + 1] + N[i2 + 1], c = N[i0 + 2] + N[i1 + 2] + N[i2 + 2];
        const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
        if (c < 0) { a = -a; b = -b; c = -c; }
        const dif = Math.max(0, a * L[0] + b * L[1] + c * L[2]), spc = Math.pow(Math.max(0, a * HV[0] + b * HV[1] + c * HV[2]), sh) * 255;
        let col;
        if (glow) { const I = 0.78 + 0.32 * dif, s2 = spc * 0.5; col = [gc[0] * I + s2, gc[1] * I + s2, gc[2] * I + s2]; }
        else {
          const base = ki >= 0 ? kc[ki] : d.pal[d.c[d.i[t3]]], I = 0.36 + 0.7 * dif + 0.14 * (1 - c), s2 = spc * sp;
          col = [base[0] * I + s2, base[1] * I + s2, base[2] * I + s2];
        }
        T.push({ z: P[i0 + 2] + P[i1 + 2] + P[i2 + 2], P, i0, i1, i2, col: cs(col), glow });
      }
    }
    T.sort((u, v) => u.z - v.z);
    const m = S * 0.09, sc = (S - m * 2) / Math.max(x1 - x0, y1 - y0, 1e-6), ox = S / 2 - (x0 + x1) / 2 * sc, oy = S / 2 - (y0 + y1) / 2 * sc;
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d'); g.lineJoin = 'round'; g.lineWidth = Math.max(0.6, S / 120);
    const hs = 4, hc = document.createElement('canvas'); hc.width = hc.height = Math.ceil(S / hs);
    const h = hc.getContext('2d'); let anyGlow = false;
    for (const t of T) {
      const P = t.P;
      g.fillStyle = g.strokeStyle = t.col; g.beginPath();
      g.moveTo(ox + P[t.i0] * sc, oy + P[t.i0 + 1] * sc); g.lineTo(ox + P[t.i1] * sc, oy + P[t.i1 + 1] * sc); g.lineTo(ox + P[t.i2] * sc, oy + P[t.i2 + 1] * sc);
      g.closePath(); g.fill(); g.stroke();
      if (t.glow) {
        anyGlow = true; h.fillStyle = t.col; h.beginPath();
        h.moveTo((ox + P[t.i0] * sc) / hs, (oy + P[t.i0 + 1] * sc) / hs); h.lineTo((ox + P[t.i1] * sc) / hs, (oy + P[t.i1 + 1] * sc) / hs); h.lineTo((ox + P[t.i2] * sc) / hs, (oy + P[t.i2 + 1] * sc) / hs);
        h.closePath(); h.fill();
      }
    }
    // ghép: bóng đổ mềm phía dưới, hình chính, quầng sáng của phần phát sáng
    const out = document.createElement('canvas'); out.width = out.height = S;
    const f = out.getContext('2d');
    f.save(); f.shadowColor = 'rgba(0,0,0,.5)'; f.shadowBlur = S / 22; f.shadowOffsetY = S / 40; f.drawImage(cv, 0, 0); f.restore();
    if (anyGlow && o.halo !== false) {
      f.save(); f.globalCompositeOperation = 'lighter'; f.globalAlpha = o.halo || 0.55; f.imageSmoothingEnabled = true;
      f.drawImage(hc, -S * 0.04, -S * 0.04, S * 1.08, S * 1.08); f.restore();
    }
    return out;
  }
  function url(key, parts, pal, o) {
    if (URL[key]) return URL[key];
    let u = '';
    try { u = draw(parts, pal, o).toDataURL('image/png'); } catch (e) { u = ''; }
    return (URL[key] = u);
  }
  window.DSDY_ICO = { draw, url, load, cache: URL };
})();
