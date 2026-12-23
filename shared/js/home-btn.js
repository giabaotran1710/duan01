/* Nút về Trang chủ dùng chung cho các game.
 * CÁCH 1 (ưu tiên) - nút CỐ ĐỊNH nằm trong giao diện game: đặt thẳng trong HTML của game một nút có data-home, file này lo phần bấm và biểu tượng.
 *    <button type="button" class="hb-ic" data-home aria-label="Về trang chủ" title="Về trang chủ"></button>   nút vuông chỉ có biểu tượng, cho thanh trên / hàng nút
 *    <button type="button" class="hb-link" data-home="ngay">Trang chủ</button>                                 nút chữ, cho bảng menu / bảng kết thúc
 *    Dùng class nút sẵn có của game thay cho hb-ic / hb-link cũng được. Có ít nhất một nút data-home thì KHÔNG hiện nút kéo.
 *    data-home (để trống)  bấm lần đầu hiện "Bấm lần nữa để về trang chủ", bấm lại trong 3 giây mới rời game: dùng ở màn đang chơi
 *    data-home="ngay"      bấm là về luôn: chỉ dùng ở menu và bảng kết thúc, nơi không mất ván đang dở
 *    Kiểu dáng: shared/css/home-btn.css
 * CÁCH 2 - nút KÉO được, chỉ cho game không còn chỗ trống:
 *    <script src="../home-btn.js?v=..." defer data-pos="tr" data-shape="tab" data-color="#3b82f6"></script>
 *  data-pos      vị trí khi màn dọc: tl tr bl br (góc), lt lb rt rb (cạnh trái/phải, phần trên/dưới), tc bc (giữa trên/dưới)
 *  data-pos-land vị trí khi màn ngang (bỏ trống thì dùng data-pos)
 *  data-shape    round | tab | chip | square | leaf  (mỗi game một kiểu cho hợp chủ đề)
 *  data-color    màu nền nút; data-ink màu biểu tượng
 *  data-x / data-y  dịch thêm theo px (dương là vào trong màn)
 * Bấm lần đầu nút mở ra "Về trang chủ?", bấm lần nữa trong 3 giây mới rời game, để không lỡ tay thoát giữa ván. */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me || window.__homeBtn) return;
  window.__homeBtn = true;
  var A = function (k, d) { var v = me.getAttribute('data-' + k); return v == null || v === '' ? d : v; };
  var POS = A('pos', 'tr'), POS_L = A('pos-land', POS), SHAPE = A('shape', 'round');
  var COLOR = A('color', 'rgba(15,23,42,.72)'), INK = A('ink', '#fff');
  var DX0 = +A('x', 0) || 0, DY0 = +A('y', 0) || 0;
  var HOME = new URL('../../', me.src).href;

  var css = '' +
    '.hb-home{position:fixed;z-index:2147483000;display:flex;align-items:center;gap:6px;height:34px;min-width:34px;padding:0 8px;' +
    'border:1.5px solid rgba(255,255,255,.5);background:var(--hb-c);color:var(--hb-i);font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
    'box-shadow:0 3px 10px rgba(0,0,0,.28);cursor:pointer;opacity:.82;-webkit-tap-highlight-color:transparent;touch-action:manipulation;' +
    'transition:opacity .2s,transform .15s,padding .2s;box-sizing:border-box;user-select:none;-webkit-user-select:none;touch-action:none}' +
    '.hb-home.hb-free{border-radius:14px !important;border:1.5px solid rgba(255,255,255,.5) !important;transform:none !important}' +
    '.hb-home.hb-drag{opacity:1;transition:none;transform:scale(1.08) !important}' +
    '.hb-home:hover,.hb-home.hb-armed{opacity:1}.hb-home:active{transform:scale(.93)}' +
    '.hb-home svg{width:18px;height:18px;flex:none;display:block}' +
    '.hb-home .hb-t{display:none;white-space:nowrap}.hb-home.hb-armed .hb-t{display:inline}' +
    '.hb-home.hb-chip .hb-t{display:inline;font-size:12px}' +
    '.hb-round{border-radius:50%;padding:0;width:34px;justify-content:center}.hb-round.hb-armed{border-radius:17px;width:auto;padding:0 10px}' +
    '.hb-square{border-radius:9px;justify-content:center}' +
    '.hb-chip{border-radius:17px;padding:0 11px 0 9px}' +
    '.hb-leaf{border-radius:16px 4px 16px 4px;justify-content:center}' +
    '.hb-tab{border-radius:0;justify-content:center;height:38px;padding:0 9px}' +
    '.hb-tab.hb-l{border-radius:0 12px 12px 0;border-left:0}.hb-tab.hb-r{border-radius:12px 0 0 12px;border-right:0}' +
    '.hb-tab.hb-t0{border-radius:0 0 12px 12px;border-top:0}.hb-tab.hb-b0{border-radius:12px 12px 0 0;border-bottom:0}' +
    '@media (prefers-reduced-motion:reduce){.hb-home{transition:none}}';

  /* Icon lấy từ kho icon dùng chung (icons/icons.js) cho đồng bộ với các nút khác; chưa có kho thì tự nạp, trong lúc chờ dùng hình nét cũ. */
  var ICONS_SRC = new URL('../../icons/icons.js?v=20261201d', me.src).href;
  function useGI(b) { var s = b.querySelector('svg'); if (window.GI && s) s.outerHTML = GI.svg('home'); }
  function needGI(b) {
    if (window.GI) return useGI(b);
    var t = document.querySelector('script[src*="icons/icons.js"]');
    if (!t) { t = document.createElement('script'); t.src = ICONS_SRC; document.head.appendChild(t); }
    t.addEventListener('load', function () { useGI(b); });
  }
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5"/></svg>';

  function place(b, force) {
    var land = window.innerWidth > window.innerHeight;
    var p = force || (land ? POS_L : POS);
    var st = b.style;
    st.top = st.bottom = st.left = st.right = st.transform = '';
    b.classList.remove('hb-l', 'hb-r', 'hb-t0', 'hb-b0');
    var tab = SHAPE === 'tab', g = tab ? 0 : 10;
    var DX = force ? 0 : DX0, DY = force ? 0 : DY0;
    var sT = 'env(safe-area-inset-top,0px)', sB = 'env(safe-area-inset-bottom,0px)';
    var sL = 'env(safe-area-inset-left,0px)', sR = 'env(safe-area-inset-right,0px)';
    var v = function (s, n) { return 'calc(' + s + ' + ' + n + 'px)'; };
    var h = p.charAt(0), k = p.charAt(1);
    if (p === 'tc' || p === 'bc') {
      st.left = '50%'; st.transform = 'translateX(-50%)';
      if (p === 'tc') { st.top = v(sT, g + DY); if (tab) b.classList.add('hb-t0'); }
      else { st.bottom = v(sB, g + DY); if (tab) b.classList.add('hb-b0'); }
    } else if (h === 'l' || h === 'r') {         // cạnh trái/phải: lt = trái, phía trên
      if (h === 'l') { st.left = v(sL, g + DX); if (tab) b.classList.add('hb-l'); }
      else { st.right = v(sR, g + DX); if (tab) b.classList.add('hb-r'); }
      if (k === 't') st.top = 'calc(28% + ' + DY + 'px)'; else st.bottom = 'calc(28% + ' + DY + 'px)';
    } else {                                     // góc: tl tr bl br
      if (h === 't') st.top = v(sT, (tab ? 0 : g) + DY); else st.bottom = v(sB, (tab ? 0 : g) + DY);
      if (k === 'l') st.left = v(sL, g + 4 + DX); else st.right = v(sR, g + 4 + DX);
      if (tab) b.classList.add(h === 't' ? 'hb-t0' : 'hb-b0');
    }
  }

  // Đếm số phần tử của game nằm dưới nút (chữ, nút, ô, hình có nền). Canvas không đếm được nên bỏ qua.
  function covered(b) {
    var r = b.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, seen = [];
    var x0 = r.left - 3, y0 = r.top - 3, w = r.width + 6, h = r.height + 6;
    for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) {
      var x = x0 + w * i / 4, y = y0 + h * j / 4;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      var list = document.elementsFromPoint(x, y);
      for (var k = 0; k < list.length; k++) {
        var e = list[k];
        if (e === b || b.contains(e) || e === document.documentElement || e === document.body || e.tagName === 'CANVAS') continue;
        var er = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if (er.width > W * 0.9 && er.height > H * 0.8) continue;
        if (cs.pointerEvents === 'none' || +cs.opacity < 0.05) continue;
        var own = false;
        for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.textContent.trim()) { own = true; break; }
        var bg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none';
        if (own || bg || /^(BUTTON|INPUT|IMG|SVG|SELECT|A|VIDEO)$/i.test(e.tagName)) { if (seen.indexOf(e) < 0) seen.push(e); }
        break;
      }
    }
    return seen.length;
  }
  var ORDER = ['tl', 'tr', 'bl', 'br', 'tc', 'bc', 'lb', 'rb', 'lt', 'rt'];
  // Nút đang đè lên thứ gì của game thì tìm chỗ trống khác, ưu tiên chỗ khai báo ban đầu.
  // Vị trí người chơi tự kéo: nhớ theo hướng màn hình, dạng tỉ lệ để dùng được ở mọi khổ.
  function skey() { return 'hb_pos_' + (window.innerWidth > window.innerHeight ? 'l' : 'p'); }
  function saved() { try { var v = JSON.parse(localStorage.getItem(skey()) || 'null'); return v && isFinite(v.fx) && isFinite(v.fy) ? v : null; } catch (e) { return null; } }
  function putFree(b, x, y) {
    var W = window.innerWidth, H = window.innerHeight, r = b.getBoundingClientRect();
    x = Math.max(0, Math.min(W - r.width, x)); y = Math.max(0, Math.min(H - r.height, y));
    var st = b.style;
    st.right = st.bottom = st.transform = ''; st.left = x + 'px'; st.top = y + 'px';
    b.classList.remove('hb-l', 'hb-r', 'hb-t0', 'hb-b0'); b.classList.add('hb-free');
    return [x, y, r.width, r.height];
  }
  function applySaved(b) {
    var v = saved(); if (!v) return false;
    var W = window.innerWidth, H = window.innerHeight, r = b.getBoundingClientRect();
    putFree(b, v.fx * Math.max(1, W - r.width), v.fy * Math.max(1, H - r.height));
    return true;
  }
  function avoid(b) {
    if (b.classList.contains('hb-armed') || b.classList.contains('hb-drag') || window.__hbNoAvoid) return;
    if (applySaved(b)) return;
    b.classList.remove('hb-free');
    place(b);
    if (!covered(b)) return;
    var land = window.innerWidth > window.innerHeight, best = null, bestN = 1e9, i, n;
    var first = land ? POS_L : POS, list = [first].concat(ORDER);
    for (i = 0; i < list.length; i++) {
      place(b, list[i]);
      n = covered(b);
      if (n < bestN) { bestN = n; best = list[i]; }
      if (!n) break;
    }
    place(b, best);
  }

  function goHome() {
    var go = function () { location.href = HOME; };
    if (typeof window.sceneTransition === 'function') { try { window.sceneTransition(go); return; } catch (err) {} }
    go();
  }

  // ---------- Nút cố định [data-home] ----------
  // Nghe ở document (pha capture) nên nút trong bảng game vẽ thêm sau bằng innerHTML cũng chạy.
  var armed = null, armT = null, tip = null;
  function dress(root) {
    var l = (root || document).querySelectorAll('[data-home]');
    for (var i = 0; i < l.length; i++) {
      var b = l[i];
      if (b.__hb) continue;
      b.__hb = true;
      b.setAttribute('data-no-scene', '');
      if (!b.querySelector('svg')) {
        b.insertAdjacentHTML('afterbegin', ICON);
        needGI(b);
      }
    }
  }
  function disarm() {
    clearTimeout(armT);
    if (armed) armed.classList.remove('hb-on');
    armed = null;
    if (tip) tip.classList.remove('on');
  }
  function arm(b) {
    disarm();
    armed = b; b.classList.add('hb-on');
    if (!tip) { tip = document.createElement('div'); tip.className = 'hb-tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
    tip.textContent = 'Bấm lần nữa để về trang chủ';
    var r = b.getBoundingClientRect(), t = tip.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    var x = Math.max(8, Math.min(W - t.width - 8, r.left + r.width / 2 - t.width / 2));
    var y = r.bottom + 8 + t.height > H ? r.top - t.height - 8 : r.bottom + 8;
    tip.style.left = x + 'px'; tip.style.top = Math.max(8, y) + 'px';
    tip.classList.add('on');
    armT = setTimeout(disarm, 3000);
  }
  function fixedBtn(e) { return e.target && e.target.closest ? e.target.closest('[data-home]') : null; }
  function initFixed() {
    // Chỉ chặn lần nhả tay của chính lần bấm vào nút: kéo từ bàn chơi rồi nhả trên nút thì game vẫn phải nhận được.
    var down = false;
    ['pointerdown', 'mousedown', 'touchstart'].forEach(function (ev) {
      document.addEventListener(ev, function (e) { down = !!fixedBtn(e); if (down) e.stopPropagation(); }, { capture: true, passive: true });
    });
    ['pointerup', 'mouseup', 'touchend'].forEach(function (ev) {
      document.addEventListener(ev, function (e) { if (down && fixedBtn(e)) e.stopPropagation(); }, { capture: true, passive: true });
    });
    document.addEventListener('click', function (e) {
      var b = fixedBtn(e);
      if (!b) { if (armed) disarm(); return; }
      e.stopPropagation(); e.preventDefault();
      if (b.getAttribute('data-home') === 'ngay' || armed === b) { disarm(); goHome(); } else arm(b);
    }, true);
    // Phím cách / Enter khi nút đang được chọn: không để game bắt phím này
    document.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && fixedBtn(e)) e.stopPropagation(); }, true);
    window.addEventListener('resize', disarm);
    dress();
    if (window.MutationObserver) new MutationObserver(function (m) {
      for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { dress(); return; }
    }).observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    if (document.querySelector('[data-home]')) { initFixed(); return; }
    if (document.querySelector('.hb-home')) return;
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'hb-home hb-' + SHAPE;
    b.setAttribute('data-no-scene', '');
    b.setAttribute('aria-label', 'Về trang chủ');
    b.title = 'Về trang chủ';
    b.style.setProperty('--hb-c', COLOR);
    b.style.setProperty('--hb-i', INK);
    b.innerHTML = ICON + '<span class="hb-t">' + (SHAPE === 'chip' ? 'Trang chủ' : 'Về trang chủ?') + '</span>';
    needGI(b);
    var t = null;
    var stop = function (e) { e.stopPropagation(); };
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (ev) {
      b.addEventListener(ev, stop, { passive: true });
    });
    var drag = null, moved = false, swallow = false;
    b.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button > 0) return;
      var r = b.getBoundingClientRect();
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, on: false };
      try { b.setPointerCapture(e.pointerId); } catch (err) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.on) {
        if (dx * dx + dy * dy < 49) return;
        drag.on = true; b.classList.add('hb-drag');
        b.classList.remove('hb-armed'); clearTimeout(t);
        if (SHAPE === 'chip') b.querySelector('.hb-t').textContent = 'Trang chủ';
      }
      e.preventDefault();
      putFree(b, drag.ox + dx, drag.oy + dy);
    });
    var endDrag = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var was = drag.on; drag = null;
      try { b.releasePointerCapture(e.pointerId); } catch (err) {}
      b.classList.remove('hb-drag');
      if (!was) return;
      swallow = true; setTimeout(function () { swallow = false; }, 350);
      var r = b.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
      try { localStorage.setItem(skey(), JSON.stringify({ fx: r.left / Math.max(1, W - r.width), fy: r.top / Math.max(1, H - r.height) })); } catch (err) {}
    };
    b.addEventListener('pointerup', endDrag);
    b.addEventListener('pointercancel', endDrag);
    b.addEventListener('click', function (e) {
      e.stopPropagation(); e.preventDefault();
      if (swallow) return;
      if (!b.classList.contains('hb-armed')) {
        b.classList.add('hb-armed');
        if (b.classList.contains('hb-free')) requestAnimationFrame(function () { var r = b.getBoundingClientRect(); putFree(b, r.left, r.top); });
        if (SHAPE === 'chip') b.querySelector('.hb-t').textContent = 'Về trang chủ?';
        clearTimeout(t);
        t = setTimeout(function () {
          b.classList.remove('hb-armed');
          if (SHAPE === 'chip') b.querySelector('.hb-t').textContent = 'Trang chủ';
        }, 3000);
        return;
      }
      clearTimeout(t);
      goHome();
    });
    document.body.appendChild(b);
    window.__hbPlace = function (p) { b.classList.remove('hb-free'); place(b, p); var r = b.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; };
    avoid(b);
    var again = function () { avoid(b); };
    setTimeout(again, 500); setTimeout(again, 1500);
    setInterval(again, 1500);
    window.addEventListener('resize', again);
    window.addEventListener('orientationchange', function () { setTimeout(again, 150); });
    document.addEventListener('click', function () { setTimeout(again, 350); }, true);
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
