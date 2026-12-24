/* Pháp sư phép - nạp MediaPipe Hand Landmarker và nhận 21 điểm từ một khung hình. Chạy trong worker để game không khựng. */
const CO_WASM = 13793942, CO_MO_HINH = 7819105;
export async function taoNhan(goc, tien, kw = 480, kh = 640) {
  // MediaPipe tự gửi số liệu sử dụng về Google mỗi phút; chặn lại để không có gì của người chơi rời khỏi máy.
  const dem = { w: 0, m: 0 }, bao = () => tien((dem.w / CO_WASM + dem.m / CO_MO_HINH * 0.6) / 1.6);
  const theo = (r, k) => { if (!r.body || !r.ok) return r; const d = r.body.getReader(); return new Response(new ReadableStream({ async pull(c) { const { done, value } = await d.read(); if (done) return c.close(); dem[k] += value.length; bao(); c.enqueue(value); } }), { headers: { 'Content-Type': k === 'w' ? 'application/wasm' : 'application/octet-stream' } }); };
  let kho = null;                                      // giữ lại tệp wasm để lần thử CPU không phải tải lại
  const cu = self.fetch.bind(self); self.fetch = (u, o) => String(u.url || u).startsWith('https://odml.pa.googleapis.com/') ? Promise.resolve(new Response('')) : /\.wasm(\?|$)/.test(String(u.url || u)) ? (kho ||= cu(u, o).then(r => { if (!r.ok) throw new Error('wasm ' + r.status); return theo(r, 'w').arrayBuffer(); })).then(d => new Response(d, { headers: { 'Content-Type': 'application/wasm' } })) : cu(u, o);
  const [{ HandLandmarker }, moHinh] = await Promise.all([import(goc + 'mp/vision_bundle.js'), cu(goc + 'mp/hand_landmarker.bin').then(r => { if (!r.ok) throw new Error('mô hình ' + r.status); return theo(r, 'm').arrayBuffer(); })]);
  const bo = d => ({ wasmLoaderPath: goc + 'mp/vision_wasm_module_internal.js' + (d === 'CPU' ? '?cpu' : ''),       // lần thử lại cần địa chỉ khác, vì mô-đun đã nạp rồi thì trình duyệt không chạy lại
    wasmBinaryPath: goc + 'mp/vision_wasm_module_internal.wasm' });
  const mo = d => HandLandmarker.createFromOptions(bo(d), { baseOptions: { modelAssetBuffer: new Uint8Array(moHinh.slice(0)), delegate: d }, runningMode: 'VIDEO', numHands: 1, minHandDetectionConfidence: 0.5, minHandPresenceConfidence: 0.35, minTrackingConfidence: 0.35 });
  const thu = async d => { const h = await mo(d), c = new OffscreenCanvas(kw, kh); c.getContext('2d').fillRect(0, 0, kw, kh); h.detectForVideo(c, 1); h.detectForVideo(c, 34); return h; };      // chạy nháp hai khung để dịch shader trước và lộ lỗi sớm
  let may, bang = 'GPU'; try { may = await thu('GPU'); } catch (e) { console.warn('Pháp sư phép: không dùng được GPU, chuyển sang CPU', e); bang = 'CPU'; may = await thu('CPU'); }
  let truoc = 34;
  return { get bang() { return bang; }, async doiCPU() { if (bang === 'CPU') return false; bang = 'CPU'; may = await thu('CPU'); truoc = 34; return true; }, nhan(anh, t) { truoc = Math.max(truoc + 1, Math.round(t)); const r = may.detectForVideo(anh, truoc), l = r.landmarks || []; return l.length ? { l: l[0], W: r.worldLandmarks[0], tin: r.handedness && r.handedness[0] ? r.handedness[0][0].score : 1 } : null; } };
}
