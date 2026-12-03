/* Chiến lược cắm cọc: luật chơi dùng chung cho game và máy giải (tool/cocbachdang-solver.js).
   Bàn W x H. Ô: '.' nước, '#' bờ/đá, '^' '>' 'v' '<' dòng chảy đẩy thuyền đứng trên đó trôi 1 ô theo hướng mũi tên.
   Mỗi lượt: thuyền ta đi 1 ô / chờ / cắm cọc tại chỗ -> viện binh xuất hiện -> thuyền giặc đuổi theo.
   Hết lượt T nước rút: giặc nằm trên cọc thì vỡ. Thắng khi toàn bộ giặc vỡ và thuyền ta còn nguyên. */
(function (root) {
  'use strict';
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // trên, phải, dưới, trái

  function parse(lv) {
    const H = lv.map.length, W = lv.map[0].length;
    const wall = new Uint8Array(W * H), flow = new Int8Array(W * H).fill(-1);
    let boat = -1; const ships = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = lv.map[y][x], i = y * W + x;
      if (c === '#') wall[i] = 1;
      else if (c === 'B') boat = i;
      else if ('^>v<'.includes(c)) flow[i] = '^>v<'.indexOf(c);
      else if ('nfs'.includes(c)) ships.push({ p: i, k: c, h: 2, at: 0 });
      else if ('NFS'.includes(c)) ships.push({ p: -1, spawn: i, k: c.toLowerCase(), h: 2, at: 0 });
    }
    // viện binh: lv.wave = [số lượt xuất hiện theo thứ tự xuất hiện của chữ in hoa]
    let wi = 0;
    for (const s of ships) if (s.p < 0) s.at = (lv.wave || [])[wi++] || 1;
    return { W, H, wall, flow, T: lv.T, K: lv.K, boat, ships, name: lv.name };
  }

  function initState(g) {
    return { t: 0, boat: g.boat, ships: g.ships.map(s => ({ p: s.p, spawn: s.spawn, k: s.k, h: s.h, at: s.at, dead: 0 })), stakes: [], left: g.K, over: 0 };
  }
  function clone(s) {
    return { t: s.t, boat: s.boat, ships: s.ships.map(o => ({ p: o.p, spawn: o.spawn, k: o.k, h: o.h, at: o.at, dead: o.dead })), stakes: s.stakes.slice(), left: s.left, over: s.over };
  }

  function dist(g, from) {
    const d = new Int16Array(g.W * g.H).fill(9999), q = [from]; d[from] = 0;
    for (let qi = 0; qi < q.length; qi++) {
      const i = q[qi], x = i % g.W, y = (i / g.W) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= g.W || ny >= g.H) continue;
        const j = ny * g.W + nx; if (g.wall[j] || d[j] <= d[i] + 1) continue;
        d[j] = d[i] + 1; q.push(j);
      }
    }
    return d;
  }
  function nb(g, i, dir) {
    const x = i % g.W + DIRS[dir][0], y = ((i / g.W) | 0) + DIRS[dir][1];
    if (x < 0 || y < 0 || x >= g.W || y >= g.H) return -1;
    const j = y * g.W + x; return g.wall[j] ? -1 : j;
  }
  function occupied(s, i, self) { for (const o of s.ships) if (o !== self && !o.dead && o.p === i) return true; return false; }

  // Một bước của thuyền giặc: chọn ô kề làm giảm khoảng cách tới thuyền ta; ưu tiên giữ hướng, rồi trên-phải-dưới-trái.
  function shipStep(g, s, o, d, log) {
    const cur = d[o.p]; if (cur >= 9999) return;
    const order = [o.h, 0, 1, 2, 3];
    for (const dir of order) {
      const j = nb(g, o.p, dir); if (j < 0 || d[j] >= cur) continue;
      if (occupied(s, j, o)) continue;
      if (log) log.push({ e: 'mv', s: s.ships.indexOf(o), from: o.p, to: j });
      o.p = j; o.h = dir;
      if (j === s.boat) { s.over = -1; if (log) log.push({ e: 'caught', s: s.ships.indexOf(o) }); }
      return;
    }
  }

  // a: 0..3 đi theo hướng, 4 chờ, 5 cắm cọc. Trả về false nếu không hợp lệ.
  function legal(g, s, a) {
    if (s.over) return false;
    if (a === 4) return true;
    if (a === 5) return s.left > 0 && !s.stakes.includes(s.boat);
    const j = nb(g, s.boat, a); return j >= 0 && !occupied(s, j, null);
  }

  function step(g, s, a, log) {
    if (!legal(g, s, a)) return false;
    s.t++;
    if (a < 4) { const from = s.boat; s.boat = nb(g, s.boat, a); if (log) log.push({ e: 'boat', from, to: s.boat }); }
    else if (a === 5) { s.stakes.push(s.boat); s.left--; if (log) log.push({ e: 'stake', at: s.boat }); }
    // thuyền ta trôi theo dòng chảy
    const fb = g.flow[s.boat];
    if (fb >= 0) { const j = nb(g, s.boat, fb); if (j >= 0 && !occupied(s, j, null)) { if (log) log.push({ e: 'drift', who: -1, from: s.boat, to: j }); s.boat = j; } }
    // thuyền giặc
    for (const o of s.ships) {
      if (o.dead || o.p < 0) continue;
      if (o.k === 's' && s.t % 2 === 1) continue; // lâu thuyền: chỉ đi lượt chẵn
      const n = o.k === 'f' ? 2 : 1;
      for (let k = 0; k < n && !s.over; k++) shipStep(g, s, o, dist(g, s.boat), log);
      if (s.over) return true;
      const fo = g.flow[o.p];
      if (fo >= 0) { const j = nb(g, o.p, fo); if (j >= 0 && !occupied(s, j, o)) {
        if (log) log.push({ e: 'drift', who: s.ships.indexOf(o), from: o.p, to: j });
        o.p = j; if (j === s.boat) { s.over = -1; if (log) log.push({ e: 'caught', s: s.ships.indexOf(o) }); return true; } } }
    }
    // viện binh tới cửa sông
    for (const o of s.ships) if (o.p < 0 && !o.dead && s.t >= o.at && o.spawn !== s.boat && !occupied(s, o.spawn, o)) {
      o.p = o.spawn; if (log) log.push({ e: 'spawn', s: s.ships.indexOf(o), at: o.p });
    }
    if (s.t >= g.T) {
      let all = true;
      for (const o of s.ships) {
        if (o.p >= 0 && s.stakes.includes(o.p)) { o.dead = 1; if (log) log.push({ e: 'sink', s: s.ships.indexOf(o), at: o.p }); }
        else all = false;
      }
      s.over = all ? 1 : -2; // -2: nước rút nhưng còn giặc thoát
    }
    return true;
  }

  function key(s) {
    let k = s.t + ',' + s.boat + ',' + s.left + '|';
    for (const o of s.ships) k += o.p + '.' + o.h + '.' + o.dead + ',';
    return k + '|' + s.stakes.slice().sort((a, b) => a - b).join(',');
  }

  const api = { DIRS, parse, initState, clone, step, legal, dist, key, nb };
  if (typeof module !== 'undefined') module.exports = api; else root.CBD = api;
})(this);
