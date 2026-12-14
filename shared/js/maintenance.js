/* Công tắc bảo trì dùng chung cho mọi game.
 * Mỗi game gọi: <script src="../maintenance.js" data-game="<id>"></script> ở đầu <head>.
 * Trang chủ gọi không có data-game và dùng window.gameMaintenance để làm mờ thẻ game.
 * Trạng thái lấy từ maintenance.json (cùng thư mục với file này). Lỗi mạng/file hỏng => chơi bình thường.
 * Theo dõi liên tục: trong lúc trang đang mở, maintenance.json được đọc lại mỗi 3 giây (1,5 giây khi chạy trên máy mình:
 * localhost / mạng nội bộ) và ngay khi quay lại tab, nên bật "on": true là game đang chơi dừng ngay; tắt bảo trì thì game tự tải lại.
 * Bảo trì định kỳ: mỗi ngày 00:00 - 00:10 (giờ Việt Nam) toàn bộ game tự bảo trì, không cần sửa maintenance.json; giờ lấy từ
 * máy chủ (header Date) nên máy chơi chỉnh sai đồng hồ cũng không né được. Có thể đổi/tắt bằng khoá "schedule" trong maintenance.json
 * (ví dụ {"on":false} hoặc {"from":"02:00","to":"03:30","message":"..."}).
 * Mỗi lần đọc (kể cả đọc lại) đều thêm ?t= để ép ra một URL mới và dùng cache:'no-store', vì Safari/iOS có lỗi
 * hay trả thẳng bản đã lưu trong bộ nhớ đệm cho cùng một URL bất kể tuỳ chọn cache — nếu không ép, bật "on": true
 * giữa chừng có thể không bao giờ tới được các máy iPhone/iPad đang mở sẵn trang. File rất nhỏ nên không đáng kể.
 * Bảng bảo trì của admin (trang chủ → nút cờ lê → tab Bảo trì) ghi vào Firebase /maint/s/{id} = { on, from?, to?, t }.
 * Game nào đã có dòng ở đó thì dòng đó quyết định (bật / tắt / hẹn giờ từ from đến to, giờ máy chủ); game chưa từng
 * chỉnh trên bảng thì vẫn theo maintenance.json như cũ. Khoá "all" và bảo trì định kỳ 00:00 - 00:10 vẫn áp cho mọi game.
 * Đọc Firebase lỗi (mất mạng, chưa dán luật mới) => giữ trạng thái đang có, lần đầu thì chỉ theo maintenance.json. */
