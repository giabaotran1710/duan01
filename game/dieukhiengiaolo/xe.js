/* Hình xe nhìn từ trên xuống cho Điều khiển giao lộ. Mỗi loại một dáng riêng, mũi xe quay về phía +x.
 * Vẽ sẵn một lần cho mỗi (dáng, màu, cỡ) rồi drawImage. XE.ve(ctx, dang, mau, w, h) vẽ quanh tâm (0,0). */
(function () {
  'use strict';
  const kho = new Map(), K = 4;   // nét gấp K lần để xoay vẫn mịn
  function doi(hex, f) {
    const n = parseInt(hex.slice(1), 16), t = f < 0 ? 0 : 255, p = Math.abs(f);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round((t - v) * p + v));
    return `rgb(${c})`;
  }
  // thân xe: đuôi (-w/2) bo nhỏ, mũi (w/2) bo tròn hơn; co = bề ngang mũi và đuôi so với giữa thân
  function than(g, w, h, muiR, duoiR, coMui, coDuoi) {
    const x0 = -w / 2, x1 = w / 2, y = h / 2, ym = y * coMui, yd = y * coDuoi;
    g.beginPath();
    g.moveTo(x0 + duoiR, -yd);
    g.bezierCurveTo(x0 + w * .22, -y, x1 - w * .3, -y, x1 - muiR, -ym);
    g.quadraticCurveTo(x1, -ym, x1, -ym + muiR);
    g.lineTo(x1, ym - muiR);
    g.quadraticCurveTo(x1, ym, x1 - muiR, ym);
    g.bezierCurveTo(x1 - w * .3, y, x0 + w * .22, y, x0 + duoiR, yd);
    g.quadraticCurveTo(x0, yd, x0, yd - duoiR);
    g.lineTo(x0, -yd + duoiR);
    g.quadraticCurveTo(x0, -yd, x0 + duoiR, -yd);
    g.closePath();
  }
  function hop(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
  function son(g, h, mau) {   // sơn bóng: hai sườn tối, giữa sáng
    const l = g.createLinearGradient(0, -h / 2, 0, h / 2);
    [[0, -.42], [.14, -.08], [.36, .34], [.52, .06], [.82, -.1], [1, -.46]].forEach(([p, f]) => l.addColorStop(p, doi(mau, f)));
    return l;
  }
  function kinh(g, x0, x1) {
    const l = g.createLinearGradient(x0, 0, x1, 0);
    l.addColorStop(0, '#0c1526'); l.addColorStop(.55, '#284468'); l.addColorStop(1, '#8fc1e4'); return l;
  }
  function thang(g, a, b, c, d, to) {   // hình thang kính: (x=a nửa cao b) → (x=c nửa cao d)
    g.beginPath(); g.moveTo(a, -b); g.quadraticCurveTo((a + c) / 2, -(b + d) / 2 - .4, c, -d); g.quadraticCurveTo(c + (c > a ? 1.6 : -1.6), 0, c, d);
    g.quadraticCurveTo((a + c) / 2, (b + d) / 2 + .4, a, b); g.quadraticCurveTo(a + (c > a ? .8 : -.8), 0, a, -b); g.closePath(); g.fillStyle = to; g.fill();
  }
  function banh(g, w, h, xs) {
    g.fillStyle = '#0b0d13';
    for (const x of xs) for (const s of [-1, 1]) { hop(g, x - w * .09, s > 0 ? h / 2 - 1.6 : -h / 2 - 1.2, w * .18, 2.8, 1.2); g.fill(); }
  }
  function den(g, w, h, coM, coD) {
    g.fillStyle = '#fff6cf';
    for (const s of [-1, 1]) { hop(g, w / 2 - 3, s * h * coM * .3 - h * .1, 2.4, h * .2, 1); g.fill(); }
    g.fillStyle = '#c4283f';
    for (const s of [-1, 1]) { hop(g, -w / 2 + .5, s * h * coD * .32 - h * .09, 1.8, h * .18, .8); g.fill(); }
  }
  const vien = (g) => { g.lineWidth = .8; g.strokeStyle = 'rgba(6,8,16,.75)'; g.stroke(); };

  // xe con: [đầu kính trước, đầu nóc trước, đầu nóc sau, đuôi kính sau] theo tỉ lệ chiều dài
  const DANG = {
    sedan:  { kinh: [.2, .04, -.17, -.29], mui: 5, duoi: 4, coMui: .84, coDuoi: .86 },
    hatch:  { kinh: [.2, .03, -.3, -.4], mui: 6, duoi: 5, coMui: .8, coDuoi: .92 },
    suv:    { kinh: [.21, .08, -.31, -.41], mui: 3.5, duoi: 3, coMui: .93, coDuoi: .96, gia: true },
    ban:    { kinh: [.22, .09, -.04, -.11], mui: 4, duoi: 2, coMui: .9, coDuoi: .96, thung: true },
    coupe:  { kinh: [.14, -.06, -.19, -.34], mui: 8, duoi: 5, coMui: .7, coDuoi: .84, soc: true },
    dua:    { kinh: [.08, -.1, -.2, -.3], mui: 9, duoi: 3, coMui: .6, coDuoi: .9, soc: true, canh: true }
  };
  const VE = {
    con(g, w, h, mau, d) {
      banh(g, w, h, [-w * .3, w * .27]);
      than(g, w, h, d.mui, d.duoi, d.coMui, d.coDuoi); g.fillStyle = son(g, h, mau); g.fill(); vien(g);
      const [a, b, c, e] = d.kinh.map(v => v * w), y = h / 2;
      // nắp ca pô có gân
      g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .7;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(a + 2, s * y * .5); g.quadraticCurveTo(w * .36, s * y * .42, w / 2 - 3.5, s * y * d.coMui * .5); g.stroke(); }
      if (d.thung) {   // thùng hở của xe bán tải
        hop(g, -w / 2 + 2.5, -y * .74, w * .36, y * 1.48, 1.5); g.fillStyle = doi(mau, -.62); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.16)'; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(-w / 2 + 4, -y * .74 + k * y * .37); g.lineTo(-w / 2 + w * .34, -y * .74 + k * y * .37); g.stroke(); }
      }
      // khoang kính tối bao quanh
      g.beginPath(); g.moveTo(a, -y * .76); g.lineTo(a, y * .76); g.quadraticCurveTo(b, y * .84, e, y * .7); g.lineTo(e, -y * .7); g.quadraticCurveTo(b, -y * .84, a, -y * .76); g.closePath(); g.fillStyle = '#101a2e'; g.fill();
      thang(g, b, y * .58, a, y * .73, kinh(g, b, a));                 // kính chắn gió
      thang(g, c, y * .56, e, y * .66, kinh(g, e - 6, c + 6));         // kính sau
      // nóc
      hop(g, c, -y * .62, b - c, y * 1.24, 2.6); const n = g.createLinearGradient(0, -y * .62, 0, y * .62);
      n.addColorStop(0, doi(mau, -.14)); n.addColorStop(.35, doi(mau, .38)); n.addColorStop(1, doi(mau, -.22)); g.fillStyle = n; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .9; g.beginPath(); g.moveTo(a - 2, -y * .55); g.lineTo(b + 1, -y * .1); g.stroke();   // vệt sáng trên kính
      if (d.soc) { g.fillStyle = 'rgba(255,255,255,.88)'; for (const s of [-1, 1]) { g.fillRect(a + 1.5, s * h * .09 - h * .045, w / 2 - a - 4, h * .09); g.fillRect(c, s * h * .09 - h * .045, b - c, h * .09); g.fillRect(-w / 2 + 2, s * h * .09 - h * .045, e + w / 2 - 3, h * .09); } }
      if (d.gia) { g.strokeStyle = '#c9d2e3'; g.lineWidth = 1; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c + 1, s * y * .46); g.lineTo(b - 1, s * y * .46); g.stroke(); } for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(c + (b - c) * k / 3, -y * .46); g.lineTo(c + (b - c) * k / 3, y * .46); g.stroke(); } }
      if (d.canh) { g.fillStyle = '#12141c'; hop(g, -w / 2 - 1.5, -y * .98, 4, h * .98, 1.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-w / 2 - .5, -y * .9, 1, h * .9); }
      g.fillStyle = doi(mau, -.25);
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(a - 1.5, s * (y + .6), 1.8, 1.4, s * .5, 0, 7); g.fill(); }
      den(g, w, h, d.coMui, d.coDuoi);
    },
    tai(g, w, h, mau) {
      banh(g, w, h, [-w * .36, -w * .19, w * .33]);
      // thùng kín phía sau
      const x0 = -w / 2, tw = w * .66, l = g.createLinearGradient(0, -h / 2, 0, h / 2);
      l.addColorStop(0, '#8d97aa'); l.addColorStop(.3, '#eef2f8'); l.addColorStop(1, '#848ea2');
      hop(g, x0, -h / 2, tw, h, 2); g.fillStyle = l; g.fill(); vien(g);
      g.strokeStyle = 'rgba(40,50,70,.28)'; g.lineWidth = 1; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x0 + tw * k / 6, -h / 2 + 2); g.lineTo(x0 + tw * k / 6, h / 2 - 2); g.stroke(); }
      g.fillStyle = mau; g.fillRect(x0 + 2, -1.6, tw - 4, 3.2);
      // đầu kéo
      const cx = x0 + tw + 2, cw = w / 2 - cx;
      g.fillStyle = '#20242f'; g.fillRect(x0 + tw, -h * .2, 3, h * .4);
      hop(g, cx, -h * .47, cw, h * .94, [2, 5, 5, 2]); g.fillStyle = son(g, h, mau); g.fill(); vien(g);
      hop(g, cx + cw * .6, -h * .39, cw * .24, h * .78, 2); g.fillStyle = kinh(g, cx + cw * .6, cx + cw * .84); g.fill();
      hop(g, cx + 2, -h * .3, cw * .4, h * .6, 2); g.fillStyle = doi(mau, .2); g.fill();
      g.fillStyle = doi(mau, -.3); for (const s of [-1, 1]) g.fillRect(cx + cw * .58, s * (h * .56) - 1, 2.4, 2);
      g.fillStyle = '#fff6cf'; for (const s of [-1, 1]) g.fillRect(w / 2 - 2, s * h * .3 - 1.5, 2, 3);
      g.fillStyle = '#c4283f'; for (const s of [-1, 1]) g.fillRect(x0 + .4, s * h * .34 - 1.5, 1.6, 3);
    },
    buyt(g, w, h, mau) {
      banh(g, w, h, [-w * .32, w * .3]);
      hop(g, -w / 2, -h / 2, w, h, [4, 7, 7, 4]); g.fillStyle = son(g, h, mau); g.fill(); vien(g);
      hop(g, -w * .46, -h * .36, w * .82, h * .72, 3); g.fillStyle = 'rgba(255,255,255,.34)'; g.fill();
      for (const x of [-w * .34, -w * .08]) { hop(g, x, -h * .22, w * .16, h * .44, 2); g.fillStyle = '#39435a'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .7; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + w * .04 * k, -h * .18); g.lineTo(x + w * .04 * k, h * .18); g.stroke(); } }
      hop(g, w * .2, -h * .2, w * .1, h * .4, 1.5); g.strokeStyle = 'rgba(30,40,60,.5)'; g.stroke();
      g.fillStyle = '#16233c'; for (const s of [-1, 1]) for (let k = 0; k < 8; k++) g.fillRect(-w * .44 + k * w * .1, s > 0 ? h * .39 : -h * .47, w * .075, h * .08);
      hop(g, w * .39, -h * .42, w * .085, h * .84, 2.5); g.fillStyle = kinh(g, w * .39, w * .475); g.fill();
      hop(g, -w * .485, -h * .36, w * .03, h * .72, 1); g.fillStyle = '#2a4266'; g.fill();
      g.fillStyle = doi(mau, -.35); for (const s of [-1, 1]) g.fillRect(w * .4, s * (h * .56) - 1, 3, 2);
      den(g, w, h, 1, 1);
    },
    cuuthuong(g, w, h) {
      banh(g, w, h, [-w * .3, w * .28]);
      than(g, w, h, 5, 2, .9, .98); g.fillStyle = son(g, h, '#eef2f8'); g.fill(); vien(g);
      g.fillStyle = '#e33a4c'; for (const s of [-1, 1]) g.fillRect(-w / 2 + 2, s > 0 ? h * .3 : -h * .4, w * .66, h * .1);
      g.fillRect(-w * .3 - 1, -h * .09, w * .24, h * .18); g.fillRect(-w * .18 - w * .04 - 1, -h * .28, w * .08, h * .56);
      thang(g, w * .12, h * .33, w * .26, h * .38, kinh(g, w * .12, w * .26));
      den(g, w, h, .9, .98);
    },
    canhsat(g, w, h) {
      banh(g, w, h, [-w * .3, w * .27]);
      than(g, w, h, 6, 4, .84, .88); g.fillStyle = son(g, h, '#2447a8'); g.fill(); vien(g);
      hop(g, -w * .14, -h * .48, w * .32, h * .96, 1); g.fillStyle = son(g, h, '#e8edf6'); g.fill();
      thang(g, w * .05, h * .3, w * .22, h * .37, kinh(g, w * .05, w * .22));
      thang(g, -w * .17, h * .29, -w * .3, h * .34, kinh(g, -w * .36, -w * .1));
      g.fillStyle = '#e8edf6'; g.fillRect(w * .3, -h * .07, w * .12, h * .14);
      den(g, w, h, .84, .88);
    }
  };

  function ve(ctx, dang, mau, w, h) {
    const khoa = dang + mau + '_' + Math.round(w) + 'x' + Math.round(h);
    let a = kho.get(khoa);
    if (!a) {
      a = document.createElement('canvas'); a.width = Math.ceil((w + 10) * K); a.height = Math.ceil((h + 10) * K);
      const g = a.getContext('2d'); g.scale(K, K); g.translate((w + 10) / 2, (h + 10) / 2);
      if (DANG[dang]) VE.con(g, w, h, mau, DANG[dang]); else VE[dang](g, w, h, mau);
      kho.set(khoa, a);
    }
    ctx.drawImage(a, -a.width / K / 2, -a.height / K / 2, a.width / K, a.height / K);
  }
  window.XE = { ve };
})();
