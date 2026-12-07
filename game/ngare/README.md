# Câu chuyện kỉ niệm: cách viết truyện

Game `game/ngare.html` (id `ngare`). Mỗi câu chuyện là một tệp `game/ngare/<id>.js` gọi `NGARE.story({...})`.
Kiểm bằng `node tool/ngare-check.js [id]` (thêm `V=1` để xem từng kết thúc tới được bằng bao nhiêu ngả, dài bao nhiêu cảnh). Lệnh phải báo **Không có lỗi** trước khi xong.

## Cấu trúc một truyện

```js
NGARE.story({
  id: 'he', n: 'Một ngày hè', start: 'sang',
  items: { banh: { n: 'Bánh gai', p: { g: '#2f6b2a', ... }, r: ['..gggg..', ... 8 dòng x 8 ký tự] } },
  needf: { ti: 'quen Tí' },            // chữ hiện trên lựa chọn bị khóa vì thiếu cờ: "Cần: quen Tí"
  newo: { xyz: 'mô tả hình cần vẽ' },  // (tùy chọn) xin vẽ thêm hình cho cảnh, tối đa 2 mục
  nodes: {
    sang: { t: 0, loc: 'nha', w: 'cloud', who: ['ba'], o: { fire: 1 }, text: '...', ch: [
      { l: 'Nhãn lựa chọn', eff: { than: 1 }, give: 'banh', take: 'x', flag: 'ti',
        need: { it: 'banh' } | { f: 'ti' } | { st: 'tomo', v: 3 },
        res: 'Lời kể ngay sau khi chọn.', go: 'cảnh tiếp' },          // hoặc
      { l: '...', end: 'id kết thúc' },                                // hoặc end: s => s.f.x ? 'a' : 'b'
    ] },
  },
  ends: { ruoc: { n: 'Tên kết thúc', loc: 'dinh', t: 4, w: 'rain', o: { kids: 1, who: ['ti'] }, hint: 'Gợi ý khi chưa mở', p: 'Đoạn kết.' } },
});
```

- `text`, `res`, `p`, `who` có thể là hàm `s => ...` (s.st.than/tomo/yen, s.it.<đồ>, s.f.<cờ>).
- `t`: 0 sáng sớm, 1 trưa, 2 chiều, 3 hoàng hôn, 4 đêm. Một ngả đường có thể ở lại cùng một `t` qua nhiều cảnh hoặc nhảy cóc.
- `loc`: nha, cho, song, songcong, dong, doi, luytre, ngo, dinh, truong (sân trường: cây bàng, cột cờ, trống), lop (lớp học, cửa sổ nhìn ra trời).
- `w` (thời tiết): cloud, wind, rain, rainbow, drip (mưa lác đác sau mưa).
- `who`: ba (bà), ti (Tí), ong (ông lão đánh cá), na (Na, bạn mới từ phố về), co (cô giáo Hạnh). Người chơi tự có mặt; mèo mướp tự đi theo nếu có đồ `meo`.
- `o` (hình thêm): fire (bếp lửa/nến), lion (múa lân), kids (lũ trẻ cầm đèn), kite, float (đèn trôi sông), boat (đò có ông lão), ff: số đom đóm, mieu (miếu), moon (trăng rằm to), dog (chó Vện), boats (thuyền giấy trên bậu), treelamp (đèn ông sao trên cây đa), phao (pháo hoa, chỉ đêm), dao (cây đào), chu (chữ Phúc trên cửa), nome (không vẽ người chơi), cat: 'tree' (mèo trên cây ổi), lua (cánh đồng `dong` thành lúa chín vàng, có gốc rạ), rom (đống rơm), trau (con trâu đứng cạnh người chơi), kt_bong (chùm bóng bay ở sân trường), kt_hs (học trò xếp hàng hoặc ngồi bàn), kt_chu (chữ phấn trên bảng).
- Tối đa 5 lựa chọn mỗi cảnh (nên 3, cảnh cuối 3–4). Lựa chọn khóa vẫn hiện, ghi rõ còn thiếu gì: đó chính là "hệ quả" của lựa chọn trước.

## Nguyên tắc viết

- Giọng kể ngôi thứ hai ("bạn"), ấm, chậm, đời thường ở làng quê Việt Nam. Câu ngắn, tự nhiên, không sến, không giảng đạo. Không bạo lực, không chết chóc, không sợ hãi nặng nề.
- Nhân vật chung giữa các truyện: bà (hiền, hay kể chuyện ông đã mất), Tí (bạn cùng xóm, đội nón lá), ông lão đánh cá có con đò, bác Tư (nông dân), chó Vện của Tí, mèo mướp.
- **Độ dài ngả đường phải khác nhau**: có ngả kết thúc sớm (2–3 cảnh), có ngả dài (7–9 cảnh) nhờ cảnh rẽ phụ, cảnh nối tiếp. Đừng để mọi ngả cùng số cảnh.
- **Hệ quả thật**: đồ vật, cờ và chỉ số từ cảnh trước phải mở/khóa lựa chọn ở cảnh sau, hoặc đổi câu chữ (`text`/`res`/`p` dạng hàm), hoặc đổi kết thúc (`end` dạng hàm).
- Mỗi kết thúc là một khoảnh khắc riêng (cảm xúc, hình ảnh khác nhau), không phải đổi tên cho cùng một ý. 2–4 câu. `hint` ngắn, gợi chứ không lộ hết.
- Kết thúc sớm vẫn phải dễ chịu (đây là game Thư giãn): ngủ quên, được bà gọi về, một niềm vui nhỏ.
- Giữ nguyên mọi id kết thúc đang có (người chơi đã lưu). Được sửa lời, đổi đường dẫn tới chúng, miễn là vẫn tới được.
- id mới (cảnh, đồ vật, cờ, kết thúc) phải bắt đầu bằng tiền tố của truyện để không trùng truyện khác (xem bảng dưới).
- Giới hạn chữ: text 260, l 44, res 220, p 380, tên kết thúc 26, hint 46 ký tự.

| Truyện | id | Tiền tố id mới |
|---|---|---|
| Một ngày hè | he | `he_` |
| Ngày giông về | giong | `g_` |
| Đêm Trung thu | trungthu | `tt_` |
| Tết ở quê | tet | `tet_` |
| Mùa gặt | muagat | `mg_` |
| Ngày khai trường | khaitruong | `kt_` |
