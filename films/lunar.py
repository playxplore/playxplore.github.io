"""Composes the music of the Transformer films: a warm pad, glass bells, a soft bass, and light drums when something happens.

    python films/lunar.py problem attention        (after films/lunar.mjs, which writes out/moon-<film>.times.json)

Each film says how lively each part is (0: almost silent … 3: full), its key and its tempo, in music() of films/scenes/moon-<film>.js."""
import json, sys, wave
from pathlib import Path
import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import fftconvolve, butter, sosfilt
HERE = Path(__file__).parent; R = 44100
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
CHORDS = [[(0, 4, 7, 11), (-3, 0, 4, 7), (-7, -3, 0, 4), (-5, -1, 2, 7)], [(0, 3, 7, 10), (-4, 0, 3, 7), (-9, -5, -2, 3), (-2, 2, 5, 10)]]      # major, minor
SCALE = [[0, 2, 4, 7, 9], [0, 3, 5, 7, 10]]

def compose(name):
    T = json.loads((HERE / 'out' / f'moon-{name}.times.json').read_text()); M = T['mood']; total = T['total']; N = int((total + 3) * R); rng = np.random.default_rng(len(name) * 7 + M['root']); dry, wet = np.zeros((N, 2)), np.zeros((N, 2)); beat = 60 / M['bpm']; minor = M.get('minor', 0); root = M['root']; parts = M['parts']
    level = lambda t: [v for s, v in parts if t >= s - 0.05][-1] if t >= parts[0][0] else parts[0][1]
    def put(x, t, v, pan=0.0, room=0.35):
        i = int(t * R)
        if i < 0 or i >= N: return
        x = x[:N - i] * v; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.41; dry[i:i + len(x)] += s * (1 - room); wet[i:i + len(x)] += s * room
    def tt(d): return np.arange(int(d * R)) / R
    def bell(n, d=1.8, hard=1.0): t = tt(d); f = hz(n); return np.sin(2 * np.pi * f * t + hard * 1.6 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 7)) * np.exp(-t * 2.8) * np.minimum(1, t * 300)
    def pad(ns, d): t = tt(d); return sum(np.sin(2 * np.pi * hz(n) * (1 + e) * t + p) * a for n in ns for e, p, a in ((-.0022, 0, 1), (.0022, 2, 1), (0, 1, .5))) / len(ns) / 2.5 * np.minimum(1, t / 0.9) * np.minimum(1, np.maximum(0, d - t) / 0.9)
    def bass(n, d): t = tt(d); f = hz(n); return (np.sin(2 * np.pi * f * t) + .22 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t * 50) * np.exp(-t * 1.5)
    def kick(): t = tt(.32); return np.sin(2 * np.pi * (46 * t + 20 * (1 - np.exp(-t * 30)) / 4)) * np.exp(-t * 12)
    def brush(): t = tt(.14); x = rng.normal(size=len(t)); return (x - np.convolve(x, np.ones(6) / 6, 'same')) * np.exp(-t * 38)
    def tick(): t = tt(.05); x = rng.normal(size=len(t)); return (x - np.convolve(x, np.ones(4) / 4, 'same')) * np.exp(-t * 95)
    i, t, tune = 0, 0.12, 0
    while t < total - 0.6:
        bar, q, L = i // 8 % 4, i % 8, level(t); ch = [root + c for c in CHORDS[minor][bar]]
        if q == 0: d = min(beat * 4 + 0.8, total - t); put(pad([c for c in ch], d), t, .10 + .03 * min(L, 2), 0, .5); put(pad([ch[0] + 12, ch[2] + 12], d), t, .035 * L, .2, .6)
        if L >= 1 and (q % 2 == 0 or L >= 2): put(bell(ch[[0, 2, 1, 3, 2, 3, 1, 2][q]] + 12 + (12 if (i // 8) % 2 and q == 5 else 0), hard=.6), t, (.05 if q % 2 else .075) * min(L, 2.4) / 2, .45 if q % 2 else -.45, .5)
        if L >= 1 and q in (0, 5): put(bass(ch[0] - 24 if ch[0] - 24 > 30 else ch[0] - 12, beat * (2.2 if q == 0 else 1.2)), t, .17 + .03 * L, 0, .1)
        if L >= 2:
            if q in (0, 3): put(kick(), t, .30 if q == 0 else .2, 0, .05)
            if q in (2, 6): put(brush(), t, .05, .1, .25)
            put(tick(), t, .035 if q % 2 else .05, -.3, .1)
        if L >= 2.5 and q in (0, 3, 6): tune = int(np.clip(tune + rng.choice([-1, 1, 2, -2, 1]), 0, 7)); put(bell(root + 24 + SCALE[minor][tune % 5] + 12 * (tune // 5), 2.2, 1.0), t, .085, .15, .55)
        i += 1; t += beat / 2
    for h in M.get('hits', []):
        put(kick(), h, .7, 0, .3); [put(bell(root + 12 + c, 3.2, 1.2), h + k * .035, .12, (-1) ** k * .5, .6) for k, c in enumerate((0, 7, 12, 16 - minor, 19, 24))]
    for k, c in enumerate(CHORDS[minor][0] + (12, 16 - minor)): put(bell(root + 12 + c, 2.6, .5), total - 1.5 + k * .1, .09, (-1) ** k * .4, .6)
    ir = rng.normal(size=(int(1.9 * R), 2)) * np.exp(-np.arange(int(1.9 * R)) / R * 3.4)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); hall = np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1); x = dry + hall * .9; x = sosfilt(butter(2, 9000, 'low', fs=R, output='sos'), x, axis=0)
    n = int(total * R); x = x[:n]; duck = np.ones(n)      # a little softer while Paradee speaks
    for a, b in T['lines']: duck[int(max(0, a - .1) * R):int((b + .1) * R)] = .62
    duck = uniform_filter1d(duck, int(.5 * R)); x *= duck[:, None]; x[-R:] *= np.linspace(1, 0, R)[:, None]; x[:R // 4] *= np.linspace(0, 1, R // 4)[:, None]; x = np.tanh(x * 1.3); x *= .72 / np.abs(x).max()
    out = HERE / 'assets/music' / f'moon-{name}.wav'; out.parent.mkdir(exist_ok=True)
    with wave.open(str(out), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype('<i2').tobytes())
    print(out.name, round(total, 1), 's  loudness', round(float(np.sqrt((x ** 2).mean())), 3))

for name in sys.argv[1:]: compose(name)
