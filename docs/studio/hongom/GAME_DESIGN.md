# Hồn Gốm: thiết kế

**Một câu:** con rồng men lam trên chiếc bình gốm sống dậy, và chính đường bay của người chơi nặn ra dáng chiếc bình.

## Điều khiển
Một ngón: giữ để lặn, buông để nước đẩy rồng vọt lên. Đang ở trên không mà giữ là bổ nhào.

## Vòng chơi
1. Trong xưởng: chọn rồng, nhận đơn đặt bình, chạm để chui vào mặt bình.
2. Bay qua các đời men: hoa lam, hoa nâu, men ngọc, tam thái, men đen, rồi lặp lại khó hơn. Qua mỗi đời, một vệt lửa quét ngang đổi hết màu men.
3. Va chạm làm bình nứt. Ba vết là vỡ, bình vào lò. Lọ kim nhũ vá được một vết bằng vàng.
4. Ra lò: một chiếc bình 3D xoay được. Rồng tỉnh dậy bơi quanh bình, vết nứt cũ thành đường gắn vàng, kèm hai câu thơ. Lưu ảnh hoặc cất lên kệ.

## Kỹ năng
- **Liền nét:** giữ ngay trước khi chạm nước và cắm xuống dốc thì nét vẽ liền, lần sau vọt cao hơn, hệ số điểm tăng. Rơi bẹt thì đứt nét.
- **Kim nhũ** rải đúng theo đường bay của một người chơi mẫu (`HG.taoDuong`), nên đi theo vàng luôn là lối an toàn.
- **Hoả biến:** nhặt đủ kim nhũ thì hoá rồng lửa, phá mọi vật cản.
- **Trùm:** Ngư Tinh (cuối men ngọc, 3 vảy) và Thuồng luồng (cuối men đen, 4 vảy). Mỗi trùm đọc được trước bằng dấu báo; chờ nó nổi lưng rồi bổ nhào vào vảy vàng.

## Lý do chơi lại
- 12 dáng bình (`HG.DANG`), mỗi dáng ứng với một nếp bay (`NEP` trong `hg-binh.js`), kèm gợi ý trên kệ.
- 15 đơn đặt bình, mở dần 5 giống rồng, mỗi giống một lối bay.
- Không có hai chiếc bình giống nhau.

## Số đo (máy chơi thử, `tool/hongom-check.js` và máy tìm đường lúc làm game)
| Tay chơi | Thời gian một ván |
|---|---|
| Vụng | khoảng 35 giây, thường kịp thấy lần đổi men đầu tiên |
| Thường | khoảng 60 giây |
| Giỏi | trên 200 giây |

Máy theo luật né hạ được cả hai trùm trong hơn 9 phần 10 số trận khi bước vào với đủ ba mạng.

## Tệp
`hg-luat.js` (luật, chạy được trong node) · `hg-ve.js` (bộ dựng men) · `hg-hinh.js` (hoạ tiết) · `hg-rong.js` (rồng) · `hg-canh.js` (cảnh, trùm, hạt) · `hg-binh.js` (bình 3D, phân loại dáng) · `hg-am.js` (nhạc và tiếng, tổng hợp hoàn toàn) · `hg-choi.js` (vòng lặp, giao diện).
