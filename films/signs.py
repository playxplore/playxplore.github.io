"""The signs with the real terms: while a term is spoken, it stands in a corner of the picture ("Regression", "CTE", "Semaphore").

"terms" in films/evals.json, films/hotel.json and films/kitchen.json: [text, line, second of the line, corner]. Corners: tl tr bl br (top or bottom, left or right).
films/evals.py uses signs() directly. films/hotel-web.mjs and films/web.mjs ask on the command line and get JSON:   python films/signs.py hotel double"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).parent; OUT = HERE / 'out'
# font, its size, colour of the sign, of its edge and of the words, how round, an edge all around or only at the left, how much higher than wide the words sit
LOOK = dict(evals=('evals/barlow-800.ttf', 46, (21, 24, 31, 246), (226, 56, 44, 255), (255, 250, 238, 255), 14, False, 0), hotel=('hotel/josefin-700.ttf', 45, (11, 40, 32, 248), (224, 184, 104, 255), (252, 240, 210, 255), 5, True, 3), kitchen=('evals/barlow-800.ttf', 46, (36, 18, 26, 246), (255, 176, 46, 255), (255, 244, 220, 255), 9, True, 0))


def draw(text, look, f):
    """A sign, first three times as big as needed and then made smaller, so that its edges are smooth."""
    face, size, paper, edge, ink, r, around, up = LOOK[look]; k = 3; font = ImageFont.truetype(str(HERE / 'assets' / face), size * k); w = int(font.getlength(text)) + 66 * k; h = 76 * k; m = 10 * k; im = Image.new('RGBA', (w + 2 * m, h + 2 * m)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((m, m + 5 * k, m + w, m + h + 5 * k), r * k, (0, 0, 0, 110)); d.rounded_rectangle((m, m, m + w, m + h), r * k, edge if around else paper)
    if around: d.rounded_rectangle((m + 4 * k, m + 4 * k, m + w - 4 * k, m + h - 4 * k), max(1, r - 3) * k, paper)
    else: d.rounded_rectangle((m, m, m + 15 * k, m + h), r * k, edge); d.rectangle((m + 9 * k, m, m + 15 * k, m + h), edge)
    d.text((m + (33 if around else 38) * k, m + h / 2 + up * k), text, ink, font, anchor='lm'); im.resize((im.width // k, im.height // k), Image.LANCZOS).save(f); return im.width // k, im.height // k


def signs(id, look, terms, lines, total, first=2):
    """Draws the signs of a film. Returns what ffmpeg needs: the pictures as inputs, the filters that lay them over [v0], and the name of the last picture. lines: [(begin, end)]"""
    ins, chain = [], ''
    for i, (text, line, sec, where) in enumerate(terms):
        a = lines[line][0] + sec; b = min(total - .3, max(a + 3.2, lines[line][1] + .6)); f = OUT / f'{id}-sign{i}.png'; w, h = draw(text, look, f); x = 44 if where[1] == 'l' else 1280 - 44 - w; y = 34 if where[0] == 't' else 720 - 86 - h
        ins += ['-loop', '1', '-framerate', '24', '-t', f'{total:.2f}', '-i', str(f)]; go = f"{'-' if where[1] == 'l' else '+'}34*pow(1-min(1,(t-{a:.2f})/.35),3)"
        chain += f";[{i + first}:v]format=rgba,fade=t=in:st={a:.2f}:d=0.22:alpha=1,fade=t=out:st={b:.2f}:d=0.25:alpha=1[s{i}];[v{i}][s{i}]overlay=x='{x}{go}':y={y}:enable='between(t,{a:.2f},{b + .3:.2f})':eval=frame[v{i + 1}]"
    return ins, chain, f'v{len(terms)}'


if __name__ == '__main__':
    kind, key = sys.argv[1:3]; film = json.loads((HERE / f'{kind}.json').read_text('utf8'))[key]; T = json.loads((OUT / f'{kind}-{key}.times.json').read_text('utf8')); ins, chain, last = signs(f'{kind}-{key}', kind, film.get('terms', []), T['lines'], T['total'], 1); print(json.dumps(dict(ins=ins, chain=chain, last=last)))
