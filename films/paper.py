"""Composes the music of the paper films: a detective story at night. Plucked bass, a celesta, a clarinet far away, and scissors, paper and a typewriter as the drums.

    python films/paper.py tubes        (after films/paper.mjs, which writes out/paper-<film>.times.json)

Each film says how lively each part is (0: almost silent ... 3: everybody plays), its key and its tempo, in music() of films/scenes/paper.js."""
import json, sys, wave
from pathlib import Path
import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import fftconvolve, butter, sosfilt
HERE = Path(__file__).parent; R = 44100
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
# one bar each: the notes of the chord above the root, and the step of the bass
MINOR = [((0, 3, 7, 14), 0), ((0, 3, 7, 11), -1), ((0, 3, 7, 10), -2), ((0, 4, 9, 12), -3), ((0, 5, 8, 12), 5 - 12), ((2, 5, 8, 11), 2), ((2, 5, 7, 11), 7 - 12), ((-1, 2, 5, 8), 7 - 12)]
MAJOR = [((0, 4, 7, 14), 0), ((0, 4, 9, 12), 9 - 12), ((0, 5, 9, 14), 5 - 12), ((2, 5, 7, 11), 7 - 12), ((0, 4, 7, 11), 0), ((-1, 2, 7, 11), 4 - 12), ((0, 5, 9, 12), 5 - 12), ((2, 5, 7, 11), 7 - 12)]
# the celesta tiptoes: (beat, step above the root, how loud)
TUNE = {1: [[(0, 12, 1), (.75, 15, .7), (1.5, 19, .9), (2.5, 18, .6), (3, 19, .8)], [(0, 17, .9), (1, 15, .7), (1.75, 14, .6), (2.5, 11, 1)], [(0, 12, .9), (.5, 14, .6), (1, 15, .8), (2, 22, 1), (3.25, 19, .6)], [(0, 21, .9), (1, 17, .7), (2, 14, .8), (2.75, 11, .7), (3.5, 14, .5)]],
        0: [[(0, 12, 1), (.75, 16, .7), (1.5, 19, .9), (2.5, 21, .6), (3, 19, .8)], [(0, 24, .9), (1, 21, .7), (1.75, 19, .6), (2.5, 16, 1)], [(0, 17, .9), (.5, 19, .6), (1, 21, .8), (2, 24, 1), (3.25, 21, .6)], [(0, 23, .9), (1, 19, .7), (2, 17, .8), (2.75, 14, .7), (3.5, 19, .5)]]}
REED = {1: [(0, 19, 1.8), (2, 18, .9), (3, 15, .9)], 0: [(0, 19, 1.8), (2, 21, .9), (3, 23, .9)]}


