/* Ra 20 đề cho Cắt bánh và đo luôn: nhát tốt nhất, nhát tệ nhất, cắt đều, cắt bừa.
   Chạy: node tool/catbanh-de.js   (ghi game/catbanh/cb-de.js) */
'use strict';
const fs = require('fs'), path = require('path');
const L = require('../game/catbanh/cb-luat.js');
let h = 20261225;
const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* hinh, khách theo thứ tự chọn, số món */
const KHUNG = [
  ['tron', ['gau'], { dau: 3 }],
  ['tron', ['gau'], { dau: 4 }],
  ['tron', ['tho'], { dau: 3, carot: 2 }],
  ['tron', ['meo'], { dau: 4 }],
  ['tron', ['soc'], { dau: 3, de: 2 }],
  ['vuong', ['gau'], { dau: 5 }],
  ['tron', ['cao'], { dau: 4 }],
  ['vuong', ['tho'], { dau: 4, carot: 3 }],
  ['tron', ['soc'], { dau: 5, de: 3 }],
  ['vuong', ['cao'], { dau: 5 }],
  ['tron', ['gau', 'gau'], { dau: 3 }],
  ['tron', ['gau', 'tho'], { dau: 3, carot: 3 }],
  ['tron', ['meo', 'gau'], { dau: 5 }],
  ['vuong', ['tho', 'soc'], { dau: 4, carot: 2, de: 2 }],
  ['tron', ['gau', 'cao'], { dau: 4 }],
  ['vuong', ['meo', 'tho'], { dau: 5, carot: 3 }],
  ['tron', ['soc', 'gau'], { dau: 4, de: 3 }],
  ['vuong', ['cao', 'tho'], { dau: 5, carot: 2 }],
  ['tron', ['tho', 'cao'], { dau: 5, carot: 3 }],
  ['vuong', ['cao', 'cao'], { dau: 6 }]
];
const R = { dau: .14, carot: .13, de: .12 };
function rai(so, hinh) {
  const mon = [], gioiHan = hinh === 'vuong' ? .66 : .74;
  const cum = [rnd() * 6.283, .45];
  for (const t in so) for (let i = 0; i < so[t]; i++) {
    for (let lan = 0; lan < 400; lan++) {
      let x = (rnd() * 2 - 1) * gioiHan, y = (rnd() * 2 - 1) * gioiHan;
      if (t === 'dau' && rnd() < .5) { x = Math.cos(cum[0]) * cum[1] + (rnd() - .5) * .6; y = Math.sin(cum[0]) * cum[1] + (rnd() - .5) * .6; }
      const xa = hinh === 'vuong' ? Math.max(Math.abs(x), Math.abs(y)) : Math.hypot(x, y);
      if (xa > gioiHan || mon.some(m => Math.hypot(m.x - x, m.y - y) < m.r + R[t] + .04)) continue;
      mon.push({ t, x: +x.toFixed(3), y: +y.toFixed(3), r: R[t], g: +(rnd() * .8 - .4).toFixed(2) });
      break;
    }
  }
  return mon;
}
const NET = [];
for (let g = 0; g < 180; g += 12) for (let d = -.7; d <= .701; d += .1) {
  const a = g * Math.PI / 180; NET.push([Math.cos(a), Math.sin(a), d]);
}
function catDuoc(ds, i, n, min) {
  const hai = L.chia(ds[i], n[0], n[1], n[2]);
  if (hai.some(p => p.length < 3 || L.dienTich(p) < min)) return null;
  const moi = ds.slice(); moi.splice(i, 1, hai[0], hai[1]); return moi;
}
function do_(de) {
  const k = de.khach.length, ca = L.dienTich(L.banh(de.hinh)), min = ca * L.NHO_NHAT(k);
  let tot = -1e9, te = 1e9;
  const tinh = ds => { const g = L.chiaPhan(ds, de).gia; if (g > tot) tot = g; if (g < te) te = g; return g; };
  const goc = [L.banh(de.hinh)];
  if (k === 1) NET.forEach(n => { const a = catDuoc(goc, 0, n, min); if (a) tinh(a); });
  else NET.forEach(n => {
    const a = catDuoc(goc, 0, n, min); if (!a) return;
    NET.forEach((m, j) => { if (j % 2) return; for (let i = 0; i < 2; i++) { const b = catDuoc(a, i, m, min); if (b) tinh(b); } });
  });
  /* thử lắc quanh ngẫu nhiên để không sót nhát đẹp */
  const nguyen = [];
  for (let lan = 0; lan < (k === 1 ? 2500 : 4000); lan++) {
    let ds = goc;
    for (let c = 0; c < k && ds; c++) {
      const i = c ? (L.dienTich(ds[0]) * rnd() > L.dienTich(ds[1]) * rnd() ? 0 : 1) : 0;
      const a = rnd() * Math.PI, t = L.tam(ds[i]), nx = Math.cos(a), ny = Math.sin(a);
      ds = catDuoc(ds, i, [nx, ny, t[0] * nx + t[1] * ny + (rnd() - .5) * .7], min);
    }
    if (ds) nguyen.push(tinh(ds));
  }
  /* cắt đều: nhát qua tâm, các phần bằng nhau */
  const deu = [];
  for (let g = 0; g < 180; g += 9) {
    const a = g * Math.PI / 180;
    let ds = catDuoc(goc, 0, [Math.cos(a), Math.sin(a), k === 1 ? 0 : .265], min);
    if (ds && k === 2) { const i = L.dienTich(ds[0]) > L.dienTich(ds[1]) ? 0 : 1; const t = L.tam(ds[i]); const nx = -Math.sin(a), ny = Math.cos(a); ds = catDuoc(ds, i, [nx, ny, t[0] * nx + t[1] * ny], min); }
    if (ds) deu.push(tinh(ds));
  }
  const tb = m => m.reduce((s, v) => s + v, 0) / m.length;
  return { tot, te, deu: tb(deu), bua: tb(nguyen), nguyen };
}

const ra = [];
KHUNG.forEach(([hinh, khach, so], i) => {
  let best = null;
  for (let thu = 0; thu < (khach.length === 1 ? 6 : 3); thu++) {
    const de = { hinh, khach, mon: rai(so, hinh) };
    const k = do_(de), diem = g => (g - k.te) / (k.tot - k.te) * 100;
    const x = { de, k, deu: diem(k.deu), bua: diem(k.bua), ba: k.nguyen.filter(g => diem(g) >= 85).length / k.nguyen.length };
    /* đề hay: cắt đều không ăn được, cắt bừa khó trúng ba sao, nhưng vẫn có nhiều hơn một đường tới đích */
    x.hay = -Math.abs(x.deu - (i < 2 ? 55 : 45)) - x.bua * .5 - (x.ba < .004 ? 60 : 0) - x.ba * (i < 2 ? 50 : 250);
    if (!best || x.hay > best.hay) best = x;
  }
  best.de.tot = +best.k.tot.toFixed(3); best.de.te = +best.k.te.toFixed(3);
  ra.push(best.de);
  console.log('bánh', i + 1, khach.join('+'), 'cắt đều', Math.round(best.deu), 'cắt bừa', Math.round(best.bua), 'ba sao', (best.ba * 100).toFixed(1) + '%');
});
fs.writeFileSync(path.join(__dirname, '../game/catbanh/cb-de.js'),
  '/* Sinh bằng tool/catbanh-de.js, đừng sửa tay. */\nwindow.CB_DE = ' + JSON.stringify(ra) + ';\n');
