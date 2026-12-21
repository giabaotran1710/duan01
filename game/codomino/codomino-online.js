/* Cờ Domino - Online kiểu "sảnh câu lạc bộ": không có ghép trận nhanh hay mã phòng.
 * Sảnh có 8 bàn, mỗi bàn 2 ghế. Người chơi nhìn thấy ai đang ngồi bàn nào, chọn một ghế trống để ngồi.
 * Bàn có đủ hai người là tự vào trận; hết trận có thể đấu lại ngay tại bàn hoặc đứng dậy về sảnh.
 * Dùng Firebase Realtime Database qua REST + EventSource (không cần SDK hay máy chủ riêng).
 *
 * Dữ liệu:
 *   /codomino_tables/t1..t8
 *       a, b : { id, name, seen, r }   ghế; seen = nhịp tim (giờ máy chủ), r = số ngẫu nhiên góp vào việc chia bài
 *       g    : mã trận đang chơi ở bàn
 *   /codomino_games/{mã trận}
 *       a, b : { id, name }   ra, rb : hai số ngẫu nhiên   t : lúc tạo
 *       mv/m000.. : { p: 'a'|'b', k: 'p' (đánh) | 'd' (bốc) | 's' (qua), i: quân, s: 'L'|'R' }   mỗi ô ghi được một lần
 *       hb/{a|b} : nhịp tim trong trận    left : người đã rời    re/{a|b} : số ngẫu nhiên khi bấm Đấu lại    nx : trận tiếp theo
 * Hai máy tự chia cùng một bộ bài từ ra, rb và số ván, rồi chỉ gửi cho nhau nước đi.
 * Chạy sau script chính của codomino.html và dùng window.DMGame. */
