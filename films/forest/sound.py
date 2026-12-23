"""The sound of a rainforest film: the voice, and small sounds made from nothing but numbers.

    python films/forest/sound.py <plan.json> <out.wav>          the plan is written by render.mjs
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

MADE = {
    "tick": lambda: bar("C5", 0.25, 0.8), "pop": lambda: glide(430, 760, 0.05, 0.22), "drop": lambda: glide(620, 1250, 0.045, 0.16), "leaves": lambda: leaves(1.1),
    "good": lambda: after((0, bar("G4")), (0.1, bar("C5"))), "low": lambda: after((0, bar("E3")), (0.15, bar("C3"))), "win": lambda: after(*[(i * 0.1, bar(n, 1.6)) for i, n in enumerate(("C4", "E4", "G4", "C5"))]),
    "light": lambda: after((0, bar("E4", 1.8, 0.8)), (0.04, bar("B4", 1.8, 0.6)), (0.08, bar("E5", 1.8, 0.4))), "open": lambda: after(*[(i * 0.085, bar(n, 1.8, 0.9 - i * 0.08)) for i, n in enumerate(("G4", "C5", "D5", "E5", "G5"))]),
    "buzz": lambda: buzz(1.2), "wind": lambda: gust(), "step": lambda: bar("G3", 0.4, 0.9), "note": lambda: bar("A4", 0.9),
}

plan = json.load(open(sys.argv[1])); n = round(plan["length"] * SR); say, play = np.zeros(n), np.zeros(n)
for path, at in plan["voice"]: a = read(path); i = round(at * SR); say[i:i + len(a)] += a[: n - i]
for name, at, v in plan["sounds"]:
    if name not in MADE: raise SystemExit(f"no sound {name}")
    a = MADE[name]() * v; i = max(0, round(at * SR)); play[i:i + len(a)] += a[: max(0, n - i)]
x = t(1.3); room = band(rng.standard_normal(len(x)), 250, 4200) * np.exp(-x / 0.26); room /= np.sqrt((room ** 2).sum()); m = 1 << int(np.ceil(np.log2(n + len(room)))); wet = np.fft.irfft(np.fft.rfft(play, m) * np.fft.rfft(room, m), m)[:n]
# the small sounds stay well under the voice, and step back while it speaks
loud = np.sqrt(np.convolve(say ** 2, np.ones(4800) / 4800, "same")); mix = say / np.abs(say).max() * 0.8 + (play + 0.35 * wet) * 0.34 * (1 - 0.45 * np.clip(loud / 0.05, 0, 1)); mix /= max(1, np.abs(mix).max() / 0.95)
with wave.open(sys.argv[2], "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
