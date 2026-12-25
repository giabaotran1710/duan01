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
    } },

  { id: 'ngan', ten: 'Chị Ngân', cust: 13, bat: 3, lan: [
    { luc: 'sang', cach: 2,
      noi: ['Dạo này ngửi gì chị cũng nôn nao. Sáng nay mới biết, chị sắp có em bé!', 'Chắc vẫn uống cà phê sữa như mọi ngày thôi.'],
      xin: function (L) { return L.co('ca_phe'); },
      can: function (L) { return !L.tinh && L.tag('acid', 'citrus', 'warm', 'fresh') && !L.tag('pungent', 'dairy', 'milk', 'egg'); },
      hieu: ['Ơ, ừ nhỉ. Từ nay phải đổi món rồi.', 'Dễ chịu ghê. Hai mẹ con cảm ơn nha.'],
      dxin: 'Ngon… Ui, chị chạy ra ngoài chút.', lech: 'Chị để đây nha. Chị lại nôn nao rồi.',
      so: { hieu: 'Biết tin có em bé, chị Ngân hết nôn nao, cười suốt.', xin: 'Biết tin có em bé, chị Ngân uống nửa ly cà phê rồi chạy ra ngoài.', lech: 'Biết tin có em bé, chị Ngân vui mà chẳng uống được gì.' } },
    { luc: 'trua', cach: 2,
      noi: ['Nửa đêm chị thèm xoài muốn khóc. Chồng chị chạy khắp phố mà đâu cũng đóng cửa.', 'Giờ thì thôi, cho chị ly nước lọc.'],
      xin: function (L) { return L.co('nuoc_loc') && L.ids.length <= 2; },
      can: function (L) { return L.co('xoai'); },
      hieu: ['Trời ơi, xoài!', 'Chị không có khóc đâu nha. Tại nó thơm quá thôi.'],
      dxin: 'Cảm ơn em. Ừ, nước lọc… cũng ngon.', lech: 'Ngon. Mà không phải cái chị thèm.',
      so: { hieu: 'Chị Ngân được uống xoài, gọi chồng khoe liền.', xin: 'Chị Ngân uống nước lọc, mắt ngó hàng xoài bên kia đường.', lech: 'Chị Ngân uống hết ly, vẫn thèm xoài.' } },
    { luc: 'chieu', cach: 2,
      noi: ['Cả nhà bắt chị kiêng lạnh, kiêng ngọt, kiêng luôn cả vui.', 'Hôm nay chị trốn ra đây. Một ly có đá, càng hư càng tốt!'],
      xin: function (L) { return L.da; },
      can: function (L) { return L.da && !L.tinh && L.ngot && L.tag('cream', 'chocolate', 'chewy', 'egg'); },
      hieu: ['Ôi trời, đúng chữ hư luôn!', 'Suỵt. Chuyện này chỉ mình biết thôi nha.'],
      dxin: 'Mát! Mà hiền quá, chưa hư lắm.', lech: 'Trốn ra đây mà vẫn phải kiêng sao…',
      so: { hieu: 'Chị Ngân trốn nhà uống một ly thật hư, dặn đừng kể ai.', xin: 'Chị Ngân trốn nhà uống một ly mát, về vẫn còn tiếc.', lech: 'Chị Ngân trốn nhà ra quán, rồi lại lủi thủi về.' } },
    { luc: 'toi', mua: 1, cach: 5,
      noi: ['Em bé đạp suốt. Chị nằm lo đủ thứ chuyện, không ngủ được.', 'Cho chị ly trà đặc, ngồi cho qua đêm.'],
      xin: function (L) { return L.tag('tea'); },
      can: function (L) { return L.nong && !L.tinh && L.tag('milk', 'soy', 'starchy', 'floral', 'chocolate'); },
      hieu: ['Không phải trà hả em?', 'Nó nằm im rồi nè. Chắc cũng thấy ấm.'],
      dxin: 'Đậm ghê. Thôi, hai mẹ con thức chung vậy.', lech: 'Cảm ơn em. Nó lại đạp nữa rồi.',
      so: { hieu: 'Đêm mưa, em bé nằm im nghe mẹ uống hết ly ấm.', xin: 'Đêm mưa, chị Ngân và em bé cùng thức tới sáng.', lech: 'Đêm mưa, chị Ngân ngồi đếm từng cú đạp.' } },
    { luc: 'sang', cach: 0,
      noi: ['Giới thiệu với em, đây là bé Cốm! Hôm nay lần đầu ra phố.', 'Cho chị ly nào trùng tên với nó đi.'],
      xin: function (L) { return L.co('com'); },
      can: function (L) { return L.co('com'); },
      hieu: ['Cốm ơi, ly này tên con nè!', 'Nó cười kìa! Lần đầu nó cười đó.'],
      dxin: '', lech: 'Không trùng tên rồi. Mà Cốm ngủ mất tiêu, đâu có biết.',
      so: { hieu: 'Bé Cốm ra phố lần đầu, cười với ly nước trùng tên.', lech: 'Bé Cốm ra phố lần đầu, ngủ khì trên vai mẹ.' } }
    ],
    ket: {
      a: { ten: 'Tấm ảnh bé Cốm', vat: 'ngan_a', chu: 'Chị Ngân tặng tấm ảnh bé Cốm. Sau lưng ghi: khách quen nhỏ tuổi nhất của quán.' },
      b: { ten: 'Đôi vớ len', vat: 'ngan_b', chu: 'Chị Ngân để lại đôi vớ len đan dư. Bé Cốm lớn nhanh quá, chưa kịp mang.' },
      c: { ten: 'Cái lục lạc', vat: 'ngan_c', chu: 'Bé Cốm làm rơi cái lục lạc. Chị Ngân nói cứ giữ đi, để có cớ ghé lại.' }
    } },

  { id: 'sau', ten: 'Ông Sáu', cust: 5, bat: 4, lan: [
    { luc: 'sang', cach: 2, em: 1,
      noi: ['Bà nhà ông mất năm ngoái. Sáng nào ông cũng lỡ rót hai tách trà.', 'Bà ấy hay thả vô vài bông hoa. Cho ông ly trà.'],
      xin: function (L) { return L.tag('tea'); },
      can: function (L) { return L.tag('tea') && L.tag('floral'); },
      hieu: ['Ủa, cháu cũng thả hoa hả?', 'Giống lắm. Giống tay bà ấy lắm.'],
      dxin: 'Ừ, trà ngon. Thiếu có chút xíu thôi.', lech: 'Ông cảm ơn. Mai ông lại rót hai tách cho coi.',
      so: { hieu: 'Ông Sáu ngửi mùi trà hoa rất lâu rồi mới uống.', xin: 'Ông Sáu uống trà, chừa lại một nửa như chờ ai.', lech: 'Ông Sáu ngồi nhìn cái ghế trống bên cạnh.' } },
    { luc: 'trua', cach: 2,
      noi: ['Răng ông còn đúng bốn cái. Thằng cháu gọi về khoe trà sữa gì có hột dai dai.', 'Cho ông thử hột đó coi tụi nhỏ mê cái gì!'],
      xin: function (L) { return L.co('tran_chau'); },
      can: function (L) { return !L.tag('chewy') && L.tag('milk', 'dairy', 'soy') && L.co('kem', 'cheese', 'trung', 'banh_flan', 'tau_hu'); },
      hieu: ['Hột đâu mà ông không thấy?', 'Mềm tan luôn! Vầy thì bốn cái răng cũng đủ xài.'],
      dxin: 'Ực. Ông nuốt trọng luôn cho lẹ!', lech: 'Tụi nhỏ mê cái này hả? Ông chịu.',
      so: { hieu: 'Ông Sáu uống ly mềm tan, khoe đủ bốn cái răng.', xin: 'Ông Sáu nuốt trọng hết trân châu, không nhai hột nào.', lech: 'Ông Sáu vẫn không hiểu tụi nhỏ mê cái gì.' } },
    { luc: 'chieu', cach: 2,
      nho: { hieu: 'Thằng cháu khen ông sành điệu đó nghen!', xin: 'Bụng ông kêu lộc cộc hai ngày trời.' },
      noi: ['Ông mới thua ba ván cờ, nóng bừng cả mặt. Đối thủ của ông tám tuổi.', 'Cho ông ly nào thật cay cho hả giận!'],
      xin: function (L) { return L.co('ot', 'gung'); },
      can: function (L) { return L.da && !L.co('ot', 'gung') && L.tag('cooling'); },
      hieu: ['Cay đâu? Mát rượi vầy…', 'Thôi hết giận. Mai ông rủ nó đánh lại.'],
      dxin: 'Khà! Đỏ mặt thêm nữa rồi.', lech: 'Cũng được. Mà ông vẫn tức ván thứ ba.',
      so: { hieu: 'Ông Sáu hạ hoả, hẹn thằng bé mai đánh lại.', xin: 'Ông Sáu mặt đỏ như quân Tướng.', lech: 'Ông Sáu ngồi kể lại ván cờ thứ ba, bốn lần.' } },
    { luc: 'toi', cach: 2,
      noi: ['Con ông hẹn tối nay gọi về. Ông chờ từ chiều, chưa dám đi ăn vì sợ lỡ cuộc.', 'Cho ông trà đá thôi, kẻo tốn tiền.'],
      xin: function (L) { return L.tag('tea') && L.da; },
      can: function (L) { return !L.da && L.tag('starchy', 'milk', 'soy', 'egg', 'chocolate') && !L.tag('fizzy'); },
      hieu: ['Ly này mắc hơn mà cháu…', 'No bụng rồi. A! Nó gọi, nó gọi kìa!'],
      dxin: 'Mát. Mà bụng ông kêu to hơn chuông điện thoại.', lech: 'Ông uống từ từ. Chắc nó còn bận.',
      so: { hieu: 'Ông Sáu vừa no bụng thì chuông điện thoại reo.', xin: 'Ông Sáu uống ba ly trà đá, chờ tới khuya mới có chuông.', lech: 'Ông Sáu ngủ gật bên cái điện thoại.' } },
    { luc: 'sang', cach: 0,
      noi: ['Con ông về đón ông lên thành phố. Ông nói để ông tính lại.', 'Bà bán xôi đầu hẻm hứa chỉ ông nấu chè đậu. Cho ông ly nào có đậu, ông tập trước.'],
      xin: function (L) { return L.co('dau_xanh', 'sua_dau_nanh', 'tau_hu'); },
      can: function (L) { return L.co('dau_xanh', 'sua_dau_nanh', 'tau_hu'); },
      hieu: ['À, ra là vị này.', 'Ông ở lại. Ở đây ông còn nhiều hẹn lắm.'],
      dxin: '', lech: 'Đậu đâu cháu? Thôi, để bà ấy chỉ ông luôn.',
      so: { hieu: 'Ông Sáu quyết định ở lại, vì còn nhiều hẹn.', lech: 'Ông Sáu xách cái nồi mới mua đi học nấu chè.' } }
    ],
    ket: {
      a: { ten: 'Tách trà thứ hai', vat: 'sau_a', chu: 'Ông Sáu gửi lại quán tách trà thứ hai. Ông nói, từ nay đã có người để rót cho.' },
      b: { ten: 'Quân Tướng đỏ', vat: 'sau_b', chu: 'Ông Sáu để lại quân Tướng đỏ. Thằng bé tám tuổi thua một ván, ông giữ làm bằng chứng.' },
      c: { ten: 'Cây quạt nan', vat: 'sau_c', chu: 'Ông Sáu bỏ quên cây quạt nan, chiều nào cũng ghé hỏi, chiều nào cũng lại để quên.' }
    } },

  { id: 'vy', ten: 'Em Vy', cust: 8, bat: 5, lan: [
    { luc: 'chieu', cach: 2,
      noi: ['Mai em hát trước toàn trường. Tập hoài nên giọng khàn đặc rồi.', 'Cho em trà sữa, thật nhiều đá nha!'],
      xin: function (L) { return L.da && L.tag('milk', 'dairy'); },
      can: function (L) { return L.nong && !L.tag('milk', 'dairy') && L.co('mat_ong', 'gung', 'sa', 'nuoc_chanh', 'tac', 'que', 'hoa_cuc'); },
      hieu: ['Nóng hả? Em xin đá mà.', 'Ơ… a, á, à! Lên được nốt cao rồi nè!'],
      dxin: 'Ngon xỉu! Khụ… khụ. Chắc mai hết khàn mà ha.', lech: 'Ngon á. Mà cổ em vẫn rát.',
      so: { hieu: 'Vy hát thử một câu ngay tại quầy, nốt cao vút.', xin: 'Vy uống trà sữa đá, giọng khàn như vịt.', lech: 'Vy ho khan, tập hát bằng cách nhép miệng.' } },
    { luc: 'trua', cach: 2,
      nho: { hieu: 'Giọng em trong veo luôn á.', xin: 'Tới đoạn cao là em tắt tiếng luôn.', lech: 'Em hát xong rồi, giọng cũng tạm.' },
      noi: ['Mà em run, quên lời, đứng im một phút. Có đứa quay lại nữa.', 'Cho em ly nào thật đắng đi, hợp với đời em.'],
      xin: function (L) { return L.tag('bitter'); },
      can: function (L) { return L.ngot && !L.co('ca_phe') && L.tag('cream', 'berry', 'chocolate', 'creamy'); },
      hieu: ['Em nói đắng mà…', 'Ngọt quá, hết khóc nổi luôn. Kỳ ghê.'],
      dxin: 'Đắng thiệt. Ừ, đúng là đời em.', lech: 'Hổng đắng, hổng ngọt. Giống em, dở dở.',
      so: { hieu: 'Bị quay lén lúc quên lời, Vy uống ly ngọt rồi bật cười.', xin: 'Bị quay lén lúc quên lời, Vy uống ly đắng, mặt nhăn như khỉ.', lech: 'Bị quay lén lúc quên lời, Vy ngồi xoá từng bình luận.' } },
    { luc: 'toi', cach: 2, em: 1,
      noi: ['Mẹ nói hát hò không nuôi nổi ai. Mọi lần giận nhau, mẹ hay khuấy cho em ly ca cao.', 'Bữa nay thì không. Cho em Sting, em thức nguyên đêm!'],
      xin: function (L) { return L.co('sting', 'cola'); },
      can: function (L) { return L.co('ca_cao', 'milo') && !L.co('sting', 'cola'); },
      hieu: ['…Ly này giống của mẹ.', 'Chắc mẹ đang đi tìm em. Em về nha.'],
      dxin: 'Em không về đâu! …Mấy giờ rồi ạ?', lech: 'Dạ. Em ngồi đây chút nữa thôi.',
      so: { hieu: 'Vy uống nửa ly ca cao rồi chạy một mạch về nhà.', xin: 'Vy ngồi lì tới khuya, mẹ phải ra tận quán dắt về.', lech: 'Vy ngồi vẽ nguệch ngoạc lên khăn giấy tới khuya.' } },
    { luc: 'chieu', cach: 2,
      noi: ['Em viết bài hát mới! Nói về trời lúc sắp tối, xanh xanh rồi tím dần.', 'Mà bí điệp khúc rồi. Cho em gì cũng được.'],
      xin: function () { return true; },
      can: function (L) { return L.co('dau_biec', 'viet_quat', 'khoai_mon'); },
      hieu: ['Khoan, màu này…', 'Đúng màu trời đó! Có điệp khúc rồi, cho em mượn cây viết!'],
      dxin: 'Ngon á. Mà em vẫn bí.', lech: 'Vị này… chắc em viết nhạc buồn quá.',
      so: { hieu: 'Vy nhìn màu ly nước, viết xong điệp khúc trong một phút.', xin: 'Vy cắn nát đầu bút mà điệp khúc vẫn trống.', lech: 'Vy viết xong một bài buồn thiu.' } },
    { luc: 'toi', cach: 0,
      noi: ['Tối nay em hát ở hội chợ. Mẹ ngồi hàng đầu luôn!', 'Cho em ly giữ giọng, đừng lạnh, đừng sữa nha. Em rút kinh nghiệm rồi.'],
      xin: function (L) { return L.nong && !L.tag('milk', 'dairy') && L.co('mat_ong', 'gung', 'sa', 'nuoc_chanh', 'tac', 'que', 'hoa_cuc'); },
      can: function (L) { return L.nong && !L.tag('milk', 'dairy') && L.co('mat_ong', 'gung', 'sa', 'nuoc_chanh', 'tac', 'que', 'hoa_cuc'); },
      hieu: ['A, á, à… chuẩn!', 'Lần này em không quên lời đâu.'],
      dxin: '', lech: 'Khụ. Kệ, có khàn em cũng hát!',
      so: { hieu: 'Vy hát ở hội chợ, không quên một chữ nào.', lech: 'Vy hát ở hội chợ, giọng khàn mà ai cũng vỗ tay.' } }
    ],
    ket: {
      a: { ten: 'Bản nhạc viết tay', vat: 'vy_a', chu: 'Vy tặng quán bản nhạc viết tay. Tên bài: Quán nhỏ ven đường.' },
      b: { ten: 'Miếng gảy đàn', vat: 'vy_b', chu: 'Vy để lại miếng gảy đàn may mắn, nói quán cứ giữ, em mượn lại mỗi lần đi diễn.' },
      c: { ten: 'Cái nơ sân khấu', vat: 'vy_c', chu: 'Cái nơ rơi đêm hội chợ. Vy nói có nó hay không thì em cũng hát.' }
    } },

  { id: 'bay', ten: 'Chú Bảy', cust: 10, bat: 6, lan: [
    { luc: 'trua', cach: 2,
      noi: ['Chú chạy xe từ năm giờ sáng, mồ hôi chảy cay cả mắt. Môi khô nứt hết.', 'Cho chú cà phê đá như thường.'],
      xin: function (L) { return L.co('ca_phe') && L.da; },
      can: function (L) { return L.da && !L.tinh && L.tag('coconut', 'cane', 'salty', 'cooling'); },
      hieu: ['Hổng phải cà phê hả?', 'Đã khát! Chạy thêm chục cuốc nữa cũng được.'],
      dxin: 'Tỉnh. Mà càng uống càng khô miệng.', lech: 'Ừ. Cho chú xin thêm ly nước nha.',
      so: { hieu: 'Giữa trưa nắng, chú Bảy uống một hơi cạn ly.', xin: 'Giữa trưa nắng, chú Bảy uống cà phê, môi vẫn khô.', lech: 'Giữa trưa nắng, chú Bảy uống xong còn xin thêm nước.' } },
    { luc: 'toi', cach: 2,
      noi: ['Chú bỏ rượu được mười ngày rồi. Tối nay tụi bạn nhậu lại rủ.', 'Cho chú ly nào sủi bọt cho đỡ thèm. Mà đừng ngọt, ngọt như nước con nít.'],
      xin: function (L) { return L.tag('fizzy'); },
      can: function (L) { return L.tag('fizzy') && !L.ngot; },
      hieu: ['Sủi y chang bia!', 'Mười một ngày. Chú đếm từng ngày đó.'],
      dxin: 'Ngọt dữ! Thôi kệ, làm con nít một bữa.', lech: 'Hổng có bọt rồi. Thôi chú về ngủ sớm vậy.',
      so: { hieu: 'Chú Bảy cụng ly với cái cột đèn. Ngày thứ mười một.', xin: 'Chú Bảy uống nước ngọt trừ rượu, răng ê mà vui.', lech: 'Chú Bảy về ngủ sớm cho khỏi thèm.' } },
    { luc: 'sang', cach: 2,
      noi: ['Con gái chú sắp cưới, đêm qua chú ráng chạy tới hai giờ. Giờ còn chở khách ra sân bay.', 'Cho chú ly gì ngọt ngọt là được. Hơ… ngáp hoài.'],
      xin: function (L) { return L.ngot; },
      can: function (L) { return L.tinh; },
      hieu: ['Đậm dữ!', 'Tỉnh hẳn. Lái xe mà gục là khỏi đi đám cưới luôn.'],
      dxin: 'Ngọt. Mà sao mắt vẫn cứ díp lại…', lech: 'Hơ… cảm ơn cháu. Để chú vỗ mặt cái.',
      so: { hieu: 'Chú Bảy tỉnh như sáo, chở khách tới nơi an toàn.', xin: 'Chú Bảy buồn ngủ quá, tấp vô lề chợp mắt, trễ khách.', lech: 'Chú Bảy vỗ mặt bôm bốp rồi mới dám nổ máy.' } },
    { luc: 'chieu', cach: 2, em: 1,
      noi: ['Chú tập nói lời dặn con gái, mới câu đầu đã nghẹn. Hồi nhỏ tan học, chú hay mua nước mía cho nó.', 'Thôi, cho chú gì cũng được.'],
      xin: function () { return true; },
      can: function (L) { return L.co('nuoc_mia'); },
      hieu: ['Nước mía…', 'Ừ. Chú biết phải nói gì với nó rồi.'],
      dxin: 'Ngon. Để chú tập lại từ đầu.', lech: 'Khụ! Hết nghẹn vì buồn, giờ nghẹn vì ly này.',
      so: { hieu: 'Lời dặn con của chú Bảy bắt đầu bằng ly nước mía.', xin: 'Chú Bảy tập lời dặn con chín lần, chín lần nghẹn.', lech: 'Chú Bảy uống xong ho sặc sụa, quên luôn lời dặn.' } },
    { luc: 'sang', cach: 0,
      noi: ['Hôm nay cưới rồi! Chú mặc đồ vest, đi đứng cứng ngắc.', 'Cho chú ly đỏ đỏ lấy hên!'],
      xin: function (L) { return L.co('dau', 'dua_hau', 'sting', 'man', 'thanh_long') && !L.co('ca_phe', 'ca_cao', 'cola', 'milo'); },
      can: function (L) { return L.co('dau', 'dua_hau', 'sting', 'man', 'thanh_long') && !L.co('ca_phe', 'ca_cao', 'cola', 'milo'); },
      hieu: ['Đỏ như vầy mới là đám cưới!', 'Chú không khóc đâu. Bụi bay vô mắt thôi.'],
      dxin: '', lech: 'Hổng đỏ, mà mặt chú đỏ là đủ rồi!',
      so: { hieu: 'Chú Bảy nâng ly đỏ, dắt con gái đi hết con hẻm.', lech: 'Chú Bảy dắt con gái đi hết con hẻm, mặt đỏ bừng.' } }
    ],
    ket: {
      a: { ten: 'Thiệp cưới', vat: 'bay_a', chu: 'Chú Bảy đưa tấm thiệp cưới viết tay tên quán, xếp ngồi bàn nhà gái.' },
      b: { ten: 'Chùm chìa khoá', vat: 'bay_b', chu: 'Chú Bảy gửi chùm chìa khoá xe cũ. Con rể mới sắm cho chú chiếc khác.' },
      c: { ten: 'Cái nón bảo hiểm', vat: 'bay_c', chu: 'Chú Bảy để lại cái nón bảo hiểm dư, ai đi đường quên nón thì mượn.' }
    } },

  { id: 'hai', ten: 'Bà Hai', cust: 12, bat: 7, lan: [
    { luc: 'sang', cach: 2,
      noi: ['Bà bán xôi đầu hẻm. Dạo này hay quên, nãy thối nhầm tiền hai người liền.', 'Cho bà cái ly… ly gì vàng vàng, có trứng đánh bông đó.'],
      xin: function (L) { return L.co('trung', 'banh_flan'); },
      can: function (L) { return L.co('trung', 'banh_flan'); },
      hieu: ['Đúng nó! Hồi trẻ ông nhà bà hay mua.', 'Bà quên nhiều thứ, mà vị này thì nhớ.'],
      dxin: '', lech: 'Phải ly này không ta? Bà cũng quên rồi.',
      so: { hieu: 'Bà Hai nhớ ra ly nước của những ngày còn trẻ.', lech: 'Bà Hai uống xong vẫn không nhớ ra ly mình tìm.' } },
    { luc: 'trua', cach: 2,
      noi: ['Đường trong máu bà cao, bác sĩ cấm chè. Mà bà nấu chè bốn chục năm rồi, nhớ cái nhai nhai.', 'Lén cho bà ly thật ngọt đi!'],
      xin: function (L) { return L.ngot; },
      can: function (L) { return !L.ngot && L.tag('topping', 'starchy'); },
      hieu: ['Không ngọt mà sao ngon vậy?', 'Nhai nhai y như chè. Khỏi phải lén ai hết!'],
      dxin: 'Ngọt thấu trời! …Đỡ bà ngồi xuống cái.', lech: 'Lạt nhách. Bà về nhìn nồi chè cho đỡ nhớ.',
      so: { hieu: 'Bà Hai có ly để nhai mà không lo đường.', xin: 'Bà Hai uống lén ly ngọt, chóng mặt cả buổi trưa.', lech: 'Bà Hai về ngồi nhìn nồi chè.' } },
    { luc: 'chieu', cach: 2, em: 1,
      noi: ['Bà đi chợ mà quên mất đường về. Chỉ nhớ nhà trồng sả với gừng, gió lên là thơm cả ngõ.', 'Cho bà ly nước lọc, bà ngồi nhớ từ từ.'],
      xin: function (L) { return L.co('nuoc_loc') && L.ids.length <= 2; },
      can: function (L) { return L.co('sa', 'gung'); },
      hieu: ['Mùi này…', 'Nhớ rồi! Nhà bà cuối hẻm, có giàn hoa giấy.'],
      dxin: 'Mát. Để bà ngồi thêm chút, coi có ai quen đi ngang.', lech: 'Cảm ơn con. Bà vẫn chưa nhớ ra.',
      so: { hieu: 'Bà Hai theo mùi sả gừng mà nhớ ra đường về.', xin: 'Bà Hai ngồi tới tối, bé Na đi ngang mới dắt về.', lech: 'Bà Hai ngồi tới tối, chú Bảy chở về không lấy tiền.' } },
    { luc: 'toi', cach: 2,
      noi: ['Có ông già ngày nào cũng mua hai gói xôi mà ăn có một. Rồi ngồi một mình với ấm trà.', 'Bà tính đem cho ổng ly nước. Chắc cà phê ha?'],
      xin: function (L) { return L.co('ca_phe'); },
      can: function (L) { return L.tag('tea') && !L.co('ca_phe'); },
      hieu: ['Trà hả? Ừ, sao bà không nghĩ ra.', 'Bà ghi vô lòng bàn tay rồi: trà, ông Sáu.'],
      dxin: 'Rồi, bà đem qua. Mà ổng nói ổng không uống cà phê…', lech: 'Để bà đem qua thử. Hên xui.',
      so: { hieu: 'Bà Hai đem trà cho ông Sáu. Hai người ngồi tới lúc tắt đèn.', xin: 'Bà Hai đem cà phê cho ông Sáu. Ông uống hết, thức tới sáng.', lech: 'Bà Hai đem qua một ly lạ. Ông Sáu cười rung cả râu.' } },
    { luc: 'sang', cach: 0,
      noi: ['Bữa nay bà dạy ông… ông gì đó nấu chè. Ổng đổ nguyên hũ đường!', 'Bà quên tên ổng, mà nhớ ổng thích trà có hoa. Cho bà y vậy.'],
      xin: function (L) { return L.tag('floral'); },
      can: function (L) { return L.tag('floral'); },
      hieu: ['Đúng rồi, trà có hoa.', 'Ông Sáu! Đó, bà nhớ ra tên ổng rồi.'],
      dxin: '', lech: 'Không phải. Mà thôi, ổng uống gì cũng khen.',
      so: { hieu: 'Bà Hai nhìn bông hoa trong ly, nhớ ra tên ông Sáu.', lech: 'Bà Hai gọi ông Sáu là ông Bảy, ông vẫn dạ.' } }
    ],
    ket: {
      a: { ten: 'Cuốn sổ nhớ', vat: 'hai_a', chu: 'Bà Hai để lại cuốn sổ ghi mọi thứ bà sợ quên. Trang đầu là tên quán này.' },
      b: { ten: 'Gói xôi lá chuối', vat: 'hai_b', chu: 'Sáng nào trên quầy cũng có một gói xôi còn ấm. Bà Hai quên là hôm qua đã cho rồi.' },
      c: { ten: 'Cái giỏ đi chợ', vat: 'hai_c', chu: 'Bà Hai gửi nhờ cái giỏ đi chợ. Quên lấy cũng được, miễn nhớ đường tới đây.' }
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
