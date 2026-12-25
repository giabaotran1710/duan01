# Máy ra đề của Người giữ cửa

Chỉ cần tới khi muốn thêm phòng mới. Soát các phòng đang có: `node tool/nguoigiucua-check.js`.

Chạy trong thư mục này, theo thứ tự:

1. `g++ -O2 -std=c++17 gen2.cpp -o gen2` và `g++ -O2 -std=c++17 xep.cpp -o xep`.
2. `mkdir -p kho`, rồi sinh phòng: `./gen2 <hạt> <số giây> <rộng> <cao> <số người> <số cửa> <số nút> <cửa sập> <kính màu> <số gương> <T nhỏ nhất> <T lớn nhất> <số bước> > kho/<tên>.txt`. Ví dụ `./gen2 203 50 6 6 3 1 1 0 0 1 3 13 200 > kho/k3a.txt`.
3. `python3 loc.py` lọc ra `ung.txt`; `./xep 40000 < ung.txt > cham.txt` cho một nghìn tay chơi giả lập thử từng phòng để đo độ khó; `python3 doc.py` gộp thành `de.json`.
4. `node dacdiem.js 0 4`, `1 4`, `2 4`, `3 4` (chạy song song) tính đặc điểm lời giải, ghi `dd0.jsonl` đến `dd3.jsonl`.
5. `python3 chon.py` chọn 40 phòng cho 48 tầng, ghi `chon.json` (đã kèm sẵn). Các phòng còn lại được vẽ tay ngay trong `dungman.js`.
6. `node dungman.js` giải lại từng phòng rồi ghi `game/nguoigiucua/ngc-man.js`. Thêm chữ `xem` để chỉ in ra màn hình.

7. `g++ -O3 -std=c++17 toithieu.cpp -o toithieu && node toithieu.js` hạ số bước ghi nếu dùng thêm lượt gương thì ngắn hơn (bộ giải lúc dựng dừng ở số lượt gương đầu tiên có lời giải; thêm `-DTOIDA=7` để xét cả 7 bản thân). Mất vài chục phút.

`giai.hpp` là bộ giải viết bằng C++ (nhanh hơn bộ giải trong game), `tay.hpp` là tay chơi giả lập.
