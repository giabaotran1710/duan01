// Lõi tạc khối: từ ba cái bóng dựng ra một khối 3D duy nhất, nhìn mỗi hướng ra một bóng.
// Khối = giao của ba lăng trụ: A nhìn từ trước (x, y), B nhìn từ bên (z, y), C nhìn từ trên (x, -z).
// Mọi phép kiểm "lọt lỗ" đều là hình học thật: chiếu các đỉnh của khối theo hướng bay rồi so với lỗ.
(function (g) {
  'use strict';
  const N = 128, R = 1.3;            // lưới khoảng cách của bóng: N x N ô, phủ [-R, R]
  const kho = {};

  function giaiMa(b64) {
    const s = atob(b64), n = s.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = s.charCodeAt(i);
    const v = new DataView(u.buffer); let p = 1; const out = [];
    for (let k = 0; k < u[0]; k++) { const m = v.getUint16(p, true); p += 2; const q = []; for (let i = 0; i < m; i++, p += 2) q.push([v.getInt8(p) / 100, v.getInt8(p + 1) / 100]); out.push(q); }
    return out;
  }
  // khoảng cách có dấu (dương = nằm trong) từ đa giác
  function tuDaGiac(P, lapLo) {
    const d = new Float32Array(N * N), E = [];
    (lapLo ? P.slice(0, 1) : P).forEach(q => { for (let i = 0, j = q.length - 1; i < q.length; j = i++) E.push(q[j][0], q[j][1], q[i][0], q[i][1]); });
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const x = (c + .5) / N * 2 * R - R, y = (r + .5) / N * 2 * R - R; let m = 9, trong = false;
      for (let e = 0; e < E.length; e += 4) {
        const ax = E[e], ay = E[e + 1], bx = E[e + 2], by = E[e + 3], ex = bx - ax, ey = by - ay, px = x - ax, py = y - ay;
        let t = (px * ex + py * ey) / (ex * ex + ey * ey || 1); t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = px - t * ex, dy = py - t * ey, l = dx * dx + dy * dy; if (l < m) m = l;
        if ((ay > y) !== (by > y) && x < ex * (y - ay) / ey + ax) trong = !trong;
      }
      d[r * N + c] = trong ? Math.sqrt(m) : -Math.sqrt(m);
    }
    return d;
  }
  // khoảng cách có dấu từ lưới độ phủ 0..1 (chữ cái, bóng đã bù)
  function edt(f, w, h) {
    const INF = 1e9, d = new Float32Array(Math.max(w, h)), v = new Int32Array(Math.max(w, h)), z = new Float32Array(Math.max(w, h) + 1), t = new Float32Array(Math.max(w, h));
    const mot = (n, lay, dat) => {
      for (let i = 0; i < n; i++) t[i] = lay(i);
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (t[q] + q * q - t[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
      k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + t[v[k]]; }
      for (let q = 0; q < n; q++) dat(q, d[q]);
    };
    for (let x = 0; x < w; x++) mot(h, i => f[i * w + x], (i, a) => { f[i * w + x] = a; });
    for (let y = 0; y < h; y++) mot(w, i => f[y * w + i], (i, a) => { f[y * w + i] = a; });
  }
  function tuLuoi(a) {
    const n = N * N, o = new Float32Array(n), i = new Float32Array(n), d = new Float32Array(n), h = 2 * R / N;
    for (let k = 0; k < n; k++) { const v = a[k]; o[k] = v >= 1 ? 0 : v <= 0 ? 1e9 : Math.pow(Math.max(0, .5 - v), 2); i[k] = v <= 0 ? 0 : v >= 1 ? 1e9 : Math.pow(Math.max(0, v - .5), 2); }
    edt(o, N, N); edt(i, N, N);
    for (let k = 0; k < n; k++) d[k] = (Math.sqrt(i[k]) - Math.sqrt(o[k])) * h;
    return d;
  }
  function lat(d) { const o = new Float32Array(d.length); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) o[r * N + c] = d[r * N + N - 1 - c]; return o; }
  function lap(d) { // lấp lỗ bên trong: phần tường ở giữa lỗ sẽ rơi ra, nên lỗ trên tường luôn đặc
    const ngoai = new Uint8Array(N * N), st = [0]; ngoai[0] = 1;
    while (st.length) { const k = st.pop(), r = (k / N) | 0, c = k % N; for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) { const j = a * N + b; if (a >= 0 && b >= 0 && a < N && b < N && !ngoai[j] && d[j] < 0) { ngoai[j] = 1; st.push(j); } } }
    let co = false; const a = new Float32Array(N * N), h = 2 * R / N; for (let k = 0; k < a.length; k++) { a[k] = ngoai[k] ? Math.max(0, Math.min(1, d[k] / h + .5)) : 1; if (!ngoai[k] && d[k] < 0) co = true; }
    return co ? tuLuoi(a) : d;
  }
  function lay(d, u, v) {
    let x = (u + R) / (2 * R) * N - .5, y = (v + R) / (2 * R) * N - .5, ngoai = 0;
    if (x < 0) { ngoai -= x; x = 0; } else if (x > N - 1.001) { ngoai += x - N + 1.001; x = N - 1.001; }
    if (y < 0) { ngoai -= y; y = 0; } else if (y > N - 1.001) { ngoai += y - N + 1.001; y = N - 1.001; }
    const c = x | 0, r = y | 0, fx = x - c, fy = y - r, k = r * N + c;
    return (d[k] * (1 - fx) + d[k + 1] * fx) * (1 - fy) + (d[k + N] * (1 - fx) + d[k + N + 1] * fx) * fy - ngoai * 2 * R / N;
  }

  // ---- tên hình: 'ga', 'ga-' (lật ngang), '=Đ' (chữ) ----
  function chuCai(ch) {
    const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S * 2; const x = cv.getContext('2d', { willReadFrequently: true });
    x.font = '800 300px "Be Vietnam Pro", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(ch, S, S);
    const im = x.getImageData(0, 0, S * 2, S * 2).data; let x0 = 9999, x1 = 0, y0 = 9999, y1 = 0;
    for (let r = 0; r < S * 2; r++) for (let c = 0; c < S * 2; c++) if (im[(r * S * 2 + c) * 4 + 3] > 99) { if (c < x0) x0 = c; if (c > x1) x1 = c; if (r < y0) y0 = r; if (r > y1) y1 = r; }
    if (x1 < x0) return null;
    // chữ có dấu: gỡ khe trống giữa dấu và chữ, nới dấu rộng ra, để khối không bị đứt làm hai tầng
    const coMuc = r => { for (let c = x0; c <= x1; c++) if (im[(r * S * 2 + c) * 4 + 3] > 127) return true; return false; }, hang = []; let tang = 0, truocCo = true;
    for (let r = y0; r <= y1; r++) { const co = coMuc(r); if (co) { if (!truocCo) tang++; hang.push([r, tang]); } truocCo = co; }
    const cao = Array(tang + 1).fill(0), trai = Array(tang + 1).fill(9999), phai = Array(tang + 1).fill(0); hang.forEach(([r, k]) => { cao[k]++; for (let c = x0; c <= x1; c++) if (im[(r * S * 2 + c) * 4 + 3] > 127) { if (c < trai[k]) trai[k] = c; if (c > phai[k]) phai[k] = c; } });
    const than = cao.indexOf(Math.max(...cao)), rong = phai[than] - trai[than] + 1;
    const cotGoc = (k, c) => { if (k === than) return c; const g = (trai[k] + phai[k]) / 2, m = Math.min(1.9, Math.max(1, rong * .74 / (phai[k] - trai[k] + 1))), tam = (trai[than] + phai[than]) / 2; return Math.round((c - (g * .4 + tam * .6)) / m + g); };
    // kéo chữ cho đầy khung vuông 2 x 2 để ba chữ luôn khớp chiều với nhau (chữ I chỉ kéo vừa phải)
    const w = x1 - x0 + 1, h = y1 - y0 + 1, W = Math.min(2, w / h * 2 * 2.2), a = new Float32Array(N * N), q = 3;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { let t = 0; for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) { const u = (c + (j + .5) / q) / N * 2 * R - R, v = (r + (i + .5) / q) / N * 2 * R - R, px = Math.floor(x0 + (u / W + .5) * w), hg = hang[Math.floor((.5 - v / 2) * hang.length)]; if (hg && px >= x0 && px <= x1) { const c2 = cotGoc(hg[1], px); if (c2 >= 0 && c2 < S * 2 && im[(hg[0] * S * 2 + c2) * 4 + 3] > 127) t++; } } a[r * N + c] = t / q / q; }
    return tuLuoi(a);
  }
  function bong(id) {
    if (kho[id]) return kho[id];
    if (id.length > 1 && id.endsWith('-')) return kho[id] = lat(bong(id.slice(0, -1)));
    if (id[0] === '=') return kho[id] = chuCai(id.slice(1));
    const h = g.XT_HINH[id]; return h ? kho[id] = tuDaGiac(giaiMa(h[1])) : null;
  }
  function ten(id) { id = id.replace(/(.)-$/, '$1'); return id[0] === '=' ? 'Chữ ' + id.slice(1) : g.XT_HINH[id][0]; }

  // ---- bù: chỗ nào của bóng này không có vật liệu vì hai bóng kia chặn, thì nới hai bóng kia ít nhất có thể ----
  function bu(A, B, C, vong) {
    const M = 64, b = 2 * R / M, tt = i => (i + .5) * b - R; A = A.slice(); B = B.slice(); C = C.slice();
    const goc0 = [A.slice(), B.slice(), C.slice()], S = [A, B, C], bk = .05;
    const doi = (k, r, x) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const i = (r + a) * N + x + b; if (S[k][i] !== goc0[k][i]) return true; } return false; };
    const cham = (d, u, v) => { // đắp một chấm nhỏ
      const c0 = Math.floor((u + R) / (2 * R) * N - .5), r0 = Math.floor((v + R) / (2 * R) * N - .5);
      for (let r = r0 - 4; r <= r0 + 5; r++) for (let c = c0 - 4; c <= c0 + 5; c++) if (r >= 0 && c >= 0 && r < N && c < N) { const x = (c + .5) / N * 2 * R - R - u, y = (r + .5) / N * 2 * R - R - v, s = bk - Math.hypot(x, y); if (s > d[r * N + c]) d[r * N + c] = s; }
    };
    let thieu = 0;
    for (let v = 0; v < vong; v++) {
      thieu = 0;
      for (let t = 0; t < 3; t++) for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) {
        const u = tt(j), w = tt(i); if (lay(S[t], u, w) < .012) continue;
        let tot = -9, kt = 0;
        for (let k = 0; k < M; k++) { const s = tt(k); if (Math.abs(s) > 1.02) continue; const m = t === 0 ? Math.min(lay(B, s, w), lay(C, u, -s)) : t === 1 ? Math.min(lay(A, s, w), lay(C, s, -u)) : Math.min(lay(A, u, s), lay(B, -w, s)); if (m > tot) { tot = m; kt = s; if (m > .03) break; } }
        if (tot > 0) continue;
        thieu++;
        if (t === 0) { if (lay(B, kt, w) < .02) cham(B, kt, w); if (lay(C, u, -kt) < .02) cham(C, u, -kt); }
        else if (t === 1) { if (lay(A, kt, w) < .02) cham(A, kt, w); if (lay(C, kt, -u) < .02) cham(C, kt, -u); }
        else { if (lay(A, u, kt) < .02) cham(A, u, kt); if (lay(B, -w, kt) < .02) cham(B, -w, kt); }
      }
      if (!thieu) break;
    }
    // vuốt lại các chỗ đã đắp cho khỏi lởm chởm
    [A, B, C].forEach((d, k) => { const g0 = goc0[k]; for (let v = 0; v < 3; v++) { const c = d.slice(); for (let r = 1; r < N - 1; r++) for (let x = 1; x < N - 1; x++) { const i = r * N + x; if (Math.abs(d[i]) < .09 && doi(k, r, x)) d[i] = Math.max(g0[i], (c[i] * 2 + c[i - 1] + c[i + 1] + c[i - N] + c[i + N]) / 6); } } });
    return { s: S, thieu };
  }

  // ---- lưới tam giác: dual contouring, giữ được cạnh sắc nơi hai nhát tạc gặp nhau ----
  function luoi(S, n) {
    n = n || 68; const L = 1.22, h = 2 * L / n, m = n + 1, F = new Float32Array(m * m * m), W = new Uint8Array(m * m * m);
    const [A, B, C] = S, pa = new Float32Array(m * m), pb = new Float32Array(m * m), pc = new Float32Array(m * m);
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const p = i * h - L, q = j * h - L; pa[i * m + j] = A ? lay(A, q, p) : 9; pb[i * m + j] = B ? lay(B, q, p) : 9; pc[i * m + j] = C ? lay(C, q, -p) : 9; } // pa[y,x] pb[y,z] pc[z,x]
    for (let y = 0; y < m; y++) for (let z = 0; z < m; z++) for (let x = 0; x < m; x++) {
      const a = pa[y * m + x], b = pb[y * m + z], c = pc[z * m + x], k = (y * m + z) * m + x; let f = a, w = 0; if (b < f) { f = b; w = 1; } if (c < f) { f = c; w = 2; }
      if (!A || !B || !C) { const e = 1.02 - Math.max(Math.abs(x * h - L), Math.abs(y * h - L), Math.abs(z * h - L)); if (e < f) { f = e; w = 3; } }
      F[k] = f || 1e-6; W[k] = w;
    }
    const ch = new Int32Array(m * m * m).fill(-1), P = [], I = [], dx = 1, dz = m, dy = m * m, goc = [0, dx, dz, dz + dx, dy, dy + dx, dy + dz, dy + dz + dx];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const gt = (t, x, y, z) => t === 0 ? lay(A, x, y) : t === 1 ? lay(B, z, y) : t === 2 ? lay(C, x, -z) : 1.02 - Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
      const k = (y * m + z) * m + x; let am = 0; for (let c = 0; c < 8; c++) if (F[k + goc[c]] < 0) am++; if (!am || am === 8) continue;
      let sx = 0, sy = 0, sz = 0, q = 0, tap = 0;
      for (const [a, b] of E) { const fa = F[k + goc[a]], fb = F[k + goc[b]]; if (fa < 0 === fb < 0) continue; const t = fa / (fa - fb); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sz += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sy += (a >> 2) + ((b >> 2) - (a >> 2)) * t; q++; tap |= 1 << W[k + goc[fa < 0 ? a : b]]; }
      let px = (x + sx / q) * h - L, py = (y + sy / q) * h - L, pz = (z + sz / q) * h - L; const ox = px, oy = py, oz = pz;
      for (let v = 0; v < 4; v++) for (let t = 0; t < 3; t++) if (tap >> t & 1) { // kéo đỉnh về đúng giao các mặt tạc
        const e = h * .25, f = gt(t, px, py, pz), gx = t === 1 ? 0 : (gt(t, px + e, py, pz) - f) / e, gy = t === 2 ? 0 : (gt(t, px, py + e, pz) - f) / e, gz = t === 0 ? 0 : (gt(t, px, py, pz + e) - f) / e, l = gx * gx + gy * gy + gz * gz; if (l < .1) continue; px -= f * gx / l; py -= f * gy / l; pz -= f * gz / l;
      }
      if (tap & 8) { if (Math.abs(ox) > .97) px = Math.sign(ox) * 1.02; if (Math.abs(oy) > .97) py = Math.sign(oy) * 1.02; if (Math.abs(oz) > .97) pz = Math.sign(oz) * 1.02; }
      const xa = Math.hypot(px - ox, py - oy, pz - oz); if (xa > h) { px = ox + (px - ox) * h / xa; py = oy + (py - oy) * h / xa; pz = oz + (pz - oz) * h / xa; }
      ch[k] = P.length / 3; P.push(px, py, pz);
    }
    const tg = (a, b, c, d, nguoc) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; nguoc ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
    for (let y = 1; y < n; y++) for (let z = 1; z < n; z++) for (let x = 1; x < n; x++) {
      const k = (y * m + z) * m + x, f = F[k] < 0;
      if (f !== F[k + dx] < 0) tg(ch[k - dy - dz], ch[k - dz], ch[k], ch[k - dy], f);
      if (f !== F[k + dz] < 0) tg(ch[k - dy - dx], ch[k - dy], ch[k], ch[k - dx], f);
      if (f !== F[k + dy] < 0) tg(ch[k - dz - dx], ch[k - dx], ch[k], ch[k - dz], f);
    }
    return { P: new Float32Array(P), I: new Uint32Array(I) };
  }
  // bỏ vụn rời: chỉ giữ mảnh lớn nhất khi bỏ vụn mà ba bóng vẫn đủ; trả về phần bóng còn thiếu
  function donVun(K) {
    const n = K.P.length / 3, cha = new Int32Array(n).map((_, i) => i), tim = a => { while (cha[a] !== a) a = cha[a] = cha[cha[a]]; return a; };
    for (let i = 0; i < K.I.length; i += 3) { const a = tim(K.I[i]), b = tim(K.I[i + 1]), c = tim(K.I[i + 2]); cha[b] = a; cha[tim(c)] = a; }
    const dem = {}; for (let i = 0; i < n; i++) { const r = tim(i); dem[r] = (dem[r] || 0) + 1; }
    const lon = Math.max(...Object.values(dem)), giu = r => dem[r] >= Math.max(40, lon * .02); const I = []; for (let i = 0; i < K.I.length; i += 3) if (giu(tim(K.I[i]))) I.push(K.I[i], K.I[i + 1], K.I[i + 2]);
    const dau = new Uint8Array(n), moi = new Int32Array(n), P = []; for (const i of I) dau[i] = 1; for (let i = 0; i < n; i++) if (dau[i]) { moi[i] = P.length / 3; P.push(K.P[i * 3], K.P[i * 3 + 1], K.P[i * 3 + 2]); }
    return { P: new Float32Array(P), I: new Uint32Array(I.map(i => moi[i])), manh: Object.keys(dem).filter(giu).length };
  }
  function tac(ids, o) {
    o = o || {}; let S = ids.map(bong), thieu = 0;
    if (o.bu) { const b = bu(S[0], S[1], S[2], 5); S = b.s; thieu = b.thieu; }
    const L = donVun(luoi(S, o.n)); return { ids, S, P: L.P, I: L.I, manh: L.manh, thieu, dac: S.map(lap) };
  }

  // ---- các hướng nhìn ra một bóng rõ hình ----
  // mat: 0 trước, 1 bên, 2 trên; q: quay ngang, n: ngửa (độ); soi: bóng nhìn từ phía sau
  const HUONG = [{ mat: 0, q: 0, n: 0 }, { mat: 1, q: 90, n: 0 }, { mat: 2, q: 0, n: 90 }, { mat: 0, q: 180, n: 0, soi: 1 }, { mat: 1, q: -90, n: 0, soi: 1 }];
  function truc(q, n) { const a = q * Math.PI / 180, b = n * Math.PI / 180, cy = Math.cos(a), sy = Math.sin(a), cp = Math.cos(b), sp = Math.sin(b); return [cy, 0, sy, sp * sy, cp, -sp * cy, -cp * sy, sp, cp * cy]; } // Rx(n) * Ry(q), theo hàng
  // độ lệch lớn nhất ra ngoài lỗ khi khối quay (q, n) bay theo trục z; <= 0 là lọt
  function doLech(K, q, n, lo, noi) {
    const [a, b, c, d, e, f] = truc(q, n), P = K.P; let m = 9;
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], s = lay(lo, a * x + b * y + c * z, d * x + e * y + f * z); if (s < m) m = s; }
    return -m - noi;
  }
  // ba tường cùng lúc: chiếu khối đã quay lên cả ba trục
  function doLechBa(K, q, n, noi) {
    const [a, b, c, d, e, f, g1, h, i1] = truc(q, n), P = K.P, m = [9, 9, 9];
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], X = a * x + b * y + c * z, Y = d * x + e * y + f * z, Z = g1 * x + h * y + i1 * z; const s = lay(K.dac[0], X, Y), t = lay(K.dac[1], Z, Y), u = lay(K.dac[2], X, -Z); if (s < m[0]) m[0] = s; if (t < m[1]) m[1] = t; if (u < m[2]) m[2] = u; }
    return m.map(v => -v - noi);
  }
  g.XTK = { N, R, bong, ten, tac, bu, luoi, lay, lat, lap, HUONG, truc, doLech, doLechBa, tuLuoi, giaiMa };
})(typeof window !== 'undefined' ? window : globalThis);
