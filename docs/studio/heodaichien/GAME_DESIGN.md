# Heo đại chiến: thiết kế

Trạng thái: **đã ra mắt 23/12/2026**, có trên trang chủ và bảng xếp hạng (điểm là số xu cao nhất một ván). Logo trang chủ là cảnh 3D lặp, dựng lại bằng `node tool/heodaichien-logo.js`.

## Ý tưởng
Đêm xuống, đàn heo đất trong nhà sống dậy để giữ tiền tiết kiệm trước băng chuột dây cót. Bối cảnh chung chung, không gắn với nước nào (chủ dự án đã chốt).

Bản thử đầu là búng heo theo lượt, chủ dự án thấy giống Đại bác vũ trụ và Phá gạch nên **bỏ hẳn kéo ngắm và bắn nảy**. Đừng đưa lối đó trở lại.

## Lối chơi "Gộp và Vỡ" (một ngón tay, thời gian thực)
1. **Kéo:** cả đàn heo nhỏ chạy theo ngón tay. Vòng sáng khép dần trong khoảng hai giây; chưa khép thì chưa gộp được, để người chơi không gộp và vỡ liên tục.
2. **Nhấc tay khi vòng sáng đã khép:** cả đàn gộp thành một con heo khổng lồ rồi dậm xuống. Đàn càng đông thì cú dậm càng rộng. Heo to đứng ít nhất gần một giây rồi mới vỡ được.
3. **Đứng yên:** heo to hút xu, gắn lại heo vỡ và nén lực. Dậm trúng lúc địch sắp ra đòn là đỡ đòn.
4. **Kéo lần nữa:** heo to vỡ tung về phía đó, mảnh bay ra làm đạn, đàn heo lại chạy.

Heo khổng lồ được ghép từ mảnh của đúng những con đang có trong đàn, đường gắn bằng keo vàng. Có 4, 8, 12 con cùng loại thì chiêu của loại đó lên bậc.

## Nội dung
- **8 loại heo:** Gốm, Cao Su, Sắt, Thủy Tinh có sẵn; Gỗ, Dạ Quang, Phao, Vàng mở bằng điều ước.
- **16 món quà**, sau mỗi đợt dậm lên một trong ba hộp để chọn.
- **12 nơi, mỗi ván bốc ngẫu nhiên 5 nơi khác nhau** (chủ dự án chốt). Sức quái theo chặng 1 đến 5, không theo nơi, nên nơi nào cũng có thể ra ở chặng nào. Nơi vừa chơi ván trước ít gặp lại; ván đầu tiên luôn mở ở Phòng đồ chơi; Mái nhà nếu có thì luôn là chặng cuối.
- Mỗi nơi có **một món đặc trưng, một loại chuột riêng và một boss riêng**. Boss của bảy nơi mới đều gục vì chính món đặc trưng ở đó:

| Nơi | Món chỉ có ở đó | Chuột riêng | Boss và cách hạ |
|---|---|---|---|
| Phòng đồ chơi | tàu hoả chạy ngang | Chuột Ná | Chuột Trùm: nhử đâm tường |
| Bàn bếp | mép bàn, bếp nóng | Chuột Lon | Lật Đật: dậm theo nhịp lắc |
| Phòng tắm | sàn trơn, bong bóng | Chuột Bóng Bay | Robot Hút Bụi: cho nuốt mảnh |
| Đĩa hát | sàn quay, nhịp nhạc | Chuột Trống | Két Sắt: đợi mở cửa |
| Mái nhà | gió, sét | (gộp ba loại) | Cái Búa: đánh lúc cắm xuống mái |
| Bàn bi-a | bi húc nhau, sáu lỗ | Chuột Cơ | Bi Số Tám: dậm cho lăn kẹt lỗ |
| Ngăn đá | băng mỏng dậm hai lần thì vỡ | Cánh Cụt | Người Tuyết: đứng lên băng thì thụt hố |
| Gác xép | bẫy chuột | Nhện Dây Cót | Hộp Hề: nhảy vào bẫy |
| Bánh sinh nhật | năm ngọn nến, tắt hết thì nổ pháo hoa | Chuột Bếp | Bánh Quy Gừng: đâm vào nến đang cháy |
| Bàn cờ | quân Xe quét cả hàng | Quân Mã | Vua Cờ: đứng trong hàng Xe quét |
| Phòng khách | chân mèo vồ | Cuộn Len | Quạt Điện: mèo vồ trúng thì đổ |
| Xưởng đồ chơi | băng chuyền, máy dập | Chuột Thợ | Xe Tăng Thiếc: đứng dưới máy dập |

- **Hết ván:** đập con heo, xu góp vào 12 điều ước, mỗi điều ước mở một món quà hoặc một loại heo. Ba heo con nặn từ mảnh vỡ theo sang ván sau. Thua thì giữ nửa số xu.
- **Chế độ:** Độ khó mức 1 đến 9 (chuột đông và dai dần, `HD.khoMuc`), thử thách mỗi ngày (cùng một ván cho mọi người trong ngày), hai người chung một máy.

## Số đo cân bằng (máy tự chơi, `node tool/heodaichien-check.js <ván> <kiểu> <mở hết quà> <mức>`)
| Kiểu chơi | Độ khó | Mở hết quà | Thắng | Giây mỗi ván |
|---|---|---|---|---|
| mò (kéo bừa) | 1 | không | 0% | – |
| khá | 1 | không | 100% | 337 |
| khá | 5 | có | 93% | 469 |
| khá | 9 | có | 60% | 620 |

Mỗi dòng 15 đến 21 ván. Máy phản xạ đều hơn người nên người chơi thật sẽ khó hơn các số này.

## Tệp
- `hd-luat.js` luật chung, `hd-noi.js` kho map: món đặc trưng, quái và boss của từng nơi (cả hai chạy được trong node), `hd-canhnoi.js` hình của các món đó; `hd-hinh.js` chất liệu, vết nứt, heo khổng lồ; `hd-canh.js` sân khấu và hiệu ứng; `hd-choi.js` điều khiển, giao diện, lưu; `hd-am.js` âm thanh, mỗi nơi một bài nhạc.
- Sinh tự động, đừng sửa tay:
  - `hd-mau.js` ← `tool/blender/hd_tac.py` rồi `tool/heodaichien-gon.mjs` để bớt tam giác
  - `phong/<nơi>-quai.js` ← `tool/blender/hd_tac2.py` rồi `tool/heodaichien-gon.mjs`: quái, boss và đồ của bảy nơi mới, chỉ tải khi vào nơi đó
  - `phong/*` còn lại ← `tool/blender/hd_san.py <phòng> <việc>` (việc `san`, `do`, `quanh`, `sang`, `duoi`) rồi `tool/blender/hd_goi.py`
  - `qua.webp` ← `tool/blender/hd_qua.py`

## Thêm một nơi mới
1. `hd-noi.js`: một dòng ở `HD.PHONG`, một mục ở `NOI` (món đặc trưng), quái ở `NAO`, boss ở `TRUM`. Đo bằng `tool/heodaichien-check.js`.
2. Cảnh nền: thêm hàm trong `tool/blender/hd_san2.py`; quái và boss: `tool/blender/hd_tac2.py`; đóng gói bằng `hd_goi.py` và `heodaichien-gon.mjs`.
3. `hd-canhnoi.js`: hình món đặc trưng ở `VE`, dáng boss ở `BOSS`. `hd-canh.js`: ánh sáng ở `DEN`. `hd-am.js`: bài nhạc ở `NHAC`. `hd-choi.js`: gợi ý ở `MEO_TRUM`.
