---
name: do-hoa-game
description: Thư viện các cách làm đồ họa cho game trong kho (ảnh vẽ sẵn Gemini, Blender, Three.js 3D, pixel bằng mã, canvas, SVG, CSS) kèm ưu nhược, chi phí, game đã dùng và quy tắc chọn. Đọc MỖI KHI người dùng nhờ vẽ, làm lại hay chỉnh đồ họa, hình nhân vật, vật thể, nền, icon, hoặc làm game mới cần chọn kiểu hình.
---

# Thư viện công nghệ đồ họa game

Kho có nhiều cách làm hình đã chạy thật. Đọc bảng chọn trước, rồi đọc mục của hướng đã chọn. Đừng tự nghĩ ra kỹ thuật mới khi một hướng dưới đây đã có công cụ sẵn.

## Người dùng thích gì (đã chốt qua nhiều lần góp ý)

- Thích **pixel art** và **ảnh vẽ sẵn từ Gemini** (Câu cá). Muốn hình "giống ảnh gốc 100%", không tự ý bóc viền hay thêm viền.
- Chê hình vẽ bằng mã **thô, như con nít vẽ**: hình tròn/elip trơn một màu, không bóng, không khối.
- Không thích **emoji** làm hình game hay nút: dùng kho icon `icons/icons.js`.
- Mỗi game một **bố cục riêng**, không lặp khung nút giống nhau.
- Phải mượt trên điện thoại: hình nặng thì vẽ sẵn một lần (bake) rồi `drawImage`.

## Bảng chọn nhanh

| Cần gì | Hướng nên chọn | Ghi chú |
|---|---|---|
| Nhiều sinh vật/vật phẩm có tên riêng, cần đẹp | 1. Ảnh Gemini | Người dùng phải tự tạo ảnh và gửi |
| Game pixel, nhân vật nhỏ, hoạt ảnh nhiều khung | 4. Pixel bằng mã | Hợp gu người dùng, tự làm được ngay |
| Vật thể 3D nhìn thật nhưng game vẫn 2D | 2. Blender → sprite | Cần `pip install bpy` |
| Cảnh 3D thật, xoay camera | 3. Three.js | Dùng bản vendor, không CDN |
| Cả game mang chất liệu tranh in, tranh vẽ tay mà vẫn chuyển động 3D | 8. Mộc bản WebGL2 | Bộ dựng riêng của Gà năng động |
| Một vật 3D nhìn mỗi hướng ra một hình, bóng đổ là trò chơi | 10. Khối ba bóng | Lõi riêng của Vật thể xuyên tường |
| Tranh vẽ trên chất liệu bóng (gốm sứ), một nét vẽ đổi được nhiều kiểu men | 11. Mặt men WebGL2 | Bộ dựng riêng của Hồn Gốm |
| Nhân vật 3D tròn trịa có thể nứt, vỡ; bối cảnh như ảnh dựng phim mà vẫn nhẹ | 12. Tạc hình khoảng cách + phòng nướng sẵn | Heo đại chiến |
| Đồ vật 3D rơi, chồng, đổ theo vật lý thật | 13. Rapier + gỗ tính trong shader | Rút khối |
| Cả game là một khung kính ghép, mọi thứ sáng tối đều bằng ánh đèn sau kính, 2D thuần | 15. Kính màu WebGL2 | Bộ dựng riêng của Người giữ cửa |
| Điều khiển bằng bàn tay trước camera; nhân vật Blender chụp sẵn thành dải hình trên canvas 2D | 14. MediaPipe + dải hình Blender | Pháp sư phép |
| Hành tinh, hố đen, tinh vân nhìn như thật dưới một game 2D | 16. Bầu trời WebGL dưới canvas 2D | Đại bác vũ trụ |
| Cảnh/vật vector, vật lý, hạt | 5. Canvas 2D bằng mã | Phải đạt chuẩn "không thô" bên dưới |
| Cảnh êm, nhiều lớp có chiều sâu mà vẫn 2D | 9. Giấy cắt lớp | Vẽ sẵn từng tờ rồi trượt |
| Nút, icon HUD, biểu tượng | 6. SVG / kho icon GI | Không dùng emoji |
| Bàn cờ, thẻ bài, lưới, menu | 7. DOM + CSS | Thêm `motion.js` để quân trượt |

