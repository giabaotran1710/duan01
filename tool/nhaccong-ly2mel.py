"""Đọc giai điệu đơn giản viết bằng LilyPond (bản nhạc trong <score> của Wikipedia) -> danh sách (nhịp_bắt_đầu, độ_dài, midi)."""
import re, sys
from fractions import Fraction as F
STEP = {'c': 0, 'd': 1, 'e': 2, 'f': 3, 'g': 4, 'a': 5, 'b': 6}
PC = [0, 2, 4, 5, 7, 9, 11]

def tokens(s):
    s = re.sub(r'%\{.*?%\}', ' ', s, flags=re.S); s = re.sub(r'%[^\n]*', ' ', s)
    s = re.sub(r'"[^"]*"', ' ', s)
    return re.findall(r'\\[A-Za-z]+|<<|>>|[{}<>~|]|[a-z]+[\',]*!?\??=?[\',]*\d*\.*(?:\*\d+(?:/\d+)?)?|\d+/\d+|\d+\.*|\S', s)

def block(tk, i):  # tk[i] == '{' -> trả về (danh sách token bên trong, chỉ số sau '}')
    d = 0; j = i
    while True:
        if tk[j] == '{': d += 1
        elif tk[j] == '}':
            d -= 1
            if d == 0: return tk[i + 1:j], j + 1
        j += 1

def parse_note(t, lang):
    m = re.match(r"([a-z]+?)((?:is|es|s)*)([',]*)[!?]?(=[',]*)?(\d+)?(\.*)(?:\*(\d+)(?:/(\d+))?)?$", t)
    if not m: return None
    n, acc, octs, _, dur, dots, mul, div = m.groups()
    if lang == 'deutsch':
        if n == 'h': n, alt = 'b', 0
        elif n == 'b' and not acc: n, alt = 'b', -1
        else: alt = 0
    else: alt = 0
    if n not in STEP and n not in ('r', 's', 'R'): return None
    alt += acc.count('is') - acc.count('es') - (1 if acc == 's' or (acc.endswith('s') and not acc.endswith('es') and not acc.endswith('is')) else 0)
    return n, alt, octs.count("'") - octs.count(','), dur, dots, mul, div

def run(tk, st):
    out = st['out']; i = 0
    while i < len(tk):
        t = tk[i]
        if t == '{': inner, i = block(tk, i); run(inner, st); continue
        if t in ('\\relative',):
            i += 1
            if tk[i] != '{':
                p = parse_note(tk[i], st['lang']); st['ref'] = (STEP[p[0]], 3 + p[2]); i += 1  # c = C3 cho \relative
            else: st['ref'] = (0, 3)
            continue
        if t == '\\language': st['lang'] = 'deutsch' if 'deutsch' in ' '.join(tk[i:i+1]) else st['lang']; i += 1; continue
        if t in ('\\repeat',):
            kind = tk[i + 1]; n = int(tk[i + 2]) if tk[i + 2].isdigit() else 1; i += 3
            body, i = block(tk, i)
            alts = []
            if i < len(tk) and tk[i] == '\\alternative':
                ab, i = block(tk, i + 1); k = 0
                while k < len(ab):
                    if ab[k] == '{': b, k = block(ab, k); alts.append(b)
                    else: k += 1
            # \relative chỉ đổi văn bản một lần: các lượt lặp sau dùng lại đúng cao độ của lượt đầu
            import copy
            r0 = st['ref']; run(body, st); r_body = st['ref']
            alt_start = []; ref = r_body
            for k, a in enumerate(alts):
                alt_start.append(ref); dry = dict(st, out=[], ref=ref); run(a, dry); ref = dry['ref']
            r_end = ref
            if alts: st['ref'] = alt_start[0]; run(alts[0], st)
            for r in range(1, n):
                st['ref'] = r0; run(body, st)
                if alts: st['ref'] = alt_start[min(r, len(alts) - 1)]; run(alts[min(r, len(alts) - 1)], st)
            st['ref'] = r_end
            continue
        if t in ('\\times', '\\tuplet'):
            fr = tk[i + 1]; a, b = map(int, fr.split('/')); i += 2
            body, i = block(tk, i); old = st['scale']; st['scale'] = old * (F(b, a) if t == '\\tuplet' else F(a, b))
            run(body, st); st['scale'] = old; continue
        if t in ('\\grace', '\\acciaccatura', '\\appoggiatura', '\\addlyrics', '\\lyricmode', '\\chordmode', '\\new', '\\markup', '\\header', '\\layout', '\\midi', '\\paper'):
            i += 1
            while i < len(tk) and tk[i] != '{': i += 1
            if i < len(tk): _, i = block(tk, i)
            continue
        if t == '\\partial': i += 2; continue
        if t in ('\\time',): st['time'] = tk[i + 1]; i += 2; continue
        if t in ('\\key', '\\clef', '\\set', '\\override', '\\tempo', '\\bar', '\\mark', '\\tweak', '\\once'): i += 3 if t in ('\\key', '\\set', '\\override', '\\tweak') else 2; continue
        if t == '<':  # hợp âm: lấy nốt cao nhất, nốt đầu làm mốc
            j = i + 1; notes = []
            while tk[j] != '>': notes.append(tk[j]); j += 1
            dur = tk[j + 1] if j + 1 < len(tk) and re.match(r'^\d+\.*$', tk[j + 1]) else ''
            i = j + (2 if dur else 1)
            ref0 = st['ref']; best = None
            for k, nt in enumerate(notes):
                mm = note_midi(nt, st)
                if k == 0: first = st['ref']
                if mm and (best is None or mm[0] > best[0]): best = mm
            st['ref'] = first
            emit(best[0], dur or '', st); continue
        if t == '~': st['tie'] = True; i += 1; continue
        p = parse_note(t, st['lang']) if re.match(r'^[a-zR]', t) else None
        if p:
            n, alt, oc, dur, dots, mul, div = p
            d = dur_of(dur, dots, mul, div, st)
            if n in ('r', 's', 'R'): out.append((st['t'], d, None)); st['t'] += d; i += 1; continue
            m = note_midi(t, st)[0]
            if st.get('tie') and out and out[-1][2] == m: out[-1] = (out[-1][0], out[-1][1] + d, m)
            else: out.append((st['t'], d, m))
            st['tie'] = False; st['t'] += d; i += 1; continue
        if re.match(r'^\d+\.*$', t) and out:  # độ dài viết riêng (nốt lặp lại)
            i += 1; continue
        i += 1

