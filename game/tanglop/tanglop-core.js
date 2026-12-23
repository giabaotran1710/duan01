/* Tầng tầng lớp lớp: luật, máy sinh màn và bộ tìm lời giải ngắn nhất (kiểm bằng node tool/tanglop-test.js).
   Mỗi tờ giấy có một chốt nằm trong rãnh khoét trên lưới 5x5. Một cú vuốt đẩy mọi chốt đi một nấc cùng hướng,
   chốt nào vướng thành rãnh thì đứng yên. Mọi chốt cùng về ngôi sao thì các lỗ thẳng hàng. */
const TLC = (() => {
  'use strict';
  const K = 5;
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1]; // phải, xuống, trái, lên
  // dư: số lần vuốt được phép hơn lời giải ngắn nhất
  const MODES = {
    kho: { name: 'Khó', sheets: 3, slack: 5, par: [12, 22], tries: 60 },
    rkho: { name: 'Rất khó', sheets: 4, slack: 3, par: [20, 33], tries: 60 },
    skho: { name: 'Siêu khó', sheets: 5, slack: 1, par: [29, 42], tries: 26 }
  };
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // rãnh: danh sách ô (y*K+x) và bảng đi: nb[ô thứ i][hướng] = ô thứ mấy (chính nó nếu vướng)
  function makeSlot(cells) {
    const id = [...cells].sort((a, b) => a - b), ix = new Map(id.map((c, i) => [c, i]));
    const nb = id.map(c => { const x = c % K, y = (c / K) | 0; return DX.map((dx, d) => { const u = x + dx, v = y + DY[d]; const k = v * K + u; return u >= 0 && v >= 0 && u < K && v < K && ix.has(k) ? ix.get(k) : ix.get(c); }); });
    return { cells: id, nb };
  }
  function randSlot(r, L) {
    for (let guard = 0; guard < 60; guard++) {
      const open = new Set([(r() * K * K) | 0]);
      let n = 0;
      while (open.size < L && n++ < 900) {
        const a = [...open], c = a[(r() * a.length) | 0], x = c % K, y = (c / K) | 0, d = (r() * 4) | 0, nx = x + DX[d], ny = y + DY[d];
        if (nx < 0 || ny < 0 || nx >= K || ny >= K) continue;
        const k = ny * K + nx; if (open.has(k)) continue;
        let adj = 0; for (let q = 0; q < 4; q++) { const u = nx + DX[q], v = ny + DY[q]; if (u >= 0 && v >= 0 && u < K && v < K && open.has(v * K + u)) adj++; }
        // không để rãnh phình thành mảng 2x2: rãnh luôn rộng đúng một ô, nhìn là đọc được
        const has = (u, v) => u >= 0 && v >= 0 && u < K && v < K && open.has(v * K + u); let fat = false; for (const a of [-1, 1]) for (const b of [-1, 1]) if (has(nx + a, ny) && has(nx, ny + b) && has(nx + a, ny + b)) fat = true;
        if (!fat && (adj <= 1 || r() < .12)) open.add(k); // ít khi khép vòng, để rãnh ngoằn ngoèo
      }
      if (open.size === L) return makeSlot(open);
    }
    return null;
  }
  // dò theo bề rộng từ thế đầu: khoảng cách ngắn nhất tới mọi thế tới được
  function explore(slots, start) {
    const N = slots.length, len = slots.map(s => s.cells.length); let S = 1; for (const l of len) S *= l;
    const dist = new Int16Array(S).fill(-1), q = new Int32Array(S), from = new Int8Array(S);
    const enc = p => { let s = 0; for (let i = 0; i < N; i++) s = s * len[i] + p[i]; return s; };
    const dec = s => { const p = Array(N); for (let i = N - 1; i >= 0; i--) { p[i] = s % len[i]; s = (s / len[i]) | 0; } return p; };
    let h = 0, e = 0; const s0 = enc(start); dist[s0] = 0; from[s0] = -1; q[e++] = s0;
    const p = Array(N);
    while (h < e) {
      const c = q[h++]; let r = c; for (let i = N - 1; i >= 0; i--) { p[i] = r % len[i]; r = (r / len[i]) | 0; }
      for (let d = 0; d < 4; d++) { let n = 0; for (let i = 0; i < N; i++) n = n * len[i] + slots[i].nb[p[i]][d]; if (dist[n] < 0) { dist[n] = dist[c] + 1; from[n] = d; q[e++] = n; } }
    }
    return { dist, q, count: e, enc, dec };
  }
  // lời giải ngắn nhất từ thế p tới goal: mảng hướng, hoặc null
  function solve(slots, p, goal) {
    const N = slots.length, key = a => a.join(), g = key(goal), prev = new Map([[key(p), null]]); let front = [p];
    if (key(p) === g) return [];
    while (front.length) {
      const nx = [];
      for (const s of front) for (let d = 0; d < 4; d++) {
        const n = slots.map((sl, i) => sl.nb[s[i]][d]), k = key(n); if (prev.has(k)) continue; prev.set(k, [key(s), d]);
        if (k === g) { const out = []; let c = k; while (prev.get(c)) { out.push(prev.get(c)[1]); c = prev.get(c)[0]; } return out.reverse(); }
        nx.push(n);
      }
      front = nx;
    }
    return null;
  }
  const SALT = { kho: 11, rkho: 23, skho: 37 };
  // màn thứ lv (từ 1) của một mức: ai chơi cũng gặp cùng một màn
  function level(mode, lv) {
    const M = MODES[mode], r = rng(SALT[mode] * 1000003 + lv * 7919), N = M.sheets;
    const want = Math.min(M.par[1], M.par[0] + Math.floor((lv - 1) * .6));
    let best = null;
    for (let t = 0; t < M.tries * 4; t++) {
      const slots = []; for (let i = 0; i < N; i++) slots.push(randSlot(r, 13));
      if (slots.includes(null)) continue;
      const start = slots.map(s => (r() * s.cells.length) | 0), E = explore(slots, start);
      const far = E.dist[E.q[E.count - 1]]; if (far < want) { if (!best || far > best.par) { const g = pick(E, far); if (g) best = g; } continue; }
      const g = pick(E, want); if (g) { best = g; break; }
      function pick(E, d) { // trong các thế cách đúng d bước, chọn thế mà không tờ nào đã nằm sẵn ở sao
        const c = []; for (let k = 0; k < E.count; k++) if (E.dist[E.q[k]] === d) { const g = E.dec(E.q[k]); if (g.every((x, i) => x !== start[i])) c.push(g); }
        if (!c.length) return null; const goal = c[(r() * c.length) | 0];
        return { mode, lv, slots, start, goal, par: d, limit: d + M.slack, seed: (SALT[mode] * 131 + lv * 17) >>> 0 };
      }
      if (t > M.tries && best) break;
    }
    return best;
  }
  const at = (...xy) => { const a = []; for (let i = 0; i < xy.length; i += 2) a.push(xy[i + 1] * K + xy[i]); return a; };
  // ba màn học chơi: đi trong rãnh, hai tờ cùng đi, và lợi dụng thành rãnh để lệch nhau
  const TUT = [
    { cells: [at(0, 1, 1, 1, 2, 1, 2, 2, 2, 3, 3, 3, 4, 3)], start: [at(0, 1)[0]], goal: [at(4, 3)[0]] },
    { cells: [at(0, 1, 1, 1, 2, 1, 2, 2, 2, 3), at(1, 0, 2, 0, 3, 0, 3, 1, 3, 2, 4, 2)], start: [at(0, 1)[0], at(1, 0)[0]], goal: [at(2, 3)[0], at(3, 2)[0]] },
    { cells: [at(0, 0, 1, 0, 2, 0, 3, 0, 4, 0, 2, 1, 2, 2), at(1, 1, 2, 1, 3, 1, 3, 2, 3, 3, 2, 3), at(0, 3, 1, 3, 2, 3, 2, 2, 2, 1, 2, 4)], start: [at(0, 0)[0], at(1, 1)[0], at(0, 3)[0]], goal: null, steps: [0, 0, 1, 1, 2] }
  ];
  function tutorial(k) {
    const T = TUT[k], slots = T.cells.map(makeSlot), ix = (i, c) => slots[i].cells.indexOf(c), start = T.start.map((c, i) => ix(i, c));
    let goal; if (T.goal) goal = T.goal.map((c, i) => ix(i, c)); else { goal = start; for (const d of T.steps) goal = step(slots, goal, d); }
    const s = solve(slots, start, goal); return { mode: 'tut', lv: k + 1, slots, start, goal, par: s.length, limit: s.length + 12, seed: 5 + k };
  }
  const step = (slots, p, d) => slots.map((s, i) => s.nb[p[i]][d]);
  const xy = (slot, i) => [slot.cells[i] % K, (slot.cells[i] / K) | 0];
  return { K, DX, DY, MODES, TUT_N: TUT.length, rng, level, tutorial, step, solve, explore, xy };
})();
if (typeof module !== 'undefined') module.exports = TLC;
