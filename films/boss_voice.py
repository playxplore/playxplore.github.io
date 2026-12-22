"""Speaks the final boss's texts with Kokoro (runs offline), straight from js/boss/rounds.js and boss.js.

    python films/boss_voice.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin> [name ...]

Writes film/boss/<name>.mp3: intro, win, how-1 to how-11 (the tasks) and learned-1 to learned-10. Needs ffmpeg.
Run it again after changing one of those texts, with the names that changed."""
import re, subprocess, sys
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "film" / "boss"; OUT.mkdir(parents=True, exist_ok=True)
rounds = (ROOT / "js/boss/rounds.js").read_text(encoding="utf-8"); boss = (ROOT / "js/boss/boss.js").read_text(encoding="utf-8")
order = re.search(r"ROUNDS = \[([^\]]+)\]", rounds)[1].replace(" ", "").split(",") + ["CORE"]
lines = {}
for i, name in enumerate(order, 1):
    part = rounds[re.search(rf"(?:const|export const) {name} = \{{ id:", rounds).start():]
    lines[f"how-{i}"] = re.search(r" how: '([^']+)'", part)[1]
    if i < 11: lines[f"learned-{i}"] = re.search(r" learned: '([^']+)'", part)[1]
for name in ("intro", "win"):
    lines[name] = re.search(rf"{name.upper()} = '([^']+)'", boss)[1]
SAY = {r"GPT-2": "G P T two", r"…": "...", r"[“”*]": "", r"\((.+?)\)": r"\1", r"10%": "ten percent", r"80%": "eighty percent", r"100%": "a hundred percent", r"’": "'"}
k = Kokoro(str(Path(sys.argv[1]) / "kokoro-v1.0.onnx"), str(Path(sys.argv[1]) / "voices-v1.0.bin")); total = 0
for name in sys.argv[2:] or lines:
    text = lines[name]
    for a, b in SAY.items(): text = re.sub(a, b, text)
    a, sr = k.create(text, voice="af_heart", speed=1.05, lang="en-us")
    quiet = np.where(np.abs(a) > np.abs(a).max() * 0.02)[0]; a = a[max(0, quiet[0] - 600): quiet[-1] + 2400]; total += len(a) / sr
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-17:TP=-2:LRA=7", "-ar", "24000", "-ac", "1", "-b:a", "56k", str(OUT / f"{name}.mp3")], input=a.astype("<f4").tobytes(), check=True)
    print(f"{name:11} {len(a) / sr:5.1f} s  {text}")
print(round(total), "s in all")
