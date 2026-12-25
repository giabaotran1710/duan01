// Vườn an nhiên - sổ 66 loài (23 loài của vườn cũ, 37 loài cây hoa và 6 loài nấm ở các khu mới): tên, tên khoa học, họ, quê gốc, mô tả, điều thú vị và nhịp nở.
// nhip: 'luon' nở suốt | 'ngay' nở ban ngày, khép tối | 'trua' nở khi nắng lên (9-16 giờ) |
//       'dem' chỉ nở đêm | 'sang' nở sáng sớm, khép buổi chiều.
// mua: true nếu hoa khép khi mưa. gieo: số giây (ngoài đời chơi) từ hạt tới khi lớn hẳn; 0 = không gieo được.
// noi: 'dat' trồng trên đất | 'ao' trồng dưới ao | 'cay' cây gỗ (có sẵn, không gieo).
// khu: khu vực trên bản đồ nơi loài mọc sẵn. khong: loài không có hoa để hái.
export const LOAI = [
  { id: 'hong', ten: 'Hoa hồng', khoa: 'Rosa chinensis', ho: 'Hoa hồng (Rosaceae)', goc: 'Trung Quốc', nv: 3, mau: ['Đỏ nhung', 'Hồng phấn', 'Vàng'],
    mo: 'Bụi cây thân gỗ nhỏ, lá kép năm lá chét có răng cưa, hoa nhiều lớp cánh xoáy vào giữa.',
    meo: 'Thứ gọi là gai hồng thật ra là gai bì mọc từ lớp vỏ ngoài, bẻ nhẹ là rời ra, khác với gai thật mọc từ trong cành.',
    nhip: 'luon', gieo: 240, noi: 'dat', goi: 'Bồn hoa cạnh lối vào' },
  { id: 'huongduong', ten: 'Hướng dương', khoa: 'Helianthus annuus', ho: 'Cúc (Asteraceae)', goc: 'Bắc Mỹ', nv: 1,
    mo: 'Thân thẳng cao quá đầu người, lá hình tim nhám, đầu hoa to bằng chiếc đĩa.',
    meo: 'Cây non xoay đầu theo mặt trời từ đông sang tây rồi quay về hướng đông trong đêm. Mỗi "bông" là hàng nghìn hoa nhỏ xếp theo đường xoắn ốc.',
    nhip: 'luon', gieo: 260, noi: 'dat', goi: 'Hàng cây cao phía đông' },
  { id: 'tulip', ten: 'Tulip', khoa: 'Tulipa gesneriana', ho: 'Loa kèn (Liliaceae)', goc: 'Trung Á', nv: 3, mau: ['Đỏ', 'Vàng', 'Trắng viền hồng'],
    mo: 'Cây mọc từ củ, lá dày màu xanh phấn, mỗi cuống một hoa sáu cánh hình chén.',
    meo: 'Hoa tulip khép lại khi trời tối hoặc trở lạnh và mở ra khi ấm lên, nên một bông có thể đóng mở nhiều ngày liền.',
    nhip: 'ngay', mua: true, gieo: 180, noi: 'dat', goi: 'Bồn hoa đầu lối đi' },
  { id: 'cuchoami', ten: 'Cúc hoạ mi', khoa: 'Leucanthemum vulgare', ho: 'Cúc (Asteraceae)', goc: 'Châu Âu', nv: 1,
    mo: 'Khóm cây mảnh, mỗi cành một bông cánh trắng nhuỵ vàng, mọc thành thảm.',
    meo: 'Ở Hà Nội, cúc hoạ mi chỉ rộ chừng hai, ba tuần vào đầu mùa đông, nên được gọi là hoa của "mùa chớm lạnh".',
    nhip: 'luon', gieo: 160, noi: 'dat', goi: 'Bãi cỏ góc tây bắc' },
  { id: 'vantho', ten: 'Cúc vạn thọ', khoa: 'Tagetes erecta', ho: 'Cúc (Asteraceae)', goc: 'Mexico', nv: 2, mau: ['Cam', 'Vàng'],
    mo: 'Bụi thấp, lá xẻ lông chim có mùi hăng, hoa tròn xếp kín cánh như quả cầu.',
    meo: 'Rễ vạn thọ tiết ra chất làm giảm tuyến trùng hại rễ, nên nhà vườn hay trồng xen nó giữa luống rau.',
    nhip: 'luon', gieo: 170, noi: 'dat', goi: 'Bồn nhỏ gần lối vào' },
  { id: 'oaihuong', ten: 'Oải hương', khoa: 'Lavandula angustifolia', ho: 'Hoa môi (Lamiaceae)', goc: 'Địa Trung Hải', nv: 1,
    mo: 'Khóm cây bụi lá hẹp màu xám bạc, bông hoa tím mọc thành bông dài trên cuống mảnh.',
    meo: 'Tinh dầu nằm trong những lông tuyến li ti trên đài hoa và lá, chạm nhẹ là mùi thơm toả ra. Ong rất mê loài này.',
    nhip: 'luon', gieo: 220, noi: 'dat', goi: 'Hàng tím phía tây' },
  { id: 'sen', ten: 'Sen hồng', khoa: 'Nelumbo nucifera', ho: 'Sen (Nelumbonaceae)', goc: 'Châu Á', nv: 1,
    mo: 'Cây thuỷ sinh, lá tròn như chiếc khiên vươn cao khỏi mặt nước, hoa to hồng phớt, giữa có gương sen.',
    meo: 'Mặt lá sen phủ sáp và gai siêu nhỏ nên nước vo tròn rồi lăn đi, cuốn theo bụi bẩn. Hoa sen còn tự giữ ấm được khoảng 30 đến 35 độ.',
    nhip: 'sang', gieo: 300, noi: 'ao', goi: 'Giữa ao' },
  { id: 'sung', ten: 'Hoa súng', khoa: 'Nymphaea', ho: 'Súng (Nymphaeaceae)', goc: 'Khắp vùng nhiệt đới', nv: 3, mau: ['Tím', 'Hồng', 'Trắng'],
    mo: 'Lá tròn có khía nổi sát mặt nước, hoa cánh nhọn xếp hình sao.',
    meo: 'Lá súng nổi có lỗ thở ở mặt trên, ngược với hầu hết các loài cây khác. Hoa nở ban ngày, khép lại khi chiều tối, kéo dài vài ngày.',
    nhip: 'ngay', mua: false, gieo: 220, noi: 'ao', goi: 'Mặt ao' },
  { id: 'camtucau', ten: 'Cẩm tú cầu', khoa: 'Hydrangea macrophylla', ho: 'Tú cầu (Hydrangeaceae)', goc: 'Nhật Bản', nv: 1,
    mo: 'Bụi lá to có răng cưa, hoa họp thành quả cầu lớn.',
    meo: 'Đất chua giúp cây hút được nhôm nên hoa ngả xanh lam, đất kiềm làm hoa ngả hồng. Phần có màu thật ra là lá đài, hoa thật nhỏ xíu ở giữa.',
    nhip: 'luon', gieo: 260, noi: 'dat', goi: 'Dưới bóng cây phong' },
  { id: 'bocongan', ten: 'Bồ công anh', khoa: 'Taraxacum officinale', ho: 'Cúc (Asteraceae)', goc: 'Âu Á', nv: 3,
    mo: 'Lá xẻ răng cưa mọc sát đất, hoa vàng rồi hoá thành quả cầu lông trắng.',
    meo: 'Chùm lông trên mỗi hạt tạo ra một xoáy khí nhỏ giữ hạt lơ lửng, nên gió có thể đưa hạt đi rất xa.',
    nhip: 'luon', gieo: 140, noi: 'dat', goi: 'Rải rác trên bãi cỏ' },
  { id: 'xauho', ten: 'Cây xấu hổ', khoa: 'Mimosa pudica', ho: 'Đậu (Fabaceae)', goc: 'Trung và Nam Mỹ', nv: 1,
    mo: 'Cây bò thấp, cành có gai nhỏ, lá kép lông chim li ti, hoa hình cầu bông hồng tím.',
    meo: 'Khi bị chạm, tế bào ở gốc lá chét mất nước rất nhanh nên lá cụp lại trong vài giây. Ban đêm lá cũng tự cụp như đang ngủ.',
    nhip: 'luon', gieo: 150, noi: 'dat', goi: 'Mép lối đi' },
  { id: 'lan', ten: 'Lan hồ điệp', khoa: 'Phalaenopsis', ho: 'Lan (Orchidaceae)', goc: 'Đông Nam Á', nv: 3, mau: ['Trắng', 'Tím hồng', 'Hồng phấn'],
    mo: 'Lá dày mọng, cành hoa cong dài với những bông như cánh bướm đang bay.',
    meo: 'Ngoài tự nhiên, lan hồ điệp bám trên thân cây chứ không mọc trong đất. Một cành hoa có thể giữ được hai, ba tháng.',
    nhip: 'luon', gieo: 300, noi: 'dat', goi: 'Chậu men lam bên ghế đá' },
  { id: 'daquy', ten: 'Dã quỳ', khoa: 'Tithonia diversifolia', ho: 'Cúc (Asteraceae)', goc: 'Mexico, Trung Mỹ', nv: 1,
    mo: 'Cây bụi cao, lá xẻ thuỳ, hoa vàng rực như những mặt trời nhỏ.',
    meo: 'Ở Tây Nguyên, dã quỳ nở vàng đồi núi vào tháng mười một, báo hiệu mùa khô bắt đầu.',
    nhip: 'luon', gieo: 240, noi: 'dat', goi: 'Góc vườn phía đông' },
  { id: 'muoigio', ten: 'Hoa mười giờ', khoa: 'Portulaca grandiflora', ho: 'Rau sam (Portulacaceae)', goc: 'Nam Mỹ', nv: 3, mau: ['Hồng sen', 'Cam', 'Vàng'],
    mo: 'Cây bò sát đất, lá mọng hình trụ, hoa cánh mỏng như lụa.',
    meo: 'Hoa chờ nắng lên tầm chín, mười giờ sáng mới nở và khép lại vào buổi chiều. Trời âm u hay mưa, hoa không chịu mở.',
    nhip: 'trua', mua: true, gieo: 130, noi: 'dat', goi: 'Mép lối đi lát đá' },
  { id: 'quynh', ten: 'Hoa quỳnh', khoa: 'Epiphyllum oxypetalum', ho: 'Xương rồng (Cactaceae)', goc: 'Mexico, Trung Mỹ', nv: 1,
    mo: 'Cành dẹt dài như lá, bông trắng muốt rất to, cuống cong như chiếc móc.',
    meo: 'Hoa quỳnh chỉ nở về đêm, thơm ngát rồi tàn trước khi trời sáng. Thứ trông như lá thật ra là thân cây dẹt lại.',
    nhip: 'dem', gieo: 320, noi: 'dat', goi: 'Chậu đất nung bên ghế đá' },
  { id: 'loaken', ten: 'Hoa loa kèn', khoa: 'Lilium longiflorum', ho: 'Loa kèn (Liliaceae)', goc: 'Quần đảo Ryukyu, Đài Loan', nv: 1,
    mo: 'Thân thẳng mọc kín lá hẹp, hoa trắng hình chiếc kèn dài.',
    meo: 'Ở Hà Nội, loa kèn chỉ xuất hiện trên những gánh hàng hoa vào tháng Tư, hết mùa là vắng hẳn.',
    nhip: 'luon', gieo: 220, noi: 'dat', goi: 'Bồn hoa phía nam ao' },
  { id: 'thuocduoc', ten: 'Thược dược', khoa: 'Dahlia pinnata', ho: 'Cúc (Asteraceae)', goc: 'Mexico', nv: 3, mau: ['Đỏ thắm', 'Cam đào', 'Tím'],
    mo: 'Cây thân thảo cao, rễ củ, hoa to nhiều lớp cánh xếp đều như được vẽ bằng compa.',
    meo: 'Thược dược là quốc hoa của Mexico. Người Aztec từng trồng nó để lấy củ ăn và làm thuốc.',
    nhip: 'luon', gieo: 230, noi: 'dat', goi: 'Bồn hoa gần rặng tre' },
  { id: 'duongxi', khong: 'Lá xanh mướt', ten: 'Dương xỉ', khoa: 'Nephrolepis exaltata', ho: 'Ráng (Nephrolepidaceae)', goc: 'Vùng nhiệt đới', nv: 1,
    mo: 'Khóm lá lông chim cong rủ, ưa bóng râm và đất ẩm.',
    meo: 'Dương xỉ không có hoa, sinh sản bằng bào tử dưới mặt lá. Lá non mọc lên cuộn tròn như đầu cây vĩ cầm rồi mới duỗi dần.',
    nhip: 'luon', gieo: 200, noi: 'dat', goi: 'Chỗ râm cạnh đá' },
  { id: 'colau', ten: 'Cỏ lau', khoa: 'Saccharum spontaneum', ho: 'Hoà thảo (Poaceae)', goc: 'Châu Á', nv: 1,
    mo: 'Khóm cỏ cao, lá dài cong, bông lau trắng bạc đung đưa theo gió.',
    meo: 'Cỏ lau là họ hàng hoang dã của cây mía. Bông lau nở trắng bờ sông vào mùa thu.',
    nhip: 'luon', gieo: 200, noi: 'dat', goi: 'Bờ ao' },
  { id: 'dao', ten: 'Cây đào', khoa: 'Prunus persica', ho: 'Hoa hồng (Rosaceae)', goc: 'Trung Quốc', nv: 1, cay: true,
    mo: 'Cây gỗ nhỏ vỏ sẫm, hoa năm cánh hồng phủ kín cành.',
    meo: 'Hoa đào miền Bắc thường nở trước khi cây ra lá non, nên cành đào ngày Tết hồng rực mà gần như trơ lá.',
    nhip: 'luon', gieo: 0, noi: 'cay', goi: 'Bên trái cổng vườn' },
  { id: 'mai', ten: 'Mai vàng', khoa: 'Ochna integerrima', ho: 'Mai (Ochnaceae)', goc: 'Đông Nam Á', nv: 1, cay: true,
    mo: 'Cây gỗ nhỏ, hoa năm cánh vàng tươi, nhuỵ đỏ cam.',
    meo: 'Người miền Nam tuốt lá mai vào khoảng rằm tháng Chạp để cây dồn sức ra hoa vừa đúng Tết.',
    nhip: 'luon', gieo: 0, noi: 'cay', goi: 'Bên phải cổng vườn' },
  { id: 'phong', ten: 'Phong lá đỏ', khoa: 'Acer palmatum', ho: 'Bồ hòn (Sapindaceae)', goc: 'Nhật Bản, Hàn Quốc', nv: 1, cay: true,
    mo: 'Cây thân mảnh, lá xẻ chân vịt bảy thuỳ, đỏ rực vào thu.',
    meo: 'Mùa thu cây ngừng tạo diệp lục, sắc tố đỏ anthocyanin được tạo thêm và lộ ra, khiến lá đỏ như lửa.',
    nhip: 'luon', gieo: 0, noi: 'cay', goi: 'Phía tây, che bóng ghế đá' },
  { id: 'tre', ten: 'Tre', khoa: 'Bambusa', ho: 'Hoà thảo (Poaceae)', goc: 'Châu Á', nv: 1, cay: true,
    mo: 'Bụi thân rỗng có đốt, cao vút, lá thuôn hẹp xào xạc trong gió.',
    meo: 'Tre là loài cỏ khổng lồ. Có loài tre lớn tới gần một mét chỉ trong một ngày.',
    nhip: 'luon', gieo: 0, noi: 'cay', goi: 'Góc đông nam' }
];

