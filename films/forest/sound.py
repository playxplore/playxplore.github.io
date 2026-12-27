"""The sound of a film that a page draws (rainforest, railway, ice, python): the voice, and small sounds made from nothing but numbers.

    python films/forest/sound.py <plan.json> <out.wav>          the plan is written by films/render.mjs
"""
import json, sys, wave
import numpy as np

SR = 48000; rng = np.random.default_rng(7)
NOTE = {n: 440 * 2 ** ((i - 57) / 12) for i, n in enumerate(f"{k}{o}" for o in range(8) for k in ("C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"))}

def read(path):
    with wave.open(path) as w: a = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768; sr = w.getframerate()
    if sr == SR: return a
    n = round(len(a) * SR / sr); f = np.fft.rfft(a); g = np.zeros(n // 2 + 1, complex); k = min(len(f), len(g)); g[:k] = f[:k]; return np.fft.irfft(g, n) * n / len(a)

def t(d): return np.arange(int(d * SR)) / SR
def band(a, lo, hi):      # keeps the tones between lo and hi, with soft edges
    f = np.fft.rfftfreq(len(a), 1 / SR); return np.fft.irfft(np.fft.rfft(a) / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6), len(a))
def bar(note, d=1.2, v=1.0):      # a wooden bar, as on a marimba
    f, x = NOTE[note], t(d); return v * np.minimum(1, x / 0.002) * (np.sin(2 * np.pi * f * x) * np.exp(-x / 0.3) + 0.25 * np.sin(2 * np.pi * 3.93 * f * x) * np.exp(-x / 0.06) + 0.06 * np.sin(2 * np.pi * 9.2 * f * x) * np.exp(-x / 0.02))
def after(*parts):      # [(when, sound), …] one after the other
    n = max(int(s * SR) + len(a) for s, a in parts); out = np.zeros(n)
    for s, a in parts: i = int(s * SR); out[i:i + len(a)] += a
    return out
def glide(f0, f1, d, long): x = t(long); f = f0 + (f1 - f0) * np.minimum(1, x / d); return np.minimum(1, x / 0.003) * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / (long / 4.5))
def leaves(d=1.0, v=1.0):      # many short rustles
    x = t(d); a = np.zeros(len(x))
    for s in rng.beta(2.2, 2.6, 90) * (d - 0.05): n = int(rng.uniform(0.006, 0.035) * SR); i = int(s * SR); a[i:i + n] += rng.standard_normal(n) * np.hanning(n) * rng.uniform(0.2, 1)
    return v * 0.5 * band(a, 1500, 6500) * np.sin(np.pi * x / d) ** 0.7
def buzz(d=1.0): x = t(d); f = 205 * (1 + 0.03 * np.sin(2 * np.pi * 7 * x) + 0.05 * np.sin(2 * np.pi * 1.3 * x)); p = 2 * np.pi * np.cumsum(f) / SR; return 0.3 * sum(np.sin(k * p) / k ** 1.4 for k in range(1, 7)) * np.sin(np.pi * x / d) ** 0.6
def gust(d=2.2): x = t(d); return 0.9 * band(rng.standard_normal(len(x)), 180, 900) * np.sin(np.pi * x / d) ** 2 + leaves(d, 0.8)

def chuff(d=3.0):      # a steam engine: it starts slowly, runs, and slows down again. d: how long it's on its way
    a, at = np.zeros(int((d + 0.6) * SR)), 0.0
    while at < d:
        v = np.sin(np.pi * min(1, at / d)) ** 0.8; m = int(0.11 * SR); x = np.arange(m) / SR; i = int(at * SR); a[i:i + m] += rng.standard_normal(m) * np.minimum(1, x / 0.006) * np.exp(-x / 0.03) * (0.25 + 0.75 * v); at += 1 / (2.2 + 6.5 * v)
    return 1.5 * band(a, 160, 1300)
