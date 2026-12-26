"""Makes art/tune/storm.webp, the picture at the door of the final boss, from the finished picture of the tree: darker, with rain and flying maple leaves.   python tools/tune/storm_art.py"""
from pathlib import Path
import random, math
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageChops
A = Path(__file__).resolve().parents[2] / 'art/tune'; random.seed(4)
i = Image.open(A / 'wide.webp').convert('RGB').crop((600, 0, 2200, 900)); W, H = i.size
i = ImageEnhance.Color(i).enhance(0.6); i = ImageEnhance.Brightness(i).enhance(0.72); i = ImageChops.multiply(i, Image.new('RGB', i.size, (196, 214, 226)))
rain = Image.new('L', i.size, 0); d = ImageDraw.Draw(rain)
for _ in range(900):
    x, y, n = random.random() * W * 1.2, random.random() * H, random.uniform(20, 70); d.line((x, y, x - n, y + n * 0.62), fill=random.randint(30, 105), width=random.choice((1, 1, 2)))
i.paste((226, 234, 236), mask=rain.filter(ImageFilter.GaussianBlur(0.7)))
S = 3
for _ in range(46):
    r, a, blur = random.uniform(11, 26), random.random() * 6.28, random.choice((0.6, 1, 2.4)); q = int(r * 3); leaf = Image.new('L', (q * 2 * S, q * 2 * S), 0); p = []
    for k in range(20):      # a maple leaf: five points
        t = k / 20 * 6.283; m = r * S * (1.0 if k % 4 == 0 else 0.78 if k % 4 == 2 else 0.42); p.append((q * S + m * math.cos(t + a) * 1.1, q * S + m * math.sin(t + a) * random.uniform(0.55, 0.62)))
    ImageDraw.Draw(leaf).polygon(p, fill=235); leaf = leaf.resize((q * 2, q * 2), Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur)); i.paste(random.choice(((150, 66, 36), (168, 104, 50), (122, 46, 24))), (int(random.random() * W) - q, int(random.random() * H) - q), leaf)
i.resize((1280, 720), Image.LANCZOS).save(A / 'storm.webp', quality=82)
