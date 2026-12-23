"""Composes the music of a kitchen film, note by note: plucked strings, bass, soft drums. python films/music.py kitchen-door
It follows films/out/<film>.times.json: calm street, a little curious, tension until the bang, silence, STOP, then a cheerful end."""
import json, sys, wave
from pathlib import Path
import numpy as np
HERE = Path(__file__).parent; R = 44100; name = sys.argv[1]; T = json.loads((HERE / 'out' / f'{name}.times.json').read_text()); N = int(T['total'] * R) + R; cue = T['cues']; rng = np.random.default_rng(3)
left, right = np.zeros(N), np.zeros(N); BEAT = 60 / 92
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def put(x, t, v=1.0, pan=0.0):
    i = int(t * R)
    if i < 0 or i >= N: return
    x = x[:N - i] * v; left[i:i + len(x)] += x * (1 - max(0, pan)); right[i:i + len(x)] += x * (1 + min(0, pan))
def pluck(n, d=1.6, soft=0.5):                         # a string: noise that runs round and round and gets softer
    p = int(R / hz(n)); b = rng.uniform(-1, 1, p); b = np.convolve(np.r_[b, b], np.ones(3) / 3, 'same')[:p]; m = int(d * R); out = np.empty(m); k = 0.996 - soft * 0.004
    for s in range(0, m, p):
        q = min(p, m - s); out[s:s + q] = b[:q]; b = k * (0.5 * b + 0.5 * np.roll(b, 1))
    return out * np.minimum(1, np.linspace(0, 40, m)) * np.linspace(1, 0, m) ** 0.4
def bass(n, d): t = np.arange(int(d * R)) / R; return (np.sin(2 * np.pi * hz(n) * t) + 0.25 * np.sin(4 * np.pi * hz(n) * t)) * np.minimum(1, t * 60) * np.exp(-t * 1.6)
def pad(ns, d): t = np.arange(int(d * R)) / R; return sum(np.sin(2 * np.pi * hz(n) * t * (1 + e)) for n in ns for e in (-0.0016, 0.0016)) / len(ns) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
def hat(d=0.05): t = np.arange(int(d * R)) / R; x = rng.normal(size=len(t)); return (x - np.convolve(x, np.ones(8) / 8, 'same')) * np.exp(-t * 90)
def kick(): t = np.arange(int(0.3 * R)) / R; return np.sin(2 * np.pi * (48 * t + 22 * (1 - np.exp(-t * 28)) / 4)) * np.exp(-t * 13)
def snap(): t = np.arange(int(0.16 * R)) / R; return rng.normal(size=len(t)) * np.exp(-t * 34) * 0.7 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.4
CH = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]]; ROOT = [45, 41, 36, 43]; TUNE = [76, 74, 72, 69, None, 67, 69, 72, 74, None, 72, 69, 67, None, 64, 67]      # five notes, as in old Japanese songs
def groove(a, b, drums=1.0, tune=1.0, lift=0):
    i = 0; t = a
    while t < b - 0.05:
        bar, q = i // 8 % 4, i % 8; put(pluck(CH[bar][[0, 2, 1, 3, 2, 1, 3, 2][q]] + 12 + lift, 1.1), t, 0.1, 0.35 if q % 2 else -0.35)
        if q in (0, 5): put(bass(ROOT[bar] + lift, BEAT * (2 if q == 0 else 1.4)), t, 0.22)
        if q == 0: put(pad([c + lift for c in CH[bar]], min(BEAT * 4, b - t)), t, 0.045)
        if drums:
            if q in (0, 3): put(kick(), t, 0.4 * drums)
            if q in (2, 6): put(snap(), t, 0.1 * drums, 0.1)
            put(hat(), t, (0.05 if q % 2 else 0.08) * drums, -0.25)
        m = TUNE[(i + (8 if i // 32 % 2 else 0)) % 16]
        if tune and m and q % 2 == 0 or (tune and m and i % 16 in (3, 11)): put(pluck(m + lift, 1.7, 0.2), t, 0.2 * tune, 0.12)
        i += 1; t += BEAT / 2
groove(0.15, cue['box'] - 0.05, 0.0, 0.9); groove(cue['box'] + 0.3, cue['boom'] - 1.6, 0.8, 0.35)
t = cue['boom'] - 1.6; k = 0                             # it gets tight: the same low note, faster and faster
while t < cue['boom'] - 0.05: put(pluck(45 + k % 2, 0.5, 0.9), t, 0.12 + k * 0.016); put(kick(), t, 0.16 + k * 0.02); k += 1; t += max(0.09, 0.3 - k * 0.022)
put(pad([41, 47, 53], max(1, cue['dark'] - cue['boom'])), cue['boom'] + 0.2, 0.09)
for i in range(3): put(kick(), cue['dark'] + 0.25 + i * 0.5, 0.5)                                    # a heart
for n, p in ((45, 0), (57, -0.3), (64, 0.3), (69, 0.1), (76, -0.1)): put(pluck(n, 2.2, 0.0), cue['stop'], 0.34, p)
for i in range(4): put(snap(), cue['stop'] + 0.02 * i, 0.16)
start = cue['stop'] + BEAT * 2; groove(start, cue['calm'], 1.0, 0.75, 0); groove(cue['calm'], T['total'] - 1.7, 0.45, 1.0, 0)
for i, n in enumerate((60, 64, 67, 72, 76)): put(pluck(n + 0, 2.6, 0.0), T['total'] - 1.75 + i * 0.09, 0.2, -0.3 + i * 0.15)
echo = int(0.23 * R); left[echo:] += right[:-echo].copy() * 0.2; right[echo:] += left[:-echo].copy() * 0.2; x = np.stack([left, right], 1); x = np.tanh(x * 1.5); n = int(T['total'] * R); x = x[:n]; x[-R // 2:] *= np.linspace(1, 0, R // 2)[:, None]; x *= 0.7 / np.abs(x).max()
out = HERE / 'assets/music' / f'{name}.wav'; out.parent.mkdir(exist_ok=True)
with wave.open(str(out), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype('<i2').tobytes())
print(out.name, round(n / R, 2), 's', 'rms', [round(float(np.sqrt((x[int(a * R):int(b * R)] ** 2).mean())), 3) for a, b in ((0, 5), (7, 11), (cue['boom'], cue['boom'] + 2), (cue['stop'], cue['stop'] + 3), (T['total'] - 6, T['total'] - 1))])
