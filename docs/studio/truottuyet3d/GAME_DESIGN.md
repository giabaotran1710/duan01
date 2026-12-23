# Trượt tuyết: Người khổng lồ ngủ say

**Ý chính:** ngọn núi tuyết là một người khổng lồ đang ngủ. Bạn trượt từ mái tóc thông xuống tới tấm chăn vá, càng êm càng tốt.

## Vòng chơi
1. **Lái và ép cua:** kéo để lái, giữ cua sâu rồi thả thì được đẩy tới.
2. **Nhịp thở:** mặt tuyết phập phồng, sóng thở chạy xuôi dốc chậm hơn người trượt. Nhảy khi vệt sáng cam ở dưới chân (pha .22 đến .56) thì bay cao.
3. **Trên không:** giữ và kéo để xoay hay lộn, nhấc tay thì tự về tư thế đáp. Đáp lệch quá thì ngã.
4. **Tiếng ồn:** ngã, đáp mạnh, tông đồ làm con mắt mở dần. Mở hết: người khổng lồ thức, tuyết lở đuổi theo và bàn tay đập xuống. Trụ được thì ngủ lại.
5. **Giấc mơ:** nhặt đủ sao thì vào đường cầu vồng 13,5 giây, không gì chạm được; đang bị đuổi mà vào mơ thì ru ngủ luôn.

Hết ván hoặc tới chân núi: máy quay lùi lên cao cho thấy cả người khổng lồ, đường vừa trượt vẽ trên mình, phần chưa tới còn chìm trong mây.

## Sáu vùng (900 m mỗi vùng)
Rừng tóc, Vai băng (khe nứt), Cánh tay (hai bên là vực), Lòng bàn tay (rừng ngón tay), Làng trên bụng (sóng thở cao nhất), Tấm chăn. Hết sáu vùng thì sang vòng khó hơn.

## Lý do chơi lại
Bốn người trượt khác chỉ số, mười hai chuyện trong sổ, bản đồ lộ dần, bảng xếp hạng (id `truottuyet3d`, điểm lưu máy `ski3d_best2`, tiến trình `ski3d_2`).

## Mở màn
Máy quay phóng từ trên cao xuống sau lưng người trượt, người trượt chạy ngay từ khung đầu (từ sảnh 4,8 giây, trượt lại 2,4 giây; bắt đầu ở độ cao khoảng 170 m). Không chiếu người khổng lồ ở đây (chủ dự án đã chốt). Chạm hay bấm phím thì phóng nhanh hơn; máy bật giảm chuyển động thì không chiếu.

## Tệp
`tt-luat.js` luật (chạy được trong node), `tt-hinh.js` chất liệu và mô hình, `tt-canh.js` dựng cảnh, `tt-am.js` âm thanh, `tt-choi.js` điều khiển và giao diện, `tt-mau.js` mô hình nén (`tool/blender/tt_tac.py` rồi `tool/truottuyet-gon.mjs`). Cân bằng: `node tool/truottuyet-check.js 40`. Logo: `node tool/truottuyet-logo.js`.
