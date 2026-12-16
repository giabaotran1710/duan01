/* Dũng sĩ diệt yêu: dữ liệu chương, ngũ hành, quái, nâng cấp. */
(function () {
  'use strict';
  // Ngũ hành tương khắc: Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim
  var EL = {
    kim:  { name: 'Kim',  khac: 'moc',  main: '#c9ccd6', dark: '#6f7688', acc: '#ffe28a', glow: '#ffe7a0', icon: 'swords',
            skill: 'Kiếm Trận', skillTip: 'Tám thanh kiếm xoay quanh người, chém quái ở gần.' },
    moc:  { name: 'Mộc',  khac: 'tho',  main: '#4f9e3a', dark: '#2c6522', acc: '#d9f06a', glow: '#9dff6a', icon: 'leaf',
            skill: 'Đằng La', skillTip: 'Dây leo trói quái quanh người và hồi máu.' },
    thuy: { name: 'Thủy', khac: 'hoa',  main: '#3a7ac8', dark: '#22487f', acc: '#9ae8ff', glow: '#6fd0ff', icon: 'drop',
            skill: 'Lãng Triều', skillTip: 'Sóng nước cuốn phăng quái phía trước.' },
    hoa:  { name: 'Hỏa',  khac: 'kim',  main: '#d0482a', dark: '#82260f', acc: '#ffb03a', glow: '#ff8a3a', icon: 'fire',
            skill: 'Hỏa Luân', skillTip: 'Vòng lửa nổ quanh người, quái bị đốt cháy.' },
    tho:  { name: 'Thổ',  khac: 'thuy', main: '#a77b3e', dark: '#62461f', acc: '#f0c060', glow: '#ffd27a', icon: 'mountain',
            skill: 'Thạch Thuẫn', skillTip: 'Gai đá trồi lên và khiên đá đỡ đòn.' }
  };
  var EL_ORDER = ['kim', 'moc', 'tho', 'thuy', 'hoa'];
  function mult(att, def) { if (EL[att].khac === def) return 2; if (EL[def].khac === att) return 0.5; return 1; }

  // Mỗi chương: hành của quái, bảng màu cảnh, cảnh vật, trùm
  var CH = [
    { id: 1, el: 'moc', name: 'Rừng Trúc U Minh', short: 'Rừng Trúc',
      intro: 'Yêu khí phủ kín rừng trúc. Mộc Thụ Yêu đang hút sinh khí của cả vùng.',
      sky: ['#9fd3c7', '#e8f1d0', '#5e8f7a'], fog: '#a9cdb8', fogNear: 30, fogFar: 120, sun: '#fff2d0', sunI: 2.6, hemi: ['#d8f0ff', '#3c5a2a'],
      ground: ['#4d7a35', '#6b9444', '#3a5f2a'], path: ['#8a7550', '#a28a5f'], mount: ['#4f7f6a', '#86ad94'],
      props: [['p_bamboo', 360, 0.9, 1.4], ['p_bush', 90, 0.8, 1.4], ['p_rock', 40, 0.7, 1.5], ['p_tree', 26, 1.0, 1.5]],
      deco: 'leaf', boss: { name: 'Mộc Thụ Yêu', hp: 1100 } },
    { id: 2, el: 'tho', name: 'Đồi Hoàng Thổ', short: 'Hoàng Thổ',
      intro: 'Đất vàng nứt nẻ, đá tự dựng thành tường. Hoàng Thổ Ma Vương chờ ở đỉnh đồi.',
      sky: ['#f0b87a', '#fbe3b8', '#b77a48'], fog: '#e2b88a', fogNear: 30, fogFar: 125, sun: '#ffe0b0', sunI: 2.9, hemi: ['#ffe9c8', '#6a4a2a'],
      ground: ['#b5874a', '#c99c5a', '#8f6634'], path: ['#d8b27a', '#e6c48e'], mount: ['#a4683a', '#d49a62'],
      props: [['p_mesa', 34, 0.8, 1.6], ['p_rockR', 120, 0.7, 1.7], ['p_dead', 40, 0.8, 1.3], ['p_pillar', 18, 0.9, 1.2], ['p_bush', 30, 0.6, 1.0]],
      deco: 'dust', boss: { name: 'Hoàng Thổ Ma Vương', hp: 1450 } },
    { id: 3, el: 'thuy', name: 'Đầm Sen Sương Mù', short: 'Đầm Sen',
      intro: 'Đầm sen chìm trong sương. Thủy Long Yêu khuấy nước làm ngập cả làng.',
      sky: ['#7fa6c4', '#dce8ee', '#4b6f88'], fog: '#a8c1cf', fogNear: 22, fogFar: 105, sun: '#eaf4ff', sunI: 2.2, hemi: ['#dfeeff', '#2a4a4a'],
      ground: ['#5d7f4a', '#77955a', '#46663a'], path: ['#9a8a66', '#b29e74'], mount: ['#4d6c80', '#8aa5b6'],
      props: [['p_reeds', 160, 0.8, 1.4], ['p_tree', 40, 0.9, 1.4], ['p_rock', 60, 0.6, 1.3], ['p_bush', 50, 0.7, 1.2]],
      water: true, deco: 'firefly', boss: { name: 'Thủy Long Yêu', hp: 1800 } },
    { id: 4, el: 'hoa', name: 'Núi Lửa Xích Diệm', short: 'Núi Lửa',
      intro: 'Dung nham chảy giữa đá đen. Hỏa Diệm Ma thiêu rụi mọi thứ trên đường đi.',
      sky: ['#3a1a24', '#a2442a', '#1c0c12'], fog: '#5a2a24', fogNear: 25, fogFar: 110, sun: '#ffb27a', sunI: 2.2, hemi: ['#ffb08a', '#1a0a0a'],
      ground: ['#3a2c2a', '#4a3a34', '#2a201e'], path: ['#5e4a3e', '#6e584a'], mount: ['#2a1416', '#5a2a22'],
      props: [['p_rockD', 140, 0.7, 1.8], ['p_crystal', 40, 0.7, 1.4], ['p_dead', 40, 0.8, 1.3], ['p_spike', 30, 0.8, 1.3]],
      lava: true, deco: 'ember', boss: { name: 'Hỏa Diệm Ma', hp: 2200 } },
    { id: 5, el: 'kim', name: 'Kim Thành Yêu Điện', short: 'Kim Thành',
      intro: 'Thành vàng của Kim Giáp Yêu Vương, kẻ gieo yêu khí khắp năm vùng. Đây là trận cuối.',
      sky: ['#2a2a4a', '#8a7ab8', '#14142a'], fog: '#5a5478', fogNear: 28, fogFar: 120, sun: '#e8e4ff', sunI: 2.4, hemi: ['#d8d0ff', '#2a2440'],
      ground: ['#5a5a66', '#6e6e7a', '#44444e'], path: ['#9a8e70', '#b8a984'], mount: ['#2c2a46', '#5e5880'],
      props: [['p_pillar', 60, 0.9, 1.4], ['p_crystalG', 60, 0.7, 1.5], ['p_rock', 80, 0.7, 1.5], ['p_spike', 40, 0.8, 1.2]],
      deco: 'sparkle', boss: { name: 'Kim Giáp Yêu Vương', hp: 2700 } }
  ];

  // Quái thường. hp, tốc độ, sát thương theo mức Thường.
  var EN = {
    imp:   { name: 'Tiểu yêu', hp: 46, spd: 3.4, dmg: 8, range: 1.35, wind: 0.42, cd: 1.1, r: 0.45, stones: [1, 2], mass: 1 },
    wisp:  { name: 'Hồn ma',   hp: 34, spd: 2.6, dmg: 10, range: 8.5, wind: 0.6, cd: 2.3, r: 0.45, stones: [1, 3], mass: 0.8 },
    brute: { name: 'Cự yêu',   hp: 170, spd: 2.3, dmg: 18, range: 2.6, wind: 0.85, cd: 2.0, r: 0.9, stones: [3, 5], mass: 3 }
  };

  // Mỗi chương: nhóm quái trên đường và đợt trong hai đấu trường. Số là lượng quái mỗi loại.
  function waves(ch) {
    var k = ch - 1;
    return {
      groups: [{ z: 34, imp: 2 + (k > 1 ? 1 : 0) }, { z: 58, imp: 2, wisp: k > 0 ? 1 : 0 }, { z: 118, imp: 2, wisp: 1 + (k > 2 ? 1 : 0) }, { z: 142, imp: 2 + (k > 2 ? 1 : 0), brute: k > 1 ? 1 : 0 }],
      a1: [{ imp: 3 + k }, { imp: 2 + k, wisp: 2 }, { imp: 2, wisp: 1 + (k > 1 ? 1 : 0), brute: 1 }],
      a2: [{ imp: 3 + k, wisp: 1 }, { wisp: 2 + (k > 2 ? 1 : 0), brute: 1 }, { imp: 3, brute: 1 + (k > 2 ? 1 : 0), wisp: 1 }]
    };
  }

  var DIFF = {
    de:    { name: 'Dễ',    hp: 0.72, dmg: 0.55, spd: 0.92, agg: 0.75 },
    thuong:{ name: 'Thường', hp: 1,    dmg: 1,    spd: 1,    agg: 1 },
    kho:   { name: 'Khó',    hp: 1.35, dmg: 1.45, spd: 1.1,  agg: 1.3 }
  };

  var UP = {
    hp:  { name: 'Máu',      tip: '+20 máu tối đa', base: 30, max: 8 },
    atk: { name: 'Sức đánh', tip: '+12% sát thương', base: 40, max: 8 },
    sp:  { name: 'Linh lực', tip: 'Đầy thanh tuyệt kỹ nhanh hơn 15%', base: 35, max: 6 }
  };
  function upCost(k, lv) { return Math.round(UP[k].base * (1 + lv * 0.75)); }

  window.DSDY_D = { EL: EL, EL_ORDER: EL_ORDER, mult: mult, CH: CH, EN: EN, waves: waves, DIFF: DIFF, UP: UP, upCost: upCost };
})();
