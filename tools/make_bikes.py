"""Makes the used bikes of the course "Data collection and preparation". Everything in them is made up, and that's the point: we know the truth behind every gap.
    python tools/make_bikes.py        writes data/rain/adverts.csv (the raw adverts from three places, with every usual mistake, and adverts-truth.json), data/rain/bikes.csv (the adverts, with gaps), data/rain/unseen.csv (complete, only for checking the model) and data/rain/truth.json (what the gaps hide)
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
    return [dict(id=1000 + i, type=str(kind[i]), km=int(km[i]), city=str(r.choice(TOWNS)), year=int(NOW - age[i]), price_eur=int(price[i])) for i in range(n)]

def csv(rows, gaps=()):
    keys = list(rows[0]); return '\n'.join([','.join(keys)] + [','.join('' if k == 'km' and x['id'] in gaps else str(x[k]) for k in keys) for x in rows]) + '\n'

CITY = {'Lisbon': ['Lisbon', 'lisbon', 'LISBON ', 'Lisboa', 'Lisbn'], 'Krakow': ['Krakow', 'Kraków', 'krakow', 'Cracow'], 'Ghent': ['Ghent', 'Gent', 'ghent '], 'Porto': ['Porto', 'porto', 'Oporto'], 'Leipzig': ['Leipzig', 'leipzig', 'Leipzg'], 'Turin': ['Turin', 'Torino', 'turin'], 'Aarhus': ['Aarhus', 'Århus', 'aarhus'], 'Delft': ['Delft', 'delft', ' Delft']}
KIND = {'city': ['city', 'City bike', 'citybike'], 'touring': ['touring', 'Touring', 'trekking'], 'race': ['race', 'Race', 'road bike'], 'e-bike': ['e-bike', 'ebike', 'E-Bike']}
TEXT = {'city': ['Good for the way to work.', 'With basket and lights.', 'My daughter’s old bike.'], 'touring': ['Has seen half of Europe.', 'New chain, new tyres.', 'Ideal for long trips.'], 'race': ['Very light, very fast.', 'Carbon fork.', 'Only ridden in summer.'], 'e-bike': ['Battery lasts 70 km.', 'Service done in spring.', 'With charger.']}
CALL = ['Call 0171 39200{:02d}.', 'Mail: seller{:02d}@example.com', 'Ask for Vera, 0171-39200{:02d}.', 'WhatsApp +49 171 39200{:02d}']      # numbers that are kept free for films and books
POUND, MILE = 0.86, 1.609      # our fixed rate: 1 euro is 0.86 pounds

def dots(n): return f'{n:,}'.replace(',', '.')
def advert(b, i, place, r, day):
    """One bike as an advert in one of three places. Each place writes prices, dates and distances in its own way"""
    price = {'web': f"{b['price_eur']} €", 'app': f"{dots(b['price_eur'])},00 €", 'shop': f"£{round(b['price_eur'] * POUND):,}"}[place]
    km = {'web': str(b['km']), 'app': dots(b['km']), 'shop': f"{round(b['km'] / MILE):,} mi"}[place]
    date = {'web': day.isoformat(), 'app': day.strftime('%d.%m.%Y'), 'shop': day.strftime('%m/%d/%Y')}[place]
    if r.random() < (0.66 if b['type'] == 'city' else 0.07): km = ''
    note = str(r.choice(TEXT[b['type']])) + (' ' + str(r.choice(CALL)).format(i % 100) if r.random() < 0.3 else '')
    return dict(ad_id=f'{place[0].upper()}{i:04d}', source=place, type=str(r.choice(KIND[b['type']], p=[0.6, 0.2, 0.2])), city=str(r.choice(CITY[b['city']], p=[0.55] + [0.45 / (len(CITY[b['city']]) - 1)] * (len(CITY[b['city']]) - 1))), posted=date, year=b['year'], km=km, price=price, text=note)

def adverts(seed=21):
    import datetime
    r = np.random.default_rng(seed); base = bikes(240, 7); out, truth = [], {}
    def put(b, place, kind, change=None):
        i = len(out) + 1; day = datetime.date(2026, 9, 1) + datetime.timedelta(days=int(r.integers(0, 100))); a = advert(b, i, place, r, day)
        if change: a.update(change)
        out.append(a); truth[a['ad_id']] = dict(bike=b['id'], type=b['type'], city=b['city'], km=b['km'], price_eur=b['price_eur'], posted=day.isoformat(), kind=kind)
    odd = r.choice(240, 22, replace=False)
    for n, b in enumerate(base):
        place = str(r.choice(['web', 'app', 'shop'], p=[0.45, 0.35, 0.2])); k = list(odd).index(n) if n in odd else -1
        if k < 0: put(b, place, 'fine')
        elif k < 6: put(b, 'web', 'placeholder', dict(price='1 €'))
        elif k < 10: put(b, 'app', 'no price', dict(price='price on request'))
        elif k < 13: put(b, 'web', 'placeholder', dict(price='999999 €'))
        elif k < 17: put(b, 'web', 'cents', dict(price=f"{b['price_eur'] * 100} €"))
        else: b = {**b, 'price_eur': int(b['price_eur'] * 0 + 5200 + 400 * k)}; put(b, 'web', 'rare', dict(text='Collector’s item from 1952, in its original paint.'))
    for n in r.choice(240, 24, replace=False): put(base[n], str(r.choice(['app', 'shop'])), 'double') if n not in odd else None
    order = r.permutation(len(out)); return [out[i] for i in order], truth

def quoted(rows):
    q = lambda v: '"' + str(v).replace('"', '""') + '"' if any(c in str(v) for c in ',"') else str(v); keys = list(rows[0]); return '\n'.join([','.join(keys)] + [','.join(q(x[k]) for k in keys) for x in rows]) + '\n'

if __name__ == '__main__':
    all_ = bikes(240, 7); r = np.random.default_rng(11); gaps = {x['id'] for x in all_ if r.random() < (0.66 if x['type'] == 'city' else 0.07)}
    (OUT / 'bikes.csv').write_text(csv(all_, gaps), encoding='utf8', newline='\n'); (OUT / 'unseen.csv').write_text(csv(bikes(400, 99)), encoding='utf8', newline='\n')
    (OUT / 'truth.json').write_text(json.dumps({str(x['id']): x['km'] for x in all_ if x['id'] in gaps}), encoding='utf8', newline='\n'); print(len(all_), 'bikes,', len(gaps), 'without km')
    ads, truth = adverts(); (OUT / 'adverts.csv').write_text(quoted(ads), encoding='utf8', newline='\n'); (OUT / 'adverts-truth.json').write_text(json.dumps(truth, separators=(',', ':')), encoding='utf8', newline='\n'); print(len(ads), 'adverts')
