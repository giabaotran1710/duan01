/* Cờ Domino: luật và máy chơi (dùng chung cho trang game và tool/codomino-test.js).
 * Luật: Domino bốc (Draw Dominoes) bộ đôi-sáu, 2 người, theo pagat.com:
 *  - 28 quân, mỗi người 7 quân, 14 quân còn lại úp làm kho. Hai quân cuối kho không bao giờ được bốc.
 *  - Người đi đầu đánh quân bất kỳ. Sau đó nối vào một trong hai đầu dãy, số chạm nhau phải bằng nhau.
 *  - Có quân đánh được thì phải đánh. Không có thì bốc từng quân đến khi đánh được hoặc kho còn 2 quân; khi đó qua lượt.
 *  - Ván kết thúc khi một người hết quân, hoặc cả hai cùng không đi được (tắc).
 *  - Ai ít chấm trên tay hơn thắng ván, được số điểm bằng chấm của đối thủ trừ chấm của mình. Bằng nhau: không ai được điểm.
 *  - Người đi đầu luân phiên mỗi ván. Ai đạt mốc điểm trước thắng trận.
 * Máy chơi: mỗi nước đi, máy đoán nhiều khả năng quân trên tay người (chỉ dựa vào những gì đã thấy trên bàn và
 * những lúc người phải bốc hay qua lượt), chơi thử từng nước đến hết ván rồi chọn nước có lợi nhất. Máy không xem bài người. */
