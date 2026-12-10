/* Nút "Tải xuống chơi offline" trên trang chủ.
   Tải toàn bộ game về bộ nhớ trình duyệt (Cache API) và đăng ký sw.js để mở lại được khi mất mạng.
   Danh sách tệp nằm ở offline-manifest.json (tạo bằng: node tool/tao-offline.js). */
(function () {
  'use strict';
  var CACHE = 'gb-offline-v1', FLAG = 'gb_offline';
  var supported = 'serviceWorker' in navigator && 'caches' in window && window.isSecureContext;
  var base = new URL('./', document.baseURI).href;
  var btn, overlay, card, ctl = null, busy = false, manifest = null;

  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    return null;
  }
  function mb(n) { return (n / 1048576).toFixed(n >= 10485760 ? 0 : 1).replace('.', ',') + ' MB'; }
  function when(t) { var d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }

  function loadManifest() {
    if (manifest) return Promise.resolve(manifest);
    return fetch('offline-manifest.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('manifest');
      return r.json();
    }).then(function (m) { manifest = m; return m; });
  }

  // ---- tải ----
  function putUrl(cache, url, key, signal) {
    return fetch(url, { cache: 'no-cache', signal: signal }).then(function (r) {
      if (r.status !== 200) throw new Error(r.status);
      return cache.put(key, r.clone()).then(function () { return r; });
    });
  }
  function putExt(cache, url, signal, depth) {
    return fetch(url, { mode: 'cors', credentials: 'omit', signal: signal }).then(function (r) {
      if (r.status !== 200) throw new Error(r.status);
      var isCss = /\.css(\?|$)|fonts\.googleapis\.com\/css/.test(url);
      var copy = r.clone();
      return cache.put(new Request(url), r).then(function () {
        if (!isCss || depth > 1) return;
        return copy.text().then(function (css) {
          var subs = [], re = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g, m;
          while ((m = re.exec(css))) if (!/^data:/.test(m[1])) subs.push(new URL(m[1], url).href);
          return Promise.all(subs.map(function (s) { return putExt(cache, s, signal, depth + 1).catch(function () {}); }));
        });
      });
    });
  }

  function run(onProgress, refresh) {
    ctl = new AbortController();
    var signal = ctl.signal, failed = 0, doneBytes = 0, doneFiles = 0, files, total;
    return navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; })
      .then(function () { return Promise.all([loadManifest(), caches.open(CACHE)]); })
      .then(function (r) {
        var m = r[0], cache = r[1];
        files = m.files; total = files.reduce(function (s, f) { return s + f[1]; }, 0);
        var q = files.slice(), TEXTY = /\.(html|js|css|json|txt|webmanifest)$/;
        function worker() {
          if (signal.aborted) return Promise.resolve();
          var f = q.shift();
          if (!f) return Promise.resolve();
          var key = new Request(base + f[0]);
          var skip = cache.match(key).then(function (hit) { return !!hit && !(refresh && TEXTY.test(f[0])); });
          return skip.then(function (has) {
            return has ? null : putUrl(cache, base + f[0], key, signal);
          }).catch(function (e) { if (signal.aborted) throw e; failed++; })
            .then(function () { doneBytes += f[1]; doneFiles++; onProgress(doneBytes, total, doneFiles, files.length); return worker(); });
        }
        var ws = []; for (var i = 0; i < 4; i++) ws.push(worker());
        return Promise.all((m.ext || []).map(function (u) { return putExt(cache, u, signal, 0).catch(function () {}); }))
          .then(function () { return Promise.all(ws); })
          .then(function () { return { failed: failed, files: files.length, bytes: total }; });
      });
  }

  function remove() {
    store(FLAG, null);
    var p = caches.delete(CACHE);
    var u = navigator.serviceWorker.getRegistrations ? navigator.serviceWorker.getRegistrations().then(function (rs) {
      return Promise.all(rs.map(function (r) { return /sw\.js$/.test((r.active || r.waiting || r.installing || {}).scriptURL || '') ? r.unregister() : null; }));
    }) : Promise.resolve();
    return Promise.all([p, u]);
  }

  // ---- giao diện ----
  var CSS = '' +
    '#ol-btn{position:fixed;top:calc(24px + env(safe-area-inset-top,0px));right:calc(86px + env(safe-area-inset-right,0px));z-index:1000;width:50px;height:50px;border-radius:10px;border:5px solid rgba(255,255,255,.15);background:rgba(20,25,40,.75);color:#fff;cursor:pointer;display:grid;place-items:center;padding:0}' +
    '#ol-btn svg{width:18px;height:18px}#ol-btn.on svg{color:#7ee0a0}#ol-btn:focus-visible{outline:2px solid #f2c14e;outline-offset:2px}' +
    '#ol-ov{position:fixed;inset:0;z-index:9000;display:flex;align-items:flex-end;justify-content:center;background:rgba(4,6,12,.66);opacity:0;transition:opacity .22s}' +
    '#ol-ov.show{opacity:1}' +
    '#ol-card{width:min(480px,100%);max-height:88vh;overflow:auto;background:#121830;color:#e6eaf5;border:1px solid rgba(255,255,255,.12);border-bottom:0;border-radius:18px 18px 0 0;padding:14px 18px calc(18px + env(safe-area-inset-bottom,0px));font:15px/1.5 "Be Vietnam Pro",system-ui,sans-serif;transform:translateY(24px);transition:transform .25s}' +
    '#ol-ov.show #ol-card{transform:none}' +
    '#ol-card h2{margin:6px 0 4px;font-size:20px;line-height:1.3}#ol-card p{margin:0 0 10px;color:#b6bed6}' +
    '#ol-card .ol-grab{display:block;width:40px;height:4px;border-radius:2px;background:rgba(255,255,255,.25);margin:0 auto 6px}' +
    '#ol-card .ol-x{position:absolute;right:10px;top:8px}' +
    '.ol-bar{height:10px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden;margin:12px 0 6px}.ol-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f2c14e,#ffd978);transition:width .15s}' +
    '.ol-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}' +
    '.ol-b{flex:1 1 140px;min-height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#e6eaf5;font:inherit;font-weight:600;cursor:pointer;padding:0 14px}' +
    '.ol-b.pri{background:#f2c14e;border-color:#f2c14e;color:#1a1405}.ol-b.bad{color:#ff9aa8}.ol-b:focus-visible{outline:2px solid #f2c14e;outline-offset:2px}' +
    '.ol-note{font-size:13px;color:#98a2c0;margin-top:10px}.ol-ok{color:#7ee0a0;font-weight:600}.ol-err{color:#ff9aa8}' +
    '@media (min-width:620px){#ol-ov{align-items:center}#ol-card{border-radius:18px;border-bottom:1px solid rgba(255,255,255,.12)}}' +
    '@media (prefers-reduced-motion:reduce){#ol-ov,#ol-card,.ol-bar i{transition:none}}';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function render(state) {
    var st = store(FLAG), size = manifest ? manifest.files.reduce(function (s, f) { return s + f[1]; }, 0) : 0;
    var h = '<span class="ol-grab" aria-hidden="true"></span><h2 id="ol-t">Chơi khi không có mạng</h2>';
    if (!supported) {
      h += '<p>Trình duyệt này chưa hỗ trợ chơi offline. Hãy mở trang bằng Chrome, Edge hoặc Safari mới và dùng địa chỉ https.</p><div class="ol-row"><button class="ol-b" data-a="close">Đóng</button></div>';
    } else if (state && state.type === 'busy') {
      h += '<p>Đang tải game về máy. Bạn cứ để trang này mở.</p><div class="ol-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + state.pct + '"><i style="width:' + state.pct + '%"></i></div>' +
        '<p id="ol-pg" aria-live="polite">' + mb(state.done) + ' / ' + mb(state.total) + ' (' + state.pct + '%)</p><div class="ol-row"><button class="ol-b" data-a="stop">Dừng</button></div>';
    } else if (st) {
      h += '<p><span class="ol-ok">Đã tải về máy</span> · ' + when(st.t) + ' · ' + mb(st.bytes) + '</p>' +
        '<p>Khi mất mạng, bạn vẫn mở trang chủ và chơi như bình thường. Điểm vẫn lưu trên máy; bảng xếp hạng cần có mạng.</p>' +
        (state && state.type === 'err' ? '<p class="ol-err">' + state.msg + '</p>' : '') +
        '<div class="ol-row"><button class="ol-b pri" data-a="dl" data-r="1">Cập nhật</button><button class="ol-b bad" data-a="rm">Xoá khỏi máy</button></div>';
    } else {
      h += '<p>Tải toàn bộ game về máy' + (size ? ' (khoảng <b>' + mb(size) + '</b>)' : '') + '. Sau đó mất mạng vẫn chơi được.</p>' +
        (state && state.type === 'err' ? '<p class="ol-err">' + state.msg + '</p>' : '') +
        '<div class="ol-row"><button class="ol-b pri" data-a="dl">Tải xuống</button><button class="ol-b" data-a="close">Để sau</button></div>' +
        '<p class="ol-note">' + (cellular() ? 'Bạn đang dùng dữ liệu di động, nên nối Wi-Fi để đỡ tốn dung lượng. ' : '') + 'Cần có mạng trong lúc tải. Có thể xoá bất cứ lúc nào.</p>';
    }
    card.innerHTML = h;
    var first = card.querySelector('.ol-b.pri') || card.querySelector('.ol-b');
    if (first) first.focus({ preventScroll: true });
  }
  function cellular() { var c = navigator.connection; return !!(c && (c.saveData || c.type === 'cellular')); }

  function progress(done, total) {
    var pct = total ? Math.min(100, Math.floor(done / total * 100)) : 0;
    var bar = card.querySelector('.ol-bar'), pg = card.querySelector('#ol-pg');
    if (!bar) return;
    bar.firstChild.style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct);
    pg.textContent = mb(done) + ' / ' + mb(total) + ' (' + pct + '%)';
  }

  function start(refresh) {
    if (busy) return;
    busy = true; var total = manifest ? manifest.files.reduce(function (s, f) { return s + f[1]; }, 0) : 0;
    render({ type: 'busy', pct: 0, done: 0, total: total });
    var chk = navigator.storage && navigator.storage.estimate ? navigator.storage.estimate() : Promise.resolve(null);
    chk.then(function (est) {
      if (est && est.quota && total && est.quota - est.usage < total * 1.1) throw new Error('Máy không đủ chỗ trống (cần khoảng ' + mb(total) + '). Hãy xoá bớt dữ liệu rồi thử lại.');
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      return run(function (d, t) { total = t; progress(d, t); }, refresh);
    }).then(function (r) {
      busy = false;
      if (r.failed > Math.max(5, r.files * 0.03)) { render({ type: 'err', msg: 'Có ' + r.failed + ' tệp chưa tải được. Hãy kiểm tra mạng rồi bấm lại.' }); return; }
      store(FLAG, { t: Date.now(), bytes: r.bytes, n: r.files });
      btn.classList.add('on'); render();
    }).catch(function (e) {
      busy = false;
      if (ctl && ctl.signal.aborted) { render(store(FLAG) ? undefined : { type: 'err', msg: 'Đã dừng. Phần đã tải được giữ lại, bấm Tải xuống để tiếp tục.' }); return; }
      render({ type: 'err', msg: e && e.message && e.message.length > 6 ? e.message : 'Không tải được. Hãy kiểm tra mạng rồi thử lại.' });
    });
  }

  function onClick(e) {
    var b = e.target.closest && e.target.closest('[data-a]');
    if (e.target === overlay || (b && b.dataset.a === 'close')) { close(); return; }
    if (!b) return;
    var a = b.dataset.a;
    if (a === 'dl') start(b.dataset.r === '1');
    else if (a === 'stop' && ctl) ctl.abort();
    else if (a === 'rm') { if (window.confirm('Xoá toàn bộ game đã tải khỏi máy? Bạn vẫn chơi được khi có mạng.')) remove().then(function () { btn.classList.remove('on'); render(); }); }
  }
  function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }

  function open() {
    if (overlay) return;
    overlay = el('div'); overlay.id = 'ol-ov';
    card = el('div'); card.id = 'ol-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'ol-t');
    overlay.appendChild(card); document.body.appendChild(overlay);
    overlay.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
    render(busy ? { type: 'busy', pct: 0, done: 0, total: 0 } : undefined);
    requestAnimationFrame(function () { overlay.classList.add('show'); });
    loadManifest().then(function () { if (overlay && !busy) render(); }).catch(function () {});
  }
  function close() {
    if (!overlay) return;
    var o = overlay; overlay = null; document.removeEventListener('keydown', onKey);
    o.classList.remove('show'); setTimeout(function () { o.remove(); }, 230);
    if (btn) btn.focus({ preventScroll: true });
  }

  function init() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    btn = el('button', store(FLAG) ? 'on' : '', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 20h16"/></svg>');
    btn.id = 'ol-btn'; btn.type = 'button'; btn.title = 'Tải game về máy để chơi khi không có mạng'; btn.setAttribute('aria-label', 'Tải xuống để chơi offline');
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(); });
    document.body.appendChild(btn);
    // Đã bật offline từ trước: đăng ký lại để chắc chắn còn hoạt động
    if (supported && store(FLAG)) navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
