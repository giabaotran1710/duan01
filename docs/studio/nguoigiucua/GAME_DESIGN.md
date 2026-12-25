# Người giữ cửa: thiết kế

**Một câu:** cửa nào cũng khoá, vậy mà tới đâu cũng có người giữ cửa cho bạn. Người đó là bạn, đang đi ngược thời gian.

## Luật (đủ trong bốn câu)
1. Thời gian chỉ trôi khi bạn bước. Một bước, hoặc một lần đứng chờ, là một nhịp. Đêm có T nhịp.
2. Cửa khoá thì mượn lối mà qua. Có vay có trả: đúng nhịp ấy phải có một bản thân đứng trên nút cùng dấu.
3. Bước vào gương thì thời gian đảo chiều. Các bản thân cũ vẫn đi lại đúng đường cũ.
4. Không được chạm vào chính mình.

Thêm dần: kính hai màu (chỉ người xuôi hoặc chỉ người ngược bước qua), cửa cần hai người giữ, cửa sập (nhấn nút thì đóng). Đang đứng trên kính một màu thì không vào gương được, vì bản thân mới sẽ đứng sai chiều ngay ô đó.

## Tình huống kiểm chứng
| Khi | Mong đợi |
|---|---|
| Bước vào cửa khoá ở nhịp 2 | Qua được, ô nhịp 2 trên dải thời gian đỏ lên |
| Đi ngược, đứng trên nút đúng nhịp 2 | Nợ được trả, cửa mở cho bản thân cũ |
| Ra cửa khi còn nợ | Không ra được, ô còn nợ nhấp nháy |
| Bước vào ô có bản thân khác ở nhịp tới, hoặc đổi chỗ với họ | Bị chặn, báo "chạm vào chính mình" |
| Lùi một bước rồi đi lại | Trạng thái giống hệt trước |
| Đi hết đêm | Không bước thêm được, nút Lùi tự lớn lên |

## Cấu trúc
- **Khúc dạo:** một căn phòng, có người lạ giữ cửa. Đường đi của người chơi được ghi lại.
- **Sáu canh, mỗi canh tám tầng**, xếp trên một cửa sổ hoa hồng. Giải xong tầng nào, mảnh kính ấy sáng lên và diễn lại lời giải của chính người chơi bằng những đốm sáng nhỏ.
- **Tầng cuối canh một** quay lại căn phòng của khúc dạo: người chơi giờ đi ngược, và phải giữ cửa cho đúng những bước chân họ đã đi lúc đầu.
- **Đêm nay:** mỗi ngày một căn phòng chung cho mọi người, chủ nhật khó nhất. Mở sau khi qua bốn tầng đầu.
- **Mở khoá:** bốn tầng đầu đi lần lượt, sau đó luôn có hai tầng chưa giải để chọn. Qua năm tầng trong một canh thì mở canh sau.

## Điểm
Qua tầng: 100 điểm nhân số thứ tự canh. Đi đúng số bước ít nhất: mảnh kính viền vàng, thêm một nửa. Đêm nay: 150 điểm, ít bước nhất thì 200. Dùng gợi ý chỉ đường thì tầng ấy không được viền vàng ở lượt đó.

## Đo độ khó
Mỗi đề qua hai máy: bộ giải (số bước ít nhất, số lượt gương ít nhất, số lời giải) và một người chơi mô phỏng nghĩ theo kiểu "đi tới đâu". Độ khó = âm log cơ số 2 của xác suất người mô phỏng qua màn trong một lượt.

## Cố ý không làm
- Không đếm giờ, không mạng sống: đề khó thì phải được nghĩ.
- Không kéo dài màn bằng phòng to. Phòng nhỏ, nghĩ nhiều.
