/* Bộ bút vẽ tranh cho Ghép tranh: mọi hình ghép từ mảng màu phẳng (nền, mảng sáng, mảng tối), nguồn sáng ở góc trên trái.
   Khung tranh 800x800. Mỗi tranh là một tệp t-*.js xuất hàm trả về chuỗi SVG bên trong. */
let sd = 1, so = 0;
const hat = n => { sd = n; };
const R = (a = 1, b) => { sd = (sd * 16807) % 2147483647; const r = sd / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const ch = a => a[Math.floor(R(a.length))];
const f = n => +n.toFixed(1);
const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const V = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (x, y, rx, ry, c, m = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" ${m}/>`;
const O = (x, y, r, c, m = '') => E(x, y, r, r, c, m);
const H = (x, y, w, h, c, r = 0, m = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}" ${m}/>`;
const G = (s, x) => `<g ${x}>${s}</g>`;
/* đa giác thẳng, đường cong kín, đường cong hở qua các điểm [x,y,...] */
const cap = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const dg = a => 'M' + cap(a).map(p => p.map(f).join(' ')).join('L') + 'Z';
const kin = a => { const p = Array.isArray(a[0]) ? a : cap(a), n = p.length; let d = `M${f((p[0][0] + p[n - 1][0]) / 2)} ${f((p[0][1] + p[n - 1][1]) / 2)}`; for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + q[0]) / 2)} ${f((p[i][1] + q[1]) / 2)}`; } return d + 'Z'; };
const ho = a => { const p = Array.isArray(a[0]) ? a : cap(a), n = p.length; let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 1; i < n - 1; i++) { const e = i === n - 2; d += `Q${f(p[i][0])} ${f(p[i][1])} ${f(e ? p[n - 1][0] : (p[i][0] + p[i + 1][0]) / 2)} ${f(e ? p[n - 1][1] : (p[i][1] + p[i + 1][1]) / 2)}`; } return d; };
const vet = (cx, cy, r, n, lech, dep = 1) => { const a0 = R(6.28); return kin(Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283, q = r * (1 + (i % 2 ? lech : -lech) + R(-.05, .05)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * dep]; })); };
/* chuyển màu */
const doc = (c, x = 'x1="0" y1="0" x2="0" y2="1"') => { const id = 'g' + ++so; return [`<linearGradient id="${id}" ${x}>${c.map(([o, m, a = 1]) => `<stop offset="${o}" stop-color="${m}" stop-opacity="${a}"/>`).join('')}</linearGradient>`, `url(#${id})`]; };
const quang = (x, y, r, m, a = .8, dep = 1) => { const id = 'g' + ++so; return `<radialGradient id="${id}"><stop offset="0" stop-color="${m}" stop-opacity="${a}"/><stop offset=".45" stop-color="${m}" stop-opacity="${a * .38}"/><stop offset="1" stop-color="${m}" stop-opacity="0"/></radialGradient>${E(x, y, r, r * dep, `url(#${id})`)}`; };
/* cắt nội dung theo hình d ; vat = hình có viền đậm, tô nền, rồi các mảng bên trong */
const trong = (d, s) => { const id = 'c' + ++so; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const vat = (d, c, s = '', line, w = 5) => (line ? `<path d="${d}" fill="${line}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>` : '') + P(d, c) + (s ? trong(d, s) : '');
/* mây nhiều múi */
const may = (x, y, s, [t, m, h], n = 5) => { const c = Array.from({ length: n }, (_, i) => { const u = (i / (n - 1)) * 2 - 1; return [x + u * 74 * s, y - (1 - u * u) * 26 * s - R(8) * s, (22 + (1 - u * u) * 24 + R(6)) * s]; }); const nen = c.map(q => O(q[0], q[1], q[2], t)).join('') + H(x - 84 * s, y - 14 * s, 168 * s, 32 * s, t, 16 * s); return nen + c.map(q => O(q[0] - q[2] * .07, q[1] - q[2] * .13, q[2] * .86, m)).join('') + c.map(q => E(q[0] - q[2] * .24, q[1] - q[2] * .36, q[2] * .5, q[2] * .4, h)).join(''); };
/* thông nhìn ngang: tầng lá răng cưa, nửa trái sáng */
const thong = (x, y, h, [t, m, s], tuyet) => { let o = H(x - h * .035, y - h * .12, h * .07, h * .14, '#5b3a26'); const n = 5; for (let i = 0; i < n; i++) { const yb = y - h * .08 - (i / n) * h * .74, yt = yb - h * .36 * (1 - i * .05), w = h * .27 * (1 - i / n * .78), z = []; for (let k = 0; k <= 6; k++) z.push([x + w - (k / 6) * 2 * w, yb + (k % 2 ? -h * .035 : h * .012) - Math.abs(k - 3) * h * .006]); const L = p => p.map(q => f(q[0]) + ' ' + f(q[1])).join('L'); o += P(`M${f(x)} ${f(yt)}Q${f(x + w * .35)} ${f(yb - h * .1)} ${L(z)}Q${f(x - w * .35)} ${f(yb - h * .1)} ${f(x)} ${f(yt)}Z`, t) + P(`M${f(x)} ${f(yt)}L${f(x + w * .05)} ${f(yb - h * .05)}L${L(z.slice(3))}Q${f(x - w * .35)} ${f(yb - h * .1)} ${f(x)} ${f(yt)}Z`, m) + P(`M${f(x)} ${f(yt)}L${f(x - w * .22)} ${f(yb - h * .07)}L${L(z.slice(5))}Q${f(x - w * .35)} ${f(yb - h * .1)} ${f(x)} ${f(yt)}Z`, s); if (tuyet) o += P(`M${f(x)} ${f(yt)}Q${f(x + w * .2)} ${f(yt + h * .1)} ${f(x + w * .3)} ${f(yt + h * .16)}L${f(x + w * .08)} ${f(yt + h * .13)}L${f(x - w * .1)} ${f(yt + h * .18)}L${f(x - w * .36)} ${f(yt + h * .17)}Q${f(x - w * .16)} ${f(yt + h * .1)} ${f(x)} ${f(yt)}Z`, tuyet); } return o; };
/* cây tán tròn */
const cay = (x, y, r, [t, m, s, h], than = 1) => { let o = than ? P(`M${f(x - r * .13)} ${f(y + r * 1.5)}Q${f(x - r * .04)} ${f(y + r * .8)} ${f(x - r * .1)} ${f(y + r * .4)}H${f(x + r * .12)}Q${f(x + r * .06)} ${f(y + r * .8)} ${f(x + r * .16)} ${f(y + r * 1.5)}Z`, '#6b4327') : ''; o += P(vet(x, y, r, 15, .06, .95), t) + P(vet(x - r * .1, y - r * .1, r * .8, 13, .07, .92), m); for (let i = 0; i < 6; i++) { const a = R(3, 6.1), q = R(.1, .55) * r; o += P(vet(x - r * .12 + Math.cos(a) * q, y + Math.sin(a) * q, r * R(.15, .27), 8, .1, .8), i % 3 ? s : h || s); } return o; };
/* núi: mặt sáng trái, mặt tối phải, sống núi gãy khúc, chỏm tuyết */
const nui = (x, y, wl, wr, b, c) => { const hh = b - y, sg = [[x, y]]; let lx = x; for (let i = 1; i <= 6; i++) { lx = x + (i % 2 ? 1 : -.6) * hh * .055 * (i * .55) + hh * .05 * i; sg.push([lx, y + hh * i / 6]); } const S = sg.map(q => f(q[0]) + ' ' + f(q[1])).join('L'); let o = P(`M${S}L${f(x - wl)} ${f(b)}Z`, c.sang) + P(`M${S}L${f(x + wr)} ${f(b)}Z`, c.toi);
  for (let i = 0; i < 4; i++) { const t = .42 + i * .13, yy = y + hh * t; o += P(dg([x - wl * t * R(.2, .8), yy, x - wl * t * .5 + R(10, 30), yy + hh * .05, x - wl * (t + .16) * .6, yy + hh * R(.14, .2)]), c.van || c.toi, 'opacity=".35"'); }
  if (c.tuyet) { const q = c.chom || .4, yy = y + hh * q; o += P(`M${f(x)} ${f(y)}L${f(sg[1][0])} ${f(sg[1][1])}L${f(sg[2][0])} ${f(sg[2][1])}L${f(x - wl * q * .12)} ${f(yy - hh * .1)}L${f(x - wl * q * .3)} ${f(yy + hh * .05)}L${f(x - wl * q * .5)} ${f(yy - hh * .07)}L${f(x - wl * q * .72)} ${f(yy + hh * .03)}L${f(x - wl * q * .92)} ${f(yy - hh * .03)}Z`, c.tuyet) + P(`M${f(x)} ${f(y)}L${f(sg[1][0])} ${f(sg[1][1])}L${f(sg[2][0])} ${f(sg[2][1])}L${f(x + wr * q * .3)} ${f(yy + hh * .04)}L${f(x + wr * q * .46)} ${f(yy - hh * .07)}L${f(x + wr * q * .7)} ${f(yy + hh * .02)}L${f(x + wr * q * .88)} ${f(yy - hh * .05)}Z`, c.tuyet2); } return o; };
const co = (x, y, c, k = 1) => V(`M${f(x)} ${f(y)}q${-k} ${-7 * k} ${-5 * k} ${-11 * k}M${f(x + k)} ${f(y)}q0 ${-10 * k} ${k} ${-16 * k}M${f(x + 3 * k)} ${f(y)}q${k} ${-7 * k} ${7 * k} ${-10 * k}`, c, 2.8 * k);
const hoa = (x, y, c, tam, k = 1) => Array.from({ length: 5 }, (_, i) => O(x + 4 * k * Math.cos(i * 1.257 - .3), y + 4 * k * Math.sin(i * 1.257 - .3), 3.1 * k, c)).join('') + O(x, y, 2.4 * k, tam);
const goc = (x, y, r, n, dep) => { const a0 = R(6.28); return dg(Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283 + R(-.14, .14), q = r * R(.88, 1.06); return [x + Math.cos(a) * q, y + Math.sin(a) * q * dep]; }).flat()); };
/* đá góc cạnh: thân tối, mặt trên sáng, mảnh chói */
const da = (x, y, r, [t, m, s], dep = .78) => { const d = goc(x, y, r, 8, dep); return `<path d="${d}" fill="${t}" stroke="${t}" stroke-width="${f(r * .16)}" stroke-linejoin="round"/>` + trong(d, `<path d="${goc(x - r * .22, y - r * .26, r * .86, 6, dep)}" fill="${m}"/><path d="${goc(x - r * .34, y - r * .5, r * .5, 5, dep * .7)}" fill="${s}"/>`); };
/* vệt nước: thoi dẹt */
const vetNuoc = (x, y, w, c, a = .5, h = 3) => P(`M${f(x - w / 2)} ${f(y)}Q${f(x)} ${f(y - h)} ${f(x + w / 2)} ${f(y)}Q${f(x)} ${f(y + h)} ${f(x - w / 2)} ${f(y)}Z`, c, `opacity="${a}"`);
module.exports = { hat, R, ch, f, P, V, E, O, H, G, cap, dg, kin, ho, vet, doc, quang, trong, vat, may, thong, cay, nui, co, hoa, da, vetNuoc };
