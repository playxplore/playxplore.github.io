"""Measures the same table as CSV, JSON and Parquet, for the level "CSV, JSON and Parquet": python tools/make_formats.py → data/rain/formats.json. Needs pandas and pyarrow."""
import json, pathlib, platform, tempfile, time
import numpy as np, pandas as pd
r = np.random.default_rng(3); n = 1_000_000; kind = r.choice(['city', 'touring', 'race', 'e-bike'], n)
t = pd.DataFrame({'id': np.arange(n), 'type': kind, 'city': r.choice(['Lisbon', 'Krakow', 'Ghent', 'Porto', 'Leipzig', 'Turin', 'Aarhus', 'Delft'], n), 'year': r.integers(2012, 2026, n), 'km': (r.lognormal(8, 1, n)).round(), 'price_eur': r.integers(10, 600, n) * 5, 'posted': pd.Timestamp('2026-01-01') + pd.to_timedelta(r.integers(0, 360, n), unit='D')})
def best(f): out = []; [(lambda a: (f(), out.append(time.perf_counter() - a)))(time.perf_counter()) for _ in range(3)]; return round(min(out), 3)
d = pathlib.Path(tempfile.mkdtemp(dir='.')); c, j, p = d / 't.csv', d / 't.jsonl', d / 't.parquet'
t.to_csv(c, index=False); t.to_json(j, orient='records', lines=True, date_format='iso'); t.to_parquet(p)
res = {'rows': n, 'columns': len(t.columns), 'mb': {k: round(f.stat().st_size / 1e6, 1) for k, f in (('csv', c), ('json', j), ('parquet', p))}, 'all': {'csv': best(lambda: pd.read_csv(c)), 'json': best(lambda: pd.read_json(j, lines=True)), 'parquet': best(lambda: pd.read_parquet(p))}, 'one': {'csv': best(lambda: pd.read_csv(c, usecols=['price_eur'])['price_eur'].mean()), 'json': best(lambda: pd.read_json(j, lines=True)['price_eur'].mean()), 'parquet': best(lambda: pd.read_parquet(p, columns=['price_eur'])['price_eur'].mean())}, 'pandas': pd.__version__}
for f in (c, j, p): f.unlink()
d.rmdir(); pathlib.Path('data/rain/formats.json').write_text(json.dumps(res), encoding='utf8'); print(res)
