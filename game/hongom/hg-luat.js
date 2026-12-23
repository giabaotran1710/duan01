/* Hồn Gốm - luật chơi. Không đụng tới hình hay tiếng, chạy được trong node để máy tự chơi thử. */
(function (R) {
'use strict';
const HG = R.HG = R.HG || {}, kep = (x, a, b) => x < a ? a : x > b ? b : x;
const xx = HG.xucxac || (HG.xucxac = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; });
const L = HG.LUAT = { VX: 9.5, DAY: 12.5, G: 22, GN: 48, DA: 6, CHANG: 430, NUT: 3, LO: 60 };
/* các chặng: mỗi chặng một đời gốm */
HG.CHANG = [
  { men: 'lam', ten: 'Hoa lam', doi: 'Bát Tràng, thế kỷ 15', do: ['da', 'noc'], canh: 'sen' },
  { men: 'nau', ten: 'Hoa nâu', doi: 'Thời Trần, thế kỷ 13', do: ['coc', 'giac', 'da'], canh: 'bachdang' },
  { men: 'ngoc', ten: 'Men ngọc', doi: 'Thời Lý, thế kỷ 11', do: ['da', 'may', 'noc'], canh: 'nui', trum: 'ngu' },
  { men: 'tam', ten: 'Tam thái', doi: 'Chu Đậu, thế kỷ 16', do: ['giac', 'may', 'noc', 'da'], canh: 'hoi' },
  { men: 'den', ten: 'Men đen', doi: 'Đêm lò nung', do: ['may', 'coc', 'da', 'noc'], canh: 'dem', trum: 'luong' },
];
const mat = (x, t) => .34 * Math.sin(x * .42 - t * 1.25) + .22 * Math.sin(x * .17 + t * .5); HG.mat = mat;
/* chuyển động của rồng: s = {y, vy, nuoc, giu}, m = độ cao mặt nước, da = đà, hoa = đang Hoả biến */
function than(s, dt, m, da, hoa, k) {
  if (s.nuoc) { const d = m - s.y; if (s.giu) { const v = -(14.5 + da * .3); s.vy += (v * (d > L.DAY - 2.5 ? Math.max(-.2, (L.DAY - d) / 2.5) : 1) - s.vy) * Math.min(1, 6.5 * dt); } else { let a = 27 * (1 + .105 * da) * (hoa ? 1.45 : 1) * (k && k.noi || 1); if (s.vy < 0) a *= 1.9; s.vy += (a - .034 * s.vy * Math.abs(s.vy)) * dt; } if (d > L.DAY && s.vy < 0) s.vy *= 1 - 10 * dt; }
  else { s.vy -= ((hoa ? 17 : L.G) * (k && k.nhe && !s.giu && s.vy < 0 ? k.nhe : 1) + (s.giu ? L.GN : 0)) * dt; if (s.vy < -30) s.vy = -30; }
  s.y += s.vy * dt;
}
HG.than = than;

/* ---------- người thợ vẽ trước: một con rồng bóng chơi mẫu, hạt kim nhũ rải theo đúng đường bay của nó ---------- */
HG.taoDuong = function (hat, o = {}) {
  const r = xx(hat), D = { x: 24, vy: -16, i: 0, nhom: 0, trangO: -1, loCach: 0 }; const chon = a => a[Math.floor(r() * a.length)], tu = (a, b) => a + (b - a) * r();
  // vẽ một nhịp: lặn sâu tới `sau`, vọt lên, bổ xuống
  const nhip = (sau, da, bo) => { const s = { y: 0, vy: D.vy, nuoc: true, giu: true }, P = []; let x = D.x, pha = 0; const dt = 1 / 60; for (let i = 0; i < 700; i++) { if (pha === 0 && s.y < -sau) { s.giu = false; pha = 1; } if (pha === 2 && s.vy < 0 && s.y < bo) s.giu = true; than(s, dt, 0, da, false); x += L.VX * dt; P.push([x, s.y, s.nuoc ? 1 : 0, s.vy]); if (s.nuoc && s.y > 0 && s.vy > 0) { s.nuoc = false; pha = 2; } else if (!s.nuoc && s.y < 0) { D.vy = Math.min(-13, s.vy * .92); break; } } return P; };
  D.nhip = nhip;
  // kd: độ khó 0..1+, c: chặng, tra về các vật
  D.cau = (kd, c, o2 = {}) => { const V = [], dau = D.x, da = 1.4 + Math.min(2.2, kd * 1.6), kieu = o2.kieu || (o2.nhe ? 'luon' : chon(kd < .12 ? ['luon', 'luon', 'troi'] : ['luon', 'luon', 'nong', 'troi', 'sau'])); const nh = kieu === 'nong' ? 2 : 1; const nhom = ++D.nhom; let so = 0; const cam = []; // cam: khoảng x đã có vật cản
    const troi = o2.trang || kieu === 'troi';
    for (let n = 0; n < nh; n++) { const sau = o2.trang ? 11 : kieu === 'nong' ? tu(3.2, 4.4) : troi ? tu(8.5, 10.5) : kieu === 'sau' ? tu(8, 10.5) : tu(5, 7.5), P = nhip(sau, o2.trang ? da + 1.5 : da, tu(2.2, 3.6)); const x0 = P[0][0], x1 = P[P.length - 1][0]; let dinh = 0, id = 0, ds = 0, is = 0; P.forEach((p, i) => { if (p[1] > dinh) { dinh = p[1]; id = i; } if (p[1] < ds) { ds = p[1]; is = i; } });
      // hạt kim nhũ
      const phan = kieu === 'nong' ? 'het' : chon(['het', 'het', 'vot', 'lan']); let q = P[0], l = 0; for (let i = 1; i < P.length; i++) { const p = P[i]; l += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); if (l < 1.5) continue; l = 0; if (phan === 'vot' && i < is) continue; if (phan === 'lan' && i > id) continue; if (i > P.length - 5) continue; if (so < 22) { V.push({ k: 'ngoc', x: p[0], y: p[1], nhom, i: so++ }); } q = p; }
      const A = x => { const i = kep(Math.round((x - x0) / (L.VX / 60)), 0, P.length - 1); return P[i][1]; }, mn = (a, b) => { let m = 99; for (let x = a; x <= b; x += .3) m = Math.min(m, A(x)); return m; }, mx = (a, b) => { let m = -99; for (let x = a; x <= b; x += .3) m = Math.max(m, A(x)); return m; }, trong = (x, w) => x - w > dau + 2 && !cam.some(k => Math.abs(k[0] - x) < k[1] + w + 3.2);
      // vật cản: đặt sát đường mẫu nhưng luôn chừa lối
      if (!o2.nhe) { let nn = kd < .16 ? (r() < .5 ? 1 : 0) : 1 + (r() < kd * 1.1 ? 1 : 0) + (r() < kd - .5 ? 1 : 0); const ho = 3.3 - Math.min(1.8, kd * 1.9), be = 3.2 - Math.min(1.4, kd * 1.5);
        for (let z = 0; z < 26 && nn > 0; z++) { const k = chon(c.do), x = tu(x0 + 2.5, x1 - 2.5), y = A(x);
          if (k === 'da') { if (!trong(x, 1.4)) continue; const m = mn(x - be, x + be) - ho; if (m < -7) continue; const top = Math.min(m, tu(-6 + kd * 3, .6 + kd * 4.2)); V.push({ k, x, y: top, v: r() < .5 ? 1 : 2 }); cam.push([x, 1.6]); nn--; }
          else if (k === 'coc') { if (!trong(x, 1.8)) continue; const n2 = 2 + Math.floor(r() * 3), g = tu(-.16, .16); let ok = [], w = (n2 - 1) * .55; for (let j = 0; j < n2; j++) { const xx2 = x - w + j * 1.1, m = mn(xx2 - be * .7, xx2 + be * .7) - ho; ok.push([xx2, Math.min(m, tu(-1.2, 1.0 + kd * 1.6))]); } if (ok.some(a => a[1] < -2.6)) continue; for (const a of ok) V.push({ k, x: a[0], y: a[1], g: g + tu(-.05, .05) }); cam.push([x, w + .5]); nn--; }
          else if (k === 'giac') { if (!trong(x, 3)) continue; const tren = mn(x - 3.1, x + 3.1) > 2.4 + ho * .7, duoi = mx(x - 3.1, x + 3.1) < -.7 - ho; if (!tren && !duoi) continue; V.push({ k, x, y: 0 }); cam.push([x, 3]); nn--; }
          else if (k === 'noc') { if (y > -1 || !trong(x, .9)) continue; const sg = r() < .5 ? 1 : -1, yy = y + sg * (ho + .95 + tu(0, .7)); if (yy > -1.4 || yy < -11.6) continue; let gan = 9; for (const p of P) gan = Math.min(gan, Math.hypot(p[0] - x, p[1] - yy)); if (gan < ho + .72) continue; V.push({ k, x, y: yy, ph: r() * 6 }); cam.push([x, .6]); nn--; }
          else if (k === 'may') { if (y < 1 || !trong(x, 1.8)) continue; const yy = (r() < .55 ? mx(x - 2, x + 2) + ho + .9 : mn(x - 2, x + 2) - ho - 1.0); if (yy < 2.2) continue; V.push({ k: 'giong', x, y: yy }); cam.push([x, 1.8]); nn--; } } }
      // thưởng trên cao: hạc nâng, mây nảy, đèn trời, trăng
      const px = P[id][0]; if (o2.trang) V.push({ k: 'trang', x: px + 1.5, y: dinh + .4 }); else if (dinh > 4 && r() < .55 && !cam.some(k => Math.abs(k[0] - px) < 5)) { const y = dinh + tu(2.0, 3.0); for (let j = 0; j < 3; j++) V.push({ k: 'hac', x: px - 1 + j * 3.1, y: y + j * 1.35, ph: j * .7 }); for (let j = 0; j < 4; j++) V.push({ k: 'den', x: px + 8.2 + j * 1.9, y: y + 6.2 + Math.sin(j * .9) * 1.0, ph: j }); }
      else if (dinh > 3.2 && r() < .4) { const x = P[Math.floor((id + P.length) / 2)][0] + tu(1, 3), y = tu(1.7, 2.6); if (!cam.some(k => Math.abs(k[0] - x) < k[1] + 4)) V.push({ k: 'nay', x, y: Math.max(1.5, Math.min(y, A(x) - 1.6)) }); }
      if (o2.lo && n === 0) { const i = is; V.push({ k: 'lo', x: P[i][0], y: P[i][1] }); }
      if (o2.lua && n === 0) V.push({ k: 'lua', x: P[id][0], y: P[id][1] });
      D.x = x1; D.vy = D.vy; }
    for (const v of V) if (v.nhom) v.tong = so; D.i++; return V; };
  D.nghi = m => { D.x += m; D.vy = -16; };
  return D;
};

