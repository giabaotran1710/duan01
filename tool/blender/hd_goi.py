"""Heo đại chiến: gói ảnh nướng của hd_san.py vào game. python3 tool/blender/hd_goi.py <thư mục có các thư mục phòng> game/heodaichien [phòng...]"""
import sys, os, json, base64, numpy as np
from PIL import Image
v, r = sys.argv[1:3]; TAT = ('dochoi', 'bep', 'tam', 'diahat', 'mainha', 'bida', 'tulanh', 'gacxep', 'banhkem', 'banco', 'phongkhach', 'xuong'); os.makedirs(os.path.join(r, 'phong'), exist_ok=True)
for p in sys.argv[3:] or TAT:
    d = os.path.join(v, p)
    if not os.path.exists(os.path.join(d, 'do.json')): print('chưa có', p); continue
    ra = lambda t: os.path.join(r, 'phong', p + '-' + t + '.webp')
    for t, q, c in (('san', 86, None), ('duoi', 78, None), ('do', 84, 1536)):
        f = os.path.join(d, t + '.webp')
        if os.path.exists(f): im = Image.open(f); im = im.resize((c, c), Image.LANCZOS) if c else im; im.save(ra(t), quality=q, method=6)
    # toàn cảnh: hàng 0 của mảng là đáy; xoay 1/4 vòng cho khớp trục của three.js; nén căn bậc hai, trần 16
    a = np.load(os.path.join(d, 'quanh.npy')); a = np.roll(a, -a.shape[1] // 4, 1)[::-1]; a = a.reshape(128, 2, 256, 2, 3).mean((1, 3)); Image.fromarray((np.sqrt(np.clip(a, 0, 16) / 16) * 255 + .5).astype(np.uint8)).save(ra('quanh'), quality=92, method=6)
    s = np.load(os.path.join(d, 'sang.npy')); s = np.clip(s * 100 + .5, 0, 255).astype(np.uint8)
    open(os.path.join(r, 'phong', p + '.js'), 'w', encoding='utf8').write('/* Heo đại chiến: lưới đồ vật và lưới độ sáng, sinh từ tool/blender/hd_san.py + hd_goi.py */\n((window.HD=window.HD||{}).KHO=HD.KHO||{}).' + p + '=' + json.dumps({'sw': s.shape[1], 'sh': s.shape[0], 'sang': base64.b64encode(s.tobytes()).decode(), 'do': json.load(open(os.path.join(d, 'do.json')))}, separators=(',', ':')) + ';\n')
print({f: os.path.getsize(os.path.join(r, 'phong', f)) // 1024 for f in sorted(os.listdir(os.path.join(r, 'phong')))}, 'KB')
