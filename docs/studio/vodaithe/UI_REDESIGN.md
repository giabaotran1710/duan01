# Võ đài thẻ – làm lại giao diện (bản 3, 12/2026)

## Kế hoạch thiết kế
- Chủ đề: võ đài đêm dưới đèn lồng, tướng võ Việt cổ.
- Màu: nền mực xanh đen (`--bg #0c0f15`), mặt nổi `--surf`, một màu nhấn vàng (`--gold`) cho thứ đang chơi được; đỏ = đối thủ / Công, ngọc = mình / Máu.
- Chữ: Be Vietnam Pro 500/700/800 cho mọi chữ giao diện; Pattaya chỉ cho logo và băng rôn.
- Bố cục dọc: thanh trên (vòng + 4 giai đoạn) → thanh tướng đối thủ → bàn 5 làn → thanh tướng mình → dòng gợi ý + nút xong → tay bài.
- Nguyên tắc riêng:
  1. Hình minh hoạ là trung tâm của mỗi thẻ, chữ ít.
  2. Công luôn góc trái (đỏ, hình kiếm), Máu luôn góc phải (xanh, hình tim), cả trên sân lẫn trên tay.
  3. Tay bài luôn một hàng, không cuộn ngang: thiếu chỗ thì xếp chồng mép.

## Hình minh hoạ (`game/vodaithe/vodaithe-art.js`)
- 41 thẻ, 4 chân dung Chủ tướng, 3 nền làn; SVG 100x100 vẽ bằng mã, trả về data URI, nhớ lại sau lần tạo đầu.
- Nền theo loại: Lính = trời chiều, Mưu = sơn mài đêm, Tuyệt kỹ = hào quang màu tướng.
- Mỗi vật thể chỉ dùng cho một thẻ (đã thay hổ ở Gầm thét/Điệu hổ ly sơn và thuyền ở Nhấn chìm).
