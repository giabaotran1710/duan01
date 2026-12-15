/* Võ đài thẻ: bộ luật (không đụng DOM, tất định theo hạt giống, chạy được cả trong trình duyệt lẫn Node).
 *
 * Chiến trường có 5 làn: Núi, ba làn Đồng bằng, Biển.
 *   - Núi: Lính có Tầm xa được +1 Công.   - Biển: chỉ Lính có Thủy mới được đặt.
 * Mỗi vòng có một bên TẤN CÔNG và một bên PHÒNG THỦ, đổi vai sau mỗi vòng. Một vòng có 4 giai đoạn:
 *   1. Bên tấn công chỉ ra Lính.
 *   2. Bên phòng thủ ra Lính và Mưu (Mưu đặt úp).
 *   3. Bên tấn công ra Mưu (úp).
 *   4. Khai chiến: Lính Ẩn lộ diện, lật Mưu (Phản kế trước, rồi bên phòng thủ, rồi bên tấn công), các làn giao chiến từ trái sang phải.
 * Tuyệt kỹ của Chủ tướng (giá 1) dùng ngay trong bất kỳ giai đoạn nào của mình.
 * Khiên Thành: mỗi đòn đánh vào Thành nạp 1 nấc; đòn làm Khiên đủ nấc thì bị chặn hẳn, Khiên về 0 và chủ Thành nhận 1 Tuyệt kỹ (tối đa 3 lần mỗi ván).
 * Quân lệnh cộng dồn: mỗi vòng nhận bằng số vòng, tối đa 10. Thành 20 máu, trừ ngay khi trúng đòn; Thành về 0 là ván kết thúc lập tức.
 * Không giới hạn vòng: từ vòng 15 Thành hao mòn, đầu mỗi vòng cả hai Thành mất 1, 2, 3... máu, nên ván nào cũng có hồi kết.
 *
 * Trạng thái là object thuần (JSON được):
 *   lanes[làn][bên] = mảng Lính theo thứ tự đặt (mỗi làn mỗi bên 2 ô, Tượng binh chiếm cả 2)
 *   traps[bên]      = Mưu úp { id, k, lane }
 */
