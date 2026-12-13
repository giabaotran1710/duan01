/* Câu chuyện kỉ niệm: truyện "Ngày giông về". Xem hướng dẫn viết ở game/ngare/README.md
   Sơ đồ nhánh (số trong ngoặc: số cảnh tính tới kết thúc):
   g_sang ─┬─ g_chuon ─┬─ (về đọc ca dao) ............................ g_cadao (2)
           │           ├─ g_nguquen ─┬─ (chạy liều về) ............... g_uotsung (3)
           │           │             ├─ g_nha (lá chuối) ─ ngủ ....... g_lachuoi (4)
           │           │             └─ g_choi
           │           ├─ g_vit ── g_choi ─┬─ (ngủ trên chòi) ........ g_choingu (4–5)
           │           │                   └─ g_tanh
           │           └─ (về cất thóc) ─ g_trua
           └─ g_trua ─┬─ g_dong ─┬─ (chạy về) ........................ g_uotsung (3)
                      │          ├─ (trú gốc cây) ─ g_choi
                      │          └─ g_tanh
                      ├─ g_song ─┬─ (cứu đò) ─ g_do ─┬─ .............. g_docv (4)
                      │          │                   └─ g_tanh
                      │          └─ g_tanh
                      └─ g_nha ─┬─ (ngủ) ............................. g_nguchan (3)
                                └─ g_tanh
   g_tanh ─┬─ g_dem ─┬─ bongtay / caro / vien / (nằm nghe mưa: namthin, thuyengiay, xoimoi, cauvong, g_echop, mua)
           │         └─ g_hien
           └─ g_caydo ─┬─ (trèo cây) ................................. g_treo
                       ├─ g_hien
                       └─ g_dem
   g_hien ─┬─ anhhung / g_chiango / g_bepcui / (nghe chuyện: namthin, g_denbao)
           └─ g_sau ── g_chimnon / xoimoi / thuyengiay / g_vitra / g_vitcon / g_sangtrong   (dài nhất 9 cảnh) */