Có thể trộn: nền canvas + nhân vật sprite + HUD DOM/SVG là mẫu phổ biến nhất trong kho.

## 1. Ảnh vẽ sẵn từ Gemini (sprite nhúng base64)

- **Dùng ở:** Câu cá, 226 loài (`game/cauca/cauca-sprites.js`, `window.CA_SPR[id] = [w, h, bảng màu, base64 chỉ số]`).
- **Quy trình:** gửi người dùng danh sách tên theo thứ tự (mẫu: project files `cauca-asset/danh-sach-gui-gemini.md`), họ tạo sheet **nền xanh lá** bằng Gemini và gửi lại. Mình tách nền xanh, khử ám xanh (g > max(r,b) thì g = max(r,b)), xoá logo Gemini góc dưới phải, thu nhỏ đúng lưới gốc, ngưỡng alpha 70, lượng tử ~160 màu, nhúng base64. Script mẫu `crop4/small4/enc4.py` ở project files `cauca-asset/`.
- **Ưu:** đẹp nhất, đúng gu người dùng, tệp nhỏ nhờ bảng màu.
- **Nhược:** môi trường cloud không có khoá Gemini và chặn API, nên phụ thuộc người dùng gửi ảnh; phong cách lệch nhẹ giữa các đợt; khó làm hoạt ảnh nhiều khung (thường chỉ 1 tư thế, chuyển động bằng mã: lắc, nảy, lật).
- **Chi phí:** cao về thời gian người dùng, thấp về code.

## 2. Blender dựng mô hình → ảnh sprite hoặc lưới nén

- **Dùng ở:** Bowling (`bowling/pin.webp`, `ball.webp` 16 khung lăn), Đập quái (`dapquai/chars.webp`), Dế mèn (`demech/frog.webp`), Bida (bàn), Block jump và Trượt tuyết 3D (lưới nén `meshpack`), Dũng sĩ diệt yêu (`tool/blender/dsdy_models.py` sinh `game/dungsidietyeu/dsdy-models.js`, nhân vật ghép từng khớp để tự hoạt ảnh), Trượt băng (`tool/blender/tb_vat.py` đá, thông, cờ, người trượt; `tb_bang.py` vẽ mặt băng và ba tình trạng băng mỏng bằng numpy; `tb_goi.py` gói thành `game/truotbang/vat.webp`).
- **Công cụ:** `tool/blender/` (`lib.py` hàm dựng chung, mỗi game một script, `pack.py` nén lưới). Máy ảo không có sẵn Blender: `pip install bpy` rồi `python3 tool/blender/<script>.py <thư mục ra>`.
- **Hai đầu ra:** (a) render ra ảnh webp/atlas cho game 2D canvas; (b) nén lưới (Int16 vị trí, Int8 pháp tuyến, bảng màu) để `shared/js/meshpack.js` dựng thành `THREE.Mesh`.
- **Ưu:** khối, bóng, ánh sáng thật; nhiều góc/khung từ một mô hình.
- **Nhược:** dựng hình bằng script tốn công, chỉnh tỉ lệ mất nhiều vòng render; hình đơn giản trông "đồ chơi nhựa".

## 3. Three.js / WebGL (3D thật)

