/* Khách quen: khách kể chuyện, ly nước là câu trả lời. Dữ liệu + luật, không đụng giao diện.
   Nạp sau phache-core.js. Chạy được trong Node (require) để kiểm tự động.
   Mỗi lần ghé: xin(L) = đúng ly họ xin (3 sao ngay), can(L) = đúng ly họ cần (câu chuyện sang trang).
   Kết quả: 'hieu' (đúng ly cần), 'xin' (chỉ đúng ly xin), 'lech' (không trúng cả hai). */
(function (root) {
'use strict';
var PC = typeof module !== 'undefined' && module.exports ? require('./phache-core.js') : root.PC;

// Đọc ly theo tính chất
function doc(ids) {
  var L = { ids: ids };
  L.co = function () { for (var k = 0; k < arguments.length; k++) if (ids.indexOf(arguments[k]) >= 0) return true; return false; };
  L.tag = function () { var t = arguments; return ids.some(function (i) { return PC.BY[i] && PC.BY[i].tags.some(function (x) { return [].indexOf.call(t, x) >= 0; }); }); };
  L.nuoc = ids.some(function (i) { return PC.BY[i] && PC.BY[i].kind === 'liquid'; });
  L.da = L.co('da');
  L.nong = !L.da && !L.tag('fizzy');
  L.tinh = L.tag('caffeine');
  L.ngot = L.tag('sweet');
  L.dai = ids.some(function (i) { return PC.BY[i] && PC.BY[i].kind === 'bottom'; });
  var c = PC.findRecipe(ids) ? null : PC.clash(ids);
  L.kinh = !L.nuoc || !!(c && c.level >= 3); // không uống nổi thì không tính là hiểu ý
  return L;
}

var KHACH = [
  { id: 'na', ten: 'Bé Na', cust: 4, bat: 0, lan: [
    { luc: 'toi', mua: 1, cach: 2,
      noi: ['Con chờ mẹ tan ca. Mưa ướt hết tóc rồi.', 'Con đủ tiền mua một ly nước đá thôi ạ.'],
      xin: function (L) { return L.da; },
      can: function (L) { return L.nong && !L.tinh && L.tag('milk', 'soy', 'sweet', 'chocolate'); },
      hieu: ['Ơ, con đâu có xin ly nóng…', 'Ấm ghê. Con ôm bằng hai tay luôn nè.'],
      dxin: 'Dạ mát. Con uống nhanh rồi ra ngóng mẹ.', lech: 'Dạ… con cảm ơn.',
      so: { hieu: 'Tối mưa, Na ôm ly ấm bằng hai tay chờ mẹ.', xin: 'Tối mưa, Na uống ly nước đá rồi co ro dưới hiên.', lech: 'Tối mưa, Na để dành nửa ly, chạy ra đón mẹ.' } },
    { luc: 'trua', cach: 2,
      nho: { hieu: 'Hôm nọ con hết lạnh luôn á!', xin: 'Hôm nọ về con hắt hơi quá trời.' },
      noi: ['Con mới rụng răng cửa nè. Nhai cái gì cũng ê.', 'Cho con thật nhiều trân châu nha!'],
      xin: function (L) { return L.co('tran_chau'); },
      can: function (L) { return L.da && !L.dai && !L.tag('acid', 'spicy', 'fizzy'); },
      hieu: ['Ủa, trân châu của con đâu?', 'Mà mát chỗ răng quá, hết ê luôn!'],
      dxin: 'Ngon! Ui da… con nhai bên này vậy.', lech: 'Con ngậm hoài mà vẫn ê ạ.',
      so: { hieu: 'Na rụng răng cửa, uống ly mát rồi cười toe.', xin: 'Na rụng răng cửa mà vẫn ráng nhai hết trân châu.', lech: 'Na rụng răng cửa, che miệng suốt buổi.' } },
    { luc: 'chieu', cach: 1,
      noi: ['Con tập chạy cả chiều, mai thi rồi. Hồi nãy uống sữa bị xóc bụng.', 'Cho con cola cho khoẻ đi!'],
      xin: function (L) { return L.co('cola', 'sting'); },
      can: function (L) { return L.da && !L.tag('fizzy', 'dairy', 'milk', 'soy', 'creamy', 'cream', 'caffeine') && L.tag('fruit', 'coconut', 'cane', 'cooling', 'plain'); },
      hieu: ['Không có ga hả? Tiếc ghê…', 'Ơ nhẹ bụng quá! Con chạy thêm vòng nữa nha!'],
      dxin: 'Đã quá! Ợ… con no hơi rồi.', lech: 'Ực… bụng con lại kêu óc ách.',
      so: { hieu: 'Trước ngày thi, Na chạy thêm một vòng quanh quán.', xin: 'Trước ngày thi, Na ợ to đến nỗi con mèo giật mình.', lech: 'Trước ngày thi, Na ôm bụng ngồi nghỉ.' } },
    { luc: 'toi', cach: 2,
      nho: { hieu: 'Con về nhì đó! Nhì cả trường!', xin: 'Con về thứ năm, tại xóc bụng.', lech: 'Con về thứ sáu lận.' },
      noi: ['Mẹ con ho mấy hôm nay mà vẫn đi làm.', 'Con mua cho mẹ. Mẹ hay uống cà phê đá.'],
      xin: function (L) { return L.co('ca_phe') && L.da; },
      can: function (L) { return L.nong && !L.co('ca_phe') && L.co('mat_ong', 'gung', 'sa', 'que', 'nuoc_chanh', 'tac', 'hoa_cuc') && !L.co('ot'); },
      hieu: ['Cái này đâu phải cà phê…', 'Thơm ghê. Để con che kỹ kẻo nguội mất.'],
      dxin: 'Mẹ con thích lắm! Mà mẹ còn ho nhiều hơn…', lech: 'Dạ, để con đưa mẹ uống thử.',
      so: { hieu: 'Na cầm ly ấm cho mẹ, đi thật chậm để khỏi đổ.', xin: 'Na mua cà phê đá cho mẹ. Đêm đó mẹ ho nhiều.', lech: 'Na mang về cho mẹ một ly lạ. Mẹ vẫn khen ngon.' } },
    { luc: 'chieu', cach: 0, doi: 'me',
      noi: ['Hôm nay mẹ nghỉ, con dắt mẹ tới nè!', 'Cho mẹ con ly nào ấm ấm, ngọt ngọt, uống xong ngủ ngon á.'],
      xin: function (L) { return L.nong && !L.tinh && L.tag('milk', 'soy', 'sweet', 'chocolate'); },
      can: function (L) { return L.nong && !L.tinh && L.tag('milk', 'soy', 'sweet', 'chocolate'); },
      hieu: ['Mẹ uống đi, con nói rồi mà!', 'Mẹ cười kìa. Lâu lắm mẹ mới cười vậy đó.'],
      dxin: '', lech: 'Mẹ nói lạ miệng. Mà mẹ vui là được rồi.',
      so: { hieu: 'Na dắt mẹ tới quán. Mẹ uống một ngụm rồi cười.', lech: 'Na dắt mẹ tới quán, khoe từng cái đèn một.' } }
    ],
    ket: {
      a: { ten: 'Bức tranh ba người', vat: 'na_a', chu: 'Na dán lên quầy bức tranh ba người: mẹ, Na, và bạn đang bưng một ly bốc khói.' },
      b: { ten: 'Thuyền giấy', vat: 'na_b', chu: 'Na để lại chiếc thuyền giấy, dặn bao giờ mưa lớn thì thả giùm.' },
      c: { ten: 'Viên kẹo chanh', vat: 'na_c', chu: 'Mẹ đổi sang ca sáng, Na không phải chờ nữa. Trên quầy còn một viên kẹo để dành.' }
    } },

  { id: 'khoa', ten: 'Anh Khoa', cust: 7, bat: 1, lan: [
    { luc: 'toi', cach: 2,
      noi: ['Ba đêm rồi anh chưa ngủ. Mắt đọc mà chữ cứ trôi tuột, mai thi rồi.', 'Cho anh cà phê thật đậm.'],
      xin: function (L) { return L.co('ca_phe'); },
      can: function (L) { return L.nong && !L.tinh; },
      hieu: ['Đâu phải cà phê…', 'Ừ. Chắc anh cần ngủ hơn là cần đọc.'],
      dxin: 'Đậm đấy. Thêm một đêm nữa thôi.', lech: 'Thôi cũng được, anh đọc tiếp đây.',
      so: { hieu: 'Đêm trước ngày thi, Khoa gấp sách, về ngủ một giấc.', xin: 'Đêm trước ngày thi, Khoa thức trắng thêm đêm nữa.', lech: 'Đêm trước ngày thi, Khoa ngủ gục trên quầy.' } },
    { luc: 'trua', cach: 1,
      nho: { hieu: 'Bữa đó ngủ một giấc, vô thi tỉnh hẳn.', xin: 'Bữa đó tay anh run, viết sai cả tên mình.' },
      noi: ['Thi xong rồi mà ngực cứ nghẹn nghẹn. Muốn cái gì nổ lốp bốp cho nhẹ đầu.', 'Thôi, cho gì cũng được.'],
      xin: function () { return true; },
      can: function (L) { return L.da && L.tag('fizzy'); },
      hieu: ['Sủi dữ ha!', 'Hà… nhẹ hẳn người. Xong thật rồi.'],
      dxin: 'Ngon. Chỉ là anh vẫn thấy nghẹn sao đó.', lech: 'Ờ… cũng là một trải nghiệm.',
      so: { hieu: 'Thi xong, Khoa uống một hơi rồi thở phào.', xin: 'Thi xong, Khoa ngồi rất lâu không nói gì.', lech: 'Thi xong, Khoa uống phải một ly nhớ đời.' } },
    { luc: 'chieu', cach: 2,
      noi: ['Lát nữa anh có hẹn, lần đầu đó. Người ta rất nhạy mùi.', 'Hồi hộp quá, cho anh ly sầu riêng lấy tinh thần!'],
      xin: function (L) { return L.co('sau_rieng'); },
      can: function (L) { return L.tag('fresh', 'floral') && !L.tag('pungent'); },
      hieu: ['Sầu riêng của anh đâu?', 'À… thơm miệng. Suýt nữa thì hỏng chuyện.'],
      dxin: 'Đúng gu anh! …Khoan, người ta tới kìa.', lech: 'Ừm. Thôi anh đi đây, chúc anh may mắn đi.',
      so: { hieu: 'Buổi hẹn đầu, Khoa cười suốt, miệng thơm mùi lá.', xin: 'Buổi hẹn đầu, người ta ngồi cách Khoa hai cái ghế.', lech: 'Buổi hẹn đầu, Khoa quên cả tên món mình gọi.' } },
    { luc: 'trua', cach: 2,
      nho: { hieu: 'Người ta hẹn anh lần nữa rồi!', xin: 'Người ta… bận tới cuối năm em ạ.' },
      noi: ['Anh mới đi xin việc về, từ sáng chưa ăn gì. Còn mấy đồng để dành đi xe.', 'Cho anh ly nước lọc thôi.'],
      xin: function (L) { return L.co('nuoc_loc') && L.ids.length <= 2; },
      can: function (L) { return L.tag('starchy') || (L.tag('milk', 'soy', 'dairy') && L.tag('chewy', 'chocolate', 'egg')); },
      hieu: ['Anh đâu có gọi ly này…', 'No quá. Bữa nay anh nợ, nhất định anh trả.'],
      dxin: 'Cảm ơn nha. Uống nước cũng đầy bụng mà.', lech: 'Ngon mà bụng vẫn réo. Anh về đây.',
      so: { hieu: 'Khoa vét tới đáy ly, ghi vào sổ tay: nợ một ly.', xin: 'Khoa uống nước lọc, bụng réo to hơn cả tiếng xe.', lech: 'Khoa đi xin việc về, uống xong vẫn đói.' } },
    { luc: 'toi', cach: 0,
      noi: ['Chỗ đó nhận anh rồi! Mai anh đi, ở thành phố khác.', 'Cho anh ly cà phê như đêm đầu, mà nay đời ngọt hơn chút rồi.'],
      xin: function (L) { return L.co('ca_phe'); },
      can: function (L) { return L.co('ca_phe') && L.ngot; },
      hieu: ['Đúng nó rồi.', 'Anh sẽ nhớ cái quầy này lắm.'],
      dxin: 'Đắng y như đêm đó. Ừ, để nhớ cũng hay.', lech: 'Khác đêm đầu ha. Thôi, đi là phải khác.',
      so: { hieu: 'Đêm cuối, Khoa uống ly cà phê ngọt, uống thật chậm.', xin: 'Đêm cuối, Khoa uống ly cà phê đắng như đêm đầu.', lech: 'Đêm cuối, Khoa ngồi ngắm dây đèn tới khuya.' } }
    ],
    ket: {
      a: { ten: 'Bản vẽ cái quán', vat: 'khoa_a', chu: 'Khoa gửi về bản vẽ đầu tay: một cái quán nhỏ, có đúng mái hiên sọc này.' },
      b: { ten: 'Cây bút chì', vat: 'khoa_b', chu: 'Khoa để quên cây bút chì gọt dở. Hoặc cố tình để quên.' },
      c: { ten: 'Tấm vé xe', vat: 'khoa_c', chu: 'Khoa đi chuyến sớm nhất. Cuống vé kẹp dưới lọ đường, ghi vội hai chữ: cảm ơn.' }
    } },

  { id: 'duyen', ten: 'Cô Duyên', cust: 15, bat: 1, lan: [
    { luc: 'toi', cach: 1,
      noi: ['Cô vào ca trực đêm đây. Còn sáu bệnh nhân đang chờ cô.', 'Cho cô cà phê thật đậm.'],
      xin: function (L) { return L.co('ca_phe'); },
      can: function (L) { return L.co('ca_phe'); },
      hieu: ['Ừ, đúng thứ cô cần.', 'Đêm nay dài lắm đó cháu.'],
      dxin: '', lech: 'Cảm ơn cháu. Chắc cô rửa mặt cho tỉnh vậy.',
      so: { hieu: 'Cô Duyên uống cạn ly cà phê rồi đi trực.', lech: 'Cô Duyên đi trực, vừa đi vừa ngáp.' } },
    { luc: 'sang', cach: 2,
      nho: { hieu: 'Đêm qua sáu người đều ổn cả.', lech: 'Đêm qua cô ngủ gật, trán đập vô tủ thuốc.' },
      noi: ['Cô vừa tan ca. Tay còn run, bụng thì rỗng, giờ chỉ mong về ngủ.', 'Quen miệng rồi, cho cô cà phê nhé.'],
      xin: function (L) { return L.co('ca_phe'); },
      can: function (L) { return !L.tinh && !L.tag('acid') && L.tag('milk', 'soy', 'starchy'); },
      hieu: ['Không phải cà phê à?', 'Êm bụng quá. Về là cô ngủ được ngay.'],
      dxin: 'Ngon. Mà chắc lại nằm ngó trần nhà tới trưa.', lech: 'Ừ, cô cảm ơn. Bụng cô cồn cào quá.',
      so: { hieu: 'Tan ca đêm, cô Duyên êm bụng, ngủ một mạch tới chiều.', xin: 'Tan ca đêm, cô Duyên uống cà phê rồi nằm ngó trần nhà.', lech: 'Tan ca đêm, cô Duyên đi về với cái bụng cồn cào.' } },
    { luc: 'trua', cach: 2,
      noi: ['Đứng mười hai tiếng, họng cô khô như rang. Bác sĩ lại vừa dặn cô bớt đường.', 'Kệ, cho cô ly nào thật ngọt!'],
      xin: function (L) { return L.ngot; },
      can: function (L) { return L.da && !L.ngot && !L.tinh && L.tag('coconut', 'cooling', 'fruit', 'plain'); },
      hieu: ['Ơ, đâu có ngọt.', 'Mà mát thiệt. Cháu canh cô kỹ hơn bác sĩ nữa.'],
      dxin: 'Ngọt lịm! Đừng mách bác sĩ của cô nha.', lech: 'Uống xong… cô vẫn khát.',
      so: { hieu: 'Cô Duyên nhịn được đường một bữa, khoe cả khoa.', xin: 'Cô Duyên uống ly ngọt lịm, dặn đừng mách bác sĩ.', lech: 'Cô Duyên uống xong vẫn khát, xin thêm ly nước.' } },
    { luc: 'toi', mua: 1, cach: 2, em: 1, // chuyện buồn: không cười toe
      noi: ['Đêm nay có một cụ đi rồi. Cụ hay kể về ấm trà nóng ngoài hiên nhà.', 'Cô không khát đâu. Cho gì cũng được.'],
      xin: function () { return true; },
      can: function (L) { return L.nong && L.tag('tea'); },
      hieu: ['Trà nóng…', 'Thơm quá. Để cô ngồi với cụ thêm một lát.'],
      dxin: 'Ừ. Cô ngồi nhờ một lát thôi.', lech: 'Cô cảm ơn. Cô để đây chút nhé.',
      so: { hieu: 'Đêm mưa, cô Duyên ngồi rất lâu bên ly trà nóng.', xin: 'Đêm mưa, cô Duyên ngồi nhờ, ly nước còn nguyên.', lech: 'Đêm mưa, cô Duyên đi sớm, quên cả dù.' } },
    { luc: 'sang', cach: 0,
      noi: ['Từ nay cô làm ca ngày. Mười năm rồi mới được ngắm mặt trời mọc.', 'Cho cô ly nào có màu của nó nhé.'],
      xin: function (L) { return L.co('nuoc_cam', 'xoai', 'chanh_day', 'tac', 'dao', 'dua', 'mit') && !L.co('ca_phe', 'cola', 'ca_cao', 'milo'); },
      can: function (L) { return L.co('nuoc_cam', 'xoai', 'chanh_day', 'tac', 'dao', 'dua', 'mit') && !L.co('ca_phe', 'cola', 'ca_cao', 'milo'); },
      hieu: ['Đúng màu đó rồi!', 'Chào buổi sáng nha cháu. Nói câu này lạ miệng ghê.'],
      dxin: '', lech: 'Hôm nay trời nhiều mây ha. Vẫn đẹp.',
      so: { hieu: 'Cô Duyên giơ ly lên ngang mặt trời mọc.', lech: 'Cô Duyên ngắm mặt trời mọc, quên uống.' } }
    ],
    ket: {
      a: { ten: 'Đồng hồ cài áo', vat: 'duyen_a', chu: 'Cô Duyên tặng quán chiếc đồng hồ cài áo đã đếm giúp cô mười năm trực đêm.' },
      b: { ten: 'Chậu sen đá', vat: 'duyen_b', chu: 'Cô Duyên đặt lên quầy chậu sen đá: tưới ít thôi, nó sống dai như cô vậy.' },
      c: { ten: 'Hộp băng dán', vat: 'duyen_c', chu: 'Cô Duyên để lại hộp băng dán cá nhân, dặn cắt trái cây phải cẩn thận.' }
    } }
];
var BYQ = {}; KHACH.forEach(function (k) { BYQ[k.id] = k; });
var KHI = { sang: [0, 1], trua: [2, 3], chieu: [4, 5], toi: [6, 7] }; // chỗ trong 8 lượt khách của ngày

function moi() { return { b: 0, hen: 0, log: [], ket: '', co: [] }; }
// Sổ khách quen trong bản lưu: thiếu hay hỏng chỗ nào thì vá chỗ đó, không đụng phần còn lại
function va(st) {
  var q = st.quen;
  if (!q || typeof q !== 'object' || Array.isArray(q)) q = {};
  if (!(q.tu >= 1)) q.tu = st.day;
  if (!(q.ngay >= 0)) q.ngay = 0;
  if (!(q.n >= 0)) q.n = 0;
  if (typeof q.moi !== 'string') q.moi = '';
  KHACH.forEach(function (k) {
    var p = q[k.id];
    if (!p || typeof p !== 'object' || !Array.isArray(p.log)) p = q[k.id] = moi();
    p.log = p.log.filter(function (x) { return x === 'hieu' || x === 'xin' || x === 'lech'; }).slice(0, k.lan.length);
    p.b = p.log.length; p.hen = +p.hen || 0;
    p.co = Array.isArray(p.co) ? p.co.filter(function (x, i, a) { return k.ket[x] && a.indexOf(x) === i; }) : [];
    if (p.b === k.lan.length) { p.ket = ketCua(p.log); if (p.co.indexOf(p.ket) < 0) p.co.push(p.ket); } else p.ket = '';
  });
  return (st.quen = q);
}
function ketCua(log) { var n = log.filter(function (x) { return x === 'hieu'; }).length; return n >= 4 ? 'a' : n >= 2 ? 'b' : 'c'; }

// Đến lượt khách này có khách quen nào ghé không. Mỗi ngày nhiều nhất hai người.
function den(st) {
  var q = va(st);
  if (q.ngay === st.day && q.n >= 2) return null;
  var ung = KHACH.filter(function (k) {
    var p = q[k.id], l = k.lan[p.b];
    return l && st.day >= Math.max(p.hen, q.tu + k.bat) && KHI[l.luc].indexOf(st.inDay) >= 0;
  });
  if (!ung.length) return null;
  // ai chờ lâu hơn thì vào trước
  ung.sort(function (a, b) { return Math.max(q[a.id].hen, q.tu + a.bat) - Math.max(q[b.id].hen, q.tu + b.bat); });
  return don(ung[0].id, q[ung[0].id].b);
}
function don(id, b) { var k = BYQ[id]; return { type: 'quen', q: id, b: b, cust: k.cust, text: k.lan[b].noi.join(' ') }; }
function hop(o, st) { // đơn đang dở trong bản lưu còn đúng không
  var k = BYQ[o.q]; if (!k) return false;
  var p = va(st)[o.q];
  return o.b === p.b && !!k.lan[o.b] && o.cust === k.cust;
}
function loi(o, st) { // các câu khách nói khi tới
  var k = BYQ[o.q], l = k.lan[o.b], tr = st.quen[o.q].log[o.b - 1], a = l.noi.slice();
  if (l.nho && l.nho[tr]) a.unshift(l.nho[tr]);
  return a;
}
function cham(o, ids) {
  var l = BYQ[o.q].lan[o.b], L = doc(ids), can = !L.kinh && l.can(L), xin = !L.kinh && l.xin(L);
  return { kq: can ? 'hieu' : xin ? 'xin' : 'lech', stars: xin ? 3 : 1, made: PC.findRecipe(ids), missing: [], extra: [] };
}
// Ghi kết quả vào sổ, hẹn ngày ghé tới. Trả về cái kết nếu vừa hết chuyện.
function ghi(st, o, kq) {
  var q = va(st), k = BYQ[o.q], p = q[o.q], l = k.lan[o.b];
  if (q.ngay !== st.day) { q.ngay = st.day; q.n = 0; }
  q.n++; q.moi = o.q;
  p.log.push(kq); p.b = p.log.length; p.hen = st.day + l.cach;
  if (p.b < k.lan.length) return null;
  p.ket = ketCua(p.log);
  if (p.co.indexOf(p.ket) < 0) p.co.push(p.ket);
  return k.ket[p.ket];
}
// Nghe lại từ đầu: giữ các món đã để lại trên quầy
function lai(st, id) { var p = va(st)[id]; p.log = []; p.b = 0; p.ket = ''; p.hen = st.day; }
function dongSo(id, b, kq) { var s = BYQ[id].lan[b].so; return s[kq] || s.lech; }

var Q = { KHACH: KHACH, BY: BYQ, va: va, den: den, hop: hop, loi: loi, cham: cham, ghi: ghi, lai: lai, ketCua: ketCua, dongSo: dongSo, doc: doc, don: don };
if (typeof module !== 'undefined' && module.exports) module.exports = Q; else root.PCQuen = Q;
})(this);