// ----- 37 loài ở các khu mới -----
const moi = (khu, id, ten, khoa, ho, goc, nhip, gieo, mo, meo, goi, them) => LOAI.push(Object.assign({ id, ten, khoa, ho, goc, nv: 1, nhip, gieo, noi: 'dat', mo, meo, goi, khu }, them));
const cayGo = (khu, id, ten, khoa, ho, goc, mo, meo, goi, them) => moi(khu, id, ten, khoa, ho, goc, 'luon', 0, mo, meo, goi, Object.assign({ cay: true, noi: 'cay' }, them));
LOAI.forEach((l) => { l.khu = 'vuon'; });
moi('dong', 'mynhan', 'Hoa mỹ nhân', 'Papaver rhoeas', 'Anh túc (Papaveraceae)', 'Âu Á, Bắc Phi', 'ngay', 170,
  'Cuống mảnh có lông, bốn cánh mỏng nhăn như giấy lụa ôm lấy nhuỵ đen.',
  'Hạt có thể nằm ngủ trong đất hàng chục năm, tới khi đất bị xới lên mới nảy mầm. Vì thế có năm cả cánh đồng bỗng đỏ rực.', 'Giữa đồng hoa phía đông', { nv: 3, mau: ['Đỏ', 'Hồng', 'Cam'], mua: true });
