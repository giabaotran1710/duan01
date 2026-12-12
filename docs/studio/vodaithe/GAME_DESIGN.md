# Võ đài thẻ – thiết kế bản 2 (tham khảo lối chơi Plants vs. Zombies Heroes)

## Giữ nguyên
- 5 làn (Núi, 3 Đồng bằng, Biển), mỗi làn 2 ô mỗi bên; 4 giai đoạn mỗi vòng (Xuất quân → Bày trận → Kế hiểm → Khai chiến), đổi vai tấn công/phòng thủ.
- Quân lệnh cộng dồn theo số vòng (tối đa 10 mỗi vòng); Thành 20 máu; không giới hạn vòng (bản 4); Mưu đặt úp; AI 4 mức không nhìn trộm bài.

## Mượn từ PvZ Heroes (viết lại theo chủ đề võ tướng, không dùng tên/hình của PvZ)
| PvZH | Võ đài thẻ |
|---|---|
| Hero + 4 Superpower | **Chủ tướng** (4 tướng) + 4 **Tuyệt kỹ** riêng, giá 1, dùng ngay trong lượt của mình |
| Block meter | **Khiên Thành**: mỗi đòn vào Thành nạp 1 nấc, đủ 4 nấc thì đòn đó bị chặn và nhận 1 Tuyệt kỹ (tối đa 3 lần/ván) |
| Heights / Water lane | **Núi**: Lính Tầm xa +1 Công. **Biển**: chỉ Lính có Thủy được đặt |
| Traits | Đánh trước, Giáp, Tầm xa, Thủy, Ẩn (như Gravestone), Xuyên phá (Strikethrough), Tất sát (Deadly), Cuồng nộ (Frenzy), Song kích (Double Strike), Bắn tỉa (Bullseye), Bắn trước (Overshoot), Xung phong, Cổ vũ |
| Class / deck | Mỗi tướng: bộ chung + 2 loại thẻ đặc trưng (×2) |

## Tình huống kiểm chứng
1. Đặt Lính không có Thủy vào Biển → không hợp lệ; Thủy binh vào Biển → hợp lệ.
2. Cung thủ ở Núi đánh 3 thay vì 2.
3. Thành trúng 4 đòn không Bắn tỉa → đòn thứ 4 bị chặn, Khiên về 0, tay +1 Tuyệt kỹ; sau 3 lần chặn thì Khiên không nạp nữa.
4. Thích khách (Ẩn) không lộ với đối thủ cho tới Khai chiến; Tất sát hạ Tượng binh 6 máu.
5. Hổ báo kỵ hạ Lính đối diện thì đánh tiếp vào Thành (Cuồng nộ).
6. Nỏ thần đánh Lính đối diện và cả Thành (Xuyên phá).
7. Song đao đánh hai lần; lần 2 vào Thành nếu Lính đối diện đã chết.
8. Thuyền chiến bắn trước 2 vào Lính đối diện trước khi giao chiến.
9. Sương giá: Lính bị đóng băng không đánh vòng đó.
10. AI tự chơi 300 ván không lỗi; tỉ lệ thắng giữa các tướng không lệch quá 60/40.

## Bản 3: thẻ theo Quân lệnh 1–11, tướng lớn và át chủ bài
Quân lệnh cộng dồn (vòng n nhận n, không dùng thì giữ lại), nên thẻ đắt là phần thưởng cho việc tích lệnh: thẻ càng đắt thì chỉ số và kỹ năng càng mạnh.
- **Bộ bài**: 4 Lính cơ bản + 11 Lính và 13 Mưu bốc ngẫu nhiên từ kho thường + **2 tướng lớn** (giá 7–8) + **2 át chủ bài** (giá 9–11) + thẻ riêng của Chủ tướng.
- **Tướng lớn (7–8)**: Đại tướng, Voi chiến, Thiết vệ, Kỵ tướng, Thủy sư, Hỏa tiễn trận.
- **Át chủ bài (9–11)**: Tượng vương, Kiếm thánh, Thiên la địa võng (9); Nguyên soái, Thủy Thần (10); Sơn Thần, Phù Đổng (11). Khi tung ra có màn giới thiệu riêng. Mỗi lá đều có cách khắc chế: Trảm tướng (+4 Công khi đánh thẻ giá từ 7), Tất sát, Đóng băng, Hỏa tiễn trận.
- **Đặc tính mới**: Tích lương (+n Quân lệnh đầu mỗi vòng), Chấn động (khi xuất hiện gây n sát thương cho mọi Lính địch đang lộ trong làn; Phù Đổng gây cả hai làn kề), Mưu lược (khi xuất hiện rút n lá), Trấn an (khi xuất hiện hồi n máu Thành), Quét ngang (đánh mọi Lính đối diện trong làn), Thống soái (+1 Công cho Lính mình ở mọi làn), Trấn thủ (mỗi đòn vào Thành mình bớt 1 sát thương), Bất khuất (một lần mỗi ván sống lại với 1 máu), Trảm tướng.
- **Mục tiêu cân bằng** (`node tool/vodaithe-sim.js 400 the 2`): tỉ lệ thắng mỗi tướng 45–55%; át chủ bài được tung ra trong khoảng 60% số ván, ra quanh vòng 8; ván chỉ một bên tung át thì bên đó thắng khoảng 60–70% (đủ quyết định nhưng vẫn lật được).

