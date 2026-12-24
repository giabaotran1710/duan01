"""lon.exr -> phong.webp (căn bậc hai của ánh sáng, đã làm mờ như ống kính) và anh-sang.js (9 hệ số SH). python3 goi.py lon.npy <thư mục>"""
import numpy as np, sys, os
from PIL import Image
a = np.load(sys.argv[1]).astype(np.float64); ra = sys.argv[2]; h, w, _ = a.shape
# SH của ánh sáng tới (hệ trục three: x phải, y lên, z ngược cửa sổ)
b = a.reshape(h // 8, 8, w // 8, 8, 3).mean((1, 3)); H, W, _ = b.shape
la = np.pi * (.5 - (np.arange(H) + .5) / H)[:, None]; lo = 2 * np.pi * ((np.arange(W) + .5) / W - .5)[None]
x, y, z = np.cos(la) * np.sin(lo), np.sin(la) * np.ones_like(lo), -np.cos(la) * np.cos(lo); dw = np.cos(la) * (np.pi / H) * (2 * np.pi / W)
Y = [.282095 + 0 * x, .488603 * y, .488603 * z, .488603 * x, 1.092548 * x * y, 1.092548 * y * z, .315392 * (3 * z * z - 1), 1.092548 * x * z, .546274 * (x * x - y * y)]
# đúng thứ tự của three: 0; y z x; xy yz (3zz-1) xz (xx-yy)
SH = [[float((np.minimum(b, 12)[..., k] * f * dw).sum()) for k in range(3)] for f in Y]
open(os.path.join(ra, 'anh-sang.js'), 'w').write('/* Ánh sáng căn phòng, tính từ ảnh toàn cảnh dựng bằng Blender */\nexport const SH = ' + str([[round(v, 4) for v in c] for c in SH]) + ';\n')
# mờ kiểu ống kính: đĩa tròn trên mặt cầu, làm trong ánh sáng tuyến tính
a = np.stack([np.asarray(Image.fromarray(np.minimum(a[..., c], 14).astype(np.float32)).resize((3072, 1536), Image.BICUBIC)) for c in range(3)], -1); h, w, _ = a.shape
R = w / 360 * 1.25; out = np.zeros_like(a); n = 0; a = np.minimum(a, 14)
cosl = np.cos(np.pi * (.5 - (np.arange(h) + .5) / h)); K = 110
for i in range(K):
    r = R * np.sqrt((i + .5) / K); t = i * 2.399963; dy = int(round(r * np.sin(t))); yy = np.clip(np.arange(h) + dy, 0, h - 1); dx = np.round(r * np.cos(t) / np.maximum(cosl, .05)).astype(int)
    idx = (np.arange(w)[None] + dx[:, None]) % w; out += a[yy[:, None], idx]
out /= K
e = .72; t = out * e; t = t * (2.51 * t + .03) / (t * (2.43 * t + .59) + .14); t = np.clip(t, 0, 1)
s = np.where(t < .0031, t * 12.92, 1.055 * np.maximum(t, 1e-9) ** (1 / 2.4) - .055)
Image.fromarray((s * 255 + .5).astype('uint8')).resize((2048, 1024), Image.LANCZOS).save(os.path.join(ra, 'phong.webp'), quality=82, method=6); print('phong.webp', os.path.getsize(os.path.join(ra, 'phong.webp')), 'SH0', SH[0])
