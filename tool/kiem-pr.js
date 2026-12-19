// Kiểm tra theo tệp đổi trong pull request (KIEM_BASE=<nhánh gốc>); không đổi tệp liên quan thì bỏ qua.
//  1) Thêm / xoá / đổi tên tệp trong game, shared, audio, music, picture, icons hoặc trang gốc
//     -> offline-manifest.json phải còn mới (nút "Tải xuống chơi offline"). Báo đỏ nếu cũ.
//  2) Đổi tệp trong game/ mà không đổi patchnote.txt -> chỉ cảnh báo trong log (đôi khi cố ý không ghi).
// Chạy tay:  KIEM_BASE=main node tool/kiem-pr.js
'use strict';
const { execSync, spawnSync } = require('child_process');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const base = process.env.KIEM_BASE;
if (!base) { console.log('Không có KIEM_BASE: bỏ qua (chỉ chạy cho pull request).'); process.exit(0); }

const rows = execSync('git diff --name-status -M origin/' + base + '...HEAD', { cwd: ROOT, encoding: 'utf8' })
  .split('\n').filter(Boolean).map(l => l.split('\t'));
const changed = rows.map(r => r[r.length - 1]);
const DIRS = /^(game|shared|audio|music|picture|icons)\//;
const ROOT_FILES = /^(index\.html|bangxephang\.html|maintenance\.html|manifest\.webmanifest|favicon\.ico)$/;
const SKIP = /\.(md|blend|blend1|psd|py|map|log|zip|apk)$/i;
let fatal = 0;

// 1) Danh sách tệp offline
const structural = rows.filter(r => /^[ADR]/.test(r[0])).flatMap(r => r.slice(1)).filter(f => (DIRS.test(f) || ROOT_FILES.test(f)) && !SKIP.test(f));
if (structural.length) {
  console.log('Có tệp được thêm / xoá / đổi tên (' + structural.length + '): kiểm danh sách tệp chơi offline.');
  const r = spawnSync('node', ['tool/tao-offline.js', '--kiem'], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout || '');
  if (r.status !== 0) { console.log('::error::offline-manifest.json đã cũ, chạy: node tool/tao-offline.js rồi commit tệp đó'); fatal++; }
} else console.log('Không thêm / xoá / đổi tên tệp: bỏ qua kiểm danh sách tệp chơi offline.');

// 2) Patch note
const gameChanged = changed.filter(f => /^game\//.test(f) && !SKIP.test(f));
if (gameChanged.length && !changed.includes('patchnote.txt')) {
  console.log('::warning::Có đổi tệp game (' + gameChanged.slice(0, 3).join(', ') + (gameChanged.length > 3 ? ', ...' : '') + ') nhưng patchnote.txt không đổi. Bỏ qua nếu thay đổi người chơi không thấy.');
} else if (gameChanged.length) console.log('Có đổi tệp game và patchnote.txt cũng có đổi: ổn.');
else console.log('Không đổi tệp game: bỏ qua kiểm patch note.');

process.exitCode = fatal ? 1 : 0;
