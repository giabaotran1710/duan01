/* Xoay gạch: lõi luật, bộ giải, máy sinh bàn (kiểm bằng node tool/xoaygach-gen-test.js) */
const XGC = (() => {
  const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const rot = (a, k) => { k = ((k % 4) + 4) % 4; const b = [0, 0, 0, 0]; for (let d = 0; d < 4; d++) b[(d + k) % 4] = a[d]; return b; };
  const key = a => a[0] | (a[1] << 2) | (a[2] << 4) | (a[3] << 6);
  function period(a) { for (const p of [1, 2]) if (key(rot(a, p)) === key(a)) return p; return 4; }
  function cellOk(a) {
    const cnt = {}; for (const c of a) if (c) cnt[c] = (cnt[c] || 0) + 1;
    const ks = Object.keys(cnt); if (ks.length <= 1) return true;
    if (ks.length > 2) return false; return cnt[ks[0]] === 2 && cnt[ks[1]] === 2;
  }
  // Bộ giải: đếm lời giải (dừng ở max), trả về số lần phải tách nhánh
  function solve(R, C, hole, cands, max) {
    const N = R * C, dom = new Uint8Array(N);
    for (let i = 0; i < N; i++) dom[i] = hole[i] ? 0 : (1 << cands[i].length) - 1;
    const colAt = (i, m, d) => { let s = 0; const L = cands[i]; for (let r = 0; r < L.length; r++) if (m >> r & 1) s |= 1 << L[r][d]; return s; };
    function nbAllowed(dm, i, d) { const r = (i / C) | 0, c = i % C, rr = r + DR[d], cc = c + DC[d]; if (rr < 0 || rr >= R || cc < 0 || cc >= C) return 1; const j = rr * C + cc; if (hole[j]) return 1; return colAt(j, dm[j], (d + 2) % 4); }
    function prop(dm, queue) {
      const inq = new Uint8Array(N); for (const i of queue) inq[i] = 1;
      while (queue.length) {
        const i = queue.pop(); inq[i] = 0; if (hole[i]) continue;
        let m = dm[i]; const L = cands[i];
        for (let d = 0; d < 4; d++) { const al = nbAllowed(dm, i, d); for (let r = 0; r < L.length; r++) if ((m >> r & 1) && !(al >> L[r][d] & 1)) m &= ~(1 << r); }
        if (!m) return false;
        if (m !== dm[i]) { dm[i] = m; const r0 = (i / C) | 0, c0 = i % C; for (let d = 0; d < 4; d++) { const rr = r0 + DR[d], cc = c0 + DC[d]; if (rr < 0 || rr >= R || cc < 0 || cc >= C) continue; const j = rr * C + cc; if (!inq[j]) { inq[j] = 1; queue.push(j); } } }
      }
      return true;
    }
    const sols = []; let nodes = 0;
    const pc = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
    function dfs(dm) {
      if (sols.length >= max) return;
      let best = -1, bc = 9;
      for (let i = 0; i < N; i++) if (!hole[i]) { const k = pc(dm[i]); if (k > 1 && k < bc) { bc = k; best = i; } }
      if (best < 0) { sols.push(Array.from(dm, m => m ? 31 - Math.clz32(m) : -1)); return; }
      nodes++;
      for (let r = 0; r < cands[best].length; r++) if (dm[best] >> r & 1) {
        const d2 = dm.slice(); d2[best] = 1 << r;
        if (prop(d2, [best])) dfs(d2); if (sols.length >= max) return;
      }
    }
    const all = []; for (let i = 0; i < N; i++) all.push(i);
    if (prop(dom, all)) dfs(dom);
    return { count: sols.length, sols, nodes };
  }
  // Độ sâu suy luận: số vòng lan truyền đồng loạt tới khi chốt hết
  function depth(R, C, hole, cands) {
    const N = R * C; let dm = new Uint8Array(N); for (let i = 0; i < N; i++) dm[i] = hole[i] ? 0 : (1 << cands[i].length) - 1;
    const colAt = (j, m, d) => { let s = 0; const L = cands[j]; for (let r = 0; r < L.length; r++) if (m >> r & 1) s |= 1 << L[r][d]; return s; };
    let rounds = 0;
    for (;;) { const nd = dm.slice(); let ch = 0;
      for (let i = 0; i < N; i++) { if (hole[i]) continue; const r0 = (i / C) | 0, c0 = i % C; let m = dm[i]; const L = cands[i];
        for (let d = 0; d < 4; d++) { const rr = r0 + DR[d], cc = c0 + DC[d]; let al = 1; if (!(rr < 0 || rr >= R || cc < 0 || cc >= C) && !hole[rr * C + cc]) al = colAt(rr * C + cc, dm[rr * C + cc], (d + 2) % 4);
          for (let r = 0; r < L.length; r++) if ((m >> r & 1) && !(al >> L[r][d] & 1)) m &= ~(1 << r); }
        if (m !== dm[i]) { nd[i] = m; ch = 1; } }
      if (!ch) break; dm = nd; rounds++; }
    return rounds;
  }
  const MODES = {
    t1: { R: 4, C: 4, K: 1, dens: .62, holes: 0, rev: 0, link: 0, crack: 0, slack: 3, glow: 1, name: 'Bàn 1' },
    t2: { R: 5, C: 5, K: 2, dens: .66, holes: 0, rev: 0, link: 0, crack: 0, slack: 3, glow: 1, name: 'Bàn 2' },
    t3: { R: 6, C: 5, K: 2, dens: .66, holes: 1, rev: 3, link: 0, crack: 0, slack: 2, glow: 1, name: 'Bàn 3' },
    t4: { R: 6, C: 6, K: 2, dens: .66, holes: 1, rev: 2, link: 2, crack: 2, slack: 2, glow: 1, name: 'Bàn 4' },
    kho: { R: 11, C: 8, K: 1, dens: .64, holes: 2, rev: 4, link: 2, crack: 0, mul: 1, glow: 0, pick: 1, att: 60, name: 'Khó' },
    rkho: { R: 13, C: 9, K: 2, dens: .66, holes: 3, rev: 9, link: 3, crack: 3, mul: 1, glow: 0, pick: 1, att: 100, name: 'Rất khó' },
    skho: { R: 15, C: 10, K: 3, dens: .68, holes: 5, rev: 14, link: 4, crack: 5, mul: 1, glow: 0, pick: 1, att: 140, name: 'Siêu khó' }
  };
  function build(P, rnd) {
    const { R, C } = P, N = R * C, hole = new Uint8Array(N);
    for (let h = 0; h < P.holes; h++) { const r = 1 + ((rnd() * (R - 2)) | 0), c = 1 + ((rnd() * (C - 2)) | 0); hole[r * C + c] = 1; }
    // vùng màu (Voronoi) để đường cùng màu đi thành mảng
    const seeds = []; for (let k = 0; k < P.K * 2; k++) seeds.push([rnd() * R, rnd() * C, 1 + (k % P.K)]);
    const reg = new Uint8Array(N); for (let i = 0; i < N; i++) { const r = (i / C) | 0, c = i % C; let b = 1e9; for (const s of seeds) { const d = (s[0] - r) ** 2 + (s[1] - c) ** 2; if (d < b) { b = d; reg[i] = s[2]; } } }
    const T = []; for (let i = 0; i < N; i++) T.push([0, 0, 0, 0]);
    const setE = (i, d, col) => { const r = (i / C) | 0, c = i % C, j = (r + DR[d]) * C + c + DC[d]; T[i][d] = col; T[j][(d + 2) % 4] = col; };
    for (let i = 0; i < N; i++) { if (hole[i]) continue; const r = (i / C) | 0, c = i % C;
      for (const d of [1, 2]) { const rr = r + DR[d], cc = c + DC[d]; if (rr >= R || cc >= C) continue; const j = rr * C + cc; if (hole[j]) continue;
        if (rnd() < P.dens) setE(i, d, rnd() < .5 ? reg[i] : reg[j]); } }
    // sửa ô không hợp lệ
    for (let pass = 0; pass < 20; pass++) { let bad = 0;
      for (let i = 0; i < N; i++) { if (cellOk(T[i])) continue; bad++;
        const cnt = {}; T[i].forEach(c => { if (c) cnt[c] = (cnt[c] || 0) + 1; });
        let keep = 0, bm = -1; for (const c in cnt) { const v = cnt[c] + rnd() * .5; if (v > bm) { bm = v; keep = +c; } }
        for (let d = 0; d < 4; d++) if (T[i][d] && T[i][d] !== keep) setE(i, d, 0); }
      if (!bad) break; }
    // lấp ô trống
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < N; i++) { if (hole[i] || T[i].some(x => x)) continue; const r = (i / C) | 0, c = i % C;
      const ds = [0, 1, 2, 3].sort(() => rnd() - .5);
      for (const d of ds) { const rr = r + DR[d], cc = c + DC[d]; if (rr < 0 || rr >= R || cc < 0 || cc >= C) continue; const j = rr * C + cc; if (hole[j]) continue;
        const cs = [...new Set(T[j].filter(x => x))]; const col = cs.length ? cs[(rnd() * cs.length) | 0] : reg[i];
        const a = T[j].slice(); a[(d + 2) % 4] = col; if (!cellOk(a)) continue; setE(i, d, col); break; } }
    return { hole, T };
  }
  function generate(mode, seed) {
    const P = MODES[mode], rnd = rng(seed), t0 = Date.now();
    let best = null;
    for (let att = 0; att < (P.pick ? P.att : 60); att++) {
      const { hole, T } = build(P, rnd), { R, C } = P, N = R * C;
      let empty = 0; for (let i = 0; i < N; i++) if (!hole[i] && !T[i].some(x => x)) empty++;
      if (empty > N * .06) continue;
      const lock = new Uint8Array(N);
      const cands = () => T.map((a, i) => { if (hole[i]) return []; if (lock[i]) return [a]; const p = period(a), L = []; for (let k = 0; k < p; k++) L.push(rot(a, k)); return L; });
      let ok = false, nodes = 0, cs;
      for (let tries = 0; tries < 12; tries++) {
        cs = cands(); const s = solve(R, C, hole, cs, 2);
        if (s.count === 1) { ok = true; nodes = s.nodes; break; }
        const other = s.sols.find(x => x.some((r, i) => r > 0)) || s.sols[1];
        // ô khác lời giải gốc (gốc = xoay 0)
        const diff = []; other.forEach((r, i) => { if (r > 0) diff.push(i); });
        if (!diff.length) break; lock[diff[(rnd() * diff.length) | 0]] = 1;
      }
      if (!ok) continue;
      const nLock = lock.reduce((a, b) => a + b, 0), dep = depth(R, C, hole, cs);
      const score = nodes * 50 + dep - nLock * 2;
      if (!best || score > best.score) best = { score, T, hole, lock, nodes, nLock, dep };
      if (!P.pick) break;
    }
    const { T, hole, lock } = best, { R, C } = P, N = R * C;
    // gạch đặc biệt
    const rev = new Uint8Array(N), link = new Int8Array(N).fill(-1), heavy = new Uint8Array(N);
    const free = []; for (let i = 0; i < N; i++) if (!hole[i] && !lock[i] && period(T[i]) > 1) free.push(i);
    free.sort(() => rnd() - .5);
    let fi = 0;
    for (let k = 0; k < P.link && fi + 1 < free.length; k++) { link[free[fi++]] = k; link[free[fi++]] = k; }
    for (let k = 0; k < P.rev && fi < free.length; k++) rev[free[fi++]] = 1;
    for (let k = 0; k < P.crack && fi < free.length; k++) heavy[free[fi++]] = 1;
    // xáo hướng
    const cur = T.map(a => a.slice()), need = new Int8Array(N);
    const done = new Uint8Array(N);
    for (let i = 0; i < N; i++) { if (hole[i] || lock[i] || done[i]) continue; const p = period(T[i]);
      if (link[i] >= 0) { const j = link.findIndex((v, x) => v === link[i] && x !== i); const L = Math.max(p, period(T[j]));
        const t = 1 + ((rnd() * (L - 1)) | 0); cur[i] = rot(T[i], -t); cur[j] = rot(T[j], -t); need[i] = t; done[i] = done[j] = 1; continue; }
      if (p === 1) continue; const t = 1 + ((rnd() * (p - 1)) | 0); cur[i] = rot(T[i], rev[i] ? t : -t); need[i] = t; done[i] = 1; }
    let par = 0; for (let i = 0; i < N; i++) par += need[i] * (heavy[i] ? 2 : 1);
    const budget = P.mul ? Math.ceil(par * P.mul) : par + P.slack;
    return { mode, seed, R, C, hole: Array.from(hole), sol: T, start: cur, lock: Array.from(lock), rev: Array.from(rev), link: Array.from(link), heavy: Array.from(heavy), par, budget, nodes: best.nodes, dep: best.dep, ms: Date.now() - t0 };
  }
  function won(b) { const { R, C } = b; for (let i = 0; i < R * C; i++) { if (b.hole[i]) continue; const r = (i / C) | 0, c = i % C;
      for (let d = 0; d < 4; d++) { const rr = r + DR[d], cc = c + DC[d]; const out = rr < 0 || rr >= R || cc < 0 || cc >= C || b.hole[rr * C + cc]; const v = b.cur[i][d];
        if (out) { if (v) return false; } else if (b.cur[rr * C + cc][(d + 2) % 4] !== v) return false; } } return true; }
  // Chạm một viên: trả về các ô đã xoay và số lượt tốn, hoặc null nếu không xoay được
  function press(b, i) {
    if (b.hole[i] || b.lock[i] || b.left <= 0) return null;
    const cells = b.link[i] >= 0 ? b.link.map((v, x) => v === b.link[i] ? x : -1).filter(x => x >= 0) : [i];
    const cost = b.heavy[i] ? 2 : 1; if (b.left < cost) return null;
    for (const x of cells) { const d = b.rev[x] ? -1 : 1; b.cur[x] = rot(b.cur[x], d); b.q[x] += d; }
    b.left -= cost; b.used += cost; return { cells, cost };
  }
  function start(b) { b.cur = b.start.map(a => a.slice()); b.q = new Array(b.R * b.C).fill(0); b.left = b.budget; b.used = 0; return b; }
  return { press, start, DR, DC, rot, key, period, solve, generate, won, MODES, rng };
})();
if (typeof module !== 'undefined') module.exports = XGC;
