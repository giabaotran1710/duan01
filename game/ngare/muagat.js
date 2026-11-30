/* Câu chuyện kỉ niệm: truyện "Mùa gặt". Xem hướng dẫn viết ở game/ngare/README.md */
NGARE.story({
  id: "muagat", n: "Mùa gặt", start: "mg_1",
  items: {},
  needf: {},
  nodes: {
    mg_1: { t: 0, loc: "dong", who: ["ba"], text: "Mùa gặt. Cánh đồng vàng ruộm, bà ra đồng từ tinh mơ.", ch: [
      { l: "Gặt lúa cùng bà", end: "mg_tam" },
      { l: "Ngồi trên bờ ruộng", end: "mg_tam" } ] },
  },
  ends: {
    mg_tam: { n: "Tạm", loc: "dong", t: 0, o: {}, hint: "Tạm", p: "Bản tạm, sẽ viết lại." },
  },
});
