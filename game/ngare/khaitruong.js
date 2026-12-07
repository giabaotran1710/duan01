/* Câu chuyện kỉ niệm: truyện "Ngày khai trường". Xem hướng dẫn viết ở game/ngare/README.md */
NGARE.story({
  id: "khaitruong", n: "Ngày khai trường", start: "kt_1",
  items: {
    kt_but: { n: "Bút máy của ông", p: { g: "#d0d0d0", G: "#8a8a8a", r: "#2a4a8a", y: "#e8c040", k: "#1a2a6a" }, r: [".......g", "......gG", ".....rr.", "....ry..", "...rr...", "..rr....", ".Gr.....", "k......."] },
    kt_oi: { n: "Quả ổi bà hái", p: { g: "#3a7a2a", G: "#2a5a1a", l: "#a8d060", L: "#d8f0a0" }, r: ["....g...", "...gG...", "..llll..", ".lLllll.", ".llllll.", ".llllLl.", "..llll..", "........"] },
    kt_hoa: { n: "Bó hoa dại", p: { y: "#f0d040", o: "#c87a20", p: "#e88ab0", g: "#4a8a3a" }, r: ["..y..p..", ".yoy.pp.", "..y.p...", "...gg...", "..g.g...", "...gg...", "...g....", "...g...."] },
    kt_bongbay: { n: "Quả bóng bay đỏ", p: { r: "#e8403a", w: "#ffb0a8", k: "#9a9a9a" }, r: ["..rrr...", ".rrwrr..", ".rwrrr..", ".rrrrr..", "..rrr...", "...r....", "...k....", "....k..."] },
    kt_la: { n: "Lá bàng đỏ", p: { r: "#d8502a", R: "#a83018", b: "#6a4a2a" }, r: ["...rr...", "..rrRr..", ".rrRrrr.", ".rRrrRr.", ".rrRrrr.", "..rRrr..", "...Rr...", "...b...."] },
    kt_phan: { n: "Viên phấn trắng", p: { w: "#fbfbf6", W: "#c8c8c0" }, r: ["........", "........", "......ww", "....wwwW", "..wwwwW.", "wwwwwW..", "wwwW....", ".W......"] },
    kt_bi: { n: "Viên bi ve", p: { w: "#cfe8f0", b: "#5ab0d8", g: "#40c070" }, r: ["........", "..wwww..", ".wbbbbw.", ".wbgbbw.", ".wbbgbw.", ".wbbbbw.", "..wwww..", "........"] },
    kt_truyen: { n: "Truyện tranh của Na", p: { r: "#d8402e", y: "#f0d040", w: "#f4f4ee", k: "#3a2a1a" }, r: ["........", ".rrrrrr.", ".ryyyyr.", ".rykkyr.", ".ryyyyr.", ".rwwwwr.", ".rrrrrr.", "........"] },
  },
  needf: { kt_ti: "đi cùng Tí", kt_ba: "bà dắt đi", kt_na: "làm quen bạn mới", kt_butong: "viết bằng bút của ông", kt_truyen: "mượn truyện của Na", kt_canna: "ngồi cạnh Na", kt_cuaso: "ngồi cạnh cửa sổ", kt_chuyen: "nghe ông lão kể chuyện" },
  nodes: {
    kt_1: { t: 0, loc: "nha", who: ["ba"], o: { fire: 1 }, text: "Trời còn mờ sương. Bà đã là phẳng chiếc áo trắng, đặt cạnh cái cặp mới mua ở chợ phiên. Bà khẽ lay vai bạn: “Dậy đi cháu, hôm nay khai trường.”", ch: [
      { l: "Bật dậy mặc áo mới", eff: { than: 1 }, res: "Áo trắng còn thơm mùi nắng. Bà cài cho bạn từng chiếc cúc, bảo cháu bà lớn thật rồi.", go: "kt_sua" },
      { l: "Kéo chăn ngủ thêm chút nữa", eff: { yen: 1 }, res: "Bạn kéo chăn trùm đầu. Ngoài sân, bà vẫn lách cách dọn mâm xôi.", go: "kt_nuong" },
      { l: "Chạy sang gọi Tí", flag: "kt_ti", eff: { tomo: 1 }, res: "Tí đã đứng ở ngõ từ bao giờ, áo trắng rộng thùng thình, chiếc nón lá đội lệch.", go: "kt_ngo" } ] },
    kt_nuong: { t: 0, loc: "nha", who: [], o: { nome: 1 }, text: "Trong chăn ấm quá. Bạn nghe tiếng gà gáy, tiếng chổi tre quét sân, rồi tiếng bà gọi lần thứ hai, lần này to hơn một chút.", ch: [
      { l: "Năm phút nữa thôi", end: "kt_trongxa" },
      { l: "Tung chăn chạy ra sân", eff: { than: 1 }, res: "Bà đứng chống nạnh, rồi bật cười khi thấy tóc bạn dựng đứng như mào gà.", go: "kt_sua" } ] },
    kt_sua: { t: 0, loc: "nha", who: ["ba"], text: "Bà mở cặp cho bạn xem: mấy quyển vở bọc giấy báo, dán nhãn ghi tên nắn nót. Rồi bà lấy trong túi áo ra một cây bút máy cũ: “Bút của ông đấy. Ông dùng nó viết thư cho bà suốt mấy năm.”", ch: [
      { l: "Nhận cây bút của ông", give: "kt_but", eff: { than: 1 }, res: "Bạn cầm cây bút, thân bút nhẵn bóng vì tay ông cầm nhiều năm. Bạn cất vào ngăn trong cùng của cặp.", go: "kt_duong" },
      { l: "Xin bà quả ổi mang theo", give: "kt_oi", eff: { yen: 1 }, res: "Bà với lên cây ổi, hái quả to nhất còn đọng sương, lau vào vạt áo rồi bỏ vào cặp cho bạn.", go: "kt_duong" },
      { l: "Nhờ bà dắt tới trường", flag: "kt_ba", eff: { than: 1 }, res: "Bà thay áo bà ba mới, đội nón, nắm tay bạn ra ngõ. Tay bà khô và ấm.", go: "kt_duong" } ] },
    kt_ngo: { t: 0, loc: "ngo", who: ["ti"], o: { dog: 1 }, text: "Tí khoe chiếc khăn quàng đỏ anh nó để lại. Vện chạy quanh hai đứa, đuôi ngoe nguẩy. “Đi đường tắt qua đồng cho nhanh, hay đi đường làng?”", ch: [
      { l: "Đi tắt qua bờ ruộng", eff: { tomo: 1 }, res: "Hai đứa xắn quần, nhảy lên bờ ruộng. Sương đọng trên lá lúa làm ướt cả gấu quần.", go: "kt_dong" },
      { l: "Đi đường làng cho sạch giày", eff: { yen: 1 }, res: "Đường làng đông vui lạ. Đứa nào cũng áo trắng, cặp mới, người lớn đứng hai bên ngõ nhìn theo cười.", go: "kt_duong" },
      { l: "Chạy về lấy cặp còn quên", flag: "kt_ba", eff: { than: 1 }, res: "Đi tới đầu ngõ bạn mới thấy lưng nhẹ tênh. Bà đã cầm cặp đuổi theo, tiện đường dắt luôn hai đứa tới trường.", go: "kt_duong" } ] },
    kt_dong: { t: 0, loc: "dong", who: ["ti"], o: { dog: 1 }, text: "Cánh đồng xanh mướt, sương bay là là trên mặt ruộng. Một đàn cò trắng đậu kín thửa bên kia. Bên bờ mương, hoa dại nở vàng nở tím.", ch: [
      { l: "Hái bó hoa dại tặng cô", give: "kt_hoa", eff: { than: 1 }, res: "Bạn hái mấy cành hoa cúc dại, Tí góp thêm cành hoa tím, buộc lại bằng một cọng cỏ gà.", go: "kt_san" },
      { l: "Nhảy qua con mương", eff: { tomo: 1 }, flag: "kt_lam", res: "Bạn nhảy qua được, nhưng chân sau trượt xuống bùn. Tí cười lăn, rồi cúi xuống lau giúp bạn bằng vạt áo nó.", go: "kt_san" },
      { l: "Ngồi xem đàn cò", eff: { yen: 1 }, end: "kt_cotrang" } ] },
    kt_duong: { t: 0, loc: "ngo", who: s => [s.f.kt_ba ? "ba" : null, s.f.kt_ti ? "ti" : null].filter(Boolean), o: { kids: 1 }, text: s => "Con đường tới trường rộn tiếng cười. Ở cổng có ông cụ bán bóng bay, chùm bóng đỏ xanh lắc lư." + (s.f.kt_ba ? " Bà dừng lại sửa cổ áo cho bạn lần thứ ba." : " Tiếng trống thử từ trong sân vọng ra tùng tùng."), ch: [
      { l: "Xin bà mua quả bóng bay", need: { f: "kt_ba" }, give: "kt_bongbay", res: "Bà chọn quả màu đỏ, buộc dây vào cổ tay bạn: “Buộc thế này cho khỏi bay mất.”", go: "kt_san" },
      { l: "Bước thẳng vào cổng trường", eff: { tomo: 1 }, res: "Bạn hít một hơi thật sâu rồi bước qua cổng. Tim đập thình thịch như vừa chạy thi.", go: "kt_san" },
      { l: "Đứng ngắm hàng kẹo bông", eff: { yen: 1 }, flag: "kt_muon", res: "Kẹo bông quay tròn như một đám mây hồng. Bạn đứng ngắm say mê, tới khi tiếng trống giục mới chạy vào.", go: "kt_san" } ] },
    kt_san: { t: 0, loc: "truong", who: s => ["na"].concat(s.f.kt_ti ? ["ti"] : []), o: { kt_bong: 1, kt_hs: 1 }, text: s => (s.f.kt_lam ? "Gấu quần còn lấm bùn, bạn đứng nép sau mấy bạn khác. " : s.f.kt_muon ? "Hàng lối đã xếp gần xong. " : "") + "Sân trường cờ đỏ phấp phới, cây bàng già xòe tán rộng. Dưới gốc bàng có một bạn gái tết hai bím tóc, đứng một mình, mắt hoe đỏ.", ch: [
      { l: "Lại hỏi chuyện bạn gái", flag: "kt_na", eff: { tomo: 1 }, res: "Bạn ấy tên Na, mới theo bố mẹ từ phố về ở với bà ngoại. Na bảo ở đây chưa quen ai cả.", go: "kt_na" },
      { l: "Tặng bó hoa cho cô giáo", need: { it: "kt_hoa" }, take: "kt_hoa", flag: "kt_co", eff: { than: 1 }, res: "Cô giáo trẻ mặc áo dài xanh nhận bó hoa, cài một bông cúc dại lên ve áo. “Cảm ơn em. Em tên gì nhỉ?”", go: "kt_chaoco" },
      { l: "Ngồi dưới gốc bàng", give: "kt_la", eff: { yen: 1 }, res: "Bạn ngồi xuống rễ bàng, nhặt một chiếc lá đỏ au to bằng bàn tay. Trên cành cao có tiếng chim ríu rít.", go: "kt_bang" },
      { l: "Chen lên đứng hàng đầu", eff: { tomo: 1 }, res: "Bạn chen lên hàng đầu, đứng ngay dưới cột cờ. Từ đây thấy rõ cả cái trống to dưới hiên trường.", go: "kt_chaoco" } ] },
    kt_na: { t: 0, loc: "truong", who: s => ["na"].concat(s.f.kt_ti ? ["ti"] : []), o: { kt_hs: 1 }, text: "Na kể ở phố trường to lắm, có cả sân bóng. “Nhưng ở đây có cây bàng đẹp hơn.” Na nói nhỏ, rồi lại nhìn xuống đôi dép mới.", ch: [
      { l: "Chia cho Na quả ổi", need: { it: "kt_oi" }, take: "kt_oi", flag: "kt_na2", eff: { than: 1 }, res: "Bạn bẻ quả ổi làm đôi. Na cắn một miếng, mắt sáng lên: “Ổi ở phố không giòn thế này.”", go: "kt_chaoco" },
      { l: "Giới thiệu Na với Tí", need: { f: "kt_ti" }, flag: "kt_na2", eff: { tomo: 1 }, res: "Tí bỏ nón chào Na một cái rất kiểu cách, làm Na bật cười. Thế là ba đứa đứng chung một hàng.", go: "kt_chaoco" },
      { l: "Rủ Na đứng chung hàng", eff: { tomo: 1 }, res: "Na gật đầu, nắm vạt áo bạn đi theo. Hai đứa đứng cạnh nhau, vai chạm vai.", go: "kt_chaoco" } ] },
    kt_bang: { t: 0, loc: "truong", who: [], o: { kt_hs: 1 }, text: "Gốc bàng to tới ba đứa trẻ ôm không xuể. Rễ nổi lên thành những bậc ngồi nhẵn bóng. Trên chạc cây thứ hai có một cái tổ chim, mấy cái mỏ vàng thò ra.", ch: [
      { l: "Ngồi im nghe chim hót", eff: { yen: 1 }, end: "kt_chimbang" },
      { l: "Chạy vào hàng kẻo muộn", res: "Bạn kẹp chiếc lá bàng vào vở rồi chạy vào hàng, vừa kịp lúc thầy hiệu trưởng bước lên bục.", go: "kt_chaoco" } ] },
    kt_chaoco: { t: 0, loc: "truong", who: s => (s.f.kt_na ? ["na"] : []).concat(s.f.kt_ti ? ["ti"] : []), o: { kt_bong: 1, kt_hs: 1 }, text: s => "Cả trường đứng nghiêm chào cờ. Thầy hiệu trưởng đọc thư, rồi nhìn xuống sân: “Năm nay, thầy muốn một em học sinh mới đánh hồi trống đầu tiên.”" + (s.it.kt_bongbay ? " Quả bóng đỏ trên cổ tay bạn khẽ giật dây." : ""), ch: [
      { l: "Giơ tay xin đánh trống", need: { st: "tomo", v: 2 }, flag: "kt_trong", res: "Cả sân quay lại nhìn. Thầy vẫy bạn lên. Cái trống to hơn bạn tưởng, mặt da căng bóng như mặt trăng.", go: "kt_trong" },
      { l: "Thả bóng bay lên trời", need: { it: "kt_bongbay" }, take: "kt_bongbay", end: "kt_bongbay" },
      { l: "Đứng nghiêm lắng nghe", eff: { yen: 1 }, res: "Một bạn khác lên đánh trống. Tiếng trống tùng tùng dội vào ngực, bạn thấy mình lớn thêm một chút.", go: "kt_lop" } ] },
    kt_trong: { t: 0, loc: "truong", who: [], o: { kt_bong: 1, kt_hs: 1 }, text: "Thầy đặt dùi trống vào tay bạn, bàn tay thầy bọc lấy bàn tay bạn. “Ba hồi chín tiếng nhé. Đánh bằng cả trái tim.”", ch: [
      { l: "Đánh thật mạnh", eff: { tomo: 1 }, end: "kt_tiengtrong" },
      { l: "Đánh chậm, nghe tiếng vang", eff: { yen: 1 }, res: "Bạn đánh từng tiếng, chờ tiếng trước vang hết mới đánh tiếng sau. Cả sân lặng đi nghe. Thầy xoa đầu bạn rồi cho các lớp vào học.", go: "kt_lop" } ] },
    kt_lop: { t: 0, loc: "lop", who: s => ["co"].concat(s.f.kt_na ? ["na"] : []), o: { kt_hs: 1 }, text: s => "Lớp học mới quét vôi vàng, thơm mùi vôi và mùi gỗ bàn ghế. Cô giáo tên Hạnh, giọng nhẹ như gió." + (s.f.kt_co ? " Bông cúc dại vẫn cài trên áo cô." : "") + " Cô bảo cả lớp tự chọn chỗ ngồi.", ch: [
      { l: "Ngồi cạnh Na", need: { f: "kt_na" }, flag: "kt_canna", eff: { tomo: 1 }, res: "Na kéo ghế cho bạn. Hai đứa chia nhau cái bàn, Na kẻ một đường bút chì ở giữa rồi cười, lại tẩy đi.", go: "kt_viet" },
      { l: "Ngồi cạnh Tí", need: { f: "kt_ti" }, flag: "kt_canti", eff: { tomo: 1 }, res: "Tí chiếm ngay bàn cuối, vỗ vỗ ghế bên cạnh. Từ đây nhìn ra thấy cả ngọn bàng.", go: "kt_viet" },
      { l: "Ngồi bàn đầu cạnh cửa sổ", eff: { yen: 1 }, flag: "kt_cuaso", res: "Bàn đầu gần cửa sổ, nắng sớm rọi một vệt vàng lên mặt bàn. Ngoài kia mây trắng trôi chầm chậm.", go: "kt_viet" } ] },
    kt_viet: { t: 1, loc: "lop", who: s => ["co"].concat(s.f.kt_canna ? ["na"] : []), o: { kt_hs: 1, kt_chu: 1 }, text: s => "Cô viết lên bảng thật đẹp, rồi bảo cả lớp mở vở mới, viết chữ đầu tiên của năm học." + (s.f.kt_canna ? " Na lục cặp mãi, mặt tái đi: Na quên bút ở nhà." : " Cả lớp im phăng phắc, chỉ có tiếng ngòi bút sột soạt."), ch: [
      { l: "Viết bằng bút của ông", need: { it: "kt_but" }, flag: "kt_butong", eff: { than: 1 }, res: "Ngòi bút chạy êm ru. Nét chữ của bạn còn run, nhưng tròn trịa. Bạn tưởng như có ai đang đỡ nhẹ cổ tay mình.", go: "kt_ra" },
      { l: "Cho Na mượn bút", need: { f: "kt_canna" }, flag: "kt_na2", eff: { tomo: 1 }, res: "Bạn đưa bút cho Na viết trước. Na viết xong, thổi cho khô mực rồi trả lại, thì thầm: “Mai tớ mang kẹo cho cậu.”", go: "kt_ra" },
      { l: "Xin lên bảng viết", need: { st: "tomo", v: 2 }, give: "kt_phan", flag: "kt_lenbang", res: "Cô gật đầu, đưa bạn viên phấn. Bạn kiễng chân viết tên mình lên góc bảng. Cô khen chữ đẹp, cho bạn giữ luôn viên phấn.", go: "kt_ra" },
      { l: "Ngắm mây ngoài cửa sổ", need: { f: "kt_cuaso" }, eff: { yen: 1 }, end: "kt_cuaso" },
      { l: "Cắm cúi viết thật cẩn thận", eff: { than: 1 }, res: "Bạn viết chậm, lè lưỡi ra vì cố. Cô đi qua, chấm cho bạn một bông hoa đỏ ở góc vở.", go: "kt_ra" } ] },
    kt_ra: { t: 1, loc: "truong", who: s => (s.f.kt_na ? ["na"] : []).concat(s.f.kt_ti ? ["ti"] : []), o: { kids: 1 }, text: "Trống ra chơi. Cả sân vỡ òa như tổ ong. Đứa nhảy dây, đứa đá cầu, đứa ngồi thành vòng dưới gốc bàng. Nắng đã lên cao.", ch: [
      { l: "Chơi bi với Tí", need: { f: "kt_ti" }, give: "kt_bi", eff: { tomo: 1 }, res: "Tí bắn bi giỏi nhất xóm, nhưng hôm nay để bạn thắng một viên bi ve xanh. Bạn biết Tí cố tình.", go: "kt_tan" },
      { l: "Nhảy dây với Na", need: { f: "kt_na" }, flag: "kt_na2", eff: { tomo: 1 }, res: "Na nhảy dây giỏi lắm, vừa nhảy vừa đọc đồng dao trên phố. Bạn vấp dây ba lần, cả bọn cười ngặt nghẽo.", go: "kt_tan" },
      { l: "Vẽ ô ăn quan bằng phấn", need: { it: "kt_phan" }, end: "kt_oquan" },
      { l: "Ăn ổi ở bậc thềm", need: { it: "kt_oi" }, take: "kt_oi", end: "kt_oi" },
      { l: "Giúp cô ôm chồng sách", eff: { than: 1 }, flag: "kt_co", res: "Bạn ôm chồng sách theo cô về phòng giáo viên. Cô cho bạn một cái kẹo chanh, bảo đừng kể với ai.", go: "kt_tan" } ] },
    kt_tan: { t: 1, loc: "truong", who: s => (s.f.kt_ba ? ["ba"] : []).concat(s.f.kt_na ? ["na"] : []), o: { kids: 1 }, text: s => "Trống tan trường. Lũ trẻ ùa ra cổng như đàn chim vỡ tổ." + (s.f.kt_ba ? " Bà đứng đợi dưới gốc bàng từ bao giờ, nón cầm tay quạt phe phẩy." : " Nắng trưa chang chang, cặp trên lưng như nặng hơn buổi sáng."), ch: [
      { l: "Chạy ra với bà", need: { f: "kt_ba" }, end: "kt_bacong" },
      { l: "Về cùng Tí qua đồng", need: { f: "kt_ti" }, res: "Tí cởi giày xách tay, chạy chân đất trên bờ ruộng. Bạn cũng làm theo, đất mát rượi dưới chân.", go: "kt_vedong" },
      { l: "Đưa Na về nhà", need: { f: "kt_na" }, res: "Nhà bà ngoại Na ở cuối xóm, có giàn mướp vàng hoa trước cửa. Na cứ đi một đoạn lại quay sang hỏi tên cây này cây kia.", go: "kt_nhana" },
      { l: "Về đường bờ sông", eff: { yen: 1 }, res: "Bạn đi men theo bờ sông cho mát. Ông lão đánh cá đang ngồi vá lưới dưới bóng tre, thấy bạn thì vẫy.", go: "kt_song" } ] },
    kt_vedong: { t: 1, loc: "dong", who: ["ti"], o: { dog: 1 }, text: s => "Vện chạy ra tận đầu bờ đón hai đứa." + (s.it.kt_bi ? " Viên bi ve trong túi bạn lăn lóc cóc." : "") + " Tí bảo: “Chiều nay ra đầu đê chơi tiếp nhé!”", ch: [
      { l: "Bắn bi trên bờ đê", need: { it: "kt_bi" }, end: "kt_bido" },
      { l: "Chạy đua về nhà", eff: { tomo: 1 }, res: "Hai đứa chạy thục mạng, cặp xóc lên xóc xuống. Vện về đích trước, sủa ăng ẳng như đòi giải nhất.", go: "kt_chieu" },
      { l: "Ghé bến sông nghỉ chân", eff: { yen: 1 }, res: "Hai đứa ngồi bậc đá ngâm chân. Ông lão đánh cá đi ngang, ghé lại hỏi chuyện ngày đầu đi học.", go: "kt_song" } ] },
    kt_nhana: { t: 1, loc: "ngo", who: ["na"], text: "Bà ngoại Na rót cho hai đứa cốc nước vối. Na mang ra một chồng truyện tranh mang từ phố về, bìa bóng loáng. “Cậu thích quyển nào?”", ch: [
      { l: "Mượn Na một quyển truyện", give: "kt_truyen", flag: "kt_truyen", eff: { tomo: 1 }, res: "Bạn chọn quyển có hình con rồng trên bìa. Na dặn đọc xong kể lại cho Na nghe, Na thích nghe người khác kể.", go: "kt_chieu" },
      { l: "Hẹn Na mai đi học cùng", eff: { than: 1 }, end: "kt_hen" },
      { l: "Rủ Na về nhà bà chơi", flag: "kt_nave", eff: { tomo: 1 }, res: "Bà ngoại Na gật đầu. Hai đứa đi qua ba cái ngõ, Na nhớ đường còn giỏi hơn bạn.", go: "kt_chieu" } ] },
    kt_song: { t: 2, loc: "song", who: ["ong"], text: s => "Ông lão hỏi: “Cô giáo lớp cháu là cô Hạnh phải không? Ngày xưa mẹ cô ấy dạy ông học chữ đấy.”" + (s.f.kt_ti ? " Tí há hốc miệng." : "") + " Dòng sông trưa lấp lánh nắng.", ch: [
      { l: "Nghe ông kể trường xưa", flag: "kt_chuyen", eff: { than: 1 }, res: "Ông kể ngày xưa trường chỉ là mái tranh, học trò mang ghế ở nhà đi. Cây bàng ở sân là do lớp ông trồng.", go: "kt_chieu" },
      { l: "Gấp thuyền giấy thả sông", eff: { yen: 1 }, end: "kt_thuyenchu" } ] },
    kt_chieu: { t: 3, loc: "nha", who: s => ["ba"].concat(s.f.kt_nave ? ["na"] : []), text: s => "Chiều muộn, bà ngồi ở hiên bọc nốt chồng vở bằng giấy báo." + (s.f.kt_nave ? " Na ngồi xổm cạnh bà, chăm chú nhìn bà gấp mép giấy." : "") + " Bà hỏi: “Ngày đầu đi học của cháu thế nào?”", ch: [
      { l: "Khoe chữ viết đầu tiên", need: { f: "kt_butong" }, end: "kt_chuong" },
      { l: "Kể bà nghe về Na", need: { f: "kt_na" }, eff: { than: 1 }, res: "Bà nghe chăm chú, gật gù. Bà bảo bà ngoại Na là bạn học của bà ngày xưa, hai người từng chung một cái bàn.", go: "kt_toi" },
      { l: "Kể chuyện cây bàng", need: { f: "kt_chuyen" }, eff: { than: 1 }, res: "Bà ngừng tay, mắt nhìn xa xăm. Bà bảo ông cũng có mặt hôm trồng cây bàng ấy, ông đào hố, bà tưới nước.", go: "kt_toi" },
      { l: "Cùng bà bọc vở", eff: { than: 1 }, res: "Bà dạy bạn gấp mép giấy báo cho vuông. Quyển của bạn nhăn nhúm, bà bảo không sao, quyển nào cũng chứa chữ cả.", go: "kt_toi" },
      { l: "Nằm võng nghỉ một lát", eff: { yen: 1 }, end: "kt_vong" } ] },
    kt_toi: { t: 4, loc: "nha", who: ["ba"], o: { fire: 1 }, text: s => "Tối, đèn dầu vàng ấm. Bà soạn sách vở cho ngày mai vào cặp." + (s.it.kt_la ? " Chiếc lá bàng đỏ vẫn nằm trong vở của bạn." : "") + " Ngoài kia dế kêu ri rỉ.", ch: [
      { l: "Ép lá bàng vào vở", need: { it: "kt_la" }, end: "kt_laep" },
      { l: "Đọc truyện của Na cho bà", need: { it: "kt_truyen" }, end: "kt_doctruyen" },
      { l: "Hỏi chuyện bà đi học", eff: { than: 1 }, end: "kt_babe" },
      { l: "Xếp cặp rồi đi ngủ sớm", eff: { yen: 1 }, end: s => s.f.kt_na2 ? "kt_mai" : "kt_ngusom" } ] },
  },
  ends: {
    kt_trongxa: { n: "Tiếng trống sau lũy tre", loc: "nha", t: 0, o: { who: ["ba"] }, hint: "Ngủ thêm, rồi lại ngủ thêm", p: "Bạn tỉnh dậy vì tiếng trống trường vọng qua lũy tre, tùng tùng tùng. Bà ngồi bên giường cười: “Hôm nay chỉ chào cờ thôi, cô giáo dặn bà rồi. Mai cháu đi học chính thức.” Hai bà cháu ăn xôi, nghe tiếng trống xa xa như ai đang gọi mình." },
    kt_cotrang: { n: "Đàn cò trắng", loc: "dong", t: 0, o: { who: ["ti"], dog: 1 }, hint: "Dừng chân giữa cánh đồng sớm", p: "Hai đứa ngồi im trên bờ ruộng. Đàn cò cất cánh một lượt, trắng xóa cả khoảng trời. Tiếng trống trường vang lên, hai đứa cầm giày chạy thục mạng, tới cổng thì vừa kịp. Cả buổi chào cờ, bạn vẫn còn thấy đàn cò bay trong mắt." },
    kt_chimbang: { n: "Tổ chim trên cây bàng", loc: "truong", t: 0, o: { kt_hs: 1, who: ["co"] }, hint: "Ngồi thật yên dưới tán cây già", p: "Bạn ngồi im tới mức chim mẹ bay về mớm mồi ngay trên đầu. Cô giáo đi ngang, cũng dừng lại ngước nhìn. Cô bảo cả lớp năm nay sẽ cùng trông lũ chim non, và giao cho bạn làm người canh tổ đầu tiên." },
    kt_bongbay: { n: "Quả bóng lên trời", loc: "truong", t: 0, o: { kt_bong: 1, kt_hs: 1 }, hint: "Có thứ buộc trên cổ tay muốn bay", p: "Thầy hô một tiếng, cả trường cùng thả bóng. Quả bóng đỏ của bạn bay lẫn vào hàng trăm quả khác, nhỏ dần, nhỏ dần. Bạn ước một điều, không nói cho ai. Tới tận tối, bạn vẫn còn ngước lên trời tìm một chấm đỏ." },
    kt_tiengtrong: { n: "Hồi trống đầu tiên", loc: "truong", t: 0, o: { kt_bong: 1, kt_hs: 1, who: ["co"] }, hint: "Dám đứng lên trước cả trường", p: "Tùng! Tiếng trống đầu tiên vang xa tới mức đàn chim trên cây bàng vụt bay. Bạn đánh đủ ba hồi chín tiếng, tay run mà lòng sướng rơn. Cả sân vỗ tay. Mấy chục năm sau, có khi bạn vẫn còn nhớ cái rung của dùi trống trong lòng bàn tay." },
    kt_cuaso: { n: "Đám mây ngoài cửa sổ", loc: "lop", t: 1, o: { kt_hs: 1, kt_chu: 1, who: ["co"] }, hint: "Chọn chỗ ngồi có thể nhìn trời", p: "Đám mây ngoài cửa sổ giống hệt con voi, rồi thành con thuyền, rồi tan mất. Cô giáo đứng cạnh từ lúc nào, không mắng, chỉ khẽ bảo: “Em vẽ nó vào lề vở đi.” Năm ấy, lề vở nào của bạn cũng có một đám mây." },
    kt_oquan: { n: "Ô ăn quan bằng phấn", loc: "truong", t: 1, o: { kids: 1 }, hint: "Giữ lại một thứ cô giáo cho", p: "Bạn lấy viên phấn cô cho, kẻ một bàn ô ăn quan ngay dưới gốc bàng. Sỏi nhặt quanh sân làm quân. Lũ trẻ cả ba lớp kéo tới xem, chơi tới khi trống vào lớp vẫn còn tiếc. Bàn ô ấy còn trên sân tới tận cơn mưa đầu tiên." },
    kt_oi: { n: "Quả ổi chia sáu", loc: "truong", t: 1, o: { kids: 1 }, hint: "Mang theo một món quà của bà", p: "Bạn vừa lấy quả ổi ra, năm cái đầu đã chụm lại. Bạn bẻ làm sáu, miếng nào cũng bé tí mà đứa nào cũng khen ngọt. Tới cuối buổi, bạn đã biết tên cả năm đứa, và có năm đứa bạn mới." },
    kt_bacong: { n: "Bà đợi ở cổng trường", loc: "ngo", t: 1, o: { who: ["ba"] }, hint: "Có người đưa đi thì có người đón về", p: "Bà đỡ cặp cho bạn, che nón cho bạn đỡ nắng. Suốt đường về bạn kể không ngớt: cột cờ, cái trống, cô giáo, cây bàng. Bà chỉ “ừ, ừ” mà cười mãi. Về tới ngõ, bạn mới thấy mình chưa kịp hỏi bà có mệt không." },
    kt_bido: { n: "Viên bi trên đê", loc: "dong", t: 3, o: { who: ["ti"], dog: 1 }, hint: "Thắng được một món đồ chơi", p: "Hai đứa bắn bi trên mặt đê tới tận hoàng hôn. Viên bi ve xanh lăn qua lăn lại, trong nó có cả mặt trời đỏ thu nhỏ. Tí bảo viên ấy là của bạn thật rồi, không đòi lại. Bạn cất nó vào hộp bút như một báu vật." },
    kt_hen: { n: "Lời hẹn ở cổng nhà Na", loc: "ngo", t: 1, o: { who: ["na"] }, hint: "Đưa một người bạn mới về nhà", p: "Na móc ngón tay út với bạn: mai đợi nhau ở gốc mít đầu ngõ. Đi được một đoạn, bạn ngoái lại, Na vẫn đứng ở cổng vẫy tay, hai bím tóc lắc lư. Sáng hôm sau bạn ra sớm, Na còn ra sớm hơn." },
    kt_thuyenchu: { n: "Thuyền giấy chở chữ", loc: "song", t: 2, o: { who: ["ong"] }, hint: "Gửi một thứ theo dòng sông", p: "Bạn xé tờ giấy nháp có mấy chữ tập viết đầu tiên, gấp thành thuyền. Ông lão giữ cho thuyền khỏi lật. Con thuyền trôi chầm chậm, chở theo mấy chữ cái xiêu vẹo. Ông bảo chữ đi xa thế, sau này cháu cũng sẽ đi xa." },
    kt_chuong: { n: "Nét chữ của ông", loc: "nha", t: 3, o: { who: ["ba"] }, hint: "Dùng món quà bà đưa buổi sáng", p: "Bà đeo kính, nhìn trang vở rất lâu. Rồi bà lấy trong rương ra một lá thư cũ của ông, đặt cạnh. Nét chữ của bạn còn run, nhưng có cái móc chữ “g” y hệt ông. Bà không nói gì, chỉ ôm bạn thật chặt, mùi trầu thơm thơm." },
    kt_vong: { n: "Giấc ngủ sau ngày đầu", loc: "nha", t: 3, o: { who: ["ba"] }, hint: "Mệt rồi thì nghỉ", p: "Bạn nằm võng định kể chuyện cho bà, mới được hai câu đã ngủ khò. Bà phe phẩy quạt nan cho tới khi trời tắt nắng. Trong mơ, bạn vẫn nghe tiếng trống trường tùng tùng, và tiếng cô giáo gọi tên mình." },
    kt_laep: { n: "Chiếc lá trong vở", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Nhặt một thứ dưới gốc cây già", p: "Bà dạy bạn ép lá bàng giữa hai trang vở, đè lên bằng cuốn từ điển dày. “Để tới cuối năm mở ra, cháu sẽ nhớ ngày hôm nay.” Bạn ngủ, mơ thấy cây bàng thay lá, chiếc lá nào cũng mang tên một người bạn mới." },
    kt_doctruyen: { n: "Truyện con rồng", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Mượn được một thứ từ bạn mới", p: "Bạn đọc to từng chữ, vấp váp, có chữ phải đánh vần. Bà ngồi nghe chăm chú như nghe đài. Tới đoạn con rồng phun mưa cứu làng, bà vỗ đùi khen hay. Bạn đọc tới trang cuối thì bà đã ngủ, tay vẫn cầm quạt." },
    kt_babe: { n: "Ngày bà đi học", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Hỏi bà về chuyện ngày xưa", p: s => "Bà kể ngày bà đi học phải lội qua hai con mương, cặp là cái túi cói." + (s && s.f.kt_chuyen ? " Bà kể cả hôm trồng cây bàng, ông làm rơi cái mũ xuống hố, bà nhặt lên trả." : " Bà học tới lớp ba thì nghỉ ở nhà trông em.") + " Bà bảo giờ cháu học thay cả phần bà nhé." },
    kt_mai: { n: "Mong tới sáng mai", loc: "nha", t: 4, o: { moon: 1, nome: 1 }, hint: "Có một người bạn mới thật sự", p: "Bạn nằm mãi không ngủ được, không phải vì lo mà vì mong. Mai sẽ gặp Na, gặp cô, gặp cây bàng. Trăng rọi qua song cửa, chiếu lên cái cặp đã xếp gọn ở đầu giường. Lần đầu tiên, bạn thấy mong tới giờ đi học." },
    kt_ngusom: { n: "Cặp sách đầu giường", loc: "nha", t: 4, o: { fire: 1, who: ["ba"] }, hint: "Chuẩn bị xong rồi đi ngủ", p: "Bạn tự xếp sách vở, gọt bút chì, đặt cặp ngay ngắn ở đầu giường. Bà buông màn, dém góc chiếu, khen cháu bà ngăn nắp. Bạn ngủ ngay, giấc ngủ thơm mùi giấy mới." },
  },
});
