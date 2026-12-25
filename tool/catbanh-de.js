/* Tìm đề hóc búa cho Cắt bánh.
   Mỗi đề phải: giải được, có lời giải không cần tay chính xác (rung tay vẫn đúng), và ĐÁNH LỪA:
   phần lớn cách gom đủ dâu vào một miếng vẫn bị khách lấy mất hoặc làm khách dỗi.
   Chạy: node tool/catbanh-de.js   (vài phút; chia nhiều tiến trình; ghi game/catbanh/cb-de.js) */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { fork } = require('child_process');
const L = require('../game/catbanh/cb-luat.js');
const RA = path.join(__dirname, '../game/catbanh/cb-de.js');
/* hình, khách theo thứ tự chọn, số món, khoảng "cắt bừa mà trúng" (%) mong muốn, lời dặn */
const KHUNG = [
  ['tron', ['gau'], { dau: 3 }, 2, 14, 'Bác Gấu chọn trước và luôn lấy miếng to nhất'],
  ['tron', ['cao'], { dau: 5 }, 2, 12, 'Cậu Cáo lấy miếng nhiều dâu nhất. Bằng dâu thì lấy miếng to'],
  ['tron', ['gau', 'chuot'], { dau: 4 }, .5, 4, 'Bé Chuột lấy miếng bé nhất, nên miếng của bạn đừng bé quá'],
  ['tron', ['tho', 'gau'], { dau: 4, carot: 3 }, .3, 3, 'Cô Thỏ lấy miếng nhiều cà rốt nhất, không có cà rốt thì dỗi'],
  ['vuong', ['meo', 'gau'], { dau: 5 }, .3, 3, 'Chị Mèo ghét dâu: phải có một miếng không quả nào'],
  ['tron', ['cao', 'chuot'], { dau: 6 }, .2, 2],
  ['vuong', ['gau', 'cao'], { dau: 6 }, .2, 2],
  ['tron', ['gau', 'rua'], { dau: 5 }, .2, 2, 'Cụ Rùa lấy miếng nằm kề miếng khách trước vừa lấy'],
  ['tron', ['chuot', 'tho', 'gau'], { dau: 4, carot: 3 }, .05, .8],
  ['vuong', ['soc', 'cao', 'gau'], { dau: 6, de: 3 }, .05, .8, 'Chú Sóc lấy miếng nhiều hạt dẻ nhất, không có hạt dẻ thì dỗi'],
  ['tron', ['meo', 'chuot', 'gau'], { dau: 6 }, .05, .8],
  ['tron', ['gau', 'rua', 'chuot'], { dau: 5 }, .05, .8],
  ['vuong', ['tho', 'soc', 'chuot'], { dau: 5, carot: 3, de: 3 }, .04, .6],
  ['tron', ['cao', 'meo', 'gau'], { dau: 7 }, .04, .6],
  ['vuong', ['tho', 'rua', 'cao'], { dau: 6, carot: 3 }, .04, .6],
  ['tron', ['cao', 'rua', 'chuot'], { dau: 7 }, .04, .6],
  ['vuong', ['gau', 'chuot', 'cao', 'meo'], { dau: 7 }, .015, .3],
  ['tron', ['soc', 'tho', 'gau', 'chuot'], { dau: 5, carot: 2, de: 2 }, .015, .3],
  ['vuong', ['cao', 'tho', 'rua', 'chuot'], { dau: 7, carot: 3 }, .015, .3],
  ['tron', ['meo', 'cao', 'soc', 'rua'], { dau: 7, de: 3 }, .015, .3]
];
const R = { dau: .125, carot: .12, de: .11 };
let h = 1;
const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function rai(so, hinh) {
  const mon = [], gh = hinh === 'vuong' ? .66 : .74;
  for (const t in so) for (let i = 0; i < so[t]; i++) for (let lan = 0; lan < 300; lan++) {
    const x = (rnd() * 2 - 1) * gh, y = (rnd() * 2 - 1) * gh;
    if ((hinh === 'vuong' ? Math.max(Math.abs(x), Math.abs(y)) : Math.hypot(x, y)) > gh) continue;
    if (mon.some(m => Math.hypot(m.x - x, m.y - y) < m.r + R[t] + .07)) continue;
    mon.push({ t, x: +x.toFixed(3), y: +y.toFixed(3), r: R[t], g: +(rnd() * .8 - .4).toFixed(2) }); break;
  }
  return mon;
}
/* một bộ nhát bừa nhưng hợp lệ */
function bua(goc, de) {
  let ds = goc; const net = [];
  for (let c = 0; c < de.khach.length; c++) {
    let r = null;
    for (let lan = 0; lan < 14; lan++) {
      let i = 0; if (c) { let v = rnd() * ds.ca; while (i < ds.length - 1 && (v -= L.dienTich(ds[i])) > 0) i++; }
      const a = rnd() * Math.PI * 2, t = L.tam(ds[i]), nx = Math.cos(a), ny = Math.sin(a);
      const q = L.catMieng(ds, i, { nx, ny, d: t[0] * nx + t[1] * ny + (rnd() - .5) * 1.1 }, de);
      if (!q.loi) { r = q; net.push([i, a, q.duong.d]); break; }
    }
    if (!r) return null;
    ds = r.ds;
  }
  return { ds, net };
}
function lam(goc, de, net) {
  let ds = goc;
  for (const [i, a, d] of net) { const q = L.catMieng(ds, i, { nx: Math.cos(a), ny: Math.sin(a), d }, de); if (q.loi) return null; ds = q.ds; }
  return ds;
}
/* rung tay: lệch góc chừng 2 độ, lệch chỗ chừng 1,5% bánh */
function chac(goc, de, net) {
  let ok = 0;
  for (let i = 0; i < 40; i++) {
    const ds = lam(goc, de, net.map(([j, a, d]) => [j, a + (rnd() - .5) * .07, d + (rnd() - .5) * .03]));
    if (ds && L.chiaPhan(ds, de).qua) ok++;
  }
  return ok / 40;
}
function soi(de, n) {
  const goc = L.bia(de.hinh), ds = [];
  for (let i = 0; i < n; i++) {
    const b = bua(goc, de); if (!b) continue;
    const k = L.chiaPhan(b.ds, de);
    ds.push({ net: b.net, dau: k.luot.some(l => l.doi) ? -1 : k.dau, gom: Math.max(...k.so.map(s => s.dau)) });
  }
  return { goc, ds };
}
function timDe(iK, han) {
  const [hinh, khach, so, lo, hi, dan] = KHUNG[iK], het = Date.now() + han;
  h = 7919 * (iK + 1); let best = null, thu = 0;
  while (Date.now() < het) {
    thu++;
    const de = { hinh, khach, mon: rai(so, hinh), can: 0 };
    let { goc, ds } = soi(de, 1500);
    if (ds.length < 300) continue;
    const xet = () => {
      for (let can = so.dau; can >= (iK < 2 ? 2 : 2); can--) {
        const p = ds.filter(x => x.dau >= can).length / ds.length * 100;
        if (p > hi) return 0;
        if (p >= lo) return can;
      }
      return 0;
    };
    if (!xet() && !ds.some(x => x.dau >= 2)) continue;
    ds = ds.concat(soi(de, 9000).ds);
    const can = xet(); if (!can) continue;
    de.can = can;
    const dung = ds.filter(x => x.dau >= can), gom = ds.filter(x => x.gom >= can);
    const lua = 1 - dung.length / gom.length;   /* gom đủ dâu mà vẫn hỏng */
    let vung = 0, giai = null;
    for (const x of dung.slice(0, 60)) { const c = chac(goc, de, x.net); if (c > vung) { vung = c; giai = x.net; } }
    if (vung < .8) continue;
    const hay = lua * 100 + can * 4 + Math.min(vung, .95) * 10;
    if (!best || hay > best.hay) best = { hay, lua, vung, giai, de, p: dung.length / ds.length * 100, goc };
  }
  if (!best) return { iK, loi: thu };
  /* lời giải thành các đoạn thẳng để vẽ gợi ý */
  let ds = best.goc; const giai = [];
  best.giai.forEach(([i, a, d]) => {
    const nx = Math.cos(a), ny = Math.sin(a), q = L.catMieng(ds, i, { nx, ny, d }, best.de);
    const tr = ds[i].map(v => v[1] * nx - v[0] * ny).filter((_, k) => 1), g = q.hai[0].filter(v => Math.abs(v[0] * nx + v[1] * ny - d) < 1e-9);
    const u = g[0], v = g[g.length - 1];
    giai.push([+u[0].toFixed(4), +u[1].toFixed(4), +v[0].toFixed(4), +v[1].toFixed(4)]); ds = q.ds;
  });
  best.de.giai = giai; if (dan) best.de.dan = dan;
  return { iK, de: best.de, p: best.p, lua: best.lua, vung: best.vung, thu };
}

