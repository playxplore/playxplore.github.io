"""Plans the films of "Evals & error analysis": when each line begins, the captions, and the music, an old racing film: twangy guitar, walking bass, brushes.

    SET=evals node films/paradee.mjs onelap      (the voice, needs the site on localhost:8770)
    python films/evals.py onelap                 (out/evals-onelap.json, .vtt and .wav)"""
import json, re, sys, wave
from pathlib import Path
import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
HERE = Path(__file__).parent; OUT = HERE / 'out'; OUT.mkdir(exist_ok=True); R = 44100; hz = lambda n: 440 * 2 ** ((n - 69) / 12)
FILMS = json.loads((HERE / 'evals.json').read_text('utf8')); LEAD, GAP, TAIL = .8, .5, 1.9
# how lively each line is, from 0 (only a bass) to 3 (the whole band), the key and the speed
MOOD = dict(onelap=(52, 138, [1, 1, 2, 1, 3, 3]), replay=(50, 118, [0, 1, 1, 0, 1, 2]), crashes=(48, 124, [1, 1, 1, 2, 2, 3]), worst=(52, 120, [1, 1, 1, 1, 0, 2]), testtrack=(50, 140, [2, 2, 1, 2, 2, 3]), scales=(53, 116, [1, 2, 1, 0, 1, 2]), marshal=(48, 122, [1, 2, 1, 2, 1, 1]), whochecks=(50, 108, [0, 1, 1, 1, 2, 2]), luck=(52, 132, [1, 2, 2, 3, 1, 2]), corner=(50, 142, [2, 2, 2, 0, 2, 3]), greenlight=(52, 126, [1, 0, 2, 2, 0, 3]), secret=(47, 118, [2, 1, 0, 1, 1, 2]), slowest=(52, 136, [2, 3, 1, 0, 1, 2]), fuel=(50, 124, [2, 1, 2, 2, 1, 1]), tradeoff=(53, 130, [2, 1, 1, 1, 2, 3]), tower=(47, 112, [1, 1, 1, 0, 1, 2]), blackbox=(45, 104, [0, 0, 1, 1, 1, 2]), paddock=(52, 134, [1, 2, 2, 2, 2, 3]))


def read(f): w = wave.open(str(f)); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768, w.getframerate()


def plan(name):
    rows = json.loads((HERE / 'assets/voice/times.json').read_text('utf8'))[f'evals-{name}']; t = LEAD; L = []
    for line, r in zip(FILMS[name]['lines'], rows): L.append({'at': round(t, 3), 'd': r['d'], 'text': line, 'w': [round(t + x[1], 3) for x in r['w']]}); t += r['d'] + GAP
    P = {'name': name, 'total': round(t - GAP + TAIL, 2), 'lines': L, 'cuts': FILMS[name].get('cuts', [0, 2, 4])}; (OUT / f'evals-{name}.json').write_text(json.dumps(P, ensure_ascii=False), 'utf8')
    s = lambda x: f'{int(x // 60):02}:{x % 60:06.3f}'; cues = []
    for l in L:      # a caption for each sentence, or two short ones together
        words = l['text'].split(); parts, now = [], []
        for i, w in enumerate(words):
            now.append(i)
            if re.search(r'[.?!]$', w) and (len(' '.join(words[k] for k in now)) > 30 or i == len(words) - 1): parts.append(now); now = []
        if now: parts.append(now)
        for k, p in enumerate(parts): cues.append((l['w'][p[0]], l['w'][parts[k + 1][0]] - .04 if k + 1 < len(parts) else l['at'] + l['d'] + .25, ' '.join(words[i] for i in p)))
    (OUT / f'evals-{name}.vtt').write_text('WEBVTT\n\n' + '\n\n'.join(f'{s(a)} --> {s(b)}\n{t}' for a, b, t in cues) + '\n', 'utf8'); return P


