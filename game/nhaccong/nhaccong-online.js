/* Nhạc công - Solo nhạc Online: hai người diễn CÙNG MỘT BÀI bằng CÙNG MỘT NHẠC CỤ (máy chọn ngẫu nhiên), ai nhiều điểm hơn thì thắng.
 * Mỗi người giữ hướng nốt theo cài đặt tay thuận của mình (phải / trái / giữa), không ràng buộc chung một kiểu.
 * Dùng Firebase Realtime Database qua REST + EventSource giống Phi tiêu trăng rằm (không cần SDK hay máy chủ riêng).
 *
 * Dữ liệu: /nhaccong_rooms/{MÃ}
 *   host, guest : { id, name, seen }            seen = nhịp tim (giờ máy chủ)
 *   round       : ván hiện tại (g0, g1...);  rounds/{g} = { seed, song, inst }   song = id bài, inst = khoá nhạc cụ
 *   prog/{g}/{host|guest} = { s, n, d }         điểm, số nốt đã qua, d = 1 khi đã diễn xong
 *   win/{g}     = { r }                         'host' | 'guest' | 'draw'; chỉ ghi được một lần
 *   left        : 'host' | 'guest'              người đã thoát; người còn lại thắng và là người xoá phòng
 * Ghép trận nhanh: /nhaccong_queue/{id} = { name, seen, room? } giống phitieu_queue.
 * Chạy sau script chính của nhaccong.html và dùng window.NC. */
