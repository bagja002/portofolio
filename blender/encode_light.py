"""Store blender/<name>-clean.npy as sRGB WebP plus its scale in <name>.json."""
import json
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
NAME = sys.argv[-1]                                   # room or harbour
OUT = os.path.join(HERE, '..', 'public', 'room')
a = np.load(f'{HERE}/{NAME}-clean.npy').astype('f4')[::-1]
top = float(np.percentile(a, 99.7))
v = np.clip(a / top, 0, 1)
v = np.where(v <= .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)
img = Image.fromarray((v * 255 + .5).astype('uint8'))
img.save(f'{OUT}/{NAME}-light.webp', quality=88, method=6)
img.resize((img.width // 2, img.height // 2), Image.LANCZOS).save(f'{OUT}/{NAME}-light-half.webp', quality=88, method=6)
meta = json.load(open(f'{OUT}/{NAME}.json'))
meta['lightScale'] = round(top, 4)
json.dump(meta, open(f'{OUT}/{NAME}.json', 'w'), separators=(',', ':'))
print('scale', top, {f: os.path.getsize(f'{OUT}/{f}') // 1024 for f in (f'{NAME}-light.webp', f'{NAME}-light-half.webp')})
