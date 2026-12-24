"""python3 tool/hainam/webp.py <thư mục png> : đổi hình đã xuất thành webp trong game/hainam/img (cần pillow)."""
import sys, pathlib
from PIL import Image
ra = pathlib.Path(__file__).resolve().parents[2] / 'game/hainam/img'; ra.mkdir(exist_ok=True)
for p in sorted(pathlib.Path(sys.argv[1]).glob('*.png')):
    a = Image.open(p); nen = p.stem.startswith(('nen', 'bang'))
    a = a.convert('RGB' if nen else 'RGBA'); a.save(ra / (p.stem + '.webp'), quality=72 if nen else 80, method=6, alpha_quality=80)
    print(p.stem, a.size, (ra / (p.stem + '.webp')).stat().st_size // 1024, 'KB')
