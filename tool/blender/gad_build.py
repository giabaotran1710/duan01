"""Dựng toàn bộ hình Gà năng động bằng Blender rồi ghép thành 2 tấm ảnh + bảng toạ độ. Chạy: python3 tool/blender/gad_build.py"""
import subprocess, sys, os, json
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ.get('GAD_TMP', '/tmp/gad')
OUT = os.path.join(HERE, '..', '..', 'game', 'ganangdong')
if '--pack-only' not in sys.argv:
    for sc in ('gad_chicken.py', 'gad_props.py', 'gad_scenery.py'):
        subprocess.check_call([sys.executable, os.path.join(HERE, sc)], cwd=HERE)
os.makedirs(OUT, exist_ok=True)

def pack(names, width=2048):
    ims = [(n, Image.open(os.path.join(TMP, n + '.png')).convert('RGBA')) for n in names]
    ims.sort(key=lambda t: -t[1].height)
    x = y = rowh = 0; pos = {}
    for n, im in ims:
        if x + im.width > width: x = 0; y += rowh + 2; rowh = 0
        pos[n] = (x, y, im.width, im.height); x += im.width + 2; rowh = max(rowh, im.height)
    H = y + rowh
    atlas = Image.new('RGBA', (width, H), (0, 0, 0, 0))
    for n, im in ims: atlas.paste(im, pos[n][:2])
    return atlas, pos

obj = ['chicken_%s%s' % (k, b) for k in ('stand', 'run0', 'run1', 'run2', 'run3', 'air0', 'air1', 'air2') for b in ('', '_b')]
obj += ['eagle_%d' % i for i in range(6)] + ['item_gold_%d' % i for i in range(8)] + ['item_stamina', 'item_shield', 'shield']
obj += ['crate_%d' % i for i in range(3)] + ['haystack_0', 'haystack_1', 'spike', 'platform_mid', 'wall']
obj += ['pebble_%d' % i for i in range(4)] + ['flower_%d' % i for i in range(5)] + ['moon']
obj += ['ui_egg', 'ui_egg_empty', 'ui_nest', 'ui_plank', 'ui_board', 'ui_button', 'ui_post']
sce = ['tree_%d' % i for i in range(3)] + ['palm_%d' % i for i in range(2)] + ['bush_%d' % i for i in range(3)] + ['cloud_%d' % i for i in range(4)]
res = {}
for nm, names in (('objects', obj), ('scenery', sce)):
    atlas, pos = pack(names)
    atlas.save(os.path.join(OUT, nm + '.webp'), quality=82, method=6)
    res[nm] = pos
    print(nm, atlas.size, os.path.getsize(os.path.join(OUT, nm + '.webp')) // 1024, 'KB')
with open(os.path.join(OUT, 'atlas.js'), 'w') as f:
    f.write('window.GAD_ATLAS=' + json.dumps({n: {k: list(v) for k, v in pos.items()} for n, pos in res.items()}, separators=(',', ':')) + ';\n')
