"""Glues all rooms of the newspaper house for the course "LangChain & LangGraph" (tools/collage.py). The base pictures are only on Raunak's PC.
python tools/make_news.py take folder      sorts new base pictures from a folder into films/assets/paper/base/
python tools/make_news.py [name ...]       glues the rooms into art/news/
python tools/make_news.py more             the town, the wall of the page, and loose scraps
python tools/make_news.py film             all rooms in full HD, for the films
python tools/make_news.py morning          the sun, and the town at five in the morning"""
import sys, os, glob, shutil
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import collage as C
BASE = os.path.join(C.HERE, 'films/assets/paper/base'); OUT = os.path.join(C.HERE, 'art/news')
# level, or place in the game: (how the base picture's file name begins, how much of the sun is back)
ROOMS = dict(needit=('Workbench_in', 0), writers=('Typewriters_in', 0), labels=('Illuminated_drawer', 0), puppet=('Workshop_with_puppet', 0), frame=('Typesetting_room', 0), proofers=('Corridor_with', 0), folder=('Folder_on', .12), tubes=('Pneumatic_tubes', .12), column=('Drawing_table', .14), bell=('Empty_newsroom', .16), runners=('Newspaper_building_entrance', .18), redraft=('Spiral_staircase', .2),
             carbon=('Copying_press', .26), signature=('Editor-in-chief', .28), backcopy=('Pages_hanging', .32), badline=('Telephone_exchange', .3), archive=('Newspaper_archive', .36), ticker=('Ticker_machine', .42), sportsdesk=('Illuminated_office', .46), leader=('Empty_chairs_around', .5), backlight=('Light_table', .58), presscard=('Empty_chair_and', .62), boss=('Rotary_printing', .95), desk=('Newspaper_room', .12), check=('Desk_lamp', .12), basket=('Crumpled_paper', .1))
def one(name, turn=0):
    i = list(ROOMS).index(name) + turn * 400; to = name + ('', '-b', '-c')[turn]; src = f'{BASE}/room-{name}.jpg'
    if name == 'badline': import cv2, numpy as np; q = cv2.imdecode(np.fromfile(src, 'uint8'), 1); h, w = q.shape[:2]; src = q[int(h * .066):int(h * .934), int(w * .05):int(w * .95)]      # this one came with a white frame
    n = C.room(src, f'{OUT}/{to}.webp', 50 + i, ROOMS[name][1], width=1000 if name != 'boss' else 1500); return f"{to} {n} pieces, {os.path.getsize(f'{OUT}/{to}.webp') // 1024} KB"


def film(name):
    """The same room in full HD, for the films (films/assets/news/, not in the repository)."""
    to = os.path.join(C.HERE, 'films/assets/news'); os.makedirs(to, exist_ok=True); i = list(ROOMS).index(name); src = f'{BASE}/room-{name}.jpg'
    if name == 'badline': shutil.copy(f'{OUT}/{name}.webp', f'{to}/{name}.webp'); return name + ' copied'
    C.room(src, f'{to}/{name}.webp', 50 + i, ROOMS[name][1], width=1920, quality=88); return f"{name} {os.path.getsize(f'{to}/{name}.webp') // 1024} KB"


PEOPLE = ('bold', 'ida', 'otto', 'fine', 'folio')
def town(turn=0):
    import json, numpy as np
    from PIL import Image
    P = json.load(open(os.path.join(C.HERE, 'tools/paper_people.json'), encoding='utf8'))['town']; g = C.Glue(f"{BASE}/{P['base']}.jpg", {**P['glue'], 'width': 1920, 'seed': P['glue']['seed'] + turn * 400}); g.features(P['face']); g.person(g.mask(P['line'])); g.sun(*P['hole']); Image.fromarray(np.clip(g.out[..., ::-1], 0, 255).astype('uint8')).save(f'{OUT}/town{("", "-b", "-c")[turn]}.webp', quality=64, method=6)
