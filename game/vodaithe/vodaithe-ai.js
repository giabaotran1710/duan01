/* Võ đài thẻ: AI. Không nhìn trộm bài: chỉ nhận góc nhìn của bên mình (VDT.viewFor), đoán phần bị che rồi thử phần còn lại của vòng.
 *
 * Mỗi giai đoạn của mình, AI sinh nhiều "kế hoạch" (chuỗi quân/mưu đặt ra), với mỗi kế hoạch dựng vài thế giới giả định
 * (tay bài và Mưu úp của đối thủ bốc từ các lá chưa lộ), chạy nốt vòng bằng chính bộ luật thật rồi chấm điểm. Chọn kế hoạch tốt nhất trung bình.
 *   Dễ: kế hoạch ngẫu nhiên, hay bỏ phí Quân lệnh.   Vừa: 10 kế hoạch × 2 thế giới.
 *   Khó: 20 kế hoạch chấm trên cùng 4 thế giới (so sánh công bằng), rồi dò quanh kế hoạch tốt nhất (đổi làn, bớt lá).
 *   Rất khó: như Khó với 30 × 6, dò hai lượt, và trong thế giới giả định đối thủ đáp trả khôn (thử 6 cách, chọn cách tốt nhất cho họ
 *   từ góc nhìn của họ), nên không ném quân vào chỗ dễ bị chặn; đoán làn đối thủ hay úp Mưu theo thói quen.
 *   Từ Khó trở lên, thế cờ được chấm coi trọng quân trên sân hơn máu Thành (đo bằng tool/vodaithe-sim.js: mạnh hơn rõ).
 * Không đụng DOM nên chạy được cả trong Node để đo cân bằng. */
