// Đo độ khó Thử thách IQ theo bậc: thử các mẹo không cần giải và một "người giải nông" chỉ biết luật dễ.
// Chạy: node tool/thuthachiq-do-kho.js [số đề mỗi bậc]
const Q = require('../game/thuthachiq/iq-core.js');
const N = +process.argv[2] || 1500;
const leaves = o => { const out = []; (function f(x, p) { if (x && typeof x === 'object') for (const k in x) f(x[k], p + '.' + k); else out.push(p + '=' + x); })(o, ''); return out; };
function hMid(q) { // chọn số đứng giữa khi xếp các phương án
  if (!q.opts.every(v => typeof v === 'number')) return null;
  const s = q.opts.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]); return s[(s.length - 1) >> 1][1];
}
function hMode(q) { // chọn phương án giống các phương án khác nhất
  if (q.opts.every(v => typeof v === 'number')) return null;
  const L = q.opts.map(o => new Set(leaves(o)));
  let best = -1, bi = 0; L.forEach((a, i) => { let sc = 0; L.forEach((b, j) => { if (i !== j) for (const x of a) if (b.has(x)) sc++; }); if (sc > best) { best = sc; bi = i; } });
  return bi;
}
function shallow(q) { // người giải nông: chỉ biết cộng đều, nhân đều, a+b, a×b, dời chữ đều
  const pick = v => { const i = q.opts.findIndex(o => JSON.stringify(o) === JSON.stringify(v)); return i < 0 ? null : i; };
  const s = q.stem;
  if ((q.kind === 'series' || q.kind === 'clock') && Array.isArray(s.seq) && s.seq.every(v => typeof v === 'number')) {
    const a = s.seq, n = a.length, d = a[n - 1] - a[n - 2];
    if (a.every((v, i) => !i || v - a[i - 1] === d)) return pick(a[n - 1] + d);
    if (a[n - 2] && a.every((v, i) => !i || v === a[i - 1] * (a[n - 1] / a[n - 2]))) return pick(a[n - 1] * a[n - 1] / a[n - 2]);
    return null;
  }
  if (q.kind === 'grid' && s.rows && s.rows.every(r => r.length === 3)) {
    for (const f of [(a, b) => a + b, (a, b) => a * b, (a, b) => a - b]) {
      const full = s.rows.filter(r => !r.includes(null));
      if (full.length && full.every(r => f(r[0], r[1]) === r[2])) { const r = s.rows.find(r => r.includes(null)); if (r && r[2] === null) return pick(f(r[0], r[1])); }
    }
    return null;
  }
  if (q.kind === 'pyramid' && s.rows) { // chỉ thử phép cộng
    const R = s.rows; if (R.every((row, i) => i === R.length - 1 || row.every((v, j) => v === null || R[i + 1][j] === null || R[i + 1][j + 1] === null || true))) {
      const ok = R.slice(0, -1).every((row, i) => row.every((v, j) => j >= R[i + 1].length || v === null || row[j + 1] === null || R[i + 1][j] === null || v + row[j + 1] === R[i + 1][j]));
      if (!ok) return null; const [hi, hj] = s.hide; const nr = R[hi + 1], rw = R[hi];
      if (hj > 0 && rw[hj - 1] !== null && nr && nr[hj - 1] !== null) return pick(nr[hj - 1] - rw[hj - 1]);
      if (rw[hj + 1] != null && nr && nr[hj] != null) return pick(nr[hj] - rw[hj + 1]);
    }
    return null;
  }
  if (q.kind === 'code' && s.w1 && /^[A-Z]+$/.test(s.c1 || '') && s.w1.length === s.c1.length) {
    const sh = (s.c1.charCodeAt(0) - s.w1.charCodeAt(0) + 26) % 26;
    if ([...s.w1].every((c, i) => (s.c1.charCodeAt(i) - c.charCodeAt(0) + 26) % 26 === sh)) return pick([...s.w2].map(c => String.fromCharCode(65 + (c.charCodeAt(0) - 65 + sh) % 26)).join(''));
    return null;
  }
  return null;
}
console.log('bậc | số kiểu | phương án TB | đoán bừa | mẹo số giữa | mẹo hình giống nhất | người giải nông | thời gian');
for (let t = 1; t <= 8; t++) {
  const kinds = new Set(); let opt = 0, rnd = 0, mid = [0, 0], mode = [0, 0], sh = 0, n = 0;
  for (let i = 0; i < N; i++) {
    const q = Q.make((t - 1) * 4 + 1 + (i % 4), 1e6 * t + i * 97); if (!q) continue; n++;
    kinds.add(q.kind); opt += q.opts.length; rnd += 1 / q.opts.length;
    const m = hMid(q); if (m !== null) { mid[1]++; if (m === q.ans) mid[0]++; }
    const o = hMode(q); if (o !== null) { mode[1]++; if (o === q.ans) mode[0]++; }
    if (shallow(q) === q.ans) sh++;
  }
  const p = (a, b) => (b ? (100 * a / b).toFixed(0) : '-') + '%';
  console.log([t, kinds.size, (opt / n).toFixed(1), p(rnd, n), p(...mid), p(...mode), p(sh, n), Q.timeFor(t) + 's'].join(' | '));
}
