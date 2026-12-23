# Heo đại chiến: thiết kế

Trạng thái: **bản đầy đủ, chờ chủ dự án duyệt**. Trang chủ vẫn để "Sắp ra mắt", chưa ghi bảng xếp hạng (`HD.RA_MAT = false` trong `hd-choi.js`).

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
- **5 nơi:** phòng đồ chơi (tàu chạy ngang), bàn bếp (hất rơi khỏi mép, bếp nóng), phòng tắm (sàn trơn, bong bóng), đĩa hát (sàn quay, dậm đúng nhịp nhạc), mái nhà (gió, sét).
- **9 loại chuột, 5 trùm**, mỗi trùm một điểm yếu riêng: Chuột Trùm đâm tường thì choáng, Lật Đật dậm theo nhịp lắc thì ngã, Robot Hút Bụi nuốt mảnh thì nghẹn, Két Sắt chỉ đau khi mở cửa, Cái Búa chỉ đau khi cắm xuống mái.
- **Hết ván:** đập con heo, xu góp vào 12 điều ước, mỗi điều ước mở một món quà hoặc một loại heo. Ba heo con nặn từ mảnh vỡ theo sang ván sau. Thua thì giữ nửa số xu.
- **Chế độ:** Đêm 1 đến 9 (chuột đông và dai dần), thử thách mỗi ngày (cùng một ván cho mọi người trong ngày), hai người chung một máy.

## Số đo cân bằng (máy tự chơi, `node tool/heodaichien-check.js <ván> <kiểu> <mở hết quà> <đêm>`)
| Kiểu chơi | Đêm | Thắng | Giây mỗi ván |
|---|---|---|---|
| mò | 1 | 6% | – |
| khá | 1 | 90% | 297 |
| khá | 4 | 100% | 440 |
| khá | 9 | 30% | 272 |

Máy phản xạ đều hơn người nên người chơi thật sẽ khó hơn các số này.

## Tệp
- `hd-luat.js` luật (chạy cả trong node), `hd-hinh.js` chất liệu, vết nứt, heo khổng lồ; `hd-canh.js` sân khấu và hiệu ứng; `hd-choi.js` điều khiển, giao diện, lưu; `hd-am.js` âm thanh và 5 bài nhạc.
- Sinh tự động, đừng sửa tay:
  - `hd-mau.js` ← `tool/blender/hd_tac.py` rồi `tool/heodaichien-gon.mjs` để bớt tam giác
  - `phong/*` ← `tool/blender/hd_san.py <phòng> <việc>` (việc `san`, `do`, `quanh`, `sang`, `duoi`) rồi `tool/blender/hd_goi.py`
  - `qua.webp` ← `tool/blender/hd_qua.py`
