// Kiểm tra trang trí Giáng sinh trên trang chủ (shared/js/giangsinh.js) trong Chromium thật (Playwright):
// chụp ảnh ở cỡ điện thoại và máy tính, đo thanh đầu trang có tràn không, tuyết rơi có che chạm vào ô game không,
// nhạc có phát sau lần chạm đầu không, giảm chuyển động thì không có tuyết rơi, sau 31/12/2026 thì tắt hết.
// Chạy: node tool/giangsinh-check.js   (ảnh và ket-qua.json ở tool-out/giangsinh/)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tool-out', 'giangsinh');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8' };
const IGNORE = [/Failed to load resource/i, /net::ERR/i, /firebase|firestore|googleapis/i];

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      fs.readFile(p.endsWith(path.sep) ? path.join(p, 'index.html') : p, (err, buf) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' });
        res.end(buf);
      });
    }).listen(0, '127.0.0.1', () => resolve(srv));
  });
}

// đặt giờ giả cho trang (giữ đồng hồ chạy)
const fakeDate = (iso) => `(() => { const off = Date.parse(${JSON.stringify(iso)}) - Date.now(); const RD = Date;
  class D extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + off); } static now() { return RD.now() + off; } }
  window.Date = D; })();`;
// ghi lại AudioContext mà trang tạo để xem nhạc có chạy không
const spyAudio = `(() => { const A = window.AudioContext; if (!A) return; window.__acs = [];
  window.__osc = 0; const co = A.prototype.createOscillator; A.prototype.createOscillator = function () { window.__osc++; return co.call(this); };
  window.AudioContext = class extends A { constructor(...a) { super(...a); window.__acs.push(this); } }; })();`;

async function shot(page, name) {
  // ảnh JPEG đủ nhỏ để gửi lên GitHub (mỗi ảnh dưới ~47 KB)
  for (const q of [60, 46, 34, 24, 16, 10]) {
    const buf = await page.screenshot({ type: 'jpeg', quality: q });
    if (buf.length < 46000 || q === 10) { fs.writeFileSync(path.join(OUT, name + '.jpg'), buf); return buf.length; }
  }
}