def bell(f=1180, d=1.8): x = t(d); return np.minimum(1, x / 0.002) * sum(v * np.sin(2 * np.pi * f * k * x) * np.exp(-x / e) for k, v, e in ((1, 0.6, 0.6), (2.02, 0.32, 0.32), (2.74, 0.2, 0.2), (0.5, 0.2, 0.7)))
def flaps(d=0.45):      # the letters of a station board turn over
    a = np.zeros(int((d + 0.1) * SR))
    for s in np.sort(rng.uniform(0, d, 26)): m = int(0.012 * SR); i = int(s * SR); a[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (0.0025 * SR)) * rng.uniform(0.4, 1)
    return 0.9 * band(a, 900, 5200)
def whistle(d=0.7): x = t(d); e = np.minimum(1, x / 0.05) * np.minimum(1, (d - x) / 0.16); return 0.3 * e * (np.sin(2 * np.pi * 622 * x) + 0.8 * np.sin(2 * np.pi * 740 * x) + 0.6 * np.sin(2 * np.pi * 932 * x) + 0.12 * band(rng.standard_normal(len(x)), 600, 3000))
def thunder(d=2.6): x = t(d); return 2.4 * band(rng.standard_normal(len(x)), 28, 210) * np.minimum(1, x / 0.04) * np.exp(-x / 0.7) * (1 + 0.5 * np.sin(2 * np.pi * 3.1 * x))
def rain(d=8.0): x = t(d); return 0.22 * band(rng.standard_normal(len(x)), 900, 7000) * np.minimum(1, np.minimum(x, d - x) / 0.8)

def motor(d=3.0):      # the engine of the rover, while it drives. d: how long
    x = t(d); e = np.minimum(1, np.minimum(x / 0.5, (d - x) / 0.7)); f = 46 + 16 * np.maximum(0, e) + 1.5 * np.sin(2 * np.pi * 3.1 * x); q = 2 * np.pi * np.cumsum(f) / SR
    return 0.5 * np.maximum(0, e) * (np.sin(q) + 0.55 * np.sin(2 * q) + 0.3 * np.sin(3 * q) + 0.5 * band(rng.standard_normal(len(x)), 120, 620) * (0.7 + 0.3 * np.sin(q / 2)))
def breeze(d=20.0): x = t(d); return 0.3 * band(rng.standard_normal(len(x)), 160, 720) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * x + 1) * np.sin(2 * np.pi * 0.047 * x)) * np.minimum(1, np.minimum(x, d - x) / 1.2)
def radio(d=0.9): x = t(d); return 0.32 * np.sin(2 * np.pi * 980 * x) * ((x % 0.3) < 0.13) * np.minimum(1, (d - x) / 0.05) + 0.05 * band(rng.standard_normal(len(x)), 900, 3800)

def press(): return after((0, bar("C3", 0.2, 0.7)), (0.0, 0.5 * band(rng.standard_normal(int(0.03 * SR)), 300, 2600) * np.hanning(int(0.03 * SR))), (0.13, 0.25 * band(rng.standard_normal(int(0.02 * SR)), 500, 3000) * np.hanning(int(0.02 * SR))))      # a button goes down, and comes up again
def brush(d=0.6): x = t(d); return band(rng.standard_normal(len(x)), 500, 3400) * np.sin(np.pi * x / d) ** 1.3 * (0.72 + 0.28 * np.sin(2 * np.pi * 21 * x))      # a colour runs over scales
def stone(d=0.3):      # a small tile of stone is set down on slate
    x = t(d); a = sum(v * np.sin(2 * np.pi * f * x + p) * np.exp(-x / k) for f, v, k, p in ((1240, 0.5, 0.026, 0.3), (2130, 0.3, 0.016, 1.1), (3370, 0.14, 0.009, 2.0), (390, 0.5, 0.038, 0.0))); m = int(0.006 * SR)
    a[:m] += 0.4 * band(rng.standard_normal(m) * np.exp(-np.arange(m) / (0.002 * SR)), 900, 6000); return a
