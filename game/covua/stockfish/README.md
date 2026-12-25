# Stockfish 19 (bản WebAssembly) cho game Cờ Vua

Thư mục này chứa engine cờ vua **Stockfish 19** đã biên dịch sang WebAssembly, dùng trong `game/covua.html`.

| Tệp | Mô tả |
| --- | --- |
| `stockfish-19-lite-single.js` | Phần khởi động engine, chạy trong Web Worker và nói chuyện bằng giao thức UCI |
| `stockfish-19-lite-single.wasm` | Engine Stockfish 19, mạng NNUE "lite", chạy một luồng |
| `stockfish-19.js`, `stockfish-19-single.js` | Phần khởi động của bản đầy đủ: nhiều nhân và một nhân |
| `day-du/` | Bản đầy đủ (mạng NNUE lớn), nén và chia khúc, người chơi tự tải bằng nút **Tải gói** |
| `Copying.txt` | Giấy phép GNU GPL phiên bản 3 |

- Nguồn: gói npm [`stockfish@19.0.1`](https://www.npmjs.com/package/stockfish) của dự án [Stockfish.js](https://github.com/nmrugg/stockfish.js) (Nathan Rugg, Chess.com), xây dựng từ [Stockfish](https://github.com/official-stockfish/Stockfish) của đội ngũ phát triển Stockfish. Mạng NNUE lite của Chris Bao (sscg13).
- Mã nguồn đầy đủ của engine: https://github.com/nmrugg/stockfish.js và https://github.com/official-stockfish/Stockfish
- Giấy phép: GNU GPL v3 (xem `Copying.txt`). Chương trình được giữ nguyên, không sửa đổi; riêng hai tệp `.wasm` của bản đầy đủ được nén gzip, cắt khúc rồi ghép lại đúng từng byte trong máy người chơi.

## Bản gọn và bản đầy đủ

- **Bản gọn** (lite, một nhân, khoảng 1,9 MB) đi kèm trang: dùng cho mức dưới 2400 Elo, gợi ý, thanh đánh giá và phân tích ván.
- **Bản đầy đủ** (tải khoảng 77 MB, chiếm khoảng 100 MB sau khi giải nén) mở khoá mức 2400 tới Tối đa. Phần tải, ghép và chọn số nhân nằm ở `game/covua/covua-goi.js`.
- Hai bản nhiều nhân và một nhân có mạng nơ-ron giống hệt nhau, nên gói chỉ chứa bản nhiều nhân cộng phần khác của bản một nhân (`va.bin`); cách ghép ghi trong `goi.json`.
- Tạo lại gói: `python3 -I tool/covua-goi-day-du.py <thư mục bin của gói npm>`.
- Chạy nhiều nhân cần tiêu đề COOP/COEP mà GitHub Pages không gửi được, nên `sw.js` thêm vào, chỉ cho trang Cờ Vua và chỉ sau khi đã tải gói. Vì vậy mọi tệp của engine phải nằm dưới `game/covua`.
