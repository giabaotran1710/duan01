#!/usr/bin/env python3
"""Đổi bản MIDI hết bản quyền (Mutopia Project) thành chuỗi mel/chords cho game Nhạc công.

Dùng: python3 tool/nhaccong-midi2song.py file.mid --mel 1 --bass 2 --meter 2 --key Am --bpm 120 [--pickup 1] [--end 96]
  --mel    track giai điệu (lấy nốt cao nhất mỗi lần bấm)
  --bass   track đệm, dùng thêm để dò hợp âm (có thể lặp)
  --meter  số phách mỗi ô nhịp (1 phách = nốt đen); --win độ dài ô dò hợp âm (mặc định = meter)
  --key    giọng (Am, D, G#...) để chỉ chọn hợp âm hợp giọng
  --pickup độ dài ô lấy đà đầu bài; --end cắt bài ở phách này (tính từ đầu file)
  --start  bỏ đoạn trước phách này (tính từ đầu file); --end vẫn tính từ đầu file
  --pick   high (nốt cao nhất mỗi lần bấm), low, near (gần nốt trước nhất, bám theo một bè)
  --grid   làm tròn chỗ bắt đầu nốt (vd .25 = móc kép) để bỏ nốt hoa mỹ
  --bpm, --min-gap: bỏ các nốt dồn sát hơn min-gap giây để người chơi bấm kịp
In ra mel/chords để dán vào game/nhaccong/nhaccong-songs.js. Nguồn: https://www.mutopiaproject.org"""
import argparse, mido

NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
Q = 12


def load(path):
    m = mido.MidiFile(path); tpb = m.ticks_per_beat; out = {}
    for ti, t in enumerate(m.tracks):
        now = 0; on = {}; ns = []
        for msg in t:
            now += msg.time
            if msg.type == 'note_on' and msg.velocity > 0: on[msg.note] = now
            elif msg.type in ('note_off', 'note_on') and msg.note in on: ns.append((on.pop(msg.note) / tpb, now / tpb, msg.note))
        if ns: out[ti] = sorted(ns)
    return out


def fmt(x):
    s = ('%.3f' % x).rstrip('0').rstrip('.')
    return s or '0'


