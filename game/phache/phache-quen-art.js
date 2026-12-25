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
function tai(p, x, r) { return '<ellipse cx="' + (85 - r - 1) + '" cy="85" rx="5.8" ry="8.8" fill="' + p.da[1] + '"/><ellipse cx="' + (85 + r + 1) + '" cy="85" rx="5.8" ry="8.8" fill="' + p.da[1] + '"/>'; }
function nhan(p, sau) { // nếp nhăn tuổi già
  return '<g stroke="' + p.da[2] + '" fill="none" stroke-linecap="round" stroke-width="1.5" opacity=".75"><path d="M52 90l-5 -2M52 94l-5 2M118 90l5 -2M118 94l5 2M60 97q8 4 15 1M95 98q8 3 15 -1"/><path d="M69 101q-6 6 -5 12M101 101q6 6 5 12"/>' + (sau ? '<path d="M66 64q19 -4 38 0M70 58q15 -3 30 0"/>' : '') + '</g>';
}
function nonLa(u) { return '<defs><linearGradient id="n' + u + '" x1="0" x2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset=".5" stop-color="#ecd08d"/><stop offset="1" stop-color="#bf9348"/></linearGradient></defs><path d="M10 66Q50 34 83 -7q2 -3 4 0Q120 34 160 66Q85 84 10 66z" fill="url(#n' + u + ')" stroke="#a67c38" stroke-width="1.4"/><g fill="none" stroke="#b48a45" stroke-width="1" opacity=".75"><path d="M25 56Q85 71 145 56M39 45Q85 57 131 45M53 32Q85 41 117 32M66 18Q85 24 104 18"/><path d="M85 -6L48 71M85 -6L122 71M85 -6V74" opacity=".5"/></g><path d="M10 66Q85 84 160 66Q85 76 10 66z" fill="#8f6a2c" opacity=".55"/>'; }

