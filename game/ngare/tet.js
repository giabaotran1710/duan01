/* Câu chuyện kỉ niệm: truyện "Tết ở quê". Xem hướng dẫn viết ở game/ngare/README.md
   Sơ đồ nhánh:
   tet_1 (28 Tết) ─┬─ tet_bantho (bàn thờ, ảnh ông) ─┬─ [tet_chensut]  (2 cảnh)
                   │                                └─ tet_2
                   └─ tet_2 (chợ Tết, 29 Tết) ─┬─ tet_ongdo (học chữ) ─┬─ [tet_maimuc]
                                               │                      └─ tet_3
                                               └─ tet_3 (chiều 30) ─┬─ tet_chohoa ─┬─ [tet_bando]
                                                                    │              └─ tet_nha / tet_dinh / tet_song
                                                                    └─ tet_4 (hoàng hôn) ── tet_dinh / tet_nha / tet_song
   tet_dinh / tet_nha / tet_song (giao thừa) ── kết thúc, hoặc ngủ ── tet_mung1 (sáng mùng Một, t: 0 lại)
   tet_mung1 ── kết thúc, hoặc ── tet_xongdat (xông đất) ── kết thúc */
NGARE.story({
  id: "tet", n: "Tết ở quê", start: "tet_1",
  items: {
    dao: { n: "Cành đào", p: { b: "#5a3a24", p: "#f6a8c0", P: "#e8608a" }, r: [".p...p..", "pPp.pPp.", ".pb.bp..", "..b.b..p", "...bb.pP", "...b..p.", "...b....", "...b...."] },
    chu: { n: "Chữ Phúc", p: { r: "#c8302a", k: "#1a1010", y: "#ffd24a" }, r: ["rrrrrrrr", "ryrrrryr", "rrkkkkrr", "rrkrrkrr", "rkkkkkkr", "rrkrkrrr", "ryrkrryr", "rrrrrrrr"] },
    lixi: { n: "Bao lì xì", p: { r: "#d8302a", R: "#a8201a", y: "#ffd24a" }, r: [".rrrrrr.", ".RRRRRR.", ".rRRRRr.", ".rryyrr.", ".ryrryr.", ".rryyrr.", ".rrrrrr.", "........"] },
    tet_chutay: { n: "Chữ An tự viết", p: { r: "#e0604e", k: "#1a1010" }, r: ["rrrrrrrr", "rrrkrrrr", "rrkrkrrr", "rkrrrkrr", "rrkkkkrr", "rrkrrkrr", "rkrrrrkr", "rrrrrrrr"] },
    tet_nhan: { n: "Chữ Nhẫn của ông", p: { r: "#b82a22", k: "#1a1010", y: "#c8a050" }, r: [".yyyyyy.", ".rrrrrr.", ".rrkkrr.", ".rkrrkr.", ".rrkkrr.", ".rkkkkr.", ".rrrrrr.", ".yyyyyy."] },
    tet_quat: { n: "Chậu quất", p: { g: "#3f7a2a", G: "#2a5a1e", o: "#f29a1a", b: "#5a3a24", p: "#b8502a" }, r: ["..gogg..", ".gggogg.", "gogggoGg", ".gGoggg.", "..gggg..", "...bb...", ".pppppp.", "..pppp.."] },
  },
  needf: { goibanh: "tự gói bánh", tet_anhong: "nghe chuyện về ông", tet_ongla: "hẹn uống trà với ông lão" },
  nodes: {
    tet_1: { t: 0, loc: "nha", who: ["ba"], o: { dao: 1 }, text: "Hai mươi tám Tết. Sân nhà bà đầy lá dong, gạo nếp và đỗ xanh. Bà xắn tay áo: “Năm nay cháu gói bánh chưng với bà nhé?”", ch: [
      { l: "Học gói bánh chưng", flag: "goibanh", eff: { than: 1 }, res: "Chiếc bánh đầu tiên của bạn hơi méo. Bà sửa lại góc cho vuông rồi cười: “Lần sau sẽ đẹp hơn.”", go: "tet_2" },
      { l: "Ra vườn chọn cành đào", give: "dao", eff: { tomo: 1 }, res: "Bạn chọn được cành đào nụ chi chít, mới hé vài bông hồng phấn.", go: "tet_2" },
      { l: "Ngồi lau lá dong", eff: { yen: 1 }, res: "Từng tàu lá xanh mướt dưới tay bạn. Bà khen cháu lau sạch, bánh sẽ xanh đẹp.", go: "tet_2" },
      { l: "Lau dọn bàn thờ giúp bà", eff: { yen: 1 }, res: "Bà đưa bạn chiếc khăn mềm: “Lau nhẹ tay thôi cháu, đồ của ông đấy.”", go: "tet_bantho" } ] },
    tet_bantho: { t: 1, loc: "nha", who: ["ba"], o: { fire: 1 }, text: "Bàn thờ phủ một lớp bụi mỏng. Giữa bàn là tấm ảnh ông đã ngả vàng, ông cười hiền dưới vành mũ cũ. Bên cạnh là chồng chén sứ hoa lam ông vẫn dùng uống trà mỗi sáng.", ch: [
      { l: "Lau thật nhanh chồng chén sứ", end: "tet_chensut" },
      { l: "Hỏi bà về tấm ảnh của ông", flag: "tet_anhong", eff: { than: 1 }, res: "Bà kể Tết nào ông cũng ra chợ xin ông đồ một chữ Nhẫn, đêm giao thừa thì ra bờ sông ngồi với một người bạn chài lưới.", go: "tet_2" },
      { l: "Lau khung ảnh thật cẩn thận", flag: "tet_sach", eff: { yen: 1 }, res: "Bạn lau từng góc khung ảnh, thay nước bình hoa. Ông trong ảnh như sáng hẳn lên.", go: "tet_2" } ] },
    tet_2: { t: 1, loc: "cho", who: ["ba"], o: { dao: 1 }, text: "Hai mươi chín Tết, chợ đông nghịt người. Hàng hoa, hàng câu đối đỏ, hàng mứt gừng bày kín hai bên. Ở góc chợ, một ông đồ râu bạc ngồi bên nghiên mực.", ch: [
      { l: "Xin ông đồ chữ Phúc", give: "chu", eff: { yen: 1 }, res: "Ông đồ viết chữ Phúc thật to trên giấy đỏ, mực còn thơm: “Treo trước cửa, cả năm may mắn.”", go: "tet_3" },
      { l: "Ngồi xem ông đồ viết chữ", res: "Bà dặn: “Cháu ngồi đây xem, bà đi mua nốt mấy thứ rồi quay lại đón.”", go: "tet_ongdo" },
      { l: "Mua bao lì xì đỏ", give: "lixi", res: "Bạn bỏ vào bao mấy đồng tiền lẻ mới cứng, định mừng tuổi một người đặc biệt.", go: "tet_3" },
      { l: "Xách giỏ đồ giúp bà", eff: { than: 1 }, res: "Giỏ nặng trĩu măng khô, miến và mứt. Bà dúi cho bạn miếng mứt dừa ăn dọc đường.", go: "tet_3" } ] },
    tet_ongdo: { t: 1, loc: "cho", who: [], text: s => "Ông đồ trải tờ giấy đỏ, chấm bút lông vào nghiên. Nét mực đi tới đâu, chữ nở ra như hoa tới đó. Ông liếc bạn, cười: “Thích chữ à?”" + (s.f.tet_anhong ? " Bạn chợt nhớ chuyện bà kể về ông." : ""), ch: [
      { l: "Xin cầm bút viết thử một chữ", give: "tet_chutay", eff: { tomo: 1 }, res: "Ông đồ cầm tay bạn đưa nét đầu, rồi để bạn tự viết chữ An. Chữ hơi xiêu, nhưng ông gật gù: “Chữ có hồn đấy.”", go: "tet_3" },
      { l: "Kể ông đồ nghe về ông", need: { f: "tet_anhong" }, give: "tet_nhan", eff: { than: 1 }, res: "Ông đồ đặt bút xuống: “Ông cụ năm nào cũng xin chữ Nhẫn đây mà!” Ông viết một chữ Nhẫn, không lấy tiền, bảo mang về treo cho ông.", go: "tet_3" },
      { l: "Ngồi mài mực giúp ông đồ", end: "tet_maimuc" } ] },
    tet_3: { t: 2, loc: "nha", who: ["ba"], o: { fire: 1, dao: 1 }, text: s => "Chiều ba mươi. Nồi bánh chưng sôi lục bục trên bếp củi, khói bay thơm cả xóm." + (s.f.goibanh ? " Trong nồi có cả chiếc bánh méo của bạn." : "") + " Bà nhờ bạn để ý lửa.", ch: [
      { l: "Ngồi canh nồi bánh với bà", flag: "canh", eff: { than: 1, yen: 1 }, res: "Hai bà cháu ngồi bên bếp lửa, bà nướng cho bạn củ khoai thơm lừng.", go: "tet_4" },
      { l: "Sang chúc Tết sớm nhà Tí", flag: "ti", eff: { than: 1 }, res: "Tí khoe bộ quần áo mới, hẹn bạn giao thừa ra đình đếm ngược, sáng mùng Một thì sang xông nhà nó.", go: "tet_4" },
      { l: "Lên đồi nhìn làng đón Tết", eff: { tomo: 1 }, res: "Từ trên đồi, khói bếp bay lên từ mọi mái nhà, nối thành một dải mây lam.", go: "tet_4" },
      { l: "Chạy ra chợ hoa chiều ba mươi", eff: { tomo: 1 }, res: "Bà gọi với theo: “Nhớ về trước giao thừa đấy!” Bạn chạy một mạch ra chợ.", go: "tet_chohoa" } ] },
    tet_chohoa: { t: 3, loc: "cho", who: [], o: { dao: 1 }, text: "Chợ hoa chiều ba mươi đã vãn. Cánh đào, cánh cúc rụng đầy lối. Một cô bán hoa còn ngồi bên mấy chậu cúc, chậu quất, nhìn dòng người vội vã về nhà.", ch: [
      { l: "Ở lại giúp cô bán nốt hàng", end: "tet_bando" },
      { l: "Mua chậu quất nhỏ về cho bà", give: "tet_quat", res: "Cô bán rẻ cho bạn chậu quất trĩu quả, buộc thêm sợi chỉ đỏ quanh chậu. Bạn ôm về tới nơi thì bà vừa thắp đèn.", go: "tet_nha" },
      { l: "Theo dòng người ra sân đình", res: "Tiếng trống đình đã vang. Bạn đi giữa dòng người áo mới, ai cũng tươi cười.", go: "tet_dinh" },
      { l: "Đi tắt theo bờ sông", eff: { yen: 1 }, res: "Trời tối dần, gió xuân mát rượi. Mặt sông phẳng lặng như đang chờ điều gì.", go: "tet_song" } ] },
    tet_4: { t: 3, loc: "ngo", who: s => s.f.ti ? ['ti'] : ['ba'], o: { dao: 1 }, text: s => "Hoàng hôn cuối năm. Nhà nhà treo đèn, mùi hương trầm thoang thoảng khắp ngõ." + (s.f.ti ? " Tí đứng đầu ngõ, áo mới phẳng phiu." : "") + " Sắp tới giao thừa rồi.", ch: [
      { l: "Ra sân đình xem pháo hoa", res: "Sân đình đã đông người, ai cũng mặc áo mới.", go: "tet_dinh" },
      { l: "Ở nhà đón giao thừa với bà", res: "Bà đã bày mâm ngũ quả và đĩa bánh chưng lên bàn thờ.", go: "tet_nha" },
      { l: "Ra bờ sông chờ năm mới", res: "Bờ sông vắng lặng, chỉ có gió xuân hây hẩy.", go: "tet_song" } ] },
    tet_dinh: { t: 4, loc: "dinh", who: s => s.f.ti ? ['ti'] : [], o: { phao: 1, dao: 1 }, text: "Giao thừa ở sân đình. Mọi người ngửa cổ chờ, đèn lồng đỏ lắc lư trong gió. Phía sau đình, tiếng trống lân đã rộn lên.", ch: [
      { l: "Đếm ngược cùng Tí", need: { f: "ti" }, end: "demnguoc" },
      { l: "Hái một cành lộc đầu năm", need: { st: "tomo", v: 2 }, end: "hailoc" },
      { l: "Chạy theo tiếng trống lân", end: "tet_lan" },
      { l: "Ngắm pháo hoa", end: "phaohoa" },
      { l: "Về nhà ngủ, mai dậy sớm", res: "Bạn về tới nhà khi pháo đã thưa. Bà để sẵn ngọn đèn nhỏ, bạn chui vào chăn và ngủ một mạch.", go: "tet_mung1" } ] },
    tet_nha: { t: 4, loc: "nha", who: ["ba"], o: { fire: 1, dao: 1 }, text: s => "Giao thừa ở nhà. Khói hương nghi ngút, bà khấn khẽ rồi quay sang nhìn bạn." + (s.f.tet_sach ? " Bàn thờ bạn lau hôm hai mươi tám vẫn sáng bóng." : "") + (s.it.tet_quat ? " Chậu quất bạn mua đặt tạm góc nhà, lấp lánh quả vàng." : ""), ch: [
      { l: "Dán chữ Phúc lên cửa", need: { it: "chu" }, end: "phuc" },
      { l: "Cắm cành đào lên bàn thờ", need: { it: "dao" }, end: "daono" },
      { l: "Bóc chiếc bánh chưng mình gói", need: { f: "goibanh" }, end: "banhmeo" },
      { l: "Thắp nén hương cùng bà", end: s => s.f.canh ? 'canhnoi' : 'thaphuong' },
      { l: "Đi ngủ, chờ sáng mùng Một", res: "Bà kéo chăn cho bạn: “Ngủ đi, mai dậy sớm mặc áo mới.” Bạn thiếp đi trong mùi hương trầm.", go: "tet_mung1" } ] },
    tet_song: { t: 4, loc: "song", who: ["ong"], o: { phao: 1 }, text: "Pháo hoa bắt đầu nở trên trời, in bóng xuống mặt sông. Ông lão đánh cá đang ngồi một mình trên đò.", ch: [
      { l: "Mừng tuổi ông lão", need: { it: "lixi" }, end: "lixi" },
      { l: "Ước một điều cho năm mới", need: { st: "yen", v: 2 }, end: "uoc" },
      { l: "Kể ông lão nghe chuyện về ông", need: { f: "tet_anhong" }, end: "tet_bancu" },
      { l: "Ngắm pháo hoa soi bóng nước", end: "phaonuoc" },
      { l: "Chúc Tết ông lão rồi về ngủ", flag: "tet_ongla", eff: { than: 1 }, res: "Ông lão vẫy tay: “Sáng mai rảnh thì ra đây uống trà với ông.” Bạn về nhà, ngủ một giấc thật sâu.", go: "tet_mung1" } ] },
    tet_mung1: { t: 0, loc: "nha", w: "drip", who: ["ba"], o: { dao: 1 }, text: s => "Một đêm đã qua, trời sáng mùng Một. Mưa xuân lất phất ngoài sân. Bộ áo mới bà may đặt sẵn đầu giường, bà đứng chờ bên bàn thờ, tóc búi gọn." + (s.it.tet_nhan ? " Tờ chữ Nhẫn vẫn nằm trong túi áo cũ." : ""), ch: [
      { l: "Mặc áo mới, chúc Tết bà", end: "tet_mungtuoi" },
      { l: "Bày chậu quất ra hiên", need: { it: "tet_quat" }, end: "tet_quat" },
      { l: "Treo chữ Nhẫn cạnh ảnh ông", need: { it: "tet_nhan" }, end: "tet_chunhan" },
      { l: "Đi xông đất nhà hàng xóm", eff: { than: 1 }, res: "Bạn mặc áo mới, quàng khăn len. Bà dặn: “Bước chân phải vào trước, nói lời hay nhé.”", go: "tet_xongdat" },
      { l: "Ngủ nướng thêm chút nữa", end: "tet_ngunuong" } ] },
    tet_xongdat: { t: 0, loc: "ngo", w: "drip", who: s => s.f.ti ? ['ti'] : [], o: { dao: 1 }, text: s => "Ngõ sáng mùng Một vắng tanh, nhà nào cũng khép cổng chờ người xông đất. Bác Tư ngó ra từ sau rào, vẫy tay: “Bác nhờ cháu đấy!”" + (s.f.ti ? " Đầu ngõ, Tí cũng đang nghển cổ trông." : ""), ch: [
      { l: "Bước chân phải qua cổng bác Tư", end: "tet_xongdat" },
      { l: "Mang chữ mình viết làm quà", need: { it: "tet_chutay" }, end: "tet_chuvung" },
      { l: "Sang xông nhà Tí như đã hẹn", need: { f: "ti" }, end: "tet_xongti" },
      { l: "Ra bến uống trà với ông lão", need: { f: "tet_ongla" }, end: "tet_chucong" } ] },
  },
  ends: {
    demnguoc: { n: "Đếm ngược", loc: "dinh", t: 4, o: { phao: 1, who: ["ti"] }, hint: "Hẹn một người bạn đón giao thừa", p: "“Năm, bốn, ba, hai, một!” Bạn và Tí hét to cùng cả làng. Pháo hoa nổ tung trên đầu, Tí ôm vai bạn: “Chúc mừng năm mới cậu nhé!”" },
    hailoc: { n: "Cành lộc đầu năm", loc: "dinh", t: 4, o: { phao: 1, dao: 1 }, hint: "Tò mò đủ nhiều trước giao thừa", p: "Bạn bẻ một nhánh lộc non trước cửa đình mang về cho bà. Bà cắm vào lọ, bảo năm nay nhà mình sẽ đầy may mắn." },
    phaohoa: { n: "Pháo hoa giao thừa", loc: "dinh", t: 4, o: { phao: 1, kids: 1 }, hint: "Ra sân đình đón giao thừa", p: "Từng chùm pháo hoa đỏ, vàng, xanh bung nở. Bạn há miệng nhìn tới mỏi cổ, quên cả lạnh." },
    phuc: { n: "Chữ Phúc trước cửa", loc: "nha", t: 4, o: { who: ["ba"], chu: 1, dao: 1 }, hint: "Xin chữ ở chợ Tết", p: "Bạn dán chữ Phúc lên cánh cửa gỗ. Bà đứng lùi lại ngắm, gật gù: “Ngay ngắn lắm. Năm nay nhà mình đón phúc rồi.”" },
    daono: { n: "Đào nở giao thừa", loc: "nha", t: 4, o: { who: ["ba"], dao: 1 }, hint: "Tự tay chọn cành đào", p: "Đúng lúc giao thừa, nụ đào trên bàn thờ bung nở thêm mấy bông. Bà bảo đào nở đúng Tết là điềm lành, cháu chọn cành giỏi lắm." },
    banhmeo: { n: "Chiếc bánh méo", loc: "nha", t: 4, o: { who: ["ba"], fire: 1 }, hint: "Tự gói một chiếc bánh chưng", p: "Chiếc bánh méo của bạn bóc ra vẫn xanh, dẻo, nhân đỗ vàng ươm. Bà ăn miếng đầu tiên rồi bảo ngon nhất trong cả nồi." },
    canhnoi: { n: "Đêm canh nồi bánh", loc: "nha", t: 4, o: { who: ["ba"], fire: 1 }, hint: "Ngồi canh nồi bánh với bà", p: "Thắp hương xong, hai bà cháu lại ra ngồi bên bếp lửa. Bà kể Tết ngày xưa, bạn tựa vai bà ngủ gật trong tiếng pháo xa." },
    thaphuong: { n: "Giao thừa bên bà", loc: "nha", t: 4, o: { who: ["ba"], dao: 1 }, hint: "Ở nhà đón giao thừa", p: s => "Bà cầm tay bạn cùng cắm nén hương. Bà chúc cháu học giỏi, chóng lớn. Bạn chúc bà sống thật lâu, Tết nào cũng gói bánh cùng cháu." + (s.f.tet_anhong ? " Trên bàn thờ, ông trong ảnh như cũng đang lắng nghe." : "") },
    lixi: { n: "Phong bao cho ông lão", loc: "song", t: 4, o: { phao: 1, who: ["ong"] }, hint: "Mang phong bao đỏ ra sông đêm ba mươi", p: "Ông lão nhận bao lì xì, đôi mắt đỏ hoe: “Mấy chục năm rồi mới có người mừng tuổi ông.” Ông chèo đò đưa bạn ra giữa sông xem pháo hoa." },
    uoc: { n: "Điều ước năm mới", loc: "song", t: 4, o: { phao: 1, float: 1 }, hint: "Giữ lòng thật bình yên", p: "Bạn nhắm mắt, ước một điều thật khẽ. Khi mở mắt, chùm pháo hoa lớn nhất vừa nở đúng trên đầu, như ai đó đã nghe thấy." },
    phaonuoc: { n: "Pháo hoa dưới nước", loc: "song", t: 4, o: { phao: 1 }, hint: "Ra bờ sông đón giao thừa", p: "Pháo hoa nở hai lần: một trên trời, một dưới mặt sông. Bạn ngồi giữa hai bầu trời rực rỡ, đón năm mới thật lặng lẽ." },

    tet_chensut: { n: "Chiếc chén sứt", loc: "nha", t: 1, o: { who: ["ba"], fire: 1 }, hint: "Vội vàng bên bàn thờ", p: "Cạch một tiếng, miệng chén sứ của ông sứt một mẩu nhỏ. Bạn rụt tay lại, mặt đỏ bừng. Bà cầm chén lên ngắm rồi cười: “Ngày xưa ông cũng làm sứt một chiếc y như thế.” Bà xoay chỗ sứt vào trong, hai bà cháu lau nốt, thật chậm." },
    tet_maimuc: { n: "Đôi tay lem mực", loc: "cho", t: 3, o: { dao: 1 }, hint: "Ngồi thật lâu bên ông đồ", p: "Bạn mài mực cho ông đồ tới lúc chợ vãn, hai tay đen nhẻm. Trước khi cuốn chiếu, ông viết tặng bạn chữ Chăm, mực còn ướt. Bà quay lại đón, nhìn đôi tay bạn rồi bật cười, bảo nhà mình có thêm một ông đồ nhỏ." },
    tet_bando: { n: "Chợ hoa lúc tan", loc: "cho", t: 4, o: { dao: 1 }, hint: "Giúp một người lạ ở chợ hoa", p: "Bạn ở lại gọi khách giúp cô bán hoa tới khi đèn lồng trong chợ thắp lên. Chậu cúc cuối cùng vừa có người mua, cô dúi vào tay bạn một nhành đào nhỏ: “Lộc của cháu đấy.” Bạn chạy về, thấy bà đã đứng đầu ngõ chờ, tay cầm sẵn chiếc áo ấm." },
    tet_lan: { n: "Trống lân mở năm", loc: "dinh", t: 4, o: { lion: 1, phao: 1, kids: 1 }, hint: "Đi theo tiếng trống tùng tùng", p: "Đoàn lân nhảy vào giữa sân đình, râu đỏ rung rinh. Ông Địa xoa đầu bạn, rồi trao dùi cho bạn gõ ba tiếng trống mở năm mới. Tùng, tùng, tùng, cả làng vỗ tay rộn rã." },
    tet_bancu: { n: "Người bạn cũ của ông", loc: "song", t: 4, o: { phao: 1, who: ["ong"] }, hint: "Mang chuyện về ông ra bờ sông", p: "Nghe bạn kể về tấm ảnh trên bàn thờ, ông lão lặng đi một lúc. “Ngày trẻ, ông cháu với ông năm nào cũng ngồi đúng chỗ này đón giao thừa.” Hai ông cháu ngồi cạnh nhau ngắm pháo hoa, như còn một người nữa đang ngồi cùng." },
    tet_mungtuoi: { n: "Mừng tuổi đầu năm", loc: "nha", t: 0, w: "drip", o: { who: ["ba"], dao: 1 }, hint: "Chúc Tết bà sáng mùng Một", p: s => "Bạn khoanh tay chúc bà mạnh khỏe, sống lâu. Bà cười móm mém, dúi vào túi áo mới của bạn một phong bao đỏ." + (s.it.lixi ? " Bạn rút bao lì xì mua ở chợ ra: “Cháu cũng mừng tuổi bà.” Bà cầm phong bao, ngắm mãi không thôi." : " “Lì xì lấy may, cháu cất đi, đừng tiêu vội nhé.”") },
    tet_ngunuong: { n: "Ngủ nướng mùng Một", loc: "nha", t: 0, w: "drip", o: { who: ["ba"], fire: 1 }, hint: "Chăn ấm quá, dậy làm gì vội", p: "Bạn kéo chăn trùm kín đầu, nghe mưa xuân lắc rắc trên mái ngói. Bà không gọi, chỉ khẽ đặt bên gối một đĩa mứt gừng. Ngày đầu năm bắt đầu chậm rãi như thế, ấm và thơm." },
    tet_quat: { n: "Chậu quất bên hiên", loc: "nha", t: 0, w: "drip", o: { who: ["ba"], dao: 1 }, hint: "Mang chút sắc vàng từ chợ hoa về", p: "Bạn bê chậu quất ra hiên, xoay cho phía nhiều quả chín nhất hướng ra cổng. Bà khen quả sai thế này thì năm nay nhà mình sung túc. Một chú chim sẻ sà xuống, nghiêng đầu ngó mấy quả vàng." },
    tet_chunhan: { n: "Chữ Nhẫn cạnh ảnh ông", loc: "nha", t: 0, o: { who: ["ba"], fire: 1 }, hint: "Kể cho ông đồ nghe về ông", p: "Bạn treo chữ Nhẫn lên cạnh tấm ảnh, đúng chỗ ngày xưa ông vẫn treo. Bà đứng nhìn rất lâu rồi khẽ nói: “Ông mà thấy, chắc vui lắm.” Khói hương sáng mùng Một bay lên, quấn quanh nét chữ." },
    tet_xongdat: { n: "Bước chân xông đất", loc: "ngo", t: 0, w: "drip", o: { dao: 1 }, hint: "Là người đầu tiên vào nhà hàng xóm", p: "Bạn bước chân phải qua cổng, nói thật to: “Cháu chúc bác năm mới lúa đầy bồ!” Bác Tư cười khà khà, bảo vía cháu nhẹ, năm nay ruộng nhà bác thế nào cũng trĩu bông. Bác rót cho bạn chén nước vối, dúi thêm nắm kẹo lạc." },
    tet_chuvung: { n: "Chữ vụng giữa nhà", loc: "nha", t: 0, w: "drip", o: { chu: 1 }, hint: "Tự tay viết một chữ ở chợ Tết", p: "Bạn đưa bác Tư tờ giấy đỏ có chữ An mình viết, nét còn run run. Bác trịnh trọng treo ngay giữa nhà. Cả ngày, ai tới chúc Tết bác cũng chỉ lên khoe: “Chữ của đứa cháu xông đất nhà tôi đấy!”" },
    tet_xongti: { n: "Xông nhà bạn thân", loc: "ngo", t: 0, w: "drip", o: { dog: 1, who: ["ti"] }, hint: "Giữ lời hẹn với một người bạn", p: "Bạn vừa bước qua cổng nhà Tí, chó Vện đã chạy ra vẫy đuôi tít mù. Mẹ Tí lì xì bạn một phong bao đỏ. Còn Tí thì hớn hở chạy sang xông đất nhà bác Tư thay bạn, về khoe được bác cho cả túi kẹo." },
    tet_chucong: { n: "Ấm trà đầu năm", loc: "song", t: 0, w: "drip", o: { who: ["ong"] }, hint: "Nhận lời hẹn của người ngồi một mình", p: "Ông lão ngồi đầu đò, ấm trà bốc khói nghi ngút. Thấy bạn, ông rót ngay chén trà đầu năm: “Tết này ông có khách rồi.” Hai ông cháu nhìn mặt sông còn vương xác pháo, kể chuyện con cá, con đò tới lúc mặt trời lên cao." },
  },
});
