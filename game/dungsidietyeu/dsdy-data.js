/* Dũng sĩ diệt yêu: dữ liệu chương, quái, trang bị và cách sinh đồ rơi. */
(function () {
  'use strict';
  // Mỗi chương: màu yêu quái (tint), bảng màu cảnh, cảnh vật, trùm
  var CH = [
    { id: 1, tint: { main: '#4f9e3a', dark: '#2c6522', acc: '#d9f06a', glow: '#9dff6a' }, name: 'Rừng Trúc U Minh', short: 'Rừng Trúc',
      intro: 'Yêu khí phủ kín rừng trúc. Mộc Thụ Yêu đang hút sinh khí của cả vùng.',
      sky: ['#9fd3c7', '#e8f1d0', '#5e8f7a'], fog: '#a9cdb8', fogNear: 30, fogFar: 120, sun: '#fff2d0', sunI: 2.6, hemi: ['#d8f0ff', '#3c5a2a'],
      ground: ['#4d7a35', '#6b9444', '#3a5f2a'], path: ['#8a7550', '#a28a5f'], mount: ['#4f7f6a', '#86ad94'],
      props: [['p_bamboo', 360, 0.9, 1.4], ['p_bush', 90, 0.8, 1.4], ['p_rock', 40, 0.7, 1.5], ['p_tree', 26, 1.0, 1.5]],
      deco: 'leaf', boss: { name: 'Mộc Thụ Yêu', hp: 1100 } },
    { id: 2, tint: { main: '#a77b3e', dark: '#62461f', acc: '#f0c060', glow: '#ffd27a' }, name: 'Đồi Hoàng Thổ', short: 'Hoàng Thổ',
      intro: 'Đất vàng nứt nẻ, đá tự dựng thành tường. Hoàng Thổ Ma Vương chờ ở đỉnh đồi.',
      sky: ['#f0b87a', '#fbe3b8', '#b77a48'], fog: '#e2b88a', fogNear: 30, fogFar: 125, sun: '#ffe0b0', sunI: 2.9, hemi: ['#ffe9c8', '#6a4a2a'],
      ground: ['#b5874a', '#c99c5a', '#8f6634'], path: ['#d8b27a', '#e6c48e'], mount: ['#a4683a', '#d49a62'],
      props: [['p_mesa', 34, 0.8, 1.6], ['p_rockR', 120, 0.7, 1.7], ['p_dead', 40, 0.8, 1.3], ['p_pillar', 18, 0.9, 1.2], ['p_bush', 30, 0.6, 1.0]],
      deco: 'dust', boss: { name: 'Hoàng Thổ Ma Vương', hp: 1450 } },
    { id: 3, tint: { main: '#3a7ac8', dark: '#22487f', acc: '#9ae8ff', glow: '#6fd0ff' }, name: 'Đầm Sen Sương Mù', short: 'Đầm Sen',
      intro: 'Đầm sen chìm trong sương. Thủy Long Yêu khuấy nước làm ngập cả làng.',
      sky: ['#7fa6c4', '#dce8ee', '#4b6f88'], fog: '#a8c1cf', fogNear: 22, fogFar: 105, sun: '#eaf4ff', sunI: 2.2, hemi: ['#dfeeff', '#2a4a4a'],
      ground: ['#5d7f4a', '#77955a', '#46663a'], path: ['#9a8a66', '#b29e74'], mount: ['#4d6c80', '#8aa5b6'],
      props: [['p_reeds', 160, 0.8, 1.4], ['p_tree', 40, 0.9, 1.4], ['p_rock', 60, 0.6, 1.3], ['p_bush', 50, 0.7, 1.2]],
      water: true, deco: 'firefly', boss: { name: 'Thủy Long Yêu', hp: 1800 } },
    { id: 4, tint: { main: '#d0482a', dark: '#82260f', acc: '#ffb03a', glow: '#ff8a3a' }, name: 'Núi Lửa Xích Diệm', short: 'Núi Lửa',
      intro: 'Dung nham chảy giữa đá đen. Hỏa Diệm Ma thiêu rụi mọi thứ trên đường đi.',
      sky: ['#3a1a24', '#a2442a', '#1c0c12'], fog: '#5a2a24', fogNear: 25, fogFar: 110, sun: '#ffb27a', sunI: 2.2, hemi: ['#ffb08a', '#1a0a0a'],
      ground: ['#3a2c2a', '#4a3a34', '#2a201e'], path: ['#5e4a3e', '#6e584a'], mount: ['#2a1416', '#5a2a22'],
      props: [['p_rockD', 140, 0.7, 1.8], ['p_crystal', 40, 0.7, 1.4], ['p_dead', 40, 0.8, 1.3], ['p_spike', 30, 0.8, 1.3]],
      lava: true, deco: 'ember', boss: { name: 'Hỏa Diệm Ma', hp: 2200 } },
    { id: 5, tint: { main: '#c9ccd6', dark: '#6f7688', acc: '#ffe28a', glow: '#ffe7a0' }, name: 'Kim Thành Yêu Điện', short: 'Kim Thành',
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

  // Mỗi vùng có 10 ải. Cấp quái = (vùng - 1) * 10 + ải; Tháp Yêu: cấp quái bằng số tầng
  var STAGES = 10, LV_MAX = 80;
  function ml(ch, st) { return (ch - 1) * STAGES + st; }
  function hpM(L) { return (1 + (L - 1) * 0.11) * Math.pow(1.008, L - 1); }
  function dmM(L) { return 1 + (L - 1) * 0.08; }
  function armorK(L) { return 150 * (1 + (L - 1) * 0.06); }
  function eliteP(L) { return Math.min(0.22, 0.06 + L * 0.0035); }
  function xpNeed(lv) { return Math.round(60 * Math.pow(lv, 1.25) + 40); }
  function xpFor(type, elite, boss, L) { return Math.round((boss ? 90 : { imp: 5, wisp: 5, brute: 14 }[type]) * (elite ? 3 : 1) * (1 + L * 0.25)); }
  // máu trùm: ải 1 đến 9 gặp phân thân, ải 10 gặp chân thân
  function bossHp(ch, L, kind) { return Math.round(1000 * (0.9 + ch * 0.06) * hpM(L) * (kind === 'chan' ? 1.25 : kind === 'thap' ? 0.9 : 0.65)); }

  // Nhóm quái trên đường (z là đoạn đường) và các đợt trong hai đấu trường. Ải càng cao càng đông.
  function waves(ch, st, floor) {
    var k = ch - 1, s = st || 1, e = Math.floor((s - 1) / 3);
    if (floor) {
      var f = floor, t = Math.min(5, Math.floor(f / 4)), w = [{ imp: 3 + t, wisp: 1 }, { imp: 2 + t, wisp: 2 + (t >> 1), brute: f >= 3 ? 1 : 0 }, { imp: 3 + t, brute: 1 + (f >= 8 ? 1 : 0), wisp: 1 + (t >> 1) }];
      if (f >= 6) w.push({ imp: 4 + t, wisp: 2, brute: 1 + (f >= 12 ? 1 : 0) });
      if (f >= 15) w.push({ imp: 5 + t, wisp: 3, brute: 2 });
      return { groups: [], a1: w, a2: w };
    }
    var a1 = [{ imp: 3 + k + e }, { imp: 2 + k, wisp: 2 + e }, { imp: 2 + e, wisp: 1 + (k > 1 ? 1 : 0), brute: 1 }];
    var a2 = [{ imp: 3 + k + e, wisp: 1 }, { wisp: 2 + (k > 2 ? 1 : 0) + e, brute: 1 }, { imp: 3 + e, brute: 1 + (k > 2 ? 1 : 0), wisp: 1 }];
    if (s >= 4) a1.push({ imp: 4 + e, brute: 1, wisp: 1 + e });
    if (s >= 7) a2.push({ imp: 3 + e, wisp: 2 + e, brute: 2 });
    return {
      groups: [{ z: 30, imp: 2 + e }, { z: 50, imp: 2 + (s > 5 ? 1 : 0), wisp: k > 0 || s > 2 ? 1 : 0 }, { z: 66, imp: 1 + e, brute: s >= 4 ? 1 : 0 },
        { z: 118, imp: 2, wisp: 1 + (k > 2 || s > 6 ? 1 : 0) }, { z: 136, imp: 2 + e, brute: k > 1 || s > 2 ? 1 : 0 }, { z: 196, imp: 2 + e, wisp: 1 + e, brute: s >= 7 ? 1 : 0 }],
      a1: a1, a2: a2
    };
  }
  // Tiềm năng: mỗi lần lên cấp được 3 điểm
  var TN = {
    str: { name: 'Sức mạnh', tip: '+1% sát thương' },
    vit: { name: 'Thể chất', tip: '+14 máu' },
    agi: { name: 'Thân pháp', tip: '+0.4% chí mạng, +0.6% tốc độ đánh' },
    spi: { name: 'Linh lực', tip: '+1.5% nạp tuyệt kỹ, +0.03 hồi máu mỗi giây' }
  };
  // Phép của yêu quái tinh anh
  var AFX = {
    cuong: { name: 'Cuồng Bạo', tip: 'chạy nhanh, đánh dồn' },
    thach: { name: 'Thạch Giáp', tip: 'chỉ nhận nửa sát thương' },
    bo:    { name: 'Bộc Phá', tip: 'nổ tung khi chết' },
    phan:  { name: 'Phân Thân', tip: 'tách ra tiểu yêu khi còn nửa máu' },
    hut:   { name: 'Hút Hồn', tip: 'tự hồi máu' }
  };

  // ================= trang bị =================
  // Phẩm: màu chữ, hệ số chỉ số chính, số dòng chỉ số phụ, bảng màu thay cho màu khoá của mô hình
  var RAR = [
    { name: 'Cơ bản',      col: '#c2c6cc', mul: 1,    aff: 0, pal: { main: '#7d7f84', dark: '#4a4b4f', glow: '#9aa0a8', trim: '#7a6248' } },
    { name: 'Thường',      col: '#ffffff', mul: 1.12, aff: 1, pal: { main: '#b9c0c9', dark: '#5d6672', glow: '#e8f0ff', trim: '#a27a4a' } },
    { name: 'Hiếm',        col: '#4fa8ff', mul: 1.3,  aff: 2, pal: { main: '#7f9fc4', dark: '#2f4663', glow: '#5fb6ff', trim: '#d6e4f5' } },
    { name: 'Sử thi',      col: '#c070ff', mul: 1.52, aff: 3, pal: { main: '#6b5a8a', dark: '#2b2238', glow: '#b86bff', trim: '#c9a6ff' } },
    { name: 'Huyền thoại', col: '#ff9a2a', mul: 1.82, aff: 4, pal: { main: '#e2a63a', dark: '#7a3e12', glow: '#ff8a2a', trim: '#fff0b0' } },
    // ba phẩm dưới chỉ có được khi tăng bậc đồ Huyền thoại bằng nguyên liệu
    { name: 'Thần thoại',  col: '#ff4d3d', mul: 2.15, aff: 5, pal: { main: '#c43a2e', dark: '#5e1210', glow: '#ff3a2a', trim: '#ffcf8a' } },
    { name: 'Tiên phẩm',   col: '#ff72d2', mul: 2.5,  aff: 5, pal: { main: '#e07ab8', dark: '#6a1f4f', glow: '#ff5fd0', trim: '#ffe0f2' } },
    { name: 'Chí tôn',     col: '#ffd84a', mul: 2.9,  aff: 6, pal: { main: '#ffd84a', dark: '#9c6a10', glow: '#fff6b0', trim: '#ffffff' } }
  ];
  var SLOTS = [
    { id: 'mu', name: 'Mũ' }, { id: 'giap', name: 'Giáp' }, { id: 'gang', name: 'Găng tay' },
    { id: 'quan', name: 'Giáp chân' }, { id: 'giay', name: 'Giày' }, { id: 'vk', name: 'Vũ khí' },
    { id: 'nhan', name: 'Nhẫn' }, { id: 'dc', name: 'Dây chuyền' }
  ];
  // Giáp và trang sức: m là mô hình (găng, giáp chân, giày có hai bên _L/_R), vai là giáp vai đi kèm áo,
  // vay là vạt giáp quanh hông, def/hp là hệ số chỉ số gốc, bonus là dòng phụ luôn có
  var ARMOR = {
    mu:   [{ id: 'mu1', name: 'Mũ sắt', m: 'a_mu1', def: 1, hp: 6 }, { id: 'mu2', name: 'Mũ sừng', m: 'a_mu2', def: 1.15, hp: 4 }, { id: 'mu3', name: 'Nón pháp sư', m: 'a_mu3', def: 0.6, bonus: 'skill' },
      { id: 'mu4', name: 'Nón lá chiến', m: 'a_mu4', def: 0.8, hp: 5, bonus: 'dodge' }, { id: 'mu5', name: 'Kim khôi rồng', m: 'a_mu5', def: 1.3, hp: 6, bonus: 'red' }],
    giap: [{ id: 'giap1', name: 'Giáp trụ', m: 'a_giap1', vai: 'a_vai1', def: 1.6, hp: 14 }, { id: 'giap2', name: 'Giáp vảy', m: 'a_giap2', vai: 'a_vai2', def: 1.25, hp: 8, bonus: 'spd' },
      { id: 'giap3', name: 'Đạo bào', m: 'a_giap3', vai: 'a_vai3', def: 0.9, hp: 6, bonus: 'skillD' }, { id: 'giap4', name: 'Giáp da thú', m: 'a_giap4', vai: 'a_vai4', def: 1.4, hp: 12, bonus: 'thorn' }],
    gang: [{ id: 'gang1', name: 'Găng tay giáp', m: 'a_gang', def: 0.6, hp: 3 }, { id: 'gang2', name: 'Bao tay du hiệp', m: 'a_gang2', def: 0.45, bonus: 'aspd' },
      { id: 'gang3', name: 'Hổ trảo', m: 'a_gang3', def: 0.5, hp: 2, bonus: 'critD' }],
    quan: [{ id: 'quan1', name: 'Giáp đùi', m: 'a_quan', vay: 1, def: 1.05, hp: 8 }, { id: 'quan2', name: 'Xà cạp lính', m: 'a_quan2', def: 0.8, bonus: 'regen' },
      { id: 'quan3', name: 'Giáp lá', m: 'a_quan3', vay: 1, def: 1.2, hp: 6, bonus: 'red' }],
    giay: [{ id: 'giay1', name: 'Ủng chiến', m: 'a_giay', def: 0.7, hp: 4 }, { id: 'giay2', name: 'Giày gió', m: 'a_giay2', def: 0.5, bonus: 'spd' },
      { id: 'giay3', name: 'Hài cỏ', m: 'a_giay3', def: 0.45, hp: 2, bonus: 'cdr' }],
    // trang sức: nhẫn tăng % sát thương, dây chuyền tăng máu tối đa
    nhan: [{ id: 'nhan1', name: 'Nhẫn ngọc', m: 'j_nhan1', bonus: 'crit' }, { id: 'nhan2', name: 'Nhẫn long xà', m: 'j_nhan2', bonus: 'elite' }, { id: 'nhan3', name: 'Nhẫn ấn', m: 'j_nhan3', bonus: 'gold' }],
    dc:   [{ id: 'dc1', name: 'Ngọc bội', m: 'j_dc1', bonus: 'regen' }, { id: 'dc2', name: 'Chuỗi bồ đề', m: 'j_dc2', bonus: 'skill' }, { id: 'dc3', name: 'Bùa nanh hổ', m: 'j_dc3', bonus: 'potion' }]
  };
  // Vũ khí: cls cận chiến (can), tầm xa (xa), ma pháp (phep); dmg hệ số sát thương mỗi đòn, spd tốc độ đánh
  // v2: kiểu thứ hai cùng lối đánh, mô hình riêng, sát thương thấp hơn một chút nhưng luôn có thêm một dòng phụ
  var WEAP = {
    kiem: { name: 'Kiếm',          cls: 'can',  m: 'w_kiem', dmg: 1.0,  spd: 1.0,  tip: 'Ba đòn liên hoàn, đòn cuối xoay tròn', v2: { name: 'Trảm mã kiếm', m: 'w_kiem2', bonus: 'critD' } },
    riu:  { name: 'Rìu chiến',     cls: 'can',  m: 'w_riu',  dmg: 1.55, spd: 0.74, tip: 'Chậm, bổ rộng, đánh choáng cự yêu', v2: { name: 'Chùy gai', m: 'w_riu2', bonus: 'elite' } },
    dao:  { name: 'Song đao',      cls: 'can',  m: 'w_dao',  dmg: 0.64, spd: 1.38, tip: 'Hai tay hai đao, bốn nhát liền', v2: { name: 'Song câu', m: 'w_dao2', bonus: 'aspd' } },
    giao: { name: 'Trường thương', cls: 'can',  m: 'w_giao', dmg: 1.12, spd: 0.92, tip: 'Đâm xa, xuyên cả hàng quái', v2: { name: 'Đại đao', m: 'w_giao2', bonus: 'atk' } },
    cung: { name: 'Cung',          cls: 'xa',   m: 'w_cung', dmg: 0.8,  spd: 1.2,  tip: 'Bắn tên nhanh, tự ngắm quái gần nhất', v2: { name: 'Cung sừng', m: 'w_cung2', bonus: 'crit' } },
    no:   { name: 'Nỏ',            cls: 'xa',   m: 'w_no',   dmg: 1.35, spd: 0.72, tip: 'Mũi tên nặng xuyên qua mọi quái trên đường', v2: { name: 'Nỏ liên châu', m: 'w_no2', bonus: 'aspd' } },
    hoa:  { name: 'Trượng lửa',    cls: 'phep', m: 'w_hoa',  dmg: 1.05, spd: 0.82, glow: '#ff7a2a', tip: 'Cầu lửa nổ lan, đốt cháy quái', v2: { name: 'Trượng phượng hoàng', m: 'w_hoa2', bonus: 'skillD' } },
    bang: { name: 'Trượng băng',   cls: 'phep', m: 'w_bang', dmg: 0.86, spd: 0.95, glow: '#7ae0ff', tip: 'Mũi băng xuyên thấu, làm chậm quái', v2: { name: 'Trượng tuyết liên', m: 'w_bang2', bonus: 'skill' } },
    sam:  { name: 'Quyển sấm',     cls: 'phep', m: 'w_sach', dmg: 0.74, spd: 1.05, glow: '#ffe86a', tip: 'Sét nảy qua ba quái liền nhau', v2: { name: 'Lôi phù', m: 'w_sach2', bonus: 'crit' } }
  };
  var WEAP_ORDER = ['kiem', 'riu', 'dao', 'giao', 'cung', 'no', 'hoa', 'bang', 'sam'];
  var CLS = {
    can:  { name: 'Cận chiến', skill: 'Lốc Kiếm',    tip: 'Xoay người chém mọi yêu quái quanh mình trong ba giây' },
    xa:   { name: 'Tầm xa',    skill: 'Mưa Tên',     tip: 'Mưa tên trút xuống bầy quái phía trước' },
    phep: { name: 'Ma pháp',   skill: 'Thiên Thạch', tip: 'Gọi thiên thạch giáng xuống chỗ quái đông nhất' }
  };
  // Chỉ số phụ: base(lv) là giá trị trung bình ở cấp đồ lv; cap là mức trần khi cộng dồn (theo %)
  var AFF = {
    hp:     { name: 'Máu tối đa',          pct: 0, base: function (lv) { return 5 + lv * 1.7; } },
    hpP:    { name: 'Máu tối đa',          pct: 1, base: function (lv) { return 3 + lv * 0.08; } },
    def:    { name: 'Giáp',                pct: 0, base: function (lv) { return 2 + lv * 0.9; } },
    atk:    { name: 'Sát thương',          pct: 1, base: function (lv) { return 6 + lv * 0.3; } },
    crit:   { name: 'Tỉ lệ chí mạng',      pct: 1, base: function (lv) { return 3 + lv * 0.12; } },
    critD:  { name: 'Sát thương chí mạng', pct: 1, base: function (lv) { return 16 + lv * 0.7; } },
    aspd:   { name: 'Tốc độ đánh',         pct: 1, base: function (lv) { return 5 + lv * 0.18; } },
    spd:    { name: 'Tốc độ chạy',         pct: 1, base: function (lv) { return 4 + lv * 0.12; } },
    regen:  { name: 'Hồi máu mỗi giây',    pct: 0, dec: 1, base: function (lv) { return 0.12 + lv * 0.018; } },
    skill:  { name: 'Nạp tuyệt kỹ',        pct: 1, base: function (lv) { return 8 + lv * 0.35; } },
    skillD: { name: 'Sát thương tuyệt kỹ', pct: 1, base: function (lv) { return 10 + lv * 0.4; } },
    elite:  { name: 'Sát thương lên tinh anh và trùm', pct: 1, base: function (lv) { return 6 + lv * 0.25; } },
    dodge:  { name: 'Né đòn',              pct: 1, cap: 35, base: function (lv) { return 2 + lv * 0.05; } },
    red:    { name: 'Giảm sát thương nhận', pct: 1, cap: 40, base: function (lv) { return 2 + lv * 0.06; } },
    thorn:  { name: 'Phản sát thương',     pct: 1, base: function (lv) { return 8 + lv * 0.4; } },
    cdr:    { name: 'Hồi lướt né nhanh',   pct: 1, cap: 50, base: function (lv) { return 6 + lv * 0.12; } },
    potion: { name: 'Bình máu hồi thêm',   pct: 1, base: function (lv) { return 8 + lv * 0.25; } },
    gold:   { name: 'Linh thạch rơi thêm', pct: 1, base: function (lv) { return 6 + lv * 0.2; } },
    xp:     { name: 'Kinh nghiệm',         pct: 1, base: function (lv) { return 4 + lv * 0.12; } }
  };
  var POOL = {
    vk:   ['atk', 'crit', 'critD', 'aspd', 'skill', 'skillD', 'elite'],
    mu:   ['hp', 'hpP', 'def', 'regen', 'skill', 'crit', 'xp'],
    giap: ['hp', 'hpP', 'def', 'regen', 'red', 'thorn', 'atk'],
    gang: ['crit', 'critD', 'aspd', 'atk', 'def', 'elite'],
    quan: ['hp', 'def', 'regen', 'spd', 'dodge', 'red'],
    giay: ['spd', 'hp', 'def', 'regen', 'dodge', 'cdr'],
    nhan: ['atk', 'crit', 'critD', 'aspd', 'skillD', 'elite', 'gold'],
    dc:   ['hp', 'hpP', 'regen', 'skill', 'potion', 'xp', 'gold', 'red']
  };
  // Sức mạnh huyền thoại, mỗi món Huyền thoại có một
  var LEG = {
    bao:   { name: 'Hỏa Bạo',    tip: 'Đòn đánh có 18% gây nổ lửa quanh mục tiêu' },
    sinh:  { name: 'Sinh Mệnh',  tip: 'Bình máu hồi gấp rưỡi' },
    loi:   { name: 'Lôi Đình',   tip: 'Đòn chí mạng phóng sét sang ba quái gần đó' },
    kc:    { name: 'Kim Cương',  tip: 'Cứ 8 giây có một lớp khiên chặn trọn một đòn' },
    phong: { name: 'Cuồng Phong', tip: 'Lướt né cuốn theo lốc gió chém quái xung quanh' },
    bangp: { name: 'Băng Phách', tip: 'Đòn đánh làm quái chậm 40% trong 2 giây' },
    than:  { name: 'Thần Tốc',   tip: 'Đòn đánh ngay sau khi lướt né gây gấp đôi sát thương' },
    ho:    { name: 'Hộ Thể',     tip: 'Khi máu dưới 35%, nhận ít hơn 35% sát thương' }
  };
  var ADJ = [['cũ', 'sờn', 'mẻ'], [''], ['Tinh Thiết', 'Lam Ngọc', 'Phong Vân', 'Bạch Hổ', 'Hàn Thiết'], ['Tử Lôi', 'Huyết Nguyệt', 'Thanh Long', 'Hắc Diệm', 'U Minh']];

  function pick(a, R) { return a[Math.floor(R() * a.length) % a.length]; }
  // Chọn phẩm. luck > 1 đẩy tỉ lệ phẩm cao lên, minR là phẩm thấp nhất
  function rollRar(R, luck, minR) {
    var w = [50, 32, 13, 4, 0.8].map(function (v, i) { return i >= 2 ? v * (luck || 1) : v; });
    for (var i = 0; i < (minR || 0); i++) w[i] = 0;
    var t = w.reduce(function (a, b) { return a + b; }, 0), x = R() * t;
    for (var k = 0; k < 5; k++) { x -= w[k]; if (x <= 0) return k; }
    return 4;
  }
  function affVal(k, lv, r, R) {
    var v = AFF[k].base(lv) * (0.75 + R() * 0.4) * (1 + r * 0.07);
    return AFF[k].dec ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v));
  }
  // Sinh một món: o = { s: ô, b: loại, v: kiểu vũ khí, r: phẩm, lv: cấp }, ô hoặc loại bỏ trống thì chọn ngẫu nhiên
  function makeItem(o, R) {
    R = R || Math.random;
    var s = o.s || (o.b ? 'vk' : pick(['mu', 'giap', 'gang', 'quan', 'giay', 'vk', 'vk', 'nhan', 'dc'], R));
    var r = o.r == null ? rollRar(R, o.luck, o.minR) : o.r, lv = Math.max(1, o.lv || 1), mul = RAR[r].mul;
    var it = { s: s, r: r, lv: lv, p: 0, a: {}, l: null };
    var pool = POOL[s].slice(), nm, bonus = null, rv = function () { return 0.94 + R() * 0.12; };
    if (s === 'vk') {
      it.b = o.b || pick(WEAP_ORDER, R);
      var W = WEAP[it.b];
      it.v = o.v != null ? o.v : R() < 0.5 ? 1 : 0;
      it.dmg = Math.round(W.dmg * (it.v ? 0.92 : 1) * (9 + lv * 1.15) * mul * rv());
      nm = it.v ? W.v2.name : W.name; if (it.v) bonus = W.v2.bonus;
    } else {
      var list = ARMOR[s], base = o.b ? list.filter(function (x) { return x.id === o.b; })[0] : pick(list, R);
      it.b = base.id; nm = base.name; bonus = base.bonus || null;
      if (s === 'nhan') it.ap = Math.max(1, Math.round((3 + lv * 0.2) * mul * rv()));
      else if (s === 'dc') it.hp = Math.round((10 + lv * 2.4) * mul * rv());
      else {
        it.def = Math.round(base.def * (3 + lv * 1.45) * mul * rv());
        if (base.hp) it.hp = Math.round(base.hp * (1 + lv * 0.16) * mul);
      }
    }
    if (bonus) { it.a[bonus] = affVal(bonus, lv, r, R); pool = pool.filter(function (k) { return k !== bonus; }); }
    for (var i = 0; i < RAR[r].aff && pool.length; i++) {
      var j = Math.floor(R() * pool.length) % pool.length, k = pool.splice(j, 1)[0];
      it.a[k] = affVal(k, lv, r, R);
    }
    if (r >= 4) { it.l = pick(Object.keys(LEG), R); nm += ' ' + LEG[it.l].name; }
    else { var ad = pick(ADJ[r], R); if (ad) nm += ' ' + ad; }
    it.n = nm;
    return it;
  }
  function armorBase(it) { return it.s === 'vk' ? null : ARMOR[it.s].filter(function (x) { return x.id === it.b; })[0]; }
  function weapModel(it) { var W = WEAP[it.b]; return it.v ? W.v2.m : W.m; }
  // chỉ số chính sau cường hoá: mỗi cấp +8%. Vũ khí: sát thương; nhẫn: % sát thương; dây chuyền: máu; giáp: giáp
  function mainVal(it) {
    var k = 1 + it.p * 0.08;
    return Math.round((it.s === 'vk' ? it.dmg : it.s === 'nhan' ? it.ap : it.s === 'dc' ? it.hp : it.def) * k);
  }
  function salvage(it) { return Math.round([2, 5, 12, 30, 80, 160, 320, 640][it.r] * (1 + it.lv * 0.08) * (1 + it.p * 0.35)); }
  function upCost(it) { return Math.round((it.p + 1) * (8 + it.lv * 1.6) * (1 + it.r * 0.45)); }
  var UP_MAX = 10;
  function itemLv(L, R) { return Math.max(1, Math.round(L) + Math.floor((R || Math.random)() * 3)); }

  // ================= tăng bậc: Huyền thoại (cam) → Thần thoại (đỏ) → Tiên phẩm (hồng) → Chí tôn (vàng) =================
  // Nguyên liệu do yêu quái rơi ra; mô hình và bảng màu thay màu khoá
  var MAT = {
    xt: { name: 'Xích tinh',    col: '#ff6a55', m: 'm_xt', pal: ['#c43a2e', '#5e1210', '#ff4a3a', '#ffcf8a'] },
    dh: { name: 'Đào hoa tinh', col: '#ff8ad8', m: 'm_dh', pal: ['#e07ab8', '#6a1f4f', '#ff6fd0', '#ffe0f2'] },
    kl: { name: 'Kim long lân', col: '#ffd84a', m: 'm_kl', pal: ['#e8b040', '#7a4a10', '#ffd84a', '#fff3b0'] }
  };
  var TIER = [null, null, null, null, { xt: 12, g: [100, 6] }, { dh: 12, xt: 20, g: [200, 10] }, { kl: 10, dh: 20, g: [400, 16] }];
  function tierCost(it) {
    var t = TIER[it.r]; if (!t) return null;
    return { xt: t.xt || 0, dh: t.dh || 0, kl: t.kl || 0, gem: Math.round(t.g[0] + it.lv * t.g[1]) };
  }
  // chỉ số chính nhân theo hệ số phẩm, dòng phụ cũ mạnh thêm 15%, thêm dòng mới cho đủ số dòng, lên Chí tôn có thêm một sức mạnh huyền thoại
  function tierUp(it, R) {
    R = R || Math.random;
    var r0 = it.r, r1 = r0 + 1, k = RAR[r1].mul / RAR[r0].mul;
    if (it.dmg) it.dmg = Math.round(it.dmg * k);
    if (it.ap) it.ap = Math.max(it.ap + 1, Math.round(it.ap * k));
    if (it.def) it.def = Math.round(it.def * k);
    if (it.hp) it.hp = Math.round(it.hp * k);
    for (var key in it.a) { var v = it.a[key] * 1.15; it.a[key] = AFF[key].dec ? Math.max(Math.round((it.a[key] + 0.1) * 10) / 10, Math.round(v * 10) / 10) : Math.max(it.a[key] + 1, Math.round(v)); }
    var pool = POOL[it.s].filter(function (x) { return !(x in it.a); }), need = RAR[r1].aff - RAR[r0].aff;
    for (var i = 0; i < need && pool.length; i++) { var j = Math.floor(R() * pool.length) % pool.length, nk = pool.splice(j, 1)[0]; it.a[nk] = affVal(nk, it.lv, r1, R); }
    if (r1 === 7 && !it.l2) { var lg = Object.keys(LEG).filter(function (x) { return x !== it.l; }); it.l2 = pick(lg, R); }
    it.r = r1;
    return it;
  }
  // nguyên liệu rơi theo loại quái: thuong, tinhanh, phan (phân thân trùm), chan (chân thân), thap (tầng tháp)
  function matDrop(kind, L, R) {
    R = R || Math.random; var o = { xt: 0, dh: 0, kl: 0 };
    if (kind === 'thuong') { if (R() < 0.04) o.xt = 1; if (L >= 20 && R() < 0.01) o.dh = 1; }
    else if (kind === 'tinhanh') { if (R() < 0.4) o.xt = R() < 0.35 ? 2 : 1; if (L >= 15 && R() < 0.12) o.dh = 1; if (L >= 30 && R() < 0.03) o.kl = 1; }
    else if (kind === 'phan') { o.xt = 2 + Math.floor(R() * 3); if (R() < 0.5) o.dh = 1; if (L >= 25 && R() < 0.15) o.kl = 1; }
    else if (kind === 'chan') { o.xt = 4 + Math.floor(R() * 3); o.dh = 1 + Math.floor(R() * 3); if (R() < 0.5) o.kl = 1; }
    else if (kind === 'thap') { o.xt = 1 + Math.floor(R() * 3); if (L % 5 === 0) { o.dh = 1 + Math.floor(R() * 2); if (R() < 0.25) o.kl = 1; } if (L % 10 === 0) o.kl += 1 + Math.floor(R() * 2); }
    return o;
  }
  // bình máu: hồi theo % máu tối đa, mang tối đa max bình, chờ cd giây giữa hai lần uống
  var POT = { name: 'Bình máu', m: 'm_pot', pal: ['#e8dcd2', '#a0948a', '#ff2f45', '#e8c060'], heal: 0.4, max: 5, cd: 4 };
  function potCost(lv) { return 15 + lv * 2; }

  // ================= chênh cấp: quái cao cấp hơn dũng sĩ thì đánh đau hơn và chịu đòn ít hơn =================
  function gapAtk(g) { return g <= 0 ? 1 : Math.min(12, 1 + 0.08 * g + 0.004 * g * g); }
  function gapDef(g) { return g <= 0 ? 1 : 1 / (1 + 0.07 * g + 0.002 * g * g); }
  // dũng sĩ cao hơn quái quá 8 cấp thì kinh nghiệm giảm dần
  function gapXp(g) { return g >= -8 ? 1 : Math.max(0.25, 1 - (-g - 8) * 0.06); }

  // ================= hình món đồ: các mô hình ghép lại, dùng chung cho đồ rơi 3D và icon trong túi =================
  // mỗi phần: [mô hình, x, y, z, xoay quanh trục đứng]
  function lootParts(it) {
    if (it.s === 'vk') return [[weapModel(it), 0, 0, 0, it.b === 'cung' ? Math.PI / 2 : 0]];
    var b = armorBase(it);
    if (it.s === 'giap') { var p = [[b.m, 0, 0, 0]]; if (b.vai) p.push([b.vai + '_L', 0.24, 0.43, 0], [b.vai + '_R', -0.24, 0.43, 0]); return p; }
    if (it.s === 'gang' || it.s === 'giay') return [[b.m + '_L', 0.11, 0, 0], [b.m + '_R', -0.11, 0, 0]];
    if (it.s === 'quan') { var q = [[b.m + '_L', 0.1, 0, 0], [b.m + '_R', -0.1, 0, 0]]; if (b.vay) q.push(['a_vay', 0, 0.1, 0]); return q; }
    return [[b.m, 0, 0, 0]];
  }
  // góc nhìn của icon: vũ khí nằm chéo, sách nhìn thẳng
  function icoView(it) {
    if (it.s === 'vk') return it.b === 'sam' ? { roll: 0, yaw: -0.4, pitch: 0.2 } : { roll: -0.8, yaw: -0.35, pitch: 0.25 };
    if (it.s === 'nhan' || it.s === 'dc') return { yaw: -0.3, pitch: 0.25 };
    return { yaw: -0.5, pitch: 0.3 };
  }

  window.DSDY_D = { CH: CH, EN: EN, waves: waves, STAGES: STAGES, LV_MAX: LV_MAX, ml: ml, hpM: hpM, dmM: dmM, eliteP: eliteP, armorK: armorK, bossHp: bossHp, xpNeed: xpNeed, xpFor: xpFor, TN: TN, AFX: AFX, RAR: RAR, SLOTS: SLOTS, ARMOR: ARMOR, WEAP: WEAP, WEAP_ORDER: WEAP_ORDER, CLS: CLS, AFF: AFF, LEG: LEG,
    rollRar: rollRar, makeItem: makeItem, armorBase: armorBase, weapModel: weapModel, mainVal: mainVal, salvage: salvage, upCost: upCost, UP_MAX: UP_MAX, itemLv: itemLv,
    MAT: MAT, TIER: TIER, tierCost: tierCost, tierUp: tierUp, matDrop: matDrop, POT: POT, potCost: potCost, gapAtk: gapAtk, gapDef: gapDef, gapXp: gapXp,
    lootParts: lootParts, icoView: icoView, affVal: affVal, POOL: POOL };
})();
