"""Nối từ: rút lời giải nghĩa từ Wiktionary tiếng Việt (CC BY-SA 4.0) cho mọi từ trong từ điển của game.
Tải: https://dumps.wikimedia.org/viwiktionary/latest/viwiktionary-latest-pages-articles.xml.bz2
Chạy: python3 -I tool/noitu/rut-nghia.py <tệp .xml.bz2> <thư mục nháp>
Kết quả: <nháp>/nghia.json {N: từ -> nghĩa, F: từ -> có dẫn nguồn từ điển FVDP hay không, W: từ -> nhóm}
Bước sau: ghep-nghia.py ghép thêm nghĩa viết tay rồi chia tệp cho game."""
import bz2, collections, html, json, os, random, re, sys, unicodedata
dump, nhap = sys.argv[1:3]
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MAX = 130
TONE = '\u0300\u0301\u0309\u0303\u0323'

def fix(x):
    d = unicodedata.normalize('NFD', x)
    i = next((k for k, c in enumerate(d) if c in TONE), -1)
    if i < 0 or i != len(d) - 1: return unicodedata.normalize('NFC', x)
    b = d[:i]
    if not re.search('(oa|oe|uy)$', b) or b.startswith('qu'): return unicodedata.normalize('NFC', x)
    return unicodedata.normalize('NFC', b[:-1] + d[i] + b[-1])
def norm(x): return ' '.join(fix(y) for y in unicodedata.normalize('NFC', x).lower().split())

def tu_dien():
    W, part, inl = {}, 9, False
    for l in open(GOC + '/game/noitu-data/noitu-words.md', encoding='utf8'):
        l = l.strip()
        if l.startswith('# PHẦN'): part = int(l[7]); continue
        if l.startswith('## '): inl = True; continue
        if not inl or not l or l[0] == '#': continue
        for w in l.split(','):
            w = norm(w)
            if len(w.split()) == 2: W.setdefault(w, part)
    for l in open(GOC + '/game/noitu-data/noitu-extra.txt', encoding='utf8'):
        w = norm(l)
        if len(w.split()) == 2: W.setdefault(w, 3)
    return W

def doc_dump():
    P, t, buf = {}, None, None
    def xong():
        s = html.unescape(''.join(buf).split('</text>')[0])
        if re.search(r'-vie-|langname\|(vi|en)\}|#\s*(redirect|đổi)', s, re.I): P[t] = P.get(t, '') + s + '\n'
    for l in bz2.open(dump, 'rt', encoding='utf8'):
        if '<title>' in l:
            t = html.unescape(re.search('<title>(.*?)</title>', l).group(1))
            if ':' in t or len(t.split()) > 4: t = None
        elif t and '<text' in l and '/>' not in l:
            buf = [l[l.index('>') + 1:]]
            if '</text>' in l: xong(); buf = None
        elif t and buf is not None:
            buf.append(l)
            if '</text>' in l: xong(); buf = None
    return P

VI = re.compile(r'\{\{-vie-\}\}|\{\{langname\|vi\}\}|==\s*Tiếng Việt\s*==', re.I)
# mục mở đầu một ngôn ngữ khác thì dừng
KHAC = re.compile(r'\{\{-(?!vie)(eng|fra|zho|rus|jpn|kor|deu|spa|ita|nld|por|swe|tay|nut|mtq|muong|hmn|tyz|cmn|lat|khm|lao|tha|ind|msa|fin|pol|tur|vol|epo|ron|cat|dan|nor|ces|hun|ell|ara|heb|yue|nan|vec|glg|eus|est|gsw|afr|san|hin|tgl|jra|rad|sed|bdq|kpm)-\}\}|^==[^=].*?\{\{langname\|(?!vi\})[a-z-]+\}\}.*$|^==\s*Tiếng (?!Việt)[^=]+==\s*$', re.M)
def viet(t):
    m = VI.search(t)
    if not m:
        m = re.search(r'\{\{langname\|en\}\}', t)          # vài trang gắn nhầm nhãn "en" cho mục tiếng Việt
        if not m or not re.search(r'\{\{vie?-(pron|noun|verb|adj)', t): return ''
    r = t[m.end():]
    n = KHAC.search(r)
    return r[:n.start()] if n else r