(function () {
  'use strict';
  var DEFAULT_MSG = 'Trò chơi đang được bảo trì. Vui lòng trở lại sau.';
  var me = document.currentScript;
  var src = (me && me.src) || location.href;
  var gameId = me ? me.getAttribute('data-game') : null;
  var cfg = null;
  var host = location.hostname;
  var isLocal = host === 'localhost' || host === '::1' || host === '[::1]' || /^127\./.test(host) || /^10\./.test(host) ||
    /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host) || /\.local$/.test(host) || location.protocol === 'file:';
  var POLL_MS = isLocal ? 1500 : 3000;
  var VN_OFFSET_MS = 7 * 3600 * 1000;                 // giờ Việt Nam (UTC+7)
  var SCHED_FROM = '00:00', SCHED_TO = '00:10';       // khung bảo trì định kỳ mỗi ngày
  var SCHED_MSG = 'Hệ thống bảo trì định kỳ mỗi ngày từ 00:00 đến 00:10. Vui lòng quay lại sau 00:10.';
  var serverSkew = 0;                                 // giờ máy chủ - giờ máy chơi (ms), lấy từ header Date
  var FETCH_TIMEOUT_MS = 8000;
  var jsonUrl = new URL('../../maintenance.json', src).href;
  var FB_URL = (window.SCORE_FIREBASE_URL || 'https://giabao-f4854-default-rtdb.firebaseio.com').replace(/\/+$/, '');
  var panel = {};                                     // trạng thái đặt từ bảng bảo trì của admin (Firebase /maint/s)
  // Giữ bản gốc của hàm hẹn giờ: khi bảo trì, game bị chặn setTimeout/rAF nhưng việc kiểm tra lại vẫn phải chạy.
  var nSetTimeout = window.setTimeout.bind(window);
  var nClearTimeout = window.clearTimeout.bind(window);
  var nRAF = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : null;
  var nCAF = window.cancelAnimationFrame ? window.cancelAnimationFrame.bind(window) : null;

  function toMin(hhmm, dflt) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    return m ? (+m[1]) * 60 + (+m[2]) : dflt;
  }
  // Đang trong khung bảo trì định kỳ? (cfg.schedule: {on:false} để tắt, from/to dạng "HH:MM" để đổi, from > to là qua nửa đêm)
  function scheduled() {
    var sc = cfg && cfg.schedule;
    if (sc && sc.on === false) return false;
    var from = toMin(sc && sc.from, toMin(SCHED_FROM, 0)), to = toMin(sc && sc.to, toMin(SCHED_TO, 10));
    var d = new Date(Date.now() + serverSkew + VN_OFFSET_MS);
    var m = d.getUTCHours() * 60 + d.getUTCMinutes();
    return from <= to ? (m >= from && m < to) : (m >= from || m < to);
  }
  function entry(id) {
    return cfg && cfg.games && id && cfg.games[id] ? cfg.games[id] : null;
  }
  function serverNow() { return Date.now() + serverSkew; }
  function panelEntry(id) {
    var p = id && Object.prototype.hasOwnProperty.call(panel, id) ? panel[id] : null;
    return p && typeof p === 'object' ? p : null;
  }
  // Dòng của bảng bảo trì đang có hiệu lực? on:true không giờ = bảo trì luôn; có from/to = chỉ trong khoảng đó.
  function panelActive(p) {
    if (!p || p.on !== true) return false;
    var t = serverNow();
    if (typeof p.from === 'number' && t < p.from) return false;
    if (typeof p.to === 'number' && t >= p.to) return false;
    return true;
  }
  function allOn() { return !!(cfg && cfg.all && cfg.all.on === true); }
  function isOff(id) {
    if (scheduled() || allOn()) return true;
    var p = panelEntry(id);
    if (p) return panelActive(p);
    var e = entry(id);
    return !!(e && e.on === true);
  }
  // Giờ Việt Nam dạng "22:30", thêm "ngày 15/12" nếu không phải hôm nay
  function vnTime(ms) {
    var d = new Date(ms + VN_OFFSET_MS), n = new Date(serverNow() + VN_OFFSET_MS);
    var hm = ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2);
    var same = d.getUTCFullYear() === n.getUTCFullYear() && d.getUTCMonth() === n.getUTCMonth() && d.getUTCDate() === n.getUTCDate();
    return same ? hm : hm + ' ngày ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1);
  }
  function message(id) {
    var p = panelEntry(id), e = entry(id);
    if (panelActive(p)) {
      if (typeof p.to === 'number') return 'Trò chơi đang được bảo trì đến ' + vnTime(p.to) + '. Vui lòng trở lại sau.';
      return String((e && e.message) || DEFAULT_MSG);
    }
    if (!p && e && e.on === true && e.message) return String(e.message);
    if (allOn() && cfg.all.message) return String(cfg.all.message);
    if (scheduled()) return String((cfg && cfg.schedule && cfg.schedule.message) || SCHED_MSG);
    return DEFAULT_MSG;
  }
  // Trạng thái chi tiết cho bảng bảo trì: vì sao game đang dừng (hoặc sắp dừng)
  function state(id) {
    var p = panelEntry(id), e = entry(id);
    var by = scheduled() ? 'daily' : allOn() ? 'all' : p ? (panelActive(p) ? 'panel' : null) : (e && e.on === true ? 'json' : null);
    return { off: !!by, by: by, panel: p, json: !!(e && e.on === true) };
  }

  // Đọc maintenance.json. Luôn thêm ?t= (kể cả các lần đọc lại) và cache:'no-store': Safari/iOS có lỗi lâu năm
  // (WebKit) là phớt lờ tuỳ chọn cache của fetch() và trả thẳng bản đã lưu cho cùng một URL, nên nếu lần đọc lại
  // không đổi URL thì trên iPhone/iPad có thể không bao giờ biết maintenance.json vừa được bật — game vẫn chơi
  // được dù đã bật bảo trì. Thêm ?t= ép mỗi lần đọc lại thành một URL khác nên luôn phải hỏi lại máy chủ.
  // Có giới hạn thời gian để một yêu cầu bị treo không làm dừng việc theo dõi. Lỗi thì giữ nguyên trạng thái đang có.
  function getJson(url, withDate) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? nSetTimeout(function () { ctl.abort(); }, FETCH_TIMEOUT_MS) : 0;
    var opts = { cache: 'no-store' };
    if (ctl) opts.signal = ctl.signal;
    return fetch(url + '?t=' + Date.now(), opts)
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        if (withDate) {
          var dt = Date.parse(r.headers.get('Date') || '');   // giờ máy chủ, không tin đồng hồ máy chơi
          if (dt) serverSkew = dt - Date.now();
        }
        return r.json();
      })
      .then(function (j) { nClearTimeout(timer); return j; }, function (e) { nClearTimeout(timer); throw e; });
  }
  // Đọc cùng lúc maintenance.json và bảng bảo trì trên Firebase. Chỉ lỗi maintenance.json mới làm load() báo lỗi
  // (giữ cách cũ); lỗi Firebase thì giữ nguyên trạng thái bảng đang có.
  // Trong game chỉ đọc dòng của chính game đó (vài chục byte), trang chủ đọc cả bảng.
  function loadPanel() {
    var url = FB_URL + '/maint/s' + (gameId ? '/' + encodeURIComponent(gameId) : '') + '.json';
    return getJson(url, false).then(function (j) {
      var o = j && typeof j === 'object' ? j : null, p = {};
      if (gameId) { if (o) p[gameId] = o; } else if (o) p = o;
      panel = p;
    }, function () {});
  }
  function load() {
    var p = loadPanel();
    var j = getJson(jsonUrl, true).then(function (x) { if (x && typeof x === 'object') cfg = x; });
    return Promise.all([j.catch(function () {}), p]).then(function () { return j; });
  }
  var ready = load().catch(function () { cfg = null; });   // lần đầu lỗi => chơi bình thường

  // Danh sách game đang bảo trì (để biết trạng thái có đổi hay không)
  // (gồm cả các game hẹn giờ vừa tới giờ bắt đầu / kết thúc, vì mỗi lần kiểm tra lại đều tính theo giờ hiện tại)
  function offSig() {
    if (scheduled() || allOn()) return '*';
    var ids = Object.keys(panel).concat(Object.keys((cfg && cfg.games) || {}));
    return ids.filter(function (k, i) { return ids.indexOf(k) === i && isOff(k); }).sort().join(',');
  }

  // ---- Kiểm tra lại định kỳ ----
  var listeners = [], lastSig = null, pollTimer = 0, checking = false, lastCheck = 0;
  function notify() { listeners.forEach(function (fn) { try { fn(); } catch (e) {} }); }
  function schedule() {
    nClearTimeout(pollTimer);
    if (document.visibilityState === 'hidden') return;   // tab ẩn: chờ hiện lại rồi kiểm tra ngay
    pollTimer = nSetTimeout(check, POLL_MS);
  }
  function check() {
    if (checking) return;
    checking = true; lastCheck = Date.now();
    load().then(function () {
      var s = offSig();
      if (s !== lastSig) { lastSig = s; notify(); }
    }, function () {}).then(function () { checking = false; schedule(); });
  }
  function wake() {
    if (document.visibilityState === 'hidden') return;
    if (Date.now() - lastCheck > 800) { nClearTimeout(pollTimer); check(); }
  }
  // Đăng ký trước bộ chặn thao tác bên dưới (cùng pha capture trên window) để vẫn nhận được khi game đã bị khoá.
  ['visibilitychange', 'focus', 'pageshow', 'online'].forEach(function (t) { window.addEventListener(t, wake, true); });
  ready.then(function () { lastSig = offSig(); lastCheck = Date.now(); schedule(); });

  window.gameMaintenance = {
    ready: ready,
    isOff: isOff,
    message: message,
    pollMs: POLL_MS,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },   // gọi lại khi danh sách bảo trì đổi
    check: check,
    // cho bảng bảo trì của admin (shared/js/activity.js)
    state: state,
    serverNow: serverNow,
    jsonGames: function () { return (cfg && cfg.games) || {}; },
    setPanel: function (p) {   // vừa ghi xong lên Firebase: cập nhật ngay, không chờ lần đọc lại
      panel = p && typeof p === 'object' ? p : {};
      var s = offSig();
      if (s !== lastSig) { lastSig = s; notify(); }
    }
  };

  // ---- Cấm tài khoản ----
  // Quản trị viên đặt lệnh cấm ở Firebase: /bans/{uid}/b = { on, n, t }. Người bị cấm không vào được mọi trò chơi (và
  // scores.js không cho đổi tên). Kết quả được nhớ trong localStorage (lb_banned) để chặn ngay cả khi mất mạng; chỉ khi
  // máy chủ trả lời "không bị cấm" thì mới gỡ. Lỗi mạng => giữ nguyên trạng thái đang có.
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  var banShown = false, banHost = null;
  var BAN_CSS = [
    ':host{all:initial}*{box-sizing:border-box;margin:0;padding:0}',
    '.wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:#ffe9ec;',
    'background:radial-gradient(900px 600px at 20% 10%,#7f1d1d66,transparent 60%),radial-gradient(800px 600px at 90% 95%,#4c1d9544,transparent 60%),linear-gradient(160deg,#12060a,#0b0a1c 60%,#050510)}',
    '.card{width:min(440px,100%);padding:34px 26px 26px;text-align:center;border-radius:26px;background:linear-gradient(160deg,#ffffff1a,#ffffff06);border:1px solid #ff6b7d44;box-shadow:0 30px 80px #000a}',
    '.ico{font-size:54px;line-height:1;margin-bottom:10px}',
    'h1{font-size:clamp(24px,7vw,31px);font-weight:800;line-height:1.2;margin-bottom:10px;color:#ff8a98}',
    'p{font-size:16px;line-height:1.6;color:#e6cdd3;max-width:34ch;margin:0 auto}',
    '.btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:22px}',
    '.btn{display:inline-flex;align-items:center;justify-content:center;min-width:130px;padding:12px 20px;border-radius:13px;font:inherit;font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;color:#ffe9ec;background:#ffffff12;border:1px solid #ffffff2a}',
    '.btn:focus-visible{outline:2px solid #ff8a98;outline-offset:3px}'
  ].join('');
  function showBan() {
    if (banShown) return;
    if (!document.body) { document.addEventListener('DOMContentLoaded', showBan, { once: true }); return; }
    banShown = true;
    var host = document.createElement('div');
    host.setAttribute('role', 'alertdialog'); host.setAttribute('aria-live', 'assertive');
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:block;';
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var st = document.createElement('style'); st.textContent = BAN_CSS;
    var wrap = document.createElement('div'); wrap.className = 'wrap';
    wrap.innerHTML = '<div class="card"><div class="ico">🚫</div><h1>Tài khoản đã bị cấm</h1>' +
      '<p>Bạn không thể truy cập các trò chơi và không thể đổi tên. Nếu cho rằng đây là nhầm lẫn, hãy liên hệ giabao1710.</p><div class="btns"></div></div>';
    var btns = wrap.querySelector('.btns');
    if (gameId) {
      var home = document.createElement('a'); home.className = 'btn'; home.href = new URL('../../', src).href; home.textContent = '🏠 Về trang chủ'; btns.appendChild(home);
    }
    var re = document.createElement('button'); re.type = 'button'; re.className = 'btn'; re.textContent = '↻ Kiểm tra lại';
    re.addEventListener('click', function () { location.reload(); }); btns.appendChild(re);
    root.appendChild(st); root.appendChild(wrap);
    document.documentElement.appendChild(host);
    banHost = host;
    document.documentElement.style.overflow = 'hidden'; document.body.style.overflow = 'hidden';
    try { document.body.inert = true; } catch (e) {}   // chặn cả thao tác bàn phím vào trang bên dưới
    if (gameId && window.gameMaintenance && gameMaintenance.freeze) gameMaintenance.freeze(host);   // dừng hẳn game đang chạy
  }
  function onBanState(on) {
    if (on) { lsSet('lb_banned', '1'); showBan(); }
    else if (lsGet('lb_banned') === '1') { lsSet('lb_banned', null); if (banShown) location.reload(); }
  }
  var banTimer = 0;
  function pollBan() {
    var id = lsGet('lb_uid');
    if (/^[a-f0-9]{24,40}$/.test(id || '')) {
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var t = ctl ? nSetTimeout(function () { ctl.abort(); }, FETCH_TIMEOUT_MS) : 0;
      fetch(FB_URL + '/bans/' + id + '/b.json?t=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (b) { onBanState(!!(b && b.on === true)); }, function () {})
        .then(function () { nClearTimeout(t); });
    }
    if (!banShown) { nClearTimeout(banTimer); banTimer = nSetTimeout(pollBan, 30000); }
  }
  if (lsGet('lb_banned') === '1') Promise.resolve().then(showBan);   // đã biết là bị cấm: chặn ngay
  pollBan();
  window.gameMaintenance.isBanned = function () { return lsGet('lb_banned') === '1'; };

  if (!gameId) return; // trang chủ: chỉ cung cấp dữ liệu

  // ---- Chế độ trong game ----
  var blocked = false;
  var overlay = null;
  var ovParts = null;

  // Ghi nhận Web Worker (ví dụ Stockfish của Cờ Vua) để dừng hẳn khi bảo trì.
  var workers = [];
  if (typeof window.Worker === 'function' && !window.Worker.__mtWrapped) {
    var NativeWorker = window.Worker;
    var WW = class extends NativeWorker {
      constructor() { super(...arguments); workers.push(this); }
    };
    WW.__mtWrapped = true;
    window.Worker = WW;
  }

  // Ghi nhận AudioContext để tắt tiếng khi bảo trì.
  var audioCtxs = [];
  ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
    var AC = window[k];
    if (typeof AC !== 'function' || AC.__mtWrapped) return;
    var W = class extends AC {
      constructor() { super(...arguments); audioCtxs.push(this); }
    };
    W.__mtWrapped = true;
    window[k] = W;
  });

  // Chặn mọi thao tác của người chơi khi đang bảo trì (đăng ký trước code game).
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'mousedown', 'mouseup', 'mousemove',
   'click', 'dblclick', 'contextmenu', 'touchstart', 'touchmove', 'touchend', 'touchcancel',
   'keydown', 'keyup', 'keypress', 'wheel', 'visibilitychange'].forEach(function (t) {
    window.addEventListener(t, function (e) {
      if (!blocked) return;
      // Trong lớp phủ: để các nút hoạt động (chuột/chạm/click, và Tab/Enter/Space cho bàn phím).
      var inOverlay = overlay && e.target instanceof Node && overlay.contains(e.target);
      var navKey = t.indexOf('key') === 0 && (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ');
      if (inOverlay && (t.indexOf('key') !== 0 || navKey)) return;
      e.stopImmediatePropagation();
      if (e.cancelable && t !== 'visibilitychange') e.preventDefault();
    }, { capture: true, passive: false });
  });

  function freeze() {
    blocked = true;
    // Dừng vòng lặp và mọi timer của game (kể cả khung hình đã hẹn sẵn).
    window.requestAnimationFrame = function () { return 0; };
    if (nRAF && nCAF) {
      var lastFrame = nRAF(function () {});
      for (var f = 0; f <= lastFrame; f++) nCAF(f);
    }
    var last = nSetTimeout(function () {}, 0);
    for (var i = 0; i <= last; i++) { clearTimeout(i); clearInterval(i); }
    window.setTimeout = window.setInterval = function () { return 0; };
    // Dừng Worker, rung, đọc chữ; thoát toàn màn hình để lớp phủ hiện ra.
    workers.forEach(function (w) { try { w.terminate(); } catch (e) {} });
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    try {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
      else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch (e) {}
    // Tắt âm thanh.
    audioCtxs.forEach(function (c) { try { if (c.state !== 'closed') c.suspend().catch(function () {}); } catch (e) {} });
    document.querySelectorAll('audio,video').forEach(function (m) { try { m.pause(); } catch (e) {} });
    HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  }

  // cho phần cấm tài khoản (ở trên) dừng game rồi đặt lớp phủ của nó làm vùng được phép thao tác
  window.gameMaintenance.freeze = function (ov) { if (ov) overlay = ov; freeze(); };

  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box;margin:0;padding:0}',
    '.wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;overflow:hidden;',
    'font-family:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:#e8eefc;',
    'background:radial-gradient(1200px 700px at 15% 10%,#243b8a55,transparent 60%),radial-gradient(900px 600px at 90% 95%,#7c3aed44,transparent 60%),linear-gradient(160deg,#070b1a,#0d1530 55%,#0a0f24);touch-action:none}',
    '.grid{position:absolute;inset:-60px;background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:44px 44px;',
    '-webkit-mask-image:radial-gradient(circle at 50% 45%,#000 10%,transparent 70%);mask-image:radial-gradient(circle at 50% 45%,#000 10%,transparent 70%);animation:pan 14s linear infinite}',
    '.orb{position:absolute;border-radius:50%;filter:blur(60px);opacity:.55;animation:float 9s ease-in-out infinite}',
    '.o1{width:280px;height:280px;background:#2563eb;left:-70px;top:12%}',
    '.o2{width:240px;height:240px;background:#a855f7;right:-60px;bottom:10%;animation-delay:-4s}',
    '.o3{width:160px;height:160px;background:#06b6d4;left:55%;top:-50px;animation-delay:-2s;opacity:.35}',
    '.card{position:relative;width:min(440px,100%);padding:36px 28px 28px;text-align:center;border-radius:28px;',
    'background:linear-gradient(160deg,#ffffff1c,#ffffff08);border:1px solid #ffffff26;',
    'box-shadow:0 30px 80px #00000066,inset 0 1px 0 #ffffff30;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);animation:rise .7s cubic-bezier(.2,.8,.2,1) both}',
    '.gears{position:relative;width:132px;height:112px;margin:0 auto 18px}',
    '.gear{position:absolute;fill:none;stroke-linejoin:round}',
    '.g1{left:0;top:10px;width:84px;height:84px;color:#7dd3fc;animation:spin 8s linear infinite}',
    '.g2{right:0;top:0;width:56px;height:56px;color:#c4b5fd;animation:spin 5.3s linear infinite reverse}',
    '.g3{right:14px;bottom:0;width:38px;height:38px;color:#67e8f9;animation:spin 3.6s linear infinite}',
    '.gear path{fill:currentColor;fill-opacity:.16;stroke:currentColor;stroke-width:2.2}',
    '.gear circle{fill:none;stroke:currentColor;stroke-width:2.2}',
    '.glow{filter:drop-shadow(0 0 10px currentColor)}',
    '.badge{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:#fbbf2418;border:1px solid #fbbf2455;color:#fcd34d;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}',
    '.dot{width:8px;height:8px;border-radius:50%;background:#fbbf24;box-shadow:0 0 0 0 #fbbf24aa;animation:ping 1.8s ease-out infinite}',
    'h1{margin:16px 0 10px;font-size:clamp(26px,7vw,34px);line-height:1.15;font-weight:800;letter-spacing:.01em;background:linear-gradient(90deg,#fff,#a5c8ff 60%,#d8b4fe);-webkit-background-clip:text;background-clip:text;color:transparent}',
    'p{font-size:16.5px;line-height:1.6;color:#c9d4f0;margin:0 auto;max-width:34ch;text-wrap:balance}',
    '.bar{position:relative;height:6px;border-radius:99px;background:#ffffff14;overflow:hidden;margin:24px auto 0;width:78%}',
    '.bar:after{content:"";position:absolute;top:0;bottom:0;width:38%;border-radius:inherit;background:linear-gradient(90deg,transparent,#60a5fa,#c084fc,transparent);animation:slide 1.9s ease-in-out infinite}',
    '.btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:26px}',
    '.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:140px;padding:12px 22px;border-radius:14px;font:inherit;font-size:15px;font-weight:700;cursor:pointer;text-decoration:none;border:1px solid transparent;transition:transform .18s,box-shadow .18s,background .18s}',
    '.btn:focus-visible{outline:2px solid #93c5fd;outline-offset:3px}',
    '.pri{color:#06122e;background:linear-gradient(135deg,#7dd3fc,#a5b4fc);box-shadow:0 8px 24px #38bdf855}',
    '.pri:hover{transform:translateY(-2px);box-shadow:0 12px 30px #38bdf877}',
    '.sec{color:#e8eefc;background:#ffffff10;border-color:#ffffff2a}',
    '.sec:hover{background:#ffffff1c;transform:translateY(-2px)}',
    '.btn:active{transform:scale(.97)}',
    '.foot{margin-top:20px;font-size:12.5px;color:#8fa0c8}',
    '@keyframes spin{to{transform:rotate(360deg)}}',
    '@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-28px)}}',
    '@keyframes pan{to{transform:translate(44px,44px)}}',
    '@keyframes rise{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}',
    '@keyframes slide{0%{left:-40%}100%{left:102%}}',
    '@keyframes ping{70%{box-shadow:0 0 0 9px #fbbf2400}100%{box-shadow:0 0 0 0 #fbbf2400}}',
    '@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}',
    '@media (max-height:520px){.gears{display:none}.card{padding:22px}}'
  ].join('');

  // Bánh răng 8 răng: thân tròn + răng, vẽ bằng path để không cần ảnh ngoài.
  function gearSvg(cls) {
    var teeth = '', n = 8, i;
    for (i = 0; i < n; i++) {
      teeth += '<rect x="-4.5" y="-45" width="9" height="15" rx="2" transform="rotate(' + (i * 360 / n) + ')"/>';
    }
    return '<svg class="gear ' + cls + '" viewBox="-50 -50 100 100" aria-hidden="true">' +
      '<g fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">' + teeth +
      '<circle r="36"/></g><circle r="14" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  }

  function show() {
    // Host nằm ngoài CSS của game; toàn bộ style nằm trong shadow root nên không bị game ghi đè.
    overlay = document.createElement('div');
    overlay.setAttribute('role', 'alertdialog');
    overlay.setAttribute('aria-live', 'assertive');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:block;';
    var root = overlay.attachShadow ? overlay.attachShadow({ mode: 'open' }) : overlay;

    var style = document.createElement('style');
    style.textContent = CSS;

    var wrap = document.createElement('div');
    wrap.className = 'wrap';
    wrap.innerHTML =
      '<div class="grid"></div><div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div>' +
      '<div class="card">' +
        '<div class="gears glow">' + gearSvg('g1') + gearSvg('g2') + gearSvg('g3') + '</div>' +
        '<span class="badge"><i class="dot"></i>Đang bảo trì</span>' +
        '<h1>Sắp quay lại thôi!</h1>' +
        '<p class="msg"></p>' +
        '<div class="bar" role="presentation"></div>' +
        '<div class="btns"></div>' +
        '<div class="foot">Cảm ơn bạn đã kiên nhẫn 💙</div>' +
      '</div>';
    wrap.querySelector('.msg').textContent = message(gameId);

    var home = document.createElement('a');
    home.className = 'btn pri';
    home.href = new URL('../../', src).href;
    home.textContent = '🏠 Về trang chủ';
    var retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn sec';
    retry.textContent = '↻ Thử lại';
    retry.addEventListener('click', function () { location.reload(); });
    ovParts = { badge: wrap.querySelector('.badge'), h1: wrap.querySelector('h1'), msg: wrap.querySelector('.msg') };
    var btns = wrap.querySelector('.btns');
    btns.appendChild(home);
    btns.appendChild(retry);

    root.appendChild(style);
    root.appendChild(wrap);
    document.body.appendChild(overlay);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    try { home.focus({ preventScroll: true }); } catch (e) {}
  }

  // Bật bảo trì (lúc mở trang hoặc giữa chừng): dừng game ngay và hiện lớp phủ.
  // Tắt bảo trì khi game đang bị khoá: báo xong rồi tự tải lại, vì game đã bị dừng hẳn.
  var resuming = false;
  function apply() {
    if (isOff(gameId)) {
      if (blocked) return;
      freeze();
      if (document.body) show();
      else document.addEventListener('DOMContentLoaded', show, { once: true });
      schedule();   // freeze() xoá mọi timer, kể cả lần kiểm tra kế tiếp
    } else if (blocked && !resuming) {
      resuming = true;
      if (ovParts) {
        ovParts.badge.textContent = 'Đã xong';
        ovParts.h1.textContent = 'Bảo trì xong!';
        ovParts.msg.textContent = 'Đang tải lại trò chơi…';
      }
      nSetTimeout(function () { location.reload(); }, 1200);
    }
  }
  ready.then(apply);
  listeners.push(apply);

  // ---- Cổng đặt tên: vào game mà chưa có tên thì hiện hộp đặt tên (quy tắc đặt tên có sẵn trong scores.js), không cho bỏ qua ----
  if (gameId) (function () {
    function hasName() { try { return !!(localStorage.getItem('player_name') || '').trim(); } catch (e) { return true; } }
    if (hasName()) return;
    function ask() {
      if (hasName() || !window.Scores || !Scores.askName) return;
      if (Scores.isBanned && Scores.isBanned()) return;
      Scores.askName({ required: true });
    }
    function go() {
      if (window.Scores) return ask();
      var s = document.createElement('script');
      s.src = new URL('scores.js', src).href + (src.indexOf('?') > 0 ? src.slice(src.indexOf('?')) : '');
      s.onload = ask;
      (document.head || document.documentElement).appendChild(s);   // game chưa nạp scores.js thì nạp thêm
    }
    // game đang bảo trì thì chưa cần hỏi tên (chưa chơi được)
    function start() { ready.then(function () { if (!blocked) nSetTimeout(go, 300); }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  })();
  // ---- Tự cập nhật bản mới ----
  // GitHub Pages cho trình duyệt giữ trang và file cũ tới 10 phút (cache-control: max-age=600), điện thoại còn giữ lâu hơn,
  // nên bản mới merge xong vẫn không tới người chơi. Cách xử lý: mỗi lần mở trang, hỏi máy chủ (không dùng cache) xem trang
  // có mới hơn bản đang giữ không. Nếu mới hơn: tải lại bắt buộc trang và các file js/css cùng nguồn rồi mở lại ngay
  // (lúc vừa mở nên không mất ván nào). Khi đang chơi mà quay lại tab thấy bản mới thì chỉ hiện nút "Tải lại", không tự tải
  // để khỏi mất ván. Mỗi trang chỉ tự tải lại tối đa 1 lần / 90 giây để không bị lặp.
  (function () {
    if (location.protocol === 'file:') return;
    var base = location.href.split('#')[0].split('?')[0];
    var loadedAt = Date.parse(document.lastModified) || 0;
    var t0 = Date.now(), toast = null, checking = false;
    function serverTime() {
      return fetch(base + '?_u=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        return Date.parse(r.headers.get('last-modified') || '') || 0;
      }).catch(function () { return 0; });
    }
    function sameOriginAssets() {
      var out = [base];
      var nodes = document.querySelectorAll('script[src],link[rel="stylesheet"][href],link[rel="manifest"][href]');
      for (var i = 0; i < nodes.length; i++) {
        var u = nodes[i].src || nodes[i].href;
        try { if (new URL(u, location.href).origin === location.origin) out.push(u); } catch (e) {}
      }
      return out;
    }
    function hardReload() {
      var key = 'au_' + base, last = 0;
      try { last = +sessionStorage.getItem(key) || 0; sessionStorage.setItem(key, String(Date.now())); } catch (e) {}
      if (Date.now() - last < 90000) return;
      var jobs = sameOriginAssets().map(function (u) { return fetch(u, { cache: 'reload' }).catch(function () {}); });
      var timeout = new Promise(function (res) { nSetTimeout(res, 4000); });
      Promise.race([Promise.all(jobs), timeout]).then(function () { location.reload(); });
    }
    function showToast() {
      if (toast || !document.body) return;
      toast = document.createElement('div');
      toast.setAttribute('role', 'status');
      toast.style.cssText = 'position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:10px;max-width:92vw;padding:9px 12px 9px 14px;border-radius:12px;background:#1d2a4a;color:#fff;font:600 13px/1.3 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3)';
      var s = document.createElement('span'); s.textContent = 'Có bản cập nhật mới';
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Tải lại';
      b.style.cssText = 'border:0;border-radius:8px;padding:6px 12px;background:#ffd23f;color:#1d2a4a;font:800 13px/1 system-ui,sans-serif;cursor:pointer';
      b.onclick = function () { try { sessionStorage.removeItem('au_' + base); } catch (e) {} hardReload(); };
      toast.appendChild(s); toast.appendChild(b); document.body.appendChild(toast);
    }
    function check(auto) {
      if (checking || !loadedAt) return;
      checking = true;
      serverTime().then(function (srv) {
        checking = false;
        if (!srv || srv <= loadedAt + 1000) return;
        if (auto && Date.now() - t0 < 6000) hardReload(); else showToast();
      });
    }
    function start() { nSetTimeout(function () { check(true); }, 400); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(false); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) check(false); });   // quay lại bằng nút Back (trang lấy từ bộ nhớ)
  })();
})();
