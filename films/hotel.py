"""Composes the music of the hotel films: a small swing band of 1928, far away behind a door. Plucked bass, brushes, a vibraphone and a muted horn.

    python films/hotel.py keyrack only        (after films/hotel.mjs, which writes out/hotel-<film>.times.json)

Each film says how lively each part is (0: almost silent ... 3: the whole band), its key and its tempo, in music() of films/scenes/hotel-<film>.js."""
import json, sys, wave
from pathlib import Path
import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import fftconvolve, butter, sosfilt
HERE = Path(__file__).parent; R = 44100
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
# one bar each: the steps of the chord, and the note the bass starts on. Major: I VI II V, minor: a mysterious turn
MAJOR = [((4, 7, 11, 14), 0), ((4, 7, 10, 13), 9 - 12), ((5, 9, 12, 16), 2), ((5, 9, 11, 16), 7 - 12), ((4, 7, 9, 14), 0), ((5, 8, 11, 14), 5 - 12), ((4, 7, 11, 14), 7 - 12), ((5, 9, 11, 15), 7 - 12)]
MINOR = [((3, 7, 10, 14), 0), ((3, 7, 9, 14), 0), ((5, 8, 12, 15), 5 - 12), ((4, 8, 10, 13), 7 - 12), ((3, 7, 10, 14), 0), ((3, 6, 10, 13), 8 - 12), ((5, 8, 11, 14), 2), ((4, 8, 10, 13), 7 - 12)]
TUNES = [[(0, 7, 1), (1.67, 9, .6), (2, 11, 1), (3, 14, .8)], [(0.67, 12, .4), (1, 11, .6), (2, 9, 1.4)], [(0, 9, .6), (.67, 12, .4), (1, 14, 1), (2.67, 12, .4), (3, 9, .8)], [(0, 11, 1.4), (2, 7, .6), (2.67, 9, .4), (3, 11, .8)]]
MTUNES = [[(0, 7, 1.2), (1.67, 8, .4), (2, 7, .8), (3, 3, .8)], [(0, 2, 1.4), (2.67, 3, .4), (3, 5, .8)], [(0, 8, 1), (1, 7, .6), (1.67, 5, .4), (2, 3, 1.4)], [(0, 4, 1.4), (2, 7, .6), (2.67, 10, .4), (3, 8, .8)]]

