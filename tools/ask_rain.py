"""Runs every program of the interview of "Data collection and preparation" (js/rain/datatalk/questions.js) in real pandas, and compares with the answer that counts as right.

python tools/ask_rain.py"""
import contextlib, io, json, pathlib, re, sys
text = pathlib.Path(__file__).parent.parent.joinpath('js/rain/datatalk/questions.js').read_text(encoding='utf8')
unquote = lambda s: json.loads('"' + s.replace("\\'", "'").replace('"', '\\"').replace('\\\\"', '\\"') + '"')
bad = n = 0
for line in text.splitlines():
    if not line.startswith("  code("): continue
    parts = re.findall(r"'((?:[^'\\]|\\.)*)'", line); program, right = unquote(parts[2]), unquote(parts[3]); out = io.StringIO(); n += 1
    with contextlib.redirect_stdout(out): exec(program, {})
    ok = out.getvalue().strip() == right; bad += not ok; print('ok ' if ok else 'BAD', parts[0], repr(out.getvalue().strip()), '' if ok else repr(right))
import pandas; print(f'{n} programs, {bad} wrong, pandas {pandas.__version__}'); sys.exit(bool(bad))
