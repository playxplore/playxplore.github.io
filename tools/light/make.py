"""Computes the pictures of "Python, part 2" (saved in art/python2/, those behind the films in films/python2/)
and of "How AWS, Azure and Google Cloud work" (names with cloud-: art/cloud/, with stage-: films/cloud/).

    .venv/bin/python tools/light/make.py            says what there is
    .venv/bin/python tools/light/make.py way-wide   computes everything whose name begins with way-wide
    .venv/bin/python tools/light/make.py new way    only what isn't there yet
    RAYS=4 .venv/bin/python tools/light/make.py ... only for a look: fewer rays, saved in /tmp

Needs node, a Chromium (CHROME) and Pillow. It's silent, and it keeps the graphics chip busy: about four seconds for a million points and one ray.
"""
import json, os, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHAPES = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{ WAY, places }} from '{ROOT}/js/python2/places.js'; console.log(JSON.stringify(Object.fromEntries(['wide', 'tall'].map((s) => [s, WAY[s].parts.map((_, i) => places(s, i))]))));"], capture_output=True, text=True, check=True).stdout)
JOBS = {      # name: scene, width, height, rays, query, quality
    'head-wide': ('well', 2400, 1300, 16, 'view=head', 80), 'head-tall': ('well', 780, 1600, 16, 'view=head&shape=tall', 80),
    'rim-wide': ('well', 2700, 1350, 16, 'view=rim', 80), 'rim-tall': ('well', 780, 1240, 16, 'view=rim&shape=tall', 80),
    'slate': ('plain', 1024, 1024, 8, 'kind=slate', 70), 'sand': ('plain', 1024, 1024, 8, 'kind=sand', 70),
}
# behind the films of the levels: these are saved in films/python2/
JOBS |= {'film-board': ('board', 2560, 1440, 20, '', 88), 'film-board-on': ('board', 2560, 1440, 20, 'on=1', 88), 'film-tiles': ('tiles', 2080, 600, 40, '', 92)}
for shape, width in (('wide', 1920), ('tall', 780)):
    for on in (0, 1):
        for i, p in enumerate(SHAPES[shape]):
            JOBS[f'way-{shape}-{i}{"-on" if on else ""}'] = ('way', width, round(width * p['h'] / p['w']), 16, f'shape={shape}&nr={i}&on={on}', 78)
# "How AWS, Azure and Google Cloud work": saved in art/cloud/, scenes in tools/light/cloud.js. ship: from the side, empty and full
SHIP = {'wide': (2400, 67.8, 10.2), 'tall': (1080, 38.5, 14.6)}
JOBS |= {f'cloud-{n}': (scene, w, h, rays, f'file=cloud&{query}', quality) for n, (scene, w, h, rays, query, quality) in {
    'head-wide': ('port', 2200, 1238, 20, 'view=wide', 82), 'head-tall': ('port', 860, 1500, 20, 'view=tall', 80), 'quay-wide': ('port', 2200, 960, 20, 'view=quay', 82), 'quay-tall': ('port', 800, 1160, 20, 'view=quay-tall', 80), 'sides': ('sides', 1200, 2618, 16, '', 80),
    **{f'ship-{s}{"-full" if full else ""}': ('side', w, round(w * b / a), 24, f'shape={s}&full={full}', 84) for s, (w, a, b) in SHIP.items() for full in (0, 1)}}.items()}
# the pieces for the films of that course: saved in films/cloud/. Sizes in js/cloud/stage.js
JOBS |= {f'stage-{n}': ('piece', w, h, 48, f'file=cloud&piece={n}', 90) for n, (w, h) in {'cabinet': (408, 696), 'center': (1000, 720), 'floor': (2784, 608), 'beam': (2784, 352), 'hook': (432, 240)}.items()}


def place(name):
    if name.startswith('stage-'):
        return os.path.join(ROOT, 'films', 'cloud', f'{name[6:]}.webp')
    if name.startswith('cloud-'):
        return os.path.join(ROOT, 'art', 'cloud', f'{name[6:]}.webp')
    return os.path.join(ROOT, *(['films', 'python2', f'{name[5:]}.webp'] if name.startswith('film-') else ['art', 'python2', f'{name}.webp']))


def make(name, again=True):
    scene, w, h, rays, query, quality = JOBS[name]
    quick = os.environ.get('RAYS')
    out = os.path.join(tempfile.gettempdir(), f'{name}.webp') if quick else place(name)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    png = os.path.join(tempfile.gettempdir(), f'light-{name}.png')
    r = subprocess.run(['node', os.path.join(ROOT, 'tools/light/shoot.mjs'), scene, png, str(w), str(h), f'{query}&spp={quick or rays}'], capture_output=True, text=True)
    if r.returncode and again and 'STUCK' in r.stdout:
        print(name, 'got stuck, once more', flush=True); return make(name, False)
    if r.returncode:
        print(name, 'BROKEN', r.stdout[-900:], r.stderr[-300:], flush=True); return False
    im = Image.open(png)
    im = im if im.mode == 'RGBA' and im.getextrema()[3][0] < 255 else im.convert('RGB')
    im.save(out, quality=quality, method=6); os.remove(png)
    print(f'{name}: {w} x {h}, {os.path.getsize(out) // 1024} KB, {r.stdout.split("ready")[-1].strip()}', flush=True); return True


if __name__ == '__main__':
    new, args = 'new' in sys.argv[1:], [a for a in sys.argv[1:] if a != 'new']
    want = list(dict.fromkeys(n for a in args for n in JOBS if n.startswith(a) and not (new and os.path.exists(place(n)))))
    if not want:
        print('\n'.join(f'{n}: {j[1]} x {j[2]}, {j[3]} rays' for n, j in JOBS.items())); sys.exit()
    sys.exit(0 if all([make(n) for n in want]) else 1)
