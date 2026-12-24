"""Packs the pictures that Blender made of the race track (tools/blender/map.py and cars.py) for the web: art/evals/.   python tools/pack_ring.py <folder with full/ and cars/> [maps] [cars]"""
import sys, os
import numpy as np
from PIL import Image
O, what = sys.argv[1], sys.argv[2:] or ['maps', 'cars']; A = 'art/evals'; os.makedirs(A, exist_ok=True)


def blend(k):      # sunset at the top, night at the bottom
    d, n = (np.asarray(Image.open(f'{O}/full/{k}-{t}.png').convert('RGB'), np.float32) / 255 for t in ('dusk', 'night')); y = np.linspace(0, 1, d.shape[0])[:, None, None]; t = np.clip((y - .16) / .5, 0, 1); t = t * t * (3 - 2 * t); a = d * (1 - t) + n * t
    g = a.mean(2, keepdims=True); a = g + (a - g) * 1.12; k = np.clip(1 - y / .42, 0, 1) ** 1.3; a = a * (1 + k * np.array([.34, .16, -.02])); a = a * (1 + np.clip((y - .6) / .4, 0, 1) * np.array([0, .05, .22])); return Image.fromarray((a.clip(0, 1) ** .94 * 255).astype('uint8'))


if 'maps' in what:
    for k, n in (('wide', 4), ('tall', 8)):
        im = blend(k); w, h = im.size
        for i in range(n): im.crop((0, round(i * h / n), w, round((i + 1) * h / n))).save(f'{A}/{k}-{i}.webp', quality=80, method=6)
        Image.open(f'{O}/full/{k}-over.png').convert('RGBA').save(f'{A}/{k}-over.webp', quality=82, method=6, alpha_quality=85)
if 'cars' in what:
    fw, fh = 144, 120; yy, xx = np.mgrid[0:160, 0:192]; edge = np.clip(np.minimum.reduce([xx, 191 - xx, yy, 159 - yy]) / 16, 0, 1); get = lambda c, t, i: np.asarray(Image.open(f'{O}/cars/{c}-{t}-{i:02}.png').convert('RGBA'), np.float32).copy()
    for c in ('red', 'blue', 'yellow', 'mint', 'cream'):
        for t in ('dusk', 'night'):
            S = Image.new('RGBA', (fw * 8, fh * 6))
            for i in range(48):
                q = get(c, t, i)
                if t == 'night': q[..., :3] = np.where(q[..., 3:] > 200, q[..., :3] * .72 + get(c, 'dusk', i)[..., :3] * .42, q[..., :3])
                q[..., 3] *= np.where(q[..., 3] > 235, 1, edge); S.paste(Image.fromarray(q.clip(0, 255).astype('uint8')).resize((fw, fh), Image.LANCZOS), (i % 8 * fw, i // 8 * fh))
            S.save(f'{A}/car-{c}-{t}.webp', quality=84, method=6, alpha_quality=88)
if 'scenes' in what:
    from pathlib import Path
    for f in sorted(Path(f'{O}/scenes').glob('*.png')): im = Image.open(f).convert('RGB'); im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS).save(f'{A}/s-{f.stem}.webp', quality=80, method=6)