def dur_of(dur, dots, mul, div, st):
    if dur: st['dur'] = (int(dur), len(dots))
    b, dt = st['dur']; d = F(4, b); add = d
    for _ in range(dt): add /= 2; d += add
    if mul: d *= int(mul)
    if div: d /= int(div)
    return d * st['scale']

def note_midi(t, st):
    p = parse_note(t, st['lang'])
    if not p or p[0] in ('r', 's', 'R'): return None
    n, alt, oc, dur, dots, mul, div = p
    s, o = STEP[n], st['ref'][1]
    rs, ro = st['ref']
    best = None
    for oo in (ro - 1, ro, ro + 1):
        dist = (oo * 7 + s) - (ro * 7 + rs)
        if abs(dist) <= 3: best = oo
    o = best + oc
    st['ref'] = (s, o)
    if dur or dots: st['dur'] = (int(dur), len(dots)) if dur else st['dur']
    return (12 * (o + 1) + PC[s] + alt,)

def melody(src):
    m = re.search(r'(?:melody|melodie|soprano|sopranoMusic|tune|music)\s*=\s*(\\relative[^{]*\{)', src)
    if m: start = m.start(1)
    else:
        m = re.search(r'\\relative[^{]*\{', src); start = m.start()
    tk = tokens(src[start:])
    i = 2 if tk[1] != '{' else 1
    # tk[0]=\relative, tk[1]=pitch or '{'
    j = tk.index('{')
    body, _ = block(tk, j)
    st = {'out': [], 't': F(0), 'dur': (4, 0), 'scale': F(1), 'lang': 'deutsch' if '"deutsch"' in src else 'nederlands', 'tie': False}
    if tk[1] != '{':
        p = parse_note(tk[1], st['lang']); st['ref'] = (STEP[p[0]], 3 + p[2])
    else: st['ref'] = (0, 3)
    run(body, st)
    return st['out']

if __name__ == '__main__':
    src = open(sys.argv[1]).read()
    sc = re.findall(r'<score[^>]*>(.*?)</score>', src, re.S)[int(sys.argv[2]) if len(sys.argv) > 2 else 0]
    for a, d, m in melody(sc): print(float(a), float(d), m)
