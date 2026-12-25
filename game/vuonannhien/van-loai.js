// Vườn an nhiên - sổ 23 loài cây hoa: tên, tên khoa học, họ, quê gốc, mô tả, điều thú vị và nhịp nở.
// nhip: 'luon' nở suốt | 'ngay' nở ban ngày, khép tối | 'trua' nở khi nắng lên (9-16 giờ) |
//       'dem' chỉ nở đêm | 'sang' nở sáng sớm, khép buổi chiều.
// mua: true nếu hoa khép khi mưa. gieo: số giây (ngoài đời chơi) từ hạt tới khi lớn hẳn; 0 = không gieo được.
// noi: 'dat' trồng trên đất | 'ao' trồng dưới ao | 'cay' cây gỗ (có sẵn, không gieo).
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
  { id: 'duongxi', ten: 'Dương xỉ', khoa: 'Nephrolepis exaltata', ho: 'Ráng (Nephrolepidaceae)', goc: 'Vùng nhiệt đới', nv: 1,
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
  if (l.cay) return 'Đang vào mùa hoa';
  if (o > 0.85) return 'Đang nở';
  if (o < 0.1) {
    if (l.mua && mua > 0.5) return 'Khép cánh tránh mưa';
    return { ngay: 'Khép cánh, chờ trời sáng', trua: 'Khép cánh, chờ nắng lên', sang: 'Đã khép, sáng mai nở lại', dem: 'Nụ khép, chờ đêm xuống' }[l.nhip] || 'Đang khép';
  }
  return o > doMo(l, gio - 0.25, mua) ? 'Đang hé nở' : 'Đang khép dần';
}
