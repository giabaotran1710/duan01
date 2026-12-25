/* Service worker cho chế độ chơi offline.
   Chỉ được đăng ký sau khi người chơi bấm "Tải xuống" ở trang chủ (shared/js/offline.js),
   nên người chưa bấm không bị ảnh hưởng gì.
   Cờ Vua đăng ký thêm tệp này cho riêng trang của nó (phạm vi game/covua) khi người chơi tải gói Stockfish đầy đủ:
   lúc đó mọi tệp của trang được gắn tiêu đề cách ly để Stockfish chạy nhiều nhân. */
'use strict';
var CACHE = 'gb-offline-v1';   // giữ tên này: đổi tên sẽ làm mất bản người chơi đã tải
var EXT = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|unpkg\.com|cdn\.jsdelivr\.net)\//;
var LIVE = /\/(maintenance\.json|patchnote\.txt|offline-manifest\.json)$/;   // luôn thử mạng trước
var TEXTY = /\.(html|js|css|json|txt|webmanifest)$/;                          // có mạng thì lấy bản mới trước
var WAIT = 4000;                                                                // mạng chậm quá thì dùng bản đã lưu

var CO_LAP = /\/game\/covua$/.test(self.registration.scope);
var GOI = /\/covua\/stockfish\/day-du\//;                                        // gói tải riêng, đã có kho riêng

function coLap(res) {
  if (!res || res.status === 0 || res.type === 'opaque' || res.type === 'opaqueredirect') return res;
  var h = new Headers(res.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(/^(101|204|205|304)$/.test(res.status) ? null : res.body, { status: res.status, statusText: res.statusText, headers: h });
}

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

function keyOf(u, same) { return same ? new Request(u.origin + u.pathname) : new Request(u.href); }

function ranged(res, range) {
  var m = /bytes=(\d*)-(\d*)/.exec(range || '');
  if (!m) return res;
  return res.blob().then(function (b) {
    var size = b.size, s = m[1] === '' ? Math.max(0, size - +m[2]) : +m[1];
    var e = m[1] === '' || m[2] === '' ? size - 1 : Math.min(+m[2], size - 1);
    if (s > e || s >= size) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    var h = new Headers(res.headers);
    h.set('Content-Range', 'bytes ' + s + '-' + e + '/' + size);
    h.set('Content-Length', String(e - s + 1));
    h.set('Accept-Ranges', 'bytes');
    return new Response(b.slice(s, e + 1), { status: 206, headers: h });
  });
}

function offlinePage() {
  var html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Chưa có nội dung offline</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0a0e1d;color:#e6eaf5;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px">' +
    '<div><h1 style="font-size:22px;margin:0 0 8px">Trang này chưa được tải về</h1>' +
    '<p style="margin:0 0 18px;opacity:.8">Đang không có mạng. Hãy bật mạng và bấm nút Tải xuống ở trang chủ để chơi offline.</p>' +
    '<a href="./" style="color:#f2c14e">Về trang chủ</a></div></body>';
  return new Response(html, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

function store(cache, key, res) {
  if (res && res.status === 200) return cache.put(key, res.clone()).catch(function () {});
}

function netFetch(req, same) {
  // phông/thư viện ngoài: lấy bằng CORS để biết kích thước thật và lưu được
  return same ? fetch(req) : fetch(req.url, { mode: 'cors', credentials: 'omit' });
}

function handle(e, req, u, same) {
  return caches.open(CACHE).then(function (cache) {
    var key = keyOf(u, same);
    var tries = [key];
    if (same && u.pathname.slice(-1) === '/') tries.push(new Request(u.origin + u.pathname + 'index.html'));
    else if (same && !/\.[a-z0-9]+$/i.test(u.pathname)) tries.push(new Request(u.origin + u.pathname + '.html'));
    var find = function (i) {
      if (i >= tries.length) return Promise.resolve(null);
      return cache.match(tries[i], { ignoreVary: true }).then(function (r) { return r || find(i + 1); });
    };
    var live = same && LIVE.test(u.pathname);

    if (live) {
      return fetch(req).then(function (res) { e.waitUntil(store(cache, key, res)); return res; })
        .catch(function () { return find(0).then(function (r) { return r || new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }); }); });
    }
    // Trang và mã game (html, js, css...) cùng trang: có mạng thì lấy bản mới trước để bản cập nhật hiện ngay,
    // mạng lỗi hoặc chậm quá WAIT thì dùng bản đã lưu. Ảnh, nhạc, phông vẫn lấy từ bản đã lưu trước.
    var fresh = same && !req.headers.get('range') && navigator.onLine !== false &&
      (req.mode === 'navigate' || TEXTY.test(u.pathname) || /\/$/.test(u.pathname));
    if (fresh) {
      var net = fetch(u.href, { cache: 'no-cache', credentials: 'same-origin', redirect: req.mode === 'navigate' ? 'manual' : 'follow' })
        .then(function (res) { e.waitUntil(store(cache, key, res)); return res; });
      e.waitUntil(net.catch(function () {}));
      return new Promise(function (done) {
        var settled = false, finish = function (r) { if (!settled) { settled = true; done(r); } };
        var fallback = function () {
          return find(0).then(function (hit) { return hit || null; });
        };
        net.then(function (res) {
          if (res.status === 200 || res.type === 'opaqueredirect') return finish(res);
          fallback().then(function (hit) { finish(hit || res); });
        }, function () {
          fallback().then(function (hit) { finish(hit || (req.mode === 'navigate' ? offlinePage() : Response.error())); });
        });
        setTimeout(function () {
          fallback().then(function (hit) { if (hit) finish(hit); });
        }, WAIT);
      });
    }
    return find(0).then(function (hit) {
      if (hit) {
        if (navigator.onLine !== false && TEXTY.test(u.pathname)) {
          e.waitUntil(netFetch(new Request(key.url, { cache: 'no-cache' }), same).then(function (res) { return store(cache, key, res); }).catch(function () {}));
        }
        var range = req.headers.get('range');
        return range ? ranged(hit, range) : hit;
      }
      if (req.headers.get('range')) return fetch(req).catch(offlinePage);
      return netFetch(req, same).then(function (res) { e.waitUntil(store(cache, key, res)); return res; })
        .catch(function () { return req.mode === 'navigate' ? offlinePage() : Response.error(); });
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url), same = u.origin === self.location.origin;
  if (!same && !EXT.test(req.url)) return;
  if (same && /\/(sw\.js)$/.test(u.pathname)) return;
  if (GOI.test(u.pathname)) return;
  if (CO_LAP) {
    if (!same) return;
    // chưa tải trang để chơi offline thì chỉ gắn tiêu đề, không lưu gì
    e.respondWith(caches.has(CACHE).then(function (co) { return co ? handle(e, req, u, same) : fetch(req); }).then(coLap));
    return;
  }
  e.respondWith(handle(e, req, u, same));
});