(function (root) {
  'use strict';
  const V = root.VDT || require('./vodaithe-core.js');
  const CARDS = V.CARDS, LANES = V.LANES;
  // v2: chấm trên cùng bộ thế giới; LS: số lượt dò quanh; K: số cách đáp trả đối thủ thử trong thế giới giả định; ms: giới hạn nghĩ trên trình duyệt.
  const LEVELS = [{ N: 1, M: 0, lazy: 0.3 }, { N: 10, M: 2, lazy: 0.1 },
    { N: 20, M: 4, lazy: 0.05, v2: 1, LS: 1, W: { hp: 3 }, ms: 900 }, { N: 30, M: 6, lazy: 0.03, v2: 1, LS: 2, K: 6, W: { hp: 3 }, ms: 1600 }];

  // Sao chép sâu nhanh (trạng thái là object thuần): nhanh hơn JSON nhiều lần, AI sao chép rất nhiều.
  function dc(o) {
    if (Array.isArray(o)) { const n = o.length, a = new Array(n); for (let i = 0; i < n; i++) { const v = o[i]; a[i] = v !== null && typeof v === 'object' ? dc(v) : v; } return a; }
    const r = {};
    for (const k in o) { const v = o[k]; r[k] = v !== null && typeof v === 'object' ? dc(v) : v; }
    return r;
  }
  // Góc nhìn của bên p (như VDT.viewFor) nhưng sao chép nhanh; chỉ dùng trong thế giới giả định.
  function viewOf(s, p) {
    const o = 1 - p, v = dc(s), kn = s.known[p];
    v.hand[o] = v.hand[o].map(c => kn.indexOf(c.id) >= 0 ? c : { id: c.id, k: null });
    v.deck[o] = v.deck[o].map(c => ({ id: c.id, k: null }));
    v.deck[p] = v.deck[p].map(c => ({ id: c.id, k: null }));
    v.traps[o] = v.traps[o].map(t => ({ id: t.id, k: null, lane: -1 }));
    v.sp[o] = v.sp[o].map(() => null); v.sp[p] = v.sp[p].map(() => null);
    for (let l = 0; l < LANES; l++) v.lanes[l][o] = v.lanes[l][o].map(u => u.hid ? { id: u.id, k: null, owner: o, hp: 1, a: 0, sz: 1, bonus: 0, tok: 0, x: {}, tmp: {}, frz: 0, hid: 1 } : u);
    v.known[o] = []; v.log = []; v.noSnap = 1;
    v.list[o] = BASE_LIST[s.gen[o]] || (BASE_LIST[s.gen[o]] = V.deckOf(s.gen[o]));
    v.seed = (s.seed ^ 0x5bd1e995) | 0;
    return v;
  }
  const BASE_LIST = {};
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
  // Trọng số chấm thế cờ; mỗi mức có thể ghi đè (cfg.W).
  const W = { hp: 10, field: 1, hand: 0.5, ord: 0.8, sh: 1.5 };
  let CW = W;
  function score(st, me) {
    const o = 1 - me;
    if (st.winner === me) return 1e4;
    if (st.winner === o) return -1e4;
    return (st.hp[me] - st.hp[o]) * CW.hp + (fieldValue(st, me) - fieldValue(st, o)) * CW.field + (st.hand[me].length - st.hand[o].length) * CW.hand + (st.orders[me] - st.orders[o]) * CW.ord + (st.shield[me] - st.shield[o]) * CW.sh +
      saveValue(st, me);
  }

  function finishRound(st, r, lazy) {
    const r0 = st.round;
    for (let g = 0; g < 8 && st.winner === null && st.round === r0; g++) {
      autoPhase(st, r, lazy);
      V.apply(st, { t: 'end' });
    }
  }

  // Đối thủ trong thế giới giả định đáp lại "khôn": thử k kế hoạch, mỗi cái chấm bằng cách đánh nốt vòng trên một thế giới đối thủ tự đoán
  // (không nhìn bài úp của mình), rồi chọn cái tốt nhất cho họ. Trả về chuỗi hành động đã áp vào w.
  function respond(w, r, k) {
    const p = w.turn;
    const opts = [], seen = {};
    for (let i = 0; i < k; i++) {
      const c = dc(w);
      const acts = autoPhase(c, r, i === 0 ? 1 : 0.06 * (0.5 + rnd(r)));
      const key = acts.map(a => a.id + ':' + a.lane + ':' + (a.tgt || '')).join(',');
      if (seen[key]) continue; seen[key] = 1;
      opts.push(acts);
    }
    let best = opts[0];
    if (opts.length > 1) {
      const guess = determinize(viewOf(w, p), p, r, null), sd = (rnd(r) * 4294967296) >>> 0;
      let bv = -Infinity;
      for (const acts of opts) {
        const c = dc(guess);
        for (const a of acts) V.apply(c, a);
        V.apply(c, { t: 'end' });
        finishRound(c, R(sd), 0.08);
        const v = score(c, p);
        if (v > bv) { bv = v; best = acts; }
      }
    }
    for (const a of best) V.apply(w, a);
    V.apply(w, { t: 'end' });
  }
  // Đánh nốt vòng: đối thủ đáp khôn (respond), mình đi theo nước mặc định.
  function finishSmart(w, me, r, k) {
    const r0 = w.round;
    for (let g = 0; g < 8 && w.winner === null && w.round === r0; g++) {
      if (w.turn !== me) respond(w, r, k);
      else { autoPhase(w, r, 0.08); V.apply(w, { t: 'end' }); }
    }
  }

  // Dựng một thế giới khả dĩ: điền các lá bị che của đối thủ (và thứ tự chồng bài của mình) từ các lá chưa lộ.
  function determinize(view, me, r, mem) {
    const w = dc(view), o = 1 - me;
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
      const d = CARDS[k]; u.k = k; u.a = d.a; u.hp = d.h; u.sz = d.sz;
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

  function create(level, seed, over) {
    const cfg = Object.assign({}, LEVELS[Math.max(0, Math.min(3, level | 0))], over || {});
    const r = R(seed || (Date.now() & 0x7fffffff));
    const mem = { lanes: new Array(LANES).fill(0) };
    return {
      level, mem,
      // Ghi nhớ nơi đối thủ hay úp Mưu (chỉ dùng ở mức Rất khó).
      observe(log, me) { if (level < 3) return; for (const e of log) if (e.e === 'flip' && e.p !== me && e.lane >= 0) mem.lanes[e.lane]++; },
      // Trả về chuỗi hành động cho giai đoạn hiện tại của bên đến lượt, kết thúc bằng {t:'end'}.
      plan(view) {
        const me = view.turn;
        CW = Object.assign({}, W, cfg.W || {});
        // Giới hạn thời gian nghĩ (trình duyệt): hết giờ thì chọn kế hoạch tốt nhất đã chấm.
        const t0 = Date.now(), budget = typeof window !== 'undefined' ? cfg.ms || 0 : 0, late = () => budget > 0 && Date.now() - t0 > budget;
        const cands = [], seen = {};
        for (let i = 0; i < cfg.N; i++) {
          const w = dc(view);
          const acts = autoPhase(w, r, (i === 0 && cfg.N > 1) ? 1 : cfg.lazy * (0.5 + rnd(r)));
          const key = acts.map(a => a.id + ':' + a.lane + ':' + (a.tgt || '')).join(',');
          if (seen[key]) continue; seen[key] = 1;
          cands.push(acts);
        }
        let best = cands[0];
        if (cfg.M > 0 && cands.length > 1 && !cfg.v2) {
          // Vừa: mỗi kế hoạch chấm trên các thế giới riêng.
          let bestScore = -Infinity;
          for (const acts of cands) {
            let total = 0;
            for (let m = 0; m < cfg.M; m++) {
              const w = determinize(view, me, r, null);
              for (const a of acts) V.apply(w, a);
              V.apply(w, { t: 'end' });
              finishRound(w, r, 0.08);
              total += score(w, me);
            }
            if (total > bestScore) { bestScore = total; best = acts; }
          }
        } else if (cfg.M > 0 && cands.length > 1) {
          // Cùng một bộ thế giới giả định và cùng hạt giống cho mọi kế hoạch: so sánh công bằng, ít nhiễu.
          const worlds = [], seeds = [];
          for (let m = 0; m < cfg.M; m++) { worlds.push(determinize(view, me, r, level === 3 ? mem : null)); seeds.push((rnd(r) * 4294967296) >>> 0); }
          const evalOn = (acts, m) => {
            const w = dc(worlds[m]);
            for (const a of acts) V.apply(w, a);
            V.apply(w, { t: 'end' });
            const rr = R(seeds[m]);
            if (cfg.K) finishSmart(w, me, rr, cfg.K); else finishRound(w, rr, 0.08);
            return score(w, me);
          };
          const value = acts => { let t = 0; for (let m = 0; m < cfg.M; m++) t += evalOn(acts, m); return t / cfg.M; };
          let bestScore = -Infinity;
          for (const acts of cands) {
            if (late()) break;
            const v = value(acts);
            if (v > bestScore) { bestScore = v; best = acts; }
          }
          // Dò quanh kế hoạch tốt nhất: đổi làn từng lá, hoặc bớt một lá (giữ Quân lệnh cho vòng sau).
          if (cfg.LS) {
            const okIn = acts => { const t = dc(view); for (const a of acts) if (!V.apply(t, a)) return false; return true; };
            for (let pass = 0; pass < cfg.LS && !late(); pass++) {
              let improved = false;
              const base = best, vars = [];
              for (let i = 0; i < base.length; i++) {
                const a = base[i];
                if (a.lane >= 0 && (a.t === 'unit' || (a.t === 'trick' && a.tgt == null) || a.t === 'sp')) for (let l = 0; l < LANES; l++) if (l !== a.lane) vars.push(base.map((x, j) => j === i ? Object.assign({}, x, { lane: l }) : x));
                vars.push(base.filter((x, j) => j !== i));
              }
              for (const v of vars) {
                if (late()) break;
                const key = v.map(a => a.id + ':' + a.lane + ':' + (a.tgt || '')).join(',');
                if (seen[key] || !okIn(v)) continue; seen[key] = 1;
                const sc = value(v);
                if (sc > bestScore + 0.01) { bestScore = sc; best = v; improved = true; }
              }
              if (!improved) break;
            }
          }
        }
        return best.concat([{ t: 'end' }]);
      }
    };
  }

  const api = { create, LEVELS, tune };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VDTAI = api;
})(typeof window !== 'undefined' ? window : globalThis);
