/* Câu chuyện kỉ niệm: truyện "Đêm Trung thu". Xem hướng dẫn viết ở game/ngare/README.md
   Sơ đồ nhánh:
   tt_chieu ─ đèn sao/cá chép ─────────────► tt_cho
            ├ tự làm ─► tt_lamden ─────────► tt_cho
            └ hái bưởi ─► tt_buoi ─┬ ăn bưởi với bà ─► [tt_buoivuon]
                                   ├ trèo ─► tt_rom ─┬ ngủ ─► [tt_ngurom]
                                   │                 └ khoe bà / gọi Tí ─► tt_tiabuoi
                                   └ khều ─► tt_tiabuoi ─┬ chó bông ─► tt_mamnha ─┬ [tt_mamhien] [tt_cokhach]
                                                         │                       └ ra đình ─► tt_ngo
                                                         └ mặt Cuội ─► tt_ngo
   tt_cho ─ mua bánh/mặt nạ/tò he ─► tt_ngo;  xem lân ─► tt_lac ─┬ [tt_tayba]
                                                                 └ cô bán bánh / theo Tí ─► tt_ngo
   tt_ngo ─┬ rước ─► tt_ruoc ─┬ nhặt đèn / cuối đoàn ─► tt_ngaba ─┬ [tt_traden] [tt_ruocsong]
           │                  │                                  ├ ─► tt_dinh
           │                  │                                  └ ─► tt_do
           │                  └ đầu đoàn (có sao) ─► tt_chay ─┬ [tt_khungtre]
           │                                                  └ ─► tt_denmoi ─┬ [tt_hienden]
           │                                                                  └ ─► tt_dinh / tt_doi
           ├ ─► tt_dinh   ├ ─► tt_song (─► tt_do)   └ ─► tt_doi
*/
NGARE.story({
  id: "trungthu", n: "Đêm Trung thu", start: "tt_chieu",
  items: {
    sao: { n: "Đèn ông sao", p: { r: "#c8302a", R: "#e8574a", y: "#ffd24a" }, r: ["...r....", "...rr...", "rrrRRrrr", ".rRyyRr.", "..RyyR..", ".rR..Rr.", ".r....r.", "........"] },
    cachep: { n: "Đèn cá chép", p: { o: "#e8742a", O: "#ffb05a", K: "#111" }, r: ["........", ".oo....o", "oOOooooo", "oKOOOOoo", "oOOooooo", ".oo....o", "........", "........"] },
    banhdeo: { n: "Bánh dẻo", p: { w: "#d8d0c0", W: "#f4efe4" }, r: ["..wwww..", ".wWWWWw.", "wWwWWwWw", "wWWwwWWw", "wWWwwWWw", "wWwWWwWw", ".wWWWWw.", "..wwww.."] },
    mat: { n: "Mặt nạ ông Địa", p: { p: "#f4c48a", K: "#2a1a10", R: "#c8302a", w: "#fff" }, r: [".pppppp.", "pppppppp", "pKKppKKp", "pppppppp", "pRRRRRRp", "ppRwwRpp", ".pRRRRp.", "..pppp.."] },
    tohe: { n: "Tò he con gà", p: { y: "#ffd24a", r: "#d8402e", K: "#111", g: "#4aa84a", b: "#8a5a2a" }, r: ["..r.....", ".yyy....", ".yKy..g.", "yyyyy.gg", ".yyyyyyg", "..yyyyy.", "...b.b..", "...b.b.."] },
    tt_buoi: { n: "Quả bưởi", p: { g: "#6aa84a", G: "#a8d86a", l: "#2f6b2a", b: "#6a4a2a" }, r: ["....bl..", "...bll..", ".gggggg.", "gGGggggg", "gGgggggg", "gggggggg", ".gggggg.", "..gggg.."] },
    tt_chobong: { n: "Chó bông bưởi", p: { w: "#f4e2b0", W: "#d8b878", K: "#2a1a10", r: "#e86a6a" }, r: ["ww....ww", "wWwwwwWw", ".wwwwww.", ".wKwwKw.", ".wwrrww.", ".wwKKww.", "..wwww..", "..W..W.."] },
    tt_matcuoi: { n: "Mặt Cuội vỏ bưởi", p: { g: "#5a9a3a", G: "#8ac85a", y: "#ffd24a", b: "#6a4a2a" }, r: ["...bb...", ".gggggg.", "gGggggGg", "gyyggyyg", "gggggggg", "gyggggyg", ".gyyyyg.", "..gggg.."] },
    tt_dentho: { n: "Đèn con thỏ", p: { w: "#ffffff", p: "#f07a8a", K: "#111", y: "#ffd24a" }, r: ["..w..w..", "..wp.wp.", "..ww.ww.", ".wwwwwww", ".wKwwwKw", ".wwwpwww", ".wwyyyww", "..wwwww."] },
  },
  needf: { tt_tichieu: "rủ Tí sang từ chiều" },
  newo: {
    tt_caybuoi: "Cây bưởi sau nhà trĩu quả xanh to tròn, tán lá rậm, đứng cạnh hiên nhà (dùng cho cảnh vườn chiều).",
    tt_mamco: "Mâm cỗ Trung thu nhỏ bày trên chiếu ở hiên: chú chó bông tỉa bằng múi bưởi ngồi giữa, quanh là hồng đỏ, bánh nướng, cốm, một ngọn nến.",
  },
  nodes: {
    tt_chieu: { t: 2, loc: "nha", who: ["ba"], o: { tt_caybuoi: 1 }, text: "Rằm tháng Tám. Bà ngồi chẻ nan tre ngoài hiên, sau nhà cây bưởi ông trồng đang trĩu quả. “Năm nay cháu muốn bà làm đèn gì?”", ch: [
      { l: "Đèn ông sao", give: "sao", eff: { than: 1 }, res: "Bà dán giấy bóng kính đỏ, đèn ông sao năm cánh sáng rực khi thắp nến.", go: "tt_cho" },
      { l: "Đèn cá chép", give: "cachep", eff: { yen: 1 }, res: "Bà vẽ vảy cá thật khéo, chiếc đèn cá chép như sắp quẫy đuôi bơi đi.", go: "tt_cho" },
      { l: "Tự tay làm lấy", eff: { tomo: 1 }, res: "Bà đưa bạn nắm nan tre, mấy tờ giấy bóng kính đỏ và bát hồ nấu bằng cơm nguội.", go: "tt_lamden" },
      { l: "Ra vườn hái bưởi trước đã", eff: { tomo: 1 }, res: "Bà cười: “Ừ, có bưởi mới thành mâm cỗ. Cẩn thận kẻo gai cào xước tay.”", go: "tt_buoi" } ] },
    tt_lamden: { t: 2, loc: "nha", who: ["ba"], text: "Bạn uốn nan thành năm cánh, buộc chỉ, phết hồ. Cánh thứ năm cứ bung ra mãi. Bà ngồi bên, tay phe phẩy quạt nan, mắt không rời tay bạn.", ch: [
      { l: "Tự dán nốt, méo cũng mặc", give: "sao", flag: "tulam", eff: { tomo: 1 }, res: "Đèn ông sao của bạn méo xẹo một cánh, nhưng bà bảo đẹp nhất xóm.", go: "tt_cho" },
      { l: "Nhờ bà sửa lại cánh méo", give: "sao", eff: { than: 1 }, res: "Bà cầm tay bạn nắn lại từng nan. “Ngày xưa ông dạy bà làm đúng như thế này đấy.”", go: "tt_cho" } ] },
    tt_buoi: { t: 2, loc: "nha", who: ["ba"], o: { tt_caybuoi: 1 }, text: "Quả nào cũng to bằng cái đầu bạn. Quả to nhất treo tít trên cành cao, đung đưa trong nắng chiều. Bà đứng dưới gốc, tay cầm sẵn cái rổ.", ch: [
      { l: "Trèo lên hái quả to nhất", give: "tt_buoi", eff: { tomo: 1 }, res: "Bạn trèo tới chạc ba, vặn mãi quả bưởi mới chịu rời cành. Tụt xuống, chân tay mỏi nhừ, bạn ôm bưởi ngồi phịch xuống đống rơm sau bếp.", go: "tt_rom" },
      { l: "Lấy sào khều quả thấp", give: "tt_buoi", eff: { yen: 1 }, res: "Quả bưởi rơi bịch xuống bãi cỏ, lăn tròn tới chân bà. Bà nhặt lên ngửi: “Thơm thế này là ngọt lắm.”", go: "tt_tiabuoi" },
      { l: "Ngồi bóc bưởi với bà dưới gốc", eff: { than: 1 }, end: "tt_buoivuon" } ] },
    tt_rom: { t: 3, loc: "nha", who: [], text: "Đống rơm mới phơi còn ấm nắng, thơm mùi lúa. Quả bưởi nằm gọn trong lòng bạn. Trên kia, nền trời đã ngả màu mật ong, gió đưa mùi khói bếp nhà ai.", ch: [
      { l: "Nhắm mắt một chút thôi", eff: { yen: 1 }, end: "tt_ngurom" },
      { l: "Ôm bưởi vào khoe bà", eff: { than: 1 }, res: "Bà xuýt xoa quả bưởi to, lấy vạt áo lau vỏ cho bóng. “Để bà chỉ cháu tỉa bưởi.”", go: "tt_tiabuoi" },
      { l: "Gọi Tí sang xem bưởi", flag: "tt_tichieu", eff: { than: 1 }, res: "Tí trèo qua hàng rào dâm bụt, nón lá lệch một bên: “Ối, quả to thế! Cho tớ tỉa với.”", go: "tt_tiabuoi" } ] },
    tt_tiabuoi: { t: 3, loc: "nha", who: s => s.f.tt_tichieu ? ["ba", "ti"] : ["ba"], o: { fire: 1 },
      text: s => "Bà bổ bưởi, đưa bạn con dao nhỏ. “Vỏ bưởi dày, tỉa được đủ thứ đấy.” Mùi tinh dầu thơm cay cả hiên nhà." + (s.f.tt_tichieu ? " Tí ngồi xổm bên cạnh, mắt tròn xoe, tay đã cầm sẵn một múi." : ""), ch: [
      { l: "Tỉa múi bưởi thành chó bông", give: "tt_chobong", eff: { yen: 1 }, res: "Bạn xẻ vỏ thành lông xù, gắn hai hạt nhãn làm mắt. Chú chó bông ngồi vểnh tai. Bà bảo phải bày mâm cỗ ngay cho nó có chỗ ngồi.", go: "tt_mamnha" },
      { l: "Khoét vỏ làm mặt chú Cuội", give: "tt_matcuoi", eff: { tomo: 1 }, res: "Bạn khoét hai mắt, một cái miệng cười. Bà đặt mẩu nến vào trong, mặt chú Cuội bừng sáng. Ngoài ngõ, trống đã gióng.", go: "tt_ngo" } ] },
    tt_mamnha: { t: 3, loc: "nha", who: s => s.f.tt_tichieu ? ["ba", "ti"] : ["ba"], o: { fire: 1, tt_mamco: 1 }, text: "Bà trải chiếu ra hiên. Chú chó bông ngồi giữa mâm, quanh là hồng đỏ, na, cốm và chiếc bánh nướng bà để dành. Ngoài ngõ, tiếng trống rước đèn đã giục.", ch: [
      { l: "Ngồi hiên chờ trăng với bà", eff: { yen: 1 }, end: "tt_mamhien" },
      { l: "Giữ Tí ở lại phá cỗ chung", need: { f: "tt_tichieu" }, end: "tt_cokhach" },
      { l: "Bưng chó bông ra đình góp cỗ", eff: { than: 1 }, res: "Bà lót lá chuối vào đĩa cho bạn bưng. “Đi chậm thôi, kẻo chó bông rụng mắt.”", go: "tt_ngo" } ] },
    tt_cho: { t: 3, loc: "cho", who: ["ba"], text: "Chợ chiều rằm bày đầy bánh nướng, bánh dẻo, mặt nạ giấy bồi và đầu lân đủ màu. Bà dặn: “Lạc thì đứng yên dưới gốc gạo đầu chợ, bà tìm.”", ch: [
      { l: "Mua bánh dẻo nhân đậu xanh", give: "banhdeo", res: "Chiếc bánh dẻo trắng ngần in hình con cá. Bạn định để dành ăn với bà.", go: "tt_ngo" },
      { l: "Mua mặt nạ ông Địa", give: "mat", eff: { tomo: 1 }, res: "Mặt nạ cười toe toét, đeo vào ai nhìn cũng phải bật cười.", go: "tt_ngo" },
      { l: "Xem ông cụ nặn tò he", give: "tohe", eff: { yen: 1 }, res: "Ông cụ nặn thoăn thoắt, rồi tặng bạn một chú gà tò he đỏ vàng.", go: "tt_ngo" },
      { l: "Chen vào xem múa lân", eff: { tomo: 1 }, res: "Đầu lân đỏ chồm qua mặt, trống dồn rộn rã. Lúc bạn quay lại, chỗ bà đứng chỉ còn gánh chè của bà hàng xóm.", go: "tt_lac" } ] },
    tt_lac: { t: 3, loc: "cho", who: [], o: { lion: 1 }, text: "Chợ đông nghịt, chỗ nào cũng toàn lưng người lớn. Bạn kiễng chân gọi “Bà ơi!” mà tiếng trống lân át cả. Gốc gạo đầu chợ ở ngay kia, nhưng chân bạn cứ muốn đi tìm.", ch: [
      { l: "Đứng yên dưới gốc gạo chờ bà", eff: { yen: 1 }, end: "tt_tayba" },
      { l: "Hỏi cô bán bánh dẻo", give: "banhdeo", eff: { than: 1 }, res: "Cô bán bánh dắt bạn đi một vòng, tìm thấy bà ở hàng tò he. Cô dúi thêm chiếc bánh dẻo: “Ăn cho đỡ sợ nhé.”", go: "tt_ngo" },
      { l: "Đi theo tiếng trống lân", flag: "tt_gapti", eff: { tomo: 1 }, res: "Theo con lân một quãng, bạn đụng ngay Tí đang ngồi trên vai bố. Tí hét gọi bà ầm cả chợ, rồi cả nhóm cùng về.", go: "tt_ngo" } ] },
    tt_ngo: { t: 3, loc: "ngo", who: ["ti"], text: s => "Hoàng hôn. Tiếng trống “tùng dinh dinh” vang khắp ngõ. Tí và đám trẻ đang tập hợp, còn bà ngồi ở hiên nhìn theo." + (s.it.tt_chobong ? " Lũ trẻ xúm lại ngắm đĩa chó bông bưởi trên tay bạn." : s.it.tt_matcuoi ? " Mặt chú Cuội vỏ bưởi của bạn cười toe trong ánh nến." : s.f.tt_gapti ? " Tí vẫn chưa thôi kể chuyện bạn lạc ở chợ." : ""), ch: [
      { l: "Nhập đoàn rước đèn với Tí", flag: "ti", eff: { than: 1 }, res: "Tí kéo tay bạn vào hàng. Trống cái đi đầu, đèn nối đuôi nhau, câu hát vang cả xóm.", go: "tt_ruoc" },
      { l: "Đi tắt ra đình chờ phá cỗ", eff: { yen: 1 }, res: "Bạn đi tắt qua bờ ruộng, tới đình khi các cụ còn đang bày mâm.", go: "tt_dinh" },
      { l: "Đưa bà ra bờ sông ngắm trăng", eff: { than: 1 }, res: "Bà chống gậy đi chậm, bạn nắm tay bà dẫn ra bến sông.", go: "tt_song" },
      { l: "Leo lên đồi đón trăng lên", eff: { tomo: 1 }, res: "Bạn leo một mạch lên đồi, vừa kịp thấy vành trăng ló khỏi rặng tre.", go: "tt_doi" } ] },
    tt_ruoc: { t: 4, loc: "ngo", who: ["ti"], o: { kids: 1 }, text: s => "Đoàn rước len qua từng ngõ nhỏ, vừa đi vừa hát “Tết Trung thu rước đèn đi chơi”. Phía trước, một em bé đi lẫm chẫm đánh rơi chiếc đèn con thỏ mà không biết." + (s.it.tt_matcuoi ? " Lũ trẻ cứ ngoái lại nhìn mặt Cuội của bạn." : ""), ch: [
      { l: "Nhặt chiếc đèn rơi", give: "tt_dentho", eff: { than: 1 }, res: "Bạn nhặt chiếc đèn con thỏ lên, nến vẫn còn cháy. Em bé đã lẫn vào đám đông phía trước mất rồi.", go: "tt_ngaba" },
      { l: "Chen lên đi sát đầu đoàn", need: { it: "sao" }, take: "sao", eff: { tomo: 1 }, res: "Bạn giơ cao đèn ông sao, chạy lên ngang trống cái. Ai đó xô nhẹ một cái, ngọn nến nghiêng hẳn sang bên.", go: "tt_chay" },
      { l: "Đi chậm cuối đoàn ngắm đèn", eff: { yen: 1 }, res: "Từ cuối đoàn nhìn lên, cả dãy đèn uốn lượn như con rồng lửa bò qua lũy tre.", go: "tt_ngaba" } ] },
    tt_chay: { t: 4, loc: "ngo", who: ["ti"], o: { kids: 1 }, text: "Phừng một cái, giấy bóng kính bén lửa, đèn ông sao cháy chỉ còn bộ khung tre. Tí lấy nón lá dập tắt tàn lửa. Không ai làm sao cả, chỉ có bạn đứng mếu máo.", ch: [
      { l: "Chạy về nhà tìm bà", res: "Bạn ôm bộ khung tre chạy một mạch về. Bà đang ngồi ở hiên, nhìn là hiểu ngay.", go: "tt_denmoi" },
      { l: "Đi tiếp, soi chung đèn với Tí", eff: { than: 1 }, end: "tt_khungtre" } ] },
    tt_denmoi: { t: 4, loc: "nha", who: ["ba"], o: { fire: 1 }, text: "Bà không mắng câu nào. Bà gỡ giấy cháy, buộc lại nan gãy, dán lớp giấy đỏ còn thừa. Vừa làm bà vừa kể: năm xưa ông cũng làm cháy đèn, rồi thức trắng đêm làm lại cho bà.", ch: [
      { l: "Ngồi bên bà tới khi đèn xong", eff: { yen: 1 }, end: "tt_hienden" },
      { l: "Cầm đèn mới chạy ra đình", give: "sao", flag: "tt_chay", res: "Đèn mới còn thơm mùi hồ. Bà gọi với theo: “Lần này cầm thẳng tay nhé!”", go: "tt_dinh" },
      { l: "Mang đèn mới lên đồi", give: "sao", flag: "tt_chay", eff: { tomo: 1 }, res: "Bạn leo lên đồi, một tay che ngọn nến khỏi gió. Lần này đèn không nghiêng chút nào.", go: "tt_doi" } ] },
    tt_ngaba: { t: 4, loc: "dong", who: ["ti"], o: { kids: 1, moon: 1 }, text: s => "Tới ngã ba đầu làng, đoàn rước tách làm hai: một ngả về sân đình, một ngả men bờ sông. Dưới bến, con đò của ông lão đánh cá vẫn buộc ở cọc." + (s.it.tt_dentho ? " Chiếc đèn con thỏ vẫn sáng trong tay bạn." : ""), ch: [
      { l: "Tìm em bé trả đèn con thỏ", need: { it: "tt_dentho" }, end: "tt_traden" },
      { l: "Theo ngả về sân đình", res: "Ngả này đông nhất. Tiếng trống lân đã rộn ràng phía trước.", go: "tt_dinh" },
      { l: "Theo ngả men bờ sông", eff: { yen: 1 }, end: "tt_ruocsong" },
      { l: "Rẽ xuống bến xin đi đò", flag: "tt_doti", eff: { tomo: 1 }, res: "Bạn kéo Tí rẽ xuống bến. Ông lão đang ngồi vá lưới dưới trăng, gật đầu: “Lên đi, hai đứa ngồi giữa cho cân.”", go: "tt_do" } ] },
    tt_dinh: { t: 4, loc: "dinh", who: ["ti"], o: { lion: 1 }, text: s => "Sân đình rực rỡ. Đội lân đang tìm người đóng ông Địa, các cụ bày mâm cỗ đầy bưởi, hồng và bánh nướng." + (s.f.tt_chay ? " Chiếc đèn bà vừa làm lại sáng đỏ trong tay bạn." : ""), ch: [
      { l: "Đeo mặt nạ nhảy ông Địa", need: { it: "mat" }, end: "ongdia" },
      { l: "Mang đèn đi thi", need: { it: "sao" }, end: s => s.f.tulam && !s.f.tt_chay ? "giaitulam" : "thiden" },
      { l: "Góp chó bông vào mâm cỗ", need: { it: "tt_chobong" }, end: "tt_chobong" },
      { l: "Kể chuyện cho lũ trẻ nghe", need: { st: "than", v: 2 }, end: "kechuyen" },
      { l: "Ngồi chờ phá cỗ", end: "phaco" } ] },
    tt_song: { t: 4, loc: "song", who: ["ba"], o: { moon: 1 }, text: "Trăng rằm soi xuống mặt sông sáng như ban ngày. Bà chỉ lên trăng: “Thấy chú Cuội ngồi gốc cây đa không?” Dưới bến, ông lão đánh cá đang buộc đò.", ch: [
      { l: "Thả đèn cá chép xuống sông", need: { it: "cachep" }, end: "cachep" },
      { l: "Mời bà ăn bánh dẻo", need: { it: "banhdeo" }, end: "banhba" },
      { l: "Nghe trọn chuyện chú Cuội", end: "cuoi" },
      { l: "Xin ông lão chèo đò ra giữa sông", eff: { than: 1 }, res: "Thấy bà, ông lão cười móm mém: “Lên đây, tôi chở hai bà cháu ra giữa dòng.”", go: "tt_do" } ] },
    tt_do: { t: 4, loc: "song", who: s => s.f.tt_doti ? ["ti"] : ["ba"], o: { boat: 1, moon: 1, nome: 1 }, text: s => "Mái chèo khua nhẹ, con đò trôi ra giữa dòng. Trăng vỡ thành trăm mảnh quanh mạn đò rồi lại liền như cũ." + (s.f.tt_doti ? " Tí ngồi im thin thít, lần đầu bạn thấy cậu ấy chịu ngồi yên." : " Bà kéo vạt áo che gió cho bạn."), ch: [
      { l: "Hỏi ông lão chuyện ngày xưa", need: { st: "than", v: 3 }, end: "tt_chuyenong" },
      { l: "Đội mặt Cuội làm trò", need: { it: "tt_matcuoi" }, end: "tt_cuoido" },
      { l: "Lặng im nghe tiếng nước", end: "tt_mainuoc" } ] },
    tt_doi: { t: 4, loc: "doi", who: [], o: { moon: 1 }, text: "Đỉnh đồi lộng gió, trăng to như cái mâm bạc treo ngay trên ngọn đa. Dưới chân đồi, đèn đoàn rước lấp lánh như đom đóm.", ch: [
      { l: "Đặt chú gà tò he ngắm trăng cùng", need: { it: "tohe" }, end: "tohe" },
      { l: "Treo đèn lên cành đa", need: { it: "sao" }, end: "dentreo" },
      { l: "Nằm ngắm trăng một mình", end: s => s.it.banhdeo ? "banhtrang" : "mottrang" } ] },
  },
  ends: {
    ongdia: { n: "Ông Địa nhí", loc: "dinh", t: 4, o: { lion: 1, kids: 1 }, hint: "Có một gương mặt cười toe từ chợ", p: "Bạn đeo mặt nạ, phe phẩy quạt mo, lắc lư dẫn đầu con lân. Cả sân đình cười nghiêng ngả. Đội lân xin bạn năm sau đóng ông Địa tiếp." },
    thiden: { n: "Hội thi đèn", loc: "dinh", t: 4, o: { kids: 1 }, hint: "Mang đèn ông sao đi thi",
      p: s => s.f.tt_chay ? "Chiếc đèn bà làm lại còn thơm mùi hồ, không được giải nào cả. Nhưng nghe bạn kể chuyện đèn cháy, cụ trưởng thôn thưởng riêng cho hai bà cháu một chiếc bánh nướng. Bạn chạy một mạch về, đưa bà nửa to." : "Chiếc đèn ông sao của bà được giải nhì, phần thưởng là một túi kẹo lạc. Bạn chạy ngay về khoe bà." },
    giaitulam: { n: "Giải đèn tự làm", loc: "dinh", t: 4, o: { kids: 1, who: ["ti"] }, hint: "Tự tay làm đèn rồi đi thi", p: "Ban giám khảo nhận ra đèn của bạn là tự tay làm, dù méo một cánh. Họ trao riêng một giải “Đôi tay khéo nhất”. Đó là tấm giấy khen đầu tiên bạn treo ở nhà bà." },
    phaco: { n: "Phá cỗ", loc: "dinh", t: 4, o: { kids: 1 }, hint: "Ở lại sân đình tới lúc phá cỗ", p: "Cụ trưởng thôn hô phá cỗ, lũ trẻ ùa vào. Bạn giành được múi bưởi to nhất và miếng bánh nướng thập cẩm. Trăng lên cao, sân đình vẫn rộn tiếng cười." },
    cachep: { n: "Cá chép vượt sông", loc: "song", t: 4, o: { float: 1, moon: 1, who: ["ba"] }, hint: "Mang chú cá biết sáng ra với dòng sông", p: "Đèn cá chép trôi chầm chậm theo dòng, ánh nến lung linh trên mặt nước. Bà bảo cá chép vượt được sông thì hóa rồng, điều ước sẽ thành." },
    banhba: { n: "Miếng bánh chia đôi", loc: "song", t: 4, o: { moon: 1, who: ["ba"] }, hint: "Để dành bánh cho bà", p: "Bạn bẻ chiếc bánh dẻo làm đôi, phần to đưa bà. Bà ăn chậm rãi, bảo ngọt hơn bánh của mọi năm. Hai bà cháu ngồi tới khi trăng lên đỉnh đầu." },
    cuoi: { n: "Chú Cuội", loc: "song", t: 4, o: { moon: 1, who: ["ba"] }, hint: "Ngắm trăng bên bà", p: "Bà kể chuyện cây đa thần bay lên cung trăng, kéo theo chú Cuội. Bạn nheo mắt nhìn mãi và hình như thấy cả bóng cây đa thật." },
    tohe: { n: "Bạn tò he", loc: "doi", t: 4, o: { moon: 1 }, hint: "Mang tò he lên đồi", p: "Bạn đặt chú gà tò he lên rễ đa, quay mặt về phía trăng. Hai đứa “ngắm trăng” cùng nhau, gió thổi mát rượi. Bạn kể cho tò he nghe hết chuyện mùa hè." },
    dentreo: { n: "Ngọn đèn trên đồi", loc: "doi", t: 4, o: { moon: 1, treelamp: 1 }, hint: "Mang đèn ông sao lên đồi",
      p: s => "Bạn treo đèn ông sao lên cành đa. Từ dưới làng nhìn lên, ai cũng thấy một ngôi sao đỏ sáng trên đỉnh đồi. " + (s.f.tt_chay ? "Bà đứng ở hiên, nhìn chiếc đèn mình vừa làm lại sáng trên cao, khẽ cười." : "Bà bảo nhìn là biết cháu bà ở đó.") },
    mottrang: { n: "Trăng của riêng mình", loc: "doi", t: 4, o: { moon: 1 }, hint: "Lên đồi đón trăng", p: "Chẳng cần đèn, cũng chẳng cần bánh, chỉ có bạn và vầng trăng thật to. Tiếng trống dưới làng vọng lên xa xăm. Một Trung thu yên lặng mà bạn sẽ nhớ mãi." },
    kechuyen: { n: "Người kể chuyện nhí", loc: "dinh", t: 4, o: { kids: 1, who: ["ti"] }, hint: "Thân thiết với mọi người", p: "Bạn kể lại chuyện chú Cuội mà bà hay kể, thêm thắt cả con mèo mướp. Lũ trẻ ngồi vây quanh nghe say sưa, quên cả phá cỗ." },
    banhtrang: { n: "Bánh dẻo dưới trăng", loc: "doi", t: 4, o: { moon: 1 }, hint: "Mang bánh dẻo lên đồi", p: "Bạn giơ chiếc bánh dẻo lên ướm vào vầng trăng: tròn như nhau, trắng như nhau. Cắn một miếng rồi ướm lại, trăng vẫn tròn mà bánh đã khuyết. Bạn bật cười một mình, ăn thật chậm cho trăng kịp lên đỉnh đầu." },
    tt_buoivuon: { n: "Bưởi đầu mùa", loc: "nha", t: 2, o: { tt_caybuoi: 1, who: ["ba"] }, hint: "Ngồi với bà dưới gốc bưởi", p: "Bà bóc quả bưởi đầu mùa, múi nào cũng mọng nước, hơi chua nơi đầu lưỡi. Vỏ bưởi bà phơi trên bậu cửa, bảo mai đun nước gội đầu cho cháu. Chưa kịp làm đèn, mà chiều rằm đã thơm và đủ đầy." },
    tt_ngurom: { n: "Giấc ngủ trên rơm", loc: "nha", t: 4, o: { moon: 1 }, hint: "Hái bưởi xong, nằm nghỉ một chút", p: "Bạn ngủ một mạch trên đống rơm, tay ôm khư khư quả bưởi. Lúc mở mắt, trăng đã lên khỏi ngọn tre, người đã có thêm tấm chăn mỏng bà đắp. Tiếng trống rước đèn vọng về từ xa, nghe như giấc mơ chưa tỉnh." },
    tt_mamhien: { n: "Mâm cỗ trên hiên", loc: "nha", t: 4, o: { moon: 1, fire: 1, tt_mamco: 1, who: ["ba"] }, hint: "Bày cỗ ở nhà rồi chờ trăng", p: "Trăng lên tới đâu, mâm cỗ sáng tới đó. Bà rót chén trà, đặt thêm một chén ở chỗ ông vẫn hay ngồi. Chú chó bông ngồi giữa mâm, đôi mắt hạt nhãn như cũng đang ngắm trăng." },
    tt_cokhach: { n: "Cỗ nhỏ có khách", loc: "nha", t: 4, o: { moon: 1, fire: 1, tt_mamco: 1, dog: 1, who: ["ba", "ti"] }, hint: "Rủ Tí sang từ chiều", p: "Tí ngồi khoanh chân bóc hồng, ăn tới đỏ cả miệng. Chó Vện lén ngửi chú chó bông bưởi rồi hắt xì một cái, cả ba cười chảy nước mắt. Mâm cỗ bé tí mà rộn ràng như cả sân đình." },
    tt_tayba: { n: "Bàn tay bà", loc: "cho", t: 3, o: { who: ["ba"] }, hint: "Lạc ở chợ, nhớ lời bà dặn", p: "Bạn đứng yên dưới gốc gạo đầu chợ, đúng như bà dặn. Chẳng mấy chốc bà lật đật đi tới, thở không ra hơi mà vẫn cười. Bà nắm chặt tay bạn suốt đường về, chặt tới mức đêm ấy lòng bàn tay bạn vẫn còn ấm." },
    tt_khungtre: { n: "Ngôi sao chỉ còn khung", loc: "ngo", t: 4, o: { kids: 1, who: ["ti"] }, hint: "Đèn cháy rồi mà vẫn đi tiếp", p: "Bạn giơ bộ khung tre cháy sém, Tí nghiêng đèn của mình soi cho cả hai. Ai hỏi “Đèn gì lạ thế?”, Tí đáp tỉnh bơ: “Đèn ông sao trong suốt!” Hai đứa cười suốt dọc đường, quên hẳn chuyện đèn cháy." },
    tt_hienden: { n: "Đèn bà làm lại", loc: "nha", t: 4, o: { fire: 1, moon: 1, who: ["ba"] }, hint: "Đèn hỏng thì về với bà", p: "Bà dán mảnh giấy cuối cùng, cắm mẩu nến mới vào giữa. Ngọn đèn ông sao sáng lên ngay hiên nhà, đỏ hơn cả chiếc đèn cũ. Đoàn rước đã đi xa, nhưng bạn thấy chẳng cần đi đâu nữa." },
    tt_traden: { n: "Đèn con thỏ về nhà", loc: "dong", t: 4, o: { kids: 1, moon: 1 }, hint: "Nhặt được thứ người khác đánh rơi", p: "Bạn chen tới, đưa chiếc đèn con thỏ cho em bé đang mếu máo. Em ôm đèn, nín ngay, rồi lí nhí cảm ơn bằng một chiếc bánh nướng bé xíu. Mẹ em xoa đầu bạn: “Cháu nhà ai mà ngoan thế?”" },
    tt_ruocsong: { n: "Rồng lửa bên sông", loc: "song", t: 4, o: { kids: 1, moon: 1, who: ["ti"] }, hint: "Ở ngã ba, chọn ngả ít người", p: "Đoàn rước men theo bờ sông, mỗi chiếc đèn in thêm một chiếc nữa dưới nước. Bạn thấy hai con rồng lửa cùng bò về phía bến, một trên bờ, một dưới dòng. Tí bảo đây mới là ngả đẹp nhất, mà chẳng ai biết." },
    tt_chuyenong: { n: "Bạn đò của ông", loc: "song", t: 4, o: { boat: 1, moon: 1, nome: 1 }, hint: "Thật thân thiết rồi hãy lên đò",
      p: s => "Ông lão kể ngày trẻ, ông với ông của bạn hay chèo đò ra đây đêm rằm, thi nhau đọc thơ trăng. Ông của bạn lần nào cũng thua, mà lần nào cũng cười to nhất. " + (s.f.tt_doti ? "Bạn nhủ thầm về sẽ kể lại hết cho bà nghe." : "Bà ngồi nghe, mỉm cười mà mắt rưng rưng.") },
    tt_cuoido: { n: "Cuội xuống đò", loc: "song", t: 4, o: { boat: 1, moon: 1, nome: 1 }, hint: "Mang mặt Cuội ra giữa sông", p: "Bạn đội mặt Cuội vỏ bưởi lên, ngọn nến bên trong lập lòe. Ông lão giả vờ giật mình: “Ơ, Cuội trên trăng xuống đây làm gì?” rồi cười suýt đánh rơi mái chèo. Từ hôm ấy, gặp bạn ở bến là ông gọi “chú Cuội con”." },
    tt_mainuoc: { n: "Tiếng nước đêm rằm", loc: "song", t: 4, o: { boat: 1, moon: 1, nome: 1 }, hint: "Lên đò, chẳng cần nói gì", p: "Không ai nói gì. Chỉ có tiếng mái chèo khỏa nước, tiếng cá đớp trăng lách tách đâu đó. Bạn thả tay xuống mép đò, nước mát lạnh, và ước đêm nay dài thêm chút nữa." },
    tt_chobong: { n: "Chó bông ở đình", loc: "dinh", t: 4, o: { kids: 1, lion: 1 }, hint: "Tỉa bưởi rồi mang ra đình", p: "Bạn đặt chú chó bông lên mâm cỗ đình, ngay cạnh con cá chép bằng bột. Cụ trưởng thôn đeo kính ngắm mãi, khen tỉa khéo chẳng kém các bà. Lúc phá cỗ, chẳng đứa nào nỡ bóc chú chó bông của bạn." },
  },
});