- **Dùng ở:** Mạt chược Ao Sen (`matchuoc/matchuoc-3d.js`, WebGL2), Bida (`game-bida/replay3d.js`), Block jump, Trượt tuyết 3D, Xây tháp, Bowling, Phi tiêu trăng rằm, Phá gạch, Khinh khí cầu, Vườn an nhiên (game 3D thuần: cây hoa dựng thủ tục ghép InstancedMesh, cỏ dày bám camera, `game/vuonannhien/van-hinh.js`, `van-canh.js`; mỗi game một tệp `game/<id>/<id>-3d.js`, bản 2D cũ giữ làm dự phòng với `?2d`).
- **WebGPU:** Dũng sĩ diệt yêu dùng `three/webgpu` r187 (`game/dungsidietyeu/vendor/three.webgpu.min.js`, có cả TSL và bloom), tự chạy WebGL2 khi máy không có WebGPU, `?webgl` ép WebGL2. Vật liệu đặc biệt (nước, dung nham) viết bằng TSL; không dùng `ShaderMaterial`/`onBeforeCompile`/`PointsMaterial` vì không chạy trên bộ dựng này. Kiểm bằng `tool/dsdy-check.js` (workflow riêng `dsdy-check.yml`, chỉ chạy khi PR đụng tới game; SwiftShader trên CI rất chậm nên mọi bước có hạn giờ).
- Dùng bản vendor `game/game-bida/vendor/three.module.min.js` (chạy offline); không thêm link CDN mới.
- **Ưu:** chiều sâu, camera, ánh sáng, đổ bóng.
- **Nhược:** nặng nhất cho máy yếu, cần nhánh dự phòng khi không có WebGL, kiểm bằng ảnh chụp tốn lượt. Chỉ chọn khi lối chơi thật sự cần 3D.
- Kiểm: có sẵn `tool/matchuoc-3d-check.js` làm mẫu chụp cảnh 3D bằng Playwright.

## 4. Pixel art vẽ bằng mã

- **Dùng ở:** Câu cá (`cauca/cauca-art.js`, nền, cảnh), Lùa vịt, Cờ tư lệnh, Câu chuyện kỉ niệm.
- **Cách:** vẽ lên canvas độ phân giải thấp (ô lưới nguyên), phóng to với `imageSmoothingEnabled = false` và CSS `image-rendering: pixelated`; mô tả hình bằng mảng chuỗi ký tự + bảng màu, vẽ sẵn vào canvas phụ một lần.
- **Ưu:** người dùng thích, tự làm hết không cần ảnh ngoài, hoạt ảnh nhiều khung rẻ (chỉ thêm khung chuỗi), tệp rất nhỏ.
- **Nhược:** cần tay nghề pixel; tỉ lệ phóng phải là số nguyên, nếu không sẽ nhòe hoặc lệch điểm ảnh.
- **Chuẩn:** bảng màu giới hạn (mỗi vật 3–5 sắc: tối, gốc, sáng, điểm nhấn), có điểm sáng và bóng, viền tối hơn màu kế bên chứ không đen tuyền.

## 5. Canvas 2D vector vẽ bằng mã

- **Dùng ở:** khoảng 47 game (hành động, vật lý, Tìm điểm khác biệt, Kẻ lạc đoàn, Phi tiêu, Thả diều, Xoay gạch: gạch bông vẽ sẵn từng kiểu vào canvas phụ...).
- **Ưu:** linh hoạt, không tải ảnh, đổi màu/kích thước tự do, hợp hạt và hiệu ứng (`shared/js/fx.js`).
- **Nhược:** đây là hướng hay bị chê "thô" nhất.
- **Chuẩn "không thô" (bắt buộc):** mọi vật có khối (gradient hoặc 2 tông), bóng đổ dưới chân, điểm sáng; dùng `Path2D`/đường cong Bezier thay vì chỉ hình tròn/chữ nhật; nền nhiều lớp (thị sai, hạt, tối góc). Mẫu mảng phẳng viền đậm (người dùng thích): `game/timkhacbiet/timkhacbiet-art.js`, bộ bút `S` (nền + mảng tối + mép sáng + viền), `F`, `K`, `T`, `bands`, `eye` dùng lại được qua `TKBArt.lib`; phông nền dịu không viền: `timkhacbiet-bg.js`.
- **Hiệu năng:** vật vẽ phức tạp thì bake vào canvas phụ rồi `drawImage` (ví dụ `starSprite` của Kẻ lạc đoàn hết giật nhờ cách này).
- Hoạt ảnh nhân vật canvas: skill `anim-canvas-sprite`, `anim-procedural`.

