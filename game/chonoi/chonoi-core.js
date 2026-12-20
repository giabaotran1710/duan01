/* Chợ nổi: lõi luật (giá, hàng hư, dòng nước, thuyền buôn khác, nợ), bản đồ, bot và máy sinh hợp đồng.
   Chạy được cả trên trình duyệt (window.CNC) và Node (require). Kiểm bằng node tool/chonoi-test.js */
const CNC = (() => {
  'use strict';
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // ---------- Hằng số thời gian (phút trong ngày) ----------
  const DAY0 = 300, DAY1 = 1260, NIGHT = 1440 - DAY1 + DAY0;   // 05:00 → 21:00, đêm 8 tiếng
  const DOCK_MIN = 20;          // neo thuyền, bốc dỡ
  const TIDE_TURN = 750;        // 12:30 con nước đổi chiều
  const SHALLOW = [780, 960];   // kênh cạn 13:00-16:00
  const fmtT = m => { m = Math.round(m); const h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };

  // ---------- Hàng hoá ----------
  // w: số chỗ trên thuyền, spoil: phút tới khi hỏng (0 = không hư), cool: đá lạnh giữ được
  const GOODS = [
    { id: 'ca', name: 'Cá', icon: 'fish', base: 22, w: 1, spoil: 420, cool: 1 },
    { id: 'trai', name: 'Trái cây', icon: 'grapes', base: 16, w: 1, spoil: 1200, cool: 1 },
    { id: 'rau', name: 'Rau', icon: 'carrot', base: 9, w: 1, spoil: 900, cool: 0 },
    { id: 'da', name: 'Đá lạnh', icon: 'freeze', base: 6, w: 1, spoil: 0, cool: 0, ice: 1 },
    { id: 'bot', name: 'Bột mì', icon: 'bread', base: 26, w: 2, spoil: 0, cool: 0 },
    { id: 'vai', name: 'Vải', icon: 'ribbon', base: 34, w: 1, spoil: 0, cool: 0, wet: 1 },
    { id: 'giavi', name: 'Gia vị', icon: 'leaf', base: 52, w: 1, spoil: 0, cool: 0 },
    { id: 'gom', name: 'Đồ gốm', icon: 'chalice', base: 40, w: 1, spoil: 0, cool: 0, fragile: 1 },
  ];
  const GI = {}; GOODS.forEach((g, i) => GI[g.id] = i);
  const NG = GOODS.length;
  const ICE_MELT = 90, ICE_COOL = 3, COOL_RATE = 0.35;

  // ---------- Bản đồ ba vùng (toạ độ thế giới 1000 x 1400, km = px / 60) ----------
  // Mỗi bến: tên, toạ độ, các hàng có thể làm nơi sản xuất (p) / nơi tiêu thụ (c)
  const REGIONS = [
    { id: 'thang', name: 'Sông Thẳng', tide: 1, cur: 2.4, cash: 140, upCost: [520, 380],
      docks: [
        { n: 'Bến Cối Xay', x: 560, y: 130, p: ['bot', 'rau'], c: ['ca', 'gom', 'giavi'], home: 1 },
        { n: 'Làng Chài', x: 300, y: 470, p: ['ca', 'da'], c: ['bot', 'vai', 'rau'] },
        { n: 'Chợ Vườn', x: 690, y: 830, p: ['trai', 'rau', 'gom'], c: ['ca', 'vai', 'bot'] },
        { n: 'Chợ Hạ Lưu', x: 380, y: 1250, p: ['vai', 'giavi'], c: ['trai', 'ca', 'gom', 'rau'] },
      ],
      edges: [
        { a: 0, b: 1, pts: [[560, 130], [470, 230], [330, 330], [300, 470]] },
        { a: 1, b: 2, pts: [[300, 470], [330, 610], [600, 680], [690, 830]] },
        { a: 2, b: 3, pts: [[690, 830], [720, 980], [480, 1090], [380, 1250]] },
      ] },
    { id: 'nga3', name: 'Ngã Ba Sông', tide: 0, cur: 2.8, cash: 180, upCost: [760, 520],
      docks: [
        { n: 'Bến Đá', x: 170, y: 150, p: ['gom', 'bot'], c: ['ca', 'trai', 'vai'] },
        { n: 'Bến Gỗ', x: 300, y: 470, p: ['rau', 'trai'], c: ['giavi', 'gom', 'da'] },
        { n: 'Bến Lau', x: 840, y: 170, p: ['giavi', 'vai'], c: ['bot', 'rau', 'ca'] },
        { n: 'Làng Gốm', x: 700, y: 480, p: ['gom', 'da', 'ca'], c: ['trai', 'bot', 'vai'] },
        { n: 'Chợ Ngã Ba', x: 510, y: 790, p: ['ca', 'rau'], c: ['gom', 'giavi', 'vai', 'trai'], home: 1 },
        { n: 'Chợ Hạ Lưu', x: 460, y: 1270, p: ['bot', 'vai', 'trai'], c: ['ca', 'giavi', 'gom', 'rau'] },
      ],
      edges: [
        { a: 0, b: 1, pts: [[170, 150], [150, 290], [260, 350], [300, 470]] },
        { a: 1, b: 4, pts: [[300, 470], [330, 600], [430, 690], [510, 790]] },
        { a: 2, b: 3, pts: [[840, 170], [880, 300], [760, 380], [700, 480]] },
        { a: 3, b: 4, pts: [[700, 480], [680, 600], [580, 700], [510, 790]], rapids: 1 },
        { a: 4, b: 5, pts: [[510, 790], [600, 950], [380, 1100], [460, 1270]] },
        { a: 1, b: 3, pts: [[300, 470], [450, 450], [560, 500], [700, 480]], shallow: 1, canal: 1 },
      ] },
    { id: 'kenh', name: 'Miệt Kênh', tide: 1, cur: 1.6, cash: 220, upCost: [980, 680],
      docks: [
        { n: 'Bến Sậy', x: 170, y: 160, p: ['rau', 'trai'], c: ['ca', 'giavi'] },
        { n: 'Bến Cối Xay', x: 500, y: 140, p: ['bot', 'da'], c: ['trai', 'vai', 'gom'], home: 1 },
        { n: 'Chợ Gió', x: 840, y: 180, p: ['giavi', 'vai'], c: ['bot', 'rau', 'ca'] },
        { n: 'Làng Chài', x: 180, y: 680, p: ['ca', 'da'], c: ['bot', 'gom', 'vai'] },
        { n: 'Chợ Cầu', x: 510, y: 700, p: ['trai', 'rau'], c: ['giavi', 'ca', 'gom'] },
        { n: 'Bến Dệt', x: 830, y: 690, p: ['vai', 'gom'], c: ['trai', 'ca', 'bot'] },
        { n: 'Bến Muối', x: 160, y: 1220, p: ['giavi', 'ca'], c: ['rau', 'vai', 'trai'] },
        { n: 'Chợ Hạ Lưu', x: 500, y: 1260, p: ['bot', 'vai'], c: ['ca', 'giavi', 'gom', 'rau'] },
        { n: 'Làng Gốm', x: 850, y: 1210, p: ['gom', 'trai'], c: ['bot', 'giavi', 'da'] },
      ],
      edges: [
        { a: 1, b: 4, pts: [[500, 140], [560, 320], [450, 520], [510, 700]] },
        { a: 4, b: 7, pts: [[510, 700], [570, 880], [440, 1080], [500, 1260]] },
        { a: 0, b: 1, pts: [[170, 160], [300, 120], [400, 170], [500, 140]], canal: 1 },
        { a: 1, b: 2, pts: [[500, 140], [620, 110], [720, 200], [840, 180]], canal: 1 },
        { a: 0, b: 3, pts: [[170, 160], [120, 340], [230, 520], [180, 680]], canal: 1, shallow: 1 },
        { a: 2, b: 5, pts: [[840, 180], [900, 360], [780, 520], [830, 690]], canal: 1 },
        { a: 3, b: 4, pts: [[180, 680], [300, 640], [400, 730], [510, 700]], canal: 1 },
        { a: 4, b: 5, pts: [[510, 700], [620, 650], [720, 740], [830, 690]], canal: 1, shallow: 1 },
        { a: 3, b: 6, pts: [[180, 680], [240, 860], [110, 1040], [160, 1220]], canal: 1 },
        { a: 5, b: 8, pts: [[830, 690], [900, 880], [780, 1040], [850, 1210]], canal: 1, shallow: 1 },
        { a: 6, b: 7, pts: [[160, 1220], [280, 1270], [400, 1210], [500, 1260]], canal: 1 },
        { a: 7, b: 8, pts: [[500, 1260], [620, 1290], [740, 1180], [850, 1210]], canal: 1 },
      ] },
  ];
  // độ dài cạnh (km) và hướng xuôi dòng: xuôi khi đi về phía y lớn hơn (về hạ lưu)
  for (const R of REGIONS) {
    R.home = R.docks.findIndex(d => d.home);
    for (const e of R.edges) {
      let L = 0; for (let i = 1; i < e.pts.length; i++) L += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
      e.len = L / 60; e.px = L;
      const dy = R.docks[e.b].y - R.docks[e.a].y;
      e.down = Math.abs(dy) < 80 ? 0 : (dy > 0 ? 1 : -1);   // 1: a→b xuôi; -1: b→a xuôi; 0: kênh ngang, nước gần như đứng
      e.c = e.canal ? (e.down ? R.cur * 0.55 : R.cur * 0.25) : R.cur;
    }
  }

  // ---------- Hợp đồng ----------
  // spec: { r: chỉ số vùng, seed, days, debt, rate, mid: [ngày, số tiền] | null, mode }
  function build(spec) {
    const R = REGIONS[spec.r], rnd = rng(spec.seed * 7919 + spec.r * 131 + 17);
    const nd = R.docks.length;
    // vai trò từng bến với từng hàng: 1 sản xuất, -1 tiêu thụ, 0 bình thường, null không có
    const role = [], f = [], eq = [];
    for (let d = 0; d < nd; d++) {
      const D = R.docks[d]; role[d] = []; f[d] = []; eq[d] = [];
      for (let g = 0; g < NG; g++) {
        const id = GOODS[g].id;
        let r = D.p.includes(id) ? 1 : D.c.includes(id) ? -1 : (rnd() < 0.45 ? 0 : null);
        if (r === 1 && D.p.length > 1 && rnd() < 0.18) r = 0;   // đôi khi một nguồn hàng không có mùa này
        role[d][g] = r;
        const j = 1 + (rnd() - 0.5) * 0.22;
        f[d][g] = r === 1 ? 0.6 * j : r === -1 ? 1.5 * j : 1.02 * j;
        eq[d][g] = r === 1 ? 44 + Math.floor(rnd() * 26) : r === -1 ? 9 + Math.floor(rnd() * 7) : 18 + Math.floor(rnd() * 8);
      }
    }
    // giờ họp chợ
    const open = R.docks.map((D, d) => {
      const a = [300, 330, 360, 420][Math.floor(rnd() * 4)], len = [420, 540, 660, 780][Math.floor(rnd() * 4)];
      return D.home ? [330, 1140] : [a, Math.min(1230, a + len)];
    });
    // sự kiện theo ngày: mưa, hội chợ, chặn sông
    const days = spec.days, ev = [];
    for (let k = 1; k <= days; k++) {
      const e = { rain: rnd() < 0.28 ? 1 : 0, fair: -1, block: -1 };
      if (k > 1 && rnd() < 0.4) e.fair = Math.floor(rnd() * nd);
      if (k > 1 && rnd() < 0.3) e.block = Math.floor(rnd() * R.edges.length);
      ev[k] = e;
    }
    // thuyền buôn khác: chạy theo lịch cố định giữa nơi sản xuất và nơi tiêu thụ
    const nr = spec.r === 0 ? 2 : spec.r === 1 ? 3 : 5;
    const rivals = [];
    for (let i = 0; i < nr; i++) {
      const pairs = [];
      for (let a = 0; a < nd; a++) for (let b = 0; b < nd; b++) if (a !== b) for (let g = 0; g < NG; g++) if (role[a][g] === 1 && role[b][g] === -1) pairs.push([a, b, g]);
      const [a, b, g] = pairs[Math.floor(rnd() * pairs.length)];
      rivals.push({ a, b, g, q: 8 + Math.floor(rnd() * 10), t0: 330 + Math.floor(rnd() * 8) * 30, col: i });
    }
    return { spec, R, role, f, eq, open, ev, rivals, days };
  }

  // ---------- Dòng nước và đường đi ----------
  function curAt(C, e, m, day, dir) {   // dir: +1 đi a→b, -1 đi b→a; trả về vận tốc dòng theo chiều đi (km/h)
    if (!e.down) return 0;
    const ph = C.R.tide ? (m < TIDE_TURN ? 1 : -0.7) : 1;
    return e.c * ph * e.down * dir;
  }
  function speed(st) { return 6 * (st && st.C.ev[st.day] && st.C.ev[st.day].rain ? 0.8 : 1); }
  function edgeOpen(C, ei, day) { const ev = C.ev[day]; return !(ev && ev.block === ei); }
  // đi qua một cạnh bắt đầu lúc m: trả về phút tới nơi, hoặc null. wait: cho phép chờ kênh cạn mở lại
  function crossEdge(C, ei, dir, m, day, v) {
    const e = C.R.edges[ei];
    if (!edgeOpen(C, ei, day)) return null;
    let t = m;
    const run = t0 => { let dist = 0, tt = t0; while (dist < e.len) { const s = Math.max(1.5, v + curAt(C, e, tt, day, dir)); dist += s / 60; tt += 1; if (tt > DAY1 + 600) return null; } return tt; };
    let out = run(t);
    if (e.shallow && out != null && t < SHALLOW[1] && out > SHALLOW[0]) { t = SHALLOW[1]; out = run(t); }
    return out == null ? null : { t0: t, t1: out };
  }
  // đường nhanh nhất (Dijkstra theo thời gian) từ bến a lúc m
  function route(C, a, b, m, day, v) {
    const nd = C.R.docks.length, best = new Array(nd).fill(Infinity), prev = new Array(nd).fill(null), done = new Array(nd).fill(false);
    best[a] = m;
    for (;;) {
      let u = -1; for (let i = 0; i < nd; i++) if (!done[i] && best[i] < Infinity && (u < 0 || best[i] < best[u])) u = i;
      if (u < 0) break; done[u] = true; if (u === b) break;
      C.R.edges.forEach((e, ei) => {
        let w, dir; if (e.a === u) { w = e.b; dir = 1; } else if (e.b === u) { w = e.a; dir = -1; } else return;
        if (done[w]) return;
        const x = crossEdge(C, ei, dir, best[u], day, v);
        if (x && x.t1 < best[w]) { best[w] = x.t1; prev[w] = { u, ei, dir, t0: x.t0, t1: x.t1 }; }
      });
    }
    if (best[b] === Infinity || a === b) return null;
    const legs = []; for (let w = b; w !== a; w = prev[w].u) legs.unshift({ ei: prev[w].ei, dir: prev[w].dir, from: prev[w].u, to: w, t0: prev[w].t0, t1: prev[w].t1 });
    return { legs, dep: m, arr: best[b] + DOCK_MIN };
  }

  // ---------- Trạng thái ván ----------
  function newGame(C, opt) {
    opt = opt || {};
    const R = C.R, nd = R.docks.length;
    const st = {
      C, day: 1, m: DAY0, at: R.home, voy: null,
      cash: opt.cash != null ? opt.cash : R.cash, debt: C.spec.debt || 0, paid: 0,
      cap: 20, ham: 0,
      inv: GOODS.map(() => []),      // mỗi hàng: các lô { n, age }; hàng không hư chỉ một lô
      wet: 0, iceAcc: 0,
      stock: [], book: [], seenAt: [],
      log: [], over: 0, won: 0, why: '', rv: [], free: !C.spec.debt,
    };
    for (let d = 0; d < nd; d++) { st.stock[d] = C.eq[d].map(v => v); st.book[d] = null; }
    st.rv = C.rivals.map(r => ({ trip: null, next: r.t0 }));
    see(st);
    return st;
  }
  const qty = (st, g) => st.inv[g].reduce((s, l) => s + l.n, 0);
  const load = st => GOODS.reduce((s, G, g) => s + qty(st, g) * G.w, 0);
  function hourMul(st, d, g) {
    const r = st.C.role[d][g], m = st.m;
    if (GOODS[g].id === 'ca' && r === -1) return m < 600 ? 1.25 : m > 960 ? 0.8 : 1;
    if (GOODS[g].id === 'rau' && r === -1) return m < 540 ? 1.15 : m > 1020 ? 0.85 : 1;
    return 1;
  }
  function midPrice(st, d, g) {
    const C = st.C; if (C.role[d][g] == null) return 0;
    const ev = C.ev[st.day]; let f = C.f[d][g];
    if (ev && ev.fair === d && C.role[d][g] !== 1) f *= 1.6;
    const s = Math.max(1, st.stock[d][g]);
    return GOODS[g].base * f * clamp(Math.pow(C.eq[d][g] / s, 0.6), 0.35, 2.6) * hourMul(st, d, g);
  }
  // giá mua (người chơi trả) và giá bán (người chơi nhận) cho 1 đơn vị kế tiếp
  function price(st, d, g) {
    const p = midPrice(st, d, g); if (!p) return null;
    return { buy: Math.max(1, Math.round(p * 1.07)), sell: Math.max(1, Math.round(p * 0.93)), stock: Math.floor(st.stock[d][g]) };
  }
  function isOpen(st, d) { const o = st.C.open[d]; return st.m >= o[0] && st.m < o[1]; }
  function docked(st) { return !st.voy && !st.over; }
  function canTrade(st) { return docked(st) && isOpen(st, st.at); }
  function see(st) {   // ghi giá bến đang đứng vào sổ giá
    if (st.voy) return; const d = st.at;
    st.book[d] = GOODS.map((G, g) => price(st, d, g)); st.seenAt[d] = [st.day, st.m];
  }
  function buy(st, g, n) {
    let k = 0;
    while (k < (n || 1)) {
      if (!canTrade(st)) break;
      const p = price(st, st.at, g); if (!p || p.stock < 1 || st.cash < p.buy) break;
      if (load(st) + GOODS[g].w > st.cap) break;
      st.cash -= p.buy; st.stock[st.at][g] -= 1;
      const L = st.inv[g], last = L[L.length - 1];
      if (last && last.age === 0) last.n++; else L.push({ n: 1, age: 0 });
      k++;
    }
    if (k) see(st);
    return k;
  }
  function sell(st, g, n) {
    let k = 0;
    while (k < (n || 1)) {
      if (!canTrade(st)) break;
      const p = price(st, st.at, g); if (!p || qty(st, g) < 1) break;
      const L = st.inv[g]; L[0].n--; if (!L[0].n) L.shift();   // bán lô cũ trước
      let v = p.sell;
      if (GOODS[g].wet && st.wet > 0) { st.wet--; v = Math.max(1, Math.round(v * 0.5)); }
      st.cash += v; st.stock[st.at][g] += 1; k++;
    }
    if (k) see(st);
    return k;
  }
  function canPay(st) { return docked(st) && st.at === st.C.R.home && st.debt > 0; }
  function pay(st, amt) {
    if (!canPay(st)) return 0;
    const a = Math.min(st.cash, st.debt, Math.max(0, Math.floor(amt == null ? st.cash : amt)));
    st.cash -= a; st.debt -= a; st.paid += a;
    if (st.debt <= 0 && !st.free) { st.debt = 0; st.over = 1; st.won = 1; st.why = 'Trả hết nợ'; }
    return a;
  }
  const UPS = [{ id: 'thuyen', name: 'Thuyền lớn', desc: 'Sức chở 20 → 32 chỗ' }, { id: 'ham', name: 'Hầm đá', desc: 'Đá lạnh tan chậm một nửa' }];
  function upCost(st, i) { return st.C.R.upCost[i]; }
  function upgrade(st, i) {
    if (!docked(st) || st.at !== st.C.R.home) return false;
    if (i === 0 && st.cap > 20) return false; if (i === 1 && st.ham) return false;
    const c = upCost(st, i); if (st.cash < c) return false;
    st.cash -= c; if (i === 0) st.cap = 32; else st.ham = 1; return true;
  }
  function plan(st, b) { if (!docked(st) || b === st.at) return null; return route(st.C, st.at, b, st.m, st.day, speed(st)); }
  function sail(st, b) {
    const r = plan(st, b); if (!r || r.arr > DAY1) return null;
    st.voy = { to: b, from: st.at, legs: r.legs, dep: r.dep, arr: r.arr, rapids: r.legs.filter(l => st.C.R.edges[l.ei].rapids).length };
    return r;
  }
  // ---------- Thời gian trôi ----------
  function age(st, dt) {   // dt phút: hàng hư dần, đá tan
    const iceG = GI.da; let ice = qty(st, iceG), coolN = 0;
    GOODS.forEach((G, g) => { if (G.cool) coolN += qty(st, g); });
    const frac = coolN ? Math.min(1, ice * ICE_COOL / coolN) : 0;
    const lost = [];
    GOODS.forEach((G, g) => {
      if (!G.spoil) return;
      const rate = G.cool ? 1 - (1 - COOL_RATE) * frac : 1;
      const L = st.inv[g];
      for (const l of L) l.age += dt * rate;
      while (L.length && L[0].age >= G.spoil) { lost.push([g, L[0].n]); L.shift(); }
    });
    if (ice) {
      st.iceAcc += dt / (ICE_MELT * (st.ham ? 2 : 1));
      while (st.iceAcc >= 1 && qty(st, iceG)) { st.iceAcc -= 1; const L = st.inv[iceG]; L[0].n--; if (!L[0].n) L.shift(); }
      if (!qty(st, iceG)) st.iceAcc = 0;
    } else st.iceAcc = 0;
    for (const [g, n] of lost) st.log.push({ k: 'hu', g, n, day: st.day, m: st.m });
  }
  function revert(st, dt) {
    const C = st.C, k = 1 - Math.exp(-dt / 260);
    for (let d = 0; d < st.stock.length; d++) for (let g = 0; g < NG; g++) if (C.role[d][g] != null) st.stock[d][g] += (C.eq[d][g] - st.stock[d][g]) * k;
  }
  function rivalStep(st, from, to) {   // thuyền buôn khác mua lúc rời bến, bán lúc tới bến
    const C = st.C;
    C.rivals.forEach((r, i) => {
      const s = st.rv[i];
      for (let guard = 0; guard < 6; guard++) {
        if (!s.trip) {
          if (s.next >= to || s.next > DAY1 - 60) break;
          const t = Math.max(s.next, from);
          const rt = route(C, r.a, r.b, t, st.day, 5.2);
          if (!rt || rt.arr > DAY1) { s.next = Infinity; break; }
          if (C.open[r.a][0] <= t && t < C.open[r.a][1]) st.stock[r.a][r.g] = Math.max(1, st.stock[r.a][r.g] - r.q);
          s.trip = { dep: t, arr: rt.arr, legs: rt.legs, back: 0 };
        }
        if (s.trip.arr > to) break;
        const at = s.trip.back ? r.a : r.b;
        if (!s.trip.back && C.open[r.b][0] <= s.trip.arr && s.trip.arr < C.open[r.b][1]) st.stock[r.b][r.g] += r.q;
        if (!s.trip.back) {   // quay về nơi sản xuất
          const rt = route(C, r.b, r.a, s.trip.arr, st.day, 5.2);
          if (!rt || rt.arr > DAY1) { s.trip = null; s.next = Infinity; break; }
          s.trip = { dep: s.trip.arr, arr: rt.arr, legs: rt.legs, back: 1 };
        } else { s.next = s.trip.arr + 30; s.trip = null; }
        void at;
      }
    });
  }
  // cho thời gian trôi tới phút m2 (cùng ngày, ≤ 21:00)
  function advance(st, m2) {
    if (st.over) return;
    m2 = Math.min(m2, DAY1);
    while (st.m < m2 - 1e-9) {
      const step = Math.min(10, m2 - st.m), a = st.m;
      st.m += step;
      age(st, step); revert(st, step); rivalStep(st, a, st.m);
      if (st.voy && st.m >= st.voy.arr - 1e-9) arrive(st);
    }
    if (!st.voy) see(st);
  }
  function arrive(st) {
    const v = st.voy; st.at = v.to; st.voy = null;
    if (v.rapids && qty(st, GI.gom)) { const L = st.inv[GI.gom]; let lose = Math.ceil(qty(st, GI.gom) * 0.2) * v.rapids; const n0 = lose; while (lose > 0 && L.length) { const k = Math.min(lose, L[0].n); L[0].n -= k; lose -= k; if (!L[0].n) L.shift(); } st.log.push({ k: 'vo', n: n0 - lose, day: st.day, m: st.m }); }
    if (st.C.ev[st.day] && st.C.ev[st.day].rain && qty(st, GI.vai)) st.wet = qty(st, GI.vai);
    see(st);
  }
  // hết ngày: đêm 8 tiếng, tính lãi, thu nợ giữa kỳ, sang ngày mới
  function endDay(st) {
    if (st.over) return;
    if (st.voy) return;   // không cho qua đêm khi đang đi
    if (st.m < DAY1) advance(st, DAY1);
    const C = st.C;
    age(st, NIGHT); revert(st, NIGHT);
    if (!st.free) {
      const mid = C.spec.mid;
      if (mid && st.day === mid[0] && st.paid < mid[1]) { st.over = 1; st.why = 'Không đủ tiền trả đợt thu nợ ngày ' + mid[0]; return; }
      if (st.day >= C.days) { st.over = 1; st.why = 'Hết hạn mà còn nợ'; return; }
      st.debt = Math.round(st.debt * (1 + (C.spec.rate || 0)));
    } else if (st.day >= C.days) { st.over = 1; st.won = 1; st.why = 'Hết ' + C.days + ' ngày buôn'; return; }
    st.day++; st.m = DAY0;
    st.rv = C.rivals.map(r => ({ trip: null, next: r.t0 }));
    see(st);
  }
  function wait(st, mins) { if (!docked(st)) return; advance(st, Math.min(DAY1, st.m + mins)); }
  // vị trí thuyền trên bản đồ (toạ độ thế giới)
  function along(C, legs, t) {
    for (const L of legs) {
      if (t <= L.t1) {
        const e = C.R.edges[L.ei], f = clamp((t - L.t0) / Math.max(1, L.t1 - L.t0), 0, 1);
        const pts = L.dir > 0 ? e.pts : e.pts.slice().reverse();
        let want = f * e.px, acc = 0;
        for (let i = 1; i < pts.length; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + sl >= want) { const u = (want - acc) / sl; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, pts[i][0] - pts[i - 1][0]]; } acc += sl; }
        return [pts[pts.length - 1][0], pts[pts.length - 1][1], 0];
      }
    }
    const last = legs[legs.length - 1], d = C.R.docks[last.to]; return [d.x, d.y, 0];
  }
  function boatPos(st) {
    if (!st.voy) { const d = st.C.R.docks[st.at]; return [d.x, d.y, 0]; }
    return along(st.C, st.voy.legs, st.m);
  }
  function rivalPos(st, i) {
    const s = st.rv[i]; if (!s.trip) { const r = st.C.rivals[i], d = st.C.R.docks[s.next === Infinity ? r.a : r.a]; return [d.x, d.y, 0, 0]; }
    const p = along(st.C, s.trip.legs, st.m); p.push(1); return p;
  }
  // lưu và nạp (chỉ dữ liệu, bản đồ dựng lại từ spec)
  function dump(st) { const o = {}; for (const k in st) if (k !== 'C') o[k] = st[k]; return JSON.parse(JSON.stringify(o, (k, v) => v === Infinity ? 1e9 : v)); }
  function load2(C, o) { const st = Object.assign(newGame(C), o); st.C = C; st.rv.forEach(s => { if (s.next >= 1e9) s.next = Infinity; }); return st; }

  // ---------- Bot ----------
  function clone(st) { const o = load2(st.C, dump(st)); return o; }
  // ước giá bán ở bến d lúc tới nơi: kho hồi dần về cân bằng
  function sellCurve(st, d, g, tArr) {
    const C = st.C; if (C.role[d][g] == null) return null;
    const k = 1 - Math.exp(-(tArr - st.m) / 260), s0 = st.stock[d][g] + (C.eq[d][g] - st.stock[d][g]) * k;
    const sm = st.m; st.m = tArr; const out = n => { const save = st.stock[d][g]; st.stock[d][g] = s0 + n; const p = price(st, d, g); st.stock[d][g] = save; return p ? p.sell : 0; };
    const r = []; for (let n = 0; n < 40; n++) r.push(out(n)); st.m = sm; return r;
  }
  function bestCargo(st, b, tArr) {   // chọn hàng mua ở bến hiện tại để bán ở bến b
    const d = st.at, opts = [];
    for (let g = 0; g < NG; g++) {
      const p = price(st, d, g); if (!p || p.stock < 1) continue;
      const G = GOODS[g]; if (G.ice) continue;
      if (G.spoil && (tArr - st.m) > G.spoil * 0.85) continue;
      if (G.fragile && st.C.R.edges.some(() => 0)) continue;
      if (st.C.role[b][g] == null) continue;
      const sc = sellCurve(st, b, g, tArr); if (!sc) continue;
      opts.push({ g, sc, k: 0, bk: 0 });
    }
    // tham lam theo lời biên trên mỗi chỗ chở
    const tmp = st.stock[d].slice(); let cash = st.cash, room = st.cap - load(st), profit = 0; const take = [];
    for (;;) {
      let best = null, bv = 0;
      for (const o of opts) {
        const G = GOODS[o.g]; if (G.w > room) continue;
        const s = tmp[o.g]; if (s < 1) continue;
        const save = st.stock[d][o.g]; st.stock[d][o.g] = s; const p = price(st, d, o.g); st.stock[d][o.g] = save;
        if (!p || p.buy > cash) continue;
        const v = ((o.sc[Math.min(39, o.k)] || 0) - p.buy) / G.w;
        if (v > bv) { bv = v; best = { o, p }; }
      }
      if (!best || bv < 1) break;
      const { o, p } = best; o.k++; tmp[o.g] -= 1; cash -= p.buy; room -= GOODS[o.g].w; profit += o.sc[Math.min(39, o.k - 1)] - p.buy;
    }
    for (const o of opts) if (o.k) take.push([o.g, o.k]);
    return { take, profit };
  }
  function sellAll(st, keep) { for (let g = 0; g < NG; g++) { if (GOODS[g].ice) continue; if (keep && keep.includes(g)) continue; while (qty(st, g)) { const p = price(st, st.at, g); if (!p) break; if (!sell(st, g, 1)) break; } } }
  function botTurn(st, kind, P) {
    const C = st.C, R = C.R, home = R.home, v = speed(st);
    if (canTrade(st)) sellAll(st);
    // trả nợ
    const lastDay = !st.free && st.day >= C.days, mid = C.spec.mid;
    if (canPay(st)) {
      const need = mid && st.day <= mid[0] ? Math.max(0, mid[1] - st.paid) : 0;
      const late = st.m >= DAY1 - 90;
      if (st.cash >= st.debt) pay(st, st.debt);
      else if (lastDay && late) pay(st, st.cash);
      else if (need && st.cash >= need) pay(st, need);
      else if (need && late) pay(st, st.cash);
      if (st.over) return 'done';
    }
    // có cần về nhà trả nợ? (ngày cuối, hoặc ngày thu nợ giữa kỳ)
    const mustHome = !st.free && (lastDay || (mid && st.day === mid[0] && st.paid < mid[1]));
    if (mustHome && st.at !== home) {
      const r = plan(st, home);
      // còn kịp đi thêm một chuyến rồi về không? bot khéo thử một chuyến ngắn nếu vẫn kịp
      const choice = pickTrip(st, true, kind === 'weak', P);
      if (choice && choice.b !== home) { doTrip(st, choice, kind === 'weak' || !P.ice); return 'trip'; }
      if (r && r.arr <= DAY1) { if (canTrade(st)) sellAll(st); sail(st, home); return 'home'; }
      return 'stuck';
    }
    const choice = pickTrip(st, mustHome, kind === 'weak', P);
    if (choice) { doTrip(st, choice, kind === 'weak' || !P.ice); return 'trip'; }
    return 'stuck';
  }
  function pickTrip(st, needHome, weak, P) {
    P = P || { look: 0.55 };
    const C = st.C, R = C.R, nd = R.docks.length, v = speed(st);
    let best = null;
    for (let b = 0; b < nd; b++) {
      if (b === st.at) continue;
      if (weak && !R.edges.some(e => (e.a === st.at && e.b === b) || (e.b === st.at && e.a === b))) continue;
      const r = plan(st, b); if (!r || r.arr > DAY1) continue;
      if (needHome && b !== R.home) { const back = route(C, b, R.home, r.arr, st.day, v); if (!back || back.arr > DAY1) continue; }
      const o = C.open[b]; if (r.arr >= o[1]) continue;
      const tSell = Math.max(r.arr, o[0]);
      const cg = canTrade(st) ? bestCargo(st, b, tSell) : { take: [], profit: 0 };
      // giá trị hàng đang chở bán ở b
      let carry = 0; for (let g = 0; g < NG; g++) { const n = qty(st, g); if (!n || GOODS[g].ice) continue; const sc = sellCurve(st, b, g, tSell); if (sc) for (let k = 0; k < n; k++) carry += sc[Math.min(39, k)]; }
      // hai bước: ước lợi chuyến tiếp theo từ b
      let next = 0;
      if (!needHome && !weak) for (let c = 0; c < nd; c++) { if (c === b) continue; const r2 = route(C, b, c, tSell + 10, st.day, v); if (!r2 || r2.arr > Math.min(DAY1, C.open[c][1])) continue; next = Math.max(next, nextGuess(st, b, c) / ((r2.arr - tSell) / 60 + 0.5)); }
      const hrs = (tSell - st.m) / 60 + 0.4;
      const score = (cg.profit + carry * 0.0) / hrs + next * P.look;
      if (!best || score > best.score) best = { b, cg, score };
    }
    if (best && (best.cg.profit > 0 || best.score > 5 || needHome)) return best;
    return null;
  }
  function nextGuess(st, b, c) {   // lời thô cho một chuyến b→c với kho cân bằng
    const C = st.C; let pr = [];
    for (let g = 0; g < NG; g++) { if (C.role[b][g] == null || C.role[c][g] == null || GOODS[g].ice) continue; const pb = GOODS[g].base * C.f[b][g] * 1.07, pc = GOODS[g].base * C.f[c][g] * 0.93; if (pc > pb) pr.push((pc - pb) / GOODS[g].w); }
    pr.sort((x, y) => y - x); return (pr[0] || 0) * Math.min(st.cap, 14) * 0.6;
  }
  function doTrip(st, ch, weak) {
    if (canTrade(st)) {
      // đá lạnh cho hàng hư
      for (const [g, n] of ch.cg.take) buy(st, g, n);
      if (weak) { sail(st, ch.b); return; }
      let coolN = 0; GOODS.forEach((G, g) => { if (G.cool) coolN += qty(st, g); });
      if (coolN && price(st, st.at, GI.da)) { const want = Math.ceil(coolN / ICE_COOL) - qty(st, GI.da); if (want > 0) buy(st, GI.da, want); }
    }
    sail(st, ch.b);
  }
  // chơi trọn hợp đồng bằng bot; trả về kết quả
  const GOOD_P = [{ look: 0.55, ice: 1 }, { look: 0.25, ice: 1 }, { look: 0, ice: 1 }, { look: 0.25, ice: 0 }, { look: 0, ice: 0 }];
  function runBot(C, kind, opt) {
    if (kind === 'good') { let best = null; for (const P of GOOD_P) { const r = runOne(C, 'good', opt, P); if (!best || (r.win && !best.win) || (r.win === best.win && (r.win ? r.day < best.day || (r.day === best.day && r.cash > best.cash) : r.cash - r.debt > best.cash - best.debt))) best = r; } return best; }
    return runOne(C, kind, opt, { look: 0, ice: 0 });
  }
  function runOne(C, kind, opt, P) {
    const st = newGame(C, opt);
    let guard = 0;
    while (!st.over && guard++ < 4000) {
      if (st.voy) { advance(st, st.voy.arr); continue; }
      const a = botTurn(st, kind, P);
      if (st.over) break;
      if (a === 'stuck') { if (st.m >= DAY1 - 30 || !nextOpen(st)) endDay(st); else wait(st, 30); }
    }
    return { win: st.won, day: st.day, cash: st.cash, debt: st.debt, paid: st.paid, why: st.why, st };
  }
  function nextOpen(st) { const C = st.C; for (let d = 0; d < C.R.docks.length; d++) if (C.open[d][1] > st.m + 60) return true; return false; }

  // ---------- Máy sinh hợp đồng ----------
  // tìm nợ lớn nhất mà bot khéo còn trả được, rồi lấy một phần (ratio)
  function calibrate(base, ratio) {
    const free = runBot(build(Object.assign({}, base, { debt: 0 })), 'good').st;
    void free;
    let lo = 100, hi = 20000;
    const ok = D => runBot(build(Object.assign({}, base, { debt: D, mid: base.midFrac ? [base.midDay, Math.round(D * base.midFrac)] : null })), 'good').win;
    if (!ok(lo)) return null;
    while (hi - lo > 25) { const mid = (lo + hi) >> 1; if (ok(mid)) lo = mid; else hi = mid; }
    const D = Math.round(lo * ratio / 10) * 10;
    const spec = Object.assign({}, base, { debt: D, mid: base.midFrac ? [base.midDay, Math.round(D * base.midFrac / 10) * 10] : null });
    delete spec.midFrac; delete spec.midDay;
    const C = build(spec), g = runBot(C, 'good'), w = runBot(C, 'weak');
    return { spec, good: g.win, gday: g.day, gcash: g.cash, weak: w.win, dmax: lo };
  }
  function makeContract(base, ratio, tries) {
    for (let k = 0; k < (tries || 8); k++) {
      const b = Object.assign({}, base, { seed: base.seed + k * 1009 });
      const c = calibrate(b, ratio);
      if (c && c.good && !c.weak) return c;
    }
    return null;
  }
  // thử thách ngày: mỗi ngày một hợp đồng 5 ngày
  function dailySpec(dateKey) {
    let h = 2166136261; for (const ch of String(dateKey)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    h >>>= 0;
    return { r: h % 3, seed: h % 100000, days: 5, rate: 0.04 };
  }

  return { rng, GOODS, GI, NG, REGIONS, UPS, DAY0, DAY1, DOCK_MIN, TIDE_TURN, SHALLOW, fmtT,
    build, newGame, price, buy, sell, pay, canPay, upgrade, upCost, plan, sail, advance, endDay, wait, isOpen, canTrade, docked,
    qty, load, boatPos, rivalPos, route, speed, edgeOpen, dump, load2, runBot, calibrate, makeContract, dailySpec, clone, curAt };
})();
if (typeof module !== 'undefined') module.exports = CNC;