/* ---------- ván chơi ---------- */
HG.taoVan = function (o = {}) {
  const hat = o.hat || 1, K = o.rong || {}, r = xx(hat * 7 + 3);
  const G = { t: 0, x: 0, s: { y: 3.2, vy: 9, nuoc: false, giu: false }, goc: .7, da: 0, daMax: 0, diem: 0, nut: L.NUT, lo: 0, hoa: 0, bat: 0, chang: 0, vong: 0, toc: 1, vat: [], ev: [], dem: {}, cao: 0, sauMax: 0, dinh: 0, dung: false, giuT: 9, buongT: 9, nhom: {}, dang: new Float32Array(48), duong: [], trum: null, tranX: 300, trangDat: false, D: HG.taoDuong(hat), lienNgot: 0, dayDu: 0, hat, vungVo: 0 };
  const ev = (k, a = {}) => { a.k = k; G.ev.push(a); }, tang = (k, n = 1) => { G.dem[k] = (G.dem[k] || 0) + n; };
  G.ev1 = ev; G.tang = tang; G.C = () => HG.CHANG[G.chang % HG.CHANG.length]; G.kd = () => Math.min(1.6, G.x / (L.CHANG * 5) * 1.05 + G.vong * .35); G.he = () => 1 + Math.floor(G.da);
  G.cong = (n, x, y, chu) => { const d = Math.round(n); G.diem += d; if (chu) ev('chu', { chu, so: d, x, y }); return d; };
  const day = v => { v.id = ++G.dayDu; G.vat.push(v); };
  G.sinh = () => { while (G.D.x < G.x + 62 && !G.trum) { const dai = G.changSinh ? L.CHANG : 300, trongChang = G.D.x - (G.tranX - dai); if (G.D.x > G.tranX - 26) { if (G.C().trum && !G.daTrum) { if (G.x > G.tranX - 34) { G.daTrum = true; G.moTrum(G.C().trum); } return; } day({ k: 'cua', x: G.tranX, y: 0 }); G.tranX += L.CHANG; G.D.x = Math.max(G.D.x, G.tranX - L.CHANG - 6); G.D.nghi(24); G.trangDat = false; G.changSinh = (G.changSinh || 0) + 1; G.daTrum = false; continue; }
      const c = HG.CHANG[(G.changSinh || 0) % HG.CHANG.length], kd = Math.min(1.6, G.D.x / (L.CHANG * 5) * 1.05 + Math.floor((G.changSinh || 0) / HG.CHANG.length) * .35), o2 = {}; if (G.D.i < 2 && !o.trumThu) o2.nhe = true; if (!G.trangDat && trongChang > dai * .55) { o2.trang = true; G.trangDat = true; } G.D.loCach++; if (G.nut < L.NUT && G.D.loCach > 5 && r() < .5) { o2.lo = true; G.D.loCach = 0; }
      for (const v of G.D.cau(kd, c, o2)) day(v); } };
  /* chạm vật cản */
  G.trung = (v, nang) => { if (G.hoa > 0) { G.pha(v); return; } if (G.bat > 0) return; G.nut--; G.bat = 1.7; G.da = 0; G.lienNgot = 0; tang('nut'); ev('nut', { x: G.x, y: G.s.y, v }); if (!G.s.nuoc) G.s.vy = Math.max(G.s.vy * .3, 5); else G.s.vy *= .3; if (v && (v.k === 'giac' || v.k === 'noc' || v.k === 'giong')) { v.xong = 1; ev('vo', { v }); } if (G.nut <= 0) { G.dung = true; ev('het'); } };
  G.pha = v => { if (v.xong) return; v.xong = 1; G.vungVo++; tang('pha'); tang('pha_' + v.k); const d = G.cong(({ giac: 150, noc: 60, giong: 80, coc: 50, da: 100 }[v.k] || 50) * G.he(), v.x, Math.max(v.y, G.s.y), ''); ev('pha', { v, so: d }); };
  const lo = n => { if (G.hoa > 0) return; G.lo = Math.min(L.LO, G.lo + n); if (G.lo >= L.LO) { G.lo = 0; G.hoa = 9 * (K.hoa || 1); G.bat = 0; tang('hoa'); ev('hoa'); } }; G.themLo = lo;
  G.giu = b => { if (G.dung) return; if (b && !G.s.giu) G.giuT = 0; if (!b && G.s.giu) G.buongT = 0; G.s.giu = b; };
  const HUT = { ngoc: 1.05, den: 1.25, hac: 1.35, trang: 2.7, lo: 1.35, lua: 1.4 };
  G.buoc = dt => { if (G.dung) return; const s = G.s, da0 = Math.floor(G.da); G.t += dt; G.giuT += dt; G.buongT += dt; if (G.bat > 0) G.bat -= dt; if (G.hoa > 0) { G.hoa -= dt; if (G.hoa <= 0) { G.bat = 1.2; ev('hetHoa'); } }
    const y0 = s.y; than(s, dt, mat(G.x, G.t), G.da, G.hoa > 0, K); G.x += L.VX * dt; const m = mat(G.x, G.t);
    G.duoi = s.nuoc ? (G.duoi || 0) + dt : 0;
    G.toc = 1 + Math.min(.42, G.x / (L.CHANG * 5) * .26 + G.vong * .05);
    if (!s.nuoc) { if (s.y > G.dinh) G.dinh = s.y; if (s.y > G.cao) G.cao = s.y; }
    // ra khỏi nước
    if (s.nuoc && s.y > m && s.vy > 0) { s.nuoc = false; G.dinh = s.y; G.raX = G.x; ev('vot', { x: G.x, y: m, v: s.vy }); }
    else if (!s.nuoc && s.y < m) { s.nuoc = true; const v = -s.vy, g = v / L.VX, cao = G.dinh; // góc vào nước quyết định nét vẽ có liền không
      if (g > 1.05 && s.giu) { const tuyet = G.giuT < .24 && cao > 2.5; G.da = Math.min(L.DA + (K.da || 0), G.da + (tuyet ? 1.5 : 1)); G.lienNgot++; if (G.lienNgot > (G.dem.ngotMax || 0)) G.dem.ngotMax = G.lienNgot; tang('ngot'); if (tuyet) tang('tuyet'); const d = G.cong((tuyet ? 40 : 15) * G.he(), G.x, m + 1.2, ''); lo(tuyet ? 4 : 2); ev('ngot', { x: G.x, y: m, v, tuyet, so: d, n: G.lienNgot }); }
      else if (g < .85 || !s.giu) { const bet = cao > 1.6; if (bet) { G.da = Math.max(0, G.da - 2.5); G.lienNgot = 0; tang('bet'); } s.vy *= .42; ev('bet', { x: G.x, y: m, v, nhe: !bet }); } else { s.vy *= .85; ev('vao', { x: G.x, y: m, v }); }
      if (G.da > G.daMax) G.daMax = G.da; if (cao > 7) { const h = Math.round(cao); G.cong(h * 5, G.x, m, ''); if (cao > (G.dem.caoNhat || 0)) { G.dem.caoNhat = cao; } ev('caoTo', { h }); } G.dinh = 0; }
    if (s.y < -G.sauMax) G.sauMax = -s.y;
    if (s.y > 40) { s.y = 40; if (s.vy > 0) s.vy = 0; } if (s.y < -L.DAY - .4) { s.y = -L.DAY - .4; s.vy = Math.max(0, s.vy); }
    G.goc = Math.atan2(s.vy, L.VX * 1.02);
    // dáng bình: ở độ cao nào lâu thì bình phình ở độ cao đó
    G.dang[kep(Math.floor((s.y + 12.5) / 37 * 48), 0, 47)] += dt; if (!G.duong.length || G.x - G.duong[G.duong.length - 2] > .5) { G.duong.push(G.x, s.y); if (G.duong.length > 2400) G.duong.splice(0, 2); }
    G.diemXa = (G.diemXa || 0) + L.VX * dt; while (G.diemXa > 1) { G.diemXa--; G.diem++; }
    G.sinh(); if (G.trum) G.buocTrum(dt);
    // va chạm
    const X = G.x + .55 * Math.cos(G.goc), Y = s.y + .55 * Math.sin(G.goc), hut = G.hoa > 0 ? 4.6 : (K.hut || 0);
    for (let i = 0; i < G.vat.length; i++) { const v = G.vat[i]; if (v.k === 'noc' && !v.bay) v.yy = v.y + Math.sin(G.t * 1.6 + v.ph) * .45; if (v.x > G.x + 9 || v.xong) continue; const dx = v.x - X, dy = (v.yy === undefined ? v.y : v.yy) - Y;
      const h = HUT[v.k]; if (h) { let d = Math.hypot(dx, dy); if ((v.k === 'ngoc' || v.k === 'den') && d < hut && d > .3) { const q = dt * 16 / d; v.x -= dx * q; v.y -= dy * q; } if (d < h) { v.xong = 1; G.nhat(v); } }
      else if (v.k === 'nay') { if (!s.giu && s.vy < -2 && Math.abs(dx) < 1.7 && dy < 0 && dy > -.9) { s.vy = 17 + G.da * .4; v.nay = G.t; G.dinh = s.y; tang('nay'); G.cong(20 * G.he(), v.x, v.y + 1, ''); ev('nay', { v }); } }
      else if (v.k === 'cua') { if (G.x > v.x) { v.xong = 1; G.chang++; if (G.chang % HG.CHANG.length === 0) G.vong++; G.cong(200 * (1 + G.vong), G.x, s.y + 2, ''); tang('cua'); ev('cua', { c: G.C(), i: G.chang }); } }
      else { let kc = 9; // khoảng hở tới mép vật cản (âm = chạm)
        if (v.k === 'da') { const h2 = v.y - Y, w = h2 < 0 ? .7 : .78 + h2 * .13; kc = h2 < 0 ? Math.hypot(Math.max(0, Math.abs(dx) - .55), h2) : Math.abs(dx) - Math.min(1.9, w); kc -= .34; }
        else if (v.k === 'coc') { const h2 = v.y - Y, cx = dx + Math.sin(v.g) * -h2 * -1; kc = h2 < 0 ? Math.hypot(cx, h2) : Math.abs(cx) - .2; kc -= .34; }
        else if (v.k === 'giac') { const by = .35, ax = Math.max(0, Math.abs(dx) - 2.0), ay = Math.max(0, Math.abs(Y - (mat(v.x, G.t) + by)) - .72); kc = Math.hypot(ax, ay) - .34; if (kc < 0 && s.giu && s.vy < -11 && !s.nuoc) { G.pha(v); G.da = Math.min(L.DA + (K.da || 0), G.da + 1); lo(5); continue; } }
        else if (v.k === 'noc') kc = Math.hypot(dx, dy) - .72 - .34;
        else if (v.k === 'giong') kc = Math.hypot(Math.max(0, Math.abs(dx) - .85), dy * 1.15) - .62 - .34;
        else continue;
        if (kc < 0) { if (G.hoa > 0 || (K.phaDa && s.giu && !s.nuoc && s.vy < -14)) G.pha(v); else G.trung(v); if (G.dung) return; } else if (kc < .75 && !v.sat && dx < .2 && G.bat <= 0) { v.sat = 1; tang('sat'); const d = G.cong(25 * G.he(), v.x, Y, ''); lo(2); ev('sat', { x: X, y: Y, so: d }); } } }
    if (G.vat.length && G.vat[0].x < G.x - 26) { while (G.vat.length && G.vat[0].x < G.x - 26) { const v = G.vat.shift(); if (v.nhom) G.nhom[v.nhom] = G.nhom[v.nhom] || { n: 0 }; } }
    if (Math.floor(G.da) !== da0) ev('da', { n: Math.floor(G.da), tang: G.da > da0 }); };
  G.nhat = v => { const s = G.s; if (v.k === 'ngoc') { const n = G.nhom[v.nhom] = G.nhom[v.nhom] || { n: 0 }; n.n++; tang('ngoc'); G.diem += 10 * G.he(); lo(1); ev('ngoc', { v, n: n.n }); if (n.n === v.tong) { tang('tron'); const d = G.cong(100 * G.he(), v.x, v.y + 1, ''); lo(6); ev('tron', { v, so: d }); } }
    else if (v.k === 'den') { tang('den'); G.diem += 30 * G.he(); lo(2); ev('den', { v }); }
    else if (v.k === 'hac') { tang('hac'); s.vy = Math.max(s.vy, 0) * .4 + 12.5; G.cong(40 * G.he(), v.x, v.y, ''); lo(2); ev('hac', { v }); }
    else if (v.k === 'trang') { tang('trang'); const d = G.cong(500 * G.he(), v.x, v.y, ''); lo(12); s.vy = Math.max(s.vy, 7); ev('trang', { v, so: d }); }
    else if (v.k === 'lo') { if (G.nut < L.NUT) G.nut++; tang('va'); ev('va', { v }); }
    else if (v.k === 'lua') { G.lo = L.LO; lo(1); } };
  /* ---------- trùm: vị trí tính theo rồng (dx, y). Bơi qua dưới nước hay vọt lên trời là hai chỗ trốn khác nhau, mỗi chiêu cấm một chỗ ---------- */
  G.moTrum = k => { const vong = G.vong; G.trum = { k, mau: (k === 'ngu' ? 3 : 4) + Math.min(2, vong), day: (k === 'ngu' ? 3 : 4) + Math.min(2, vong), dx: 26, y: -6, vx: 0, vy: 0, g: Math.PI, pha: 'vao', t: 0, luot: 0, chieu: '', cu: '', vat: [], dau: 0, mo: 0, loX: 0 };  ev('trum', { trum: G.trum }); };
  const CHIEU = { ngu: ['cot', 'lao', 'phun', 'nhay'], luong: ['set', 'lao', 'phun', 'nhay', 'cot'] };
  const doi = (T, pha) => { T.pha = pha; T.t = 0; T.lam = 0; ev('trumPha', { pha, chieu: T.chieu, trum: T }); };
  G.buocTrum = dt => { const T = G.trum, s = G.s, den = (dx, y, k) => { T.vx = (dx - T.dx) * k; T.vy = (y - T.y) * k; }; T.t += dt; if (T.dau > 0) T.dau -= dt; let xoay = Math.PI;
    if (T.pha === 'vao') { den(9.5, -4 + Math.sin(T.t * 2.4) * 2.4, 1.6); T.mo = T.t > 1 && T.t < 2.1 ? 1 : 0; if (T.t > 2.6) doi(T, 'nghi'); }
    else if (T.pha === 'nghi') { den(9.8, -4.5 + Math.sin(T.t * 2) * 1.2, 2.4); T.mo = 0; if (T.t > (G.vong ? .7 : 1.05)) { if (T.luot >= 2) { T.luot = 0; doi(T, 'lo'); } else { const L2 = CHIEU[T.k].filter(c => c !== T.cu); T.chieu = G.duoi > 4.5 ? (T.cu === 'lao' ? 'phun' : 'lao') : L2[Math.floor(r() * L2.length)]; /* nằm lì dưới đáy thì trùm tìm tới tận nơi */ T.cu = T.chieu; T.luot++; doi(T, 'danh'); } } }
    else if (T.pha === 'danh') { const c = T.chieu;
      if (c === 'cot' || c === 'set') { den(10.5, c === 'set' ? 1.2 : -5, 2.2); T.mo = T.t < .9 ? 1 : 0; if (!T.lam) { T.lam = 1; const n = 3 + Math.min(2, G.vong), b = c === 'set' ? 9.5 : 8.4; for (let i = 0; i < n; i++) T.vat.push({ k: c, x: G.x + L.VX * 1.35 + 2 + i * b, no: 1.0 + i * b / L.VX, t: 0 }); } if (T.t > 3.6) doi(T, 'nghi'); }
      else if (c === 'phun') { den(9.2, -3.2 + Math.sin(T.t * 3.2) * 4.2, 3); T.mo = T.t % .55 < .25 ? 1 : 0; const n = 4 + Math.min(2, G.vong); if (T.t > .5 + T.lam * .55 && T.lam < n) { T.lam++; T.vat.push({ k: 'bong', x: G.x + T.dx - 2, y: T.y + .3, vx: -2.2 - r() * 1.2, vy: kep((kep(s.y, -12.2, -2.5) - T.y) / (T.dx / 12.2), -9, 9) * (T.lam % 2 ? 1 : .55) + (r() - .5), t: 0 }); ev('phun', { x: G.x + T.dx - 2, y: T.y }); } if (T.t > 1 + n * .55) doi(T, 'nghi'); }
      else if (c === 'lao') { if (T.t < 1.0) { if (T.t < .55) T.yL = kep(s.y, -11.6, -3.4); den(10.5, T.yL, 7); T.mo = 1; T.canh = T.t < .55 ? 1 : 2; } else { T.canh = 0; if (T.lam === 0) { T.lam = 1; ev('lao'); } T.vx = -27; T.vy = 0; T.mo = 1; if (T.dx < -17) { T.dx = 24; T.y = -6; doi(T, 'nghi'); } } }
      else if (c === 'nhay') { if (T.t < .9) { den(11.5, -7.5, 5); T.canh = 1; } else { T.canh = 0; if (T.lam === 0) { T.lam = 1; ev('nhay', { x: G.x + T.dx }); } const k = (T.t - .9) / 1.35; T.vx = (11.5 - 25 * k - T.dx) / dt * .5; T.vy = (-7.5 + 21 * Math.sin(Math.min(1, k) * Math.PI) - T.y) / dt * .5; T.mo = 1; xoay = Math.PI - Math.cos(Math.min(1, k) * Math.PI) * .9; if (k > 1) { T.dx = 24; T.y = -6; doi(T, 'nghi'); } } } }
    else if (T.pha === 'lo') { const k = T.t; T.mo = .3; den((s.nuoc ? 4.4 : .9) + 2.0 * Math.sin(k * 2.5), -1.0 + Math.sin(k * 2.2) * .18, s.nuoc ? 2.2 : 3.4); if (k > 8.5) doi(T, 'nghi'); }
    else if (T.pha === 'dau') { den(12, -8, 2); T.mo = 1; if (T.t > 1.1) doi(T, 'nghi'); }
    else if (T.pha === 'chet') { T.vx = -2.5; T.vy = -2.2; T.mo = 1; if (T.t > 1.9) { G.trum = null; G.D.x = G.x + 30; ev('trumXong'); G.tranX = G.x + 44; return; } }
    T.dx += T.vx * dt; T.y += T.vy * dt; T.x = G.x + T.dx; let e = xoay - T.g; T.g += e * Math.min(1, 9 * dt);
    const X = G.x + .5 * Math.cos(G.goc), Y = s.y + .5 * Math.sin(G.goc), trung = () => { if (G.hoa > 0) return; G.trung({ k: 'trum' }); };
    for (const v of T.vat) { v.t += dt; if (v.k === 'cot' || v.k === 'set') { v.mo = v.t > v.no - .12 && v.t < v.no + .42; if (v.mo && !v.keu) { v.keu = 1; ev(v.k, { x: v.x }); } if (v.t > v.no + .8) v.xong = 1; if (v.mo && Math.abs(v.x - X) < .95 && Y > .5) trung(); } else { v.x += (L.VX * .0 + v.vx) * dt; v.y += v.vy * dt; if (v.y > -1.2 && v.vy > 0) v.vy *= -1; if (v.y < -12.3 && v.vy < 0) v.vy *= -1; if (v.x < G.x - 14) v.xong = 1; if (Math.hypot(v.x - X, v.y - Y) < 1.05) { v.xong = 1; if (G.hoa > 0) G.pha({ k: 'noc', x: v.x, y: v.y }); else trung(); } } if (G.dung) return; } T.vat = T.vat.filter(v => !v.xong);
    if (T.pha === 'chet' || T.pha === 'dau') return; const bx = T.x + (T.pha === 'lo' ? .6 : 0), rx = 2.9, ry = 1.45, dx = (X - bx) / rx, dy = (Y - T.y) / ry; if (dx * dx + dy * dy < 1) { const bo = !s.nuoc && s.vy < -8 && (s.giu || G.hoa > 0);
      if (T.pha === 'lo' && bo) { T.mau--; s.vy = 17; s.y = T.y + ry + .2; G.dinh = s.y; G.da = Math.min(L.DA + (K.da || 0), G.da + 1.5); T.dau = .5; tang('danhTrum'); const d = G.cong(400 * G.he(), T.x, T.y + 2, ''); ev('danhTrum', { trum: T, so: d }); if (T.mau <= 0) { tang('trum_' + T.k); T.vat = []; const d2 = G.cong(3000 * (1 + G.vong), T.x, T.y + 3, ''); ev('haTrum', { trum: T, so: d2 }); doi(T, 'chet'); } else doi(T, 'dau'); }
      else if (T.pha === 'lo') { if (G.bat <= 0 && Y > T.y + .3) s.vy = Math.max(s.vy, 6); else if (s.nuoc) s.vy = Math.min(s.vy, -3); } else trung(); } };
  return G;
};
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.HG;