## 6. SVG và kho icon GI

- **Dùng ở:** khoảng 37 game qua `icons/icons.js` (238 icon khối đặc gradient, xem trước ở `icons/index.html`); SVG nội tuyến ở nhiều game. Cờ thú có bộ 13 đầu thú vẽ màu dùng lại được (`game/cothu/cothu-thu.js`, `THU_MAU.svg('lion')`); bàn cờ rừng vẽ bằng `tool/cothu/ban-rung.js` rồi xuất webp. Hái nấm: nền rừng và 5 khu vẽ bằng `tool/hainam` (bộ bút `but.js` dùng lại được: cây, thông, đá, dương xỉ, lá khô) rồi xuất webp; nấm và giỏ là SVG ở `game/hainam/hainam-art.js`.
- **Cách:** `<i data-gi="tên" data-grad="vang">`, `GI.svg(...)`, `GI.draw(ctx, ...)` cho canvas. Thiếu icon thì thêm vào đúng nhóm trong `icons.js`.
- **Ưu:** nét ở mọi cỡ, đồng bộ cả kho. **Nhược:** không hợp làm nhân vật chính có nhiều chi tiết.

## 7. DOM + CSS

- **Dùng ở:** cờ và bàn lưới (Caro, Cờ thú, Dò mìn, Đẩy hộp), thẻ bài (UNO, Võ đài thẻ), menu và HUD mọi game.
- Chuyển động quân: `shared/js/motion.js` (slide, FLIP theo `data-id`, pop, flip); chuyển cảnh: `shared/js/scene.js`; hoạt ảnh UI: skill `anim-css-ui`.
- **Ưu:** chữ rõ, dễ bấm, dễ bố cục đáp ứng màn dọc/ngang. **Nhược:** vẽ lại cả bàn mỗi nước làm quân nhảy cóc (phải dùng motion.js); nhiều phần tử động làm chậm.

## 8. Mộc bản WebGL2 (tranh khắc gỗ chuyển động)

- **Dùng ở:** Gà năng động (`game/ganangdong/gnd-engine.js` và các tệp `gnd-*.js`), không dùng Three.js, không tải ảnh.
- **Cách:** mọi vật thể tạc bằng mã lúc mở game (`gnd-tac.js`: tiện, thổi ống, gắn phiến), vẽ gộp nhiều bản một lần (instancing). Lượt một ghi màu phẳng kèm **mã mảng**; lượt hai dò chỗ mã đổi để khắc nét mực, rồi phủ giấy điệp, lệch bản in và mực loang. Nhờ vậy khối 3D nhìn như tranh in tay.
- **Bảng màu** nằm ở một dải (`gnd-mau.js`): đổi giống gà, đổi tranh hay chuyển sang Đại cát chỉ là đổi hàng màu.
- **Chữ hiệu ứng** cũng là bản khắc: vẽ phông ra canvas rồi in như vật thể.
- **Ưu:** chất liệu riêng hẳn, nhẹ (cả game khoảng 500 KB), máy quay tự do. **Nhược:** phải tự tạc từng vật; nét mực cần độ nét màn hình từ 1 trở lên.
- **Lưu ý khi sửa:** đặt lại `T.reset()` trước mỗi vật; các mảnh của cùng một vật dùng chung `R.ma` để không hiện nét ở mối ghép; phông phải nạp xong mới khắc chữ.
- Kiểm: `node tool/ganangdong-check.js` cho máy tự chơi, tìm chỗ không thể vượt qua.

