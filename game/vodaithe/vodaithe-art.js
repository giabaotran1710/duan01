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
// Dò la: một cái tai lớn bên vách tre, sóng âm đi xuyên vách
dola:
 `<rect x="4" y="10" width="10" height="84" rx="3" ${f(P.wood)}/><rect x="15" y="10" width="10" height="84" rx="3" ${f(P.woodS)}/>`+
 `<path d="M4 34h21M4 64h21" stroke="${P.ink}" stroke-width="1.4"/>`+
 `<path d="M34 34Q26 50 34 66M42 28Q30 50 42 72" fill="none" stroke="${P.white}" stroke-width="3" opacity=".9"/>`+
 `<path d="M60 18C80 12 94 28 90 48 88 62 78 64 76 76 74 90 60 94 52 84 47 78 50 70 56 68 62 66 64 62 62 56" ${f(P.skin)}/>`+
 `<path d="M60 18C52 22 48 30 50 40" fill="none" stroke="${P.ink}" stroke-width="1.6"/>`+
 `<path d="M60 32C72 28 80 38 76 48 74 54 66 54 66 60" fill="none" stroke="${P.skinS}" stroke-width="4" stroke-linecap="round"/>`+
 `<path d="M60 32C72 28 80 38 76 48" fill="none" stroke="${P.ink}" stroke-width="1.4"/>`+
 `<path d="M62 44c4 0 6 4 4 8" fill="none" stroke="${P.ink}" stroke-width="1.6"/>`,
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
// Thám báo: khuôn mặt ló sau bụi lau sậy, mắt áp ống nhòm đồng
thambao:
 `<circle cx="34" cy="46" r="14" fill="${P.skin}" ${S}/>`+
 `<path d="M20 42c4-10 22-12 28-2" fill="${P.dark}" ${S}/><path d="M20 42l-8 4 8 1" fill="${P.dark}" ${S}/>`+
 `<path d="M28 54c3 2 7 2 9 0" fill="none" stroke="${P.skinS}" stroke-width="1.8"/>`+
 `<path d="M40 40l46-12 3 12-47 10z" fill="${P.gold}" ${S}/><path d="M56 36l1 11M70 32l2 11" stroke="${P.goldS}" stroke-width="2"/>`+
 `<path d="M84 26l8-2 3 16-8 2z" fill="${P.goldS}" ${S}/><ellipse cx="93" cy="32" rx="1.6" ry="6" fill="${P.foam}" transform="rotate(-14 93 32)"/>`+
 `<circle cx="41" cy="46" r="5" fill="${P.goldS}" ${S}/>`+
 [8,18,28,40,52,64,76,88].map((x,i)=>`<path d="M${x} 100c${i%2?2:-2}-14 ${i%2?-3:4}-26 ${i%2?6:-4}-${38+(i%3)*8}c${i%2?-1:2} 12 ${i%2?1:-1} 26 ${i%2?3:-1} 38z" fill="${i%2?P.leaf:P.leafS}" ${S}/>`).join('')+
 L('M48 100V52',P.leafS,1.8)+`<ellipse cx="48" cy="48" rx="2.8" ry="7" fill="${P.woodS}" ${S}/>`+L('M84 100V48',P.leafS,1.8)+`<ellipse cx="84" cy="44" rx="2.8" ry="7" fill="${P.woodS}" ${S}/>`,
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
