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
    spi: { name: 'Linh lực', tip: '+1.5% nạp tuyệt kỹ, +0.15 hồi máu' }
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
    { name: 'Huyền thoại', col: '#ff9a2a', mul: 1.82, aff: 4, pal: { main: '#e2a63a', dark: '#7a3e12', glow: '#ff8a2a', trim: '#fff0b0' } }
  ];
  var SLOTS = [
    { id: 'mu', name: 'Mũ' }, { id: 'giap', name: 'Giáp' }, { id: 'gang', name: 'Găng tay' },
    { id: 'quan', name: 'Giáp chân' }, { id: 'giay', name: 'Giày' }, { id: 'vk', name: 'Vũ khí' }
  ];
  // Giáp: m là mô hình, def/hp là hệ số chỉ số gốc, bonus là dòng phụ luôn có
  var ARMOR = {
    mu:   [{ id: 'mu1', name: 'Mũ sắt', m: 'a_mu1', def: 1, hp: 6 }, { id: 'mu2', name: 'Mũ sừng', m: 'a_mu2', def: 1.15, hp: 4 }, { id: 'mu3', name: 'Nón pháp sư', m: 'a_mu3', def: 0.6, bonus: 'skill' }],
    giap: [{ id: 'giap1', name: 'Giáp trụ', m: 'a_giap1', vai: 'a_vai1', def: 1.6, hp: 14 }, { id: 'giap2', name: 'Giáp vảy', m: 'a_giap2', vai: 'a_vai2', def: 1.25, hp: 8, bonus: 'spd' }],
    gang: [{ id: 'gang1', name: 'Găng tay giáp', m: 'a_gang', def: 0.6, hp: 3 }, { id: 'gang2', name: 'Bao tay du hiệp', m: 'a_gang', def: 0.45, bonus: 'aspd' }],
    quan: [{ id: 'quan1', name: 'Giáp đùi', m: 'a_quan', def: 1.05, hp: 8 }, { id: 'quan2', name: 'Xà cạp lính', m: 'a_quan', def: 0.8, bonus: 'regen' }],
    giay: [{ id: 'giay1', name: 'Ủng chiến', m: 'a_giay', def: 0.7, hp: 4 }, { id: 'giay2', name: 'Giày gió', m: 'a_giay', def: 0.5, bonus: 'spd' }]
  };
  // Vũ khí: cls cận chiến (can), tầm xa (xa), ma pháp (phep); dmg hệ số sát thương mỗi đòn, spd tốc độ đánh
  var WEAP = {
    kiem: { name: 'Kiếm',          cls: 'can',  m: 'w_kiem', dmg: 1.0,  spd: 1.0,  tip: 'Ba đòn liên hoàn, đòn cuối xoay tròn' },
    riu:  { name: 'Rìu chiến',     cls: 'can',  m: 'w_riu',  dmg: 1.55, spd: 0.74, tip: 'Chậm, bổ rộng, đánh choáng cự yêu' },
    dao:  { name: 'Song đao',      cls: 'can',  m: 'w_dao',  dmg: 0.64, spd: 1.38, tip: 'Hai tay hai đao, bốn nhát liền' },
    giao: { name: 'Trường thương', cls: 'can',  m: 'w_giao', dmg: 1.12, spd: 0.92, tip: 'Đâm xa, xuyên cả hàng quái' },
    cung: { name: 'Cung',          cls: 'xa',   m: 'w_cung', dmg: 0.8,  spd: 1.2,  tip: 'Bắn tên nhanh, tự ngắm quái gần nhất' },
    no:   { name: 'Nỏ',            cls: 'xa',   m: 'w_no',   dmg: 1.35, spd: 0.72, tip: 'Mũi tên nặng xuyên qua mọi quái trên đường' },
    hoa:  { name: 'Trượng lửa',    cls: 'phep', m: 'w_hoa',  dmg: 1.05, spd: 0.82, glow: '#ff7a2a', tip: 'Cầu lửa nổ lan, đốt cháy quái' },
    bang: { name: 'Trượng băng',   cls: 'phep', m: 'w_bang', dmg: 0.86, spd: 0.95, glow: '#7ae0ff', tip: 'Mũi băng xuyên thấu, làm chậm quái' },
    sam:  { name: 'Quyển sấm',     cls: 'phep', m: 'w_sach', dmg: 0.74, spd: 1.05, glow: '#ffe86a', tip: 'Sét nảy qua ba quái liền nhau' }
  };
  var WEAP_ORDER = ['kiem', 'riu', 'dao', 'giao', 'cung', 'no', 'hoa', 'bang', 'sam'];
  var CLS = {
    can:  { name: 'Cận chiến', skill: 'Lốc Kiếm',    tip: 'Xoay người chém mọi yêu quái quanh mình trong ba giây' },
    xa:   { name: 'Tầm xa',    skill: 'Mưa Tên',     tip: 'Mưa tên trút xuống bầy quái phía trước' },
    phep: { name: 'Ma pháp',   skill: 'Thiên Thạch', tip: 'Gọi thiên thạch giáng xuống chỗ quái đông nhất' }
  };
  // Chỉ số phụ: base(lv) là giá trị trung bình ở cấp đồ lv
  var AFF = {
    hp:    { name: 'Máu tối đa',         pct: 0, base: function (lv) { return 5 + lv * 1.7; } },
    def:   { name: 'Giáp',               pct: 0, base: function (lv) { return 2 + lv * 0.9; } },
    atk:   { name: 'Sát thương',         pct: 1, base: function (lv) { return 6 + lv * 0.3; } },
    crit:  { name: 'Tỉ lệ chí mạng',     pct: 1, base: function (lv) { return 3 + lv * 0.12; } },
    critD: { name: 'Sát thương chí mạng', pct: 1, base: function (lv) { return 16 + lv * 0.7; } },
    aspd:  { name: 'Tốc độ đánh',        pct: 1, base: function (lv) { return 5 + lv * 0.18; } },
    spd:   { name: 'Tốc độ chạy',        pct: 1, base: function (lv) { return 4 + lv * 0.12; } },
    regen: { name: 'Hồi máu mỗi giây',   pct: 0, dec: 1, base: function (lv) { return 0.6 + lv * 0.09; } },
    steal: { name: 'Hút máu',            pct: 1, dec: 1, base: function (lv) { return 1.5 + lv * 0.06; } },
    skill: { name: 'Nạp tuyệt kỹ',       pct: 1, base: function (lv) { return 8 + lv * 0.35; } }
  };
  var POOL = {
    vk: ['atk', 'crit', 'critD', 'aspd', 'steal', 'skill'], mu: ['hp', 'def', 'regen', 'skill', 'crit'], giap: ['hp', 'def', 'regen', 'steal', 'atk'],
    gang: ['crit', 'critD', 'aspd', 'atk', 'def'], quan: ['hp', 'def', 'regen', 'spd'], giay: ['spd', 'hp', 'def', 'regen']
  };
  // Sức mạnh huyền thoại, mỗi món Huyền thoại có một
  var LEG = {
    bao:   { name: 'Hỏa Bạo',    tip: 'Đòn đánh có 18% gây nổ lửa quanh mục tiêu' },
    sinh:  { name: 'Sinh Mệnh',  tip: 'Mỗi yêu quái bị diệt hồi 5% máu' },
    loi:   { name: 'Lôi Đình',   tip: 'Đòn chí mạng phóng sét sang ba quái gần đó' },
    kc:    { name: 'Kim Cương',  tip: 'Cứ 8 giây có một lớp khiên chặn trọn một đòn' },
    phong: { name: 'Cuồng Phong', tip: 'Lướt né cuốn theo lốc gió chém quái xung quanh' },
    bangp: { name: 'Băng Phách', tip: 'Đòn đánh làm quái chậm 40% trong 2 giây' }
  };
  var ADJ = [['cũ', 'sờn', 'mẻ'], [''], ['Tinh Thiết', 'Lam Ngọc', 'Phong Vân', 'Bạch Hổ', 'Hàn Thiết'], ['Tử Lôi', 'Huyết Nguyệt', 'Thanh Long', 'Hắc Diệm', 'U Minh']];

  function pick(a, R) { return a[Math.floor(R() * a.length) % a.length]; }
  // Chọn phẩm. luck > 1 đẩy tỉ lệ phẩm cao lên, minR là phẩm thấp nhất
  function rollRar(R, luck, minR) {
    var w = [46, 33, 15, 5, 1.2].map(function (v, i) { return i >= 2 ? v * (luck || 1) : v; });
    for (var i = 0; i < (minR || 0); i++) w[i] = 0;
    var t = w.reduce(function (a, b) { return a + b; }, 0), x = R() * t;
    for (var k = 0; k < 5; k++) { x -= w[k]; if (x <= 0) return k; }
    return 4;
  }
  function affVal(k, lv, r, R) {
    var v = AFF[k].base(lv) * (0.75 + R() * 0.4) * (1 + r * 0.07);
    return AFF[k].dec ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v));
  }
  // Sinh một món: o = { s: ô, b: loại, r: phẩm, lv: cấp }, ô hoặc loại bỏ trống thì chọn ngẫu nhiên
  function makeItem(o, R) {
    R = R || Math.random;
    var s = o.s || (o.b ? 'vk' : pick(['mu', 'giap', 'gang', 'quan', 'giay', 'vk', 'vk'], R));
    var r = o.r == null ? rollRar(R, o.luck, o.minR) : o.r, lv = Math.max(1, o.lv || 1);
    var it = { s: s, r: r, lv: lv, p: 0, a: {}, l: null };
    var pool = POOL[s].slice(), nm;
    if (s === 'vk') {
      it.b = o.b || pick(WEAP_ORDER, R);
      var W = WEAP[it.b];
      it.dmg = Math.round(W.dmg * (9 + lv * 1.15) * RAR[r].mul * (0.94 + R() * 0.12));
      nm = W.name;
    } else {
      var list = ARMOR[s], base = o.b ? list.filter(function (x) { return x.id === o.b; })[0] : pick(list, R);
      it.b = base.id;
      it.def = Math.round(base.def * (3 + lv * 1.45) * RAR[r].mul * (0.94 + R() * 0.12));
      if (base.hp) it.hp = Math.round(base.hp * (1 + lv * 0.16) * RAR[r].mul);
      if (base.bonus) { it.a[base.bonus] = affVal(base.bonus, lv, r, R); pool = pool.filter(function (k) { return k !== base.bonus; }); }
      nm = base.name;
    }
    for (var i = 0; i < RAR[r].aff && pool.length; i++) {
      var j = Math.floor(R() * pool.length) % pool.length, k = pool.splice(j, 1)[0];
      it.a[k] = affVal(k, lv, r, R);
    }
    if (r === 4) { it.l = pick(Object.keys(LEG), R); nm += ' ' + LEG[it.l].name; }
    else { var ad = pick(ADJ[r], R); if (ad) nm += ' ' + ad; }
    it.n = nm;
    return it;
  }
  function armorBase(it) { return it.s === 'vk' ? null : ARMOR[it.s].filter(function (x) { return x.id === it.b; })[0]; }
  // chỉ số chính sau cường hoá: mỗi cấp +8%
  function mainVal(it) { var k = 1 + it.p * 0.08; return it.s === 'vk' ? Math.round(it.dmg * k) : Math.round(it.def * k); }
  function salvage(it) { return Math.round([2, 5, 12, 30, 80][it.r] * (1 + it.lv * 0.08) * (1 + it.p * 0.35)); }
  function upCost(it) { return Math.round((it.p + 1) * (8 + it.lv * 1.6) * (1 + it.r * 0.45)); }
  var UP_MAX = 10;
  function itemLv(L, R) { return Math.max(1, Math.round(L) + Math.floor((R || Math.random)() * 3)); }

  window.DSDY_D = { CH: CH, EN: EN, waves: waves, STAGES: STAGES, LV_MAX: LV_MAX, ml: ml, hpM: hpM, dmM: dmM, eliteP: eliteP, armorK: armorK, bossHp: bossHp, xpNeed: xpNeed, xpFor: xpFor, TN: TN, AFX: AFX, RAR: RAR, SLOTS: SLOTS, ARMOR: ARMOR, WEAP: WEAP, WEAP_ORDER: WEAP_ORDER, CLS: CLS, AFF: AFF, LEG: LEG,
    rollRar: rollRar, makeItem: makeItem, armorBase: armorBase, mainVal: mainVal, salvage: salvage, upCost: upCost, UP_MAX: UP_MAX, itemLv: itemLv };
})();
