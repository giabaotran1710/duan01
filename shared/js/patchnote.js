// Patch Note trên trang chủ: đọc patchnote.txt (sửa trực tiếp trên GitHub), hiển thị thành bảng thông báo.
// - Có bản mới: sau intro hiện dải báo nhỏ ở đáy (mỗi bản 1 lần, theo @hienthi trong file); bấm Xem hoặc nút góc trên phải để đọc đầy đủ.
// - Chỉ hỗ trợ một tập Markdown nhỏ; mọi HTML trong file đều bị escape.
(function () {
  'use strict';

  var FILE = 'patchnote.txt';
  var SEEN_KEY = 'patchnote:seen';

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Băm nội dung hiển thị (bỏ ghi chú) để biết đã có bản mới chưa
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }

  function safeUrl(u) {
    // Chỉ cho http(s), mailto và đường dẫn tương đối; chặn javascript:, data:, ...
    if (/^(https?:\/\/|mailto:|\/|\.\/|\.\.\/|#)/i.test(u)) return u;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) return u;
    return null;
  }

  function inline(raw) {
    var keep = [];
    function hold(html) { keep.push(html); return '\u0000' + (keep.length - 1) + '\u0000'; }
    var s = esc(raw);
    s = s.replace(/`([^`]+)`/g, function (_, c) { return hold('<code>' + c + '</code>'); });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
      var url = safeUrl(u.replace(/&amp;/g, '&'));
      if (!url) return t;
      var ext = /^https?:/i.test(url);
      return hold('<a href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + t + '</a>');
    });
    s = s.replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]'"]/g, function (u) {
      return hold('<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + '</a>');
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/~~([^~]+)~~/g, '<s>$1</s>');
    s = s.replace(/(^|[^*\w])\*([^*\s](?:[^*]*[^*\s])?)\*(?![*\w])/g, '$1<em>$2</em>');
    return s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return keep[+i]; });
  }

  function parse(text) {
    var lines = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
    var mode = 'motlan', body = [], html = '';
    var para = [], quote = [], lists = [];

    lines.forEach(function (ln) {
      if (/^\s*\/\//.test(ln)) return;
      var d = /^\s*@hienthi\s*:\s*(\S+)/i.exec(ln);
      if (d) { mode = d[1].toLowerCase(); return; }
      body.push(ln);
    });

    function flushPara() {
      if (para.length) html += '<p>' + para.join('<br>') + '</p>';
      para = [];
    }
    function flushQuote() {
      if (quote.length) html += '<blockquote>' + quote.join('<br>') + '</blockquote>';
      quote = [];
    }
    function closeLists(toIndent) {
      while (lists.length && lists[lists.length - 1].indent > toIndent) {
        html += '</li></' + lists.pop().tag + '>';
      }
    }
    function flushAll() { flushPara(); flushQuote(); closeLists(-1); }

    body.forEach(function (ln) {
      var line = ln.replace(/\t/g, '  ');
      var m;
      if (!line.trim()) { flushAll(); return; }

      if ((m = /^\s*(#{1,3})\s+(.*)$/.exec(line))) {
        flushAll();
        var lv = m[1].length + 1;
        html += '<h' + lv + '>' + inline(m[2]) + '</h' + lv + '>';
        return;
      }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flushAll(); html += '<hr>'; return; }
      if ((m = /^\s*>\s?(.*)$/.exec(line))) {
        flushPara(); closeLists(-1);
        quote.push(inline(m[1]));
        return;
      }
      if ((m = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(line))) {
        flushPara(); flushQuote();
        var indent = m[1].length, tag = /\d/.test(m[2]) ? 'ol' : 'ul';
        closeLists(indent);
        var top = lists[lists.length - 1];
        if (top && top.indent === indent && top.tag !== tag) { html += '</li></' + lists.pop().tag + '>'; top = lists[lists.length - 1]; }
        if (!top || indent > top.indent) {
          lists.push({ tag: tag, indent: indent });
          html += '<' + tag + '><li>';
        } else {
          html += '</li><li>';
        }
        html += inline(m[3]);
        return;
      }
      if (lists.length && /^\s+\S/.test(line)) { html += '<br>' + inline(line.trim()); return; }
      flushQuote(); closeLists(-1);
      para.push(inline(line.trim()));
    });
    flushAll();

    var visible = body.join('\n').trim();
    var ups = structure(body);
    return { mode: mode, html: html, ups: ups, renames: findRenames(ups), empty: !visible, id: hash(visible) };
  }

  // Tách file thành từng bản cập nhật (# ...) → mục (### ...) → game (## ...) → dòng (- ...)
  function structure(body) {
    var ups = [], u = null, sec = null, g = null, m;
    function target() { return g ? g.lines : sec.items; }
    body.forEach(function (ln) {
      var line = ln.replace(/\t/g, '  ');
      if (!line.trim() || /^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) return;
      if ((m = /^\s*#\s+(.*)$/.exec(line))) { u = { title: m[1].trim(), secs: [] }; ups.push(u); sec = g = null; return; }
      if (!u) { u = { title: '', secs: [] }; ups.push(u); }
      if ((m = /^\s*###\s+(.*)$/.exec(line))) { sec = { title: m[1].trim(), items: [], games: [] }; u.secs.push(sec); g = null; return; }
      if (!sec) { sec = { title: '', items: [], games: [] }; u.secs.push(sec); }
      if ((m = /^\s*##\s+(.*)$/.exec(line))) { g = { name: m[1].trim(), lines: [], note: '' }; sec.games.push(g); return; }
      if ((m = /^\s*>\s?(.*)$/.exec(line))) { if (g && !g.note) g.note = m[1]; else target().push({ t: m[1], q: 1 }); return; }
      if ((m = /^(\s*)(?:[-*+]|\d+[.)])\s+(.*)$/.exec(line))) {
        var arr = target();
        if (m[1].length && arr.length) arr[arr.length - 1].sub.push(m[2]); else arr.push({ t: m[2], sub: [] });
        return;
      }
      target().push({ t: line.trim(), sub: [], p: 1 });
    });
    return ups;
  }

  // Nhãn màu theo động từ đầu dòng. Dòng không mở bằng động từ thì đoán theo nội dung;
  // trong thẻ game ra mắt, dòng giới thiệu không khớp gì mang nhãn GIỚI THIỆU.
  var W = '(?=[\\s,.:]|$)';
  var T = { fix: [/./, 'fix', 'SỬA'], bal: [/./, 'bal', 'CÂN BẰNG'], opt: [/./, 'opt', 'TỐI ƯU'], del: [/./, 'del', 'BỎ'],
    add: [/./, 'add', 'MỚI'], chg: [/./, 'chg', 'ĐỔI'], note: [/./, 'note', 'LƯU Ý'], intro: [/./, 'intro', 'GIỚI THIỆU'] };
  var VERBS = [[new RegExp('^Sửa', 'i'), 'fix'],
    [new RegExp('^(Cân bằng|Tăng|Giảm|Độ khó|Nâng cao|Điều chỉnh|Giới hạn|Hạ)' + W, 'i'), 'bal'],
    [new RegExp('^(Tối ưu|Tinh giản)', 'i'), 'opt'],
    [new RegExp('^(Xoá|Xóa|Bỏ|Gỡ|Loại bỏ|Ẩn)' + W, 'i'), 'del'],
    [new RegExp('^(Thêm|Có|Bổ sung|Mở rộng|Cập nhật thêm|Ra mắt|Mở)' + W, 'i'), 'add'],
    [new RegExp('^(Thay đổi|Thay thế|Đổi|Sắp xếp|Chỉnh|Nâng cấp|Làm lại|Làm mới|Vẽ lại|Đồng bộ|Chia|Gộp|Chuyển|Viết lại)' + W, 'i'), 'chg']];
  var GUESS = [[/thử nghiệm|chưa hoàn thiện/i, 'note'], [/(tăng|giảm) từ|→|khó hơn|dễ hơn|hao dần|cân bằng/i, 'bal'],
    [/nhạy hơn|mượt|chính xác hơn|nhanh hơn|gọn|ngắn hơn|cụ thể hơn|rõ hơn/i, 'opt'],
    [/thêm|mới|đã có|có thể|được|biết /i, 'add']];
  function verb(t, launch) {
    var x = t.replace(/^[`*_]+/, ''), i;
    for (i = 0; i < VERBS.length; i++) if (VERBS[i][0].test(x)) return T[VERBS[i][1]];
    if (launch) return T.intro;
    for (i = 0; i < GUESS.length; i++) if (GUESS[i][0].test(x)) return T[GUESS[i][1]];
    return T.chg;
  }
  function lineHTML(it, launch) {
    if (it.q) return '<p class="pn-q">' + inline(it.t) + '</p>';
    var v = verb(it.t, launch === true);
    return '<div class="pn-ln"><em class="pn-v pn-' + v[1] + '">' + v[2] + '</em>' +
      '<span>' + inline(it.t) + (it.sub.length ? '<ul>' + it.sub.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</ul>' : '') + '</span></div>';
  }
  // Tên game → icon trên trang chủ (nếu có)
  function key(t) { return String(t).normalize('NFC').toLowerCase().replace(/[\s!?.:'’-]+/g, ''); }
  function gameOf(name) {
    var n = key(name), list = window.HOME_GAMES || [];
    if (n === 'trangchủ') return { home: true };
    for (var i = 0; i < list.length; i++) {
      if (key(list[i].name) !== n) continue;
      var b = document.getElementById(list[i].id);
      return b ? { id: list[i].id, ico: b.outerHTML, diff: list[i].diff } : null;
    }
    return null;
  }
  function icoHTML(name, g, small) {
    if (g && g.home) return '<span class="pn-ico pn-ico-g' + (small ? ' pn-sm' : '') + '" aria-hidden="true">🏠</span>';
    if (g) return '<span class="h-ico pn-ico' + (small ? ' pn-sm' : '') + '">' + g.ico + '</span>';
    var hue = 0; for (var i = 0; i < name.length; i++) hue = (hue * 31 + name.charCodeAt(i)) % 360;
    return '<span class="pn-ico pn-ico-l' + (small ? ' pn-sm' : '') + '" style="--hue:' + hue + '">' + esc(Array.from(name.trim())[0] || '?') + '</span>';
  }
  // "Game A, Game B và Game C" → danh sách tên
  function splitNames(name) { return name.split(/\s*,\s*|\s+và\s+/).filter(Boolean); }
  // Game đã đổi tên: đọc các dòng "**A** ... đổi tên thành **B**" trong chính patchnote, rồi các bản cập nhật
  // CŨ HƠN ngày đổi tên hiện tên mới (và icon của game hiện tại). Bản cùng ngày hoặc mới hơn giữ nguyên tên.
  function dateOf(t) { var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(t || ''); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null; }
  function findRenames(ups) {
    // "**A** ... đổi tên thành **B**" hoặc "Đổi tên **A** ... thành **B**"
    var out = [], re = /\*\*([^*]+)\*\*[^*]*?(?:thành|sang) \*\*([^*]+)\*\*/i;
    ups.forEach(function (u) {
      var d = dateOf(u.title); if (d === null) return;
      function scan(its) { its.forEach(function (it) { var m = /đổi tên/i.test(it.t || '') && re.exec(it.t); if (m) out.push({ from: key(m[1]), to: m[2].trim(), d: d }); }); }
      u.secs.forEach(function (s) { scan(s.items); s.games.forEach(function (g) { scan(g.lines); }); });
    });
    return out.sort(function (a, b) { return a.d - b.d; });
  }
  function nowName(name, d, renames) {
    return name.split(/\s*,\s*/).map(function (part) {
      var n = part;
      renames.forEach(function (r) { if (r.d > d && key(n) === r.from) n = r.to; });
      return n;
    }).join(', ');
  }
  function dayOf(t) { var m = /(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/.exec(t); return m ? { d: m[1], m: +m[2], full: m[0] } : null; }
  function launchHTML(g, more) {
    var gm = gameOf(g.name), goal = '', diff = '', genres = [], rest = [];
    g.lines.forEach(function (it) {
      var m;
      if ((m = /^Mục tiêu\s*:\s*(.*)$/i.exec(it.t))) goal = m[1];
      else if ((m = /^Độ khó\s*:\s*(.*)$/i.exec(it.t))) { var v = m[1].replace(/[`.\s]/g, ''); diff = /^\d/.test(v) ? 'Độ khó ' + v.replace(/\/?5?$/, '') + '/5' : m[1].replace(/[`.]/g, '').trim(); }
      else if ((m = /^Thể loại\s*:\s*(.*)$/i.exec(it.t))) genres = m[1].replace(/[`.]/g, '').split(/\s*,\s*/).filter(Boolean);
      else rest.push(it);
    });
    if (!diff && gm && gm.diff) diff = gm.diff === 'chill' ? 'Thư giãn' : 'Độ khó ' + (parseInt(gm.diff, 10) || '?') + '/5';
    var gone = !gm || gm.home;
    return '<div class="pn-launch' + (gone ? ' pn-gone' : '') + '">' + (gm && gm.ico ? '<span class="pn-lbg" aria-hidden="true">' + gm.ico + '</span>' : '') + icoHTML(g.name, gm) +
      '<div class="pn-ltxt"><span class="pn-ltag">' + (gone ? 'Ra mắt · đã gỡ khỏi trang' : 'Game mới ra mắt') + '</span><h3>' + inline(g.name) + '</h3>' + (goal ? '<p>' + inline(goal) + '</p>' : '') +
      ((diff || genres.length) ? '<div class="pn-chips">' + (diff ? '<span class="pn-dl">' + esc(diff) + '</span>' : '') + genres.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
      rest.map(function (it) { return lineHTML(it, true); }).join('') +
      (more && more.length ? '<div class="pn-also">' + more.map(function (it) { return lineHTML(it); }).join('') + '</div>' : '') +
      (gm && gm.id ? '<button type="button" class="pn-play" data-id="' + gm.id + '">▶ Chơi ngay</button>' : '') + '</div></div>';
  }
  // Mục đặc biệt (### ĐỔI TÊN, MINI-GAME, BẢNG XẾP HẠNG, ⏳ THỬ NGHIỆM...): icon riêng, tên viết hoa chữ đầu
  function secMeta(title) {
    var t = title.replace(/^[^\wÀ-ỹ]+/, '').trim(), lead = title.slice(0, title.length - title.replace(/^[^\wÀ-ỹ]+/, '').length).trim();
    var ico = lead || (/đổi tên/i.test(t) ? '✏️' : /mini/i.test(t) ? '🎲' : /xếp hạng/i.test(t) ? '🏆' : /thử nghiệm/i.test(t) ? '⏳' : /giao diện/i.test(t) ? '🎨' : '📌');
    t = t.toLowerCase(); return { ico: ico, name: t.charAt(0).toUpperCase() + t.slice(1) };
  }
  function cardHTML(name, sub, lines, gen) {
    var ico, title = inline(name), extra = '';
    if (gen) { ico = '<span class="pn-ico pn-ico-g" aria-hidden="true">' + gen + '</span>'; }
    else {
      var gm = gameOf(name), parts = gm ? [] : splitNames(name);
      if (!gm && parts.length > 1 && parts.length <= 3) {
        ico = '<span class="pn-stack">' + parts.map(function (x) { return icoHTML(x, gameOf(x)); }).join('') + '</span>';
      } else if (!gm && parts.length > 3) {
        // nhiều game chung một mục: tiêu đề là dòng chú thích, bên dưới là hàng icon + tên từng game
        var found = parts.map(function (x) { return [x, gameOf(x)]; });
        ico = '<span class="pn-ico pn-ico-g pn-multi" aria-hidden="true">' + parts.length + '</span>';
        title = sub ? inline(sub) : (lines.length ? 'Nhiều trò chơi' : 'Cập nhật cho nhiều trò chơi');
        sub = parts.length + ' trò chơi';
        extra = '<div class="pn-games">' + found.map(function (x) { return '<span>' + icoHTML(x[0], x[1], true) + esc(x[0]) + '</span>'; }).join('') + '</div>';
      } else ico = icoHTML(name, gm);
    }
    return '<div class="pn-cardx"><div class="pn-ctop">' + ico +
      '<div><b>' + title + '</b>' + (sub ? '<small>' + inline(sub) + '</small>' : '') + '</div></div>' + extra + lines.map(function (it) { return lineHTML(it); }).join('') + '</div>';
  }
  function updateHTML(u, i) {
    var d = dateOf(u.title), rn = d === null ? [] : (note.renames || []);
    var nm = function (g) { return rn.length ? nowName(g.name, d, rn) : g.name; };
    // game vừa ra mắt mà cùng ngày có thêm mục cập nhật riêng → gộp vào thẻ ra mắt
    var launched = {}, merged = {};
    u.secs.forEach(function (s) { if (/RA MẮT/i.test(s.title)) s.games.forEach(function (g) { launched[key(nm(g))] = []; }); });
    u.secs.forEach(function (s) { if (!/RA MẮT/i.test(s.title)) s.games.forEach(function (g) { var k = key(nm(g)); if (launched[k] && !g.note) { launched[k] = launched[k].concat(g.lines); merged[k] = 1; } }); });
    var h = '<section class="pn-up" data-i="' + i + '"><h3 class="pn-date">' + (i === 0 ? 'Mới nhất · ' : '') + esc(u.title.replace(/^Bản cập nhật\s*/i, '') || 'Cập nhật') + '</h3>';
    u.secs.forEach(function (s) {
      var launch = /RA MẮT/i.test(s.title) && !/MINI/i.test(s.title), gen = /CHUNG/i.test(s.title) || !s.title;
      if (s.items.length) {
        if (gen) h += cardHTML('Trang chủ và cả trang', 'Cập nhật chung', s.items, '🏠');
        else { var mt = secMeta(s.title); h += cardHTML(mt.name, '', s.items, mt.ico); }
      }
      s.games.forEach(function (g) {
        var name = nm(g), k = key(name), gg = { name: name, note: g.note, lines: g.lines };
        if (launch) h += launchHTML(gg, launched[k]);
        else if (!merged[k] || g.note) h += cardHTML(gg.name, gg.note, gg.lines);
      });
    });
    return h + '</section>';
  }
  var STEP = 6, shown = 0;
  function renderBody() {
    var bd = overlay && overlay.querySelector('#pn-body'), days = overlay && overlay.querySelector('#pn-days');
    if (!bd) return;
    var ups = note.ups || [];
    if (!ups.length || !ups.some(function (u) { return u.title; })) { bd.innerHTML = note.html; bd.classList.add('pn-plain'); if (days) days.hidden = true; return; }
    shown = Math.min(ups.length, STEP);
    bd.innerHTML = ups.slice(0, shown).map(updateHTML).join('') + moreBtn();
    var sub = overlay.querySelector('#pn-sub'); if (sub) sub.textContent = 'Bản cập nhật gần nhất: ' + (dayOf(ups[0].title) || { full: ups[0].title }).full;
    if (days) days.innerHTML = ups.map(dayChip).join('');
    watchIcons();
  }
  // Icon trong bảng chuyển động như ngoài trang chủ, nhưng chỉ khi đang nằm trong khung nhìn
  var icoIO = null;
  function watchIcons() {
    var bd = overlay && overlay.querySelector('#pn-body');
    if (!bd || !('IntersectionObserver' in window)) return;
    if (!icoIO || icoIO.root !== bd) {
      if (icoIO) icoIO.disconnect();
      icoIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('pn-zz', !e.isIntersecting); }); }, { root: bd, rootMargin: '120px 0px' });
    }
    bd.querySelectorAll('.pn-ico:not(.pn-w)').forEach(function (el) { el.classList.add('pn-w', 'pn-zz'); icoIO.observe(el); });
  }
  function moreBtn() { return shown < (note.ups || []).length ? '<button type="button" class="pn-more">Xem các bản cũ hơn</button>' : ''; }
  function dayChip(u, i) {
    var d = dayOf(u.title), launch = u.secs.some(function (s) { return /RA MẮT/i.test(s.title) && s.games.length; });
    return '<button type="button" class="pn-day' + (i === 0 ? ' on' : '') + '" data-i="' + i + '" aria-label="' + esc(u.title) + '">' +
      (d ? '<b>' + d.d + '</b>Th ' + d.m : '<b>' + (i + 1) + '</b>') + (launch ? '<i title="Có game mới"></i>' : '') + '</button>';
  }
  function showMore(upTo) {
    var bd = overlay.querySelector('#pn-body'), ups = note.ups, from = shown;
    shown = Math.min(ups.length, Math.max(upTo + 1, shown + STEP));
    var old = bd.querySelector('.pn-more'); if (old) old.remove();
    bd.insertAdjacentHTML('beforeend', ups.slice(from, shown).map(function (u, k) { return updateHTML(u, from + k); }).join('') + moreBtn());
    watchIcons();
  }
  function goDay(i) {
    if (i >= shown) showMore(i);
    var bd = overlay.querySelector('#pn-body'), sec = bd.querySelector('.pn-up[data-i="' + i + '"]');
    setDay(i);
    if (sec) { lockDay = Date.now() + 700; bd.scrollTo({ top: sec.offsetTop - 4, behavior: 'smooth' }); }
  }
  // Chip ngày sáng theo bản đang đọc khi cuộn, và tự trượt vào tầm nhìn
  var lockDay = 0, curDay = 0, dayRaf = 0;
  function setDay(i) {
    if (!overlay) return;
    curDay = i;
    var on = null;
    overlay.querySelectorAll('.pn-day').forEach(function (b) { var y = +b.dataset.i === i; b.classList.toggle('on', y); if (y) on = b; });
    var bar = overlay.querySelector('#pn-days');
    if (on && bar) { var l = on.offsetLeft - bar.offsetLeft, r = l + on.offsetWidth; if (l < bar.scrollLeft + 20 || r > bar.scrollLeft + bar.clientWidth - 20) bar.scrollTo({ left: l - bar.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' }); }
  }
  function onBodyScroll() {
    if (dayRaf) return;
    dayRaf = requestAnimationFrame(function () {
      dayRaf = 0;
      if (!overlay || Date.now() < lockDay) return;
      var bd = overlay.querySelector('#pn-body'), secs = bd.querySelectorAll('.pn-up'), top = bd.scrollTop + 40, i = 0;
      for (var k = 0; k < secs.length; k++) { if (secs[k].offsetTop <= top) i = +secs[k].dataset.i; else break; }
      if (i !== curDay) setDay(i);
    });
  }

  var CSS = '' +
    '#pn-btn{position:fixed;top:calc(24px + env(safe-area-inset-top,0px));right:calc(24px + env(safe-area-inset-right,0px));z-index:1000;' +
      'width:50px;height:50px;border-radius:10px;border:5px solid rgba(255,255,255,.15);background:rgba(20,25,40,.75);' +
      '-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);color:#fff;font-size:19px;cursor:pointer;display:flex;' +
      'align-items:center;justify-content:center;box-shadow:0 8px 32px rgba(0,0,0,.4);transition:transform .2s,background .2s;padding:0}' +
    '#pn-btn[hidden]{display:none}#pn-btn:hover{transform:scale(1.06);background:rgba(40,50,80,.85)}#pn-btn:active{transform:scale(.92)}' +
    '#pn-btn .pn-dot{position:absolute;top:-7px;right:-7px;width:12px;height:12px;border-radius:50%;background:#ff4d6d;' +
      'box-shadow:0 0 0 3px rgba(10,14,23,.9);animation:pnPulse 1.6s ease-in-out infinite}' +
    '@keyframes pnPulse{50%{transform:scale(1.35);opacity:.7}}' +
    '#pn-overlay{position:fixed;inset:0;z-index:9000;display:flex;align-items:flex-end;justify-content:center;background:rgba(4,6,12,.66);opacity:0;transition:opacity .25s ease}' +
    '#pn-overlay.pn-open{opacity:1}' +
    '#pn-card{position:relative;width:100%;max-width:560px;height:calc(100% - 40px - env(safe-area-inset-top,0px));display:flex;flex-direction:column;color:#e8ecf6;background:#0b0e17;border:1px solid rgba(255,255,255,.1);border-bottom:0;border-radius:22px 22px 0 0;box-shadow:0 -20px 60px rgba(0,0,0,.5);transform:translateY(40px);transition:transform .3s cubic-bezier(.2,.8,.2,1);overflow:hidden;font-family:"Be Vietnam Pro","Quicksand",system-ui,sans-serif}' +
    '.pn-open #pn-card{transform:none}' +
    '@media (min-width:600px) and (min-height:560px){#pn-overlay{align-items:center}#pn-card{height:min(780px,calc(100% - 48px));border-radius:22px;border-bottom:1px solid rgba(255,255,255,.1)}#pn-head .pn-grab{display:none}}' +
    '#pn-head{position:relative;padding:16px 60px 0 20px}' +
    '#pn-head .pn-grab{position:absolute;left:50%;top:7px;width:40px;height:4px;border-radius:4px;background:rgba(255,255,255,.2);transform:translateX(-50%)}' +
    '#pn-title{margin:6px 0 2px;font:800 24px/1.2 "Be Vietnam Pro",sans-serif;color:#fff}' +
    '#pn-sub{margin:0;font-size:12.5px;color:#8a93ab}' +
    '#pn-x{position:absolute;right:14px;top:16px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#cfd6e6;font-size:20px;line-height:1;cursor:pointer}' +
    '#pn-x:hover{background:rgba(255,255,255,.16);color:#fff}' +
    '#pn-days{flex:none;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:12px 20px;border-bottom:1px solid rgba(255,255,255,.07)}' +
    '@media (hover:hover){#pn-days{-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)}}' +
    '#pn-days::-webkit-scrollbar{display:none}#pn-days[hidden]{display:none}' +
    '.pn-day{flex:none;position:relative;width:52px;padding:6px 0;border:0;border-radius:14px;background:rgba(255,255,255,.05);color:#8a93ab;font:600 11px "Be Vietnam Pro",sans-serif;cursor:pointer;text-align:center}' +
    '.pn-day b{display:block;font:800 19px/1.2 "Be Vietnam Pro",sans-serif;color:#dfe3ee}' +
    '.pn-day.on{background:#f2c14e;color:#3a2a00}.pn-day.on b{color:#2a1d00}' +
    '.pn-day i{display:block;width:5px;height:5px;border-radius:5px;background:#ff5d8f;margin:3px auto 0}' +
    '#pn-body{flex:1;position:relative;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 16px calc(24px + env(safe-area-inset-bottom,0px));font-size:14px;line-height:1.5;word-wrap:break-word}' +
    '#pn-body .pn-zz,#pn-body .pn-zz *{animation-play-state:paused!important}.pn-lbg,.pn-lbg *{animation:none!important}' +
    '.pn-up{margin:14px 0;padding:2px 14px 6px;border-radius:18px;background:#131826;border:1px solid rgba(255,255,255,.06)}' +
    '.pn-date{display:flex;align-items:center;gap:8px;margin:12px 0 8px;font:800 12px "Be Vietnam Pro",sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#8a93ab}' +
    '.pn-date::after{content:"";flex:1;height:1px;background:rgba(255,255,255,.08)}' +
    '.pn-cardx{padding:12px 0 8px;border-top:1px solid rgba(255,255,255,.07)}' +
    '.pn-date+.pn-cardx{border-top:0;padding-top:4px}' +
    '.pn-ctop{display:flex;align-items:center;gap:10px;margin-bottom:6px}' +
    '.pn-ctop b{display:block;font:800 15.5px/1.25 "Be Vietnam Pro",sans-serif;color:#fff}' +
    '.pn-ctop small{display:block;font-size:11.5px;font-weight:600;color:#f2c14e}' +
    '.pn-ico{flex:none;width:44px;height:44px;border-radius:12px;overflow:hidden;display:grid;place-items:center}' +
    '.pn-ico>.util-btn{zoom:.846;pointer-events:none;margin:0;transform:none!important;border-radius:13px}' +
    '.pn-stack{flex:none;display:flex}.pn-stack .pn-ico{box-shadow:0 0 0 2px #131826}.pn-stack .pn-ico+.pn-ico{margin-left:-22px}' +
    '.pn-ico-l{background:hsl(var(--hue) 45% 32%);color:#fff;font:800 20px "Be Vietnam Pro",sans-serif}' +
    '.pn-ico-g{background:#f2c14e;font-size:20px}' +
    '.pn-multi{background:#2a3352;color:#f2c14e;font:800 17px "Be Vietnam Pro",sans-serif}' +
    '.pn-games{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 8px}' +
    '.pn-games>span{display:inline-flex;align-items:center;gap:6px;padding:3px 9px 3px 3px;border-radius:99px;background:rgba(255,255,255,.06);font-size:12px;font-weight:600;color:#dfe3ee}' +
    '.pn-ico.pn-sm{width:22px;height:22px;border-radius:7px;font-size:11px}.pn-ico.pn-sm>.util-btn{zoom:.4231!important}' +
    '.pn-also{margin-top:8px;padding-top:6px;border-top:1px dashed rgba(255,255,255,.12)}' +
    '.pn-gone>.pn-ico{filter:grayscale(.6);opacity:.75}.pn-gone .pn-ltag{color:#8a93ab}' +
    '.pn-note{background:#4a4220;color:#f5d76e}.pn-intro{background:#2c2f45;color:#c7cdf0}' +
    '.pn-ln{display:flex;gap:8px;align-items:flex-start;margin:5px 0;color:#d6dbe8;font-size:13.5px;line-height:1.45}' +
    '.pn-ln ul{margin:3px 0 0;padding-left:16px;color:#b8bfd0}' +
    '.pn-v{flex:none;min-width:30px;margin-top:2px;padding:4px 6px;border-radius:6px;font:800 9.5px/1 "Be Vietnam Pro",sans-serif;font-style:normal;letter-spacing:.5px;text-align:center}' +
    '.pn-add{background:#1f4d33;color:#7cf0a8}.pn-fix{background:#5a1f26;color:#ff9aa6}.pn-chg{background:#1f3557;color:#8cc0ff}.pn-opt{background:#3d2a5c;color:#c9a6ff}.pn-del{background:#3a3f4d;color:#c5cbdb}.pn-bal{background:#5a3a14;color:#ffc27a}' +
    '.pn-dotv{min-width:0;width:6px;height:6px;padding:0;margin:7px 12px 0;border-radius:6px;background:#4a5470}' +
    '.pn-q{margin:4px 0 6px;padding:0 0 0 10px;border-left:2px solid rgba(255,255,255,.18);font-size:12.5px;font-style:italic;color:#a9b2c7}' +
    '.pn-launch{position:relative;display:flex;gap:14px;align-items:center;padding:16px;margin:8px 0 6px;border-radius:16px;overflow:hidden;background:#1a2032}' +
    '.pn-launch>*{position:relative}' +
    '.pn-lbg{position:absolute!important;inset:0;display:grid;place-items:center;transform:scale(4);filter:blur(18px) saturate(1.5);opacity:.5;pointer-events:none}' +
    '.pn-lbg>.util-btn{pointer-events:none}' +
    '.pn-launch>.pn-ico{width:88px;height:88px;border-radius:22px;align-self:flex-start;box-shadow:0 10px 26px rgba(0,0,0,.45)}' +
    '.pn-launch>.pn-ico>.util-btn{zoom:1.6923}' +
    '.pn-ltxt{flex:1;min-width:0}' +
    '.pn-ltag{font:800 10.5px "Be Vietnam Pro",sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#f2c14e}' +
    '.pn-ltxt h3{margin:2px 0 4px;font:800 22px/1.15 "Be Vietnam Pro",sans-serif;color:#fff}' +
    '.pn-ltxt p{margin:0 0 8px;font-size:12.5px;line-height:1.4;color:#dfe3ee}' +
    '.pn-chips{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-bottom:4px}' +
    '.pn-chips span{padding:3px 8px;border-radius:99px;background:rgba(255,255,255,.12);color:#fff;font-size:10.5px;font-weight:700}' +
    '.pn-chips .pn-dl{background:rgba(63,207,116,.18);color:#7cf0a8}' +
    '.pn-bars i{width:10px;height:4px;border-radius:2px;background:rgba(255,255,255,.2)}.pn-bars i.on{background:#3fcf74}' +
    '.pn-play{margin-top:10px;padding:8px 16px;border:0;border-radius:99px;background:#fff;color:#0b0e17;font:800 13px "Be Vietnam Pro",sans-serif;cursor:pointer}' +
    '.pn-play:active{transform:scale(.95)}' +
    '.pn-more{display:block;margin:14px auto 4px;padding:10px 18px;border:1px solid rgba(255,255,255,.14);border-radius:99px;background:rgba(255,255,255,.05);color:#dfe3ee;font:700 13px "Be Vietnam Pro",sans-serif;cursor:pointer}' +
    '#pn-body code{font:12px ui-monospace,Consolas,monospace;background:rgba(255,255,255,.08);padding:1px 5px;border-radius:5px}' +
    '#pn-body strong{color:#fff}#pn-body a{color:#8cc8ff}' +
    '.pn-plain{padding-top:8px!important}.pn-plain h2{font-size:20px;color:#fff}.pn-plain h3{font-size:16px;color:#ffd166}.pn-plain h4{font-size:15px;color:#9fd3ff}' +
    '#pn-btn:focus-visible,#pn-x:focus-visible,.pn-day:focus-visible,.pn-play:focus-visible,.pn-more:focus-visible{outline:2px solid #8cc0ff;outline-offset:2px}' +
    '#pn-toast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:8000;display:flex;align-items:center;gap:10px;' +
      'max-width:calc(100% - 24px);width:max-content;padding:10px 10px 10px 16px;border-radius:14px;color:#e8ecf6;' +
      'background:linear-gradient(160deg,rgba(30,36,60,.97),rgba(13,17,30,.97));border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 40px rgba(0,0,0,.5);' +
      'font:14px/1.35 "Quicksand","Segoe UI",system-ui,sans-serif;transform:translate(-50%,140%);opacity:0;transition:transform .3s ease,opacity .3s ease}' +
    '#pn-toast.pn-show{transform:translate(-50%,0);opacity:1}' +
    '#pn-toast b{color:#ffd166;font-weight:700}#pn-toast .pn-t-txt{min-width:0}' +
    '#pn-toast .pn-t-go{flex:none;font:700 13px "Exo 2","Segoe UI",sans-serif;padding:8px 14px;border:0;border-radius:10px;color:#fff;cursor:pointer;background:linear-gradient(135deg,#4f8cff,#7a5cff)}' +
    '#pn-toast .pn-t-x{flex:none;width:30px;height:30px;border:0;border-radius:8px;background:rgba(255,255,255,.07);color:#cfd6e6;font-size:18px;line-height:1;cursor:pointer}' +
    '@media (prefers-reduced-motion:reduce){#pn-toast{transition:none}}' +
    '@media (prefers-reduced-motion:reduce){#pn-overlay,#pn-card{transition:none}#pn-btn .pn-dot{animation:none}}';

  var note = null, btn = null, overlay = null, lastFocus = null;

  function load() {
    return fetch(FILE + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(parse);
  }

  function markSeen() {
    if (!note) return;
    store(SEEN_KEY, note.id);
    var dot = btn && btn.querySelector('.pn-dot');
    if (dot) dot.remove();
  }

  function ensureButton() {
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'pn-btn';
      btn.type = 'button';
      btn.title = 'Patch Note – nội dung bản cập nhật';
      btn.setAttribute('aria-label', 'Xem Patch Note');
      btn.innerHTML = '<i class="fa-solid fa-scroll" aria-hidden="true"></i>';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        open();
        load().then(function (n) {
          if (!overlay || n.empty || n.id === note.id) return;
          note = n;
          renderBody();
          markSeen();
        }).catch(function () {});
      });
      document.body.appendChild(btn);
    }
    btn.hidden = note.empty;
    if (!note.empty && store(SEEN_KEY) !== note.id && !btn.querySelector('.pn-dot')) {
      btn.insertAdjacentHTML('beforeend', '<span class="pn-dot" aria-hidden="true"></span>');
    }
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab' || !overlay) return;
    var f = overlay.querySelectorAll('button, a[href]');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open() {
    if (overlay || !note || note.empty) return;
    lastFocus = document.activeElement;
    overlay = document.createElement('div');
    overlay.id = 'pn-overlay';
    overlay.innerHTML =
      '<div id="pn-card" role="dialog" aria-modal="true" aria-labelledby="pn-title">' +
        '<div id="pn-head"><span class="pn-grab" aria-hidden="true"></span><h2 id="pn-title">Có gì mới?</h2><p id="pn-sub"></p>' +
          '<button id="pn-x" type="button" aria-label="Đóng">×</button></div>' +
        '<div id="pn-days"></div>' +
        '<div id="pn-body"></div>' +
      '</div>';
    renderBody();
    curDay = 0;
    overlay.querySelector('#pn-body').addEventListener('scroll', onBodyScroll, { passive: true });
    var bar = overlay.querySelector('#pn-days');
    // chuột thường chỉ có lăn dọc: đổi thành kéo ngang hàng chip
    bar.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { bar.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    // Chặn click lan ra trang (trang chủ đóng thanh game khi click ra ngoài)
    overlay.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === overlay || e.target.id === 'pn-x') { close(); return; }
      var d = e.target.closest('.pn-day'); if (d) { goDay(+d.dataset.i); return; }
      if (e.target.closest('.pn-more')) { showMore(shown); return; }
      var pl = e.target.closest('.pn-play');
      if (pl) {
        var id = pl.dataset.id, t = document.querySelector('.h-tile[data-id="' + id + '"]');
        close();
        if (t) { t.click(); return; }
        // game đang bị chip thể loại ẩn: về "Tất cả" rồi mở
        var all = document.querySelector('.h-chip[data-genre="all"]'); if (all) all.click();
        setTimeout(function () { var t2 = document.querySelector('.h-tile[data-id="' + id + '"]'); if (t2) t2.click(); }, 320);
      }
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(overlay);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (overlay) overlay.classList.add('pn-open'); }); });
    overlay.querySelector('#pn-x').focus({ preventScroll: true });
    markSeen();
  }

  function close() {
    if (!overlay) return;
    var el = overlay;
    overlay = null;
    document.removeEventListener('keydown', onKey, true);
    el.classList.remove('pn-open');
    setTimeout(function () { el.remove(); }, 260);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  // Dải báo nhỏ ở đáy màn hình thay cho việc tự bật cả bảng Patch note đè lên danh sách game.
  // Bấm "Xem" mới mở bảng đầy đủ; bấm × coi như đã xem; tự ẩn sau 12 giây (chấm đỏ trên nút vẫn còn).
  function summary(n) {
    var d = document.createElement('div');
    d.innerHTML = n.html;
    var h2 = d.querySelector('h2');
    var title = h2 ? h2.textContent.trim() : 'Có bản cập nhật mới';
    // Chỉ đếm game trong mục "RA MẮT" của bản cập nhật mới nhất (dừng ở tiêu đề bản cập nhật thứ hai)
    var games = 0, inLaunch = false, versions = 0, hs = d.querySelectorAll('h2, h3, h4');
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      if (h.tagName === 'H2') { if (++versions > 1) break; continue; }
      if (h.tagName === 'H4') { inLaunch = /RA MẮT/i.test(h.textContent); continue; }
      if (inLaunch) games++;
    }
    return { title: title, games: games };
  }

  var toast = null;
  function showToast() {
    if (toast || !note || note.empty) return;
    var sm = summary(note);
    toast = document.createElement('div');
    toast.id = 'pn-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = '<span aria-hidden="true">📋</span><span class="pn-t-txt"><b></b><span class="pn-t-sub"></span></span>' +
      '<button type="button" class="pn-t-go">Xem</button><button type="button" class="pn-t-x" aria-label="Đóng">×</button>';
    toast.querySelector('b').textContent = sm.title;
    toast.querySelector('.pn-t-sub').textContent = sm.games ? ' · ' + sm.games + ' trò chơi mới' : '';
    toast.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('.pn-t-go')) { hideToast(); open(); }
      else if (e.target.closest('.pn-t-x')) { hideToast(); markSeen(); }
    });
    document.body.appendChild(toast);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (toast) toast.classList.add('pn-show'); }); });
    toast._t = setTimeout(hideToast, 12000);
  }
  function hideToast() {
    if (!toast) return;
    var el = toast; toast = null;
    clearTimeout(el._t);
    el.classList.remove('pn-show');
    setTimeout(function () { el.remove(); }, 320);
  }

  // Đợi intro kết thúc (overlay intro bị gỡ khỏi trang) rồi mới tự bật
  function afterIntro(cb) {
    if (!document.getElementById('intro-overlay')) { cb(); return; }
    var mo = new MutationObserver(function () {
      if (document.getElementById('intro-overlay')) return;
      mo.disconnect();
      cb();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  function start() {
    var st = document.createElement('style');
    st.id = 'pn-style';
    st.textContent = CSS;
    document.head.appendChild(st);

    load().then(function (n) {
      note = n;
      ensureButton();
      if (n.empty || n.mode === 'tat') return;
      if (n.mode !== 'moilan' && store(SEEN_KEY) === n.id) return;
      afterIntro(function () { setTimeout(showToast, 900); });
    }).catch(function () { /* không đọc được file (mở offline / file://) → bỏ qua */ });
  }

  window.PatchNote = {
    open: function () { if (note) open(); },
    close: close,
    parse: parse
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
