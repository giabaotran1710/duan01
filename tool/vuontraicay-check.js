// Kiểm tra Vườn trái cây: lớp hiệu ứng (quả vỡ, nước quả, ánh sáng, sóng xung kích) trong Chromium của Playwright ở điện thoại dọc,
// điện thoại nhỏ, điện thoại ngang và máy tính: vuốt đổi chỗ bằng con trỏ thật, nổ pháo, bom, cầu vồng, siêu combo, và chơi khi không tải được hiệu ứng.
//
// Chạy:  node tool/vuontraicay-check.js      (ảnh lưu ở tool-out/vuontraicay/)
// Thoát mã 1 nếu có lỗi JavaScript hoặc một bước không ra đúng kết quả.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'tool-out', 'vuontraicay');
const loi = [], bao = [], dung = (dk, chu) => { (dk ? bao : loi).push(chu); console.log((dk ? 'đạt  ' : 'HỎNG ') + chu); };
const LOAI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };
const may = () => new Promise(xong => { const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': LOAI[path.extname(p).toLowerCase()] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1', () => xong(s)); });
const KHO = [['doc', 390, 844, 1], ['nho', 360, 640, 1], ['ngang', 844, 390, 1], ['maytinh', 1280, 720, 0], ['duphong', 390, 844, 1], ['mayyeu', 390, 844, 1]];
/* global st, HU, R, C, save, GUIDE, NOTICE, cv, cs, OX, OY, $, prelevel, beginLevel, activate, swap, hasMove, fx */
const cho = (page, f, lau = 90000, o) => page.waitForFunction(f, o, { timeout: lau, polling: 60 });

