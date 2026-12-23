"""Makes the data of the SQL course: one small grand hotel, invented from start to end. It writes data/hotel.sql, which SQLite can load, in Python and in the browser.

    python tools/make_hotel.py          writes the file and tries out one question for every level

Everybody in it is made up. The same seed gives the same hotel every time, so the answers in the course never change."""
import random, sqlite3, datetime as D
from pathlib import Path
R = random.Random(312); OUT = Path(__file__).parent.parent / "data" / "hotel.sql"
FIRST = "Ada Bruno Clara Dora Emil Flora Georg Hanna Igor Julia Karl Lena Milo Nora Oskar Paula Quinn Rosa Simon Tilda Ugo Vera Wanda Xaver Yara Zeno Anton Bella Cosmo Delia".split()
LAST = "Falk Moreau Lindqvist Okafor Petrov Sato Brandt Costa Dufour Engel Ferrari Grieg Haller Ivanova Jansen Keller Laurent Meyer Novak Orlov Pereira Quist Rossi Silva Tanaka Urban Vogel Weiss Yilmaz Zimmer".split()
CITY = ["Vienna", "Paris", "Lisbon", "Oslo", "Prague", "Milan", "Lagos", "Kyoto", "Cairo", None]
SCHEMA = """
CREATE TABLE rooms  (room INTEGER PRIMARY KEY, floor INTEGER NOT NULL, kind TEXT NOT NULL, price INTEGER NOT NULL);
CREATE TABLE guests (guest_id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);
CREATE TABLE stays  (stay_id INTEGER PRIMARY KEY, guest_id INTEGER NOT NULL REFERENCES guests, room INTEGER NOT NULL REFERENCES rooms, arrived TEXT NOT NULL, nights INTEGER NOT NULL);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, stay_id INTEGER NOT NULL REFERENCES stays, day TEXT NOT NULL, item TEXT NOT NULL, amount INTEGER NOT NULL);
CREATE TABLE staff  (staff_id INTEGER PRIMARY KEY, name TEXT NOT NULL, job TEXT NOT NULL, boss_id INTEGER REFERENCES staff);
CREATE TABLE keylog (log_id INTEGER PRIMARY KEY, room INTEGER NOT NULL REFERENCES rooms, taken_at TEXT NOT NULL, back_at TEXT, staff_id INTEGER REFERENCES staff, guest_id INTEGER REFERENCES guests);
CREATE TABLE calls  (call_id INTEGER PRIMARY KEY, room INTEGER NOT NULL REFERENCES rooms, called_at TEXT NOT NULL, wish TEXT NOT NULL);
CREATE TABLE luggage (piece_id INTEGER PRIMARY KEY, guest_id INTEGER NOT NULL REFERENCES guests, kind TEXT NOT NULL, tag INTEGER NOT NULL);
CREATE TABLE lost   (item_id INTEGER PRIMARY KEY, room INTEGER NOT NULL REFERENCES rooms, found_on TEXT NOT NULL, item TEXT NOT NULL);
"""
LAST_NIGHT = D.datetime(1928, 11, 17)
VERA, VALERIE = 88, 231      # one person, two names in the book

def build():
    rooms = []
    for f in range(1, 7):
        for n in range(1, 13):
            kind = "suite" if n == 12 else "double" if n % 3 else "single"; rooms.append((f * 100 + n, f, kind, {"single": 9, "double": 14, "suite": 32}[kind] + f))
    names = [f"{a} {b}" for a in FIRST for b in LAST]; R.shuffle(names); guests = [(i + 1, names[i], R.choice(CITY)) for i in range(240)]; guests[VERA - 1] = (VERA, "Vera Quist", "Vienna"); guests[VALERIE - 1] = (VALERIE, "Valerie Falk", None)
    staff = [(1, "Madame Odile", "manager", None), (2, "Mr. Heron", "night porter", 1), (3, "Piet", "page", 2), (4, "Ilse", "maid", 1), (5, "Bela", "maid", 4), (6, "Tomas", "lift operator", 2), (7, "Greta", "cook", 1), (8, "Fritz", "waiter", 7)]
    stays, busy, sid = [], {}, 0
    for day in range(60):
        date = LAST_NIGHT.date() - D.timedelta(days=59 - day)
        for r in R.sample(rooms, 11):
            if busy.get(r[0], date) > date: continue
            n = R.choice([1, 1, 2, 2, 3, 4, 6]); sid += 1; stays.append((sid, R.choice(guests[:225])[0], r[0], date.isoformat(), n)); busy[r[0]] = date + D.timedelta(days=n)      # guests 226 to 240 are in the book, but never came
    items = [("breakfast", 2), ("dinner", 6), ("champagne", 11), ("telephone call", 1), ("laundry", 3), ("theatre tickets", 8)]; orders = []
    for s in stays:
        for _ in range(R.choice([0, 0, 1, 2, 3, 5])): it = R.choice(items); orders.append((len(orders) + 1, s[0], (D.date.fromisoformat(s[3]) + D.timedelta(days=R.randrange(s[4]))).isoformat(), it[0], it[1] * R.choice([1, 1, 2])))
    log = []
    for s in stays:
        for d in range(s[4]):
            day = D.datetime.fromisoformat(s[3]) + D.timedelta(days=d)
            if day > LAST_NIGHT: continue
            out = day + D.timedelta(hours=17, minutes=R.randrange(180)); log.append([s[2], out, out + D.timedelta(minutes=R.randrange(60, 300)), None, s[1]])
            if R.random() < .35: m = day + D.timedelta(hours=9, minutes=R.randrange(150)); log.append([s[2], m, m + D.timedelta(minutes=R.randrange(15, 50)), R.choice([4, 5]), None])
    return rooms, guests, stays, orders, staff, log

