---
name: patchnote
description: Văn phong và bố cục bắt buộc của patchnote.txt (bảng "Có gì mới?" trên trang chủ). Dùng MỖI KHI thêm, sửa hay rà bất kỳ dòng nào trong patchnote.txt, kể cả khi chỉ ghi một thay đổi nhỏ kèm PR sửa game.
---

# Viết patchnote.txt đúng văn phong của chủ dự án

Chủ dự án tự viết lại patchnote nhiều lần vì Claude viết dài, tả nhiều. Mẫu chuẩn là các bản 20/11–25/11/2026 trong `patchnote.txt` (họ tự sửa tay). Trước khi viết, đọc lại mục **Không ghi** và so dòng của mình với các ví dụ dưới đây.

## Nguyên tắc một câu

Mỗi gạch đầu dòng là **một thay đổi**, mở bằng động từ, ngắn, nói **cái gì** đổi chứ không tả nó trông ra sao hay chạy thế nào.

## Bố cục (bảng `shared/js/patchnote.js` đọc đúng cấu trúc này)

```
@hienthi: motlan            ← dòng đầu file, giữ nguyên
# Bản cập nhật dd/mm/yyyy
### CẬP NHẬT CHUNG          ← thay đổi toàn trang (trang chủ, nút chung)
- ...

### RA MẮT TRÒ CHƠI
## Tên game
- Độ khó: `3`/`5`.        ← hoặc `Thư giãn`
- Thể loại: `Chiến thuật`.
- Mục tiêu: Một câu.

### CẬP NHẬT VỀ TRÒ CHƠI
## Tên game
- ...

---                         ← giữa hai bản cập nhật
```

- `#` chỉ dùng cho "Bản cập nhật dd/mm/yyyy". Bản mới nhất ở trên cùng.
- **Mỗi ngày đúng một mục `#`.** PR sau cùng ngày thì chèn vào mục sẵn có; không thêm hậu tố "(đợt 2)". Ghi vào ngày merge.
- Thứ tự trong một ngày: `CẬP NHẬT CHUNG`, `RA MẮT TRÒ CHƠI`, `CẬP NHẬT VỀ TRÒ CHƠI`. Bỏ mục không có gì.
- Dòng trống giữa các `##`.
- **Game ra mắt trong ngày nào thì không ghi mục cập nhật của chính game đó trong ngày đó** (bảng cũng bỏ qua). Ghi ra mắt là đủ.
- Ra mắt chỉ ba dòng: Độ khó (lúc ra mắt, đối chiếu `index.html`), Thể loại (theo bộ thể loại trang chủ), Mục tiêu một câu. Không thêm dòng giới thiệu phụ.
- Đổi tên game: một dòng "Làm lại trò chơi **A**, đổi tên thành **B**." hoặc "Đổi tên **A** thành **B**." (bảng dùng mẫu này để đổi tên cũ).
- Nhiều game cùng một loại thay đổi: gom một tiêu đề, tên cách nhau dấu phẩy, bên dưới một dòng `>`:
  ```
  ## Gà năng động, Bowling, Bida
  > Nâng cấp hình ảnh và giao diện trò chơi
  ```
- Tên game có chữ "và" (như **Nhảy! Nhảy và nhảy!**) không gom chung được vì bảng tách tên theo dấu phẩy và chữ "và": để game đó một mục `##` riêng.
- Dùng tên game hiện tại trên trang chủ.

## Cách viết từng dòng

- **Động từ đầu dòng** để bảng gắn đúng nhãn màu: `Thêm` (MỚI), `Sửa lỗi` (SỬA), `Tối ưu` (TỐI ƯU), `Xoá` (XOÁ), `Cân bằng lại` / `Độ khó tăng/giảm` (CÂN BẰNG), `Thay đổi` / `Thay thế` / `Làm lại` / `Nâng cấp` (ĐỔI).
- **Ngắn, khái quát.** Nhiều chi tiết nhỏ cùng loại thì gom một câu chung: "Thêm một số hiệu ứng cho trò chơi."
- **Chỉ số theo mẫu cố định:** "Độ khó tăng từ `4` → `5`." / "Độ khó giảm từ `3` → `2`."
- Số, tên chế độ, nút, tính năng, mức khó để trong backtick: `Khó`, `Bỏ qua`, `ván mới`, `24` bài hát.
- In đậm **một** khái niệm hay tên riêng quan trọng, không in đậm cả câu: "Xoá cơ chế **hồi lượt**."
- Sửa lỗi nằm ngay trong mục của game, viết "Sửa lỗi + lỗi gì": "Sửa lỗi hiển thị màn xanh khi chạm vào ô cát." Không viết "không còn bị…", không tách mục `### SỬA LỖI`.
- Giọng trung tính, ít xưng "bạn". Thỉnh thoảng một câu nói lợi ích hay đùa nhẹ là được ("dành cho ai thích hành xác").
- Ghi cả thay đổi nhỏ người chơi thấy được (nút âm thanh, nút Menu).

