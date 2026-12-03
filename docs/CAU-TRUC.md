# Cấu trúc kho

| Thư mục / file | Chứa gì |
|---|---|
| `index.html`, `bangxephang.html`, `maintenance.html` | Trang chủ, bảng xếp hạng, trang bảo trì |
| `maintenance.json`, `patchnote.txt` | Bật/tắt bảo trì từng game; nội dung bản cập nhật |
| `game/` | Mỗi game một file `tên.html`. File phụ của game (dữ liệu, hình vẽ, AI…) nằm trong `game/<tên game>/` |
| `shared/js/`, `shared/css/` | Mã và giao diện dùng chung cho nhiều game (hiệu ứng, âm thanh, điểm, bảo trì, banner…) |
| `audio/`, `music/`, `picture/`, `icons/` | Âm thanh, nhạc, hình, biểu tượng |
| `src/` | Mã nguồn TypeScript (hiện có Đấu bài Thạch Sanh), biên dịch ra `game/dauba/dauba.js` |
| `server/` | Máy chủ lưu điểm |
| `android/` | Dự án đóng gói APK |
| `tool/` | Công cụ kiểm tra, giải màn, sinh dữ liệu (chỉ dùng khi làm game, không đưa lên trang) |
| `docs/` | Tài liệu quản trị và ghi chú |