def slide(d=1.0): x = t(d); return band(rng.standard_normal(len(x)), 220, 1200) * np.sin(np.pi * x / d) ** 1.6      # something heavy moves over stone
def keys(d=1.0, n=8):      # somebody types
    a = np.zeros(int((d + 0.1) * SR))
    for k in range(int(n)): m = int(0.02 * SR); i = int((k + rng.uniform(0.1, 0.6)) * d / n * SR); a[i:i + m] += band(rng.standard_normal(m) * np.exp(-np.arange(m) / (0.004 * SR)), 700, 4200) * rng.uniform(0.6, 1)
    return a

MADE = {
    "press": press, "brush": brush, "slide": slide, "keys": keys, "stone": stone,
    "motor": motor, "breeze": breeze, "radio": radio,
    "tick": lambda: bar("C5", 0.25, 0.8), "pop": lambda: glide(430, 760, 0.05, 0.22), "drop": lambda: glide(620, 1250, 0.045, 0.16), "leaves": lambda: leaves(1.1),
    "good": lambda: after((0, bar("G4")), (0.1, bar("C5"))), "low": lambda: after((0, bar("E3")), (0.15, bar("C3"))), "win": lambda: after(*[(i * 0.1, bar(n, 1.6)) for i, n in enumerate(("C4", "E4", "G4", "C5"))]),
    "light": lambda: after((0, bar("E4", 1.8, 0.8)), (0.04, bar("B4", 1.8, 0.6)), (0.08, bar("E5", 1.8, 0.4))), "open": lambda: after(*[(i * 0.085, bar(n, 1.8, 0.9 - i * 0.08)) for i, n in enumerate(("G4", "C5", "D5", "E5", "G5"))]),
    "buzz": lambda: buzz(1.2), "wind": lambda: gust(), "step": lambda: bar("G3", 0.4, 0.9), "note": lambda: bar("A4", 0.9),
    "chuff": chuff, "bell": bell, "flaps": flaps, "whistle": whistle, "thunder": thunder, "rain": rain,
}

plan = json.load(open(sys.argv[1])); n = round(plan["length"] * SR); say, play = np.zeros(n), np.zeros(n)
for path, at in plan["voice"]: a = read(path); i = round(at * SR); say[i:i + len(a)] += a[: n - i]
# under: how many dB the small sounds stay below the voice, each one measured as the ear hears it (GUIDE.md: about 18)
def heard(a):
    f = np.fft.rfftfreq(len(a) + SR, 1 / SR); b = np.fft.irfft(np.fft.rfft(a, len(a) + SR) * f ** 2 / (f ** 2 + 60 ** 2) * (1 + 0.58 * f ** 2 / (f ** 2 + 1700 ** 2)), len(a) + SR); m = int(0.4 * SR); c = np.concatenate(([0.0], np.cumsum(b ** 2))); return np.sqrt((c[m:] - c[:-m]).max() / m)      # the loudest 0.4 seconds
under = plan.get("under"); level = 10 ** (-under / 20) * np.median([heard(read(p)) for p, _ in plan["voice"]]) if under else 0
for name, at, v, *more in plan["sounds"]:
    if name not in MADE: raise SystemExit(f"no sound {name}")
    a = MADE[name](*more) * v
    if under: a = a / max(1e-9, heard(a)) * level * v
    i = max(0, round(at * SR)); play[i:i + len(a)] += a[: max(0, n - i)]
x = t(1.3); room = band(rng.standard_normal(len(x)), 250, 4200) * np.exp(-x / 0.26); room /= np.sqrt((room ** 2).sum()); m = 1 << int(np.ceil(np.log2(n + len(room)))); wet = np.fft.irfft(np.fft.rfft(play, m) * np.fft.rfft(room, m), m)[:n]
# the small sounds stay well under the voice, and step back while it speaks
loud = 0 if under else np.sqrt(np.convolve(say ** 2, np.ones(4800) / 4800, "same")); mix = say + play + 0.35 * wet if under else say / np.abs(say).max() * 0.8 + (play + 0.35 * wet) * 0.34 * (1 - 0.45 * np.clip(loud / 0.05, 0, 1)); mix /= max(1, np.abs(mix).max() / 0.95)
with wave.open(sys.argv[2], "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