moi('dong', 'thanhcuc', 'Thanh cúc', 'Centaurea cyanus', 'Cúc (Asteraceae)', 'Châu Âu', 'luon', 160,
  'Thân mảnh phủ lông xám, hoa xanh lam với những chiếc kèn nhỏ xoè quanh viền.',
  'Màu xanh này đến từ chính loại sắc tố làm hoa hồng đỏ, chỉ khác là nó đã kết với ion kim loại trong tế bào cánh hoa.', 'Đồng hoa dại, chỗ cỏ thưa');
moi('dong', 'saonhay', 'Cúc sao nhái', 'Cosmos bipinnatus', 'Cúc (Asteraceae)', 'Mexico', 'luon', 190,
  'Lá xẻ mảnh như sợi chỉ, hoa tám cánh rộng rung theo từng cơn gió nhẹ.',
  'Tám "cánh" ngoài là tám bông hoa không tạo hạt, chỉ để gọi côn trùng. Hạt sinh ra từ cụm hoa vàng li ti ở giữa.', 'Đồng hoa dại, hai bên lối sỏi', { nv: 3, mau: ['Hồng', 'Trắng', 'Đỏ tía'] });
moi('dong', 'cuctim', 'Cúc nón tím', 'Echinacea purpurea', 'Cúc (Asteraceae)', 'Bắc Mỹ', 'luon', 230,
  'Cánh tím hồng rủ xuống quanh một chiếc nón nhuỵ gồ cao màu cam sẫm.',
  'Tên Echinacea lấy từ chữ Hy Lạp chỉ con nhím, vì nón nhuỵ đầy gai cứng. Chim sẻ rất thích đậu lên mổ hạt.', 'Rìa đồng hoa dại');
