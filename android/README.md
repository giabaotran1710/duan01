# Gia Bảo Games (APK)

Ứng dụng Android bọc trang https://giabao1710.click/ trong WebView. Nội dung game luôn lấy từ web nên cập nhật web là ứng dụng tự cập nhật.

Dựng APK: tab Actions > Build APK > Run workflow, tải file ở phần Artifacts. APK ký bằng khoá debug, để cài trực tiếp lên điện thoại, không dùng đưa lên Google Play.

## Số phiên bản

Mỗi lần dựng, số phiên bản tự là `<phiên bản chính>.<số lần chạy>` (ví dụ 1.0.2, 1.0.3...), mã phiên bản (versionCode) bằng số lần chạy nên luôn tăng và bản mới cài đè được bản cũ.
Muốn lên bản chính mới: Actions > Build APK > Run workflow, nhập số vào ô "version" (ví dụ 1.1 hoặc 2.0).
APK ký bằng khoá debug do GitHub tạo và lưu trong bộ nhớ đệm của workflow (không để trong repo). Nếu bộ nhớ đệm bị xoá (7 ngày không dùng), khoá đổi và phải gỡ bản cũ rồi cài lại.
