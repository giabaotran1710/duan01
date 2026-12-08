#!/usr/bin/env python3
"""Đổi một file MIDI thành bài cho game Nhạc công, giữ NGUYÊN phần đệm và trống của bản gốc.

Khác tool/nhaccong-midi2song.py (đoán hợp âm rồi tự đệm), tool này chép từng nốt đệm và từng tiếng trống,
không làm tròn nhịp (giữ cả chùm ba), nên nghe giống file gốc.

Dùng: python3 tool/nhaccong-midi2full.py file.mid --mel 1 --mel 5:68-128 --acc 2=piano --acc 3=cello:.6 --drums 8 --start 0 --end 128
  --mel   T[:từ-đến]  track giai điệu, có thể nối nhiều đoạn (phách tính từ đầu file); lấy nốt cao nhất mỗi lần bấm
  --acc   T[:từ-đến]=nhạc cụ[:âm lượng]  track đệm, phát bằng mẫu nhạc cụ có trong game (piano, guitar, cello, harp, organ...)
  --drums T  track trống (kênh 10), đổi sang bộ gõ của game
  --start/--end  cắt đoạn (phách tính từ đầu file)
In ra các dòng mel/acc/drums để dán vào game/nhaccong/nhaccong-songs.js."""
import argparse, mido

NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
# trống General MIDI -> mẫu gõ của game (tên, hệ số âm lượng)
GM = {35: ('kick', 1), 36: ('kick', 1), 37: ('claves', .6), 38: ('snare', .8), 39: ('claves', .8), 40: ('snare', .8),
      41: ('tumba', .7), 43: ('tumba', .7), 45: ('tumba', .7), 47: ('conga', .7), 48: ('conga', .7), 50: ('conga', .7),
      42: ('hat', .45), 44: ('hat', .35), 46: ('ohat', .4), 49: ('crash', .45), 57: ('crash', .45), 55: ('crash', .4),
      51: ('ride', .35), 59: ('ride', .35), 53: ('ride', .5), 52: ('crash', .35), 54: ('tamb', .5), 56: ('cowbell', .5),
      58: ('claves', .5), 60: ('conga', .6), 61: ('tumba', .6), 62: ('conga', .6), 63: ('conga', .7), 64: ('tumba', .7),
      69: ('shaker', .4), 70: ('shaker', .4), 75: ('claves', .6), 76: ('claves', .6), 77: ('claves', .5), 80: ('triangle', .5),
      81: ('triangle', .6), 82: ('shaker', .4), 85: ('claves', .4)}


def notes(m, ti):
    tpb = m.ticks_per_beat; now = 0; on = {}; ns = []
    for x in m.tracks[ti]:
        now += x.time
        if x.type == 'note_on' and x.velocity > 0: on[(x.channel, x.note)] = (now, x.velocity)
        elif x.type in ('note_off', 'note_on') and (x.channel, x.note) in on:
            s, v = on.pop((x.channel, x.note)); ns.append((s / tpb, now / tpb, x.note, v))
    return sorted(ns)


def f(x):
    s = ('%.3f' % x).rstrip('0').rstrip('.')
    return s or '0'


def nm(p): return NAMES[p % 12] + str(p // 12 - 1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mid'); ap.add_argument('--mel', action='append', required=True)
    ap.add_argument('--acc', action='append', default=[]); ap.add_argument('--drums', type=int)
    ap.add_argument('--start', type=float, default=0); ap.add_argument('--end', type=float, default=1e9)
    a = ap.parse_args(); m = mido.MidiFile(a.mid); S, E = a.start, a.end
    # giai điệu: nốt cao nhất mỗi lần bấm, nối các đoạn
    on = {}
    for spec in a.mel:
        t, _, rg = spec.partition(':'); lo, hi = (float(x) for x in rg.split('-')) if rg else (S, E)
        for s, e, p, v in notes(m, int(t)):
            if max(lo, S) - 1e-6 <= s < min(hi, E) - 1e-6:
                k = round(s * 48) / 48
                if k not in on or p > on[k][1]: on[k] = (min(e, E), p)
    ks = sorted(on); toks = []
    if ks and ks[0] - S > 1e-3: toks.append('R:' + f(ks[0] - S))
    for i, k in enumerate(ks):
        last = i + 1 == len(ks); nx = min(on[k][0], E) if last else ks[i + 1]
        d = min(on[k][0], nx) - k
        if d < .05 or nx - k - d < .5: d = nx - k  # nốt ngắt (staccato) giữ tới nốt sau
        toks.append(nm(on[k][1]) + ':' + f(d))
        if not last and nx - k - d > 1e-3: toks.append('R:' + f(nx - k - d))
    b = (min(on[ks[-1]][0], E)) if ks else S
    print('    // %d nốt giai điệu, %s phách' % (len(ks), f(b - S)))
    print("    mel: '%s'," % ' '.join(toks))
    # đệm: chép từng nốt "phách:NỐT:dài:lực(1-9)"
    acc = {}
    for spec in a.acc:
        t, _, rest = spec.partition('='); inst, _, vol = rest.partition(':')
        t, _, rg = t.partition(':'); lo, hi = (float(x) for x in rg.split('-')) if rg else (S, E)
        a_ = acc.setdefault(inst, {'v': float(vol or .3), 'n': []})
        for s, e, p, v in notes(m, int(t)):
            if max(S, lo) - 1e-6 <= s < min(E, hi) - 1e-6:
                a_['n'].append((s - S, nm(p), min(e, E) - s, max(1, min(9, round(v / 127 * 9)))))
    if acc:
        print('    acc: [')
        print(',\n'.join("      { i: '%s', v: %s, n: '%s' }" % (k, f(x['v']), ' '.join('%s:%s:%s:%d' % (f(s), p, f(d), v) for s, p, d, v in sorted(x['n']))) for k, x in acc.items()))
        print('    ],')
    if a.drums is not None:
        hs = []
        for s, e, p, v in notes(m, a.drums):
            if S - 1e-6 <= s < E - 1e-6 and p in GM:
                n, k = GM[p]; hs.append('%s:%s:%s' % (f(s - S), n, f(round(v / 127 * k * .7, 2))))
        print("    drums: '%s'," % ' '.join(hs))


main()
