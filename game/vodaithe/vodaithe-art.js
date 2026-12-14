/* Võ đài thẻ: hình minh hoạ vector cho thẻ, Chủ tướng và địa hình làn.
 * Mỗi hình là một SVG 100x100 trả về dưới dạng data URI (dùng cho <img> hoặc background-image), được tạo một lần rồi nhớ lại.
 * Phong cách chung: mảng màu phẳng 2-3 sắc độ (nền, bóng, sáng), viền mực #1b1410 dày 1.6, vật chính chiếm ~70% khung, không chữ.
 * Nền theo loại thẻ: Lính = trời chiều trên đồng; Mưu = sơn mài đêm; Tuyệt kỹ = hào quang màu tướng. */
(function (root) {
  'use strict';
  // Bảng màu dùng chung cho mọi hình
  const P = {
    ink: '#1b1410', skin: '#e8b98a', skinS: '#c98d5e', red: '#c0392b', redS: '#7d1a14', blue: '#2f6fa3', blueS: '#1d4a70',
    metal: '#d5dce2', metalS: '#8a96a0', wood: '#8a5a2b', woodS: '#5e3b1a', gold: '#e9b949', goldS: '#a97b1f', leaf: '#5f9b4c', leafS: '#3d6e31',
    water: '#3f8fc4', waterS: '#235c86', foam: '#d9f1ff', fire: '#ffb02e', fireS: '#e2552a', cloth: '#efe2c4', clothS: '#c9b48a', dark: '#2a2024', white: '#fff8e8'
  };
  const S = 'stroke="' + P.ink + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';

  // ---- nền ----
  function bgUnit() {
    return '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7dca2"/><stop offset="1" stop-color="#e59a5c"/></linearGradient></defs>' +
      '<rect width="100" height="100" fill="url(#sky)"/><circle cx="74" cy="30" r="15" fill="#fff1c9" opacity=".75"/>' +
      '<path d="M0 66 18 52l12 8 16-14 18 13 12-7 24 14v34H0z" fill="#c77a4a" opacity=".55"/>' +
      '<path d="M0 78c20-6 40-6 60-2s28 2 40-2v26H0z" fill="#9a5a34"/><path d="M0 86c25-5 55-3 100-4v18H0z" fill="#7a4428"/>';
  }
  function bgTrick() {
    return '<defs><radialGradient id="lac" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#4a2c33"/><stop offset="1" stop-color="#140c10"/></radialGradient></defs>' +
      '<rect width="100" height="100" fill="url(#lac)"/><circle cx="50" cy="46" r="38" fill="none" stroke="' + P.gold + '" stroke-opacity=".14" stroke-width="1"/>';
  }
  function bgSp(gc) {
    let rays = '';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + .16; rays += 'M50 48L' + (50 + 80 * Math.cos(a)).toFixed(1) + ' ' + (48 + 80 * Math.sin(a)).toFixed(1) + 'L' + (50 + 80 * Math.cos(b)).toFixed(1) + ' ' + (48 + 80 * Math.sin(b)).toFixed(1) + 'z'; }
    return '<defs><radialGradient id="aura" cx=".5" cy=".48" r=".62"><stop offset="0" stop-color="#fff4cf"/><stop offset=".45" stop-color="' + gc + '"/><stop offset="1" stop-color="#160d0a"/></radialGradient></defs>' +
      '<rect width="100" height="100" fill="url(#aura)"/><path d="' + rays + '" fill="#fff" opacity=".13"/>';
  }

  // ---- tiền cảnh từng thẻ (chỉ vật chính, nền do bg* vẽ) ----
  const FG = {
    // Cung thủ: người lính đội nón chóp, giương cung kéo dây
    cungthu:
      '<path d="M30 98c0-16 4-30 14-34h10c8 4 11 18 11 34z" fill="' + P.red + '" ' + S + '/>' +
      '<path d="M44 64l5 12 5-12" fill="none" stroke="' + P.redS + '" stroke-width="2.4"/>' +
      '<path d="M47 98V80M57 98l-2-18" fill="none" stroke="' + P.redS + '" stroke-width="1.6"/>' +
      '<circle cx="48" cy="48" r="10" fill="' + P.skin + '" ' + S + '/><path d="M41 52c3 2 9 2 12 0" fill="none" stroke="' + P.skinS + '" stroke-width="2"/>' +
      '<path d="M52 46h4" ' + S + '/><path d="M34 42l14-14 14 14z" fill="' + P.gold + '" ' + S + '/><path d="M48 28l-6 14h12z" fill="' + P.goldS + '"/>' +
      '<path d="M54 68c8-2 14-6 20-10" fill="none" stroke="' + P.skin + '" stroke-width="5" stroke-linecap="round"/><path d="M54 68c8-2 14-6 20-10" fill="none" ' + S + ' stroke-opacity=".0"/>' +
      '<path d="M78 22c14 16 12 44-6 58" fill="none" stroke="' + P.wood + '" stroke-width="4.5" stroke-linecap="round"/><path d="M78 22c14 16 12 44-6 58" fill="none" stroke="' + P.ink + '" stroke-width="1"/>' +
      '<path d="M78 22L52 62 72 80" fill="none" stroke="' + P.white + '" stroke-width="1.1"/>' +
      '<path d="M50 62L96 36" stroke="' + P.woodS + '" stroke-width="2.2"/><path d="M96 36l-7 0 3 5z" fill="' + P.metal + '" ' + S + '/>' +
      '<path d="M50 62l-5 2 2-5M53 60l-5 2 2-5" fill="none" stroke="' + P.red + '" stroke-width="1.8"/>' +
      '<path d="M38 70c4 4 10 0 14-6" fill="none" stroke="' + P.skin + '" stroke-width="5" stroke-linecap="round"/>',
    // Hoả công: bó tên lửa cắm trên bãi cỏ khô đang bùng cháy
    hoacong:
      '<path d="M8 96c6-8 14-10 20-6 4-10 14-12 22-4 6-8 18-8 24 2 8-4 16 0 18 8z" fill="#3b2a1a" ' + S + '/>' +
      '<path d="M22 92c-6-14 4-24 2-36 8 6 10 14 10 20 4-10 2-22 10-32 6 12 12 22 8 34 6-6 6-14 4-20 10 8 14 22 8 34z" fill="' + P.fireS + '" ' + S + '/>' +
      '<path d="M32 90c-2-10 4-14 4-22 4 6 6 10 4 16 4-6 4-14 8-20 4 8 8 16 4 26z" fill="' + P.fire + '"/>' +
      '<path d="M44 88c0-6 2-9 4-13 2 4 4 8 2 13z" fill="#fff1b8"/>' +
      '<path d="M58 70L88 14M66 76L94 30M50 66L72 8" stroke="' + P.wood + '" stroke-width="2.4"/>' +
      '<path d="M88 14l-6 2 3 4zM94 30l-6 1 2 5zM72 8l-6 3 4 3z" fill="' + P.metal + '" ' + S + '/>' +
      '<circle cx="86" cy="18" r="4.5" fill="' + P.fire + '"/><circle cx="92" cy="34" r="4" fill="' + P.fire + '"/><circle cx="70" cy="12" r="4" fill="' + P.fire + '"/>' +
      '<circle cx="20" cy="40" r="1.6" fill="' + P.fire + '"/><circle cx="76" cy="58" r="1.3" fill="' + P.fire + '"/><circle cx="14" cy="62" r="1.2" fill="#fff1b8"/>'
  };

  // ---- Chủ tướng (chân dung) ----
  const GEN = {};
  // ---- địa hình làn (dải ngang 100x100, đặt mờ làm nền làn) ----
  const LANE = {};

  const cache = {};
  const uri = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const wrap = body => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">' + body + '</svg>';
  function card(k, gc) {
    const key = k + '|' + (gc || '');
    if (cache[key]) return cache[key];
    const V = root.VDT, d = V && V.CARDS[k];
    const t = d ? d.t : 'unit';
    const bg = t === 'unit' ? bgUnit() : t === 'trick' ? bgTrick() : bgSp(gc || '#c9a03a');
    return (cache[key] = uri(wrap(bg + (FG[k] || ''))));
  }
  function gen(g, gc) { const key = 'g|' + g; return cache[key] || (cache[key] = uri(wrap(bgSp(gc || '#c9a03a') + (GEN[g] || '')))); }
  function lane(kind) { const key = 'l|' + kind; return cache[key] || (cache[key] = uri(wrap(LANE[kind] || ''))); }
  root.VDTART = { card, gen, lane, has: k => !!FG[k], hasGen: g => !!GEN[g], FG, GEN, LANE, P, S, bgUnit, bgTrick, bgSp };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---- Mưu và Tuyệt kỹ (Hổ Uy, Thủy Long) ---- */
(function(){const A=window.VDTART,P=A.P,S=A.S;
const s=(w)=>'stroke="'+P.ink+'" stroke-width="'+(w||1.6)+'" stroke-linejoin="round" stroke-linecap="round"';
Object.assign(A.FG,{
// Phục kích: bụi cây rậm, đôi mắt sáng và ba mũi giáo nhô lên
phuckich:
 `<path d="M30 78L24 12M50 76L50 6M70 78L78 14" stroke="${P.wood}" stroke-width="3"/>`+
 `<path d="M24 12l-5 12h9zM50 6l-5 13h10zM78 14l-8 11h9z" fill="${P.metal}" ${S}/>`+
 `<path d="M24 12l-2 12M50 6v13M78 14l-3 11" stroke="${P.metalS}" stroke-width="1.2"/>`+
 `<path d="M6 92c-2-14 6-24 16-24-2-10 8-18 18-14 4-10 18-12 24-2 10-4 22 4 20 14 10 2 14 14 10 26z" fill="${P.leafS}" ${S}/>`+
 `<path d="M14 88c0-10 8-14 14-12 0-8 10-12 16-6 6-6 16-4 18 4 8-2 14 4 14 12z" fill="${P.leaf}"/>`+
 `<path d="M22 72c4-4 8-4 10 0M58 64c4-4 8-4 10 0" fill="none" stroke="#86c06c" stroke-width="2"/>`+
 `<ellipse cx="40" cy="80" rx="5" ry="3.2" fill="#fff1b8" ${s(1.2)}/><ellipse cx="56" cy="80" rx="5" ry="3.2" fill="#fff1b8" ${s(1.2)}/>`+
 `<circle cx="41" cy="80" r="1.8" fill="${P.ink}"/><circle cx="57" cy="80" r="1.8" fill="${P.ink}"/>`+
 `<path d="M34 75l10 2M62 75l-10 2" stroke="${P.ink}" stroke-width="2"/>`,
// Hố chông: hố đất mở, chông tre nhọn chĩa lên
hochong:
 `<path d="M4 64c14-6 30-8 46-8s32 2 46 8l-6 30H10z" fill="#5a3a22" ${S}/>`+
 `<path d="M10 66c12-4 26-6 40-6s28 2 40 6l-4 24H14z" fill="#2c1b10"/>`+
 `<g ${S}>`+[18,30,42,54,66,78].map((x,i)=>{const h=i%2?34:26;return `<path d="M${x-4} 92L${x} ${92-h-14}L${x+4} 92z" fill="${i%2?P.gold:'#d8c071'}"/><path d="M${x-2.4} ${92-h/2}h4.8" stroke="${P.goldS}"/>`}).join('')+`</g>`+
 `<path d="M4 64c14-6 30-8 46-8s32 2 46 8" fill="none" stroke="#8a6a44" stroke-width="3"/>`+
 `<path d="M2 62c8-3 14-2 20 0M78 62c6-2 14-3 20 0" stroke="${P.leaf}" stroke-width="2.4"/>`,
// Rút quân: dấu chân đi tới rồi mũi tên lớn vòng quay ngược về
rutquan:
 `<path d="M78 74C78 40 64 22 44 22S14 36 16 52" fill="none" stroke="${P.gold}" stroke-width="9" stroke-linecap="round"/>`+
 `<path d="M78 74C78 40 64 22 44 22S14 36 16 52" fill="none" stroke="${P.goldS}" stroke-width="2.5" stroke-dasharray="1 8" stroke-linecap="round"/>`+
 `<path d="M4 50l12 18 14-16z" fill="${P.gold}" ${S}/>`+
 [[30,88,-18],[46,80,-10],[62,88,-18],[78,82,-10]].map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) rotate(${r+(i%2?10:0)})"><ellipse cx="0" cy="0" rx="4" ry="6.5" fill="${P.cloth}" ${s(1.2)}/><circle cx="-2" cy="-9" r="1.6" fill="${P.cloth}"/><circle cx="1.5" cy="-9.5" r="1.6" fill="${P.cloth}"/></g>`).join(''),
// Điệu hổ ly sơn: hổ trườn xuống sườn núi theo miếng thịt mồi
dieuho:
 `<path d="M-2 70L30 16l20 24 12-12 40 46v28H-2z" fill="#4c3f3a" ${S}/>`+
 `<path d="M30 16l-6 12 8-4 6 8z" fill="#d9cfb4"/>`+
 `<path d="M14 54c8-10 22-12 32-6l14 10c4 2 6 6 4 10l-6 2-8-4-14 0-8 6-8-2c-2-6-4-10-6-16z" fill="${P.fire}" ${S}/>`+
 `<path d="M20 52l4 8M28 48l3 10M36 48l2 10M44 50l0 9" stroke="${P.ink}" stroke-width="2.2"/>`+
 `<path d="M14 54c-4-6-10-6-12-2" fill="none" stroke="${P.fire}" stroke-width="3.5"/><path d="M14 54c-4-6-10-6-12-2" fill="none" ${s(1)}/>`+
 `<path d="M58 56c4-8 12-10 16-6 2 4 0 10-4 12l-10 2z" fill="${P.fire}" ${S}/><circle cx="66" cy="56" r="1.6" fill="${P.ink}"/>`+
 `<path d="M60 52l2-5 4 3M70 50l3-4 2 4" fill="${P.fire}" ${s(1.2)}/>`+
 `<path d="M70 62l4 2" ${s(1.2)}/>`+
 `<path d="M80 76c-2-6 4-10 8-8 6-2 10 4 8 8-2 6-14 6-16 0z" fill="#d05050" ${S}/><path d="M84 72c2 2 6 2 8 0" stroke="#f4b0a0" stroke-width="1.6"/>`+
 `<path d="M88 66l4-8" stroke="${P.cloth}" stroke-width="3"/><circle cx="93" cy="57" r="2.4" fill="${P.cloth}" ${s(1)}/>`+
 `<path d="M74 66l4 2M76 72h3" stroke="${P.gold}" stroke-width="1.2" stroke-dasharray="1.5 2"/>`,
// Phản kế: cuộn thư mật có ấn son bị hai nhát gạch chéo
phanke:
 `<rect x="18" y="20" width="64" height="62" rx="2" fill="${P.cloth}" ${S}/>`+
 `<rect x="12" y="14" width="76" height="9" rx="4.5" fill="${P.wood}" ${S}/><rect x="12" y="79" width="76" height="9" rx="4.5" fill="${P.wood}" ${S}/>`+
 `<path d="M28 32h30M28 40h44M28 48h36M28 56h40" stroke="${P.clothS}" stroke-width="2.4"/>`+
 `<rect x="54" y="58" width="18" height="16" rx="2" fill="${P.red}" ${S}/><path d="M58 62h10M58 66h10M63 62v10" stroke="#ffd9c4" stroke-width="1.4"/>`+
 `<path d="M10 12L90 90M90 12L10 90" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/>`+
 `<path d="M10 12L90 90M90 12L10 90" stroke="#e8433a" stroke-width="7" stroke-linecap="round"/>`,
// Nghi binh: hình nộm rơm đội nón cầm cờ
nghibinh:
 `<path d="M50 30v66" stroke="${P.woodS}" stroke-width="3.5"/>`+
 `<path d="M22 46h56" stroke="${P.woodS}" stroke-width="3.5"/>`+
 `<path d="M36 44c-2 14 0 30 4 40h20c4-10 6-26 4-40z" fill="#d8b552" ${S}/>`+
 `<path d="M40 50l2 30M47 48l0 34M54 48l-1 34M60 50l-2 30" stroke="#a5822c" stroke-width="1.3"/>`+
 `<path d="M36 60h28" stroke="${P.red}" stroke-width="3"/>`+
 `<path d="M20 46l-6 6M20 46l-7 1M20 46l-4 7M80 46l6 6M80 46l7 1" stroke="#d8b552" stroke-width="2"/>`+
 `<circle cx="50" cy="32" r="9" fill="#e6c66a" ${S}/><path d="M45 31h3M52 31h3M46 36c3 1 5 1 8 0" stroke="${P.ink}" stroke-width="1.4"/>`+
 `<path d="M34 26l16-12 16 12z" fill="${P.gold}" ${S}/>`+
 `<path d="M80 46V8" stroke="${P.woodS}" stroke-width="2.4"/><path d="M80 9c6 4 12 0 16 4v14c-4-4-10 0-16-4z" fill="${P.red}" ${S}/>`+
 `<path d="M38 92h24" stroke="#a5822c" stroke-width="3"/>`,
// Tăng viện: chiếc tù và sừng trâu thổi hiệu, sóng âm lan ra
tangvien:
 `<path d="M14 72C20 50 44 36 70 32l8-10c6 4 10 12 10 20l-12 4C54 50 34 62 24 80z" fill="#e7d2a6" ${S}/>`+
 `<path d="M24 80C34 62 54 50 76 46l-2-6C52 44 32 56 20 74z" fill="#b8955e"/>`+
 `<path d="M70 32l8-10c6 4 10 12 10 20l-12 4z" fill="${P.dark}" ${S}/>`+
 `<path d="M36 60l-4-6M46 52l-3-7M57 46l-2-7" stroke="${P.goldS}" stroke-width="2.4"/>`+
 `<path d="M36 60l-4-6M46 52l-3-7M57 46l-2-7" stroke="${P.gold}" stroke-width="1"/>`+
 `<path d="M14 72l-6 6 4 6 12-4z" fill="${P.gold}" ${S}/>`+
 `<path d="M28 90c12 4 22-4 20-14" fill="none" stroke="${P.red}" stroke-width="2.4"/>`+
 `<path d="M86 14c8 6 10 22 2 32M92 6c12 10 14 32 2 46" fill="none" stroke="${P.gold}" stroke-width="2.6" opacity=".85"/>`,
// Liên hoàn kế: hai vòng xích sắt to móc vào nhau
lienhoan:
 `<g transform="rotate(-30 50 50)">`+
 `<rect x="10" y="34" width="46" height="30" rx="15" fill="none" stroke="${P.ink}" stroke-width="12"/>`+
 `<rect x="10" y="34" width="46" height="30" rx="15" fill="none" stroke="${P.metalS}" stroke-width="9"/>`+
 `<rect x="10" y="34" width="46" height="30" rx="15" fill="none" stroke="${P.metal}" stroke-width="4"/>`+
 `<rect x="44" y="34" width="46" height="30" rx="15" fill="none" stroke="${P.ink}" stroke-width="12"/>`+
 `<rect x="44" y="34" width="46" height="30" rx="15" fill="none" stroke="${P.metalS}" stroke-width="9"/>`+
 `<rect x="44" y="34" width="46" height="30" rx="15" fill="none" stroke="${P.metal}" stroke-width="4"/>`+
 `<path d="M56 41v18" stroke="${P.ink}" stroke-width="12"/><path d="M56 41v18" stroke="${P.metalS}" stroke-width="9"/><path d="M56 41v18" stroke="${P.metal}" stroke-width="4"/>`+
 `<path d="M18 38c4-2 8-2 12-2" stroke="#fff" stroke-width="1.8" opacity=".8"/><path d="M62 38c4-2 8-2 12-2" stroke="#fff" stroke-width="1.8" opacity=".8"/>`+
 `</g>`,
// ===== Tuyệt kỹ =====
// Gầm thét: đầu hổ chính diện há miệng gầm
gamthet:
 `<path d="M22 22l8 14M78 22l-8 14" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M18 26c0-8 8-10 14-4l-2 10zM82 26c0-8-8-10-14-4l2 10z" fill="${P.fire}" ${S}/><path d="M22 26l6 4M78 26l-6 4" stroke="#ffe0b0" stroke-width="2"/>`+
 `<path d="M50 20c20 0 34 14 34 34 0 8-2 14-6 18l-6 16H28l-6-16c-4-4-6-10-6-18 0-20 14-34 34-34z" fill="${P.fire}" ${S}/>`+
 `<path d="M50 20v10M42 22l2 8M58 22l-2 8M20 46l10 2M80 46l-10 2M18 56l10 0M82 56l-10 0" stroke="${P.ink}" stroke-width="2.6"/>`+
 `<path d="M30 66c4 12 12 22 20 22s16-10 20-22l-8-6H38z" fill="#fff1d6" ${S}/>`+
 `<path d="M36 62c2 10 8 18 14 18s12-8 14-18c-4-4-24-4-28 0z" fill="${P.redS}" ${S}/>`+
 `<path d="M40 62l3 8 3-7M54 63l3 7 3-8M44 79l2-5 2 5M52 79l2-5 2 5" fill="#fff" ${s(1)}/>`+
 `<path d="M44 58l6 4 6-4c-2-4-10-4-12 0z" fill="${P.dark}" ${s(1.2)}/>`+
 `<path d="M32 44l10 4-10 2zM68 44l-10 4 10 2z" fill="#fff1b8" ${S}/><circle cx="37" cy="47" r="1.5" fill="${P.ink}"/><circle cx="63" cy="47" r="1.5" fill="${P.ink}"/>`+
 `<path d="M28 40l12 2M72 40l-12 2" stroke="${P.ink}" stroke-width="2.4"/>`,
// Phá vây: mũi giáo đâm xuyên vỡ vòng tròn khiên
phavay:
 [0,1,2,3,4,5].map(i=>{const a=i*60+20,r=34,x=50+r*Math.cos(a*Math.PI/180),y=52+r*Math.sin(a*Math.PI/180),dx=i===4?-6:i===5?6:0,dy=i===4||i===5?-6:0;return `<g transform="translate(${(x+dx).toFixed(1)} ${(y+dy).toFixed(1)}) rotate(${a+90})"><rect x="-9" y="-6" width="18" height="12" rx="2" fill="${i%2?P.blue:P.blueS}" ${S}/><path d="M-5 0h10" stroke="${P.gold}" stroke-width="2"/></g>`}).join('')+
 `<path d="M56 8l4 4-4 2M44 8l-4 4 4 2M70 16l-2 6M30 16l2 6" stroke="#fff4cf" stroke-width="2.4"/>`+
 `<path d="M50 96V30" stroke="${P.wood}" stroke-width="5" stroke-linecap="round"/><path d="M50 96V30" ${s(1)}/>`+
 `<path d="M50 6l-8 24h16z" fill="${P.metal}" ${S}/><path d="M50 6v24" stroke="${P.metalS}" stroke-width="1.6"/>`+
 `<path d="M44 34h12" stroke="${P.red}" stroke-width="4"/><path d="M46 36l-4 8M54 36l4 8" stroke="${P.red}" stroke-width="2.2"/>`,
// Hiệu triệu: lá cờ hiệu lớn tung bay trên cán
hieutrieu:
 `<path d="M22 96V8" stroke="${P.woodS}" stroke-width="5" stroke-linecap="round"/><path d="M22 96V8" ${s(1)}/>`+
 `<circle cx="22" cy="7" r="4" fill="${P.gold}" ${S}/>`+
 `<path d="M24 12c16-6 26 6 40 2s20-6 28-2c-6 8-4 16 2 24-10-4-20 2-32 4s-24-6-38 0z" fill="${P.red}" ${S}/>`+
 `<path d="M24 40c14-6 26 2 38 0s22-8 32-4l-2 2c-10-2-20 2-30 4s-24-4-38 2z" fill="${P.redS}"/>`+
 `<path d="M24 12c16-6 26 6 40 2s20-6 28-2c-6 8-4 16 2 24" fill="none" stroke="${P.gold}" stroke-width="2.2"/>`+
 `<circle cx="54" cy="26" r="8" fill="${P.gold}" ${S}/><circle cx="54" cy="26" r="3.6" fill="${P.red}"/>`+
 `<path d="M24 44l10 10-10 2" fill="${P.gold}" ${s(1.2)}/>`,
// Cuồng hoá: ba vết cào đỏ rực xé ngang khung
cuonghoa:
 [0,1,2].map(i=>{const o=i*16;return `<path d="M${18+o} ${12+o*0.2}C${30+o} ${36+o} ${44+o} ${62} ${60+o} ${90-o*0.2}L${66+o} ${86-o*0.2}C${52+o} ${60} ${38+o} ${34+o} ${26+o} ${10+o*0.2}z" fill="${P.fireS}" ${S}/><path d="M${21+o} ${16+o*0.2}C${32+o} ${38+o} ${46+o} ${62} ${61+o} ${86-o*0.2}" fill="none" stroke="${P.fire}" stroke-width="2.6"/>`}).join('')+
 `<circle cx="16" cy="70" r="2" fill="${P.fire}"/><circle cx="86" cy="26" r="2.4" fill="${P.fire}"/><circle cx="90" cy="60" r="1.6" fill="#fff1b8"/><circle cx="12" cy="40" r="1.4" fill="#fff1b8"/>`,
// Sóng dữ: con sóng lớn cuộn đầu bọt trắng
songdu:
 `<path d="M2 96V70C8 40 30 18 58 16c20-2 34 10 32 26-2 12-14 16-22 10 6-2 8-10 2-14-8-6-24 2-28 18-4 16 6 28 22 26 10-2 16-6 22-4v18z" fill="${P.water}" ${S}/>`+
 `<path d="M10 96V76C14 54 28 36 46 30c-10 10-16 24-14 40 2 12 12 22 26 24z" fill="${P.waterS}"/>`+
 `<path d="M58 16c20-2 34 10 32 26-2 12-14 16-22 10 6-2 8-10 2-14-8-6-24 2-28 18" fill="none" stroke="${P.foam}" stroke-width="4"/>`+
 `<circle cx="88" cy="30" r="2.4" fill="${P.foam}"/><circle cx="94" cy="40" r="1.8" fill="${P.foam}"/><circle cx="82" cy="22" r="1.6" fill="${P.foam}"/>`+
 `<path d="M60 92c8-2 14-6 22-4M20 62c4-6 8-10 12-12" fill="none" stroke="${P.foam}" stroke-width="2" opacity=".8"/>`,
// Sương giá: tinh thể băng sáu nhánh lớn
suonggia:
 `<g transform="translate(50 50)">`+[0,60,120].map(a=>`<path transform="rotate(${a})" d="M0 -40V40M-8 -30L0 -22 8 -30M-8 30L0 22 8 30M-10 -12L0 -6 10 -12M-10 12L0 6 10 12" fill="none" stroke="${P.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`).join('')+
 [0,60,120].map(a=>`<path transform="rotate(${a})" d="M0 -40V40M-8 -30L0 -22 8 -30M-8 30L0 22 8 30M-10 -12L0 -6 10 -12M-10 12L0 6 10 12" fill="none" stroke="#bfe6f7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')+
 `<path d="M0 -10L9 -5V5L0 10L-9 5V-5z" fill="#e8f7ff" ${S}/>`+
 [0,60,120,180,240,300].map(a=>`<path transform="rotate(${a})" d="M0 -38v-4" stroke="#fff" stroke-width="2"/>`).join('')+`</g>`+
 `<circle cx="18" cy="20" r="1.8" fill="#fff"/><circle cx="84" cy="80" r="2" fill="#fff"/><circle cx="82" cy="18" r="1.4" fill="#fff"/>`,
// Thủy triều: trăng tròn lớn trên mặt nước dâng cao
thuytrieu:
 `<circle cx="50" cy="38" r="26" fill="#fff4cf" ${S}/><circle cx="42" cy="32" r="5" fill="#eadcae"/><circle cx="58" cy="44" r="4" fill="#eadcae"/><circle cx="56" cy="26" r="2.4" fill="#eadcae"/>`+
 `<path d="M0 62c10-6 18-6 26 0s16 6 24 0 16-6 24 0 18 6 26 0v38H0z" fill="${P.water}" ${S}/>`+
 `<path d="M0 76c10-6 18-6 26 0s16 6 24 0 16-6 24 0 18 6 26 0v24H0z" fill="${P.waterS}" ${S}/>`+
 `<path d="M40 68h20M36 72h28M44 82h12" stroke="#fff4cf" stroke-width="2.2" opacity=".85"/>`+
 `<path d="M86 56V40M80 46l6-8 6 8" fill="none" stroke="${P.foam}" stroke-width="3"/>`+
 `<path d="M14 56V44M9 49l5-7 5 7" fill="none" stroke="${P.foam}" stroke-width="3"/>`,
// Nhấn chìm: xoáy nước nuốt mũi thuyền
nhanchim:
 `<ellipse cx="50" cy="70" rx="47" ry="24" fill="${P.waterS}" ${S}/>`+
 `<path d="M8 70c8-14 40-20 64-12 18 6 16 20 0 22-14 2-30-4-30-10 0-8 16-10 24-6" fill="none" stroke="${P.water}" stroke-width="6"/>`+
 `<path d="M8 70c8-14 40-20 64-12 18 6 16 20 0 22-14 2-30-4-30-10 0-8 16-10 24-6" fill="none" stroke="${P.foam}" stroke-width="1.8"/>`+
 `<g transform="rotate(-38 50 60)">`+
 `<path d="M14 52h62l10-10c-2 14-10 24-22 26H30C22 68 16 62 14 52z" fill="${P.wood}" ${S}/>`+
 `<path d="M20 60h58" stroke="${P.woodS}" stroke-width="2.4"/><path d="M14 52h62l10-10" fill="none" stroke="${P.gold}" stroke-width="2"/>`+
 `<path d="M50 52V20" stroke="${P.woodS}" stroke-width="3"/><path d="M50 22l20 26H50z" fill="${P.cloth}" ${S}/><path d="M50 30l12 16" stroke="${P.clothS}" stroke-width="1.4"/>`+
 `</g>`+
 `<path d="M10 72c6 6 20 10 34 8 6 0 10-2 14-4l-6 10c-10 4-30 2-42-6z" fill="${P.water}" ${S}/>`+
 `<circle cx="66" cy="58" r="2" fill="${P.foam}"/><circle cx="80" cy="64" r="1.6" fill="${P.foam}"/><circle cx="20" cy="84" r="1.4" fill="${P.foam}"/>`

});})();

/* ---- Tuyệt kỹ (Mưu Sĩ, Trấn Quốc), chân dung Chủ tướng, địa hình làn ---- */
(function(){const A=window.VDTART,P=A.P,S=A.S;
const f=(c)=>'fill="'+c+'" '+S;
const POI='#8fe04a',POIS='#3f8f2a',STONE='#a49d90',STONEM='#857e72',STONES='#5f594f';
Object.assign(A.FG,{
// Ly gián: bức thư bị xé đôi giữa hai lá cờ, tờ rơi ra một nửa
ligian:
 `<path d="M10 24h40l6 10-8 10 8 12-6 10H10z" ${f(P.cloth)}/>`+
 `<path d="M18 36h24M18 46h20M18 56h22" stroke="${P.ink}" stroke-width="2" opacity=".6"/>`+
 `<path d="M60 30l26 8-6 14 10 10-22 14-8-12 8-10z" ${f(P.cloth)} transform="rotate(8 70 50)"/>`+
 `<path d="M68 46l14 3M66 56l16 4" stroke="${P.ink}" stroke-width="2" opacity=".6"/>`+
 `<path d="M54 8l-6 14 8 6-6 12" fill="none" stroke="${P.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`+
 `<circle cx="30" cy="76" r="6" ${f(P.red)}/><path d="M30 70V84" stroke="${P.woodS}" stroke-width="2"/>`,
// Bày binh: bản đồ trận trải ra, có sông, núi và quân cờ hai màu
baybinh:
 `<path d="M10 42 88 34 94 84 6 90z" ${f(P.cloth)}/>`+
 `<path d="M36 39 40 87M62 37 66 86" stroke="${P.clothS}" stroke-width="1.4"/>`+
 `<path d="M10 66c14-6 22 6 34-2s22-10 34-2 12 4 14 2" fill="none" stroke="${P.water}" stroke-width="3.2"/>`+
 `<path d="M18 58l6-9 6 9zM26 58l5-7 5 7M70 52l6-9 6 9z" fill="${P.clothS}" stroke="${P.woodS}" stroke-width="1.2"/>`+
 `<path d="M30 78C42 70 52 60 66 52" fill="none" stroke="${P.red}" stroke-width="2.2" stroke-dasharray="4 3"/><path d="M66 52l-7 0 3 6z" fill="${P.red}"/>`+
 `<circle cx="28" cy="78" r="6" ${f(P.red)}/><circle cx="28" cy="78" r="3" fill="${P.redS}"/>`+
 `<circle cx="48" cy="80" r="6" ${f(P.red)}/><circle cx="48" cy="80" r="3" fill="${P.redS}"/>`+
 `<circle cx="74" cy="66" r="6" ${f(P.blue)}/><circle cx="74" cy="66" r="3" fill="${P.blueS}"/>`+
 `<circle cx="56" cy="46" r="6" ${f(P.blue)}/><circle cx="56" cy="46" r="3" fill="${P.blueS}"/>`+
 `<path d="M80 10l4 22" stroke="${P.woodS}" stroke-width="2.2"/><path d="M84 10h12l-4 5 4 5H85z" ${f(P.red)}/>`,
// Phá kế: thanh kiếm chém đứt đôi cuộn thư
phake:
 `<path d="M10 52h28l3 4-3 4 3 4-3 4H10z" ${f(P.cloth)}/><rect x="5" y="49" width="8" height="22" rx="3" ${f(P.wood)}/>`+
 `<path d="M16 57h16M16 63h14" stroke="${P.clothS}" stroke-width="2"/>`+
 `<g transform="rotate(14 70 70)"><path d="M54 60l3 4-3 4 3 4-3 4h28V60z" ${f(P.cloth)}/><rect x="80" y="57" width="8" height="22" rx="3" ${f(P.wood)}/>`+
 `<path d="M62 65h14M62 71h12" stroke="${P.clothS}" stroke-width="2"/></g>`+
 `<path d="M30 92C40 70 58 40 86 14" fill="none" stroke="${P.white}" stroke-width="5" opacity=".55" stroke-linecap="round"/>`+
 `<path d="M86 12 40 82 36 80 82 10z" ${f(P.metal)}/><path d="M84 11 38 81" stroke="${P.metalS}" stroke-width="1.4"/>`+
 `<path d="M80 6l12 10" stroke="${P.gold}" stroke-width="5" stroke-linecap="round"/><path d="M80 6l12 10" fill="none" stroke="${P.ink}" stroke-width="1"/>`+
 `<path d="M86 11l6-7" stroke="${P.goldS}" stroke-width="4" stroke-linecap="round"/><circle cx="93" cy="3" r="3" ${f(P.gold)}/>`,
// Ám toán: ống thổi tre, mũi tên tẩm độc nhỏ giọt xanh
amtoan:
 `<path d="M6 90 60 40" stroke="${P.leafS}" stroke-width="9" stroke-linecap="round"/><path d="M6 90 60 40" stroke="${P.leaf}" stroke-width="6" stroke-linecap="round"/>`+
 `<path d="M18 78l3 3M32 65l3 3M46 52l3 3" stroke="${P.leafS}" stroke-width="2"/>`+
 `<path d="M62 38c2-4 6-6 10-4" fill="none" stroke="${P.white}" stroke-width="2" opacity=".7"/>`+
 `<path d="M66 36 92 10" stroke="${P.woodS}" stroke-width="3"/>`+
 `<path d="M62 40l2-14 10 10z" ${f(P.red)}/>`+
 `<path d="M94 8l-3 10-7-7z" ${f(POI)}/>`+
 `<path d="M88 22c-4 7-4 11 0 12s4-5 0-12z" ${f(POI)}/><path d="M80 38c-4 7-4 11 0 12s4-5 0-12z" ${f(POI)}/><path d="M90 44c-3 5-3 8 0 9s3-4 0-9z" ${f(POIS)}/>`,
// Trị thương: bát thuốc bốc khói đặt trên lá sen
trithuong:
 `<ellipse cx="50" cy="82" rx="44" ry="14" ${f(P.leaf)}/><path d="M50 82 14 76M50 82 30 92M50 82 74 93M50 82 88 74M50 82 50 69" stroke="${P.leafS}" stroke-width="1.6"/>`+
 `<path d="M22 56h56c0 18-12 26-28 26s-28-8-28-26z" ${f(P.white)}/><path d="M24 64h52" stroke="${P.blue}" stroke-width="3"/><path d="M30 72h40" stroke="${P.blue}" stroke-width="1.4"/>`+
 `<ellipse cx="50" cy="56" rx="28" ry="6" ${f('#6b3d1e')}/><ellipse cx="44" cy="55" rx="8" ry="2" fill="#9a6232"/>`+
 `<path d="M38 46c-6-6 6-10 0-18s4-12 2-18M52 46c-6-8 8-12 2-20s4-10 2-16M64 46c-4-6 6-8 2-14" fill="none" stroke="${P.white}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,
// Lũy đá: tường đá nhiều tảng xếp chồng
luyda:
 `<path d="M4 94h92" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M6 94V74l4-4h22l2 4v20z" ${f(STONE)}/><path d="M34 94V72l3-3h26l3 5v20z" ${f(STONEM)}/><path d="M66 94V74l3-3h22l3 4v19z" ${f(STONE)}/>`+
 `<path d="M8 70V52l3-3h16l4 3v18z" ${f(STONEM)}/><path d="M31 70V50l4-3h20l3 4v19z" ${f(STONE)}/><path d="M58 70V52l3-3h18l3 3v18z" ${f(STONEM)}/><path d="M82 71V54l3-2h8v19z" ${f(STONE)}/>`+
 `<path d="M14 49V34l4-3h18l3 3v15z" ${f(STONE)}/><path d="M39 47V32l3-3h20l3 4v14z" ${f(STONEM)}/><path d="M65 49V35l3-3h16l3 3v14z" ${f(STONE)}/>`+
 `<path d="M26 31V22l3-2h14l2 2v9zM48 29V18l3-3h12l3 3v11z" ${f(STONEM)}/>`+
 `<path d="M10 92V76M36 92V74M68 92V76M10 68V54M33 68V52M60 68V54M84 69V56M16 47V36M41 45V34M67 47V37" stroke="${STONES}" stroke-width="2.2" opacity=".7"/>`+
 `<path d="M12 72h16M40 71h20M70 73h18M34 49h18M18 33h14" stroke="${P.white}" stroke-width="1.6" opacity=".45"/>`,
// Tiếp viện: lính mang khiên chữ nhật chạy tới
tiepvien:
 `<path d="M4 70h12M2 80h16M6 60h10" stroke="${P.white}" stroke-width="2" opacity=".7" stroke-linecap="round"/>`+
 `<circle cx="16" cy="90" r="5" fill="${P.clothS}" opacity=".7"/><circle cx="24" cy="93" r="4" fill="${P.clothS}" opacity=".6"/>`+
 `<path d="M36 10 46 80" stroke="${P.woodS}" stroke-width="2.4"/><path d="M36 10l-2 8 5-1z" ${f(P.metal)}/>`+
 `<path d="M38 82 30 90 22 92" fill="none" stroke="${P.ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 82 30 90 22 92" fill="none" stroke="${P.blueS}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`+
 `<path d="M46 82l6 8v8" fill="none" stroke="${P.ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 82l6 8v8" fill="none" stroke="${P.blueS}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`+
 `<path d="M32 86c0-14 2-30 12-34h8c4 6 4 20 4 34z" ${f(P.blue)}/>`+
 `<circle cx="47" cy="38" r="9" ${f(P.skin)}/><path d="M36 38c0-10 6-15 12-15s12 5 12 15z" ${f(P.metal)}/><path d="M48 23c2-6 8-8 12-6-4 2-6 4-8 8" ${f(P.red)}/>`+
 `<path d="M51 39h3" ${S}/>`+
 `<rect x="54" y="30" width="30" height="58" rx="3" ${f(P.red)}/><rect x="58" y="34" width="22" height="50" rx="2" fill="none" stroke="${P.gold}" stroke-width="2"/>`+
 `<path d="M69 48l8 11-8 11-8-11z" ${f(P.gold)}/>`,
// Tường khiên: hàng khiên chữ nhật xếp chồng thành tường, giáo chĩa ra
tuongkhien:
 `<path d="M16 50 6 12M50 48V8M84 50 94 12" stroke="${P.woodS}" stroke-width="2.4"/><path d="M6 12l-1 7 5-2zM50 8l-3 7h6zM94 12l-4 5 5 2z" ${f(P.metal)}/>`+
 `<g transform="rotate(-8 18 40)"><rect x="4" y="28" width="28" height="22" rx="2" ${f(P.woodS)}/><circle cx="18" cy="39" r="4" ${f(P.metal)}/></g>`+
 `<rect x="36" y="26" width="28" height="22" rx="2" ${f(P.woodS)}/><circle cx="50" cy="37" r="4" ${f(P.metal)}/>`+
 `<g transform="rotate(8 82 40)"><rect x="68" y="28" width="28" height="22" rx="2" ${f(P.woodS)}/><circle cx="82" cy="39" r="4" ${f(P.metal)}/></g>`+
 `<rect x="2" y="50" width="25" height="44" rx="2" ${f(P.wood)}/><rect x="25" y="50" width="25" height="44" rx="2" ${f(P.wood)}/><rect x="48" y="50" width="25" height="44" rx="2" ${f(P.wood)}/><rect x="71" y="50" width="25" height="44" rx="2" ${f(P.wood)}/>`+
 `<path d="M5 54h19M28 54h19M51 54h19M74 54h19" stroke="${P.metalS}" stroke-width="2.2"/><path d="M5 90h19M28 90h19M51 90h19M74 90h19" stroke="${P.metalS}" stroke-width="2.2"/>`+
 `<circle cx="14.5" cy="72" r="5" ${f(P.metal)}/><circle cx="37.5" cy="72" r="5" ${f(P.metal)}/><circle cx="60.5" cy="72" r="5" ${f(P.metal)}/><circle cx="83.5" cy="72" r="5" ${f(P.metal)}/>`
});
// Chân dung: vai/giáp, cổ, mặt, râu, mũ
const face=(cx,cy)=>`<ellipse cx="${cx}" cy="${cy}" rx="14" ry="17" ${f(P.skin)}/>`;
const eyes=(y,angry)=>`<path d="M${angry?'41 '+(y-5)+' 47 '+(y-3):'41 '+(y-4)+' 47 '+(y-4)}M${angry?'59 '+(y-5)+' 53 '+(y-3):'59 '+(y-4)+' 53 '+(y-4)}" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/><circle cx="44.5" cy="${y}" r="1.7" fill="${P.ink}"/><circle cx="55.5" cy="${y}" r="1.7" fill="${P.ink}"/><path d="M50 ${y+2}v5h-2" fill="none" stroke="${P.skinS}" stroke-width="1.6" stroke-linecap="round"/>`;
Object.assign(A.GEN,{
houy:
 `<path d="M8 100C10 80 28 72 50 72s40 8 42 28z" ${f(P.red)}/><path d="M20 84c8-8 20-10 30-10s22 2 30 10" fill="none" stroke="${P.gold}" stroke-width="2.4"/>`+
 `<path d="M10 92c2-12 10-18 20-18 2 6 0 14-4 20zM90 92c-2-12-10-18-20-18-2 6 0 14 4 20z" ${f(P.gold)}/>`+
 `<path d="M42 68h16v8H42z" ${f(P.skinS)}/>`+face(50,56)+eyes(54,1)+
 `<path d="M42 64c4-3 12-3 16 0" fill="none" stroke="${P.ink}" stroke-width="2.6" stroke-linecap="round"/><path d="M45 68c2 6 8 6 10 0l-5 9z" fill="${P.ink}"/>`+
 `<path d="M32 50c-2-12 2-20 6-24h24c4 4 8 12 6 24l-4-8H36z" fill="#e8892e" stroke="${P.ink}" stroke-width="1.6" stroke-linejoin="round"/>`+
 `<path d="M28 18l6 14 8-8zM72 18l-6 14-8-8z" fill="#e8892e" stroke="${P.ink}" stroke-width="1.6" stroke-linejoin="round"/>`+
 `<ellipse cx="50" cy="30" rx="22" ry="16" fill="#e8892e" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M44 16l2 6M56 16l-2 6M50 15v6M31 28h6M63 28h6M33 36h5M62 36h5" stroke="${P.ink}" stroke-width="2.2" stroke-linecap="round"/>`+
 `<ellipse cx="41" cy="30" rx="3.4" ry="2.6" fill="${P.gold}" stroke="${P.ink}" stroke-width="1.2"/><ellipse cx="59" cy="30" rx="3.4" ry="2.6" fill="${P.gold}" stroke="${P.ink}" stroke-width="1.2"/>`+
 `<path d="M47 36h6l-3 3z" fill="#d46a6a" stroke="${P.ink}" stroke-width="1"/>`+
 `<path d="M38 44l4 4 3-4 3 4 2-4 2 4 3-4 3 4 4-4" fill="${P.white}" stroke="${P.ink}" stroke-width="1"/>`,
thuylong:
 `<path d="M8 100C10 80 28 72 50 72s40 8 42 28z" ${f(P.blue)}/><path d="M18 88c10-8 22-10 32-10s22 2 32 10M24 96c8-6 18-8 26-8s18 2 26 8" fill="none" stroke="${P.blueS}" stroke-width="2.4"/>`+
 `<path d="M10 90c2-10 10-16 22-16v18zM90 90c-2-10-10-16-22-16v18z" ${f(P.metal)}/>`+
 `<path d="M42 68h16v8H42z" ${f(P.skinS)}/>`+face(50,56)+eyes(54,0)+
 `<path d="M43 64c3-2 5-1 7 1 2-2 4-3 7-1" fill="none" stroke="${P.ink}" stroke-width="2" stroke-linecap="round"/><path d="M47 69h6" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M32 50c0-14 8-22 18-22s18 8 18 22l-4 2c0-4-2-8-4-10H40c-2 2-4 6-4 10z" ${f(P.metal)}/><path d="M36 42h28" stroke="${P.metalS}" stroke-width="2"/>`+
 `<path d="M30 50c0 8 2 14 6 18M70 50c0 8-2 14-6 18" fill="none" stroke="${P.blueS}" stroke-width="4"/>`+
 `<path d="M62 30c8-2 12-8 8-14" fill="none" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="M62 30c8-2 12-8 8-14" fill="none" stroke="${P.gold}" stroke-width="4" stroke-linecap="round"/>`+
 `<path d="M66 22l5 2M68 16l5-1" stroke="${P.goldS}" stroke-width="2"/>`+
 `<path d="M34 22l6-6 8-1 4-7 3 6 6-3-2 7 4 5-6 4-6-1-6 3-5-1-5 2z" ${f(P.gold)}/>`+
 `<path d="M34 22c-4-1-8 1-10 4M36 24c-3 2-5 5-5 8" fill="none" stroke="${P.goldS}" stroke-width="1.6" stroke-linecap="round"/>`+
 `<path d="M38 24l2 2 2-2 2 2" fill="none" stroke="${P.ink}" stroke-width="1.2"/><circle cx="47" cy="18" r="1.6" fill="${P.ink}"/>`+
 `<circle cx="50" cy="38" r="3.4" fill="${P.water}" stroke="${P.ink}" stroke-width="1.2"/>`,
muusi:
 `<path d="M8 100C10 80 28 72 50 72s40 8 42 28z" ${f(P.cloth)}/><path d="M38 72l12 22 12-22" fill="none" stroke="${P.dark}" stroke-width="5"/>`+
 `<path d="M42 68h16v8H42z" ${f(P.skinS)}/>`+face(50,54)+eyes(52,0)+
 `<path d="M40 62c2 14 6 30 10 34 4-4 8-20 10-34-4 4-16 4-20 0z" ${f(P.white)}/><path d="M44 62c-4 2-8 0-10-4M56 62c4 2 8 0 10-4" fill="none" stroke="${P.white}" stroke-width="2.6" stroke-linecap="round"/>`+
 `<path d="M47 72v14M53 72v14" stroke="${P.clothS}" stroke-width="1"/>`+
 `<path d="M34 42c0-14 6-24 16-24s16 10 16 24z" ${f(P.dark)}/><path d="M34 42h32" stroke="${P.gold}" stroke-width="2.4"/><path d="M40 20l10-8 10 8" fill="none" stroke="${P.dark}" stroke-width="4"/>`+
 `<path d="M74 98 70 70" stroke="${P.woodS}" stroke-width="3"/><path d="M70 72C58 62 56 40 66 30c8 2 18 6 24 14 4 12 0 22-20 28z" ${f(P.white)}/>`+
 `<path d="M70 72 66 32M70 72l8-38M70 72l16-26M70 72l20-14" stroke="${P.clothS}" stroke-width="1.2"/>`,
tranquoc:
 `<path d="M4 100C4 78 26 70 50 70s46 8 46 30z" ${f(P.leaf)}/>`+
 `<path d="M14 82h72M10 90h80M8 98h84" stroke="${P.leafS}" stroke-width="2"/><path d="M22 76v24M34 72v28M46 70v30M58 70v30M70 72v28M80 76v24" stroke="${P.leafS}" stroke-width="1.2"/>`+
 `<path d="M4 90c0-12 10-20 24-20 2 6 0 14-4 22zM96 90c0-12-10-20-24-20-2 6 0 14 4 22z" ${f(P.gold)}/>`+
 `<path d="M42 66h16v8H42z" ${f(P.skinS)}/>`+face(50,54)+eyes(52,0)+
 `<path d="M40 48l6 1M60 48l-6 1" stroke="${P.metal}" stroke-width="3" stroke-linecap="round"/>`+
 `<path d="M38 60l2 4M62 60l-2 4" stroke="${P.skinS}" stroke-width="1.4"/>`+
 `<path d="M38 62c4 16 8 20 12 20s8-4 12-20c-4 4-20 4-24 0z" ${f(P.metal)}/><path d="M42 63c4-3 12-3 16 0" fill="none" stroke="${P.metalS}" stroke-width="3" stroke-linecap="round"/>`+
 `<path d="M30 46c0-16 8-24 20-24s20 8 20 24l-6-2H36z" ${f(P.metalS)}/><path d="M30 46c-2 8 0 16 4 20M70 46c2 8 0 16-4 20" fill="none" stroke="${P.metalS}" stroke-width="5" stroke-linecap="round"/>`+
 `<path d="M30 44h40" stroke="${P.gold}" stroke-width="2.4"/><path d="M50 22V8" stroke="${P.gold}" stroke-width="3"/><path d="M50 8l-4 6h8z" ${f(P.red)}/>`
});
// Nền làn: dải ngang để cắt khúc giữa hẹp nào cũng đẹp
const band=(y,a,col)=>`<path d="M0 ${y}${a}V100H0z" fill="${col}"/>`;
Object.assign(A.LANE,{
nui:`<rect width="100" height="100" fill="#241d19"/>`+
 band(8,'l20-3 14 4 18-5 16 3 14-4 18 4',"#2c241f")+band(28,'l18 4 16-5 20 3 14-4 18 5 14-3',"#342a23")+band(48,'l14-4 22 5 16-3 18 4 14-5 16 3',"#2c241f")+band(68,'l20 3 14-4 18 5 16-3 16 4 16-3',"#342a23")+band(86,'l16-3 20 4 14-3 22 3 28-2',"#2c241f")+
 `<path d="M0 8l20-3 14 4 18-5 16 3 14-4 18 4M0 28l18 4 16-5 20 3 14-4 18 5 14-3M0 48l14-4 22 5 16-3 18 4 14-5 16 3M0 68l20 3 14-4 18 5 16-3 16 4 16-3M0 86l16-3 20 4 14-3 22 3 28-2" fill="none" stroke="#4a3d33" stroke-width="1.2"/>`+
 `<path d="M46 12v8M54 34v6M48 54v8M52 74v6" stroke="#1a1411" stroke-width="1.4"/>`,
dong:`<rect width="100" height="100" fill="#18241a"/>`+
 band(10,'c30 4 70-4 100 0',"#1e2e1d")+band(30,'c30-4 70 4 100 0',"#223421")+band(50,'c30 4 70-4 100 0',"#1e2e1d")+band(70,'c30-4 70 4 100 0',"#223421")+band(90,'c30 4 70-4 100 0',"#1e2e1d")+
 `<path d="M0 12c30 4 70-4 100 0M0 32c30-4 70 4 100 0M0 52c30 4 70-4 100 0M0 72c30-4 70 4 100 0M0 92c30 4 70-4 100 0" fill="none" stroke="#35503a" stroke-width="1.2"/>`+
 `<path d="M44 26l2-5 1 5M52 46l1-4 2 4M46 66l2-5 1 5M54 86l1-4 2 4" fill="none" stroke="#3c5a34" stroke-width="1.2"/>`,
bien:`<rect width="100" height="100" fill="#0e2330"/>`+
 [8,22,36,50,64,78,92].map((y,i)=>`<path d="M-5 ${y}c8-4 13-4 20 0s13 4 20 0 13-4 20 0 13 4 20 0 13-4 20 0 13 4 20 0" fill="none" stroke="${i%2?'#1c4760':'#255a78'}" stroke-width="${i%2?1.6:1.2}" opacity=".9"/>`).join('')+
 `<circle cx="48" cy="20" r="1" fill="#5c90ad"/><circle cx="54" cy="48" r="1" fill="#5c90ad"/><circle cx="46" cy="76" r="1" fill="#5c90ad"/>`
});
})();

/* ---- Lính ---- */
(function(){const A=window.VDTART,P=A.P,S=A.S;
// nét đôi: viền mực rồi màu (cho chân, cán, dây)
const L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${w+2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const BAMBOO='#a9c25e',BAMBOOS='#6f8a34',GRAY='#9aa3ad',GRAYS='#6b747e',TIGER='#f08a2a';
Object.assign(A.FG,{
// Dân binh: người đội nón lá rộng, áo nâu, cầm giáo tre dựng đứng
danbinh:
 L('M74 98V20',BAMBOO,4.2)+
 `<path d="M72 34h5M72 52h5M72 70h5M72 88h5" stroke="${BAMBOOS}" stroke-width="1.4"/>`+
 `<path d="M74 4l-5 16h10z" fill="${P.metal}" ${S}/><path d="M74 4v16" stroke="${P.metalS}" stroke-width="1"/>`+
 `<path d="M28 98c0-17 6-28 17-31h10c11 3 16 14 16 31z" fill="${P.wood}" ${S}/>`+
 `<path d="M44 67l6 9 6-9" fill="none" stroke="${P.woodS}" stroke-width="2"/><path d="M33 86h33" stroke="${P.redS}" stroke-width="3"/>`+
 `<circle cx="50" cy="54" r="10" fill="${P.skin}" ${S}/><path d="M45 57c2 2 8 2 10 0" fill="none" stroke="${P.skinS}" stroke-width="1.8"/>`+
 `<path d="M46 52h2M53 52h2" stroke="${P.ink}" stroke-width="1.8"/>`+
 `<path d="M22 49L50 26 78 49c-12 4-44 4-56 0z" fill="${P.cloth}" ${S}/>`+
 `<path d="M50 26L35 48M50 26L65 48M50 26v24" stroke="${P.clothS}" stroke-width="1.2"/>`+
 L('M58 74c6-2 10-4 14-6',P.skin,4.5)+`<circle cx="74" cy="67" r="3.6" fill="${P.skin}" ${S}/>`,
// Khiên thủ: khiên tròn lớn chính diện, vành gỗ, sao vàng, núm kim loại; mũi giáo và mũ ló sau khiên
khienthu:
 `<path d="M80 4l-4 14h8z" fill="${P.metal}" ${S}/>`+L('M80 18V30',P.wood,3)+
 `<path d="M36 18c2-9 26-9 28 0z" fill="${P.metal}" ${S}/>`+
 `<circle cx="50" cy="52" r="35" fill="${P.wood}" ${S}/><circle cx="50" cy="52" r="29" fill="${P.red}" ${S}/>`+
 `<circle cx="50" cy="52" r="20" fill="none" stroke="${P.redS}" stroke-width="2.2"/>`+
 `<path d="M50 30l4 14 13-6-9 11 12 7-15 1 3 14-8-12-8 12 3-14-15-1 12-7-9-11 13 6z" fill="${P.gold}" stroke="${P.goldS}" stroke-width="1"/>`+
 `<circle cx="50" cy="52" r="7" fill="${P.metal}" ${S}/><circle cx="48" cy="50" r="2" fill="#fff"/>`+
 [0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*Math.PI/6;return `<circle cx="${(50+32*Math.cos(a)).toFixed(1)}" cy="${(52+32*Math.sin(a)).toFixed(1)}" r="1.4" fill="${P.gold}"/>`}).join('')+
 `<path d="M26 34c6-8 14-12 22-13" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>`,
// Kỵ binh: ngựa nâu phi sang phải, người cưỡi áo xanh đội mũ có ngù đỏ, cầm thương chĩa lên
kybinh:
 `<path d="M22 60c-8 0-12 8-14 16 6-4 10-6 16-7" fill="${P.woodS}" ${S}/>`+
 L('M34 70l-8 14-6 2',P.woodS,4.2)+L('M40 72l-2 16',P.woodS,4.2)+
 L('M62 70l10 10 8-4',P.wood,4.4)+L('M68 66l14 6 4-6',P.wood,4.4)+
 `<path d="M22 64c0-10 9-15 22-15h16c9 0 13 5 13 11s-5 11-13 11H32c-7 0-10-2-10-7z" fill="${P.wood}" ${S}/>`+
 `<path d="M60 54l8-18c2-5 7-7 12-6l9 7c2 2 1 5-2 5l-7-1-7 16z" fill="${P.wood}" ${S}/>`+
 `<path d="M62 50l7-16c2-3 4-4 7-4l-4 6 2 1-5 4 2 1-6 10z" fill="${P.ink}"/>`+
 `<circle cx="81" cy="36" r="1.2" fill="${P.ink}"/><path d="M89 41l-3 1" stroke="${P.ink}" stroke-width="1.2"/>`+
 `<path d="M36 52c0-8 4-14 9-16h7c4 2 6 8 6 16z" fill="${P.blue}" ${S}/><path d="M40 52h17" stroke="${P.gold}" stroke-width="2"/>`+
 `<circle cx="50" cy="28" r="7.5" fill="${P.skin}" ${S}/>`+
 `<path d="M42 26c0-7 4-10 8-10s8 3 8 10z" fill="${P.metal}" ${S}/><path d="M50 16c1-6 5-8 8-8-2 3-4 6-6 8z" fill="${P.red}" ${S}/>`+
 L('M30 64L92 8',P.woodS,2.4)+`<path d="M92 8l-8 2 4 4z" fill="${P.metal}" ${S}/><path d="M84 14l-9 1 4 6z" fill="${P.red}" ${S}/>`+
 L('M54 40l6 6',P.skin,4),
// Tượng binh: voi chiến xám quay trái, vòi cong, ngà trắng, lưng mang bành có mái
tuongbinh:
 `<path d="M34 60c0-14 14-24 32-24s26 10 26 24v26h-9V72h-8v14h-9V72H52v14h-9V72h-6c-2-4-3-8-3-12z" fill="${GRAY}" ${S}/>`+
 `<path d="M44 46c8-4 30-4 40 4l-2 16H46z" fill="${P.red}" ${S}/><path d="M46 62h36" stroke="${P.gold}" stroke-width="2.4"/>`+
 `<path d="M54 46V32h26v14" fill="${P.wood}" ${S}/><path d="M50 32l17-12 17 12z" fill="${P.gold}" ${S}/>`+
 `<circle cx="67" cy="34" r="4.5" fill="${P.skin}" ${S}/>`+L('M73 40L76 8',P.woodS,2)+`<path d="M76 8l-3 6h6z" fill="${P.metal}" ${S}/>`+
 `<circle cx="28" cy="52" r="15" fill="${GRAY}" ${S}/>`+
 `<path d="M34 42c8-2 14 4 13 14-1 8-6 12-12 10z" fill="${GRAYS}" ${S}/>`+
 `<path d="M18 58c-8 6-8 18-2 24 3 3 7 1 5-2-4-5-3-12 2-16" fill="${GRAY}" ${S}/>`+
 `<path d="M24 62c-4 6-10 8-16 6 4 4 12 4 18-2" fill="${P.white}" ${S}/>`+
 `<circle cx="24" cy="49" r="1.8" fill="${P.ink}"/><path d="M17 50c2-4 6-5 9-4" fill="none" stroke="${GRAYS}" stroke-width="1.4"/>`,
// Thủy binh: lính đứng trên bè tre giữa sóng, tay cầm chĩa ba
thuybinh:
 `<path d="M0 72c10-5 20-5 30 0s20 5 30 0 20-5 30 0 10 3 10 3v25H0z" fill="${P.water}" ${S}/>`+
 [0,1,2,3,4].map(i=>`<rect x="${14+i*14}" y="64" width="15" height="9" rx="4.5" fill="${i%2?BAMBOO:BAMBOOS}" ${S}/>`).join('')+
 `<path d="M0 84c10-4 20-4 30 0s20 4 30 0 20-4 30 0 10 2 10 2" fill="none" stroke="${P.foam}" stroke-width="2" stroke-linecap="round"/>`+
 `<path d="M36 66c0-14 4-24 12-27h8c8 3 11 13 11 27z" fill="${P.blue}" ${S}/>`+
 `<path d="M40 54h24" stroke="${P.blueS}" stroke-width="3"/>`+
 `<circle cx="52" cy="30" r="9" fill="${P.skin}" ${S}/>`+
 `<path d="M42 28c0-8 5-12 10-12s10 4 10 12c-4-2-16-2-20 0z" fill="${P.red}" ${S}/><path d="M61 25l8 4-7 2" fill="${P.red}" ${S}/>`+
 `<path d="M48 31h2M55 31h2" stroke="${P.ink}" stroke-width="1.8"/>`+
 L('M26 70L28 8',P.woodS,2.6)+
 `<path d="M20 18c0-8 2-10 2-14M28 18V3M36 18c0-8-2-10-2-14M20 18h16" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`+
 `<path d="M20 18c0-8 2-10 2-14M28 18V3M36 18c0-8-2-10-2-14M20 18h16" fill="none" stroke="${P.metal}" stroke-width="2" stroke-linecap="round"/>`+
 L('M40 48c-4 2-8 4-11 4',P.skin,4.5),
// Song đao: hai thanh đao cong bắt chéo, chuôi quấn đỏ, tua đỏ
songdao:
 [0,1].map(i=>`<g ${i?'transform="translate(100 0) scale(-1 1)"':''}>`+
  `<path d="M30 76C44 56 62 34 88 10c-4 12-16 30-34 50-8 9-14 15-20 20z" fill="${P.metal}" ${S}/>`+
  `<path d="M34 72C48 54 64 34 84 15" fill="none" stroke="${P.metalS}" stroke-width="1.4"/>`+
  `<ellipse cx="31" cy="77" rx="9" ry="4" transform="rotate(-45 31 77)" fill="${P.gold}" ${S}/>`+
  L('M28 80L16 94',P.red,4.6)+`<circle cx="15" cy="95" r="3" fill="${P.gold}" ${S}/>`+
  `<path d="M14 97c-2 2-6 2-8 1M14 97c0 3-2 5-4 6" fill="none" stroke="${P.red}" stroke-width="2.2" stroke-linecap="round"/></g>`).join('')+
 `<circle cx="50" cy="45" r="3" fill="${P.white}" opacity=".9"/><path d="M50 37v16M42 45h16" stroke="${P.white}" stroke-width="1.2" opacity=".8"/>`,
// Nỏ thần: nỏ lớn nằm ngang trên giá ba chân, mũi tên đồng lắp sẵn
nothan:
 L('M50 66L30 96',P.woodS,4)+L('M50 66L70 96',P.woodS,4)+L('M50 66V98',P.wood,4)+
 `<path d="M8 40C24 22 40 26 50 32 60 26 76 22 92 40l-3 4C76 30 60 32 50 38 40 32 24 30 11 44z" fill="${P.wood}" ${S}/>`+
 `<path d="M10 42L50 54 90 42" fill="none" stroke="${P.white}" stroke-width="1.3"/>`+
 `<rect x="45" y="26" width="10" height="44" rx="2" fill="${P.wood}" ${S}/><path d="M47 30v36" stroke="${P.woodS}" stroke-width="1.4"/>`+
 `<rect x="43" y="52" width="14" height="6" fill="${P.gold}" ${S}/><rect x="44" y="64" width="12" height="5" fill="${P.goldS}" ${S}/>`+
 L('M50 54V18',P.woodS,2.2)+`<path d="M50 6l-6 13h12z" fill="${P.gold}" ${S}/>`+
 `<path d="M47 58l-3 6 6-3 6 3-3-6" fill="${P.red}" ${S}/>`+
 `<circle cx="10" cy="42" r="2.4" fill="${P.gold}" ${S}/><circle cx="90" cy="42" r="2.4" fill="${P.gold}" ${S}/>`,
// Hổ báo kỵ: hổ vằn lao sang phải, đuôi cong vút, người cưỡi giáp đỏ vung đao
hobao:
 `<path d="M18 62c-8-4-12-14-8-22 2 6 6 10 12 12" fill="${TIGER}" ${S}/>`+
 L('M30 70l-10 10-6 0',P.fireS,4.6)+L('M38 72l4 14',P.fireS,4.6)+L('M62 72l12 12h6',TIGER,4.8)+L('M68 68l18 6',TIGER,4.8)+
 `<path d="M18 62c0-9 10-14 24-14h20c12 0 18 6 18 14s-6 12-18 12H30c-8 0-12-4-12-12z" fill="${TIGER}" ${S}/>`+
 `<path d="M28 52l4 10M38 50l3 12M48 49l2 12M58 50l1 10" stroke="${P.ink}" stroke-width="2.2" stroke-linecap="round"/>`+
 `<path d="M30 72c10 2 30 2 40 0" fill="none" stroke="${P.white}" stroke-width="2"/>`+
 `<circle cx="80" cy="52" r="12" fill="${TIGER}" ${S}/><path d="M70 42l1-7 6 4zM86 41l4-6 2 7z" fill="${TIGER}" ${S}/>`+
 `<path d="M82 56c4 0 8 2 10 0-1 4-6 7-11 6z" fill="${P.white}" ${S}/>`+
 `<path d="M76 47l4 2M86 47l3 1" stroke="${P.ink}" stroke-width="2"/><circle cx="86" cy="50" r="1.4" fill="${P.ink}"/>`+
 `<path d="M74 58l3-6M72 46l2 4" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M38 50c0-9 4-15 9-17h7c4 2 6 8 6 17z" fill="${P.red}" ${S}/><path d="M42 44h16" stroke="${P.gold}" stroke-width="2.2"/>`+
 `<circle cx="51" cy="26" r="7" fill="${P.skin}" ${S}/><path d="M43 24c0-7 4-10 8-10s8 3 8 10z" fill="${P.gold}" ${S}/>`+
 `<path d="M44 16l-4-6 6 3M58 16l4-6-6 3" fill="${P.gold}" ${S}/>`+
 L('M58 38l8-8',P.skin,4)+
 `<path d="M64 32C70 20 80 12 92 10 86 18 76 26 67 35z" fill="${P.metal}" ${S}/>`,
// Trống trận: trống đồng Đông Sơn nhìn chếch trên, mặt có sao và vành hoa văn, hai dùi bắt chéo
trongtran:
 L('M20 10l26 30',P.woodS,3.4)+L('M80 10L54 40',P.woodS,3.4)+
 `<circle cx="20" cy="10" r="4.5" fill="${P.red}" ${S}/><circle cx="80" cy="10" r="4.5" fill="${P.red}" ${S}/>`+
 `<path d="M14 46c0 10 4 16 8 20l-2 22c0 4 60 4 60 0l-2-22c4-4 8-10 8-20z" fill="${P.goldS}" ${S}/>`+
 `<path d="M18 62c20 6 44 6 64 0M20 74c20 5 40 5 60 0" fill="none" stroke="${P.gold}" stroke-width="2.4"/>`+
 `<path d="M24 80l4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6" fill="none" stroke="${P.ink}" stroke-width="1.1" opacity=".7"/>`+
 `<ellipse cx="50" cy="46" rx="36" ry="13" fill="${P.gold}" ${S}/>`+
 `<ellipse cx="50" cy="46" rx="28" ry="10" fill="none" stroke="${P.goldS}" stroke-width="1.6"/>`+
 `<ellipse cx="50" cy="46" rx="19" ry="6.8" fill="none" stroke="${P.goldS}" stroke-width="1.2" stroke-dasharray="2 2"/>`+
 `<path d="M50 39l2 5 9 2-9 2-2 5-2-5-9-2 9-2z" fill="${P.white}" stroke="${P.goldS}" stroke-width=".8"/>`+
 `<path d="M14 46c0 3 1 6 2 8M86 46c0 3-1 6-2 8" stroke="${P.ink}" stroke-width="1.2" fill="none"/>`,
// Thuyền chiến: thuyền gỗ mũi vẽ mắt, buồm đỏ có nan, cờ và mái chèo, trên sóng
thuyenchien:
 L('M50 62V10',P.woodS,2.8)+
 `<path d="M52 14c18 2 30 8 34 20-4 12-16 20-34 22z" fill="${P.red}" ${S}/>`+
 `<path d="M52 24c14 1 24 4 32 8M52 34h34M52 44c14 0 24-2 32-6" fill="none" stroke="${P.redS}" stroke-width="1.6"/>`+
 `<path d="M48 18c-14 4-24 12-26 24 8 6 18 8 26 8z" fill="${P.cloth}" ${S}/><path d="M48 28c-10 2-18 6-22 10M48 40c-10 0-16-1-22-2" fill="none" stroke="${P.clothS}" stroke-width="1.4"/>`+
 `<path d="M50 10l14-4-14-4z" fill="${P.gold}" ${S}/>`+
 L('M24 70l-8 14M36 72l-6 14M48 72l-4 14',P.wood,2.2)+
 `<path d="M6 58h88c-4 10-12 16-24 18H24C14 74 8 68 6 58z" fill="${P.wood}" ${S}/>`+
 `<path d="M10 64h80" stroke="${P.woodS}" stroke-width="2"/><path d="M6 58l-4-8 10 6z" fill="${P.wood}" ${S}/>`+
 `<ellipse cx="82" cy="65" rx="4" ry="3" fill="${P.white}" ${S}/><circle cx="83" cy="65" r="1.6" fill="${P.ink}"/>`+
 `<path d="M0 80c10-5 20-5 30 0s20 5 30 0 20-5 30 0 10 3 10 3v17H0z" fill="${P.water}" ${S}/>`+
 `<path d="M4 90c8-3 16-3 24 0s16 3 24 0 16-3 24 0 16 3 24 0" fill="none" stroke="${P.foam}" stroke-width="2" stroke-linecap="round"/>`,
// Lính lặn: người lặn dưới mặt nước, ngậm ống sậy thò lên trên sóng, bọt khí
linhlan:
 `<path d="M0 34c10-6 20-6 30 0s20 6 30 0 20-6 30 0 10 4 10 4v62H0z" fill="${P.water}" ${S}/>`+
 `<path d="M0 34c10-6 20-6 30 0s20 6 30 0 20-6 30 0 10 4 10 4" fill="none" stroke="${P.foam}" stroke-width="2.4"/>`+
 `<path d="M0 70c20 6 50 8 100 2v28H0z" fill="${P.waterS}"/>`+
 L('M62 64L74 10',BAMBOO,3.6)+`<path d="M70 26h6M68 44h6" stroke="${BAMBOOS}" stroke-width="1.2"/>`+
 `<path d="M28 100c0-14 6-24 18-26h10c10 2 14 10 14 26z" fill="${P.dark}" ${S}/>`+
 `<circle cx="50" cy="60" r="12" fill="${P.skin}" ${S}/>`+
 `<path d="M38 58c0-10 6-14 12-14s12 4 12 14c-6-3-18-3-24 0z" fill="${P.dark}" ${S}/>`+
 `<path d="M43 61c1-1 3-1 4 0M53 61c1-1 3-1 4 0" fill="none" stroke="${P.ink}" stroke-width="1.8"/>`+
 `<path d="M54 67l9-2" stroke="${P.ink}" stroke-width="3" stroke-linecap="round"/>`+
 `<circle cx="36" cy="44" r="3" fill="none" stroke="${P.foam}" stroke-width="1.4"/><circle cx="32" cy="36" r="2" fill="none" stroke="${P.foam}" stroke-width="1.2"/><circle cx="38" cy="30" r="1.4" fill="none" stroke="${P.foam}" stroke-width="1"/>`+
 `<path d="M10 52c6-2 10-2 14 0M78 56c4-2 8-2 12 0M14 84c6-2 12-2 18 0" fill="none" stroke="${P.foam}" stroke-width="1.2" opacity=".6"/>`,
// Thích khách: người bịt mặt đen chỉ lộ mắt, khăn đỏ bay, tay giơ dao găm
thichkhach:
 `<path d="M22 50c-10-2-18 4-20 10 8-4 14-2 20 0" fill="${P.red}" ${S}/>`+
 `<path d="M24 100c0-20 8-34 22-38h10c14 4 20 18 20 38z" fill="${P.dark}" ${S}/>`+
 `<path d="M40 64l10 12 10-12" fill="none" stroke="${P.red}" stroke-width="3"/>`+
 `<circle cx="50" cy="44" r="17" fill="${P.dark}" ${S}/>`+
 `<path d="M36 40c8-3 20-3 28 0v8c-8 2-20 2-28 0z" fill="${P.skin}" ${S}/>`+
 `<path d="M39 43l8 2M61 43l-8 2" stroke="${P.ink}" stroke-width="2.2" stroke-linecap="round"/>`+
 `<ellipse cx="44" cy="45.5" rx="2.6" ry="1.6" fill="${P.white}"/><ellipse cx="56" cy="45.5" rx="2.6" ry="1.6" fill="${P.white}"/>`+
 `<circle cx="44.6" cy="45.6" r="1" fill="${P.ink}"/><circle cx="55.4" cy="45.6" r="1" fill="${P.ink}"/>`+
 `<path d="M36 34c8-6 20-6 28 0" fill="none" stroke="${P.red}" stroke-width="3"/><path d="M64 34l12-4-6 8z" fill="${P.red}" ${S}/>`+
 L('M70 74c6-8 10-16 12-24',P.dark,6)+
 `<rect x="77" y="44" width="10" height="5" rx="1" fill="${P.gold}" ${S}/>`+
 `<path d="M80 44L86 14 90 44z" fill="${P.metal}" ${S}/><path d="M85 40l1-22" stroke="${P.metalS}" stroke-width="1"/>`,
// Quân y: bầu hồ lô buộc dây đỏ, nút gỗ, cành lá thuốc bên cạnh
quany:
 `<path d="M70 92C66 70 72 44 88 26" fill="none" stroke="${P.leafS}" stroke-width="2.4"/>`+
 [[80,36,40],[74,52,-30],[86,48,60],[70,68,-40],[78,64,30]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="4" transform="rotate(${r} ${x} ${y})" fill="${P.leaf}" ${S}/>`).join('')+
 `<path d="M24 92C14 92 10 84 10 76c0-10 8-16 14-18-4-4-6-8-6-12 0-8 6-14 14-14s14 6 14 14c0 4-2 8-6 12 6 2 14 8 14 18 0 8-4 16-14 16z" fill="${P.gold}" ${S}/>`+
 `<path d="M18 70c-2 8 0 14 4 18" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" opacity=".7"/>`+
 `<path d="M44 82c2-6 2-12-2-18" fill="none" stroke="${P.goldS}" stroke-width="3" stroke-linecap="round"/>`+
 `<path d="M22 57c6 3 14 3 20 0" fill="none" stroke="${P.red}" stroke-width="3.4"/>`+
 `<path d="M40 58c4 6 4 14 0 20M42 58c8 4 10 12 8 18" fill="none" stroke="${P.red}" stroke-width="2.2" stroke-linecap="round"/>`+
 `<rect x="27" y="24" width="10" height="9" rx="2" fill="${P.wood}" ${S}/>`+
 `<path d="M28 76h8M32 72v8" stroke="${P.red}" stroke-width="3" stroke-linecap="round"/>`,
// Xe chắn: tấm chắn ván gỗ đứng trên hai bánh, chông trên đỉnh, tên cắm chi chít
xechan:
 `<path d="M14 26l4-10 4 10M30 26l4-10 4 10M46 26l4-10 4 10M62 26l4-10 4 10M78 26l4-10 4 10" fill="${P.metal}" ${S}/>`+
 `<rect x="12" y="24" width="76" height="52" rx="2" fill="${P.wood}" ${S}/>`+
 `<path d="M27 24v52M42 24v52M58 24v52M73 24v52" stroke="${P.woodS}" stroke-width="1.6"/>`+
 `<path d="M12 36h76M12 64h76" stroke="${P.woodS}" stroke-width="4"/>`+
 `<circle cx="18" cy="36" r="1.6" fill="${P.gold}"/><circle cx="82" cy="36" r="1.6" fill="${P.gold}"/><circle cx="18" cy="64" r="1.6" fill="${P.gold}"/><circle cx="82" cy="64" r="1.6" fill="${P.gold}"/>`+
 `<rect x="44" y="44" width="12" height="8" rx="1" fill="${P.dark}" ${S}/>`+
 [[34,44,30],[64,36,40],[52,58,20],[22,60,35],[78,56,25]].map(([x,y,r])=>`<g transform="rotate(${r} ${x} ${y})"><path d="M${x} ${y}h-18" stroke="${P.ink}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x} ${y}h-18" stroke="${P.cloth}" stroke-width="1.6" stroke-linecap="round"/><path d="M${x-18} ${y}l-5-4h4l3 4-3 4h-4z" fill="${P.red}" stroke="${P.ink}" stroke-width=".9" stroke-linejoin="round"/></g>`).join('')+
 `<circle cx="26" cy="84" r="11" fill="${P.woodS}" ${S}/><circle cx="26" cy="84" r="3" fill="${P.gold}" ${S}/><path d="M26 74v20M16 84h20" stroke="${P.wood}" stroke-width="2"/>`+
 `<circle cx="74" cy="84" r="11" fill="${P.woodS}" ${S}/><circle cx="74" cy="84" r="3" fill="${P.gold}" ${S}/><path d="M74 74v20M64 84h20" stroke="${P.wood}" stroke-width="2"/>`
});})();

/* ---- vẽ lại để không trùng vật thể: Gầm thét (chiêng), Điệu hổ (cần câu trước hang), Nhấn chìm (xoáy nước) ---- */
(function(){const A=window.VDTART,P=A.P,S=A.S;
const s=(w)=>'stroke="'+P.ink+'" stroke-width="'+(w||1.6)+'" stroke-linejoin="round" stroke-linecap="round"';
Object.assign(A.FG,{
// Gầm thét: chiêng đồng lớn treo trên giá gỗ, vòng chấn động đồng tâm lan ra
gamthet:
 `<circle cx="50" cy="54" r="44" fill="none" stroke="#fff4cf" stroke-width="2" opacity=".35"/>`+
 `<circle cx="50" cy="54" r="38" fill="none" stroke="#fff4cf" stroke-width="2.6" opacity=".55"/>`+
 `<path d="M10 96V14M90 96V14" stroke="${P.woodS}" stroke-width="6" stroke-linecap="round"/><path d="M10 96V14M90 96V14" ${s(1)}/>`+
 `<path d="M4 16h92" stroke="${P.wood}" stroke-width="7" stroke-linecap="round"/><path d="M4 16h92" ${s(1)}/>`+
 `<path d="M4 12l-2 8M96 12l2 8" stroke="${P.gold}" stroke-width="2.4"/>`+
 `<path d="M40 18l4 10M60 18l-4 10" stroke="${P.red}" stroke-width="2.4"/>`+
 `<circle cx="50" cy="54" r="27" fill="${P.gold}" ${S}/>`+
 `<circle cx="50" cy="54" r="21" fill="none" stroke="${P.goldS}" stroke-width="2.4"/>`+
 `<circle cx="50" cy="54" r="9" fill="#f6d77a" ${S}/>`+
 `<path d="M36 40c4-4 10-6 16-6" fill="none" stroke="#fff6cf" stroke-width="2.4"/>`+
 `<path d="M66 92L80 72" stroke="${P.wood}" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="81" cy="70" rx="6" ry="5" transform="rotate(-35 81 70)" fill="${P.red}" ${S}/>`,
// Điệu hổ ly sơn: cần câu tre cong treo miếng thịt mồi trước cửa hang núi tối
dieuho:
 `<path d="M-2 98V58L22 20l18 14 14-18 26 26 22 18v38z" fill="#5a4c45" ${S}/>`+
 `<path d="M22 20l-6 12 8-4 4 6zM54 16l-4 10 6-2 4 6z" fill="#d9cfb4"/>`+
 `<path d="M30 98V74c0-14 8-24 20-24s20 10 20 24v24z" fill="#0f0a0c" ${S}/>`+
 `<path d="M36 98V76c0-10 6-18 14-18" fill="none" stroke="#2a2024" stroke-width="3"/>`+
 `<path d="M8 60l6 4M78 50l8 4M86 70l8 2" stroke="#3d322d" stroke-width="2"/>`+
 `<path d="M98 96C90 60 76 34 60 26" fill="none" stroke="${P.goldS}" stroke-width="4.5" stroke-linecap="round"/><path d="M98 96C90 60 76 34 60 26" fill="none" stroke="${P.ink}" stroke-width="1"/>`+
 `<path d="M92 72l3-2M84 52l3-2M74 38l3-1" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M60 26V58" stroke="${P.white}" stroke-width="1.1"/>`+
 `<path d="M52 64c-2-6 4-10 8-8 6-2 10 4 8 8-2 6-14 6-16 0z" fill="#d05050" ${S}/><path d="M56 60c2 2 6 2 8 0" stroke="#f4b0a0" stroke-width="1.6"/>`+
 `<path d="M60 58l-2 4" stroke="${P.metal}" stroke-width="1.4"/>`,
// Nhấn chìm: xoáy nước hút mũ trụ và mũi giáo chìm xuống, bọt khí nổi lên
nhanchim:
 `<ellipse cx="50" cy="66" rx="47" ry="28" fill="${P.waterS}" ${S}/>`+
 `<path d="M8 66c8-16 44-22 66-12 16 8 12 22-4 24-16 2-30-4-30-12 0-8 14-10 22-6" fill="none" stroke="${P.water}" stroke-width="7"/>`+
 `<path d="M8 66c8-16 44-22 66-12 16 8 12 22-4 24-16 2-30-4-30-12 0-8 14-10 22-6" fill="none" stroke="${P.foam}" stroke-width="1.8"/>`+
 `<ellipse cx="54" cy="66" rx="9" ry="4.5" fill="#0d2c44"/>`+
 `<path d="M30 70L76 18" stroke="${P.wood}" stroke-width="3.4" stroke-linecap="round"/><path d="M76 18l-10 3 5 5z" fill="${P.metal}" ${S}/><path d="M66 30l4 4" stroke="${P.red}" stroke-width="3"/>`+
 `<g transform="rotate(-24 40 56)"><path d="M26 62c0-12 6-20 14-20s14 8 14 20z" fill="${P.metal}" ${S}/>`+
 `<path d="M24 62h32" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/><path d="M24 62h32" stroke="${P.metalS}" stroke-width="2"/>`+
 `<path d="M40 42V34" stroke="${P.ink}" stroke-width="1.6"/><path d="M40 34c-4-6 2-10 4-4z" fill="${P.red}" ${s(1.2)}/>`+
 `<path d="M32 52c2-4 4-6 8-7" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/></g>`+
 `<circle cx="62" cy="40" r="3" fill="none" stroke="${P.foam}" stroke-width="1.4"/><circle cx="68" cy="30" r="2.2" fill="none" stroke="${P.foam}" stroke-width="1.2"/><circle cx="58" cy="24" r="1.6" fill="none" stroke="${P.foam}" stroke-width="1.2"/>`+
 `<circle cx="22" cy="84" r="1.6" fill="${P.foam}"/><circle cx="84" cy="76" r="1.6" fill="${P.foam}"/>`
});})();

/* ---- vẽ lại: Gầm thét (miệng gầm), Tường khiên (hàng khiên đứng), nền làn Núi ---- */
(function(){const A=window.VDTART,P=A.P,S=A.S;const f=c=>'fill="'+c+'" '+S;
const G='#3a9a63',GS='#22633e',GL='#5fc489';
let sh='';[5,23,41,59,77].forEach((x,i)=>{const c=i%2?GS:G;
 sh+=`<path d="M${x} 94V30L${x+9} 12L${x+18} 30V94z" ${f(c)}/>`+
 `<path d="M${x+3} 91V31L${x+9} 19L${x+15} 31V91z" fill="none" stroke="${P.gold}" stroke-width="1.8" stroke-linejoin="round"/>`+
 `<path d="M${x+9} 46l4 7-4 7-4-7z" fill="${P.gold}"/><path d="M${x+5} 34v20" stroke="${GL}" stroke-width="1.6" opacity=".6"/>`;});
Object.assign(A.FG,{
// Gầm thét: miệng gầm cận cảnh, nanh nhọn, sóng chấn động hình nón toả ra
gamthet:
 `<path d="M60 30 98 6M62 50h36M60 70l38 24" stroke="${P.white}" stroke-width="1.4" opacity=".55"/>`+
 `<path d="M72 30Q84 50 72 70M82 22Q98 50 82 78M92 14Q108 50 92 86" fill="none" stroke="${P.white}" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>`+
 `<path d="M8 50C10 22 50 14 64 34c6 9 6 23 0 32C50 86 10 78 8 50z" ${f('#e8892e')}/>`+
 `<path d="M14 50C16 30 48 24 58 38c5 7 5 17 0 24C48 76 16 70 14 50z" ${f(P.redS)}/>`+
 `<path d="M18 50C20 34 46 30 54 40c4 6 4 14 0 20C46 70 20 66 18 50z" fill="#2a0f0f"/>`+
 `<path d="M24 62c6-6 20-6 26 0-6 6-20 6-26 0z" fill="#d46a6a" stroke="${P.ink}" stroke-width="1.2"/>`+
 `<path d="M22 38l5 14 4-15zM46 36l3 14 5-12z" ${f(P.white)}/><path d="M32 36l2 6 3-6zM39 35l2 6 2-6z" fill="${P.white}"/>`+
 `<path d="M24 66l4-10 4 11zM44 67l4-11 3 10z" ${f(P.white)}/>`+
 `<path d="M10 40c-4-2-6-6-6-10M12 62c-4 2-6 6-6 10" fill="none" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/>`,
// Tường khiên: hàng khiên thuôn dài đầu nhọn sơn xanh lục, viền vàng, đứng sát nhau
tuongkhien: `<path d="M2 95h96" stroke="${P.ink}" stroke-width="1.6"/>`+sh
});
const ledge=(y,pts,c)=>`<path d="M0 ${y}${pts}V100H0z" fill="${c}"/>`;
Object.assign(A.LANE,{
nui:`<rect width="100" height="100" fill="#221b17"/>`+
 ledge(6,'h22l6 5h18l5-4h20l6 6h23',"#2b221d")+ledge(22,'h14l6-4h24l5 5h16l6-4h29',"#33291f")+
 ledge(38,'h26l5 5h20l6-5h18l4 4h21',"#2b221d")+ledge(55,'h10l6-5h28l4 5h22l6-4h24',"#33291f")+
 ledge(72,'h20l6 4h22l5-5h20l5 4h22',"#2b221d")+ledge(88,'h16l5-4h26l6 4h24l4-3h19',"#33291f")+
 `<path d="M0 6h22l6 5h18l5-4h20l6 6h23M0 22h14l6-4h24l5 5h16l6-4h29M0 38h26l5 5h20l6-5h18l4 4h21M0 55h10l6-5h28l4 5h22l6-4h24M0 72h20l6 4h22l5-5h20l5 4h22M0 88h16l5-4h26l6 4h24l4-3h19" fill="none" stroke="#4d4035" stroke-width="1.3"/>`+
 `<path d="M42 21c1-3 2-4 3-5 0 2 1 3 2 5M56 54c1-3 2-4 3-5 0 2 1 3 2 5M46 87c1-3 2-4 3-5 0 2 1 3 2 5" fill="none" stroke="#4f6a3a" stroke-width="1.4" stroke-linecap="round"/>`
});
})();

/* ---- Lính mới: Đạo tặc, Quỷ diện, Sứ giả, Đài lửa, Lính hoả mù ---- */
(function(){const A=window.VDTART,P=A.P,S=A.S;const f=c=>'fill="'+c+'" '+S;
const L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${w+2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const GRAY='#9aa3ad',GRAYS='#6b747e',SMOKE='#cfd3d8',SMOKES='#8f969e';
let stakes='';for(let i=0;i<7;i++){const x=2+i*14;stakes+=`<path d="M${x} 100V${52+(i%2)*4}l7-8 7 8V100z" ${f(i%2?P.wood:P.woodS)}/>`;}
Object.assign(A.FG,{
// Đạo tặc: móc sắt ba chấu bấu đỉnh hàng rào cọc gỗ, dây thừng buông xuống, đôi mắt kẻ trộm ló qua khe
daotac:
 stakes+`<path d="M0 78h100" stroke="${P.woodS}" stroke-width="3"/>`+
 `<path d="M26 54c0-9 6-14 12-14s12 5 12 14z" ${f(P.dark)}/><path d="M28 50h20" stroke="${P.skin}" stroke-width="5"/>`+
 `<path d="M33 50h2M41 50h2" stroke="${P.ink}" stroke-width="2.2" stroke-linecap="round"/>`+
 L('M70 46C72 62 64 74 72 96',P.cloth,2.6)+
 `<path d="M70 46V30" stroke="${P.ink}" stroke-width="5.4" stroke-linecap="round"/><path d="M70 46V30" stroke="${P.metal}" stroke-width="3" stroke-linecap="round"/>`+
 `<path d="M70 32c-8 0-12 4-12 12M70 32c8 0 12 4 12 12M70 30c0-6 0-10 0-14" fill="none" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/>`+
 `<path d="M70 32c-8 0-12 4-12 12M70 32c8 0 12 4 12 12M70 30c0-6 0-10 0-14" fill="none" stroke="${P.metal}" stroke-width="2.6" stroke-linecap="round"/>`+
 `<path d="M56 44l2 4 2-4M80 44l2 4 2-4" fill="${P.metal}" stroke="${P.ink}" stroke-width="1"/><circle cx="70" cy="47" r="2.6" ${f(P.metalS)}/>`,
// Quỷ diện: mặt nạ quỷ đỏ có sừng cong, mắt vàng, nanh trắng, lông mày lửa
quydien:
 `<path d="M24 34C14 26 10 12 14 4c4 10 12 16 20 20zM76 34c10-8 14-22 10-30-4 10-12 16-20 20z" ${f(P.cloth)}/>`+
 `<path d="M18 14l6 2M84 14l-6 2" stroke="${P.clothS}" stroke-width="1.6"/>`+
 `<path d="M50 20c20 0 32 12 32 30 0 22-14 40-32 40S18 72 18 50c0-18 12-30 32-30z" ${f(P.red)}/>`+
 `<path d="M24 44c6-8 16-10 22-4-8 0-14 3-22 4zM76 44c-6-8-16-10-22-4 8 0 14 3 22 4z" ${f(P.ink)}/>`+
 `<path d="M30 52c4-5 12-5 15 1-5 3-11 3-15-1zM70 52c-4-5-12-5-15 1 5 3 11 3 15-1z" ${f(P.gold)}/>`+
 `<circle cx="38" cy="52" r="2.2" fill="${P.ink}"/><circle cx="62" cy="52" r="2.2" fill="${P.ink}"/>`+
 `<path d="M46 58l4 8 4-8" fill="none" stroke="${P.redS}" stroke-width="2.4"/>`+
 `<path d="M32 72c8 8 28 8 36 0-4 10-12 14-18 14s-14-4-18-14z" ${f('#2a0f0f')}/>`+
 `<path d="M36 74l3 9 3-7zM64 74l-3 9-3-7z" ${f(P.white)}/>`+
 `<path d="M50 22v12M42 24l3 9M58 24l-3 9" stroke="${P.gold}" stroke-width="2" stroke-linecap="round"/>`,
// Sứ giả: tay cầm lệnh bài gỗ sơn son chữ vàng, tua đỏ đung đưa
sugia:
 `<path d="M34 10h32l4 6v56l-4 6H34l-4-6V16z" ${f(P.redS)}/><path d="M38 16h24v56H38z" ${f(P.red)}/>`+
 `<path d="M44 26h12M50 22v12M44 40h12M46 46l4 6 4-6M44 60h12M50 56v10" stroke="${P.gold}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`+
 `<circle cx="50" cy="13" r="3" ${f(P.gold)}/>`+
 L('M50 78v8',P.gold,2)+`<path d="M44 86h12l-2 12h-8z" ${f(P.red)}/><path d="M47 88v9M50 88v10M53 88v9" stroke="${P.redS}" stroke-width="1.2"/>`+
 `<path d="M14 98c0-14 6-22 14-26l6 2v12l-8 12z" ${f(P.skin)}/><path d="M26 70c4-2 8-2 10 2l-2 8c-4 0-8 0-10-4z" ${f(P.skin)}/>`+
 `<path d="M8 100c2-8 6-12 10-14l6 14z" ${f(P.blue)}/>`,
// Đài lửa: tháp canh đá thuôn, đỉnh có giỏ sắt cháy rực, khói bốc
dailua:
 `<path d="M60 22c6-6 4-12 10-16 0 6 6 8 4 14" fill="${SMOKE}" opacity=".6"/>`+
 `<path d="M34 98l8-60h16l8 60z" ${f(GRAY)}/>`+
 `<path d="M37 82h26M39 66h22M41 50h18M50 38v12M44 50v16M56 50v16M48 66v16M52 82v16M42 82v16M58 82v16" stroke="${GRAYS}" stroke-width="1.4"/>`+
 `<path d="M45 98v-10a5 5 0 0110 0v10z" fill="${P.dark}"/>`+
 `<path d="M36 38h28l-3 6H39z" ${f(P.metalS)}/><path d="M38 38l-2-6h28l-2 6" fill="none" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M38 32c-2-10 4-14 6-22 2 6 4 4 6-4 2 8 6 10 6 4 4 6 8 12 6 22z" ${f(P.fireS)}/>`+
 `<path d="M42 32c-1-6 3-8 4-13 2 4 3 2 4-3 2 6 4 6 4 2 3 4 4 8 3 14z" fill="${P.fire}"/>`+
 `<path d="M47 32c0-4 2-6 3-8 1 3 3 5 2 8z" fill="#fff3c4"/>`,
// Lính hoả mù: quả cầu đất nung ngòi đang cháy, khói xám cuộn dày quanh
hoamu:
 `<path d="M4 46c0-8 8-12 14-8 2-8 14-10 18-2 6-4 14 0 12 8" fill="${SMOKES}" ${S}/>`+
 `<path d="M56 30c0-8 10-12 16-6 4-6 16-4 16 4 8 0 10 10 4 14H58c-4 0-6-6-2-12z" fill="${SMOKE}" ${S}/>`+
 `<circle cx="46" cy="66" r="24" ${f('#a8603a')}/><path d="M26 60c8 6 32 6 40 0M24 70c10 6 34 6 44 0" fill="none" stroke="#7a3f22" stroke-width="2"/>`+
 `<path d="M36 52c4-4 10-5 14-4" fill="none" stroke="#e8b48a" stroke-width="2.4" stroke-linecap="round"/>`+
 `<path d="M40 44h12v-5H40z" ${f(P.woodS)}/>`+L('M46 39c0-8 6-10 10-16',P.cloth,1.8)+
 `<path d="M56 23l-3-6 6 1 3-5 1 6 6 1-6 3z" ${f(P.fire)}/>`+
 `<path d="M60 92c0-6 6-9 11-6 2-6 12-6 14 0 6 0 8 8 4 12H62c-2-1-2-4-2-6z" fill="${SMOKE}" ${S}/>`+
 `<path d="M2 96c0-6 6-8 10-5 3-5 11-4 12 1 4 0 6 6 2 8H4z" fill="${SMOKES}" ${S}/>`
});})();

/* ---- Mưu mới (Tam thập lục kế), đợt 1 ---- */

/* ---- Mưu mới (đợt D): Tam thập lục kế ---- */
(function(){const A=window.VDTART,P=A.P,S=A.S;const f=c=>'fill="'+c+'" '+S;
const L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${w+2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SHELL='#c9a36a',SHELLS='#8f6a3a',CICADA='#5f8a4c',CICADAS='#3d5e31',WING='#d9f1ff';
const STRAW='#d9b76a',STRAWS='#a9873c',IRON='#4a4f57',IRONS='#2c3036',STONE='#b6a58c',STONES='#7e6f5a';
const PINK='#f4a7b9',PINKS='#c96a83';
Object.assign(A.FG,{
// Kim thiền thoát xác: xác ve sầu rỗng màu hổ phách bám trên cành, lưng nứt toác; con ve xanh thật bay vút lên góc trên
kimthien:
 L('M2 86C30 78 60 82 98 70',P.woodS,5)+L('M60 81l10-14',P.woodS,2.6)+`<path d="M70 67c4-4 10-4 12 0-4 2-8 2-12 0z" ${f(P.leaf)}/>`+
 `<path d="M24 82c-4-10-2-24 6-32 6-6 14-4 16 4 3 10 0 22-6 30z" ${f(SHELL)}/>`+
 `<path d="M28 54c4-4 10-4 14 2" fill="none" stroke="${SHELLS}" stroke-width="1.6"/>`+
 `<path d="M27 62h16M26 70h15M27 77h12" stroke="${SHELLS}" stroke-width="1.4"/>`+
 `<path d="M34 50l3 8 3-8-3 18z" fill="${P.lac||'#17110f'}" stroke="${P.ink}" stroke-width="1.2"/>`+
 `<circle cx="31" cy="49" r="2.2" ${f(SHELLS)}/><circle cx="42" cy="50" r="2.2" ${f(SHELLS)}/>`+
 L('M26 78l-6 6M30 82l-2 6M40 80l4 6',SHELLS,1.4)+
 `<g transform="rotate(-30 72 28)"><path d="M58 22c-8-8-2-16 12-10M86 22c8-8 2-16-12-10" fill="${WING}" fill-opacity=".85" ${S}/>`+
 `<path d="M60 28c-10 4-8 12 4 10M84 28c10 4 8 12-4 10" fill="${WING}" fill-opacity=".7" ${S}/>`+
 `<path d="M66 18c0-6 12-6 12 0v18c0 6-12 6-12 0z" ${f(CICADA)}/><path d="M66 26h12M66 32h12" stroke="${CICADAS}" stroke-width="1.4"/>`+
 `<circle cx="67" cy="17" r="2.4" ${f(P.gold)}/><circle cx="77" cy="17" r="2.4" ${f(P.gold)}/></g>`+
 `<path d="M50 52c4-6 8-10 12-14M46 44c2-4 6-8 8-10" fill="none" stroke="${P.white}" stroke-width="1.4" stroke-dasharray="3 3" opacity=".7"/>`,
// Ly gián: hai con gà chọi (một đỏ, một đen) xù lông cổ lao vào nhau, nhìn ngang đối xứng, lông bay lả tả
lygian:
 (()=>{const cock=(body,neck,tail,flip)=>`<g ${flip?'transform="translate(100 0) scale(-1 1)"':''}><g transform="translate(-5 0)">`+
  `<path d="M22 60C10 50 6 34 10 22c4 10 8 14 12 16-2-10 0-18 6-24 0 12 4 18 8 22z" ${f(tail)}/>`+
  `<path d="M16 34c4 6 8 10 12 12M14 44c4 4 8 6 12 8" fill="none" stroke="${P.ink}" stroke-width="1.2" opacity=".5"/>`+
  `<path d="M20 62c0-14 10-22 24-22 4 0 6 2 6 6l-2 18c-2 8-10 12-18 12-6 0-10-6-10-14z" ${f(body)}/>`+
  `<path d="M26 58c4 4 10 6 16 4" fill="none" stroke="${P.ink}" stroke-width="1.2" opacity=".5"/>`+
  `<path d="M38 44l2-6 2 4 2-7 2 6 3-5 0 7 4-4-2 8 5-2-4 7 5 1-6 5z" ${f(neck)}/>`+
  `<circle cx="46" cy="34" r="6.5" ${f(neck)}/>`+
  `<path d="M42 28c0-4 2-6 4-6 0 2 2 2 2 0 2 0 3 2 2 5" ${f(P.red)}/>`+
  `<path d="M52 33l7 2-7 3z" ${f(P.gold)}/><path d="M48 40c0 3 1 5 3 5 1-2 0-4-1-5z" ${f(P.red)}/>`+
  `<circle cx="48" cy="32.5" r="1.6" fill="${P.gold}"/><circle cx="48.3" cy="32.5" r=".7" fill="${P.ink}"/>`+
  L('M32 74l-2 12M40 74l2 12',P.gold,2.4)+
  `<path d="M24 88h8M30 86l-4 4M38 88h8M44 86l4 4" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/>`+
  `<path d="M38 82l6-2" stroke="${P.ink}" stroke-width="2" stroke-linecap="round"/></g></g>`;
 return cock('#c0392b','#e8892e','#2a6e3a',0)+cock('#2a2024','#5a5560','#3d5e31',1)+
  `<path d="M50 20l2 6 4-3-2 6 4 1-5 2" fill="none" stroke="${P.gold}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`+
  [[50,10,-20,P.red],[44,72,30,'#2a2024'],[60,78,-40,P.red],[34,14,40,'#2a2024']].map(([x,y,r,c])=>`<path d="M${x} ${y}c3-4 7-4 8 0-3 2-6 2-8 0z" transform="rotate(${r} ${x} ${y})" fill="${c}" stroke="${P.ink}" stroke-width="1"/>`).join('')})(),
// Vây Ngụy cứu Triệu: nhìn từ trên xuống, tòa thành vuông bốn góc tháp bị vòng mũi tên đỏ xoay quanh
vayngui:
 `<circle cx="50" cy="50" r="40" fill="none" stroke="${P.red}" stroke-width="5" stroke-dasharray="20 10"/>`+
 [0,1,2,3].map(i=>{const a=i*Math.PI/2+0.35,x=50+40*Math.cos(a),y=50+40*Math.sin(a),r=a*180/Math.PI+90;return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-6-5v10z" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" ${f(P.red)}/>`}).join('')+
 `<rect x="28" y="28" width="44" height="44" ${f(STONE)}/><rect x="36" y="36" width="28" height="28" ${f(P.leafS)}/>`+
 `<path d="M28 28l8 8M72 28l-8 8M28 72l8-8M72 72l-8-8" stroke="${STONES}" stroke-width="1.4"/>`+
 [[28,28],[72,28],[28,72],[72,72]].map(([x,y])=>`<rect x="${x-6}" y="${y-6}" width="12" height="12" ${f(STONES)}/><rect x="${x-3}" y="${y-3}" width="6" height="6" fill="${P.red}"/>`).join('')+
 `<rect x="45" y="44" width="10" height="12" ${f(P.red)}/><path d="M43 44l7-5 7 5z" ${f(P.gold)}/>`+
 `<path d="M50 28v-4M50 72v4M28 50h-4M72 50h4" stroke="${P.ink}" stroke-width="3"/>`,
// Dĩ dật đãi lao: ấm trà gốm men lam và chén nhỏ trên chiếu cói, hơi nước bốc nhẹ
didat:
 `<path d="M4 76h92l-6 20H10z" ${f(STRAW)}/><path d="M8 82h86M7 88h86M12 94h76" stroke="${STRAWS}" stroke-width="1.2"/>`+
 `<path d="M24 76V82M40 76v18M56 76v18M72 76v18" stroke="${STRAWS}" stroke-width="1" opacity=".7"/>`+
 `<path d="M22 50c-8-2-12 4-10 8l10 6" fill="none" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M22 50c-8-2-12 4-10 8l10 6" fill="none" stroke="${P.blue}" stroke-width="2.4" stroke-linecap="round"/>`+
 `<path d="M60 52c10-6 14-12 20-14-2 6-8 12-14 20z" ${f(P.blue)}/>`+
 `<path d="M20 52c0-12 12-18 22-18s22 6 22 18c0 14-10 24-22 24S20 66 20 52z" ${f(P.blue)}/>`+
 `<path d="M26 56c6 4 26 4 32 0" fill="none" stroke="${P.foam}" stroke-width="2"/><circle cx="42" cy="58" r="4" fill="none" stroke="${P.foam}" stroke-width="1.6"/>`+
 `<path d="M30 36c4-4 20-4 24 0l-2 2H32z" ${f(P.blueS)}/><circle cx="42" cy="31" r="3.4" ${f(P.blueS)}/>`+
 `<path d="M70 66c0 8 4 10 10 10s10-2 10-10z" ${f(P.white)}/><path d="M70 66h20" stroke="${P.blue}" stroke-width="2"/>`+
 `<path d="M76 58c-3-4 3-6 0-10M84 58c-3-4 3-6 0-10M40 26c-3-4 3-6 0-10M46 24c-3-4 3-6 0-10" fill="none" stroke="${P.white}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`,
// Thuận tay dắt dê: con dê trắng có râu và sừng cong đang bị dắt bằng sợi dây thừng kéo sang phải
dacde:
 L('M60 44C74 40 84 34 98 30',P.clothS,2.4)+
 `<path d="M14 58c0-10 10-16 24-16h10c8 0 12 6 12 14s-6 16-16 16H26c-8 0-12-6-12-14z" ${f(P.white)}/>`+
 `<path d="M18 52c4 2 6 0 8 2M24 62c4 2 6 0 8 2M36 54c4 2 6 0 8 2" fill="none" stroke="${P.clothS}" stroke-width="1.4"/>`+
 L('M22 70v18',P.white,4)+L('M32 72v16',P.white,4)+L('M46 72v16',P.white,4)+L('M54 70v18',P.white,4)+
 `<path d="M19 88h6M29 88h6M43 88h6M51 88h6" stroke="${P.ink}" stroke-width="3" stroke-linecap="round"/>`+
 `<path d="M16 54c-6-2-8 2-8 6" fill="none" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/>`+
 `<path d="M52 46c0-10 6-16 14-16 6 0 10 4 10 10 0 4-2 8-6 10l-6 10c-4 0-8-2-10-6z" ${f(P.white)}/>`+
 `<path d="M60 32c-4-10 4-16 12-14-6 2-8 8-6 14zM68 30c2-10 12-12 16-6-6-2-10 2-12 8z" ${f(P.clothS)}/>`+
 `<circle cx="68" cy="40" r="1.8" fill="${P.ink}"/><path d="M74 46l2 2" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M62 56c-2 6 0 12 4 14 0-6 0-10-1-14z" ${f(P.clothS)}/>`+
 `<path d="M56 44c4 4 10 4 14 0" fill="none" stroke="${P.red}" stroke-width="3"/><circle cx="63" cy="47" r="2.6" ${f(P.gold)}/>`,
// Rút củi đáy nồi: nồi gang trên kiềng ba chân, bếp tro tắt khói mỏng, khúc củi đang bị rút ra theo mũi tên
rutcui:
 `<path d="M8 90c10-6 30-8 50-6" fill="none" stroke="${P.metalS}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`+
 `<ellipse cx="38" cy="88" rx="26" ry="6" ${f('#5a4f4a')}/><circle cx="30" cy="86" r="2" fill="${P.fireS}" opacity=".7"/>`+
 L('M20 86l6-22M56 86l-6-22M38 90V68',IRONS,2.4)+
 `<path d="M12 40h52c0 18-10 28-26 28S12 58 12 40z" ${f(IRON)}/><path d="M8 40h60" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M8 40h60" stroke="${IRONS}" stroke-width="2.4" stroke-linecap="round"/>`+
 `<path d="M16 46c4 10 12 16 20 16" fill="none" stroke="${P.metalS}" stroke-width="1.8" opacity=".7"/>`+
 `<path d="M6 44c-4 0-4 6 0 6M70 44c4 0 4 6 0 6" fill="none" stroke="${P.ink}" stroke-width="2.4"/>`+
 `<path d="M30 34c-3-4 3-6 0-10M42 34c-3-4 3-6 0-10" fill="none" stroke="${P.metal}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`+
 `<g transform="rotate(-8 74 80)"><rect x="52" y="74" width="40" height="10" rx="5" ${f(P.wood)}/><ellipse cx="92" cy="79" rx="3.6" ry="5" ${f(P.cloth)}/>`+
 `<path d="M60 77h14M66 81h18" stroke="${P.woodS}" stroke-width="1.4"/><circle cx="54" cy="79" r="2.4" fill="${P.fireS}"/></g>`+
 `<path d="M76 62h16l-5-5M92 62l-5 5" fill="none" stroke="${P.gold}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
// Không thành kế: cổng thành đá mở toang trống trơn, trên lầu đặt cây đàn cầm dài
khongthanh:
 `<path d="M6 96V44h88v52z" ${f(STONE)}/>`+
 `<path d="M6 58h88M6 72h88M6 86h88M20 44v14M40 58v14M60 44v14M80 58v14M24 72v14M70 72v14" stroke="${STONES}" stroke-width="1.2"/>`+
 `<path d="M32 96V72c0-10 8-16 18-16s18 6 18 16v24z" fill="#120b08" ${S}/>`+
 `<path d="M32 96l-12 0V76l12-4zM68 96h12V76l-12-4z" ${f(P.woodS)}/><path d="M24 80v12M76 80v12" stroke="${P.gold}" stroke-width="1.6"/>`+
 `<path d="M2 44h96l-6-8H8z" ${f(P.red)}/>`+
 `<path d="M14 36l-2-8h76l-2 8" ${f(P.redS)}/><path d="M4 28h92l-10-10H14z" ${f(P.dark)}/>`+
 `<g transform="rotate(-4 50 24)"><path d="M18 26h64l4 4H14z" ${f(P.wood)}/>`+
 `<path d="M22 26c8-4 48-4 56 0" fill="none" stroke="${P.woodS}" stroke-width="1"/>`+
 `<path d="M24 25h52M24 27h52" stroke="${P.cloth}" stroke-width=".8"/>`+
 [30,40,50,60,70].map(x=>`<circle cx="${x}" cy="23.6" r="1.2" fill="${P.gold}"/>`).join('')+`</g>`+
 `<path d="M60 12c2-2 4 0 2 2s2 4 4 2M70 8c2-2 4 0 2 2" fill="none" stroke="${P.gold}" stroke-width="1.4" stroke-linecap="round"/><circle cx="58" cy="15" r="1.6" fill="${P.gold}"/><circle cx="68" cy="11" r="1.4" fill="${P.gold}"/>`,
// Khổ nhục kế: tấm áo vải bố treo trên giá, lưng áo hằn ba vết lằn đỏ chéo; cây roi mây cuộn tựa bên dưới
khonhuc:
 L('M10 18h80',P.woodS,3)+L('M14 18V8M86 18V8',P.woodS,2.6)+
 `<path d="M30 18h40l14 12-8 10-6-4v54H30V36l-6 4-8-10z" ${f(P.cloth)}/>`+
 `<path d="M44 18c2 6 10 6 12 0" fill="none" stroke="${P.clothS}" stroke-width="1.8"/>`+
 `<path d="M34 40l32 14M34 54l32 14M34 68l32 12" stroke="${P.red}" stroke-width="3.6" stroke-linecap="round"/>`+
 `<path d="M34 40l32 14M34 54l32 14M34 68l32 12" stroke="${P.redS}" stroke-width="1.2" stroke-linecap="round"/>`+
 `<path d="M32 88h36" stroke="${P.clothS}" stroke-width="2"/>`+
 `<circle cx="82" cy="82" r="12" fill="none" stroke="${P.ink}" stroke-width="6"/><circle cx="82" cy="82" r="12" fill="none" stroke="${STRAWS}" stroke-width="3.4"/>`+
 `<circle cx="82" cy="82" r="6" fill="none" stroke="${P.ink}" stroke-width="5.4"/><circle cx="82" cy="82" r="6" fill="none" stroke="${STRAW}" stroke-width="2.8"/>`+
 L('M70 84L60 98',P.woodS,3.2)+`<path d="M58 96l-4 3" stroke="${P.red}" stroke-width="3" stroke-linecap="round"/>`,
// Mỹ nhân kế: quạt giấy xoè rộng vẽ cành mai hồng, cây trâm cài tóc ngọc đặt chéo phía trước
mynhan:
 (()=>{let r='';const n=9;for(let i=0;i<=n;i++){const a=Math.PI*(1.08+0.84*i/n),x=50+44*Math.cos(a),y=78+44*Math.sin(a);r+=`<path d="M50 78L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${P.woodS}" stroke-width="1.2"/>`;}
  const pt=t=>{const a=Math.PI*(1.08+0.84*t);return (50+44*Math.cos(a)).toFixed(1)+' '+(78+44*Math.sin(a)).toFixed(1)};
  const pi=t=>{const a=Math.PI*(1.08+0.84*t);return (50+14*Math.cos(a)).toFixed(1)+' '+(78+14*Math.sin(a)).toFixed(1)};
  return `<path d="M${pi(0)}L${pt(0)}A44 44 0 0 1 ${pt(1)}L${pi(1)}A14 14 0 0 0 ${pi(0)}z" ${f(P.cloth)}/>`+r+
  `<path d="M24 58c10-6 22-4 30-12s16-10 24-10" fill="none" stroke="${P.woodS}" stroke-width="2.2" stroke-linecap="round"/><path d="M46 52c-2-6 0-10 4-12" fill="none" stroke="${P.woodS}" stroke-width="1.6"/>`+
  [[30,55],[44,49],[50,40],[62,42],[74,37]].map(([x,y])=>`<g>${[0,1,2,3,4].map(j=>{const a=j*Math.PI*2/5;return `<circle cx="${(x+3*Math.cos(a)).toFixed(1)}" cy="${(y+3*Math.sin(a)).toFixed(1)}" r="2.4" fill="${PINK}"/>`}).join('')}<circle cx="${x}" cy="${y}" r="1.4" fill="${P.gold}"/></g>`).join('')+
  `<path d="M${pi(0)}L${pt(0)}A44 44 0 0 1 ${pt(1)}L${pi(1)}A14 14 0 0 0 ${pi(0)}z" fill="none" ${S}/>`+
  `<circle cx="50" cy="78" r="3" ${f(P.gold)}/>`})()+
 L('M18 96L84 66',P.gold,2.4)+`<circle cx="86" cy="65" r="5" ${f(P.leaf)}/><circle cx="85" cy="63.6" r="1.6" fill="#fff" opacity=".7"/>`+
 `<path d="M80 72c0 6-2 10-4 12M84 71c2 6 2 10 0 13" fill="none" stroke="${PINKS}" stroke-width="1.6" stroke-linecap="round"/><circle cx="76" cy="85" r="1.8" fill="${PINK}"/><circle cx="84" cy="85" r="1.8" fill="${PINK}"/>`,
// Dương đông kích tây: la bàn đồng tròn, kim đỏ chỉ phải; mũi tên giả nét đứt chỉ trái, mũi tên thật đậm chỉ phải
duongdong:
 `<path d="M30 20H8M14 14l-6 6 6 6" fill="none" stroke="${P.white}" stroke-width="2.6" stroke-dasharray="4 4" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`+
 `<path d="M60 84h30" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M60 84h30" stroke="${P.red}" stroke-width="5" stroke-linecap="round"/>`+
 `<path d="M86 74l12 10-12 10z" ${f(P.red)}/>`+
 `<circle cx="48" cy="50" r="32" ${f(P.goldS)}/><circle cx="48" cy="50" r="26" ${f(P.cloth)}/>`+
 `<circle cx="48" cy="50" r="19" fill="none" stroke="${P.clothS}" stroke-width="1.4"/>`+
 [0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<path d="M${(48+22*Math.cos(a)).toFixed(1)} ${(50+22*Math.sin(a)).toFixed(1)}L${(48+26*Math.cos(a)).toFixed(1)} ${(50+26*Math.sin(a)).toFixed(1)}" stroke="${P.ink}" stroke-width="${i%2?1:2}"/>`}).join('')+
 `<path d="M48 44l24 6-24 6z" ${f(P.red)}/><path d="M48 44l-18 6 18 6z" ${f(P.metal)}/>`+
 `<circle cx="48" cy="50" r="4" ${f(P.gold)}/>`+
 `<path d="M26 32c6-6 12-8 18-8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>`
});})();

/* ---- Mưu mới đợt 2 và Lính mới ---- */

/* ---- Mưu mới đợt E và Lính mới đợt E ---- */
(function(){const A=window.VDTART,P=A.P,S=A.S;const f=c=>'fill="'+c+'" '+S;
const L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${w+2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const GRAY='#9aa3ad',GRAYS='#6b747e',IRON='#5f6b76',IRONS='#3d464f',BAMBOO='#a9c25e',BAMBOOS='#6f8a34',CANVAS='#e3d3ad',CANVASS='#b49c6c',SAND='#f0c96a';
Object.assign(A.FG,{
// Thâu lương hoán trụ: khung nhà gỗ mất xà, cây xà vuông dựng đứng giữa nhà, cây cột tròn nằm lăn dưới đất, hai mũi tên cong tráo chỗ
thaluong:
 `<path d="M8 30L50 10l42 20-6 2L50 18 14 32z" ${f(P.red)}/>`+
 `<path d="M8 30c-4 0-6-3-6-6 3 2 5 2 8 1zM92 30c4 0 6-3 6-6-3 2-5 2-8 1z" ${f(P.redS)}/>`+
 `<rect x="14" y="32" width="9" height="60" ${f(P.wood)}/><rect x="77" y="32" width="9" height="60" ${f(P.wood)}/>`+
 `<path d="M16 38v50M79 38v50" stroke="${P.woodS}" stroke-width="1.4"/>`+
 `<path d="M23 36h8M69 36h8" stroke="${P.ink}" stroke-width="2" stroke-dasharray="2 2"/>`+
 `<rect x="45" y="30" width="10" height="44" ${f(P.gold)}/><path d="M45 38h10M45 66h10" stroke="${P.goldS}" stroke-width="1.6"/>`+
 `<rect x="28" y="78" width="44" height="12" ${f(P.wood)}/><ellipse cx="72" cy="84" rx="3.5" ry="6" ${f(P.clothS)}/><ellipse cx="28" cy="84" rx="3.5" ry="6" ${f(P.woodS)}/>`+
 `<path d="M34 81h32" stroke="${P.woodS}" stroke-width="1.4"/>`+
 `<path d="M6 92h88" stroke="${P.ink}" stroke-width="1.6"/>`+
 L('M34 70c-6-10-4-22 4-28',P.white,2.2)+`<path d="M43 39l-8 0 3 7z" ${f(P.white)}/>`+
 L('M66 44c6 10 4 20-2 26',P.white,2.2)+`<path d="M60 74l7 1-1-8z" ${f(P.white)}/>`,
// Tiếu lý tàng đao: bó hoa đào gói giấy đỏ thắt nơ vàng, giữa bó hoa ló chuôi và mũi dao găm
tieulydao:
 `<path d="M50 10l5 3-3 34h-5z" ${f(P.metal)}/><path d="M52 14l-2 32" stroke="${P.metalS}" stroke-width="1.1"/>`+
 [[28,30],[40,22],[62,22],[72,32],[34,42],[66,44],[50,38]].map(([x,y],i)=>
  `<g>${[0,1,2,3,4].map(j=>{const a=j*1.2566+i;return `<circle cx="${(x+5*Math.cos(a)).toFixed(1)}" cy="${(y+5*Math.sin(a)).toFixed(1)}" r="4.2" fill="${i%2?'#f6a8c0':'#f3c3d3'}" stroke="${P.ink}" stroke-width="1.2"/>`}).join('')}<circle cx="${x}" cy="${y}" r="2.4" fill="${P.gold}"/></g>`).join('')+
 `<path d="M44 46h12l2 8H42z" ${f(P.dark)}/><path d="M48 46v8M52 46v8" stroke="${P.gold}" stroke-width="1.2"/>`+
 `<path d="M22 46h56L58 96H42z" ${f(P.red)}/><path d="M22 46l20 50M78 46L58 96" stroke="${P.redS}" stroke-width="1.6"/>`+
 `<path d="M36 46l10 50" stroke="#e15a4a" stroke-width="2" opacity=".7"/>`+
 `<path d="M50 74c-10-8-18-6-16 0 2 5 10 3 16 0zM50 74c10-8 18-6 16 0-2 5-10 3-16 0z" ${f(P.gold)}/>`+
 `<path d="M50 74l-6 14M50 74l6 14" stroke="${P.ink}" stroke-width="4.2" stroke-linecap="round"/><path d="M50 74l-6 14M50 74l6 14" stroke="${P.gold}" stroke-width="2.4" stroke-linecap="round"/>`+
 `<circle cx="50" cy="74" r="3.4" ${f(P.goldS)}/>`,
// Đánh úp doanh trại: lều trại vải bị rạch toạc một đường, thang dây móc lên đỉnh lều
tapkich:
 `<path d="M6 90L50 16l44 74z" ${f(CANVAS)}/>`+
 `<path d="M50 16L30 90M50 16l20 74" stroke="${CANVASS}" stroke-width="1.6"/>`+
 `<path d="M50 16v-8" stroke="${P.ink}" stroke-width="3"/><path d="M50 8l8 3-8 3z" ${f(P.red)}/>`+
 `<path d="M40 40c4 8-2 14 2 22-3 8 2 14-1 20l-4 8h-8z" fill="#140c10" ${S}/>`+
 `<path d="M42 40l-6 6M44 50l-7 3M43 62l-7 2M42 74l-6 2" stroke="${CANVAS}" stroke-width="1.4"/>`+
 L('M66 30L80 92',P.cloth,1.8)+L('M74 28L88 90',P.cloth,1.8)+
 `<path d="M68 40l8-1M70 50l8-1M72 60l8-1M74 70l8-1M77 80l8-1" stroke="${P.woodS}" stroke-width="2.4" stroke-linecap="round"/>`+
 `<path d="M66 30c-2-6 2-10 6-8l2 6" fill="none" stroke="${P.metalS}" stroke-width="3" stroke-linecap="round"/>`+
 `<path d="M2 92h96" stroke="${P.ink}" stroke-width="1.6"/>`,
// Hoãn binh: đồng hồ cát lớn khung gỗ, cát vàng đang chảy xuống
hoanbinh:
 `<rect x="22" y="8" width="56" height="9" rx="2" ${f(P.wood)}/><rect x="22" y="83" width="56" height="9" rx="2" ${f(P.wood)}/>`+
 `<rect x="26" y="17" width="6" height="66" ${f(P.woodS)}/><rect x="68" y="17" width="6" height="66" ${f(P.woodS)}/>`+
 `<path d="M36 17h28c0 16-10 22-12 33 2 11 12 17 12 33H36c0-16 10-22 12-33-2-11-12-17-12-33z" fill="#cfe9f5" fill-opacity=".55" ${S}/>`+
 `<path d="M40 28h20c-2 8-8 12-10 18-2-6-8-10-10-18z" fill="${SAND}"/>`+
 `<path d="M50 48v26" stroke="${SAND}" stroke-width="1.8"/>`+
 `<path d="M38 82c2-8 8-10 12-10s10 2 12 10z" fill="${SAND}"/>`+
 `<path d="M40 22c2 6 4 10 6 14" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>`,
// Quân sư: bàn cờ tướng đặt trên tay, quân cờ đỏ và đen, bên cạnh mũ cánh chuồn đen của nho sĩ
quansu:
 `<path d="M18 80h40l-4 8H22z" ${f(P.ink)}/>`+
 `<path d="M22 80V58c0-6 4-10 16-10s16 4 16 10v22z" ${f(P.dark)}/>`+
 `<path d="M26 58c4-4 20-4 24 0" fill="none" stroke="#4a3e44" stroke-width="2"/>`+
 `<path d="M24 62c-8 0-16-2-20-6 0 6 8 10 20 10zM52 62c8 0 16-2 20-6 0 6-8 10-20 10z" ${f(P.dark)}/>`+
 `<path d="M22 72h32" stroke="${P.gold}" stroke-width="2.6"/><circle cx="38" cy="72" r="2.6" ${f(P.gold)}/>`+
 `<path d="M74 96l-6-34" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M74 96l-6-34" stroke="${BAMBOO}" stroke-width="3" stroke-linecap="round"/>`+
 `<rect x="54" y="20" width="36" height="36" rx="3" ${f('#c9a46a')}/>`+
 `<path d="M54 38h36M72 20v36" stroke="${P.ink}" stroke-width="1.2"/>`+
 `<circle cx="63" cy="29" r="4.5" ${f(P.red)}/><circle cx="81" cy="29" r="4.5" ${f(P.ink)}/>`+
 `<circle cx="63" cy="47" r="4.5" ${f(P.ink)}/><circle cx="81" cy="47" r="4.5" ${f(P.red)}/>`+
 `<circle cx="72" cy="38" r="2" ${f(P.gold)}/>`,
// Thiết giáp: bộ giáp vảy sắt treo trên giá gỗ chữ thập, mũ trụ đặt trên đỉnh
giapsi:
 L('M50 30V98',P.woodS,4)+L('M22 40H78',P.wood,4)+`<path d="M38 98h24" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/>`+
 `<path d="M28 40l8 2h28l8-2 4 14-8 4v24l-6 6H38l-6-6V58l-8-4z" ${f(IRON)}/>`+
 [46,54,62,70,78].map((y,j)=>[36,42,48,54,60].map(x=>`<path d="M${x+(j%2?3:0)} ${y}c0 4 6 4 6 0" fill="none" stroke="${IRONS}" stroke-width="1.3"/>`).join('')).join('')+
 `<path d="M38 82h24" stroke="${P.gold}" stroke-width="3"/><circle cx="50" cy="82" r="3" ${f(P.gold)}/>`+
 `<path d="M36 30c0-12 6-18 14-18s14 6 14 18z" ${f(P.metal)}/><path d="M34 30h32" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/><path d="M34 30h32" stroke="${P.metalS}" stroke-width="2"/>`+
 `<path d="M50 12V4" stroke="${P.ink}" stroke-width="1.6"/><path d="M50 4c-5-4 1-8 4-2z" ${f(P.red)}/>`+
 `<path d="M42 22c2-4 4-5 7-6" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>`,
// Cảm tử: người lính trẻ buộc khăn đỏ trên trán, đuôi khăn bay, tay siết giáo ngắn
camtu:
 `<path d="M26 100c0-18 8-28 24-30 16 2 24 12 24 30z" ${f(P.woodS)}/>`+
 `<path d="M40 72l10 10 10-10" fill="none" stroke="${P.wood}" stroke-width="3"/>`+
 `<circle cx="50" cy="48" r="17" ${f(P.skin)}/>`+
 `<path d="M33 44c0-12 8-18 17-18s17 6 17 18c-4-6-30-6-34 0z" ${f(P.dark)}/>`+
 `<path d="M33 42h34v6H33z" ${f(P.red)}/><path d="M66 44c8 0 14-4 20-10-2 8-8 12-14 14 6 0 12 0 16 4-8 2-16 0-22-4z" ${f(P.red)}/>`+
 `<path d="M40 52l7 2M60 52l-7 2" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/>`+
 `<path d="M44 64h12" stroke="${P.ink}" stroke-width="2.2" stroke-linecap="round"/>`+
 L('M16 100L30 52',P.wood,3)+`<path d="M30 52l-2-12 7 10z" ${f(P.metal)}/>`+
 `<circle cx="24" cy="80" r="5" ${f(P.skin)}/>`,
// Máy bắn đá: khung gỗ chữ A trên đế, đòn bẩy dài, túi lưới đựng tảng đá, đối trọng hòm gỗ
phaoda:
 `<rect x="12" y="84" width="72" height="8" ${f(P.woodS)}/><circle cx="22" cy="94" r="5" ${f(P.wood)}/><circle cx="74" cy="94" r="5" ${f(P.wood)}/>`+
 L('M30 84L46 50',P.wood,3.4)+L('M62 84L46 50',P.wood,3.4)+
 L('M16 66L86 24',P.wood,3.4)+`<circle cx="46" cy="50" r="3" ${f(P.metalS)}/>`+
 `<rect x="8" y="62" width="18" height="16" ${f(P.woodS)}/><path d="M8 70h18M17 62v16" stroke="${P.wood}" stroke-width="1.4"/>`+
 L('M86 24L90 34M86 24l-6 8',P.cloth,1.4)+
 `<circle cx="86" cy="38" r="9" ${f(GRAY)}/><path d="M80 34c3-2 6-3 9-1" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>`+
 `<path d="M78 36c4 6 12 6 16 0M79 42c4 4 10 4 14 0M86 29v18" fill="none" stroke="${P.cloth}" stroke-width="1.3"/>`+
 `<path d="M82 40l2 2M88 34l2 3" stroke="${GRAYS}" stroke-width="1.6"/>`,
// Gián điệp: chim bồ câu xám đang bay, chân buộc ống thư tre nhỏ có dây đỏ
giandiep:
 `<path d="M44 42C34 22 18 12 6 12c6 10 14 24 28 34z" ${f(GRAY)}/><path d="M12 16c8 6 16 14 24 24M10 22c8 6 16 12 22 20" stroke="${GRAYS}" stroke-width="1.3" fill="none"/>`+
 `<path d="M30 54c4-14 20-20 38-16l10-6c6 0 10 4 10 8l-8 4c-2 14-14 22-32 22-8 0-14-2-18-6l-12 8 4-10c2-2 4-3 8-4z" ${f('#b7bec7')}/>`+
 `<path d="M78 32c4-4 10-2 12 2-4 0-6 1-8 3z" ${f('#b7bec7')}/><path d="M86 40l8 2-8 2z" ${f(P.gold)}/><circle cx="83" cy="36" r="1.6" fill="${P.ink}"/>`+
 `<path d="M72 44c-4 4-10 6-16 6" fill="none" stroke="#7fae9a" stroke-width="2.6" stroke-linecap="round"/>`+
 `<path d="M60 40C66 20 84 8 96 10c-4 12-16 26-30 34z" ${f(GRAY)}/><path d="M68 34c8-8 16-16 24-20M72 38c6-6 14-12 20-14" stroke="${GRAYS}" stroke-width="1.3" fill="none"/>`+
 `<path d="M50 74l-2 8M58 74l0 8" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/>`+
 `<rect x="44" y="80" width="18" height="7" rx="3" ${f(BAMBOO)}/><path d="M50 80v7M56 80v7" stroke="${P.red}" stroke-width="2"/>`+
 `<path d="M56 87c2 4 0 8-3 10M50 87c-2 4-1 7 1 9" fill="none" stroke="${P.red}" stroke-width="1.8" stroke-linecap="round"/>`,
// Trường thương: cự mã gỗ, các cọc thương dài nhọn cắm chéo xuống đất chĩa về phía trước
truongthuong:
 `<path d="M2 92c30-4 66-4 96 0v8H2z" fill="#7a4428"/>`+
 [12,34,56,78].map(x=>L(`M${x} 92L${x+18} 22`,P.wood,3.2)+`<path d="M${x+18} 22l-1-12 6 10z" ${f(P.metal)}/>`).join('')+
 [22,44,66].map(x=>L(`M${x+18} 92L${x} 30`,P.woodS,3)+`<path d="M${x} 30l-4-10 7 8z" ${f(P.metal)}/>`).join('')+
 L('M6 70H96',P.woodS,3.6)+
 [20,42,64,86].map(x=>`<path d="M${x-3} 66l6 8M${x+3} 66l-6 8" stroke="${P.cloth}" stroke-width="2"/>`).join('')
});})();

// ---- Đợt 6: 27 thẻ mới giá 1–11 (lính rẻ, tướng lớn và át chủ bài) ----
(function(){const A=window.VDTART,P=A.P,S=A.S;const f=c=>'fill="'+c+'" '+S;
const L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${w+2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const GRAY='#9aa3ad',GRAYS='#6b747e',IRON='#5f6b76',IRONS='#3d464f',BAMBOO='#a9c25e',STRAW='#e0c06a',STRAWS='#a8873a',IVORY='#e9e1cf',IVORYS='#b9ad94',JADE='#4fb39a',JADES='#2a7a66',STONE='#8d8577',STONES='#5f584d',HORSE='#8b4a2b',HORSES='#5a2c17';
// đầu người: mặt + tóc/mũ tuỳ kiểu
const head=(x,y,r,hat)=>`<circle cx="${x}" cy="${y}" r="${r}" ${f(P.skin)}/>`+
 (hat==='non'?`<path d="M${x-r-9} ${y-r*.35}L${x} ${y-r-10}L${x+r+9} ${y-r*.35}z" ${f(STRAW)}/><path d="M${x-r-4} ${y-r*.5}h${2*r+8}" stroke="${STRAWS}" stroke-width="1.4"/>`:
  hat==='mu'?`<path d="M${x-r} ${y-2}c0-${r} ${r*.5}-${r+3} ${r}-${r+3}s${r} 3 ${r} ${r+3}z" ${f(P.metal)}/><path d="M${x} ${y-r-3}v-7" stroke="${P.ink}" stroke-width="1.6"/><path d="M${x} ${y-r-10}c-5-3 1-7 4-1z" ${f(P.red)}/>`:
  hat==='khan'?`<path d="M${x-r} ${y-2}c0-${r+2} ${2*r}-${r+2} ${2*r} 0c-4-4-${2*r-4}-4-${2*r} 0z" ${f(P.red)}/>`:
  hat==='toc'?`<path d="M${x-r} ${y}c0-${r+2} ${2*r}-${r+2} ${2*r} 0c-4-5-${2*r-4}-5-${2*r} 0z" ${f(P.dark)}/><circle cx="${x}" cy="${y-r-2}" r="3.6" ${f(P.dark)}/>`:'')+
 `<path d="M${x-r*.45} ${y+1}h1.4M${x+r*.35} ${y+1}h1.4" stroke="${P.ink}" stroke-width="2" stroke-linecap="round"/>`;
// ngựa nhìn ngang (đầu quay phải)
const horse=(c,cs)=>`<path d="M16 66c0-12 10-18 26-18h22l10-14c4-6 12-6 16-2l4 8-6 4-6-2-6 14c0 8-2 14-8 16H30c-8 0-14-2-14-6z" ${f(c)}/>`+
 `<path d="M76 34c-2-6 0-10 4-12l2 8z" ${f(cs)}/><path d="M66 36c4-6 8-10 14-10" fill="none" stroke="${cs}" stroke-width="3"/>`+
 L('M26 74l-4 22',c,4)+L('M38 76l2 20',c,4)+L('M58 76l-2 20',c,4)+L('M68 72l6 22',c,4)+
 `<path d="M16 64c-8 2-12 10-10 18 4-4 6-10 10-12z" ${f(cs)}/><circle cx="84" cy="34" r="1.5" fill="${P.ink}"/>`;
// sóng biển phía dưới
const waves=(y)=>`<path d="M0 ${y}c8-6 16-6 24 0s16 6 26 0 16-6 26 0 16 6 24 0V100H0z" ${f(P.water)}/>`+
 `<path d="M0 ${y+10}c10-5 20-5 30 0s20 5 30 0 20-5 40 0V100H0z" fill="${P.waterS}"/>`+
 `<path d="M8 ${y+2}c4-3 8-3 12 0M58 ${y+2}c4-3 8-3 12 0" fill="none" stroke="${P.foam}" stroke-width="1.6"/>`;
// thuyền gỗ
const boat=(y,c)=>`<path d="M10 ${y}h80l-10 16H22z" ${f(c||P.wood)}/><path d="M14 ${y+5}h72" stroke="${P.woodS}" stroke-width="1.6"/>`;
Object.assign(A.FG,{
// Phu lương: người phu vác đòn gánh hai thúng lúa
phuluong:
 `<path d="M34 100c0-14 6-24 16-26 10 2 16 12 16 26z" ${f(P.cloth)}/>`+head(50,58,11,'non')+
 L('M8 66Q50 56 92 66',P.wood,3)+
 `<path d="M6 76h22l-3 16H9z" ${f(STRAWS)}/><path d="M72 76h22l-3 16H75z" ${f(STRAWS)}/>`+
 `<path d="M6 76c2-8 20-8 22 0zM72 76c2-8 20-8 22 0z" ${f(P.gold)}/>`+
 `<path d="M10 66l4 10M24 66l-4 10M76 66l4 10M90 66l-4 10" stroke="${P.ink}" stroke-width="1.2"/>`+
 `<path d="M10 72l2-3 2 3M84 71l2-3 2 3" stroke="${P.goldS}" stroke-width="1.2" fill="none"/>`,
// Ngư dân: thuyền nan nhỏ, người đội nón quăng chài
ngudan:
 `<path d="M54 48c14 4 30 14 38 30" fill="none" stroke="${P.white}" stroke-width="1" stroke-dasharray="2 2"/>`+
 `<path d="M60 42c10 0 26 10 34 26l-14 4c-4-10-12-18-20-22z" fill="${P.white}" opacity=".35" ${S}/>`+
 `<path d="M36 76c0-10 4-18 12-20 8 2 12 8 12 20z" ${f(P.blue)}/>`+head(46,46,9,'non')+L('M56 60L64 46',P.skin,4)+
 `<path d="M18 76c10 8 54 8 66 0l-4 8c-14 6-44 6-58 0z" ${f(BAMBOO)}/>`+waves(84),
// Võ sinh: thiếu niên thắt đai đỏ, đứng tấn cầm côn
vosinh:
 `<path d="M36 100l4-24h20l4 24h-8l-6-16-6 16z" ${f(P.cloth)}/><path d="M38 72h24v6H38z" ${f(P.red)}/><path d="M60 76l6 10" stroke="${P.red}" stroke-width="3"/>`+
 `<path d="M38 74c-2-14 2-22 12-24 10 2 14 10 12 24z" ${f(P.cloth)}/>`+head(50,38,11,'toc')+
 L('M12 30L90 82',P.wood,3)+`<circle cx="34" cy="44" r="4.5" ${f(P.skin)}/><circle cx="70" cy="68" r="4.5" ${f(P.skin)}/>`,
// Câu liêm: lính cầm cán dài có lưỡi móc cong để giật ngã ngựa tướng
cauliem:
 `<path d="M30 100c0-16 6-28 18-30 12 2 18 14 18 30z" ${f(P.leafS)}/><path d="M38 74l10 10 10-10" fill="none" stroke="${P.leaf}" stroke-width="3"/>`+
 head(48,52,11,'mu')+L('M24 100L76 12',P.wood,3)+
 `<path d="M76 12c10-2 16 6 12 16-2-6-6-10-12-8z" ${f(P.metal)}/><path d="M76 12l-3-8 7 5z" ${f(P.metal)}/>`+
 `<circle cx="40" cy="78" r="5" ${f(P.skin)}/><circle cx="60" cy="44" r="5" ${f(P.skin)}/>`,
// Cung kỵ: kỵ sĩ phi ngựa, quay người giương cung
cungky:
 horse(HORSE,HORSES)+`<path d="M40 48c-2-10 4-18 12-18s12 8 10 18z" ${f(P.red)}/>`+head(52,22,8,'toc')+
 `<path d="M24 14c-12 14-10 32 4 42" fill="none" stroke="${P.ink}" stroke-width="4"/><path d="M24 14c-12 14-10 32 4 42" fill="none" stroke="${P.wood}" stroke-width="2.4"/>`+
 `<path d="M24 14l20 22-16 20" fill="none" stroke="${P.white}" stroke-width="1"/>`+L('M20 35H48',P.woodS,1.6)+`<path d="M18 35l6-3v6z" ${f(P.metal)}/>`,
// Đô úy: quan võ đứng cạnh cờ lệnh lớn phần phật
douy:
 L('M72 100V8',P.woodS,3)+`<path d="M72 10c10 4 18 0 24 4v26c-8-4-14 0-24-4z" ${f(P.red)}/><circle cx="84" cy="25" r="5" ${f(P.gold)}/>`+
 `<path d="M22 100c0-18 8-30 22-32 14 2 22 14 22 32z" ${f(P.blue)}/><path d="M30 76h28v8H30z" ${f(P.gold)}/>`+
 `<path d="M24 76l-6-4M64 76l6-4" stroke="${P.metal}" stroke-width="5" stroke-linecap="round"/>`+head(44,52,12,'mu')+
 `<circle cx="68" cy="80" r="5" ${f(P.skin)}/>`,
// Hỏa thuyền: thuyền chở rơm bốc cháy lao vào chiến tuyến
hoathuyen:
 waves(78)+boat(66,P.woodS)+`<path d="M24 66c0-12 8-16 26-16s28 4 28 16z" ${f(STRAW)}/>`+
 `<path d="M26 60c-4-14 6-18 4-30 8 6 8 14 8 18 4-10 2-20 10-30 6 12 12 20 8 32 6-6 6-12 4-18 10 8 12 20 6 30z" ${f(P.fireS)}/>`+
 `<path d="M36 58c-2-8 4-10 4-16 4 4 4 8 4 12 4-6 4-10 6-14 4 6 6 12 2 18z" ${f(P.fire)}/>`+
 `<circle cx="20" cy="30" r="1.6" fill="${P.fire}"/><circle cx="78" cy="22" r="1.4" fill="${P.fire}"/>`,
// Phó tướng: tướng phó cưỡi ngựa thổi tù và truyền lệnh
photuong:
 horse(GRAY,GRAYS)+`<path d="M38 50c-2-12 4-20 14-20s14 8 12 20z" ${f(P.blue)}/><path d="M38 44h26" stroke="${P.gold}" stroke-width="2.4"/>`+head(51,22,8,'mu')+
 `<path d="M60 20c8-4 18-4 26 2l-2 8c-8-4-16-4-22-2z" ${f(IVORY)}/><path d="M84 22l6-4v14l-6-2z" ${f(IVORYS)}/>`+
 `<path d="M92 16c4 2 6 6 6 10M92 10c6 4 8 10 8 16" fill="none" stroke="${P.white}" stroke-width="1.4"/>`,
// Thiết kỵ: kỵ binh giáp sắt kín cả người lẫn ngựa, giáo hướng thẳng
thietky:
 horse(IRON,IRONS)+[30,40,50,60].map(x=>`<path d="M${x} 52c0 6 8 6 8 0" fill="none" stroke="${GRAYS}" stroke-width="1.4"/>`).join('')+
 `<path d="M74 28l14-4 2 10-12 4z" ${f(P.metalS)}/>`+
 `<path d="M36 50c-2-14 4-22 14-22s14 8 12 22z" ${f(IRON)}/>`+`<path d="M40 24c0-12 6-16 10-16s10 4 10 16z" ${f(P.metal)}/><path d="M43 18h14" stroke="${P.ink}" stroke-width="2.2"/>`+
 L('M14 46L98 18',P.woodS,2.4)+`<path d="M98 18l-9 0 3 6z" ${f(P.metal)}/>`,
// Thần tiễn: nỏ lớn bắn mũi tên phát sáng xuyên qua tấm khiên
thantien:
 `<path d="M14 72h44l6 8H8z" ${f(P.woodS)}/>`+L('M30 72L26 96M44 72l4 24',P.wood,3)+
 `<path d="M10 62c10-14 38-14 48 0" fill="none" stroke="${P.ink}" stroke-width="5"/><path d="M10 62c10-14 38-14 48 0" fill="none" stroke="${P.wood}" stroke-width="3"/>`+
 `<path d="M10 62L34 66 58 62" fill="none" stroke="${P.white}" stroke-width="1.2"/>`+L('M20 66H60',P.wood,3.4)+
 `<path d="M34 66L96 30" stroke="${P.gold}" stroke-width="3"/><path d="M34 66L96 30" stroke="#fff6c8" stroke-width="1.2"/><path d="M96 30l-10 2 4 6z" ${f(P.gold)}/>`+
 `<ellipse cx="74" cy="43" rx="6" ry="12" transform="rotate(-30 74 43)" ${f(P.wood)}/><path d="M70 38l8 10" stroke="${P.ink}" stroke-width="1.4"/>`+
 `<circle cx="96" cy="30" r="7" fill="#fff6c8" opacity=".5"/>`,
// Hổ tướng: dũng tướng đội mũ đầu hổ, hai tay hai đao
hotuong:
 `<path d="M24 100c0-20 10-32 26-34 16 2 26 14 26 34z" ${f(P.redS)}/><path d="M34 78h32v8H34z" ${f(P.gold)}/>`+
 `<circle cx="50" cy="50" r="13" ${f(P.skin)}/><path d="M44 52l3 1M53 53l3-1" stroke="${P.ink}" stroke-width="2.2" stroke-linecap="round"/><path d="M45 59c3 2 7 2 10 0" fill="none" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M34 46c0-16 8-24 16-24s16 8 16 24c-4-6-28-6-32 0z" ${f('#f08a2a')}/><path d="M38 30l-4-8 8 4zM62 30l4-8-8 4z" ${f('#f08a2a')}/>`+
 `<path d="M40 34l4 4M60 34l-4 4M50 26v6" stroke="${P.ink}" stroke-width="2.2"/><circle cx="44" cy="40" r="1.6" fill="${P.ink}"/><circle cx="56" cy="40" r="1.6" fill="${P.ink}"/>`+
 L('M24 78L8 30',P.metal,3.2)+L('M76 78L92 30',P.metal,3.2)+`<circle cx="24" cy="80" r="5" ${f(P.skin)}/><circle cx="76" cy="80" r="5" ${f(P.skin)}/>`,
// Chiến hạm: thuyền chiến nhiều tầng, buồm cánh dơi, nỏ ở mũi
chienham:
 waves(80)+`<path d="M4 66h88l-10 18H16z" ${f(P.wood)}/><path d="M8 72h80" stroke="${P.woodS}" stroke-width="1.6"/>`+
 [20,34,48,62,76].map(x=>`<circle cx="${x}" cy="77" r="2" fill="${P.woodS}"/>`).join('')+
 `<rect x="26" y="52" width="40" height="14" ${f(P.redS)}/><path d="M24 52h44l-4-6H28z" ${f(P.woodS)}/>`+
 L('M46 46V8',P.woodS,2.4)+`<path d="M46 10c-14 6-22 18-24 32h24z" ${f(P.cloth)}/><path d="M28 22h18M25 32h21" stroke="${P.clothS}" stroke-width="1.4"/>`+
 `<path d="M80 62l14-10" stroke="${P.ink}" stroke-width="4"/><path d="M76 58c4-4 10-4 12 0" fill="none" stroke="${P.wood}" stroke-width="2.4"/>`,
// Tham mưu: quân sư già cầm cuộn sớ, trước bản đồ trận
thammuu:
 `<rect x="6" y="64" width="54" height="34" ${f('#c9a46a')}/><path d="M12 72c10 4 20-6 30 0s12 10 14 4M14 90c8-6 16 0 26-4" fill="none" stroke="${P.woodS}" stroke-width="1.4"/>`+
 `<path d="M18 80l4 4M22 80l-4 4M44 70l3 3M47 70l-3 3" stroke="${P.red}" stroke-width="1.8"/><path d="M28 86l10-8" stroke="${P.blue}" stroke-width="1.8"/>`+
 `<path d="M54 100c0-20 8-34 22-36 14 2 20 16 20 36z" ${f(P.dark)}/><path d="M60 72c6 2 14 2 22-2" fill="none" stroke="${P.gold}" stroke-width="2"/>`+
 head(74,46,11,'')+`<path d="M62 42c0-10 6-14 12-14s12 4 12 14z" ${f(P.ink)}/><path d="M68 54c2 8 10 8 12 0l-2 10c-3 2-5 2-8 0z" ${f(P.white)}/>`+
 `<rect x="56" y="76" width="22" height="8" rx="3" ${f(P.cloth)}/><circle cx="56" cy="80" r="4" ${f(P.clothS)}/><circle cx="78" cy="80" r="4" ${f(P.clothS)}/>`,
// Đại tướng: chủ soái khoác áo choàng đỏ, tay cầm đại đao, cờ soái sau lưng
daituong:
 L('M18 100V6',P.woodS,3)+`<path d="M18 8h30l-6 12 6 12H18z" ${f(P.gold)}/><path d="M26 14h12M26 22h14" stroke="${P.goldS}" stroke-width="2"/>`+
 `<path d="M22 100c4-26 14-40 30-40s26 14 30 40z" ${f(P.red)}/><path d="M36 100l4-36h24l4 36z" ${f(P.metal)}/>`+
 [70,78,86,94].map(y=>`<path d="M40 ${y}h24" stroke="${P.metalS}" stroke-width="1.4"/>`).join('')+
 head(52,48,12,'mu')+`<path d="M44 58c2 6 14 6 16 0l-2 6c-4 3-8 3-12 0z" ${f(P.ink)}/>`+
 L('M84 100L84 16',P.wood,3)+`<path d="M84 16c10 2 14 14 8 26l-8-4z" ${f(P.metal)}/><circle cx="84" cy="70" r="5" ${f(P.skin)}/>`,
// Voi chiến: voi lớn mang bành, người quản tượng và lính giáo trên lưng
voichien:
 `<path d="M10 66c0-18 14-30 36-30h18c14 0 24 10 24 24v6l6 20h-8l-4-14c-2 4-4 6-8 6v18H64V82H34v14H22V82c-8-2-12-8-12-16z" ${f(GRAY)}/>`+
 `<path d="M88 60c6 6 8 16 4 30l-6-2c2-10 0-18-4-22z" ${f(GRAY)}/><path d="M80 66c6 0 10 4 12 10" fill="none" stroke="${IVORY}" stroke-width="4" stroke-linecap="round"/>`+
 `<path d="M70 48c-6 0-10 6-10 14 4 2 10 0 12-4z" ${f(GRAYS)}/><circle cx="80" cy="54" r="1.8" fill="${P.ink}"/>`+
 `<path d="M24 40h36l-4-12H28z" ${f(P.red)}/><path d="M22 40h40v6H22z" ${f(P.gold)}/><path d="M28 28V18M56 28V18M26 18h32" stroke="${P.woodS}" stroke-width="2.4"/>`+
 head(42,20,7,'mu')+L('M50 26L70 4',P.wood,2)+`<path d="M70 4l-6 1 3 5z" ${f(P.metal)}/>`,
// Thiết vệ: cận vệ giáp nặng dựng khiên tháp to che kín người
thietve:
 head(50,24,12,'mu')+`<path d="M22 100V50c0-8 12-14 28-14s28 6 28 14v50z" ${f(IRON)}/>`+
 `<path d="M18 46h64v50c-10 4-54 4-64 0z" ${f(P.redS)}/><path d="M24 52h52v38c-8 3-44 3-52 0z" ${f(P.red)}/>`+
 `<circle cx="50" cy="70" r="12" ${f(P.gold)}/><path d="M50 60v20M40 70h20" stroke="${P.goldS}" stroke-width="2.4"/>`+
 [26,74].map(x=>[54,66,78].map(y=>`<circle cx="${x}" cy="${y}" r="1.8" ${f(P.metal)}/>`).join('')).join('')+
 L('M86 96V8',P.wood,2.6)+`<path d="M86 8l-4 10h8z" ${f(P.metal)}/>`,
// Kỵ tướng: tướng trên chiến mã chồm hai vó, vung thương
kytuong:
 `<g transform="rotate(-18 50 70)">`+horse(P.dark,'#140c10')+`</g>`+
 `<path d="M34 46c-2-14 6-22 16-22s14 8 12 22z" ${f(P.red)}/><path d="M34 40h28" stroke="${P.gold}" stroke-width="2.4"/>`+head(48,18,8,'mu')+
 L('M8 54L92 6',P.wood,2.6)+`<path d="M92 6l-10 1 4 6z" ${f(P.metal)}/><path d="M80 14c4 2 6 6 4 10-2-2-4-4-8-4z" ${f(P.red)}/>`,
// Thủy sư: đô đốc đứng mũi thuyền, sau là đoàn thuyền chiến giương buồm
thuysu:
 `<path d="M8 54h30l-5 7H12z" ${f(P.woodS)}/>`+L('M22 54V32',P.woodS,1.8)+`<path d="M22 34c-6 4-10 10-10 18h10z" ${f(P.clothS)}/>`+
 waves(74)+`<path d="M18 66h66l-8 14H26z" ${f(P.wood)}/>`+
 `<path d="M38 66c0-14 6-22 14-22s14 8 14 22z" ${f(P.blueS)}/><path d="M42 54h20" stroke="${P.gold}" stroke-width="2.2"/>`+head(52,36,9,'mu')+
 L('M66 66L70 20',P.woodS,2)+`<path d="M70 20h18l-4 6 4 6H70z" ${f(P.blue)}/>`,
// Tượng vương: voi trắng ngà vàng đội vương miện, vòi quét ngang
tuongvuong:
 `<circle cx="50" cy="48" r="44" fill="#fff6c8" opacity=".35"/>`+
 `<path d="M6 70c0-22 16-38 40-38h16c18 0 30 12 30 30v8l-4 26H76V82H30v14H16V86C10 82 6 76 6 70z" ${f(IVORY)}/>`+
 `<path d="M88 66c10 4 12 18 0 26-6 4-12 2-14-2 6 0 10-4 10-10-2-6-6-10-8-14z" ${f(IVORY)}/>`+
 `<path d="M78 70c10 2 16 8 18 16" fill="none" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M78 70c10 2 16 8 18 16" fill="none" stroke="${P.gold}" stroke-width="3" stroke-linecap="round"/>`+
 `<path d="M66 44c-8 0-12 8-12 18 6 2 14 0 16-6z" ${f(IVORYS)}/><circle cx="80" cy="54" r="2" fill="${P.ink}"/>`+
 `<path d="M64 34l4-12 6 8 6-10 4 10 6-6-2 14z" ${f(P.gold)}/><circle cx="74" cy="28" r="2" ${f(P.red)}/>`+
 `<path d="M18 46c10-4 26-4 36 2l-2 12c-10-4-22-4-32 0z" ${f(P.red)}/><path d="M20 54h32" stroke="${P.gold}" stroke-width="2"/>`,
// Kiếm thánh: kiếm khách tóc trắng lăng không, hai đường kiếm sáng chéo
kiemthanh:
 `<path d="M6 86C30 60 60 40 96 30" fill="none" stroke="#fff6c8" stroke-width="5" opacity=".7"/><path d="M8 24c24 14 50 32 86 64" fill="none" stroke="#bfe8ff" stroke-width="4" opacity=".7"/>`+
 `<path d="M38 96c-4-14 0-30 12-36 12 6 16 22 12 36z" ${f(P.white)}/><path d="M36 64c-10 4-20 14-26 26 8-4 16-10 22-12zM64 64c10 4 20 14 26 26-8-4-16-10-22-12z" ${f(P.white)}/>`+
 `<path d="M44 66h12v6H44z" ${f(P.blue)}/>`+head(50,46,11,'')+`<path d="M38 44c0-12 6-16 12-16s12 4 12 16c4 6 2 18-2 24 0-10-2-16-10-18-8 2-10 8-10 18-4-6-6-18-2-24z" ${f(P.white)}/>`+
 L('M30 70L6 40',P.metal,2.6)+L('M70 70L94 40',P.metal,2.6)+`<circle cx="30" cy="70" r="4.5" ${f(P.skin)}/><circle cx="70" cy="70" r="4.5" ${f(P.skin)}/>`,
// Nguyên soái: thống soái ngồi giữa, ấn vàng trên tay, hai cờ lệnh hai bên
nguyensoai:
 `<circle cx="50" cy="44" r="40" fill="#fff6c8" opacity=".3"/>`+
 L('M12 100V10',P.woodS,2.6)+`<path d="M12 12h20v26l-10-6-10 6z" ${f(P.red)}/>`+L('M88 100V10',P.woodS,2.6)+`<path d="M88 12H68v26l10-6 10 6z" ${f(P.red)}/>`+
 `<path d="M24 100c0-22 10-36 26-38 16 2 26 16 26 38z" ${f(P.gold)}/><path d="M50 64v36M30 82h40" stroke="${P.goldS}" stroke-width="2"/>`+
 `<path d="M26 66c-6 2-10 8-10 14l10 2zM74 66c6 2 10 8 10 14l-10 2z" ${f(P.red)}/>`+
 head(50,44,12,'')+`<path d="M36 40c0-14 6-20 14-20s14 6 14 20c-4-4-24-4-28 0z" ${f(P.dark)}/><path d="M34 34h32l-4-8H38z" ${f(P.gold)}/><path d="M42 56c2 6 14 6 16 0l-2 8c-4 3-8 3-12 0z" ${f(P.ink)}/>`+
 `<rect x="42" y="76" width="16" height="12" rx="2" ${f(JADE)}/><path d="M46 76c0-6 8-6 8 0" ${f(JADES)}/><circle cx="40" cy="84" r="4.5" ${f(P.skin)}/><circle cx="60" cy="84" r="4.5" ${f(P.skin)}/>`,
// Thủy Thần: thần nước trồi lên giữa sóng dữ, giao long cuộn quanh
thuythan:
 `<path d="M0 60c10-20 20-30 30-26-6 6-6 14 0 20 10-16 24-24 40-20-10 4-14 12-10 20 10-12 24-14 40-6v52H0z" ${f(P.waterS)}/>`+
 `<path d="M28 100c0-24 8-40 22-42 14 2 22 18 22 42z" ${f(JADE)}/><path d="M36 74c8 4 20 4 28 0M34 86c10 4 22 4 32 0" fill="none" stroke="${JADES}" stroke-width="2"/>`+
 head(50,44,12,'')+`<path d="M36 42c0-14 6-22 14-22s14 8 14 22l4 14c-6-6-8-12-8-18-6 2-14 2-20 0 0 6-2 12-8 18z" ${f(P.waterS)}/>`+
 `<path d="M38 30l4-10 8 6 8-6 4 10z" ${f(P.gold)}/><path d="M42 56c2 6 14 6 16 0l-2 12c-4 3-8 3-12 0z" ${f(P.foam)}/>`+
 `<path d="M10 90c-8-16 4-30 18-24 8 4 6 14-2 14 4-6-4-10-8-4-4 6 0 14 6 16z" ${f(JADE)}/><path d="M14 72l-6-6 8 2z" ${f(P.gold)}/>`+
 L('M80 100V14',P.gold,2.6)+`<path d="M72 14c0 8 4 10 8 10s8-2 8-10M80 24V8" fill="none" stroke="${P.ink}" stroke-width="4.4"/><path d="M72 14c0 8 4 10 8 10s8-2 8-10M80 24V8" fill="none" stroke="${P.gold}" stroke-width="2.4"/>`+
 waves(86),
// Sơn Thần: thần núi to lớn, thân hoà vào dãy núi, tay chống gậy đá
sonthan:
 `<path d="M0 100L18 50l14 18 18-44 18 40 12-20 20 56z" ${f(STONES)}/><path d="M50 24l-8 18 8-4 8 6z" ${f(P.white)}/>`+
 `<path d="M18 100c0-26 14-46 32-48 18 2 32 22 32 48z" ${f(STONE)}/><path d="M30 76l8 6 6-8M58 70l8 8 8-4M40 92l10-6 10 6" fill="none" stroke="${STONES}" stroke-width="2"/>`+
 `<path d="M22 70c6-6 10-10 14-8l-2 12zM78 70c-6-6-10-10-14-8l2 12z" ${f(P.leaf)}/>`+
 head(50,40,13,'')+`<path d="M36 38c0-16 6-22 14-22s14 6 14 22c-2-6-6-8-14-8s-12 2-14 8z" ${f(P.leafS)}/>`+
 `<path d="M40 52c0 14 6 24 10 26 4-2 10-12 10-26-4 4-16 4-20 0z" ${f(P.white)}/>`+
 L('M88 100L80 24',P.woodS,3.4)+`<circle cx="80" cy="22" r="7" ${f(JADE)}/><circle cx="84" cy="70" r="5.5" ${f(P.skin)}/>`,
// Phù Đổng: tráng sĩ cưỡi ngựa sắt phun lửa, tay vung bụi tre
phudong:
 `<path d="M84 30c8 0 14 4 16 10-6-2-10 0-14 4z" ${f(P.fire)}/><path d="M88 34c6-2 10 0 12 4" stroke="${P.fireS}" stroke-width="2" fill="none"/>`+
 horse(IRON,IRONS)+`<path d="M86 30c6-4 10-2 14 0-4 2-8 4-14 4z" ${f(P.fireS)}/>`+
 `<path d="M18 92c-6 4-12 4-16 0 6-2 10-4 12-8zM40 98c-4 2-8 2-12 0 4-2 6-4 8-6z" ${f(P.fire)}/>`+
 `<path d="M38 50c-2-14 4-22 14-22s14 8 12 22z" ${f(P.metal)}/><path d="M42 40h20" stroke="${P.metalS}" stroke-width="2"/>`+head(52,20,8,'mu')+
 L('M60 34L20 2',BAMBOO,3)+`<path d="M20 2c-8 2-14 8-16 14 6-2 10-6 14-6-4 4-8 10-8 16 6-4 10-10 12-16z" ${f(P.leaf)}/><path d="M36 14l-4 4M46 22l-4 4" stroke="#6f8a34" stroke-width="1.6"/>`,
// Thập diện mai phục: bụi lau tối, mũi giáo và mắt lính phục rình khắp bốn phía
thapdien:
 [[14,96],[36,92],[58,96],[80,92]].map(([x,y])=>`<path d="M${x-14} ${y}c0-18 6-30 14-34 8 4 14 16 14 34z" ${f(P.leafS)}/>`).join('')+
 [[8,58],[30,48],[52,54],[74,46],[94,56]].map(([x,y])=>L(`M${x} ${y+40}L${x} ${y}`,P.woodS,1.6)+`<path d="M${x} ${y}l-3 8h6z" ${f(P.metal)}/>`).join('')+
 [[16,76],[40,72],[62,78],[84,72]].map(([x,y])=>`<path d="M${x-4} ${y}h3M${x+2} ${y}h3" stroke="${P.fire}" stroke-width="2.2" stroke-linecap="round"/>`).join('')+
 `<path d="M10 30c20-8 60-8 80 0" fill="none" stroke="${P.gold}" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="3 3"/>`,
// Hỏa tiễn trận: mưa tên lửa vạch cung sáng trên trời đêm rơi xuống trận địa
hoatien:
 [[6,70,40,10],[22,80,60,14],[40,86,80,20],[58,90,96,30]].map(([x1,y1,x2,y2])=>`<path d="M${x1} ${y1}Q${(x1+x2)/2} ${y2-14} ${x2} ${y2+6}" fill="none" stroke="${P.fire}" stroke-width="1.4" stroke-dasharray="2 3" opacity=".7"/>`).join('')+
 [[30,30],[48,40],[66,34],[82,48],[22,50],[58,58]].map(([x,y])=>`<path d="M${x} ${y}l10 18" stroke="${P.wood}" stroke-width="2"/><path d="M${x+10} ${y+18}l-1 6 5-4z" ${f(P.metal)}/><circle cx="${x+1}" cy="${y+1}" r="4" ${f(P.fire)}/><circle cx="${x+1}" cy="${y+1}" r="1.8" fill="#fff1b8"/>`).join('')+
 `<path d="M0 100c10-8 20-12 30-8 6-10 18-10 26-2 10-8 26-6 30 2 6 0 12 2 14 8z" ${f(P.fireS)}/><path d="M20 100c4-6 10-8 16-4 6-6 14-6 18 0 8-4 16-2 20 4z" ${f(P.fire)}/>`,
// Thiên la địa võng: lưới vàng chụp từ trời xuống, sấm sét quấn quanh
thienla:
 `<circle cx="50" cy="50" r="42" fill="none" stroke="${P.gold}" stroke-width="2.6"/>`+
 [0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/8;return `<path d="M${(50+42*Math.cos(a)).toFixed(1)} ${(50+42*Math.sin(a)).toFixed(1)}L${(50-42*Math.cos(a)).toFixed(1)} ${(50-42*Math.sin(a)).toFixed(1)}" stroke="${P.gold}" stroke-width="1.2" opacity=".85"/>`;}).join('')+
 [14,28].map(r=>`<circle cx="50" cy="50" r="${r}" fill="none" stroke="${P.gold}" stroke-width="1.2" opacity=".85"/>`).join('')+
 `<path d="M18 10l-6 16h8l-6 16 16-22h-8l6-10z" ${f(P.fire)}/><path d="M86 52l-6 14h7l-5 14 14-20h-7l5-8z" ${f(P.fire)}/>`+
 [[50,8],[92,50],[50,92],[8,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" ${f(P.gold)}/>`).join('')+`<circle cx="50" cy="50" r="5" ${f(P.red)}/>`
});})();

/* Biểu tượng chỉ số: Công, Máu, Quân lệnh, Bài trên tay, Mưu úp. Khối màu phẳng + viền mực như hình thẻ, lưới 24x24. */
(function(){const A=window.VDTART,P=A.P;
  const ink=P.ink, o='stroke="'+ink+'" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
  const g=(id,a,b)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  const wrap=(defs,body)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs>'+defs+'</defs>'+body+'</svg>');
  const I={};
  I.atk=wrap(g('m','#f4f7fa','#8a96a0'),
    '<path d="M21 3v5L11 18l-5-5L16 3z" fill="url(#m)" '+o+'/><path d="M17 5l-8 8" stroke="#fff" stroke-width="1" opacity=".7" fill="none"/>'+
    '<path d="M4.5 11.5l8 8" stroke="'+ink+'" stroke-width="4.4" stroke-linecap="round"/><path d="M4.5 11.5l8 8" stroke="'+P.gold+'" stroke-width="2.6" stroke-linecap="round"/>'+
    '<path d="M7.5 16.5L3.5 20.5" stroke="'+ink+'" stroke-width="4" stroke-linecap="round"/><path d="M7.5 16.5L3.5 20.5" stroke="'+P.wood+'" stroke-width="2.2" stroke-linecap="round"/>');
  I.hp=wrap(g('h','#ff8b7a','#c0392b'),
    '<path d="M12 21.5S3 16 3 9.5A5 5 0 0112 7a5 5 0 019 2.5c0 6.5-9 12-9 12z" fill="url(#h)" '+o+'/><path d="M6.5 9.5c0-1.6 1.2-2.7 2.6-2.7" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>');
  I.ord=wrap(g('o','#ffe08a','#d99a1f'),
    '<path d="M12 3v2.4" stroke="'+ink+'" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="3.4" r="1.8" fill="'+P.red+'" '+o+'/>'+
    '<rect x="5" y="5.5" width="14" height="16" rx="3.2" fill="url(#o)" '+o+'/>'+
    '<circle cx="12" cy="13.5" r="4.4" fill="'+P.red+'" '+o+'/><path d="M12 10.8l2.5 2.7-2.5 2.7-2.5-2.7z" fill="'+P.gold+'" stroke="'+ink+'" stroke-width="1" stroke-linejoin="round"/>');
  I.hand=wrap(g('c','#fff8e8','#e5d2a6')+g('k','#4f8ac2','#264e7a'),
    '<g transform="rotate(-14 9 13)"><rect x="3" y="5" width="11" height="15" rx="2" fill="url(#k)" '+o+'/><path d="M8.5 10l2 2.5-2 2.5-2-2.5z" fill="'+P.gold+'" stroke="'+ink+'" stroke-width="1"/></g>'+
    '<g transform="rotate(10 15 12)"><rect x="9.5" y="3.5" width="11" height="15" rx="2" fill="url(#c)" '+o+'/><path d="M12.5 8h5M12.5 11h5M12.5 14h3" stroke="'+P.woodS+'" stroke-width="1.3" stroke-linecap="round"/></g>');
  I.trap=wrap(g('s','#f6ead0','#d6c196'),
    '<path d="M6 4h12a2.5 2.5 0 012.5 2.5V8H8.5V6.5A2.5 2.5 0 006 4z" fill="#e7d3a6" '+o+'/>'+
    '<path d="M6 4a2.5 2.5 0 00-2.5 2.5V8" fill="none" '+o+'/>'+
    '<path d="M8.5 8h12v11a2 2 0 01-2 2H6a2.5 2.5 0 002.5-2.5z" fill="url(#s)" '+o+'/><path d="M11 12h6M11 15h4" stroke="'+P.woodS+'" stroke-width="1.3" stroke-linecap="round"/>'+
    '<circle cx="17" cy="18" r="2.8" fill="'+P.red+'" '+o+'/><path d="M16 18h2" stroke="'+P.white+'" stroke-width="1.2" stroke-linecap="round"/>');
  A.ICONS=I;
})();
/* Hình hai Mưu hạ Lính theo Công. */
(function(){const A=window.VDTART,P=A.P,S=A.S;const f=c=>'fill="'+c+'" '+S;
  A.FG.thanhtrung =
   '<ellipse cx="50" cy="86" rx="28" ry="5" fill="#000" opacity=".35"/>'+
   '<path d="M22 68L50 36l28 32z" '+f('#d9b76a')+'/><path d="M34 56h32M28 62h44" stroke="#a9873c" stroke-width="1.6"/><path d="M22 68c8 6 48 6 56 0" fill="none" '+S+'/>'+
   '<path d="M17 38l14 10M83 38L69 48" stroke="'+P.red+'" stroke-width="3.4" stroke-linecap="round"/>'+
   '<path d="M45 14h10l-5 42z" '+f(P.metal)+'/><rect x="38" y="9" width="24" height="6" rx="2.5" '+f(P.gold)+'/><rect x="45" y="0" width="10" height="10" rx="2.5" '+f(P.wood)+'/>';
  A.FG.amtien =
   '<circle cx="62" cy="62" r="32" fill="none" stroke="'+P.red+'" stroke-width="1.6" stroke-dasharray="4 4" opacity=".8"/>'+
   '<path d="M62 22c-6-8-4-16 6-20 0 8 4 12 4 20z" '+f(P.red)+'/>'+
   '<path d="M40 72c0-20 10-34 22-34s22 14 22 34z" '+f(P.metal)+'/><path d="M62 38v34" stroke="'+P.metalS+'" stroke-width="2"/>'+
   '<rect x="35" y="70" width="54" height="7" rx="3" '+f(P.metalS)+'/>'+
   '<path d="M44 77h36v8c0 8-8 12-18 12s-18-4-18-12z" '+f(P.skin)+'/><path d="M52 83h5M67 83h5" stroke="'+P.ink+'" stroke-width="2.4" stroke-linecap="round"/>'+
   '<path d="M6 60L54 56" stroke="'+P.ink+'" stroke-width="5" stroke-linecap="round"/><path d="M6 60L54 56" stroke="'+P.wood+'" stroke-width="2.8" stroke-linecap="round"/>'+
   '<path d="M54 50l14 5-14 8z" '+f(P.metal)+'/><path d="M6 60l-4-7 10 2zM6 60l-4 8 10-3z" '+f(P.red)+'/>';
})();
/* Hình cho đợt thẻ mới: dựng từ vài khối chung (người, vũ khí, vật chắn) để mỗi thẻ có hình riêng. */
(function(){const A=window.VDTART,P=A.P,S=A.S;const SW=w=>'stroke="'+P.ink+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"';const f=c=>'fill="'+c+'" '+S;
const SH='<ellipse cx="50" cy="91" rx="30" ry="5" fill="#000" opacity=".3"/>';
const HELM={
 bare:(x,y)=>'<path d="M'+(x-10)+' '+(y-2)+'c0-9 5-12 10-12s10 3 10 12c-4-4-16-4-20 0z" '+f(P.dark)+'/>',
 cone:(x,y,c)=>'<path d="M'+(x-17)+' '+(y-4)+'l17-17 17 17z" '+f(c||P.gold)+'/><path d="M'+x+' '+(y-21)+'l-7 17h14z" fill="'+P.goldS+'"/>',
 helm:(x,y,c)=>'<path d="M'+(x-11)+' '+(y+2)+'v-8c0-8 5-11 11-11s11 3 11 11v8z" '+f(c||P.metal)+'/><path d="M'+x+' '+(y-14)+'v-5" '+S+'/><path d="M'+(x-11)+' '+(y-2)+'h22" stroke="'+P.metalS+'" stroke-width="2"/>',
 hood:(x,y,c)=>'<path d="M'+(x-13)+' '+(y+10)+'c-2-14 4-24 13-24s15 10 13 24c-4-6-8-8-13-8s-9 2-13 8z" '+f(c||P.dark)+'/>',
 crown:(x,y)=>'<path d="M'+(x-11)+' '+(y-3)+'l3-9 4 6 4-8 4 8 4-6 3 9z" '+f(P.gold)+'/>',
 horn:(x,y,c)=>HELM.helm(x,y,c)+'<path d="M'+(x-11)+' '+(y-4)+'q-8-2-8-12M'+(x+11)+' '+(y-4)+'q8-2 8-12" fill="none" '+SW(2.4)+'/>',
 scholar:(x,y)=>'<path d="M'+(x-13)+' '+(y-3)+'h26v-5h-8l-5-6-5 6h-8z" '+f(P.blueS)+'/>'
};
const WP={
 sword:(x)=>'<path d="M'+(x+22)+' 74V28l4-8 4 8v46z" '+f(P.metal)+'/><rect x="'+(x+18)+'" y="72" width="16" height="4" rx="2" '+f(P.gold)+'/>',
 spear:(x)=>'<path d="M'+(x+24)+' 96V24" '+SW(3.6)+'/><path d="M'+(x+24)+' 96V24" stroke="'+P.wood+'" stroke-width="2.2"/><path d="M'+(x+24)+' 10l-5 14h10z" '+f(P.metal)+'/>',
 bow:(x)=>'<path d="M'+(x+18)+' 28q22 22 0 52" fill="none" stroke="'+P.ink+'" stroke-width="5" stroke-linecap="round"/><path d="M'+(x+18)+' 28q22 22 0 52" fill="none" stroke="'+P.wood+'" stroke-width="3" stroke-linecap="round"/><path d="M'+(x+18)+' 28L'+(x+18)+' 80" stroke="'+P.white+'" stroke-width="1.2"/>',
 axe:(x)=>'<path d="M'+(x+22)+' 90V30" '+SW(3.6)+'/><path d="M'+(x+22)+' 90V30" stroke="'+P.wood+'" stroke-width="2.2"/><path d="M'+(x+22)+' 26c10-6 16 0 14 10-4 6-10 4-14 0z" '+f(P.metal)+'/>',
 staff:(x,c)=>'<path d="M'+(x+22)+' 92V26" '+SW(3.6)+'/><path d="M'+(x+22)+' 92V26" stroke="'+P.wood+'" stroke-width="2.2"/><circle cx="'+(x+22)+'" cy="22" r="6" '+f(c||P.leaf)+'/>',
 scythe:(x)=>'<path d="M'+(x+22)+' 92V22" '+SW(3.6)+'/><path d="M'+(x+22)+' 92V22" stroke="'+P.wood+'" stroke-width="2.2"/><path d="M'+(x+22)+' 22c-18-12-26 6-24 12 6-8 14-8 24-4z" '+f(P.metal)+'/>',
 knife:(x)=>'<path d="M'+(x+22)+' 70l-3-22 7-8 3 12-3 14z" '+f(P.metal)+'/><rect x="'+(x+18)+'" y="68" width="10" height="4" rx="2" '+f(P.woodS)+'/>',
 dual:(x)=>'<path d="M'+(x+16)+' 74l-6-30 6-6 6 30z" '+f(P.metal)+'/><path d="M'+(x+28)+' 74l6-30-6-6-6 30z" '+f(P.metal)+'/>',
 shield:(x,c)=>'<path d="M'+(x+10)+' 56h26v22c0 10-13 14-13 14s-13-4-13-14z" '+f(c||P.blue)+'/><path d="M'+(x+23)+' 60v28" stroke="'+P.gold+'" stroke-width="2"/>',
 banner:(x,c)=>'<path d="M'+(x+22)+' 94V14" '+SW(3.6)+'/><path d="M'+(x+22)+' 94V14" stroke="'+P.wood+'" stroke-width="2.2"/><path d="M'+(x+22)+' 16h24l-6 9 6 9H'+(x+22)+'z" '+f(c||P.red)+'/>',
 horn:(x)=>'<path d="M'+(x+10)+' 62q18-6 26 12l-8 4q-4-8-18-6z" '+f(P.gold)+'/>',
 scroll:(x)=>'<rect x="'+(x+12)+'" y="56" width="22" height="30" rx="3" '+f(P.cloth)+'/><path d="M'+(x+16)+' 64h14M'+(x+16)+' 70h14M'+(x+16)+' 76h9" stroke="'+P.woodS+'" stroke-width="1.6"/>',
 sack:(x)=>'<path d="M'+(x+8)+' 90c-6-14 2-26 10-28l-4-8h14l-4 8c8 2 16 14 10 28z" '+f(P.clothS)+'/><path d="M'+(x+14)+' 56h14" stroke="'+P.red+'" stroke-width="2.4"/>',
 bar:(x)=>'<rect x="'+(x+6)+'" y="34" width="6" height="46" '+f(P.metalS)+'/><rect x="'+(x+16)+'" y="34" width="6" height="46" '+f(P.metalS)+'/><rect x="'+(x+26)+'" y="34" width="6" height="46" '+f(P.metalS)+'/><rect x="'+(x+2)+'" y="30" width="34" height="6" rx="2" '+f(P.metal)+'/><rect x="'+(x+2)+'" y="78" width="34" height="6" rx="2" '+f(P.metal)+'/>'
};
// Người: thân tunic màu c, đầu có mũ, vũ khí bên phải (wp), vật phụ.
function man(o){const x=o.x||44,c=o.c||P.red,cs=o.cs||P.redS;
 return SH+(o.back||'')+
 '<path d="M'+(x-18)+' 98c0-18 3-30 12-34h12c9 4 12 16 12 34z" '+f(c)+'/><path d="M'+(x-6)+' 64l6 12 6-12" fill="none" stroke="'+cs+'" stroke-width="2.4"/>'+(o.chest||'')+
 '<circle cx="'+x+'" cy="48" r="10" '+f(P.skin)+'/><path d="M'+(x-5)+' 52c3 2 7 2 10 0" fill="none" stroke="'+P.skinS+'" stroke-width="2"/><path d="M'+(x+2)+' 46h4" '+S+'/>'+
 (HELM[o.h||'bare'](x,48,o.hc))+(o.mask?'<path d="M'+(x-10)+' 50h20v5c-6 3-14 3-20 0z" '+f(P.dark)+'/>':'')+
 (WP[o.w]?WP[o.w](x,o.wc):'')+(o.front||'');}
const cross='<path d="M'+(44-3)+' 70h6v-6h-6zM41 67h12" fill="none"/><path d="M44 62v10M39 67h10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>';
const star=(x,y)=>'<path d="M'+x+' '+(y-6)+'l1.8 4.4 4.7.4-3.6 3 1.2 4.6L'+x+' '+(y+3)+'l-4.1 2.4 1.2-4.6-3.6-3 4.7-.4z" fill="'+P.gold+'" '+S+'/>';
// Vật chắn (Công 0)
const wall=(c,cs,tp)=>SH+'<path d="M12 94V44h76v50z" '+f(c)+'/><path d="M12 62h76M12 78h76M34 44v18M62 44v18M24 62v16M52 62v16M76 62v16M38 78v16M66 78v16" stroke="'+cs+'" stroke-width="1.8" fill="none"/>'+(tp||'');
const spikes=(n,c,y0)=>{let s='';for(let i=0;i<n;i++){const x=14+i*(72/(n-1||1));s+='<path d="M'+(x-6)+' '+y0+'l6-34 6 34z" '+f(c||P.metal)+'/>';}return s;};
const SK={
 tuonggo:wall(P.wood,P.woodS,'<path d="M6 44l8-12h72l8 12z" '+f(P.woodS)+'/><path d="M24 32v12M50 32v12M76 32v12" stroke="'+P.ink+'" stroke-width="1.6"/>'),
 cuthuan:SH+'<path d="M16 28h68v40c0 18-14 26-34 28C30 94 16 86 16 68z" '+f(P.blue)+'/><path d="M50 28v68M16 54h68" stroke="'+P.gold+'" stroke-width="3"/><circle cx="50" cy="54" r="9" '+f(P.gold)+'/><path d="M16 28h68" stroke="'+P.metal+'" stroke-width="3"/>',
 baygai:SH+'<path d="M8 90h84v6H8z" '+f(P.woodS)+'/>'+spikes(6,P.metal,90)+'<path d="M14 62h72" stroke="'+P.woodS+'" stroke-width="5" stroke-linecap="round"/><path d="M14 62h72" stroke="'+P.wood+'" stroke-width="2.6" stroke-linecap="round"/>',
 tuongda:SH+'<path d="M28 94V70l4-12h36l4 12v24z" '+f(P.metalS)+'/><path d="M30 58V38c0-14 8-22 20-22s20 8 20 22v20z" '+f(P.metal)+'/><path d="M38 40h6M56 40h6" '+SW(3)+'/><path d="M42 52h16" '+S+'/><path d="M22 66c-6 4-8 14-6 22M78 66c6 4 8 14 6 22" fill="none" '+SW(4)+'/>',
 cuthugai:SH+'<path d="M12 86c-2-26 12-44 38-44s40 18 38 44z" '+f('#7a6a4a')+'/><path d="M26 56l6-18 6 18M42 48l6-20 6 20M58 52l6-18 6 18M72 62l6-14 4 14" '+f(P.metal)+'/><circle cx="36" cy="66" r="3" '+f(P.white)+'/><circle cx="62" cy="66" r="3" '+f(P.white)+'/><path d="M30 78c10 8 30 8 40 0" fill="none" '+S+'/>',
 thanhluy:SH+'<path d="M6 94V40h88v54z" '+f(P.metalS)+'/><path d="M6 40V28h14v12M30 40V28h14v12M56 40V28h14v12M80 40V28h14v12" '+f(P.metal)+'/><path d="M42 94V70c0-10 16-10 16 0v24z" '+f(P.dark)+'/><path d="M6 60h88M6 78h88M28 40v20M64 40v20M18 60v18M52 60v18M80 60v18" stroke="#5a6770" stroke-width="1.6"/><path d="M50 8v22" '+SW(3)+'/><path d="M50 8h20l-5 6 5 6H50z" '+f(P.red)+'/>'
};
// Mapping từng thẻ
const GR=P.leaf,GRS=P.leafS;
const FG={
 langy:man({c:GR,cs:GRS,h:'bare',w:'staff',wc:P.leaf,chest:cross}),
 nguy:man({c:P.cloth,cs:P.clothS,h:'scholar',w:'staff',wc:P.gold,chest:cross,front:star(70,34)}),
 thany:man({c:P.cloth,cs:P.clothS,h:'crown',w:'banner',wc:P.white,chest:cross}),
 dukich:man({c:P.dark,cs:'#000',h:'hood',w:'knife',mask:1}),
 sontac:man({c:'#7a4a2a',cs:'#4d2c18',h:'bare',w:'axe'}),
 dahanhgia:man({c:'#2a2f4a',cs:'#14172a',h:'hood',hc:'#2a2f4a',w:'dual',mask:1}),
 haclongdao:man({c:'#303040',cs:'#16161f',h:'horn',hc:'#4b4b5a',w:'sword',front:star(24,34)}),
 daxoa:man({c:'#6a2a4a',cs:'#3d1428',h:'horn',hc:'#8a3a5a',w:'axe',mask:1}),
 hophap:man({c:'#b04a1f',cs:'#6e2c0f',h:'horn',hc:P.gold,w:'axe',front:WP.shield(8,P.redS)}),
 thuatsikhoi:man({c:'#6a6a7a',cs:'#44444f',h:'scholar',w:'staff',wc:P.fire,back:'<path d="M4 76c0-8 10-10 14-6 2-8 14-8 16 0 6-2 12 2 10 8z" fill="#aab0b8" opacity=".7"/>'}),
 coida:SH+'<path d="M16 90h68v-8H16z" '+f(P.woodS)+'/><path d="M24 82l8-30 36 0 8 30" '+f(P.wood)+'/><path d="M30 52l30-26 8 6-26 28z" '+f(P.woodS)+'/><circle cx="72" cy="26" r="8" '+f('#8a8f96')+'/><circle cx="22" cy="86" r="9" '+f(P.woodS)+'/><circle cx="78" cy="86" r="9" '+f(P.woodS)+'/>',
 maynemlua:SH+'<path d="M10 92h80v-8H10z" '+f(P.woodS)+'/><path d="M18 84l8-34h48l8 34z" '+f(P.wood)+'/><path d="M30 50L72 12l8 7-38 38z" '+f(P.woodS)+'/><circle cx="76" cy="14" r="9" '+f(P.fireS)+'/><circle cx="76" cy="14" r="5" '+f(P.fire)+'/><circle cx="24" cy="88" r="9" '+f(P.woodS)+'/><circle cx="76" cy="88" r="9" '+f(P.woodS)+'/>',
 cumave:man({c:P.metalS,cs:'#5a6770',h:'helm',w:'spear',front:WP.shield(-6,P.blueS)}),
 tusi:man({c:P.dark,cs:'#000',h:'bare',w:'knife',chest:'<path d="M38 70h12" stroke="'+P.red+'" stroke-width="2.6"/>'}),
 satthubongdem:man({c:'#171a28',cs:'#000',h:'hood',hc:'#171a28',w:'dual',mask:1}),
 luoihai:man({c:'#3d6e31',cs:'#27471f',h:'helm',w:'scythe'}),
 chinhtaytuong:man({c:'#a83a2a',cs:'#6d1f14',h:'horn',hc:P.gold,w:'banner',wc:P.gold,chest:star(44,70)}),
 laotuong:man({c:'#8a8a94',cs:'#55555e',h:'helm',w:'sword',front:'<path d="M34 54c4 8 12 8 20 0" fill="none" stroke="#fff" stroke-width="3"/>'}),
 canvebattu:man({c:'#303a5a',cs:'#171d33',h:'helm',hc:P.gold,w:'spear',front:WP.shield(-6,P.gold)}),
 thonglinh:man({c:P.red,cs:P.redS,h:'helm',hc:P.gold,w:'banner',wc:P.blue}),
 hoquan:man({c:P.blue,cs:P.blueS,h:'helm',w:'spear',front:WP.shield(-6,P.red)}),
 kenlenh:man({c:P.blue,cs:P.blueS,h:'cone',w:'banner',wc:P.red,front:WP.horn(-24)}),
 quanluong:man({c:'#8a6a3a',cs:'#5a4220',h:'cone',hc:P.clothS,w:'sack'}),
 doivanluong:man({c:'#8a6a3a',cs:'#5a4220',h:'helm',w:'sack',front:WP.sack(-30)}),
 muusi:man({c:P.blueS,cs:'#12304a',h:'scholar',w:'scroll'}),
 quanco:man({c:P.blue,cs:P.blueS,h:'scholar',w:'scroll',front:WP.shield(-6,P.blueS)}),
 mattham:man({c:'#3a3a4a',cs:'#1a1a22',h:'hood',w:'scroll',mask:1}),
 tuonggo:SK.tuonggo,cuthuan:SK.cuthuan,baygai:SK.baygai,tuongda:SK.tuongda,cuthugai:SK.cuthugai,thanhluy:SK.thanhluy,
 thaykhichtuong:man({c:P.gold,cs:P.goldS,h:'scholar',w:'banner',wc:P.red,chest:star(44,70)}),
 cainguc:man({c:'#4a4a58',cs:'#25252e',h:'helm',w:'bar'}),
 nguctruong:man({c:'#4a4a58',cs:'#25252e',h:'horn',hc:P.metalS,w:'bar',front:WP.shield(-8,P.metalS)}),
 thietbi:man({c:'#6a7a8a',cs:'#3a4652',h:'helm',hc:P.gold,w:'shield',wc:P.gold,front:'<circle cx="44" cy="74" r="10" fill="none" stroke="#bfe3ff" stroke-width="3" opacity=".9"/>'}),
 kimcuonghophap:man({c:P.gold,cs:P.goldS,h:'horn',hc:P.gold,w:'sword',front:'<circle cx="50" cy="60" r="38" fill="none" stroke="#bfe3ff" stroke-width="3" opacity=".6"/>'}),
 cungthuphuc:man({c:P.leaf,cs:GRS,h:'cone',hc:GRS,w:'bow',back:'<path d="M0 90c8-14 24-18 36-12M100 90c-8-14-24-18-36-12" fill="'+P.leafS+'" '+S+'/>'}),
 xathu:man({c:P.red,cs:P.redS,h:'cone',w:'bow',front:'<path d="M46 66L96 36" stroke="'+P.woodS+'" stroke-width="2.4"/><path d="M96 36l-8 0 3 6z" '+f(P.metal)+'/>'}),
 mauthu:man({c:P.red,cs:P.redS,h:'helm',w:'spear',front:'<path d="M70 96V8" stroke="'+P.ink+'" stroke-width="4"/>'}),
 nhidaolang:man({c:'#a85a2a',cs:'#6a3510',h:'bare',w:'dual'}),
 kiemkhach:man({c:'#2a6aa0',cs:'#164266',h:'bare',w:'sword'})
};
// Mưu
const fz='<ellipse cx="50" cy="90" rx="30" ry="4" fill="#000" opacity=".3"/>';
Object.assign(FG,{
 hothan:fz+'<circle cx="50" cy="52" r="34" fill="'+P.blue+'" opacity=".25"/><circle cx="50" cy="52" r="34" fill="none" stroke="#bfe3ff" stroke-width="3"/><path d="M50 22l22 8v22c0 14-10 24-22 30-12-6-22-16-22-30V30z" '+f(P.metal)+'/><path d="M50 22v60M28 50h44" stroke="'+P.metalS+'" stroke-width="2"/><circle cx="50" cy="48" r="8" '+f(P.gold)+'/>',
 phitieu:fz+'<path d="M12 70L84 26" stroke="'+P.ink+'" stroke-width="5" stroke-linecap="round"/><path d="M12 70L84 26" stroke="'+P.wood+'" stroke-width="2.4" stroke-linecap="round"/><path d="M84 26l-12-2 5 10z" '+f(P.metal)+'/><path d="M12 70l-8-2 4 8zM18 66l-8-2 4 8z" '+f(P.red)+'/><path d="M76 86L92 40" stroke="'+P.ink+'" stroke-width="4" stroke-linecap="round"/><path d="M76 86L92 40" stroke="'+P.wood+'" stroke-width="2" stroke-linecap="round"/><path d="M92 40l-8 4 8 8z" '+f(P.metal)+'/>',
 nolienchau:fz+'<path d="M8 70c8-30 40-40 84-34" fill="none" stroke="'+P.ink+'" stroke-width="6" stroke-linecap="round"/><path d="M8 70c8-30 40-40 84-34" fill="none" stroke="'+P.wood+'" stroke-width="3.4" stroke-linecap="round"/><path d="M14 60L92 40M14 66L92 46M16 72L92 52" stroke="'+P.woodS+'" stroke-width="2.2"/><path d="M92 40l-8-2v8zM92 46l-8-2v8zM92 52l-8-2v8z" '+f(P.metal)+'/><rect x="30" y="62" width="14" height="22" rx="3" '+f(P.woodS)+'/>',
 xathan:fz+'<path d="M12 92c0-22 6-38 18-38s18 16 18 38z" '+f(P.red)+'/><circle cx="30" cy="42" r="9" '+f(P.skin)+'/><path d="M20 34l10-8 10 8z" '+f(P.metal)+'/><path d="M44 62l26-12" stroke="'+P.ink+'" stroke-width="5" stroke-linecap="round"/><path d="M44 62l26-12" stroke="'+P.wood+'" stroke-width="2.6" stroke-linecap="round"/><path d="M70 50l16-8-4 14z" '+f(P.metal)+'/><circle cx="82" cy="60" r="12" fill="'+P.fire+'" opacity=".5"/><path d="M80 40l4 12 10-4-6 10 8 6-12 0 2 10-8-8-8 6 4-12-10-2 10-6z" '+f(P.fireS)+'/>',
 samset:fz+'<path d="M14 18h72c6 0 10 4 6 10-4 6-14 4-16 10H30c-14 0-24-4-20-12 2-4 2-8 4-8z" '+f('#5a5a74')+'/><path d="M56 40l-16 20h12l-10 28 28-34H56l10-14z" '+f(P.gold)+'/><path d="M56 40l-8 10h6l-4 12" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>',
 tramthu:fz+'<path d="M24 20c-10 20-8 40 10 52l30 0c16-14 18-34 8-52z" '+f(P.skin)+'/><path d="M30 38h40v14H30z" '+f(P.dark)+'/><path d="M36 44h8M56 44h8" stroke="'+P.red+'" stroke-width="3" stroke-linecap="round"/><path d="M12 14L88 90" stroke="'+P.ink+'" stroke-width="7" stroke-linecap="round"/><path d="M12 14L88 90" stroke="'+P.metal+'" stroke-width="4" stroke-linecap="round"/><path d="M88 90l4-4-4-8-8 4z" '+f(P.red)+'/>'
});
Object.assign(A.FG,FG);A.B={man,WP,HELM,SH,f,SW,star,wall,spikes};})();
/* Hình đợt thẻ mới thứ hai: dùng lại các khối người, vũ khí, vật chắn của đợt trước. */
(function(){const A=window.VDTART,P=A.P,S=A.S,B=A.B,f=B.f,SW=B.SW,man=B.man,WP=B.WP,SH=B.SH,star=B.star;
const fz='<ellipse cx="50" cy="90" rx="30" ry="4" fill="#000" opacity=".3"/>';
const legs=(c,x0)=>[16,34,58,76].map(x=>'<path d="M'+(x0+x)+' 70v22" stroke="'+P.ink+'" stroke-width="7" stroke-linecap="round"/><path d="M'+(x0+x)+' 70v22" stroke="'+c+'" stroke-width="4.4" stroke-linecap="round"/>').join('');
const horse=(sc,tx,ty,extra)=>'<g transform="translate('+tx+' '+ty+') scale('+sc+')">'+(A.FG.kybinh||'')+'</g>'+(extra||'');
const FG={
 cungthulua:man({c:P.red,cs:P.redS,h:'cone',w:'bow',front:'<path d="M46 66L92 34" stroke="'+P.woodS+'" stroke-width="2.4"/><path d="M92 34l-8 1 3 6z" '+f(P.metal)+'/><circle cx="86" cy="38" r="7" fill="'+P.fire+'" opacity=".85"/><path d="M82 40c2-6 6-8 8-12 0 6 4 8 2 14z" '+f(P.fireS)+'/>'}),
 xathusongtien:man({c:P.leaf,cs:P.leafS,h:'cone',hc:P.leafS,w:'bow',front:'<path d="M46 66L94 30M46 70L94 42" stroke="'+P.woodS+'" stroke-width="2.2"/><path d="M94 30l-8 0 3 6zM94 42l-8-1 3 6z" '+f(P.metal)+'/>'}),
 thanxa:man({c:P.blueS,cs:'#12304a',h:'cone',hc:P.gold,w:'bow',front:star(24,34)+'<path d="M46 66L96 30" stroke="'+P.gold+'" stroke-width="2.6"/><path d="M96 30l-9 0 3 7z" '+f(P.gold)+'/><circle cx="50" cy="60" r="30" fill="none" stroke="#fff3c0" stroke-width="1.5" opacity=".5"/>'}),
 kybinhnhe:horse(.82,8,10,'<path d="M4 40h18M2 50h14M6 60h16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'),
 khinhky:horse(.95,2,4,'<path d="M2 38h20M0 50h16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M60 10l-8 14h8l-6 12 14-16h-8l6-10z" '+f(P.gold)+'/>'),
 longky:horse(1,0,0,'<path d="M50 8c8-8 22-6 26 4-8-2-12 2-14 8 8 2 12 8 10 16-10-6-18-2-22 4z" fill="'+P.red+'" opacity=".92" '+S+'/><circle cx="64" cy="14" r="2" fill="'+P.gold+'"/><path d="M10 14l6 10 6-10z" '+f(P.gold)+'/>'),
 soichien:fz+'<path d="M16 62c0-14 10-24 26-24h16c10 0 20 8 20 22v22H16z" '+f('#8b929a')+'/>'+legs('#8b929a',0)+'<path d="M64 42l10-14 4 14zM74 42l12-12 2 14z" '+f('#6b747e')+'/><path d="M66 50l24 4-8 12H64z" '+f('#aab0b8')+'/><circle cx="72" cy="48" r="2.4" fill="'+P.ink+'"/><path d="M84 56l6 0" '+S+'/><path d="M16 56c-8-4-10-12-6-18" fill="none" '+SW(4)+'/>',
 gaunau:fz+'<ellipse cx="46" cy="62" rx="32" ry="24" '+f('#7a4a2a')+'/>'+legs('#7a4a2a',-4)+'<circle cx="70" cy="40" r="17" '+f('#8a5a34')+'/><circle cx="60" cy="26" r="6" '+f('#6a3a1c')+'/><circle cx="80" cy="26" r="6" '+f('#6a3a1c')+'/><ellipse cx="74" cy="46" rx="9" ry="7" '+f('#d9b48a')+'/><circle cx="72" cy="38" r="2" fill="'+P.ink+'"/><circle cx="84" cy="38" r="2" fill="'+P.ink+'"/><circle cx="76" cy="46" r="2.4" fill="'+P.ink+'"/><path d="M30 78l-4 6M38 80l-3 7" '+SW(3)+'/>',
 hovan:fz+'<ellipse cx="44" cy="60" rx="32" ry="20" '+f('#e8892a')+'/>'+legs('#e8892a',-4)+'<circle cx="72" cy="42" r="15" '+f('#f0a040')+'/><path d="M60 32l4-8 6 6zM76 30l8-6 2 10z" '+f('#e8892a')+'/><path d="M30 44l6 12M42 42l4 16M54 44l2 14" stroke="'+P.ink+'" stroke-width="3.4" stroke-linecap="round"/><path d="M66 36l4 4M78 36l-4 4" '+S+'/><path d="M70 50h8" '+S+'/><path d="M14 56c-6-6-4-16 4-18" fill="none" '+SW(4)+'/>',
 tegiac:fz+'<ellipse cx="44" cy="62" rx="34" ry="22" '+f('#7f8790')+'/>'+legs('#7f8790',-4)+'<path d="M64 42l22 6 4 14-26 4z" '+f('#99a1aa')+'/><path d="M82 46l10-18-2 22z" '+f(P.clothS)+'/><path d="M68 40l4-8 6 6z" '+f('#7f8790')+'/><circle cx="72" cy="46" r="2" fill="'+P.ink+'"/><path d="M28 50c8 6 14 6 22 0" fill="none" stroke="#5a6770" stroke-width="2"/>',
 cokhichtuong:fz+'<path d="M50 92V10" '+SW(4)+'/><path d="M50 92V10" stroke="'+P.wood+'" stroke-width="2.4"/><path d="M50 12h38l-10 14 10 14H50z" '+f(P.red)+'/>'+star(66,26)+'<path d="M32 92l18-10 18 10z" '+f(P.woodS)+'/>',
 trongkhichle:fz+'<ellipse cx="50" cy="52" rx="30" ry="12" '+f(P.red)+'/><path d="M20 52v26c0 8 14 12 30 12s30-4 30-12V52c0 8-14 12-30 12S20 60 20 52z" '+f(P.redS)+'/><path d="M26 62v20M38 66v22M50 68v22M62 66v22M74 62v20" stroke="'+P.gold+'" stroke-width="2"/><path d="M60 36l-20 14M82 30l-18 20" stroke="'+P.wood+'" stroke-width="3.4" stroke-linecap="round"/><circle cx="40" cy="50" r="3" '+f(P.gold)+'/><circle cx="64" cy="50" r="3" '+f(P.gold)+'/>',
 ruagai:fz+'<path d="M14 80c0-26 14-44 36-44s36 18 36 44z" '+f('#4f7a3c')+'/><path d="M26 62l6-16 6 16M44 54l6-18 6 18M62 62l6-16 6 16" '+f(P.metal)+'/><path d="M24 80c8-8 12-14 12-22M50 80V44M76 80c-8-8-12-14-12-22" fill="none" stroke="#2f5a26" stroke-width="2"/><circle cx="88" cy="68" r="9" '+f('#7aa65c')+'/><circle cx="91" cy="66" r="1.6" fill="'+P.ink+'"/><path d="M14 84h72" '+S+'/>',
 giapgai:man({c:P.metalS,cs:'#5a6770',h:'helm',w:'sword',front:'<path d="M26 66l-6-6M30 74l-8-2M32 82l-8 2M60 66l6-6M64 74l8-2M62 82l8 2" stroke="'+P.metal+'" stroke-width="3" stroke-linecap="round"/>'}),
 linhcanhnguc:man({c:'#4a4a58',cs:'#25252e',h:'helm',w:'spear',front:'<circle cx="26" cy="74" r="5" fill="none" stroke="'+P.gold+'" stroke-width="2.4"/><path d="M30 74h8" stroke="'+P.gold+'" stroke-width="2.4"/>'}),
 hovethan:man({c:'#6a7a8a',cs:'#3a4652',h:'helm',hc:P.gold,w:'sword',front:'<circle cx="46" cy="64" r="40" fill="none" stroke="#bfe3ff" stroke-width="3" opacity=".7"/><circle cx="46" cy="64" r="30" fill="#bfe3ff" opacity=".12"/>'}),
 thienbinh:man({c:P.cloth,cs:P.clothS,h:'horn',hc:P.gold,w:'sword',back:'<path d="M32 60C12 44 4 28 8 14c10 6 22 14 26 28zM56 60C76 44 84 28 80 14 70 20 58 28 54 42z" fill="#fff8e8" '+S+'/>',front:star(24,34)}),
 khoidoc:fz+'<path d="M28 92c-6-26 4-44 22-44s28 18 22 44z" '+f(P.woodS)+'/><path d="M24 50h52l-4 8H28z" '+f('#3a2a1a')+'/><path d="M30 44c-8-10 2-18 8-14 2-10 18-10 20 0 8-6 18 4 10 14z" fill="#8fb04a" opacity=".85" '+S+'/><path d="M40 28c-8-8 0-14 6-12M60 28c8-8 0-14-6-12" fill="none" stroke="#8fb04a" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="72" r="8" '+f('#8fb04a')+'/>',
 suongmu:man({c:'#4a4a58',cs:'#25252e',h:'hood',hc:'#4a4a58',w:'staff',wc:'#aab0b8',back:'<path d="M0 70c10-8 22-8 32 0s22 8 34 0 22-8 34 0v14c-12 8-22 8-34 0s-22-8-34 0-22 8-32 0z" fill="#dfe6ee" opacity=".85"/>',front:'<path d="M0 86c12-6 24-6 36 0s24 6 36 0 20-4 28 0v12H0z" fill="#dfe6ee" opacity=".92"/>'}),
 thamtu:man({c:'#3a3a4a',cs:'#1a1a22',h:'hood',w:'scroll',mask:1,front:'<circle cx="76" cy="40" r="9" fill="#bfe3ff" opacity=".55" '+S+'/><path d="M82 46l10 12" stroke="'+P.ink+'" stroke-width="3.4" stroke-linecap="round"/>'}),
 matvu:man({c:'#171a28',cs:'#000',h:'hood',hc:'#171a28',w:'knife',mask:1,front:'<rect x="6" y="64" width="16" height="22" rx="2" '+f(P.cloth)+'/><path d="M9 70h10M9 75h10M9 80h6" stroke="'+P.woodS+'" stroke-width="1.4"/>'}),
 langtrung:man({c:P.cloth,cs:P.clothS,h:'scholar',w:'sack',chest:'<path d="M44 62v10M39 67h10" stroke="'+P.red+'" stroke-width="3.2" stroke-linecap="round"/>',front:'<path d="M70 70c0-8 4-12 8-14-1 6 1 10-2 16z" fill="'+P.leaf+'" '+S+'/>'}),
 quanytruong:man({c:P.cloth,cs:P.clothS,h:'crown',w:'staff',wc:P.leaf,chest:'<path d="M44 62v10M39 67h10" stroke="'+P.red+'" stroke-width="3.2" stroke-linecap="round"/>',front:'<path d="M18 60c0-6 8-8 8-2 0-6 8-4 8 2 0 6-8 10-8 12-2-2-8-6-8-12z" '+f(P.red)+'/>'}),
 daikiemsi:man({c:'#3d6e31',cs:'#27471f',h:'helm',w:'sword',front:'<path d="M70 80V10l8-8 8 8v70z" '+f(P.metal)+'/><rect x="64" y="76" width="28" height="6" rx="3" '+f(P.gold)+'/>'}),
 phosoai:man({c:'#a83a2a',cs:'#6d1f14',h:'horn',hc:P.metal,w:'banner',wc:P.red,chest:star(44,70)}),
 thuthanh:SH+'<path d="M10 94V52h14v-8h12v8h12v-8h12v8h14V52h6v42z" '+f(P.metalS)+'/>'+man({c:P.blue,cs:P.blueS,h:'helm',w:'spear',front:WP.shield(-8,P.blueS)}).replace(SH,''),
 tranthutuong:'<path d="M2 94V40h14v-8h10v8h10v-8h10v8h14v54z" '+f('#5a6770')+'/>'+man({c:P.metalS,cs:'#5a6770',h:'horn',hc:P.gold,w:'sword',front:WP.shield(-10,P.gold)}),
 hoquoccong:'<circle cx="50" cy="56" r="40" fill="'+P.gold+'" opacity=".22"/>'+man({c:P.gold,cs:P.goldS,h:'crown',w:'banner',wc:P.red,front:WP.shield(-10,P.blue)+star(24,34)}),
 thienbinhvuong:'<circle cx="50" cy="50" r="40" fill="#bfe3ff" opacity=".2"/>'+man({c:P.cloth,cs:P.clothS,h:'crown',w:'sword',back:'<path d="M32 60C8 44 0 24 4 8c12 6 26 14 30 32zM56 60C80 44 88 24 84 8 72 14 58 22 54 40z" fill="#fff8e8" '+S+'/>',front:'<path d="M70 80V10l8-8 8 8v70z" '+f(P.metal)+'/><circle cx="44" cy="64" r="14" fill="none" stroke="#bfe3ff" stroke-width="3" opacity=".8"/>'}),
 dongtam:fz+'<circle cx="50" cy="52" r="34" fill="none" stroke="'+P.gold+'" stroke-width="3"/><path d="M26 82L50 22l24 60M32 68h36" fill="none" stroke="'+P.metal+'" stroke-width="5"/><path d="M26 82L50 22l24 60" fill="none" '+SW(1.6)+'/><path d="M50 62c-10-8-12-18-4-20 4-2 4 2 4 2s0-4 4-2c8 2 6 12-4 20z" '+f(P.red)+'/>',
 khichtuong:fz+'<path d="M24 92L70 20" '+SW(7)+'/><path d="M24 92L70 20" stroke="'+P.metal+'" stroke-width="4.4" stroke-linecap="round"/><path d="M70 20l10-4-2 12z" '+f(P.fire)+'/><path d="M52 6c8 8 8 18 2 26-8-6-12-16-2-26z" '+f(P.fire)+'/><path d="M22 40c6 6 6 14 0 20-6-6-6-14 0-20z" '+f(P.fire)+'/><path d="M84 56c-6 6-14 6-20 0 6-6 14-6 20 0z" '+f(P.gold)+'/>',
 thantoc:fz+'<path d="M26 50c0-12 8-18 20-18h16c4 0 6 4 4 8l-2 12c0 6 6 8 10 10l8 4v8H26z" '+f(P.leafS)+'/><path d="M26 62h58v12H26z" '+f(P.woodS)+'/><path d="M62 28l14-18 4 14zM70 34l18-10 0 14z" fill="#fff8e8" '+S+'/><path d="M4 50h20M0 62h16M6 74h18" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>',
 troibuoc:fz+'<path d="M30 30c-4 20 4 46 16 58M72 28c6 20 0 48-14 60" fill="none" stroke="'+P.metalS+'" stroke-width="7"/><path d="M30 30c-4 20 4 46 16 58M72 28c6 20 0 48-14 60" fill="none" stroke="'+P.metal+'" stroke-width="3.4" stroke-dasharray="7 5"/><circle cx="50" cy="42" r="12" '+f(P.skin)+'/><path d="M30 80c0-14 8-22 20-22s20 8 20 22z" '+f(P.red)+'/><path d="M24 56L76 70M24 70l52-14" stroke="'+P.metalS+'" stroke-width="5"/><path d="M24 56L76 70M24 70l52-14" stroke="'+P.metal+'" stroke-width="2.4" stroke-dasharray="6 4"/>',
 muaten:fz+'<path d="M6 16c10-10 26-12 38-4 6-8 22-8 30 2 10-2 20 6 18 16H6z" '+f('#5a5a74')+'/>'+[[22,40,38],[40,32,58],[58,38,70],[76,34,64],[30,56,78],[66,52,86]].map(a=>'<path d="M'+a[0]+' '+a[1]+'L'+(a[0]-8)+' '+a[2]+'" '+SW(2.4)+'/><path d="M'+a[0]+' '+a[1]+'L'+(a[0]-8)+' '+a[2]+'" stroke="'+P.wood+'" stroke-width="1.2"/><path d="M'+(a[0]-8)+' '+a[2]+'l-4-6 8 2z" '+f(P.metal)+'/>').join(''),
 phagiap:fz+'<path d="M50 14l32 12v26c0 20-14 32-32 38-18-6-32-18-32-38V26z" '+f(P.metalS)+'/><path d="M50 14v76" stroke="'+P.metal+'" stroke-width="3"/><path d="M60 22L42 46l12 6-14 22M40 40l-10-6M56 58l12-4" fill="none" stroke="'+P.ink+'" stroke-width="3.2" stroke-linecap="round"/><path d="M8 80L72 46" '+SW(5)+'/><path d="M8 80L72 46" stroke="'+P.wood+'" stroke-width="2.6" stroke-linecap="round"/><path d="M72 46l-12-1 6 9z" '+f(P.metal)+'/>'
};
Object.assign(A.FG,FG);})();
/* Hình mười Mưu dùng ngay khắc Lính khủng. */
(function(){const A=window.VDTART,P=A.P,S=A.S,B=A.B,f=B.f,SW=B.SW;
const fz='<ellipse cx="50" cy="90" rx="30" ry="4" fill="#000" opacity=".3"/>';
const bolt=(x,y,s,c)=>'<path d="M'+x+' '+y+'l'+(-10*s)+' '+(22*s)+'h'+(8*s)+'l'+(-8*s)+' '+(24*s)+'l'+(22*s)+' '+(-30*s)+'h'+(-9*s)+'l'+(9*s)+' '+(-16*s)+'z" '+f(c||P.gold)+'/>';
Object.assign(A.FG,{
 catgan:fz+'<path d="M36 12h20l-2 40c0 10 4 14 10 20l8 14H30l6-14c4-8 6-12 6-20z" '+f(P.woodS)+'/><path d="M36 52h24" stroke="'+P.ink+'" stroke-width="2"/><path d="M14 40L86 66" '+SW(7)+'/><path d="M14 40L86 66" stroke="'+P.metal+'" stroke-width="4" stroke-linecap="round"/><path d="M48 50l8 22" stroke="'+P.red+'" stroke-width="3.4" stroke-linecap="round"/><circle cx="52" cy="82" r="2.4" fill="'+P.red+'"/>',
 phevo:fz+'<path d="M12 70L46 38l4 6-30 30z" '+f(P.metal)+'/><path d="M54 30L88 8l-8 22-28 12z" '+f(P.metal)+'/><path d="M40 44l14-10" stroke="'+P.ink+'" stroke-width="2.4"/><path d="M30 88l10-18 6 6 6-6 10 18" fill="none" '+SW(2)+'/><rect x="16" y="74" width="26" height="8" rx="3" '+f(P.gold)+'/><path d="M16 78l-8 4M44 30l-6-10M60 22l-2-10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
 xuyengiaptien:fz+'<path d="M50 14l30 10v24c0 18-12 30-30 38-18-8-30-20-30-38V24z" '+f(P.metalS)+'/><path d="M6 74L94 34" '+SW(5)+'/><path d="M6 74L94 34" stroke="'+P.wood+'" stroke-width="2.6" stroke-linecap="round"/><path d="M94 34l-14-2 6 12z" '+f(P.metal)+'/><path d="M6 74l-4-9 10 3zM12 71l-4-9 10 3z" '+f(P.red)+'/><circle cx="54" cy="54" r="6" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>',
 cunho:fz+'<path d="M6 40c24-26 62-26 90-4" fill="none" '+SW(8)+'/><path d="M6 40c24-26 62-26 90-4" fill="none" stroke="'+P.wood+'" stroke-width="5" stroke-linecap="round"/><path d="M8 38L90 36" stroke="'+P.white+'" stroke-width="1.4"/><path d="M12 62h60" '+SW(8)+'/><path d="M12 62h60" stroke="'+P.woodS+'" stroke-width="5" stroke-linecap="round"/><path d="M12 36h78" '+SW(6)+'/><path d="M12 36h78" stroke="'+P.metalS+'" stroke-width="3.4"/><path d="M90 36l-14-8v16z" '+f(P.metal)+'/><rect x="30" y="62" width="14" height="26" rx="3" '+f(P.woodS)+'/>',
 loidinh:'<defs><radialGradient id="lg" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff8c0"/><stop offset="1" stop-color="#fff8c0" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#lg)"/><path d="M8 18c10-10 26-12 38-4 6-8 22-8 30 2 10-2 20 6 18 16H8z" '+f('#5a5a74')+'/>'+bolt(56,34,1.6,P.gold)+'<path d="M30 92h40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
 diemhuyet:fz+'<path d="M30 92c-6-30 2-52 20-52s26 22 20 52z" '+f(P.dark)+'/><circle cx="50" cy="30" r="12" '+f(P.skin)+'/><circle cx="50" cy="62" r="5" fill="'+P.red+'" opacity=".85"/><path d="M92 20L56 58" '+SW(5)+'/><path d="M92 20L56 58" stroke="'+P.metal+'" stroke-width="2.8" stroke-linecap="round"/><path d="M56 58l-2 4 4-2z" '+f(P.red)+'/><circle cx="50" cy="62" r="11" fill="none" stroke="'+P.gold+'" stroke-width="1.6" stroke-dasharray="3 3"/>',
 daipha:fz+'<path d="M14 90c-4-24 4-48 24-56 20-8 40 2 46 22 4 14 0 28-4 34z" '+f('#8a8f96')+'/><path d="M30 40l12 14-8 12 14 14M62 38l-8 18 14 12" fill="none" stroke="'+P.ink+'" stroke-width="2.4"/><path d="M54 6L88 34" '+SW(7)+'/><path d="M54 6L88 34" stroke="'+P.wood+'" stroke-width="4" stroke-linecap="round"/><path d="M34 6l26 8 4 12-26-8z" '+f(P.metalS)+'/><path d="M46 52l-8 8M58 56l8 6M52 64v10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>',
 habe:fz+'<path d="M22 46l8-24 10 14 10-18 10 18 10-14 8 24z" '+f(P.gold)+'/><rect x="22" y="46" width="56" height="10" rx="3" '+f(P.goldS)+'/><path d="M50 22l-6 20 8 6-6 14" fill="none" stroke="'+P.ink+'" stroke-width="2.6"/><path d="M50 62v22M38 74l12 14 12-14" fill="none" stroke="'+P.red+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
 vayham:fz+'<circle cx="50" cy="52" r="34" fill="none" '+SW(3)+'/><path d="M26 28l48 48M74 28L26 76M50 18v68M16 52h68" stroke="'+P.metalS+'" stroke-width="3"/><circle cx="50" cy="52" r="34" fill="none" stroke="'+P.metal+'" stroke-width="1.6" stroke-dasharray="5 4"/><circle cx="50" cy="52" r="9" '+f(P.red)+'/>'+[[10,52],[90,52],[50,12],[50,92]].map(a=>'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="4" '+f(P.metal)+'/>').join(''),
 baolua:'<path d="M4 14c10-10 26-12 38-4 6-8 22-8 30 2 10-2 20 6 18 16H4z" '+f('#5a3a3a')+'/>'+[[22,40],[44,34],[66,44],[34,62],[58,70],[78,28]].map(a=>'<path d="M'+a[0]+' '+a[1]+'c6-6 6-14 4-18 10 4 18 14 12 24a10 10 0 11-16-6z" '+f(P.fireS)+'/><path d="M'+(a[0]+3)+' '+(a[1]+4)+'c2-4 4-6 3-10 6 4 7 10 3 14z" fill="'+P.fire+'"/>').join('')+'<path d="M0 94c20-6 40-6 100 0" stroke="'+P.fireS+'" stroke-width="6"/>'
});})();
/* Hình đợt 3: Lính Tăng tiến, Sinh sôi, Tập kết/Đoàn kết và 12 Mưu dùng ngay. */
(function(){const A=window.VDTART,P=A.P,S=A.S,B=A.B,f=B.f,SW=B.SW,man=B.man,wall=B.wall,star=B.star;
const fz='<ellipse cx="50" cy="90" rx="30" ry="4" fill="#000" opacity=".3"/>';
const sc=(k,s,dx,dy)=>'<g transform="translate('+dx+' '+dy+') scale('+s+')">'+A.FG[k]+'</g>';
const up='<path d="M80 40V18M72 26l8-8 8 8" fill="none" stroke="'+P.gold+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
const leafs='<path d="M80 46V24" stroke="'+P.leafS+'" stroke-width="3" fill="none"/><path d="M80 32c-8 0-12-5-12-11 8 0 12 5 12 11zM80 32c8 0 12-5 12-11-8 0-12 5-12 11z" '+f(P.leaf)+'/>';
const crowd=n=>{let s='';for(let i=0;i<n;i++){const x=16+i*(68/(n-1||1));s+='<circle cx="'+x+'" cy="'+(36+(i%2)*8)+'" r="6" '+f(P.skin)+'/><path d="M'+(x-9)+' '+(66+(i%2)*8)+'c0-12 4-18 9-18s9 6 9 18z" '+f(i%2?P.blue:P.red)+'/>';}return s;};
Object.assign(A.FG,{
linhtapsu:man({c:P.cloth,cs:P.clothS,h:'bare',w:'spear',front:up}),
hocon:sc('hovan',.78,10,18)+up,
vosiluyen:man({c:P.cloth,cs:P.clothS,h:'bare',w:'axe',front:up}),
xathuluyen:man({c:'#3f6a3a',cs:'#27421f',h:'hood',hc:'#3f6a3a',w:'bow',front:up}),
votuongthanhdanh:man({c:P.red,cs:P.redS,h:'helm',w:'sword',front:star(70,34)+up}),
cocngam:wall(P.wood,P.woodS,'<path d="M10 44l6-18 6 18M30 44l6-22 6 22M54 44l6-22 6 22M74 44l6-18 6 18" '+f(P.woodS)+'/>')+leafs,
thunon:sc('gaunau',.78,10,18)+leafs,
trauruong:sc('gaunau',1,0,0)+'<path d="M52 12l8 14M84 12l-8 14" '+SW(4)+'/>'+leafs,
cothuthan:B.SH+'<path d="M44 94V54c-14-2-26-12-26-28 0-14 12-22 32-22s32 8 32 22c0 16-12 26-26 28v40z" '+f('#4f7a3c')+'/><path d="M44 94V54h12v40z" '+f('#7a5a32')+'/><circle cx="38" cy="26" r="4" '+f('#7aa65c')+'/><circle cx="60" cy="20" r="4" '+f('#7aa65c')+'/>'+leafs,
casausong:fz+'<path d="M6 66c8-14 24-18 42-14l30-8c8-2 14 2 16 8l-14 2 10 8c-4 8-14 8-22 4H34c-10 4-22 2-28-6z" '+f('#4f7a3c')+'/><path d="M16 56l4-8 4 8M30 52l4-8 4 8M44 52l4-8 4 8" '+f('#2f5a26')+'/><circle cx="82" cy="50" r="2.4" fill="'+P.ink+'"/><path d="M74 62l6 0M82 62l4 0" stroke="#fff" stroke-width="2"/><path d="M2 76c6-3 10-3 16 0s10 3 16 0" fill="none" stroke="'+P.blue+'" stroke-width="2.4"/>'+leafs,
doitruong:man({c:P.blue,cs:P.blueS,h:'helm',w:'banner',wc:P.red,front:crowd(3).replace(/cy="/g,'cy="')}),
bayloi:sc('soichien',.9,4,6)+'<path d="M8 84c-4-6-2-14 4-16M92 84c4-6 2-14-4-16" fill="none" '+SW(3)+'/>'+star(80,24),
lienquan:man({c:P.gold,cs:'#9a7620',h:'crown',w:'banner',wc:P.blue,front:star(70,34)}),
quantruong:man({c:P.redS,cs:'#5a1a1a',h:'helm',w:'sword',front:crowd(3)}),
dainguyensoai:man({c:'#7a1f2a',cs:'#4a1018',h:'crown',hc:P.gold,w:'banner',wc:P.gold,front:star(72,34)+star(24,40)})
});
// Mưu dùng ngay
const cardBack=(x,y,r,c)=>'<g transform="rotate('+r+' '+(x+10)+' '+(y+14)+')"><rect x="'+x+'" y="'+y+'" width="20" height="28" rx="3" '+f(c||P.cloth)+'/><path d="M'+(x+5)+' '+(y+8)+'h10M'+(x+5)+' '+(y+14)+'h10" stroke="'+P.woodS+'" stroke-width="1.6"/></g>';
Object.assign(A.FG,{
doibai:cardBack(18,34,-12,P.cloth)+cardBack(60,34,12,P.blue)+'<path d="M40 30q10-14 20 0M60 76q-10 14-20 0" fill="none" stroke="'+P.gold+'" stroke-width="4" stroke-linecap="round"/><path d="M58 26l4 4-6 2M42 80l-4-4 6-2" fill="none" stroke="'+P.gold+'" stroke-width="3" stroke-linecap="round"/>',
tiepluong:'<path d="M18 90c-8-16 2-30 12-34l-5-10h20l-5 10c10 4 20 18 12 34z" '+f(P.clothS)+'/><path d="M24 44h20" stroke="'+P.red+'" stroke-width="3"/>'+cardBack(58,30,8,P.cloth)+cardBack(72,38,18,P.blue),
haucan:'<rect x="14" y="52" width="60" height="22" rx="4" '+f(P.wood)+'/><circle cx="28" cy="80" r="9" '+f(P.woodS)+'/><circle cx="62" cy="80" r="9" '+f(P.woodS)+'/><path d="M74 58h16" '+SW(4)+'/>'+cardBack(22,22,-10,P.cloth)+cardBack(42,18,0,P.blue)+cardBack(62,22,10,P.cloth),
dieubinh:man({x:28,c:P.blue,cs:P.blueS,h:'helm',w:'banner',wc:P.red})+'<path d="M52 30q18-20 40 0" fill="none" stroke="'+P.gold+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 6"/><path d="M88 22l6 8-10 2" fill="none" stroke="'+P.gold+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
hoathieu:'<path d="M6 92V58l16-14 16 14v34zM46 92V64l14-12 14 12v28z" '+f(P.cloth)+'/><path d="M10 66c-6-14 6-22 4-34 10 8 12 18 8 26 6-4 8-10 8-16 10 14 6 28-2 40H10z" '+f(P.fire)+'/><path d="M52 70c-4-10 4-16 2-26 8 6 10 14 6 20 4-2 6-6 6-10 8 10 4 22-2 30H52z" '+f(P.gold)+'/><path d="M74 92c-4-12 4-18 2-28 8 6 12 16 8 28z" '+f(P.fire)+'/>',
thientru:'<path d="M2 92h96V70L84 56 70 70 56 54 42 68 28 52 14 68 2 56z" '+f('#5a5a70')+'/><path d="M58 4l-14 34h12l-16 40 30-46H58l10-28z" '+f(P.gold)+'/><path d="M16 6l-8 20h8l-8 18 16-22h-8l6-16zM86 6l-8 20h8l-8 18 16-22h-8l6-16z" '+f(P.fire)+'/>',
cungco:B.SH+'<path d="M50 12l32 12v26c0 20-16 32-32 38-16-6-32-18-32-38V24z" '+f(P.blue)+'/><path d="M50 30v40M30 50h40" stroke="'+P.white+'" stroke-width="8" stroke-linecap="round"/>'+'<path d="M50 30v40M30 50h40" stroke="'+P.red+'" stroke-width="4" stroke-linecap="round"/>',
maidao:'<path d="M24 80L72 20l8 6-48 60z" '+f(P.metal)+'/><path d="M28 86l-6 6M20 78l-6 6" '+SW(4)+'/><rect x="50" y="74" width="40" height="14" rx="3" '+f(P.metalS)+'/><path d="M64 70l-4-14M72 68l2-16M78 72l10-10" stroke="'+P.gold+'" stroke-width="3" stroke-linecap="round"/>',
binhhung:'<circle cx="50" cy="48" r="34" '+f(P.gold)+'/><path d="M50 14l8 20 22 2-17 14 6 22-19-12-19 12 6-22L20 36l22-2z" '+f(P.red)+'/><path d="M50 62v22M38 74h24" stroke="'+P.white+'" stroke-width="6" stroke-linecap="round"/>',
captoc:crowd(3).replace(/cy="36"/g,'cy="46"')+'<path d="M10 90h80" '+SW(3)+'/><path d="M50 22v-12M42 16l8-8 8 8" fill="none" stroke="'+P.gold+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
daylui:man({x:30,c:P.red,cs:P.redS,h:'helm',w:'shield'})+'<path d="M56 56h30M76 46l10 10-10 10" fill="none" stroke="'+P.gold+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
tongdongvien:'<path d="M20 94V10" '+SW(3.6)+'/><path d="M20 94V10" stroke="'+P.wood+'" stroke-width="2.2"/><path d="M20 12h56l-12 14 12 14H20z" '+f(P.red)+'/>'+star(48,26)+'<ellipse cx="62" cy="78" rx="22" ry="12" '+f(P.wood)+'/><ellipse cx="62" cy="70" rx="22" ry="10" '+f(P.cloth)+'/><path d="M82 52l8-8M90 60l8-4" '+SW(3)+'/>'
});
})();
