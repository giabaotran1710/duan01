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
  // hai dãy xen kẽ: nhóm chứa số tiếp theo đoán bằng cộng đều / nhân đều / sai phân bậc 2, nhóm kia phải theo một luật nào đó
  inter(a) { return interFit(a, 'A'); },
  interG(a) { return interFit(a, 'G'); },
  interS(a) { return interFit(a, 'S'); },
  dgeo(a) { const d = diffs(a); if (d.length < 3 || d.some(x => x === 0)) return null; for (let i = 2; i < d.length; i++) if (d[i] * d[i - 2] !== d[i - 1] * d[i - 1]) return null; const nd = d[d.length - 1] * d[d.length - 1] / d[d.length - 2]; return Number.isInteger(nd) ? a[a.length - 1] + nd : null; },
  pow(a) { for (const e of [2, 3]) for (let s = 0; s <= 15; s++) { const c = a[0] - Math.pow(s, e); if (a.every((x, i) => x === Math.pow(s + i, e) + c)) return Math.pow(s + a.length, e) + c; } return null; },
  // Fibonacci biến thể: cộng hai số trước rồi cộng hằng; cộng ba số trước; a[i] = p*a[i-1] + q*a[i-2]
  fibc(a) { if (a.length < 4) return null; const c = a[2] - a[1] - a[0]; for (let i = 2; i < a.length; i++) if (a[i] !== a[i - 1] + a[i - 2] + c) return null; return a[a.length - 1] + a[a.length - 2] + c; },
  trib(a) { if (a.length < 5) return null; for (let i = 3; i < a.length; i++) if (a[i] !== a[i - 1] + a[i - 2] + a[i - 3]) return null; return a[a.length - 1] + a[a.length - 2] + a[a.length - 3]; },
  rec2(a) {
    if (a.length < 5) return null;
    for (let i = 0; i + 3 < a.length; i++) {
      const det = a[i + 1] * a[i + 1] - a[i] * a[i + 2]; if (det === 0) continue;
      const p = (a[i + 2] * a[i + 1] - a[i] * a[i + 3]) / det, q = (a[i + 1] * a[i + 3] - a[i + 2] * a[i + 2]) / det;
      if (!Number.isInteger(p) || !Number.isInteger(q)) return null;
      for (let k = 2; k < a.length; k++) if (a[k] !== p * a[k - 1] + q * a[k - 2]) return null;
      return p * a[a.length - 1] + q * a[a.length - 2];
    }
    return null;
  }
};
function subFit(g, how) {
  if (how === 'A') return FIT.arith(g);
  if (how === 'G') return g.length >= 3 ? FIT.geo(g) : null;
  return g.length >= 4 ? FIT.second(g) : null;
}
function interFit(a, how) {
  if (a.length < 6) return null;
  const n = a.length, src = a.filter((_, i) => i % 2 === n % 2), other = a.filter((_, i) => i % 2 !== n % 2);
  if (!['A', 'G', 'S'].some(h => subFit(other, h) !== null)) return null;
  return subFit(src, how);
}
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
  if (t >= 5 && !L) { fams.length = 0; fams.push('inter2', 'inter2', 'second2', 'lin2', 'pow2', 'fibv', 'fibv', 'dgeo'); if (t >= 6) fams.push('third', 'linalt', 'inter2', 'fibv'); }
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
  else if (f === 'inter2') { // hai dãy xen kẽ, mỗi dãy một luật riêng
    const sub = () => { const h = r.pick(['A', 'G', 'S']); if (h === 'A') { const s = r.int(1, 60), d = r.pick([-7, -5, -4, -3, 3, 4, 5, 6, 7, 9, 11]); return i => s + i * d; } if (h === 'G') { const s = r.int(1, 5), k = r.pick([2, 3]); return i => s * Math.pow(k, i); } const s = r.int(1, 20), d = r.int(1, 5), e = r.int(1, 4); return i => s + i * d + e * i * (i - 1) / 2; };
    const g1 = sub(), g2 = sub(); for (let i = 0; i < 9; i++) a.push(i % 2 === 0 ? g1(i / 2) : g2((i - 1) / 2));
  }
  else if (f === 'second2') { const d0 = r.int(-6, 9), k = r.pick([2, 3, 4, 5, -2, -3]); let s = r.int(1, 40) + (k < 0 ? 60 : 0), d = d0; for (let i = 0; i < 7; i++) { a.push(s); s += d; d += k; } }
  else if (f === 'lin2') { const p = r.pick([2, 3, 4, -2]), q = r.pick([1, 2, 3, 4, 5, 7, -1, -2, -3, -5]); let s = r.int(1, 9); for (let i = 0; i < 6; i++) { a.push(s); s = p * s + q; } }
  else if (f === 'pow2') { const e = r.pick([2, 2, 3]); const s = e === 3 ? r.int(1, 4) : r.int(2, 9), c = r.pick([1, 2, 3, 4, 5, 7, -1, -2, -3, -4, 10]); for (let i = 0; i < (e === 3 ? 5 : 6); i++) a.push(Math.pow(s + i, e) + c); }
  else if (f === 'fibv') {
    const v = r.pick(['c', 'c', 't', 'r']); let x = r.int(1, 6), y = r.int(1, 9); a = [x, y];
    if (v === 'c') { const c = r.pick([1, 2, 3, -1, -2, 4]); while (a.length < 7) a.push(a[a.length - 1] + a[a.length - 2] + c); }
    else if (v === 't') { a.push(r.int(1, 9)); while (a.length < 8) a.push(a[a.length - 1] + a[a.length - 2] + a[a.length - 3]); }
    else { const [p, q] = r.pick([[1, 2], [2, 1], [3, -1], [2, 2], [1, 3]]); while (a.length < 7) a.push(p * a[a.length - 1] + q * a[a.length - 2]); }
  }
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
    const cand = [last + d, last + shown[shown.length - 2], ans + 1, ans - 1, ans + 2, ans - 2, ans + d, ans - d, last * 2, ans + 10, ans - 10, 2 * ans - last, ans + (letters ? 3 : 4)];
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

/* Phương án nhiễu cân bằng (kiểu Raven): đổi k thuộc tính giữa giá trị đúng và một giá trị khác, lấy đủ mọi tổ hợp.
   Mỗi giá trị đúng xuất hiện ở đúng nửa số phương án nên không thể đoán bằng cách chọn hình "giống nhiều hình khác nhất". */
