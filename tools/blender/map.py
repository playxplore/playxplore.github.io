# The course page of "Evals & error analysis": one long track past all stops.   blender -b -P tools/blender/map.py -- outdir wide|tall dusk|night|over|data [scale]
import sys, os, math, json, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit as K, bpy
out, kind, part = sys.argv[sys.argv.index('--') + 1:][:3]; k = float((sys.argv[sys.argv.index('--') + 1:] + [1])[3]); H = math.pi / 2; R = random.Random(8); os.makedirs(out, exist_ok=True)
WIDE = kind == 'wide'; ROWS = [4, 4, 4, 3, 3]; GAP = 11.2; W = 24 if WIDE else 9
if WIDE:
    TOP, FOOT = 17.5, -5 * GAP - 8; pts = [(-16, -.2)]; stops = []
    for r, n in enumerate(ROWS):
        y = -r * GAP; right = r % 2 == 0; xs = [-7.9, -2.65, 2.65, 7.9] if n == 4 else [-6.9, 0, 6.9]; xs = xs if right else xs[::-1]
        pts += [(x, y + (.55 if i % 2 else -.45)) for i, x in enumerate(xs)]; e = 1 if right else -1; stops += [(x, y) for x in xs]
        if r < 4: pts += [(e * 10.55, y - 1.3), (e * 11.0, y - 3.6), (e * 10.2, y - 5.5), (e * 10.5, y - 7.7), (e * 10.9, y - 9.6)]
    y = -5 * GAP; pts += [(10.3, y + 9.6), (10.9, y + 6.8), (8.6, y + 4.4), (3.5, y + 2.6), (-3, y + 2.5), (-7.2, y + .2), (-3.4, y - 2.3), (4, y - 2.1), (16, y - 2.6)]; stops.append((0, y))
else:
    STEP = 8.4; TOP, FOOT = 21.5, -18 * STEP - 8; pts = [(-7, 3.6), (-4.2, 3.7)]; stops = []
    for i in range(18): s = 1 if i % 2 else -1; pts += [(s * 2.85, -i * STEP + 1.5), (s * 3.0, -i * STEP - .6), (s * 2.75, -i * STEP - 2.7)]; stops.append((-s * 1.75, -i * STEP))
    y = -18 * STEP; pts += [(-2.9, y + 1.5), (-3.0, y - 1.6), (-.6, y - 3.6), (2.6, y - 3), (8, y - 3.4)]; stops.append((.9, y))
line = K.spline(pts, closed=False); sinT, cosT = math.sin(K.TILT), math.cos(K.TILT); HI = (TOP - FOOT) * sinT; px = round((1920 if WIDE else 960) * k); size = (px, round(px * HI / W))
if part == 'data':
    near = lambda x, y: min(range(len(line)), key=lambda i: (line[i].x - x) ** 2 + (line[i].y - y) ** 2)
    d = {'w': W, 'top': TOP, 'foot': FOOT, 'sin': round(sinT, 5), 'cos': round(cosT, 5), 'step': .48, 'line': [[round(p.x, 2), round(p.y, 2)] for p in line[::4]], 'stops': [[round(x, 2), round(y, 2)] for x, y in stops], 'at': [round(near((x if WIDE else -x * 1.65), y) * .12, 2) for x, y in stops]}
    json.dump(d, open(f'{out}/map-{kind}.json', 'w'), separators=(',', ':')); print('data', size, len(d['line'])); sys.exit()
S = K.fresh(samples=32, size=size, clear=part == 'over')
free = lambda x, y, m=1.5: all((p.x - x) ** 2 + (p.y - y) ** 2 > m * m for p in line[::5])

# ---------- one thing for every level; it stands around (x, y), and nothing is wider than about 4 ----------
def dice(x, y, z, c, a, s=.7):
    e = K.group(x, y, z, a)
    with K.within(e): K.box(0, 0, s / 2, s, s, s, c, .08); [K.ball(px_ * s * .27, -s / 2 - .005, s / 2 + pz * s * .27, .055, 'white', (1, .3, 1)) for px_, pz in ((-1, -1), (0, 0), (1, 1))]; [K.ball(q * s * .27, r * s * .27, s + .005, .055, 'white', (1, 1, .3)) for q in (-1, 1) for r in (-1, 1)]