def melody(ns, end, bpm, gap, lo, hi, grid=0, pick='high'):
    by = {}
    for a, b, p in ns:
        if a >= end - 1e-6: continue
        k = round(a / grid) * grid if grid else round(a * Q) / Q
        by.setdefault(k, []).append((min(b, end), p))
    last = None
    for k in sorted(by):
        c = by[k]
        if pick == 'low': x = min(c, key=lambda t: t[1])
        elif pick == 'near' and last is not None: x = min(c, key=lambda t: (abs(t[1] - last), -t[1]))
        else: x = max(c, key=lambda t: t[1])
        by[k] = x; last = x[1]
    seq = []
    for st in sorted(by):
        off, p = by[st]
        while p > hi: p -= 12
        while p < lo: p += 12
        if seq and (st - seq[-1][0]) * 60.0 / bpm < gap: continue
        seq.append((st, off, p))
    toks = []
    if seq and seq[0][0] > 0: toks.append(('R', seq[0][0]))
    for i, (st, off, p) in enumerate(seq):
        nxt = seq[i + 1][0] if i + 1 < len(seq) else end
        e = round(min(off, nxt) * Q) / Q
        if nxt - e < 0.26 or e <= st: e = nxt
        toks.append((NAMES[p % 12] + str(p // 12 - 1), e - st))
        if nxt > e + 1e-9: toks.append(('R', nxt - e))
    return toks


def allowed(key):
    if not key: return None
    mi = key.endswith('m'); t = NAMES.index(key[:-1] if mi else key)
    n = lambda r, m: NAMES[r % 12] + ('m' if m else '')
    if mi: return {n(t, 1), n(t + 3, 0), n(t + 5, 1), n(t + 5, 0), n(t + 7, 1), n(t + 7, 0), n(t + 8, 0), n(t + 10, 0), n(t, 0), n(t + 2, 1)}
    return {n(t, 0), n(t + 2, 1), n(t + 4, 1), n(t + 5, 0), n(t + 7, 0), n(t + 9, 1), n(t + 2, 0), n(t + 4, 0), n(t + 9, 0), n(t + 10, 0)}


def chords(ns, end, win, key, pickup):
    ok = allowed(key); edges = [0.0]
    if pickup: edges.append(pickup)
    while edges[-1] < end - 1e-6: edges.append(min(end, edges[-1] + win))
    out = []; prev = None
    for k in range(len(edges) - 1):
        a, b = edges[k], edges[k + 1]; w = [0.0] * 12; bass = [0.0] * 12
        for s, e, p in ns:
            ov = min(e, b) - max(s, a)
            if ov > 0:
                w[p % 12] += ov
                if p < 60: bass[p % 12] += ov
        tot = sum(w)
        if not tot: out.append(prev or (key or 'C')); continue
        best, bs = None, -1e18
        for r in range(12):
            for mi in (0, 1):
                nm = NAMES[r] + ('m' if mi else ''); pcs = {r, (r + (3 if mi else 4)) % 12, (r + 7) % 12}
                sc = sum(w[c] for c in pcs) - .6 * sum(w[c] for c in range(12) if c not in pcs) + .5 * bass[r] + .25 * w[r]
                if nm == prev: sc += .15 * tot
                if ok is not None and nm not in ok: sc -= 1e9
                if sc > bs: bs, best = sc, nm
        out.append(best); prev = best
    seq = []
    for k, c in enumerate(out):
        d = edges[k + 1] - edges[k]
        if seq and seq[-1][0] == c: seq[-1][1] += d
        else: seq.append([c, d])
    return seq


def bars(toks, meter, pickup):
    res = []; t = 0.0; bar = None; cur = []
    for n, d in toks:
        b = -1 if t < pickup - 1e-6 else int((t - pickup) / meter + 1e-6)
        if b != bar and cur: res.append(' '.join(cur)); cur = []
        bar = b; cur.append(n if abs(d - 1) < 1e-6 else '%s:%s' % (n, fmt(d))); t += d
    if cur: res.append(' '.join(cur))
    return ' | '.join(res)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('mid'); ap.add_argument('--mel', type=int, required=True)
    ap.add_argument('--bass', type=int, action='append', default=[]); ap.add_argument('--meter', type=float, required=True)
    ap.add_argument('--win', type=float); ap.add_argument('--key', default=''); ap.add_argument('--pickup', type=float, default=0)
    ap.add_argument('--end', type=float); ap.add_argument('--bpm', type=float, default=100); ap.add_argument('--min-gap', type=float, default=.18)
    ap.add_argument('--fold', default='48,91'); ap.add_argument('--grid', type=float, default=0); ap.add_argument('--pick', default='high'); ap.add_argument('--start', type=float, default=0)
    a = ap.parse_args(); lo, hi = map(int, a.fold.split(',')); tr = load(a.mid)
    if a.start:  # bỏ phần trước phách --start (đoạn dạo), dời cả bài về 0
        tr = {k: [(x - a.start, y - a.start, p) for x, y, p in v if y > a.start + 1e-6] for k, v in tr.items()}
        tr = {k: [(max(0, x), y, p) for x, y, p in v] for k, v in tr.items()}
        if a.end: a.end -= a.start
    end = a.end or max(e for t in tr.values() for _, e, _ in t)
    end = round(end * Q) / Q
    toks = melody(tr[a.mel], end, a.bpm, a.min_gap, lo, hi, a.grid, a.pick)
    ch = chords(list(tr[a.mel]) + [n for t in a.bass for n in tr[t]], end, a.win or a.meter, a.key, a.pickup)
    print('# notes %d beats %s  ~%ds' % (sum(1 for n, _ in toks if n != 'R'), fmt(end), end * 60 / a.bpm))
    print("    mel: '%s'," % bars(toks, a.meter, a.pickup))
    print("    chords: '%s'" % ' | '.join('%s:%s' % (c, fmt(d)) for c, d in ch))
