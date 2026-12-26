"""Makes the used bikes of the course "Data collection and preparation". Everything in them is made up, and that's the point: we know the truth behind every gap.
    python tools/make_bikes.py        writes data/rain/bikes.csv (the adverts, with gaps), data/rain/unseen.csv (complete, only for checking the model) and data/rain/truth.json (what the gaps hide)
The rules: every type is ridden a different number of kilometres a year, a bike loses value with its age and with every kilometre. City bikes mostly have no counter, so their kilometres are missing."""
import json, pathlib
import numpy as np

OUT = pathlib.Path(__file__).parent.parent / 'data' / 'rain'; OUT.mkdir(parents=True, exist_ok=True)
TYPES = {'city': (600, 620, 0.40), 'touring': (1500, 1250, 0.24), 'race': (2100, 1900, 0.20), 'e-bike': (2600, 2900, 0.16)}      # km a year, price when new, share of the adverts
TOWNS = ['Lisbon', 'Krakow', 'Ghent', 'Porto', 'Leipzig', 'Turin', 'Aarhus', 'Delft']
NOW = 2026

def bikes(n, seed):
    r = np.random.default_rng(seed); names = list(TYPES); kind = r.choice(names, n, p=[TYPES[t][2] for t in names]); age = r.integers(1, 11, n)
    ride = np.array([TYPES[t][0] for t in kind]) * r.lognormal(-0.06, 0.42, n); km = np.round(ride * age / 10) * 10
    new = np.array([TYPES[t][1] for t in kind]) * r.lognormal(0, 0.10, n); price = np.round(new * np.exp(-0.075 * age - 0.036 * km / 1000) / 5) * 5
    return [dict(id=1000 + i, type=str(kind[i]), city=str(r.choice(TOWNS)), year=int(NOW - age[i]), km=int(km[i]), price_eur=int(price[i])) for i in range(n)]

def csv(rows, gaps=()):
    keys = list(rows[0]); return '\n'.join([','.join(keys)] + [','.join('' if k == 'km' and x['id'] in gaps else str(x[k]) for k in keys) for x in rows]) + '\n'

if __name__ == '__main__':
    all_ = bikes(240, 7); r = np.random.default_rng(11); gaps = {x['id'] for x in all_ if r.random() < (0.66 if x['type'] == 'city' else 0.07)}
    (OUT / 'bikes.csv').write_text(csv(all_, gaps), encoding='utf8', newline='\n'); (OUT / 'unseen.csv').write_text(csv(bikes(400, 99)), encoding='utf8', newline='\n')
    (OUT / 'truth.json').write_text(json.dumps({str(x['id']): x['km'] for x in all_ if x['id'] in gaps}), encoding='utf8', newline='\n'); print(len(all_), 'bikes,', len(gaps), 'without km')
