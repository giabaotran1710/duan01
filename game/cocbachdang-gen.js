/* Chiến lược cắm cọc: sinh trận Ngẫu nhiên mức Đại chiến, chỉ nhận trận máy giải được.
   Dùng trong Web Worker (importScripts) hoặc chạy thẳng trên trang khi không tạo được Worker. */
(function (root) {
  'use strict';
  if (typeof importScripts === 'function' && !root.CBD) importScripts('cocbachdang-core.js?v=20261130b');
  const C = root.CBD || (typeof require !== 'undefined' ? require('./cocbachdang-core.js') : null);
  const W = 7, H = 9, NODE_CAP = 250000;

  // Đếm số chuỗi lệnh thắng (có trần) và dựng một lời giải. Trả null nếu quá nặng.
  function solve(lv) {
    const g = C.parse(lv), memo = new Map(); let nodes = 0, heavy = false;
    function rec(s) {
      if (s.over) return s.over === 1 ? 1 : 0;
      if (s.left + s.stakes.length < s.ships.length) return 0;
      const k = C.key(s); if (memo.has(k)) return memo.get(k);
      if (++nodes > NODE_CAP) { heavy = true; return 0; }
      let n = 0;
      for (let a = 0; a < 6 && !heavy; a++) { if (!C.legal(g, s, a)) continue; const t = C.clone(s); C.step(g, t, a); n += rec(t); if (n > 1e7) { n = 1e7; break; } }
      memo.set(k, n); return n;
    }
    const s0 = C.initState(g), wins = rec(s0);
    if (heavy) return null;
    let path = '';
    if (wins) { let s = s0; while (!s.over) { for (let a = 0; a < 6; a++) { if (!C.legal(g, s, a)) continue; const t = C.clone(s); C.step(g, t, a); if (t.over === 1 || (!t.over && memo.get(C.key(t)) > 0)) { path += 'URDLWP'[a]; s = t; break; } } } }
    return { wins, path };
  }

  const TEAMS = ['fsN', 'nfN', 'snf', 'nnfN', 'fsn', 'snN', 'nnf'];
  function candidate(rnd) {
    const m = []; for (let y = 0; y < H; y++) { m.push([]); for (let x = 0; x < W; x++) m[y].push('.'); }
    let l = 0, r = W - 1;
    for (let y = 0; y < H; y++) {
      if (rnd() < .35) l = Math.max(0, Math.min(2, l + (rnd() < .5 ? -1 : 1)));
      if (rnd() < .35) r = Math.min(W - 1, Math.max(4, r + (rnd() < .5 ? -1 : 1)));
      for (let x = 0; x < W; x++) if (x < l || x > r) m[y][x] = '#';
    }
    const rocks = 3 + (rnd() * 3 | 0);
    for (let k = 0; k < rocks; k++) { const x = 1 + (rnd() * (W - 2) | 0), y = 2 + (rnd() * (H - 3) | 0); if (m[y][x] === '.') m[y][x] = '#'; }
    const flows = rnd() * 3 | 0;
    for (let k = 0; k < flows; k++) { const x = rnd() * W | 0, y = 2 + (rnd() * (H - 3) | 0); if (m[y][x] === '.') m[y][x] = '^>v<'[rnd() * 4 | 0]; }
    const team = TEAMS[rnd() * TEAMS.length | 0].split(''), wave = [];
    for (const c of team) {
      let p = null;
      for (let t = 0; t < 40 && !p; t++) { const x = rnd() * W | 0, y = c === c.toUpperCase() ? 0 : rnd() * 2 | 0; if (m[y][x] === '.') p = [x, y]; }
      if (!p) return null;
      m[p[1]][p[0]] = c; if (c === c.toUpperCase()) wave.push(2 + (rnd() * 4 | 0));
    }
    let b = null; for (let t = 0; t < 40 && !b; t++) { const x = rnd() * W | 0, y = 4 + (rnd() * (H - 4) | 0); if (m[y][x] === '.') b = [x, y]; }
    if (!b) return null; m[b[1]][b[0]] = 'B';
    const lv = { T: 9 + (rnd() * 4 | 0), K: team.length, map: m.map(r2 => r2.join('')) };
    if (wave.length) lv.wave = wave;
    return lv;
  }
  const hardOf = (lv, wins) => lv.T * Math.log10(5) - Math.log10(Math.max(1, wins));

  function mutate(lv, rnd) {
    const m = lv.map.map(r => r.split('')), t = Object.assign({}, lv), k = rnd();
    if (k < .12 && lv.T < 13) t.T = lv.T + 1;
    else if (k < .22 && lv.T > 7) t.T = lv.T - 1;
    else if (k < .3 && lv.wave) { t.wave = lv.wave.slice(); const i = rnd() * t.wave.length | 0; t.wave[i] = Math.max(1, Math.min(7, t.wave[i] + (rnd() < .5 ? -1 : 1))); }
    else {
      const x = rnd() * W | 0, y = 1 + (rnd() * (H - 1) | 0), c = m[y][x];
      if (k < .5) { if (c === '.') m[y][x] = '#'; else if (c === '#') m[y][x] = '.'; else return null; }
      else if (k < .62) { if (c === '.') m[y][x] = '^>v<'[rnd() * 4 | 0]; else if ('^>v<'.includes(c)) m[y][x] = '.'; else return null; }
      else { // dời thuyền ta hoặc một thuyền giặc
        if (c !== '.') return null;
        const pick = k < .82 ? 'B' : 'nfs'[rnd() * 3 | 0];
        let found = false;
        for (let yy = 0; yy < H && !found; yy++) for (let xx = 0; xx < W; xx++) if (m[yy][xx] === pick) { if (pick !== 'B' && y > 3) return null; if (pick === 'B' && y < 4) return null; m[yy][xx] = '.'; m[y][x] = pick; found = true; break; }
        if (!found) return null;
      }
      t.map = m.map(r => r.join(''));
    }
    return t;
  }

  // Tìm trận giải được rồi leo dốc độ khó bằng các biến đổi nhỏ; hết giờ thì lấy trận khó nhất đã gặp.
  function generate(seed, ms, minHard) {
    let st = (seed >>> 0) || 1; const rnd = () => { st = (st + 0x6D2B79F5) | 0; let t = Math.imul(st ^ (st >>> 15), 1 | st); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const until = Date.now() + (ms || 9000), goal = minHard || 7;
    let best = null;
    do {
      let cur = null; const stop = Math.min(until, Date.now() + 2500);
      while (!cur || (cur.hard < 5 && Date.now() < stop)) {
        const lv = candidate(rnd); if (!lv) continue;
        const r = solve(lv); if (!r || !r.wins) continue;
        const h = hardOf(lv, r.wins);
        if (!cur || h > cur.hard) cur = { lv, r, hard: h };
      }
      while (cur.hard < goal && Date.now() < stop) {
        const lv = mutate(cur.lv, rnd); if (!lv) continue;
        const r = solve(lv); if (!r || !r.wins) continue;
        const h = hardOf(lv, r.wins);
        if (h >= cur.hard - .05) cur = { lv, r, hard: h };
      }
      if (!best || cur.hard > best.hard) best = cur;
    } while (best.hard < goal && Date.now() < until);
    const cur = best;
    return Object.assign({}, cur.lv, { sol: cur.r.path, wins: cur.r.wins, hard: +cur.hard.toFixed(2) });
  }

  const api = { solve, generate, candidate };
  if (typeof module !== 'undefined') module.exports = api; else root.CBDGen = api;
  // Chạy như Worker
  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
    root.onmessage = e => { const d = e.data || {}; root.postMessage({ id: d.id, lv: generate(d.seed, d.ms, d.minHard) }); };
  }
})(typeof self !== 'undefined' ? self : this);