def podium(x, y): [(K.box(x + dx, y, h / 2, .95, .9, h, 'cream', .04), K.text(str(n), x + dx, y - .47, h / 2, .42, 'red')) for dx, h, n in ((0, .8, 1), (-1, .5, 2), (1, .32, 3))]
def mic(x, y): K.cyl(x, y, .06, .3, .1, 'black'); K.cyl(x, y, .7, .035, 1.2, 'brass'); K.ball(x, y - .05, 1.42, .2, 'steel', (1, 1, 1.25)); K.ring(x, y - .05, 1.42, .205, .03, 'brass')
def snail(x, y):
    K.ball(x + .1, y, .14, .3, 'pine', (1.9, .7, .5)); K.cyl(x + .1, y, .5, .42, .34, 'plum', (H, 0, 0), .08); [K.ring(x + .1, y - .18, .5, r, .035, 'brass', (H, 0, 0)) for r in (.32, .19, .07)]; K.ball(x - .5, y, .32, .16, 'pine')
    for q in (-.07, .07): K.cyl(x - .56, y + q, .56, .02, .3, 'pine', (0, -.25, 0)); K.ball(x - .6, y + q, .73, .05, 'black')
def cone(x, y): K.box(x, y, .02, .3, .3, .04, 'black', .01); K.cyl(x, y, .22, .12, .38, 'orange', top=.03); K.cyl(x, y, .23, .085, .08, 'white', top=.065)
def wreck(x, y, a, c='cream'): e = K.racer(x, y, .02, c, a, lights=False); e.rotation_euler.x = .35; e.location.z = .16; [K.ball(x - .2 + i * .12, y + .05 * i, .75 + i * .24, .14 + i * .035, 'soot') for i in range(3)]; K.cyl(x + .75, y - .45, .06, .15, .11, 'rubber', bev=.03)
THINGS = [
    lambda x, y: (K.watch(x - .2, y + .3, .95, .12, 1.1, 1.1), K.peg(x + 1.15, y - .1, 0, 'red', -.2, 1.1, 'cap', arm=True), K.flag(x + 1.45, y - .1, 0, None, chequer=True)),
    lambda x, y: (K.screen(x, y + .7, 1.35, 2.7, 1.5), K.racer(x - .2, y + .53, 1.12, 'red', 0, s=1.2, lights=False), [K.peg(x - .9 + i * .62, y - .35, 0, c, math.pi, 1, 'cap' if i == 1 else None) for i, c in enumerate(('blue', 'yellow', 'mint', 'orange'))]),
    lambda x, y: (K.garage(x - 1.55, y + .6, 'red', w=1.35, d=1.2), K.garage(x, y + .6, 'blue', w=1.35, d=1.2), K.garage(x + 1.55, y + .6, 'yellow', w=1.35, d=1.2, open_=False), K.crane(x + .1, y - .65, .1, .85)),
    lambda x, y: (K.box(x, y + .7, .55, 2.6, .5, 1.1, 'pine', .03), [K.box(x - .9 + i * .45, y + .4, .95, .08, .05, .4, 'steel', .01, (0, .2 * (i % 2), 0)) for i in range(5)], K.box(x - .2, y - .2, .2, .7, .5, .4, 'steel', .04), K.racer(x - .2, y - .2, .42, 'blue', 0, lights=False), K.tyres(x + 1.2, y - .1, 3), K.can(x - 1.4, y - .1, .3, .75), K.peg(x + .75, y - .45, 0, 'orange', -.3, 1, 'cap', arm=True)),
    lambda x, y: (K.box(x, y + .2, .04, 3.8, 1.9, .08, 'sand', .04), K.box(x - 1, y + .3, .22, 1, .8, .12, 'red', .02, (0, -.35, 0)), K.ball(x + .5, y + .4, .06, .55, 'glass', (1.3, .7, .12)), [cone(x + .2 + i * .5, y - .45 + .16 * (i % 2)) for i in range(4)], K.racer(x - 1.1, y - .4, .1, 'mint', .1)),
    lambda x, y: (K.scales(x, y, 0, 1.05, .5), K.racer(x, y - .05, .41, 'yellow', 0, lights=False), K.peg(x + 1.5, y - .2, 0, 'mint', -.3, 1.1, 'cap', arm=True)),
    lambda x, y: (K.cyl(x, y + .1, .22, .75, .44, 'cream'), K.cyl(x, y + .1, .45, .8, .06, 'red'), K.robot(x, y + .1, .47, 0, 1.7), K.flag(x + .5, y, .55, 'yellow', s=1.35, lean=.35), K.flag(x - .5, y, .55, 'stop', s=1.1, lean=-.5)),
    lambda x, y: (K.box(x, y - .1, .3, 2.5, .5, .6, 'pine', .03), [K.peg(x - .8 + i * .8, y + .35, .22, c, 0, 1.1, h) for i, (c, h) in enumerate((('red', 'cap'), ('blue', 'top'), ('yellow', None)))], [K.box(x - .8 + i * .8, y - .36, .78, .3, .02, .34, ('go', 'go', 'stop')[i], .02) for i in range(3)], K.robot(x + 1.8, y - .3, 0, -.5, 1.3)),
    lambda x, y: (dice(x - .75, y, 0, 'red', .35, .95), dice(x + .6, y - .15, 0, 'blue', -.3, .8), K.peg(x + 1.6, y + .1, 0, 'plum', -.2, 1.1, 'top', arm=True)),
    lambda x, y: ([(K.box(x - 1.3 + i * .88, y + .3 + i * .1, .75, .8, .06, .62, 'white', .02), K.box(x - 1.36 + i * .88, y + .26 + i * .1, .86, .46, .02, .13, 'red', 0, (0, .7, 0)), K.box(x - 1.36 + i * .88, y + .26 + i * .1, .64, .46, .02, .13, 'red', 0, (0, -.7, 0)), K.cyl(x - 1.3 + i * .88, y + .34 + i * .1, .25, .04, .5, 'black')) for i in range(4)], K.tyres(x - 1.4, y - .5, 2), K.tyres(x - .85, y - .5, 2, 'red'), K.racer(x + .6, y - .45, 0, 'mint', .5)),
    lambda x, y: (K.gate(x, y + .3, -H, 2.9, ('stop', 'stop', 'amber', 'off', 'off')), K.racer(x - .55, y - .3, 0, 'red', -.1), K.racer(x + .8, y - .4, 0, 'blue', .05)),
    lambda x, y: (K.ball(x, y + .3, 0, 1.45, 'plum', (1.15, .8, .92)), [K.ring(x, y + .3, .5 + i * .3, 1.42 - i * .16 - i * i * .05, .025, 'brass') for i in range(3)], K.box(x, y - .86, .45, 1.0, .1, .9, 'black', .1), K.text('?', x, y - .93, .47, .8, 'glow'), cone(x - 1, y - 1), cone(x + 1, y - 1)),
    lambda x, y: (K.screen(x + .3, y + .7, 1.5, 2.4, 1.2, m='black'), [K.box(x - .1 + i * -.14, y + .6, 1.85 - i * .24, 1.5 - i * .26, .02, .12, ('go', 'go', 'amber', 'stop')[i], 0) for i in range(4)], snail(x - .2, y - .3)),
    lambda x, y: ([(K.box(x - .8 + i * .95, y + .3, .7, .66, .5, 1.4, c, .06), K.cyl(x - .8 + i * .95, y + .04, 1.05, .22, .04, 'paper', (H, 0, 0)), K.box(x - .8 + i * .95, y + .02, 1.1, .02, .02, .2, 'red', 0, (0, .5 - i, 0)), K.cyl(x - .8 + i * .95 + .38, y + .1, .75, .03, .6, 'rubber')) for i, c in enumerate(('red', 'yellow'))], K.can(x + 1.25, y - .1, .3, .9), K.can(x + 1.75, y + .25, -.2, .7), K.racer(x - .5, y - .65, 0, 'yellow', .05)),
    lambda x, y: (podium(x, y + .2), K.racer(x, y + .2, .81, 'blue', -.4, s=.8), K.racer(x - 1, y + .2, .51, 'red', -.4, s=.75), K.racer(x + 1, y + .2, .33, 'yellow', -.4, s=.75), K.cup(x + 1.95, y, s=1.1)),
    lambda x, y: (K.tower(x, y + .3, 0, 2.3), K.bush(x - 1, y), K.bush(x + 1.1, y + .3)),
    lambda x, y: (K.box(x - .9, y, .34, 1.1, .7, .68, 'orange', .06), K.box(x - .9, y - .355, .34, 1.0, .01, .12, 'white', 0), K.cyl(x - .5, y, .72, .1, .1, 'black'), wreck(x + .85, y + .05, .5)),
    lambda x, y: (mic(x, y - .2), K.box(x, y + .55, .9, 3, .1, 1.6, 'plum', .03), [K.ball(x - 1.2 + i * .6, y + .48, .5 + j * .55, .09, 'brass', (1, .3, 1)) for i in range(5) for j in range(3)], K.peg(x - .85, y, 0, 'blue', .2, 1.3, 'helmet', arm=True), K.peg(x + .85, y, 0, 'yellow', -.2, 1.3, 'top', arm=True)),
]
if part != 'over':
    K.box(0, (TOP + FOOT) / 2, -.2, W + 30, TOP - FOOT + 40, .3, 'grass', 0); K.road(line, closed=False)
    up = 2.7 if WIDE else .75
    for i, ((x, y), f) in enumerate(zip(stops, THINGS)): f(x + ({4: -.5, 8: .55, 12: -.6, 15: .3}.get(i, 0) if WIDE else 0), y + up)
    x, y = stops[-1]
    if WIDE:
        K.stand(-7.2, y + 5.3, 0, 9, 3, R); K.stand(6.2, y + 7.2, 0, 8, 3, R); K.cup(0, y + .5, 0, 3.4); K.cyl(0, y + .5, .05, 1.3, .16, 'cream'); [K.peg(1.9 + i * .7, y + .3 + .2 * (i % 2), 0, c, 0, 1.1, h, arm=True) for i, (c, h) in enumerate((('red', 'helmet'), ('blue', 'helmet'), ('yellow', 'cap')))]
        K.stand(5.4, 9.2, 0, 15, 5, R); K.tower(10.4, 5, 0, 2.8); [K.garage(-.4 + i * 1.9 - 0, 14.2, c, n=i + 1) for i, c in enumerate(('red', 'blue', 'yellow'))]; [K.flag(1.4 + i * 1.6, 12.6, 0, c, s=2.2, lean=0) for i, c in enumerate(('red', 'white', 'blue', 'white', 'yellow', 'mint'))]
    else: K.cup(.9, y + .2, 0, 2.4); K.cyl(.9, y + .2, .05, 1, .16, 'cream'); K.stand(1.5, 5.4, 0, 9, 3, R); K.garage(-3, 6, 'red', n=1)
    # woods on the free ground, thicker at the edges
    spots = 0
    for _ in range(5200):
        x, y = R.uniform(-W / 2 - .6, W / 2 + .6), R.uniform(FOOT - 1, TOP + 1.5); edge = abs(x) / (W / 2)
        if R.random() > (.12 + edge ** 5 if WIDE else .02 + edge ** 9): continue
        if not free(x, y, 1.75 if WIDE else 1.6): continue
        if any(abs(x - a) < (2.75 if WIDE else 2.4) and (-5.7 if WIDE else -4.6) < y - b < (4.3 if WIDE else 2.6) for a, b in stops): continue      # room for the thing and its sign
        if (x < 4 if WIDE else True) and y > 1.8 and not (WIDE and abs(x) > 10.8) and not (y > TOP - 1.5): continue      # the title
        if WIDE and (1 < x < 12 and 2 < y < 13.4 or -2 < x < 5 and 12 < y < 16.6): continue
        if any((x - a) ** 2 + (y - b) ** 2 < 1.1 for a, b in PLACED) if (PLACED := globals().setdefault('PLACED', [])) else False: continue
        PLACED.append((x, y)); s = R.uniform(.55, 1.25); (K.pine if R.random() < .74 else K.bush)(x, y, s); spots += 1
    print('trees', spots)
