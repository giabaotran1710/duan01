# Gà năng động - Đặc tả hoạt ảnh

Mọi số dưới đây lấy từ mã đang chạy. Con gà không có khung vẽ tay: mỗi khung hình được tính lại từ trạng thái, tốc độ và lò xo, nên chuyển từ dáng này sang dáng kia không bao giờ bị giật.

## 1. Con gà (`gnd-ga.js`)

| Dáng (`kieu`) | Chân | Thân và cánh | Mặt |
|---|---|---|---|
| đứng | hai chân chạm đất, thở .012 m | liếc theo ngón tay, 7 đến 11 giây gáy một lần; mỗi tiếng "ò ó o o" bật một chữ ra khỏi mỏ | thường |
| chạy | một vòng = 3 m; bàn chân chạm đất 36% vòng, sau đó thu gối và vươn | nhún .07 m, gật đầu theo từng bước | quyết |
| nhảy | co so le | nghiêng theo tốc độ đứng, cánh mở .55, bẹt khi lên và dãn khi rơi | quyết |
| vỗ cánh (thả trứng) | như nhảy | cánh đập trọn một nhịp trong .31 giây, mỏ há .55 | quyết |
| lượn | buông thõng, đung đưa | cánh mở hết, rung nhẹ 46 rad/giây | quyết |
| bổ nhào | co ngược ra sau | chúi 1,15 rad, cánh khép | quyết |
| trượt bụng | duỗi về trước | hông hạ từ .585 xuống .30 m, đuôi hất lên | quyết |
| trụi lông | như trên | thân trần, cánh cụt, một lông đuôi | sợ |
| cưỡi lợn | kẹp hai bên | nhún theo bước lợn | cười hoặc quyết |
| ngã | dang ra | lộn vòng 7,4 rad/giây | nhắm tịt |

Lò xo (cứng / hãm): nhún 420/24, nghiêng 190/20, đuôi 120/11, tích 160/9, cánh 260/22, cúi 240/22. Đuôi có 5 đến 9 lông, lông sau trễ hơn lông trước nên quất thành sóng.

## 2. Nhịp và cảm giác đòn (`gnd-hieu.js`, `gnd-chinh.js`)

- Khựng khung khi trúng đòn; phần thời gian bị khựng được trả lại dần (nhanh hơn 30%) để bước chân không lệch khỏi trống.
- Làm chậm: ngã xuống còn .30 rồi trả về trong .22 giây cuối.
- Chữ khắc (BỤP!, TUYỆT!, ĐÚNG NHỊP!): phóng tới 1,35 lần trong .16 giây, dao động tắt dần, thu nhỏ ở 16% cuối. Chữ mới đẩy chữ cũ đi, chữ trùng thì gộp điểm.
- Hạt là vật khắc thật: lông rơi lắc lư, mảnh chum nảy một lần trên đất, sao, vòng sóng.
- Combo từ 10 trở lên: ba dải lụa bay theo vết chạy.

## 3. Đại cát

Sóng vàng loang từ con gà ra cả tranh, nhanh dần. Nét mực thành nhũ vàng, nền thành sơn son. Hết 7 giây thì thu ngược về con gà.

## Cáo rượt (tranh 0)

Cáo chạy sát ngay sau đuôi gà, máy quay nhích gà sang phải để thấy cả hai. Trước khi vồ, cáo khom người lấy đà rồi mới lao; vồ hụt thì hãm, quay đầu và tụt lại.

## 4. Chuyển cảnh

| Lúc | Hoạt ảnh | Thời lượng |
|---|---|---|
| Mở game | in lần lượt từng lớp màu, cuối cùng là bản nét | bỏ qua được bằng một chạm |
| Bấm Chạy | lề giấy trượt khỏi bốn cạnh, tranh nở ra cả màn hình, máy quay chuyển sang góc chạy | 1,1 giây |
| Chạy lại | như trên, bản ngắn | .7 giây |
| Sang tranh | mép giấy rách quét qua, vẫn điều khiển được | theo quãng chạy |
| Ngã | màu rút về giấy và mực, chụp khoảnh khắc .17 giây sau cú ngã | 1,25 giây |
| Tờ tranh | trượt lên, khoá bấm .45 giây đầu để khỏi bấm nhầm | |

## 5. Bài học lúc chơi

Bài nào có `cham` thì thời gian chậm còn 4,5% đến khi người chơi làm đúng. Vật cản đã qua mà chưa làm thì bài tự tắt và nhắc lại lần sau, không bao giờ kẹt ở nhịp chậm.

## 6. Giảm chuyển động

Khi máy bật "giảm chuyển động": bỏ khựng khung, làm chậm, phóng máy quay và nét tốc độ; rung còn 15%, chớp còn 30%. Luật chơi và nhịp nhạc giữ nguyên.

## 7. Logo trang chủ

Sáu khung chạy dựng bằng chính con gà trong game (`logo.webp`), một vòng .54 giây, mặt trời quay một vòng 26 giây.

## 8. Giới hạn

Một khung tối đa 420 hạt, 11 chữ khắc. Máy yếu thì game tự hạ độ nét rồi tắt bóng đổ, không cắt hoạt ảnh.

Cách đo sức máy: mỗi lượt .8 giây, bỏ khung dài nhất, trung bình trên 21,5 mili giây là chậm. Giữa ván chỉ hạ nét; đầu ván sau, nếu đã chạy mượt trên 12 giây, thì thử nét hơn một nấc. Nấc nào hai lần không kham nổi thì thôi, sổ ghi có hạn ba ngày. Hạ hết nấc mà không nhanh hơn (máy khoá 30 khung một giây) thì trả lại nét cũ.

Màn chờ để yên 12 giây còn vẽ 30 khung một giây; tạm nghỉ và xem kết ván thì không vẽ.
