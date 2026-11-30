/* Câu chuyện kỉ niệm: truyện "Ngày giông về". Xem hướng dẫn viết ở game/ngare/README.md */
NGARE.story({
  id: "giong", n: "Ngày giông về", start: "g_sang",
  items: {
    ao: { n: "Áo mưa", p: { g: "#2a7a5a", G: "#4ab88a" }, r: ["..gggg..", ".gGGGGg.", "gGGGGGGg", "gGgGGgGg", ".gGGGGg.", ".gGGGGg.", ".gGGGGg.", ".gggggg."] },
    pin: { n: "Đèn pin", p: { y: "#fff3a0", K: "#3a3a4a", G: "#8a8aa0" }, r: ["........", "yy......", "yyKKKKKK", "yyKGKKKK", "yyKKKKKK", "yy......", "........", "........"] },
    thuyen: { n: "Thuyền giấy", p: { w: "#fff", W: "#b8c4dc" }, r: ["........", "...w....", "...ww...", "...www..", "wwwwwwww", ".wWWWWw.", "..wwww..", "........"] },
  },
  needf: { vien: "đã tìm thấy Vện", cuudo: "đã giúp ông lão" },
  nodes: {
    g_sang: { t: 0, w: "cloud", loc: "nha", who: ["ba"], text: "Trời oi bức, chuồn chuồn bay thấp sát sân. Đài báo chiều nay có giông lớn. Bà đứng nhìn đống thóc đang phơi, thở dài lo lắng.", ch: [
      { l: "Phụ bà gom thóc vào bao", flag: "thoc", eff: { than: 1 }, res: "Hai bà cháu xúc thóc tới đẫm mồ hôi. Bao cuối cùng vừa buộc xong thì gió nổi.", go: "g_trua" },
      { l: "Chạy sang mượn áo mưa", give: "ao", res: "Cô hàng xóm đưa chiếc áo mưa xanh: “Cầm lấy, lát nữa còn dùng đấy.”", go: "g_trua" },
      { l: "Lục kho tìm đèn pin", give: "pin", eff: { tomo: 1 }, res: "Chiếc đèn pin cũ vẫn sáng, chỉ hơi chập chờn. Bà dặn: “Cất kỹ nhé, tối có khi mất điện.”", go: "g_trua" } ] },
    g_trua: { t: 1, w: "wind", loc: "ngo", who: ["ti"], text: "Trưa, gió thổi mạnh, lá tre bay đầy ngõ. Tí chạy tới hớt hải: “Con Vện nhà tớ sổng chuồng chạy ra đồng rồi!”", ch: [
      { l: "Đi tìm Vện cùng Tí", flag: "ti", eff: { than: 1 }, res: "Hai đứa cắm đầu chạy ra đồng, mây đen kéo tới sau lưng.", go: "g_dong" },
      { l: "Ra bờ sông xem nước lên", eff: { tomo: 1 }, res: "Bạn hứa sẽ để ý giúp Tí, rồi chạy về phía bờ sông.", go: "g_song" },
      { l: "Về nhà đóng cửa sổ", eff: { yen: 1 }, res: "Bạn chốt từng cánh cửa. Vừa xong thì hạt mưa đầu tiên rơi lộp độp.", go: "g_nha" } ] },
    g_dong: { t: 2, w: "rain", loc: "dong", who: ["ti"], text: "Mưa ào xuống cánh đồng, trắng xóa cả một vùng. Có tiếng sủa vọng ra từ chiếc chòi canh vịt phía xa.", ch: [
      { l: "Mặc áo mưa chạy tới chòi", need: { it: "ao" }, flag: "vien", eff: { than: 1 }, res: "Vện co ro trong chòi, run bần bật. Bạn trùm áo mưa cho nó, Tí ôm chặt nó vào lòng.", go: "g_tanh" },
      { l: "Gọi to tên Vện", flag: "vien", res: "Nghe tiếng gọi, Vện lóp ngóp chạy ra, lấm lem bùn từ đầu tới đuôi. Cả ba ướt như chuột lột.", go: "g_tanh" },
      { l: "Trú tạm dưới gốc cây", eff: { tomo: 1 }, res: "Bác Tư đi ngang gọi giật: “Có sấm thì đừng đứng dưới cây!” rồi kéo hai đứa vào chòi. Vện không có ở đó.", go: "g_tanh" } ] },
    g_tanh: { t: 3, w: "rainbow", loc: "dong", who: [], text: s => 'Chiều muộn, mưa tạnh. Cầu vồng vắt ngang cánh đồng, ếch nhái kêu inh ỏi.' + (s.f.thoc ? ' Bà bảo may mà thóc đã cất kịp.' : ' Điện trong làng đã mất từ lâu.'), ch: [
      { l: "Bắt cá rô lóc lên bờ", give: "ca", eff: { tomo: 1 }, res: "Cá rô theo nước mưa lóc lên ruộng, nhảy lách tách. Bạn bắt được một con to nhất.", go: "g_dem" },
      { l: "Giúp bà quét lá ngoài sân", eff: { than: 1, yen: 1 }, res: "Sân đầy lá tre và cành khô. Quét xong, bà thưởng cho bạn củ khoai lùi.", go: "g_dem" },
      { l: "Ngắm cầu vồng tới khi tắt", eff: { yen: 2 }, res: "Bạn đếm đủ bảy màu, rồi nhìn từng màu nhạt dần vào nền trời.", go: "g_dem" } ] },
    g_dem: { t: 4, w: "drip", loc: "nha", o: { fire: 1 }, who: ["ba"], text: "Đêm. Cả làng mất điện, chỉ còn tiếng ếch và mùi đất ẩm. Bà thắp ngọn nến nhỏ đặt giữa nhà.", ch: [
      { l: "Soi đèn pin làm bóng tay lên vách", need: { it: "pin" }, end: "bongtay" },
      { l: "Nướng cá rô trên bếp củi", need: { it: "ca" }, end: "caro" },
      { l: "Sang nhà Tí xem Vện", need: { f: "vien" }, end: "vien" },
      { l: "Mở cửa khi có tiếng gõ", need: { f: "cuudo" }, end: "anhhung" },
      { l: "Nằm nghe mưa đêm", end: s => s.f.bao ? 'namthin' : s.it.thuyen ? 'thuyengiay' : s.f.thoc ? 'xoimoi' : s.st.yen >= 3 ? 'cauvong' : 'mua' } ] },
    g_song: { t: 2, w: "rain", loc: "song", who: [], text: "Nước sông dâng đục ngầu, cuốn theo cả bèo và cành cây. Con đò của ông lão bị đứt dây, đang trôi dần ra giữa dòng.", ch: [
      { l: "Chiếu đèn pin làm hiệu", need: { it: "pin" }, flag: "cuudo", eff: { tomo: 1 }, res: "Ánh đèn pin lóe giữa màn mưa. Mấy chú trong xóm nhìn thấy, chạy ra kéo đò vào bờ kịp lúc.", go: "g_tanh" },
      { l: "Chạy đi gọi người lớn", flag: "cuudo", eff: { than: 1 }, res: "Bạn chạy như bay về xóm. Mấy chú kéo được con đò vào bờ, ông lão cảm ơn bạn mãi.", go: "g_tanh" },
      { l: "Đứng trên gò cao quan sát", eff: { yen: 1 }, res: "Một lúc sau, chính ông lão bơi ra kéo được đò vào. Ông vẫy tay ra hiệu bạn mau về nhà.", go: "g_tanh" } ] },
    g_nha: { t: 2, w: "rain", loc: "nha", who: ["ba"], text: "Mưa quất rào rào lên mái ngói. Một chỗ trên trần bắt đầu dột tong tong, nước chảy thành dòng qua sân.", ch: [
      { l: "Gấp thuyền giấy thả ngoài sân", give: "thuyen", eff: { yen: 1 }, res: "Chiếc thuyền giấy lênh đênh trên dòng nước qua sân rồi mắc vào chân rào. Bạn vớt nó về hong khô.", go: "g_tanh" },
      { l: "Nghe bà kể chuyện bão năm xưa", flag: "bao", eff: { than: 1 }, res: "Bà kể năm Thìn bão lớn tốc cả mái đình, cả làng phải ngủ chung trong nhà thờ họ.", go: "g_tanh" },
      { l: "Lấy chậu hứng nước dột", eff: { yen: 1, than: 1 }, res: "Tiếng nước nhỏ tí tách vào chậu đều đều, nghe vui tai lạ.", go: "g_tanh" } ] },
  },
  ends: {
    bongtay: { n: "Rạp chiếu bóng", loc: "nha", t: 4, w: "drip", o: { who: ["ba"], fire: 1 }, hint: "Giữ đèn pin tới tối", p: "Bạn chiếu đèn pin lên vách, đan tay thành con chó, con chim, con thỏ. Bà cười chảy cả nước mắt, còn chỉ bạn làm con cò. Mất điện mà vui hơn có điện." },
    caro: { n: "Cá rô sau mưa", loc: "nha", t: 4, w: "drip", o: { who: ["ba"], fire: 1 }, hint: "Bắt cá khi mưa vừa tạnh", p: "Con cá rô nướng trên bếp củi, da vàng giòn, thơm cả gian bếp. Ngoài kia trời vẫn rả rích, trong bếp thì ấm sực." },
    vien: { n: "Chú chó lấm bùn", loc: "ngo", t: 4, w: "drip", o: { who: ["ti"], dog: 1 }, hint: "Đưa con Vện về nhà", p: "Vện đã được tắm sạch, nằm cuộn trong ổ rơm. Thấy bạn, nó vẫy đuôi lia lịa rồi liếm tay bạn. Tí bảo từ nay Vện là chó của cả hai đứa." },
    anhhung: { n: "Người hùng của xóm", loc: "nha", t: 4, w: "drip", o: { who: ["ong"], fire: 1 }, hint: "Cứu con đò bị nước cuốn", p: "Ông lão đội mưa mang sang một xâu cá và nải chuối: “Cảm ơn cháu, không có cháu thì mất đò rồi.” Bà nhìn bạn, tự hào ra mặt." },
    namthin: { n: "Chuyện bão năm Thìn", loc: "nha", t: 4, w: "rain", o: { who: ["ba"], fire: 1 }, hint: "Hỏi bà về những cơn bão cũ", p: "Bà kể tiếp chuyện năm Thìn, cả làng nấu chung nồi cháo lớn, bọn trẻ ngủ thành dãy trên chiếu. “Bão thì sợ thật, nhưng người với người thương nhau hơn.”" },
    thuyengiay: { n: "Hạm đội thuyền giấy", loc: "nha", t: 0, o: { boats: 1, nome: 1 }, hint: "Giữ lại chiếc thuyền giấy", p: "Bạn ngủ quên với chiếc thuyền giấy trên tay. Sáng ra, bà đã gấp thêm cả chục chiếc, xếp thành hàng trên bậu cửa chờ bạn thả." },
    mua: { n: "Nghe mưa", loc: "nha", t: 4, w: "rain", o: { nome: 1 }, hint: "Nằm nghe mưa đêm", p: "Tiếng mưa trên mái ngói đều đều như ru. Bạn ngủ lúc nào không biết, mơ thấy mình đi trên cánh đồng sau mưa." },
    xoimoi: { n: "Nồi xôi gạo mới", loc: "nha", t: 0, o: { who: ["ba"], fire: 1 }, hint: "Cứu thóc trước cơn giông", p: "Sáng hôm sau bà đem thóc đi xay, nấu nồi xôi gạo mới thơm phức. “Nhờ cháu cả đấy,” bà nói, xới cho bạn bát đầy nhất." },
    cauvong: { n: "Giấc mơ cầu vồng", loc: "dong", t: 3, w: "rainbow", o: { nome: 1 }, hint: "Ngắm cầu vồng thật lâu", p: "Bạn mơ mình đi trên cầu vồng như đi trên cầu tre, mỗi bước chân đổi một màu. Đầu bên kia cầu là cánh đồng vàng ruộm sau mưa." },
  },
});
