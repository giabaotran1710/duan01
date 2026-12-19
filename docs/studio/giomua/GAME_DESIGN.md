# Gió mùa (id `giomua`)

Yêu cầu gốc (17/11/2026): "Lên kế hoạch sáng tạo một siêu game dùng màn hình ngang", rồi "[*] Làm đi, làm thật là kỹ về mặt hình ảnh, đồ hoạ".
Kế hoạch: https://claude.ai/artifact/4YV1vYhp8g3GjL6ZUg2foR. Game gốc, không dựa trên game có sẵn.
Đợt đầu: lõi gió + chương Xuân. 29/11/2026: chương Hạ (miền Trung). 19/12/2026: chương Thu (Nam Bộ) và Đông (Tây Bắc). Mỗi chương 5 chặng + 1 trận bão; chương sau khó hơn chương trước, Đông khó nhất.

## Vòng lặp chơi
- Người chơi là cơn gió. Cảnh là một dải tranh giấy dài khoảng 2,6 màn hình, camera tự trôi sang phải trong 95-130 giây.
- Ước nguyện của dân làng hiện thành đèn lồng đỏ (vòng tiến độ quanh đèn). Đèn trôi khỏi mép trái mà chưa xong thì coi là lỡ.
- Hết cảnh, hoặc khi mọi ước nguyện đã xong hay đã lỡ: xong đủ số ước nguyện cần thì qua chặng. Làng có 3 lá sức sống; mất hết là thua ngay.

## Ba động tác (trường gió lưới 20 đơn vị, toạ độ thế giới, cao 540)
| Động tác | Thao tác | Tác dụng | Hơi gió |
|---|---|---|---|
| Luồng | vuốt / kéo chuột | các ô trong bán kính 62 kéo dần về vận tốc của nét vuốt (tối đa 440) | theo độ dài nét |
| Xoáy | nét vuốt quay đủ ~300° | xoáy 2,6 giây, hút vào tâm và quay tròn | 18 |
| Lặng | giữ yên một chỗ 0,3 giây, chạm hai ngón, hoặc giữ Space | vùng bán kính 95 tắt gió, kể cả gió bão | 14/giây |
Hơi gió tối đa 100, hồi 16/giây sau 0,4 giây nghỉ. Hết hơi thì nét vuốt không còn tác dụng. Gió tự lắng về gió nền của chặng.

## Vật và luật
| Vật | Luật | Tình huống kiểm chứng |
|---|---|---|
| Mây nhỏ | trôi theo gió; 2 mây chạm nhau gộp lại (cỡ 1+1=2, tới 3) | đẩy 3 mây vào nhau thành mây mưa xám đậm |
| Mây mưa (cỡ 3) | mưa liên tục, chứa 7 giây nước rồi tan thành mây nhỏ | đứng yên trên ruộng 4 giây thì ruộng xanh |
| Ruộng mạ | cần 4 giây mưa | ruộng chuyển từ vàng khô sang xanh, đèn lồng sáng |
| Sân phơi thóc | mưa 1,5 giây thì mất 1 lá, rồi dân làng che bạt (không mất thêm) | đẩy mây mưa qua sân phơi |
| Diều | gió đều nâng diều; diều ở cao hơn tay trẻ 120 trong 4 giây là xong; gió tại diều > 340 kéo dài 0,12 giây thì đứt dây, 4 giây sau trẻ có diều mới | vuốt rất nhanh qua diều làm đứt dây |
| Bồ công anh | gió > 90 làm bung hạt; hạt rơi vào luống đất trống thì nở hoa; 3 hoa là xong | dùng xoáy gom hạt rồi thả xuống luống |
| Mái chợ (trận giông) | gió > 190 tại mái làm mái hỏng dần; hỏng hẳn thì bay mái, mất 1 lá | đặt vùng lặng chắn trước mái |
| Cơn giật (trận giông) | báo trước 1,2 giây bằng mũi tên, rồi luồng gió mạnh lao về một mái | thổi ngược hoặc lặng để bẻ |

