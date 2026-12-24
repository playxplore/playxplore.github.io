"""Glues a picture from newspaper scraps, for the course "LangChain & LangGraph". Dark places get black strips with white words, light ones get fine print.
python tools/collage.py stock outdir                      prints the scraps, from black to white
python tools/collage.py bust who out.webp [width]          only the person, cut out
python tools/collage.py glue who out.jpg [json]            glues somebody from tools/paper_people.json. json: options, see DEF
Everything written on the scraps is invented for the course. Fonts of this PC, only for pictures."""
import sys, os, math, random, json
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
F = 'C:/Windows/Fonts/'; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); STOCK = os.path.join(HERE, 'films/assets/paper/stock/'); have = lambda n: os.path.exists(F + n); font = lambda n, s: ImageFont.truetype(F + n, s)
SERIF = [n for n in ('times.ttf', 'timesbd.ttf', 'georgia.ttf', 'georgiab.ttf', 'timesi.ttf', 'BOD_R.TTF', 'ROCK.TTF') if have(n)]; FAT = [n for n in ('BOD_PSTC.TTF', 'BOD_BLAR.TTF', 'ROCKEB.TTF', 'ariblk.ttf', 'impact.ttf', 'timesbd.ttf', 'georgiab.ttf', 'ROCKB.TTF', 'STENCIL.TTF', 'FRAHV.TTF', 'arialbd.ttf') if have(n)]
NEWS = """The baker in Fold Street has seen nothing. The night bus was on time. A kite was found on the roof of the school and nobody has asked for it yet. The river is still made of blue paper, says the harbour office, and it will stay that way. Mr. Fine Print has counted the stars again and found two more than last week. A reader called at ten past eleven: there is a hole in the sky, and the sun is gone. The glue factory opens at seven. The town clock was wound on Monday. Who has seen a pair of very large scissors? The mayor has promised more lamps. A cat has slept on the front page for the third night in a row and the printer let it. Nobody knows who cut out the sun. The paper must be printed by five. The orchestra needs a new drum, because the old one was folded. Rain is expected, please stay inside. The tram to the edge of the page runs every ten minutes. Two readers have solved the puzzle of last Sunday. The answer was a pair of compasses. The editor has not signed yet.""".split()
HEADS = ['WHO CUT OUT THE SUN?', 'HOLE IN THE SKY', 'THE SUN IS GONE', 'PRINTED BY FIVE', 'THE EARLY BIRD', 'NIGHT BUS ON TIME', 'KITE FOUND ON ROOF', 'TWO MORE STARS', 'RIVER STAYS BLUE', 'NO SUN, SAYS READER', 'SCISSORS!', 'CAT ON FRONT PAGE', 'GLUE', 'EXTRA', 'STILL DARK', 'WHO WAS IT?', 'MAYOR WANTS LAMPS', 'NOT SIGNED YET', 'LATE NIGHT EDITION', 'FOLD STREET']


# ---------- print ----------
def sheet(kind, seed, S=1400):
    """One page. kind: what stands on it. Gives grey values, 0 black to 255 white."""
    R = random.Random(seed); inv = kind in ('night', 'dark', 'darkhead'); paper, ink = (R.randint(9, 24), R.randint(170, 215)) if inv else (R.randint(222, 246), R.randint(10, 34)); im = Image.new('L', (S, S), paper); d = ImageDraw.Draw(im); y = -10
    while y < S:
        if kind in ('head', 'darkhead') or (kind in ('mid', 'light') and R.random() < .05):
            s = R.choice([34, 46, 60, 78, 104]) if 'head' in kind else 30; f = font(R.choice(FAT), s); x = -R.randint(0, 200)
            while x < S: t = R.choice(HEADS) + '  '; t = t if R.random() < .75 else t.capitalize(); d.text((x, y), t, ink, f); x += d.textlength(t, f)
            y += int(s * R.uniform(.98, 1.16)); continue
        s, lead, f = {'night': (11, 1.9, 'timesbd.ttf'), 'dark': (13, 1.12, 'timesbd.ttf'), 'black': (15, .98, 'ariblk.ttf'), 'mid': (14, 1.04, 'timesbd.ttf'), 'light': (12, 1.18, 'times.ttf'), 'pale': (10, 1.9, 'times.ttf')}[kind]; s += R.choice([-1, 0, 0, 1, 3]); f = font(R.choice(SERIF) if kind in ('mid', 'light') else f, s); n = R.randint(4, 14)
        for _ in range(n):
            if kind == 'night' and R.random() < .45: y += s * lead; continue
            i, x = R.randrange(len(NEWS)), -R.randint(0, 60); L = []
            while x < S: w = NEWS[i % len(NEWS)]; L.append(w); x += d.textlength(w + ' ', f); i += 1
            d.text((-R.randint(0, 60), y), ' '.join(L), int(ink if kind != 'pale' else 120), f); y += s * lead
        y += R.randint(2, 8) if kind != 'pale' else 18
        if R.random() < .3 and not inv: d.line((0, y, S, y), fill=60, width=R.choice([1, 2])); y += 5
    a = np.asarray(im, float); g = np.random.default_rng(seed); a = a + g.normal(0, 5, a.shape); a = cv2.GaussianBlur(a, (0, 0), .55); return np.clip(a, 0, 255).astype('uint8')