def sach(s):
    s = re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->|<[^>]+>', '', s)
    s = re.sub(r'\[\[(?:Tập tin|File|Hình|Image|Thể loại):[^\]]*\]\]', '', s, flags=re.I)
    s = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', s)
    s = re.sub(r"'{2,}", '', s)
    for _ in range(3):
        s = re.sub(r'\{\{(?:term|label|lb|nhãn|context|ngữ cảnh)\|(?:vi\||lang=vi\|)?([^{}]*)\}\}', lambda m: '(' + ', '.join(x for x in m.group(1).split('|') if '=' not in x and x != '_') + ')', s, flags=re.I)
        s = re.sub(r'\{\{(?:l|m|w|link|liên kết|đn|gloss)\|(?:vi\|)?([^{}|]*)[^{}]*\}\}', r'\1', s, flags=re.I)
        s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r'\s+', ' ', s).strip(' ;:,')
    return re.sub(r'\s+([.,;:!?)])', r'\1', s)

XAU = re.compile(r'dâm|giao hợp|giao cấu|âm hộ|âm đạo|dương vật|tình dục|cửa mình|sinh dục|\bđĩ\b|gái điếm|mại dâm|làm tình|hiếp|bao cao su|xuất tinh|tinh dịch|ngoại tình|cứt|trai gái', re.I)
XEM_MAU = re.compile(r'\{\{(?:see-entry|like-entry|xem|vi-alternative (?:spelling|form) of|alternative (?:spelling|form) of\|vi|synonym of\|vi|dạng thay thế của\|vi|syn of\|vi)\|([^{}|]+)', re.I)
def tach(w):
    t, c, xem = G.get(w, ''), [], None
    m = re.match(r'\s*#\s*(?:redirect|đổi)\s*:?\s*\[\[([^\]|#]+)', t, re.I)
    v = viet(t)
    if m and not v: return [], norm(m.group(1)), False
    for l in v.split('\n'):
        l, x = l.strip(), None
        q = XEM_MAU.search(l)
        if re.match(r'#\s*[^#:*]', l): x = sach(l.lstrip('# '))
        elif re.match(r":\s*'''[^']+'''\s*:", l): x = sach(re.sub(r"^:\s*'''[^']+'''\s*:", '', l))
        if q and (not x or len(re.sub(r'\W', '', re.sub(r'\([^)]*\)', '', x))) < 3):
            xem = xem or norm(q.group(1)); continue
        if not x or len(re.sub(r'^(\([^)]*\)|\W)+', '', x)) < 3 or re.search(r'\{\{|\[\[|\}\}|[\u4e00-\u9fff]{3}', x): continue
        c.append(x)
    return c, xem, 'R:FVDP' in v

NH = {'kng': 'khẩu ngữ', 'cũ': 'từ cũ', 'ph': 'tiếng địa phương', 'đphg': 'tiếng địa phương', 'phương ngữ': 'tiếng địa phương', 'địa phương': 'tiếng địa phương', 'từ hán việt': '', 'hán việt': '', 'nghĩa cũ': '', 'id': 'ít dùng', 'vch': 'văn chương', 'vchg': 'văn chương', 'trtr': 'trang trọng', 'thgt': 'thông tục', 'term': ''}
ANH = {'law', 'math', 'dated', 'rare', 'often', 'formal', 'music'}
def nhan(x):
    r = []
    for a in re.split(r'[;,]', x):
        a = a.strip(' .').lower()
        if len(a) > 30: return ''
        a = NH.get(a, a)
        if a in ANH or re.match(r'(hoặc|hay|và|xem|thường dùng|dùng phụ|kết hợp|đph?$|kc$|từ láy|láy$|trgt|lón|part|chiefly|somewhat|central|artificial|cũng)', a) or not re.search(r'[^a-z ,-]', a) and len(a) > 3 and a not in ('kinh doanh', 'xe'): continue
        if a and a not in r: r.append(a)
    return '(' + ', '.join(r[:2]) + ') ' if r else ''