function balancedOpts(ans, alts, make) { // alts: [[khoá, giá trị khác]], make(base, khoá, giá trị) -> bản sao đã đổi
  let out = [ans];
  for (const [key, alt] of alts) out = out.concat(out.map(o => make(o, key, alt)));
  return out;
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
/* Nét kẻ (bậc 5+): mỗi ô có 8 nét quanh hình giữa (4 cạnh, 4 góc chéo), lưu bằng mặt nạ bit.
   Luật theo hàng: ô 3 = chồng (OR) hoặc XOR nét của ô 1 và ô 2. Kiểm cả luật theo cột và luật coi cả mặt nạ là một giá trị. */
const NLINE = 8, LMASK = (1 << NLINE) - 1;
const bitCnt = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
function linePreds(G) { // G[r][c] = mặt nạ hoặc null (ô cuối)
  const out = new Set();
  for (const [, f] of OVL) {
    if ([0, 1].every(r => (f(G[r][0], G[r][1]) & LMASK) === G[r][2])) out.add(f(G[2][0], G[2][1]) & LMASK);
    if ([0, 1].every(c => (f(G[0][c], G[1][c]) & LMASK) === G[2][c])) out.add(f(G[0][2], G[1][2]) & LMASK);
  }
  for (const v of fitAttr(G)) out.add(v);
  return out;
}
function genMatrixLines(r, t) {
  for (let tries = 0; tries < 400; tries++) {
    const op = r.pick(['or', 'xor', 'xor']), f = OVL.find(o => o[0] === op)[1];
    const L = [];
    for (let rr = 0; rr < 3; rr++) {
      const a = r.int(1, LMASK), b = r.int(1, LMASK), c = f(a, b) & LMASK;
      L.push([a, b, c]);
    }
    if (L.flat().some(m => bitCnt(m) < 2 || bitCnt(m) > 6)) continue;
    if (!L.every(([a, b]) => a & b)) continue;            // mỗi hàng có nét trùng: phân biệt được chồng với XOR
    const shRule = r.pick(['dist', 'dist', 'row', 'col']), fiRule = r.pick(['dist', 'dist', 'row', 'col']);
    const sv = r.shuffle([...Array(SHAPES.length).keys()]).slice(0, 3), fv = r.shuffle([0, 1, 2]);
    const s1 = r() < .5 ? 1 : 2, s2 = r() < .5 ? 1 : 2;
    const pickV = (rule, v, sh, rr, c) => rule === 'row' ? v[rr] : rule === 'col' ? v[c] : v[(c + rr * sh) % 3];
    const size = 0;                                       // hình nhỏ để không che nét
    const grid = [0, 1, 2].map(rr => [0, 1, 2].map(c => ({ shape: pickV(shRule, sv, s1, rr, c), count: 0, fill: pickV(fiRule, fv, s2, rr, c), size, rot: 0, lines: L[rr][c] })));
    if (shRule === fiRule && shRule !== 'dist') continue;
    const ansCell = Object.assign({}, grid[2][2]);
    const lp = linePreds(grid.map((row, rr) => row.map((c, cc) => rr === 2 && cc === 2 ? null : c.lines)));
    if (lp.size !== 1 || !lp.has(ansCell.lines)) continue;
    // nhiễu cân bằng: nét theo phép kia (hoặc lệch 1 nét), hình và tô khác
    const other = (op === 'or' ? (L[2][0] ^ L[2][1]) : (L[2][0] | L[2][1])) & LMASK;
    const lAlt = other !== ansCell.lines && other ? other : ansCell.lines ^ (1 << r.int(0, NLINE - 1));
    const pickOther = (at) => { const seen = [...new Set(grid.flat().map(x => x[at]).filter(v => v !== ansCell[at]))]; return r.pick(seen); };
    const alts = r.shuffle([['lines', lAlt], ['shape', pickOther('shape')], ['fill', pickOther('fill')]]);
    const all = balancedOpts(ansCell, alts, (o, k, v) => Object.assign({}, o, { [k]: v }));
    if (all.some(c => !cellOk(c)) || new Set(all.map(cellKey)).size !== all.length) continue;
    const opts = r.shuffle(all.slice());
    const stem = grid.map((row, rr) => row.map((c, cc) => rr === 2 && cc === 2 ? null : c));
    const q = { kind: 'matrix', tier: t, rules: ['lines:' + op, 'shape:' + shRule, 'fill:' + fiRule], ask: 'Hình nào điền vào ô trống?', stem: { grid: stem }, opts, ans: opts.indexOf(ansCell) };
    if (verify(q)) return q;
  }
  return null;
}
function genMatrix(r, t) {
  if (t >= 5 && r() < .45) { const q = genMatrixLines(r, t); if (q) return q; }
  for (let tries = 0; tries < 400; tries++) {
    const nVar = t <= 1 ? 1 : t <= 3 ? 2 : t <= 4 ? r.pick([2, 3]) : r.pick([3, 3, 4]);
    const varying = r.shuffle(ATTRS.slice()).slice(0, nVar);
    const base = { shape: r.int(0, SHAPES.length - 1), count: r.int(0, 2), fill: r.int(0, 2), size: r.int(0, 2), rot: 0 };
    const grid = [[{}, {}, {}], [{}, {}, {}], [{}, {}, {}]];
    let usedRules = [];
    for (const at of ATTRS) {
      let rule = 'const';
      if (varying.includes(at)) {
        const opts = ['row', 'col', 'prog', 'dist'];
        if (t >= 3) opts.push('dist', 'dist');
        if (t >= 5) opts.push('dist', 'dist');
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
    const nAlt = t <= 2 ? 2 : 3;
    const cand = r.shuffle(varying.slice()).concat(r.shuffle(ATTRS.filter(a => !varying.includes(a) && a !== 'rot')));
    const alts = cand.slice(0, nAlt).map(at => { const seen = [...new Set(grid.flat().map(x => x[at]).filter(v => v !== ansCell[at]))]; let v = seen.length ? r.pick(seen) : r.int(0, ATTR[at] - 1); if (v === ansCell[at]) v = (v + 1) % ATTR[at]; return [at, v]; });
    const all = balancedOpts(ansCell, alts, (o, k, v) => Object.assign({}, o, { [k]: v }));
    if (all.some(c => !cellOk(c)) || new Set(all.map(cellKey)).size !== all.length) continue;
    const pool = new Map(all.slice(1).map(c => [cellKey(c), c]));
    const opts = r.shuffle([ansCell].concat([...pool.values()]));
    const stem = grid.map((row, rr) => row.map((c, cc) => rr === 2 && cc === 2 ? null : c));
    const q = { kind: 'matrix', tier: t, rules: usedRules, ask: 'Hình nào điền vào ô trống?', stem: { grid: stem }, opts, ans: opts.indexOf(ansCell) };
    if (verify(q)) return q;
  }
  return null;
}
function cellOk(c) { if (c.lines !== undefined && !(c.lines > 0 && c.lines <= LMASK)) return false; return c.count >= 0 && c.count <= 4 && c.shape >= 0 && c.shape < SHAPES.length && c.fill >= 0 && c.fill <= 2 && c.size >= 0 && c.size <= 2 && c.rot >= 0 && c.rot <= 3 && !(c.count >= 3 && c.size === 2); }
function cellKey(c) { return [c.shape, c.count, c.fill, c.size, c.rot % rotPeriod(c.shape), c.lines || 0].join('.'); }
function rotPeriod(sh) { return ({ circle: 1, square: 1, diamond: 1, hex: 1, cross: 1, tri: 4, pent: 4, star: 4 })[SHAPES[sh]]; }
function verifyMatrix(q) {
  const G = q.stem.grid, ans = q.opts[q.ans];
  if (new Set(q.opts.map(cellKey)).size !== q.opts.length) return false;
  const hasL = c => c && c.lines !== undefined;
  if (G.flat().some(hasL) || q.opts.some(hasL)) {
    if (!G.flat().every(c => c === null || hasL(c)) || !q.opts.every(hasL)) return false;
    const lp = linePreds(G.map(row => row.map(c => c ? c.lines : null)));
    if (lp.size !== 1 || !lp.has(ans.lines)) return false;
  }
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
      // Nhiễu: một ảnh gương và vài hình gần giống (dời một ô), mỗi phương án là một hình khác nhau
      // để không còn cảnh "ba hình giống nhau, chọn hình còn lại".
      const cls = c => [0, 1, 2, 3].map(j => keyOf(rotN(c, j))).sort()[0];
      const used = new Set([cls(poly)]);
      const mi = rotN(mirror(poly), r.int(0, 3)); items.push({ cells: mi, m: 1 }); used.add(cls(mi));
      for (let g = 0; g < 60 && items.length < nOpt; g++) {
        const c = poly.map(p => p.slice()); const i = r.int(0, c.length - 1);
        const set = new Set(c.map(p => p.join())); const nb = []; for (const p of c) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q2 = [p[0] + dx, p[1] + dy]; if (!set.has(q2.join())) nb.push(q2); }
        c.splice(i, 1); c.push(r.pick(nb));
        const ks = new Set(c.map(p => p.join())); if (ks.size !== c.length) continue;
        const seen = new Set([c[0].join()]), st2 = [c[0]]; while (st2.length) { const p = st2.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k2 = [p[0] + dx, p[1] + dy].join(); if (ks.has(k2) && !seen.has(k2)) { seen.add(k2); st2.push(k2.split(',').map(Number)); } } }
        if (seen.size !== c.length) continue;
        const nc = norm(c); const w2 = Math.max(...nc.map(p => p[0])) + 1, h2 = Math.max(...nc.map(p => p[1])) + 1; if (w2 > 4 || h2 > 4) continue;
        const cc = cls(nc); const cm = cls(mirror(nc)); if (used.has(cc) || used.has(cm)) continue;
        used.add(cc); used.add(cm); items.push({ cells: rotN(nc, r.int(0, 3)), m: 1 });
      }
      if (items.length < nOpt) continue;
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
    let all;
    if (nObj === 1) { const ps = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7].filter(p => p !== ans[0])); all = [ans].concat(ps.slice(0, t >= 3 ? 4 : 3).map(p => [p])); }
    else all = balancedOpts(ans, objs.map((o, i) => [i, (ans[i] + r.pick([1, 2, 4, 6, 7])) % 8]), (o, k, v) => { const c = o.slice(); c[k] = v; return c; });
    if (all.some(st => { const pos = st.filter((_, ii) => objs[ii].kd !== 'arrow'); return new Set(pos).size !== pos.length; })) continue;
    if (new Set(all.map(x => x.join())).size !== all.length) continue;
    const pool = new Map(all.slice(1).map(x => [x.join(), x]));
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
/* Luật ba số (bậc 5+): hàng có 4 ô, ô cuối tính từ ba ô đầu. Gồm cả các luật gần giống để verify bắt đề nhập nhằng. */
const G3OPS = [
  ['a*b-c', (a, b, c) => a * b - c], ['a*b+c', (a, b, c) => a * b + c], ['(a+b)*c', (a, b, c) => (a + b) * c], ['(a-b)*c', (a, b, c) => (a - b) * c],
  ['a*c-b', (a, b, c) => a * c - b], ['a*c+b', (a, b, c) => a * c + b], ['b*c-a', (a, b, c) => b * c - a], ['b*c+a', (a, b, c) => b * c + a],
  ['(a+c)*b', (a, b, c) => (a + c) * b], ['(b+c)*a', (a, b, c) => (b + c) * a], ['a*(b-c)', (a, b, c) => a * (b - c)], ['(a-c)*b', (a, b, c) => (a - c) * b],
  ['a+b+c', (a, b, c) => a + b + c], ['a+b-c', (a, b, c) => a + b - c], ['a-b+c', (a, b, c) => a - b + c], ['a*b*c', (a, b, c) => a * b * c],
  ['a*b-c*2', (a, b, c) => a * b - c * 2], ['a*b+c*2', (a, b, c) => a * b + c * 2], ['(a+b)*c-1', (a, b, c) => (a + b) * c - 1], ['a*b-c+1', (a, b, c) => a * b - c + 1]
];
const G3HARD = G3OPS.slice(0, 12);
const GASK = {
  row: 'Mỗi hàng theo cùng một quy luật. Số nào thay dấu hỏi?',
  tri: 'Ô cuối mỗi hàng tính từ ba ô đầu theo cùng một quy luật. Số nào thay dấu hỏi?',
  rc: 'Hai hàng trên: ô cuối tính từ hai ô đầu theo một luật. Hàng dưới: mỗi ô tính từ hai ô phía trên theo một luật khác. Số nào thay dấu hỏi?'
};
/* Tập đáp án mà mọi luật (cặp luật) khớp với các ô đã biết sinh ra. */
function gridPreds(st) {
  const R = st.rows, mode = st.mode || 'row';
  if (mode === 'tri') return G3OPS.filter(([, f]) => R.slice(0, 2).every(x => f(x[0], x[1], x[2]) === x[3])).map(([, f]) => f(R[2][0], R[2][1], R[2][2]));
  if (mode === 'rc') {
    const [hy, hx] = st.hide, out = [];
    const isH = (y, x) => y === hy && x === hx;
    for (const [, f] of GOPS) {
      let nf = 0, okf = true;
      for (let y = 0; y < 2; y++) { if ([0, 1, 2].some(x => isH(y, x))) continue; nf++; if (f(R[y][0], R[y][1]) !== R[y][2]) okf = false; }
      if (!okf || nf < 1) continue;
      for (const [, g] of GOPS) {
        let ng = 0, okg = true;
        for (let x = 0; x < 3; x++) { if ([0, 1, 2].some(y => isH(y, x))) continue; ng++; if (g(R[0][x], R[1][x]) !== R[2][x]) okg = false; }
        if (!okg || ng < 2) continue;
        const val = (y, x, v) => isH(y, x) ? v : R[y][x];
        for (let v = 0; v <= 999; v++) {
          if (hy < 2 && f(val(hy, 0, v), val(hy, 1, v)) !== val(hy, 2, v)) continue;
          if (g(val(0, hx, v), val(1, hx, v)) !== val(2, hx, v)) continue;
          out.push(v);
        }
      }
    }
    return out;
  }
  return GOPS.filter(([, f]) => R.slice(0, 2).every(x => f(x[0], x[1]) === x[2])).map(([, f]) => f(R[2][0], R[2][1]));
}
function genGrid(r, t) {
  const opsT = t <= 2 ? GOPS.slice(0, 3) : t <= 4 ? GOPS.slice(0, 12) : GOPS;
  for (let tries = 0; tries < 400; tries++) {
    const mode = t >= 5 ? r.pick(t >= 7 ? ['row', 'tri', 'tri', 'rc', 'rc'] : ['row', 'tri', 'rc']) : 'row';
    let rows, name, hide;
    if (mode === 'tri') {
      const [nm, fn] = r.pick(G3HARD); name = nm; rows = [];
      for (let i = 0; i < 3; i++) { const a = r.int(2, 9), b = r.int(1, 9), c = r.int(1, 9); rows.push([a, b, c, fn(a, b, c)]); }
      if (rows.some(x => x[3] < 0 || x[3] > 999) || new Set(rows.map(x => x[3])).size < 3) continue;
      hide = [2, 3];
    } else if (mode === 'rc') {
      const [nf, f] = r.pick(GOPS), [ng, g] = r.pick(GOPS); if (nf === ng) continue; name = nf + '|' + ng;
      rows = [0, 1].map(() => { const a = r.int(2, 12), b = r.int(1, 9); return [a, b, f(a, b)]; });
      rows.push([0, 1, 2].map(x => g(rows[0][x], rows[1][x])));
      if (rows.flat().some(v => !Number.isInteger(v) || v < 0 || v > 999)) continue;
      hide = [r.int(0, 1), 2];
    } else {
      const [nm, fn] = r.pick(opsT); name = nm; rows = [];
      for (let i = 0; i < 3; i++) { const a = r.int(2, t <= 2 ? 12 : 15), b = r.int(1, 9); const c = fn(a, b); rows.push([a, b, c]); }
      if (rows.some(x => !Number.isInteger(x[2]) || x[2] < 0 || x[2] > 999)) continue;
      hide = [2, 2];
    }
    const ans = rows[hide[0]][hide[1]];
    const st = { rows: rows.map((x, y) => x.map((v, k) => y === hide[0] && k === hide[1] ? null : v)), mode, hide };
    const preds = gridPreds(st);
    if (!preds.length || preds.some(p => p !== ans)) continue;
    const pool = [...new Set([ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans - 3, ans * 2, ans + 10, ans - 10].filter(x => x >= 0 && x !== ans))];
    r.shuffle(pool);
    const nOpt = t >= 4 ? 5 : 4;
    if (pool.length < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat(pool.slice(0, nOpt - 1)));
    if (mode === 'row') { delete st.mode; delete st.hide; }
    const q = { kind: 'grid', tier: t, rule: name, ask: GASK[mode], stem: st, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyGrid(q) {
  const preds = gridPreds(q.stem);
  if (!preds.length || preds.some(p => p !== preds[0])) return false;
  const good = q.opts.map((x, i) => x === preds[0] ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 7. ĐỒNG HỒ =============== */
const M12 = 720, mod = (a, m) => ((a % m) + m) % m;
function clockPreds(a) { // a: số phút trong 12 giờ
  const p = [];
  const d = a.slice(1).map((x, i) => mod(x - a[i], M12));
  if (d.every(x => x === d[0])) p.push(mod(a[a.length - 1] + d[0], M12));
  const e = d.slice(1).map((x, i) => x - d[i]);
  if (e.length >= 2 && e.every(x => x === e[0]) && e[0] !== 0) p.push(mod(a[a.length - 1] + d[d.length - 1] + e[0], M12));
  return p;
}
function genClock(r, t) {
  for (let tries = 0; tries < 200; tries++) {
    const a = [];
    let m = r.int(0, 143) * 5;
    if (t >= 5 && r() < .5) { let d = r.pick([5, 10, 15, 20]); const k = r.pick([5, 10, 15]); for (let i = 0; i < 5; i++) { a.push(m); m = mod(m + d, M12); d += k; } }
    else { const st = r.pick(t <= 2 ? [15, 30, 45, 60, 90] : [20, 25, 35, 40, 50, 55, 70, 75, 85, 95, 105, 125, -25, -40, -55]); for (let i = 0; i < 5; i++) { a.push(m); m = mod(m + st, M12); } }
    const shown = a.slice(0, 4), ans = a[4];
    const pr = clockPreds(shown); if (!pr.length || pr.some(x => x !== ans)) continue;
    const pool = [...new Set([ans + 5, ans - 5, ans + 60, ans - 60, ans + 30, ans - 30, ans + 360, ans + 10, ans - 10].map(x => mod(x, M12)))].filter(x => x !== ans && !shown.includes(x));
    r.shuffle(pool);
    const nOpt = t >= 3 ? 5 : 4;
    const opts = r.shuffle([ans].concat(pool.slice(0, nOpt - 1)));
    const q = { kind: 'clock', tier: t, ask: 'Đồng hồ tiếp theo chỉ mấy giờ?', stem: { seq: shown }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyClock(q) {
  const pr = clockPreds(q.stem.seq); if (!pr.length || pr.some(x => x !== pr[0])) return false;
  const good = q.opts.map((x, i) => x === pr[0] ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 8. DOMINO =============== */
function genDomino(r, t) {
  for (let tries = 0; tries < 200; tries++) {
    const wrap = t >= 4;
    const d1 = r.pick(t <= 2 ? [1, -1] : [1, 2, -1, -2, 3]), d2 = r.pick(t <= 2 ? [0, 1, -1] : [1, 2, -1, -2, 3, 0]);
    const a0 = r.int(0, 6), b0 = r.int(0, 6);
    const seq = []; for (let i = 0; i < 5; i++) seq.push([a0 + i * d1, b0 + i * d2]);
    if (!wrap && seq.some(([a, b]) => a < 0 || a > 6 || b < 0 || b > 6)) continue;
    const s = seq.map(([a, b]) => [mod(a, 7), mod(b, 7)]);
    if (d1 === 0 && d2 === 0) continue;
    const ans = s[4];
    const pool = new Map();
    for (let k = 0; k < 60 && pool.size < 4; k++) {
      const c = r() < .3 ? [ans[1], ans[0]] : ans.map((v, i) => r() < .5 ? mod(v + r.pick([1, -1, 2]), 7) : v);
      const ky = c.join(); if (ky === ans.join() || pool.has(ky)) continue; pool.set(ky, c);
    }
    const nOpt = t >= 3 ? 5 : 4; if (pool.size < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat([...pool.values()].slice(0, nOpt - 1)));
    const q = { kind: 'domino', tier: t, ask: 'Quân domino nào tiếp theo? (sau 6 chấm là 0 chấm)', stem: { seq: s.slice(0, 4) }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyDomino(q) {
  const S = q.stem.seq, want = [];
  for (let h = 0; h < 2; h++) { const d = [1, 2, 3].map(i => mod(S[i][h] - S[i - 1][h], 7)); if (!(d[0] === d[1] && d[1] === d[2])) return false; want.push(mod(S[3][h] + d[0], 7)); }
  const good = q.opts.map((o, i) => eqArr(o, want) ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts.map(o => o.join())).size === q.opts.length;
}

/* =============== 9. ĐẾM KHỐI =============== */
/* Khối xếp trên một bàn R×C (bàn có vẽ ô nên đọc được vị trí). Bản đồ độ cao h[y][x] ≥ 0; hàng y lớn và cột x lớn ở gần
   người nhìn, không cao hơn ô phía sau ("bậc thang"), nên đỉnh mọi cột đều thấy và chiều cao mỗi cột đọc ra được.
   Khối nằm dưới đỉnh mà bị cột phía trước che hết vẫn phải có (không khối nào lơ lửng), nên số khối suy ra duy nhất.
   tool/thuthachiq-geo-test.js vẽ mọi bản đồ độ cao trên bàn nhỏ để kiểm: không cách xếp nào khác cho cùng hình mà khác số khối. */
const CUBE_DIM = [[2, 2, 2], [2, 3, 3], [3, 3, 3], [3, 3, 4], [3, 4, 4], [4, 4, 5], [4, 5, 5]]; // [R, C, H] theo bậc
function cubeHidden(h) { // số khối không thấy mặt nào (người nhìn ở phía +x, +y, +z)
  const R = h.length, C = h[0].length, M = Math.max(R, C, ...h.flat()) + 2;
  const occ = (x, y, z) => x >= 0 && y >= 0 && x < C && y < R && z >= 0 && z < h[y][x];
  let n = 0;
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) for (let z = 0; z < h[y][x]; z++) {
    // trọng tâm 6 tam giác của 3 mặt thấy được; tia về phía người nhìn đi qua ô nào thì ô đó che
    const tri = [[x + 1 / 3, y + 1 / 3, z + 1], [x + 2 / 3, y + 2 / 3, z + 1], [x + 2 / 3, y + 1, z + 1 / 3], [x + 1 / 3, y + 1, z + 2 / 3], [x + 1, y + 2 / 3, z + 1 / 3], [x + 1, y + 1 / 3, z + 2 / 3]];
    const seen = tri.some(([a, b, c]) => { for (let k = 0; k < 3 * M; k++) { const d = 1 / 6 + k / 3; if (occ(Math.floor(a + d), Math.floor(b + d), Math.floor(c + d))) return false; } return true; });
    if (!seen) n++;
  }
  return n;
}
function genCubes(r, t) {
  const [R, C, H] = CUBE_DIM[Math.min(t, CUBE_DIM.length) - 1], lo = t >= 4 ? 0 : 1, needHid = t >= 6 ? 4 : t >= 4 ? 2 : 0;
  for (let tries = 0; tries < 300; tries++) {
    const h = [];
    for (let y = 0; y < R; y++) { h.push([]); for (let x = 0; x < C; x++) {
      let mx = H; if (y > 0) mx = Math.min(mx, h[y - 1][x]); if (x > 0) mx = Math.min(mx, h[y][x - 1]);
      h[y].push(y + x === 0 ? r.int(H - 1, H) : Math.max(lo, mx - r.pick(t >= 5 ? [0, 0, 1, 1, 2] : [0, 1, 1, 2]))); } }
    if (h[R - 1][0] < 1 || h[0][C - 1] < 1) continue;           // bàn dùng hết bề ngang, bề sâu
    const ans = h.flat().reduce((a, b) => a + b, 0), hid = cubeHidden(h);
    if (ans < 4 || hid < needHid) continue;
    const nOpt = t >= 6 ? 5 : 4;
    const pool = [...new Set([ans - hid, ans - 1, ans + 1, ans - 2, ans + 2, ans + 3, ans - 3].filter(x => x > 0 && x !== ans))];
    const first = hid ? [ans - hid] : []; // lỗi hay gặp: chỉ đếm khối nhìn thấy
    const rest = r.shuffle(pool.filter(x => !first.includes(x)));
    const opts = r.shuffle([ans].concat(first, rest).slice(0, nOpt));
    const q = { kind: 'cubes', tier: t, ask: 'Có bao nhiêu khối lập phương trên bàn? (không khối nào lơ lửng)', stem: { h }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyCubes(q) {
  const h = q.stem.h; if (!h.length || !h[0].length || h[0][0] < 1) return false;
  for (let y = 0; y < h.length; y++) for (let x = 0; x < h[0].length; x++) { if (!(h[y][x] >= 0)) return false; if (y && h[y][x] > h[y - 1][x]) return false; if (x && h[y][x] > h[y][x - 1]) return false; }
  const v = h.flat().reduce((a, b) => a + b, 0);
  const good = q.opts.map((x, i) => x === v ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 10. SOI GƯƠNG =============== */
const gKey = g => g.map(r => r.join('')).join('/');
const flipH = g => g.map(r => r.slice().reverse());
const flipV = g => g.slice().reverse().map(r => r.slice());
const rot180 = g => flipV(flipH(g));
const transp = g => g[0].map((_, c) => g.map(r => r[c]));
function genMirror(r, t) {
  for (let tries = 0; tries < 200; tries++) {
    const N = t <= 2 ? 4 : 5, cols = t <= 2 ? 1 : t <= 5 ? 2 : 3;
    const g = []; for (let y = 0; y < N; y++) { g.push([]); for (let x = 0; x < N; x++) g[y].push(r() < .38 ? r.int(1, cols) : 0); }
    const filled = g.flat().filter(v => v).length; if (filled < N + 1) continue;
    const axis = r.pick(['v', 'h']);
    const ans = axis === 'v' ? flipH(g) : flipV(g);
    const cand = [axis === 'v' ? flipV(g) : flipH(g), rot180(g), g.map(r => r.slice()), transp(g)];
    if (t >= 4) { const near = ans.map(r => r.slice()); const y = r.int(0, N - 1), x = r.int(0, N - 1); near[y][x] = near[y][x] ? 0 : r.int(1, cols); cand.push(near); }
    const pool = new Map(); for (const c of cand) { const k = gKey(c); if (k !== gKey(ans) && !pool.has(k)) pool.set(k, c); }
    const nOpt = t >= 4 ? 5 : 4; if (pool.size < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat(r.shuffle([...pool.values()]).slice(0, nOpt - 1)));
    const q = { kind: 'mirror', tier: t, ask: 'Hình nào là ảnh của hình mẫu trong gương?', stem: { g, axis }, opts, ans: opts.findIndex(o => gKey(o) === gKey(ans)) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyMirror(q) {
  const want = gKey(q.stem.axis === 'v' ? flipH(q.stem.g) : flipV(q.stem.g));
  const ks = q.opts.map(gKey); const good = ks.map((k, i) => k === want ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(ks).size === ks.length;
}

/* =============== 11. GẤP HÌNH LẬP PHƯƠNG =============== */
const NETS = [ // 11 lưới trải của hình lập phương (x, y)
  [[0,1],[1,1],[2,1],[3,1],[0,0],[0,2]], [[0,1],[1,1],[2,1],[3,1],[0,0],[1,2]], [[0,1],[1,1],[2,1],[3,1],[0,0],[2,2]], [[0,1],[1,1],[2,1],[3,1],[0,0],[3,2]],
  [[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]], [[0,1],[1,1],[2,1],[3,1],[1,0],[2,2]],
  [[0,0],[1,0],[1,1],[2,1],[3,1],[1,2]].map(p => p), [[0,0],[1,0],[1,1],[2,1],[3,1],[2,2]], [[0,0],[1,0],[1,1],[2,1],[3,1],[3,2]],
  [[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]], [[0,0],[1,0],[2,0],[2,1],[3,1],[4,1]]
];
function foldNet(cells) { // lăn xúc xắc trên lưới; trả về nhãn của 6 mặt {U,D,N,S,E,W}
  const at = new Map(cells.map((p, i) => [p.join(), i]));
  const seen = new Set([cells[0].join()]);
  const st = [[cells[0], { U: 'U', D: 'D', N: 'N', S: 'S', E: 'E', W: 'W' }]];
  // o: hướng thế giới → mặt gốc đang ở hướng đó
  const roll = (o, dir) => {
    const n = Object.assign({}, o);
    if (dir === 'E') { n.D = o.E; n.E = o.U; n.U = o.W; n.W = o.D; }
    if (dir === 'W') { n.D = o.W; n.W = o.U; n.U = o.E; n.E = o.D; }
    if (dir === 'S') { n.D = o.S; n.S = o.U; n.U = o.N; n.N = o.D; }
    if (dir === 'N') { n.D = o.N; n.N = o.U; n.U = o.S; n.S = o.D; }
    return n;
  };
  const face = { D: 0 };
  while (st.length) {
    const [p, o] = st.pop();
    face[o.D] = at.get(p.join());
    for (const [dir, dx, dy] of [['E', 1, 0], ['W', -1, 0], ['S', 0, 1], ['N', 0, -1]]) {
      const q = [p[0] + dx, p[1] + dy], k = q.join();
      if (at.has(k) && !seen.has(k)) { seen.add(k); st.push([q, roll(o, dir)]); }
    }
  }
  // Lăn xúc xắc tương đương gấp các cạnh lên (màu nằm trong). Đề in mặt màu ra ngoài, tức gấp xuống: đổi trên ↔ dưới.
  return { U: face.D, D: face.U, N: face.N, S: face.S, E: face.E, W: face.W }; // mặt → chỉ số ô trên lưới
}
const ROT24 = (() => { // 24 hướng: liệt kê (trên, trước, phải) theo mặt gốc
  const out = []; const opp = { U: 'D', D: 'U', N: 'S', S: 'N', E: 'W', W: 'E' };
  // bộ ba (trên, trước, phải) thuận chiều với (U, S, E)
  const vec = { U: [0, 0, 1], D: [0, 0, -1], N: [0, -1, 0], S: [0, 1, 0], E: [1, 0, 0], W: [-1, 0, 0] };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const ref = cross(vec.S, vec.E).join(); // hướng tham chiếu của (trước × phải) so với trên
  const refUp = vec.U.join();
  for (const top in vec) for (const fr in vec) for (const rt in vec) {
    if (top === fr || top === rt || fr === rt || opp[top] === fr || opp[top] === rt || opp[fr] === rt) continue;
    const c = cross(vec[fr], vec[rt]).join();
    if ((c === vec[top].join()) === (ref === refUp)) out.push([top, fr, rt]);
  }
  return out;
})();
/* Gấp có hướng (bậc 6 trở lên mỗi ô có mũi tên). Toạ độ thật: tấm bìa trên bàn z=0, mặt in hướng lên +z, x sang phải,
   y = lên trên màn hình (ô (cx, cy) của lưới, cy tăng xuống dưới). Ô gốc đứng yên, ô con gập quanh cạnh chung xuống phía
   dưới (mặt in ra ngoài): phép quay H_e đưa hướng e (từ cha sang con) → −z và z → e. Quay của ô = quay của cha · H_e. */
const v3dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const v3crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const v3neg = a => a.map(v => -v || 0);
const v3eq = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
function foldNet3(cells) { // → mỗi ô { n: pháp tuyến ngoài, r: hướng "phải" của ô, u: hướng "lên" của ô } sau khi gấp
  const at = new Map(cells.map((p, i) => [p.join(), i]));
  const app = (M, v) => [0, 1, 2].map(k => M[0][k] * v[0] + M[1][k] * v[1] + M[2][k] * v[2]); // M: ảnh của x, y, z
  const Z = [0, 0, 1];
  const rot = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], st = [0];
  while (st.length) {
    const i = st.pop(), [x, y] = cells[i];
    for (const [dx, dy, e] of [[1, 0, [1, 0, 0]], [-1, 0, [-1, 0, 0]], [0, 1, [0, -1, 0]], [0, -1, [0, 1, 0]]]) {
      const j = at.get((x + dx) + ',' + (y + dy)); if (j === undefined || rot[j]) continue;
      const a = v3crs(Z, e);
      const He = v => { const pa = v3dot(v, a), pe = v3dot(v, e), pz = v3dot(v, Z); return [0, 1, 2].map(k => pa * a[k] - pe * Z[k] + pz * e[k]); };
      rot[j] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(b => app(rot[i], He(b))); st.push(j);
    }
  }
  if (rot.filter(Boolean).length !== 6 || cells.length !== 6) return null;
  const out = rot.map(M => ({ n: M[2], r: M[0], u: M[1] }));
  if (new Set(out.map(o => o.n.join())).size !== 6) return null;
  return out;
}
const ROTS24 = (() => { // 24 phép quay của khối: ma trận hoán vị có dấu, định thức +1 (theo hàng)
  const out = [];
  for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) for (let sg = 0; sg < 8; sg++) {
    const M = p.map((c, i) => { const row = [0, 0, 0]; row[c] = sg >> i & 1 ? -1 : 1; return row; });
    if (v3dot(v3crs(M[0], M[1]), M[2]) === 1) out.push(M);
  }
  return out;
})();
/* Hình vẽ (isoCube): toạ độ vẽ (X, Y, Z) chiếu ra ((X−Y)a, (X+Y)b − Zc); mặt trên +Z, mặt trước (trái-dưới) +Y, mặt phải +X.
   Đây là camera thật nhìn từ (1,1,1) với x ↔ y đổi chỗ: mặt +x thật hiện bên trái, +y thật hiện bên phải.
   Khung 2D của từng mặt để vẽ mũi tên (trong toạ độ vẽ): hướng k = 0 lên (−down), 1 phải, 2 xuống, 3 trái. */
const NET_FRAMES = { top: { right: [1, 0, 0], down: [0, 1, 0] }, front: { right: [1, 0, 0], down: [0, 0, -1] }, right: { right: [0, -1, 0], down: [0, 0, -1] } };
function netViews(stem) { // mọi hình nhìn được: [màu trên, màu trước, màu phải] (+ [hướng trên, trước, phải] nếu có mũi tên)
  const F = foldNet3(stem.cells); if (!F) return null;
  const out = [];
  const dirIn = (face, w) => { const f = NET_FRAMES[face]; return v3eq(w, v3neg(f.down)) ? 0 : v3eq(w, f.right) ? 1 : v3eq(w, f.down) ? 2 : v3eq(w, v3neg(f.right)) ? 3 : -1; };
  for (const M of ROTS24) {
    const Qv = v => M.map(row => v3dot(row, v) || 0);
    const find = w => F.findIndex(f => v3eq(Qv(f.n), w));
    const cell = [find([0, 0, 1]), find([1, 0, 0]), find([0, 1, 0])]; // trên, trước-trái (+x thật), phải (+y thật)
    const v = cell.map(i => stem.cols[i]);
    if (stem.dirs) ['top', 'front', 'right'].forEach((face, k) => {
      const f = F[cell[k]], a = [f.u, f.r, v3neg(f.u), v3neg(f.r)][stem.dirs[cell[k]]], p = Qv(a);
      v.push(dirIn(face, [p[1], p[0], p[2]])); // toạ độ thật → toạ độ vẽ (đổi x ↔ y)
    });
    out.push(v);
  }
  return out;
}
function genNet(r, t) {
  for (let tries = 0; tries < 100; tries++) {
    let cells = r.pick(NETS).map(p => p.slice());
    const k = r.int(0, 3); for (let i = 0; i < k; i++) cells = cells.map(([x, y]) => [-y, x]);
    if (r() < .5) cells = cells.map(([x, y]) => [-x, y]);
    const mx = Math.min(...cells.map(p => p[0])), my = Math.min(...cells.map(p => p[1]));
    cells = cells.map(([x, y]) => [x - mx, y - my]);
    const cols = r.shuffle([0, 1, 2, 3, 4, 5]);           // màu của từng ô
    const stem = { cells, cols };
    if (t >= 6) stem.dirs = cells.map(() => r.int(0, 3));  // mũi tên trên từng ô
    const valid = netViews(stem); if (!valid) continue;
    const vk = new Set(valid.map(v => v.join()));
    const ans = r.pick(valid);
    const pool = new Map();
    const nOpt = t >= 5 ? 5 : 4;
    if (stem.dirs) {
      // nhiễu: mỗi phương án là một cách nhìn đúng màu khác nhau, nhưng có mặt bị xoay sai (bậc 7–8 chỉ sai một mặt, lệch 90°)
      const others = r.shuffle(valid.filter(v => v.slice(0, 3).join() !== ans.slice(0, 3).join()));
      for (const v of others) {
        if (pool.size >= nOpt - 1) break;
        const c = v.slice(), faces = r.shuffle([0, 1, 2]).slice(0, t >= 7 ? 1 : r.int(1, 2));
        for (const f of faces) c[3 + f] = (c[3 + f] + (t >= 7 ? r.pick([1, 3]) : r.int(1, 3))) % 4;
        const ky = c.join(); if (vk.has(ky) || pool.has(ky)) continue; pool.set(ky, c);
      }
    } else {
      const face = foldNet(cells); if (Object.keys(face).length !== 6) continue;
      const col = f => cols[face[f]];
      const opp = { U: 'D', D: 'U', N: 'S', S: 'N', E: 'W', W: 'E' };
      const pairs = Object.keys(opp).map(f => [col(f), col(opp[f])]);
      for (let i = 0; i < 60 && pool.size < 4; i++) {
        let c;
        if (r() < .5) { const v = r.pick(valid); c = [v[0], v[2], v[1]]; }            // ngược chiều (ảnh gương)
        else { const [a, b] = r.pick(pairs); const o = cols.filter(x => x !== a && x !== b); c = r.shuffle([a, b, r.pick(o)]); } // có hai mặt đối diện
        const ky = c.join(); if (vk.has(ky) || pool.has(ky)) continue; pool.set(ky, c);
      }
    }
    if (pool.size < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat([...pool.values()].slice(0, nOpt - 1)));
    const q = { kind: 'net', tier: t, ask: stem.dirs ? 'Gấp tấm bìa thành hình lập phương (để ý hướng mũi tên). Hình nào có thể là nó?' : 'Gấp tấm bìa thành hình lập phương. Hình nào có thể là nó?', stem, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyNet(q) {
  const views = netViews(q.stem); if (!views) return false;
  const L = q.stem.dirs ? 6 : 3;
  if (q.opts.some(o => o.length !== L)) return false;
  const vk = new Set(views.map(v => v.join()));
  if (!q.stem.dirs) { // đối chiếu với cách gấp cũ (lăn xúc xắc)
    const face = foldNet(q.stem.cells); if (Object.keys(face).length !== 6) return false;
    const old = new Set(ROT24.map(tr => tr.map(f => q.stem.cols[face[f]]).join()));
    if (old.size !== vk.size || [...vk].some(k => !old.has(k))) return false;
  }
  const good = q.opts.map((o, i) => vk.has(o.join()) ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts.map(o => o.join())).size === q.opts.length;
}

/* =============== 12. CÂN THĂNG BẰNG =============== */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function genBalance(r, t) {
  if (t >= 5) return genBalanceHard(r, t);
  for (let tries = 0; tries < 300; tries++) {
    const n = t <= 3 ? 3 : 4;
    const syms = r.shuffle([0, 1, 2, 3, 4, 5]).slice(0, n);
    const w = []; for (let i = 0; i < n; i++) w.push(r.int(1, 6));
    if (new Set(w).size < n - (t <= 3 ? 0 : 1)) continue;
    const eqs = []; // { L: [counts], R: [counts] }
    let ok = true;
    for (let i = 0; i + 1 < n; i++) {
      const g = gcd(w[i], w[i + 1]); const p = w[i + 1] / g, q = w[i] / g;
      if (p > 4 || q > 4) { ok = false; break; }
      const L = Array(n).fill(0), R = Array(n).fill(0); L[i] = p; R[i + 1] = q;
      if (t >= 6 && i === n - 2 && r() < .5) { // vế trái thêm một loại khác cho khó
        const extra = 0; const L2 = L.slice(); L2[extra] += 1; const tot = L2.reduce((s, c, k) => s + c * w[k], 0);
        if (tot % w[i + 1] === 0 && tot / w[i + 1] <= 6 && i !== extra) { eqs.push({ L: L2, R: (() => { const x = Array(n).fill(0); x[i + 1] = tot / w[i + 1]; return x; })() }); continue; }
      }
      eqs.push({ L, R });
    }
    if (!ok) continue;
    r.shuffle(eqs);
    const k = r.int(1, 3), a = w[0] * k;
    if (a % w[n - 1]) continue;
    const ans = a / w[n - 1]; if (ans > 24) continue;
    const pool = [...new Set([ans + 1, ans - 1, ans + 2, ans - 2, ans * 2, k * eqs.length, ans + k].filter(x => x > 0 && x !== ans))];
    r.shuffle(pool); if (pool.length < 3) continue;
    const opts = r.shuffle([ans].concat(pool.slice(0, 3)));
    const q = { kind: 'balance', tier: t, ask: 'Các cân đều thăng bằng. Cần bao nhiêu hình bên phải để cân cuối thăng bằng?', stem: { syms, eqs, k, a: 0, b: n - 1 }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
/* Bậc cao: nhiều cân hơn, mỗi cân có thể chứa hai loại hình, câu hỏi phải thế dây chuyền qua nhiều cân. */
function genBalanceHard(r, t) {
  const n = t <= 6 ? 4 : 5;
  for (let tries = 0; tries < 400; tries++) {
    const syms = r.shuffle([0, 1, 2, 3, 4, 5]).slice(0, n);
    const w = []; for (let i = 0; i < n; i++) w.push(r.int(1, 9));
    if (new Set(w).size < n) continue;
    const side = (kinds, tot) => { // tìm số lượng cho các loại để tổng = tot, ≤ 8 hình
      if (kinds.length === 1) { const c = tot / w[kinds[0]]; return Number.isInteger(c) && c >= 1 && c <= 6 ? [[kinds[0], c]] : null; }
      const opt = [];
      for (let c1 = 1; c1 <= 4; c1++) for (let c2 = 1; c2 <= 4; c2++) if (c1 * w[kinds[0]] + c2 * w[kinds[1]] === tot) opt.push([[kinds[0], c1], [kinds[1], c2]]);
      return opt.length ? r.pick(opt) : null;
    };
    const eqs = [];
    for (let e = 0; e < 60 && eqs.length < n - 1; e++) {
      const ks = r.shuffle([...Array(n).keys()]);
      const nl = r() < .6 ? 2 : 1, nr = t >= 7 && r() < .35 ? 2 : 1;
      const Lk = ks.slice(0, nl), Rk = ks.slice(nl, nl + nr);
      const Lc = Lk.map(() => r.int(1, nl === 1 ? 4 : 3));
      const tot = Lk.reduce((sum, k, i) => sum + Lc[i] * w[k], 0);
      const Rs = side(Rk, tot); if (!Rs) continue;
      const L = Array(n).fill(0), R = Array(n).fill(0);
      Lk.forEach((k, i) => L[k] = Lc[i]); Rs.forEach(([k, c]) => R[k] = c);
      if (L.reduce((x, y) => x + y, 0) > 8 || R.reduce((x, y) => x + y, 0) > 8) continue;
      const key = L.join() + '|' + R.join(); if (eqs.some(q => q.L.join() + '|' + q.R.join() === key)) continue;
      eqs.push({ L, R });
    }
    if (eqs.length !== n - 1) continue;
    const b = n - 1, a = r.int(0, n - 2);
    let a2 = -1, k2 = 0; if (t >= 7 && r() < .5) { a2 = r.pick([...Array(n - 1).keys()].filter(i => i !== a)); k2 = r.int(1, 2); }
    const k = r.int(1, 3), tot = k * w[a] + k2 * (a2 >= 0 ? w[a2] : 0);
    if (tot % w[b]) continue;
    const ans = tot / w[b]; if (ans > 24 || ans < 1) continue;
    // phải thế dây chuyền: không cân nào chỉ chứa các hình của câu hỏi
    const asked = new Set([a, b, a2]);
    if (eqs.some(e => e.L.every((c, i) => !c || asked.has(i)) && e.R.every((c, i) => !c || asked.has(i)))) continue;
    const pool = [...new Set([ans + 1, ans - 1, ans + 2, ans - 2, ans * 2, ans + k].filter(x => x > 0 && x !== ans))];
    r.shuffle(pool); if (pool.length < 3) continue;
    const opts = r.shuffle([ans].concat(pool.slice(0, 3)));
    const stem = { syms, eqs, k, a, b }; if (a2 >= 0) { stem.a2 = a2; stem.k2 = k2; }
    const q = { kind: 'balance', tier: t, ask: 'Các cân đều thăng bằng. Cần bao nhiêu hình bên phải để cân cuối thăng bằng?', stem, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyBalance(q) {
  const E = q.stem.eqs, n = q.stem.syms.length;
  if (q.stem.b !== n - 1) return false;
  // ẩn w0..w(n-2), cố định w(n-1) = 1
  const A = E.map(e => e.L.slice(0, n - 1).map((c, i) => c - e.R[i])), b = E.map(e => e.R[n - 1] - e.L[n - 1]);
  if (A.length !== n - 1) return false;
  const s = solveLin(A, b); if (!s || s.some(x => !(x > 0))) return false;
  const v = q.stem.k * s[q.stem.a] + (q.stem.k2 ? q.stem.k2 * s[q.stem.a2] : 0); if (Math.abs(v - Math.round(v)) > 1e-6) return false;
  const good = q.opts.map((x, i) => x === Math.round(v) ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 13. MÃ HOÁ CHỮ =============== */
const WORDS = ['MEO', 'CHO', 'VIT', 'BAN', 'NHA', 'SACH', 'BUT', 'HOA', 'CAY', 'TRANG', 'MAY', 'DEN', 'CUA', 'BIEN', 'SONG', 'NUI', 'MUA', 'GIO', 'LUA', 'TAO', 'CAM', 'DUA', 'GHE', 'BONG', 'TRUONG', 'LOP', 'THUYEN', 'RONG', 'KHE', 'NGUA', 'TRAU', 'CHIM', 'SAO', 'TRE', 'DIEU', 'BANH', 'XOAI', 'MUOI', 'DUONG', 'LANG'];
const A26 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const enc = (w, f) => w.split('').map((ch, i) => A26[mod(A26.indexOf(ch) + f(i, w.length), 26)]).join('');
const rev = w => w.split('').reverse().join('');
const encN = (w, f) => w.split('').map((ch, i) => mod(A26.indexOf(ch) + f(i), 26) + 1).join('-'); // chữ → số (A = 1)
const CODE_RULES = (() => {
  const R = [];
  for (let k = -5; k <= 5; k++) if (k) R.push({ id: 's' + k, f: w => enc(w, () => k) });
  for (let k = -3; k <= 3; k++) R.push({ id: 'r' + k, f: w => enc(rev(w), () => k) });
  for (let k = 1; k <= 3; k++) R.push({ id: 'a' + k, f: w => enc(w, i => i % 2 ? -k : k) });
  for (let k = 1; k <= 2; k++) R.push({ id: 'p' + k, f: w => enc(w, i => (i + 1) * k) });
  R.push({ id: 'm', f: w => w.split('').map(ch => A26[25 - A26.indexOf(ch)]).join('') }); // A↔Z
  // bậc cao: dời không đều theo vị trí, đảo ngược rồi dời
  R.push({ id: 'p0', f: w => enc(w, i => i) }); // dời 0, 1, 2, …
  R.push({ id: 'pn', f: w => enc(w, i => -(i + 1)) }); // lùi 1, 2, 3, …
  R.push({ id: 'q', f: w => enc(w, i => 2 * i + 1) }); // dời 1, 3, 5, …
  for (let k = 1; k <= 2; k++) R.push({ id: 'rp' + k, f: w => enc(rev(w), i => (i + 1) * k) });
  R.push({ id: 'rp0', f: w => enc(rev(w), i => i) });
  R.push({ id: 'rpn', f: w => enc(rev(w), i => -(i + 1)) });
  // bậc cao: chữ → số
  for (let k = 0; k <= 2; k++) R.push({ id: 'n' + k, f: w => encN(w, () => k) }); // A = 1 (+k)
  R.push({ id: 'nz', f: w => w.split('').map(ch => 26 - A26.indexOf(ch)).join('-') }); // Z = 1
  R.push({ id: 'nr', f: w => encN(rev(w), () => 0) }); // đảo ngược rồi A = 1
  R.push({ id: 'np', f: w => encN(w, i => i) }); // A = 1 rồi cộng thêm vị trí 0, 1, 2, …
  return R;
})();
const isNumCode = c => c.indexOf('-') >= 0;
function genCode(r, t) {
  const ids = t <= 3 ? CODE_RULES.filter(x => /^s[-]?[1-3]$/.test(x.id)) : t <= 4 ? CODE_RULES.filter(x => /^(s|r|a)-?\d$/.test(x.id))
    : t <= 5 ? CODE_RULES.filter(x => /^(r-?\d|a\d|p\d|p0|pn|q)$/.test(x.id)) : CODE_RULES.filter(x => /^(p\d|p0|pn|q|rp|m|n)/.test(x.id));
  for (let tries = 0; tries < 300; tries++) {
    const rule = r.pick(ids), num = rule.id[0] === 'n';
    const w1 = r.pick(WORDS); let w2 = r.pick(WORDS);
    if (w2 === w1 || w2.length > w1.length + 1) continue;
    if (num && (w1.length > 5 || w2.length > 5)) continue; // dãy số dài khó đọc
    if (/^r/.test(rule.id) && w1 === rev(w1)) continue;
    const c1 = rule.f(w1), ans = rule.f(w2);
    const fit = CODE_RULES.filter(x => x.f(w1) === c1).map(x => x.f(w2));
    if (fit.some(x => x !== ans)) continue;
    const pool = new Set();
    for (const x of CODE_RULES) { const v = x.f(w2); if (v !== ans && isNumCode(v) === num) pool.add(v); }
    let near;
    if (num) { const a = ans.split('-').map(Number); const i = r.int(0, a.length - 1); a[i] = mod(a[i] - 1 + r.pick([1, -1]), 26) + 1; near = a.join('-'); }
    else { const a = ans.split(''); const i = r.int(0, a.length - 1); a[i] = A26[mod(A26.indexOf(a[i]) + r.pick([1, -1]), 26)]; near = a.join(''); }
    pool.add(near); pool.delete(ans);
    const pl = r.shuffle([...pool]).sort((a, b) => (b === near ? 1 : 0) - (a === near ? 1 : 0));
    if (pl.length < 3) continue;
    const opts = r.shuffle([ans].concat(pl.slice(0, 3)));
    const q = { kind: 'code', tier: t, rule: rule.id, ask: 'Nếu ' + w1 + ' được viết thành ' + c1 + ' thì ' + w2 + ' được viết thành gì?', stem: { w1, c1, w2 }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyCode(q) {
  const fit = CODE_RULES.filter(x => x.f(q.stem.w1) === q.stem.c1).map(x => x.f(q.stem.w2));
  if (!fit.length || fit.some(x => x !== fit[0])) return false;
  const good = q.opts.map((x, i) => x === fit[0] ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 14. SUY LUẬN THỨ TỰ =============== */
const NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hoa', 'Khang', 'Lan', 'Minh', 'Nga', 'Phúc'];
const TRAITS = [['cao hơn', 'thấp hơn', 'Ai cao nhất?', 'Ai thấp nhất?', 'Ai cao thứ hai?'], ['chạy nhanh hơn', 'chạy chậm hơn', 'Ai chạy nhanh nhất?', 'Ai chạy chậm nhất?', 'Ai chạy nhanh thứ hai?'], ['nặng hơn', 'nhẹ hơn', 'Ai nặng nhất?', 'Ai nhẹ nhất?', 'Ai nặng thứ hai?'], ['nhiều tuổi hơn', 'ít tuổi hơn', 'Ai nhiều tuổi nhất?', 'Ai ít tuổi nhất?', 'Ai nhiều tuổi thứ hai?']];
function perms(n) { const out = []; const a = [...Array(n).keys()]; const go = k => { if (k === n) { out.push(a.slice()); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; go(k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; go(0); return out; }
const PERMS = [null, null, null, perms(3), perms(4), perms(5), perms(6)];
/* Manh mối: [x, y] (x hơn y) hoặc { t, … } cho bậc cao:
   adj: x hơn y và không ai ở giữa; btw: x ở giữa y (hơn x) và z (kém x); top/bot: x không phải người nhất/bét;
   cnt: x hơn đúng c người. rk[người] = hạng, 0 = hơn nhất. */
function clueOk(c, rk, n) {
  if (Array.isArray(c)) return rk[c[0]] < rk[c[1]];
  switch (c.t) {
    case 'adj': return rk[c.x] + 1 === rk[c.y];
    case 'btw': return rk[c.y] < rk[c.x] && rk[c.x] < rk[c.z];
    case 'top': return rk[c.x] !== 0;
    case 'bot': return rk[c.x] !== n - 1;
    case 'cnt': return n - 1 - rk[c.x] === c.c;
  }
  return false;
}
function logicAnswers(n, clues, qt) { // trả về tập đáp án có thể (vét cạn mọi thứ tự)
  const res = new Set();
  for (const p of PERMS[n]) { // p[rank] = người, rank 0 = hơn nhất
    const rk = []; p.forEach((who, i) => rk[who] = i);
    if (clues.every(c => clueOk(c, rk, n))) res.add(qt === 0 ? p[0] : qt === 1 ? p[n - 1] : p[1]);
  }
  return res;
}
function logicLine(c, who, tr, r) {
  const best = tr[2].slice(3, -1), worst = tr[3].slice(3, -1);
  if (Array.isArray(c)) { const [x, y] = c; return r() < .5 ? who[x] + ' ' + tr[0] + ' ' + who[y] + '.' : who[y] + ' ' + tr[1] + ' ' + who[x] + '.'; }
  switch (c.t) {
    case 'adj': return r() < .5 ? who[c.x] + ' ' + tr[0] + ' ' + who[c.y] + ' và không ai đứng giữa hai bạn.' : 'Không ai đứng giữa ' + who[c.x] + ' và ' + who[c.y] + '; ' + who[c.y] + ' ' + tr[1] + ' ' + who[c.x] + '.';
    case 'btw': return r() < .5 ? who[c.x] + ' ' + tr[1] + ' ' + who[c.y] + ' nhưng ' + tr[0] + ' ' + who[c.z] + '.' : who[c.x] + ' ' + tr[0] + ' ' + who[c.z] + ' nhưng ' + tr[1] + ' ' + who[c.y] + '.';
    case 'top': return who[c.x] + ' không phải người ' + best + '.';
    case 'bot': return who[c.x] + ' không phải người ' + worst + '.';
    case 'cnt': return who[c.x] + ' ' + tr[0] + ' đúng ' + c.c + ' bạn.';
  }
}
function genLogic(r, t) {
  for (let tries = 0; tries < 200; tries++) {
    const n = t <= 3 ? 3 : t <= 5 ? 4 : t <= 7 ? 5 : 6;
    const hard = t >= 5;
    const who = r.shuffle(NAMES.slice()).slice(0, n);
    const order = r.shuffle([...Array(n).keys()]); // order[0] hơn nhất
    const rk = []; order.forEach((p, i) => rk[p] = i);
    const qt = t <= 3 ? r.int(0, 1) : r.int(0, 2);
    const all = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([order[i], order[j]]);
    let pool = r.shuffle(all);
    if (hard) { // manh mối gián tiếp, ưu tiên xếp trước
      const ind = [];
      for (let i = 0; i + 1 < n; i++) ind.push({ t: 'adj', x: order[i], y: order[i + 1] });
      for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) for (let m = i + 1; m < j; m++) ind.push({ t: 'btw', x: order[m], y: order[i], z: order[j] });
      for (let i = 1; i < n; i++) ind.push({ t: 'top', x: order[i] });
      for (let i = 0; i + 1 < n; i++) ind.push({ t: 'bot', x: order[i] });
      for (let i = 1; i + 2 < n; i++) ind.push({ t: 'cnt', x: order[i], c: n - 1 - i });
      r.shuffle(ind);
      pool = ind.slice(0, 4 + n).concat(pool.slice(0, 3), ind.slice(4 + n));
    }
    let clues = [];
    for (const c of pool) { clues.push(c); if (logicAnswers(n, clues, qt).size === 1) break; }
    if (logicAnswers(n, clues, qt).size !== 1) continue;
    // bỏ manh mối thừa để đề gọn và khó hơn
    for (let i = clues.length - 1; i >= 0; i--) { const tryC = clues.filter((_, k) => k !== i); if (logicAnswers(n, tryC, qt).size === 1) clues = tryC; }
    if (!hard && clues.length < n - 1) continue;
    if (hard) {
      const indN = clues.filter(c => !Array.isArray(c)).length;
      if (indN < 2 || clues.length < (n <= 5 ? n - 1 : n - 2) || clues.length > n + 1) continue;
      // câu hỏi không được đọc thẳng từ một manh mối
      if (clues.some(c => c.t === 'cnt' && ((qt === 0 && c.c === n - 1) || (qt === 1 && c.c === 0) || (qt === 2 && c.c === n - 2)))) continue;
    }
    if (hard) r.shuffle(clues);
    const tr = r.pick(TRAITS);
    const lines = clues.map(c => logicLine(c, who, tr, r));
    const ansIdx = [...logicAnswers(n, clues, qt)][0];
    const opts = r.shuffle(who.slice()).slice(0, Math.min(n, 5));
    if (!opts.includes(who[ansIdx])) continue;
    const q = { kind: 'logic', tier: t, ask: tr[2 + qt], stem: { who, clues, qt, lines }, opts, ans: opts.indexOf(who[ansIdx]) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyLogic(q) {
  const s = logicAnswers(q.stem.who.length, q.stem.clues, q.stem.qt);
  if (s.size !== 1) return false;
  const name = q.stem.who[[...s][0]];
  const good = q.opts.map((x, i) => x === name ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 15. THÁP SỐ =============== */
const POPS = [['+', (a, b) => a + b], ['×', (a, b) => a * b], ['|−|', (a, b) => Math.abs(a - b)], ['+1', (a, b) => a + b + 1], ['−1', (a, b) => a + b - 1], ['×2', (a, b) => (a + b) * 2],
  // bậc 5+: kết hợp nhân, trừ, hiệu tuyệt đối (để chung trong tập verify cùng các luật gần giống)
  ['×−1', (a, b) => a * b - 1], ['×+1', (a, b) => a * b + 1], ['×−+', (a, b) => a * b - a - b], ['×+|−|', (a, b) => a * b + Math.abs(a - b)], ['×−|−|', (a, b) => a * b - Math.abs(a - b)],
  ['|−|×2', (a, b) => Math.abs(a - b) * 2], ['|−|+1', (a, b) => Math.abs(a - b) + 1], ['+×|−|', (a, b) => (a + b) * Math.abs(a - b)], ['2a−b', (a, b) => 2 * a - b], ['2b−a', (a, b) => 2 * b - a]];
const PMUL = { '×': 1, '×−1': 1, '×+1': 1, '×−+': 1, '×+|−|': 1, '×−|−|': 1, '+×|−|': 1 };
const PHARD = POPS.slice(6);
function pyrSolve(rows, hide) { // rows[0] = đáy; trả về tập giá trị ? theo mọi luật khớp
  const out = new Set(); let fits = 0;
  for (const [, f] of POPS) {
    const val = (lv, i, v) => (lv === hide[0] && i === hide[1]) ? v : rows[lv][i];
    const known = []; // các bộ ba đủ số
    let okKnown = true, cnt = 0;
    for (let lv = 1; lv < rows.length; lv++) for (let i = 0; i < rows[lv].length; i++) {
      const tri = [[lv, i], [lv - 1, i], [lv - 1, i + 1]];
      if (tri.some(([l, k]) => l === hide[0] && k === hide[1])) { known.push(tri); continue; }
      cnt++; if (f(rows[lv - 1][i], rows[lv - 1][i + 1]) !== rows[lv][i]) okKnown = false;
    }
    if (!okKnown || cnt < 2) continue;
    fits++;
    for (let v = 0; v <= 999; v++) if (known.every(([p, a, b]) => f(val(a[0], a[1], v), val(b[0], b[1], v)) === val(p[0], p[1], v))) out.add(v);
  }
  return fits ? out : new Set();
}
function genPyramid(r, t) {
  for (let tries = 0; tries < 300; tries++) {
    const ops = t <= 3 ? POPS.slice(0, 3) : t === 4 || r() < .3 ? POPS.slice(0, 6) : PHARD;
    const [nm, f] = r.pick(ops), mul = PMUL[nm];
    const L = t <= 3 || (mul && nm !== '×') ? 4 : 5;
    const base = []; for (let i = 0; i < L; i++) base.push(nm === '×' ? r.int(1, 3) : mul ? r.int(1, 5) : r.int(1, 9));
    const rows = [base]; while (rows[rows.length - 1].length > 1) { const p = rows[rows.length - 1]; rows.push(p.slice(1).map((x, i) => f(p[i], x))); }
    if (rows.flat().some(x => x < 0 || x > 999)) continue;
    if (mul && nm !== '×' && rows.flat().filter(x => x === 0).length > 1) continue;
    const lv = r.int(0, L - 2), i = r.int(0, rows[lv].length - 1);
    const ans = rows[lv][i];
    const s = pyrSolve(rows, [lv, i]); if (s.size !== 1 || !s.has(ans)) continue;
    const pool = [...new Set([ans + 1, ans - 1, ans + 2, ans - 2, ans * 2, ans + 10].filter(x => x >= 0 && x !== ans))]; r.shuffle(pool);
    const opts = r.shuffle([ans].concat(pool.slice(0, 3)));
    const shown = rows.map((row, l) => row.map((v, k) => l === lv && k === i ? null : v));
    const q = { kind: 'pyramid', tier: t, ask: 'Mỗi ô được tính từ hai ô ngay bên dưới theo cùng một quy luật. Số nào thay dấu hỏi?', stem: { rows: shown, hide: [lv, i] }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyPyramid(q) {
  const rows = q.stem.rows.map(r => r.slice()); const [l, i] = q.stem.hide; rows[l][i] = -1;
  const s = pyrSolve(rows, q.stem.hide); if (s.size !== 1) return false; const v = [...s][0];
  const good = q.opts.map((x, k) => x === v ? k : -1).filter(k => k >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 16. ĐA GIÁC SỐ =============== */
const POLY_R = { // luật trên một hình: c = các đỉnh theo chiều kim đồng hồ từ đỉnh trên, m = số ở giữa (có thể không có)
  sum: { n: [4, 5, 6], ok: (sh, K) => sh.c.reduce((a, b) => a + b, 0) === K, key: sh => sh.c.reduce((a, b) => a + b, 0) },
  top: { n: [4, 5, 6], ok: sh => sh.c[0] === sh.c.slice(1).reduce((a, b) => a + b, 0) },
  side: { n: [5], ok: sh => sh.c[1] + sh.c[2] === sh.c[3] + sh.c[4] },
  diag: { n: [4], ok: sh => sh.c[0] + sh.c[2] === sh.c[1] + sh.c[3] },
  opp: { n: [6], ok: (sh, K) => [0, 1, 2].every(i => sh.c[i] + sh.c[i + 3] === K), key: sh => sh.c[0] + sh.c[3] },
  msum: { n: [4, 5, 6], mid: 1, ok: sh => sh.m === sh.c.reduce((a, b) => a + b, 0) },
  mpair: { n: [4], mid: 1, ok: sh => sh.m === sh.c[0] * sh.c[2] + sh.c[1] * sh.c[3] },
  mdiff: { n: [4, 6], mid: 1, ok: sh => { const h = sh.c.length / 2; return sh.m === sh.c.slice(0, h).reduce((a, b) => a + b, 0) - sh.c.slice(h).reduce((a, b) => a + b, 0); } },
  // bậc 5+: kết hợp nhân và trừ (số giữa)
  mcross: { n: [4], mid: 1, hard: 1, f: c => c[0] * c[2] - c[1] * c[3] },
  madj: { n: [4], mid: 1, hard: 1, f: c => c[0] * c[1] + c[2] * c[3] },
  madjd: { n: [4], mid: 1, hard: 1, f: c => c[0] * c[1] - c[2] * c[3] },
  mpsum: { n: [4], mid: 1, hard: 1, f: c => (c[0] + c[2]) * (c[1] - c[3]) },
  mpdif: { n: [4], mid: 1, hard: 1, f: c => (c[0] + c[1]) * (c[2] + c[3]) - c[0] * c[2] },
  mtri: { n: [6], mid: 1, hard: 1, f: c => c[0] * c[3] - c[1] - c[2] - c[4] - c[5] },
  mhex: { n: [6], mid: 1, hard: 1, f: c => c[0] * c[3] + c[1] * c[4] - c[2] * c[5] },
  mpent: { n: [5], mid: 1, hard: 1, f: c => c[0] * (c[1] + c[4]) - c[2] - c[3] },
  // luật gần giống, chỉ để verify loại đề nhập nhằng
  mpairD: { n: [4], mid: 1, near: 1, f: c => c[0] * c[2] + c[1] * c[3] - 1 },
  mcross2: { n: [4], mid: 1, near: 1, f: c => c[1] * c[3] - c[0] * c[2] },
  madjX: { n: [4], mid: 1, near: 1, f: c => c[1] * c[2] + c[3] * c[0] },
  madjdX: { n: [4], mid: 1, near: 1, f: c => c[1] * c[2] - c[3] * c[0] },
  mprod: { n: [4], mid: 1, near: 1, f: c => (c[0] + c[2]) * (c[1] + c[3]) },
  mpsumX: { n: [4], mid: 1, near: 1, f: c => (c[1] + c[3]) * (c[0] - c[2]) },
  mtriX: { n: [6], mid: 1, near: 1, f: c => c[0] * c[3] - c[1] - c[2] + c[4] + c[5] },
  mhexX: { n: [6], mid: 1, near: 1, f: c => c[0] * c[3] + c[1] * c[4] + c[2] * c[5] },
  mpentX: { n: [5], mid: 1, near: 1, f: c => c[0] * (c[1] + c[4]) + c[2] + c[3] }
};
for (const k in POLY_R) { const R = POLY_R[k]; if (R.f) R.ok = sh => sh.m === R.f(sh.c); }
function polySolve(shapes, hi) { // hi = [hình, vị trí] (vị trí -1 là số giữa)
  const out = new Set(); let fits = 0;
  for (const k in POLY_R) {
    const R = POLY_R[k]; const n = shapes[0].c.length, mid = shapes[0].m !== undefined;
    if (!R.n.includes(n) || !!R.mid !== mid) continue;
    const full = shapes.filter((_, s) => s !== hi[0]);
    const K = R.key ? R.key(full[0]) : null;
    if (!full.every(sh => R.ok(sh, K))) continue;
    fits++;
    for (let v = 0; v <= 999; v++) { const sh = { c: shapes[hi[0]].c.slice(), m: shapes[hi[0]].m }; if (hi[1] < 0) sh.m = v; else sh.c[hi[1]] = v; if (R.ok(sh, K)) out.add(v); }
  }
  return fits ? out : new Set();
}
function genPolygon(r, t) {
  for (let tries = 0; tries < 400; tries++) {
    const all = Object.keys(POLY_R).filter(k => !POLY_R[k].near && (t >= 4 || !['mpair', 'mdiff', 'opp'].includes(k)));
    const hard = all.filter(k => POLY_R[k].hard);
    const keys = t >= 5 && r() < .6 ? hard : all.filter(k => !POLY_R[k].hard);
    const rk = r.pick(keys), R = POLY_R[rk], n = r.pick(R.n);
    const shapes = [];
    const K = rk === 'sum' ? r.int(n * 4, n * 7) : rk === 'opp' ? r.int(8, 16) : 0;
    for (let s = 0; s < 3; s++) {
      let sh = null;
      for (let g = 0; g < 200 && !sh; g++) {
        const c = []; for (let i = 0; i < n; i++) c.push(r.int(1, R.hard ? 9 : 12));
        if (rk === 'sum') c[r.int(0, n - 1)] = 0, c[c.indexOf(0)] = K - c.reduce((a, b) => a + b, 0);
        if (rk === 'top') c[0] = c.slice(1).reduce((a, b) => a + b, 0);
        if (rk === 'side') c[4] = c[1] + c[2] - c[3];
        if (rk === 'diag') c[3] = c[0] + c[2] - c[1];
        if (rk === 'opp') for (let i = 0; i < 3; i++) c[i + 3] = K - c[i];
        const cand = { c };
        if (R.f) cand.m = R.f(c);
        else if (R.mid) cand.m = rk === 'msum' ? c.reduce((a, b) => a + b, 0) : rk === 'mpair' ? c[0] * c[2] + c[1] * c[3] : c.slice(0, n / 2).reduce((a, b) => a + b, 0) - c.slice(n / 2).reduce((a, b) => a + b, 0);
        if (new Set(c).size < Math.min(4, n - 1) || c.some(x => x < 0 || x > 40) || (cand.m !== undefined && (cand.m < 0 || cand.m > 200))) continue;
        sh = cand;
      }
      if (!sh) break; shapes.push(sh);
    }
    if (shapes.length < 3) continue;
    const hs = r.int(0, 2), hp = R.mid && r() < .6 ? -1 : r.int(0, n - 1);
    const ans = hp < 0 ? shapes[hs].m : shapes[hs].c[hp];
    const s = polySolve(shapes, [hs, hp]); if (s.size !== 1 || !s.has(ans)) continue;
    const pool = [...new Set([ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans + 5].filter(x => x >= 0 && x !== ans))]; r.shuffle(pool);
    const opts = r.shuffle([ans].concat(pool.slice(0, 3)));
    const shown = shapes.map((sh, k) => ({ c: sh.c.map((v, i) => k === hs && i === hp ? null : v), m: sh.m === undefined ? undefined : (k === hs && hp < 0 ? null : sh.m) }));
    const q = { kind: 'polygon', tier: t, rule: rk, ask: 'Ba hình theo cùng một quy luật. Số nào thay dấu hỏi?', stem: { shapes: shown, hide: [hs, hp] }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyPolygon(q) {
  const shapes = q.stem.shapes.map(sh => ({ c: sh.c.map(v => v === null ? -1 : v), m: sh.m === undefined ? undefined : (sh.m === null ? -1 : sh.m) }));
  const s = polySolve(shapes, q.stem.hide); if (s.size !== 1) return false; const v = [...s][0];
  const good = q.opts.map((x, k) => x === v ? k : -1).filter(k => k >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== 17. MA TRẬN XÚC XẮC MÀU =============== */
function genDice(r, t) {
  for (let tries = 0; tries < 300; tries++) {
    const nCol = 3;
    const grid = [[{}, {}, {}], [{}, {}, {}], [{}, {}, {}]];
    const rules = {};
    for (const at of ['v', 'c']) {
      const rule = r.pick(at === 'v' ? ['dist', 'dist', 'row', 'col', 'prog'] : (t <= 2 ? ['row', 'col', 'const'] : ['dist', 'row', 'col', 'const']));
      rules[at] = rule;
      const vals = at === 'v' ? r.shuffle([0, 1, 2, 3, 4, 5]) : r.shuffle([...Array(nCol).keys()]);
      const sh = r() < .5 ? 1 : 2, d = r.pick([1, 2]), st = r.int(0, 1);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
        let v;
        if (rule === 'dist') v = vals[(x + y * sh) % 3];
        else if (rule === 'row') v = vals[y]; else if (rule === 'col') v = vals[x]; else if (rule === 'const') v = vals[0];
        else if (rule === 'prog') v = st + x * d + y;
        grid[y][x][at] = v;
      }
    }
    if (t >= 3 && rules.v !== 'dist' && rules.c !== 'dist') continue;
    if (rules.v === rules.c && rules.v !== 'dist') continue;
    const flat = grid.flat(); if (flat.some(c => !(c.v >= 0 && c.v <= 5) || !(c.c >= 0 && c.c < nCol))) continue;
    if (rules.v === 'dist' && rules.c === 'dist') { /* đúng kiểu ảnh: mỗi hàng đủ ba xúc xắc */ }
    const G = grid.map((row, y) => row.map((c, x) => y === 2 && x === 2 ? null : c));
    const ok = ['v', 'c'].every(at => { const g = G.map(row => row.map(c => c ? c[at] : null)); const p = [...new Set(fitAttr(g))]; return p.length === 1 && p[0] === grid[2][2][at]; });
    if (!ok) continue;
    const ans = grid[2][2]; const key = c => c.v + '.' + c.c;
    const av = [...new Set(flat.map(x => x.v).filter(v => v !== ans.v))], ac = [...new Set(flat.map(x => x.c).filter(v => v !== ans.c))];
    const all = balancedOpts(ans, [['v', av.length ? r.pick(av) : (ans.v + 1) % 6], ['c', ac.length ? r.pick(ac) : (ans.c + 1) % 3]], (o, k, v) => Object.assign({}, o, { [k]: v }));
    const pool = new Map(all.slice(1).map(c => [key(c), c]));
    const opts = r.shuffle([ans].concat([...pool.values()]));
    const q = { kind: 'dice', tier: t, ask: 'Xúc xắc nào điền vào ô trống?', stem: { grid: G }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyDice(q) {
  const G = q.stem.grid, a = q.opts[q.ans];
  if (new Set(q.opts.map(c => c.v + '.' + c.c)).size !== q.opts.length) return false;
  if (q.opts.some(o => !(o.v >= 0 && o.v <= 5 && o.c >= 0 && o.c <= 2))) return false;
  return ['v', 'c'].every(at => { const g = G.map(row => row.map(c => c ? c[at] : null)); const p = [...new Set(fitAttr(g))]; return p.length === 1 && p[0] === a[at]; }) &&
    q.opts.every((o, i) => i === q.ans || o.v !== a.v || o.c !== a.c);
}

/* =============== 18. Ô KÝ HIỆU XOAY / LẬT =============== */
/* Bốn ký hiệu ở bốn vị trí; vị trí là góc (độ, tính theo chiều kim đồng hồ từ đỉnh). Khung tròn/vuông: ô góc 45,135,225,315; khung chữ thập: 0,90,180,270. */
const QOPS = [['cw', a => a + 90], ['ccw', a => a - 90], ['r180', a => a + 180], ['fh', a => -a], ['fv', a => 180 - a], ['d1', a => 90 - a], ['d2', a => 270 - a]];
const QANG = { quad: [315, 45, 135, 225], cross: [0, 90, 180, 270] };
function qApply(cell, f) { const A = QANG[cell.box === 'cross' ? 'cross' : 'quad']; const s = Array(4); cell.s.forEach((sym, i) => { const na = mod(f(A[i]), 360); s[A.indexOf(na)] = sym; }); return { box: cell.box, s }; }
const qKey = c => c.box + ':' + c.s.join(',');
function qPreds(G) {
  const out = new Set();
  for (const [, f] of QOPS) {
    let ok = true;
    for (let y = 0; y < 3 && ok; y++) for (let x = 0; x < 2; x++) { if (y === 2 && x === 1) break; if (qKey(qApply(G[y][x], f)) !== qKey(G[y][x + 1])) ok = false; }
    if (ok) out.add(qKey(qApply(G[2][1], f)));
  }
  return out;
}
function genQuad(r, t) {
  for (let tries = 0; tries < 200; tries++) {
    const ops = t <= 4 ? QOPS.slice(0, 5) : QOPS;
    const [, f] = r.pick(ops);
    const boxes = r.shuffle(['circle', 'square', 'cross']);
    const G = [];
    for (let y = 0; y < 3; y++) { let c = { box: boxes[y], s: r.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4) }; const row = [c]; for (let x = 1; x < 3; x++) { c = qApply(c, f); row.push(c); } G.push(row); }
    const ans = G[2][2];
    const p = qPreds(G); if (p.size !== 1 || !p.has(qKey(ans))) continue;
    const pool = new Map();
    for (const [, g] of QOPS) { const c = qApply(G[2][1], g); const k = qKey(c); if (k !== qKey(ans)) pool.set(k, c); }
    { const c = { box: G[1][2].box, s: ans.s.slice() }; pool.set(qKey(c), c); }
    const nOpt = t >= 5 ? 6 : 5;
    const pl = r.shuffle([...pool.values()]); if (pl.length < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat(pl.slice(0, nOpt - 1)));
    const q = { kind: 'quad', tier: t, ask: 'Hình nào điền vào ô trống?', stem: { grid: G.map((row, y) => row.map((c, x) => y === 2 && x === 2 ? null : c)) }, opts, ans: opts.findIndex(o => qKey(o) === qKey(ans)) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyQuad(q) {
  const p = qPreds(q.stem.grid); if (p.size !== 1) return false; const want = [...p][0];
  const ks = q.opts.map(qKey); const good = ks.map((k, i) => k === want ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(ks).size === ks.length;
}

/* =============== 19. Ô ĐEN DI CHUYỂN =============== */
/* Mỗi dấu (đen, đỏ) nằm ở một ô trong lưới 3×3 nhỏ; toạ độ = a + b·cột + c·hàng (mod 3). */
function cmPred(G, m) { // G[y][x] = [[row, col] cho từng dấu] hoặc null
  const res = [];
  for (const k of [0, 1]) {
    const ps = new Set();
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) {
      let ok = true;
      for (let y = 0; y < 3 && ok; y++) for (let x = 0; x < 3; x++) { const cell = G[y][x]; if (!cell) continue; if (cell[m][k] !== mod(a + b * x + c * y, 3)) { ok = false; break; } }
      if (ok) ps.add(mod(a + b * 2 + c * 2, 3));
    }
    res.push(ps);
  }
  return res;
}
function genCellmove(r, t) {
  for (let tries = 0; tries < 200; tries++) {
    const nm = t >= 4 ? 2 : 1;
    const P = []; for (let m = 0; m < nm; m++) { const p = []; for (let k = 0; k < 2; k++) p.push([r.int(0, 2), r.int(0, 2), r.int(0, 2)]); if (p.every(([, b, c]) => !b && !c)) p[0][1] = 1; P.push(p); }
    const at = (m, x, y) => P[m].map(([a, b, c]) => mod(a + b * x + c * y, 3));
    const G = []; let clash = false;
    for (let y = 0; y < 3; y++) { const row = []; for (let x = 0; x < 3; x++) { const cell = []; for (let m = 0; m < nm; m++) cell.push(at(m, x, y)); if (nm === 2 && cell[0].join() === cell[1].join()) clash = true; row.push(cell); } G.push(row); }
    if (clash) continue;
    if (new Set(G.flat().map(c => JSON.stringify(c))).size < 4) continue;
    const ans = G[2][2];
    const S = G.map((row, y) => row.map((c, x) => y === 2 && x === 2 ? null : c));
    let ok = true; for (let m = 0; m < nm; m++) { const pr = cmPred(S, m); if (pr.some((s, k) => s.size !== 1 || !s.has(ans[m][k]))) ok = false; }
    if (!ok) continue;
    const coords = r.shuffle([]. concat(...ans.map((p, m) => [[m, 0], [m, 1]]))).slice(0, nm === 1 ? 2 : 3);
    const all = balancedOpts(ans, coords.map(([m, k]) => [[m, k], (ans[m][k] + r.int(1, 2)) % 3]), (o, mk, v) => { const c = o.map(p => p.slice()); c[mk[0]][mk[1]] = v; return c; });
    if (nm === 2 && all.some(c => c[0].join() === c[1].join())) continue;
    if (new Set(all.map(c => JSON.stringify(c))).size !== all.length) continue;
    const nOpt = all.length;
    const pool = new Map(all.slice(1).map(c => [JSON.stringify(c), c]));
    const opts = r.shuffle([ans].concat([...pool.values()].slice(0, nOpt - 1)));
    const q = { kind: 'cellmove', tier: t, ask: 'Hình nào điền vào ô trống?', stem: { grid: S, nm }, opts, ans: opts.findIndex(o => JSON.stringify(o) === JSON.stringify(ans)) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyCellmove(q) {
  const want = []; for (let m = 0; m < q.stem.nm; m++) { const pr = cmPred(q.stem.grid, m); if (pr.some(s => s.size !== 1)) return false; want.push(pr.map(s => [...s][0])); }
  const ks = q.opts.map(o => JSON.stringify(o)); const good = ks.map((k, i) => k === JSON.stringify(want) ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(ks).size === ks.length;
}

/* =============== 20. CHỒNG HÌNH =============== */
const OVL = [['or', (a, b) => a | b], ['xor', (a, b) => a ^ b], ['and', (a, b) => a & b], ['sub', (a, b) => a & ~b]];
function ovPreds(rows) { const out = new Set(); for (const [, f] of OVL) { if (rows.slice(0, 2).every(([a, b, c]) => a.every((v, i) => f(v, b[i]) === c[i]))) out.add(rows[2][0].map((v, i) => f(v, rows[2][1][i])).join('')); } return out; }
function genOverlay(r, t) {
  const ops = t <= 4 ? OVL.slice(0, 2) : OVL;
  for (let tries = 0; tries < 300; tries++) {
    const N = t <= 4 ? 9 : 16;
    const [, f] = r.pick(ops);
    const rows = [];
    for (let y = 0; y < 3; y++) { const a = [], b = []; for (let i = 0; i < N; i++) { a.push(r() < .4 ? 1 : 0); b.push(r() < .4 ? 1 : 0); } rows.push([a, b, a.map((v, i) => f(v, b[i]))]); }
    if (rows.some(([a, b, c]) => !a.some(v => v) || !b.some(v => v) || !c.some(v => v))) continue;
    const ans = rows[2][2].join('');
    const p = ovPreds(rows); if (p.size !== 1 || !p.has(ans)) continue;
    const pool = new Set();
    for (const [, g] of OVL) pool.add(rows[2][0].map((v, i) => g(v, rows[2][1][i])).join(''));
    for (let k = 0; k < 6; k++) { const c = rows[2][2].slice(); c[r.int(0, N - 1)] ^= 1; pool.add(c.join('')); }
    pool.delete(ans);
    const pl = r.shuffle([...pool].filter(s => s.includes('1')));
    const nOpt = t >= 5 ? 5 : 4; if (pl.length < nOpt - 1) continue;
    const opts = r.shuffle([ans].concat(pl.slice(0, nOpt - 1)));
    const q = { kind: 'overlay', tier: t, ask: 'Hình thứ ba có được từ hai hình đầu theo cùng một cách. Hình nào thay dấu hỏi?', stem: { rows: rows.map(([a, b, c], y) => [a.join(''), b.join(''), y === 2 ? null : c.join('')]) }, opts, ans: opts.indexOf(ans) };
    if (verify(q)) return q;
  }
  return null;
}
function verifyOverlay(q) {
  const rows = q.stem.rows.map(rw => rw.map(s => s === null ? null : s.split('').map(Number)));
  const p = ovPreds(rows); if (p.size !== 1) return false; const want = [...p][0];
  const good = q.opts.map((o, i) => o === want ? i : -1).filter(i => i >= 0);
  return good.length === 1 && good[0] === q.ans && new Set(q.opts).size === q.opts.length;
}

/* =============== điều phối =============== */
const GEN = { series: genSeries, matrix: genMatrix, rotate: genRotate, motion: genMotion, algebra: genAlgebra, grid: genGrid,
  clock: genClock, domino: genDomino, cubes: genCubes, mirror: genMirror, net: genNet, balance: genBalance, code: genCode, logic: genLogic,
  pyramid: genPyramid, polygon: genPolygon, dice: genDice, quad: genQuad, cellmove: genCellmove, overlay: genOverlay };
function verify(q) {
  if (!q || !q.opts || q.ans < 0 || q.ans >= q.opts.length) return false;
  switch (q.kind) {
    case 'series': return verifySeries(q);
    case 'matrix': return verifyMatrix(q);
    case 'rotate': case 'odd': return verifyRotate(q);
    case 'motion': return verifyMotion(q);
    case 'algebra': return verifyAlgebra(q);
    case 'grid': return verifyGrid(q);
    case 'clock': return verifyClock(q);
    case 'domino': return verifyDomino(q);
    case 'cubes': return verifyCubes(q);
    case 'mirror': return verifyMirror(q);
    case 'net': return verifyNet(q);
    case 'balance': return verifyBalance(q);
    case 'code': return verifyCode(q);
    case 'logic': return verifyLogic(q);
    case 'pyramid': return verifyPyramid(q);
    case 'polygon': return verifyPolygon(q);
    case 'dice': return verifyDice(q);
    case 'quad': return verifyQuad(q);
    case 'cellmove': return verifyCellmove(q);
    case 'overlay': return verifyOverlay(q);
  }
  return false;
}
/* Đề có đáp án là số: dựng lại phương án nhiễu để đáp án đứng ở vị trí ngẫu nhiên khi xếp theo thứ tự
   (trước đây phương án là đáp án ±1, ±2 nên cứ chọn số ở giữa là trúng). Giữ các phương án "lỗi hay gặp" khi được. */
const NUM_KINDS = { clock: 1, series: 1, algebra: 1, grid: 1, cubes: 1, balance: 1, pyramid: 1, polygon: 1 };
function spreadNum(q, r) {
  const ans = q.opts[q.ans], n = q.opts.length;
  const clk = q.kind === 'clock';
  const lo = q.kind === 'series' ? (q.letters ? 1 : -99) : (q.kind === 'cubes' || q.kind === 'balance' ? 1 : 0), hi = q.letters ? 26 : clk ? 715 : 99999;
  const shown = new Set(q.kind === 'series' || clk ? q.stem.seq : []);
  const plaus = q.opts.filter(x => x !== ans);
  const big = Math.abs(ans) >= 40;
  for (let tries = 0; tries < 20; tries++) {
    const k = r.int(0, n - 1); // số phương án nhỏ hơn đáp án
    if (ans - k < lo || ans + (n - 1 - k) > hi) continue;
    const pick = (dir, cnt) => {
      const out = [];
      const pl = r.shuffle(plaus.filter(x => dir < 0 ? x < ans : x > ans));
      for (const x of pl) if (out.length < cnt && r() < .7) out.push(x);
      const steps = r.shuffle(clk ? [5, 10, 15, 20, 30, 45, 60, 90] : big ? [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 20] : [1, 2, 3, 4, 5, 6]);
      for (const d of steps) { if (out.length >= cnt) break; const v = ans + dir * d; if (v >= lo && v <= hi && !out.includes(v)) out.push(v); }
      return out.length === cnt ? out : null;
    };
    const below = pick(-1, k), above = pick(1, n - 1 - k);
    if (!below || !above) continue;
    const opts = r.shuffle([ans].concat(below, above));
    if (new Set(opts).size !== n || opts.some(x => x !== ans && shown.has(x) && (clk || r() < .5))) continue;
    const nq = Object.assign({}, q, { opts, ans: opts.indexOf(ans) });
    if (verify(nq)) return nq;
  }
  return q;
}
function tierOf(n) { return Math.min(8, 1 + Math.floor((n - 1) / 4)); } // n: câu thứ mấy (1…)
/* Dải bậc của mỗi kiểu đề [từ bậc, đến bậc]: kiểu dễ chỉ ra ở đầu ván, kiểu khó để về sau. */
const TIER_RANGE = {
  mirror: [1, 3], clock: [1, 4], domino: [2, 5], cubes: [1, 7], motion: [1, 6], rotate: [1, 6], dice: [1, 6], cellmove: [1, 6],
  series: [1, 8], matrix: [1, 8], algebra: [2, 8], code: [2, 8], logic: [3, 8], balance: [3, 8], grid: [3, 8], pyramid: [3, 8],
  polygon: [4, 8], net: [4, 8], quad: [5, 8], overlay: [5, 8]
};
const MIN_TIER = Object.fromEntries(Object.entries(TIER_RANGE).map(([k, v]) => [k, v[0]]));
function kindsFor(t) { return Object.keys(TIER_RANGE).filter(k => TIER_RANGE[k][0] <= t && t <= TIER_RANGE[k][1]); }
function make(n, seed, recent) { // recent: kiểu đề vừa ra (chuỗi hoặc mảng) để không lặp lại
  const r = rng(seed);
  const t = tierOf(n);
  const avoid = [].concat(recent || []);
  for (let tries = 0; tries < 30; tries++) {
    let ks = kindsFor(t).filter(k => !avoid.includes(k)); if (!ks.length) ks = kindsFor(t);
    const kind = r.pick(ks);
    const q = GEN[kind](r, t);
    if (q && verify(q)) { const fq = NUM_KINDS[q.kind] ? spreadNum(q, r) : q; fq.n = n; return fq; }
  }
  return null;
}
function timeFor(t) { return 40 + t * 5; }

const API = { rng, make, verify, tierOf, timeFor, SHAPES, FILLS, GEN, keyOf, rotN, foldNet, ROT24, NETS, NET_FRAMES, netViews, foldNet3, cubeHidden, kindsFor, TIER_RANGE };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.IQC = API;
})(typeof self !== 'undefined' ? self : this);