# lanterns, the start and the finish stand in front of the cars, so they are drawn twice
K.layer('over'); n = len(line)
for i in range(40, n - 20, 46 if WIDE else 40): s = K.sides(line, i, False); q = line[i] - s * 1.35 * (1 if s.y > 0 else -1); (WIDE or all(abs(q.x - a) > 2.3 or not -3.6 < q.y - b < 2.6 for a, b in stops)) and K.lantern(q.x, q.y, 1.15, 0 if part == 'dusk' else 55)
cx, cy = stops[-1]; K.cup(cx, cy + (.5 if WIDE else .2), 0, 3.4 if WIDE else 2.4)      # cars pass behind it
i = 48 if WIDE else min(range(n), key=lambda j: abs(line[j].y - .3)); p = K.on(line, i * .12); K.gate(p[0], p[1], p[3]); i = n - (90 if WIDE else 46); p = K.on(line, i * .12); K.gate(p[0], p[1], p[3], lamps=('go',) * 5)
if part == 'night' or part == 'over': [K.point((x + dx, y + (1.2 if WIDE else .4), 2.4), 130, (1, .68, .36), .3) for x, y in stops for dx in (-1.3, 1.3)]
(K.dusk if part == 'dusk' else K.night)(); K.flat(0, (TOP + FOOT) / 2, W); K.shoot(f'{out}/{kind}-{part}.png'); print('size', size)
