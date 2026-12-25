# Người giữ cửa: giao diện và chuyển động

## Chất liệu
Kính màu ghép chì. Nền là cửa sổ vòm nhọn trong tường đá, ánh trăng phía sau dịch theo từng nhịp. Nút bấm cũng là mảnh kính, nằm trên đá ở cạnh dưới. Chữ: Grenze Gotisch cho tên và số, Grenze cho câu.
Hổ phách = thời gian xuôi, lam = thời gian ngược, đỏ son = nợ. Ổ khoá: thoi lục, tam giác hồng, hoa tím; khác cả hình lẫn màu.

## Nút tự biến đổi (yêu cầu chính của chủ dự án)
Mỗi nút có ba cỡ: **chấm** (ngủ), **tròn** (chỉ hình), **dài** (hình và chữ). Hoàn cảnh quyết định nút nào được dài:
| Lúc | Nút dài | Các nút khác |
|---|---|---|
| Vừa vào tầng | Chờ một nhịp | Lùi chưa hiện, Soi là chấm |
| Đang đi | không có | Lùi, Chờ tròn; Soi chấm |
| Đứng cạnh gương | Bước vào gương | tròn |
| Đứng cạnh lối ra, hết nợ | Ra cửa | tròn |
| Hết đêm hoặc hết đường bước | Lùi lại | tròn |
| Loay hoay lâu | Soi đường | tròn |
| Không chạm 6 giây | không có | tất cả thu nhỏ |
| Xong tầng | Tầng kế | Xem lại |
Dải thời gian: bình thường là một dải mảnh; có nợ thì dày lên vừa đủ hiện dấu; chạm vào thì nở ra, kéo để soi từng nhịp; buông tay thì thu lại.
Vùng chạm luôn từ 44px trở lên dù hình nhìn thấy nhỏ.

## Chuyển động
| Việc | Thời lượng | Cách |
|---|---|---|
| Bước một ô | 190 ms | Nhấc nhẹ giữa bước, tà áo và khăn trễ theo; mọi bản thân cũ bước cùng lúc |
| Mượn lối | 420 ms | Kính cửa rạn, đốm đỏ bay từ cửa xuống đúng ô nhịp |
| Trả nợ | 520 ms | Ô đỏ hoá vàng, cánh cửa mở, chuông |
| Vào gương | 700 ms | Vòng sóng từ gương quét khắp cửa sổ, ánh ấm đổi thành ánh lạnh |
| Bị chặn | 160 ms | Nhân vật nhích rồi bật lại, mảnh kính liên quan nháy |
| Xong tầng | 1,2 giây | Cả cửa sổ bừng sáng, rồi diễn lại cả đêm |
| Nút đổi cỡ | 260 ms | Nở bằng lò xo nhẹ |
`prefers-reduced-motion`: bỏ sóng và rung, bước còn 90 ms.

## Âm thanh
Mỗi nhịp ứng với một nốt. Đi xuôi nghe giai điệu xuôi, đi ngược nghe đúng giai điệu ấy từ cuối về đầu. Lúc xem lại, mọi bản thân cùng bước nên hai chiều vang lên một lượt và vẫn hoà nhau, như một bản canon con cua.
