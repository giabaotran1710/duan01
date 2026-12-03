/* Chuyển động dùng chung cho các game làm bằng DOM (bàn cờ, lưới ô).
 * Nạp: <script src="../motion.js"></script>
 * - Motion.slide(el, dx, dy)      : vật trượt từ vị trí cũ (lệch dx, dy px) về chỗ mới, dùng sau khi vẽ lại bàn.
 * - Motion.record(root, sel, key) + Motion.play(...) : kiểu FLIP, nhớ vị trí trước khi vẽ lại rồi cho mọi quân trượt tới chỗ mới.
 * - Motion.pop(el), Motion.squash(el, dx, dy), Motion.flip(el, delay), Motion.wave(list, origin, fn)
 * Chỉ dùng transform/opacity (Web Animations API). Máy bật "giảm chuyển động" thì bỏ trượt, chỉ giữ đổi trạng thái tức thì. */
(function () {
  'use strict';
  if (window.Motion) return;
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var EASE_OUT = 'cubic-bezier(.22,.9,.3,1)', SPRING = 'cubic-bezier(.34,1.56,.64,1)';
  function can(el) { return el && el.animate && !mq.matches; }

  // Cho vật thò ra khỏi ô đang overflow:hidden trong lúc trượt
  function lift(el) {
    var p = el.parentElement, old = p ? [p.style.overflow, p.style.zIndex] : null;
    if (p) { p.style.overflow = 'visible'; p.style.zIndex = '3'; }
    return function () { if (p) { p.style.overflow = old[0]; p.style.zIndex = old[1]; } };
  }

  function slide(el, dx, dy, o) {
    o = o || {};
    if (!can(el) || (!dx && !dy)) return null;
    var done = lift(el), base = o.base || '';
    var a = el.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) ' + base },
      { transform: 'translate(0,0) ' + base }
    ], { duration: o.ms || 110, easing: o.easing || EASE_OUT, delay: o.delay || 0, fill: 'backwards' });
    a.onfinish = a.oncancel = done;
    return a;
  }

  function record(root, sel, key) {
    var m = new Map();
    if (!root) return m;
    root.querySelectorAll(sel).forEach(function (el) {
      var k = key(el); if (k != null) m.set(k, el.getBoundingClientRect());
    });
    return m;
  }
  function play(root, sel, key, before, o) {
    o = o || {};
    if (!root || !before || mq.matches) return;
    root.querySelectorAll(sel).forEach(function (el) {
      var k = key(el), r0 = k != null && before.get(k);
      if (!r0) return;
      var r1 = el.getBoundingClientRect();
      var dx = r0.left - r1.left, dy = r0.top - r1.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      slide(el, dx, dy, { ms: o.ms || 200, easing: o.easing });
    });
  }

  function pop(el, o) {
    o = o || {};
    if (!can(el)) return null;
    var s = o.scale || 1.18;
    return el.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + s + ')', offset: .4 }, { transform: 'scale(1)' }],
      { duration: o.ms || 260, easing: 'ease-out', delay: o.delay || 0 });
  }

  // Nén theo hướng đi (dx, dy là -1..1): ngắn lại theo hướng chạy, phình ngang
  function squash(el, dx, dy, o) {
    o = o || {};
    if (!can(el)) return null;
    var k = o.k || .16, sx = 1 + (dy ? k : -k), sy = 1 + (dx ? k : -k);
    if (!dx && !dy) { sx = 1 + k; sy = 1 - k; }
    return el.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(' + sx + ',' + sy + ')', offset: .35 }, { transform: 'scale(1,1)' }],
      { duration: o.ms || 180, easing: 'ease-out', delay: o.delay || 0 });
  }

  // Lật quân (đổi màu ở giữa lúc lật): onMid gọi khi quân đứng cạnh
  function flip(el, delay, onMid, o) {
    o = o || {};
    if (!can(el)) { if (onMid) onMid(); return null; }
    var ms = o.ms || 320;
    if (onMid) setTimeout(onMid, (delay || 0) + ms / 2);
    return el.animate([
      { transform: 'rotateY(0) scale(1)' },
      { transform: 'rotateY(90deg) scale(1.12)', offset: .5 },
      { transform: 'rotateY(0) scale(1)' }
    ], { duration: ms, easing: 'ease-in-out', delay: delay || 0, fill: 'backwards' });
  }

  // Lan theo khoảng cách từ điểm gốc: list = [{el, r, c}], origin = {r, c}
  function wave(list, origin, fn, step) {
    step = step == null ? 28 : step;
    list.forEach(function (it) {
      var d = Math.max(Math.abs(it.r - origin.r), Math.abs(it.c - origin.c));
      fn(it.el, mq.matches ? 0 : d * step, d);
    });
  }

  window.Motion = {
    get reduced() { return mq.matches; },
    EASE_OUT: EASE_OUT, SPRING: SPRING,
    slide: slide, record: record, play: play, pop: pop, squash: squash, flip: flip, wave: wave
  };
})();