moi('dong', 'lupin', 'Lupin', 'Lupinus polyphyllus', 'Đậu (Fabaceae)', 'Tây Bắc Mỹ', 'luon', 240,
  'Lá xoè như bàn tay nhiều ngón, bông dựng đứng kết từ hàng chục hoa nhỏ.',
  'Trong rễ có vi khuẩn biến đạm của không khí thành phân bón, nên lupin mọc được trên đất cằn và làm đất tốt dần lên.', 'Sườn thoai thoải của đồng hoa', { nv: 3, mau: ['Tím lam', 'Hồng', 'Vàng kem'] });
moi('dong', 'susan', 'Cúc mắt đen', 'Rudbeckia hirta', 'Cúc (Asteraceae)', 'Bắc Mỹ', 'luon', 190,
  'Cánh vàng sẫm toả quanh con mắt nâu đen, lá và thân đều nhám.',
  'Mắt ong nhìn được tia cực tím nên thấy gốc cánh sẫm hẳn lại, thành một hồng tâm chỉ đúng chỗ có mật.', 'Đồng hoa dại, gần gốc sồi');
moi('dong', 'cohong', 'Cỏ hồng', 'Muhlenbergia capillaris', 'Hoà thảo (Poaceae)', 'Bắc Mỹ', 'luon', 210,
  'Khóm cỏ mảnh, trên ngọn là màn sương hồng kết từ vô số bông cỏ li ti.',
  'Mỗi bông cỏ chỉ dài vài milimét, đứng riêng gần như không thấy. Hàng nghìn bông ngược nắng mới thành màn sương hồng.', 'Đồng hoa dại, chỗ nhiều gió');
