# Gà năng động (bản làm lại 12/2026) - Thiết kế

Ý tưởng một câu: **chú gà trống trong tranh Đông Hồ nhảy ra khỏi tờ giấy điệp và chạy xuyên qua những bức tranh dân gian khác.**

## 1. Vì sao bản cũ nhạt
- Một động từ duy nhất (nhảy); trứng chỉ là số lần nhảy, không tác động gì tới thế giới.
- Vật cản thả ngẫu nhiên theo giây, không có nhịp, không có mẫu màn, không có cao trào.
- Màn dọc 390 px nhìn trước được dưới 1 giây; tốc độ cuối 1000 px/s thì không thể phản xạ.
- Cảnh chỉ đổi màu trời; 30 giây đầu và 5 phút sau trông như nhau.
- Chạm một cái là hết ván, không có gì để mở, không có lý do chơi lại.

## 2. Mục tiêu đo được
- 10 giây đầu: người mới nhảy, đẻ trứng và đạp trúng ít nhất một con chuột.
- Cứ khoảng 45 giây có một thứ mới (tranh mới, trùm, màn đặc biệt).
- Màn dọc nhìn trước ít nhất 3 phách (12 m) nhờ máy quay chéo.
- Chơi lại trong một chạm. 60 khung hình/giây trên điện thoại tầm trung (tự hạ độ nét khi máy yếu).

## 3. Luật
**Thời gian và không gian là một.** Gà luôn chạy 8 m mỗi giây "trong tranh", cứ 4 m là một phách nhạc. Khó dần = cả thế giới (vật lý, quái, nhạc) chạy nhanh lên cùng một hệ số (x0,95 → x1,6), nên quỹ đạo nhảy tính theo mét không đổi: mẫu màn đã qua được ở tốc độ đầu thì qua được ở mọi tốc độ.

| Thao tác | Điện thoại | Bàn phím | Chuột | Tác dụng |
|---|---|---|---|---|
| Nhảy | chạm phần phải | Space / ↑ / W | nút trái | chạm nhẹ 1,35 m, giữ 2,3 m |
| Đẻ trứng | chạm khi đang trên không | như trên | như trên | hất gà lên, quả trứng rơi thẳng xuống: vỡ chum, hạ quái |
| Xoè cánh lượn | giữ khi đang rơi | như trên | như trên | rơi chậm; trụi lông thì không lượn được |
| Bổ nhào / trượt | nút trái hoặc vuốt xuống | ↓ / S | nút phải | trên không: lao xuống tạo sóng xung kích; dưới đất: trượt bụng 0,52 s |

- 3 trứng mỗi lần rời đất (gà mái mơ 5); **chạm đất hoặc đạp trúng đầu quái là đầy lại**.
- Đạp đầu quái: nảy đúng 1 phách, giữ thì nảy 2 phách. Quái đứng trên phách nên đạp liên hoàn khớp trống.
- **Hai mạng nhìn thấy được:** dính đòn khi đủ lông thì *trụi lông* (chạy trần trụi, không lượn được), nhặt 24 hạt thóc thì lông mọc lại (gà ác 12). Dính đòn khi đang trụi mới hết ván. Nón lá đỡ thêm một đòn.
- Combo: mỗi pha (đạp, trứng trúng, suýt, ăn trọn vòng thóc) +1; ở trên không thì không tụt. Nhảy đúng phách trống được thêm 5 điểm, bốn lần liền thì hiện chữ "Đúng nhịp!".
- Thanh **Năng động** đầy → **Đại cát** 7 giây: gà vàng, nét mực hoá nhũ vàng, húc tung mọi thứ, hút thóc.
- Vật giúp: nón lá (đỡ đòn), quả ớt (phun lửa), bánh chưng (trứng to không giới hạn), lợn âm dương (cưỡi húc 7,4 giây; hay gặp ở các bức có đất liền: khoảng một nửa số ván ở tranh 2, bốn phần năm ở tranh 5).

## 4. Năm bức tranh
| # | Tranh | Nền giấy | Ý mới | Cao trào |
|---|---|---|---|---|
| 1 | Gà đàn (sân làng) | vàng kem | nhảy, đẻ trứng, đạp, ao nhỏ | con cáo |
| 2 | Đám cưới chuột | hồng điều | đạp liên hoàn theo trống, nhím, trượt | mèo già khổng lồ |
| 3 | Cá chép trông trăng | chàm đêm | thuyền, lá sen, lượn qua nước | cá chép vượt Vũ Môn hoá rồng |
| 4 | Rồng mây | vàng nghệ | chạy trên lưng rồng, diều sáo, trống đồng | đàn quạ: hạ chín con |
| 5 | Hội làng ngày Tết | đỏ son | mái đình, pháo, tất cả cùng lúc | pháo hoa, sang vòng mới |

Hết tranh 5 quay lại tranh 1 nhanh hơn, bảng màu "bản in lần hai". Giữa hai tranh là **mép giấy rách** quét qua màn hình trong lúc vẫn chạy.

**Cao trào của từng tranh**
- **Cáo già:** bám sát sau đuôi gà khoảng 2 giây, thu mình .66 giây (điềm báo), chồm qua đầu rồi quay lại lao tới. Đạp trúng đầu ba lần thì thắng; sau sáu lượt mà chưa thắng thì cáo tự bỏ đi. Lúc cáo chồm qua thì đừng nhảy.
- **Mèo già đòi lễ:** bàn chân mèo đập xuống theo trống, vượt qua ba lần là thắng.
- **Cá chép:** đi trọn chặng Vũ Môn thì cá hoá rồng, sang thẳng tranh 4.
- **Đàn quạ:** hạ chín con (đạp hoặc thả trứng).
- **Pháo hoa Tết:** chặng thưởng, vòng thóc nối nhau trong tiếng pháo.

## 5. Kết ván
Khung hình lúc ngã được in thành một bức tranh có khung, lời đề bằng tục ngữ về gà hợp với lý do ngã, dấu triện và điểm; lưu được về máy.

## 6. Lý do chơi lại
Ba "việc làng" (nhiệm vụ) mỗi lúc và bảy bậc trong làng (mỗi bậc thêm 10% thóc mang về), bảy giống gà có lối chơi riêng (mua bằng thóc), album 5 tranh được tô màu dần khi qua.

## 7. Điểm và bảng xếp hạng
Giữ id `ganangdong`. Điểm cao nhất trên bảng lúc làm lại là 1.750 (7 người), thang điểm mới lớn hơn nên bảng tự chuyển sang điểm mới, không xoá điểm của ai.

## 8. Cố ý không làm
- Không ba làn kiểu Subway Surfers: một đường chạy, chiều sâu nằm ở chiều cao và nhịp.
- Không quảng cáo, không hộp quà ngẫu nhiên.
- Không dùng ảnh hay thư viện ngoài: mọi hình tạc bằng mã lúc mở game, nhạc tổng hợp tại chỗ.