(function () {
  'use strict';
  const G = window.DMGame;
  if (!G) return;
  const DB = (window.SCORE_FIREBASE_URL || 'https://giabao-f4854-default-rtdb.firebaseio.com').replace(/\/+$/, '');
  const TB = '/codomino_tables/', GM = '/codomino_games/';
  const TABLES = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'];
  const HB_MS = 12000, STALE_MS = 60000, FORFEIT_MS = 90000;
  const SV = { '.sv': 'timestamp' };
  const $ = id => document.getElementById(id);

  async function http(method, path, body) {
    const res = await fetch(DB + path + '.json', { method, body: body === undefined ? undefined : JSON.stringify(body) });
    if (!res.ok) { const e = new Error('http_' + res.status); e.status = res.status; throw e; }
    return res.json();
  }
  const hex = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); };
  const rnd31 = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % 2147483647; };
  const gid = () => { const A = 'abcdefghijkmnpqrstuvwxyz23456789', a = new Uint8Array(10); crypto.getRandomValues(a); return Array.from(a, b => A[b % A.length]).join(''); };

  const me = { id: hex(12), name: '' };
  let off = 0;                       // lệch giờ máy so với máy chủ (ước theo lần ghi nhịp tim)
  const now = () => Date.now() + off;
  const L = { on: false, es: null, tables: {}, ok: false };
  const seat = { t: null, s: null, hb: null };
  const gm = { id: null, es: null, tree: null, s: null, hb: null, watch: null, oppHb: null, oppAt: 0, over: false, creating: false, started: false };

  // ---------- Tên người chơi ----------
  async function ensureName() {
    if (me.name) return me.name;
    let n = null;
    try { if (window.Scores && Scores.hasName()) n = Scores.getName(); else if (window.Scores && Scores.askName) n = await Scores.askName({}); } catch (e) {}
    if (!n && window.Scores && Scores.hasName && Scores.hasName()) n = Scores.getName();
    me.name = String(n || ('Khách ' + (100 + (rnd31() % 900)))).replace(/[<>"'`\\]/g, '').slice(0, 20) || 'Khách';
    return me.name;
  }

  // ---------- Luồng dữ liệu ----------
  function setIn(obj, parts, val) {
    if (!parts.length) return val;
    obj = (obj && typeof obj === 'object') ? obj : {};
    const k = parts[0];
    if (parts.length === 1) { if (val === null) delete obj[k]; else obj[k] = val; }
    else obj[k] = setIn(obj[k], parts.slice(1), val);
    return obj;
  }
  const split = p => p.split('/').filter(Boolean);
  function stream(path, onTree, onState) {
    let tree = null, es = null, closed = false;
    const open = () => {
      es = new EventSource(DB + path + '.json');
      es.addEventListener('put', e => { const m = JSON.parse(e.data); tree = setIn(tree, split(m.path), m.data === undefined ? null : m.data); onTree(tree); });
      es.addEventListener('patch', e => { const m = JSON.parse(e.data), base = split(m.path); for (const k of Object.keys(m.data || {})) tree = setIn(tree, base.concat(split(k)), m.data[k]); onTree(tree); });
      es.onopen = () => onState && onState(true);
      es.onerror = () => { onState && onState(false); if (es.readyState === 2 && !closed) setTimeout(() => { if (!closed) open(); }, 2000); };
    };
    open();
    return { close() { closed = true; try { es.close(); } catch (e) {} }, reopen() { if (!closed && es && es.readyState === 2) open(); } };
  }

  // ---------- Sảnh ----------
  const live = p => !!(p && p.id && typeof p.seen === 'number' && now() - p.seen < STALE_MS);
  function openLobby() {
    G.stopPlay(); G.show('lobby');
    if (L.on) { renderLobby(); return; }
    L.on = true; L.ok = false; renderLobby();
    L.es = stream(TB.replace(/\/$/, ''), t => { L.tables = t || {}; renderLobby(); checkTable(); }, ok => { L.ok = ok; netUI(); });
    clearInterval(L.tick); L.tick = setInterval(renderLobby, 5000);
  }
  function closeLobbyStream() { if (L.es) L.es.close(); L.es = null; L.on = false; clearInterval(L.tick); }
  function netUI() { const n = $('netSt'); if (!n) return; n.classList.toggle('ok', L.ok); n.lastChild.textContent = L.ok ? 'Đã nối' : 'Đang nối'; }
  function renderLobby() {
    const box = $('tables'); if (!box) return;
    netUI();
    box.innerHTML = '';
    TABLES.forEach((t, k) => {
      const tb = L.tables[t] || {}, A = live(tb.a) ? tb.a : null, B = live(tb.b) ? tb.b : null;
      const d = document.createElement('div'); d.className = 'tb' + (A && B ? ' live' : '');
      const chair = (s, p) => {
        const c = document.createElement('button'); c.className = 'ch'; c.dataset.t = t; c.dataset.s = s;
        if (p && p.id === me.id) { c.classList.add('me'); c.textContent = 'Bạn đang ngồi'; c.onclick = () => stand(); }
        else if (p) { c.classList.add('full'); c.textContent = p.name; c.disabled = true; }
        else { c.textContent = 'Ngồi vào ghế'; c.onclick = () => sit(t, s); }
        return c;
      };
      const tn = document.createElement('div'); tn.className = 'tn'; tn.textContent = 'Bàn ' + (k + 1);
      const st = document.createElement('div'); st.className = 'st'; st.textContent = A && B ? 'Đang chơi' : (A || B ? 'Còn một ghế' : 'Bàn trống');
      const felt = document.createElement('div'); felt.className = 'felt'; felt.appendChild(document.createElement('i'));
      d.appendChild(tn); d.appendChild(chair('a', A)); d.appendChild(felt); d.appendChild(chair('b', B)); d.appendChild(st);
      box.appendChild(d);
    });
    $('seatbar').classList.toggle('on', !!seat.t);
    if (seat.t) $('seatTxt').textContent = 'Bạn đang ngồi ' + ('Bàn ' + (TABLES.indexOf(seat.t) + 1)) + '. Đang chờ người ngồi cùng bàn…';
  }
  async function sit(t, s) {
    G.ac(); G.sfx('pick');
    if (seat.t) await stand();
    await ensureName();
    const tb = L.tables[t] || {};
    if (live(tb[s])) { toastL('Ghế này vừa có người ngồi'); return; }
    const r = rnd31();
    try {
      const res = await http('PUT', TB + t + '/' + s, { id: me.id, name: me.name, seen: SV, r });
      if (res && typeof res.seen === 'number') off = res.seen - Date.now();
    } catch (e) { toastL(e.status === 401 || e.status === 403 ? 'Ghế này vừa có người ngồi' : 'Chưa nối được mạng, thử lại nhé'); return; }
    seat.t = t; seat.s = s;
    const o = s === 'a' ? 'b' : 'a';
    // bàn chỉ còn mình: dọn ghế bỏ trống và trận cũ
    if (!live(tb[o])) { if (tb[o]) http('DELETE', TB + t + '/' + o).catch(() => {}); if (tb.g) http('DELETE', TB + t + '/g').catch(() => {}); }
    clearInterval(seat.hb);
    seat.hb = setInterval(() => { if (seat.t) http('PUT', TB + seat.t + '/' + seat.s + '/seen', SV).then(v => { if (typeof v === 'number') off = v - Date.now(); }).catch(() => {}); }, HB_MS);
    renderLobby(); checkTable();
  }
  async function stand() {
    clearInterval(seat.hb); seat.hb = null;
    const t = seat.t, s = seat.s; seat.t = seat.s = null;
    if (t) { const p = (L.tables[t] || {})[s]; if (!p || p.id === me.id) await http('DELETE', TB + t + '/' + s).catch(() => {}); }
    renderLobby();
  }
  function toastL(msg) { const t = $('seatTxt'); const bar = $('seatbar'); t.textContent = msg; bar.classList.add('on'); clearTimeout(toastL.h); toastL.h = setTimeout(renderLobby, 1800); }
  $('standBtn').onclick = () => stand();
  $('lobBack').onclick = async () => { await stand(); closeLobbyStream(); G.toMenu(); };

  // Bàn của mình đủ người: ghế b tạo trận, cả hai cùng vào
  async function checkTable() {
    if (!seat.t || gm.id) return;
    const tb = L.tables[seat.t] || {};
    if (!tb[seat.s]) return;   // chưa nhận được ghế mình vừa ghi
    if (tb[seat.s].id !== me.id) { seat.t = seat.s = null; clearInterval(seat.hb); renderLobby(); toastL('Ghế đã có người khác ngồi, chọn ghế khác nhé'); return; }
    const A = live(tb.a) ? tb.a : null, B = live(tb.b) ? tb.b : null;
    if (!A || !B) return;
    if (tb.g) {
      let g = null; try { g = await http('GET', GM + tb.g); } catch (e) {}
      if (g && g.a && g.b && g.a.id === A.id && g.b.id === B.id && !g.left) { if (!gm.id) joinGame(tb.g, g); return; }
    }
    if (seat.s !== 'b' || gm.creating) return;
    gm.creating = true;
    try {
      const id = gid();
      await http('PUT', GM + id, { a: { id: A.id, name: A.name }, b: { id: B.id, name: B.name }, ra: A.r, rb: B.r, t: SV });
      await http('PUT', TB + seat.t + '/g', id);
    } catch (e) {}
    gm.creating = false;
  }

  // ---------- Trận ----------
  function joinGame(id, g) {
    closeGameStream();
    Object.assign(gm, { id, tree: g, s: seat.s, over: false, nxSeen: false, oppHb: null, oppAt: Date.now(), started: true });
    closeLobbyStream();
    G.startNet({ seat: seat.s, a: g.a, b: g.b, ra: g.ra, rb: g.rb });
    gm.es = stream(GM + id, onGame);
    const beat = () => http('PUT', GM + id + '/hb/' + gm.s, SV).catch(() => {});
    beat(); gm.hb = setInterval(beat, HB_MS);
    gm.watch = setInterval(watchOpp, 4000);
  }
  function closeGameStream() {
    if (gm.es) gm.es.close(); gm.es = null; clearInterval(gm.hb); clearInterval(gm.watch);
  }
  const oppSeat = () => gm.s === 'a' ? 'b' : 'a';
  function onGame(t) {
    gm.tree = t;
    if (!t) { if (gm.id && !gm.over && !gm.nxSeen) G.netOppLeft(); return; }
    if (t.nx) gm.nxSeen = true;
    G.netMoves(t.mv || {});
    if (t.left && t.left !== gm.s) G.netOppLeft();
    // cả hai bấm Đấu lại: ghế b tạo trận mới với hai số ngẫu nhiên của hai bên
    const re = t.re || {};
    if (t.nx) { if (t.nx !== gm.id) followNext(t.nx); return; }
    if (typeof re.a === 'number' && typeof re.b === 'number' && gm.s === 'b' && !gm.creating) {
      gm.creating = true;
      const id = gid();
      http('PUT', GM + id, { a: t.a, b: t.b, ra: re.a, rb: re.b, t: SV })
        .then(() => http('PUT', GM + gm.id + '/nx', id))
        .then(() => seat.t && http('PUT', TB + seat.t + '/g', id))
        .catch(() => {}).then(() => { gm.creating = false; });
    }
  }
  async function followNext(nx) {
    if (gm.following) return; gm.following = true;
    const old = gm.id;
    let g = null; for (let i = 0; i < 5 && !g; i++) { try { g = await http('GET', GM + nx); } catch (e) {} if (!g) await new Promise(r => setTimeout(r, 600)); }
    gm.following = false;
    if (!g || gm.id !== old) return;
    closeGameStream(); gm.id = null;
    joinGame(nx, g);
    if (gm.s === 'b') http('DELETE', GM + old).catch(() => {});
  }
  function watchOpp() {
    const t = gm.tree, h = t && t.hb ? t.hb[oppSeat()] : null;
    if (h !== gm.oppHb) { gm.oppHb = h; gm.oppAt = Date.now(); }
    if (document.visibilityState === 'visible' && navigator.onLine !== false && Date.now() - gm.oppAt > FORFEIT_MS && G.playing()) {
      http('PUT', GM + gm.id + '/left', oppSeat()).catch(() => {});
      G.netOppLeft();
    }
  }
  async function send(idx, m) {
    const key = 'm' + String(idx).padStart(3, '0');
    for (let i = 0; i < 4; i++) {
      try { await http('PUT', GM + gm.id + '/mv/' + key, m); return; }
      catch (e) { if (e.status === 401 || e.status === 403) return; await new Promise(r => setTimeout(r, 700 * (i + 1))); }
    }
  }
  function rematch() { if (gm.id) http('PUT', GM + gm.id + '/re/' + gm.s, rnd31()).catch(() => {}); }
  // Rời trận: finished = trận đã xong (không tính là bỏ cuộc)
  async function leaveGame(finished) {
    const id = gm.id, t = gm.tree;
    gm.over = true;
    closeGameStream(); gm.id = null; gm.tree = null;
    if (id) {
      const oppGone = t && t.left && t.left !== gm.s;
      if (oppGone) http('DELETE', GM + id).catch(() => {});
      else http('PUT', GM + id + '/left', gm.s).catch(() => {});
    }
    await stand();
    openLobby();
  }

  // Quay lại từ nền: nối lại luồng, đừng coi đối thủ là im lặng
  function resume() {
    if (document.visibilityState === 'hidden') return;
    gm.oppAt = Date.now();
    if (L.es) L.es.reopen(); if (gm.es) gm.es.reopen();
  }
  ['visibilitychange', 'pageshow', 'online', 'focus'].forEach(e => window.addEventListener(e, resume));
  window.addEventListener('pagehide', e => {
    if (e && e.persisted) return;
    const ka = (method, path, body) => { try { fetch(DB + path + '.json', { method, body: body === undefined ? undefined : JSON.stringify(body), keepalive: true }); } catch (x) {} };
    if (gm.id) ka('PUT', GM + gm.id + '/left', gm.s);
    if (seat.t) ka('DELETE', TB + seat.t + '/' + seat.s);
  });

  window.DNet = { openLobby, send, rematch, leaveGame, get me() { return me; } };
})();
