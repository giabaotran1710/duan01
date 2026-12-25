/* Người giữ cửa: mọi lời nói trong phòng. Mỗi câu chỉ hiện đúng lúc cần, không có trang hướng dẫn bắt đọc trước. */
(function () {
'use strict';
const NGC = window.NGC;
const noDau = v => { const n = v.no(); return n.length ? n.reduce((a, b) => v.d < 0 ? (b.t > a.t ? b : a) : (b.t < a.t ? b : a)) : null; };
const kinh = c => `<svg class="d" viewBox="0 0 24 24" aria-hidden="true"><use href="#k-${c}"/></svg>`;
// lời theo thế đang chơi; trả về undefined thì dùng câu mở phòng của tầng
NGC.DAY = {
  0: (v, D) => {
    const n = noDau(v), x = v.o % v.B.w;
    if (v.d > 0) return n ? x >= 5 ? 'Bước vào gương để đi ngược thời gian.' : `Bạn vừa mượn lối. Đúng nhịp ${n.t}, phải có ai đứng trên nút ${D('A')}.` : `Cửa ${D('A')} khoá. Cứ đi tới.`;
    if (n) return v.t < n.t ? `Lỡ mất nhịp ${n.t} rồi. Lùi lại vài bước.` : `Giờ mỗi bước là lùi về một nhịp. Đứng lên nút ${D('A')} đúng nhịp ${n.t}.`;
    return 'Có người giữ cửa rồi. Ra bằng cửa trăng.';
  },
  1: v => { const n = noDau(v); if (v.d < 0 && n && v.t < n.t) return `Không kịp về nhịp ${n.t}. Lùi lại, nán thêm trước khi vào gương.`; },
  2: v => { const n = noDau(v); if (v.d < 0 && n && v.t < n.t) return `Lỡ mất nhịp ${n.t} rồi. Lùi lại vài bước.`; }
};
// câu mở phòng, hiện khi chưa bước và tầng chưa qua
NGC.MO = {
  1: 'Từ gương về nút mất mấy nhịp?', 2: 'Hành lang chỉ vừa một người.', 4: 'Có khi phải giữ cửa trước, người cần nó tới sau.', 7: 'Người đi dưới kia trông quen quen.',
  8: 'Lối ra là cửa mặt trời: phải vào gương hai lần.', 16: 'Hai ổ khoá, hai dấu. Dấu nào nút nấy.',
  24: `Kính ${kinh('+')} chỉ người đi xuôi bước qua. Kính ${kinh('-')} chỉ người đi ngược.`, 32: `Cửa sập ${kinh('X')}: có người đứng trên nút thì nó đóng.`, 33: 'Cửa này có hai nút, phải đủ hai người cùng đứng.', 40: 'Đêm nay cần đến bốn bạn.', 41: 'Năm ô. Năm bạn.', 47: 'Phòng cuối cùng.'
};
NGC.LUAT = () => `<h2>Luật của đêm</h2>
<p>Thời gian chỉ trôi khi bạn bước hoặc đứng chờ. Mỗi lần như thế là một nhịp.</p>
<p>Cửa khoá ${kinh('A')} vẫn đi qua được, nhưng là mượn lối: đúng nhịp ấy phải có một bạn đứng trên nút cùng dấu.</p>
<p>Vào gương thì bạn đi ngược thời gian. Các bạn cũ vẫn đi lại đúng đường cũ, và không ai được chạm vào ai.</p>
<p>Trả hết nợ mới ra được: cửa mặt trời cho người đi xuôi, cửa trăng cho người đi ngược.</p>
<p>Chấm sáng là chỗ một bạn khác sẽ đứng ở nhịp tới. Kính hổ phách chỉ cho người đi xuôi, kính lam cho người đi ngược, và đứng trên kính ấy thì chưa vào gương được. Cửa sập đóng khi có người đứng trên nút của nó.</p>
<p>Kéo trên dải nhịp để xem lại từng nhịp của đêm.</p>`;
})();
