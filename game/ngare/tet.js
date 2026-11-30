/* Câu chuyện kỉ niệm: truyện "Tết ở quê". Xem hướng dẫn viết ở game/ngare/README.md */
NGARE.story({
  id: "tet", n: "Tết ở quê", start: "tet_1",
  items: {
    dao: { n: "Cành đào", p: { b: "#5a3a24", p: "#f6a8c0", P: "#e8608a" }, r: [".p...p..", "pPp.pPp.", ".pb.bp..", "..b.b..p", "...bb.pP", "...b..p.", "...b....", "...b...."] },
    chu: { n: "Chữ Phúc", p: { r: "#c8302a", k: "#1a1010", y: "#ffd24a" }, r: ["rrrrrrrr", "ryrrrryr", "rrkkkkrr", "rrkrrkrr", "rkkkkkkr", "rrkrkrrr", "ryrkrryr", "rrrrrrrr"] },
    lixi: { n: "Bao lì xì", p: { r: "#d8302a", R: "#a8201a", y: "#ffd24a" }, r: [".rrrrrr.", ".RRRRRR.", ".rRRRRr.", ".rryyrr.", ".ryrryr.", ".rryyrr.", ".rrrrrr.", "........"] },
  },
  needf: { goibanh: "tự gói bánh" },
  nodes: {
    tet_1: { t: 0, loc: "nha", who: ["ba"], o: { dao: 1 }, text: "Hai mươi tám Tết. Sân nhà bà đầy lá dong, gạo nếp và đỗ xanh. Bà xắn tay áo: “Năm nay cháu gói bánh chưng với bà nhé?”", ch: [
      { l: "Học gói bánh chưng", flag: "goibanh", eff: { than: 1 }, res: "Chiếc bánh đầu tiên của bạn hơi méo. Bà sửa lại góc cho vuông rồi cười: “Lần sau sẽ đẹp hơn.”", go: "tet_2" },
      { l: "Ra vườn chọn cành đào", give: "dao", eff: { tomo: 1 }, res: "Bạn chọn được cành đào nụ chi chít, mới hé vài bông hồng phấn.", go: "tet_2" },
      { l: "Ngồi lau lá dong", eff: { yen: 1 }, res: "Từng tàu lá xanh mướt dưới tay bạn. Bà khen cháu lau sạch, bánh sẽ xanh đẹp.", go: "tet_2" } ] },
    tet_2: { t: 1, loc: "cho", who: ["ba"], o: { dao: 1 }, text: "Chợ Tết đông nghịt người. Hàng hoa, hàng câu đối đỏ, hàng mứt gừng bày kín hai bên đường.", ch: [
      { l: "Xin ông đồ chữ Phúc", give: "chu", eff: { yen: 1 }, res: "Ông đồ viết chữ Phúc thật to trên giấy đỏ, mực còn thơm: “Treo trước cửa, cả năm may mắn.”", go: "tet_3" },
      { l: "Mua bao lì xì đỏ", give: "lixi", res: "Bạn bỏ vào bao mấy đồng tiền lẻ mới cứng, định mừng tuổi một người đặc biệt.", go: "tet_3" },
      { l: "Xách giỏ đồ giúp bà", eff: { than: 1 }, res: "Giỏ nặng trĩu măng khô, miến và mứt. Bà dúi cho bạn miếng mứt dừa ăn dọc đường.", go: "tet_3" } ] },
    tet_3: { t: 2, loc: "nha", who: ["ba"], o: { fire: 1, dao: 1 }, text: "Chiều ba mươi. Nồi bánh chưng sôi lục bục trên bếp củi, khói bay thơm cả xóm. Bà nhờ bạn để ý lửa.", ch: [
      { l: "Ngồi canh nồi bánh với bà", flag: "canh", eff: { than: 1, yen: 1 }, res: "Hai bà cháu ngồi bên bếp lửa, bà nướng cho bạn củ khoai thơm lừng.", go: "tet_4" },
      { l: "Sang chúc Tết sớm nhà Tí", flag: "ti", eff: { than: 1 }, res: "Tí khoe bộ quần áo mới, hẹn bạn giao thừa ra đình đếm ngược.", go: "tet_4" },
      { l: "Lên đồi nhìn làng đón Tết", eff: { tomo: 1 }, res: "Từ trên đồi, khói bếp bay lên từ mọi mái nhà, nối thành một dải mây lam.", go: "tet_4" } ] },
    tet_4: { t: 3, loc: "ngo", who: s => s.f.ti ? ['ti'] : ['ba'], o: { dao: 1 }, text: "Hoàng hôn cuối năm. Nhà nhà treo đèn, mùi hương trầm thoang thoảng khắp ngõ. Sắp tới giao thừa rồi.", ch: [
      { l: "Ra sân đình xem pháo hoa", res: "Sân đình đã đông người, ai cũng mặc áo mới.", go: "tet_dinh" },
      { l: "Ở nhà đón giao thừa với bà", res: "Bà đã bày mâm ngũ quả và đĩa bánh chưng lên bàn thờ.", go: "tet_nha" },
      { l: "Ra bờ sông chờ năm mới", res: "Bờ sông vắng lặng, chỉ có gió xuân hây hẩy.", go: "tet_song" } ] },
    tet_dinh: { t: 4, loc: "dinh", who: s => s.f.ti ? ['ti'] : [], o: { phao: 1, dao: 1 }, text: "Giao thừa ở sân đình. Mọi người ngửa cổ chờ, đèn lồng đỏ lắc lư trong gió.", ch: [
      { l: "Đếm ngược cùng Tí", need: { f: "ti" }, end: "demnguoc" },
      { l: "Hái một cành lộc đầu năm", need: { st: "tomo", v: 2 }, end: "hailoc" },
      { l: "Ngắm pháo hoa", end: "phaohoa" } ] },
    tet_nha: { t: 4, loc: "nha", who: ["ba"], o: { fire: 1, dao: 1 }, text: "Giao thừa ở nhà. Khói hương nghi ngút, bà khấn khẽ rồi quay sang nhìn bạn.", ch: [
      { l: "Dán chữ Phúc lên cửa", need: { it: "chu" }, end: "phuc" },
      { l: "Cắm cành đào lên bàn thờ", need: { it: "dao" }, end: "daono" },
      { l: "Bóc chiếc bánh chưng mình gói", need: { f: "goibanh" }, end: "banhmeo" },
      { l: "Thắp nén hương cùng bà", end: s => s.f.canh ? 'canhnoi' : 'thaphuong' } ] },
    tet_song: { t: 4, loc: "song", who: [], o: { phao: 1 }, text: "Pháo hoa bắt đầu nở trên trời, in bóng xuống mặt sông. Ông lão đánh cá đang ngồi một mình trên đò.", ch: [
      { l: "Mừng tuổi ông lão", need: { it: "lixi" }, end: "lixi" },
      { l: "Ước một điều cho năm mới", need: { st: "yen", v: 2 }, end: "uoc" },
      { l: "Ngắm pháo hoa soi bóng nước", end: "phaonuoc" } ] },
  },
  ends: {
    demnguoc: { n: "Đếm ngược", loc: "dinh", t: 4, o: { phao: 1, who: ["ti"] }, hint: "Hẹn một người bạn đón giao thừa", p: "“Năm, bốn, ba, hai, một!” Bạn và Tí hét to cùng cả làng. Pháo hoa nổ tung trên đầu, Tí ôm vai bạn: “Chúc mừng năm mới, bạn thân!”" },
    hailoc: { n: "Cành lộc đầu năm", loc: "dinh", t: 4, o: { phao: 1, dao: 1 }, hint: "Tò mò đủ nhiều trước giao thừa", p: "Bạn bẻ một nhánh lộc non trước cửa đình mang về cho bà. Bà cắm vào lọ, bảo năm nay nhà mình sẽ đầy may mắn." },
    phaohoa: { n: "Pháo hoa giao thừa", loc: "dinh", t: 4, o: { phao: 1, kids: 1 }, hint: "Ra sân đình đón giao thừa", p: "Từng chùm pháo hoa đỏ, vàng, xanh bung nở. Bạn há miệng nhìn tới mỏi cổ, quên cả lạnh." },
    phuc: { n: "Chữ Phúc trước cửa", loc: "nha", t: 4, o: { who: ["ba"], chu: 1, dao: 1 }, hint: "Xin chữ ở chợ Tết", p: "Bạn dán chữ Phúc lên cánh cửa gỗ. Bà đứng lùi lại ngắm, gật gù: “Ngay ngắn lắm. Năm nay nhà mình đón phúc rồi.”" },
    daono: { n: "Đào nở giao thừa", loc: "nha", t: 4, o: { who: ["ba"], dao: 1 }, hint: "Tự tay chọn cành đào", p: "Đúng lúc giao thừa, nụ đào trên bàn thờ bung nở thêm mấy bông. Bà bảo đào nở đúng Tết là điềm lành, cháu chọn cành giỏi lắm." },
    banhmeo: { n: "Chiếc bánh méo", loc: "nha", t: 4, o: { who: ["ba"], fire: 1 }, hint: "Tự gói một chiếc bánh chưng", p: "Chiếc bánh méo của bạn bóc ra vẫn xanh, dẻo, nhân đỗ vàng ươm. Bà ăn miếng đầu tiên rồi bảo ngon nhất trong cả nồi." },
    canhnoi: { n: "Đêm canh nồi bánh", loc: "nha", t: 4, o: { who: ["ba"], fire: 1 }, hint: "Ngồi canh nồi bánh với bà", p: "Thắp hương xong, hai bà cháu lại ra ngồi bên bếp lửa. Bà kể Tết ngày xưa, bạn tựa vai bà ngủ gật trong tiếng pháo xa." },
    thaphuong: { n: "Giao thừa bên bà", loc: "nha", t: 4, o: { who: ["ba"], dao: 1 }, hint: "Ở nhà đón giao thừa", p: "Bà cầm tay bạn cùng cắm nén hương. Bà chúc cháu học giỏi, chóng lớn. Bạn chúc bà sống thật lâu, Tết nào cũng gói bánh cùng cháu." },
    lixi: { n: "Phong bao cho ông lão", loc: "song", t: 4, o: { phao: 1, who: ["ong"] }, hint: "Mua lì xì ở chợ Tết", p: "Ông lão nhận bao lì xì, đôi mắt đỏ hoe: “Mấy chục năm rồi mới có người mừng tuổi ông.” Ông chèo đò đưa bạn ra giữa sông xem pháo hoa." },
    uoc: { n: "Điều ước năm mới", loc: "song", t: 4, o: { phao: 1, float: 1 }, hint: "Giữ lòng thật bình yên", p: "Bạn nhắm mắt, ước một điều thật khẽ. Khi mở mắt, chùm pháo hoa lớn nhất vừa nở đúng trên đầu, như ai đó đã nghe thấy." },
    phaonuoc: { n: "Pháo hoa dưới nước", loc: "song", t: 4, o: { phao: 1 }, hint: "Ra bờ sông đón giao thừa", p: "Pháo hoa nở hai lần: một trên trời, một dưới mặt sông. Bạn ngồi giữa hai bầu trời rực rỡ, đón năm mới thật lặng lẽ." },
  },
});