def text(v): return "NULL" if v is None else str(v) if isinstance(v, int) else "'" + str(v).replace("'", "''") + "'"
if __name__ == "__main__":
    rooms, guests, stays, orders, staff, log = build()
    # the case. Vera Quist lives in 312 from 6 to 10 November and forgets her violin there. A week later she comes back as Valerie Falk, into 508, and telephones for a page at 23:35.
    # Piet, the page, takes the key to 312 at 23:40, and it never comes back
    night = LAST_NIGHT.date(); leaves = lambda s: D.date.fromisoformat(s[3]) + D.timedelta(days=s[4])
    stays = [s for s in stays if not (s[2] == 312 and leaves(s) > D.date(1928, 11, 6)) and not (s[2] == 508 and leaves(s) > night) and s[1] not in (VERA, VALERIE)]
    ok = {s[0] for s in stays}; orders = [o for o in orders if o[1] in ok]; rooms_of = {(s[1], s[2]) for s in stays}; log = [l for l in log if l[4] is None or (l[4], l[0]) in rooms_of]; log = [l for l in log if not (l[0] == 312 and l[1].date() > D.date(1928, 11, 6))]
    top = max(s[0] for s in stays); vera, valerie = (top + 1, VERA, 312, "1928-11-06", 4), (top + 2, VALERIE, 508, "1928-11-17", 2); stays += [vera, valerie]; n = max(o[0] for o in orders)
    orders += [(n + 1, vera[0], "1928-11-07", "theatre tickets", 8), (n + 2, vera[0], "1928-11-08", "dinner", 6), (n + 3, valerie[0], "1928-11-17", "dinner", 6)]
    log += [[312, D.datetime(1928, 11, 6 + d, 18, 10 + d * 7), D.datetime(1928, 11, 6 + d, 23, 5 + d * 9), None, VERA] for d in range(4)] + [[508, D.datetime(1928, 11, 17, 19, 25), D.datetime(1928, 11, 17, 21, 50), None, VALERIE], [312, LAST_NIGHT + D.timedelta(hours=23, minutes=40), None, 3, None]]
    log.sort(key=lambda l: l[1]); f = lambda d: d and d.strftime("%Y-%m-%d %H:%M"); log = [(i + 1, l[0], f(l[1]), f(l[2]), l[3], l[4]) for i, l in enumerate(log)]
    remap = {o[0]: i + 1 for i, o in enumerate(orders)}; orders = [(remap[o[0]],) + o[1:] for o in orders]
    Q = random.Random(508); wishes = ["a taxi", "more towels", "the morning paper", "a wake-up call", "tea with lemon", "a doctor", "an ironing board", "a table for two"]; calls = []
    for s in stays:
        for d in range(s[4]):
            day = D.datetime.fromisoformat(s[3]) + D.timedelta(days=d)
            if day <= LAST_NIGHT and day >= LAST_NIGHT - D.timedelta(days=6) and Q.random() < .5: calls.append([s[2], day + D.timedelta(hours=Q.randrange(7, 23), minutes=Q.randrange(60)), Q.choice(wishes)])
    calls = [c for c in calls if c[0] != 508 or c[1] < LAST_NIGHT] + [[508, LAST_NIGHT + D.timedelta(hours=23, minutes=35), "the page, and quietly"]]; calls.sort(key=lambda c: c[1]); calls = [(i + 1, c[0], f(c[1]), c[2]) for i, c in enumerate(calls)]
    tags = [t for t in range(100, 700) if t not in (477, 478)]; Q.shuffle(tags); luggage = []
    for g in sorted({s[1] for s in stays}): luggage += [[g, Q.choice(["suitcase", "trunk", "hat box", "travel bag"]), tags.pop()] for _ in range(Q.choice([1, 1, 2, 3])) if g not in (VERA, VALERIE)]
    luggage += [[VERA, "violin case", 477], [VERA, "suitcase", 478], [VALERIE, "suitcase", 478]]; luggage.sort(key=lambda l: l[0]); luggage = [(i + 1, *l) for i, l in enumerate(luggage)]
    lost = [(1, 204, "1928-10-02", "umbrella"), (2, 611, "1928-10-09", "left glove"), (3, 107, "1928-10-15", "novel in French"), (4, 410, "1928-10-21", "opera glasses"), (5, 312, "1928-11-10", "violin"), (6, 503, "1928-11-12", "silver lighter"), (7, 209, "1928-11-15", "right glove")]
    sql = "-- The grand hotel of the SQL course. Everybody in it is made up. Made by tools/make_hotel.py\n" + SCHEMA
    for t, rows in (("rooms", rooms), ("guests", guests), ("staff", staff), ("stays", stays), ("orders", orders), ("keylog", log), ("calls", calls), ("luggage", luggage), ("lost", lost)): sql += f"INSERT INTO {t} VALUES\n" + ",\n".join("(" + ",".join(map(text, r)) + ")" for r in rows) + ";\n"
    OUT.write_text(sql, encoding="utf-8"); db = sqlite3.connect(":memory:"); db.execute("PRAGMA foreign_keys = ON"); db.executescript(sql)
    print(f"{OUT.name}: {len(sql) / 1000:.0f} KB,", ", ".join(f"{t} {db.execute(f'SELECT count(*) FROM {t}').fetchone()[0]}" for t in ("rooms", "guests", "staff", "stays", "orders", "keylog", "calls", "luggage", "lost")), "| broken links:", len(db.execute("PRAGMA foreign_key_check").fetchall()))
    TRY = [
        ("keyrack: one row", "SELECT * FROM rooms WHERE room = 312"),
        ("showme: columns, order", "SELECT room, price FROM rooms ORDER BY price DESC LIMIT 3"),
        ("only: filter", "SELECT count(*) FROM rooms WHERE kind = 'double' AND price < 17"),
        ("emptyhook: wrong, with = NULL", "SELECT count(*) FROM keylog WHERE back_at = NULL"),
        ("emptyhook: right, with IS NULL", "SELECT room, taken_at FROM keylog WHERE back_at IS NULL"),
        ("howmany: totals", "SELECT count(*), sum(amount), round(avg(amount), 2) FROM orders"),
        ("piles: groups", "SELECT item, count(*) n, sum(amount) s FROM orders GROUP BY item ORDER BY s DESC LIMIT 3"),
        ("sieve: having", "SELECT room, count(*) n FROM stays GROUP BY room HAVING n >= 8 ORDER BY n DESC LIMIT 3"),
        ("match: join", "SELECT g.name, s.room, s.nights FROM stays s JOIN guests g ON g.guest_id = s.guest_id ORDER BY s.nights DESC, s.stay_id LIMIT 2"),
        ("noshow: left join", "SELECT count(*) FROM guests g LEFT JOIN stays s ON s.guest_id = g.guest_id WHERE s.stay_id IS NULL"),
        ("double: nights, right", "SELECT sum(nights) FROM stays"),
        ("double: nights, wrong after a join", "SELECT sum(s.nights) FROM stays s JOIN orders o ON o.stay_id = s.stay_id"),
        ("stepwise: with", "WITH bill AS (SELECT stay_id, sum(amount) total FROM orders GROUP BY stay_id) SELECT count(*) FROM bill WHERE total > (SELECT avg(total) FROM bill)"),
        ("ranking: window", "SELECT floor, room, n, rank() OVER (PARTITION BY floor ORDER BY n DESC) p FROM (SELECT r.floor, r.room, count(*) n FROM stays s JOIN rooms r USING (room) GROUP BY r.room) LIMIT 2"),
        ("fast: before the index", "EXPLAIN QUERY PLAN SELECT * FROM keylog WHERE room = 312"),
        ("the case: who called just before", "SELECT room, called_at, wish FROM calls WHERE called_at BETWEEN '1928-11-17 23:00' AND '1928-11-17 23:40'"),
        ("the case: one tag, two names", "SELECT tag, count(DISTINCT guest_id) n FROM luggage GROUP BY tag HAVING n > 1"),
        ("the case: whose", "SELECT g.name, s.room, s.arrived, s.nights FROM guests g JOIN luggage l USING (guest_id) JOIN stays s USING (guest_id) WHERE l.tag = 478"),
        ("the case: forgotten in 312", "SELECT * FROM lost WHERE room = 312"),
        ("the case", "SELECT k.room, k.taken_at, t.name, t.job, b.name FROM keylog k JOIN staff t USING (staff_id) LEFT JOIN staff b ON b.staff_id = t.boss_id WHERE k.back_at IS NULL"),
    ]
    for name, q in TRY: print(f"  {name:36}", db.execute(q).fetchall())
    db.execute("CREATE INDEX by_room ON keylog (room)"); print(f"  {'fast: after the index':36}", db.execute("EXPLAIN QUERY PLAN SELECT * FROM keylog WHERE room = 312").fetchall())
    db.commit(); before = db.execute("SELECT sum(price) FROM rooms").fetchone()[0]; db.execute("UPDATE rooms SET price = 1"); wrong = db.execute("SELECT sum(price) FROM rooms").fetchone()[0]; db.rollback(); print(f"  {'change: forgot WHERE, then ROLLBACK':36}", before, "→", wrong, "→", db.execute("SELECT sum(price) FROM rooms").fetchone()[0])