### Tình huống kiểm chứng bản 3
11. Phu lương: đầu vòng sau chủ nhận thêm 1 Quân lệnh.
12. Chấn động chỉ trúng Lính địch đang lộ (Lính Ẩn không trúng); Phù Đổng trúng cả làn kề.
13. Tượng vương (Quét ngang) đánh cả hai Lính đối diện.
14. Câu liêm đánh Voi chiến được 1 + 4 Công.
15. Thiết vệ (Trấn thủ) làm mỗi đòn vào Thành bớt 1.
16. Kiếm thánh (Bất khuất) sống lại 1 máu đúng một lần.
17. Sơn Thần hồi 5 máu Thành; Nguyên soái cho Lính mình mọi làn +1 Công và rút 1 lá.
18. Hỏa tiễn trận gây 3 sát thương mọi Lính địch ở làn chọn và hai làn kề (Giáp có tác dụng); Thiên la địa võng đóng băng và trừ 2 máu ở ba làn, rút 2 lá.

## Bản 4 (12/2026): bỏ giới hạn 10 vòng
Người chơi muốn đánh tới khi một bên thua. Đổi:
- Bỏ luật "hết 10 vòng thì ai nhiều máu hơn thắng".
- Quân lệnh mỗi vòng nhận bằng số vòng nhưng tối đa 10 (`INCOME_MAX`), để át chủ bài 9–11 không thành mỗi vòng một lá ở ván dài.
- **Thành hao mòn** từ vòng 15 (`SIEGE_ROUND`): đầu mỗi vòng cả hai Thành mất 1, 2, 3... máu, không qua Khiên. Ván hai bên cùng thủ chặt vẫn có hồi kết. Cùng sụp: bên ít máu hơn thua, bằng thì bên vừa tấn công thua.
- Đấu máy: máy dùng cùng Chủ tướng với người chơi.


## Bản 5 (12/12/2026): máy Khó và Rất khó mạnh hơn
Người chơi thắng Rất khó khá dễ; đo lại thì Rất khó cũ không hơn Khó cũ (45% sau 150 ván). Đổi (chỉ `vodaithe-ai.js`, mức Dễ và Vừa giữ nguyên):
- Mọi kế hoạch được chấm trên cùng một bộ thế giới giả định (cùng hạt giống), nên so sánh công bằng, không chọn nhầm kế hoạch "gặp may".
- Sau khi chọn, máy dò quanh kế hoạch tốt nhất: đổi làn từng lá, hoặc bớt một lá để giữ Quân lệnh.
- Rất khó: trong thế giới giả định, đối thủ đáp trả khôn (thử 6 cách từ góc nhìn của họ, không nhìn bài úp), nên máy không ném quân vào chỗ dễ bị chặn.
- Chấm thế cờ coi trọng quân trên sân hơn máu Thành (máu Thành 3 điểm thay vì 10).
- Vẫn không nhìn trộm bài. Trên trình duyệt có giới hạn thời gian nghĩ (Khó 0,9 giây, Rất khó 1,6 giây).
- Trong game và trong `tool/vodaithe-sim.js`: nước đã tính mà không còn hợp lệ, hoặc vừa rút thêm lá, thì máy tính lại phần còn lại của giai đoạn.
- Kết quả tự đấu (mỗi bên đi trước một nửa, cùng tướng): Rất khó mới thắng Rất khó cũ 63% (400 ván), Khó mới thắng Khó cũ 57% (300 ván). Gặp một đối thủ thử nghiệm được nhìn hết bài và biết đáp trả, Rất khó cũ chỉ thắng 35%, Rất khó mới 53%.
