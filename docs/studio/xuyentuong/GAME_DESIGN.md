# Vật thể xuyên tường: thiết kế bản làm lại (12/2026)

## Vì sao làm lại
Bản cũ là chọn hình đúng trong khay rồi khoá góc khi hình đang quay. Tên game hay hơn trò chơi: "vật thể" chỉ là hình phẳng, và người chơi không phải nghĩ.

## Ý tưởng lõi
Chỉ có **một khối**. Nhìn từ trước là hình A, từ bên là hình B, từ trên là hình C. Người chơi xoay khối để cái bóng của nó lọt lỗ trên tường. Phép kiểm là hình học thật: chiếu mọi đỉnh của khối theo hướng bay, đỉnh nào ra ngoài lỗ thì va.

## Vòng chơi của một khối
1. Ba tường đầu, mỗi tường lộ một hình (thời gian rộng).
2. Vài tường ôn lại, nhanh hơn, có biến thể: lật gương (vòng ra sau), lỗ xoay nghiêng, tắt đèn giữa chừng.
3. **Ba tường cùng lúc** từ ba phía: một thế xoay phải lọt cả ba. Tính 3 tường.
4. Ba cái bóng cùng hiện trên giấy, khối vào bộ sưu tập.

## Gợi ý nằm trong vật thể
Mỗi mặt mang màu của nhát tạc sinh ra nó, tường cùng màu với hình cần tìm. Khi nhìn đúng hướng A thì mọi mặt do A tạc đều nằm dọc theo tia nhìn nên biến mất. Mẹo này được nói ra ở khối thứ hai.

## Tạc khối riêng
Ba hình hoặc ba chữ bất kỳ. Bộ ba nào không tự khớp thì `bu()` đắp thêm phần ít nhất để cả ba bóng đủ. Liên kết `?k=a.b.c` gửi khối cho người khác giải. Chế độ này không ghi bảng xếp hạng.

## Giữ nguyên
Mã game, khoá lưu `xuyentuong_v2`, bảng xếp hạng tính theo số tường cao nhất.

## Số đo khi làm
- Lệch cho phép quanh thế đúng: trung bình 5,8 độ. Nam châm hút từ 15 độ, giảm dần còn 8.
- Xoay bừa gần như không lọt (khoảng 1/60 thế ở vài hình, đa số 0).
- Máy giải liền 66 khối, 729 tường: không tường nào không qua được.