## 9. Giấy cắt lớp (canvas 2D, vẽ sẵn)

- **Dùng ở:** Tầng tầng lớp lớp (`game/tanglop/tanglop-art.js`), Gió mùa (`game/giomua/giomua-art.js`, bản đầu, bóng mỏng hơn).
- **Cách:** hàm `paper(g, path, màu, độ cao, ...)` dán một tờ giấy: hai bóng đổ (rộng và sát mép), thớ giấy, mép hứng sáng. `path` có thể khoét lỗ (evenodd), bóng tự rơi vào trong lỗ. Mỗi tờ vẽ sẵn vào canvas phụ, lúc chơi chỉ `drawImage` nên trượt nhiều lớp vẫn nhẹ.
- **Màu:** mỗi cảnh một họ màu, tờ ngoài sẫm, tờ trong sáng dần; không viền đen.
- **Lưu ý:** `shadowBlur` không theo `scale()` nên phải nhân với tỉ lệ điểm ảnh; thớ giấy để rất nhạt, đậm lên là thành nhiễu.

## Hướng đã thử và lưu ý

- **Ảnh chụp như thật bằng Gemini** (`tool/timkhacbiet-photo/`): có script nhưng chưa chạy được ở cloud; người dùng từng chọn "chỉ vẽ bằng code" cho Tìm điểm khác biệt. Hỏi lại trước khi dùng ảnh AI cho game đó.
- Ảnh ngoài lấy từ mạng: chỉ dùng nguồn CC0 và ghi nguồn, như chính sách âm thanh.

## Việc bắt buộc sau khi thêm hình

1. Thêm tệp mới vào `game/` thì chạy `node tool/tao-offline.js` (cập nhật `offline-manifest.json`).
2. Sửa tệp hình/JS đã có thì tăng `?v=` ở thẻ `<script>`/`<img>` trong game.
3. Game Tìm điểm khác biệt: sửa hình vật nào thì chạy lại `tool/timkhacbiet-meta/run.js`, rồi mở `tool/timkhacbiet-meta/soi.html` để so từng điểm ảnh hai bên (mục `lech` và `mo` phải trống).
4. Chụp kiểm ở màn dọc và ngang, deviceScaleFactor 1 cho ảnh tự xem; đo khung hình nếu thêm hoạt ảnh nặng (skill `anim-qa`). Giữ gọn để tiết kiệm lượt dùng.

## Khi làm xong một hướng mới

Thêm game vào dòng "Dùng ở" của hướng tương ứng, hoặc thêm mục mới nếu là kỹ thuật chưa có trong bảng.

## 10. Khối ba bóng (tạc hình từ bóng đổ)

- **Dùng ở:** Vật thể xuyên tường. `xt-hinh.js` (kho bóng đa giác), `xt-khoi.js` (lõi, chạy được cả trong node), `xt-canh.js` (cảnh Three.js).
- **Cách:** mỗi bóng là lưới khoảng cách có dấu 128×128; khối là giao ba lăng trụ, lấy lưới bằng dual contouring nên cạnh sắc. Shader đọc lại ba lưới đó để tính pháp tuyến, tô màu theo nhát tạc và thếp vàng đúng cạnh, không cần UV hay ảnh.
- **Chất sơn mài:** màu tuyến tính đậm (son, ngọc, vàng), vân bằng nhiễu, vệt sáng giả hộp đèn, AO lấy từ chính lưới khoảng cách.
- **Thêm khối mới:** thêm hình vào `XT_HINH`, thêm bộ ba vào `XT_KHOI_DS`, rồi chạy `node tool/xuyentuong-check.js`.

## 11. Mặt men WebGL2 (tranh vẽ trên gốm)