function ngan(u, b, m, L) {
  var p = { da: ['#ffe6d0', '#f6caa6', '#cf9772'], toc: ['#a8714c', '#6e3f27', '#432312'], ao: [['#c9f0dc', '#7ccdaa', '#469a78'], ['#ffd9b0', '#f3a766', '#c67634'], ['#d8d2ff', '#a99be8', '#7566ba'], ['#c8d8f5', '#88a5dc', '#5673ad'], ['#fff1cf', '#f5d488', '#cfa148']][b] };
  var s = defs(u, p), A = 'url(#a' + u + ')', dem = b === 3;
  s += '<path d="M43 66C26 90 36 108 28 132Q30 152 46 150Q60 148 58 122L112 122Q110 148 124 150Q140 152 142 132C134 108 144 90 127 66z" fill="url(#t' + u + ')"/><path d="M36 128q5 10 2 18M132 104q5 14 0 40M43 104q-4 12 0 22" stroke="#b98461" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>';
  s += '<path d="M22 190C23 156 45 138 73 131Q85 141 97 131C125 138 147 156 148 190z" fill="' + A + '"/>' + mu(u, p);
  s += dem ? '<path d="M66 131L85 154L104 131L113 137L85 172L57 137z" fill="#e4ecfb" stroke="#5673ad" stroke-width="1.3"/><g fill="#fff" opacity=".7"><circle cx="48" cy="164" r="2.4"/><circle cx="120" cy="162" r="2.4"/><circle cx="60" cy="180" r="2.4"/><circle cx="110" cy="181" r="2.4"/></g>'
    : '<path d="M61 134Q85 160 109 134L114 139Q86 172 56 139z" fill="#fff" opacity=".92"/><path d="M36 176Q85 158 134 176" stroke="' + p.ao[2] + '" stroke-width="2" fill="none" opacity=".7"/><path d="M85 166q-11 -8 -14 1q4 6 14 -1q11 -8 14 1q-4 6 -14 -1" fill="#fff"/>';
  s += tai(p, 0, 38) + '<path d="' + cam(85, 38) + '" fill="url(#d' + u + ')"/>';
  s += '<path d="M42 88C32 42 56 22 87 22C118 22 138 44 128 88C125 72 116 62 100 50C92 44 88 40 86 36C82 52 62 62 52 68C46 74 44 80 42 88z" fill="url(#t' + u + ')"/><path d="M54 46Q66 32 84 30M52 56Q62 46 76 42M94 32Q114 40 121 60" stroke="#c99672" stroke-width="2.3" fill="none" opacity=".6" stroke-linecap="round"/>';
  if (b === 1 || b === 4) s += '<g transform="translate(122 52)"><circle r="3" fill="#ffd95c"/><g fill="#fff" stroke="#e8b9c2" stroke-width=".7"><ellipse cy="-6" rx="3.4" ry="4.4"/><ellipse cx="5.7" cy="-1.9" rx="3.4" ry="4.4" transform="rotate(72 5.7 -1.9)"/><ellipse cx="3.5" cy="4.9" rx="3.4" ry="4.4" transform="rotate(144 3.5 4.9)"/><ellipse cx="-3.5" cy="4.9" rx="3.4" ry="4.4" transform="rotate(216 -3.5 4.9)"/><ellipse cx="-5.7" cy="-1.9" rx="3.4" ry="4.4" transform="rotate(288 -5.7 -1.9)"/></g><circle r="3" fill="#ffc93c"/></g>';
  s += '<path d="M60 75q7 -5 15 -2M95 73q8 -3 15 2" stroke="#6e3f27" stroke-width="2.3" fill="none" stroke-linecap="round"/>';
  var k = m === 'lech' || (m === 'cho' && dem) ? 'met' : m;
  s += mat(68, 88, 1.06, k, '#6b4226') + mat(102, 88, 1.06, k, '#6b4226') + ho(57, 113, 101, m === 'cho' ? .32 : .48) + '<path d="M83 95q2 3 5 .5" stroke="#c07f5a" stroke-width="1.9" fill="none" stroke-linecap="round"/>' + mieng(85, 105, m === 'cho' && dem ? 'met' : m);
  s += tay(u, A, p, L, 42, 128);
  if (b === 4) s += '<g transform="translate(138 122) rotate(14)"><path d="M-20 -8C-22 -30 20 -30 21 -6C23 24 14 52 0 54C-14 52 -21 20 -20 -8z" fill="#9fd9c6" stroke="#5fa88f" stroke-width="1.3"/><ellipse cy="-6" rx="13.5" ry="13" fill="#ffdcc0"/><path d="M-13 -9Q0 -24 13 -9Q4 -15 1 -17Q-3 -12 -13 -9z" fill="#5a3322"/><path d="M-8 -5q3 ' + (L ? '-3.5' : '3') + ' 6 0M3 -5q3 ' + (L ? '-3.5' : '3') + ' 6 0" stroke="#3a2017" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-3 1q3 3 6 0" stroke="#b9504f" stroke-width="1.5" fill="none" stroke-linecap="round"/><g fill="#f4766f" opacity=".5"><circle cx="-8.5" cy="0" r="2.6"/><circle cx="9" cy="0" r="2.6"/></g><path d="M-19 12Q0 24 20 10M-16 28Q0 38 16 26" stroke="#5fa88f" stroke-width="1.5" fill="none"/><path d="M16 4Q-2 20 -17 40" stroke="#d5f3e9" stroke-width="5" fill="none" opacity=".8"/></g>';
  return s;
}
function sau(u, b, m, L) {
  var non = b === 0 || b === 2, p = { da: ['#f0c49b', '#d39c70', '#a06c45'], toc: ['#ffffff', '#e4e4e6', '#aeb0b8'], ao: b === 4 ? ['#fbf6ea', '#e6dcc4', '#b9aa88'] : b === 1 ? ['#a9c3a0', '#769a6e', '#4c6c48'] : ['#a4806c', '#7a5747', '#50362b'] };
  var s = defs(u, p), A = 'url(#a' + u + ')';
  s += '<path d="M22 190C23 158 45 141 73 132Q85 141 97 132C125 141 147 158 148 190z" fill="' + A + '"/>' + mu(u, p) + '<path d="M70 131Q85 150 100 131L105 135L88 156V190H82V156L65 135z" fill="' + p.ao[0] + '" stroke="' + p.ao[2] + '" stroke-width="1.2"/><g fill="' + p.ao[2] + '"><circle cx="85" cy="166" r="2"/><circle cx="85" cy="181" r="2"/></g><path d="M36 170h26v18M134 170h-26v18" stroke="' + p.ao[2] + '" stroke-width="1.4" fill="none" opacity=".7"/>';
  s += tai(p, 0, 38) + (non ? '' : '<path d="M47 80C45 20 125 20 123 80z" fill="' + p.da[1] + '"/><path d="M49 78C48 24 118 22 117 66z" fill="' + p.da[0] + '" opacity=".55"/>') + '<path d="' + cam(85, 38) + '" fill="url(#d' + u + ')"/>' + nhan(p, !non);
  s += '<path d="M46 80C40 66 44 52 54 46C52 60 52 68 50 80zM124 80C130 66 126 52 116 46C118 60 118 68 120 80z" fill="url(#t' + u + ')"/>';
  if (!non) s += '<path d="M52 52Q58 34 78 34Q70 42 66 50zM118 52Q112 34 92 33Q102 42 104 49z" fill="url(#t' + u + ')" opacity=".95"/><path d="M80 36q4 -9 10 -4M88 35q4 -6 8 -2" stroke="#d6d7dc" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M64 44Q80 34 100 40" stroke="#fff" stroke-width="5" opacity=".22" fill="none" stroke-linecap="round"/>';
  s += '<path d="M56 76q9 -8 20 -3l-1 4q-9 -3 -18 2zM114 76q-9 -8 -20 -3l1 4q9 -3 18 2z" fill="#f4f4f6" stroke="#b4b6be" stroke-width=".8"/>';
  var k = m === 'lech' || (m === 'cho' && (b === 0 || b === 3)) ? 'met' : m;
  s += mat(68, 88, .92, k, '#4a352a') + mat(102, 88, .92, k, '#4a352a') + ho(58, 112, 102, b === 2 && m === 'cho' ? .75 : .3) + '<path d="M80 88q-4 11 1 12q4 3 8 0q5 -1 1 -11" fill="' + p.da[1] + '" stroke="#a06c45" stroke-width="1.7" stroke-linecap="round"/>';
  s += mieng(85, 108, k === 'met' ? 'met' : m, b === 1) + '<path d="M85 103Q74 100 66 110Q76 111 85 106Q94 111 104 110Q96 100 85 103z" fill="#f6f6f8" stroke="#b4b6be" stroke-width=".9"/><path d="M72 119Q85 127 98 119Q96 140 85 148Q74 140 72 119z" fill="url(#t' + u + ')" stroke="#b4b6be" stroke-width=".9"/><path d="M79 124q1 12 5 18M91 124q-1 12 -5 18" stroke="#b9bbc4" stroke-width="1.2" fill="none"/>';
  if (non) s += '<path d="M46 66Q48 118 78 126M124 66Q122 118 92 126" stroke="#c9566b" stroke-width="1.8" fill="none" opacity=".85"/>' + nonLa(u);
  return s + tay(u, A, p, L, 42, 128);
}
function vy(u, b, m, L) {
  var dien = b === 4, giau = b === 2 && m === 'cho', ao3 = b === 2, p = { da: ['#ffe9d6', '#f9d0ae', '#d79d78'], toc: ['#5a4a78', '#2c2142', '#171024'], ao: dien ? ['#ffb3d9', '#e5579f', '#a92d70'] : ao3 ? ['#8f93a8', '#5d6179', '#3b3e52'] : b === 3 ? ['#d6c2ff', '#a582ee', '#7552c0'] : ['#ffffff', '#eef2f8', '#bfcadb'] };
  var s = defs(u, p), A = 'url(#a' + u + ')', hoc = b < 2;
  s += '<path d="M42 62C28 96 34 140 30 172Q46 180 60 170L58 120H112L110 170Q124 180 140 172C136 140 142 96 128 62z" fill="url(#t' + u + ')"/><path d="M40 100q-3 34 0 66M130 100q3 34 0 66M48 124q-3 24 0 44" stroke="#7d69a6" stroke-width="2" fill="none" opacity=".6"/><path d="M34 150q-1 14 -3 21q8 4 16 2q0 -12 1 -24zM136 150q1 14 3 21q-8 4 -16 2q0 -12 -1 -24z" fill="#b48cff" opacity=".75"/>';
  s += '<path d="M30 190C31 156 49 138 73 131Q85 141 97 131C121 138 139 156 140 190z" fill="' + A + '"/>' + mu(u, p);
  if (hoc) s += '<path d="M66 130L85 151L104 130L113 137L93 160L85 151L77 160L57 137z" fill="#3f66ad" stroke="#29498a" stroke-width="1.2"/><path d="M85 151l-7 14l7 22l7 -22z" fill="#3f66ad" stroke="#29498a"/><rect x="106" y="162" width="17" height="6" rx="1.5" fill="#3f66ad"/>';
  else if (ao3) s += '<path d="M54 138Q60 122 72 126Q85 150 98 126Q110 122 116 138Q104 162 85 162Q66 162 54 138z" fill="#747892" stroke="#3b3e52" stroke-width="1.3"/><path d="M76 158v22M94 158v20" stroke="#e6e7f0" stroke-width="2.4" stroke-linecap="round"/>';
  else if (dien) s += '<path d="M58 137Q85 168 112 137" stroke="#ffe27a" stroke-width="4" fill="none"/><g fill="#fff6c9">' + [[50, 164], [118, 162], [66, 178], [104, 179], [85, 170], [40, 180], [130, 180]].map(function (c, i) { return '<path class="' + (i % 2 ? 'sao1' : 'sao2') + '" d="M' + c[0] + ' ' + (c[1] - 5) + 'l1.5 3.5l3.5 1.5l-3.5 1.5l-1.5 3.5l-1.5 -3.5l-3.5 -1.5l3.5 -1.5z"/>'; }).join('') + '</g>';
  else s += '<path d="M62 133Q85 158 108 133" stroke="#fff" stroke-width="5" fill="none"/><path d="M80 184v-16l12 -3v16" stroke="#fff" stroke-width="2.6" fill="none"/><circle cx="77" cy="184" r="3.6" fill="#fff"/><circle cx="89" cy="181" r="3.6" fill="#fff"/>';
  s += tai(p, 0, 39) + '<path d="' + cam(85, 39) + '" fill="url(#d' + u + ')"/>';
  s += '<path d="M42 84C32 40 56 20 86 20C116 20 138 40 128 84Q124 78 121 66Q117 69 111 64Q105 70 98 65Q91 71 84 65Q77 71 70 65Q63 70 57 64Q52 70 49 66Q46 76 42 84z" fill="url(#t' + u + ')"/><path d="M42 74q-4 26 4 40q6 -16 4 -42zM128 74q4 26 -4 40q-6 -16 -4 -42z" fill="url(#t' + u + ')"/><path d="M56 40Q70 28 88 28M53 52Q70 40 96 42M104 34Q118 44 121 58" stroke="#8d79b8" stroke-width="2.3" fill="none" opacity=".65" stroke-linecap="round"/>';
  if (dien) s += '<g transform="translate(116 34) rotate(18)" fill="#ff5f9f" stroke="#a92d70" stroke-width="1"><path d="M0 0Q-16 -12 -17 0Q-16 12 0 0zM0 0Q16 -12 17 0Q16 12 0 0z"/><circle r="4" fill="#ffe27a"/></g>';
  else s += '<path d="M43 74C40 30 62 10 85 10C108 10 130 30 127 74" stroke="#ff7fa8" stroke-width="5.5" fill="none"/><path d="M52 32Q66 14 86 13" stroke="#ffc4d6" stroke-width="2" fill="none"/><rect x="35" y="70" width="13" height="27" rx="6.5" fill="#ff5c8d" stroke="#c23765"/><rect x="122" y="70" width="13" height="27" rx="6.5" fill="#ff5c8d" stroke="#c23765"/>';
  s += '<path d="M60 75q7 ' + (giau ? '-1 14 3' : '-5 14 -2') + 'M96 ' + (giau ? 78 : 73) + 'q7 ' + (giau ? '-4 14 -3' : '-3 14 2') + '" stroke="#3d2f58" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  var buon = m === 'cho' && (b === 1 || giau);
  s += mat(68, 90, 1.12, m === 'lech' ? 'met' : m, '#5b4596') + mat(102, 90, 1.12, m === 'lech' ? 'met' : m, '#5b4596') + ho(56, 114, 103, .42);
  if (buon) s += '<path d="M61 100q-3 6 0 7.5q3 -1.5 0 -7.5" fill="#cdeaff" stroke="#7fb8dd" stroke-width=".7"/>';
  s += '<path d="M83 98q2 2.2 4.4 0" stroke="#c98259" stroke-width="1.8" fill="none" stroke-linecap="round"/>' + mieng(85, 106, buon ? 'met' : m);
  return s + tay(u, A, p, L, 46, 124);
}
function bay(u, b, m, L) {
  var vest = b === 4, dem = b === 1 || b === 2, p = { da: ['#edb98c', '#c98a5b', '#935b34'], toc: ['#6a6468', '#38343a', '#1b181c'], ao: vest ? ['#5b6480', '#343b55', '#1d2136'] : ['#7fb7a0', '#3f8a70', '#235b48'] };
  var s = defs(u, p), A = 'url(#a' + u + ')';
  s += '<path d="M14 190C15 154 41 138 71 131Q85 142 99 131C129 138 155 154 156 190z" fill="' + A + '"/>' + mu(u, p);
  if (vest) s += '<path d="M66 130L85 190L104 130L98 128Q85 146 72 128z" fill="#fff"/><path d="M80 144l5 -3l5 3l-2 6l5 30l-8 9l-8 -9l5 -30z" fill="#d63a3a"/><path d="M66 130L50 142L62 156L56 160L82 190H85zM104 130L120 142L108 156L114 160L88 190H85z" fill="#414a68" stroke="#1d2136" stroke-width="1.2"/><g transform="translate(116 168)"><circle r="6.5" fill="#e8425a"/><path d="M-3 -1q3 -4 6 0M-4 2q4 4 8 0" stroke="#a31d33" stroke-width="1.4" fill="none"/><path d="M-1 7l-3 8M2 7l3 7" stroke="#4d9f52" stroke-width="2"/></g>';
  else s += '<path d="M64 132L85 158L106 132L116 138L85 178L54 138z" fill="#f4ead6" stroke="#235b48" stroke-width="1.3"/><path d="M85 176v14" stroke="#235b48" stroke-width="2"/><path d="M30 158l20 -8M140 158l-20 -8" stroke="#ffe27a" stroke-width="5"/><path d="M30 166l20 -8M140 166l-20 -8" stroke="#e8f3ee" stroke-width="2"/>';
  s += tai(p, 0, 40) + '<path d="M44 74C44 104 58 122 85 124C112 122 126 104 126 74C126 42 44 42 44 74z" fill="url(#d' + u + ')"/>' + '<path d="M56 108Q85 134 114 108Q104 124 85 124Q66 124 56 108z" fill="#6b5a55" opacity=".28"/>';
  if (vest) s += '<path d="M43 78C36 42 56 24 88 24C118 24 134 44 127 78C123 66 120 60 114 55C96 58 74 54 62 46C58 58 48 66 43 78z" fill="url(#t' + u + ')"/><path d="M64 38Q84 28 108 38M70 45Q88 37 114 47" stroke="#8f888f" stroke-width="2.2" fill="none" opacity=".7" stroke-linecap="round"/>';
  else s += '<path d="M45 78q-3 -10 1 -18h78q4 8 1 18q-3 -8 -6 -11H51q-3 3 -6 11z" fill="url(#t' + u + ')"/><path d="M38 62C36 24 60 8 85 8C110 8 134 24 132 62Q85 50 38 62z" fill="#e5484d"/><path d="M38 62C36 24 60 8 85 8C62 14 50 32 50 58z" fill="#ff8a80" opacity=".75"/><path d="M76 9Q74 32 75 54h20Q96 32 94 9Q85 7 76 9z" fill="#fff4e2"/><path d="M34 64Q85 46 136 64Q138 70 132 71Q85 56 38 71Q32 70 34 64z" fill="#a92b30"/><path d="M45 74Q50 118 80 127M125 74Q120 118 90 127" stroke="#3a3030" stroke-width="2.6" fill="none"/><rect x="79" y="122" width="12" height="7" rx="2" fill="#3a3030"/>';
  s += '<path d="M57 77q9 -6 19 -1M94 76q10 -5 19 1" stroke="#2b262b" stroke-width="4" fill="none" stroke-linecap="round"/>';
  var k = m === 'lech' || (m === 'cho' && dem) ? 'met' : m;
  s += mat(68, 88, .92, k, '#3d2a1e') + mat(102, 88, .92, k, '#3d2a1e') + (b === 2 ? '<path d="M61 96q7 5 14 0M95 96q7 5 14 0" stroke="#7a4a3a" stroke-width="2.2" fill="none" opacity=".6"/>' : '') + ho(57, 113, 102, b === 4 ? .5 : .26);
  s += '<path d="M79 90q-4 10 2 11q4 2 8 0q6 -1 2 -11" stroke="#935b34" stroke-width="1.9" fill="none" stroke-linecap="round"/>' + mieng(85, 109, k === 'met' ? 'met' : m) + '<path d="M85 104Q74 101 67 108Q76 110 85 107.5Q94 110 103 108Q96 101 85 104z" fill="#2f2a2f"/>';
  if (b === 0) s += '<g fill="#cdeaff" stroke="#7fb8dd" stroke-width=".7"><path d="M52 80q-3.4 6 0 7q3.4 -1 0 -7M119 92q-3.4 6 0 7q3.4 -1 0 -7"/></g>';
  return s + tay(u, A, p, L, 34, 136);
}
function hai(u, b, m, L) {
  var p = { da: ['#f8d3ae', '#e0ab81', '#b17a53'], toc: ['#ffffff', '#ececf0', '#b4b5bf'], ao: b === 4 ? ['#f3c2cf', '#d9879d', '#a4536b'] : b % 2 ? ['#a7b7de', '#6f83b8', '#475a8c'] : ['#c9a3cc', '#9c6b9e', '#6a4270'] };
  var s = defs(u, p), A = 'url(#a' + u + ')', khan = b === 0 || b === 2;
  s += '<circle cx="' + (khan ? 85 : 118) + '" cy="' + (khan ? 14 : 38) + '" r="15" fill="url(#t' + u + ')"/>' + (khan ? '' : '<path d="M110 30q10 -4 16 6M111 38q9 -3 14 6" stroke="#b9bac4" stroke-width="1.5" fill="none"/>');
  s += '<path d="M24 190C25 158 46 141 73 132Q85 141 97 132C124 141 145 158 146 190z" fill="' + A + '"/>' + mu(u, p) + '<path d="M68 132Q85 152 102 132L107 136L88 158V190H82V158L63 136z" fill="' + p.ao[0] + '" stroke="' + p.ao[2] + '" stroke-width="1.2"/><g fill="#fff"><circle cx="85" cy="167" r="2"/><circle cx="85" cy="181" r="2"/></g>' +
    [[44, 164], [60, 182], [112, 164], [126, 182], [54, 150], [118, 148]].map(function (c) { return '<path d="M' + c[0] + ' ' + c[1] + 'q-4 -5 0 -7q4 2 0 7M' + c[0] + ' ' + c[1] + 'q-7 -1 -6 -5M' + c[0] + ' ' + c[1] + 'q7 -1 6 -5" stroke="' + p.ao[0] + '" stroke-width="1.5" fill="none" opacity=".85"/>'; }).join('');
  s += tai(p, 0, 38) + '<path d="' + cam(85, 38) + '" fill="url(#d' + u + ')"/><g fill="#7fc9a4" stroke="#3b7a55" stroke-width=".8"><circle cx="46" cy="97" r="3"/><circle cx="124" cy="97" r="3"/></g>' + nhan(p, false);
  s += '<path d="M44 82C37 42 58 24 85 24C112 24 133 42 126 82C122 66 108 52 85 43C62 52 48 66 44 82z" fill="url(#t' + u + ')"/><path d="M85 25V43M56 50Q68 36 82 32M54 60Q66 48 80 41M114 50Q102 36 88 32M116 60Q104 48 90 41" stroke="#b9bac4" stroke-width="1.5" fill="none" opacity=".9"/>';
  if (khan) s += '<path d="M42 72C38 34 60 18 85 18C110 18 132 34 128 72C122 52 108 42 85 40C62 42 48 52 42 72z" fill="#f6f0e4" stroke="#3a3540" stroke-width="1"/><g stroke="#3a3540" stroke-width="2.2" fill="none" opacity=".85"><path d="M47 56C54 38 68 29 85 29C102 29 116 38 123 56"/><path d="M58 28l6 16M72 21l3 18M85 19v20M98 21l-3 18M112 28l-6 16M49 42l7 11M121 42l-7 11"/></g>';
  s += '<path d="M60 77q7 -4 15 -1M95 76q8 -3 15 1" stroke="#c2c3cc" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
  var lo = m === 'cho' && (b === 0 || b === 2), k = m === 'lech' ? 'met' : m;
  s += mat(68, 88, .94, k, '#5a4335', lo ? -1.5 : 0) + mat(102, 88, .94, k, '#5a4335', lo ? -1.5 : 0) + ho(58, 112, 102, .36) + '<path d="M82 92q-2.6 7 3 8q4 .4 5 -2" stroke="#b17a53" stroke-width="1.9" fill="none" stroke-linecap="round"/>' + mieng(85, 107, lo ? 'met' : m);
  return s + tay(u, A, p, L, 42, 128);
}
var da = '#b87c54';
function tay(u, A, p, L, x1, x2) {
  da = p.da[2];
  if (!L) return '';
  return '<path d="M' + (x1 - 12) + ' 190Q' + (x1 - 6) + ' 160 ' + (x1 + 26) + ' 168L' + (x1 + 30) + ' 190zM' + (x2 + 12) + ' 190Q' + (x2 + 6) + ' 160 ' + (x2 - 26) + ' 168L' + (x2 - 30) + ' 190z" fill="' + A + '" stroke="' + p.ao[2] + '" stroke-width="1.2"/>' + ly(u, 85, 145, L.mau, L.nong, da, L.vien);
}
var VE = { na: na, khoa: khoa, duyen: duyen, ngan: ngan, sau: sau, vy: vy, bay: bay, hai: hai };
function nguoi(id, b, m, L) { var u = 'q' + (++n); return '<svg viewBox="0 -14 170 204" aria-hidden="true">' + VE[id](u, b, m || 'cho', L) + '</svg>'; }