def morning():
    """The end of the story: the sun, glued from yellow print, and the town at five in the morning."""
    import random, math, numpy as np, cv2
    from PIL import Image
    S = 900; g = C.Glue(np.full((S, S, 3), 225, 'uint8'), dict(width=S, seed=5)); g.t[:] = 205; R = random.Random(3); M = S / 2; al = np.zeros((S, S), 'uint8')
    gold = lambda k: (lambda v: np.dstack([v * (.16 + .2 * k), v * (.66 + .2 * k), v * 1.04 + .02]) * 255)
    for i in range(34):      # the rays, long and short
        a = i / 34 * 2 * math.pi + R.uniform(-.04, .04); r0, r1, w = S * .27, S * (.485 if i % 2 else R.uniform(.4, .45)), S * R.uniform(.026, .036); c, n = math.cos(a), math.sin(a)
        P = [(M + r0 * c - w * n, M + r0 * n + w * c), (M + r1 * c - w * .22 * n, M + r1 * n + w * .22 * c), (M + r1 * c + w * .3 * n, M + r1 * n - w * .3 * c), (M + r0 * c + w * n, M + r0 * n - w * c)]; g.scrap(P, 200, a, kinds=('mid', 'head', 'light'), colour=gold(R.random()), torn=2 if i % 3 == 0 else 0, tint=0); cv2.fillPoly(al, [np.array([((x - M) * 1.012 + M, (y - M) * 1.012 + M) for x, y in P], 'int32')], 255, cv2.LINE_AA)
    disc = np.zeros((S, S), 'float32'); cv2.circle(disc, (int(M), int(M)), int(S * .315), 1, -1, cv2.LINE_AA)
    for i in range(330):     # the disc, strip by strip around the middle
        d, a = S * .33 * math.sqrt(R.random()), R.uniform(0, 2 * math.pi); x, y, t = M + d * math.cos(a), M + d * math.sin(a), a + math.pi / 2 + R.uniform(-.2, .2); g.scrap(g.strip(x, y, R.uniform(70, 190), R.uniform(24, 52), t), R.uniform(190, 235), t, clip=disc, kinds=('mid', 'light', 'head', 'light', 'mid'), colour=gold(.2 + .8 * (1 - d / (S * .33)) * R.uniform(.6, 1)), torn=2 if R.random() < .3 else 0, tint=0)
    cv2.circle(al, (int(M), int(M)), int(S * .318), 255, -1, cv2.LINE_AA); nz = cv2.GaussianBlur(np.random.default_rng(1).normal(0, 1, (S, S)).astype('float32'), (0, 0), 2.4) * 2.4; al = np.clip((cv2.GaussianBlur(al.astype('float32'), (0, 0), 1.5) / 255 - .5 + nz * .28) * 5 + .5, 0, 1); Image.fromarray(np.dstack([np.clip(g.out[..., ::-1], 0, 255), al * 255]).astype('uint8')).resize((760, 760), Image.LANCZOS).save(f'{OUT}/sun.webp', quality=74, method=6)
    im = np.asarray(Image.open(f'{OUT}/town.webp').convert('RGB')).astype('float32'); H, W = im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype('float32'); d = np.sqrt((x - .605 * W) ** 2 + (y - .257 * H) ** 2) / W; v = (im.mean(2) / 255)[..., None]
    day = np.array([255, 214, 128], 'float32') * (.2 + .9 * v ** .8); near = np.exp(-d / .5)[..., None]; out = im * .3 + day * (.66 + .5 * near); Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(f'{OUT}/town-day.webp', quality=62, method=6); [print(n, os.path.getsize(f'{OUT}/{n}.webp') // 1024, 'KB') for n in ('sun', 'town-day')]
def more():
    import json, random, math, numpy as np, cv2
    from PIL import Image
    town()
    # a dark wall of black pages, behind everything
    g = C.Glue(np.full((1500, 1500, 3), 30, 'uint8'), dict(width=1500, seed=77)); g.t[:] = 26; R = random.Random(4)
    for i in range(420): L, w, a = R.uniform(180, 620), R.uniform(50, 150), R.choice([0, 0, .04, -.05, math.pi / 2]) + R.uniform(-.04, .04); g.scrap(g.strip(R.uniform(0, 1500), R.uniform(0, 1500), L, w, a, .05), 24, a, kinds=('night', 'dark', 'darkhead', 'night'), scale=R.uniform(.9, 1.6), tint=.35, lift=1, torn=2 if R.random() < .4 else 0)
    o = g.out; o = o * .62 + np.array([22, 14, 10]) * .38; k = 60; m = np.linspace(0, 1, k)[:, None, None]; o[:k] = o[:k] * m + o[-k:] * (1 - m); o = o[:-k]; m = m.reshape(1, k, 1); o[:, :k] = o[:, :k] * m + o[:, -k:] * (1 - m); o = o[:, :-k]; Image.fromarray(np.clip(o[..., ::-1], 0, 255).astype('uint8')).save(f'{OUT}/wall.webp', quality=42, method=6)
    # 32 loose scraps, for the wind
    sheet = np.zeros((512, 1024, 4), 'uint8'); g = C.Glue(np.full((128, 128, 3), 200, 'uint8'), dict(width=128, seed=9)); R = random.Random(8)
    for i in range(32):
        a = R.uniform(0, 6.28); L, w = R.uniform(74, 112), R.uniform(24, 54); poly = g.strip(64, 64, L, w, a, .22); g.out[:] = 214; red = i % 8 == 5; g.scrap(poly, R.choice([30, 90, 170, 215, 235]), a, scale=R.uniform(9, 13), tint=0, lift=.01, kinds=('head', 'darkhead', 'mid', 'light', 'raster'), colour=(lambda v: np.dstack([v * 0 + 42, v * 0 + 38, 214 + v * 20])) if red else None)
        m = np.zeros((256, 256), 'uint8'); cv2.fillPoly(m, [(np.array(poly) * 2 * 8).astype('int32')], 255, cv2.LINE_AA, 3); m = cv2.resize(m, (128, 128), interpolation=cv2.INTER_AREA); y, x = divmod(i, 8); sheet[y * 128:y * 128 + 128, x * 128:x * 128 + 128] = np.dstack([np.clip(g.out[..., ::-1], 0, 255).astype('uint8'), m])
    Image.fromarray(sheet).save(f'{OUT}/scraps.webp', quality=78, method=6); [print(n, os.path.getsize(f'{OUT}/{n}.webp') // 1024, 'KB') for n in ('town', 'wall', 'scraps')]


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if sys.argv[1:2] == ['more']: more()
    elif sys.argv[1:2] == ['morning']: morning()
    elif sys.argv[1:2] == ['film']:
        for n in ('town', 'town-day', 'sun', 'wall', 'scraps', *PEOPLE): os.makedirs(os.path.join(C.HERE, 'films/assets/news'), exist_ok=True); shutil.copy(f'{OUT}/{n}.webp', os.path.join(C.HERE, f'films/assets/news/{n}.webp'))
        with ProcessPoolExecutor(3) as p: [print(x, flush=True) for x in p.map(film, sys.argv[2:] or ROOMS)]
    elif sys.argv[1:2] == ['take']:
        for name, (start, _) in ROOMS.items():
            f = [x for x in glob.glob(glob.escape(sys.argv[2]) + '/*.jpg') if os.path.basename(x).startswith(start)]; print(name, 'found' if f else 'MISSING'); f and shutil.move(f[0], f'{BASE}/room-{name}.jpg')
    else:
        with ProcessPoolExecutor(3) as p: [print(x, flush=True) for x in p.map(one, sys.argv[1:] or ROOMS)]
