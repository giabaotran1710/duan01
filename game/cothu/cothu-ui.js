/* Cờ Thú: vẽ bàn cờ, quân, bảng chọn bàn, luật và màn kết thúc. Luật chơi ở cothu.js. */
(() => {
'use strict';
const NET = {
  nha: '<path d="M3.5 11.5 12 4l8.5 7.5M6 9.8V20h4.5v-5.5h3V20H18V9.8"/>', sach: '<path d="M12 6.5C10 5 7 4.5 3.5 4.8v13.7C7 18.2 10 18.7 12 20.2c2-1.5 5-2 8.5-1.7V4.8C17 4.5 14 5 12 6.5Zm0 0v13.7"/>', moi: '<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.8 3.5v4.3h-4.3"/>',
  dong: '<path d="M6 6l12 12M18 6 6 18"/>', mat: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>', up: '<path d="M4 4l16 16M9.8 5.8A9 9 0 0 1 12 5.5c6 0 9.5 6.500 9.5 6.500a16 16 0 0 1-2.7 3.4M6.3 7.4A15 15 0 0 0 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.3-1.1M10 10.1a2.8 2.8 0 0 0 3.9 3.9"/>', len: '<path d="m6 14.5 6-6 6 6"/>', toi: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
  song: '<path d="M2.5 9c2.4-2.6 4.7-2.6 7.1 0s4.8 2.6 7.2 0c1.5-1.7 3-2.3 4.7-1.7M2.5 16c2.4-2.6 4.7-2.6 7.1 0s4.8 2.6 7.2 0c1.5-1.7 3-2.3 4.7-1.7"/>', yeu: '<path d="M12 4.5v14M6 13l6 6 6-6"/>', ngu: '<path d="M4.5 8.5h7l-7 9h7M14.5 4.5h5l-5 6.5h5"/>',
  sao: '<path d="m12 3.5 2.3 5.4 5.7.5-4.3 3.8 1.3 5.7L12 15.9 7 18.9l1.3-5.7L4 9.4l5.7-.5Z"/>', doi: '<path d="M4 9h13.5M14 5.5 17.5 9 14 12.5M20 15.5H6.5M10 12l-3.5 3.5L10 19"/>', la: '<path d="M5 19C4 10 9 4.5 20 4c0 11-5 16-13 14.5M5 19c2.5-5 5.5-8 9.5-10"/>', kiem: '<path d="M4 4l11.5 11.5M20 4 8.5 15.5M13 18l5-5M11 18l-5-5M17 17l3 3M7 17l-3 3"/>', cay: '<path d="M12 21v-5M12 3 6.5 10H9l-4.5 6h15L15 10h2.5Z"/>',
};
const net = (k, x = '') => `<svg class="net" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${NET[k]}</svg>`;
const CHAN = '<svg class="chan" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11.5c3 0 5.8 3 5.8 5.8 0 2-1.5 2.9-3.1 2.6-1-.2-1.8-.5-2.7-.5s-1.7.3-2.7.5c-1.6.3-3.1-.6-3.1-2.6 0-2.8 2.8-5.8 5.8-5.8Z"/><ellipse cx="4.7" cy="10.9" rx="2" ry="2.7" transform="rotate(-22 4.7 10.9)"/><ellipse cx="9" cy="6.3" rx="2.1" ry="3"/><ellipse cx="15" cy="6.3" rx="2.1" ry="3"/><ellipse cx="19.3" cy="10.9" rx="2" ry="2.7" transform="rotate(22 19.3 10.9)"/></svg>';
const TEN_BAN = { thuong: 'Cờ thường', trieu: 'Thủy triều', rung: 'Rừng sâu', tu: 'Tử chiến' };
function taoBan(luoi, veQuan) {
  const cot = x => 6 - x, hang = y => 8 - y, o = {}, quan = new Map(); let g;
  luoi.innerHTML = '<div class="trieu" hidden></div><div class="dau"></div><div class="cac-quan"></div><div class="no"></div><div class="cac-o"></div>';
  const [trieu, dau, cacQuan, no, cacO] = luoi.children;
  const dat = (e, x, y) => { e.style.setProperty('--c', cot(x)); e.style.setProperty('--r', hang(y)); return e; };
  for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) { const x = 6 - c, y = 8 - r, b = document.createElement('button'); b.type = 'button'; b.dataset.k = x + ',' + y; b.onclick = () => g.cham(x, y); o[x + ',' + y] = b; cacO.append(b); }
  cacO.addEventListener('keydown', e => { const d = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; const t = cacO.children[[...cacO.children].indexOf(document.activeElement) + d]; if (t) { t.focus(); e.preventDefault(); } });
  const hieu = (x, y, cls, html, ms = 900) => { const e = dat(document.createElement('div'), x, y); e.className = 'hieu ' + cls; e.innerHTML = html || ''; no.append(e); setTimeout(() => e.remove(), ms); };
  const TEN_DAT = { land: '', water: 'sông', tide: 'nước dâng', denBlue: 'hang Xanh', denRed: 'hang Đỏ', trapBlue: 'bẫy của Xanh', trapRed: 'bẫy của Đỏ' };
  return function ve(api, ev) {
    g = api; const s = g.state; if (ev && ev.kieu === 'moi') { quan.forEach(e => e.remove()); quan.clear(); no.innerHTML = ''; }
    const con = new Set(s.pieces.map(p => p.id));
    for (const [id, e] of quan) if (!con.has(id)) { quan.delete(id); const chim = ev && ev.kieu === 'trieulen'; e.classList.add(chim ? 'chim' : 'chet'); setTimeout(() => e.remove(), chim ? 1300 : 420); }
    for (const p of s.pieces) {
      const up = g.an(p); let e = quan.get(p.id);
      if (!e) { e = document.createElement('div'); e.innerHTML = '<div class="than"></div><div class="hieu-luc"></div>'; quan.set(p.id, e); cacQuan.append(e); }
      if (e.dataset.up !== String(up)) { const lat = e.dataset.up === 'true'; e.dataset.up = up; e.firstChild.innerHTML = veQuan(p, up); if (lat) { e.classList.add('lat'); setTimeout(() => e.classList.remove('lat'), 500); } }
      dat(e, p.x, p.y); const chon = s.selectedId === p.id; e.className = `quan ${p.side === 'blue' ? 'xanh' : 'do'}${chon ? ' chon' : ''}${p.stunned > 0 ? ' choang' : ''}${p.asleep > 0 ? ' ngu' : ''}${e.classList.contains('lat') ? ' lat' : ''}`;
      e.style.zIndex = chon ? 30 : hang(p.y) + 1; if (ev && ev.quan === p) e.style.zIndex = 40;
      e.lastChild.innerHTML = (!up && g.yeu(p) ? `<i class="yeu">${net('yeu')}</i>` : '') + (p.stunned > 0 ? `<i class="cg">${net('sao')}</i>` : p.asleep > 0 ? `<i class="ng">${net('ngu')}</i>` : '');
    }
    let h = ''; const S = (x, y) => `style="--c:${cot(x)};--r:${hang(y)}"`;
    for (const ben of ['blue', 'red']) { const l = g.last[ben]; if (l && !s.pieces.some(p => p.x === l.x && p.y === l.y)) h += `<div class="vet ${ben === 'blue' ? 'xanh' : 'do'}" ${S(l.x, l.y)}>${CHAN}</div>`; }
    const c = s.pieces.find(p => p.id === s.selectedId); if (c) h += `<div class="o-chon" ${S(c.x, c.y)}></div>`;
    for (const m of s.legal) h += `<div class="nuoc ${m.swap ? 'doi' : m.capture ? 'an' : 'di'}" ${S(m.x, m.y)}>${m.swap ? net('doi') : ''}</div>`;
    if (g.ban === 'trieu' && !s.tideActive && !s.tideAnimating && s.tideCountdown === 1 && !s.winner) for (const x of [0, 3, 6]) h += `<div class="sap-ngap" ${S(x, 4)}>${net('song')}</div>`;
    dau.innerHTML = h;
    if (ev && ev.kieu === 'trieulen') { trieu.hidden = false; trieu.className = 'trieu len'; } else if (ev && ev.kieu === 'trieuxuong') trieu.className = 'trieu xuong'; else if (!s.tideActive && !s.tideAnimating) trieu.hidden = true;
    for (const k in o) { const [x, y] = k.split(',').map(Number), p = s.pieces.find(q => q.x === x && q.y === y), d = TEN_DAT[g.diaHinh(x, y)], m = s.legal.find(q => q.x === x && q.y === y); o[k].setAttribute('aria-label', [p ? (g.an(p) ? 'Quân úp' : g.ten(p.type)) + (p.side === 'blue' ? ' Xanh' : ' Đỏ') : 'Ô trống', d, m ? (m.swap ? 'đổi chỗ được' : m.capture ? 'ăn được' : 'đi được') : ''].filter(Boolean).join(', ')); }
    if (!ev) return;
    if (ev.kieu === 'an') setTimeout(() => hieu(ev.x, ev.y, 'an', '<b></b>' + '<s></s>'.repeat(10)), 160);
    if (ev.kieu === 'dongquy') hieu(ev.x, ev.y, 'an quy', '<b></b>' + '<s></s>'.repeat(10) + '<em>Đồng quy</em>', 1200);
    if (ev.kieu === 'choang') hieu(ev.x, ev.y, 'cho', '<b></b><em>Choáng</em>', 1200);
    if (ev.kieu === 'doi') { hieu(ev.x, ev.y, 'xoay', '<b></b>'); hieu(ev.tu.x, ev.tu.y, 'xoay', '<b></b>'); }
    if (ev.kieu === 'sai') { const p = s.pieces.find(q => q.x === ev.x && q.y === ev.y), e = p && quan.get(p.id); if (e) { e.classList.add('lac'); setTimeout(() => e.classList.remove('lac'), 350); } }
  };
}
/* hộp thoại: mở, đóng bằng nút, bấm nền hoặc Esc, trả lại chỗ đang đứng */
const hop = { cu: null, mo(id) { hop.dong(); hop.cu = document.activeElement; const e = document.getElementById(id); e.hidden = false; requestAnimationFrame(() => e.classList.add('hien')); const b = e.querySelector('[data-dong],button'); if (b) b.focus({ preventScroll: true }); }, dong() { document.querySelectorAll('.hop:not([hidden])').forEach(e => { e.classList.remove('hien'); e.hidden = true; }); if (hop.cu) { hop.cu.focus({ preventScroll: true }); hop.cu = null; } } };
addEventListener('keydown', e => { if (e.key === 'Escape') hop.dong(); });
addEventListener('click', e => { const t = e.target.closest('[data-mo]'); if (t) hop.mo(t.dataset.mo); else if (e.target.closest('[data-dong]') || e.target.classList.contains('hop')) hop.dong(); });
const LUAT = [
  ['Bàn cờ', 'Bàn 7×9 ô. Mỗi phe có 8 quân. Một số chế độ có thể thay đổi quân cờ.', ['lion', 'elephant']],
  ['Cách di chuyển', 'Mỗi lượt đi 1 ô theo 4 hướng. Hổ và Sư tử có thể nhảy qua sông. Chuột, cú được vào sông. Riêng cú có thể đi tối đa 2 ô. Cá sấu chỉ đi được theo đường chéo 1 ô nhưng có thể vào sông. Rắn khi di chuyển đến ô có thú khác (kể cả đồng minh) sẽ hoán đổi vị trí thay vì ăn quân.', ['tiger', 'crocodile', 'snake']],
  ['Ăn quân', 'Quân mạnh hơn ăn quân yếu hơn. Nếu hai quân cùng cấp chạm nhau trong chế độ Tử chiến, chúng triệt tiêu lẫn nhau.', ['leopard', 'wolf']],
  ['Cú', 'Chỉ xuất hiện trong chế độ Tử chiến và Rừng sâu. Cú có thể đi tối đa 2 ô thẳng. Sau khi hành động, cú sẽ ngủ 1 lượt. Nếu cú tấn công quân mạnh hơn, quân bị đánh sẽ choáng. Nếu cú chỉ di chuyển một ô, cú không ngủ.', ['owl']],
  ['Chế độ cờ úp', 'Quân chưa lộ sẽ bị che. Chạm vào quân úp để lật ra, nhưng bạn sẽ mất lượt.', ['up']],
  ['Trạng thái đặc biệt', 'Quân bị choáng hoặc ngủ không thể thao tác cho đến khi hết hiệu lực. Quân đứng trong bẫy đối thủ có thể bị bất cứ loài nào tiêu diệt.', ['bear', 'eagle']],
  ['Thủy triều', 'Chỉ xuất hiện khi chơi chế độ Thủy triều. Khi thủy triều dâng, hàng nước giữa bàn cờ trở thành vùng nguy hiểm. Chỉ có chuột mới có thể sống sót.', ['rat']],
];

const $ = i => document.getElementById(i);
document.querySelectorAll('[data-net]').forEach(e => { e.innerHTML = net(e.dataset.net); }); $('nha').innerHTML = net('nha');
/* quân: Xanh đế tròn, Đỏ đế lục giác; đầu thú trồi khỏi vành */
const LG = r => { const p = Array.from({ length: 6 }, (_, i) => [60 + r * Math.cos(i * Math.PI / 3), 66 + r * .97 * Math.sin(i * Math.PI / 3)]); let d = ''; p.forEach((q, i) => { const a = p[(i + 5) % 6], b = p[(i + 1) % 6], t = .2; d += `${i ? 'L' : 'M'}${(q[0] + (a[0] - q[0]) * t).toFixed(1)} ${(q[1] + (a[1] - q[1]) * t).toFixed(1)}Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${(q[0] + (b[0] - q[0]) * t).toFixed(1)} ${(q[1] + (b[1] - q[1]) * t).toFixed(1)}`; }); return d + 'Z'; };
const de = x => { const h = (r, c, dy = 0) => x ? `<circle cx="60" cy="${66 + dy}" r="${r}" fill="${c}"/>` : `<path d="${LG(r + 3)}" fill="${c}" transform="translate(0 ${dy})"/>`; const [a, b, c, d] = x ? ['#123a86', '#2467d6', '#8fc0ff', '#3f8bff'] : ['#7d1414', '#c92c25', '#ffb1a3', '#f4574a']; return `<ellipse cx="64" cy="114" rx="50" ry="13" fill="#0b2a16" opacity=".34"/>${h(52, a, 9)}${h(52, b)}${h(47, c)}${h(42, d)}`; };
const LA_UP = '<path d="M60 30C38 48 36 78 60 100C84 78 82 48 60 30Z" fill="#6cc04a"/><path d="M60 30C82 48 84 78 60 100Z" fill="#3f9440"/><path d="M60 42V108M60 62 47 53M60 62l13-9M60 78 46 68M60 78l14-10" stroke="#1f5c2c" stroke-width="4" stroke-linecap="round" fill="none"/>';
const token = (k, x, up) => `<svg class="thu" viewBox="0 0 120 128" aria-hidden="true">${de(x)}${up ? LA_UP : `<svg x="15" y="7" width="90" height="90" viewBox="-4 -3 108 108">${THU_MAU.inner(k)}</svg>`}</svg>`;
const thu = k => THU_MAU.svg(k, 'class="thu" aria-hidden="true"');
const veBan = taoBan($('luoi'), (p, up) => token(p.type, p.side === 'blue', up)); let g;
const TA = { thuong: 'Bàn cổ điển, 8 loài', trieu: 'Hàng giữa bị nước dâng ngập', rung: 'Gấu, đại bàng, cá sấu, rắn', tu: 'Có cú, cùng cấp là cùng chết' };
$('bon').innerHTML = Object.keys(TA).map(k => `<button role="radio" data-ban="${k}"><u style="background-image:url(cothu/hinh/canh-${k}.webp)"></u><span>${TEN_BAN[k]}<small>${TA[k]}</small></span></button>`).join('');
const DAT = '<div class="dat-ten"><div><u style="background-size:790%;background-position:50% 5.1%"></u>Hang</div><div><u style="background-size:790%;background-position:35.5% 5.1%"></u>Bẫy</div><div><u style="background-size:395%;background-position:19.3% 50%"></u>Sông</div></div>';
const MAU = ['#93ca55', '#4fc6e2', '#f0a64a', '#7a63c9', '#6cc04a', '#e9785c', '#2fa3d6'];
$('the').innerHTML = LUAT.map(([t, c, h], i) => `<article><div class="tranh" style="--mau:${MAU[i]}">${h.map((k, j) => k === 'up' ? token('', 1, 1) + token('', 0, 1) : thu(k)).join('')}</div><h3>${t}</h3><p>${c}</p>${i ? '' : DAT}</article>`).join(''); $('cham').innerHTML = '<i></i>'.repeat(LUAT.length);
const T = $('the'), the = () => Math.round(T.scrollLeft / (T.children[1].offsetLeft - T.children[0].offsetLeft)) || 0, chamO = () => [...$('cham').children].forEach((e, i) => e.classList.toggle('o', i === the()));
T.onscroll = chamO; const den = i => T.scrollTo({ left: i * (T.children[1].offsetLeft - T.children[0].offsetLeft), behavior: 'smooth' }); const n = LUAT.length; $('tiep').onclick = () => den((the() + 1) % n); $('lui').onclick = () => den((the() + n - 1) % n); T.onkeydown = e => { if (e.key === 'ArrowRight') $('tiep').click(); else if (e.key === 'ArrowLeft') $('lui').click(); else return; e.preventDefault(); }; chamO();
/* tiếng: quân còn úp chỉ kêu "chọn" để khỏi lộ loài */
const TIENG = { an: 'capture', dongquy: 'capture', choang: 'capture', doi: 'whoosh', di: 'move', sai: 'bump' };
function keu(api, ev) {
  if (!window.SFX || !ev) return;
  if (ev.kieu === 'chon' || ev.kieu === 'xem') { const p = api.state.pieces.find(q => q.x === ev.x && q.y === ev.y); if (p) SFX.play(api.an(p) ? 'select' : 'thu_' + p.type, { vol: .9 }); }
  else if (TIENG[ev.kieu]) SFX.play(TIENG[ev.kieu], ev.quan ? { pitch: ev.quan.side === 'blue' ? 1.08 : .94 } : undefined);
}
let canhCu = '';
g = taoCoThu({
  ve(api, ev) {
    const s = api.state; veBan(api, ev); keu(api, ev);
    const k = api.ban + api.up; if (k !== canhCu) { canhCu = k; document.body.className = 'canh-' + api.ban; $('ten-ban').innerHTML = `${TEN_BAN[api.ban]}<small>${api.up ? 'Cờ úp đang bật' : 'Đổi bàn chơi'}</small>`; $('hinh-ban').style.backgroundImage = `url(cothu/hinh/canh-${api.ban}.webp)`;
      const c = api.chuoi(); $('chuoi').innerHTML = c.map((x, i) => x.length < 2 ? '' : `<span data-ten="${api.ten(x)}">${thu(x)}${c[i + 1] ? `<i>${c[i + 1] === '>' ? '›' : '='}</i>` : ''}</span>`).join('');
      document.querySelectorAll('[data-ban]').forEach(b => b.setAttribute('aria-checked', b.dataset.ban === api.ban)); $('up').setAttribute('aria-checked', api.up); $('up').disabled = api.ban === 'tu'; $('up').innerHTML = `${token('', 1, 1)}<span>Cờ úp<small>${api.ban === 'tu' ? 'Không dùng được ở Tử chiến' : 'Trộn chỗ và che quân, lật ra mới biết'}</small></span><i></i>`; }
    const dem = b => s.pieces.filter(p => p.side === b).length; $('benx').className = 'ben x' + (s.turn === 'blue' && !s.winner ? ' toi' : ''); $('bend').className = 'ben d' + (s.turn === 'red' && !s.winner ? ' toi' : '');
    $('benx').innerHTML = `<svg viewBox="4 10 112 112">${de(1)}</svg><div><b>Bạn</b><small>${dem('blue')} quân</small></div>`; $('bend').innerHTML = `<svg viewBox="4 10 112 112">${de(0)}</svg><div><b>Máy</b><small>${dem('red')} quân</small></div>`;
  },
  noi(t) { $('noi').textContent = t; },
  ketThuc(thang, chu) { const s = g.state, h = s.pieces.find(p => ['denRed', 'denBlue'].includes(g.diaHinh(p.x, p.y))) || s.pieces.find(p => p.side === s.winner); setTimeout(() => { if (g.state !== s) return; if (window.SFX) SFX.play(thang ? 'win' : 'lose'); $('canh-thang').innerHTML = h ? thu(h.type) : ''; $('ket').classList.toggle('thua', !thang); $('ket-tieu').textContent = thang ? 'Bạn thắng!' : 'Máy thắng'; $('ket-chu').textContent = chu; hop.mo('ket'); if (thang && window.FX) FX.rain({ n: 80, colors: ['#ef4444', '#fcd34d', '#4ade80', '#60a5fa'], shapes: ['square', 'star'], size: 11 }); }, 700); },
});
$('bon').onclick = e => { const b = e.target.closest('[data-ban]'); if (b) { g.datBan(b.dataset.ban, g.up); hop.dong(); } };
$('up').onclick = () => g.datBan(g.ban, !g.up);
$('moi').onclick = $('moi2').onclick = () => { hop.dong(); g.vanMoi(); };
g.vanMoi();
for (const u of ['canh-trieu', 'canh-rung', 'canh-tu', 'tan-rung', 'tan-tu', 'song-trieu']) new Image().src = `cothu/hinh/${u}.webp`;
})();
