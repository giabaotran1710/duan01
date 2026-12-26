/* Gà năng động - luật chơi (không đụng tới hình, tiếng hay giao diện, nên máy tự chơi thử được).
 * Thời gian và quãng đường là một: x = 8 * t. Bốn mét là một phách nhạc. Nhanh dần = cả thế giới tua nhanh cùng một hệ số.
 */
(function () {
  'use strict';
  const G = (typeof window !== 'undefined' ? window : globalThis).GND;
  const PH = G.PH = { V: 8, v0: 11, gGiu: 26, gTha: 60, gRoi: 40, giuMin: .06, vTrung: 9.5, gTrung: 30, luon: -2.2, sucLuon: 1.3, bo: -26, nay: 10, gNay: 40, nayTo: 14.4, gNayTo: 26, rom: 16.5, truot: .52, lao: .82, hoi: 3.4 };
  const V = PH.V;
  // hộp va chạm từng loại: nửa rộng, đáy, đỉnh; dap = đạp được, vo = vỡ được, di = tốc độ tự đi
  const LOAI = G.LOAI = {
    C: { w: .40, a: 0, b: .96, vo: 1 }, K: { w: .46, a: 0, b: .80 }, R: { w: .52, a: 0, b: 1.12 }, M: { w: .36, a: 0, b: .95, dap: 1, vo: 1, di: -1.4, quai: 1 }, H: { w: .40, a: 0, b: .70, vo: 1, di: -.8, quai: 1 },
    O: { w: .55, a: 0, b: .78, nay: PH.nayTo }, S: { w: .90, a: 0, b: .86, nay: PH.rom }, T: { w: .74, a: 0, b: 1.0, nay: PH.nayTo }, h: { w: .62, a: 1.0, b: 1.42, nay: PH.nayTo }, A: { w: 1.2, a: -2, b: .9, nay: PH.nayTo },
    X: { w: .26, a: .98, b: 3.4 }, G: { w: .55, a: 0, b: 2.3, chieng: 1 }, w: { w: .40, a: .96, b: 1.56, dap: 1, vo: 1, di: -2, quai: 1 }, q: { w: .40, a: 1.72, b: 2.30, dap: 1, vo: 1, di: -2, quai: 1 }, Q: { w: .40, a: 2.72, b: 3.30, dap: 1, vo: 1, di: -2, quai: 1 },
    F: { w: .34, a: 0, b: .8, dap: 1, vo: 1, quai: 1 }, V: { w: .66, a: 0, b: 1.22, dap: 1, tru: 1 }, Z: { w: .78, a: 0, b: 1.0, dap: 1, tru: 1, di: -5 }, Y: { w: .78, a: .98, b: 3.3, tru: 1, di: -5 }, E: { w: 1.45, a: 0, b: 1.6, ho: 1 },
    U: { w: .46, a: 0, b: .98, dap: 1, vo: 1, di: -3, quai: 1 }, I: { w: .46, a: 0, b: .98, dap: 1, vo: 1, di: -3, quai: 1 }, N: { w: .40, a: 0, b: .88, dap: 1, vo: 1, di: -4, quai: 1 }, J: { w: .40, a: 1.0, b: 1.8, dap: 1, vo: 1, di: -4, quai: 1 }, D: { w: .36, a: 0, b: .74, dap: 1, vo: 1, quai: 1 }, L: { w: .9, a: 0, b: 1.5, cuoi: 1 },
    B: { w: .48, a: 0, b: .62, dap: 1, vo: 1, di: -5, quai: 1 }, W: { w: .46, a: 0, b: 1.36, dap: 1, vo: 1, quai: 1 }, y: { w: .34, a: 1.0, b: 1.62, dap: 1, vo: 1, di: -4.5, quai: 1 }, i: { w: .32, a: 0, b: 1.2, vo: 1 }, b: { w: .42, a: 0, b: .72, dap: 1, vo: 1, di: -2.5, quai: 1 },
    s: { w: .62, a: 0, b: .95, dap: 1, vo: 1, di: 15, sau: 1, quai: 1 }, t: { w: .46, a: 0, b: .72, dap: 1, vo: 1, di: -1, mai: 1, quai: 1 }, m: { w: .42, a: 0, b: .60, dap: 1, vo: 1, quai: 1 }, P: { w: .40, a: 0, b: 2.55 },
    z: { w: .42, a: 0, b: .72, di: -6 }, f: { w: .22, a: 0, b: 1.0 }, u: { w: .60, a: 0, b: .95, di: -3 }, '?': { w: .55, a: 0, b: 1.0, nhat: 1 },
  };
  const PHAN = G.LYDO = { C: 'chum', K: 'coi', R: 'chum', X: 'treo', M: 'chuot', H: 'nhim', w: 'qua', q: 'qua', Q: 'qua', F: 'ca', V: 'meo', Z: 'meo', Y: 'meo', U: 'meo', I: 'meo', N: 'cao', J: 'cao', D: 'dua', B: 'canhcut', W: 'nguoituyet', y: 'nguoituyet', i: 'bang', b: 'doi', s: 'soi', t: 'rua', m: 'rua', P: 'lua', z: 'gau', f: 'cu', u: 'ret', cao: 'cao', coc: 'coc', ho: 'ho' };
  // trùm: số mạng. Quạ và dừa thì mỗi mạng là ba con (ba quả)
  const MANG = G.MANG = { cao: 4, meo: 4, coc: 4, ca: 5, dua: 4, qua: 4, phao: 0, gau: 4, ret: 4, cu: 4 }, TU_DO = { cao: 1, gau: 1, ret: 1, cu: 1 }; // TU_DO: trùm tự đi lại, tự chọn chiêu
  // sở trường từng giống gà
  const TAI = G.TAI = [{}, { luon: 1.7 }, { song: 1.7 }, { long: .5 }, { trung: 2 }, { huc: 1 }, { hoiSinh: 1, nang: 1.3 }];

  // ------------------------------------------------------------------ quỹ đạo dùng để rải thóc đúng đường bay
  function cung(vy, gl, gf, buoc, tha) { // trả về [ [dx, y], ... ] từ lúc rời tới lúc về cao độ cũ
    const o = []; let t = 0, y = 0, v = vy; const dt = 1 / 240; do { const g = v > 0 ? (tha !== undefined && t > tha ? PH.gTha : gl) : gf; v -= g * dt; y += v * dt; t += dt; o.push([t * V, y]); } while (y > 0 || v > 0); const n = Math.max(2, Math.round(o.length / 240 * V / buoc)), r = []; for (let i = 0; i < n; i++) r.push(o[Math.min(o.length - 1, Math.floor((i + .5) / n * o.length))]); r.dai = o[o.length - 1][0]; return r;
  }
  const CUNG = { n: cung(PH.v0, PH.gGiu, PH.gRoi, .95, PH.giuMin), N: cung(PH.v0, PH.gGiu, PH.gRoi, 1.0), d: cung(PH.nay, PH.gNay, PH.gRoi, 1.15), D: cung(PH.nayTo, PH.gNayTo, PH.gRoi, 1.25), S: cung(PH.rom, PH.gGiu, PH.gRoi, 1.3) };

  // ------------------------------------------------------------------ một ván
  G.taoVan = function (o) {
    o = o || {}; const tai = TAI[o.giong || 0] || {}, rnd = G.rng ? G.rng(o.hat || 1) : Math.random;
    const S = {
      t: 0, x: 0, y: 0, vy: 0, dat: true, gl: 0, giu: false, tGiu: 0, giuTroi: false, nho: 0, coyote: 0, trung: 3 + (tai.trung || 0), trungMax: 3 + (tai.trung || 0), suc: PH.sucLuon * (tai.luon || 1), sucMax: PH.sucLuon * (tai.luon || 1), luon: false, bo: false, truot: 0, giuXuong: false, roiTu: 0, lao: 0, hoi: 0, hiep: 0,
      trui: false, lot: 0, lotMax: Math.round(24 * (tai.long || 1)), mien: 0, non: false, ot: 0, banh: 0, lon: 0, vang: 0, nang: 0, hoiSinh: tai.hoiSinh || 0,
      combo: 0, tCombo: 0, comboMax: 0, diem: 0, thoc: 0, tempo: 1, tranh: o.tranh || 0, vong: 0, het: false, lyDo: '', ev: [], sao: false, tai,
      doan: [], be: [], vat: [], hat: [], trungRoi: [], moc: [], trum: null, hang: [], xSinh: 0, ganDay: [], kBatDau: G.VI(o.tranh || 0) * 260, dem: { dap: 0, trung: 0, vo: 0, suyt: 0, vong: 0, thoc: 0, luon: 0, truot: 0, nhip: 0, quaTranh: 0, boNhao: 0, chieng: 0, vangLan: 0, lon: 0, lao: 0 },
    };
    S.moc.push({ x: -99, tranh: S.tranh, vong: 0 }); S.doan.push({ x0: -90, x1: 0, k: '#', tr: S.tranh, chim: 0, dau: 1 }); // đường phía sau lưng gà lúc chờ
    const ev = (k, a) => { if (!S.sao) S.ev.push(Object.assign({ k, x: S.x, y: S.y }, a)); };
    S.he = () => Math.min(9, 1 + Math.floor(S.combo / 5));
    const cong = (d) => { const v = Math.round(d * S.he() * (S.vang > 0 ? 2 : 1)); S.diem += v; return v; };
    const lien = (n) => { S.combo += n === undefined ? 1 : n; S.tCombo = 2.4; if (S.combo > S.comboMax) S.comboMax = S.combo; if (S.vang <= 0) { S.nang = Math.min(100, S.nang + 3.7 * (tai.nang || 1)); if (S.nang >= 100) { S.nang = 100; S.vang = 7; S.mien = 0; S.dem.vangLan++; ev('daicat'); } } };

    // ---- sinh màn
    const napHang = (i, vong) => { const T = G.TRANH[i], h = []; const mo = vong > 0 || o.daHoc ? ['nghi'] : T.mo; mo.forEach(m => h.push(m)); const so = T.so + (o.daHoc && !vong ? 3 : 0); const cl = i === 2 || (i === 1 || i === 3) && rnd() < .5 ? -1 : Math.round(so * (.45 + rnd() * .25)); // mỗi bức có đất liền: một lần cưỡi lợn
      for (let k = 0; k < so; k++) { h.push('*' + (k / so)); if (k === cl) h.push(i === 0 || i === 4 || i === 5 || i > 7 ? 'l1' : 'l2'); } h.push('!' + T.trum); T.bac.forEach(m => h.push((m[0] === '@' ? '' : '&') + m)); if (T.trum === 'cao') h.push('@trum'); S.hiep = 0; h.push('$'); return h; };
    const boc = (i, vong, td) => { // bốc mẫu theo độ khó, tránh lặp
      const kho = Math.min(9, G.VI(i) * .6 + vong * 3.4 + td * 1.6 + (o.daHoc ? .5 : 0)), ung = []; let tong = 0;
      for (const [ma, tr, d0, d1, m] of BO) { if (tr.indexOf(G.CHU_SO(i)) < 0 || d0 > kho || d1 < kho - .8 || S.ganDay.indexOf(ma) >= 0 || ma === 'di') continue; if (m.hiem && S.coLon === S.moc.length) continue; const w = (m.hiem ? .7 : 1) * (tr.length <= 2 ? 2.0 : 1) / (1 + Math.max(0, kho - d0) * .28); ung.push([ma, w]); tong += w; }
      let r = rnd() * tong; for (const [ma, w] of ung) { r -= w; if (r <= 0) { S.ganDay.push(ma); if (S.ganDay.length > 6) S.ganDay.shift(); if (G.MAU[ma].hiem) S.coLon = S.moc.length; return ma; } } return 'c1';
    };
    const BO = Object.keys(G.MAU).map(k => [k, G.MAU[k].tranh, G.MAU[k].d0, G.MAU[k].d1, G.MAU[k]]);
    const hat = (x, y, nhom) => { S.hat.push({ x, y, an: false, nhom }); };
    S.dat1 = function (ma) { // đặt một mẫu nối vào cuối
      const m = G.MAU[ma], x0 = S.xSinh, tr = S.moc[S.moc.length - 1].tranh; let i;
      const cot = c => x0 + c * 2 + 1, them = (k, c, y) => { const L = LOAI[k]; if (!L) return; const e = { k, x: cot(c), xm: cot(c), y: y || 0, c: 0, tr, kieu: Math.floor(rnd() * 6), qua: false }; if (k === '?') { e.y = y || 0; const r = rnd(); e.loai = r < .44 ? 'non' : r < .72 ? 'ot' : 'banh'; } S.vat.push(e); };
      for (i = 0; i < m.dai; i++) { const ch = m.n[i]; if (ch === '_') continue; const a = x0 + i * 2, b = a + 2, d = S.doan[S.doan.length - 1]; if (ch === 'l') S.doan.push({ x0: a + .08, x1: b - .08, k: 'l', tr, chim: 0 }); else if (d && d.k === ch && Math.abs(d.x1 - a) < .01 && d.tr === tr && (ch === 'b' || d.dau || d.x1 - d.x0 < 38)) d.x1 = b; else S.doan.push({ x0: a, x1: b, k: ch, tr, chim: 0 }); }
      for (const [h, y] of [['p', 1.7], ['P', 3.4]]) if (m[h]) for (i = 0; i < m[h].length; i++) if (m[h][i] === '=') { const a = x0 + i * 2, d = S.be[S.be.length - 1]; if (d && d.y === y && Math.abs(d.x1 - a) < .01) d.x1 = a + 2; else S.be.push({ x0: a, x1: a + 2, y, tr }); }
      for (const [h, y] of [['v', 0], ['a', 0], ['o', 1.7], ['u', 3.4]]) if (m[h]) for (i = 0; i < m[h].length; i++) { const ch = m[h][i]; if (ch !== '.' && ch !== ' ') them(ch, i, h === 'a' && ch === '?' ? 2.5 : h !== 'a' && ch === '?' ? y + .5 : y); }
      const nhom = {}; void nhom;
      for (const c of m.t || []) {
        const k = c[0], X = q => x0 + q * 2; if (k === 'r') for (let x = X(c[1]); x <= X(c[2]) + .01; x += 1) hat(x, c[3] || .62); else if (k === 's') for (let q = -2; q <= 2; q++) hat(X(c[1]) + q * .85, .34); else if (k === 'v') { const N = { n: 8, c: 8, x: X(c[1]), y: c[2] }; for (let q = 0; q < 8; q++) hat(N.x + Math.cos(q * Math.PI / 4) * .95, N.y + Math.sin(q * Math.PI / 4) * .95, N); }
        else if (k === 'l') for (let x = X(c[1]); x <= X(c[2]); x += 1.1) hat(x, c[3] - (x - X(c[1])) * .275 + .5); else if (k === 'n' || k === 'N') { const C = CUNG[k]; for (const q of C) hat(X(c[1]) - C.dai / 2 + q[0], q[1] + .62); }
        else if (k === 'd') for (let j = 0; j < c[2]; j++) for (const q of CUNG.d) hat(X(c[1]) + j * 4 + q[0], q[1] + .62 + (c[3] || .95)); else if (k === 'D' || k === 'S') for (const q of CUNG[k]) { const y = q[1] + .62 + (c[2] || .85); hat(X(c[1]) + q[0], y); }
      }
      S.xSinh = x0 + m.dai * 2;
    };
    S.sinh = function (den) {
      while (S.xSinh < den) {
        if (!S.hang.length) { const M = S.moc[S.moc.length - 1]; S.hang = napHang(M.tranh, M.vong); }
        const h = S.hang[0], M = S.moc[S.moc.length - 1];
        if (h[0] === '*') { S.hang.shift(); S.dat1(boc(M.tranh, M.vong, +h.slice(1))); }
        else if (h[0] === '!') { S.hang.shift(); S.trumCho = { k: h.slice(1), x: S.xSinh, tr: M.tranh, vong: M.vong }; }
        else if (h === '@trum') { if (S.trumCho || (S.trum && TU_DO[S.trum.k] && !S.trum.xong)) S.dat1('cho'); else S.hang.shift(); if (S.xSinh > den) break; }
        else if (h === '@vo') { // trùm vồ: mỗi hiệp vài chiêu bốc ngẫu nhiên rồi một nhịp cúi đầu cho đánh. Chín hiệp chưa hạ được thì trùm bỏ đi
          const c = S.trum; if (S.hiep >= 9 || (!S.trumCho && (!c || c.xong))) { S.hang.shift(); continue; } const kho = Math.min(4, S.hiep + M.vong), ds = G.CHIEU[kho].slice(), n = kho < 1 ? 3 : 4; for (let i = 0; i < n; i++) S.dat1(ds.splice(Math.floor(rnd() * ds.length), 1)[0]); S.dat1('tE'); S.hiep++;
        }
        else if (h[0] === '&') { S.hang.shift(); S.dat1(h.slice(1)); }
        else if (h === '$') { S.hang.shift(); S.dat1('nghi'); const k = G.VI(M.tranh) + 1; S.moc.push({ x: S.xSinh, tranh: G.THU[k % G.SO], vong: M.vong + (k >= G.SO ? 1 : 0) }); }
        else { S.hang.shift(); S.dat1(h); }
      }
    };
    S.tranhTai = x => { let r = S.moc[0]; for (const m of S.moc) if (m.x <= x) r = m; return r; };

    // ---- nền dưới chân tại x: cao độ, hoặc null nếu là hố
    const coDat = x => { if (S.vang > 0 || S.lon > 0) return true; for (const d of S.doan) if (x > d.x0 - .26 && x < d.x1 + .26) return d; return false; };
    const beDuoi = (x, y0, y1) => { let r = null; for (const b of S.be) if (x > b.x0 - .22 && x < b.x1 + .22 && y0 >= b.y - .02 && y1 <= b.y && (!r || b.y > r.y)) r = b; return r; };
    const hop = () => { const y = S.y; if (S.lon > 0) return [y, y + 2.1, .85]; if (S.lao > 0) return [y + .06, y + .94, .36]; /* lao đầu: người nằm ngang */ if (S.truot > 0 && S.dat) return [y, y + .70, .36]; return S.dat ? [y + .02, y + 1.30, .28] : [y + .20, y + 1.24, .28]; };
    // vị trí vật tại thời điểm hiện tại (đi ngược chiều gà nhưng gặp gà đúng cột đã đặt)
    const vitri = S.vitri = e => { const L = LOAI[e.k], tm = e.xm / V, tau = S.t - tm; if (e.k === 'm') { const u = tau + 1.5; e.x = S.x + (u < 1.5 ? 9.5 * Math.sin(Math.PI * Math.max(0, u) / 1.5) : -19.9 * (u - 1.5)); } /* mai rùa: văng tới trước rồi dội về đúng ba phách sau */ else if (L.di) e.x = e.xm + L.di * tau; if (e.k === 'F') { e.y = Math.max(-2.5, 1.85 - 6.0 * (tau + .5) * (tau + .5)) + .0; e.vy = -12 * (tau + .5); } else if (e.k === 'A') { e.y = tau < 0 || !e.c ? Math.max(-4, 1.35 - 5.4 * (tau + .5) * (tau + .5)) : Math.max(-6, e.y - .1); e.vy = -10.8 * (tau + .5); } else if (e.k === 'V') { e.ha = tau < -1.15 ? 0 : tau < -.72 ? (tau + 1.15) / .43 : tau < .75 ? 1 : Math.max(0, 1 - (tau - .75) / .4); } else if (e.k === 'U') e.y = 1.8 * Math.abs(Math.sin(Math.PI * 1.25 * tau)); else if (e.k === 'I') e.y = 2.05 * Math.abs(Math.cos(Math.PI * 1.25 * tau)); else if (e.k === 'D') { const u = tau + .55; e.y = u < 0 ? Math.min(11, 38 * u * u) : u < .26 ? 5 * u * (.26 - u) * 4 : 0; } else if (e.k === 'i') { const u = tau + .62; e.y = u < 0 ? 3.45 : Math.max(0, 3.45 - 34 * u * u); } else if (e.k === 'b') e.y = Math.min(3.9, .10 + 9 * tau * tau); else if (e.k === 'P') e.ha = tau < -.85 ? 0 : tau < -.55 ? (tau + .85) / .3 : tau < .5 ? 1 : Math.max(0, 1 - (tau - .5) / .35); else if (e.k === 'f') { const u = tau + .60; e.y = u < 0 ? -u * 24 : 0; e.x = e.xm + e.y * .45; } else if (e.k === 'E') e.ha = tau < -1.7 ? 0 : tau < -1.2 ? (tau + 1.7) / .5 : tau < .45 ? 1 : Math.max(0, 1 - (tau - .45) / .5); return e; };

    const giet = (e, cach, d) => { // hạ một vật
      if (e.c) return; e.c = 1; e.tC = S.t; e.cach = cach; const L = LOAI[e.k]; if (e.k === 'C') S.dem.vo++; if (cach === 'trung') S.dem.trung++; if (S.trum && S.trum.k === 'qua' && !S.trum.xong && 'wqQb'.indexOf(e.k) >= 0) { const c = S.trum; c.dau = (c.dau || 0) + 1; if (c.dau >= c.max * 3) { c.xong = 1; S.diem += 1000; S.dem.quaThua = (S.dem.quaThua || 0) + 1; ev('quathua', { d: 1000 }); } } if (e.k === 'D' && S.trum && S.trum.k === 'dua' && !S.trum.xong) { const c = S.trum; c.dau = (c.dau || 0) + 1; if (c.dau >= c.max * 3) { c.xong = 1; S.diem += 1000; S.dem.dua = (S.dem.dua || 0) + 1; ev('duathua', { d: 1000 }); } } lien(1); const v = cong(d); ev(e.k === 'C' ? 'vo' : 'ha', { vat: e.k, tr: e.tr, x: e.x, y: e.y + (L.a + L.b) / 2, d: v, cach, combo: S.combo }); if (e.k === 'C') for (let i = 0; i < 4; i++) S.hat.push({ x: e.x + .8 + i * .62, y: e.y + 1.1 + Math.sin(i * 1.1) * .5, an: false, vang: 1 });
    };
    const dau = S.dau = function (e, lyDo) { // dính đòn
      if (S.vang > 0 || S.lon > 0) { if (e) { if (!e.c) giet(e, 'huc', 20); } return false; }
      if (S.mien > 0) return false;
      if (e && LOAI[e.k] && LOAI[e.k].vo) { e.c = 1; e.tC = S.t; e.cach = 'va'; }
      if (e) e.qua = true;
      if (S.non) { S.non = false; S.mien = 1.3; ev('matnon'); return true; }
      if (S.combo) ev('dutcombo', { combo: S.combo }); S.combo = 0; S.tCombo = 0;
      if (!S.trui) { S.trui = true; S.lot = 0; S.mien = 1.7; S.luon = false; ev('truilong', { lyDo }); return true; }
      if (S.hoiSinh > 0) { S.hoiSinh--; S.trui = false; S.mien = 2.6; ev('hoisinh'); return true; }
      S.het = true; S.lyDo = lyDo; ev('het', { lyDo }); return true;
    };
    const nay = (v, g, y) => { S.lao = 0; S.y = Math.max(S.y, y); S.vy = v; S.gl = g; S.dat = false; S.bo = false; S.truot = 0; S.luon = false; S.trung = S.trungMax; S.suc = S.sucMax; S.nhayNay = true; };
    const songXung = (y) => { const r = 2.3 * (tai.song || 1); S.dem.boNhao++; ev('giam', { r }); for (const e of S.vat) { if (e.c || !LOAI[e.k].vo) continue; const dx = Math.abs(e.x - S.x); if (dx < r + LOAI[e.k].w && e.y + LOAI[e.k].a < y + 1.0 && Math.abs(e.y - y) < 1.2) giet(e, 'song', 25); else if (tai.song && dx < r) giet(e, 'song', 25); } if (tai.song) for (const e of S.vat) if (!e.c && (e.k === 'K' || e.k === 'R') && Math.abs(e.x - S.x) < r) { e.c = 1; e.tC = S.t; e.cach = 'song'; ev('vo', { vat: e.k, x: e.x, y: .5, d: cong(20) }); } };

    // ---- điều khiển
    S.bamNhay = function () {
      if (S.het) return; S.giu = true; S.tGiu = 0; S.lao = 0;
      if (S.lon > 0) { if (S.lon < .002) return; if (S.dat) { S.vy = 11.5; S.gl = 0; S.dat = false; ev('nhay', { lon: 1 }); } else S.nho = .14; return; } // .001: lợn đã hết giờ, chỉ chờ chạm đất
      if (S.dat || S.coyote > 0) { nhay(); return; }
      const san = datDuoi(); if (S.vy < 0 && !S.bo && san !== null && S.y - san < .42) { S.nho = .13; return; }
      if (S.trung > 0 || S.banh > 0) { if (S.banh <= 0) S.trung--; S.vy = Math.max(PH.vTrung, S.vy + 2.2); if (S.banh > 0) S.vy = Math.min(S.vy, S.y < 7.6 ? Math.sqrt(2 * PH.gTrung * (7.6 - S.y)) + .2 : .2); S.gl = PH.gTrung; S.bo = false; S.luon = false; S.giuTroi = true; S.nhayNay = true; S.trungRoi.push({ x: S.x, y: S.y + .25, vy: -17, to: S.banh > 0 }); ev('detrung', { con: S.trung }); } else { S.giuTroi = true; ev('hettrung'); }
    };
    S.thaNhay = function () { S.giu = false; };
    S.bamXuong = function () { if (S.het || S.lon > 0) return; S.giuXuong = true; S.lao = 0; if (S.dat) { if (S.truot <= 0) { S.truot = PH.truot; S.tTruot = 0; S.dem.truot++; ev('truot'); } } else if (!S.bo) { S.bo = true; S.luon = false; S.vy = PH.bo; ev('bonhao'); } };
    S.thaXuong = function () { S.giuXuong = false; };
    S.bamLao = function () { // lao đầu về phía trước: giữ nguyên độ cao, lướt qua hố, húc vỡ vật cản. Bên ngoài tua nhanh giờ trong lúc này nên nhìn là phóng vọt
      if (S.het || S.lon > 0 || S.lao > 0) return false; if (S.hoi > 0) { ev('laocho'); return false; } S.lao = PH.lao; S.hoi = PH.hoi; S.truot = 0; S.bo = false; S.luon = false; S.nho = 0; if (!S.dat) { S.vy = 0; S.gl = 0; } S.dem.lao++; ev('lao'); return true;
    };
    function datDuoi() { let y = null; if (coDat(S.x) || coDat(S.x + .8)) y = 0; for (const b of S.be) if (S.x > b.x0 - .5 && S.x < b.x1 + .3 && b.y <= S.y + .05 && (y === null || b.y > y)) y = b.y; return y; }
    function nhay() { S.vy = PH.v0; S.gl = 0; S.dat = false; S.coyote = 0; S.nho = 0; S.truot = 0; S.giuTroi = false; S.nhayNay = false; S.tGiu = 0; const f = ((S.x - 1) / 4 % 1 + 1) % 1, dung = f < .15 || f > .85; if (dung) { S.dem.nhip++; S.diem += 5; } ev('nhay', { nhip: dung }); }
    S.phach = () => (S.x - 1) / 4;

    // ---- một bước mô phỏng (dt tính theo giờ trong tranh)
    S.buoc = function (dt) {
      if (S.het) { S.vy -= 30 * dt; S.y = Math.max(-3, S.y + S.vy * dt); return; }
      const y0 = S.y; S.t += dt; S.x = S.t * V; if (!S.sao) S.sinh(S.x + 95);
      const M = S.tranhTai(S.x); if (M.tranh !== S.tranh || M.vong !== S.vong) { S.tranh = M.tranh; S.vong = M.vong; if (S.trum) S.trum = null; S.dem.quaTranh++; const v = 400 + 200 * S.dem.quaTranh; S.diem += v; ev('sangtranh', { tranh: M.tranh, vong: M.vong, d: v }); }
      S.tempo = Math.min(1.62, .95 + (S.x + S.kBatDau) * .000185);
      // đồng hồ
      S.mien = Math.max(0, S.mien - dt); if (S.ot > 0) S.ot -= dt; if (S.banh > 0) S.banh -= dt; if (S.nho > 0) S.nho -= dt; S.coyote = Math.max(0, S.coyote - dt); if (S.hoi > 0) { S.hoi -= dt; if (S.hoi <= 0) { S.hoi = 0; ev('laoday'); } }
      const dangLao = S.lao > 0; if (dangLao) { S.lao -= dt; if (S.lao <= 0) { S.lao = 0; S.tRoi = 0; S.gl = 0; S.giuTroi = false; ev('hetlao'); } }
      if (S.vang > 0) { S.vang -= dt; S.nang = Math.max(0, S.vang / 7 * 100); if (S.vang <= 0) { S.vang = 0; S.nang = 0; S.mien = 1.4; S.trui = false; ev('hetdaicat'); if (S.y < .01 && !(coDat(S.x) && coDat(S.x + .8))) { nay(15.2, 26, 0); cuuHo(); } } }
      if (S.lon > 0) { S.lon -= dt; if (S.lon <= 0 && !S.dat) S.lon = .001; if (S.lon <= 0) { S.lon = 0; S.mien = 1.4; S.vy = 9; S.gl = 30; S.dat = false; ev('xuonglon'); } }
      if (S.combo > 0 && S.dat) { S.tCombo -= dt; if (S.tCombo <= 0) { const v = S.combo * S.combo * 4; if (S.combo >= 3) { S.diem += v; ev('chot', { combo: S.combo, d: v }); } S.combo = 0; } }

      // đứng
      if (S.giu) S.tGiu += dt;
      if (!S.dat) {
        S.roiTu += dt; if (dangLao) { S.vy = 0; S.luon = false; } else if (S.bo) S.vy = PH.bo;
        else {
          const g = S.vy > 0 ? (S.gl ? S.gl : (S.giu || S.tGiu < PH.giuMin ? PH.gGiu : PH.gTha)) : PH.gRoi; if (S.gl === 0 && !S.giu && S.vy > 0) S.tGiu += dt; S.vy -= g * dt; S.tRoi = S.vy < 0 ? (S.tRoi || 0) + dt : 0;
          S.luon = !S.trui && S.giu && S.vy < 0 && S.suc > 0 && S.lon <= 0 && (S.giuTroi || S.tRoi > .16) && S.vy < PH.luon * .9; if (S.luon) { S.vy = Math.max(S.vy, PH.luon); S.suc -= dt; S.dem.luon += dt * V; }
        }
        S.y += S.vy * dt;
        if (S.vy <= 0) { // chạm sàn
          let san = null; const b = beDuoi(S.x, y0, S.y); if (b) san = b.y; else if (y0 >= -.001 && S.y <= 0 && coDat(S.x)) san = 0; else if (S.y < 0 && S.y > -.45 && y0 < 0 && coDat(S.x + .25) && !coDat(S.x - .35)) san = 0; // vướng mép hố: đỡ lên
          if (san !== null) { const bo = S.bo, v = -S.vy; S.y = san; S.vy = 0; S.dat = true; S.bo = false; S.luon = false; S.tRoi = 0; S.trung = S.trungMax; S.suc = S.sucMax; S.nhayNay = false; S.mat = san; if (bo) songXung(san); else ev('chamdat', { v }); if (san === 0) { const d = coDat(S.x); if (d && d.k === 'l') { d.chim = S.t + .001; } } if (S.nho > 0) { S.nho = 0; if (S.lon > .002) { S.vy = 11.5; S.dat = false; S.gl = 0; } else if (S.lon <= 0) nhay(); } else if (S.giuXuong && bo) { S.truot = PH.truot; S.tTruot = 0; } }
        }
        if (S.y < -1.7) { S.lao = 0; ev('roiho', { tr: S.tranh }); dau(null, 'ho'); /* đang chớp miễn đòn thì chỉ bị hất lên bè, một lần sai không mất hai mạng */ if (!S.het) { S.y = -.4; nay(15.2, 26, -.4); cuuHo(); } }
      } else {
        const tren = S.y > .01; let con = false; if (tren) { for (const b of S.be) if (Math.abs(b.y - S.y) < .02 && S.x > b.x0 - .22 && S.x < b.x1 + .22) con = true; } else con = !!coDat(S.x);
        if (!con) { S.dat = false; S.coyote = dangLao ? 0 : .09; S.vy = 0; S.gl = 0; S.tRoi = 0; S.roiTu = 0; if (S.truot > 0) S.truot = 0; }
        if (S.truot > 0) { S.tTruot += dt; S.truot -= dt; if (S.truot <= 0 && S.giuXuong && S.tTruot < 1.0) S.truot = .01; }
      }

      // trứng rơi
      for (const q of S.trungRoi) { if (q.c) continue; q.x += V * dt; const qy = q.y; q.y += q.vy * dt; const r = q.to ? .62 : .34; let no = false; for (const e of S.vat) { if (e.c) continue; const L = LOAI[e.k]; if (!(L.vo || L.chieng || L.tru || L.ho) || (e.ha !== undefined && e.ha < .55)) continue; if (Math.abs(e.x - q.x) < L.w + r && q.y < e.y + L.b + .15 && qy > e.y + L.a - .2) { no = true; if (L.chieng) boong(e); else if (L.tru) { e.gat = S.t; ev('gattrung', { x: q.x, y: q.y }); } else if (L.ho) trungTrum(e, 'trung'); else giet(e, 'trung', 25); break; } }
        if (S.trum && S.trum.k === 'cao' && !S.trum.xong && S.trum.y > -.5 && Math.abs(S.trum.x - q.x) < 1.2 && q.y < S.trum.y + 1.5 && q.y > S.trum.y - .4) { if (S.trum.tt === 'choang') { /* đang ngã: trứng rơi qua */ } else { if (S.trum.tt === 'ho') danhCao('trung'); else if (q.to && !S.trum.vo2) { S.trum.vo2 = 1; moCao(.2); } else { S.trum.gat = S.t; ev('gattrung', { x: q.x, y: q.y }); } no = true; } }
        if (!no && S.trum && moi.laMoi(S.trum) && moi.trung(q)) no = true;
        let san = null; if (!no) { for (const b of S.be) if (q.x > b.x0 && q.x < b.x1 && qy >= b.y && q.y <= b.y) san = b.y; if (san === null && qy >= 0 && q.y <= 0) san = coDat(q.x) ? 0 : -9; } if (no || san !== null) { q.c = 1; ev('trungvo', { x: q.x, y: san === null ? q.y : san, nuoc: san === -9, to: q.to }); if (san !== -9) for (const e of S.vat) if (!e.c && LOAI[e.k].vo && Math.abs(e.x - q.x) < (q.to ? 2.4 : .95) + LOAI[e.k].w && Math.abs(e.y + LOAI[e.k].a - (san === null ? q.y : san)) < 1.2) giet(e, 'trung', 25); } }

      // va chạm
      const [ha, hb, hw] = hop(), xt = S.x;
      for (const e of S.vat) {
        const L = LOAI[e.k]; if (e.c) continue; vitri(e); const dx = e.x - xt; if (L.sau && !e.bao && S.t - e.xm / V > -1.35) { e.bao = 1; ev('soihu', { x: S.x, y: 1 }); } if (dx > 14 || dx < -4) { continue; }
        if (S.ot > 0 && L.vo && dx > .3 && dx < 4.6 && e.y + L.a < S.y + 1.9 && e.y + L.b > S.y - .4) { giet(e, 'lua', 25); continue; }
        if (e.ha !== undefined && e.ha < .55) continue; if (S.ot > 0 && L.ho && dx > 0 && dx < 3.4) { trungTrum(e, 'lua'); continue; }
        const a = e.y + L.a, b = e.y + L.b, cham = Math.abs(dx) < L.w + hw && ha < b && hb > a;
        if (L.nhat) { if (Math.abs(dx) < L.w + .4 && S.y < b + .5 && S.y + 1.4 > a) { e.c = 1; e.tC = S.t; nhat(e.loai); } continue; }
        if (cham) {
          if (L.cuoi) { if (S.lon <= 0) { e.c = 1; S.lon = 7.4; S.vy = 0; S.trui = S.trui; S.truot = 0; S.dem.lon++; if (S.y < .5) { S.y = 0; S.dat = true; } S.bo = false; ev('cuoilon'); lien(1); } continue; }
          if (L.chieng) { boong(e); continue; }
          if (L.ho) { if (S.vang > 0 || S.lon > 0 || S.lao > 0) trungTrum(e, 'huc'); else if (!S.dat && S.vy <= .5 && S.y > b - .8) { S.dem.dap++; trungTrum(e, 'dap'); nay(S.giu ? PH.nayTo : PH.nay, S.giu ? PH.gNayTo : PH.gNay, b); } continue; } // trùm đang hở: chạm hông không sao
          const tuTren = !S.dat && S.vy <= .5 && (S.y > b - .52 || (y0 > b - .3));
          if (L.nay) { if (e.k === 'A' && e.y < -1) continue; if (S.lon > 0) continue; if (tuTren || S.dat) { const bo = S.bo, m = S.dat ? .74 : bo ? 1.13 : 1; e.nhun = S.t; nay(L.nay * m, PH.gNayTo, Math.max(S.y, S.dat ? S.y : b)); if (!e.da) { e.da = 1; lien(1); } ev('bat', { vat: e.k, d: cong(15), bo, vat2: e }); if (e.k === 'A') { e.c = 1; const c = S.trum; if (c && c.k === 'ca' && !c.xong) { c.dau = (c.dau || 0) + 1; if (c.dau >= 5) { c.xong = 1; c.tXong = S.t; c.x = S.x; S.diem += 1000; S.dem.hoaRong = (S.dem.hoaRong || 0) + 1; ev('hoarong', { d: 1000 }); } } } } continue; }
          if (S.vang > 0 || S.lon > 0) { if (L.tru) { if (!e.qua) { e.qua = true; e.gat = S.t; ev('chan', { x: e.x, y: 1 }); } } else giet(e, 'huc', 20); continue; }
          if (S.lao > 0 && !L.tru) { if (L.vo) giet(e, 'huc', 25); else { e.c = 1; e.tC = S.t; e.cach = 'huc'; lien(1); ev('vo', { vat: e.k, x: e.x, y: .5, d: cong(20) }); } continue; }
          if (tai.huc && S.truot > 0 && L.vo) { giet(e, 'huc', 30); continue; }
          if (L.dap && tuTren) { const bo = S.bo, to = S.giu; S.dem.dap++; if (L.tru) { e.qua = true; e.gat = S.t; if (!e.da) { e.da = 1; lien(1); ev('ha', { vat: e.k, tr: e.tr, x: e.x, y: b, d: cong(30), cach: 'dap', combo: S.combo }); } } else { giet(e, 'dap', 30); if (L.mai) { const xm = S.x + 12; S.vat.push({ k: 'm', x: S.x, xm, y: e.y, c: 0, tr: e.tr, kieu: 0, qua: false }); ev('vangmai', { x: S.x, y: e.y + .4 }); } } nay(to ? PH.nayTo : PH.nay, to ? PH.gNayTo : PH.gNay, b); S.giuTroi = false; S.tRoi = 0; if (bo) songXung(e.y); continue; }
          if (S.bo && tai.song && (e.k === 'K' || e.k === 'R')) { e.c = 1; e.tC = S.t; e.cach = 'song'; ev('vo', { vat: e.k, x: e.x, y: .5, d: cong(20) }); continue; }
          if (S.bo && L.vo) { giet(e, 'dap', 30); nay(PH.nay, PH.gNay, b); songXung(e.y); continue; }
          if (e.qua) continue; if (dau(e, e.k === 'F' && e.tr === 4 ? 'phao' : e.tr === 8 && 'FNJ'.indexOf(e.k) >= 0 ? 'lua' : e.tr === 7 && 'NJ'.indexOf(e.k) >= 0 ? 'nguoituyet' : e.k === 'b' && e.tr === 3 ? 'qua' : e.tr === 6 && 'VZYUI'.indexOf(e.k) >= 0 ? 'coc' : PHAN[e.k])) { if (S.het) return; }
        } else if (!e.qua && (L.sau ? dx > L.w + hw - .05 && dx < 2 : e.k === 'm' && S.t < e.xm / V ? false : dx < -(L.w + hw) + .05 && dx > -1.6)) { // vừa lướt qua: suýt!
          e.qua = true; if (!L.nay && !L.nhat && !L.chieng && !L.cuoi && !L.ho && S.mien <= 0) { const ho = ha >= b ? ha - b : a - hb; if (ho < (e.k === 'X' || e.k === 'w' || e.k === 'Y' ? .34 : .40) && ho > -.2) { S.dem.suyt++; lien(1); ev('suyt', { d: cong(10), x: S.x, y: S.y + 1.6 }); } }
        }
      }
      // thóc
      const hut = S.vang > 0 || S.lon > 0 ? 3.6 : .0; for (const h of S.hat) { if (h.an) continue; const dx = h.x - xt; if (dx > 6 || dx < -2) continue; const dy = h.y - (S.y + (S.truot > 0 ? .35 : .68)); if (hut && dx * dx + dy * dy < hut * hut) { h.x += (xt + .5 - h.x) * Math.min(1, dt * 14); h.y += (S.y + .7 - h.y) * Math.min(1, dt * 14); } if (dx < .62 && dx > -.62 && dy < .86 && dy > -.86) { h.an = true; S.thoc++; S.dem.thoc++; S.diem += 5 * (S.vang > 0 ? 2 : 1); if (S.vang <= 0) S.nang = Math.min(99, S.nang + .42 * (tai.nang || 1)); ev('thoc', { x: h.x, y: h.y }); if (h.nhom && --h.nhom.c === 0) { S.dem.vong++; lien(2); ev('tronvong', { d: cong(60), x: h.nhom.x, y: h.nhom.y }); } if (S.trui) { S.lot++; if (S.lot >= S.lotMax) { S.trui = false; S.lot = 0; ev('moclong'); } } } }

      // trùm
      if (S.trumCho && S.x > S.trumCho.x) { const c = S.trumCho; S.trumCho = null; S.trum = { k: c.k, x: S.x - 10, r: -10, y: 0, vy: 0, t: 0, tt: 'duoi', mau: MANG[c.k], max: MANG[c.k], lan: 0, con: 2, truoc: '', s: 1 + Math.floor(rnd() * 2e9), x0: c.x, vong: c.vong }; ev('trum', { trum: c.k }); if (moi.laMoi(S.trum)) moi.vao(S.trum); }
      if (S.trum && S.trum.k === 'cao' && !S.trum.xong) buocCao(dt); else if (S.trum && !S.trum.xong && moi.laMoi(S.trum)) moi.buoc(S.trum, dt);
      if (!S.sao && S.x - (S.don || 0) > 12) don();
    };
    function cuuHo() { // rơi hố rộng: thả sẵn một tấm bè ở chỗ sẽ đáp xuống
      let het = S.x + 60; for (const d of S.doan) if (d.x1 > S.x + 8 && d.x0 < het) het = Math.max(d.x0, S.x); if (het > S.x + 7.2) { S.doan.push({ x0: S.x + 5, x1: Math.min(het, S.x + 34), k: 'b', tr: S.tranh, chim: 0, cuu: S.t }); ev('thabe', {}); }
    }
    function catNen(x) { // hết trùm: cắt phần đường trống phía xa rồi dựng tiếp
      x = Math.ceil(x / 4) * 4; if (S.xSinh <= x) return; /* chỗ nối rơi đúng phách nhạc */ S.doan = S.doan.filter(d => d.x0 < x); for (const d of S.doan) if (d.x1 > x) d.x1 = x; S.hat = S.hat.filter(h => h.x < x); S.vat = S.vat.filter(e => e.xm < x); S.be = S.be.filter(d => d.x0 < x); for (const d of S.be) if (d.x1 > x) d.x1 = x; S.xSinh = x; const m = S.moc[S.moc.length - 1]; if (m.x > x) { m.x = x; m.sec = null; } while (S.hang.length && (S.hang[0][0] === '@' || S.hang[0][0] === '&')) S.hang.shift();
    }
    function boong(e) { e.c = 1; e.tC = S.t; S.dem.chieng++; let n = 0; ev('chieng', { x: e.x, y: 1.4 }); for (const q of S.vat) if (!q.c && LOAI[q.k].vo && q.x > S.x - 2 && q.x < S.x + 26) { giet(q, 'chieng', 20); n++; } S.diem += 50 + n * 10; }
    function trungTrum(e, cach) { // trùm vồ (mèo, thầy đồ cóc) chỉ dính đòn lúc cúi đầu xuống đường
      e.c = 1; e.tC = S.t; e.cach = cach; lien(3); const d = cong(150), c = S.trum; if (!c || c.xong) return; c.dau = (c.dau || 0) + 1; c.tDau = S.t; ev(c.k === 'coc' ? 'cocdau' : 'meodau', { x: e.x, y: 1.6, d, lan: c.dau });
      if (c.dau >= c.max) { c.xong = 1; c.tXong = S.t; S.diem += 1000; S.dem[c.k] = (S.dem[c.k] || 0) + 1; for (const q of S.vat) if ((LOAI[q.k].tru || LOAI[q.k].ho || q.k === 'U' || q.k === 'I') && !q.c) { q.c = 1; q.an = !(q.ha > .3); q.tC = S.t; } if (!S.sao) catNen(S.x + 44); ev(c.k + 'thua', { d: 1000 }); }
    }
    function nhat(l) { if (l === 'non' && S.non) l = 'ot'; if (l === 'non') S.non = true; else if (l === 'ot') S.ot = 6.5; else S.banh = 8; lien(1); ev('nhat', { loai: l, d: cong(20) }); }
    function don() { S.don = S.x; const c = S.x - 24; S.vat = S.vat.filter(e => e.xm > c); S.hat = S.hat.filter(h => !h.an && h.x > S.x - 9); S.trungRoi = S.trungRoi.filter(q => !q.c); S.doan = S.doan.filter(d => d.x1 > c - 30); S.be = S.be.filter(d => d.x1 > c); while (S.moc.length > 1 && S.moc[1].x < c - 60) S.moc.shift(); }

    // ---- cáo già. Từ sau lưng: chồm qua đầu (đừng nhảy) hoặc rạp mình lướt sát đất (nhảy). Trước mặt: lao húc, ném chum, chui đất trồi lên.
    //      Trứng ném lúc cáo còn tỉnh bị đuôi gạt đi. Hết một tràng chiêu cáo thở dốc ('ho'): đó là lúc đánh được. Đạp trúng đầu lúc cáo lao húc cũng tính.
    const boc01 = c => { c.s = (c.s * 16807) % 2147483647; return c.s / 2147483647; }, pha = c => c.mau <= 1 ? 2 : c.mau <= 3 ? 1 : 0;
    const vaoCao = (c, tt, k) => { c.tt = tt; c.t = 0; c.trung = false; if (k) ev(k); };
    function moCao(bat) { const c = S.trum; vaoCao(c, 'ho', 'caoho'); c.y = 0; c.bat = bat || 0; }
    function chonSau(c) { // cáo đang ở sau lưng: chọn chiêu kế tiếp
      c.nhu = boc01(c) < .18 + pha(c) * .14; const v = !c.truoc || boc01(c) < (c.truoc === 'lay' ? .35 : .65); if (v) { c.truoc = 'lay'; vaoCao(c, 'lay', 'caolay'); } else { c.truoc = 'rap'; vaoCao(c, 'rap', 'caorap'); } }
    function chonTruoc(c) { // cáo đang ở phía trước mặt
      if (c.con <= 0) { moCao(); return; } c.con--; const ds = ['lao', 'nem', 'chui'].filter(k => k !== c.mat2), k = c.mat2 === undefined ? 'lao' : ds[Math.floor(boc01(c) * ds.length)]; c.mat2 = k; if (k === 'nem') { c.n = 3 + pha(c); vaoCao(c, 'nem', 'caonem'); } else vaoCao(c, k, k === 'lao' ? 'caolao' : 'caochui'); }
    function buocCao(dt) {
      const c = S.trum; c.t += dt; let r = c.r; /* khoảng cách tới gà */ const nhanh = 1 + pha(c) * .12 + Math.min(.2, c.vong * .08), dich = (den, k) => { r += (den - r) * Math.min(1, dt * k); };
      if (c.tt === 'duoi') { c.y = 0; dich(-3.5, 2.6); if (c.t > .80 / nhanh && r > -5) chonSau(c); }
      else if (c.tt === 'lay') { r -= dt * .6; if (c.t > .62 / nhanh) { if (c.nhu) { c.nhu = false; c.truoc = 'rap'; vaoCao(c, 'rap', 'caorap'); } else { vaoCao(c, 'vo', 'caovo'); c.r0 = r; } } }
      else if (c.tt === 'vo') { const T = .98, u = Math.min(1, c.t / T); r = c.r0 + (9.5 - c.r0) * u; c.y = Math.sin(Math.PI * u) * 3.3; if (u >= 1) { c.y = 0; vaoCao(c, 'quay', 'caocham'); } }
      else if (c.tt === 'rap') { dich(-4.2, 3); if (c.t > .70 / nhanh) { vaoCao(c, 'luot', 'caoluot'); c.r0 = r; } }
      else if (c.tt === 'luot') { const u = Math.min(1, c.t / .92); r = c.r0 + (10 - c.r0) * u; if (u >= 1) vaoCao(c, 'quay'); }
      else if (c.tt === 'quay') { dich(10.5, 2); if (c.t > .34 / nhanh) chonTruoc(c); }
      else if (c.tt === 'lao') { r -= dt * 16.2 * nhanh; if (r < -7) { if (pha(c) > 0 && boc01(c) < .5) { c.truoc = 'rap'; vaoCao(c, 'rap', 'caorap'); } else vaoCao(c, 'duoi'); } } // từ mạng thứ ba: húc trượt thì quay lại quét chân ngay
      else if (c.tt === 'nem') { dich(11.5, 3); const buoc = .44 + .05 * (2 - pha(c)); if (c.n > 0 && c.t > .42) { c.t -= buoc; c.n--; c.vung = S.t; const cao = pha(c) > 0 && c.caoTruoc !== 1 && boc01(c) < .5, D = r / 1.5; c.caoTruoc = cao ? 1 : 0; S.vat.push({ k: cao ? 'J' : 'N', x: S.x + r, xm: S.x + D, y: 0, c: 0, tr: S.tranh, kieu: Math.floor(boc01(c) * 6), qua: false }); ev('caovung'); } else if (c.n <= 0 && c.t > .75) vaoCao(c, 'quay'); }
      else if (c.tt === 'chui') { if (c.t < .4) { dich(9.5, 3); c.y = -3.4 * (c.t / .4) * (c.t / .4) + 1.6 * Math.sin(Math.PI * c.t / .4) * .5; c.r0 = r; } else { const u = Math.min(1, (c.t - .4) / (.86 / nhanh)); c.y = -3.4; r = c.r0 + (3.6 - c.r0) * u; if (u >= 1) vaoCao(c, 'troi', 'caotroi'); } }
      else if (c.tt === 'troi') { r -= dt * 6.6; c.y = c.t < .16 ? -3.4 + 2.85 * c.t / .16 : c.t < .72 ? -.55 : -.55 - 10 * (c.t - .72); if (c.t > 1.05) { r = -9; vaoCao(c, 'duoi'); } } // nhô nửa mình lên ngoạm: nhảy qua hoặc lao qua
      else if (c.tt === 'ho') { if (c.bat > 0) { c.bat -= dt; r += dt * 13; } else r -= dt * (r > 3.2 ? 8.5 : 3.5); if (r < -2.6) { c.lan++; c.con = 2 + pha(c); c.vo2 = 0; if (c.lan >= 8) { c.xong = 1; c.tt = 'bo'; if (!S.sao) catNen(S.x + 38); ev('caobo'); } else vaoCao(c, 'duoi'); } }
      else if (c.tt === 'choang') { r -= dt * 8; if (c.t > .9) { c.t = 0; if (c.mau <= 0) { c.xong = 1; c.tt = 'thua'; S.diem += 1000; S.dem.cao = (S.dem.cao || 0) + 1; if (!S.sao) catNen(S.x + 38); ev('caothua', { d: 1000 }); } else { c.con = 2 + pha(c); c.vo2 = 0; vaoCao(c, 'duoi'); r = Math.min(r, -7); } } }
      if (S.lao > 0 && r < 0 && (c.tt === 'duoi' || c.tt === 'lay' || c.tt === 'rap')) r -= dt * 6; // gà lao vọt lên bỏ cáo lại phía sau
      c.r = r; c.x = S.x + r;
      const dang = c.tt === 'vo' || c.tt === 'lao' || c.tt === 'luot' || c.tt === 'troi', ho = c.tt === 'ho'; if (!dang && !ho) return;
      const [ha, hb, hw] = hop(), b = c.y + (c.tt === 'luot' ? .95 : 1.42), a = c.y + (c.tt === 'vo' ? .15 : 0);
      if (S.ot > 0 && r > 0 && r < 4) { if (ho) { danhCao('lua'); return; } if (c.tt === 'lao' && !c.vo2) { c.vo2 = 1; moCao(.25); return; } }
      if (Math.abs(r) < .95 + hw && ha < b && hb > a && !c.trung) {
        const tu = !S.dat && S.vy <= .5 && S.y > b - .75;
        if (S.vang > 0 || S.lon > 0) { if (ho || c.tt === 'lao') danhCao('huc'); } else if (ho) { if (S.lao > 0) danhCao('huc'); else if (tu) { S.dem.dap++; danhCao('dap'); nay(S.giu ? PH.nayTo : PH.nay * 1.1, S.giu ? PH.gNayTo : PH.gNay, b); } }
        else if (c.tt === 'lao' && S.lao > 0) { S.lao = 0; S.mien = Math.max(S.mien, .5); moCao(.32); ev('dungdau', { x: S.x + r * .5, y: S.y + .6 }); } // hai bên húc nhau: cáo hụt hơi trước
        else if (tu && c.tt === 'lao') { S.dem.dap++; danhCao('dap'); nay(S.giu ? PH.nayTo : PH.nay * 1.1, S.giu ? PH.gNayTo : PH.gNay, b); } else if (dau(null, 'cao')) c.trung = true;
      }
    }
    function danhCao(cach) { const c = S.trum; if (c.tt === 'choang' || c.xong) return; c.trung = true; c.mau--; c.tt = 'choang'; c.t = 0; c.y = 0; lien(3); ev('caodau', { d: cong(200), x: c.x, y: 1.6, mau: c.mau, cach }); }

    const moi = G.trumMoi(S, { ev, dau, nay, lien, cong, hop, catNen, boc01, PH });
    S.tong = () => Math.floor(S.diem + S.x);
    if (o.mau) { S.hang = o.mau.slice(); } S.sinh(95); return S;
  };
  if (typeof module !== 'undefined') module.exports = G;
})();