if (process.argv[2] === 'con') {
  process.on('message', ([i, han]) => process.send(timDe(i, han)));
} else {
  const han = (+process.argv[2] || 60) * 1000, ra = [], cho = KHUNG.map((_, i) => i);
  let con = 0;
  for (let c = 0; c < Math.max(1, os.cpus().length); c++) {
    const w = fork(__filename, ['con']); con++;
    const giao = () => { if (cho.length) w.send([cho.shift(), han]); else { w.disconnect(); if (!--con) xong(); } };
    w.on('message', k => {
      ra[k.iK] = k.de;
      console.log('bánh', k.iK + 1, KHUNG[k.iK][1].join('+'), k.loi ? 'KHÔNG RA sau ' + k.loi : 'cần ' + k.de.can + '/' + KHUNG[k.iK][2].dau + ' dâu · cắt bừa trúng ' + k.p.toFixed(2) + '% · gom đủ mà hỏng ' + (k.lua * 100).toFixed(0) + '% · chắc tay ' + (k.vung * 100).toFixed(0) + '% · thử ' + k.thu);
      giao();
    });
    giao();
  }
  function xong() {
    if (ra.filter(Boolean).length < KHUNG.length) { console.log('Còn thiếu đề, chưa ghi tệp.'); process.exitCode = 1; return; }
    fs.writeFileSync(RA, '/* Sinh bằng tool/catbanh-de.js, đừng sửa tay. */\nwindow.CB_DE = ' + JSON.stringify(ra) + ';\n');
    console.log('Đã ghi', RA);
  }
}
