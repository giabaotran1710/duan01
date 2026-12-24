import { taoNhan } from './ps-nhan.js';
import { taoSang } from './ps-doc.js';
let S = null;
let N = null;
self.onmessage = async e => {
  const m = e.data;
  if (m.k === 'mo') { try { N = await taoNhan(m.goc, v => self.postMessage({ k: 'tai', v }), m.w, m.h); self.postMessage({ k: 'san', bang: N.bang }); } catch (er) { self.postMessage({ k: 'loi', chu: String(er && er.message || er) }); } return; }
  if (m.k === 'anh') { let r = null, t0 = performance.now(); try { let a = m.anh; try { S ||= taoSang((w, h) => new OffscreenCanvas(w, h)); a = S.sua(m.anh); } catch (e) {} r = N.nhan(a, m.t); } catch (er) { self.postMessage({ k: 'loiAnh', chu: String(er && er.message || er) }); try { if (await N.doiCPU()) self.postMessage({ k: 'san', bang: 'CPU' }); } catch (e2) { self.postMessage({ k: 'loiAnh', chu: String(e2) }); } } const w = m.anh.width, h = m.anh.height; m.anh.close(); self.postMessage({ k: 'tay', r, w, h, t: m.t, ms: performance.now() - t0 }); }
};
