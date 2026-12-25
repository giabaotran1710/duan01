/* Người giữ cửa: luật chơi và bộ giải. Chạy được cả trong trình duyệt lẫn node.
   Thời gian chia thành nhịp 0..T và chỉ trôi khi người chơi bước. Bước vào gương thì chiều thời gian đảo lại,
   các bản thân cũ vẫn đi lại đúng đường cũ. Cửa khoá vẫn đi qua được nhưng thành "nợ": đúng nhịp ấy phải có
   một bản thân đứng trên nút của cửa.

   Ô: # tường · . sàn · @ chỗ đứng đầu · M gương · > lối ra cho người đi xuôi · < lối ra cho người đi ngược
      A B C cửa khoá, a b c nút (đủ mọi nút cùng chữ mới mở) · X Y cửa sập (nhấn nút x y thì đóng)
      + ô chỉ người đi xuôi bước được · - ô chỉ người đi ngược bước được */
(function (G) {
'use strict';
const NGC = G.NGC = G.NGC || {};
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], CHU = 'URDL', CHO = 4; // hướng: trên, phải, dưới, trái; 4 = đứng chờ
NGC.DX = DX; NGC.DY = DY; NGC.CHU = CHU + 'W'; NGC.CHO = CHO;
const laCua = c => c >= 'A' && c <= 'C', laNut = c => c >= 'a' && c <= 'c', laSap = c => c === 'X' || c === 'Y', laNutSap = c => c === 'x' || c === 'y';
const dac = c => c === '#' || c === 'M' || c === '>' || c === '<';
NGC.laCua = laCua; NGC.laNut = laNut; NGC.laSap = laSap; NGC.laNutSap = laNutSap; NGC.dac = dac;

NGC.nap = function (lv) {
  const m = typeof lv.m === 'string' ? lv.m.split('/') : lv.m, h = m.length, w = m[0].length, o = m.join('').split('');
  const B = { w, h, T: lv.T, o, dau: o.indexOf('@'), ra: -1, mau: 0, nut: {}, cua: {} };
  o.forEach((c, i) => {
    if ((c === '>' || c === '<') && (!lv.mau || lv.mau === (c === '>' ? 1 : -1))) { B.ra = i; B.mau = c === '>' ? 1 : -1; } // hai lối ra thì lv.mau chọn lối của người chơi
    if (laNut(c) || laNutSap(c)) (B.nut[c.toUpperCase()] = B.nut[c.toUpperCase()] || []).push(i);
    if (laCua(c) || laSap(c)) (B.cua[c] = B.cua[c] || []).push(i);
  });
  return B;
};

/* ---------- một ván ---------- */
class Van {
  constructor(lv) { this.lv = lv; this.B = NGC.nap(lv); this.lamLai(); }
  // lv.san: những người đã có mặt sẵn trong phòng [{d, t0, p:[ô], h:[hướng]}], họ đi đúng đường cũ như mọi bản thân cũ
  lamLai() {
    const san = this.lv.san || []; this.nSan = san.length; this.doan = san.map(s => ({ d: s.d, t0: s.t0, p: s.p.slice(), h: (s.h || []).slice(), ra: s.ra }));
    this.doan.push({ d: 1, t0: 0, p: [this.B.dau], h: [-1] }); this.nhatKy = []; this.muon = []; this.xong = false;
    for (const s of san) s.p.forEach((o, i) => { const c = this.B.o[o], t = s.t0 + s.d * i; if (laCua(c) && !this.muon.some(m => m.c === c && m.t === t)) this.muon.push({ c, t }); });
  }
  get cuoi() { return this.doan[this.doan.length - 1]; }
  get d() { return this.cuoi.d; }
  get t() { const s = this.cuoi; return s.t0 + s.d * (s.p.length - 1); }
  get o() { const s = this.cuoi; return s.p[s.p.length - 1]; }
  get buoc() { return this.doan.reduce((a, s, i) => i < this.nSan ? a : a + s.p.length - 1, 0); }
  get luot() { return this.doan.length - this.nSan; }
  // vị trí của đoạn s ở nhịp t (-1 nếu đoạn ấy không có mặt)
  static o(s, t) { const i = (t - s.t0) * s.d; return i >= 0 && i < s.p.length ? s.p[i] : -1; }
  // các ô có người ở nhịp t
  nguoi(t) { const R = []; for (const s of this.doan) { const p = Van.o(s, t); if (p >= 0) R.push(p); } return R; }
  duNut(c, t, them) { const N = this.B.nut[c]; if (!N) return false; const R = this.nguoi(t); if (them !== undefined) R.push(them); return N.every(i => R.includes(i)); }
  // các món nợ chưa trả: [{c, t}]
  no() { return this.muon.filter(m => !this.duNut(m.c, m.t)); }
  // thử một hướng; không đổi gì. Trả về {loai} hoặc {loai:'khong', vi}
  xet(k) {
    const B = this.B, t = this.t, d = this.d, o = this.o; if (this.xong) return { loai: 'khong', vi: 'xong' };
    let q = o;
    if (k !== CHO) {
      const x = o % B.w + DX[k], y = (o / B.w | 0) + DY[k]; if (x < 0 || y < 0 || x >= B.w || y >= B.h) return { loai: 'khong', vi: 'tuong' };
      q = y * B.w + x; const c = B.o[q];
      if (c === '#') return { loai: 'khong', vi: 'tuong', q };
      // kính một màu: quay đầu ngay trên đó thì bản thân mới đứng sai chiều
      if (c === 'M' && (B.o[o] === '+' || B.o[o] === '-')) return { loai: 'khong', vi: 'kinhmau', q };
      if (c === 'M') return this.cuoi.p.length < 2 && this.luot > 1 ? { loai: 'khong', vi: 'vuavao', q } : { loai: 'guong', q };
      if (c === '>' || c === '<') { if ((c === '>' ? 1 : -1) !== d) return { loai: 'khong', vi: 'saichieu', q }; const n = this.no(); return n.length ? { loai: 'khong', vi: 'conno', no: n, q } : { loai: 'ra', q }; }
    }
    const u = t + d; if (u < 0 || u > B.T) return { loai: 'khong', vi: u < 0 ? 'hetdau' : 'hetcuoi', q };
    const c = B.o[q]; if (c === '+' && d < 0) return { loai: 'khong', vi: 'chixuoi', q }; if (c === '-' && d > 0) return { loai: 'khong', vi: 'chinguoc', q };
    for (let i = 0; i < this.doan.length - 1; i++) { const s = this.doan[i], a = Van.o(s, u); if (a === q) return { loai: 'khong', vi: 'cham', q, ai: i }; if (q !== o && a === o && Van.o(s, t) === q) return { loai: 'khong', vi: 'xuyen', q, ai: i }; }
    if (laSap(c) && this.duNut(c, u, q)) return { loai: 'khong', vi: 'sap', q };
    if (laNutSap(c)) { const C = c.toUpperCase(); if (this.nguoi(u).some(i => B.o[i] === C) && this.duNut(C, u, q)) return { loai: 'khong', vi: 'depsap', q }; }
    return { loai: k === CHO ? 'cho' : 'di', q, muon: laCua(c) && !this.duNut(c, u, q) ? c : '' };
  }
  lam(k) {
    const r = this.xet(k); if (r.loai === 'khong') return r;
    const truoc = this.no().length; r.t = this.t; r.d = this.d; r.tu = this.o;
    if (r.loai === 'guong') this.doan.push({ d: -this.d, t0: this.t, p: [this.o], h: [k] });
    else if (r.loai === 'ra') { this.xong = true; this.cuoi.ra = k; }
    else { const s = this.cuoi; s.p.push(r.q); s.h.push(k === CHO ? s.h[s.h.length - 1] : k); if (r.muon && !this.muon.some(m => m.c === r.muon && m.t === this.t)) { this.muon.push({ c: r.muon, t: this.t }); r.moi = true; } }
    this.nhatKy.push(k); r.den = this.t; r.tra = r.moi ? 0 : truoc - this.no().length; return r;
  }
  lui() {
    if (!this.nhatKy.length) return false; const k = this.nhatKy.pop(), s = this.cuoi;
    if (this.xong) { this.xong = false; delete s.ra; return true; }
    if (s.p.length === 1 && this.luot > 1) { this.doan.pop(); return true; }
    const t = this.t, c = this.B.o[this.o]; s.p.pop(); s.h.pop();
    if (laCua(c) && !this.nguoi(t).some(i => this.B.o[i] === c)) this.muon = this.muon.filter(m => !(m.c === c && m.t === t));
    void k; return true;
  }
  chuoi() { return this.nhatKy.map(k => NGC.CHU[k]).join(''); }
  static tua(lv, chuoi) { const v = new Van(lv); for (const c of chuoi) { const r = v.lam(NGC.CHU.indexOf(c)); if (r.loai === 'khong') return null; } return v; }
}
NGC.Van = Van;

/* ---------- bộ giải ----------
   Nhìn theo thời gian của căn phòng: mỗi lần soi gương sinh ra hoặc xoá đi một cặp bản thân. Đi từ nhịp 0 tới T,
   mỗi trạng thái là chỗ đứng của mọi bản thân CHƯA đi xong; những bản thân cũ đã cố định trong ván.
   v: ván đang chơi. m: số đoạn đường còn lại kể cả đoạn đang đi. Trả về {buoc, duong} hoặc null; 'nang' nếu quá tầm. */
const CHUA = 62, HET = 63;
function giaiM(v, m, tran, han) {
  const B = v.B, T = B.T, N = B.w * B.h; if (N > 62 * 2) return 'nang';
  const id = new Int16Array(N).fill(-1), oo = []; for (let i = 0; i < N; i++) if (!dac(B.o[i])) { id[i] = oo.length; oo.push(i); }
  const n = oo.length; if (n > 61) return 'nang';
  const loai = oo.map(i => B.o[i]), ke = [], guong = [], loiRa = [];
  oo.forEach((o, a) => { const K = [a]; for (let k = 0; k < 4; k++) { const q = o + DX[k] + DY[k] * B.w, c = B.o[q]; if (c === 'M') guong[a] = true; else if (c === '>' || c === '<') { if (q === B.ra) loiRa[a] = true; } else if (c && c !== '#') K.push(id[q]); } ke.push(K); });
  const d0 = v.d, t0 = v.t, x0 = id[v.o], chieu = i => i % 2 ? -d0 : d0; if (chieu(m - 1) !== B.mau) return null;
  const moi = v.cuoi.p.length > 1 || v.luot === 1; // đoạn hiện tại đã bước được bước nào chưa
  // người cũ theo nhịp
  const cu = []; for (let t = 0; t <= T; t++) { const R = []; v.doan.forEach((s, i) => { if (i === v.doan.length - 1 && t === t0) return; const p = Van.o(s, t); if (p >= 0) R.push(id[p]); }); cu.push(R); }
  const cuS = []; for (let t = 0; t < T; t++) { const R = []; v.doan.forEach(s => { const a = Van.o(s, t), b = Van.o(s, t + 1); if (a >= 0 && b >= 0 && a !== b) R.push(id[a] * 64 + id[b]); }); cuS.push(R); }
  const nut = {}; for (const c in B.nut) nut[c] = B.nut[c].map(i => id[i]);
  const co = new Uint8Array(64);
  function hopLe(t, P, trung) { // P: chỗ đứng từng đoạn; trung[i]: đoạn i và i+1 được trùng ô
    const C = cu[t]; co.fill(0); for (const p of C) co[p] = 1; let ok = true;
    for (let i = 0; i < m && ok; i++) { const p = P[i]; if (p >= 60) continue; if (C.includes(p) && !(i === 0 && t === t0)) ok = false; for (let j = i + 1; j < m; j++) if (P[j] === p && !(j === i + 1 && trung[i])) ok = false; const c = loai[p]; if (c === '+' && chieu(i) < 0 || c === '-' && chieu(i) > 0) ok = false; }
    if (!ok) return false; for (let i = 0; i < m; i++) if (P[i] < 60) co[P[i]] = 1;
    for (const c in nut) { const du = nut[c].every(i => co[i]), cua = B.cua[c]; if (!cua) continue; const trong = cua.some(i => co[id[i]]); if (trong && (laCua(c) ? !du : du)) return false; }
    return true;
  }
  const goi = P => { let s = 0; for (let i = m - 1; i >= 0; i--) s = s * 64 + P[i]; return s; }, mo = s => { const P = []; for (let i = 0; i < m; i++) { P.push(s % 64); s = Math.floor(s / 64); } return P; };
  const lop = []; for (let t = 0; t <= T; t++) lop.push(new Map()); let dem = 0, tot = null;
  const them = (t, s, c, cha) => { const a = lop[t].get(s); if (!a) { lop[t].set(s, [c, cha]); dem++; } else if (c < a[0]) { a[0] = c; a[1] = cha; } };
  const gs = [], rs = []; for (let i = 0; i < n; i++) { if (guong[i]) gs.push(i); if (loiRa[i]) rs.push(i); }
  // các đoạn có thể xuất hiện ở nhịp t
  function sinh(t, P, trung, i, f) {
    if (i >= m) { f(P, trung); return; }
    if (P[i] !== CHUA) { sinh(t, P, trung, i + 1, f); return; }
    if (chieu(i) > 0) { // đoạn xuôi: chỉ đoạn 0 tự xuất hiện, còn lại sinh cùng đoạn ngược đứng trước
      if (i === 0) { if (t === t0) { P[0] = x0; sinh(t, P, trung, 1, f); P[0] = CHUA; } else if (t < t0) sinh(t, P, trung, 1, f); return; }
      sinh(t, P, trung, i + 1, f); return;
    }
    if (i === 0 && t > t0) return; // đoạn ngược đầu phải có mặt ở nhịp t0
    if (!(i === 0 && t === t0)) sinh(t, P, trung, i + 1, f);
    if (i === m - 1) { for (const c of rs) { if (i === 0 && t === t0 && c !== x0) continue; P[i] = c; sinh(t, P, trung, i + 1, f); } P[i] = CHUA; }
    else if (P[i + 1] === CHUA) { for (const c of gs) { if (i === 0 && t === t0 && (c !== x0 || !moi)) continue; P[i] = P[i + 1] = c; trung[i] = 1; sinh(t, P, trung, i + 2, f); } P[i] = P[i + 1] = CHUA; trung[i] = 0; }
  }
  let nhip = 0; const QUA_GIO = {};
  const vao = (t, P, c, cha) => sinh(t, P, new Uint8Array(m + 1), 0, (Q, tr) => {
    if (han && !(++nhip & 1023) && Date.now() > han) throw QUA_GIO;
    if (d0 < 0 && t === t0 && Q[0] !== x0) return;
    const tr2 = tr.slice(); for (let i = 0; i + 1 < m; i++) if (chieu(i) > 0 && Q[i] < 60 && Q[i] === Q[i + 1] && guong[Q[i]]) tr2[i] = 1;
    if (hopLe(t, Q, tr2)) them(t, goi(Q), c, cha);
  });
  try {
  vao(0, new Array(m).fill(CHUA), 0, -1);
  for (let t = 0; t <= T; t++) {
    if (dem > tran) return 'nang';
    for (const [s, [c, ]] of lop[t]) {
      const P = mo(s), ev = [];
      for (let i = 0; i + 1 < m; i++) if (chieu(i) > 0 && P[i] < 60 && P[i] === P[i + 1] && guong[P[i]] && !(i === 0 && t === t0 && !moi)) ev.push(i);
      if (chieu(m - 1) > 0 && P[m - 1] < 60 && loiRa[P[m - 1]]) ev.push(100 + m - 1);
      for (let mk = 0; mk < 1 << ev.length; mk++) {
        const Q = P.slice(); ev.forEach((e, j) => { if (mk >> j & 1) { if (e >= 100) Q[e - 100] = HET; else Q[e] = Q[e + 1] = HET; } });
        if (d0 < 0 && t === t0) { if (Q[0] !== x0) continue; Q[0] = HET; }
        let hong = false; for (let i = 0; i + 1 < m; i++) if (Q[i] < 60 && Q[i] === Q[i + 1] && chieu(i) > 0) hong = true; if (hong) continue;
        const dd = []; let het = true; for (let i = 0; i < m; i++) { if (Q[i] < 60) dd.push(i); if (Q[i] !== HET) het = false; }
        if (het) { // mọi đoạn đã xong: phần còn lại của đêm chỉ có người cũ, nợ cũ phải tự đủ
          if (tot && tot.c <= c) continue; let ok = true; for (let u = t + 1; u <= T && ok; u++) ok = hopLe(u, new Array(m).fill(HET), []); if (ok) tot = { c, t, s }; continue; }
        if (t === T) continue;
        const R = Q.slice(), cs = cuS[t];
        const di = j => {
          if (j === dd.length) {
            for (let a = 0; a < dd.length; a++) { const i = dd[a]; if (R[i] !== Q[i] && cs.includes(R[i] * 64 + Q[i])) return; for (let b = a + 1; b < dd.length; b++) { const e = dd[b]; if (Q[i] === R[e] && Q[e] === R[i] && Q[i] !== Q[e]) return; } }
            vao(t + 1, R.slice(), c + dd.length, s); return;
          }
          const i = dd[j]; for (const q of ke[Q[i]]) { R[i] = q; di(j + 1); }
        }; di(0);
      }
    }
  }
  } catch (e) { if (e === QUA_GIO) return 'nang'; throw e; }
  if (!tot) return null;
  const vet = []; let s = tot.s; for (let t = tot.t; t >= 0; t--) { vet[t] = mo(s); s = lop[t].get(s)[1]; }
  const duong = []; for (let i = 0; i < m; i++) { const P = []; for (let t = 0; t <= tot.t; t++) { const p = vet[t][i]; if (p < 60) P.push([t, oo[p]]); } if (chieu(i) < 0) P.reverse(); duong.push(P); }
  return { buoc: tot.c, duong, m };
}
/* Đổi đường đi thành chuỗi bước U R D L W (kể cả bước vào gương, ra cửa) */
function thanhChuoi(v, duong) {
  const B = v.B; let s = '', o = v.o; const huong = (a, b) => a === b ? CHO : [0, 1, 2, 3].find(k => a + DX[k] + DY[k] * B.w === b), canh = (a, x) => [0, 1, 2, 3].find(k => { const q = a + DX[k] + DY[k] * B.w; return x === 'M' ? B.o[q] === 'M' : q === B.ra; });
  duong.forEach((P, i) => { for (let j = 0; j < P.length; j++) { if (j === 0) { o = P[0][1]; continue; } s += NGC.CHU[huong(o, P[j][1])]; o = P[j][1]; } s += NGC.CHU[canh(o, i < duong.length - 1 ? 'M' : 'ra')]; });
  return s;
}
NGC.thanhChuoi = thanhChuoi; NGC.giaiM = giaiM;
NGC.giai = function (v, o) {
  o = o || {}; let nang = false; const le = v.d === v.B.mau ? 1 : 2;
  for (let m = le; m <= (o.m || 5); m += 2) { const r = giaiM(v, m, o.tran || 250000, o.han); if (r === 'nang') { nang = true; break; } if (r) { r.chuoi = thanhChuoi(v, r.duong); return r; } }
  return nang ? 'nang' : null;
};
/* Hỏi máy từ một thế đang chơi: còn đường ra thì trả {con:true, buoc, chuoi}; hết đường thì tìm xem phải lùi mấy bước {con:false, lui} */
NGC.soi = function (lv, nhatKy, o) {
  if (o && o.gio) o = Object.assign({}, o, { han: Date.now() + o.gio }); // hạn chung cho cả lượt hỏi
  const thu = n => { const v = Van.tua(lv, nhatKy.slice(0, n)); return v ? NGC.giai(v, o) : null; }, r = thu(nhatKy.length); if (r === 'nang') return { nang: true }; if (r) return { con: true, buoc: r.buoc, chuoi: r.chuoi };
  let a = 0, b = nhatKy.length; while (b - a > 1) { const g = (a + b) >> 1, k = thu(g); if (k === 'nang') return { nang: true }; if (k) a = g; else b = g; } return { con: false, lui: nhatKy.length - a };
};
if (typeof importScripts === 'function') G.onmessage = e => { let r; try { r = NGC.soi(e.data.lv, e.data.nk, e.data.o); } catch (x) { r = { nang: true }; } G.postMessage({ so: e.data.so, r }); };
if (typeof module !== 'undefined' && module.exports) module.exports = NGC;
})(typeof window !== 'undefined' ? window : globalThis);