def music(P):
    root, bpm, lively = MOOD[P['name']]; total = P['total']; N = int((total + 2) * R); dry, wet = np.zeros((N, 2)), np.zeros((N, 2)); rng = np.random.default_rng(sum(map(ord, P['name']))); beat = 60 / bpm; tt = lambda d: np.arange(int(d * R)) / R
    level = lambda t: [v for l, v in zip(P['lines'], lively) if t >= l['at'] - .6][-1] if t >= P['lines'][0]['at'] - .6 else lively[0]
    def put(x, t, v, pan=0., room=.3):
        i = int(t * R)
        if 0 <= i < N: x = x[:N - i] * v; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.41; dry[i:i + len(x)] += s * (1 - room); wet[i:i + len(x)] += s * room
    strings = {}
    def pluck(n, d, bright=.5, g=.996):      # a string: a short noise that runs round and round. One round at a time, so that it's quick
        k = (n, round(d, 2), bright)
        if k not in strings:
            p = int(R / hz(n)); N0 = int(d * R); b = lfilter([1 - bright], [1, -bright], rng.uniform(-1, 1, p)); b -= b.mean(); y = [b]; last = 0.
            while len(y) * p < N0: q = y[-1]; y.append(g / 2 * (q + np.concatenate([[last], q[:-1]]))); last = q[-1]
            y = np.concatenate(y)[:N0]; strings[k] = y / (np.abs(y).max() + 1e-9) * np.minimum(1, (N0 - np.arange(N0)) / R * 30)
        return strings[k]
        p = int(R / hz(n)); x = np.zeros(int(d * R)); b = rng.uniform(-1, 1, p); b = lfilter([1 - bright], [1, -bright], b); x[:p] = b - b.mean(); a = np.zeros(p + 2); a[0] = 1; a[p] = a[p + 1] = -g / 2; y = lfilter([1], a, x); return y / (np.abs(y).max() + 1e-9) * np.minimum(1, np.maximum(0, d - tt(d))[:len(y)] * 30)
    def twang(n, d): y = pluck(n, d, .25, .997); t = tt(d); return np.tanh(y * 2.2) * .5 * (1 + .55 * np.sin(2 * np.pi * 7.2 * t))
    def bass(n, d): return pluck(n, d, .9, .992) * .9 + np.sin(2 * np.pi * hz(n) * tt(d)) * np.exp(-tt(d) * 4) * .5
    def hat(d=.05, v=1.): x = rng.normal(size=int(d * R)); return sosfilt(butter(2, 7000, 'high', fs=R, output='sos'), x) * np.exp(-tt(d) * 70) * v
    def snare(): t = tt(.16); return sosfilt(butter(2, [900, 7000], 'band', fs=R, output='sos'), rng.normal(size=len(t))) * np.exp(-t * 26) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .4
    def kick(): t = tt(.22); return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 34)))) * np.exp(-t * 15)
    def whoosh(d=1.1): t = tt(d); x = rng.normal(size=len(t)); a = sosfilt(butter(2, [300, 1600], 'band', fs=R, output='sos'), x); return a * np.sin(np.pi * t / d) ** 3
    CH = [0, 0, 5, 5, 0, 0, 7, 5] if P['name'] not in ('replay', 'secret', 'tower', 'blackbox') else [0, 0, -2, -2, -4, -4, -5, -5]; WALK = [0, 3, 5, 7]; RIFF = [[(0, 0), (.5, 0), (1, 3), (1.5, 5), (2, 7), (3, 5), (3.5, 3)], [(0, 10), (.5, 7), (1, 5), (2, 3), (2.5, 5), (3, 0)], [(0, 12), (.75, 10), (1.5, 7), (2, 5), (2.5, 3), (3, 0)], [(0, 7), (1, 7), (1.5, 8), (2, 7), (3, 3)]]
    bar = 0; t = 0.
    while t < total - .4:
        v = level(t); c = root - 12 + CH[bar % 8]; end = t > total - 4 * beat - 1.2
        if end: put(twang(root + 12, 2.6), t, .34, -.2, .5); put(twang(root + 7, 2.6), t + .03, .26, .2, .5); put(bass(root - 12, 2.4), t, .5); put(kick(), t, .5); break
        for b in range(4):
            tb = t + b * beat; put(bass(c - 12 + WALK[(b + bar) % 4] * (v > 0), beat * .95), tb, .44)
            if v >= 1: put(hat(), tb + beat / 2, .09, .3); put(hat(.05, .6), tb, .07, .3)
            if v >= 2 and b % 2: put(snare(), tb, .13, .1)
            if v >= 2 and b % 2 == 0: put(kick(), tb, .32)
        if v >= 1 or bar % 2 == 0:
            for at, n in RIFF[(bar * 3 + len(P['name'])) % 4 if v < 3 else bar % 3]: put(twang(c + 12 + n, beat * (1.6 if v < 2 else .9)), t + at * beat, .15 + .05 * v, -.35, .42)
        if v == 3:
            for k in (0, 1.5, 3): [put(pluck(c + 12 + n, beat * .5, .3), t + k * beat, .08, .45) for n in (0, 3, 7)]
        t += 4 * beat; bar += 1
    for i in P['cuts'][1:]: put(whoosh(), P['lines'][i]['at'] - .75, .22, rng.uniform(-.5, .5), .2)
    ir = rng.normal(size=(int(1.5 * R), 2)) * np.exp(-np.arange(int(1.5 * R)) / R * 4.2)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); room = np.stack([fftconvolve(wet[:, k], ir[:, k])[:N] for k in (0, 1)], 1); return dry + room * .75


def mix(name):
    P = plan(name); m = music(P); N = len(m); v = np.zeros(N)
    for i, l in enumerate(P['lines']): x, r = read(HERE / f'assets/voice/evals-{name}-{i}.wav'); x = np.interp(np.arange(int(len(x) * R / r)) * r / R, np.arange(len(x)), x); a = int(l['at'] * R); v[a:a + len(x)] += x[:N - a]
    env = uniform_filter1d((np.abs(v) > .012).astype(float), int(.35 * R)); env = np.minimum(1, env * 2.2); m /= np.sqrt((m ** 2).mean()) + 1e-9; v /= np.sqrt((v[np.abs(v) > .01] ** 2).mean()) + 1e-9; y = v[:, None] * .15 + m * (.052 * (1 - .56 * env))[:, None]; n = int(P['total'] * R); y = y[:n]; f = np.minimum(1, np.arange(n) / (.25 * R)) * np.minimum(1, (n - np.arange(n)) / (.9 * R)); y *= f[:, None]; y = np.tanh(y * 1.1)
    w = wave.open(str(OUT / f'evals-{name}.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((y.clip(-1, 1) * 32000).astype(np.int16).tobytes()); w.close(); print(name, P['total'], 's')


if __name__ == '__main__':
    for n in sys.argv[1:] or FILMS: mix(n)
