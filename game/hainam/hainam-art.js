// Hái nấm: hình vẽ SVG (nấm, giỏ, biển gỗ, biểu tượng luật). Chỉ có hình, không có luật.
// Năm khu và nền rừng là ảnh trong hainam/img, vẽ bằng tool/hainam.
(function (root) {
  'use strict';
  const L = '#2a1a12';                       // nét viền chung
  // [tối, gốc, sáng, viền dưới]
  const CAP = {
    do: ['#a8241f', '#d93f2f', '#f06a4c', '#7f1717'], nau: ['#623920', '#8f5a37', '#b27f58', '#472813'],
    vang: ['#d18a17', '#f4b62c', '#ffd766', '#a4640c'], trang: ['#cfc2aa', '#f3ebdc', '#fffdf7', '#a89a80'],
    tim: ['#5a3a92', '#8058bd', '#a684dc', '#40276c'],
  };
  const STEM_H = { tron: 19, nhon: 20, det: 23 };
  const MU = {
    tron: 'M-18 -17 C-19 -40 19 -40 18 -17 Q0 -12 -18 -17Z',
    nhon: 'M-15 -18 C-13 -30 -5 -44 0 -46 C5 -44 13 -30 15 -18 Q0 -13 -15 -18Z',
    det: 'M-21 -21 Q-20 -31 0 -32 Q20 -31 21 -21 Q0 -16 -21 -21Z',
  };
  // mảng tối bên phải, mảng sáng bên trái, vệt bóng, vành dưới
  const KHOI = {
    tron: ['M9 -37 C15 -30 12 -20 -6 -13 L20 -12 V-40Z', 'M-17 -22 C-15 -34 -4 -36 2 -33.500 C-7 -32 -10 -27 -11 -20 Q-15 -19 -17 -22Z', 'M-12.500 -26.500 Q-10 -31.500 -4.500 -32.600', 'M-18 -18.500 Q0 -13.600 18 -18.500 V-10 H-18Z'],
    nhon: ['M1 -47 C5 -36 9 -24 -3 -14 L18 -13 V-40Z', 'M-14 -21 C-11 -31 -6 -39 -1 -43 C-3 -35 -6 -28 -8 -20 Q-11 -19 -14 -21Z', 'M-7.500 -29.500 Q-5 -35 -2.600 -38.600', 'M-15 -19.500 Q0 -14.600 15 -19.500 V-10 H-15Z'],
    det: ['M8 -33 C16 -28 12 -21 -8 -17.500 L23 -15 V-34Z', 'M-20 -23 C-17 -29 -6 -31 3 -30 C-6 -28.500 -11 -26 -13 -22 Q-17 -21 -20 -23Z', 'M-14.500 -26 Q-10 -28.800 -4 -29.300', 'M-21 -22.300 Q0 -17.400 21 -22.300 V-14 H-21Z'],
  };
  const SPOTS = {
    tron: [[-9, -27, 3.2], [3, -33, 2.6], [10, -24, 3], [-2, -22, 2]],
    nhon: [[-6, -26, 2.6], [2, -36, 2.2], [7, -23, 2.6], [-1, -20, 1.8]],
    det: [[-12, -25, 2.6], [-2, -28, 2.4], [9, -26, 2.8], [15, -23, 1.8]],
  };
  // khuôn cắt dùng chung, đặt một lần trong trang
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    Object.keys(MU).map(h => '<clipPath id="hnMu-' + h + '"><path d="' + MU[h] + '"/></clipPath>').join('') +
    '<clipPath id="hnGio"><path d="M13 42 H111 L101 87 Q62 96 23 87Z"/></clipPath></defs></svg>';

  // m = { c: màu mũ, s: có đốm, h: dáng mũ, r: có vòng cổ }; gốc toạ độ ở chân nấm
  function mushroom(m, opt) {
    const sh = STEM_H[m.h], C = CAP[m.c], K = KHOI[m.h], t = -sh;
    let s = '';
    if (!opt || !opt.noShadow) s += '<ellipse cx="2.500" cy="1.200" rx="17" ry="4.600" fill="#140c08" opacity=".42"/>';
    // cuống phình ở chân
    const cuong = 'M-6.400 -.6 C-7.200 -6 -5 -9 -4.600 ' + t + ' H4.600 C5 -9 7.200 -6 6.400 -.6 Q0 2.600 -6.400 -.6Z';
    s += '<path d="' + cuong + '" fill="#f3e6c8" stroke="' + L + '" stroke-width="1.700" stroke-linejoin="round"/>' +
      '<path d="M1.400 ' + (t + 1) + ' H3.900 C4.200 -9 6.300 -5.600 5.700 -1 Q3 .7 0 .8 C3.200 -4 1.800 -9 1.400 ' + (t + 1) + 'Z" fill="#cdb489"/>' +
      '<path d="M-3 -9.500 C-3.200 -6 -4.300 -4.400 -4.200 -2" stroke="#fffdf3" stroke-width="1.500" stroke-linecap="round" fill="none"/>' +
      '<path d="M-4 ' + (t + 6.500) + ' Q0 ' + (t + 9) + ' 4 ' + (t + 6.500) + ' V' + t + ' H-4Z" fill="#9c7f55" opacity=".75"/>';
    if (m.r) {
      const y = t + 6.300;
      const d = 'M-8.500 ' + y + ' Q0 ' + (y - 4) + ' 8.500 ' + y + ' L7.200 ' + (y + 5) + ' Q4.200 ' + (y + 3.200) + ' 2.200 ' + (y + 6.200) + ' Q0 ' + (y + 3.600) + ' -2.200 ' + (y + 6.200) + ' Q-4.200 ' + (y + 3.200) + ' -7.200 ' + (y + 5) + 'Z';
      s += '<path d="' + d + '" fill="#fffaf0" stroke="' + L + '" stroke-width="1.400" stroke-linejoin="round"/>' +
        '<path d="M2.600 ' + (y - 1.700) + ' Q6 ' + (y - 1.400) + ' 7.700 ' + (y + .3) + ' L6.700 ' + (y + 3.700) + ' Q4.400 ' + (y + 2.400) + ' 3 ' + (y + 3.600) + 'Z" fill="#dccdae"/>' +
        '<path d="M-4.300 ' + (y - .2) + ' V' + (y + 2) + ' M-.4 ' + (y - .8) + ' V' + (y + 2) + '" stroke="#cbb98f" stroke-width=".9" stroke-linecap="round"/>';
    }
    // mũ: nền, sáng, tối, vành, đốm, vệt bóng, viền
    s += '<path d="' + MU[m.h] + '" fill="' + C[1] + '"/><g clip-path="url(#hnMu-' + m.h + ')"><path d="' + K[1] + '" fill="' + C[2] + '"/><path d="' + K[0] + '" fill="' + C[0] + '"/>';
    if (m.s) {
      const a = m.c === 'trang' ? ['#6f5535', '#a07f55'] : [C[3], '#fffaf0'];
      SPOTS[m.h].forEach(p => { s += '<circle cx="' + (p[0] + .5) + '" cy="' + (p[1] + .8) + '" r="' + p[2] + '" fill="' + a[0] + '" opacity=".6"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + a[1] + '"/>'; });
    }
    s += '<path d="' + K[3] + '" fill="' + C[3] + '" opacity=".8"/></g>' +
      '<path d="' + K[2] + '" stroke="#fff" stroke-width="2.200" opacity=".72" fill="none" stroke-linecap="round"/>' +
      '<path d="' + MU[m.h] + '" fill="none" stroke="' + L + '" stroke-width="1.800" stroke-linejoin="round"/>';
    return s;
  }

  // ---------- giỏ mây (khung 124 x 96) ----------
  function basket() {
    let dan = '';
    for (let r = 0; r < 5; r++) for (let i = -1; i < 10; i++) {
      const x = 12 + i * 11 + (r % 2 ? 5.500 : 0), y = 47 + r * 9;
      dan += '<rect x="' + x + '" y="' + y + '" width="10" height="7.800" rx="3" fill="' + (x > 74 ? '#a86c36' : '#cc9150') + '"/><rect x="' + (x + 1.500) + '" y="' + (y + 1) + '" width="6" height="2.200" rx="1.100" fill="' + (x > 74 ? '#c98d4e' : '#edbd7c') + '"/>';
    }
    const quai = 'M22 43 C20 -4 104 -4 102 43';
    return '<path d="' + quai + '" fill="none" stroke="' + L + '" stroke-width="10" stroke-linecap="round"/><path d="' + quai + '" fill="none" stroke="#a86c36" stroke-width="6.600" stroke-linecap="round"/><path d="' + quai + '" fill="none" stroke="#e3ad69" stroke-width="2.600" stroke-dasharray="7 4.500" stroke-linecap="round"/>' +
      '<ellipse cx="62" cy="41" rx="50" ry="7.500" fill="#3b2314" stroke="' + L + '" stroke-width="2.500"/><g id="inBasket"></g>' +
      '<path d="M13 42 H111 L101 87 Q62 96 23 87Z" fill="#7a4a22" stroke="' + L + '" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#hnGio)">' + dan + '<path d="M13 40 H111 V50 H13Z" fill="#4a2a14" opacity=".45"/></g>' +
      // khăn vải vắt qua miệng giỏ
      '<path d="M22 40 H66 L61 58 L50 66 L41 57 L30 62Z" fill="#fff6e2" stroke="' + L + '" stroke-width="2.400" stroke-linejoin="round"/><path d="M52 42 H64 L59.500 57 L50 64 L46 59.500Z" fill="#dfd0b2"/><path d="M27 46 L62.500 46 M29.500 52 L61 52 M34 41 L36.500 58 M45 41 L46 61 M56 41 L54 61" stroke="#3f9a94" stroke-width="2" opacity=".85" fill="none"/>' +
      '<path d="M11 37.500 Q62 45 113 37.500 Q116 42 112 46 Q62 53 12 46 Q8 42 11 37.500Z" fill="#c58545" stroke="' + L + '" stroke-width="2.600" stroke-linejoin="round"/><path d="M14 40.500 Q62 47.500 110 40.500" fill="none" stroke="#f0c283" stroke-width="2.200" stroke-dasharray="9 4" stroke-linecap="round"/>' +
      '<path d="M22 38 Q44 41.500 66 41.800 L66.500 50 Q42 50 20 47Z" fill="#fff6e2" stroke="' + L + '" stroke-width="2.200" stroke-linejoin="round"/><path d="M34 40 L33 48.500 M45 41 L44.500 49.500 M56 41.500 L56 50 M21.500 43 Q44 46 66 46" stroke="#3f9a94" stroke-width="1.900" opacity=".85" fill="none"/>';
  }

  // ---------- biển tên khu ----------
  function zoneTag(label, x, y) {
    const w = Math.round(label.length * 7.4 + 24);
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-3)"><path d="M3 3 H' + (w + 2) + ' L' + (w + 5) + ' 13 L' + (w + 1) + ' 25 H2 L5 14Z" fill="#0c1a13" opacity=".45"/>' +
      '<path d="M1 1 H' + w + ' L' + (w + 3) + ' 11 L' + (w - 1) + ' 23 H0 L3 12Z" fill="#a9713c" stroke="' + L + '" stroke-width="1.800" stroke-linejoin="round"/><path d="M3 3 H' + (w - 1) + ' L' + (w + .5) + ' 7.500 H4.500Z" fill="#cf9858"/><path d="M6 19 H' + (w * .55).toFixed(0) + ' M' + (w * .7).toFixed(0) + ' 17.500 H' + (w - 5) + '" stroke="#7c4d25" stroke-width="1.200" stroke-linecap="round"/>' +
      '<circle cx="8.500" cy="12" r="2" fill="#f3d9a6" stroke="' + L + '" stroke-width="1"/>' +
      '<text x="15" y="17" font-family="Patrick Hand, cursive" font-size="15.500" fill="#fff8e6" stroke="#3d2411" stroke-width="2.600" stroke-linejoin="round" paint-order="stroke">' + label + '</text></g>';
  }
  // vòng đất chung dưới chân các cây cùng bụi
  function clump(cx, cy, rx) {
    return '<ellipse cx="' + cx + '" cy="' + (cy + 1.500) + '" rx="' + (rx + 1) + '" ry="11" fill="#1a100a" opacity=".5"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="9.500" fill="#4b3121"/><ellipse cx="' + (cx - 3) + '" cy="' + (cy - 1.800) + '" rx="' + (rx - 7) + '" ry="6" fill="#64432d"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="9.500" fill="none" stroke="#fff3d6" stroke-opacity=".62" stroke-width="1.300" stroke-dasharray="3.500 3"/>';
  }
  function xmark() {
    return '<circle r="10" fill="' + L + '"/><circle r="8.600" fill="#d8392c"/><path d="M-7 -2.500 A7.400 7.400 0 0 1 5 -5.600 Q-2 -6 -7 -2.500Z" fill="#f4745c"/><path d="M-3.800 -3.800 L3.800 3.800 M3.800 -3.800 L-3.800 3.800" stroke="#fff8ea" stroke-width="3" stroke-linecap="round"/>';
  }

  // ---------- biểu tượng luật trong sổ tay (khung 24) ----------
  const nam = (c, d) => '<path d="M9.600 12 C9.800 15.500 8.600 18 8.800 20 Q12 21.800 15.200 20 C15.400 18 14.200 15.500 14.400 12Z" fill="#f3e6c8" stroke="' + L + '" stroke-width="1.500" stroke-linejoin="round"/><path d="M3 12.500 C3 1.500 21 1.500 21 12.500 Q12 15 3 12.500Z" fill="' + c + '" stroke="' + L + '" stroke-width="1.500" stroke-linejoin="round"/><path d="M6 9.600 Q7.500 6.400 11 5.800" stroke="' + d + '" stroke-width="1.700" fill="none" stroke-linecap="round"/>';
  const I = s => '<svg viewBox="0 0 24 24" aria-hidden="true">' + s + '</svg>';
  const ICON = {
    doc: I(nam('#a9adb0', '#e4e7e8') + '<circle cx="17.500" cy="17.500" r="6" fill="#cf3327" stroke="#fff8ea" stroke-width="1.300"/><path d="M15.200 15.200 L19.800 19.800 M19.800 15.200 L15.200 19.800" stroke="#fff8ea" stroke-width="2" stroke-linecap="round"/>'),
    an: I(nam('#a9adb0', '#e4e7e8') + '<circle cx="17.500" cy="17.500" r="6" fill="#2f8a3e" stroke="#fff8ea" stroke-width="1.300"/><path d="M14.700 17.700 L16.800 19.800 L20.300 15.400" stroke="#fff8ea" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    vung: I('<ellipse cx="12" cy="21" rx="6" ry="1.800" fill="' + L + '" opacity=".25"/><path d="M12 21.500 C8 16.500 4.500 13.500 4.500 9.200 A7.500 7.500 0 0 1 19.500 9.200 C19.500 13.500 16 16.500 12 21.500Z" fill="#2f7fb5" stroke="' + L + '" stroke-width="1.500" stroke-linejoin="round"/><path d="M7 9.500 A5.200 5.200 0 0 1 11 4.300" stroke="#9fd6f2" stroke-width="1.700" fill="none" stroke-linecap="round"/><circle cx="12" cy="9.300" r="2.900" fill="#fff8ea" stroke="' + L + '" stroke-width="1.300"/>'),
    cam: I('<circle cx="12" cy="12" r="10" fill="#cf3327" stroke="' + L + '" stroke-width="1.500"/><circle cx="12" cy="12" r="7" fill="#fff8ea"/><path d="M10.600 12 L10 17 H14 L13.400 12Z" fill="#d9c69c" stroke="' + L + '" stroke-width="1"/><path d="M7.500 12.500 C7.500 6.500 16.500 6.500 16.500 12.500 Q12 14 7.500 12.500Z" fill="#a9adb0" stroke="' + L + '" stroke-width="1.100"/><path d="M6 6 L18 18" stroke="#cf3327" stroke-width="2.800"/>'),
    gio: I('<path d="M5.500 10.500 C5.500 1.500 18.500 1.500 18.500 10.500" fill="none" stroke="' + L + '" stroke-width="3.600"/><path d="M5.500 10.500 C5.500 1.500 18.500 1.500 18.500 10.500" fill="none" stroke="#c58545" stroke-width="1.600"/><path d="M3.500 11 H20.500 L18.300 20.300 Q12 22 5.700 20.300Z" fill="#cc9150" stroke="' + L + '" stroke-width="1.500" stroke-linejoin="round"/><path d="M5 14.500 H19 M5.600 17.600 H18.400 M9 12 L9.500 20.500 M15 12 L14.500 20.500" stroke="#8a5526" stroke-width="1.200"/><rect x="2" y="9" width="20" height="3.600" rx="1.800" fill="#e3ad69" stroke="' + L + '" stroke-width="1.400"/>'),
  };
  // cây nấm say cho bảng thua (màu không có trong trò chơi)
  const SAY = '<ellipse cx="62" cy="88" rx="34" ry="6" fill="#140c08" opacity=".35"/><g transform="rotate(-9 62 86)"><path d="M49 52 C50 66 44 74 45 86 Q62 93 79 86 C80 74 74 66 75 52Z" fill="#f3e6c8" stroke="' + L + '" stroke-width="3" stroke-linejoin="round"/><path d="M66 56 H73 C73 68 78 76 77 85 Q70 88 63 88.500 C71 80 67 68 66 56Z" fill="#cdb489"/>' +
    '<path d="M18 52 C14 4 110 4 106 52 Q62 66 18 52Z" fill="#7fa53a" stroke="' + L + '" stroke-width="3.200" stroke-linejoin="round"/><path d="M82 21 C96 33 92 50 40 57 Q80 62 104.500 51 C105 38 97 26 82 21Z" fill="#567724"/><path d="M27 40 Q32 24 48 20" stroke="#d3ea8d" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="44" cy="40" r="6" fill="#e8f2c4"/><circle cx="66" cy="27" r="7" fill="#e8f2c4"/><circle cx="86" cy="42" r="5.500" fill="#d3e3a0"/>' +
    '<path d="M51 66 l6 6 m0 -6 l-6 6 M66 66 l6 6 m0 -6 l-6 6" stroke="' + L + '" stroke-width="2.600" stroke-linecap="round"/><path d="M55 81 q3 -4 6 0 t6 0" stroke="' + L + '" stroke-width="2.400" fill="none" stroke-linecap="round"/></g>' +
    '<g fill="none" stroke="#a7cf55" stroke-width="3" stroke-linecap="round"><path d="M16 24 q-6 -6 0 -12 t0 -10"/><path d="M110 22 q6 -6 0 -12 t0 -9"/></g>';

  root.HaiNamVe = { DEFS, mushroom, basket, zoneTag, clump, xmark, ICON, SAY };
})(window);
