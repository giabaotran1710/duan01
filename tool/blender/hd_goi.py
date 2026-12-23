"""Heo đại chiến: gói ảnh nướng của hd_san.py vào game. python3 tool/blender/hd_goi.py <thư mục ảnh nướng> game/heodaichien"""
import sys, os, json, base64, shutil, numpy as np
from PIL import Image
v, r = sys.argv[1:3]
for t, q in (('san', 84), ('ngoai', 78), ('do', 84)): shutil.copy(os.path.join(v, t + '.webp'), os.path.join(r, t + '.webp'))
# toàn cảnh: hàng 0 của mảng là đáy; xoay 1/4 vòng cho khớp trục của three.js; nén căn bậc hai, trần 16
a = np.load(os.path.join(v, 'quanh.npy')); a = np.roll(a, -a.shape[1] // 4, 1)[::-1]; a = a.reshape(128, 2, 256, 2, 3).mean((1, 3)); Image.fromarray((np.sqrt(np.clip(a, 0, 16) / 16) * 255 + .5).astype(np.uint8)).save(os.path.join(r, 'quanh.webp'), quality=92, method=6)
s = np.load(os.path.join(v, 'sang.npy')); s = np.clip(s * 100 + .5, 0, 255).astype(np.uint8)
d = json.load(open(os.path.join(v, 'do.json')))
open(os.path.join(r, 'hd-phong.js'), 'w', encoding='utf8').write('/* Heo đại chiến: lưới đồ vật quanh sân và lưới độ sáng, sinh từ tool/blender/hd_san.py + hd_goi.py */\n(window.HD=window.HD||{}).PHONG=' + json.dumps({'sw': s.shape[1], 'sh': s.shape[0], 'sang': base64.b64encode(s.tobytes()).decode(), 'do': d}, separators=(',', ':')) + ';\n')
print({f: os.path.getsize(os.path.join(r, f)) for f in sorted(os.listdir(r)) if os.path.isfile(os.path.join(r, f))})