moi('doi', 'phiyen', 'Phi yến', 'Delphinium elatum', 'Mao lương (Ranunculaceae)', 'Âu Á', 'luon', 260,
  'Bông cao quá thắt lưng, hoa xanh lam xếp dày quanh trục.',
  'Tên Delphinium lấy từ chữ cá heo trong tiếng Hy Lạp, vì nụ hoa có chiếc cựa cong giống con cá heo đang nhảy.', 'Sườn đồi tím', { nv: 2, mau: ['Xanh lam', 'Tím nhạt'] });
moi('doi', 'dalanhuong', 'Dạ lan hương', 'Hyacinthus orientalis', 'Măng tây (Asparagaceae)', 'Đông Địa Trung Hải', 'luon', 180,
  'Mọc từ củ, một bông ngắn mập kết kín những ngôi sao sáu cánh, thơm đậm.',
  'Đầu thế kỷ 18, người Hà Lan tranh nhau mua củ dạ lan hương tới mức giá tăng vọt, giống cơn sốt tulip một trăm năm trước đó.', 'Chân đồi tím và ven lối anh đào', { nv: 3, mau: ['Xanh tím', 'Hồng', 'Trắng'] });
moi('doi', 'luuly', 'Lưu ly', 'Myosotis sylvatica', 'Vòi voi (Boraginaceae)', 'Châu Âu', 'luon', 150,
  'Khóm thấp, hoa xanh da trời bé bằng đầu đũa với một vòng vàng ở giữa.',
  'Vòng vàng nhạt dần thành trắng khi hoa già đi. Ong học được dấu hiệu này và bỏ qua những bông đã hết mật.', 'Bãi cỏ trên đồi tím');
moi('doi', 'nghetay', 'Nghệ tây', 'Crocus sativus', 'Diên vĩ (Iridaceae)', 'Hy Lạp', 'ngay', 200,
  'Hoa tím hình chén mọc sát đất, ba đầu nhuỵ đỏ cam thò ra ngoài.',
  'Ba sợi nhuỵ đỏ phơi khô chính là gia vị saffron. Phải hái chừng một trăm năm mươi bông mới được một gam.', 'Sát mặt cỏ trên đồi tím', { mua: true });
moi('ho', 'dienvi', 'Diên vĩ', 'Iris sibirica', 'Diên vĩ (Iridaceae)', 'Âu Á', 'luon', 230,
  'Lá như lưỡi gươm, ba cánh ngoài rủ xuống và ba cánh trong dựng lên.',
  'Iris trong tiếng Hy Lạp nghĩa là cầu vồng. Vệt vàng trên cánh rủ là đường băng dẫn ong vào tận chỗ có mật.', 'Bờ hồ liễu', { nv: 3, mau: ['Tím lam', 'Vàng', 'Trắng'] });
moi('ho', 'conen', 'Cỏ nến', 'Typha latifolia', 'Hương bồ (Typhaceae)', 'Bắc bán cầu', 'luon', 220,
  'Lá dài vút lên từ nước nông, bông nâu mượt như cây nến cắm trên cọng.',
  'Một bông nâu nén chặt hơn trăm nghìn hạt có lông. Khi khô, chỉ cần bóp nhẹ là nó bung ra thành cả đám bông bay.', 'Mép nước hồ liễu', { noi: 'ao' });
moi('ho', 'hoarum', 'Hoa rum', 'Zantedeschia aethiopica', 'Ráy (Araceae)', 'Nam Phi', 'luon', 250,
  'Lá hình mũi tên bóng dày, hoa trắng cuộn như chiếc phễu quanh trục vàng.',
  'Phần trắng thật ra là một chiếc lá. Hoa thật nhỏ xíu, xếp kín trên chiếc trục vàng ở giữa.', 'Chỗ đất ẩm ven hồ');
moi('ho', 'lucbinh', 'Lục bình', 'Pontederia crassipes', 'Lục bình (Pontederiaceae)', 'Nam Mỹ', 'ngay', 160,
  'Cây nổi trên nước nhờ cuống lá phồng, hoa tím nhạt có đốm vàng như mắt công.',
  'Cuống lá xốp đầy khí nên nổi như phao. Gặp nước ấm, một đám lục bình có thể phủ rộng gấp đôi chỉ sau khoảng hai tuần.', 'Trôi trên mặt hồ', { noi: 'ao' });
moi('rung', 'chuongxanh', 'Chuông xanh', 'Hyacinthoides non-scripta', 'Măng tây (Asparagaceae)', 'Tây Âu', 'luon', 260,
  'Cuống cong về một phía, đeo những chiếc chuông tím lam có mép uốn ngược.',
  'Loài này lan ra rất chậm, nên một thảm chuông xanh dày thường là dấu hiệu khu rừng ấy đã có từ rất lâu đời.', 'Dưới tán bạch dương');
moi('rung', 'maodia', 'Mao địa hoàng', 'Digitalis purpurea', 'Mã đề (Plantaginaceae)', 'Châu Âu', 'luon', 280,
  'Bông cao ngang vai, những chiếc ống hoa rủ về một phía như găng tay nhỏ.',
  'Cả cây đều độc, vậy mà chính chất độc ấy đã mở đường cho các thuốc trợ tim. Ngoài đời chỉ nên ngắm, đừng nếm.', 'Khoảng trống giữa rừng', { nv: 3, mau: ['Tím hồng', 'Trắng', 'Cam đào'] });