NGARE.story({
  id: "giong", n: "Ngày giông về", start: "g_sang",
  items: {
    ao: { n: "Áo mưa", p: { g: "#2a7a5a", G: "#4ab88a" }, r: ["..gggg..", ".gGGGGg.", "gGGGGGGg", "gGgGGgGg", ".gGGGGg.", ".gGGGGg.", ".gGGGGg.", ".gggggg."] },
    pin: { n: "Đèn pin", p: { y: "#fff3a0", K: "#3a3a4a", G: "#8a8aa0" }, r: ["........", "yy......", "yyKKKKKK", "yyKGKKKK", "yyKKKKKK", "yy......", "........", "........"] },
    thuyen: { n: "Thuyền giấy", p: { w: "#fff", W: "#b8c4dc" }, r: ["........", "...w....", "...ww...", "...www..", "wwwwwwww", ".wWWWWw.", "..wwww..", "........"] },
    g_ngo: { n: "Bắp ngô nướng", p: { g: "#7a9a4a", y: "#f0c850", Y: "#a8762a" }, r: ["......g.", ".....gg.", "....yYg.", "...yYy..", "..yYy...", ".yYy....", "yYy.....", ".y......"] },
  },
  needf: {
    vien: "đã tìm thấy Vện", cuudo: "đã giúp ông lão", thoc: "đã cất thóc kịp",
    g_lac: "để lạc một chú vịt", g_tu: "đã giúp bác Tư", g_chim: "đã cứu tổ chim", g_cui: "có bó củi khô",
  },
  newo: {
    g_tu: "Bác Tư: nông dân trung niên đội nón lá, áo nâu bạc, quần xắn tới gối, tay cầm cành tre dài; cao như người lớn, đứng cạnh người chơi (dùng cả ở đồng, ngõ, chòi).",
    g_vit: "Đàn 5–6 con vịt trắng xám nối đuôi nhau lạch bạch trên bờ ruộng hoặc bơi dưới ruộng nước, chậm rãi đi ngang màn hình, thỉnh thoảng một con vỗ cánh.",
  },
  nodes: {
    g_sang: { t: 0, w: "cloud", loc: "nha", who: ["ba"], text: "Trời oi bức từ sáng sớm. Chuồn chuồn bay thấp sát sân, gà con rúc vào cánh mẹ. Đài báo chiều nay có giông lớn. Bà đứng nhìn sân thóc đang phơi, thở dài lo lắng.", ch: [
      { l: "Phụ bà gom thóc vào bao", flag: "thoc", eff: { than: 1 }, res: "Hai bà cháu xúc thóc tới đẫm mồ hôi. Bao cuối cùng vừa buộc xong thì gió nổi.", go: "g_trua" },
      { l: "Chạy sang mượn áo mưa", give: "ao", res: "Cô hàng xóm đưa chiếc áo mưa xanh: “Cầm lấy, lát nữa còn dùng đấy.”", go: "g_trua" },
      { l: "Lục kho tìm đèn pin", give: "pin", eff: { tomo: 1 }, res: "Chiếc đèn pin cũ vẫn sáng, chỉ hơi chập chờn. Bà dặn: “Cất kỹ nhé, tối có khi mất điện.”", go: "g_trua" },
      { l: "Chạy theo đàn chuồn chuồn ra đồng", eff: { tomo: 1 }, res: "Bà gọi với theo: “Thấy mây đen là về ngay nhé!” Bạn dạ thật to rồi chạy vụt ra ngõ.", go: "g_chuon" } ] },

    g_chuon: { t: 0, w: "cloud", loc: "dong", who: [], o: { g_tu: 1, g_vit: 1 }, text: "Ngoài đồng, cả đàn chuồn chuồn chao lượn sát ngọn lúa. Bác Tư đang chăn vịt trên bờ, ngửa mặt nhìn trời: “Chuồn chuồn bay thấp thì mưa. Chiều nay giông to đấy cháu ạ.”", ch: [
      { l: "Chạy về đọc câu ấy cho bà nghe", eff: { than: 1 }, end: "g_cadao" },
      { l: "Phụ bác Tư lùa vịt về chòi", flag: "g_tu", eff: { than: 1 }, res: "Bác Tư bẻ cho bạn một cành tre con: “Cầm thế này, đi chậm sau đuôi đàn là được.”", go: "g_vit" },
      { l: "Nằm trên bờ cỏ ngắm mây", eff: { yen: 2 }, res: "Cỏ mát, gió thơm mùi lúa. Mây trôi chầm chậm, mí mắt bạn cũng díp lại chầm chậm.", go: "g_nguquen" },
      { l: "Chạy về giục bà cất thóc", flag: "thoc", eff: { than: 1 }, res: "Bạn chạy một mạch về nhà. Hai bà cháu gom thóc vào bao, vừa buộc xong thì trời ngả màu chì.", go: "g_trua" } ] },

    g_vit: { t: 1, w: "wind", loc: "dong", who: [], o: { g_tu: 1, g_vit: 1 }, text: "Gió bắt đầu thổi rạp ngọn lúa. Đàn vịt cả trăm con vẫn mải mò ốc dưới ruộng, kêu quàng quạc. Bác Tư bảo phải lùa chúng về chòi trước khi mưa tới.", ch: [
      { l: "Lùa thong thả sau đuôi đàn", eff: { yen: 1 }, res: "Bạn khua cành tre thật nhẹ. Đàn vịt nối đuôi nhau lên bờ, ngoan như một hàng học trò. Bác Tư gật gù: “Khá lắm.”", go: "g_choi" },
      { l: "Hò hét dồn cho nhanh", flag: "g_lac", eff: { tomo: 1 }, res: "Đàn vịt hoảng hốt, tán loạn khắp ruộng. Bác Tư huýt sáo mãi mới gom lại được. Đếm đi đếm lại, vẫn thiếu một chú vịt con.", go: "g_choi" },
      { l: "Gọi Tí ra phụ một tay", flag: "ti", eff: { than: 1 }, res: "Tí đang đi tìm con Vện, nghe gọi liền chạy tới. Hai đứa mỗi đứa một bên, đàn vịt về chòi gọn gàng.", go: "g_choi" } ] },

    g_nguquen: { t: 2, w: "rain", loc: "dong", who: [], text: "Lộp độp! Một hạt mưa to rơi trúng chóp mũi. Bạn choàng dậy: trời tối sầm, gió rít qua ruộng lúa. Bạn đã ngủ quên trên bờ ruộng từ lúc nào không hay.", ch: [
      { l: "Chạy liều một mạch về nhà", end: "g_uotsung" },
      { l: "Chạy vào chòi canh vịt gần đó", eff: { yen: 1 }, res: "Chiếc chòi lá ở ngay cuối bờ. Bạn chui vào, bác Tư đang ngồi đó, phì cười: “Tưởng ai, hóa ra cháu bà!”", go: "g_choi" },
      { l: "Bẻ tàu lá chuối che đầu về", flag: "g_lachuoi", eff: { tomo: 1 }, res: "Bạn bẻ tàu lá chuối ở bờ mương, đội lên đầu, đi men bờ về. Mưa rơi trên lá nghe bồm bộp như ai gõ trống.", go: "g_nha" } ] },

    g_choi: { t: 2, w: "rain", loc: "dong", o: { fire: 1, g_tu: 1 }, who: s => s.f.ti ? ["ti"] : [],
      text: s => "Mưa trắng trời. Trong chòi canh vịt, bác Tư nhóm bếp nướng ngô, khói thơm cả chòi." + (s.f.ti ? " Tí ngồi sát bên bạn, mắt vẫn ngóng ra đồng." : "") + " Dưới sàn chòi có tiếng ư ử rất khẽ." + (s.f.g_lac ? " Ngoài mái hiên chòi văng vẳng tiếng chiếp chiếp." : ""), ch: [
      { l: "Nướng ngô cùng bác Tư", give: "g_ngo", eff: { than: 1 }, res: "Bác Tư dạy bạn xoay bắp ngô cho đều lửa, rồi dúi cho bạn hai bắp: “Một bắp ăn, một bắp để dành.”", go: "g_tanh" },
      { l: "Ngó xuống gầm sàn chòi", flag: "vien", eff: { tomo: 1 }, res: s => "Vện! Nó nằm co ro trong đống rơm khô dưới sàn, vừa run vừa vẫy đuôi." + (s.f.ti ? " Tí ôm chầm lấy nó, vừa mếu vừa cười." : " Bác Tư nhận ra ngay: “Con Vện nhà thằng Tí đây mà, nó đang đi tìm khắp xóm.”"), go: "g_tanh" },
      { l: "Tìm chú vịt con bị lạc", need: { f: "g_lac" }, flag: "g_vitcon", eff: { than: 1 }, res: "Chú vịt con nép ngay dưới mái hiên chòi, lông ướt bết. Bạn ủ nó trong vạt áo, đặt cạnh bếp. Bác Tư cười: “Biết sửa là giỏi rồi.”", go: "g_tanh" },
      { l: "Nằm nghe mưa trên mái rạ", eff: { yen: 2 }, end: "g_choingu" } ] },

    g_trua: { t: 1, w: "wind", loc: "ngo", who: ["ti"], text: "Trưa, gió thổi mạnh, lá tre bay đầy ngõ. Tí chạy tới hớt hải: “Con Vện nhà tớ sợ sấm, chạy mất ra đồng rồi!”", ch: [
      { l: "Đi tìm Vện cùng Tí", flag: "ti", eff: { than: 1 }, res: "Hai đứa cắm đầu chạy ra đồng, mây đen kéo tới sau lưng.", go: "g_dong" },
      { l: "Ra bờ sông xem nước lên", eff: { tomo: 1 }, res: "Bạn hứa sẽ để ý giúp Tí, rồi chạy về phía bờ sông.", go: "g_song" },
      { l: "Về nhà đóng cửa sổ", eff: { yen: 1 }, res: "Bạn chốt từng cánh cửa. Vừa xong thì hạt mưa đầu tiên rơi lộp độp.", go: "g_nha" } ] },

    g_dong: { t: 2, w: "rain", loc: "dong", who: ["ti"], text: "Mưa ào xuống cánh đồng, trắng xóa cả một vùng. Sấm ì ầm phía chân trời. Có tiếng sủa vọng ra từ chiếc chòi canh vịt phía xa.", ch: [
      { l: "Mặc áo mưa chạy tới chòi", need: { it: "ao" }, flag: "vien", eff: { than: 1 }, res: "Vện co ro trong chòi, run bần bật. Bạn trùm áo mưa cho nó, Tí ôm chặt nó vào lòng.", go: "g_tanh" },
      { l: "Gọi to tên Vện", flag: "vien", res: "Nghe tiếng gọi, Vện lóp ngóp chạy ra, lấm lem bùn từ đầu tới đuôi. Cả ba ướt như chuột lột.", go: "g_tanh" },
      { l: "Trú tạm dưới gốc cây", res: "Bác Tư đi ngang gọi giật: “Có sấm thì đừng đứng dưới cây!” rồi kéo hai đứa vào chiếc chòi canh vịt gần đó.", go: "g_choi" },
      { l: "Kéo Tí chạy về nhà cho nhanh", end: "g_uotsung" } ] },

    g_song: { t: 2, w: "rain", loc: "song", who: [], text: "Nước sông dâng đục ngầu, cuốn theo cả bèo và cành cây. Con đò của ông lão bị đứt dây, đang trôi dần ra giữa dòng.", ch: [
      { l: "Chiếu đèn pin làm hiệu", need: { it: "pin" }, flag: "cuudo", eff: { tomo: 1 }, res: "Ánh đèn pin lóe giữa màn mưa. Mấy chú trong xóm nhìn thấy, chạy ra kéo đò vào bờ kịp lúc.", go: "g_do" },
      { l: "Chạy đi gọi người lớn", flag: "cuudo", eff: { than: 1 }, res: "Bạn chạy như bay về xóm. Mấy chú cầm sào ra, kéo được con đò vào bờ.", go: "g_do" },
      { l: "Đứng trên gò cao quan sát", eff: { yen: 1 }, res: "Một lúc sau, chính ông lão dùng sào khều được dây đò vào. Ông vẫy tay ra hiệu bạn mau về nhà.", go: "g_tanh" } ] },

    g_do: { t: 3, w: "rainbow", loc: "song", who: ["ong"], text: "Mưa ngớt. Con đò đã nằm yên sát bờ, buộc thêm hai vòng dây mới vào gốc tre. Ông lão vắt áo, cười móm mém: “Không có cháu thì đò ông trôi về tận cửa sông rồi.”", ch: [
      { l: "Phụ ông tát nước trong đò", give: "ca", eff: { than: 1 }, res: "Hai ông cháu lấy gáo dừa tát nước mưa trong lòng đò. Dưới khoang còn mấy con cá rô mắc lại, ông cho bạn con to nhất.", go: "g_tanh" },
      { l: "Ngồi đầu đò ngắm trời", eff: { yen: 1 }, end: "g_docv" },
      { l: "Chào ông rồi về nhà", eff: { yen: 1 }, res: "Ông dặn đi lối bờ ruộng, tránh chỗ bờ sông vừa lở. Bạn ngoái lại, vẫn thấy ông đứng vẫy.", go: "g_tanh" } ] },

    g_nha: { t: 2, w: "rain", loc: "nha", who: ["ba"],
      text: s => (s.f.g_lachuoi ? "Bà đứng chờ ở cửa, cầm sẵn khăn. Bà vừa lau tóc cho bạn vừa nhắc khẽ: thấy mây đen là phải về ngay. " : "") + "Mưa quất rào rào lên mái ngói. Một chỗ trên trần bắt đầu dột tong tong.", ch: [
      { l: "Gấp thuyền giấy thả ngoài sân", give: "thuyen", eff: { yen: 1 }, res: "Chiếc thuyền giấy lênh đênh trên dòng nước qua sân rồi mắc vào chân rào. Bạn vớt nó về hong khô.", go: "g_tanh" },
      { l: "Nghe bà kể chuyện bão năm xưa", flag: "bao", eff: { than: 1 }, res: "Bà kể năm Thìn bão lớn tốc cả mái đình, cả làng phải ngủ chung trong nhà thờ họ.", go: "g_tanh" },
      { l: "Lấy chậu hứng nước dột", eff: { yen: 1, than: 1 }, res: "Tiếng nước nhỏ tí tách vào chậu đều đều, nghe vui tai lạ.", go: "g_tanh" },
      { l: "Rúc vào chăn ngủ một giấc", eff: { yen: 1 }, end: s => s.f.g_lachuoi ? "g_lachuoi" : "g_nguchan" } ] },

    g_tanh: { t: 3, w: "rainbow", loc: "dong", who: [],
      text: s => "Chiều muộn, mưa tạnh. Cầu vồng vắt ngang cánh đồng, ếch nhái kêu inh ỏi." + (s.f.vien ? " Vện chạy lăng xăng, rũ nước tung tóe." : "") + (s.f.thoc ? " Bạn nghĩ tới mấy bao thóc cất kịp, chắc bà đang mừng lắm." : "") + " Điện trong làng mất từ lúc giông nổi.", ch: [
      { l: "Bắt cá rô lóc lên bờ", give: "ca", eff: { tomo: 1 }, res: "Cá rô theo nước mưa lóc lên ruộng, nhảy lách tách. Bạn bắt được một con to nhất.", go: "g_dem" },
      { l: "Về giúp bà quét lá ngoài sân", eff: { than: 1, yen: 1 }, res: "Sân đầy lá tre và cành khô. Quét xong, bà thưởng cho bạn củ khoai lùi.", go: "g_dem" },
      { l: "Ngắm cầu vồng tới khi tắt", eff: { yen: 2 }, res: "Bạn đếm đủ bảy màu, rồi nhìn từng màu nhạt dần vào nền trời.", go: "g_dem" },
      { l: "Ra đầu làng xem cây đổ", eff: { tomo: 1 }, res: "Người ta í ới gọi nhau: cây xoan đầu làng bị gió quật đổ. Bạn chạy ra xem, chân lội bì bõm qua những vũng nước.", go: "g_caydo" } ] },

    g_caydo: { t: 3, w: "drip", loc: "ngo", who: [], o: { g_tu: 1 }, text: "Cây xoan đầu làng nằm vắt ngang ngõ, rễ bật cả mảng đất. Bác Tư với mấy chú đang cưa cành. Dưới đám lá có chiếc tổ chim rơi, ba chú chào mào non há mỏ kêu chiêm chiếp.", ch: [
      { l: "Nhờ bác Tư đặt tổ lên cây bưởi", flag: "g_chim", eff: { than: 1 }, res: "Bạn bưng tổ chim bằng hai tay, nhẹ như bưng bát nước đầy. Bác Tư bắc thang đặt tổ vào chạc cây bưởi nhà bà. Chim mẹ lượn mấy vòng rồi sà xuống.", go: "g_hien" },
      { l: "Tự trèo lên thân cây đặt tổ", eff: { tomo: 1 }, end: "g_treo" },
      { l: "Phụ các chú gom cành nhỏ", flag: "g_cui", eff: { than: 1 }, res: "Bạn ôm từng bó cành xoan xếp gọn vào lề. Chú Ba khen, rồi xách cho bạn bó củi khô nhà chú: “Tối mất điện, đem về cho bà nhóm bếp.”", go: "g_hien" },
      { l: "Về nhà kẻo bà mong", eff: { yen: 1 }, res: "Bạn đi về, ngoái lại vẫn nghe tiếng chim non. Bác Tư hứa sẽ đặt tổ lên chỗ cao giúp bạn.", go: "g_dem" } ] },

    g_dem: { t: 4, w: "drip", loc: "nha", o: { fire: 1 }, who: ["ba"], text: "Đêm. Cả làng mất điện, chỉ còn tiếng ếch và mùi đất ẩm. Bà thắp ngọn nến nhỏ đặt giữa nhà. Ngoài hiên đã nghe tiếng hàng xóm í ới rủ nhau sang ngồi.", ch: [
      { l: "Soi đèn pin làm bóng tay lên vách", need: { it: "pin" }, end: "bongtay" },
      { l: "Nướng cá rô trên bếp củi", need: { it: "ca" }, end: "caro" },
      { l: "Sang nhà Tí xem Vện", need: { f: "vien" }, end: "vien" },
      { l: "Trải chiếu ra hiên đón cả xóm", eff: { than: 1 }, res: "Bà mở toang cửa, trải chiếc chiếu lớn ra hiên. Chẳng mấy chốc, hàng xóm lục tục kéo sang, người cầm đĩa lạc, người xách ấm chè.", go: "g_hien" },
      { l: "Nằm nghe mưa đêm", end: s => s.f.bao ? "namthin" : s.it.thuyen ? "thuyengiay" : s.f.thoc ? "xoimoi" : s.st.yen >= 3 ? "cauvong" : s.st.tomo >= 3 ? "g_echop" : "mua" } ] },

    g_hien: { t: 4, w: "drip", loc: "nha", o: { fire: 1 }, who: ["ba", "ti"],
      text: s => "Mất điện, cả xóm kéo sang hiên nhà bà. Ngọn đèn bão treo trên xà, lũ trẻ ngồi thành vòng trên chiếu, người lớn rót chè." + (s.f.vien ? " Vện nằm gác mõm lên chân Tí." : " Tí kể con Vện đã tự mò về nhà, lấm như trâu đầm.") + (s.f.g_chim ? " Trên cây bưởi, tổ chim đã yên." : ""), ch: [
      { l: "Đón ông lão đội mưa sang", need: { f: "cuudo" }, end: "anhhung" },
      { l: "Chia bắp ngô để dành cho lũ trẻ", need: { it: "g_ngo" }, take: "g_ngo", end: "g_chiango" },
      { l: "Nhóm bếp củi nướng khoai", need: { f: "g_cui" }, end: "g_bepcui" },
      { l: "Nghe các cụ kể chuyện ngày xưa", eff: { yen: 1 }, end: s => s.f.bao ? "namthin" : "g_denbao" },
      { l: "Gối đầu lên đùi bà", eff: { yen: 1 }, res: "Chuyện người lớn cứ dài mãi. Bạn gối đầu lên đùi bà, nghe tiếng quạt nan phành phạch, mắt nhắm lúc nào không hay.", go: "g_sau" } ] },

    g_sau: { t: 0, loc: "nha", who: ["ba"],
      text: s => "Sáng hôm sau, trời trong vắt như vừa được rửa. Ngõ đầy lá, nước đã rút, gà kéo nhau ra sân bới giun." + (s.f.g_chim ? " Trên cây bưởi có tiếng chim non đòi ăn." : "") + " Bà bảo đêm qua cháu ngủ say tới nỗi bà bế vào giường mà không biết.", ch: [
      { l: "Ra xem tổ chim trên cây bưởi", need: { f: "g_chim" }, end: "g_chimnon" },
      { l: "Giúp bà đem thóc ra phơi lại", need: { f: "thoc" }, end: "xoimoi" },
      { l: "Tìm lại chiếc thuyền giấy", need: { it: "thuyen" }, end: "thuyengiay" },
      { l: "Ra đồng thả vịt với bác Tư", need: { f: "g_tu" }, end: s => s.f.g_vitcon ? "g_vitcon" : "g_vitra" },
      { l: "Đi một vòng quanh xóm", eff: { tomo: 1 }, end: "g_sangtrong" } ] },
  },
  ends: {
    bongtay: { n: "Rạp chiếu bóng", loc: "nha", t: 4, w: "drip", o: { who: ["ba"], fire: 1 }, hint: "Giữ đèn pin tới tối", p: "Bạn chiếu đèn pin lên vách, đan tay thành con chó, con chim, con thỏ. Bà cười chảy cả nước mắt, còn chỉ bạn làm con cò. Mất điện mà vui hơn có điện." },
    caro: { n: "Cá rô sau mưa", loc: "nha", t: 4, w: "drip", o: { who: ["ba"], fire: 1 }, hint: "Có cá rô khi trời tối", p: "Con cá rô nướng trên bếp củi, da vàng giòn, thơm cả gian bếp. Ngoài kia trời vẫn rả rích, trong bếp thì ấm sực." },
    vien: { n: "Chú chó lấm bùn", loc: "ngo", t: 4, w: "drip", o: { who: ["ti"], dog: 1 }, hint: "Tìm thấy con Vện giữa cơn giông", p: "Vện đã được tắm sạch, nằm cuộn trong ổ rơm. Thấy bạn, nó vẫy đuôi lia lịa rồi liếm tay bạn. Tí bảo từ nay Vện là chó của cả hai đứa." },
    anhhung: { n: "Người hùng của xóm", loc: "nha", t: 4, w: "drip", o: { who: ["ong", "ba"], fire: 1 }, hint: "Cứu con đò bị nước cuốn", p: "Ông lão đội mưa sang tận hiên, xách theo xâu cá và nải chuối. Ông kể với cả xóm chuyện con đò chiều nay, kể tới đâu bà ngồi thẳng lưng tới đó. Bạn ngượng chín mặt, rúc sau lưng bà mà vẫn cười." },
    namthin: { n: "Chuyện bão năm Thìn", loc: "nha", t: 4, w: "rain", o: { who: ["ba"], fire: 1 }, hint: "Hỏi bà về những cơn bão cũ", p: "Bà kể tiếp chuyện năm Thìn, cả làng nấu chung nồi cháo lớn, bọn trẻ ngủ thành dãy trên chiếu. “Bão thì sợ thật, nhưng người với người thương nhau hơn.”" },
    thuyengiay: { n: "Hạm đội thuyền giấy", loc: "nha", t: 0, o: { boats: 1, nome: 1 }, hint: "Giữ lại chiếc thuyền giấy", p: "Chiếc thuyền giấy hong khô trên bậu cửa từ chiều qua. Sáng ra, bên cạnh nó đã có thêm cả chục chiếc bà gấp lúc đêm, xếp thành hàng chờ bạn thả xuống vũng nước trước sân." },
    mua: { n: "Nghe mưa", loc: "nha", t: 4, w: "rain", o: { nome: 1 }, hint: "Nằm nghe mưa đêm", p: "Mưa đã nhỏ, chỉ còn tiếng nước tí tách từ mái hiên rơi xuống chum. Tấm chăn mỏng còn thơm mùi nắng hôm qua, chiếu thì mát rượi. Bạn nằm nghe một lúc, mùi đất ẩm theo gió lùa vào tận gối, rồi ngủ thiếp lúc nào chẳng hay." },
    xoimoi: { n: "Nồi xôi gạo mới", loc: "nha", t: 0, o: { who: ["ba"], fire: 1 }, hint: "Cứu thóc trước cơn giông", p: "Mấy bao thóc cất kịp vẫn khô giòn. Bà đem đi xay, đồ một nồi xôi gạo mới thơm phức. “Nhờ cháu cả đấy,” bà nói, xới cho bạn bát đầy nhất." },
    cauvong: { n: "Giấc mơ cầu vồng", loc: "dong", t: 3, w: "rainbow", o: { nome: 1 }, hint: "Lòng thật yên rồi nằm nghe mưa đêm", p: "Bạn mơ mình đi trên cầu vồng như đi trên cầu tre, mỗi bước chân đổi một màu. Đầu bên kia cầu là cánh đồng vàng ruộm sau mưa." },

    g_cadao: { n: "Chuồn chuồn bay thấp", loc: "nha", t: 2, w: "rain", o: { who: ["ba"] }, hint: "Mang một câu ca dao từ ngoài đồng về", p: "Bạn vừa thở vừa đọc: “Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm.” Bà cười, đọc tiếp cho bạn cả chục câu về mưa nắng. Suốt buổi chiều giông, hai bà cháu ngồi bên cửa sổ thi nhau đọc, chẳng ai chịu thua ai." },
    g_uotsung: { n: "Ướt như chuột lột", loc: "nha", t: 2, w: "rain", o: { who: ["ba"], fire: 1 }, hint: "Chạy về nhà giữa cơn giông", p: s => "Về tới cổng, nước nhỏ ròng ròng từ tóc xuống gót. Bà vội lấy khăn lau đầu, pha nước gừng nóng rồi mới nhắc: “Giông thế này thì tìm chỗ trú đã, đừng chạy giữa đồng nhé.”" + (s && s.f.ti ? " Tí ôm cốc gừng ngồi cạnh bạn, lát sau Vện cũng tự lò dò về, lấm bùn tới tận tai." : " Bạn ôm cốc gừng, hắt xì một cái thật to, bà bật cười.") },
    g_choingu: { n: "Ngủ trên chòi vịt", loc: "dong", t: 3, w: "drip", o: { g_tu: 1, g_vit: 1 }, hint: "Nghe mưa trên một mái rạ", p: "Mưa trên mái rạ êm hơn mái ngói nhiều. Bạn ngủ thiếp trên chiếc chõng tre, mũi còn thơm mùi ngô nướng. Lúc tỉnh dậy, mưa đã tạnh, bác Tư cõng bạn về, còn bà cầm đèn dầu đứng chờ ở đầu ngõ." },
    g_docv: { n: "Cầu vồng trên sông", loc: "song", t: 3, w: "rainbow", o: { boat: 1 }, hint: "Ngồi đò khi mưa vừa ngớt", p: "Con đò buộc chặt nên chỉ khẽ dập dềnh, ông lão ngồi ngay sau lưng bạn. Cầu vồng một chân cắm bờ bên này, một chân cắm bờ bên kia, như bắc riêng cho con đò của ông. “Sống bảy mươi năm bên sông, ông mới thấy cầu vồng đẹp thế này lần thứ hai,” ông nói." },
    g_nguchan: { n: "Giấc ngủ giông", loc: "nha", t: 4, w: "rain", o: { who: ["ba"], fire: 1 }, hint: "Ngủ một giấc dài giữa chiều giông", p: "Tiếng mưa trên mái ngói ru bạn ngủ một mạch từ đầu buổi chiều. Lúc mở mắt trời đã tối, nhà mất điện, chỉ có ngọn nến lung linh và bát cháo bà phần sẵn trên mâm. Bạn đã ngủ qua trọn cơn giông lớn nhất năm." },
    g_lachuoi: { n: "Mũ lá chuối", loc: "nha", t: 2, w: "rain", o: { who: ["ba"] }, hint: "Về nhà dưới một tàu lá", p: "Bà treo tàu lá chuối lên vách, ngắm mãi rồi cười: “Ngày xưa ông cũng đội lá chuối thế này đi đón bà ở chợ về.” Bạn rúc vào chăn nghe bà kể tiếp chuyện ông, ngoài kia mưa vẫn rơi bồm bộp như tiếng trống." },
    g_treo: { n: "Bàn tay bác Tư", loc: "ngo", t: 3, w: "drip", o: { g_tu: 1 }, hint: "Muốn tự tay cứu tổ chim", p: "Bạn vừa bám lên thân cây trơn ướt thì một bàn tay to nhấc bổng bạn xuống. Bác Tư không mắng, chỉ nói chậm: “Cây vừa đổ còn lỏng rễ, việc trèo để người lớn.” Rồi bác bắc thang đặt tổ lên cây bưởi, bế bạn lên xem ba cái mỏ vàng đang há to." },
    g_chiango: { n: "Bắp ngô chia đều", loc: "nha", t: 4, w: "drip", o: { who: ["ba", "ti"], fire: 1 }, hint: "Để dành một thứ ngon từ chiều", p: "Bắp ngô bác Tư cho đã nguội, bạn tẽ từng hàng hạt chia cho cả vòng. Mỗi đứa chỉ được dăm hạt, vậy mà đứa nào cũng nhai thật chậm cho lâu hết. Ở góc hiên, bác Tư nhìn lũ trẻ, cười tủm tỉm." },
    g_bepcui: { n: "Bếp lửa giữa hiên", loc: "nha", t: 4, w: "drip", o: { who: ["ba"], fire: 1 }, hint: "Mang củi về cho đêm mất điện", p: "Bó củi khô của chú Ba cháy lách tách trong chiếc bếp kiềng kê giữa hiên. Bà vùi mấy củ khoai vào tro, cả xóm xúm lại hơ tay. Khoai chín, bạn bóc củ đầu tiên đưa bà, khói thơm bay lên tận mái." },
    g_denbao: { n: "Ngọn đèn bão", loc: "nha", t: 4, w: "drip", o: { who: ["ba", "ti"] }, hint: "Ngồi lại với người lớn dưới hiên", p: "Các cụ kể ngày xưa chưa có điện, tối nào cả xóm cũng ngồi thế này. Ngọn đèn bão đung đưa, bóng mọi người in lên tường to như người khổng lồ. Bạn chợt mong thỉnh thoảng lại được mất điện một tối." },
    g_chimnon: { n: "Tổ chim trên cây bưởi", loc: "nha", t: 0, o: { who: ["ba"] }, hint: "Cứu một thứ bị gió làm rơi", p: "Chim mẹ đậu trên cành, mỏ ngậm con sâu xanh. Ba cái mỏ vàng há to hết cỡ, kêu chiêm chiếp đòi ăn. Bà khẽ kéo bạn lùi lại: “Đứng xa thôi, cho mẹ nó yên tâm.” Hai bà cháu nép sau chum nước, ngắm tới lúc nắng lên." },
    g_vitra: { n: "Đàn vịt ra đồng", loc: "dong", t: 0, o: { g_tu: 1, g_vit: 1 }, hint: "Giúp bác Tư một việc trước giông", p: "Bác Tư mở cửa chòi, đàn vịt ùa xuống ruộng nước mới, lặn ngụp vui như trẩy hội. Bác dúi vào tay bạn ba quả trứng vịt còn ấm: “Tiền công hôm qua đấy.” Bạn ôm trứng về khoe bà, đi chậm từng bước sợ vỡ." },
    g_vitcon: { n: "Chú vịt con theo gót", loc: "dong", t: 0, o: { g_tu: 1, g_vit: 1 }, hint: "Sửa lại một lỗi nhỏ của mình", p: "Chú vịt con hôm qua giờ đã khô lông, cứ lạch bạch theo gót bạn chứ không chịu theo đàn. Bác Tư cười khà: “Nó nhận cháu làm mẹ rồi.” Bác cho bạn đem nó về nuôi, dặn nhớ cho ăn cám với thóc lép." },
    g_sangtrong: { n: "Sáng trong sau giông", loc: "ngo", t: 0, o: {}, hint: "Dậy sớm sau đêm mất điện", p: "Ngõ đầy lá tre, những vũng nước nhỏ soi cả bầu trời xanh. Nhà nào cũng ra quét sân, gọi nhau hỏi đêm qua có sao không. Bạn đi một vòng, về tới nhà túi áo đã có nắm lạc, quả ổi và mấy câu khen ngoan." },
    g_echop: { n: "Dàn đồng ca ếch nhái", loc: "nha", t: 4, w: "drip", o: { nome: 1 }, hint: "Tò mò cả lúc nằm nghe mưa", p: "Bạn nằm đếm tiếng ếch: con giọng ồm, con giọng the thé, con cứ kêu lạc nhịp. Đếm tới con thứ mười bảy thì cả dàn đồng ca bỗng im bặt, rồi lại đồng thanh. Bạn ngủ thiếp đi giữa bản nhạc ấy." },
  },
});
