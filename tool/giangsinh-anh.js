// Gửi ảnh của tool/giangsinh-check.js lên GitHub thành các mục kiểm tra (check run) trung tính, mỗi ảnh một mục:
// phần văn bản của mục là ảnh JPEG mã base64, để đọc lại ảnh mà không cần tải tệp zip của lần chạy.
'use strict';
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'tool-out', 'giangsinh');
const { GITHUB_TOKEN, GITHUB_REPOSITORY, HEAD_SHA } = process.env;
async function post(name, title, summary, text) {
  const r = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/check-runs`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, head_sha: HEAD_SHA, status: 'completed', conclusion: 'neutral', output: { title, summary, text } })
  });
  console.log(name, r.status);
}
(async () => {
  if (!fs.existsSync(OUT)) return;
  const kq = path.join(OUT, 'ket-qua.json');
  if (fs.existsSync(kq)) await post('Giáng sinh: kết quả', 'Kết quả kiểm tra', 'ket-qua.json', fs.readFileSync(kq, 'utf8').slice(0, 65000));
  for (const f of fs.readdirSync(OUT).filter((f) => f.endsWith('.jpg')).sort()) {
    const b64 = fs.readFileSync(path.join(OUT, f)).toString('base64');
    if (b64.length > 65000) { console.log('bỏ qua (quá lớn)', f); continue; }
    await post('Giáng sinh ảnh: ' + f.replace(/\.jpg$/, ''), f, 'Ảnh JPEG mã base64', b64);
  }
})();
