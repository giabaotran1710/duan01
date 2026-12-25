/* Pha chế thức uống: hình vẽ (biểu tượng nguyên liệu, khách, ly nước vẽ bằng canvas) và âm thanh tổng hợp.
   Cần phache-core.js nạp trước (window.PC). */
(function () {
  'use strict';
  var PC = window.PC;

  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    var f = function (v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); };
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function lerpHex(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    var c = [16, 8, 0].map(function (s) { var p = x >> s & 255, q = y >> s & 255; return Math.round(p + (q - p) * t); });
    return 'rgb(' + c.join(',') + ')';
  }

  // ===== Biểu tượng nguyên liệu (SVG 48x48) =====
  function ingIcon(id) {
    var g = PC.BY[id], c = g.color, s = '<svg viewBox="0 0 48 48" aria-hidden="true">';
    var bowl = '<path d="M8 26h32c0 9-7 15-16 15S8 35 8 26z" fill="#fff" stroke="#c9b79c" stroke-width="1.5"/>';
    switch (id) {
      case 'duong':
        s += bowl + '<path d="M11 26c3-5 23-5 26 0z" fill="#fff"/>';
        for (var i = 0; i < 7; i++) s += '<rect x="' + (14 + i * 3) + '" y="' + (21 + (i % 3)) + '" width="2.4" height="2.4" fill="#e9e2d4" transform="rotate(20 ' + (15 + i * 3) + ' 22)"/>';
        break;
      case 'muoi':
        s += '<path d="M16 14h16l2 26H14z" fill="#f4f7f9" stroke="#9fb0bb" stroke-width="1.5"/><rect x="16" y="9" width="16" height="6" rx="2" fill="#9fb0bb"/>' +
          '<circle cx="21" cy="12" r="1" fill="#fff"/><circle cx="24" cy="12" r="1" fill="#fff"/><circle cx="27" cy="12" r="1" fill="#fff"/><path d="M18 26h12" stroke="#cfd9df" stroke-width="2"/>';
        break;
      case 'da':
        s += '<rect x="9" y="18" width="15" height="15" rx="3" fill="#e9f8ff" stroke="#8cc9e8" stroke-width="1.5" transform="rotate(-10 16 25)"/>' +
          '<rect x="22" y="22" width="16" height="16" rx="3" fill="#dff3ff" stroke="#8cc9e8" stroke-width="1.5" transform="rotate(12 30 30)"/>' +
          '<rect x="19" y="8" width="12" height="12" rx="3" fill="#f2fbff" stroke="#8cc9e8" stroke-width="1.5" transform="rotate(25 25 14)"/>' +
          '<path d="M12 21l3-1M25 26l3 1" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
        break;
      case 'tran_chau':
      case 'thach':
        s += bowl;
        var pts = [[15, 24], [20, 22], [25, 23], [30, 22], [34, 24], [18, 26], [23, 26], [28, 26], [32, 26]];
        pts.forEach(function (p) {
          s += id === 'tran_chau' ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.8" fill="#2c1a12"/><circle cx="' + (p[0] - 0.8) + '" cy="' + (p[1] - 0.9) + '" r=".8" fill="#8a6a55"/>'
            : '<rect x="' + (p[0] - 2.5) + '" y="' + (p[1] - 2.5) + '" width="5" height="5" rx="1" fill="#f8f7ee" stroke="#d8d3b8" stroke-width=".8"/>';
        });
        break;
      case 'bo':
        s += '<path d="M24 5c7 0 11 9 12 18 1 10-5 19-12 19S11 33 12 23C13 14 17 5 24 5z" fill="#3d6b2a"/><path d="M24 8c5 0 9 8 10 16 1 8-4 15-10 15s-11-7-10-15C15 16 19 8 24 8z" fill="#c9de7c"/>' +
          '<path d="M24 12c4 0 6 6 7 12 0 6-3 11-7 11s-7-5-7-11c1-6 3-12 7-12z" fill="#e6efa6"/><circle cx="24" cy="27" r="5.5" fill="#8a5a2b"/><circle cx="22.6" cy="25.6" r="1.4" fill="#b98656"/>';
        break;
      case 'xoai':
        s += '<path d="M12 28c-2-10 6-19 16-18 8 1 12 9 9 17-3 9-11 14-18 12-4-1-6-5-7-11z" fill="#ffb81f"/><path d="M28 10c4 2 7 5 8 9" stroke="#f08a1c" stroke-width="2" fill="none" opacity=".6"/>' +
          '<ellipse cx="20" cy="24" rx="4" ry="6" fill="#ffd979" opacity=".8" transform="rotate(-20 20 24)"/><path d="M27 10c1-3 4-5 7-5-1 3-4 5-7 5z" fill="#5fae57"/>';
        break;
      case 'matcha':
        s += bowl + '<path d="M11 26c3-5 23-5 26 0z" fill="#7fae3c"/><path d="M14 25c3-2 17-2 20 0" stroke="#a3cc63" stroke-width="1.4" fill="none"/>' +
          '<path d="M33 6l-8 16" stroke="#d8b878" stroke-width="2.4" stroke-linecap="round"/><path d="M23 20c-2 4 0 7 3 6s3-4 1-7" fill="none" stroke="#d8b878" stroke-width="1.2"/>';
        break;
      case 'rau_ma':
        s += '<path d="M24 42V26M24 30l-8-6M24 30l8-7M24 36l-9 1M24 36l9 0" stroke="#3f7d2c" stroke-width="1.6"/>' +
          '<circle cx="14" cy="21" r="7" fill="#5fae45"/><circle cx="34" cy="20" r="7" fill="#6cbd52"/><circle cx="24" cy="14" r="8" fill="#56a33d"/><circle cx="13" cy="36" r="5.5" fill="#6cbd52"/><circle cx="35" cy="35" r="5.5" fill="#5fae45"/>' +
          '<path d="M24 14l-4-5M24 14l4-5M24 14v-6M14 21l-4-3M34 20l4-3" stroke="#8fd16a" stroke-width=".9"/>';
        break;
      case 'nuoc_mia':
        s += '<rect x="11" y="4" width="7" height="40" rx="3" fill="#8bab4e"/><path d="M11 15h7M11 27h7M11 38h7" stroke="#5f7d2c" stroke-width="2"/>' +
          '<path d="M24 20h14l-1.6 20a2 2 0 0 1-2 1.8H27.600a2 2 0 0 1-2-1.8z" fill="rgba(255,255,255,.75)" stroke="#a7b8c2" stroke-width="1.5"/><path d="M25 25h12l-1.200 14H26.200z" fill="#dcd28c"/><path d="M27 25h8" stroke="#f6f0c4" stroke-width="2"/>';
        break;
      case 'cot_dua':
        s += '<path d="M6 26c0-10 8-16 18-16s18 6 18 16z" fill="#7a4a2a"/><path d="M9 26c0-8 7-13 15-13s15 5 15 13z" fill="#fbf7ec"/>' +
          '<path d="M6 26h36c0 8-8 14-18 14S6 34 6 26z" fill="#8b5a33"/><path d="M12 30c4 4 20 4 24 0" stroke="#a87048" stroke-width="1.4" fill="none"/>';
        break;
      case 'chanh_day':
        s += '<circle cx="24" cy="25" r="15" fill="#6b2a4a"/><circle cx="24" cy="25" r="12" fill="#f3e1a8"/><circle cx="24" cy="25" r="10" fill="#f3b52f"/>' +
          '<g fill="#3a2410"><circle cx="20" cy="22" r="1.2"/><circle cx="27" cy="21" r="1.2"/><circle cx="24" cy="27" r="1.2"/><circle cx="19" cy="29" r="1.2"/><circle cx="29" cy="28" r="1.2"/><circle cx="24" cy="20" r="1"/></g>';
        break;
      case 'tac':
        s += '<path d="M20 12c2-4 6-5 8-4-1 3-5 5-8 4z" fill="#5fae57"/><circle cx="16" cy="28" r="8" fill="#ff9f1c"/><circle cx="31" cy="30" r="8" fill="#ffa733"/><circle cx="23" cy="19" r="7.5" fill="#ffb347"/>' +
          '<circle cx="21" cy="17" r="2" fill="#ffd79a"/><circle cx="14" cy="26" r="2" fill="#ffd79a"/><circle cx="29" cy="28" r="2" fill="#ffd79a"/>';
        break;
      case 'me':
        s += '<path d="M8 30c4-8 8-4 12-10s8-6 12-2 7 2 9-2" stroke="#9a5a2c" stroke-width="7" fill="none" stroke-linecap="round"/>' +
          '<path d="M8 30c4-8 8-4 12-10s8-6 12-2 7 2 9-2" stroke="#c48a52" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-dasharray="3 4"/><path d="M41 16l3-4" stroke="#6b3c1c" stroke-width="2" stroke-linecap="round"/>';
        break;
      case 'vai':
        s += '<path d="M20 10c1-3 4-4 6-3" stroke="#6b8a3a" stroke-width="1.6" fill="none"/><circle cx="16" cy="27" r="9" fill="#d23c4f"/><circle cx="31" cy="27" r="9" fill="#f6f1e4" stroke="#e2d8c0" stroke-width="1.2"/>' +
          '<g fill="#a92a3c"><circle cx="13" cy="24" r="1"/><circle cx="17" cy="22" r="1"/><circle cx="20" cy="27" r="1"/><circle cx="13" cy="30" r="1"/><circle cx="17" cy="32" r="1"/></g><ellipse cx="28" cy="24" rx="3" ry="4" fill="#fff" opacity=".8"/><circle cx="23" cy="13" r="2.4" fill="#d23c4f"/>';
        break;
      case 'que':
        s += '<g transform="rotate(-30 24 24)"><rect x="9" y="17" width="30" height="7" rx="3.5" fill="#8b4a2b"/><rect x="11" y="25" width="28" height="7" rx="3.5" fill="#a35a33"/>' +
          '<path d="M12 20h24M14 28h22" stroke="#c98a5a" stroke-width="1" opacity=".7"/><ellipse cx="9.500" cy="20.500" rx="2" ry="3.500" fill="#c98a5a"/><ellipse cx="11.500" cy="28.500" rx="2" ry="3.500" fill="#d9a070"/></g>';
        break;
      case 'trung':
        s += '<ellipse cx="17" cy="28" rx="8" ry="10" fill="#fffaf0" stroke="#e3d6c0" stroke-width="1.4"/>' +
          '<path d="M24 34c0-4 3-6 5-6 0-4 3-7 6-7s6 3 6 7c2 0 4 2 4 6z" fill="#f4d98a" stroke="#d9b45a" stroke-width="1.2"/><path d="M35 21c1 2 0 3-2 4" stroke="#d9b45a" stroke-width="1" fill="none"/>';
        break;
      case 'dau_xanh':
      case 'suong_sao':
        s += bowl;
        var pts2 = [[15, 24], [19, 22], [23, 23], [27, 22], [31, 23], [34, 25], [17, 26], [21, 26], [25, 26], [29, 26], [33, 26]];
        pts2.forEach(function (p, k) {
          s += id === 'dau_xanh' ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.1" fill="#e9c75a" stroke="#c9a23a" stroke-width=".6"/>'
            : (k % 2 ? '' : '<rect x="' + (p[0] - 3) + '" y="' + (p[1] - 3) + '" width="6" height="6" rx="1" fill="#2a2622" stroke="#4a443c" stroke-width=".8"/>');
        });
        break;
      case 'sting':
      case 'cola':
        var bc = id === 'sting' ? '#d81e2c' : '#3a1a10', lb = id === 'sting' ? '#ffd23f' : '#e8323a';
        s += '<path d="M19 6h10v6c0 2 5 4 5 9v19a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V21c0-5 5-7 5-9z" fill="' + bc + '" stroke="' + (id === 'sting' ? '#9a1420' : '#1c0c06') + '" stroke-width="1.5"/>' +
          '<rect x="18" y="3" width="12" height="5" rx="1.5" fill="' + (id === 'sting' ? '#ffd23f' : '#c9ced6') + '"/><rect x="14" y="24" width="20" height="10" fill="' + lb + '"/>' +
          (id === 'sting' ? '<path d="M22 25l-3 5h4l-2 4 6-6h-4l2-3z" fill="#d81e2c"/>' : '<path d="M17 29c4-3 9 3 14-1" stroke="#fff" stroke-width="1.6" fill="none"/>') +
          '<path d="M18 14c-1 3-1 6-1 9" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-linecap="round"/>';
        break;
      case 'nuoc_loc':
        s += '<path d="M19 6h10v4c3 1 6 4 6 8v21a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V18c0-4 3-7 6-8z" fill="rgba(214,238,248,.85)" stroke="#7fb4c8" stroke-width="1.5"/><rect x="18" y="3" width="12" height="5" rx="1.5" fill="#3d8fd0"/>' +
          '<path d="M13 24h22" stroke="#9cc8da" stroke-width="1"/><path d="M17 20v16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>' +
          '<path d="M27 26c0 0-3.5 4-3.5 6.2a3.5 3.5 0 0 0 7 0C30.5 30 27 26 27 26z" fill="#5fb0e6"/><circle cx="26" cy="31.5" r=".9" fill="#fff" opacity=".8"/>';
        break;
      case 'soda':
        s += '<rect x="13" y="9" width="22" height="33" rx="4" fill="#d8eef6" stroke="#7fb4c8" stroke-width="1.5"/><rect x="15" y="6" width="18" height="5" rx="2" fill="#a9c9d6"/>' +
          '<rect x="13" y="19" width="22" height="12" fill="#3fb37f"/><path d="M17 25h14" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' +
          '<g fill="none" stroke="#fff" stroke-width="1"><circle cx="19" cy="36" r="1.4"/><circle cx="27" cy="37" r="1.1"/><circle cx="23" cy="14" r="1.2"/><circle cx="29" cy="15" r=".9"/></g>';
        break;
      case 'yakult':
        s += '<path d="M18 13h12l1 4c-2 3-2 6 0 9v13a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V26c2-3 2-6 0-9z" fill="#f7f1e2" stroke="#c9b79c" stroke-width="1.5"/>' +
          '<rect x="17" y="8" width="14" height="6" rx="2" fill="#e2344f"/><rect x="17" y="29" width="14" height="6" fill="#e2344f"/><path d="M20 32h8" stroke="#fff" stroke-width="1.4"/>';
        break;
      case 'khoai_mon':
        s += '<ellipse cx="22" cy="27" rx="13" ry="12" fill="#8b6a52"/><path d="M12 22c4 1 6 4 6 7M30 18c-2 3-2 7 0 10" stroke="#6b4c38" stroke-width="1.2" fill="none"/>' +
          '<ellipse cx="32" cy="30" rx="9" ry="8" fill="#e9dcf3" stroke="#8b6a52" stroke-width="2"/><g fill="#9b72cc"><circle cx="30" cy="28" r="1"/><circle cx="34" cy="31" r="1"/><circle cx="31" cy="33" r=".9"/><circle cx="35" cy="27" r=".8"/></g>';
        break;
      case 'dau_biec':
        s += '<path d="M24 42V30" stroke="#3f7d2c" stroke-width="2"/><path d="M24 34c-6-1-9 1-10 4 4 1 8 0 10-4z" fill="#4c9f3d"/>';
        for (var pb = 0; pb < 5; pb++) s += '<ellipse cx="24" cy="15" rx="5.5" ry="9" fill="' + (pb % 2 ? '#3550c8' : '#4a68e0') + '" transform="rotate(' + (pb * 72) + ' 24 21)"/>';
        s += '<circle cx="24" cy="21" r="4" fill="#f4f0ff"/><circle cx="24" cy="21" r="2" fill="#ffd23f"/>';
        break;
      case 'dua':
        s += '<path d="M24 16c-3-5-6-8-9-9 3 4 4 6 4 9M24 16c0-6 0-9 0-12M24 16c3-5 6-8 9-9-3 4-4 6-4 9" stroke="#4c9f3d" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="24" cy="30" rx="11" ry="13" fill="#f2b636"/><path d="M15 24l18 14M15 34l18-14M18 19l12 22M30 19L18 41" stroke="#c98a1c" stroke-width="1.2"/>';
        break;
      case 'mang_cau':
        s += '<path d="M10 28c0-11 6-19 14-19s14 8 14 19-6 14-14 14-14-3-14-14z" fill="#5b9e3a"/>';
        [[16, 18], [24, 14], [32, 18], [14, 28], [22, 24], [30, 26], [36, 30], [18, 36], [27, 35]].forEach(function (p) { s += '<path d="M' + p[0] + ' ' + p[1] + 'l1.5-3 1.5 3z" fill="#3f7d2c"/>'; });
        s += '<path d="M24 28c5 0 9 3 9 8s-4 6-9 6-9-1-9-6 4-8 9-8z" fill="#f6f4e6"/><g fill="#2a1a12"><ellipse cx="21" cy="34" rx="1" ry="1.6"/><ellipse cx="27" cy="35" rx="1" ry="1.6"/></g><path d="M24 9V5" stroke="#6b4c38" stroke-width="2"/>';
        break;
      case 'sau_rieng':
        s += '<path d="M8 30c0-12 7-21 16-21s16 9 16 21-7 13-16 13S8 42 8 30z" fill="#8aa83a"/>';
        [[14, 18], [20, 13], [28, 13], [34, 18], [11, 27], [37, 27], [12, 36], [36, 36], [20, 40], [28, 40]].forEach(function (p) { s += '<path d="M' + (p[0] - 2) + ' ' + (p[1] + 1.5) + 'l2-4.5 2 4.5z" fill="#5f7a22"/>'; });
        s += '<path d="M15 32c0-6 4-11 9-11s9 5 9 11-4 8-9 8-9-2-9-8z" fill="#f5dc5a" stroke="#d9b832" stroke-width="1.2"/><path d="M19 28c2-2 4-3 6-3" stroke="#fff3a8" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M24 9V5" stroke="#6b4c38" stroke-width="2"/>';
        break;
      case 'hat_chia':
        s += bowl;
        [[16, 24], [20, 22], [24, 23], [28, 22], [32, 24], [18, 26.5], [22, 26], [26, 26.5], [30, 26], [34, 25.5], [14, 25.5]].forEach(function (p) {
          s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.1" fill="rgba(225,232,236,.75)" stroke="#b8c4cc" stroke-width=".5"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="1" fill="#2a2522"/>';
        });
        break;
      case 'viet_quat':
        [[18, 22], [29, 21], [23, 31], [14, 32], [33, 32], [24, 13]].forEach(function (p) {
          s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#4a3a8c"/><circle cx="' + (p[0] - 2) + '" cy="' + (p[1] - 2) + '" r="1.8" fill="#8a7cc8" opacity=".7"/><path d="M' + (p[0] - 1.5) + ' ' + (p[1] - 6) + 'h3" stroke="#2a1f5a" stroke-width="1.4"/>';
        });
        break;
      case 'man':
        s += '<path d="M22 10c2-3 6-4 8-2-2 2-5 3-8 2z" fill="#5fae57"/><path d="M22 10c1 3 2 5 1 8" stroke="#6b4c38" stroke-width="1.4" fill="none"/>' +
          '<circle cx="17" cy="28" r="10" fill="#b3304e"/><circle cx="31" cy="29" r="10" fill="#c43a5a"/><ellipse cx="14" cy="24" rx="3" ry="4" fill="#e07a93" opacity=".6"/><ellipse cx="28" cy="25" rx="3" ry="4" fill="#e88aa2" opacity=".6"/>';
        break;
      case 'hanh_la':
        s += '<path d="M14 44c2-14 4-26 2-38M22 44c0-14 1-24 4-36M30 44c-1-12 0-22 5-32" stroke="#4fae3c" stroke-width="4" fill="none" stroke-linecap="round"/>' +
          '<path d="M14 44c1-6 1-10 1-14M22 44c0-5 0-9 1-13M30 44c-1-5-1-9 0-12" stroke="#eef6e0" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
        break;
      case 'ot':
        s += '<path d="M30 10c-1 4 0 6 2 7" stroke="#4c9f3d" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
          '<path d="M31 16c4 2 4 7 1 12-4 7-12 12-20 13 6-4 10-9 12-15 2-6 3-11 7-10z" fill="#e0262b"/><path d="M28 19c-1 4-3 9-7 13" stroke="#ff8a7a" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
        break;
      case 'xi_muoi':
      case 'com':
      case 'nha_dam':
        s += bowl;
        var pts3 = [[16, 24], [21, 22], [27, 22], [32, 24], [19, 26], [25, 26], [30, 26]];
        pts3.forEach(function (p, k) {
          if (id === 'xi_muoi') { if (k < 5) s += '<circle cx="' + p[0] + '" cy="' + (p[1] - 1) + '" r="3.2" fill="#8a2f2a" stroke="#5c1a16" stroke-width=".8"/><path d="M' + (p[0] - 1.6) + ' ' + (p[1] - 2) + 'q1.6 1.4 3.2 0" stroke="#b5544a" stroke-width=".7" fill="none"/>'; }
          else if (id === 'com') s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2.6" ry="1.3" fill="#9cc64a" transform="rotate(' + (k * 40) + ' ' + p[0] + ' ' + p[1] + ')"/><ellipse cx="' + (p[0] + 2) + '" cy="' + (p[1] - 1) + '" rx="2" ry="1" fill="#b9da6a"/>';
          else if (k % 2 === 0) s += '<rect x="' + (p[0] - 3.2) + '" y="' + (p[1] - 3.2) + '" width="6.4" height="6.4" rx="1.4" fill="rgba(230,245,225,.9)" stroke="#a9cf9a" stroke-width=".9"/>';
        });
        break;
      case 'cheese':
        s += '<path d="M8 36l18-14 14 6v10z" fill="#ffd45c" stroke="#d9a62a" stroke-width="1.4"/><path d="M8 36h32v4H8z" fill="#f0bd3a"/><circle cx="22" cy="33" r="2" fill="#f0bd3a"/><circle cx="32" cy="31" r="1.6" fill="#f0bd3a"/>' +
          '<path d="M14 20c0-4 3-5 5-5 0-4 3-6 5-6s5 2 5 6c2 0 5 1 5 5z" fill="#fff6d8" stroke="#e2cd8a" stroke-width="1.2"/>';
        break;
      case 'kem':
        s += '<path d="M14 30l10 14 10-14z" fill="#e8b97a"/><path d="M16 32h16M18 36h12" stroke="#c98f4f" stroke-width="1"/>' +
          '<path d="M12 29c0-5 4-6 6-6 0-5 4-8 6-8s6 3 6 8c2 0 6 1 6 6z" fill="#fffaf0" stroke="#e3d6c0" stroke-width="1.5"/><path d="M24 15c1 2 0 4-2 5" stroke="#e3d6c0" stroke-width="1.2" fill="none"/>';
        break;
      case 'bac_ha':
        s += '<path d="M24 42V20" stroke="#2e7d43" stroke-width="2"/>' +
          '<path d="M24 22c-10-2-14-10-12-14 6 0 12 4 12 14z" fill="#3fae5a"/><path d="M24 26c10-2 14-10 12-14-6 0-12 4-12 14z" fill="#4cc068"/>' +
          '<path d="M24 34c-8 0-12-6-11-9 5-1 10 2 11 9z" fill="#36a04f"/><path d="M14 10c3 3 6 7 10 12M34 14c-3 3-6 6-10 11" stroke="#2e7d43" stroke-width=".8" fill="none"/>';
        break;
      case 'gung':
        s += '<path d="M10 30c0-6 6-9 10-8 2-5 9-6 12-2 5-1 8 4 6 8 2 4-2 9-7 7-3 4-10 4-12 0-5 2-9-1-9-5z" fill="#e3c06a" stroke="#b58a3a" stroke-width="1.5"/>' +
          '<path d="M18 28c2 1 4 1 6 0M27 25c2 1 3 2 4 4" stroke="#b58a3a" stroke-width="1" fill="none"/>';
        break;
      case 'sa':
        s += '<path d="M14 44L30 6" stroke="#9fb34a" stroke-width="6" stroke-linecap="round"/><path d="M14 44L24 20" stroke="#e4eec0" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M30 6l4-3M29 9l6 0" stroke="#7d9433" stroke-width="2" stroke-linecap="round"/>';
        break;
      case 'milo':
        s += '<rect x="13" y="12" width="22" height="30" rx="3" fill="#2f8a3a" stroke="#1d5c25" stroke-width="1.5"/><rect x="12" y="9" width="24" height="5" rx="2" fill="#c9ced6"/>' +
          '<rect x="15" y="20" width="18" height="10" rx="2" fill="#f4f0e6"/><path d="M17 25h14" stroke="#5a3222" stroke-width="2.2" stroke-linecap="round"/><path d="M16 36c3-2 6 2 9 0s5-2 7 0" stroke="#ffd23f" stroke-width="1.4" fill="none"/>';
        break;
      case 'dua_luoi':
        s += '<path d="M6 20h36c0 12-8 20-18 20S6 32 6 20z" fill="#d9c88a"/><path d="M8 21l6 8M14 21l6 10M22 21l2 12M30 21l-2 11M37 21l-5 9M9 27l28-1M13 33l22-1" stroke="#b5a35e" stroke-width=".8" fill="none"/>' +
          '<path d="M10 20h28c0 9-6 15-14 15s-14-6-14-15z" fill="#9be070"/><path d="M14 20h20c0 6-4 10-10 10s-10-4-10-10z" fill="#e8d46a"/>' +
          '<g fill="#f6f0c8"><ellipse cx="19" cy="22" rx="1.2" ry=".7"/><ellipse cx="24" cy="23" rx="1.2" ry=".7"/><ellipse cx="29" cy="22" rx="1.2" ry=".7"/></g>';
        break;
      case 'mang_cut':
        s += '<circle cx="24" cy="27" r="15" fill="#5b1f3a"/><circle cx="24" cy="27" r="12" fill="#f3e6ea"/>';
        for (var mk = 0; mk < 6; mk++) { var ma = mk * Math.PI / 3; s += '<ellipse cx="' + (24 + Math.cos(ma) * 5.2).toFixed(1) + '" cy="' + (27 + Math.sin(ma) * 5.2).toFixed(1) + '" rx="4.6" ry="3.2" fill="#fbfaf6" stroke="#ddd3c6" stroke-width=".7" transform="rotate(' + (mk * 60) + ' ' + (24 + Math.cos(ma) * 5.2).toFixed(1) + ' ' + (27 + Math.sin(ma) * 5.2).toFixed(1) + ')"/>'; }
        s += '<path d="M20 12l4 3 4-3-1 4h-6z" fill="#5f8f3a"/>';
        break;
      case 'hoa_cuc':
        for (var hk = 0; hk < 12; hk++) { var ha = hk * Math.PI / 6; s += '<ellipse cx="' + (24 + Math.cos(ha) * 8).toFixed(1) + '" cy="' + (24 + Math.sin(ha) * 8).toFixed(1) + '" rx="5" ry="2.2" fill="#f5d142" stroke="#d9a520" stroke-width=".6" transform="rotate(' + (hk * 30) + ' ' + (24 + Math.cos(ha) * 8).toFixed(1) + ' ' + (24 + Math.sin(ha) * 8).toFixed(1) + ')"/>'; }
        s += '<circle cx="24" cy="24" r="5" fill="#e08a1e"/><circle cx="23" cy="23" r="1.6" fill="#f2b04a"/>';
        break;
      case 'nep_cam':
        s += bowl;
        s += '<path d="M10 26c2-6 8-8 14-8s12 2 14 8z" fill="#4b1d3f"/>';
        [[14, 24], [18, 22], [22, 21], [27, 21], [31, 22], [35, 24], [16, 25], [20, 24], [25, 23.5], [29, 24], [33, 25]].forEach(function (p, k) {
          s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="1.9" ry="1" fill="' + (k % 2 ? '#6b2c58' : '#7d3a6a') + '" transform="rotate(' + (k * 37) + ' ' + p[0] + ' ' + p[1] + ')"/>';
        });
        break;
      case 'tau_hu':
        s += bowl;
        s += '<path d="M10 26c2-4 8-6 14-6s12 2 14 6z" fill="#e8b25a" opacity=".55"/>';
        [[15, 21], [23, 19], [31, 21]].forEach(function (p, k) {
          s += '<path d="M' + (p[0] - 4) + ' ' + (p[1] + 4) + 'c0-4 1-6 4-6s4 2 4 6z" fill="#f7eed6" stroke="#b9a273" stroke-width="1"/><path d="M' + (p[0] - 2) + ' ' + (p[1] + 1) + 'q2-1.5 4 0" stroke="#fff" stroke-width=".8" fill="none"/>';
        });
        break;
      case 'thanh_long':
        s += '<path d="M8 28c0-10 7-18 16-18s16 8 16 18z" fill="#e0457b"/><path d="M8 28c2-3 4-3 6-1M34 27c2-2 4-2 6 1M20 11l-3-5M28 11l3-5" stroke="#7fb24a" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="24" cy="28" rx="14" ry="12" fill="#c2185b"/><ellipse cx="24" cy="28" rx="11.5" ry="9.5" fill="#d6336c"/>';
        [[18, 25], [22, 22], [27, 24], [31, 27], [20, 31], [25, 30], [29, 33], [16, 29], [24, 35]].forEach(function (p) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx=".9" ry="1.3" fill="#1a1012"/>'; });
        break;
      case 'oi':
        s += '<circle cx="24" cy="26" r="15" fill="#8cc152"/><circle cx="24" cy="26" r="12.5" fill="#f9d2c4"/><circle cx="24" cy="26" r="10" fill="#f48a94"/>' +
          '<circle cx="24" cy="26" r="5" fill="#f7a6ad"/><g fill="#fbe4c8"><circle cx="21" cy="24" r=".9"/><circle cx="26" cy="23" r=".9"/><circle cx="27" cy="28" r=".9"/><circle cx="22" cy="29" r=".9"/></g><path d="M24 11c1-3 4-5 7-5" stroke="#6b8a3a" stroke-width="1.6" fill="none"/>';
        break;
      case 'mit':
        s += bowl;
        [[15, 22], [22, 20], [29, 21], [34, 24], [19, 25.5], [27, 25.5]].forEach(function (p, k) {
          s += '<path d="M' + (p[0] - 4) + ' ' + p[1] + 'c0-4 8-4 8 0s-8 4-8 0z" fill="#f7c948" stroke="#d9a520" stroke-width=".8" transform="rotate(' + (k * 25 - 20) + ' ' + p[0] + ' ' + p[1] + ')"/>';
        });
        break;
      case 'hat_sen':
        s += bowl;
        [[15, 23], [20, 21.5], [25, 22], [30, 21.5], [34, 23.5], [18, 26], [23, 26], [28, 26], [32, 26]].forEach(function (p) {
          s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.8" fill="#f5e8c7" stroke="#d7c49a" stroke-width=".8"/><circle cx="' + (p[0] + 0.6) + '" cy="' + (p[1] - 0.6) + '" r=".7" fill="#c9a86a"/>';
        });
        break;
      case 'banh_flan':
        s += '<ellipse cx="24" cy="38" rx="17" ry="4" fill="#fff" stroke="#c9b79c" stroke-width="1.2"/><path d="M12 36l4-16h16l4 16z" fill="#f2c652" stroke="#d9a62a" stroke-width="1.2"/>' +
          '<path d="M16 20h16l-1 4c-3 1-11 1-14 0z" fill="#7a3a12"/><path d="M18 24c0 3 1 4 2 4M30 24c0 2-1 3-2 3" stroke="#7a3a12" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M15 31h4" stroke="#fae29a" stroke-width="1.6" stroke-linecap="round"/>';
        break;
      case 'oreo':
        s += '<circle cx="20" cy="22" r="11" fill="#2b2726"/><circle cx="20" cy="22" r="8.5" fill="none" stroke="#4a4442" stroke-width="1"/><path d="M15 22h10M20 17v10" stroke="#4a4442" stroke-width="1"/>' +
          '<path d="M27 30l9-4 4 8-9 6z" fill="#2b2726"/><path d="M28 31l8-3 2 4-8 4z" fill="#f4f0e6"/><g fill="#2b2726"><circle cx="13" cy="38" r="2"/><circle cx="19" cy="40" r="1.4"/><circle cx="24" cy="37" r="1.7"/></g>';
        break;
      case 'dao':
        s += '<circle cx="24" cy="26" r="14" fill="#ffb27a"/><path d="M24 12c-6 4-6 24 0 28" stroke="#f28a5a" stroke-width="2" fill="none"/>' +
          '<ellipse cx="18" cy="22" rx="4" ry="6" fill="#ffd0a8" opacity=".7"/><path d="M24 12c2-4 7-6 10-5-1 4-6 6-10 5z" fill="#5fae57"/>';
        break;
      case 'dau':
        s += '<path d="M24 42c-9-4-14-12-13-19 1-5 6-6 13-4 7-2 12-1 13 4 1 7-4 15-13 19z" fill="#e2344f"/>' +
          '<path d="M16 16c3 2 6 2 8 0 2 2 5 2 8 0-1 4-5 5-8 3-3 2-7 1-8-3z" fill="#4caf50"/>' +
          '<g fill="#ffd166"><circle cx="19" cy="25" r=".9"/><circle cx="24" cy="23" r=".9"/><circle cx="29" cy="25" r=".9"/><circle cx="21" cy="31" r=".9"/><circle cx="27" cy="31" r=".9"/><circle cx="24" cy="36" r=".9"/></g>';
        break;
      case 'dua_hau':
        s += '<path d="M6 18h36c0 12-8 22-18 22S6 30 6 18z" fill="#4c9f3d"/><path d="M9 18h30c0 10-7 18-15 18S9 28 9 18z" fill="#ff5b6b"/>' +
          '<g fill="#2b1a12"><ellipse cx="17" cy="24" rx="1" ry="1.6"/><ellipse cx="24" cy="27" rx="1" ry="1.6"/><ellipse cx="31" cy="24" rx="1" ry="1.6"/><ellipse cx="21" cy="31" rx="1" ry="1.6"/><ellipse cx="27" cy="31" rx="1" ry="1.6"/></g>';
        break;
      case 'mat_ong':
      case 'duong_den':
        s += '<path d="M12 18h24v18c0 4-3 7-7 7H19c-4 0-7-3-7-7z" fill="' + c + '" stroke="#b07812" stroke-width="1.5"/><rect x="14" y="11" width="20" height="7" rx="2" fill="#8d5a2b"/>' +
          '<path d="M14 25h20" stroke="#ffd36b" stroke-width="2" opacity=".7"/><path d="M18 30h6" stroke="#fff3c4" stroke-width="2" stroke-linecap="round" opacity=".8"/>';
        break;
      case 'sua_dac':
        s += '<rect x="11" y="13" width="26" height="28" rx="3" fill="#e8eef5" stroke="#9aa7b4" stroke-width="1.5"/><rect x="11" y="20" width="26" height="13" fill="#3f7fbf"/>' +
          '<path d="M16 27c3-3 6 2 8-1s5-2 8 0" stroke="#fff" stroke-width="1.5" fill="none"/><ellipse cx="24" cy="13" rx="13" ry="3" fill="#cfd8e2" stroke="#9aa7b4" stroke-width="1.2"/>';
        break;
      case 'ca_phe':
        s += '<path d="M12 22h20l-2 16H14z" fill="#8a5a3a" stroke="#5a3520" stroke-width="1.5"/><path d="M14 16h16v6H14z" fill="#c9a27a" stroke="#5a3520" stroke-width="1.5"/>' +
          '<path d="M16 38l-1 4h14l-1-4z" fill="#5a3520"/><path d="M32 26c5 0 5 7 0 7" stroke="#5a3520" stroke-width="2" fill="none"/><path d="M19 10c0 2 2 2 2 4M24 9c0 2 2 2 2 4" stroke="#bfa58c" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
        break;
      case 'ca_cao':
        s += '<rect x="13" y="14" width="22" height="28" rx="3" fill="#7a4428" stroke="#4a2716" stroke-width="1.5"/><rect x="12" y="10" width="24" height="6" rx="2" fill="#c9884f"/>' +
          '<circle cx="24" cy="28" r="6" fill="#f3d9b5"/><path d="M21 28c1-3 5-3 6 0-1 3-5 3-6 0z" fill="#7a4428"/>';
        break;
      case 'tra_xanh':
      case 'tra_den':
      case 'tra_olong':
        s += '<ellipse cx="24" cy="40" rx="15" ry="3" fill="rgba(0,0,0,.12)"/><path d="M10 22h24v8c0 7-5 11-12 11s-12-4-12-11z" fill="#fff8ec" stroke="#b9a383" stroke-width="1.5"/>' +
          '<path d="M34 25c6-1 7 8 0 8" stroke="#b9a383" stroke-width="2" fill="none"/><path d="M12 24h20" stroke="' + c + '" stroke-width="3"/>' +
          (id === 'tra_xanh' ? '<path d="M22 18c-6-2-7-8-5-11 5 1 7 6 5 11z" fill="#6ba046"/>' : id === 'tra_olong' ? '<circle cx="17" cy="13" r="4" fill="#3f6b2a"/><circle cx="24" cy="10" r="3.6" fill="#4f7d34"/><circle cx="30" cy="14" r="3.4" fill="#365f24"/><path d="M15 12c1 2 3 2 4 1M22 9c1 2 3 2 4 1M28 13c1 2 3 2 4 1" stroke="#7fa65a" stroke-width=".8" fill="none"/>' : '<path d="M16 8l3 10M28 8l-3 10" stroke="#8b5a2b" stroke-width="1.2"/><rect x="18" y="4" width="8" height="6" rx="1" fill="#d6a15a"/>');
        break;
      case 'sua_tuoi':
      case 'sua_chua':
      case 'sua_dau_nanh':
        s += '<path d="M15 16l3-6h12l3 6v24a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2z" fill="#fff" stroke="#9fb3c6" stroke-width="1.5"/><path d="M18 10h12l-2-4h-8z" fill="#9fb3c6"/>' +
          '<rect x="15" y="22" width="18" height="11" fill="' + (id === 'sua_tuoi' ? '#7fb8e6' : id === 'sua_dau_nanh' ? '#e8c35a' : '#f6a6c1') + '"/>' + (id === 'sua_dau_nanh' ? '<g fill="#f2d27a" stroke="#c9a43c" stroke-width=".6"><ellipse cx="34" cy="38" rx="3" ry="2.4"/><ellipse cx="38" cy="34" rx="2.6" ry="2.2"/></g>' : '') + '<path d="M19 28c2-2 4 1 5-1s4-1 5 0" stroke="#fff" stroke-width="1.4" fill="none"/>';
        break;
      default: // chai nước: nước cam, chanh, dừa
        var top = id === 'nuoc_dua' ? '<path d="M12 18c0-8 24-8 24 0" fill="#5f9e3a"/><path d="M14 18c0-5 20-5 20 0" fill="#f6f6ea"/><path d="M26 6l-2 10" stroke="#e6c27a" stroke-width="2.5" stroke-linecap="round"/>'
          : id === 'nuoc_cam' ? '<circle cx="34" cy="12" r="7" fill="#f7941d"/><path d="M34 6v12M28 12h12M30 8l8 8M38 8l-8 8" stroke="#ffd59a" stroke-width="1"/>'
          : '<circle cx="34" cy="12" r="7" fill="#c9df4a"/><circle cx="34" cy="12" r="5" fill="#eef7a8"/><path d="M34 7v10M29 12h10" stroke="#c9df4a" stroke-width="1"/>';
        if (id === 'nuoc_dua') s += '<ellipse cx="24" cy="30" rx="14" ry="13" fill="#6db446"/><ellipse cx="20" cy="27" rx="4" ry="6" fill="#8fd16a" opacity=".7"/>' + top;
        else s += '<path d="M10 20h20l-2 20c0 2-2 3-4 3h-8c-2 0-4-1-4-3z" fill="rgba(255,255,255,.75)" stroke="#a7b8c2" stroke-width="1.5"/><path d="M11 26h18l-1.3 13c0 1.5-1.5 2-3 2h-9c-1.5 0-3-.5-3-2z" fill="' + c + '"/>' + top;
    }
    return s + '</svg>';
  }

  // ===== Khách (SVG 120x140) mood: 0 chờ, 1 vui, 2 tạm, 3 ngạc nhiên =====
  function custSVG(c, mood) {
    var sk = c.skin, hr = c.hair, sh = c.shirt;
    var s = '<svg viewBox="0 0 120 140" aria-hidden="true">';
    s += '<path d="M18 140c0-30 18-44 42-44s42 14 42 44z" fill="' + sh + '"/>' +
      '<path d="M48 98c4 6 20 6 24 0" stroke="' + shade(sh, -0.25) + '" stroke-width="3" fill="none"/>' +
      '<rect x="52" y="82" width="16" height="16" rx="6" fill="' + shade(sk, -0.1) + '"/>';
    // tóc phía sau
    if (c.style === 2) s += '<path d="M28 52c0-26 64-26 64 0v40c0 4-8 6-10 2V60H38v34c-2 4-10 2-10-2z" fill="' + hr + '"/>';
    if (c.style === 3) s += '<circle cx="28" cy="58" r="9" fill="' + hr + '"/><circle cx="92" cy="58" r="9" fill="' + hr + '"/>';
    if (c.style === 1) s += '<circle cx="60" cy="18" r="11" fill="' + hr + '"/>';
    s += '<ellipse cx="60" cy="56" rx="30" ry="32" fill="' + sk + '"/>' +
      '<ellipse cx="30" cy="60" rx="5" ry="7" fill="' + shade(sk, -0.08) + '"/><ellipse cx="90" cy="60" rx="5" ry="7" fill="' + shade(sk, -0.08) + '"/>';
    // tóc phía trước
    var front = [
      'M30 50c0-22 14-30 30-30s30 8 30 30c-8-8-22-12-30-12s-22 4-30 12z',
      'M30 52c0-22 14-30 30-30s30 8 30 30c-6-10-16-14-30-14s-24 4-30 14z',
      'M30 52c0-22 14-30 30-30s30 8 30 30c-4-4-10-10-20-12-6 8-20 12-40 12z',
      'M30 50c0-22 14-30 30-30s30 8 30 30c-10-2-16-10-18-14-6 8-24 12-42 14z',
      'M30 52c2-10 6-14 10-16v12c-4 0-8 2-10 4zM90 52c-2-10-6-14-10-16v12c4 0 8 2 10 4z',
      'M30 50c-2-18 10-28 20-28 4-6 16-6 20 0 10 0 22 10 20 28-4-6-8-8-14-8-2-4-6-6-16-6s-14 2-16 6c-6 0-10 2-14 8z'
    ];
    s += '<path d="' + front[c.style % front.length] + '" fill="' + hr + '"/>';
    // mắt (nháy mắt bằng CSS class .eye)
    var eyeY = 58;
    if (mood === 1) s += '<path d="M43 ' + eyeY + 'q5-6 10 0M67 ' + eyeY + 'q5-6 10 0" stroke="#2b1d16" stroke-width="3" fill="none" stroke-linecap="round"/>';
    else if (mood === 3) s += '<circle cx="48" cy="' + eyeY + '" r="4.2" fill="#2b1d16"/><circle cx="72" cy="' + eyeY + '" r="4.2" fill="#2b1d16"/><circle cx="49.4" cy="' + (eyeY - 1.4) + '" r="1.3" fill="#fff"/><circle cx="73.4" cy="' + (eyeY - 1.4) + '" r="1.3" fill="#fff"/>';
    else s += '<g class="eye"><ellipse cx="48" cy="' + eyeY + '" rx="3.4" ry="4" fill="#2b1d16"/><ellipse cx="72" cy="' + eyeY + '" rx="3.4" ry="4" fill="#2b1d16"/><circle cx="49" cy="' + (eyeY - 1.4) + '" r="1.1" fill="#fff"/><circle cx="73" cy="' + (eyeY - 1.4) + '" r="1.1" fill="#fff"/></g>';
    s += '<path d="M42 49q6-3 11 0M67 49q5-3 11 0" stroke="' + shade(hr, 0.1) + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="40" cy="68" rx="6" ry="3.5" fill="#ff8f8f" opacity="' + (mood === 1 ? .55 : .3) + '"/><ellipse cx="80" cy="68" rx="6" ry="3.5" fill="#ff8f8f" opacity="' + (mood === 1 ? .55 : .3) + '"/>';
    var mouth = mood === 1 ? '<path d="M50 70q10 12 20 0z" fill="#8c2f2f"/><path d="M53 72q7 5 14 0" fill="#ff9a9a"/>'
      : mood === 2 ? '<path d="M52 73q8 3 16 0" stroke="#8c2f2f" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : mood === 3 ? '<ellipse cx="60" cy="74" rx="4.5" ry="5.5" fill="#8c2f2f"/>'
      : '<path d="M52 71q8 6 16 0" stroke="#8c2f2f" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    s += mouth;
    if (c.glasses) s += '<g fill="none" stroke="#3b3b3b" stroke-width="2"><circle cx="48" cy="58" r="8"/><circle cx="72" cy="58" r="8"/><path d="M56 58h8M40 56l-8-2M80 56l8-2"/></g>';
    if (c.hat) s += '<path d="M14 40L60 6l46 34z" fill="#e8cf8f" stroke="#b9974e" stroke-width="1.6"/><path d="M32 27h56M44 18h32" stroke="#c9ac64" stroke-width="1.2"/>';
    return s + '</svg>';
  }

  // ===== Ly nước (canvas) =====
  // Toạ độ ly: rộng 100, cao 120. Miệng ly y=10 (x 8..92), đáy y=114 (x 20..80).
  var TOP = 10, BOT = 114, TL = 8, TR = 92, BL = 20, BR = 80, UNIT = 7.2, MAXV = 11.5;
  function xAt(y, side) { var t = (y - TOP) / (BOT - TOP); return side < 0 ? TL + (BL - TL) * t : TR + (BR - TR) * t; }
  var DENSE = { sua_dac: 2, mat_ong: 1 };

  function Cup(canvas) {
    this.cv = canvas; this.cx = canvas.getContext('2d');
    this.reset(); this.t = 0; this.parts = []; this.reduced = false;
    this.fly = 0; // 0..1 ly bay lên đưa khách
  }
  Cup.prototype.reset = function () {
    this.ids = []; this.layers = []; this.stirred = false; this.mixT = 0; this.wave = 0;
    this.stream = null; this.stir = 0; this.ice = []; this.extras = {}; this.parts = []; this.fly = 0; this.straw = 0;
    this.seed = Math.random() * 1000;
  };
  Cup.prototype.has = function (id) { return this.ids.indexOf(id) >= 0; };
  Cup.prototype.add = function (id) {
    var g = PC.BY[id];
    this.ids.push(id);
    if (g.kind === 'liquid') {
      var L = { id: id, color: g.color, v: 0, vt: g.amt, d: DENSE[id] || 0 };
      // nước nặng (sữa đặc, mật ong) chìm xuống dưới các lớp chưa khuấy
      var at = this.layers.length;
      if (L.d && !this.stirred) { at = 0; while (at < this.layers.length && this.layers[at].d >= L.d) at++; }
      this.layers.splice(at, 0, L);
      this.stream = { color: g.color, t: 0, dur: this.reduced ? 0.15 : 0.7 };
      this.wave = Math.max(this.wave, 1);
      if (this.stirred) this.mixT = 0.6;
    } else if (g.kind === 'ice') {
      for (var i = 0; i < 4; i++) this.ice.push({ x: 30 + i * 12 + Math.random() * 6, r: Math.random() * 0.6 - 0.3, s: 10 + Math.random() * 3, y: -20 - i * 14, vy: 0, k: i });
      this.wave = Math.max(this.wave, 1.2);
    } else if (g.kind === 'sweet') {
      for (var j = 0; j < 36; j++) this.parts.push({ x: 40 + Math.random() * 20, y: -4 - Math.random() * 18, vx: (Math.random() - 0.5) * 8, vy: 30 + Math.random() * 30, life: 1.4, c: id === 'muoi' ? '#eef4f8' : '#ffffff', sz: 1.2 + Math.random() });
    } else {
      this.extras[id] = { t: 0 };
      if (g.kind === 'bottom') this.wave = Math.max(this.wave, 0.6);
    }
  };
  Cup.prototype.remove = function (id) {
    var k = this.ids.indexOf(id); if (k < 0) return;
    this.ids.splice(k, 1);
    this.layers = this.layers.filter(function (l) { return l.id !== id; });
    if (id === 'da') this.ice = [];
    delete this.extras[id];
    this.wave = Math.max(this.wave, 0.6);
  };
  Cup.prototype.doStir = function () { this.stir = this.reduced ? 0.2 : 1.1; this.stirred = true; this.wave = 1.4; this.straw = 0; };
  Cup.prototype.busy = function () { return !!this.stream || this.stir > 0; };
  Cup.prototype.volume = function () { return this.layers.reduce(function (a, l) { return a + l.v; }, 0); };
  Cup.prototype.hot = function () { return this.layers.length > 0 && !this.has('da'); };

  Cup.prototype.step = function (dt) {
    this.t += dt;
    var self = this;
    this.layers.forEach(function (l) { if (l.v < l.vt) l.v = Math.min(l.vt, l.v + dt * l.vt / (self.reduced ? 0.12 : 0.65)); });
    if (this.stream) { this.stream.t += dt; if (this.stream.t >= this.stream.dur) this.stream = null; }
    if (this.stir > 0) { this.stir -= dt; this.mixT = Math.min(1, this.mixT + dt * 1.1); if (this.stir <= 0) { this.stir = 0; this.mixT = 1; } }
    else if (this.stirred && this.mixT < 1) this.mixT = Math.min(1, this.mixT + dt * 0.8);
    this.wave = Math.max(0, this.wave - dt * 0.9);
    if (this.stirred && this.straw < 1) this.straw = Math.min(1, this.straw + dt * 3);
    var surf = this.surfaceY();
    this.ice.forEach(function (c) {
      var rest = self.layers.length ? surf - c.s * 0.45 + Math.sin(self.t * 1.6 + c.k) * 1.2 : BOT - c.s * 0.7 - (c.k % 2) * c.s * 0.8;
      if (c.y < rest) { c.vy += 260 * dt; c.y = Math.min(rest, c.y + c.vy * dt); if (c.y >= rest) c.vy = 0; }
      else c.y += (rest - c.y) * Math.min(1, dt * 4);
    });
    for (var id in this.extras) this.extras[id].t = Math.min(1, this.extras[id].t + dt * (this.reduced ? 8 : 2.4));
    this.parts = this.parts.filter(function (p) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > surf - 1 && self.layers.length) p.life -= dt * 3;
      if (p.y > BOT - 2) { p.y = BOT - 2; p.vy = 0; p.vx = 0; }
      return p.life > 0;
    });
    // bọt khí nhỏ nổi lên khi có nước
    var fizz = this.has('soda') || this.has('cola') || this.has('sting');
    if (this.layers.length && !this.reduced && Math.random() < dt * (fizz ? 14 : 2.2)) this.parts.push({ bub: 1, x: 26 + Math.random() * 48, y: BOT - 4, vx: 0, vy: -14 - Math.random() * (fizz ? 22 : 10), life: 3, c: fizz ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.5)', sz: 0.7 + Math.random() * (fizz ? 0.9 : 1.2) });
    this.parts.forEach(function (p) { if (p.bub && p.y < surf + 2) p.life = 0; });
  };
  Cup.prototype.surfaceY = function () {
    var v = this.volume(), sc = v > MAXV ? MAXV / v : 1;
    return BOT - v * UNIT * sc;
  };
  Cup.prototype.glassPath = function (c, inset) {
    var i = inset || 0;
    c.beginPath();
    c.moveTo(TL + i, TOP + i * 0.5);
    c.lineTo(BL + i * 0.9, BOT - 6);
    c.quadraticCurveTo(BL + i * 0.9, BOT - i * 0.4, BL + 8, BOT - i * 0.4);
    c.lineTo(BR - 8, BOT - i * 0.4);
    c.quadraticCurveTo(BR - i * 0.9, BOT - i * 0.4, BR - i * 0.9, BOT - 6);
    c.lineTo(TR - i, TOP + i * 0.5);
    c.closePath();
  };
  Cup.prototype.draw = function () {
    var cv = this.cv, c = this.cx, W = cv.width, H = cv.height;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    var sc = Math.min(W / 130, H / 150), ox = (W - 100 * sc) / 2, oy = H - 124 * sc - 4 * sc;
    var lift = this.fly ? this.fly * this.fly * H * 0.6 : 0;
    c.globalAlpha = 1 - Math.max(0, this.fly - 0.6) * 2.5;
    c.setTransform(sc, 0, 0, sc, ox, oy - lift);
    var self = this, t = this.t;
    // bóng đổ
    c.fillStyle = 'rgba(80,50,30,.18)'; c.beginPath(); c.ellipse(50, BOT + 4, 36, 4.5, 0, 0, Math.PI * 2); c.fill();
    // lớp sau của ly
    this.glassPath(c, 0); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
    // ống hút (phía sau)
    var strawOn = this.straw > 0 && this.layers.length;
    if (strawOn) {
      c.save(); c.globalAlpha *= this.straw; c.translate(64, 20); c.rotate(0.28);
      c.fillStyle = '#ff7b9c'; c.fillRect(-2.6, -26, 5.2, 98);
      c.fillStyle = '#fff'; for (var k = -26; k < 72; k += 9) { c.beginPath(); c.moveTo(-2.6, k); c.lineTo(2.6, k + 4); c.lineTo(2.6, k + 7); c.lineTo(-2.6, k + 3); c.fill(); }
      c.restore();
    }
    // bên trong
    c.save(); this.glassPath(c, 3); c.clip();
    var v = this.volume(), k2 = v > MAXV ? MAXV / v : 1, y = BOT, mix = PC.mixColor(this.ids);
    var surf = this.surfaceY();
    var amp = this.wave * 2.4 + (this.stir > 0 ? 1.4 : 0.35);
    this.layers.forEach(function (l, i) {
      var h = l.v * UNIT * k2, top = y - h;
      var lc = PC.liqColor ? PC.liqColor(l.id, self.ids) : l.color;
      var col = mix && self.mixT > 0 ? lerpHex(lc, mix, self.mixT) : lc;
      c.fillStyle = col;
      c.beginPath();
      if (i === self.layers.length - 1) {
        c.moveTo(0, y + 1);
        for (var x = 0; x <= 100; x += 4) c.lineTo(x, top + Math.sin(x * 0.14 + t * 3.2) * amp * 0.6);
        c.lineTo(100, y + 1);
      } else {
        var wv = self.mixT > 0 ? 0 : 1;
        c.moveTo(0, y + 1);
        for (var x2 = 0; x2 <= 100; x2 += 5) c.lineTo(x2, top + Math.sin(x2 * 0.1 + t * 1.3 + i) * 1.1 * wv);
        c.lineTo(100, y + 1);
      }
      c.closePath(); c.fill();
      y = top;
    });
    if (this.layers.length) {
      // ánh sáng trên mặt nước + bóng tối dưới đáy
      var gr = c.createLinearGradient(0, surf, 0, BOT);
      gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(0.25, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)');
      c.fillStyle = gr; c.fillRect(0, surf - 4, 100, BOT - surf + 6);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath();
      for (var x3 = 0; x3 <= 100; x3 += 4) { var yy = surf + Math.sin(x3 * 0.14 + t * 3.2) * amp * 0.6; x3 ? c.lineTo(x3, yy) : c.moveTo(x3, yy); }
      c.stroke();
      if (this.stir > 0) { // xoáy khi khuấy
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4;
        for (var r = 0; r < 3; r++) { c.beginPath(); c.ellipse(50, surf + 6 + r * 9, 26 - r * 5, 3, 0, t * 6 + r, t * 6 + r + 3.6); c.stroke(); }
      }
    }
    // đáy: trân châu, thạch
    if (this.extras.tran_chau) {
      var e = this.extras.tran_chau.t;
      for (var p = 0; p < 22; p++) {
        var px = 26 + (p * 37 + 11) % 48 + Math.sin(this.seed + p) * 2, py = BOT - 4 - (p % 3) * 5.2 - (1 - e) * (80 - p * 2);
        if (this.stir > 0) px += Math.sin(t * 6 + p) * 2;
        c.fillStyle = '#2c1a12'; c.beginPath(); c.arc(px, Math.min(py, BOT - 4), 3.1, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,230,210,.45)'; c.beginPath(); c.arc(px - 1, Math.min(py, BOT - 4) - 1.1, 0.9, 0, 7); c.fill();
      }
    }
    if (this.extras.thach) {
      var e2 = this.extras.thach.t;
      for (var q = 0; q < 12; q++) {
        var qx = 27 + (q * 29 + 5) % 44, qy = BOT - 6 - (q % 3) * 6 - (1 - e2) * (70 - q * 3) - (this.extras.tran_chau ? 10 : 0);
        c.save(); c.translate(qx, Math.min(qy, BOT - 6)); c.rotate(q * 0.7 + (this.stir > 0 ? t * 3 : 0));
        c.fillStyle = 'rgba(250,250,240,.75)'; c.strokeStyle = 'rgba(210,205,180,.9)'; c.lineWidth = 0.6;
        c.fillRect(-2.8, -2.8, 5.6, 5.6); c.strokeRect(-2.8, -2.8, 5.6, 5.6); c.restore();
      }
    }
    // đáy: vải, đậu xanh, sương sáo
    var lift = (this.extras.tran_chau ? 8 : 0) + (this.extras.thach ? 6 : 0);
    if (this.extras.suong_sao) {
      var e3 = this.extras.suong_sao.t;
      for (var q3 = 0; q3 < 9; q3++) {
        var x3 = 28 + (q3 * 23 + 7) % 42, y3 = BOT - 7 - (q3 % 3) * 7 - lift - (1 - e3) * (70 - q3 * 4);
        c.save(); c.translate(x3, Math.min(y3, BOT - 7)); c.rotate(q3 * 0.9 + (this.stir > 0 ? t * 3 : 0));
        c.fillStyle = 'rgba(38,34,30,.88)'; c.fillRect(-4, -4, 8, 8);
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-3, -3, 3, 1.2); c.restore();
      }
      lift += 8;
    }
    if (this.extras.dau_xanh) {
      var e4 = this.extras.dau_xanh.t;
      for (var q4 = 0; q4 < 30; q4++) {
        var x4 = 25 + (q4 * 31 + 3) % 50 + Math.sin(this.seed + q4) * 1.5, y4 = BOT - 3 - (q4 % 4) * 3 - lift - (1 - e4) * (80 - q4 * 2);
        if (this.stir > 0) x4 += Math.sin(t * 6 + q4) * 1.5;
        c.fillStyle = '#e9c75a'; c.beginPath(); c.arc(x4, Math.min(y4, BOT - 3), 2, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,250,220,.6)'; c.beginPath(); c.arc(x4 - 0.6, Math.min(y4, BOT - 3) - 0.6, 0.6, 0, 7); c.fill();
      }
      lift += 6;
    }
    if (this.extras.vai) {
      var e5 = this.extras.vai.t;
      for (var q5 = 0; q5 < 4; q5++) {
        var x5 = 32 + q5 * 12 + Math.sin(this.seed * 2 + q5) * 3, y5 = BOT - 8 - (q5 % 2) * 7 - lift - (1 - e5) * (70 - q5 * 6);
        if (this.stir > 0) x5 += Math.sin(t * 5 + q5) * 2;
        var yy5 = Math.min(y5, BOT - 8);
        c.fillStyle = 'rgba(250,246,234,.95)'; c.strokeStyle = 'rgba(220,210,185,.9)'; c.lineWidth = 0.8;
        c.beginPath(); c.ellipse(x5, yy5, 6, 5.4, 0, 0, 7); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x5 - 2, yy5 - 2, 1.8, 1.3, -0.4, 0, 7); c.fill();
      }
    }
    if (this.extras.vai) lift += 8;
    if (this.extras.nha_dam) {
      var e6 = this.extras.nha_dam.t;
      for (var q6 = 0; q6 < 10; q6++) {
        var x6 = 27 + (q6 * 31 + 9) % 46, y6 = BOT - 6 - (q6 % 3) * 6 - lift - (1 - e6) * (70 - q6 * 4);
        c.save(); c.translate(x6, Math.min(y6, BOT - 6)); c.rotate(q6 * 0.8 + (this.stir > 0 ? t * 3 : 0));
        c.fillStyle = 'rgba(232,246,228,.62)'; c.strokeStyle = 'rgba(175,214,160,.95)'; c.lineWidth = 0.7;
        roundRect(c, -3.6, -3.6, 7.2, 7.2, 1.6); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-2.4, -2.4, 2.4, 1); c.restore();
      }
      lift += 7;
    }
    if (this.extras.com) {
      var e7 = this.extras.com.t;
      for (var q7 = 0; q7 < 34; q7++) {
        var x7 = 25 + (q7 * 29 + 5) % 50 + Math.sin(this.seed + q7) * 1.5, y7 = BOT - 3 - (q7 % 4) * 2.6 - lift - (1 - e7) * (80 - q7 * 2);
        if (this.stir > 0) x7 += Math.sin(t * 6 + q7) * 1.5;
        c.save(); c.translate(x7, Math.min(y7, BOT - 3)); c.rotate(q7 * 0.9);
        c.fillStyle = q7 % 3 ? '#9cc64a' : '#b9da6a'; c.beginPath(); c.ellipse(0, 0, 2.2, 1.1, 0, 0, 7); c.fill(); c.restore();
      }
      lift += 5;
    }
    if (this.extras.hat_chia) {
      var e9 = this.extras.hat_chia.t, low9 = BOT - 4 - lift, span9 = Math.max(4, Math.min(34, low9 - (surf + 5)));
      for (var q9 = 0; q9 < 46; q9++) {
        var h9 = Math.abs(Math.sin(q9 * 12.9898 + 4.1) * 43758.5453) % 1, v9 = Math.abs(Math.sin(q9 * 78.233 + 1.7) * 24634.6345) % 1;
        var x9 = 29 + h9 * 42, y9 = low9 - v9 * span9 - (1 - e9) * (80 - q9 * 1.4);
        if (this.stir > 0) { x9 += Math.sin(t * 5 + q9) * 2; y9 += Math.cos(t * 4 + q9) * 2; }
        var yy9 = Math.min(y9, BOT - 4);
        c.fillStyle = 'rgba(230,236,240,.45)'; c.beginPath(); c.arc(x9, yy9, 2.3, 0, 7); c.fill();
        c.fillStyle = '#2a2522'; c.beginPath(); c.arc(x9, yy9, 1, 0, 7); c.fill();
      }
    }
    if (this.extras.xi_muoi) {
      var e8 = this.extras.xi_muoi.t;
      for (var q8 = 0; q8 < 3; q8++) {
        var x8 = 36 + q8 * 13 + Math.sin(this.seed * 4 + q8) * 3, y8 = BOT - 6 - (q8 % 2) * 5 - lift - (1 - e8) * (70 - q8 * 8);
        if (this.stir > 0) x8 += Math.sin(t * 5 + q8) * 2;
        var yy8 = Math.min(y8, BOT - 6);
        c.fillStyle = '#7a2622'; c.beginPath(); c.arc(x8, yy8, 4.4, 0, 7); c.fill();
        c.strokeStyle = 'rgba(190,90,80,.8)'; c.lineWidth = 0.7; c.beginPath(); c.arc(x8 - 1, yy8 - 0.5, 2.2, 3.6, 5.6); c.stroke();
        c.fillStyle = 'rgba(255,220,210,.5)'; c.beginPath(); c.arc(x8 - 1.6, yy8 - 1.8, 0.9, 0, 7); c.fill();
      }
    }
    if (this.extras.xi_muoi) lift += 6;
    if (this.extras.mit) {
      var em = this.extras.mit.t;
      for (var qm = 0; qm < 8; qm++) {
        var xm = 29 + (qm * 23 + 5) % 42 + Math.sin(this.seed + qm) * 2, ym = BOT - 6 - (qm % 3) * 6 - lift - (1 - em) * (70 - qm * 5);
        if (this.stir > 0) xm += Math.sin(t * 5 + qm) * 2;
        c.save(); c.translate(xm, Math.min(ym, BOT - 6)); c.rotate(qm * 0.8 + (this.stir > 0 ? t * 2 : 0));
        c.fillStyle = '#f7c948'; c.strokeStyle = 'rgba(217,165,32,.9)'; c.lineWidth = 0.7;
        c.beginPath(); c.ellipse(0, 0, 5.2, 2.2, 0, 0, 7); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,240,180,.8)'; c.fillRect(-3, -0.8, 3, 0.9); c.restore();
      }
      lift += 7;
    }
    if (this.extras.nep_cam) {
      var en = this.extras.nep_cam.t;
      for (var qn = 0; qn < 22; qn++) {
        var xn = 28 + (qn * 17 + 7) % 44 + Math.sin(this.seed * 3 + qn) * 1.5, yn = BOT - 3 - (qn % 4) * 2.6 - lift - (1 - en) * (70 - qn * 2);
        if (this.stir > 0) xn += Math.sin(t * 5 + qn) * 1.5;
        c.save(); c.translate(xn, Math.min(yn, BOT - 3)); c.rotate(qn * 0.9);
        c.fillStyle = qn % 2 ? '#4b1d3f' : '#6b2c58'; c.beginPath(); c.ellipse(0, 0, 2.6, 1.3, 0, 0, 7); c.fill(); c.restore();
      }
      lift += 8;
    }
    if (this.extras.tau_hu) {
      var et = this.extras.tau_hu.t;
      for (var qt = 0; qt < 4; qt++) {
        var xt = 32 + qt * 11 + Math.sin(this.seed * 5 + qt) * 2, yt = BOT - 7 - (qt % 2) * 5 - lift - (1 - et) * (70 - qt * 8);
        if (this.stir > 0) xt += Math.sin(t * 4 + qt) * 2;
        var yyt = Math.min(yt, BOT - 7);
        c.save(); c.translate(xt, yyt); c.rotate((qt - 1.5) * 0.25 + (this.stir > 0 ? Math.sin(t * 3 + qt) * 0.2 : 0));
        c.fillStyle = 'rgba(250,246,235,.95)'; c.strokeStyle = 'rgba(210,198,170,.9)'; c.lineWidth = 0.7;
        roundRect(c, -5, -4, 10, 8, 2.5); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(-3, -2.6, 4, 1); c.restore();
      }
      lift += 9;
    }
    if (this.extras.mang_cut) {
      var ec = this.extras.mang_cut.t;
      for (var qc = 0; qc < 5; qc++) {
        var xc = 31 + qc * 9.5 + Math.sin(this.seed * 6 + qc) * 2, yc = BOT - 6 - (qc % 2) * 4 - lift - (1 - ec) * (70 - qc * 7);
        if (this.stir > 0) xc += Math.sin(t * 5 + qc) * 2;
        c.save(); c.translate(xc, Math.min(yc, BOT - 6)); c.rotate(qc * 0.7 + (this.stir > 0 ? t * 2 : 0));
        c.fillStyle = '#fbfaf6'; c.strokeStyle = 'rgba(200,190,175,.9)'; c.lineWidth = 0.7;
        c.beginPath(); c.ellipse(0, 0, 5, 3.4, 0, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(220,210,195,.9)'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.stroke(); c.restore();
      }
      lift += 6;
    }
    if (this.extras.hat_sen) {
      var es = this.extras.hat_sen.t;
      for (var qs = 0; qs < 9; qs++) {
        var xs = 29 + (qs * 19 + 3) % 42 + Math.sin(this.seed * 2 + qs) * 2, ys = BOT - 5 - (qs % 3) * 5.5 - lift - (1 - es) * (70 - qs * 5);
        if (this.stir > 0) xs += Math.sin(t * 5 + qs) * 2;
        var yys = Math.min(ys, BOT - 5);
        c.fillStyle = '#f5e8c7'; c.strokeStyle = 'rgba(200,180,140,.9)'; c.lineWidth = 0.7;
        c.beginPath(); c.arc(xs, yys, 3.4, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#c9a86a'; c.beginPath(); c.arc(xs + 0.8, yys - 0.8, 0.8, 0, 7); c.fill();
      }
    }
    // lát quả nổi: gừng, đào
    function slices(id, n, col, ring, shape) {
      var ex = self.extras[id]; if (!ex) return;
      for (var i = 0; i < n; i++) {
        var sx = 30 + i * (40 / Math.max(1, n - 1)) + Math.sin(self.seed * 3 + i) * 4;
        var base = self.layers.length ? surf + 5 + i % 2 * 5 : BOT - 6 - i * 3;
        var sy = base - (1 - ex.t) * 60 + Math.sin(t * 1.4 + i * 2) * 0.8;
        c.save(); c.translate(sx, sy); c.rotate(i * 1.1 + Math.sin(t + i) * 0.1 + (self.stir > 0 ? t * 2 : 0));
        c.fillStyle = col;
        if (shape === 'ring') { c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 2.6, 0, 7); c.stroke(); c.strokeStyle = ring; c.lineWidth = 0.6; c.beginPath(); c.arc(0, 0, 1.4, 0, 7); c.stroke(); }
        else if (shape === 'moon') { c.beginPath(); c.arc(0, 0, 6, 0.2, Math.PI - 0.2); c.closePath(); c.fill(); c.fillStyle = ring; c.beginPath(); c.arc(0, 0, 4.2, 0.4, Math.PI - 0.4); c.closePath(); c.fill(); }
        else { c.beginPath(); c.ellipse(0, 0, 5.2, 4.4, 0, 0, 7); c.fill(); c.strokeStyle = ring; c.lineWidth = 0.9; c.stroke(); }
        c.restore();
      }
    }
    slices('gung', 3, '#f1dc96', '#c9a24f', 'round');
    slices('dao', 3, '#ffb27a', '#ffd9b8', 'moon');
    slices('hanh_la', 7, '#4fae3c', '#cfe9b8', 'ring');
    // đá
    this.ice.forEach(function (ic) {
      c.save(); c.translate(ic.x, ic.y); c.rotate(ic.r + Math.sin(t * 1.2 + ic.k) * 0.05 + (self.stir > 0 ? Math.sin(t * 8 + ic.k) * 0.3 : 0));
      var s = ic.s;
      c.fillStyle = 'rgba(240,252,255,.55)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1;
      roundRect(c, -s / 2, -s / 2, s, s, 2.4); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(-s / 2 + 2, -s / 2 + 2, s * 0.35, 1.4);
      c.restore();
    });
    // hạt đường/muối, bọt khí
    this.parts.forEach(function (p) {
      c.globalAlpha = Math.max(0, Math.min(1, p.life)) * (p.bub ? 0.8 : 1);
      c.fillStyle = p.c;
      if (p.bub) { c.strokeStyle = p.c; c.lineWidth = 0.6; c.beginPath(); c.arc(p.x, p.y, p.sz, 0, 7); c.stroke(); }
      else c.fillRect(p.x, p.y, p.sz, p.sz);
    });
    c.globalAlpha = 1 - Math.max(0, this.fly - 0.6) * 2.5;
    c.restore();
    // dòng rót
    if (this.stream) {
      var sp = this.stream, a = Math.min(1, sp.t / 0.08) * Math.min(1, (sp.dur - sp.t) / 0.12);
      c.fillStyle = sp.color; c.globalAlpha = Math.max(0, a);
      var wv2 = Math.sin(t * 30) * 0.6;
      c.beginPath(); c.moveTo(48 + wv2, -40); c.lineTo(53 + wv2, -40); c.lineTo(52.4, surf); c.lineTo(48.6, surf); c.closePath(); c.fill();
      c.globalAlpha = Math.max(0, a) * 0.5; c.beginPath(); c.ellipse(50.5, surf, 7, 1.8, 0, 0, 7); c.fill();
      c.globalAlpha = 1 - Math.max(0, this.fly - 0.6) * 2.5;
    }
    // kem phủ
    var topEx = this.extras.kem || this.extras.cheese || this.extras.trung, eggTop = !this.extras.kem && !this.extras.cheese && !!this.extras.trung, cheeseTop = !this.extras.kem && !!this.extras.cheese;
    if (topEx) {
      var ke = topEx.t, ky = Math.min(surf, BOT - 2) - 1;
      c.save(); c.translate(50, ky); c.scale(ke, ke);
      c.fillStyle = eggTop ? '#f4d98a' : cheeseTop ? '#fbecc0' : '#fffaf0'; c.strokeStyle = eggTop ? '#d9b45a' : (cheeseTop ? '#e2cd8a' : '#eadfc8'); c.lineWidth = 1;
      c.beginPath(); c.ellipse(0, -2, 34, 7, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(-12, -8, 12, 8, 0, 0, 7); c.ellipse(10, -8, 13, 8.5, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(0, -15, 10, 7.5, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-3, -22); c.quadraticCurveTo(2, -30, 3, -21); c.fill();
      if (this.has('muoi') || cheeseTop) { c.fillStyle = '#d9b48a'; for (var m = 0; m < 6; m++) c.fillRect(-10 + m * 4, -14 + (m % 2) * 3, 1.3, 1.3); }
      if (this.has('ca_cao')) { c.fillStyle = '#6a3b24'; for (var m2 = 0; m2 < 8; m2++) c.fillRect(-12 + m2 * 3.2, -12 - (m2 % 3) * 2, 1.4, 1.4); }
      c.restore();
    }
    // bánh flan, vụn Oreo trên mặt ly
    var topY = Math.min(surf, BOT - 2) - 1;
    if (this.extras.banh_flan) {
      var fe = this.extras.banh_flan.t, fx = topEx ? 64 : 50, fy = topY - (topEx ? 10 : 2) - (1 - fe) * 50;
      c.save(); c.translate(fx, fy);
      c.fillStyle = '#f2c652'; c.strokeStyle = '#d9a62a'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(-11, 4); c.lineTo(-8, -7); c.lineTo(8, -7); c.lineTo(11, 4); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#7a3a12'; c.beginPath(); c.moveTo(-8, -7); c.lineTo(8, -7); c.lineTo(7.4, -4.6); c.quadraticCurveTo(0, -3.4, -7.4, -4.6); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,240,180,.8)'; c.fillRect(-8, -1, 4, 1.2); c.restore();
    }
    if (this.extras.oreo) {
      var oe = this.extras.oreo.t, oy = topY - (topEx ? 12 : 1);
      for (var qo = 0; qo < 16; qo++) {
        var hx = Math.abs(Math.sin(qo * 17.13 + 2.3) * 9137.7) % 1, hy = Math.abs(Math.sin(qo * 41.7 + 0.9) * 5711.3) % 1;
        var xo = 30 + hx * 40, yo = oy - hy * (topEx ? 8 : 3) - (1 - oe) * (60 - qo * 2);
        c.fillStyle = qo % 5 ? '#2b2726' : '#f4f0e6';
        c.save(); c.translate(xo, yo); c.rotate(qo); c.fillRect(-1.3, -1, 2.6, 2); c.restore();
      }
    }
    // sả cắm trong ly
    if (this.extras.sa) {
      var se = this.extras.sa.t;
      c.save(); c.translate(30, 40 - (1 - se) * 40); c.rotate(-0.35);
      c.fillStyle = '#9fb34a'; c.fillRect(-2.4, -40, 4.8, 80); c.fillStyle = '#e4eec0'; c.fillRect(-2, 0, 4, 40);
      c.fillStyle = '#7d9433'; c.fillRect(-1, -46, 2, 8); c.restore();
    }
    // thanh quế cắm trong ly
    if (this.extras.que) {
      var qe = this.extras.que.t;
      c.save(); c.translate(70, 36 - (1 - qe) * 40); c.rotate(0.3);
      c.fillStyle = '#8b4a2b'; roundRect(c, -3, -36, 6, 64, 3); c.fill();
      c.fillStyle = '#a35a33'; c.fillRect(-1, -36, 2, 64);
      c.fillStyle = '#c98a5a'; c.beginPath(); c.ellipse(0, -36, 3, 1.4, 0, 0, 7); c.fill(); c.restore();
    }
    // mặt trước ly: viền, ánh sáng
    this.glassPath(c, 0); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.2; c.stroke();
    c.strokeStyle = 'rgba(120,150,170,.35)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath(); c.moveTo(15, 18); c.lineTo(23, 100); c.lineTo(26, 100); c.lineTo(19, 18); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(80, 22); c.lineTo(75, 70); c.lineTo(77, 70); c.lineTo(82, 22); c.closePath(); c.globalAlpha *= 0.6; c.fill(); c.globalAlpha = 1 - Math.max(0, this.fly - 0.6) * 2.5;
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(50, TOP + 0.5, 42, 3, 0, 0, Math.PI * 2); c.stroke();
    // bạc hà ở miệng ly, đào cài miệng ly
    if (this.extras.bac_ha) {
      var be = this.extras.bac_ha.t;
      c.save(); c.translate(80, TOP + 2); c.scale(be, be); c.rotate(-0.2);
      leaf(c, 0, 0, -0.6, 11, '#3fae5a'); leaf(c, 2, 1, 0.5, 10, '#4cc068'); leaf(c, -2, 2, -1.4, 8, '#36a04f');
      c.restore();
    }
    if (this.extras.dao) {
      var de = this.extras.dao.t;
      c.save(); c.translate(16, TOP + 2); c.scale(de, de); c.rotate(0.5);
      c.fillStyle = '#ffb27a'; c.beginPath(); c.arc(0, 0, 9, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(0, 0, 6.5, Math.PI, 0); c.closePath(); c.fill(); c.restore();
    }
    if (this.extras.hoa_cuc) {
      var he = this.extras.hoa_cuc.t;
      for (var hq = 0; hq < 3; hq++) {
        var hx = 34 + hq * 15 + Math.sin(this.seed + hq) * 3;
        var hy = (this.layers.length ? surf + 2 : BOT - 8) - (1 - he) * 50 + Math.sin(t * 1.3 + hq * 2) * 0.8;
        c.save(); c.translate(hx, hy); c.rotate(hq + (this.stir > 0 ? t * 2 : 0));
        c.fillStyle = '#f5d142';
        for (var hp = 0; hp < 10; hp++) { c.save(); c.rotate(hp * Math.PI / 5); c.beginPath(); c.ellipse(4, 0, 3, 1.3, 0, 0, 7); c.fill(); c.restore(); }
        c.fillStyle = '#e08a1e'; c.beginPath(); c.arc(0, 0, 2.4, 0, 7); c.fill(); c.restore();
      }
    }
    if (this.extras.ot) {
      var oe = this.extras.ot.t;
      c.save(); c.translate(24, TOP + 1); c.scale(oe, oe);
      for (var oi = 0; oi < 3; oi++) {
        c.fillStyle = '#e0262b'; c.beginPath(); c.arc(oi * 6 - 6, Math.sin(oi) * 1.5, 2.6, 0, 7); c.fill();
        c.fillStyle = '#ffd9a0'; c.beginPath(); c.arc(oi * 6 - 6, Math.sin(oi) * 1.5, 1.1, 0, 7); c.fill();
      }
      c.restore();
    }
    // muỗng khuấy
    if (this.stir > 0) {
      var ang = t * 7;
      var sx2 = 50 + Math.cos(ang) * 14, sy2 = surf + 18 + Math.sin(ang) * 3;
      c.save(); c.strokeStyle = '#c9ced6'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx2, sy2); c.lineTo(sx2 + 10, -26); c.stroke();
      c.fillStyle = '#dfe3e8'; c.beginPath(); c.ellipse(sx2, sy2, 4, 2.4, 0.3, 0, 7); c.fill(); c.restore();
    }
    // hơi nóng
    if (this.hot() && !this.reduced) {
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.lineCap = 'round';
      for (var w = 0; w < 3; w++) {
        var ph = (t * 0.5 + w / 3) % 1, bx = 34 + w * 16;
        c.globalAlpha = Math.sin(ph * Math.PI) * 0.8;
        c.beginPath(); for (var j = 0; j <= 10; j++) { var yy2 = TOP - 4 - ph * 22 - j * 2, xx = bx + Math.sin(j * 0.7 + t * 2 + w) * 3; j ? c.lineTo(xx, yy2) : c.moveTo(xx, yy2); } c.stroke();
      }
      c.globalAlpha = 1;
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  };
  function leaf(c, x, y, rot, len, col) {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.45, len, 0); c.quadraticCurveTo(len * 0.5, len * 0.45, 0, 0); c.fill();
    c.strokeStyle = 'rgba(30,90,40,.6)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.9, 0); c.stroke(); c.restore();
  }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }

  // ===== Âm thanh tổng hợp (Web Audio) =====
  var Snd = (function () {
    var ac = null, out = null, verb = null, noise = null, sfxOn = true, musOn = true, musT = null, musGain = null, step = 0, muaG = null;
    function ctx() {
      if (ac) return ac;
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        var comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
        var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
        out = ac.createGain(); out.gain.value = 0.55; out.connect(lp); lp.connect(comp); comp.connect(ac.destination);
        // tiếng vang mềm
        verb = ac.createConvolver(); var len = ac.sampleRate * 1.6, b = ac.createBuffer(2, len, ac.sampleRate);
        for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
        verb.buffer = b; var vg = ac.createGain(); vg.gain.value = 0.25; verb.connect(vg); vg.connect(comp);
        noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); var nd = noise.getChannelData(0); for (var k = 0; k < nd.length; k++) nd[k] = Math.random() * 2 - 1;
        musGain = ac.createGain(); musGain.gain.value = 0.0001; musGain.connect(out); musGain.connect(verb);
      } catch (e) { ac = null; }
      return ac;
    }
    function tone(f, t0, dur, vol, type, dest, att) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + (att || 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(dest || out); if (!dest) g.connect(verb);
      o.start(t0); o.stop(t0 + dur + 0.05); return o;
    }
    function hiss(t0, dur, vol, f0, f1, q) {
      var s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
      var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q || 2; bp.frequency.setValueAtTime(f0, t0); bp.frequency.linearRampToValueAtTime(f1, t0 + dur);
      var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.05); g.gain.setValueAtTime(vol, t0 + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(bp); bp.connect(g); g.connect(out); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
    }
    var PENTA = [0, 2, 4, 7, 9];
    function note(n) { var o = Math.floor(n / 5), d = ((n % 5) + 5) % 5; return 261.63 * Math.pow(2, o + PENTA[d] / 12); }
    var api = {
      unlock: function () { if (!ctx()) return; if (ac.state === 'suspended') ac.resume(); if (musOn && !musT) api.music(true); },
      setMus: function (on) { musOn = on; },
      setSfx: function (on) { sfxOn = on; api.mua(!!api.coMua); },
      play: function (name, arg) {
        if (!sfxOn || !ctx() || ac.state !== 'running') return;
        var t = ac.currentTime + 0.01;
        switch (name) {
          case 'pour': hiss(t, 0.7, 0.16, 500, 1400 + (arg || 0) * 120, 3); hiss(t, 0.7, 0.05, 2500, 3200, 1); break;
          case 'ice': for (var i = 0; i < 4; i++) { tone(2100 + Math.random() * 900, t + i * 0.09 + Math.random() * 0.03, 0.18, 0.07, 'sine'); tone(3300 + Math.random() * 600, t + i * 0.09, 0.08, 0.03, 'triangle'); } break;
          case 'sweet': hiss(t, 0.45, 0.06, 4000, 6000, 1.5); break;
          case 'plop': for (var j = 0; j < 3; j++) { var o = tone(380 - j * 40, t + j * 0.07, 0.12, 0.12, 'sine'); o.frequency.exponentialRampToValueAtTime(140, t + j * 0.07 + 0.1); } break;
          case 'cream': hiss(t, 0.5, 0.08, 900, 400, 1.2); tone(520, t + 0.05, 0.2, 0.03); break;
          case 'leaf': tone(880, t, 0.25, 0.06, 'triangle'); tone(1320, t + 0.05, 0.25, 0.04, 'sine'); break;
          case 'stir': for (var k = 0; k < 4; k++) { hiss(t + k * 0.25, 0.22, 0.06, 1200, 2400, 4); tone(2600 + k * 90, t + k * 0.25 + 0.1, 0.1, 0.04); } break;
          case 'trash': hiss(t, 0.6, 0.14, 1600, 300, 2); break;
          case 'tap': tone(660, t, 0.06, 0.05, 'triangle'); break;
          case 'page': hiss(t, 0.32, 0.07, 2600, 900, 0.8); hiss(t + 0.22, 0.2, 0.04, 1800, 700, 0.8); tone(196, t + 0.36, 0.12, 0.03, 'sine'); break;
          case 'no': tone(330, t, 0.12, 0.05, 'triangle'); tone(262, t + 0.08, 0.14, 0.05, 'triangle'); break;
          case 'bell': tone(1568, t, 0.9, 0.09); tone(2093, t + 0.02, 0.8, 0.05); tone(1568, t + 0.22, 0.9, 0.06); break;
          case 'serve': hiss(t, 0.3, 0.05, 700, 1500, 1); tone(784, t + 0.1, 0.3, 0.06); tone(1046, t + 0.2, 0.4, 0.06); break;
          case 'coin': tone(988, t, 0.12, 0.08, 'square', null, 0.004); tone(1319, t + 0.08, 0.35, 0.07, 'square', null, 0.004); break;
          case 'star': tone(note(10 + (arg || 0) * 2), t, 0.5, 0.07); break;
          case 'discover': [0, 2, 4, 5, 7, 9].forEach(function (n, q) { tone(note(10 + n), t + q * 0.09, 0.7, 0.07); tone(note(5 + n), t + q * 0.09, 0.7, 0.025, 'triangle'); }); break;
          case 'buy': tone(659, t, 0.15, 0.07, 'triangle'); tone(988, t + 0.1, 0.3, 0.07, 'triangle'); tone(1319, t + 0.2, 0.45, 0.05); break;
          case 'tim': [[0, 0], [4, .16], [7, .34], [9, .62]].forEach(function (q) { tone(note(7 + q[0]), t + q[1], 1.5, 0.06, 'sine', null, 0.02); tone(note(2 + q[0]), t + q[1], 1.6, 0.02, 'triangle', null, 0.05); }); break;
          case 'day': [0, 4, 7, 9, 12].forEach(function (n, q) { tone(note(5 + n), t + q * 0.16, 1, 0.06); }); break;
        }
      },
      // nhạc nền nhẹ: hộp nhạc ngũ cung, vài nốt rồi nghỉ
      music: function (on) {
        musOn = on;
        if (!ctx()) return;
        var now = ac.currentTime;
        musGain.gain.cancelScheduledValues(now); musGain.gain.setValueAtTime(Math.max(0.0001, musGain.gain.value), now);
        musGain.gain.exponentialRampToValueAtTime(on ? 0.5 : 0.0001, now + 0.8);
        if (on && !musT) {
          var next = ac.currentTime + 0.2;
          var phrase = [[7, 9, 11, 9, 7, 6, 4, null], [6, 7, 9, 7, 4, null, 2, 4], [9, 11, 12, 11, 9, 7, 6, null], [4, 6, 7, 4, 2, null, 4, null]];
          var chords = [[0, 2, 4], [-1, 1, 3], [-2, 0, 2], [-1, 1, 4]];
          musT = setInterval(function () {
            if (!ac || ac.state !== 'running') return;
            while (next < ac.currentTime + 0.6) {
              var bar = Math.floor(step / 8) % 4, b = step % 8, n = phrase[bar][b];
              if (n != null) tone(note(n), next, 1.4, 0.05, 'sine', musGain, 0.01);
              if (b === 0) chords[bar].forEach(function (cn) { tone(note(cn), next, 3.4, 0.018, 'triangle', musGain, 0.4); });
              next += 0.42; step++;
            }
          }, 150);
        }
        if (!on && musT) { clearInterval(musT); musT = null; }
      },
      // tiếng mưa ngoài hiên: rì rào liên tục, thỉnh thoảng giọt rơi trên mái bạt
      mua: function (on) {
        api.coMua = on;
        if (!on || !sfxOn || !ctx()) { if (muaG) { var m = muaG; muaG = null; clearInterval(m.t); m.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.4); m.s.stop(ac.currentTime + 2.5); } return; }
        if (muaG) return;
        var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0.0001; g.gain.setTargetAtTime(0.05, ac.currentTime, 0.8);
        s.connect(f); f.connect(g); g.connect(out); s.start();
        muaG = { s: s, g: g, t: setInterval(function () { if (ac.state === 'running') tone(700 + Math.random() * 900, ac.currentTime + Math.random() * 0.2, 0.05, 0.012 + Math.random() * 0.014, 'sine'); }, 170) };
      },
      suspend: function () { if (ac && ac.state === 'running') ac.suspend(); },
      resume: function () { if (ac && ac.state === 'suspended') ac.resume(); }
    };
    return api;
  })();

  window.PCArt = { ingIcon: ingIcon, custSVG: custSVG, Cup: Cup, Snd: Snd, rgba: rgba };
})();