(function (root) {
  'use strict';

  const LANES = 5, SLOTS = 2, MAX_HAND = 8, INCOME_MAX = 10, SIEGE_ROUND = 15, START_HP = 20, START_HAND = 5, DRAW = 1, TRAPS_MAX = 2;
  const SHIELD_FULL = 4, BLOCKS_MAX = 3, NUI = 0, BIEN = 4;
  const LANE_NAMES = ['Núi', 'Đồng bằng', 'Đồng bằng', 'Đồng bằng', 'Biển'];

  // Đặc tính (tr): tên và mô tả ngắn cho giao diện.
  const TRAITS = {
    fs:     { n: 'Đánh trước', d: 'Ra đòn trước Lính thường. Nếu bị hạ, vẫn kịp đánh trả.' },
    giap:   { n: 'Giáp', d: 'Mỗi đòn trúng giảm {n} sát thương.' },
    xa:     { n: 'Tầm xa', d: 'Đứng ở Núi được +1 Công.' },
    thuy:   { n: 'Thủy', d: 'Đặt được ở làn Biển.' },
    an:     { n: 'Ẩn', d: 'Đặt úp. Đối thủ không biết đây là Lính nào cho tới Khai chiến.' },
    xuyen:  { n: 'Xuyên phá', d: 'Đánh cả Lính đối diện và Thành phía sau.' },
    tatsat: { n: 'Tất sát', d: 'Gây sát thương là tiêu diệt ngay Lính trúng đòn.' },
    cuong:  { n: 'Cuồng nộ', d: 'Hạ được Lính đối diện thì đánh tiếp vào Thành.' },
    song:   { n: 'Song kích', d: 'Đánh hai lần mỗi lần giao chiến.' },
    tia:    { n: 'Bắn tỉa', d: 'Đánh vào Thành không làm nạp Khiên.' },
    ban:    { n: 'Bắn trước', d: 'Đầu giao chiến: gây {n} sát thương cho Lính đối diện.' },
    charge: { n: 'Xung phong', d: 'Được +{n} Công khi ở bên tấn công.' },
    aura:   { n: 'Cổ vũ', d: 'Lính khác của bạn cùng làn được +1 Công.' },
    heal:   { n: 'Cứu thương', d: 'Khi Khai chiến: Lính của bạn cùng làn được +1 Máu.' },
    lenlut: { n: 'Lén lút', d: 'Được +{n} Công khi làn đối diện không có Lính địch.' },
    uyhiep: { n: 'Uy hiếp', d: 'Khi xuất hiện: chọn một Lính địch đang lộ ở bất kỳ làn nào, nó mất 1 Công và 1 Máu.' },
    hieulenh: { n: 'Hiệu lệnh', d: 'Khi xuất hiện: chọn một Lính của bạn ở làn khác, nó được +1 Công và +1 Máu.' },
    tiepung: { n: 'Tiếp ứng', d: 'Lính của bạn ở hai làn kề bên được +1 Công.' },
    homu:   { n: 'Hỏa mù', d: 'Lính địch ở làn này và hai làn kề bên mất 1 Công.' },
    kemuu:  { n: 'Bày mưu', d: 'Khi xuất hiện: rút 1 lá Mưu từ bộ bài.' },
    phao:   { n: 'Ném đá', d: 'Đầu giao chiến: gây 1 sát thương cho mọi Lính địch ở hai làn kề bên.' },
    phamuu: { n: 'Phá mưu', d: 'Khi lộ diện: hủy 1 Mưu úp của đối thủ ở làn này.' },
    chongky:{ n: 'Chặn ngựa', d: 'Lính địch ở làn này không được cộng Xung phong.' },
    // Đặc tính của dải thẻ đắt (5–11 Quân lệnh) và thẻ khắc chế chúng.
    luong:  { n: 'Tích lương', d: 'Đầu mỗi vòng, nếu còn sống: bạn được +{n} Quân lệnh.' },
    chan:   { n: 'Chấn động', d: 'Khi xuất hiện: gây {n} sát thương cho mọi Lính địch đang lộ ở làn này.' },
    rut:    { n: 'Mưu lược', d: 'Khi xuất hiện: rút thêm {n} lá.' },
    hoithanh: { n: 'Trấn an', d: 'Khi xuất hiện: Thành của bạn hồi {n} Máu (không quá 20).' },
    quet:   { n: 'Quét ngang', d: 'Đánh cùng lúc mọi Lính địch ở làn này. Làn trống thì đánh Thành.' },
    soai:   { n: 'Thống soái', d: 'Mọi Lính khác của bạn, ở mọi làn, được +1 Công.' },
    tranthu:{ n: 'Trấn thủ', d: 'Khi còn trên sân: mỗi đòn đánh vào Thành của bạn giảm 1 sát thương.' },
    bat:    { n: 'Bất khuất', d: 'Lần đầu bị hạ trong ván, còn lại 1 Máu.' },
    tangtien: { n: 'Tăng tiến', d: 'Sau mỗi lần Khai chiến: +1 Công vĩnh viễn.' },
    sinhsoi:  { n: 'Sinh sôi', d: 'Sau mỗi lần Khai chiến: +2 Máu.' },
    tapket:   { n: 'Tập kết', d: 'Khi xuất hiện: +1 Công và +1 Máu vĩnh viễn cho mỗi Lính khác của bạn trên sân.' },
    tapketc:  { n: 'Tập kết', d: 'Khi xuất hiện: +1 Công vĩnh viễn cho mỗi Lính khác của bạn trên sân.' },
    doanket:  { n: 'Đoàn kết', d: 'Khi xuất hiện: +1 Công và +1 Máu vĩnh viễn cho mỗi binh chủng khác nhau trong Lính của bạn trên sân, tính cả chính nó.' },
    doanketh: { n: 'Đoàn kết', d: 'Khi xuất hiện: +1 Máu vĩnh viễn cho mỗi binh chủng khác nhau trong Lính của bạn trên sân, tính cả chính nó.' },
    daudan:   { n: 'Đầu đàn', d: 'Khi xuất hiện: +1 Công vĩnh viễn cho mỗi Lính khác thuộc binh chủng Thú chiến của bạn trên sân.' },
    khichle:{ n: 'Khích lệ', d: 'Lính của bạn có Công gốc 0, ở mọi làn, được +2 Công, kể cả chính nó.' },
    phanve: { n: 'Phản vệ', d: 'Khi bị tấn công: gây 1 sát thương cho kẻ tấn công.' },
    giamcam:{ n: 'Giam cầm', d: 'Khi xuất hiện: chọn một Lính địch đang lộ, nó không đánh trong vòng này.' },
    vodich: { n: 'Vô địch', d: 'Trong vòng xuất hiện, không nhận sát thương (vẫn chết nếu bị tiêu diệt).' }
  };
  // Từ mức Quân lệnh này thẻ là "tướng lớn" ; từ ACE là át chủ bài.
  const BIG = 7, ACE = 9;

  // a = Công, h = Máu, c = giá (Quân lệnh), sz = số ô chiếm, tr = đặc tính
  const CARDS = {
    // --- Lính dùng chung ---
    danbinh:   { t: 'unit', n: 'Dân binh',   c: 1, a: 1, h: 2, sz: 1, tr: {}, txt: '' },
    cungthu:   { t: 'unit', n: 'Cung thủ',   c: 2, a: 2, h: 1, sz: 1, tr: { fs: 1, xa: 1 }, txt: '' },
    khienthu:  { t: 'unit', n: 'Khiên thủ',  c: 2, a: 1, h: 4, sz: 1, tr: { giap: 1 }, txt: '' },
    kybinh:    { t: 'unit', n: 'Kỵ binh',    c: 3, a: 3, h: 3, sz: 1, tr: { charge: 2 }, txt: '' },
    tuongbinh: { t: 'unit', n: 'Tượng binh', c: 6, a: 5, h: 7, sz: 2, tr: {}, txt: 'Chiếm cả 2 ô của làn.' },
    thuybinh:  { t: 'unit', n: 'Thủy binh',  c: 2, a: 2, h: 2, sz: 1, tr: { thuy: 1 }, txt: '' },
    songdao:   { t: 'unit', n: 'Song đao',   c: 3, a: 2, h: 3, sz: 1, tr: { song: 1 }, txt: '' },
    nothan:    { t: 'unit', n: 'Nỏ thần',    c: 4, a: 2, h: 3, sz: 1, tr: { xa: 1, xuyen: 1 }, txt: '' },
    daotac:    { t: 'unit', n: 'Đạo tặc',    c: 2, a: 1, h: 2, sz: 1, tr: { lenlut: 2 }, txt: '' },
    quydien:   { t: 'unit', n: 'Quỷ diện',   c: 3, a: 2, h: 2, sz: 1, tr: { uyhiep: 1 }, txt: '' },
    sugia:     { t: 'unit', n: 'Sứ giả',     c: 2, a: 1, h: 2, sz: 1, tr: { hieulenh: 1 }, txt: '' },
    dailua:    { t: 'unit', n: 'Đài lửa',    c: 3, a: 0, h: 4, sz: 1, tr: { tiepung: 1 }, txt: '' },
    hoamu:     { t: 'unit', n: 'Lính hỏa mù', c: 3, a: 1, h: 3, sz: 1, tr: { homu: 1 }, txt: '' },
    quansu:    { t: 'unit', n: 'Quân sư',    c: 3, a: 1, h: 3, sz: 1, tr: { kemuu: 1 }, txt: '' },
    giapsi:    { t: 'unit', n: 'Thiết giáp', c: 4, a: 2, h: 4, sz: 1, tr: { giap: 1 }, txt: '' },
    camtu:     { t: 'unit', n: 'Cảm tử',     c: 1, a: 2, h: 1, sz: 1, tr: { cuong: 1 }, txt: '' },
    phaoda:    { t: 'unit', n: 'Máy bắn đá', c: 4, a: 1, h: 4, sz: 1, tr: { phao: 1 }, txt: '' },
    giandiep:  { t: 'unit', n: 'Gián điệp',  c: 2, a: 2, h: 2, sz: 1, tr: { an: 1, phamuu: 1 }, txt: '' },
    truongthuong: { t: 'unit', n: 'Trường thương', c: 3, a: 2, h: 4, sz: 1, tr: { chongky: 1 }, txt: '' },
    // --- Lính đặc trưng của từng tướng ---
    hobao:     { t: 'unit', n: 'Hổ báo kỵ',  c: 4, a: 2, h: 3, sz: 1, tr: { charge: 2, cuong: 1 }, txt: '' },
    trongtran: { t: 'unit', n: 'Trống trận', c: 2, a: 1, h: 3, sz: 1, tr: { aura: 1 }, txt: '' },
    thuyenchien: { t: 'unit', n: 'Thuyền chiến', c: 4, a: 3, h: 3, sz: 1, tr: { thuy: 1, ban: 2 }, txt: '' },
    linhlan:   { t: 'unit', n: 'Lính lặn',   c: 3, a: 2, h: 2, sz: 1, tr: { thuy: 1, an: 1 }, txt: '' },
    thichkhach:{ t: 'unit', n: 'Thích khách', c: 4, a: 1, h: 2, sz: 1, tr: { an: 1, tatsat: 1, tia: 1 }, txt: '' },
    quany:     { t: 'unit', n: 'Quân y',     c: 3, a: 1, h: 3, sz: 1, tr: { heal: 1 }, txt: '' },
    xechan:    { t: 'unit', n: 'Xe chắn',    c: 3, a: 1, h: 6, sz: 1, tr: { giap: 1 }, txt: '' },
    // --- Dải thẻ mới theo Quân lệnh: rẻ để lấp chỗ, đắt dần thành tướng lớn (7–8) và át chủ bài (9–11) ---
    phuluong:  { t: 'unit', n: 'Phu lương',  c: 1, a: 0, h: 2, sz: 1, tr: { luong: 1 }, txt: '' },
    ngudan:    { t: 'unit', n: 'Ngư dân',    c: 1, a: 1, h: 2, sz: 1, tr: { thuy: 1 }, txt: '' },
    vosinh:    { t: 'unit', n: 'Võ sinh',    c: 2, a: 2, h: 3, sz: 1, tr: {}, txt: '' },
    cauliem:   { t: 'unit', n: 'Câu liêm',   c: 2, a: 1, h: 3, sz: 1, tr: { chongky: 1 }, txt: '' },
    cungky:    { t: 'unit', n: 'Cung kỵ',    c: 3, a: 2, h: 2, sz: 1, tr: { fs: 1, xa: 1, charge: 1 }, txt: '' },
    douy:      { t: 'unit', n: 'Đô úy',      c: 4, a: 3, h: 4, sz: 1, tr: { aura: 1 }, txt: '' },
    hoathuyen: { t: 'unit', n: 'Hỏa thuyền', c: 4, a: 3, h: 3, sz: 1, tr: { thuy: 1, chan: 1 }, txt: '' },
    photuong:  { t: 'unit', n: 'Phó tướng',  c: 5, a: 4, h: 5, sz: 1, tr: { hieulenh: 1 }, txt: '' },
    thietky:   { t: 'unit', n: 'Thiết kỵ',   c: 5, a: 4, h: 4, sz: 1, tr: { charge: 2, giap: 1 }, txt: '' },
    thantien:  { t: 'unit', n: 'Thần tiễn',  c: 5, a: 3, h: 3, sz: 1, tr: { xa: 1, xuyen: 1, tia: 1 }, txt: '' },
    hotuong:   { t: 'unit', n: 'Hổ tướng',   c: 6, a: 5, h: 5, sz: 1, tr: { fs: 1, cuong: 1 }, txt: '' },
    chienham:  { t: 'unit', n: 'Chiến hạm',  c: 6, a: 4, h: 6, sz: 1, tr: { thuy: 1, ban: 3 }, txt: '' },
    thammuu:   { t: 'unit', n: 'Tham mưu',   c: 6, a: 2, h: 5, sz: 1, tr: { rut: 2, kemuu: 1 }, txt: '' },
    daituong:  { t: 'unit', n: 'Đại tướng',  c: 7, a: 5, h: 7, sz: 1, tr: { aura: 1, tiepung: 1 }, txt: '' },
    voichien:  { t: 'unit', n: 'Voi chiến',  c: 7, a: 6, h: 8, sz: 2, tr: { xuyen: 1 }, txt: 'Chiếm cả 2 ô của làn.' },
    thietve:   { t: 'unit', n: 'Thiết vệ',   c: 8, a: 3, h: 9, sz: 1, tr: { giap: 1, tranthu: 1 }, txt: '' },
    kytuong:   { t: 'unit', n: 'Kỵ tướng',   c: 8, a: 6, h: 6, sz: 1, tr: { charge: 3, cuong: 1 }, txt: '' },
    thuysu:    { t: 'unit', n: 'Thủy sư',    c: 8, a: 4, h: 8, sz: 1, tr: { thuy: 1, ban: 2, aura: 1 }, txt: '' },
    // Át chủ bài: mỗi lá đổi được cục diện nhưng vẫn có cách giải (Tất sát, Ly gián, Hoãn binh, Câu liêm...).
    tuongvuong:{ t: 'unit', n: 'Tượng vương', c: 9, a: 7, h: 13, sz: 2, tr: { quet: 1 }, txt: 'Chiếm cả 2 ô của làn.' },
    kiemthanh: { t: 'unit', n: 'Kiếm thánh', c: 9, a: 5, h: 7, sz: 1, tr: { fs: 1, song: 1, bat: 1 }, txt: '' },
    nguyensoai:{ t: 'unit', n: 'Nguyên soái', c: 10, a: 6, h: 9, sz: 1, tr: { soai: 1, rut: 1 }, txt: '' },
    thuythan:  { t: 'unit', n: 'Thủy Thần',  c: 10, a: 7, h: 11, sz: 1, tr: { thuy: 1, giap: 1, chan: 3 }, txt: '' },
    sonthan:   { t: 'unit', n: 'Sơn Thần',   c: 11, a: 6, h: 14, sz: 2, tr: { giap: 1, tranthu: 1, hoithanh: 5 }, txt: 'Chiếm cả 2 ô của làn.' },
    phudong:   { t: 'unit', n: 'Phù Đổng',   c: 11, a: 7, h: 10, sz: 1, tr: { cuong: 1, xuyen: 1, chan: 1 }, area: 1, txt: 'Chấn động tính cả hai làn kề bên.' },
    // --- Mưu (đặt úp, lật khi Khai chiến) ---
    phuckich:  { t: 'trick', n: 'Phục kích',  c: 2, txt: 'Lính đầu tiên của bạn ở làn này được +3 Công trong vòng này.' },
    hochong:   { t: 'trick', n: 'Hố chông',   c: 1, txt: 'Lính địch đầu tiên ở làn này mất 2 Máu trước khi giao chiến.' },
    rutquan:   { t: 'trick', n: 'Rút quân',   c: 1, txt: 'Rút Lính đầu tiên của bạn ở làn này về tay. Nó không giao chiến.' },
    dieuho:    { t: 'trick', n: 'Điệu hổ ly sơn', c: 2, txt: 'Chuyển Lính địch đầu tiên ở làn này sang một làn khác còn chỗ.' },
    hoacong:   { t: 'trick', n: 'Hỏa công',   c: 3, txt: 'Gây 2 sát thương cho mọi Lính ở làn này, cả hai bên.' },
    phanke:    { t: 'trick', n: 'Phản kế',    c: 2, txt: 'Khi Khai chiến: hủy 1 Mưu của đối thủ (lá đặt sớm nhất) trước khi lật.' },
    nghibinh:  { t: 'trick', n: 'Nghi binh',  c: 0, txt: 'Không có tác dụng, chỉ để đánh lừa.' },
    tangvien:  { t: 'trick', n: 'Tăng viện',  c: 2, txt: 'Thêm 1 Dân binh vào làn này nếu còn chỗ.' },
    lienhoan:  { t: 'trick', n: 'Liên hoàn kế', c: 1, txt: 'Khi Khai chiến: rút 2 lá.' },
    // Mưu mới theo Tam thập lục kế: nhiều lá lật kèo, đánh sang làn khác.
    kimthien:  { t: 'trick', n: 'Kim thiền thoát xác', c: 1, txt: 'Lính đầu tiên của bạn ở làn này không thể bị hạ trong vòng này (còn lại ít nhất 1 Máu).' },
    lygian:    { t: 'trick', n: 'Ly gián',    c: 3, txt: 'Lính địch đầu tiên ở làn này quay giáo: trong vòng này nó đánh Thành của chính mình thay vì giao chiến.' },
    vayngui:   { t: 'trick', n: 'Vây Ngụy cứu Triệu', c: 2, txt: 'Mọi Lính của bạn ở hai làn kề bên được +2 Công trong vòng này.' },
    didat:     { t: 'trick', n: 'Dĩ dật đãi lao', c: 2, txt: 'Lính của bạn ở làn này được +2 Máu vĩnh viễn. Lính địch ở làn này mất 1 Công trong vòng này.' },
    dacde:     { t: 'trick', n: 'Thuận tay dắt dê', c: 1, txt: 'Lấy 2 Quân lệnh của đối thủ về cho bạn.' },
    rutcui:    { t: 'trick', n: 'Rút củi đáy nồi', c: 2, txt: 'Mọi Lính địch ở làn này mất 2 Công trong vòng này.' },
    khongthanh:{ t: 'trick', n: 'Không thành kế', c: 1, txt: 'Nếu bạn không có Lính ở làn này: Lính địch ở làn này đứng im, không đánh trong vòng này.' },
    khonhuc:   { t: 'trick', n: 'Khổ nhục kế', c: 0, txt: 'Thành của bạn mất 2 Máu (không xuống dưới 1). Rút 2 lá và được +2 Quân lệnh.' },
    mynhan:    { t: 'trick', n: 'Mỹ nhân kế', c: 4, txt: 'Lính địch gần nhất ở làn này có Công gốc không quá 2 chuyển sang phe bạn (nếu làn bên bạn còn chỗ). Trong vòng này nó chưa đánh.' },
    duongdong: { t: 'trick', n: 'Dương đông kích tây', c: 1, txt: 'Chuyển Lính đầu tiên của bạn ở làn này sang làn còn chỗ có ít Lính địch nhất. Nó được +1 Công trong vòng này.' },
    thaluong:  { t: 'trick', n: 'Thâu lương hoán trụ', c: 2, txt: 'Tráo Công và Máu của Lính địch đầu tiên ở làn này (Lính có Công 0 sẽ bị hạ).' },
    tieulydao: { t: 'trick', n: 'Tiếu lý tàng đao', c: 1, txt: 'Lính đầu tiên của bạn ở làn này có Tất sát trong vòng này.' },
    tapkich:   { t: 'trick', n: 'Đánh úp doanh trại', c: 2, txt: 'Nếu đối thủ không có Lính ở làn này: Thành đối thủ mất 3 Máu, Khiên không chặn được.' },
    hoanbinh:  { t: 'trick', n: 'Hoãn binh',  c: 1, txt: 'Lính địch đầu tiên ở làn này không đánh trong vòng này.' },
    // Mưu dùng ngay (now): không úp, chọn thẳng một Lính địch đang lộ ở bất kỳ làn nào, xét Công hiện tại.
    thanhtrung:{ t: 'trick', n: 'Thanh trừng', c: 2, now: 'le2', txt: 'Dùng ngay: tiêu diệt một Lính địch đang lộ ở bất kỳ làn nào có Công hiện tại không quá 2.' },
    amtien:    { t: 'trick', n: 'Ám tiễn đoạt soái', c: 4, now: 'ge5', txt: 'Dùng ngay: tiêu diệt một Lính địch đang lộ ở bất kỳ làn nào có Công hiện tại từ 5 trở lên.' },
    langy: { t: 'unit', n: 'Lang y', c: 2, a: 1, h: 2, sz: 1, tr: { heal: 1 }, txt: '' },
    nguy: { t: 'unit', n: 'Ngự y', c: 5, a: 2, h: 5, sz: 1, tr: { heal: 1, giap: 1 }, txt: '' },
    thany: { t: 'unit', n: 'Thần y', c: 5, a: 2, h: 4, sz: 1, tr: { hoithanh: 3 }, txt: '' },
    dukich: { t: 'unit', n: 'Du kích', c: 3, a: 2, h: 2, sz: 1, tr: { lenlut: 3, an: 1 }, txt: '' },
    sontac: { t: 'unit', n: 'Sơn tặc', c: 4, a: 2, h: 4, sz: 1, tr: { lenlut: 3, cuong: 1 }, txt: '' },
    dahanhgia: { t: 'unit', n: 'Dạ hành giả', c: 5, a: 2, h: 3, sz: 1, tr: { lenlut: 4, an: 1, fs: 1 }, txt: '' },
    haclongdao: { t: 'unit', n: 'Hắc long đạo', c: 7, a: 3, h: 5, sz: 1, tr: { lenlut: 5, giap: 1 }, txt: '' },
    daxoa: { t: 'unit', n: 'Dạ xoa', c: 4, a: 3, h: 3, sz: 1, tr: { uyhiep: 1 }, txt: '' },
    hophap: { t: 'unit', n: 'Hộ pháp', c: 6, a: 3, h: 6, sz: 1, tr: { uyhiep: 1, giap: 1 }, txt: '' },
    thuatsikhoi: { t: 'unit', n: 'Thuật sĩ khói', c: 4, a: 2, h: 4, sz: 1, tr: { homu: 1, xa: 1 }, txt: '' },
    coida: { t: 'unit', n: 'Cối đá', c: 3, a: 1, h: 3, sz: 1, tr: { phao: 1 }, txt: '' },
    maynemlua: { t: 'unit', n: 'Máy ném lửa', c: 6, a: 3, h: 6, sz: 1, tr: { phao: 1 }, txt: '' },
    cumave: { t: 'unit', n: 'Cự mã vệ', c: 5, a: 3, h: 5, sz: 1, tr: { chongky: 1, giap: 1 }, txt: '' },
    tusi: { t: 'unit', n: 'Tử sĩ', c: 4, a: 1, h: 3, sz: 1, tr: { tatsat: 1 }, txt: '' },
    satthubongdem: { t: 'unit', n: 'Sát thủ bóng đêm', c: 5, a: 2, h: 3, sz: 1, tr: { an: 1, tatsat: 1, fs: 1 }, txt: '' },
    luoihai: { t: 'unit', n: 'Lưỡi hái', c: 5, a: 2, h: 6, sz: 1, tr: { quet: 1 }, txt: '' },
    chinhtaytuong: { t: 'unit', n: 'Chinh tây tướng', c: 8, a: 4, h: 8, sz: 1, tr: { soai: 1 }, txt: '' },
    laotuong: { t: 'unit', n: 'Lão tướng', c: 4, a: 2, h: 4, sz: 1, tr: { bat: 1 }, txt: '' },
    canvebattu: { t: 'unit', n: 'Cận vệ bất tử', c: 6, a: 3, h: 6, sz: 1, tr: { bat: 1, giap: 1 }, txt: '' },
    thonglinh: { t: 'unit', n: 'Thống lĩnh', c: 4, a: 3, h: 3, sz: 1, tr: { hieulenh: 1 }, txt: '' },
    hoquan: { t: 'unit', n: 'Hộ quân', c: 4, a: 2, h: 4, sz: 1, tr: { tiepung: 1 }, txt: '' },
    kenlenh: { t: 'unit', n: 'Kèn lệnh', c: 3, a: 1, h: 4, sz: 1, tr: { aura: 1 }, txt: '' },
    quanluong: { t: 'unit', n: 'Quản lương', c: 3, a: 1, h: 4, sz: 1, tr: { luong: 1 }, txt: '' },
    doivanluong: { t: 'unit', n: 'Đội vận lương', c: 5, a: 2, h: 6, sz: 1, tr: { luong: 2, giap: 1 }, txt: '' },
    muusi: { t: 'unit', n: 'Mưu sĩ', c: 2, a: 1, h: 2, sz: 1, tr: { kemuu: 1 }, txt: '' },
    quanco: { t: 'unit', n: 'Quân cơ', c: 4, a: 1, h: 4, sz: 1, tr: { rut: 1, giap: 1 }, txt: '' },
    mattham: { t: 'unit', n: 'Mật thám', c: 3, a: 1, h: 3, sz: 1, tr: { an: 1, phamuu: 1 }, txt: '' },
    tuonggo: { t: 'unit', n: 'Tường gỗ', c: 1, a: 0, h: 4, sz: 1, tr: {}, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    cuthuan: { t: 'unit', n: 'Cự thuẫn', c: 2, a: 0, h: 6, sz: 1, tr: { giap: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    baygai: { t: 'unit', n: 'Bẫy gai', c: 2, a: 0, h: 4, sz: 1, tr: { phanve: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    tuongda: { t: 'unit', n: 'Tượng đá', c: 4, a: 0, h: 10, sz: 1, tr: { giap: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    cuthugai: { t: 'unit', n: 'Cự thú gai', c: 5, a: 0, h: 9, sz: 1, tr: { phanve: 1, giap: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    thanhluy: { t: 'unit', n: 'Thành lũy', c: 6, a: 0, h: 12, sz: 1, tr: { giap: 2 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    thaykhichtuong: { t: 'unit', n: 'Thầy khích tướng', c: 3, a: 0, h: 4, sz: 1, tr: { khichle: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    cainguc: { t: 'unit', n: 'Cai ngục', c: 4, a: 1, h: 5, sz: 1, tr: { giamcam: 1 }, txt: '' },
    nguctruong: { t: 'unit', n: 'Ngục trưởng', c: 6, a: 0, h: 8, sz: 1, tr: { giamcam: 1, giap: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    thietbi: { t: 'unit', n: 'Thiết bì', c: 3, a: 1, h: 5, sz: 1, tr: { vodich: 1 }, txt: '' },
    kimcuonghophap: { t: 'unit', n: 'Kim cương hộ pháp', c: 5, a: 2, h: 6, sz: 1, tr: { vodich: 1, giap: 1 }, txt: '' },
    cungthuphuc: { t: 'unit', n: 'Cung thủ phục', c: 3, a: 2, h: 2, sz: 1, tr: { an: 1, xa: 1, fs: 1 }, txt: '' },
    xathu: { t: 'unit', n: 'Xạ thủ', c: 4, a: 2, h: 3, sz: 1, tr: { xa: 1, tia: 1 }, txt: '' },
    mauthu: { t: 'unit', n: 'Mâu thủ', c: 3, a: 2, h: 3, sz: 1, tr: { xuyen: 1 }, txt: '' },
    nhidaolang: { t: 'unit', n: 'Nhị đao lang', c: 2, a: 1, h: 3, sz: 1, tr: { song: 1 }, txt: '' },
    kiemkhach: { t: 'unit', n: 'Kiếm khách', c: 3, a: 3, h: 2, sz: 1, tr: { fs: 1 }, txt: '' },
    hothan: { t: 'trick', n: 'Hộ thân', c: 2, now: 'inv', txt: 'Dùng ngay: chọn một Lính của bạn, nó không nhận sát thương trong vòng này.' },
    phitieu: { t: 'trick', n: 'Phi tiêu', c: 2, now: 'dmg', dmg: 2, txt: 'Dùng ngay: chọn một Lính địch đang lộ, gây 2 sát thương cho nó.' },
    nolienchau: { t: 'trick', n: 'Nỏ liên châu', c: 3, now: 'dmg', dmg: 3, txt: 'Dùng ngay: chọn một Lính địch đang lộ, gây 3 sát thương cho nó.' },
    xathan: { t: 'trick', n: 'Xả thân', c: 3, now: 'sac', dmg: 5, txt: 'Dùng ngay: hy sinh một Lính của bạn, gây 5 sát thương cho một Lính địch đang lộ do bạn chọn.' },
    samset: { t: 'trick', n: 'Sấm sét', c: 4, now: 'rand', txt: 'Dùng ngay: tiêu diệt một Lính địch đang lộ, chọn ngẫu nhiên.' },
    tramthu: { t: 'trick', n: 'Trảm thủ', c: 6, now: 'kill', txt: 'Dùng ngay: tiêu diệt một Lính địch đang lộ do bạn chọn.' },
    cungthulua: { t: 'unit', n: 'Cung thủ lửa', c: 4, a: 2, h: 3, sz: 1, tr: { xa: 1, phao: 1 }, txt: '' },
    xathusongtien: { t: 'unit', n: 'Xạ thủ song tiễn', c: 5, a: 2, h: 4, sz: 1, tr: { xa: 1, song: 1 }, txt: '' },
    thanxa: { t: 'unit', n: 'Thần xạ', c: 6, a: 3, h: 3, sz: 1, tr: { fs: 1, xa: 1, tia: 1 }, txt: '' },
    kybinhnhe: { t: 'unit', n: 'Kỵ binh nhẹ', c: 2, a: 2, h: 1, sz: 1, tr: { charge: 2 }, txt: '' },
    khinhky: { t: 'unit', n: 'Khinh kỵ', c: 3, a: 2, h: 3, sz: 1, tr: { charge: 1, lenlut: 2 }, txt: '' },
    longky: { t: 'unit', n: 'Long kỵ', c: 7, a: 5, h: 6, sz: 1, tr: { charge: 3, cuong: 1 }, txt: '' },
    soichien: { t: 'unit', n: 'Sói chiến', c: 2, a: 2, h: 2, sz: 1, tr: { fs: 1 }, txt: '' },
    gaunau: { t: 'unit', n: 'Gấu nâu', c: 4, a: 3, h: 5, sz: 1, tr: { phanve: 1 }, txt: '' },
    hovan: { t: 'unit', n: 'Hổ vằn', c: 5, a: 4, h: 4, sz: 1, tr: { lenlut: 3, cuong: 1 }, txt: '' },
    tegiac: { t: 'unit', n: 'Tê giác', c: 6, a: 5, h: 6, sz: 1, tr: { xuyen: 1 }, txt: '' },
    cokhichtuong: { t: 'unit', n: 'Cờ khích tướng', c: 2, a: 0, h: 4, sz: 1, tr: { khichle: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    trongkhichle: { t: 'unit', n: 'Trống khích lệ', c: 4, a: 0, h: 6, sz: 1, tr: { khichle: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    ruagai: { t: 'unit', n: 'Rùa gai', c: 3, a: 0, h: 7, sz: 1, tr: { phanve: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    giapgai: { t: 'unit', n: 'Giáp gai', c: 4, a: 1, h: 5, sz: 1, tr: { phanve: 1, giap: 1 }, txt: '' },
    linhcanhnguc: { t: 'unit', n: 'Lính canh ngục', c: 3, a: 1, h: 3, sz: 1, tr: { giamcam: 1 }, txt: '' },
    hovethan: { t: 'unit', n: 'Hộ vệ thần', c: 4, a: 2, h: 4, sz: 1, tr: { vodich: 1 }, txt: '' },
    thienbinh: { t: 'unit', n: 'Thiên binh', c: 7, a: 4, h: 6, sz: 1, tr: { vodich: 1, giap: 1, fs: 1 }, txt: '' },
    khoidoc: { t: 'unit', n: 'Khói độc', c: 3, a: 1, h: 3, sz: 1, tr: { homu: 1 }, txt: '' },
    suongmu: { t: 'unit', n: 'Sương mù', c: 5, a: 2, h: 5, sz: 1, tr: { homu: 1, an: 1 }, txt: '' },
    thamtu: { t: 'unit', n: 'Thám tử', c: 2, a: 1, h: 2, sz: 1, tr: { an: 1, phamuu: 1 }, txt: '' },
    matvu: { t: 'unit', n: 'Mật vụ', c: 5, a: 3, h: 3, sz: 1, tr: { an: 1, phamuu: 1, tia: 1 }, txt: '' },
    langtrung: { t: 'unit', n: 'Lang trung', c: 3, a: 1, h: 3, sz: 1, tr: { hoithanh: 2 }, txt: '' },
    quanytruong: { t: 'unit', n: 'Quân y trưởng', c: 6, a: 3, h: 6, sz: 1, tr: { hoithanh: 4, heal: 1 }, txt: '' },
    daikiemsi: { t: 'unit', n: 'Đại kiếm sĩ', c: 6, a: 3, h: 5, sz: 1, tr: { quet: 1 }, txt: '' },
    phosoai: { t: 'unit', n: 'Phó soái', c: 6, a: 3, h: 5, sz: 1, tr: { soai: 1 }, txt: '' },
    thuthanh: { t: 'unit', n: 'Thủ thành', c: 4, a: 1, h: 6, sz: 1, tr: { tranthu: 1 }, txt: '' },
    tranthutuong: { t: 'unit', n: 'Trấn thủ tướng', c: 7, a: 3, h: 9, sz: 1, tr: { tranthu: 1, giap: 1 }, txt: '' },
    hoquoccong: { t: 'unit', n: 'Hộ quốc công', c: 9, a: 4, h: 10, sz: 1, tr: { tranthu: 1, soai: 1, giap: 1 }, txt: '' },
    thienbinhvuong: { t: 'unit', n: 'Thiên binh vương', c: 10, a: 6, h: 9, sz: 1, tr: { vodich: 1, quet: 1 }, txt: '' },
    dongtam: { t: 'trick', n: 'Đồng tâm', c: 3,  txt: 'Mọi Lính của bạn ở làn này được +1 Công và +1 Máu vĩnh viễn.' },
    khichtuong: { t: 'trick', n: 'Khích tướng', c: 3,  txt: 'Lính đầu tiên của bạn ở làn này được nhân đôi Công trong vòng này.' },
    thantoc: { t: 'trick', n: 'Thần tốc', c: 2,  txt: 'Lính đầu tiên của bạn ở làn này được +2 Công và Đánh trước trong vòng này.' },
    troibuoc: { t: 'trick', n: 'Trói buộc', c: 2, now: 'frz', txt: 'Dùng ngay: chọn một Lính địch đang lộ, nó không đánh trong vòng này.' },
    muaten: { t: 'trick', n: 'Mưa tên', c: 4, now: 'aoe', dmg: 1, txt: 'Dùng ngay: gây 1 sát thương cho mọi Lính địch đang lộ.' },
    phagiap: { t: 'trick', n: 'Phá giáp', c: 2, now: 'strip', txt: 'Dùng ngay: chọn một Lính địch đang lộ, nó mất toàn bộ Giáp trong vòng này.' },
    catgan: { t: 'trick', n: 'Cắt gân', c: 2, now: 'cut', txt: 'Dùng ngay: chọn một Lính địch đang lộ, nó mất 2 Công vĩnh viễn.' },
    phevo: { t: 'trick', n: 'Phế võ', c: 3, now: 'zero', txt: 'Dùng ngay: chọn một Lính địch đang lộ, Công của nó về 0 trong vòng này. Rút 1 lá.' },
    xuyengiaptien: { t: 'trick', n: 'Xuyên giáp tiễn', c: 3, now: 'pierce', dmg: 3, txt: 'Dùng ngay: chọn một Lính địch đang lộ, gây 3 sát thương bỏ qua Giáp.' },
    cunho: { t: 'trick', n: 'Cự nỏ', c: 4, now: 'dmg', dmg: 5, txt: 'Dùng ngay: chọn một Lính địch đang lộ, gây 5 sát thương cho nó.' },
    loidinh: { t: 'trick', n: 'Lôi đình', c: 6, now: 'dmg', dmg: 8, txt: 'Dùng ngay: chọn một Lính địch đang lộ, gây 8 sát thương cho nó.' },
    diemhuyet: { t: 'trick', n: 'Điểm huyệt', c: 2, now: 'hp3', txt: 'Dùng ngay: tiêu diệt một Lính địch đang lộ có Máu hiện tại không quá 3.' },
    daipha: { t: 'trick', n: 'Đại phá', c: 4, now: 'hp8', txt: 'Dùng ngay: tiêu diệt một Lính địch đang lộ có Máu hiện tại từ 8 trở lên.' },
    habe: { t: 'trick', n: 'Hạ bệ', c: 4, now: 'debuff', txt: 'Dùng ngay: chọn một Lính địch đang lộ, nó mất 3 Công và 3 Máu vĩnh viễn.' },
    vayham: { t: 'trick', n: 'Vây hãm', c: 4, now: 'siege', txt: 'Dùng ngay: chọn một Lính địch đang lộ, nó không đánh và mất toàn bộ Giáp trong vòng này.' },
    baolua: { t: 'trick', n: 'Bão lửa', c: 6, now: 'aoe', dmg: 2, txt: 'Dùng ngay: gây 2 sát thương cho mọi Lính địch đang lộ.' },
    // Mưu đắt: tác động nhiều làn.
    thapdien:  { t: 'trick', n: 'Thập diện mai phục', c: 4, txt: 'Mọi Lính của bạn ở làn này và hai làn kề bên được +2 Công trong vòng này.' },
    hoatien:   { t: 'trick', n: 'Hỏa tiễn trận', c: 7, txt: 'Gây 3 sát thương cho mọi Lính địch ở làn này và hai làn kề bên.' },
    thienla:   { t: 'trick', n: 'Thiên la địa võng', c: 9, txt: 'Mọi Lính địch ở làn này và hai làn kề bên mất 2 Máu và không đánh trong vòng này. Rút 2 lá.' },
    // --- Tuyệt kỹ (dùng ngay, giá 1). need: own | foe | room | foeBien | any | global ---
    linhtapsu: { t: 'unit', n: 'Lính tập sự', c: 1, a: 1, h: 2, sz: 1, tr: { tangtien: 1 }, txt: '' },
    hocon: { t: 'unit', n: 'Hổ con', c: 2, a: 1, h: 3, sz: 1, tr: { tangtien: 1 }, txt: '' },
    vosiluyen: { t: 'unit', n: 'Võ sĩ luyện công', c: 3, a: 1, h: 4, sz: 1, tr: { tangtien: 1 }, txt: '' },
    xathuluyen: { t: 'unit', n: 'Xạ thủ luyện tên', c: 4, a: 2, h: 3, sz: 1, tr: { xa: 1, tangtien: 1 }, txt: '' },
    votuongthanhdanh: { t: 'unit', n: 'Võ tướng thành danh', c: 6, a: 3, h: 5, sz: 1, tr: { giap: 1, tangtien: 1 }, txt: '' },
    cocngam: { t: 'unit', n: 'Cọc ngầm', c: 2, a: 0, h: 3, sz: 1, tr: { sinhsoi: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    thunon: { t: 'unit', n: 'Thú non', c: 3, a: 1, h: 3, sz: 1, tr: { sinhsoi: 1 }, txt: '' },
    trauruong: { t: 'unit', n: 'Trâu rừng', c: 4, a: 2, h: 4, sz: 1, tr: { sinhsoi: 1 }, txt: '' },
    cothuthan: { t: 'unit', n: 'Cổ thụ thần', c: 5, a: 0, h: 6, sz: 1, tr: { giap: 1, sinhsoi: 1 }, txt: 'Công gốc 0: không tấn công, chỉ đỡ đòn.' },
    casausong: { t: 'unit', n: 'Cá sấu sông', c: 5, a: 3, h: 5, sz: 1, tr: { thuy: 1, sinhsoi: 1 }, txt: '' },
    doitruong: { t: 'unit', n: 'Đội trưởng', c: 3, a: 1, h: 2, sz: 1, tr: { tapket: 1 }, txt: '' },
    bayloi: { t: 'unit', n: 'Bầy sói đầu đàn', c: 4, a: 2, h: 3, sz: 1, tr: { daudan: 1 }, txt: '' },
    lienquan: { t: 'unit', n: 'Liên quân thống lĩnh', c: 5, a: 1, h: 3, sz: 1, tr: { doanket: 1 }, txt: '' },
    quantruong: { t: 'unit', n: 'Quân trưởng', c: 6, a: 2, h: 3, sz: 1, tr: { tapket: 1 }, txt: '' },
    dainguyensoai: { t: 'unit', n: 'Đại nguyên soái', c: 9, a: 3, h: 5, sz: 1, tr: { tapketc: 1, doanketh: 1 }, txt: '' },
    doibai: { t: 'trick', n: 'Đổi bài', c: 0, now: 'draw', dn: 1, foe: 0, txt: 'Dùng ngay: rút 1 lá.' },
    tiepluong: { t: 'trick', n: 'Tiếp lương', c: 1, now: 'draw', dn: 2, foe: 0, txt: 'Dùng ngay: rút 2 lá.' },
    haucan: { t: 'trick', n: 'Hậu cần cho cả hai', c: 2, now: 'draw', dn: 3, foe: 1, txt: 'Dùng ngay: rút 3 lá. Đối thủ rút 1 lá.' },
    dieubinh: { t: 'trick', n: 'Điều binh khiển tướng', c: 2, now: 'move', txt: 'Dùng ngay: chọn một Lính của bạn, rồi chọn một làn khác còn chỗ để chuyển nó sang. Rút 1 lá.' },
    hoathieu: { t: 'trick', n: 'Hỏa thiêu liên doanh', c: 6, now: 'wipeLane', txt: 'Dùng ngay: chọn một làn. Tiêu diệt mọi Lính địch đang lộ ở làn đó.' },
    thientru: { t: 'trick', n: 'Thiên tru địa diệt', c: 10, now: 'wipeAll', txt: 'Dùng ngay: tiêu diệt mọi Lính địch đang lộ ở mọi làn.' },
    cungco: { t: 'trick', n: 'Củng cố', c: 2, now: 'buff', ba: 0, bh: 4, txt: 'Dùng ngay: chọn một Lính của bạn, nó được +4 Máu vĩnh viễn.' },
    maidao: { t: 'trick', n: 'Mài đao', c: 2, now: 'buff', ba: 2, bh: 0, txt: 'Dùng ngay: chọn một Lính của bạn, nó được +2 Công vĩnh viễn.' },
    binhhung: { t: 'trick', n: 'Binh hùng tướng mạnh', c: 5, now: 'buff', ba: 3, bh: 3, txt: 'Dùng ngay: chọn một Lính của bạn, nó được +3 Công và +3 Máu vĩnh viễn.' },
    captoc: { t: 'trick', n: 'Cấp tốc chi viện', c: 3, now: 'reinf', txt: 'Dùng ngay: chọn một Lính của bạn. Thêm 2 Dân binh vào làn của nó, làn đầy thì vào làn kề bên còn chỗ (không phải Biển).' },
    daylui: { t: 'trick', n: 'Đẩy lui', c: 2, now: 'push', txt: 'Dùng ngay: chọn một Lính địch đang lộ, rồi chọn một làn khác còn chỗ để đẩy nó sang. Rút 1 lá.' },
    tongdongvien: { t: 'trick', n: 'Tổng động viên', c: 6, now: 'mass', txt: 'Dùng ngay: mọi Lính của bạn, ở mọi làn, được +1 Công và +1 Máu vĩnh viễn.' },
    gamthet:   { t: 'sp', n: 'Gầm thét',  c: 1, need: 'own', txt: 'Lính đầu tiên của bạn ở làn được +3 Công và Đánh trước trong vòng này.' },
    phavay:    { t: 'sp', n: 'Phá vây',   c: 1, need: 'foe', txt: 'Gây 3 sát thương cho Lính địch đầu tiên ở làn.' },
    hieutrieu: { t: 'sp', n: 'Hiệu triệu', c: 1, need: 'room', txt: 'Thêm 1 Dân binh vào làn (không phải Biển) và rút 1 lá.' },
    cuonghoa:  { t: 'sp', n: 'Cuồng hóa', c: 1, need: 'own', txt: 'Lính đầu tiên của bạn ở làn được +2 Công và có Cuồng nộ vĩnh viễn.' },
    songdu:    { t: 'sp', n: 'Sóng dữ',   c: 1, need: 'foe', txt: 'Lính địch đầu tiên ở làn mất 1 Máu, rồi bị đẩy sang một làn khác còn chỗ.' },
    suonggia:  { t: 'sp', n: 'Sương giá', c: 1, need: 'foe', txt: 'Đóng băng Lính địch đầu tiên ở làn: nó không đánh trong vòng này. Rút 1 lá.' },
    thuytrieu: { t: 'sp', n: 'Thủy triều', c: 1, need: 'own', txt: 'Lính đầu tiên của bạn ở làn được +2 Công, +2 Máu vĩnh viễn và có Thủy.' },
    nhanchim:  { t: 'sp', n: 'Nhấn chìm', c: 1, need: 'foe', txt: 'Lính địch đầu tiên ở làn mất 2 Máu. Ở làn Biển thì bị tiêu diệt ngay.' },
    baybinh:   { t: 'sp', n: 'Bày binh',  c: 1, need: 'global', txt: 'Rút 2 lá.' },
    phake:     { t: 'sp', n: 'Phá kế',    c: 1, need: 'any', txt: 'Hủy mọi Mưu úp của đối thủ ở làn và rút 1 lá.' },
    ligian:    { t: 'sp', n: 'Ly gián',    c: 1, need: 'foe', txt: 'Lính địch đầu tiên ở làn mất 2 Công vĩnh viễn.' },
    amtoan:    { t: 'sp', n: 'Ám toán',   c: 1, need: 'own', txt: 'Lính đầu tiên của bạn ở làn được +1 Công và có Tất sát vĩnh viễn.' },
    trithuong: { t: 'sp', n: 'Trị thương', c: 1, need: 'global', txt: 'Thành của bạn hồi 5 Máu (không quá 20) và rút 1 lá.' },
    luyda:     { t: 'sp', n: 'Lũy đá',    c: 1, need: 'own', txt: 'Lính đầu tiên của bạn ở làn được +3 Máu và +1 Giáp vĩnh viễn.' },
    tiepvien:  { t: 'sp', n: 'Tiếp viện', c: 1, need: 'room', txt: 'Thêm 1 Khiên thủ vào làn (không phải Biển).' },
    tuongkhien:{ t: 'sp', n: 'Tường khiên', c: 1, need: 'global', txt: 'Khiên Thành đầy ngay: đòn kế tiếp vào Thành bị chặn.' }
  };

  // Phân loại Lính. Mọi thẻ Lính đều thuộc "Lính" (quân số); mỗi thẻ có thêm một binh chủng để sau này ra thẻ buff theo từng loại.
  const CLASS_NAMES = { bo: 'Bộ binh', cung: 'Cung thủ', ky: 'Kỵ binh', thuy: 'Thủy binh', khi: 'Khí giới', thu: 'Thú chiến', tuong: 'Tướng', muu: 'Mưu sĩ' };
  const CLASS_OF = {
    danbinh: 'bo', khienthu: 'bo', songdao: 'bo', daotac: 'bo', quydien: 'bo', giapsi: 'bo', camtu: 'bo', thichkhach: 'bo', phuluong: 'bo', vosinh: 'bo', cauliem: 'bo', thietve: 'bo', kiemthanh: 'bo',
    cungthu: 'cung', thantien: 'cung',
    kybinh: 'ky', cungky: 'ky', thietky: 'ky', kytuong: 'ky', phudong: 'ky',
    thuybinh: 'thuy', thuyenchien: 'thuy', linhlan: 'thuy', ngudan: 'thuy', hoathuyen: 'thuy', chienham: 'thuy', thuysu: 'thuy', thuythan: 'thuy',
    nothan: 'khi', dailua: 'khi', hoamu: 'khi', phaoda: 'khi', truongthuong: 'khi', trongtran: 'khi', xechan: 'khi',
    tuongbinh: 'thu', hobao: 'thu', voichien: 'thu', tuongvuong: 'thu',
    douy: 'tuong', photuong: 'tuong', hotuong: 'tuong', daituong: 'tuong', nguyensoai: 'tuong', sonthan: 'tuong',
    sugia: 'muu', quansu: 'muu', giandiep: 'muu', quany: 'muu', thammuu: 'muu',
    cungthulua: 'cung', xathusongtien: 'cung', thanxa: 'cung',
    kybinhnhe: 'ky', khinhky: 'ky', longky: 'ky',
    soichien: 'thu', gaunau: 'thu', hovan: 'thu', tegiac: 'thu', ruagai: 'thu',
    cokhichtuong: 'khi', trongkhichle: 'khi', khoidoc: 'khi', suongmu: 'khi',
    giapgai: 'bo', linhcanhnguc: 'bo', hovethan: 'bo', thienbinh: 'bo', daikiemsi: 'bo', thuthanh: 'bo',
linhtapsu: 'bo', hocon: 'thu', vosiluyen: 'bo', xathuluyen: 'cung', votuongthanhdanh: 'tuong', cocngam: 'khi', thunon: 'thu', trauruong: 'thu', cothuthan: 'khi', casausong: 'thuy', doitruong: 'bo', bayloi: 'thu', lienquan: 'tuong', quantruong: 'tuong', dainguyensoai: 'tuong', thamtu: 'muu', matvu: 'muu', langtrung: 'muu', quanytruong: 'muu',
    phosoai: 'tuong', tranthutuong: 'tuong', hoquoccong: 'tuong', thienbinhvuong: 'tuong',
    langy: 'bo', dukich: 'bo', sontac: 'bo', dahanhgia: 'bo', haclongdao: 'bo', daxoa: 'bo', hophap: 'bo', cumave: 'bo', tusi: 'bo', satthubongdem: 'bo', luoihai: 'bo', kenlenh: 'bo', quanluong: 'bo', doivanluong: 'bo', tuonggo: 'bo', cuthuan: 'bo', cainguc: 'bo', nguctruong: 'bo', thietbi: 'bo', kimcuonghophap: 'bo', mauthu: 'bo', nhidaolang: 'bo', kiemkhach: 'bo',
    nguy: 'muu', thany: 'muu', thuatsikhoi: 'muu', muusi: 'muu', quanco: 'muu', mattham: 'muu', thaykhichtuong: 'muu',
    coida: 'khi', maynemlua: 'khi', baygai: 'khi', tuongda: 'khi', thanhluy: 'khi',
    chinhtaytuong: 'tuong', laotuong: 'tuong', canvebattu: 'tuong', thonglinh: 'tuong', hoquan: 'tuong',
    cuthugai: 'thu',
    cungthuphuc: 'cung', xathu: 'cung'
  };
  for (const k in CARDS) if (CARDS[k].t === 'unit') CARDS[k].cls = CLASS_OF[k] || 'bo';
  const isLinh = k => !!(CARDS[k] && CARDS[k].t === 'unit');
  const classOf = k => (CARDS[k] && CARDS[k].cls) || '';

  // Bộ bài mỗi ván: phần nền cố định + rút ngẫu nhiên từ kho Lính và kho Mưu (mỗi lá một bản) + 4 lá riêng của tướng.
  // Mỗi ván một bộ khác nhau nên phải ứng biến; tỉ lệ Mưu cao để có nhiều cửa lật kèo.
  // Số bản mỗi thẻ trong bộ bài: Lính 1–3 Quân lệnh có 3 bản, 4–6 có 2 bản, từ 7 trở lên 1 bản.
  // Mưu mặc định 1 bản; vài Mưu thông dụng và không mạnh có 2 bản.
  const DUP_TRICKS = ['doibai', 'tiepluong', 'phuckich', 'hochong', 'rutquan', 'nghibinh', 'tangvien', 'phitieu', 'hothan', 'troibuoc', 'phagiap', 'catgan', 'diemhuyet'];
  const copiesOf = k => { const d = CARDS[k]; if (!d) return 1; if (d.t === 'unit') return d.c <= 3 ? 3 : d.c <= 6 ? 2 : 1; return DUP_TRICKS.indexOf(k) >= 0 ? 2 : 1; };
  const expand = (list, f) => { const out = []; for (const k of list) for (let i = f ? f(k) : copiesOf(k); i > 0; i--) out.push(k); return out; };
  const BASIC = expand(['danbinh', 'cungthu', 'khienthu', 'kybinh', 'thuybinh']);
  const UNIT_POOL = ['linhtapsu', 'hocon', 'vosiluyen', 'xathuluyen', 'votuongthanhdanh', 'cocngam', 'thunon', 'trauruong', 'cothuthan', 'casausong', 'doitruong', 'bayloi', 'lienquan', 'quantruong', 'tuongbinh', 'songdao', 'nothan', 'daotac', 'quydien', 'sugia', 'dailua', 'hoamu',
    'quansu', 'giapsi', 'camtu', 'phaoda', 'giandiep', 'truongthuong',
    'phuluong', 'ngudan', 'vosinh', 'cauliem', 'cungky', 'douy', 'hoathuyen', 'photuong', 'thietky', 'thantien', 'hotuong', 'chienham', 'thammuu',
    'cungthulua', 'xathusongtien', 'thanxa', 'kybinhnhe', 'khinhky', 'soichien', 'gaunau', 'hovan', 'tegiac', 'cokhichtuong', 'trongkhichle', 'ruagai', 'giapgai', 'linhcanhnguc', 'hovethan', 'khoidoc', 'suongmu', 'thamtu', 'matvu', 'langtrung', 'quanytruong', 'daikiemsi', 'phosoai', 'thuthanh',
    'langy', 'nguy', 'thany', 'dukich', 'sontac', 'dahanhgia', 'daxoa', 'hophap', 'thuatsikhoi', 'coida', 'maynemlua', 'cumave', 'tusi', 'satthubongdem', 'luoihai', 'laotuong', 'canvebattu', 'thonglinh', 'hoquan', 'kenlenh', 'quanluong', 'doivanluong', 'muusi', 'quanco', 'mattham', 'tuonggo', 'cuthuan', 'baygai', 'tuongda', 'cuthugai', 'thanhluy', 'thaykhichtuong', 'cainguc', 'nguctruong', 'thietbi', 'kimcuonghophap', 'cungthuphuc', 'xathu', 'mauthu', 'nhidaolang', 'kiemkhach'];
  const TRICK_POOL = ['doibai', 'tiepluong', 'haucan', 'dieubinh', 'hoathieu', 'thientru', 'cungco', 'maidao', 'binhhung', 'captoc', 'daylui', 'tongdongvien', 'phuckich', 'hochong', 'rutquan', 'dieuho', 'hoacong', 'phanke', 'nghibinh', 'tangvien',
    'kimthien', 'lygian', 'vayngui', 'didat', 'dacde', 'rutcui', 'khongthanh', 'khonhuc', 'mynhan', 'duongdong', 'thaluong', 'tieulydao', 'tapkich', 'hoanbinh', 'thapdien', 'thanhtrung', 'amtien', 'catgan', 'phevo', 'xuyengiaptien', 'cunho', 'loidinh', 'diemhuyet', 'daipha', 'habe', 'vayham', 'baolua', 'dongtam', 'khichtuong', 'thantoc', 'troibuoc', 'muaten', 'phagiap', 'hothan', 'phitieu', 'nolienchau', 'xathan', 'samset', 'tramthu'];
  // Tướng lớn (7–8) và Át chủ bài (9–11): mỗi ván rút vài lá vào bộ để luôn có bài tẩy đáng dồn Quân lệnh.
  const BIG_POOL = ['longky', 'thienbinh', 'tranthutuong', 'haclongdao', 'chinhtaytuong', 'daituong', 'voichien', 'thietve', 'kytuong', 'thuysu', 'hoatien'];
  const ACE_POOL = ['dainguyensoai', 'hoquoccong', 'thienbinhvuong', 'tuongvuong', 'kiemthanh', 'thienla', 'nguyensoai', 'thuythan', 'sonthan', 'phudong'];
  // Mỗi ván rút ngẫu nhiên các loại thẻ cho tới khi đủ số lá (tính cả bản sao) ở từng kho.
  const UNIT_PICK = 14, TRICK_PICK = 12, BIG_PICK = 2, ACE_PICK = 2;
  const CORE = BASIC.concat(expand(UNIT_POOL), expand(TRICK_POOL), expand(BIG_POOL), expand(ACE_POOL));

  // Bốn Chủ tướng: mỗi người 2 loại thẻ đặc trưng (×2) và 4 Tuyệt kỹ.
  const GENERALS = {
    houy:     { n: 'Hổ Uy',     tag: 'Đánh nhanh, đánh mạnh', col: '#d2492f', sig: ['hobao', 'hobao', 'trongtran', 'trongtran'], sp: ['gamthet', 'phavay', 'hieutrieu', 'cuonghoa'] },
    thuylong: { n: 'Thủy Long', tag: 'Làm chủ mặt nước',     col: '#2f86c9', sig: ['thuyenchien', 'thuyenchien', 'linhlan', 'linhlan'], sp: ['songdu', 'suonggia', 'thuytrieu', 'nhanchim'] },
    muusi:    { n: 'Mưu Sĩ',    tag: 'Bày mưu, đánh úp',     col: '#8a5cc9', sig: ['thichkhach', 'thichkhach', 'lienhoan', 'lienhoan'], sp: ['baybinh', 'phake', 'ligian', 'amtoan'] },
    tranquoc: { n: 'Trấn Quốc', tag: 'Thủ chắc, bền bỉ',     col: '#3a9a63', sig: ['quany', 'quany', 'xechan', 'xechan'], sp: ['trithuong', 'luyda', 'tiepvien', 'tuongkhien'] }
  };
  const GEN_KEYS = Object.keys(GENERALS);
  // Bộ thẻ cũ (một bộ chung cho cả hai bên) để tương thích.
  const DECK_LIST = CORE.slice();

  function rnd(s) {
    s.seed = (s.seed + 0x6D2B79F5) | 0;
    let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(s, a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  const clone = s => JSON.parse(JSON.stringify(s));
  const other = p => 1 - p;
  // Không có s thì trả về toàn bộ kho (dùng cho hướng dẫn, công cụ).
  const take = (s, pool, cards) => { const out = []; for (const k of shuffle(s, pool.slice())) { if (out.length >= cards) break; for (let i = copiesOf(k); i > 0; i--) out.push(k); } return out; };
  const sigOf = g => expand(Array.from(new Set(GENERALS[g].sig)), k => Math.max(2, copiesOf(k)));
  const deckOf = (g, s) => s ? BASIC.concat(take(s, UNIT_POOL, UNIT_PICK), take(s, TRICK_POOL, TRICK_PICK), take(s, BIG_POOL, BIG_PICK), take(s, ACE_POOL, ACE_PICK), sigOf(g))
    : CORE.concat(sigOf(g));
  const isAce = k => !!CARDS[k] && CARDS[k].c >= ACE;
  // Thế yếu: bên đang ít máu Thành hơn đặt Mưu rẻ hơn 1 Quân lệnh (và úp được thêm 1 Mưu, xem trapsMax).
  const behind = (s, p) => s.hp[p] < s.hp[other(p)];
  // Thế yếu còn cho úp thêm 1 Mưu mỗi vòng.
  const trapsMax = (s, p) => TRAPS_MAX + (behind(s, p) ? 1 : 0);
  function costOf(s, p, k) { const d = CARDS[k]; return d.t === 'trick' && behind(s, p) ? Math.max(0, d.c - 1) : d.c; }
  const tr = (k, name) => (CARDS[k] && CARDS[k].tr && CARDS[k].tr[name]) || 0;
  // Lính có được đặt ở làn này không (Biển chỉ nhận Thủy).
  const laneOk = (k, l) => l !== BIEN || !!tr(k, 'thuy');

  function newGame(seed, gens) {
    const s = {
      seed: (seed >>> 0) || 1, uid: 1, round: 1, hp: [START_HP, START_HP], hand: [[], []], deck: [[], []], disc: [[], []],
      lanes: [], traps: [[], []], orders: [0, 0], atk: 0, phase: 1, turn: 0, known: [[], []], winner: null, why: '', log: [],
      gen: [null, null], list: [[], []], sp: [[], []], shield: [0, 0], blocks: [0, 0]
    };
    for (let l = 0; l < LANES; l++) s.lanes.push([[], []]);
    gens = gens || [];
    for (let p = 0; p < 2; p++) {
      const g = GENERALS[gens[p]] ? gens[p] : GEN_KEYS[Math.floor(rnd(s) * GEN_KEYS.length)];
      s.gen[p] = g; s.list[p] = deckOf(g, s);
      // Tay đầu 5 lá, luôn có ít nhất 1 Dân binh để vòng 1 (1 Quân lệnh) có nước đi.
      const deck = shuffle(s, s.list[p].slice());
      if (deck.slice(0, START_HAND).indexOf('danbinh') < 0) { const j = deck.indexOf('danbinh'); deck[j] = deck[0]; deck[0] = 'danbinh'; }
      s.hand[p] = deck.slice(0, START_HAND).map(k => ({ id: s.uid++, k }));
      s.deck[p] = deck.slice(START_HAND).map(k => ({ id: s.uid++, k }));
      s.sp[p] = shuffle(s, GENERALS[g].sp.slice());
      gainSp(s, p);
    }
    startRound(s);
    return s;
  }

  function gainSp(s, p) {
    const k = s.sp[p].shift();
    if (!k) return null;
    const c = { id: s.uid++, k };
    s.hand[p].push(c);
    return c;
  }

  function draw(s, p, n) {
    while (n > 0 && s.hand[p].length < MAX_HAND) {
      if (!s.deck[p].length) {
        if (!s.disc[p].length) return;
        s.deck[p] = shuffle(s, s.disc[p]); s.disc[p] = [];
      }
      s.hand[p].push(s.deck[p].pop()); n--;
    }
  }

  function startRound(s) {
    // Vòng 1 nhận 2 Quân lệnh (thay vì 1) để có nước đi đáng kể ngay từ đầu; từ vòng 2 theo số vòng như cũ.
    const inc = Math.min(Math.max(s.round, 2), INCOME_MAX);
    s.orders = [s.orders[0] + inc, s.orders[1] + inc];
    // Thành hao mòn: từ vòng SIEGE_ROUND, đầu vòng cả hai Thành mất máu tăng dần (không qua Khiên).
    if (s.round >= SIEGE_ROUND) {
      const n = s.round - SIEGE_ROUND + 1;
      s.hp[0] -= n; s.hp[1] -= n;
      s.log.push({ e: 'siege', n });
      if (checkWin(s)) { s.why = 'Thành hao mòn'; return; }
    }
    // Tích lương: Lính còn sống mang thêm Quân lệnh về cho chủ.
    for (let l = 0; l < LANES; l++) for (const side of [0, 1]) for (const u of s.lanes[l][side]) {
      const n = tr(u.k, 'luong');
      if (n) { s.orders[side] += n; s.log.push({ e: 'grain', p: side, n, uid: u.id, lane: l }); }
    }
    s.atk = s.round % 2 === 1 ? 0 : 1;
    s.phase = 1; s.turn = s.atk;
  }

  const used = units => units.reduce((n, u) => n + u.sz, 0);

  function makeUnit(s, k, owner, tok) {
    const d = CARDS[k];
    return { id: s.uid++, k, owner, hp: d.h, a: d.a, sz: d.sz, bonus: 0, tok: tok ? 1 : 0, x: {}, tmp: d.tr && d.tr.vodich ? { inv: 1 } : {}, frz: 0, hid: 0 };
  }
  // Đặc tính của Lính: gốc của thẻ + được ban mãi mãi (x) + tạm thời trong vòng (tmp).
  function has(u, name) { return !!(tr(u.k, name) || (u.x && u.x[name]) || (u.tmp && u.tmp[name])); }
  // Sát thương thường: Lính Vô địch (tmp.inv) không nhận. Tiêu diệt đặt hp = 0 trực tiếp nên không bị chặn.
  function hurt(u, n) { if (n > 0 && !(u.tmp && u.tmp.inv)) u.hp -= n; }
  const armor = u => (u.tmp && u.tmp.nogiap) ? 0 : tr(u.k, 'giap') + ((u.x && u.x.giap) || 0);
  function laneOf(s, u) {
    for (let l = 0; l < LANES; l++) if (s.lanes[l][u.owner].indexOf(u) >= 0) return l;
    for (let l = 0; l < LANES; l++) for (const x of s.lanes[l][u.owner]) if (x.id === u.id) return l;
    return -1;
  }
  function atkOf(s, u, l) {
    if (l === undefined) l = laneOf(s, u);
    let a = u.a + u.bonus;
    if (u.owner === s.atk && !(l >= 0 && s.lanes[l][other(u.owner)].some(x => has(x, 'chongky')))) a += tr(u.k, 'charge');
    if (l === NUI && has(u, 'xa')) a += 1;
    if (l >= 0) {
      const o = other(u.owner);
      for (const x of s.lanes[l][u.owner]) if (x !== u && x.id !== u.id && has(x, 'aura')) a += 1;
      if (CARDS[u.k] && CARDS[u.k].a === 0) for (let m = 0; m < LANES; m++) for (const x of s.lanes[m][u.owner]) if (has(x, 'khichle')) a += 2;
      if (has(u, 'lenlut') && !s.lanes[l][o].length) a += tr(u.k, 'lenlut') || 2;
      // Thống soái: cổ vũ Lính mình ở mọi làn.
      for (let m = 0; m < LANES; m++) for (const x of s.lanes[m][u.owner]) if (x !== u && x.id !== u.id && has(x, 'soai')) a += 1;
      // Tiếp ứng (làn kề, phe mình) và Hỏa mù (làn này và làn kề, phe địch).
      for (let m = l - 1; m <= l + 1; m++) {
        if (m < 0 || m >= LANES) continue;
        if (m !== l) for (const x of s.lanes[m][u.owner]) if (has(x, 'tiepung')) a += 1;
        for (const x of s.lanes[m][o]) if (has(x, 'homu')) a -= 1;
      }
    }
    if (u.tmp && u.tmp.zero) return 0;
    if (u.tmp && u.tmp.dbl) a *= 2;
    return Math.max(0, a);
  }
  // Lính đầu tiên ở làn (bỏ qua Lính đang Ẩn nếu cần nhìn thấy).
  const firstOwn = (s, l, p) => s.lanes[l][p][0] || null;
  const firstFoe = (s, l, p) => s.lanes[l][other(p)].find(u => !u.hid) || null;

  // Mục tiêu hợp lệ của hiệu ứng khi xuất hiện (Uy hiếp: Lính địch đang lộ; Hiệu lệnh: Lính mình ở làn khác).
  function targetsFor(s, p, k, lane) {
    const out = [];
    if (tr(k, 'uyhiep')) { for (let l = 0; l < LANES; l++) for (const u of s.lanes[l][other(p)]) if (!u.hid && u.k) out.push(u); }
    else if (tr(k, 'giamcam')) { for (let l = 0; l < LANES; l++) for (const u of s.lanes[l][other(p)]) if (!u.hid && u.k) out.push(u); }
    else if (tr(k, 'hieulenh')) { for (let l = 0; l < LANES; l++) if (l !== lane) for (const u of s.lanes[l][p]) if (u.k) out.push(u); }
    return out;
  }
  // Khi người chơi không chọn (AI, hoặc chọn sai): Uy hiếp nhắm Lính địch sẽ chết hoặc mạnh nhất; Hiệu lệnh nhắm Lính mình mạnh nhất.
  function autoTarget(s, p, k, list) {
    let best = null, bv = -Infinity;
    for (const u of list) {
      const v = tr(k, 'uyhiep') ? (u.hp <= 1 ? 100 : 0) + atkOf(s, u) * 2 + u.hp : atkOf(s, u) * 2 + u.hp;
      if (v > bv) { bv = v; best = u; }
    }
    return best;
  }
  function onPlay(s, p, u, lane, tgt) {
    const list = targetsFor(s, p, u.k, lane);
    if (!list.length) return;
    const t = list.find(x => x.id === tgt) || autoTarget(s, p, u.k, list);
    const e = { e: 'onplay', p, k: u.k, from: u.id, to: t.id, lane: laneOf(s, t), tk: t.k };
    if (tr(u.k, 'giamcam')) { t.frz = 1; e.good = 0; e.frz = 1; }
    else if (tr(u.k, 'uyhiep')) { t.a = Math.max(0, t.a - 1); t.hp -= 1; e.good = 0; }
    else { t.a += 1; t.hp += 1; e.good = 1; }
    e.dead = t.hp <= 0 ? 1 : 0;
    s.log.push(e);
    sweep(s);
  }

  // Hiệu ứng khi xuất hiện không cần chọn mục tiêu (dải thẻ đắt).
  function onEnter(s, p, u, lane) {
    const d = CARDS[u.k], n = tr(u.k, 'chan');
    if (n) {
      for (let m = lane - (d.area ? 1 : 0); m <= lane + (d.area ? 1 : 0); m++) {
        if (m < 0 || m >= LANES) continue;
        for (const v of s.lanes[m][other(p)]) {
          if (v.hid) continue;
          const dmg = Math.max(0, n - armor(v));
          if (!dmg) continue;
          hurt(v, dmg); s.log.push({ e: 'shot', lane: m, from: u.id, to: v.id, dmg, p, quake: 1 });
        }
      }
      sweep(s);
    }
    const r = tr(u.k, 'rut');
    if (r) { const h0 = s.hand[p].length; draw(s, p, r); s.log.push({ e: 'draw', p, n: s.hand[p].length - h0, uid: u.id }); }
    {
      let da = 0, dh = 0;
      const own = []; for (let m = 0; m < LANES; m++) for (const v of s.lanes[m][p]) if (v !== u && v.k && v.hp > 0) own.push(v);
      if (tr(u.k, 'tapket') || tr(u.k, 'tapketc')) da += own.length;
      if (tr(u.k, 'tapket')) dh += own.length;
      if (tr(u.k, 'daudan')) da += own.filter(v => CARDS[v.k] && CARDS[v.k].cls === 'thu').length;
      if (tr(u.k, 'doanket') || tr(u.k, 'doanketh')) {
        const set = {}; set[d.cls] = 1; for (const v of own) if (CARDS[v.k]) set[CARDS[v.k].cls] = 1;
        const n = Object.keys(set).length;
        if (tr(u.k, 'doanket')) da += n;
        dh += n;
      }
      if (da || dh) { u.a += da; u.hp += dh; s.log.push({ e: 'grow', uid: u.id, a: da, h: dh, lane: lane, p, etb: 1 }); }
    }
    const hc = tr(u.k, 'hoithanh');
    if (hc) { const h0 = s.hp[p]; s.hp[p] = Math.min(START_HP, s.hp[p] + hc); s.log.push({ e: 'mend', p, n: s.hp[p] - h0, uid: u.id }); }
  }

  function spValid(s, p, k, l) {
    const d = CARDS[k];
    switch (d.need) {
      case 'own': return !!firstOwn(s, l, p);
      case 'foe': { const f = firstFoe(s, l, p); return !!f && (k !== 'songdu' || canShove(s, f, l)); }
      case 'foeBien': return l === BIEN && !!firstFoe(s, l, p);
      case 'room': return l !== BIEN && used(s.lanes[l][p]) + 1 <= SLOTS;
      case 'any': return true;
      default: return false;
    }
  }

  function canShove(s, u, from) {
    for (let k = 0; k < LANES; k++) {
      if (k === from || (!laneOk(u.k, k) && !has(u, 'thuy'))) continue;
      if (used(s.lanes[k][u.owner]) + u.sz <= SLOTS) return true;
    }
    return false;
  }

  // Danh sách hành động hợp lệ của bên đang đến lượt.
  // Mưu dùng ngay: Lính địch đang lộ, ở mọi làn, có Công hiện tại thỏa điều kiện của lá.
  function nowTargets(s, p, k) {
    const d = CARDS[k], out = [];
    if (!d || !d.now) return out;
    if (d.now === 'draw') return out;
    if (['inv', 'buff', 'move', 'reinf', 'mass'].indexOf(d.now) >= 0) {
      for (let l = 0; l < LANES; l++) for (const u of s.lanes[l][p]) {
        if (!u.k || u.hp <= 0) continue;
        if (d.now === 'reinf' && !reinfLane(s, p, l)) continue;
        if (d.now === 'move' && !moveDests(s, u, l).length) continue;
        out.push({ u, l });
      }
      return out;
    }
    for (let l = 0; l < LANES; l++) { let first = true; for (const u of s.lanes[l][other(p)]) {
      if (u.hid || !u.k) continue;
      if (d.now === 'wipeLane') { if (!first) continue; first = false; }
      if (d.now === 'push' && !moveDests(s, u, l).length) continue;
      if (d.now === 'le2' || d.now === 'ge5') {
        const a = atkOf(s, u, l);
        if (d.now === 'le2' ? a > 2 : a < 5) continue;
      }
      if (d.now === 'hp3' && u.hp > 3) continue;
      if (d.now === 'hp8' && u.hp < 8) continue;
      out.push({ u, l });
    } }
    return out;
  }
  // Làn nhận Dân binh chi viện: làn của Lính được chọn, nếu đầy thì làn kề bên còn chỗ (không phải Biển). -1 nếu không có.
  function reinfLane(s, p, l) {
    for (const m of [l, l - 1, l + 1]) if (m >= 0 && m < LANES && m !== BIEN && used(s.lanes[m][p]) + 1 <= SLOTS) return m;
    return -1;
  }
  // Các làn mà Lính u (đang ở làn from) có thể được chuyển sang: còn chỗ, đặt được (Biển chỉ nhận Thủy).
  function moveDests(s, u, from) {
    const r = [];
    for (let l = 0; l < LANES; l++) {
      if (l === from) continue;
      if (!laneOk(u.k, l) && !has(u, 'thuy')) continue;
      if (used(s.lanes[l][u.owner]) + u.sz > SLOTS) continue;
      r.push(l);
    }
    return r;
  }
  // Lính mình có thể hy sinh cho Xả thân.
  function sacList(s, p) { const out = []; for (let l = 0; l < LANES; l++) for (const u of s.lanes[l][p]) if (u.k && u.hp > 0) out.push(u); return out; }

  function legal(s) {
    const out = [];
    if (s.winner !== null) return out;
    const p = s.turn, seen = {};
    for (const c of s.hand[p]) {
      const d = CARDS[c.k];
      if (!d || costOf(s, p, c.k) > s.orders[p]) continue;   // lá chưa biết (góc nhìn bị che) thì bỏ qua
      if (d.t === 'unit') {
        if (s.phase === 3) continue;
        for (let l = 0; l < LANES; l++) {
          if (!laneOk(c.k, l) || used(s.lanes[l][p]) + d.sz > SLOTS) continue;
          const key = c.k + ':' + l;
          if (seen[key]) continue; seen[key] = 1;
          out.push({ t: 'unit', id: c.id, k: c.k, lane: l });
        }
      } else if (d.t === 'trick' && d.now) {
        if (s.phase === 1) continue;
        const nt = nowTargets(s, p, c.k);
        if (d.now === 'draw') {
          const key = c.k + ':d';
          if (!seen[key]) { seen[key] = 1; out.push({ t: 'trick', id: c.id, k: c.k, lane: -1 }); }
          continue;
        }
        if (d.now === 'rand' || d.now === 'aoe' || d.now === 'mass' || d.now === 'wipeAll') {
          const key = c.k + ':r';
          if (nt.length && !seen[key]) { seen[key] = 1; out.push({ t: 'trick', id: c.id, k: c.k, lane: -1 }); }
          continue;
        }
        for (const x of nt) {
          if (d.now === 'sac') {
            for (const su of sacList(s, p)) {
              const key = c.k + ':u' + x.u.id + ':' + su.id;
              if (seen[key]) continue; seen[key] = 1;
              out.push({ t: 'trick', id: c.id, k: c.k, lane: x.l, tgt: x.u.id, sac: su.id });
            }
            continue;
          }
          if (d.now === 'move' || d.now === 'push') {
            for (const to of moveDests(s, x.u, x.l)) {
              const key = c.k + ':u' + x.u.id + ':' + to;
              if (seen[key]) continue; seen[key] = 1;
              out.push({ t: 'trick', id: c.id, k: c.k, lane: x.l, tgt: x.u.id, to });
            }
            continue;
          }
          const key = c.k + ':u' + x.u.id;
          if (seen[key]) continue; seen[key] = 1;
          out.push({ t: 'trick', id: c.id, k: c.k, lane: x.l, tgt: x.u.id });
        }
      } else if (d.t === 'trick') {
        if (s.phase === 1 || s.traps[p].length >= trapsMax(s, p)) continue;
        for (let l = 0; l < LANES; l++) {
          const key = c.k + ':' + l;
          if (seen[key]) continue; seen[key] = 1;
          out.push({ t: 'trick', id: c.id, k: c.k, lane: l });
        }
      } else if (d.t === 'sp') {
        if (d.need === 'global') {
          if (c.k === 'tuongkhien' && (s.blocks[p] >= BLOCKS_MAX || s.shield[p] >= SHIELD_FULL - 1)) continue;
          const key = c.k + ':g';
          if (!seen[key]) { seen[key] = 1; out.push({ t: 'sp', id: c.id, k: c.k, lane: -1 }); }
          continue;
        }
        for (let l = 0; l < LANES; l++) {
          if (!spValid(s, p, c.k, l)) continue;
          const key = c.k + ':' + l;
          if (seen[key]) continue; seen[key] = 1;
          out.push({ t: 'sp', id: c.id, k: c.k, lane: l });
        }
      }
    }
    out.push({ t: 'end' });
    return out;
  }

  function isLegal(s, a) {
    if (a.t === 'end') return s.winner === null;
    const c = s.hand[s.turn].find(x => x.id === a.id);
    if (!c) return false;
    return legal(s).some(x => x.t === a.t && x.k === c.k && x.lane === a.lane && (x.tgt == null || x.tgt === a.tgt) && (x.sac == null || x.sac === a.sac) && (x.to == null || x.to === a.to));
  }

  // Áp một hành động. Trả về true nếu hợp lệ. Giai đoạn 3 kết thúc thì tự Khai chiến.
  function apply(s, a) {
    if (s.winner !== null) return false;
    if (!isLegal(s, a)) return false;
    const p = s.turn;
    if (a.t === 'end') {
      if (s.phase === 1) { s.phase = 2; s.turn = other(s.atk); }
      else if (s.phase === 2) { s.phase = 3; s.turn = s.atk; }
      else resolve(s);
      return true;
    }
    const i = s.hand[p].findIndex(c => c.id === a.id);
    const card = s.hand[p][i], d = CARDS[card.k];
    s.orders[p] -= costOf(s, p, card.k);
    s.hand[p].splice(i, 1);
    s.known[other(p)] = s.known[other(p)].filter(x => x !== card.id);
    if (a.t === 'unit') {
      const u = makeUnit(s, card.k, p, false); u.card = card;
      if (tr(card.k, 'an')) u.hid = 1;
      s.lanes[a.lane][p].push(u);
      s.log.push({ e: 'unit', p, k: u.hid ? null : card.k, lane: a.lane, uid: u.id, hid: u.hid });
      onPlay(s, p, u, a.lane, a.tgt);
      onEnter(s, p, u, a.lane);
      if (tr(card.k, 'kemuu') && s.hand[p].length < MAX_HAND) {
        // Lá rút kế tiếp nằm cuối chồng: lấy lá Mưu gần đỉnh nhất.
        for (let j = s.deck[p].length - 1; j >= 0; j--) if (CARDS[s.deck[p][j].k] && CARDS[s.deck[p][j].k].t === 'trick') {
          const c = s.deck[p].splice(j, 1)[0]; s.hand[p].push(c); s.log.push({ e: 'tutor', p, id: c.id }); break;
        }
      }
    } else if (a.t === 'trick' && d.now) {
      const nt = nowTargets(s, p, card.k);
      const glob = d.now === 'aoe' || d.now === 'mass' || d.now === 'wipeAll';
      const f = d.now === 'draw' ? null : d.now === 'rand' ? nt[Math.floor(rnd(s) * nt.length)] : glob ? nt[0] : nt.find(x => x.u.id === a.tgt);
      const e = { e: 'now', p, k: card.k, lane: f ? f.l : -1, uid: f ? f.u.id : 0, tk: f ? f.u.k : null, kind: d.now };
      s.log.push(e);
      if (d.now === 'draw') {
        const h0 = s.hand[p].length; draw(s, p, d.dn); e.n = s.hand[p].length - h0;
        if (d.foe) { const g0 = s.hand[other(p)].length; draw(s, other(p), d.foe); e.fn = s.hand[other(p)].length - g0; }
      }
      else if (d.now === 'mass') { e.uids = []; for (let l = 0; l < LANES; l++) for (const u of s.lanes[l][p]) if (u.k && u.hp > 0) { u.a += 1; u.hp += 1; e.uids.push(u.id); } }
      else if (d.now === 'buff') { f.u.a += d.ba; f.u.hp += d.bh; e.ba = d.ba; e.bh = d.bh; }
      else if (d.now === 'reinf') {
        e.uids = [];
        e.lanes = [];
        for (let i = 0; i < 2; i++) { const m = reinfLane(s, p, f.l); if (m < 0) break; const u = makeUnit(s, 'danbinh', p, true); s.lanes[m][p].push(u); e.uids.push(u.id); e.lanes.push(m); }
      }
      else if (d.now === 'move' || d.now === 'push') {
        const arr = s.lanes[f.l][f.u.owner]; arr.splice(arr.indexOf(f.u), 1); s.lanes[a.to][f.u.owner].push(f.u);
        e.from = f.l; e.to = a.to; draw(s, p, 1);
      }
      else if (d.now === 'wipeLane') { e.uids = []; for (const u of s.lanes[f.l][other(p)]) if (!u.hid && u.k) { u.hp = 0; e.uids.push(u.id); } }
      else if (d.now === 'wipeAll') { e.uids = []; for (let l = 0; l < LANES; l++) for (const u of s.lanes[l][other(p)]) if (!u.hid && u.k) { u.hp = 0; e.uids.push(u.id); } }
      else if (d.now === 'inv') { f.u.tmp.inv = 1; }
      else if (d.now === 'aoe') { e.uids = []; e.dmg = d.dmg; for (const x of nt) { hurt(x.u, Math.max(0, d.dmg - armor(x.u))); e.uids.push(x.u.id); } }
      else if (d.now === 'frz') { f.u.frz = 1; }
      else if (d.now === 'cut') { f.u.a = Math.max(0, f.u.a - 2); }
      else if (d.now === 'zero') { f.u.tmp.zero = 1; draw(s, p, 1); }
      else if (d.now === 'pierce') { e.dmg = d.dmg; hurt(f.u, d.dmg); }
      else if (d.now === 'debuff') { f.u.a = Math.max(0, f.u.a - 3); f.u.hp -= 3; }
      else if (d.now === 'siege') { f.u.frz = 1; f.u.tmp.nogiap = 1; }
      else if (d.now === 'strip') { f.u.tmp.nogiap = 1; }
      else if (d.now === 'dmg' || d.now === 'sac') {
        if (d.now === 'sac') {
          const su = sacList(s, p).find(x => x.id === a.sac);
          if (su) { su.hp = 0; su.sacd = 1; e.sac = su.id; e.sacTk = su.k; }
        }
        e.dmg = Math.max(0, d.dmg - armor(f.u)); hurt(f.u, e.dmg);
      } else f.u.hp = 0;
      sweep(s);
      s.disc[p].push(card);
    } else if (a.t === 'trick') {
      s.traps[p].push({ id: card.id, k: card.k, lane: a.lane });
      s.log.push({ e: 'trick', p, lane: a.lane });
    } else {
      resolveSp(s, p, card.k, a.lane);
      s.disc[p].push(card);
    }
    return true;
  }

  // Dời Lính sang làn khác còn chỗ và đặt được (Biển chỉ nhận Thủy). Trả về làn mới hoặc -1.
  function shove(s, u, from) {
    const order = [];
    for (let k = 1; k < LANES; k++) { if (from + k < LANES) order.push(from + k); if (from - k >= 0) order.push(from - k); }
    for (const k of order) {
      if (!laneOk(u.k, k) && !has(u, 'thuy')) continue;
      if (used(s.lanes[k][u.owner]) + u.sz > SLOTS) continue;
      const arr = s.lanes[from][u.owner]; arr.splice(arr.indexOf(u), 1);
      s.lanes[k][u.owner].push(u);
      return k;
    }
    return -1;
  }

  function resolveSp(s, p, k, l) {
    const o = other(p), e = { e: 'sp', p, k, lane: l };
    const mine = l >= 0 ? firstOwn(s, l, p) : null, foe = l >= 0 ? firstFoe(s, l, p) : null;
    switch (k) {
      case 'gamthet': if (mine) { mine.bonus += 3; mine.tmp.fs = 1; e.uid = mine.id; } break;
      case 'phavay': if (foe) { hurt(foe, Math.max(0, 3 - armor(foe))); e.uid = foe.id; e.dmg = Math.max(0, 3 - armor(foe)); } break;
      case 'hieutrieu': if (used(s.lanes[l][p]) + 1 <= SLOTS) { const u = makeUnit(s, 'danbinh', p, true); s.lanes[l][p].push(u); e.uid = u.id; draw(s, p, 1); } break;
      case 'cuonghoa': if (mine) { mine.a += 2; mine.x.cuong = 1; e.uid = mine.id; } break;
      case 'songdu': if (foe) { e.uid = foe.id; e.dmg = Math.max(0, 1 - armor(foe)); hurt(foe, e.dmg); e.to = shove(s, foe, l); } break;
      case 'suonggia': if (foe) { foe.frz = 1; e.uid = foe.id; } draw(s, p, 1); break;
      case 'thuytrieu': if (mine) { mine.a += 2; mine.hp += 2; mine.x.thuy = 1; e.uid = mine.id; } break;
      case 'nhanchim': if (foe) { e.dmg = l === BIEN ? foe.hp : Math.min(foe.hp, 2); hurt(foe, l === BIEN ? foe.hp : 2); e.uid = foe.id; e.sink = l === BIEN ? 1 : 0; } break;
      case 'baybinh': draw(s, p, 2); break;
      case 'phake': {
        const gone = s.traps[o].filter(t => t.lane === l);
        s.traps[o] = s.traps[o].filter(t => t.lane !== l);
        for (const t of gone) s.disc[o].push({ id: t.id, k: t.k });
        e.n = gone.length; draw(s, p, 1); break;
      }
      case 'ligian': if (foe) { foe.a = Math.max(0, foe.a - 2); e.uid = foe.id; } break;
      case 'amtoan': if (mine) { mine.a += 1; mine.x.tatsat = 1; e.uid = mine.id; } break;
      case 'trithuong': s.hp[p] = Math.min(START_HP, s.hp[p] + 5); draw(s, p, 1); break;
      case 'luyda': if (mine) { mine.hp += 3; mine.x.giap = (mine.x.giap || 0) + 1; e.uid = mine.id; } break;
      case 'tiepvien': if (used(s.lanes[l][p]) + 1 <= SLOTS) { const u = makeUnit(s, 'khienthu', p, true); s.lanes[l][p].push(u); e.uid = u.id; } break;
      case 'tuongkhien': if (s.blocks[p] < BLOCKS_MAX) s.shield[p] = SHIELD_FULL - 1; break;
      default: break;
    }
    s.log.push(e);
    sweep(s);
    checkWin(s);
  }

  function dead(s, u) {
    if (u.tok) return;
    const c = u.card || { id: u.id, k: u.k };
    s.disc[u.orig != null ? u.orig : u.owner].push({ id: c.id, k: c.k });
  }

  function resolveTrick(s, t, p) {
    const e = { e: 'flip', p, k: t.k, lane: t.lane, note: '' };
    const l = t.lane, o = other(p), mine = s.lanes[l][p], theirs = s.lanes[l][o];
    switch (t.k) {
      case 'dongtam': for (const u of mine) { u.a += 1; u.hp += 1; } e.n = mine.length; break;
      case 'khichtuong': if (mine[0]) { mine[0].tmp.dbl = 1; e.uid = mine[0].id; } break;
      case 'thantoc': if (mine[0]) { mine[0].bonus += 2; mine[0].tmp.fs = 1; e.uid = mine[0].id; } break;
      case 'phuckich': if (mine[0]) { mine[0].bonus += 3; e.uid = mine[0].id; } break;
      case 'hochong': if (theirs[0]) { hurt(theirs[0], 2); e.uid = theirs[0].id; } break;
      case 'rutquan':
        if (mine[0]) {
          const u = mine.shift(); e.uid = u.id;
          if (u.orig != null) dead(s, u);
          else if (!u.tok) { s.hand[p].push(u.card || { id: u.id, k: u.k }); }
        } break;
      case 'dieuho':
        if (theirs[0]) { const u = theirs[0]; e.uid = u.id; e.to = shove(s, u, l); }
        break;
      case 'hoacong':
        for (const side of [0, 1]) for (const u of s.lanes[l][side]) hurt(u, 2);
        break;
      case 'tangvien':
        if (l !== BIEN && used(mine) + 1 <= SLOTS) { const u = makeUnit(s, 'danbinh', p, true); mine.push(u); e.uid = u.id; }
        break;
      case 'lienhoan': draw(s, p, 2); break;
      case 'kimthien': if (mine[0]) { mine[0].tmp.kim = 1; e.uid = mine[0].id; } break;
      case 'lygian': if (theirs[0]) { theirs[0].tmp.turn = 1; e.uid = theirs[0].id; } break;
      case 'vayngui': for (const m of [l - 1, l + 1]) if (m >= 0 && m < LANES) for (const u of s.lanes[m][p]) u.bonus += 2; break;
      case 'didat':
        for (const u of mine) { u.hp += 2; }
        for (const u of theirs) u.bonus -= 1;
        break;
      case 'dacde': e.n = Math.min(2, s.orders[o]); s.orders[o] -= e.n; s.orders[p] += e.n; break;
      case 'rutcui': for (const u of theirs) u.bonus -= 2; break;
      case 'khongthanh': if (!mine.length) for (const u of theirs) u.frz = 1; else e.fail = 1; break;
      case 'khonhuc': e.self = Math.min(2, s.hp[p] - 1); s.hp[p] -= e.self; draw(s, p, 2); s.orders[p] += 2; break;
      case 'mynhan': {
        const i = theirs.findIndex(x => CARDS[x.k].a <= 2);
        const u = theirs[i];
        if (u && used(mine) + u.sz <= SLOTS) {
          theirs.splice(i, 1);
          // Lá gốc vẫn thuộc bộ bài chủ cũ: Lính chết hay bị rút về thì lá trở lại mộ chủ cũ.
          if (!u.tok && u.orig == null) u.orig = o;
          u.owner = p; u.frz = 1; mine.push(u); e.uid = u.id;
        } else e.fail = 1;
        break;
      }
      case 'duongdong': {
        const u = mine[0];
        if (u) {
          let best = -1, bv = Infinity;
          for (let k = 0; k < LANES; k++) {
            if (k === l || (!laneOk(u.k, k) && !has(u, 'thuy')) || used(s.lanes[k][p]) + u.sz > SLOTS) continue;
            const v = s.lanes[k][o].length * 10 + Math.abs(k - l);
            if (v < bv) { bv = v; best = k; }
          }
          if (best >= 0) { mine.shift(); s.lanes[best][p].push(u); u.bonus += 1; e.uid = u.id; e.to = best; } else e.fail = 1;
        }
        break;
      }
      case 'thaluong': if (theirs[0]) { const u = theirs[0], a0 = u.a; u.a = u.hp; u.hp = a0; e.uid = u.id; } break;
      case 'tieulydao': if (mine[0]) { mine[0].tmp.tatsat = 1; e.uid = mine[0].id; } break;
      case 'tapkich':
        if (!theirs.length) {
          s.log.push(e); e.logged = 1;
          s.hp[o] -= 3; s.log.push({ e: 'castle', lane: l, from: 0, dmg: 3, p, target: o, sh: s.shield[o] });
          checkWin(s);
        } else e.fail = 1;
        break;
      case 'hoanbinh': if (theirs[0]) { theirs[0].frz = 1; e.uid = theirs[0].id; } break;
      case 'thapdien': for (let m = l - 1; m <= l + 1; m++) if (m >= 0 && m < LANES) for (const u of s.lanes[m][p]) u.bonus += 2; break;
      case 'hoatien':
        for (let m = l - 1; m <= l + 1; m++) if (m >= 0 && m < LANES) for (const u of s.lanes[m][o]) hurt(u, Math.max(0, 3 - armor(u)));
        break;
      case 'thienla':
        for (let m = l - 1; m <= l + 1; m++) if (m >= 0 && m < LANES) for (const u of s.lanes[m][o]) { u.frz = 1; hurt(u, Math.max(0, 2 - armor(u))); }
        draw(s, p, 2); break;
      default: break;
    }
    if (!e.logged) s.log.push(e);
    delete e.logged;
    sweep(s);
    // Ảnh chụp chiến trường sau Mưu để giao diện vẽ lại đúng (Lính đổi phe, đổi làn, đổi chỉ số).
    if (!s.noSnap) e.snap = JSON.parse(JSON.stringify(s.lanes));
  }

  // Dọn Lính hết máu, giữ nguyên thứ tự, ghi vào mộ.
  function sweep(s) {
    for (let l = 0; l < LANES; l++) for (const side of [0, 1]) {
      const keep = [];
      for (const u of s.lanes[l][side]) { if (u.hp > 0 || saved(s, u, l)) keep.push(u); else { dead(s, u); s.log.push({ e: 'die', uid: u.id, k: u.k, lane: l, p: side }); } }
      s.lanes[l][side] = keep;
    }
  }
  // Kim thiền thoát xác: Lính được bảo vệ còn 1 máu thay vì gục.
  // Bất khuất: lần đầu bị hạ trong ván thì còn 1 máu.
  function saved(s, u, l) {
    if (u.sacd) return false;
    const kim = !!(u.tmp && u.tmp.kim), bat = !kim && has(u, 'bat') && !u.batd;
    if (!kim && !bat) return false;
    if (bat) u.batd = 1;
    u.hp = 1; s.log.push({ e: 'save', uid: u.id, lane: l, p: u.owner, bat: bat ? 1 : 0 });
    return true;
  }

  function checkWin(s) {
    const h0 = s.hp[0], h1 = s.hp[1];
    if (h0 <= 0 || h1 <= 0) { s.winner = h0 > h1 ? 0 : h1 > h0 ? 1 : other(s.atk); s.why = 'Thành sụp'; return true; }
    return false;
  }

  // Một đòn vào Thành: nạp Khiên; đòn làm Khiên đủ nấc thì bị chặn và chủ Thành nhận 1 Tuyệt kỹ.
  function castleHit(s, target, dmg, u, l) {
    if (guarded(s, target)) dmg -= 1;
    if (dmg <= 0 || s.winner !== null) return;
    if (!has(u, 'tia') && s.blocks[target] < BLOCKS_MAX) {
      s.shield[target]++;
      if (s.shield[target] >= SHIELD_FULL) {
        s.shield[target] = 0; s.blocks[target]++;
        const c = gainSp(s, target);
        s.log.push({ e: 'block', lane: l, from: u.id, dmg, target, sp: c ? c.k : null, spid: c ? c.id : 0 });
        return;
      }
    }
    // Trừ máu Thành ngay: Thành về 0 là ván kết thúc tức thì, các đòn và làn sau không diễn ra nữa.
    s.hp[target] -= dmg;
    s.log.push({ e: 'castle', lane: l, from: u.id, dmg, p: u.owner, target, sh: s.shield[target] });
    checkWin(s);
  }

  // Trấn thủ: chủ Thành có Lính Trấn thủ đang đứng trên sân.
  function guarded(s, p) {
    for (let l = 0; l < LANES; l++) for (const x of s.lanes[l][p]) if (x.hp > 0 && has(x, 'tranthu')) return true;
    return false;
  }

  function hitUnit(s, u, foe, dmg, l) {
    const d = Math.max(0, dmg - armor(foe));
    const was = foe.hp;
    if (d > 0 && has(u, 'tatsat')) foe.hp = 0; else hurt(foe, d);
    if (was > 0) s.log.push({ e: 'hit', lane: l, from: u.id, to: foe.id, dmg: was - Math.max(0, foe.hp), p: u.owner, deadly: d > 0 && has(u, 'tatsat') ? 1 : 0 });
    if (foe.hp <= 0) saved(s, foe, l);
    // Đòn phụ vào Thành theo cùng luật với đòn thẳng: bên phòng thủ chỉ gây nửa Công.
    const cdmg = u.owner === s.atk ? dmg : Math.floor(dmg / 2);
    if (has(foe, 'phanve') && u.hp > 0) { const r = Math.max(0, 1 - armor(u)); if (r) { hurt(u, r); s.log.push({ e: 'thorn', from: foe.id, to: u.id, dmg: r, lane: l, p: foe.owner }); } }
    if (has(u, 'xuyen')) castleHit(s, other(u.owner), cdmg, u, l);
    if (has(u, 'cuong') && was > 0 && foe.hp <= 0) castleHit(s, other(u.owner), cdmg, u, l);
  }

  function resolveLane(s, l) {
    // Bắn trước: đầu giao chiến, Lính có "ban" bắn vào Lính đối diện.
    for (const side of [0, 1]) for (const u of s.lanes[l][side]) {
      const n = tr(u.k, 'ban');
      if (!n || u.frz || u.hp <= 0 || (u.tmp && u.tmp.turn)) continue;
      const foe = foeAt(s.lanes[l][other(side)], slotOf(s.lanes[l][side], u), u.sz);
      if (!foe || foe.hp <= 0) continue;
      const d = Math.max(0, n - armor(foe));
      hurt(foe, d);
      s.log.push({ e: 'shot', lane: l, from: u.id, to: foe.id, dmg: d, p: side });
    }
    sweepLane(s, l);
    // Phản đòn: Lính đã vào giao chiến luôn ra đủ một đòn của mình, kể cả khi bị Đánh trước hạ gục.
    // (Phát Bắn trước ở trên là trước giao chiến nên Lính bị bắn hạ không phản đòn.)
    const fought = new Set();
    const events = [];
    for (const side of [0, 1]) {
      for (const u of s.lanes[l][side]) {
        if (u.frz) { s.log.push({ e: 'frozen', uid: u.id, lane: l }); continue; }
        const dmg = atkOf(s, u, l);
        if (dmg <= 0) continue;
        if (u.tmp && u.tmp.turn) { events.push({ u, foe: null, side, dmg, turned: 1 }); continue; }
        const vs = () => dmg;
        const all = s.lanes[l][other(side)];
        if (has(u, 'quet') && all.length) { for (const f of all) events.push({ u, foe: f, side, dmg: vs(f), sweep: 1 }); continue; }
        const foe = foeAt(all, slotOf(s.lanes[l][side], u), u.sz);
        events.push({ u, foe, side, dmg: vs(foe) });
      }
    }
    // Mỗi đợt ra đòn đồng thời: ai còn sống lúc đầu đợt thì được đánh; Lính đối diện đã gục trước đợt thì đòn đi thẳng vào Thành.
    const wave = (list, retaliate) => {
      const live = list.filter(ev => ev.u.hp > 0 || (retaliate && fought.has(ev.u)));
      const foeUp = new Map(live.map(ev => [ev, !!(ev.foe && (ev.foe.hp > 0 || (retaliate && fought.has(ev.foe))))]));
      for (const ev of live) {
        if (s.winner !== null) return;
        if (ev.turned) {
          // Ly gián: tự đánh Thành mình, không tính vào Khiên (không được thưởng Tuyệt kỹ).
          s.hp[ev.side] -= ev.dmg;
          s.log.push({ e: 'castle', lane: l, from: ev.u.id, dmg: ev.dmg, p: ev.side, target: ev.side, sh: s.shield[ev.side] });
          checkWin(s);
        }
        else if (foeUp.get(ev)) hitUnit(s, ev.u, ev.foe, ev.dmg, l);
        else if (ev.sweep) continue;   // Quét ngang: đòn nhắm Lính đã gục thì bỏ, không dồn vào Thành
        else castleHit(s, other(ev.side), ev.side === s.atk ? ev.dmg : Math.floor(ev.dmg / 2), ev.u, l);
      }
    };
    // Mục tiêu đã chọn từ đầu; Đánh trước ra đòn riêng, kẻ bị nó hạ vẫn đánh trả ở đợt sau.
    for (const side of [0, 1]) for (const u of s.lanes[l][side]) if (u.hp > 0) fought.add(u);
    wave(events.filter(ev => has(ev.u, 'fs')));
    wave(events.filter(ev => !has(ev.u, 'fs')), true);
    // Song kích: đòn thứ hai.
    wave(events.filter(ev => has(ev.u, 'song')));
    sweepLane(s, l);
  }
  function slotOf(arr, u) { let slot = 0; for (const x of arr) { if (x === u) return slot; slot += x.sz; } return 0; }
  function foeAt(arr, slot, sz) {
    let pos = 0;
    for (const x of arr) {
      const a = pos, b = pos + x.sz - 1;
      if ((slot >= a && slot <= b) || (sz === 2 && slot + 1 >= a && slot + 1 <= b)) return x;
      pos += x.sz;
    }
    return null;
  }
  function sweepLane(s, l) {
    for (const side of [0, 1]) {
      const keep = [];
      for (const u of s.lanes[l][side]) { if (u.hp > 0 || saved(s, u, l)) keep.push(u); else { dead(s, u); s.log.push({ e: 'die', uid: u.id, k: u.k, lane: l, p: side }); } }
      s.lanes[l][side] = keep;
    }
  }

  function resolve(s) {
    s.log.push({ e: 'war', round: s.round });
    const a = s.atk, d = other(a);
    // 0. Lính Ẩn lộ diện; Quân y hồi máu cho Lính cùng làn.
    for (let l = 0; l < LANES; l++) for (const side of [d, a]) for (const u of s.lanes[l][side]) {
      if (u.hid) { u.hid = 0; if (has(u, 'phamuu')) u.spy = 1; s.log.push({ e: 'reveal', uid: u.id, k: u.k, lane: l, p: side, a: atkOf(s, u, l), hp: u.hp }); }
    }
    for (let l = 0; l < LANES; l++) for (const side of [d, a]) for (const u of s.lanes[l][side]) {
      if (!has(u, 'heal')) continue;
      for (const v of s.lanes[l][side]) {
        v.hp += 1; s.log.push({ e: 'heal', uid: v.id, n: 1, lane: l, p: side });
      }
    }
    const order = [d, a];
    const cancelled = {};
    // Gián điệp vừa lộ diện: hủy 1 Mưu úp của đối thủ ở cùng làn.
    for (let l = 0; l < LANES; l++) for (const side of [d, a]) for (const u of s.lanes[l][side]) {
      if (!u.spy) continue;
      delete u.spy;
      const t = s.traps[other(side)].find(x => x.lane === l && !cancelled[x.id]);
      if (t) { cancelled[t.id] = 1; s.log.push({ e: 'cancel', p: other(side), k: t.k, lane: l, by: u.id }); }
    }
    // 1. Phản kế: mỗi lá hủy Mưu sớm nhất còn lại của đối thủ (không tính Phản kế).
    for (const p of order) {
      for (const t of s.traps[p]) {
        if (t.k !== 'phanke' || cancelled[t.id]) continue;
        const target = s.traps[other(p)].find(x => x.k !== 'phanke' && !cancelled[x.id]);
        s.log.push({ e: 'flip', p, k: 'phanke', lane: t.lane, cancels: target ? target.id : 0 });
        if (target) { cancelled[target.id] = 1; s.log.push({ e: 'cancel', p: other(p), k: target.k, lane: target.lane }); }
      }
    }
    // 2. Các Mưu còn lại: bên phòng thủ lật trước.
    for (const p of order) for (const t of s.traps[p]) {
      if (t.k === 'phanke' || cancelled[t.id]) continue;
      if (s.winner === null) resolveTrick(s, t, p);
    }
    // 2b. Máy bắn đá: ném sang hai làn kề bên.
    for (let l = 0; l < LANES && s.winner === null; l++) for (const side of [d, a]) for (const u of s.lanes[l][side]) {
      if (!has(u, 'phao') || u.frz || (u.tmp && u.tmp.turn)) continue;
      for (const m of [l - 1, l + 1]) if (m >= 0 && m < LANES) for (const v of s.lanes[m][other(side)]) {
        const dmg = Math.max(0, 1 - armor(v));
        if (!dmg) continue;
        hurt(v, dmg); s.log.push({ e: 'shot', lane: m, from: u.id, to: v.id, dmg, p: side, lob: 1 });
      }
    }
    sweep(s);
    // 3. Giao chiến từng làn, trái sang phải.
    for (let l = 0; l < LANES && s.winner === null; l++) { s.log.push({ e: 'lane', lane: l }); resolveLane(s, l); }
    // 4. Dọn bàn.
    for (const p of [0, 1]) { for (const t of s.traps[p]) s.disc[p].push({ id: t.id, k: t.k }); s.traps[p] = []; }
    for (let l = 0; l < LANES; l++) for (const side of [0, 1]) for (const u of s.lanes[l][side]) { u.bonus = 0; u.tmp = {}; u.frz = 0; }
    // Tăng tiến, Sinh sôi: Lính còn sống sau Khai chiến lớn thêm.
    for (let l = 0; l < LANES; l++) for (const side of [0, 1]) for (const u of s.lanes[l][side]) {
      const ga = has(u, 'tangtien') ? 1 : 0, gh = has(u, 'sinhsoi') ? 2 : 0;
      if ((ga || gh) && u.hp > 0) { u.a += ga; u.hp += gh; s.log.push({ e: 'grow', uid: u.id, a: ga, h: gh, lane: l, p: side }); }
    }
    if (s.winner !== null || checkWin(s)) return;
    s.round++;
    draw(s, 0, DRAW); draw(s, 1, DRAW);
    startRound(s);
  }

  // Góc nhìn của một bên: giấu tay bài, Mưu úp, Lính Ẩn và thứ tự Tuyệt kỹ của đối thủ.
  function viewFor(s, p) {
    const v = clone(s), o = other(p);
    v.hand[o] = v.hand[o].map(c => s.known[p].indexOf(c.id) >= 0 ? c : { id: c.id, k: null });
    v.deck[o] = v.deck[o].map(c => ({ id: c.id, k: null }));
    v.deck[p] = v.deck[p].map(c => ({ id: c.id, k: null }));
    v.traps[o] = v.traps[o].map(t => ({ id: t.id, k: null, lane: -1 }));
    v.sp[o] = v.sp[o].map(() => null);
    v.sp[p] = v.sp[p].map(() => null);
    for (let l = 0; l < LANES; l++) v.lanes[l][o] = v.lanes[l][o].map(u => u.hid ? { id: u.id, k: null, owner: o, hp: 1, a: 0, sz: 1, bonus: 0, tok: 0, x: {}, tmp: {}, frz: 0, hid: 1 } : u);
    v.known[o] = [];
    v.log = [];
    v.list[o] = deckOf(s.gen[o]);   // không lộ bộ bài ngẫu nhiên của đối thủ
    v.noSnap = 1;
    v.seed = (s.seed ^ 0x5bd1e995) | 0;   // không để bản nháp của AI đoán trước lá sẽ rút
    return v;
  }

  const api = {
    LANES, SLOTS, MAX_HAND, INCOME_MAX, SIEGE_ROUND, START_HP, SHIELD_FULL, BLOCKS_MAX, NUI, BIEN, LANE_NAMES, CARDS, TRAITS, CLASS_NAMES, isLinh, classOf, GENERALS, GEN_KEYS, CORE, DECK_LIST,
    newGame, legal, apply, clone, viewFor, rnd, shuffle, used, atkOf, resolve, other, laneOk, has, armor, deckOf, spValid, laneOf, targetsFor, nowTargets, costOf, trapsMax, BASIC, UNIT_POOL, TRICK_POOL,
    BIG_POOL, ACE_POOL, BIG, ACE, isAce
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VDT = api;
})(typeof window !== 'undefined' ? window : globalThis);
