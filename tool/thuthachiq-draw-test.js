// Vẽ thử nhiều đề Thử thách IQ trong trình duyệt để bắt lỗi hàm vẽ. Chạy: node tool/thuthachiq-draw-test.js [số đề]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), N = +process.argv[2] || 3000;
const srv = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript' }); fs.createReadStream(p).pipe(s); }).listen(0);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.route(/^https?:\/\/(?!127)/, r => r.abort());
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/game/thuthachiq.html');
  const res = await pg.evaluate(N => { const bad = []; for (let s = 1; s <= N; s++) { const q = IQC.make(1 + s % 40, s * 7919); try { const h = window.__iq.draw(q); if (/undefined|NaN/.test(h)) bad.push(q.kind + ' có undefined/NaN'); } catch (e) { bad.push(q.kind + ': ' + e.message); } } return bad; }, N);
  console.log('lỗi vẽ', res.length, [...new Set(res)].slice(0, 8));
  await b.close(); srv.close(); process.exit(res.length ? 1 : 0);
})();