async function choi(browser, goc, [ten, w, h, cham]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!cham, isMobile: !!cham }), page = await ctx.newPage(), js = [], khong = ten === 'duphong', yeu = ten === 'mayyeu';
  await ctx.addInitScript(() => { try { localStorage.setItem('player_name', 'kiemtra01'); localStorage.setItem('lb_name_asked', '1'); localStorage.setItem('lb_name_claimed', 'kiemtra01'); } catch (e) {} });
  await page.route(/firebaseio|firebasedatabase/, r => r.abort());
  if (khong) await page.route(/vt-hieuung\.js/, r => r.abort());
  page.on('pageerror', e => js.push(e.message.slice(0, 300))); page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource|vibrate/.test(m.text())) js.push(m.text().slice(0, 600)); });
  page.on('response', r => { if (r.status() === 404 && r.url().startsWith(goc)) js.push('thiếu ' + r.url()); });
  const anh = n => page.screenshot({ path: path.join(OUT, `${ten}-${n}.png`), timeout: 60000 });
  const ranh = () => cho(page, () => !st.busy && st.ready !== false);
  const vaoMan = async n => { await page.evaluate(n => { save.level = n; save.seen = GUIDE.map(g => g[0]); save.notice = NOTICE.id; prelevel(n); $('modal').classList.add('hidden'); beginLevel([]); }, n); await cho(page, () => st.playing && !st.busy); await page.waitForTimeout(600); };
  // đặt quả đặc biệt vào giữa bàn rồi cho nổ, dừng hình lúc đang nổ để chụp
  const no = async (loai, lau) => {
    await ranh(); const diem = await page.evaluate(() => st.score);
    await page.evaluate(k => { const o = (() => { const m = []; for (let r = 0; r < R; r++) for (let c = 0; c < C - 1; c++) if (st.g[r][c] && st.g[r][c + 1] && st.g[r][c].s === 0 && st.g[r][c + 1].s === 0) m.push([r, c, Math.hypot(r - R / 2, c - C / 2)]); return m.sort((a, b) => a[2] - b[2])[0]; })(), [r, c] = o, dat = (x, s) => { x.s = s; if (s === 4) x.t = 0; };
      if (k === 'sieu') { dat(st.g[r][c], 4); dat(st.g[r][c + 1], 4); swap({ r, c }, { r, c: c + 1 }); } else { dat(st.g[r][c], { phao: 1, bom: 3, cauvong: 4 }[k]); activate(r, c); } }, loai);
    await cho(page, () => fx.length > 0 || (typeof HU !== 'undefined' && HU && HU.so.sang > 0) || st.score > 0); await page.waitForTimeout(lau); await page.evaluate(() => { st.paused = true; }); const sang = await page.evaluate(() => HU ? HU.so.sang : -1); await anh(loai); await page.evaluate(() => { st.paused = false; });
    await cho(page, () => !st.busy); const s2 = await page.evaluate(() => st.score); dung(s2 > diem && (khong || yeu || sang > 0), `${ten}: ${loai} nổ, điểm ${diem} → ${s2}, ánh sáng ${sang}`);
  };
  try {
    await page.goto(goc + 'game/vuon-trai-cay.html', { waitUntil: 'load', timeout: 60000 });
    if (khong) await page.waitForTimeout(2500); else await cho(page, () => HU && HU.coRapier);
    const co = await page.evaluate(() => !!HU); dung(co === !khong, `${ten}: lớp hiệu ứng ${co ? 'có, Rapier có' : 'không, dùng hạt cũ'}`);
    if (!khong && !yeu) await page.evaluate(() => { HU.giuNet = true; }); // máy của GitHub vẽ bằng CPU, giữ nguyên độ nét để chụp
    await vaoMan(5); await anh('0-ban');
    const n = await page.evaluate(() => { const m = hasMove(true), b = cv.getBoundingClientRect(); return { a: m.slice(0, 2).map(([r, c]) => [b.left + (c - OX + .5) * cs, b.top + (r - OY + .5) * cs]), luot: st.moves }; });
    await page.mouse.move(...n.a[0]); await page.mouse.down(); await page.mouse.move(...n.a[1], { steps: 4 }); await page.mouse.up();
    await cho(page, k => st.moves === k - 1, 60000, n.luot); if (!khong && !yeu) { await cho(page, () => HU.so.manh > 0 && HU.so.giot > 0); } await page.waitForTimeout(250); await anh('1-ghep'); await ranh();
    dung(await page.evaluate(k => st.score > 0 && st.moves === k - 1, n.luot), `${ten}: vuốt đổi chỗ, quả vỡ, trừ đúng 1 lượt`);
    for (const [k, t] of [['phao', 200], ['bom', 260], ['cauvong', 700], ['sieu', 350]]) { await vaoMan(k === 'phao' ? 12 : 5); await no(k, t); }
    if (!khong && !yeu) { await cho(page, () => HU && !HU.so.song); dung(await page.evaluate(() => HU.so.manh === 0 && HU.so.giot === 0 && HU.so.sang === 0 && !HU.hong), `${ten}: nổ xong thì dọn sạch`); }
    if (yeu) console.log(`     ${ten}: tự giảm hiệu ứng, còn ${await page.evaluate(() => HU ? 'mức ' + HU.so.muc : 'hạt cũ')}`);
    await vaoMan(45); await anh('9-man45');
  } catch (e) { dung(false, `${ten}: ${e.message.slice(0, 400)}`); await anh('loi').catch(() => {}); }
  dung(!js.length, `${ten}: không lỗi JavaScript ${[...new Set(js)].join(' | ')}`); await ctx.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const { chromium } = require('playwright'), s = await may(), goc = `http://127.0.0.1:${s.address().port}/`;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (let i = 0; i < KHO.length; i += 2) await Promise.all(KHO.slice(i, i + 2).map(k => choi(b, goc, k)));
  await b.close(); s.close(); fs.writeFileSync(path.join(OUT, 'ket-qua.txt'), [...loi.map(x => 'HỎNG ' + x), ...bao.map(x => 'đạt  ' + x)].join('\n') + '\n');
  console.log(`\n${bao.length} đạt, ${loi.length} hỏng`); process.exitCode = loi.length ? 1 : 0;
})();