def compose(name):
    T = json.loads((HERE / 'out' / f'hotel-{name}.times.json').read_text()); M = T['mood']; total = T['total']; N = int((total + 3) * R); rng = np.random.default_rng(sum(map(ord, name))); dry, wet = np.zeros((N, 2)), np.zeros((N, 2)); beat = 60 / M['bpm']; minor = M.get('minor', 0); root = M['root']; parts = M['parts']; song = MINOR if minor else MAJOR; tunes = MTUNES if minor else TUNES
    level = lambda t: [v for s, v in parts if t >= s - 0.05][-1] if t >= parts[0][0] else parts[0][1]
    def put(x, t, v, pan=0.0, room=0.35):
        i = int(t * R)
        if i < 0 or i >= N: return
        x = x[:N - i] * v; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.41; dry[i:i + len(x)] += s * (1 - room); wet[i:i + len(x)] += s * room
    tt = lambda d: np.arange(int(d * R)) / R
    def bass(n, d): t = tt(d); f = hz(n); return sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t * (2.2 + k * 1.6)) for k, a in ((1, 1), (2, .5), (3, .22), (4, .1))) * np.minimum(1, t * 220) * np.minimum(1, np.maximum(0, d - t) * 40)
    def vibes(n, d=1.6, soft=1.0): t = tt(d); f = hz(n); return (np.sin(2 * np.pi * f * t) + .28 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 9) + .06 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 26)) * np.exp(-t * 2.4) * (1 + .18 * np.sin(2 * np.pi * 5.2 * t)) * np.minimum(1, t * 400) * soft
    def horn(n, d): t = tt(d); f = hz(n); v = 2 * np.pi * f * t + .045 * f / 60 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 3); x = sum(np.sin(v * k) * a for k, a in ((1, .8), (2, .62), (3, .5), (4, .3), (5, .16), (6, .08))); return x * np.minimum(1, t / .035) * np.minimum(1, np.maximum(0, d - t) / .07) * (.75 + .25 * np.exp(-t * 3)) / 2.2
    def brush(d, sweep=False): t = tt(d); x = rng.normal(size=len(t)); x = x - np.convolve(x, np.ones(9) / 9, 'same'); return x * (np.sin(np.pi * np.minimum(1, t / d)) ** 1.5 * .4 if sweep else np.exp(-t * 26))
    def ride(): t = tt(.35); return sum(np.sin(2 * np.pi * f * t + p) for f, p in ((3170, 0), (4130, 1), (5290, 2), (6710, 3))) * np.exp(-t * 15) / 4
    bar, t0 = 0, 0.1
    while t0 < total - 0.7:
        L = level(t0); ch, low = song[bar % 8]; nxt = song[(bar + 1) % 8][1]; walk = [low, low + ch[0] - (12 if low + ch[0] > 7 else 0), low + 7 if low < 0 else low + ch[1] - 12, nxt + (1 if bar % 2 else -1)]
        for q in range(4):
            t = t0 + q * beat
            if t > total - 0.7: break
            L = level(t)
            if L >= 1.2 or q == 0: put(bass(root - 24 + walk[q] if root - 24 + walk[q] > 27 else root - 12 + walk[q], beat * (1.05 if L >= 1.2 else 2.6)), t, .27 if q % 2 == 0 else .23, -.08, .12)
            if L >= 1.6: put(brush(beat * .95, True), t, .055, .25, .2); (q in (1, 3)) and put(brush(.16), t, .075, .15, .25)
            if L >= 2: put(ride(), t, .045, .4, .3); (q in (1, 3)) and put(ride(), t + beat * .667, .03, .4, .3)
            comp = [(0, 1.1)] if L < 1.2 else [(0.0, .9), (2.667, .6)] if bar % 2 else [(1.667, .7), (3, .6)]
            for at, d in comp:
                if q == 0 and t0 + at * beat < total - 0.7: [put(vibes(root + c, beat * d * 3, .9), t0 + at * beat + j * .012, .036 + .008 * min(L, 2), -.35 + .2 * j, .5) for j, c in enumerate(ch)]
        if L >= 2.4 or (L >= 1.8 and bar % 4 == 3):
            for at, n, d in tunes[bar % 4]:
                t = t0 + at * beat + rng.uniform(0, .012)
                if t + d * beat < total - 0.7: (put(horn(root + n, d * beat), t, .055 if L >= 2.4 else .035, .3, .5))
        bar += 1; t0 += 4 * beat
    for h in M.get('hits', []):
        x = tt(.5); put(np.sin(2 * np.pi * (52 * x + 22 * (1 - np.exp(-x * 26)) / 4)) * np.exp(-x * 8), h, .62, 0, .3); put(brush(.4), h, .12, 0, .5); [put(vibes(root + 12 + c, 3.2), h + k * .028, .085, (-1) ** k * .4, .6) for k, c in enumerate((0, 7, 12, 16 - minor, 19, 23 - minor, 26))]
    for k, c in enumerate((0, 7, 11 - minor, 16 - minor, 14, 19)): put(vibes(root + c, 2.8), total - 1.55 + k * .06, .075, (-1) ** k * .4, .6)
    put(bass(root - 12, 1.6), total - 1.55, .3, 0, .2)
    ir = rng.normal(size=(int(1.6 * R), 2)) * np.exp(-np.arange(int(1.6 * R)) / R * 4.2)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); hall = np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1); x = dry + hall * .9; x = sosfilt(butter(2, [55, 6800], 'band', fs=R, output='sos'), x, axis=0)      # a little like an old record
    n = int(total * R); x = x[:n]; duck = np.ones(n)
    for a, b in T['lines']: duck[int(max(0, a - .1) * R):int((b + .1) * R)] = .6
    x *= uniform_filter1d(duck, int(.5 * R))[:, None]; x[-R // 2:] *= np.linspace(1, 0, R - R // 2)[:, None]; x[:R // 5] *= np.linspace(0, 1, R // 5)[:, None]; x = np.tanh(x * 1.35); x *= .72 / np.abs(x).max()
    out = HERE / 'assets/music' / f'hotel-{name}.wav'; out.parent.mkdir(exist_ok=True)
    with wave.open(str(out), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype('<i2').tobytes())
    print(out.name, round(total, 1), 's  loudness', round(float(np.sqrt((x ** 2).mean())), 3))

for name in sys.argv[1:]: compose(name)