async function run() {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/index.html`;
  const browser = await chromium.launch();
  const kq = [];
  const cases = [
    { name: 'dt-390x844', vp: { width: 390, height: 844 }, mobile: true, date: '2026-12-24T20:00:00+07:00', music: true, ice: true },
    { name: 'dt-360x640-tat-nhac', vp: { width: 360, height: 640 }, mobile: true, date: '2026-12-24T20:00:00+07:00', ice: true, mute: true },
    { name: 'mt-1366x768', vp: { width: 1366, height: 768 }, mobile: false, date: '2026-12-24T20:00:00+07:00', ice: true },
    { name: 'dt-giam-chuyen-dong', vp: { width: 390, height: 844 }, mobile: true, date: '2026-12-24T20:00:00+07:00', reduce: true, ice: true },
    { name: 'dt-het-han-01-01-2027', vp: { width: 390, height: 844 }, mobile: true, date: '2027-01-01T00:00:30+07:00', ice: true }
  ];
  for (const c of cases) {
    const ctx = await browser.newContext({ viewport: c.vp, isMobile: c.mobile, hasTouch: c.mobile, deviceScaleFactor: c.mobile ? 2 : 1,
      reducedMotion: c.reduce ? 'reduce' : 'no-preference' });
    await ctx.addInitScript(fakeDate(c.date));
    await ctx.addInitScript(spyAudio);
    if (c.mute) await ctx.addInitScript("try{localStorage.setItem('xmas_bgm_on','0')}catch(e){}");
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e.message || e)));
    page.on('console', (m) => { if (m.type() === 'error' && !IGNORE.some((r) => r.test(m.text()))) errs.push(m.text()); });
    const r = { name: c.name, date: c.date };
    try {
      await page.goto(base, { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(800);
      // bỏ qua đoạn giới thiệu (bấm Bỏ qua cũng là lần chạm đầu, nên nhạc bắt đầu từ đây)
      const skip = page.locator('#skip-intro');
      if (await skip.isVisible().catch(() => false)) { await skip.click(); }
      await page.waitForTimeout(1500);
      Object.assign(r, await page.evaluate(() => {
        const bar = document.querySelector('.h-bar'), act = document.getElementById('hActions');
        const btn = document.getElementById('xmasBgm'), cv = document.getElementById('xmasSnow');
        const tile = document.querySelector('.h-feed .h-tile');
        let hit = null;
        if (tile) { const b = tile.getBoundingClientRect(); const el = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 3); hit = !!(el && tile.contains(el)); }
        const ico = document.querySelector('.h-feed .h-ico');
        const cap = ico ? getComputedStyle(ico, '::after') : null;
        const ab = act ? act.getBoundingClientRect() : null;
        return {
          xmas: document.documentElement.classList.contains('xmas'),
          nutNhac: !!btn, nutNhacO: btn ? btn.getBoundingClientRect().width + 'x' + btn.getBoundingClientRect().height : null,
          soNutThanh: act ? act.children.length : 0,
          thanhTran: bar ? bar.scrollWidth > bar.clientWidth + 1 : null,
          nutRaNgoai: ab ? (ab.right > window.innerWidth + 1 || ab.left < 0) : null,
          trangTranNgang: document.documentElement.scrollWidth > window.innerWidth + 1,
          tuyetRoi: !!cv, tuyetChan: cv ? getComputedStyle(cv).pointerEvents : null,
          chamOGameTrung: hit,
          muTuyet: cap ? (cap.content !== 'none' && cap.backgroundImage !== 'none') : null,
          soMuTuyet: document.querySelectorAll('.h-ico').length
        };
      }));
      // số khung hình mỗi giây trong 2 giây
      r.fps = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now();
        (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(Math.round(n / 2)); })(); }));
      r.anh = [];
      r.anh.push(c.name + '-1-dau-trang (' + await shot(page, c.name + '-1-dau-trang') + ' B)');
      if (c.music) {
        await page.waitForTimeout(600);
        r.nhac = await page.evaluate(() => ({ ac: (window.__acs || []).map((a) => a.state + ' ' + a.currentTime.toFixed(1) + 's'),
          tenBai: (document.querySelector('.xmas-song') || {}).textContent || null,
          nut: (document.getElementById('xmasBgm') || {}).className || null }));
        r.anh.push(c.name + '-2-dang-phat (' + await shot(page, c.name + '-2-dang-phat') + ' B)');
        await page.click('#xmasBgm');
        await page.waitForTimeout(700);
        r.nhacSauTat = await page.evaluate(() => ({ ac: (window.__acs || []).map((a) => a.state), luu: localStorage.getItem('xmas_bgm_on'),
          nut: document.getElementById('xmasBgm').className, nhan: document.getElementById('xmasBgm').getAttribute('aria-label') }));
        await page.click('#xmasBgm');
        await page.waitForTimeout(700);
        r.nhacBatLai = await page.evaluate(() => ({ ac: (window.__acs || []).map((a) => a.state), luu: localStorage.getItem('xmas_bgm_on') }));
      }
      if (c.ice) {
        const t = page.locator('.h-feed .h-tile.is-off').first();
        if (await t.count()) {
          await t.scrollIntoViewIfNeeded();
          await page.waitForTimeout(500);
          const bb = await t.boundingBox();
          const clip = { x: Math.max(0, bb.x - 70), y: Math.max(0, bb.y - 50), width: Math.min(c.vp.width - Math.max(0, bb.x - 70), bb.width + 140), height: bb.height + 150 };
          const cshot = async (n) => { const buf = await page.screenshot({ type: 'jpeg', quality: 70, clip }); fs.writeFileSync(path.join(OUT, c.name + n + '.jpg'), buf); r.anh.push(c.name + n); };
          const st = () => page.evaluate(() => { const ti = document.querySelector('.h-feed .h-tile.is-off'); const ice = ti && ti.querySelector('.xmas-ice'); const b = ti && ti.querySelector('.h-ico>.util-btn');
            return { bang: ice ? ice.className : null, soBang: document.querySelectorAll('.xmas-ice').length, soGameBaoTri: document.querySelectorAll('.h-tile.is-off').length,
              loc: b ? getComputedStyle(b).filter + ' / ' + getComputedStyle(b).opacity : null, manh: document.querySelectorAll('.xmas-shard').length, osc: window.__osc,
              ac: (window.__acs || []).map((a) => a.state) }; });
          r.bangTruoc = await st();
          await cshot('-5-bang');
          const o0 = r.bangTruoc.osc;
          await t.click();
          await page.waitForTimeout(380);
          r.bangDangVo = await st(); r.bangDangVo.oscMoi = r.bangDangVo.osc - o0;
          await cshot('-6-dang-vo');
          await page.waitForTimeout(900);
          await cshot('-7-sau-vo');
          await page.waitForTimeout(2700);
          r.bangSau = await st();
          await cshot('-8-dong-bang-lai');
          r.urlSauCham = page.url().replace(/^.*\//, '');
        }
      }
      if (c.name === 'dt-360x640') {
        await page.mouse.wheel(0, 1400).catch(() => {});
        await page.evaluate(() => window.scrollBy(0, 1400));
        await page.waitForTimeout(900);
        r.anh.push(c.name + '-3-cuon-xuong (' + await shot(page, c.name + '-3-cuon-xuong') + ' B)');
        // mở ô tìm game: ô nhỏ trong danh sách cũng có tuyết
        await page.click('#hFindBtn').catch(() => {});
        await page.waitForTimeout(500);
        await page.fill('#hFindIn', 'co').catch(() => {});
        await page.waitForTimeout(600);
        r.anh.push(c.name + '-4-tim-game (' + await shot(page, c.name + '-4-tim-game') + ' B)');
      }
      if (c.name === 'mt-1366x768') {
        const t = page.locator('.h-feed .h-tile').first();
        await t.hover().catch(() => {});
        await page.waitForTimeout(400);
        r.anh.push(c.name + '-3-re-chuot (' + await shot(page, c.name + '-3-re-chuot') + ' B)');
      }
    } catch (e) { r.loiChay = String(e.message || e); }
    r.loiJS = errs;
    kq.push(r);
    console.log(JSON.stringify(r));
    await ctx.close();
  }
  await browser.close();
  srv.close();
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 1));
}
run().catch((e) => { console.error(e); process.exit(1); });
