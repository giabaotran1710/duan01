"""Đổi bản nhạc LilyPond trong thẻ <score> của bài Wikipedia (wikitext tải bằng ?action=raw) thành mel/chords cho Nhạc công.
Dùng: python3 tool/nhaccong-ly2song.py bai.txt <thứ tự score> <số phách tối đa> <bpm>"""
import re, sys, os, importlib, importlib.util
from fractions import Fraction as F
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); ly2mel = importlib.import_module('nhaccong-ly2mel')
spec = importlib.util.spec_from_file_location('m2s', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nhaccong-midi2song.py')); m2s = importlib.util.module_from_spec(spec); spec.loader.exec_module(m2s)
NAMES = m2s.NAMES
DE = {'b': 'A#', 'h': 'B'}
def keyname(sc):
    m = re.search(r'\\key\s+([a-z]+)\s*\\(major|minor)', sc)
    if not m: return ''
    n = m.group(1); de = '"deutsch"' in sc
    base = {'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11,'h':11}[n[0]]
    if de and n == 'b': base = 10
    acc = n[1:]; base += acc.count('is') - acc.count('es') - (1 if acc in ('s',) else 0)
    return NAMES[base % 12] + ('m' if m.group(2) == 'minor' else '')
def conv(path, idx, maxbeats, bpm):
    src = open(path).read(); sc = re.findall(r'<score[^>]*>(.*?)</score>', src, re.S)[idx]
    ns = ly2mel.melody(sc)
    tm = re.search(r'\\time\s+(\d+)/(\d+)', sc); meter = F(int(tm.group(1)) * 4, int(tm.group(2))) if tm else F(4)
    pm = re.search(r'\\partial\s+(\d+)(\.*)', sc); pickup = F(0)
    if pm:
        pickup = F(4, int(pm.group(1))); add = pickup
        for _ in pm.group(2): add /= 2; pickup += add
    end = ns[-1][0] + ns[-1][1]
    if maxbeats and end > maxbeats:  # cắt ở cuối ô nhịp gần maxbeats
        cut = pickup + ((F(maxbeats) - pickup) // meter) * meter
        ns = [(a, min(d, cut - a), m) for a, d, m in ns if a < cut]; end = cut
    lo = min(m for _, _, m in ns if m); hi = max(m for _, _, m in ns if m)
    tr = 12 if hi + 12 <= 84 and lo < 60 else 0
    toks = []
    for a, d, m in ns:
        nm = 'R' if m is None else NAMES[m % 12] + str(m // 12 - 1)
        toks.append((nm, float(d)))
    key = keyname(sc)
    ch = m2s.chords([(float(a), float(a + d), m) for a, d, m in ns if m], float(end), float(meter), key, float(pickup))
    mel = m2s.bars(toks, float(meter), float(pickup))
    return dict(key=key, meter=float(meter), pickup=float(pickup), tr=tr, n=sum(1 for t in toks if t[0] != 'R'), beats=float(end), sec=float(end) * 60 / bpm,
                mel=mel, chords=' | '.join('%s:%s' % (c, m2s.fmt(d)) for c, d in ch))
if __name__ == '__main__':
    r = conv(sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]))
    print(r['key'], r['meter'], r['pickup'], 'tr', r['tr'], 'n', r['n'], 'beats', r['beats'], '%ds' % r['sec']); print(r['mel'][:300]); print(r['chords'][:150])