def raster(seed, S=1400):
    """Dots and lines, as in printed pictures."""
    R = random.Random(seed); y, x = np.mgrid[0:S, 0:S].astype(float); a = R.uniform(0, 3); u, v = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a); p = R.choice([6, 7, 9]); t = .5 + .38 * np.sin(x / S * 7 + y / S * 3 + seed); w = (np.cos(u / p * 6.283) + np.cos(v / p * 6.283)) / 4 + .5 if R.random() < .7 else np.cos(v / p * 6.283) / 2 + .5; return (np.clip((t - w) * 7 + .5, 0, 1) * 222 + 18).astype('uint8')
def stock(out):
    os.makedirs(out, exist_ok=True); n = 0
    for kind, k in (('night', 3), ('dark', 4), ('darkhead', 4), ('black', 3), ('head', 5), ('mid', 5), ('light', 5), ('pale', 3)):
        for i in range(k): Image.fromarray(sheet(kind, n * 7 + 3)).save(f'{out}/{kind}-{i}.png'); n += 1
    for i in range(5): Image.fromarray(raster(i + 40)).save(f'{out}/raster-{i}.png')


# ---------- glue ----------
DEF = dict(width=1500, seed=3, tones=7, gamma=.78, wash=.42, tint=.62, strip=(34, 74), long=(130, 420), detail=1000, back='light', warm=1., red=[])
class Glue:
    def __init__(s, src, o):
        s.o = {**DEF, **o}; s.R = random.Random(s.o['seed']); s.g = np.random.default_rng(s.o['seed']); im = src if isinstance(src, np.ndarray) else cv2.imdecode(np.fromfile(src, 'uint8'), 1); W = s.o['width']; H = round(im.shape[0] * W / im.shape[1]); s.W, s.H = W, H; im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA if im.shape[1] > W else cv2.INTER_CUBIC); s.im = im
        t = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); t = cv2.createCLAHE(1.6, (6, 6)).apply(t); lo, hi = np.percentile(t, (2, 98)); s.t = (np.clip((t.astype('float32') - lo) / (hi - lo), 0, 1) ** s.o['gamma'] * 235 + 12).astype('float32'); s.f = np.zeros((H, W), 'float32')
        s.pages = {}
        for f in sorted(os.listdir(STOCK)): p = cv2.imdecode(np.fromfile(STOCK + f, 'uint8'), 0).astype('float32'); s.pages[f[:-4]] = (p, cv2.resize(p, (56, 56), interpolation=cv2.INTER_AREA))
        s.out = np.full((H, W, 3), 200, 'float32'); s.low = np.full((H, W), 200, 'float32'); s.n = 0; s.film = None
    def mask(s, line):
        """The outline of the person, cut with scissors. line: points in parts of the width and the height."""
        a = np.zeros((s.H, s.W), 'uint8'); cv2.fillPoly(a, [np.array([(x * s.W, y * s.H) for x, y in line], 'int32')], 255); a = cv2.GaussianBlur(a, (0, 0), 7 * s.W / 1200) ; return a > 127
    def features(s, spots):
        """Eyes, nose and mouth: here the pieces are small and follow the light exactly. Each spot: middle and size, in parts of the picture."""
        y, x = np.mgrid[0:s.H, 0:s.W].astype('float32')
        for cx, cy, rx, ry in spots: q = ((x / s.W - cx) / rx) ** 2 + ((y / s.H - cy) / ry) ** 2; s.f = np.maximum(s.f, np.clip((1.25 - q) * 2, 0, 1))
        s.f = cv2.GaussianBlur(s.f, (0, 0), 9 * s.W / 1200)
    def ink(s, mf):
        """At the end a thin wash of ink over the person, so that the face reads from far away."""
        K = s.W / 1200; a = cv2.GaussianBlur(s.t, (0, 0), .9 * K) + 9; near, far = cv2.GaussianBlur(s.low, (0, 0), 3 * K) + 9, cv2.GaussianBlur(s.low, (0, 0), 7 * K) + 9; p = s.o['wash'] * (1 - s.f) + .9 * s.f; k = np.clip(a / (near * s.f + far * (1 - s.f)), .3, 2.4) ** p; k = 1 + (k - 1) * cv2.GaussianBlur(mf, (0, 0), 2); s.out *= k[..., None]
    def sun(s, cx, cy, r):
        """The hole where the sun was: the only warm light in this world. It falls on everything below."""
        W, H = s.W, s.H; y, x = np.mgrid[0:H, 0:W].astype('float32'); X, Y, Q = cx * W, cy * H, r * W; d = np.sqrt((x - X) ** 2 + (y - Y) ** 2); lum = np.clip(s.out.mean(2) / 235, 0, 1); a = (np.exp(-np.clip(d - Q, 0, None) / (.34 * W)) * np.clip(.35 + (y - Y) / (.3 * H), .35, 1))[..., None]
        s.out = s.out * (1 - a) + s.out * np.array([.36, .8, 1.12], 'float32') * a; s.out += (np.exp(-np.clip(d - Q, 0, None) / (.05 * W)) * 95)[..., None] * np.array([.12, .5, 1], 'float32')
        nz = cv2.GaussianBlur(s.g.normal(0, 1, (H, W)).astype('float32'), (0, 0), 5) * 9; e = d + nz * W / 1500; k = W / 1500; ins = np.clip((Q - e) / 1.5 + .5, 0, 1)[..., None]; q = np.clip(d / Q, 0, 1)[..., None]; light = np.array([196, 243, 255], 'float32') * (1 - q ** 4 * .06); sh = np.clip(1 - (Q - np.sqrt((x - X - 9 * k) ** 2 + (y - Y - 12 * k) ** 2)) / (7 * k), 0, 1)[..., None] ** .8
        rim = np.clip(1 - np.abs(e - Q - 3 * k) / (3.4 * k), 0, 1)[..., None]; s.out = s.out * (1 - rim) + np.array([214, 236, 246], 'float32') * rim; s.out = s.out * (1 - ins) + light * (1 - sh * np.array([.86, .62, .42], 'float32')) * ins
    def flow(s, sig=9):
        """Which way the shapes run, at every point."""
        g = cv2.GaussianBlur(s.t, (0, 0), 3); x, y = cv2.Sobel(g, 5, 1, 0), cv2.Sobel(g, 5, 0, 1); b = lambda a: cv2.GaussianBlur(a, (0, 0), sig); xx, yy, xy = b(x * x), b(y * y), b(x * y); return .5 * np.arctan2(2 * xy, xx - yy) + math.pi / 2, np.sqrt((xx - yy) ** 2 + 4 * xy * xy) / (xx + yy + 60)
    def choose(s, tone, kinds=None):
        """A place on a page that is about this bright."""
        best = None; names = [k for k in s.pages if not kinds or k.split('-')[0] in kinds]
        for _ in range(16):
            k = s.R.choice(names); p, q = s.pages[k]; i, j = s.R.randrange(56), s.R.randrange(56); e = abs(q[i, j] - tone) + s.R.random() * 9
            if best is None or e < best[0]: best = (e, k, i, j)
        return best[1:]
    def scrap(s, poly, tone, ang, clip=None, scale=None, kinds=None, colour=None, torn=0, lift=1., tint=None, text=None):
        """Cuts one piece and glues it down, with its shadow and its light edge."""
        P = np.asarray(poly, 'float32'); m = 14; x0, y0 = np.floor(P.min(0)).astype(int) - m; x1, y1 = np.ceil(P.max(0)).astype(int) + m; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(s.W, x1), min(s.H, y1)
        if X1 - X0 < 4 or Y1 - Y0 < 4: return False
        w, h = X1 - X0, Y1 - Y0; a = np.zeros((h * 2, w * 2), 'uint8'); cv2.fillPoly(a, [((P - (X0, Y0)) * 2 * 8).astype('int32')], 255, cv2.LINE_AA, 3); a = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA).astype('float32') / 255
        if clip is not None: a = a * clip[Y0:Y1, X0:X1]
        if torn: nz = cv2.GaussianBlur(s.g.normal(0, 1, (h, w)).astype('float32'), (0, 0), 2.2); nz /= nz.std() + 1e-6; d = cv2.GaussianBlur(a, (0, 0), torn) + nz * .09; rim = np.clip((d - .36) * 14, 0, 1); a2 = np.clip((d - .6) * 9, 0, 1)
        if a.sum() < 30: return False
        k, i, j = s.choose(tone, kinds); pg, _ = s.pages[k]; sc = (scale or s.R.uniform(.8, 1.35)) * s.W / 1200; c, n = math.cos(ang), math.sin(ang); N = pg.shape[0]; cx, cy = (j + .5) / 56 * N, (i + .5) / 56 * N; mx, my = P.mean(0) - (X0, Y0)
        A = np.array([[c / sc, n / sc, cx - (c * mx + n * my) / sc], [-n / sc, c / sc, cy - (-n * mx + c * my) / sc]], 'float32'); pr = cv2.warpAffine(pg, A, (w, h), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_WRAP) if text is None else text(w, h, c, n, mx, my)
        tk = s.o['tint'] if tint is None else tint; hot = float((s.f[Y0:Y1, X0:X1] * a).sum() / a.sum()); mean = max(14., float((pr * a).sum() / a.sum())); want = s.t[Y0:Y1, X0:X1]
        if tk and hot > .3: pr = mean + (pr - mean) * (1 - .5 * hot); tk = max(tk, .92)      # the print stays pale over eyes and mouth
        if tk: want = cv2.GaussianBlur(want, (0, 0), 1.2); f = np.clip(want / mean, .22, 2.6) ** tk; pr = np.clip(pr * f + (want - mean) * .1 * tk, 3, 250)
        pr = pr * s.R.uniform(.95, 1.04); v = pr / 255; w_ = s.o['warm']; rgb = np.dstack([v * (1 - .125 * w_ * v) + .022, v * (1 - .035 * w_ * v) + .012, v + .008]) * 255 if colour is None else colour(v)
        # the shadow falls to the lower right, the light catches the upper left edge
        sh = cv2.GaussianBlur(a if not torn else rim, (0, 0), 3.2 * lift); sh = np.roll(np.roll(sh, int(3 * lift), 0), int(2 * lift), 1); o = s.out[Y0:Y1, X0:X1]; o *= (1 - .5 * np.clip(sh, 0, 1))[..., None]
        if torn: o[:] = o * (1 - rim[..., None]) + np.array([222, 232, 238], 'float32') * rim[..., None] * s.R.uniform(.93, 1); a = a2 * (rim > .5)
        er = cv2.erode(a, np.ones((3, 3), 'uint8')); ed = np.clip(a - er, 0, 1)[..., None]; o[:] = o * (1 - a[..., None]) + rgb * a[..., None]; o[:] = o * (1 - .34 * ed) + np.array([228, 236, 240], 'float32') * .34 * ed; l = s.low[Y0:Y1, X0:X1]; l[:] = l * (1 - a) + rgb.mean(2) * a; s.n += 1; s.film and s.film(s); return True
    def strip(s, x, y, L, w, ang, j=.16):
        """A strip, cut by hand: never quite straight."""
        c, n = math.cos(ang), math.sin(ang); r = lambda k: s.R.uniform(-k, k); return [(x + (u * L / 2 + r(w * j * 1.6)) * c - (v * w / 2 + r(w * j)) * n, y + (u * L / 2 + r(w * j * 1.6)) * n + (v * w / 2 + r(w * j)) * c) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    def wall(s, n=150, calm=.3):
        """The background: big torn pieces of many pages, calmer than the person."""
        K = s.W / 1500; y = -60 * K
        while y < s.H + 90 * K:
            x, h = -90 * K, s.R.uniform(90, 170) * K
            while x < s.W + 90 * K: L = s.R.uniform(260, 620) * K; s.scrap(s.strip(x + L / 2, y + h / 2, L * 1.2, h * 1.5, 0, .05), s.R.uniform(170, 235), s.R.uniform(-.03, .03), kinds=('light', 'mid', 'pale'), scale=s.R.uniform(.9, 1.5), tint=0); x += L
            y += h
        for i in range(n):
            x, y = s.R.uniform(0, s.W), s.R.uniform(0, s.H); L, w = s.R.uniform(170, 560) * K, s.R.uniform(56, 170) * K; ang = s.R.choice([0, 0, 0, .03, -.04, .09, -.1, math.pi / 2]) + s.R.uniform(-.03, .03); dark = s.R.random() < .13
            s.scrap(s.strip(x, y, L, w, ang, .05), 45 if dark else s.R.uniform(150, 240), ang, kinds=('darkhead', 'dark') if dark else ('head', 'mid', 'light', 'head', 'raster', 'light', 'head'), scale=s.R.uniform(.9, 1.7), torn=3 if s.R.random() < .6 else 0, tint=0, lift=1.2)
        s.out[:] = s.out * (1 - calm) + np.array([196, 212, 220], 'float32') * calm; s.low[:] = s.low * (1 - calm) + 208 * calm
    def person(s, m):
        """First the big areas of light and dark, cut along their edges. Then smaller and smaller pieces, where it isn't right yet."""
        W, H, K = s.W, s.H, s.W / 1500; ang, coh = s.flow(); n = s.o['tones']; q = cv2.pyrMeanShiftFiltering(cv2.merge([np.clip(cv2.GaussianBlur(s.t, (0, 0), 2.2 * K), 0, 255).astype('uint8')] * 3), 11, 24)[..., 0]; lev = np.clip((q.astype(int) * n) // 256, 0, n - 1); lev[~m] = -1
        regs = []; mf = m.astype('float32')
        for v in range(n):
            c, L, st, ce = cv2.connectedComponentsWithStats((lev == v).astype('uint8'), connectivity=4)
            for i in range(1, c):
                if st[i, 4] > 260 * K * K: regs.append((st[i, 4], v, L == i, st[i]))
        regs.sort(key=lambda r: -r[0]); sh = cv2.GaussianBlur(mf, (0, 0), 16 * K); sh = np.roll(np.roll(sh, int(12 * K), 0), int(10 * K), 1); s.out *= (1 - .62 * sh)[..., None]; s.scrap([(0, 0), (W, 0), (W, H), (0, H)], 34, 0, clip=m.astype('float32'), kinds=('dark',), tint=.9, scale=1)
        for size, v, a, (bx, by, bw, bh, _) in regs:
            a = a.astype('uint8'); g = max(1, int(3 * K)); sub = cv2.dilate(a, np.ones((2 * g + 1,) * 2, 'uint8')); sub = cv2.GaussianBlur(sub.astype('float32'), (0, 0), 1.6) * m; sub = np.clip((sub - .4) * 5, 0, 1); ys, xs = np.nonzero(a[by:by + bh, bx:bx + bw]); sel = s.g.integers(0, len(xs), 400); AA = ang[ys[sel] + by, xs[sel] + bx]; main = .5 * math.atan2(np.sin(2 * AA).mean(), np.cos(2 * AA).mean())
            w = s.R.uniform(*s.o['strip']) * K * (1.35 if size > 60000 * K * K else .8 if size < 5000 * K * K else 1); c, d = math.cos(main), math.sin(main); cx, cy = xs.mean() + bx, ys.mean() + by; u = (xs + bx - cx) * c + (ys + by - cy) * d; vv = -(xs + bx - cx) * d + (ys + by - cy) * c; k = vv.min() - w * .3
            while k < vv.max() + w * .3:
                ww = w * s.R.uniform(.7, 1.35); near = np.abs(vv - k - ww / 2) < ww * .7
                if near.any():
                    p, e = u[near].min() - 12, u[near].max() + 12
                    while p < e:
                        L = s.R.uniform(*s.o['long']) * K; q_ = p + L / 2; x, y = cx + q_ * c - (k + ww / 2) * d, cy + q_ * d + (k + ww / 2) * c; xi, yi = int(np.clip(x, 0, W - 1)), int(np.clip(y, 0, H - 1)); la = main + (((ang[yi, xi] - main + math.pi / 2) % math.pi) - math.pi / 2) * .55 * float(coh[yi, xi]) + s.R.uniform(-.05, .05); s.scrap(s.strip(x, y, L * 1.12, ww * 1.22, la), (v + .5) / n * 235 + 8, la, clip=sub, lift=.8); p += L * .93
                k += ww
        for lw, ll, cnt, tk in ((44, 165, .16, .66), (30, 110, .24, .74), (20, 72, .3, .82), (12, 40, .34, .92)):
            for _ in range(3):
                err = np.abs(cv2.GaussianBlur(s.low, (0, 0), lw * K * .5) - cv2.GaussianBlur(s.t, (0, 0), lw * K * .3)) * m; fine = np.abs(cv2.Laplacian(cv2.GaussianBlur(s.t, (0, 0), 3 * K), 5)); err = err * (1 + np.clip(fine * 1.6, 0, 3)) * ((1 - s.f) if lw > 24 else (1 + 1.4 * s.f)); err[err < 16] = 0; pr = cv2.resize(err, (W // 4, H // 4), interpolation=cv2.INTER_AREA).ravel()
                if pr.sum() < 1: break
                for f in s.g.choice(len(pr), int(s.o['detail'] * cnt / 3), p=pr / pr.sum()):
                    x, y = (f % (W // 4)) * 4 + s.R.uniform(0, 4), (f // (W // 4)) * 4 + s.R.uniform(0, 4); xi, yi = int(min(W - 1, x)), int(min(H - 1, y)); an = float(ang[yi, xi]); P = s.strip(x, y, ll * K * s.R.uniform(.6, 1.4), lw * K * s.R.uniform(.7, 1.25), an, .12); tone = float(cv2.GaussianBlur(s.t[max(0, yi - 9):yi + 10, max(0, xi - 9):xi + 10], (0, 0), max(1, lw * K * .25))[min(9, yi), min(9, xi)]); s.scrap(P, tone, an, clip=mf, tint=tk, lift=.5, scale=s.R.uniform(.62, .95) if lw > 18 else s.R.uniform(.5, .7))
        s.ink(mf)
    def label(s, x, y, t, size, a=0, bg=(38, 34, 214), fg=(244, 248, 250), f='timesbd.ttf', pad=.28):
        """A strip with a headline. Colours are blue, green, red."""
        K = s.W / 1500; size = int(size * K); ft = font(f, size); b = ft.getbbox(t); w, h = b[2] - b[0] + int(size * pad * 2.4), b[3] - b[1] + int(size * pad * 1.7); im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).text((size * pad * 1.2 - b[0], size * pad * .85 - b[1]), t, 255, ft); T = np.asarray(im, 'float32') / 255; T = cv2.GaussianBlur(T, (0, 0), .7); an = math.radians(a)
        def text(W_, H_, c, n, mx, my): return cv2.warpAffine(T * 255, np.array([[c, n, w / 2 - (c * mx + n * my)], [-n, c, h / 2 - (-n * mx + c * my)]], 'float32'), (W_, H_), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=0)
        nz = s.g.normal(1, .02, (s.H, s.W)).astype('float32'); s.scrap(s.strip(x * s.W, y * s.H, w, h, an, .025), 200, an, text=text, tint=0, lift=1.5, colour=lambda v: (np.array(bg, 'float32') * (1 - v[..., None]) + np.array(fg, 'float32') * v[..., None]) * nz[:v.shape[0], :v.shape[1], None])
    def save(s, path): cv2.imencode('.' + path.rsplit('.', 1)[1], np.clip(s.out, 0, 255).astype('uint8'), [cv2.IMWRITE_JPEG_QUALITY, 92])[1].tofile(path)


    def daylight(s, day):
        """The light in a room gets warmer, chapter by chapter."""
        if day <= 0: return
        a = (cv2.GaussianBlur(s.t, (0, 0), 14 * s.W / 1200) / 240)[..., None] ** 1.3 * day; s.out = s.out * (1 - a) + s.out * np.array([.34, .8, 1.1], 'float32') * a
    def cutout(s, path, line, rim=7):
        """Only the person, cut out along the outline, with a white paper edge. Saved with see-through surroundings."""
        k = s.W / 1200; a = (s.mask(line) * 255).astype('uint8'); d = int(rim * k * 2) | 1; big = cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (d, d))); nz = cv2.GaussianBlur(s.g.normal(0, 1, a.shape).astype('float32'), (0, 0), 3); wob = np.clip((cv2.GaussianBlur(big.astype('float32'), (0, 0), 1.6) / 255 - .5 + nz * .5) * 5 + .5, 0, 1); m = (cv2.GaussianBlur(a.astype('float32'), (0, 0), .8) / 255)[..., None]
        rgb = s.out * m + np.array([214, 226, 232], 'float32') * (1 - m); Image.fromarray(np.dstack([np.clip(rgb[..., ::-1], 0, 255), wob * 255]).astype('uint8')).save(path, quality=80, method=6)


def room(src, path, seed, day=0, width=1080, quality=66, **o):
    """A room of the newspaper house, glued from its base picture."""
    g = Glue(src, {**dict(width=width, seed=seed, tones=8, gamma=.74, strip=(22, 50), long=(90, 330), detail=2600, wash=.78, tint=.74), **o}); g.features(o.get('face', [[.5, .55, .42, .4]])); g.person(np.ones((g.H, g.W), bool)); g.daylight(day); Image.fromarray(np.clip(g.out[..., ::-1], 0, 255).astype('uint8')).save(path, quality=quality, method=6); return g.n
def bust(who, path, width=760, more=0):
    P = json.load(open(os.path.join(HERE, 'tools/paper_people.json'), encoding='utf8'))[who]; g = Glue(os.path.join(HERE, 'films/assets/paper/base', P['base'] + '.jpg'), {**P.get('glue', {}), 'width': width, 'detail': 1500, 'seed': P.get('glue', {}).get('seed', 3) + more}); g.features(P['face'] if who != 'folio' else []); g.person(g.mask(P['line']))
    if 'red' in P: m = cv2.GaussianBlur(cv2.fillPoly(np.zeros((g.H, g.W), 'uint8'), [np.array([(x * g.W, y * g.H) for x, y in P['red']], 'int32')], 255).astype('float32') / 255, (0, 0), 1)[..., None]; v = np.clip(g.out.mean(2, keepdims=True) / 215, 0, 1) ** .7; g.out = g.out * (1 - m) + (np.array([42, 40, 222], 'float32') * v + 14 * v ** 3) * m
    g.cutout(path, P['line']); return g.n


if __name__ == '__main__':
    if sys.argv[1] == 'bust': print(sys.argv[2], bust(sys.argv[2], sys.argv[3], *map(int, sys.argv[4:5])))
    elif sys.argv[1] == 'stock': stock(sys.argv[2]); print('printed')
    else:
        P = json.load(open(os.path.join(HERE, 'tools/paper_people.json'), encoding='utf8')); who = sys.argv[2]; o = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}; p = P[who]; g = Glue(os.path.join(HERE, 'films/assets/paper/base', p['base'] + '.jpg'), {**p.get('glue', {}), **o}); g.features(p.get('face', []))
        if o.get('film'):      # numbered pictures into a folder: the face builds itself, twelve a second
            os.makedirs(sys.argv[3], exist_ok=True); g.wall(); N = [0]; start = g.n; mf = g.mask(p['line']).astype('float32'); marks = {start + int(o.get('pieces', 2400) * (i / 44) ** 1.7) for i in range(1, 60)}
            def snap(s, times=1, wet=None):
                keep = s.out.copy(); q = min(1, max(0, (s.n - start) / o.get('pieces', 2400) * 1.3 - .3)) if wet is None else wet; w = s.o['wash']; f = s.f
                if q > 0: s.o['wash'] = w * q; s.f = f * q; s.ink(mf)
                s.save(f'{sys.argv[3]}/{N[0]:03}.jpg'); [s.save(f'{sys.argv[3]}/{N[0] + i:03}.jpg') for i in range(1, times)]; N[0] += times; s.out = keep; s.o['wash'] = w; s.f = f
            snap(g, 3); g.film = lambda s: s.n in marks and snap(s); ink = g.ink; g.person(mf > .5); g.film = None; snap(g, 5, wet=0)
            for l in g.o['red']: g.label(*l); snap(g, 5, wet=0)
            snap(g, 22, wet=0); print(N[0], 'pictures')
        else: 'hole' in p or g.wall(); g.person(g.mask(p['line'])); 'hole' in p and g.sun(*p['hole']); [g.label(*r) for r in g.o['red']]; g.save(sys.argv[3]); print(who, g.n, 'pieces')