moi('rung', 'linhlan', 'Linh lan', 'Convallaria majalis', 'Măng tây (Asparagaceae)', 'Bắc bán cầu', 'luon', 240,
  'Hai lá rộng ôm một cuống cong treo hàng chuông trắng nhỏ, hương rất trong.',
  'Ở Pháp, người ta tặng nhau linh lan vào ngày 1 tháng 5 để chúc may mắn. Cây có độc nên chỉ để ngắm và ngửi.', 'Chỗ râm nhất trong rừng');
moi('thu', 'maudon', 'Mẫu đơn', 'Paeonia suffruticosa', 'Mẫu đơn (Paeoniaceae)', 'Trung Quốc', 'luon', 300,
  'Bụi thân gỗ thấp, hoa to nhiều lớp cánh xếp nếp như lụa.',
  'Mẫu đơn lớn chậm nhưng sống rất lâu, có bụi được chăm tốt vẫn ra hoa sau hơn một trăm năm.', 'Vườn lá vàng phía tây nam', { nv: 3, mau: ['Hồng', 'Trắng', 'Đỏ thắm'] });
moi('thu', 'doquyen', 'Đỗ quyên', 'Rhododendron simsii', 'Thạch nam (Ericaceae)', 'Đông Á', 'luon', 280,
  'Bụi tròn lá nhỏ dày, hoa hình phễu nở thành cụm ở đầu cành.',
  'Mật của vài loài đỗ quyên có độc. Sử cũ còn chép chuyện cả đạo quân say lử vì ăn mật ong lấy từ hoa này.', 'Vườn lá vàng và ven lối anh đào', { nv: 3, mau: ['Hồng', 'Đỏ cam', 'Trắng'] });
moi('thu', 'pangxe', 'Păng xê', 'Viola × wittrockiana', 'Hoa tím (Violaceae)', 'Lai tạo ở châu Âu', 'luon', 140,
  'Cây thấp, hoa năm cánh có vệt sẫm ở giữa như một gương mặt nhỏ.',
  'Tên gọi lấy từ chữ pensée trong tiếng Pháp, nghĩa là ý nghĩ, vì bông hoa trông như ai đó đang cúi đầu suy tư.', 'Mép lối sỏi, nhìn xuống thật thấp', { nv: 3, mau: ['Vàng', 'Tím', 'Đỏ'] });
moi('anhdao', 'thuytien', 'Thuỷ tiên', 'Narcissus pseudonarcissus', 'Loa kèn đỏ (Amaryllidaceae)', 'Tây Âu', 'luon', 180,
  'Sáu cánh toả quanh một chiếc kèn cam, cả bông nghiêng đầu nhìn sang bên.',
  'Từ củ thuỷ tiên người ta chiết được galantamine, một hoạt chất dùng trong thuốc cho người bệnh Alzheimer.', 'Dọc lối anh đào', { nv: 2, mau: ['Vàng', 'Trắng'] });
moi('da', 'kimho', 'Xương rồng kim hổ', 'Kroenleinia grusonii', 'Xương rồng (Cactaceae)', 'Mexico', 'trua', 320,
  'Khối cầu nhiều múi viền gai vàng, trên đỉnh có vòng hoa vàng nhỏ.',
  'Được trồng khắp thế giới nhưng ngoài tự nhiên lại nguy cấp, vì phần lớn nơi nó sống đã chìm dưới một hồ thuỷ điện.', 'Vườn đá phía đông nam');
moi('da', 'taitho', 'Xương rồng tai thỏ', 'Opuntia microdasys', 'Xương rồng (Cactaceae)', 'Mexico', 'ngay', 260,
  'Những đĩa thân dẹt chồng lên nhau, chấm trắng li ti, hoa vàng ở mép đĩa.',
  'Mỗi chấm trắng là một túm hàng trăm gai lông rất dễ rụng. Chạm nhẹ là dính đầy tay, khó gỡ hơn gai dài nhiều.', 'Vườn đá, cạnh tảng đá lớn');
moi('da', 'senda', 'Sen đá', 'Echeveria elegans', 'Thuốc bỏng (Crassulaceae)', 'Mexico', 'luon', 200,
  'Lá mọng xếp xoắn thành bông, phủ lớp phấn mỏng, ngọn lá ửng hồng.',
  'Chỉ một chiếc lá rụng xuống đất khô cũng có thể mọc rễ thành cây mới. Lớp phấn trên lá giúp cây đỡ cháy nắng.', 'Khe đá trong vườn đá', { nv: 3, mau: ['Xanh phấn', 'Xanh viền đỏ', 'Tím khói'] });
moi('da', 'nhadam', 'Nha đam', 'Aloe vera', 'Lan nhật quang (Asphodelaceae)', 'Bán đảo Ả Rập', 'luon', 220,
  'Lá mọng dài có răng cưa hai mép, bông hoa ống màu cam vươn cao.',
  'Nha đam chỉ mở lỗ khí vào ban đêm để đỡ mất nước, ban ngày đóng kín rồi dùng phần khí đã cất sẵn để quang hợp.', 'Vườn đá, chỗ nhiều nắng');
