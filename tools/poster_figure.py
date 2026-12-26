"""Turns the painted model of "Context engineering" into an inked figure for its poster on the start page: few flat colours, black lines and a thick outline.
    python tools/poster_figure.py      reads films/assets/stage/cut/ai-*.png (only on Raunak's PC) and writes art/stage/poster-model.webp: three poses side by side
"""
import os, sys
import cv2, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CUT = os.path.join(HERE, 'films/assets/stage/cut'); POSES = ['stand', 'puzzled', 'speak']
W, H, COLOURS = 1000, 1700, 15

def load(name):
    im = Image.open(f'{CUT}/ai-{name}.png').convert('RGBA'); k = min((W - 80) / im.width, (H - 60) / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); out = Image.new('RGBA', (W, H)); out.paste(im, ((W - im.width) // 2, H - 30 - im.height)); return np.asarray(out).astype('float32')
def flat(a):
    rgb, al = a[..., :3], a[..., 3:] / 255; back = np.array([120, 110, 100], 'float32'); x = (rgb * al + back * (1 - al)).clip(0, 255).astype('uint8'); y = cv2.pyrMeanShiftFiltering(x, 14, 26, maxLevel=2)
    for _ in range(3): y = cv2.bilateralFilter(y, 11, 40, 9)
    return y
def pop(rgb):      # brighter and fuller, like the other posters
    h = cv2.cvtColor(rgb.astype('uint8'), cv2.COLOR_RGB2HSV).astype('float32'); teal = np.exp(-((h[..., 0] - 92) / 22) ** 2) * np.clip(h[..., 1] / 60, 0, 1); h[..., 0] += teal * 14; pale = np.clip((h[..., 2] - 150) / 60, 0, 1) * (h[..., 0] < 35); h[..., 1] *= 1 - .52 * pale; h[..., 1] += teal * 42; h[..., 2] += teal * 16; h[..., 1] = (h[..., 1] * 1.45 + 6).clip(0, 255); v = h[..., 2] / 255; h[..., 2] = ((v ** 0.72) * 1.10 * 255).clip(0, 255); return cv2.cvtColor(h.astype('uint8'), cv2.COLOR_HSV2RGB)
def main():
    raw = {p: load(p) for p in POSES}; soft = {p: pop(flat(raw[p])) for p in POSES}
    lab = {p: cv2.cvtColor(soft[p], cv2.COLOR_RGB2LAB).astype('float32') for p in POSES}; px = np.concatenate([lab[p][raw[p][..., 3] > 200][::23] for p in POSES]); cv2.setRNGSeed(4); _, _, cen = cv2.kmeans(px, COLOURS, None, (3, 60, .2), 4, cv2.KMEANS_PP_CENTERS)
    sheet = Image.new('RGBA', (W * 3, H))
    for i, p in enumerate(POSES):
        al = raw[p][..., 3]; solid = (cv2.GaussianBlur(al, (0, 0), 3) > 128).astype('uint8'); solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((9, 9), 'uint8'))
        d = ((lab[p][:, :, None, :] - cen[None, None]) ** 2).sum(-1); idx = d.argmin(-1).astype('uint8')
        votes = np.stack([cv2.GaussianBlur((idx == c).astype('float32'), (0, 0), 3.2) for c in range(COLOURS)], -1); idx = votes.argmax(-1); col = cv2.cvtColor(cen[idx].clip(0, 255).astype('uint8'), cv2.COLOR_LAB2RGB).astype('float32')
        # the ink: where the painting itself has dark lines
        g = cv2.cvtColor((raw[p][..., :3] * (al[..., None] / 255) + 128 * (1 - al[..., None] / 255)).astype('uint8'), cv2.COLOR_RGB2GRAY).astype('float32') / 255; g = cv2.bilateralFilter(g, 9, .12, 6); dog = cv2.GaussianBlur(g, (0, 0), 2.6) - 0.985 * cv2.GaussianBlur(g, (0, 0), 7.5); line = 1 / (1 + np.exp((dog + .028) * 190)); line = cv2.GaussianBlur(line, (0, 0), 1.3); line = np.clip((line - .42) * 5, 0, 1) * solid
        num, lb, st, _ = cv2.connectedComponentsWithStats((line > .5).astype('uint8')); small = np.isin(lb, [j for j in range(1, num) if st[j, 4] < 70]); line[small] = 0
        ink = np.array([23, 10, 12], 'float32'); col = col * (1 - line[..., None]) + ink * line[..., None]
        wide = cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23))).astype('float32'); wide = np.clip((cv2.GaussianBlur(wide, (0, 0), 1.6) - .3) * 2.5, 0, 1); inner = np.clip((cv2.GaussianBlur(solid.astype('float32'), (0, 0), 1.6) - .3) * 2.5, 0, 1)[..., None]
        out = np.dstack([col * inner + ink * (1 - inner), wide * 255]).clip(0, 255).astype('uint8'); sheet.paste(Image.fromarray(out, 'RGBA'), (W * i, 0))
    sheet = sheet.resize((W * 3 * 45 // 100, H * 45 // 100), Image.LANCZOS); to = f'{HERE}/art/stage/poster-model.webp'; sheet.save(to, quality=88, method=6); print(sheet.size, os.path.getsize(to) // 1024, 'KB'); return sheet
if __name__ == '__main__':
    s = main()
    if len(sys.argv) > 1: b = Image.new('RGB', s.size, '#1f8c90'); b.paste(s, mask=s); b.save(sys.argv[1])
