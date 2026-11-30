/* Kho icon 2D dùng chung (GI) - icon khối đặc, góc bo tròn, tự vẽ bằng SVG, không cần tải ảnh.
 * Cách dùng trong game (game/*.html):
 *   <script src="../icons/icons.js?v=20261201"></script>
 *   <i data-gi="heart"></i>                       -> màu theo chữ (currentColor)
 *   <i data-gi="sword" data-grad></i>             -> gradient mặc định hồng - xanh ngọc - tím nhạt
 *   <i data-gi="coin" data-grad="vang" data-size="32"></i>   -> bảng màu khác, cỡ 32px
 *   <i data-gi="star" data-grad="#fff,#ffd34d"></i>          -> gradient tự chọn (2-4 màu)
 *   JS: GI.svg('heart', {grad:'lua', size:24, title:'Mạng'}) trả chuỗi SVG; GI.el(...) trả phần tử;
 *       GI.mount(vùng) vẽ lại các thẻ [data-gi] thêm sau; GI.draw(ctx, 'star', x, y, size, màu) vẽ lên canvas.
 * Trang xem trước: icons/index.html
 * Thêm icon: A(nhóm, tên, nhãn, phần đặc, phần khoét[, lớp 2 đặc, lớp 2 khoét]) trên lưới 64x64.
 * Phần khoét là lỗ đục xuyên qua (mask), nên icon hợp mọi màu nền. */
