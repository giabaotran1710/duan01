/* Pháp sư phép - mở camera trước, gửi khung hình cho worker, trả về dáng tay mới nhất. */
import { docTay } from './ps-doc.js';
const CAT = 0.6;
export function taoTay(video, on) {
  let may = null, san = null, luong = null, ban = false, luc = -1, cu = null, gan = 0;                 // gan 1: soi phần giữa khung hình, để thấy tay ở xa
  const C = { tay: null, lucTay: -9e9, ms: 0, bang: '', so: 0,
    nap() {                                            // tải thư viện một lần
      return san ||= new Promise((ok, hong) => {
        const goc = new URL('./', import.meta.url).href; may = new Worker(new URL('ps-worker.js', import.meta.url), { type: 'module' });
        may.onerror = e => hong(new Error(e.message || 'worker'));
        may.onmessage = e => { const m = e.data;
          if (m.k === 'tai') on.tai(m.v); else if (m.k === 'san') { C.bang = m.bang; ok(); } else if (m.k === 'loi') hong(new Error(m.chu)); else if (m.k === 'loiAnh') console.error('Pháp sư phép: ' + m.chu);
          else if (m.k === 'tay') { ban = false; C.ms += (m.ms - C.ms) * 0.1; C.so++; if (m.r) { cu = docTay(m.r.l, m.r.W, m.w, m.h, cu); if (gan) cu.co *= CAT; C.tay = cu; C.lucTay = performance.now(); on.tay(cu); } else { cu = null; gan ^= 1; } } };
        may.postMessage({ k: 'mo', goc, w: video.videoWidth || 480, h: video.videoHeight || 640 });
      }).catch(e => { san = null; may && may.terminate(); throw e; });
    },
    async moCam() {
      if (luong && luong.active) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('không có camera'), { name: 'NotAllowedError' });
      luong = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
      video.srcObject = luong; await video.play();
    },
    dong() { if (luong) luong.getTracks().forEach(t => t.stop()); luong = null; video.srcObject = null; C.tay = cu = null; ban = false; },
    get mo() { return !!(luong && luong.active); },
    async chay(now) {
      if (ban || !C.mo || !C.bang || video.readyState < 2 || video.currentTime === luc) return;
      ban = true; luc = video.currentTime; try { const w = video.videoWidth, h = video.videoHeight, anh = await (gan ? createImageBitmap(video, w * (1 - CAT) / 2, h * (1 - CAT) / 2, w * CAT, h * CAT) : createImageBitmap(video)); may.postMessage({ k: 'anh', anh, t: now }, [anh]); } catch (e) { ban = false; }
    } };
  return C;
}
