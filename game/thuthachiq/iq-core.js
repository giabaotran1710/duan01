/* Thử thách IQ: máy sinh đề ngẫu nhiên + bộ kiểm đáp án duy nhất (kiểm bằng node tool/thuthachiq-gen-test.js).
   Mỗi đề là { kind, tier, ask, stem, opts, ans }. Mọi đề đều qua hàm verify của dạng đó; đề không chắc chắn có
   đúng một đáp án thì bị bỏ và sinh lại. */
(function (root) {
'use strict';

function rng(seed) {
  let a = (seed >>> 0) || 1;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  return f;
}
const eqArr = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/* =============== 1. DÃY SỐ / DÃY CHỮ =============== */
/* Các luật "người làm test hay nghĩ tới". Luật nào khớp mọi số đã cho đều phải đoán ra cùng một đáp án. */
const diffs = a => a.slice(1).map((x, i) => x - a[i]);
const isConst = a => a.length >= 2 && a.every(x => x === a[0]);
const FIT = {
  arith(a) { const d = diffs(a); return isConst(d) ? a[a.length - 1] + d[0] : null; },
  second(a) { const d = diffs(a), e = diffs(d); return e.length >= 2 && isConst(e) ? a[a.length - 1] + d[d.length - 1] + e[0] : null; },
  third(a) { const e = diffs(diffs(diffs(a))); if (e.length < 2 || !isConst(e)) return null; const d1 = diffs(a), d2 = diffs(d1); return a[a.length - 1] + d1[d1.length - 1] + d2[d2.length - 1] + e[0]; },
  geo(a) { if (a.some(x => x === 0)) return null; for (let i = 2; i < a.length; i++) if (a[i] * a[i - 2] !== a[i - 1] * a[i - 1]) return null; const p = a[a.length - 1] * a[a.length - 1] / a[a.length - 2]; return Number.isInteger(p) ? p : null; },
  lin(a) { // a[i+1] = p*a[i] + q với p, q nguyên
    for (let i = 0; i + 2 < a.length; i++) { const den = a[i + 1] - a[i]; if (den === 0) continue; const p = (a[i + 2] - a[i + 1]) / den; if (!Number.isInteger(p)) return null; const q = a[i + 1] - p * a[i]; for (let k = 0; k + 1 < a.length; k++) if (a[k + 1] !== p * a[k] + q) return null; return p * a[a.length - 1] + q; }
    return null;
  },
  fib(a) { for (let i = 2; i < a.length; i++) if (a[i] !== a[i - 1] + a[i - 2]) return null; return a[a.length - 1] + a[a.length - 2]; },
  alt2(a) { const d = diffs(a); if (d.length < 4) return null; for (let i = 2; i < d.length; i++) if (d[i] !== d[i - 2]) return null; if (d[0] === d[1]) return null; return a[a.length - 1] + d[d.length - 2]; },
  inter(a) { if (a.length < 6) return null; const ev = a.filter((_, i) => i % 2 === 0), od = a.filter((_, i) => i % 2 === 1); const n = a.length; const src = n % 2 === 0 ? ev : od; const other = n % 2 === 0 ? od : ev; if (!isConst(diffs(other))) return null; const r = FIT.arith(src); return r; },
  dgeo(a) { const d = diffs(a); if (d.length < 3 || d.some(x => x === 0)) return null; for (let i = 2; i < d.length; i++) if (d[i] * d[i - 2] !== d[i - 1] * d[i - 1]) return null; const nd = d[d.length - 1] * d[d.length - 1] / d[d.length - 2]; return Number.isInteger(nd) ? a[a.length - 1] + nd : null; },
  pow(a) { for (const e of [2, 3]) for (let s = 0; s <= 8; s++) { const c = a[0] - Math.pow(s, e); if (a.every((x, i) => x === Math.pow(s + i, e) + c)) return Math.pow(s + a.length, e) + c; } return null; }
};
function seriesPreds(a) { const out = {}; for (const k in FIT) { const p = FIT[k](a); if (p !== null && Number.isFinite(p)) out[k] = p; } return out; }

function genSeriesRule(r, t, letters) {
  const L = letters;
  const fams = [];
  if (t <= 2) fams.push('arith');
  if (t >= 1 && !L) fams.push('geo');
  if (t >= 2) fams.push('alt2', 'second');
  if (t >= 3) fams.push(L ? 'inter' : 'fib', 'inter');
  if (t >= 4 && !L) fams.push('lin', 'pow', 'dgeo', 'second');
  if (t >= 6 && !L) fams.push('third', 'linalt');
  const f = r.pick(fams);
  const n = 6;
  let a = [];
  if (f === 'arith') { const d = r.pick([2, 3, 4, 5, 6, 7, 8, 9, -3, -4, 11, 12]); const d2 = L ? r.pick([1, 2, 3, 4]) : d; let s = L ? r.int(1, 4) : r.int(1, 30); if (d2 < 0) s += 50; for (let i = 0; i < n; i++) a.push(s + i * d2); }
  else if (f === 'geo') { const k = r.pick(t <= 2 ? [2, 3] : [2, 3, 4, 5]); const s = r.int(1, t <= 2 ? 4 : 6); for (let i = 0; i < n; i++) a.push(s * Math.pow(k, i)); if (k >= 4) a = a.slice(0, 5); }
  else if (f === 'alt2') { const p = L ? r.int(2, 4) : r.int(3, 12 + t * 2), q = L ? -r.int(1, p - 1) : -r.int(1, p - 1) * (r() < .5 ? 1 : -1); let s = L ? r.int(2, 6) : r.int(5, 40); for (let i = 0; i < n + 1; i++) { a.push(s); s += i % 2 === 0 ? p : q; } a = a.slice(0, n + (L ? 0 : 1)); }
  else if (f === 'second') { const d0 = r.int(1, L ? 2 : 6), k = r.pick(L ? [1] : [1, 2, 3, -1]); let s = r.int(1, L ? 3 : 20), d = d0; for (let i = 0; i < n; i++) { a.push(s); s += d; d += k; } }
  else if (f === 'fib') { let x = r.int(1, 5), y = r.int(x, 8); a = [x, y]; while (a.length < 7) a.push(a[a.length - 1] + a[a.length - 2]); }
  else if (f === 'inter') { const s1 = L ? r.int(1, 4) : r.int(1, 20), s2 = L ? r.int(18, 26) : r.int(30, 90), d1 = L ? r.int(2, 3) : r.int(2, 9), d2 = L ? -r.int(1, 2) : -r.int(2, 9); for (let i = 0; i < 7; i++) a.push(i % 2 === 0 ? s1 + (i / 2) * d1 : s2 + ((i - 1) / 2) * d2); }
  else if (f === 'lin') { const p = r.pick([2, 3]), q = r.pick([1, -1, 2, 3, -2]); let s = r.int(1, 6); for (let i = 0; i < 6; i++) { a.push(s); s = p * s + q; } }
  else if (f === 'pow') { const e = r.pick([2, 2, 3]); const s = r.int(1, e === 3 ? 2 : 6), c = r.pick([0, 1, -1, 2, 3, -2]); for (let i = 0; i < (e === 3 ? 5 : 6); i++) a.push(Math.pow(s + i, e) + c); }
  else if (f === 'dgeo') { const k = r.pick([2, 3]); let s = r.int(1, 15), d = r.int(1, 3); for (let i = 0; i < 6; i++) { a.push(s); s += d; d *= k; } }
  else if (f === 'third') { let s = r.int(1, 10), d = r.int(1, 4), e = r.int(1, 3); const g = r.int(1, 2); for (let i = 0; i < 7; i++) { a.push(s); s += d; d += e; e += g; } }
  else if (f === 'linalt') { const p = r.pick([2, 3]), q = r.int(1, 6); let s = r.int(1, 6); for (let i = 0; i < 7; i++) { a.push(s); s = i % 2 === 0 ? s * p : s + q; } }
  const shown = a.slice(0, a.length - 1), ans = a[a.length - 1];
  return { f, shown, ans };
}
function genSeries(r, t) {
  const letters = t >= 2 && r() < .3;
  for (let tries = 0; tries < 200; tries++) {
    const { f, shown, ans } = genSeriesRule(r, t, letters);
    if (shown.length < 4) continue;
    const all = shown.concat(ans);
    if (letters && all.some(x => x < 1 || x > 26)) continue;
    if (!letters && all.some(x => Math.abs(x) > 9999 || x < -99)) continue;
    if (new Set(all).size < 3) continue;
    const preds = seriesPreds(shown);
    if (Object.values(preds).some(p => p !== ans)) continue;   // có luật khác đơn giản cho đáp án khác: bỏ
    // phương án nhiễu: lỗi hay gặp
    const last = shown[shown.length - 1], d = last - shown[shown.length - 2];
    const cand = [last + d, ans + 1, ans - 1, ans + 2, ans - 2, ans + d, ans - d, last * 2, ans + 10, ans - 10, 2 * ans - last, ans + (letters ? 3 : 4)];
    const pool = [];
    for (const c of cand) {
      if (c === ans || pool.includes(c)) continue;
      if (letters ? (c < 1 || c > 26) : (c < -99 || c > 99999)) continue;
      pool.push(c);
    }
    r.shuffle(pool);
    const nOpt = t >= 4 ? 5 : 4;
    if (pool.length < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat(pool.slice(0, nOpt - 1)));
    const q = { kind: 'series', tier: t, letters, rule: f, ask: letters ? 'Chữ cái nào tiếp theo trong dãy?' : 'Số nào tiếp theo trong dãy?', stem: { seq: shown }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifySeries(q) {
  const a = q.stem.seq, val = q.opts[q.ans];
  const preds = seriesPreds(a);
  const vals = Object.values(preds);
  if (vals.some(p => p !== val)) return false;
  // mọi phương án khác không được khớp luật nào
  for (let i = 0; i < q.opts.length; i++) if (i !== q.ans && vals.includes(q.opts[i])) return false;
  if (new Set(q.opts).size !== q.opts.length) return false;
  return true;
}

/* =============== 2. MA TRẬN HÌNH 3×3 (kiểu Raven) =============== */
const SHAPES = ['circle', 'tri', 'square', 'diamond', 'pent', 'hex', 'star', 'cross'];
const FILLS = ['w', 'g', 'b'];          // trắng, xám (sọc), đen
const SIZES = [0, 1, 2];
const ATTR = { shape: SHAPES.length, count: 5, fill: 3, size: 3, rot: 4 };
const ATTRS = ['shape', 'count', 'fill', 'size', 'rot'];
/* Luật cho từng thuộc tính trên lưới 3x3 (giá trị là chỉ số). */
function fitAttr(g) { // g[r][c], g[2][2] = null; trả về các dự đoán của mọi luật khớp
  const p = [];
  const known = (r, c) => g[r][c] !== null;
  const cells = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (known(r, c)) cells.push(g[r][c]);
  // hằng
  if (cells.every(x => x === cells[0])) p.push(cells[0]);
  // hằng theo hàng (các hàng khác nhau)
  if ([0, 1].every(r => g[r][0] === g[r][1] && g[r][1] === g[r][2]) && g[2][0] === g[2][1]) p.push(g[2][0]);
  // hằng theo cột
  if ([0, 1].every(c => g[0][c] === g[1][c] && g[1][c] === g[2][c]) && g[0][2] === g[1][2]) p.push(g[0][2]);
  // cấp số theo hàng (cùng công sai d ≠ 0 mọi hàng)
  { const d = g[0][1] - g[0][0]; if (d !== 0 && [0, 1].every(r => g[r][1] - g[r][0] === d && g[r][2] - g[r][1] === d) && g[2][1] - g[2][0] === d) p.push(g[2][1] + d); }
  // cấp số theo cột
  { const d = g[1][0] - g[0][0]; if (d !== 0 && [0, 1].every(c => g[1][c] - g[0][c] === d && g[2][c] - g[1][c] === d) && g[1][2] - g[0][2] === d) p.push(g[1][2] + d); }
  // phân bố ba giá trị (mỗi hàng là hoán vị của cùng 3 giá trị phân biệt)
  { const s = new Set(g[0]); if (s.size === 3 && [1].every(r => new Set(g[r]).size === 3 && g[r].every(x => s.has(x))) && g[2][0] !== g[2][1] && s.has(g[2][0]) && s.has(g[2][1])) { const rest = [...s].filter(x => x !== g[2][0] && x !== g[2][1]); p.push(rest[0]); } }
  // phân bố theo cột
  { const col = c => [g[0][c], g[1][c], g[2][c]]; const s = new Set(col(0)); if (s.size === 3 && new Set(col(1)).size === 3 && col(1).every(x => s.has(x)) && g[0][2] !== g[1][2] && s.has(g[0][2]) && s.has(g[1][2])) { const rest = [...s].filter(x => x !== g[0][2] && x !== g[1][2]); p.push(rest[0]); } }
  // cộng theo hàng (cột 3 = cột 1 + cột 2), chỉ cho số lượng
  return p;
}
function fitCountSum(g) { // số lượng: ô thứ 3 = tổng hai ô đầu (hoặc hiệu)
  const p = [];
  if ([0, 1].every(r => g[r][2] === g[r][0] + g[r][1])) p.push(g[2][0] + g[2][1]);
  if ([0, 1].every(r => g[r][2] === g[r][0] - g[r][1])) p.push(g[2][0] - g[2][1]);
  return p;
}
function genMatrix(r, t) {
  for (let tries = 0; tries < 400; tries++) {
    const nVar = t <= 1 ? 1 : t <= 3 ? 2 : t <= 5 ? r.pick([2, 3]) : r.pick([3, 3, 4]);
    const varying = r.shuffle(ATTRS.slice()).slice(0, nVar);
    const base = { shape: r.int(0, SHAPES.length - 1), count: r.int(0, 2), fill: r.int(0, 2), size: r.int(0, 2), rot: 0 };
    const grid = [[{}, {}, {}], [{}, {}, {}], [{}, {}, {}]];
    let usedRules = [];
    for (const at of ATTRS) {
      let rule = 'const';
      if (varying.includes(at)) {
        const opts = ['row', 'col', 'prog', 'dist'];
        if (t >= 3) opts.push('dist', 'dist');
        if (at === 'count' && t >= 5) opts.push('sum');
        rule = r.pick(opts);
        if ((at === 'shape') && rule === 'prog') rule = 'dist';
      }
      usedRules.push(at + ':' + rule);
      const vals = (at === 'shape' && varying.includes('rot')) ? r.shuffle([1, 4, 6]) : r.shuffle([...Array(ATTR[at]).keys()]);
      if (rule === 'sum') { // số hình ô 3 = ô 1 + ô 2 (đếm thật, chỉ số = đếm − 1)
        for (let rr = 0; rr < 3; rr++) { const a1 = r.int(1, 2), b1 = r.int(1, 3), c1 = a1 + b1 <= 5 ? a1 + b1 : 2; grid[rr][0][at] = c1 === 2 && a1 + b1 > 5 ? 0 : a1 - 1; grid[rr][1][at] = c1 === 2 && a1 + b1 > 5 ? 0 : b1 - 1; grid[rr][2][at] = c1 - 1; }
        continue;
      }
      let latin = null;
      if (rule === 'dist') { const v3 = vals.slice(0, 3); const sh = r() < .5 ? 1 : 2; latin = [0, 1, 2].map(rr => [0, 1, 2].map(c => v3[(c + rr * sh) % 3])); }
      const cst = at === 'rot' ? 0 : at === 'shape' ? vals[0] : base[at];
      for (let rr = 0; rr < 3; rr++) for (let c = 0; c < 3; c++) {
        let v;
        if (rule === 'const') v = cst;
        else if (rule === 'row') v = vals[rr];
        else if (rule === 'col') v = vals[c];
        else if (rule === 'prog') v = c + (at === 'count' ? rr : 0);
        else v = latin[rr][c];
        grid[rr][c][at] = v;
      }
    }
    const ansCell = Object.assign({}, grid[2][2]);
    if (!cellOk(ansCell)) continue;
    if (grid.some(row => row.some(c => !cellOk(c)))) continue;
    // không để 8 ô y hệt nhau
    const keys = new Set(grid.flat().map(cellKey)); if (keys.size < 3) continue;
    // phương án nhiễu: đổi 1 (hoặc 2) thuộc tính
    const nOpt = t <= 2 ? 6 : 8;
    const pool = new Map();
    const varyAt = ATTRS.filter(a => a !== 'rot' || varying.includes('rot'));
    for (let k = 0; k < 80 && pool.size < nOpt - 1; k++) {
      const c = Object.assign({}, ansCell);
      const m = r() < (t >= 4 ? .45 : .2) ? 2 : 1;
      const prefer = r() < .75 ? varying : varyAt;
      const chosen = r.shuffle(prefer.slice()).slice(0, m);
      for (const at of chosen) {
        const seen = grid.flat().map(x => x[at]).filter(v => v !== ansCell[at]);
        c[at] = seen.length && r() < .7 ? r.pick(seen) : r.int(0, ATTR[at] - 1);
      }
      if (!cellOk(c)) continue;
      const ky = cellKey(c); if (ky === cellKey(ansCell) || pool.has(ky)) continue;
      pool.set(ky, c);
    }
    if (pool.size < nOpt - 1) continue;
    const opts = r.shuffle([ansCell].concat([...pool.values()]));
    const stem = grid.map((row, rr) => row.map((c, cc) => rr === 2 && cc === 2 ? null : c));
    const q = { kind: 'matrix', tier: t, rules: usedRules, ask: 'Hình nào điền vào ô trống?', stem: { grid: stem }, opts, ans: opts.indexOf(ansCell) };
    if (verify(q)) return q;
  }
  return null;
}
function cellOk(c) { return c.count >= 0 && c.count <= 4 && c.shape >= 0 && c.shape < SHAPES.length && c.fill >= 0 && c.fill <= 2 && c.size >= 0 && c.size <= 2 && c.rot >= 0 && c.rot <= 3 && !(c.count >= 3 && c.size === 2); }
function cellKey(c) { return [c.shape, c.count, c.fill, c.size, c.rot % rotPeriod(c.shape)].join('.'); }
function rotPeriod(sh) { return ({ circle: 1, square: 1, diamond: 1, hex: 1, cross: 1, tri: 4, pent: 4, star: 4 })[SHAPES[sh]]; }
function verifyMatrix(q) {
  const G = q.stem.grid, ans = q.opts[q.ans];
  if (new Set(q.opts.map(cellKey)).size !== q.opts.length) return false;
  for (const at of ATTRS) {
    const g = G.map(row => row.map(c => c ? (at === 'rot' ? c.rot % rotPeriod(c.shape) : c[at]) : null));
    // xoay vô nghĩa với hình đối xứng tròn: chỉ xét khi mọi hình có hướng
    if (at === 'rot' && G.flat().some(c => c && rotPeriod(c.shape) === 1)) { if (G.flat().some(c => c && c.rot !== 0)) return false; continue; }
    let preds = fitAttr(g);
    if (at === 'count') preds = preds.concat(fitCountSum(g.map(row => row.map(x => x === null ? null : x + 1))).map(x => x - 1));
    preds = [...new Set(preds)];
    const want = at === 'rot' ? ans.rot % rotPeriod(ans.shape) : ans[at];
    if (preds.length !== 1 || preds[0] !== want) return false;   // thuộc tính phải xác định duy nhất
  }
  return true;
}

/* =============== 3. XOAY HÌNH / HÌNH KHÁC LOẠI =============== */
function norm(cells) { const mx = Math.min(...cells.map(p => p[0])), my = Math.min(...cells.map(p => p[1])); return cells.map(p => [p[0] - mx, p[1] - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
const keyOf = cells => norm(cells).map(p => p.join(',')).join(';');
const rot90 = cells => cells.map(([x, y]) => [-y, x]);
const mirror = cells => cells.map(([x, y]) => [-x, y]);
function rotN(cells, n) { let c = cells; for (let i = 0; i < n; i++) c = rot90(c); return norm(c); }
function genPoly(r, n) {
  const set = new Map([['0,0', [0, 0]]]);
  while (set.size < n) { const p = r.pick([...set.values()]); const d = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); const q = [p[0] + d[0], p[1] + d[1]]; set.set(q.join(','), q); }
  return norm([...set.values()]);
}
function genRotate(r, t) {
  for (let tries = 0; tries < 300; tries++) {
    const n = Math.min(9, 4 + Math.floor(t / 1.5) + r.int(0, 1));
    const poly = genPoly(r, n);
    const w = Math.max(...poly.map(p => p[0])) + 1, h = Math.max(...poly.map(p => p[1])) + 1;
    if (w > 4 || h > 4) continue;
    const rots = [0, 1, 2, 3].map(k => keyOf(rotN(poly, k)));
    if (new Set(rots).size < 4) continue;                       // cần 4 hướng khác nhau
    const mk = [0, 1, 2, 3].map(k => keyOf(rotN(mirror(poly), k)));
    if (mk.some(k => rots.includes(k))) continue;               // hình phải không đối xứng gương
    const odd = t >= 3 && r() < .5;
    if (odd) {
      // 5 hình: 4 là cùng một hình xoay đi, 1 là ảnh gương
      const ks = r.shuffle([0, 1, 2, 3]);
      const items = ks.map(k => ({ cells: rotN(poly, k), m: 0, k }));
      items.push({ cells: rotN(mirror(poly), r.int(0, 3)), m: 1 });
      r.shuffle(items);
      const q = { kind: 'odd', tier: t, ask: 'Hình nào khác với các hình còn lại? (các hình chỉ được xoay, không lật)', stem: { base: null }, opts: items.map(i => i.cells), ans: items.findIndex(i => i.m === 1) };
      if (verify(q)) return q;
    } else {
      const nOpt = t >= 4 ? 5 : 4;
      const k = r.int(1, 3);
      const items = [{ cells: rotN(poly, k), m: 0 }];
      const ms = r.shuffle([0, 1, 2, 3]);
      for (let i = 0; i < nOpt - 1; i++) items.push({ cells: rotN(mirror(poly), ms[i % 4]), m: 1 });
      if (new Set(items.map(i => keyOf(i.cells))).size !== items.length) continue;
      r.shuffle(items);
      const q = { kind: 'rotate', tier: t, ask: 'Hình nào chính là hình mẫu sau khi xoay (không lật)?', stem: { base: poly }, opts: items.map(i => i.cells), ans: items.findIndex(i => i.m === 0) };
      if (verify(q)) return q;
    }
  }
  return null;
}
function verifyRotate(q) {
  const ref = q.kind === 'rotate' ? q.stem.base : null;
  const ks = q.opts.map(keyOf);
  if (new Set(ks).size !== ks.length) return false;
  const cls = c => { const all = [0, 1, 2, 3].map(k => keyOf(rotN(c, k))); return all.sort()[0]; }; // lớp tương đương theo phép xoay
  if (q.kind === 'rotate') {
    const target = cls(ref);
    const good = q.opts.map((c, i) => cls(c) === target ? i : -1).filter(i => i >= 0);
    return good.length === 1 && good[0] === q.ans;
  }
  const classes = q.opts.map(cls);
  const cnt = {}; classes.forEach(c => cnt[c] = (cnt[c] || 0) + 1);
  const lone = classes.map((c, i) => cnt[c] === 1 ? i : -1).filter(i => i >= 0);
  return Object.keys(cnt).length === 2 && lone.length === 1 && lone[0] === q.ans;
}

/* =============== 4. DÃY HÌNH CHUYỂN ĐỘNG =============== */
/* Khung vuông có 8 vị trí quanh viền; mỗi vật bước đều k ô mỗi hình. Mũi tên giữa xoay đều 45°·k. */
function genMotion(r, t) {
  for (let tries = 0; tries < 300; tries++) {
    const nObj = t <= 1 ? 1 : t <= 3 ? 2 : 3;
    const objs = [];
    const kinds = r.shuffle(['dot', 'ring', 'arrow']);
    for (let i = 0; i < nObj; i++) {
      const kd = i === 0 && t <= 1 ? r.pick(['dot', 'arrow']) : kinds[i];
      const step = r.pick(t <= 2 ? [1, 2, -1, -2] : [1, 2, 3, -1, -2, -3]);
      objs.push({ kd, p0: r.int(0, 7), step });
    }
    if (new Set(objs.map(o => o.kd)).size !== objs.length) continue;
    const frames = 4;
    const state = f => objs.map(o => ((o.p0 + o.step * f) % 8 + 8) % 8);
    const coll = f => { const s = state(f); const pos = objs.map((o, i) => o.kd === 'arrow' ? -1 : s[i]).filter(x => x >= 0); return new Set(pos).size !== pos.length; };
    let bad = false; for (let f = 0; f <= frames; f++) if (coll(f)) bad = true; if (bad) continue;
    const ans = state(frames);
    const nOpt = t >= 3 ? 5 : 4;
    const pool = new Map();
    for (let k = 0; k < 60 && pool.size < nOpt - 1; k++) {
      const s = ans.slice();
      const i = r.int(0, nObj - 1);
      s[i] = r() < .5 ? ((s[i] + r.pick([1, -1, 2, 4])) % 8 + 8) % 8 : state(frames - 1)[i];
      if (nObj > 1 && r() < .3) { const j = (i + 1) % nObj; s[j] = ((s[j] + r.pick([1, -1])) % 8 + 8) % 8; }
      const pos = s.filter((_, ii) => objs[ii].kd !== 'arrow');
      if (new Set(pos).size !== pos.length) continue;
      const ky = s.join(','); if (ky === ans.join(',') || pool.has(ky)) continue;
      pool.set(ky, s);
    }
    if (pool.size < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat([...pool.values()]));
    const q = { kind: 'motion', tier: t, ask: 'Hình nào tiếp theo trong dãy?', stem: { kinds: objs.map(o => o.kd), frames: [0, 1, 2, 3].map(state) }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyMotion(q) {
  const F = q.stem.frames, n = q.stem.kinds.length;
  const want = [];
  for (let i = 0; i < n; i++) {
    const ds = [1, 2, 3].map(f => ((F[f][i] - F[f - 1][i]) % 8 + 8) % 8);
    if (!(ds[0] === ds[1] && ds[1] === ds[2])) return false;
    want.push((F[3][i] + ds[0]) % 8);
  }
  const good = q.opts.map((s, i) => eqArr(s, want) ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts.map(s => s.join(','))).size === q.opts.length;
}

/* =============== 5. PHÉP TÍNH HÌNH (hệ phương trình) =============== */
function solveLin(A, b) { // Gauss trên phân số dạng số thực, trả null nếu suy biến
  const n = A.length, M = A.map((row, i) => row.concat(b[i]));
  for (let c = 0; c < n; c++) {
    let p = -1; for (let r = c; r < n; r++) if (Math.abs(M[r][c]) > 1e-9) { p = r; break; }
    if (p < 0) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((row, i) => row[n] / row[i]);
}
function genAlgebra(r, t) {
  for (let tries = 0; tries < 300; tries++) {
    const n = t <= 2 ? 2 : t <= 5 ? 3 : 4;
    const syms = r.shuffle([0, 1, 2, 3, 4, 5]).slice(0, n);
    const val = syms.map(() => r.int(1, t <= 2 ? 9 : 15));
    const eqs = [];
    for (let e = 0; e < n; e++) {
      const coef = Array(n).fill(0);
      if (e === 0 && t <= 3) coef[0] = r.int(2, 3);
      else { const terms = r.int(2, Math.min(4, n + 1)); for (let k = 0; k < terms; k++) coef[r.int(0, Math.min(n - 1, e + 1))]++; }
      if (coef.reduce((a, b) => a + b, 0) > 5) { e--; continue; }
      eqs.push(coef);
    }
    const sol = solveLin(eqs, eqs.map(c => c.reduce((s, x, i) => s + x * val[i], 0)));
    if (!sol || sol.some((x, i) => Math.abs(x - val[i]) > 1e-6)) continue;
    if (new Set(val).size < n && t >= 3) continue;
    // câu hỏi
    const qa = r.int(0, n - 1), qb = r.int(0, n - 1);
    const op = t <= 1 ? '+' : r.pick(t >= 4 ? ['+', '×', '-', '×'] : ['+', '×']);
    if (op === '-' && val[qa] <= val[qb]) continue;
    if (op === '+' || op === '-') { const qc = Array(n).fill(0); qc[qa]++; if (op === '+') qc[qb]++; if (op === '+' && eqs.some(c => eqArr(c, qc))) continue; }
    const ans = op === '+' ? val[qa] + val[qb] : op === '×' ? val[qa] * val[qb] : val[qa] - val[qb];
    const wrongs = [ans + 1, ans - 1, ans + 2, ans - 2, op === '×' ? val[qa] + val[qb] : val[qa] * val[qb], ans + val[qa], ans + 3, ans - 3, ans * 2].filter(x => x > 0 && x !== ans);
    const pool = [...new Set(wrongs)]; r.shuffle(pool);
    if (pool.length < 3) continue;
    const opts = r.shuffle([ans].concat(pool.slice(0, 3)));
    const q = { kind: 'algebra', tier: t, ask: 'Mỗi hình là một số. Tính giá trị dòng cuối.', stem: { syms, eqs: eqs.map((c, i) => ({ c, v: c.reduce((s, x, k) => s + x * val[k], 0) })), qa: syms[qa], qb: syms[qb], qi: [qa, qb], op }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyAlgebra(q) {
  const E = q.stem.eqs; const sol = solveLin(E.map(e => e.c), E.map(e => e.v));
  if (!sol || sol.some(x => Math.abs(x - Math.round(x)) > 1e-6 || x <= 0)) return false;
  const [a, b] = q.stem.qi.map(i => Math.round(sol[i]));
  const v = q.stem.op === '+' ? a + b : q.stem.op === '×' ? a * b : a - b;
  const good = q.opts.map((x, i) => x === v ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 6. BẢNG SỐ (luật theo hàng) =============== */
const GOPS = [
  ['a+b', (a, b) => a + b], ['a-b', (a, b) => a - b], ['a*b', (a, b) => a * b], ['(a+b)*2', (a, b) => (a + b) * 2],
  ['a*b+1', (a, b) => a * b + 1], ['a*b-1', (a, b) => a * b - 1], ['a*2+b', (a, b) => a * 2 + b], ['a+b*2', (a, b) => a + b * 2],
  ['a*a+b', (a, b) => a * a + b], ['a*b-a', (a, b) => a * b - a], ['(a-b)*2', (a, b) => (a - b) * 2], ['a+b+1', (a, b) => a + b + 1],
  ['a*a-b', (a, b) => a * a - b], ['b*b-a', (a, b) => b * b - a], ['a+b-1', (a, b) => a + b - 1], ['(a+b)*3', (a, b) => (a + b) * 3],
  ['a*b+a', (a, b) => a * b + a], ['a*b+b', (a, b) => a * b + b], ['(a*b)/2', (a, b) => (a * b) / 2], ['a*3-b', (a, b) => a * 3 - b]
];
function genGrid(r, t) {
  const opsT = t <= 2 ? GOPS.slice(0, 3) : t <= 4 ? GOPS.slice(0, 12) : GOPS;
  for (let tries = 0; tries < 300; tries++) {
    const [name, fn] = r.pick(opsT);
    const rows = [];
    for (let i = 0; i < 3; i++) { const a = r.int(2, t <= 2 ? 12 : 15), b = r.int(1, 9); const c = fn(a, b); rows.push([a, b, c]); }
    if (rows.some(x => !Number.isInteger(x[2]) || x[2] < 0 || x[2] > 999)) continue;
    const ans = rows[2][2];
    const preds = GOPS.filter(([, f]) => rows.slice(0, 2).every(x => f(x[0], x[1]) === x[2])).map(([, f]) => f(rows[2][0], rows[2][1]));
    if (preds.some(p => p !== ans)) continue;
    const pool = [...new Set([ans + 1, ans - 1, ans + 2, ans - 2, rows[2][0] + rows[2][1], rows[2][0] * rows[2][1], ans + rows[2][1], ans - rows[2][1], ans * 2].filter(x => x >= 0 && x !== ans && !preds.includes(x)))];
    r.shuffle(pool);
    const nOpt = t >= 4 ? 5 : 4;
    if (pool.length < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat(pool.slice(0, nOpt - 1)));
    const q = { kind: 'grid', tier: t, rule: name, ask: 'Mỗi hàng theo cùng một quy luật. Số nào thay dấu hỏi?', stem: { rows: rows.map((x, i) => i === 2 ? [x[0], x[1], null] : x) }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyGrid(q) {
  const R = q.stem.rows;
  const preds = GOPS.filter(([, f]) => R.slice(0, 2).every(x => f(x[0], x[1]) === x[2])).map(([, f]) => f(R[2][0], R[2][1]));
  if (!preds.length || preds.some(p => p !== preds[0])) return false;
  const good = q.opts.map((x, i) => x === preds[0] ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== điều phối =============== */
const GEN = { series: genSeries, matrix: genMatrix, rotate: genRotate, motion: genMotion, algebra: genAlgebra, grid: genGrid };
function verify(q) {
  if (!q || !q.opts || q.ans < 0 || q.ans >= q.opts.length) return false;
  switch (q.kind) {
    case 'series': return verifySeries(q);
    case 'matrix': return verifyMatrix(q);
    case 'rotate': case 'odd': return verifyRotate(q);
    case 'motion': return verifyMotion(q);
    case 'algebra': return verifyAlgebra(q);
    case 'grid': return verifyGrid(q);
  }
  return false;
}
function tierOf(n) { return Math.min(8, 1 + Math.floor((n - 1) / 4)); } // n: câu thứ mấy (1…)
function kindsFor(t) { const k = ['series', 'matrix', 'rotate', 'motion', 'algebra']; if (t >= 2) k.push('grid'); return k; }
function make(n, seed, prevKind) {
  const r = rng(seed);
  const t = tierOf(n);
  for (let tries = 0; tries < 30; tries++) {
    const ks = kindsFor(t).filter(k => k !== prevKind);
    const kind = r.pick(ks);
    const q = GEN[kind](r, t);
    if (q && verify(q)) { q.n = n; return q; }
  }
  return null;
}
function timeFor(t) { return 40 + t * 5; }

const API = { rng, make, verify, tierOf, timeFor, SHAPES, FILLS, GEN, keyOf, rotN };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.IQC = API;
})(typeof self !== 'undefined' ? self : this);
