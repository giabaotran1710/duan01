/* Trang trí Giáng sinh cho trang chủ: tuyết phủ trên các ô game, tuyết rơi, nhạc nền Giáng sinh (làm bằng Web Audio),
   game bảo trì giữ màu gốc nhưng nằm trong khối băng, chạm vào thì nứt rồi vỡ tan (vài giây sau đóng băng lại).
   Tự tắt sau hết ngày 31/12/2026 giờ Việt Nam (01/01/2027 00:00 UTC+7); để nguyên file cũng không sao.
   - Tuyết rơi vẽ trên một canvas không nhận chạm (pointer-events:none), dừng khi chuyển tab, tắt khi bật "giảm chuyển động".
   - Nhạc: các bài hết bản quyền, phát nối tiếp theo thứ tự ngẫu nhiên. Trình duyệt chặn tự phát nên nhạc bắt đầu ở lần chạm đầu tiên.
     Nút nốt nhạc trên thanh đầu trang bật/tắt, nhớ trong localStorage (khóa xmas_bgm_on). */
(function () {
  'use strict';
  var HET_HAN = Date.UTC(2026, 11, 31, 17, 0, 0); // 01/01/2027 00:00 giờ Việt Nam
  function conHieuLuc() { return Date.now() < HET_HAN; }
  if (!conHieuLuc()) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  root.classList.add('xmas');

  // ---------- 1. TUYẾT PHỦ TRÊN Ô GAME ----------
  // ba kiểu mép tuyết rủ xuống, ô chẵn lẻ lật ngang cho đỡ giống nhau
  function capSVG(d) {
    return 'url("data:image/svg+xml,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 32" preserveAspectRatio="none">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".62" stop-color="#f4f9ff"/><stop offset="1" stop-color="#cfe3f7"/></linearGradient></defs>' +
      '<path d="' + d + '" fill="url(#g)"/>' +
      '<path d="M8 6.5C12 3.6 17 3 23 3H77" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>' +
      '<circle cx="30" cy="7" r="1" fill="#dff0ff"/><circle cx="62" cy="6" r=".9" fill="#dff0ff"/><circle cx="84" cy="9" r=".8" fill="#dff0ff"/>' +
      '</svg>') + '")';
  }
  var CAP_A = capSVG('M1 21C1 9 8 1 22 1H78C92 1 99 9 99 21C99 25 96 26 94 24C91 21 88 22 87 26C86 30 81 30 80 26C79 22 74 21 69 23C64 25 61 24 58 22C54 20 50 23 48 27C46 31 41 30 40 26C39 22 34 20 29 22C24 24 20 22 17 23C14 24 13 29 10 29C7 29 7 25 6 24C3 23 1 23 1 21Z');
  var CAP_B = capSVG('M1 20C1 8 8 1 22 1H78C92 1 99 8 99 20C99 23 97 25 95 23C93 21 90 21 89 23C87 27 84 31 81 31C78 31 77 27 76 24C74 20 70 20 66 22C62 24 58 23 55 21C52 19 48 19 45 22C42 25 40 26 36 24C33 22 30 22 28 25C26 28 24 31 21 30C18 29 18 25 16 23C13 21 9 22 7 24C5 26 1 24 1 20Z');
  var CAP_C = capSVG('M1 19C1 8 8 1 22 1H78C92 1 99 8 99 19C99 24 95 23 92 22C88 21 85 23 84 27C83 31 78 31 77 27C76 23 71 22 66 23C60 24 57 22 53 21C49 20 47 23 46 26C45 29 42 31 39 29C36 27 36 23 32 22C27 21 24 23 20 23C16 23 15 26 13 27C10 28 9 25 8 23C6 21 1 22 1 19Z');

  function iceSVG(paths, w) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">' +
      '<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="' + w + '" opacity=".75">' + paths + '</g></svg>') + '")';
  }
  // vết rạn mờ của khối băng; khi chạm thì rạn thêm trước khi vỡ
  var CR1 = '<path d="M8 70L22 62L30 66L41 55"/><path d="M22 62L19 50"/><path d="M78 12L70 24L74 31L66 40"/><path d="M70 24L82 27"/>';
  var ICE_CRACK = iceSVG(CR1, 1.1);
  var ICE_CRACK2 = iceSVG(CR1 + '<path d="M50 50L41 55L36 72L40 90"/><path d="M50 50L66 40L72 58L90 64"/><path d="M50 50L47 30L58 14"/><path d="M50 50L28 38L10 36"/><path d="M50 50L62 70L60 94"/><path d="M36 72L20 82"/><path d="M72 58L80 78"/>', 1.6);

  var css =
    // mũ tuyết: phần tử giả nằm trên mặt nút, không nhận chạm, dưới nhãn NEW/ghim
    '.xmas .h-ico::after,.xmas .h-fr-ico::after{content:"";position:absolute;left:-5%;width:110%;top:-7%;aspect-ratio:100/32;z-index:1;pointer-events:none;' +
    'background:' + CAP_A + ' no-repeat center/100% 100%;filter:drop-shadow(0 2px 2px rgba(0,20,50,.28))}' +
    '.xmas .h-tile:nth-child(3n+2) .h-ico::after{background-image:' + CAP_B + '}' +
    '.xmas .h-tile:nth-child(3n) .h-ico::after{background-image:' + CAP_C + '}' +
    '.xmas .h-tile:nth-child(2n) .h-ico::after,.xmas .h-fr:nth-child(2n) .h-fr-ico::after{transform:scaleX(-1)}' +
    '.xmas .h-fr-ico{position:relative}' +
    '.xmas .hh-bg .h-ico::after{display:none}' +
    // game bảo trì: giữ màu gốc, nằm trong khối băng lấp lánh (thay lớp xám)
    '.xmas .h-tile.is-off .h-ico>.util-btn,.xmas .h-fr.is-off .h-fr-ico>.util-btn{filter:none;opacity:1}' +
    '.xmas .h-tile.is-off .h-ico{box-shadow:0 6px 20px rgba(0,0,0,.28),0 0 18px rgba(140,210,255,.25)}' +
    '.xmas .h-fr.is-off .h-fr-main{opacity:1}.xmas .h-fr.is-off .h-fr-txt{opacity:.55}' +
    '.xmas .h-tile.is-off{cursor:pointer}' +
    '.xmas-ice{position:absolute;inset:-6%;z-index:1;pointer-events:none;border-radius:27%;overflow:hidden;transform:rotate(-2.5deg);' +
    'background:' + ICE_CRACK + ' no-repeat center/100% 100%,linear-gradient(158deg,rgba(232,248,255,.4) 0%,rgba(170,220,248,.13) 32%,rgba(120,190,236,.07) 60%,rgba(205,238,255,.3) 100%);' +
    'border:1.5px solid rgba(236,250,255,.8);-webkit-backdrop-filter:blur(.6px);backdrop-filter:blur(.6px);' +
    'box-shadow:inset 0 0 0 1px rgba(110,185,240,.35),inset 0 -9px 16px rgba(110,185,240,.26),inset 0 7px 10px rgba(255,255,255,.4),0 0 14px rgba(150,215,255,.4);' +
    'transition:opacity .7s ease,transform .7s cubic-bezier(.2,.9,.3,1.2)}' +
    '.xmas-ice i{position:absolute;top:-60%;left:-70%;width:38%;height:220%;transform:rotate(24deg);will-change:transform;' +
    'background:linear-gradient(90deg,transparent,rgba(255,255,255,.8) 50%,transparent);animation:xmasGlint 5s ease-in-out infinite;animation-delay:var(--gd,0s)}' +
    '@keyframes xmasGlint{0%,62%{transform:translateX(0) rotate(24deg)}86%,100%{transform:translateX(540%) rotate(24deg)}}' +
    '.xmas-ice b{position:absolute;width:13%;aspect-ratio:1;background:#fff;opacity:0;filter:drop-shadow(0 0 3px #bfe8ff);' +
    'clip-path:polygon(50% 0,59% 41%,100% 50%,59% 59%,50% 100%,41% 59%,0 50%,41% 41%);animation:xmasTw 2.8s ease-in-out infinite}' +
    '@keyframes xmasTw{0%,100%{opacity:0;transform:scale(.25) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}' +
    '.xmas-ice.crack{animation:xmasShake .2s linear}' +
    '.xmas-ice.crack,.xmas-ice.broken{background-image:' + ICE_CRACK2 + ',linear-gradient(158deg,rgba(232,248,255,.4) 0%,rgba(170,220,248,.13) 32%,rgba(120,190,236,.07) 60%,rgba(205,238,255,.3) 100%)}' +
    '@keyframes xmasShake{0%,100%{transform:rotate(-2.5deg)}25%{transform:rotate(-5deg) translateX(-2px)}50%{transform:rotate(0) translateX(2px)}75%{transform:rotate(-4deg) translateX(-1px)}}' +
    '.xmas-ice.broken{opacity:0;transform:rotate(-2.5deg) scale(1.12);transition:none}' +
    '.xmas-shard{position:absolute;z-index:3;pointer-events:none;border:1px solid rgba(240,252,255,.9);' +
    'background:linear-gradient(150deg,rgba(252,255,255,.97),rgba(195,234,255,.88) 60%,rgba(238,250,255,.96));box-shadow:0 0 8px rgba(190,235,255,.9)}' +
    // tuyết rơi
    '#xmasSnow{position:fixed;inset:0;width:100%;height:100%;z-index:49;pointer-events:none}' +
    // nút nhạc trên thanh đầu trang (cùng kiểu các nút khác nhờ lớp h-act)
    '#xmasBgm svg{width:19px;height:19px;display:block}' +
    '#xmasBgm.active svg .sl{display:none}' +
    '#xmasBgm:not(.active) svg .nt{opacity:.75}' +
    '#xmasBgm.active svg .nt{animation:xmasBop 1.1s ease-in-out infinite;transform-origin:50% 80%}' +
    '@keyframes xmasBop{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) translateY(-1px)}}' +
    // tên bài đang phát
    '.xmas-song{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 108px);z-index:9400;transform:translate(-50%,-6px);opacity:0;pointer-events:none;' +
    'max-width:calc(100vw - 32px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:8px 14px;border-radius:99px;' +
    'background:rgba(11,14,23,.94);border:1px solid rgba(242,193,78,.45);color:#f6e7bf;font:600 13px/1.2 "Be Vietnam Pro",sans-serif;' +
    'box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .3s,transform .3s}' +
    '.xmas-song.on{opacity:1;transform:translate(-50%,0)}' +
    '@media (prefers-reduced-motion:reduce){#xmasBgm.active svg .nt,.xmas-ice i,.xmas-ice b,.xmas-ice.crack{animation:none}.xmas-ice i{display:none}.xmas-ice b{opacity:.8}.xmas-song,.xmas-ice{transition:none}}';
  var st = document.createElement('style');
  st.id = 'xmasCss';
  st.textContent = css;
  (document.head || root).appendChild(st);

  // ---------- 2. TUYẾT RƠI ----------
  // Tối ưu: vẽ ở độ phân giải CSS (tuyết vốn mờ, không cần nét), bông tuyết vẽ sẵn theo 6 cỡ rồi dán nguyên ảnh
  // tại tọa độ nguyên (không co giãn, không lọc ảnh), khoảng 30 khung/giây, và chạy trong Worker (OffscreenCanvas)
  // khi trình duyệt hỗ trợ để luồng chính rảnh cho cuộn trang. Máy chậm thì tự bớt bông tuyết.
  function snowWorker(self) {
    var ctx = null, W = 0, H = 0, flakes = [], spr = [], last = 0, acc = 0, tm = 0, run = false, slow = 0, cap = 1;
    var STEP = 1000 / 30, NS = 6;
    function makeSprites() {
      spr = [];
      for (var k = 0; k < NS; k++) {
        var d = Math.round(4 + k * 2.2), c = new OffscreenCanvas(d, d), g = c.getContext('2d'), r = d / 2;
        var gr = g.createRadialGradient(r, r, 0, r, r, r);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, d, d); spr.push(c);
      }
    }
    function flake(top) {
      var z = Math.random();
      return { x: Math.random() * W, y: top ? -10 - Math.random() * 40 : Math.random() * H, k: Math.min(NS - 1, Math.floor(z * z * NS)),
        v: 22 + z * 48, a: .35 + z * .5, ph: Math.random() * 6.28, w: .4 + Math.random() * .9, sw: 8 + Math.random() * 18 };
    }
    function count() { return Math.round(Math.max(30, Math.min(110, W * H / 10000)) * cap); }
    function frame() {
      tm = 0; if (!run) return;
      var t = performance.now(), dt = last ? (t - last) / 1000 : .033; last = t;
      // khung bị trễ nhiều lần liên tiếp thì bớt tuyết (tối đa còn một nửa)
      if (dt > .06) { if (++slow > 20 && cap > .5) { cap -= .25; slow = 0; flakes.length = count(); } } else if (slow) slow--;
      dt = Math.min(.05, dt);
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v * dt; f.ph += f.w * dt;
        if (f.y > H + 10) { flakes[i] = flake(true); continue; }
        var s = spr[f.k], h = s.width >> 1;
        ctx.globalAlpha = f.a;
        ctx.drawImage(s, (f.x + Math.sin(f.ph) * f.sw - h) | 0, (f.y - h) | 0);
      }
      ctx.globalAlpha = 1;
      tm = setTimeout(frame, Math.max(4, STEP - (performance.now() - t)));
    }
    function resize(w, h) {
      W = w; H = h; ctx.canvas.width = W; ctx.canvas.height = H;
      var n = count();
      while (flakes.length < n) flakes.push(flake(false));
      flakes.length = n;
    }
    self.onmessage = function (e) {
      var m = e.data;
      if (m.cv) { ctx = m.cv.getContext('2d'); makeSprites(); resize(m.w, m.h); }
      if (m.size) resize(m.w, m.h);
      if ('run' in m) { run = m.run; if (run && !tm) { last = 0; frame(); } if (!run && tm) { clearTimeout(tm); tm = 0; } }
    };
  }
  var snow = null;
  function startSnow() {
    if (reduce || snow) return;
    var cv = document.createElement('canvas');
    cv.id = 'xmasSnow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var post = null, wk = null;
    if (cv.transferControlToOffscreen && window.Worker && window.OffscreenCanvas) {
      try {
        var url = URL.createObjectURL(new Blob(['(' + snowWorker + ')(self)'], { type: 'text/javascript' }));
        wk = new Worker(url); URL.revokeObjectURL(url);
        var off = cv.transferControlToOffscreen();
        wk.postMessage({ cv: off, w: window.innerWidth, h: window.innerHeight }, [off]);
        post = function (m) { wk.postMessage(m); };
      } catch (e) { if (wk) wk.terminate(); wk = null; }
    }
    if (!post) {
      // không có Worker/OffscreenCanvas: chạy cùng mã ở luồng chính, OffscreenCanvas thay bằng canvas thường
      if (!cv.getContext('2d')) { cv.remove(); return; }
      if (!window.OffscreenCanvas) window.OffscreenCanvas = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
      var fake = {};
      snowWorker(fake);
      fake.onmessage({ data: { cv: cv, w: window.innerWidth, h: window.innerHeight } });
      post = function (m) { fake.onmessage({ data: m }); };
    }
    function go() { post({ run: !document.hidden }); }
    go();
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { post({ size: 1, w: window.innerWidth, h: window.innerHeight }); }, 120); });
    document.addEventListener('visibilitychange', go);
    snow = { stop: function () { post({ run: false }); if (wk) wk.terminate(); cv.remove(); } };
  }

  // ---------- 3. NHẠC NỀN GIÁNG SINH ----------
  // Mỗi bài: [nốt, số phách] (phách = nốt đen; 'R' là lặng). key: âm chủ (0 = Đô) để tự đệm hợp âm I/ii/IV/V/vi.
  var SONGS = [
    { name: 'Jingle Bells', bpm: 150, bar: 4, key: 7, bells: 2, mel:
      'D4 1 B4 1 A4 1 G4 1 D4 3 D4 .5 D4 .5 D4 1 B4 1 A4 1 G4 1 E4 4 E4 1 C5 1 B4 1 A4 1 F#4 4 D5 1 D5 1 C5 1 A4 1 B4 4 ' +
      'D4 1 B4 1 A4 1 G4 1 D4 4 D4 1 B4 1 A4 1 G4 1 E4 3 E4 1 E4 1 C5 1 B4 1 A4 1 D5 1 D5 1 D5 1 D5 1 E5 1 D5 1 C5 1 A4 1 G4 2 R 2 ' +
      'B4 1 B4 1 B4 2 B4 1 B4 1 B4 2 B4 1 D5 1 G4 1.5 A4 .5 B4 4 C5 1 C5 1 C5 1.5 C5 .5 C5 1 B4 1 B4 1 B4 .5 B4 .5 B4 1 A4 1 A4 1 B4 1 A4 2 D5 2 ' +
      'B4 1 B4 1 B4 2 B4 1 B4 1 B4 2 B4 1 D5 1 G4 1.5 A4 .5 B4 4 C5 1 C5 1 C5 1.5 C5 .5 C5 1 B4 1 B4 1 B4 .5 B4 .5 D5 1 D5 1 C5 1 A4 1 G4 4' },
    { name: 'Silent Night', bpm: 76, bar: 3, key: 0, soft: 1, mel:
      'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 ' +
      'A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 ' +
      'D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1.5 G4 .5 E4 1 G4 1.5 F4 .5 D4 1 C4 6' },
    { name: 'Deck the Halls', bpm: 132, bar: 4, key: 7, bells: 1, mel:
      'D5 1.5 C5 .5 B4 1 A4 1 G4 1 A4 1 B4 1 G4 1 A4 .5 B4 .5 C5 .5 A4 .5 B4 1.5 A4 .5 G4 1 F#4 1 G4 2 ' +
      'D5 1.5 C5 .5 B4 1 A4 1 G4 1 A4 1 B4 1 G4 1 A4 .5 B4 .5 C5 .5 A4 .5 B4 1.5 A4 .5 G4 1 F#4 1 G4 2 ' +
      'A4 1.5 B4 .5 C5 1 A4 1 B4 1.5 C5 .5 D5 1 A4 1 B4 .5 C#5 .5 D5 1 E5 .5 F#5 .5 G5 1 F#5 1 E5 1 D5 2 ' +
      'D5 1.5 C5 .5 B4 1 A4 1 G4 1 A4 1 B4 1 G4 1 E5 .5 E5 .5 E5 .5 E5 .5 D5 1.5 C5 .5 B4 1 A4 1 G4 2' },
    { name: 'We Wish You a Merry Christmas', bpm: 138, bar: 3, key: 7, pickup: 1, bells: 1, mel:
      'D4 1 G4 1 G4 .5 A4 .5 G4 .5 F#4 .5 E4 1 E4 1 E4 1 A4 1 A4 .5 B4 .5 A4 .5 G4 .5 F#4 1 D4 1 D4 1 ' +
      'B4 1 B4 .5 C5 .5 B4 .5 A4 .5 G4 1 E4 1 D4 .5 D4 .5 E4 1 A4 1 F#4 1 G4 2 D4 1 ' +
      'G4 1 G4 1 G4 1 F#4 2 F#4 1 G4 1 F#4 1 E4 1 D4 2 A4 1 ' +
      'B4 1 A4 .5 A4 .5 G4 .5 G4 .5 D5 1 D4 1 D4 .5 D4 .5 E4 1 A4 1 F#4 1 G4 3' },
    { name: 'O Christmas Tree', bpm: 92, bar: 3, key: 7, pickup: 1, soft: 1, mel:
      'D4 1 G4 .75 G4 .25 G4 1.5 A4 .5 B4 .75 B4 .25 B4 1.5 B4 .5 A4 .5 B4 .5 C5 1 F#4 1 A4 1 G4 1 D4 1 ' +
      'G4 .75 G4 .25 G4 1.5 A4 .5 B4 .75 B4 .25 B4 1.5 B4 .5 A4 .5 B4 .5 C5 1 F#4 1 A4 1 G4 2' },
    { name: 'Good King Wenceslas', bpm: 120, bar: 4, key: 7, mel:
      'G4 1 G4 1 G4 1 A4 1 G4 1 G4 1 D4 2 E4 1 D4 1 E4 1 F#4 1 G4 2 G4 2 ' +
      'G4 1 G4 1 G4 1 A4 1 G4 1 G4 1 D4 2 E4 1 D4 1 E4 1 F#4 1 G4 2 G4 2 ' +
      'D5 1 C5 1 B4 1 A4 1 B4 1 A4 1 G4 2 E4 1 D4 1 E4 1 F#4 1 G4 2 G4 2 ' +
      'D4 1 D4 1 E4 1 F#4 1 G4 1 G4 1 A4 2 D5 1 C5 1 B4 1 A4 1 G4 2 C5 2 G4 4' },
    { name: 'Hark! The Herald Angels Sing', bpm: 112, bar: 4, key: 7, mel:
      'D4 1 G4 1 G4 1.5 F#4 .5 G4 1 B4 1 B4 1 A4 1 D5 1 D5 1 D5 1.5 C5 .5 B4 1 A4 1 B4 2 ' +
      'D4 1 G4 1 G4 1.5 F#4 .5 G4 1 B4 1 B4 1 A4 1 D5 1 A4 1 A4 1.5 F#4 .5 F#4 1 E4 1 D4 2 ' +
      'D5 1 D5 1 D5 1 G4 1 C5 1 B4 1 B4 1 A4 1 D5 1 D5 1 D5 1 G4 1 C5 1 B4 1 B4 1 A4 1 ' +
      'E5 1 E5 1 E5 1 D5 1 C5 1 B4 1 C5 2 A4 1 B4 .5 C5 .5 D5 1.5 G4 .5 G4 1 A4 1 B4 2 ' +
      'E5 1.5 E5 .5 E5 1 D5 1 C5 1 B4 1 C5 2 A4 1 B4 .5 C5 .5 D5 1.5 G4 .5 G4 1 A4 1 G4 2' },
    { name: 'Joy to the World', bpm: 100, bar: 4, key: 2, bells: 1, mel:
      'D5 2 C#5 1.5 B4 .5 A4 3 G4 1 F#4 2 E4 2 D4 3 A4 1 B4 3 B4 1 C#5 3 C#5 1 D5 3 D5 1 ' +
      'D5 1 C#5 1 B4 1 A4 1 A4 1.5 G4 .5 F#4 1 D5 1 D5 1 C#5 1 B4 1 A4 1 A4 1.5 G4 .5 F#4 1 F#4 1 ' +
      'F#4 1 F#4 1 F#4 1 F#4 .5 G4 .5 A4 3 G4 .5 F#4 .5 E4 1 E4 1 E4 1 E4 .5 F#4 .5 G4 3 F#4 .5 E4 .5 ' +
      'D4 1 D5 2 B4 1 A4 1.5 G4 .5 F#4 1 G4 1 F#4 2 E4 2 D4 4' }
  ];
  var PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) {
    var m = /^([A-G])(#|b)?(-?\d)$/.exec(n);
    return m ? 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : -1;
  }
  // Dựng danh sách sự kiện cho một bài: giai điệu + bass + rải hợp âm (+ chuông xe tuần lộc)
  var CHORDS = [[0, [0, 4, 7], .3], [7, [7, 11, 2, 5], .2], [5, [5, 9, 0], .15], [9, [9, 0, 4], .05], [2, [2, 5, 9], 0]];
  function build(s) {
    var tk = s.mel.trim().split(/\s+/), mel = [], t = 0, pk = s.pickup || 0;
    // bài ngắn thì hát hai lượt (nốt cuối lượt đầu nhường chỗ cho nốt dạo của lượt sau)
    var beats = 0; for (var z = 1; z < tk.length; z += 2) beats += parseFloat(tk[z]);
    if (beats * 60 / s.bpm < 35) { var t1 = tk.slice(); t1[t1.length - 1] = String(parseFloat(t1[t1.length - 1]) - pk); tk = t1.concat(tk); }
    for (var i = 0; i + 1 < tk.length; i += 2) {
      var d = parseFloat(tk[i + 1]);
      if (tk[i] !== 'R') mel.push({ t: t, d: d, m: midi(tk[i]) });
      t += d;
    }
    var total = t, ev = [], nb = Math.ceil((total - pk) / s.bar - 1e-6);
    mel.forEach(function (n) { ev.push({ t: n.t, k: 'm', m: n.m, d: n.d }); });
    for (var b = 0; b < nb; b++) {
      var b0 = pk + b * s.bar, b1 = b0 + s.bar, w = {};
      mel.forEach(function (n) {
        var o = Math.min(n.t + n.d, b1) - Math.max(n.t, b0);
        if (o > 0) { var p = ((n.m % 12) - s.key + 12) % 12; w[p] = (w[p] || 0) + o + (n.t <= b0 + 1e-6 && n.t + n.d > b0 ? .6 : 0); }
      });
      var best = CHORDS[0];
      if (b > 0 && b < nb - 1) {
        var bs = -1e9;
        CHORDS.forEach(function (c) {
          var sc = c[2];
          for (var p in w) sc += (c[1].indexOf(+p) >= 0 ? 1 : -.6) * w[p];
          if (sc > bs) { bs = sc; best = c; }
        });
      }
      var rt = 36 + ((s.key + best[0]) % 12) + (((s.key + best[0]) % 12) > 4 ? 0 : 12); // bass quãng 2-3
      var tones = best[1].slice(0, 3).map(function (p) { return 55 + ((s.key + p) % 12); });
      tones.sort(function (a, c) { return a - c; });
      ev.push({ t: b0, k: 'b', m: rt, d: s.bar * .9 });
      if (s.bar === 4) ev.push({ t: b0 + 2, k: 'b', m: rt + 7, d: 1.8 });
      var pat = s.bar === 4 ? [0, 2, 1, 2] : [0, 1, 2];
      for (var q = 0; q < s.bar; q++) ev.push({ t: b0 + q, k: 'a', m: tones[pat[q]] + (s.soft && q ? 12 : 0), d: 1 });
      if (s.bells) for (var e = 0; e < s.bar * s.bells; e++) ev.push({ t: b0 + e / s.bells, k: 'j', m: 0, d: .2, acc: e % s.bells === 0 });
    }
    if (pk && s.bells) for (var j = 0; j < pk; j++) ev.push({ t: j, k: 'j', m: 0, d: .2, acc: true });
    ev.sort(function (a, c) { return a.t - c.t; });
    return { ev: ev, len: total, spb: 60 / s.bpm };
  }

  var STORE = 'xmas_bgm_on';
  var on = true; try { on = localStorage.getItem(STORE) !== '0'; } catch (e) {}
  var ac = null, master = null, wet = null, noise = null, timer = 0, started = false;
  var order = [], oi = -1, song = null, songT0 = 0, ei = 0;
  var btn = null, tag = null, tagT = 0;

  function initAudio() {
    if (ac) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ac = new AC(); } catch (e) { ac = null; return false; }
    master = ac.createGain(); master.gain.value = 0;
    var comp = ac.createDynamicsCompressor();
    master.connect(comp); comp.connect(ac.destination);
    // vang nhẹ cho ấm (xung vọng tạo sẵn từ tiếng ồn tắt dần)
    try {
      var cv = ac.createConvolver(), L = Math.round(ac.sampleRate * 2.2), ir = ac.createBuffer(2, L, ac.sampleRate);
      for (var ch = 0; ch < 2; ch++) { var dd = ir.getChannelData(ch); for (var i = 0; i < L; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3); }
      cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .28; wet.connect(cv); cv.connect(master);
    } catch (e) { wet = null; }
    var nL = Math.round(ac.sampleRate * .25);
    noise = ac.createBuffer(1, nL, ac.sampleRate);
    var nd = noise.getChannelData(0); for (var k = 0; k < nL; k++) nd[k] = Math.random() * 2 - 1;
    return true;
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function out(g, send) { g.connect(master); if (wet && send) g.connect(wet); }
  function tone(type, f, t, peak, dec, len) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + .008);
    g.gain.setTargetAtTime(0, t + .01, dec);
    o.connect(g); out(g, 1);
    o.start(t); o.stop(t + len);
  }
  function play(e, t, spb) {
    var dur = e.d * spb;
    if (e.k === 'm') { // tiếng chuông nhỏ kiểu hộp nhạc
      var dec = Math.max(.22, Math.min(1.1, dur * .55)), len = dec * 6 + .05, f = hz(e.m);
      tone('sine', f, t, .2, dec, len);
      tone('sine', f * 2, t, .06, dec * .5, len);
      tone('triangle', f * 3.01, t, .025, dec * .25, len * .5);
    } else if (e.k === 'b') {
      tone('triangle', hz(e.m), t, .13, Math.min(.6, dur * .35), Math.min(4, dur) + .3);
    } else if (e.k === 'a') {
      tone('triangle', hz(e.m), t, .04, Math.min(.5, dur * .4), dur * 2 + .2);
    } else if (e.k === 'j') { // chuông xe tuần lộc: tiếng ồn qua lọc cao
      var s = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 6500;
      g.gain.setValueAtTime(e.acc ? .07 : .035, t); g.gain.exponentialRampToValueAtTime(.0005, t + .16);
      s.connect(hp); hp.connect(g); g.connect(master);
      s.start(t); s.stop(t + .2);
    }
  }
  function nextSong(at) {
    if (!order.length || oi >= order.length - 1) {
      var idx = SONGS.map(function (_, i) { return i; }), prev = order[oi];
      for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = idx[i]; idx[i] = idx[j]; idx[j] = x; }
      if (!order.length) { idx.splice(idx.indexOf(0), 1); idx.unshift(0); }      // lần đầu luôn mở bằng Jingle Bells
      else if (idx[0] === prev) { idx.push(idx.shift()); }                       // không lặp lại bài vừa hết
      order = idx; oi = -1;
    }
    oi++;
    var s = SONGS[order[oi]];
    if (!s._b) s._b = build(s);
    song = s; songT0 = at; ei = 0;
    var wait = Math.max(0, (at - ac.currentTime) * 1000);
    setTimeout(function () { if (on && song === s) showTag(s.name); }, wait);
  }
  function tick() {
    if (!ac || ac.state !== 'running' || !on) return;
    var now = ac.currentTime;
    if (!song) nextSong(now + .15);
    var b = song._b;
    while (ei < b.ev.length) {
      var e = b.ev[ei], t = songT0 + e.t * b.spb;
      if (t > now + .45) break;
      if (t >= now - .05) play(e, Math.max(t, now), b.spb);
      ei++;
    }
    if (ei >= b.ev.length && now > songT0 + b.len * b.spb) nextSong(now + 1.6);
  }
  function fade(v) {
    if (!master) return;
    var t = ac.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(v, t + .3);
  }
  function start() {
    if (!on || document.hidden || !conHieuLuc()) return;
    if (!initAudio()) return;
    started = true;
    var p = ac.state === 'suspended' ? ac.resume() : null;
    fade(.5);
    if (!timer) timer = setInterval(tick, 100);
    if (p && p.then) p.then(tick, function () {}); else tick();
  }
  function pause() {
    if (!ac) return;
    fade(0);
    setTimeout(function () { if ((!on || document.hidden) && ac && ac.state === 'running') ac.suspend(); }, 340);
  }
  function setOn(v) {
    on = !!v;
    try { localStorage.setItem(STORE, on ? '1' : '0'); } catch (e) {}
    if (on) start(); else { pause(); hideTag(); }
    paint();
  }
  function showTag(name) {
    if (!tag) { tag = document.createElement('div'); tag.className = 'xmas-song'; tag.setAttribute('aria-hidden', 'true'); document.body.appendChild(tag); }
    tag.textContent = '♪ ' + name;
    void tag.offsetWidth; tag.classList.add('on');
    clearTimeout(tagT); tagT = setTimeout(hideTag, 2800);
  }
  function hideTag() { if (tag) tag.classList.remove('on'); }

  var NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<g class="nt"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></g>' +
    '<path class="sl" d="M3 3l18 18" stroke="#ff8a8a" stroke-width="2.4"/></svg>';
  function paint() {
    if (!btn) return;
    var playing = on && started;
    btn.classList.toggle('active', on);
    var lb = on ? (playing ? 'Tắt nhạc Giáng sinh' : 'Nhạc Giáng sinh sẽ phát khi bạn chạm vào trang') : 'Bật nhạc Giáng sinh';
    btn.setAttribute('aria-label', lb); btn.title = lb;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function makeButton() {
    var bar = document.getElementById('hActions');
    if (!bar || document.getElementById('xmasBgm')) return;
    btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'xmasBgm'; btn.className = 'h-act';
    btn.innerHTML = NOTE;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (on && !started) { start(); paint(); return; }   // đã bật sẵn nhưng chưa phát: lần bấm đầu là để phát
      setOn(!on);
    });
    bar.insertBefore(btn, bar.firstChild);
    paint();
  }

  // lần chạm/bấm phím đầu tiên ở bất kỳ đâu thì bắt đầu phát (trừ chính nút nhạc, nút tự xử lý)
  function firstTouch(e) {
    if (started || !on) return;
    if (btn && e.target && btn.contains(e.target)) return;
    start(); paint();
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { window.addEventListener(ev, firstTouch, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () {
    if (!ac) return;
    if (document.hidden) pause(); else if (on && started) start();
  });
  window.addEventListener('pagehide', function () { if (ac) ac.suspend(); });

  // ---------- 4. GAME BẢO TRÌ ĐÓNG BĂNG: chạm thì nứt rồi vỡ tan, vài giây sau đóng băng lại ----------
  var SEL_OFF = '.h-tile.is-off .h-ico, .h-fr.is-off .h-fr-ico';
  function freezeAll() {
    var list = document.querySelectorAll(SEL_OFF);
    for (var i = 0; i < list.length; i++) {
      var ico = list[i];
      if (ico.querySelector(':scope > .xmas-ice')) continue;
      var ice = document.createElement('span');
      ice.className = 'xmas-ice'; ice.setAttribute('aria-hidden', 'true');
      var h = '<i style="--gd:' + (-Math.random() * 5).toFixed(2) + 's"></i>';
      for (var k = 0; k < 3; k++) h += '<b style="left:' + (12 + Math.random() * 70).toFixed(0) + '%;top:' + (12 + Math.random() * 70).toFixed(0) + '%;animation-delay:' + (-Math.random() * 2.8).toFixed(2) + 's"></b>';
      ice.innerHTML = h;
      var btn0 = ico.querySelector(':scope > .util-btn');
      ico.insertBefore(ice, btn0 ? btn0.nextSibling : ico.firstChild);
    }
  }
  var freezeQ = 0, mo = null;
  function watchFreeze() {
    freezeAll();
    mo = new MutationObserver(function () { if (!freezeQ) freezeQ = requestAnimationFrame(function () { freezeQ = 0; freezeAll(); }); });
    mo.observe(document.body, { childList: true, subtree: true });
  }
  function sfxCtx() {
    if (!initAudio()) return null;
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function iceSound() {
    var c = sfxCtx(); if (!c) return;
    var t0 = c.currentTime + .02, out = c.createGain();
    out.gain.value = .8; out.connect(c.destination);
    if (wet) { var ws = c.createGain(); ws.gain.value = .35; out.connect(ws); ws.connect(wet); }
    function burst(t, len, type, f, q, peak) {
      var s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
      s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(.0008, t + len);
      s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + len + .02);
    }
    function ping(t, f, len, peak) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .93, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + .003); g.gain.exponentialRampToValueAtTime(.0005, t + len);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
    }
    // tiếng băng rạn: vài tiếng tách khô
    burst(t0, .05, 'bandpass', 2400, 1.2, .55);
    burst(t0 + .05, .035, 'highpass', 3200, .7, .35);
    burst(t0 + .11, .04, 'bandpass', 1800, 1.5, .4);
    ping(t0 + .02, 1900, .09, .05);
    // vỡ tan: một tràng vỡ rồi các mảnh băng leng keng
    var tb = t0 + .2;
    burst(tb, .32, 'highpass', 3800, .6, .5);
    burst(tb, .14, 'bandpass', 900, .9, .3);
    for (var i = 0; i < 12; i++) ping(tb + .02 + Math.random() * .55, 2600 + Math.random() * 4200, .06 + Math.random() * .2, .03 + Math.random() * .06);
    setTimeout(function () { if (!on && ac && ac.state === 'running') ac.suspend(); }, 1600);
  }
  function shatter(ico) {
    var ice = ico.querySelector(':scope > .xmas-ice');
    if (!ice || ice.classList.contains('crack') || ice.classList.contains('broken')) return;
    iceSound();
    ice.classList.add('crack');
    setTimeout(function () {
      ice.classList.remove('crack'); ice.classList.add('broken');
      if (!reduce && ico.animate) {
        var W = ico.offsetWidth || 88, n = W > 60 ? 14 : 9;
        for (var i = 0; i < n; i++) {
          var sh = document.createElement('span'), sz = W * (.2 + Math.random() * .16);
          sh.className = 'xmas-shard';
          var px = Math.random(), py = Math.random();
          sh.style.cssText = 'left:' + (px * (W - sz)) + 'px;top:' + (py * (W - sz)) + 'px;width:' + sz + 'px;height:' + sz + 'px;clip-path:polygon(' +
            [0, 1, 2].map(function () { return (Math.random() * 100).toFixed(0) + '% ' + (Math.random() * 100).toFixed(0) + '%'; }).join(',') + ')';
          ico.appendChild(sh);
          var dx = (px - .5) * W * (1.2 + Math.random()), up = -W * (.25 + Math.random() * .45), fall = W * (.9 + Math.random() * .7), rot = (Math.random() - .5) * 540;
          var an = sh.animate([
            { transform: 'translate(0,0) rotate(0)', opacity: 1 },
            { transform: 'translate(' + dx * .55 + 'px,' + up + 'px) rotate(' + rot * .5 + 'deg)', opacity: 1, offset: .35 },
            { transform: 'translate(' + dx + 'px,' + fall + 'px) rotate(' + rot + 'deg)', opacity: 0 }
          ], { duration: 700 + Math.random() * 350, easing: 'cubic-bezier(.3,.6,.6,1)', fill: 'forwards' });
          an.onfinish = (function (el) { return function () { el.remove(); }; })(sh);
        }
      }
      // đóng băng lại sau vài giây (game vẫn đang bảo trì)
      setTimeout(function () { ice.classList.remove('broken'); }, 2600);
    }, 190);
  }
  document.addEventListener('click', function (e) {
    if (!root.classList.contains('xmas')) return;
    var t = e.target.closest && e.target.closest('.h-tile.is-off, .h-fr.is-off .h-fr-main');
    if (!t) return;
    var ico = t.querySelector('.h-ico, .h-fr-ico');
    if (ico) shatter(ico);
  });

  // ---------- 5. HẾT HẠN KHI TRANG ĐANG MỞ ----------
  function tatHet() {
    root.classList.remove('xmas');
    if (snow) snow.stop();
    if (timer) clearInterval(timer);
    if (ac) { try { ac.close(); } catch (e) {} ac = null; }
    if (btn) btn.remove();
    if (tag) tag.remove();
    if (mo) mo.disconnect();
    var ices = document.querySelectorAll('.xmas-ice,.xmas-shard'); for (var i = 0; i < ices.length; i++) ices[i].remove();
    st.remove();
  }
  var hh = setInterval(function () { if (!conHieuLuc()) { clearInterval(hh); tatHet(); } }, 60000);

  function boot() { makeButton(); startSnow(); watchFreeze(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.XmasHome = { songs: SONGS.map(function (s) { return s.name; }), build: function (i) { return build(SONGS[i]); } };
})();