## Không ghi

- Tả cảnh, màu, chất liệu, dáng nhân vật, liệt kê đồ vật được vẽ lại ("khung gỗ bóng, mặt nỉ có ánh đèn").
- Mô tả hiệu ứng từng bước ("lông bay tung toé rồi mới hiện bảng thua").
- Cách thao tác, cách tính điểm/thưởng chi tiết, giá, giới hạn mua, số lần dùng.
- Mốc mở khoá và con số nội bộ (từ đoàn 13, hầm 11, mốc giờ), tỉ lệ, cách sinh đề, cách luân phiên event.
- Đếm số game bị ảnh hưởng ("62 trò chơi"), liệt kê tên game trong ngoặc.
- Chống gian lận, quy trình làm, tên file, đổi logo, tự tải bản mới, âm thanh riêng từng game.
- Game chưa lên trang chủ, game đã gỡ, tính năng đã bỏ (trang cá nhân, đăng nhập, lì xì...).
- Lý do kỹ thuật dài sau dấu phẩy. Một dòng một ý.

## Ví dụ: Claude viết → chủ dự án sửa

| Sai (Claude viết) | Đúng |
|---|---|
| Đích sáng lên có vòng sóng, đặt sai thì dòng báo lỗi rung nhẹ. | Thêm một số hiệu ứng cho trò chơi. |
| 4 dòng mô tả chế độ Giảng dạy | Thay thế tính năng `thế cờ` thành `giảng dạy`. Giúp bạn chơi Caro giỏi hơn. |
| Bàn nỉ xanh khung gỗ, bi có phản chiếu đèn. | (gom vào `## ..., Bida` + `> Nâng cấp hình ảnh và giao diện trò chơi`) |
| Khi cáo vồ vịt, màn hình rung, lông bay tung toé rồi mới hiện bảng thua. | Thêm một số hiệu ứng cho trò chơi. |
| Thưởng qua màn gồm phần cố định và phần nhanh tay: còn càng ít thời gian... | Cân bằng lại điểm thưởng khi qua màn. |
| Bảng `ván mới` không còn che thông tin khác. | Sửa lỗi bảng `ván mới` che các thông tin khác khi mở chúng lên. |

Trích nguyên văn bản chủ dự án tự viết (25/11/2026):

```
## Kẻ lạc đoàn
- Độ khó tăng từ `4` → `5`.
- Thêm chế độ `Khó` và `Siêu khó`.
- Thêm sự đa dạng cho màn chơi.
- Xoá cơ chế **hồi lượt**.
- Thêm cơ chế khi chọn sai sẽ chuyển sang đoàn mới.

### CẬP NHẬT CHUNG
- Thêm nhiều âm thanh cho trò chơi.
- Tối ưu **màn hình ngang** cho một số trò chơi.

## Vườn trái cây
- Tối ưu lại màn chơi, giảm độ khó vô lý.

## Đẩy hộp
- Khó hơn **rất nhiều**, dành cho ai thích hành xác.
```

## Tự kiểm trước khi commit

1. Mỗi dòng có mở bằng động từ trong danh sách trên không?
2. Có dòng nào tả màu, dáng, cách chạy, con số nội bộ không? Gọt đi.
3. Một game có quá ~6 dòng? Gom các chi tiết cùng loại thành một câu.
4. Ngày đó đã có mục `#` chưa? Game vừa ra mắt cùng ngày có bị ghi thêm mục cập nhật không?
5. Có dòng trống giữa `##` và `---` giữa các bản cập nhật không?