moi('da', 'thua', 'Thùa', 'Agave americana', 'Măng tây (Asparagaceae)', 'Mexico, nam Hoa Kỳ', 'luon', 340,
  'Bụi lá khổng lồ xanh xám, mép có gai, chóp là một chiếc kim cứng sẫm màu.',
  'Thùa sống hàng chục năm mới ra hoa đúng một lần, cột hoa cao tới tám mét, rồi cả cây khô dần và để lại cây con quanh gốc.', 'Vườn đá', { nv: 2, mau: ['Xanh xám', 'Viền vàng'], khong: 'Chưa tới kỳ ra hoa' });
moi('da', 'thiendieu', 'Thiên điểu', 'Strelitzia reginae', 'Thiên điểu (Strelitziaceae)', 'Nam Phi', 'luon', 300,
  'Lá như mái chèo, hoa cam và xanh lam vươn ra khỏi chiếc mỏ dài.',
  'Khi chim đậu lên mũi tên xanh để hút mật, sức nặng làm nó tách ra và phấn hoa dính ngay vào chân chim.', 'Rìa vườn đá');
cayGo('anhdao', 'anhdao', 'Anh đào', 'Prunus serrulata', 'Hoa hồng (Rosaceae)', 'Đông Á',
  'Tán xoè rộng, hoa kép hồng phấn nở kín cành trước khi lá kịp lớn.',
  'Vỏ cây anh đào có những vạch ngang rất dễ nhận. Đó là lỗ thở, nơi thân cây trao đổi khí với bên ngoài.', 'Hai bên lối sỏi phía nam cổng vườn');
cayGo('thu', 'bachqua', 'Bạch quả', 'Ginkgo biloba', 'Bạch quả (Ginkgoaceae)', 'Trung Quốc',
  'Thân thẳng, lá hình chiếc quạt nhỏ, vào thu vàng óng cả cây.',
  'Họ hàng của bạch quả đã có mặt từ thời khủng long, và nay chỉ còn đúng một loài này sống sót.', 'Vườn lá vàng phía tây nam');
cayGo('rung', 'bachduong', 'Bạch dương', 'Betula pendula', 'Cáng lò (Betulaceae)', 'Châu Âu',
  'Thân trắng có vệt đen, cành mảnh rủ, lá nhỏ lấp lánh khi có gió.',
  'Vỏ trắng nhờ một chất tên là betulin. Màu trắng hắt bớt nắng mùa đông, giữ cho thân cây không bị nứt vì nóng lạnh đột ngột.', 'Khu rừng phía tây');
cayGo('rung', 'thong', 'Thông', 'Pinus sylvestris', 'Thông (Pinaceae)', 'Âu Á',
  'Cây lá kim cao thẳng, vỏ phần trên ngả màu cam, thơm mùi nhựa.',
  'Quả thông khô thì mở vảy, gặp trời ẩm lại khép vào. Treo một quả ngoài hiên là có chiếc máy báo mưa đơn giản.', 'Rìa phía tây của khu rừng');
cayGo('dong', 'soi', 'Sồi', 'Quercus robur', 'Dẻ (Fagaceae)', 'Châu Âu',
  'Thân to, tán tròn rộng, lá có thuỳ lượn sóng.',
  'Hơn hai nghìn loài chim, côn trùng, nấm và rêu có thể sống nhờ vào những cây sồi già.', 'Đứng một mình giữa đồng hoa dại');
cayGo('ho', 'lieu', 'Liễu rủ', 'Salix babylonica', 'Liễu (Salicaceae)', 'Trung Quốc',
  'Cành dài mềm buông thành rèm, ngọn lá chạm mặt nước.',
  'Một cành liễu cắm xuống đất ẩm là bén rễ rất nhanh, nên người ta hay trồng liễu để giữ bờ sông khỏi lở.', 'Quanh hồ phía tây bắc');
cayGo('doi', 'phuongtim', 'Phượng tím', 'Jacaranda mimosifolia', 'Núc nác (Bignoniaceae)', 'Nam Mỹ',
  'Tán thưa rộng, hoa hình chuông tím lam phủ kín cành.',
  'Thành phố Pretoria của Nam Phi được gọi là thành phố phượng tím, vì hàng chục nghìn cây nở cùng lúc dọc các con phố.', 'Đồi phía đông bắc');
cayGo('doi', 'tudang', 'Tử đằng', 'Wisteria sinensis', 'Đậu (Fabaceae)', 'Trung Quốc',
  'Dây leo thân gỗ phủ kín giàn, chùm hoa tím dài rủ xuống như mưa.',
  'Tử đằng Trung Quốc quấn ngược chiều kim đồng hồ, còn tử đằng Nhật Bản quấn theo chiều kim đồng hồ. Nhìn thân là phân biệt được.', 'Giàn gỗ trên lối từ đồi sang hồ');
cayGo('da', 'co', 'Cọ quạt', 'Trachycarpus fortunei', 'Cau (Arecaceae)', 'Đông Á',
  'Thân bọc xơ nâu, lá xoè tròn như chiếc quạt xẻ nhiều nan.',
  'Đây là một trong những loài cọ chịu lạnh giỏi nhất, lá vẫn xanh khi phủ tuyết.', 'Vườn đá phía đông nam');
