"""Speaks the texts of the RAG course's final boss with Kokoro (runs offline), straight from js/rag/boss/rounds.js and boss.js.

    python films/rag_voice.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin> [name ...]

Writes film/rag-boss/<name>.mp3: intro, win, how-1 to how-8 and learned-1 to learned-7. Needs ffmpeg."""
import re, subprocess, sys
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "film" / "rag-boss"; OUT.mkdir(parents=True, exist_ok=True)
rounds = (ROOT / "js/rag/boss/rounds.js").read_text(encoding="utf-8"); boss = (ROOT / "js/rag/boss/boss.js").read_text(encoding="utf-8"); lines = {}
for i, name in enumerate(re.search(r"ROUNDS = \[([^\]]+)\]", rounds)[1].replace(" ", "").split(",") + ["CORE"], 1):
    part = rounds[re.search(rf"const {name} = \{{ id:", rounds).start():]
    lines[f"how-{i}"] = re.search(r" how: '([^']+)'", part)[1]
    if i < 8: lines[f"learned-{i}"] = re.search(r" learned: '([^']+)'", part)[1]
for name in ("intro", "win"): lines[name] = re.search(rf"{name.upper()} = '([^']+)'", boss)[1]
SAY = {r"RAG": "rag", r"[“”*]": "", r"’": "'"}
k = Kokoro(str(Path(sys.argv[1]) / "kokoro-v1.0.onnx"), str(Path(sys.argv[1]) / "voices-v1.0.bin")); total = 0
for name in sys.argv[2:] or lines:
    text = lines[name]
    for a, b in SAY.items(): text = re.sub(a, b, text)
    a, sr = k.create(text, voice="bf_emma", speed=1.03, lang="en-gb")
    quiet = np.where(np.abs(a) > np.abs(a).max() * 0.02)[0]; a = a[max(0, quiet[0] - 600): quiet[-1] + 2400]; total += len(a) / sr
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-17:TP=-2:LRA=7", "-ar", "24000", "-ac", "1", "-b:a", "56k", str(OUT / f"{name}.mp3")], input=a.astype("<f4").tobytes(), check=True)
    print(f"{name:11} {len(a) / sr:5.1f} s  {text}")
print(round(total), "s in all")
