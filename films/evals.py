"""Plans the films of "Evals & error analysis": when each line begins, the captions, and the sound: the voice and a few quiet effects, no music.

    SET=evals SPEED=0.95 node films/paradee.mjs onelap      (the voice, needs the site on localhost:8770)
    python films/evals.py onelap                            (out/evals-onelap.json, .vtt and .wav)
    python films/evals.py --cut onelap                      (after Blender: pictures, sound and signs become film/evals-onelap.mp4, .jpg and .vtt)

"terms" in films/evals.json are the signs with the real words (films/signs.py). "poster" is the picture before the film starts: [line, second of the line]."""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from signs import signs
HERE = Path(__file__).parent; OUT = HERE / 'out'; OUT.mkdir(exist_ok=True); R = 44100
FILMS = json.loads((HERE / 'evals.json').read_text('utf8')); SFX = json.loads((HERE / 'assets/sfx/lengths.json').read_text('utf8')); LEAD, GAP, TAIL = .9, .9, 2.2
LOUD = {'chime': -23.9, 'click': -25.8, 'error': -27.5, 'impact-bass-1': -4.0, 'notification': -15.6, 'ping': -23.6, 'pop': -21.2, 'typing': -28.3, 'whoosh': -15.2}      # how loud each effect is by itself (LUFS)
# what can be heard, at the moments of tools/blender/film.py. s2+1.4: 1.4 seconds after the picture of line 2 begins, a3+.2: .2 seconds after line 3 begins
SOUND = dict(
    onelap='s0+1.7 pop, a1+.8 pop, s2+1 ping, s2+1.75 ping, s2+2.5 ping, s2+3.2 pop, s3+.2 whoosh, a4+.2 pop, a4+2.6 pop, a4+3.3 pop', replay='a1+.4 pop, s2+.3 pop, s2+2 pop, a3+0 error, s4+.5 pop, a5+.2 pop',
    crashes='s1+1.2 pop, s1+3.1 pop, a2+.5 pop, s3+.8 pop, s3+1.05 pop, s3+1.3 pop, s3+1.7 whoosh', worst='s0+2.4 click, s0+3.5 pop, s0+4.6 pop, s2+.4 click, s2+1.5 pop, s2+2.6 pop, a5+1.4 impact-bass-1',
    testtrack='s0+.2 whoosh, s1+1.6 pop, a2+1.6 pop, a3+.8 pop, s4+.4 pop, s4+1.5 pop, a5+.2 pop, a5+.8 pop', scales='s0+1.1 click, s0+1.9 pop, s0+2.1 ping, s2+1.4 pop, s2+2.6 pop, s2+3.9 pop, s2+4.8 ping, a4+0 pop, a4+1.7 pop, a5+.4 pop',
    marshal='a1+1.2 whoosh, a1+2.6 whoosh, s2+1.2 pop, s2+2 pop, s2+2.7 pop, s2+3.3 pop, a3+2.4 pop, a3+3 pop, s4+.4 pop, s4+2.6 ping, a5+.3 ping, a5+1.6 error', whochecks='s2+1.4 whoosh, s2+1.6 pop, a3+1.4 whoosh, a3+1.6 pop, s4+1 ping, s4+1.5 click, s4+2.2 ping, s4+2.8 click, a5+0 ping, a5+.4 ping',
    luck='s0+.6 click, s0+1.5 pop, a1+.3 click, a1+1.2 pop, s2+.4 typing, a3+0 typing, a3+2.4 typing, s4+.1 typing, a5+0 typing', corner='s0+.2 whoosh, s0+.4 pop, s0+1.9 pop, a2-.2 typing, a3+.2 pop, s4+.2 whoosh',
    greenlight='s0+1 ping, s0+1.75 ping, s0+2.5 ping, s0+3.2 pop, s1+.2 error, a2+.7 ping, a2+1.5 ping, a2+2.3 ping, a2+3.1 ping, a3+.2 pop, a3+1.8 pop, a3+3.3 pop, s4+.3 error, a5-.2 ping, a5+0 ping, a5+.9 whoosh', secret='s0+.2 whoosh, s0+2.5 whoosh, a3+0 pop, a3+2.2 pop, s4+.3 click, a5+.3 pop',
    slowest='s0+.3 whoosh, s2+3.2 pop, s4+.5 pop, a5+.4 pop', fuel='s0+.3 whoosh, s2+1 pop, s2+2.4 pop, a3+.4 whoosh, s4+.8 pop, a5+.6 pop', tradeoff='s0+.9 pop, s0+1.9 pop, s0+2.9 pop, s2+1 pop, a3+.3 error, a3+1.3 error, s4+.6 chime',
    tower='s1+1.2 click, a2+.2 error, a2+1.2 click, a3+.5 click, a3+1.1 click, a3+1.7 click, a3+2.3 click, a3+2.9 click, s4+.4 pop, s4+1.4 pop, s4+2.8 pop, a5+.2 notification', blackbox='a1+1.9 pop, s2+.4 pop, s2+2.4 pop, a3+1 pop, a4+1.4 pop, s5+1.6 pop', paddock='s0+1.6 pop, a1+1.4 pop, s2+.3 pop, s2+1.3 pop, s2+2.2 pop, s3+.2 whoosh, s5+1.2 chime')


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