// ----- nấm: cùng khu Rừng nấm, vài loài còn gặp ở rừng thông già, rừng bạch dương và vườn lá vàng -----
const nam = (id, ten, khoa, ho, goc, gieo, mo, meo, goi) => moi('nam', id, ten, khoa, ho, goc, 'luon', gieo, mo, meo, goi, { nam: true });
nam('namtan', 'Nấm tán đỏ', 'Amanita muscaria', 'Nấm tán (Amanitaceae)', 'Bắc bán cầu', 200,
  'Mũ đỏ tươi rắc những mảnh trắng, cuống trắng có vòng váy rủ và gốc phình.',
  'Đốm trắng là mảnh của lớp màng bọc cây nấm lúc non, mưa lớn có thể rửa trôi hết. Loài này có độc, chỉ nên ngắm.', 'Dưới gốc thông và bạch dương');
nam('namthong', 'Nấm thông', 'Boletus edulis', 'Nấm thông (Boletaceae)', 'Bắc bán cầu', 230,
  'Mũ nâu bóng như vỏ bánh mì, cuống mập phình ở gốc.',
  'Lật mũ lên sẽ thấy lớp ống nhỏ như bọt biển thay cho phiến nấm. Nấm này sống nhờ rễ cây rừng nên rất khó trồng.', 'Cạnh thân cây đổ trong rừng thông');
nam('nammonga', 'Nấm mồng gà', 'Cantharellus cibarius', 'Nấm mồng gà (Cantharellaceae)', 'Châu Âu', 210,
  'Hình chiếc phễu vàng cam, mép lượn sóng như mồng gà, thoảng mùi mơ.',
  'Mặt dưới không có phiến thật, chỉ là những nếp gấp chạy dài xuống tận cuống.', 'Đám rêu cạnh củi mục và vườn lá vàng');
nam('nammuc', 'Nấm mực lông', 'Coprinus comatus', 'Nấm mỡ (Agaricaceae)', 'Bắc bán cầu', 160,
  'Mũ trắng cao như quả trứng, phủ vảy xù, mép dưới ngả đen.',
  'Khi già, mũ nấm tự chảy thành thứ nước đen như mực trong khoảng một ngày. Trước đây có người dùng nó để viết.', 'Ven lối trong Rừng nấm');
nam('namtim', 'Nấm chân tím', 'Lepista nuda', 'Nấm chân tím (Tricholomataceae)', 'Châu Âu, Bắc Mỹ', 190,
  'Cả mũ, phiến và cuống đều ửng tím khi còn non, già thì ngả nâu.',
  'Nấm này sống bằng lá mục. Nấm không phải thực vật: chúng không quang hợp và có họ gần với động vật hơn với cây.', 'Lớp lá khô trong Rừng nấm và vườn lá vàng');
nam('namda', 'Nấm dạ quang', 'Mycena chlorophos', 'Nấm mũ chuông (Mycenaceae)', 'Đông Á, Đông Nam Á, Úc', 240,
  'Cụm nấm nhỏ mũ nhầy trong mờ mọc trên gỗ mục, đêm xuống toả ánh xanh lục.',
  'Ánh sáng sinh ra từ phản ứng hoá học trong thân nấm và gần như không toả nhiệt.', 'Củi mục trong Rừng nấm, dễ thấy nhất về đêm');
export const LOAI_ID = Object.fromEntries(LOAI.map((l, i) => [l.id, Object.assign(l, { i })]));

// Độ mở mong muốn theo giờ (0..24) và mưa (0..1).
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function doMo(l, gio, mua) {
  let o = 1;
  switch (l.nhip) {
    case 'ngay': o = sm(6.2, 7.6, gio) * (1 - sm(17.5, 19, gio)); break;
    case 'trua': o = sm(9, 10.2, gio) * (1 - sm(15, 16.5, gio)); break;
    case 'sang': o = sm(4.8, 6.4, gio) * (1 - sm(13.5, 15.5, gio)); break;
    case 'dem': o = gio >= 12 ? sm(20.3, 21.8, gio) : 1 - sm(2.6, 4.2, gio); break;
  }
  if (l.mua) o *= 1 - sm(0.25, 0.7, mua);
  return o;
}
export function nhipChu(l, gio, mua) {
  const o = doMo(l, gio, mua);
  if (l.cay) return ['bachduong', 'thong', 'soi', 'lieu', 'co', 'tre'].includes(l.id) ? 'Đang xanh tốt' : ['phong', 'bachqua'].includes(l.id) ? 'Đang mùa lá đổi màu' : 'Đang vào mùa hoa';
  if (l.nam) return l.id !== 'namda' ? 'Đang bung tán' : gio > 19 || gio < 5 ? 'Đang phát sáng' : 'Chờ đêm xuống để phát sáng';
  if (o > 0.85) return 'Đang nở';
  if (o < 0.1) {
    if (l.mua && mua > 0.5) return 'Khép cánh tránh mưa';
    return { ngay: 'Khép cánh, chờ trời sáng', trua: 'Khép cánh, chờ nắng lên', sang: 'Đã khép, sáng mai nở lại', dem: 'Nụ khép, chờ đêm xuống' }[l.nhip] || 'Đang khép';
  }
  return o > doMo(l, gio - 0.25, mua) ? 'Đang hé nở' : 'Đang khép dần';
}