Dùng ở `game/hongom/` (`hg-ve.js` bộ dựng, `hg-hinh.js` hoạ tiết, `hg-rong.js` con rồng, `hg-binh.js` chiếc bình 3D).

- Lượt 1 chỉ ghi **độ đậm bột màu** (lam, đỏ nâu, lục, phủ), chưa có màu thật. Lượt 2 mới "nung": tra bảng `HG.MEN` để ra hoa lam, hoa nâu, men ngọc, tam thái hay men đen. Nhờ vậy vẽ một bộ hoạ tiết mà có năm phong cách, và quét lửa đổi men ngay giữa màn hình được.
- Nét bút là dải tam giác có độ dày thay đổi và mép loang; đừng dùng nét đều của canvas, trông như hình vẽ kỹ thuật.
- Vết nứt nằm ở một canvas riêng, kênh đỏ là nứt, kênh lục là vá vàng.
- Bình là mặt tròn xoay tính bằng tia trong shader, dáng lấy từ mảng bán kính, nên không cần mô hình 3D. Tranh trên bình vẽ sẵn một tờ, chỉ con rồng vẽ lại mỗi khung.
- Ưu: rất riêng, tệp nhẹ (chỉ có mã và phông). Nhược: viết shader lâu, cần WebGL2.

## 12. Tạc hình khoảng cách + phòng nướng sẵn

Dùng ở `game/heodaichien/` (`tool/blender/hd_tac.py` tạc nhân vật, `hd_san.py` dựng và nướng phòng, `hd_goi.py` gói vào game, `hd_qua.py` dựng bộ biểu tượng quà; `tool/heodaichien-gon.mjs` bớt tam giác).

- **Nhân vật:** ghép khối tròn bằng hàm khoảng cách trong numpy, hoà mép mềm, rồi `skimage` marching cubes ra lưới. Hình liền khối, tròn như đồ sứ, không lộ mối ghép như ghép khối cầu trong Blender. Hoạ tiết sơn cũng là trường khoảng cách (thuộc tính `son`) nên mép sắc ở mọi cỡ.
- **Nứt và vỡ:** 13 hạt Voronoi dùng chung cho vết nứt trong shader và cho dao cắt mảnh, nên heo vỡ đúng theo vết nứt đang thấy.
- **Bối cảnh:** Blender Cycles nướng sàn nhìn thẳng xuống (giấu đồ vật nhưng giữ bóng), đồ vật nướng vào một ảnh 2048. Trong game chúng không cần đèn nên rất nhẹ mà vẫn như ảnh dựng phim.
- **Vật động ăn khớp với cảnh:** lưới độ sáng 60×106 cho biết chỗ nào trên sàn sáng hay tối, ảnh toàn cảnh nhỏ để phản chiếu, một đèn đổ bóng thật.
- **Đàn đông (40 con trở lên):** vẽ theo lô (`K.lo`), mỗi loại một lệnh vẽ, độ sáng riêng từng con lấy từ lưới độ sáng.
- **Bớt tam giác bằng meshoptimizer sau khi tạc:** chỉ bỏ đỉnh, không dời đỉnh, nên màu và nước sơn giữ nguyên. Heo nhỏ còn một nửa số tam giác mà nhìn không ra khác.
- **Nướng nhiều phòng:** chạy nền từng phòng một, mỗi phòng 3 đến 5 phút; ẩn đèn khỏi tia bóng loáng kẻo sàn có vệt trắng.
- **Biểu tượng và logo:** biểu tượng quà dựng khối đơn giản trong Blender rồi kết xuất cả bảng 4×4 một lần (chừng 20 giây). Logo trang chủ chụp thẳng mô hình trong game thành ảnh nền trong, CSS lo chuyển động.
- **Cảnh ngoài trời chạy dài (`game/truottuyet3d/`):** không nướng; mặt đất là vòng đệm các hàng ngang tính một lần, chuyển động (nhịp thở) làm trong shader; trời, núi xa, cực quang vẽ bằng một shader duy nhất; đổi không khí từng vùng chỉ bằng một bảng màu dùng chung cho mọi chất liệu. Vật ở xa dùng bản nhẹ `_x`.
- Đừng để màu trắng/kem ở chỗ đèn chiếu gắt khi nướng: sẽ cháy trắng như lỗi hình.
- Ưu: đẹp nhất trong các cách 3D đã làm, đổi góc máy tuỳ ý. Nhược: khoảng 2 MB cho mô hình và gần 1 MB cho mỗi sân (tải dần khi tới), sân tĩnh, mỗi sân mới phải nướng lại vài phút.