def gon(s):
    s = re.sub(r'^\(([^)]*)\)\s*[.:]?\s*', lambda m: nhan(m.group(1)), s)
    s = re.sub(r'^((?:\([^)]*\) )?)(?:Trgt|Đgt|Tt|Dt|Đt|Pht|Đphg|Ph|trgt|đgt|tt|dt|đt)\.\s*,?\s*', r'\1', s)
    if not re.match(r'(Xem|X\.)', s): s = re.sub(r'\s*(?:Xem|X\.)\s+(?:thêm\s+)?[^.]{2,40}\.?$', '', s)
    s = re.sub(r'\s*\((?:nói khái quát|thường nói về[^)]*|khẩu ngữ|kng\.?|id\.?|cũ[^)]*|Phương ngữ[^)]*)\)\s*', ' ', s, flags=re.I) if not s.startswith('(') else s
    s = re.sub(r'^\((?:trgt|đgt|tt|dt|đt)\)\s*', '', s, flags=re.I)
    s = re.sub(r'\s+', ' ', s).strip(' ;:,')
    s = re.sub(r'\s+([.,;:!?)])', r'\1', s)
    s = re.sub(r'\.{2,3}$', '…', s)
    if len(s) > MAX:
        d = [m.start() for m in re.finditer(r'[.;]\s|,\s(?=thường|có|dùng|như|để|ở|và)', s) if 40 <= m.start() <= MAX]
        s = s[:d[-1]] if d else s[:s.rfind(' ', 0, MAX - 2)].rstrip(' .;,') + '…'
    if '. ' not in s and not s.endswith('v.v.'): s = s.rstrip('. ')
    m = re.match(r'(\([^)]*\) )?(.*)$', s, re.S)
    return (m.group(1) or '') + m.group(2)[:1].upper() + m.group(2)[1:]
def bo_dau(x): return ''.join(c for c in unicodedata.normalize('NFD', x) if not unicodedata.combining(c)).replace('y', 'i').replace('đ', 'd')
XEM_CHU = re.compile(r'^(?:\([^)]*\)\s*)*(?:Xem|Như|X\.|Nh\.|Cũng như|Cũng nói|Cg)\s+["“]?([^\W\d_]+(?: [^\W\d_]+){0,3})["”]?\s*\.?$')
def chon(w, sau=0):
    c, xem, fv = tach(w)
    for x in c:
        m = XEM_CHU.match(x)
        if m: xem = xem or norm(m.group(1)); continue
        if XAU.search(x): continue
        y = gon(x); than = re.sub(r'^\([^)]*\)\s*', '', y).rstrip('.')
        if len(than) < 3 or norm(than) == w or x.startswith("''") or re.match(r'(Và|Hoặc) \d|\(|Ngh$|Bản$|Khoản$|REDIRECT|Cũ, vch', than): continue
        if re.match(r'(?:[A-ZĐ][^\sA-ZĐ]*[à-ỹa-z] ?){2,}$', than) and all(z[:1].isupper() for z in than.split()): continue   # tên riêng, địa danh
        return y, fv
    if xem and sau < 3 and xem != w:
        r = chon(xem, sau + 1)
        if r:
            if r[0].startswith('Như "') or bo_dau(xem) == bo_dau(w): return r
            z = 'Như "%s": %s' % (xem, r[0][:1].lower() + r[0][1:])
            return (z if len(z) <= MAX + 25 else r[0]), r[1]
        if xem not in w.split() and len(xem.split()) > 1 and not XAU.search(' '.join(tach(xem)[0])): return 'Như "%s"' % xem, fv
    return None

W = tu_dien()
tam = nhap + '/het.json'
H = json.load(open(tam)) if os.path.exists(tam) else doc_dump()
if not os.path.exists(tam): json.dump(H, open(tam, 'w'), ensure_ascii=False)
G = {}
for t, v in H.items():
    k = norm(t)
    dau = t == t.lower() and not re.match(r'\s*#\s*(redirect|đổi)', v, re.I)
    G[k] = v + '\n' + G.get(k, '') if dau else G.get(k, '') + '\n' + v   # trang viết thường đi trước tên riêng và trang chuyển hướng
N, F = {}, {}
for w in W:
    r = chon(w)
    if r: N[w], F[w] = r
json.dump({'N': N, 'F': F, 'W': W}, open(nhap + '/nghia.json', 'w'), ensure_ascii=False)
A, B, C = (collections.Counter(x) for x in (W.values(), [W[w] for w in N], [W[w] for w in N if not F[w]]))
print('nhóm: có nghĩa / tất cả / ngoài FVDP', {k: (B[k], A[k], C[k]) for k in sorted(A)})
if len(sys.argv) > 3:
    random.seed(int(sys.argv[3]))
    for ten, loc in (('thông dụng', lambda w: W[w] < 2), ('Như', lambda w: N[w].startswith('Như "')), ('hiếm', lambda w: W[w] > 2)):
        print('==', ten)
        for w in random.sample([w for w in N if loc(w)], 40 if ten == 'thông dụng' else 14): print(w, '|', N[w], '' if F[w] else ' *')
