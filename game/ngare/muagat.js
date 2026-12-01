/* Câu chuyện kỉ niệm: truyện "Mùa gặt". Xem hướng dẫn viết ở game/ngare/README.md */
NGARE.story({
  id: "muagat", n: "Mùa gặt", start: "mg_1",
  items: {
    mg_bong: { n: "Bông lúa chín", p: { y: "#e8c040", Y: "#f6dc6a", g: "#8a9a3a" }, r: ["....Y...", "...YyY..", "..Yy.yY.", "..y.Yy..", ".Yy.y...", ".y..g...", "....g...", "....g..."] },
    mg_chau: { n: "Châu chấu", p: { g: "#5aa83a", G: "#3a7a2a", k: "#111", l: "#9ad06a" }, r: ["........", "........", "...G..G.", "..GgggGk", ".GggllgG", "G.G..G..", ".G....G.", "........"] },
    mg_cua: { n: "Cua đồng", p: { b: "#7a5a3a", B: "#4a3420", k: "#111", o: "#c88a4a" }, r: ["B......B", "BB....BB", ".B.kk.B.", ".bbbbbb.", "bbobbobb", ".bbbbbb.", "B.B..B.B", "........"] },
    mg_trung: { n: "Trứng gà ổ rơm", p: { w: "#f3e6cc", W: "#d8c4a0", y: "#e8c040" }, r: ["........", "...ww...", "..wwww..", ".wwwwww.", ".wwwwwW.", ".wwwwWW.", "..WWWW..", ".yyyyyy."] },
    mg_nam: { n: "Nắm cơm muối vừng", p: { g: "#4f8a3a", w: "#fbfaf2", W: "#e2ddc8", k: "#2a2420" }, r: ["........", "..wwww..", ".wwkwww.", ".wwwwkw.", ".wkwwww.", "gWWWWWWg", "gggggggg", ".gggggg."] },
    mg_ken: { n: "Kèn cọng rạ", p: { y: "#d8b040", Y: "#a8842a", w: "#f6e8a0" }, r: [".......w", "......wy", ".....yY.", "....yY..", "...yY...", "..yY....", ".yY.....", "yY......"] },
  },
  needf: { mg_ti: "rủ Tí đi cùng", mg_chuyen: "nghe chuyện ông", mg_tu: "phụ bác Tư", mg_trau: "bác Tư cho dắt trâu" },
  nodes: {
    mg_1: { t: 0, loc: "nha", who: ["ba"], o: { fire: 1 }, text: "Gà gáy canh tư. Bà ngồi bên bếp lửa mài liềm, tiếng đá xoèn xoẹt. “Lúa chín rộ rồi, hôm nay nhà mình gặt. Cháu dậy được thì theo bà, không thì cứ ngủ thêm.”", ch: [
      { l: "Theo bà ra đồng gặt", eff: { than: 1 }, res: "Bà đội cho bạn chiếc nón cũ. Hai bà cháu đi trên bờ ruộng còn ướt sương, trời mới hửng.", go: "mg_gat" },
      { l: "Trèo lên đống rơm ngoài sân", eff: { yen: 1 }, res: "Đống rơm vụ trước còn thơm mùi nắng. Bạn leo lên, rơm lún xuống êm như nệm.", go: "mg_rom0" },
      { l: "Chạy ra ngõ gọi Tí", flag: "mg_ti", eff: { tomo: 1 }, res: "Bạn vừa ra tới cổng đã nghe tiếng Vện sủa. Tí đứng đó từ bao giờ, nón lá lệch một bên.", go: "mg_ngo" } ] },
    mg_rom0: { t: 0, loc: "nha", who: [], o: { rom: 1 }, text: "Trên đống rơm, bạn thấy cả xóm còn mờ trong sương. Khói bếp nhà ai bay lên thẳng tắp. Đâu đây có con gà mái cục tác inh ỏi, như vừa làm được việc gì to tát lắm.", ch: [
      { l: "Nằm thêm một chút thôi", end: "mg_ngurom" },
      { l: "Bới tìm chỗ gà cục tác", give: "mg_trung", eff: { tomo: 1 }, res: "Trong một hõm rơm có quả trứng gà còn ấm. Bạn ủ vào túi áo rồi chạy ra đồng tìm bà.", go: "mg_gat" },
      { l: "Ra ngõ ngóng Tí", flag: "mg_ti", res: "Tí đang dắt Vện đi qua, thấy bạn tóc dính đầy rơm thì cười ngặt nghẽo.", go: "mg_ngo" } ] },
    mg_ngo: { t: 0, loc: "ngo", who: ["ti"], o: { dog: 1 }, text: "Tí xách cái giỏ tre, Vện chạy vòng quanh chân. “Mùa gặt là mùa của bọn mình đấy! Châu chấu béo, cua đồng cũng béo. Cậu muốn đi đâu trước?”", ch: [
      { l: "Bắt châu chấu bờ ruộng", give: "mg_chau", eff: { tomo: 1 }, res: "Hai đứa úp nón chụp châu chấu. Con nào cũng béo múp, nhảy tanh tách trong giỏ.", go: "mg_mot" },
      { l: "Ra mương bắt cua", res: "Tí dẫn bạn đi tắt qua ruộng đã gặt, gốc rạ chọc nhồn nhột gan bàn chân.", go: "mg_muong" },
      { l: "Kéo Tí ra ruộng nhà bà", eff: { than: 1 }, res: "Bà thấy hai đứa thì mừng lắm: “Thêm hai đứa phụ là bà nhàn rồi.” Hai đứa xúm vào bó lúa tới tận trưa.", go: "mg_bo" } ] },
    mg_gat: { t: 0, loc: "dong", who: s => s.f.mg_ti ? ["ba", "ti"] : ["ba"], o: { lua: 1 }, text: s => "Cánh đồng chín vàng tới tận chân trời. Bà khom lưng, tay trái nắm khóm lúa, tay phải kéo liềm, nghe roạt một tiếng." + (s.it.mg_trung ? " Quả trứng trong túi áo vẫn còn ấm." : "") + " “Cắt sát gốc cháu nhé.”", ch: [
      { l: "Cầm liềm gặt cùng bà", eff: { than: 1 }, res: "Mấy khóm đầu bạn cắt xiêu vẹo. Bà cầm tay chỉ lại, tới khóm thứ mười thì nghe roạt gọn như bà.", go: "mg_bo" },
      { l: "Nhặt bông lúa rơi", give: "mg_bong", eff: { yen: 1 }, res: "Bạn đi sau bà, nhặt từng bông lúa rơi. Bông to nhất hạt chắc mẩy, bạn giữ riêng.", go: "mg_tre" },
      { l: "Đuổi theo con châu chấu", give: "mg_chau", eff: { tomo: 1 }, res: "Con châu chấu nhảy qua ba thửa ruộng mới chịu nằm trong tay bạn. Phía xa, lũ trẻ đang í ới gọi nhau.", go: "mg_mot" },
      { l: "Ngồi bờ ruộng trông ấm chè", eff: { yen: 1 }, end: "mg_amnuoc" } ] },
    mg_bo: { t: 1, loc: "dong", who: s => s.f.mg_ti ? ["ba", "ti"] : ["ba"], o: { lua: 1 }, text: "Nắng lên cao. Lúa gặt xong được bó thành lượm, xếp thành đụn trên bờ. Bà lau mồ hôi, chỉ ra đầu đường: “Kia, xe trâu nhà bác Tư tới rồi đấy.”", ch: [
      { l: "Gánh lượm lúa nhỏ vào bóng tre", eff: { than: 1 }, res: "Đôi quang gánh nhỏ của bà hồi con gái vừa vặn với vai bạn. Bạn đi lảo đảo, bà đi sau cười mãi.", go: "mg_tre" },
      { l: "Chạy ra đón xe trâu", flag: "mg_tu", eff: { tomo: 1 }, res: "Bác Tư ném cho bạn đầu dây buộc lúa: “Giữ chặt vào, giỏi thì chiều bác cho dắt trâu.”", go: "mg_xe" } ] },
    mg_mot: { t: 1, loc: "dong", who: ["ti"], o: { lua: 1, kids: 1 }, text: s => "Ở mấy thửa ruộng gặt xong, lũ trẻ trong xóm đi mót lúa, đứa nào cũng đeo một cái giỏ." + (s.f.mg_ti ? " Tí kéo bạn chen vào giữa: “Chỗ này nhiều bông rơi lắm!”" : " Một cậu bé đội nón lá vẫy bạn: “Tớ là Tí, nhà bên cạnh bà cậu đấy. Lại đây mót cùng!”"), ch: [
      { l: "Mót lúa cùng Tí", give: "mg_bong", flag: "mg_ti", eff: { yen: 1 }, res: "Bạn cúi lom khom nhặt từng bông. Tới trưa, giỏ đã lưng lửng, bạn cài một bông đẹp nhất lên vành nón.", go: "mg_tre" },
      { l: "Nhờ Tí dạy làm kèn rạ", give: "mg_ken", flag: "mg_ti", res: "Tí bẻ một cọng rạ, khía một đường, thổi “tò te”. Bạn thử mãi mới kêu được, cả bọn vỗ tay rầm rầm.", go: "mg_tre" },
      { l: "Theo lũ trẻ xem máy tuốt lúa", eff: { tomo: 1 }, res: "Cả bọn chạy ùa về phía có tiếng máy nổ, giỏ lúa đeo bên hông nảy tưng tưng.", go: "mg_may" },
      { l: "Lấy châu chấu nhử cua", need: { it: "mg_chau" }, take: "mg_chau", res: "Tí mách cua đồng mê châu chấu lắm, rồi quay lại mót lúa tiếp. Bạn xách giỏ ra mương thử xem.", go: "mg_muong" } ] },
    mg_muong: { t: 1, loc: "dong", who: s => s.f.mg_ti ? ["ti"] : [], o: { lua: 1 }, text: "Con mương chạy dọc cánh đồng, nước trong thấy cả đáy. Bờ mương lỗ chỗ những hang cua, thỉnh thoảng một cái càng thò ra rồi thụt vào.", ch: [
      { l: "Thò tay móc hang cua", give: "mg_cua", eff: { tomo: 1 }, res: "Bạn nín thở, thò tay vào hang. Một con cua to bằng bàn tay bị lôi ra, càng giơ lên đòi đánh nhau.", go: "mg_tre" },
      { l: "Tát mương cùng Tí", need: { f: "mg_ti" }, give: "mg_cua", eff: { than: 1 }, res: "Hai đứa đắp bờ, lấy nón tát nước. Mương cạn, cua cá lóc ngóc đầy đáy. Tí rủ đi khoe ở sân máy tuốt.", go: "mg_may" },
      { l: "Rón rén bước xuống mương", eff: { yen: 1 }, end: "mg_lamlem" } ] },
    mg_tre: { t: 1, loc: "luytre", who: s => s.f.mg_ti ? ["ba", "ti"] : ["ba"], text: s => "Trưa. Bà trải lá chuối dưới bóng tre, mở gói cơm nắm muối vừng và ấm chè vối." + (s.it.mg_cua ? " Bà liếc cái giỏ, cười: “Cua ở đâu mà to thế?”" : " Gió tre mát rượi.") + " Ngoài đồng, nắng trắng lóa.", ch: [
      { l: "Gói một nắm cơm để dành", give: "mg_nam", res: "Bà gói nắm cơm vào lá chuối cho bạn: “Lát đói thì ăn, hay thấy ai đói thì cho.”", go: "mg_may" },
      { l: "Nghe bà kể mùa gặt năm xưa", flag: "mg_chuyen", eff: { than: 1 }, res: "Bà kể ngày xưa ông gánh lúa khỏe nhất xóm, chiều nào cũng cưỡi trâu thổi kèn rạ đi tắm trâu.", go: "mg_xe" },
      { l: "Về trước phơi thóc với bà", eff: { yen: 1 }, res: "Bà xếp lá chuối gọn lại: “Ừ, về sớm cho kịp nắng.”", go: "mg_phoi" },
      { l: "Đưa bà giỏ cua", need: { it: "mg_cua" }, take: "mg_cua", flag: "mg_canhcua", eff: { than: 1 }, res: "Bà xách giỏ lên ngắm: “Tối nay bà giã cua nấu canh rau đay, ăn với cơm mới thì nhất.”", go: "mg_phoi" } ] },
    mg_may: { t: 2, loc: "dinh", who: s => s.f.mg_ti ? ["ti"] : [], o: { rom: 1, kids: 1 }, text: "Sân đình chiều nay ầm ầm tiếng máy tuốt lúa. Bác Tư đứng cạnh máy, bụi rơm bám đầy tóc. Thóc chảy vàng vào bao, rơm bay tung như tuyết.", ch: [
      { l: "Ôm lúa đưa cho bác Tư", flag: "mg_tu", eff: { than: 1 }, res: "Bạn ôm từng ôm lúa đưa lên. Bác Tư gật gù: “Được việc đấy, lát theo xe bác ra đồng.”", go: "mg_xe" },
      { l: "Gom rơm thành đống", eff: { yen: 1 }, res: "Bạn ôm rơm chất lên xe cải tiến. Bác Tư bảo rơm này mang về sau nhà bà cho bà đun bếp.", go: "mg_rom" },
      { l: "Hứng thóc mang về sân phơi", res: "Bạn bưng thúng thóc nặng trĩu về nhà, mồ hôi nhễ nhại mà vui.", go: "mg_phoi" },
      { l: "Mời bác Tư nắm cơm", need: { it: "mg_nam" }, take: "mg_nam", flag: "mg_trau", eff: { than: 1 }, res: "Bác Tư cảm động, ăn ngon lành: “Từ sáng tới giờ bác chưa có gì vào bụng. Chiều nay con Mộc nhà bác cho cháu dắt.”", go: "mg_xe" } ] },
    mg_xe: { t: 2, loc: "dong", who: [], o: { lua: 1, trau: 1 }, text: s => "Xe trâu chở lúa kẽo kẹt trên đường đất. Con trâu Mộc đen bóng, đuôi phe phẩy đuổi ruồi." + (s.f.mg_tu ? " Bác Tư nhận ra bạn, vẫy lên ngồi trên đống lúa." : " Bác Tư đi bên cạnh, cầm sợi thừng."), ch: [
      { l: "Ngồi trên xe lúa về làng", end: "mg_xelua" },
      { l: "Theo trâu ra sông tắm", eff: { tomo: 1 }, res: "Dỡ lúa xong, bác Tư tháo ách. Con Mộc thở phì phì, đi thẳng một mạch ra bến sông.", go: "mg_tamtrau" },
      { l: "Xin bác cầm thừng dắt trâu", need: { f: "mg_tu" }, flag: "mg_trau", res: "Bác Tư đưa sợi thừng: “Cứ đi chậm, nó hiền lắm.” Con Mộc ngoan ngoãn đi theo bạn ra sông.", go: "mg_tamtrau" },
      { l: "Nhặt bông lúa rơi dọc đường", give: "mg_bong", eff: { yen: 1 }, res: "Bạn đi sau xe, nhặt những bông lúa rơi. Tới cổng nhà bà thì tay đã ôm được một nắm vàng.", go: "mg_rom" } ] },
    mg_phoi: { t: 2, loc: "nha", who: ["ba"], text: "Sân gạch nhà bà trải kín thóc mới, vàng óng dưới nắng chiều. Bà đưa bạn cái cào gỗ. Đàn gà đứng ngoài hiên, rình lúc không ai để ý.", ch: [
      { l: "Đi chân trần rẽ luống thóc", eff: { yen: 1 }, res: "Thóc ấm và ram ráp dưới chân. Bạn rẽ thành từng luống thẳng tắp, bà khen “khéo như ông”.", go: "mg_hh" },
      { l: "Ngồi trông thóc cho bà", end: "mg_vunthoc" },
      { l: "Ra sau nhà xem đống rơm mới", eff: { tomo: 1 }, res: "Sau nhà, đống rơm mới chất cao hơn cả mái bếp, thơm nức mùi nắng.", go: "mg_rom" } ] },
    mg_rom: { t: 3, loc: "nha", who: s => s.f.mg_ti ? ["ti"] : [], o: { rom: 1 }, text: s => "Hoàng hôn. Đống rơm mới vàng rực sau nhà, cây cọc tre cắm trên đỉnh như cái mũi tên chỉ lên trời." + (s.f.mg_ti ? " Tí đã ngồi chồm hỗm dưới chân đống rơm." : " Trong bếp, bà bắt đầu nhóm lửa."), ch: [
      { l: "Trèo lên tận đỉnh đống rơm", need: { st: "tomo", v: 2 }, end: "mg_khoi" },
      { l: "Đào hang trốn tìm với Tí", need: { f: "mg_ti" }, end: "mg_trontim" },
      { l: "Vào bếp giúp bà nấu cơm", eff: { than: 1 }, res: "Bà đưa bạn nắm rơm khô. Lửa bén, khói thơm mùi rạ mới.", go: "mg_com" },
      { l: "Nằm trên rơm chờ trăng lên", eff: { yen: 1 }, res: "Bạn nằm ngửa trên rơm. Trời tím dần, rồi ở phía đông, một vầng trăng to và vàng ló lên.", go: "mg_trang" } ] },
    mg_tamtrau: { t: 3, loc: "song", who: s => s.f.mg_ti ? ["ti"] : [], o: { trau: 1 }, text: s => "Bến sông lúc hoàng hôn, lũ trẻ dắt trâu xuống tắm. Con Mộc đằm mình dưới nước, chỉ còn cái đầu và đôi sừng." + (s.it.mg_ken ? " Cọng kèn rạ trong túi áo cọ vào tay bạn." : "") + " Xa xa, con đò của ông lão neo bên bãi.", ch: [
      { l: "Cưỡi trâu về chuồng", need: { f: "mg_trau" }, end: "mg_cuoitrau" },
      { l: "Té nước kỳ lưng cho trâu", end: "mg_kytrau" },
      { l: "Sang bãi chào ông lão", eff: { than: 1 }, res: "Ông lão đang gỡ lưới, thấy bạn thì cười: “Ở lại đây đợi trăng lên với ông.”", go: "mg_bensong" },
      { l: "Về khi bà gọi", res: "Tiếng bà gọi vọng ra từ đầu ngõ. Bạn chạy về, quần còn ướt sũng, vừa kịp lúc bà dọn mâm.", go: "mg_com" } ] },
    mg_hh: { t: 3, loc: "ngo", who: ["ba"], text: s => "Hoàng hôn. Khói rạ bay là là trên mái nhà, mùi cơm mới thơm cả ngõ." + (s.st.than >= 3 ? " Bà đứng đợi ở cổng, xoa đầu bạn: “Hôm nay cháu giúp bà nhiều quá.”" : " Bà đứng ở cổng, tay che mắt nhìn ra đồng."), ch: [
      { l: "Về ăn cơm gạo mới", res: "Bà mở vung nồi, hơi cơm bốc lên thơm phức.", go: "mg_com" },
      { l: "Ra sân thóc ngắm trăng", res: "Bà bảo trăng mùa gặt bao giờ cũng to và vàng nhất năm.", go: "mg_trang" },
      { l: "Ra bến sông tìm ông lão", eff: { tomo: 1 }, res: "Bạn chạy ra bến. Con đò của ông lão vẫn neo đó, ông đang nhóm lửa trên mũi đò.", go: "mg_bensong" } ] },
    mg_com: { t: 4, loc: "nha", who: ["ba"], o: { fire: 1 }, text: s => "Mâm cơm dọn ra giữa hiên. Nồi cơm gạo mới hạt nào cũng căng tròn, dẻo thơm." + (s.f.mg_canhcua ? " Bát canh cua rau đay xanh mướt ở giữa mâm." : " Có đĩa cà muối và bát nước rau luộc.") + " Bà xới bát đầu tiên đặt riêng ra.", ch: [
      { l: "Cắm bông lúa lên bàn thờ ông", need: { it: "mg_bong" }, end: "mg_moiong" },
      { l: "Nhờ bà rang châu chấu", need: { it: "mg_chau" }, end: "mg_chauchau" },
      { l: "Đưa bà quả trứng ổ rơm", need: { it: "mg_trung" }, end: "mg_trung" },
      { l: "Ăn bát cơm gạo mới", end: s => s.f.mg_canhcua ? "mg_canhcua" : "mg_commoi" } ] },
    mg_trang: { t: 4, loc: "nha", who: s => s.f.mg_ti ? ["ba", "ti"] : ["ba"], o: { moon: 1, rom: 1 }, text: "Trăng mùa gặt lên to như cái nong, vàng như thóc mới. Sân thóc đã quét sạch, mát lạnh dưới chân. Bà trải chiếu cói, đặt ấm chè bên cạnh.", ch: [
      { l: "Thổi kèn rạ dưới trăng", need: { it: "mg_ken" }, end: "mg_kentrang" },
      { l: "Nằm trên rơm cùng Tí", need: { f: "mg_ti" }, end: "mg_trangrom" },
      { l: "Nghe bà kể chuyện", end: s => s.f.mg_chuyen ? "mg_ongxua" : "mg_trangba" },
      { l: "Chơi rồng rắn với lũ trẻ", eff: { tomo: 1 }, end: "mg_choitrang" } ] },
    mg_bensong: { t: 4, loc: "song", who: ["ong"], o: { boat: 1, moon: 1 }, text: "Đêm xuống, trăng trải một vệt vàng trên sông. Ông lão ngồi ở mũi đò, nướng mấy con cá nhỏ trên bếp than. “Mùa gặt năm nào ông cũng chở lúa thuê cho cả xóm đấy.”", ch: [
      { l: "Mời ông lão nắm cơm", need: { it: "mg_nam" }, end: "mg_dodem" },
      { l: "Thả cua về với sông", need: { it: "mg_cua" }, end: "mg_thacua" },
      { l: "Ngồi nghe ông lão hát", end: "mg_hatdo" } ] },
  },
  ends: {
    mg_ngurom: { n: "Giấc ngủ trên rơm", loc: "nha", t: 0, o: { rom: 1, nome: 1 }, hint: "Ngủ nướng ở một chỗ thơm mùi nắng", p: "Bạn chỉ định nhắm mắt một chút. Lúc mở mắt, nắng đã lên ngang ngọn tre, trên bụng đắp chiếc áo cũ của bà. Dưới chân đống rơm có nắm xôi bà để phần, còn ấm." },
    mg_amnuoc: { n: "Ấm chè bờ ruộng", loc: "dong", t: 0, o: { lua: 1, who: ["ba"] }, hint: "Ở yên một chỗ mà vẫn giúp được bà", p: "Bạn ngồi bờ ruộng trông ấm chè vối. Mỗi lần bà đứng thẳng lưng, bạn lại rót một bát mang ra. Cả buổi sáng chỉ có thế, mà bà khen với cả xóm rằng cháu bà biết thương bà." },
    mg_lamlem: { n: "Đứa trẻ lấm bùn", loc: "nha", t: 1, o: { who: ["ba"] }, hint: "Bờ mương trơn hơn bạn tưởng", p: "Bạn trượt chân, ngồi phịch xuống mương, bùn lấm tới mang tai. Bà nhìn thấy thì cười chảy nước mắt, dắt về múc nước giếng dội cho. Từ đó bà gọi bạn là “con cua đồng” của bà." },
    mg_vunthoc: { n: "Vun thóc chạy mưa", loc: "nha", t: 2, w: "rainbow", o: { who: ["ba"] }, hint: "Ngồi trông thóc một buổi chiều", p: "Mây đen kéo tới, bà hô “mưa!”. Hai bà cháu cào thóc vun đống, trùm bạt, vừa xong thì mưa rào đổ xuống. Mưa tạnh, cầu vồng vắt qua sân, hai bà cháu ướt như chuột lột mà cười mãi." },
    mg_xelua: { n: "Xe lúa về làng", loc: "ngo", t: 3, o: { trau: 1 }, hint: "Ngồi trên một chuyến xe chậm", p: "Bạn ngồi trên đỉnh đống lúa, cao hơn cả bờ rào. Bánh xe kẽo kẹt, bác Tư nghêu ngao hát, con Mộc cứ thong thả đi như chẳng có gì phải vội. Cả con đường về làng thơm mùi lúa." },
    mg_khoi: { n: "Ngọn rơm ngắm khói", loc: "nha", t: 3, o: { rom: 1 }, hint: "Tò mò đủ để trèo thật cao", p: "Từ đỉnh đống rơm, bạn thấy khói bếp nhà nhà bay lên một lượt, trắng như những sợi chỉ nối mái nhà với trời. Cánh đồng gặt xong trải dài tới chân đồi. Bạn ngồi yên ngắm mãi, tới khi tiếng bà gọi ăn cơm vọng lên mới chịu tụt xuống." },
    mg_trontim: { n: "Hang trong đống rơm", loc: "nha", t: 3, o: { rom: 1, who: ["ti"] }, hint: "Một trò chơi cần hai người", p: "Bạn đào một cái hang trong đống rơm, chui vào nằm im. Tí đi tìm ba vòng không thấy, tới lúc bạn hắt xì một cái thì cả hai lăn ra cười. Tối đó tóc hai đứa vẫn còn đầy rơm." },
    mg_cuoitrau: { n: "Trên lưng trâu", loc: "dong", t: 3, o: { lua: 1, trau: 1, nome: 1 }, hint: "Được bác Tư tin tưởng", p: s => "Con Mộc cõng bạn từ bến sông về, bước đều như ru. Hoàng hôn đỏ rực sau lưng." + (s && s.f.mg_chuyen ? " Bạn chợt nghĩ ngày xưa ông cũng ngồi đúng chỗ này, cũng ngắm đúng cánh đồng này." : " Bạn thấy mình như ông tướng nhỏ đi duyệt cả cánh đồng.") },
    mg_kytrau: { n: "Trâu đằm sông", loc: "song", t: 3, o: { trau: 1 }, hint: "Ra bến sông lúc hoàng hôn", p: "Bạn vốc nước kỳ lưng cho con Mộc. Nó lim dim mắt, thở phì một hơi sung sướng. Mặt sông nhuộm hồng, tiếng cười của lũ trẻ lan ra tận bờ bên kia." },
    mg_moiong: { n: "Bông lúa mời ông", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Giữ lại một bông lúa đẹp", p: s => "Bạn cắm bông lúa chín vào bình trên bàn thờ ông. Bà đặt bát cơm mới bên cạnh, thắp nén hương: “Ông ơi, năm nay được mùa.”" + (s && s.f.mg_chuyen ? " Bạn nhớ lời bà kể trưa nay, và thấy như ông đang mỉm cười." : " Khói hương bay lên rất thẳng.") },
    mg_chauchau: { n: "Đĩa châu chấu rang", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Mang về một chiến lợi phẩm biết nhảy", p: "Bà rang châu chấu với lá chanh, giòn rụm, thơm lừng cả nhà. Bà bảo hồi bé bà cũng đi bắt châu chấu, nhưng chưa bao giờ được nhiều như cháu. Bạn biết bà nói thế cho bạn vui, và bạn vui thật." },
    mg_trung: { n: "Quả trứng ổ rơm", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Có thứ còn ấm trong đống rơm sáng sớm", p: "Bà luộc quả trứng, bóc ra, chia làm đôi: nửa cho cháu, nửa cho bà. Lòng đỏ vàng như trăng. Bà bảo con mái mơ ấy hay đẻ rông, cả nhà tìm mãi không ra, vậy mà cháu tìm được." },
    mg_canhcua: { n: "Bát canh cua", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Mang về cho bà thứ gì đó từ mương", p: "Bát canh cua rau đay sánh gạch vàng, chan với cơm mới. Bà gắp cho bạn miếng gạch to nhất, bảo đây là cua cháu bắt nên phải ăn phần ngon nhất. Bạn ăn ba bát mà vẫn còn thòm thèm." },
    mg_commoi: { n: "Bát cơm gạo mới", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Về nhà kịp bữa tối", p: s => "Cơm gạo mới chỉ cần chấm muối vừng cũng ngon. Bà nhìn bạn ăn, bảo hạt gạo này có mồ hôi của cháu trong đó." + (s && s.st.than >= 3 ? " Bạn thấy bát cơm hôm nay ngọt hơn mọi bát cơm từng ăn." : " Bạn nhai thật chậm, nghe vị ngọt lan ra.") },
    mg_kentrang: { n: "Kèn rạ gọi trăng", loc: "nha", t: 4, o: { moon: 1, who: ["ba"] }, hint: "Học được một tiếng kèn ngoài đồng", p: "Bạn thổi chiếc kèn cọng rạ, tiếng “tò te” lạc giữa đêm trăng. Từ đầu xóm, một tiếng kèn khác thổi đáp lại, rồi thêm tiếng nữa. Bà ngồi trên chiếu, gõ nhịp lên đầu gối như hồi con gái." },
    mg_trangrom: { n: "Ước mơ trên đống rơm", loc: "nha", t: 4, o: { moon: 1, rom: 1, who: ["ti"] }, hint: "Ngắm trăng cùng một người bạn", p: "Bạn và Tí nằm ngửa trên đống rơm, kể cho nhau nghe lớn lên sẽ làm gì. Tí muốn lái máy tuốt lúa, bạn chưa nghĩ ra. Tí bảo không sao, mùa gặt sau nghĩ tiếp cũng được." },
    mg_ongxua: { n: "Mùa gặt của ông", loc: "nha", t: 4, o: { moon: 1, who: ["ba"] }, hint: "Hỏi bà về ông từ buổi trưa", p: "Bà kể tiếp câu chuyện trưa nay: hồi bà còn con gái, ông lén gặt hộ bà cả một sào ruộng rồi giả vờ như không phải mình. Bà phát hiện vì trên bờ có cọng kèn rạ ông bỏ quên. Bà cười, mắt lấp lánh như trăng." },
    mg_trangba: { n: "Trăng mùa gặt", loc: "nha", t: 4, o: { moon: 1, who: ["ba"] }, hint: "Ngồi chiếu với bà dưới trăng", p: s => "Bà kể sự tích chú Cuội ngồi gốc cây đa, giọng đều đều như tiếng quạt nan. Bạn gối đầu lên đùi bà, mùi chè vối và mùi rơm mới quyện vào nhau." + (s && s.st.yen >= 3 ? " Chú Cuội chưa kịp lên cung trăng thì bạn đã ngủ say." : " Trăng mỗi lúc một sáng.") },
    mg_choitrang: { n: "Rồng rắn dưới trăng", loc: "nha", t: 4, o: { moon: 1, kids: 1 }, hint: "Có tiếng trẻ con ngoài sân thóc", p: "Lũ trẻ trong xóm kéo sang sân thóc nhà bà, nắm áo nhau chơi rồng rắn lên mây. Bạn làm khúc đuôi, bị bắt ba lần liền mà vẫn cười nắc nẻ. Bóng cả đoàn dài ngoằng dưới trăng." },
    mg_dodem: { n: "Nắm cơm cho ông lão", loc: "song", t: 4, o: { boat: 1, moon: 1, nome: 1 }, hint: "Giữ phần cơm trưa cho ai đó", p: "Ông lão ăn nắm cơm muối vừng, bảo lâu lắm rồi mới được ăn cơm gạo mới. Rồi ông chèo đò đưa bạn một vòng dọc bờ, chỉ những thửa ruộng ngày xưa ông chở lúa. Mái chèo khua vỡ cả vệt trăng." },
    mg_thacua: { n: "Con cua về nhà", loc: "song", t: 4, o: { moon: 1, who: ["ong"] }, hint: "Giữ con cua tới tận đêm", p: "Bạn đặt con cua xuống mép nước. Nó đứng ngẩn ra một lúc, giơ càng như chào, rồi bò ngang vào bóng trăng. Ông lão gật đầu: “Mai nó lại béo thêm, cho đứa khác bắt.”" },
    mg_hatdo: { n: "Câu hò trên sông", loc: "song", t: 4, o: { boat: 1, moon: 1, ff: 16 }, hint: "Ra bến sông khi trăng lên", p: "Ông lão cất giọng hò, câu hò về mùa gặt và hạt lúa mẩy trĩu bông. Tiếng hò trôi theo dòng nước, đom đóm lập lòe trên bãi. Bạn thuộc được nửa câu, ê a hò theo suốt đường về." },
  },
});