## 13. Vật lý Rapier 3D + chất liệu tính trong shader

Dùng ở `game/rutkhoi/` (`rk-luat.js` luật và vật lý, chạy được cả trong node; `rk-canh.js` cảnh Three.js; `rk-choi.js` điều khiển).

- **Vật lý:** `game/rutkhoi/vendor/rapier3d.js` (bản compat 0.21.0, WASM nằm sẵn trong tệp, chạy offline, giấy phép Apache 2.0). Bước 1/120 giây, tay kéo là lò xo có trần lực nên khối chặt sẽ lôi cả tháp theo.
- **Gỗ và sơn:** không dùng ảnh; vân gỗ khối đặc, đầu nhúng sơn, viền đồng đều tính trong `onBeforeCompile`. Mọi khối vẽ chung một `InstancedMesh`.
- **Căn phòng:** một ảnh toàn cảnh 360 độ 45 KB (`tool/blender/rk_phong.py` dựng, `rk_goi.py` làm mờ và tính 9 hệ số ánh sáng), dùng cho cả nền lẫn phản chiếu.
- **Lưu ý:** tệp Rapier nặng 4,3 MB (khoảng 1,7 MB khi tải), chỉ nạp ở game cần. Game vật lý khác nên dùng chung tệp này.
- **Bowling cũng dùng:** `game/bowling/bowling-rapier.js` chỉ lo sàn ki, đường bóng vẫn theo `bowling-core.js` (cũng là bản dự phòng khi không nạp được Rapier). Vật nhỏ cỡ gang tay phải nhân đơn vị lên (K = 10), để nguyên mét thì vật lún qua sàn; vật đứng được trên đáy tròn nhỏ thì đặt thêm một trụ mỏng ở chân, đáy khối lồi sẽ rung rồi tự đổ.
- **Vườn trái cây cũng dùng:** `game/vuontraicay/vt-hieuung.js` (miếng quả vỡ, nước quả) và `vt-anhsang.js` (hậu kỳ: chụp bàn Canvas 2D thành ảnh rồi vẽ lại có sóng xung kích, hào quang, tia sáng). Lớp này nằm đè lên bàn, chỉ để nhìn, không đụng luật. Nền bàn sáng màu thì phải làm tối bàn một nhịp lúc nổ, và nén hào quang lại (`g/=1.+1.7*max`), nếu không cả bàn trắng xóa.

## 14. Điều khiển bằng camera (MediaPipe) + dải hình Blender

Dùng ở `game/phapsuphep/` (`ps-tay.js`, `ps-worker.js`, `ps-nhan.js` camera và MediaPipe; `ps-doc.js` đếm ngón; `ps-luat.js` luật; `ps-ve.js` vẽ; `ps-choi.js` vòng chơi).