(function (root) {
  'use strict';

  const TILES = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) TILES.push([a, b]);
  const pips = id => TILES[id][0] + TILES[id][1];
  const isDbl = id => TILES[id][0] === TILES[id][1];
  const has = (id, v) => TILES[id][0] === v || TILES[id][1] === v;

  // Số ngẫu nhiên có hạt giống (để kiểm thử lặp lại được)
  function rng(seed) {
    let s = (seed >>> 0) || 0x9e3779b9;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- Ván chơi ----------
  function newHand(leader, R) {
    const ids = shuffle([...Array(28).keys()], R || Math.random);
    return {
      hands: [ids.slice(0, 7), ids.slice(7, 14)], bone: ids.slice(14),
      line: [], L: -1, R: -1, turn: leader, leader, passes: 0, over: null, log: []
    };
  }
  function clone(s) {
    return { hands: [s.hands[0].slice(), s.hands[1].slice()], bone: s.bone.slice(), line: s.line.slice(), L: s.L, R: s.R,
      turn: s.turn, leader: s.leader, passes: s.passes, over: s.over, start: s.start, log: [] };
  }
  // Các nước đi hợp lệ của người p: [{ id, side: 'L' | 'R' }]. Hai đầu cùng số thì chỉ tính một nước.
  function movesOf(hand, L, R, empty) {
    const out = [];
    for (const id of hand) {
      if (empty) { out.push({ id, side: 'R' }); continue; }
      const okR = has(id, R), okL = has(id, L);
      if (okR) out.push({ id, side: 'R' });
      if (okL && !(okR && L === R)) out.push({ id, side: 'L' });
    }
    return out;
  }
  const legal = (s, p) => movesOf(s.hands[p], s.L, s.R, !s.line.length);
  const canDraw = s => s.bone.length > 2;

  function play(s, p, mv) {
    const h = s.hands[p], k = h.indexOf(mv.id);
    if (k < 0) throw new Error('quân không có trên tay');
    const [a, b] = TILES[mv.id];
    if (!s.line.length) {
      s.line.push({ id: mv.id, l: a, r: b }); s.L = a; s.R = b; s.start = 0;
    } else if (mv.side === 'R') {
      if (a !== s.R && b !== s.R) throw new Error('không nối được đầu phải');
      const l = s.R, r = a === s.R ? b : a; s.line.push({ id: mv.id, l, r }); s.R = r;
    } else {
      if (a !== s.L && b !== s.L) throw new Error('không nối được đầu trái');
      const r = s.L, l = a === s.L ? b : a; s.line.unshift({ id: mv.id, l, r }); s.L = l; s.start++;
    }
    h.splice(k, 1); s.passes = 0;
    s.log.push({ t: 'play', p, id: mv.id, side: mv.side });
    if (!h.length) finish(s, p);
    else s.turn = 1 - p;
  }
  function draw(s, p) {
    if (!canDraw(s)) throw new Error('kho chỉ còn 2 quân');
    const id = s.bone.pop(); s.hands[p].push(id);
    s.log.push({ t: 'draw', p, id });
    return id;
  }
  function pass(s, p) {
    s.passes++; s.log.push({ t: 'pass', p });
    if (s.passes >= 2) finish(s, -1); else s.turn = 1 - p;
  }
  const handPips = h => h.reduce((t, id) => t + pips(id), 0);
  function finish(s, outBy) {
    const pp = [handPips(s.hands[0]), handPips(s.hands[1])];
    let winner = -1, points = 0;
    if (pp[0] < pp[1]) { winner = 0; points = pp[1] - pp[0]; }
    else if (pp[1] < pp[0]) { winner = 1; points = pp[0] - pp[1]; }
    s.over = { winner, points, pips: pp, blocked: outBy < 0 };
  }

  // ---------- Máy chơi ----------
  // Theo dõi những gì máy biết về tay người (p = 0): mỗi quân trên tay người là một "ô", ô ghi những số chắc chắn không có.
  function Tracker() { this.slots = []; }
  Tracker.prototype.deal = function (n) { this.slots = []; for (let i = 0; i < n; i++) this.slots.push(0); };
  // Người phải bốc hay qua lượt khi hai đầu là L, R: mọi quân đang cầm đều không có L và R
  Tracker.prototype.void = function (L, R) { const m = (1 << L) | (1 << R); for (let i = 0; i < this.slots.length; i++) this.slots[i] |= m; };
  Tracker.prototype.drew = function () { this.slots.push(0); };
  Tracker.prototype.played = function (id) {
    const [a, b] = TILES[id]; let best = -1, bc = -1;
    for (let i = 0; i < this.slots.length; i++) {
      const f = this.slots[i]; if (f & (1 << a) || f & (1 << b)) continue;
      const c = popc(f); if (c > bc) { bc = c; best = i; }
    }
    if (best < 0) best = 0;
    this.slots.splice(best, 1);
  };
  function popc(x) { let c = 0; while (x) { x &= x - 1; c++; } return c; }

  // Dựng một "thế giới" có thể có: chia quân chưa biết cho tay người theo các ô, phần còn lại vào kho
  function sampleWorld(s, me, tr, R) {
    const seen = new Set(s.hands[me]); for (const t of s.line) seen.add(t.id);
    const pool = []; for (let i = 0; i < 28; i++) if (!seen.has(i)) pool.push(i);
    const slots = tr.slots.length === s.hands[1 - me].length ? tr.slots : s.hands[1 - me].map(() => 0);
    const order = slots.map((f, i) => i).sort((x, y) => popc(slots[y]) - popc(slots[x]));
    let opp = null;
    for (let tries = 0; tries < 24 && !opp; tries++) {
      const left = shuffle(pool.slice(), R), got = [];
      let ok = true;
      for (const si of order) {
        const f = slots[si]; let k = -1;
        for (let j = 0; j < left.length; j++) { const [a, b] = TILES[left[j]]; if (!(f & (1 << a)) && !(f & (1 << b))) { k = j; break; } }
        if (k < 0) { ok = false; break; }
        got.push(left[k]); left.splice(k, 1);
      }
      if (ok) opp = { hand: got, rest: left };
    }
    if (!opp) { const left = shuffle(pool.slice(), R); opp = { hand: left.splice(0, slots.length), rest: left }; }
    const w = clone(s); w.hands[1 - me] = opp.hand; w.bone = shuffle(opp.rest, R);
    return w;
  }

  // Cách chơi nhanh dùng khi chơi thử đến hết ván: bỏ quân nặng, bỏ quân đôi, giữ số mình còn nhiều
  function quickMove(s, p, R) {
    const mv = legal(s, p); if (!mv.length) return null;
    if (mv.length === 1) return mv[0];
    const h = s.hands[p];
    let best = mv[0], bv = -1e9;
    for (const m of mv) {
      const [a, b] = TILES[m.id];
      const end = !s.line.length ? b : (m.side === 'R' ? (a === s.R ? b : a) : (a === s.L ? b : a));
      let keep = 0; for (const id of h) if (id !== m.id && has(id, end)) keep++;
      const v = a + b + (a === b ? 4 : 0) + keep * 1.6 + R() * 1.2;
      if (v > bv) { bv = v; best = m; }
    }
    return best;
  }
  function rollout(s, R) {
    let guard = 0;
    while (!s.over && guard++ < 200) {
      const p = s.turn;
      let m = quickMove(s, p, R);
      while (!m && canDraw(s)) { draw(s, p); m = quickMove(s, p, R); }
      if (m) play(s, p, m); else pass(s, p);
    }
    return s.over;
  }

  // Máy chọn nước đi. Trả về { id, side } hoặc null khi không có quân đánh được.
  // strength.n: số thế giới thử. Mỗi nước được chơi thử trên cùng các thế giới đó rồi so điểm trung bình.
  function aiChoose(s, me, tr, strength, R) {
    R = R || Math.random;
    const mv = legal(s, me);
    if (mv.length <= 1) return mv[0] || null;
    const n = (strength && strength.n) || 120;
    const score = new Float64Array(mv.length);
    for (let k = 0; k < n; k++) {
      const w = sampleWorld(s, me, tr, R);
      const seed = (R() * 4294967296) >>> 0;
      for (let i = 0; i < mv.length; i++) {
        const t = clone(w); play(t, me, mv[i]);
        const o = t.over || rollout(t, rng(seed));
        score[i] += o.winner === me ? o.points : o.winner < 0 ? 0 : -o.points;
      }
    }
    let bi = 0; for (let i = 1; i < mv.length; i++) if (score[i] > score[bi]) bi = i;
    return mv[bi];
  }

  const API = { TILES, pips, isDbl, has, rng, shuffle, newHand, clone, legal, canDraw, play, draw, pass, handPips, Tracker, aiChoose, quickMove, rollout };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Domino = API;
})(typeof window !== 'undefined' ? window : globalThis);
