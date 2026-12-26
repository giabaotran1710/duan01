/* Gà năng động - nhạc và tiếng động, tổng hợp hoàn toàn tại chỗ (không tệp âm thanh, chơi được khi mất mạng).
 * Nhạc cụ được "ghi" sẵn thành mẫu lúc mở game: đàn tranh, đàn bầu, sáo, kèn bầu, trống cái, trống con, mõ, phách, chập choã, chiêng.
 * Bản nhạc bám theo quãng đường gà chạy: 4 mét là một phách, nên nhảy đúng cột là đúng nhịp.
 */
(function () {
  'use strict';
  const LUONG_PHU = typeof window === 'undefined' && typeof self !== 'undefined' && typeof importScripts === 'function', G = LUONG_PHU ? {} : window.GND, SR = 32000, PI = Math.PI, sin = Math.sin, exp = Math.exp, min = Math.min, max = Math.max, abs = Math.abs;
  const mang = T => new Float32Array(Math.ceil(T * SR));
  const chuan = (a, dinh) => { let m = 1e-6; for (let i = 0; i < a.length; i++) m = max(m, abs(a[i])); const k = (dinh || .92) / m, n = a.length, f = min(n, Math.floor(SR * .012)); for (let i = 0; i < n; i++) a[i] *= k * (i > n - f ? (n - i) / f : 1); return a; };
  const nhieu = (() => { let s = 1; return () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }; })();
  const noi = (d, t) => { if (t <= d[0][0]) return d[0]; for (let i = 1; i < d.length; i++) if (t < d[i][0]) { const a = d[i - 1], b = d[i], u = (t - a[0]) / (b[0] - a[0]); return a.map((v, j) => v + (b[j] - v) * u); } return d[d.length - 1]; };
  // bộ lọc cộng hưởng đổi tần số theo thời gian
  const loc = () => { let l = 0, b = 0; return (x, f, q) => { const k = 2 * sin(PI * min(.24, f / SR)); l += k * b; const h = x - l - b / q; b += k * h; return b; }; };

  // ------------------------------------------------------------------ nhạc cụ
  function dayGay(f, T, sang) { // Karplus-Strong
    const a = mang(T), L = SR / f - .5, n = Math.floor(L), fr = L - n, d = new Float32Array(n + 1); let lp = 0; for (let i = 0; i <= n; i++) { const x = nhieu(); lp += (x - lp) * sang; d[i] = lp - .6 * (i > n * .13 ? d[Math.floor(i - n * .13)] : 0); }
    let p = 0, tr = 0, ap = 0, apx = 0; const giam = Math.pow(.001, 1 / (f * T * 1.15)), c = (1 - fr) / (1 + fr); for (let i = 0; i < a.length; i++) { const x = d[p], y = giam * (.5 * x + .5 * tr); tr = x; const z = c * y + apx - c * ap; apx = y; ap = z; d[p] = z; p = p >= n ? 0 : p + 1; a[i] = x * min(1, i / 24); } chuan(a, 1); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 3.4); return chuan(a, .9); // nén cú gảy để phần ngân nghe rõ trên loa điện thoại
  }
  function congHuong(f, T, hoa, o) { // cộng hài: hoa = [[tỉ số, biên độ, thời gian tắt]...]
    const a = mang(T); o = o || {}; for (const [r, b, t] of hoa) { let ph = nhieu(), w = 2 * PI * f * r / SR; if (f * r > SR * .45) continue; for (let i = 0; i < a.length; i++) { const s = i / SR, vib = o.rung ? 1 + o.rung * sin(2 * PI * (o.nhip || 5.4) * s) * min(1, max(0, s - (o.cho || .2)) * 4) : 1, truot = o.truot ? 1 + o.truot * exp(-s / .035) : 1; ph += w * vib * truot; a[i] += sin(ph) * b * exp(-s / t); } }
    for (let i = 0; i < a.length; i++) { const s = i / SR; a[i] *= min(1, s / (o.vao || .004)); if (o.giu) a[i] *= min(1, (T - s) / .08); } return a;
  }
  function trong(f0, f1, tau, tat, T, on, da) { const a = mang(T); let ph = 0, lp = 0; for (let i = 0; i < a.length; i++) { const s = i / SR, f = f1 + (f0 - f1) * exp(-s / tau); ph += 2 * PI * f / SR; lp += (nhieu() - lp) * .35; a[i] = (sin(ph) + .35 * sin(ph * 1.59 + .4) * exp(-s / (tat * .3))) * exp(-s / tat) + lp * on * exp(-s / .012) + (da ? da * (sin(2 * PI * f1 * 4.7 * s) + .7 * sin(2 * PI * f1 * 7.3 * s)) * exp(-s / .055) : 0); a[i] = Math.tanh(a[i] * 1.6); } return chuan(a, .95); }
  function go(ds, on, T) { const a = mang(T); for (const [f, b, t] of ds) for (let i = 0; i < a.length; i++) a[i] += sin(2 * PI * f * i / SR) * b * exp(-i / SR / t); for (let i = 0; i < a.length; i++) a[i] += nhieu() * on * exp(-i / SR / .003); return chuan(a, .9); }
  function kimLoai(T, tat, cao) { const a = mang(T), f = [205, 304, 369, 522, 540, 800].map(v => v * 1.7); let h1 = 0, x1 = 0; for (let i = 0; i < a.length; i++) { let x = 0; for (const q of f) x += ((i * q / SR) % 1 < .5 ? 1 : -1); x = x / 6 + nhieu() * .8; const y = cao * (h1 + x - x1); x1 = x; h1 = y; a[i] = y * exp(-i / SR / tat) * min(1, i / 30); } return chuan(a, .8); }
  // giọng con vật: dây thanh răng cưa + ba cộng hưởng. f0: [[t, Hz]], fm: [[t, F1, F2, F3]], bd: [[t, biên độ]], khan: độ khàn
  function giong(T, f0, fm, bd, khan, o) { const a = mang(T), l1 = loc(), l2 = loc(), l3 = loc(); let ph = 0, lp = 0; o = o || {}; for (let i = 0; i < a.length; i++) { const s = i / SR, f = noi(f0, s)[1] * (1 + (o.run || 0) * sin(2 * PI * (o.nhip || 28) * s)), m = noi(fm, s), v = noi(bd, s)[1]; ph += f / SR; const c = ph % 1; let x = (c < .62 ? c / .62 : (1 - c) / .38) * 2 - 1; x = x * (1 - khan) + nhieu() * khan; if (o.dap) x *= .55 + .45 * sin(2 * PI * o.dap * s); lp += (x - lp) * .8; a[i] = (l1(lp, m[1], 5) + .7 * l2(lp, m[2], 7) + .4 * l3(lp, m[3], 8)) * v; } return chuan(a, .9); }
  function gio(T, tu, den, q, bd) { const a = mang(T), l = loc(); for (let i = 0; i < a.length; i++) { const s = i / SR; a[i] = l(nhieu(), tu + (den - tu) * s / T, q) * noi(bd, s)[1]; } return chuan(a, .8); }
  function vo(T, n, f0, f1, tat) { const a = mang(T); for (let k = 0; k < n; k++) { const f = f0 + (f1 - f0) * Math.pow((nhieu() + 1) / 2, 1.4), t0 = (k ? (nhieu() + 1) / 2 : 0) * T * .32, b = 1 - k / n * .6, t = tat * (.5 + (nhieu() + 1) / 2), i0 = Math.floor(t0 * SR); for (let i = i0; i < a.length; i++) { const s = (i - i0) / SR; if (s > t * 7) break; a[i] += sin(2 * PI * f * s) * b * exp(-s / t); } } for (let i = 0; i < min(a.length, SR * .05); i++) a[i] += nhieu() * 2.2 * exp(-i / SR / .009); return chuan(a, .9); }
  const ghep = (...ds) => { let n = 0; for (const [a, t] of ds) n = max(n, Math.floor(t * SR) + a.length); const o = new Float32Array(n); for (const [a, t, g] of ds) { const i0 = Math.floor(t * SR); for (let i = 0; i < a.length; i++) o[i0 + i] += a[i] * (g === undefined ? 1 : g); } return chuan(o, .92); };

  // danh sách mẫu: [tên, cao độ gốc (midi, 0 nếu không có), hàm tạo]
  const F = m => 440 * Math.pow(2, (m - 69) / 12);
  const MAU = [
    ['vang', 0, () => { const L = 43200, a = new Float32Array(L * 2); for (let i = 0; i < L * 2; i++) a[i] = nhieu() * Math.pow(1 - i % L / L, 3.2) * .5; return a; }], // tiếng vang sân đình: hai tai nối tiếp nhau
    ['tranh0', 57, () => dayGay(F(57), 1.7, .62)], ['tranh1', 69, () => dayGay(F(69), 1.5, .72)], ['tranh2', 81, () => dayGay(F(81), 1.1, .85)],
    ['bau', 69, () => chuan(congHuong(F(69), 2.4, [[1, 1, .95], [2, .42, .6], [3, .20, .4], [4, .10, .25], [5, .05, .2]], { vao: .012, rung: .006, nhip: 5.0, cho: .35, truot: -.03 }))],
    ['sao0', 74, () => { const a = congHuong(F(74), 1.7, [[1, 1, 9], [2, .20, 9], [3, .10, 9], [4, .03, 9]], { vao: .045, rung: .008, nhip: 5.4, cho: .16, giu: 1, truot: -.02 }), l = loc(); for (let i = 0; i < a.length; i++) { const s = i / SR; a[i] += l(nhieu(), F(74) * 1.02, 6) * (.05 + .22 * exp(-s / .035)) * min(1, (1.7 - s) / .1); } return chuan(a, .85); }],
    ['ken', 69, () => { const h = []; for (let k = 1; k < 17; k++) { const f = F(69) * k, g = Math.pow(k, -.35) * (1.2 * exp(-Math.pow((f - 1250) / 620, 2)) + .9 * exp(-Math.pow((f - 2900) / 900, 2)) + .22); h.push([k, g, 9]); } return chuan(congHuong(F(69), 1.3, h, { vao: .022, rung: .010, nhip: 6.0, cho: .14, giu: 1, truot: -.045 }), .8); }],
    ['tram', 45, () => chuan(congHuong(F(45), .95, [[1, .62, .34], [2, .95, .26], [3, .85, .20], [4, .6, .15], [5, .42, .11], [6, .30, .08], [8, .16, .05]], { vao: .003 }))],
    ['cai', 0, () => trong(150, 61, .045, .30, .85, 1.2, .55)], ['con', 0, () => trong(300, 172, .028, .13, .42, 1.0, .30)], ['cac', 0, () => go([[920, 1, .016], [1730, .8, .010], [2600, .4, .006]], .9, .09)],
    ['mo', 0, () => go([[610, 1, .045], [1385, .35, .018]], .3, .2)], ['mo2', 0, () => go([[820, 1, .036], [1840, .35, .014]], .3, .16)], ['phach', 0, () => go([[1950, 1, .013], [3120, .6, .008]], .5, .06)],
    ['chap', 0, () => kimLoai(.55, .13, .86)], ['chapdai', 0, () => kimLoai(1.6, .5, .84)],
    ['chieng', 0, () => { const a = congHuong(98, 4.2, [[1, 1, 2.2], [1.006, .6, 1.9], [1.49, .55, 1.4], [2.01, .6, 1.2], [2.44, .35, .9], [2.98, .32, .7], [3.76, .22, .5], [4.62, .16, .35], [5.9, .10, .2]], { vao: .006 }); return chuan(a, .95); }],
    // con vật
    ['gay', 0, () => ghep([giong(.17, [[0, 430], [.05, 620], [.17, 560]], [[0, 900, 1500, 2900], [.17, 1100, 1700, 3000]], [[0, 0], [.02, 1], [.13, .9], [.17, 0]], .10), 0, .8], [giong(.17, [[0, 560], [.07, 760], [.17, 700]], [[0, 1000, 1600, 3000], [.17, 1250, 1900, 3100]], [[0, 0], [.02, 1], [.13, .9], [.17, 0]], .10), .21, .9], [giong(.34, [[0, 720], [.10, 980], [.34, 930]], [[0, 1200, 1900, 3200], [.34, 1400, 2100, 3300]], [[0, 0], [.03, 1], [.28, 1], [.34, 0]], .12), .42, 1], [giong(1.05, [[0, 900], [.10, 1010], [.45, 940], [.8, 760], [1.05, 560]], [[0, 1350, 2100, 3300], [.6, 1150, 1800, 3100], [1.05, 750, 1300, 2700]], [[0, 0], [.04, 1], [.55, .95], [1.05, 0]], .13, { run: .012 }), .80, 1])],
    ['cuc', 0, () => giong(.10, [[0, 330], [.03, 420], [.10, 210]], [[0, 700, 1300, 2600], [.10, 520, 1100, 2400]], [[0, 0], [.008, 1], [.05, .7], [.10, 0]], .14)],
    ['tac', 0, () => giong(.22, [[0, 480], [.05, 760], [.22, 430]], [[0, 900, 1700, 3000], [.06, 1250, 2100, 3200], [.22, 800, 1400, 2800]], [[0, 0], [.012, 1], [.12, .8], [.22, 0]], .16)],
    ['quac', 0, () => giong(.42, [[0, 520], [.06, 1080], [.20, 900], [.42, 420]], [[0, 1000, 1900, 3300], [.10, 1500, 2500, 3600], [.42, 800, 1500, 2800]], [[0, 0], [.01, 1], [.24, .9], [.42, 0]], .30, { run: .05, nhip: 36 })],
    ['chit', 0, () => { const a = mang(.13); let p = 0; for (let i = 0; i < a.length; i++) { const s = i / SR, f = 2300 + 1500 * sin(PI * min(1, s / .06)); p += 2 * PI * f / SR; a[i] = (sin(p) + .3 * sin(2 * p)) * sin(PI * min(1, s / .12)); } return chuan(a, .7); }],
    ['oap', 0, () => ghep([giong(.13, [[0, 120], [.13, 150]], [[0, 420, 900, 2200], [.13, 620, 1200, 2300]], [[0, 0], [.02, 1], [.13, 0]], .15, { dap: 62 }), 0, .8], [giong(.26, [[0, 150], [.10, 230], [.26, 170]], [[0, 560, 1000, 2300], [.10, 950, 1500, 2500], [.26, 600, 1100, 2200]], [[0, 0], [.03, 1], [.16, .9], [.26, 0]], .14, { dap: 70 }), .11, 1])],
    ['meo', 0, () => giong(.95, [[0, 470], [.18, 690], [.5, 640], [.95, 400]], [[0, 320, 2300, 3200], [.2, 700, 1900, 3000], [.45, 1050, 1500, 2900], [.95, 480, 900, 2600]], [[0, 0], [.06, .7], [.35, 1], [.95, 0]], .10, { run: .012, nhip: 7 })],
    ['gu', 0, () => giong(1.1, [[0, 95], [.4, 122], [1.1, 78]], [[0, 300, 800, 2200], [.4, 520, 1200, 2300], [1.1, 280, 700, 2000]], [[0, 0], [.15, 1], [.7, .9], [1.1, 0]], .42, { dap: 27 })],
    ['cao', 0, () => ghep([giong(.16, [[0, 620], [.05, 1050], [.16, 640]], [[0, 800, 1900, 3000], [.16, 1000, 1700, 2900]], [[0, 0], [.015, 1], [.16, 0]], .22), 0, 1], [giong(.24, [[0, 700], [.06, 1200], [.24, 560]], [[0, 900, 2000, 3100], [.24, 800, 1500, 2800]], [[0, 0], [.015, 1], [.24, 0]], .25), .17, 1])],
    ['ut', 0, () => ghep([giong(.15, [[0, 130], [.15, 105]], [[0, 420, 1050, 2300], [.15, 600, 1300, 2400]], [[0, 0], [.02, 1], [.15, 0]], .38, { dap: 48 }), 0, 1], [giong(.24, [[0, 150], [.08, 230], [.24, 130]], [[0, 520, 1500, 2500], [.24, 420, 1000, 2300]], [[0, 0], [.02, 1], [.24, 0]], .34, { dap: 52 }), .17, 1])],
    ['quaqua', 0, () => giong(.26, [[0, 420], [.05, 520], [.26, 360]], [[0, 900, 1500, 2700], [.26, 800, 1400, 2600]], [[0, 0], [.02, 1], [.18, .8], [.26, 0]], .48, { dap: 80 })],
    ['rong', 0, () => ghep([giong(2.0, [[0, 58], [.4, 96], [1.2, 82], [2.0, 48]], [[0, 260, 700, 1700], [.5, 560, 1250, 2300], [2.0, 230, 600, 1600]], [[0, 0], [.25, 1], [1.2, .9], [2.0, 0]], .36, { dap: 21, run: .03, nhip: 11 }), 0, 1], [gio(1.8, 300, 900, 1.6, [[0, 0], [.4, 1], [1.8, 0]]), 0, .35])],
    ['cuhu', 0, () => { const a = congHuong(300, 1.15, [[1, 1, 9], [2, .16, 9], [3, .06, 9]], { vao: .05, rung: .02, nhip: 6, cho: .1 }), l = loc(); for (let i = 0; i < a.length; i++) { const s = i / SR, b = s < .22 ? sin(PI * s / .22) * .8 : s < .34 ? 0 : sin(PI * min(1, (s - .34) / .8)); a[i] = (a[i] + l(nhieu(), 340, 5) * .22) * b; } return chuan(a, .9); }], // cú rúc hai tiếng
    ['cukeu', 0, () => giong(.55, [[0, 900], [.08, 1650], [.35, 1480], [.55, 900]], [[0, 1500, 2700, 3900], [.2, 1900, 3100, 4200], [.55, 1300, 2400, 3600]], [[0, 0], [.02, 1], [.32, .9], [.55, 0]], .46, { run: .06, nhip: 31 })],
    ['gam', 0, () => ghep([giong(1.15, [[0, 78], [.22, 138], [.7, 112], [1.15, 62]], [[0, 320, 760, 2000], [.25, 680, 1180, 2400], [1.15, 280, 700, 1900]], [[0, 0], [.07, 1], [.7, .9], [1.15, 0]], .40, { dap: 33 }), 0, 1], [gio(1.0, 260, 620, 1.2, [[0, 0], [.12, 1], [1.0, 0]]), 0, .4])],
    ['hu', 0, () => { const a = giong(1.35, [[0, 330], [.30, 640], [.85, 610], [1.35, 360]], [[0, 420, 900, 2300], [.35, 700, 1150, 2500], [1.35, 420, 850, 2300]], [[0, 0], [.12, 1], [.95, .85], [1.35, 0]], .10, { run: .010, nhip: 6 }); return a; }],
    ['ret', 0, () => { const a = mang(.75), l = loc(); for (let i = 0; i < a.length; i++) { const s = i / SR, d = 34 + 26 * sin(PI * s / .75), c = Math.pow(max(0, sin(2 * PI * d * s)), 6); a[i] = l(nhieu(), 2100 + 900 * sin(s * 19), 2.6) * (.18 + c) * sin(PI * min(1, s / .75)); } return ghep([chuan(a, .9), 0, 1], [giong(.7, [[0, 150], [.2, 240], [.7, 110]], [[0, 700, 1700, 3000], [.7, 500, 1300, 2700]], [[0, 0], [.05, 1], [.7, 0]], .55, { dap: 46 }), 0, .7]); }], // rết nghiến càng, lách cách trăm chân
    // tiếng động
    ['canh', 0, () => ghep([gio(.13, 500, 1300, 1.3, [[0, 0], [.03, 1], [.13, 0]]), 0, 1], [gio(.12, 420, 1000, 1.3, [[0, 0], [.03, .8], [.12, 0]]), .09, .6])],
    ['vut', 0, () => gio(.24, 700, 3600, 2.4, [[0, 0], [.12, 1], [.24, 0]])], ['lao', 0, () => gio(.42, 2600, 480, 2.0, [[0, 0], [.05, 1], [.42, .1]])],
    ['quet', 0, () => gio(.42, 1500, 900, .9, [[0, 0], [.03, 1], [.26, .7], [.42, 0]])], ['xoe', 0, () => gio(.5, 380, 760, 1.4, [[0, 0], [.08, 1], [.5, 0]])],
    ['voChum', 0, () => ghep([vo(.62, 26, 900, 5200, .035), 0, 1], [trong(260, 120, .02, .06, .2, 1), 0, .5])], ['voTrung', 0, () => ghep([go([[1500, 1, .008], [2600, .8, .006]], 1.4, .06), 0, .8], [gio(.12, 900, 300, 1.2, [[0, 1], [.12, 0]]), .012, .6])],
    ['ram', 0, () => ghep([trong(170, 42, .06, .30, .9, 1.2), 0, 1], [gio(.5, 900, 160, .8, [[0, 1], [.5, 0]]), 0, .5])], ['tom', 0, () => ghep([gio(.5, 500, 1700, .9, [[0, 1], [.08, .8], [.5, 0]]), 0, 1], [trong(260, 90, .05, .12, .3, .3), 0, .6])],
    ['lua', 0, () => gio(.9, 420, 1500, .8, [[0, 0], [.08, 1], [.5, .8], [.9, 0]])], ['phao', 0, () => { const a = mang(.8); for (let k = 0; k < 15; k++) { const i0 = Math.floor((k * .045 + (nhieu() + 1) * .012) * SR), t = .010 + (nhieu() + 1) * .006; for (let i = i0; i < min(a.length, i0 + SR * .08); i++) a[i] += nhieu() * exp(-(i - i0) / SR / t) * (.6 + (nhieu() + 1) * .2); } return chuan(a, .85); }],
    ['xe', 0, () => { const a = mang(.62), l = loc(); for (let i = 0; i < a.length; i++) { const s = i / SR, r = sin(s * 760 + sin(s * 171) * 3) > .1 ? 1 : .25; a[i] = l(nhieu(), 1700 + 2200 * s / .62, .9) * r * sin(PI * min(1, s / .62)); } return chuan(a, .85); }],
    ['dau', 0, () => ghep([trong(210, 78, .03, .10, .35, 1.4), 0, 1], [go([[420, .7, .02]], .8, .06), 0, .6])], ['chamDat', 0, () => trong(180, 90, .02, .05, .14, .8)], ['go1', 0, () => go([[480, 1, .03], [1180, .3, .012]], .5, .12)],
  ];

  // ------------------------------------------------------------------ mười bản nhạc (bậc trong thang năm âm, mỗi số là nửa phách, '.' là ngân)
  const BAC = [0, 2, 5, 7, 9], NAM = [0, 3, 5, 7, 10];
  const D = s => s.trim().split(/\s+/).map(v => v === '.' ? null : +v);
  const BAI = [
    { // 1. Gà đàn: đàn tranh và sáo, thong thả buổi sớm
      goc: 72, thang: BAC, dan: 'tranh', phu: 'sao',
      gd: D(`3 . 4 . 5 . 4 3   2 . 3 . 4 . . .   3 4 3 2 0 . 2 3   1 . . . 0 1 2 .   3 . 4 . 5 . 6 5   7 . 6 5 4 . . .   5 4 3 4 2 . 3 2   0 . . . . . . .
             5 5 4 5 7 . 5 .   6 5 4 3 4 . . .   4 4 3 4 5 . 3 .   2 3 2 1 0 . . .   5 5 4 5 7 . 8 .   9 . 8 7 6 . 5 .   7 6 5 4 3 4 5 6   5 . . . . . . .`),
      tram: [0, 2, 3, 1, 0, 2, 3, 0, 0, 1, 3, 0, 0, 3, 3, 0], trong: { cai: 'x.......x.......', con: '....x.....x.x...', cac: '..x...x.....x.x.', mo: 'x.x.x.x.x.x.x.x.' },
    },
    { // 2. Đám cưới chuột: kèn rước dâu
      goc: 67, thang: BAC, dan: 'ken', phu: 'tranh',
      gd: D(`5 5 4 5 3 . 2 3   5 . 4 3 2 . . .   3 3 2 3 1 . 0 1   2 . 3 1 0 . . .   5 5 4 5 7 . 6 7   8 . 7 6 5 . . .   6 5 4 3 4 . 2 3   5 . . 4 5 . . .
             7 . 7 5 6 . 6 4   5 . 5 3 4 . . .   3 4 5 3 4 2 3 1   2 . 1 2 0 . . .   7 . 7 5 6 . 6 4   5 6 7 8 7 . . .   8 7 6 5 6 5 4 3   5 . 5 . 5 . . .`),
      tram: [0, 2, 1, 0, 0, 3, 4, 0, 2, 0, 1, 0, 2, 0, 3, 0], trong: { cai: 'x.....x.x.......', con: '..x.x.....x.x.x.', cac: 'x...x...x...x...', chap: '....x.......x...', mo: '................' },
    },
    { // 3. Cá chép trông trăng: đàn bầu và tiếng tranh rải
      goc: 57, thang: NAM, dan: 'bau', phu: 'sao', rai: [0, 2, 3, 5, 6, 5, 3, 2],
      gd: D(`5 . . . 6 . 7 .   8 . . . 7 . 6 7   5 . . . . . 4 5   3 . . . . . . .   5 . . . 7 . 8 .   9 . . . 8 . 7 8   7 . 6 . 5 . 4 .   5 . . . . . . .
             10 . . . 9 . 8 .   9 . . 8 7 . . .   8 . . . 7 . 5 .   6 . . . . . . .   5 . 6 . 7 . 8 .   10 . . . 9 . 8 7   8 . 7 . 5 . 6 4   5 . . . . . . .`),
      tram: [0, 3, 0, 3, 0, 2, 3, 0, 0, 2, 3, 1, 0, 0, 3, 0], trong: { cai: 'x...............', con: '........x.....x.', mo: 'x.....x.....x...', phach: '....x.......x...' },
    },
    { // 4. Rồng mây: sáo cao vút trên trống trận
      goc: 62, thang: BAC, dan: 'sao', phu: 'ken', rai: [0, 3, 5, 3, 0, 3, 5, 3],
      gd: D(`5 . . 5 7 . 8 .   10 . . . 9 8 7 .   8 . . 7 5 . 7 .   5 . . . . . . .   5 . . 5 7 . 8 .   10 . . . 11 . 10 .   9 . 8 . 7 8 9 .   10 . . . . . . .
             12 . . 11 10 . 9 .   10 . . . 8 . 7 .   9 . . 8 7 . 5 .   7 . . . . . . .   5 7 8 10 9 . 8 .   7 8 9 11 10 . . .   12 . 11 10 9 . 8 7   10 . . . 10 . . .`),
      tram: [0, 0, 3, 0, 0, 3, 4, 0, 2, 0, 2, 2, 0, 2, 3, 0], trong: { cai: 'x..x..x.x..x..x.', con: '....x.......x.xx', chap: '........x.......', cac: '..x...x...x...x.' },
    },
    { // 5. Hội làng: trống lân, kèn, chập choã
      goc: 65, thang: BAC, dan: 'ken', phu: 'sao',
      gd: D(`5 . 5 6 7 . 5 .   8 . 7 6 5 . . .   6 . 6 7 5 . 4 .   3 . 4 . 5 . . .   5 . 5 6 7 . 8 .   10 . 9 8 7 . . .   8 7 6 7 5 6 4 5   5 . . . 5 . 5 .
             10 10 9 10 8 . 7 .   8 8 7 8 6 . 5 .   6 7 8 6 7 . 5 .   4 . 3 4 5 . . .   10 10 9 10 12 . 10 .   9 . 8 9 10 . . .   8 7 8 9 10 9 8 7   5 . 5 . 5 . . .`),
      tram: [0, 3, 1, 0, 0, 0, 3, 0, 0, 3, 2, 0, 0, 4, 3, 0], trong: { cai: 'x.x...x.x.x.x...', con: '...xx..x...xx.xx', chap: 'x...x...x...x.x.', cac: '..x...x...x...x.' },
    },
    { // 6. Hứng dừa: sáo và tranh, nhịp chèo đung đưa
      goc: 65, thang: BAC, dan: 'sao', phu: 'tranh', rai: [0, 2, 3, 2, 4, 3, 2, 3],
      gd: D(`3 . 4 5 7 . 5 .   4 5 4 3 2 . . .   2 . 3 4 5 . 4 3   2 3 2 0 1 . . .   3 . 4 5 7 . 8 .   9 8 7 5 7 . . .   8 . 7 5 4 . 5 4   3 . 2 . 3 . . .
             7 7 . 8 9 . 7 .   8 . 7 5 7 . . .   5 5 . 7 8 . 5 .   4 . 5 3 4 . . .   7 7 . 8 9 . 10 .   12 . 10 9 8 . 7 .   5 7 8 7 5 4 3 4   5 . . . 3 . . .`),
      tram: [0, 3, 1, 0, 0, 3, 2, 0, 0, 3, 1, 2, 0, 3, 3, 0], trong: { cai: 'x.....x...x.....', con: '....x.......x.x.', mo: 'x..x..x.x..x..x.', phach: '....x.......x...' },
    },
    { // 7. Thầy đồ Cóc: đàn tranh rón rén, mõ gõ như thước gõ bàn
      goc: 64, thang: NAM, dan: 'tranh', phu: 'bau',
      gd: D(`5 . 5 . 6 5 . 3   5 . . . 3 . 2 .   3 . 3 . 5 3 . 2   0 . . . . . . .   5 . 5 . 6 5 . 7   8 . . . 7 . 5 .   6 . 5 . 3 . 2 3   5 . . . . . . .
             8 . 8 . 10 8 . 7   8 . . . 5 . 7 .   6 . 6 . 7 6 . 5   3 . . . . . . .   2 . 3 . 5 . 6 .   7 6 5 6 7 . 8 .   10 . 8 7 6 5 3 2   0 . . . 5 . . .`),
      tram: [0, 0, 2, 0, 0, 3, 2, 0, 3, 2, 1, 0, 0, 2, 3, 0], trong: { cai: 'x.......x.x.....', cac: '..x...x...x...xx', mo: 'x..xx.x.x..xx.x.', phach: '......x.......x.' },
    },
    { // 8. Đèo tuyết: sáo và tranh lấp lánh như tuyết rơi, phách giòn
      goc: 69, thang: BAC, dan: 'sao', phu: 'tranh', rai: [5, 7, 8, 7, 9, 8, 7, 8],
      gd: D(`5 . 7 . 8 . 7 5   4 . . . 5 . . .   3 . 5 . 7 . 5 4   3 . . . . . . .   5 . 7 . 8 . 9 .   10 . 9 8 7 . . .   8 . 7 5 4 . 3 4   5 . . . . . . .
             10 . . 9 8 . 7 .   9 . . 8 7 . . .   8 . . 7 5 . 4 .   7 . . . . . . .   3 4 5 7 8 . 7 .   5 7 8 9 10 . . .   9 8 7 5 7 5 4 3   5 . . . . . . .`),
      tram: [0, 3, 2, 0, 0, 1, 3, 0, 2, 2, 1, 3, 0, 1, 3, 0], trong: { cai: 'x.......x..x....', con: '....x.......x.x.', phach: 'x.x.x.x.x.x.x.x.', cac: '..x.......x.....' },
    },
    { // 9. Núi lửa: kèn gằn trên trống dồn
      goc: 60, thang: NAM, dan: 'ken', phu: 'tranh', rai: [0, 0, 2, 0, 3, 0, 2, 1],
      gd: D(`5 . 5 6 5 . 3 .   5 . 5 6 8 . . .   7 . 6 5 6 . 5 3   2 . 3 . 5 . . .   5 . 5 6 5 . 8 .   10 . 8 7 8 . . .   7 8 7 6 5 6 5 3   5 . . 5 5 . . .
             8 . 8 . 10 . 8 7   8 . . 7 6 . . .   5 6 7 8 7 . 6 5   6 . . . . . . .   8 . 8 . 10 . 11 .   12 . 11 10 8 . . .   10 8 7 8 6 7 5 6   5 . 5 5 5 . . .`),
      tram: [0, 0, 2, 0, 0, 3, 1, 0, 3, 2, 1, 2, 0, 3, 4, 0], trong: { cai: 'x..x..x.x..x.x..', con: '..x...x...x.x.xx', chap: '....x.......x...', cac: 'x...x...x...x...' },
    },
    { // 10. Rừng đêm: đàn bầu thì thầm, mõ rón rén, sáo đáp lại từ xa
      goc: 59, thang: NAM, dan: 'bau', phu: 'sao', rai: [5, 3, 6, 3, 7, 3, 6, 5],
      gd: D(`5 . . 6 5 . 3 .   2 . . . 3 . . .   5 . . 6 7 . 8 .   7 . . . . . . .   8 . . 7 6 . 5 .   6 . . 5 3 . . .   2 . 3 . 5 . 3 2   0 . . . . . . .
             7 . . 8 10 . 8 .   7 . . . 6 . . .   5 . . 6 8 . 7 .   5 . . . . . . .   3 . 5 . 6 . 7 .   8 . 7 6 5 . . .   6 . 5 3 2 . 3 2   5 . . . . . . .`),
      tram: [0, 2, 0, 3, 0, 1, 2, 0, 3, 1, 0, 0, 2, 3, 2, 0], trong: { cai: 'x.....x.........', con: '..........x...x.', mo: 'x..x..x..x..x.x.', cac: '....x.......x...' },
    },
  ];
  const TRONG_CAT = { cai: 'x.xxx.xxx.xxx.x.', con: '..x..xx...x.xxxx', chap: 'x.x.x.x.x.x.x.x.', cac: 'x..x..x.x..x..x.' }, TRONG_TRUM = { cai: 'x.x...x.x.x...x.', con: '....x.......x...', phach: 'x.x.x.x.x.x.x.x.', cac: '......x.......x.' };

  if (LUONG_PHU) { for (const [n, g, f] of MAU) { const a = f(); self.postMessage({ n, g, a }, [a.buffer]); } self.postMessage({ xong: 1 }); self.close(); return; } // luồng phụ: tạc mẫu âm rồi gửi về

  G.taoNhac = function () {
    const N = { ctx: null, coNhac: true, coTieng: true, kieu: 'im', muc: 1, tranh: 0, trum: false, vang: false }, mau = {}, buf = {}; let ds = MAU.slice(), nhac, tieng, chinh, nen, buocKe = -1, viTri = 0, thu = 0, tThoc = 0, bacThoc = 0, moLuc = -1e9;
    try { const c = JSON.parse(localStorage.getItem('gnd_am') || '{}'); if (c.nhac === 0) N.coNhac = false; if (c.tieng === 0) N.coTieng = false; } catch (e) { /* bộ nhớ bị chặn */ }
    // tạc mẫu dần trong lúc rảnh, mỗi lần gọi làm tối đa ms mili giây
    N.chuanBi = function (ms) { const t0 = performance.now(); while (ds.length && performance.now() - t0 < ms) { const [n, g, f] = ds.shift(); mau[n] = { a: f(), g }; if (N.ctx) nap(n); } return ds.length; };
    N.nhanMau = (n, g, a) => { mau[n] = { a, g }; ds = ds.filter(m => m[0] !== n); if (N.ctx) nap(n); };
    N.luongPhu = function (url) { try { const w = new Worker(url); w.onmessage = e => { if (e.data.xong) { N.du = true; return; } N.nhanMau(e.data.n, e.data.g, e.data.a); }; w.onerror = () => { N.hong = true; }; } catch (e) { N.hong = true; } };
    const nap = n => { if (n === 'vang') return; const a = mau[n].a, b = N.ctx.createBuffer(1, a.length, SR); b.getChannelData(0).set(a); buf[n] = b; };
    N.mo = function () { // chỉ gọi trong lúc người chơi chạm (trình duyệt chặn tiếng tự phát)
      if (N.ctx) { if (N.ctx.state !== 'running') { moLuc = performance.now(); N.ctx.resume().catch(() => { }); } return; } moLuc = performance.now(); const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { N.ctx = new A({ latencyHint: 'interactive' }); } catch (e) { return; }
      const c = N.ctx; nen = c.createDynamicsCompressor(); nen.threshold.value = -14; nen.ratio.value = 5; nen.attack.value = .004; nen.release.value = .16; chinh = c.createGain(); chinh.gain.value = .9; nhac = c.createGain(); tieng = c.createGain(); nhac.gain.value = N.coNhac ? .62 : 0; tieng.gain.value = N.coTieng ? .9 : 0; nhac.connect(chinh); tieng.connect(chinh); chinh.connect(nen);
      // hãm đỉnh mềm: đòn lớn kịp lọt qua bộ nén thì bị uốn cong đầu sóng, không gãy thành tiếng rè ở loa
      const nua = c.createGain(), ham = c.createWaveShaper(), uon = new Float32Array(2049); nua.gain.value = .5; for (let i = 0; i < 2049; i++) { const x = i / 512 - 2, t = Math.abs(x), y = t < .7 ? t : .7 + .27 * Math.tanh((t - .7) / .27); uon[i] = x < 0 ? -y : y; } ham.curve = uon; nen.connect(nua); nua.connect(ham); ham.connect(c.destination);
      // vang nhẹ như sân đình
      const v = c.createConvolver(), a = (mau.vang || { a: MAU[0][2]() }).a, L = a.length / 2, ir = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) ir.getChannelData(k).set(a.subarray(k * L, k * L + L)); v.buffer = ir; const g = c.createGain(); g.gain.value = .16; nhac.connect(v); tieng.connect(v); v.connect(g); g.connect(chinh);
      for (const n in mau) nap(n); if (c.state !== 'running') c.resume().catch(() => { });
    };
    N.dat = function (k, b) { if (k === 'nhac') { N.coNhac = b; if (nhac) { nhac.gain.cancelScheduledValues(N.ctx.currentTime); nhac.gain.setTargetAtTime(b ? .62 : 0, N.ctx.currentTime, .05); } } else { N.coTieng = b; if (tieng) tieng.gain.setTargetAtTime(b ? .9 : 0, N.ctx.currentTime, .02); } try { localStorage.setItem('gnd_am', JSON.stringify({ nhac: N.coNhac ? 1 : 0, tieng: N.coTieng ? 1 : 0 })); } catch (e) { /* bỏ qua */ } };
    N.ngu = b => { if (N.ctx) { if (b) N.ctx.suspend().catch(() => { }); else N.ctx.resume().catch(() => { }); } };
    // phát một mẫu: t0 giờ phát, tl tốc độ, g độ to, dai độ dài (giây, 0 = hết mẫu), uon [[t, tỉ lệ]...]
    function phat(n, t0, tl, g, ra, dai, uon) { const b = buf[n]; if (!b || !N.ctx || (N.ctx.state !== 'running' && performance.now() - moLuc > 700)) return null; const c = N.ctx, s = c.createBufferSource(), k = c.createGain(); s.buffer = b; const t = max(c.currentTime, t0); s.playbackRate.value = tl; if (uon) { s.playbackRate.setValueAtTime(tl * uon[0][1], t); for (let i = 1; i < uon.length; i++) s.playbackRate.linearRampToValueAtTime(tl * uon[i][1], t + uon[i][0]); } k.gain.setValueAtTime(g, t); if (dai) { k.gain.setValueAtTime(g, t + dai * .8); k.gain.linearRampToValueAtTime(.0001, t + dai + .05); } s.connect(k); k.connect(ra); s.start(t); if (dai) s.stop(t + dai + .07); return s; }
    N.tieng = function (n, g, tl, cho) { if (!N.coTieng || !N.ctx) return; phat(n, N.ctx.currentTime + (cho || 0), (tl || 1), (g === undefined ? .6 : g) * (n === 'gay' ? .6 : 1), tieng); };
    N.diu = function (s, m) { if (!nhac || !N.coNhac) return; const t = N.ctx.currentTime; nhac.gain.cancelScheduledValues(t); nhac.gain.setTargetAtTime(.62 * (m === undefined ? .25 : m), t, .03); nhac.gain.setTargetAtTime(.62, t + s, .25); }; // nhạc nhường chỗ cho tiếng lớn
    const cao = (B, b) => B.goc + 12 * Math.floor(b / 5) + B.thang[((b % 5) + 5) % 5];
    function not(ten, midi, t, g, dai, ra, uon) { let n = ten; if (ten === 'tranh') n = midi < 63 ? 'tranh0' : midi < 75 ? 'tranh1' : 'tranh2'; else if (ten === 'sao') n = 'sao0'; if (!mau[n]) return; phat(n, t, Math.pow(2, (midi - mau[n].g) / 12), g, ra || nhac, dai, uon); }
    // nhặt thóc: mỗi hạt là một nốt kế tiếp trong thang của bức tranh đang chạy
    N.thoc = function () { if (!N.coTieng || !N.ctx) return; const t = N.ctx.currentTime; bacThoc = t - tThoc < .75 ? bacThoc + 1 : 0; tThoc = t; const B = BAI[N.tranh], b = bacThoc < 11 ? bacThoc : 6 + (bacThoc * 2) % 5; not('tranh', cao(B, b) + (B.goc < 64 ? 24 : 12), t, .26, 0, tieng); };
    N.reo = function (len, tu, buoc, g) { if (!N.coTieng || !N.ctx) return; const B = BAI[N.tranh], t = N.ctx.currentTime; for (let i = 0; i < len; i++) not('tranh', cao(B, tu + i) + 12, t + i * buoc, g || .3, 0, tieng); };

    function gio16(k, t, toc) { // một phần tư phách
      const cho = N.kieu === 'cho', B = BAI[N.tranh], kk = k - N.dau16, vt = ((kk % 256) + 256) % 256, o = Math.floor(vt / 16), nho = vt % 16, dau = 60 / toc / 60; void dau; const phach = 1 / toc, muc = N.vang ? 3 : cho ? 0 : N.muc;
      // giai điệu
      if (nho % 2 === 0) { const i = vt / 2, b = B.gd[i]; if (b !== null && b !== undefined) { let n = 1; while (n < 8 && B.gd[(i + n) % B.gd.length] === null) n++; const dai = n * phach / 2, m = cao(B, b), ken = B.dan === 'ken', bau = B.dan === 'bau', sao = B.dan === 'sao', g = cho ? .62 : ken ? .56 : bau ? .56 : sao ? .30 : .86, tu = B.gd[(i - 1 + B.gd.length) % B.gd.length], nhan = nho % 8 === 0 ? 1.12 : .94;
            const uon = bau ? [[0, tu !== null && tu < b ? .944 : 1.03], [.09, 1], [Math.min(dai, .4), 1.004], [Math.min(dai, .5), .994]] : ken && n > 2 ? [[0, .955], [.06, 1]] : null; if (cho) not('tranh', m, t, g, 0); else { not(B.dan, m, t, g * nhan, ken || sao ? min(dai * .92, 1.2) : 0, nhac, uon); if (muc >= 2) not(B.phu, m + (B.phu === 'sao' ? 12 : B.phu === 'tranh' ? 12 : 0), t, B.phu === 'tranh' ? .40 : B.phu === 'ken' ? .13 : .13, B.phu === 'tranh' ? 0 : min(dai * .85, 1)); if (B.dan === 'tranh' && n >= 4) for (let q = 1; q < 4; q++) not('tranh', m, t + q * phach * .25, .30, 0); } } }
      if (B.rai && nho % 2 === 0 && (!cho || nho % 4 === 0)) not('tranh', cao(B, B.rai[nho / 2] + B.tram[o]) + (B.goc < 60 ? 12 : 0), t, cho ? .28 : .30, 0);
      // bè trầm
      if (cho && nho === 0 && o % 2 === 0) { let m = cao(B, B.tram[o]); while (m > 50) m -= 12; phat('tram', t, Math.pow(2, (m - 45) / 12), .20, nhac); }
      if (!cho && (nho === 0 || nho === 6 || nho === 10 || (muc >= 2 && nho === 14))) { let m = cao(B, B.tram[o] + (nho === 10 ? 3 : 0)); while (m > 50) m -= 12; phat('tram', t, Math.pow(2, (m - 45) / 12), nho ? .13 : .18, nhac); }
      // trống phách
      const P = N.vang ? TRONG_CAT : N.trum ? TRONG_TRUM : B.trong, g0 = cho ? 0 : muc >= 2 ? .84 : .66; for (const n in P) if (P[n][nho] === 'x') { if (cho) { if (n === 'mo') phat(nho % 4 ? 'mo2' : 'mo', t, 1, nho % 8 ? .12 : .20, nhac); continue; } if (muc < 2 && n === 'chap') continue; const g = { cai: .25, con: .21, cac: .15, mo: .12, phach: .13, chap: .09 }[n] * g0 * (nho === 0 ? 1.15 : 1); phat(n === 'mo' && nho % 4 ? 'mo2' : n, t, 1, g, nhac); }
      if (!cho && nho === 0 && o % 8 === 0) phat('chieng', t, 1.0, N.vang ? .22 : .12, nhac, 1.8);
      if (!cho && nho === 0 && o % 8 === 7 && B.dan !== 'bau') for (let q = 0; q < 6; q++) not('tranh', cao(B, q + 5) + (B.goc < 64 ? 12 : 0), t + phach * (3 + q / 6), .22, 0); // vuốt dây sang câu mới
      if (N.vang && nho % 4 === 2) phat('chap', t, 1.1, .05, nhac);
    }
    N.dau16 = 0;
    // vt: vị trí nhạc (phách, liền mạch), toc: phách mỗi giây, dau: phách bắt đầu của bức tranh hiện tại
    N.chay = function (dt, vt, toc, dau) {
      if (!N.ctx || N.ctx.state !== 'running' || N.kieu === 'im') { buocKe = -1; return; } if (N.kieu === 'cho') { viTri += dt * 1.45; vt = viTri; toc = 1.45; dau = 0; } N.dau16 = Math.round((dau || 0) * 4);
      const p = vt * 4; if (buocKe < 0 || abs(buocKe - p) > 8) buocKe = Math.ceil(p); const den = p + toc * 4 * .13; let han = 0; while (buocKe < den && han++ < 12) { gio16(buocKe, N.ctx.currentTime + max(0, (buocKe - p) / (toc * 4)), toc); buocKe++; } void thu;
    };
    N.lamLai = () => { buocKe = -1; bacThoc = 0; };
    N.mau = mau; N.SR = SR; return N;
  };
})();
