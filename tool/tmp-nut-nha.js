// TẠM: chụp mọi game để xem nút về trang chủ. Không gộp vào main.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'tool-out');
fs.mkdirSync(OUT, { recursive: true });
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'tmp-nut-nha.json'), 'utf8'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let routes = [...(html.match(/const routes = \{([\s\S]*?)\};/)[1]).matchAll(/'([^']+)'\s*:\s*'([^']+)'/g)].map(m => ({ id: m[1], file: m[2] + '.html', key: m[2].split('/').pop() }));
if (cfg.only && cfg.only.length) routes = routes.filter(r => cfg.only.includes(r.key));
const [sh, n] = (process.argv[2] || '0/1').split('/').map(Number);
routes = routes.filter((r, i) => i % n === sh);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p.endsWith('/') ? p + 'index.html' : p, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || (p.endsWith('/') ? 'text/html' : 'application/octet-stream') }); s.end(b); }); });
const VIEWS = { p: { width: 390, height: 844, m: 1 }, s: { width: 360, height: 640, m: 1 }, l: { width: 844, height: 390, m: 1 }, d: { width: 1366, height: 768 } };
const OKHOST = /^(127\.0\.0\.1|fonts\.g|cdn|unpkg|.*jsdelivr|.*gstatic\.com$|cdnjs)/;
const DUMP = () => {
  const sel = e => { let s = e.tagName.toLowerCase(); if (e.id) return s + '#' + e.id; if (e.classList.length) s += '.' + [...e.classList].join('.'); return s; };
  const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 4 || r.height < 4 || c.visibility === 'hidden' || +c.opacity < .05 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return null; return [r.x, r.y, r.width, r.height].map(Math.round); };
  const top = e => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.x + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.y + r.height / 2))); return !!t && (t === e || e.contains(t)); };
  const homes = [...document.querySelectorAll('.hb-home,[data-home],[aria-label*="rang chủ"],a[href="../"],a[href="/"],a[href*="index.html"]')].concat([...document.querySelectorAll('button,a')].filter(e => /trang chủ/i.test(e.textContent)));
  const H = [...new Set(homes)].map(e => ({ s: sel(e), r: vis(e), top: top(e) })).filter(x => x.r);
  const B = [...document.querySelectorAll('button,a,[role=button],.btn')].map(e => ({ s: sel(e), t: (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24), p: e.parentElement ? sel(e.parentElement) : '', r: vis(e), top: top(e) })).filter(x => x.r && x.top).slice(0, 40);
  const f = document.querySelector('.tbFooter');
  // nút cố định đè lên thứ gì của game
  const hit = []; for (const h of document.querySelectorAll('[data-home]')) { if (!vis(h) || !top(h)) continue; const r = h.getBoundingClientRect(); for (const e of document.querySelectorAll('button,a,h1,h2,span,b,p,canvas ~ *')) { if (e === h || h.contains(e) || e.contains(h) || !vis(e) || !e.textContent.trim()) continue; if (e.closest('.hb-tip')) continue; const q = e.getBoundingClientRect(); const ox = Math.min(r.right, q.right) - Math.max(r.left, q.left), oy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (ox > 2 && oy > 2 && top(e)) hit.push(sel(h) + ' x ' + sel(e)); } const o = [Math.round(r.left), Math.round(r.top), Math.round(innerWidth - r.right), Math.round(innerHeight - r.bottom)]; if (Math.min(...o) < 0) hit.push(sel(h) + ' ra ngoài màn ' + o); }
  return { H, B, foot: f && vis(f), sw: document.documentElement.scrollWidth, hit: [...new Set(hit)] };
};
const START = () => {
  const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 8 || r.height < 8 || c.visibility === 'hidden' || c.pointerEvents === 'none') return false; const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)); };
  const bad = /cách chơi|hướng dẫn|luật|xếp hạng|kỷ lục|cài đặt|âm|nhạc|online|chia sẻ|trang chủ|bảng|chơi lại|tạm dừng|hàng ngày|mỗi ngày|cửa hàng|thoát|menu|mua/i;
  const good = [/^(chơi( ngay| thôi| luôn| tiếp)?|bắt đầu.*|play|start|vào (chơi|game|trận|ván).*|vào|sẵn sàng.*|xuất phát.*|lên đường|khởi hành.*|chiến.*|bỏ qua|tiếp tục|tiếp|đã hiểu.*|hiểu rồi.*|ok.*|đồng ý|xong|để sau)\b/i, /chơi|bắt đầu|xuất phát|vào /i, /^(dễ|thường|vừa|bình thường|khó|đấu máy|chơi đơn|1 người|đấu với máy|cổ điển|màn 1|1)$/i, /đấu|máy|khó|thường|chế độ|màn|cấp/i];
  const all = [...document.querySelectorAll('button,a,[role=button],.btn,[onclick]')].filter(e => !e.classList.contains('hb-home') && !e.hasAttribute('data-home') && vis(e));
  for (const g of good) for (const e of all) { const t = (e.textContent || '').trim().replace(/\s+/g, ' '); if (t && t.length < 60 && !bad.test(t) && g.test(t)) { e.setAttribute('data-ck', '1'); return t.slice(0, 40); } }
  return null;
};
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const res = {};
  const one = async (r, vn) => {
    const v = VIEWS[vn], o = { errs: [], clicks: [] }; res[r.key + '-' + vn] = o;
    const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, isMobile: !!v.m, hasTouch: !!v.m, deviceScaleFactor: 1, ...(v.m ? { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36' } : {}) });
    await ctx.route('**/*', rt => { const h = new URL(rt.request().url()).hostname; return OKHOST.test(h) ? rt.continue() : rt.abort(); });
    await ctx.route('**/maintenance.json*', rt => rt.fulfill({ contentType: 'application/json', body: '{"all":{"on":false},"games":{}}' }));
    await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'Thử nút'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('cs.tutorialDone', '1'); } catch (e) {} });
    let page = await ctx.newPage(); page.on('dialog', d => d.dismiss().catch(() => {}));
    page.on('pageerror', e => o.errs.push(String(e.message).slice(0, 160)));
    const shot = async k => { try { o[k] = await page.evaluate(DUMP); await page.screenshot({ path: path.join(OUT, r.key + '-' + vn + '-' + k + '.jpg'), type: 'jpeg', quality: 62, timeout: 15000 }); } catch (e) { o.errs.push(k + ': ' + e.message.slice(0, 100)); } };
    try {
      await page.goto(base + r.file, { waitUntil: 'load', timeout: 25000 }); await page.waitForTimeout((cfg.wait && cfg.wait[r.key]) || 2600);
      await shot('a');
      const steps = (cfg.steps && cfg.steps[r.key]) || null;
      if (steps) { for (const s of steps) { try { if (s.startsWith('js:')) await page.evaluate(s.slice(3)); else if (/^\d+$/.test(s)) await page.waitForTimeout(+s); else await page.click(s, { timeout: 3000 }); o.clicks.push(s); } catch (e) { o.clicks.push('HỎNG ' + s); } await page.waitForTimeout(700); } }
      else for (let i = 0; i < 4; i++) { const t = await page.evaluate(START); if (!t) break; o.clicks.push(t); try { await page.click('[data-ck]', { timeout: 2500 }); } catch (e) { await page.evaluate(() => { const e = document.querySelector('[data-ck]'); if (e) e.click(); }); } await page.evaluate(() => document.querySelectorAll('[data-ck]').forEach(e => e.removeAttribute('data-ck'))).catch(() => {}); await page.waitForTimeout(1000); }
      await page.waitForTimeout(1200);
      await shot('b');
      // bật từng bảng đang ẩn có nút trang chủ (bảng thua, tạm dừng...) để xem bố cục
      if (cfg.force) for (let i = 0; i < 4; i++) {
        const nm = await page.evaluate(() => {
          document.querySelectorAll('[data-fz]').forEach(e => { e.style.cssText = e.getAttribute('data-fz'); e.removeAttribute('data-fz'); });
          const seen = e => { const r = e.getBoundingClientRect(); if (r.width < 4) return false; const c = getComputedStyle(e); if (c.visibility === 'hidden') return false; for (let p = e; p; p = p.parentElement) if (+getComputedStyle(p).opacity < .05) return false; return true; };
          const h = [...document.querySelectorAll('[data-home]')].find(e => !e.__f && !seen(e)); if (!h) return null; h.__f = 1;
          const ch = []; for (let p = h; p && p !== document.body; p = p.parentElement) ch.push(p);
          for (const p of ch.reverse()) { p.setAttribute('data-fz', p.style.cssText); p.hidden = false; p.classList.remove('hidden', 'hide'); if (getComputedStyle(p).display === 'none') { p.classList.add('show', 'on', 'open', 'active'); if (getComputedStyle(p).display === 'none') p.style.setProperty('display', 'flex', 'important'); } const c = getComputedStyle(p); if (+c.opacity < .9) p.style.setProperty('opacity', '1', 'important'); if (c.visibility === 'hidden') p.style.setProperty('visibility', 'visible', 'important'); if (c.pointerEvents === 'none') p.style.setProperty('pointer-events', 'auto', 'important'); }
          const top = ch.find(p => /fixed|absolute/.test(getComputedStyle(p).position)) || ch[0]; top.style.setProperty('z-index', '2147480000', 'important');
          return top.id || top.className || 'x';
        });
        if (!nm) break; (o.force = o.force || []).push(nm); await page.waitForTimeout(700); await shot('f' + i);
      }
      // thử nút cố định bằng cú chạm / bấm chuột thật theo toạ độ; game vẽ quá chậm thì gọi click trực tiếp và ghi lại
      const MARK = () => { document.querySelectorAll('[data-tk]').forEach(e => e.removeAttribute('data-tk')); const h = [...document.querySelectorAll('[data-home]')].find(e => { const r = e.getBoundingClientRect(); if (r.width < 4) return false; const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t && (t === e || e.contains(t)); }); if (!h) return null; h.setAttribute('data-tk', '1'); const r = h.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, ngay: h.getAttribute('data-home') === 'ngay', w: Math.round(r.width), h: Math.round(r.height) }; };
      const here = () => page.url().endsWith(r.file);
      const hit = async p => { const q = v.m ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y); await Promise.race([q.catch(() => {}), page.waitForTimeout(6000)]); };
      const tapHome = async (tag, sh) => {
        const p = await page.evaluate(MARK).catch(() => null); if (!p) return (o[tag] = 'không có nút ở màn này');
        const z = { ngay: p.ngay, co: p.w + 'x' + p.h }; o[tag] = z;
        await hit(p); await page.waitForTimeout(500); z.lan1 = here() ? 'ở lại' : 'về';
        if (here()) { if (sh) await shot('c'); const on = await page.evaluate(() => !!document.querySelector('.hb-on,.hb-tip.on')).catch(() => 0); z.nhac = !!on; const p2 = await page.evaluate(MARK).catch(() => null); if (p2) { if (!on) await hit(p2); await hit(p2); } await page.waitForTimeout(1500); z.lan2 = here() ? 'ở lại' : 'về'; }
        if (here()) { await page.evaluate(() => { const e = document.querySelector('[data-tk]'); if (e) { e.click(); if (e.isConnected) e.click(); } }).catch(() => {}); await page.waitForTimeout(2000); z.click = here() ? 'ở lại' : 'về'; }
      };
      if (cfg.tap && !cfg.force) {
        await tapHome('choi', 1);
        const f2 = await ctx.newPage(); await page.close().catch(() => {}); page = f2; page.on('dialog', d => d.dismiss().catch(() => {}));
        await page.goto(base + r.file, { waitUntil: 'load', timeout: 25000 }); await page.waitForTimeout((cfg.wait && cfg.wait[r.key]) || 2600);
        await tapHome('menu', 0);
      }
    } catch (e) { o.errs.push('LỖI ' + e.message.slice(0, 160)); }
    await ctx.close().catch(() => {});
  };
  const jobs = []; for (const r of routes) for (const v of cfg.views) jobs.push([r, v]);
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const [r, v] = jobs.shift(); await Promise.race([one(r, v), new Promise(z => setTimeout(z, 110000))]); process.stdout.write('.'); } }));
  fs.writeFileSync(path.join(OUT, 'kq-' + sh + '.json'), JSON.stringify(res));
  await browser.close().catch(() => {}); srv.close(); process.exit(0);
})();
