#!/usr/bin/env node
// Sinh kho đề cho Rời bãi đỗ xe (game/loira/loira-pool.js).
//   [SIZE=7] node tool/loira-pool.js run <giây> <tệp-ra.json>   : leo đồi tìm đề, gom theo số nước tối thiểu (SIZE=7: bãi 7x7 cho màn từ 301)
//   node tool/loira-pool.js merge <a.json> <b.json> ...  : gộp, kiểm lại bằng máy giải, ghi game/loira/loira-pool.js
// Kho đề chỉ là dữ liệu tĩnh; màn n được chọn tất định trong loira-core.js (LR.level).
'use strict';
const fs = require('fs'), path = require('path');
const L = require('../game/loira/loira-core.js');
const SIZE = +(process.env.SIZE || 6); L.use(SIZE);
const N = SIZE, ER = L.exitRow(), PER = 90, CAP = SIZE === 7 ? 250000 : 80000;

function analyse(cars, walls, cap) {
  const p0 = L.posOf(cars), idx = new Map([[L.keyOf(p0), 0]]), list = [p0], adj = [];
  for (let h = 0; h < list.length; h++) {
    const nb = []; L.neighbors(cars, walls, list[h], nb);
    const a = [];
    for (const e of nb) {
      const k = L.keyOf(e[2]); let id = idx.get(k);
      if (id === undefined) { id = list.length; idx.set(k, id); list.push(e[2]); if (list.length > cap) return null; }
      a.push(id);
    }
    adj.push(a);
  }
  const dist = new Int16Array(list.length).fill(-1), q = [];
  list.forEach((p, i) => { if (L.solved(p)) { dist[i] = 0; q.push(i); } });
  if (!q.length) return null;
  for (let h = 0; h < q.length; h++) for (const v of adj[q[h]]) if (dist[v] < 0) { dist[v] = dist[q[h]] + 1; q.push(v); }
  let max = 0; for (const d of dist) if (d > max) max = d;
  return { list, dist, max };
}
const R = () => Math.random();
function occ(cars, walls) { return L.grid(cars, L.posOf(cars), walls); }
function addCar(cars, walls, truckP) {
  const g = occ(cars, walls);
  for (let t = 0; t < 40; t++) {
    const len = R() < truckP ? 3 : 2, h = R() < .5;
    let vr, vc;
    if (h) { vr = (R() * N) | 0; vc = (R() * (N - len + 1)) | 0; if (vr === ER) continue; }
    else { vc = (R() * N) | 0; vr = (R() * (N - len + 1)) | 0; }
    let ok = true;
    for (let k = 0; k < len; k++) if (g[h ? vr * N + vc + k : (vr + k) * N + vc] !== -1) { ok = false; break; }
    if (ok) { cars.push({ r: vr, c: vc, len, h }); return true; }
  }
  return false;
}
function randomBoard() {
  const cars = [{ r: ER, c: (R() * (N - 3)) | 0, len: 2, h: true }], walls = [];
  const nw = R() < .7 ? 0 : R() < .7 ? 1 : 2;
  const g0 = occ(cars, walls);
  for (let w = 0; w < nw; w++) { const r = (R() * N) | 0, c = (R() * N) | 0; if (r !== ER && g0[r * N + c] < 0) { walls.push([r, c]); g0[r * N + c] = 99; } }
  const want = (N === 7 ? 7 : 4) + ((R() * (N === 7 ? 13 : 10)) | 0), tp = .15 + R() * .3;
  for (let i = 0; i < want; i++) addCar(cars, walls, tp);
  return { cars, walls, tp };
}
function at(b, A, i) { const p = A.list[i]; return b.cars.map((v, j) => ({ r: v.h ? v.r : p[j], c: v.h ? p[j] : v.c, len: v.len, h: v.h })); }