def compose(name):
    T = json.loads((HERE / 'out' / f'paper-{name}.times.json').read_text()); M = T['mood']; total = T['total']; N = int((total + 3) * R); rng = np.random.default_rng(sum(map(ord, name))); dry, wet = np.zeros((N, 2)), np.zeros((N, 2)); beat = 60 / M['bpm']; minor = 1 if M.get('minor', 1) else 0; root = M['root']; parts = M['parts']; song = MINOR if minor else MAJOR
    level = lambda t: [v for s, v in parts if t >= s - .05][-1] if t >= parts[0][0] else parts[0][1]
    def put(x, t, v, pan=0., room=.35):
        i = int(t * R)
        if i < 0 or i >= N: return
        x = x[:N - i] * v; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.41; dry[i:i + len(x)] += s * (1 - room); wet[i:i + len(x)] += s * room
    tt = lambda d: np.arange(int(d * R)) / R
    def pluck(n, d=.9):      # a string that's plucked, worked out like a real one: noise that runs in a circle and gets softer
        f = hz(n); p = max(2, int(R / f)); buf = rng.uniform(-1, 1, p); buf = np.convolve(np.concatenate([buf, buf[:8]]), np.ones(9) / 9, 'same')[:p]; L = int(d * R); out = np.zeros(L); k = 0; cur = buf.copy()
        while k < L: m = min(p, L - k); out[k:k + m] = cur[:m]; cur = .4975 * (cur + np.roll(cur, -1)) * (.996 if n < 50 else .99); k += p
        t = tt(d)[:L]; return (out + .5 * np.sin(2 * np.pi * f * t) * np.exp(-t * 5)) * np.minimum(1, (d - t) * 30)
    def celesta(n, d=1.4): t = tt(d); f = hz(n); return (np.sin(2 * np.pi * f * t) + .38 * np.sin(2 * np.pi * f * 4.01 * t) * np.exp(-t * 11) + .12 * np.sin(2 * np.pi * f * 10.1 * t) * np.exp(-t * 34)) * np.exp(-t * 3.6) * np.minimum(1, t * 700)
    def reed(n, d): t = tt(d); f = hz(n); v = 2 * np.pi * f * t + .02 * f / 60 * np.sin(2 * np.pi * 4.6 * t) * np.minimum(1, t * 2); return sum(np.sin(v * k) * a for k, a in ((1, 1), (3, .42), (5, .2), (7, .1), (2, .06))) * np.minimum(1, t / .09) * np.minimum(1, np.maximum(0, d - t) / .16) / 1.7
    band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=R, output='sos'), x)
    def snip(): t = tt(.11); x = rng.normal(size=len(t)); a = np.exp(-t * 90) + .8 * np.exp(-np.maximum(0, t - .045) * 120) * (t > .045); return band(x * a, 3200, 11000)
    def key(): t = tt(.07); return band(rng.normal(size=len(t)) * np.exp(-t * 130), 900, 5200) + .5 * np.sin(2 * np.pi * 210 * t) * np.exp(-t * 70)
    def paper(d=.24): t = tt(d); return band(rng.normal(size=len(t)) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.4 * (.6 + .4 * np.sin(2 * np.pi * 31 * t)), 1500, 8000)
    def thud(): t = tt(.4); return np.sin(2 * np.pi * (58 * t + 20 * (1 - np.exp(-t * 28)) / 4)) * np.exp(-t * 11)
    bar, t0 = 0, .1
    while t0 < total - .8:
        ch, low = song[bar % 8]; L = level(t0)
        for q in range(4):
            t = t0 + q * beat
            if t > total - .8: break
            L = level(t); n = root - 24 + low + (0, 7 if L >= 1.6 else 0, 0, 12 if bar % 2 else 7)[q]
            while n < 30: n += 12
            if q % 2 == 0 or L >= 1.6: put(pluck(n, beat * (1.7 if L < 1.6 else 1.1)), t, .5 if q % 2 == 0 else .36, -.08, .15)
            if L >= 1.5 and q in (1, 3): put(snip(), t, .3, .35, .25)
            if L >= 2: put(paper(), t + beat * .5, .2, -.4, .2); put(key(), t, .2, .1, .15)
            if L >= 2.4: [put(key(), t + beat * o, v, .25, .15) for o, v in ((.25, .1), (.75, .14))]
            if L >= 1 and q in (1, 3): [put(pluck(root + c + 12, .3), t + j * .008, .085, .3 - .2 * j, .4) for j, c in enumerate(ch[1:])]
            if L >= 2.2 and q in (0, 2): put(thud(), t, .3, 0, .1)
        if L >= 1.7 or bar % 2 == 0:
            for at, n, v in TUNE[minor][bar % 4]:
                t = t0 + at * beat + rng.uniform(0, .01)
                if t < total - 1 and (L >= 1.7 or v > .75): put(celesta(root + n + 12), t, .062 * v * (.8 + .15 * min(L, 2.5)), -.3 + .5 * (at / 4), .55)
        if L >= 2.4 or (L >= 1.6 and bar % 4 == 2):
            for at, n, d in REED[minor]:
                if t0 + (at + d) * beat < total - .8: put(reed(root + n, d * beat), t0 + at * beat, .05 if L >= 2.4 else .036, .4, .6)
        bar += 1; t0 += 4 * beat
    for h in M.get('hits', []): put(thud(), h, .8, 0, .3); put(paper(.5), h, .35, 0, .5); [put(pluck(root - 12 + c, 1.6), h + k * .012, .26, (-1) ** k * .3, .5) for k, c in enumerate((0, 7, 12, 16 - minor))]
    for k, c in enumerate((0, 7, 12, 16 - minor, 19, 24)): put(celesta(root + 12 + c, 2.4), total - 1.65 + k * .07, .085, (-1) ** k * .4, .6)
    put(pluck(root - 24 if root - 24 > 30 else root - 12, 1.7), total - 1.65, .55, 0, .2); put(snip(), total - .75, .5, .1, .3)
    ir = rng.normal(size=(int(1.4 * R), 2)) * np.exp(-np.arange(int(1.4 * R)) / R * 4.8)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); hall = np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1); x = dry + hall * .85; x = sosfilt(butter(2, [42, 11000], 'band', fs=R, output='sos'), x, axis=0)
    n = int(total * R); x = x[:n]; duck = np.ones(n)
    for a, b in T['lines']: duck[int(max(0, a - .1) * R):int((b + .1) * R)] = .42
    x *= uniform_filter1d(duck, int(.5 * R))[:, None]; x[-R // 2:] *= np.linspace(1, 0, R - R // 2)[:, None]; x[:R // 5] *= np.linspace(0, 1, R // 5)[:, None]; x = np.tanh(x * 1.3); x *= .72 / np.abs(x).max()
    out = HERE / 'assets/music' / f'paper-{name}.wav'; out.parent.mkdir(exist_ok=True)
    with wave.open(str(out), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype('<i2').tobytes())
    print(out.name, round(total, 1), 's  loudness', round(float(np.sqrt((x ** 2).mean())), 3), flush=True)


for f in sys.argv[1:] or json.loads((HERE / 'paper.json').read_text(encoding='utf8')): compose(f)
