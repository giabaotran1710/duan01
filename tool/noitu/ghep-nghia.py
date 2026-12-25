"""Ghép nghĩa viết tay (nghia-them.txt) với nghĩa rút từ Wiktionary (nghia.json của rut-nghia.py), chia theo chữ cái đầu.
Chạy: python3 -I tool/noitu/ghep-nghia.py <thư mục nháp>
Ra: game/noitu-data/nghia/<chữ>.txt, mỗi dòng "từ|nghĩa"."""
import collections, json, os, re, sys, unicodedata
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
J = json.load(open(sys.argv[1] + '/nghia.json')); N, W = J['N'], J['W']
N = {w: v for w, v in N.items() if not re.match(r'\((?:xã|huyện|thị trấn|tỉnh|thành phố|phường|and)\)|.*\bH\. [A-ZĐ]', v) and '|' not in v}
for l in open(GOC + '/tool/noitu/nghia-them.txt', encoding='utf8'):
    if l.startswith('#') or '|' not in l: continue
    w, v = l.strip().split('|', 1)
    if w in W: N[w] = v
    else: print('không có trong từ điển:', w)
N = {w: re.sub(r'; ([A-ZĐÀ-Ỹ])(?=[a-zà-ỹđ ])', lambda m: '; ' + m.group(1).lower(), v) for w, v in N.items()}
S = collections.defaultdict(list)
for w in sorted(N):
    c = unicodedata.normalize('NFD', w[0])[0]
    S['dd' if c == 'đ' else c].append(w + '|' + N[w])
D = GOC + '/game/noitu-data/nghia'; os.makedirs(D, exist_ok=True)
for f in os.listdir(D): os.remove(D + '/' + f)
for c, a in S.items(): open('%s/%s.txt' % (D, c), 'w', encoding='utf8').write('\n'.join(a) + '\n')
A, B = collections.Counter(W.values()), collections.Counter(W[w] for w in N)
print({k: '%d/%d' % (B[k], A[k]) for k in sorted(A)}, len(N), sorted(S))
print('còn thiếu nhóm 0:', [w for w in W if W[w] == 0 and w not in N])
