# Người giữ cửa: phân tích

**Yêu cầu của chủ dự án:** một game giải đố hóc búa, "siêu trí tuệ"; không dùng tài nguyên 3D nhưng đồ hoạ đẹp; giao diện cho điện thoại; các nút tự thu lại hoặc biến đổi theo lúc chơi thay vì đứng yên một chỗ.

## Kho game đang có gì
Đẩy hộp, trượt băng, rót màu, nối mạch, cắt lớp giấy, xoay gạch, mật mã màu, sudoku và các biến thể. Chưa có game nào lấy **thời gian** làm vật liệu để giải đố. Chưa có game nào mang chất **kính màu**.

## Vòng chơi
1. Bước từng ô. Thời gian chỉ trôi khi mình bước: mỗi bước là một nhịp.
2. Cửa khoá vẫn đi qua được, nhưng thành món nợ: đúng nhịp ấy phải có người đứng giữ nút.
3. Bước vào gương, thời gian chạy ngược. Quay về đúng nhịp ấy, đứng lên nút: cửa mở cho chính mình của lúc trước.
4. Trả hết nợ thì ra được. Xem lại cả đêm: mọi bản thân cùng đi một lúc, khớp nhau từng bước.

**Thắng:** ra khỏi cửa khi không còn nợ. **Thua:** không có. Kẹt thì lùi lại bao nhiêu bước cũng được.

## Vì sao hóc
Người chơi phải nghĩ đồng thời hai trục: đường đi trong phòng và thứ tự trong thời gian. Mỗi bước vừa giải quyết hiện tại vừa ràng buộc quá khứ. Phòng nhỏ 5x6 ô đã có đề cần hơn 30 bước với đúng một lời giải.

## Rủi ro và cách chặn
| Rủi ro | Cách chặn |
|---|---|
| Luật lạ, đọc chữ không hiểu | Bảy tầng đầu dạy từng ý bằng chính căn phòng, mỗi lần một câu ngắn |
| Đề không giải được | Bộ giải đi qua mọi trạng thái, kiểm từng tầng; chuỗi lời giải được chơi lại đúng luật |
| Bế tắc mà không biết | Nút Soi: máy giải tiếp từ đúng thế đang đứng, báo còn đường hay phải lùi |
| Kính nhiều màu làm rối mắt | Sàn nhạt, tường sẫm; ổ khoá khác nhau cả màu lẫn hình; bản thân đang điều khiển có quầng sáng |
