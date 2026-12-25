/* Pha chế thức uống: dữ liệu nguyên liệu, công thức, khách và luật chấm (không đụng tới giao diện).
   Chạy được cả trong trình duyệt (window.PC) lẫn Node (require) để kiểm tra tự động. */
(function (root) {
  'use strict';

  // kind: liquid (rót vào ly), sweet (tan vào nước), ice, bottom (nằm đáy: trân châu, thạch), top (kem phủ trên), garnish (trang trí miệng ly)
  // amt: lượng nước khi rót (để trộn màu); cost: giá mua ở chợ (0 = có sẵn)
  var ING = [
    { id: 'tra_xanh',   name: 'Trà xanh',   cat: 'nen',  kind: 'liquid', color: '#a9c95f', amt: 3,   cost: 0 },
    { id: 'ca_phe',     name: 'Cà phê',     cat: 'nen',  kind: 'liquid', color: '#4a2812', amt: 2,   cost: 0 },
    { id: 'sua_tuoi',   name: 'Sữa tươi',   cat: 'nen',  kind: 'liquid', color: '#f6f2e8', amt: 3,   cost: 0 },
    { id: 'nuoc_cam',   name: 'Nước cam',   cat: 'nen',  kind: 'liquid', color: '#f7941d', amt: 3,   cost: 0 },
    { id: 'nuoc_chanh', name: 'Nước chanh', cat: 'nen',  kind: 'liquid', color: '#e4ec8c', amt: 2.6, cost: 0, tint: 0.4 },
    { id: 'tra_den',    name: 'Hồng trà',   cat: 'nen',  kind: 'liquid', color: '#b5541f', amt: 3,   cost: 20 },
    { id: 'nuoc_dua',   name: 'Nước dừa',   cat: 'nen',  kind: 'liquid', color: '#eef1dc', amt: 3,   cost: 25 },
    { id: 'ca_cao',     name: 'Ca cao',     cat: 'nen',  kind: 'liquid', color: '#6a3b24', amt: 2.6, cost: 30 },
    { id: 'sua_chua',   name: 'Sữa chua',   cat: 'nen',  kind: 'liquid', color: '#fbf5ea', amt: 3,   cost: 35 },
    { id: 'dau',        name: 'Dâu tây',    cat: 'qua',  kind: 'liquid', color: '#e2344f', amt: 2.2, cost: 35 },
    { id: 'dua_hau',    name: 'Dưa hấu',    cat: 'qua',  kind: 'liquid', color: '#ff5b6b', amt: 3,   cost: 30 },
    { id: 'bac_ha',     name: 'Bạc hà',     cat: 'qua',  kind: 'garnish', color: '#3fae5a', cost: 25 },
    { id: 'gung',       name: 'Gừng',       cat: 'qua',  kind: 'garnish', color: '#e3c06a', cost: 25 },
    { id: 'sa',         name: 'Sả',         cat: 'qua',  kind: 'garnish', color: '#c4d67a', cost: 30 },
    { id: 'dao',        name: 'Đào',        cat: 'qua',  kind: 'garnish', color: '#ffb27a', cost: 40 },
    { id: 'duong',      name: 'Đường',      cat: 'vi',   kind: 'sweet',  color: '#ffffff', cost: 0 },
    { id: 'sua_dac',    name: 'Sữa đặc',    cat: 'vi',   kind: 'liquid', color: '#f1dfb4', amt: 1.2, cost: 0 },
    { id: 'mat_ong',    name: 'Mật ong',    cat: 'vi',   kind: 'liquid', color: '#e9a31a', amt: 0.9, cost: 20 },
    { id: 'muoi',       name: 'Muối',       cat: 'vi',   kind: 'sweet',  color: '#e9eef2', cost: 20 },
    { id: 'da',         name: 'Đá',         cat: 'them', kind: 'ice',    color: '#dff4ff', cost: 0 },
    { id: 'tran_chau',  name: 'Trân châu',  cat: 'them', kind: 'bottom', color: '#2c1a12', cost: 35 },
    { id: 'thach',      name: 'Thạch dừa',  cat: 'them', kind: 'bottom', color: '#f3f1e2', cost: 35 },
    { id: 'kem',        name: 'Kem tươi',   cat: 'them', kind: 'top',    color: '#fffaf0', cost: 35 },
    // thêm 12/12: nguyên liệu từ các món phổ biến ở quán nước Việt Nam
    { id: 'matcha',     name: 'Matcha',     cat: 'nen',  kind: 'liquid', color: '#7fae3c', amt: 2.4, cost: 0 },
    { id: 'rau_ma',     name: 'Rau má',     cat: 'nen',  kind: 'liquid', color: '#5c9e3f', amt: 3,   cost: 0 },
    { id: 'nuoc_mia',   name: 'Nước mía',   cat: 'nen',  kind: 'liquid', color: '#dcd28c', amt: 3,   cost: 0 },
    { id: 'cot_dua',    name: 'Cốt dừa',    cat: 'nen',  kind: 'liquid', color: '#fbf7ec', amt: 1.6, cost: 0 },
    { id: 'bo',         name: 'Bơ',         cat: 'qua',  kind: 'liquid', color: '#b5cf6a', amt: 2.6, cost: 0 },
    { id: 'xoai',       name: 'Xoài',       cat: 'qua',  kind: 'liquid', color: '#ffb81f', amt: 2.6, cost: 0 },
    { id: 'chanh_day',  name: 'Chanh dây',  cat: 'qua',  kind: 'liquid', color: '#f3b52f', amt: 2,   cost: 0 },
    { id: 'tac',        name: 'Tắc',        cat: 'qua',  kind: 'liquid', color: '#ffa733', amt: 1.6, cost: 0 },
    { id: 'me',         name: 'Me',         cat: 'qua',  kind: 'liquid', color: '#9a5a2c', amt: 2,   cost: 0 },
    { id: 'vai',        name: 'Vải',        cat: 'qua',  kind: 'bottom', color: '#f6f1e4', cost: 0 },
    { id: 'que',        name: 'Quế',        cat: 'vi',   kind: 'garnish', color: '#8b4a2b', cost: 0 },
    { id: 'trung',      name: 'Kem trứng',  cat: 'them', kind: 'top',    color: '#f4d98a', cost: 0 },
    { id: 'dau_xanh',   name: 'Đậu xanh',   cat: 'them', kind: 'bottom', color: '#e9c75a', cost: 0 },
    { id: 'suong_sao',  name: 'Sương sáo',  cat: 'them', kind: 'bottom', color: '#2a2622', cost: 0 },
    { id: 'sting',      name: 'Sting',      cat: 'ga',   kind: 'liquid', color: '#d81e2c', amt: 2.4,   cost: 0 },
    { id: 'soda',       name: 'Soda',       cat: 'ga',   kind: 'liquid', color: '#e2f4fa', amt: 3,   cost: 0, tint: 0.12 },
    { id: 'cola',       name: 'Cola',       cat: 'ga',   kind: 'liquid', color: '#3a1a10', amt: 3,   cost: 0 },
    { id: 'nuoc_loc',   name: 'Nước lọc',   cat: 'nen',  kind: 'liquid', color: '#eef8fc', amt: 3,   cost: 0, tint: 0.3 },
    { id: 'yakult',     name: 'Yakult',     cat: 'nen',  kind: 'liquid', color: '#f3e4bf', amt: 2,   cost: 0 },
    { id: 'khoai_mon',  name: 'Khoai môn',  cat: 'nen',  kind: 'liquid', color: '#a77fd6', amt: 2.6,   cost: 0 },
    { id: 'dau_biec',   name: 'Hoa đậu biếc', cat: 'nen', kind: 'liquid', color: '#3550c8', amt: 1.6, cost: 0 },
    { id: 'dua',        name: 'Dứa',        cat: 'qua',  kind: 'liquid', color: '#f8d24a', amt: 2.4, cost: 0 },
    { id: 'mang_cau',   name: 'Mãng cầu',   cat: 'qua',  kind: 'liquid', color: '#e6eecb', amt: 2.4, cost: 0 },
    { id: 'sau_rieng',  name: 'Sầu riêng',  cat: 'qua',  kind: 'liquid', color: '#f5e17a', amt: 2.4, cost: 0 },
    { id: 'viet_quat',  name: 'Việt quất',  cat: 'qua',  kind: 'liquid', color: '#4a3a8c', amt: 1.8, cost: 0 },
    { id: 'man',        name: 'Mận',        cat: 'qua',  kind: 'liquid', color: '#b3304e', amt: 2,   cost: 0 },
    { id: 'hanh_la',    name: 'Hành lá',    cat: 'qua',  kind: 'garnish', color: '#4fae3c', cost: 0 },
    { id: 'ot',         name: 'Ớt',         cat: 'vi',   kind: 'garnish', color: '#e0262b', cost: 0 },
    { id: 'xi_muoi',    name: 'Xí muội',    cat: 'vi',   kind: 'bottom', color: '#8a2f2a', cost: 0 },
    { id: 'com',        name: 'Cốm',        cat: 'them', kind: 'bottom', color: '#9cc64a', cost: 0 },
    { id: 'nha_dam',    name: 'Nha đam',    cat: 'them', kind: 'bottom', color: '#eef6e6', cost: 0 },
    { id: 'hat_chia',   name: 'Hạt chia',   cat: 'them', kind: 'bottom', color: '#3a3532', cost: 0 },
    { id: 'cheese',     name: 'Kem phô mai', cat: 'them', kind: 'top',   color: '#fbecc0', cost: 0 },
    { id: 'tra_olong',  name: 'Trà ô long', cat: 'nen',  kind: 'liquid', color: '#d48c3b', amt: 2.6, cost: 0 },
    { id: 'sua_dau_nanh', name: 'Sữa đậu nành', cat: 'nen', kind: 'liquid', color: '#f4edd8', amt: 3, cost: 0 },
    { id: 'thanh_long', name: 'Thanh long', cat: 'qua',  kind: 'liquid', color: '#d6336c', amt: 2,   cost: 0 },
    { id: 'oi',         name: 'Ổi hồng',    cat: 'qua',  kind: 'liquid', color: '#f48a94', amt: 2,   cost: 0 },
    { id: 'mit',        name: 'Mít',        cat: 'qua',  kind: 'bottom', color: '#f7c948', cost: 0 },
    { id: 'duong_den',  name: 'Đường đen',  cat: 'vi',   kind: 'liquid', color: '#5c2c16', amt: 1.4, cost: 0 },
    { id: 'hat_sen',    name: 'Hạt sen',    cat: 'them', kind: 'bottom', color: '#f5e8c7', cost: 0 },
    { id: 'banh_flan',  name: 'Bánh flan',  cat: 'them', kind: 'top',    color: '#f2c652', cost: 0 },
    { id: 'oreo',       name: 'Vụn Oreo',   cat: 'them', kind: 'top',    color: '#2b2726', cost: 0 },
    { id: 'milo',       name: 'Milo',       cat: 'nen',  kind: 'liquid', color: '#5a3222', amt: 2.6, cost: 0 },
    { id: 'dua_luoi',   name: 'Dưa lưới',   cat: 'qua',  kind: 'liquid', color: '#9be070', amt: 2,   cost: 0 },
    { id: 'mang_cut',   name: 'Măng cụt',   cat: 'qua',  kind: 'bottom', color: '#f6f2ea', cost: 0 },
    { id: 'hoa_cuc',    name: 'Hoa cúc',    cat: 'qua',  kind: 'garnish', color: '#f5d142', cost: 0 },
    { id: 'nep_cam',    name: 'Nếp cẩm',    cat: 'them', kind: 'bottom', color: '#4b1d3f', cost: 0 },
    { id: 'tau_hu',     name: 'Tàu hũ',     cat: 'them', kind: 'bottom', color: '#faf6eb', cost: 0 }
  ];
  var CATS = [['nen', 'Nền'], ['ga', 'Có ga'], ['qua', 'Quả & lá'], ['vi', 'Vị'], ['them', 'Thêm']];
  var BY = {};
  ING.forEach(function (g) { BY[g.id] = g; });
  // Tag tính chất của từng nguyên liệu, chỉ dùng trong code để lọc và chấm điểm (không hiện ra màn hình)
  var TAGS = {
    tra_xanh: 'tea caffeine green', ca_phe: 'coffee bitter caffeine', sua_tuoi: 'dairy milk', nuoc_cam: 'fruit citrus',
    nuoc_chanh: 'fruit citrus acid', tra_den: 'tea caffeine', nuoc_dua: 'coconut cooling', ca_cao: 'chocolate bitter',
    sua_chua: 'dairy ferment cooling', matcha: 'tea caffeine green', rau_ma: 'herbal green cooling', nuoc_mia: 'sweet cane',
    cot_dua: 'coconut creamy', nuoc_loc: 'plain', yakult: 'dairy ferment', khoai_mon: 'starchy creamy', dau_biec: 'floral',
    dau: 'fruit berry', dua_hau: 'fruit cooling', bo: 'fruit starchy creamy', xoai: 'fruit tropical', chanh_day: 'fruit acid tropical',
    tac: 'fruit citrus acid', me: 'fruit acid', dua: 'fruit acid tropical', mang_cau: 'fruit tropical', sau_rieng: 'fruit pungent creamy',
    viet_quat: 'fruit berry', man: 'fruit acid', bac_ha: 'herb fresh', gung: 'herb warm spicy', sa: 'herb warm', dao: 'fruit',
    hanh_la: 'herb savory pungent', duong: 'sweet', muoi: 'salty savory', sua_dac: 'dairy milk sweet', mat_ong: 'sweet',
    da: 'ice', tran_chau: 'topping chewy', thach: 'topping chewy', dau_xanh: 'topping starchy', suong_sao: 'topping cooling',
    com: 'topping starchy', nha_dam: 'topping cooling', hat_chia: 'topping', kem: 'dairy cream', trung: 'cream egg',
    cheese: 'dairy cream', vai: 'fruit', que: 'herb warm spice', ot: 'spicy savory', sting: 'fizzy caffeine sweet',
    soda: 'fizzy', cola: 'fizzy caffeine sweet', xi_muoi: 'salty acid',
    tra_olong: 'tea caffeine', sua_dau_nanh: 'soy creamy', thanh_long: 'fruit tropical', oi: 'fruit tropical',
    mit: 'fruit tropical starchy', duong_den: 'sweet', hat_sen: 'topping starchy', banh_flan: 'topping egg sweet', oreo: 'topping chocolate',
    milo: 'chocolate milk sweet', dua_luoi: 'fruit cooling', mang_cut: 'fruit tropical', hoa_cuc: 'floral herbal cooling',
    nep_cam: 'topping starchy chewy', tau_hu: 'topping soy creamy'
  };
  ING.forEach(function (g) { g.tags = (TAGS[g.id] || '').split(' ').filter(Boolean); });
  function withTag(t) { return ING.filter(function (g) { return g.tags.indexOf(t) >= 0; }).map(function (g) { return g.id; }); }

  // Công thức: đúng bộ nguyên liệu (không kể thứ tự). hint: lời khách tả khi chưa biết tên món.
  var R = function (id, name, ings, hint) { return { id: id, name: name, ings: ings, hint: hint }; };
  var RECIPES = [
    R('tra_da', 'Trà đá', ['tra_xanh', 'da'], 'Một ly trà mát, không cần gì thêm.'),
    R('cf_den', 'Cà phê đen đá', ['ca_phe', 'da'], 'Cà phê đậm, không sữa, có đá.'),
    R('cf_sua', 'Cà phê sữa đá', ['ca_phe', 'sua_dac', 'da'], 'Cà phê ngọt béo, uống lạnh.'),
    R('chanh_da', 'Nước chanh đá', ['nuoc_chanh', 'duong', 'da'], 'Chua chua ngọt ngọt, thật mát.'),
    R('cam_vat', 'Nước cam', ['nuoc_cam', 'da'], 'Nước cam mát, giữ nguyên vị quả.'),
    R('tra_chanh', 'Trà chanh', ['tra_xanh', 'nuoc_chanh', 'duong', 'da'], 'Trà mát có vị chua ngọt, uống ở góc phố.'),
    R('bac_xiu', 'Bạc xỉu', ['ca_phe', 'sua_dac', 'sua_tuoi', 'da'], 'Nhiều sữa, chỉ một chút cà phê thôi.'),
    R('cf_nong', 'Cà phê sữa nóng', ['ca_phe', 'sua_dac'], 'Cà phê ngọt béo, nhưng đừng cho đá nhé.'),
    R('sua_cam', 'Sữa cam', ['nuoc_cam', 'sua_tuoi', 'duong', 'da'], 'Vị cam pha với sữa, ngọt dịu, có đá.'),
    R('tra_xanh_sua', 'Trà xanh sữa', ['tra_xanh', 'sua_tuoi', 'duong', 'da'], 'Trà xanh béo vị sữa, ngọt nhẹ, mát lạnh.'),
    R('sua_da', 'Sữa tươi đá', ['sua_tuoi', 'duong', 'da'], 'Ly sữa mát, thêm chút ngọt.'),
    R('cam_chanh', 'Cam chanh', ['nuoc_cam', 'nuoc_chanh', 'duong', 'da'], 'Hai loại quả chua pha chung cho tỉnh người.'),
    R('chanh_nong', 'Chanh nóng', ['nuoc_chanh', 'duong'], 'Chanh ngọt ấm bụng, không đá.'),
    R('hong_tra', 'Hồng trà đá', ['tra_den', 'da'], 'Trà màu hổ phách, mát lạnh.'),
    R('tra_sua', 'Trà sữa', ['tra_den', 'sua_tuoi', 'duong', 'da'], 'Trà màu hổ phách pha sữa, ngọt vừa.'),
    R('tra_sua_tc', 'Trà sữa trân châu', ['tra_den', 'sua_tuoi', 'duong', 'tran_chau', 'da'], 'Trà sữa có hạt dai dai dưới đáy ly.'),
    R('tra_sua_thach', 'Trà sữa thạch dừa', ['tra_den', 'sua_tuoi', 'duong', 'thach', 'da'], 'Trà sữa có miếng giòn giòn trong ly.'),
    R('tra_dao', 'Trà đào', ['tra_den', 'dao', 'duong', 'da'], 'Trà hổ phách thơm mùi quả mùa hè, có miếng quả.'),
    R('tra_dao_cam_sa', 'Trà đào cam sả', ['tra_den', 'dao', 'nuoc_cam', 'sa', 'da'], 'Trà có quả đào, thêm cam và mùi sả thơm.'),
    R('tra_gung', 'Trà gừng mật ong', ['tra_den', 'gung', 'mat_ong'], 'Trà ấm, cay nhẹ, ngọt bằng mật ong.'),
    R('hong_tra_chanh', 'Hồng trà chanh mật ong', ['tra_den', 'nuoc_chanh', 'mat_ong', 'da'], 'Trà hổ phách chua nhẹ, ngọt mật ong, có đá.'),
    R('cam_mat_ong', 'Cam mật ong', ['nuoc_cam', 'mat_ong', 'da'], 'Nước cam ngọt bằng mật ong.'),
    R('sua_mat_ong', 'Sữa nóng mật ong', ['sua_tuoi', 'mat_ong'], 'Ly sữa ấm ngọt thơm trước khi ngủ.'),
    R('chanh_gung', 'Chanh gừng mật ong', ['nuoc_chanh', 'gung', 'mat_ong'], 'Ấm cổ: chua, cay nhẹ và ngọt mật.'),
    R('chanh_bac_ha', 'Chanh bạc hà', ['nuoc_chanh', 'bac_ha', 'duong', 'da'], 'Thứ gì mát lạnh, có chanh và lá thơm.'),
    R('dua_hau_bac_ha', 'Dưa hấu bạc hà', ['dua_hau', 'bac_ha', 'da'], 'Nước quả đỏ mát lạnh, thêm lá the the.'),
    R('tra_bac_ha', 'Trà xanh bạc hà', ['tra_xanh', 'bac_ha', 'mat_ong', 'da'], 'Trà xanh the mát, ngọt mật ong.'),
    R('cf_muoi', 'Cà phê muối', ['ca_phe', 'sua_dac', 'kem', 'muoi', 'da'], 'Cà phê có lớp kem mằn mặn ở trên.'),
    R('chanh_muoi', 'Chanh muối', ['nuoc_chanh', 'muoi', 'duong', 'da'], 'Chanh mằn mặn ngọt ngọt, giải khát.'),
    R('dua_tuoi', 'Nước dừa tươi', ['nuoc_dua', 'da'], 'Nước của quả xanh, trong và ngọt mát.'),
    R('cf_dua', 'Cà phê dừa', ['ca_phe', 'nuoc_dua', 'sua_dac', 'da'], 'Cà phê thơm vị dừa, béo ngọt.'),
    R('dua_thach', 'Dừa thạch', ['nuoc_dua', 'thach', 'da'], 'Nước dừa có miếng giòn giòn.'),
    R('tra_xanh_kem', 'Trà xanh kem', ['tra_xanh', 'sua_tuoi', 'kem'], 'Trà xanh sữa, phủ một lớp kem trắng.'),
    R('socola_kem', 'Sô-cô-la kem', ['ca_cao', 'sua_tuoi', 'kem'], 'Vị đắng ngọt nâu sẫm, phủ kem trắng.'),
    R('cacao_sua', 'Ca cao sữa nóng', ['ca_cao', 'sua_tuoi', 'duong'], 'Ly nâu ấm áp vị sữa, không đá.'),
    R('cacao_da', 'Ca cao sữa đá', ['ca_cao', 'sua_dac', 'da'], 'Ca cao ngọt béo, mát lạnh.'),
    R('sinh_to_dau', 'Sinh tố dâu', ['dau', 'sua_tuoi', 'duong', 'da'], 'Màu hồng, vị quả đỏ và sữa.'),
    R('sua_chua_dau', 'Sữa chua dâu', ['dau', 'sua_chua', 'mat_ong'], 'Chua dịu, có quả đỏ, ngọt mật ong.'),
    R('ep_dua_hau', 'Nước ép dưa hấu', ['dua_hau', 'da'], 'Nước quả đỏ mọng, mát lạnh.'),
    R('sua_chua_da', 'Sữa chua đánh đá', ['sua_chua', 'sua_dac', 'da'], 'Chua chua béo béo, có đá.'),
    R('sua_chua_tc', 'Sữa chua trân châu', ['sua_chua', 'tran_chau', 'sua_dac', 'da'], 'Sữa chua mát có hạt dai dai.'),
    R('sua_tuoi_tc', 'Sữa tươi trân châu', ['sua_tuoi', 'tran_chau', 'duong', 'da'], 'Sữa mát có hạt dai dai, không trà.'),
    R('tra_sa', 'Trà sả mật ong', ['tra_xanh', 'sa', 'mat_ong', 'da'], 'Trà xanh thơm mùi sả, ngọt mật.'),
    // thêm 12/12: món sưu tầm từ thực đơn quán nước, trà sữa, sinh tố
    R('st_bo', 'Sinh tố bơ', ['bo', 'sua_dac', 'sua_tuoi', 'da'], 'Món xanh xanh béo ngậy, thêm sữa đặc với sữa tươi.'),
    R('st_bo_sc', 'Sinh tố bơ sữa chua', ['bo', 'sua_chua', 'mat_ong', 'da'], 'Bơ béo trộn sữa chua chua chua, ngọt nhẹ mật ong.'),
    R('st_bo_cf', 'Sinh tố bơ cà phê', ['bo', 'ca_phe', 'sua_dac', 'da'], 'Bơ béo mà thoang thoảng vị cà phê đắng.'),
    R('st_xoai', 'Sinh tố xoài', ['xoai', 'sua_dac', 'sua_tuoi', 'da'], 'Món vàng ươm mùi xoài chín, béo vị sữa.'),
    R('sc_xoai', 'Sữa chua xoài', ['xoai', 'sua_chua', 'mat_ong'], 'Xoài thơm với sữa chua, không cần đá.'),
    R('xoai_cd', 'Xoài chanh dây', ['xoai', 'chanh_day', 'duong', 'da'], 'Hai loại quả vàng, một ngọt một chua.'),
    R('tra_xoai', 'Trà xoài', ['tra_xanh', 'xoai', 'duong', 'da'], 'Trà mát có vị xoài chín.'),
    R('matcha_latte', 'Matcha latte', ['matcha', 'sua_tuoi', 'duong', 'da'], 'Màu xanh lá với sữa tươi, mát lạnh.'),
    R('matcha_nong', 'Matcha sữa nóng', ['matcha', 'sua_tuoi', 'duong'], 'Ly xanh lá ấm áp, có sữa, không đá.'),
    R('matcha_kem', 'Matcha kem', ['matcha', 'sua_tuoi', 'kem'], 'Xanh lá, sữa, phủ một lớp kem bông.'),
    R('matcha_tc', 'Trà sữa matcha trân châu', ['matcha', 'sua_tuoi', 'duong', 'tran_chau', 'da'], 'Trà sữa màu xanh lá, có hạt dai dai.'),
    R('tra_vai', 'Trà vải', ['tra_den', 'vai', 'duong', 'da'], 'Hồng trà có quả trắng tròn ngọt thơm.'),
    R('cd_da', 'Nước chanh dây', ['chanh_day', 'duong', 'da'], 'Nước quả vàng chua chua, thêm đường.'),
    R('cd_mo', 'Chanh dây mật ong', ['chanh_day', 'mat_ong', 'da'], 'Quả chua vàng với mật ong, mát lạnh.'),
    R('tra_cd', 'Trà chanh dây', ['tra_xanh', 'chanh_day', 'duong', 'da'], 'Trà mát có vị chanh dây chua ngọt.'),
    R('tra_tac', 'Trà tắc', ['tra_xanh', 'tac', 'duong', 'da'], 'Trà với quả nhỏ màu cam chua chua, quán vỉa hè hay bán.'),
    R('mia', 'Nước mía', ['nuoc_mia', 'da'], 'Nước ép từ cây mía, ngọt tự nhiên.'),
    R('mia_tac', 'Nước mía tắc', ['nuoc_mia', 'tac', 'da'], 'Nước mía có thêm vị quả nhỏ chua chua.'),
    R('rau_ma', 'Rau má đá', ['rau_ma', 'duong', 'da'], 'Nước lá xanh mát, thêm chút đường.'),
    R('rau_ma_dx', 'Rau má đậu xanh', ['rau_ma', 'dau_xanh', 'duong', 'da'], 'Nước lá xanh có hạt đậu bùi bùi.'),
    R('rau_ma_dua', 'Rau má sữa dừa', ['rau_ma', 'cot_dua', 'duong', 'da'], 'Nước lá xanh béo béo vị dừa.'),
    R('sua_dx', 'Sữa đậu xanh', ['dau_xanh', 'sua_tuoi', 'duong', 'da'], 'Sữa tươi với đậu bùi bùi.'),
    R('cf_cot_dua', 'Cà phê cốt dừa', ['ca_phe', 'cot_dua', 'sua_dac', 'da'], 'Cà phê béo ngậy vị cốt dừa.'),
    R('cf_trung', 'Cà phê trứng', ['ca_phe', 'trung', 'sua_dac'], 'Cà phê nóng phủ lớp kem vàng bông mềm.'),
    R('ca_cao_trung', 'Ca cao trứng', ['ca_cao', 'trung', 'sua_dac'], 'Ca cao nóng phủ lớp kem vàng bông mềm.'),
    R('suong_sao', 'Sương sáo nước cốt dừa', ['suong_sao', 'cot_dua', 'sua_dac', 'da'], 'Thạch đen mát lạnh với nước béo trắng.'),
    R('suong_sao_mia', 'Nước mía sương sáo', ['nuoc_mia', 'suong_sao', 'da'], 'Nước mía có thạch đen mát.'),
    R('da_me', 'Đá me', ['me', 'duong', 'da'], 'Nước quả chua màu nâu, ngọt đường.'),
    R('tra_que', 'Trà quế mật ong', ['tra_den', 'que', 'mat_ong'], 'Trà nóng thơm mùi quế, ngọt mật ong.'),
    R('tra_gung_sa', 'Trà gừng sả', ['tra_xanh', 'gung', 'sa'], 'Trà nóng cay cay, thơm sả.'),
    R('cacao_bh', 'Ca cao bạc hà', ['ca_cao', 'sua_tuoi', 'bac_ha', 'da'], 'Ca cao sữa mát lạnh, the the lá xanh.'),
    R('cf_que', 'Cà phê quế', ['ca_phe', 'que', 'sua_dac'], 'Cà phê sữa nóng thơm mùi quế.'),
    R('dua_vai', 'Dừa vải', ['nuoc_dua', 'vai', 'da'], 'Nước dừa mát có quả trắng ngọt thơm.'),
    // Món hot mấy năm gần đây, nước có ga, quán trà sữa
    R('sting_sua', 'Sting sữa', ['sting', 'sua_dac', 'da'], 'Nước tăng lực đỏ pha sữa đặc, món tuổi học trò.'),
    R('yakult_dau', 'Yakult dâu', ['yakult', 'dau', 'da'], 'Sữa chua uống chai nhỏ với dâu, chua ngọt.'),
    R('sc_dua', 'Sữa chua dứa', ['dua', 'sua_chua', 'mat_ong', 'da'], 'Sữa chua mát với quả vàng có mắt, thêm mật ong.'),
    R('tra_dau', 'Trà dâu', ['tra_xanh', 'dau', 'nuoc_chanh', 'duong', 'da'], 'Trà xanh với quả đỏ chấm vàng, chút chanh cho tươi.'),
    R('tra_dua', 'Trà dứa', ['tra_xanh', 'dua', 'nuoc_chanh', 'duong', 'da'], 'Trà xanh với quả vàng nhiều mắt, thêm chút chanh.'),
    R('cola_xm', 'Cola xí muội', ['cola', 'nuoc_chanh', 'xi_muoi', 'da'], 'Nước ngọt đen có ga, thêm chanh và mấy quả ô mai.'),
    R('soda_bh', 'Soda chanh bạc hà', ['soda', 'nuoc_chanh', 'bac_ha', 'duong', 'da'], 'Nước có ga trong vắt, chanh với lá thơm mát lạnh.'),
    R('soda_cd', 'Soda chanh dây', ['soda', 'chanh_day', 'bac_ha', 'duong', 'da'], 'Nước có ga với quả nhiều hạt, cài thêm lá thơm.'),
    R('soda_cm', 'Soda chanh muối', ['soda', 'nuoc_chanh', 'muoi', 'duong', 'da'], 'Nước có ga chua chua mằn mặn.'),
    R('soda_vq', 'Soda việt quất', ['soda', 'viet_quat', 'da'], 'Nước có ga tím sẫm từ quả nhỏ xíu.'),
    R('soda_dau', 'Soda dâu', ['soda', 'dau', 'da'], 'Nước có ga hồng hồng từ quả đỏ chấm vàng.'),
    R('soda_dao', 'Soda đào', ['soda', 'dao', 'da'], 'Nước có ga với miếng quả cam hồng thơm.'),
    R('soda_vai', 'Soda vải', ['soda', 'vai', 'da'], 'Nước có ga với quả trắng ngọt thơm.'),
    R('soda_db', 'Soda hoa đậu biếc', ['soda', 'dau_biec', 'nuoc_chanh', 'da'], 'Ly xanh biếc, thêm chanh vào là đổi màu tím.'),
    R('soda_cam', 'Soda cam mật ong', ['soda', 'nuoc_cam', 'mat_ong', 'da'], 'Nước có ga vị cam, ngọt bằng mật ong.'),
    R('soda_man', 'Soda mận chanh', ['soda', 'man', 'nuoc_chanh', 'da'], 'Nước có ga đỏ chua chua từ quả mận.'),
    R('tra_mang_cau', 'Trà mãng cầu', ['tra_xanh', 'mang_cau', 'duong', 'da'], 'Món trà chua ngọt nổi đình đám năm 2023, quả có gai mềm.'),
    R('tra_chanh_gia', 'Trà chanh giã tay', ['tra_den', 'nuoc_chanh', 'duong', 'da'], 'Hồng trà với chanh giã cho thơm vỏ, uống ở vỉa hè.'),
    R('coco_matcha', 'Coco matcha', ['nuoc_dua', 'matcha', 'kem', 'da'], 'Nước dừa ở dưới, phủ lớp kem trà xanh ở trên.'),
    R('tra_me_ot', 'Trà me muối ớt', ['tra_xanh', 'me', 'muoi', 'ot', 'da'], 'Trà chua của quả nâu, mặn mặn cay cay.'),
    R('ts_hanh', 'Trà sữa hành lá', ['tra_den', 'sua_tuoi', 'tran_chau', 'hanh_la', 'da'], 'Trà sữa trân châu lạ đời, rắc thêm lá hành xanh.'),
    R('tra_man', 'Trà mận', ['tra_xanh', 'man', 'duong', 'da'], 'Trà đỏ chua ngọt kiểu Hà Nội từ quả mận.'),
    R('ts_com', 'Trà sữa cốm', ['tra_den', 'sua_tuoi', 'com', 'duong', 'da'], 'Trà sữa thơm mùi lúa non, có hạt xanh dẻo.'),
    R('ts_khoai', 'Trà sữa khoai môn', ['tra_den', 'sua_tuoi', 'khoai_mon', 'duong', 'da'], 'Trà sữa tim tím, béo bùi vị củ.'),
    R('sua_khoai', 'Sữa tươi khoai môn', ['sua_tuoi', 'khoai_mon', 'duong', 'da'], 'Sữa tươi tim tím, không có trà.'),
    R('ts_cheese', 'Trà sữa kem phô mai', ['tra_den', 'sua_tuoi', 'duong', 'cheese', 'da'], 'Trà sữa phủ lớp kem mằn mặn béo ngậy.'),
    R('ts_trung', 'Trà sữa kem trứng', ['tra_den', 'sua_tuoi', 'trung', 'duong', 'da'], 'Trà sữa đá phủ lớp kem vàng như món cà phê Hà Nội.'),
    R('tra_dau_cheese', 'Trà dâu kem phô mai', ['tra_xanh', 'dau', 'duong', 'cheese', 'da'], 'Trà quả đỏ phủ kem mằn mặn béo.'),
    R('matcha_dau', 'Matcha dâu', ['matcha', 'sua_tuoi', 'dau', 'da'], 'Ly ba lớp đỏ, trắng, xanh đang rất được ưa chuộng.'),
    R('matcha_xoai', 'Matcha xoài', ['matcha', 'sua_tuoi', 'xoai', 'da'], 'Trà xanh sữa với quả vàng thơm.'),
    R('dua_nha_dam', 'Nước dừa nha đam', ['nuoc_dua', 'nha_dam', 'da'], 'Nước dừa mát có những miếng trong veo giòn giòn.'),
    R('dua_tac', 'Dừa tắc', ['nuoc_dua', 'tac', 'duong', 'da'], 'Nước dừa mát ngọt, thêm chút chua thơm của quả nhỏ màu cam.'),
    R('tra_tac_xm', 'Trà tắc xí muội', ['tra_xanh', 'tac', 'xi_muoi', 'duong', 'da'], 'Trà mát chua ngọt, có vị mằn mặn thơm thơm của ô mai.'),
    R('tra_yakult', 'Trà xanh Yakult', ['tra_xanh', 'yakult', 'duong', 'da'], 'Trà xanh pha cùng sữa chua uống chai nhỏ, chua ngọt dịu.'),
    R('sua_tc_trung', 'Sữa tươi trân châu kem trứng', ['sua_tuoi', 'tran_chau', 'duong', 'trung', 'da'], 'Sữa tươi có hạt dai dai ở đáy, trên mặt phủ lớp kem vàng béo ngậy.'),
    R('ts_suong_sao', 'Trà sữa sương sáo', ['tra_den', 'sua_tuoi', 'suong_sao', 'duong', 'da'], 'Trà sữa màu hổ phách, có những miếng thạch đen mềm mát dưới đáy.'),
    R('rau_ma_dx_dua', 'Rau má đậu xanh sữa dừa', ['rau_ma', 'dau_xanh', 'cot_dua', 'duong', 'da'], 'Nước lá xanh vừa bùi vị đậu vừa béo thơm nước cốt dừa.'),
    R('sua_dau_biec_tc', 'Sữa tươi hoa đậu biếc trân châu', ['dau_biec', 'sua_tuoi', 'duong', 'tran_chau', 'da'], 'Ly sữa màu xanh lam bắt mắt, có hạt đen dai dai bên dưới.'),
    R('tra_dau_biec', 'Trà hoa đậu biếc chanh mật ong', ['tra_xanh', 'dau_biec', 'nuoc_chanh', 'mat_ong', 'da'], 'Trà màu tím mộng mơ, chua nhẹ và ngọt mùi mật ong.'),
    R('matcha_cheese', 'Matcha kem phô mai', ['matcha', 'sua_tuoi', 'duong', 'cheese', 'da'], 'Trà xanh sữa mát lạnh, phủ lớp kem mằn mặn béo ngậy ở trên.'),
    R('matcha_cot_dua', 'Matcha cốt dừa', ['matcha', 'cot_dua', 'sua_dac', 'da'], 'Vị trà xanh đắng nhẹ hoà cùng cốt dừa béo ngậy mát lạnh.'),
    R('sua_chua_nd', 'Sữa chua nha đam', ['sua_chua', 'nha_dam', 'sua_dac', 'da'], 'Sữa chua chua béo, thêm những miếng trong veo giòn sần sật.'),
    R('sua_chua_vq', 'Sữa chua việt quất', ['sua_chua', 'viet_quat', 'sua_dac', 'da'], 'Sữa chua mát lạnh pha màu tím sẫm của quả mọng chua ngọt.'),
    R('sua_chua_com', 'Sữa chua cốm', ['sua_chua', 'com', 'sua_dac', 'da'], 'Sữa chua mát lạnh, thơm mùi lúa non với những hạt xanh bùi bùi.'),
    R('st_mang_cau', 'Sinh tố mãng cầu', ['mang_cau', 'sua_dac', 'sua_tuoi', 'da'], 'Sinh tố trắng mịn, chua ngọt béo ngậy từ loại quả có gai mềm.'),
    R('mocha_da', 'Mocha đá', ['ca_phe', 'ca_cao', 'sua_tuoi', 'duong', 'da'], 'Ly nâu đậm vừa đắng thơm vị cà phê vừa ngậy mùi sô-cô-la.'),
    R('rau_ma_sau_rieng', 'Rau má sầu riêng', ['rau_ma', 'sau_rieng', 'cot_dua', 'duong', 'da'], 'Nước lá xanh béo ngậy, có mùi thơm nồng của loại quả nhiều gai cứng.'),
    R('st_bo_sau_rieng', 'Sinh tố bơ sầu riêng', ['bo', 'sau_rieng', 'sua_dac', 'da'], 'Thật béo ngậy, quả xanh mềm gặp quả vàng mùi nồng.'),
    R('tra_chanh_chia', 'Trà chanh hạt chia', ['tra_xanh', 'nuoc_chanh', 'hat_chia', 'duong', 'da'], 'Trà chanh mát lạnh có rất nhiều hạt nhỏ li ti nở tròn trong ly.'),
    R('loc_da', 'Nước lọc đá', ['nuoc_loc', 'da'], 'Cho xin ly nước trong mát, có đá là được.'),
    R('americano', 'Americano đá', ['ca_phe', 'nuoc_loc', 'da'], 'Cà phê đen pha loãng hơn, uống nhẹ mà vẫn thơm.'),
    R('nha_dam_phen', 'Nước nha đam đường phèn', ['nuoc_loc', 'nha_dam', 'duong', 'da'], 'Nước ngọt thanh, có những miếng trong veo giòn giòn.'),
    R('nuoc_xm', 'Nước xí muội đá', ['nuoc_loc', 'xi_muoi', 'duong', 'da'], 'Nước chua chua mặn mặn ngọt ngọt, có quả khô nâu đỏ dưới đáy.'),
    R('chanh_mo_am', 'Chanh mật ong ấm', ['nuoc_loc', 'nuoc_chanh', 'mat_ong'], 'Ly nước ấm chua nhẹ, ngọt mùi mật ong, uống buổi sáng.'),
    R('tac_mat_ong', 'Nước tắc mật ong', ['nuoc_loc', 'tac', 'mat_ong'], 'Nước ấm dịu cổ họng, chua thơm quả nhỏ màu cam.'),
    R('gung_mat_ong', 'Nước gừng mật ong', ['nuoc_loc', 'gung', 'mat_ong'], 'Nước ấm cay nhẹ, ngọt mật ong, không có trà.'),
    R('chia_mat_ong', 'Nước hạt chia mật ong', ['nuoc_loc', 'hat_chia', 'mat_ong', 'da'], 'Nước mát ngọt nhẹ, đầy những hạt nhỏ li ti nở tròn.'),
    R('tra_den_cheese', 'Hồng trà kem phô mai', ['tra_den', 'duong', 'cheese', 'da'], 'Trà màu hổ phách, trên mặt phủ lớp kem mằn mặn béo ngậy.'),
    R('tra_xanh_cheese', 'Trà xanh kem phô mai', ['tra_xanh', 'duong', 'cheese', 'da'], 'Trà xanh thanh mát, phủ một lớp kem béo hơi mặn.'),
    R('tra_xoai_cheese', 'Trà xoài kem phô mai', ['tra_xanh', 'xoai', 'duong', 'cheese', 'da'], 'Trà xanh với quả vàng thơm, trên có lớp kem mằn mặn.'),
    R('hong_tra_tac', 'Hồng trà tắc', ['tra_den', 'tac', 'duong', 'da'], 'Trà hổ phách chua nhẹ, có quả nhỏ màu cam.'),
    R('tra_tac_sa', 'Trà tắc sả', ['tra_xanh', 'sa', 'tac', 'duong', 'da'], 'Trà xanh chua thơm, có mùi cỏ thơm thơm.'),
    R('tra_dua_hau', 'Trà dưa hấu', ['tra_xanh', 'dua_hau', 'duong', 'da'], 'Trà mát hồng hồng, ngọt vị quả đỏ mọng nước mùa hè.'),
    R('tra_vq', 'Trà việt quất', ['tra_xanh', 'viet_quat', 'duong', 'da'], 'Trà xanh pha màu tím sẫm của quả mọng nhỏ xíu.'),
    R('tra_dao_chia', 'Trà đào hạt chia', ['tra_den', 'dao', 'hat_chia', 'duong', 'da'], 'Trà đào hổ phách, đầy hạt nhỏ li ti nở tròn.'),
    R('tra_vai_nd', 'Trà vải nha đam', ['tra_den', 'vai', 'nha_dam', 'duong', 'da'], 'Trà có quả trắng ngọt thơm, thêm miếng trong veo giòn giòn.'),
    R('sua_khoai_tc', 'Sữa tươi khoai môn trân châu', ['sua_tuoi', 'khoai_mon', 'tran_chau', 'duong', 'da'], 'Sữa tím nhạt bùi bùi, dưới đáy có hạt dai dai.'),
    R('yakult_cd', 'Yakult chanh dây', ['yakult', 'chanh_day', 'da'], 'Sữa chua uống chai nhỏ pha quả nhiều hạt, chua chua ngọt ngọt.'),
    R('yakult_vq', 'Yakult việt quất', ['yakult', 'viet_quat', 'da'], 'Sữa chua uống chai nhỏ với quả mọng tím sẫm.'),
    R('soda_yakult_dau', 'Soda Yakult dâu', ['soda', 'yakult', 'dau', 'da'], 'Nước có ga hồng hồng, béo nhẹ vị sữa chua uống.'),
    R('sua_chua_man', 'Sữa chua mận', ['sua_chua', 'man', 'sua_dac', 'da'], 'Sữa chua mát lạnh, chua ngọt màu đỏ tím của quả mọng.'),
    R('sua_chua_cd', 'Sữa chua chanh dây', ['sua_chua', 'chanh_day', 'sua_dac', 'da'], 'Sữa chua chua béo, thơm quả nhiều hạt.'),
    R('st_dau_xanh', 'Sinh tố đậu xanh cốt dừa', ['dau_xanh', 'cot_dua', 'sua_dac', 'da'], 'Sinh tố bùi bùi hạt vàng, béo thơm cốt dừa.'),
    R('st_dua', 'Sinh tố dứa', ['dua', 'sua_dac', 'sua_tuoi', 'da'], 'Sinh tố vàng nhạt, chua ngọt thơm quả có mắt.'),
    R('cf_sua_tuoi', 'Cà phê sữa tươi', ['ca_phe', 'sua_tuoi', 'da'], 'Cà phê pha sữa tươi chứ không phải sữa đặc, có đá.'),
    R('cacao_cot_dua', 'Ca cao cốt dừa', ['ca_cao', 'cot_dua', 'sua_dac', 'da'], 'Ca cao đậm béo, thơm mùi dừa, uống lạnh.'),
    R('mia_sau_rieng', 'Nước mía sầu riêng', ['nuoc_mia', 'sau_rieng', 'da'], 'Nước mía ngọt mát, thơm nồng mùi quả nhiều gai.'),
    R('mia_cot_dua', 'Nước mía cốt dừa', ['nuoc_mia', 'cot_dua', 'da'], 'Nước mía béo thơm mùi dừa.'),
    R('dua_chia', 'Nước dừa hạt chia', ['nuoc_dua', 'hat_chia', 'da'], 'Nước dừa mát với hạt nhỏ li ti nở tròn.'),
    R('da_me_xm', 'Đá me xí muội', ['me', 'xi_muoi', 'duong', 'da'], 'Nước chua chua nâu nâu, mằn mặn quả khô dưới đáy.'),
    R('tra_sua_olong', 'Trà sữa ô long', ['tra_olong', 'sua_tuoi', 'duong', 'da'], 'Trà sữa màu vàng nâu, thơm mùi trà rang dịu hơn hồng trà.'),
    R('olong_cheese', 'Ô long kem phô mai', ['tra_olong', 'cheese', 'da'], 'Trà vàng hổ phách thơm mùi rang, phủ lớp kem mằn mặn.'),
    R('olong_dao', 'Ô long đào', ['tra_olong', 'dao', 'duong', 'da'], 'Trà rang thơm, có mấy lát quả cam hồng giòn ngọt.'),
    R('tra_sen_vang', 'Trà sen vàng', ['tra_olong', 'hat_sen', 'cheese', 'da'], 'Trà vàng thơm, dưới đáy có hạt bùi trắng ngà, trên phủ kem mặn.'),
    R('olong_hat_sen', 'Ô long hạt sen', ['tra_olong', 'hat_sen', 'duong', 'da'], 'Trà rang thơm dịu, đáy ly có những hạt tròn bùi bùi.'),
    R('sua_tuoi_hat_sen', 'Sữa tươi hạt sen', ['sua_tuoi', 'hat_sen', 'duong', 'da'], 'Sữa trắng mát, đáy ly có hạt tròn trắng ngà bùi bùi.'),
    R('sua_dau_nanh', 'Sữa đậu nành', ['sua_dau_nanh', 'duong', 'da'], 'Sữa hạt trắng ngà, ngọt thanh, quán vỉa hè nào cũng có.'),
    R('dau_nanh_suong_sao', 'Sữa đậu nành sương sáo', ['sua_dau_nanh', 'suong_sao', 'duong', 'da'], 'Sữa hạt trắng ngà có miếng thạch đen mát lạnh.'),
    R('matcha_dau_nanh', 'Matcha sữa đậu nành', ['matcha', 'sua_dau_nanh', 'da'], 'Bột trà xanh đánh với sữa hạt, béo nhẹ mà không ngấy.'),
    R('ca_phe_dau_nanh', 'Cà phê sữa đậu nành', ['ca_phe', 'sua_dau_nanh', 'da'], 'Cà phê pha với sữa hạt thay cho sữa bò, thơm bùi.'),
    R('tra_thanh_long', 'Trà thanh long', ['tra_xanh', 'thanh_long', 'duong', 'da'], 'Trà mát màu hồng tím rực rỡ, có vị quả ngọt thanh.'),
    R('st_thanh_long', 'Sinh tố thanh long', ['thanh_long', 'sua_dac', 'da'], 'Ly sinh tố hồng tím đậm, béo ngọt, lấm tấm hạt đen.'),
    R('soda_thanh_long', 'Soda thanh long', ['soda', 'thanh_long', 'duong', 'da'], 'Ly sủi tăm màu hồng tím, ngọt nhẹ, rất ăn ảnh.'),
    R('yakult_thanh_long', 'Yakult thanh long', ['yakult', 'thanh_long', 'da'], 'Sữa chua uống chua ngọt, nhuộm màu hồng tím.'),
    R('tra_oi_hong', 'Trà ổi hồng', ['tra_xanh', 'oi', 'duong', 'da'], 'Trà mát màu hồng nhạt, thơm mùi quả vỏ xanh ruột hồng.'),
    R('nuoc_ep_oi', 'Nước ép ổi', ['oi', 'da'], 'Nước ép hồng nhạt, sánh, thơm mùi quả vỏ xanh.'),
    R('oi_xi_muoi', 'Ổi xí muội', ['oi', 'xi_muoi', 'duong', 'da'], 'Nước quả hồng nhạt chua ngọt, đáy ly có quả khô mằn mặn.'),
    R('sua_chua_mit', 'Sữa chua mít', ['sua_chua', 'mit', 'da'], 'Sữa chua mát lạnh với những sợi quả vàng thơm lừng.'),
    R('st_bo_mit', 'Sinh tố bơ mít', ['bo', 'mit', 'sua_dac', 'da'], 'Sinh tố xanh béo ngậy, có sợi quả vàng thơm nồng.'),
    R('sua_tuoi_duong_den', 'Sữa tươi trân châu đường đen', ['sua_tuoi', 'duong_den', 'tran_chau', 'da'], 'Sữa trắng có những vệt nâu sẫm ngọt lịm, đáy đầy hạt đen dai.'),
    R('tra_sua_duong_den', 'Trà sữa đường đen', ['tra_den', 'sua_tuoi', 'duong_den', 'da'], 'Trà sữa có vị ngọt đậm mùi caramen, màu nâu sẫm hơn thường.'),
    R('ca_phe_duong_den', 'Cà phê đường đen', ['ca_phe', 'duong_den', 'da'], 'Cà phê đen pha ngọt bằng siro nâu sẫm, thơm mùi khét nhẹ.'),
    R('tra_sua_flan', 'Trà sữa bánh flan', ['tra_den', 'sua_tuoi', 'duong', 'banh_flan', 'da'], 'Trà sữa có miếng bánh vàng mềm mịn, phủ lớp caramen.'),
    R('ca_phe_flan', 'Cà phê bánh flan', ['ca_phe', 'sua_dac', 'banh_flan', 'da'], 'Cà phê sữa đá có miếng bánh trứng vàng mềm ở trên.'),
    R('sua_chua_flan', 'Sữa chua bánh flan', ['sua_chua', 'banh_flan', 'da'], 'Sữa chua mát lạnh, kèm miếng bánh trứng vàng mềm.'),
    R('sua_tuoi_oreo', 'Sữa tươi Oreo', ['sua_tuoi', 'oreo', 'duong', 'da'], 'Sữa trắng mát rắc đầy vụn bánh quy đen giòn.'),
    R('tra_sua_oreo_cheese', 'Trà sữa Oreo kem phô mai', ['tra_den', 'sua_tuoi', 'oreo', 'cheese', 'da'], 'Trà sữa phủ kem mằn mặn, trên rắc vụn bánh quy đen.'),
    R('matcha_oreo', 'Matcha Oreo', ['matcha', 'sua_tuoi', 'oreo', 'da'], 'Matcha sữa xanh mát, rắc vụn bánh quy đen giòn.'),
    R('olong_vai', 'Ô long vải', ['tra_olong', 'vai', 'duong', 'da'], 'Trà rang thơm dịu, đáy ly có mấy quả trắng tròn ngọt mọng.'),
    R('olong_xoai_cheese', 'Ô long xoài kem phô mai', ['tra_olong', 'xoai', 'duong', 'cheese', 'da'], 'Trà rang thơm quyện vị quả vàng chín, trên phủ kem mằn mặn.'),
    R('olong_sua_duong_den', 'Ô long sữa trân châu đường đen', ['tra_olong', 'sua_tuoi', 'duong_den', 'tran_chau', 'da'], 'Trà sữa vị rang dịu, có siro nâu sẫm thơm caramen và hạt đen dai.'),
    R('ts_duong_den', 'Trà sữa trân châu đường đen', ['tra_den', 'sua_tuoi', 'duong_den', 'tran_chau', 'da'], 'Trà sữa nâu đậm mùi đường thắng, hút cùng hạt đen dai dai.'),
    R('ts_khoai_cheese', 'Trà sữa khoai môn kem phô mai', ['tra_den', 'sua_tuoi', 'khoai_mon', 'cheese', 'da'], 'Trà sữa tim tím béo bùi, trên mặt phủ kem mặn.'),
    R('dau_nanh_dau_xanh', 'Sữa đậu nành đậu xanh', ['sua_dau_nanh', 'dau_xanh', 'duong', 'da'], 'Sữa hạt trắng ngà pha đậu vàng nghiền bùi bùi, ngọt thanh.'),
    R('dau_nanh_chia', 'Sữa đậu nành hạt chia', ['sua_dau_nanh', 'hat_chia', 'duong', 'da'], 'Sữa hạt trắng ngà mát lạnh, đầy hạt nhỏ li ti nở tròn.'),
    R('tra_oi_xm', 'Trà ổi hồng xí muội', ['tra_xanh', 'oi', 'xi_muoi', 'duong', 'da'], 'Trà hồng nhạt thơm mùi ổi, thêm vị chua mặn của ô mai.'),
    R('mia_dua', 'Nước mía dứa', ['nuoc_mia', 'dua', 'da'], 'Nước mía ngọt thanh quyện vị chua thơm của quả vàng nhiều mắt.'),
    R('dua_tac_chia', 'Nước dừa tắc hạt chia', ['nuoc_dua', 'tac', 'hat_chia', 'da'], 'Nước dừa mát lạnh chua nhẹ, đầy hạt li ti nở tròn.'),
    R('soda_oi', 'Soda ổi hồng', ['soda', 'oi', 'duong', 'da'], 'Nước có ga sủi tăm màu hồng phấn, thơm mùi ổi.'),
    R('yakult_xoai', 'Yakult xoài', ['yakult', 'xoai', 'da'], 'Sữa chua uống chai nhỏ pha xoài chín, chua ngọt dịu.'),
    R('st_mit', 'Sinh tố mít', ['mit', 'sua_dac', 'sua_tuoi', 'da'], 'Sinh tố vàng ươm béo ngậy, thơm lừng mùi mít.'),
    R('sua_chua_thach', 'Sữa chua thạch dừa', ['sua_chua', 'thach', 'sua_dac', 'da'], 'Sữa chua đánh đá chua béo, có miếng vuông trắng giòn sần sật.'),
    R('cacao_oreo', 'Ca cao Oreo', ['ca_cao', 'sua_tuoi', 'oreo', 'da'], 'Sô-cô-la sữa mát lạnh, trên rắc đầy vụn bánh quy đen.'),
    R('sua_flan_duong_den', 'Sữa tươi bánh flan đường đen', ['sua_tuoi', 'duong_den', 'banh_flan', 'da'], 'Sữa trắng có vệt siro nâu sẫm, trên đặt miếng bánh trứng mềm mịn.'),
    R('sua_com', 'Sữa tươi cốm', ['sua_tuoi', 'com', 'duong', 'da'], 'Sữa trắng mát lạnh thoảng hương lúa non, đáy có hạt xanh dẻo.'),
    R('soda_me', 'Soda me', ['soda', 'me', 'duong', 'da'], 'Nước có ga sủi bọt màu nâu nhạt, chua ngọt đậm đà.'),
    R('americano_nong', 'Americano nóng', ['ca_phe', 'nuoc_loc'], 'Cà phê đen pha loãng cho dịu, uống ấm không đá.'),
    R('bac_xiu_nong', 'Bạc xỉu nóng', ['ca_phe', 'sua_dac', 'sua_tuoi'], 'Ly sữa nóng thơm béo, chỉ phảng phất chút cà phê.'),
    R('mocha_nong', 'Mocha nóng', ['ca_phe', 'ca_cao', 'sua_tuoi', 'duong'], 'Ly nâu nóng vừa đắng thơm cà phê vừa ngậy sô-cô-la.'),
    R('cacao_sua_dac_nong', 'Ca cao sữa đặc nóng', ['ca_cao', 'sua_dac'], 'Ca cao đặc quánh ngọt béo, uống nóng.'),
    R('tra_sua_nong', 'Trà sữa nóng', ['tra_den', 'sua_tuoi', 'duong'], 'Trà màu hổ phách pha sữa ấm, ngọt vừa, không đá.'),
    R('tra_sua_tc_nong', 'Trà sữa trân châu nóng', ['tra_den', 'sua_tuoi', 'duong', 'tran_chau'], 'Trà sữa ấm bụng, đáy ly vẫn có hạt đen dai.'),
    R('sua_dau_nanh_nong', 'Sữa đậu nành nóng', ['sua_dau_nanh', 'duong'], 'Sữa hạt trắng ngà nóng hổi, ngọt thanh cho buổi sáng.'),
    R('sua_dau_nanh_sen_nong', 'Sữa đậu nành hạt sen nóng', ['sua_dau_nanh', 'hat_sen', 'duong'], 'Sữa hạt ấm nóng thanh đạm, đáy có hạt trắng ngà bùi bùi.'),
    R('sua_tuoi_sen_nong', 'Sữa tươi hạt sen nóng', ['sua_tuoi', 'hat_sen', 'duong'], 'Sữa trắng ấm áp, có những hạt tròn bùi bùi.'),
    R('sua_khoai_nong', 'Sữa khoai môn nóng', ['sua_tuoi', 'khoai_mon', 'duong'], 'Ly sữa tim tím ấm nóng, thơm bùi vị củ.'),
    R('sua_dx_nong', 'Sữa đậu xanh nóng', ['dau_xanh', 'sua_tuoi', 'duong'], 'Sữa ấm sánh mịn, béo ngọt bùi vị đậu vàng.'),
    R('tra_cam_que_mo', 'Trà cam quế mật ong', ['tra_den', 'nuoc_cam', 'que', 'mat_ong'], 'Hồng trà ấm chua ngọt vị cam, thoảng mùi quế và mật ong.'),
    R('tra_dao_cam_sa_nong', 'Trà đào cam sả nóng', ['tra_den', 'dao', 'nuoc_cam', 'sa'], 'Trà ấm thơm nức mùi sả và cam, có thêm miếng đào.'),
    R('tra_tac_mo_nong', 'Trà tắc mật ong ấm', ['tra_xanh', 'tac', 'mat_ong'], 'Trà xanh ấm dịu cổ họng, chua thơm vị tắc và mật ong.'),
    R('olong_gung_mo', 'Ô long gừng mật ong', ['tra_olong', 'gung', 'mat_ong'], 'Trà rang ấm bụng, cay nhẹ vị gừng, ngọt dịu mật ong.'),
    R('ca_phe_soda', 'Cà phê soda', ['ca_phe', 'soda', 'duong', 'da'], 'Nước đen sủi tăm mát lạnh, vừa có ga vừa đắng thơm cà phê.'),
    R('ca_phe_cam_sa', 'Cà phê cam sả', ['ca_phe', 'nuoc_cam', 'sa', 'da'], 'Cà phê đen thanh mát quyện vị cam ngọt và hương sả.'),
    R('olong_nuong', 'Trà sữa ô long nướng', ['tra_olong', 'sua_tuoi', 'duong_den', 'da'], 'Trà sữa vị rang đậm, quyện siro nâu sẫm thơm mùi đường thắng.'),
    R('chanh_tuyet', 'Chanh tuyết', ['nuoc_chanh', 'sua_dac', 'sua_tuoi', 'da'], 'Ly trắng mịn như tuyết, chua dịu mùi chanh, ngọt béo vị sữa.'),
    R('sua_chua_nep_cam', 'Sữa chua nếp cẩm', ['sua_chua', 'nep_cam', 'sua_dac', 'da'], 'Sữa chua đánh đá chua béo, đáy ly có lớp hạt tím dẻo thơm.'),
    R('sua_tuoi_nep_cam', 'Sữa tươi nếp cẩm', ['sua_tuoi', 'nep_cam', 'sua_dac', 'da'], 'Sữa trắng ngọt dịu, hòa cùng hạt nếp tím dẻo bùi.'),
    R('milo_dam', 'Milo dầm', ['milo', 'sua_dac', 'tran_chau', 'da'], 'Ca cao lúa mạch nâu đậm, ngọt béo, đầy hạt dai dai.'),
    R('milo_cheese', 'Milo kem phô mai', ['milo', 'sua_tuoi', 'cheese', 'da'], 'Ly lúa mạch sô-cô-la mát lạnh, trên phủ kem mằn mặn.'),
    R('milo_flan', 'Milo bánh flan', ['milo', 'sua_tuoi', 'banh_flan', 'da'], 'Ca cao lúa mạch mát lạnh, trên mặt có miếng bánh trứng mềm.'),
    R('matcha_tau_hu', 'Matcha tàu hũ', ['matcha', 'sua_tuoi', 'tau_hu', 'duong', 'da'], 'Trà xanh sữa mát lạnh, đáy có miếng đậu hũ trắng mềm tan.'),
    R('tra_sua_tau_hu', 'Trà sữa tàu hũ đường đen', ['tra_den', 'sua_tuoi', 'tau_hu', 'duong_den', 'da'], 'Trà sữa thơm mùi đường thắng, hút cùng đậu hũ non núng nính.'),
    R('tra_mang_cut', 'Trà măng cụt', ['tra_xanh', 'mang_cut', 'duong', 'da'], 'Trà xanh thanh mát, có múi quả trắng muốt chua ngọt dịu.'),
    R('soda_mang_cut', 'Soda măng cụt', ['soda', 'mang_cut', 'duong', 'da'], 'Nước có ga sủi tăm, thơm ngọt vị múi quả trắng hình cánh hoa.'),
    R('tra_dua_luoi', 'Trà dưa lưới', ['tra_xanh', 'dua_luoi', 'duong', 'da'], 'Trà xanh vàng dịu, ngọt thanh, thơm mát mùi dưa lưới.'),
    R('sua_chua_dua_luoi', 'Sữa chua dưa lưới', ['sua_chua', 'dua_luoi', 'sua_dac', 'da'], 'Sữa chua đánh đá chua béo, quyện hương dưa lưới ngọt dịu.'),
    R('tra_hoa_cuc', 'Trà hoa cúc mật ong', ['tra_xanh', 'hoa_cuc', 'mat_ong', 'da'], 'Trà thanh nhiệt thơm dịu mùi hoa vàng, ngọt nhẹ mật ong.')
  ];
  var RBY = {};
  RECIPES.forEach(function (r) { RBY[r.id] = r; });
  var START_OWNED = ING.filter(function (g) { return !g.cost; }).map(function (g) { return g.id; });
  var START_KNOWN = ['tra_da', 'cf_den', 'cf_sua', 'chanh_da', 'cam_vat'];
  var MAX_IN_CUP = 6;
  var DAY_LEN = 8;

  function key(ids) { return ids.slice().sort().join('+'); }
  var RKEY = {};
  RECIPES.forEach(function (r) { RKEY[key(r.ings)] = r; });
  function findRecipe(ids) { return RKEY[key(ids)] || null; }
  function canMake(r, owned) { return r.ings.every(function (i) { return owned.indexOf(i) >= 0; }); }
  function price(r) { return 4 + r.ings.length * 2; }
  function liquidCount(ids) { return ids.filter(function (i) { return BY[i] && BY[i].kind === 'liquid'; }).length; }

  // Chấm ly: target là công thức khách muốn (null khi khách để tuỳ quán)
  function judge(order, ids) {
    if (order.type === 'quen') return quen().cham(order, ids);
    var made = findRecipe(ids);
    if (order.type === 'free') {
      if (!ids.length) return { stars: 0, made: made };
      return { stars: made ? 3 : 2, made: made, missing: [], extra: [] };
    }
    var t = RBY[order.recipe];
    var missing = t.ings.filter(function (i) { return ids.indexOf(i) < 0; });
    var extra = ids.filter(function (i) { return t.ings.indexOf(i) < 0; });
    var d = missing.length + extra.length;
    var stars = !ids.length ? 0 : d === 0 ? 3 : d === 1 ? 2 : 1;
    return { stars: stars, made: made, missing: missing, extra: extra };
  }
  // Tiền nhận: giá món theo số sao, thêm tiền boa khi đủ sao, khuấy đều ly có từ hai thứ nước
  function reward(order, res, stirred, ids) {
    if (!res.stars) return { xu: 0, tip: 0 };
    var base = order.type === 'free' ? 4 + ids.length * 2 : price(RBY[order.recipe]);
    var xu = Math.max(2, Math.round(base * [0, 0.4, 0.7, 1][res.stars]));
    var tip = 0;
    if (res.stars === 3) tip += 2 + (order.type === 'hint' ? 4 : 0);
    if (stirred && liquidCount(ids) >= 2) tip += 1;
    return { xu: xu, tip: tip };
  }

  // Tên cho món tự chế: lấy nước chính rồi thêm vài vị
  function customName(ids) {
    var liq = ids.filter(function (i) { return BY[i].kind === 'liquid' && i !== 'sua_dac' && i !== 'mat_ong'; });
    var rest = ids.filter(function (i) { return liq.indexOf(i) < 0 && i !== 'da'; });
    var parts = liq.concat(rest).slice(0, 3).map(function (i) { return BY[i].name.toLowerCase(); });
    if (!parts.length) return ids.indexOf('da') >= 0 ? 'Ly đá mát' : 'Ly trống';
    var n = parts.join(' ');
    n = n.charAt(0).toUpperCase() + n.slice(1);
    if (ids.indexOf('da') >= 0 && ids.length <= 4) n += ' đá';
    return n;
  }

  function hex2rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb2hex(c) { return '#' + c.map(function (v) { var s = Math.round(Math.max(0, Math.min(255, v))).toString(16); return s.length < 2 ? '0' + s : s; }).join(''); }
  // Màu nước sau khi khuấy: trộn theo lượng, màu đậm (cà phê, ca cao) át màu nhạt hơn một chút, rồi tăng độ tươi cho khỏi xám
  // hoa đậu biếc gặp chanh, tắc, chanh dây thì đổi sang tím
  var ACID = ['nuoc_chanh', 'tac', 'chanh_day'];
  function liqColor(id, ids) {
    if (id === 'dau_biec' && ids.some(function (i) { return ACID.indexOf(i) >= 0; })) return '#8e4fcf';
    return BY[id].color;
  }
  function mixColor(ids) {
    var sum = [0, 0, 0], w = 0, biec = ids.indexOf('dau_biec') >= 0;
    ids.forEach(function (i) {
      var g = BY[i];
      if (!g || g.kind !== 'liquid') return;
      var c = hex2rgb(liqColor(i, ids)), lum = (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255;
      var k = g.amt * (1.3 - lum * 0.6) * (g.tint == null ? 1 : g.tint);
      if (biec && ACID.indexOf(i) >= 0) k *= 0.2;
      sum[0] += c[0] * k; sum[1] += c[1] * k; sum[2] += c[2] * k; w += k;
    });
    if (!w) return null;
    var m = [sum[0] / w, sum[1] / w, sum[2] / w], avg = (m[0] + m[1] + m[2]) / 3;
    return rgb2hex(m.map(function (v) { return avg + (v - avg) * 1.35; }));
  }

  // ===== Chấm điểm ở Pha thử (thang 100 mỗi mục) =====
  // Thứ tự rót: nền → nước quả → vị ngọt/mặn → nước có ga → đá → đồ trang trí. Thạch, trân châu... cho lúc nào cũng được.
  function pourRank(g) {
    if (g.kind === 'bottom') return -1;
    if (g.kind === 'ice') return 4;
    if (g.kind === 'top' || g.kind === 'garnish') return 5;
    return { nen: 0, qua: 1, vi: 2, ga: 3 }[g.cat] == null ? 2 : { nen: 0, qua: 1, vi: 2, ga: 3 }[g.cat];
  }
  // Kết hợp kỳ quặc, xếp 4 cấp từ nhẹ đến kinh dị. Mỗi luật: [cấp, hàm kiểm tra, lời nhận xét].
  // h(a, b...) = ly có ít nhất một nguyên liệu trong từng nhóm; mỗi nhóm là tag hoặc danh sách id.
  var CLASH_PEN = [0, 15, 30, 50, 90];
  var CLASH_TEXT = ['', 'Vị hơi kỳ kỳ.', 'Kết cấu ly không ổn.', 'Uống vào dễ đau bụng.', 'Thức uống thảm họa!'];
  var CLASH = [
    [4, function (h) { return h(['hanh_la'], ['ca_phe', 'ca_cao', 'sau_rieng', 'mit', 'dau', 'xoai', 'yakult', 'sua_chua', 'trung', 'mat_ong', 'cola', 'sting', 'banh_flan', 'oreo', 'milo', 'dua_luoi', 'mang_cut', 'tau_hu']); }, 'Hành lá đi với món này thành mùi hăng khó chịu.'],
    [4, function (h) { return h(['hanh_la'], ['ot'], 'salty'); }, 'Hành, ớt và muối biến ly nước thành nước chấm.'],
    [4, function (h, n) { return n >= 4 && h(['muoi', 'ot', 'hanh_la'], ['sua_tuoi', 'trung', 'cheese'], ['nuoc_chanh', 'me', 'xi_muoi'], ['cola', 'sting']); }, 'Thập cẩm đối nghịch, không ai uống nổi.'],
    [3, function (h) { return h(['sua_tuoi', 'sua_chua', 'yakult'], ['nuoc_chanh', 'tac', 'me', 'dua', 'man'], 'fizzy'); }, 'Sữa, đồ chua và nước có ga cùng lúc dễ đầy bụng.'],
    [3, function (h) { return h(['sau_rieng'], ['cola', 'sting', 'soda', 'ca_phe']); }, 'Sầu riêng với ga hay cà phê dễ cồn cào.'],
    [3, function (h) { return h(['ot'], ['sua_tuoi', 'sua_dac', 'sua_chua', 'yakult', 'trung', 'cheese']); }, 'Ớt với sữa vừa cay vừa xót bụng.'],
    [3, function (h) { return h(['ca_phe'], ['sting'], ['cola', 'matcha']); }, 'Quá nhiều chất kích thích trong một ly.'],
    [3, function (h, n, cnt) { return cnt('cooling') >= 4; }, 'Quá nhiều món mát, dễ lạnh bụng.'],
    [2, function (h) { return h(['sua_tuoi', 'sua_dac', 'kem', 'trung', 'cheese'], ['nuoc_chanh', 'tac', 'me', 'xi_muoi', 'chanh_day']); }, 'Sữa gặp đồ chua bị vón cục.'],
    [2, function (h) { return h(['sua_tuoi', 'kem', 'trung', 'cheese'], 'fizzy'); }, 'Sữa gặp ga trào bọt và nổi cặn.'],
    [2, function (h) { return h(['trung'], ['nuoc_dua', 'nuoc_mia', 'rau_ma', 'dua_hau', 'nuoc_chanh', 'tac', 'me', 'chanh_day', 'dua', 'man']); }, 'Kem trứng nổi váng tanh.'],
    [2, function (h) { return h(['ca_phe'], ['nuoc_chanh', 'tac', 'me', 'xi_muoi']); }, 'Cà phê với đồ chua chát cổ họng.'],
    [1, function (h) { return h('bitter', ['rau_ma', 'nuoc_mia']); }, 'Vị đắng với rau má hay nước mía bị lợ.'],
    [1, function (h) { return h('warm', ['sua_tuoi', 'sua_dac', 'cot_dua', 'sua_chua']); }, 'Sả, gừng hay quế vào sữa bị nồng hắc.'],
    [1, function (h) { return h('fizzy', ['dau_xanh', 'khoai_mon', 'bo', 'com', 'rau_ma']); }, 'Nước có ga với đồ bùi bị ngấy.'],
    [1, function (h) { return h('salty', ['sua_tuoi', 'sua_dac', 'ca_cao', 'matcha', 'bo', 'xoai']); }, 'Muối thả thẳng vào sữa bị mặn chát.'],
    // Bổ sung lần 2
    [4, function (h, n, cnt) { return cnt(['hanh_la', 'ot', 'muoi', 'xi_muoi', 'gung', 'sa']) >= 2 && h(['sua_tuoi', 'sua_dac', 'trung', 'cheese', 'kem', 'ca_phe', 'cola', 'sting', 'soda']); }, 'Ly nước thành nồi nước lẩu mất rồi.'],
    [4, function (h) { return h(['sau_rieng'], ['hanh_la'], ['bac_ha', 'que'], ['trung', 'cheese']); }, 'Mùi sầu riêng, hành, tinh dầu và trứng trộn lại bốc mùi khủng khiếp.'],
    [4, function (h) { return h(['sau_rieng'], ['yakult', 'sua_chua'], ['cola', 'sting'], ['xi_muoi']); }, 'Vừa sủi bọt vón cục, vừa chua mặn, vừa nồng mùi sầu riêng.'],
    [4, function (h, n, cnt, has) { return !has('da') && h(['cola', 'sting'], ['ot', 'hanh_la'], ['sua_tuoi', 'trung']); }, 'Như một bát súp có ga ấm nóng, sủi bọt đục ngầu.'],
    [3, function (h, n, cnt) { return cnt(['duong', 'duong_den', 'sua_dac', 'mat_ong', 'nuoc_mia', 'sting', 'cola']) >= 3; }, 'Ngọt quá mức, uống vào khé cổ.'],
    [3, function (h) { return h(['yakult', 'sua_chua'], ['ca_phe', 'ca_cao', 'gung', 'que', 'sa', 'ot', 'muoi']); }, 'Sữa lên men gặp vị đắng hay cay dễ cồn cào.'],
    [3, function (h) { return h(['gung', 'sa'], ['ot'], ['sua_tuoi', 'cola', 'sting']); }, 'Cay nóng với sữa hay ga làm xót dạ dày.'],
    [3, function (h) { return h(['sau_rieng'], ['dua', 'me', 'chanh_day', 'nuoc_chanh', 'tac']); }, 'Sầu riêng với đồ chua dễ ợ chua, khó tiêu.'],
    [2, function (h) { return h(['bo'], ['nuoc_chanh', 'tac', 'me', 'xi_muoi', 'chanh_day', 'dua', 'tra_xanh', 'tra_den', 'nuoc_loc', 'nuoc_dua']); }, 'Bơ không tan vào nước trong, bị tách dầu lợn cợn.'],
    [2, function (h, n, cnt, has, liq) { return cnt(['dau_xanh', 'khoai_mon', 'bo', 'sau_rieng', 'tran_chau', 'thach', 'suong_sao', 'com', 'nha_dam', 'hat_chia', 'xi_muoi', 'mit', 'hat_sen', 'nep_cam', 'tau_hu']) >= 3 && liq <= 1; }, 'Ly đặc quánh như chè, không hút được.'],
    [2, function (h, n, cnt, has) { return h(['suong_sao', 'nha_dam', 'thach', 'hat_chia']) && (has('trung') || (has('ca_phe') && !has('da'))); }, 'Thạch trơn trong kem trứng hay cà phê nóng khó nuốt.'],
    [2, function (h) { return h(['khoai_mon'], ['nuoc_chanh', 'tac', 'me', 'chanh_day', 'xi_muoi']); }, 'Khoai môn gặp đồ chua bị sượng và lợ.'],
    [1, function (h) { return h(['bac_ha'], ['ca_phe', 'bo', 'dau_xanh', 'khoai_mon', 'sau_rieng', 'trung']); }, 'Bạc hà với món này ra mùi kem đánh răng.'],
    [1, function (h) { return h(['que'], ['nuoc_dua', 'rau_ma', 'dua_hau', 'xoai', 'dau', 'yakult', 'cola', 'sting', 'soda']); }, 'Quế làm mất vị trái cây tươi mát.'],
    [1, function (h) { return h(['dau_biec'], ['ca_phe', 'ca_cao', 'rau_ma', 'cola', 'sting']); }, 'Hoa đậu biếc bị ra màu nâu xám.'],
    [1, function (h, n, cnt, has) { return !has('da') && h(['cola', 'sting', 'soda', 'nuoc_mia', 'rau_ma', 'yakult']); }, 'Món giải khát mà không có đá, uống bị ấm.'],
    [1, function (h) { return h(['mit'], ['sau_rieng']); }, 'Mít với sầu riêng nồng mùi quá.'],
    [2, function (h) { return h(['banh_flan', 'oreo'], 'acid'); }, 'Bánh gặp đồ chua bị nhão và lợn cợn.']
  ];
  // Tìm kết hợp kỳ quặc nặng nhất trong ly. Trả về null nếu không có.
  function clash(ids) {
    var set = {}; ids.forEach(function (i) { set[i] = 1; });
    var grp = function (x) { return typeof x === 'string' ? withTag(x) : x; };
    var has = function (i) { return !!set[i]; };
    var liq = ids.filter(function (i, k) { return BY[i] && BY[i].kind === 'liquid' && ids.indexOf(i) === k; }).length;
    var h = function () { for (var k = 0; k < arguments.length; k++) { if (!grp(arguments[k]).some(function (i) { return set[i]; })) return false; } return true; };
    var cnt = function (t) { return grp(t).filter(function (i) { return set[i]; }).length; };
    var n = Object.keys(set).length, hit = null;
    CLASH.forEach(function (c) { if (c[1](h, n, cnt, has, liq) && (!hit || c[0] > hit.level)) hit = { level: c[0], note: c[2] }; });
    if (hit) { hit.pen = CLASH_PEN[hit.level]; hit.label = CLASH_TEXT[hit.level]; }
    return hit;
  }
  // Cặp nguyên liệu từng đi chung trong ít nhất một công thức thì coi là hợp nhau
  var NEUTRAL = { da: 1, duong: 1, nuoc_loc: 1 };
  var PAIRS = null;
  function pairOk(a, b) {
    if (!PAIRS) {
      PAIRS = {};
      RECIPES.forEach(function (r) { r.ings.forEach(function (x) { r.ings.forEach(function (y) { if (x !== y) PAIRS[x + '|' + y] = 1; }); }); });
    }
    return !!PAIRS[a + '|' + b];
  }
  // Độ hợp: tỉ lệ cặp nguyên liệu hợp nhau (bỏ qua đá, đường, nước lọc)
  function harmony(ids) {
    var u = ids.filter(function (i, k) { return !NEUTRAL[i] && ids.indexOf(i) === k; }), n = 0, ok = 0;
    for (var a = 0; a < u.length; a++) for (var b = a + 1; b < u.length; b++) { n++; if (pairOk(u[a], u[b])) ok++; }
    return n ? ok / n : 1;
  }
  // ids: nguyên liệu theo thứ tự cho vào; stirAt: số nguyên liệu trong ly lúc khuấy lần cuối (-1 nếu chưa khuấy); known: các món đã biết
  function rate(ids, stirAt, known) {
    var gs = ids.map(function (i) { return BY[i]; }).filter(Boolean), notes = [];
    var hasLiquid = gs.some(function (g) { return g.kind === 'liquid'; });
    // Thứ tự: tỉ lệ cặp nguyên liệu đúng trước sau
    var rk = gs.map(pourRank).filter(function (r) { return r >= 0; }), pairs = 0, good = 0;
    for (var a = 0; a < rk.length; a++) for (var b = a + 1; b < rk.length; b++) { if (rk[a] === rk[b]) continue; pairs++; if (rk[a] < rk[b]) good++; }
    var order = pairs ? good / pairs : 1;
    if (order < 1) notes.push(order < 0.5 ? 'Thứ tự rót bị ngược nhiều.' : 'Thứ tự rót còn lộn xộn một chút.');
    // Khuấy: cần khuấy sau khi đã cho hết nước và vị
    var lastMix = -1, mixN = 0;
    ids.forEach(function (i, k) { var g = BY[i]; if (g && (g.kind === 'liquid' || g.kind === 'sweet')) { lastMix = k; mixN++; } });
    var stir = 1;
    if (mixN > 1) {
      if (stirAt > lastMix) stir = 1;
      else if (stirAt >= 0) { stir = 0.5; notes.push('Khuấy sớm quá, còn nguyên liệu cho vào sau.'); }
      else { stir = 0; notes.push('Chưa khuấy cho đều.'); }
    }
    // Độ hợp chiếm phần lớn điểm: trộn bừa thì không thể ngon
    var hop = harmony(ids);
    if (hop < 1) notes.unshift(hop < 0.4 ? 'Các nguyên liệu không hợp nhau chút nào.' : hop < 0.75 ? 'Có vài nguyên liệu không hợp nhau.' : 'Có một nguyên liệu hơi lạc vị.');
    var ngon = hasLiquid ? 10 + order * 15 + stir * 15 + hop * 60 : 10;
    // Quá nhiều nước nền hoặc quá nhiều thứ trong một ly bị loãng vị
    var bases = gs.filter(function (g) { return g.cat === 'nen' && g.kind === 'liquid' && !NEUTRAL[g.id]; }).length;
    if (bases > 2) { ngon -= (bases - 2) * 12; notes.push('Quá nhiều loại nước nền trong một ly.'); }
    if (gs.length > 7) { ngon -= (gs.length - 7) * 6; notes.push('Ly có quá nhiều thứ, vị bị lẫn.'); }
    if (!hasLiquid) notes = ['Ly chưa có nước nền.'];
    // Trang trí: đồ thêm (thạch, kem, lá...)
    var deco = gs.filter(function (g) { return g.kind === 'bottom' || g.kind === 'top' || g.kind === 'garnish'; }).length;
    var trang = [20, 65, 88, 100][Math.min(deco, 3)] - Math.max(0, deco - 3) * 8;
    if (!deco) notes.push('Thêm topping hoặc lá trang trí cho ly đẹp hơn.');
    // Độ chuẩn: giống công thức gần nhất đến đâu
    var best = null, bj = 0;
    RECIPES.forEach(function (r) {
      var inter = r.ings.filter(function (i) { return ids.indexOf(i) >= 0; }).length;
      var j = inter / (r.ings.length + ids.length - inter);
      if (j > bj) { bj = j; best = r; }
    });
    var chuan = bj * 100, near = '';
    if (best && bj >= 1) near = 'Đúng công thức ' + best.name + '.';
    else if (best && bj >= 0.5) near = (known && known.indexOf(best.id) >= 0) ? 'Gần giống món ' + best.name + '.' : 'Gần giống một món chưa có trong sổ.';
    // Kết hợp kỳ quặc: chỉ xét khi ly không đúng hẳn một công thức trong sổ
    // (món gần giống một công thức vốn đã phá cách như Cà phê muối cũng được bỏ qua)
    var bad = bj >= 1 ? null : clash(ids);
    if (bad && best && bj >= 0.6) { var own = clash(best.ings); if (own && own.level >= bad.level) bad = null; }
    if (bad) { ngon = bad.level >= 4 ? Math.min(ngon, 5) : ngon - bad.pen; notes.unshift(bad.label + ' ' + bad.note); }
    if (near) notes.unshift(near);
    var c = function (v) { return Math.max(0, Math.min(100, Math.round(v))); };
    var res = { ngon: c(ngon), trang: c(trang), chuan: c(chuan), notes: notes, clash: bad ? bad.level : 0 };
    res.tong = c((res.ngon + res.trang + res.chuan) / 3);
    return res;
  }

  // Khách
  var CUSTS = [
    { n: 'Cô Lan', skin: '#f2c9a0', hair: '#2b1d16', style: 1, shirt: '#e07a8f' },
    { n: 'Bác Tư', skin: '#d9a77c', hair: '#c9c9c9', style: 0, shirt: '#5b8fb9', glasses: 1 },
    { n: 'Anh Minh', skin: '#efc39b', hair: '#1d1410', style: 0, shirt: '#6aa86a' },
    { n: 'Chị Hoa', skin: '#f3cfa8', hair: '#3a2418', style: 2, shirt: '#f2b14e' },
    { n: 'Bé Na', skin: '#f6d2ad', hair: '#2d1b12', style: 3, shirt: '#ff8fb1' },
    { n: 'Ông Sáu', skin: '#c99068', hair: '#e6e6e6', style: 4, shirt: '#8d6e63', hat: 1 },
    { n: 'Chị Thảo', skin: '#eec09a', hair: '#5a3622', style: 1, shirt: '#7aa2ff', glasses: 1 },
    { n: 'Anh Khoa', skin: '#dcae84', hair: '#2a2a2a', style: 5, shirt: '#ff8a5c' },
    { n: 'Em Vy', skin: '#f7d5b3', hair: '#1f140e', style: 2, shirt: '#b48cff' },
    { n: 'Cô Mai', skin: '#e9b98f', hair: '#4a2c1c', style: 3, shirt: '#4fd1c5' },
    { n: 'Chú Bảy', skin: '#c98d62', hair: '#3a3a3a', style: 4, shirt: '#e5484d', hat: 1 },
    { n: 'Anh Tuấn', skin: '#f0c7a1', hair: '#24160f', style: 5, shirt: '#3f6e8c', glasses: 1 },
    { n: 'Bà Hai', skin: '#deae86', hair: '#f0f0f0', style: 1, shirt: '#9c6b9e' },
    { n: 'Chị Ngân', skin: '#f5cda7', hair: '#6b3a1f', style: 2, shirt: '#5ad1a0' },
    { n: 'Cậu Bin', skin: '#eab88d', hair: '#2b1b10', style: 0, shirt: '#ffd84d' },
    { n: 'Cô Duyên', skin: '#f0c49c', hair: '#151010', style: 3, shirt: '#c0392b' }
  ];
  var ASK = [
    'Cho mình một ly {r} nhé!', 'Bạn làm giúp mình ly {r} được không?', 'Hôm nay mình uống {r}.',
    'Một {r}, cảm ơn bạn!', 'Cho {x} xin ly {r}.', 'Ly {r} như mọi khi nhé.'
  ];
  var FREE = ['Tuỳ bạn pha, mình tin tay nghề của quán!', 'Bạn chọn giúp mình một món ngon nhé.', 'Món gì cũng được, miễn là bạn thích.'];
  var THANK = [
    ['', ''],
    ['Cũng lạ miệng đấy, cảm ơn nhé!', 'Không giống lắm, nhưng uống cũng vui.', 'Hơi khác ý mình, lần sau thử lại nhé.'],
    ['Gần đúng rồi, ngon lắm!', 'Thiếu một chút thôi, vẫn ngon!', 'Uống được lắm đó.'],
    ['Đúng vị mình thích!', 'Tuyệt vời, cảm ơn bạn!', 'Ngon quá, mai mình lại ghé!', 'Chuẩn luôn!']
  ];

  // Khách tự xưng theo vai trong tên: Chú Bảy xưng chú, Bé Na xưng con...
  var XUNG = { 'Cô': 'cô', 'Bác': 'bác', 'Anh': 'anh', 'Chị': 'chị', 'Bé': 'con', 'Ông': 'ông', 'Chú': 'chú', 'Em': 'em', 'Bà': 'bà', 'Cậu': 'em' };
  function xung(c) { return XUNG[c.n.split(' ')[0]] || 'mình'; }

  function pick(a, rnd) { return a[Math.floor(rnd() * a.length) % a.length]; }

  // Khách quen nằm ở phache-quen.js, nạp sau tệp này
  function quen() { return typeof module !== 'undefined' && module.exports ? require('./phache-quen.js') : root.PCQuen; }

  // Tạo khách mới: phần lớn gọi món đã biết, đôi khi tả món chưa biết (để khám phá), đôi khi để tuỳ quán
  function newOrder(st, rnd, lastCust) {
    rnd = rnd || Math.random;
    var q = quen(), kq = q && q.den(st);
    if (kq) return kq;
    var ci;
    do { ci = Math.floor(rnd() * CUSTS.length); } while ((CUSTS.length > 1 && ci === lastCust) || (q && q.KHACH.some(function (k) { return k.cust === ci; }))); // khách quen chỉ tới khi có chuyện để kể
    var known = RECIPES.filter(function (r) { return st.known.indexOf(r.id) >= 0 && canMake(r, st.owned); });
    var hidden = RECIPES.filter(function (r) { return st.known.indexOf(r.id) < 0 && canMake(r, st.owned); });
    var x = rnd(), o;
    if (hidden.length && x < 0.34) {
      var r = pick(hidden, rnd);
      o = { type: 'hint', recipe: r.id, text: r.hint };
    } else if (x > 0.9 || !known.length) {
      o = { type: 'free', text: pick(FREE, rnd) };
    } else {
      var k = pick(known, rnd);
      o = { type: 'known', recipe: k.id, text: pick(ASK, rnd).replace('{r}', k.name).replace('{x}', xung(CUSTS[ci])) };
    }
    o.cust = ci;
    return o;
  }

  function validOrder(o, st) {
    if (!o || typeof o !== 'object' || !(o.cust >= 0 && o.cust < CUSTS.length) || typeof o.text !== 'string') return false;
    if (o.type === 'free') return true;
    if (o.type === 'quen') { var q = quen(); return !!q && q.hop(o, st); }
    if (o.type !== 'known' && o.type !== 'hint') return false;
    var r = RBY[o.recipe];
    return !!r && canMake(r, st.owned);
  }
  function freshState() {
    return { v: 1, xu: 0, day: 1, served: 0, inDay: 0, dayXu: 0, dayStars: 0, owned: ING.map(function (g) { return g.id; }), known: START_KNOWN.slice(), made: {}, total: 0, snd: 1, mus: 1, seenHelp: 0, dayNew: [], quen: {}, order: null };
  }
  function fixState(s) {
    var f = freshState();
    if (!s || typeof s !== 'object') return f;
    Object.keys(f).forEach(function (k) { if (k === 'order') return; if (typeof s[k] !== typeof f[k] || (Array.isArray(f[k]) && !Array.isArray(s[k]))) s[k] = f[k]; });
    s.owned = s.owned.filter(function (i) { return BY[i]; });
    ING.forEach(function (g) { if (s.owned.indexOf(g.id) < 0) s.owned.push(g.id); }); // mọi nguyên liệu mở sẵn
    s.known = s.known.filter(function (i) { return RBY[i]; });
    START_KNOWN.forEach(function (i) { if (s.known.indexOf(i) < 0) s.known.push(i); });
    ['xu', 'day', 'served', 'inDay', 'dayXu', 'dayStars', 'total'].forEach(function (k) { s[k] = Math.max(0, Math.floor(+s[k]) || 0); });
    if (s.day < 1) s.day = 1;
    if (s.inDay > DAY_LEN) s.inDay = DAY_LEN; // đủ khách mà chưa bấm qua ngày: giữ nguyên để vào quán là hiện bảng Hết ngày
    if (!s.made || typeof s.made !== 'object' || Array.isArray(s.made)) s.made = {};
    s.dayNew = s.dayNew.filter(function (i) { return RBY[i]; });
    if (quen()) quen().va(s);
    if (!validOrder(s.order, s)) s.order = null;
    else if (s.order.text.indexOf('Cho cô xin ly ') === 0) s.order.text = s.order.text.replace('cô', xung(CUSTS[s.order.cust]));
    return s;
  }

  var PC = {
    ING: ING, BY: BY, CATS: CATS, RECIPES: RECIPES, RBY: RBY, START_OWNED: START_OWNED, START_KNOWN: START_KNOWN,
    MAX_IN_CUP: MAX_IN_CUP, liqColor: liqColor, DAY_LEN: DAY_LEN, CUSTS: CUSTS, THANK: THANK,
    key: key, findRecipe: findRecipe, canMake: canMake, price: price, judge: judge, reward: reward,
    customName: customName, rate: rate, harmony: harmony, CLASH: CLASH, clash: clash, TAGS: TAGS, withTag: withTag, mixColor: mixColor, newOrder: newOrder, freshState: freshState, fixState: fixState, pick: pick
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = PC; else root.PC = PC;
})(this);
