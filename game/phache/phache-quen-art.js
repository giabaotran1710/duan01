/* Hình của Khách quen: ba người vẽ riêng (SVG 170x190), mưa ngoài hiên, đồ để lại trên quầy.
   nguoi(id, b, mat, ly): b = lần ghé, mat = cho | ngac | xuc | vui | em (cười nhẹ, nhắm mắt) | lech, ly = màu nước đang cầm (rỗng thì chưa cầm). */
(function () {
'use strict';
var n = 0;
function defs(u, p) {
  return '<defs>' +
    '<radialGradient id="d' + u + '" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="' + p.da[0] + '"/><stop offset=".62" stop-color="' + p.da[1] + '"/><stop offset="1" stop-color="' + p.da[2] + '"/></radialGradient>' +
    '<linearGradient id="t' + u + '" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="' + p.toc[0] + '"/><stop offset=".45" stop-color="' + p.toc[1] + '"/><stop offset="1" stop-color="' + p.toc[2] + '"/></linearGradient>' +
    '<linearGradient id="a' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p.ao[0] + '"/><stop offset=".55" stop-color="' + p.ao[1] + '"/><stop offset="1" stop-color="' + p.ao[2] + '"/></linearGradient>' +
    '<linearGradient id="g' + u + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".25" stop-color="#fff" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient></defs>';
}
// Mắt: tròng có ánh sáng, mí trên đậm. k: độ to
function mat(x, y, k, kieu, mau, nhin) {
  if (kieu === 'xuc' || kieu === 'vui' || kieu === 'em') return '<path d="M' + (x - 6.5 * k) + ' ' + (y + 1.5) + 'q' + 6.5 * k + ' ' + -7.5 * k + ' ' + 13 * k + ' 0" fill="none" stroke="#2a1712" stroke-width="' + 2.5 * k + '" stroke-linecap="round"/>' +
    (kieu === 'xuc' ? '<ellipse cx="' + (x + 5.5 * k) + '" cy="' + (y + 4) + '" rx="1.7" ry="2.3" fill="#dff3ff" opacity=".95"/>' : '');
  var mo = kieu === 'ngac' ? 1.14 : kieu === 'met' ? .66 : 1, w = 5.6 * k, h = 6.8 * k * mo, dx = nhin || 0;
  return '<g class="eye" style="transform-origin:' + x + 'px ' + y + 'px"><ellipse cx="' + x + '" cy="' + y + '" rx="' + w * 1.12 + '" ry="' + h + '" fill="#fffaf4"/>' +
    '<ellipse cx="' + (x + dx) + '" cy="' + (y + .5) + '" rx="' + w * .8 + '" ry="' + h * .86 + '" fill="' + mau + '"/><ellipse cx="' + (x + dx) + '" cy="' + (y + 1) + '" rx="' + w * .42 + '" ry="' + h * .5 + '" fill="#170c08"/>' +
    '<circle cx="' + (x + dx - 1.8 * k) + '" cy="' + (y - 2.2 * k * mo) + '" r="' + 1.7 * k + '" fill="#fff"/><circle cx="' + (x + dx + 1.8 * k) + '" cy="' + (y + 2.4 * k * mo) + '" r="' + .8 * k + '" fill="#fff" opacity=".7"/>' +
    '<path d="M' + (x - w * 1.25) + ' ' + (y - h * .35) + 'Q' + x + ' ' + (y - h * 1.32) + ' ' + (x + w * 1.25) + ' ' + (y - h * .35) + '" fill="none" stroke="#2a1712" stroke-width="' + 2.3 * k + '" stroke-linecap="round"/></g>';
}
function mieng(x, y, kieu, rang) {
  if (kieu === 'xuc' || kieu === 'vui') return '<path d="M' + (x - 10) + ' ' + y + 'Q' + x + ' ' + (y + 3) + ' ' + (x + 10) + ' ' + y + 'Q' + (x + 6) + ' ' + (y + 12) + ' ' + x + ' ' + (y + 12) + 'Q' + (x - 6) + ' ' + (y + 12) + ' ' + (x - 10) + ' ' + y + 'z" fill="#7d2430"/><path d="M' + (x - 7.5) + ' ' + (y + 1.2) + 'Q' + x + ' ' + (y + 3.6) + ' ' + (x + 7.5) + ' ' + (y + 1.2) + 'l-1 3.2Q' + x + ' ' + (y + 6) + ' ' + (x - 6.5) + ' ' + (y + 4.4) + 'z" fill="#fff"/>' +
    (rang ? '<path d="M' + (x - 1) + ' ' + (y + 2) + 'h4.2v3.6h-4.2z" fill="#5d1822"/>' : '') + '<path d="M' + (x - 5) + ' ' + (y + 10) + 'q5 -4 10 0q-5 3.6 -10 0" fill="#f08a8f"/>';
  if (kieu === 'ngac') return '<ellipse cx="' + x + '" cy="' + (y + 4) + '" rx="3.8" ry="4.8" fill="#7d2430"/><path d="M' + (x - 2) + ' ' + (y + 7) + 'q2 -2 4 0" stroke="#f08a8f" stroke-width="1.8" fill="none"/>';
  if (kieu === 'lech') return '<path d="M' + (x - 7) + ' ' + (y + 4) + 'q3.5 -4 7 -1t7 -1" stroke="#8c3a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  if (kieu === 'met') return '<path d="M' + (x - 6) + ' ' + (y + 4) + 'q6 -2.6 12 0" stroke="#8c3a3a" stroke-width="2.3" fill="none" stroke-linecap="round"/>';
  return '<path d="M' + (x - 7) + ' ' + (y + 1.5) + 'q7 5 14 0" stroke="#8c3a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
}
function ho(x1, x2, y, o) { return '<g fill="#f4766f" opacity="' + o + '"><ellipse cx="' + x1 + '" cy="' + y + '" rx="8" ry="4.6"/><ellipse cx="' + x2 + '" cy="' + y + '" rx="8" ry="4.6"/></g>'; }
// Ly trong tay, hai bàn tay ôm hai bên
function ly(u, x, y, mau, nong, da, vien) {
  var s = '<g class="lyc"><path d="M' + (x - 14) + ' ' + y + 'h28l-3.4 34a4 4 0 0 1-4 3.6h-13.2a4 4 0 0 1-4-3.6z" fill="#f4fbff" opacity=".9"/><path d="M' + (x - 13) + ' ' + (y + 7) + 'h26l-2.8 26.4a3.4 3.4 0 0 1-3.4 3h-13.6a3.4 3.4 0 0 1-3.4-3z" fill="' + mau + '"/><ellipse cx="' + x + '" cy="' + (y + 7) + '" rx="13" ry="2.6" fill="#fff" opacity=".35"/>';
  if (vien) s += '<g fill="#fff" opacity=".62"><rect x="' + (x - 9) + '" y="' + (y + 5) + '" width="8" height="8" rx="2" transform="rotate(-12 ' + (x - 5) + ' ' + (y + 9) + ')"/><rect x="' + (x + 1) + '" y="' + (y + 7) + '" width="7" height="7" rx="2" transform="rotate(16 ' + (x + 4) + ' ' + (y + 10) + ')"/></g>';
  s += '<path d="M' + (x - 14) + ' ' + y + 'h28l-3.4 34a4 4 0 0 1-4 3.6h-13.2a4 4 0 0 1-4-3.6z" fill="url(#g' + u + ')"/>';
  if (nong) s += '<g class="khoi" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M' + (x - 6) + ' ' + (y - 5) + 'q-5 -7 0 -12t0 -12"/><path d="M' + (x + 5) + ' ' + (y - 4) + 'q5 -7 0 -13t0 -11"/></g>';
  s += '</g>';
  [-1, 1].forEach(function (k) {
    var hx = x + k * 13, hy = y + 21;
    s += '<g><path d="M' + (hx + k * 7) + ' ' + (hy - 9) + 'q' + -k * 9 + ' -3 ' + -k * 13 + ' 2q' + -k * 3 + ' 3 0 5q' + -k * 4 + ' 1.5 ' + -k + ' 5q' + -k * 3 + ' 2 0 4.6q' + -k + ' 4 ' + k * 6 + ' 5q' + k * 8 + ' 1 ' + k * 9 + ' -8q0 -9 ' + -k + ' -13.6z" fill="url(#d' + u + ')" stroke="' + da + '" stroke-width="1"/>' +
      '<path d="M' + (hx - k * 5) + ' ' + (hy - 2) + 'h' + k * 6 + 'M' + (hx - k * 6) + ' ' + (hy + 3) + 'h' + k * 6 + '" stroke="' + da + '" stroke-width="1.1" stroke-linecap="round"/></g>';
  });
  return s;
}
function mu(u, p) { return '<path d="M73 112v18q12 12 24 0v-18z" fill="' + p.da[2] + '"/>'; }
function cam(x, r) { return 'M' + (x - r) + ' 74C' + (x - r - 1) + ' 98 ' + (x - r * .62) + ' 119 ' + x + ' 122C' + (x + r * .62) + ' 119 ' + (x + r + 1) + ' 98 ' + (x + r) + ' 74C' + (x + r) + ' 40 ' + (x - r) + ' 40 ' + (x - r) + ' 74z'; }

function na(u, b, m, L) {
  var uot = b === 0, hoc = b === 1 || b === 3, p = { da: ['#ffe6cd', '#f8cfa9', '#dda077'], toc: ['#6b4433', '#36201a', '#1b0e0c'],
    ao: uot ? ['#ffe27a', '#f7bf2e', '#d58f12'] : hoc ? ['#ffffff', '#f0f3f8', '#c3cede'] : ['#ff9dbb', '#f3688f', '#c73f69'] };
  var s = defs(u, p), rang = b >= 1, tayAo = 'url(#a' + u + ')';
  if (b === 4) s += me() + '<g transform="translate(24 6)">';
  s += '<path d="M40 82C24 92 20 116 27 ' + (uot ? 146 : 128) + 'q6 5 12 0q5 -20 12 -36zM130 82c16 10 20 34 13 ' + (uot ? 64 : 46) + 'q-6 5 -12 0q-5 -20 -12 -36z" fill="url(#t' + u + ')"/>';
  s += '<path d="M33 98q5 5 12 3M137 98q-5 5 -12 3" stroke="' + (uot ? '#ff7aa0' : '#ffd23f') + '" stroke-width="6" stroke-linecap="round"/>';
  s += '<path d="M30 190C30 152 48 132 73 128Q85 137 97 128C122 132 140 152 140 190z" fill="' + tayAo + '"/>' + mu(u, p);
  if (uot) s += '<path d="M66 129Q85 150 104 129L112 134Q104 154 85 157Q66 154 58 134z" fill="#ffd95c" stroke="#c98a14" stroke-width="1.4"/><path d="M85 157v33" stroke="#c98a14" stroke-width="1.6"/><g fill="#fff7d8" stroke="#c98a14"><circle cx="90" cy="168" r="2.6"/><circle cx="90" cy="183" r="2.6"/></g>';
  else if (hoc) s += '<path d="M66 130L85 150L104 130L112 136L92 158L85 150L78 158L58 136z" fill="#fff" stroke="#b9c5d6" stroke-width="1.3"/><path d="M72 135Q85 152 98 135L104 141Q94 156 87 156L96 176L84 170L74 178L80 156Q72 152 66 141z" fill="#e23b3b"/><path d="M80 156q5 4 8 0" stroke="#a51f24" stroke-width="2" fill="none"/>';
  else s += '<path d="M64 131Q85 152 106 131" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#ffd8e4" opacity=".75"><circle cx="58" cy="165" r="4"/><circle cx="112" cy="165" r="4"/><circle cx="72" cy="180" r="4"/><circle cx="99" cy="180" r="4"/></g>';
  s += '<ellipse cx="42" cy="86" rx="6" ry="9" fill="' + p.da[1] + '"/><ellipse cx="128" cy="86" rx="6" ry="9" fill="' + p.da[1] + '"/><path d="' + cam(85, 43) + '" fill="url(#d' + u + ')"/>';
  // mái thưa, ướt thì bết thành lọn
  s += '<path d="M40 82C33 34 60 21 87 21C117 21 138 36 130 82C127 70 122 62 116 57' + (uot ? 'L112 74L104 55L97 72L90 53L80 76L74 54L64 74L60 56' : 'Q111 66 107 56Q98 66 92 55Q84 68 77 55Q69 67 62 55Q58 64 54 58') + 'C47 64 43 72 40 82z" fill="url(#t' + u + ')"/>';
  s += '<path d="M56 42Q70 28 90 30M62 48Q76 36 96 37" stroke="#a27561" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"/><path d="M85 22v14" stroke="#1b0e0c" stroke-width="1.6" opacity=".6"/>';
  if (uot) s += '<g class="giot" fill="#cdeaff" stroke="#7fb8dd" stroke-width=".7"><path d="M112 74q-4 7 0 8q4 -1 0 -8"/><path d="M33 146q-4 7 0 8q4 -1 0 -8"/><path d="M80 77q-3.4 6 0 7q3.4 -1 0 -7"/></g>';
  else s += '<path d="M116 40l5 6l7 -2l-3 7l5 5l-8 0l-3 7l-3 -7l-8 0l6 -5l-3 -7l7 2z" transform="translate(12 -2) scale(.86)" fill="#ffd23f" stroke="#d79a10" stroke-width="1"/>';
  var k = m === 'cho' || m === 'lech' ? 'cho' : m;
  s += '<path d="M60 73q7 ' + (uot && m === 'cho' ? '-5 14 -5' : '-6 14 -2') + 'M96 ' + (uot && m === 'cho' ? 68 : 71) + 'q7 ' + (uot && m === 'cho' ? '0 14 5' : '-4 14 2') + '" stroke="#4a2c20" stroke-width="2.3" fill="none" stroke-linecap="round"/>';
  s += mat(67, 88, 1.18, k, '#5a3321', b === 0 && m === 'cho' ? 2 : 0) + mat(103, 88, 1.18, k, '#5a3321', b === 0 && m === 'cho' ? 2 : 0) + ho(55, 115, 101, m === 'xuc' ? .55 : .34);
  s += '<path d="M83 96q2 2.4 4.6 0" stroke="#c98259" stroke-width="1.9" fill="none" stroke-linecap="round"/>' + mieng(85, 103, m === 'cho' && uot ? 'met' : m, rang);
  return s + tay(u, tayAo, p, L, 45, 125) + (b === 4 ? '</g>' : '');
}
function me() { // mẹ Na đứng sau, áo công nhân
  var u = 'me' + (++n), p = { da: ['#ffdcc0', '#eebd97', '#c98d67'], toc: ['#5b3b2e', '#2e1b16', '#180c0a'], ao: ['#7fa8d6', '#4f7db3', '#345b8c'] };
  return '<g transform="translate(-36 -36) scale(.98)">' + defs(u, p) + '<path d="M44 74q-10 40 2 62h78q12 -26 2 -62z" fill="url(#t' + u + ')"/><path d="M24 210C24 158 46 136 73 130Q85 140 97 130C126 136 146 158 146 210z" fill="url(#a' + u + ')"/>' + mu(u, p) +
    '<path d="M68 130L85 152L102 130L110 137L96 160L85 152L74 160L60 137z" fill="#6f9acb" stroke="#345b8c" stroke-width="1.3"/><path d="' + cam(85, 36) + '" fill="url(#d' + u + ')"/>' +
    '<path d="M47 84C42 38 62 26 86 26C112 26 128 40 123 84C120 68 112 56 98 48C84 60 60 62 47 84z" fill="url(#t' + u + ')"/>' + mat(71, 88, .9, 'vui') + mat(99, 88, .9, 'vui') + ho(62, 108, 99, .3) + mieng(85, 103, 'cho') + '</g>';
}
function khoa(u, b, m, L) {
  var som = b === 2 || b === 3, met = b === 0, p = { da: ['#f8d3ad', '#e3ae82', '#b87c54'], toc: ['#5a5560', '#2a272e', '#131116'],
    ao: som ? ['#ffffff', '#e9eff7', '#b7c5d8'] : b === 4 ? ['#6fae9c', '#3f8674', '#265d50'] : ['#ffa873', '#ee7a45', '#b94f23'] };
  var s = defs(u, p), A = 'url(#a' + u + ')';
  s += '<path d="M18 190C19 154 42 137 72 131Q85 142 98 131C128 137 151 154 152 190z" fill="' + A + '"/>' + mu(u, p);
  if (som) s += '<path d="M67 130L85 151L103 130L113 137L95 163L85 151L75 163L57 137z" fill="#fff" stroke="#a9b8cc" stroke-width="1.3"/>' + (b === 3 ? '<g transform="rotate(7 85 155)"><path d="M80 152h10l3 9l-4 29h-8l-4 -29z" fill="#34548f"/><path d="M80 166l12 6M79 178l11 6" stroke="#6f90cc" stroke-width="2"/></g>' : '<path d="M85 152v38" stroke="#a9b8cc" stroke-width="1.6"/><g fill="#a9b8cc"><circle cx="85" cy="168" r="1.8"/><circle cx="85" cy="182" r="1.8"/></g>');
  else if (b === 4) s += '<path d="M66 131Q85 153 104 131" stroke="#265d50" stroke-width="5" fill="none"/><path d="M42 141q-3 26 0 49M128 141q3 26 0 49" stroke="#7a4a2a" stroke-width="10" fill="none"/><path d="M40 141q-3 26 0 49M126 141q3 26 0 49" stroke="#a96d43" stroke-width="3" fill="none"/>';
  else s += '<path d="M54 137Q62 122 72 126Q85 150 98 126Q108 122 116 137Q104 160 85 160Q66 160 54 137z" fill="#f58a55" stroke="#b94f23" stroke-width="1.4"/><path d="M76 156l-2 24M94 156l2 22" stroke="#fff3e6" stroke-width="2.6" stroke-linecap="round"/>';
  s += '<ellipse cx="45" cy="84" rx="6" ry="9" fill="' + p.da[1] + '"/><ellipse cx="125" cy="84" rx="6" ry="9" fill="' + p.da[1] + '"/><path d="' + cam(85, 39) + '" fill="url(#d' + u + ')"/>';
  s += som ? '<path d="M44 80C36 40 56 18 90 19C122 20 134 44 126 80C123 70 121 62 117 56C100 60 74 58 62 46C60 58 48 64 44 80z" fill="url(#t' + u + ')"/><path d="M66 36Q86 26 110 38M72 43Q90 35 114 47" stroke="#8d8896" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/>'
    : '<path d="M43 82C34 62 38 46 45 40L36 34L52 31L51 19L64 25L72 11L82 21L97 9L101 21L117 16L115 29L131 33L124 41C134 50 135 66 127 82C125 70 122 64 118 59L113 69L105 55L96 67L87 53L78 68L69 54L60 69L55 59C49 65 45 73 43 82z" fill="url(#t' + u + ')"/><path d="M58 40Q70 28 84 31M92 29Q106 29 114 42" stroke="#8d8896" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/>';
  s += '<path d="M59 74q8 ' + (met ? '-1 15 1' : '-6 15 -3') + 'M96 ' + (met ? 75 : 71) + 'q7 ' + (met ? '-2 15 -1' : '-3 15 3') + '" stroke="#26222a" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
  var k = m === 'cho' && met ? 'met' : m === 'lech' ? 'met' : m;
  s += mat(68, 87, 1, k, '#3f2c22') + mat(102, 87, 1, k, '#3f2c22');
  if (met) s += '<path d="M61 96q7 4.6 14 0M95 96q7 4.6 14 0" stroke="#9a6a66" stroke-width="2.4" fill="none" opacity=".65" stroke-linecap="round"/>';
  s += '<g fill="#fff" fill-opacity=".1" stroke="#3a3340" stroke-width="2.2"><rect x="55" y="77" width="26" height="21" rx="9"/><rect x="89" y="77" width="26" height="21" rx="9"/><path d="M81 85q4 -3 8 0M55 84l-9 -2M115 84l9 -2" fill="none"/></g><path d="M60 82l6 -3M94 82l6 -3" stroke="#fff" stroke-width="2" opacity=".8" stroke-linecap="round"/>';
  s += ho(58, 112, 102, m === 'xuc' ? .42 : b === 2 ? .5 : .18) + '<path d="M84 90q5 8 -1 10" stroke="#a86a45" stroke-width="2" fill="none" stroke-linecap="round"/>' + mieng(85, 107, m === 'cho' && (met || b === 3) ? 'met' : m);
  if (b === 2) s += '<g transform="translate(140 118) rotate(14)"><path d="M0 72V24" stroke="#3f8a45" stroke-width="3"/><path d="M0 46q-12 -2 -13 -11q12 0 13 11" fill="#4d9f52"/><path d="M0 26c-14 -4 -13 -20 -6 -23c3 -4 11 -4 14 0c7 4 6 20 -8 23z" fill="#e0344c"/><path d="M-6 6q6 6 13 0M-8 13q8 7 16 -1" stroke="#a31d33" stroke-width="1.8" fill="none"/></g>';
  return s + tay(u, A, p, L, 37, 133);
}
function duyen(u, b, m, L) {
  var nha = b === 4, met = b === 1 || b === 3, p = { da: ['#ffdfc2', '#efc19a', '#c58c66'], toc: ['#5d4a4c', '#2b1f24', '#130c10'],
    ao: nha ? ['#fff3da', '#f7d7a0', '#d6a45c'] : ['#a6e3dc', '#57b5ad', '#2f827d'] };
  var s = defs(u, p), A = 'url(#a' + u + ')';
  if (nha) s += '<path d="M42 70C30 110 34 140 42 158Q60 150 60 120L112 118Q112 150 130 156C138 138 140 108 128 70z" fill="url(#t' + u + ')"/>';
  else s += '<path d="M68 26C62 6 78 -1 88 1C104 2 110 14 102 27z" fill="url(#t' + u + ')"/><path d="M74 13Q86 5 98 12M72 20Q86 12 100 19" stroke="#8a7478" stroke-width="1.8" fill="none" opacity=".7"/>';
  s += '<path d="M24 190C25 154 46 137 73 131Q85 141 97 131C124 137 145 154 146 190z" fill="' + A + '"/>' + mu(u, p);
  if (nha) s += '<path d="M62 134Q85 158 108 134" stroke="#fff" stroke-width="5" fill="none"/>' + [[50, 160], [116, 158], [62, 180], [104, 180], [84, 168]].map(function (c) { return '<g transform="translate(' + c + ')" fill="#e8654f"><circle cy="-3.4" r="2.7"/><circle cx="3.3" cy="-1" r="2.7"/><circle cx="2" cy="2.8" r="2.7"/><circle cx="-2" cy="2.8" r="2.7"/><circle cx="-3.3" cy="-1" r="2.7"/><circle r="1.8" fill="#ffd95c"/></g>'; }).join('');
  else s += '<path d="M64 132L85 160L106 132L114 137L85 176L56 137z" fill="#d9f5f1" stroke="#2f827d" stroke-width="1.3"/><path d="M85 176v14" stroke="#2f827d" stroke-width="1.5"/><g transform="translate(116 158)"><path d="M0 -8v6" stroke="#b8862b" stroke-width="2.4"/><circle cy="5" r="7" fill="#fffdf2" stroke="#d3a03a" stroke-width="2.2"/><path d="M0 5v-4M0 5l3 1.6" stroke="#5b4520" stroke-width="1.4" stroke-linecap="round"/></g>';
  if (b === 1) s += '<path d="M24 190C25 156 44 139 62 134L70 190zM146 190C145 156 126 139 108 134L100 190z" fill="#8c6a9a"/><path d="M62 134L70 190M108 134L100 190" stroke="#6a4c78" stroke-width="2.4"/>';
  s += '<ellipse cx="46" cy="85" rx="5.6" ry="8.6" fill="' + p.da[1] + '"/><ellipse cx="124" cy="85" rx="5.6" ry="8.6" fill="' + p.da[1] + '"/><path d="' + cam(85, 38) + '" fill="url(#d' + u + ')"/><g fill="#f6d36b" stroke="#b8862b" stroke-width=".8"><circle cx="46" cy="96" r="2.4"/><circle cx="124" cy="96" r="2.4"/></g>';
  s += '<path d="M44 84C36 42 58 23 86 23C114 23 134 42 126 84C124 68 116 56 104 47C90 60 62 58 50 68C47 72 45 78 44 84z" fill="url(#t' + u + ')"/><path d="M58 44Q74 31 94 34M56 52Q74 42 96 42M108 40Q120 50 122 64" stroke="#8a7478" stroke-width="2.2" fill="none" opacity=".55" stroke-linecap="round"/><path d="M96 26Q104 36 104 46" stroke="#d8d2d2" stroke-width="2" fill="none" opacity=".75"/>';
  if (met) s += '<path d="M48 70q-7 14 -2 30M122 72q7 12 3 26" stroke="#2b1f24" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  s += '<path d="M60 75q7 -5 15 -2M95 73q8 -3 15 2" stroke="#3b2a2c" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  var k = m === 'cho' && met || m === 'lech' ? 'met' : m;
  s += mat(68, 88, .98, k, '#4d3024') + mat(102, 88, .98, k, '#4d3024') + '<path d="M59 95q8 3.6 15 .6M96 95.6q8 3 15 -.6" stroke="#b98260" stroke-width="1.5" fill="none" opacity=".7" stroke-linecap="round"/>';
  s += ho(58, 112, 102, m === 'xuc' ? .42 : .24) + '<path d="M83 91q-3.4 7 2.4 8.4" stroke="#b97c55" stroke-width="1.9" fill="none" stroke-linecap="round"/>' + mieng(85, 106, m === 'cho' && met ? 'met' : m) + (m === 'cho' && !met ? '' : '');
  return s + tay(u, A, p, L, 42, 128);
}
var da = '#b87c54';
function tay(u, A, p, L, x1, x2) {
  da = p.da[2];
  if (!L) return '';
  return '<path d="M' + (x1 - 12) + ' 190Q' + (x1 - 6) + ' 160 ' + (x1 + 26) + ' 168L' + (x1 + 30) + ' 190zM' + (x2 + 12) + ' 190Q' + (x2 + 6) + ' 160 ' + (x2 - 26) + ' 168L' + (x2 - 30) + ' 190z" fill="' + A + '" stroke="' + p.ao[2] + '" stroke-width="1.2"/>' + ly(u, 85, 145, L.mau, L.nong, da, L.vien);
}
var VE = { na: na, khoa: khoa, duyen: duyen };
function nguoi(id, b, m, L) { var u = 'q' + (++n); return '<svg viewBox="0 -14 170 204" aria-hidden="true">' + VE[id](u, b, m || 'cho', L) + '</svg>'; }

// Đồ để lại trên quầy (khung 60x60, đứng ở đáy)
var VAT = {
  na_a: '<g transform="rotate(-4 30 34)"><rect x="6" y="12" width="48" height="42" rx="2" fill="#fffdf4" stroke="#d9c7a4"/><rect x="24" y="8" width="13" height="7" fill="#ffd95c" opacity=".85"/><g fill="none" stroke-linecap="round" stroke-width="2.2"><path d="M9 49q20 -5 42 0" stroke="#5fae63"/><circle cx="18" cy="27" r="5" stroke="#345b8c"/><path d="M18 32v11M12 37h12M18 43l-4 6M18 43l4 6" stroke="#345b8c"/><circle cx="31" cy="33" r="4" stroke="#e24a78"/><path d="M31 37v8M26 40h10M31 45l-3 5M31 45l3 5" stroke="#e24a78"/><circle cx="44" cy="27" r="5" stroke="#2f8f74"/><path d="M44 32v11M38 36h12M44 43l-3 6M44 43l4 6" stroke="#2f8f74"/><path d="M48 17l4 -3M46 15v-3" stroke="#f0a52a"/></g></g>',
  na_b: '<path d="M5 34L30 38L55 34L45 53H15z" fill="#fff" stroke="#9fb4cc" stroke-width="1.3"/><path d="M30 14L44 36L30 38L16 36z" fill="#eaf2fb" stroke="#9fb4cc" stroke-width="1.3"/><path d="M30 14V38L16 36z" fill="#cfdeee"/><path d="M5 34L30 38L15 53z" fill="#dbe7f3"/><path d="M12 42h12M15 47h11" stroke="#8aa2c0" stroke-width="1"/>',
  na_c: '<g transform="rotate(-12 30 42)"><path d="M14 42L3 33V51zM46 42L57 33V51z" fill="#ffe66b" stroke="#c99a14" stroke-width="1.2"/><ellipse cx="30" cy="42" rx="17" ry="11" fill="#ffd22e" stroke="#c99a14" stroke-width="1.2"/><path d="M20 34q10 8 6 18M32 31q9 10 5 21" stroke="#fff8d0" stroke-width="3.4" fill="none"/><ellipse cx="23" cy="37" rx="5" ry="2" fill="#fff" opacity=".7"/></g>',
  khoa_a: '<rect x="5" y="10" width="50" height="43" rx="1.5" fill="#24528c" stroke="#163760"/><g stroke="#4d7db8" stroke-width=".6"><path d="M5 20h50M5 30h50M5 40h50M15 10v43M25 10v43M35 10v43M45 10v43"/></g><g fill="none" stroke="#eaf4ff" stroke-width="1.5"><path d="M13 47V27h34v20z"/><path d="M10 27l4 -8h32l4 8q-3 4 -6.7 0q-3.3 4 -6.6 0q-3.4 4 -6.7 0q-3.3 4 -6.6 0q-3.4 4 -6.7 0q-3.7 4 -6.7 0z"/><path d="M18 47V35h9v12M32 35h11v7H32z"/></g>',
  khoa_b: '<g transform="rotate(-24 30 46)"><path d="M6 42h38v8H6z" fill="#f2b233"/><path d="M6 42h38v2.600H6z" fill="#ffd36e"/><path d="M6 47.400h38V50H6z" fill="#c98516"/><path d="M44 42l11 4l-11 4z" fill="#f3d8b0"/><path d="M51.5 44.700l3.5 1.300l-3.5 1.300z" fill="#2b2b2b"/><rect x="2" y="42" width="5" height="8" rx="2" fill="#ef7f8d"/><path d="M7 42h2.500v8H7z" fill="#b9c0c8"/></g>',
  khoa_c: '<g transform="rotate(-9 30 40)"><path d="M5 26h50v8a4 4 0 0 0 0 8v9H5v-9a4 4 0 0 0 0 -8z" fill="#fdf0cf" stroke="#cda96a"/><path d="M41 27v23" stroke="#cda96a" stroke-dasharray="2.5 2.5"/><rect x="10" y="30" width="26" height="5" rx="1" fill="#2f8f74"/><path d="M11 41q3 -4 5 0t5 0M23 41q3 -4 5 0t6 -1M12 46h16" stroke="#4a5f8c" stroke-width="1.5" fill="none"/></g>',
  duyen_a: '<path d="M22 10h16v7H22z" fill="#d3a03a"/><path d="M22 10h16v2.500H22z" fill="#f7dc8a"/><path d="M30 17v6" stroke="#b8862b" stroke-width="3.5"/><circle cx="30" cy="38" r="16" fill="#d3a03a"/><circle cx="30" cy="38" r="16" fill="none" stroke="#8f6418"/><circle cx="30" cy="38" r="12.5" fill="#fffdf2"/><path d="M30 38V29M30 38l6 4" stroke="#4a3514" stroke-width="2" stroke-linecap="round"/><path d="M30 27.500v2M30 46.500v2M19.5 38h2M38.5 38h2" stroke="#8f6418" stroke-width="1.5"/><path d="M21 32q3 -6 9 -6.5" stroke="#fff" stroke-width="2.2" fill="none"/>',
  duyen_b: '<path d="M15 38h30l-4 16H19z" fill="#d0714a"/><path d="M13 35h34v6H13z" fill="#e58a60"/><path d="M19 41h6l-1 13h-3z" fill="#f0a883" opacity=".6"/><g stroke="#3b7a55" stroke-width=".8"><path d="M30 35Q12 33 10 22Q24 21 30 35M30 35Q48 33 50 22Q36 21 30 35" fill="#6fb588"/><path d="M30 35Q16 26 20 13Q31 18 30 35M30 35Q44 26 40 13Q29 18 30 35" fill="#8acb9f"/><path d="M30 35Q22 22 30 12Q38 22 30 35" fill="#aee0bc"/></g><path d="M30 12q1.5 2 1.5 4M20 13l2 3M40 13l-2 3" stroke="#e8799a" stroke-width="1.8" fill="none"/>',
  duyen_c: '<path d="M8 26h40v28H8z" fill="#fff" stroke="#c4ccd4"/><path d="M8 26l5 -7h40l-5 7z" fill="#e8edf2" stroke="#c4ccd4"/><path d="M48 26l5 -7v27l-5 8z" fill="#cfd7df"/><path d="M25 31h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#e2483f"/><g transform="rotate(-20 40 16)"><rect x="26" y="11" width="28" height="9" rx="4.5" fill="#f0bd94" stroke="#c98d62" stroke-width=".8"/><rect x="35" y="11" width="10" height="9" fill="#fbe3cc"/></g>'
};
function vat(id) { return '<svg viewBox="0 0 60 56" aria-hidden="true"><ellipse cx="30" cy="53.5" rx="22" ry="2.5" fill="#3a1d0e" opacity=".28"/>' + VAT[id] + '</svg>'; }

// Mưa ngoài hiên: vẽ ba lớp xa gần, hạt vỡ trên mặt quầy
function Mua(cv) {
  var g = cv.getContext('2d'), h = [], vo = [], chay = 0, W = 0, H = 0, d = 1, t0 = 0;
  function cat() { d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; }
  function ve(t) {
    if (!chay) return;
    var dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t;
    if (cv.clientWidth !== W || cv.clientHeight !== H) cat();
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round';
    var day = H * .77;
    h.forEach(function (r) {
      r.y += (420 + r.z * 420) * dt; r.x -= (420 + r.z * 420) * dt * .16;
      if (r.y > (r.z > .66 ? day : H * .74)) { if (r.z > .66) vo.push({ x: r.x, t: 0 }); r.y = -20 - Math.random() * 60; r.x = Math.random() * W * 1.2; }
      var l = 8 + r.z * 16; g.strokeStyle = 'rgba(214,232,255,' + (.16 + r.z * .4) + ')'; g.lineWidth = .7 + r.z * 1.1;
      g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + l * .16, r.y - l); g.stroke();
    });
    vo = vo.filter(function (v) { v.t += dt * 4; if (v.t > 1) return false; g.strokeStyle = 'rgba(226,240,255,' + .7 * (1 - v.t) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(v.x, day + 2, 1 + v.t * 7, .6 + v.t * 2, 0, 0, 7); g.stroke(); return true; });
    if (chay > 0) requestAnimationFrame(ve);
  }
  this.bat = function (tinh) { if (chay) return; cv.hidden = false; cat(); h = []; for (var i = 0; i < 90; i++) h.push({ x: Math.random() * W * 1.2, y: Math.random() * H, z: Math.random() }); chay = tinh ? -1 : 1; requestAnimationFrame(ve); };
  this.tat = function () { chay = 0; cv.hidden = true; vo = []; };
}
window.PCQuenArt = { nguoi: nguoi, vat: vat, Mua: Mua };
})();