(function () {
  'use strict';
  if (window.GI) return;
  var PAL = {
    mong: ['#ffc4e4', '#b2eff0', '#cbbcff'],
    vang: ['#fff3b0', '#ffcb4d', '#ea9330'],
    lua: ['#ffe37a', '#ff9a4d', '#ff5a78'],
    la: ['#dcff9c', '#6fe0a0', '#28b5a6'],
    bang: ['#ecfdff', '#8fd8ff', '#7d9bff'],
    dem: ['#a8bcff', '#8c7cff', '#d07dff'],
    bac: ['#ffffff', '#d5dbe6', '#98a3b8']
  };
  var CATS = { rpg: 'Phiêu lưu', ui: 'Giao diện', face: 'Biểu cảm', nature: 'Thiên nhiên', animal: 'Con vật', food: 'Đồ ăn', item: 'Đồ vật' };
  var I = {}, ORDER = [];

  /* ---- hàm vẽ ngắn ---- */
  function f(n) { return Math.round(n * 10) / 10; }
  function p(d, a) { return '<path d="' + d + '"' + (a ? ' ' + a : '') + '/>'; }
  function ln(d, w, a) { return '<path d="' + d + '" fill="none" stroke-width="' + w + '"' + (a ? ' ' + a : '') + '/>'; }
  function c(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  function ring(x, y, r, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke-width="' + w + '"/>'; }
  function e(x, y, rx, ry, t) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (t ? ' transform="' + t + '"' : '') + '/>'; }
  function r(x, y, w, h, rr) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rr || 0) + '"/>'; }
  function pg(pts) { return '<polygon points="' + pts + '"/>'; }
  function G(t, s) { return '<g transform="' + t + '">' + s + '</g>'; }
  function W(w, s) { return '<g stroke-width="' + w + '">' + s + '</g>'; }
  function MIR(s) { return s + G('matrix(-1 0 0 1 64 0)', s); }
  function rot(a, s, cx, cy) { return G('rotate(' + a + ' ' + (cx == null ? 32 : cx) + ' ' + (cy == null ? 32 : cy) + ')', s); }
  function star(cx, cy, R, rr, n) {
    n = n || 5; var o = [];
    for (var i = 0; i < n * 2; i++) {
      var a = -Math.PI / 2 + i * Math.PI / n, k = i % 2 ? rr : R;
      o.push(f(cx + k * Math.cos(a)) + ',' + f(cy + k * Math.sin(a)));
    }
    return pg(o.join(' '));
  }
  function spark(x, y, s) {
    var q = s * 0.2;
    return p('M' + x + ' ' + (y - s) + 'Q' + f(x + q) + ' ' + f(y - q) + ' ' + (x + s) + ' ' + y + 'Q' + f(x + q) + ' ' + f(y + q) + ' ' + x + ' ' + (y + s) +
      'Q' + f(x - q) + ' ' + f(y + q) + ' ' + (x - s) + ' ' + y + 'Q' + f(x - q) + ' ' + f(y - q) + ' ' + x + ' ' + (y - s) + 'Z');
  }
  function gear(cx, cy, R, rr, n) {
    var o = [], st = Math.PI * 2 / n;
    for (var i = 0; i < n; i++) {
      var a = i * st - Math.PI / 2;
      [[-0.3, rr], [-0.15, R], [0.15, R], [0.3, rr]].forEach(function (q) {
        o.push(f(cx + q[1] * Math.cos(a + q[0] * st * 1.25)) + ',' + f(cy + q[1] * Math.sin(a + q[0] * st * 1.25)));
      });
    }
    return pg(o.join(' '));
  }
  function rays(cx, cy, r1, r2, n, w, a0) {
    var d = '';
    for (var i = 0; i < n; i++) {
      var a = (a0 || 0) + i * Math.PI * 2 / n;
      d += 'M' + f(cx + r1 * Math.cos(a)) + ' ' + f(cy + r1 * Math.sin(a)) + 'L' + f(cx + r2 * Math.cos(a)) + ' ' + f(cy + r2 * Math.sin(a));
    }
    return ln(d, w);
  }
  function A(cat, name, label, s, x, s2, x2) {
    var L = [[s, x]]; if (s2) L.push([s2, x2]);
    I[name] = { cat: cat, label: label, L: L }; ORDER.push(name);
  }

  /* ---- hình dùng lại ---- */
  var SWORD = pg('32,4 38,12 38,40 26,40 26,12') + r(17, 40, 30, 5, 2.5) + r(29.5, 45, 5, 10, 2) + c(32, 59, 3.5);
  var FACE = c(32, 32, 26);
  var HEART = p('M32 55C15 43 6 33 6 21C6 13 12 8 19 8C25 8 29 11 32 16C35 11 39 8 45 8C52 8 58 13 58 21C58 33 49 43 32 55Z');
  var CLOUD = p('M18 50C10 50 6 44 6 38C6 31 12 26 19 27C20 18 27 12 36 12C46 12 53 20 53 29C58 30 60 35 60 40C60 46 55 50 50 50Z');
  var sw45 = function (s) { return G('translate(32 32) scale(.9) rotate(45) translate(-32 -32)', s); };
  var swm45 = function (s) { return G('translate(32 32) scale(.9) rotate(-45) translate(-32 -32)', s); };

  /* ================= PHIÊU LƯU ================= */
  A('rpg', 'helmet', 'Mũ giáp',
    p('M12 31C12 17 21 9 32 9C43 9 52 17 52 31V51C52 54 50 57 47 57H17C14 57 12 54 12 51Z') + p('M28 10C28 5 30 2 32 2C34 2 36 5 36 10Z'),
    ln('M18 30H46', 5) + ln('M32 35V51', 3.5) + c(23, 43, 2.2) + c(41, 43, 2.2));
  A('rpg', 'sword', 'Kiếm', sw45(SWORD), sw45(ln('M32 13V36', 2.5)));
  A('rpg', 'swords', 'Song kiếm', sw45(SWORD), W(9, swm45(SWORD)), swm45(SWORD));
  A('rpg', 'dagger', 'Dao găm',
    rot(-40, p('M32 6C36 14 37 25 36 38H28C27 25 28 14 32 6Z') + p('M17 39Q32 45 47 39V44Q32 50 17 44Z') + r(29.5, 47, 5, 8, 2) + c(32, 58.5, 3)));
  A('rpg', 'axe', 'Rìu chiến',
    r(29, 8, 6, 52, 3) + pg('32,2 36,8 28,8') + p('M25 14C13 12 5 20 5 31C5 42 13 50 25 48Z') + p('M39 14C51 12 59 20 59 31C59 42 51 50 39 48Z'),
    ln('M27 11V51', 2.5) + ln('M37 11V51', 2.5));
  A('rpg', 'hammer', 'Búa',
    rot(-40, r(13, 6, 38, 16, 4) + r(29, 27, 6, 33, 3)), rot(-40, ln('M24 9V19', 2.5) + ln('M40 9V19', 2.5)));
  A('rpg', 'bow', 'Cung tên',
    ln('M12 9Q55 9 55 52', 6) + ln('M12 9L55 52', 2) + ln('M11 53L44 20', 4) + pg('52,12 38,16 48,26') + pg('17,47 9,46 6,58 18,55'),
    ln('M9 50L14 55', 2.5));
  A('rpg', 'shield', 'Khiên',
    p('M32 5L54 12V30C54 44 44 53 32 59C20 53 10 44 10 30V12Z'),
    ln('M32 13L47 17.5V30C47 40 40 47 32 51C24 47 17 40 17 30V17.5Z', 3) + spark(32, 31, 9));
  A('rpg', 'staff', 'Gậy phép',
    ln('M12 58L38 26', 6) + c(44, 19, 10) + spark(15, 15, 7) + spark(54, 44, 5), spark(44, 19, 5));
  A('rpg', 'potion', 'Bình thuốc',
    p('M25 5H39V11H37V22C46 25 52 33 52 41C52 51 43 58 32 58C21 58 12 51 12 41C12 33 18 25 27 22V11H25Z'),
    ln('M14 39C22 35 28 43 36 39C42 36 46 37 50 39', 3) + c(26, 48, 2.6) + c(37, 50, 1.6) + ln('M26 13H38', 2.5));
  A('rpg', 'scroll', 'Cuộn giấy',
    r(14, 10, 36, 44, 2) + r(8, 5, 48, 11, 5.5) + r(8, 48, 48, 11, 5.5),
    ln('M8 18.5H56', 2.5) + ln('M8 45.5H56', 2.5) + ln('M22 26H42M22 32H42M22 38H35', 3));
  A('rpg', 'book', 'Sách phép',
    r(12, 7, 40, 50, 4), ln('M20 7V57', 3) + ln('M20 50H52', 2.5) + spark(36, 28, 9));
  A('rpg', 'chest', 'Rương báu',
    p('M8 27V20C8 13 13 8 20 8H44C51 8 56 13 56 20V27Z') + r(8, 32, 48, 24, 3),
    ln('M18 9V56M46 9V56', 2.5) + '<rect x="25" y="23" width="14" height="16" rx="3" fill="none"/>' + c(32, 31, 2.5));
  A('rpg', 'key', 'Chìa khóa',
    c(19, 19, 13) + ln('M27 27L54 54', 7) + ln('M43 43L49 37M49 49L55 43', 6), c(19, 19, 5));
  A('rpg', 'crown', 'Vương miện',
    p('M8 22L20 34L32 15L44 34L56 22L52 49H12Z') + r(12, 53, 40, 6, 2) + c(8, 20, 4) + c(32, 11, 4) + c(56, 20, 4),
    c(32, 39, 4) + c(20, 42, 2.5) + c(44, 42, 2.5));
  A('rpg', 'gem', 'Đá quý',
    pg('20,9 44,9 56,23 32,56 8,23'), ln('M8 23H56M20 9L26 23L32 56L38 23L44 9', 2.5));
  A('rpg', 'ring', 'Nhẫn',
    ring(32, 39, 16, 7) + pg('24,16 40,16 44,10 38,4 26,4 20,10'), ln('M20 10H44', 2.5));
  A('rpg', 'chalice', 'Chén thánh',
    p('M15 7H49C49 22 42 30 32 30C22 30 15 22 15 7Z') + r(29, 33, 6, 13, 2) + p('M17 57C17 51 24 48 32 48C40 48 47 51 47 57Z'),
    c(32, 17, 4));
  A('rpg', 'skull', 'Đầu lâu',
    p('M32 6C18 6 8 16 8 30C8 38 12 43 18 46V54C18 56 20 58 22 58H42C44 58 46 56 46 54V46C52 43 56 38 56 30C56 16 46 6 32 6Z'),
    c(23, 30, 6) + c(41, 30, 6) + pg('32,38 28,45 36,45') + ln('M27 51V58M32 51V58M37 51V58', 2.5));
  A('rpg', 'dragon', 'Rồng',
    p('M5 28L28 16L57 4L46 22C52 28 54 36 52 44L54 59H34C34 51 30 47 24 45L9 42L21 36Z'),
    pg('25,24 34,21 31,27') + c(11, 29, 1.6) + ln('M37 41C41 45 43 51 43 59', 2.5) + ln('M44 34C48 38 49 44 48 50', 2.5));
  A('rpg', 'demon', 'Quỷ',
    p('M13 6C11 14 13 20 17 24C13 30 11 37 13 44C17 54 25 58 32 58C39 58 47 54 51 44C53 37 51 30 47 24C51 20 53 14 51 6C47 12 43 16 38 18C34 17 30 17 26 18C21 16 17 12 13 6Z'),
    pg('18,32 28,36 21,39') + pg('46,32 36,36 43,39') + ln('M22 45C28 51 36 51 42 45', 3));
  A('rpg', 'ghost', 'Hồn ma',
    p('M13 30C13 16 21 7 32 7C43 7 51 16 51 30V57L44 51L38 57L32 51L26 57L20 51L13 57Z'),
    e(25, 29, 3.5, 5) + e(39, 29, 3.5, 5) + e(32, 41, 4, 3));
  A('rpg', 'slime', 'Slime',
    p('M8 52C8 38 18 22 32 16C46 22 56 38 56 52C56 55 54 56 52 56H12C10 56 8 55 8 52Z'),
    c(25, 40, 3.5) + c(39, 40, 3.5) + ln('M28 48Q32 51 36 48', 2.5) + ln('M22 28Q26 23 30 22', 3));
  A('rpg', 'hood', 'Sát thủ',
    p('M32 4C44 12 54 26 54 42L46 59H18L10 42C10 26 20 12 32 4Z'),
    p('M32 21C41 27 45 38 43 51L32 45L21 51C19 38 23 27 32 21Z'),
    pg('25,37 30,39 26,41') + pg('39,37 34,39 38,41'));
  A('rpg', 'wizard', 'Mũ phù thủy',
    p('M28 44L35 5C38 7 40 12 42 18C44 26 46 36 47 44Z') + p('M6 50C16 44 48 44 58 50C48 56 16 56 6 50Z'),
    ln('M27 44H48', 3) + spark(38, 30, 5));
  A('rpg', 'tower', 'Tháp thành',
    p('M14 8H22V14H28V8H36V14H42V8H50V24L46 28V50L52 57H12L18 50V28L14 24Z'),
    p('M27 57V47A5 5 0 0 1 37 47V57Z') + r(29.5, 31, 5, 8, 2.5) + ln('M14 26H50', 2.5));
  A('rpg', 'banner', 'Cờ hiệu',
    r(8, 8, 48, 6, 3) + c(32, 5, 3.5) + p('M14 18H50V55L32 45L14 55Z'), spark(32, 31, 8));
  A('rpg', 'horseshoe', 'Móng ngựa',
    ln('M16 9V32A16 16 0 0 0 48 32V9', 12), c(16, 19, 2) + c(16, 31, 2) + c(48, 19, 2) + c(48, 31, 2) + c(23, 45, 2) + c(41, 45, 2) + ln('M8 12H24M40 12H56', 2.5));
  A('rpg', 'anvil', 'Đe rèn',
    p('M6 18H50Q58 18 58 25H44Q40 33 34 35V43H42L46 54H18L22 43H30V35Q20 33 16 27H12Q6 27 6 18Z'), ln('M22 22H40', 2.5));
  A('rpg', 'map', 'Bản đồ',
    pg('6,13 22,7 42,13 58,7 58,51 42,57 22,51 6,57'),
    ln('M22 7V51M42 13V57', 2.5) + ln('M45 26L52 33M52 26L45 33', 3) + ln('M11 46Q18 33 30 38', 2.5, 'stroke-dasharray="3 4"'));
  A('rpg', 'magic', 'Phép thuật',
    spark(30, 34, 24) + spark(52, 12, 7), c(30, 34, 3));
  A('rpg', 'fire', 'Lửa',
    p('M32 4C34 16 46 20 48 34C50 48 42 58 32 58C22 58 14 50 15 39C16 30 22 26 24 18C28 24 28 28 30 30C32 22 30 12 32 4Z'),
    p('M32 35C36 41 40 45 38 50C37 54 34 56 32 56C28 56 26 52 26 49C26 44 30 42 32 35Z'));
  A('rpg', 'bolt', 'Sấm sét', pg('37,4 12,36 29,36 25,60 52,26 35,26 41,4'));
  A('rpg', 'bomb', 'Bom',
    c(28, 38, 20) + rot(45, r(36, 12, 12, 10, 2), 42, 17) + ln('M47 12Q50 5 56 6', 3) + spark(58, 6, 4),
    ln('M16 37A12 12 0 0 1 26 26', 4));

  /* ================= GIAO DIỆN ================= */
  A('ui', 'heart', 'Tim', HEART, ln('M14 21C14 17 16 15 19 15', 3.5));
  A('ui', 'heart-broken', 'Tim vỡ', HEART, ln('M31 14L27 26L35 32L29 44L32 54', 3.5));
  A('ui', 'star', 'Sao', star(32, 33, 27, 11.5));
  A('ui', 'coin', 'Đồng xu', c(32, 32, 26), ring(32, 32, 19, 3) + spark(32, 32, 10));
  A('ui', 'clock', 'Đồng hồ', c(32, 35, 23) + r(27, 4, 10, 6, 2) + ln('M50 14L54 18', 4), ln('M32 21V35L41 41', 5));
  A('ui', 'lock', 'Khóa', r(12, 28, 40, 30, 6) + ln('M20 30V20A12 12 0 0 1 44 20V30', 7), c(32, 40, 4.5) + r(30, 42, 4, 8, 1));
  A('ui', 'unlock', 'Mở khóa', r(12, 28, 40, 30, 6) + ln('M20 30V20A12 12 0 0 1 43 15', 7), c(32, 40, 4.5) + r(30, 42, 4, 8, 1));
  A('ui', 'sound', 'Âm thanh', p('M7 24H17L31 12V52L17 40H7Z') + ln('M40 25A9 9 0 0 1 40 39', 5) + ln('M46 17A19 19 0 0 1 46 47', 5));
  A('ui', 'mute', 'Tắt tiếng', p('M7 24H17L31 12V52L17 40H7Z') + ln('M41 25L55 39M55 25L41 39', 5));
  A('ui', 'music', 'Nhạc', c(19, 48, 8) + c(46, 42, 8) + ln('M26 48V15L53 9V42', 5) + p('M26 15L53 9V19L26 25Z'));
  A('ui', 'settings', 'Cài đặt', gear(32, 32, 27, 20, 8), c(32, 32, 8));
  A('ui', 'home', 'Trang chủ', p('M32 7L58 30H51V56H38V42H26V56H13V30H6Z') + r(42, 11, 7, 12, 1));
  A('ui', 'replay', 'Chơi lại', ln('M50 32A18 18 0 1 1 44 18.6', 7) + pg('53,7 54,25 36,22'));
  A('ui', 'play', 'Chơi', pg('20,9 53,32 20,55'));
  A('ui', 'pause', 'Tạm dừng', r(14, 10, 12, 44, 3) + r(38, 10, 12, 44, 3));
  A('ui', 'close', 'Đóng', ln('M14 14L50 50M50 14L14 50', 9));
  A('ui', 'check', 'Đúng', ln('M10 34L25 49L54 18', 9));
  A('ui', 'plus', 'Thêm', ln('M32 10V54M10 32H54', 9));
  A('ui', 'minus', 'Bớt', ln('M10 32H54', 9));
  A('ui', 'back', 'Quay lại', ln('M29 13L10 32L29 51M13 32H54', 8));
  A('ui', 'next', 'Tiếp', ln('M35 13L54 32L35 51M51 32H10', 8));
  A('ui', 'menu', 'Menu', ln('M10 16H54M10 32H54M10 48H54', 7));
  A('ui', 'info', 'Thông tin', FACE, c(32, 20, 3.8) + r(29, 28, 6, 18, 2));
  A('ui', 'question', 'Hỏi', FACE, ln('M25 24C25 18 29 15 33 15C38 15 41 19 41 23C41 30 32 30 32 37', 5) + c(32, 46, 3.5));
  A('ui', 'hint', 'Gợi ý',
    p('M32 5C20 5 12 14 12 25C12 33 17 38 22 43V47H42V43C47 38 52 33 52 25C52 14 44 5 32 5Z') + r(23, 51, 18, 5, 2) + ln('M27 59H37', 4),
    ln('M21 25A11 11 0 0 1 31 14', 4));
  A('ui', 'gift', 'Quà',
    r(10, 30, 44, 26, 3) + r(7, 19, 50, 10, 3) + p('M32 19C26 7 14 9 18 17C20 20 26 19 32 19C38 19 44 20 46 17C50 9 38 7 32 19Z'),
    ln('M27 21V56M37 21V56', 2.5) + ln('M7 31.5H57', 2.5));
  A('ui', 'trophy', 'Cúp',
    p('M18 7H46V21C46 31 40 37 32 37C24 37 18 31 18 21Z') + ln('M18 13H10V19C10 25 14 28 19 28', 5) + ln('M46 13H54V19C54 25 50 28 45 28', 5) + r(29, 37, 6, 10, 1) + r(18, 48, 28, 8, 2),
    star(32, 20, 8, 3.5));
  A('ui', 'medal', 'Huy chương',
    pg('15,5 28,5 36,23 26,28') + pg('49,5 36,5 28,23 38,28') + c(32, 42, 16),
    ring(32, 42, 19, 3) + star(32, 43, 9, 4));
  A('ui', 'podium', 'Xếp hạng', r(5, 31, 15, 25, 2) + r(24.5, 17, 15, 39, 2) + r(44, 39, 15, 17, 2) + star(32, 6, 5, 2.2), ln('M32 26V36', 3.5));
  A('ui', 'user', 'Người chơi', c(32, 19, 12) + p('M9 57C9 43 19 36 32 36C45 36 55 43 55 57Z'));
  var FRONT = c(22, 21, 10) + p('M3 56C3 44 11 38 22 38C33 38 41 44 41 56Z');
  A('ui', 'users', 'Nhiều người', c(44, 17, 9) + p('M40 32C53 31 61 38 61 50H44'), W(8, FRONT), FRONT);
  A('ui', 'share', 'Chia sẻ', c(47, 14, 8) + c(16, 32, 8) + c(47, 50, 8) + ln('M47 14L16 32L47 50', 5));
  A('ui', 'search', 'Tìm', ring(27, 27, 16, 7) + ln('M39 39L54 54', 9));
  A('ui', 'chat', 'Trò chuyện', p('M10 11H54C57 11 58 13 58 15V40C58 43 56 44 54 44H28L16 55V44H10C7 44 6 42 6 40V15C6 13 8 11 10 11Z'), c(21, 28, 3.5) + c(32, 28, 3.5) + c(43, 28, 3.5));
  A('ui', 'flag', 'Cờ', ln('M13 6V59', 5) + p('M18 8C26 4 32 12 40 10C46 8 50 6 55 8V32C50 30 46 32 40 34C32 36 26 28 18 32Z'));
  A('ui', 'calendar', 'Lịch', r(7, 12, 50, 45, 6) + r(17, 5, 6, 13, 3) + r(41, 5, 6, 13, 3),
    ln('M7 25H57', 3) + r(15, 32, 7, 6, 1.5) + r(28.5, 32, 7, 6, 1.5) + r(42, 32, 7, 6, 1.5) + r(15, 44, 7, 6, 1.5) + r(28.5, 44, 7, 6, 1.5));
  A('ui', 'fullscreen', 'Toàn màn hình', ln('M8 23V8H23M41 8H56V23M56 41V56H41M23 56H8V41', 7));
  A('ui', 'like', 'Thích', p('M21 28L30 8C34 6 38 8 38 14L36 24H52C56 24 58 28 57 32L52 52C51 55 48 56 46 56H21Z') + r(6, 28, 10, 28, 2));
  A('ui', 'eye', 'Xem', p('M4 32C12 18 22 12 32 12C42 12 52 18 60 32C52 46 42 52 32 52C22 52 12 46 4 32Z'), ring(32, 32, 11, 3) + c(32, 32, 4));
  A('ui', 'energy', 'Năng lượng', r(5, 17, 47, 30, 6) + r(54, 26, 6, 12, 2), r(10, 22, 37, 20, 2), r(13, 25, 8, 14, 1.5) + r(24.5, 25, 8, 14, 1.5) + r(36, 25, 8, 14, 1.5));
  A('ui', 'target', 'Mục tiêu', c(32, 32, 26), ring(32, 32, 18.5, 5) + ring(32, 32, 9, 5));

  /* ================= BIỂU CẢM ================= */
  A('face', 'smile', 'Vui', FACE, c(23, 26, 3.8) + c(41, 26, 3.8) + ln('M20 38C26 46 38 46 44 38', 4));
  A('face', 'laugh', 'Cười lớn', FACE, ln('M17 28C19 22 26 22 28 28M36 28C38 22 45 22 47 28', 3.5) + p('M17 35H47C47 45 40 51 32 51C24 51 17 45 17 35Z'));
  A('face', 'wink', 'Nháy mắt', FACE, c(23, 26, 3.8) + ln('M36 27H46', 3.5) + ln('M20 38C26 46 38 46 44 38', 4));
  A('face', 'sad', 'Buồn', FACE, c(23, 27, 3.8) + c(41, 27, 3.8) + ln('M21 46C27 38 37 38 43 46', 4) + p('M15 32C13 37 14 40 17 40C20 40 21 37 15 32Z'));
  A('face', 'angry', 'Giận', FACE, ln('M17 20L28 25M47 20L36 25', 3.5) + c(24, 30, 3.5) + c(40, 30, 3.5) + ln('M22 46C27 40 37 40 42 46', 4));
  A('face', 'wow', 'Ngạc nhiên', FACE, c(23, 25, 4) + c(41, 25, 4) + e(32, 42, 6, 7));
  A('face', 'cool', 'Ngầu', FACE, p('M11 22H53V27C53 33 49 36 44 36C39 36 36 33 34 28H30C28 33 25 36 20 36C15 36 11 33 11 27Z') + ln('M24 45C29 48 36 47 42 42', 4));
  A('face', 'dizzy', 'Choáng', FACE, ln('M18 21L28 31M28 21L18 31M36 21L46 31M46 21L36 31', 3.5) + ln('M23 45C26 41 30 41 32 45C34 49 38 49 41 45', 3.5));
  A('face', 'love', 'Thích mê', FACE, G('translate(11 15) scale(.3)', HEART) + G('translate(34 15) scale(.3)', HEART) + ln('M20 38C26 46 38 46 44 38', 4));

  /* ================= THIÊN NHIÊN ================= */
  A('nature', 'sun', 'Mặt trời', c(32, 32, 12) + rays(32, 32, 19, 27, 8, 5));
  A('nature', 'moon', 'Trăng', p('M40 6C26 8 16 20 16 34C16 48 28 58 42 58C48 58 54 56 58 52C44 52 32 42 32 28C32 18 36 10 40 6Z') + spark(50, 18, 5) + spark(56, 34, 3.5));
  A('nature', 'cloud', 'Mây', CLOUD);
  A('nature', 'rain', 'Mưa', G('translate(0 -9)', CLOUD) + ln('M20 49L16 57M32 49L28 57M44 49L40 57', 4.5));
  A('nature', 'snow', 'Tuyết', (function () { var s = ''; for (var i = 0; i < 6; i++) s += rot(i * 60, ln('M32 32V6M32 15L25 9M32 15L39 9', 4.5)); return s; })());
  A('nature', 'rainbow', 'Cầu vồng', ln('M6 50A26 26 0 0 1 58 50', 6) + ln('M14 50A18 18 0 0 1 50 50', 6) + ln('M22 50A10 10 0 0 1 42 50', 6));
  A('nature', 'drop', 'Giọt nước', p('M32 4C40 18 50 28 50 40C50 50 42 58 32 58C22 58 14 50 14 40C14 28 24 18 32 4Z'), ln('M22 41C22 46 25 49 29 50', 3.5));
  A('nature', 'wave', 'Sóng', ln('M4 24C12 16 20 16 28 24C36 32 44 32 52 24C55 21 58 20 60 20', 6) + ln('M4 42C12 34 20 34 28 42C36 50 44 50 52 42C55 39 58 38 60 38', 6));
  A('nature', 'pine', 'Cây thông', pg('32,4 46,22 40,22 52,37 44,37 56,51 8,51 20,37 12,37 24,22 18,22') + r(28, 54, 8, 7, 1));
  A('nature', 'tree', 'Cây', c(32, 22, 15) + c(18, 30, 11) + c(46, 30, 11) + c(32, 34, 12) + r(28.5, 47, 7, 13, 2), ln('M24 30C24 26 26 24 29 23', 3));
  A('nature', 'leaf', 'Lá', p('M9 55C7 30 22 10 55 8C57 38 38 57 13 55Z'), ln('M13 51C23 39 33 29 46 18', 3));
  A('nature', 'flower', 'Hoa', (function () { var s = ''; for (var i = 0; i < 6; i++) s += rot(i * 60, e(32, 15, 8, 11)); return s; })(), ring(32, 32, 8, 3));
  A('nature', 'mountain', 'Núi', pg('2,56 22,20 30,32 40,14 62,56'), ln('M15 33L20 37L24 32L28 36', 3) + ln('M34 25L39 29L43 24L47 29', 3));
  A('nature', 'cactus', 'Xương rồng', r(26, 8, 12, 51, 6) + ln('M26 37H19C15 37 13 34 13 31V21', 7) + ln('M38 30H45C49 30 51 27 51 24V15', 7), ln('M32 14V24M32 30V40', 2));
  A('nature', 'mushroom', 'Nấm', p('M6 34C6 18 18 8 32 8C46 8 58 18 58 34Z') + p('M24 38H40L42 54C42 57 40 58 38 58H26C24 58 22 57 22 54Z'), c(20, 23, 4) + c(34, 16, 3.5) + c(45, 26, 4));
  A('nature', 'clover', 'Cỏ bốn lá', (function () { var s = ''; for (var i = 0; i < 4; i++) s += rot(i * 90 + 45, G('translate(32 17) scale(.42) translate(-32 -30)', HEART), 32, 30); return s; })() + ln('M33 31Q36 48 44 58', 4));

  /* ================= CON VẬT ================= */
  A('animal', 'cat', 'Mèo', p('M11 7L24 19C29 17 35 17 40 19L53 7C56 17 56 25 55 32C55 46 45 56 32 56C19 56 9 46 9 32C8 25 8 17 11 7Z'),
    e(24, 34, 3, 4.5) + e(40, 34, 3, 4.5) + pg('29,42 35,42 32,45') + ln('M6 40L18 42M6 47L18 45M58 40L46 42M58 47L46 45', 2));
  var DOGF = p('M32 13C44 13 50 22 50 34C50 48 42 56 32 56C22 56 14 48 14 34C14 22 20 13 32 13Z');
  A('animal', 'dog', 'Chó', MIR(p('M17 12C8 12 4 24 6 36C8 41 12 41 14 37L19 20Z')), W(7, DOGF), DOGF, c(25, 32, 3) + c(39, 32, 3) + e(32, 42, 5, 3.5) + ln('M32 45V49', 2.5));
  A('animal', 'bear', 'Gấu', c(15, 15, 9) + c(49, 15, 9), W(7, c(32, 36, 21)), c(32, 36, 21), c(24, 31, 3) + c(40, 31, 3) + '<ellipse cx="32" cy="44" rx="10" ry="7.5" fill="none" stroke-width="2.5"/>' + e(32, 41, 3.5, 2.5));
  A('animal', 'rabbit', 'Thỏ', p('M22 31C16 21 13 8 18 4C23 1 27 12 28 27Z') + p('M42 31C48 21 51 8 46 4C41 1 37 12 36 27Z') + e(32, 43, 19, 16),
    c(25, 41, 3) + c(39, 41, 3) + pg('29,47 35,47 32,50'));
  A('animal', 'fish', 'Cá', p('M5 32C13 18 31 14 43 24L58 14V50L43 40C31 50 13 46 5 32Z'), c(17, 29, 3.2) + ln('M27 21C31 27 31 37 27 43', 2.5));
  A('animal', 'bird', 'Chim', p('M8 26C8 17 15 12 22 13C27 14 30 18 31 23C37 18 50 17 59 22C54 26 50 30 49 36C47 48 37 55 25 55L15 60L18 51C11 46 8 38 9 31L2 28Z'),
    c(18, 22, 2.6) + ln('M28 35C34 41 42 41 48 33', 2.5));
  A('animal', 'butterfly', 'Bướm', MIR(p('M28 29C25 14 12 6 7 12C2 20 12 30 28 31Z') + p('M28 35C17 35 9 41 11 49C13 56 23 52 28 39Z')) + r(30, 17, 4, 35, 2) + ln('M31 19L25 8M33 19L39 8', 2.5));
  A('animal', 'spider', 'Nhện', e(32, 39, 10, 12) + c(32, 22, 7) + MIR(ln('M24 33L12 25L8 13M23 40L9 38L4 47M24 46L14 52L12 60', 3.5)), c(29, 21, 1.8) + c(35, 21, 1.8));
  A('animal', 'snail', 'Ốc sên', p('M4 54C4 48 10 46 16 46H40L48 34C50 26 56 26 58 30C60 34 58 38 54 40L56 54Z') + c(30, 30, 17) + ln('M51 29L49 18M55 29L59 19', 2.5),
    ln('M30 20C38 20 42 26 40 32C38 38 30 38 28 33C27 29 30 27 32 28', 3) + ln('M4 50H48', 2.5));
  A('animal', 'paw', 'Dấu chân', e(32, 43, 13, 11) + e(15, 28, 5, 6.5, 'rotate(-20 15 28)') + e(25, 17, 5, 6.5) + e(39, 17, 5, 6.5) + e(49, 28, 5, 6.5, 'rotate(20 49 28)'));
  A('animal', 'bone', 'Xương', rot(-45, r(15, 28, 34, 8, 3) + c(14, 27, 6.5) + c(14, 37, 6.5) + c(50, 27, 6.5) + c(50, 37, 6.5)));

  /* ================= ĐỒ ĂN ================= */
  A('food', 'apple', 'Táo', p('M32 19C38 13 52 13 54 27C56 43 46 57 38 57C35 57 34 55 32 55C30 55 29 57 26 57C18 57 8 43 10 27C12 13 26 13 32 19Z') + ln('M32 19C32 13 34 9 36 6', 3.5) + p('M37 12C41 5 49 5 51 7C49 13 43 15 37 12Z'),
    ln('M18 29A10 10 0 0 1 24 21', 3));
  A('food', 'cherry', 'Anh đào', c(19, 47, 9.5) + c(45, 45, 9.5) + ln('M19 38C21 25 30 15 40 9M45 35C43 25 41 17 40 9', 3) + p('M40 9C46 4 54 6 57 10C51 14 45 13 40 9Z'));
  A('food', 'carrot', 'Cà rốt', p('M9 55C13 45 25 31 35 22C40 18 46 24 42 29C34 39 20 51 9 55Z') + p('M40 21L42 5L47 17L59 15L48 25Z'), ln('M22 40L26 44M29 33L32 36M17 48L19 50', 2.5));
  A('food', 'mushroom-food', 'Nấm rơm', e(32, 22, 24, 14) + r(25, 36, 14, 22, 5), ln('M10 25Q32 33 54 25', 2.5));
  A('food', 'pizza', 'Pizza', p('M8 12C24 4 40 4 56 12L32 58Z'), ln('M10 18C24 11 40 11 54 18', 3) + c(24, 25, 4) + c(40, 25, 4) + c(32, 39, 4));
  A('food', 'burger', 'Bánh kẹp', p('M8 26C8 14 18 8 32 8C46 8 56 14 56 26Z') + r(6, 31, 52, 8, 4) + r(8, 44, 48, 12, 5), e(22, 17, 2, 1.2) + e(32, 14, 2, 1.2) + e(42, 17, 2, 1.2));
  A('food', 'icecream', 'Kem', c(32, 18, 12) + c(21, 26, 8) + c(43, 26, 8) + pg('17,37 47,37 32,61'), ln('M24 41L35 54M32 39L40 48M40 41L29 54', 2));
  A('food', 'cake', 'Bánh kem', r(8, 32, 48, 24, 4) + r(29.5, 14, 5, 14, 2) + p('M32 4C35 8 36 10 34 12C33 13 31 13 30 12C28 10 29 8 32 4Z'),
    ln('M8 38C14 44 18 38 24 42C30 46 34 38 40 42C46 46 50 38 56 42', 3) + ln('M8 49H56', 2.5));
  A('food', 'coffee', 'Cà phê', p('M9 23H46V40C46 50 38 56 28 56C18 56 9 50 9 40Z') + ln('M46 29H50C55 29 56 35 52 39C50 41 48 41 46 41', 5) + ln('M21 6C17 10 25 12 21 17M33 6C29 10 37 12 33 17', 3));
  A('food', 'drumstick', 'Đùi gà', e(40, 24, 17, 13, 'rotate(-40 40 24)') + ln('M27 37L14 50', 6) + c(9, 50, 4.5) + c(14, 55, 4.5), ln('M35 17C40 14 46 15 49 19', 3));
  A('food', 'egg', 'Trứng', p('M32 5C44 5 52 26 52 38C52 50 43 58 32 58C21 58 12 50 12 38C12 26 20 5 32 5Z'), ln('M20 38C20 30 23 24 26 20', 3.5));
  A('food', 'watermelon', 'Dưa hấu', p('M5 22A27 27 0 0 0 59 22Z'), ln('M11 26A21 21 0 0 0 53 26', 3) + e(22, 32, 1.6, 2.6) + e(32, 36, 1.6, 2.6) + e(42, 32, 1.6, 2.6) + e(32, 27, 1.6, 2.6));
  A('food', 'grapes', 'Nho', c(20, 22, 7) + c(34, 22, 7) + c(48, 22, 7) + c(27, 34, 7) + c(41, 34, 7) + c(34, 46, 7) + ln('M34 15C34 10 36 6 40 4', 3));
  A('food', 'bread', 'Bánh mì', p('M6 28C6 16 18 10 32 10C46 10 58 16 58 28C58 32 55 34 52 34V54C52 56 50 57 48 57H16C14 57 12 56 12 54V34C9 34 6 32 6 28Z'), ln('M20 22L26 28M30 20L36 26M40 22L46 28', 3));

  /* ================= ĐỒ VẬT ================= */
  A('item', 'bell', 'Chuông', p('M32 6C34 6 35 7 35 9C44 11 50 19 50 30V42L56 48V51H8V48L14 42V30C14 19 20 11 29 9C29 7 30 6 32 6Z') + c(32, 58, 4), ln('M20 31C20 24 23 19 28 17', 3));
  A('item', 'hourglass', 'Đồng hồ cát', r(10, 4, 44, 6, 3) + r(10, 54, 44, 6, 3) + p('M16 14H48C48 25 38 28 36 32C38 36 48 39 48 50H16C16 39 26 36 28 32C26 28 16 25 16 14Z'),
    p('M21 17H43C42 20 40 22 37 23H27C24 22 22 20 21 17Z'));
  A('item', 'magnet', 'Nam châm', ln('M14 8V32C14 42 22 50 32 50C42 50 50 42 50 32V8', 12, 'stroke-linecap="butt" stroke-linejoin="round"'), ln('M6 17H22M42 17H58', 3));
  A('item', 'rocket', 'Tên lửa', p('M32 4C42 12 46 24 44 40H20C18 24 22 12 32 4Z') + p('M20 29L10 41V50L20 44Z') + p('M44 29L54 41V50L44 44Z') + p('M26 45H38L32 60Z'), c(32, 22, 5));
  A('item', 'anchor', 'Mỏ neo', ring(32, 10, 5, 4) + ln('M32 15V55', 5) + ln('M22 22H42', 5) + ln('M10 39C12 50 22 56 32 56C42 56 52 50 54 39', 5) + pg('4,40 14,32 16,43') + pg('60,40 50,32 48,43'));
  A('item', 'dice', 'Xúc xắc', r(8, 8, 48, 48, 10), c(20, 20, 4.5) + c(44, 20, 4.5) + c(32, 32, 4.5) + c(20, 44, 4.5) + c(44, 44, 4.5));
  A('item', 'puzzle', 'Mảnh ghép', p('M10 18H24C21 9 35 9 32 18H46V30C55 27 55 41 46 38V52H34C37 43 23 43 26 52H10V40C18 43 18 29 10 32Z'));
  A('item', 'mail', 'Thư', r(6, 14, 52, 36, 4), ln('M8 17L32 36L56 17', 3));
  A('item', 'pencil', 'Bút chì', rot(45, r(26, 13, 12, 33, 1) + pg('26,49 38,49 32,59') + r(26, 4, 12, 6, 2.5)), rot(45, ln('M32 15V44', 2.5)));
  A('item', 'umbrella', 'Ô', p('M6 32C6 18 18 8 32 8C46 8 58 18 58 32C54 28 48 28 45 32C42 28 36 28 32 32C28 28 22 28 19 32C16 28 10 28 6 32Z') + ln('M32 32V50C32 57 23 57 23 50', 4) + ln('M32 8V4', 3));
  A('item', 'balloon', 'Bóng bay', p('M32 4C44 4 52 13 52 25C52 38 41 47 32 47C23 47 12 38 12 25C12 13 20 4 32 4Z') + pg('28,51 36,51 32,46') + ln('M32 53C28 56 36 58 32 62', 2.5), ln('M19 24C19 17 23 12 28 11', 3.5));
  A('item', 'lantern', 'Đèn lồng', r(22, 6, 20, 6, 2) + e(32, 32, 20, 18) + r(24, 51, 16, 5, 2) + ln('M32 57V63M32 6V1', 3),
    ln('M32 15V49', 2.5) + ln('M23 16C16 26 16 38 23 48M41 16C48 26 48 38 41 48', 2.5));
  A('item', 'moneybag', 'Túi tiền', p('M24 15L19 6H45L40 15C52 22 58 34 56 44C54 54 46 58 32 58C18 58 10 54 8 44C6 34 12 22 24 15Z'),
    ln('M22 17H42', 3) + ln('M39 31C37 28 28 28 27 33C26 38 38 38 37 43C36 48 27 48 25 44', 3.5) + ln('M32 25V52', 3));
  A('item', 'bag', 'Túi mua sắm', p('M10 22H54L50 58H14Z') + ln('M22 28V18C22 9 42 9 42 18V28', 4), c(22, 28, 2.5) + c(42, 28, 2.5));
  A('item', 'ticket', 'Vé', p('M6 16H58V26C54 26 52 29 52 32C52 35 54 38 58 38V48H6V38C10 38 12 35 12 32C12 29 10 26 6 26Z'), ln('M42 18V46', 2.5, 'stroke-dasharray="3 4"') + star(26, 32, 8, 3.5));
  A('item', 'gamepad', 'Tay cầm', p('M18 17H46C54 17 60 25 60 37C60 47 56 53 50 53C44 53 42 45 38 43H26C22 45 20 53 14 53C8 53 4 47 4 37C4 25 10 17 18 17Z'),
    ln('M14 33H26M20 27V39', 4, 'stroke-linecap="butt"') + c(42, 30, 3) + c(49, 36, 3));
  A('item', 'compass', 'La bàn', c(32, 32, 26), ring(32, 32, 21, 2.5) + pg('32,14 37,32 27,32') + '<polygon points="32,50 37,32 27,32" fill="none" stroke-width="2.5"/>');
  A('item', 'lightbulb', 'Bóng đèn', p('M32 5C20 5 12 14 12 25C12 33 17 38 22 43V47H42V43C47 38 52 33 52 25C52 14 44 5 32 5Z') + r(23, 51, 18, 5, 2) + ln('M27 59H37', 4), ln('M26 42V32L32 36L38 32V42', 3));
  A('item', 'camera', 'Máy ảnh', p('M8 18H20L24 11H40L44 18H56C58 18 60 20 60 22V50C60 52 58 54 56 54H8C6 54 4 52 4 50V22C4 20 6 18 8 18Z'), ring(32, 35, 11, 4) + c(51, 26, 2.5));
  A('item', 'headphones', 'Tai nghe', ln('M10 40V32C10 19 20 9 32 9C44 9 54 19 54 32V40', 6) + r(6, 36, 13, 21, 5) + r(45, 36, 13, 21, 5));

  /* ---- vẽ ---- */
  var uid = 0;
  function paletteOf(g) {
    if (g === true || g === '' || g === 'true') g = 'mong';
    if (Array.isArray(g)) return g;
    if (typeof g === 'string') return PAL[g] || g.split(',').map(function (s) { return s.trim(); });
    return null;
  }
  function svg(name, o) {
    o = o || {};
    var d = I[name]; if (!d) return '';
    var id = 'gi' + (++uid) + '_', defs = '', paint = o.color || 'currentColor';
    var cs = o.grad != null && o.grad !== false ? paletteOf(o.grad) : null;
    if (cs && cs.length > 1) {
      defs += '<linearGradient id="' + id + 'g" gradientUnits="userSpaceOnUse" x1="12" y1="4" x2="52" y2="60">' +
        cs.map(function (col, i) { return '<stop offset="' + f(i / (cs.length - 1)) + '" stop-color="' + col + '"/>'; }).join('') + '</linearGradient>';
      paint = 'url(#' + id + 'g)';
    } else if (cs) paint = cs[0];
    var body = '';
    d.L.forEach(function (l, i) {
      if (l[1]) {
        var m = id + 'm' + i;
        defs += '<mask id="' + m + '" maskUnits="userSpaceOnUse" x="-8" y="-8" width="80" height="80"><rect x="-8" y="-8" width="80" height="80" fill="#fff"/>' +
          '<g fill="#000" stroke="#000" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + l[1] + '</g></mask>';
        body += '<g mask="url(#' + m + ')">' + l[0] + '</g>';
      } else body += l[0];
    });
    var sz = o.size == null ? '1em' : (typeof o.size === 'number' || /^\d+$/.test(o.size) ? o.size + 'px' : o.size);
    var t = o.title ? String(o.title).replace(/[<&"]/g, '') : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="' + sz + '" height="' + sz + '" class="gi gi-' + name + '"' +
      (t ? ' role="img" aria-label="' + t + '"' : ' aria-hidden="true"') + ' focusable="false" style="display:inline-block;vertical-align:-0.125em;overflow:visible">' +
      (t ? '<title>' + t + '</title>' : '') + (defs ? '<defs>' + defs + '</defs>' : '') +
      '<g fill="' + paint + '" stroke="' + paint + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + body + '</g></svg>';
  }
  function el(name, o) {
    var w = document.createElement('span'); w.innerHTML = svg(name, o); return w.firstChild;
  }
  function mount(root) {
    (root || document).querySelectorAll('[data-gi]').forEach(function (n) {
      var name = n.getAttribute('data-gi');
      var g = n.hasAttribute('data-grad') ? n.getAttribute('data-grad') : null;
      var key = name + '|' + g + '|' + n.getAttribute('data-size');
      if (n.__gi === key) return;
      n.__gi = key;
      n.innerHTML = svg(name, { grad: g === null ? null : (g || true), size: n.getAttribute('data-size') || undefined, title: n.getAttribute('aria-label') || '' });
    });
  }
  /* Vẽ lên canvas: ảnh được dựng một lần rồi lưu đệm theo (tên, màu, cỡ). Trả true khi đã vẽ được. */
  var cache = {};
  function draw(ctx, name, x, y, size, grad) {
    var px = Math.max(8, Math.round(size * (window.devicePixelRatio || 1)));
    var k = name + '|' + grad + '|' + px, im = cache[k];
    if (!im) {
      im = cache[k] = new Image();
      var o = { size: px };
      if (grad) o.grad = grad; else o.color = '#fff';
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(name, o));
    }
    if (!im.complete || !im.naturalWidth) return false;
    ctx.drawImage(im, x - size / 2, y - size / 2, size, size);
    return true;
  }

  window.GI = { svg: svg, el: el, mount: mount, draw: draw, list: function (cat) { return ORDER.filter(function (n) { return !cat || I[n].cat === cat; }); },
    info: function (n) { return I[n] && { name: n, cat: I[n].cat, label: I[n].label }; }, cats: CATS, pal: PAL };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(); });
  else mount();
})();