- **Nhận bàn tay:** `game/phapsuphep/mp/` (MediaPipe Tasks Vision 1.5.0, giấy phép Apache 2.0), chạy trong worker, GPU hỏng thì tự sang CPU. Hình camera không rời máy; `ps-nhan.js` chặn luôn số liệu sử dụng thư viện gửi về Google.
- **Độ nhạy:** hạ ngưỡng nhận tay không giúp gì. Có tác dụng là soi phần giữa khung khi mất tay và làm sáng khung khi phòng tối.
- **Hình:** quái và pháp sư mỗi con 8 khung (`tool/blender/ps_quai.py`), nền là một ảnh (`ps_nen.py`), `ps_goi.py` ghép lại; hiệu ứng phép vẽ bằng hạt sáng trên canvas. Cả bộ hình chưa tới 700 KB.
- **Lưu ý:** cần tải khoảng 23 MB và phải có https. Game camera khác nên dùng chung thư mục `mp/`.

## 15. Kính màu WebGL2 (2D, sáng từ phía sau)

Dùng ở `game/nguoigiucua/` (`ngc-kinh.js` bộ dựng và "thợ cắt kính", `ngc-hinh.js` cắt phòng, nhân vật, cửa sổ hoa hồng, `ngc-choi.js` vòng chơi).

- **Cách:** cắt kính một lần bằng canvas 2D thành hai tấm: tấm màu (màu kính) và tấm nét (kênh riêng cho độ dày thanh chì, số hiệu mảnh, độ gồ). Mỗi khung chỉ một lượt vẽ toàn màn: shader tra số hiệu mảnh trong bảng 256 ô độ sáng rồi nhân ánh sáng, bọt khí, vân kéo, viền chì có gờ. Muốn một ô sáng lên chỉ đổi một con số trong bảng, không vẽ lại gì.
- **Nhân vật:** dải hình cắt sẵn cũng bằng mảnh kính và chì, vẽ đè lên với số hiệu 0.
- **Số hiệu mảnh là tài nguyên chung:** chia khoảng cố định cho tường, sàn, đồ vật, nút, dải chữ; hai thứ trùng số thì sáng tối theo nhau (đã gặp: cửa bị tối theo nút).
- **Giao diện cũng là kính:** nút đóng mở, dồn chỗ cho nhau bằng cách cắt lại đường chì, chữ là HTML đặt lên trên cho rõ nét.
- **Logo và chuyển cảnh:** `tool/nguoigiucua-logo.js` chụp thẳng bộ dựng này thành ảnh động; `shared/js/canh/nguoigiucua.js` vẽ lại cửa sổ hoa hồng bằng canvas 2D.
- Ưu: đẹp và rất riêng mà không cần ảnh hay mô hình nào, cả game chưa tới 200 KB mã. Nhược: cần WebGL2, viết shader và cách cắt mảnh khá lâu; máy chủ thử không có card đồ hoạ nên chụp rất chậm.

## 16. Bầu trời WebGL nằm dưới canvas 2D

Dùng ở `game/daibacvutru/` (`dbv-ve.js` hình, `dbv-luat.js` luật và lực hút chạy được trong node, `dbv-choi.js` vòng chơi, `dbv-tho.js` sinh sẵn màn kế ở luồng riêng).

- **Cách:** hai khung chồng nhau. Khung dưới là WebGL: tinh vân, mỗi hành tinh một ô vuông tính mặt cầu trong shader, hố đen dò tia bẻ cong ánh sáng. Khung trên là canvas 2D trong suốt: bia, tường, pháo, mặt đất, đường ngắm.
- **Hành tinh:** ảnh 1024×1024, nửa trên là màu trải phẳng, nửa dưới là pháp tuyến kèm độ loá hoặc phát sáng. Ảnh sinh bằng numpy. Vẽ nhỏ thì phải thu ảnh từng nấc trước khi đưa lên, nếu không sẽ lấm tấm.
- **Pháo và mặt đất:** Blender kết xuất rồi nén webp.
- **Ưu:** hành tinh tự quay, nhìn thật, cả bộ hình khoảng 1,5 MB. Máy yếu thì hạ độ nét khung dưới, máy không có WebGL thì nướng hành tinh một lần bằng canvas.
- **Kiểm:** `node tool/daibacvutru-check.js` cho máy tự bắn hạ hết bia của từng màn.
