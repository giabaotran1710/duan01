// Kiểm tra nhanh mọi game trên trang chủ: mở từng game một lần ở màn điện thoại dọc (390x844),
// bắt lỗi JavaScript, file không tải được, chữ lạ hiện trên màn hình (undefined / NaN / null) và trang tải chậm. Không kiểm khổ màn hình (tràn ngang, cuộn khi xoay ngang):
// chủ dự án đã tự hiệu chuẩn phần đó.
//
// Chạy:  node tool/kiem-tra-game.js            (mọi game)
//        KIEM_BASE=main node tool/kiem-tra-game.js  (chỉ game có file đổi so với main)
//        node tool/kiem-tra-game.js tiaso meodem  (chỉ vài game, theo id trong index.html)
// Cần Playwright (npm i -D playwright && npx playwright install chromium nếu máy chưa có).
// Thoát mã 1 nếu có game lỗi JavaScript hoặc thiếu file, để dùng được trong kiểm tra tự động.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const routesSrc = (html.match(/const routes = \{([\s\S]*?)\};/) || [])[1] || '';
let routes = [...routesSrc.matchAll(/'([^']+)'\s*:\s*'([^']+)'/g)].map(m => ({ id: m[1], file: m[2] + '.html' }));
const only = process.argv.slice(2);
if (only.length) routes = routes.filter(r => only.includes(r.id));
// KIEM_BASE=<nhánh gốc>: chỉ kiểm game có file đổi so với nhánh đó (file game hoặc thư mục cùng tên). Không đổi game nào thì bỏ qua.
if (process.env.KIEM_BASE) {
  const changed = require('child_process').execSync('git diff --name-only origin/' + process.env.KIEM_BASE + '...HEAD', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  routes = routes.filter(r => { const stem = r.file.replace(/\.html$/, ''); return changed.some(f => f === r.file || f.startsWith(stem + '/')); });
  console.log('Game có file đổi: ' + (routes.map(r => r.id).join(', ') || '(không có)'));
}

// Lỗi trình duyệt không phải do game hỏng: rung máy trước lần chạm đầu, chặn tự phát tiếng
const IGNORE = [/navigator\.vibrate/i, /play\(\) failed|user didn't interact|NotAllowedError/i];

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon' };

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      fs.readFile(p, (err, buf) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' });
        res.end(buf);
      });
    }).listen(0, '127.0.0.1', () => resolve(srv));
  });
}

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();
  const VIEWS = [{ name: 'dọc', width: 390, height: 844 }];
  const problems = [];
  let fatal = 0;

  for (const r of routes) {
    if (!fs.existsSync(path.join(ROOT, r.file))) { problems.push([r.id, '-', 'THIẾU FILE ' + r.file]); fatal++; continue; }
    // mọi game phải gắn shared/js/activity.js để ghi log lượt chơi (nút cờ lê của admin trên trang chủ)
    if (!/shared\/js\/activity\.js/.test(fs.readFileSync(path.join(ROOT, r.file), 'utf8'))) { problems.push([r.id, '-', 'THIẾU LOG LƯỢT CHƠI: chưa gắn shared/js/activity.js']); fatal++; }
    for (const v of VIEWS) {
      const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errs = new Set(), missing = new Set();
      page.on('pageerror', e => errs.add(String(e.message).slice(0, 160)));
      page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(re => re.test(m.text()))) errs.add(m.text().slice(0, 160)); });
      page.on('response', res => { if (res.status() === 404 && res.url().startsWith(base)) missing.add(res.url().slice(base.length)); });
      const t0 = Date.now();
      try { await page.goto(base + r.file, { waitUntil: 'load', timeout: 20000 }); }
      catch (e) { errs.add('Không mở được: ' + e.message.slice(0, 80)); }
      const loadMs = Date.now() - t0;
      await page.waitForTimeout(1200);
      // Chữ lạ hiện trên giao diện: lỗi ghép chuỗi với giá trị rỗng, không phải lỗi JavaScript nên không tự báo
      const stray = await page.evaluate(() => { const t = document.body ? document.body.innerText : ''; const m = t.match(/\b(undefined|NaN|null)\b/g); return m ? [...new Set(m)] : []; }).catch(() => []);
      if (stray.length) { problems.push([r.id, v.name, 'CHỮ LẠ trên màn hình: ' + stray.join(', ')]); fatal++; }
      for (const e of errs) { problems.push([r.id, v.name, 'LỖI JS: ' + e]); fatal++; }
      for (const f of missing) { if (/favicon\.ico$/.test(f)) continue; problems.push([r.id, v.name, 'THIẾU: ' + f]); fatal++; }
      if (loadMs > 5000) problems.push([r.id, v.name, `tải chậm ${loadMs} ms`]);
      await ctx.close();
    }
    process.stdout.write('.');
  }
  await browser.close();
  srv.close();

  console.log('\n\nĐã kiểm ' + routes.length + ' game.');
  if (!problems.length) { console.log('Không thấy vấn đề nào.'); return; }
  for (const [id, view, msg] of problems) console.log(`${id.padEnd(18)} ${view.padEnd(6)} ${msg}`);
  console.log(`\n${problems.length} vấn đề, trong đó ${fatal} lỗi nghiêm trọng (lỗi JS, thiếu file hoặc chữ lạ).`);
  process.exitCode = fatal ? 1 : 0;
})();
