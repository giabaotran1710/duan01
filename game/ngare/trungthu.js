/* Câu chuyện kỉ niệm: truyện "Đêm Trung thu". Xem hướng dẫn viết ở game/ngare/README.md */
NGARE.story({
  id: "trungthu", n: "Đêm Trung thu", start: "tt_chieu",
  items: {
    sao: { n: "Đèn ông sao", p: { r: "#c8302a", R: "#e8574a", y: "#ffd24a" }, r: ["...r....", "...rr...", "rrrRRrrr", ".rRyyRr.", "..RyyR..", ".rR..Rr.", ".r....r.", "........"] },
    cachep: { n: "Đèn cá chép", p: { o: "#e8742a", O: "#ffb05a", K: "#111" }, r: ["........", ".oo....o", "oOOooooo", "oKOOOOoo", "oOOooooo", ".oo....o", "........", "........"] },
    banhdeo: { n: "Bánh dẻo", p: { w: "#d8d0c0", W: "#f4efe4" }, r: ["..wwww..", ".wWWWWw.", "wWwWWwWw", "wWWwwWWw", "wWWwwWWw", "wWwWWwWw", ".wWWWWw.", "..wwww.."] },
    mat: { n: "Mặt nạ ông Địa", p: { p: "#f4c48a", K: "#2a1a10", R: "#c8302a", w: "#fff" }, r: [".pppppp.", "pppppppp", "pKKppKKp", "pppppppp", "pRRRRRRp", "ppRwwRpp", ".pRRRRp.", "..pppp.."] },
    tohe: { n: "Tò he con gà", p: { y: "#ffd24a", r: "#d8402e", K: "#111", g: "#4aa84a", b: "#8a5a2a" }, r: ["..r.....", ".yyy....", ".yKy..g.", "yyyyy.gg", ".yyyyyyg", "..yyyyy.", "...b.b..", "...b.b.."] },
  },
  needf: {  },
  nodes: {
    tt_chieu: { t: 2, loc: "nha", who: ["ba"], text: "Rằm tháng Tám. Bà ngồi chẻ nan tre ngoài hiên: “Năm nay cháu muốn bà làm đèn gì?”", ch: [
      { l: "Đèn ông sao", give: "sao", eff: { than: 1 }, res: "Bà dán giấy bóng kính đỏ, đèn ông sao năm cánh sáng rực khi thắp nến.", go: "tt_cho" },
      { l: "Đèn cá chép", give: "cachep", eff: { yen: 1 }, res: "Bà vẽ vảy cá thật khéo, chiếc đèn cá chép như sắp quẫy đuôi bơi đi.", go: "tt_cho" },
      { l: "Tự tay làm lấy", give: "sao", flag: "tulam", eff: { tomo: 1 }, res: "Đèn ông sao của bạn méo xẹo một cánh, nhưng bà bảo đẹp nhất xóm.", go: "tt_cho" } ] },
    tt_cho: { t: 3, loc: "cho", who: ["ba"], text: "Chợ chiều rằm bày đầy bánh nướng, bánh dẻo, mặt nạ giấy bồi và đầu lân đủ màu.", ch: [
      { l: "Mua bánh dẻo nhân đậu xanh", give: "banhdeo", res: "Chiếc bánh dẻo trắng ngần in hình con cá. Bạn định để dành ăn với bà.", go: "tt_ngo" },
      { l: "Mua mặt nạ ông Địa", give: "mat", eff: { tomo: 1 }, res: "Mặt nạ cười toe toét, đeo vào ai nhìn cũng phải bật cười.", go: "tt_ngo" },
      { l: "Xem ông cụ nặn tò he", give: "tohe", eff: { yen: 1 }, res: "Ông cụ nặn thoăn thoắt, rồi tặng bạn một chú gà tò he đỏ vàng.", go: "tt_ngo" } ] },
    tt_ngo: { t: 3, loc: "ngo", who: ["ti"], text: "Hoàng hôn. Tiếng trống “tùng dinh dinh” vang khắp ngõ. Tí và đám trẻ đang tập hợp, còn bà ngồi ở hiên nhìn theo.", ch: [
      { l: "Nhập đoàn rước đèn với Tí", flag: "ti", eff: { than: 1 }, res: "Đoàn rước đi vòng quanh xóm rồi kéo về sân đình.", go: "tt_dinh" },
      { l: "Đưa bà ra bờ sông ngắm trăng", eff: { than: 1 }, res: "Bà chống gậy đi chậm, bạn nắm tay bà dẫn ra bến sông.", go: "tt_song" },
      { l: "Leo lên đồi đón trăng lên", eff: { tomo: 1 }, res: "Bạn leo một mạch lên đồi, vừa kịp thấy vành trăng ló khỏi rặng tre.", go: "tt_doi" } ] },
    tt_dinh: { t: 4, loc: "dinh", who: ["ti"], o: { lion: 1 }, text: "Sân đình rực rỡ. Đội lân đang tìm người đóng ông Địa, các cụ bày mâm cỗ đầy bưởi, hồng và bánh nướng.", ch: [
      { l: "Đeo mặt nạ nhảy ông Địa", need: { it: "mat" }, end: "ongdia" },
      { l: "Mang đèn đi thi", need: { it: "sao" }, end: s => s.f.tulam ? 'giaitulam' : 'thiden' },
      { l: "Kể chuyện cho lũ trẻ nghe", need: { st: "than", v: 2 }, end: "kechuyen" },
      { l: "Ngồi chờ phá cỗ", end: "phaco" } ] },
    tt_song: { t: 4, loc: "song", who: ["ba"], o: { moon: 1 }, text: "Trăng rằm soi xuống mặt sông sáng như ban ngày. Bà chỉ lên trăng: “Thấy chú Cuội ngồi gốc cây đa không?”", ch: [
      { l: "Thả đèn cá chép xuống sông", need: { it: "cachep" }, end: "cachep" },
      { l: "Mời bà ăn bánh dẻo", need: { it: "banhdeo" }, end: "banhba" },
      { l: "Nghe trọn chuyện chú Cuội", end: "cuoi" } ] },
    tt_doi: { t: 4, loc: "doi", who: [], o: { moon: 1 }, text: "Đỉnh đồi lộng gió, trăng to như cái mâm bạc treo ngay trên ngọn đa. Dưới chân đồi, đèn đoàn rước lấp lánh như đom đóm.", ch: [
      { l: "Đặt chú gà tò he ngắm trăng cùng", need: { it: "tohe" }, end: "tohe" },
      { l: "Treo đèn lên cành đa", need: { it: "sao" }, end: "dentreo" },
      { l: "Nằm ngắm trăng một mình", end: s => s.it.banhdeo ? 'banhtrang' : 'mottrang' } ] },
  },
  ends: {
    ongdia: { n: "Ông Địa nhí", loc: "dinh", t: 4, o: { lion: 1, kids: 1 }, hint: "Mua mặt nạ ở chợ chiều rằm", p: "Bạn đeo mặt nạ, phe phẩy quạt mo, lắc lư dẫn đầu con lân. Cả sân đình cười nghiêng ngả. Đội lân xin bạn năm sau đóng ông Địa tiếp." },
    thiden: { n: "Hội thi đèn", loc: "dinh", t: 4, o: { kids: 1 }, hint: "Mang đèn ông sao đi thi", p: "Chiếc đèn ông sao của bà được giải nhì, phần thưởng là một túi kẹo lạc. Bạn chạy ngay về khoe bà." },
    giaitulam: { n: "Giải đèn tự làm", loc: "dinh", t: 4, o: { kids: 1, who: ["ti"] }, hint: "Tự tay làm đèn rồi đi thi", p: "Ban giám khảo phát hiện đèn của bạn là tự làm, dù méo một cánh. Họ trao riêng một giải “Đôi tay khéo nhất”. Đó là tấm giấy khen đầu tiên bạn treo ở nhà bà." },
    phaco: { n: "Phá cỗ", loc: "dinh", t: 4, o: { kids: 1 }, hint: "Ở lại sân đình tới lúc phá cỗ", p: "Cụ trưởng thôn hô phá cỗ, lũ trẻ ùa vào. Bạn giành được múi bưởi to nhất và miếng bánh nướng thập cẩm. Trăng lên cao, sân đình vẫn rộn tiếng cười." },
    cachep: { n: "Cá chép vượt sông", loc: "song", t: 4, o: { float: 1, moon: 1, who: ["ba"] }, hint: "Có đèn cá chép khi ra bờ sông", p: "Đèn cá chép trôi chầm chậm theo dòng, ánh nến lung linh trên mặt nước. Bà bảo cá chép vượt được sông thì hóa rồng, điều ước sẽ thành." },
    banhba: { n: "Miếng bánh chia đôi", loc: "song", t: 4, o: { moon: 1, who: ["ba"] }, hint: "Để dành bánh cho bà", p: "Bạn bẻ chiếc bánh dẻo làm đôi, phần to đưa bà. Bà ăn chậm rãi, bảo ngọt hơn bánh của mọi năm. Hai bà cháu ngồi tới khi trăng lên đỉnh đầu." },
    cuoi: { n: "Chú Cuội", loc: "song", t: 4, o: { moon: 1, who: ["ba"] }, hint: "Ngắm trăng bên bà", p: "Bà kể chuyện cây đa thần bay lên cung trăng, kéo theo chú Cuội. Bạn nheo mắt nhìn mãi và hình như thấy cả bóng cây đa thật." },
    tohe: { n: "Bạn tò he", loc: "doi", t: 4, o: { moon: 1 }, hint: "Mang tò he lên đồi", p: "Bạn đặt chú gà tò he lên rễ đa, quay mặt về phía trăng. Hai đứa “ngắm trăng” cùng nhau, gió thổi mát rượi. Bạn kể cho tò he nghe hết chuyện mùa hè." },
    dentreo: { n: "Ngọn đèn trên đồi", loc: "doi", t: 4, o: { moon: 1, treelamp: 1 }, hint: "Mang đèn ông sao lên đồi", p: "Bạn treo đèn ông sao lên cành đa. Từ dưới làng nhìn lên, ai cũng thấy một ngôi sao đỏ sáng trên đỉnh đồi. Bà bảo nhìn là biết cháu bà ở đó." },
    mottrang: { n: "Trăng của riêng mình", loc: "doi", t: 4, o: { moon: 1 }, hint: "Lên đồi đón trăng", p: "Không đèn, không bánh, chỉ có bạn và vầng trăng thật to. Tiếng trống dưới làng vọng lên xa xăm. Một Trung thu yên lặng mà bạn sẽ nhớ mãi." },
    kechuyen: { n: "Người kể chuyện nhí", loc: "dinh", t: 4, o: { kids: 1, who: ["ti"] }, hint: "Thân thiết với mọi người", p: "Bạn kể lại chuyện chú Cuội mà bà hay kể, thêm thắt cả con mèo mướp. Lũ trẻ ngồi vây quanh nghe say sưa, quên cả phá cỗ." },
    banhtrang: { n: "Bánh dẻo dưới trăng", loc: "doi", t: 4, o: { moon: 1 }, hint: "Mang bánh dẻo lên đồi", p: "Bạn ăn bánh dẻo dưới vầng trăng tròn, ngọt lịm. Bạn để dành một nửa, chạy xuống đồi mang về cho bà." },
  },
});