// Đồ để lại trên quầy (khung 60x60, đứng ở đáy)
var VAT = {
  ngan_a: '<g transform="rotate(5 30 32)"><rect x="9" y="8" width="42" height="46" rx="2" fill="#fff" stroke="#d2c7b8"/><rect x="13" y="12" width="34" height="31" fill="#bfe6da"/><path d="M16 43q14 -20 28 0z" fill="#7ccdaa"/><circle cx="30" cy="27" r="9.5" fill="#ffdcc0"/><path d="M20.5 25Q30 13 39.5 25Q32 21 30 17Q28 22 20.5 25z" fill="#5a3322"/><path d="M25 28q2 -2.5 4 0M31.5 28q2 -2.5 4 0" stroke="#3a2017" stroke-width="1.3" fill="none"/><path d="M27.5 31.5q2.8 3 5.5 0" stroke="#b9504f" stroke-width="1.3" fill="none"/><path d="M19 49q4 -3 7 0t8 -1t6 0" stroke="#d3688a" stroke-width="1.5" fill="none"/></g>',
  ngan_b: '<g stroke="#b85f78" stroke-width="1"><path d="M9 18h14v17q0 5 6 7t5 7q-1 5 -9 4.5q-16 -1 -16 -12z" fill="#ffb3c4"/><path d="M8 14h16v8H8z" fill="#fff"/><path d="M31 16h14v17q0 5 6 7t5 7q-1 5 -9 4.5q-16 -1 -16 -12z" fill="#ffc7d3"/><path d="M30 12h16v8H30z" fill="#fff"/></g><path d="M10 28h12M10 33h12M32 26h12M32 31h12" stroke="#fff" stroke-width="2.2"/><path d="M12 14v8M16 14v8M20 14v8M34 12v8M38 12v8M42 12v8" stroke="#e6b7c3"/>',
  ngan_c: '<g transform="rotate(28 30 34)"><rect x="27" y="30" width="6" height="24" rx="3" fill="#f5c35b" stroke="#b8862b"/><circle cx="30" cy="20" r="14" fill="#7ccdaa" stroke="#3f8674"/><path d="M16.5 17Q30 25 43.5 17L43.8 24Q30 32 16.3 24z" fill="#fff6dc"/><g fill="#ef6a86"><circle cx="22" cy="23.5" r="2"/><circle cx="30" cy="25.5" r="2"/><circle cx="38" cy="23.5" r="2"/></g><path d="M21 12q4 -5 10 -5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="55" r="4" fill="none" stroke="#b8862b" stroke-width="2.5"/></g>',
  sau_a: '<path d="M43 30q13 0 11 10q-2 8 -14 7" fill="none" stroke="#5b87b8" stroke-width="3.5"/><path d="M11 24h35q0 26 -11 28H22Q11 50 11 24z" fill="#fdfdfb" stroke="#8fa9c6"/><ellipse cx="28.5" cy="24" rx="17.5" ry="4.5" fill="#e9eef4" stroke="#8fa9c6"/><ellipse cx="28.5" cy="25" rx="14" ry="3" fill="#c9812f"/><g fill="#3f6fb0"><path d="M22 41q-5 -7 0 -9q5 2 0 9M22 41q-8 -2 -6 -6M22 41q8 -2 6 -6"/></g><path d="M22 41v6M34 34q4 4 2 10" stroke="#3f6fb0" stroke-width="1.3" fill="none"/><path d="M23 17q-4 -5 0 -9M33 17q4 -5 0 -10" stroke="#fff" stroke-width="2" fill="none" opacity=".85"/>',
  sau_b: '<ellipse cx="30" cy="42" rx="23" ry="11" fill="#a8703c"/><path d="M7 33v9h46v-9z" fill="#a8703c"/><ellipse cx="30" cy="33" rx="23" ry="12.5" fill="#f0d09a" stroke="#a8703c"/><ellipse cx="30" cy="33" rx="18.5" ry="9.5" fill="none" stroke="#c8372d" stroke-width="1.5"/><g stroke="#c8372d" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M30 26v3M20 30h20M24 34l-3 5M36 34l3 5M24 36h12M30 32v8"/></g>',
  sau_c: '<g transform="rotate(-10 30 34)"><path d="M28 40h5l1 15h-7z" fill="#a8703c"/><path d="M30.5 44C4 42 4 8 30 7C56 8 56 42 30.5 44z" fill="#ecd08d" stroke="#a67c38" stroke-width="1.5"/><g stroke="#b48a45" stroke-width="1" fill="none"><path d="M30.5 43L13 17M30.5 43L21 9M30.5 43V7M30.5 43L40 9M30.5 43L47 17M12 25Q30 34 48 25M15 15Q30 24 45 15"/></g><path d="M9 25q0 -17 20 -18" stroke="#fff3cc" stroke-width="2" fill="none"/></g>',
  vy_a: '<g transform="rotate(-5 30 32)"><path d="M10 7h33l7 7v40H10z" fill="#fffdf4" stroke="#cfc3a6"/><path d="M43 7v7h7z" fill="#e5dabf"/><g stroke="#a99f8a" stroke-width=".7"><path d="M14 20h32M14 23h32M14 26h32M14 36h32M14 39h32M14 42h32"/></g><g fill="#6b45b8" stroke="#6b45b8" stroke-width="1.3"><ellipse cx="20" cy="26" rx="2.6" ry="2"/><path d="M22.3 26v-9"/><ellipse cx="30" cy="23" rx="2.6" ry="2"/><path d="M32.3 23v-9l5 2v9"/><ellipse cx="35" cy="25" rx="2.6" ry="2"/><ellipse cx="20" cy="40" rx="2.6" ry="2"/><path d="M22.3 40v-9"/><ellipse cx="31" cy="38" rx="2.6" ry="2"/><path d="M33.3 38v-9"/></g><path d="M40 47c-3 -4 -7 0 0 4c7 -4 3 -8 0 -4" fill="#e8506e"/></g>',
  vy_b: '<g transform="rotate(-14 30 34)"><path d="M30 53C18 42 9 28 11 18Q30 8 49 18C51 28 42 42 30 53z" fill="#a582ee" stroke="#6b45b8" stroke-width="1.5"/><path d="M15 20Q30 12 45 20Q46 26 43 31Q28 18 15 28z" fill="#e0d0ff" opacity=".65"/><path d="M30 23l2.5 5.5l6 .6l-4.5 4l1.3 6l-5.3 -3l-5.3 3l1.3 -6l-4.5 -4l6 -.6z" fill="#ffe27a"/></g>',
  vy_c: '<g stroke="#a92d70" stroke-width="1.2"><path d="M26 38L16 54l8 -2l4 4l5 -16zM34 38l10 16l-8 -2l-4 4l-5 -16z" fill="#e5579f"/><path d="M30 32Q8 10 5 24Q4 46 30 34z" fill="#ff7fb8"/><path d="M30 32Q52 10 55 24Q56 46 30 34z" fill="#ff7fb8"/><rect x="24" y="26" width="12" height="13" rx="4" fill="#ffb3d9"/></g><path d="M10 23q8 -1 13 7M50 23q-8 -1 -13 7" stroke="#ffd6ea" stroke-width="2" fill="none"/>',
  bay_a: '<g transform="rotate(-6 30 34)"><rect x="6" y="15" width="48" height="37" rx="2" fill="#d5303a" stroke="#98202a"/><rect x="9" y="18" width="42" height="31" rx="1" fill="none" stroke="#ffd97a" stroke-width="1.2"/><g fill="none" stroke="#ffd97a" stroke-width="2.2"><path d="M20 26v15M28 26v15M16 30h16M17 36h14M20 41q4 3 8 0M34 26v15M42 26v15M31 30h15M32 36h13M34 41q4 3 8 0" transform="translate(-1 0)"/></g></g>',
  bay_b: '<circle cx="30" cy="16" r="9" fill="none" stroke="#aab2bb" stroke-width="3"/><g transform="rotate(16 30 24)"><path d="M26 22h9v8h-9z" fill="#3a3f48"/><path d="M28 30h5v22l-2.5 3l-2.5 -3z" fill="#d9dfe5" stroke="#8c96a1"/><path d="M33 36h2.5v3H33M33 42h2.5v3H33" fill="#8c96a1"/></g><g transform="rotate(-26 30 24)"><circle cx="30" cy="30" r="7" fill="#f2c14e" stroke="#a87a1a"/><circle cx="30" cy="27" r="2" fill="#7a5512"/><path d="M28 36h4v17l-2 2l-2 -2z" fill="#f2c14e" stroke="#a87a1a"/></g>',
  bay_c: '<path d="M8 45C6 20 18 9 31 9C45 9 55 21 53 45Q30 36 8 45z" fill="#e5484d" stroke="#a92b30"/><path d="M25 9.5Q23 24 24 40Q31 38.5 37 40Q38 24 37 9.5Q31 8 25 9.5z" fill="#fff4e2"/><path d="M12 36q-1 -17 10 -23" stroke="#ffb0a8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4 47Q30 33 57 47Q59 52 54 53Q30 41 7 53Q2 52 4 47z" fill="#a92b30"/>',
  hai_a: '<g transform="rotate(-7 30 34)"><path d="M12 9h36v44H12z" fill="#6a4270"/><path d="M15 9h33v41H15z" fill="#9c6b9e"/><path d="M12 9h5v44h-5z" fill="#51305a"/><rect x="22" y="17" width="21" height="15" rx="1.5" fill="#fff6e2"/><path d="M25 22h15M25 26h10" stroke="#8a6f8e" stroke-width="1.5"/><path d="M42 9v18l-2.5 -2.5L37 27V9z" fill="#f2b14e"/><path d="M36 40q-4 -5 0 -7q4 2 0 7M36 40q-7 -1 -6 -5M36 40q7 -1 6 -5" fill="#f3c2cf"/></g>',
  hai_b: '<path d="M7 46Q8 28 30 24Q52 28 53 46Q42 55 30 55T7 46z" fill="#3f8a45" stroke="#27602f"/><path d="M30 24L18 34Q14 44 17 53M30 24L42 34Q46 44 43 53M30 24V55" stroke="#6fb56a" stroke-width="1.3" fill="none"/><path d="M17 33Q30 22 43 33Q37 39 30 38T17 33z" fill="#ffe7a0"/><g fill="#f2b632"><circle cx="24" cy="32" r="2"/><circle cx="30" cy="30" r="2"/><circle cx="36" cy="32" r="2"/><circle cx="28" cy="35" r="1.8"/><circle cx="34" cy="35.5" r="1.8"/></g><path d="M26 21q-4 -5 0 -9M35 21q4 -5 0 -9" stroke="#fff" stroke-width="2" fill="none" opacity=".85"/>',
  hai_c: '<path d="M14 30Q14 5 30 5Q46 5 46 30" fill="none" stroke="#a8703c" stroke-width="3"/><path d="M25 30q-9 -14 -13 -9q-2 6 9 11M34 28q2 -16 9 -13q5 5 -4 15" fill="#6fb588" stroke="#3b7a55"/><circle cx="31" cy="26" r="6" fill="#e5533f"/><path d="M7 29h46l-6 25H13z" fill="#dcae68" stroke="#a8703c"/><path d="M6 27h48v6H6z" fill="#efc98c" stroke="#a8703c"/><g stroke="#a8703c" stroke-width="1.3"><path d="M10 40h40M12 47h36M19 33l2 21M30 33v21M41 33l-2 21"/></g>',
  na_a: '<g transform="rotate(-4 30 34)"><rect x="6" y="12" width="48" height="42" rx="2" fill="#fffdf4" stroke="#d9c7a4"/><rect x="24" y="8" width="13" height="7" fill="#ffd95c" opacity=".85"/><g fill="none" stroke-linecap="round" stroke-width="2.2"><path d="M9 49q20 -5 42 0" stroke="#5fae63"/><circle cx="18" cy="27" r="5" stroke="#345b8c"/><path d="M18 32v11M12 37h12M18 43l-4 6M18 43l4 6" stroke="#345b8c"/><circle cx="31" cy="33" r="4" stroke="#e24a78"/><path d="M31 37v8M26 40h10M31 45l-3 5M31 45l3 5" stroke="#e24a78"/><circle cx="44" cy="27" r="5" stroke="#2f8f74"/><path d="M44 32v11M38 36h12M44 43l-3 6M44 43l4 6" stroke="#2f8f74"/><path d="M48 17l4 -3M46 15v-3" stroke="#f0a52a"/></g></g>',
  na_b: '<path d="M5 34L30 38L55 34L45 53H15z" fill="#fff" stroke="#9fb4cc" stroke-width="1.3"/><path d="M30 14L44 36L30 38L16 36z" fill="#eaf2fb" stroke="#9fb4cc" stroke-width="1.3"/><path d="M30 14V38L16 36z" fill="#cfdeee"/><path d="M5 34L30 38L15 53z" fill="#dbe7f3"/><path d="M12 42h12M15 47h11" stroke="#8aa2c0" stroke-width="1"/>',
  na_c: '<g transform="rotate(-12 30 42)"><path d="M14 42L3 33V51zM46 42L57 33V51z" fill="#ffe66b" stroke="#c99a14" stroke-width="1.2"/><ellipse cx="30" cy="42" rx="17" ry="11" fill="#ffd22e" stroke="#c99a14" stroke-width="1.2"/><path d="M20 34q10 8 6 18M32 31q9 10 5 21" stroke="#fff8d0" stroke-width="3.4" fill="none"/><ellipse cx="23" cy="37" rx="5" ry="2" fill="#fff" opacity=".7"/></g>',
  khoa_a: '<rect x="5" y="10" width="50" height="43" rx="1.5" fill="#24528c" stroke="#163760"/><g stroke="#4d7db8" stroke-width=".6"><path d="M5 20h50M5 30h50M5 40h50M15 10v43M25 10v43M35 10v43M45 10v43"/></g><g fill="none" stroke="#eaf4ff" stroke-width="1.5"><path d="M13 47V27h34v20z"/><path d="M10 27l4 -8h32l4 8q-3 4 -6.7 0q-3.3 4 -6.6 0q-3.4 4 -6.7 0q-3.3 4 -6.6 0q-3.4 4 -6.7 0q-3.7 4 -6.7 0z"/><path d="M18 47V35h9v12M32 35h11v7H32z"/></g>',
  khoa_b: '<g transform="rotate(-24 30 46)"><path d="M6 42h38v8H6z" fill="#f2b233"/><path d="M6 42h38v2.6H6z" fill="#ffd36e"/><path d="M6 47.4h38V50H6z" fill="#c98516"/><path d="M44 42l11 4l-11 4z" fill="#f3d8b0"/><path d="M51.5 44.7l3.5 1.3l-3.5 1.3z" fill="#2b2b2b"/><rect x="2" y="42" width="5" height="8" rx="2" fill="#ef7f8d"/><path d="M7 42h2.5v8H7z" fill="#b9c0c8"/></g>',
  khoa_c: '<g transform="rotate(-9 30 40)"><path d="M5 26h50v8a4 4 0 0 0 0 8v9H5v-9a4 4 0 0 0 0 -8z" fill="#fdf0cf" stroke="#cda96a"/><path d="M41 27v23" stroke="#cda96a" stroke-dasharray="2.5 2.5"/><rect x="10" y="30" width="26" height="5" rx="1" fill="#2f8f74"/><path d="M11 41q3 -4 5 0t5 0M23 41q3 -4 5 0t6 -1M12 46h16" stroke="#4a5f8c" stroke-width="1.5" fill="none"/></g>',
  duyen_a: '<path d="M22 10h16v7H22z" fill="#d3a03a"/><path d="M22 10h16v2.5H22z" fill="#f7dc8a"/><path d="M30 17v6" stroke="#b8862b" stroke-width="3.5"/><circle cx="30" cy="38" r="16" fill="#d3a03a"/><circle cx="30" cy="38" r="16" fill="none" stroke="#8f6418"/><circle cx="30" cy="38" r="12.5" fill="#fffdf2"/><path d="M30 38V29M30 38l6 4" stroke="#4a3514" stroke-width="2" stroke-linecap="round"/><path d="M30 27.5v2M30 46.5v2M19.5 38h2M38.5 38h2" stroke="#8f6418" stroke-width="1.5"/><path d="M21 32q3 -6 9 -6.5" stroke="#fff" stroke-width="2.2" fill="none"/>',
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