## Chặng (chương Xuân, Đồng bằng Bắc Bộ)
1. Mưa xuân: 2 ruộng, cần 2. Nhập môn vuốt và gộp mây.
2. Làng diều: 3 diều, cần 2. Học gió đều, gió gắt làm đứt dây.
3. Hạt gió: 2 luống hoa + 1 ruộng, cần 2. Học xoáy.
4. Phiên chợ: 3 ruộng + 1 diều, 2 sân phơi giữa ruộng, 3 cơn gió giật tự nhiên (đủ mạnh để đứt diều, đẩy mây mưa lên sân phơi). Học lặng. Cần 3.
5. Chiều hội: 6 ước nguyện trộn, cần 4, cảnh chiều tối đèn lồng.
6. Giông đầu mùa: cảnh đứng yên, 3 đợt giật + 3 mây đen (đợt 2 một mây, đợt 3 hai mây), giữ được ít nhất 1 lá là qua; mỗi mái còn nguyên là 1 ước nguyện.

## Điểm
- Lưu `giomua_v1`: `best[i]` = số ước nguyện nhiều nhất của chặng i khi qua chặng; chặng qua hiện tick xanh lá (không chấm sao).
- Điểm bảng xếp hạng = tổng `best`, giữ điểm cao nhất (`Scores.submit('giomua', tổng)`).

## Chương Thu (Nam Bộ, season 2)
- Luật riêng: **gió chướng** (`shifts`): gió nền đổi chiều giữa chặng, báo trước 2,5 giây. Gió giật tự nhiên và mây mới đi theo chiều gió nền.
- Rê thóc (`winnows`): gió tại nong trong khoảng 85–235 thì thóc sạch dần (~5 giây); quá 235 là bay cả thóc (tụt tiến độ); mưa làm ướt thóc.
- Đèn trời (`skies` = [chỗ thả, lệch ngang vòng trăng, độ cao vòng]): đèn tự bay lên 24/giây, gió đẩy 0,6 lần; chạm vòng trăng (bán kính 30) là xong. Gió > 270 kéo dài 0,15 giây hoặc mưa làm tắt đèn, bay quá cao là mất; 4 giây sau thả đèn mới. Vòng đặt sao cho để yên với gió nền nào cũng không trúng.
- Chặng: Gió chướng (2/2), Rê thóc (3/4), Đèn trời (3/4), Mùa nước nổi (3/4), Đêm Trung thu (4/5), Bão cuối thu (cơn giật từ cả hai mép).

## Chương Đông (Tây Bắc, season 3)
- Luật riêng: gió bấc thổi ngược (gió nền âm), **giá rét** làm hơi gió hồi 12/giây thay vì 16 (`regen`).
- Xua sương (`fogs` = [x, rộng]): các cụm sương bị kéo về chỗ cũ, đẩy xa quá 240 thì tan hẳn; lối đi còn tối đa 1 cụm trong 2,5 giây là xong.
- Ném còn (`cons`): người ném 3,6 giây một lần, để yên thì quả còn luôn hụt dưới vòng ~55 đơn vị; phải đỡ cho lọt vòng (bán kính 22) 2 lần. Cách dễ trúng: vuốt nhanh, chéo lên 45–75° ngay lúc quả rời tay.
- Nong phơi ngô thay sân phơi thóc. Chặng: Gió bấc (2/2), Ném còn (3/4), Đèo mây (3/4), Chợ phiên (4/5), Đêm giao thừa (5/6), Mưa đá (cơn giật hai phía, mạnh hơn, 5 mây đen).

## Kiểm chứng (mô phỏng bằng lõi game)
- Để yên không làm gì: không chặng Thu/Đông nào tự qua.
- Người chơi giả chỉ dùng nét vuốt/vùng lặng (chịu giới hạn hơi gió) làm xong từng ước nguyện mới; trận Mưa đá: chắn đúng mọi cơn giật thì mất tối đa 1 mái, nên giữ nong ngô khô là qua.
