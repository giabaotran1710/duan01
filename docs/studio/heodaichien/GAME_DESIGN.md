# Heo đại chiến: thiết kế

Trạng thái: **bản thử một sân** (bước 1 và 2). Trang chủ vẫn để "Sắp ra mắt", chưa ghi bảng xếp hạng (`HD.RA_MAT = false` trong `hd-choi.js`).

## Ý tưởng
Đêm xuống, bốn chú heo đất trong phòng đồ chơi sống dậy để giữ tiền tiết kiệm trước băng chuột dây cót. Xu trong bụng vừa là sức mạnh vừa là thứ để mất. Bối cảnh chung chung, không gắn với nước nào (chủ dự án đã chốt).

## Luật
- Theo lượt, một ngón tay: kéo lùi rồi buông để búng heo. Bốn heo thay phiên nhau.
- Chuột lên dây cót: số trên đầu là số lượt trước khi ra đòn, đòn sắp tới được vẽ trước trên sàn.
- Chìa khoá sau lưng chuột: húc trúng thì đau gấp 2,4 lần và chuột mất lượt. Đây là chỗ cần ngắm nảy tường.
- Heo đang lăn chạm bạn thì bạn tung chiêu: Gốm dậm sàn, Cao Su nảy tiếp, Sắt nện thẳng, Thủy Tinh bắn tia. Càng nhiều bạn trong một cú càng mạnh.
- Chuột vỡ văng xu. Heo ăn xu thì nặng hơn, húc đau hơn, nhưng lăn ngắn hơn. Heo vỡ thì xu văng lại ra sàn.
- Ba đợt chuột rồi tới Chuột Trùm. Thắng thì chọn một heo để đập, xu của nó góp cho điều ước.

## Số đo cân bằng (máy tự chơi, `node tool/heodaichien-check.js <ván> <kiểu>`)
| Kiểu chơi | Thắng | Số cú |
|---|---|---|
| 4 búng mò | 57% | 49,7 |
| 0 nhắm thẳng | 95% | 32,5 |
| 1 biết nảy | 95% | 33,1 |
| 2 tính kỹ | 100% | 21,9 |

Ván này hơi dễ; độ khó sẽ chỉnh ở bước 4 khi đủ sân và trùm.

## Còn lại
Bước 3: 4 chất liệu heo nữa, 4 sân (bàn bếp, phòng tắm ướt, đĩa hát quay, mái nhà), 4 trùm (Lật Đật, Robot Hút Bụi, Két Sắt, Cái Búa), 12 điều ước, heo con từ mảnh vỡ, thử thách mỗi ngày, hai người chung máy, logo trang chủ mới. Bước 4: cân bằng, đo trên máy yếu. Bước 5: ra mắt khi chủ dự án đồng ý.

## Tệp
- `hd-luat.js` luật (chạy cả trong node), `hd-hinh.js` chất liệu, vết nứt, cắt mảnh; `hd-canh.js` sân khấu và hiệu ứng; `hd-choi.js` điều khiển, giao diện; `hd-am.js` âm thanh.
- Sinh tự động: `hd-mau.js` ← `tool/blender/hd_tac.py`; `hd-phong.js` và ảnh `.webp` ← `tool/blender/hd_san.py` (việc `sang`, `quanh`, `ngoai`, `san`, `do`) rồi `tool/blender/hd_goi.py`.
