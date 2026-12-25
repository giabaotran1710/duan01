#!/usr/bin/env node
// Sinh offline-manifest.json: danh sách tệp để nút "Tải xuống chơi offline" trên trang chủ tải về.
// Chạy lại mỗi khi thêm/xoá/đổi tên tệp game, âm thanh, hình:  node tool/tao-offline.js
// (Tệp không có trong danh sách vẫn được lưu dần khi người chơi mở game lúc có mạng.)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIRS = ['game', 'shared', 'audio', 'music', 'picture', 'icons'];
const ROOT_FILES = ['index.html', 'bangxephang.html', 'maintenance.html', 'manifest.webmanifest', 'favicon.ico'];
const SKIP_EXT = /\.(md|blend|blend1|psd|py|map|log|zip|apk)$/i;
const SKIP_NAME = /^(LICENSE|README|\.DS_Store)/i;
const EXT_HOST = /https:\/\/(fonts\.googleapis\.com|cdnjs\.cloudflare\.com|unpkg\.com|cdn\.jsdelivr\.net)\/[^\s"'`)<>\\]+/g;

function walk(dir, out) {
  for (const name of fs.readdirSync(path.join(ROOT, dir))) {
    const rel = dir + '/' + name;
    const st = fs.statSync(path.join(ROOT, rel));
    if (rel === 'game/covua/stockfish/day-du') continue;       // gói Stockfish đầy đủ: người chơi tự tải trong Cờ Vua
    if (st.isDirectory()) walk(rel, out);
    else if (!SKIP_EXT.test(name) && !SKIP_NAME.test(name)) out.push([rel, st.size]);
  }
}

const files = [];
ROOT_FILES.forEach(f => { if (fs.existsSync(path.join(ROOT, f))) files.push([f, fs.statSync(path.join(ROOT, f)).size]); });
DIRS.forEach(d => { if (fs.existsSync(path.join(ROOT, d))) walk(d, files); });
files.sort((a, b) => (a[0] < b[0] ? -1 : 1));

// Thư viện/phông ngoài mà các trang gọi tới (CSS phông, Font Awesome, three.js...)
const ext = new Set();
files.filter(f => /\.(html|js|css)$/.test(f[0])).forEach(([f]) => {
  const txt = fs.readFileSync(path.join(ROOT, f), 'utf8');
  (txt.match(EXT_HOST) || []).forEach(u => {
    u = u.replace(/&amp;/g, '&').replace(/[;,.]+$/, '');
    if (/[{}$]/.test(u) || /^https:\/\/[^/]+\/?$/.test(u)) return;
    ext.add(u);
  });
});

const out = { v: new Date().toISOString().slice(0, 10), files, ext: [...ext].sort() };
const text = JSON.stringify(out);
const bytes = files.reduce((s, f) => s + f[1], 0);

if (process.argv.includes('--kiem')) {
  const cur = fs.existsSync(path.join(ROOT, 'offline-manifest.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-manifest.json'), 'utf8')) : { files: [], ext: [] };
  // Chỉ so danh sách đường dẫn và liên kết ngoài; dung lượng tệp đổi khi sửa nội dung không làm danh sách cũ
  const a = JSON.stringify([cur.files.map(f => f[0]), cur.ext]);
  const b = JSON.stringify([out.files.map(f => f[0]), out.ext]);
  console.log(a === b ? 'offline-manifest.json còn mới.' : 'offline-manifest.json đã cũ: chạy node tool/tao-offline.js');
  process.exit(a === b ? 0 : 1);
}
fs.writeFileSync(path.join(ROOT, 'offline-manifest.json'), text);
console.log(files.length + ' tệp, ' + (bytes / 1048576).toFixed(1) + ' MB, ' + ext.size + ' liên kết ngoài -> offline-manifest.json');