(function () {
  'use strict';
  if (!window.NC) return;
  const NC = window.NC;
  const DB = (window.SCORE_FIREBASE_URL || 'https://giabao-f4854-default-rtdb.firebaseio.com').replace(/\/+$/, '');
  const ROOMS = '/nhaccong_rooms/', QUEUE = '/nhaccong_queue/';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const CODE_RE = /^[A-HJ-NP-Z2-9]{5}$/;
  const HEARTBEAT_MS = 12000, STALE_MS = 60000, FORFEIT_MS = 150000, SPIN_MS = 3200, COUNT_S = 5;

  const on = { active: false, code: null, role: null, id: null, es: null, tree: null, round: null, started: false, closing: false,
               hb: null, watch: null, oppSeen: null, oppSeenAt: 0, oppLost: false, connOk: true, forfeit: false,
               over: false, playing: false, finished: false, timers: [], sendT: null };

  // ---------- Mạng ----------
  async function http(method, path, body) {
    const res = await fetch(DB + path + '.json', { method, body: body === undefined ? undefined : JSON.stringify(body) });
    if (!res.ok) { const e = new Error('http_' + res.status); e.status = res.status; throw e; }
    return res.json();
  }
  const SV = { '.sv': 'timestamp' };
  function rnd(n) { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
  function rndId() { const a = new Uint8Array(12); crypto.getRandomValues(a); return Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); }
  function genCode() { let s = ''; for (let i = 0; i < 5; i++) s += ALPHA[rnd(ALPHA.length)]; return s; }
  function newRound() { return { seed: rnd(2147483647), song: NC.songs[rnd(NC.songs.length)].id, inst: NC.voices[rnd(NC.voices.length)][0] }; }
  const myName = () => (window.Scores && Scores.hasName()) ? Scores.getName() : 'Người chơi';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = id => document.getElementById(id);
  const fmt = n => (n || 0).toLocaleString('vi-VN');
  const later = (fn, ms) => { const t = setTimeout(fn, ms); on.timers.push(t); return t; };
  const clearTimers = () => { on.timers.forEach(clearTimeout); on.timers = []; };

  // ---------- Giao diện ----------
  const css = `
  .ncv{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(20,6,9,.86)}
  .ncv.on{display:flex}
  .ncv .box{width:min(360px,100%);background:var(--paper);color:var(--ink);border-radius:4px;padding:22px 20px 16px;text-align:center;position:relative;box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 0 6px #e3d3b0,0 0 0 7px #b99a62}
  .ncv h2{font:italic 800 26px var(--serif)}
  .ncv .sub2{font:500 13px/1.45 var(--sans);color:#6b4b2c;margin:6px 0 14px}
  .olCol{display:flex;flex-direction:column;gap:9px}
  .olBtn{padding:13px 10px;border-radius:4px;font:800 15px var(--sans);border:1.5px solid #b99a62;color:#6b4b2c;background:#fbf4e3}
  .olBtn.pri{background:var(--red);border-color:var(--red);color:#fff3dc;box-shadow:0 2px 0 #4a0e14}
  .olBtn:disabled{opacity:.55}
  .olRow{display:flex;gap:8px}
  #olCodeIn{flex:1;min-width:0;height:48px;border-radius:4px;border:1.5px solid #b99a62;background:#fffdf4;color:var(--ink);font:800 20px/1 var(--sans);letter-spacing:.3em;text-align:center;text-transform:uppercase;outline:none;user-select:text;-webkit-user-select:text}
  #olCodeIn::placeholder{letter-spacing:.04em;font-size:12px;color:#a58d63}
  #olCodeIn:focus{border-color:var(--red)}
  #olJoin{width:76px}
  #olMsg{min-height:16px;margin-top:8px;font:700 12px var(--sans);color:var(--red)}
  .olBox{display:none;padding:6px 0 2px}
  #olCode{font:800 38px/1.1 var(--sans);letter-spacing:.3em;margin-right:-.3em;color:var(--red)}
  .olWait{font:700 13px var(--sans);color:#6b4b2c;margin-top:10px}
  .olWait i{display:inline-block;width:6px;height:6px;border-radius:50%;background:currentColor;margin:0 2px;animation:olDot 1.2s infinite}
  .olWait i:nth-child(2){animation-delay:.2s}.olWait i:nth-child(3){animation-delay:.4s}
  @keyframes olDot{0%,80%,100%{opacity:.2}40%{opacity:1}}
  .olBack{display:block;margin:10px auto 0;color:#8a5a36;font:800 13px var(--sans);padding:6px 10px}
  /* màn giới thiệu và quay chọn */
  #olShow{flex-direction:column;gap:14px;text-align:center;background:radial-gradient(120% 80% at 50% 30%,rgba(90,20,30,.96),rgba(20,6,9,.98))}
  .vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;width:min(100%,360px)}
  .vp{padding:12px 6px;border-radius:8px;background:rgba(244,234,211,.08);box-shadow:inset 0 0 0 1.5px var(--c);min-width:0}
  .vp.l{--c:#ffdf9a;animation:vpL .7s cubic-bezier(.2,.85,.25,1) both}.vp.r{--c:#e07a6a;animation:vpR .7s cubic-bezier(.2,.85,.25,1) both}
  @keyframes vpL{from{transform:translateX(-110vw)}}@keyframes vpR{from{transform:translateX(110vw)}}
  .vp b{display:block;font:800 15px var(--sans);color:#fff3dc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vp small{display:block;font:700 9.5px var(--sans);letter-spacing:.16em;color:var(--c);margin-top:4px}
  .vs .x{font:italic 800 22px var(--serif);color:var(--gold2)}
  .reel{width:min(100%,340px);padding:10px 12px 12px;border-radius:8px;background:var(--paper);color:var(--ink);box-shadow:0 0 0 2px #b99a62,0 10px 30px rgba(0,0,0,.5)}
  .reel small{display:block;font:800 10px var(--sans);letter-spacing:.2em;color:#8a6a45;text-transform:uppercase}
  .reel .w{height:34px;overflow:hidden;margin-top:4px;display:flex;align-items:center;justify-content:center}
  .reel b{font:italic 800 22px/1.1 var(--serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .reel .w.spin b{animation:rl .09s linear infinite;filter:blur(.6px)}
  .reel .w.done b{animation:land .45s cubic-bezier(.2,1.6,.4,1);color:var(--red)}
  @keyframes rl{from{transform:translateY(-40%);opacity:.5}to{transform:translateY(40%);opacity:.5}}
  @keyframes land{from{transform:scale(1.35)}to{transform:none}}
  .olCnt{font:italic 800 84px/1 var(--serif);color:var(--gold2);text-shadow:0 0 26px rgba(140,29,39,.9),0 5px 0 #4a0e14;min-height:84px}
  .olCnt.pop{animation:cnt .9s ease-out both}
  @keyframes cnt{0%{transform:scale(1.8);opacity:0}25%{transform:scale(1);opacity:1}100%{opacity:.85}}
  .olNote{font:600 12px var(--sans);color:#e7cfa8;letter-spacing:.06em;min-height:16px}
  /* thanh đối đầu trên sân khấu */
  #olDuel{position:fixed;z-index:6;left:50%;top:calc(52px + env(safe-area-inset-top));transform:translateX(-50%);width:min(300px,calc(100vw - 24px));display:none;gap:6px;pointer-events:none}
  body.duelOn #olDuel{display:flex}
  .dc{flex:1;min-width:0;padding:4px 8px 5px;border-radius:8px;background:rgba(20,6,9,.62);box-shadow:inset 0 0 0 1.5px rgba(233,191,106,.35);color:#fff3dc}
  .dc.me{box-shadow:inset 0 0 0 1.5px #ffdf9a}.dc.opp{box-shadow:inset 0 0 0 1.5px #e07a6a}
  .dc .nm{font:800 10.5px var(--sans);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#e7cfa8}
  .dc .sc{font:800 15px var(--serif);font-variant-numeric:tabular-nums}
  .dc .br{height:3px;border-radius:2px;background:rgba(255,255,255,.15);margin-top:3px;overflow:hidden}
  .dc .br i{display:block;height:100%;background:#e9bf6a;width:0}
  .dc.opp .br i{background:#e07a6a}
  .dc .st{font:800 8.5px var(--sans);letter-spacing:.08em;color:#ffb08a;margin-top:2px}
  #olRes .vsS{display:flex;align-items:center;justify-content:center;gap:12px;margin:8px 0 6px}
  #olRes .vsS div{min-width:0;max-width:44%}
  #olRes .vsS b{display:block;font:800 26px var(--serif);font-variant-numeric:tabular-nums}
  #olRes .vsS small{display:block;font:700 11px var(--sans);color:#6b4b2c;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #olRes .vsS span{font:800 16px var(--sans);color:#8a5a36}
  #olRes .vsS b{transition:transform .35s cubic-bezier(.2,1.6,.4,1),color .3s}
  #olRes .vsS b.win{transform:scale(1.1);color:var(--red)}
  #olRes .vsS b.roll{color:#8a6a45}
  #olRes h2.rv{animation:land .5s cubic-bezier(.2,1.6,.4,1)}
  #olRes .cg{font:800 12.5px var(--sans);color:var(--red);min-height:16px;margin-top:2px}
  #olRes .wn{font:700 12px var(--sans);color:#8a6a45}
  #olRes .row{display:flex;gap:8px;margin-top:14px}#olRes .row .olBtn{flex:1}
  #olToast{position:fixed;left:50%;bottom:calc(70px + env(safe-area-inset-bottom));transform:translate(-50%,20px);z-index:60;padding:9px 16px;border-radius:99px;background:rgba(20,6,9,.92);border:1px solid #e9bf6a;color:#fff3dc;font:800 13px/1.2 var(--sans);opacity:0;pointer-events:none;transition:.25s}
  #olToast.show{opacity:1;transform:translate(-50%,0)}
  @media (prefers-reduced-motion:reduce){.vp.l,.vp.r,.reel .w.spin b,.olCnt.pop{animation:none}}
  `;
  const stl = document.createElement('style'); stl.textContent = css; document.head.appendChild(stl);

  function mk(id, html) { const d = document.createElement('div'); d.id = id; d.className = 'ncv'; d.innerHTML = html; document.body.appendChild(d); return d; }
  const onl = mk('olMenuV', `<div class="box" role="dialog" aria-labelledby="olTitle">
    <h2 id="olTitle">Solo nhạc</h2>
    <div id="olMenu">
      <p class="sub2">Máy chọn ngẫu nhiên một bài và một nhạc cụ, hai người cùng diễn. Ai nhiều điểm hơn thì thắng. Nốt chạy theo cài đặt tay thuận của riêng bạn.</p>
      <div class="olCol">
        <button class="olBtn pri" id="olQuick" data-no-scene>Chơi ngay</button>
        <button class="olBtn" id="olCreate" data-no-scene>Tạo phòng</button>
        <div class="olRow"><input id="olCodeIn" maxlength="5" placeholder="NHẬP MÃ PHÒNG" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="olBtn pri" id="olJoin" data-no-scene>Vào</button></div>
      </div>
    </div>
    <div class="olBox" id="olQueue"><div class="sub2" style="margin:0">Đang tìm đối thủ</div><div class="olWait"><i></i><i></i><i></i></div>
      <button class="olBtn" id="olQCancel" data-no-scene style="margin-top:12px;padding:9px 18px">Hủy</button></div>
    <div class="olBox" id="olCodeBox"><div class="sub2" style="margin:0 0 2px">Mã phòng của bạn</div><div id="olCode">-----</div>
      <button class="olBtn" id="olCopy" data-no-scene style="margin-top:8px;padding:8px 16px">Sao chép mã</button>
      <div class="olWait">Đang chờ người chơi thứ hai<i></i><i></i><i></i></div></div>
    <div id="olMsg"></div>
    <button class="olBack" id="olBack" data-no-scene>← Quay lại</button>
  </div>`);
  const show = mk('olShow', '');
  const res = mk('olRes', `<div class="box" role="dialog"><h2 id="orTitle"></h2><p class="sub2" id="orSub" style="margin-bottom:4px"></p><div class="vsS" id="orScore"></div><div class="cg" id="orCg"></div><div class="wn" id="orWins"></div>
    <div class="row"><button class="olBtn pri" id="orAgain" data-no-scene>Ván mới</button><button class="olBtn" id="orLeave" data-no-scene>Thoát phòng</button></div></div>`);
  const cfm = mk('olCfm', '');
  const duel = document.createElement('div'); duel.id = 'olDuel';
  duel.innerHTML = '<div class="dc me" id="dcMe"></div><div class="dc opp" id="dcOpp"></div>';
  document.body.appendChild(duel);
  const toastEl = document.createElement('div'); toastEl.id = 'olToast'; document.body.appendChild(toastEl);
  let toastT = 0;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2600); }

  const msg = t => { $('olMsg').textContent = t || ''; };
  function showMenu() {
    $('olMenu').style.display = ''; $('olCodeBox').style.display = 'none'; $('olQueue').style.display = 'none';
    $('olCode').textContent = '-----'; $('olCodeIn').value = ''; msg('');
  }
  function open() { showMenu(); onl.classList.add('on'); }
  $('olBack').onclick = async () => { await cancelAll(); onl.classList.remove('on'); };
  $('olCodeIn').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
  $('olCodeIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') $('olJoin').click(); });
  $('olCopy').onclick = async () => {
    try { await navigator.clipboard.writeText(on.code); $('olCopy').textContent = 'Đã sao chép'; setTimeout(() => $('olCopy').textContent = 'Sao chép mã', 1500); } catch (e) {}
  };

  // ---------- Tạo / vào phòng ----------
  async function makeRoom() {
    let code = null;
    for (let i = 0; i < 6 && !code; i++) { const c = genCode(); if ((await http('GET', ROOMS + c + '/host')) === null) code = c; }
    if (!code) throw new Error('no_code');
    const id = rndId();
    await http('PUT', ROOMS + code, { host: { id, name: myName(), seen: SV }, created: SV, round: 'g0', rounds: { g0: newRound() } });
    Object.assign(on, { code, id, role: 'host' });
    connect();
    return code;
  }
  async function createRoom() {
    msg(''); $('olCreate').disabled = true;
    try {
      const code = await makeRoom();
      $('olMenu').style.display = 'none'; $('olCodeBox').style.display = 'block'; $('olCode').textContent = code;
    } catch (e) { msg('Không tạo được phòng. Kiểm tra mạng rồi thử lại.'); }
    $('olCreate').disabled = false;
  }
  async function joinCode(code) {
    const room = await http('GET', ROOMS + code);
    if (!room || !room.host) return 'Không tìm thấy phòng này.';
    if (room.guest || room.left) return 'Phòng đã đủ hai người.';
    const id = rndId();
    try { await http('PUT', ROOMS + code + '/guest', { id, name: myName(), seen: SV }); }
    catch (e) { return 'Phòng đã đủ hai người.'; }
    Object.assign(on, { code, id, role: 'guest' });
    connect();
    return '';
  }
  async function joinRoom(code) {
    code = String(code || '').toUpperCase();
    if (!CODE_RE.test(code)) return msg('Mã phòng gồm 5 ký tự (chữ và số).');
    msg(''); $('olJoin').disabled = true;
    try { const err = await joinCode(code); if (err) msg(err); }
    catch (e) { msg('Không vào được phòng. Kiểm tra mạng rồi thử lại.'); }
    finally { $('olJoin').disabled = false; }
  }
  $('olCreate').onclick = createRoom;
  $('olJoin').onclick = () => joinRoom($('olCodeIn').value);

  // ---------- Ghép trận nhanh ----------
  const qm = { on: false, id: null, timer: null, hasRoom: false, offset: 0, tick: 0, busy: false };
  const QUEUE_FRESH_MS = 25000;
  async function quickPlay() {
    if (qm.on) return;
    msg('');
    qm.on = true; qm.id = rndId(); qm.hasRoom = false; qm.tick = 0; qm.busy = false;
    $('olMenu').style.display = 'none'; $('olQueue').style.display = 'block';
    try {
      await http('PUT', QUEUE + qm.id, { name: myName(), seen: SV });
      const me = await http('GET', QUEUE + qm.id);
      qm.offset = ((me && me.seen) || Date.now()) - Date.now();
    } catch (e) {
      qm.on = false; showMenu(); msg('Không kết nối được máy chủ ghép trận. Kiểm tra mạng rồi thử lại.'); return;
    }
    qm.timer = setInterval(qmTick, 1500);
    qmTick();
  }
  function qmStop(del) {
    clearInterval(qm.timer);
    const id = qm.id, was = qm.on;
    qm.on = false; qm.timer = null; qm.hasRoom = false;
    $('olQueue').style.display = 'none';
    if (del && was && id) http('DELETE', QUEUE + id).catch(() => {});
  }
  async function qmTick() {
    if (!qm.on || qm.busy || on.started) return;
    qm.busy = true;
    try {
      const q = (await http('GET', QUEUE.slice(0, -1))) || {};
      if (!qm.on) return;
      const now = Date.now() + qm.offset;
      const cands = [];
      for (const k of Object.keys(q)) {
        const v = q[k];
        if (!v || typeof v.seen !== 'number') continue;
        if (now - v.seen > 120000) { http('DELETE', QUEUE + k).catch(() => {}); continue; }
        if (k !== qm.id && v.room && CODE_RE.test(v.room) && now - v.seen < QUEUE_FRESH_MS) cands.push([k, v.room]);
      }
      cands.sort((a, b) => (a[0] < b[0] ? -1 : 1));
      for (const [k, room] of cands) {
        if (qm.hasRoom) {
          if (!(k < qm.id)) continue;                       // chỉ nhường cho bên có id nhỏ hơn
          if (on.tree && on.tree.guest) break;              // phòng của mình đã có người
          await closeRoomSilently();
          http('DELETE', QUEUE + qm.id + '/room').catch(() => {});
          qm.hasRoom = false;
        }
        let err = 'x';
        try { err = await joinCode(room); } catch (e) {}
        if (!err) { qmStop(true); return; }
      }
      if (!qm.on) return;
      if (!qm.hasRoom) {
        await makeRoom();
        qm.hasRoom = true;
        await http('PUT', QUEUE + qm.id + '/room', on.code);
      }
      if (++qm.tick % 5 === 0) http('PUT', QUEUE + qm.id + '/seen', SV).catch(() => {});
    } catch (e) { /* lỗi mạng tạm thời: thử lại ở nhịp sau */ }
    finally { qm.busy = false; }
  }
  $('olQuick').onclick = quickPlay;
  $('olQCancel').onclick = async () => { await cancelAll(); showMenu(); };
  async function cancelAll() {
    if (qm.on) qmStop(true);
    if (on.active) await leave(); else showMenu();
  }

  // ---------- Luồng dữ liệu thời gian thực ----------
  function setIn(obj, parts, val) {
    if (!parts.length) return val;
    obj = (obj && typeof obj === 'object') ? obj : {};
    const k = parts[0];
    if (parts.length === 1) { if (val === null) delete obj[k]; else obj[k] = val; }
    else obj[k] = setIn(obj[k], parts.slice(1), val);
    return obj;
  }
  const split = p => p.split('/').filter(Boolean);
  function connect() {
    Object.assign(on, { active: true, closing: false, started: false, tree: null, round: null, forfeit: false, over: false, playing: false, finished: false, connOk: true });
    startStream();
    clearInterval(on.hb);
    on.hb = setInterval(() => http('PUT', ROOMS + on.code + '/' + on.role + '/seen', SV).catch(() => {}), HEARTBEAT_MS);
    clearInterval(on.watch); on.watch = setInterval(updateOpp, 4000);
  }
  function startStream() {
    if (on.es) on.es.close();
    const es = new EventSource(DB + ROOMS + on.code + '.json');
    on.es = es;
    es.addEventListener('put', e => { const m = JSON.parse(e.data); on.tree = setIn(on.tree, split(m.path), m.data === undefined ? null : m.data); onTree(); });
    es.addEventListener('patch', e => {
      const m = JSON.parse(e.data), base = split(m.path);
      for (const k of Object.keys(m.data || {})) on.tree = setIn(on.tree, base.concat(split(k)), m.data[k]);
      onTree();
    });
    es.onerror = () => { on.connOk = false; if (es.readyState === 2) setTimeout(() => { if (on.active && !on.closing && on.es === es) startStream(); }, 2000); render(); };
    es.onopen = () => { on.connOk = true; render(); };
  }
  const oppRole = () => on.role === 'host' ? 'guest' : 'host';
  const oppNode = () => on.tree ? on.tree[oppRole()] : null;
  function updateOpp() {
    const o = oppNode(), seen = o ? o.seen : null;
    if (seen !== on.oppSeen) { on.oppSeen = seen; on.oppSeenAt = Date.now(); }
    on.oppLost = !!(o && Date.now() - on.oppSeenAt > STALE_MS);
    render();
    // đối thủ im lặng quá lâu (tắt máy, mất mạng): coi như đã thoát
    if (on.started && !on.forfeit && on.connOk && document.visibilityState === 'visible' && o && Date.now() - on.oppSeenAt > FORFEIT_MS) {
      http('PUT', ROOMS + on.code + '/left', oppRole()).catch(() => {});
      opponentLeft();
    }
  }
  const progOf = r => { const t = on.tree; return t && t.prog && t.prog[on.round] && t.prog[on.round][r] || null; };
  const oppProg = () => progOf(oppRole());
  const roundData = () => on.tree && on.tree.rounds && on.tree.rounds[on.round];

  function onTree() {
    const t = on.tree;
    if (t === null && on.active && !on.closing) {   // phòng đã bị xoá
      if (on.started) { opponentLeft(); return; }
      leave().then(() => onl.classList.remove('on'));
      return;
    }
    if (!t || !t.host) return;
    if (t.guest && !on.started) {
      on.started = true;
      if (qm.on) qmStop(true);
      onl.classList.remove('on');
      startRound(t.round || 'g0', true);
    }
    if (!on.started) return;
    if (t.left && t.left !== on.role) { opponentLeft(); return; }
    if (on.forfeit) return;
    RM.onTree();
    if (t.round && t.round !== on.round) startRound(t.round, false);
    checkEnd();
    render();
  }

  // cả hai đã diễn xong: so điểm, ghi kết quả (chỉ ghi được một lần)
  function checkEnd() {
    if (on.over) return;
    const w = on.tree.win && on.tree.win[on.round];
    if (w) { roundOver(w.r); return; }
    const a = progOf('host'), b = progOf('guest');
    if (a && b && a.d && b.d) {
      const r = a.s > b.s ? 'host' : b.s > a.s ? 'guest' : 'draw';
      http('PUT', ROOMS + on.code + '/win/' + on.round, { r }).catch(() => {});
      roundOver(r);
    }
  }

  function names() {
    const t = on.tree || {};
    const me = (t[on.role] && t[on.role].name) || myName();
    const opp = (oppNode() && oppNode().name) || 'Đối thủ';
    return { me, opp };
  }
  function wins() {
    const w = (on.tree && on.tree.win) || {};
    let me = 0, opp = 0;
    for (const k of Object.keys(w)) { if (!w[k] || w[k].r === 'draw') continue; if (w[k].r === on.role) me++; else opp++; }
    return { me, opp };
  }

  function startRound(g, first) {
    const r = on.tree.rounds && on.tree.rounds[g];
    if (!r || typeof r.song !== 'string') return;   // chờ dữ liệu ván về đủ
    const si = NC.songs.findIndex(s => s.id === r.song);
    const inst = NC.voices.some(v => v[0] === r.inst) ? r.inst : 'piano';
    on.round = g; on.over = false; on.playing = false; on.finished = false;
    clearTimers(); clearTimeout(on.sendT);
    res.classList.remove('on'); cfm.classList.remove('on');
    if (NC.playing() || document.body.classList.contains('duelOn')) NC.quit();
    if (si < 0) { toast('Máy bạn chưa có bài này, hãy tải lại trang.'); return; }
    NC.hooks.progress = sendProgress;
    NC.hooks.done = onDone;
    NC.hooks.leave = askLeave;
    NC.prepare(si, inst);                         // tải tiếng đàn trong lúc quay chọn
    if (first) showIntro(() => spin(si, inst));
    else spin(si, inst);
  }
  function showIntro(done) {
    const n = names();
    show.innerHTML = `<div class="vs"><div class="vp l"><b>${esc(n.me)}</b><small>BẠN</small></div><div class="x">vs</div><div class="vp r"><b>${esc(n.opp)}</b><small>ĐỐI THỦ</small></div></div>
      <div class="olNote">Ghép trận thành công</div>`;
    show.classList.add('on');
    later(done, 2000);
  }
  // quay ngẫu nhiên tên bài và nhạc cụ, dừng ở lựa chọn của ván, rồi đếm ngược 5 giây
  function spin(si, inst) {
    const n = names(), songs = NC.songs, voices = NC.voices;
    show.innerHTML = `<div class="vs" style="margin-bottom:4px"><div class="vp l" style="animation:none"><b>${esc(n.me)}</b><small>BẠN</small></div><div class="x">vs</div><div class="vp r" style="animation:none"><b>${esc(n.opp)}</b><small>ĐỐI THỦ</small></div></div>
      <div class="reel"><small>Bài hát</small><div class="w spin" id="rSong"><b></b></div></div>
      <div class="reel"><small>Nhạc cụ</small><div class="w spin" id="rInst"><b></b></div></div>
      <div class="olCnt" id="olCnt"></div><div class="olNote" id="olNote">Đang chọn ngẫu nhiên…</div>`;
    show.classList.add('on');
    const t0 = performance.now();
    function reel(el, list, final, dur) {
      const b = el.querySelector('b'); let k = rnd(list.length);
      (function step() {
        if (!on.active) return;
        const p = (performance.now() - t0) / dur;
        if (p >= 1) { b.textContent = final; el.classList.remove('spin'); el.classList.add('done'); return; }
        k = (k + 1) % list.length; b.textContent = list[k];
        later(step, 60 + 260 * p * p);           // chậm dần rồi dừng
      })();
    }
    reel($('rSong'), songs.map(s => s.name), songs[si].name, SPIN_MS - 700);
    reel($('rInst'), voices.map(v => v[1]), NC.instName(inst), SPIN_MS);
    later(() => countdown(si, inst), SPIN_MS + 300);
  }
  function countdown(si, inst) {
    let n = COUNT_S;
    const el = $('olCnt');
    const step = () => {
      if (!on.active || on.over) return;
      if (n <= 0) {
        show.classList.remove('on'); show.innerHTML = '';
        on.playing = true; NC.play(si, inst); render(); sendProgress();
        return;
      }
      el.textContent = n; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
      $('olNote').textContent = 'Bắt đầu sau ' + n + ' giây';
      n--; later(step, 1000);
    };
    step();
  }

  // gửi tiến độ (gộp các lần gửi sát nhau)
  function sendProgress() {
    if (!on.active || !on.started || on.over || on.finished) return;
    render();
    clearTimeout(on.sendT);
    on.sendT = setTimeout(() => writeProg(0), 400);
  }
  function writeProg(d) {
    const s = NC.snap(); if (!s || !on.active) return Promise.resolve();
    return http('PUT', ROOMS + on.code + '/prog/' + on.round + '/' + on.role, { s: Math.min(9999999, s.s), n: Math.min(9999, s.n), d: d ? 1 : 0 }).catch(() => {});
  }
  function onDone() {
    if (!on.active || on.over) return;
    on.finished = true; on.playing = false; clearTimeout(on.sendT);
    writeProg(1);
    if (on.forfeit) { showResult('forfeit'); return; }
    const op = oppProg();
    if (!(op && op.d)) toast('Bạn đã diễn xong. Đang chờ đối thủ…');
    render();
  }

  function roundOver(r) {
    if (on.over) return;
    on.over = true; on.playing = false;
    render();
    setTimeout(() => showResult(r === 'draw' ? 'draw' : r === on.role ? 'win' : 'lose'), 600);
  }
  function showResult(kind) {
    if (!on.active) return;
    const n = names(), w = wins(), me = NC.snap() || { s: 0 }, op = oppProg();
    const mine = (progOf(on.role) || {}).s;
    const ms = me.done ? me.s : (mine != null ? mine : me.s);
    const title = kind === 'win' || kind === 'forfeit' ? 'Bạn thắng!' : kind === 'draw' ? 'Hòa!' : 'Đối thủ thắng';
    const rd = roundData(); const si = rd ? NC.songs.findIndex(s => s.id === rd.song) : -1;
    $('orSub').textContent = kind === 'forfeit' ? 'Đối thủ đã rời phòng.' : (si >= 0 ? NC.songs[si].name + ' · ' + NC.instName(rd.inst) : '');
    const os = op ? op.s : 0;
    $('orScore').innerHTML = `<div><b id="orMe">${fmt(ms)}</b><small>${esc(n.me)}</small></div><span>:</span><div><b id="orOp" class="roll">${kind === 'forfeit' ? fmt(os) : '0'}</b><small>${esc(n.opp)}</small></div>`;
    $('orWins').textContent = 'Tỉ số các ván: ' + w.me + ' - ' + w.opp;
    $('orCg').textContent = '';
    // điểm của mình hiện trước, điểm đối thủ quay số chạy lên, rồi mới báo thắng thua và phóng to số thắng
    const reveal = () => {
      const h = $('orTitle'); h.textContent = title; h.classList.remove('rv'); void h.offsetWidth; h.classList.add('rv');
      $('orOp').classList.remove('roll');
      if (kind === 'win' || kind === 'forfeit') { $('orMe').classList.add('win'); $('orCg').textContent = 'Chúc mừng bạn đã thắng ván này!'; }
      else if (kind === 'lose') { $('orOp').classList.add('win'); $('orCg').textContent = 'Chúc mừng ' + n.opp + '!'; }
      else $('orCg').textContent = 'Hai bên ngang tài ngang sức!';
    };
    if (kind === 'forfeit' || window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { $('orOp').textContent = fmt(os); reveal(); }
    else {
      $('orTitle').textContent = 'Kết quả';
      const el = $('orOp'), dur = 1800, digits = String(os).length;
      later(() => {
        const t0 = performance.now();
        (function roll() {
          if (!res.classList.contains('on')) return;
          const p = Math.min(1, (performance.now() - t0) / dur);
          if (p >= 1) { el.textContent = fmt(os); later(reveal, 250); return; }
          // phần đã chạy tới tăng dần, các chữ số còn lại quay ngẫu nhiên như máy quay số
          const base = Math.floor(os * (1 - Math.pow(1 - p, 3))), k = Math.max(0, digits - 1 - Math.floor(p * digits));
          el.textContent = fmt(Math.min(os, base + (k ? rnd(Math.pow(10, k)) : 0)));   // tăng dần, các số cuối nhảy như quay số
          requestAnimationFrame(roll);
        })();
      }, 700);
    }
    $('orAgain').style.display = kind === 'forfeit' ? 'none' : '';
    $('orAgain').disabled = false; $('orAgain').textContent = 'Ván mới';
    $('orLeave').textContent = kind === 'forfeit' ? 'Về chương trình' : 'Thoát phòng';
    res.classList.add('on');
  }
  // Ván mới: gửi lời thách đấu, đối thủ đồng ý mới sang ván mới (bài và nhạc cụ quay lại từ đầu)
  const RM = window.Rematch ? Rematch.create({
    game: 'Nhạc công', http, path: () => ROOMS + on.code, tree: () => on.tree, round: () => on.round, role: () => on.role,
    oppName: () => names().opp, toast,
    newRound: () => newRound(),
    onWait: w => { $('orAgain').disabled = w; $('orAgain').textContent = w ? 'Đang chờ...' : 'Ván mới'; }
  }) : { onTree() {}, ask() {}, reset() {} };
  $('orAgain').onclick = () => {
    if (!on.active || on.forfeit) return;
    if (on.tree && on.tree.round && on.tree.round !== on.round) return;
    RM.ask();
  };
  $('orLeave').onclick = () => { if (on.forfeit || !on.started) leave(); else askLeave(); };

  function opponentLeft() {
    if (on.forfeit) return;
    on.forfeit = true; on.over = true;
    clearTimers();
    if (show.classList.contains('on')) { show.classList.remove('on'); show.innerHTML = ''; }
    render();
    if (NC.playing()) toast('Đối thủ đã thoát. Bạn thắng! Diễn nốt bài nếu muốn.');
    else showResult('forfeit');
  }

  // ---------- Thanh đối đầu ----------
  function render() {
    if (!on.active || !on.started) return;
    const n = names(), me = NC.snap(), op = oppProg(), N = me ? me.N : 1;
    const lost = on.oppLost && !on.forfeit;
    $('dcMe').innerHTML = `<div class="nm">${esc(n.me)}</div><div class="sc">${fmt(me ? me.s : 0)}</div><div class="br"><i style="width:${me ? Math.round(me.n / N * 100) : 0}%"></i></div>`;
    $('dcOpp').innerHTML = `<div class="nm">${esc(n.opp)}</div><div class="sc">${fmt(op ? op.s : 0)}</div><div class="br"><i style="width:${op ? Math.min(100, Math.round(op.n / N * 100)) : 0}%"></i></div>` +
      (on.forfeit ? '<div class="st">ĐÃ THOÁT</div>' : lost ? '<div class="st">MẤT KẾT NỐI</div>' : op && op.d ? '<div class="st">ĐÃ DIỄN XONG</div>' : '');
  }

  // ---------- Thoát ----------
  function askLeave() {
    const mid = on.started && !on.over && !on.forfeit;
    cfm.innerHTML = `<div class="box" role="dialog" style="width:min(300px,100%)"><h2 style="font-size:22px">Thoát phòng?</h2>
      <p class="sub2">${mid ? 'Ván đang diễn dở. Nếu thoát, đối thủ sẽ thắng.' : 'Bạn sẽ rời khỏi phòng Online.'}</p>
      <div class="olRow"><button class="olBtn" id="ocNo" data-no-scene style="flex:1">Ở lại</button><button class="olBtn pri" id="ocYes" data-no-scene style="flex:1">Thoát</button></div></div>`;
    cfm.classList.add('on');
    $('ocNo').onclick = () => cfm.classList.remove('on');
    $('ocYes').onclick = () => { cfm.classList.remove('on'); leave(); };
  }

  function resetOnline() {
    RM.reset();
    clearInterval(on.hb); clearInterval(on.watch); clearTimers(); clearTimeout(on.sendT);
    if (on.es) on.es.close();
    const snap = { code: on.code, role: on.role, active: on.active, started: on.started, tree: on.tree };
    Object.assign(on, { active: false, code: null, role: null, es: null, tree: null, started: false, round: null, forfeit: false, over: false, playing: false, finished: false });
    NC.hooks.progress = NC.hooks.done = NC.hooks.leave = null;
    show.classList.remove('on'); show.innerHTML = ''; res.classList.remove('on'); cfm.classList.remove('on');
    return snap;
  }
  async function closeRoomSilently() {
    on.closing = true;
    const { code, active } = resetOnline();
    if (active && code) { try { await http('DELETE', ROOMS + code); } catch (e) {} }
  }
  // Chưa có đối thủ: xoá phòng. Đã vào trận: ghi "left" để người ở lại thắng; người ở lại xoá phòng khi thoát.
  async function leave() {
    on.closing = true;
    const { code, role, active, started, tree } = resetOnline();
    if (qm.on) qmStop(true);
    if (document.body.classList.contains('duelOn') || NC.playing()) NC.quit();
    if (active && code) {
      try {
        const oppLeft = tree && tree.left && tree.left !== role;
        if (started && tree && tree.guest && !oppLeft) await http('PUT', ROOMS + code + '/left', role);
        else await http('DELETE', ROOMS + code);
      } catch (e) {}
    }
    showMenu();
  }

  // Quay lại từ nền / mạng chập chờn: đừng coi đối thủ là "im lặng quá lâu", và nối lại luồng nếu đã đóng.
  function resumeOnline() {
    if (document.visibilityState === 'hidden' || !on.active || on.closing) return;
    on.oppSeenAt = Date.now();
    try { if (on.es && on.es.readyState === 2 && on.code) startStream(); } catch (e) {}
  }
  ['visibilitychange', 'pageshow', 'online', 'focus'].forEach(t => window.addEventListener(t, resumeOnline));

  window.addEventListener('pagehide', e => {
    if (e && e.persisted) return;
    const ka = (method, path, body) => { try { fetch(DB + path + '.json', { method, body: body === undefined ? undefined : JSON.stringify(body), keepalive: true }); } catch (e) {} };
    if (qm.on && qm.id) ka('DELETE', QUEUE + qm.id);
    if (!on.active || !on.code) return;
    const t = on.tree;
    if (on.started && t && t.guest && !(t.left && t.left !== on.role)) ka('PUT', ROOMS + on.code + '/left', on.role);
    else ka('DELETE', ROOMS + on.code);
  });

  window.NCOnline = { open, active: () => on.active, leave, askLeave };
})();
