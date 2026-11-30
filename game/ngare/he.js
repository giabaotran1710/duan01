/* Câu chuyện kỉ niệm: truyện "Một ngày hè". Xem hướng dẫn viết ở game/ngare/README.md */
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
  },
  needf: { ti: "quen Tí", ongla: "hứa với ông lão" },
  nodes: {
    sang: { t: 0, loc: "nha", who: ["ba"], text: "Tiếng gà gáy ngoài ngõ. Mùa hè này bạn về quê ở với bà. Bà quẩy đôi quang gánh ra cổng: “Bà đi chợ phiên đây, cháu đi cùng hay ở nhà?”", ch: [
      { l: "Đi chợ cùng bà", eff: { than: 1 }, res: "Bà cười tít mắt, dắt bạn đi trên bờ ruộng còn đọng sương.", go: "cho" },
      { l: "Ở nhà trông vườn", eff: { yen: 1 }, res: "Bà dặn nhớ cho gà ăn. Khu vườn yên ắng, chỉ nghe tiếng ve.", go: "vuon" },
      { l: "Lẻn ra bờ sông", eff: { tomo: 1 }, res: "Bạn khép cổng thật khẽ. Con đường đất dẫn về phía có tiếng nước chảy.", go: "song" } ] },
    cho: { t: 0, loc: "cho", who: ["ba"], text: "Chợ phiên đông vui, hàng nào cũng gọi mời. Bà dúi vào tay bạn mấy đồng tiền lẻ: “Cháu thích gì thì mua, nhưng chỉ đủ một món thôi nhé.”", ch: [
      { l: "Mua chiếc bánh gai", give: "banh", res: "Bánh còn ấm, thơm mùi lá chuối. Bạn để dành, biết đâu lát nữa cần.", go: "trua" },
      { l: "Mua một cánh diều giấy", give: "dieu", res: "Ông bán diều chọn cho bạn cánh diều vẽ con cá chép đỏ: “Chiều lên đồi mà thả, gió to lắm.”", go: "trua" },
      { l: "Mua chiếc đèn lồng giấy", give: "den", res: "Cô bán hàng gấp đèn lại cho gọn: “Tối nay làng có hội đấy cháu.”", go: "trua" } ] },
    trua: { t: 1, loc: "nha", who: ["ba"], text: "Trưa. Mâm cơm có canh cua, cà pháo. Bà nhìn ra phía đồi xa: “Ngày xưa ông cháu hay lên đồi thả diều, rồi ra khúc sông cong câu cá.”", ch: [
      { l: "Hỏi bà thêm chuyện về ông", flag: "chuyen", eff: { than: 1 }, res: "Bà kể ông từng giấu một hộp thiếc trên cây đa đầu đồi. “Chẳng biết bây giờ còn không.”", go: "chieu" },
      { l: "Ăn vội rồi chạy ra đồng", eff: { tomo: 1 }, res: "Bà chỉ kịp gọi với theo: “Đội nón vào cháu ơi!”", go: "chieu" },
      { l: "Ở lại rửa bát giúp bà", eff: { yen: 1, than: 1 }, res: "Nước giếng mát lạnh. Bà xoa đầu bạn, bảo cháu lớn thật rồi.", go: "chieu" } ] },
    chieu: { t: 2, loc: "dong", who: [], text: "Chiều, gió thổi rạp cánh đồng lúa. Từ đây có ba lối: lên đồi, ra khúc sông cong, hay theo đàn cò vào lũy tre.", ch: [
      { l: "Lên đồi lộng gió", res: "Con dốc đất đỏ dẫn lên đồi, gió mỗi lúc một mạnh.", go: "doi" },
      { l: "Ra khúc sông cong", res: "Bạn men theo bờ ruộng, nghe tiếng mái chèo khua nước đâu đó.", go: "songcong" },
      { l: "Theo đàn cò vào lũy tre", eff: { tomo: 1 }, res: "Đàn cò trắng sà xuống rồi bay vụt vào lũy tre xanh thẫm.", go: "luytre" } ] },
    doi: { t: 2, loc: "doi", who: [], text: "Đỉnh đồi có cây đa già, gió thổi ù ù bên tai. Cả làng nằm gọn dưới chân bạn.", ch: [
      { l: "Thả cánh diều", need: { it: "dieu" }, flag: "bay", eff: { yen: 1 }, res: "Cánh diều cá chép vút lên, lượn mãi trên nền trời. Bạn buộc dây vào rễ đa, ngồi ngắm tới mỏi cổ.", go: "hoanghon" },
      { l: "Trèo lên cây đa", give: "thu", eff: { tomo: 1 }, res: s => (s.f.chuyen ? 'Đúng như bà kể! ' : '') + 'Trong hốc cây có một hộp thiếc gỉ, bên trong là lá thư cũ đề tên bà, chưa từng được gửi.', go: "hoanghon" },
      { l: "Nằm trên cỏ đếm mây", eff: { yen: 2 }, res: "Bạn đếm được bốn mươi hai đám mây. Có một đám trông giống hệt con mèo.", go: "hoanghon" } ] },
    hoanghon: { t: 3, loc: "ngo", who: s => s.f.ti ? ['ti'] : ['ba'], text: s => 'Hoàng hôn nhuộm tím ngõ nhỏ. Tiếng trống đình vọng lại từ xa.' + (s.f.ti ? ' Tí đứng đầu ngõ vẫy tay gọi bạn.' : ' Bà đã thắp đèn dầu trong nhà.') + ' Tối nay bạn sẽ ở đâu?', ch: [
      { l: "Ra sân đình xem hội", res: "Tiếng trống mỗi lúc một gần, mùi bánh rán thơm lừng.", go: "hoi" },
      { l: "Ở nhà với bà", res: "Bà rót cho bạn bát nước chè xanh còn nóng.", go: "demnha" },
      { l: "Ra bờ sông khi trời tối", res: "Mặt sông lặng như gương, soi những vì sao đầu tiên.", go: "demsong" } ] },
    hoi: { t: 4, loc: "dinh", who: s => s.f.ti ? ['ti'] : [], text: "Sân đình sáng rực đèn. Lũ trẻ xếp thành hàng dài, tiếng trống lân rộn ràng khắp xóm.", ch: [
      { l: "Thắp đèn lồng, nhập đoàn rước", need: { it: "den" }, end: "ruoc" },
      { l: "Đi tìm Tí giữa đám đông", need: { f: "ti" }, end: "ban" },
      { l: "Dắt mèo đi xem hội", need: { it: "meo" }, end: "meohoi" },
      { l: "Đứng xem múa lân", end: "lan" } ] },
    demnha: { t: 4, loc: "nha", who: ["ba"], text: "Trong nhà chỉ có ngọn đèn dầu và tiếng dế ngoài hiên. Bà ngồi têm trầu, thỉnh thoảng nhìn bạn cười.", ch: [
      { l: "Đưa bà lá thư cũ", need: { it: "thu" }, end: "thu" },
      { l: "Nướng cá cùng bà", need: { it: "ca" }, end: "canuong" },
      { l: "Nằm nghe bà kể chuyện", end: s => s.f.chuyen ? 'chuyenong' : 'ke' },
      { l: "Đi ngủ sớm", end: s => s.f.bay ? 'mo' : 'ngu' } ] },
    demsong: { t: 4, loc: "song", who: [], text: "Đêm. Đom đóm bay lập lòe trên những bụi cỏ ven sông, tiếng ếch gọi nhau ngoài đồng.", ch: [
      { l: "Thả đèn lồng xuống sông", need: { it: "den" }, end: "hoadang" },
      { l: "Ra bến chờ đò ông lão", need: { f: "ongla" }, end: "thuyen" },
      { l: "Đi theo con đom đóm sáng nhất", need: { st: "tomo", v: 3 }, end: "bimat" },
      { l: "Ngồi ngắm đom đóm", end: s => s.st.yen >= 4 ? 'nguquen' : 'domdom' } ] },
    songcong: { t: 2, loc: "songcong", who: ["ong"], text: "Khúc sông cong nước chảy lững lờ. Một ông lão đánh cá ngồi vá lưới cạnh con đò nhỏ.", ch: [
      { l: "Thả cần câu", need: { it: "can" }, give: "ca", res: "Phao chìm nghỉm. Bạn kéo lên một con cá rô to bằng bàn tay! Ông lão gật gù khen.", go: "hoanghon" },
      { l: "Mời ông lão miếng bánh gai", need: { it: "banh" }, take: "banh", flag: "ongla", eff: { than: 1 }, res: "Ông lão cảm ơn rối rít: “Tối nay ông chèo đò qua đây, cháu muốn đi thì ra bến nhé.”", go: "hoanghon" },
      { l: "Ném đá thia lia", eff: { yen: 1 }, res: "Hòn đá nảy năm lần trên mặt nước. Ông lão bảo: “Giỏi hơn ông hồi bé đấy.”", go: "hoanghon" } ] },
    luytre: { t: 2, loc: "luytre", who: [], text: "Lũy tre rì rào, nắng lọt qua thành từng đốm. Sâu bên trong có tiếng ai đó cười khúc khích.", ch: [
      { l: "Gọi lớn: “Ai đó?”", flag: "ti", eff: { than: 1 }, res: "Tí nhảy ra từ sau bụi tre: “Bị phát hiện rồi!” Hai đứa chơi trốn tìm tới mỏi chân, Tí rủ tối ra đình chơi.", go: "hoanghon" },
      { l: "Rẽ vào lối mòn nhỏ", flag: "mieu", eff: { tomo: 1 }, res: s => 'Lối mòn dẫn tới một ngôi miếu nhỏ phủ rêu, quanh miếu là bãi cỏ lấm tấm hoa dại.' + (s.f.dau ? ' Dấu chân ba ngón sáng nay cũng dừng ở đây!' : ''), go: "hoanghon" },
      { l: "Về trước khi trời tối", eff: { yen: 1 }, res: "Trên đường về bạn nhặt được chiếc lông cò trắng muốt.", go: "hoanghon" } ] },
    vuon: { t: 0, loc: "nha", who: [], cat: "tree", text: "Vườn nhà bà có cây ổi, chiếc võng và cái kho nhỏ. Trên cành ổi, một con mèo mướp con kêu meo meo, không dám xuống.", ch: [
      { l: "Trèo lên đỡ mèo xuống", give: "meo", eff: { than: 1 }, res: "Bạn trầy đầu gối một chút, nhưng mèo con đã nằm gọn trong lòng. Nó quyết định theo bạn cả ngày.", go: "trua" },
      { l: "Lục cái kho nhỏ", give: "can", eff: { tomo: 1 }, res: "Sau đống nong nia là chiếc cần câu tre của ông, dây vẫn còn tốt.", go: "trua" },
      { l: "Nằm võng nghe ve", eff: { yen: 2 }, res: "Gió lùa qua tán ổi, bạn thiu thiu ngủ. Lúc tỉnh dậy, mèo con đã tự trèo xuống từ bao giờ.", go: "trua" } ] },
    song: { t: 0, loc: "song", who: ["ti"], text: "Sương còn phủ mặt sông. Một cậu bé đội nón lá đang loay hoay với tấm lưới mắc vào cọc tre.", ch: [
      { l: "Xắn quần xuống giúp", flag: "ti", eff: { than: 1 }, res: "Cậu bé tên Tí. Gỡ được lưới, Tí cười toe: “Tối nay ra đình chơi với tớ nhé!”", go: "trua" },
      { l: "Ngồi ngắm sương tan", eff: { yen: 1 }, res: "Mặt trời lên, sương tan thành những sợi khói mỏng. Bạn thấy lòng nhẹ hẳn.", go: "trua" },
      { l: "Lần theo dấu chân lạ trên cát", flag: "dau", eff: { tomo: 1 }, res: "Dấu chân nhỏ xíu, ba ngón, dẫn vào lũy tre rồi mất hút. Bạn ghi nhớ chỗ đó.", go: "trua" } ] },
  },
  ends: {
    ruoc: { n: "Đêm rước đèn", loc: "dinh", t: 4, o: { kids: 1 }, hint: "Có đèn lồng khi tới hội làng", p: "Chiếc đèn lồng của bạn đung đưa giữa hàng trăm ánh đèn khác. Bạn đi vòng quanh làng, hát theo lũ trẻ những bài đồng dao chưa từng nghe. Đêm ấy cả làng như một dòng sông ánh sáng." },
    ban: { n: "Người bạn mới", loc: "dinh", t: 4, o: { who: ["ti"] }, hint: "Làm quen một cậu bé đội nón lá", p: "Tí kéo bạn vào đội lân, dúi cho chiếc trống con. Hai đứa đánh sai nhịp suốt, nhưng cười nhiều hơn bất cứ ai. Lúc chia tay, Tí hỏi: “Hè sau cậu lại về chứ?”" },
    lan: { n: "Tiếng trống lân", loc: "dinh", t: 4, o: { lion: 1 }, hint: "Ra sân đình xem hội", p: "Con lân vàng nhảy lên vai người cầm đầu, cả sân đình reo hò. Bạn nép sau cột đình, tim đập theo từng nhịp trống. Một đêm hội thật trọn vẹn." },
    thu: { n: "Lá thư của ông", loc: "nha", t: 4, o: { who: ["ba"] }, hint: "Tìm thứ ông giấu trên cây đa", p: "Bà đeo kính, đọc chậm từng dòng. Đọc xong bà gấp lá thư lại, im lặng rất lâu rồi mỉm cười: “Ông cháu vẫn vụng về như thế.” Đêm ấy bà kể về ông tới tận khuya." },
    canuong: { n: "Bữa cá nướng", loc: "nha", t: 4, o: { who: ["ba"], fire: 1 }, hint: "Mang cá về cho bà", p: "Bà nướng con cá rô trên bếp than hồng, rắc chút muối ớt. Hai bà cháu ngồi bên hiên vừa ăn vừa nghe ếch nhái. Món ngon nhất mùa hè." },
    ke: { n: "Chuyện bà kể", loc: "nha", t: 4, o: { who: ["ba"] }, hint: "Ở nhà với bà buổi tối", p: "Bà kể chuyện Thạch Sanh, rồi chuyện ngôi làng hồi bà còn con gái. Giọng bà đều đều như tiếng quạt nan. Bạn ngủ thiếp đi khi câu chuyện còn dang dở." },
    mo: { n: "Giấc mơ cánh diều", loc: "doi", t: 0, o: { kite: 1, nome: 1 }, hint: "Thả diều rồi đi ngủ sớm", p: "Bạn mơ mình cưỡi trên cánh diều cá chép, bay qua đồi, qua sông, qua mái đình. Sáng hôm sau, cánh diều vẫn còn mắc trên cây đa đầu đồi, đợi bạn quay lại." },
    ngu: { n: "Một giấc tới sáng", loc: "nha", t: 0, o: { nome: 1 }, hint: "Đi ngủ sớm", p: "Bạn đặt lưng xuống chiếu là ngủ say. Ngày hôm nay chẳng có gì đặc biệt, và có lẽ chính điều đó làm nó dễ chịu." },
    hoadang: { n: "Hoa đăng trôi sông", loc: "song", t: 4, o: { float: 1 }, hint: "Mang đèn lồng ra bờ sông", p: "Bạn thắp đèn rồi nhẹ tay đặt xuống nước. Ánh đèn nhỏ trôi xa dần theo dòng, mang theo một điều ước bạn không kể với ai." },
    thuyen: { n: "Chuyến đò đêm", loc: "song", t: 4, o: { boat: 1, nome: 1 }, hint: "Giúp đỡ ông lão đánh cá", p: "Ông lão chèo đò đưa bạn ra giữa sông. Trăng tròn vành vạnh, mặt nước sóng sánh ánh bạc. Ông kể ngày trẻ từng chở cả làng đi hội bằng chính con đò này." },
    bimat: { n: "Cánh đồng đom đóm", loc: "luytre", t: 4, o: { ff: 70, mieu: 1 }, hint: "Tò mò đủ nhiều trong một ngày", p: "Con đom đóm dẫn bạn xuyên qua lũy tre, tới bãi cỏ trước ngôi miếu cũ. Ở đó có hàng nghìn đom đóm, sáng như sao rơi xuống đất. Đây sẽ là bí mật của riêng bạn." },
    domdom: { n: "Đom đóm ven sông", loc: "song", t: 4, o: { ff: 26 }, hint: "Ra bờ sông buổi tối", p: s => 'Bạn ngồi bó gối trên bờ sông, đếm từng đốm sáng chớp tắt. Gió mát, trời đầy sao. Một buổi tối không cần gì thêm.' + (s && s.it.meo ? ' Mèo mướp cuộn tròn ngủ trên chân bạn.' : '') },
    meohoi: { n: "Mèo đi hội", loc: "dinh", t: 4, o: { lion: 1 }, hint: "Mang mèo con đi xem hội", p: "Mèo mướp nhảy phốc lên đầu con lân, ngồi chễm chệ như ông vua nhỏ. Cả sân đình cười ồ, đội lân đành múa tiếp với vị khách bất đắc dĩ." },
    chuyenong: { n: "Chuyện ông bà", loc: "nha", t: 4, o: { who: ["ba"] }, hint: "Hỏi bà về ông từ buổi trưa", p: "Bà kể ngày ông đi bộ ba cây số chỉ để tặng bà một cành hoa sen, rồi đỏ mặt không nói được câu nào. Bà cười khúc khích như cô gái mười tám." },
    nguquen: { n: "Ngủ quên bên sông", loc: "song", t: 4, o: { ff: 20, nome: 1 }, hint: "Sống thật chậm cả ngày", p: "Bạn ngủ quên trên bãi cỏ ven sông. Lúc tỉnh dậy đã thấy mình trên lưng bà, bà cầm đèn đi tìm cháu suốt nửa tiếng mà không mắng câu nào." },
  },
});