const buckets = {};
function harvest(b, A) {
  const by = {};
  A.dist.forEach((d, i) => { if (d >= 2) (by[d] = by[d] || []).push(i); });
  for (const d in by) {
    const arr = by[d], s = L.encode(at(b, A, arr[(R() * arr.length) | 0]), b.walls);
    const B = buckets[d] = buckets[d] || { list: [], seen: 0, set: new Set() };
    if (B.set.has(s)) continue;
    B.seen++;
    if (B.list.length < PER) { B.list.push(s); B.set.add(s); }
    else { const j = (R() * B.seen) | 0; if (j < PER) { B.set.delete(B.list[j]); B.list[j] = s; B.set.add(s); } }
  }
}

function run(sec, out) {
  const end = Date.now() + sec * 1000;
  let saves = 0;
  while (Date.now() < end) {
    let b = randomBoard(), A = analyse(b.cars, b.walls, CAP);
    if (!A) continue;
    harvest(b, A);
    let stall = 0;
    for (let it = 0; it < 600 && stall < 150; it++) {
      // đột biến từ trạng thái khó nhất: bỏ và/hoặc thêm một xe
      let far = 0; for (let i = 0; i < A.dist.length; i++) if (A.dist[i] === A.max) { far = i; break; }
      const cars = (R() < .5 ? at(b, A, far) : b.cars.map(v => ({ ...v })));
      const op = R();
      if (op < .5 && cars.length > 2) cars.splice(1 + ((R() * (cars.length - 1)) | 0), 1);
      if (op >= .3) addCar(cars, b.walls, b.tp);
      const nb = { cars, walls: b.walls, tp: b.tp }, nA = analyse(cars, b.walls, CAP);
      if (!nA) { stall++; continue; }
      if (nA.max >= A.max) { if (nA.max > A.max) { stall = 0; harvest(nb, nA); } else stall++; b = nb; A = nA; }
      else stall++;
    }
    harvest(b, A);
    if (++saves % 20 === 0) save(out);
  }
  save(out);
}
function save(out) {
  const o = {}; for (const d in buckets) o[d] = buckets[d].list;
  fs.writeFileSync(out, JSON.stringify(o));
}

function merge(files) {
  const all = {};
  for (const f of files) { const o = JSON.parse(fs.readFileSync(f, 'utf8')); for (const d in o) (all[d] = all[d] || new Set()) && o[d].forEach(s => all[d].add(s)); }
  const pool = {}; let tot = 0;
  for (const d of Object.keys(all).map(Number).sort((a, b) => a - b)) {
    if (SIZE === 7 ? (d < 12 || d > 45) : d > L.MAXT) continue;
    const ok = [];
    for (const s of all[d]) {
      const lv = L.parse(s), sol = L.solve(lv.cars, lv.walls, L.posOf(lv.cars), 2e6);
      if (sol && sol.length === d) ok.push(s); else console.log('LOẠI', d, s, sol && sol.length);
    }
    const hs = x => L.hash(0, 0) ^ [...x].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
    ok.sort((a, b) => hs(a) - hs(b) || (a < b ? -1 : 1));
    pool[d] = ok.slice(0, 80); tot += pool[d].length;
    console.log('mức', d, ':', pool[d].length, 'đề');
  }
  const VAR = SIZE === 7 ? 'LR_POOL7' : 'LR_POOL';
  const body = '/* Kho đề Rời bãi đỗ xe ' + SIZE + 'x' + SIZE + ', sinh bằng tool/loira-pool.js. ' + VAR + '[d] = các bãi xe cần đúng d nước (đã kiểm bằng máy giải).\n' +
    '   Chuỗi ' + (SIZE * SIZE) + ' ký tự theo hàng: A xe mình, chữ khác là xe, o trống, x cột bê tông. */\nself.' + VAR + '={\n' +
    Object.keys(pool).map(d => d + ':"' + pool[d].join(',') + '".split(",")').join(',\n') + '\n};\n';
  const out = path.join(__dirname, '../game/loira/' + (SIZE === 7 ? 'loira-pool7.js' : 'loira-pool.js'));
  fs.writeFileSync(out, body);
  console.log(tot, 'đề ->', out);
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'run') run(+args[0] || 60, args[1] || '/tmp/loira-pool.json');
else if (cmd === 'merge') merge(args);
else console.log('dùng: run <giây> <ra.json> | merge <tệp...>');
