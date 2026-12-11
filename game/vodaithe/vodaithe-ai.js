/* Võ đài thẻ: AI. Không nhìn trộm bài: chỉ nhận góc nhìn của bên mình (VDT.viewFor), đoán phần bị che rồi thử phần còn lại của vòng.
 *
 * Mỗi giai đoạn của mình, AI sinh nhiều "kế hoạch" (chuỗi quân/mưu đặt ra), với mỗi kế hoạch dựng vài thế giới giả định
 * (tay bài và Mưu úp của đối thủ bốc từ các lá chưa lộ), chạy nốt vòng bằng chính bộ luật thật rồi chấm điểm. Chọn kế hoạch tốt nhất trung bình.
 *   Dễ: kế hoạch ngẫu nhiên, hay bỏ phí Quân lệnh.   Vừa: 10 kế hoạch × 2 thế giới.   Khó: 36 × 5.   Rất khó: 60 × 9 và đoán làn đối thủ hay úp Mưu theo thói quen.
 * Không đụng DOM nên chạy được cả trong Node để đo cân bằng. */
(function (root) {
  'use strict';
  const V = root.VDT || require('./vodaithe-core.js');
  const CARDS = V.CARDS, LANES = V.LANES;
  const LEVELS = [{ N: 1, M: 0, lazy: 0.3 }, { N: 10, M: 2, lazy: 0.1 }, { N: 36, M: 5, lazy: 0.05 }, { N: 60, M: 9, lazy: 0.03 }];

  const R = seed => ({ seed: (seed >>> 0) || 7 });
  const rnd = r => V.rnd(r);

  function weight(st, a, r) {
    const p = st.turn, o = 1 - p, d = CARDS[a.k];
    const mine = a.lane >= 0 ? st.lanes[a.lane][p] : [], theirs = a.lane >= 0 ? st.lanes[a.lane][o] : [];
    let w = 0.4 + rnd(r) * 1.6;
    if (a.t === 'unit') {
      if (p === st.atk) w *= 1 + (V.SLOTS - V.used(theirs)) * 0.8;
      else w *= 1 + theirs.reduce((n, u) => n + V.atkOf(st, u, a.lane), 0) * 0.5 + (theirs.length ? 1 : 0);
      w *= 0.6 + (d.a * 1.2 + d.h * 0.8) / (d.c + 1);
      if (a.lane === V.NUI && d.tr && d.tr.xa) w *= 1.6;
      if (a.lane === V.BIEN) w *= 1.3;   // Biển ít người tranh: Lính Thủy nên ra đó
    } else if (a.t === 'sp') {
      w *= 1.1 + (mine.length + theirs.length) * 0.3;
    } else {
      w *= 0.8 * (1 + mine.length * 0.5 + theirs.length * 0.5);
      if (a.k === 'nghibinh') w *= 0.35;
    }
    return w;
  }

  // Sinh và áp luôn một giai đoạn cho st.turn (chỉnh tại chỗ). Trả về các hành động đã chọn, không kể "end".
  function autoPhase(st, r, lazy) {
    const acts = [];
    for (let guard = 0; guard < 24; guard++) {
      const L = V.legal(st).filter(a => a.t !== 'end');
      if (!L.length || rnd(r) < lazy) break;
      const ws = L.map(a => weight(st, a, r));
      let sum = 0; for (const x of ws) sum += x;
      let t = rnd(r) * sum, pick = L[L.length - 1];
      for (let i = 0; i < L.length; i++) { t -= ws[i]; if (t <= 0) { pick = L[i]; break; } }
      V.apply(st, pick); acts.push(pick);
    }
    return acts;
  }

  function fieldValue(st, p) {
    let v = 0;
    for (let l = 0; l < LANES; l++) for (const u of st.lanes[l][p]) v += (V.atkOf(st, u, l) * 1.5 + u.hp + V.armor(u) * 1.5) * (u.sz === 2 ? 0.9 : 1);
    return v;
  }
  // Dồn Quân lệnh cho bài tẩy: trên tay có tướng lớn hay át chủ bài chưa đủ lệnh thì mỗi Quân lệnh giữ lại (tới giá lá đó) đáng giá hơn.
  const tune = { save: 2 };
  function saveValue(st, me) {
    let need = 0;
    for (const c of st.hand[me]) { const d = c.k && CARDS[c.k]; if (d && d.t !== 'sp' && d.c >= V.BIG) need = Math.max(need, d.c); }
    return need ? Math.min(st.orders[me], need) * tune.save : 0;
  }
  function score(st, me) {
    const o = 1 - me;
    if (st.winner === me) return 1e4;
    if (st.winner === o) return -1e4;
    return (st.hp[me] - st.hp[o]) * 10 + fieldValue(st, me) - fieldValue(st, o) + (st.hand[me].length - st.hand[o].length) * 0.5 + (st.orders[me] - st.orders[o]) * 0.8 + (st.shield[me] - st.shield[o]) * 1.5 +
      saveValue(st, me);
  }

  function finishRound(st, r, lazy) {
    const r0 = st.round;
    for (let g = 0; g < 8 && st.winner === null && st.round === r0; g++) {
      autoPhase(st, r, lazy);
      V.apply(st, { t: 'end' });
    }
  }

  // Dựng một thế giới khả dĩ: điền các lá bị che của đối thủ (và thứ tự chồng bài của mình) từ các lá chưa lộ.
  function determinize(view, me, r, mem) {
    const w = V.clone(view), o = 1 - me;
    const pool = (visibleKinds, list) => {
      const cnt = {};
      for (const k of list) cnt[k] = (cnt[k] || 0) + 1;
      for (const k of visibleKinds) if (cnt[k] > 0) cnt[k]--;
      const a = [];
      for (const k in cnt) for (let i = 0; i < cnt[k]; i++) a.push(k);
      return V.shuffle(r, a);
    };
    const listO = w.list[o], listM = w.list[me];
    const pull = (a, list) => a.length ? a.pop() : list[Math.floor(rnd(r) * list.length)];
    // Đối thủ: lá đã thấy = mộ + Lính trên sân (không tính quân phụ) + lá đã lộ trên tay.
    const seenO = [];
    for (const c of w.disc[o]) if (CARDS[c.k] && CARDS[c.k].t !== 'sp') seenO.push(c.k);
    for (let l = 0; l < LANES; l++) for (const u of w.lanes[l][o]) if (!u.tok && u.k) seenO.push(u.k);
    for (const c of w.hand[o]) if (c.k && CARDS[c.k].t !== 'sp') seenO.push(c.k);
    const poolO = pool(seenO, listO);
    // Lính Ẩn của đối thủ: đoán từ các lá Ẩn còn lại trong bộ của họ.
    const hidKinds = listO.filter(k => CARDS[k].t === 'unit' && CARDS[k].tr && CARDS[k].tr.an);
    for (let l = 0; l < LANES; l++) for (const u of w.lanes[l][o]) if (u.hid && !u.k) {
      let k = null;
      const j = poolO.findIndex(x => hidKinds.indexOf(x) >= 0);
      if (j >= 0) k = poolO.splice(j, 1)[0]; else k = hidKinds.length ? hidKinds[Math.floor(rnd(r) * hidKinds.length)] : 'danbinh';
      const d = CARDS[k]; u.k = k; u.a = d.a; u.hp = d.h; u.mh = d.h; u.sz = d.sz;
    }
    for (const c of w.hand[o]) if (!c.k) c.k = pull(poolO, listO);
    for (const t of w.traps[o]) {
      const j = poolO.findIndex(k => CARDS[k].t === 'trick');
      t.k = j >= 0 ? poolO.splice(j, 1)[0] : 'nghibinh';
      t.lane = mem && mem.lanes ? pickLane(mem.lanes, r) : Math.floor(rnd(r) * LANES);
    }
    for (const c of w.deck[o]) c.k = pull(poolO, listO);
    // Mình: chồng bài thật không biết, chỉ biết các lá chưa ra.
    const seenM = [];
    for (const c of w.disc[me]) seenM.push(c.k);
    for (const c of w.hand[me]) seenM.push(c.k);
    for (const t of w.traps[me]) seenM.push(t.k);
    for (let l = 0; l < LANES; l++) for (const u of w.lanes[l][me]) if (!u.tok) seenM.push(u.k);
    const poolM = pool(seenM, listM);
    for (const c of w.deck[me]) c.k = pull(poolM, listM);
    // Tuyệt kỹ còn lại (thứ tự chưa biết): lấy từ danh sách của tướng trừ các lá đã thấy.
    for (const p of [me, o]) {
      const all = V.GENERALS[w.gen[p]].sp.slice();
      const seen = [];
      for (const c of w.hand[p]) if (c.k && CARDS[c.k].t === 'sp') seen.push(c.k);
      for (const c of w.disc[p]) if (CARDS[c.k] && CARDS[c.k].t === 'sp') seen.push(c.k);
      const left = V.shuffle(r, all.filter(k => seen.indexOf(k) < 0));
      w.sp[p] = w.sp[p].map((x, i) => left[i] || all[0]);
    }
    return w;
  }
  function pickLane(counts, r) {
    let sum = 0; for (const c of counts) sum += c + 1;
    let t = rnd(r) * sum;
    for (let i = 0; i < counts.length; i++) { t -= counts[i] + 1; if (t <= 0) return i; }
    return counts.length - 1;
  }

  function create(level, seed) {
    const cfg = LEVELS[Math.max(0, Math.min(3, level | 0))];
    const r = R(seed || (Date.now() & 0x7fffffff));
    const mem = { lanes: new Array(LANES).fill(0) };
    return {
      level, mem,
      // Ghi nhớ nơi đối thủ hay úp Mưu (chỉ dùng ở mức Rất khó).
      observe(log, me) { if (level < 3) return; for (const e of log) if (e.e === 'flip' && e.p !== me && e.lane >= 0) mem.lanes[e.lane]++; },
      // Trả về chuỗi hành động cho giai đoạn hiện tại của bên đến lượt, kết thúc bằng {t:'end'}.
      plan(view) {
        const me = view.turn;
        const cands = [], seen = {};
        for (let i = 0; i < cfg.N; i++) {
          const w = V.clone(view);
          const acts = autoPhase(w, r, (i === 0 && cfg.N > 1) ? 1 : cfg.lazy * (0.5 + rnd(r)));
          const key = acts.map(a => a.id + ':' + a.lane).join(',');
          if (seen[key]) continue; seen[key] = 1;
          cands.push(acts);
        }
        let best = cands[0];
        if (cfg.M > 0 && cands.length > 1) {
          let bestScore = -Infinity;
          for (const acts of cands) {
            let total = 0;
            for (let m = 0; m < cfg.M; m++) {
              const w = determinize(view, me, r, level === 3 ? mem : null);
              for (const a of acts) V.apply(w, a);
              V.apply(w, { t: 'end' });
              finishRound(w, r, 0.08);
              total += score(w, me);
            }
            const avg = total / cfg.M;
            if (avg > bestScore) { bestScore = avg; best = acts; }
          }
        }
        return best.concat([{ t: 'end' }]);
      }
    };
  }

  const api = { create, LEVELS, tune };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VDTAI = api;
})(typeof window !== 'undefined' ? window : globalThis);