def sound(name):
    P = plan(name); L = P['lines']; N = int(P['total'] * R); v, e = np.zeros(N), np.zeros((N, 2)); f = OUT / f'evals-{name}.wav'
    for i, l in enumerate(L): x, r = read(HERE / f'assets/voice/evals-{name}-{i}.wav'); x = np.interp(np.arange(int(len(x) * R / r)) * r / R, np.arange(len(x)), x); a = int(l['at'] * R); v[a:a + len(x)] += x[:N - a]
    v *= 10 ** (-19 / 20) / np.sqrt((v[np.abs(v) > .01] ** 2).mean())
    for kind, i, x, n in re.findall(r'([sa])(\d)([+-][\d.]+) ([\w-]+)', SOUND[name]):
        t = (L[int(i)]['at'] if kind == 'a' else L[int(i)]['at'] - .35 if int(i) else 0) + float(x) - SFX[n]['hit']; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(HERE / f'assets/sfx/{n}.mp3'), '-f', 'f32le', '-ac', '2', '-ar', str(R), '-'], capture_output=True, check=True).stdout
        y = np.frombuffer(raw, np.float32).reshape(-1, 2) * 10 ** ((-36 - LOUD[n]) / 20); a = int(t * R); y = y[max(0, -a):]; a = max(0, a); y = y[:N - a]; e[a:a + len(y)] += y
    y = v[:, None] + e; y *= (np.minimum(1, np.arange(N) / (.1 * R)) * np.minimum(1, (N - np.arange(N)) / (.5 * R)))[:, None]
    def write(y): w = wave.open(str(f), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((y.clip(-1, 1) * 32000).astype(np.int16).tobytes()); w.close()
    write(y); loud = float(re.findall(r'I:\s+(-[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr)[-1]); y *= 10 ** ((-16 - loud) / 20); y = np.where(np.abs(y) > .7, np.sign(y) * (.7 + .2 * np.tanh((np.abs(y) - .7) / .2)), y); write(y)      # one steady gain for the whole film, and round tops instead of clipped ones
    print(name, P['total'], 's')


def cut(name):
    P = json.loads((OUT / f'evals-{name}.json').read_text('utf8')); film = FILMS[name]; at = [l['at'] for l in P['lines']]; out = HERE.parent / 'film' / f'evals-{name}.mp4'; chain = "[0:v]hqdn3d=2:2:5:5,format=gbrp,split[a][b];[b]curves=all='0/0 .74/0 1/1',gblur=sigma=15[c];[a][c]blend=all_mode=screen:all_opacity=.5,unsharp=5:5:.3,format=yuv420p[v0]"
    more, over, last = signs(f'evals-{name}', 'evals', film.get('terms', []), [(l['at'], l['at'] + l['d']) for l in P['lines']], P['total'])
    run = lambda *a: subprocess.run(['ffmpeg', '-y', '-v', 'error', *map(str, a)], check=True)
    run('-framerate', 24, '-i', OUT / f'evals-shots/{name}/%05d.jpg', '-i', OUT / f'evals-{name}.wav', *more, '-filter_complex', chain + over, '-map', f'[{last}]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', 27, '-g', 48, '-af', 'aresample=48000', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', out)
    line, sec = film['poster']; run('-ss', round(at[line] + sec, 2), '-i', out, '-frames:v', 1, '-q:v', 4, out.with_suffix('.jpg')); out.with_suffix('.vtt').write_bytes((OUT / f'evals-{name}.vtt').read_bytes()); print(name, P['total'], 's', round(out.stat().st_size / 1e6, 1), 'MB', flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); do, names = (cut, sys.argv[2:]) if '--cut' in sys.argv[1:2] else (sound, sys.argv[1:])
    for n in names or FILMS: do(n)
