/* Họa mi ngân nga: cảnh đồng lúa đêm trăng và chim họa mi, pixel vẽ bằng mã.
 * HoaMiCanh(canvas) trả { cao, rong, do(), ve(trạng thái) }; toạ độ tính bằng ô điểm ảnh. */
(function () {
  'use strict';
  var MAU = { d: '#3b2116', b: '#80502b', l: '#c18d50', s: '#e0b87a', w: '#fff6dc', k: '#170d0a', y: '#f0bd4e' };
  var THAN = ['..........dddd....', '.........dbbbbd...', '.........bwwwbbd..', '.d......dbwkwwwyy.', 'dbd...ddbbbwwbbyyy', 'dbbddbbbbbbbbbd...', '.dbbbbbbbblllls...', '..dbbbbblllllsd...', '....ddblllssdd....', '......ddddd.......'];
  var CANH = [
    { x: 3, y: -3, h: ['dd......', 'dbdd....', 'dblbd...', '.dblbd..', '.dbblbd.', '..dbbbbd', '...ddddd'] },
    { x: 3, y: 3, h: ['.dddddd.', 'dbblbbbd', 'dblbbbd.', '.ddddd..'] },
    { x: 4, y: 5, h: ['dddddd..', 'dbbbbbd.', '.dblbbd.', '.dblbd..', '.dbbd...', '..dd....'] }];
  function to(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hinh(g, m, x, y) { m.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (MAU[r[i]]) { g.fillStyle = MAU[r[i]]; g.fillRect(x + i, y + j, 1, 1); } }); }
  var CHIM = CANH.map(function (c) { var o = to(18, 14), g = o.getContext('2d'); hinh(g, THAN, 0, 3); hinh(g, c.h, c.x, c.y + 3); return o; });
  function ngau(s) { return function () { return (s = (s * 16807) % 2147483647) / 2147483647; }; }
  var LAP = 240;                                    // bề ngang một vòng lặp của các lớp trượt

  window.HoaMiCanh = function (cv) {
    var g = cv.getContext('2d'), W = 0, H = 0, troi, nui, tre, ruong, S = { px: 3 };
    function o(c, x, y, w, h, m) { c.fillStyle = m; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function dia(c, x, y, r, m) { for (var j = -r; j <= r; j++) { var n = Math.floor(Math.sqrt(r * r - j * j + r * 0.6)); o(c, x - n, y + j, n * 2 + 1, 1, m); } }

    S.do = function () {
      S.px = Math.max(2, Math.round(Math.min(innerWidth, innerHeight * 0.6) / 130));
      W = S.rong = Math.ceil(innerWidth / S.px); H = S.cao = Math.ceil(innerHeight / S.px);
      cv.width = W; cv.height = H; cv.style.width = W * S.px + 'px'; cv.style.height = H * S.px + 'px';
      var r = ngau(41), dat = S.dat = Math.round(H * 0.72), c, i, j, x, y;
      // trời: các dải xanh chàm, ranh giới rải ô bàn cờ
      troi = to(W, H); c = troi.getContext('2d');
      var dai = ['#0b1436', '#101d48', '#17295a', '#20386b', '#2f4c7c', '#48658c'], b = dat / dai.length;
      dai.forEach(function (m, n) { o(c, 0, n * b, W, H, m); if (n) for (j = 0; j < 4; j++) for (i = (j & 1); i < W; i += j < 2 ? 4 : 2) o(c, i + (j === 1 ? 1 : 0), n * b - 4 + j, 1, 1, m); });
      for (i = 0; i < W * H / 420; i++) o(c, r() * W, r() * dat * 0.7, 1, 1, r() < 0.25 ? '#fff3cf' : '#7f97c9');
      var mx = S.trangX = Math.round(W * 0.74), R = Math.round(Math.min(W, 150) * 0.11), my = Math.max(Math.round(H * 0.2), 42 + R);
      dia(c, mx, my, R + 5, '#1d3266'); dia(c, mx, my, R + 2, '#3a5284'); dia(c, mx, my, R, '#f7e9b8'); dia(c, mx - 1, my - 1, R - 2, '#fff7d8');
      [[-5, -3, 2], [3, 4, 3], [5, -5, 1], [-3, 6, 1]].forEach(function (q) { dia(c, mx + q[0], my + q[1], q[2], '#ecd99b'); });
      // núi xa
      nui = to(LAP, H); c = nui.getContext('2d');
      [[0.20, 13, 7, '#2c4672', '#3c5a85'], [0.10, 9, 11, '#1d3459', '#2a4870']].forEach(function (q) { for (x = 0; x < LAP; x++) { var u = x / LAP * Math.PI * 2; y = dat - H * q[0] * 0.6 + Math.sin(u * 2 + q[2]) * q[1] * 0.7 + Math.sin(u * 5 + q[2]) * q[1] * 0.3; o(c, x, y, 1, H, q[3]); o(c, x, y, 1, 1, q[4]); } });
      // luỹ tre: thân cong nghiêng cùng một chiều, lá từng chùm
      tre = to(LAP, H); c = tre.getContext('2d');
      [22, 96, 118, 190].forEach(function (goc0) { for (i = 0; i < 9; i++) { var cao = H * (0.13 + r() * 0.13), nga = (r() - 0.35) * 16, bx = goc0 + (r() - 0.5) * 20; for (j = 0; j < cao; j++) { x = bx + nga * Math.pow(j / cao, 2); y = dat - j; o(c, x, y, 1, 1, j % 6 ? '#1c4a44' : '#3d7a5c'); if (j > cao * 0.4 && r() < 0.6) { var p = r() < 0.5 ? -1 : 1; for (var n = 1; n < 5; n++) o(c, x + p * n, y + (n >> 1), 1, 1, r() < 0.3 ? '#3f8a5e' : '#153c3b'); } } } });
      // ruộng: nước phản chiếu, hàng lúa to dần về gần
      ruong = to(LAP, H); c = ruong.getContext('2d'); o(c, 0, dat, LAP, H, '#18385a'); o(c, 0, dat, LAP, 1, '#6f93ae');
      for (i = 0; i < 90; i++) o(c, r() * LAP, dat + 2 + r() * (H - dat), 3 + r() * 6, 1, r() < 0.3 ? '#4f7899' : '#22486c');
      for (y = dat + 5, i = 0; y < H + 8; y += 4 + i * 1.5, i++) for (x = (i % 2) * 3; x < LAP; x += 4 + Math.floor(i / 2)) { var cl = 3 + i; for (j = 0; j < cl; j++) { o(c, x, y - j, 1, 1, j > cl * 0.6 ? '#8fbf5a' : '#2f7350'); if (j > 1) { o(c, x - (j >> 1), y - j, 1, 1, '#24604a'); o(c, x + (j >> 1), y - j, 1, 1, '#4b9a58'); } } }
    };
    function truot(lop, d) { d = Math.round(d) % LAP; for (var x = -d; x < W; x += LAP) g.drawImage(lop, x, 0); }

    /* t giây; di quãng đã bay; chim {x,y,canh 0..2,dau: đậu cành}; sao: cây sáo {tren,duoi,hat 0..1|null,sang,tram,dinh}; dom: [[x,y]]; vat: [{loai,x,y,vo,day,mo}]; mua */
    S.ve = function (k) {
      g.drawImage(troi, 0, 0); truot(nui, k.di * 0.12); truot(tre, k.di * 0.4); truot(ruong, k.di);
      for (var j = 0; j < 9; j++) { var w = 9 - j * 0.7 + Math.sin(k.t * 2 + j * 1.7) * 2; g.globalAlpha = 0.5 - j * 0.045; o(g, S.trangX - w / 2 + Math.sin(k.t * 1.3 + j) * 1.5, S.dat + 2 + j * 2, w, 1, '#ffe9a8'); } g.globalAlpha = 1;
      (k.dom || []).forEach(function (d, i) { var a = 0.6 + 0.4 * Math.sin(k.t * 5 + i); g.globalAlpha = 0.22 * a; dia(g, Math.round(d[0]), Math.round(d[1]), 4, '#d9f266'); g.globalAlpha = 0.45 * a; dia(g, Math.round(d[0]), Math.round(d[1]), 2, '#e6f77e'); g.globalAlpha = 1; o(g, d[0] - 0.5, d[1] - 0.5, 2, 2, '#fbffd0'); });
      (k.vat || []).forEach(function (v) { VE[v.loai](v, k.t); });
      var c = k.chim;
      if (c && !(c.nhay && Math.floor(k.t * 14) % 2)) {
        if (c.dau) { var by = Math.round(c.y) + 6; for (var x = Math.round(c.x) - 14; x < W; x++) { var ny = by + Math.round(Math.sin(x * 0.09) * 1.5); o(g, x, ny, 1, 2 + (x > c.x + 20 ? 1 : 0), '#2a1b1c'); o(g, x, ny, 1, 1, '#5a3b33'); if (x % 13 === 4) { o(g, x, ny - 2, 3, 1, '#3f8a5e'); o(g, x + 1, ny - 3, 3, 1, '#2f7350'); } } }
        g.drawImage(CHIM[c.canh], Math.round(c.x) - 9, Math.round(c.y) - 8);
        if (c.vet) for (j = 0; j < 4; j++) o(g, c.x - 14 - j * 6, c.y - 3 + j * 2 % 7, 5, 1, '#fff3cf');
      }
      if (k.mua) for (j = 0; j < 46; j++) { var mx0 = (j * 53 + 997 - k.t * 70) % W, my0 = (j * 97 + k.t * 190) % S.dat; if (mx0 < 0) mx0 += W; o(g, mx0, my0, 1, 3, '#8fb4d8'); o(g, mx0 - 1, my0 + 3, 1, 2, '#8fb4d8'); }
      var s = k.sao;
      if (s) {
        var h = s.duoi - s.tren, sx = 6; g.globalAlpha = s.sang ? 1 : 0.62;
        o(g, sx - 1, s.tren - 6, 9, h + 12, '#2b1a12'); o(g, sx, s.tren - 5, 7, h + 10, '#b98a45'); o(g, sx + 1, s.tren - 5, 2, h + 10, '#e6c47c'); o(g, sx + 5, s.tren - 5, 2, h + 10, '#855a2a');
        [s.tren - 5, s.duoi + 3].forEach(function (y) { o(g, sx, y, 7, 2, '#8e2f2a'); });
        for (j = 0; j < 7; j++) { var y = s.tren + h * j / 6; o(g, sx + 2, y - 1, 3, 3, '#2b1a12'); }
        g.globalAlpha = 1;
        [s.tram, s.dinh].forEach(function (v) { if (v != null) o(g, sx + 7, s.duoi - h * v, 4, 1, '#ffe08a'); });
        if (s.hat != null) { var hy = Math.round(s.duoi - h * s.hat); if (s.sang) { g.globalAlpha = 0.35; dia(g, sx + 3, hy, 6, '#ffe08a'); g.globalAlpha = 1; } dia(g, sx + 3, hy, 3, s.sang ? '#fff2b8' : '#9aa6bd'); }
      }
    };
    // vật cản; toạ độ màn hình tính bằng ô
    var VE = {
      tre: function (v) {                       // bụi tre mọc từ ruộng lên tới v.y
        for (var n = 0; n < 3; n++) { var x = v.x - 6 + n * 5, top = v.y + (n === 1 ? 0 : 7);
          for (var y = top; y < H; y++) { var mat = (y - Math.round(top)) % 9 === 0; o(g, x, y, 3, 1, mat ? '#d8e88a' : '#5d9a48'); o(g, x + 2, y, 1, 1, '#2f5c34'); if (mat) o(g, x - 1, y, 5, 1, '#8cb85a'); }
          for (var i = 1; i < 7; i++) { o(g, x - i, top + 4 + (i >> 1), 1, 2, '#6fae55'); o(g, x + 2 + i, top + 10 + (i >> 1), 1, 2, '#3f7d45'); } }
      },
      dieu: function (v, t) {                   // diều mắc dây thả từ trên xuống tới v.y
        var x = Math.round(v.x + Math.sin(t * 2 + v.x * 0.02)), y = Math.round(v.y);
        o(g, x, 0, 1, y - 14, '#c9b48a');
        for (var j = 0; j <= 14; j++) { var w = j < 6 ? j + 1 : Math.max(1, 15 - j - 1); o(g, x - w, y - 14 + j, w * 2 + 1, 1, '#2b1a12'); if (w > 1) { o(g, x - w + 1, y - 14 + j, w - 1, 1, '#e0574a'); o(g, x + 1, y - 14 + j, w - 1, 1, '#f0b24e'); } }
        o(g, x, y - 13, 1, 13, '#fff3cf');
        for (j = 1; j < 4; j++) o(g, x - 1 + (j % 2) * 2, y + j * 3 - 2, 2, 2, j % 2 ? '#e0574a' : '#f0b24e');
      },
      rao: function (v) {                       // rào lá kín trời, hô to mới phá được
        for (var y = 0, i = 0; y < S.dat + 6; y += 5, i++) { var x = v.x + Math.sin(i * 2.3) * 2 + (v.vo ? (i % 2 ? 1 : -1) * v.vo * (20 + i % 5 * 8) : 0), yy = y + (v.vo ? v.vo * v.vo * 60 : 0);
          dia(g, Math.round(x), Math.round(yy), 4, '#163f30'); dia(g, Math.round(x) - 1, Math.round(yy) - 1, 3, i % 3 ? '#2f7350' : '#4b9a58'); o(g, x - 2, yy - 2, 2, 1, '#8fbf5a'); }
        if (!v.vo) for (y = 20; y < S.dat; y += 44) { o(g, v.x - 2, y, 4, 9, '#ffd76a'); o(g, v.x - 2, y + 11, 4, 3, '#ffd76a'); }
      },
      cong: function (v, t) {                   // cổng tre đóng, ngân đúng tầm vòng sáng để mở
        var x = Math.round(v.x), y = Math.round(v.y), ho = v.mo ? 26 : 0;
        for (var j = 0; j < S.dat + 4; j++) if (Math.abs(j - y) > 9 + ho) { o(g, x - 3, j, 6, 1, j % 8 ? '#a87b3e' : '#6b4a24'); o(g, x - 3, j, 2, 1, '#d9b06a'); }
        var r = 9, n = 40; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2 - Math.PI / 2, day = i / n < v.day; o(g, x + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, day ? 3 : 2, day ? 3 : 2, v.mo ? '#b7f27a' : day ? '#fff2b8' : '#5d6f96'); }
        if (!v.mo) { g.globalAlpha = 0.25 + 0.15 * Math.sin(t * 6); dia(g, x, y, 6, '#ffe08a'); g.globalAlpha = 1; }
      }
    };
    S.do(); return S;
  };
})();
