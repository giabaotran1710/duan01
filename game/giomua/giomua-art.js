/* Gió mùa - đồ họa tranh cắt giấy nhiều lớp. Mọi hình vẽ bằng Canvas 2D trong mã, không dùng ảnh ngoài.
   Lớp tĩnh (núi, tre, làng, mặt đất) vẽ sẵn thành ô 512 đơn vị và chỉ vẽ ô đang thấy. */
(function () {
  'use strict';
  const { H, GROUND, clamp } = window.GM;
  const TILE = 512;
  const TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const outBack = t => { const c = 1.9; t = clamp(t, 0, 1) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { const A = hex(a), B = hex(b); return 'rgb(' + Math.round(lerp(A[0], B[0], t)) + ',' + Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ')'; }
  function mixA(a, b, t, al) { const A = hex(a), B = hex(b); return 'rgba(' + Math.round(lerp(A[0], B[0], t)) + ',' + Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ',' + al + ')'; }

  // ================= BẢNG MÀU THEO GIỜ =================
  const SKY = [
    [0.00, '#e9a991', '#fde3c4', '#fff1d6'],
    [0.22, '#93c3e3', '#f3ead6', '#fff6e0'],
    [0.50, '#79b8e0', '#e2f0ec', '#fffbe9'],
    [0.74, '#e99c74', '#fcdcaa', '#ffe0a0'],
    [0.90, '#9a6688', '#f19a72', '#ffc07a'],
    [1.00, '#3a3159', '#d9806a', '#ffb070'],
  ];
  // mùa hạ miền Trung: trời xanh gắt, chiều cam đậm
  const SKY_HA = [
    [0.00, '#ee9c78', '#fde0b8', '#fff0d0'],
    [0.22, '#5aaee6', '#f6ecd0', '#fff6dc'],
    [0.50, '#3a98de', '#d9f0f4', '#fffdf0'],
    [0.74, '#ef965a', '#ffd690', '#ffd27a'],
    [0.90, '#9e5876', '#f5885a', '#ffb35a'],
    [1.00, '#33305a', '#d8705a', '#ffa060'],
  ];
  // mùa thu Nam Bộ: nắng vàng dịu, chiều tím hồng
  const SKY_THU = [
    [0.00, '#e7a58a', '#fbe0c0', '#fff0d4'],
    [0.22, '#86bfe0', '#f5ead0', '#fff4dc'],
    [0.50, '#6fb2dc', '#f0ecd2', '#fffbe6'],
    [0.74, '#e8a066', '#fcd39a', '#ffd88e'],
    [0.90, '#8c5f8c', '#ee9270', '#ffbf78'],
    [1.00, '#2f2c56', '#c9746e', '#ffb070'],
  ];
  // mùa đông Tây Bắc: trời xám xanh lạnh, chiều hồng nhạt
  const SKY_DONG = [
    [0.00, '#b9a3b0', '#e8dcd6', '#fff0e0'],
    [0.22, '#9fb6c9', '#e3e6e6', '#fff8ee'],
    [0.50, '#94b0c8', '#e6ecee', '#fffaf2'],
    [0.74, '#c09aa0', '#ecd0c0', '#ffe2c4'],
    [0.90, '#6e6688', '#d8a0a0', '#ffd0a8'],
    [1.00, '#262a48', '#8e6c84', '#ffc89a'],
  ];
  function skyAt(tod, season) {
    const T = [SKY, SKY_HA, SKY_THU, SKY_DONG][season] || SKY;
    let i = 0; while (i < T.length - 2 && tod > T[i + 1][0]) i++;
    const a = T[i], b = T[i + 1], t = ease((tod - a[0]) / (b[0] - a[0]));
    return { top: mix(a[1], b[1], t), bot: mix(a[2], b[2], t), sun: mix(a[3], b[3], t), dusk: clamp((tod - 0.78) / 0.22, 0, 1), dawn: clamp(1 - tod / 0.2, 0, 1) };
  }

  // ================= TIỆN ÍCH VẼ =================
  function paper(c, rs, off, fn) {
    c.save(); c.shadowColor = 'rgba(64,38,22,.30)'; c.shadowBlur = 5 * rs; c.shadowOffsetY = (off || 3) * rs; fn(); c.restore();
  }
  function blob(c, pts) { // đường cong khép kín đi qua các điểm
    c.beginPath();
    const n = pts.length;
    c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    c.closePath();
  }
  function noiseCanvas(size, seed) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const c = cv.getContext('2d'), img = c.createImageData(size, size), r = GM.rng(seed);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r(), fib = r() < 0.012;
      const dark = v < 0.5;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = dark ? 60 : 255;
      img.data[i + 3] = fib ? 40 : Math.round(Math.abs(v - 0.5) * 30);
    }
    c.putImageData(img, 0, 0);
    // vài sợi xơ giấy
    c.strokeStyle = 'rgba(90,60,30,.10)'; c.lineWidth = 0.7;
    for (let i = 0; i < 26; i++) { const x = r() * size, y = r() * size, a = r() * TAU, l = 6 + r() * 14; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    return cv;
  }

  // ================= HÌNH TĨNH =================
  function mountains(r, len) {
    const S = [];
    const bands = [['#bccfd9', 236, 70, 0.0035], ['#a5bccb', 262, 90, 0.005], ['#8fa9bb', 292, 70, 0.007]];
    bands.forEach((b, bi) => {
      const pts = []; let x = -100;
      const ph = r() * 100;
      while (x < len + 200) {
        // núi đá vôi đồng bằng: đỉnh tròn, sườn dốc
        const y = b[1] - (0.3 + 0.7 * Math.abs(Math.sin(x * b[3] + ph))) * b[2] - Math.sin(x * b[3] * 3.1 + ph * 2) * 22 - Math.sin(x * b[3] * 7.3 + ph) * 8 - (r() * 12);
        pts.push([x, y]); x += 34 + r() * 30;
      }
      S.push({ x0: -200, x1: len + 300, draw(c, rs) {
        paper(c, rs, 2, () => {
          c.fillStyle = b[0]; c.beginPath(); c.moveTo(-200, H);
          for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
          c.lineTo(len + 300, H); c.closePath(); c.fill();
        });
        if (bi === 0) { // sương mờ chân núi
          const g = c.createLinearGradient(0, 230, 0, 330); g.addColorStop(0, 'rgba(255,250,240,0)'); g.addColorStop(1, 'rgba(255,250,240,.55)');
          c.fillStyle = g; c.fillRect(-200, 230, len + 500, 120);
        }
      } });
    });
    return S;
  }

  function bambooClump(c, rs, x, base, h, r, col) {
    const n = 7 + (r() * 5 | 0);
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const sx = x + (i - n / 2) * 5 + r() * 4, lean = (r() - 0.45) * h * 0.5, hh = h * (0.7 + r() * 0.35);
      c.strokeStyle = i % 2 ? col[2] : col[3]; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(sx, base); c.quadraticCurveTo(sx + lean * 0.2, base - hh * 0.6, sx + lean, base - hh); c.stroke();
    }
    // tán lá: khối nền mềm rồi các chùm lá tre mảnh rủ xuống
    c.fillStyle = col[0];
    for (let k = 0; k < 7; k++) { const lx = x + (r() - 0.5) * h * 0.7, ly = base - h * (0.55 + r() * 0.45); c.beginPath(); c.ellipse(lx, ly, 16 + r() * 10, 9 + r() * 5, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
    for (let k = 0; k < 16; k++) {
      const sx = x + (r() - 0.5) * h * 0.95, sy = base - h * (0.4 + r() * 0.68), side = r() < 0.5 ? -1 : 1;
      c.fillStyle = k % 3 === 0 ? col[1] : k % 3 === 1 ? col[0] : col[3];
      for (let l = 0; l < 5; l++) {
        const a = side * (0.5 + l * 0.22) + Math.PI / 2 - 0.2, len = 9 + r() * 6;
        c.save(); c.translate(sx + side * l * 3, sy + l * 2); c.rotate(a);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -2.6, len, 0); c.quadraticCurveTo(len * 0.5, 2.6, 0, 0); c.fill();
        c.restore();
      }
    }
  }
  function curvedRoof(c, x, y, w, h, col, dark) { // mái cong đầu đao
    c.fillStyle = col; c.beginPath();
    c.moveTo(x - w / 2 - 12, y - 8);
    c.quadraticCurveTo(x - w / 2 + 2, y + 2, x - w / 2 + 10, y);
    c.lineTo(x + w / 2 - 10, y);
    c.quadraticCurveTo(x + w / 2 - 2, y + 2, x + w / 2 + 12, y - 8);
    c.lineTo(x + w / 2 - 14, y - h);
    c.lineTo(x - w / 2 + 14, y - h);
    c.closePath(); c.fill();
    c.fillStyle = dark; c.fillRect(x - w / 2 + 12, y - h - 3, w - 24, 4);
    // ngói
    c.strokeStyle = 'rgba(0,0,0,.13)'; c.lineWidth = 1;
    for (let i = 1; i < 4; i++) { const yy = y - h * i / 4; c.beginPath(); c.moveTo(x - w / 2 + 6 + i * 2, yy); c.lineTo(x + w / 2 - 6 - i * 2, yy); c.stroke(); }
  }
  function dinh(c, rs, x, base, s) {
    paper(c, rs, 3, () => {
      c.fillStyle = '#7d5a4c'; c.fillRect(x - 50 * s, base - 34 * s, 100 * s, 34 * s);
      curvedRoof(c, x, base - 30 * s, 132 * s, 26 * s, '#6b4b45', '#4f3632');
      curvedRoof(c, x, base - 58 * s, 92 * s, 22 * s, '#6b4b45', '#4f3632');
    });
  }
  function banyan(c, rs, x, base, s, col) {
    paper(c, rs, 3, () => {
      c.fillStyle = '#6a5446'; c.beginPath(); c.moveTo(x - 10 * s, base); c.quadraticCurveTo(x - 4 * s, base - 40 * s, x - 16 * s, base - 70 * s); c.lineTo(x + 14 * s, base - 70 * s); c.quadraticCurveTo(x + 6 * s, base - 40 * s, x + 12 * s, base); c.closePath(); c.fill();
      c.fillStyle = col[0];
      [[-46, -82, 46, 30], [0, -104, 56, 36], [44, -84, 44, 28], [-20, -64, 40, 20], [26, -62, 40, 20]].forEach(e => { c.beginPath(); c.ellipse(x + e[0] * s, base + e[1] * s, e[2] * s, e[3] * s, 0, 0, TAU); c.fill(); });
      c.fillStyle = col[1];
      [[-30, -96, 26, 14], [16, -116, 30, 14], [50, -92, 18, 10]].forEach(e => { c.beginPath(); c.ellipse(x + e[0] * s, base + e[1] * s, e[2] * s, e[3] * s, 0, 0, TAU); c.fill(); });
    });
  }
  function house(c, rs, x, base, w, s, r, opt) {
    const wallH = 34 * s, roofH = 30 * s;
    paper(c, rs, 3, () => {
      c.fillStyle = opt.wall; c.fillRect(x - w / 2, base - wallH, w, wallH);
      curvedRoof(c, x, base - wallH + 2, w + 22 * s, roofH, opt.roof, opt.roofD);
    });
    // cửa, cửa sổ
    c.fillStyle = opt.door; c.fillRect(x - 8 * s, base - 22 * s, 16 * s, 22 * s);
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x - w / 2, base - wallH, w, 4 * s);
    const wins = [];
    [-1, 1].forEach(sd => { if (w > 70 * s) { const wx = x + sd * w * 0.3; c.fillStyle = opt.door; c.fillRect(wx - 7 * s, base - 26 * s, 14 * s, 11 * s); c.strokeStyle = opt.wall; c.lineWidth = 1.3; c.beginPath(); c.moveTo(wx, base - 26 * s); c.lineTo(wx, base - 15 * s); c.stroke(); wins.push([wx, base - 20.5 * s, 7 * s]); } });
    wins.push([x, base - 11 * s, 8 * s]);
    return wins;
  }
  function areca(c, rs, x, base, h, r) {
    c.strokeStyle = '#8a7a63'; c.lineWidth = 3; c.lineCap = 'round';
    const lean = (r() - 0.5) * 14;
    c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + lean * 0.3, base - h * 0.5, x + lean, base - h); c.stroke();
    c.strokeStyle = 'rgba(60,40,20,.25)'; c.lineWidth = 1;
    for (let i = 1; i < 8; i++) { const yy = base - h * i / 8, xx = x + lean * Math.pow(i / 8, 2); c.beginPath(); c.moveTo(xx - 2, yy); c.lineTo(xx + 2, yy); c.stroke(); }
    const tx = x + lean, ty = base - h;
    c.strokeStyle = '#4f8a52'; c.lineWidth = 3.2;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.42, l = 26 + r() * 8;
      c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * l * 0.6, ty + Math.sin(a) * l * 0.6 - 6, tx + Math.cos(a) * l, ty + Math.sin(a) * l + Math.abs(Math.cos(a)) * 12); c.stroke();
    }
    c.fillStyle = '#c99a3c'; c.beginPath(); c.arc(tx + 3, ty + 6, 3.5, 0, TAU); c.fill();
  }
  function peach(c, rs, x, base, s, r, pal) {
    c.strokeStyle = '#5d4038'; c.lineCap = 'round';
    const tips = [];
    function br(x0, y0, a, l, w, d) {
      const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l;
      c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * 8, (y0 + y1) / 2, x1, y1); c.stroke();
      if (d > 0) { br(x1, y1, a - 0.5 - r() * 0.3, l * 0.72, w * 0.66, d - 1); br(x1, y1, a + 0.45 + r() * 0.3, l * 0.7, w * 0.66, d - 1); }
      else tips.push([x1, y1]);
    }
    br(x, base, -Math.PI / 2 + (r() - 0.5) * 0.2, 26 * s, 5 * s, 3);
    tips.forEach(t => {
      for (let k = 0; k < 6; k++) {
        const px = t[0] + (r() - 0.5) * 16 * s, py = t[1] + (r() - 0.5) * 14 * s;
        const pc = pal || PEACH;
        c.fillStyle = r() < 0.3 ? pc[0] : r() < 0.6 ? pc[1] : pc[2];
        c.beginPath(); c.arc(px, py, (2.2 + r() * 2.4) * s, 0, TAU); c.fill();
      }
    });
  }
  function haystack(c, rs, x, base, s) {
    paper(c, rs, 2, () => {
      c.fillStyle = '#e1b85c'; c.beginPath(); c.moveTo(x - 20 * s, base); c.quadraticCurveTo(x - 22 * s, base - 30 * s, x, base - 40 * s); c.quadraticCurveTo(x + 22 * s, base - 30 * s, x + 20 * s, base); c.closePath(); c.fill();
    });
    c.strokeStyle = 'rgba(140,90,30,.35)'; c.lineWidth = 1;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 18 * s + i * 3, base - 8 * s - i * 8 * s); c.quadraticCurveTo(x, base - 12 * s - i * 8 * s, x + 18 * s - i * 3, base - 8 * s - i * 8 * s); c.stroke(); }
    c.strokeStyle = '#6b4b35'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, base - 38 * s); c.lineTo(x, base - 50 * s); c.stroke();
  }
  function buffalo(c, rs, x, base, s, flip) {
    c.save(); c.translate(x, base); c.scale(flip ? -s : s, s);
    paper(c, rs, 2, () => {
      c.fillStyle = '#5b5960';
      c.beginPath(); c.ellipse(0, -20, 26, 13, 0, 0, TAU); c.fill();
      c.fillRect(-20, -14, 6, 14); c.fillRect(-8, -12, 6, 12); c.fillRect(10, -12, 6, 12); c.fillRect(18, -14, 6, 14);
      c.beginPath(); c.ellipse(30, -24, 10, 8, 0.3, 0, TAU); c.fill();
    });
    c.strokeStyle = '#d9d2c3'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(28, -30); c.quadraticCurveTo(20, -42, 30, -44); c.stroke();
    c.beginPath(); c.moveTo(34, -30); c.quadraticCurveTo(42, -40, 36, -46); c.stroke();
    c.strokeStyle = '#5b5960'; c.lineWidth = 2; c.beginPath(); c.moveTo(-26, -22); c.quadraticCurveTo(-34, -14, -31, -6); c.stroke();
    c.restore();
  }
  function fence(c, x0, x1, base) {
    c.strokeStyle = '#a07e57'; c.lineWidth = 2;
    for (let x = x0; x < x1; x += 11) { c.beginPath(); c.moveTo(x, base); c.lineTo(x + 1, base - 16); c.stroke(); }
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, base - 11); c.lineTo(x1, base - 11); c.moveTo(x0, base - 5); c.lineTo(x1, base - 5); c.stroke();
  }

  // ================= HÌNH TĨNH MÙA HẠ (miền Trung) =================
  /* núi Trường Sơn đổ ra biển: đỉnh nhọn hơn núi đá vôi, phía trước là biển xa có cánh buồm */
  function seaRange(r, len) {
    const S = [];
    const bands = [['#b9cfd3', 232, 100, 0.0042], ['#9fbcc0', 266, 84, 0.0062]];
    bands.forEach(b => {
      const pts = []; let x = -100; const ph = r() * 100;
      while (x < len + 200) {
        const y = b[1] - (0.2 + 0.8 * Math.pow(1 - Math.abs(Math.sin(x * b[3] + ph)), 1.6)) * b[2] - Math.sin(x * b[3] * 3.3 + ph) * 14 - r() * 8;
        pts.push([x, y]); x += 30 + r() * 26;
      }
      S.push({ x0: -200, x1: len + 300, draw(c, rs) {
        paper(c, rs, 2, () => {
          c.fillStyle = b[0]; c.beginPath(); c.moveTo(-200, H);
          for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
          c.lineTo(len + 300, H); c.closePath(); c.fill();
        });
      } });
    });
    const sails = [];
    for (let x = 80; x < len; x += 160 + r() * 260) sails.push([x, 300 + r() * 10, 0.6 + r() * 0.5]);
    S.push({ x0: -200, x1: len + 300, draw(c, rs) {
      const g = c.createLinearGradient(0, 292, 0, 340); g.addColorStop(0, '#7cc3d6'); g.addColorStop(1, '#4fa3c4');
      paper(c, rs, 1, () => { c.fillStyle = g; c.fillRect(-200, 294, len + 500, H); });
      // vệt sáng mặt biển
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (let x = -180; x < len + 280; x += 37) { const y = 300 + ((x * 13) % 30 + 30) % 30; c.fillRect(x + (x * 7 % 11), y, 10 + (x % 9), 1.4); }
      c.fillStyle = 'rgba(255,250,235,.6)'; c.fillRect(-200, 293, len + 500, 2);
      sails.forEach(sl => {
        const [x, y, k] = sl;
        c.fillStyle = '#5b4b44'; c.fillRect(x - 9 * k, y + 1, 18 * k, 3 * k);
        c.fillStyle = '#b7643f'; c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x, y - 16 * k); c.quadraticCurveTo(x + 9 * k, y - 8 * k, x + 8 * k, y - 1); c.closePath(); c.fill();
      });
    } });
    return S;
  }
  function coconut(c, rs, x, base, h, r) {
    const lean = (r() < 0.5 ? -1 : 1) * (10 + r() * 22);
    const tx = x + lean, ty = base - h;
    c.strokeStyle = '#8b7356'; c.lineWidth = 4.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + lean * 0.15, base - h * 0.55, tx, ty); c.stroke();
    c.strokeStyle = 'rgba(60,40,20,.28)'; c.lineWidth = 1;
    for (let i = 1; i < 11; i++) { const u = i / 11, xx = x + lean * (0.15 * 2 * u * (1 - u) + u * u), yy = base - h * u; c.beginPath(); c.moveTo(xx - 2.4, yy); c.lineTo(xx + 2.4, yy + 1); c.stroke(); }
    // tàu lá dừa: cuống cong + lá chét
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i - 3.5) * 0.5 + (r() - 0.5) * 0.2, l = 34 + r() * 12, droop = 10 + Math.abs(Math.cos(a)) * 18;
      const ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.6 + droop, mx = tx + Math.cos(a) * l * 0.55, my = ty + Math.sin(a) * l * 0.5 - 6;
      c.strokeStyle = i % 2 ? '#4f8f4a' : '#3f7b40'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.lineWidth = 1.3;
      for (let k = 2; k < 9; k++) {
        const u = k / 9, px = (1 - u) * (1 - u) * tx + 2 * u * (1 - u) * mx + u * u * ex, py = (1 - u) * (1 - u) * ty + 2 * u * (1 - u) * my + u * u * ey;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a + 1.2) * 7, py + 7); c.moveTo(px, py); c.lineTo(px + Math.cos(a - 1.2) * 7, py + 6); c.stroke();
      }
    }
    c.fillStyle = '#7a8a3a'; [[-3, 5], [3, 6], [0, 9]].forEach(o => { c.beginPath(); c.arc(tx + o[0], ty + o[1], 3.6, 0, TAU); c.fill(); });
  }
  function casuarina(c, rs, x, base, h, r) { // phi lao chắn cát
    c.strokeStyle = '#6d5a48'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, base); c.lineTo(x + (r() - 0.5) * 4, base - h); c.stroke();
    const col = ['#4e7350', '#5f8460', '#3f6343'];
    for (let k = 0; k < 6; k++) {
      const yy = base - h * (0.35 + k * 0.12), ww = h * (0.32 - k * 0.04);
      c.fillStyle = col[k % 3]; c.beginPath(); c.moveTo(x - ww, yy + 6); c.quadraticCurveTo(x, yy - 14, x + ww, yy + 6); c.quadraticCurveTo(x, yy + 1, x - ww, yy + 6); c.fill();
    }
  }
  function flame(c, rs, x, base, s, r) { // cây phượng: tán xòe như dù, chùm hoa đỏ
    paper(c, rs, 3, () => {
      c.strokeStyle = '#6a5040'; c.lineCap = 'round'; c.lineWidth = 7 * s;
      c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x - 4 * s, base - 40 * s, x + 2 * s, base - 62 * s); c.stroke();
      c.lineWidth = 3.6 * s;
      [[-1, 46], [1, 52], [-0.4, 30], [0.5, 34]].forEach(b => { c.beginPath(); c.moveTo(x + 2 * s, base - 60 * s); c.quadraticCurveTo(x + b[0] * b[1] * 0.5 * s, base - 76 * s, x + b[0] * b[1] * s, base - 78 * s); c.stroke(); });
      c.fillStyle = '#5b8f45';
      [[-50, -82, 34, 15], [-10, -94, 44, 18], [38, -84, 36, 15], [8, -78, 52, 12]].forEach(e => { c.beginPath(); c.ellipse(x + e[0] * s, base + e[1] * s, e[2] * s, e[3] * s, 0, 0, TAU); c.fill(); });
    });
    for (let k = 0; k < 46; k++) {
      const px = x + (r() - 0.5) * 150 * s, py = base - (78 + (r() - 0.4) * 30) * s;
      const dx = (px - x) / (75 * s); if (Math.abs(dx) > 1) continue;
      c.fillStyle = r() < 0.5 ? '#e8432f' : r() < 0.6 ? '#f26b3a' : '#c92f2a';
      c.beginPath(); c.arc(px, py - (1 - dx * dx) * 8 * s, (2.4 + r() * 2.6) * s, 0, TAU); c.fill();
    }
  }
  function basketBoat(c, rs, x, base, s, flip) { // thuyền thúng phơi trên cát
    paper(c, rs, 2, () => {
      c.save(); c.translate(x, base); c.scale(s, s); if (flip) c.rotate(-0.25);
      c.fillStyle = '#5e4a36'; c.beginPath(); c.ellipse(0, -10, 22, 13, 0, Math.PI, TAU); c.fill(); c.fillRect(-22, -11, 44, 4);
      c.strokeStyle = 'rgba(230,200,140,.45)'; c.lineWidth = 1;
      for (let i = -18; i <= 18; i += 6) { c.beginPath(); c.moveTo(i, -8); c.quadraticCurveTo(i * 0.7, -20, i * 0.4, -22); c.stroke(); }
      c.strokeStyle = 'rgba(230,200,140,.3)'; for (let j = 1; j < 3; j++) { c.beginPath(); c.ellipse(0, -10, 22 - j * 6, 13 - j * 4, 0, Math.PI, TAU); c.stroke(); }
      c.restore();
    });
  }
  function netRack(c, x, base) { // lưới phơi trên cọc tre
    c.strokeStyle = '#8a6a44'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 32, base); c.lineTo(x - 30, base - 44); c.moveTo(x + 32, base); c.lineTo(x + 30, base - 44); c.stroke();
    c.strokeStyle = '#6b4b35'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 34, base - 42); c.lineTo(x + 34, base - 42); c.stroke();
    c.strokeStyle = 'rgba(70,90,110,.55)'; c.lineWidth = 0.8;
    for (let i = -28; i <= 28; i += 5) { c.beginPath(); c.moveTo(x + i, base - 42); c.quadraticCurveTo(x + i * 0.9, base - 20, x + i * 0.85, base - 8); c.stroke(); }
    for (let j = 34; j > 8; j -= 6) { c.beginPath(); c.moveTo(x - 28, base - j); c.quadraticCurveTo(x, base - j + 4, x + 26, base - j + 1); c.stroke(); }
    c.fillStyle = '#e8b24a'; for (let i = -24; i <= 24; i += 12) { c.beginPath(); c.arc(x + i, base - 40, 2, 0, TAU); c.fill(); }
  }
  function jars(c, rs, x, base) { // chum nước mắm
    paper(c, rs, 2, () => {
      [[-12, 1], [10, 0.85], [0, 0.7]].forEach((o, i) => {
        const s = o[1], jx = x + o[0], jb = base + (i === 2 ? 0 : 0);
        c.fillStyle = i % 2 ? '#7a4a32' : '#8f5a3a';
        c.beginPath(); c.moveTo(jx - 7 * s, jb - 30 * s); c.quadraticCurveTo(jx - 17 * s, jb - 18 * s, jx - 10 * s, jb); c.lineTo(jx + 10 * s, jb); c.quadraticCurveTo(jx + 17 * s, jb - 18 * s, jx + 7 * s, jb - 30 * s); c.closePath(); c.fill();
        c.fillStyle = '#5a3524'; c.fillRect(jx - 8 * s, jb - 33 * s, 16 * s, 4 * s);
      });
    });
  }
  function lighthouse(c, rs, x, base) {
    paper(c, rs, 2, () => {
      c.fillStyle = '#f4efe4'; c.beginPath(); c.moveTo(x - 9, base); c.lineTo(x - 6, base - 62); c.lineTo(x + 6, base - 62); c.lineTo(x + 9, base); c.closePath(); c.fill();
      c.fillStyle = '#c9473a'; c.fillRect(x - 8.2, base - 22, 16.4, 8); c.fillRect(x - 6.8, base - 48, 13.6, 7);
      c.fillStyle = '#3d4a55'; c.fillRect(x - 7, base - 70, 14, 8); c.fillStyle = '#ffe08a'; c.fillRect(x - 4, base - 69, 8, 5);
      c.fillStyle = '#c9473a'; c.beginPath(); c.moveTo(x - 8, base - 70); c.lineTo(x, base - 78); c.lineTo(x + 8, base - 70); c.closePath(); c.fill();
    });
  }
  /* cảnh mùa hạ: biển xa, đồi cát phi lao, xóm chài mái ngói đỏ, dừa, phượng, thuyền thúng */
  function buildSceneHa(G) {
    const r = GM.rng(G.L.seed * 131 + 7);
    const len = G.len, W = G.W;
    const layerLen = par => W + (len - W) * par + 400;
    const L = [];
    L.push({ par: 0.12, shapes: seaRange(r, layerLen(0.12)) });
    // lớp 2: đồi cát, phi lao, dừa xa, hải đăng
    const s2 = [], l2 = layerLen(0.32);
    s2.push({ x0: -200, x1: l2 + 200, draw(c, rs) {
      paper(c, rs, 2, () => { c.fillStyle = '#eed9a8'; c.beginPath(); c.moveTo(-200, 336); for (let x = -200; x <= l2 + 200; x += 50) c.lineTo(x, 332 + Math.sin(x * 0.008) * 9 + Math.sin(x * 0.021) * 4); c.lineTo(l2 + 200, H); c.lineTo(-200, H); c.closePath(); c.fill(); });
      c.strokeStyle = 'rgba(190,150,90,.25)'; c.lineWidth = 1;
      for (let x = -200; x < l2 + 200; x += 90) { c.beginPath(); c.moveTo(x, 344 + Math.sin(x) * 3); c.quadraticCurveTo(x + 30, 340, x + 60, 345); c.stroke(); }
    } });
    let lh = false;
    for (let x = 40; x < l2; x += 46 + r() * 70) {
      const k = r(), bx = x, base = 340 + r() * 6;
      if (k < 0.07 && !lh) { lh = true; s2.push({ x0: bx - 20, x1: bx + 20, draw: (c, rs) => lighthouse(c, rs, bx, base) }); }
      else if (k < 0.62) { const h = 50 + r() * 30, sd = r() * 1e6 | 0; s2.push({ x0: bx - 30, x1: bx + 30, draw: (c, rs) => paper(c, rs, 2, () => casuarina(c, rs, bx, base, h, GM.rng(sd))) }); }
      else { const h = 70 + r() * 30, sd = r() * 1e6 | 0; s2.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => coconut(c, rs, bx, base, h, GM.rng(sd))) }); }
    }
    L.push({ par: 0.32, shapes: s2 });
    // lớp 3: xóm chài
    const s3 = [], l3 = layerLen(0.62);
    s3.push({ x0: -200, x1: l3 + 200, draw(c, rs) {
      paper(c, rs, 3, () => { c.fillStyle = '#e2c58c'; c.beginPath(); c.moveTo(-200, 370); for (let x = -200; x <= l3 + 200; x += 40) c.lineTo(x, 368 + Math.sin(x * 0.012) * 4); c.lineTo(l3 + 200, H); c.lineTo(-200, H); c.closePath(); c.fill(); });
      c.fillStyle = 'rgba(150,110,60,.16)'; for (let x = -200; x < l3 + 200; x += 17) c.fillRect(x + (x * 7 % 9), 384 + (x * 3 % 30), 2, 1);
    } });
    const pal = [['#f2c35a', '#c4492f', '#93321f', '#6b4a3a'], ['#efe2c4', '#b9472f', '#86321f', '#5e4335'], ['#e9b86a', '#a8402c', '#7a2e20', '#5a3e30']];
    for (let x = 30; x < l3; x += 60 + r() * 100) {
      const k = r(), bx = x, base = 374 + r() * 4;
      if (k < 0.32) { const p = pal[r() * 3 | 0], w = 80 + r() * 40; s3.push({ x0: bx - 80, x1: bx + 80, draw: (c, rs) => house(c, rs, bx, base, w, 0.85, r, { wall: p[0], roof: p[1], roofD: p[2], door: p[3] }) }); }
      else if (k < 0.58) { const h = 90 + r() * 40, sd = r() * 1e6 | 0; s3.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => coconut(c, rs, bx, base, h, GM.rng(sd))) }); }
      else if (k < 0.74) { const sd = r() * 1e6 | 0; s3.push({ x0: bx - 80, x1: bx + 80, draw: (c, rs) => flame(c, rs, bx, base, 0.8, GM.rng(sd)) }); }
      else if (k < 0.88) s3.push({ x0: bx - 30, x1: bx + 30, draw: (c, rs) => basketBoat(c, rs, bx, base, 0.8, r() < 0.4) });
      else s3.push({ x0: bx - 40, x1: bx + 40, draw: c => netRack(c, bx, base) });
    }
    L.push({ par: 0.62, shapes: s3 });
    // lớp 4: bãi cát chính
    const s4 = [], busy = [];
    G.fields.forEach(f => busy.push([f.x - 30, f.x + f.w + 30]));
    G.mats.forEach(m => busy.push([m.x - 40, m.x + m.w + 50]));
    G.kites.forEach(k => busy.push([k.kidX - 60, k.kidX + 80]));
    G.salts.forEach(o => busy.push([o.x - 30, o.x + o.w + 50]));
    G.boats.forEach(b => busy.push([b.dock - 70, b.x1 + 50]));
    G.roofs.forEach(o => busy.push([o.x - o.w / 2 - 30, o.x + o.w / 2 + 30]));
    const free = (a, b) => busy.every(o => b < o[0] || a > o[1]);
    s4.push({ x0: -200, x1: len + 200, draw(c, rs) {
      paper(c, rs, -3, () => {
        const g = c.createLinearGradient(0, GROUND, 0, H); g.addColorStop(0, '#e9cf96'); g.addColorStop(1, '#c99f62');
        c.fillStyle = g; c.beginPath(); c.moveTo(-200, GROUND + 2);
        for (let x = -200; x <= len + 200; x += 30) c.lineTo(x, GROUND + Math.sin(x * 0.02) * 2.5 + Math.sin(x * 0.051) * 1.5);
        c.lineTo(len + 200, H); c.lineTo(-200, H); c.closePath(); c.fill();
      });
      // lối cát sáng màu
      paper(c, rs, 1, () => { c.fillStyle = '#f5e4bb'; c.beginPath(); c.moveTo(-200, 472); for (let x = -200; x <= len + 200; x += 40) c.lineTo(x, 470 + Math.sin(x * 0.009) * 6); for (let x = len + 200; x >= -200; x -= 40) c.lineTo(x, 488 + Math.sin(x * 0.009) * 6); c.closePath(); c.fill(); });
      c.fillStyle = 'rgba(150,100,50,.2)';
      for (let x = -200; x < len + 200; x += 19) { c.beginPath(); c.ellipse(x + (x * 7 % 13), 455 + (x * 11 % 70), 1.6, 0.9, 0, 0, TAU); c.fill(); }
      // vỏ ốc rải rác
      c.fillStyle = '#fff4e6'; for (let x = -160; x < len + 200; x += 137) { c.beginPath(); c.arc(x + (x * 3 % 40), 500 + (x * 7 % 24), 2.2, Math.PI, TAU); c.fill(); }
    } });
    const chims = [], wins = [];
    for (let x = 60; x < len - 40; x += 70 + r() * 80) {
      const k = r(), bx = x;
      if (k < 0.28 && free(bx - 70, bx + 70)) {
        const p = pal[r() * 3 | 0], w = 96 + r() * 30;
        chims.push([bx + w * 0.28, GROUND - 60]);
        s4.push({ x0: bx - 90, x1: bx + 90, draw(c, rs) { const ws = house(c, rs, bx, GROUND + 4, w, 1.1, r, { wall: p[0], roof: p[1], roofD: p[2], door: p[3] }); if (!this.done) { this.done = 1; ws.forEach(o => wins.push(o)); } } });
        x += 60;
      } else if (k < 0.46 && free(bx - 50, bx + 50)) { const h = 150 + r() * 50, sd = r() * 1e6 | 0; s4.push({ x0: bx - 80, x1: bx + 80, draw: (c, rs) => paper(c, rs, 3, () => coconut(c, rs, bx, GROUND + 2, h, GM.rng(sd))) }); }
      else if (k < 0.58 && free(bx - 70, bx + 70)) { const sd = r() * 1e6 | 0; s4.push({ x0: bx - 110, x1: bx + 110, draw: (c, rs) => flame(c, rs, bx, GROUND + 3, 1.25, GM.rng(sd)) }); x += 30; }
      else if (k < 0.7 && free(bx - 30, bx + 30)) { const fl = r() < 0.4; s4.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => basketBoat(c, rs, bx, GROUND + 5, 1.15, fl) }); }
      else if (k < 0.8 && free(bx - 40, bx + 40)) s4.push({ x0: bx - 45, x1: bx + 45, draw: c => netRack(c, bx, GROUND + 4) });
      else if (k < 0.9 && free(bx - 25, bx + 25)) s4.push({ x0: bx - 30, x1: bx + 30, draw: (c, rs) => jars(c, rs, bx, GROUND + 4) });
      else if (free(bx - 40, bx + 40)) s4.push({ x0: bx - 40, x1: bx + 40, draw: c => fence(c, bx - 35, bx + 35, GROUND + 4) });
    }
    L.push({ par: 1, shapes: s4 });
    const tufts = [];
    for (let x = -100; x < len * 1.25 + W; x += 30 + r() * 46) tufts.push({ x, h: 12 + r() * 16, n: 3 + (r() * 3 | 0), c: r() < 0.5 ? '#7f9a46' : '#9aae55', fl: r() < 0.16, flc: ['#c46fc9', '#f7f1e3'] });
    const birds = [];
    for (let i = 0; i < 5; i++) birds.push({ x: r() * W, y: 70 + r() * 70, ph: r() * 6 });
    return { layers: L.map(l => ({ par: l.par, shapes: l.shapes, tiles: new Map() })), chims, wins, tufts, birds, r, ha: true };
  }


  // ================= HÌNH TĨNH MÙA THU (Nam Bộ) =================
  /* đồng bằng sông nước: chân trời phẳng, rặng cây xa, sông rộng có ghe xa */
  function riverPlain(r, len) {
    const S = [];
    const bands = [['#b9c8b4', 300, 16, 0.011], ['#a3b89c', 312, 22, 0.017]];
    bands.forEach(b => {
      const pts = []; let x = -100; const ph = r() * 100;
      while (x < len + 200) { pts.push([x, b[1] - Math.abs(Math.sin(x * b[3] + ph)) * b[2] - r() * 6]); x += 18 + r() * 20; }
      S.push({ x0: -200, x1: len + 300, draw(c, rs) {
        paper(c, rs, 2, () => {
          c.fillStyle = b[0]; c.beginPath(); c.moveTo(-200, H);
          for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
          c.lineTo(len + 300, H); c.closePath(); c.fill();
        });
      } });
    });
    const boats = [];
    for (let x = 60; x < len; x += 140 + r() * 240) boats.push([x, 330 + r() * 8, 0.6 + r() * 0.5]);
    S.push({ x0: -200, x1: len + 300, draw(c, rs) {
      const g = c.createLinearGradient(0, 318, 0, 360); g.addColorStop(0, '#a9cfcf'); g.addColorStop(1, '#7fb1b8');
      paper(c, rs, 1, () => { c.fillStyle = g; c.fillRect(-200, 320, len + 500, H); });
      c.fillStyle = 'rgba(255,250,230,.5)';
      for (let x = -180; x < len + 280; x += 41) { const y = 326 + ((x * 13) % 26 + 26) % 26; c.fillRect(x + (x * 7 % 11), y, 12 + (x % 9), 1.3); }
      boats.forEach(b => { // ghe xa có mui
        const [x, y, k] = b;
        c.fillStyle = '#5b4535'; c.beginPath(); c.moveTo(x - 14 * k, y); c.quadraticCurveTo(x, y + 4 * k, x + 14 * k, y); c.lineTo(x + 11 * k, y + 2.5 * k); c.lineTo(x - 11 * k, y + 2.5 * k); c.closePath(); c.fill();
        c.fillStyle = '#8a6b45'; c.beginPath(); c.ellipse(x, y - 1, 6 * k, 4 * k, 0, Math.PI, TAU); c.fill();
      });
    } });
    return S;
  }
  function nipa(c, rs, x, base, h, r) { // bụi dừa nước ven sông
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.28 + (r() - 0.5) * 0.15, l = h * (0.7 + r() * 0.35);
      const ex = x + Math.cos(a) * l, ey = base + Math.sin(a) * l, mx = x + Math.cos(a) * l * 0.5, my = base + Math.sin(a) * l * 0.55 - 4;
      c.strokeStyle = i % 2 ? '#5d8a4c' : '#4b7741'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.lineWidth = 1.1;
      for (let k = 2; k < 8; k++) { const u = k / 8, px = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * mx + u * u * ex, py = (1 - u) * (1 - u) * base + 2 * u * (1 - u) * my + u * u * ey; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a + 1.3) * 6, py + 5); c.moveTo(px, py); c.lineTo(px + Math.cos(a - 1.3) * 6, py + 5); c.stroke(); }
    }
  }
  function sugarPalm(c, rs, x, base, h, r) { // cây thốt nốt: thân thẳng, tán tròn xòe
    c.strokeStyle = '#6e5a46'; c.lineWidth = 3.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, base); c.lineTo(x + (r() - 0.5) * 6, base - h); c.stroke();
    const tx = x, ty = base - h;
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU, l = 15 + r() * 6;
      c.fillStyle = i % 2 ? '#4f7f45' : '#5f8f4f';
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + Math.cos(a - 0.2) * l, ty + Math.sin(a - 0.2) * l * 0.8); c.lineTo(tx + Math.cos(a + 0.2) * l, ty + Math.sin(a + 0.2) * l * 0.8); c.closePath(); c.fill();
    }
    c.fillStyle = '#3f6a3b'; c.beginPath(); c.arc(tx, ty, 4, 0, TAU); c.fill();
  }
  function khmerPagoda(c, rs, x, base, s) { // mái chùa nhọn ven sông
    paper(c, rs, 3, () => {
      c.fillStyle = '#efe0c0'; c.fillRect(x - 34 * s, base - 30 * s, 68 * s, 30 * s);
      [[60, 30, 22], [44, 52, 18], [28, 70, 14]].forEach((e, i) => {
        c.fillStyle = i % 2 ? '#d9a530' : '#c2552f';
        c.beginPath(); c.moveTo(x - e[0] * s, base - (e[1] - 4) * s); c.quadraticCurveTo(x - e[0] * 0.5 * s, base - (e[1] - 2) * s, x, base - (e[1] + e[2]) * s); c.quadraticCurveTo(x + e[0] * 0.5 * s, base - (e[1] - 2) * s, x + e[0] * s, base - (e[1] - 4) * s); c.closePath(); c.fill();
      });
      c.fillStyle = '#e8b440'; c.fillRect(x - 1.5 * s, base - 104 * s, 3 * s, 20 * s);
    });
  }
  /* nhà lá: vách lá dừa, mái lá dốc; ven sông thì đứng trên cọc */
  function thatchHouse(c, rs, x, base, w, s, r, opt) {
    const stilt = opt.stilt ? 12 * s : 0, wallH = 30 * s, roofH = 30 * s, b = base - stilt;
    paper(c, rs, 3, () => {
      if (stilt) { c.fillStyle = '#6b5240'; for (let i = 0; i < 4; i++) c.fillRect(x - w / 2 + 4 + i * (w - 12) / 3, b, 4 * s, stilt); }
      c.fillStyle = opt.wall; c.fillRect(x - w / 2, b - wallH, w, wallH);
      c.fillStyle = opt.roof; c.beginPath(); c.moveTo(x - w / 2 - 14 * s, b - wallH + 6 * s); c.lineTo(x - w / 2 + 12 * s, b - wallH - roofH); c.lineTo(x + w / 2 - 12 * s, b - wallH - roofH); c.lineTo(x + w / 2 + 14 * s, b - wallH + 6 * s); c.closePath(); c.fill();
    });
    c.strokeStyle = 'rgba(80,55,25,.28)'; c.lineWidth = 1;
    for (let i = -w / 2 - 6; i < w / 2 + 8; i += 7) { c.beginPath(); c.moveTo(x + i, b - wallH + 5 * s); c.lineTo(x + i * 0.8, b - wallH - roofH + 3); c.stroke(); }
    c.strokeStyle = 'rgba(90,70,40,.22)'; for (let yy = b - wallH + 6; yy < b; yy += 6) { c.beginPath(); c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy); c.stroke(); }
    c.fillStyle = opt.door; c.fillRect(x - 8 * s, b - 22 * s, 16 * s, 22 * s);
    const wins = [];
    if (w > 70 * s) { const wx = x + w * 0.3; c.fillRect(wx - 7 * s, b - 24 * s, 14 * s, 10 * s); wins.push([wx, b - 19 * s, 7 * s]); }
    wins.push([x, b - 11 * s, 8 * s]);
    return wins;
  }
  function monkeyBridge(c, x, base) { // cầu khỉ tre
    c.strokeStyle = '#8a6a44'; c.lineWidth = 2.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 46, base); c.lineTo(x - 30, base - 22); c.moveTo(x - 14, base); c.lineTo(x - 30, base - 22); c.moveTo(x + 14, base); c.lineTo(x + 30, base - 22); c.moveTo(x + 46, base); c.lineTo(x + 30, base - 22); c.stroke();
    c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 30, base - 20); c.lineTo(x + 30, base - 20); c.stroke();
    c.strokeStyle = '#a07e57'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - 32, base - 34); c.quadraticCurveTo(x, base - 30, x + 32, base - 34); c.stroke();
  }
  function dugout(c, rs, x, base, s) { // xuồng ba lá úp bên bờ
    paper(c, rs, 2, () => {
      c.fillStyle = '#5a4434'; c.beginPath(); c.moveTo(x - 26 * s, base - 6 * s); c.quadraticCurveTo(x, base + 2 * s, x + 26 * s, base - 6 * s); c.lineTo(x + 20 * s, base); c.lineTo(x - 20 * s, base); c.closePath(); c.fill();
      c.fillStyle = '#7a5d44'; c.fillRect(x - 20 * s, base - 7 * s, 40 * s, 2 * s);
    });
  }
  /* cảnh mùa thu: sông nước miền Tây, nhà lá, dừa, thốt nốt, đồng lúa chín, rơm vàng */
  function buildSceneThu(G) {
    const r = GM.rng(G.L.seed * 131 + 7);
    const len = G.len, W = G.W;
    const layerLen = par => W + (len - W) * par + 400;
    const L = [];
    L.push({ par: 0.12, shapes: riverPlain(r, layerLen(0.12)) });
    const s2 = [], l2 = layerLen(0.32);
    s2.push({ x0: -200, x1: l2 + 200, draw(c, rs) {
      paper(c, rs, 2, () => { c.fillStyle = '#b3c486'; c.beginPath(); c.moveTo(-200, 344); for (let x = -200; x <= l2 + 200; x += 50) c.lineTo(x, 340 + Math.sin(x * 0.009) * 5); c.lineTo(l2 + 200, H); c.lineTo(-200, H); c.closePath(); c.fill(); });
    } });
    let pg = 0;
    for (let x = 40; x < l2; x += 44 + r() * 64) {
      const k = r(), bx = x, base = 346 + r() * 4;
      if (k < 0.08 && pg < 2) { pg++; s2.push({ x0: bx - 70, x1: bx + 70, draw: (c, rs) => khmerPagoda(c, rs, bx, base, 0.75) }); x += 50; }
      else if (k < 0.55) { const h = 22 + r() * 14, sd = r() * 1e6 | 0; s2.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => paper(c, rs, 2, () => nipa(c, rs, bx, base, h, GM.rng(sd))) }); }
      else if (k < 0.78) { const h = 70 + r() * 30, sd = r() * 1e6 | 0; s2.push({ x0: bx - 30, x1: bx + 30, draw: (c, rs) => paper(c, rs, 2, () => sugarPalm(c, rs, bx, base, h, GM.rng(sd))) }); }
      else { const h = 64 + r() * 30, sd = r() * 1e6 | 0; s2.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => coconut(c, rs, bx, base, h, GM.rng(sd))) }); }
    }
    L.push({ par: 0.32, shapes: s2 });
    const s3 = [], l3 = layerLen(0.62);
    s3.push({ x0: -200, x1: l3 + 200, draw(c, rs) {
      paper(c, rs, 3, () => { c.fillStyle = '#c3bf66'; c.beginPath(); c.moveTo(-200, 370); for (let x = -200; x <= l3 + 200; x += 40) c.lineTo(x, 368 + Math.sin(x * 0.012) * 4); c.lineTo(l3 + 200, H); c.lineTo(-200, H); c.closePath(); c.fill(); });
      c.strokeStyle = 'rgba(140,110,30,.2)'; c.lineWidth = 1.2;
      for (let y = 382; y < 420; y += 8) { c.beginPath(); c.moveTo(-200, y); c.lineTo(l3 + 200, y + 2); c.stroke(); }
    } });
    const pal = [['#d9c08a', '#a8894a', '#7a5f30', '#5e4335'], ['#cdb27a', '#9c7d40', '#6e5428', '#54402f'], ['#e0c992', '#b0924f', '#806538', '#5a3e30']];
    for (let x = 30; x < l3; x += 60 + r() * 100) {
      const k = r(), bx = x, base = 374 + r() * 4;
      if (k < 0.34) { const p = pal[r() * 3 | 0], w = 78 + r() * 34, st = r() < 0.4; s3.push({ x0: bx - 80, x1: bx + 80, draw: (c, rs) => thatchHouse(c, rs, bx, base, w, 0.85, r, { wall: p[0], roof: p[1], roofD: p[2], door: p[3], stilt: st }) }); }
      else if (k < 0.58) { const h = 90 + r() * 40, sd = r() * 1e6 | 0; s3.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => coconut(c, rs, bx, base, h, GM.rng(sd))) }); }
      else if (k < 0.72) { const h = 100 + r() * 30, sd = r() * 1e6 | 0; s3.push({ x0: bx - 30, x1: bx + 30, draw: (c, rs) => paper(c, rs, 2, () => sugarPalm(c, rs, bx, base, h, GM.rng(sd))) }); }
      else if (k < 0.86) s3.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => haystack(c, rs, bx, base, 0.9) });
      else s3.push({ x0: bx - 50, x1: bx + 50, draw: c => monkeyBridge(c, bx, base) });
    }
    L.push({ par: 0.62, shapes: s3 });
    const s4 = [], busy = busyList(G);
    const free = (a, b) => busy.every(o => b < o[0] || a > o[1]);
    s4.push({ x0: -200, x1: len + 200, draw(c, rs) {
      paper(c, rs, -3, () => {
        const g = c.createLinearGradient(0, GROUND, 0, H); g.addColorStop(0, '#c9bd5c'); g.addColorStop(1, '#8f8a3e');
        c.fillStyle = g; c.beginPath(); c.moveTo(-200, GROUND + 2);
        for (let x = -200; x <= len + 200; x += 30) c.lineTo(x, GROUND + Math.sin(x * 0.02) * 2.5 + Math.sin(x * 0.051) * 1.5);
        c.lineTo(len + 200, H); c.lineTo(-200, H); c.closePath(); c.fill();
      });
      // bờ đê đất phù sa
      paper(c, rs, 2, () => { c.fillStyle = '#d6b885'; c.beginPath(); c.moveTo(-200, 470); for (let x = -200; x <= len + 200; x += 40) c.lineTo(x, 468 + Math.sin(x * 0.009) * 6); for (let x = len + 200; x >= -200; x -= 40) c.lineTo(x, 486 + Math.sin(x * 0.009) * 6); c.closePath(); c.fill(); });
      c.fillStyle = 'rgba(120,90,30,.18)';
      for (let x = -200; x < len + 200; x += 21) { c.beginPath(); c.ellipse(x + (x * 7 % 13), 448 + (x * 11 % 18), 2.6, 1.2, 0, 0, TAU); c.fill(); }
    } });
    const chims = [], wins = [];
    for (let x = 60; x < len - 40; x += 70 + r() * 80) {
      const k = r(), bx = x;
      if (k < 0.3 && free(bx - 70, bx + 70)) {
        const p = pal[r() * 3 | 0], w = 96 + r() * 30;
        chims.push([bx - w * 0.28, GROUND - 66]);
        s4.push({ x0: bx - 90, x1: bx + 90, draw(c, rs) { const ws = thatchHouse(c, rs, bx, GROUND + 4, w, 1.1, r, { wall: p[0], roof: p[1], roofD: p[2], door: p[3] }); if (!this.done) { this.done = 1; ws.forEach(o => wins.push(o)); } } });
        x += 60;
      } else if (k < 0.46 && free(bx - 50, bx + 50)) { const h = 150 + r() * 50, sd = r() * 1e6 | 0; s4.push({ x0: bx - 80, x1: bx + 80, draw: (c, rs) => paper(c, rs, 3, () => coconut(c, rs, bx, GROUND + 2, h, GM.rng(sd))) }); }
      else if (k < 0.58 && free(bx - 30, bx + 30)) { const h = 160 + r() * 40, sd = r() * 1e6 | 0; s4.push({ x0: bx - 30, x1: bx + 30, draw: (c, rs) => paper(c, rs, 3, () => sugarPalm(c, rs, bx, GROUND + 2, h, GM.rng(sd))) }); }
      else if (k < 0.7 && free(bx - 30, bx + 30)) s4.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => haystack(c, rs, bx, GROUND + 3, 1.15) });
      else if (k < 0.8 && free(bx - 40, bx + 40)) s4.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => dugout(c, rs, bx, GROUND + 5, 1.1) });
      else if (k < 0.88 && free(bx - 50, bx + 50)) { const fl = r() < 0.5; s4.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => buffalo(c, rs, bx, GROUND + 4, 0.95, fl) }); }
      else if (free(bx - 40, bx + 40)) s4.push({ x0: bx - 40, x1: bx + 40, draw: c => fence(c, bx - 35, bx + 35, GROUND + 4) });
    }
    L.push({ par: 1, shapes: s4 });
    const tufts = [];
    for (let x = -100; x < len * 1.25 + W; x += 26 + r() * 40) tufts.push({ x, h: 14 + r() * 18, n: 3 + (r() * 3 | 0), c: r() < 0.5 ? '#a99a45' : '#8c8a3a', fl: r() < 0.12, flc: ['#f5d76e', '#f7f1e3'] });
    const birds = [];
    for (let i = 0; i < 6; i++) birds.push({ x: r() * W, y: 70 + r() * 70, ph: r() * 6 });
    return { layers: L.map(l => ({ par: l.par, shapes: l.shapes, tiles: new Map() })), chims, wins, tufts, birds, r };
  }

  // ================= HÌNH TĨNH MÙA ĐÔNG (Tây Bắc) =================
  /* núi cao Tây Bắc: đỉnh nhọn nhiều lớp, sương giăng sườn núi */
  function highPeaks(r, len) {
    const S = [];
    const bands = [['#c3ccd8', 210, 120, 0.004], ['#a7b4c6', 246, 110, 0.0058], ['#8b9cb2', 286, 90, 0.0078]];
    bands.forEach((b, bi) => {
      const pts = []; let x = -100; const ph = r() * 100;
      while (x < len + 200) {
        const y = b[1] - Math.pow(Math.abs(Math.sin(x * b[3] + ph)), 0.7) * b[2] - Math.sin(x * b[3] * 4.1 + ph) * 16 - r() * 10;
        pts.push([x, y]); x += 22 + r() * 22;
      }
      S.push({ x0: -200, x1: len + 300, draw(c, rs) {
        paper(c, rs, 2, () => {
          c.fillStyle = b[0]; c.beginPath(); c.moveTo(-200, H); c.lineTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
          c.lineTo(len + 300, H); c.closePath(); c.fill();
        });
        if (bi === 0) { // sương muối trên đỉnh xa
          c.fillStyle = 'rgba(255,255,255,.45)';
          for (let i = 1; i < pts.length - 1; i++) { const p = pts[i]; if (p[1] < pts[i - 1][1] && p[1] < pts[i + 1][1] && p[1] < b[1] - b[2] * 0.6) { c.beginPath(); c.moveTo(p[0] - 14, p[1] + 12); c.lineTo(p[0], p[1]); c.lineTo(p[0] + 14, p[1] + 12); c.closePath(); c.fill(); } }
        }
        const g = c.createLinearGradient(0, b[1] - 30, 0, b[1] + 40); g.addColorStop(0, 'rgba(245,248,252,0)'); g.addColorStop(1, 'rgba(245,248,252,.5)');
        c.fillStyle = g; c.fillRect(-200, b[1] - 30, len + 500, 80);
      } });
    });
    return S;
  }
  function pine(c, rs, x, base, h, col) {
    c.fillStyle = '#5a4637'; c.fillRect(x - 1.6, base - h * 0.25, 3.2, h * 0.25);
    for (let k = 0; k < 4; k++) {
      const yy = base - h * (0.2 + k * 0.2), ww = h * (0.34 - k * 0.07);
      c.fillStyle = col[k % 2]; c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x, yy - h * 0.34); c.lineTo(x + ww, yy); c.closePath(); c.fill();
    }
  }
  function terraces(c, x0, x1, base, rows, r) { // ruộng bậc thang mùa đông: rạ vàng nhạt, bờ uốn lượn
    for (let i = 0; i < rows; i++) {
      const yy = base - i * 9, sh = Math.sin(i * 1.7) * 18;
      c.fillStyle = i % 2 ? '#cbbd8e' : '#bdae7c';
      c.beginPath(); c.moveTo(x0 + i * 14 + sh, yy);
      c.quadraticCurveTo((x0 + x1) / 2, yy - 10 - (i % 3) * 3, x1 - i * 14 + sh, yy);
      c.lineTo(x1 - i * 14 + sh, yy + 9); c.quadraticCurveTo((x0 + x1) / 2, yy - 1, x0 + i * 14 + sh, yy + 9); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(110,90,50,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + i * 14 + sh, yy); c.quadraticCurveTo((x0 + x1) / 2, yy - 10 - (i % 3) * 3, x1 - i * 14 + sh, yy); c.stroke();
    }
  }
  /* nhà trình tường: tường đất nện vàng nâu, mái ngói âm dương xám */
  function earthHouse(c, rs, x, base, w, s, r, opt) {
    const wallH = 36 * s, roofH = 26 * s;
    paper(c, rs, 3, () => {
      c.fillStyle = opt.wall; c.fillRect(x - w / 2, base - wallH, w, wallH);
      c.fillStyle = opt.roof; c.beginPath(); c.moveTo(x - w / 2 - 12 * s, base - wallH + 4 * s); c.lineTo(x - w / 2 + 6 * s, base - wallH - roofH); c.lineTo(x + w / 2 - 6 * s, base - wallH - roofH); c.lineTo(x + w / 2 + 12 * s, base - wallH + 4 * s); c.closePath(); c.fill();
    });
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1.4;
    for (let i = -w / 2; i < w / 2 + 6; i += 6) { c.beginPath(); c.moveTo(x + i, base - wallH + 3 * s); c.lineTo(x + i * 0.88, base - wallH - roofH + 2); c.stroke(); }
    c.fillStyle = opt.roofD; c.fillRect(x - w / 2 + 6 * s, base - wallH - roofH - 3 * s, w - 12 * s, 4 * s);
    c.strokeStyle = 'rgba(90,60,30,.18)'; c.lineWidth = 1; for (let yy = base - wallH + 9; yy < base; yy += 9) { c.beginPath(); c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy); c.stroke(); }
    c.fillStyle = opt.door; c.fillRect(x - 8 * s, base - 22 * s, 16 * s, 22 * s);
    const wins = [];
    if (w > 70 * s) { const wx = x - w * 0.3; c.fillRect(wx - 6 * s, base - 26 * s, 12 * s, 9 * s); wins.push([wx, base - 21.5 * s, 6 * s]); }
    wins.push([x, base - 11 * s, 8 * s]);
    return wins;
  }
  function cornRack(c, x, base) { // giàn ngô treo
    c.strokeStyle = '#7a5a3c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 22, base); c.lineTo(x - 20, base - 50); c.moveTo(x + 22, base); c.lineTo(x + 20, base - 50); c.moveTo(x - 24, base - 48); c.lineTo(x + 24, base - 48); c.stroke();
    for (let i = -16; i <= 16; i += 8) for (let j = 0; j < 3; j++) { c.fillStyle = j % 2 ? '#e8b23a' : '#f2c94c'; c.beginPath(); c.ellipse(x + i, base - 40 + j * 9, 3, 5, 0, 0, TAU); c.fill(); }
  }
  function stoneWall(c, x0, x1, base) { // hàng rào đá xếp
    for (let x = x0; x < x1; x += 10) for (let j = 0; j < 2; j++) { c.fillStyle = (x + j * 5) % 3 ? '#9b958b' : '#868076'; c.beginPath(); c.ellipse(x + (j ? 5 : 0), base - 4 - j * 7, 6, 4, 0, 0, TAU); c.fill(); }
  }
  const PLUM = ['#ffffff', '#f3eef6', '#e6e0ec'];
  const PEACH = ['#fbd2dc', '#f39cb2', '#e86f8e'];
  /* cảnh mùa đông: núi cao, ruộng bậc thang, rừng thông, nhà trình tường, hoa mận trắng, hoa đào */
  function buildSceneDong(G) {
    const r = GM.rng(G.L.seed * 131 + 7);
    const len = G.len, W = G.W;
    const layerLen = par => W + (len - W) * par + 400;
    const L = [];
    L.push({ par: 0.12, shapes: highPeaks(r, layerLen(0.12)) });
    const s2 = [], l2 = layerLen(0.32);
    s2.push({ x0: -200, x1: l2 + 200, draw(c, rs) {
      paper(c, rs, 2, () => { c.fillStyle = '#a9ad8a'; c.beginPath(); c.moveTo(-200, 330); for (let x = -200; x <= l2 + 200; x += 60) c.lineTo(x, 326 + Math.sin(x * 0.006) * 14); c.lineTo(l2 + 200, H); c.lineTo(-200, H); c.closePath(); c.fill(); });
    } });
    for (let x = 30; x < l2; x += 60 + r() * 90) {
      const k = r(), bx = x, base = 338 + r() * 4;
      if (k < 0.32) { const w = 120 + r() * 60, rows = 3 + (r() * 3 | 0), sd = r() * 1e6 | 0; s2.push({ x0: bx - 10, x1: bx + w + 10, draw: (c, rs) => paper(c, rs, 1, () => terraces(c, bx, bx + w, base, rows, GM.rng(sd))) }); x += w * 0.6; }
      else { const n = 2 + (r() * 3 | 0), hs = []; for (let i = 0; i < n; i++) hs.push([bx + i * 14 + (r() - 0.5) * 8, 30 + r() * 26]); s2.push({ x0: bx - 30, x1: bx + n * 14 + 30, draw: (c, rs) => paper(c, rs, 2, () => hs.forEach(h => pine(c, rs, h[0], base, h[1], ['#4c6a5c', '#3d5a4e']))) }); }
    }
    L.push({ par: 0.32, shapes: s2 });
    const s3 = [], l3 = layerLen(0.62);
    s3.push({ x0: -200, x1: l3 + 200, draw(c, rs) {
      paper(c, rs, 3, () => { c.fillStyle = '#a8a283'; c.beginPath(); c.moveTo(-200, 368); for (let x = -200; x <= l3 + 200; x += 40) c.lineTo(x, 364 + Math.sin(x * 0.01) * 7); c.lineTo(l3 + 200, H); c.lineTo(-200, H); c.closePath(); c.fill(); });
    } });
    const pal = [['#c89a6a', '#5f5a58', '#46413f', '#4a3528'], ['#bf8d5e', '#66605c', '#4a4442', '#4a3528'], ['#d1a675', '#57524f', '#3f3a38', '#4a3528']];
    for (let x = 30; x < l3; x += 60 + r() * 100) {
      const k = r(), bx = x, base = 372 + r() * 4;
      if (k < 0.34) { const p = pal[r() * 3 | 0], w = 80 + r() * 30; s3.push({ x0: bx - 80, x1: bx + 80, draw: (c, rs) => earthHouse(c, rs, bx, base, w, 0.85, r, { wall: p[0], roof: p[1], roofD: p[2], door: p[3] }) }); }
      else if (k < 0.58) { const sd = r() * 1e6 | 0; s3.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => peach(c, rs, bx, base, 1.0, GM.rng(sd), PLUM)) }); }
      else if (k < 0.72) { const sd = r() * 1e6 | 0; s3.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => peach(c, rs, bx, base, 1.0, GM.rng(sd), PEACH)) }); }
      else if (k < 0.86) { const hs = [62 + r() * 20, 48 + r() * 20]; s3.push({ x0: bx - 30, x1: bx + 40, draw: (c, rs) => paper(c, rs, 2, () => { pine(c, rs, bx, base, hs[0], ['#47665a', '#38574b']); pine(c, rs, bx + 18, base, hs[1], ['#47665a', '#38574b']); }) }); }
      else s3.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => haystack(c, rs, bx, base, 0.85) });
    }
    L.push({ par: 0.62, shapes: s3 });
    const s4 = [], busy = busyList(G);
    const free = (a, b) => busy.every(o => b < o[0] || a > o[1]);
    s4.push({ x0: -200, x1: len + 200, draw(c, rs) {
      paper(c, rs, -3, () => {
        const g = c.createLinearGradient(0, GROUND, 0, H); g.addColorStop(0, '#a8996f'); g.addColorStop(1, '#76664c');
        c.fillStyle = g; c.beginPath(); c.moveTo(-200, GROUND + 2);
        for (let x = -200; x <= len + 200; x += 30) c.lineTo(x, GROUND + Math.sin(x * 0.02) * 2.5 + Math.sin(x * 0.051) * 1.5);
        c.lineTo(len + 200, H); c.lineTo(-200, H); c.closePath(); c.fill();
      });
      paper(c, rs, 2, () => { c.fillStyle = '#c7b38c'; c.beginPath(); c.moveTo(-200, 470); for (let x = -200; x <= len + 200; x += 40) c.lineTo(x, 468 + Math.sin(x * 0.009) * 6); for (let x = len + 200; x >= -200; x -= 40) c.lineTo(x, 486 + Math.sin(x * 0.009) * 6); c.closePath(); c.fill(); });
      // sương muối đọng trên đất
      c.fillStyle = 'rgba(255,255,255,.35)';
      for (let x = -200; x < len + 200; x += 13) c.fillRect(x + (x * 7 % 11), 440 + (x * 11 % 26), 2.2, 1);
      c.fillStyle = 'rgba(90,80,60,.2)';
      for (let x = -200; x < len + 200; x += 29) { c.beginPath(); c.ellipse(x + (x * 5 % 17), 500 + (x * 3 % 22), 4, 2.4, 0, 0, TAU); c.fill(); }
    } });
    const chims = [], wins = [];
    for (let x = 60; x < len - 40; x += 70 + r() * 80) {
      const k = r(), bx = x;
      if (k < 0.3 && free(bx - 70, bx + 70)) {
        const p = pal[r() * 3 | 0], w = 96 + r() * 26;
        chims.push([bx + w * 0.25, GROUND - 66]);
        s4.push({ x0: bx - 90, x1: bx + 90, draw(c, rs) { const ws = earthHouse(c, rs, bx, GROUND + 4, w, 1.1, r, { wall: p[0], roof: p[1], roofD: p[2], door: p[3] }); if (!this.done) { this.done = 1; ws.forEach(o => wins.push(o)); } } });
        x += 60;
      } else if (k < 0.46 && free(bx - 50, bx + 50)) { const sd = r() * 1e6 | 0, pl = r() < 0.6 ? PLUM : PEACH; s4.push({ x0: bx - 70, x1: bx + 70, draw: (c, rs) => paper(c, rs, 3, () => peach(c, rs, bx, GROUND + 2, 1.35, GM.rng(sd), pl)) }); }
      else if (k < 0.58 && free(bx - 30, bx + 40)) { const hs = [120 + r() * 40, 90 + r() * 30]; s4.push({ x0: bx - 50, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => { pine(c, rs, bx, GROUND + 3, hs[0], ['#456455', '#365447']); pine(c, rs, bx + 26, GROUND + 3, hs[1], ['#456455', '#365447']); }) }); }
      else if (k < 0.68 && free(bx - 30, bx + 30)) s4.push({ x0: bx - 30, x1: bx + 30, draw: c => cornRack(c, bx, GROUND + 4) });
      else if (k < 0.78 && free(bx - 50, bx + 50)) { const fl = r() < 0.5; s4.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => buffalo(c, rs, bx, GROUND + 4, 0.95, fl) }); }
      else if (k < 0.86 && free(bx - 30, bx + 30)) s4.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => haystack(c, rs, bx, GROUND + 3, 1.1) });
      else if (free(bx - 40, bx + 40)) s4.push({ x0: bx - 40, x1: bx + 40, draw: c => stoneWall(c, bx - 35, bx + 35, GROUND + 4) });
    }
    L.push({ par: 1, shapes: s4 });
    const tufts = [];
    for (let x = -100; x < len * 1.25 + W; x += 26 + r() * 40) tufts.push({ x, h: 12 + r() * 16, n: 3 + (r() * 3 | 0), c: r() < 0.5 ? '#8a8f6a' : '#a09a72', fl: r() < 0.1, flc: ['#ffffff', '#f7f1e3'] });
    const birds = [];
    for (let i = 0; i < 3; i++) birds.push({ x: r() * W, y: 80 + r() * 60, ph: r() * 6 });
    return { layers: L.map(l => ({ par: l.par, shapes: l.shapes, tiles: new Map() })), chims, wins, tufts, birds, r };
  }
  /* chỗ đã có vật chơi trên mặt đất chính, để không đặt nhà, cây lên đó */
  function busyList(G) {
    const busy = [];
    G.fields.forEach(f => busy.push([f.x - 30, f.x + f.w + 30]));
    G.mats.forEach(m => busy.push([m.x - 40, m.x + m.w + 50]));
    G.kites.forEach(k => busy.push([k.kidX - 60, k.kidX + 80]));
    G.salts.forEach(o => busy.push([o.x - 30, o.x + o.w + 50]));
    G.boats.forEach(b => busy.push([b.dock - 70, b.x1 + 50]));
    G.winnows.forEach(o => busy.push([o.x - 50, o.x + 110]));
    G.skies.forEach(o => busy.push([o.x0 - 80, o.x0 + 40]));
    G.fogs.forEach(o => busy.push([o.x - 30, o.x + o.w + 60]));
    G.cons.forEach(o => busy.push([o.x - 70, o.px + 40]));
    G.roofs.forEach(o => busy.push([o.x - o.w / 2 - 30, o.x + o.w / 2 + 30]));
    return busy;
  }

  // ================= DỰNG CẢNH CHẶNG =================
  const BAMBOO = ['#6f9d63', '#88b672', '#4e7a4c', '#5d8a56'];
  const BAMBOO2 = ['#5a8a57', '#73a466', '#3f6a42', '#4c7a4b'];
  function buildScene(G) {
    if (G.L.season === 1) return buildSceneHa(G);
    if (G.L.season === 2) return buildSceneThu(G);
    if (G.L.season === 3) return buildSceneDong(G);
    const r = GM.rng(G.L.seed * 131 + 7);
    const len = G.len, W = G.W;
    const layerLen = par => W + (len - W) * par + 400;
    const L = [];
    // lớp 1: núi xa
    L.push({ par: 0.12, shapes: mountains(r, layerLen(0.12)) });
    // lớp 2: lũy tre, đình, cây đa, mặt đất xa
    const s2 = [];
    const l2 = layerLen(0.32);
    s2.push({ x0: -200, x1: l2 + 200, draw(c, rs) {
      paper(c, rs, 2, () => { c.fillStyle = '#a9c98a'; c.beginPath(); c.moveTo(-200, 330); for (let x = -200; x <= l2 + 200; x += 60) c.lineTo(x, 328 + Math.sin(x * 0.01) * 4); c.lineTo(l2 + 200, H); c.lineTo(-200, H); c.closePath(); c.fill(); });
    } });
    for (let x = 40; x < l2; x += 70 + r() * 90) {
      const kind = r(), bx = x, base = 334 + r() * 6;
      if (kind < 0.1) s2.push({ x0: bx - 90, x1: bx + 90, draw: (c, rs) => dinh(c, rs, bx, base, 0.8) });
      else if (kind < 0.2) s2.push({ x0: bx - 80, x1: bx + 80, draw: (c, rs) => banyan(c, rs, bx, base, 0.75, BAMBOO) });
      else { const h = 70 + r() * 40, sd = r() * 1e6 | 0; s2.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => bambooClump(c, rs, bx, base, h, GM.rng(sd), BAMBOO)) }); }
    }
    L.push({ par: 0.32, shapes: s2 });
    // lớp 3: làng gần, cau, đào, đụn rơm, ruộng bậc xa
    const s3 = [], l3 = layerLen(0.62);
    s3.push({ x0: -200, x1: l3 + 200, draw(c, rs) {
      paper(c, rs, 3, () => {
        c.fillStyle = '#9cc373'; c.beginPath(); c.moveTo(-200, 368);
        for (let x = -200; x <= l3 + 200; x += 40) c.lineTo(x, 366 + Math.sin(x * 0.013) * 5);
        c.lineTo(l3 + 200, H); c.lineTo(-200, H); c.closePath(); c.fill();
      });
      // ruộng xa: dải sọc
      c.strokeStyle = 'rgba(80,120,60,.18)'; c.lineWidth = 1.2;
      for (let y = 380; y < 420; y += 9) { c.beginPath(); c.moveTo(-200, y); c.lineTo(l3 + 200, y + 2); c.stroke(); }
    } });
    const pal = [['#f1e2c4', '#b5523b', '#8e3d2c', '#6b4a3a'], ['#efe6d2', '#a9533e', '#7e3a2a', '#5e4335'], ['#e9d7b3', '#9a5a46', '#6e3d2f', '#5a3e30']];
    for (let x = 30; x < l3; x += 60 + r() * 110) {
      const k = r(), bx = x, base = 372 + r() * 4;
      if (k < 0.34) { const p = pal[r() * 3 | 0], w = 80 + r() * 40; s3.push({ x0: bx - 80, x1: bx + 80, draw: (c, rs) => house(c, rs, bx, base, w, 0.85, r, { wall: p[0], roof: p[1], roofD: p[2], door: p[3] }) }); }
      else if (k < 0.55) { const h = 90 + r() * 40, sd = r() * 1e6 | 0; s3.push({ x0: bx - 50, x1: bx + 50, draw: (c, rs) => paper(c, rs, 3, () => areca(c, rs, bx, base, h, GM.rng(sd))) }); }
      else if (k < 0.75) { const sd = r() * 1e6 | 0; s3.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => peach(c, rs, bx, base, 1.0, GM.rng(sd))) }); }
      else if (k < 0.88) s3.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => haystack(c, rs, bx, base, 0.9) });
      else { const sd = r() * 1e6 | 0, h = 80 + r() * 30; s3.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => paper(c, rs, 3, () => bambooClump(c, rs, bx, base, h, GM.rng(sd), BAMBOO2)) }); }
    }
    L.push({ par: 0.62, shapes: s3 });
    // lớp 4: mặt đất chính
    const s4 = [], busy = [];
    G.fields.forEach(f => busy.push([f.x - 30, f.x + f.w + 30]));
    G.mats.forEach(m => busy.push([m.x - 40, m.x + m.w + 40]));
    G.kites.forEach(k => busy.push([k.kidX - 60, k.kidX + 80]));
    G.dands.forEach(d => busy.push([d.x - 40, d.x + 40]));
    G.beds.forEach(b => busy.push([b.x - 30, b.x + b.w + 30]));
    G.roofs.forEach(o => busy.push([o.x - o.w / 2 - 30, o.x + o.w / 2 + 30]));
    const free = (a, b) => busy.every(o => b < o[0] || a > o[1]);
    s4.push({ x0: -200, x1: len + 200, draw(c, rs) {
      paper(c, rs, -3, () => {
        const g = c.createLinearGradient(0, GROUND, 0, H); g.addColorStop(0, '#8fbf62'); g.addColorStop(1, '#5f8f45');
        c.fillStyle = g; c.beginPath(); c.moveTo(-200, GROUND + 2);
        for (let x = -200; x <= len + 200; x += 30) c.lineTo(x, GROUND + Math.sin(x * 0.02) * 2.5 + Math.sin(x * 0.051) * 1.5);
        c.lineTo(len + 200, H); c.lineTo(-200, H); c.closePath(); c.fill();
      });
      // đường đất
      paper(c, rs, 2, () => { c.fillStyle = '#dcbf8f'; c.beginPath(); c.moveTo(-200, 470); for (let x = -200; x <= len + 200; x += 40) c.lineTo(x, 468 + Math.sin(x * 0.009) * 6); for (let x = len + 200; x >= -200; x -= 40) c.lineTo(x, 486 + Math.sin(x * 0.009) * 6); c.closePath(); c.fill(); });
      c.fillStyle = 'rgba(120,80,40,.18)';
      for (let x = -200; x < len + 200; x += 23) { c.beginPath(); c.ellipse(x + (x * 7 % 13), 476 + Math.sin(x * 0.009) * 6 + (x % 5), 3, 1.4, 0, 0, TAU); c.fill(); }
    } });
    const chims = [], wins = [];
    for (let x = 60; x < len - 40; x += 70 + r() * 80) {
      const k = r(), bx = x;
      if (k < 0.32 && free(bx - 70, bx + 70)) {
        const p = pal[r() * 3 | 0], w = 96 + r() * 30;
        chims.push([bx + w * 0.28, GROUND - 60]);
        s4.push({ x0: bx - 90, x1: bx + 90, draw(c, rs) { const ws = house(c, rs, bx, GROUND + 4, w, 1.1, r, { wall: p[0], roof: p[1], roofD: p[2], door: p[3] }); if (!this.done) { this.done = 1; ws.forEach(o => wins.push(o)); } } });
        x += 60;
      } else if (k < 0.48 && free(bx - 50, bx + 50)) { const sd = r() * 1e6 | 0; s4.push({ x0: bx - 70, x1: bx + 70, draw: (c, rs) => paper(c, rs, 3, () => peach(c, rs, bx, GROUND + 2, 1.35, GM.rng(sd))) }); }
      else if (k < 0.6 && free(bx - 40, bx + 40)) { const h = 130 + r() * 50, sd = r() * 1e6 | 0; s4.push({ x0: bx - 50, x1: bx + 50, draw: (c, rs) => paper(c, rs, 3, () => areca(c, rs, bx, GROUND + 2, h, GM.rng(sd))) }); }
      else if (k < 0.68 && free(bx - 50, bx + 50)) { const fl = r() < 0.5; s4.push({ x0: bx - 60, x1: bx + 60, draw: (c, rs) => buffalo(c, rs, bx, GROUND + 4, 0.95, fl) }); }
      else if (k < 0.8 && free(bx - 30, bx + 30)) s4.push({ x0: bx - 40, x1: bx + 40, draw: (c, rs) => haystack(c, rs, bx, GROUND + 3, 1.15) });
      else if (free(bx - 40, bx + 40)) s4.push({ x0: bx - 40, x1: bx + 40, draw: c => fence(c, bx - 35, bx + 35, GROUND + 4) });
    }
    L.push({ par: 1, shapes: s4 });
    const tufts = [];
    for (let x = -100; x < len * 1.25 + W; x += 26 + r() * 40) tufts.push({ x, h: 14 + r() * 18, n: 3 + (r() * 3 | 0), c: r() < 0.5 ? '#4f7f3c' : '#679a48', fl: r() < 0.12 });
    const birds = [];
    for (let i = 0; i < 5; i++) birds.push({ x: r() * W, y: 80 + r() * 60, ph: r() * 6 });
    return { layers: L.map(l => ({ par: l.par, shapes: l.shapes, tiles: new Map() })), chims, wins, tufts, birds, r };
  }

  // ================= TRẠNG THÁI VẼ =================
  const A = {
    cv: null, c: null, S: 1, W: 960, scene: null, rs: 1, grain: null, grainPat: null, vign: null,
    trails: [], petals: [], smoke: [], parts: [], rings: [], rainP: [], bolts: [], spr: new Map(), time: 0, reduce: false,
  };
  function init(cv) {
    A.cv = cv; A.c = cv.getContext('2d');
    A.grain = noiseCanvas(220, 99);
    A.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function resize(W, S) {
    A.W = W; A.S = S; A.rs = Math.min(S, 2.2);
    A.grainPat = A.c.createPattern(A.grain, 'repeat');
    // viền tối nhẹ
    const v = document.createElement('canvas'); v.width = A.cv.width; v.height = A.cv.height;
    const vc = v.getContext('2d');
    vc.globalAlpha = 0.5; vc.fillStyle = vc.createPattern(A.grain, 'repeat'); vc.fillRect(0, 0, v.width, v.height); vc.globalAlpha = 1;
    const g = vc.createRadialGradient(v.width / 2, v.height * 0.45, v.height * 0.35, v.width / 2, v.height * 0.5, v.width * 0.72);
    g.addColorStop(0, 'rgba(40,20,10,0)'); g.addColorStop(1, 'rgba(40,20,10,.30)');
    vc.fillStyle = g; vc.fillRect(0, 0, v.width, v.height); A.vign = v;
    if (A.scene) A.scene.layers.forEach(l => l.tiles.clear());
    A.bgKey = null;
    A.spr.clear();
  }
  function setLevel(G) {
    A.scene = buildScene(G); A.bgKey = null;
    A.trails.length = 0; A.petals.length = 0; A.smoke.length = 0; A.parts.length = 0; A.rings.length = 0; A.rainP.length = 0; A.bolts.length = 0;
    const r = A.scene.r;
    for (let i = 0; i < (G.storm ? 40 : 60); i++) A.petals.push(newPetal(G, r, true));
  }
  function newPetal(G, r, any) {
    return { x: G.cam + (any ? r() * A.W : -20 - r() * 60), y: any ? r() * GROUND : 40 + r() * 300, vx: 0, vy: 0, a: r() * TAU, f: r() * TAU, s: 2.4 + r() * 2.2, leaf: G.storm ? true : r() < 0.15 };
  }

  function getTile(layer, ti) {
    let t = layer.tiles.get(ti);
    if (t) return t;
    const rs = A.rs, cv = document.createElement('canvas');
    cv.width = Math.ceil(TILE * rs); cv.height = Math.ceil(H * rs);
    const c = cv.getContext('2d');
    c.scale(rs, rs); c.translate(-ti * TILE, 0);
    const x0 = ti * TILE - 10, x1 = (ti + 1) * TILE + 10;
    c.beginPath(); c.rect(x0, 0, TILE + 20, H); c.clip();
    layer.shapes.forEach(s => { if (s.x1 >= x0 - 120 && s.x0 <= x1 + 120) s.draw(c, rs); });
    layer.tiles.set(ti, cv); A.built = true;
    if (layer.tiles.size > 8) { const k = layer.tiles.keys().next().value; layer.tiles.delete(k); }
    return cv;
  }
  function drawLayer(c, layer, cam) {
    const off = cam * layer.par, a = Math.floor(off / TILE), b = Math.floor((off + A.W) / TILE);
    for (let ti = a; ti <= b; ti++) {
      if (ti < -1) continue;
      const t = getTile(layer, ti);
      c.drawImage(t, Math.round((ti * TILE - off) * A.S) / A.S, 0, TILE + 0.6, H);
    }
    // vẽ sẵn ô kế tiếp khi khung này chưa phải tạo ô nào, để lúc cuộn tới không bị giật
    if (!A.built && !layer.tiles.has(b + 1)) getTile(layer, b + 1);
  }

  // ================= SPRITE MÂY =================
  function cloudSprite(size, dark, seed) {
    const key = size + (dark ? 'd' : '') + (seed % 5 | 0);
    let s = A.spr.get(key); if (s) return s;
    const R = GM.cloudR({ size, dark }), rs = A.rs, pad = 18;
    // khung đủ cao cho cụm bông giữa (cao tới ~1,6R) và bóng đổ phía dưới
    const ty = pad + R * 1.75, w = (R * 2.6 + pad * 2), h = ty + R * 0.42 + pad;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(w * rs); cv.height = Math.ceil(h * rs);
    const c = cv.getContext('2d'); c.scale(rs, rs); c.translate(w / 2, ty);
    const r = GM.rng(seed % 5 * 977 + size * 31 + (dark ? 7 : 0) + 1);
    const base = dark ? '#5a6274' : size >= 3 ? '#9aa8bd' : size === 2 ? '#dfe5ee' : '#fbfdff';
    const lite = dark ? '#7a8496' : size >= 3 ? '#b8c4d4' : size === 2 ? '#f1f4f8' : '#ffffff';
    const shade = dark ? '#3e4556' : size >= 3 ? '#7d8ba1' : size === 2 ? '#bcc6d4' : '#dfe8f1';
    const puffs = [];
    const n = 4 + size * 2;
    for (let i = 0; i < n; i++) { const t = i / (n - 1); puffs.push([(t - 0.5) * R * 2.0, -Math.sin(t * Math.PI) * R * (0.42 + r() * 0.25), R * (0.38 + Math.sin(t * Math.PI) * 0.36 + r() * 0.1)]); }
    // thân mây: các bông tròn + đáy bo tròn nhẹ (không dùng hình chữ nhật để khỏi lộ vạch cứng)
    const body = () => {
      c.beginPath(); puffs.forEach(p => { c.moveTo(p[0] + p[2], p[1]); c.arc(p[0], p[1], p[2], 0, TAU); });
      c.moveTo(-R * 1.05, R * 0.1); c.quadraticCurveTo(-R * 1.1, R * 0.3, -R * 0.8, R * 0.3); c.lineTo(R * 0.8, R * 0.3); c.quadraticCurveTo(R * 1.1, R * 0.3, R * 1.05, R * 0.1); c.lineTo(R * 1.0, -R * 0.15); c.lineTo(-R * 1.0, -R * 0.15); c.closePath();
    };
    c.save(); c.shadowColor = 'rgba(50,60,80,.28)'; c.shadowBlur = 8 * rs; c.shadowOffsetY = 5 * rs;
    c.fillStyle = shade; body(); c.fill(); c.restore();
    c.fillStyle = base; c.save(); c.translate(0, -3); c.scale(0.985, 0.97); body(); c.fill(); c.restore();
    c.fillStyle = lite; c.globalAlpha = 0.85;
    puffs.forEach(p => { c.beginPath(); c.arc(p[0] - p[2] * 0.18, p[1] - p[2] * 0.25 - 3, p[2] * 0.62, 0, TAU); c.fill(); });
    c.globalAlpha = 1;
    s = { cv, w, h, oy: ty - R * 0.12 }; A.spr.set(key, s); return s;
  }

  // ================= NHÂN VẬT =================
  const SHIRTS = ['#3f7fbf', '#e0654b', '#f2b84b', '#6aa84f', '#9a6bc0'];
  function kid(c, x, y, shirt, pose, t, hand) {
    // y: chân chạm đất
    const bob = pose === 'cheer' ? -Math.abs(Math.sin(t * 9)) * 7 : 0;
    c.save(); c.translate(x, y + bob);
    c.fillStyle = 'rgba(40,30,20,.18)'; c.beginPath(); c.ellipse(0, 1 - bob, 11, 3, 0, 0, TAU); c.fill();
    c.fillStyle = '#3c3a46'; c.fillRect(-6, -14, 5, 14); c.fillRect(1, -14, 5, 14);
    c.fillStyle = shirt; c.beginPath(); c.moveTo(-9, -14); c.lineTo(9, -14); c.lineTo(7, -32); c.lineTo(-7, -32); c.closePath(); c.fill();
    c.fillStyle = '#f2c9a0'; c.beginPath(); c.arc(0, -40, 8.5, 0, TAU); c.fill();
    c.fillStyle = '#2b2226'; c.beginPath(); c.arc(0, -42, 8.6, Math.PI * 1.05, Math.PI * 1.95); c.fill(); c.fillRect(-8.6, -43, 17.2, 3);
    // mặt
    c.fillStyle = '#2b2226';
    if (pose === 'sad') { c.fillRect(-4, -39, 2, 1.4); c.fillRect(2, -39, 2, 1.4); c.beginPath(); c.arc(0, -33.5, 2.4, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = '#2b2226'; c.lineWidth = 1; c.stroke(); }
    else { c.beginPath(); c.arc(-3, -39, 1.2, 0, TAU); c.arc(3, -39, 1.2, 0, TAU); c.fill(); c.strokeStyle = '#2b2226'; c.lineWidth = 1; c.beginPath(); c.arc(0, -37, 2.6, 0.2, Math.PI - 0.2); c.stroke(); c.fillStyle = 'rgba(240,120,110,.45)'; c.beginPath(); c.arc(-5.5, -36.5, 1.8, 0, TAU); c.arc(5.5, -36.5, 1.8, 0, TAU); c.fill(); }
    // tay
    c.strokeStyle = '#f2c9a0'; c.lineWidth = 3.2; c.lineCap = 'round';
    if (pose === 'cheer') { c.beginPath(); c.moveTo(-6, -29); c.lineTo(-12, -44); c.moveTo(6, -29); c.lineTo(12, -44); c.stroke(); }
    else if (hand) { c.beginPath(); c.moveTo(6, -29); c.lineTo(hand[0] - x, hand[1] - y - bob); c.moveTo(-6, -29); c.lineTo(-9, -18); c.stroke(); }
    else { c.beginPath(); c.moveTo(-6, -29); c.lineTo(-9, -17); c.moveTo(6, -29); c.lineTo(9, -17); c.stroke(); }
    c.restore();
  }
  function farmer(c, x, y, t, worry) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(40,30,20,.18)'; c.beginPath(); c.ellipse(0, 1, 13, 3, 0, 0, TAU); c.fill();
    c.fillStyle = '#4a3b32'; c.fillRect(-6, -18, 5, 18); c.fillRect(1, -18, 5, 18);
    c.fillStyle = '#7a5b8c'; c.beginPath(); c.moveTo(-10, -18); c.lineTo(10, -18); c.lineTo(8, -40); c.lineTo(-8, -40); c.closePath(); c.fill();
    c.fillStyle = '#e9bf94'; c.beginPath(); c.arc(0, -47, 7.5, 0, TAU); c.fill();
    // nón lá
    c.fillStyle = '#efd9a0'; c.beginPath(); c.moveTo(-19, -47); c.lineTo(0, -64); c.lineTo(19, -47); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120,90,40,.4)'; c.lineWidth = 0.8; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-19 + i * 4.7, -47 - i * 4.2); c.lineTo(19 - i * 4.7, -47 - i * 4.2); c.stroke(); }
    // cào
    const sw = worry ? Math.sin(t * 14) * 0.25 : Math.sin(t * 2.2) * 0.35;
    c.save(); c.translate(8, -30); c.rotate(0.6 + sw);
    c.strokeStyle = '#8a6a44'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 34); c.lineTo(8, 34); c.stroke();
    c.restore();
    c.strokeStyle = '#e9bf94'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, -36); c.lineTo(10, -28); c.stroke();
    if (worry) { c.fillStyle = '#5aa7e8'; c.beginPath(); c.moveTo(14, -60); c.quadraticCurveTo(18, -54, 14, -51); c.quadraticCurveTo(10, -54, 14, -60); c.fill(); }
    c.restore();
  }

  // ================= VẼ VẬT ĐỘNG =================
  const tmp = {};
  function windAt(G, x, y) { return G.field.sample(x, y, tmp); }

  function drawField(c, G, f, t) {
    const x = f.x, w = f.w, top = GROUND - 2, d = 30;
    const wet = f.water, green = ease(clamp((wet - 0.15) / 0.85, 0, 1));
    // bờ
    c.fillStyle = 'rgba(60,40,20,.20)'; c.beginPath(); c.moveTo(x - 6, top + 3); c.lineTo(x + w + 6, top + 3); c.lineTo(x + w + 20, top + d + 3); c.lineTo(x - 20, top + d + 3); c.closePath(); c.fill();
    c.fillStyle = '#c9a874'; c.beginPath(); c.moveTo(x - 6, top); c.lineTo(x + w + 6, top); c.lineTo(x + w + 20, top + d); c.lineTo(x - 20, top + d); c.closePath(); c.fill();
    // mặt ruộng: đất nứt -> nước phản chiếu trời
    const g = c.createLinearGradient(0, top + 3, 0, top + d - 3);
    g.addColorStop(0, mix('#b99a63', '#9fc9df', ease(wet))); g.addColorStop(1, mix('#a8854f', '#cfe6ea', ease(wet)));
    c.fillStyle = g; c.beginPath(); c.moveTo(x, top + 4); c.lineTo(x + w, top + 4); c.lineTo(x + w + 11, top + d - 4); c.lineTo(x - 11, top + d - 4); c.closePath(); c.fill();
    if (wet < 0.4) { // vết nứt
      c.strokeStyle = 'rgba(90,60,30,' + (0.35 * (1 - wet / 0.4)) + ')'; c.lineWidth = 0.9;
      for (let i = 0; i < w / 26; i++) { const cx = x + 10 + i * 26, cy = top + 10 + (i % 3) * 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 6, cy + 4); c.lineTo(cx + 3, cy + 9); c.moveTo(cx + 6, cy + 4); c.lineTo(cx + 13, cy + 2); c.stroke(); }
    }
    // gợn mưa
    if (f.raining > 0 && !f.done) {
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1;
      for (let i = 0; i < 6; i++) { const k = (t * 1.7 + i * 0.37) % 1, rx = x + ((i * 97 + Math.floor(t * 1.7 + i * 0.37) * 53) % w), ry = top + 8 + (i * 7) % 16; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(rx, ry, 2 + k * 9, 1 + k * 3, 0, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;
    }
    // khóm mạ
    windAt(G, x + w / 2, GROUND - 20);
    const wx = clamp(tmp.x / 260, -1, 1);
    const hgt = 7 + green * 15;
    const col = mix('#c5a35c', '#5fb257', green), col2 = mix('#b08d48', '#3f9447', green);
    for (let row = 0; row < 3; row++) {
      const yy = top + 8 + row * 7, sx = x + 6 - row * 4, ex = x + w + row * 4;
      for (let px = sx; px < ex; px += 15) {
        const sway = wx * (0.5 + row * 0.15) + Math.sin(t * 2.4 + px * 0.05) * 0.08;
        c.strokeStyle = row % 2 ? col : col2; c.lineWidth = 1.7;
        for (let b = -1; b <= 1; b++) {
          c.beginPath(); c.moveTo(px + b * 2, yy); c.quadraticCurveTo(px + b * 3 + sway * hgt * 0.4, yy - hgt * 0.6, px + b * 4 + sway * hgt, yy - hgt * (0.95 - Math.abs(b) * 0.15)); c.stroke();
        }
      }
    }
    // cò trắng khi xong
    if (f.done) {
      const k = clamp((f.doneT || 0) / 1, 0, 1);
      [[0.3, 0], [0.72, 1]].forEach((p, i) => {
        const cx = x + w * p[0], cy = top + 14 + i * 4, dy = (1 - ease(k)) * -60;
        c.save(); c.translate(cx, cy + dy); if (i) c.scale(-1, 1);
        c.strokeStyle = '#d8a640'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-1, 0); c.lineTo(-1, 9); c.moveTo(2, 0); c.lineTo(3, 9); c.stroke();
        c.fillStyle = '#fbfbf7'; c.beginPath(); c.ellipse(0, -3, 8, 4.6, -0.2, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(5, -5); c.quadraticCurveTo(9, -14, 8, -17); c.lineTo(10, -17); c.quadraticCurveTo(12, -12, 7, -3); c.fill();
        c.fillStyle = '#e7b54c'; c.beginPath(); c.moveTo(10, -17); c.lineTo(16, -16); c.lineTo(10, -15.6); c.fill();
        c.restore();
      });
    }
  }
  /* ô muối: nước biển xám xanh, gió thổi qua thì kết tinh thành đụn muối trắng */
  function drawSalt(c, G, o, t) {
    const x = o.x, w = o.w, top = GROUND - 1, d = 24, k = o.prog;
    c.fillStyle = 'rgba(60,40,20,.2)'; c.beginPath(); c.moveTo(x - 6, top + 3); c.lineTo(x + w + 6, top + 3); c.lineTo(x + w + 18, top + d + 3); c.lineTo(x - 18, top + d + 3); c.closePath(); c.fill();
    c.fillStyle = '#b89462'; c.beginPath(); c.moveTo(x - 6, top); c.lineTo(x + w + 6, top); c.lineTo(x + w + 18, top + d); c.lineTo(x - 18, top + d); c.closePath(); c.fill();
    // các ô nhỏ chia bằng bờ đất
    const g = c.createLinearGradient(0, top + 3, 0, top + d - 3);
    g.addColorStop(0, mix('#8fb3c2', '#eef2f0', ease(k))); g.addColorStop(1, mix('#a9c7cf', '#ffffff', ease(k)));
    c.fillStyle = g; c.beginPath(); c.moveTo(x, top + 4); c.lineTo(x + w, top + 4); c.lineTo(x + w + 10, top + d - 4); c.lineTo(x - 10, top + d - 4); c.closePath(); c.fill();
    c.strokeStyle = '#b89462'; c.lineWidth = 2;
    for (let i = 1; i < 4; i++) { const u = i / 4; c.beginPath(); c.moveTo(x + w * u, top + 4); c.lineTo(x - 10 + (w + 20) * u, top + d - 4); c.stroke(); }
    // gợn gió trên mặt nước
    if (o.wind > 70 && !o.done) {
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1;
      for (let i = 0; i < 5; i++) { const px = x + ((i * 53 + t * 90) % w), py = top + 8 + (i * 5) % 12; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 5, py - 2, px + 10, py); c.stroke(); }
    }
    // tinh thể lấp lánh
    if (k > 0.05) {
      c.fillStyle = 'rgba(255,255,255,.95)';
      for (let i = 0; i < 14 * k; i++) { const px = x + 6 + (i * 37 % (w - 12)), py = top + 8 + (i * 11 % 12), tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.3); c.globalAlpha = tw; c.fillRect(px - 1.3, py - 0.3, 2.6, 0.6); c.fillRect(px - 0.3, py - 1.3, 0.6, 2.6); }
      c.globalAlpha = 1;
    }
    // đụn muối
    const heaps = o.done ? 4 : Math.floor(k * 4.2);
    for (let i = 0; i < heaps; i++) {
      const hx = x + w * (0.16 + i * 0.23), hb = top + 14, hh = 13 + (i % 2) * 3;
      c.fillStyle = 'rgba(80,90,100,.22)'; c.beginPath(); c.ellipse(hx + 2, hb + 1, 13, 3, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(hx - 13, hb); c.quadraticCurveTo(hx - 4, hb - hh * 1.1, hx, hb - hh); c.quadraticCurveTo(hx + 4, hb - hh * 1.1, hx + 13, hb); c.closePath(); c.fill();
      c.fillStyle = '#dfe7ec'; c.beginPath(); c.moveTo(hx, hb - hh); c.quadraticCurveTo(hx + 4, hb - hh * 1.1, hx + 13, hb); c.lineTo(hx + 3, hb); c.closePath(); c.fill();
    }
    // mưa làm tan muối: nháy đỏ
    if (o.wet > 0 && !o.done) { c.fillStyle = 'rgba(220,60,40,' + (0.18 + 0.14 * Math.sin(t * 16)) * o.wet + ')'; c.fillRect(x - 10, top + 3, w + 20, d - 6); }
    // diêm dân cào muối
    farmer(c, x + w + 26, GROUND + 6, t, o.wet > 0.2 && !o.done);
  }
  /* thuyền buồm trên đầm phá, bến ở đầu bên trái */
  function drawBoat(c, G, b, t, bi) {
    const x0 = b.dock - 40, x1 = b.x1 + 46, wy = GROUND + 2;
    // mặt đầm
    c.fillStyle = 'rgba(40,60,70,.2)'; c.beginPath(); c.ellipse((x0 + x1) / 2, wy + 15, (x1 - x0) / 2 + 10, 18, 0, 0, TAU); c.fill();
    const g = c.createLinearGradient(0, wy - 4, 0, wy + 28); g.addColorStop(0, '#7cc2cf'); g.addColorStop(1, '#3f8fae');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, wy); c.quadraticCurveTo(x0 - 20, wy + 14, x0 + 10, wy + 26); c.lineTo(x1 - 10, wy + 26); c.quadraticCurveTo(x1 + 20, wy + 14, x1, wy); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1;
    for (let i = 0; i < 7; i++) { const px = x0 + 14 + ((i * 61 + t * 12) % (x1 - x0 - 30)), py = wy + 6 + (i * 7) % 16; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 6, py - 2, px + 12, py); c.stroke(); }
    // cọc đánh dấu bến + cầu tre
    const dk = b.dock;
    c.fillStyle = '#7a5a3c'; for (let i = 0; i < 3; i++) c.fillRect(dk - 44 + i * 18, wy - 10, 4, 30);
    c.fillStyle = '#a07e57'; c.fillRect(dk - 52, wy - 12, 58, 5);
    c.strokeStyle = 'rgba(60,40,20,.35)'; c.lineWidth = 1; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(dk - 50 + i * 8, wy - 12); c.lineTo(dk - 50 + i * 8, wy - 7); c.stroke(); }
    // người chờ trên bến
    kid(c, dk - 30, wy - 12, SHIRTS[(bi * 2 + 3) % SHIRTS.length], b.done ? 'cheer' : 'hold', t, null);
    if (!b.done) {
      c.setLineDash([4, 5]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(dk + 4, wy - 40); c.lineTo(dk + 4, wy + 22); c.stroke(); c.setLineDash([]);
    }
    // thuyền
    const bob = Math.sin(t * 2.2 + bi) * 1.6, x = b.x + 30, y = wy + 8 + bob;
    c.save(); c.translate(x, y); c.rotate(b.tilt * 0.5);
    c.fillStyle = 'rgba(20,40,50,.25)'; c.beginPath(); c.ellipse(0, 8, 34, 4, 0, 0, TAU); c.fill();
    // thân: mũi bên trái hướng về bến
    c.fillStyle = '#2f5f86'; c.beginPath(); c.moveTo(-36, -8); c.quadraticCurveTo(-22, 8, 0, 8); c.quadraticCurveTo(24, 8, 32, -6); c.lineTo(30, -10); c.lineTo(-34, -11); c.closePath(); c.fill();
    c.fillStyle = '#d9533a'; c.beginPath(); c.moveTo(-35, -9); c.lineTo(31, -8); c.lineTo(30, -11); c.lineTo(-34, -12); c.closePath(); c.fill();
    // mắt thuyền
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-24, -3, 4.2, 2.6, -0.1, 0, TAU); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(-25, -3, 1.5, 0, TAU); c.fill();
    // cột và buồm: buồm phồng theo hướng gió
    c.strokeStyle = '#6b4b35'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, -11); c.lineTo(0, -62); c.stroke();
    const bel = b.sail * 16;
    c.fillStyle = '#b5603a'; c.beginPath(); c.moveTo(1, -60); c.quadraticCurveTo(bel * 0.5 + 2, -40, 1, -15); c.lineTo(26 + bel * 0.3, -16); c.quadraticCurveTo(22 + bel, -38, 8, -58); c.closePath();
    c.fill();
    c.save(); c.scale(-1, 1);
    c.fillStyle = '#c87648'; c.beginPath(); c.moveTo(1, -56); c.quadraticCurveTo(2 - bel * 0.4, -38, 1, -16); c.lineTo(20 - bel * 0.4, -16); c.quadraticCurveTo(16 - bel * 0.8, -36, 6, -54); c.closePath(); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(80,40,20,.35)'; c.lineWidth = 1;
    for (let i = 1; i < 4; i++) { const yy = -58 + i * 11; c.beginPath(); c.moveTo(-14, yy + 1); c.lineTo(22 + bel * 0.7, yy); c.stroke(); }
    c.restore();
    // vệt nước sau đuôi khi chạy
    if (Math.abs(b.vx) > 8 && !b.done) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const px = x + 34 + i * 10; c.beginPath(); c.moveTo(px, y + 4 + i); c.lineTo(px + 10, y + 5 + i); c.stroke(); } }
  }
  function drawMat(c, G, m, t) {
    if (G.L.season === 1) return drawFishMat(c, G, m, t);
    if (G.L.season === 3) return drawCornMat(c, G, m, t);
    const x = m.x, w = m.w, top = GROUND + 1;
    c.fillStyle = 'rgba(60,40,20,.2)'; c.fillRect(x - 4, top + 3, w + 8, 22);
    c.fillStyle = '#c96c4f'; c.fillRect(x - 4, top, w + 8, 22);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1;
    for (let gx = x; gx < x + w; gx += 16) { c.beginPath(); c.moveTo(gx, top); c.lineTo(gx - 4, top + 22); c.stroke(); }
    // thóc vàng
    c.fillStyle = '#f0c34e'; c.beginPath(); c.moveTo(x + 4, top + 4); c.lineTo(x + w - 4, top + 4); c.lineTo(x + w - 1, top + 18); c.lineTo(x + 1, top + 18); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(180,120,30,.45)';
    for (let gx = x + 10; gx < x + w - 6; gx += 9) { c.beginPath(); c.moveTo(gx, top + 6); c.quadraticCurveTo(gx + 4, top + 11, gx, top + 16); c.stroke(); }
    const warn = !m.covered && m.exp > 0;
    if (warn) { c.fillStyle = 'rgba(220,60,40,' + (0.25 + 0.2 * Math.sin(t * 16)) + ')'; c.fillRect(x - 4, top, w + 8, 22); }
    if (m.cover > 0) {
      const cw = (w + 12) * ease(m.cover);
      c.fillStyle = '#3d7fb8'; c.beginPath(); c.moveTo(x - 6, top + 2); c.quadraticCurveTo(x - 6 + cw / 2, top - 8, x - 6 + cw, top + 2); c.lineTo(x - 6 + cw, top + 20); c.lineTo(x - 6, top + 20); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(x - 4, top + 6); c.lineTo(x - 6 + cw, top + 6); c.stroke();
    }
    farmer(c, x + w + 22, GROUND + 6, t, warn);
  }
  /* mùa hạ: nong tre phơi cá thay cho sân phơi thóc */
  function drawFishMat(c, G, m, t) {
    const x = m.x, w = m.w, top = GROUND + 1, n = Math.max(2, Math.round(w / 56)), rr = w / n / 2 - 2;
    for (let i = 0; i < n; i++) {
      const cx = x + rr + 2 + i * (rr * 2 + 4), cy = top + 10;
      c.fillStyle = 'rgba(60,40,20,.22)'; c.beginPath(); c.ellipse(cx + 2, cy + 4, rr, 8, 0, 0, TAU); c.fill();
      c.fillStyle = '#c9a463'; c.beginPath(); c.ellipse(cx, cy, rr, 8, 0, 0, TAU); c.fill();
      c.strokeStyle = '#9b7a43'; c.lineWidth = 1.6; c.stroke();
      c.strokeStyle = 'rgba(120,90,40,.35)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(cx, cy, rr * 0.65, 5, 0, 0, TAU); c.stroke();
      for (let f = 0; f < 4; f++) {
        const fx = cx - rr * 0.6 + f * rr * 0.4, fy = cy - 2 + (f % 2) * 3;
        c.fillStyle = f % 2 ? '#c9ccd0' : '#e2e4e6'; c.beginPath(); c.ellipse(fx, fy, 6, 2.1, 0.2, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(fx + 5, fy); c.lineTo(fx + 9, fy - 2); c.lineTo(fx + 9, fy + 2.5); c.closePath(); c.fill();
      }
    }
    const warn = !m.covered && m.exp > 0;
    if (warn) { c.fillStyle = 'rgba(220,60,40,' + (0.25 + 0.2 * Math.sin(t * 16)) + ')'; c.fillRect(x - 4, top, w + 8, 20); }
    if (m.cover > 0) {
      const cw = (w + 12) * ease(m.cover);
      c.fillStyle = '#3d7fb8'; c.beginPath(); c.moveTo(x - 6, top + 2); c.quadraticCurveTo(x - 6 + cw / 2, top - 8, x - 6 + cw, top + 2); c.lineTo(x - 6 + cw, top + 20); c.lineTo(x - 6, top + 20); c.closePath(); c.fill();
    }
    farmer(c, x + w + 22, GROUND + 6, t, warn);
  }
  function drawKite(c, G, k, t, ki) {
    const shirt = SHIRTS[(ki * 2 + 1) % SHIRTS.length];
    const pose = k.state === 'done' ? 'cheer' : k.state === 'broken' ? 'sad' : 'hold';
    const hand = [k.ax + 4, k.ay + 10];
    // dây
    if (k.state !== 'broken') {
      c.strokeStyle = 'rgba(70,50,40,.6)'; c.lineWidth = 0.9;
      const mx = (k.ax + k.kx) / 2, my = (k.ay + k.ky) / 2 + Math.min(40, Math.hypot(k.kx - k.ax, k.ky - k.ay) * 0.12);
      c.beginPath(); c.moveTo(hand[0], hand[1]); c.quadraticCurveTo(mx, my, k.kx, k.ky); c.stroke();
    }
    kid(c, k.kidX, GROUND + 6, shirt, pose, t, pose === 'hold' ? hand : null);
    // đuôi diều đi theo gió
    windAt(G, k.kx, k.ky);
    const tail = k.tail;
    if (!tail.length) for (let i = 0; i < 9; i++) tail.push([k.kx, k.ky]);
    tail[0][0] = k.kx; tail[0][1] = k.ky + 10;
    for (let i = 1; i < tail.length; i++) {
      const p = tail[i], q = tail[i - 1];
      p[0] += (q[0] - tmp.x * 0.04 - p[0]) * 0.35; p[1] += (q[1] + 7 - p[1]) * 0.35 + Math.sin(t * 7 + i) * 0.4;
      const dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1; if (d > 8) { p[0] = q[0] + dx / d * 8; p[1] = q[1] + dy / d * 8; }
    }
    c.strokeStyle = '#e8483d'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(tail[0][0], tail[0][1]); for (let i = 1; i < tail.length; i++) c.lineTo(tail[i][0], tail[i][1]); c.stroke();
    for (let i = 2; i < tail.length; i += 2) { c.fillStyle = i % 4 ? '#ffd166' : '#e8483d'; c.save(); c.translate(tail[i][0], tail[i][1]); c.rotate(t * 3 + i); c.fillRect(-3, -1.5, 6, 3); c.restore(); }
    // thân diều
    c.save(); c.translate(k.kx, k.ky); c.rotate(k.state === 'broken' ? k.spin : k.ang);
    const pal = [['#e8483d', '#ffd166'], ['#3f7fbf', '#f7f1e3'], ['#6aa84f', '#ffd166']][ki % 3];
    c.fillStyle = 'rgba(40,30,20,.22)'; c.beginPath(); c.moveTo(1, -16); c.lineTo(15, 2); c.lineTo(1, 22); c.lineTo(-13, 2); c.closePath(); c.fill();
    c.fillStyle = pal[0]; c.beginPath(); c.moveTo(0, -18); c.lineTo(14, 0); c.lineTo(0, 20); c.lineTo(-14, 0); c.closePath(); c.fill();
    c.fillStyle = pal[1]; c.beginPath(); c.moveTo(0, -18); c.lineTo(14, 0); c.lineTo(0, 0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 20); c.lineTo(-14, 0); c.lineTo(0, 0); c.closePath(); c.fill();
    c.strokeStyle = '#6b4b35'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 20); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke();
    c.restore();
    // vòng tiến độ diều trên cao
    if (k.state === 'fly' && k.aloft > 0) {
      c.strokeStyle = 'rgba(255,209,102,.9)'; c.lineWidth = 2.5; c.lineCap = 'round';
      c.beginPath(); c.arc(k.kx, k.ky, 26, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k.aloft / 4, 0, 1)); c.stroke();
    }
    // vạch độ cao cần đạt
    if (k.state !== 'done' && k.state !== 'broken') {
      const yy = k.ay - GM.KITE_UP;
      c.setLineDash([4, 6]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(k.kidX - 70, yy); c.lineTo(k.kidX + 190, yy); c.stroke(); c.setLineDash([]);
    }
  }
  function drawDand(c, G, p, t) {
    c.save(); c.translate(p.x, GROUND + 4); c.scale(1.45, 1.45); c.translate(-p.x, -(GROUND + 4));
    const sw = p.sway * 10 + Math.sin(t * 2 + p.x) * 1.5;
    const hx = p.x + sw, hy = GROUND - 50;
    c.strokeStyle = '#5b8d3e'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(p.x, GROUND + 4); c.quadraticCurveTo(p.x, GROUND - 26, hx, hy); c.stroke();
    // lá răng cưa
    c.fillStyle = '#5f9a42';
    [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(p.x, GROUND + 4); c.quadraticCurveTo(p.x + sd * 18, GROUND - 6, p.x + sd * 26, GROUND - 12); c.quadraticCurveTo(p.x + sd * 12, GROUND - 2, p.x, GROUND + 4); c.fill(); });
    const n = p.seeds;
    if (n > 0) {
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 0.9;
      for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + 0.3; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(a) * 13, hy + Math.sin(a) * 13); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(hx, hy, 13 * (0.5 + n / 24), 0, TAU); c.fill();
    } else {
      const g = clamp(p.regrow / 6, 0, 1);
      c.fillStyle = mix('#7a9a4a', '#f4c430', g); c.beginPath(); c.arc(hx, hy, 3 + g * 5, 0, TAU); c.fill();
    }
    c.fillStyle = '#7a9a4a'; c.beginPath(); c.arc(hx, hy, 2.6, 0, TAU); c.fill();
    c.restore();
  }
  function seed(c, s) {
    c.save(); c.translate(s.x, s.y); c.rotate(Math.sin(s.rot) * 0.4); c.scale(1.6, 1.6);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(0, -1, 7, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 7); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); } c.stroke();
    c.fillStyle = '#8a6a40'; c.fillRect(-0.8, 6, 1.6, 3);
    c.restore();
  }
  const FLW = [['#f5a623', '#e2711d'], ['#e86f8e', '#c94f74'], ['#f7f1e3', '#f2c94c']];
  function drawBed(c, G, b, t) {
    const x = b.x, w = b.w, top = GROUND;
    c.fillStyle = 'rgba(40,25,15,.22)'; c.beginPath(); c.ellipse(x + w / 2, top + 7, w / 2 + 6, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#7a5236'; c.beginPath(); c.ellipse(x + w / 2, top + 4, w / 2, 8, 0, Math.PI, TAU); c.fill(); c.fillRect(x, top + 3, w, 6);
    c.fillStyle = '#9b6b45'; for (let i = 0; i < w / 14; i++) { c.beginPath(); c.arc(x + 7 + i * 14, top + 8, 3.2, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([3, 4]); c.lineWidth = 1;
    if (b.n < b.need) { c.beginPath(); c.ellipse(x + w / 2, top - 1, w / 2 + 3, 10, 0, Math.PI, TAU); c.stroke(); }
    c.setLineDash([]);
    b.flowers.forEach(f => {
      const g = outBack(f.t / 0.9), h = 26 * clamp(f.t / 0.6, 0, 1);
      windAt(G, f.x, GROUND - 20);
      const sw = clamp(tmp.x / 300, -1, 1) * 5;
      c.strokeStyle = '#4f8a3c'; c.lineWidth = 2; c.beginPath(); c.moveTo(f.x, top + 2); c.quadraticCurveTo(f.x, top - h * 0.5, f.x + sw, top - h); c.stroke();
      c.fillStyle = '#5f9a42'; c.beginPath(); c.ellipse(f.x - 5, top - h * 0.4, 6, 2.6, 0.5, 0, TAU); c.fill();
      if (f.t > 0.45) {
        const s = g * 1, col = FLW[f.hue % 3];
        c.save(); c.translate(f.x + sw, top - h); c.scale(s, s); c.rotate(t * 0.3);
        c.fillStyle = col[0]; for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(Math.cos(i / 8 * TAU) * 6, Math.sin(i / 8 * TAU) * 6, 5, 2.6, i / 8 * TAU, 0, TAU); c.fill(); }
        c.fillStyle = col[1]; c.beginPath(); c.arc(0, 0, 3.6, 0, TAU); c.fill();
        c.restore();
      }
    });
  }
  // màu mái theo mùa: [lành, sắp hỏng, mảnh bong]
  const ROOFC = [['#b5523b', '#e2563a', '#8e3d2c'], ['#b08a4e', '#d0a35a', '#7d5f33'], ['#a8894a', '#c9a75e', '#7a5f30'], ['#5f5a58', '#86807a', '#46413f']];
  function drawRoof(c, G, o, t) {
    const x = o.x, w = o.w, base = GROUND + 4, top = base - 58;
    // gian hàng chợ
    c.fillStyle = '#7a5a3c'; [-1, 1].forEach(sd => c.fillRect(x + sd * (w / 2 - 12) - 3, top, 6, 58));
    c.fillStyle = '#8f6b47'; c.fillRect(x - w / 2 + 10, base - 22, w - 20, 8);
    // hàng hóa
    const goods = [['#f2b84b', '#e0654b', '#6aa84f', '#f7f1e3'], ['#c9ccd0', '#8fb3c2', '#e2e4e6', '#c9a463'], ['#f2c94c', '#7fb069', '#e2711d', '#f7f1e3'], ['#d8382f', '#f2c94c', '#6aa84f', '#ffffff']][G.L.season] || ['#f2b84b', '#e0654b', '#6aa84f', '#f7f1e3'];
    for (let i = 0; i < 6; i++) { c.fillStyle = goods[i % 4]; c.beginPath(); c.arc(x - w / 2 + 22 + i * (w - 44) / 5, base - 26, 6, Math.PI, TAU); c.fill(); }
    if (o.gone) return;
    const sh = o.shake * (Math.sin(t * 40) * 2.5), lift = o.dmg * 6;
    c.save(); c.translate(x + sh, top - lift); c.rotate(o.shake * Math.sin(t * 23) * 0.04 + o.dmg * 0.05);
    c.fillStyle = 'rgba(40,25,15,.25)'; c.beginPath(); c.moveTo(-w / 2 - 14, 4); c.lineTo(w / 2 + 14, 4); c.lineTo(w / 2 - 10, -26); c.lineTo(-w / 2 + 10, -26); c.closePath(); c.fill();
    const RC = ROOFC[G.L.season] || ROOFC[0];
    c.fillStyle = mix(RC[0], RC[1], o.dmg); c.beginPath(); c.moveTo(-w / 2 - 14, 0); c.lineTo(w / 2 + 14, 0); c.lineTo(w / 2 - 10, -30); c.lineTo(-w / 2 + 10, -30); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1;
    for (let i = -w / 2; i < w / 2; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i * 0.85, -30); c.stroke(); }
    // ngói bong
    if (o.dmg > 0.3) { c.fillStyle = RC[2]; for (let i = 0; i < o.dmg * 6; i++) c.fillRect(-w / 2 + 10 + i * 19, -18 + (i % 2) * 8, 8, 5); }
    c.restore();
    // vạch sức chịu
    if (o.dmg > 0.02) {
      c.fillStyle = 'rgba(20,10,10,.5)'; c.fillRect(x - 30, top - 48, 60, 6);
      c.fillStyle = o.dmg > 0.66 ? '#ff5b4a' : '#ffd166'; c.fillRect(x - 30, top - 48, 60 * (1 - o.dmg), 6);
    }
  }

  // ================= VẬT CHƠI MÙA THU / MÙA ĐÔNG =================
  /* rê thóc: chị nông dân giơ nong cao đổ thóc; gió vừa thì trấu bay, gió mạnh thì bay cả thóc */
  function drawWinnow(c, G, o, t) {
    const bx = o.x + 30, top = GROUND + 1;
    windAt(G, bx, GROUND - 48);
    const wx = clamp(tmp.x, -320, 320);
    // chiếu hứng thóc dưới đất, đống thóc sạch lớn dần
    c.fillStyle = 'rgba(60,40,20,.2)'; c.beginPath(); c.ellipse(bx + 2, top + 9, 44, 7, 0, 0, TAU); c.fill();
    c.fillStyle = '#c9a463'; c.beginPath(); c.ellipse(bx, top + 6, 42, 7, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(120,90,40,.4)'; c.lineWidth = 0.8; for (let i = -36; i <= 36; i += 8) { c.beginPath(); c.moveTo(bx + i, top + 1); c.lineTo(bx + i * 0.9, top + 11); c.stroke(); }
    const pile = o.done ? 1 : o.prog;
    if (pile > 0.02) { c.fillStyle = '#f0c34e'; c.beginPath(); c.moveTo(bx - 30 * pile - 6, top + 6); c.quadraticCurveTo(bx, top + 6 - 22 * pile, bx + 30 * pile + 6, top + 6); c.closePath(); c.fill(); c.fillStyle = 'rgba(180,120,30,.4)'; c.beginPath(); c.moveTo(bx, top + 6 - 15 * pile); c.quadraticCurveTo(bx + 12 * pile, top + 4 - 12 * pile, bx + 30 * pile + 6, top + 6); c.lineTo(bx + 4, top + 6); c.closePath(); c.fill(); }
    // người rê thóc
    const px = bx - 34, py = GROUND + 6;
    farmer(c, px, py, t, o.wet > 0.2 || o.over > 0.3);
    // tay giơ nong
    const shake = o.done ? 0 : Math.sin(t * 9) * 2;
    c.strokeStyle = '#e9bf94'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(px + 6, py - 36); c.lineTo(bx - 14, GROUND - 72 + shake); c.moveTo(px - 4, py - 36); c.lineTo(bx - 20, GROUND - 76 + shake); c.stroke();
    c.save(); c.translate(bx, GROUND - 74 + shake); c.rotate(0.32);
    c.fillStyle = '#b08a4e'; c.beginPath(); c.ellipse(0, 0, 22, 6, 0, 0, TAU); c.fill();
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#f0c34e'; c.beginPath(); c.ellipse(-2, -2, 15, 3, 0, Math.PI, TAU); c.fill();
    c.restore();
    if (o.done) return;
    // dòng thóc rơi và trấu bay theo gió
    const pour = o.wet > 0.3 ? 0.3 : 1;
    for (let i = 0; i < 18 * pour; i++) {
      const k = (t * 1.5 + i * 0.137) % 1, sx = bx + 14 + (i % 3) * 3, sy = GROUND - 68;
      const yy = sy + k * 62;
      const grainOff = wx * (o.over > 0.3 ? 0.22 : 0.025) * k * k * 2;
      c.fillStyle = '#f0c34e'; c.fillRect(sx + grainOff - 1, yy, 2, 2.6);
      if (o.wind > 40) { // trấu nhẹ bay xa theo gió
        const ck = (t * 1.1 + i * 0.29) % 1, cx = sx + wx * 0.38 * ck + Math.sin(t * 6 + i) * 3, cy = sy + ck * 30 - Math.abs(wx) * 0.04 * ck;
        c.globalAlpha = 1 - ck; c.fillStyle = '#c8a878'; c.fillRect(cx - 1.5, cy, 3, 1.6); c.globalAlpha = 1;
      }
    }
    if (o.over > 0.2) { c.fillStyle = 'rgba(220,60,40,' + (0.2 + 0.15 * Math.sin(t * 16)) * o.over + ')'; c.beginPath(); c.ellipse(bx, top + 6, 46, 9, 0, 0, TAU); c.fill(); }
  }
  /* đèn trời: vòng trăng nét đứt trên cao; đèn giấy có ngọn lửa, tắt thì xám và rơi */
  function drawSky(c, G, o, t) {
    if (o.state !== 'done') {
      c.save(); c.setLineDash([5, 6]); c.lineDashOffset = -t * 12;
      c.strokeStyle = 'rgba(255,224,140,.85)'; c.lineWidth = 2.2; c.beginPath(); c.arc(o.rx, o.ry, o.rr, 0, TAU); c.stroke();
      c.restore();
      c.fillStyle = 'rgba(255,236,170,.22)'; c.beginPath(); c.arc(o.rx, o.ry, o.rr - 3, 0, TAU); c.fill();
      // trăng khuyết nhỏ giữa vòng
      c.fillStyle = 'rgba(255,244,200,.9)'; c.beginPath(); c.arc(o.rx, o.ry, 9, 0, TAU); c.fill();
      c.fillStyle = 'rgba(60,50,90,.55)'; c.beginPath(); c.arc(o.rx + 4, o.ry - 3, 8, 0, TAU); c.fill();
    }
    // bạn nhỏ chờ thả đèn
    kid(c, o.x0 - 24, GROUND + 6, SHIRTS[(Math.round(o.x0) >> 4) % SHIRTS.length], o.state === 'done' ? 'cheer' : o.state === 'out' ? 'sad' : 'hold', t, null);
    let x = o.x, y = o.y;
    if (o.state === 'wait') { x = o.x0; y = GROUND - 30 - Math.max(0, Math.sin(t * 3)) * 2; }
    const dim = o.state === 'out' ? clamp(1 - o.outT / 1.8, 0, 1) : 1;
    c.globalAlpha = dim;
    const lit = o.state === 'fly' || o.state === 'done' || (o.state === 'wait' && o.cool < 0.8);
    if (lit) { const gg = c.createRadialGradient(x, y, 2, x, y, 40); gg.addColorStop(0, 'rgba(255,200,110,.7)'); gg.addColorStop(1, 'rgba(255,160,70,0)'); c.fillStyle = gg; c.beginPath(); c.arc(x, y, 40, 0, TAU); c.fill(); }
    c.save(); c.translate(x, y); c.rotate(clamp(o.vx / 300, -0.25, 0.25));
    c.fillStyle = 'rgba(40,20,10,.2)'; c.beginPath(); c.moveTo(-11, -14); c.lineTo(11, -14); c.lineTo(9, 13); c.lineTo(-9, 13); c.closePath(); c.fill();
    c.fillStyle = lit ? '#fff0c2' : '#b9b1a6'; c.beginPath(); c.moveTo(-12, -16); c.quadraticCurveTo(0, -22, 12, -16); c.lineTo(9, 12); c.lineTo(-9, 12); c.closePath(); c.fill();
    c.fillStyle = lit ? 'rgba(255,170,60,.55)' : 'rgba(120,110,100,.4)'; c.beginPath(); c.moveTo(-4, -18); c.lineTo(4, -18); c.lineTo(3, 12); c.lineTo(-3, 12); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(150,90,40,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, 12); c.lineTo(9, 12); c.stroke();
    if (lit) { const f = 1 + Math.sin(t * 22) * 0.2; c.fillStyle = '#ffb347'; c.beginPath(); c.ellipse(0, 15, 2.4 * f, 4 * f, 0, 0, TAU); c.fill(); c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(0, 16, 1.1, 2, 0, 0, TAU); c.fill(); }
    c.restore();
    c.globalAlpha = 1;
  }
  /* sương mù trên lối đi: người đi chợ, đi học đứng chờ sương tan */
  function drawFogGround(c, G, o, t) {
    if (!o.done) { c.setLineDash([3, 5]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(o.x, GROUND + 14); c.lineTo(o.x + o.w, GROUND + 14); c.stroke(); c.setLineDash([]); }
    const worry = !o.done;
    kid(c, o.x + o.w + 18, GROUND + 6, SHIRTS[(Math.round(o.x) >> 5) % SHIRTS.length], o.done ? 'cheer' : 'hold', t, null);
    farmer(c, o.x + o.w + 44, GROUND + 6, t, worry && o.inZ > o.n * 0.6);
  }
  function drawFog(c, G, o, t) {
    o.puffs.forEach(p => {
      const a = p.gone > 0 ? clamp(1 - p.gone / 1.2, 0, 1) : 1;
      if (a <= 0) return;
      const r = p.r * (1 + (p.gone > 0 ? p.gone * 0.6 : 0)) + Math.sin(t * 0.9 + p.ph) * 2;
      const gg = c.createRadialGradient(p.x, p.y, r * 0.15, p.x, p.y, r);
      gg.addColorStop(0, 'rgba(242,245,248,' + 0.82 * a + ')'); gg.addColorStop(0.6, 'rgba(236,240,245,' + 0.5 * a + ')'); gg.addColorStop(1, 'rgba(232,236,242,0)');
      c.fillStyle = gg; c.beginPath(); c.ellipse(p.x, p.y, r * 1.35, r, 0, 0, TAU); c.fill();
    });
  }
  /* ném còn: người ném bên trái, cây nêu có vòng còn trên ngọn */
  function drawCon(c, G, o, t) {
    const pole = '#8a6a44';
    c.strokeStyle = 'rgba(40,25,15,.25)'; c.lineWidth = 6; c.beginPath(); c.moveTo(o.px + 2, GROUND + 6); c.lineTo(o.px + 2, o.py + o.rr + 2); c.stroke();
    c.strokeStyle = pole; c.lineWidth = 5; c.beginPath(); c.moveTo(o.px, GROUND + 6); c.lineTo(o.px, o.py + o.rr); c.stroke();
    c.strokeStyle = 'rgba(60,40,20,.35)'; c.lineWidth = 1; for (let k = GROUND - 10; k > o.py + o.rr; k -= 28) { c.beginPath(); c.moveTo(o.px - 3, k); c.lineTo(o.px + 3, k); c.stroke(); }
    // dải vải trang trí
    ['#d8382f', '#f2c94c', '#3f7fbf'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(o.px, o.py + o.rr + 4); c.quadraticCurveTo(o.px + 8 + i * 4, o.py + o.rr + 20 + Math.sin(t * 3 + i) * 3, o.px + 4 + i * 6, o.py + o.rr + 40); c.stroke(); });
    // vòng còn
    const fl = o.flash > 0 ? o.flash / 0.7 : 0;
    if (fl) { const gg = c.createRadialGradient(o.px, o.py, 4, o.px, o.py, 50); gg.addColorStop(0, 'rgba(255,214,120,' + 0.7 * fl + ')'); gg.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = gg; c.beginPath(); c.arc(o.px, o.py, 50, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(40,25,15,.3)'; c.lineWidth = 6; c.beginPath(); c.arc(o.px + 1.5, o.py + 2, o.rr, 0, TAU); c.stroke();
    c.strokeStyle = o.done ? '#ffcf5a' : '#d8382f'; c.lineWidth = 5; c.beginPath(); c.arc(o.px, o.py, o.rr, 0, TAU); c.stroke();
    c.strokeStyle = '#ffd166'; c.lineWidth = 1.4; c.beginPath(); c.arc(o.px, o.py, o.rr - 2.5, 0, TAU); c.stroke();
    // số lần trúng
    for (let i = 0; i < o.need; i++) { c.fillStyle = i < o.hits ? '#6fe08f' : 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(o.px - 6 + i * 12, o.py - o.rr - 10, 3.6, 0, TAU); c.fill(); }
    // người ném
    const pose = o.done ? 'cheer' : 'hold';
    const arm = o.throwT > 0 ? [o.x + 16, GROUND - 58] : [o.x + 10, GROUND - 30];
    kid(c, o.x, GROUND + 6, '#7a3f8c', pose, t, pose === 'hold' ? arm : null);
    // quả còn: túi vải nhỏ có tua màu
    o.balls.forEach(b => {
      const sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
      ['#d8382f', '#f2c94c', '#6aa84f'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 1.8; c.beginPath(); c.moveTo(b.x, b.y); c.quadraticCurveTo(b.x - ux * 10 + (i - 1) * 3, b.y - uy * 10 + (i - 1) * 3, b.x - ux * 20 + (i - 1) * 5 + Math.sin(t * 12 + i) * 2, b.y - uy * 20 + (i - 1) * 5); c.stroke(); });
      c.save(); c.translate(b.x, b.y); c.rotate(b.rot);
      c.fillStyle = '#e8483d'; c.beginPath(); c.arc(0, 0, 5.4, 0, TAU); c.fill();
      c.fillStyle = '#ffd166'; c.fillRect(-5.4, -1.2, 10.8, 2.4); c.fillRect(-1.2, -5.4, 2.4, 10.8);
      c.restore();
    });
  }
  /* mùa đông: nong tre phơi ngô hạt */
  function drawCornMat(c, G, m, t) {
    const x = m.x, w = m.w, top = GROUND + 1, n = Math.max(2, Math.round(w / 56)), rr = w / n / 2 - 2;
    for (let i = 0; i < n; i++) {
      const cx = x + rr + 2 + i * (rr * 2 + 4), cy = top + 10;
      c.fillStyle = 'rgba(60,40,20,.22)'; c.beginPath(); c.ellipse(cx + 2, cy + 4, rr, 8, 0, 0, TAU); c.fill();
      c.fillStyle = '#b08a4e'; c.beginPath(); c.ellipse(cx, cy, rr, 8, 0, 0, TAU); c.fill();
      c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#f2c94c'; c.beginPath(); c.ellipse(cx, cy - 1, rr * 0.8, 5.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#e8a83a'; for (let k = 0; k < 12; k++) { const a = k * 2.4, d = (k % 4) / 4 * rr * 0.7; c.fillRect(cx + Math.cos(a) * d - 1, cy - 1 + Math.sin(a) * d * 0.3 - 1, 2, 2); }
    }
    const warn = !m.covered && m.exp > 0;
    if (warn) { c.fillStyle = 'rgba(220,60,40,' + (0.25 + 0.2 * Math.sin(t * 16)) + ')'; c.fillRect(x - 4, top, w + 8, 20); }
    if (m.cover > 0) {
      const cw = (w + 12) * ease(m.cover);
      c.fillStyle = '#3d7fb8'; c.beginPath(); c.moveTo(x - 6, top + 2); c.quadraticCurveTo(x - 6 + cw / 2, top - 8, x - 6 + cw, top + 2); c.lineTo(x - 6 + cw, top + 20); c.lineTo(x - 6, top + 20); c.closePath(); c.fill();
    }
    farmer(c, x + w + 22, GROUND + 6, t, warn);
  }

  function drawCloud(c, G, cl, t) {
    const s = cloudSprite(cl.size, cl.dark, cl.seed | 0);
    const b = cl.bump > 0 ? 1 + Math.sin(cl.bump * Math.PI) * 0.12 : 1;
    const fa = cl.fade > 0 ? 1 - cl.fade / 2.5 : 1;
    const wob = Math.sin(t * 0.8 + cl.seed) * 1.5;
    c.globalAlpha = fa * (cl.age < 0.8 ? cl.age / 0.8 : 1);
    c.drawImage(s.cv, cl.x - s.w / 2 * b, cl.y - s.oy * b + wob, s.w * b, s.h * b);
    c.globalAlpha = 1;
    if (cl.size >= 3 && cl.fade === 0 && !cl.dark) { // vạch nước còn lại
      const R = GM.cloudR(cl), k = clamp(cl.water / 7, 0, 1);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(cl.x - R * 0.6, cl.y + R * 0.5, R * 1.2, 3);
      c.fillStyle = '#7cc4f0'; c.fillRect(cl.x - R * 0.6, cl.y + R * 0.5, R * 1.2 * k, 3);
    }
  }

  // ================= HẠT & HIỆU ỨNG =================
  function spawnTrail(x, y, life, w, col) {
    if (A.trails.length > 140) return;
    A.trails.push({ x, y, pts: [[x, y]], life, max: life, w: w || 1, col: col || null, ph: Math.random() * TAU, amp: 10 + Math.random() * 16 });
  }
  function emitStroke(G, x0, y0, x1, y1, mag) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.min(4, Math.ceil(d / 26));
    for (let i = 0; i < n; i++) { const k = (i + Math.random()) / n; spawnTrail(x0 + (x1 - x0) * k + (Math.random() - 0.5) * 50, y0 + (y1 - y0) * k + (Math.random() - 0.5) * 50, 0.9 + Math.random() * 0.5, 0.8 + mag / 400); }
  }
  function burst(x, y, n, cols, sp, life, kind) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.8); A.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.3, life: life * (0.7 + Math.random() * 0.6), max: life, c: cols[i % cols.length], r: 2 + Math.random() * 3, a: Math.random() * TAU, kind: kind || 'dot' }); }
  }
  function event(G, e) {
    if (e.type === 'merge') { A.rings.push({ x: e.x, y: e.y, r: 20, t: 0, max: 0.5, c: '255,255,255' }); burst(e.x, e.y, 10, ['#ffffff', '#e8f1fb'], 90, 0.6); }
    else if (e.type === 'wish') { A.rings.push({ x: e.x, y: lanternY(G, e.x), r: 16, t: 0, max: 0.9, c: '255,209,102' }); burst(e.x, lanternY(G, e.x), 26, ['#ffd166', '#ff8a5b', '#f7a8b8', '#fff3c4'], 160, 1.3, 'paper'); }
    else if (e.type === 'snap') { burst(e.x, e.y, 8, ['#e8483d', '#ffd166'], 80, 0.8, 'paper'); }
    else if (e.type === 'flower') { burst(e.x, e.y - 20, 12, ['#f7a8b8', '#ffd166', '#ffffff'], 70, 0.8, 'paper'); }
    else if (e.type === 'roof') { const RC = ROOFC[G.L.season] || ROOFC[0]; burst(e.x, GROUND - 80, 30, [RC[0], RC[2], RC[1]], 260, 1.6, 'tile'); }
    else if (e.type === 'grainLost') { burst(e.x, GROUND - 40, 14, ['#f0c34e', '#e2b13a', '#c8a878'], 120, 0.8); }
    else if (e.type === 'skyOut') { burst(e.x, e.y, e.why === 'lost' ? 4 : 10, e.why === 'rain' ? ['#cfe8f7', '#9aa3ad'] : ['#ffb347', '#9aa3ad'], 60, 0.7); }
    else if (e.type === 'fogGone') { A.rings.push({ x: e.x, y: e.y, r: 14, t: 0, max: 0.5, c: '240,244,248' }); }
    else if (e.type === 'conHit') { A.rings.push({ x: e.x, y: e.y, r: 18, t: 0, max: 0.6, c: '255,209,102' }); burst(e.x, e.y, 16, ['#ffd166', '#e8483d', '#6aa84f', '#fff3c4'], 120, 1, 'paper'); }
    else if (e.type === 'saltWet') { burst(e.x, GROUND - 6, 10, ['#7cc4f0', '#ffffff'], 70, 0.6); }
    else if (e.type === 'wet') { burst(e.x, GROUND - 4, 14, ['#7cc4f0', '#cfe8f7'], 90, 0.7); }
    else if (e.type === 'thunder') { if (!A.reduce) A.bolts.push({ x: e.x, t: 0, seed: Math.random() * 1000 }); }
    else if (e.type === 'vortex') { A.rings.push({ x: e.x, y: e.y, r: 30, t: 0, max: 0.6, c: '255,255,255' }); }
    else if (e.type === 'spent') { burst(e.x, e.y, 8, ['#ffffff'], 40, 1); }
  }
  function lanternY(G, x) { return G.storm ? GROUND - 150 : 290; }

  function updateFx(G, dt) {
    A.time += dt;
    const F = G.field;
    // dải lụa gió tự sinh ở chỗ gió mạnh
    for (let i = 0; i < 5; i++) {
      const x = G.cam + Math.random() * A.W, y = 40 + Math.random() * (GROUND - 40);
      F.sample(x, y, tmp); const m = Math.hypot(tmp.x, tmp.y);
      if (m > 75 && Math.random() < (m - 60) / 300) spawnTrail(x, y, 0.8 + Math.random() * 0.6, 0.6 + m / 500);
    }
    G.jets.forEach(j => { if (j.warn <= 0 && Math.random() < 0.7) spawnTrail(j.x + (Math.random() - 0.5) * 40, j.y + (Math.random() - 0.5) * j.r * 1.6, 0.45 + Math.random() * 0.35, 1.2, j.nat ? null : '70,78,96'); });
    for (let i = A.trails.length - 1; i >= 0; i--) {
      const tr = A.trails[i]; tr.life -= dt;
      if (tr.life <= 0) { A.trails.splice(i, 1); continue; }
      F.sample(tr.x, tr.y, tmp);
      tr.x += tmp.x * dt; tr.y += tmp.y * dt;
      // dải lụa uốn lượn vuông góc với hướng gió
      const m = Math.hypot(tmp.x, tmp.y) || 1, wob = Math.sin((tr.max - tr.life) * 9 + tr.ph) * tr.amp * 0.18;
      tr.pts.push([tr.x - tmp.y / m * wob, tr.y + tmp.x / m * wob]); if (tr.pts.length > 14) tr.pts.shift();
    }
    // cánh hoa / lá
    A.petals.forEach((p, i) => {
      F.sample(p.x, p.y, tmp);
      p.vx += (tmp.x - p.vx) * Math.min(1, dt * 2.2); p.vy += (tmp.y - p.vy) * Math.min(1, dt * 2.2) + 14 * dt;
      p.x += (p.vx + Math.sin(A.time * 1.7 + p.f) * 12) * dt; p.y += p.vy * dt;
      p.a += dt * (1.5 + Math.abs(p.vx) * 0.02); p.f += dt * 3;
      if (p.y > GROUND + 30 || p.x < G.cam - 80 || p.x > G.cam + A.W + 80 || p.y < -60) Object.assign(p, newPetal(G, Math.random, false), { x: tmp.x < 0 ? G.cam + A.W + 20 : G.cam - 20 - Math.random() * 40, y: Math.random() * GROUND * 0.8 });
    });
    // khói bếp
    if (A.scene && !G.storm) A.scene.chims.forEach(ch => {
      if (ch[0] < G.cam - 50 || ch[0] > G.cam + A.W + 50) return;
      if (Math.random() < dt * 5) A.smoke.push({ x: ch[0], y: ch[1], r: 4, life: 3, max: 3 });
    });
    for (let i = A.smoke.length - 1; i >= 0; i--) {
      const s = A.smoke[i]; s.life -= dt; if (s.life <= 0) { A.smoke.splice(i, 1); continue; }
      F.sample(s.x, s.y, tmp); s.x += tmp.x * dt * 0.8 + 3 * dt; s.y += (tmp.y * 0.6 - 16) * dt; s.r += dt * 6;
    }
    // hạt hiệu ứng
    for (let i = A.parts.length - 1; i >= 0; i--) {
      const p = A.parts[i]; p.life -= dt; if (p.life <= 0) { A.parts.splice(i, 1); continue; }
      p.vy += (p.kind === 'tile' ? 300 : 90) * dt; p.vx *= 1 - dt * 1.5; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 6;
    }
    for (let i = A.rings.length - 1; i >= 0; i--) { const r = A.rings[i]; r.t += dt; if (r.t > r.max) A.rings.splice(i, 1); }
    for (let i = A.bolts.length - 1; i >= 0; i--) { const b = A.bolts[i]; b.t += dt; if (b.t > 0.35) A.bolts.splice(i, 1); }
    // mưa
    G.clouds.forEach(cl => {
      if (!cl.rain) return;
      const R = GM.cloudR(cl) * 0.8, n = cl.dark ? 3 : 2;
      for (let k = 0; k < n; k++) A.rainP.push({ x: cl.x + (Math.random() - 0.5) * R * 2, y: cl.y + R * 0.4, vy: 380 + Math.random() * 120 });
    });
    if (G.storm && G.t > 22 && G.clear < 1) for (let k = 0; k < 3; k++) A.rainP.push({ x: G.cam + Math.random() * A.W * 1.2, y: -10, vy: 520, amb: true });
    for (let i = A.rainP.length - 1; i >= 0; i--) {
      const d = A.rainP[i]; F.sample(d.x, d.y, tmp);
      d.x += tmp.x * 0.35 * dt; d.y += d.vy * dt; d.dx = tmp.x * 0.035;
      if (d.y > GROUND + 6) { if (!d.amb && Math.random() < 0.3) A.parts.push({ x: d.x, y: GROUND + 2, vx: (Math.random() - 0.5) * 40, vy: -40, life: 0.25, max: 0.25, c: '#cfe8f7', r: 1.3, a: 0, kind: 'dot' }); A.rainP.splice(i, 1); }
    }
    if (A.rainP.length > 420) A.rainP.splice(0, A.rainP.length - 420);
  }

  function drawBg(G, sk, tod, stormAmt, cam) {
    if (!A.bg || A.bg.width !== A.cv.width || A.bg.height !== A.cv.height) { A.bg = document.createElement('canvas'); A.bg.width = A.cv.width; A.bg.height = A.cv.height; }
    const c = A.bg.getContext('2d'), S = A.S, W = A.W;
    c.setTransform(S, 0, 0, S, 0, 0);
    // trời
    const g = c.createLinearGradient(0, 0, 0, 380);
    g.addColorStop(0, stormAmt ? mixColor(sk.top, '#3d4556', stormAmt) : sk.top);
    g.addColorStop(1, stormAmt ? mixColor(sk.bot, '#8a909c', stormAmt) : sk.bot);
    c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
    // mặt trời
    const sa = Math.PI * (1 - tod), sx = W * 0.5 + Math.cos(sa) * W * 0.42 - cam * 0.03, sy = 300 - Math.sin(sa) * 230;
    if (stormAmt < 0.9) {
      c.globalAlpha = 1 - stormAmt;
      const sg = c.createRadialGradient(sx, sy, 10, sx, sy, 120); sg.addColorStop(0, 'rgba(255,240,200,.55)'); sg.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = sg; c.fillRect(sx - 120, sy - 120, 240, 240);
      c.fillStyle = sk.sun; c.beginPath(); c.arc(sx, sy, 30, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 38, 0, TAU); c.stroke();
      c.globalAlpha = 1;
    }
    // trăng & sao khi chạng vạng
    if (sk.dusk > 0.3) {
      c.globalAlpha = (sk.dusk - 0.3) / 0.7;
      c.fillStyle = '#fff7df'; for (let i = 0; i < 26; i++) { const x = (i * 211 % W), y = 20 + (i * 97 % 150); c.fillRect(x, y, 1.6, 1.6); }
      c.beginPath(); c.arc(W * 0.82, 70, 18, 0, TAU); c.fill(); c.fillStyle = sk.top; c.beginPath(); c.arc(W * 0.82 + 7, 65, 16, 0, TAU); c.fill();
      c.globalAlpha = 1;
    }
    // mây xa trang trí
    c.fillStyle = stormAmt ? 'rgba(80,88,104,.5)' : 'rgba(255,255,255,.45)';
    for (let i = 0; i < 6; i++) { const x = ((i * 380 - cam * 0.06) % (W + 400) + W + 400) % (W + 400) - 200, y = 60 + (i * 47 % 90); c.beginPath(); c.ellipse(x, y, 90 + i * 9, 10 + (i % 3) * 3, 0, 0, TAU); c.fill(); }
    // lớp cảnh
    const layers = A.scene.layers;
    for (let i = 0; i < 3; i++) {
      drawLayer(c, layers[i], cam);
      if (i < 2) { // sương lớp xa theo giờ, mờ dần lên trời để không có vạch cứng
        const hc = sk.dusk > 0 ? '120,80,110' : stormAmt > 0 ? '150,156,170' : '255,248,236', ha = 0.12 + sk.dawn * 0.12 + stormAmt * 0.25;
        const hg = c.createLinearGradient(0, 160, 0, 300); hg.addColorStop(0, 'rgba(' + hc + ',0)'); hg.addColorStop(1, 'rgba(' + hc + ',' + ha + ')');
        c.fillStyle = hg; c.fillRect(-10, 160, W + 20, H);
      }
    }
  }

  // ================= VẼ KHUNG HÌNH =================
  function draw(G, view) {
    const c = A.c, S = A.S, W = A.W, cam = G.cam, t = A.time;
    A.built = false;
    const tod = lerp(G.L.tod[0], G.L.tod[1], clamp(G.t / G.dur, 0, 1));
    const sk = skyAt(tod, G.L.season);
    const storm = G.storm ? 1 - G.clear : 0;
    const stormAmt = G.storm ? clamp((G.t - 1) / 4, 0, 1) * storm : 0;
    const sh = view.shake || 0;
    c.setTransform(S, 0, 0, S, sh ? (Math.random() - 0.5) * sh * S : 0, sh ? (Math.random() - 0.5) * sh * S : 0);
    // nền xa (trời + 3 lớp cảnh xa) vẽ vào canvas đệm, chỉ vẽ lại khi lệch >= 1 điểm ảnh hoặc đổi màu trời
    const bgKey = Math.round(cam * 0.62 * S) + '|' + Math.round(tod * 300) + '|' + Math.round(stormAmt * 30) + '|' + A.cv.width;
    if (bgKey !== A.bgKey || !A.bg) { A.bgKey = bgKey; drawBg(G, sk, tod, stormAmt, cam); }
    c.drawImage(A.bg, 0, 0, W, H);
    // chim
    if (!G.storm) {
      c.strokeStyle = 'rgba(60,50,60,.55)'; c.lineWidth = 1.4;
      A.scene.birds.forEach((b, i) => {
        const x = ((b.x + t * 26 - cam * 0.2) % (W + 200) + W + 200) % (W + 200) - 100, y = b.y + Math.sin(t * 0.7 + b.ph) * 8, f = Math.sin(t * 8 + b.ph) * 4;
        c.beginPath(); c.moveTo(x - 7, y - f); c.quadraticCurveTo(x - 3, y - 2, x, y); c.quadraticCurveTo(x + 3, y - 2, x + 7, y - f); c.stroke();
      });
    }
    const layers = A.scene.layers;
    c.save(); c.translate(-cam, 0);
    // khói bếp (sau mặt đất chính một chút)
    A.smoke.forEach(s => { c.fillStyle = 'rgba(240,236,228,' + (0.45 * s.life / s.max) + ')'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill(); });
    c.restore();
    drawLayer(c, layers[3], cam);
    // cửa sổ sáng đèn lúc chiều
    if (sk.dusk > 0.15 || stormAmt > 0.3) {
      const k = Math.max(sk.dusk, stormAmt * 0.6);
      c.save(); c.translate(-cam, 0); c.globalCompositeOperation = 'lighter';
      A.scene.wins.forEach(wi => { if (wi[0] < cam - 30 || wi[0] > cam + W + 30) return; const gg = c.createRadialGradient(wi[0], wi[1], 1, wi[0], wi[1], 22); gg.addColorStop(0, 'rgba(255,200,110,' + 0.8 * k + ')'); gg.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = gg; c.fillRect(wi[0] - 22, wi[1] - 22, 44, 44); });
      c.restore();
    }
    c.save(); c.translate(-cam, 0);
    const vis = (x, m) => x > cam - (m || 160) && x < cam + W + (m || 160);
    G.fields.forEach(f => { if (vis(f.x, f.w + 60)) drawField(c, G, f, t); });
    G.mats.forEach(m => { if (vis(m.x, m.w + 80)) drawMat(c, G, m, t); });
    G.beds.forEach(b => { if (vis(b.x, b.w + 60)) drawBed(c, G, b, t); });
    G.dands.forEach(p => { if (vis(p.x)) drawDand(c, G, p, t); });
    G.salts.forEach(o => { if (vis(o.x, o.w + 80)) drawSalt(c, G, o, t); });
    G.boats.forEach((b, i) => { if (vis(b.dock, b.x1 - b.dock + 120)) drawBoat(c, G, b, t, i); });
    G.winnows.forEach(o => { if (vis(o.x, 140)) drawWinnow(c, G, o, t); });
    G.fogs.forEach(o => { if (vis(o.x, o.w + 120)) drawFogGround(c, G, o, t); });
    G.cons.forEach(o => { if (vis(o.x, 300)) drawCon(c, G, o, t); });
    G.roofs.forEach(o => drawRoof(c, G, o, t));
    if (G.storm) { // người bán hàng lo lắng
      G.roofs.forEach((o, i) => kid(c, o.x + (i - 1) * 14, GROUND + 6, SHIRTS[i + 1], o.gone ? 'sad' : o.shake > 0.3 ? 'sad' : 'hold', t, null));
    }
    // vùng lặng
    G.calms.forEach(z => {
      c.globalAlpha = z.a;
      const gg = c.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r); gg.addColorStop(0, 'rgba(210,240,255,.35)'); gg.addColorStop(0.75, 'rgba(210,240,255,.12)'); gg.addColorStop(1, 'rgba(210,240,255,0)');
      c.fillStyle = gg; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.setLineDash([2, 7]); c.lineDashOffset = -t * 10;
      c.beginPath(); c.arc(z.x, z.y, z.r * 0.92, 0, TAU); c.stroke(); c.setLineDash([]);
      // lá đứng yên trong vùng lặng
      c.fillStyle = 'rgba(120,180,110,.85)';
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.2; c.beginPath(); c.ellipse(z.x + Math.cos(a) * z.r * 0.6, z.y + Math.sin(a) * z.r * 0.6, 4, 1.8, a, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
    });
    // xoáy
    G.vortices.forEach(v => {
      const k = v.t < 0.3 ? v.t / 0.3 : v.t > v.life - 0.5 ? (v.life - v.t) / 0.5 : 1;
      c.strokeStyle = 'rgba(255,255,255,' + 0.7 * k + ')'; c.lineCap = 'round';
      for (let arm = 0; arm < 3; arm++) {
        c.lineWidth = 2.6 - arm * 0.5; c.beginPath();
        for (let s = 0; s <= 30; s++) { const u = s / 30, a = v.dir * (t * 5 + u * 5) + arm * TAU / 3, rr = v.r * (0.15 + u * 0.75); const px = v.x + Math.cos(a) * rr, py = v.y + Math.sin(a) * rr * 0.8; s ? c.lineTo(px, py) : c.moveTo(px, py); }
        c.stroke();
      }
    });
    // mây
    G.clouds.forEach(cl => { if (vis(cl.x, 200)) drawCloud(c, G, cl, t); });
    // mưa
    c.strokeStyle = stormAmt ? 'rgba(200,215,235,.55)' : 'rgba(120,170,220,.75)'; c.lineWidth = 1.2; c.beginPath();
    const hail = G.storm && G.L.season === 3;
    A.rainP.forEach(d => { if (hail && d.amb) return; c.moveTo(d.x, d.y); c.lineTo(d.x - (d.dx || 0) * 3, d.y - 11); });
    c.stroke();
    if (hail) { c.fillStyle = 'rgba(245,250,255,.9)'; A.rainP.forEach(d => { if (d.amb) { c.beginPath(); c.arc(d.x, d.y, 2.2, 0, TAU); c.fill(); } }); }
    // diều + trẻ con
    G.kites.forEach((k, i) => { if (vis(k.kidX, 320)) drawKite(c, G, k, t, i); });
    // hạt bồ công anh
    G.seeds.forEach(s => seed(c, s));
    // đèn trời, sương mù (phủ lên người và cảnh)
    G.skies.forEach(o => { if (vis(o.x0, 360)) drawSky(c, G, o, t); });
    G.fogs.forEach(o => { if (vis(o.x, o.w + 400)) drawFog(c, G, o, t); });
    // vòi gió (báo trước + đang lao)
    G.jets.forEach(j => {
      if (j.warn > 0) {
        const k = 1 - j.warn / j.w0, dx = j.tx - j.x, dy = j.ty - j.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
        const fromL = j.nat ? j.side !== 1 : j.side === -1;
        const sx = fromL ? cam + 30 : cam + W - 40, sy = j.y, ex = sx + ux * 150, ey = sy + uy * 150;
        c.globalAlpha = 0.45 + 0.45 * Math.abs(Math.sin(t * 10));
        c.strokeStyle = j.nat ? '#ffffff' : '#ff5b4a'; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([12, 10]); c.lineDashOffset = -t * 60;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
        c.fillStyle = c.strokeStyle; c.beginPath(); c.moveTo(ex + ux * 16, ey + uy * 16); c.lineTo(ex - uy * 12, ey + ux * 12); c.lineTo(ex + uy * 12, ey - ux * 12); c.closePath(); c.fill();
        // vạch đích
        if (!j.nat) { c.strokeStyle = 'rgba(255,91,74,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(j.tx + 60 * (j.side || 1), j.ty, 20 + k * 10, 0, TAU); c.stroke(); }
        c.globalAlpha = 1;
      } else {
        // đầu cơn giật: một cuộn gió nhỏ
        c.strokeStyle = j.nat ? 'rgba(255,255,255,.75)' : 'rgba(70,78,96,.75)'; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); for (let s = 0; s <= 16; s++) { const u = s / 16, a = -t * 14 + u * 9, rr = 4 + u * 22; const px = j.x + Math.cos(a) * rr, py = j.y + Math.sin(a) * rr * 0.6; s ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
      }
    });
    // dải lụa gió
    c.lineCap = 'round'; c.lineJoin = 'round';
    A.trails.forEach(tr => {
      if (tr.pts.length < 3) return;
      const a = clamp(tr.life / tr.max, 0, 1) * (tr.life > tr.max - 0.15 ? (tr.max - tr.life) / 0.15 : 1);
      c.strokeStyle = 'rgba(' + (tr.col || (stormAmt > 0.4 ? '225,232,245' : '255,255,255')) + ',' + 0.55 * a + ')'; c.lineWidth = 2.6 * tr.w;
      c.beginPath(); c.moveTo(tr.pts[0][0], tr.pts[0][1]); for (let i = 1; i < tr.pts.length; i++) c.lineTo(tr.pts[i][0], tr.pts[i][1]); c.stroke();
    });
    // cánh đào
    A.petals.forEach(p => {
      c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.abs(Math.cos(p.f)) * 0.8 + 0.2);
      const PC = PETALC[G.L.season] || PETALC[0];
      c.fillStyle = p.leaf ? (G.storm ? PC[3] : PC[0]) : PC[1]; c.beginPath(); c.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, TAU); c.fill();
      if (!p.leaf) { c.fillStyle = PC[2]; c.beginPath(); c.ellipse(-p.s * 0.2, -p.s * 0.1, p.s * 0.45, p.s * 0.25, 0, 0, TAU); c.fill(); }
      c.restore();
    });
    // đèn lồng ước nguyện
    G.wishes.forEach(w => { if (vis(w.x, 60)) lantern(c, G, w, t); });
    // hạt hiệu ứng
    A.parts.forEach(p => {
      const a = clamp(p.life / p.max, 0, 1); c.globalAlpha = a; c.fillStyle = p.c;
      if (p.kind === 'paper' || p.kind === 'tile') { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.cos(p.a * 1.3)); c.fillRect(-p.r * (p.kind === 'tile' ? 2 : 1), -p.r * 0.6, p.r * (p.kind === 'tile' ? 4 : 2), p.r * 1.2); c.restore(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, TAU); c.fill(); }
    });
    c.globalAlpha = 1;
    A.rings.forEach(r => { const k = r.t / r.max; c.strokeStyle = 'rgba(' + r.c + ',' + (1 - k) + ')'; c.lineWidth = 3 * (1 - k) + 0.5; c.beginPath(); c.arc(r.x, r.y, r.r + k * 70, 0, TAU); c.stroke(); });
    c.restore();
    // cỏ tiền cảnh (thị sai 1.2)
    const fcam = cam * 1.2;
    A.scene.tufts.forEach(tf => {
      const x = tf.x - fcam; if (x < -40 || x > W + 40) return;
      G.field.sample(tf.x / 1.2, GROUND - 10, tmp);
      const sw = clamp(tmp.x / 240, -1.2, 1.2);
      c.strokeStyle = tf.c; c.lineWidth = 2.4; c.lineCap = 'round';
      for (let b = 0; b < tf.n; b++) {
        const bx = x + (b - tf.n / 2) * 4, hh = tf.h * (0.75 + (b % 2) * 0.35), s = sw * hh * 0.6 + Math.sin(t * 2 + tf.x + b) * 2;
        c.beginPath(); c.moveTo(bx, H + 4); c.quadraticCurveTo(bx + s * 0.3, H - hh * 0.6, bx + s, H - hh); c.stroke();
      }
      if (tf.fl) { c.fillStyle = tf.flc ? tf.flc[0] : '#f7f1e3'; c.beginPath(); c.arc(x + sw * tf.h * 0.6, H - tf.h - 2, 3.2, 0, TAU); c.fill(); c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(x + sw * tf.h * 0.6, H - tf.h - 2, 1.4, 0, TAU); c.fill(); }
    });
    // ánh sáng theo giờ (nhân màu)
    c.globalCompositeOperation = 'multiply';
    const gradeA = 0.10 + sk.dusk * 0.32 + sk.dawn * 0.10 + stormAmt * 0.34;
    const cold = G.L.season === 3;
    c.fillStyle = stormAmt > 0 ? 'rgba(110,120,150,' + gradeA + ')' : sk.dusk > 0 ? mixA(cold ? '#e6d6e6' : '#ffcf9a', '#7a5a9a', sk.dusk, gradeA) : cold ? 'rgba(214,224,242,' + gradeA + ')' : 'rgba(255,214,170,' + gradeA + ')';
    c.fillRect(-20, -20, W + 40, H + 40);
    c.globalCompositeOperation = 'source-over';
    // tia sét
    A.bolts.forEach(b => {
      const k = 1 - b.t / 0.35, r = GM.rng(b.seed | 0);
      c.strokeStyle = 'rgba(255,255,240,' + k + ')'; c.lineWidth = 3; c.beginPath();
      let x = b.x - cam, y = 0; c.moveTo(x, y);
      while (y < 260) { x += (r() - 0.5) * 40; y += 20 + r() * 25; c.lineTo(x, y); }
      c.stroke();
    });
    if (G.flash > 0 && !A.reduce) { c.fillStyle = 'rgba(255,255,250,' + G.flash * 1.6 + ')'; c.fillRect(-20, -20, W + 40, H + 40); }
    // cầu vồng sau giông
    if (G.storm && G.clear > 0) {
      c.globalAlpha = G.clear * 0.55;
      ['#e8483d', '#f5a623', '#f2e14c', '#6aa84f', '#3f7fbf', '#7a5ab8'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.arc(W * 0.55, GROUND + 60, 360 - i * 9, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); });
      c.globalAlpha = 1;
    }
    // hạt giấy + viền tối
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(A.vign, 0, 0); // hạt giấy và viền tối đã gộp sẵn một ảnh
  }
  // cánh bay theo mùa: [lá, cánh hoa, ánh cánh hoa, lá trong giông]. Thu: lá vàng; Đông: hoa mận trắng
  const PETALC = [['#88b06a', '#f39cb2', '#fbd2dc', '#7a8f5a'], ['#9bb45a', '#e8432f', '#ff8a5b', '#7a8f5a'], ['#c8642a', '#e6a332', '#f5d06a', '#8a6a3a'], ['#9aa58a', '#ffffff', '#ece8f2', '#8a8f80']];
  function mixColor(rgbStr, hexB, t) { // rgbStr là 'rgb(r,g,b)'
    const m = rgbStr.match(/\d+/g).map(Number), B = hex(hexB);
    return 'rgb(' + Math.round(lerp(m[0], B[0], t)) + ',' + Math.round(lerp(m[1], B[1], t)) + ',' + Math.round(lerp(m[2], B[2], t)) + ')';
  }
  function lantern(c, G, w, t) {
    const x = w.x, y0 = lanternY(G, x);
    let y = y0 + Math.sin(t * 1.6 + x * 0.01) * 4;
    let alpha = 1, glow = 0;
    if (w.done) { glow = 1; y -= Math.min(1, w.t / 1.2) * 0; }
    if (w.missed) { alpha = Math.max(0.35, 1 - w.t); }
    c.globalAlpha = alpha;
    // cây sào tre cắm xuống đất, đầu cong treo đèn
    const px = x - 26;
    c.strokeStyle = 'rgba(60,40,20,.25)'; c.lineWidth = 4; c.beginPath(); c.moveTo(px + 1.5, GROUND + 6); c.lineTo(px + 1.5, y - 28); c.stroke();
    c.strokeStyle = '#9b8455'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, GROUND + 6); c.lineTo(px, y - 30); c.quadraticCurveTo(px + 2, y - 40, x, y - 36); c.stroke();
    c.strokeStyle = 'rgba(60,40,20,.35)'; c.lineWidth = 1; for (let k = GROUND - 20; k > y - 20; k -= 34) { c.beginPath(); c.moveTo(px - 2, k); c.lineTo(px + 2, k); c.stroke(); }
    c.strokeStyle = 'rgba(80,50,30,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 36); c.lineTo(x, y - 18); c.stroke();
    if (glow) {
      const pulse = w.t < 0.9 ? outBack(w.t / 0.9) : 1;
      const gg = c.createRadialGradient(x, y, 4, x, y, 46 * pulse); gg.addColorStop(0, 'rgba(255,214,120,.75)'); gg.addColorStop(1, 'rgba(255,170,80,0)');
      c.fillStyle = gg; c.beginPath(); c.arc(x, y, 46 * pulse, 0, TAU); c.fill();
    }
    const body = w.missed ? '#8d8580' : '#d8382f';
    c.fillStyle = 'rgba(40,20,10,.25)'; c.beginPath(); c.ellipse(x + 1, y + 3, 15, 17, 0, 0, TAU); c.fill();
    c.fillStyle = body; c.beginPath(); c.ellipse(x, y, 15, 17, 0, 0, TAU); c.fill();
    c.fillStyle = glow ? '#ffcf5a' : w.missed ? '#a49c96' : '#ef6a4f'; c.beginPath(); c.ellipse(x, y, 8, 17, 0, 0, TAU); c.fill();
    c.fillStyle = '#3b2a22'; c.fillRect(x - 8, y - 19, 16, 4); c.fillRect(x - 8, y + 15, 16, 4);
    c.strokeStyle = glow ? '#ffcf5a' : '#e0b04a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + 19); c.lineTo(x, y + 30); c.stroke();
    // biểu tượng loại ước nguyện
    c.fillStyle = 'rgba(255,248,230,.95)'; c.font = '700 12px "Be Vietnam Pro",system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ic = { field: '\u{1F33E}', kite: '\u{1FA81}', bed: '\u{1F33C}', roof: '\u{1F3EE}', salt: '\u{1F9C2}', boat: '\u26F5', winnow: '\u{1F9FA}', sky: '\u{1F315}', fog: '\u{1F32B}', con: '\u{1F3AF}' }[w.type] || '';
    c.font = '13px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; c.fillText(ic, x, y + 1);
    // vòng tiến độ
    if (!w.done && !w.missed && w.prog > 0 && w.type !== 'roof') {
      c.strokeStyle = 'rgba(40,20,10,.35)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.stroke();
      c.strokeStyle = '#ffd166'; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, 24, -Math.PI / 2, -Math.PI / 2 + TAU * w.prog); c.stroke();
    }
    if (w.done) { c.fillStyle = '#6fe08f'; c.beginPath(); c.arc(x + 14, y - 14, 7, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 10.5, y - 14); c.lineTo(x + 13, y - 11.5); c.lineTo(x + 17.5, y - 17); c.stroke(); }
    c.globalAlpha = 1;
  }

  window.GA = { init, resize, setLevel, updateFx, draw, event, emitStroke, kid, SHIRTS, cloudSprite, skyAt, mix };
})();
