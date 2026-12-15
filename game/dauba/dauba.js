"use strict";
(() => {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const TAU = Math.PI * 2;
    const rand = (a, b) => a + Math.random() * (b - a);
    const rint = n => Math.floor(Math.random() * n);
    const pick = a => a[rint(a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) {
        const j = rint(i + 1);
        [a[i], a[j]] = [a[j], a[i]];
    } return a; };
    const DPR = () => Math.min(window.devicePixelRatio || 1, 2.5);
    // ---------- Lưu trữ (có thể bị chặn) ----------
    const store = { best: 0, snd: true };
    try {
        Object.assign(store, JSON.parse(localStorage.getItem('dauba_v3') || '{}'));
    }
    catch (e) { }
    const save = () => { try {
        localStorage.setItem('dauba_v3', JSON.stringify(store));
    }
    catch (e) { } };
    // ================= BIỂU TƯỢNG (SVG tự vẽ) =================
    const IP = {
        atk: '<path d="M4 20l4-4M6 22l-4-4M7 17L19.5 4.5 20 4l-.5 3L7.6 18.4"/><path d="M5.5 14.5l4 4"/>',
        blk: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
        up: '<path d="M12 20V5M6 11l6-6 6 6"/><path d="M5 20h14"/>',
        deb: '<path d="M12 4a6 6 0 0 1 6 6c0 3-2 4-2 6h-8c0-2-2-3-2-6a6 6 0 0 1 6-6z"/><path d="M9.5 10h.01M14.5 10h.01M10 20h4"/>',
        horn: '<path d="M4 15l9-5V6l7-2v16l-7-2v-4l-9-1z"/>',
        snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
        curse: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        fire: '<path d="M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 4 4 1-3 0-5 0-8z"/>',
        weak: '<g transform="translate(-1.5 -2.5) scale(.82)"><path d="M4 20l4-4M6 22l-4-4M7 17L19.5 4.5 20 4l-.5 3L7.6 18.4"/><path d="M5.5 14.5l4 4"/></g><path d="M18.5 12.5v8M15.2 17.5l3.3 3.3 3.3-3.3"/>',
        vuln: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M12 3.5l-2.2 5 3.4 2.6-3.2 4 1.8 5.5"/>',
        str: '<path d="M7 11V7a2 2 0 0 1 4 0v4M11 9V6a2 2 0 0 1 4 0v5M15 10a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a6 6 0 0 1-6-6v-3a2 2 0 0 1 4 0"/>',
        thorn: '<path d="M3 21L21 3M7 13l-3-1M10 10l-1-4M13 13l4 1M16 8l1-4M10 16l-1 4"/>',
        bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
        dodge: '<path d="M12 7V19M12 7C9 3 4 4 3 8c0 4 5 5 9 4M12 7c3-4 8-3 9 1 0 4-5 5-9 4M12 14c-3 0-7 1-6 5 3 1 6-1 6-5M12 14c3 0 7 1 6 5-3 1-6-1-6-5"/>',
        armor: '<path d="M5 4h14v6c0 5-3 8-7 10-4-2-7-5-7-10z"/><path d="M5 10h14M12 4v16"/>',
        regen: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/><path d="M12 9v6M9 12h6"/>',
        fang: '<path d="M4 5h16M7 5l2 9 2-9M13 5l2 9 2-9"/><path d="M12 18v3"/>',
        blind: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><path d="M4 4l16 16"/>',
        mark: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
        bomb: '<circle cx="11" cy="14" r="7"/><path d="M15 8l3-3M18 5l2-1M19 8l2 0"/>',
        ghost: '<path d="M5 21V10a7 7 0 0 1 14 0v11l-3-2-2 2-2-2-2 2-2-2z"/><path d="M9.5 11h.01M14.5 11h.01"/>',
        rage: '<path d="M4 20c3-2 4-6 3-9 2 1 3 3 3 5 1-4 3-7 2-12 4 3 7 8 7 12a8 8 0 0 1-15 4z"/>',
        shell: '<path d="M4 15a8 8 0 0 1 16 0zM8 15l1-6M16 15l-1-6M12 7v8"/>',
        resist: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
        split: '<circle cx="7" cy="15" r="4"/><circle cx="17" cy="15" r="4"/><path d="M12 3v5M12 8l-4 3M12 8l4 3"/>',
        ward: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
        tear: '<path d="M6 3h12v18H6z"/><path d="M6 11l3 2 3-3 3 3 3-2"/>',
        relic: '<path d="M12 2l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 9l6-1z"/>',
        pause: '<path d="M8 5v14M16 5v14"/>', help: '<path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.3-1.5 2.4M12 18h.01"/><circle cx="12" cy="12" r="10"/>',
        snd: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',
        deck: '<rect x="4" y="6" width="12" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v13"/>', coin: '<circle cx="12" cy="12" r="8"/><rect x="9.5" y="9.5" width="5" height="5"/>',
        draw: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M12 9v6M9 12h6"/>', heal: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
    };
    Object.assign(IP, {
        skull: '<path d="M12 3a7 7 0 0 0-7 7c0 2.6 1.3 4.3 3 5.3V19h8v-3.7c1.7-1 3-2.7 3-5.3a7 7 0 0 0-7-7z"/><circle cx="9.3" cy="10.5" r="1.4"/><circle cx="14.7" cy="10.5" r="1.4"/><path d="M10 19v2M14 19v2"/>',
        crit: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
        zz: '<path d="M5 7h6l-6 7h6M14 4h5l-5 6h5"/>',
        imm: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
        gen: '<rect x="3" y="6" width="11" height="15" rx="2"/><path d="M10 3h9a2 2 0 0 1 2 2v12"/><path d="M8.5 11v5M6 13.5h5"/>',
        swd: '<path d="M21.5 2.5c.3 7.6-4.6 13-11.4 14.6L7 14c4.2-3 9.3-6.6 14.5-11.5z"/><path d="M4.6 12.4l1.5-1.5 7 7-1.5 1.5z"/><path d="M6.8 16.3l1.7 1.7-4.3 4.3a1.2 1.2 0 0 1-1.7-1.7z"/>',
        shd: '<path d="M12 2.5l8 3.2v6.1c0 5-3.4 8.4-8 10.2-4.6-1.8-8-5.2-8-10.2V5.7z"/>',
        hrt: '<path d="M12 21.5s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z"/>'
    });
    // nội lực: ngọn khí xoáy (không dùng hình tròn, hình vuông)
    const NLP = '<path d="M12 2.5c1.6 3.6 6 5.8 6 10.9a6 6 0 0 1-12 0c0-3.2 2.2-4.8 3-7.2 1 1.8 1.7 2.5 2.3 2.9.1-2.3 0-4.4.7-6.6z"/><path d="M12 17.2a2.6 2.6 0 1 1 2.1-4.1c.4.7 0 1.6-1 1.6a1 1 0 0 1-.8-1.7"/>';
    Object.assign(IP, { nl: NLP, nlx: NLP + '<path d="M3.5 3.5l17 17"/>', nld: NLP + '<path d="M20.5 2.5v6M18 6l2.5 2.5L23 6"/>' });
    const ic = (n, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24">${IP[n] || ''}</svg>`;
    // ================= NGŨ HÀNH =================
    const EN = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', vo: 'Vô hành' };
    const EH = { kim: '金', moc: '木', thuy: '水', hoa: '火', tho: '土', vo: '無' };
    const EC = { kim: '#e9d27a', moc: '#5fcf6b', thuy: '#5aa9ff', hoa: '#ff6a4d', tho: '#c99556', vo: '#cfc4b0' };
    const ED = { kim: '#8a7420', moc: '#1f6a2c', thuy: '#1d4f8a', hoa: '#8a1d12', tho: '#5a3814', vo: '#3e3630' };
    const SINH = { moc: 'hoa', hoa: 'tho', tho: 'kim', kim: 'thuy', thuy: 'moc' };
    const KHAC = { moc: 'tho', tho: 'thuy', thuy: 'hoa', hoa: 'kim', kim: 'moc' };
    const seal = (e, cls) => `<span class="seal ${e}${cls ? ' ' + cls : ''}">${EH[e]}</span>`;
    // ================= BÀI =================
    // QUY ƯỚC VỀ XOÁ / LOẠI BỎ (mô tả thẻ tự thêm ở cuối, chữ đỏ):
    //  exh: 1  -> "Xoá": dùng xong bị bỏ khỏi trận đang đánh, sang trận sau thẻ vẫn còn trong bộ bài (kể cả lá tìm bài, lá sinh bài, Va chạm+).
    //  gone: 1 -> "Loại bỏ": dùng xong bị bỏ khỏi bộ bài vĩnh viễn.
    //  lá tạm (tmp) không thuộc bộ bài nên chỉ bị bỏ khỏi trận.
    //  XÁO BÀI: chỉ xáo chồng bài bỏ lại khi chồng bài rút đã hết. Khi xáo, các lá vừa bỏ ở lượt trước và lượt này nằm dưới đáy chồng mới (rút sau cùng), để lá vừa đánh không lặp lại ngay.
    //  BỎ BÀI (1 lá): bỏ ngẫu nhiên 1 lá khác trên tay; lá bị bỏ xuống chồng bài bỏ và quay lại khi xáo. Thẻ ghi gộp chỉ số, không có chỉ số "mỗi lá bỏ".
    //  CÂN BẰNG: "Ở lại" (keep: chiếm chỗ trên tay) và "Bỏ bài" (disc/discR/discAll: có thể bỏ trúng lá quan trọng, nhất là ngẫu nhiên) đều là điểm trừ,
    //  nên thẻ có các dòng này được cộng nhẹ sức mạnh. Thẻ vừa Xoá vừa có Ở lại hoặc Bỏ bài nên mạnh khoảng 60% mức thẻ Loại bỏ cùng giá
    //  (nằm giữa Xoá thường và Loại bỏ). Hiện chưa có lá nào kết hợp như vậy.
    // c: năng lượng 0-4. d dmg, hits, all, pierce (xuyên giáp), blk, draw, en, heal, str, weak, vuln, burn, burnAll, weakAll, vulnAll,
    // freeze (địch bỏ lượt), thorns (phản đòn cho mình), armor (giáp cứng cho mình), dmgBlock, dmgBurn, bonusVuln, self (mất máu), exh (dùng một lần), g: hình vẽ, r: độ hiếm
    const CARDS = {
        chem: { n: 'Chém', g: 'sword', el: 'kim', c: 1, d: 6, r: 0 },
        gai: { n: 'Gai nhọn', g: 'thorns', el: 'moc', c: 1, d: 5, r: 0 },
        duoc: { n: 'Đuốc lửa', g: 'torch', el: 'hoa', c: 1, d: 5, r: 0 },
        da: { n: 'Ném đá', g: 'rock', el: 'tho', c: 1, d: 5, r: 0 },
        do: { n: 'Đỡ', g: 'shield', el: 'thuy', c: 1, blk: 6, r: 0 },
        khien: { n: 'Khiên gỗ', g: 'buckler', el: 'tho', c: 1, blk: 7, r: 0 },
        dan: { n: 'Đàn thần', g: 'lute', el: 'thuy', c: 1, d: 5, all: 1, r: 0 },
        // Kim
        dam: { n: 'Đâm xuyên', g: 'spear', el: 'kim', c: 1, d: 7, pierce: 1, r: 1 },
        lien: { n: 'Chém liên hoàn', g: 'swords', el: 'kim', c: 1, d: 2, hits: 4, r: 1 },
        phidao: { n: 'Phi đao', g: 'dagger', el: 'kim', c: 0, d: 3, r: 1 },
        ketlieu: { n: 'Đòn kết liễu', g: 'skull', el: 'kim', c: 2, d: 10, bonusVuln: 12, r: 2 },
        kiem: { n: 'Kiếm khí', g: 'arc', el: 'kim', c: 2, d: 8, all: 1, r: 1 },
        vandao: { n: 'Vạn đao', g: 'bladefan', el: 'kim', c: 3, d: 4, hits: 6, r: 2 },
        riu: { n: 'Rìu thần', g: 'axe', el: 'kim', c: 4, d: 32, pierce: 1, r: 2 },
        mai: { n: 'Mài rìu', g: 'whet', el: 'kim', c: 1, str: 2, exh: 1, r: 1 },
        // Mộc
        doc: { n: 'Nọc độc', g: 'fang', el: 'moc', c: 1, d: 1, vuln: 2, r: 1 },
        tinh: { n: 'Bình tĩnh', g: 'leaf', el: 'moc', c: 1, draw: 2, r: 1 },
        hoisuc: { n: 'Cơm Thạch Sanh', g: 'bowl', el: 'moc', c: 2, heal: 20, exh: 1, r: 1 },
        ngo: { n: 'Ngộ đạo', g: 'lotus', el: 'moc', c: 2, str: 4, exh: 1, r: 2 },
        tukhi: { n: 'Tụ khí', g: 'swirl', el: 'moc', c: 1, en: 3, self: 4, r: 1 },
        day: { n: 'Dây leo trói', g: 'vine', el: 'moc', c: 1, d: 4, weak: 2, r: 1 },
        rung: { n: 'Rừng gai', g: 'bramble', el: 'moc', c: 2, thorns: 4, blk: 6, exh: 1, r: 2 },
        caydan: { n: 'Cây đa thần', g: 'tree', el: 'moc', c: 3, heal: 8, blk: 15, r: 2 },
        // Thủy
        ne: { n: 'Né tránh', g: 'wind', el: 'thuy', c: 1, blk: 5, draw: 1, r: 1 },
        thau: { n: 'Nhìn thấu', g: 'eye', el: 'thuy', c: 1, weak: 2, draw: 1, r: 1 },
        thac: { n: 'Thác đổ', g: 'falls', el: 'thuy', c: 2, blk: 8, d: 5, all: 1, r: 1 },
        song: { n: 'Sóng thần', g: 'wave', el: 'thuy', c: 3, d: 16, all: 1, r: 2 },
        bang: { n: 'Băng giá', g: 'snow', el: 'thuy', c: 2, d: 8, freeze: 1, exh: 1, r: 2 },
        guong: { n: 'Gương nước', g: 'drop', el: 'thuy', c: 1, blk: 4, draw: 1, r: 1 },
        lu: { n: 'Lũ cuốn', g: 'flood', el: 'thuy', c: 4, d: 16, all: 1, weakAll: 3, r: 2 },
        // Hỏa
        lua: { n: 'Lửa thiêu', g: 'flame', el: 'hoa', c: 1, d: 3, burn: 3, r: 1 },
        bung: { n: 'Bùng cháy', g: 'burst', el: 'hoa', c: 1, dmgBurn: 2, r: 1 },
        bao: { n: 'Bão lửa', g: 'flames', el: 'hoa', c: 3, d: 10, all: 1, burnAll: 4, r: 2 },
        nolong: { n: 'Nộ long', g: 'dragon', el: 'hoa', c: 2, d: 11, vuln: 2, r: 2 },
        huyet: { n: 'Huyết chiến', g: 'blood', el: 'hoa', c: 1, d: 11, self: 4, r: 1 },
        phuong: { n: 'Phượng hoàng', g: 'bird', el: 'hoa', c: 4, d: 28, all: 1, burnAll: 5, exh: 1, r: 2 },
        tan: { n: 'Tàn lửa', g: 'ember', el: 'hoa', c: 1, burn: 3, blk: 3, r: 1 },
        // Thổ
        thanh: { n: 'Thành đồng', g: 'wall', el: 'tho', c: 2, blk: 14, r: 1 },
        bua: { n: 'Búa tạ', g: 'hammer', el: 'tho', c: 2, d: 14, r: 1 },
        vacham: { n: 'Va chạm', g: 'ram', el: 'tho', c: 1, dmgBlock: 1, r: 2 },
        phan: { n: 'Phản đòn', g: 'counter', el: 'tho', c: 2, blk: 8, d: 8, r: 1 },
        nui: { n: 'Núi đè', g: 'mountain', el: 'tho', c: 3, d: 22, weak: 1, r: 2 },
        tuong: { n: 'Tường đất', g: 'rampart', el: 'tho', c: 3, blk: 22, r: 1 },
        dong: { n: 'Động đất', g: 'quake', el: 'tho', c: 4, d: 18, all: 1, vulnAll: 3, r: 2 },
        dacung: { n: 'Da đồng', g: 'armor', el: 'tho', c: 2, armor: 2, exh: 1, blk: 6, r: 2 },
        // Vô hành: không khắc, không bị khắc, không làm đứt chuỗi tương sinh
        rutkiem: { n: 'Rút kiếm', g: 'rapier', el: 'vo', c: 1, d: 4, draw: 1, r: 1 },
        xegio: { n: 'Xé gió', g: 'tear', el: 'vo', c: 1, d: 7, tearR: 3, r: 1 },
        xebua: { n: 'Xé bùa', g: 'tear2', el: 'vo', c: 1, d: 6, tearP: 4, r: 2 },
        donluc: { n: 'Dồn lực', g: 'fist', el: 'vo', c: 2, d: 4, perHand: 4, r: 1 },
        khienbai: { n: 'Khiên bài', g: 'cards', el: 'vo', c: 1, blk: 2, blkHand: 2, r: 1 },
        quet: { n: 'Quét ngang', g: 'sweep', el: 'vo', c: 2, d: 4, all: 1, perFoe: 2, r: 1 },
        vayham: { n: 'Thế vây hãm', g: 'ring', el: 'vo', c: 1, blk: 3, blkFoe: 2, r: 1 },
        docchien: { n: 'Độc chiến', g: 'duel', el: 'vo', c: 1, d: 5, solo: 7, r: 1 },
        thethu: { n: 'Thế thủ', g: 'stance', el: 'vo', c: 1, blk: 5, blkSolo: 6, r: 1 },
        lieu: { n: 'Liều mạng', g: 'heartcrack', el: 'vo', c: 1, d: 4, perLost: 5, r: 2 },
        thien: { n: 'Thiền định', g: 'monk', el: 'vo', c: 1, heal: 3, draw: 1, r: 1 },
        tuyetky: { n: 'Tuyệt kỹ', g: 'star', el: 'vo', c: 3, d: 55, pierce: 1, gone: 1, r: 2 },
        bauvat: { n: 'Cầu may', g: 'coin', el: 'vo', c: 1, gold: 45, draw: 2, gone: 1, r: 1 },
        // thêm bài theo hành
        xoay: { n: 'Xoáy nước', g: 'whirl', el: 'thuy', c: 1, d: 3, perHand: 2, r: 1 },
        dalo: { n: 'Đá lở', g: 'slide', el: 'tho', c: 1, d: 6, solo: 6, r: 1 },
        hoacau: { n: 'Hỏa cầu', g: 'fireball', el: 'hoa', c: 1, d: 8, r: 1 },
        // hồi máu
        suoi: { n: 'Nước suối', g: 'spring', el: 'thuy', c: 1, heal: 4, blk: 3, r: 1 },
        thaoduoc: { n: 'Thảo dược', g: 'herbs', el: 'moc', c: 1, heal: 12, exh: 1, r: 1 },
        hutsinh: { n: 'Hút sinh lực', g: 'drainheart', el: 'hoa', c: 2, d: 9, leech: 1, r: 2 },
        mualanh: { n: 'Mưa lành', g: 'healrain', el: 'thuy', c: 2, heal: 4, healFoe: 4, r: 1 },
        nhansam: { n: 'Nhân sâm', g: 'ginseng', el: 'tho', c: 2, heal: 10, maxhp: 5, gone: 1, r: 2 },
        linhchi: { n: 'Linh chi', g: 'mushroom', el: 'moc', c: 1, heal: 25, gone: 1, r: 2 },
        // hỗn hợp tấn công/phòng thủ + hiệu ứng
        kiemdoc: { n: 'Kiếm tẩm độc', g: 'poisonsword', el: 'kim', c: 1, d: 5, vuln: 1, r: 1 },
        donhiem: { n: 'Đòn hiểm', g: 'stab', el: 'kim', c: 1, d: 4, vuln: 1, r: 1 },
        chatchan: { n: 'Chặt chân', g: 'chop', el: 'kim', c: 1, d: 6, weak: 1, r: 1 },
        hutuy: { n: 'Hút tủy', g: 'bonefang', el: 'kim', c: 2, d: 7, sap: 2, exh: 1, r: 2 },
        khiengai: { n: 'Khiên gai', g: 'spikeshield', el: 'moc', c: 1, blk: 4, thorns: 1, r: 1 },
        tentam: { n: 'Tên tẩm lá ngón', g: 'poisonarrow', el: 'moc', c: 1, d: 3, weak: 1, vuln: 1, r: 1 },
        samnhung: { n: 'Sâm nhung', g: 'antler', el: 'moc', c: 1, heal: 4, regen: 2, exh: 1, r: 1 },
        hoixuan: { n: 'Hồi xuân', g: 'blossom', el: 'moc', c: 2, heal: 8, blk: 6, r: 2 },
        muaphun: { n: 'Mưa phùn', g: 'drizzle', el: 'thuy', c: 1, d: 3, all: 1, weakAll: 1, r: 1 },
        suonggia: { n: 'Sương giá', g: 'frostleaf', el: 'thuy', c: 1, d: 2, sap: 1, weak: 1, r: 1 },
        suoinguon: { n: 'Suối nguồn', g: 'fountain', el: 'thuy', c: 2, regen: 5, exh: 1, r: 2 },
        bangtam: { n: 'Băng tâm', g: 'iceheart', el: 'thuy', c: 1, blk: 4, weak: 2, r: 1 },
        vonglua: { n: 'Vòng lửa', g: 'firering', el: 'hoa', c: 2, blk: 10, burnAll: 3, r: 1 },
        thieurui: { n: 'Thiêu rụi', g: 'burninghut', el: 'hoa', c: 2, d: 7, all: 1, burnAll: 3, r: 2 },
        luagian: { n: 'Lửa giận', g: 'rageflame', el: 'hoa', c: 1, d: 5, str: 1, self: 2, r: 1 },
        datang: { n: 'Đá tảng', g: 'boulder', el: 'tho', c: 2, d: 9, weak: 2, r: 1 },
        datlun: { n: 'Đất lún', g: 'sinkhole', el: 'tho', c: 1, weakAll: 1, vulnAll: 1, r: 1 },
        giapgai: { n: 'Giáp gai đồng', g: 'spikearmor', el: 'tho', c: 2, blk: 16, thorns: 2, exh: 1, r: 2 },
        tinhtam: { n: 'Tĩnh tâm', g: 'ripple', el: 'vo', c: 1, blk: 3, nextEn: 1, r: 1 },
        thanluc: { n: 'Thần lực', g: 'flexarm', el: 'vo', c: 2, blk: 8, str: 2, exh: 1, r: 2 },
        doanat: { n: 'Dọa nạt', g: 'oni', el: 'vo', c: 1, weakAll: 2, r: 1 },
        chidiem: { n: 'Chỉ điểm', g: 'pointer', el: 'vo', c: 1, vuln: 3, exh: 1, r: 1 },
        buaho: { n: 'Bùa hộ mệnh', g: 'token', el: 'vo', c: 1, regen: 1, blk: 3, r: 1 },
        tichluc: { n: 'Tích lực', g: 'charge', el: 'vo', c: 1, nextEn: 1, draw: 2, exh: 1, r: 2 },
        hamdoa: { n: 'Hăm dọa', g: 'claws', el: 'vo', c: 1, sapAll: 1, blk: 3, r: 2 },
        // thêm đợt 3 (dùng lại hình, khác hành/màu)
        bongkiem: { n: 'Bóng kiếm', g: 'shadowblade', el: 'vo', c: 0, d: 3, pierce: 1, r: 1 },
        daidoi: { n: 'Đâm đôi', g: 'rapier', el: 'kim', c: 1, d: 4, hits: 2, r: 1 },
        loclalac: { n: 'Lốc lá', g: 'whirl', el: 'moc', c: 1, d: 3, all: 1, weakAll: 1, r: 1 },
        diemhoa: { n: 'Điểm hỏa', g: 'matchstick', el: 'hoa', c: 1, burn: 4, r: 1 },
        tuongsat: { n: 'Tường sắt', g: 'wall', el: 'kim', c: 2, blk: 15, r: 1 },
        canhnong: { n: 'Canh nóng', g: 'bowl', el: 'thuy', c: 1, heal: 4, draw: 1, r: 1 },
        dalan: { n: 'Đá lăn', g: 'rollrock', el: 'moc', c: 2, d: 6, all: 1, weakAll: 2, r: 1 },
        kiemco: { n: 'Cổ kiếm', g: 'sword', el: 'tho', c: 3, d: 20, bonusVuln: 10, r: 2 },
        nanhrung: { n: 'Nanh rừng', g: 'tusk', el: 'thuy', c: 1, d: 5, weak: 1, r: 1 },
        suoiam: { n: 'Suối ấm', g: 'spring', el: 'moc', c: 2, heal: 8, regen: 2, r: 2 },
        giobac: { n: 'Gió bấc', g: 'galeslash', el: 'vo', c: 1, d: 3, draw: 1, pierce: 1, r: 1 },
        lualuong: { n: 'Lửa lòng', g: 'flame', el: 'tho', c: 2, d: 7, burn: 3, blk: 4, r: 1 },
        khienbac: { n: 'Khiên bạc', g: 'shield', el: 'kim', c: 1, blk: 6, weak: 1, r: 1 },
        daaotoi: { n: 'Đá ác tối', g: 'darkrock', el: 'hoa', c: 1, d: 5, vuln: 1, r: 1 },
        thanbang: { n: 'Thần băng', g: 'icecluster', el: 'tho', c: 3, d: 12, all: 1, freeze: 1, exh: 1, r: 2 },
        // tìm bài trong chồng rút / nhận lá tạm (lá tạm không thuộc bộ bài, chữ xám)
        boique: { n: 'Bói quẻ', g: 'eye', el: 'vo', c: 1, tutor: 1, exh: 1, blk: 4, r: 1 },
        thinhkinh: { n: 'Thỉnh kinh', g: 'book', el: 'thuy', c: 1, tutor: 2, exh: 1, r: 2 },
        ungbien: { n: 'Ứng biến', g: 'cardtrick', el: 'kim', c: 1, gen: 2, r: 1 },
        binhkhi: { n: 'Kho binh khí', g: 'weaponrack', el: 'tho', c: 1, gen: 2, genT: 'atk', exh: 1, r: 1 },
        haucan: { n: 'Hậu cần', g: 'bag', el: 'moc', c: 1, gen: 2, genT: 'sup', r: 1 },
        kimkhi: { n: 'Kim khí tụ', g: 'gem', el: 'kim', c: 1, gen: 2, genT: 'el', r: 1 },
        mockhi: { n: 'Mộc khí tụ', g: 'sproutorb', el: 'moc', c: 1, gen: 2, genT: 'el', r: 1 },
        thuykhi: { n: 'Thủy khí tụ', g: 'ripple', el: 'thuy', c: 1, gen: 2, genT: 'el', r: 1 },
        hoakhi: { n: 'Hỏa khí tụ', g: 'star', el: 'hoa', c: 1, gen: 2, genT: 'el', r: 1 },
        thokhi: { n: 'Thổ khí tụ', g: 'crystals', el: 'tho', c: 1, gen: 2, genT: 'el', r: 1 },
        // miễn nhiễm hiệu ứng có hại
        kimthan: { n: 'Kim thân', g: 'goldbody', el: 'kim', c: 2, immune: 2, blk: 9, r: 2 },
        buatruta: { n: 'Bùa trừ tà', g: 'amulet', el: 'vo', c: 1, immune: 2, draw: 1, exh: 1, r: 1 },
        // điểm yếu: đòn kế tiếp trúng là chí mạng ×2
        diemhuyet: { n: 'Điểm huyệt', g: 'pointer', el: 'kim', c: 1, crit: 1, draw: 1, r: 1 },
        matung: { n: 'Mắt ưng', g: 'hawk', el: 'moc', c: 1, critAll: 1, r: 1 },
        damlen: { n: 'Đâm lén', g: 'stab', el: 'thuy', c: 1, d: 3, crit: 1, r: 1 },
        tuhuyet: { n: 'Tử huyệt', g: 'rapier', el: 'hoa', c: 2, d: 10, bonusCrit: 10, r: 2 },
        // tiêu hết năng lượng: X = số năng lượng đang có
        cuongdao: { n: 'Cuồng đao', g: 'whirlblade', el: 'kim', c: 0, xc: 1, d: 7, r: 1 },
        luydat: { n: 'Lũy đất', g: 'bunker', el: 'tho', c: 0, xc: 1, blk: 8, r: 1 },
        hoathieu: { n: 'Hỏa thiêu', g: 'firewave', el: 'hoa', c: 0, xc: 1, burnAll: 2, r: 1 },
        muaten: { n: 'Mưa tên', g: 'arrows', el: 'moc', c: 0, xc: 1, d: 5, all: 1, r: 2 },
        tulinh: { n: 'Tụ linh', g: 'spiritorb', el: 'thuy', c: 0, xc: 1, draw: 1, heal: 4, r: 2 },
        lieuchet: { n: 'Liều chết', g: 'scythe', el: 'vo', c: 0, xc: 1, d: 9, r: 2 },
        // linh hoạt: chạm lại thẻ = dùng cho địch, chạm Thạch Sanh = dùng cho bản thân (me)
        khiennem: { n: 'Khiên ném', g: 'throwshield', el: 'kim', c: 1, d: 7, me: { blk: 7 }, r: 1 },
        luathieng: { n: 'Lửa thiêng', g: 'holyfire', el: 'moc', c: 1, burn: 4, me: { heal: 7 }, r: 1 },
        hoagiai: { n: 'Hóa giải', g: 'cleanse', el: 'thuy', c: 1, weak: 2, vuln: 1, me: { immune: 1, draw: 1 }, r: 1 },
        gaiphong: { n: 'Gai phòng', g: 'thornshield', el: 'tho', c: 1, d: 5, pierce: 1, thorns: 2, self: 2, r: 1 },
        dabua: { n: 'Đá bùa', g: 'runestone', el: 'kim', c: 2, d: 14, me: { blk: 13 }, r: 1 },
        tenthan: { n: 'Mũi tên thần', g: 'holyarrow', el: 'vo', c: 1, d: 8, me: { draw: 2 }, r: 2 },
        // tăng trưởng: mỗi lần dùng trong trận tăng chỉ số, hết trận trở lại như cũ
        luyenkiem: { n: 'Luyện kiếm', g: 'forgeblade', el: 'kim', c: 1, d: 5, grow: { d: 2 }, r: 1 },
        tichthuy: { n: 'Tích thủy', g: 'drops3', el: 'thuy', c: 1, blk: 5, grow: { blk: 2 }, r: 1 },
        lualan: { n: 'Lửa lan', g: 'spreadfire', el: 'moc', c: 1, burn: 3, grow: { burn: 2 }, r: 1 },
        reusau: { n: 'Rễ sâu', g: 'roots', el: 'tho', c: 1, heal: 2, blk: 2, grow: { heal: 1, blk: 1 }, r: 1 },
        buaren: { n: 'Búa rèn', g: 'anvilhammer', el: 'hoa', c: 2, d: 10, grow: { d: 3 }, r: 2 },
        // giữ trên tay: lá khác bạn đánh được cộng thêm
        cohieu: { n: 'Cờ hiệu', g: 'banner', el: 'kim', c: 1, d: 4, aura: { atk: 1 }, r: 1 },
        trongtran: { n: 'Trống trận', g: 'wardrum', el: 'hoa', c: 1, d: 3, aura: { atk: 2 }, r: 2 },
        giapky: { n: 'Giáp kỳ lân', g: 'qilinhelm', el: 'tho', c: 1, blk: 4, aura: { blk: 2 }, r: 1 },
        buanhan: { n: 'Bùa nhãn', g: 'eyecharm', el: 'moc', c: 1, draw: 1, aura: { atk: 1, blk: 1 }, r: 2 },
        // LOẠI BỎ (gone): dùng xong mất khỏi bộ bài vĩnh viễn, nên mạnh hơn bài thường
        thienloi: { n: 'Thiên lôi', g: 'thunderbolt', el: 'kim', c: 3, d: 38, all: 1, gone: 1, r: 2 },
        hienhe: { n: 'Hiến tế', g: 'altar', el: 'hoa', c: 1, maxhp: 5, self: 5, draw: 2, gone: 1, r: 2 },
        loctroi: { n: 'Lộc trời', g: 'coinrain', el: 'kim', c: 1, gold: 50, draw: 2, gone: 1, r: 1 },
        truongsinh: { n: 'Đào tiên', g: 'peach', el: 'moc', c: 2, heal: 30, regen: 3, gone: 1, r: 2 },
        phongan: { n: 'Phong ấn', g: 'sealring', el: 'thuy', c: 2, freeze: 1, weak: 3, vuln: 3, gone: 1, r: 2 },
        nuiloket: { n: 'Núi lở', g: 'avalanche', el: 'tho', c: 3, d: 26, all: 1, vulnAll: 3, gone: 1, r: 2 },
        batudan: { n: 'Bất tử đan', g: 'elixir', el: 'vo', c: 2, heal: 35, blk: 15, gone: 1, r: 2 },
        tamphap: { n: 'Tâm pháp', g: 'scroll', el: 'vo', c: 1, en: 1, draw: 1, str: 1, exh: 1, r: 2 },
        // CẤT BÀI: dùng xong phải bỏ lá khác trên tay xuống chồng bỏ (không mất khỏi bộ bài). Chữ "Bỏ bài" tô đỏ như Xoá / Loại bỏ.
        //  disc: chọn 1 lá khác; discR n: ngẫu nhiên n lá; discAll: cả tay. Chỉ số cộng theo mỗi lá bị bỏ: dd (sát thương), ddE (sát thương mỗi năng lượng của lá bỏ),
        //  db (giáp), dh (hồi máu), dBurn (bỏng), dVuln (lộ sơ hở), dDraw (rút bài), dStr (+sức mạnh), dRef (hoàn lại năng lượng bằng năng lượng lá bỏ, tối đa dRef).
        doibai: { n: 'Đổi bài', g: 'swap', el: 'vo', c: 1, draw: 3, discR: 1, r: 1 },
        catdao: { n: 'Cất đao', g: 'sheath', el: 'kim', c: 1, d: 9, discR: 1, r: 1 },
        catkhien: { n: 'Cất khiên', g: 'hangshield', el: 'tho', c: 1, blk: 10, discR: 1, r: 1 },
        quenlo: { n: 'Quên lo', g: 'dandelion', el: 'moc', c: 1, heal: 11, discR: 1, r: 1 },
        nenlua: { n: 'Nén lửa', g: 'jarfire', el: 'hoa', c: 1, burn: 7, discR: 1, r: 2 },
        thaganh: { n: 'Thả gánh', g: 'yoke', el: 'vo', c: 1, draw: 1, en: 1, discR: 1, r: 2 },
        vungtay: { n: 'Vung tay', g: 'swipe', el: 'vo', c: 1, d: 10, discR: 1, r: 1 },
        rubui: { n: 'Rũ bụi', g: 'broom', el: 'thuy', c: 1, blk: 10, discR: 1, r: 1 },
        cuongloan: { n: 'Cuồng loạn', g: 'scratch', el: 'hoa', c: 1, d: 5, str: 1, discR: 1, r: 2 },
        dontay: { n: 'Dọn tay', g: 'sponge', el: 'thuy', c: 2, blk: 6, draw: 2, discAll: 1, db: 2, r: 2 },
        quetsach: { n: 'Quét sạch', g: 'dustpan', el: 'kim', c: 2, all: 1, d: 2, discAll: 1, dd: 5, r: 2 },
        giaubai: { n: 'Giấu bài', g: 'hiddencard', el: 'tho', c: 2, blk: 10, armor: 1, discR: 1, r: 2 },
        // MAY RỦI: luck { p, t, hi, lo }. Xác suất p ra kết quả hi, còn lại ra lo. t chỉ chọn chữ nổi sau khi đánh ('xs' = HÊN!/Xui..., 'tt' = RẤT TỐT!/Tốt); mô tả trên thẻ không ghi nhãn.
        //  Kết quả có thể kèm hại: self (mất máu), selfWeak (mình yếu đuối), selfVuln (mình lộ sơ hở), selfStr (mất sức mạnh), junk (nhận lá Mê hoặc).
        //  Nâng cấp: tăng p thêm 10%, tăng chỉ số hi (×1,25) và lo (+1 đến +2), giảm hại.
        xucxac: { n: 'Đổ xúc xắc', g: 'dice', el: 'vo', c: 1, luck: { p: .3, hi: { d: 14 }, lo: { d: 3 }, t: 'xs' }, r: 1 },
        dongxu: { n: 'Tung đồng xu', g: 'flipcoin', el: 'kim', c: 1, luck: { p: .5, hi: { d: 12 }, lo: { d: 3, self: 2 }, t: 'xs' }, r: 1 },
        lacque: { n: 'Lắc quẻ', g: 'sticks', el: 'moc', c: 1, luck: { p: .5, hi: { str: 3 }, lo: { selfWeak: 1 }, t: 'xs' }, r: 1 },
        phumay: { n: 'Phù may', g: 'clover', el: 'moc', c: 1, luck: { p: .45, hi: { str: 3, blk: 6 }, lo: { selfWeak: 1 }, t: 'xs' }, r: 2 },
        cuocmang: { n: 'Cược mạng', g: 'chips', el: 'hoa', c: 1, luck: { p: .35, hi: { d: 20 }, lo: { d: 4, self: 4 }, t: 'xs' }, r: 1 },
        thexam: { n: 'Thẻ xăm', g: 'slip', el: 'tho', c: 1, luck: { p: .5, hi: { blk: 11 }, lo: { blk: 4 }, t: 'tt' }, r: 1 },
        bocthom: { n: 'Bốc thăm', g: 'lots', el: 'thuy', c: 1, luck: { p: .4, hi: { draw: 3, blk: 2 }, lo: { draw: 1, blk: 2 }, t: 'tt' }, r: 1 },
        locbatngo: { n: 'Lộc bất ngờ', g: 'envelope', el: 'kim', c: 1, luck: { p: .3, hi: { gold: 45, heal: 6 }, lo: { gold: 10, heal: 3 }, t: 'tt' }, r: 1 },
        giolalung: { n: 'Gió lạ', g: 'twister', el: 'thuy', c: 2, all: 1, luck: { p: .35, hi: { d: 14 }, lo: { d: 5 }, t: 'xs' }, r: 1 },
        baydau: { n: 'Bẫy ngẫu hứng', g: 'beartrap', el: 'hoa', c: 1, luck: { p: .4, hi: { burn: 6 }, lo: { burn: 2 }, t: 'tt' }, r: 1 },
        phitieumu: { n: 'Phi tiêu mù', g: 'dartboard', el: 'kim', c: 1, luck: { p: .4, hi: { d: 8, vuln: 3 }, lo: { d: 2, selfWeak: 1 }, t: 'xs' }, r: 1 },
        linhcam: { n: 'Linh cảm', g: 'crystalball', el: 'vo', c: 1, luck: { p: .4, hi: { en: 2 }, lo: { draw: 1, blk: 4 }, t: 'tt' }, r: 2 },
        thanmay: { n: 'Thần may mắn', g: 'horseshoe', el: 'moc', c: 3, luck: { p: .55, hi: { str: 4, heal: 12, blk: 12 }, lo: { selfVuln: 2, blk: 8 }, t: 'xs' }, r: 2 },
        vando: { n: 'Vận đỏ', g: 'lantern', el: 'vo', c: 2, luck: { p: .5, hi: { maxhp: 8, str: 2 }, lo: { maxhp: 3, heal: 8 }, t: 'tt' }, gone: 1, r: 2 },
        cuoclang: { n: 'Cược cả làng', g: 'hut', el: 'hoa', c: 1, luck: { p: .25, hi: { d: 32 }, lo: { d: 2, junk: 1 }, t: 'xs' }, r: 2 },
        // BÀI 0 NĂNG LƯỢNG: có hiệu ứng nhưng nhẹ (khoảng 3 điểm sức mạnh), để dùng chen vào lượt, tạo chuỗi tương sinh hoặc làm mồi cho bài Cất bài.
        bungtay: { n: 'Búng ngón', g: 'flick', el: 'kim', c: 0, d: 1, vuln: 1, exh: 1, r: 1 },
        hitho: { n: 'Hít thở', g: 'breath', el: 'moc', c: 0, blk: 2, heal: 1, r: 1 },
        chamlua: { n: 'Châm lửa', g: 'candle', el: 'hoa', c: 0, d: 1, burn: 2, r: 1 },
        lieunhin: { n: 'Liếc nhìn', g: 'binocs', el: 'vo', c: 0, draw: 1, r: 1 },
        giugiap: { n: 'Giữ thế', g: 'sandbag', el: 'tho', c: 0, blk: 3, r: 1 },
        got: { n: 'Gọt gỗ', g: 'whittle', el: 'moc', c: 0, str: 2, self: 1, exh: 1, r: 1 },
        nhomlua: { n: 'Nhóm lửa', g: 'campfire', el: 'hoa', c: 0, en: 1, self: 1, r: 1 },
        batchuoc: { n: 'Bắt chước', g: 'mask', el: 'vo', c: 0, gen: 1, r: 1 },
        gaitam: { n: 'Gai tạm', g: 'cactus', el: 'tho', c: 0, thorns: 2, self: 1, exh: 1, r: 1 },
        tichy: { n: 'Tích ý', g: 'hourglass', el: 'vo', c: 0, nextEn: 1, self: 2, r: 1 },
        thuthap: { n: 'Thu nhặt', g: 'purse', el: 'kim', c: 0, gold: 40, gone: 1, r: 1 },
        phaobong: { n: 'Pháo bông', g: 'cracker', el: 'hoa', c: 0, all: 1, d: 2, r: 1 },
        loinhan: { n: 'Lời nhắn', g: 'paperplane', el: 'thuy', c: 0, draw: 3, self: 1, discR: 1, r: 1 },
        xoso: { n: 'Xổ số', g: 'lotto', el: 'vo', c: 0, luck: { p: .5, hi: { d: 5 }, lo: { d: 1 }, t: 'xs' }, r: 1 },
        vutbo: { n: 'Vứt bỏ', g: 'trashbin', el: 'tho', c: 0, d: 6, discR: 1, r: 1 },
        // BÀI 4 NĂNG LƯỢNG: tốn cả lượt nên rất mạnh, mỗi lá định hướng một lối xây bộ bài (quét diện rộng, giáp cứng, bỏng, đóng băng, sức mạnh, rút bài, may rủi, cất bài).
        longvuong: { n: 'Long vương nổi giận', g: 'trident', el: 'thuy', c: 4, all: 1, d: 14, vulnAll: 2, weakAll: 3, r: 2 },
        thienhoa: { n: 'Thiên hỏa', g: 'meteor', el: 'hoa', c: 4, all: 1, d: 11, burnAll: 9, r: 2 },
        thietbich: { n: 'Thiết bích', g: 'portcullis', el: 'kim', c: 4, blk: 28, armor: 2, r: 2 },
        hoisinh: { n: 'Hồi sinh', g: 'egg', el: 'moc', c: 4, heal: 50, regen: 3, maxhp: 6, gone: 1, r: 2 },
        bangha: { n: 'Băng hà', g: 'iceberg', el: 'thuy', c: 4, all: 1, d: 16, vulnAll: 1, weakAll: 2, freeze: 1, exh: 1, r: 2 },
        cuongno: { n: 'Cuồng nộ', g: 'brokenchain', el: 'hoa', c: 4, d: 20, str: 6, self: 2, exh: 1, r: 2 },
        vantuong: { n: 'Vạn tượng', g: 'mandala', el: 'vo', c: 4, d: 10, blk: 10, draw: 3, en: 1, r: 2 },
        phanthan: { n: 'Phân thân', g: 'clones', el: 'kim', c: 4, d: 5, hits: 5, pierce: 1, vuln: 2, r: 2 },
        diaoai: { n: 'Địa lao', g: 'cage', el: 'tho', c: 4, all: 1, d: 15, vulnAll: 3, weakAll: 3, freeze: 1, gone: 1, r: 2 },
        nhatcuoi: { n: 'Nhát cuối', g: 'guillotine', el: 'kim', c: 4, d: 32, pierce: 1, r: 1 },
        thanmoc: { n: 'Thần mộc', g: 'bonsai', el: 'moc', c: 4, heal: 10, thorns: 3, regen: 5, exh: 1, r: 2 },
        canhbac: { n: 'Canh bạc lớn', g: 'slot', el: 'vo', c: 4, all: 1, luck: { p: .45, hi: { d: 50 }, lo: { d: 10, self: 5 }, t: 'xs' }, r: 2 },
        baobai: { n: 'Bão bài', g: 'shredder', el: 'vo', c: 4, all: 1, d: 6, blk: 10, discAll: 1, dd: 6, dDraw: 1, r: 2 },
        thiensat: { n: 'Thiên sát', g: 'volcano', el: 'hoa', c: 4, all: 1, d: 50, burnAll: 8, gone: 1, r: 2 },
        thanhtri: { n: 'Thành trì', g: 'castle', el: 'tho', c: 4, blk: 30, r: 1 },
        // BÀI 3 NĂNG LƯỢNG: mạnh vừa phải, mỗi lá một lối chơi (nhiều đòn, giáp gai, hồi máu, quét diện rộng, rút bài, may rủi, cất bài, tăng trưởng, giữ trên tay).
        quatsat: { n: 'Quạt sắt', g: 'ironfan', el: 'kim', c: 3, d: 7, hits: 3, vuln: 1, r: 1 },
        mocgiap: { n: 'Mộc giáp', g: 'treestump', el: 'moc', c: 3, blk: 14, thorns: 2, regen: 1, r: 1 },
        thuyngoc: { n: 'Thủy ngọc', g: 'oyster', el: 'thuy', c: 3, blk: 10, heal: 12, draw: 1, r: 2 },
        hoaluan: { n: 'Hỏa luân', g: 'firewheel', el: 'hoa', c: 3, all: 1, d: 10, burnAll: 3, weakAll: 1, r: 2 },
        thotran: { n: 'Thổ trận', g: 'stonecircle', el: 'tho', c: 3, blk: 12, weakAll: 2, thorns: 2, r: 2 },
        vohanh: { n: 'Vô hành quyết', g: 'taiji', el: 'vo', c: 3, d: 6, blk: 8, draw: 2, en: 1, r: 2 },
        kiemvu: { n: 'Kiếm vũ', g: 'ribbon', el: 'kim', c: 3, d: 3, hits: 7, vuln: 2, r: 2 },
        satphat: { n: 'Sát phạt', g: 'bloodmoon', el: 'hoa', c: 3, d: 65, pierce: 1, self: 6, gone: 1, r: 2 },
        phucsinh: { n: 'Phục sinh', g: 'waterlily', el: 'moc', c: 3, heal: 12, str: 2, regen: 2, exh: 1, r: 2 },
        vongquay: { n: 'Vòng quay may mắn', g: 'wheelfortune', el: 'vo', c: 3, luck: { p: .5, hi: { en: 4, str: 2 }, lo: { blk: 10, draw: 1 }, t: 'tt' }, r: 2 },
        tungbai: { n: 'Tung bài', g: 'confetti', el: 'thuy', c: 3, all: 1, d: 5, discAll: 1, dd: 3, dDraw: 2, r: 2 },
        doatkhi: { n: 'Đoạt khí', g: 'bat', el: 'hoa', c: 3, all: 1, d: 8, sapAll: 2, r: 2 },
        lorenkiem: { n: 'Lò rèn kiếm', g: 'furnace', el: 'kim', c: 3, d: 18, grow: { d: 4 }, r: 2 },
        ngocan: { n: 'Ngọc ấn', g: 'seal', el: 'tho', c: 3, blk: 18, aura: { atk: 2, blk: 2 }, r: 2 },
        giangbay: { n: 'Giăng bẫy', g: 'web', el: 'thuy', c: 3, d: 12, crit: 2, r: 1 },
        // ===== BÀI MỚI (cơ chế mới: bạo kích cc, đánh ngẫu nhiên rh, mù blind, ở lại keep, ...) =====
        batkich: { n: 'Nhát bạo kích', g: 'sword', el: 'kim', c: 1, d: 7, cc: .5, r: 1 },
        mua: { n: 'Vạn tiễn tề phát', g: 'arrowrain', el: 'kim', c: 3, d: 5, hits: 5, rh: 1, r: 1 },
        dongloc: { n: 'Đồng lộc', g: 'coin', el: 'kim', c: 2, d: 8, en: 1, r: 1 },
        batmu: { n: 'Vốc cát', g: 'sand', el: 'tho', c: 1, d: 5, blind: 1, r: 1 },
        daitang: { n: 'Chùy đại tướng', g: 'mace', el: 'tho', c: 3, d: 28, keep: 1, r: 1 },
        // --- bài mới: KIM ---
        kmanhgay: { n: 'Mảnh gươm gãy', g: 'brokenblade', el: 'kim', c: 0, d: 4, eth: 1, r: 1 },
        kchotsac: { n: 'Nhát chốt', g: 'lastblade', el: 'kim', c: 1, d: 5, fin: 7, r: 1 },
        kghimtieu: { n: 'Ghim tiêu', g: 'pindart', el: 'kim', c: 1, d: 3, mark: 2, r: 1 },
        kduckhuon: { n: 'Đúc khuôn', g: 'mold', el: 'kim', c: 1, copy: 1, r: 1 },
        kliemgat: { n: 'Liềm gặt lúa', g: 'sickle', el: 'kim', c: 1, d: 4, exec: 25, r: 2 },
        knoimach: { n: 'Nối mạch kim', g: 'goldvein', el: 'kim', c: 1, d: 5, chainEl: 'tho', r: 1 },
        kxetoac: { n: 'Xé toạc', g: 'ripclaw', el: 'kim', c: 2, d: 6, eatVuln: 6, r: 2 },
        kdaotruyna: { n: 'Lệnh truy nã', g: 'wanted', el: 'kim', c: 2, d: 11, bounty: 25, r: 1 },
        kneembac: { n: 'Ném bạc', g: 'silverthrow', el: 'kim', c: 2, d: 10, perGold: 8, r: 1 },
        kkiemnhip: { n: 'Kiếm theo nhịp', g: 'rhythmblade', el: 'kim', c: 2, d: 5, perPlay: 4, r: 1 },
        kbuockiem: { n: 'Bước kiếm', g: 'swordstep', el: 'kim', c: 2, d: 6, dodge: 1, r: 1 },
        kchuongdong: { n: 'Chuông đồng vang', g: 'bronzebell', el: 'kim', c: 3, bomb: { t: 1, d: 22, all: 1 }, r: 1 },
        kdaibang: { n: 'Đại bàng cắp mắt', g: 'eagle', el: 'kim', c: 3, all: 1, d: 10, blindAll: 1, r: 2 },
        khonkiem: { n: 'Hồn kiếm', g: 'swordspirit', el: 'kim', c: 3, d: 14, perExh: 6, r: 2 },
        kthoren: { n: 'Thợ rèn thần tốc', g: 'smithhand', el: 'kim', c: 3, d: 14, free: 2, r: 2 },
        kluoikep: { n: 'Song đao bạo kích', g: 'twinblades', el: 'kim', c: 3, d: 8, hits: 2, cc: .5, r: 1 },
        kvankiem: { n: 'Vạn kiếm quy tông', g: 'swordswarm', el: 'kim', c: 4, d: 4, hits: 9, rh: 1, r: 2 },
        ktramlong: { n: 'Trảm long đao', g: 'dragonblade', el: 'kim', c: 4, d: 24, lowHp: 18, r: 2 },
        // --- bài mới: MỘC ---
        mnuhoa: { n: 'Nụ hoa sắp nở', g: 'bud', el: 'moc', c: 0, free: 1, r: 1 },
        mtrobon: { n: 'Tro bón ruộng', g: 'ashpile', el: 'moc', c: 0, chainEl: 'hoa', r: 1 },
        mphanhoa: { n: 'Phấn hoa dẫn ong', g: 'pollen', el: 'moc', c: 1, d: 3, mark: 2, r: 1 },
        mlieurui: { n: 'Liễu rủ', g: 'willow', el: 'moc', c: 1, dodge: 1, exh: 1, r: 1 },
        mlotxac: { n: 'Rắn lột xác', g: 'snakeskin', el: 'moc', c: 1, heal: 2, redraw: 1, purge: 1, r: 1 },
        mquachin: { n: 'Quả cuối mùa', g: 'ripefruit', el: 'moc', c: 1, d: 3, fin: 12, keep: 1, r: 1 },
        mnhandoi: { n: 'Mầm sinh đôi', g: 'twinsprout', el: 'moc', c: 1, heal: 2, copy: 1, r: 2 },
        mhoruoi: { n: 'Hổ rình mồi', g: 'tiger', el: 'moc', c: 2, d: 9, lowHp: 8, r: 1 },
        mquano: { n: 'Quả nổ bồ hòn', g: 'podbomb', el: 'moc', c: 2, bomb: { t: 2, d: 20 }, r: 1 },
        mnapam: { n: 'Cây nắp ấm', g: 'pitcher', el: 'moc', c: 2, d: 9, eatVuln: 5, r: 2 },
        mbayong: { n: 'Bầy ong rừng', g: 'bees', el: 'moc', c: 2, d: 4, hits: 5, rh: 1, r: 1 },
        mbaotu: { n: 'Bào tử độc', g: 'spores', el: 'moc', c: 2, burn: 6, spread: 1, r: 2 },
        mvuotgau: { n: 'Vuốt gấu rừng', g: 'bearpaw', el: 'moc', c: 3, d: 9, hits: 2, cc: .5, r: 1 },
        mquynh: { n: 'Quỳnh nở đêm', g: 'nightbloom', el: 'moc', c: 3, heal: 15, draw: 3, eth: 1, r: 1 },
        mkhi: { n: 'Khỉ chuyền cành', g: 'monkey', el: 'moc', c: 3, d: 16, perPlay: 4, r: 2 },
        mmucchoi: { n: 'Gốc mục nảy chồi', g: 'stumpsprout', el: 'moc', c: 3, d: 12, heal: 3, perExh: 4, r: 2 },
        mvoi: { n: 'Voi rừng xông trận', g: 'elephant', el: 'moc', c: 4, d: 32, exec: 25, bounty: 20, r: 2 },
        msuongmu: { n: 'Sương mù rừng già', g: 'fog', el: 'moc', c: 4, all: 1, d: 9, heal: 6, blindAll: 3, r: 2 },
        // --- bài mới: THỦY ---
        tsongngam: { n: 'Sóng ngầm', g: 'undertow', el: 'thuy', c: 0, blk: 1, chainEl: 'kim', r: 1 },
        tmucphun: { n: 'Mực phun mù', g: 'inksquid', el: 'thuy', c: 1, d: 2, blind: 2, r: 1 },
        tphaotieu: { n: 'Phao tiêu', g: 'buoy', el: 'thuy', c: 1, d: 3, mark: 2, r: 1 },
        tluotsong: { n: 'Lướt sóng', g: 'surfboard', el: 'thuy', c: 2, draw: 1, dodge: 1, r: 1 },
        tgoinuoc: { n: 'Gội nước thiêng', g: 'washbasin', el: 'thuy', c: 1, blk: 6, purge: 1, r: 1 },
        tsongcuoi: { n: 'Con sóng cuối', g: 'lastwave', el: 'thuy', c: 1, d: 4, fin: 8, r: 1 },
        tthuyenchai: { n: 'Thuyền chài', g: 'fishboat', el: 'thuy', c: 2, blk: 7, free: 2, r: 1 },
        tsongdoi: { n: 'Sóng dội', g: 'echoshell', el: 'thuy', c: 2, blk: 10, copy: 1, r: 2 },
        tdongxiet: { n: 'Dòng xiết', g: 'rapids', el: 'thuy', c: 2, d: 6, perPlay: 3, r: 1 },
        tthuyloi: { n: 'Thủy lôi', g: 'seamine', el: 'thuy', c: 2, bomb: { t: 3, d: 24 }, r: 1 },
        tvongxoay: { n: 'Vòng xoáy Thủy Tề', g: 'maelstrom', el: 'thuy', c: 2, blk: 9, redraw: 2, r: 2 },
        thaidang: { n: 'Ngọn hải đăng', g: 'lighthouse', el: 'thuy', c: 3, blk: 16, dodge: 1, keep: 1, r: 2 },
        ttrieucuong: { n: 'Triều cường', g: 'tidebore', el: 'thuy', c: 3, all: 1, d: 12, blk: 10, eth: 1, r: 2 },
        tbienmu: { n: 'Biển sương mù', g: 'seafog', el: 'thuy', c: 3, blk: 10, blindAll: 2, r: 1 },
        tcachep: { n: 'Cá chép hóa rồng', g: 'carpdragon', el: 'thuy', c: 3, d: 6, hits: 3, cc: .5, r: 2 },
        tdancanhay: { n: 'Đàn cá nhảy', g: 'leapfish', el: 'thuy', c: 3, d: 5, hits: 6, rh: 1, r: 1 },
        tthuytinh: { n: 'Thủy Tinh dâng nước', g: 'risingflood', el: 'thuy', c: 4, blk: 8, bomb: { t: 2, d: 30, all: 1 }, r: 2 },
        tlongcung: { n: 'Long cung kết giới', g: 'palace', el: 'thuy', c: 4, blk: 12, blindAll: 2, dodge: 1, r: 2 },
        // --- bài mới: HỎA ---
        hpaotep: { n: 'Pháo tép', g: 'petard', el: 'hoa', c: 0, bomb: { t: 1, d: 5 }, r: 1 },
        hpaogiao: { n: 'Pháo giao thừa', g: 'firestring', el: 'hoa', c: 1, d: 3, perPlay: 2, r: 1 },
        hdaulan: { n: 'Chai dầu lan lửa', g: 'oilflask', el: 'hoa', c: 1, burn: 3, spread: 1, r: 1 },
        hpaosang: { n: 'Pháo sáng', g: 'flare', el: 'hoa', c: 1, d: 3, mark: 2, r: 1 },
        hthoibe: { n: 'Thổi bễ', g: 'bellows', el: 'hoa', c: 1, draw: 1, free: 1, r: 1 },
        htruyenlua: { n: 'Truyền lửa', g: 'torchrelay', el: 'hoa', c: 1, blk: 2, copy: 1, r: 2 },
        hkhoipao: { n: 'Khói pháo mù mịt', g: 'smoke', el: 'hoa', c: 2, burnAll: 2, blindAll: 2, r: 1 },
        hhoatien: { n: 'Hỏa tiễn đôi', g: 'rocket', el: 'hoa', c: 2, d: 5, hits: 2, cc: .6, r: 1 },
        hpaohoa: { n: 'Pháo hoa rực trời', g: 'fireworks', el: 'hoa', c: 2, all: 1, d: 9, eth: 1, r: 1 },
        htrotan: { n: 'Tro tàn bùng lại', g: 'ashes', el: 'hoa', c: 2, d: 8, perExh: 4, r: 2 },
        hlogom: { n: 'Lò gốm', g: 'kiln', el: 'hoa', c: 2, d: 9, chainEl: 'tho', r: 1 },
        hbomtre: { n: 'Ống tre nổ', g: 'bamboopop', el: 'hoa', c: 3, burnAll: 3, bomb: { t: 1, d: 16, all: 1 }, r: 1 },
        hdottrai: { n: 'Đốt trại giặc', g: 'campburn', el: 'hoa', c: 3, all: 1, d: 15, bounty: 15, r: 2 },
        hbuanung: { n: 'Búa nung đỏ', g: 'redhammer', el: 'hoa', c: 3, d: 18, execHp: 30, r: 2 },
        hthangthien: { n: 'Pháo thăng thiên', g: 'skyrocket', el: 'hoa', c: 3, d: 15, fin: 14, r: 1 },
        hnungchay: { n: 'Nung chảy', g: 'crucible', el: 'hoa', c: 3, d: 12, eatVuln: 6, r: 2 },
        hthienphao: { n: 'Thiên pháo đại hội', g: 'cannon', el: 'hoa', c: 4, burnAll: 3, bomb: { t: 1, d: 30, all: 1 }, r: 2 },
        hlieumanh: { n: 'Ôm pháo xông trận', g: 'fusefist', el: 'hoa', c: 4, d: 38, self: 3, lowHp: 14, r: 2 },
        // --- bài mới: THỔ ---
        ochotda: { n: 'Hòn đá chốt', g: 'pebble', el: 'tho', c: 0, d: 2, fin: 4, r: 1 },
        ococmoc: { n: 'Cọc mốc', g: 'stake', el: 'tho', c: 1, d: 3, mark: 2, r: 1 },
        onauhang: { n: 'Náu hang', g: 'cave', el: 'tho', c: 1, blk: 3, dodge: 1, exh: 1, r: 1 },
        odatreo: { n: 'Đá treo vách', g: 'cliff', el: 'tho', c: 1, bomb: { t: 2, d: 11 }, r: 1 },
        odalap: { n: 'Lấp hố', g: 'pile', el: 'tho', c: 1, d: 4, exec: 10, r: 2 },
        ologom: { n: 'Lò nung gạch', g: 'brickoven', el: 'tho', c: 1, blk: 5, chainEl: 'hoa', r: 1 },
        obuimu: { n: 'Bão cát', g: 'sandstorm', el: 'tho', c: 2, all: 1, d: 5, blindAll: 1, r: 1 },
        othachbi: { n: 'Bia đá canh làng', g: 'stele', el: 'tho', c: 2, blk: 13, thorns: 1, keep: 1, r: 1 },
        otantich: { n: 'Tàn tích cổ thành', g: 'ruins', el: 'tho', c: 2, d: 9, perExh: 3, r: 2 },
        ochaygia: { n: 'Chày giã gạo', g: 'pestle', el: 'tho', c: 2, d: 9, lowHp: 10, r: 1 },
        odapluy: { n: 'Đắp lũy khẩn', g: 'shovel', el: 'tho', c: 2, blk: 8, free: 2, r: 1 },
        odatthieng: { n: 'Đất thiêng', g: 'shrine', el: 'tho', c: 3, blk: 12, heal: 8, purge: 1, r: 1 },
        obotran: { n: 'Bố trận mới', g: 'blueprint', el: 'tho', c: 3, blk: 19, redraw: 2, r: 2 },
        ocuocchim: { n: 'Cuốc đào vàng', g: 'pickaxe', el: 'tho', c: 3, d: 7, hits: 3, bounty: 25, r: 1 },
        odoinui: { n: 'Dời non lấp biển', g: 'movemount', el: 'tho', c: 3, all: 1, d: 18, eth: 1, r: 2 },
        oroisat: { n: 'Roi sắt Thánh Gióng', g: 'ironrod', el: 'tho', c: 3, d: 11, hits: 2, cc: .5, r: 2 },
        osontinh: { n: 'Sơn Tinh dựng núi', g: 'peak', el: 'tho', c: 4, blk: 28, thorns: 1, dodge: 2, exh: 1, r: 2 },
        odanbinh: { n: 'Dân binh xông trận', g: 'villagers', el: 'tho', c: 4, d: 30, perPlay: 5, r: 2 },
        // --- bài mới: VÔ HÀNH ---
        vxautien: { n: 'Xâu tiền', g: 'coinstring', el: 'vo', c: 0, d: 1, perGold: 25, r: 1 },
        vthoico: { n: 'Chớp thời cơ', g: 'chronometer', el: 'vo', c: 0, free: 1, eth: 1, r: 1 },
        vdaohaitac: { n: 'Đao hải tặc', g: 'cutlass', el: 'vo', c: 1, d: 5, bounty: 40, r: 1 },
        vlatkeo: { n: 'Lật kèo', g: 'flipcards', el: 'vo', c: 1, blk: 4, redraw: 1, r: 1 },
        vvetnhai: { n: 'Vẹt nhại', g: 'parrot', el: 'vo', c: 1, blk: 2, copy: 1, r: 2 },
        vlotay: { n: 'Lót tay', g: 'bribe', el: 'vo', c: 1, blk: 4, free: 1, exh: 1, r: 1 },
        vcaukhi: { n: 'Cầu khỉ', g: 'monkeybridge', el: 'vo', c: 1, blk: 1, draw: 1, chainEl: 'moc', r: 1 },
        vbuachot: { n: 'Búa chốt', g: 'gavel', el: 'vo', c: 1, d: 4, fin: 8, keep: 1, r: 1 },
        vnuocbuoi: { n: 'Nước lá bưởi', g: 'pomelo', el: 'vo', c: 2, blk: 8, heal: 4, purge: 1, r: 1 },
        vlienhoan: { n: 'Liên hoàn kế', g: 'chainlinks', el: 'vo', c: 2, d: 7, perPlay: 5, r: 2 },
        vtiengvong: { n: 'Tiếng vọng', g: 'soulwisp', el: 'vo', c: 2, d: 7, perExh: 3, r: 1 },
        vchaylang: { n: 'Chạy làng', g: 'footprints', el: 'vo', c: 2, draw: 1, dodge: 1, r: 1 },
        vmocau: { n: 'Móc câu', g: 'hook', el: 'vo', c: 2, d: 6, hits: 2, mark: 2, r: 2 },
        vluoivet: { n: 'Lưới vét', g: 'fishnet', el: 'vo', c: 2, d: 7, lowHp: 6, exec: 20, bounty: 30, r: 2 },
        vruongbau: { n: 'Rương châu báu', g: 'chest', el: 'vo', c: 3, d: 16, perGold: 8, bounty: 40, exh: 1, r: 1 },
        vxocdia: { n: 'Xóc đĩa', g: 'diceplate', el: 'vo', c: 3, d: 6, hits: 4, rh: 1, cc: .4, r: 2 },
        vchuoingoc: { n: 'Chuỗi ngọc', g: 'beadstring', el: 'vo', c: 3, all: 1, d: 8, blk: 6, draw: 2, chainEl: 'kim', r: 1 },
        vhupao: { n: 'Hũ pháo', g: 'powderkeg', el: 'vo', c: 3, blindAll: 1, bomb: { t: 2, d: 19, all: 1 }, r: 2 },
        vkhobau: { n: 'Bản đồ kho báu', g: 'treasuremap', el: 'vo', c: 3, draw: 3, en: 1, gold: 70, eth: 1, exh: 1, r: 2 },
        vthuyenrong: { n: 'Thuyền rồng', g: 'longboat', el: 'vo', c: 4, all: 1, d: 12, blk: 10, draw: 2, free: 1, r: 2 },
        // ===== BÀI NGẪU NHIÊN: rr = khoảng chỉ số tung mỗi lần dùng (nhận từ a đến b), rx = một trong nhiều hiệu ứng, chia đều =====
        //  Chỉ số kỳ vọng nhỉnh hơn mặt bằng thẻ thường cùng năng lượng khoảng 5-10% để bù cho độ may rủi.
        rngiot: { n: 'Hạt giống lạ', g: 'r_giot', el: 'moc', c: 0, rr: { heal: [2, 6] }, r: 1 },
        rnda: { n: 'Đá ném bừa', g: 'r_da', el: 'tho', c: 0, rr: { d: [1, 6] }, r: 1 },
        rnque: { n: 'Quẻ nhỏ', g: 'r_que', el: 'vo', c: 0, rx: [{ blk: 3 }, { d: 4 }, { heal: 4 }], r: 1 },
        rntui: { n: 'Giáp may rủi', g: 'r_tui', el: 'tho', c: 1, rr: { blk: [4, 13] }, r: 1 },
        rnkiem: { n: 'Nhát chém liều', g: 'r_kiem', el: 'kim', c: 1, rr: { d: [2, 16] }, r: 1 },
        rnnuoc: { n: 'Mạch nước ngầm', g: 'r_nuoc', el: 'thuy', c: 1, rr: { heal: [5, 14] }, r: 1 },
        rnlua: { n: 'Ném đuốc xa', g: 'r_lua', el: 'hoa', c: 1, rr: { burn: [2, 5] }, r: 1 },
        rnbai: { n: 'Rút thăm trúng', g: 'r_bai', el: 'vo', c: 1, blk: 3, rr: { draw: [1, 3] }, r: 1 },
        rncung: { n: 'Cung thủ say', g: 'r_cung', el: 'kim', c: 2, rr: { d: [5, 28] }, r: 2 },
        rngio: { n: 'Cơn lốc bất chợt', g: 'r_gio', el: 'moc', c: 2, all: 1, weakAll: 1, rr: { d: [4, 10] }, r: 2 },
        rngiap: { n: 'Áo giáp chắp vá', g: 'r_giap', el: 'tho', c: 2, thorns: 1, rr: { blk: [6, 22] }, r: 2 },
        rndan: { n: 'Đàn lạc điệu', g: 'r_dan2', el: 'thuy', c: 2, rx: [{ blk: 17 }, { d: 17 }, { heal: 19 }], r: 2 },
        rnbao: { n: 'Bão tố bất định', g: 'r_bao', el: 'thuy', c: 3, all: 1, vulnAll: 1, rr: { d: [5, 19] }, r: 2 },
        rnhoang: { n: 'Phước họa khó lường', g: 'r_hoang', el: 'vo', c: 3, rx: [{ blk: 26 }, { d: 27 }, { heal: 25, draw: 1 }], r: 2 },
        rnquat: { n: 'Quạt thần', g: 'r_quat', el: 'moc', c: 3, draw: 1, rr: { str: [1, 4], blk: [6, 16] }, r: 2 },
        rndiem: { n: 'Điểm hỏa liều', g: 'r_diem', el: 'hoa', c: 3, rr: { burnAll: [3, 7] }, r: 2 },
        rnlong: { n: 'Rồng thức giấc', g: 'r_long2', el: 'hoa', c: 4, all: 1, burnAll: 2, rr: { d: [10, 32] }, r: 2 },
        rntroi: { n: 'Ván cược trời', g: 'r_troi', el: 'vo', c: 4, rx: [{ d: 38, pierce: 1 }, { all: 1, d: 24 }, { blk: 30, heal: 12 }], r: 2 },
        rnphuc: { n: 'Phúc lộc trời cho', g: 'r_phuc', el: 'vo', c: 4, draw: 2, rr: { heal: [10, 40], blk: [6, 18] }, r: 2 },
        // ===== BÀI ĐỘC BẢN (sp): chỉ có ở Cửa hàng bí ẩn và kỳ ngộ, không rơi ở trận đánh, chợ phiên hay bài sinh ra =====
        //  Chỉ số vượt thẻ thường cùng mức năng lượng: 0 NL +10%, 1 NL +15%, 2 NL +20%, 3 NL +25%, 4 NL +30% (đối chiếu bằng tool bảng điểm chuẩn).
        spcom: { n: 'Hạt cơm thần', g: 'sp_com', el: 'moc', c: 0, heal: 2, blk: 2, sp: 1, r: 2 },
        spdan: { n: 'Tiếng đàn Thạch Sanh', g: 'sp_dan', el: 'thuy', c: 0, weak: 1, heal: 1, sp: 1, r: 2 },
        splua: { n: 'Tàn lửa đom đóm', g: 'sp_lua', el: 'hoa', c: 0, d: 1, burn: 2, sp: 1, r: 2 },
        spten: { n: 'Mũi tên Cao Lỗ', g: 'sp_ten', el: 'kim', c: 1, d: 8, pierce: 1, sp: 1, r: 2 },
        spkhien: { n: 'Khiên ngọc Mị Châu', g: 'sp_khien', el: 'tho', c: 1, blk: 6, thorns: 1, sp: 1, r: 2 },
        spnuoc: { n: 'Nước thần Lạc Long', g: 'sp_nuoc', el: 'thuy', c: 1, heal: 7, draw: 1, sp: 1, r: 2 },
        spchuy: { n: 'Chùy sắt Phù Đổng', g: 'sp_chuy', el: 'kim', c: 2, d: 17, pierce: 1, sp: 1, r: 2 },
        spmua: { n: 'Mưa lửa Sơn Tinh', g: 'sp_mua', el: 'hoa', c: 2, d: 5, all: 1, burnAll: 3, sp: 1, r: 2 },
        spchi: { n: 'Linh chi Thủy Tề', g: 'sp_chi', el: 'moc', c: 2, heal: 10, blk: 6, regen: 1, sp: 1, r: 2 },
        sptrong: { n: 'Trống đồng Âu Lạc', g: 'sp_trong', el: 'kim', c: 3, d: 13, all: 1, weakAll: 2, sp: 1, r: 2 },
        spgiap: { n: 'Giáp sắt Thánh Gióng', g: 'sp_giap', el: 'tho', c: 3, blk: 25, thorns: 2, sp: 1, r: 2 },
        sprua: { n: 'Kim Quy hiển linh', g: 'sp_rua', el: 'thuy', c: 3, d: 21, draw: 2, en: 1, sp: 1, r: 2 },
        splong: { n: 'Long Quân tái thế', g: 'sp_long', el: 'thuy', c: 4, d: 22, all: 1, vulnAll: 2, sp: 1, r: 2 },
        spphuoc: { n: 'Ngọc Hoàng ban phước', g: 'sp_phuoc', el: 'vo', c: 4, heal: 30, blk: 15, regen: 2, sp: 1, r: 2 },
        spsam: { n: 'Sấm Thiên Lôi', g: 'sp_sam', el: 'kim', c: 4, d: 40, pierce: 1, weak: 2, sp: 1, r: 2 },
        // ===== BÀI KÍCH HOẠT KHI RÚT (dr): tự phát hiệu ứng ngay khi được rút lên tay, không đánh được (chiếm một chỗ trên tay đến hết lượt) =====
        //  Mỗi lá một lõi riêng. Phổ thông ~ một lá 1 năng lượng yếu, hiếm ~ một lá 2 năng lượng, vì không tốn năng lượng nhưng chiếm chỗ trên tay.
        // --- bài mới 12/2026: lấp chỗ thiếu của hành Hỏa (bỏng không tự mất máu), thẻ thường giá 4 và thẻ theo truyện Thạch Sanh ---
        hlorenlua: { n: 'Lò rèn lửa', g: 'c_lorenlua', el: 'hoa', c: 1, d: 6, burn: 3, r: 1 },
        hthieurung: { n: 'Thiêu rừng', g: 'c_thieurung', el: 'hoa', c: 2, burnAll: 4, blk: 5, r: 1 },
        htanlua: { n: 'Than hồng', g: 'c_thanhong', el: 'hoa', c: 0, burn: 3, exh: 1, r: 1 },
        hthanhlua: { n: 'Thành lửa', g: 'c_thanhlua', el: 'hoa', c: 4, blk: 18, burnAll: 6, r: 1 },
        mrungxanh: { n: 'Rừng thiêng', g: 'c_rungthieng', el: 'moc', c: 4, heal: 8, regen: 4, blk: 12, r: 1 },
        mgocda: { n: 'Gốc đa che chở', g: 'c_gocda', el: 'moc', c: 1, blk: 4, regen: 1, r: 1 },
        vbuaxa: { n: 'Búa xả củi', g: 'c_buaxa', el: 'vo', c: 2, d: 16, weak: 1, r: 1 },
        kcungvang: { n: 'Mũi tên vàng', g: 'c_tenvang', el: 'kim', c: 2, d: 8, hits: 2, pierce: 1, vuln: 2, r: 2 },
        ttiengdan: { n: 'Khúc đàn hàng binh', g: 'c_khucdan', el: 'thuy', c: 2, weakAll: 1, sapAll: 1, blk: 4, exh: 1, r: 2 },
        tnieucom: { n: 'Cơm đãi quân', g: 'c_comdai', el: 'tho', c: 1, heal: 5, blk: 5, draw: 1, gone: 1, r: 2 },
        kchemchan: { n: 'Chém Chằn tinh', g: 'c_chemchan', el: 'kim', c: 3, d: 22, vuln: 2, r: 2 },
        // --- bài mới 13/12/2026: Tương sinh (ts: nối tiếp chuỗi tương sinh thì được cộng thêm chỉ số) và Ngũ hành (perEl/blkEl: mạnh dần theo số hành khác nhau đã đánh trong lượt) ---
        kmachvang: { n: 'Mạch vàng lộ thiên', g: 'c2_machvang', el: 'kim', c: 1, d: 6, ts: { d: 6 }, r: 1 },
        kchuongkim: { n: 'Chuông vàng hộ thể', g: 'c2_chuongkim', el: 'kim', c: 2, blk: 10, ts: { blk: 3, armor: 1 }, r: 1 },
        klongbang: { n: 'Lông Đại bàng', g: 'c2_longdaibang', el: 'kim', c: 1, d: 4, dodge: 1, exh: 1, r: 2 },
        kgiaodong: { n: 'Giáo đồng Đông Sơn', g: 'c2_giaodong', el: 'kim', c: 2, d: 10, pierce: 1, ts: { d: 6 }, r: 1 },
        mmamxanh: { n: 'Mầm xanh đội đất', g: 'c2_mamxanh', el: 'moc', c: 1, heal: 2, blk: 4, ts: { heal: 2, draw: 1 }, r: 1 },
        mtruc: { n: 'Trúc chẻ ngói tan', g: 'c2_truc', el: 'moc', c: 2, d: 10, ts: { d: 7, weak: 1 }, r: 1 },
        mreda: { n: 'Rễ đa níu chân', g: 'c2_reda', el: 'moc', c: 1, d: 4, weak: 2, ts: { sap: 1 }, r: 1 },
        msen: { n: 'Hoa sen nở', g: 'c2_sen', el: 'moc', c: 1, blk: 5, ts: { heal: 4 }, r: 1 },
        tgiotsuong: { n: 'Giọt sương mai', g: 'c2_suong', el: 'thuy', c: 0, blk: 3, ts: { draw: 1 }, r: 1 },
        tsongbac: { n: 'Sóng bạc đầu', g: 'c2_songbac', el: 'thuy', c: 2, all: 1, d: 7, ts: { d: 3, weakAll: 1 }, r: 1 },
        tthaitu: { n: 'Thái tử Thủy Tề', g: 'c2_thaitu', el: 'thuy', c: 3, blk: 12, heal: 6, draw: 2, r: 2 },
        tmuaxuan: { n: 'Mưa xuân', g: 'c2_muaxuan', el: 'thuy', c: 1, heal: 5, ts: { heal: 3, regen: 1 }, r: 1 },
        tbaotuyet: { n: 'Bão tuyết', g: 'c2_baotuyet', el: 'thuy', c: 2, all: 1, d: 8, weakAll: 1, ts: { d: 4 }, r: 2 },
        hcuikho: { n: 'Củi khô bén lửa', g: 'c2_cuikho', el: 'hoa', c: 1, burn: 4, ts: { burn: 4 }, r: 1 },
        hhoalong: { n: 'Hỏa long xuất động', g: 'c2_hoalong', el: 'hoa', c: 3, d: 20, burn: 4, ts: { d: 6, burn: 3 }, r: 2 },
        hdomlua: { n: 'Đóm lửa đầu ngón', g: 'c2_domlua', el: 'hoa', c: 0, burn: 2, ts: { burn: 2 }, r: 1 },
        hlodan: { n: 'Lò luyện đan', g: 'c2_lodan', el: 'hoa', c: 1, str: 2, exh: 1, ts: { draw: 2 }, r: 2 },
        ogachnung: { n: 'Gạch nung', g: 'c2_gachnung', el: 'tho', c: 1, blk: 6, ts: { blk: 5 }, r: 1 },
        othanhdat: { n: 'Thành đất nung', g: 'c2_thanhdat', el: 'tho', c: 3, d: 14, blk: 8, ts: { d: 5, blk: 5 }, r: 1 },
        ohangchan: { n: 'Hang Chằn tinh', g: 'c2_hangchan', el: 'tho', c: 2, blk: 9, blind: 1, r: 1 },
        otuongdat: { n: 'Tượng đất', g: 'c2_tuongdat', el: 'tho', c: 2, blk: 11, ts: { thorns: 3 }, r: 1 },
        othaison: { n: 'Núi Thái Sơn', g: 'c2_thaison', el: 'tho', c: 4, blk: 24, thorns: 3, ts: { blk: 8 }, r: 2 },
        vnguhanh: { n: 'Ngũ hành quy nhất', g: 'c2_nguhanh', el: 'vo', c: 2, d: 6, perEl: 5, r: 1 },
        vluuly: { n: 'Ngũ sắc lưu ly', g: 'c2_luuly', el: 'vo', c: 1, blk: 3, blkEl: 3, r: 1 },
        vbatquai: { n: 'Trận Bát quái', g: 'c2_batquai', el: 'vo', c: 2, all: 1, d: 6, perEl: 4, r: 2 },
        vanngu: { n: 'Ấn ngũ hành', g: 'c2_anngu', el: 'vo', c: 0, d: 2, perEl: 3, r: 1 },
        vluthong: { n: 'Mưu Lý Thông', g: 'c2_luthong', el: 'vo', c: 1, weak: 2, vuln: 2, exh: 1, r: 1 },
        vbuangu: { n: 'Bùa ngũ sắc', g: 'c2_buangusac', el: 'vo', c: 1, immune: 1, blk: 2, blkEl: 2, r: 2 },
        // --- bài nội lực 13/12/2026: nl = nhận thêm nội lực ---
        vdieutuc: { n: 'Điều tức', g: 'c3_dieutuc', el: 'vo', c: 0, nl: 5, r: 1 },
        knoikhi: { n: 'Kiếm khí', g: 'c3_kiemkhi', el: 'kim', c: 1, d: 6, nl: 4, r: 1 },
        mthonap: { n: 'Thổ nạp', g: 'c3_thonap', el: 'moc', c: 1, heal: 3, nl: 5, r: 1 },
        ttinhtam: { n: 'Tĩnh tâm', g: 'c3_tinhtam', el: 'thuy', c: 1, blk: 5, nl: 5, r: 1 },
        hkhihoa: { n: 'Khí hỏa công', g: 'c3_khihoa', el: 'hoa', c: 2, d: 10, burn: 2, nl: 4, r: 1 },
        otramkhi: { n: 'Trầm khí', g: 'c3_tramkhi', el: 'tho', c: 1, blk: 7, nl: 3, r: 1 },
        vnhapdinh: { n: 'Nhập định', g: 'c3_nhapdinh', el: 'vo', c: 1, nl: 12, draw: 1, exh: 1, r: 2 },
        drsuong: { n: 'Sương sớm', g: 'dr_suong', el: 'thuy', c: 0, dr: { heal: 9 }, r: 1 },
        drlasen: { n: 'Lá sen', g: 'dr_lasen', el: 'moc', c: 0, dr: { blk: 9 }, r: 1 },
        drset: { n: 'Sét ngầm', g: 'dr_set', el: 'kim', c: 0, dr: { d: 5 }, r: 1 },
        drhuong: { n: 'Hương trầm', g: 'dr_huong', el: 'tho', c: 0, dr: { regen: 3 }, r: 1 },
        drgai: { n: 'Gai tre', g: 'dr_gai', el: 'moc', c: 0, dr: { thorns: 3 }, r: 1 },
        drgio: { n: 'Gió độc', g: 'dr_gio', el: 'thuy', c: 0, dr: { sapAll: 1 }, r: 1 },
        drkhoi: { n: 'Khói lam', g: 'dr_khoi', el: 'vo', c: 0, dr: { blindAll: 1 }, r: 1 },
        drtien: { n: 'Đồng tiền may', g: 'dr_tien', el: 'kim', c: 0, dr: { gold: 12 }, r: 1 },
        drnuocla: { n: 'Thanh tẩy', g: 'dr_nuocla', el: 'thuy', c: 0, dr: { cleanse: 1 }, r: 1 },
        drlung: { n: 'Cơn gió lùa', g: 'dr_lung', el: 'vo', c: 0, dr: { draw: 1 }, r: 1 },
        drbuom: { n: 'Cánh bướm', g: 'dr_buom', el: 'vo', c: 0, dr: { dodge: 1 }, r: 1 },
        drnong: { n: 'Máu nóng', g: 'dr_nong', el: 'hoa', c: 0, dr: { str: 2 }, r: 2 },
        drnut: { n: 'Vết nứt', g: 'dr_nut', el: 'tho', c: 0, dr: { vulnAll: 2 }, r: 2 },
        drlanh: { n: 'Hơi lạnh', g: 'dr_lanh', el: 'thuy', c: 0, dr: { weakAll: 2 }, r: 2 },
        drdom: { n: 'Tàn đóm', g: 'dr_dom', el: 'hoa', c: 0, dr: { burnAll: 3 }, r: 2 },
        drtrau: { n: 'Da trâu', g: 'dr_trau', el: 'tho', c: 0, dr: { armor: 3 }, r: 2 },
        drtia: { n: 'Tia sáng', g: 'dr_tia', el: 'kim', c: 0, dr: { en: 1 }, r: 2 },
        drmuoi: { n: 'Sương muối', g: 'dr_muoi', el: 'thuy', c: 0, dr: { freeze: 1 }, r: 2 },
        // bài xấu do quái nhét vào
        mehoac: { n: 'Mê hoặc', g: 'curse', el: 'hoa', c: 9, curse: 1, r: -1 },
        // ===== LÁ NGUYỀN DÙNG ĐƯỢC (use): vẫn chiếm chỗ nhưng trả năng lượng hoặc máu thì đổi được chút lợi =====
        //  Nguyền thường: biến mất khi hết lượt (dùng xong cũng Xoá). Nguyền vĩnh viễn: dùng xong quay lại chồng bài bỏ, chỉ bỏ hẳn được ở chợ / lò rèn / chùa / thầy pháp.
        nbongma: { n: 'Ma lẩn khuất', g: 'n_bong', el: 'vo', c: 1, curse: 1, use: 1, blk: 5, self: 2, r: -1 },
        nhonma: { n: 'Hồn ma đói', g: 'n_hon', el: 'vo', c: 0, curse: 1, use: 1, draw: 2, self: 3, r: -1 },
        nloinguyen: { n: 'Nguyền phản', g: 'n_phan', el: 'vo', c: 1, curse: 1, use: 1, d: 7, self: 3, r: -1 },
        nmatma: { n: 'Ánh mắt hại', g: 'n_mat', el: 'vo', c: 1, curse: 1, use: 1, vuln: 2, self: 2, r: -1 },
        nxieng: { n: 'Xiềng xích', g: 'n_xieng', el: 'vo', c: 2, curse: 1, use: 1, perm: 1, blk: 8, r: -1 },
        nthemau: { n: 'Lời thề máu', g: 'n_the', el: 'vo', c: 0, curse: 1, use: 1, perm: 1, self: 6, en: 1, r: -1 },
        nruoi: { n: 'Bầy ruồi vo ve', g: 'n_ruoi', el: 'vo', c: 1, curse: 1, use: 1, perm: 1, weakAll: 1, self: 3, r: -1 },
        // lá nguyền vĩnh viễn: không mất khi hết lượt hay hết trận, phải bỏ ở chợ / lò rèn / chùa / thầy pháp
        ganhnang: { n: 'Gánh nặng', g: 'curse', el: 'tho', c: 9, curse: 1, perm: 1, r: -1 },
        suykiet: { n: 'Suy kiệt', g: 'curse', el: 'thuy', c: 9, curse: 1, perm: 1, drain: 1, r: -1 },
    };
    const STARTER = ['chem', 'chem', 'gai', 'duoc', 'da', 'do', 'do', 'khien', 'khien', 'dan'];
    const POOL = Object.keys(CARDS).filter(k => CARDS[k].r > 0 && !CARDS[k].sp);
    const SPOOL = Object.keys(CARDS).filter(k => CARDS[k].sp); // bài độc bản
    // lá có thể sinh ra tạm thời: bỏ các lá biến mất vĩnh viễn và lá sinh bài
    const GENPOOL = POOL.filter(k => !CARDS[k].gone && !CARDS[k].gen && !CARDS[k].tutor && !CARDS[k].dr);
    const inst = (k, up, tmp) => tmp ? { k, up: !!up, tmp: true } : { k, up: !!up };
    const deadCard = c => !!(c.dr || (c.curse && !c.use)); // lá không đánh được (bài nguyền thường, bài kích hoạt khi rút)
    const MIRROR_MAX = 3; // số lượt né cộng dồn tối đa (chặn lặp thẻ Né bằng Sao chép để né vô hạn)
    function stats(ci) {
        const s0 = stats0(ci);
        if (!ci.gb || !CARDS[ci.k].grow)
            return s0;
        const u = Object.assign({}, s0), g = CARDS[ci.k].grow;
        for (const k in g)
            u[k] = (u[k] || 0) + g[k] * ci.gb;
        return u;
    }
    // nâng cấp bài kích hoạt khi rút: chỉ số lớn tăng ~35%, chỉ số nhỏ +1; Năng lượng (không tăng) được thêm giáp, Thanh tẩy thêm hồi máu, Đóng băng thêm một mục tiêu
    function upDr(d) {
        const u = Object.assign({}, d);
        ['heal', 'blk', 'd'].forEach(k => { if (u[k])
            u[k] = Math.max(u[k] + 1, Math.ceil(u[k] * 1.35)); });
        if (u.gold)
            u.gold += 8;
        ['regen', 'thorns', 'sapAll', 'blindAll', 'str', 'vulnAll', 'weakAll', 'burnAll', 'armor', 'dodge', 'draw'].forEach(k => { if (u[k])
            u[k] += 1; });
        if (u.en)
            u.blk = 5;
        if (u.cleanse)
            u.heal = 5;
        if (u.freeze)
            u.freeze += 1;
        return u;
    }
    // các thẻ cộng dồn nhiều chỉ số khi nâng cấp theo luật chung sẽ vọt quá cao: ghi đè thủ công (chỉ ghi các chỉ số khác luật chung)
    const UPG = { kduckhuon: { copyUp: 1 }, hienhe: { maxhp: 7, self: 4, draw: 2 }, huyet: { d: 14, self: 3 }, luagian: { d: 6, str: 2, self: 2 }, got: { str: 2, self: 0 }, matung: { critAll: 1, draw: 1 } };
    function stats0(ci) {
        const b = CARDS[ci.k];
        if (!ci.up || b.curse)
            return b;
        const u = Object.assign({}, b);
        u.n = b.n + '+';
        if (b.xc) {
            u.xPlus = 1;
            if (u.self)
                u.self = Math.max(1, u.self - 1);
            return u;
        }
        // có hiệu ứng nên không xuống 0 năng lượng: nâng cấp thì bỏ Xoá
        if (b.tutor === 1) {
            delete u.exh;
            return u;
        }
        // bài 4 năng lượng: giảm 1 năng lượng, chỉ số gần như giữ nguyên (đã rẻ đi 25%); các bài còn lại: giữ năng lượng, chỉ số tăng khoảng 30%
        const big = b.c >= 4;
        const AUXK = ['sap', 'sapAll', 'blind', 'blindAll', 'mark', 'weak', 'weakAll', 'thorns', 'vuln', 'dodge', 'regen', 'crit', 'draw', 'str', 'vulnAll', 'critAll'];
        const auxK = AUXK.find(x => u[x]);
        // thẻ chỉ có chỉ số chính tăng ~30%; thẻ còn được cộng thêm hiệu ứng phụ thì chỉ số chính tăng ~20%
        const up = v => auxK && v <= 2 ? v : Math.max(v + 1, Math.ceil(v * (big ? 1.05 : auxK ? 1.2 : 1.3)));
        if (u.dr) {
            u.dr = upDr(u.dr);
            return u;
        }
        if (u.me) {
            const m = Object.assign({}, u.me);
            if (m.blk)
                m.blk = up(m.blk);
            if (m.heal)
                m.heal = up(m.heal);
            ['thorns', 'draw', 'immune'].forEach(k => { if (m[k])
                m[k] += 1; });
            u.me = m;
        }
        if (u.aura) {
            u.aura = Object.assign({}, u.aura);
            for (const k in u.aura)
                u.aura[k] += 1;
        }
        if (u.ts) {
            const t = Object.assign({}, u.ts);
            ['d', 'blk', 'heal', 'burn'].forEach(k => { if (t[k])
                t[k] = Math.max(t[k] + 1, Math.ceil(t[k] * 1.3)); });
            u.ts = t;
        }
        if (u.perEl)
            u.perEl += 1;
        if (u.blkEl)
            u.blkEl += 1;
        if (u.nl)
            u.nl += 3;
        if (u.d)
            u.d = u.hits ? u.d + Math.max(1, Math.round(u.d * (auxK ? .2 : .3))) : up(u.d);
        if (u.blk)
            u.blk = up(u.blk);
        if (u.heal)
            u.heal = up(u.heal);
        ['dmgBurn', 'perHand', 'blkHand', 'perFoe', 'blkFoe', 'tearR', 'tearP', 'healFoe', 'immune', 'gen', 'tutor'].forEach(k => { if (u[k])
            u[k] += 1; });
        // hiệu ứng phụ nhỏ (lộ sơ hở, yếu đuối, rút bài, sức mạnh...): mỗi thẻ chỉ tăng +1 MỘT hiệu ứng (ưu tiên cái rẻ nhất), tránh tăng dồn nhiều chỗ cùng lúc
        if (auxK)
            u[auxK] += 1;
        // năng lượng không tăng thêm khi nâng cấp (tránh bài 0-1 NL cho lời quá lớn); thay vào đó bớt máu phải trả
        ['burn', 'burnAll'].forEach(k => { if (u[k])
            u[k] += 1; });
        ['perPlay', 'eatVuln', 'perExh'].forEach(k => { if (u[k])
            u[k] += 1; });
        ['lowHp', 'fin'].forEach(k => { if (u[k])
            u[k] += 3; });
        if (u.cc)
            u.cc = Math.min(1, Math.round((u.cc + .2) * 100) / 100);
        if (u.bounty)
            u.bounty += 10;
        if (u.exec)
            u.exec += 5;
        if (u.bomb)
            u.bomb = Object.assign({}, u.bomb, { d: u.bomb.d + Math.ceil(u.bomb.d * .25) });
        if (u.solo)
            u.solo += 4;
        if (u.blkSolo)
            u.blkSolo += 4;
        if (u.maxhp)
            u.maxhp += 3;
        if (u.gold)
            u.gold += 15;
        if (u.perLost)
            u.perLost -= 1;
        if (u.bonusVuln)
            u.bonusVuln += 6;
        if (u.bonusCrit)
            u.bonusCrit += 5;
        if (u.self)
            u.self = Math.max(u.en || u.nextEn ? 1 : 0, u.self - (u.self >= 4 ? 2 : 1));
        if (u.armor)
            u.armor += 1;
        ['dd', 'ddE', 'db', 'dBurn', 'dRef', 'dVuln'].forEach(k => { if (u[k])
            u[k] += 1; });
        if (u.dh)
            u.dh += 2;
        // may rủi: tăng tỉ lệ ra kết quả tốt, tăng chỉ số; mặt xấu nhẹ đi nhưng vẫn còn
        if (u.luck) {
            const L = u.luck, hi = Object.assign({}, L.hi), lo = Object.assign({}, L.lo);
            ['d', 'blk', 'heal', 'burn', 'gold', 'maxhp'].forEach(k => { if (hi[k])
                hi[k] = Math.ceil(hi[k] * 1.15); if (lo[k])
                lo[k] += k === 'heal' ? 2 : k === 'gold' ? 5 : 1; });
            ['str', 'draw', 'en', 'vuln', 'weak'].forEach(k => { if (hi[k])
                hi[k] += 1; });
            ['self', 'selfWeak', 'selfVuln', 'selfStr', 'junk'].forEach(k => { if (lo[k])
                lo[k] = Math.max(1, lo[k] - 1); });
            u.luck = { p: Math.min(.85, Math.round((L.p + .05) * 100) / 100), t: L.t, hi, lo };
        }
        if (u.rr) {
            const rr = {};
            for (const k in u.rr) {
                let [a, b] = u.rr[k];
                if (['d', 'blk', 'heal', 'burn', 'burnAll'].includes(k)) {
                    a = Math.ceil(a * 1.2);
                    b = Math.ceil(b * 1.2);
                }
                else
                    b += 1;
                rr[k] = [a, b];
            }
            u.rr = rr;
        }
        if (u.rx)
            u.rx = u.rx.map(op => { const x = Object.assign({}, op); ['d', 'blk', 'heal', 'burn'].forEach(k => { if (x[k])
                x[k] = Math.ceil(x[k] * 1.2); }); ['draw', 'str'].forEach(k => { if (x[k])
                x[k] += 1; }); return x; });
        if (big && u.c > 0)
            u.c -= 1;
        // bài chỉ số theo giáp (Va chạm) không có số để tăng: nâng cấp thêm xuyên giáp
        if (u.dmgBlock)
            u.pierce = 1;
        if (UPG[ci.k])
            Object.assign(u, UPG[ci.k]);
        return u;
    }
    // so sánh với bản cũ: chỉ số cũ bị gạch, mũi tên tới chỉ số mới màu xanh
    const meOf = c => Object.assign({ n: c.n, g: c.g, el: c.el, c: c.c, r: c.r }, c.me);
    function descUp(ci) { return descOf(stats({ k: ci.k, up: true }), stats({ k: ci.k, up: false })); }
    function desc(ci) { return descOf(stats(ci)); }
    const cap0 = t => t.replace(/^((?:<[^>]+>)*)(\S)/, (m, a, b) => a + b.toUpperCase());
    function descOf(c0, o) {
        const p = [];
        const c = new Proxy(c0, { get: (t, k) => { if (t.rr && t.rr[k]) {
                const [a, b] = t.rr[k], bs = t[k] || 0, o2 = o && o.rr && o.rr[k], cur = 'từ ' + (bs + a) + '-' + (bs + b);
                return o2 && (o2[0] !== a || o2[1] !== b) ? `<s class="old">từ ${(o[k] || 0) + o2[0]}-${(o[k] || 0) + o2[1]}</s> → <span class="upv">${cur}</span>` : cur;
            } const v = t[k]; if (!o || typeof v !== 'number' || o[k] === undefined || o[k] === v || k === 'c' || k === 'r' || k === 'all' || k === 'pierce' || k === 'exh' || k === 'gone' || k === 'freeze' || k === 'leech' || k === 'dmgBlock')
                return v; return `<s class="old">${o[k] || 0}</s> → <span class="upv">${v}</span>`; } });
        if (c0.dr) { // bài kích hoạt khi rút: dựng câu từ các chỉ số trong dr rồi viết thường chữ đầu
            const fl = x => Object.assign({}, c0, x, { dr: null, c: 0, all: x.d ? 1 : 0, freeze: 0, cleanse: 0, exh: 0, gone: 0 }), d = c0.dr, od = o && o.dr;
            const raw = descOf(fl(d), od ? fl(od) : null).replace(/\.$/, '').replace(/^((?:<[^>]+>)*)(\S)/, (m, a, b) => a + b.toLowerCase());
            const ch = (n, on) => on != null && on !== n ? `<s class="old">${on}</s> → <span class="upv">${n}</span>` : n;
            const parts = [raw, d.freeze ? 'đóng băng ' + ch(d.freeze, od && od.freeze) + ' kẻ địch ngẫu nhiên' : '', d.cleanse ? 'xoá hết hiệu ứng có hại đang có trên bạn' : ''].filter(Boolean);
            return 'Khi rút được: ' + (parts.length > 2 ? parts.slice(0, -1).join(', ') + ' và ' + parts[parts.length - 1] : parts.join(' và ')) + '.';
        }
        if (c0.curse && !c0.use)
            return c0.drain ? 'Không đánh được. Khi rút được lá này: mất 1 năng lượng. Không mất khi hết trận, chỉ bỏ được ở chợ, lò rèn, chùa hoặc thầy pháp.'
                : c0.perm ? 'Không đánh được, chỉ chiếm chỗ trên tay. Không mất khi hết trận, chỉ bỏ được ở chợ, lò rèn, chùa hoặc thầy pháp.' : 'Không đánh được. Biến mất khi hết lượt.';
        if (c0.luck) {
            const L = c0.luck, Lo = o && o.luck, strip = x => Object.assign({}, x, { luck: null, exh: 0, gone: 0 });
            const pct = x => Math.round(x * 100) + '%', ch = Lo && Lo.p !== L.p;
            const sub = (br, brO) => descOf(Object.assign(strip(c0), br), o ? Object.assign(strip(o), brO || {}) : null) || 'không có gì.';
            const out = [`<span class="lk up">${ch ? `<s class="old">${pct(Lo.p)}</s> → <span class="upv">${pct(L.p)}</span>` : pct(L.p)}:</span> ${sub(L.hi, Lo && Lo.hi)}`,
                `<span class="lk dn">${ch ? `<s class="old">${pct(1 - Lo.p)}</s> → <span class="upv">${pct(1 - L.p)}</span>` : pct(1 - L.p)}:</span> ${sub(L.lo, Lo && Lo.lo)}`];
            if (c0.gone)
                out.push('<span class="xoa">Loại bỏ</span>.');
            else if (c0.exh)
                out.push('<span class="xoa">Xoá</span>.');
            return out.join('<br>'); // mỗi kết quả một dòng
        }
        if (c0.rx) { // ngẫu nhiên một trong nhiều hiệu ứng: mỗi hiệu ứng một dòng
            const strip = x => Object.assign({}, x, { rx: null, exh: 0, gone: 0 }), nm = { 2: 'hai', 3: 'ba', 4: 'bốn' }[c0.rx.length] || c0.rx.length;
            const out = ['Ngẫu nhiên một trong ' + nm + ' hiệu ứng:'];
            c0.rx.forEach((op, i) => out.push('• ' + cap0(descOf(Object.assign(strip(c0), op), o ? Object.assign(strip(o), (o.rx && o.rx[i]) || {}) : null))));
            if (c0.gone)
                out.push('<span class="xoa">Loại bỏ</span>.');
            else if (c0.exh)
                out.push('<span class="xoa">Xoá</span>.');
            return out.join('<br>');
        }
        const xs = v => c0.xc ? v + '×X' : v;
        const dvf = (n, on) => on != null && on !== n ? `<s class="old">${on}</s> → <span class="upv">${n}</span>` : n; // số cũ gạch ngang → số mới
        // Văn tự nhiên: vế lên kẻ địch trước, vế lên bản thân sau, nối bằng dấu phẩy và "và" (dài thì tách hai câu)
        const cap = t => t.replace(/^((?:<[^>]+>)*)(\S)/, (m, a, b) => a + b.toUpperCase());
        const joinC = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' và ' + a[a.length - 1];
        const who = c0.all ? 'mọi kẻ địch' : 'mục tiêu';
        const E = [], S = [], N = [], ex = [];
        let dm = '';
        if (c.d)
            dm = 'gây ' + c.d + ' sát thương' + (c0.xc ? ' X lần' : c.hits ? ' ' + c.hits + ' lần' : '') + (c.pierce ? ' xuyên giáp' : '') + ' lên ' + (c0.rh ? 'các kẻ địch ngẫu nhiên' : who);
        else if (c.dmgBlock)
            dm = 'gây sát thương bằng số giáp bạn đang có lên ' + who + (c.pierce ? ', xuyên giáp' : '');
        else if (c.dmgBurn)
            dm = 'nổ bỏng của ' + who + ': gây ' + c.dmgBurn + ' lần số bỏng rồi xoá bỏng';
        if (c.bonusVuln)
            ex.push('+' + c.bonusVuln + ' nếu đang lộ sơ hở');
        if (c.bonusCrit)
            ex.push('+' + c.bonusCrit + ' nếu đang có điểm yếu');
        if (c0.cc) {
            const pc = x => Math.round(x * 100) + '%';
            ex.push((o && o.cc != null && o.cc !== c0.cc ? `<s class="old">${pc(o.cc)}</s> → <span class="upv">${pc(c0.cc)}</span>` : pc(c0.cc)) + ' bạo kích (×1,5 sát thương)');
        }
        if (c.perPlay)
            ex.push('+' + c.perPlay + ' mỗi lá bạn đã đánh trong lượt này');
        if (c.perEl)
            ex.push('+' + c.perEl + ' mỗi hành khác nhau bạn đã đánh trong lượt này');
        if (c.perGold)
            ex.push('+1 mỗi ' + c.perGold + ' vàng bạn có (tối đa +20)');
        if (c.perExh)
            ex.push('+' + c.perExh + ' mỗi lá đã bị xoá trong trận');
        if (c.lowHp)
            ex.push('+' + c.lowHp + ' nếu mục tiêu còn nửa máu hoặc ít hơn');
        if (c.fin)
            ex.push('+' + c.fin + ' nếu là lá cuối cùng trên tay');
        if (c.eatVuln)
            ex.push('+' + c.eatVuln + ' mỗi điểm lộ sơ hở của mục tiêu, rồi xoá hết sơ hở');
        if (c.exec)
            ex.push('giết ngay kẻ địch thường còn ≤ ' + c.exec + '% máu');
        if (c.execHp)
            ex.push('giết ngay kẻ địch thường còn dưới ' + c.execHp + ' máu');
        if (c.bounty)
            ex.push('hạ gục thì nhận ' + c.bounty + ' vàng');
        if (c.perHand)
            ex.push('+' + c.perHand + ' mỗi lá khác trên tay bạn');
        if (c.perFoe)
            ex.push('+' + c.perFoe + ' mỗi kẻ địch còn sống');
        if (c.solo)
            ex.push('+' + c.solo + ' nếu chỉ còn 1 kẻ địch');
        if (c.perLost)
            ex.push('+1 mỗi ' + c.perLost + ' máu bạn đã mất');
        if (c.tearR)
            ex.push('+' + c.tearR + ' mỗi năng lượng của lá bị xé');
        if (c.tearP)
            ex.push('+' + c.tearP + ' mỗi năng lượng của lá bị xé');
        if (dm)
            E.push(dm + (ex.length ? ', ' + ex.join(', ') : ''));
        // hiệu ứng lên kẻ địch: lần đầu nhắc "mục tiêu"/"mọi kẻ địch", các vế sau dùng "nó"/"chúng" hoặc bỏ chủ thể cho đỡ lặp
        const seen = { t: !!dm && !c0.all && !c0.rh, a: !!dm && !!c0.all && !c0.rh };
        const foeFx = (k, v) => {
            let first = !seen[k];
            const w = k === 'a' ? 'mọi kẻ địch' : 'mục tiêu', pr = k === 'a' ? 'chúng' : 'nó';
            const take = () => { const r = first ? w : pr; first = false; return r; };
            if (v.burn) {
                E.push('gây bỏng ' + xs(v.burn) + (first ? ' lên ' + take() : ''));
            }
            if (v.crit) {
                E.push('tạo điểm yếu ' + v.crit + (first ? ' lên ' + take() : ''));
            }
            if (v.freeze)
                E.push('đóng băng ' + take() + ', bỏ lượt tới');
            const db = [v.vuln ? 'lộ sơ hở ' + v.vuln : '', v.weak ? 'yếu đuối ' + v.weak : ''].filter(Boolean);
            if (db.length)
                E.push('khiến ' + take() + ' ' + db.join(' và '));
            if (v.sap)
                E.push('làm ' + take() + ' mất ' + v.sap + ' sức mạnh');
            if (v.blind)
                E.push('làm ' + take() + ' mù ' + v.blind + ' lượt');
            if (v.mark)
                E.push('đánh dấu ' + take() + ' +' + v.mark + ' (mỗi đòn trúng thêm ' + v.mark + ' sát thương, 2 lượt)');
            seen[k] = true;
        };
        foeFx('t', { burn: c.burn, crit: c.crit, vuln: c.vuln, weak: c.weak, sap: c.sap, freeze: c.freeze, blind: c.blind, mark: c.mark });
        foeFx('a', { burn: c.burnAll, crit: c.critAll, vuln: c.vulnAll, weak: c.weakAll, sap: c.sapAll, blind: c.blindAll });
        if (c0.spread)
            E.push('lan bỏng sang mọi kẻ địch khác');
        if (c.tearR)
            S.push('xé ngẫu nhiên 1 lá khác trên tay');
        if (c.tearP)
            S.push('chọn 1 lá khác trên tay để xé');
        if (c.leech)
            S.push('hồi máu bằng sát thương gây ra');
        if (c.blk)
            S.push('nhận ' + xs(c.blk) + ' giáp' + (c.blkHand ? ', +' + c.blkHand + ' mỗi lá khác trên tay' : '') + (c.blkFoe ? ', +' + c.blkFoe + ' mỗi kẻ địch' : '') + (c.blkSolo ? ', +' + c.blkSolo + ' nếu chỉ còn 1 kẻ địch' : '') + (c.blkEl ? ', +' + c.blkEl + ' mỗi hành khác nhau bạn đã đánh trong lượt này' : ''));
        if (c.heal)
            S.push('hồi ' + xs(c.heal) + ' máu' + (c.healFoe ? ', +' + c.healFoe + ' mỗi kẻ địch' : ''));
        if (c.thorns)
            S.push('nhận phản đòn ' + c.thorns);
        if (c.armor)
            S.push('nhận giáp cứng ' + c.armor);
        if (c.regen)
            S.push('hồi ' + c.regen + ' máu đầu mỗi lượt');
        if (c.str)
            S.push('nhận ' + c.str + ' sức mạnh');
        if (c.draw)
            S.push('rút ' + (c0.xc ? 'X' : c.draw) + ' lá');
        if (c.en)
            S.push('nhận ' + c.en + ' năng lượng');
        if (c.nl)
            S.push('nhận ' + c.nl + ' nội lực');
        if (c.nextEn)
            S.push('lượt sau nhận thêm ' + c.nextEn + ' năng lượng');
        if (c.maxhp)
            S.push('tăng ' + c.maxhp + ' máu tối đa');
        if (c.gold)
            S.push('nhận ' + c.gold + ' vàng');
        if (c0.self)
            S.push('mất ' + xs(c.self) + ' máu');
        if (c.selfWeak)
            S.push('<span class="bad">tự yếu đuối ' + c.selfWeak + ' lượt</span>');
        if (c.selfVuln)
            S.push('<span class="bad">tự lộ sơ hở ' + c.selfVuln + ' lượt</span>');
        if (c.selfStr)
            S.push('<span class="bad">mất ' + c.selfStr + ' sức mạnh</span>');
        if (c.junk)
            S.push('<span class="bad">nhận ' + c.junk + ' lá nguyền (vào chồng bài bỏ)</span>');
        if (c.immune)
            S.push('miễn nhiễm hiệu ứng có hại ' + c.immune + ' lượt, xoá hiệu ứng có hại đang có');
        if (c.tutor)
            S.push('chọn ' + c.tutor + ' lá trong chồng bài rút đưa lên tay');
        if (c.gen)
            S.push('nhận ' + c.gen + ' lá ' + ({ atk: 'tấn công ', sup: 'hỗ trợ ', el: 'hệ ' + EN[c0.el] + ' ' }[c0.genT] || '') + 'ngẫu nhiên');
        if (c0.free)
            S.push('lá kế tiếp miễn phí' + (c0.free > 1 ? ' (' + dvf(c0.free, o && o.free) + ' lá)' : ''));
        if (c0.dodge)
            S.push('né ' + dvf(c0.dodge, o && o.dodge) + ' đòn tấn công tới (tối đa ' + MIRROR_MAX + ')');
        if (c0.purge)
            S.push('thanh tẩy mọi lá nguyền thường');
        if (c0.copy)
            S.push('sao chép lá vừa đánh trước đó' + (c0.copyUp ? (o && !o.copyUp ? ' <span class="upv">và nâng cấp bản sao</span>' : ' và nâng cấp bản sao') : ''));
        if (c0.redraw)
            S.push('bỏ cả tay rồi rút lại số lá đó +' + c0.redraw);
        if (c0.chainEl)
            S.push('coi như vừa đánh lá hệ ' + EN[c0.chainEl]);
        const all2 = E.concat(S);
        const main = !all2.length ? '' : all2.length <= 3 ? cap(joinC(all2)) + '.' : [E.length ? cap(joinC(E)) + '.' : '', S.length ? cap(joinC(S)) + '.' : ''].filter(Boolean).join(' ');
        // Bỏ bài: 1 lá thì bỏ ngẫu nhiên trên tay (nói trước), cả tay thì nói sau, kèm thưởng cho mỗi lá bỏ
        let pre = '', post = '';
        if (needsDisc(c0)) {
            const per = [c.dd ? '+' + c.dd + ' sát thương' : '', c.ddE ? '+' + c.ddE + ' sát thương mỗi năng lượng của lá bỏ' : '', c.db ? '+' + c.db + ' giáp' : '', c.dh ? 'hồi ' + c.dh + ' máu' : '',
                c.dBurn ? '+' + c.dBurn + ' bỏng' : '', c.dVuln ? '+' + c.dVuln + ' lộ sơ hở' : '', c.dStr ? 'nhận ' + c.dStr + ' sức mạnh' : '', c.dDraw ? 'rút ' + c.dDraw + ' lá' : ''].filter(Boolean);
            const tail = (per.length ? ', ' + joinC(per) + ' cho mỗi lá' : '') + '.' + (c.dRef ? ' Hoàn lại năng lượng bằng năng lượng lá bỏ (tối đa ' + c.dRef + ').' : '');
            if (c0.discAll)
                post = '<span class="xoa">Bỏ tất cả bài ra khỏi tay</span>' + tail;
            else
                pre = '<span class="xoa">' + (c0.disc ? 'Chọn 1 lá bài trên tay để bỏ' : 'Bỏ ' + (c0.discR || 1) + ' lá bài ngẫu nhiên trên tay') + '</span>' + tail;
        }
        if (c0.bomb)
            N.push('Bom hẹn giờ: sau ' + dvf(c0.bomb.t, o && o.bomb && o.bomb.t) + ' lượt gây ' + dvf(c0.bomb.d, o && o.bomb && o.bomb.d) + ' sát thương lên ' + (c0.bomb.all ? 'mọi kẻ địch' : 'mục tiêu') + '.');
        if (c0.curse && c0.use)
            N.push(c0.perm ? 'Vĩnh viễn, chỉ bỏ ở chợ, lò rèn, chùa.' : 'Biến mất sau lượt này.');
        if (c0.keep)
            N.push('<span class="keepk">Ở lại</span>: giữ trên tay khi hết lượt.');
        if (c0.eth)
            N.push('<span class="xoa">Tan biến</span>: biến mất nếu còn trên tay khi hết lượt.');
        if (c0.xc)
            N.unshift('Tiêu hết năng lượng, X = số năng lượng' + (c0.xPlus ? ' +' + c0.xPlus : '') + '.');
        if (c0.ts) { // tương sinh: thêm chỉ số khi nối tiếp chuỗi
            const T = c0.ts, To = o && o.ts, v = k => dvf(T[k], To && To[k]);
            const tl = [T.d ? '+' + v('d') + ' sát thương' : '', T.blk ? '+' + v('blk') + ' giáp' : '', T.heal ? 'hồi thêm ' + v('heal') + ' máu' : '', T.burn ? 'thêm ' + v('burn') + ' bỏng' : '',
                T.weak ? 'yếu đuối ' + v('weak') : '', T.weakAll ? 'mọi kẻ địch yếu đuối ' + v('weakAll') : '', T.vuln ? 'lộ sơ hở ' + v('vuln') : '', T.sap ? 'mục tiêu mất ' + v('sap') + ' sức mạnh' : '',
                T.armor ? 'giáp cứng ' + v('armor') : '', T.thorns ? 'phản đòn ' + v('thorns') : '', T.regen ? 'hồi ' + v('regen') + ' máu đầu mỗi lượt' : '', T.draw ? 'rút thêm ' + v('draw') + ' lá' : '', T.str ? 'thêm ' + v('str') + ' sức mạnh' : ''].filter(Boolean);
            N.push('<span class="sinhk">Tương sinh</span>: ' + joinC(tl) + '.');
        }
        if (c0.grow)
            N.push('Mỗi lần dùng trong trận: ' + Object.keys(c0.grow).map(k => '+' + dvf(c0.grow[k], o && o.grow && o.grow[k]) + ' ' + ({ d: 'sát thương', blk: 'giáp', burn: 'bỏng', heal: 'máu' }[k])).join(', ') + '.');
        if (c0.aura)
            N.push('Khi lá này nằm trên tay: mỗi lá khác bạn đánh ' + [c0.aura.atk ? '+' + dvf(c0.aura.atk, o && o.aura && o.aura.atk) + ' sát thương' : '', c0.aura.blk ? '+' + dvf(c0.aura.blk, o && o.aura && o.aura.blk) + ' giáp' : ''].filter(Boolean).join(', ') + '.');
        if (c0.me && !o)
            N.push('<span class="who m">Hoặc cho bản thân:</span> ' + descOf(meOf(c0)));
        // quy ước: bài bị bỏ khỏi trận (trở lại sau trận) kết thúc bằng "Xoá."; bài bị bỏ vĩnh viễn kết thúc bằng "Loại bỏ."
        if (c.gone)
            N.push('<span class="xoa">Loại bỏ</span>.');
        else if (c.exh)
            N.push('<span class="xoa">Xoá</span>.');
        return [pre, main, post].concat(N).filter(Boolean).join(' ');
    }
    // ================= BÁU VẬT =================
    // r: 0 thường, 1 quý, 2 hiếm (chỉ ở thưởng trùm và cửa hàng bí ẩn). u: mô tả khi đã nâng cấp
    const RELICS = {
        kim: { n: 'Ngọc Kim', g: 'gem', col: '#e9d27a', r: 0, d: 'Bài hành Kim +2 sát thương.', u: 'Bài hành Kim +4 sát thương.' },
        thuy: { n: 'Bình Thủy', g: 'drop', col: '#5aa9ff', r: 0, d: 'Đầu mỗi trận có sẵn 8 giáp.', u: 'Đầu mỗi trận có sẵn 14 giáp.' },
        moc: { n: 'Hạt Mộc', g: 'leaf', col: '#5fcf6b', r: 0, d: 'Hồi 5 máu sau mỗi trận thắng.', u: 'Hồi 9 máu sau mỗi trận thắng.' },
        hoa: { n: 'Ngọn Hỏa', g: 'flame', col: '#ff6a4d', r: 1, d: 'Mọi hiệu ứng bỏng +2.', u: 'Mọi hiệu ứng bỏng +3.' },
        tho: { n: 'Chuông Thổ', g: 'bell', col: '#c99556', r: 0, d: 'Bài hành Thổ +2 giáp và +2 sát thương.', u: 'Bài hành Thổ +3 giáp và +3 sát thương.' },
        sach: { n: 'Sách Thần', g: 'book', col: '#d9c49a', r: 2, d: 'Mỗi lượt rút thêm 1 lá.', u: 'Mỗi lượt rút thêm 1 lá. Lượt đầu mỗi trận rút thêm 2 lá.' },
        phu: { n: 'Ngũ Hành Phù', g: 'swirl', col: '#ffe27a', r: 1, d: 'Tương sinh cộng thêm +2 mỗi bước.', u: 'Tương sinh cộng thêm +3 mỗi bước.' },
        trong: { n: 'Trống Đồng', g: 'drum', col: '#d8b864', r: 0, d: 'Lượt đầu mỗi trận +2 năng lượng.', u: 'Lượt đầu mỗi trận +3 năng lượng.' },
        com: { n: 'Cơm Nắm', g: 'bowl', col: '#f3efe2', r: 0, d: '+14 máu tối đa.', u: '+24 máu tối đa.' },
        non: { n: 'Nón Ba Tầm', g: 'hat', col: '#e8c27a', r: 1, d: 'Mỗi lá bài cho giáp được thêm 2 giáp.', u: 'Mỗi lá bài cho giáp được thêm 4 giáp.' },
        aogai: { n: 'Áo Gai', g: 'thorns', col: '#8acb6a', r: 0, d: 'Đầu mỗi trận có phản đòn 3.', u: 'Đầu mỗi trận có phản đòn 6.' },
        tui: { n: 'Túi Càn Khôn', g: 'bag', col: '#c98a5a', r: 1, d: 'Ô rút 1 không tốn năng lượng.', u: 'Ô rút không tốn năng lượng 2 lần mỗi lượt.' },
        giap: { n: 'Giáp Vảy Rồng', g: 'armor', col: '#9fd2ff', r: 1, d: 'Giáp cứng 1 trong mọi trận.', u: 'Giáp cứng 2 trong mọi trận.' },
        kiemco: { n: 'Kiếm Cổ', g: 'sword', col: '#cfc4b0', r: 0, d: 'Bài Vô hành +3 sát thương.', u: 'Bài Vô hành +5 sát thương.' },
        guong: { n: 'Gương Đồng', g: 'mirror', col: '#e8c870', r: 0, d: 'Đòn đầu tiên trúng bạn mỗi trận bị vô hiệu.', u: 'Hai đòn đầu tiên trúng bạn mỗi trận bị vô hiệu.' },
        ngoc: { n: 'Ngọc Rồng', g: 'pearl', col: '#7cc4ff', r: 1, d: '+1 năng lượng mỗi lượt, nhưng rút ít đi 1 lá.', u: '+1 năng lượng mỗi lượt, rút ít đi 1 lá (lượt đầu không bị trừ).' },
        sung: { n: 'Sừng Trâu', g: 'horn', col: '#e8dcc0', r: 1, d: 'Đầu mỗi trận +2 sức mạnh.', u: 'Đầu mỗi trận +3 sức mạnh.' },
        holo: { n: 'Hồ Lô', g: 'gourd', col: '#d8a868', r: 0, d: 'Mọi hiệu ứng hồi máu +3.', u: 'Mọi hiệu ứng hồi máu +5.' },
        no: { n: 'Nỏ Thần', g: 'bow', col: '#f2c14e', r: 1, d: 'Đầu mỗi lượt bắn 3 sát thương vào mọi kẻ địch.', u: 'Đầu mỗi lượt bắn 5 sát thương vào mọi kẻ địch.' },
        mu: { n: 'Mũ Trụ', g: 'helm', col: '#b8c4d0', r: 0, d: 'Đầu mỗi lượt nhận 2 giáp.', u: 'Đầu mỗi lượt nhận 4 giáp.' },
        tuiv: { n: 'Túi Vàng', g: 'moneybag', col: '#ffe27a', r: 0, d: 'Vàng thưởng sau trận +50%.', u: 'Vàng thưởng sau trận +100%.' },
        lenh: { n: 'Lệnh Bài', g: 'token', col: '#ff8a72', r: 1, d: 'Tinh anh và trùm vào trận bị lộ sơ hở 3.', u: 'Tinh anh và trùm vào trận bị lộ sơ hở 5.' },
        keo: { n: 'Kéo Vàng', g: 'tear', col: '#ffd25a', r: 0, d: 'Bài xé +5 sát thương.', u: 'Bài xé +8 sát thương.' },
        damai: { n: 'Đá Mài', g: 'whet', col: '#d8c0a0', r: 0, d: 'Bài 0 năng lượng +3 sát thương.', u: 'Bài 0 năng lượng +5 sát thương.' },
        chuong: { n: 'Chuông Gió', g: 'windchime', col: '#9fe8c8', r: 1, d: 'Mỗi lần tương sinh, rút 1 lá.', u: 'Mỗi lần tương sinh, rút 1 lá và nhận 3 giáp.' },
        denthan: { n: 'Đèn Thần', g: 'genielamp', col: '#ffd25a', r: 0, d: 'Lượt đầu mỗi trận rút thêm 2 lá.', u: 'Lượt đầu mỗi trận rút thêm 3 lá.' },
        buctho: { n: 'Bùa Thọ', g: 'talisman', col: '#7dff9a', r: 0, d: '+10 máu tối đa.', u: '+18 máu tối đa.' },
        giayhai: { n: 'Hài Cỏ', g: 'sandal', col: '#9fe8a8', r: 0, d: 'Bài tấn công 1 năng lượng +2 sát thương.', u: 'Bài tấn công 1 năng lượng +3 sát thương.' },
        goiluaa: { n: 'Gối Lụa', g: 'pillow', col: '#f0b8c8', r: 1, d: 'Hồi 2 máu đầu mỗi lượt.', u: 'Hồi 3 máu đầu mỗi lượt.' },
        daobep: { n: 'Dao Bếp', g: 'dagger', col: '#cfc4b0', r: 0, d: 'Đánh bài 0 năng lượng được 2 giáp.', u: 'Đánh bài 0 năng lượng được 4 giáp.' },
        bau: { n: 'Bầu Rượu', g: 'winejar', col: '#ff9a7a', r: 0, d: 'Thắng trận khi máu dưới một nửa: hồi 10 máu.', u: 'Thắng trận khi máu dưới một nửa: hồi 18 máu.' },
        sapcho: { n: 'Sạp Hàng Rong', g: 'stall', col: '#ffb04a', r: 0, d: 'Chợ phiên bày 4 lá bài thay vì 3.', u: 'Chợ phiên bày 5 lá bài và 2 cổ vật.' },
        bantinh: { n: 'Bàn Tính Gỗ', g: 'abacus', col: '#e8c870', r: 1, d: 'Giảm 20% giá ở chợ, phí bỏ bài và sự kiện tốn vàng.', u: 'Giảm 35% giá ở chợ, phí bỏ bài và sự kiện tốn vàng.' },
        amthuoc: { n: 'Ấm Sắc Thuốc', g: 'herbpot', col: '#c87a4a', r: 0, d: 'Kết thúc mỗi trận: hồi 6% máu tối đa.', u: 'Kết thúc mỗi trận: hồi 10% máu tối đa.' },
        dinh: { n: 'Đỉnh Đồng', g: 'tripod', col: '#e8c870', r: 2, d: '+1 năng lượng tối đa (5 năng lượng mỗi lượt).', u: '+1 năng lượng tối đa. Lượt đầu mỗi trận thêm 1 năng lượng.' },
        tram: { n: 'Lư Trầm', g: 'incense', col: '#e8c870', r: 1, d: 'Vào trận trùm: hồi đầy máu.', u: 'Vào trận trùm: hồi đầy máu và có 15 giáp.' },
        phuong: { n: 'Lông Phượng', g: 'feather', col: '#ff8a3a', r: 2, d: 'Khi gục ngã: hồi sinh với 50% máu, sau đó Lông Phượng biến mất.', u: 'Khi gục ngã: hồi sinh với 75% máu, sau đó Lông Phượng biến mất.' },
        keoquan: { n: 'Đèn Kéo Quân', g: 'kqlantern', col: '#ffb04a', r: 1, d: 'Cứ mỗi 3 lượt, lượt đó +1 năng lượng.', u: 'Cứ mỗi 2 lượt, lượt đó +1 năng lượng.' },
        chieu: { n: 'Chiếu Cói', g: 'mat', col: '#e8d0a0', r: 0, d: 'Nghỉ ở lửa trại hồi thêm 15% máu.', u: 'Nghỉ ở lửa trại hồi thêm 25% máu.' },
        heo: { n: 'Heo Đất', g: 'piggy', col: '#ff9ab4', r: 0, d: 'Vào chợ: nhận lãi 10% số vàng đang có (tối đa 30).', u: 'Vào chợ: nhận lãi 15% số vàng đang có (tối đa 50).' },
        mo: { n: 'Mõ Gỗ', g: 'woodfish', col: '#e07a4a', r: 0, d: 'Đầu mỗi trận, mọi kẻ địch bị Yếu đuối 1.', u: 'Đầu mỗi trận, mọi kẻ địch bị Yếu đuối 2.' },
        quat: { n: 'Quạt Mo', g: 'palmfan', col: '#f6e2b0', r: 0, d: 'Đầu mỗi trận, mọi kẻ địch bị bỏng 3.', u: 'Đầu mỗi trận, mọi kẻ địch bị bỏng 6.' },
        nhan: { n: 'Nhẫn Bạc', g: 'silring', col: '#b8c4d0', r: 0, d: 'Mỗi kẻ địch gục ngã: hồi 3 máu.', u: 'Mỗi kẻ địch gục ngã: hồi 5 máu.' },
        cuon: { n: 'Cuộn Thư', g: 'scroll2', col: '#fff2c0', r: 0, d: 'Thưởng bài sau trận cho chọn trong 4 lá.', u: 'Thưởng bài sau trận cho chọn trong 5 lá.' },
        khan: { n: 'Khăn Rằn', g: 'headband', col: '#ff6a5a', r: 1, d: 'Vào trận khi máu dưới một nửa: +3 sức mạnh.', u: 'Vào trận khi máu dưới một nửa: +5 sức mạnh.' },
        ogiay: { n: 'Ô Giấy', g: 'umbrella', col: '#ffb07a', r: 0, d: 'Đầu mỗi trận, miễn nhiễm hiệu ứng có hại 1 lượt.', u: 'Đầu mỗi trận, miễn nhiễm hiệu ứng có hại 2 lượt.' },
        cong: { n: 'Cồng Chiêng', g: 'gong', col: '#ffe27a', r: 1, d: 'Lượt đầu mỗi trận gây 6 sát thương lên mọi kẻ địch.', u: 'Lượt đầu mỗi trận gây 10 sát thương lên mọi kẻ địch.' },
        coixay: { n: 'Cối Xay Đá', g: 'mill', col: '#d8d0c0', r: 0, d: 'Mỗi lá bị <span class="xoa">Bỏ bài</span>: nhận 2 giáp.', u: 'Mỗi lá bị <span class="xoa">Bỏ bài</span>: nhận 4 giáp.' },
        // ===== CỔ VẬT MỚI =====
        latre: { n: 'Lá Tre', g: 'rl_latre', col: '#7fcf6b', r: 0, d: 'Đầu mỗi trận nhận 4 giáp cho mỗi kẻ địch.', u: 'Đầu mỗi trận nhận 7 giáp cho mỗi kẻ địch.' },
        daomuc: { n: 'Cành Đào', g: 'rl_daomuc', col: '#ffb0c8', r: 0, d: 'Đầu mỗi trận hồi 4 máu.', u: 'Đầu mỗi trận hồi 8 máu.' },
        vongbac: { n: 'Vòng Bạc', g: 'rl_vongbac', col: '#dfe9ff', r: 1, d: 'Đầu mỗi trận, mọi kẻ địch bị lộ sơ hở 1.', u: 'Đầu mỗi trận, mọi kẻ địch bị lộ sơ hở 2.' },
        longchim: { n: 'Lông Chim Xanh', g: 'rl_longchim', col: '#7fb8ff', r: 1, d: 'Đầu mỗi trận né 1 đòn tấn công.', u: 'Đầu mỗi trận né 2 đòn tấn công.' },
        dendau: { n: 'Đèn Dầu', g: 'rl_dendau', col: '#ffb23a', r: 0, d: 'Đầu mỗi lượt, một kẻ địch ngẫu nhiên bị bỏng 2.', u: 'Đầu mỗi lượt, một kẻ địch ngẫu nhiên bị bỏng 4.' },
        donghocat: { n: 'Đồng Hồ Cát', g: 'rl_donghocat', col: '#ffd86a', r: 1, d: 'Lượt thứ 3 mỗi trận nhận thêm 2 năng lượng.', u: 'Lượt thứ 3 mỗi trận nhận thêm 3 năng lượng.' },
        saomai: { n: 'Sao Mai', g: 'rl_saomai', col: '#fff6c0', r: 0, d: 'Đầu mỗi lượt, nếu trên tay còn dưới 3 lá thì rút thêm 1 lá.', u: 'Đầu mỗi lượt, nếu trên tay còn dưới 3 lá thì rút thêm 2 lá.' },
        cohieu: { n: 'Cờ Hiệu', g: 'rl_cohieu', col: '#ff7a6a', r: 0, d: 'Mỗi lượt, lá bài thứ 3 bạn đánh cho 3 giáp.', u: 'Mỗi lượt, lá bài thứ 3 bạn đánh cho 6 giáp.' },
        butlong: { n: 'Bút Lông', g: 'rl_butlong', col: '#d8c0a0', r: 1, d: 'Đánh bài từ 3 năng lượng trở lên: rút 1 lá.', u: 'Đánh bài từ 3 năng lượng trở lên: rút 2 lá.' },
        daychuyen: { n: 'Dây Chuyền Ngọc', g: 'rl_daychuyen', col: '#5fd8a0', r: 0, d: 'Bài tấn công từ 3 năng lượng +4 sát thương.', u: 'Bài tấn công từ 3 năng lượng +7 sát thương.' },
        maimu: { n: 'Mai Rùa', g: 'rl_maimu', col: '#d8b060', r: 0, d: 'Bài 2 năng lượng +2 giáp và +2 sát thương.', u: 'Bài 2 năng lượng +4 giáp và +4 sát thương.' },
        lenhco: { n: 'Huân Chương', g: 'rl_lenhco', col: '#ffd86a', r: 2, d: 'Mỗi kẻ địch gục ngã: nhận 1 năng lượng.', u: 'Mỗi kẻ địch gục ngã: nhận 1 năng lượng và rút 1 lá.' },
        ngocboi: { n: 'Ngọc Bội', g: 'rl_ngocboi', col: '#5fd8a0', r: 1, d: 'Mỗi lần mất máu vì đòn của kẻ địch: nhận 2 giáp.', u: 'Mỗi lần mất máu vì đòn của kẻ địch: nhận 4 giáp.' },
        vangtroi: { n: 'Cây Tiền', g: 'rl_vangtroi', col: '#ffd866', r: 0, d: 'Mỗi kẻ địch gục ngã: nhận 4 vàng.', u: 'Mỗi kẻ địch gục ngã: nhận 8 vàng.' },
        chuoihat: { n: 'Chuỗi Hạt Gỗ', g: 'rl_chuoihat', col: '#d8a060', r: 2, d: 'Mỗi trận, lá <span class="xoa">Xoá</span> đầu tiên bạn dùng không bị xoá.', u: 'Mỗi trận, hai lá <span class="xoa">Xoá</span> đầu tiên bạn dùng không bị xoá.' },
        batquai: { n: 'Bát Quái', g: 'rl_batquai', col: '#ffe27a', r: 1, d: 'Bài có khoảng số ngẫu nhiên tung 2 lần, lấy kết quả cao hơn.', u: 'Bài có khoảng số ngẫu nhiên tung 3 lần, lấy kết quả cao nhất.' },
        trongcom: { n: 'Trống Cơm', g: 'rl_trongcom', col: '#c98a4a', r: 0, d: 'Lá bài đầu tiên bạn đánh mỗi lượt +3 sát thương.', u: 'Lá bài đầu tiên bạn đánh mỗi lượt +6 sát thương.' },
        hugao: { n: 'Hũ Gạo', g: 'rl_hugao', col: '#e8c898', r: 1, d: 'Cuối lượt còn năng lượng: nhận 3 giáp cho mỗi điểm còn lại.', u: 'Cuối lượt còn năng lượng: nhận 5 giáp cho mỗi điểm còn lại.' },
        xaobai: { n: 'Bộ Bài Cũ', g: 'rl_xaobai', col: '#e8d8b0', r: 1, d: 'Mỗi lần chồng bài được xáo lại: hồi 5 máu.', u: 'Mỗi lần chồng bài được xáo lại: hồi 9 máu.' },
        // --- báu vật mới 12/2026: theo truyện Thạch Sanh ---
        danthan: { n: 'Đàn Long Cung', g: 'rl_danthan', col: '#ffd86a', r: 2, d: 'Đầu mỗi trận, mọi kẻ địch bị Yếu đuối 1. Kẻ địch thường còn dưới 20% máu sẽ bỏ chạy (tính như bị hạ).', u: 'Đầu mỗi trận, mọi kẻ địch bị Yếu đuối 2. Kẻ địch thường còn dưới 25% máu sẽ bỏ chạy (tính như bị hạ).' },
        nieucom: { n: 'Niêu Cơm Thần', g: 'rl_nieucom', col: '#e8c898', r: 1, d: 'Thắng trận: hồi 4 máu. Ở lửa trại hồi thêm 10% máu, kể cả khi chọn nâng cấp.', u: 'Thắng trận: hồi 6 máu. Ở lửa trại hồi thêm 15% máu, kể cả khi chọn nâng cấp.' },
        cungvang: { n: 'Cung Vàng', g: 'rl_cungvang', col: '#ffd25a', r: 1, d: 'Lá bài tấn công đầu tiên mỗi trận gây gấp đôi sát thương.', u: 'Hai lá bài tấn công đầu tiên mỗi trận gây gấp đôi sát thương.' },
        // --- cổ vật nội lực 12/2026 ---
        dantien: { n: 'Đan Điền Ngọc', g: 'rl_dantien', col: '#b48cff', r: 1, d: 'Mỗi lượt hồi 5 nội lực (thay vì 2).', u: 'Mỗi lượt hồi 7 nội lực (thay vì 2).' },
        kinhmach: { n: 'Kinh Mạch Đồ', g: 'rl_kinhmach', col: '#9fd8ff', r: 0, d: 'Nội lực tối đa và ban đầu mỗi trận là 35 (thay vì 30).', u: 'Nội lực tối đa và ban đầu mỗi trận là 40 (thay vì 30).' },
        xuco: { n: 'Đồng Xu Cổ', g: 'oldcoin', col: '#ffe27a', r: 1, d: 'Bài May rủi +10% tỉ lệ may.', u: 'Bài May rủi +20% tỉ lệ may.' },
    };
    const hasR = k => R && R.relics.includes(k);
    const upR = k => !!(R && R.rup && R.rup.includes(k));
    const rv = (k, a, b) => hasR(k) ? (upR(k) ? b : a) : 0; // giá trị cổ vật: a thường, b đã nâng cấp
    const rDesc = k => upR(k) ? RELICS[k].u : RELICS[k].d;
    const gp = n => Math.max(1, Math.round(n * (1 - rv('bantinh', .2, .35)))); // giá sau giảm của Bàn Tính
    // ================= QUÁI =================
    // tr: đặc tính. thorns: phản đòn, enrage: +sức mạnh mỗi lần mất máu, armor: giáp cứng (giảm mỗi đòn), regen: hồi máu đầu lượt,
    // leech: hút máu, explode: nổ khi chết, evade: né đòn đầu tiên mỗi lượt, shell: giáp cố định mỗi lượt
    const FOES = {
        soi: { n: 'Sói rừng', a: 'wolf', el: 'kim', hp: 32, tr: { enrage: 1 }, mv: [{ k: 'atk', v: 7 }, { k: 'atk', v: 9 }] },
        madoi: { n: 'Ma đói', a: 'ghost', el: 'tho', hp: 15, tr: { leech: 1 }, mv: [{ k: 'atk', v: 5 }, { k: 'atk', v: 5 }] },
        cao: { n: 'Cáo tinh', a: 'fox', el: 'hoa', hp: 28, mv: [{ k: 'atk', v: 6, weak: 1 }, { k: 'blk', v: 8 }, { k: 'atk', v: 10 }] },
        ran: { n: 'Rắn độc', a: 'snake', el: 'moc', hp: 26, mv: [{ k: 'atk', v: 5 }, { k: 'deb', vuln: 2 }, { k: 'atk', v: 10 }] },
        nhim: { n: 'Nhím gai', a: 'hog', el: 'kim', hp: 26, tr: { thorns: 2 }, mv: [{ k: 'blk', v: 6 }, { k: 'atk', v: 8 }, { k: 'atk', v: 9 }] },
        bolua: { n: 'Bọ lửa', a: 'beetle', el: 'hoa', hp: 16, tr: { explode: 8 }, mv: [{ k: 'atk', v: 5 }, { k: 'atk', v: 6 }] },
        matroi: { n: 'Ma trơi', a: 'wisp', el: 'thuy', hp: 20, tr: { evade: 1 }, mv: [{ k: 'atk', v: 5 }, { k: 'deb', weak: 1 }, { k: 'atk', v: 8 }] },
        rua: { n: 'Rùa đá', a: 'turtle', el: 'tho', hp: 46, tr: { armor: 3 }, mv: [{ k: 'blk', v: 10 }, { k: 'atk', v: 9 }, { k: 'atk', v: 12 }] },
        bangd: { n: 'Đại bàng', a: 'eagle', el: 'kim', hp: 46, mv: [{ k: 'blk', v: 8 }, { k: 'atk', v: 13 }, { k: 'atk', v: 8, hits: 2 }] },
        trau: { n: 'Trâu điên', a: 'buffalo', el: 'tho', hp: 52, tr: { enrage: 2 }, mv: [{ k: 'atk', v: 10 }, { k: 'blk', v: 6 }, { k: 'atk', v: 14 }] },
        cayma: { n: 'Cây ma', a: 'tree', el: 'moc', hp: 43, tr: { regen: 5 }, mv: [{ k: 'atk', v: 8 }, { k: 'blk', v: 10 }, { k: 'atk', v: 12 }] },
        doi: { n: 'Dơi quỷ', a: 'bat', el: 'thuy', hp: 32, tr: { leech: 1, evade: 1, hutkhi: 3 }, mv: [{ k: 'atk', v: 6, hits: 2 }, { k: 'atk', v: 11 }] },
        tuongda: { n: 'Tướng đá', a: 'golem', el: 'tho', hp: 54, tr: { armor: 4, shell: 6, khoamach: 1 }, mv: [{ k: 'atk', v: 12 }, { k: 'atk', v: 16 }] },
        coc: { n: 'Cóc lửa', a: 'toad', el: 'hoa', hp: 24, tr: { resist: 'hoa' }, mv: [{ k: 'atk', v: 6 }, { k: 'blk', v: 6 }, { k: 'atk', v: 8 }] },
        qua: { n: 'Quạ đen', a: 'crow', el: 'kim', hp: 14, tr: { rally: 2 }, mv: [{ k: 'atk', v: 4, hits: 2 }, { k: 'atk', v: 5 }] },
        bun: { n: 'Bùn ma', a: 'slime', el: 'tho', hp: 30, tr: { split: 'bunnho' }, mv: [{ k: 'atk', v: 7 }, { k: 'deb', weak: 1 }, { k: 'atk', v: 8 }] },
        bunnho: { n: 'Bùn con', a: 'slimelet', el: 'tho', hp: 10, mv: [{ k: 'atk', v: 4 }, { k: 'atk', v: 5 }] },
        nghe: { n: 'Nghê đá', a: 'lion', el: 'kim', hp: 48, tr: { resist: 'thuy', ward: 1, khoamach: 1 }, mv: [{ k: 'atk', v: 10 }, { k: 'blk', v: 10 }, { k: 'atk', v: 13 }] },
        luong: { n: 'Thuồng luồng', a: 'loong', el: 'thuy', hp: 52, tr: { resist: 'thuy', regen: 3 }, mv: [{ k: 'atk', v: 9 }, { k: 'atk', v: 6, hits: 2 }, { k: 'blk', v: 10 }] },
        cop: { n: 'Hổ dữ', a: 'tiger', el: 'kim', hp: 40, tr: { grow: 1 }, mv: [{ k: 'atk', v: 7 }, { k: 'atk', v: 10 }, { k: 'atk', v: 5, hits: 2 }] },
        quy: { n: 'Quỷ lửa', a: 'demon', el: 'hoa', hp: 40, tr: { resist: 'hoa', thorns: 2 }, mv: [{ k: 'atk', v: 9 }, { k: 'deb', vuln: 2 }, { k: 'atk', v: 12 }] },
        mangxa: { n: 'Mãng xà tinh', a: 'python', el: 'moc', hp: 78, elite: 1, tr: { resist: 'moc', leech: 1 }, mv: [{ k: 'atk', v: 12 }, { k: 'deb', weak: 2, vuln: 1 }, { k: 'atk', v: 7, hits: 2 }] },
        dalinh: { n: 'Đá linh', a: 'slimebig', el: 'tho', hp: 72, elite: 1, tr: { split: 'bun', ward: 1 }, mv: [{ k: 'atk', v: 11 }, { k: 'blk', v: 12 }, { k: 'atk', v: 15 }] },
        voida: { n: 'Voi đá', a: 'elephant', el: 'tho', hp: 95, mv: [{ k: 'atk', v: 4 }, { k: 'blk', v: 6 }, { k: 'atk', v: 5 }] },
        ong: { n: 'Ong vò vẽ', a: 'wasp', el: 'moc', hp: 9, mv: [{ k: 'atk', v: 3, hits: 3 }, { k: 'atk', v: 4, hits: 2 }] },
        ret: { n: 'Rết chúa', a: 'centipede', el: 'moc', hp: 38, mv: [{ k: 'blk', v: 5 }, { k: 'atk', v: 18 }] },
        casau: { n: 'Cá sấu', a: 'croc', el: 'thuy', hp: 64, tr: { armor: 2 }, mv: [{ k: 'atk', v: 11 }, { k: 'atk', v: 7, hits: 2 }, { k: 'blk', v: 8 }] },
        khidot: { n: 'Khỉ đột', a: 'ape', el: 'tho', hp: 50, tr: { enrage: 2 }, mv: [{ k: 'atk', v: 7 }, { k: 'atk', v: 7 }, { k: 'buff', str: 2 }] },
        cumeo: { n: 'Cú mèo', a: 'owl', el: 'kim', hp: 26, tr: { evade: 1 }, mv: [{ k: 'deb', weak: 2, vuln: 1 }, { k: 'atk', v: 8 }] },
        malai: { n: 'Ma lai', a: 'lai', el: 'hoa', hp: 34, tr: { breaker: 1, hutkhi: 3 }, mv: [{ k: 'atk', v: 9 }, { k: 'atk', v: 6, hits: 2 }] },
        gau: { n: 'Gấu ngựa', a: 'bear', el: 'moc', hp: 70, mv: [{ k: 'atk', v: 14 }, { k: 'blk', v: 8 }, { k: 'atk', v: 16 }] },
        moctinh: { n: 'Mộc tinh', a: 'sprout', el: 'moc', hp: 32, tr: { mend: 6 }, mv: [{ k: 'atk', v: 5 }, { k: 'blk', v: 8 }] },
        haba: { n: 'Hà bá', a: 'haba', el: 'thuy', hp: 110, elite: 1, tr: { shell: 4 }, mv: [{ k: 'atk', v: 9 }, { k: 'summon', u: 'ong' }, { k: 'atk', v: 6, hits: 2 }, { k: 'blk', v: 10 }] },
        ranhoa: { n: 'Rắn lửa', a: 'snake', hue: -100, el: 'hoa', hp: 34, tr: { resist: 'hoa' }, mv: [{ k: 'atk', v: 6 }, { k: 'deb', vuln: 1 }, { k: 'atk', v: 11 }] },
        soibang: { n: 'Sói tuyết', a: 'wolf', hue: 170, el: 'thuy', hp: 36, tr: { evade: 1 }, mv: [{ k: 'atk', v: 6 }, { k: 'atk', v: 4, hits: 2 }, { k: 'atk', v: 9 }] },
        ruavang: { n: 'Rùa vàng', a: 'turtle', hue: 50, el: 'kim', hp: 62, tr: { armor: 2, shell: 4, khoamach: 1 }, mv: [{ k: 'blk', v: 8 }, { k: 'atk', v: 8 }, { k: 'atk', v: 10 }] },
        hotrang: { n: 'Hổ trắng', a: 'tiger', hue: 190, el: 'thuy', hp: 48, tr: { grow: 1 }, mv: [{ k: 'atk', v: 8 }, { k: 'atk', v: 5, hits: 2 }, { k: 'atk', v: 12 }] },
        quylam: { n: 'Quỷ lam', a: 'demon', hue: 190, el: 'thuy', hp: 41, tr: { resist: 'thuy', thorns: 2 }, mv: [{ k: 'atk', v: 8 }, { k: 'deb', weak: 1, vuln: 1 }, { k: 'atk', v: 11 }] },
        ongchua: { n: 'Ong chúa', a: 'wasp', hue: -20, el: 'moc', hp: 27, tr: { rally: 2 }, mv: [{ k: 'summon', u: 'ong' }, { k: 'atk', v: 4, hits: 3 }] },
        cutinh: { n: 'Cú tinh', a: 'owl', hue: 250, el: 'thuy', hp: 74, elite: 1, tr: { evade: 1, mend: 4 }, mv: [{ k: 'deb', weak: 2, vuln: 2 }, { k: 'atk', v: 12 }, { k: 'atk', v: 6, hits: 2 }] },
        hovang: { n: 'Hổ vàng tinh', a: 'tiger', hue: 25, el: 'kim', hp: 90, elite: 1, tr: { grow: 1, armor: 1, khoamach: 1 }, mv: [{ k: 'atk', v: 10 }, { k: 'atk', v: 6, hits: 2 }, { k: 'atk', v: 14 }] },
        chan: { n: 'Chằn tinh', a: 'ogre', el: 'tho', hp: 74, elite: 1, tr: { enrage: 1 }, mv: [{ k: 'atk', v: 11 }, { k: 'buff', str: 2 }, { k: 'atk', v: 14 }] },
        thuyq: { n: 'Thủy quái', a: 'octo', el: 'thuy', hp: 68, elite: 1, tr: { regen: 4 }, mv: [{ k: 'atk', v: 10 }, { k: 'blk', v: 12 }, { k: 'atk', v: 17 }] },
        phap: { n: 'Phù thủy', a: 'mage', el: 'hoa', hp: 52, elite: 1, mv: [{ k: 'summon', u: 'madoi' }, { k: 'atk', v: 7, curse: 1 }, { k: 'atk', v: 12 }, { k: 'summon', u: 'bolua' }] },
        nhen: { n: 'Nhện tinh', a: 'spider', el: 'moc', hp: 62, elite: 1, tr: { thorns: 3 }, mv: [{ k: 'deb', weak: 2 }, { k: 'atk', v: 8, hits: 2 }, { k: 'atk', v: 15 }] },
        dieuhau: { n: 'Diều hâu săn', a: 'eagle', hue: -60, el: 'moc', hp: 40, mv: [{ k: 'atk', v: 7 }, { k: 'deb', crit: 1 }, { k: 'atk', v: 5, hits: 2 }] },
        phapbong: { n: 'Pháp sư bóng', a: 'mage', hue: 160, el: 'thuy', hp: 70, elite: 1, tr: { hutkhi: 5 }, mv: [{ k: 'deb', crit: 2, weak: 1 }, { k: 'atk', v: 8, hits: 2 }, { k: 'blk', v: 12 }, { k: 'atk', v: 14 }] },
        // --- quái mới 12/2026: theo truyện Thạch Sanh ---
        lythong: { n: 'Lý Thông', a: 'lythong', el: 'kim', hp: 70, elite: 1, tr: { evade: 1 }, mv: [{ k: 'deb', curse: 2 }, { k: 'atk', v: 12 }, { k: 'blk', v: 10 }, { k: 'atk', v: 7, hits: 2 }] },
        melythong: { n: 'Mẹ Lý Thông', a: 'ghost', hue: 300, el: 'tho', hp: 32, tr: { mend: 6 }, mv: [{ k: 'blk', v: 8 }, { k: 'atk', v: 5 }, { k: 'deb', weak: 1 }] },
        linhch: { n: 'Lính chư hầu', a: 'linhch', el: 'kim', hp: 26, tr: { rally: 1 }, mv: [{ k: 'atk', v: 8 }, { k: 'blk', v: 6 }, { k: 'atk', v: 5, hits: 2 }] },
        honchan: { n: 'Hồn Chằn tinh', a: 'ogre', hue: 80, el: 'tho', hp: 36, tr: { evade: 1 }, mv: [{ k: 'atk', v: 10 }, { k: 'deb', weak: 1 }, { k: 'atk', v: 6, hits: 2 }] },
        hondb: { n: 'Hồn Đại bàng', a: 'eagle', hue: 150, el: 'kim', hp: 30, tr: { evade: 1 }, mv: [{ k: 'atk', v: 5, hits: 2 }, { k: 'atk', v: 9 }] },
        // trùm có cơ chế riêng
        quythach: { n: 'Quy thạch', a: 'turtle', hue: 30, el: 'tho', hp: 110, boss: 1, tr: { bulwark: 15, khoamach: 1 }, mv: [{ k: 'atk', v: 0 }] },
        nguuma: { n: 'Ngưu ma vương', a: 'buffalo', hue: -35, el: 'hoa', hp: 140, boss: 1, tr: { phase: 1 }, mv: [{ k: 'atk', v: 10 }, { k: 'blk', v: 14 }, { k: 'atk', v: 7, hits: 2 }],
            mv2: [{ k: 'atk', v: 6, hits: 3 }, { k: 'buff', str: 3 }, { k: 'atk', v: 22 }] },
        bachcot: { n: 'Bạch cốt tinh', a: 'lai', hue: 180, el: 'kim', hp: 100, boss: 1, tr: { revive: 1, hutkhi: 4 }, mv: [{ k: 'deb', crit: 2 }, { k: 'atk', v: 8, hits: 2 }, { k: 'atk', v: 6, weak: 1 }, { k: 'blk', v: 12 }, { k: 'atk', v: 18 }] },
        thuytinh: { n: 'Thủy Tinh', a: 'loong', hue: -50, el: 'thuy', hp: 125, boss: 1, tr: { charge: 26 }, mv: [{ k: 'atk', v: 8, hits: 2 }, { k: 'charge' }, { k: 'atk', v: 30, big: 1 }, { k: 'blk', v: 14 }, { k: 'atk', v: 10 }, { k: 'charge' }, { k: 'atk', v: 30, big: 1 }] },
        chua: { n: 'Chằn tinh chúa', a: 'ogreking', el: 'tho', hp: 115, boss: 1, tr: { armor: 1, enrage: 1 }, mv: [{ k: 'atk', v: 9 }, { k: 'blk', v: 12 }, { k: 'atk', v: 6, hits: 2 }, { k: 'atk', v: 15 }] },
        daibangtinh: { n: 'Đại bàng tinh', a: 'eagle', hue: 200, el: 'kim', hp: 120, boss: 1, tr: { evade: 1 }, mv: [{ k: 'atk', v: 5, hits: 3 }, { k: 'summon', u: 'qua' }, { k: 'deb', vuln: 1 }, { k: 'atk', v: 18 }] },
        ho: { n: 'Hồ ly chín đuôi', a: 'ninefox', el: 'hoa', hp: 135, boss: 1, tr: { evade: 1 }, mv: [{ k: 'atk', v: 5, hits: 3 }, { k: 'deb', weak: 1, vuln: 1, curse: 1 }, { k: 'blk', v: 14 }, { k: 'atk', v: 21 }] },
    };
    const TRAITS = {
        thorns: v => ['thorn', 'Phản đòn ' + v, 'Mỗi đòn đánh trúng, bạn mất ' + v + ' máu.'],
        enrage: v => ['rage', 'Nổi giận ' + v, 'Lần đầu mất máu mỗi lượt, +' + v + ' sức mạnh.'],
        armor: v => ['armor', 'Giáp cứng ' + v, 'Mỗi đòn giảm ' + v + ' sát thương (đòn xuyên giáp bỏ qua).'],
        regen: v => ['regen', 'Hồi máu ' + v, 'Hồi ' + v + ' máu mỗi lượt.'],
        leech: () => ['fang', 'Hút máu', 'Hồi máu bằng 25% sát thương gây cho bạn.'],
        explode: v => ['bomb', 'Nổ ' + v, 'Khi chết nổ, gây ' + v + ' sát thương cho bạn.'],
        evade: () => ['ghost', 'Hư ảo', 'Giảm một nửa sát thương của đòn đầu tiên mỗi lượt của bạn.'],
        shell: v => ['shell', 'Vỏ đá ' + v, 'Có sẵn ' + v + ' giáp mỗi lượt.'],
        resist: v => ['resist', 'Kháng ' + EN[v], 'Không nhận sát thương và hiệu ứng' + (v === 'hoa' ? ' (kể cả bỏng)' : '') + ' từ bài hành ' + EN[v] + '.'],
        split: v => ['split', 'Phân thân', 'Khi chết tách thành 2 ' + FOES[v].n + '.'],
        ward: () => ['ward', 'Bùa hộ mệnh', 'Miễn nhiễm yếu, sơ hở, bỏng và đóng băng.'],
        rally: v => ['horn', 'Bầy đàn ' + v, 'Khi đồng bọn chết, +' + v + ' sức mạnh.'],
        grow: v => ['up', 'Hung hăng ' + v, 'Mỗi lượt của nó +' + v + ' sức mạnh.'],
        breaker: () => ['vuln', 'Phá giáp', 'Đòn đánh bỏ qua giáp của bạn.'],
        mend: v => ['regen', 'Chữa lành ' + v, 'Hồi ' + v + ' máu cho đồng bọn yếu nhất vào mỗi lượt.'],
        bulwark: v => ['shell', 'Khiên đá', 'Đòn đánh mạnh bằng số giáp đang có. Vỡ giáp thì nghỉ 1 lượt, lượt sau dựng lại giáp dày hơn.'],
        phase: () => ['rage', 'Hai pha', 'Dưới nửa máu thì nổi điên: xóa hiệu ứng có hại, +3 sức mạnh, đổi chiêu.'],
        revive: () => ['skull', 'Bất tử', 'Lần đầu chết sẽ sống lại với nửa máu và +2 sức mạnh.'],
        khoamach: () => ['nlx', 'Khoá mạch', 'Đòn đánh của nó không cho bạn nội lực.'],
        hutkhi: v => ['nld', 'Hút nội lực ' + v, 'Mỗi đòn đánh trúng bạn rút đi ' + v + ' nội lực, và không cho bạn nội lực.'],
        charge: v => ['bomb', 'Tụ lực', 'Tụ lực một lượt rồi tung đòn rất mạnh. Trong lượt nó tụ lực, gây đủ số sát thương ghi cạnh biểu tượng bom để phá thế.'],
    };
    const FIGHTS_A = [['soi'], ['madoi', 'madoi'], ['cao', 'ran'], ['nhim', 'madoi'], ['bolua', 'bolua'], ['matroi', 'ran'], ['bun'], ['coc', 'qua'],
        ['ong', 'ong', 'ong'], ['cumeo', 'qua'], ['voida'], ['ong', 'moctinh'],
        ['madoi', 'madoi', 'madoi'], ['qua', 'qua', 'bolua'], ['coc', 'madoi', 'qua']];
    const FIGHTS_B = [['bangd'], ['rua', 'bolua'], ['trau'], ['cayma', 'madoi'], ['doi', 'nhim'], ['tuongda'], ['matroi', 'matroi', 'madoi'], ['nghe', 'qua'], ['luong'],
        ['cop', 'qua', 'qua'], ['quy', 'matroi'], ['bun', 'coc', 'ran'], ['nghe', 'bolua', 'madoi'], ['cop', 'cayma'],
        ['ret', 'ong'], ['casau'], ['khidot', 'ong'], ['malai', 'matroi'], ['gau'], ['voida', 'moctinh', 'bolua'], ['casau', 'moctinh'], ['malai', 'ret'],
        ['ranhoa', 'ongchua'], ['soibang', 'soibang'], ['ruavang'], ['hotrang', 'qua'], ['quylam', 'ongchua', 'ong'], ['ranhoa', 'soibang'], ['dieuhau'], ['dieuhau', 'qua'],
        ['linhch', 'linhch', 'linhch'], ['honchan', 'hondb']];
    const ELITES = [['chan'], ['thuyq'], ['phap'], ['nhen'], ['mangxa'], ['dalinh'], ['haba'], ['cutinh'], ['hovang'], ['phapbong'], ['melythong', 'lythong']];
    // mỗi vòng 8 tầng, gặp gỡ cố định theo vị trí; hành trình không giới hạn
    const RARE = .2; // tỉ lệ gặp sự kiện nâng cấp cổ vật
    const CYC = 8, POS = ['fight', 'fight', 'elite?', 'shop', 'elite?', 'event', 'rest', 'boss'];
    const tierOf = s => Math.floor(s / CYC);
    const BOSS_A = ['chua', 'quythach', 'nguuma', 'daibangtinh'], BOSS_B = ['ho', 'bachcot', 'thuytinh'];
    function bossFor(tier) { const b = pick(tier % 2 ? BOSS_B : BOSS_A); if (tier >= 2)
        return tier % 2 ? ['matroi', b] : ['qua', b, 'qua']; return [b]; }
    // ================= VẼ (canvas 2D) =================
    const OUT = '#1c0e08';
    function ink(c, w) { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OUT; c.lineWidth = w || 3.2; }
    function E(c, x, y, rx, ry, f, rot, ns) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); if (f) {
        c.fillStyle = f;
        c.fill();
    } if (!ns)
        c.stroke(); }
    function P(c, pts, f, open, ns) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2)
        c.lineTo(pts[i], pts[i + 1]); if (!open)
        c.closePath(); if (f) {
        c.fillStyle = f;
        c.fill();
    } if (!ns)
        c.stroke(); }
    function Q(c, d, f, ns) { const p = new Path2D(d); if (f) {
        c.fillStyle = f;
        c.fill(p);
    } if (!ns)
        c.stroke(p); }
    function L(c, x0, y0, x1, y1, a, b) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
    function RG(c, x, y, r, a, b) { const g = c.createRadialGradient(x, y - r * .3, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
    function shadow(c, x, y, rx) { c.save(); c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(x, y, rx, rx * .22, 0, 0, TAU); c.fill(); c.restore(); }
    function blink(t, s) { const p = (t * .55 + s) % 4.2; return p < .14 ? Math.max(.08, Math.abs(p - .07) / .07) : 1; }
    function eye(c, x, y, r, t, s, iris, angry, side) {
        const b = blink(t, s);
        c.save();
        ink(c, 2);
        E(c, x, y, r, r * b, '#fff8e6');
        if (b > .4) {
            E(c, x + (side || 0) * r * .25, y + r * .1, r * .55, r * .6 * b, iris || '#2a1a10', 0, true);
            E(c, x + (side || 0) * r * .25 - r * .18, y - r * .15, r * .18, r * .18, '#fff', 0, true);
        }
        if (angry) {
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(x - r * 1.2 * angry, y - r * 1.25);
            c.lineTo(x + r * 1.1 * angry, y - r * .7);
            c.stroke();
        }
        c.restore();
    }
    function glowEye(c, x, y, r, col, t) { c.save(); c.shadowColor = col; c.shadowBlur = 10; E(c, x, y, r, r * (.8 + .2 * Math.sin(t * 5)), col, 0, true); c.restore(); }
    function legs(c, xs, y0, len, w, col, t, sp) { xs.forEach((x, i) => { const sw = Math.sin(t * (sp || 3) + i * 1.7) * 2; P(c, [x - w / 2, y0, x + w / 2, y0, x + w / 2 + sw, y0 + len, x - w / 2 - 2 + sw, y0 + len], col); }); }
    // --- từng con quái: hệ toạ độ 200x200, chân chạm y≈186 ---
    const ART = {
        wolf(c, t) {
            const b = Math.sin(t * 2.2) * 2;
            shadow(c, 100, 186, 66);
            ink(c);
            c.save();
            c.translate(48, 118 + b);
            c.rotate(Math.sin(t * 3) * .22 - .2);
            Q(c, 'M0 0 C-26 -6 -38 -34 -22 -56 C-16 -34 -4 -20 12 -8Z', '#5d6676');
            c.restore();
            legs(c, [62, 82], 132 + b, 52, 14, '#4f5868', t, 0);
            legs(c, [126, 146], 134 + b, 50, 14, '#5d6676', t, 0);
            E(c, 100, 126 + b, 56, 30, L(c, 0, 96, 0, 156, '#8e98a8', '#5d6676'));
            E(c, 116, 140 + b, 30, 13, '#c3cad4', 0, true);
            c.save();
            c.translate(150, 96 + b);
            c.rotate(Math.sin(t * 1.6) * .05);
            P(c, [-16, -12, -10, -44, 2, -18], '#6d7686');
            P(c, [2, -16, 14, -44, 18, -10], '#6d7686');
            E(c, 0, 0, 27, 23, '#8e98a8');
            P(c, [10, -4, 44, 6, 40, 14, 10, 16], '#a7b0bd');
            E(c, 42, 7, 5, 4, '#111');
            P(c, [18, 14, 22, 22, 26, 14], '#fff', false);
            P(c, [28, 14, 31, 21, 34, 13], '#fff', false);
            eye(c, 4, -5, 6, t, .3, '#f2c14e', 1, 1);
            c.restore();
        },
        ghost(c, t) {
            const f = Math.sin(t * 2) * 6;
            c.save();
            c.globalAlpha = .9;
            shadow(c, 100, 186, 40);
            c.restore();
            ink(c);
            c.save();
            c.translate(0, f - 8);
            const w = Math.sin(t * 4) * 5;
            Q(c, `M58 168 Q54 62 100 56 Q146 62 142 168 Q132 ${156 + w} 121 170 Q110 ${156 - w} 100 170 Q90 ${156 + w} 79 170 Q68 ${156 - w} 58 168Z`, L(c, 0, 56, 0, 170, '#eef3e2', '#a9b8a4'));
            E(c, 82, 102, 10, 14, '#2a1f2a');
            E(c, 118, 102, 10, 14, '#2a1f2a');
            glowEye(c, 82, 104, 3.5, '#c7ff9a', t);
            glowEye(c, 118, 104, 3.5, '#c7ff9a', t);
            E(c, 100, 136, 12, 9 + Math.sin(t * 6) * 3, '#3a1f2a');
            c.restore();
        },
        fox(c, t, nine) {
            const b = Math.sin(t * 2.4) * 2;
            shadow(c, 100, 186, 64);
            ink(c);
            const tails = nine ? 9 : 1;
            for (let i = 0; i < tails; i++) {
                c.save();
                const a = nine ? -1.25 + i * .31 : -.4;
                c.translate(56, 128 + b);
                c.rotate(a + Math.sin(t * 2.5 + i) * .12);
                if (nine) {
                    c.shadowColor = '#ffb04a';
                    c.shadowBlur = 12;
                }
                Q(c, 'M0 0 C-14 -20 -16 -60 4 -80 C10 -60 22 -40 14 -6Z', L(c, 0, -80, 0, 0, '#fff3e0', nine ? '#ff8a3c' : '#e8742f'));
                c.restore();
            }
            legs(c, [72, 90], 136 + b, 46, 12, '#b85a22', t, 0);
            legs(c, [122, 140], 138 + b, 44, 12, '#c9652a', t, 0);
            E(c, 104, 128 + b, 50, 27, L(c, 0, 100, 0, 156, '#f58f45', '#c95d22'));
            E(c, 128, 138 + b, 22, 14, '#fff1de', 0, true);
            c.save();
            c.translate(148, 98 + b);
            P(c, [-18, -10, -16, -46, -2, -18], '#e8742f');
            P(c, [0, -18, 14, -46, 18, -8], '#e8742f');
            P(c, [-14, -14, -13, -36, -4, -18], '#3a1a10', false, true);
            E(c, 0, 0, 25, 21, '#f58f45');
            P(c, [8, 2, 40, 10, 10, 18], '#fff1de');
            E(c, 39, 10, 4, 3.5, '#111');
            eye(c, 2, -4, 5.5, t, 1.1, nine ? '#ff3b30' : '#3a1a10', .8, 1);
            c.restore();
            if (nine) {
                c.save();
                c.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 5; i++) {
                    const a = t * 1.3 + i * 1.26;
                    E(c, 100 + Math.cos(a) * 70, 100 + Math.sin(a) * 30, 5, 5, 'rgba(255,140,60,.7)', 0, true);
                }
                c.restore();
            }
        },
        snake(c, t, pal) {
            const K = pal || ['#2f7a32', '#3f9a3e', '#4fae48', '#d8c24a', '#5fbf52'];
            shadow(c, 100, 186, 60);
            ink(c);
            E(c, 100, 168, 58, 16, K[0]);
            E(c, 100, 152, 46, 14, K[1]);
            E(c, 102, 138, 34, 11, K[2]);
            c.save();
            for (let i = 0; i < 9; i++) {
                const a = i * .7;
                E(c, 100 + Math.cos(a) * 44, 166 + Math.sin(a) * 6, 4, 2.5, K[3], 0, true);
            }
            c.restore();
            const sx = Math.sin(t * 2) * 8;
            c.save();
            c.lineWidth = 22;
            c.strokeStyle = OUT;
            c.beginPath();
            c.moveTo(108, 134);
            c.bezierCurveTo(132, 110, 92 + sx, 86, 110 + sx, 58);
            c.stroke();
            c.lineWidth = 16;
            c.strokeStyle = K[2];
            c.stroke();
            c.restore();
            ink(c);
            c.save();
            c.translate(112 + sx, 52);
            c.rotate(Math.sin(t * 2) * .1);
            if (pal) {
                P(c, [-16, -8, -30, -26, -6, -12], K[3]);
                P(c, [16, -8, 30, -26, 6, -12], K[3]);
            }
            E(c, 0, 0, 20, 14, K[4]);
            E(c, 4, 6, 12, 6, '#d8e8a0', 0, true);
            if ((t * 1.5) % 2 < .6) {
                c.save();
                c.strokeStyle = '#d12b2b';
                c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(18, 4);
                c.lineTo(32, 6);
                c.lineTo(36, 2);
                c.moveTo(32, 6);
                c.lineTo(36, 10);
                c.stroke();
                c.restore();
            }
            eye(c, -2, -5, 5, t, .5, '#d12b2b', .6, 1);
            eye(c, 10, -5, 4, t, .5, '#d12b2b', 0, 1);
            c.restore();
        },
        hog(c, t) {
            const b = Math.sin(t * 2.6) * 1.5;
            shadow(c, 100, 186, 62);
            ink(c);
            for (let i = 0; i < 17; i++) {
                const a = Math.PI + .15 + i * (Math.PI - .3) / 16, r1 = 46, r2 = 76 + (i % 2) * 10 + Math.sin(t * 3 + i) * 2;
                P(c, [96 + Math.cos(a - .05) * r1, 140 + b + Math.sin(a - .05) * r1 * .8, 96 + Math.cos(a) * r2, 140 + b + Math.sin(a) * r2 * .8, 96 + Math.cos(a + .05) * r1, 140 + b + Math.sin(a + .05) * r1 * .8], i % 2 ? '#e8e0c8' : '#b7a98a');
            }
            legs(c, [70, 92, 112, 130], 156 + b, 28, 11, '#5a3a24', t, 0);
            E(c, 96, 142 + b, 54, 30, L(c, 0, 112, 0, 172, '#8a6440', '#5a3a24'));
            E(c, 148, 150 + b, 22, 16, '#a07850');
            E(c, 166, 154 + b, 8, 7, '#4a2a18');
            eye(c, 146, 142 + b, 5, t, 2, '#111', .7, 1);
        },
        beetle(c, t) {
            const b = Math.abs(Math.sin(t * 5)) * 2;
            shadow(c, 100, 186, 56);
            ink(c, 2.6);
            for (let i = 0; i < 3; i++) {
                const x = 72 + i * 28, sw = Math.sin(t * 8 + i) * 4;
                c.beginPath();
                c.moveTo(x, 160);
                c.lineTo(x - 12 + sw, 184);
                c.moveTo(x + 4, 160);
                c.lineTo(x + 16 - sw, 184);
                c.stroke();
            }
            ink(c);
            E(c, 150, 142 - b, 18, 15, '#2a1a14');
            eye(c, 156, 138 - b, 4, t, 0, '#ff5a2a', 0, 1);
            c.beginPath();
            c.moveTo(160, 130 - b);
            c.quadraticCurveTo(178, 110, 172, 100);
            c.moveTo(150, 128 - b);
            c.quadraticCurveTo(160, 104, 150, 96);
            c.stroke();
            E(c, 100, 140 - b, 54, 36, L(c, 0, 104, 0, 176, '#ff6a3a', '#a8200e'));
            c.beginPath();
            c.moveTo(100, 104 - b);
            c.lineTo(100, 176 - b);
            c.stroke();
            const g = .5 + .5 * Math.sin(t * 4);
            c.save();
            c.shadowColor = '#ffd23a';
            c.shadowBlur = 8 + g * 8;
            [[78, 128], [80, 154], [122, 128], [120, 154], [100, 116]].forEach(([x, y]) => E(c, x, y - b, 6, 6, `rgba(255,${200 + g * 50},80,1)`, 0, true));
            c.restore();
        },
        wisp(c, t) {
            const f = Math.sin(t * 2.4) * 8;
            c.save();
            c.globalAlpha = .6;
            shadow(c, 100, 186, 34);
            c.restore();
            c.save();
            c.translate(100, 120 + f);
            const s = 1 + Math.sin(t * 9) * .04;
            c.scale(s, 2 - s);
            c.shadowColor = '#5ad0ff';
            c.shadowBlur = 24;
            ink(c, 3);
            Q(c, `M0 50 C-40 50 -46 10 -26 -12 C-20 -26 -6 -30 0 -62 C${10 + Math.sin(t * 6) * 6} -40 34 -30 30 -6 C46 14 40 50 0 50Z`, RG(c, 0, 20, 60, '#e8fbff', '#2a8ad8'));
            c.restore();
            ink(c);
            E(c, 88, 128 + f, 7, 10, '#0e2a4a');
            E(c, 112, 128 + f, 7, 10, '#0e2a4a');
            glowEye(c, 88, 130 + f, 3, '#fff', t);
            glowEye(c, 112, 130 + f, 3, '#fff', t);
        },
        turtle(c, t) {
            const b = Math.sin(t * 1.4) * 1.5;
            shadow(c, 100, 186, 72);
            ink(c);
            legs(c, [56, 80, 120, 144], 158, 26, 16, '#6a7a5a', t, 0);
            c.save();
            c.translate(160, 150 + b);
            E(c, 0, 0, 22, 17, '#7a8a66');
            eye(c, 6, -4, 5, t, .8, '#111', .9, 1);
            c.restore();
            Q(c, `M30 166 Q34 ${96 + b} 100 ${90 + b} Q166 ${96 + b} 170 166Z`, L(c, 0, 90, 0, 166, '#a9a299', '#5e5850'));
            c.save();
            c.lineWidth = 2.4;
            [[100, 110], [70, 130], [130, 130], [100, 146], [52, 156], [148, 156]].forEach(([x, y]) => P(c, [x - 14, y + b, x - 7, y - 12 + b, x + 7, y - 12 + b, x + 14, y + b, x + 7, y + 12 + b, x - 7, y + 12 + b], 'rgba(255,255,255,.08)'));
            c.restore();
            c.beginPath();
            c.moveTo(30, 166);
            c.lineTo(170, 166);
            c.stroke();
        },
        eagle(c, t) {
            const fl = Math.sin(t * 5);
            shadow(c, 100, 186, 46);
            ink(c);
            [-1, 1].forEach(sd => {
                c.save();
                c.translate(100 + sd * 14, 104);
                c.scale(sd, 1);
                c.rotate(-.3 + fl * .35);
                Q(c, 'M0 0 C30 -40 70 -50 92 -34 C78 -30 84 -18 70 -14 C78 -6 66 2 56 0 C60 8 46 12 38 8 C26 20 10 18 0 14Z', L(c, 0, -50, 0, 20, '#8a5a2a', '#4a2a10'));
                c.restore();
            });
            E(c, 100, 124, 28, 40, L(c, 0, 84, 0, 164, '#7a4a20', '#4a2a10'));
            P(c, [86, 160, 82, 184, 92, 176, 100, 186, 108, 176, 118, 184, 114, 160], '#4a2a10');
            E(c, 100, 80, 22, 20, '#f6f0e2');
            P(c, [104, 82, 126, 90, 106, 96], '#f2c14e');
            eye(c, 104, 74, 5, t, 1.7, '#3a1a08', .9, 1);
        },
        buffalo(c, t) {
            const b = Math.sin(t * 2) * 2;
            shadow(c, 100, 186, 74);
            ink(c);
            legs(c, [52, 74, 124, 146], 140 + b, 46, 16, '#2a2622', t, 0);
            E(c, 96, 128 + b, 66, 38, L(c, 0, 90, 0, 166, '#5a524a', '#2a2622'));
            c.save();
            c.translate(158, 112 + b);
            c.rotate(Math.sin(t * 2) * .06);
            c.save();
            c.lineWidth = 9;
            c.strokeStyle = OUT;
            c.beginPath();
            c.moveTo(-14, -16);
            c.bezierCurveTo(-40, -30, -34, -54, -14, -56);
            c.moveTo(10, -18);
            c.bezierCurveTo(30, -36, 24, -56, 6, -60);
            c.stroke();
            c.lineWidth = 5.5;
            c.strokeStyle = '#e8dcc0';
            c.stroke();
            c.restore();
            ink(c);
            E(c, 0, 0, 28, 26, '#4a443e');
            E(c, 6, 18, 18, 11, '#8a7a6a');
            E(c, 1, 18, 2.5, 2.5, '#111');
            E(c, 11, 18, 2.5, 2.5, '#111');
            glowEye(c, -8, -4, 4.5, '#ff3b2a', t);
            glowEye(c, 12, -4, 4.5, '#ff3b2a', t);
            c.restore();
            c.save();
            c.globalAlpha = .5;
            for (let i = 0; i < 3; i++) {
                const p = (t * .8 + i / 3) % 1;
                E(c, 170 + p * 20, 132 - p * 14 + b, 3 + p * 6, 3 + p * 6, '#ddd', 0, true);
            }
            c.restore();
        },
        tree(c, t) {
            const sw = Math.sin(t * 1.5) * .06;
            shadow(c, 100, 186, 66);
            ink(c);
            Q(c, 'M70 186 Q78 150 76 110 L124 110 Q122 150 132 186 Q116 178 100 186 Q86 178 70 186Z', L(c, 0, 110, 0, 186, '#7a5032', '#4a2c18'));
            [-1, 1].forEach(sd => { c.save(); c.translate(100 + sd * 22, 118); c.rotate(sd * (.5 + Math.sin(t * 2 + sd) * .12)); c.lineWidth = 9; c.strokeStyle = OUT; c.beginPath(); c.moveTo(0, 0); c.lineTo(sd * 30, -28); c.lineTo(sd * 46, -24); c.stroke(); c.lineWidth = 5.5; c.strokeStyle = '#6a4228'; c.stroke(); c.restore(); });
            ink(c);
            c.save();
            c.translate(100, 70);
            c.rotate(sw);
            [[-34, 10, 30], [32, 12, 28], [0, -16, 36], [-12, 22, 26], [16, 24, 24]].forEach(([x, y, r], i) => E(c, x, y, r, r * .9, ['#2f7a32', '#3f8f3a', '#4fa848', '#357f36', '#2a6a2c'][i]));
            c.restore();
            E(c, 88, 136, 7, 9, '#1a0e06');
            E(c, 112, 136, 7, 9, '#1a0e06');
            glowEye(c, 88, 137, 3, '#c7ff5a', t);
            glowEye(c, 112, 137, 3, '#c7ff5a', t);
            Q(c, 'M88 158 Q100 150 112 158 Q100 166 88 158Z', '#1a0e06');
        },
        bat(c, t) {
            const fl = Math.sin(t * 8), y = 110 + Math.sin(t * 2) * 8;
            c.save();
            c.globalAlpha = .6;
            shadow(c, 100, 186, 34);
            c.restore();
            ink(c);
            [-1, 1].forEach(sd => {
                c.save();
                c.translate(100 + sd * 12, y);
                c.scale(sd, 1 - fl * .35);
                c.rotate(-fl * .25);
                Q(c, 'M0 0 C20 -30 60 -40 80 -20 C70 -10 74 4 62 6 C56 -2 46 4 44 12 C36 4 24 10 22 16 C14 8 6 10 0 12Z', L(c, 0, -40, 0, 16, '#6a3a8a', '#2a1440'));
                c.restore();
            });
            E(c, 100, y + 6, 18, 22, '#3a2050');
            P(c, [88, y - 10, 84, y - 30, 96, y - 14], '#3a2050');
            P(c, [104, y - 14, 116, y - 30, 112, y - 10], '#3a2050');
            glowEye(c, 93, y, 3.5, '#ff4a4a', t);
            glowEye(c, 107, y, 3.5, '#ff4a4a', t);
            P(c, [94, y + 12, 96, y + 18, 98, y + 12], '#fff', false);
            P(c, [102, y + 12, 104, y + 18, 106, y + 12], '#fff', false);
        },
        golem(c, t) {
            const b = Math.sin(t * 1.2) * 1.5;
            shadow(c, 100, 186, 66);
            ink(c);
            const R = (x, y, w, h, f) => { c.beginPath(); c.roundRect(x, y, w, h, 8); c.fillStyle = f; c.fill(); c.stroke(); };
            R(64, 146, 28, 40, '#6e6a62');
            R(108, 146, 28, 40, '#6e6a62');
            R(34, 92 + b, 26, 60, '#7e7a70');
            R(140, 92 + b, 26, 60, '#7e7a70');
            R(56, 84 + b, 88, 72, L(c, 0, 84, 0, 156, '#a8a296', '#6e6a62'));
            R(74, 44 + b, 52, 44, '#8e897e');
            c.save();
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(70, 100 + b);
            c.lineTo(84, 116 + b);
            c.lineTo(78, 130 + b);
            c.moveTo(126, 96 + b);
            c.lineTo(116, 112 + b);
            c.stroke();
            c.restore();
            glowEye(c, 90, 64 + b, 5, '#5ae8ff', t);
            glowEye(c, 110, 64 + b, 5, '#5ae8ff', t);
            c.save();
            c.shadowColor = '#5ae8ff';
            c.shadowBlur = 14;
            E(c, 100, 120 + b, 10, 10, '#9ff4ff', 0, true);
            c.restore();
        },
        ogre(c, t, king) {
            const b = Math.sin(t * 1.8) * 2.5, sk = king ? '#7a3a8a' : '#5f8a34', sk2 = king ? '#4a1a5a' : '#3a5a1c';
            shadow(c, 100, 188, 70);
            ink(c);
            const R = (x, y, w, h, f, r) => { c.beginPath(); c.roundRect(x, y, w, h, r || 10); c.fillStyle = f; c.fill(); c.stroke(); };
            R(66, 140, 26, 46, sk2);
            R(108, 140, 26, 46, sk2);
            c.save();
            c.translate(150, 96 + b);
            c.rotate(-.5 + Math.sin(t * 1.8) * .12);
            R(-8, -70, 16, 80, '#6a4228', 6);
            E(c, 0, -74, 18, 16, '#7a5032');
            c.save();
            c.lineWidth = 2.2;
            [[-10, -82], [8, -86], [12, -68], [-12, -66]].forEach(([x, y]) => P(c, [x, y, x + (x > 0 ? 8 : -8), y - 4, x + (x > 0 ? 2 : -2), y + 4], '#ddd'));
            c.restore();
            c.restore();
            R(54, 74 + b, 92, 76, L(c, 0, 74, 0, 150, sk, sk2), 26);
            Q(c, `M60 ${132 + b} L140 ${132 + b} L134 ${158 + b} L66 ${158 + b}Z`, king ? '#d8b864' : '#7a4a22');
            R(34, 84 + b, 24, 58, sk, 12);
            R(142, 84 + b, 24, 50, sk, 12);
            if (king) {
                E(c, 52, 84 + b, 20, 14, '#d8b864');
                E(c, 148, 84 + b, 20, 14, '#d8b864');
            }
            c.save();
            c.translate(100, 56 + b);
            P(c, [-26, -18, -36, -46, -14, -24], '#e8dcc0');
            P(c, [26, -18, 36, -46, 14, -24], '#e8dcc0');
            E(c, 0, 0, 32, 30, sk);
            if (king) {
                P(c, [-22, -24, -16, -46, -6, -30, 0, -50, 6, -30, 16, -46, 22, -24], '#f2c14e');
            }
            eye(c, -11, -4, 6.5, t, .9, '#ff3b2a', 1, 0);
            eye(c, 11, -4, 6.5, t, .9, '#ff3b2a', -1, 0);
            Q(c, 'M-16 14 Q0 26 16 14 L14 20 Q0 30 -14 20Z', '#3a0e0a');
            P(c, [-12, 16, -9, 6, -6, 17], '#fff');
            P(c, [12, 16, 9, 6, 6, 17], '#fff');
            c.restore();
            if (king) {
                c.save();
                c.globalCompositeOperation = 'lighter';
                c.globalAlpha = .25 + .15 * Math.sin(t * 3);
                E(c, 100, 110, 90, 90, RG(c, 100, 110, 90, '#b04aff', 'rgba(0,0,0,0)'), 0, true);
                c.restore();
            }
        },
        octo(c, t) {
            shadow(c, 100, 186, 70);
            ink(c);
            for (let i = 0; i < 6; i++) {
                const x0 = 58 + i * 17, ph = t * 2.5 + i;
                c.save();
                c.lineWidth = 15;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(x0, 130);
                c.bezierCurveTo(x0 + Math.sin(ph) * 20, 154, x0 - 20 + Math.cos(ph) * 14, 170, x0 + (i - 2.5) * 10 + Math.sin(ph) * 12, 186);
                c.stroke();
                c.lineWidth = 10;
                c.strokeStyle = i % 2 ? '#5a4ab8' : '#6a5ac8';
                c.stroke();
                c.restore();
            }
            ink(c);
            E(c, 100, 100, 50, 46, L(c, 0, 54, 0, 146, '#8a7ae8', '#4a3a9a'));
            c.save();
            c.globalAlpha = .4;
            [[80, 76, 7], [120, 70, 5], [112, 92, 4]].forEach(([x, y, r]) => E(c, x, y, r, r, '#c8bfff', 0, true));
            c.restore();
            eye(c, 82, 110, 10, t, 1.3, '#ffd23a', .8, 0);
            eye(c, 118, 110, 10, t, 1.3, '#ffd23a', -.8, 0);
        },
        mage(c, t) {
            const f = Math.sin(t * 2) * 3;
            shadow(c, 100, 186, 50);
            ink(c);
            Q(c, `M60 184 Q70 ${110 + f} 100 ${92 + f} Q130 ${110 + f} 140 184Z`, L(c, 0, 92, 0, 184, '#5a2a7a', '#2a0e40'));
            c.save();
            c.fillStyle = '#ffe27a';
            [[84, 140], [116, 156], [96, 170], [124, 128]].forEach(([x, y], i) => { c.globalAlpha = .5 + .5 * Math.sin(t * 3 + i); c.fillRect(x, y + f, 3, 3); });
            c.restore();
            Q(c, `M70 ${102 + f} L100 ${28 + f} L130 ${102 + f} Q100 ${92 + f} 70 ${102 + f}Z`, '#4a1a6a');
            E(c, 100, 92 + f, 20, 16, '#120818');
            glowEye(c, 93, 92 + f, 3.5, '#ff7a2a', t);
            glowEye(c, 107, 92 + f, 3.5, '#ff7a2a', t);
            c.save();
            c.lineWidth = 6;
            c.strokeStyle = OUT;
            c.beginPath();
            c.moveTo(150, 184);
            c.lineTo(146, 70 + f);
            c.stroke();
            c.lineWidth = 3.5;
            c.strokeStyle = '#7a5032';
            c.stroke();
            c.restore();
            c.save();
            c.shadowColor = '#ff6a2a';
            c.shadowBlur = 20;
            E(c, 146, 62 + f, 11 + Math.sin(t * 6) * 2, 11 + Math.sin(t * 6) * 2, RG(c, 146, 62 + f, 12, '#fff2a0', '#ff4a1a'), 0, true);
            c.restore();
        },
        spider(c, t) {
            const b = Math.sin(t * 3) * 2;
            shadow(c, 100, 186, 76);
            ink(c, 3.6);
            for (let i = 0; i < 4; i++)
                for (const sd of [-1, 1]) {
                    const sw = Math.sin(t * 4 + i + (sd > 0 ? 1 : 0)) * 5, bx = 100 + sd * 16, by = 132 + b + i * 5;
                    c.beginPath();
                    c.moveTo(bx, by);
                    c.lineTo(bx + sd * (40 + i * 6), by - 40 + i * 10 + sw);
                    c.lineTo(bx + sd * (54 + i * 8), 184);
                    c.stroke();
                }
            ink(c);
            E(c, 100, 120 + b, 40, 34, L(c, 0, 86, 0, 154, '#3a2a4a', '#120a1a'));
            Q(c, `M100 ${104 + b} L110 ${118 + b} L100 ${132 + b} L90 ${118 + b}Z`, '#d12b2b');
            E(c, 100, 154 + b, 22, 16, '#2a1a34');
            [[92, 150], [108, 150], [86, 156], [114, 156]].forEach(([x, y]) => glowEye(c, x, y + b, 3, '#ff4a4a', t));
        },
        hero(c, t) {
            const b = Math.sin(t * 2.2) * 1.6;
            shadow(c, 100, 188, 46);
            ink(c);
            const R = (x, y, w, h, f, r) => { c.beginPath(); c.roundRect(x, y, w, h, r || 6); c.fillStyle = f; c.fill(); c.stroke(); };
            R(80, 140, 16, 46, '#b0703f', 6);
            R(104, 140, 16, 46, '#b0703f', 6);
            c.save();
            c.translate(132, 104 + b);
            c.rotate(-.95 + Math.sin(t * 2.2) * .05);
            c.lineWidth = 7;
            c.strokeStyle = OUT;
            c.beginPath();
            c.moveTo(0, 22);
            c.lineTo(0, -64);
            c.stroke();
            c.lineWidth = 4;
            c.strokeStyle = '#8a5a2a';
            c.stroke();
            ink(c);
            Q(c, 'M-2 -62 C18 -78 34 -64 30 -40 C24 -46 12 -46 -2 -40Z', L(c, 0, -78, 0, -40, '#f4f6f8', '#8a97a6'));
            c.restore();
            Q(c, `M78 ${84 + b} Q100 ${72 + b} 122 ${84 + b} L120 ${142 + b} L80 ${142 + b}Z`, L(c, 0, 72, 0, 142, '#d39a68', '#a8683a'));
            Q(c, `M78 ${128 + b} L122 ${128 + b} L118 ${156 + b} L100 ${150 + b} L82 ${156 + b}Z`, '#a8321f');
            R(62, 86 + b, 16, 46, '#c98a5a', 8);
            R(122, 86 + b, 16, 40, '#c98a5a', 8);
            c.save();
            c.translate(100, 62 + b);
            E(c, 0, 0, 20, 21, '#d9a274');
            Q(c, 'M-20 -4 Q-20 -24 0 -24 Q20 -24 20 -4 Q10 -14 0 -12 Q-10 -14 -20 -4Z', '#1e120a');
            E(c, 0, -28, 8, 7, '#1e120a');
            c.save();
            c.lineWidth = 4;
            c.strokeStyle = '#c0281c';
            c.beginPath();
            c.moveTo(-19, -9);
            c.lineTo(19, -9);
            c.stroke();
            c.restore();
            eye(c, -7, 0, 3.6, t, 2.2, '#2a1a10', 0, 1);
            eye(c, 8, 0, 3.6, t, 2.2, '#2a1a10', 0, 1);
            c.beginPath();
            c.moveTo(-4, 11);
            c.quadraticCurveTo(2, 14, 7, 10);
            c.stroke();
            c.restore();
        },
    };
    ART.ninefox = (c, t) => ART.fox(c, t, true);
    ART.elephant = (c, t) => {
        const b = Math.sin(t * 1.3) * 1.5;
        shadow(c, 100, 186, 78);
        ink(c);
        legs(c, [46, 70, 120, 144], 136, 50, 20, '#7e7a70', t, 0);
        E(c, 96, 118 + b, 64, 42, L(c, 0, 76, 0, 160, '#a8a296', '#6e6a62'));
        c.save();
        c.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.moveTo(56 + i * 18, 96 + b);
            c.lineTo(62 + i * 18, 130 + b);
            c.stroke();
        }
        c.restore();
        c.save();
        c.translate(152, 104 + b);
        E(c, -6, -2, 24, 30, '#8e897e');
        E(c, -20, 0, 14, 22, '#7e7a70');
        c.save();
        c.lineWidth = 16;
        c.strokeStyle = OUT;
        c.beginPath();
        c.moveTo(10, 10);
        c.quadraticCurveTo(30 + Math.sin(t * 2) * 6, 40, 18, 72);
        c.stroke();
        c.lineWidth = 11;
        c.strokeStyle = '#a8a296';
        c.stroke();
        c.restore();
        ink(c);
        P(c, [6, 18, 30, 26, 10, 26], '#fffaf0');
        glowEye(c, 4, -8, 4, '#ffb04a', t);
        c.restore();
    };
    ART.wasp = (c, t) => {
        const y = 104 + Math.sin(t * 3) * 10, fl = Math.sin(t * 30);
        c.save();
        c.globalAlpha = .5;
        shadow(c, 100, 186, 30);
        c.restore();
        ink(c);
        c.save();
        c.globalAlpha = .55;
        [-1, 1].forEach(sd => E(c, 96 + sd * 10, y - 26, 26, 12 + fl * 5, '#e8f4ff', sd * .5));
        c.restore();
        ink(c);
        E(c, 78, y + 4, 34, 22, L(c, 40, 0, 110, 0, '#ffd23a', '#e8a42a'));
        c.save();
        c.lineWidth = 6;
        [-14, 0, 14].forEach(x => { c.beginPath(); c.moveTo(78 + x, y - 16); c.lineTo(78 + x, y + 24); c.stroke(); });
        c.restore();
        P(c, [44, y + 4, 26, y + 8, 44, y + 12], '#2a1a10');
        E(c, 124, y - 2, 16, 15, '#2a1a10');
        glowEye(c, 128, y - 6, 4, '#ff3b2a', t);
        c.beginPath();
        c.moveTo(130, y - 16);
        c.quadraticCurveTo(140, y - 34, 150, y - 30);
        c.stroke();
    };
    ART.centipede = (c, t) => {
        shadow(c, 100, 186, 70);
        ink(c);
        for (let i = 8; i >= 0; i--) {
            const x = 30 + i * 16, y = 160 - Math.sin(i * .6 + t * 3) * 6 - (i > 6 ? (i - 6) * 22 : 0);
            c.save();
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(x - 4, y + 6);
            c.lineTo(x - 10 + Math.sin(t * 8 + i) * 4, 184);
            c.moveTo(x + 4, y + 6);
            c.lineTo(x + 10 - Math.sin(t * 8 + i) * 4, 184);
            c.stroke();
            c.restore();
            E(c, x, y, 13, 11, i % 2 ? '#a8200e' : '#c8391a');
        }
        const hx = 30 + 8 * 16, hy = 160 - Math.sin(8 * .6 + t * 3) * 6 - 44;
        c.save();
        c.lineWidth = 4;
        c.strokeStyle = '#2a0a06';
        c.beginPath();
        c.moveTo(hx + 6, hy - 6);
        c.quadraticCurveTo(hx + 26, hy - 30, hx + 34, hy - 20);
        c.moveTo(hx - 4, hy - 8);
        c.quadraticCurveTo(hx + 6, hy - 36, hx + 18, hy - 34);
        c.stroke();
        c.restore();
        ink(c);
        E(c, hx, hy, 16, 13, '#2a0a06');
        glowEye(c, hx + 6, hy - 3, 3.5, '#ffd23a', t);
        P(c, [hx + 10, hy + 6, hx + 22, hy + 14, hx + 10, hy + 12], '#ffd23a');
    };
    ART.croc = (c, t) => {
        const j = Math.max(0, Math.sin(t * 1.5)) * .25;
        shadow(c, 100, 186, 84);
        ink(c);
        legs(c, [56, 84, 120, 146], 156, 22, 14, '#3a5a2a', t, 0);
        c.save();
        c.translate(30, 150);
        c.rotate(Math.sin(t * 2) * .1);
        Q(c, 'M0 0 C-14 -4 -26 6 -30 14 C-14 12 -4 10 6 8Z', '#3a5a2a');
        c.restore();
        E(c, 96, 146, 70, 20, L(c, 0, 126, 0, 166, '#5a7a3a', '#3a5a2a'));
        c.save();
        c.fillStyle = '#2a4a1a';
        for (let i = 0; i < 8; i++) {
            c.beginPath();
            c.moveTo(48 + i * 13, 130);
            c.lineTo(54 + i * 13, 122);
            c.lineTo(60 + i * 13, 130);
            c.fill();
            c.stroke();
        }
        c.restore();
        c.save();
        c.translate(160, 144);
        c.save();
        c.rotate(-j);
        P(c, [0, -8, 40, -6, 42, 2, 0, 4], '#5a7a3a');
        for (let i = 0; i < 4; i++)
            P(c, [8 + i * 8, 4, 11 + i * 8, 10, 14 + i * 8, 4], '#fff');
        c.restore();
        P(c, [0, 4, 40, 6, 38, 14, 0, 14], '#4a6a2a');
        E(c, 4, -12, 7, 6, '#5a7a3a');
        eye(c, 4, -13, 4, t, 1, '#d8b830', .8, 1);
        c.restore();
    };
    ART.ape = (c, t) => {
        const b = Math.sin(t * 2.2) * 2;
        shadow(c, 100, 186, 66);
        ink(c);
        const R2 = (x, y, w, h, f, r) => { c.beginPath(); c.roundRect(x, y, w, h, r || 12); c.fillStyle = f; c.fill(); c.stroke(); };
        R2(66, 146, 26, 40, '#2a2420');
        R2(108, 146, 26, 40, '#2a2420');
        R2(56, 86 + b, 88, 72, L(c, 0, 86, 0, 158, '#4a403a', '#2a2420'), 28);
        E(c, 100, 120 + b, 26, 22, '#6a5a4e', 0, true);
        c.save();
        c.translate(40, 96 + b);
        c.rotate(.3 + Math.sin(t * 4) * .2);
        R2(-12, 0, 24, 70, '#3a322c', 12);
        c.restore();
        c.save();
        c.translate(160, 96 + b);
        c.rotate(-.3 - Math.sin(t * 4) * .2);
        R2(-12, 0, 24, 70, '#3a322c', 12);
        c.restore();
        c.save();
        c.translate(100, 66 + b);
        E(c, 0, 0, 26, 24, '#3a322c');
        E(c, 0, 8, 17, 12, '#7a6a5c');
        eye(c, -9, -6, 4.5, t, 1.6, '#3a1a08', .9, 0);
        eye(c, 9, -6, 4.5, t, 1.6, '#3a1a08', -.9, 0);
        E(c, -4, 8, 2, 2, '#111', 0, true);
        E(c, 4, 8, 2, 2, '#111', 0, true);
        c.restore();
    };
    ART.owl = (c, t) => {
        const b = Math.sin(t * 1.8) * 2, tilt = Math.sin(t * .7) * .25;
        shadow(c, 100, 186, 40);
        ink(c);
        c.save();
        c.lineWidth = 5;
        c.strokeStyle = '#5a3a1a';
        c.beginPath();
        c.moveTo(40, 176);
        c.lineTo(160, 176);
        c.stroke();
        c.restore();
        ink(c);
        E(c, 100, 130 + b, 38, 46, L(c, 0, 84, 0, 176, '#9a7a5a', '#5a3a1a'));
        c.save();
        c.globalAlpha = .5;
        for (let i = 0; i < 6; i++)
            E(c, 86 + (i % 3) * 14, 130 + Math.floor(i / 3) * 16 + b, 4, 3, '#fff', 0, true);
        c.restore();
        c.save();
        c.translate(100, 92 + b);
        c.rotate(tilt);
        E(c, 0, 0, 34, 28, '#8a6a4a');
        P(c, [-26, -14, -30, -36, -12, -20], '#8a6a4a');
        P(c, [26, -14, 30, -36, 12, -20], '#8a6a4a');
        E(c, -13, 0, 12, 12, '#f2e2b0');
        E(c, 13, 0, 12, 12, '#f2e2b0');
        glowEye(c, -13, 0, 6, '#ffb000', t);
        glowEye(c, 13, 0, 6, '#ffb000', t);
        E(c, -13, 0, 2.5, 2.5, '#111', 0, true);
        E(c, 13, 0, 2.5, 2.5, '#111', 0, true);
        P(c, [-4, 10, 0, 20, 4, 10], '#d8a830');
        c.restore();
    };
    ART.lai = (c, t) => {
        const y = 96 + Math.sin(t * 1.6) * 10;
        c.save();
        c.globalAlpha = .4;
        shadow(c, 100, 186, 30);
        c.restore();
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
            const p = (t * .8 + i / 5) % 1;
            E(c, 92 + i * 4, y + 30 + p * 70, 6 * (1 - p) + 1, 8 * (1 - p) + 1, `rgba(255,${80 + i * 20},40,${.5 * (1 - p)})`, 0, true);
        }
        c.restore();
        ink(c);
        c.save();
        c.lineWidth = 5;
        c.strokeStyle = '#a8321f';
        for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.moveTo(92 + i * 8, y + 24);
            c.bezierCurveTo(80 + i * 10 + Math.sin(t * 3 + i) * 12, y + 60, 110 + i * 6, y + 80, 96 + i * 8 + Math.sin(t * 2 + i) * 10, y + 100);
            c.stroke();
        }
        c.restore();
        ink(c);
        Q(c, `M70 ${y} Q70 ${y - 40} 100 ${y - 42} Q130 ${y - 40} 130 ${y} Q128 ${y + 28} 100 ${y + 30} Q72 ${y + 28} 70 ${y}Z`, '#d8c0a8');
        Q(c, `M66 ${y - 6} Q72 ${y - 50} 100 ${y - 48} Q130 ${y - 50} 134 ${y - 6} Q120 ${y - 30} 100 ${y - 28} Q80 ${y - 30} 66 ${y - 6}Z`, '#1a0e08');
        glowEye(c, 88, y - 6, 5, '#ff3b2a', t);
        glowEye(c, 112, y - 6, 5, '#ff3b2a', t);
        Q(c, `M88 ${y + 14} Q100 ${y + 22} 112 ${y + 14} L108 ${y + 18} Q100 ${y + 26} 92 ${y + 18}Z`, '#3a0e0a');
    };
    ART.bear = (c, t) => {
        const b = Math.sin(t * 1.6) * 2;
        shadow(c, 100, 186, 72);
        ink(c);
        legs(c, [56, 78, 122, 144], 140 + b, 46, 20, '#1a1410', t, 0);
        E(c, 100, 126 + b, 62, 38, L(c, 0, 88, 0, 164, '#3a3028', '#1a1410'));
        c.save();
        c.translate(152, 100 + b);
        E(c, -14, -22, 10, 10, '#2a2018');
        E(c, 14, -22, 10, 10, '#2a2018');
        E(c, 0, 0, 28, 26, '#2a2018');
        P(c, [-14, 12, 0, 22, 14, 12, 0, 16], '#f2ead8');
        E(c, 6, 4, 13, 10, '#6a5a4a');
        E(c, 10, 2, 4, 3, '#111', 0, true);
        eye(c, -8, -6, 4.5, t, 2, '#3a1a08', .9, 1);
        eye(c, 10, -8, 4, t, 2, '#3a1a08', -.9, 1);
        c.restore();
    };
    ART.sprout = (c, t) => {
        const sw = Math.sin(t * 1.8) * .1;
        shadow(c, 100, 186, 50);
        ink(c);
        Q(c, 'M76 186 Q80 150 84 120 L116 120 Q120 150 124 186 Q100 176 76 186Z', L(c, 0, 120, 0, 186, '#8a6a3a', '#5a3a1a'));
        c.save();
        c.translate(100, 112);
        c.rotate(sw);
        [[-30, -10, -.7], [30, -10, .7], [0, -36, 0], [-18, -30, -.4], [18, -30, .4]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); Q(c, 'M0 18 C-16 6 -14 -16 0 -26 C14 -16 16 6 0 18Z', L(c, 0, -26, 0, 18, '#c8ffb0', '#3a9a3a')); c.restore(); });
        E(c, 0, -14, 6, 6, '#ffd2e6');
        c.restore();
        E(c, 90, 146, 6, 8, '#2a1a08');
        E(c, 110, 146, 6, 8, '#2a1a08');
        glowEye(c, 90, 147, 2.5, '#c7ff5a', t);
        glowEye(c, 110, 147, 2.5, '#c7ff5a', t);
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
            const a = t * 1.5 + i * 1.26;
            E(c, 100 + Math.cos(a) * 46, 120 + Math.sin(a) * 20, 3, 3, 'rgba(140,255,140,.8)', 0, true);
        }
        c.restore();
    };
    ART.haba = (c, t) => {
        ART.turtle(c, t);
        const b = Math.sin(t * 1.4) * 1.5;
        ink(c);
        c.save();
        c.translate(160, 150 + b);
        P(c, [-14, -14, -10, -32, -2, -20, 4, -36, 10, -20, 18, -32, 18, -14], L(c, 0, -36, 0, -14, '#ffe27a', '#b8862b'));
        c.save();
        c.lineWidth = 2.5;
        c.strokeStyle = '#e8f4ff';
        c.beginPath();
        c.moveTo(-8, 12);
        c.quadraticCurveTo(-4, 30 + Math.sin(t * 2) * 4, -10, 40);
        c.moveTo(4, 12);
        c.quadraticCurveTo(10, 30, 6, 42);
        c.stroke();
        c.restore();
        c.restore();
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
            const p = (t * .6 + i / 6) % 1;
            E(c, 40 + i * 24, 170 - p * 60, 4 * (1 - p) + 1, 4 * (1 - p) + 1, 'rgba(120,200,255,.6)', 0, true);
        }
        c.restore();
    };
    ART.python = (c, t) => { c.save(); c.translate(100, 186); c.scale(1.12, 1.12); c.translate(-100, -186); ART.snake(c, t, ['#4a2a6a', '#5a3a7a', '#6a4a8a', '#ffcf3a', '#7a5a9a']); c.restore(); };
    ART.toad = (c, t) => {
        const b = Math.abs(Math.sin(t * 3)) * 3;
        shadow(c, 100, 186, 56);
        ink(c);
        P(c, [56, 176, 40, 186, 78, 186, 76, 168], '#a8321f');
        P(c, [144, 176, 160, 186, 122, 186, 124, 168], '#a8321f');
        E(c, 100, 146 - b, 52, 38, L(c, 0, 108, 0, 184, '#ff7a3a', '#a8200e'));
        E(c, 100, 162 - b, 34, 18, '#ffd29a', 0, true);
        c.save();
        c.globalAlpha = .6;
        [[72, 130], [126, 128], [92, 120], [116, 146]].forEach(([x, y]) => E(c, x, y - b, 5, 4, '#ffd23a', 0, true));
        c.restore();
        eye(c, 76, 110 - b, 11, t, .4, '#1a0e08', 0, 0);
        eye(c, 124, 110 - b, 11, t, .4, '#1a0e08', 0, 0);
        c.beginPath();
        c.moveTo(80, 150 - b);
        c.quadraticCurveTo(100, 160 - b, 120, 150 - b);
        c.stroke();
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
            const p = (t * .7 + i / 4) % 1;
            E(c, 84 + i * 10, 100 - p * 40, 3 * (1 - p) + 1, 3 * (1 - p) + 1, 'rgba(255,140,40,.8)', 0, true);
        }
        c.restore();
    };
    ART.crow = (c, t) => {
        const fl = Math.sin(t * 6), y = 112 + Math.sin(t * 2) * 5;
        shadow(c, 100, 186, 34);
        ink(c);
        c.save();
        c.translate(84, y);
        c.rotate(-.5 - fl * .4);
        Q(c, 'M0 0 C-20 -30 -60 -36 -76 -20 C-60 -16 -62 -4 -50 0 C-56 8 -40 10 -30 6 C-24 14 -10 12 0 8Z', L(c, 0, -36, 0, 12, '#3a3a4a', '#121218'));
        c.restore();
        E(c, 104, y + 6, 30, 22, L(c, 0, y - 16, 0, y + 28, '#3a3a4a', '#121218'));
        P(c, [76, y + 14, 56, y + 30, 62, y + 14], '#121218');
        E(c, 128, y - 12, 17, 15, '#2a2a36');
        P(c, [140, y - 14, 164, y - 8, 140, y - 4], '#d8b864');
        glowEye(c, 132, y - 16, 3.5, '#ff4a3a', t);
        c.save();
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(98, y + 26);
        c.lineTo(96, 184);
        c.moveTo(110, y + 26);
        c.lineTo(112, 184);
        c.stroke();
        c.restore();
    };
    ART.slime = (c, t, big) => {
        const sq = Math.sin(t * 3) * .06, col = big ? ['#b8b0a0', '#6e6658'] : ['#a07a4a', '#5a3a1a'];
        shadow(c, 100, 186, big ? 74 : 60);
        ink(c);
        c.save();
        c.translate(100, 186);
        c.scale(1 + sq, 1 - sq);
        const w = big ? 74 : 60, h = big ? 112 : 86;
        Q(c, `M${-w} 0 C${-w} ${-h * .7} ${-w * .5} ${-h} 0 ${-h} C${w * .5} ${-h} ${w} ${-h * .7} ${w} 0 C${w * .5} 6 ${-w * .5} 6 ${-w} 0Z`, L(c, 0, -h, 0, 0, col[0], col[1]));
        c.save();
        c.globalAlpha = .35;
        E(c, -w * .4, -h * .7, w * .18, h * .12, '#fff', -.5, true);
        c.restore();
        if (big) {
            c.save();
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-30, -60);
            c.lineTo(-14, -40);
            c.lineTo(-22, -20);
            c.moveTo(34, -70);
            c.lineTo(20, -46);
            c.stroke();
            c.restore();
        }
        eye(c, -w * .3, -h * .5, w * .13, t, 1.4, '#1a0e08', 0, 0);
        eye(c, w * .3, -h * .5, w * .13, t, 1.4, '#1a0e08', 0, 0);
        Q(c, `M${-w * .25} ${-h * .25} Q0 ${-h * .1} ${w * .25} ${-h * .25}`, null);
        c.restore();
    };
    ART.slimelet = (c, t) => { c.save(); c.translate(100, 186); c.scale(.7, .7); c.translate(-100, -186); ART.slime(c, t * 1.4); c.restore(); };
    ART.slimebig = (c, t) => ART.slime(c, t, true);
    ART.lion = (c, t) => {
        const b = Math.sin(t * 1.6) * 1.5;
        shadow(c, 100, 186, 66);
        ink(c);
        const R2 = (x, y, w, h, f) => { c.beginPath(); c.roundRect(x, y, w, h, 8); c.fillStyle = f; c.fill(); c.stroke(); };
        R2(40, 170, 120, 16, '#7e7a70');
        legs(c, [64, 132], 128, 44, 18, '#a8a296', t, 0);
        E(c, 100, 128 + b, 50, 30, L(c, 0, 98, 0, 158, '#c8c2b4', '#8e897e'));
        for (let i = 0; i < 12; i++) {
            const a = i * TAU / 12 + t * .2;
            E(c, 100 + Math.cos(a) * 34, 78 + b + Math.sin(a) * 30, 12, 12, '#9a9488');
        }
        E(c, 100, 80 + b, 30, 28, '#c8c2b4');
        P(c, [86, 96 + b, 100, 104 + b, 114, 96 + b, 110, 106 + b, 90, 106 + b], '#fff');
        E(c, 100, 88 + b, 9, 6, '#5a5650');
        eye(c, 88, 72 + b, 7, t, 2.4, '#3ab0ff', .9, 0);
        eye(c, 112, 72 + b, 7, t, 2.4, '#3ab0ff', -.9, 0);
        c.save();
        c.shadowColor = '#5ae8ff';
        c.shadowBlur = 12;
        E(c, 100, 140 + b, 8, 8, '#bff4ff', 0, true);
        c.restore();
    };
    ART.loong = (c, t) => {
        shadow(c, 100, 186, 66);
        ink(c);
        c.save();
        c.lineCap = 'round';
        c.lineWidth = 28;
        c.strokeStyle = OUT;
        c.beginPath();
        c.moveTo(30, 176);
        for (let i = 0; i <= 10; i++) {
            const x = 30 + i * 12, y = 150 - i * 6 + Math.sin(t * 2 + i * .8) * 14;
            c.lineTo(x, y);
        }
        c.stroke();
        c.lineWidth = 22;
        c.strokeStyle = '#2a7ab8';
        c.stroke();
        c.lineWidth = 6;
        c.strokeStyle = '#9fd2ff';
        c.stroke();
        c.restore();
        ink(c);
        const hy = 90 + Math.sin(t * 2 + 8) * 14;
        c.save();
        c.translate(150, hy);
        c.save();
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(-6, -14);
        c.bezierCurveTo(-14, -40, 6, -44, 0, -60);
        c.moveTo(8, -14);
        c.bezierCurveTo(4, -36, 22, -40, 18, -56);
        c.stroke();
        c.restore();
        E(c, 0, 0, 24, 20, '#3a8ac8');
        P(c, [10, 0, 42, 6, 40, 16, 10, 16], '#3a8ac8');
        P(c, [18, 16, 22, 24, 26, 16], '#fff');
        c.save();
        c.strokeStyle = '#f2c14e';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(38, 10);
        c.quadraticCurveTo(54, 20 + Math.sin(t * 4) * 6, 60, 6);
        c.stroke();
        c.restore();
        eye(c, 2, -4, 6, t, .2, '#ffd23a', .8, 1);
        c.restore();
    };
    ART.tiger = (c, t) => {
        const b = Math.sin(t * 2.4) * 2;
        shadow(c, 100, 186, 70);
        ink(c);
        c.save();
        c.translate(42, 120 + b);
        c.rotate(Math.sin(t * 3) * .3 - .6);
        c.lineWidth = 12;
        c.strokeStyle = OUT;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(-20, -30, -6, -54);
        c.stroke();
        c.lineWidth = 7;
        c.strokeStyle = '#f08a2a';
        c.stroke();
        c.restore();
        ink(c);
        legs(c, [60, 80, 122, 142], 136 + b, 50, 15, '#d8742a', t, 0);
        E(c, 100, 126 + b, 60, 30, L(c, 0, 96, 0, 156, '#ffa04a', '#c8601a'));
        c.save();
        c.lineWidth = 5;
        for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.moveTo(62 + i * 18, 100 + b);
            c.lineTo(68 + i * 18, 118 + b);
            c.stroke();
        }
        c.restore();
        c.save();
        c.translate(152, 104 + b);
        E(c, -14, -20, 9, 9, '#ffa04a');
        E(c, 14, -20, 9, 9, '#ffa04a');
        E(c, 0, 0, 28, 25, '#ffa04a');
        E(c, 4, 12, 18, 11, '#fff1de');
        c.save();
        c.lineWidth = 3.5;
        c.beginPath();
        c.moveTo(-6, -24);
        c.lineTo(-2, -12);
        c.moveTo(6, -24);
        c.lineTo(2, -12);
        c.moveTo(-26, 0);
        c.lineTo(-16, 2);
        c.stroke();
        c.restore();
        E(c, 6, 6, 5, 4, '#3a1a10');
        P(c, [-2, 16, 1, 24, 4, 16], '#fff');
        P(c, [8, 16, 11, 24, 14, 16], '#fff');
        eye(c, -8, -6, 5.5, t, 2.7, '#4a8a1a', .9, 1);
        eye(c, 12, -6, 5.5, t, 2.7, '#4a8a1a', -.9, 1);
        c.restore();
    };
    ART.demon = (c, t) => {
        const f = Math.sin(t * 2.2) * 4;
        shadow(c, 100, 186, 50);
        ink(c);
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 7; i++) {
            const p = (t * .9 + i / 7) % 1;
            E(c, 70 + i * 10, 160 - p * 130, 7 * (1 - p) + 2, 9 * (1 - p) + 2, `rgba(255,${120 + i * 15},40,${.5 * (1 - p)})`, 0, true);
        }
        c.restore();
        Q(c, `M62 184 Q56 ${120 + f} 100 ${96 + f} Q144 ${120 + f} 138 184 Q120 172 100 184 Q80 172 62 184Z`, L(c, 0, 96, 0, 184, '#d8321a', '#5a0a06'));
        E(c, 100, 84 + f, 28, 26, '#c8281a');
        P(c, [80, 70 + f, 66, 36 + f, 88, 62 + f], '#2a0a06');
        P(c, [120, 70 + f, 134, 36 + f, 112, 62 + f], '#2a0a06');
        glowEye(c, 90, 82 + f, 5, '#ffe27a', t);
        glowEye(c, 110, 82 + f, 5, '#ffe27a', t);
        Q(c, `M86 ${96 + f} Q100 ${106 + f} 114 ${96 + f} L110 ${102 + f} Q100 ${110 + f} 90 ${102 + f}Z`, '#2a0a06');
        c.save();
        c.shadowColor = '#ff6a2a';
        c.shadowBlur = 16;
        E(c, 54, 128 + f, 9, 9, RG(c, 54, 128 + f, 10, '#fff2a0', '#ff4a1a'), 0, true);
        E(c, 146, 128 - f, 9, 9, RG(c, 146, 128 - f, 10, '#fff2a0', '#ff4a1a'), 0, true);
        c.restore();
    };
    ART.ogreking = (c, t) => ART.ogre(c, t, true);
    function drawSprite(cv, art, t, hit, hue) {
        const d = DPR(), w = cv.clientWidth || 100;
        if (!w)
            return;
        const px = Math.round(w * d);
        if (cv.width !== px) {
            cv.width = px;
            cv.height = px;
        }
        const c = cv.getContext('2d');
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, px, px);
        c.setTransform(px / 200, 0, 0, px / 200, 0, 0);
        if (hue)
            c.filter = `hue-rotate(${hue}deg)`;
        const im = svgImg('foe', art);
        if (im) {
            // hình SVG tĩnh: thở / bay lơ lửng bằng phép biến đổi, bóng đất vẽ riêng
            const fly = SVG_FLY[art], b = fly ? Math.sin(t * 2.6) * 6 - 6 : Math.sin(t * 2.2) * 1.6;
            const br = Math.sin(t * 2.2) * (fly ? .01 : .018);
            shadow(c, 100, 187, fly ? 44 - b * .8 : 62);
            c.save();
            c.translate(100, 186 + b);
            c.scale(1 - br * .6, 1 + br);
            c.rotate(Math.sin(t * 1.3) * (fly ? .03 : .012));
            c.translate(-100, -186);
            c.drawImage(im, 0, 0, 200, 200);
            c.restore();
        }
        else
            ART[art](c, t);
        if (hue)
            c.filter = 'none';
        if (hit > 0) {
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.globalCompositeOperation = 'source-atop';
            c.fillStyle = `rgba(255,255,255,${hit * .85})`;
            c.fillRect(0, 0, px, px);
            c.globalCompositeOperation = 'source-over';
        }
    }
    // --- hình minh họa trên lá bài ---
    function glyph(c, g, col, t) {
        ink(c, 3);
        c.fillStyle = '#fff';
        const W = '#fffaf0';
        const sw = (x0, y0, x1, y1) => { c.save(); c.lineWidth = 7; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.lineWidth = 4; c.strokeStyle = W; c.stroke(); c.restore(); };
        const sword = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); P(c, [-4, -34, 0, -44, 4, -34, 4, 10, -4, 10], L(c, 0, -44, 0, 10, '#ffffff', '#b8c4d0')); P(c, [-14, 10, 14, 10, 14, 15, -14, 15], '#d8b864'); P(c, [-3, 15, 3, 15, 3, 30, -3, 30], '#6a3a1a'); c.restore(); };
        const flame = (x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, s); Q(c, `M0 22 C-18 22 -22 4 -12 -8 C-8 -2 -6 0 -4 2 C-6 -10 0 -20 4 -32 C${10 + f} -16 22 -8 16 8 C14 18 8 22 0 22Z`, L(c, 0, -32, 0, 22, '#fff6a0', '#ff4a1a')); c.restore(); };
        const shield = (x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, s); Q(c, 'M0 -28 L22 -20 L20 4 C18 18 8 26 0 30 C-8 26 -18 18 -20 4 L-22 -20Z', f || L(c, 0, -28, 0, 30, '#dfeeff', '#6a9ad8')); Q(c, 'M0 -18 L12 -13 L11 3 C10 11 5 16 0 19Z', 'rgba(255,255,255,.5)', true); c.restore(); };
        const leaf = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); Q(c, 'M0 20 C-18 6 -16 -18 0 -28 C16 -18 18 6 0 20Z', L(c, 0, -28, 0, 20, '#c8ffb0', '#3a9a3a')); c.beginPath(); c.moveTo(0, 18); c.lineTo(0, -22); c.stroke(); c.restore(); };
        const rock = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); P(c, [-20, 10, -16, -10, -2, -18, 16, -12, 22, 6, 10, 16, -10, 16], L(c, 0, -18, 0, 16, '#d8c0a0', '#7a5a3a')); c.restore(); };
        // xúc xắc nghiêng: pips là toạ độ chấm
        const die = (x, y, a, sc, pips) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(sc, sc); c.beginPath(); c.roundRect(-18, -18, 36, 36, 7); c.fillStyle = L(c, 0, -18, 0, 18, '#ffffff', '#d8d0c0'); c.fill(); c.stroke(); c.fillStyle = '#2a1a10'; pips.forEach(([px, py]) => { c.beginPath(); c.arc(px, py, 3.6, 0, TAU); c.fill(); }); c.restore(); };
        const wave = (y, s) => Q(c, `M8 ${y} Q20 ${y - 14 * s} 32 ${y} T56 ${y} T80 ${y} T104 ${y} L104 ${y + 20} L8 ${y + 20}Z`, L(c, 0, y - 14, 0, y + 20, '#dff2ff', '#2a7ad8'));
        switch (g) {
            case 'sword':
                sword(56, 42, .7, 1);
                break;
            // ----- hình cổ vật -----
            case 'stall':
                P(c, [16, 34, 96, 34, 96, 74, 16, 74], L(c, 0, 34, 0, 74, '#c98a5a', '#6a3a1a'));
                c.save();
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(16, 50);
                c.lineTo(96, 50);
                c.stroke();
                c.restore();
                for (let i = 0; i < 5; i++) {
                    const x = 10 + i * 18.4;
                    Q(c, `M${x} 14 L${x + 18.4} 14 L${x + 18.4} 30 Q${x + 9.2} 40 ${x} 30Z`, i % 2 ? '#fff4dc' : '#e0344a');
                }
                P(c, [8, 14, 104, 14, 96, 4, 16, 4], '#b8862b');
                E(c, 34, 44, 6, 5, '#ff8a3a');
                E(c, 50, 44, 6, 5, '#7dff9a');
                E(c, 70, 44, 7, 5, '#ffe27a');
                break;
            case 'abacus':
                c.fillStyle = L(c, 0, 8, 0, 76, '#c98a5a', '#6a3a1a');
                c.fillRect(12, 8, 88, 68);
                c.strokeRect(12, 8, 88, 68);
                c.fillStyle = '#3a1c10';
                c.fillRect(20, 16, 72, 52);
                c.fillStyle = '#b8862b';
                c.fillRect(20, 30, 72, 4);
                for (let i = 0; i < 5; i++) {
                    const x = 28 + i * 14;
                    c.save();
                    c.strokeStyle = '#d8b864';
                    c.lineWidth = 2;
                    c.beginPath();
                    c.moveTo(x, 16);
                    c.lineTo(x, 68);
                    c.stroke();
                    c.restore();
                    E(c, x, i % 2 ? 20 : 26, 6, 3.6, '#e0344a');
                    [0, 1, 2].forEach(j => E(c, x, (i % 3 ? 42 : 52) + j * 7, 6, 3.6, '#fff2c0'));
                }
                break;
            case 'herbpot':
                [[42, 18], [56, 10], [70, 18]].forEach(([x, y], i) => { c.save(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 14); c.quadraticCurveTo(x - 6 + i * 2, y + 6, x + 2, y); c.stroke(); c.restore(); });
                Q(c, 'M30 40 Q30 32 56 32 Q82 32 82 40 L86 64 Q84 78 56 78 Q28 78 26 64Z', L(c, 0, 32, 0, 78, '#c87a4a', '#6a2a14'));
                Q(c, 'M84 46 L104 34 L106 40 L88 56Z', '#9a4a24');
                Q(c, 'M28 46 Q12 50 18 62 Q22 68 30 64', null);
                E(c, 56, 32, 24, 5, '#4a1a0a');
                E(c, 56, 52, 14, 6, 'rgba(255,220,160,.35)', 0, true);
                break;
            case 'tripod':
                [[34, 62, 28, 82], [56, 66, 56, 84], [78, 62, 84, 82]].forEach(([a, b, x, y]) => { c.save(); c.lineWidth = 9; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#a07a3a'; c.stroke(); c.restore(); });
                Q(c, 'M24 34 L88 34 L82 62 Q56 74 30 62Z', L(c, 0, 34, 0, 70, '#e8c870', '#6a4a1a'));
                E(c, 56, 34, 32, 6, '#4a2a10');
                Q(c, 'M28 34 L24 14 L36 14 L38 32', '#c8a050');
                Q(c, 'M84 34 L88 14 L76 14 L74 32', '#c8a050');
                c.save();
                c.strokeStyle = '#6a4a1a';
                c.lineWidth = 2;
                c.beginPath();
                for (let i = 0; i < 5; i++) {
                    c.moveTo(34 + i * 11, 46);
                    c.lineTo(39 + i * 11, 52);
                    c.lineTo(34 + i * 11, 58);
                }
                c.stroke();
                c.restore();
                break;
            case 'incense':
                [40, 56, 72].forEach((x, i) => { c.save(); c.lineWidth = 3; c.strokeStyle = '#a0402a'; c.beginPath(); c.moveTo(x, 48); c.lineTo(x + (i - 1) * 6, 14); c.stroke(); c.restore(); E(c, x + (i - 1) * 6, 13, 2.5, 2.5, '#ff8a3a', 0, true); c.save(); c.strokeStyle = 'rgba(230,230,240,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + (i - 1) * 6, 10); c.bezierCurveTo(x - 6, 2, x + 8, -4, x, -12); c.stroke(); c.restore(); });
                Q(c, 'M22 48 L90 48 Q88 72 56 74 Q24 72 22 48Z', L(c, 0, 48, 0, 74, '#e8c870', '#7a5a1a'));
                E(c, 56, 48, 34, 6, '#5a3a14');
                P(c, [36, 72, 32, 82, 44, 82], '#a07a3a');
                P(c, [76, 72, 80, 82, 68, 82], '#a07a3a');
                break;
            case 'feather':
                c.save();
                c.translate(56, 42);
                c.rotate(-.55);
                Q(c, 'M0 -40 C22 -26 24 4 6 30 L0 40 L-6 30 C-24 4 -22 -26 0 -40Z', L(c, 0, -40, 0, 40, '#fff2a0', '#ff4a1a'));
                Q(c, 'M0 -22 C10 -14 10 0 0 10 C-10 0 -10 -14 0 -22Z', L(c, 0, -22, 0, 10, '#7cc4ff', '#2a4ad8'));
                E(c, 0, -8, 4, 5, '#ffe27a');
                c.lineWidth = 2;
                for (let i = 0; i < 5; i++) {
                    const y = -30 + i * 14;
                    c.beginPath();
                    c.moveTo(0, y + 4);
                    c.lineTo(-14 + i, y - 2);
                    c.moveTo(0, y + 4);
                    c.lineTo(14 - i, y - 2);
                    c.stroke();
                }
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(0, 30);
                c.lineTo(0, 54);
                c.stroke();
                c.restore();
                break;
            case 'kqlantern':
                c.save();
                c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(56, 2);
                c.lineTo(56, 12);
                c.stroke();
                c.restore();
                P(c, [30, 14, 82, 14, 92, 26, 92, 62, 82, 74, 30, 74, 20, 62, 20, 26], L(c, 0, 14, 0, 74, '#ffe9a0', '#ff8a3a'));
                P(c, [30, 14, 82, 14, 76, 8, 36, 8], '#e0344a');
                P(c, [30, 74, 82, 74, 76, 80, 36, 80], '#e0344a');
                Q(c, 'M36 56 L40 44 Q44 36 54 38 L62 34 Q66 30 70 34 L66 40 L72 46 L68 48 L62 44 L60 50 L64 58 L60 58 L56 50 L46 50 L44 58 L40 58 L42 50Z', '#3a1c10', true);
                c.save();
                c.strokeStyle = '#b8862b';
                c.lineWidth = 2;
                [38, 74].forEach(x => { c.beginPath(); c.moveTo(x, 16); c.lineTo(x, 72); c.stroke(); });
                c.restore();
                break;
            case 'mat':
                E(c, 82, 44, 14, 26, L(c, 0, 18, 0, 70, '#f0d8a0', '#a07a3a'));
                E(c, 82, 44, 6, 12, '#7a5a2a');
                P(c, [16, 22, 82, 18, 82, 70, 16, 66], L(c, 0, 18, 0, 70, '#f6e2b0', '#c8a060'));
                c.save();
                c.lineWidth = 1.6;
                c.strokeStyle = '#a07a3a';
                for (let i = 1; i < 6; i++) {
                    const y = 22 + i * 7.4;
                    c.beginPath();
                    c.moveTo(18, y - .6 * i + 1);
                    c.lineTo(78, y - 2);
                    c.stroke();
                }
                c.strokeStyle = '#e0344a';
                c.lineWidth = 3;
                [30, 64].forEach(x => { c.beginPath(); c.moveTo(x, 22); c.lineTo(x, 66); c.stroke(); });
                c.restore();
                E(c, 82, 44, 14, 26, null);
                break;
            case 'piggy':
                E(c, 56, 46, 36, 26, L(c, 0, 20, 0, 72, '#ffc8d8', '#d86a8a'));
                [[34, 66], [76, 66]].forEach(([x, y]) => { c.fillStyle = '#d86a8a'; c.fillRect(x - 5, y, 10, 12); c.strokeRect(x - 5, y, 10, 12); });
                E(c, 92, 44, 8, 10, '#ffb0c4');
                E(c, 90, 40, 1.8, 2.4, '#3a1c10', 0, true);
                E(c, 90, 48, 1.8, 2.4, '#3a1c10', 0, true);
                P(c, [40, 24, 46, 8, 56, 22], '#ff9ab4');
                E(c, 72, 34, 3, 3, '#3a1c10', 0, true);
                c.fillStyle = '#3a1c10';
                c.fillRect(46, 20, 18, 4);
                E(c, 55, 8, 8, 8, L(c, 0, 0, 0, 16, '#fff3a0', '#c89a22'));
                c.save();
                c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(20, 44);
                c.quadraticCurveTo(10, 40, 14, 34);
                c.stroke();
                c.restore();
                break;
            case 'woodfish':
                Q(c, 'M14 46 C14 22 40 12 62 14 C86 16 100 30 100 46 C100 64 84 76 58 76 C34 76 14 66 14 46Z', L(c, 0, 14, 0, 76, '#e07a4a', '#7a2a14'));
                Q(c, 'M22 48 C40 52 70 52 98 46', null);
                E(c, 76, 34, 5, 5, '#ffe27a');
                E(c, 76, 34, 2, 2, '#3a1c10', 0, true);
                c.save();
                c.lineWidth = 2;
                c.strokeStyle = '#4a1a0a';
                for (let i = 0; i < 4; i++) {
                    c.beginPath();
                    c.arc(34 + i * 9, 30, 6, Math.PI * .1, Math.PI * .9);
                    c.stroke();
                }
                c.restore();
                c.save();
                c.translate(84, 4);
                c.rotate(.6);
                c.fillStyle = '#c98a5a';
                c.fillRect(-3, -2, 6, 26);
                c.strokeRect(-3, -2, 6, 26);
                E(c, 0, 26, 8, 6, '#fff2c0');
                c.restore();
                break;
            case 'palmfan':
                c.save();
                c.lineWidth = 9;
                c.beginPath();
                c.moveTo(56, 56);
                c.lineTo(56, 84);
                c.stroke();
                c.lineWidth = 5;
                c.strokeStyle = '#8a5a2a';
                c.stroke();
                c.restore();
                Q(c, 'M20 52 C14 22 34 4 56 4 C78 4 98 22 92 52 Q56 64 20 52Z', L(c, 0, 4, 0, 60, '#f6e2b0', '#b88a4a'));
                c.save();
                c.lineWidth = 1.6;
                c.strokeStyle = '#8a5a2a';
                for (let i = 0; i < 7; i++) {
                    const a = Math.PI * (1.08 + i * .14);
                    c.beginPath();
                    c.moveTo(56, 54);
                    c.lineTo(56 + Math.cos(a) * 40, 52 + Math.sin(a) * 44);
                    c.stroke();
                }
                c.restore();
                flame(36, 22, .45, 0);
                flame(76, 22, .45, 2);
                break;
            case 'silring':
                c.save();
                c.lineWidth = 12;
                c.beginPath();
                c.ellipse(56, 52, 30, 22, 0, 0, TAU);
                c.stroke();
                c.lineWidth = 7;
                c.strokeStyle = L(c, 0, 30, 0, 74, '#ffffff', '#8a9aa8');
                c.stroke();
                c.restore();
                P(c, [44, 30, 50, 18, 62, 18, 68, 30, 56, 36], '#b8c4d0');
                P(c, [46, 18, 56, 4, 66, 18, 56, 26], L(c, 0, 4, 0, 26, '#c8ffff', '#2a9ad8'));
                c.save();
                c.fillStyle = '#fff';
                c.beginPath();
                c.arc(52, 12, 2.5, 0, TAU);
                c.fill();
                c.restore();
                break;
            case 'scroll2':
                P(c, [22, 16, 90, 16, 90, 70, 22, 70], L(c, 0, 16, 0, 70, '#fff6df', '#e8d0a0'));
                [16, 70].forEach(y => { c.fillStyle = L(c, 0, y - 6, 0, y + 6, '#c98a5a', '#6a3a1a'); c.beginPath(); c.roundRect(14, y - 6, 84, 12, 6); c.fill(); c.stroke(); E(c, 12, y, 4, 7, '#e0344a'); E(c, 100, y, 4, 7, '#e0344a'); });
                c.save();
                c.lineWidth = 2.5;
                c.strokeStyle = '#5a3a1e';
                [30, 40, 50].forEach((y, i) => { c.beginPath(); c.moveTo(32, y); c.lineTo(80 - i * 10, y); c.stroke(); });
                c.restore();
                E(c, 70, 52, 9, 9, '#e0344a');
                break;
            case 'headband':
                Q(c, 'M14 40 C30 26 82 26 98 40 L98 54 C82 42 30 42 14 54Z', L(c, 0, 28, 0, 54, '#ff6a5a', '#a01a14'));
                Q(c, 'M92 46 Q104 64 96 80 L88 76 Q94 62 86 50Z', '#c8241a');
                Q(c, 'M86 48 Q78 68 64 78 L60 70 Q72 62 78 46Z', '#e0344a');
                E(c, 88, 46, 8, 7, '#a01a14');
                c.save();
                c.fillStyle = '#fff4dc';
                [[30, 40], [48, 36], [66, 36], [84, 40]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'pearl':
                c.save();
                c.strokeStyle = '#ffb04a';
                c.lineWidth = 4;
                for (let i = 0; i < 3; i++) {
                    const a = i * TAU / 3;
                    c.beginPath();
                    c.arc(56, 42, 34, a, a + 1.4);
                    c.stroke();
                }
                c.restore();
                flame(28, 30, .4, 0);
                flame(86, 30, .4, 1);
                flame(56, 80, .4, 2);
                E(c, 56, 42, 22, 22, RG(c, 56, 42, 22, '#ffffff', col));
                E(c, 49, 34, 6, 4, 'rgba(255,255,255,.8)', -.5, true);
                break;
            case 'windchime':
                c.save();
                c.lineWidth = 2;
                [32, 48, 64, 80].forEach((x, i) => { c.beginPath(); c.moveTo(x, 18); c.lineTo(x, 32 + (i % 2) * 8); c.stroke(); });
                c.beginPath();
                c.moveTo(56, 2);
                c.lineTo(56, 12);
                c.moveTo(56, 22);
                c.lineTo(56, 60);
                c.stroke();
                c.restore();
                Q(c, 'M24 20 Q56 4 88 20 L84 22 Q56 10 28 22Z', '#b8862b');
                [32, 48, 64, 80].forEach((x, i) => { const y = 32 + (i % 2) * 8; c.fillStyle = L(c, 0, y, 0, y + 30, '#c8ffe8', '#3a9a7a'); c.fillRect(x - 4, y, 8, 28 - (i % 2) * 6); c.strokeRect(x - 4, y, 8, 28 - (i % 2) * 6); });
                P(c, [48, 60, 64, 60, 60, 80, 52, 80], '#fff4dc');
                break;
            case 'genielamp':
                Q(c, 'M20 56 Q22 40 44 40 L74 40 Q90 40 104 26 L106 32 Q94 52 80 60 Q56 72 34 66 Q20 64 20 56Z', L(c, 0, 26, 0, 70, '#ffe9a0', '#a8781a'));
                Q(c, 'M22 52 Q6 50 10 38 Q14 30 24 42', null);
                E(c, 56, 40, 14, 4, '#7a5a1a');
                Q(c, 'M48 38 Q56 26 64 38Z', '#e8c870');
                c.fillStyle = '#a07a3a';
                c.fillRect(46, 66, 20, 8);
                c.strokeRect(46, 66, 20, 8);
                flame(104, 16, .38, 1);
                break;
            case 'moneybag':
                Q(c, 'M40 26 Q30 14 38 8 L74 8 Q82 14 72 26 Q100 40 96 62 Q92 80 56 80 Q20 80 16 62 Q12 40 40 26Z', L(c, 0, 8, 0, 80, '#e8c890', '#8a5a2a'));
                c.save();
                c.lineWidth = 4;
                c.strokeStyle = '#e0344a';
                c.beginPath();
                c.moveTo(38, 26);
                c.quadraticCurveTo(56, 32, 74, 26);
                c.stroke();
                c.restore();
                E(c, 56, 56, 15, 15, L(c, 0, 41, 0, 71, '#fff3a0', '#c89a22'));
                c.fillStyle = '#3a1c10';
                c.fillRect(52, 52, 8, 8);
                E(c, 92, 72, 8, 6, '#ffe27a');
                E(c, 20, 76, 7, 5, '#ffe27a');
                break;
            case 'pillow':
                Q(c, 'M12 36 Q14 20 28 22 Q56 28 84 22 Q98 20 100 36 L100 58 Q98 74 84 70 Q56 64 28 70 Q14 74 12 58Z', L(c, 0, 20, 0, 74, '#ffe0ea', '#d88aa8'));
                c.save();
                c.lineWidth = 2;
                c.strokeStyle = '#a04a6a';
                c.setLineDash([3, 4]);
                c.beginPath();
                c.moveTo(22, 36);
                c.quadraticCurveTo(56, 42, 90, 36);
                c.moveTo(22, 58);
                c.quadraticCurveTo(56, 52, 90, 58);
                c.stroke();
                c.restore();
                [[56, 47]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) {
                    const a = i * TAU / 5;
                    E(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 4, 4, '#ffe27a');
                } E(c, x, y, 3, 3, '#e0344a'); });
                P(c, [12, 36, 4, 30, 6, 40], '#d88aa8');
                P(c, [100, 58, 108, 64, 106, 54], '#d88aa8');
                break;
            case 'talisman':
                P(c, [34, 4, 78, 4, 78, 76, 66, 84, 56, 76, 46, 84, 34, 76], L(c, 0, 4, 0, 84, '#fff2a0', '#e8c040'));
                c.save();
                c.strokeStyle = '#c8241a';
                c.lineWidth = 3.5;
                c.beginPath();
                c.moveTo(44, 14);
                c.lineTo(68, 14);
                c.moveTo(56, 14);
                c.lineTo(56, 64);
                c.moveTo(42, 30);
                c.lineTo(70, 30);
                c.moveTo(46, 30);
                c.quadraticCurveTo(44, 46, 40, 50);
                c.moveTo(66, 30);
                c.quadraticCurveTo(68, 46, 72, 50);
                c.moveTo(44, 64);
                c.lineTo(68, 64);
                c.stroke();
                c.restore();
                E(c, 56, 44, 6, 6, '#c8241a');
                break;
            case 'sandal':
                [[20, -.25], [56, .2]].forEach(([x, a]) => { c.save(); c.translate(x + 18, 42); c.rotate(a); Q(c, 'M-12 -32 Q0 -40 12 -32 L14 28 Q0 38 -14 28Z', L(c, 0, -36, 0, 34, '#e8d090', '#9a7a3a')); c.save(); c.lineWidth = 1.5; c.strokeStyle = '#7a5a2a'; for (let i = 0; i < 6; i++) {
                    c.beginPath();
                    c.moveTo(-12, -24 + i * 9);
                    c.lineTo(12, -22 + i * 9);
                    c.stroke();
                } c.restore(); c.save(); c.lineWidth = 4; c.strokeStyle = '#3a9a3a'; c.beginPath(); c.moveTo(-13, -6); c.quadraticCurveTo(0, -20, 13, -6); c.stroke(); c.restore(); c.restore(); });
                break;
            case 'winejar':
                Q(c, 'M44 16 L68 16 L66 26 Q92 34 92 56 Q90 80 56 80 Q22 80 20 56 Q20 34 46 26Z', L(c, 0, 16, 0, 80, '#9a6a4a', '#3a1c10'));
                E(c, 56, 16, 12, 4, '#6a3a1a');
                Q(c, 'M46 16 Q42 4 56 2 Q70 4 66 16Z', '#e0344a');
                c.save();
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(48, 6);
                c.lineTo(40, 0);
                c.moveTo(64, 6);
                c.lineTo(72, 0);
                c.stroke();
                c.restore();
                P(c, [40, 40, 72, 40, 72, 66, 40, 66], '#e0344a');
                c.save();
                c.strokeStyle = '#ffe27a';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(48, 46);
                c.lineTo(64, 46);
                c.moveTo(56, 46);
                c.lineTo(56, 62);
                c.moveTo(48, 54);
                c.lineTo(64, 54);
                c.moveTo(48, 62);
                c.lineTo(64, 62);
                c.stroke();
                c.restore();
                break;
            case 'umbrella':
                c.save();
                c.lineWidth = 7;
                c.beginPath();
                c.moveTo(56, 30);
                c.lineTo(56, 74);
                c.quadraticCurveTo(56, 84, 66, 82);
                c.stroke();
                c.lineWidth = 3.5;
                c.strokeStyle = '#8a5a2a';
                c.stroke();
                c.restore();
                Q(c, 'M8 40 Q20 6 56 4 Q92 6 104 40 Q92 34 80 40 Q68 34 56 40 Q44 34 32 40 Q20 34 8 40Z', L(c, 0, 4, 0, 40, '#ffd27a', '#e0344a'));
                c.save();
                c.lineWidth = 1.6;
                [[32, 40], [56, 40], [80, 40]].forEach(([x, y]) => { c.beginPath(); c.moveTo(56, 4); c.quadraticCurveTo((56 + x) / 2 + (x - 56) * .2, 18, x, y); c.stroke(); });
                c.restore();
                E(c, 56, 18, 8, 5, 'rgba(255,255,255,.35)', 0, true);
                break;
            case 'gong':
                c.save();
                c.lineWidth = 6;
                c.strokeStyle = '#6a3a1a';
                c.beginPath();
                c.moveTo(14, 80);
                c.lineTo(22, 4);
                c.lineTo(90, 4);
                c.lineTo(98, 80);
                c.stroke();
                c.lineWidth = 2;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(42, 4);
                c.lineTo(44, 14);
                c.moveTo(70, 4);
                c.lineTo(68, 14);
                c.stroke();
                c.restore();
                E(c, 56, 44, 30, 30, RG(c, 56, 44, 30, '#fff3a0', '#b8862b'));
                E(c, 56, 44, 20, 20, null);
                E(c, 56, 44, 9, 9, L(c, 0, 35, 0, 53, '#ffe9a0', '#a8781a'));
                c.save();
                c.strokeStyle = 'rgba(255,240,180,.8)';
                c.lineWidth = 2.5;
                [[96, 30], [100, 44], [96, 58]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y + (y - 44) * .3); c.stroke(); });
                c.restore();
                break;
            case 'mill':
                E(c, 56, 64, 40, 12, L(c, 0, 52, 0, 76, '#c8c0b0', '#6a6458'));
                c.fillStyle = L(c, 0, 40, 0, 64, '#d8d0c0', '#8a8478');
                c.fillRect(22, 40, 68, 24);
                c.strokeRect(22, 40, 68, 24);
                E(c, 56, 40, 34, 10, '#e8e0d0');
                E(c, 56, 40, 6, 3, '#4a4438');
                c.save();
                c.lineWidth = 8;
                c.beginPath();
                c.moveTo(80, 36);
                c.lineTo(100, 8);
                c.stroke();
                c.lineWidth = 4.5;
                c.strokeStyle = '#a07a3a';
                c.stroke();
                c.restore();
                c.save();
                c.strokeStyle = '#8a8478';
                c.lineWidth = 2;
                [[30, 46], [44, 50], [70, 50], [82, 46]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y + 12); c.stroke(); });
                c.restore();
                [[14, 78], [24, 82], [92, 80]].forEach(([x, y]) => E(c, x, y, 3, 2, '#fff4dc'));
                break;
            case 'oldcoin':
                E(c, 56, 42, 36, 36, L(c, 0, 6, 0, 78, '#fff3a0', '#a8781a'));
                E(c, 56, 42, 28, 28, null);
                P(c, [48, 34, 64, 34, 64, 50, 48, 50], '#3a1c10');
                c.save();
                c.fillStyle = '#7a5a1a';
                [[56, 22], [76, 42], [56, 62], [36, 42]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); });
                c.restore();
                c.save();
                c.strokeStyle = '#e0344a';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(56, 78);
                c.quadraticCurveTo(48, 90, 40, 86);
                c.stroke();
                c.restore();
                break;
            case 'dice':
                die(56, 40, .35, 1.15, [[-9, -9], [9, -9], [0, 0], [-9, 9], [9, 9]]);
                break;
            case 'flipcoin':
                c.save();
                c.setLineDash([4, 5]);
                c.strokeStyle = W;
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(22, 68);
                c.quadraticCurveTo(26, 10, 62, 22);
                c.stroke();
                c.restore();
                P(c, [58, 14, 70, 22, 58, 30], W);
                E(c, 76, 34, 20, 11, L(c, 0, 24, 0, 46, '#fff3a0', '#c89a22'), -.5);
                c.save();
                c.translate(76, 34);
                c.rotate(-.5);
                c.scale(1, .55);
                c.beginPath();
                c.rect(-6, -6, 12, 12);
                c.fillStyle = '#8a5a1a';
                c.fill();
                c.stroke();
                c.restore();
                E(c, 30, 70, 12, 3, 'rgba(0,0,0,.25)', 0, 1);
                break;
            case 'sticks':
                sw(46, 30, 36, 4);
                sw(56, 30, 56, 2);
                sw(66, 30, 78, 6);
                [[36, 4], [56, 2], [78, 6]].forEach(([x, y]) => E(c, x, y, 3, 3, '#e0344a'));
                P(c, [32, 30, 80, 30, 76, 70, 36, 70], L(c, 32, 0, 80, 0, '#c8905a', '#7a4a22'));
                E(c, 56, 30, 24, 6, '#5a3a1a');
                c.save();
                c.strokeStyle = '#f2c14e';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(35, 48);
                c.lineTo(77, 48);
                c.stroke();
                c.restore();
                break;
            case 'clover':
                [[44, 26], [68, 26], [44, 50], [68, 50]].forEach(([x, y]) => E(c, x, y, 12, 12, RG(c, x, y, 12, '#c8ffb0', '#3a9a3a')));
                E(c, 56, 38, 6, 6, '#2f7a2f');
                c.save();
                c.lineWidth = 4;
                c.beginPath();
                c.moveTo(60, 56);
                c.quadraticCurveTo(64, 66, 54, 74);
                c.stroke();
                c.restore();
                break;
            case 'chips': {
                const chip = (y, f) => { E(c, 56, y + 7, 26, 9, f); P(c, [30, y, 82, y, 82, y + 7, 30, y + 7], f, false, true); c.beginPath(); c.moveTo(30, y); c.lineTo(30, y + 7); c.moveTo(82, y); c.lineTo(82, y + 7); c.stroke(); E(c, 56, y, 26, 9, f); c.save(); c.setLineDash([5, 5]); c.strokeStyle = W; c.lineWidth = 2.5; c.beginPath(); c.ellipse(56, y, 19, 6, 0, 0, TAU); c.stroke(); c.restore(); };
                chip(60, '#c8392a');
                chip(48, '#f4efe4');
                chip(36, '#c8392a');
                Q(c, 'M56 30 C46 16 34 26 44 34 L56 44 L68 34 C78 26 66 16 56 30Z', '#ff4a5a');
                break;
            }
            case 'slip':
                c.save();
                c.translate(56, 38);
                c.rotate(.28);
                c.beginPath();
                c.roundRect(-12, -34, 24, 70, 4);
                c.fillStyle = L(c, -12, 0, 12, 0, '#f2d890', '#c89a4a');
                c.fill();
                c.stroke();
                c.fillStyle = '#c8392a';
                c.fillRect(-12, -20, 24, 8);
                c.fillStyle = '#4a2a10';
                [-4, 4, 12, 20, 28].forEach(y => c.fillRect(-5, y, 10, 3));
                E(c, 0, -26, 4, 4, '#c8392a');
                c.restore();
                break;
            case 'lots':
                c.save();
                c.translate(62, 26);
                c.rotate(-.2);
                c.beginPath();
                c.roundRect(-9, -22, 18, 36, 2);
                c.fillStyle = W;
                c.fill();
                c.stroke();
                E(c, 0, -10, 4, 4, '#c8392a');
                c.restore();
                P(c, [24, 40, 88, 40, 84, 70, 28, 70], L(c, 0, 40, 0, 70, '#b07a4a', '#6a3e1e'));
                P(c, [30, 32, 82, 32, 88, 40, 24, 40], '#d8a468');
                P(c, [44, 34, 68, 34, 70, 38, 42, 38], '#2a140a', false, true);
                break;
            case 'envelope':
                c.beginPath();
                c.roundRect(30, 10, 52, 62, 5);
                c.fillStyle = L(c, 0, 10, 0, 72, '#ff6a52', '#b3201a');
                c.fill();
                c.stroke();
                Q(c, 'M30 22 Q56 44 82 22', null);
                E(c, 56, 40, 11, 11, L(c, 0, 29, 0, 51, '#fff3a0', '#c89a22'));
                c.save();
                c.fillStyle = '#b3201a';
                c.font = '900 14px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('福', 56, 41);
                c.restore();
                break;
            case 'twister':
                [[16, 32, '#e8f2fa'], [28, 26, '#b8d0e4'], [40, 20, '#e8f2fa'], [52, 14, '#b8d0e4'], [63, 8, '#e8f2fa']].forEach(([y, rx, f], i) => E(c, 56 + (i % 2 ? 3 : -3), y, rx, 6, f));
                c.save();
                c.fillStyle = W;
                [[20, 56], [88, 60], [92, 22], [18, 28]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'beartrap':
                E(c, 56, 56, 38, 11, '#6a6a72');
                Q(c, 'M18 56 A38 34 0 0 1 56 22 L56 56Z', L(c, 0, 22, 0, 56, '#d0d4da', '#7a808a'));
                Q(c, 'M94 56 A38 34 0 0 0 56 22 L56 56Z', L(c, 0, 22, 0, 56, '#d0d4da', '#7a808a'));
                for (let i = 0; i < 6; i++) {
                    const x = 24 + i * 6;
                    P(c, [x, 54, x + 3, 46, x + 6, 54], W);
                }
                for (let i = 0; i < 6; i++) {
                    const x = 52 + i * 6;
                    P(c, [x, 54, x + 3, 46, x + 6, 54], W);
                }
                c.save();
                c.fillStyle = col;
                c.shadowColor = col;
                c.shadowBlur = 10;
                c.beginPath();
                c.moveTo(56, 4);
                c.lineTo(60, 14);
                c.lineTo(70, 16);
                c.lineTo(61, 21);
                c.lineTo(64, 30);
                c.lineTo(56, 24);
                c.lineTo(48, 30);
                c.lineTo(51, 21);
                c.lineTo(42, 16);
                c.lineTo(52, 14);
                c.closePath();
                c.fill();
                c.restore();
                break;
            case 'dartboard':
                [[28, '#2a1a10'], [23, '#e8e0d0'], [17, '#c8392a'], [11, '#e8e0d0'], [6, '#c8392a']].forEach(([r, f]) => E(c, 48, 42, r, r, f));
                sw(88, 6, 50, 40);
                P(c, [88, 6, 100, 8, 94, 18], '#e0344a');
                P(c, [80, 14, 86, 22, 76, 18], '#e0344a');
                break;
            case 'crystalball':
                E(c, 56, 36, 25, 25, RG(c, 56, 36, 25, '#f4fbff', '#6a5ac8'));
                c.save();
                c.strokeStyle = 'rgba(255,255,255,.8)';
                c.lineWidth = 3;
                c.beginPath();
                c.arc(56, 36, 17, 3.6, 4.7);
                c.stroke();
                c.restore();
                P(c, [34, 60, 78, 60, 86, 72, 26, 72], L(c, 0, 60, 0, 72, '#f2d070', '#a87a22'));
                c.save();
                c.fillStyle = '#fff6a0';
                c.beginPath();
                c.moveTo(56, 22);
                c.lineTo(59, 33);
                c.lineTo(70, 36);
                c.lineTo(59, 39);
                c.lineTo(56, 50);
                c.lineTo(53, 39);
                c.lineTo(42, 36);
                c.lineTo(53, 33);
                c.closePath();
                c.fill();
                c.restore();
                break;
            case 'horseshoe': {
                const d = 'M32 70 L32 38 A24 24 0 0 1 80 38 L80 70';
                const pp = new Path2D(d);
                c.save();
                c.lineCap = 'butt';
                c.lineWidth = 20;
                c.strokeStyle = OUT;
                c.stroke(pp);
                c.lineWidth = 13;
                c.strokeStyle = '#dfe4ea';
                c.stroke(pp);
                c.restore();
                c.fillStyle = '#6a7080';
                [[32, 48], [32, 60], [80, 48], [80, 60], [38, 26], [74, 26]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); });
                break;
            }
            case 'lantern':
                c.fillStyle = '#d8b864';
                c.fillRect(46, 6, 20, 7);
                c.strokeRect(46, 6, 20, 7);
                E(c, 56, 38, 26, 22, RG(c, 56, 38, 26, '#ff8a6a', '#a8201a'));
                c.save();
                c.strokeStyle = '#7a1510';
                c.lineWidth = 2.5;
                [-12, 0, 12].forEach(dx => { c.beginPath(); c.ellipse(56, 38, Math.abs(dx) + 5, 22, 0, 0, TAU); c.stroke(); });
                c.restore();
                c.fillStyle = '#d8b864';
                c.fillRect(46, 58, 20, 6);
                c.strokeRect(46, 58, 20, 6);
                c.save();
                c.strokeStyle = '#e8c850';
                c.lineWidth = 3;
                [50, 56, 62].forEach(x => { c.beginPath(); c.moveTo(x, 64); c.lineTo(x, 74); c.stroke(); });
                c.restore();
                break;
            case 'hut':
                P(c, [20, 38, 56, 8, 92, 38], L(c, 0, 8, 0, 38, '#f2d890', '#b08a3a'));
                P(c, [28, 38, 84, 38, 84, 68, 28, 68], L(c, 0, 38, 0, 68, '#c89a64', '#7a4a22'));
                P(c, [48, 68, 48, 50, 64, 50, 64, 68], '#4a2a14');
                c.save();
                c.strokeStyle = '#8a6a2a';
                c.lineWidth = 2;
                [30, 44, 58, 72].forEach(x => { c.beginPath(); c.moveTo(56, 12); c.lineTo(x - 4 + (x - 56) * .6, 36); c.stroke(); });
                c.restore();
                E(c, 88, 62, 9, 9, L(c, 0, 53, 0, 71, '#fff3a0', '#c89a22'));
                E(c, 88, 52, 9, 9, L(c, 0, 43, 0, 61, '#fff3a0', '#c89a22'));
                break;
            case 'swap':
                c.save();
                c.translate(36, 42);
                c.rotate(-.25);
                c.beginPath();
                c.roundRect(-13, -22, 26, 40, 3);
                c.fillStyle = '#e8d8b0';
                c.fill();
                c.stroke();
                c.restore();
                c.save();
                c.translate(76, 36);
                c.rotate(.25);
                c.beginPath();
                c.roundRect(-13, -22, 26, 40, 3);
                c.fillStyle = '#d8e8f8';
                c.fill();
                c.stroke();
                c.restore();
                c.save();
                c.lineWidth = 4;
                c.strokeStyle = W;
                c.beginPath();
                c.moveTo(34, 10);
                c.quadraticCurveTo(56, 0, 78, 10);
                c.moveTo(78, 70);
                c.quadraticCurveTo(56, 80, 34, 70);
                c.stroke();
                c.restore();
                P(c, [74, 4, 86, 11, 74, 18], W);
                P(c, [38, 62, 26, 69, 38, 76], W);
                break;
            case 'sheath':
                c.save();
                c.translate(62, 40);
                c.rotate(-.5);
                c.scale(.85, .85);
                P(c, [-2, -8, 38, -8, 46, 0, 38, 8, -2, 8], L(c, 0, -8, 0, 8, '#9a5a2a', '#5a2e12'));
                c.fillStyle = '#e0b84a';
                c.fillRect(8, -8, 6, 16);
                c.strokeRect(8, -8, 6, 16);
                P(c, [-44, -3, -2, -3, -2, 3, -44, 3], L(c, 0, -3, 0, 3, '#ffffff', '#b8c4d0'));
                c.fillStyle = '#e0b84a';
                c.fillRect(-48, -9, 5, 18);
                c.strokeRect(-48, -9, 5, 18);
                c.fillStyle = '#c8392a';
                c.fillRect(-60, -3, 12, 6);
                c.strokeRect(-60, -3, 12, 6);
                c.restore();
                break;
            case 'hangshield':
                P(c, [48, 2, 64, 2, 64, 10, 48, 10], '#7a5a3a');
                c.save();
                c.strokeStyle = '#d8c8a8';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(56, 10);
                c.lineTo(38, 24);
                c.moveTo(56, 10);
                c.lineTo(74, 24);
                c.stroke();
                c.restore();
                E(c, 56, 44, 27, 27, RG(c, 56, 44, 27, '#f2d890', '#8a5a1a'));
                E(c, 56, 44, 20, 20, null);
                E(c, 56, 44, 7, 7, L(c, 0, 37, 0, 51, '#dfe4ea', '#7a808a'));
                break;
            case 'dandelion':
                c.save();
                c.lineWidth = 4;
                c.beginPath();
                c.moveTo(40, 74);
                c.quadraticCurveTo(38, 54, 44, 40);
                c.stroke();
                c.restore();
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 2;
                for (let i = 0; i < 12; i++) {
                    const a = i * TAU / 12;
                    c.beginPath();
                    c.moveTo(44, 36);
                    c.lineTo(44 + Math.cos(a) * 18, 36 + Math.sin(a) * 18);
                    c.stroke();
                    E(c, 44 + Math.cos(a) * 20, 36 + Math.sin(a) * 20, 3, 3, W, 0, 1);
                }
                c.restore();
                E(c, 44, 36, 5, 5, '#c8a45a');
                c.save();
                c.fillStyle = W;
                [[74, 18, 3], [88, 30, 2.5], [82, 44, 3], [96, 14, 2]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 4); c.stroke(); });
                c.restore();
                break;
            case 'jarfire':
                P(c, [42, 14, 70, 14, 70, 22, 42, 22], '#a8743a');
                Q(c, 'M40 22 Q28 40 36 66 Q38 72 46 72 L66 72 Q74 72 76 66 Q84 40 72 22Z', 'rgba(210,235,255,.7)');
                flame(56, 48, .6, 0);
                c.save();
                c.strokeStyle = 'rgba(255,255,255,.8)';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(38, 36);
                c.quadraticCurveTo(34, 50, 38, 62);
                c.stroke();
                c.restore();
                break;
            case 'yoke':
                c.save();
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(8, 26);
                c.lineTo(104, 14);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#c8905a';
                c.stroke();
                c.lineWidth = 2;
                c.strokeStyle = '#d8c8a8';
                c.beginPath();
                c.moveTo(24, 24);
                c.lineTo(18, 46);
                c.moveTo(34, 23);
                c.lineTo(40, 46);
                c.moveTo(80, 17);
                c.lineTo(74, 38);
                c.moveTo(94, 15);
                c.lineTo(100, 36);
                c.stroke();
                c.restore();
                Q(c, 'M14 46 Q29 66 44 46Z', L(c, 0, 46, 0, 62, '#e8c88a', '#a87a3a'));
                c.save();
                c.translate(87, 44);
                c.rotate(.55);
                Q(c, 'M-14 -4 Q0 16 14 -4Z', L(c, 0, -4, 0, 12, '#e8c88a', '#a87a3a'));
                c.restore();
                [[78, 54], [84, 64], [92, 72]].forEach(([x, y]) => E(c, x, y, 4, 4, '#f0a040'));
                break;
            case 'swipe':
                c.save();
                c.translate(-6, 0);
                [[36, 28, -.3, 14], [46, 24, -.1, 16], [56, 24, .1, 16], [66, 28, .3, 14]].forEach(([x, y, r, h]) => E(c, x, y, 5, h, '#f2c8a0', r));
                E(c, 52, 48, 19, 16, '#f2c8a0');
                E(c, 32, 50, 6, 11, '#f2c8a0', -.9);
                c.restore();
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 3.5;
                c.lineCap = 'round';
                [[78, 22, 100, 18], [80, 36, 106, 36], [78, 50, 100, 54]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
                c.restore();
                break;
            case 'broom':
                c.save();
                c.lineWidth = 6;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(94, 4);
                c.lineTo(52, 48);
                c.stroke();
                c.lineWidth = 3.5;
                c.strokeStyle = '#c8905a';
                c.stroke();
                c.restore();
                P(c, [40, 46, 64, 40, 74, 70, 30, 72], L(c, 0, 40, 0, 72, '#e8c870', '#a8782a'));
                c.save();
                c.strokeStyle = '#8a5a1a';
                c.lineWidth = 2;
                [38, 48, 58, 66].forEach(x => { c.beginPath(); c.moveTo(x + 6, 50); c.lineTo(x, 70); c.stroke(); });
                c.restore();
                c.save();
                c.fillStyle = W;
                [[84, 62, 3], [94, 54, 2.5], [90, 70, 2]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'scratch':
                [[0, '#e0344a'], [20, '#f2f2f2'], [40, '#e0344a']].forEach(([dx, f]) => P(c, [18 + dx, 8, 28 + dx, 6, 52 + dx, 70, 44 + dx, 72], f));
                break;
            case 'sponge':
                P(c, [24, 30, 84, 28, 90, 58, 28, 62], L(c, 0, 28, 0, 62, '#ffe870', '#e0b020'));
                P(c, [24, 30, 84, 28, 86, 36, 26, 38], '#c89a1a');
                [[40, 46, 3], [56, 52, 4], [70, 44, 3], [78, 54, 2.5], [48, 40, 2]].forEach(([x, y, r]) => E(c, x, y, r, r, '#a87a10'));
                [[28, 18, 9], [48, 10, 6], [72, 14, 8], [92, 22, 5]].forEach(([x, y, r]) => E(c, x, y, r, r, 'rgba(220,240,255,.85)'));
                break;
            case 'dustpan':
                P(c, [18, 50, 78, 44, 92, 66, 16, 72], L(c, 0, 44, 0, 72, '#d8dde4', '#7a808a'));
                c.save();
                c.lineWidth = 6;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(80, 52);
                c.lineTo(104, 30);
                c.stroke();
                c.lineWidth = 3.5;
                c.strokeStyle = '#c8392a';
                c.stroke();
                c.restore();
                Q(c, 'M26 50 Q40 26 60 46Z', '#c8b090');
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 3;
                c.lineCap = 'round';
                [[8, 28, 20, 40], [4, 42, 16, 50]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
                c.restore();
                break;
            case 'flick':
                c.save();
                c.translate(-4, 0);
                E(c, 50, 54, 20, 15, '#f2c8a0');
                E(c, 66, 32, 5, 15, '#f2c8a0', .6);
                E(c, 34, 52, 6, 10, '#f2c8a0', -.9);
                c.restore();
                c.save();
                c.fillStyle = '#fff6a0';
                c.beginPath();
                c.moveTo(88, 10);
                c.lineTo(91, 19);
                c.lineTo(100, 22);
                c.lineTo(91, 25);
                c.lineTo(88, 34);
                c.lineTo(85, 25);
                c.lineTo(76, 22);
                c.lineTo(85, 19);
                c.closePath();
                c.fill();
                c.stroke();
                c.restore();
                break;
            case 'breath':
                [[38, 44, 15], [58, 34, 19], [80, 44, 14], [58, 54, 14]].forEach(([x, y, r]) => E(c, x, y, r, r, RG(c, x, y, r, '#ffffff', '#b8d8f0')));
                c.save();
                c.strokeStyle = '#7ab0d8';
                c.lineWidth = 3;
                c.beginPath();
                c.arc(60, 36, 8, 0, 4.4);
                c.stroke();
                c.restore();
                break;
            case 'candle':
                P(c, [44, 70, 68, 70, 70, 76, 42, 76], '#a8743a');
                c.beginPath();
                c.roundRect(46, 34, 20, 38, 3);
                c.fillStyle = L(c, 46, 0, 66, 0, '#fff6e0', '#e0cfa8');
                c.fill();
                c.stroke();
                Q(c, 'M46 38 Q50 50 54 40 Q58 56 62 38', null);
                flame(56, 22, .55, 0);
                break;
            case 'binocs':
                c.beginPath();
                c.roundRect(48, 30, 16, 12, 3);
                c.fillStyle = '#4a4a52';
                c.fill();
                c.stroke();
                [[36, 46], [76, 46]].forEach(([x, y]) => { c.beginPath(); c.roundRect(x - 14, y - 22, 28, 44, 8); c.fillStyle = L(c, 0, y - 22, 0, y + 22, '#6a6a76', '#2a2a32'); c.fill(); c.stroke(); E(c, x, y + 22, 13, 5, '#8ac8ff'); E(c, x, y - 22, 9, 4, '#3a3a44'); });
                break;
            case 'sandbag':
                Q(c, 'M32 26 Q26 62 38 70 L74 70 Q86 62 80 26 Q56 18 32 26Z', L(c, 0, 20, 0, 70, '#e8cf9a', '#a88a4a'));
                c.save();
                c.strokeStyle = '#7a5a2a';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(34, 28);
                c.quadraticCurveTo(56, 40, 78, 28);
                c.stroke();
                c.restore();
                c.save();
                c.strokeStyle = '#7a5a2a';
                c.lineWidth = 2.5;
                [[44, 48], [64, 56]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 5, y - 5); c.lineTo(x + 5, y + 5); c.moveTo(x + 5, y - 5); c.lineTo(x - 5, y + 5); c.stroke(); });
                c.restore();
                break;
            case 'whittle':
                c.save();
                c.translate(54, 42);
                c.rotate(-.35);
                P(c, [-36, -6, 24, -8, 36, 0, 24, 8, -36, 6], L(c, 0, -8, 0, 8, '#d8a86a', '#8a5a2a'));
                c.restore();
                P(c, [62, 34, 100, 22, 98, 30, 66, 44], L(c, 0, 22, 0, 44, '#ffffff', '#b8c4d0'));
                P(c, [66, 44, 98, 30, 102, 40, 70, 52], '#7a4a22');
                c.save();
                c.strokeStyle = '#d8a86a';
                c.lineWidth = 3;
                [[26, 62, 4], [44, 68, 3]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r + 5, 0.4, 4.9); c.stroke(); });
                c.restore();
                break;
            case 'campfire':
                c.save();
                c.translate(56, 62);
                [-.45, .45].forEach(r => { c.save(); c.rotate(r); c.beginPath(); c.roundRect(-32, -6, 64, 12, 5); c.fillStyle = L(c, 0, -6, 0, 6, '#a8743a', '#5a3a1a'); c.fill(); c.stroke(); c.restore(); });
                c.restore();
                flame(56, 36, .95, 0);
                break;
            case 'mask':
                E(c, 56, 38, 25, 30, L(c, 0, 8, 0, 68, '#fffaf0', '#e0d0b0'));
                P(c, [38, 30, 50, 34, 46, 40, 36, 36], '#2a1a10');
                P(c, [74, 30, 62, 34, 66, 40, 76, 36], '#2a1a10');
                Q(c, 'M42 52 Q56 66 70 52', null);
                E(c, 40, 46, 5, 4, '#ff8a7a', 0, 1);
                E(c, 72, 46, 5, 4, '#ff8a7a', 0, 1);
                P(c, [56, 8, 62, 18, 50, 18], '#c8392a');
                break;
            case 'cactus':
                [[22, 36, 20, 9], [72, 28, 20, 9]].forEach(([x, y, w, h]) => { c.beginPath(); c.roundRect(x, y, w, h, 4); c.fillStyle = '#5ab04a'; c.fill(); c.stroke(); });
                c.beginPath();
                c.roundRect(22, 22, 9, 22, 4);
                c.fillStyle = '#5ab04a';
                c.fill();
                c.stroke();
                c.beginPath();
                c.roundRect(83, 14, 9, 22, 4);
                c.fillStyle = '#5ab04a';
                c.fill();
                c.stroke();
                c.beginPath();
                c.roundRect(44, 12, 24, 54, 10);
                c.fillStyle = L(c, 44, 0, 68, 0, '#7acc62', '#3a8a3a');
                c.fill();
                c.stroke();
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 2;
                [[50, 26], [62, 34], [52, 46], [62, 54]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 4, y - 3); c.lineTo(x + 4, y + 3); c.stroke(); });
                c.restore();
                E(c, 56, 12, 6, 5, '#ff7aa8');
                P(c, [42, 66, 70, 66, 66, 76, 46, 76], '#a8743a');
                break;
            case 'hourglass':
                P(c, [34, 8, 78, 8, 58, 36, 54, 36], 'rgba(220,240,255,.8)');
                P(c, [54, 38, 58, 38, 78, 68, 34, 68], 'rgba(220,240,255,.8)');
                P(c, [47, 62, 65, 62, 71, 68, 41, 68], '#f2c870');
                P(c, [52, 18, 60, 18, 56, 28], '#f2c870');
                c.fillStyle = '#a8743a';
                c.fillRect(28, 3, 56, 6);
                c.strokeRect(28, 3, 56, 6);
                c.fillRect(28, 68, 56, 6);
                c.strokeRect(28, 68, 56, 6);
                break;
            case 'purse':
                E(c, 56, 50, 26, 22, RG(c, 56, 50, 26, '#e8b878', '#8a5a22'));
                P(c, [46, 26, 66, 26, 68, 34, 44, 34], '#8a5a22');
                c.save();
                c.strokeStyle = '#e0c060';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(42, 34);
                c.quadraticCurveTo(56, 42, 70, 34);
                c.stroke();
                c.restore();
                E(c, 56, 54, 10, 10, L(c, 0, 44, 0, 64, '#fff3a0', '#c89a22'));
                c.beginPath();
                c.rect(52, 50, 8, 8);
                c.fillStyle = '#8a5a1a';
                c.fill();
                c.stroke();
                break;
            case 'cracker':
                c.save();
                c.translate(56, 44);
                c.rotate(-.6);
                c.beginPath();
                c.roundRect(-30, -10, 60, 20, 5);
                c.fillStyle = L(c, 0, -10, 0, 10, '#ff6a52', '#b3201a');
                c.fill();
                c.stroke();
                c.fillStyle = '#e0b84a';
                c.fillRect(-30, -10, 8, 20);
                c.fillRect(22, -10, 8, 20);
                c.strokeRect(-30, -10, 8, 20);
                c.strokeRect(22, -10, 8, 20);
                c.restore();
                c.save();
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(80, 18);
                c.quadraticCurveTo(92, 8, 94, 20);
                c.stroke();
                c.restore();
                c.save();
                c.fillStyle = '#fff6a0';
                c.beginPath();
                c.moveTo(96, 14);
                c.lineTo(99, 20);
                c.lineTo(106, 22);
                c.lineTo(99, 24);
                c.lineTo(96, 30);
                c.lineTo(93, 24);
                c.lineTo(86, 22);
                c.lineTo(93, 20);
                c.closePath();
                c.fill();
                c.restore();
                break;
            case 'paperplane':
                P(c, [12, 38, 100, 8, 62, 68], L(c, 0, 8, 0, 68, '#ffffff', '#d8dde8'));
                P(c, [12, 38, 62, 68, 54, 46], '#b8c4d8');
                P(c, [54, 46, 100, 8, 62, 68], '#e8edf6');
                c.save();
                c.setLineDash([3, 5]);
                c.strokeStyle = W;
                c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(8, 60);
                c.quadraticCurveTo(24, 70, 40, 56);
                c.stroke();
                c.restore();
                break;
            case 'lotto':
                c.beginPath();
                c.roundRect(20, 14, 72, 48, 5);
                c.fillStyle = L(c, 0, 14, 0, 62, '#fff3b0', '#e8c860');
                c.fill();
                c.stroke();
                [[38, 38], [56, 38]].forEach(([x, y]) => E(c, x, y, 8, 8, L(c, 0, y - 8, 0, y + 8, '#d8dde4', '#8a909a')));
                E(c, 74, 38, 8, 8, '#fff');
                c.save();
                c.fillStyle = '#e0344a';
                c.font = '900 12px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('7', 74, 39);
                c.restore();
                c.fillStyle = '#c8392a';
                c.fillRect(30, 20, 52, 6);
                E(c, 82, 66, 11, 11, L(c, 0, 55, 0, 77, '#fff3a0', '#c89a22'));
                break;
            case 'trashbin':
                P(c, [34, 28, 78, 28, 72, 72, 40, 72], L(c, 0, 28, 0, 72, '#aab2bc', '#6a727c'));
                c.save();
                c.strokeStyle = '#4a525c';
                c.lineWidth = 2.5;
                [46, 56, 66].forEach(x => { c.beginPath(); c.moveTo(x, 34); c.lineTo(x - 1, 66); c.stroke(); });
                c.restore();
                c.save();
                c.translate(56, 24);
                c.rotate(-.25);
                c.beginPath();
                c.roundRect(-28, -6, 56, 9, 3);
                c.fillStyle = '#8a929c';
                c.fill();
                c.stroke();
                c.restore();
                E(c, 88, 14, 8, 8, W);
                E(c, 24, 18, 6, 6, W);
                break;
            case 'trident':
                c.save();
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(56, 74);
                c.lineTo(56, 18);
                c.moveTo(34, 10);
                c.lineTo(34, 30);
                c.quadraticCurveTo(34, 38, 56, 38);
                c.quadraticCurveTo(78, 38, 78, 30);
                c.lineTo(78, 10);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#e8c850';
                c.stroke();
                c.restore();
                [[56, 4], [34, 4], [78, 4]].forEach(([x, y]) => P(c, [x - 6, y + 12, x, y, x + 6, y + 12], '#f4f8ff'));
                c.save();
                c.strokeStyle = '#9fd2ff';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(18, 62);
                c.quadraticCurveTo(26, 54, 34, 62);
                c.quadraticCurveTo(42, 70, 50, 62);
                c.moveTo(62, 66);
                c.quadraticCurveTo(70, 58, 78, 66);
                c.quadraticCurveTo(86, 74, 94, 66);
                c.stroke();
                c.restore();
                break;
            case 'meteor':
                P(c, [74, 8, 24, 58, 18, 50, 60, 6], L(c, 20, 56, 74, 8, 'rgba(255,200,80,0)', '#ff7a2a'));
                P(c, [84, 20, 34, 70, 28, 62, 70, 16], L(c, 30, 66, 84, 20, 'rgba(255,200,80,0)', '#ffb04a'));
                E(c, 82, 26, 19, 17, RG(c, 82, 26, 19, '#d8c0a0', '#5a3a1a'));
                E(c, 76, 22, 4, 3, '#7a5a3a', 0, 1);
                E(c, 88, 32, 3, 3, '#7a5a3a', 0, 1);
                break;
            case 'portcullis':
                Q(c, 'M18 74 L18 34 Q18 8 56 8 Q94 8 94 34 L94 74', null);
                [30, 42, 54, 66, 78].forEach(x => { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 66); c.lineTo(x - 3, 74); c.lineTo(x + 3, 74); c.lineTo(x, 66); c.fillStyle = '#9aa2ae'; c.fill(); c.stroke(); });
                c.save();
                c.lineWidth = 6;
                c.strokeStyle = '#6a727c';
                [26, 44].forEach(y => { c.beginPath(); c.moveTo(24, y); c.lineTo(88, y); c.stroke(); });
                c.restore();
                break;
            case 'egg':
                c.save();
                c.strokeStyle = '#fff6a0';
                c.lineWidth = 3;
                c.globalAlpha = .8;
                for (let i = 0; i < 8; i++) {
                    const a = i * TAU / 8 + .2;
                    c.beginPath();
                    c.moveTo(56 + Math.cos(a) * 28, 40 + Math.sin(a) * 30);
                    c.lineTo(56 + Math.cos(a) * 40, 40 + Math.sin(a) * 40);
                    c.stroke();
                }
                c.restore();
                E(c, 56, 40, 22, 28, RG(c, 56, 40, 28, '#fffef0', '#e0c890'));
                c.save();
                c.lineWidth = 3.5;
                c.beginPath();
                c.moveTo(38, 36);
                c.lineTo(46, 44);
                c.lineTo(52, 32);
                c.lineTo(60, 46);
                c.lineTo(68, 34);
                c.lineTo(74, 44);
                c.stroke();
                c.restore();
                break;
            case 'iceberg':
                P(c, [10, 58, 32, 26, 42, 38, 62, 6, 84, 40, 94, 30, 104, 58], L(c, 0, 6, 0, 58, '#f4fcff', '#7ac0e8'));
                P(c, [62, 6, 84, 40, 62, 58, 52, 30], 'rgba(255,255,255,.55)');
                wave(56, .6);
                break;
            case 'brokenchain':
                [[34, 36, -.4], [78, 44, .6]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-22, -11, 44, 22, 11); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#c8ced8'; c.stroke(); c.restore(); });
                c.save();
                c.fillStyle = '#ff8a3a';
                c.shadowColor = '#ff8a3a';
                c.shadowBlur = 10;
                c.beginPath();
                c.moveTo(56, 22);
                c.lineTo(60, 36);
                c.lineTo(72, 40);
                c.lineTo(60, 44);
                c.lineTo(56, 58);
                c.lineTo(52, 44);
                c.lineTo(40, 40);
                c.lineTo(52, 36);
                c.closePath();
                c.fill();
                c.restore();
                break;
            case 'mandala':
                c.save();
                c.translate(56, 38);
                for (let i = 0; i < 8; i++) {
                    c.save();
                    c.rotate(i * TAU / 8);
                    E(c, 0, -20, 7, 15, i % 2 ? '#f2d070' : '#fff3c0');
                    c.restore();
                }
                E(c, 0, 0, 12, 12, RG(c, 0, 0, 12, '#fff', col));
                E(c, 0, 0, 4, 4, '#2a140a');
                c.restore();
                break;
            case 'clones':
                [[34, .0, '#9aa6b8'], [78, .0, '#9aa6b8'], [56, .0, '#e8eef8']].forEach(([x, , f], i) => { E(c, x, 20 + (i === 2 ? 2 : 6), 8, 8, f); P(c, [x - 13, 66, x - 8, 32, x + 8, 32, x + 13, 66], f); });
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(44, 46);
                c.lineTo(68, 46);
                c.stroke();
                c.restore();
                break;
            case 'cage':
                c.beginPath();
                c.roundRect(22, 14, 68, 56, 6);
                c.fillStyle = 'rgba(40,30,20,.35)';
                c.fill();
                c.stroke();
                c.save();
                c.lineWidth = 5;
                c.strokeStyle = OUT;
                [34, 46, 58, 70, 82].forEach(x => { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 72); c.stroke(); });
                c.lineWidth = 3;
                c.strokeStyle = '#aab2bc';
                [34, 46, 58, 70, 82].forEach(x => { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 72); c.stroke(); });
                c.restore();
                c.fillStyle = '#6a727c';
                c.fillRect(18, 8, 76, 8);
                c.strokeRect(18, 8, 76, 8);
                c.beginPath();
                c.roundRect(48, 38, 16, 14, 3);
                c.fillStyle = '#e0b84a';
                c.fill();
                c.stroke();
                break;
            case 'guillotine':
                c.fillStyle = '#7a4a22';
                c.fillRect(24, 6, 8, 68);
                c.fillRect(80, 6, 8, 68);
                c.strokeRect(24, 6, 8, 68);
                c.strokeRect(80, 6, 8, 68);
                c.fillRect(20, 4, 72, 8);
                c.strokeRect(20, 4, 72, 8);
                P(c, [34, 22, 78, 22, 78, 42, 34, 36], L(c, 0, 22, 0, 42, '#ffffff', '#8a94a4'));
                c.fillStyle = '#5a3a1a';
                c.fillRect(22, 68, 68, 8);
                c.strokeRect(22, 68, 68, 8);
                break;
            case 'bonsai':
                P(c, [36, 60, 76, 60, 70, 74, 42, 74], '#a8743a');
                c.save();
                c.lineWidth = 8;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(56, 62);
                c.quadraticCurveTo(44, 46, 58, 34);
                c.quadraticCurveTo(70, 26, 64, 18);
                c.stroke();
                c.lineWidth = 4.5;
                c.strokeStyle = '#8a5a2a';
                c.stroke();
                c.restore();
                [[40, 22, 15], [68, 14, 14], [82, 34, 13], [52, 36, 13]].forEach(([x, y, r]) => E(c, x, y, r, r - 3, RG(c, x, y, r, '#a8e890', '#3a8a3a')));
                break;
            case 'slot':
                c.beginPath();
                c.roundRect(20, 8, 62, 64, 8);
                c.fillStyle = L(c, 0, 8, 0, 72, '#ff6a52', '#a8201a');
                c.fill();
                c.stroke();
                c.beginPath();
                c.roundRect(28, 24, 46, 24, 4);
                c.fillStyle = '#fffaf0';
                c.fill();
                c.stroke();
                c.save();
                c.fillStyle = '#e0344a';
                c.font = '900 20px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                ['7', '7', '7'].forEach((t, i) => c.fillText(t, 38 + i * 14, 37));
                c.restore();
                c.fillStyle = '#e0b84a';
                c.fillRect(34, 56, 34, 8);
                c.strokeRect(34, 56, 34, 8);
                c.save();
                c.lineWidth = 5;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(90, 52);
                c.lineTo(90, 22);
                c.stroke();
                c.lineWidth = 2.5;
                c.strokeStyle = '#c8ced8';
                c.stroke();
                c.restore();
                E(c, 90, 18, 7, 7, '#e0344a');
                break;
            case 'shredder':
                P(c, [26, 8, 86, 8, 86, 30, 26, 30], '#fffaf0');
                c.save();
                c.strokeStyle = '#b8a888';
                c.lineWidth = 2;
                [38, 50, 62, 74].forEach(x => { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 28); c.stroke(); });
                c.restore();
                c.beginPath();
                c.roundRect(18, 30, 76, 16, 5);
                c.fillStyle = L(c, 0, 30, 0, 46, '#aab2bc', '#5a626c');
                c.fill();
                c.stroke();
                E(c, 72, 38, 3, 3, '#e0344a');
                P(c, [28, 46, 36, 46, 34, 74, 30, 74], '#fffaf0');
                P(c, [44, 46, 52, 46, 52, 70, 46, 70], '#fffaf0');
                P(c, [60, 46, 68, 46, 70, 76, 62, 76], '#fffaf0');
                P(c, [76, 46, 84, 46, 80, 68, 76, 68], '#fffaf0');
                break;
            case 'volcano':
                P(c, [8, 74, 40, 30, 72, 30, 104, 74], L(c, 0, 30, 0, 74, '#9a6a4a', '#4a2a18'));
                P(c, [40, 30, 72, 30, 66, 38, 46, 38], '#ff7a2a');
                [[44, 14, 6], [60, 6, 7], [74, 16, 5], [52, 22, 5]].forEach(([x, y, r]) => E(c, x, y, r, r, RG(c, x, y, r, '#fff3a0', '#ff5a1a')));
                Q(c, 'M56 38 Q52 54 46 74 L62 74 Q60 56 58 40Z', '#ff7a2a');
                E(c, 16, 20, 11, 6, 'rgba(180,170,160,.8)');
                E(c, 94, 16, 9, 5, 'rgba(180,170,160,.8)');
                break;
            case 'castle':
                c.fillStyle = L(c, 0, 20, 0, 74, '#d8d4cc', '#8a867c');
                [[10, 24, 20, 50], [82, 24, 20, 50], [36, 36, 40, 38]].forEach(([x, y, w, h]) => { c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); });
                [[10, 20], [18, 20], [82, 20], [90, 20], [36, 32], [46, 32], [56, 32], [66, 32]].forEach(([x, y]) => { c.fillStyle = '#d8d4cc'; c.fillRect(x, y, 8, 8); c.strokeRect(x, y, 8, 8); });
                Q(c, 'M48 74 L48 56 Q56 46 64 56 L64 74Z', '#4a2a14');
                c.save();
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(20, 20);
                c.lineTo(20, 6);
                c.stroke();
                c.restore();
                P(c, [20, 6, 32, 10, 20, 14], '#e0344a');
                break;
            case 'ironfan':
                c.save();
                c.translate(56, 70);
                for (let i = 0; i < 5; i++) {
                    c.save();
                    c.rotate(-1.0 + i * .5);
                    c.beginPath();
                    c.roundRect(-6, -62, 12, 62, 3);
                    c.fillStyle = L(c, 0, -62, 0, 0, '#e8edf4', '#7a8494');
                    c.fill();
                    c.stroke();
                    c.restore();
                }
                E(c, 0, 0, 7, 7, '#e0b84a');
                c.restore();
                break;
            case 'treestump':
                E(c, 56, 62, 30, 9, '#6a4a2a');
                c.beginPath();
                c.roundRect(28, 28, 56, 36, 6);
                c.fillStyle = L(c, 28, 0, 84, 0, '#a8743a', '#6a4220');
                c.fill();
                c.stroke();
                E(c, 56, 28, 28, 9, '#d8a86a');
                c.save();
                c.strokeStyle = '#8a5a2a';
                c.lineWidth = 2;
                [18, 11, 5].forEach(r => { c.beginPath(); c.ellipse(56, 28, r * 1.5, r * .5, 0, 0, TAU); c.stroke(); });
                c.restore();
                leaf(40, 18, -.5, .7);
                leaf(72, 14, .5, .8);
                break;
            case 'oyster':
                Q(c, 'M16 54 Q16 20 56 18 Q96 20 96 54Z', L(c, 0, 18, 0, 54, '#f4e0e8', '#b87a9a'));
                c.save();
                c.strokeStyle = '#8a5a7a';
                c.lineWidth = 2.5;
                [-22, -8, 8, 22].forEach(dx => { c.beginPath(); c.moveTo(56, 52); c.lineTo(56 + dx * 1.6, 24 + Math.abs(dx) * .3); c.stroke(); });
                c.restore();
                Q(c, 'M16 54 Q56 78 96 54 Q56 44 16 54Z', L(c, 0, 44, 0, 70, '#e8c8d8', '#9a6a88'));
                E(c, 56, 52, 10, 10, RG(c, 56, 52, 10, '#ffffff', '#c8d8f0'));
                break;
            case 'firewheel':
                c.save();
                c.translate(56, 40);
                for (let i = 0; i < 8; i++) {
                    c.save();
                    c.rotate(i * TAU / 8);
                    P(c, [-6, -34, 0, -44, 6, -34, 4, -14, -4, -14], i % 2 ? '#ff7a2a' : '#ffc04a');
                    c.restore();
                }
                E(c, 0, 0, 26, 26, null);
                c.save();
                c.lineWidth = 6;
                c.strokeStyle = OUT;
                c.beginPath();
                c.arc(0, 0, 18, 0, TAU);
                c.stroke();
                c.lineWidth = 3;
                c.strokeStyle = '#ffe27a';
                c.stroke();
                c.restore();
                E(c, 0, 0, 7, 7, '#c8392a');
                c.restore();
                break;
            case 'stonecircle':
                [[56, 14], [88, 36], [76, 66], [36, 66], [24, 36]].forEach(([x, y], i) => { c.beginPath(); c.roundRect(x - 8, y - 14, 16, 28, 5); c.fillStyle = L(c, x - 8, 0, x + 8, 0, '#d8d4cc', '#7a766c'); c.fill(); c.stroke(); });
                c.save();
                c.strokeStyle = col;
                c.lineWidth = 3;
                c.setLineDash([4, 5]);
                c.beginPath();
                c.ellipse(56, 40, 24, 16, 0, 0, TAU);
                c.stroke();
                c.restore();
                break;
            case 'taiji':
                E(c, 56, 40, 30, 30, '#fffaf0');
                c.save();
                c.beginPath();
                c.arc(56, 40, 30, -Math.PI / 2, Math.PI / 2);
                c.fillStyle = '#2a1a10';
                c.fill();
                c.restore();
                E(c, 56, 25, 15, 15, '#2a1a10', 0, 1);
                E(c, 56, 55, 15, 15, '#fffaf0', 0, 1);
                E(c, 56, 25, 5, 5, '#fffaf0', 0, 1);
                E(c, 56, 55, 5, 5, '#2a1a10', 0, 1);
                E(c, 56, 40, 30, 30, null);
                break;
            case 'ribbon':
                c.save();
                c.lineWidth = 12;
                c.strokeStyle = OUT;
                c.lineCap = 'round';
                const rb = new Path2D('M12 62 C30 8 46 70 62 34 S92 8 102 30');
                c.stroke(rb);
                c.lineWidth = 7;
                c.strokeStyle = '#ff5a7a';
                c.stroke(rb);
                c.lineWidth = 2;
                c.strokeStyle = W;
                c.stroke(rb);
                c.restore();
                E(c, 14, 62, 6, 6, '#e0b84a');
                break;
            case 'bloodmoon':
                E(c, 56, 40, 28, 28, RG(c, 56, 40, 28, '#ff8a7a', '#8a1410'));
                E(c, 46, 32, 6, 5, '#a8201a', 0, 1);
                E(c, 68, 48, 8, 6, '#a8201a', 0, 1);
                c.save();
                c.strokeStyle = '#c8392a';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(24, 66);
                c.quadraticCurveTo(56, 56, 88, 66);
                c.stroke();
                c.restore();
                [[44, 70], [62, 72], [76, 70]].forEach(([x, y]) => E(c, x, y, 3, 5, '#c8392a'));
                break;
            case 'waterlily':
                E(c, 56, 60, 44, 10, '#3a8ac8');
                [[-1, 0], [1, 0]].forEach(([d]) => Q(c, 'M56 56 Q' + (56 + d * 32) + ' 44 ' + (56 + d * 38) + ' 54 Q' + (56 + d * 20) + ' 62 56 56Z', '#5ab04a'));
                [[-26, 36], [0, 22], [26, 36], [-13, 28], [13, 28]].forEach(([dx, y], i) => { c.save(); c.translate(56 + dx, 56); c.rotate(dx / 50); Q(c, 'M0 0 Q-10 -' + (56 - y) / 1.6 + ' 0 -' + (56 - y) + ' Q10 -' + (56 - y) / 1.6 + ' 0 0Z', i === 1 ? '#ffd0e0' : '#ffb0c8'); c.restore(); });
                E(c, 56, 52, 6, 4, '#ffd870');
                break;
            case 'wheelfortune':
                E(c, 56, 40, 32, 32, '#fffaf0');
                c.save();
                c.translate(56, 40);
                ['#e0344a', '#f2c14e', '#4aa3ff', '#4ade80', '#e0344a', '#f2c14e', '#4aa3ff', '#4ade80'].forEach((f, i) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 30, i * TAU / 8, (i + 1) * TAU / 8); c.closePath(); c.fillStyle = f; c.fill(); c.stroke(); });
                c.restore();
                E(c, 56, 40, 6, 6, '#fffaf0');
                P(c, [50, 4, 62, 4, 56, 16], '#2a1a10');
                break;
            case 'confetti':
                [[24, 20, .5, '#ff5a7a'], [48, 12, -.3, '#4aa3ff'], [74, 18, .9, '#f2c14e'], [92, 34, -.6, '#4ade80'], [34, 44, .2, '#c08aff'], [62, 40, -.8, '#ff9a3a'], [84, 56, .4, '#ff5a7a'], [22, 62, -.5, '#4aa3ff'], [50, 64, .7, '#4ade80'], [72, 70, -.2, '#f2c14e']].forEach(([x, y, r, f]) => { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-9, -6, 18, 12, 2); c.fillStyle = f; c.fill(); c.stroke(); c.restore(); });
                break;
            case 'bat':
                P(c, [56, 22, 40, 14, 18, 18, 8, 34, 20, 30, 28, 44, 40, 34, 48, 46, 56, 38, 64, 46, 72, 34, 84, 44, 92, 30, 104, 34, 94, 18, 72, 14], L(c, 0, 14, 0, 46, '#6a5a8a', '#2a1a40'));
                E(c, 56, 34, 11, 13, '#4a3a6a');
                P(c, [47, 26, 49, 16, 54, 24], '#4a3a6a');
                P(c, [65, 26, 63, 16, 58, 24], '#4a3a6a');
                E(c, 51, 32, 2.5, 2.5, '#ff4a5a', 0, 1);
                E(c, 61, 32, 2.5, 2.5, '#ff4a5a', 0, 1);
                P(c, [52, 42, 54, 48, 56, 42], W);
                P(c, [56, 42, 58, 48, 60, 42], W);
                break;
            case 'furnace':
                c.beginPath();
                c.roundRect(24, 14, 64, 58, 7);
                c.fillStyle = L(c, 0, 14, 0, 72, '#8a8a94', '#4a4a54');
                c.fill();
                c.stroke();
                Q(c, 'M40 72 L40 48 Q56 30 72 48 L72 72Z', '#2a140a');
                flame(56, 60, .55, 0);
                c.fillStyle = '#6a6a74';
                c.fillRect(48, 2, 16, 14);
                c.strokeRect(48, 2, 16, 14);
                sw(30, 26, 82, 26);
                break;
            case 'seal':
                c.beginPath();
                c.roundRect(32, 40, 48, 30, 5);
                c.fillStyle = L(c, 0, 40, 0, 70, '#e8c870', '#a8782a');
                c.fill();
                c.stroke();
                c.beginPath();
                c.roundRect(42, 22, 28, 20, 4);
                c.fillStyle = L(c, 0, 22, 0, 42, '#f2d890', '#b88a3a');
                c.fill();
                c.stroke();
                Q(c, 'M56 6 Q46 8 48 16 Q56 12 64 16 Q66 8 56 6Z', '#e0b84a');
                c.save();
                c.fillStyle = '#8a1f2b';
                c.font = '900 20px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('印', 56, 56);
                c.restore();
                break;
            case 'web':
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 2.5;
                for (let i = 0; i < 8; i++) {
                    const a = i * TAU / 8;
                    c.beginPath();
                    c.moveTo(56, 40);
                    c.lineTo(56 + Math.cos(a) * 44, 40 + Math.sin(a) * 36);
                    c.stroke();
                }
                [10, 22, 34].forEach(r => { c.beginPath(); for (let i = 0; i <= 8; i++) {
                    const a = i * TAU / 8;
                    const x = 56 + Math.cos(a) * r * 1.2, y = 40 + Math.sin(a) * r;
                    if (i)
                        c.lineTo(x, y);
                    else
                        c.moveTo(x, y);
                } c.stroke(); });
                c.restore();
                E(c, 56, 40, 6, 5, '#2a1a10');
                E(c, 80, 22, 4, 4, '#2a1a10');
                c.save();
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(80, 22);
                c.lineTo(80, 6);
                c.stroke();
                c.restore();
                break;
            case 'hiddencard':
                c.save();
                c.translate(66, 30);
                c.rotate(.3);
                c.beginPath();
                c.roundRect(-14, -26, 28, 46, 3);
                c.fillStyle = W;
                c.fill();
                c.stroke();
                c.fillStyle = '#c8392a';
                c.beginPath();
                c.arc(0, -6, 5, 0, TAU);
                c.fill();
                c.restore();
                rock(40, 52, 1.5);
                break;
            case 'thunderbolt':
                E(c, 40, 20, 22, 12, '#9aa6b8');
                E(c, 64, 16, 24, 13, '#b8c4d4');
                E(c, 82, 24, 18, 10, '#9aa6b8');
                c.save();
                c.shadowColor = '#fff6a0';
                c.shadowBlur = 14;
                P(c, [62, 20, 40, 52, 54, 52, 44, 76, 78, 40, 62, 40, 72, 20], L(c, 0, 20, 0, 76, '#ffffff', '#ffd25a'));
                c.restore();
                break;
            case 'altar':
                P(c, [22, 72, 90, 72, 84, 54, 28, 54], L(c, 0, 54, 0, 72, '#c8c0b4', '#6a6258'));
                P(c, [32, 54, 80, 54, 76, 46, 36, 46], '#8a8278');
                flame(56, 40, .75, 0);
                c.save();
                c.fillStyle = '#c8392a';
                [[30, 36], [84, 30], [26, 20]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'coinrain':
                [[34, 18, 12], [60, 40, 15], [84, 22, 11], [46, 62, 10]].forEach(([x, y, r]) => { E(c, x, y, r, r, L(c, x - r, y - r, x + r, y + r, '#fff3b0', '#c89a22')); P(c, [x - r * .35, y - r * .35, x + r * .35, y - r * .35, x + r * .35, y + r * .35, x - r * .35, y + r * .35], '#1c0e08'); });
                break;
            case 'peach':
                E(c, 56, 44, 24, 22, RG(c, 56, 44, 24, '#ffe8d8', '#ff7a8a'));
                Q(c, 'M56 24 C54 34 54 54 56 66', null);
                leaf(66, 16, .9, .55);
                c.beginPath();
                c.moveTo(56, 24);
                c.lineTo(58, 14);
                c.stroke();
                break;
            case 'sealring':
                E(c, 56, 38, 30, 30, RG(c, 56, 38, 30, '#f2fbff', '#5aa9ff'));
                E(c, 56, 38, 22, 22, null);
                c.save();
                c.fillStyle = '#1d4f8a';
                c.font = '900 30px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('封', 56, 40);
                c.restore();
                c.save();
                c.lineWidth = 3;
                c.strokeStyle = '#8a9ab0';
                c.setLineDash([6, 4]);
                c.beginPath();
                c.moveTo(4, 70);
                c.lineTo(108, 6);
                c.moveTo(4, 6);
                c.lineTo(108, 70);
                c.stroke();
                c.restore();
                break;
            case 'avalanche':
                P(c, [8, 72, 48, 12, 62, 34, 76, 22, 106, 72], L(c, 0, 12, 0, 72, '#ece4d4', '#6a5236'));
                P(c, [48, 12, 40, 26, 56, 26], '#ffffff');
                rock(30, 50, .5);
                rock(60, 56, .45);
                rock(86, 52, .55);
                c.save();
                c.globalAlpha = .6;
                rock(70, 10, .3);
                rock(24, 14, .3);
                c.restore();
                break;
            case 'elixir':
                c.save();
                c.strokeStyle = '#fff6a0';
                c.lineWidth = 3;
                c.globalAlpha = .7;
                c.beginPath();
                c.arc(56, 40, 30, 0, TAU);
                c.stroke();
                c.restore();
                E(c, 56, 40, 18, 18, RG(c, 56, 40, 18, '#fff6c0', '#d89a22'));
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 3;
                c.lineCap = 'round';
                [[56, 4, 56, 12], [56, 68, 56, 76], [20, 40, 28, 40], [84, 40, 92, 40]].forEach(([x1, y1, x2, y2]) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); });
                c.restore();
                E(c, 50, 34, 5, 3, 'rgba(255,255,255,.8)', -.5, true);
                break;
            case 'scroll':
                c.beginPath();
                c.roundRect(26, 16, 60, 46, 3);
                c.fillStyle = L(c, 0, 16, 0, 62, '#fffaf0', '#e8d8b0');
                c.fill();
                c.stroke();
                E(c, 26, 39, 5, 25, '#c8a46a');
                E(c, 86, 39, 5, 25, '#c8a46a');
                c.save();
                c.strokeStyle = '#8a6a3a';
                c.lineWidth = 2;
                [28, 36, 44, 52].forEach((y, i) => { c.beginPath(); c.moveTo(36, y); c.lineTo(i % 2 ? 66 : 76, y); c.stroke(); });
                c.restore();
                E(c, 72, 50, 5, 5, '#c8392a');
                break;
            case 'throwshield':
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 4;
                c.lineCap = 'round';
                [[8, 24, 34], [4, 38, 30], [8, 52, 34]].forEach(([x, y, x2]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y); c.stroke(); });
                c.restore();
                c.save();
                c.translate(66, 38);
                c.rotate(.35);
                shield(0, 0, 1);
                c.restore();
                break;
            case 'holyfire':
                c.save();
                c.strokeStyle = '#fff6c0';
                c.lineWidth = 3;
                c.globalAlpha = .7;
                c.beginPath();
                c.arc(56, 28, 26, 0, TAU);
                c.stroke();
                c.restore();
                flame(56, 30, .95, 0);
                P(c, [30, 52, 82, 52, 74, 68, 38, 68], L(c, 0, 52, 0, 68, '#e8d090', '#8a6420'));
                break;
            case 'cleanse':
                c.save();
                c.lineWidth = 6;
                c.strokeStyle = W;
                c.lineCap = 'round';
                c.beginPath();
                c.arc(56, 38, 26, -.4, 4.6);
                c.stroke();
                c.restore();
                P(c, [76, 14, 90, 24, 74, 30], W);
                Q(c, 'M56 20 C48 32 44 38 44 44 C44 52 50 56 56 56 C62 56 68 52 68 44 C68 38 64 32 56 20Z', L(c, 0, 20, 0, 56, '#ffffff', '#5aa9ff'));
                break;
            case 'thornshield':
                shield(56, 38, 1.15, L(c, 0, 6, 0, 72, '#d8f0c0', '#5a8a3a'));
                c.save();
                c.lineWidth = 4;
                c.strokeStyle = '#3a6a2a';
                c.beginPath();
                c.moveTo(30, 20);
                c.bezierCurveTo(60, 30, 50, 50, 82, 60);
                c.stroke();
                c.restore();
                [[38, 22], [52, 32], [56, 46], [70, 54]].forEach(([x, y]) => P(c, [x - 4, y, x, y - 8, x + 4, y], '#e8f4d0'));
                break;
            case 'runestone':
                Q(c, 'M24 66 C16 40 28 12 56 10 C84 12 96 40 88 66Z', L(c, 0, 10, 0, 66, '#c8c4bc', '#5a5650'));
                c.save();
                c.fillStyle = col;
                c.shadowColor = col;
                c.shadowBlur = 12;
                c.font = '900 30px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('咒', 56, 42);
                c.restore();
                break;
            case 'holyarrow':
                c.save();
                c.shadowColor = '#fff6a0';
                c.shadowBlur = 14;
                c.lineWidth = 6;
                c.strokeStyle = W;
                c.lineCap = 'round';
                c.beginPath();
                c.moveTo(16, 66);
                c.lineTo(88, 14);
                c.stroke();
                c.restore();
                P(c, [96, 8, 78, 14, 90, 28], '#fff6a0');
                P(c, [16, 66, 14, 54, 26, 60], '#f2c14e');
                P(c, [16, 66, 28, 68, 22, 56], '#f2c14e');
                break;
            case 'forgeblade':
                P(c, [24, 56, 88, 56, 80, 64, 72, 64, 74, 72, 38, 72, 40, 64, 32, 64], L(c, 0, 56, 0, 72, '#8a8a92', '#3a3a42'));
                sword(56, 30, 1.57, .85);
                c.save();
                c.fillStyle = '#ffb04a';
                [[44, 46], [70, 44], [60, 50]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'drops3':
                [[34, 52, .55], [56, 42, .8], [80, 30, 1.05]].forEach(([x, y, k]) => Q(c, `M${x} ${y - 22 * k} C${x - 9 * k} ${y - 8 * k} ${x - 13 * k} ${y} ${x - 13 * k} ${y + 6 * k} C${x - 13 * k} ${y + 14 * k} ${x - 6 * k} ${y + 18 * k} ${x} ${y + 18 * k} C${x + 6 * k} ${y + 18 * k} ${x + 13 * k} ${y + 14 * k} ${x + 13 * k} ${y + 6 * k} C${x + 13 * k} ${y} ${x + 9 * k} ${y - 8 * k} ${x} ${y - 22 * k}Z`, L(c, 0, y - 22 * k, 0, y + 18 * k, '#ffffff', '#3a8ae8')));
                break;
            case 'spreadfire':
                P(c, [6, 66, 106, 66, 106, 72, 6, 72], '#4a7a2a');
                flame(24, 50, .45, 0);
                flame(50, 44, .7, 1);
                flame(84, 36, .95, 2);
                break;
            case 'roots':
                P(c, [50, 6, 62, 6, 64, 40, 48, 40], L(c, 0, 6, 0, 40, '#a87a4a', '#5a3a1a'));
                P(c, [8, 40, 104, 40, 104, 44, 8, 44], '#4a7a2a');
                c.save();
                c.lineWidth = 4;
                c.strokeStyle = '#d8b07a';
                c.lineCap = 'round';
                [[40, 70], [56, 74], [72, 70], [26, 60], [86, 60]].forEach(([x, y]) => { c.beginPath(); c.moveTo(56, 42); c.quadraticCurveTo((56 + x) / 2, y - 18, x, y); c.stroke(); });
                c.restore();
                break;
            case 'anvilhammer':
                P(c, [26, 56, 86, 56, 78, 64, 70, 64, 72, 72, 40, 72, 42, 64, 34, 64], L(c, 0, 56, 0, 72, '#8a8a92', '#3a3a42'));
                sw(30, 10, 60, 46);
                P(c, [20, 4, 42, 2, 46, 18, 24, 20], L(c, 0, 2, 0, 20, '#dfe6ee', '#7a8698'));
                c.save();
                c.fillStyle = '#ffd25a';
                [[66, 48], [76, 40], [84, 50], [58, 40]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'banner':
                sw(34, 74, 34, 4);
                Q(c, 'M36 8 C56 4 70 14 92 8 L92 44 C70 50 56 40 36 44Z', L(c, 0, 8, 0, 44, '#ff8a72', '#a8321f'));
                c.save();
                c.fillStyle = '#ffe9b0';
                c.font = '900 22px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('帥', 63, 27);
                c.restore();
                break;
            case 'wardrum':
                E(c, 56, 48, 30, 16, L(c, 0, 32, 0, 64, '#c8392a', '#6a1a10'));
                E(c, 56, 32, 30, 10, '#f3e3c0');
                c.save();
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(26, 34);
                c.lineTo(26, 48);
                c.moveTo(86, 34);
                c.lineTo(86, 48);
                c.stroke();
                c.restore();
                sw(30, 6, 48, 28);
                sw(84, 6, 66, 28);
                break;
            case 'qilinhelm':
                Q(c, 'M24 58 C22 28 38 14 56 14 C74 14 90 28 88 58 L72 58 L70 44 L42 44 L40 58Z', L(c, 0, 14, 0, 58, '#ffe9a0', '#c8862a'));
                P(c, [52, 16, 56, -2, 60, 16], '#fff3b0');
                c.save();
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(30, 34);
                c.quadraticCurveTo(56, 26, 82, 34);
                c.stroke();
                c.restore();
                E(c, 56, 36, 4, 4, '#2ac8a0');
                break;
            case 'eyecharm':
                c.beginPath();
                c.roundRect(34, 4, 44, 66, 5);
                c.fillStyle = L(c, 0, 4, 0, 70, '#fff6a0', '#e8c050');
                c.fill();
                c.stroke();
                Q(c, 'M40 36 C48 24 64 24 72 36 C64 48 48 48 40 36Z', '#fff');
                E(c, 56, 36, 6, 6, '#3a9a4a');
                E(c, 56, 36, 2.5, 2.5, OUT, 0, true);
                c.save();
                c.strokeStyle = '#c8392a';
                c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(42, 14);
                c.lineTo(70, 14);
                c.moveTo(42, 60);
                c.lineTo(70, 60);
                c.stroke();
                c.restore();
                break;
            case 'amulet':
                c.save();
                c.lineWidth = 3;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(56, 6);
                c.lineTo(56, 14);
                c.stroke();
                c.restore();
                E(c, 56, 38, 24, 24, L(c, 32, 14, 80, 62, '#c8f5de', '#2a8a6a'));
                E(c, 56, 38, 17, 17, null);
                E(c, 56, 38, 13, 13, '#2a8a6a');
                P(c, [49, 31, 63, 31, 63, 45, 49, 45], '#1c0e08');
                P(c, [53, 64, 59, 64, 63, 76, 49, 76], '#c8392a');
                break;
            case 'bunker':
                Q(c, 'M8 64 C12 30 34 14 56 14 C78 14 100 30 104 64Z', L(c, 0, 14, 0, 64, '#e0bc86', '#6a4420'));
                c.save();
                c.globalAlpha = .45;
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(16, 52);
                c.quadraticCurveTo(56, 34, 96, 52);
                c.moveTo(12, 60);
                c.quadraticCurveTo(56, 44, 100, 60);
                c.stroke();
                c.restore();
                E(c, 36, 42, 7, 5, '#c0a07a');
                E(c, 76, 36, 8, 5, '#c0a07a');
                c.beginPath();
                c.moveTo(56, 14);
                c.lineTo(56, 0);
                c.stroke();
                P(c, [56, 0, 76, 5, 56, 10], '#d12b2b');
                break;
            case 'matchstick':
                c.save();
                c.lineCap = 'round';
                c.lineWidth = 9;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(26, 72);
                c.lineTo(58, 36);
                c.stroke();
                c.lineWidth = 5;
                c.strokeStyle = '#d8a868';
                c.stroke();
                c.restore();
                E(c, 61, 32, 8, 8, RG(c, 61, 32, 8, '#ff8a6a', '#8a1d12'));
                flame(68, 20, .5, 0);
                c.save();
                c.fillStyle = '#ffd25a';
                [[90, 40], [30, 22], [96, 60], [84, 12]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'sproutorb':
                E(c, 56, 46, 22, 22, RG(c, 56, 46, 22, '#f0ffe0', '#3a9a4a'));
                E(c, 49, 38, 6, 4, 'rgba(255,255,255,.7)', -.5, true);
                c.beginPath();
                c.moveTo(56, 24);
                c.lineTo(56, 14);
                c.stroke();
                leaf(44, 12, -.8, .5);
                leaf(68, 12, .8, .5);
                break;
            case 'crystals':
                P(c, [26, 66, 36, 30, 48, 66], L(c, 0, 30, 0, 66, '#fff0c8', '#c89a50'));
                P(c, [42, 68, 56, 8, 70, 68], L(c, 0, 8, 0, 68, '#fff8de', '#b8843a'));
                P(c, [66, 66, 78, 34, 90, 66], L(c, 0, 34, 0, 66, '#fff0c8', '#c89a50'));
                c.save();
                c.globalAlpha = .6;
                c.strokeStyle = W;
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(52, 20);
                c.lineTo(47, 56);
                c.stroke();
                c.restore();
                break;
            case 'whirlblade':
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 3;
                c.lineCap = 'round';
                c.globalAlpha = .7;
                [[34, 1.0, 2.2], [42, 3.9, 5.1]].forEach(([r, a0, a1]) => { c.beginPath(); c.arc(56, 38, r, a0, a1); c.stroke(); });
                c.restore();
                P(c, [14, 66, 20, 56, 32, 62, 28, 72], '#6a3a1a');
                P(c, [24, 52, 36, 58, 30, 64, 20, 58], '#d8b864');
                Q(c, 'M32 56 C36 20 76 2 106 8 C84 18 66 32 46 64Z', L(c, 32, 8, 106, 64, '#ffffff', '#9aa8b8'));
                break;
            case 'firewave':
                Q(c, 'M4 64 C18 18 34 58 48 26 C56 8 64 42 78 20 C92 4 98 38 110 64Z', L(c, 0, 8, 0, 64, '#fff6a0', '#ff4a1a'));
                Q(c, 'M22 64 C32 40 42 58 52 40 C62 28 72 56 88 36 C94 48 98 56 102 64Z', L(c, 0, 28, 0, 64, '#ffe27a', '#ff7a2a'), true);
                break;
            case 'hawk':
                Q(c, 'M26 62 C22 26 50 6 76 14 C84 20 88 28 92 32 L78 38 C74 48 68 58 60 62Z', L(c, 0, 8, 0, 62, '#f0dcb8', '#8a6a40'));
                P(c, [80, 20, 104, 36, 80, 42], '#f2c14e');
                E(c, 66, 26, 6, 6, '#fff');
                E(c, 67, 26, 3, 3, OUT, 0, true);
                c.save();
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(58, 18);
                c.lineTo(74, 20);
                c.stroke();
                c.restore();
                break;
            case 'spiritorb':
                E(c, 56, 40, 17, 17, RG(c, 56, 40, 17, '#ffffff', col));
                c.save();
                c.lineWidth = 4;
                c.strokeStyle = W;
                c.shadowColor = col;
                c.shadowBlur = 8;
                c.beginPath();
                c.ellipse(56, 40, 36, 11, -.45, 0, TAU);
                c.stroke();
                c.restore();
                c.save();
                c.fillStyle = W;
                [[20, 14], [94, 62], [96, 18], [18, 62]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'scythe':
                sw(30, 72, 74, 8);
                Q(c, 'M72 8 C96 4 108 22 100 42 C96 26 88 18 68 18Z', L(c, 70, 4, 100, 42, '#ffffff', '#9aa8b8'));
                break;
            case 'weaponrack':
                P(c, [14, 66, 98, 66, 98, 72, 14, 72], '#6a3a1a');
                P(c, [18, 14, 25, 14, 25, 66, 18, 66], '#8a5a2a');
                P(c, [87, 14, 94, 14, 94, 66, 87, 66], '#8a5a2a');
                sw(38, 66, 38, 14);
                P(c, [38, 2, 32, 16, 44, 16], '#dfe6ee');
                sword(58, 42, 0, .8);
                sw(80, 66, 80, 18);
                Q(c, 'M80 14 C98 12 102 30 80 36Z', L(c, 80, 14, 100, 36, '#ffffff', '#9aa8b8'));
                break;
            case 'cardtrick':
                [-1, 1].forEach(i => { c.save(); c.translate(56 + i * 22, 40); c.rotate(i * .3); c.beginPath(); c.roundRect(-14, -22, 28, 42, 3); c.fillStyle = '#d8c8a8'; c.fill(); c.stroke(); c.restore(); });
                c.beginPath();
                c.roundRect(38, 6, 36, 56, 4);
                c.fillStyle = L(c, 0, 6, 0, 62, '#ffffff', '#efe2c4');
                c.fill();
                c.stroke();
                c.save();
                c.fillStyle = '#c8392a';
                c.font = '900 40px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('?', 56, 36);
                c.restore();
                break;
            case 'icecluster':
                P(c, [26, 66, 38, 26, 50, 66], L(c, 0, 26, 0, 66, '#ffffff', '#7ac8f0'));
                P(c, [44, 70, 60, 4, 76, 70], L(c, 0, 4, 0, 70, '#ffffff', '#5aaee8'));
                P(c, [70, 66, 82, 30, 94, 66], L(c, 0, 30, 0, 66, '#ffffff', '#7ac8f0'));
                c.save();
                c.globalAlpha = .7;
                c.strokeStyle = W;
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(56, 18);
                c.lineTo(52, 56);
                c.stroke();
                c.restore();
                break;
            case 'galeslash':
                c.save();
                c.strokeStyle = W;
                c.lineCap = 'round';
                c.shadowColor = col;
                c.shadowBlur = 6;
                [[0, 6], [1, 5], [2, 4]].forEach(([i, w]) => { c.lineWidth = w; c.beginPath(); c.moveTo(10, 58 - i * 18); c.quadraticCurveTo(50, 36 - i * 18, 100, 52 - i * 20); c.stroke(); });
                c.restore();
                c.save();
                c.fillStyle = W;
                [[96, 18], [86, 66], [20, 12]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); });
                c.restore();
                break;
            case 'darkrock':
                P(c, [-20, 10, -16, -10, -2, -18, 16, -12, 22, 6, 10, 16, -10, 16].map((v, i) => i % 2 ? v * 1.4 + 40 : v * 1.4 + 56), L(c, 0, 20, 0, 58, '#7a6a8a', '#1a1024'));
                c.save();
                c.strokeStyle = '#ff4a3a';
                c.lineWidth = 3;
                c.shadowColor = '#ff4a3a';
                c.shadowBlur = 8;
                c.beginPath();
                c.moveTo(48, 24);
                c.lineTo(54, 38);
                c.lineTo(50, 48);
                c.moveTo(54, 38);
                c.lineTo(68, 42);
                c.stroke();
                c.restore();
                E(c, 62, 30, 3, 3, '#ff4a3a', 0, true);
                break;
            case 'rollrock':
                rock(68, 40, 1.35);
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 4;
                c.lineCap = 'round';
                [[8, 24, 34], [4, 40, 30], [8, 56, 34]].forEach(([x, y, x2]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y); c.stroke(); });
                c.restore();
                break;
            case 'goldbody':
                E(c, 56, 14, 10, 10, L(c, 0, 4, 0, 24, '#fff3b0', '#c89a22'));
                P(c, [32, 68, 36, 28, 76, 28, 80, 68], L(c, 0, 28, 0, 68, '#fff3b0', '#b8861a'));
                P(c, [36, 30, 24, 52, 32, 56, 42, 40], '#e0b84a');
                P(c, [76, 30, 88, 52, 80, 56, 70, 40], '#e0b84a');
                c.save();
                c.globalAlpha = .6;
                c.strokeStyle = W;
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(46, 34);
                c.lineTo(46, 56);
                c.stroke();
                c.restore();
                break;
            case 'tusk':
                Q(c, 'M36 70 C24 30 52 6 90 10 C66 20 58 44 64 70Z', L(c, 0, 8, 0, 70, '#fffdf0', '#d8c898'));
                c.save();
                c.fillStyle = '#c8392a';
                c.beginPath();
                c.arc(78, 20, 3, 0, TAU);
                c.fill();
                c.beginPath();
                c.arc(86, 28, 2.2, 0, TAU);
                c.fill();
                c.restore();
                break;
            case 'shadowblade':
                c.save();
                c.globalAlpha = .35;
                sword(34, 44, -.9, .85);
                sword(78, 44, .9, .85);
                c.restore();
                sword(56, 42, 0, 1);
                break;
            case 'swords':
                sword(46, 42, -.6, .9);
                sword(66, 42, .6, .9);
                break;
            case 'dagger':
                sword(56, 40, 1.2, .7);
                c.save();
                c.globalAlpha = .4;
                sword(40, 40, 1.2, .6);
                c.restore();
                break;
            case 'spear':
                c.save();
                c.translate(56, 34);
                c.rotate(.8);
                c.lineWidth = 6;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(0, -4);
                c.lineTo(0, 44);
                c.stroke();
                c.lineWidth = 3;
                c.strokeStyle = '#8a5a2a';
                c.stroke();
                ink(c);
                P(c, [-7, -2, 0, -30, 7, -2], '#eef');
                c.restore();
                break;
            case 'axe':
                c.save();
                c.translate(54, 36);
                c.rotate(-.5);
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(0, 30);
                c.lineTo(0, -24);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#8a5a2a';
                c.stroke();
                ink(c);
                Q(c, 'M-2 -22 C22 -40 40 -22 34 4 C26 -4 12 -6 -2 0Z', L(c, 0, -40, 0, 4, '#ffffff', '#9aa8b8'));
                c.restore();
                break;
            case 'skull':
                E(c, 56, 34, 20, 18, '#f3ead8');
                P(c, [46, 46, 66, 46, 64, 56, 48, 56], '#f3ead8');
                E(c, 49, 34, 5, 6, OUT, 0, true);
                E(c, 63, 34, 5, 6, OUT, 0, true);
                sw(30, 60, 82, 10);
                break;
            case 'arc':
                c.save();
                c.lineWidth = 6;
                c.strokeStyle = W;
                c.shadowColor = col;
                c.shadowBlur = 10;
                c.beginPath();
                c.arc(56, 60, 34, -2.6, -.5);
                c.stroke();
                c.lineWidth = 3;
                c.beginPath();
                c.arc(56, 66, 26, -2.5, -.6);
                c.stroke();
                c.restore();
                sword(56, 44, 0, .6);
                break;
            case 'whet':
                rock(52, 48, 1.1);
                sword(62, 30, 1.3, .6);
                break;
            case 'thorns':
                for (let i = 0; i < 5; i++) {
                    const x = 20 + i * 18, h = 26 + (i % 2) * 12;
                    P(c, [x - 7, 62, x, 62 - h, x + 7, 62], i % 2 ? '#7acf5a' : '#4a9a3a');
                }
                break;
            case 'torch':
                c.save();
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(56, 64);
                c.lineTo(56, 34);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#8a5a2a';
                c.stroke();
                c.restore();
                flame(56, 22, .8, t);
                break;
            case 'rock':
                rock(56, 40, 1.4);
                c.save();
                c.globalAlpha = .5;
                rock(24, 22, .5);
                rock(88, 20, .4);
                c.restore();
                break;
            case 'shield':
                shield(56, 38, 1);
                break;
            case 'buckler':
                E(c, 56, 38, 26, 26, L(c, 0, 12, 0, 64, '#d8a868', '#7a4a22'));
                E(c, 56, 38, 8, 8, '#d8b864');
                c.save();
                c.lineWidth = 2;
                c.beginPath();
                c.arc(56, 38, 18, 0, TAU);
                c.stroke();
                c.restore();
                break;
            case 'lute':
                E(c, 50, 46, 18, 16, L(c, 0, 30, 0, 62, '#e8b878', '#9a5a2a'));
                c.save();
                c.lineWidth = 6;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(60, 38);
                c.lineTo(86, 12);
                c.stroke();
                c.lineWidth = 3;
                c.strokeStyle = '#7a4a22';
                c.stroke();
                c.restore();
                E(c, 50, 46, 5, 5, OUT, 0, true);
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 2;
                c.beginPath();
                c.arc(78, 40, 8, -1, 1);
                c.arc(80, 40, 14, -1, 1);
                c.stroke();
                c.restore();
                break;
            case 'fang':
                P(c, [34, 14, 46, 54, 52, 14], '#fff');
                P(c, [60, 14, 66, 54, 78, 14], '#fff');
                E(c, 46, 60, 4, 5, '#7acf5a');
                E(c, 66, 62, 3, 4, '#7acf5a');
                break;
            case 'leaf':
                leaf(46, 40, -.5, 1);
                leaf(68, 42, .6, .8);
                break;
            case 'bowl':
                Q(c, 'M28 36 L84 36 Q82 64 56 64 Q30 64 28 36Z', L(c, 0, 36, 0, 64, '#e8dcc0', '#9a8a6a'));
                E(c, 56, 34, 26, 10, '#fffaf0');
                E(c, 48, 30, 6, 5, '#fff', 0, true);
                c.save();
                c.globalAlpha = .6;
                c.strokeStyle = '#fff';
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(48, 20);
                c.quadraticCurveTo(44, 12, 50, 6);
                c.moveTo(64, 20);
                c.quadraticCurveTo(60, 12, 66, 6);
                c.stroke();
                c.restore();
                break;
            case 'lotus':
                for (let i = -2; i <= 2; i++) {
                    c.save();
                    c.translate(56, 58);
                    c.rotate(i * .45);
                    Q(c, 'M0 0 C-10 -14 -8 -32 0 -40 C8 -32 10 -14 0 0Z', L(c, 0, -40, 0, 0, '#fff0f6', '#ff7aa8'));
                    c.restore();
                }
                break;
            case 'swirl':
                c.save();
                c.lineWidth = 5;
                c.strokeStyle = W;
                c.shadowColor = col;
                c.shadowBlur = 10;
                c.beginPath();
                for (let a = 0; a < 12; a += .2) {
                    const r = 3 + a * 2.4;
                    c.lineTo(56 + Math.cos(a + t) * r, 36 + Math.sin(a + t) * r * .8);
                }
                c.stroke();
                c.restore();
                break;
            case 'vine':
                c.save();
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(14, 56);
                c.bezierCurveTo(30, 10, 60, 70, 76, 24);
                c.bezierCurveTo(84, 6, 98, 20, 96, 34);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#4a9a3a';
                c.stroke();
                c.restore();
                leaf(30, 30, -.8, .45);
                leaf(64, 48, .9, .45);
                break;
            case 'bramble':
                for (let i = 0; i < 3; i++) {
                    c.save();
                    c.lineWidth = 6;
                    c.strokeStyle = OUT;
                    c.beginPath();
                    c.arc(30 + i * 26, 64, 22, Math.PI, 0);
                    c.stroke();
                    c.lineWidth = 3;
                    c.strokeStyle = '#5aa84a';
                    c.stroke();
                    c.restore();
                }
                for (let i = 0; i < 6; i++)
                    P(c, [20 + i * 15, 46, 24 + i * 15, 36, 28 + i * 15, 46], '#fff');
                break;
            case 'tree':
                c.save();
                c.lineWidth = 9;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(56, 66);
                c.lineTo(56, 34);
                c.stroke();
                c.lineWidth = 6;
                c.strokeStyle = '#7a5032';
                c.stroke();
                c.restore();
                [[40, 30, 16], [72, 30, 16], [56, 18, 20]].forEach(([x, y, r]) => E(c, x, y, r, r * .85, '#4fa848'));
                break;
            case 'wind':
                c.save();
                c.lineWidth = 5;
                c.strokeStyle = W;
                [[20, 26, 70], [30, 40, 84], [18, 54, 64]].forEach(([x, y, x2]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y); c.arc(x2, y - 7, 7, Math.PI / 2, -Math.PI * 1.1, true); c.stroke(); });
                c.restore();
                break;
            case 'eye':
                Q(c, 'M14 38 Q56 6 98 38 Q56 70 14 38Z', '#fffaf0');
                E(c, 56, 38, 14, 14, col);
                E(c, 56, 38, 6, 6, OUT, 0, true);
                E(c, 51, 33, 3, 3, '#fff', 0, true);
                break;
            case 'falls':
                c.save();
                for (let i = 0; i < 4; i++) {
                    const x = 30 + i * 16;
                    c.lineWidth = 7;
                    c.strokeStyle = OUT;
                    c.beginPath();
                    c.moveTo(x, 4);
                    c.lineTo(x, 56);
                    c.stroke();
                    c.lineWidth = 4;
                    c.strokeStyle = i % 2 ? '#dff2ff' : '#7ac0ff';
                    c.stroke();
                }
                c.restore();
                wave(54, .5);
                break;
            case 'wave':
                wave(36, 1.4);
                c.save();
                c.lineWidth = 5;
                c.strokeStyle = W;
                c.beginPath();
                c.arc(70, 34, 18, 3.4, 5.6);
                c.stroke();
                c.restore();
                break;
            case 'flood':
                wave(26, 1);
                wave(44, 1.2);
                break;
            case 'snow':
                c.save();
                c.lineWidth = 5;
                c.strokeStyle = W;
                c.shadowColor = '#9fe8ff';
                c.shadowBlur = 8;
                for (let i = 0; i < 3; i++) {
                    c.beginPath();
                    const a = i * Math.PI / 3;
                    c.moveTo(56 - Math.cos(a) * 26, 36 - Math.sin(a) * 26);
                    c.lineTo(56 + Math.cos(a) * 26, 36 + Math.sin(a) * 26);
                    c.stroke();
                }
                c.restore();
                break;
            case 'drop':
                Q(c, 'M56 6 C70 26 78 36 78 46 A22 22 0 0 1 34 46 C34 36 42 26 56 6Z', L(c, 0, 6, 0, 68, '#dff2ff', '#2a7ad8'));
                E(c, 48, 44, 5, 8, 'rgba(255,255,255,.7)', -.3, true);
                break;
            case 'flame':
                flame(56, 38, 1.2, t);
                break;
            case 'ember':
                for (let i = 0; i < 5; i++)
                    E(c, 30 + i * 13, 50 - (i % 2) * 18, 5, 5, ['#ffb04a', '#ff6a2a', '#ffd23a'][i % 3]);
                break;
            case 'burst':
                c.save();
                c.translate(56, 38);
                P(c, Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r = i % 2 ? 14 : 30; return [Math.cos(a) * r, Math.sin(a) * r]; }).flat(), L(c, 0, -30, 0, 30, '#fff6a0', '#ff4a1a'));
                c.restore();
                break;
            case 'flames':
                flame(36, 44, .8, t);
                flame(76, 44, .8, -t);
                flame(56, 34, 1.1, t);
                break;
            case 'dragon':
                c.save();
                c.lineWidth = 12;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(14, 60);
                c.bezierCurveTo(30, 20, 50, 70, 70, 30);
                c.stroke();
                c.lineWidth = 8;
                c.strokeStyle = '#e8443a';
                c.stroke();
                c.restore();
                E(c, 74, 26, 12, 10, '#e8443a');
                P(c, [80, 20, 96, 14, 86, 26], '#f2c14e');
                flame(96, 30, .45, t);
                break;
            case 'blood':
                Q(c, 'M56 8 C66 24 72 32 72 42 A16 16 0 0 1 40 42 C40 32 46 24 56 8Z', '#c8191a');
                sword(76, 40, .5, .55);
                break;
            case 'bird':
                c.save();
                c.shadowColor = '#ff8a2a';
                c.shadowBlur = 12;
                Q(c, 'M56 30 C40 6 14 10 6 20 C22 22 26 30 30 36 C38 34 46 36 56 46 C66 36 74 34 82 36 C86 30 90 22 106 20 C98 10 72 6 56 30Z', L(c, 0, 6, 0, 46, '#fff6a0', '#ff4a1a'));
                c.restore();
                Q(c, 'M50 44 L56 66 L62 44Z', '#ff6a2a');
                break;
            case 'wall':
                for (let r = 0; r < 3; r++)
                    for (let i = 0; i < 4; i++) {
                        const x = 12 + i * 24 + (r % 2) * 12, y = 14 + r * 16;
                        c.beginPath();
                        c.rect(x, y, 22, 14);
                        c.fillStyle = '#c9a070';
                        c.fill();
                        c.stroke();
                    }
                break;
            case 'hammer':
                c.save();
                c.translate(56, 40);
                c.rotate(-.6);
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(0, 30);
                c.lineTo(0, -12);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#8a5a2a';
                c.stroke();
                ink(c);
                c.beginPath();
                c.roundRect(-20, -28, 40, 20, 4);
                c.fillStyle = L(c, 0, -28, 0, -8, '#d8d8d8', '#6a6a6a');
                c.fill();
                c.stroke();
                c.restore();
                break;
            case 'ram':
                c.save();
                c.lineWidth = 8;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(40, 30);
                c.bezierCurveTo(14, 20, 16, 50, 36, 48);
                c.moveTo(72, 30);
                c.bezierCurveTo(98, 20, 96, 50, 76, 48);
                c.stroke();
                c.lineWidth = 5;
                c.strokeStyle = '#e8dcc0';
                c.stroke();
                c.restore();
                E(c, 56, 42, 18, 18, '#5a524a');
                break;
            case 'counter':
                shield(46, 38, .8);
                sword(70, 38, .8, .7);
                break;
            case 'mountain':
                P(c, [6, 66, 40, 14, 60, 40, 74, 22, 106, 66], L(c, 0, 14, 0, 66, '#d8c0a0', '#6a4a2a'));
                P(c, [32, 26, 40, 14, 48, 26], '#fff');
                break;
            case 'rampart':
                for (let i = 0; i < 4; i++) {
                    c.beginPath();
                    c.rect(12 + i * 23, 30, 20, 34);
                    c.fillStyle = '#b08a5a';
                    c.fill();
                    c.stroke();
                    c.beginPath();
                    c.rect(14 + i * 23, 18, 7, 12);
                    c.rect(25 + i * 23, 18, 7, 12);
                    c.fill();
                    c.stroke();
                }
                break;
            case 'quake':
                c.save();
                c.lineWidth = 5;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(10, 30);
                c.lineTo(34, 40);
                c.lineTo(50, 26);
                c.lineTo(66, 46);
                c.lineTo(82, 30);
                c.lineTo(102, 40);
                c.stroke();
                c.restore();
                rock(28, 56, .6);
                rock(80, 58, .7);
                rock(56, 16, .5);
                break;
            case 'armor':
                Q(c, 'M28 14 L84 14 L84 40 C84 58 70 66 56 70 C42 66 28 58 28 40Z', L(c, 0, 14, 0, 70, '#f2d080', '#a87a2a'));
                c.save();
                c.lineWidth = 2;
                for (let r = 0; r < 3; r++)
                    for (let i = 0; i < 4; i++) {
                        c.beginPath();
                        c.arc(36 + i * 13 + (r % 2) * 6, 24 + r * 12, 6, 0, Math.PI);
                        c.stroke();
                    }
                c.restore();
                break;
            case 'curse':
                c.save();
                c.shadowColor = '#c08aff';
                c.shadowBlur = 14;
                Q(c, 'M14 38 Q56 6 98 38 Q56 70 14 38Z', '#3a1a4a');
                c.restore();
                E(c, 56, 38, 12, 12, '#c08aff');
                E(c, 56, 38, 4, 10, OUT, 0, true);
                break;
            // biểu tượng nút bản đồ / báu vật
            case 'fight':
                sword(46, 40, -.7, .9);
                sword(66, 40, .7, .9);
                break;
            case 'elite':
                E(c, 56, 34, 22, 20, '#f3ead8');
                E(c, 48, 34, 6, 7, OUT, 0, true);
                E(c, 64, 34, 6, 7, OUT, 0, true);
                P(c, [36, 18, 30, 4, 44, 14], '#e8dcc0');
                P(c, [76, 18, 82, 4, 68, 14], '#e8dcc0');
                P(c, [46, 48, 66, 48, 62, 58, 50, 58], '#f3ead8');
                break;
            case 'boss':
                P(c, [24, 56, 20, 22, 38, 38, 56, 12, 74, 38, 92, 22, 88, 56], L(c, 0, 12, 0, 56, '#ffe27a', '#b8862b'));
                [[20, 22], [56, 12], [92, 22]].forEach(([x, y]) => E(c, x, y, 5, 5, '#d12b2b'));
                break;
            case 'tent':
                P(c, [14, 64, 56, 12, 98, 64], L(c, 0, 12, 0, 64, '#e8c890', '#9a6a3a'));
                P(c, [46, 64, 56, 40, 66, 64], OUT, false, true);
                flame(92, 54, .45, t);
                break;
            case 'bag':
                Q(c, 'M36 26 Q56 18 76 26 L84 62 Q56 72 28 62Z', L(c, 0, 18, 0, 70, '#d8a868', '#7a4a22'));
                c.save();
                c.lineWidth = 4;
                c.strokeStyle = '#d8b864';
                c.beginPath();
                c.moveTo(38, 28);
                c.lineTo(74, 28);
                c.stroke();
                c.restore();
                E(c, 56, 46, 8, 8, '#f2c14e');
                break;
            case 'ask':
                c.save();
                c.font = '900 52px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.lineWidth = 6;
                c.strokeStyle = OUT;
                c.strokeText('?', 56, 40);
                c.fillStyle = '#fff1c0';
                c.fillText('?', 56, 40);
                c.restore();
                break;
            case 'gem':
                P(c, [36, 26, 46, 14, 66, 14, 76, 26, 56, 64], L(c, 0, 14, 0, 64, '#fff8c0', col));
                c.beginPath();
                c.moveTo(36, 26);
                c.lineTo(76, 26);
                c.stroke();
                break;
            case 'bell':
                Q(c, 'M56 10 C40 12 36 30 34 50 L78 50 C76 30 72 12 56 10Z', L(c, 0, 10, 0, 50, '#f2d080', '#a87a2a'));
                c.beginPath();
                c.rect(28, 50, 56, 8);
                c.fillStyle = '#c99556';
                c.fill();
                c.stroke();
                E(c, 56, 62, 5, 5, '#a87a2a');
                break;
            case 'book':
                c.beginPath();
                c.rect(26, 14, 60, 48);
                c.fillStyle = '#a8321f';
                c.fill();
                c.stroke();
                c.beginPath();
                c.rect(32, 18, 50, 40);
                c.fillStyle = '#f3e3c0';
                c.fill();
                c.stroke();
                c.save();
                c.lineWidth = 2;
                for (let i = 0; i < 4; i++) {
                    c.beginPath();
                    c.moveTo(38, 26 + i * 8);
                    c.lineTo(76, 26 + i * 8);
                    c.stroke();
                }
                c.restore();
                break;
            case 'drum':
                E(c, 56, 38, 30, 30, L(c, 0, 8, 0, 68, '#e8c870', '#8a6a2a'));
                c.save();
                c.lineWidth = 1.6;
                for (let r = 8; r < 30; r += 7) {
                    c.beginPath();
                    c.arc(56, 38, r, 0, TAU);
                    c.stroke();
                }
                P(c, Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 3 : 8; return [56 + Math.cos(a) * r, 38 + Math.sin(a) * r]; }).flat(), '#fff4c0');
                c.restore();
                break;
            case 'hat':
                P(c, [8, 50, 56, 12, 104, 50], L(c, 0, 12, 0, 50, '#f0d8a0', '#b88a4a'));
                c.save();
                c.lineWidth = 2;
                for (let i = 1; i < 4; i++) {
                    c.beginPath();
                    c.moveTo(56 - i * 12, 12 + i * 9.5);
                    c.lineTo(56 + i * 12, 12 + i * 9.5);
                    c.stroke();
                }
                c.restore();
                break;
            case 'tear':
                c.save();
                c.translate(40, 38);
                c.rotate(-.2);
                c.beginPath();
                c.rect(-16, -24, 30, 46);
                c.fillStyle = '#f3e3c0';
                c.fill();
                c.stroke();
                c.restore();
                c.save();
                c.translate(72, 40);
                c.rotate(.25);
                c.beginPath();
                c.moveTo(-14, -24);
                c.lineTo(16, -24);
                c.lineTo(16, 22);
                c.lineTo(-14, 22);
                c.lineTo(-10, 10);
                c.lineTo(-16, 0);
                c.lineTo(-10, -12);
                c.closePath();
                c.fillStyle = '#f3e3c0';
                c.fill();
                c.stroke();
                c.restore();
                c.save();
                c.strokeStyle = '#fff';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(54, 6);
                c.lineTo(58, 70);
                c.stroke();
                c.restore();
                break;
            case 'tear2':
                c.save();
                c.translate(56, 38);
                c.beginPath();
                c.rect(-20, -28, 40, 56);
                c.fillStyle = '#ffe27a';
                c.fill();
                c.stroke();
                c.fillStyle = '#c8281a';
                c.font = '900 26px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('符', 0, 0);
                c.strokeStyle = '#fff';
                c.lineWidth = 4;
                c.beginPath();
                c.moveTo(-26, 8);
                c.lineTo(-8, -4);
                c.lineTo(6, 10);
                c.lineTo(26, -6);
                c.stroke();
                c.restore();
                break;
            case 'fist':
                c.save();
                c.translate(56, 40);
                c.beginPath();
                c.roundRect(-22, -18, 44, 36, 10);
                c.fillStyle = L(c, 0, -18, 0, 18, '#f0c898', '#b07040');
                c.fill();
                c.stroke();
                c.lineWidth = 2.4;
                for (let i = -1; i <= 1; i++) {
                    c.beginPath();
                    c.moveTo(i * 11, -18);
                    c.lineTo(i * 11, -4);
                    c.stroke();
                }
                c.restore();
                c.save();
                c.strokeStyle = '#fff';
                c.lineWidth = 3;
                [[20, 20, 8, 14], [20, 40, 6, 40], [20, 60, 8, 66]].forEach(([a, b2, x, y]) => { c.beginPath(); c.moveTo(a, b2); c.lineTo(x, y); c.stroke(); });
                c.restore();
                break;
            case 'cards':
                for (let i = 0; i < 3; i++) {
                    c.save();
                    c.translate(40 + i * 16, 42);
                    c.rotate((i - 1) * .25);
                    c.beginPath();
                    c.roundRect(-13, -22, 26, 40, 3);
                    c.fillStyle = ['#e9d27a', '#5aa9ff', '#ff6a4d'][i];
                    c.fill();
                    c.stroke();
                    c.restore();
                }
                shield(56, 44, .55);
                break;
            case 'sweep':
                c.save();
                c.lineWidth = 7;
                c.strokeStyle = W;
                c.shadowColor = '#fff';
                c.shadowBlur = 8;
                c.beginPath();
                c.arc(56, 90, 70, -2.4, -.75);
                c.stroke();
                c.restore();
                [26, 56, 86].forEach(x => E(c, x, 52, 8, 8, '#7a6a5a'));
                break;
            case 'ring':
                for (let i = 0; i < 6; i++) {
                    const a = i * TAU / 6;
                    shield(56 + Math.cos(a) * 26, 38 + Math.sin(a) * 22, .32);
                }
                E(c, 56, 38, 7, 7, '#d8b864');
                break;
            case 'duel':
                sword(42, 40, .5, .85);
                c.save();
                c.globalAlpha = .9;
                E(c, 78, 34, 12, 12, '#7a1d14');
                c.restore();
                P(c, [70, 52, 78, 46, 86, 52, 84, 64, 72, 64], '#7a1d14');
                break;
            case 'stance':
                shield(56, 38, 1.05, L(c, 0, 10, 0, 68, '#f0dcae', '#8a6436'));
                c.save();
                c.fillStyle = '#7a1d14';
                c.font = '900 22px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('守', 56, 38);
                c.restore();
                break;
            case 'star':
                c.save();
                c.translate(56, 38);
                c.shadowColor = '#ffe27a';
                c.shadowBlur = 16;
                P(c, Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? 11 : 30; return [Math.cos(a) * r, Math.sin(a) * r]; }).flat(), L(c, 0, -30, 0, 30, '#ffffff', '#ffd23a'));
                c.restore();
                break;
            case 'coin':
                E(c, 56, 38, 24, 24, L(c, 0, 14, 0, 62, '#fff2a0', '#c8962a'));
                c.beginPath();
                c.rect(48, 30, 16, 16);
                c.fillStyle = '#8a5a1a';
                c.fill();
                c.stroke();
                break;
            case 'arrows':
                for (let i = 0; i < 4; i++) {
                    const x = 22 + i * 22;
                    c.save();
                    c.lineWidth = 5;
                    c.strokeStyle = OUT;
                    c.beginPath();
                    c.moveTo(x - 6, 6);
                    c.lineTo(x + 6, 58);
                    c.stroke();
                    c.lineWidth = 2.5;
                    c.strokeStyle = '#d8b878';
                    c.stroke();
                    c.restore();
                    P(c, [x + 1, 54, x + 12, 70, x + 11, 52], '#eef');
                }
                break;
            case 'whirl':
                c.save();
                c.lineWidth = 5;
                c.strokeStyle = W;
                c.shadowColor = '#5aa9ff';
                c.shadowBlur = 8;
                for (let k = 0; k < 2; k++) {
                    c.beginPath();
                    for (let a = 0; a < 10; a += .2) {
                        const r = 2 + a * 2.6;
                        c.lineTo(56 + Math.cos(a + k * Math.PI) * r, 38 + Math.sin(a + k * Math.PI) * r * .7);
                    }
                    c.stroke();
                }
                c.restore();
                break;
            case 'spring':
                rock(30, 52, .9);
                rock(84, 54, .8);
                Q(c, 'M44 50 Q56 20 68 50Z', L(c, 0, 20, 0, 50, '#dff2ff', '#2a7ad8'));
                c.save();
                c.lineWidth = 4;
                c.strokeStyle = '#bfe4ff';
                c.beginPath();
                c.moveTo(56, 26);
                c.quadraticCurveTo(44, 10, 36, 20);
                c.moveTo(56, 26);
                c.quadraticCurveTo(68, 8, 76, 18);
                c.stroke();
                c.restore();
                break;
            case 'ginseng':
                c.save();
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(56, 20);
                c.lineTo(52, 50);
                c.moveTo(52, 50);
                c.lineTo(40, 66);
                c.moveTo(52, 50);
                c.lineTo(62, 68);
                c.moveTo(54, 36);
                c.lineTo(38, 40);
                c.moveTo(54, 36);
                c.lineTo(72, 38);
                c.stroke();
                c.lineWidth = 4.5;
                c.strokeStyle = '#f0d8a0';
                c.stroke();
                c.restore();
                leaf(48, 12, -.8, .45);
                leaf(64, 12, .8, .45);
                E(c, 56, 8, 5, 5, '#d12b2b');
                break;
            case 'mushroom':
                Q(c, 'M50 40 L62 40 L64 68 L48 68Z', '#f3e3c0');
                Q(c, 'M18 42 Q22 8 56 8 Q90 8 94 42 Q56 34 18 42Z', L(c, 0, 8, 0, 42, '#d8642a', '#7a2a0e'));
                c.save();
                c.strokeStyle = 'rgba(255,230,160,.8)';
                c.lineWidth = 1.6;
                for (let r = 8; r < 34; r += 6) {
                    c.beginPath();
                    c.arc(56, 42, r, Math.PI * 1.1, Math.PI * 1.9);
                    c.stroke();
                }
                c.restore();
                break;
            case 'mirror':
                E(c, 56, 34, 24, 24, L(c, 0, 10, 0, 58, '#f2d080', '#a87a2a'));
                E(c, 56, 34, 16, 16, L(c, 30, 20, 80, 50, '#ffffff', '#9ab0c8'));
                c.beginPath();
                c.rect(52, 58, 8, 12);
                c.fillStyle = '#8a5a2a';
                c.fill();
                c.stroke();
                break;
            case 'horn':
                c.save();
                c.lineWidth = 12;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(24, 60);
                c.bezierCurveTo(30, 20, 70, 10, 92, 22);
                c.stroke();
                c.lineWidth = 8;
                c.strokeStyle = '#e8dcc0';
                c.stroke();
                c.restore();
                break;
            case 'gourd':
                E(c, 56, 50, 20, 18, L(c, 0, 32, 0, 68, col, '#7a4a1a'));
                E(c, 56, 24, 12, 11, L(c, 0, 13, 0, 35, col, '#7a4a1a'));
                c.beginPath();
                c.rect(52, 6, 8, 8);
                c.fillStyle = '#6a3a1a';
                c.fill();
                c.stroke();
                c.save();
                c.lineWidth = 3;
                c.strokeStyle = '#c8281a';
                c.beginPath();
                c.moveTo(46, 34);
                c.lineTo(66, 34);
                c.stroke();
                c.restore();
                break;
            case 'bow':
                c.save();
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.arc(30, 38, 30, -1.1, 1.1);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#a8682a';
                c.stroke();
                c.lineWidth = 1.5;
                c.strokeStyle = '#fff';
                c.beginPath();
                c.moveTo(43, 11);
                c.lineTo(43, 65);
                c.stroke();
                c.lineWidth = 5;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(43, 38);
                c.lineTo(94, 38);
                c.stroke();
                c.lineWidth = 2.5;
                c.strokeStyle = '#d8b878';
                c.stroke();
                c.restore();
                P(c, [92, 32, 104, 38, 92, 44], '#eef');
                break;
            case 'helm':
                Q(c, 'M26 50 Q26 12 56 12 Q86 12 86 50 L74 50 L74 38 L38 38 L38 50Z', L(c, 0, 12, 0, 50, '#e8eef4', '#7a8a9a'));
                P(c, [52, 14, 56, 0, 60, 14], '#c8281a');
                c.beginPath();
                c.rect(52, 38, 8, 22);
                c.fillStyle = '#9aa8b8';
                c.fill();
                c.stroke();
                break;
            case 'token':
                c.beginPath();
                c.roundRect(34, 8, 44, 60, 6);
                c.fillStyle = L(c, 0, 8, 0, 68, '#ff8a72', '#8a1d12');
                c.fill();
                c.stroke();
                c.save();
                c.fillStyle = '#ffe9b0';
                c.font = '900 30px "Noto Serif",serif';
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText('令', 56, 40);
                c.restore();
                break;
            // ---- hình riêng cho từng lá (mỗi lá một hình) ----
            case 'rapier':
                c.save();
                c.translate(54, 42);
                c.rotate(-.55);
                P(c, [-36, -5, -6, -5, -6, 5, -36, 5], '#7a4a22');
                P(c, [-6, -6, -1, -6, -1, 6, -6, 6], '#d8b864');
                P(c, [-36, -6, -30, -6, -30, 6, -36, 6], '#d8b864');
                P(c, [-1, -4, 40, -4, 52, 0, 40, 4, -1, 4], L(c, 0, -4, 0, 4, '#ffffff', '#9ab0c8'));
                c.restore();
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(82, 12);
                c.lineTo(94, 6);
                c.moveTo(86, 22);
                c.lineTo(100, 20);
                c.moveTo(78, 6);
                c.lineTo(82, -2);
                c.stroke();
                c.restore();
                break;
            case 'poisonsword':
                sword(48, 44, .5, .95);
                [[74, 26], [82, 44], [66, 54]].forEach(([x, y], i) => { Q(c, `M${x} ${y - 7} C${x + 5} ${y} ${x + 6} ${y + 4} ${x} ${y + 7} C${x - 6} ${y + 4} ${x - 5} ${y} ${x} ${y - 7}Z`, i ? '#6adf5a' : '#a8ff7a'); });
                E(c, 38, 66, 6, 3, '#6adf5a', 0, true);
                break;
            case 'heartcrack':
                Q(c, 'M56 68 C10 42 20 6 44 12 C52 14 56 22 56 22 C56 22 60 14 68 12 C92 6 102 42 56 68Z', RG(c, 56, 34, 40, '#ff8a7a', '#a8101a'));
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 3.5;
                c.beginPath();
                c.moveTo(56, 22);
                c.lineTo(48, 34);
                c.lineTo(60, 42);
                c.lineTo(50, 56);
                c.stroke();
                c.restore();
                Q(c, 'M92 40 C96 46 98 50 92 54 C86 50 88 46 92 40Z', '#c8191a');
                Q(c, 'M20 52 C23 57 25 60 20 64 C15 60 17 57 20 52Z', '#c8191a');
                break;
            case 'oni':
                P(c, [34, 26, 24, 4, 46, 16], '#ffe27a');
                P(c, [78, 26, 88, 4, 66, 16], '#ffe27a');
                E(c, 56, 42, 28, 26, L(c, 0, 16, 0, 68, '#ff6a4d', '#9a1410'));
                P(c, [34, 34, 52, 40, 34, 46], '#fff2a0');
                P(c, [78, 34, 60, 40, 78, 46], '#fff2a0');
                E(c, 44, 41, 3, 3, OUT, 0, true);
                E(c, 68, 41, 3, 3, OUT, 0, true);
                c.save();
                c.lineWidth = 4;
                c.beginPath();
                c.moveTo(32, 28);
                c.lineTo(52, 34);
                c.moveTo(80, 28);
                c.lineTo(60, 34);
                c.stroke();
                c.restore();
                Q(c, 'M38 54 Q56 66 74 54 L72 60 Q56 74 40 60Z', '#3a0a08');
                P(c, [44, 57, 47, 66, 50, 59], '#fff');
                P(c, [68, 57, 65, 66, 62, 59], '#fff');
                break;
            case 'herbs':
                c.save();
                c.lineWidth = 3;
                c.strokeStyle = '#5a7a2a';
                [[40, 70, 38, 34], [56, 70, 56, 26], [72, 70, 74, 34]].forEach(([x0, y0, x1, y1]) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); });
                c.restore();
                leaf(36, 26, -.35, .85);
                leaf(56, 16, 0, 1.0);
                leaf(76, 26, .35, .85);
                leaf(46, 42, -.9, .5);
                leaf(66, 42, .9, .5);
                P(c, [48, 56, 64, 56, 62, 64, 50, 64], '#e0463c');
                P(c, [54, 60, 44, 56, 44, 66], '#e0463c');
                P(c, [58, 60, 68, 56, 68, 66], '#e0463c');
                break;
            case 'blossom':
                c.save();
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(8, 66);
                c.bezierCurveTo(30, 52, 50, 44, 100, 12);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#7a4a22';
                c.stroke();
                c.restore();
                const fl = (x, y, r) => { for (let i = 0; i < 5; i++) {
                    c.save();
                    c.translate(x, y);
                    c.rotate(i * TAU / 5);
                    E(c, 0, -r * .7, r * .5, r * .75, '#ffd2e6');
                    c.restore();
                } E(c, x, y, r * .3, r * .3, '#ffd23a', 0, true); };
                fl(30, 52, 11);
                fl(54, 36, 12);
                fl(78, 26, 10);
                fl(92, 14, 7);
                leaf(20, 60, -.4, .45);
                leaf(66, 46, .5, .4);
                break;
            case 'monk':
                c.save();
                c.globalAlpha = .5;
                E(c, 56, 24, 26, 26, RG(c, 56, 24, 26, '#fff6a0', 'rgba(255,200,60,0)'), 0, true);
                c.restore();
                E(c, 56, 62, 28, 8, '#a8541a');
                Q(c, 'M38 62 Q40 36 56 30 Q72 36 74 62 Q56 70 38 62Z', L(c, 0, 30, 0, 66, '#ff9a4a', '#c8541a'));
                E(c, 56, 22, 9, 9, '#f0c898');
                E(c, 56, 52, 10, 5, '#f0c898');
                c.save();
                c.strokeStyle = '#ffe27a';
                c.lineWidth = 2.5;
                c.beginPath();
                c.arc(56, 22, 17, Math.PI * 1.1, Math.PI * 1.9);
                c.stroke();
                c.restore();
                break;
            case 'ripple':
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 2.5;
                [[34, 12], [24, 9], [14, 6]].forEach(([rx, ry], i) => { c.globalAlpha = 1 - i * .25; c.beginPath(); c.ellipse(56, 56, rx, ry, 0, 0, TAU); c.stroke(); });
                c.restore();
                E(c, 36, 54, 12, 5, '#4fae48');
                for (let i = -2; i <= 2; i++) {
                    c.save();
                    c.translate(56, 46);
                    c.rotate(i * .5);
                    E(c, 0, -10, 6, 12, i % 2 ? '#ffd2e6' : '#fff0f6');
                    c.restore();
                }
                E(c, 56, 46, 5, 4, '#ffd23a', 0, true);
                break;
            case 'iceheart':
                Q(c, 'M56 68 C12 42 22 6 44 12 C52 14 56 22 56 22 C56 22 60 14 68 12 C90 6 100 42 56 68Z', L(c, 0, 8, 0, 68, '#ffffff', '#6ac8f0'));
                c.save();
                c.strokeStyle = 'rgba(255,255,255,.85)';
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(56, 22);
                c.lineTo(56, 64);
                c.moveTo(30, 28);
                c.lineTo(56, 40);
                c.lineTo(82, 28);
                c.moveTo(36, 46);
                c.lineTo(56, 52);
                c.lineTo(76, 46);
                c.stroke();
                c.restore();
                [[16, 12], [96, 58], [92, 10]].forEach(([x, y]) => { c.save(); c.strokeStyle = W; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + 5, y); c.moveTo(x, y - 5); c.lineTo(x, y + 5); c.stroke(); c.restore(); });
                break;
            case 'pointer':
                c.save();
                c.strokeStyle = '#ff6a5c';
                c.lineWidth = 3;
                [18, 10, 4].forEach(r => { c.beginPath(); c.arc(82, 38, r, 0, TAU); c.stroke(); });
                c.beginPath();
                c.moveTo(82, 12);
                c.lineTo(82, 22);
                c.moveTo(82, 54);
                c.lineTo(82, 64);
                c.moveTo(56, 38);
                c.lineTo(66, 38);
                c.moveTo(98, 38);
                c.lineTo(108, 38);
                c.stroke();
                c.restore();
                E(c, 26, 46, 18, 15, '#f0c898');
                c.beginPath();
                c.roundRect(32, 32, 34, 11, 5.5);
                c.fillStyle = '#f0c898';
                c.fill();
                c.stroke();
                E(c, 20, 34, 6, 10, '#f0c898', -.4);
                break;
            case 'healrain':
                [[34, 22, 15, 11], [54, 16, 18, 14], [74, 24, 14, 10]].forEach(([x, y, rx, ry]) => E(c, x, y, rx, ry, '#e8f4ff'));
                P(c, [22, 24, 88, 24, 88, 32, 22, 32], '#e8f4ff', false, true);
                [[32, 44], [50, 50], [68, 44], [84, 52]].forEach(([x, y]) => Q(c, `M${x} ${y - 6} C${x + 5} ${y} ${x + 5} ${y + 4} ${x} ${y + 6} C${x - 5} ${y + 4} ${x - 5} ${y} ${x} ${y - 6}Z`, '#5aa9ff'));
                c.save();
                c.strokeStyle = '#3ecf6a';
                c.lineWidth = 6;
                c.beginPath();
                c.moveTo(56, 56);
                c.lineTo(56, 72);
                c.moveTo(48, 64);
                c.lineTo(64, 64);
                c.stroke();
                c.restore();
                break;
            case 'drizzle':
                [[36, 20, 16, 11], [58, 14, 20, 14], [78, 22, 14, 10]].forEach(([x, y, rx, ry]) => E(c, x, y, rx, ry, '#b8c4d4'));
                P(c, [22, 22, 92, 22, 92, 30, 22, 30], '#b8c4d4', false, true);
                c.save();
                c.strokeStyle = '#7ac0ff';
                c.lineWidth = 2;
                for (let i = 0; i < 9; i++) {
                    const x = 24 + i * 8.5, y = 38 + (i % 3) * 9;
                    c.beginPath();
                    c.moveTo(x, y);
                    c.lineTo(x - 4, y + 12);
                    c.stroke();
                }
                c.restore();
                break;
            case 'fireball':
                Q(c, 'M60 28 C38 20 14 30 4 56 C24 48 40 54 56 56Z', L(c, 4, 56, 60, 30, '#ffd23a', '#ff4a1a'));
                Q(c, 'M60 22 C44 10 28 14 16 26 C32 24 44 30 56 34Z', L(c, 16, 26, 60, 22, '#ffb04a', '#ff6a2a'));
                c.save();
                c.shadowColor = '#ff8a2a';
                c.shadowBlur = 14;
                E(c, 70, 42, 20, 20, RG(c, 70, 42, 20, '#fff6a0', '#ff4a1a'));
                c.restore();
                [[20, 20], [34, 66], [8, 40]].forEach(([x, y]) => E(c, x, y, 3, 3, '#ffd23a', 0, true));
                break;
            case 'rageflame':
                flame(56, 40, 1.5, t);
                P(c, [38, 34, 54, 42, 38, 48], '#fffbe0', false, true);
                P(c, [74, 34, 58, 42, 74, 48], '#fffbe0', false, true);
                c.save();
                c.lineWidth = 4;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(36, 30);
                c.lineTo(54, 38);
                c.moveTo(76, 30);
                c.lineTo(58, 38);
                c.stroke();
                c.restore();
                E(c, 47, 42, 2.5, 2.5, OUT, 0, true);
                E(c, 65, 42, 2.5, 2.5, OUT, 0, true);
                break;
            case 'spikeshield':
                for (let i = 0; i < 12; i++) {
                    const a = i * TAU / 12;
                    P(c, [56 + Math.cos(a - .18) * 26, 40 + Math.sin(a - .18) * 26, 56 + Math.cos(a) * 38, 40 + Math.sin(a) * 38, 56 + Math.cos(a + .18) * 26, 40 + Math.sin(a + .18) * 26], '#e4ecf4');
                }
                E(c, 56, 40, 27, 27, L(c, 0, 12, 0, 68, '#d8a868', '#7a4a22'));
                c.save();
                c.lineWidth = 2;
                c.beginPath();
                c.arc(56, 40, 20, 0, TAU);
                c.stroke();
                c.restore();
                E(c, 56, 40, 8, 8, '#d8b864');
                break;
            case 'boulder':
                Q(c, 'M10 66 C6 38 24 12 54 10 C84 8 104 30 102 66Z', L(c, 0, 10, 0, 66, '#d8c8a8', '#7a6648'));
                c.save();
                c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(48, 12);
                c.lineTo(44, 30);
                c.lineTo(56, 40);
                c.lineTo(50, 58);
                c.moveTo(80, 18);
                c.lineTo(72, 36);
                c.lineTo(84, 52);
                c.stroke();
                c.restore();
                E(c, 30, 24, 10, 5, '#5aa84a', -.5);
                E(c, 70, 14, 12, 5, '#5aa84a', .2);
                break;
            case 'bladefan':
                for (let i = -3; i <= 3; i++) {
                    c.save();
                    c.translate(56, 68);
                    c.rotate(i * .36);
                    c.scale(.62, .62);
                    P(c, [-4, -50, 0, -62, 4, -50, 4, 6, -4, 6], L(c, 0, -62, 0, 6, '#ffffff', '#9ab0c8'));
                    P(c, [-12, 6, 12, 6, 12, 11, -12, 11], '#d8b864');
                    c.restore();
                }
                E(c, 56, 70, 7, 5, '#7a4a22');
                break;
            case 'stab':
                sword(56, 20, Math.PI, .8);
                c.save();
                c.strokeStyle = '#ff6a5c';
                c.lineWidth = 3;
                c.beginPath();
                c.ellipse(56, 66, 26, 7, 0, 0, TAU);
                c.stroke();
                c.beginPath();
                c.moveTo(50, 62);
                c.lineTo(62, 70);
                c.moveTo(62, 62);
                c.lineTo(50, 70);
                c.stroke();
                c.restore();
                break;
            case 'chop':
                P(c, [20, 48, 84, 48, 84, 70, 20, 70], L(c, 0, 48, 0, 70, '#a8683a', '#6a3a1a'));
                E(c, 20, 59, 8, 11, '#d8a868');
                c.save();
                c.lineWidth = 1.5;
                c.beginPath();
                c.ellipse(20, 59, 4, 6, 0, 0, TAU);
                c.stroke();
                c.restore();
                c.save();
                c.translate(66, 46);
                c.rotate(.5);
                c.lineWidth = 7;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(0, 0);
                c.lineTo(0, -38);
                c.stroke();
                c.lineWidth = 4;
                c.strokeStyle = '#8a5a2a';
                c.stroke();
                ink(c, 3);
                Q(c, 'M-2 -34 C-24 -40 -26 -18 -18 -12 C-8 -16 -4 -14 -2 -10Z', L(c, -26, -40, 0, -10, '#ffffff', '#8a97a6'));
                c.restore();
                [[88, 40], [94, 30], [78, 34]].forEach(([x, y]) => P(c, [x, y, x + 6, y - 2, x + 3, y + 4], '#e8c890'));
                break;
            case 'bonefang':
                c.save();
                c.translate(56, 46);
                c.rotate(-.35);
                c.beginPath();
                c.roundRect(-30, -5, 60, 10, 5);
                c.fillStyle = '#f6f0e0';
                c.fill();
                c.stroke();
                [[-30, -5], [-30, 5], [30, -5], [30, 5]].forEach(([x, y]) => E(c, x + (x < 0 ? -2 : 2), y, 7, 7, '#f6f0e0'));
                c.restore();
                P(c, [34, 8, 40, 26, 46, 8], '#fff');
                P(c, [62, 8, 68, 26, 74, 8], '#fff');
                Q(c, 'M54 66 C58 72 60 76 54 78 C48 76 50 72 54 66Z', '#c8191a');
                break;
            case 'charge':
                c.save();
                c.strokeStyle = '#ffd23a';
                c.lineWidth = 4;
                c.shadowColor = '#ffd23a';
                c.shadowBlur = 10;
                [28, 20].forEach((r, i) => { c.beginPath(); c.arc(56, 38, r, i * .8, i * .8 + 4.6); c.stroke(); });
                c.restore();
                [[56, 4, 0], [56, 72, Math.PI], [12, 38, -Math.PI / 2], [100, 38, Math.PI / 2]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); P(c, [-6, 0, 6, 0, 0, 9], W); c.restore(); });
                P(c, [60, 18, 44, 42, 54, 42, 48, 60, 68, 34, 57, 34], '#ffe27a');
                break;
            case 'frostleaf':
                Q(c, 'M56 70 C20 52 20 18 56 6 C92 18 92 52 56 70Z', L(c, 0, 6, 0, 70, '#f4fdff', '#6ab8e0'));
                c.save();
                c.strokeStyle = 'rgba(255,255,255,.9)';
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(56, 66);
                c.lineTo(56, 12);
                for (let i = 0; i < 4; i++) {
                    c.moveTo(56, 56 - i * 12);
                    c.lineTo(40, 46 - i * 12);
                    c.moveTo(56, 56 - i * 12);
                    c.lineTo(72, 46 - i * 12);
                }
                c.stroke();
                c.restore();
                [[16, 20], [96, 24], [90, 62], [22, 62]].forEach(([x, y]) => { c.save(); c.strokeStyle = W; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 3; i++) {
                    const a = i * Math.PI / 3;
                    c.moveTo(x - Math.cos(a) * 6, y - Math.sin(a) * 6);
                    c.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
                } c.stroke(); c.restore(); });
                break;
            case 'burninghut':
                P(c, [24, 70, 24, 44, 88, 44, 88, 70], '#c8a070');
                P(c, [14, 46, 56, 18, 98, 46], '#7a4a22');
                P(c, [48, 70, 48, 54, 64, 54, 64, 70], '#4a2a12');
                flame(34, 40, .8, t);
                flame(74, 36, .9, -t);
                flame(56, 26, 1.1, t);
                break;
            case 'firering':
                for (let i = 0; i < 8; i++) {
                    const a = i * TAU / 8 - Math.PI / 2;
                    flame(56 + Math.cos(a) * 28, 44 + Math.sin(a) * 22, .55, i % 2 ? t : -t);
                }
                shield(56, 40, .62);
                break;
            case 'drainheart':
                Q(c, 'M56 70 C14 46 22 12 44 18 C52 20 56 28 56 28 C56 28 60 20 68 18 C90 12 98 46 56 70Z', RG(c, 56, 40, 36, '#ff8a7a', '#a8101a'));
                P(c, [32, 4, 40, 28, 48, 4], '#fff');
                P(c, [64, 4, 72, 28, 80, 4], '#fff');
                Q(c, 'M90 50 C95 57 97 62 90 66 C83 62 85 57 90 50Z', '#c8191a');
                Q(c, 'M16 52 C20 58 22 62 16 66 C10 62 12 58 16 52Z', '#c8191a');
                break;
            case 'slide':
                P(c, [4, 72, 4, 20, 108, 72], '#b89a6a');
                P(c, [4, 20, 24, 28, 4, 40], '#8a6a3a', false, true);
                rock(34, 22, .6);
                rock(54, 32, .75);
                rock(76, 46, .85);
                rock(96, 62, .55);
                c.save();
                c.strokeStyle = 'rgba(120,90,50,.7)';
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(18, 14);
                c.lineTo(28, 22);
                c.moveTo(38, 26);
                c.lineTo(48, 34);
                c.moveTo(60, 38);
                c.lineTo(68, 46);
                c.stroke();
                c.restore();
                break;
            case 'sinkhole':
                E(c, 56, 56, 46, 15, '#8a6a3a');
                E(c, 56, 56, 36, 11, '#2a1a0e');
                E(c, 56, 58, 24, 6, '#0a0604', 0, true);
                c.save();
                c.lineWidth = 3;
                c.beginPath();
                c.moveTo(14, 54);
                c.lineTo(4, 50);
                c.moveTo(98, 54);
                c.lineTo(108, 48);
                c.moveTo(30, 66);
                c.lineTo(22, 74);
                c.moveTo(84, 66);
                c.lineTo(92, 74);
                c.stroke();
                c.restore();
                rock(56, 24, .65);
                c.save();
                c.strokeStyle = W;
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(44, 4);
                c.lineTo(44, 12);
                c.moveTo(56, 2);
                c.lineTo(56, 8);
                c.moveTo(68, 4);
                c.lineTo(68, 12);
                c.stroke();
                c.restore();
                break;
            case 'spikearmor':
                [[16, 20, 4, 4], [96, 20, 108, 4]].forEach(([x, y, x2, y2]) => P(c, [x - 8, y + 6, x2, y2, x + 8, y - 4], '#e4ecf4'));
                Q(c, 'M22 18 Q56 8 90 18 L96 34 Q86 40 84 50 L84 70 Q56 76 28 70 L28 50 Q26 40 16 34Z', L(c, 0, 8, 0, 76, '#f6dc90', '#a87a2a'));
                c.save();
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(56, 14);
                c.lineTo(56, 72);
                c.moveTo(30, 40);
                c.lineTo(82, 40);
                c.stroke();
                c.restore();
                [[40, 28], [72, 28], [56, 52]].forEach(([x, y]) => P(c, [x - 5, y + 4, x, y - 8, x + 5, y + 4], '#e4ecf4'));
                break;
            case 'flexarm':
                c.save();
                c.globalAlpha = .6;
                c.strokeStyle = '#ffd23a';
                c.lineWidth = 3;
                for (let i = 0; i < 8; i++) {
                    const a = i * TAU / 8;
                    c.beginPath();
                    c.moveTo(60 + Math.cos(a) * 42, 38 + Math.sin(a) * 34);
                    c.lineTo(60 + Math.cos(a) * 52, 38 + Math.sin(a) * 42);
                    c.stroke();
                }
                c.restore();
                c.beginPath();
                c.roundRect(12, 46, 46, 20, 10);
                c.fillStyle = L(c, 0, 46, 0, 66, '#f2c898', '#c08850');
                c.fill();
                c.stroke();
                c.save();
                c.translate(54, 54);
                c.rotate(-1.05);
                c.beginPath();
                c.roundRect(-4, -10, 44, 20, 10);
                c.fillStyle = L(c, 0, -10, 0, 10, '#f2c898', '#c08850');
                c.fill();
                c.stroke();
                c.restore();
                E(c, 44, 42, 15, 12, RG(c, 44, 42, 15, '#f8d8b0', '#c08850'));
                c.save();
                c.lineWidth = 2;
                c.strokeStyle = 'rgba(120,70,30,.7)';
                c.beginPath();
                c.arc(44, 46, 8, Math.PI * 1.1, Math.PI * 1.9);
                c.stroke();
                c.restore();
                c.beginPath();
                c.roundRect(72, 4, 24, 22, 7);
                c.fillStyle = '#f2c898';
                c.fill();
                c.stroke();
                c.save();
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(78, 6);
                c.lineTo(78, 14);
                c.moveTo(84, 6);
                c.lineTo(84, 14);
                c.moveTo(90, 6);
                c.lineTo(90, 14);
                c.stroke();
                c.restore();
                break;
            case 'claws':
                c.save();
                c.lineCap = 'round';
                [[-12, 0], [0, 6], [12, 12]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(24 + dx, 10 + dy); c.quadraticCurveTo(52 + dx, 30 + dy, 78 + dx, 66 + dy); c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ff6a5c'; c.stroke(); });
                c.restore();
                [[90, 30], [16, 62], [96, 56]].forEach(([x, y]) => Q(c, `M${x} ${y - 5} C${x + 4} ${y} ${x + 4} ${y + 3} ${x} ${y + 5} C${x - 4} ${y + 3} ${x - 4} ${y} ${x} ${y - 5}Z`, '#c8191a'));
                break;
            case 'poisonarrow':
                c.save();
                c.translate(56, 40);
                c.rotate(-.5);
                c.lineWidth = 6;
                c.strokeStyle = OUT;
                c.beginPath();
                c.moveTo(-44, 0);
                c.lineTo(34, 0);
                c.stroke();
                c.lineWidth = 3;
                c.strokeStyle = '#d8b878';
                c.stroke();
                P(c, [34, -8, 54, 0, 34, 8], '#e4ecf4');
                P(c, [-44, 0, -52, -9, -34, -4], '#e0463c');
                P(c, [-44, 0, -52, 9, -34, 4], '#e0463c');
                c.restore();
                leaf(58, 30, 1.0, .5);
                [[70, 54], [86, 46]].forEach(([x, y]) => Q(c, `M${x} ${y - 6} C${x + 5} ${y} ${x + 5} ${y + 3} ${x} ${y + 6} C${x - 5} ${y + 3} ${x - 5} ${y} ${x} ${y - 6}Z`, '#6adf5a'));
                break;
            case 'antler':
                [-1, 1].forEach(sd => {
                    c.save();
                    c.lineCap = 'round';
                    c.beginPath();
                    c.moveTo(56 + sd * 8, 64);
                    c.quadraticCurveTo(56 + sd * 24, 40, 56 + sd * 30, 12);
                    [[20, 44, 36, 36], [25, 30, 40, 20], [29, 18, 27, 4]].forEach(([a, b, x2, y2]) => { c.moveTo(56 + sd * a, b); c.lineTo(56 + sd * x2, y2); });
                    c.lineWidth = 11;
                    c.strokeStyle = OUT;
                    c.stroke();
                    c.lineWidth = 7;
                    c.strokeStyle = '#e8c27a';
                    c.stroke();
                    c.restore();
                });
                E(c, 56, 66, 14, 7, '#f6f0e0');
                break;
            case 'fountain':
                E(c, 56, 62, 40, 11, '#9a9488');
                E(c, 56, 61, 34, 8, L(c, 0, 53, 0, 69, '#9fd8ff', '#2a7ad8'));
                c.save();
                c.lineCap = 'round';
                [[-1, 1], [0, 1.25], [1, 1]].forEach(([sd, h]) => { c.beginPath(); c.moveTo(56, 58); c.quadraticCurveTo(56 + sd * 16, 58 - 56 * h, 56 + sd * 34, 58); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#bfe4ff'; c.stroke(); });
                c.restore();
                [[30, 40], [82, 40], [56, 16]].forEach(([x, y]) => Q(c, `M${x} ${y - 5} C${x + 4} ${y} ${x + 4} ${y + 3} ${x} ${y + 5} C${x - 4} ${y + 3} ${x - 4} ${y} ${x} ${y - 5}Z`, '#5aa9ff'));
                break;
            default: E(c, 56, 38, 18, 18, col);
        }
    }
    const artCache = {};
    function cardArt(g, el) {
        const key = g + el;
        if (artCache[key])
            return artCache[key];
        // khung vuông để thẻ cao vẫn thấy đủ hình; hình vẽ nằm giữa
        const cv = document.createElement('canvas');
        cv.width = 224;
        cv.height = 224;
        const c = cv.getContext('2d');
        c.scale(2, 2);
        const bg = c.createRadialGradient(56, 48, 4, 56, 56, 84);
        bg.addColorStop(0, EC[el]);
        bg.addColorStop(1, ED[el]);
        c.fillStyle = bg;
        c.fillRect(0, 0, 112, 112);
        c.save();
        c.globalAlpha = .18;
        c.strokeStyle = '#fff';
        c.lineWidth = 1;
        for (let r = 10; r < 90; r += 12) {
            c.beginPath();
            c.arc(56, 56, r, 0, TAU);
            c.stroke();
        }
        c.restore();
        c.save();
        c.globalAlpha = .22;
        c.fillStyle = '#fff';
        c.font = '900 64px "Noto Serif",serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(EH[el], 88, 76);
        c.restore();
        const im = svgImg('card', g);
        if (im)
            c.drawImage(im, 7, 9, 98, 98);
        else {
            c.save();
            c.translate(56, 58);
            c.scale(1.12, 1.12);
            c.translate(-56, -38);
            glyph(c, g, EC[el], 0);
            c.restore();
        }
        return (artCache[key] = cv.toDataURL());
    }
    function iconCanvas(cv, g, col, bgc) {
        const d = DPR(), w = cv.clientWidth || 58;
        cv.width = w * d;
        cv.height = w * d;
        const c = cv.getContext('2d');
        c.scale(w * d / 112, w * d / 112);
        c.fillStyle = bgc || '#3a1c10';
        c.fillRect(0, 0, 112, 112);
        const g2 = c.createRadialGradient(56, 56, 4, 56, 56, 70);
        g2.addColorStop(0, (col || '#f2c14e') + '66');
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g2;
        c.fillRect(0, 0, 112, 112);
        const im = svgImg('card', g);
        if (im)
            c.drawImage(im, 10, 10, 92, 92);
        else {
            c.translate(0, 18);
            glyph(c, g, col || '#f2c14e', 0);
        }
    }
    // --- hình SVG chi tiết (dauba-art.js). Ảnh chưa giải mã xong thì dùng hình canvas cũ ---
    const SVGI = {}, SVG_FLY = { ghost: 1, wisp: 1, bat: 1, wasp: 1, lai: 1 };
    function svgImg(kind, k) {
        const A = window.DBART && DBART[kind];
        if (!A || !A[k])
            return null;
        let im = SVGI[kind + ':' + k];
        if (!im) {
            im = new Image();
            im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(A[k]);
            SVGI[kind + ':' + k] = im;
        }
        return im.complete && im.naturalWidth ? im : null;
    }
    function preloadArt() {
        if (!window.DBART)
            return;
        const ims = [];
        ['foe', 'card'].forEach(kind => Object.keys(DBART[kind] || {}).forEach(k => { svgImg(kind, k); ims.push(SVGI[kind + ':' + k]); }));
        Promise.all(ims.map(im => (im.decode ? im.decode() : Promise.resolve()).catch(() => { }))).then(() => {
            for (const k in artCache)
                delete artCache[k]; // vẽ lại hình lá bài bằng SVG
            try {
                if (C)
                    render();
            }
            catch (e) { }
        });
    }
    // --- quả cầu năng lượng ---
    function drawOrb(t) {
        const cv = $('orb'), d = DPR(), w = cv.clientWidth;
        if (!w)
            return;
        const px = Math.round(w * d);
        if (cv.width !== px) {
            cv.width = px;
            cv.height = px;
        }
        const c = cv.getContext('2d');
        c.setTransform(px / 100, 0, 0, px / 100, 0, 0);
        c.clearRect(0, 0, 100, 100);
        const en = C ? C.energy : 4, mx = C && R ? emax() : 4;
        c.save();
        c.translate(50, 50);
        // vành đồng
        c.beginPath();
        c.arc(0, 0, 46, 0, TAU);
        c.fillStyle = L(c, 0, -46, 0, 46, '#e8c870', '#6a4a1a');
        c.fill();
        c.strokeStyle = OUT;
        c.lineWidth = 2.5;
        c.stroke();
        for (let i = 0; i < 24; i++) {
            const a = i * TAU / 24;
            c.beginPath();
            c.moveTo(Math.cos(a) * 41, Math.sin(a) * 41);
            c.lineTo(Math.cos(a) * 45, Math.sin(a) * 45);
            c.strokeStyle = 'rgba(60,30,10,.6)';
            c.lineWidth = 1.2;
            c.stroke();
        }
        // 4 cung năng lượng
        for (let i = 0; i < mx; i++) {
            const a0 = -Math.PI / 2 + i * TAU / mx + .09, a1 = a0 + TAU / mx - .18, on = i < en;
            c.beginPath();
            c.arc(0, 0, 36, a0, a1);
            c.lineWidth = 9;
            c.lineCap = 'round';
            c.strokeStyle = on ? '#fff3b0' : '#3a2410';
            if (on) {
                c.shadowColor = '#ffd23a';
                c.shadowBlur = 12;
            }
            c.stroke();
            c.shadowBlur = 0;
        }
        // lõi âm dương xoay
        c.rotate(t * .8);
        const r = 26;
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        c.fillStyle = en > 0 ? '#1a0e08' : '#2a2018';
        c.fill();
        c.beginPath();
        c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
        c.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true);
        c.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2);
        c.closePath();
        c.fillStyle = en > 0 ? L(c, 0, -r, 0, r, '#ffe27a', '#e8a42a') : '#5a4a3a';
        c.fill();
        c.beginPath();
        c.arc(0, -r / 2, 4, 0, TAU);
        c.fillStyle = '#1a0e08';
        c.fill();
        c.beginPath();
        c.arc(0, r / 2, 4, 0, TAU);
        c.fillStyle = en > 0 ? '#ffe27a' : '#5a4a3a';
        c.fill();
        c.rotate(-t * .8);
        c.font = '900 26px "Noto Serif",serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 5;
        c.strokeStyle = '#1a0e08';
        c.strokeText(en, 0, 1);
        c.fillStyle = '#fff';
        c.fillText(en, 0, 1);
        if (en > mx) {
            c.font = '900 13px "Noto Serif",serif';
            c.fillStyle = '#7dff9a';
            c.fillText('+' + (en - mx), 26, -30);
        }
        c.restore();
    }
    // --- mặt sau lá bài (ô rút) ---
    function drawBack(cv, t) {
        const d = DPR(), w = cv.clientWidth, h = cv.clientHeight;
        if (!w)
            return;
        if (cv.width !== Math.round(w * d)) {
            cv.width = Math.round(w * d);
            cv.height = Math.round(h * d);
        }
        const c = cv.getContext('2d');
        c.setTransform(d, 0, 0, d, 0, 0);
        c.fillStyle = L(c, 0, 0, 0, h, '#6e1a10', '#2a0805');
        c.fillRect(0, 0, w, h);
        c.save();
        c.translate(w / 2, h / 2 - 4);
        c.rotate(t * .3);
        c.strokeStyle = 'rgba(242,193,78,.7)';
        c.lineWidth = 1.3;
        for (let r = 6; r < 26; r += 6) {
            c.beginPath();
            c.arc(0, 0, r, 0, TAU);
            c.stroke();
        }
        c.beginPath();
        for (let i = 0; i < 24; i++) {
            const a = i * TAU / 24, rr = i % 2 ? 4 : 10;
            c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        c.closePath();
        c.fillStyle = '#f2c14e';
        c.fill();
        c.restore();
        c.font = '900 22px "Noto Serif",serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 4;
        c.strokeStyle = '#1a0805';
        c.strokeText('?', w / 2, h / 2 - 4);
        c.fillStyle = '#fff1c0';
        c.fillText('?', w / 2, h / 2 - 4);
    }
    // --- nền trận đánh ---
    let bgKind = 'a';
    function drawBg(t) {
        const cv = $('bg'), d = DPR(), w = cv.clientWidth, h = cv.clientHeight;
        if (!w)
            return;
        if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
            cv.width = Math.round(w * d);
            cv.height = Math.round(h * d);
        }
        const c = cv.getContext('2d');
        c.setTransform(d, 0, 0, d, 0, 0);
        const pal = { a: ['#3a5a3a', '#1a2a1a', '#2a3a22', '#13200f'], b: ['#2a3a5a', '#121a2a', '#22263a', '#0e121e'], boss: ['#6a1a14', '#200806', '#3a120c', '#150604'] }[bgKind];
        c.fillStyle = L(c, 0, 0, 0, h, pal[0], pal[1]);
        c.fillRect(0, 0, w, h);
        // mặt trời / trăng có hoa văn trống đồng
        c.save();
        c.translate(w * .72, h * .2);
        c.globalAlpha = .45;
        c.fillStyle = bgKind === 'boss' ? '#ff6a3a' : '#f3e3b0';
        c.beginPath();
        c.arc(0, 0, h * .14, 0, TAU);
        c.fill();
        c.rotate(t * .05);
        c.strokeStyle = 'rgba(0,0,0,.25)';
        c.lineWidth = 1;
        for (let r = 6; r < h * .14; r += 6) {
            c.beginPath();
            c.arc(0, 0, r, 0, TAU);
            c.stroke();
        }
        c.restore();
        // núi xa, núi gần
        const hills = (y, amp, col, sp) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 10; x += 10)
            c.lineTo(x, y + Math.sin(x * .02 + sp) * amp + Math.sin(x * .053 + sp * 2) * amp * .5); c.lineTo(w, h); c.fill(); };
        hills(h * .42, 18, pal[2], 1);
        hills(h * .58, 14, pal[3], 3);
        // sương
        c.save();
        c.globalAlpha = .12;
        c.fillStyle = '#fff';
        for (let i = 0; i < 3; i++) {
            const x = ((t * 8 + i * 160) % (w + 200)) - 100;
            c.beginPath();
            c.ellipse(x, h * (.5 + i * .08), 110, 12, 0, 0, TAU);
            c.fill();
        }
        c.restore();
        // đất
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.fillRect(0, h * .66, w, h * .34);
        // đom đóm
        c.save();
        for (let i = 0; i < 10; i++) {
            const x = (i * 97 + t * (6 + i)) % w, y = h * .3 + ((i * 53 + Math.sin(t + i) * 20) % (h * .5));
            c.globalAlpha = .3 + .3 * Math.sin(t * 2 + i);
            c.fillStyle = bgKind === 'boss' ? '#ff8a3a' : '#ffe9a0';
            c.beginPath();
            c.arc(x, y, 1.6, 0, TAU);
            c.fill();
        }
        c.restore();
    }
    // --- cảnh màn hình chính ---
    function drawMenu(t) {
        const cv = $('menuCv'), d = DPR(), w = cv.clientWidth, h = cv.clientHeight;
        if (!w)
            return;
        if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
            cv.width = Math.round(w * d);
            cv.height = Math.round(h * d);
        }
        const c = cv.getContext('2d');
        c.setTransform(d, 0, 0, d, 0, 0);
        c.fillStyle = L(c, 0, 0, 0, h, '#3a0e0a', '#120604');
        c.fillRect(0, 0, w, h);
        // mặt trống đồng khổng lồ phía sau
        const R0 = Math.min(w, h) * .62;
        c.save();
        c.translate(w / 2, h * .47);
        c.rotate(t * .04);
        const g = c.createRadialGradient(0, 0, R0 * .1, 0, 0, R0);
        g.addColorStop(0, 'rgba(242,193,78,.55)');
        g.addColorStop(.7, 'rgba(160,90,30,.25)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, R0, 0, TAU);
        c.fill();
        c.strokeStyle = 'rgba(242,193,78,.35)';
        for (let k = 0; k < 7; k++) {
            const r = R0 * (.16 + k * .12);
            c.lineWidth = 1.2;
            c.beginPath();
            c.arc(0, 0, r, 0, TAU);
            c.stroke();
            if (k % 2) {
                for (let i = 0; i < 36; i++) {
                    const a = i * TAU / 36;
                    c.beginPath();
                    c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                    c.lineTo(Math.cos(a + .06) * (r + R0 * .05), Math.sin(a + .06) * (r + R0 * .05));
                    c.stroke();
                }
            }
        }
        // chim Lạc bay vòng
        for (let i = 0; i < 6; i++) {
            const a = i * TAU / 6 - t * .08, r = R0 * .62;
            c.save();
            c.translate(Math.cos(a) * r, Math.sin(a) * r);
            c.rotate(a + Math.PI / 2);
            c.fillStyle = 'rgba(242,193,78,.4)';
            c.beginPath();
            c.moveTo(-16, 0);
            c.quadraticCurveTo(0, -10, 18, -2);
            c.lineTo(26, -8);
            c.lineTo(18, 2);
            c.quadraticCurveTo(0, 6, -16, 0);
            c.fill();
            c.restore();
        }
        c.beginPath();
        for (let i = 0; i < 28; i++) {
            const a = i * TAU / 28, rr = i % 2 ? R0 * .05 : R0 * .14;
            c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        c.closePath();
        c.fillStyle = 'rgba(255,226,140,.6)';
        c.fill();
        c.restore();
        // núi mực
        const hills = (y, amp, col, sp, f) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 10; x += 8)
            c.lineTo(x, y + Math.sin(x * f + sp) * amp + Math.sin(x * f * 2.7 + sp) * amp * .35); c.lineTo(w, h); c.fill(); };
        hills(h * .6, 30, '#2a0a06', 1, .012);
        hills(h * .7, 22, '#1a0604', 4, .018);
        // bóng Thạch Sanh và chằn tinh đứng hai bên vách núi
        c.save();
        c.globalAlpha = .9;
        c.translate(w * .22, h * .69);
        c.scale(.55, .55);
        c.translate(-100, -186);
        c.filter = 'brightness(0)';
        ART.hero(c, t);
        c.restore();
        c.save();
        c.globalAlpha = .9;
        c.translate(w * .8, h * .71);
        c.scale(-.7, .7);
        c.translate(-100, -186);
        c.filter = 'brightness(0)';
        ART.ogre(c, t * .8);
        c.restore();
        hills(h * .78, 10, '#0e0403', 2, .03);
        // tro bụi bay lên
        for (let i = 0; i < 26; i++) {
            const x = (i * 71 + Math.sin(t * .5 + i) * 30) % w, y = h - ((t * (14 + i % 5 * 6) + i * 53) % (h * 1.1));
            c.globalAlpha = .25 + .35 * Math.sin(t + i);
            c.fillStyle = i % 3 ? '#ff9a4a' : '#ffe27a';
            c.beginPath();
            c.arc(x, y, 1.2 + (i % 3) * .6, 0, TAU);
            c.fill();
        }
        c.globalAlpha = 1;
    }
    function drawCamp(cv, t) {
        const d = DPR(), w = cv.clientWidth;
        if (!w)
            return;
        if (cv.width !== Math.round(w * d)) {
            cv.width = Math.round(w * d);
            cv.height = cv.width;
        }
        const c = cv.getContext('2d');
        c.setTransform(cv.width / 120, 0, 0, cv.width / 120, 0, 0);
        c.clearRect(0, 0, 120, 120);
        c.fillStyle = RG(c, 60, 70, 60, '#7a3a14', '#1a0806');
        c.fillRect(0, 0, 120, 120);
        ink(c, 3);
        P(c, [30, 92, 90, 82, 88, 90, 32, 100], '#6a4228');
        P(c, [32, 82, 90, 94, 86, 100, 30, 88], '#5a3420');
        c.save();
        c.translate(60, 78);
        for (let i = 0; i < 3; i++) {
            const s = .9 + .15 * Math.sin(t * 7 + i * 2);
            c.save();
            c.scale(s, s);
            c.shadowColor = '#ffb04a';
            c.shadowBlur = 16;
            Q(c, `M${-14 + i * 14} 6 C${-24 + i * 14} 4 ${-20 + i * 14} -14 ${-10 + i * 14} -20 C${-8 + i * 14} -10 ${-2 + i * 14} -10 ${i * 14 - 6} -36 C${i * 14 + 8 + Math.sin(t * 8) * 3} -20 ${i * 14 + 8} -6 ${-14 + i * 14} 6Z`, L(c, 0, -36, 0, 6, '#fff6a0', '#ff4a1a'));
            c.restore();
        }
        c.restore();
        for (let i = 0; i < 6; i++) {
            const p = (t * .6 + i / 6) % 1;
            c.globalAlpha = 1 - p;
            c.fillStyle = '#ffb04a';
            c.beginPath();
            c.arc(60 + Math.sin(i * 3 + t) * 12, 60 - p * 50, 1.6, 0, TAU);
            c.fill();
        }
        c.globalAlpha = 1;
    }
    // ================= HIỆU ỨNG (canvas phủ) =================
    const FX = [];
    let fxCv = null, fxC = null;
    function fxResize() { fxCv = $('fx'); const d = DPR(); fxCv.width = innerWidth * d; fxCv.height = innerHeight * d; fxC = fxCv.getContext('2d'); fxC.setTransform(d, 0, 0, d, 0, 0); }
    const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
    function fxBurst(x, y, col, n, sp, sz) { for (let i = 0; i < (n || 14); i++) {
        const a = rand(0, TAU), v = rand(.3, 1) * (sp || 260);
        FX.push({ k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 520, life: rand(.35, .7), t: 0, s: rand(2, sz || 5), col });
    } }
    function fxSlash(x, y, col, n) { for (let i = 0; i < (n || 1); i++)
        FX.push({ k: 'slash', x: x + rand(-14, 14), y: y + rand(-14, 14), a: rand(-.9, -.4) + i * .5, len: rand(70, 100), col, life: .32, t: -i * .07 }); }
    function fxRing(x, y, col, r) { FX.push({ k: 'ring', x, y, r: r || 60, col, life: .45, t: 0 }); }
    function fxText(x, y, txt, col, big) { FX.push({ k: 'txt', x: x + rand(-10, 10), y, txt, col, life: 1.05, t: 0, big }); }
    // biểu tượng nổi lên (thay cho chữ): tên biểu tượng trong IP, màu, số kèm theo (nếu có)
    const icoCache = {};
    function icoImg(n, col) { const k = n + col; if (!icoCache[k]) {
        const im = new Image();
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${IP[n] || ''}</svg>`);
        icoCache[k] = im;
    } return icoCache[k]; }
    function fxIcon(x, y, n, col, val) { FX.push({ k: 'ico', x: x + rand(-8, 8), y, n, col, val, life: 1.1, t: 0 }); }
    function fxRise(x, y, col, n) { for (let i = 0; i < (n || 10); i++)
        FX.push({ k: 'p', x: x + rand(-30, 30), y: y + rand(-10, 20), vx: rand(-10, 10), vy: rand(-90, -40), g: 0, life: rand(.6, 1), t: 0, s: rand(2, 4), col }); }
    function fxShieldOn(x, y, col) { FX.push({ k: 'hex', x, y, col, life: .55, t: 0 }); }
    // tia va chạm của đòn nặng
    function fxImpact(x, y, col, r) { if (FX.some(e => e.k === 'imp' && e.t < .05))
        return; FX.push({ k: 'imp', x, y, col, r, a: rand(0, TAU), life: .32, t: 0 }); }
    // hồn quái bay lên khi bị hạ: đốm sáng uốn lượn theo màu hành
    function fxSoul(x, y, col) { for (let i = 0; i < 9; i++)
        FX.push({ k: 'soul', x: x + rand(-22, 22), y: y + rand(-10, 18), ph: rand(0, TAU), vy: rand(-70, -40), life: rand(.9, 1.4), t: -i * .04, s: rand(3, 5.5), col }); }
    // chuỗi tương sinh: vòng sáng lan theo số tầng, từ ×3 có ngôi sao ngũ hành xoay
    function fxChain(p, el, n) {
        for (let i = 0; i < Math.min(4, n); i++)
            FX.push({ k: 'ring', x: p.x, y: p.y, r: 50 + i * 22, col: EC[el], life: .5, t: -i * .08 });
        if (n >= 3) {
            FX.push({ k: 'star', x: p.x, y: p.y, r: 46 + 8 * Math.min(4, n), life: .9, t: 0 });
            FX.push({ k: 'flash', col: EC[el], a: .12, life: .3, t: 0 });
        }
    }
    // trì hoãn n hiệu ứng vừa tạo d giây (để rơi xuống rồi mới nổ)
    const fxDelay = (n, d) => { for (let i = Math.max(0, FX.length - n); i < FX.length; i++)
        FX[i].t = -d; };
    function fxLightning(x, y) {
        const pts = [[x + rand(-40, 40), -10]], N = 9;
        for (let i = 1; i < N; i++) {
            const f = i / N;
            pts.push([x + (pts[0][0] - x) * (1 - f) + rand(-26, 26) * (1 - f * .6), -10 + (y + 10) * f]);
        }
        pts.push([x, y]);
        const br = [];
        for (let b = 0; b < 2; b++) {
            const i = 2 + Math.floor(rand(0, 5)), o = pts[i], sg = b ? 1 : -1, bp = [o];
            for (let j = 1; j <= 3; j++)
                bp.push([o[0] + sg * j * rand(14, 26), o[1] + j * rand(18, 30)]);
            br.push(bp);
        }
        FX.push({ k: 'lit', pts, br, life: .55, t: 0 });
        FX.push({ k: 'flash', col: '#fffbd0', a: .5, life: .22, t: 0 });
        fxBurst(x, y, '#fff6a0', 18, 340, 5);
        fxRing(x, y, '#ffe27a', 80);
        flashCls($('field'), 'shake');
        return 110;
    }
    function fxRocks(x, y) {
        for (let i = 0; i < 6; i++)
            FX.push({ k: 'rock', x: x + rand(-46, 46), y0: y - rand(260, 420), y1: y + rand(-14, 22), r: rand(0, 6), sp: rand(-5, 5), s: rand(9, 17), col: pick(['#a8845a', '#8a6a44', '#c2a070']), life: .32, t: -i * .03 });
        fxBurst(x, y + 14, '#c9a56a', 18, 240, 6);
        fxDelay(18, .3);
        fxRing(x, y + 14, '#d8b878', 70);
        fxDelay(1, .3);
        setTimeout(() => flashCls($('field'), 'shake'), 280);
        return 300;
    }
    function fxFireball(x0, y0, x1, y1) {
        FX.push({ k: 'orb', x0, y0, x1, y1, col: '#ff7a2a', life: .34, t: 0 });
        fxFlames(x1, y1);
        fxDelay(12, .3);
        fxBurst(x1, y1, '#ffb04a', 22, 300, 6);
        fxDelay(22, .3);
        fxRing(x1, y1, '#ff9a3a', 90);
        fxDelay(1, .3);
        return 300;
    }
    // màu vết đánh theo hành (Thổ = nâu...)
    const FXC = { kim: '#f4e2a0', moc: '#6fd66f', thuy: '#7cc4ff', hoa: '#ff8a4a', tho: '#b3794a', vo: '#d8d0ee' };
    // vết chém (vũ khí sắc): các đường chém màu theo hành + tia lửa cùng màu
    function fxEdge(x, y, el) { const col = FXC[el] || '#fff'; fxSlash(x, y, col, 3); fxBurst(x, y, col, 12, 320, 3); if (el === 'hoa')
        fxFlames(x, y); if (el === 'thuy')
        fxBurst(x, y, '#e8f8ff', 6, 220, 3); if (el === 'moc')
        fxBurst(x, y, '#2f8a3e', 6, 200, 3); return 110; }
    // vết đập (vũ khí nặng): vết toả tia + sóng chấn động màu theo hành, rung màn
    function fxBlunt(x, y, el) { const col = FXC[el] || '#fff'; FX.push({ k: 'imp', x, y, a: rand(0, 1), r: 92, col, life: .5, t: 0 }); fxRing(x, y, col, 74); fxBurst(x, y, col, 14, 300, 5); if (el === 'hoa')
        fxFlames(x, y); flashCls($('field'), 'shake'); return 100; }
    function fxLeaves(x, y) { for (let i = 0; i < 12; i++) {
        const a = rand(0, TAU), v = rand(80, 240);
        FX.push({ k: 'leaf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, r: rand(0, 6), sp: rand(-6, 6), s: rand(7, 12), col: pick(['#5fcf6b', '#3fae5f', '#8ae07a', '#2f8a3e']), life: rand(.7, 1), t: 0 });
    } fxSlash(x, y, '#8ae07a', 2); return 90; }
    function fxSplash(x, y) { fxBurst(x, y, '#7cc4ff', 20, 300, 5); fxBurst(x, y, '#e8f8ff', 10, 220, 3); fxRing(x, y, '#5aa9ff', 80); fxRing(x, y, '#bfe4ff', 50); return 90; }
    function fxMetal(x, y) { fxSlash(x, y, '#fff4c0', 3); fxBurst(x, y, '#fff8d0', 12, 360, 3); return 100; }
    function fxMagic(x, y) { fxBurst(x, y, '#e8e0ff', 14, 280, 4); fxBurst(x, y, '#ffe27a', 8, 200, 3); fxRing(x, y, '#c9b8ff', 70); return 90; }
    // hiệu ứng ra đòn theo hành của thẻ (sấm sét giáng từ trời, đá rơi, cầu lửa, lá bay, nước bắn, lưỡi chém...); trả về thời gian chờ (ms) trước khi nhận sát thương
    const isThunder = c => /sấm|sét|lôi|thunder/i.test((c.n || '') + ' ' + (c.g || ''));
    // phân loại theo bản chất thẻ (tên + hình), không chỉ theo hành: vũ khí sắc, vũ khí nặng, đá núi, tia chớp...
    const RE_BLUNT = /hammer|mace|ironrod|\bram\b|fist|gavel|pestle|sp_chuy|pickaxe|counter|stake|trashbin|búa|chùy|chày|roi sắt|cuốc|va chạm|đấm|quyền/i;
    const RE_EDGE = /sword|blade|spear|dagger|axe|stab|chop|rapier|sickle|claw|guillotine|cutlass|scratch|swipe|scythe|slash|ironfan|tusk|fang|paw|tiger|ribbon|dart|arrow|sp_ten|r_kiem|r_cung|duel|kiếm|đao|rìu|đâm|chém|dao|giáo|liềm|vuốt|nanh|nọc|tên|tiêu|gươm/i;
    const RE_ROCK = /mountain|quake|slide|boulder|avalanche|movemount|ruins|rollrock|darkrock|^rock$|sandstorm|pebble|volcano|núi|động đất|đá lở|đá tảng|đá lăn|tàn tích|dời non/i;
    function fxCast(c, q, h) {
        if (isThunder(c))
            return fxLightning(q.x, q.y);
        const key = (c.g || '') + ' ' + (c.n || '');
        if (RE_ROCK.test(key))
            return fxRocks(q.x, q.y);
        if (RE_BLUNT.test(key))
            return fxBlunt(q.x, q.y, c.el);
        if (RE_EDGE.test(key))
            return fxEdge(q.x, q.y, c.el);
        switch (c.el) {
            case 'tho': return fxRocks(q.x, q.y);
            case 'hoa': return fxFireball(h.x + 20, h.y - 20, q.x, q.y);
            case 'moc': return fxLeaves(q.x, q.y);
            case 'thuy': return fxSplash(q.x, q.y);
            case 'kim': return fxMetal(q.x, q.y);
            default: return fxMagic(q.x, q.y);
        }
    }
    function fxBolt(x0, y0, x1, y1, col) { FX.push({ k: 'bolt', x0, y0, x1, y1, col, life: .28, t: 0 }); }
    function fxFlames(x, y) { for (let i = 0; i < 12; i++)
        FX.push({ k: 'p', x: x + rand(-26, 26), y: y + rand(0, 26), vx: rand(-14, 14), vy: rand(-120, -60), g: 0, life: rand(.4, .7), t: 0, s: rand(3, 6), col: pick(['#ffb04a', '#ff6a2a', '#ffe27a']) }); }
    function fxStep(dt) {
        if (!fxC)
            return;
        const c = fxC;
        c.clearRect(0, 0, innerWidth, innerHeight);
        for (let i = FX.length - 1; i >= 0; i--) {
            const e = FX[i];
            e.t += dt;
            if (e.t < 0)
                continue;
            const k = e.t / e.life;
            if (k >= 1) {
                FX.splice(i, 1);
                continue;
            }
            c.save();
            if (e.k === 'p') {
                e.vy += (e.g || 0) * dt;
                e.x += e.vx * dt;
                e.y += e.vy * dt;
                c.globalAlpha = 1 - k;
                c.fillStyle = e.col;
                c.shadowColor = e.col;
                c.shadowBlur = 8;
                c.beginPath();
                c.arc(e.x, e.y, e.s * (1 - k * .5), 0, TAU);
                c.fill();
            }
            else if (e.k === 'slash') {
                c.translate(e.x, e.y);
                c.rotate(e.a);
                const p = Math.min(1, k * 2.2);
                c.globalAlpha = 1 - Math.max(0, k * 1.6 - .6);
                c.lineCap = 'round';
                c.strokeStyle = e.col;
                c.shadowColor = e.col;
                c.shadowBlur = 16;
                c.lineWidth = 9 * (1 - k);
                c.beginPath();
                c.moveTo(-e.len / 2, 0);
                c.lineTo(-e.len / 2 + e.len * p, 0);
                c.stroke();
                c.strokeStyle = '#fff';
                c.lineWidth = 3 * (1 - k);
                c.stroke();
            }
            else if (e.k === 'ring') {
                c.globalAlpha = 1 - k;
                c.strokeStyle = e.col;
                c.shadowColor = e.col;
                c.shadowBlur = 14;
                c.lineWidth = 6 * (1 - k) + 1;
                c.beginPath();
                c.arc(e.x, e.y, e.r * (.2 + k), 0, TAU);
                c.stroke();
            }
            else if (e.k === 'hex') {
                c.translate(e.x, e.y);
                c.globalAlpha = (1 - k) * .9;
                c.strokeStyle = e.col;
                c.shadowColor = e.col;
                c.shadowBlur = 18;
                c.lineWidth = 4;
                const r = 34 + k * 14;
                c.beginPath();
                for (let j = 0; j < 6; j++) {
                    const a = j * TAU / 6 + Math.PI / 6;
                    c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.1);
                }
                c.closePath();
                c.stroke();
                c.globalAlpha *= .25;
                c.fillStyle = e.col;
                c.fill();
            }
            else if (e.k === 'bolt') {
                c.globalAlpha = 1 - k;
                c.strokeStyle = e.col;
                c.shadowColor = e.col;
                c.shadowBlur = 18;
                c.lineWidth = 5 * (1 - k) + 1;
                c.lineCap = 'round';
                const p = Math.min(1, k * 3);
                c.beginPath();
                c.moveTo(e.x0, e.y0);
                c.lineTo(e.x0 + (e.x1 - e.x0) * p, e.y0 + (e.y1 - e.y0) * p);
                c.stroke();
            }
            else if (e.k === 'lit') {
                const fl = k < .35 ? 1 : Math.max(0, 1 - (k - .35) / .65);
                c.globalAlpha = fl * (.75 + .25 * Math.sin(e.t * 90));
                c.lineCap = 'round';
                c.lineJoin = 'round';
                const line = pts => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };
                c.shadowColor = '#ffe27a';
                c.shadowBlur = 26;
                c.strokeStyle = '#ffd84a';
                c.lineWidth = 13;
                line(e.pts);
                e.br.forEach(b => { c.lineWidth = 6; line(b); });
                c.shadowBlur = 8;
                c.strokeStyle = '#fffef0';
                c.lineWidth = 5;
                line(e.pts);
                e.br.forEach(b => { c.lineWidth = 2.2; line(b); });
            }
            else if (e.k === 'imp') {
                c.translate(e.x, e.y);
                c.globalAlpha = 1 - k;
                const L = e.r * (.35 + .8 * Math.min(1, k * 2.2));
                c.lineCap = 'round';
                c.shadowColor = e.col;
                c.shadowBlur = 14;
                c.strokeStyle = e.col;
                for (let j = 0; j < 9; j++) {
                    const a = j * TAU / 9 + e.a, l0 = L * .25, l1 = L * (j % 2 ? .75 : 1);
                    c.lineWidth = (j % 2 ? 4 : 7) * (1 - k);
                    c.beginPath();
                    c.moveTo(Math.cos(a) * l0, Math.sin(a) * l0);
                    c.lineTo(Math.cos(a) * l1, Math.sin(a) * l1);
                    c.stroke();
                }
                c.fillStyle = e.col;
                c.globalAlpha = (1 - k) * .45;
                c.beginPath();
                c.arc(0, 0, L * .3, 0, TAU);
                c.fill();
            }
            else if (e.k === 'soul') {
                e.y += e.vy * dt;
                const x = e.x + Math.sin(e.ph + e.t * 7) * 9;
                c.globalAlpha = (k < .2 ? k / .2 : 1 - (k - .2) / .8) * .9;
                c.fillStyle = e.col;
                c.shadowColor = e.col;
                c.shadowBlur = 14;
                c.beginPath();
                c.arc(x, e.y, e.s * (1 - k * .5), 0, TAU);
                c.fill();
                c.fillStyle = '#fff';
                c.globalAlpha *= .8;
                c.beginPath();
                c.arc(x, e.y, e.s * .4, 0, TAU);
                c.fill();
            }
            else if (e.k === 'star') {
                c.translate(e.x, e.y);
                c.rotate(k * 1.6);
                const sc = .6 + .5 * Math.min(1, k * 3);
                c.scale(sc, sc);
                c.globalAlpha = k < .6 ? 1 : (1 - k) / .4;
                c.lineWidth = 4;
                c.lineCap = 'round';
                c.shadowBlur = 16;
                const ord = ['moc', 'hoa', 'tho', 'kim', 'thuy'], pt = j => { const a = -Math.PI / 2 + j * TAU / 5; return [Math.cos(a) * e.r, Math.sin(a) * e.r]; };
                for (let j = 0; j < 5; j++) {
                    const a = pt(j), b = pt(j + 2), col = EC[ord[j]];
                    c.strokeStyle = col;
                    c.shadowColor = col;
                    c.beginPath();
                    c.moveTo(a[0], a[1]);
                    c.lineTo(b[0], b[1]);
                    c.stroke();
                    c.fillStyle = col;
                    c.beginPath();
                    c.arc(a[0], a[1], 6, 0, TAU);
                    c.fill();
                }
            }
            else if (e.k === 'flash') {
                c.globalAlpha = (1 - k) * (e.a || .4);
                c.fillStyle = e.col;
                c.fillRect(0, 0, innerWidth, innerHeight);
            }
            else if (e.k === 'rock') {
                const kk = Math.min(1, k / .7), y = e.y0 + (e.y1 - e.y0) * kk * kk;
                c.globalAlpha = k > .7 ? 0 : 1;
                c.translate(e.x, y);
                c.rotate(e.r + k * e.sp);
                c.fillStyle = e.col;
                c.strokeStyle = '#2a1608';
                c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(-e.s, -e.s * .4);
                c.lineTo(-e.s * .3, -e.s);
                c.lineTo(e.s, -e.s * .5);
                c.lineTo(e.s * .8, e.s * .7);
                c.lineTo(-e.s * .5, e.s);
                c.closePath();
                c.fill();
                c.stroke();
            }
            else if (e.k === 'orb') {
                const kk = Math.min(1, k / .85), x = e.x0 + (e.x1 - e.x0) * kk, y = e.y0 + (e.y1 - e.y0) * kk - Math.sin(kk * Math.PI) * 30;
                c.globalAlpha = k > .85 ? 0 : 1;
                c.shadowColor = e.col;
                c.shadowBlur = 22;
                for (let j = 5; j >= 0; j--) {
                    const kj = Math.max(0, kk - j * .05), xj = e.x0 + (e.x1 - e.x0) * kj, yj = e.y0 + (e.y1 - e.y0) * kj - Math.sin(kj * Math.PI) * 30;
                    c.globalAlpha = (k > .85 ? 0 : .5) * (1 - j / 6);
                    c.fillStyle = e.col;
                    c.beginPath();
                    c.arc(xj, yj, 14 - j * 1.5, 0, TAU);
                    c.fill();
                }
                c.globalAlpha = k > .85 ? 0 : 1;
                c.fillStyle = '#fff2b0';
                c.beginPath();
                c.arc(x, y, 9, 0, TAU);
                c.fill();
            }
            else if (e.k === 'leaf') {
                e.x += e.vx * dt;
                e.y += e.vy * dt;
                e.vy += 140 * dt;
                e.vx *= .985;
                c.globalAlpha = k > .6 ? (1 - k) / .4 : 1;
                c.translate(e.x, e.y);
                c.rotate(e.r + k * e.sp);
                c.fillStyle = e.col;
                c.strokeStyle = '#143a14';
                c.lineWidth = 1.6;
                c.beginPath();
                c.ellipse(0, 0, e.s, e.s * .45, 0, 0, TAU);
                c.fill();
                c.stroke();
                c.beginPath();
                c.moveTo(-e.s, 0);
                c.lineTo(e.s, 0);
                c.stroke();
            }
            else if (e.k === 'ico') {
                const y = e.y - 38 * Math.min(1, k * 1.6) - k * 18, s = k < .15 ? .6 + k / .15 * .5 : 1.1;
                c.globalAlpha = k > .7 ? (1 - k) / .3 : 1;
                c.translate(e.x, y);
                c.scale(s, s);
                const im = icoImg(e.n, e.col), w = e.val ? 36 : 44;
                c.shadowColor = '#000';
                c.shadowBlur = 6;
                const ox = e.val ? -14 : 0;
                if (im.complete && im.naturalWidth)
                    c.drawImage(im, ox - w / 2, -w / 2, w, w);
                if (e.val) {
                    c.font = '900 24px "Noto Serif",serif';
                    c.textAlign = 'left';
                    c.textBaseline = 'middle';
                    c.lineWidth = 5;
                    c.strokeStyle = '#1a0805';
                    c.strokeText(e.val, ox + w / 2 + 2, 1);
                    c.fillStyle = e.col;
                    c.fillText(e.val, ox + w / 2 + 2, 1);
                }
            }
            else if (e.k === 'txt') {
                const y = e.y - 40 * Math.min(1, k * 1.6) - k * 20, s = k < .15 ? .6 + k / .15 * .6 : 1.2 - Math.min(.2, (k - .15));
                c.globalAlpha = k > .7 ? (1 - k) / .3 : 1;
                c.translate(e.x, y);
                c.scale(s, s);
                c.font = `900 ${e.big ? 30 : 22}px "Noto Serif",serif`;
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.lineWidth = 5;
                c.strokeStyle = '#1a0805';
                c.strokeText(e.txt, 0, 0);
                c.fillStyle = e.col;
                c.fillText(e.txt, 0, 0);
            }
            c.restore();
        }
    }
    // ================= ÂM THANH =================
    // Tiếng tổng hợp bằng Web Audio, đi chung một bus có nén (nhiều đòn cùng lúc không bị vỡ tiếng) và một chút vang.
    // Mỗi hành có tiếng va chạm riêng; tiếng nhạc dùng thang ngũ cung, nhấn nhá trượt nốt như đàn bầu.
    let ac = null, bus = null, rvb = null, nbuf = null;
    function audio() {
        if (!ac) {
            try {
                const a = new (window.AudioContext || window.webkitAudioContext)();
                const comp = a.createDynamicsCompressor();
                comp.threshold.value = -16;
                comp.knee.value = 12;
                comp.ratio.value = 4;
                comp.attack.value = .004;
                comp.release.value = .18;
                const b = a.createGain();
                b.gain.value = .9;
                b.connect(comp);
                comp.connect(a.destination);
                try { // vang ngắn: xung nhiễu tắt dần
                    const len = Math.floor(a.sampleRate * 1.1), ir = a.createBuffer(2, len, a.sampleRate);
                    for (let ch = 0; ch < 2; ch++) {
                        const d = ir.getChannelData(ch);
                        for (let i = 0; i < len; i++)
                            d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
                    }
                    const cv = a.createConvolver();
                    cv.buffer = ir;
                    rvb = a.createGain();
                    rvb.gain.value = .22;
                    rvb.connect(cv);
                    cv.connect(comp);
                }
                catch (e) {
                    rvb = null;
                }
                ac = a;
                bus = b;
            }
            catch (e) { }
        }
        if (ac && ac.state === 'suspended')
            ac.resume();
        return ac;
    }
    // nối vào bus, kèm phần gửi sang vang (0..1)
    function sink(a, node, wet) { node.connect(bus); if (wet && rvb) {
        const s = a.createGain();
        s.gain.value = wet;
        node.connect(s);
        s.connect(rvb);
    } }
    // o: at (trễ, giây), vol, type, atk, slide (tỉ lệ tần số cuối), bend (trượt vào nốt), vib (độ rung), lp (lọc trầm), wet (vang)
    function tone(f, d, o) {
        if (!store.snd)
            return;
        const a = audio();
        if (!a || !bus)
            return;
        o = o || {};
        try {
            const t = a.currentTime + (o.at || 0), osc = a.createOscillator(), g = a.createGain(), v = Math.max(.0002, o.vol == null ? .08 : o.vol);
            osc.type = o.type || 'sine';
            if (o.bend) {
                osc.frequency.setValueAtTime(f * o.bend, t);
                osc.frequency.exponentialRampToValueAtTime(f, t + Math.min(d * .5, .12));
            }
            else
                osc.frequency.setValueAtTime(f, t);
            if (o.slide)
                osc.frequency.exponentialRampToValueAtTime(Math.max(30, f * o.slide), t + d);
            if (o.vib) {
                const l = a.createOscillator(), lg = a.createGain();
                l.frequency.value = 5.5;
                lg.gain.value = f * o.vib;
                l.connect(lg);
                lg.connect(osc.frequency);
                l.start(t);
                l.stop(t + d + .05);
            }
            g.gain.setValueAtTime(.0001, t);
            g.gain.exponentialRampToValueAtTime(v, t + (o.atk || .004));
            g.gain.exponentialRampToValueAtTime(.0001, t + d);
            let n = osc;
            if (o.lp) {
                const fl = a.createBiquadFilter();
                fl.type = 'lowpass';
                fl.frequency.value = o.lp;
                osc.connect(fl);
                n = fl;
            }
            n.connect(g);
            sink(a, g, o.wet);
            osc.start(t);
            osc.stop(t + d + .05);
        }
        catch (e) { }
    }
    // tiếng nhiễu lọc: o gồm at, vol, f, f2 (lọc trượt tới), type (bandpass/lowpass/highpass), q, atk, wet
    function nz(d, o) {
        if (!store.snd)
            return;
        const a = audio();
        if (!a || !bus)
            return;
        o = o || {};
        try {
            if (!nbuf) {
                const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
                for (let i = 0; i < n; i++)
                    ch[i] = Math.random() * 2 - 1;
                nbuf = b;
            }
            const t = a.currentTime + (o.at || 0), s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), v = Math.max(.0002, o.vol == null ? .2 : o.vol), dd = Math.min(d, 1.9);
            s.buffer = nbuf;
            fl.type = o.type || 'bandpass';
            fl.Q.value = o.q || 1;
            fl.frequency.setValueAtTime(o.f || 1200, t);
            if (o.f2)
                fl.frequency.exponentialRampToValueAtTime(o.f2, t + dd);
            g.gain.setValueAtTime(.0001, t);
            g.gain.exponentialRampToValueAtTime(v, t + (o.atk || .003));
            g.gain.exponentialRampToValueAtTime(.0001, t + dd);
            s.connect(fl);
            fl.connect(g);
            sink(a, g, o.wet);
            s.start(t, Math.random() * (2 - dd - .05), dd + .05);
        }
        catch (e) { }
    }
    function beep(f, d, type, vol, slide) { tone(f, d, { type, vol, slide }); }
    function noise(d, vol, f) { nz(d, { vol, f }); }
    // rung nhẹ trên điện thoại, đi theo nút âm thanh
    function buzz(ms) { if (!store.snd)
        return; try {
        if (navigator.vibrate)
            navigator.vibrate(ms);
    }
    catch (e) { } }
    // tiếng cùng loại dồn dập (đánh cả nhóm, nhiều đòn) thì nhỏ bớt thay vì chồng lên nhau
    const sndAt = {};
    function damp(k, gap) { if (!ac)
        return 1; const t = ac.currentTime, last = sndAt[k] == null ? -9 : sndAt[k]; sndAt[k] = t; return t - last < gap ? .45 : 1; }
    // ngũ cung: Hò Xự Xang Xê Cống, gốc Sol
    const PENTA = [0, 2, 5, 7, 9];
    const note = i => 392 * Math.pow(2, (PENTA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
    function pluck(f, at, vol, d) { d = d || .9; vol = vol || .07; tone(f, d, { at, vol, bend: .94, vib: .012, wet: .35, atk: .006 }); tone(f * 2, d * .45, { at, vol: vol * .3, type: 'triangle', wet: .2 }); }
    function gong(f, at, vol) { vol = vol || .12; [[1, 1], [1.48, .5], [2.02, .35], [2.74, .22], [3.76, .12]].forEach(([m, k]) => tone(f * m, 2.4 / Math.sqrt(m), { at, vol: vol * k, wet: .6, atk: .01, vib: .003 })); nz(.25, { at, vol: vol * .6, f: 300, type: 'lowpass' }); }
    function drum(at, vol) { tone(110, .35, { at, vol, slide: .5 }); nz(.12, { at, vol: vol * .6, f: 180, type: 'lowpass' }); }
    function mo(at, vol) { tone(820, .09, { at, vol, type: 'triangle' }); tone(1640, .05, { at, vol: vol * .3 }); nz(.04, { at, vol: vol * .5, f: 2500, q: 3 }); }
    // tiếng trúng đòn theo hành của lá bài
    const HIT = {
        kim: v => { [[620, 1], [1310, .55], [2150, .35], [3120, .2]].forEach(([f, k]) => tone(f * rand(.97, 1.03), .45, { vol: .06 * v * k, wet: .4 })); nz(.05, { vol: .25 * v, f: 5000, type: 'highpass' }); },
        moc: v => { tone(rand(240, 290), .16, { type: 'triangle', vol: .12 * v, slide: .6 }); nz(.08, { vol: .3 * v, f: 1700, q: 2 }); nz(.22, { vol: .1 * v, f: 6000, type: 'highpass', at: .03 }); },
        thuy: v => { nz(.32, { vol: .3 * v, f: 500, f2: 2600, q: .8 }); tone(rand(380, 460), .12, { vol: .06 * v, slide: 2.2, at: .04 }); tone(rand(520, 640), .1, { vol: .05 * v, slide: 2, at: .11 }); },
        hoa: v => { nz(.38, { vol: .26 * v, f: 900, f2: 300, type: 'lowpass', atk: .02 }); for (let i = 0; i < 4; i++)
            nz(.02, { vol: .16 * v, f: rand(2500, 5000), q: 4, at: rand(.02, .3) }); tone(90, .25, { vol: .1 * v, slide: .6 }); },
        tho: v => { tone(95, .32, { vol: .22 * v, slide: .45 }); nz(.28, { vol: .32 * v, f: 380, type: 'lowpass' }); nz(.12, { vol: .12 * v, f: 1200, at: .05 }); },
        vo: v => { tone(150, .18, { vol: .14 * v, slide: .5 }); nz(.12, { vol: .28 * v, f: 1400 }); },
    };
    const SFX = {
        slash: () => nz(.16, { vol: .16 * damp('sl', .05), f: 900, f2: 3800, q: 1.4 }),
        hit: (el, n, crit) => { const v = damp('hit', .04) * clamp(.7 + (+n || 0) / 30, .55, 1.25); (HIT[el] || HIT.vo)(v); if (crit)
            SFX.crit(); },
        crit: () => { tone(70, .35, { vol: .25 * damp('cr', .06), slide: .5 }); nz(.1, { vol: .3, f: 3000, q: .7 }); tone(1760, .3, { vol: .05, type: 'triangle', wet: .5, at: .03 }); buzz(30); },
        blk: () => { const v = damp('blk', .05); tone(880, .22, { type: 'triangle', vol: .06 * v, wet: .4 }); tone(1320, .15, { vol: .03 * v, wet: .3 }); nz(.05, { vol: .12 * v, f: 3500, q: 2 }); },
        shatter: () => { nz(.5, { vol: .3, f: 4000, f2: 1200, type: 'highpass' }); [1900, 1500, 1150, 900].forEach((f, i) => tone(f, .18, { vol: .05, type: 'triangle', at: i * .05, wet: .4 })); tone(110, .3, { vol: .15, slide: .5 }); },
        card: () => { nz(.07, { vol: .12, f: 4200, type: 'highpass' }); tone(660, .05, { vol: .025 }); },
        draw: () => nz(.09, { vol: .1 * damp('dr', .06), f: 2600, f2: 5200, q: 1.2 }),
        hurt: (n) => { n = +n || 0; const v = clamp(.75 + n / 25, .7, 1.3); tone(140, .28, { type: 'sawtooth', vol: .06 * v, slide: .45, lp: 900 }); tone(65, .3, { vol: .22 * v, slide: .6 }); nz(.2, { vol: .3 * v, f: 500 }); buzz(18 + Math.min(30, n * 2)); },
        whiff: () => nz(.22, { vol: .12, f: 700, f2: 2800, q: 2 }),
        heal: () => { if (damp('he', .12) < 1)
            return; const b = rint(3); [0, 1, 2].forEach(i => pluck(note(b + i * 2 + 5), i * .07, .045, .7)); nz(.4, { vol: .04, f: 7000, type: 'highpass', at: .05, wet: .5 }); },
        sinh: n => { const k = clamp(Math.round(+n || 1), 1, 8); pluck(note(4 + k), 0, .075); tone(note(4 + k) * 2, .4, { type: 'triangle', vol: .025, at: .05, wet: .5 }); },
        khac: () => { tone(1568, .22, { type: 'triangle', vol: .06 * damp('kh', .05), wet: .4 }); tone(2349, .18, { vol: .03, at: .02, wet: .4 }); tone(120, .16, { vol: .14, slide: .6 }); },
        buy: () => { tone(1568, .08, { type: 'square', vol: .025, lp: 4000 }); tone(2093, .22, { type: 'square', vol: .025, lp: 4000, at: .07, wet: .3 }); },
        coin: () => { [1568, 2093, 1760, 2349].forEach((f, i) => tone(f, .12, { type: 'square', vol: .02, lp: 5000, at: i * .06 })); },
        fire: () => { nz(.5, { vol: .22 * damp('fi', .06), f: 300, f2: 1400, type: 'lowpass', atk: .05 }); for (let i = 0; i < 4; i++)
            nz(.02, { vol: .12, f: rand(2500, 5000), q: 4, at: rand(.05, .4) }); },
        freeze: () => { const v = damp('fz', .05); [2637, 2093, 1760, 1319].forEach((f, i) => tone(f, .35, { type: 'triangle', vol: .03 * v, at: i * .045, wet: .6 })); nz(.4, { vol: .08 * v, f: 6000, type: 'highpass' }); },
        zap: () => { nz(.35, { vol: .3, f: 2400, q: .5 }); tone(60, .5, { type: 'sawtooth', vol: .08, slide: .5, lp: 600 }); for (let i = 0; i < 6; i++)
            nz(.015, { vol: .2, f: rand(3000, 7000), q: 5, at: rand(0, .25) }); },
        // gảy đàn ngũ cung (Đàn Long Cung đầu trận), tiếng chân chạy xa dần (kẻ địch bỏ chạy)
        dan: () => { [0, 2, 4, 5, 7].forEach((i, j) => pluck(note(i + 3), j * .09, .05, 1.1)); },
        flee: () => { for (let i = 0; i < 5; i++)
            nz(.05, { vol: .14 * (1 - i * .16), f: 700 - i * 60, q: 2, at: i * .11 }); tone(520, .35, { type: 'triangle', vol: .04, slide: 1.6, at: .05 }); },
        die: () => { const v = damp('die', .08); tone(300, .5, { type: 'triangle', vol: .07 * v, slide: .3, wet: .4 }); nz(.45, { vol: .2 * v, f: 1200, f2: 200, type: 'lowpass' }); },
        boom: () => { tone(55, .7, { vol: .35, slide: .5 }); nz(.8, { vol: .4, f: 900, f2: 120, type: 'lowpass' }); nz(.15, { vol: .25, f: 3000 }); buzz(40); },
        revive: () => { [0, 2, 4, 7].forEach((k, i) => tone(note(k + 3), .5, { type: 'triangle', vol: .04, at: i * .08, wet: .6 })); },
        roar: () => { tone(90, .7, { type: 'sawtooth', vol: .09, slide: .7, lp: 700, vib: .03 }); nz(.6, { vol: .18, f: 400, type: 'lowpass' }); },
        power: () => { tone(160, .45, { type: 'sawtooth', vol: .05 * damp('pw', .1), slide: 2.2, lp: 1200 }); nz(.3, { vol: .08, f: 600, f2: 1800, at: .05 }); },
        curse: () => { tone(233, .6, { type: 'triangle', vol: .05, vib: .02, wet: .6 }); tone(247, .6, { type: 'triangle', vol: .05, vib: .02, wet: .6 }); nz(.5, { vol: .06, f: 300, type: 'lowpass' }); },
        summon: () => { tone(110, .9, { type: 'sawtooth', vol: .06, slide: 2, lp: 900, wet: .5 }); nz(.6, { vol: .1, f: 400, f2: 2000, atk: .2 }); },
        turn: () => { mo(0, .1); mo(.13, .075); },
        foeTurn: () => { drum(0, .16); drum(.16, .12); },
        elite: () => { drum(0, .2); drum(.14, .16); drum(.28, .22); },
        boss: () => { gong(98, 0, .14); drum(0, .22); },
        win: () => { [0, 2, 4, 5, 7].forEach((k, i) => pluck(note(k + 2), i * .1, .06, i === 4 ? 1.4 : .7)); gong(196, .5, .05); },
        lose: () => { [5, 3, 1, -1].forEach((k, i) => pluck(note(k), i * .22, .06, 1.2)); tone(98, 1.6, { vol: .08, at: .7, wet: .6 }); },
    };
    // ================= TRẠNG THÁI =================
    let R = null, C = null, mode = 'menu', busy = false, fid = 0, curNodes = null;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    function newRun() {
        clearRun();
        C = null;
        R = { deck: STARTER.map(k => inst(k)), hp: 80, max: 80, gold: 60, relics: [], stage: 0, rmCost: 40, at: { t: 'start', ks: startChoices(12) }, nodes: null };
        saveRun();
        startPick();
    }
    // Bài khởi đầu: đa số là lá thường, tối đa 2 lá hiếm, để mấy tầng đầu không quá dễ.
    const START_COMMON = POOL.filter(k => CARDS[k].r === 1), START_RARE = POOL.filter(k => CARDS[k].r >= 2);
    function startChoices(n) {
        const rare = shuffle(START_RARE.slice()).slice(0, 2);
        return shuffle(shuffle(START_COMMON.slice()).slice(0, n - rare.length).concat(rare));
    }
    // khởi đầu: chọn 2 trong 12 lá ngẫu nhiên
    function startPick() {
        mode = 'busy';
        R.at.ks = R.at.ks.slice();
        const taken = new Set();
        let got = 0;
        updateTop();
        $('rwH').textContent = 'BÀI KHỞI ĐẦU';
        $('rwTxt').innerHTML = 'Chọn <b>2 lá</b> bất kỳ để thêm vào bộ bài.';
        show('reward');
        $('bSkip').style.display = 'none';
        let rs = $('rsReset');
        if (!rs) {
            rs = document.createElement('button');
            rs.id = 'rsReset';
            rs.type = 'button';
            rs.className = 'sbtn alt';
            rs.textContent = '↻';
            rs.title = 'Làm mới lá chưa chọn';
            rs.setAttribute('aria-label', 'Làm mới lá chưa chọn');
            rs.style.cssText = 'position:absolute;top:8px;right:8px;width:34px;height:34px;min-height:0;padding:0;margin:0;border-radius:50%;font-size:17px;line-height:1;letter-spacing:0;display:flex;align-items:center;justify-content:center;box-shadow:none';
            const host = $('rwH').parentElement;
            if (getComputedStyle(host).position === 'static')
                host.style.position = 'relative';
            host.appendChild(rs);
        }
        rs.style.display = '';
        const lock = () => { rs.disabled = true; rs.style.opacity = '.35'; rs.style.cursor = 'default'; };
        if (R.at.rr)
            lock();
        else {
            rs.disabled = false;
            rs.style.opacity = '';
            rs.style.cursor = '';
        }
        const paint = () => {
            $('picks').innerHTML = `<div class="cardRow">${R.at.ks.map(k => cardHTML(inst(k), { big: 1 })).join('')}</div>`;
            [...$('picks').querySelectorAll('.card')].forEach((b, i) => {
                if (taken.has(i))
                    b.classList.add('off');
                b.onclick = () => {
                    if (b.classList.contains('off') || got >= 2)
                        return;
                    R.deck.push(inst(b.dataset.k));
                    SFX.buy();
                    b.classList.add('off');
                    taken.add(i);
                    got++;
                    updateTop();
                    $('rwTxt').innerHTML = got < 2 ? 'Chọn thêm <b>1 lá</b>.' : 'Đã chọn đủ 2 lá.';
                    if (got >= 2) {
                        rs.style.display = 'none';
                        setTimeout(() => { R.at = { t: 'startRelic', ks: relicChoices(6) }; saveRun(); openStartRelic(); }, 650);
                    }
                };
            });
        };
        rs.onclick = () => {
            if (got >= 2 || R.at.rr)
                return;
            R.at.rr = 1;
            lock();
            const used = new Set(R.at.ks);
            const fresh = shuffle(START_COMMON.filter(k => !used.has(k)));
            R.at.ks = R.at.ks.map((k, i) => taken.has(i) ? k : (fresh.shift() || k));
            saveRun();
            paint();
        };
        paint();
    }
    // sau 2 lá bài khởi đầu: chọn 1 trong 6 cổ vật ngẫu nhiên
    function openStartRelic() {
        mode = 'busy';
        const ks = R.at.ks.filter(k => !R.relics.includes(k));
        if (!ks.length) {
            R.at = null;
            return openMap();
        }
        $('rwH').textContent = 'CỔ VẬT KHỞI ĐẦU';
        $('rwTxt').innerHTML = 'Chọn <b>1 trong ' + ks.length + '</b> cổ vật, có tác dụng suốt hành trình.';
        $('picks').innerHTML = ks.map(k => relicHTML(k)).join('');
        show('reward');
        $('bSkip').style.display = 'none';
        paintRelics($('picks'));
        const rs = $('rsReset');
        if (rs)
            rs.style.display = 'none';
        [...$('picks').children].forEach(b => b.onclick = () => { addRelic(b.dataset.k); R.at = null; $('bSkip').style.display = ''; saveRun(); openMap(); });
    }
    // ---------- Lưu tiến độ ----------
    const RUNKEY = 'dauba_run_v1';
    const serCard = ci => ({ k: ci.k, up: ci.up, si: ci.src ? R.deck.indexOf(ci.src) : -1, tmp: ci.tmp ? 1 : 0, gb: ci.gb || 0 });
    const deCard = o => { const ci = inst(o.k, o.up, !!o.tmp); if (o.gb)
        ci.gb = o.gb; ci.src = o.si >= 0 ? R.deck[o.si] || null : null; return ci; };
    function saveRun() {
        if (!R || mode === 'over')
            return;
        const d = { R };
        if (C && !C.over && !busy) {
            const x = Object.assign({}, C);
            ['hand', 'draw', 'disc', 'exh', 'torn'].forEach(k => { x[k] = C[k].map(serCard); });
            d.C = x;
        }
        else if (C && !C.over && busy && saveRun.lastC)
            d.C = saveRun.lastC;
        if (d.C)
            saveRun.lastC = d.C;
        try {
            localStorage.setItem(RUNKEY, JSON.stringify(d));
        }
        catch (e) { }
    }
    function clearRun() { saveRun.lastC = null; try {
        localStorage.removeItem(RUNKEY);
    }
    catch (e) { } }
    function loadRun() { try {
        const d = JSON.parse(localStorage.getItem(RUNKEY) || 'null');
        return d && d.R && Array.isArray(d.R.deck) ? d : null;
    }
    catch (e) {
        return null;
    } }
    function resumeRun() {
        const d = loadRun();
        if (!d)
            return newRun();
        R = d.R;
        C = null;
        saveRun.lastC = null;
        const at = R.at;
        if (d.C && at && (at.t === 'fight' || at.t === 'elite' || at.t === 'boss')) {
            C = d.C;
            ['hand', 'draw', 'disc', 'exh', 'torn'].forEach(k => { C[k] = (C[k] || []).map(deCard); });
            fid = Math.max(fid, ...C.foes.map(f => f.id + 1));
            C.over = false;
            C.sel = -1;
            C.tearSel = null;
            bgKind = at.t === 'boss' ? 'boss' : (R.stage % CYC) < 4 ? 'a' : 'b';
            mode = 'battle';
            busy = false;
            show(null);
            lastFoeKey = '';
            lastHandKey = '';
            updateTop();
            render(true);
            return;
        }
        if (at && at.t === 'start')
            return startPick();
        if (at && at.t === 'startRelic')
            return openStartRelic();
        if (at && at.t === 'reward') {
            updateTop();
            return rewards(at.k);
        }
        if (at && at.t !== 'fight' && at.t !== 'elite' && at.t !== 'boss') {
            updateTop();
            return enterNode(at);
        }
        if (at) {
            updateTop();
            return startBattle(at);
        }
        openMap();
    }
    // ---------- Bản đồ ----------
    function makeNodes() {
        const s = R.stage, tier = tierOf(s), pos = s % CYC, pool = shuffle((tier === 0 && pos < 5 ? FIGHTS_A : FIGHTS_B).slice());
        const F = i => ({ t: 'fight', foes: pool[i] });
        switch (POS[pos]) {
            case 'fight': return [F(0), F(1)];
            case 'elite?': return [F(0), { t: 'elite', foes: pick(ELITES) }];
            // 20%: chợ phiên thành cửa hàng bí ẩn; kỳ ngộ thành Lò luyện bảo vật; lửa trại có thêm Đền thiêng
            case 'shop': return [{ t: Math.random() < RARE ? 'mshop' : 'shop' }, F(0)];
            case 'event': return [Math.random() < RARE ? { t: 'event', rare: 1 } : { t: 'event' }, F(0)];
            case 'rest': return Math.random() < RARE ? [{ t: 'rest' }, { t: 'shrine' }] : [{ t: 'rest' }];
            default: return [{ t: 'boss', foes: bossFor(tier) }];
        }
    }
    const foeTxt = ks => ks.map(k => FOES[k].n).join(', ');
    const NODE = {
        fight: n => ['fight', '#f2c14e', 'Trận đánh', foeTxt(n.foes) + '. Thưởng vàng và 1 lá bài.'],
        elite: n => ['elite', '#ff6a4d', 'Tinh anh', foeTxt(n.foes) + ', rất mạnh. Thưởng cổ vật.'],
        boss: n => ['boss', '#ffe27a', 'Trùm', foeTxt(n.foes) + '. Thưởng lớn.'],
        rest: () => ['tent', '#ffb04a', 'Lửa trại', 'Hồi 30% máu hoặc nâng cấp 1 lá bài.'],
        shop: () => ['bag', '#e8c870', 'Chợ phiên', 'Mua bài, cổ vật hoặc bỏ bài yếu.'],
        event: () => ['ask', '#c9a0ff', 'Kỳ ngộ', 'Một cuộc gặp gỡ bất ngờ trên đường.'],
        mshop: () => ['crystalball', '#c9a0ff', 'Cửa hàng bí ẩn', 'Bán cổ vật quý hiếm và bài Độc bản, có thể nâng cấp 1 cổ vật.'],
        shrine: () => ['mandala', '#ffe27a', 'Đền thiêng', 'Thần núi ban phước: nâng cấp cổ vật hoặc hồi đầy máu.'],
    };
    function trailHTML(num) { const b = tierOf(R.stage) * CYC; return Array.from({ length: CYC }, (_, i) => { const s = b + i; return `<i class="${s < R.stage ? 'd' : s === R.stage ? 'c' : ''}${i === CYC - 1 ? ' b' : ''}">${num ? (i === CYC - 1 ? '王' : s + 1) : ''}</i>`; }).join(''); }
    function openMap() {
        curNodes = R.nodes && R.nodes.s === R.stage ? R.nodes.list : makeNodes();
        R.nodes = { s: R.stage, list: curNodes };
        R.at = null;
        saveRun();
        $('mapTrail').innerHTML = trailHTML(true);
        const lb = curNodes.length === 1 ? (curNodes[0].t === 'boss' ? 'TRÙM' : 'NGHỈ CHÂN') : 'CHỌN ĐƯỜNG';
        $('mapT').textContent = 'TẦNG ' + (R.stage + 1) + ' · ' + lb + (tierOf(R.stage) ? ' · VÒNG ' + (tierOf(R.stage) + 1) : '');
        $('nodes').innerHTML = curNodes.map((n, i) => { const f = NODE[n.t](n); return `<button class="nodeBtn${n.t === 'elite' || n.t === 'boss' ? ' danger' : ''}" data-i="${i}"><canvas></canvas><span><div class="tt">${f[2]}</div><div class="ds">${f[3]}</div></span></button>`; }).join('');
        mode = 'busy';
        show('map');
        updateTop();
        [...$('nodes').children].forEach((b, i) => { const f = NODE[curNodes[i].t](curNodes[i]); iconCanvas(b.querySelector('canvas'), f[0], f[1]); b.onclick = () => enterNode(curNodes[i]); });
    }
    function enterNode(n) {
        R.at = n;
        saveRun();
        if (n.t === 'fight' || n.t === 'elite' || n.t === 'boss')
            return startBattle(n);
        if (n.t === 'rest') {
            mode = 'busy';
            show('rest');
            return;
        }
        if (n.t === 'shop')
            return openShop();
        if (n.t === 'event')
            return openEvent(n);
        if (n.t === 'mshop')
            return openMystery();
        if (n.t === 'shrine')
            return openShrine();
    }
    function stageDone() { R.stage++; openMap(); }
    // ---------- Trận đánh ----------
    const EXTRA = [{ armor: 1 }, { thorns: 2 }, { regen: 3 }, { enrage: 1 }, { shell: 4 }, { breaker: 1 }];
    function mkFoe(k) {
        const d = FOES[k], s = R ? R.stage : 0, tier = tierOf(s), hm = 1.04 + .025 * s + .21 * tier, am = 1.03 + .018 * s + .13 * tier, tr = Object.assign({}, d.tr || {});
        if (tier >= 2) {
            const x = pick(EXTRA), kk = Object.keys(x)[0];
            if (!tr[kk] && !(tr.bulwark && kk === 'shell'))
                tr[kk] = x[kk] + (tier >= 4 ? x[kk] : 0);
        }
        const hp = Math.round(d.hp * hm);
        const f = { id: fid++, k, hp, max: hp, am, blk: 0, str: 0, weak: 0, vuln: 0, burn: 0, crit: 0, blind: 0, mark: 0, markT: 0, i: 0, dead: false, frozen: false, evaded: false, tr, hit: 0 };
        if (tr.bulwark) {
            f.bw = Math.round(tr.bulwark * am);
            f.blk = f.bw;
            f.rest = 0;
        }
        return f;
    }
    const fv = (f, v) => Math.round(v * (f.am || 1));
    const moveOf = f => { const d = FOES[f.k], l = f.ph === 2 && d.mv2 ? d.mv2 : d.mv; return l[f.i % l.length]; };
    function startBattle(node) {
        bgKind = node.t === 'boss' ? 'boss' : (R.stage % CYC) < 4 ? 'a' : 'b';
        C = { node, foes: node.foes.map(mkFoe), blk: rv('thuy', 8, 14), str: rv('sung', 2, 3), weak: 0, vuln: 0, crit: 0, immune: rv('ogiay', 1, 2), thorns: rv('aogai', 3, 6), armor: rv('giap', 1, 2), mirror: rv('guong', 1, 2),
            energy: 4, draw: shuffle(R.deck.map(c => Object.assign({}, c, { src: c }))), hand: [], disc: [], exh: [], torn: [], target: 0, sel: -1, tearSel: null, over: false, turns: 0, last: null, chain: 0, freeDraw: false, played: 0, bombs: [], freeN: 0, lastCard: null, els: [] };
        if (hasR('goiluaa'))
            C.regen = (C.regen || 0) + rv('goiluaa', 2, 3);
        if (hasR('lenh') && node.t !== 'fight')
            C.foes.forEach(f => { if (!f.tr.ward)
                f.vuln += rv('lenh', 3, 5); });
        if (hasR('mo'))
            C.foes.forEach(f => { if (!f.tr.ward)
                f.weak += rv('mo', 1, 2); });
        if (hasR('danthan')) {
            C.foes.forEach(f => { if (!f.tr.ward)
                f.weak += rv('danthan', 1, 2); });
            setTimeout(() => SFX.dan(), 300);
        }
        if (hasR('quat'))
            C.foes.forEach(f => { f.burn += rv('quat', 3, 6); });
        if (hasR('khan') && R.hp < R.max / 2)
            C.str += rv('khan', 3, 5);
        if (hasR('latre'))
            C.blk += rv('latre', 4, 7) * C.foes.length;
        if (hasR('daomuc'))
            R.hp = Math.min(R.max, R.hp + rv('daomuc', 4, 8));
        if (hasR('vongbac'))
            C.foes.forEach(f => { if (!f.tr.ward)
                f.vuln += rv('vongbac', 1, 2); });
        if (hasR('longchim'))
            C.mirror = Math.min(MIRROR_MAX, (C.mirror || 0) + rv('longchim', 1, 2));
        C.nlMax = nlMax();
        C.nl = C.nlMax;
        C.floor = { str: C.str, regen: C.regen || 0, thorns: C.thorns, armor: C.armor }; // phần có sẵn đầu trận (cổ vật) không bị suy giảm
        if (hasR('tram') && node.t === 'boss') {
            R.hp = R.max;
            C.blk += rv('tram', 0, 15);
            toast('Lư Trầm: hồi đầy máu');
        }
        C.target = C.foes[0].id;
        mode = 'battle';
        show(null);
        lastHandKey = '';
        startTurn(true);
    }
    const HMAX = 5;
    const emax = () => 4 + (hasR('ngoc') ? 1 : 0) + (hasR('dinh') ? 1 : 0); // năng lượng tối đa mỗi lượt
    // ---------- Nội lực ----------
    // đầu trận đầy 30 (cổ vật Kinh Mạch Đồ: 35/40). Lá 3 năng lượng tốn 5 (Xoá 3, Loại bỏ 1), lá 4 năng lượng trở lên tốn 10 (Xoá 7, Loại bỏ 4), lá 0-2 năng lượng không tốn.
    // Nhận lại: mỗi đòn bị đánh +3, mỗi lượt +2 (Đan Điền Ngọc: 5/7), mỗi lá rút từ thẻ có Rút +2, thẻ có nội lực.
    const NL0 = 30, NL_HIT = 3, NL_DRAW = 2, NL_X = 2; // NL_X: hệ số nội lực tiêu hao (15/12/2026: x2)
    const nlMax = () => NL0 + rv('kinhmach', 5, 10);
    const nlRegen = () => hasR('dantien') ? rv('dantien', 5, 7) : 2;
    const nlNeed = (c, e) => { if (!c || c.dr || c.xc || (c.curse && !c.use))
        return 0; const v = e == null ? c.c : e; return NL_X * (v >= 4 ? (c.gone ? 4 : c.exh ? 7 : 10) : v === 3 ? (c.gone ? 1 : c.exh ? 3 : 5) : 0); };
    const nlCostOf = c => nlNeed(c, costOf(c));
    const nlInit = () => { if (C && C.nl == null) {
        C.nlMax = nlMax();
        C.nl = C.nlMax;
    } };
    function nlFx(v) {
        const b = $('nlBox');
        if (!b)
            return;
        const q = center(b);
        fxText(q.x, q.y - 22, (v > 0 ? '+' : '') + v, v > 0 ? '#d8c4ff' : '#ff9ad8');
        if (v > 0)
            fxBurst(q.x, q.y, '#b48cff', 8, 120, 3);
        b.classList.remove('gain', 'lose');
        void b.offsetWidth;
        b.classList.add(v > 0 ? 'gain' : 'lose');
    }
    function gainNl(v) { if (!C || v <= 0)
        return 0; nlInit(); const g = Math.min(v, C.nlMax - C.nl); if (g <= 0)
        return 0; C.nl += g; nlFx(g); return g; }
    function loseNl(v) { if (!C || v <= 0)
        return 0; nlInit(); const l = Math.min(v, C.nl); if (l <= 0)
        return 0; C.nl -= l; nlFx(-l); return l; }
    function drawCards(n) {
        let got = 0;
        for (let i = 0; i < n; i++) {
            if (C.hand.length >= HMAX)
                break;
            if (!C.draw.length) {
                if (!C.disc.length)
                    break;
                const m = Math.min(C.discPrev || 0, C.disc.length);
                C.draw = shuffle(C.disc.slice(m)).concat(shuffle(C.disc.slice(0, m)));
                C.disc = [];
                C.discPrev = 0;
                C.discCur = 0;
                if (hasR('xaobai')) {
                    const v = Math.min(rv('xaobai', 5, 9), R.max - R.hp);
                    if (v > 0) {
                        R.hp += v;
                        const q = center($('heroCv'));
                        fxText(q.x, q.y - 40, '+' + v, '#7dff9a');
                    }
                }
            }
            const ci = C.draw.pop();
            C.hand.push(ci);
            got++;
            if (stats(ci).dr)
                onDraw(ci);
            if (CARDS[ci.k].drain) {
                const q = center($('orb'));
                if (C.immune > 0)
                    fxText(q.x, q.y - 40, 'Miễn nhiễm', '#e0e0e0');
                else {
                    C.energy = Math.max(0, C.energy - CARDS[ci.k].drain);
                    fxText(q.x, q.y - 40, 'Suy kiệt -1', '#c9a0ff');
                }
            }
        }
        return got;
    }
    // đòn nổ ngay khi rút (bài kích hoạt) làm hết địch chết: gọi chiến thắng một lần
    function winSoon() { if (C.over || C.vq)
        return false; if (R.hp <= 0) {
        C.vq = 1;
        busy = true;
        render();
        setTimeout(() => finish(false), 500);
        return true;
    } if (alive().length)
        return false; C.vq = 1; busy = true; render(); setTimeout(victory, 650); return true; }
    let drDepth = 0;
    // bài kích hoạt khi rút: tự phát hiệu ứng ngay lúc được rút lên tay
    function onDraw(ci) {
        const c = stats(ci), d = c.dr;
        if (!d)
            return;
        const hp = center($('heroCv'));
        let ln = 0;
        const say = (n, val, col) => fxIcon(hp.x, hp.y - 20 - 34 * ln++, n, col || '#bff2ff', val); // biểu tượng + số, không viết tên thẻ
        SFX.draw();
        const foesDo = fn => alive().forEach(f => { if (!f.tr.ward && f.tr.resist !== c.el)
            fn(f); });
        const ring = (f, col) => { const sp = foeSprite(f); if (sp) {
            const q = center(sp);
            fxRing(q.x, q.y, col, 50);
        } };
        if (d.heal) {
            const v = healVal({ heal: d.heal });
            R.hp = Math.min(R.max, R.hp + v);
            SFX.heal();
            fxRise(hp.x, hp.y, '#7dff9a', 12);
            say('regen', '+' + v, '#7dff9a');
        }
        if (d.blk) {
            const v = blkVal({ blk: d.blk, c: 0, el: c.el }, 0, 0);
            C.blk += v;
            SFX.blk();
            fxShieldOn(hp.x, hp.y, '#7cc4ff');
            say('shd', '+' + v, '#9fd2ff');
        }
        if (d.d) {
            SFX.slash();
            for (const f of alive().filter(x => x.tr.resist !== c.el)) {
                const sp = foeSprite(f);
                if (sp) {
                    const q = center(sp);
                    fxCast(c, q, hp);
                }
                hurtFoe(f, d.d, false, c.el, true);
            }
        }
        if (d.str) {
            C.str += d.str;
            fxRise(hp.x, hp.y, '#ffb04a', 10);
            say('str', '+' + d.str, '#ffb066');
        }
        if (d.regen) {
            C.regen = (C.regen || 0) + d.regen;
            say('regen', C.regen, '#7dff9a');
        }
        if (d.thorns) {
            C.thorns += d.thorns;
            fxRing(hp.x, hp.y, '#8acb6a', 60);
            say('thorn', C.thorns, '#8acb6a');
        }
        if (d.armor) {
            C.armor += d.armor;
            fxShieldOn(hp.x, hp.y, '#f2c14e');
            say('armor', C.armor, '#f2c14e');
        }
        if (d.dodge) {
            C.mirror = Math.min(MIRROR_MAX, (C.mirror || 0) + d.dodge);
            fxShieldOn(hp.x, hp.y, '#e8f0ff');
            say('dodge', C.mirror, '#bfe0ff');
        }
        if (d.en) {
            C.energy += d.en;
            const q = center($('orb'));
            fxBurst(q.x, q.y, '#ffe27a', 14, 180, 4);
            say('bolt', '+' + d.en, '#ffe27a');
        }
        if (d.gold) {
            R.gold += d.gold;
            SFX.buy();
            say('coin', '+' + d.gold, '#ffe27a');
            updateTop();
        }
        if (d.cleanse) {
            C.weak = 0;
            C.vuln = 0;
            C.crit = 0;
            fxRing(hp.x, hp.y, '#fff2b0', 70);
            say('imm', '', '#fff2b0');
        }
        if (d.sapAll)
            foesDo(f => { f.str -= d.sapAll; ring(f, '#9fd2ff'); });
        if (d.blindAll)
            foesDo(f => { f.blind += d.blindAll; ring(f, '#e8e0a0'); });
        if (d.vulnAll)
            foesDo(f => { f.vuln += d.vulnAll; ring(f, '#ff9a4a'); });
        if (d.weakAll)
            foesDo(f => { f.weak += d.weakAll; ring(f, '#c99bff'); });
        if (d.burnAll) {
            const add = rv('hoa', 2, 3);
            foesDo(f => { f.burn += d.burnAll + add; const sp = foeSprite(f); if (sp) {
                const q = center(sp);
                fxFlames(q.x, q.y);
            } });
            SFX.fire();
        }
        if (d.freeze) {
            shuffle(alive().filter(f => !f.tr.ward && f.tr.resist !== c.el)).slice(0, d.freeze).forEach(f => { f.frozen = true; SFX.freeze(); const sp = foeSprite(f); if (sp) {
                const q = center(sp);
                fxBurst(q.x, q.y, '#bff4ff', 20, 200, 4);
                fxRing(q.x, q.y, '#9fe8ff', 70);
            } });
        }
        if (d.draw && drDepth < 3) {
            drDepth++;
            drawCards(d.draw);
            drDepth--;
        }
    }
    function startTurn(first) {
        C.discPrev = C.discCur || 0;
        C.discCur = C.disc.length;
        C.energy = emax() + (first ? rv('trong', 2, 3) + rv('dinh', 0, 1) : 0);
        C.turns++;
        if (hasR('keoquan') && C.turns % rv('keoquan', 3, 2) === 0) {
            C.energy++;
            toast('Đèn Kéo Quân: +1 năng lượng');
        }
        C.sel = -1;
        C.tearSel = null;
        C.last = null;
        C.chain = 0;
        C.freeDraw = rv('tui', 1, 2);
        C.drew = false;
        C.played = 0;
        C.els = [];
        C.freeN = 0;
        busy = false;
        for (const f of C.foes) {
            f.evaded = false;
            f.raged = false;
        }
        if (hasR('mu'))
            C.blk += rv('mu', 2, 4);
        if (!first)
            gainNl(nlRegen());
        if (C.nextEn) {
            C.energy += C.nextEn;
            C.nextEn = 0;
        }
        if (C.regen && !first && R.hp < R.max) {
            const v = Math.min(C.regen, R.max - R.hp);
            R.hp += v;
            const hp = center($('heroCv'));
            fxRise(hp.x, hp.y, '#7dff9a', 8);
            fxText(hp.x, hp.y - 40, '+' + v, '#7dff9a');
        }
        // Sức mạnh, Hồi dần, Phản đòn, Giáp cứng do thẻ cộng giảm 1 mỗi lượt (phần có sẵn từ cổ vật đầu trận giữ nguyên)
        if (!first && C.floor)
            for (const k of ['str', 'regen', 'thorns', 'armor']) {
                const fl = C.floor[k] || 0;
                if ((C[k] || 0) > fl)
                    C[k] = Math.max(fl, C[k] - 1);
            }
        drawCards(4 + (hasR('sach') ? 1 : 0) - (hasR('ngoc') && !(first && upR('ngoc')) ? 1 : 0) + (first ? rv('denthan', 2, 3) + rv('sach', 0, 2) : 0));
        if (hasR('saomai') && C.hand.length < 3)
            drawCards(rv('saomai', 1, 2));
        if (winSoon())
            return;
        if (hasR('donghocat') && C.turns === 3) {
            C.energy += rv('donghocat', 2, 3);
            toast('Đồng Hồ Cát: +' + rv('donghocat', 2, 3) + ' năng lượng');
        }
        if (hasR('dendau') && alive().length) {
            const f = pick(alive());
            f.burn += rv('dendau', 2, 4);
            const q = foeSprite(f) ? center(foeSprite(f)) : null;
            if (q)
                fxFlames(q.x, q.y);
        }
        if ((hasR('no') && !first) || (hasR('cong') && first)) {
            const v = (first ? 0 : rv('no', 3, 5)) + (first ? rv('cong', 6, 10) : 0);
            for (const f of alive())
                hurtFoe(f, v, true, 'kim', true);
            if (!alive().length) {
                busy = true;
                render();
                setTimeout(victory, 600);
                return;
            }
        }
        saveRun();
        if (first && C.node.t === 'boss')
            SFX.boss();
        else if (first && C.node.t === 'elite')
            SFX.elite();
        else
            SFX.turn();
        banner(first ? (C.node.t === 'boss' ? 'TRÙM XUẤT HIỆN' : C.node.t === 'elite' ? 'TINH ANH' : 'TẦNG ' + (R.stage + 1)) : 'LƯỢT CỦA BẠN');
        render(true);
    }
    // ---------- Sát thương ----------
    const bonusPer = () => 3 + rv('phu', 2, 3);
    const elMul = (el, tgt) => el === 'vo' ? 1 : tgt.tr.resist === el ? 0 : KHAC[el] === FOES[tgt.k].el ? 1.5 : (KHAC[FOES[tgt.k].el] === el ? .75 : 1);
    const sinhBonus = c => (c.el !== 'vo' && C.last && SINH[C.last] === c.el) ? bonusPer() * (C.chain + 1) : 0;
    // thẻ có ts: nối tiếp chuỗi tương sinh thì được cộng thêm các chỉ số trong ts
    const tsOf = c => { if (!c.ts || !C || sinhBonus(c) <= 0)
        return c; const u = Object.assign({}, c); for (const k in c.ts)
        u[k] = (u[k] || 0) + c.ts[k]; delete u.ts; u.tsOn = 1; return u; };
    // số hành khác nhau (trừ Vô) đã đánh trong lượt này
    const elN = () => (C && C.els ? C.els.length : 0);
    const isAtkCard = c => !!(c.d || c.dmgBlock || c.dmgBurn || (c.rr && c.rr.d) || (c.rx && c.rx.some(isAtkCard)) || (c.luck && (isAtkCard(c.luck.hi) || isAtkCard(c.luck.lo))));
    const costOf = c => (C && C.freeN > 0 && !c.xc && !deadCard(c)) ? 0 : c.c;
    const needsTear = c => !!(c.tearR || c.tearP);
    const needsDisc = c => !!(c.disc || c.discR || c.discAll); // cất bài: phải bỏ lá khác trên tay
    let curCi = null;
    const auraOf = k => C.hand.reduce((s, x) => x === curCi ? s : s + ((stats(x).aura || {})[k] || 0), 0);
    function rawDmg(c, f, handN) {
        let d = c.dmgBlock ? C.blk : c.dmgBurn ? f.burn * c.dmgBurn : (c.d || 0);
        if (c.bonusVuln && f.vuln > 0)
            d += c.bonusVuln;
        if (c.bonusCrit && f.crit > 0)
            d += c.bonusCrit;
        if (c.perHand)
            d += c.perHand * handN;
        if (c.perFoe)
            d += c.perFoe * alive().length;
        if (c.solo && alive().length === 1)
            d += c.solo;
        if (c.perPlay)
            d += c.perPlay * C.played;
        if (c.perEl)
            d += c.perEl * elN();
        if (c.perGold)
            d += Math.min(20, Math.floor(R.gold / c.perGold));
        if (c.perExh)
            d += c.perExh * C.exh.length;
        if (c.lowHp && f.hp <= f.max / 2)
            d += c.lowHp;
        if (c.fin && handN === 0)
            d += c.fin;
        if (c.eatVuln && f.vuln > 0)
            d += c.eatVuln * f.vuln;
        if (f.mark > 0)
            d += f.mark;
        if (c.perLost)
            d += Math.floor((R.max - R.hp) / c.perLost);
        if (c.el === 'vo')
            d += rv('kiemco', 3, 5);
        if (c.c === 0)
            d += rv('damai', 3, 5);
        if (c.c === 1 && c.d)
            d += rv('giayhai', 2, 3);
        if (needsTear(c))
            d += rv('keo', 5, 8);
        d += auraOf('atk');
        return d;
    }
    function blkVal(c, handN, bonus) {
        return auraOf('blk') + rv('non', 2, 4) + c.blk + (c.blkHand || 0) * handN + (c.blkFoe || 0) * alive().length + (c.blkSolo && alive().length === 1 ? c.blkSolo : 0) + (c.blkEl || 0) * elN() + (hasR('maimu') && c.c === 2 ? rv('maimu', 2, 4) : 0) + (bonus || 0) + (c.el === 'tho' ? rv('tho', 2, 3) : 0);
    }
    const healVal = c => c.heal + (c.healFoe || 0) * alive().length + rv('holo', 3, 5);
    // THỨ TỰ TÍNH SÁT THƯƠNG LÊN ĐỊCH:
    //  1) ATK cơ bản = chỉ số thẻ + Sức mạnh (+ tương sinh, khắc hành, yếu đuối của bạn)  -> atkVal
    //  2) trừ giáp cứng, rồi giáp đang có của địch                                        -> hurtFoe
    //  3) phần còn lại nhân thêm do địch lộ sơ hở (×1,5) / có điểm yếu (×2)               -> hurtFoe
    const critMul = f => (f.vuln > 0 ? 1.5 : 1) * (f.crit > 0 ? 2 : 1);
    function atkVal(c, base, tgt, bonus) {
        let v = base + C.str + bonus;
        if (hasR('daychuyen') && c.c >= 3)
            v += rv('daychuyen', 4, 7);
        if (hasR('maimu') && c.c === 2)
            v += rv('maimu', 2, 4);
        if (hasR('trongcom') && C.played === 0)
            v += rv('trongcom', 3, 6);
        if (c.el === 'kim')
            v += rv('kim', 2, 4);
        if (c.el === 'tho')
            v += rv('tho', 2, 3);
        if (hasR('cungvang') && (C.cvN || 0) < rv('cungvang', 1, 2))
            v *= 2;
        if (C.weak > 0)
            v = Math.floor(v * .75);
        return Math.max(0, Math.floor(v * elMul(c.el, tgt)));
    }
    // bài X: nhân hiệu ứng theo số năng lượng đang có
    const xOf = c => {
        if (!c.xc || !C)
            return c;
        const X = C.energy + (c.xPlus || 0), u = Object.assign({}, c, { c: C.energy, X });
        if (u.d)
            u.hits = X;
        ['blk', 'heal', 'burn', 'burnAll', 'draw', 'self'].forEach(k => { if (u[k])
            u[k] *= X; });
        return u;
    };
    function previewOf(ci, tgt) {
        curCi = ci;
        const c = tsOf(xOf(stats(ci)));
        if (deadCard(c))
            return null;
        const b = sinhBonus(c), t = tgt || curTarget();
        const arm = t && !c.pierce ? (t.tr.armor || 0) : 0, hn = Math.max(0, C.hand.length - 1);
        if (isAtkCard(c)) {
            if (!t)
                return null;
            return { v: Math.floor(Math.max(0, atkVal(c, rawDmg(c, t, hn), t, c.dmgBlock || c.dmgBurn ? 0 : b) - arm) * critMul(t)), base: atkVal(c, rawDmg(c, t, hn), t, c.dmgBlock || c.dmgBurn ? 0 : b), t: 'd', m: elMul(c.el, t), tear: needsTear(c) };
        }
        if (c.blk)
            return { v: blkVal(c, hn, b), t: 'b' };
        return null;
    }
    const foeEl = f => $('foe' + f.id);
    const foeSprite = f => { const el = foeEl(f); return el ? el.querySelector('.sprite') : null; };
    function hurtFoe(f, raw, pierce, el, noThorn) {
        const fe = foeEl(f), p = fe ? center(fe.querySelector('.sprite')) : { x: innerWidth / 2, y: 200 };
        // Hư ảo: đòn đầu tiên mỗi lượt chỉ gây một nửa sát thương (trước đây né hoàn toàn)
        if (f.tr.evade && !f.evaded) {
            f.evaded = true;
            raw = Math.floor(raw / 2);
            SFX.whiff();
            fxText(p.x, p.y - 20, 'Né một nửa!', '#c9e8ff');
            fxRing(p.x, p.y, '#c9e8ff', 50);
        }
        let dmg = raw;
        if (!pierce && f.tr.armor)
            dmg = Math.max(0, dmg - f.tr.armor);
        let real = dmg, ab = 0, critHit = false;
        const hadBlk = f.blk;
        if (!pierce) {
            ab = Math.min(f.blk, dmg);
            f.blk -= ab;
            real = dmg - ab;
        }
        // sau cùng: lộ sơ hở / điểm yếu làm phần sát thương còn lại nặng hơn
        if (real > 0 && (f.vuln > 0 || f.crit > 0)) {
            const wasCrit = f.crit > 0;
            real = Math.floor(real * critMul(f));
            if (wasCrit) {
                f.crit--;
                critHit = true;
                fxText(p.x, p.y - 84, 'CHÍ MẠNG!', '#ff4a3a', true);
                fxBurst(p.x, p.y, '#ff4a3a', 16, 280, 5);
            }
        }
        dmg = real + ab;
        f.hp -= real;
        f.hit = 1;
        if (f.tr.bulwark && hadBlk > 0 && f.blk <= 0 && !f.rest) {
            f.rest = 2;
            SFX.shatter();
            fxText(p.x, p.y - 70, 'VỠ KHIÊN!', '#ffe27a', true);
            fxBurst(p.x, p.y, '#c99556', 24, 300, 6);
        }
        if (f.chg > 0) {
            f.chgT = (f.chgT || 0) + dmg;
            if (f.chgT >= f.chg) {
                f.chg = 0;
                f.stag = true;
                SFX.khac();
                fxText(p.x, p.y - 70, 'PHÁ THẾ!', '#7dff9a', true);
                fxRing(p.x, p.y, '#7dff9a', 90);
            }
        }
        if (f.tr.phase && f.ph !== 2 && f.hp > 0 && f.hp <= f.max / 2) {
            f.ph = 2;
            f.i = 0;
            f.str += 3;
            f.weak = 0;
            f.vuln = 0;
            f.crit = 0;
            f.burn = 0;
            SFX.roar();
            fxText(p.x, p.y - 70, 'NỔI ĐIÊN!', '#ff6a4d', true);
            fxBurst(p.x, p.y, '#ff6a4d', 26, 300, 6);
        }
        fxSlash(p.x, p.y, el ? EC[el] : '#fff', 1);
        fxBurst(p.x, p.y, el ? EC[el] : '#fff', 10, 220, 4);
        if (real > 0)
            SFX.hit(el, real, critHit);
        else
            SFX.blk();
        fxText(p.x, p.y - 30, dmg > 0 ? '-' + real + (real < dmg ? '' : '') : '0', real > 0 ? (real >= 30 ? '#ff8a3c' : '#ffd25a') : '#9fd2ff', real >= 15);
        // đòn nặng: tia va chạm, rung mạnh hơn và chớp nhẹ cả màn hình
        if (real >= 30 || (critHit && real >= 12)) {
            fxImpact(p.x, p.y, el ? EC[el] : '#fff', 70 + Math.min(60, real));
            flashCls($('field'), 'shake2');
            FX.push({ k: 'flash', col: '#fff6d8', a: .22, life: .18, t: 0 });
            buzz(30);
        }
        if (fe)
            flashCls(fe, 'recoil');
        if (real > 0 && f.tr.enrage && f.hp > 0 && !f.raged) {
            f.raged = true;
            f.str += f.tr.enrage;
            fxText(p.x + 30, p.y - 54, '+' + f.tr.enrage + ' sức', '#ff8a3c');
        }
        if (f.tr.thorns && !noThorn) {
            hurtMe(f.tr.thorns, true);
        }
        if (f.hp <= 0 && !f.dead)
            foeDied(f, p);
        else
            fleeCheck(f, p);
        return real;
    }
    function foeDied(f, p) {
        if (!p) {
            const fe = foeEl(f);
            p = fe ? center(fe.querySelector('.sprite')) : { x: innerWidth / 2, y: 200 };
        }
        if (f.tr.revive && !f.revived) {
            f.revived = true;
            f.hp = Math.round(f.max / 2);
            f.str += 2;
            f.burn = 0;
            SFX.revive();
            fxText(p.x, p.y - 70, 'HỒI SINH!', '#e0e0ff', true);
            fxRise(p.x, p.y, '#e0e0ff', 20);
            fxRing(p.x, p.y, '#e0e0ff', 90);
            return;
        }
        f.hp = 0;
        f.dead = true;
        if (hasR('vangtroi')) {
            R.gold += rv('vangtroi', 4, 8);
        }
        if (hasR('lenhco') && C && !C.over) {
            C.energy += 1;
            if (upR('lenhco'))
                drawCards(1);
        }
        if (hasR('nhan') && R.hp > 0) {
            const v = Math.min(rv('nhan', 3, 5), R.max - R.hp);
            if (v > 0) {
                R.hp += v;
                const q = center($('heroCv'));
                fxText(q.x, q.y - 40, '+' + v, '#7dff9a');
            }
        }
        fxBurst(p.x, p.y, EC[FOES[f.k].el], 26, 300, 6);
        fxRing(p.x, p.y, '#fff', 80);
        fxSoul(p.x, p.y, EC[FOES[f.k].el]);
        SFX.die();
        if (f.tr.explode) {
            fxBurst(p.x, p.y, '#ff6a2a', 30, 360, 7);
            SFX.boom();
            hurtMe(f.tr.explode);
        }
        for (const o of alive())
            if (o.tr.rally) {
                o.str += o.tr.rally;
                const fe = foeEl(o);
                if (fe) {
                    const q = center(fe);
                    fxText(q.x, q.y - 50, '+' + o.tr.rally + ' sức', '#ff8a3c');
                }
            }
        if (f.tr.split) {
            fxText(p.x, p.y - 50, 'Phân thân!', '#ffe0a8');
            spawn(f.tr.split, 2);
        }
    }
    // Đàn Long Cung: kẻ địch thường gần chết thì bỏ chạy, tính như bị hạ (không hồi sinh, không nổ, không phân thân, đồng đội không hăng máu)
    function fleeCheck(f, p) {
        const d0 = FOES[f.k];
        if (!hasR('danthan') || f.dead || f.hp <= 0 || d0.boss || d0.elite || f.hp > f.max * rv('danthan', .2, .25))
            return false;
        f.dead = true;
        f.fled = true;
        f.hp = 0;
        if (hasR('vangtroi')) {
            R.gold += rv('vangtroi', 4, 8);
        }
        if (hasR('lenhco') && C && !C.over) {
            C.energy += 1;
            if (upR('lenhco'))
                drawCards(1);
        }
        if (hasR('nhan') && R.hp > 0) {
            const v = Math.min(rv('nhan', 3, 5), R.max - R.hp);
            if (v > 0) {
                R.hp += v;
                const q = center($('heroCv'));
                fxText(q.x, q.y - 40, '+' + v, '#7dff9a');
            }
        }
        SFX.flee();
        fxText(p.x, p.y - 70, 'Bỏ chạy!', '#ffd86a', true);
        fxRing(p.x, p.y, '#ffd86a', 70);
        return true;
    }
    function spawn(k, n) {
        C.foes = C.foes.filter(x => !x.dead);
        for (let i = 0; i < n && alive().length < 4; i++)
            C.foes.push(mkFoe(k));
        lastFoeKey = '';
    }
    function hurtMe(dmg, quiet, attacker) {
        const p = center($('heroCv'));
        // nội lực: mỗi đòn bị đánh +3; quái Khoá mạch không cho, quái Hút nội lực rút đi
        if (attacker && !quiet) {
            if (attacker.tr.hutkhi)
                loseNl(attacker.tr.hutkhi);
            else if (!attacker.tr.khoamach)
                gainNl(NL_HIT);
        }
        if (C.armor && !quiet)
            dmg = Math.max(0, dmg - C.armor);
        if (C.mirror > 0 && !quiet && dmg > 0) {
            C.mirror--;
            SFX.blk();
            fxText(p.x, p.y - 30, 'Gương đồng!', '#ffe27a');
            fxShieldOn(p.x, p.y, '#ffe27a');
            return 0;
        }
        const ab = attacker && attacker.tr.breaker ? 0 : Math.min(C.blk, dmg);
        C.blk -= ab;
        const real = dmg - ab;
        R.hp -= real;
        if (attacker && attacker.tr.breaker && C.blk > 0 && real > 0)
            fxText(p.x, p.y - 60, 'Phá giáp!', '#ff9a4a');
        if (real > 0) {
            SFX.hurt(real);
            flashCls($('hero'), 'hit');
            flashCls($('field'), 'shake');
            fxText(p.x, p.y - 30, '-' + real, '#ff6b5e', real >= 12);
            fxBurst(p.x, p.y, '#ff4a3a', 12, 220, 4);
            if (attacker && attacker.tr.leech && !attacker.dead) {
                const lh = Math.max(1, Math.round(real * .25));
                attacker.hp = Math.min(attacker.max, attacker.hp + lh);
                const fe = foeEl(attacker);
                if (fe) {
                    const q = center(fe);
                    fxText(q.x, q.y - 40, '+' + lh, '#7dff9a');
                }
            }
        }
        else {
            SFX.blk();
            fxText(p.x, p.y - 30, quiet ? 'Gai!' : 'Đỡ hết', '#9fd2ff');
            fxShieldOn(p.x, p.y, '#7cc4ff');
        }
        if (C.thorns && attacker && !attacker.dead && !quiet) {
            const fe = foeEl(attacker);
            attacker.hp -= C.thorns;
            if (fe) {
                const q = center(fe.querySelector('.sprite'));
                fxText(q.x, q.y - 10, '-' + C.thorns, '#8acb6a');
            }
            if (attacker.hp <= 0 && !attacker.dead)
                foeDied(attacker);
        }
        if (real > 0 && !quiet && attacker && hasR('ngocboi')) {
            const v = rv('ngocboi', 2, 4);
            C.blk += v;
            fxText(p.x, p.y - 56, '+' + v + ' giáp', '#9fd2ff');
        }
        if (R.hp <= 0 && hasR('phuong')) { // lông phượng: hồi sinh rồi biến mất khỏi hành trình
            R.hp = Math.round(R.max * (upR('phuong') ? .75 : .5));
            R.relics = R.relics.filter(x => x !== 'phuong');
            (R.lost = R.lost || []).push('phuong');
            if (R.rup)
                R.rup = R.rup.filter(x => x !== 'phuong');
            fxText(p.x, p.y - 70, 'PHƯỢNG HOÀNG HỒI SINH!', '#ffb04a', true);
            fxRise(p.x, p.y, '#ffb04a', 26);
            fxRing(p.x, p.y, '#ffb04a', 110);
            SFX.heal();
            updateTop();
        }
        if (R.hp < 0)
            R.hp = 0;
        return real;
    }
    // ---------- Đánh bài ----------
    const alive = () => C.foes.filter(f => !f.dead);
    function curTarget() { let f = C.foes.find(x => x.id === C.target); if (!f || f.dead) {
        f = alive()[0];
        if (f)
            C.target = f.id;
    } return f; }
    function tapCard(i) {
        if (busy || mode !== 'battle' || C.over)
            return;
        audio();
        const ci = C.hand[i];
        if (!ci)
            return;
        const c = stats(ci);
        if (C.tearSel != null) {
            const ts = C.tearSel;
            C.tearSel = null;
            if (ts === i) {
                C.sel = -1;
                render();
                return;
            }
            return playCard(ts, i);
        }
        if (C.sel !== i) {
            C.sel = i;
            render();
            return;
        }
        if (c.dr) {
            toast('Lá này tự phát khi rút, không đánh được');
            return;
        }
        if (c.curse && !c.use) {
            toast('Lá bài bị nguyền, không đánh được');
            return;
        }
        if (costOf(c) > C.energy) {
            toast('Không đủ năng lượng');
            return;
        }
        if (c.xc && C.energy < 1) {
            toast('Cần ít nhất 1 năng lượng');
            return;
        }
        nlInit();
        if (nlCostOf(c) > C.nl) {
            toast('Không đủ nội lực (cần ' + nlCostOf(c) + ')');
            return;
        }
        if ((needsTear(c) || needsDisc(c)) && C.hand.length < 2) {
            toast('Cần thêm một lá khác trên tay để ' + (needsDisc(c) ? 'bỏ' : 'xé'));
            return;
        }
        if (c.tearP || c.disc) {
            C.tearSel = i;
            lastHandKey = '';
            render();
            return;
        }
        return playCard(i);
    }
    function drawOne() {
        if (busy || mode !== 'battle' || C.over)
            return;
        audio();
        C.tearSel = null;
        const cost = C.freeDraw > 0 ? 0 : 1;
        if (C.energy < cost) {
            toast('Cần 1 năng lượng để rút');
            return;
        }
        if (C.drew)
            return;
        if (C.hand.length >= HMAX) {
            toast('Tay bài đã đầy (tối đa ' + HMAX + ' lá)');
            return;
        }
        if (!C.draw.length && !C.disc.length) {
            toast('Hết bài để rút');
            return;
        }
        C.energy -= cost;
        if (!cost)
            C.freeDraw--;
        C.drew = true;
        drawCards(1);
        C.sel = -1;
        lastHandKey = '';
        render();
        winSoon();
    }
    // ---------- hiệu ứng rời bài ----------
    // nhân bản lá bài ra ngoài màn hình để hoạt họa độc lập với bộ bài đang vẽ lại
    function cardGhost(el, clip) {
        const r = el.getBoundingClientRect(), g = el.cloneNode(true);
        g.classList.remove('sel', 'sinh', 'deal', 'tearing', 'off');
        g.classList.add('ghost');
        g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;transition:none;visibility:visible;opacity:1;transform:none` + (clip ? ';clip-path:' + clip : '');
        document.body.appendChild(g);
        return { g, r };
    }
    const gdone = (a, ...els) => { const rm = () => els.forEach(e => e.remove()); a.onfinish = rm; a.oncancel = rm; };
    const rnd = (a, b) => a + Math.random() * (b - a);
    // Xoá: xé lá bài làm hai mảnh
    function fxTearCard(el) {
        const L = cardGhost(el, 'polygon(0 0,54% 0,47% 14%,55% 30%,46% 47%,54% 63%,46% 80%,52% 100%,0 100%)').g;
        const R2 = cardGhost(el, 'polygon(54% 0,100% 0,100% 100%,52% 100%,46% 80%,54% 63%,46% 47%,55% 30%,47% 14%)').g;
        L.style.transformOrigin = '0% 100%';
        R2.style.transformOrigin = '100% 100%';
        const f = (sx, a) => [{ transform: 'none', opacity: 1 }, { transform: `translate(${sx * 5}px,2px) rotate(${a * .15}deg)`, opacity: 1, offset: .22 }, { transform: `translate(${sx * 38}px,${rnd(80, 110)}px) rotate(${a}deg)`, opacity: 0 }];
        const o = { duration: 700, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' };
        gdone(L.animate(f(-1, -34), o), L);
        gdone(R2.animate(f(1, 30), o), R2);
        const q = center(el);
        fxBurst(q.x, q.y, '#f3e3c0', 14, 180, 3);
        noise(.18, .3, 3000);
    }
    // Loại bỏ: rã lá bài thành nhiều mảnh
    function fxShatterCard(el) {
        const C0 = 4, R0 = 5, r = el.getBoundingClientRect();
        for (let y = 0; y < R0; y++)
            for (let x = 0; x < C0; x++) {
                const { g } = cardGhost(el, `inset(${y * 100 / R0}% ${100 - (x + 1) * 100 / C0}% ${100 - (y + 1) * 100 / R0}% ${x * 100 / C0}%)`);
                const cx = (x + .5) / C0 - .5, cy = (y + .5) / R0 - .5, d = rnd(.8, 1.3);
                gdone(g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${cx * 190 * d}px,${cy * 150 * d + rnd(90, 170)}px) rotate(${rnd(-160, 160)}deg) scale(${rnd(.3, .7)})`, opacity: 0 }], { duration: rnd(560, 820), easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'forwards', delay: rnd(0, 60) }), g);
            }
        fxBurst(r.left + r.width / 2, r.top + r.height / 2, '#ffd25a', 22, 260, 4);
        fxRing(r.left + r.width / 2, r.top + r.height / 2, '#ffd25a', 70);
        SFX.shatter();
    }
    // Bỏ bài: úp lá bài lại rồi quăng đi
    function fxFlipToss(el, delay) {
        const { g, r } = cardGhost(el), b = document.createElement('div');
        b.className = 'cback';
        b.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
        document.body.appendChild(b);
        const dx = rnd(-170, -90), dy = rnd(-190, -120), rot = rnd(-200, -120), o = { duration: 820, fill: 'both', delay: delay || 0 };
        gdone(g.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)', offset: .18 }, { transform: 'scaleX(0)' }], o), g);
        gdone(b.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(0)', opacity: 1, offset: .18 }, { transform: 'scaleX(1)', opacity: 1, offset: .32 }, { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(.7)`, opacity: 0 }], Object.assign({ easing: 'cubic-bezier(.3,.1,.6,1)' }, o)), b);
    }
    // cuối lượt: quăng các lá còn trên tay ra chỗ khác
    function fxTossCard(el, i, n) {
        const { g } = cardGhost(el), mid = (n - 1) / 2, dx = rnd(120, 200) + (i - mid) * 18, dy = rnd(-230, -150), rot = rnd(140, 260) * (i % 2 ? 1 : -1);
        gdone(g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(.5)`, opacity: 0 }], { duration: 560, delay: i * 45, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'both' }), g);
    }
    async function flyCard(i, tgtEl, kind, col) {
        const el = $('hand').children[i];
        if (!el || !tgtEl)
            return;
        const r = el.getBoundingClientRect(), q = tgtEl.getBoundingClientRect();
        const g = el.cloneNode(true);
        g.classList.remove('sel', 'sinh', 'deal');
        g.classList.add('ghost');
        g.style.left = r.left + 'px';
        g.style.top = r.top + 'px';
        g.style.width = r.width + 'px';
        g.style.height = r.height + 'px';
        document.body.appendChild(g);
        el.style.visibility = 'hidden';
        const dx = q.left + q.width / 2 - (r.left + r.width / 2), dy = q.top + q.height / 2 - (r.top + r.height / 2);
        void g.offsetWidth;
        if (kind) { // Xoá / Loại bỏ: lá bài trượt tới gần mục tiêu rồi bị xé hoặc rã ra
            g.style.transform = `translate(${dx * .4}px,${dy * .4}px)`;
            await wait(200);
            kind === 'gone' ? fxShatterCard(g) : fxTearCard(g);
            g.remove();
            return;
        }
        g.style.transform = `translate(${dx}px,${dy}px) scale(.35) rotate(${dx > 0 ? 25 : -25}deg)`;
        g.style.opacity = '.2';
        // vệt sáng theo màu hành dọc đường bay của lá bài
        if (col) {
            const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
            for (let j = 0; j < 10; j++) {
                const f = j / 9;
                FX.push({ k: 'p', x: x0 + dx * f + rand(-6, 6), y: y0 + dy * f + rand(-6, 6), vx: rand(-20, 20), vy: rand(-30, 10), g: 0, life: rand(.3, .45), t: -f * .2, s: rand(2.5, 4.5), col });
            }
        }
        await wait(220);
        g.remove();
    }
    async function playCard(i, tj, mode) {
        const ci = C.hand[i], s0 = stats(ci), tgt = curTarget();
        let c = mode === 'me' && s0.me ? meOf(s0) : xOf(s0);
        curCi = ci;
        busy = true;
        C.tearSel = null;
        // may rủi: tung xúc xắc ngay khi dùng, kết quả thay thế chỉ số của thẻ
        let lk = null;
        if (c.luck) {
            const L = c.luck;
            lk = { win: Math.random() < L.p + rv('xuco', .1, .2), t: L.t };
            c = Object.assign({}, c, lk.win ? L.hi : L.lo);
            delete c.luck;
        }
        // ngẫu nhiên: rr = tung từng chỉ số trong khoảng [a, b]; rx = chọn đều một trong các hiệu ứng
        if (c.rr) {
            c = Object.assign({}, c);
            for (const k in c.rr) {
                const [a, b] = c.rr[k];
                let rl = rint(b - a + 1);
                if (hasR('batquai'))
                    for (let t = 1; t < rv('batquai', 2, 3); t++)
                        rl = Math.max(rl, rint(b - a + 1));
                c[k] = (c[k] || 0) + a + rl;
            }
            delete c.rr;
        }
        if (c.rx) {
            c = Object.assign({}, c, pick(c.rx));
            delete c.rx;
        }
        c = tsOf(c);
        const isAtk = isAtkCard(c);
        let torn = null;
        if (needsTear(c)) {
            const others = C.hand.filter(x => x !== ci);
            torn = c.tearP && tj != null && C.hand[tj] && C.hand[tj] !== ci ? C.hand[tj] : pick(others);
        }
        if (torn) {
            const el = $('hand').children[C.hand.indexOf(torn)];
            if (el) {
                const q = center(el);
                fxTearCard(el);
                fxText(q.x, q.y - 30, 'Xé!', '#ffb08a', true);
                el.style.visibility = 'hidden';
            }
        }
        // cất bài: chọn các lá khác trên tay sẽ bị bỏ (lá được bỏ khi thẻ rời tay)
        let dcards = [];
        if (needsDisc(c)) {
            const others = C.hand.filter(x => x !== ci);
            dcards = c.discAll ? others : c.discR ? shuffle(others.slice()).slice(0, c.discR) : (tj != null && C.hand[tj] && C.hand[tj] !== ci ? [C.hand[tj]] : [pick(others)]);
            dcards.forEach(x => { const el = $('hand').children[C.hand.indexOf(x)]; if (el) {
                const q = center(el);
                fxFlipToss(el);
                el.style.visibility = 'hidden';
                fxText(q.x, q.y - 30, 'Bỏ bài', '#ff8a7a', true);
            } });
        }
        await flyCard(i, isAtk ? (c.all ? $('foes') : (tgt ? foeSprite(tgt) : $('foes'))) : $('heroCv'), c.gone ? 'gone' : c.exh ? 'exh' : null, EC[c.el]);
        nlInit();
        const nlP = Math.min(C.nl, nlCostOf(s0));
        if (nlP > 0)
            loseNl(nlP);
        const payC = costOf(c);
        if (C.freeN > 0 && !c.xc)
            C.freeN--;
        C.energy -= payC;
        C.hand = C.hand.filter(x => x !== ci && x !== torn && !dcards.includes(x));
        C.sel = -1;
        SFX.card();
        dcards.forEach(x => (x.tmp ? C.exh : C.disc).push(x));
        if (lk) {
            const q = center($('heroCv')), nm = lk.t === 'tt' ? (lk.win ? 'RẤT TỐT!' : 'Tốt') : (lk.win ? 'HÊN!' : 'Xui...');
            fxText(q.x, q.y - 90, nm, lk.win ? '#ffe27a' : '#c9a0ff', true);
            if (lk.win)
                fxBurst(q.x, q.y, '#ffe27a', 18, 240, 4);
        }
        if (c.c === 0 && hasR('daobep')) {
            const v = rv('daobep', 2, 4);
            C.blk += v;
            const q = center($('heroCv'));
            fxText(q.x, q.y - 40, '+' + v + ' giáp', '#9fd2ff');
        }
        if (torn)
            C.torn.push(torn);
        if (dcards.length && hasR('coixay')) {
            const v = rv('coixay', 2, 4) * dcards.length;
            C.blk += v;
            const q = center($('heroCv'));
            fxText(q.x, q.y - 60, '+' + v + ' giáp', '#9fd2ff');
        }
        const dn = dcards.length, de = dcards.reduce((a, x) => a + (CARDS[x.k].curse ? 0 : Math.min(4, stats(x).c)), 0);
        const tearAdd = (torn ? (c.tearR || c.tearP) * Math.min(4, CARDS[torn.k].curse ? 2 : stats(torn).c) : 0) + (c.dd || 0) * dn + (c.ddE || 0) * de;
        let bonus = 0;
        if (c.el !== 'vo') {
            if (C.last && SINH[C.last] === c.el) {
                C.chain++;
                bonus = bonusPer() * C.chain;
                SFX.sinh(C.chain);
                const p = center($('wheel'));
                fxText(p.x, p.y - 26, 'Tương sinh ×' + C.chain, '#ffe27a', true);
                fxBurst(p.x, p.y, EC[c.el], 16 + 6 * Math.min(4, C.chain), 200 + 40 * Math.min(4, C.chain), 4);
                fxChain(p, c.el, C.chain);
                if (c.tsOn) {
                    const q = center($('heroCv'));
                    fxText(q.x, q.y - 110, 'Sinh lực ' + EN[c.el] + '!', EC[c.el], true);
                    fxRing(q.x, q.y, EC[c.el], 80);
                }
                if (hasR('chuong')) {
                    drawCards(1);
                    C.blk += rv('chuong', 0, 3);
                }
            }
            else
                C.chain = 0;
            C.last = c.el;
        }
        if (c.chainEl) {
            C.last = c.chainEl;
            const p = center($('wheel'));
            fxText(p.x, p.y - 26, 'Coi như vừa đánh ' + EN[c.chainEl], '#ffe27a');
            fxBurst(p.x, p.y, EC[c.chainEl], 12, 180, 4);
        }
        const hn = C.hand.length;
        let dealt = 0;
        const list = c.all ? alive() : (tgt ? [tgt] : []);
        let didDmg = false;
        if (isAtk) {
            if (isThunder(c))
                SFX.zap();
            else
                SFX.slash();
            if (c.el === 'hoa')
                SFX.fire();
            flashCls($('hero'), 'atk');
            const hp = center($('heroCv'));
            let castMs = 90;
            for (const f of list) {
                const s = foeSprite(f);
                if (s) {
                    const q = center(s);
                    castMs = Math.max(castMs, fxCast(c, q, hp));
                }
            }
            await wait(castMs);
            const hits = c.hits || 1, aliveB = new Set(list.filter(f => !f.dead));
            for (let h = 0; h < hits; h++) {
                const hl = c.rh ? (alive().length ? [pick(alive())] : []) : list;
                for (const f of hl) {
                    if (f.dead)
                        continue;
                    const mul = elMul(c.el, f), s = foeSprite(f), q = s ? center(s) : null;
                    if (h === 0 && q) {
                        if (mul === 0)
                            fxText(q.x, q.y - 62, 'Kháng!', '#c9c9c9', true);
                        else if (mul > 1) {
                            fxText(q.x, q.y - 62, 'KHẮC!', '#7dff9a', true);
                            SFX.khac();
                        }
                        else if (mul < 1)
                            fxText(q.x, q.y - 62, 'Bị khắc', '#ff9a8f');
                    }
                    let base = atkVal(c, rawDmg(c, f, hn) + tearAdd, f, h === 0 && !c.dmgBlock && !c.dmgBurn ? bonus : 0);
                    if (c.cc && Math.random() < c.cc) {
                        base = Math.floor(base * 1.5);
                        SFX.crit();
                        if (q) {
                            fxText(q.x, q.y - 84, 'BẠO KÍCH!', '#ffb02e', true);
                            fxBurst(q.x, q.y, '#ffb02e', 14, 260, 5);
                        }
                    }
                    if (c.dmgBurn) {
                        if (f.burn > 0 && q)
                            fxFlames(q.x, q.y);
                        f.burn = 0;
                    }
                    dealt += hurtFoe(f, base, c.pierce, c.el);
                    if (R.hp <= 0)
                        break;
                }
                render();
                if (hits > 1)
                    await wait(110);
                if (R.hp <= 0)
                    break;
            }
            if (c.eatVuln)
                for (const f of list)
                    f.vuln = 0;
            if (c.exec || c.execHp)
                for (const f of list) {
                    const d0 = FOES[f.k];
                    if (!f.dead && !d0.boss && !d0.elite && f.hp > 0 && (c.execHp ? f.hp < c.execHp : f.hp <= f.max * c.exec / 100)) {
                        const q = foeSprite(f) ? center(foeSprite(f)) : null;
                        if (q) {
                            fxText(q.x, q.y - 84, 'XỬ TRẢM!', '#ff4a3a', true);
                            fxBurst(q.x, q.y, '#ff4a3a', 22, 300, 6);
                        }
                        dealt += hurtFoe(f, f.hp + 999, true, c.el, true);
                    }
                }
            if (hasR('cungvang') && (C.cvN || 0) < rv('cungvang', 1, 2)) {
                const q = center($('heroCv'));
                fxText(q.x, q.y - 70, 'Cung Vàng: gấp đôi!', '#ffd25a', true);
            }
            C.cvN = (C.cvN || 0) + 1;
            if (c.bounty) {
                const k = [...aliveB].filter(f => f.dead).length;
                if (k) {
                    R.gold += c.bounty * k;
                    SFX.buy();
                    const q = center($('heroCv'));
                    fxText(q.x, q.y - 70, '+' + c.bounty * k + ' vàng', '#ffe27a');
                    updateTop();
                }
            }
            didDmg = true;
        }
        const burnAdd = rv('hoa', 2, 3);
        const resTxt = f => { if (isAtk)
            return; const sp = foeSprite(f); if (sp) {
            const q = center(sp);
            fxText(q.x, q.y - 50, 'Kháng ' + EN[c.el], '#e0e0e0');
        } };
        const onTgt = (fn) => { if (tgt && !tgt.dead) {
            if (tgt.tr.resist === c.el)
                resTxt(tgt);
            else if (tgt.tr.ward) {
                const s = foeSprite(tgt);
                if (s) {
                    const q = center(s);
                    fxText(q.x, q.y - 50, 'Miễn nhiễm', '#e0e0e0');
                }
            }
            else
                fn(tgt);
        } };
        const allT = fn => alive().forEach(f => { if (!f.tr.ward && f.tr.resist !== c.el)
            fn(f); });
        if (c.leech && dealt > 0) {
            R.hp = Math.min(R.max, R.hp + dealt);
            const q = center($('heroCv'));
            fxRise(q.x, q.y, '#7dff9a', 12);
            fxText(q.x, q.y - 50, '+' + dealt, '#7dff9a');
            SFX.heal();
        }
        if (c.burn)
            onTgt(f => { f.burn += c.burn + burnAdd; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxFlames(q.x, q.y);
            } SFX.fire(); });
        if (c.burnAll)
            allT(f => { f.burn += c.burnAll + burnAdd; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxFlames(q.x, q.y);
            } });
        if (c.vuln)
            onTgt(f => { f.vuln += c.vuln; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxRing(q.x, q.y, '#ff9a4a', 50);
            } });
        if (c.vulnAll)
            allT(f => f.vuln += c.vulnAll);
        if (c.weak)
            onTgt(f => { f.weak += c.weak; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxRing(q.x, q.y, '#c99bff', 50);
            } });
        if (c.weakAll)
            allT(f => f.weak += c.weakAll);
        if (c.crit)
            onTgt(f => { f.crit += c.crit; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxRing(q.x, q.y, '#ff4a3a', 46);
                fxText(q.x, q.y - 50, 'Điểm yếu ' + f.crit, '#ff8a7a');
            } });
        if (c.critAll)
            allT(f => { f.crit += c.critAll; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxRing(q.x, q.y, '#ff4a3a', 46);
            } });
        if (c.freeze)
            onTgt(f => { f.frozen = true; SFX.freeze(); const s = foeSprite(f); if (s) {
                const q = center(s);
                fxBurst(q.x, q.y, '#bff4ff', 20, 200, 4);
                fxRing(q.x, q.y, '#9fe8ff', 70);
            } });
        if (c.blind)
            onTgt(f => { f.blind += c.blind; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxRing(q.x, q.y, '#e8e0a0', 50);
                fxText(q.x, q.y - 50, 'Mù ' + f.blind, '#f0e8a8');
            } });
        if (c.blindAll)
            allT(f => { f.blind += c.blindAll; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxRing(q.x, q.y, '#e8e0a0', 50);
                fxText(q.x, q.y - 50, 'Mù ' + f.blind, '#f0e8a8');
            } });
        if (c.mark)
            onTgt(f => { f.mark += c.mark; f.markT = 2; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxRing(q.x, q.y, '#ff9a4a', 50);
                fxText(q.x, q.y - 50, 'Đánh dấu +' + f.mark, '#ffb070');
            } });
        if (c.spread && tgt && tgt.burn > 0)
            alive().forEach(o => { if (o !== tgt && !o.tr.ward && o.tr.resist !== c.el) {
                o.burn += tgt.burn;
                const s = foeSprite(o);
                if (s) {
                    const q = center(s);
                    fxFlames(q.x, q.y);
                }
            } });
        const hp = center($('heroCv'));
        if (c.blk) {
            const v = blkVal(c, hn, didDmg ? 0 : bonus);
            C.blk += v;
            SFX.blk();
            fxShieldOn(hp.x, hp.y, '#7cc4ff');
            fxText(hp.x, hp.y - 40, '+' + v + ' giáp', '#9fd2ff');
        }
        if (c.en) {
            C.energy += c.en;
            const q = center($('orb'));
            fxBurst(q.x, q.y, '#ffe27a', 14, 180, 4);
        }
        if (c.nl) {
            gainNl(c.nl);
            const q = center($('heroCv'));
            fxRise(q.x, q.y, '#b48cff', 12);
        }
        if (c.heal) {
            const v = healVal(c) + (!didDmg && !c.blk ? bonus : 0);
            R.hp = Math.min(R.max, R.hp + v);
            SFX.heal();
            fxRise(hp.x, hp.y, '#7dff9a', 14);
            fxText(hp.x, hp.y - 40, '+' + v, '#7dff9a');
        }
        if (c.str) {
            const sv = c.str + (bonus ? 1 : 0);
            C.str += sv;
            fxRise(hp.x, hp.y, '#ffb04a', 10);
            fxText(hp.x, hp.y - 40, '+' + sv + ' sức mạnh', '#ffb066');
        }
        if (c.sap)
            onTgt(f => { f.str -= c.sap; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxText(q.x, q.y - 50, '-' + c.sap + ' sức', '#9fd2ff');
            } });
        if (c.sapAll)
            allT(f => { f.str -= c.sapAll; const s = foeSprite(f); if (s) {
                const q = center(s);
                fxText(q.x, q.y - 50, '-' + c.sapAll + ' sức', '#9fd2ff');
            } });
        if (c.regen) {
            C.regen = (C.regen || 0) + c.regen;
            fxRise(hp.x, hp.y, '#7dff9a', 10);
            fxText(hp.x, hp.y - 60, 'Hồi ' + C.regen + '/lượt', '#7dff9a');
        }
        if (c.nextEn) {
            C.nextEn = (C.nextEn || 0) + c.nextEn;
            const q = center($('orb'));
            fxText(q.x, q.y - 40, 'Lượt sau +' + C.nextEn, '#ffe27a');
        }
        if (c.thorns) {
            C.thorns += c.thorns;
            fxRing(hp.x, hp.y, '#8acb6a', 60);
            fxText(hp.x, hp.y - 40, 'Phản đòn ' + C.thorns, '#8acb6a');
        }
        if (c.armor) {
            C.armor += c.armor;
            fxShieldOn(hp.x, hp.y, '#f2c14e');
            fxText(hp.x, hp.y - 40, 'Giáp cứng ' + C.armor, '#f2c14e');
        }
        if (c.self) {
            R.hp = Math.max(1, R.hp - c.self);
            fxText(hp.x, hp.y - 20, '-' + c.self, '#ff6b5e');
        }
        // hại do chính thẻ gây ra (may rủi); miễn nhiễm chặn được
        const selfDebuff = (k, label) => { if (!c[k])
            return; if (C.immune > 0) {
            fxText(hp.x, hp.y - 56, 'Miễn nhiễm', '#fff2b0');
            return;
        } if (k === 'selfWeak')
            C.weak += c.selfWeak;
        else
            C.vuln += c.selfVuln; fxRing(hp.x, hp.y, '#c99bff', 60); fxText(hp.x, hp.y - 40, label, '#c9a0ff'); };
        selfDebuff('selfWeak', 'Yếu đuối ' + (c.selfWeak || ''));
        selfDebuff('selfVuln', 'Lộ sơ hở ' + (c.selfVuln || ''));
        if (c.selfStr) {
            C.str -= c.selfStr;
            fxText(hp.x, hp.y - 40, '-' + c.selfStr + ' sức mạnh', '#c9a0ff');
        }
        if (c.junk)
            addCurse(c.junk);
        if (dn) {
            if (c.db) {
                const v = c.db * dn;
                C.blk += v;
                SFX.blk();
                fxShieldOn(hp.x, hp.y, '#7cc4ff');
                fxText(hp.x, hp.y - 40, '+' + v + ' giáp', '#9fd2ff');
            }
            if (c.dh) {
                const v = c.dh * dn;
                R.hp = Math.min(R.max, R.hp + v);
                SFX.heal();
                fxRise(hp.x, hp.y, '#7dff9a', 14);
                fxText(hp.x, hp.y - 40, '+' + v, '#7dff9a');
            }
            if (c.dStr) {
                C.str += c.dStr * dn;
                fxRise(hp.x, hp.y, '#ffb04a', 10);
                fxText(hp.x, hp.y - 40, '+' + c.dStr * dn + ' sức mạnh', '#ffb066');
            }
            if (c.dBurn)
                onTgt(f => { f.burn += c.dBurn * dn + burnAdd; const sp = foeSprite(f); if (sp) {
                    const q = center(sp);
                    fxFlames(q.x, q.y);
                } });
            if (c.dVuln)
                onTgt(f => { f.vuln += c.dVuln * dn; });
            if (c.dRef && de) {
                const g = Math.min(c.dRef, de);
                C.energy += g;
                const q = center($('orb'));
                fxBurst(q.x, q.y, '#ffe27a', 14, 180, 4);
                fxText(q.x, q.y - 40, '+' + g + ' năng lượng', '#ffe27a');
            }
            if (c.dDraw) {
                gainNl(NL_DRAW * drawCards(c.dDraw * dn));
                SFX.draw();
            }
        }
        if (c.immune) {
            C.immune = Math.max(C.immune, c.immune);
            C.weak = 0;
            C.vuln = 0;
            C.crit = 0;
            fxShieldOn(hp.x, hp.y, '#fff2b0');
            fxRing(hp.x, hp.y, '#fff2b0', 80);
            fxText(hp.x, hp.y - 60, 'Miễn nhiễm ' + C.immune + ' lượt', '#fff2b0');
        }
        if (c.free) {
            C.freeN += c.free;
            const q = center($('orb'));
            fxText(q.x, q.y - 40, 'Lá kế tiếp miễn phí', '#ffe27a');
        }
        if (c.dodge) {
            C.mirror = Math.min(MIRROR_MAX, (C.mirror || 0) + c.dodge);
            fxShieldOn(hp.x, hp.y, '#e8f0ff');
            fxText(hp.x, hp.y - 56, 'Né ' + C.mirror + ' đòn', '#e8f0ff');
        }
        if (c.purge) {
            let n = 0;
            ['hand', 'draw', 'disc'].forEach(k => { const keep = C[k].filter(x => !(CARDS[x.k].curse && !CARDS[x.k].perm)); n += C[k].length - keep.length; C[k] = keep; });
            fxText(hp.x, hp.y - 56, n ? 'Thanh tẩy ' + n + ' lá' : 'Không có lá nguyền', '#fff2b0');
            fxRing(hp.x, hp.y, '#fff2b0', 70);
        }
        if (c.bomb) {
            const b = c.bomb;
            C.bombs.push({ t: b.t, d: b.d, all: !!b.all, tid: tgt ? tgt.id : null, el: c.el });
            fxText(hp.x, hp.y - 56, 'Bom hẹn giờ ' + b.t, '#ffb04a');
            SFX.fire();
        }
        if (c.copy && C.lastCard) {
            const cp = inst(C.lastCard.k, C.lastCard.up || !!c.copyUp, true);
            if (C.hand.length < HMAX)
                C.hand.push(cp);
            else
                C.disc.push(cp);
            fxText(hp.x, hp.y - 70, 'Sao chép ' + CARDS[cp.k].n, '#d8d0c4');
            SFX.draw();
        }
        if (c.redraw) {
            const n = C.hand.length;
            if (n) {
                C.hand.forEach(x => (x.tmp ? C.exh : C.disc).push(x));
                C.hand = [];
            }
            drawCards(n + c.redraw);
            SFX.draw();
            fxText(hp.x, hp.y - 70, 'Xáo bài', '#d8d0c4');
        }
        if (c.gen)
            genCards(c, ci);
        if (c.tutor)
            await tutor(c.tutor);
        if (c.draw) {
            gainNl(NL_DRAW * drawCards(c.draw + (bonus && !c.d && !c.blk ? 1 : 0)));
            SFX.draw();
        }
        if (c.maxhp) {
            R.max += c.maxhp;
            R.hp += c.maxhp;
            fxText(hp.x, hp.y - 60, '+' + c.maxhp + ' máu tối đa', '#7dff9a');
        }
        if (c.gold) {
            R.gold += c.gold;
            SFX.buy();
            fxText(hp.x, hp.y - 60, '+' + c.gold + ' vàng', '#ffe27a');
            updateTop();
        }
        if (c.gone) {
            const k = R.deck.indexOf(ci.src);
            if (k >= 0)
                R.deck.splice(k, 1);
            toast(c.n + ' đã bị loại bỏ vĩnh viễn');
            updateTop();
        }
        if (s0.grow) {
            ci.gb = (ci.gb || 0) + 1;
            const q = center($('heroCv'));
            fxText(q.x + 40, q.y - 70, s0.n + ' mạnh lên!', '#ffe27a');
        }
        curCi = null;
        C.played++;
        if (c.el && c.el !== 'vo' && !C.els.includes(c.el))
            C.els.push(c.el);
        if (!CARDS[ci.k].curse)
            C.lastCard = ci;
        if (hasR('cohieu') && C.played === 3) {
            const v = rv('cohieu', 3, 6);
            C.blk += v;
            const q = center($('heroCv'));
            fxText(q.x, q.y - 60, '+' + v + ' giáp', '#9fd2ff');
        }
        if (hasR('butlong') && c.c >= 3)
            drawCards(rv('butlong', 1, 2));
        let toExh = c.exh || c.gone || ci.tmp || (CARDS[ci.k].curse && !CARDS[ci.k].perm);
        if (toExh && c.exh && !c.gone && !ci.tmp && hasR('chuoihat') && (C.keepExh || 0) < rv('chuoihat', 1, 2)) {
            C.keepExh = (C.keepExh || 0) + 1;
            toExh = false;
            toast('Chuỗi Hạt Gỗ: ' + c.n + ' không bị xoá');
        }
        (toExh ? C.exh : C.disc).push(ci);
        busy = false;
        lastHandKey = '';
        render();
        saveRun();
        if (!alive().length) {
            busy = true;
            await wait(700);
            victory();
        }
        else if (R.hp <= 0) {
            busy = true;
            await wait(500);
            finish(false);
        }
    }
    // lá tạm: không thuộc bộ bài, mất sau khi dùng
    function genCards(c, ci) {
        const el = CARDS[ci.k].el, t = CARDS[ci.k].genT;
        const pool = GENPOOL.filter(k => { const d = CARDS[k]; return t === 'atk' ? isAtkCard(d) : t === 'sup' ? !isAtkCard(d) : t === 'el' ? d.el === el : true; });
        const p = center($('heroCv'));
        let n = 0;
        for (let i = 0; i < c.gen; i++) {
            const nc = inst(pick(pool), false, true);
            if (C.hand.length < HMAX)
                C.hand.push(nc);
            else
                C.disc.push(nc);
            n++;
        }
        if (n) {
            SFX.draw();
            fxText(p.x, p.y - 70, '+' + n + ' lá', '#d8d0c4');
        }
    }
    // chọn lá trong chồng bài rút (hết thì lấy từ chồng bỏ)
    async function tutor(n) {
        for (let k = 0; k < n; k++) {
            if (C.hand.length >= HMAX) {
                toast('Tay bài đã đầy');
                break;
            }
            const pile = C.draw.length ? C.draw : C.disc;
            if (!pile.length) {
                toast('Không còn bài để tìm');
                break;
            }
            let got = null;
            if (window.DB && window.DB.autoPick)
                got = pile.slice().sort((a, b) => stats(b).c - stats(a).c)[0];
            else {
                const list = pile.slice().sort((a, b) => (CARDS[a.k].n > CARDS[b.k].n ? 1 : -1));
                mode = 'busy';
                got = await new Promise(res => openPicker('TÌM BÀI' + (n > 1 ? ' (' + (k + 1) + '/' + n + ')' : ''), 'Chọn 1 lá ' + (pile === C.draw ? 'trong chồng bài rút' : 'trong chồng bài bỏ') + ' để đưa lên tay.', () => true, ci => res(ci), () => res(null), false, list));
                mode = 'battle';
                show(null);
            }
            if (!got)
                break;
            pile.splice(pile.indexOf(got), 1);
            C.hand.push(got);
            SFX.draw();
            lastHandKey = '';
            render();
        }
    }
    // ---------- Lượt kẻ địch ----------
    async function endTurn() {
        if (busy || mode !== 'battle' || C.over)
            return;
        audio();
        busy = true;
        C.sel = -1;
        C.tearSel = null;
        C.last = null;
        C.chain = 0;
        const kept = C.hand.filter(ci => stats(ci).keep && !CARDS[ci.k].curse);
        {
            const els = [...$('hand').children];
            els.forEach((el, i) => { if (!kept.includes(C.hand[i]))
                fxTossCard(el, i, els.length); });
        }
        C.hand.forEach(ci => { if (kept.includes(ci))
            return; const st = stats(ci); if ((CARDS[ci.k].curse && !CARDS[ci.k].perm) || st.eth)
            C.exh.push(ci);
        else
            C.disc.push(ci); });
        C.hand = kept;
        lastHandKey = '';
        render();
        if (C.energy > 0 && R.hp < R.max) {
            const v = Math.min(R.max - R.hp, C.energy * 2), hp = center($('heroCv'));
            R.hp += v;
            SFX.heal();
            fxRise(hp.x, hp.y, '#7dff9a', 10);
            fxText(hp.x, hp.y - 50, '+' + v, '#7dff9a');
            render();
            await wait(450);
        }
        if (hasR('hugao') && C.energy > 0) {
            const v = C.energy * rv('hugao', 3, 5), hp = center($('heroCv'));
            C.blk += v;
            fxShieldOn(hp.x, hp.y, '#e8c898');
            fxText(hp.x, hp.y - 56, '+' + v + ' giáp', '#9fd2ff');
            render();
        }
        SFX.foeTurn();
        banner('LƯỢT KẺ ĐỊCH');
        await wait(450);
        for (const f of C.foes.slice()) {
            if (f.dead)
                continue;
            const fe = foeEl(f), q = fe ? center(fe.querySelector('.sprite')) : { x: 200, y: 200 };
            if (!f.tr.bulwark)
                f.blk = f.tr.shell || 0;
            if (f.tr.regen && f.hp < f.max) {
                const v = Math.min(f.tr.regen, f.max - f.hp);
                f.hp += v;
                fxRise(q.x, q.y, '#7dff9a', 8);
                fxText(q.x, q.y - 40, '+' + v, '#7dff9a');
            }
            if (f.burn > 0) {
                f.hp -= f.burn;
                fxFlames(q.x, q.y);
                fxText(q.x, q.y - 30, '-' + f.burn, '#ff9a3c');
                f.burn = Math.max(0, f.burn - 1);
                f.hit = 1;
                render();
                if (f.hp <= 0) {
                    foeDied(f, q);
                    render();
                    await wait(400);
                    if (R.hp <= 0)
                        break;
                    continue;
                }
                if (fleeCheck(f, q)) {
                    render();
                    await wait(400);
                    continue;
                }
                await wait(250);
            }
            if (f.tr.mend) {
                const ws = alive().filter(o => o.hp < o.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
                if (ws) {
                    const v = Math.min(f.tr.mend, ws.max - ws.hp);
                    ws.hp += v;
                    const we = foeEl(ws);
                    if (we) {
                        const r2 = center(we.querySelector('.sprite'));
                        fxRise(r2.x, r2.y, '#7dff9a', 10);
                        fxText(r2.x, r2.y - 40, '+' + v, '#7dff9a');
                    }
                }
            }
            if (f.tr.grow) {
                f.str += f.tr.grow;
                fxText(q.x, q.y - 50, '+' + f.tr.grow + ' sức', '#ff8a3c');
            }
            if (f.frozen) {
                f.frozen = false;
                SFX.freeze();
                fxText(q.x, q.y - 40, 'Đóng băng!', '#9fe8ff');
                fxBurst(q.x, q.y, '#bff4ff', 12, 140, 3);
                await wait(350);
                f.i++;
                render();
                continue;
            }
            // trùm khiên đá: nghỉ khi vỡ khiên, rồi dựng lại khiên dày hơn
            if (f.tr.bulwark) {
                await wait(260);
                if (f.rest === 2) {
                    f.rest = 1;
                    fxText(q.x, q.y - 40, 'Nghỉ ngơi...', '#c9c9c9');
                    render();
                    await wait(320);
                    continue;
                }
                if (f.rest === 1) {
                    f.rest = 0;
                    f.bw = Math.round(f.bw * 1.15);
                    f.blk = f.bw;
                    SFX.blk();
                    fxShieldOn(q.x, q.y, '#c99556');
                    fxText(q.x, q.y - 40, 'Dựng khiên ' + f.bw, '#e8c27a', true);
                    render();
                    await wait(320);
                    continue;
                }
                if (fe)
                    flashCls(fe, 'lunge');
                await wait(180);
                let v = Math.max(0, f.blk + f.str);
                if (f.weak > 0)
                    v = Math.floor(v * .75);
                if (C.vuln > 0)
                    v = Math.floor(v * 1.5);
                if (C.crit > 0 && v > 0) {
                    v *= 2;
                    C.crit--;
                }
                if (f.blind > 0 && Math.random() < .5) {
                    SFX.whiff();
                    fxText(q.x, q.y - 50, 'Đánh hụt!', '#f0e8a8', true);
                    render();
                    await wait(320);
                    continue;
                }
                const hp = center($('heroCv'));
                fxSlash(hp.x, hp.y, '#ff4a3a', 1);
                hurtMe(v, false, f);
                render();
                await wait(320);
                if (R.hp <= 0)
                    break;
                continue;
            }
            const m = moveOf(f);
            f.i++;
            // trùm tụ lực: bị phá thế thì bỏ đòn mạnh
            if (m.big && f.stag) {
                f.stag = false;
                fxText(q.x, q.y - 40, 'Choáng, mất đòn!', '#7dff9a', true);
                render();
                await wait(400);
                continue;
            }
            f.stag = false;
            await wait(260);
            if (m.k === 'atk') {
                if (fe)
                    flashCls(fe, 'lunge');
                await wait(180);
                for (let h = 0; h < (m.hits || 1); h++) {
                    if (f.blind > 0 && Math.random() < .5) {
                        const hq = center($('heroCv'));
                        SFX.whiff();
                        fxText(q.x, q.y - 50, 'Đánh hụt!', '#f0e8a8', true);
                        fxText(hq.x, hq.y - 30, 'Né được', '#9fd2ff');
                        render();
                        if (m.hits)
                            await wait(170);
                        continue;
                    }
                    let v = Math.max(0, fv(f, m.v) + f.str);
                    if (f.weak > 0)
                        v = Math.floor(v * .75);
                    if (C.vuln > 0)
                        v = Math.floor(v * 1.5);
                    const hp = center($('heroCv'));
                    fxSlash(hp.x, hp.y, '#ff4a3a', 1);
                    if (C.crit > 0 && v > 0) {
                        v *= 2;
                        C.crit--;
                        fxText(hp.x, hp.y - 70, 'CHÍ MẠNG!', '#ff4a3a', true);
                    }
                    hurtMe(v, false, f);
                    debuffMe(Object.assign({}, m, { curse: 0 }), true);
                    render();
                    if (R.hp <= 0)
                        break;
                    if (m.hits)
                        await wait(170);
                }
                if (m.curse)
                    debuffMe({ curse: m.curse });
            }
            else if (m.k === 'blk') {
                const v = fv(f, m.v);
                f.blk += v;
                SFX.blk();
                fxShieldOn(q.x, q.y, '#7cc4ff');
                fxText(q.x, q.y - 40, '+' + v + ' giáp', '#9fd2ff');
            }
            else if (m.k === 'buff') {
                SFX.power();
                f.str += m.str || 0;
                if (m.blk)
                    f.blk += fv(f, m.blk);
                fxRise(q.x, q.y, '#ff8a3c', 12);
                fxText(q.x, q.y - 40, '+' + (m.str || 0) + ' sức mạnh', '#ffb066');
            }
            else if (m.k === 'deb')
                debuffMe(m);
            else if (m.k === 'charge') {
                SFX.power();
                f.chg = fv(f, f.tr.charge || 25);
                f.chgT = 0;
                f.stag = false;
                fxRise(q.x, q.y, '#7cc4ff', 18);
                fxText(q.x, q.y - 40, 'Tụ lực!', '#9fd2ff', true);
            }
            else if (m.k === 'summon') {
                if (alive().length < 3) {
                    spawn(m.u, 1);
                    SFX.summon();
                    fxRing(q.x, q.y, '#c99bff', 80);
                    fxText(q.x, q.y - 40, 'Triệu hồi!', '#c9a0ff');
                }
            }
            render();
            await wait(320);
            if (R.hp <= 0)
                break;
        }
        if (R.hp <= 0) {
            await wait(500);
            return finish(false);
        }
        if (!alive().length) {
            await wait(400);
            return victory();
        }
        for (const f of C.foes) {
            if (f.weak > 0)
                f.weak--;
            if (f.vuln > 0)
                f.vuln--;
            if (f.blind > 0)
                f.blind--;
            if (f.markT > 0 && --f.markT === 0)
                f.mark = 0;
            if (f.chg > 0 && moveOf(f).big !== 1)
                f.chg = 0;
        }
        // bom hẹn giờ nổ
        if (C.bombs.length) {
            const bs = C.bombs;
            C.bombs = [];
            for (const b of bs) {
                if (--b.t > 0) {
                    C.bombs.push(b);
                    continue;
                }
                banner('BOM NỔ!');
                SFX.boom();
                const tl = b.all ? alive() : (alive().find(x => x.id === b.tid) ? [alive().find(x => x.id === b.tid)] : (alive().length ? [pick(alive())] : []));
                for (const f of tl) {
                    const sp = foeSprite(f);
                    if (sp) {
                        const q = center(sp);
                        fxBurst(q.x, q.y, '#ff9a3a', 30, 340, 7);
                        fxFlames(q.x, q.y);
                        fxRing(q.x, q.y, '#ffb04a', 90);
                        fxRing(q.x, q.y, '#fff2b0', 50);
                        flashCls($('field'), 'shake');
                    }
                    hurtFoe(f, b.d, false, b.el, true);
                    render();
                    await wait(300);
                }
            }
            if (!alive().length) {
                await wait(400);
                return victory();
            }
        }
        if (C.weak > 0)
            C.weak--;
        if (C.vuln > 0)
            C.vuln--;
        if (C.immune > 0)
            C.immune--;
        startTurn(false);
    }
    // hiệu ứng có hại lên mình (miễn nhiễm thì chặn hết)
    function debuffMe(m, quiet) {
        if (!(m.weak || m.vuln || m.crit || m.curse))
            return;
        const hp = center($('heroCv'));
        if (!quiet)
            SFX.curse();
        if (C.immune > 0) {
            fxText(hp.x, hp.y - 56, 'Miễn nhiễm', '#fff2b0');
            fxShieldOn(hp.x, hp.y, '#fff2b0');
            return;
        }
        if (m.weak)
            C.weak += m.weak;
        if (m.vuln)
            C.vuln += m.vuln;
        if (m.crit)
            C.crit += m.crit;
        if (!quiet || m.crit) {
            fxRing(hp.x, hp.y, m.crit ? '#ff4a3a' : '#c99bff', 70);
            fxText(hp.x, hp.y - 40, m.crit ? 'Lộ điểm yếu!' : 'Yếu đuối đi', m.crit ? '#ff8a7a' : '#c9a0ff');
        }
        if (m.curse)
            addCurse(m.curse);
    }
    // lá nguyền quái nhét vào chồng bài bỏ: Mê hoặc (không dùng được) hoặc một lá nguyền thường dùng được
    const CURSE_MIX = ['mehoac', 'mehoac', 'mehoac', 'nbongma', 'nhonma', 'nloinguyen', 'nmatma'];
    function addCurse(n) { const nm = []; for (let i = 0; i < n; i++) {
        const k = pick(CURSE_MIX);
        C.disc.push(inst(k));
        nm.push(CARDS[k].n);
    } const p = center($('bEnd')); fxText(p.x, p.y - 30, n === 1 ? '+1 ' + nm[0] : '+' + n + ' lá nguyền', '#c9a0ff'); }
    // ---------- Phần thưởng ----------
    function cardChoices(n, rare) { const out = [], pool = shuffle(POOL.slice()); for (const k of pool) {
        if (out.length >= n)
            break;
        if (CARDS[k].r < 2 || Math.random() < (rare ? .8 : .38))
            out.push(k);
    } while (out.length < n) {
        const k = pick(POOL);
        if (!out.includes(k))
            out.push(k);
    } return out; }
    // boss: được cả cổ vật hiếm; nơi khác chỉ cổ vật thường/quý
    const relicChoices = (n, rare) => shuffle(Object.keys(RELICS).filter(k => !R.relics.includes(k) && (rare || RELICS[k].r < 2) && !(R.lost || []).includes(k))).slice(0, n);
    const relicPrice = k => [110, 150, 210][RELICS[k].r] + rint(20);
    function victory() {
        if (!C || C.over)
            return;
        if (R.hp <= 0)
            return finish(false); // chết cùng lúc với địch cuối (nổ...) vẫn tính thua
        C.over = true;
        SFX.win();
        banner('CHIẾN THẮNG');
        const t = C.node.t, g0 = t === 'boss' ? 70 : t === 'elite' ? 35 : 14 + rint(8), g = Math.round(g0 * (1 + rv('tuiv', .5, 1)));
        R.gold += g;
        if (hasR('bau') && R.hp < R.max / 2)
            R.hp = Math.min(R.max, R.hp + rv('bau', 10, 18));
        R.hp = Math.min(R.max, R.hp + rv('moc', 5, 9) + rv('nieucom', 4, 6) + Math.round(R.max * rv('amthuoc', .06, .1)));
        if (t === 'boss')
            R.hp = Math.min(R.max, R.hp + Math.round(R.max * .35));
        R.at = { t: 'reward', k: t };
        mode = 'busy';
        saveRun();
        updateTop();
        setTimeout(() => { SFX.coin(); toast('+' + g + ' vàng'); rewards(t); }, 650);
    }
    function rewards(t) {
        const steps = [];
        if (t === 'elite' || t === 'boss')
            steps.push(done => relicReward(t === 'boss' ? 3 : 2, done, t === 'boss'));
        steps.push(done => cardReward(t, done));
        mode = 'busy';
        let i = 0;
        const go = () => { const s = steps[i++]; if (s)
            s(go);
        else
            stageDone(); };
        go();
    }
    const RTIER = ['', 'Quý', 'Hiếm'];
    function relicHTML(k, price, off, showUp) { const r = RELICS[k], up = upR(k) || showUp; return `<button class="relicBtn${off ? ' off' : ''}${up ? ' up' : ''} rt${r.r}" data-k="${k}"><canvas></canvas><span><div class="tt">${r.n}${up ? '<b class="rplus">+</b>' : ''}${r.r ? `<i class="rtag">${RTIER[r.r]}</i>` : ''}</div><div class="ds">${showUp ? `<s class="old">${r.d}</s> ${r.u}` : rDesc(k)}</div></span>${price != null ? `<span class="pr">${ic('coin')} ${price}</span>` : ''}</button>`; }
    function paintRelics(box) { box.querySelectorAll('.relicBtn').forEach(b => iconCanvas(b.querySelector('canvas'), RELICS[b.dataset.k].g, RELICS[b.dataset.k].col)); }
    function relicReward(n, done, rare) {
        const ks = relicChoices(n, rare);
        if (!ks.length)
            return done();
        $('rwH').textContent = 'CỔ VẬT';
        $('rwTxt').innerHTML = 'Chọn <b>một cổ vật</b>, có tác dụng suốt hành trình.';
        $('picks').innerHTML = ks.map(k => relicHTML(k)).join('');
        show('reward');
        $('bSkip').style.display = '';
        paintRelics($('picks'));
        [...$('picks').children].forEach(b => b.onclick = () => { addRelic(b.dataset.k); done(); });
        $('bSkip').onclick = () => done();
    }
    function cardReward(t, done) {
        const ks = cardChoices(3 + rv('cuon', 1, 2), t !== 'fight');
        $('rwH').textContent = 'CHỌN BÀI';
        $('rwTxt').innerHTML = 'Thêm <b>một lá</b> vào bộ bài, hoặc bỏ qua để giữ bộ bài gọn.';
        $('picks').innerHTML = `<div class="cardRow">${ks.map(k => cardHTML(inst(k), { big: 1 })).join('')}</div>`;
        show('reward');
        $('bSkip').style.display = '';
        [...$('picks').querySelectorAll('.card')].forEach(b => b.onclick = () => { R.deck.push(inst(b.dataset.k)); SFX.buy(); done(); });
        $('bSkip').onclick = () => done();
    }
    function addRelic(k) { R.relics.push(k); if (k === 'com') {
        R.max += 14;
        R.hp += 14;
    } if (k === 'buctho') {
        R.max += 10;
        R.hp += 10;
    } toast(RELICS[k].n + ': ' + RELICS[k].d); updateTop(); }
    // nâng cấp cổ vật: mỗi cơ hội chỉ nâng 1 món
    function upgradeRelic(k) { R.rup = R.rup || []; if (R.rup.includes(k))
        return; R.rup.push(k); if (k === 'com') {
        R.max += 10;
        R.hp += 10;
    } if (k === 'buctho') {
        R.max += 8;
        R.hp += 8;
    } SFX.buy(); toast(RELICS[k].n + '+: ' + RELICS[k].u); updateTop(); }
    const upgradable = () => R.relics.filter(k => !upR(k));
    function openRelicUp(title, cap, onDone, onBack) {
        $('ruList').innerHTML = upgradable().map(k => relicHTML(k, null, false, true)).join('');
        paintRelics($('ruList'));
        [...$('ruList').children].forEach(b => b.onclick = () => { upgradeRelic(b.dataset.k); onDone(); });
        $('ruH').textContent = title;
        $('ruTxt').textContent = cap;
        $('bRuBack').onclick = onBack;
        show('relicUp');
    }
    function finish(win) {
        if (!R)
            return;
        mode = 'over';
        busy = true;
        if (C)
            C.over = true;
        win ? SFX.win() : SFX.lose();
        const sc = R.stage, rec = sc > store.best;
        if (rec) {
            store.best = sc;
            save();
        }
        clearRun();
        $('oTitle').textContent = win ? 'ĐẠI THẮNG' : 'THẤT BẠI';
        $('oWhy').textContent = win ? 'Thạch Sanh đã trừ diệt yêu quái, cứu công chúa!' : 'Thạch Sanh gục ngã ở tầng ' + (R.stage + 1) + '.';
        $('oBig').textContent = sc;
        $('oGold').textContent = R.gold;
        $('oDeck').textContent = R.deck.length;
        $('oBest').textContent = store.best;
        $('oNew').style.display = rec && sc > 0 ? 'block' : 'none';
        if (window.Scores && sc > 0) {
            try {
                Scores.submit('dauba', sc);
            }
            catch (e) { }
        }
        setTimeout(() => { if (mode === 'over')
            show('over'); }, 700);
    }
    // ---------- Lửa trại / chợ / kỳ ngộ ----------
    $('bHeal').onclick = () => { R.hp = Math.min(R.max, R.hp + Math.round(R.max * (.3 + rv('chieu', .15, .25) + rv('nieucom', .1, .15)))); SFX.heal(); toast('Đã hồi máu'); stageDone(); };
    $('bUpg').onclick = () => openPicker('NÂNG CẤP', 'Chọn một lá bài để nâng cấp.', c => !c.up && !CARDS[c.k].curse, ci => { ci.up = true; SFX.buy(); toast('Đã nâng cấp ' + CARDS[ci.k].n); if (hasR('nieucom'))
        R.hp = Math.min(R.max, R.hp + Math.round(R.max * rv('nieucom', .1, .15))); stageDone(); }, () => show('rest'), true);
    function openShop() {
        mode = 'busy';
        $('shopH').textContent = 'CHỢ PHIÊN';
        $('shopRelic').style.display = '';
        $('shopCards').className = 'cardRow shop';
        if (hasR('heo')) {
            const v = Math.min(rv('heo', 30, 50), Math.round(R.gold * rv('heo', .1, .15)));
            if (v > 0) {
                R.gold += v;
                toast('Heo Đất: +' + v + ' vàng lãi');
                updateTop();
            }
        }
        const cs = shuffle(POOL.slice()).slice(0, 3 + rv('sapcho', 1, 2)), rels = relicChoices(upR('sapcho') ? 2 : 1);
        const items = cs.map(k => ({ k, p: gp(35 + CARDS[k].r * 25 + CARDS[k].c * 5 + rint(10)), sold: false })), rps = rels.map(k => gp(relicPrice(k)));
        const draw = () => {
            $('shopTxt').innerHTML = 'Vàng của bạn: <b>' + ic('coin') + ' ' + R.gold + '</b>';
            $('shopCards').innerHTML = items.map(it => cardHTML(inst(it.k), { big: 1, price: it.sold ? 'Đã bán' : it.p, off: it.sold || R.gold < it.p })).join('');
            [...$('shopCards').children].forEach((b, i) => b.onclick = () => { const it = items[i]; if (it.sold || R.gold < it.p)
                return; R.gold -= it.p; it.sold = true; R.deck.push(inst(it.k)); SFX.buy(); updateTop(); draw(); });
            $('shopRelic').innerHTML = rels.map((k, i) => relicHTML(k, R.relics.includes(k) ? 'Đã bán' : rps[i], R.gold < rps[i] || R.relics.includes(k))).join('');
            paintRelics($('shopRelic'));
            [...$('shopRelic').children].forEach((rb, i) => rb.onclick = () => { const k = rels[i]; if (R.gold < rps[i] || R.relics.includes(k))
                return; R.gold -= rps[i]; addRelic(k); SFX.buy(); draw(); });
            const rc = gp(R.rmCost);
            $('bShopRm').innerHTML = 'BỎ MỘT LÁ BÀI · ' + ic('coin') + ' ' + rc;
            $('bShopRm').disabled = R.gold < rc || R.deck.length <= 5;
        };
        $('bShopRm').onclick = () => { const rc = gp(R.rmCost); if (R.gold < rc || R.deck.length <= 5)
            return; openPicker('BỎ BÀI', 'Bỏ lá bài yếu cho bộ bài gọn (tốn ' + rc + ' vàng).', () => true, ci => { R.gold -= rc; R.rmCost += 20; R.deck.splice(R.deck.indexOf(ci), 1); SFX.buy(); updateTop(); draw(); show('shop'); }, () => show('shop')); };
        $('bShopLeave').onclick = () => stageDone();
        draw();
        show('shop');
    }
    // cửa hàng bí ẩn: 5 cổ vật chưa có (kể cả cổ vật hiếm) + nâng cấp tối đa 1 cổ vật
    function openMystery() {
        mode = 'busy';
        R.at.ks = R.at.ks || relicChoices(5, true);
        const rels = R.at.ks;
        // bài Độc bản: 2 lá ngẫu nhiên, giá cố định theo năng lượng (lưu cùng lượt ghé để thoát ra vào không đổi)
        R.at.sc = R.at.sc || shuffle(SPOOL.slice()).slice(0, 2);
        R.at.ss = R.at.ss || R.at.sc.map(() => 0);
        R.at.spp = R.at.spp || R.at.sc.map(k => 110 + CARDS[k].c * 30 + rint(10));
        saveRun();
        const rps = R.at.ps = R.at.ps || rels.map(k => relicPrice(k) + 15);
        const upC = 90;
        $('shopH').textContent = 'CỬA HÀNG BÍ ẨN';
        $('shopCards').className = 'cardRow shop';
        $('shopRelic').style.display = '';
        const draw = () => {
            $('shopTxt').innerHTML = 'Vàng của bạn: <b>' + ic('coin') + ' ' + R.gold + '</b>';
            $('shopCards').innerHTML = R.at.sc.map((k, i) => cardHTML(inst(k), { big: 1, price: R.at.ss[i] ? 'Đã bán' : gp(R.at.spp[i]), off: R.at.ss[i] || R.gold < gp(R.at.spp[i]) })).join('');
            [...$('shopCards').children].forEach((b, i) => b.onclick = () => { const p = gp(R.at.spp[i]); if (R.at.ss[i] || R.gold < p)
                return; R.gold -= p; R.at.ss[i] = 1; R.deck.push(inst(R.at.sc[i])); SFX.buy(); saveRun(); updateTop(); draw(); });
            $('shopRelic').innerHTML = rels.map((k, i) => relicHTML(k, R.relics.includes(k) ? 'Đã bán' : gp(rps[i]), R.gold < gp(rps[i]) || R.relics.includes(k))).join('');
            paintRelics($('shopRelic'));
            [...$('shopRelic').children].forEach((rb, i) => rb.onclick = () => { const k = rels[i], p = gp(rps[i]); if (R.gold < p || R.relics.includes(k))
                return; R.gold -= p; addRelic(k); SFX.buy(); saveRun(); draw(); });
            const pc = gp(upC), can = !R.at.up && upgradable().length && R.gold >= pc;
            $('bShopRm').innerHTML = R.at.up ? 'ĐÃ NÂNG CẤP CỔ VẬT' : 'NÂNG CẤP 1 CỔ VẬT · ' + ic('coin') + ' ' + pc;
            $('bShopRm').disabled = !can;
        };
        $('bShopRm').onclick = () => {
            const pc = gp(upC);
            if (R.at.up || !upgradable().length || R.gold < pc)
                return;
            openRelicUp('NÂNG CẤP CỔ VẬT', 'Chọn 1 cổ vật để nâng cấp (' + pc + ' vàng). Mỗi lần ghé chỉ nâng được 1 món.', () => { R.gold -= pc; R.at.up = 1; saveRun(); updateTop(); draw(); show('shop'); }, () => show('shop'));
        };
        $('bShopLeave').onclick = () => stageDone();
        draw();
        show('shop');
    }
    // sự kiện hiếm: nâng cấp cổ vật miễn phí
    function rareEvent(h, t, g, col, alt) {
        mode = 'busy';
        const can = upgradable().length > 0;
        $('evH').textContent = h;
        $('evTxt').textContent = t + (can ? '' : ' Tiếc là bạn chưa có cổ vật nào để nâng cấp.');
        const opts = [[can ? 'Nâng cấp 1 cổ vật' : 'Nhận 1 cổ vật ngẫu nhiên', () => { if (!can) {
                    const k = relicChoices(1)[0];
                    if (k)
                        addRelic(k);
                    updateTop();
                    return stageDone();
                } openRelicUp('NÂNG CẤP CỔ VẬT', 'Chọn 1 cổ vật để nâng cấp miễn phí.', () => stageDone(), () => show('event')); }], alt];
        $('evOpts').innerHTML = opts.map((o, i) => `<button class="sbtn${i ? ' alt' : ''}">${o[0]}</button>`).join('');
        show('event');
        iconCanvas($('evArt'), g, col, '#2a140a');
        [...$('evOpts').children].forEach((b, i) => b.onclick = () => opts[i][1]());
    }
    const openShrine = () => rareEvent('ĐỀN THIÊNG', 'Thần núi hiện ra giữa khói trầm, muốn ban phước cho người dũng cảm.', 'mandala', '#ffe27a', ['Cầu an: hồi đầy máu', () => { R.hp = R.max; SFX.heal(); updateTop(); stageDone(); }]);
    // nhận 1 lá bài Độc bản ngẫu nhiên (ưu tiên lá chưa có trong bộ bài)
    const giveSp = () => { const have = new Set(R.deck.map(c => c.k)), fresh = SPOOL.filter(k => !have.has(k)), k = pick(fresh.length ? fresh : SPOOL); R.deck.push(inst(k)); SFX.buy(); toast('Nhận bài Độc bản: ' + CARDS[k].n); return k; };
    const EVENTS = [
        { g: 'lotus', col: '#ffe9a0', h: 'ÔNG BỤT HIỆN LÊN', t: 'Ông Bụt mỉm cười: "Con muốn ta giúp gì?"', o: [['Hồi 24 máu', () => { R.hp = Math.min(R.max, R.hp + 24); SFX.heal(); }], ['Tăng 10 máu tối đa', () => { R.max += 10; R.hp += 10; SFX.heal(); }]] },
        { g: 'bag', col: '#e8c870', h: 'RƯƠNG CŨ BÊN ĐƯỜNG', t: 'Một chiếc rương cũ, có vẻ có bẫy.', o: [['Mở rương (mất 9 máu, được 55 vàng)', () => { R.hp = Math.max(1, R.hp - 9); R.gold += 55; SFX.buy(); }], ['Bỏ đi', () => { }]] },
        { g: 'hammer', col: '#ffb04a', h: 'LÒ RÈN BỎ HOANG', t: 'Một lò rèn còn đỏ lửa giữa rừng.', o: [['Nâng cấp một lá bài', 'upg'], ['Bỏ một lá bài', 'rm']] },
        { g: 'ask', col: '#c9a0ff', h: 'ÔNG LÃO CỜ BẠC', t: 'Ông lão chào: "Cược 30 vàng, thắng được gấp đôi!"', o: [['Cược 30 vàng (50% thắng)', () => { if (R.gold >= 30) {
                        if (Math.random() < .5) {
                            R.gold += 30;
                            toast('Thắng! +30 vàng');
                        }
                        else {
                            R.gold -= 30;
                            toast('Thua 30 vàng');
                        }
                    }
                    else
                        toast('Không đủ vàng'); }], ['Từ chối', () => { }]] },
        { g: 'drop', col: '#7cc4ff', h: 'GIẾNG ƯỚC', t: 'Một chiếc giếng cổ, đáy lấp lánh tiền xu.', o: [[() => 'Ném ' + gp(30) + ' vàng (60% nhận cổ vật)', () => { if (R.gold < gp(30))
                        return toast('Không đủ vàng'), false; R.gold -= gp(30); const k = relicChoices(1)[0]; if (k && Math.random() < .6)
                        addRelic(k);
                    else
                        toast('Giếng im lặng...'); }], ['Đi tiếp', () => { }]] },
        { g: 'bowl', col: '#9fe8c8', h: 'THẦY LANG', t: 'Thầy lang bày thuốc bên vệ đường.', o: [[() => 'Trả ' + gp(25) + ' vàng, hồi 40% máu', () => { if (R.gold < gp(25))
                        return toast('Không đủ vàng'), false; R.gold -= gp(25); R.hp = Math.min(R.max, R.hp + Math.round(R.max * .4)); SFX.heal(); }], [() => 'Mua bùa: ' + gp(15) + ' vàng nhận lá Bùa hộ mệnh', () => { if (R.gold < gp(15))
                        return toast('Không đủ vàng'), false; R.gold -= gp(15); R.deck.push(inst('buaho')); SFX.buy(); }]] },
        { g: 'coin', col: '#ffe27a', h: 'LÃO ĂN MÀY', t: 'Ông lão rách rưới chìa tay xin chút tiền.', o: [[() => 'Cho ' + gp(20) + ' vàng (nhận 1 lá bài hiếm)', () => { if (R.gold < gp(20))
                        return toast('Không đủ vàng'), false; R.gold -= gp(20); const k = pick(POOL.filter(x => CARDS[x].r === 2)); R.deck.push(inst(k)); toast('Ông lão tặng ' + CARDS[k].n); }], ['Lờ đi', () => { }]] },
        { g: 'drum', col: '#c9a0ff', h: 'ĐỀN HOANG', t: 'Trên bệ thờ phủ bụi có một cổ vật sáng lấp lánh.', o: [['Lấy cổ vật (nhận 1 lá Mê hoặc vĩnh viễn)', () => { const k = relicChoices(1)[0]; if (k)
                        addRelic(k); R.deck.push(inst('mehoac')); }], ['Thắp hương rồi đi (hồi 10 máu)', () => { R.hp = Math.min(R.max, R.hp + 10); SFX.heal(); }]] },
        { g: 'mushroom', col: '#ff9a7a', h: 'CÂY QUẢ LẠ', t: 'Một cây lạ trĩu quả đỏ mọng.', o: [['Ăn thử (50%: +8 máu tối đa, 50%: mất 8 máu)', () => { if (Math.random() < .5) {
                        R.max += 8;
                        R.hp += 8;
                        toast('Ngon! +8 máu tối đa');
                    }
                    else {
                        R.hp = Math.max(1, R.hp - 8);
                        toast('Đau bụng! -8 máu');
                    } }], ['Bỏ qua', () => { }]] },
        { g: 'bow', col: '#e8c870', h: 'THỢ SĂN', t: 'Người thợ săn muốn mua lại một lá bài của bạn.', o: [['Bán 1 lá bài lấy 40 vàng', 'sell'], ['Từ chối', () => { }]] },
        { g: 'fist', col: '#ffb04a', h: 'VÕ ĐƯỜNG', t: 'Một lão võ sư mời bạn vào luyện tập.', o: [['Luyện tập: nâng cấp 2 lá ngẫu nhiên (mất 6 máu)', () => { const ok = shuffle(R.deck.filter(c => !c.up && !CARDS[c.k].curse)).slice(0, 2); ok.forEach(c => c.up = true); R.hp = Math.max(1, R.hp - 6); toast(ok.length ? 'Đã nâng cấp ' + ok.map(c => CARDS[c.k].n).join(', ') : 'Không còn lá để nâng cấp'); }], ['Học riêng: chọn 1 lá nâng cấp (35 vàng)', 'upgpay']] },
        { g: 'spring', col: '#7cc4ff', h: 'HỒ TIÊN', t: 'Mặt hồ trong vắt phản chiếu bộ bài của bạn.', o: [['Nhân bản 1 lá bài', 'dup'], ['Tắm hồ: hồi 15 máu', () => { R.hp = Math.min(R.max, R.hp + 15); SFX.heal(); }]] },
        { g: 'mountain', col: '#c99556', h: 'LẠC ĐƯỜNG', t: 'Sương mù dày đặc, bạn lạc giữa núi rừng.', o: [['Băng rừng (mất 7 máu)', () => { R.hp = Math.max(1, R.hp - 7); }], [() => 'Thuê người dẫn đường (mất ' + gp(20) + ' vàng, nếu đủ)', () => { if (R.gold >= gp(20))
                        R.gold -= gp(20);
                    else
                        R.hp = Math.max(1, R.hp - 7); }]] },
        { g: 'lotus', col: '#ffe9a0', h: 'CHÙA CỔ', t: 'Sư thầy mời bạn vào gột rửa tâm trí.', o: [['Gột rửa: bỏ 1 lá bài', 'purge'], ['Ngồi thiền: +5 máu tối đa', () => { R.max += 5; R.hp += 5; }]] },
        { g: 'brokenchain', col: '#b8b0a4', h: 'NHÀ TÙ BỎ HOANG', t: 'Cánh cửa sắt gỉ hé mở, bên trong lấp lánh vàng và những sợi xiềng rỉ máu.', o: [['Phá xiềng lấy vàng: +70 vàng, nhận lá nguyền Xiềng xích', () => { R.gold += 70; R.deck.push(inst('nxieng')); SFX.buy(); toast('Nhận Xiềng xích'); }], ['Rời đi', () => { }]] },
        { g: 'bloodmoon', col: '#ff9a8a', h: 'LỜI THỀ ĐÊM TRĂNG', t: 'Một bóng người dưới trăng đề nghị: thề bằng máu để nhận một món quà.', o: [['Thề máu: nhận 1 lá hiếm, nhận lá nguyền Lời thề máu', () => { const k = pick(POOL.filter(x => CARDS[x].r === 2)); R.deck.push(inst(k)); R.deck.push(inst('nthemau')); SFX.buy(); toast('Nhận ' + CARDS[k].n + ' và Lời thề máu'); }], ['Cười khẩy rồi đi (hồi 6 máu)', () => { R.hp = Math.min(R.max, R.hp + 6); SFX.heal(); }]] },
        { g: 'coin', col: '#ffe27a', h: 'MỎ VÀNG BỎ HOANG', t: 'Hầm mỏ tối om, vàng còn vương vãi nhưng không khí nặng nề.', o: [['Đào vàng: +80 vàng, nhận lá nguyền Gánh nặng', () => { R.gold += 80; R.deck.push(inst('ganhnang')); SFX.buy(); toast('Nhận Gánh nặng'); }], ['Rời đi', () => { }]] },
        { g: 'spring', col: '#9fd2ff', h: 'SUỐI MA', t: 'Dòng suối lạnh buốt, uống vào thấy khỏe hẳn nhưng người rã rời.', o: [['Uống nước: +12 máu tối đa, nhận lá nguyền Suy kiệt', () => { R.max += 12; R.hp += 12; R.deck.push(inst('suykiet')); SFX.heal(); toast('Nhận Suy kiệt'); }], ['Rửa mặt: hồi 8 máu', () => { R.hp = Math.min(R.max, R.hp + 8); }]] },
        { g: 'sword', col: '#e8dcc0', h: 'KIẾM CẮM TRONG ĐÁ', t: 'Thanh kiếm cổ cắm sâu trong đá, quanh đó đầy bùa chú.', o: [['Rút kiếm: nhận 1 lá hiếm đã nâng cấp và lá Gánh nặng', () => { const k = pick(POOL.filter(x => CARDS[x].r === 2)); R.deck.push(inst(k, true)); R.deck.push(inst('ganhnang')); toast('Nhận ' + CARDS[k].n + '+ và Gánh nặng'); }], ['Bỏ qua', () => { }]] },
        { g: 'ask', col: '#c9a0ff', h: 'THẦN CỜ', t: 'Thần cờ mời bạn đánh một ván: thắng được cổ vật, thua thì mang nguyền.', o: [['Đánh cờ (50%: nhận cổ vật, 50%: nhận Suy kiệt)', () => { const k = relicChoices(1)[0]; if (k && Math.random() < .5)
                        addRelic(k);
                    else {
                        R.deck.push(inst('suykiet'));
                        toast('Thua! Nhận Suy kiệt');
                    } }], ['Từ chối', () => { }]] },
        { g: 'lotus', col: '#fff2b0', h: 'THẦY PHÁP', t: 'Thầy pháp đi ngang, nhìn bộ bài của bạn mà lắc đầu.', o: [[() => 'Giải nguyền: bỏ hết lá nguyền (' + gp(40) + ' vàng)', () => { const n = R.deck.filter(c => CARDS[c.k].curse).length; if (!n)
                        return toast('Bộ bài không có lá nguyền'), false; if (R.gold < gp(40))
                        return toast('Không đủ vàng'), false; R.gold -= gp(40); R.deck = R.deck.filter(c => !CARDS[c.k].curse); toast('Đã bỏ ' + n + ' lá nguyền'); }], ['Xin bùa: nhận lá Bùa trừ tà', () => { R.deck.push(inst('buatruta')); }]] },
        { g: 'bag', col: '#ffd25a', h: 'HANG BÁU BÍ MẬT', t: 'Sau thác nước có một hang kín ánh vàng, nhưng lối vào đầy chông.', o: [['Vào hang (mất 12 máu, nhận 1 lá Độc bản)', () => { if (R.hp <= 12)
                        return toast('Máu quá thấp'), false; R.hp -= 12; giveSp(); }], ['Bỏ đi', () => { }]] },
        { g: 'lotus', col: '#ffe9a0', h: 'TIÊN ÔNG GIÁNG TRẦN', t: 'Một tiên ông chống gậy mỉm cười nhìn bộ bài của bạn.', o: [[() => 'Dâng ' + gp(70) + ' vàng (nhận 1 lá Độc bản)', () => { if (R.gold < gp(70))
                        return toast('Không đủ vàng'), false; R.gold -= gp(70); giveSp(); }], ['Cúi chào rồi đi', () => { }]] },
        { g: 'ask', col: '#c9a0ff', h: 'LỮ KHÁCH ĐỔI BÀI', t: 'Lữ khách bí ẩn muốn đổi một lá bài của bạn lấy một lá bài độc bản.', o: [['Đổi: bỏ 1 lá, nhận 1 lá Độc bản', 'swapsp'], ['Từ chối', () => { }]] },
        { g: 'tree', col: '#7dff9a', h: 'GỐC ĐA NGHÌN NĂM', t: 'Thần cây cho bạn chọn một món quà.', o: [['Nhận 1 lá bài hiếm ngẫu nhiên', () => { const k = pick(POOL.filter(x => CARDS[x].r === 2)); R.deck.push(inst(k)); toast('Nhận ' + CARDS[k].n); }], ['Hồi 12 máu', () => { R.hp = Math.min(R.max, R.hp + 12); }]] },
    ];
    function openEvent(n) {
        if (n && n.rare)
            return rareEvent('LÒ LUYỆN BẢO VẬT', 'Một lão thợ rèn tiên nhân mời bạn đặt cổ vật vào lò luyện ngàn năm.', 'furnace', '#ff8a3a', ['Từ chối, nhận 40 vàng', () => { R.gold += 40; SFX.buy(); updateTop(); stageDone(); }]);
        mode = 'busy';
        const ev = pick(EVENTS);
        $('evH').textContent = ev.h;
        $('evTxt').textContent = ev.t;
        $('evOpts').innerHTML = ev.o.map((o, i) => `<button class="sbtn${i ? ' alt' : ''}" data-i="${i}">${typeof o[0] === 'function' ? o[0]() : o[0]}</button>`).join('');
        show('event');
        iconCanvas($('evArt'), ev.g, ev.col, '#2a140a');
        [...$('evOpts').children].forEach((b, i) => b.onclick = () => {
            const a = ev.o[i][1];
            if (a === 'upg')
                return openPicker('NÂNG CẤP', 'Chọn một lá bài để nâng cấp.', c => !c.up && !CARDS[c.k].curse, ci => { ci.up = true; SFX.buy(); stageDone(); }, () => show('event'), true);
            if (a === 'upgpay') {
                const pc = gp(35);
                if (R.gold < pc)
                    return toast('Không đủ ' + pc + ' vàng');
                return openPicker('NÂNG CẤP', 'Chọn một lá bài để nâng cấp (' + pc + ' vàng).', c => !c.up && !CARDS[c.k].curse, ci => { R.gold -= pc; ci.up = true; SFX.buy(); updateTop(); stageDone(); }, () => show('event'), true);
            }
            if (a === 'swapsp')
                return openPicker('ĐỔI BÀI', 'Chọn một lá bài để đổi lấy bài Độc bản.', c => R.deck.length > 5 && !CARDS[c.k].curse, ci => { R.deck.splice(R.deck.indexOf(ci), 1); giveSp(); updateTop(); stageDone(); }, () => show('event'));
            if (a === 'sell')
                return openPicker('BÁN BÀI', 'Chọn một lá bài để bán lấy 40 vàng.', c => R.deck.length > 5 && !CARDS[c.k].curse, ci => { R.deck.splice(R.deck.indexOf(ci), 1); R.gold += 40; SFX.buy(); updateTop(); stageDone(); }, () => show('event'));
            if (a === 'dup')
                return openPicker('NHÂN BẢN', 'Chọn một lá bài để nhân đôi.', c => !CARDS[c.k].curse && !CARDS[c.k].sp, ci => { R.deck.push(inst(ci.k, ci.up)); SFX.buy(); toast('Thêm 1 lá ' + stats(ci).n); updateTop(); stageDone(); }, () => show('event'));
            if (a === 'purge')
                return openPicker('GỘT RỬA', 'Chọn một lá Mê hoặc hoặc lá bất kỳ để bỏ.', () => R.deck.length > 5, ci => { R.deck.splice(R.deck.indexOf(ci), 1); stageDone(); }, () => show('event'));
            if (a === 'rm')
                return openPicker('BỎ BÀI', 'Chọn một lá bài để bỏ.', () => R.deck.length > 5, ci => { R.deck.splice(R.deck.indexOf(ci), 1); stageDone(); }, () => show('event'));
            if (a() === false)
                return;
            updateTop();
            stageDone();
        });
    }
    function openPicker(title, cap, filter, onPick, onClose, upg, own) {
        $('pkH').textContent = title;
        $('lcap').textContent = cap;
        const list = own || (upg ? R.deck.filter(filter) : R.deck);
        $('list').innerHTML = list.map((ci, i) => cardHTML(ci, { off: !filter(ci) })).join('') || `<p class="rule" style="grid-column:1/-1">${upg ? 'Không còn lá bài nào để nâng cấp.' : 'Không có lá bài nào.'}</p>`;
        [...$('list').children].forEach((b, i) => {
            const ci = list[i];
            b.onclick = () => {
                const s = stats(ci), u = upg && !ci.up ? stats({ k: ci.k, up: true }) : null;
                const cs = v => s.dr ? ' · Kích hoạt khi rút' : s.curse && !s.use ? '' : ' · ' + (s.xc ? 'X' : v) + ' năng lượng' + (nlNeed(s) ? ' · ' + nlNeed(s) + ' nội lực' : '');
                const info = u ? `<b>${s.n}</b> → <b class="upv">${u.n}</b> · ${EN[s.el]} · ${u.c !== s.c ? `<s class="old">${s.c}</s> → <span class="upv">${u.c}</span>` : s.xc ? 'X' : s.c} năng lượng${nlNeed(u) !== nlNeed(s) ? ` · <s class="old">${nlNeed(s)}</s> → <span class="upv">${nlNeed(u)}</span> nội lực` : nlNeed(s) ? ' · ' + nlNeed(s) + ' nội lực' : ''}<br>${descUp(ci)}` : `<b>${s.n}</b> · ${s.curse ? 'Bài nguyền' : EN[s.el]}${cs(s.c)}<br>${desc(ci)}`;
                if (!onPick) {
                    $('lcap').innerHTML = info;
                    return;
                }
                if (!filter(ci)) {
                    toast('Không chọn được lá này');
                    return;
                }
                if (b.classList.contains('pk')) {
                    onPick(ci);
                    return;
                }
                [...$('list').children].forEach(x => x.classList.remove('pk'));
                b.classList.add('pk');
                $('lcap').innerHTML = info + '<br><b>Chạm lần nữa để chọn.</b>';
            };
        });
        $('bPkClose').onclick = () => { onClose && onClose(); };
        show('picker');
    }
    // ================= HIỂN THỊ =================
    const NLI = '<svg class="nli" viewBox="0 0 24 24"><use href="#nlSym"/></svg>';
    function cardHTML(ci, o) {
        o = o || {};
        const c = stats(ci);
        const dead = c.curse && !c.use, cost = c.dr ? '✦' : dead ? '✕' : c.xc ? 'X' : (o.hand && C && C.freeN > 0 ? 0 : c.c);
        const nlc = o.hand && C ? nlCostOf(c) : nlNeed(c);
        return `<button class="card ${c.curse ? 'curse' : c.el}${c.dr ? ' dr' : ''}${c.sp ? ' sp' : ''}${ci.tmp ? ' tmp' : ''}${o.off ? ' off' : ''}${o.cls || ''}" data-k="${ci.k}" data-up="${ci.up ? 1 : 0}"${o.style ? ` style="${o.style}"` : ''}>
      <span class="cost ${c.dr ? 'cdr' : 'c' + (dead ? 0 : c.c)}">${cost}</span>${nlc ? `<span class="nlc" title="Nội lực">${NLI}<b>${nlc}</b></span>` : ''}${dead ? '' : tagsOf(c, o.pv)}<img class="art" src="${cardArt(c.g, c.el)}" alt="">
      <span class="nm">${c.n}</span>${o.big ? `<span class="ds">${desc(ci)}</span>` : ''}${o.price != null ? `<span class="pr">${typeof o.price === 'number' ? ic('coin') + ' ' + o.price : o.price}</span>` : ''}</button>`;
    }
    // nhãn đen chữ trắng: chỉ cho tấn công, phòng thủ, hồi máu
    function tagsOf(c, pv) {
        const t = [];
        if (c.dr) { // bài kích hoạt khi rút: hiện số hồi máu / giáp / sát thương sẽ nhận ngay khi rút
            [['d', 'swd'], ['blk', 'shd'], ['heal', 'hrt']].forEach(([k, i]) => { if (c.dr[k])
                t.push(`<span class="tg">${c.dr[k]}${ic(i, 'fl')}</span>`); });
            return t.length ? `<span class="tags">${t.join('')}</span>` : '';
        }
        // chỉ số phụ thuộc số kẻ địch / số lá trên tay / lá bị xé thì hiện "?"
        if (c.luck) { // may rủi: hiện khoảng thấp đến cao
            const rg = k => { const a = c.luck.lo[k] || 0, b = c.luck.hi[k] || 0; if (!a && !b)
                return ''; const lo = Math.min(a, b), hi = Math.max(a, b); return lo === hi ? lo : lo + '–' + hi; };
            const dv = rg('d'), bv = rg('blk'), hv = rg('heal');
            if (dv)
                t.push(`<span class="tg">${dv}${ic('swd', 'fl')}</span>`);
            if (bv)
                t.push(`<span class="tg">${bv}${ic('shd', 'fl')}</span>`);
            if (hv)
                t.push(`<span class="tg">${hv}${ic('hrt', 'fl')}</span>`);
            return t.length ? `<span class="tags">${t.join('')}</span>` : '';
        }
        if (c.rr || c.rx) { // ngẫu nhiên: hiện khoảng chỉ số, hoặc "?" nếu tuỳ hiệu ứng
            const val = k => c.rr && c.rr[k] ? ((c[k] || 0) + c.rr[k][0]) + '–' + ((c[k] || 0) + c.rr[k][1]) : c.rx && c.rx.some(x => x[k]) ? '?' : c[k] || '';
            [['d', 'swd'], ['blk', 'shd'], ['heal', 'hrt']].forEach(([k, i]) => { const v = val(k); if (v !== '')
                t.push(`<span class="tg">${v}${ic(i, 'fl')}</span>`); });
            return t.length ? `<span class="tags">${t.join('')}</span>` : '';
        }
        const qa = !!(c.perHand || c.perFoe || c.solo || c.tearR || c.tearP || c.dd || c.ddE || c.perPlay || c.perEl || c.perGold || c.perExh || c.lowHp || c.fin || c.eatVuln), qb = !!(c.blkHand || c.blkFoe || c.blkSolo || c.blkEl || c.db), qh = !!(c.healFoe || c.dh);
        if (isAtkCard(c)) {
            const v = qa ? '?' : pv && pv.t === 'd' ? (c.d ? c.d + (C ? C.str || 0 : 0) : pv.v) : (c.d || 0), m = pv && pv.t === 'd' ? pv.m : 1;
            if (qa || v || c.d)
                t.push(`<span class="tg${!qa && m > 1 ? ' up' : !qa && m < 1 ? ' dn' : ''}">${v}${c.xc ? '×X' : c.hits ? '×' + c.hits : ''}${!qa && pv && pv.tear ? '+' : ''}${ic('swd', 'fl')}</span>`);
        }
        if (c.blk)
            t.push(`<span class="tg">${qb ? '?' : c.xc ? c.blk + '×X' : pv && pv.bv != null ? pv.bv : c.blk}${ic('shd', 'fl')}</span>`);
        if (c.heal)
            t.push(`<span class="tg">${qh ? '?' : c.xc ? c.heal + '×X' : c.heal}${ic('hrt', 'fl')}</span>`);
        if (c.me && c.me.blk && !c.blk)
            t.push(`<span class="tg me">${c.me.blk}${ic('shd', 'fl')}</span>`);
        if (c.me && c.me.heal && !c.heal)
            t.push(`<span class="tg me">${c.me.heal}${ic('hrt', 'fl')}</span>`);
        return t.length ? `<span class="tags">${t.join('')}</span>` : '';
    }
    function bwAtk(f) { let v = Math.max(0, f.blk + f.str); if (f.weak > 0)
        v = Math.floor(v * .75); if (C.vuln > 0)
        v = Math.floor(v * 1.5); if (C.crit > 0)
        v *= 2; return v; }
    function intentOf(f) {
        if (f.frozen)
            return `<span class="f">${ic('snow')}</span>`;
        if (f.tr.bulwark)
            return f.rest === 2 ? `<span class="d">${ic('zz')}</span>` : f.rest === 1 ? `<span class="b">${ic('blk')}</span>${Math.round(f.bw * 1.15)}` : `<span class="a">${ic('atk')}</span>${bwAtk(f)}`;
        const m = moveOf(f);
        if (m.big && f.stag)
            return `<span class="f">${ic('zz')}</span>`;
        if (m.k === 'atk') {
            let v = Math.max(0, fv(f, m.v) + f.str);
            if (f.weak > 0)
                v = Math.floor(v * .75);
            if (C.vuln > 0)
                v = Math.floor(v * 1.5);
            if (C.crit > 0)
                v *= 2;
            return `<span class="a">${ic('atk')}</span>${v}${m.hits ? '×' + m.hits : ''}${m.big && f.chg > 0 ? `<span class="d">${ic('bomb')}${Math.max(0, f.chg - (f.chgT || 0))}</span>` : ''}${m.weak ? `<span class="d">${ic('weak')}</span>` : ''}${m.curse ? `<span class="d">${ic('curse')}</span>` : ''}`;
        }
        if (m.k === 'blk')
            return `<span class="b">${ic('blk')}</span>${fv(f, m.v)}`;
        if (m.k === 'buff')
            return `<span class="u">${ic('up')}</span>${m.blk ? `<span class="b">${ic('blk')}</span>` : ''}`;
        if (m.k === 'summon')
            return `<span class="d">${ic('horn')}</span>`;
        if (m.k === 'charge')
            return `<span class="u">${ic('bomb')}</span>`;
        return `<span class="d">${ic(m.crit ? 'crit' : 'deb')}</span>${m.curse ? `<span class="d">${ic('curse')}</span>` : ''}`;
    }
    function intentTxt(f) {
        if (f.frozen)
            return 'Bị đóng băng, bỏ lượt tới.';
        if (f.tr.bulwark)
            return f.rest === 2 ? 'Vỡ khiên, đang nghỉ ngơi. Đánh mạnh ngay!' : f.rest === 1 ? 'Sắp dựng lại khiên dày hơn.' : 'Sắp tấn công bằng đúng số giáp đang có. Phá giáp để giảm sát thương.';
        const m = moveOf(f);
        if (m.big && f.stag)
            return 'Đã bị phá thế, lượt tới mất đòn.';
        if (m.k === 'atk')
            return (m.big && f.chg > 0 ? 'Đang tụ lực! Gây thêm ' + Math.max(0, f.chg - (f.chgT || 0)) + ' sát thương lên nó trong lượt này để phá thế. ' : '') + 'Sắp tấn công' + (m.hits ? ' ' + m.hits + ' lần' : '') + (m.weak ? ', làm yếu bạn' : '') + (m.curse ? ', nhét bài Mê hoặc' : '') + '.';
        if (m.k === 'blk')
            return 'Sắp phòng thủ.';
        if (m.k === 'buff')
            return 'Sắp tăng sức mạnh.';
        if (m.k === 'summon')
            return 'Sắp triệu hồi đồng bọn.';
        if (m.k === 'charge')
            return 'Sắp tụ lực cho một đòn rất mạnh.';
        if (m.crit)
            return 'Sắp nhắm điểm yếu của bạn: ' + m.crit + ' đòn tới trúng bạn là chí mạng ×2.';
        return 'Sắp làm yếu bạn' + (m.curse ? ' và nhét bài nguyền' : '') + '.';
    }
    function chips(o, isMe) {
        const a = [];
        if (o.str)
            a.push(`<span class="cp" style="color:${o.str < 0 ? '#c9a0ff' : '#7dff9a'}">${ic('str')}${o.str}</span>`);
        if (o.weak > 0)
            a.push(`<span class="cp" style="color:#c9a0ff">${ic('weak')}${o.weak}</span>`);
        if (o.vuln > 0)
            a.push(`<span class="cp" style="color:#c9a0ff">${ic('vuln')}${o.vuln}</span>`);
        if (o.burn > 0)
            a.push(`<span class="cp" style="color:#c9a0ff">${ic('fire')}${o.burn}</span>`);
        if (o.crit > 0)
            a.push(`<span class="cp" style="color:#c9a0ff">${ic('crit')}${o.crit}</span>`);
        if (o.blind > 0)
            a.push(`<span class="cp" style="color:#f0e8a8">${ic('blind')}${o.blind}</span>`);
        if (o.mark > 0)
            a.push(`<span class="cp" style="color:#ffb070">${ic('mark')}${o.mark}</span>`);
        if (isMe && o.immune > 0)
            a.push(`<span class="cp" style="color:#7dff9a">${ic('imm')}${o.immune}</span>`);
        if (isMe && o.thorns)
            a.push(`<span class="cp" style="color:#7dff9a">${ic('thorn')}${o.thorns}</span>`);
        if (isMe && o.armor)
            a.push(`<span class="cp" style="color:#7dff9a">${ic('armor')}${o.armor}</span>`);
        if (isMe && o.regen)
            a.push(`<span class="cp" style="color:#7dff9a">${ic('regen')}${o.regen}</span>`);
        if (isMe && o.mirror > 0)
            a.push(`<span class="cp" style="color:#bfe0ff">${ic('dodge')}${o.mirror}</span>`);
        if (isMe && o.nextEn)
            a.push(`<span class="cp" style="color:#7dff9a">+${o.nextEn}⚡</span>`);
        return a.join('');
    }
    function traitChip(f, k) { const t = TRAITS[k](f.tr[k]), v = f.tr[k]; return `<span class="cp tr" style="color:#7dff9a">${ic(t[0])}${k === 'resist' ? `<span style="color:${EC[v]}">${EH[v]}</span>` : typeof v === 'number' && v > 1 && k !== 'bulwark' && k !== 'charge' ? v : ''}</span>`; }
    function traitChips(f) { return Object.keys(f.tr).map(k => traitChip(f, k)).join(''); }
    function updateTop() {
        if (!R)
            return;
        $('trailTop').innerHTML = trailHTML(false);
        $('cGold').innerHTML = ic('coin') + R.gold;
        $('bDeck').innerHTML = ic('deck') + R.deck.length;
        $('nRelic').textContent = 'CỔ VẬT ' + R.relics.length;
        if (!updateTop.ic) {
            updateTop.ic = 1;
            iconCanvas($('relicCv'), 'drum', '#f2c14e', '#2a140d');
        }
    }
    function wheelHTML() {
        const nx = C && C.last ? SINH[C.last] : null;
        return ['moc', 'hoa', 'tho', 'kim', 'thuy'].map((e, i) => (i ? '<span class="ar">›</span>' : '') + seal(e, (C && C.last === e ? 'on' : '') + (nx === e ? ' nx' : ''))).join('') +
            (C && C.chain > 0 ? `<span class="bn">Chuỗi ×${C.chain}</span>` : nx ? `<span class="bn">Tiếp ${EN[nx]} +${bonusPer() * (C.chain + 1)}</span>` : '');
    }
    let drawRect = { x: innerWidth - 40, y: innerHeight - 140 };
    const handSeen = new WeakSet();
    let lastHandKey = '', lastFoeKey = '', lastTopRelics = '';
    function render(deal) {
        if (!C)
            return;
        const tgt = curTarget();
        // kẻ địch: dựng khung một lần, sau đó chỉ cập nhật chữ số
        const fk = C.foes.map(f => f.id).join(',');
        if (fk !== lastFoeKey) {
            lastFoeKey = fk;
            $('foes').innerHTML = C.foes.map(f => {
                const d = FOES[f.k];
                return `<div class="foe${d.boss ? ' boss' : d.elite ? ' big' : ''}" id="foe${f.id}" data-i="${f.id}"><div class="intent"></div><canvas class="sprite"></canvas>
          <div class="fname">${seal(d.el)}${d.n}</div><div class="hp"><u></u><i></i><b></b></div><div class="chips"></div></div>`;
            }).join('');
            [...$('foes').children].forEach(el => el.onclick = () => { const f = C.foes.find(x => x.id === +el.dataset.i); if (f && !f.dead && !busy) {
                C.target = f.id;
                C.sel = -1;
                render();
                showFoeInfo(f);
            } });
        }
        for (const f of C.foes) {
            const el = foeEl(f);
            if (!el)
                continue;
            el.classList.toggle('dead', f.dead);
            el.classList.toggle('sel', !!(tgt && tgt.id === f.id && alive().length > 1));
            el.querySelector('.intent').innerHTML = f.dead ? '' : intentOf(f);
            const hp = el.querySelector('.hp');
            hp.querySelector('i').style.width = Math.max(0, f.hp / f.max * 100) + '%';
            hp.querySelector('u').style.width = Math.max(0, f.hp / f.max * 100) + '%';
            hp.querySelector('b').textContent = f.hp + '/' + f.max;
            hp.classList.toggle('blkd', f.blk > 0);
            el.querySelector('.chips').innerHTML = (f.blk > 0 ? `<span class="cp" style="color:#7dff9a">${ic('blk')}${f.blk}</span>` : '') + traitChips(f) + chips(f);
        }
        // mình
        const ph = $('pHp');
        ph.querySelector('i').style.width = Math.max(0, R.hp / R.max * 100) + '%';
        ph.querySelector('u').style.width = Math.max(0, R.hp / R.max * 100) + '%';
        ph.querySelector('b').textContent = R.hp + '/' + R.max;
        $('pBlk').innerHTML = C.blk > 0 ? ic('blk') + ' ' + C.blk : '';
        $('pBlk').classList.toggle('on', C.blk > 0);
        $('pSt').innerHTML = chips({ str: C.str, weak: C.weak, vuln: C.vuln, crit: C.crit, immune: C.immune, thorns: C.thorns, armor: C.armor, regen: C.regen, nextEn: C.nextEn, mirror: C.mirror }, true);
        $('wheel').innerHTML = wheelHTML();
        nlInit();
        $('nlV').textContent = C.nl;
        $('nlM').textContent = '/' + C.nlMax;
        $('nlBox').classList.toggle('low', C.nl < 5);
        $('nlBox').classList.toggle('full', C.nl >= C.nlMax);
        {
            const bi = $('bombInd'), bh = C.bombs.map(b => `<span class="bm" title="Bom hẹn giờ">${ic('bomb')}${b.t} lượt · ${b.d}${b.all ? ' mọi địch' : ''}</span>`).join('');
            if (bi.dataset.h !== bh) {
                bi.dataset.h = bh;
                bi.innerHTML = bh;
            }
        }
        $('draw1').disabled = busy || C.over || (C.energy < (C.freeDraw > 0 ? 0 : 1)) || C.hand.length >= HMAX;
        $('draw1').classList.toggle('used', !!C.drew);
        $('draw1').querySelector('.cost').textContent = C.freeDraw > 0 ? '0' : '1';
        // dòng thông tin
        if (C.tearSel != null && C.hand[C.tearSel]) {
            const c = stats(C.hand[C.tearSel]);
            if (c.disc)
                setInfo(`<div><b>${c.n}</b>: chọn <b>một lá khác</b> trên tay để <span class="xoa">Bỏ bài</span>. Lá bị bỏ xuống chồng bài bỏ, quay lại bộ bài khi xáo bài.<br>Chạm lại ${c.n} để hủy.</div>`);
            else
                setInfo(`<div><b>${c.n}</b>: chọn <b>một lá khác</b> trên tay để xé (+${c.tearP} sát thương mỗi năng lượng của lá bị xé).<br>Chạm lại ${c.n} để hủy. Lá bị xé sẽ trở lại sau trận.</div>`);
        }
        else if (C.sel >= 0 && C.hand[C.sel]) {
            const ci = C.hand[C.sel], c = stats(ci), b = sinhBonus(c);
            let x = '';
            if (b && !c.curse && !c.dr)
                x += ` <span class="g">Tương sinh +${b}!</span>`;
            if (tgt && (c.d || c.dmgBlock || c.dmgBurn)) {
                const m = elMul(c.el, tgt);
                if (m > 1)
                    x += ' <span class="k">Khắc ×1,5</span>';
                else if (m < 1)
                    x += ' <span class="x">Bị khắc ×0,75</span>';
                if (tgt.tr.armor && !c.pierce)
                    x += ` <span class="x">-${tgt.tr.armor} giáp cứng</span>`;
                if (m === 0)
                    x += ` <span class="x">Địch kháng ${EN[c.el]}!</span>`;
                if (tgt.tr.thorns)
                    x += ` <span class="x">bị phản ${tgt.tr.thorns}</span>`;
            }
            if (c.me)
                x += ' <span class="g">(chạm Thạch Sanh để dùng cho bản thân)</span>';
            if (c.dr)
                x += ' Không đánh được, chiếm một chỗ trên tay đến hết lượt.';
            setInfo(`<div><b>${c.n}</b> · ${c.dr ? EN[c.el] + ' · Kích hoạt khi rút' : c.curse ? 'Bài nguyền' + (c.use ? ' · ' + c.c + ' năng lượng' : '') : EN[c.el] + ' · ' + (c.xc ? 'X' : c.c) + ' năng lượng' + (nlCostOf(c) ? ' · ' + nlCostOf(c) + ' nội lực' + (nlCostOf(c) > C.nl ? ' <span class="x">(không đủ)</span>' : '') : '')}<br>${desc(ci)}${x}</div>`);
        }
        else if (!$('info').dataset.foe)
            setInfo(C.last ? `Vừa đánh <b>${EN[C.last]}</b>, đánh tiếp <b>${EN[SINH[C.last]]}</b> để tương sinh.` : 'Chạm bài để xem, chạm lần nữa để đánh. Chạm quái để xem đặc tính.');
        if (C.sel >= 0)
            delete $('info').dataset.foe;
        // tay bài
        const key = C.hand.map(h => h.k + (h.up ? '+' : '') + (h.gb || '')).join(',') + '|' + C.sel + '|' + C.tearSel + '|' + C.foes.length + '|' + R.hp + '|' + C.energy + '|' + C.nl + '|' + C.freeN + '|' + C.last + '|' + C.chain + '|' + C.target + '|' + C.foes.map(f => f.hp + ':' + f.vuln + ':' + f.burn + ':' + f.crit + ':' + f.blk + ':' + f.dead).join('/') + '|' + C.blk + '|' + C.str + '|' + C.weak;
        {
            const r = $('draw1').getBoundingClientRect();
            if (r.width)
                drawRect = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }
        if (key !== lastHandKey || deal) {
            lastHandKey = key;
            $('hand').innerHTML = C.hand.map((ci, i) => {
                const c = stats(ci), pv = previewOf(ci, tgt);
                const hv = pv || {};
                if (c.blk && !c.curse && !c.xc)
                    hv.bv = blkVal(c, Math.max(0, C.hand.length - 1), isAtkCard(c) ? 0 : sinhBonus(c));
                return cardHTML(ci, { pv: hv, hand: 1, cls: (C.sel === i || C.tearSel === i ? ' sel' : '') + (C.tearSel != null && C.tearSel !== i ? ' tearing' : '') + (c.gone ? ' gone' : '') + (!deadCard(c) && (costOf(c) > C.energy || (c.xc && C.energy < 1)) ? ' no' : '') + (!deadCard(c) && nlCostOf(c) > C.nl ? ' nonl' : '') + (!c.curse && !c.dr && sinhBonus(c) && costOf(c) <= C.energy && nlCostOf(c) <= C.nl ? ' sinh' : '') });
            }).join('');
            let nn = 0;
            [...$('hand').children].forEach((el, i) => {
                el.onclick = () => tapCard(i);
                const ci = C.hand[i];
                if (!ci || handSeen.has(ci))
                    return;
                handSeen.add(ci);
                const r = el.getBoundingClientRect(), dx = drawRect.x - (r.left + r.width / 2), dy = drawRect.y - (r.top + r.height / 2), d = nn++ * 90;
                if (el.animate)
                    el.animate([{ transform: `translate(${dx}px,${dy}px) rotate(18deg) scale(.45)`, opacity: 0, offset: 0 }, { opacity: 1, offset: .25 }, { transform: 'translate(0,-14px) rotate(-3deg) scale(1.06)', offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: d, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
                setTimeout(() => { SFX.draw(); fxBurst(drawRect.x, drawRect.y, '#f2c14e', 6, 140, 3); }, d);
            });
        }
        $('bEnd').disabled = busy || C.over;
    }
    // mô tả các trạng thái đang có trên quái: sức mạnh, giáp, yếu đuối, lộ sơ hở, điểm yếu, bỏng, đóng băng
    function statusLines(f) {
        const out = [], row = (icon, col, num, title, txt) => out.push(`<span class="cp tr" style="color:${col}">${ic(icon)}${num}</span> ${title}: ${txt}`);
        if (f.frozen)
            row('snow', '#9fe8ff', '', 'Đóng băng', 'bỏ lượt tới.');
        if (f.str)
            row('str', f.str > 0 ? '#7dff9a' : '#c9a0ff', f.str, 'Sức mạnh', f.str > 0 ? 'đòn tấn công gây thêm ' + f.str + '.' : 'đòn tấn công gây ít hơn ' + Math.abs(f.str) + '.');
        if (f.blk > 0)
            row('blk', '#9fd2ff', f.blk, 'Giáp', 'chặn ' + f.blk + ' sát thương tới.');
        if (f.weak > 0)
            row('weak', '#c9a0ff', f.weak, 'Yếu đuối', 'còn ' + f.weak + ' lượt, đòn tấn công còn 75%.');
        if (f.vuln > 0)
            row('vuln', '#c9a0ff', f.vuln, 'Lộ sơ hở', 'còn ' + f.vuln + ' lượt, nhận thêm 50% sát thương.');
        if (f.crit > 0)
            row('crit', '#c9a0ff', f.crit, 'Điểm yếu', 'đòn tới gây chí mạng ×2, dùng hết ' + f.crit + ' lần.');
        if (f.burn > 0)
            row('fire', '#ff9a3c', f.burn, 'Bỏng', 'đầu lượt mất ' + f.burn + ' máu, rồi giảm 1.');
        return out;
    }
    function showFoeInfo(f) {
        const d = FOES[f.k], tr = Object.keys(f.tr).map(k => traitChip(f, k) + ' ' + TRAITS[k](f.tr[k])[2]).concat(statusLines(f));
        $('info').dataset.foe = '1';
        setInfo(`<div><b>${d.n}</b> · ${EN[d.el]} · ${intentTxt(f)}${tr.length ? '<br>' + tr.join('<br>') : ''}</div>`);
        setTimeout(() => { delete $('info').dataset.foe; }, 4000);
    }
    function setInfo(h) { const el = $('info'); if (el._h === h)
        return; el._h = h; el.innerHTML = h; autoS(el); }
    // chữ dài bị cắt: tự cuộn lên xuống chậm
    function autoS(el) {
        if (!el)
            return;
        let w = el.firstElementChild;
        if (!w || el.children.length !== 1 || !w.classList.contains('asi')) {
            w = document.createElement('div');
            w.className = 'asi';
            while (el.firstChild)
                w.appendChild(el.firstChild);
            el.appendChild(w);
        }
        w.classList.remove('go');
        el.classList.remove('aov');
        requestAnimationFrame(() => { const dy = w.offsetHeight - el.clientHeight; if (dy > 2) {
            el.classList.add('aov');
            w.style.setProperty('--dy', -(dy + 2) + 'px');
            w.style.setProperty('--t', (1.6 + dy / 14).toFixed(1) + 's');
            w.classList.add('go');
        } });
    }
    function autoAll(root) { (root || document).querySelectorAll('.cardRow .card .ds, #lcap, .relicBtn .ds').forEach(autoS); }
    new MutationObserver(() => { clearTimeout(autoAll.t); autoAll.t = setTimeout(() => autoAll(), 60); }).observe(document.body, { childList: true, subtree: true });
    function flashCls(el, cls) { if (!el)
        return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
    function banner(t) { const b = $('turnBan'); b.querySelector('span').textContent = t; flashCls(b, 'show'); }
    function toast(t) { const el = $('toast'); el.textContent = String(t).replace(/<[^>]+>/g, ''); el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 1900); }
    function show(id) {
        for (const s of document.querySelectorAll('.ov'))
            s.classList.toggle('show', s.id === id);
        $('menu').classList.toggle('show', id === 'menu');
        // Đang đánh (không có lớp phủ nào) thì cất nút Trang chủ nổi để không đè nút tạm dừng; vào Tạm nghỉ là nút hiện lại.
        document.body.classList.toggle('dau-tran', id == null);
    }
    // ================= LUẬT, NÚT =================
    $('cycSinh').innerHTML = ['moc', 'hoa', 'tho', 'kim', 'thuy', 'moc'].map((e, i) => (i ? '<span class="ar">→</span>' : '') + seal(e)).join('');
    $('cycKhac').innerHTML = ['moc', 'tho', 'thuy', 'hoa', 'kim', 'moc'].map((e, i) => (i ? '<span class="ar">⇢</span>' : '') + seal(e)).join('');
    $('bPause').innerHTML = ic('pause');
    $('bHelp').innerHTML = ic('help');
    let rulesBack = 'menu';
    function openRules() { rulesBack = mode === 'battle' ? 'battle' : 'menu'; if (mode === 'battle')
        mode = 'pause'; show('rules'); }
    $('bHelp').onclick = openRules;
    $('bHelp2').onclick = openRules;
    $('bRulesOk').onclick = () => { if (rulesBack === 'battle') {
        mode = 'battle';
        show(null);
    }
    else
        show('menu'); };
    $('bDeck').onclick = () => { if (!R || mode !== 'battle' || busy)
        return; mode = 'busy'; openPicker('BỘ BÀI (' + R.deck.length + ')', 'Chạm một lá để xem mô tả.', () => true, null, () => { mode = 'battle'; show(null); }); };
    $('bEnd').onclick = endTurn;
    let relicBack = null;
    $('bRelic').onclick = () => {
        if (!R || busy || mode !== 'battle')
            return;
        mode = 'pause';
        relicBack = 'battle';
        $('relicTxt').innerHTML = R.relics.length ? 'Bạn đang có <b>' + R.relics.length + '</b> cổ vật, tác dụng suốt hành trình.' : 'Chưa có cổ vật nào. Thắng <b>tinh anh</b>, <b>trùm</b> hoặc mua ở <b>chợ phiên</b> để nhận.';
        $('relicList').innerHTML = R.relics.map(k => relicHTML(k)).join('');
        show('relicOv');
        paintRelics($('relicList'));
    };
    $('bRelicClose').onclick = () => { if (relicBack === 'battle') {
        mode = 'battle';
        show(null);
    } };
    $('draw1').onclick = drawOne;
    $('hero').onclick = () => { if (busy || mode !== 'battle' || !C || C.over || C.sel < 0)
        return; const ci = C.hand[C.sel]; if (!ci)
        return; const c = stats(ci); if (!c.me)
        return; if (c.c > C.energy)
        return toast('Không đủ năng lượng'); nlInit(); if (nlCostOf(c) > C.nl)
        return toast('Không đủ nội lực (cần ' + nlCostOf(c) + ')'); playCard(C.sel, null, 'me'); };
    $('bPlay').onclick = () => { audio(); if (loadRun() && !confirm('Bắt đầu hành trình mới? Tiến độ đang lưu sẽ bị xóa.'))
        return; newRun(); };
    $('bCont').onclick = () => { audio(); resumeRun(); };
    function toMenu() {
        if (mode !== 'over') {
            const m = mode;
            if (m === 'pause')
                mode = 'battle';
            saveRun();
        }
        if (C)
            C.over = true;
        C = null;
        R = null;
        mode = 'menu';
        busy = false;
        const sv = loadRun();
        $('bCont').style.display = sv ? '' : 'none';
        $('bCont').textContent = sv ? 'TIẾP TỤC · TẦNG ' + (sv.R.stage + 1) : 'TIẾP TỤC';
        $('bPlay').textContent = sv ? 'HÀNH TRÌNH MỚI' : 'LÊN ĐƯỜNG';
        $('bPlay').classList.toggle('dark', !!sv);
        $('mBest').textContent = store.best > 0 ? 'Kỷ lục: ' + store.best + ' tầng' : '';
        show('menu');
    }
    $('bQuit').onclick = toMenu;
    $('bMenu').onclick = toMenu;
    $('bPause').onclick = () => { if (mode === 'battle') {
        show('pause');
        mode = 'pause';
    } };
    $('bResume').onclick = () => { if (mode === 'pause') {
        mode = 'battle';
        show(null);
    } };
    document.addEventListener('visibilitychange', () => { if (!document.hidden)
        return; if (mode === 'battle' && !busy) {
        saveRun();
        show('pause');
        mode = 'pause';
    }
    else if (R && mode !== 'menu' && mode !== 'over')
        saveRun(); });
    window.addEventListener('pagehide', () => { if (R && mode !== 'menu' && mode !== 'over') {
        const m = mode;
        if (m === 'pause')
            mode = 'battle';
        saveRun();
        mode = m;
    } });
    function syncSnd() { $('bSnd').innerHTML = ic(store.snd ? 'snd' : 'mute'); if (window.BGM)
        BGM.setOn(store.snd, true); }
    $('bSnd').onclick = () => { store.snd = !store.snd; save(); syncSnd(); audio(); };
    // ================= VÒNG LẶP VẼ =================
    let lastT = performance.now();
    // trạng thái trên thân quái: đóng băng phủ lớp băng xanh, đang bỏng thì tàn lửa bốc lên
    function drawStatus(cv, f, t) {
        if (!f.frozen && !(f.burn > 0))
            return;
        const px = cv.width;
        if (!px)
            return;
        const c = cv.getContext('2d');
        c.save();
        c.setTransform(px / 200, 0, 0, px / 200, 0, 0);
        c.filter = 'none';
        if (f.frozen) {
            c.globalCompositeOperation = 'source-atop';
            c.globalAlpha = .38 + .06 * Math.sin(t * 3);
            c.fillStyle = '#9fe4ff';
            c.fillRect(0, 0, 200, 200);
            c.globalCompositeOperation = 'source-over';
            c.globalAlpha = .9;
            c.fillStyle = '#e6fbff';
            c.strokeStyle = '#3a9ccc';
            c.lineWidth = 2;
            for (let i = 0; i < 5; i++) {
                const x = 52 + i * 24, h = 14 + (i * 7) % 12;
                c.beginPath();
                c.moveTo(x - 7, 190);
                c.lineTo(x, 190 - h);
                c.lineTo(x + 7, 190);
                c.closePath();
                c.fill();
                c.stroke();
            }
            const sp = (t * 1.4) % 1;
            c.globalAlpha = 1 - sp;
            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(70 + 60 * Math.sin(t * .9), 60 + 70 * sp, 2.4, 0, TAU);
            c.fill();
        }
        if (f.burn > 0) {
            c.globalCompositeOperation = 'source-over';
            const n = Math.min(10, 3 + Math.floor(f.burn / 3));
            for (let i = 0; i < n; i++) {
                const k = (t * (.55 + i % 3 * .15) + i / n) % 1, x = 60 + ((i * 37) % 80) + Math.sin(t * 3 + i) * 6, y = 185 - k * 120;
                c.globalAlpha = (1 - k) * .9;
                c.fillStyle = i % 3 ? '#ff8a2a' : '#ffe27a';
                c.shadowColor = '#ff6a1a';
                c.shadowBlur = 8;
                c.beginPath();
                c.arc(x, y, 3.2 * (1 - k * .6), 0, TAU);
                c.fill();
            }
        }
        c.restore();
    }
    function frame(now) {
        requestAnimationFrame(frame);
        const dt = Math.min(.05, (now - lastT) / 1000);
        lastT = now;
        const t = now / 1000;
        if ($('menu').classList.contains('show'))
            drawMenu(t);
        else {
            drawBg(t);
            drawOrb(t);
            drawSprite($('heroCv'), 'hero', t, 0);
            if (C)
                for (const f of C.foes) {
                    const s = foeSprite(f);
                    if (s && !(f.dead && f.hit <= 0)) {
                        drawSprite(s, FOES[f.k].a, t + f.id * 1.7, f.hit, FOES[f.k].hue);
                        if (!f.dead)
                            drawStatus(s, f, t + f.id * 1.7);
                        f.hit = Math.max(0, f.hit - dt * 5);
                    }
                }
            drawBack($('draw1Cv'), t);
        }
        if ($('rest').classList.contains('show'))
            drawCamp($('restArt'), t);
        fxStep(dt);
    }
    // ================= KÍCH THƯỚC =================
    function fit() { const vv = window.visualViewport, h = vv ? vv.height : window.innerHeight; document.documentElement.style.setProperty('--h', h + 'px'); if (vv && vv.offsetTop)
        window.scrollTo(0, 0); fxResize(); }
    if (window.visualViewport)
        visualViewport.addEventListener('resize', fit);
    window.addEventListener('resize', fit);
    window.DB = { get R() { return R; }, get C() { return C; }, cardArt, CARDS, FOES, RELICS, POOL, STARTER, stats, previewOf, sinhBonus, nlCostOf, tapCard, endTurn, playCard, drawOne,
        startBattle, newRun, openMap, enterNode, get mode() { return mode; }, get busy() { return busy; }, victory, curTarget, setTarget: id => { C.target = id; }, alive, drawCards, render,
        get nodes() { return curNodes; }, stageDone, addRelic, inst, hasR, upgradeRelic, hurtMe, emax, ART, drawSprite, autoPick: false, moveOf, desc, descUp, cardHTML };
    syncSnd();
    fit();
    toMenu();
    preloadArt();
    requestAnimationFrame(frame);
})();
