#!/usr/bin/env python3
"""Đóng gói Stockfish 19 bản đầy đủ cho nút tải trong Cờ Vua.
   python3 -I tool/covua-goi-day-du.py <thư mục bin của gói npm stockfish@19.0.1>
Hai bản (nhiều nhân, một nhân) có mạng nơ-ron giống nhau nên chỉ tải một lần:
  p0.bin, p1.bin...  bản nhiều nhân, nén gzip rồi cắt khúc
  va.bin             phần khác của bản một nhân, nén gzip
  goi.json           dung lượng, mã kiểm sha256, và cách ghép bản một nhân: [vị trí, dài] = chép từ bản nhiều nhân, [dài] = lấy tiếp từ va.bin"""
import gzip, hashlib, json, os, sys
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../game/covua/stockfish/day-du')
KHUC = 16 * 1024 * 1024
A = open(os.path.join(SRC, 'stockfish-19.wasm'), 'rb').read()          # nhiều nhân
B = open(os.path.join(SRC, 'stockfish-19-single.wasm'), 'rb').read()   # một nhân
N = 256
bang = {}
for i in range(0, len(A) - N, N): bang.setdefault(A[i:i+N], i)
def dai(a, b):
    n, s = 0, 1 << 22
    while s:
        while a + n + s <= len(A) and b + n + s <= len(B) and A[a+n:a+n+s] == B[b+n:b+n+s]: n += s
        s //= 2
    return n
ops, lit, i, tu = [], bytearray(), 0, 0
def chu(x):
    if x: ops.append([len(x)]); lit.extend(x)
while i < len(B):
    k = bang.get(B[i:i+N], -1)
    if k >= 0:
        a, b = k, i
        while b > tu and a > 0 and A[a-1] == B[b-1]: a -= 1; b -= 1
        n = dai(a, b)
        if n >= 4096: chu(B[tu:b]); ops.append([a, n]); i = tu = b + n; continue
    i += 1
chu(B[tu:])
ra, p = bytearray(), 0
for o in ops:
    if len(o) == 2: ra += A[o[0]:o[0]+o[1]]
    else: ra += lit[p:p+o[0]]; p += o[0]
assert bytes(ra) == B, 'ghép sai'
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.bin'): os.remove(os.path.join(OUT, f))
def ghi(ten, d): open(os.path.join(OUT, ten), 'wb').write(d); return [ten, len(d), hashlib.sha256(d).hexdigest()]
g = gzip.compress(A, 9, mtime=0)
tep = [ghi('p%d.bin' % n, g[o:o+KHUC]) for n, o in enumerate(range(0, len(g), KHUC))]
va = ghi('va.bin', gzip.compress(bytes(lit), 9, mtime=0))
json.dump({'v': '19.0.1', 'tep': tep, 'va': va, 'dai': len(A), 'dai1': len(B), 'ghep': ops}, open(os.path.join(OUT, 'goi.json'), 'w'), separators=(',', ':'))
print(len(tep), 'khúc', sum(t[1] for t in tep) + va[1], 'byte;', len(ops), 'đoạn ghép; phần khác', len(lit), '->', va[1])
