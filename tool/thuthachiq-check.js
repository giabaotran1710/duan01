// Chụp kiểm Thử thách IQ (màn ngang + dọc, mỗi dạng câu một ảnh, chơi đến thua). Chạy: node tool/thuthachiq-check.js  (ảnh ở /tmp/iq-out/)
require('fs').mkdirSync('/tmp/iq-out', { recursive: true });
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const srv = http.createServer((q, s) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } const ext = path.extname(p); s.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[ext] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
(async () => {
  const b = await chromium.launch();
  const port = srv.address().port, url = 'http://127.0.0.1:' + port + '/game/thuthachiq.html';
  for (const [nm, vp] of [['ngang', { width: 1280, height: 720 }], ['doc', { width: 390, height: 780 }]]) {
    const ctx = await b.newContext({ viewport: vp });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await ctx.addInitScript(() => { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(url); await pg.waitForTimeout(400);
    if (nm === 'doc') await pg.screenshot({ path: '/tmp/iq-out/menu-' + nm + '.png' });
    await pg.click('#startBtn'); await pg.waitForTimeout(500);
    const want = (process.argv[2] || 'matrix,series,rotate,odd,motion,algebra,grid').split(',');
    const seen = new Set();
    for (let k = 0; k < 120 && seen.size < want.length; k++) {
      const kind = await pg.evaluate(() => window.__iq.q.kind);
      if (want.includes(kind) && !seen.has(kind)) { seen.add(kind); await pg.screenshot({ path: '/tmp/iq-out/' + nm + '-' + kind + '.png' }); }
      await pg.evaluate(() => window.__iq.pick(window.__iq.q.ans)); await pg.waitForTimeout(950);
    }
    // thua: sai 3 lần
    for (let k = 0; k < 3; k++) { await pg.evaluate(() => window.__iq.pick((window.__iq.q.ans + 1) % window.__iq.q.opts.length)); await pg.waitForTimeout(2000); }
    await pg.screenshot({ path: '/tmp/iq-out/' + nm + '-over.png' });
    console.log(nm, 'st', await pg.evaluate(() => window.__iq.st), 'errs', errs);
    await ctx.close();
  }
  await b.close(); srv.close();
})();
