'use strict';
// Tạm: chụp ảnh giao diện đợt 2 (Thử thách IQ, UNO!, Xoay gạch) ở cỡ điện thoại và máy tính.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'tool-out', 'shots');
fs.mkdirSync(OUT, { recursive: true });
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
const SIZES = [['mt', 1366, 768, false], ['dtngang', 844, 390, true], ['dt', 390, 844, true]];
const log = [];
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const br = await chromium.launch();
  for (const [nm, w, h, mob] of SIZES) {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob });
    await ctx.addInitScript(() => { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); });
    await ctx.route('**/*', rt => { const u = rt.request().url(); if (u.startsWith(base) || /fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr|unpkg|cdnjs/.test(u)) return rt.continue(); return rt.abort(); });
    const shot = async (pg, n) => { await pg.waitForTimeout(900); await pg.screenshot({ path: path.join(OUT, `${n}-${nm}.png`) }); };
    const open = async (u, init) => { const pg = await ctx.newPage(); pg.on('pageerror', e => log.push(`${nm} ${u} pageerror ${e.message}`)); pg.on('console', m => { if (m.type() === 'error') log.push(`${nm} ${u} console ${m.text()}`); }); if (init) await pg.addInitScript(init); await pg.goto(base + u, { waitUntil: 'load' }); await pg.waitForTimeout(1500); return pg; };
    let pg;
    try {
    // IQ
    pg = await open('/game/thuthachiq.html', () => localStorage.setItem('thuthachiq_v1', JSON.stringify({ best: 7, snd: 0 })));
    await shot(pg, 'iq-1-bia');
    await pg.click('#startBtn', { timeout: 8000, force: true }); await shot(pg, 'iq-2-cau1');
    // nhảy tới một câu có chữ / nhiều đáp án nếu được: bấm đáp án đúng vài lần
    for (let k = 0; k < 6; k++) { const ok = await pg.evaluate(() => { const q = window.__iq && window.__iq.q; if (!q) return false; window.__iq.pick(q.ans != null ? q.ans : q.answer); return true; }); if (!ok) break; await pg.waitForTimeout(1600); }
    await shot(pg, 'iq-3-cau-sau');
    await pg.close();
    } catch (e) { log.push(nm+' IQ '+e.message.split('\n')[0]); }
    try {
    // UNO
    pg = await open('/game/uno.html', () => { localStorage.setItem('uno_coins', '1000'); localStorage.setItem('uno_diamonds', '100'); });
    await shot(pg, 'uno-1-sanh');
    await pg.click('#menu-uno', { timeout: 8000, force: true }); await shot(pg, 'uno-2-vaoban');
    await pg.evaluate(() => { const g = document.getElementById('normal-mul'); g.scrollLeft = 400; }); await shot(pg, 'uno-3-chip-khoa');
    await pg.close();
    } catch (e) { log.push(nm+' UNO '+e.message.split('\n')[0]); }
    if (nm !== 'dtngang') try {
    // Xoay gạch
    pg = await open('/game/xoaygach.html', () => localStorage.setItem('xoaygach_v1', JSON.stringify({ win: { kho: 3, rkho: 1 }, best: { kho: 252, rkho: 488 }, tut: 4, snd: 0, pts: 0 })));
    await shot(pg, 'xg-1-menu');
    await pg.click('.rules summary'); await shot(pg, 'xg-2-luat');
    await pg.close();
    pg = await open('/game/xoaygach.html', () => localStorage.setItem('xoaygach_v1', JSON.stringify({ win: {}, tut: 0, snd: 0, pts: 0 })));
    await shot(pg, 'xg-3-menu-moi');
    await pg.click('.mb[data-m="kho"]'); await pg.waitForTimeout(2500); await shot(pg, 'xg-4-choi');
    await pg.close();
    } catch (e) { log.push(nm+' XG '+e.message.split('\n')[0]); }
    await ctx.close();
  }
  fs.writeFileSync(path.join(OUT, 'log.txt'), log.join('\n') || 'khong co loi');
  await br.close(); srv.close();
})().catch(e => { console.error(e); fs.writeFileSync(path.join(OUT, 'log.txt'), String(e.stack || e)); process.exit(0); });
