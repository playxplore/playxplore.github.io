"""Speak every line of scripts.json with Kokoro (runs offline) and note when each word starts.

    python films/voice.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin> [film ...]
"""
import json, re, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = Path(__file__).parent; OUT = HERE / "assets" / "voice"; OUT.mkdir(parents=True, exist_ok=True)
SAY = {"D3": "D three", "2017": "twenty seventeen", "GPT-2": "G P T two", "RAG": "rag", "21:40": "twenty-one forty", "2140": "twenty-one forty", "200": "two hundred", "404": "four oh four", "503": "five oh three",
       "JSON": "Jason", "GET": "get", "POST": "post", "get_train": "get train", "server/discover": "server discover", "tools/list": "tools list", "tools/call": "tools call", "id": "I D"}
k = Kokoro(str(Path(sys.argv[1]) / "kokoro-v1.0.onnx"), str(Path(sys.argv[1]) / "voices-v1.0.bin"))
scripts = json.loads((HERE / "scripts.json").read_text(encoding="utf-8"))
times = json.loads((OUT / "times.json").read_text(encoding="utf-8")) if (OUT / "times.json").exists() else {}
PAUSE = {".": 9, "?": 9, "!": 9, ":": 7, ",": 4}

def spoken(t):
    for a, b in SAY.items(): t = re.sub(rf"\b{a}\b", re.sub(r"\[(.+?)\]\(.+?\)", r"\1", b), t)
    return t

for film in sys.argv[2:] or scripts:
    rows = []; who = scripts[film].get("voice", "af_heart"); lang = "en-gb" if who[0] == "b" else "en-us"
    for i, line in enumerate(scripts[film]["lines"]):
        text = spoken(line); ph = k.tokenizer.phonemize(text, lang)
        a, sr = k.create(ph, voice=who, speed=1.0, lang=lang, is_phonemes=True)
        peak = np.abs(a).max(); quiet = np.where(np.abs(a) > peak * 0.02)[0]; a = a[max(0, quiet[0] - 600): quiet[-1] + 1800]
        sf.write(OUT / f"{film}-{i}.wav", a, sr)
        # where does each word start? share of sounds spoken so far, with pauses at punctuation
        w, at, words = [], 0.0, line.split()
        for x in words:
            n = len(re.sub(r"[ˈˌː ]", "", k.tokenizer.phonemize(spoken(x), lang).strip(".,?!: "))) or 1
            w.append((x, at)); at += n + 0.6 + PAUSE.get(x[-1], 0)
        end = at - PAUSE.get(words[-1][-1], 0); d = len(a) / sr
        rows.append({"d": round(d, 3), "w": [[re.sub(r"[^\w'-]", "", x).lower(), round(0.03 + min(1, t / end) * (d - 0.1), 3)] for x, t in w]})
    times[film] = rows; print(film, round(sum(r["d"] for r in rows), 1), "s")
(OUT / "times.json").write_text(json.dumps(times, ensure_ascii=False), encoding="utf-8")
