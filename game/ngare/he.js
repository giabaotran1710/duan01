/* Câu chuyện kỉ niệm: truyện "Một ngày hè". Xem hướng dẫn viết ở game/ngare/README.md
   Sơ đồ nhánh:
   sang ─ cho (bánh gai | diều | đèn lồng) ─────────────┐
        ├ vuon (mèo | cần câu | võng | gác xép) ────────┤
        ├ song (Tí | sương | dấu chân có màng) ─────────┤
        └ he_nuong ─ ngủ tiếp [he_nuong]                │
                    ├ vuon                              │
                    └ he_gac (sáo | sổ của ông | album [he_anh])
   trua (chuyện ông | ra đồng | rửa bát | ngủ trưa [he_ngutrua])
   chieu ─ doi (diều→he_hh | cây đa: thư | mây | chờ hoàng hôn→he_hh)
         │   he_hh: sáo [he_sao] | thu diều [he_dieu] | ngắm [he_hh] | xuống làng
         ├ songcong (cá | bánh→ông lão | thia lia | tắm→he_tam: vỏ ốc | thả trôi | [he_tam])
         ├ luytre (Tí | miếu→he_mieu: quét | cúng bánh | hoa | lông cò | dấu chân→he_raica)
         │   he_raica: gỡ lưới | hát khẽ | gọi bác Tư [he_bactu]
         └ mưa rào [he_mua]
   hoanghon ─ hoi | demnha | demsong | he_mieudem (cần đã tìm thấy miếu)
*/
NGARE.story({
  id: "he", n: "Một ngày hè", start: "sang",
  items: {
    banh: { n: "Bánh gai", p: { g: "#2f6b2a", G: "#4f9a3a", l: "#e9e2c0" }, r: ["..gggg..", ".gGGGGg.", "gGGllGGg", "gGllllGg", "gGllllGg", "gGGllGGg", ".gGGGGg.", "..gggg.."] },
    dieu: { n: "Cánh diều", p: { r: "#d8402e", y: "#ffd24a", w: "#fff" }, r: ["...r....", "..rrr...", ".rryrr..", "rrryrrr.", ".rryrr..", "..rrr...", "...r....", "...w.w.."] },
    den: { n: "Đèn lồng giấy", p: { k: "#3a2410", r: "#a8261c", R: "#e2452e", y: "#ffd24a" }, r: ["...kk...", "..rrrr..", ".rRRRRr.", ".rRyyRr.", ".rRyyRr.", ".rRRRRr.", "..rrrr..", "...yy..."] },
    can: { n: "Cần câu của ông", p: { b: "#8a5a2a", w: "#dfe6ee", o: "#e2452e" }, r: [".......b", "......bw", ".....b.w", "....b..w", "...b...w", "..b....w", ".b.....o", "b......."] },
    meo: { n: "Mèo mướp con", p: { o: "#e09a4a", K: "#2a1a10", p: "#f07a8a", s: "#b86a2a" }, r: ["o.....o.", "oo...oo.", "ooooooo.", "oKosoKo.", "ooopooo.", ".osooso.", "..ooooo.", "........"] },
    thu: { n: "Lá thư cũ", p: { w: "#f3e6c2", W: "#a88a5a", r: "#c8432f" }, r: ["........", "WWWWWWWW", "WwwwwwwW", "WWwwwwWW", "WwWwrWwW", "WwwWWwwW", "WWWWWWWW", "........"] },
    ca: { n: "Cá rô", p: { b: "#6a8a5a", B: "#3e5a34", k: "#111", y: "#e8d07a" }, r: ["........", "...bbb..", ".bbbbbbB", "bkbbbbBB", "yyyybbbB", "..yyy...", "........", "........"] },
    he_sao: { n: "Sáo trúc của ông", p: { b: "#d8b46a", B: "#8a6a32", k: "#3a2410", r: "#c8302a" }, r: ["........", "........", "BbbbbbbB", "bkbkbkbb", "BbbbbbbB", ".r......", "rr......", "r......."] },
    he_oc: { n: "Vỏ ốc trắng", p: { w: "#f6ecda", W: "#c2a07e", p: "#e8a6a0" }, r: ["........", "...WW...", "..WwwW..", ".WwWWwW.", ".WwWpwW.", ".WwwwwW.", "..WWWWw.", "......W."] },
  },
  needf: { ti: "quen Tí", ongla: "hứa với ông lão", dau: "theo dấu chân lạ", mieu: "tìm thấy ngôi miếu", he_raica: "cứu rái cá con", bay: "thả diều trên đồi" },
  newo: {
    he_ruong: "Chiếc rương gỗ cũ của ông mở nắp, đặt trên hiên nhà (loc nha, cạnh cửa). Thò ra một cây sáo trúc vàng và góc cuốn album bìa nâu.",
    he_raica: "Một con rái cá con màu nâu sẫm, bụng nhạt, mắt đen tròn, ló nửa người ở mép nước gần bờ (loc song, khoảng x 40, y 84). Dùng cả ban ngày lẫn đêm.",
  },
  nodes: {
    sang: { t: 0, loc: "nha", who: ["ba"], text: "Tiếng gà gáy ngoài ngõ. Mùa hè này bạn về quê ở với bà. Bà quẩy đôi quang gánh ra cổng: “Bà đi chợ phiên đây, cháu đi cùng hay ở nhà?”", ch: [
      { l: "Đi chợ cùng bà", eff: { than: 1 }, res: "Bà cười tít mắt, dắt bạn đi trên bờ ruộng còn đọng sương.", go: "cho" },
      { l: "Ở nhà trông vườn", eff: { yen: 1 }, res: "Bà dặn nhớ cho gà ăn. Khu vườn yên ắng, chỉ nghe tiếng ve.", go: "vuon" },
      { l: "Lẻn ra bờ sông", eff: { tomo: 1 }, res: "Bạn khép cổng thật khẽ. Con đường đất dẫn về phía có tiếng nước chảy.", go: "song" },
      { l: "Ngủ thêm chút nữa", eff: { yen: 1 }, res: "Bạn ậm ừ trong chăn. Bà bật cười, kéo lại tấm chăn mỏng cho bạn rồi khép cửa thật khẽ.", go: "he_nuong" } ] },
    he_nuong: { t: 0, loc: "nha", who: [], text: "Lúc bạn mở mắt, nắng đã lên quá ngọn cau. Nhà vắng tanh, bà đi chợ chưa về. Trên bàn có đĩa xôi lạc đậy lồng bàn, kèm mẩu giấy nét chữ run run: “Cháu dậy thì ăn nhé.”", ch: [
      { l: "Kéo chăn ngủ tiếp", eff: { yen: 1 }, end: "he_nuong" },
      { l: "Ăn xôi rồi ra vườn", eff: { yen: 1 }, res: "Xôi còn hơi ấm. Bạn vừa nhai vừa ra vườn, tiếng ve rộ lên như đón.", go: "vuon" },
      { l: "Trèo lên gác xép xem có gì", eff: { tomo: 1 }, res: "Chiếc thang gỗ dựng sát vách kêu cót két. Trên gác tối om, chỉ có một vệt nắng lọt qua khe ngói.", go: "he_gac" } ] },
    he_gac: { t: 0, loc: "nha", who: [], o: { he_ruong: 1 }, text: "Gác xép nóng và thơm mùi gỗ cũ. Trong góc có chiếc rương của ông, nắp kêu kẽo kẹt. Bên trong là cây sáo trúc, cuốn album ảnh bìa sờn và một cuốn sổ chép tay.", ch: [
      { l: "Cầm cây sáo trúc lên", give: "he_sao", eff: { yen: 1 }, res: "Bạn thổi thử, chỉ ra tiếng phì phì. Dù vậy, bạn vẫn giắt sáo vào cạp quần, quyết hôm nay thổi được một tiếng cho ra hồn.", go: "trua" },
      { l: "Đọc cuốn sổ của ông", flag: "he_so", eff: { tomo: 1 }, res: "Nét chữ ông nghiêng nghiêng. Có một dòng gạch chân: “Hộp thiếc, hốc cây đa đầu đồi. Đợi lúc thích hợp.”", go: "trua" },
      { l: "Lật cuốn album ảnh", eff: { than: 1 }, end: "he_anh" } ] },
    cho: { t: 0, loc: "cho", who: ["ba"], text: "Chợ phiên đông vui, hàng nào cũng gọi mời. Bà dúi vào tay bạn mấy đồng tiền lẻ: “Cháu thích gì thì mua, nhưng chỉ đủ một món thôi nhé.”", ch: [
      { l: "Mua chiếc bánh gai", give: "banh", res: "Bánh còn ấm, thơm mùi lá chuối. Bạn để dành, biết đâu lát nữa cần.", go: "trua" },
      { l: "Mua một cánh diều giấy", give: "dieu", res: "Ông bán diều chọn cho bạn cánh diều vẽ con cá chép đỏ: “Chiều lên đồi mà thả, gió to lắm.”", go: "trua" },
      { l: "Mua chiếc đèn lồng giấy", give: "den", res: "Cô bán hàng gấp đèn lại cho gọn: “Tối nay làng có hội đấy cháu.”", go: "trua" } ] },
    trua: { t: 1, loc: "nha", who: ["ba"], text: s => "Trưa. Mâm cơm có canh cua, cà pháo." + (s.it.he_sao ? " Thấy cây sáo trong cạp quần bạn, bà khựng lại một chút rồi mỉm cười." : "") + " Bà nhìn ra phía đồi xa: “Ngày xưa ông cháu hay lên đồi thả diều, rồi ra khúc sông cong câu cá.”", ch: [
      { l: "Hỏi bà thêm chuyện về ông", flag: "chuyen", eff: { than: 1 }, res: s => (s.it.he_sao ? "Bà kể chiều nào ông cũng ngồi đầu đồi thổi sáo, rồi kể cả chuyện ông từng giấu" : "Bà kể ông từng giấu") + " một hộp thiếc trên cây đa đầu đồi. “Chẳng biết bây giờ còn không.”", go: "chieu" },
      { l: "Ăn vội rồi chạy ra đồng", eff: { tomo: 1 }, res: "Bà chỉ kịp gọi với theo: “Đội nón vào cháu ơi!”", go: "chieu" },
      { l: "Ở lại rửa bát giúp bà", eff: { yen: 1, than: 1 }, res: "Nước giếng mát lạnh. Bà xoa đầu bạn, bảo cháu lớn thật rồi.", go: "chieu" },
      { l: "Đánh một giấc trưa trên võng", eff: { yen: 1 }, end: "he_ngutrua" } ] },
    chieu: { t: 2, loc: "dong", w: "wind", who: [], text: "Chiều, gió thổi rạp cánh đồng lúa. Phía chân trời có một đám mây xám đang kéo về. Từ đây có ba lối: lên đồi, ra khúc sông cong, hay theo đàn cò vào lũy tre.", ch: [
      { l: "Lên đồi lộng gió", res: "Con dốc đất đỏ dẫn lên đồi, gió mỗi lúc một mạnh.", go: "doi" },
      { l: "Ra khúc sông cong", res: "Bạn men theo bờ ruộng, nghe tiếng mái chèo khua nước đâu đó.", go: "songcong" },
      { l: "Theo đàn cò vào lũy tre", eff: { tomo: 1 }, res: "Đàn cò trắng sà xuống rồi bay vụt vào lũy tre xanh thẫm.", go: "luytre" },
      { l: "Đứng giữa đồng chờ mưa rào", eff: { yen: 1 }, end: "he_mua" } ] },
    doi: { t: 2, loc: "doi", who: [], text: "Đỉnh đồi có cây đa già, gió thổi ù ù bên tai. Cả làng nằm gọn dưới chân bạn.", ch: [
      { l: "Thả cánh diều", need: { it: "dieu" }, flag: "bay", eff: { yen: 1 }, res: "Cánh diều cá chép vút lên, lượn mãi trên nền trời. Bạn buộc dây vào rễ đa, ngồi ngắm tới khi mặt trời xuống thấp.", go: "he_hh" },
      { l: "Trèo lên cây đa", give: "thu", eff: { tomo: 1 }, res: s => (s.f.he_so ? "Đúng như sổ của ông ghi! " : s.f.chuyen ? "Đúng như bà kể! " : "") + "Trong hốc cây có một hộp thiếc gỉ, bên trong là lá thư cũ đề tên bà, chưa từng được gửi.", go: "hoanghon" },
      { l: "Nằm trên cỏ đếm mây", eff: { yen: 2 }, res: "Bạn đếm được bốn mươi hai đám mây. Có một đám trông giống hệt con mèo.", go: "hoanghon" },
      { l: "Ngồi lại chờ mặt trời lặn", eff: { yen: 1 }, res: "Bạn ngồi tựa lưng vào gốc đa. Nắng ngả dần sang màu mật ong.", go: "he_hh" } ] },
    he_hh: { t: 3, loc: "doi", who: [], text: s => "Mặt trời đỏ au treo lơ lửng trên rặng núi xa. Dưới xóm, khói bếp đã bắt đầu bay lên." + (s.f.bay ? " Cánh diều của bạn vẫn chao nghiêng trên ráng chiều." : "") + (s.it.he_sao ? " Cây sáo của ông cấn nhẹ bên hông." : ""), ch: [
      { l: "Thổi cây sáo trúc của ông", need: { it: "he_sao" }, end: "he_sao" },
      { l: "Thu dây diều về", need: { f: "bay" }, end: "he_dieu" },
      { l: "Ngồi tới khi mặt trời lặn hẳn", eff: { yen: 1 }, end: "he_hh" },
      { l: "Chạy xuống làng trước khi trời tối", eff: { than: 1 }, res: s => (s.f.bay ? "Bạn cuộn vội dây diều, " : "Bạn ") + "chạy một mạch xuống dốc, gió thổi lồng lộng sau lưng.", go: "hoanghon" } ] },
    hoanghon: { t: 3, loc: "ngo", who: s => s.f.ti ? ['ti'] : ['ba'], text: s => 'Hoàng hôn nhuộm tím ngõ nhỏ. Tiếng trống đình vọng lại từ xa.' + (s.f.ti ? ' Tí đứng đầu ngõ vẫy tay gọi bạn.' : ' Bà đứng ở cổng gọi bạn, trong nhà đèn dầu đã thắp.') + ' Tối nay bạn sẽ ở đâu?', ch: [
      { l: "Ra sân đình xem hội", res: "Tiếng trống mỗi lúc một gần, mùi bánh rán thơm lừng.", go: "hoi" },
      { l: "Ở nhà với bà", res: "Bà rót cho bạn bát nước chè xanh còn nóng.", go: "demnha" },
      { l: "Ra bờ sông khi trời tối", res: "Mặt sông lặng như gương, soi những vì sao đầu tiên.", go: "demsong" },
      { l: "Quay lại ngôi miếu trong lũy tre", need: { f: "mieu" }, eff: { tomo: 1 }, res: "Bạn rẽ vào lối mòn quen. Tiếng trống đình nhỏ dần sau lưng.", go: "he_mieudem" } ] },
    hoi: { t: 4, loc: "dinh", who: s => s.f.ti ? ['ti'] : [], text: "Sân đình sáng rực đèn. Lũ trẻ xếp thành hàng dài, tiếng trống lân rộn ràng khắp xóm.", ch: [
      { l: "Thắp đèn lồng, nhập đoàn rước", need: { it: "den" }, end: "ruoc" },
      { l: "Đi tìm Tí giữa đám đông", need: { f: "ti" }, end: "ban" },
      { l: "Dắt mèo đi xem hội", need: { it: "meo" }, end: "meohoi" },
      { l: "Đứng xem múa lân", end: s => s.st.tomo >= 3 ? 'he_daulan' : 'lan' } ] },
    demnha: { t: 4, loc: "nha", who: ["ba"], o: { fire: 1 }, text: s => "Trong nhà chỉ có ngọn đèn dầu và tiếng dế ngoài hiên." + (s.f.he_hoa ? " Bó hoa dại bạn hái chiều nay đã được bà cắm vào ống bơ trên bàn." : "") + " Bà ngồi têm trầu, thỉnh thoảng nhìn bạn cười.", ch: [
      { l: "Đưa bà lá thư cũ", need: { it: "thu" }, end: "thu" },
      { l: "Nướng cá cùng bà", need: { it: "ca" }, end: "canuong" },
      { l: "Lấy cây sáo ra thổi thử", need: { it: "he_sao" }, end: "he_saoba" },
      { l: "Nằm nghe bà kể chuyện", end: s => s.f.chuyen ? 'chuyenong' : s.f.mieu ? 'he_mieuke' : 'ke' },
      { l: "Đi ngủ sớm", end: s => s.f.bay ? 'mo' : s.it.he_oc ? 'he_oc' : s.st.than >= 3 ? 'he_man' : 'ngu' } ] },
    demsong: { t: 4, loc: "song", who: [], text: "Đêm. Đom đóm bay lập lòe trên những bụi cỏ ven sông, tiếng ếch gọi nhau ngoài đồng.", ch: [
      { l: "Thả đèn lồng xuống sông", need: { it: "den" }, end: "hoadang" },
      { l: "Ra bến chờ đò ông lão", need: { f: "ongla" }, end: "thuyen" },
      { l: "Ngồi im chờ rái cá con", need: { f: "he_raica" }, end: "he_raica" },
      { l: "Đi theo con đom đóm sáng nhất", need: { st: "tomo", v: 3 }, end: "bimat" },
      { l: "Ngồi ngắm đom đóm", end: s => s.st.yen >= 4 ? 'nguquen' : s.f.ti ? 'he_lo' : 'domdom' } ] },
    songcong: { t: 2, loc: "songcong", who: ["ong"], text: "Khúc sông cong nước chảy lững lờ. Một ông lão đánh cá ngồi vá lưới cạnh con đò nhỏ.", ch: [
      { l: "Thả cần câu", need: { it: "can" }, give: "ca", res: "Phao chìm nghỉm. Bạn kéo lên một con cá rô to bằng bàn tay! Ông lão gật gù khen.", go: "hoanghon" },
      { l: "Mời ông lão miếng bánh gai", need: { it: "banh" }, take: "banh", flag: "ongla", eff: { than: 1 }, res: "Ông lão cảm ơn rối rít: “Tối nay ông chèo đò qua đây, cháu muốn đi thì ra bến nhé.”", go: "hoanghon" },
      { l: "Ném đá thia lia", eff: { yen: 1 }, res: "Hòn đá nảy năm lần trên mặt nước. Ông lão bảo: “Giỏi hơn ông hồi bé đấy.”", go: "hoanghon" },
      { l: "Nhảy xuống sông tắm mát", eff: { tomo: 1 }, res: "Ông lão chỉ chỗ nước nông có hàng cọc tre: “Chỉ bơi trong này thôi nhé cháu.”", go: "he_tam" } ] },
    he_tam: { t: 2, loc: "songcong", who: ["ong"], text: "Nước sông mát rượi, trong tới mức nhìn thấy cả cát vàng dưới chân. Dưới đáy, mấy chiếc vỏ ốc trắng lấp lánh như hạt cườm.", ch: [
      { l: "Lặn tìm chiếc vỏ ốc đẹp nhất", give: "he_oc", eff: { tomo: 1 }, res: "Lần lặn thứ năm, bạn mò được một chiếc vỏ ốc xoắn trắng ngà. Áp tai vào, nghe rì rào như có gió bên trong.", go: "hoanghon" },
      { l: "Nằm ngửa thả trôi nhìn trời", eff: { yen: 2 }, res: "Bạn nằm ngửa để dòng nước nâng lên. Trời cao xanh tới chói mắt, một con diều hâu lượn vòng thật chậm.", go: "hoanghon" },
      { l: "Bơi mãi chẳng chịu lên bờ", eff: { tomo: 1 }, end: "he_tam" } ] },
    luytre: { t: 2, loc: "luytre", who: [], text: "Lũy tre rì rào, nắng lọt qua thành từng đốm. Sâu bên trong có tiếng ai đó cười khúc khích, và một lối mòn nhỏ lẩn vào bóng tre.", ch: [
      { l: "Gọi lớn: “Ai đó?”", flag: "ti", eff: { than: 1 }, res: "Cậu bé đội nón lá nhà bên nhảy ra từ sau bụi tre: “Bị phát hiện rồi!” Thì ra là Tí. Hai đứa chơi trốn tìm tới mỏi chân, Tí rủ tối ra đình chơi.", go: "hoanghon" },
      { l: "Rẽ vào lối mòn nhỏ", flag: "mieu", eff: { tomo: 1 }, res: "Lối mòn ngoằn ngoèo, lá tre khô lạo xạo dưới chân. Cuối lối thấp thoáng một mái ngói rêu phong.", go: "he_mieu" },
      { l: "Tìm tiếp dấu chân có màng", need: { f: "dau" }, eff: { tomo: 1 }, res: "Bạn tìm lại đúng chỗ dấu chân mất hút sáng nay. Nó dẫn tiếp qua bụi tre, về phía có tiếng nước róc rách.", go: "he_raica" },
      { l: "Về trước khi trời tối", eff: { yen: 1 }, res: "Trên đường về bạn nhặt được chiếc lông cò trắng muốt.", go: "hoanghon" } ] },
    he_mieu: { t: 2, loc: "luytre", who: [], o: { mieu: 1 }, text: "Cuối lối mòn là một ngôi miếu nhỏ phủ rêu, mái ngói sứt vài viên. Lá tre khô rụng đầy sân, quanh miếu lấm tấm hoa dại màu tím.", ch: [
      { l: "Quét lá trước sân miếu", flag: "he_don", eff: { yen: 1 }, res: "Bạn bẻ một cành tre khô làm chổi, quét tới khi sân miếu sạch tinh. Mồ hôi nhễ nhại mà lòng thấy nhẹ lạ.", go: "hoanghon" },
      { l: "Đặt bánh gai lên bệ miếu", need: { it: "banh" }, take: "banh", flag: "he_cung", eff: { than: 1 }, res: "Bạn đặt chiếc bánh lên bệ đá, chắp tay như bà vẫn làm. Gió lùa qua lũy tre, nghe như có ai khẽ gật đầu.", go: "hoanghon" },
      { l: "Hái một bó hoa dại", flag: "he_hoa", eff: { than: 1 }, res: "Bạn hái một bó hoa tím nhỏ xíu, buộc bằng sợi cỏ, định bụng mang về tặng bà.", go: "hoanghon" } ] },
    he_raica: { t: 2, loc: "song", who: [], o: { he_raica: 1 }, text: "Bên kia bụi tre là một con lạch nhỏ. Mắc trong tấm lưới rách ai bỏ quên là một con rái cá con ướt nhẹp, kêu chí chí. Thì ra dấu chân có màng là của nó!", ch: [
      { l: "Gỡ lưới thật chậm, thật khẽ", flag: "he_raica", eff: { than: 1 }, res: "Từng mắt lưới một. Rái cá con chui ra, ngoái lại nhìn bạn một cái rồi trườn xuống nước, mất hút.", go: "hoanghon" },
      { l: "Ngồi hát khẽ cho nó bớt sợ", flag: "he_raica", eff: { yen: 2 }, res: "Bạn hát bài “Bắc kim thang” thật nhỏ. Nó thôi giãy, nằm yên cho bạn gỡ, rồi lững thững xuống nước như chẳng vội gì.", go: "hoanghon" },
      { l: "Chạy đi gọi bác Tư ngoài ruộng", eff: { than: 1 }, end: "he_bactu" } ] },
    he_mieudem: { t: 3, loc: "luytre", who: [], o: { mieu: 1, ff: 30 }, text: s => "Chạng vạng, lũy tre tối dần. Đom đóm bắt đầu lập lòe quanh ngôi miếu nhỏ." + (s.f.he_don ? " Khoảng sân bạn quét chiều nay vẫn sạch, chỉ thêm vài chiếc lá mới rụng." : "") + (s.f.he_cung ? " Trên bệ miếu có tiếng sột soạt khe khẽ." : ""), ch: [
      { l: "Treo đèn lồng trước miếu", need: { it: "den" }, end: "he_denmieu" },
      { l: "Theo đom đóm ra bãi cỏ", eff: { tomo: 1 }, end: "bimat" },
      { l: "Ngồi trên bậc miếu lắng nghe", eff: { yen: 1 }, end: s => s.f.he_cung ? 'he_soc' : 'he_tre' } ] },
    vuon: { t: 0, loc: "nha", who: [], cat: "tree", text: "Vườn nhà bà có cây ổi, chiếc võng và cái kho nhỏ. Trên cành ổi, một con mèo mướp con kêu meo meo, không dám xuống.", ch: [
      { l: "Trèo lên đỡ mèo xuống", give: "meo", eff: { than: 1 }, res: "Bạn trầy đầu gối một chút, nhưng mèo con đã nằm gọn trong lòng. Nó quyết định theo bạn cả ngày.", go: "trua" },
      { l: "Lục cái kho nhỏ", give: "can", eff: { tomo: 1 }, res: "Sau đống nong nia là chiếc cần câu tre của ông, dây vẫn còn tốt.", go: "trua" },
      { l: "Nằm võng nghe ve", eff: { yen: 2 }, res: "Gió lùa qua tán ổi, bạn thiu thiu ngủ. Lúc tỉnh dậy, mèo con đã tự trèo xuống từ bao giờ.", go: "trua" },
      { l: "Trèo lên gác xép", eff: { tomo: 1 }, res: "Bạn vào nhà, leo chiếc thang gỗ dựng sát vách. Bụi bay lấp lánh trong vệt nắng lọt qua khe ngói.", go: "he_gac" } ] },
    song: { t: 0, loc: "song", who: ["ti"], text: "Sương còn phủ mặt sông. Một cậu bé đội nón lá đang loay hoay với tấm lưới mắc vào cọc tre.", ch: [
      { l: "Xắn quần xuống giúp", flag: "ti", eff: { than: 1 }, res: "Cậu bé tên Tí. Gỡ được lưới, Tí cười toe: “Tối nay ra đình chơi với tớ nhé!”", go: "trua" },
      { l: "Ngồi ngắm sương tan", eff: { yen: 1 }, res: "Mặt trời lên, sương tan thành những sợi khói mỏng. Bạn thấy lòng nhẹ hẳn.", go: "trua" },
      { l: "Lần theo dấu chân lạ trên cát", flag: "dau", eff: { tomo: 1 }, res: "Dấu chân nhỏ xíu, giữa các ngón có màng, dẫn vào lũy tre rồi mất hút. Bạn ghi nhớ chỗ đó.", go: "trua" } ] },
  },
  ends: {
    ruoc: { n: "Đêm rước đèn", loc: "dinh", t: 4, o: { kids: 1 }, hint: "Có đèn lồng khi tới hội làng", p: "Chiếc đèn lồng của bạn đung đưa giữa hàng trăm ánh đèn khác. Bạn đi vòng quanh làng, hát theo lũ trẻ những bài đồng dao chưa từng nghe. Đêm ấy cả làng như một dòng sông ánh sáng." },
    ban: { n: "Người bạn mới", loc: "dinh", t: 4, o: { who: ["ti"] }, hint: "Làm quen một cậu bé đội nón lá", p: "Tí kéo bạn vào đội lân, dúi cho chiếc trống con. Hai đứa đánh sai nhịp suốt, nhưng cười nhiều hơn bất cứ ai. Lúc chia tay, Tí hỏi: “Hè sau cậu lại về chứ?”" },
    lan: { n: "Tiếng trống lân", loc: "dinh", t: 4, o: { lion: 1 }, hint: "Ra sân đình xem hội", p: "Con lân vàng nhảy lên vai người cầm đầu, cả sân đình reo hò. Bạn nép sau cột đình, tim đập theo từng nhịp trống. Một đêm hội thật trọn vẹn." },
    thu: { n: "Lá thư của ông", loc: "nha", t: 4, o: { who: ["ba"] }, hint: "Tìm thứ ông giấu trên cây đa", p: s => "Bà đeo kính, đọc chậm từng dòng." + (s && s.f.he_so ? " Bạn kể về dòng chữ gạch chân trong sổ: “Đợi lúc thích hợp.” Bà bật cười, mắt rưng rưng." : "") + " Đọc xong bà gấp lá thư lại, im lặng rất lâu rồi mỉm cười: “Ông cháu vẫn vụng về như thế.” Đêm ấy bà kể về ông tới tận khuya." },
    canuong: { n: "Bữa cá nướng", loc: "nha", t: 4, o: { who: ["ba"], fire: 1 }, hint: "Mang cá về cho bà", p: "Bà nướng con cá rô trên bếp than hồng, rắc chút muối ớt. Hai bà cháu ngồi bên hiên vừa ăn vừa nghe ếch nhái. Món ngon nhất mùa hè." },
    ke: { n: "Chuyện bà kể", loc: "nha", t: 4, o: { who: ["ba"] }, hint: "Ở nhà với bà buổi tối", p: s => "Bà kể chuyện Thạch Sanh, rồi chuyện ngôi làng hồi bà còn con gái. Giọng bà đều đều như tiếng quạt nan." + (s && s.f.he_hoa ? " Mùi hoa dại thoang thoảng từ chiếc ống bơ trên bàn." : "") + " Bạn ngủ thiếp đi khi câu chuyện còn dang dở." },
    mo: { n: "Giấc mơ cánh diều", loc: "doi", t: 0, o: { kite: 1, nome: 1 }, hint: "Thả diều rồi đi ngủ sớm", p: "Bạn mơ mình cưỡi trên cánh diều cá chép, bay qua đồi, qua sông, qua mái đình. Sáng hôm sau tỉnh dậy, cánh diều dựng ở góc nhà, đuôi còn vương mấy ngọn cỏ đồi, như vẫn chưa muốn thôi bay." },
    ngu: { n: "Một giấc tới sáng", loc: "nha", t: 0, o: { nome: 1 }, hint: "Đi ngủ sớm", p: "Bạn đặt lưng xuống chiếu là ngủ say. Ngày hôm nay chẳng có gì đặc biệt, và có lẽ chính điều đó làm nó dễ chịu." },
    hoadang: { n: "Hoa đăng trôi sông", loc: "song", t: 4, o: { float: 1 }, hint: "Mang đèn lồng ra bờ sông", p: "Bạn thắp đèn rồi nhẹ tay đặt xuống nước. Ánh đèn nhỏ trôi xa dần theo dòng, mang theo một điều ước bạn không kể với ai." },
    thuyen: { n: "Chuyến đò đêm", loc: "song", t: 4, o: { boat: 1, nome: 1 }, hint: "Làm quà cho ông lão bên sông", p: "Ông lão chèo đò đưa bạn ra giữa sông. Trăng tròn vành vạnh, mặt nước sóng sánh ánh bạc. Ông kể ngày trẻ từng chở cả làng đi hội bằng chính con đò này." },
    bimat: { n: "Cánh đồng đom đóm", loc: "luytre", t: 4, o: { ff: 70, mieu: 1 }, hint: "Tò mò đủ nhiều, hoặc quay lại chốn bí mật", p: "Con đom đóm dẫn bạn xuyên qua lũy tre, tới một bãi cỏ khuất sau ngôi miếu cũ. Ở đó có hàng nghìn đom đóm, sáng như sao rơi xuống đất. Đây sẽ là bí mật của riêng bạn." },
    domdom: { n: "Đom đóm ven sông", loc: "song", t: 4, o: { ff: 26 }, hint: "Ra bờ sông buổi tối", p: s => 'Bạn ngồi bó gối trên bờ sông, đếm từng đốm sáng chớp tắt. Gió mát, trời đầy sao. Một buổi tối không cần gì thêm.' + (s && s.it.meo ? ' Mèo mướp cuộn tròn ngủ trên chân bạn.' : '') },
    meohoi: { n: "Mèo đi hội", loc: "dinh", t: 4, o: { lion: 1 }, hint: "Mang mèo con đi xem hội", p: "Mèo mướp nhảy phốc lên đầu con lân, ngồi chễm chệ như ông vua nhỏ. Cả sân đình cười ồ, đội lân đành múa tiếp với vị khách bất đắc dĩ." },
    chuyenong: { n: "Chuyện ông bà", loc: "nha", t: 4, o: { who: ["ba"] }, hint: "Hỏi bà về ông từ buổi trưa", p: "Bà kể ngày ông đi bộ ba cây số chỉ để tặng bà một cành hoa sen, rồi đỏ mặt không nói được câu nào. Bà cười khúc khích như cô gái mười tám." },
    nguquen: { n: "Ngủ quên bên sông", loc: "song", t: 4, o: { ff: 20, nome: 1 }, hint: "Sống thật chậm cả ngày", p: "Bạn ngủ quên trên bãi cỏ ven sông. Lúc tỉnh dậy đã thấy mình trên lưng bà, bà cầm đèn đi tìm cháu suốt nửa tiếng mà không mắng câu nào." },

    he_nuong: { n: "Ngủ nướng tới trưa", loc: "nha", t: 1, o: { who: ["ba"] }, hint: "Ngủ thêm, rồi lại ngủ thêm", p: "Bạn kéo chăn trùm kín đầu, ngủ một mạch tới khi mùi canh cua bay vào tận giường. Bà đi chợ về, đứng ở cửa cười: “Cháu bà ngủ còn giỏi hơn con mèo.” Mùa hè còn dài, hôm nay cứ thong thả thế là đủ." },
    he_anh: { n: "Cuốn album cũ", loc: "nha", t: 1, o: { who: ["ba"], he_ruong: 1 }, hint: "Mở chiếc rương trên gác xép", p: "Bạn ngồi bệt trên sàn gác, lật từng trang album tới khi bà đi chợ về và leo lên ngồi cạnh. Bà chỉ cô gái tóc tết đứng bên chiếc xe đạp: “Bà đấy, năm mười bảy tuổi.” Bữa trưa hôm ấy dọn muộn, mà chẳng ai thấy đói." },
    he_ngutrua: { n: "Giấc trưa trên võng", loc: "nha", t: 2, o: { who: ["ba"] }, hint: "Ăn no rồi tìm chỗ mát", p: s => "Võng đưa kẽo kẹt dưới tán ổi, bạn ngủ một giấc dài tới tận chiều." + (s && s.it.meo ? " Mèo mướp nằm cuộn tròn trên bụng bạn, ngáy khò khò." : "") + " Tỉnh dậy đã thấy bà ngồi khâu áo bên cạnh, trên ghế có bát chè đỗ đen để phần, đá còn chưa tan hết." },
    he_mua: { n: "Tắm mưa rào", loc: "dong", t: 2, w: "rainbow", hint: "Đứng giữa đồng khi mây kéo về", p: "Mưa rào đổ ào xuống cánh đồng. Bạn chạy tung tăng trên bờ ruộng, ngửa mặt hứng từng hạt mưa mát lạnh. Tạnh mưa, một chiếc cầu vồng vắt ngang trời, đẹp tới mức bạn quên mình đang ướt như chuột lột." },
    he_tam: { n: "Que kem trên bờ đê", loc: "songcong", t: 2, o: { who: ["ba"] }, hint: "Tắm sông mãi chẳng chịu lên", p: "Bạn bơi quanh hàng cọc tre tới khi môi tím ngắt mới thấy bà đứng trên bờ, tay cầm chiếc khăn rằn. Bà không mắng, chỉ quấn khăn thật chặt cho bạn. Ông bán kem đạp xe qua, bà mua hai que kem đậu xanh, hai bà cháu ngồi ăn trên bờ đê." },
    he_bactu: { n: "Về trên lưng trâu", loc: "dong", t: 3, o: { trau: 1, g_tu: 1 }, hint: "Nhờ người lớn giúp một bạn nhỏ", p: "Bác Tư lội xuống lạch, cắt mấy mắt lưới là rái cá con chui ra, lặn biến. Bác cười khà khà, nhấc bạn lên lưng con trâu đen. Bạn về nhà giữa ráng chiều, ngồi thẳng lưng như một ông tướng nhỏ." },
    he_hh: { n: "Mặt trời lặn sau đồi", loc: "doi", t: 3, hint: "Ở lại trên đồi thật lâu", p: "Mặt trời chìm dần sau rặng núi, để lại một dải mây đỏ thẫm như vải điều. Bạn ngồi ôm gối tới khi ngôi sao đầu tiên hiện ra, rồi chạy một mạch về nhà, vừa kịp lúc bà dọn mâm." },
    he_sao: { n: "Tiếng sáo trên đồi", loc: "doi", t: 3, hint: "Mang theo thứ ông để lại lên đồi", p: "Bạn đưa cây sáo lên môi. Tiếng đầu tiên rè rè, tiếng thứ hai đã tròn hơn, tiếng thứ ba bay xa tận chân đồi. Bà đang đi tìm bạn bỗng đứng lặng nghe: đã lâu lắm rồi ngọn đồi mới lại có tiếng sáo." },
    he_dieu: { n: "Diều về lúc chiều tà", loc: "doi", t: 3, o: { kite: 1 }, hint: "Ở lại với cánh diều tới cuối", p: "Bạn cuộn dây từng vòng, cánh diều cá chép chao nghiêng trong ráng đỏ rồi hạ xuống tay. Trên đường về, lũ trẻ trong xóm chạy theo xin cầm thử. Bạn cho từng đứa một, chẳng tiếc chút nào." },
    he_raica: { n: "Rái cá dưới trăng", loc: "song", t: 4, o: { moon: 1, ff: 12, he_raica: 1 }, hint: "Giúp một bạn nhỏ có chân màng", p: s => "Một cái đầu nhỏ ướt nhẹp nhô lên giữa vệt trăng. Rái cá con bơi vòng quanh bến, lộn một vòng như chào bạn." + (s && s.st.yen >= 2 ? " Nó bơi lại gần, đặt lên bậc đá một con cá bé tí, rồi mới lặn đi." : " Bạn vẫy tay, nó lặn xuống, để lại một chuỗi bong bóng lấp lánh.") },
    he_oc: { n: "Tiếng sông trong vỏ ốc", loc: "nha", t: 4, o: { nome: 1 }, hint: "Mang về một món quà từ đáy sông", p: "Bạn đặt vỏ ốc cạnh gối, áp tai vào nghe. Bên trong có tiếng rì rào, như con sông chiều nay vẫn đang chảy. Bạn ngủ lúc nào không hay, tay vẫn nắm chặt vỏ ốc." },
    he_saoba: { n: "Bài sáo của ông", loc: "nha", t: 4, o: { who: ["ba"], fire: 1 }, hint: "Thổi sáo cho bà nghe", p: "Bạn thổi mãi chẳng thành bài. Bà cầm lấy cây sáo, ngập ngừng một chút rồi thổi một khúc ngắn, run run mà ấm áp. “Ông chỉ dạy bà đúng một bài này thôi.” Bạn chưa từng biết bà thổi được sáo." },
    he_denmieu: { n: "Ngọn đèn trước miếu", loc: "luytre", t: 4, o: { mieu: 1, ff: 40 }, hint: "Mang ánh sáng tới chốn vắng", p: s => "Bạn treo đèn lồng lên cành tre trước miếu. Ánh đỏ nhỏ xíu mà soi ấm cả " + (s && s.f.he_don ? "khoảng sân bạn quét chiều nay." : "khoảng sân đầy lá.") + " Đom đóm kéo nhau tới bay quanh, như cũng muốn ghé thăm." },
    he_soc: { n: "Chú sóc và bánh gai", loc: "luytre", t: 3, o: { mieu: 1, ff: 10 }, hint: "Để lại chút quà ở miếu", p: "Trên bệ miếu, một chú sóc nhỏ đang ôm chiếc bánh gai bạn để chiều nay, gặm lấy gặm để. Thấy bạn, nó đứng khựng lại, hai má phồng căng. Bạn bật cười, khẽ lùi ra cho nó ăn nốt." },
    he_tre: { n: "Lũy tre hát", loc: "luytre", t: 4, o: { mieu: 1, ff: 16 }, hint: "Ngồi thật yên ở chốn bí mật", p: "Bạn ngồi trên bậc miếu, nghe tre cọ vào nhau kẽo kẹt như tiếng võng đưa. Trăng lên, lọt qua kẽ lá thành từng vệt bạc trên sân. Bạn chợt hiểu vì sao bà bảo ở quê chẳng bao giờ thật sự yên lặng." },
    he_daulan: { n: "Đội thử đầu lân", loc: "dinh", t: 4, o: { lion: 1, kids: 1 }, hint: "Tò mò, đứng thật gần vòng múa lân", p: "Bạn đứng sát vòng múa tới mức ông trùm đội lân phải bật cười, nhấc cái đầu lân đội thử lên đầu bạn. Bên trong nặng trĩu và tối om, chỉ nhìn ra qua hai lỗ mắt. Bạn lắc đầu ba cái, cả sân đình vỗ tay rào rào." },
    he_man: { n: "Bóng bà sau tấm màn", loc: "nha", t: 4, o: { who: ["ba"], fire: 1, nome: 1 }, hint: "Thương bà nhiều rồi đi ngủ sớm", p: "Bà buông màn, dém từng góc chiếu thật kín, đập mấy con muỗi lạc vào. Qua lớp màn mỏng, bạn thấy bóng bà ngồi bên đèn dầu, nghe tiếng bà giã trầu lốc cốc trong chiếc cối nhỏ. Thứ âm thanh ấy ru bạn ngủ ngon hơn mọi bài hát." },
    he_mieuke: { n: "Ngôi miếu của ông bà", loc: "nha", t: 4, o: { who: ["ba"] }, hint: "Kể bà nghe về nơi bạn tìm thấy", p: "Nghe bạn kể về ngôi miếu trong lũy tre, bà ngừng tay têm trầu. Hồi con gái, bà với ông hay hẹn nhau ở đó, ông còn khắc tên hai người lên cột miếu. “Mai cháu dẫn bà ra xem còn không nhé.”" },
    he_lo: { n: "Lọ đom đóm", loc: "song", t: 4, o: { ff: 30, who: ["ti"], dog: 1 }, hint: "Có bạn đi cùng ra sông buổi tối", p: "Tí mò ra bờ sông, chó Vện lon ton theo sau. Hai đứa bắt đom đóm thả vào chiếc lọ thủy tinh, thành một ngọn đèn xanh lập lòe. Ngắm chán, cả hai cùng mở nắp, nhìn từng đốm sáng bay về lại bụi cỏ." },
  },
});
