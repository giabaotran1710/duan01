// Chơi thử Gà năng động trong Chromium của Playwright ở điện thoại dọc, điện thoại nhỏ, điện thoại ngang và máy tính:
// sổ lưu cũ còn nguyên, đủ mười bức tranh, gặp mọi loại quái, đánh hạ ba trùm mới bằng luật thật, ngã rồi chạy lại, đo thời gian một khung hình.
//
// Chạy:  node tool/ganangdong-xem.js [doc|nho|ngang|maytinh]      (ảnh lưu ở tool-out/ganangdong/; không ghi cỡ thì thử cả bốn)
// Thoát mã 1 nếu có lỗi JavaScript hoặc một bước không ra đúng kết quả.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'tool-out', 'ganangdong'); fs.mkdirSync(OUT, { recursive: true });
const loi = [], bao = [], dung = (dk, chu) => { (dk ? bao : loi).push(chu); console.log((dk ? 'đạt  ' : 'HỎNG ') + chu); };
const LOAI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
const may = () => new Promise(xong => { const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': LOAI[path.extname(p).toLowerCase()] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1', () => xong(s)); });
const KHO = [['doc', 390, 844, 1], ['nho', 360, 640, 1], ['ngang', 844, 390, 1], ['maytinh', 1280, 720, 0]].filter(k => !process.argv[2] || k[0] === process.argv[2]);
const SO_CU = { thoc: 1234, giong: 2, co: [0, 2], ky: 54321, xa: 2100, lan: 40, mo: 4, da: [0, 1, 2, 3, 4, 5, 6], hoc: { nhay: 1, trung: 1, dap: 1, truot: 1, luon: 1, bo: 1, lao: 1, trum: 1 }, viec: [], xong: { cao: 1 }, soViec: 6, viecMoi: 0, tong: { cao: 2, dap: 90 } };

