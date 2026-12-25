"""Cuts the paintings of "Context engineering" into pieces and makes the web versions in art/stage/.   python tools/stage_art.py
The paintings (Nano Banana 3, made in Google Flow) are only on Raunak's computer: films/assets/stage/base/. The figures and props stand on magenta there."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent; BASE = ROOT / 'films/assets/stage/base'; CUT = ROOT / 'films/assets/stage/cut'; ART = ROOT / 'art/stage'; CUT.mkdir(exist_ok=True); ART.mkdir(parents=True, exist_ok=True)


def key(f):
    """Takes the magenta away. Where an edge is half magenta, it becomes half transparent, and its colour is cleaned."""
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    much = np.clip((np.minimum(r, b) - g) / 255, 0, 1); alpha = np.clip(1 - (much - .12) / .72, 0, 1); alpha[much < .12] = 1
    out = a.copy(); al = np.maximum(alpha, .05)[..., None]; clean = (a - (1 - al) * np.array([255, 0, 255.])) / al; edge = (alpha < .999)[..., None]; out = np.where(edge, clean, a); spill = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1] - 3, 0, None); out[..., 0] -= spill; out[..., 2] -= spill
    return np.dstack([np.clip(out, 0, 255), alpha * 255]).astype('uint8')


def parts(a, most):
    lab, n = nd.label(nd.binary_dilation(a[..., 3] > 90, iterations=9)); size = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); keep = np.argsort(-size)[:most] + 1
    return [(k, nd.find_objects(lab)[k - 1]) for k in keep], lab


def save(im, name, height=None, width=None, q=86):
    im.save(CUT / f'{name}.png'); w, h = im.size; s = min(1, (height or h) / h, (width or w) / w); im.resize((round(w * s), round(h * s)), Image.LANCZOS).save(ART / f'{name}.webp', quality=q, method=6)


if __name__ == '__main__':
    # the four poses: all on the same base and equally wide, so that one can become the other without a jump
    a = key(BASE / 'poses.jpg'); found, lab = parts(a, 4); found.sort(key=lambda x: x[1][1].start); foot = max(s[0].stop for _, s in found); top = min(s[0].start for _, s in found)
    for name, (k, s) in zip(['read', 'speak', 'puzzled', 'stand'], found):
        one = a.copy(); one[..., 3] = np.where(lab == k, one[..., 3], 0); low = one[int(foot - 160):foot, :, 3] > 90; xs = np.where(low.any(0))[0]; mid = int((xs.min() + xs.max()) / 2); w = 380; print(name, s[1].start - mid, s[1].stop - mid); save(Image.fromarray(np.pad(one, ((0, 0), (w, w), (0, 0)))[top:foot, mid:mid + 2 * w]), f'ai-{name}', height=760)
    a = key(BASE / 'props.jpg'); found, lab = parts(a, 10); found.sort(key=lambda x: (x[1][0].start > a.shape[0] * .45, x[1][1].start)); print(len(found))
    for name, (k, s) in zip(['sheet', 'book', 'oldscroll', 'drawer', 'script', 'seats', 'bigbook', 'seal', 'desk', 'board'], found): one = a.copy(); one[..., 3] = np.where(lab == k, one[..., 3], 0); save(Image.fromarray(one[s]), name, height=300)
    for name in ('empty', 'full'):
        im = Image.open(BASE / f'{name}.jpg').convert('RGB'); im.resize((1800, 1013), Image.LANCZOS).save(ART / f'{name}.webp', quality=80, method=6)