(async () => {
  const { chromium } = require('playwright'), s = await may(), goc = `http://127.0.0.1:${s.address().port}/game/ganangdong.html`;
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  for (const [ten, W, H, cham] of KHO) {
    const ctx = await br.newContext({ viewport: { width: W, height: H }, hasTouch: !!cham, isMobile: !!cham }), page = await ctx.newPage(), js = []; page.setDefaultTimeout(120000); // máy vẽ phần mềm chậm, nhất là cỡ máy tính
    page.on('pageerror', e => js.push(e.message)); page.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load resource|ERR_|net::|CORS|fetch/i.test(t)) js.push(t); if (m.type() === 'warning' && /Gà năng động/.test(t) && !/gửi được điểm/.test(t)) js.push(t); });
    await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    await page.addInitScript(o => { if (!localStorage.getItem('gnd_luu')) localStorage.setItem('gnd_luu', o); localStorage.setItem('player_name', 'maythu01'); /* trang hỏi tên người chơi lần đầu */ }, JSON.stringify(SO_CU));
    const anh = n => page.screenshot({ path: path.join(OUT, `${ten}-${n}.png`), timeout: 120000 });
    try {
      await page.goto(goc); await page.waitForFunction(() => window.GND && GND.thu && GND.thu.tt === 'cho', null, { timeout: 90000 });
      const L = await page.evaluate(() => ({ ky: GND.LUU.ky, thoc: GND.LUU.thoc, co: GND.LUU.co, giong: GND.LUU.giong, da: GND.LUU.da, tong: GND.LUU.tong.cao, soViec: GND.LUU.soViec }));
      dung(L.ky === 54321 && L.thoc === 1234 && L.giong === 2 && L.co.join() === '0,2' && L.da.join() === '0,1,2,3,4,5,6' && L.tong === 2 && L.soViec === 6, `${ten}: sổ lưu cũ còn nguyên ${JSON.stringify(L)}`);
      const nut = await page.evaluate(() => { const thay = q => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), thay: c.visibility !== 'hidden' && c.display !== 'none' && r.width > 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, chu: e.textContent.trim() }; }; return { chan: thay('.tbFooter'), nha: thay('[data-home]') }; });
      dung(nut.chan && nut.chan.thay && /developed by Tran Gia Bao/.test(nut.chan.chu), `${ten}: còn dòng phiên bản ở chân trang (${nut.chan && nut.chan.chu})`); dung(nut.nha && nut.nha.thay, `${ten}: còn nút về trang chủ`);
      await anh('0-cho');
      // bộ tranh
      await page.click('#nutBo'); await page.waitForTimeout(ten === 'nho' ? 1500 : 9000); const o = await page.evaluate(() => ({ n: document.querySelectorAll('#day article').length, khoa: document.querySelectorAll('#day article.khoa').length }));
      dung(o.n === 10 && o.khoa === 3, `${ten}: bộ tranh có ${o.n} tờ, ${o.khoa} tờ chưa chạy tới`); await page.evaluate(() => { const d = document.querySelector('#day'); d.scrollLeft = d.children[2].offsetLeft - 60; }); await page.waitForTimeout(500); await anh('1-botranh'); await page.click('#bo .dong');

      for (const [tr, trum, mau] of [[9, 'cu', ['d0', 'd0d', 's0', 's0s', 'o0']], [7, 'gau', ['b8', 'w8', 'w8b', 'i8', 'l8']], [8, 'ret', ['b9', 'r9', 'r9r', 'o9', 'l9', 'f9']]]) {
        if (ten === 'nho' && tr === 7) continue;
        await page.evaluate(([tr, mau, trum]) => {
          GND.thu.chon(tr); GND.thu.batDau(true); const S = GND.thu.S; S.hang = mau.concat(['nghi', '!' + trum, '@trum', 'nghi', 'nghi', '$']);
          // bất tử để đi tới cùng, tự nhảy và trượt lung tung; mọi thứ khác là luật thật
          window.__gap = {}; window.__tt = {}; window.__ho = 0; clearInterval(window.__h); let i = 0; window.__h = setInterval(() => { const S = GND.thu.S; if (!S || S.het) return; if (window.__batTu !== false) { S.mien = 9; S.trui = false; } S.nang = 0; if (S.y < -.4 && window.__batTu !== false) { S.y = 0; S.vy = 0; S.dat = true; } for (const e of S.vat) if (e.x > S.x - 3 && e.x < S.x + 12) window.__gap[e.k] = 1; if (S.trum) window.__tt[S.trum.k + ':' + S.trum.tt] = 1; if (window.__batTu !== false) { i++; if (i % 26 === 0) S.bamNhay(); else if (i % 26 === 9) S.thaNhay(); else if (i % 26 === 17 && S.dat) S.bamXuong(); else if (i % 26 === 20) S.thaXuong(); } }, 30);
        }, [tr, mau, trum]);
        await page.waitForTimeout(1500); await anh(`2-${trum}-duong1`); await page.waitForTimeout(3500); await anh(`2-${trum}-duong2`);
        // chạy tua tới trùm (vẫn từng bước luật thật)
        await page.evaluate(() => { const S = GND.thu.S; for (let i = 0; i < 60 * 120 && !S.trum; i++) { S.mien = 9; S.trui = false; S.nang = 0; if (S.y < -.4) { S.y = 0; S.vy = 0; S.dat = true; } S.buoc(1 / 60); for (const e of S.vat) if (e.x > S.x - 3 && e.x < S.x + 12) window.__gap[e.k] = 1; if (S.ev.length > 40) S.ev.length = 0; } });
        await page.waitForFunction(k => GND.thu.S.trum && GND.thu.S.trum.k === k, trum, { timeout: 60000 }); await page.waitForTimeout(2600); await anh(`3-${trum}-1`);
        const hud = await page.evaluate(() => ({ ten: document.querySelector('#trum b').textContent, tim: document.querySelectorAll('#trum span i').length, on: document.querySelector('#trum').classList.contains('on') })); dung(hud.on && hud.tim === 4 && /Cú|Gấu|Rết/.test(hud.ten), `${ten}: bảng trùm hiện "${hud.ten}" ${hud.tim} mạng`);
        // đánh: chờ trùm kiệt sức rồi phun lửa ớt vào mặt nó (đòn thật của người chơi), đủ bốn lần
        let hinh = 2; for (let lan = 0; lan < 4; lan++) {
          await page.evaluate(() => { const S = GND.thu.S; let n = 0; while (S.trum && !S.trum.xong && S.trum.tt !== 'ho' && n++ < 60 * 60) { S.mien = 9; S.trui = false; S.nang = 0; S.buoc(1 / 60); window.__tt[S.trum.k + ':' + S.trum.tt] = 1; for (const e of S.vat) if (e.x > S.x - 3 && e.x < S.x + 12) window.__gap[e.k] = 1; if (n % 60 === 0 && n < 400) S.ev.length = Math.min(S.ev.length, 40); } });
          if (lan < 1) { await page.waitForTimeout(350); await anh(`3-${trum}-${hinh++}-ho`); } await page.evaluate(() => { GND.thu.S.ot = 3; }); await page.waitForFunction(n => { const S = GND.thu.S, c = S.trum; if (S.ot < 1) S.ot = 3; return !c || c.xong || c.mau <= n; }, 3 - lan, { timeout: 60000 }); await page.evaluate(() => { GND.thu.S.ot = 0; });
          if (lan < 3 && ten !== 'nho') { await page.waitForTimeout(2200 + lan * 400); await anh(`3-${trum}-${hinh++}`); }
        }
        await page.waitForFunction(k => { const c = GND.thu.S.trum; return !c || c.k !== k || c.xong; }, trum, { timeout: 60000 }); // trúng đòn cuối, trùm lảo đảo gần một giây trong tranh rồi mới thua; máy vẽ phần mềm chạy chậm nên chờ rộng tay
        const kq = await page.evaluate(k => ({ dem: GND.thu.S.dem[k], gap: Object.keys(window.__gap).join(''), tt: Object.keys(window.__tt).length }), trum); dung(kq.dem === 1, `${ten}: hạ được ${trum} sau bốn lần trúng, đã gặp [${kq.gap}], ${kq.tt} thế trùm`); (globalThis.gap = globalThis.gap || new Set()); for (const c of kq.gap) globalThis.gap.add(c);
        await page.waitForTimeout(700); await anh(`4-${trum}-thang`);
        const sang = await page.evaluate(() => { const S = GND.thu.S, t0 = S.tranh; for (let i = 0; i < 60 * 30 && S.tranh === t0; i++) { S.mien = 9; S.trui = false; S.nang = 0; if (S.y < -.4) { S.y = 0; S.vy = 0; S.dat = true; } S.buoc(1 / 60); } return [t0, S.tranh, GND.THU[(GND.VI(t0) + 1) % GND.SO]]; }); dung(sang[1] === sang[2], `${ten}: qua trùm thì sang đúng bức kế (${sang.join(' → ')})`); await page.waitForTimeout(900);
      }
      // ngã thật rồi xem tờ kết quả
      await page.evaluate(() => { window.__batTu = false; const S = GND.thu.S; S.non = false; S.hoiSinh = 0; S.vang = 0; S.lon = 0; S.mien = 0; S.trui = true; for (let i = 0; i < 12; i++) { const x = S.x + 5 + i * 2; S.vat.push({ k: 'R', x, xm: x, y: 0, c: 0, tr: S.tranh, kieu: 0, qua: false }); } }); // dựng một dãy chồng gỗ trước mặt: gà trụi lông đâm phải là ngã theo đúng luật
      await page.waitForFunction(() => GND.thu.tt === 'ket', null, { timeout: 120000 }); await page.waitForTimeout(1500); await anh('5-ket');
      const sau = await page.evaluate(() => { const l = JSON.parse(localStorage.getItem('gnd_luu')); return { ky: l.ky, da: l.da, lan: l.lan, thoc: l.thoc, cu: l.tong.cu }; }); dung(sau.ky >= 54321 && sau.lan === 41 && sau.thoc >= 1234, `${ten}: ghi sổ sau ván ${JSON.stringify(sau)}`);
      await page.evaluate(() => { window.__batTu = true; }); await page.click('#chayLai'); await page.waitForFunction(() => GND.thu.tt === 'choi', null, { timeout: 120000 }); dung(true, `${ten}: chạy lại được`);
      if (ten === 'maytinh') { // thời gian dựng một khung hình (vẽ phần mềm): ba bức mới so với bảy bức cũ
        const t = await page.evaluate(async () => { clearInterval(window.__h); const o = {}; for (const tr of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) { GND.thu.chon(tr); GND.thu.batDau(true); const S = GND.thu.S; for (let i = 0; i < 60 * 14; i++) { S.mien = 9; S.trui = false; S.nang = 0; if (S.y < -.4) { S.y = 0; S.vy = 0; S.dat = true; } S.buoc(1 / 60); } S.ev.length = 0; const h = setInterval(() => { S.mien = 9; S.trui = false; S.nang = 0; if (S.y < -.4) { S.y = 0; S.vy = 0; S.dat = true; } }, 16); let n = 0; const t0 = performance.now(); await new Promise(x => { const f = () => { if (++n < 40) requestAnimationFrame(f); else x(); }; requestAnimationFrame(f); }); clearInterval(h); o[tr] = +((performance.now() - t0) / 40).toFixed(1); } return o; });
        const cu = [0, 1, 2, 3, 4, 5, 6].map(i => t[i]), moi = [7, 8, 9].map(i => t[i]); dung(Math.max(...moi) <= Math.max(...cu) * 1.35, `thời gian một khung (ms, vẽ phần mềm): cũ ${cu.join(' ')} | mới ${moi.join(' ')}`);
      }
    } catch (e) { dung(false, `${ten}: ${e.message.split('\n')[0]}`); await anh('loi').catch(() => { }); }
    dung(!js.length, `${ten}: không có lỗi JavaScript${js.length ? ': ' + [...new Set(js)].slice(0, 5).join(' | ') : ''}`); await ctx.close();
  }
  // m (mai rùa văng) chỉ có khi đạp trúng rùa; cỡ "nho" bỏ qua Đèo tuyết cho nhanh nên không đếm
  if (KHO.some(k => k[0] !== 'nho')) { const thieu = [...'BWyibstmPzfu'].filter(c => !(globalThis.gap || new Set()).has(c)); dung(!thieu.filter(c => c !== 'm').length, `gặp đủ quái và bẫy mới${thieu.length ? ', thiếu ' + thieu.join('') : ''}`); }
  await br.close(); s.close(); fs.writeFileSync(path.join(OUT, `ket-qua${process.argv[2] ? '-' + process.argv[2] : ''}.txt`), (loi.length ? 'HỎNG:\n' + loi.join('\n') + '\n\n' : '') + 'ĐẠT:\n' + bao.join('\n') + '\n'); console.log(loi.length ? `\n${loi.length} chỗ hỏng` : '\nTất cả đạt'); process.exit(loi.length ? 1 : 0);
})();
