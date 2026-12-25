# The films of "Evals & error analysis", acted out in the miniature world.   blender -b -P tools/blender/film.py -- <film> <outdir> [samples] [every nth frame] [width]
# When each line is spoken comes from films/out/evals-<film>.json (films/evals.py). Every film has shots: a function that builds a set and returns tick(t), and a camera.
import sys, os, math, random, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, kit as K, scenes as Z
from mathutils import Vector
H = math.pi / 2; FPS = 24; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); FONT = os.path.join(ROOT, 'films/assets/evals/barlow-800.ttf'); BOLD = os.path.join(ROOT, 'films/assets/evals/barlow-600.ttf')
ease = lambda x: (lambda v: v * v * (3 - 2 * v))(max(0, min(1, x))); clamp = lambda x, a=0, b=1: max(a, min(b, x)); mix = lambda a, b, k: a + (b - a) * k
back = lambda x: (lambda v: 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2)(clamp(x))      # comes a little too far, and then sits


# ---------- things for films ----------
def heaven(n):
    """The sky behind everything: from the evening (n = 0) to the night (1), with stars."""
    m = bpy.data.materials.new('heaven'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); r = N.new('ShaderNodeValToRGB'); g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeSeparateXYZ'); q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = 0; q.inputs[2].default_value = 26; L.new(g.outputs['Position'], x.inputs[0]); L.new(x.outputs[2], q.inputs[0]); L.new(q.outputs[0], r.inputs[0]); L.new(r.outputs[0], e.inputs[0]); L.new(e.outputs[0], o.inputs[0])
    day, dark = [(0, (.95, .34, .12)), (.3, (.62, .17, .2)), (.62, (.16, .08, .24)), (1, (.05, .045, .16))], [(0, (.035, .085, .2)), (.3, (.018, .04, .13)), (.62, (.009, .018, .07)), (1, (.005, .009, .04))]; c = r.color_ramp; c.elements[0].position = 0; c.elements[1].position = 1; c.elements.new(.3); c.elements.new(.62)
    for k, (a, b) in zip(sorted(c.elements, key=lambda z: z.position), zip(day, dark)): k.color = (*[mix(u, v, min(1, n * 1.5)) for u, v in zip(a[1], b[1])], 1)
    K.M['heaven'] = m; bpy.ops.mesh.primitive_plane_add(size=1); p = bpy.context.object; d = p.data; bpy.data.objects.remove(p); d.materials.append(m); K.put(d, (0, 34, 12), (H, 0, 0), (120, 34, 1)); R = random.Random(7); K.M.get('star') or K.mat('star', (1, .95, .8), 1, emit=2.2); [K.ball(R.uniform(-34, 36), 33, R.uniform(9, 24), R.choice((.05, .07, .1)), 'star') for _ in range(int(20 + 70 * n))]
def lab(t, x, y, z, size, m='black', rot=(H, 0, 0), font=FONT, align='CENTER'): return K.text(t, x, y, z, size, m, rot, .012, font, align)
class Card:
    """A sign with words. It pops up at show(t)."""
    def __init__(s, t, x, y, z, size=.3, c='white', ink='black', w=None, tilt=-.16, font=BOLD, pole=False):
        n_ = f'card-{c}'; n_ in K.M or K.mat(n_, {'white': (.93, .89, .8)}.get(c, K.COL.get(c, (.9, .9, .9))), .95, emit=.22 if c == 'white' else .1); c = n_; 'ink' in K.M or (K.mat('ink', (.008, .008, .01), 1), K.mat('chalk', (.95, .93, .88), 1, emit=.25)); ink = {'black': 'ink', 'white': 'chalk'}[ink]; lines = t.split('\n'); W = w or max(sum(.28 if q in ' il.,!’:“”' else .72 if q in 'mwMW' else .6 if q.isupper() else .47 for q in l) for l in lines) * size + size * 1.1; h = len(lines) * size * 1.12 + size * .75; s.g = K.group(x, y, z)
        with K.within(s.g): K.box(0, 0, 0, W, .07, h, c, .05); [lab(l, 0, -.045, (len(lines) - 1) * size * .56 - i * size * 1.12, size, ink, font=font) for i, l in enumerate(lines)]; pole and K.cyl(0, .02, -h / 2 - (z - h / 2) / 2, .03, max(.05, z - h / 2), 'brass')
        s.g.rotation_euler.x = tilt; s.g.scale = (.001,) * 3
    def show(s, t, off=1e9): k = back(t / .42) if t < off else 1 - ease((t - off) / .25); s.g.scale = (max(.001, k),) * 3
def car(c, n=None, s=1): return K.racer(0, 0, 0, c, 0, n=n, s=s)
def on(L, d, e, off=0, z=.06, spin=0): x, y, h, a = K.on(L, max(0, min(d, (len(L) - 2) * .12)), off); e.location = (x, y, h + z); e.rotation_euler = (0, 0, a + spin)
class Lamp:
    """A lamp that can change its colour."""
    def __init__(s, x, y, z, r=.16, ring=True): s.o = {m: K.ball(x, y, z, r, m) for m in ('off', 'go', 'stop', 'amber')}; ring and K.ring(x, y + .02, z, r * 1.08, r * .14, 'black', (H, 0, 0)); s.set('off')
    def set(s, m): [setattr(o, 'hide_render', k != m) for k, o in s.o.items()]
def crowd(x, y, a=0, n=16, rows=4, seed=3): return K.stand(x, y, a, n, rows, random.Random(seed))
def wood(seed=1, y0=6.5, far=15, n=40, x0=-18, x1=20): R = random.Random(seed); [K.pine(R.uniform(x0, x1), R.uniform(y0, far), R.uniform(1, 2.1)) for _ in range(n)]
def hop(g, t, z=0, h=.16, speed=9): g.location.z = z + abs(math.sin(t * speed)) * h
def burn(x, y, z, s=1): return [K.ball(x + dx * s, y + dy * s, z, round(r * s, 3), 'fire', (1, 1, 1.5)) for dx, dy, r in ((0, 0, .2), (.16, .05, .13), (-.15, .06, .14), (.03, -.1, .11))]
def flicker(F, t, z, s=1): [(setattr(o.location, 'z', z + .1 * s * math.sin(t * 9 + i * 2)), setattr(o, 'scale', (1 + .2 * math.sin(t * 13 + i), 1, 1.5 + .5 * math.sin(t * 11 + i * 3)))) for i, o in enumerate(F)]
def puff(x, y, z, n=7): return [K.ball(x, y, z, .2, 'soot') for _ in range(n)]
def rise(P, x, y, z, t, s=1): [(setattr(o, 'location', (x + math.sin(t * 1.3 + i) * .12 * q * 3, y, z + q * 2.6 * s)), setattr(o, 'scale', ((.4 + q * 1.7) * s * (1 if q < .85 else (1 - q) / .15 + .01),) * 3)) for i, o in enumerate(P) for q in [((t * .33 + i / len(P)) % 1)]]
class Board:
    """The big black board: lines of light that appear one after the other."""
    def __init__(s, x, y, z, w, h, rows, size=None): size = size or (.44 if len(rows) > 2 else .8); K.screen(x, y, z, w, h, m='black'); s.r = [(lab(t, x - w / 2 + .3, y - .09, z + h / 2 - .1 - size * .8 - i * size * 1.45, size, m, align='LEFT')) for i, (t, m) in enumerate(rows)]; s.set(0)
    def set(s, n): [setattr(o, 'hide_render', i >= n) for i, o in enumerate(s.r)]


# ---------- the shots. Each one builds its set around (0, 0) and gives back tick(t) and the camera: cam(t) = (place, looks at, lens) ----------
# at(i): when line i begins, counted from the beginning of the shot. T: how long the shot is
def straight(at, T, runs, gate='go', board=None, stand=True, times=None):
    """Cars on a straight with a finish gate. runs: (colour, number, lane, [(time, place) …]), place from 0 (left) to 1 (the finish)."""
    L = K.spline([(-16, -1.2), (-6, -1.5), (0, -1.2), (6, -1.6), (18, -.9)], closed=False); K.road(L, closed=False, w=1.15, lanes=(-.6, 0, .6)); K.gate(4.2, -1.5, -.03, 3.1, (gate,) * 5); stand and crowd(5.4 if board else 1, 3.6, 0, 13 if board else 22, 5); G = [(car(c, n), o, k) for c, n, o, k in runs]; b = Board(-2.1, 2.4, 2.5, 5.2, 2.9, board) if board else None
    def tick(t):
        for e, o, k in G:
            p = k[0][1]
            for (a, x), (z, y) in zip(k, k[1:]):
                if t >= a: p = mix(x, y, ease((t - a) / max(.01, z - a)))
            on(L, 7.5 + p * 13, e, o)
        if b: b.set(sum(t > q for q in (times or [i * .9 + .5 for i in range(len(b.r))])))
    m_ = .02 if board else .13
    return tick, lambda t: ((-.6 + t * m_, -11, 4.6), ((.5 if board else .9) + t * m_ * .8, -.3, 1), 35)
def fire_talk(at, T, second=True):
    e = K.racer(.6, -.2, .02, 'cream', .25, s=1.5, n=7); F = burn(.1, -.2, .95, 1.3); P = puff(0, 0, 0, 8); v = K.peg(-1.7, -.5, 0, 'blue', .5, 1.6, arm=True); r = K.robot(4.6, .2, 0, -.5, 1.9); a = Card('THERE ARE FLAMES\nCOMING OUT OF MY CAR', -2.5, 1.4, 2.7, .34); b = Card('Sounds like you might\nhave a hot motor!', 4.5, 1.6, 2.9, .34, 'red', 'white'); crowd(1, 5, 0, 18, 4)
    def tick(t): flicker(F, t, .95, 1.3); rise(P, .1, -.1, 1.3, t, 1.2); hop(v, t, 0, .2); a.show(t - at(0) - 2.3); b.show(t - at(1) - 1.7 if second else -1); r.rotation_euler.z = -.5 + .12 * math.sin(t * 2)
    return tick, lambda t: ((.2 + t * .1, -9.6 + t * .1, 3.5), (1.1, .2, 1.45), 34)
def helper_changes(at, T):
    """Three quick laps, three green lamps, and somebody who's happy too early."""
    L = K.spline([(-16, -1.4), (-5, -1.6), (1, -1.3), (16, -1.7)], closed=False); K.road(L, closed=False); e = car('red', 1); lamps = [Lamp(1.2 + i * 1.1, 1.3, 2.7, .36) for i in range(3)]; K.box(2.3, 1.45, 2.7, 3.9, .3, 1.2, 'black', .1); [K.cyl(x, 1.5, 1.1, .05, 2.2, 'brass') for x in (.7, 3.9)]; m = K.peg(-1.4, .6, 0, 'plum', .3, 1.6, 'top', arm=True); c = Card('It feels better now!', -2.2, 1.2, 3.0, .42, 'yellow')
    def tick(t): [l.set('go' if t > 2.5 + i * .6 else 'off') for i, l in enumerate(lamps)]; on(L, 6 + (t * 9) % 20, e); hop(m, max(0, t - 3.8), 0, .3 if t > 3.8 else 0); c.show(t - 4.45)
    return tick, lambda t: ((.4, -10 + t * .15, 3.8), (.7, .2, 1.5), 34)
def cinema(at, T, cards):
    """The audience in front of the big screen. cards: (when, words, colour, colour of the words)."""
    K.screen(0, 2.6, 2.6, 7.4, 3.9); R = random.Random(2); P = []
    for j in range(3):
        for i in range(8): x = -3.9 + i * 1.1 + .5 * (j % 2); K.box(x, -1 - j, .14, .85, .45, .28, 'pine', .04); P.append(K.peg(x, -1 - j, .28, R.choice(('red', 'blue', 'yellow', 'mint', 'orange', 'plum')), math.pi, 1.25, R.choice((None, None, 'cap', 'top'))))
    C = [(w, o, Card(t, 0, 2.42, z, s, c, ink, tilt=0)) for w, o, t, c, ink, z, s in cards]
    def tick(t): [c.show(t - w, o - w) for w, o, c in C]; [setattr(p.rotation_euler, 'x', .05 * math.sin(t * 2.1 + i * 1.3)) for i, p in enumerate(P)]
    return tick, lambda t: ((-.8 + t * .12, -10.8 + t * .22, 3.9), (0, 1.6, 2.0), 32)
def yard(at, T, sorted_at=0, names=('made up', 'wrong number', 'no help')):
    """Wrecks everywhere, and then every one drives into its garage."""
    col = ('blue', 'yellow', 'mint'); [K.garage(-4 + i * 4, 3, c, w=3, d=2.4) for i, c in enumerate(col)]; N = [Card(n, -4 + i * 4, 1.3, 2.75, .42, 'white', tilt=0) for i, n in enumerate(names)]; R = random.Random(6); W = []
    mix_ = [0] * 8 + [1] * 6 + [2] * 4; R.shuffle(mix_)      # as in our 180 answers: 16 made up, 11 wrong numbers, 9 without help
    for i in range(18): c = mix_[i]; W.append((car(col[c], None, 1.0), R.uniform(-6, 6.4), R.uniform(-3.4, .4), R.uniform(0, 6.28), c, i))
    def tick(t):
        [n.show(t - sorted_at - .2 - i * .25) for i, n in enumerate(N)]; seen = [0, 0, 0]
        for e, x, y, a, c, i in W: k = ease((t - sorted_at - .9 - i * .13) / 1.5) if sorted_at < 90 else 0; q = seen[c]; seen[c] += 1; tx, ty = -4 + c * 4 + (q % 2 - .5) * 1.45, 1.1 - (q // 2) * 1.0; e.location = (mix(x, tx, k), mix(y, ty, k), .04); d = math.atan2(ty - y, tx - x); w = a + ((d - a + math.pi) % (2 * math.pi) - math.pi); e.rotation_euler.z = a if k <= 0 else mix(mix(a, w, ease(k * 4)), w + ((H - w + math.pi) % (2 * math.pi) - math.pi), ease((k - .75) * 4)); e.scale = (mix(1, .95, k),) * 3
    return tick, lambda t: ((-.8 + t * .1, -12 + t * .1, 6.2), (.1, .2, .7), 34)
def close_wrecks(at, T, cards):
    """The tow truck goes past the wrecks, and each one gets a note."""
    X = [-3.6, 0, 3.6]; W = [K.racer(x, .3, .1, c, .3 + i, s=1.35, lights=False) for i, (x, c) in enumerate(zip(X, ('blue', 'blue', 'yellow')))]; [setattr(w.rotation_euler, 'x', .25) for w in W]; tr = K.crane(0, 0, 0, 1.3); C = [(w, Card(t, X[i], 1.3, 2.15, .32, c, ink)) for i, (w, t, c, ink) in enumerate(cards)]; P = puff(0, 0, 0, 6); K.stand(0, 5.4, 0, 20, 3, random.Random(2))
    def tick(t): tr.location = (-9 + t * 2.4, -1.7, .02); [c.show(t - w) for w, c in C]; rise(P, 4.6, .9, .7, t, .5)
    return tick, lambda t: ((-1.4 + t * .32, -9.6, 3.3), (-.4 + t * .1, .4, 1.05), 34)
def bench(at, T, show=0, flame=False, stop=1e9, bad=True):
    """The workshop: the car on the lift, two piles with how often and how bad."""
    K.box(0, 3, 1.6, 11, .2, 3.2, 'pine', .04); [K.box(-4.6 + i * .7, 2.86, 2.2 - .12 * (i % 3), .1, .06, .8, 'steel', .02, (0, .16 * (i % 3 - 1), 0)) for i in range(5)]; K.box(-2.6, .2, .4, 1.5, .9, .8, 'steel', .06); e = K.racer(-2.6, .2, .82, 'cream', .15, s=1.45, n=7, lights=False); m = K.peg(-4.3, -.7, 0, 'orange', .5, 1.55, 'cap', arm=True); F = burn(-2.9, .2, 1.6, 1.1) if flame else []; P = puff(0, 0, 0, 7) if flame else []; K.tyres(5.3, .8, 4)
    pile = [K.cyl(x, .5, .09 + i * .16, .5, .15, c) for x, c, n in ((.8, 'blue', 16), (2.6, 'yellow', 11), (4.2, 'red', 6)) for i in range(n)]; A = [Card(t, x, -.6, .55, .34, tilt=-.3) for t, x in (('16', .8), ('11', 2.6), ('6', 4.2))]; B = Card('how bad: 10', 4.0, .2, 2.0, .36, 'red', 'white'); S = Card('STOP', 1.4, .9, 2.0, 1.1, 'red', 'white')
    def tick(t): flicker(F, t, 1.65, 1.1); flame and rise(P, -2.8, .3, 2, t); [setattr(o, 'scale', (1, 1, 1) if t > show + .2 + i * .035 else (.001,) * 3) for i, o in enumerate(pile)]; [c.show(t - show - 1.3 - i * .2) for i, c in enumerate(A)]; B.show(t - show - 2.9 if bad else -1); S.show(t - stop); hop(m, t, 0, .06, 5)
    return tick, lambda t: ((-.4 + t * .1, -10.4 + t * .12, 3.7), (.3, .4, 1.35), 34)
def sandpit(at, T, cards, loop=True):
    """The test track with its corners. New signs pop up."""
    K.box(1, .6, .03, 11, 4.8, .1, 'sand', .06); L = K.spline([(-16, -2.2), (-6, -2.1), (-1, -1.7), (4, -2.1), (16, -1.5)], closed=False); K.road(L, closed=False, w=.8, lanes=(-.25, .25)); e = [car('mint', 4), car('red', 1)]; [Z.cone(-3.4 + i * .8, -.5 + .25 * (i % 2), 1.2) for i in range(6)]; K.ball(-3.2, 1.6, .05, .9, 'glass', (1.4, .7, .08))
    for i in range(40 if loop else 0): a = i / 40 * 2 * math.pi; K.box(4 + math.sin(a) * 1.4, 1 + i * .012, 1.55 - math.cos(a) * 1.4, .25, .8, .06, 'red' if i % 2 else 'cream', .01, (0, -a, 0))
    y = car('yellow', 3, .8); C = [(w, Card(t, x, 1.9, z, s, c, ink, pole=True)) for w, t, x, z, s, c, ink in cards]
    def tick(t):
        [on(L, 2 + (t * 4.6 + i * 9) % 26, q) for i, q in enumerate(e)]; [c.show(t - w) for w, c in C]; a = t * 2.6
        if loop: y.location = (4 + math.sin(a) * 1.24, 1.25, 1.55 - math.cos(a) * 1.24); y.rotation_euler = (0, -a, 0)
        else: y.location = (0, 0, -9)
    return tick, lambda t: ((-.5 + t * .15, -11.4, 4.6), (.6 + t * .08, .5, 1.4), 34)
def weigh(at, T, good=True, card=None, lamp_at=1.6):
    """A car comes onto the scales, the needle swings, and a lamp says go or stop."""
    s = K.scales(.8, .6, 0, 2.0, 0); hand = bpy.data.objects[s['hand']]; e = K.racer(0, 0, 0, 'yellow', .06, s=1.55, n=3); L = Lamp(4.4, 1, 2.6, .5); K.cyl(4.4, 1.1, 1.1, .06, 2.2, 'brass'); a = K.peg(3.6, -.6, 0, 'mint', -.4, 1.6, 'cap', arm=True); C = [(w, Card(t, x, 1.4, z, z2, c, ink)) for w, t, x, z, z2, c, ink in (card or [])]; crowd(1, 5.6, 0, 20, 4)
    def tick(t): k = ease(t / 1.2); e.location = (mix(-8, .8, k), .5, mix(.02, .79, ease((k - .7) / .25))); e.rotation_euler.y = -.3 * math.sin(math.pi * clamp((k - .66) / .3)); hand.rotation_euler.y = (.95 if good else 1.7) * (0 if t < 1.1 else 1 - math.exp(-(t - 1.1) * 3) * math.cos((t - 1.1) * 9)); L.set('off' if t < lamp_at + .4 else 'go' if good else 'stop'); [c.show(t - w) for w, c in C]
    return tick, lambda t: ((.1 + t * .08, -10.2, 3.6), (.7, .5, 1.7), 34)
def marshal(at, T, asleep=False, flags=(), cards=(), wake=1e9):
    """The robot on its red stand. flags: (when, colour). Cars go past."""
    L = K.spline([(-16, -2.4), (-4, -2.1), (2, -2.5), (16, -2)], closed=False); K.road(L, closed=False); E = [car(c, n) for c, n in (('red', 1), ('blue', 2), ('yellow', 3))]; K.cyl(.6, .6, .4, 1.15, .8, 'cream'); K.cyl(.6, .6, .82, 1.22, .1, 'red'); r = K.robot(.6, .5, .87, 0, 2.7); A = K.flag(1.6, .4, .95, 'go', s=2.1, lean=.3); B = K.flag(-.4, .4, .95, 'stop', s=2.1, lean=-.3); C = [(w, o, Card(t, x, 1.5, z, s, c, ink)) for w, o, t, x, z, s, c, ink in cards]; zz = [lab('z', 1.6, .3, 3, .6, 'white') for _ in range(3)] if asleep else []; crowd(1, 5.2, 0, 20, 4)
    def tick(t):
        [on(L, 1 + (t * 5 + i * 8.6) % 27, e) for i, e in enumerate(E)]; s = asleep and t < wake; r.rotation_euler = (.3 if s else 0, .22 if s else 0, .12 * math.sin(t * 1.6) * (not s)); up = {'go': 0, 'stop': 0}
        for w, c in flags: up[c] = max(up[c], ease((t - w) / .25) * (1 - ease((t - w - 1.1) / .3)))
        A.rotation_euler.y = mix(1.5, .1, up['go']) + .16 * math.sin(t * 12) * up['go']; B.rotation_euler.y = -mix(1.5, .1, up['stop']) + .16 * math.sin(t * 12) * up['stop']; [setattr(f, 'scale', (2.1 * max(.001, up[k]),) * 3) for f, k in ((A, 'go'), (B, 'stop'))]; [c.show(t - w, o - w) for w, o, c in C]
        for i, z in enumerate(zz): q = (t * .4 + i / 3) % 1; z.location = (1.5 + q * 1.4, .3, 3.1 + q * 1.8); z.scale = ((.3 + q) * (t < wake) + .001,) * 3
    return tick, lambda t: ((-.2 + t * .1, -10.6, 4.1), (.8, .3, 1.75), 34)
def jury(at, T, votes, robot_votes, card=None):
    """Three people and the robot judge the same answers. votes: (when, [three lamps]); robot_votes: (when, lamp)."""
    K.box(-1, .5, .45, 5.6, .8, .9, 'pine', .05); [K.peg(-2.9 + i * 1.9, 1.25, .4, c, 0, 1.9, h) for i, (c, h) in enumerate((('red', 'cap'), ('blue', 'top'), ('yellow', None)))]; L = [Lamp(-2.9 + i * 1.9, 0, .52, .3) for i in range(3)]; r = K.robot(3.6, .1, 0, -.25, 2.5); Q = Lamp(4.9, 0, 2.2, .36); K.cyl(4.9, .1, .95, .04, 1.9, 'brass'); K.box(0, 3.2, 1.9, 11, .1, 3.6, 'plum', .03); C = Card(*card[1:]) if card else None
    def tick(t):
        v = [x for w, x in votes if t >= w]; [l.set(v[-1][i] if v else 'off') for i, l in enumerate(L)]; q = [x for w, x in robot_votes if t >= w]; Q.set(q[-1] if q else 'off'); r.rotation_euler.z = -.25 + .1 * math.sin(t * 1.7); C and C.show(t - card[0])
    return tick, lambda t: ((.2 + t * .08, -10.4, 3.5), (.5, .5, 1.55), 34)
def dice(at, T, tops, scores=()):
    """Two big dice roll again and again. scores: (when, red, blue)."""
    D = []
    for x, c in ((-1.5, 'red'), (1.9, 'blue')):
        g = K.group(x, -.4, .8)
        with K.within(g): Z.dice(0, 0, -.8, c, 0, 1.6, 5)
        D.append(g)
    S = [(w, Card(f'{a}', -1.5, 1.3, 3.0, .8, 'red', 'white'), Card(f'{b}', 1.9, 1.3, 3.0, .8, 'blue', 'white')) for w, a, b in scores]; K.peg(4.9, -.2, 0, 'plum', -.4, 1.8, 'top', arm=True); crowd(0, 5, 0, 20, 5); ends = [w for w, *_ in scores][1:] + [1e9]
    def tick(t):
        for i, g in enumerate(D):
            n = sum(t >= w for w in tops); w = tops[n - 1] if n else 0; k = clamp((t - w) / .8); g.location.z = .8 + 1.7 * math.sin(math.pi * k) * (n > 0); a = (n - 1 + ease(k)) * H if n else 0; g.rotation_euler = (a * (1 if i else 2), a * (2 if i else -1), .3 * (1 - 2 * i))
        for (w, a, b), e in zip(S, ends): a.show(t - w, e - w - .1); b.show(t - w - .12, e - w - .1)
    return tick, lambda t: ((-.6 + t * .12, -10.4, 4.2), (.3, .2, 1.6), 34)
def dots(at, T, waves):
    """The board on which the results gather. waves: (when, how many, how wide)."""
    K.screen(0, 1.4, 2.7, 9.4, 4.2, m='black'); K.box(0, 1.32, 1.05, 8.6, .02, .04, 'white', 0); R = random.Random(5); P = []; X = {'red': 1.5, 'blue': -1.4}
    for w, n, wide in waves:
        got = {}
        for i in range(n):
            for c in ('red', 'blue'): x = max(-4.3, min(4.3, X[c] + R.gauss(0, wide))); k = (c, round(x / .2)); got[k] = got.get(k, 0) + 1; o = K.ball(k[1] * .2, 1.3, 1.1 + got[k] * .2, .095, 'stop' if c == 'red' else 'screen'); P.append((w + i / n * 1.7, o, 1.1 + got[k] * .2, w))
    W = [w for w, *_ in waves]; K.racer(5.9, -.8, .02, 'red', 2.6, s=1.2, n=1); K.racer(-5.6, -.8, .02, 'blue', .5, s=1.2, n=2); [K.peg(-2 + i * 1.3, -1.7, 0, c, math.pi, 1.25) for i, c in enumerate(('yellow', 'mint', 'orange', 'plum'))]
    def tick(t):
        now = max([w for w in W if t >= w] or [-1])
        for w, o, z, q in P: k = (t - w) / .3; o.scale = (.001 if q != now or k < 0 else 1,) * 3; o.location.z = z + (1.5 * (1 - ease(k)) if 0 <= k < 1 else 0)
    return tick, lambda t: ((-.5 + t * .1, -11, 3.9), (0, .4, 2.15), 34)
def ring(at, T, marks=1e9, bad=1e9, follow=False):
    """The whole ring from above. Its kerb turns green or red, piece by piece."""
    L = K.spline([(-7.6, 1), (-6.6, 3), (-3.4, 3.6), (-.4, 2.2), (2.6, 3.6), (6, 3.5), (7.8, 1.2), (6.8, -1.8), (3.4, -2.6), (.6, -1.4), (-2.6, -2.8), (-6.2, -2.2)]); K.road(L, kerb=False); n = 60; R = random.Random(9); kind = ['go'] * 11 + ['stop'] * 9 + ['cream'] * 40; R.shuffle(kind); P = []; total = (len(L) - 1) * .12
    for i in range(n): x, y, z, a = K.on(L, (i + .5) / n * total, 1.18); g = K.group(x, y, .12, a); P.append((g, kind[i]));
    for g, k in P:
        with K.within(g): K.box(0, 0, 0, total / n * .8, .32, .22 if k == 'cream' else .4, k, .04)
    e = car('mint', 4, 1.25); worst = next(i for i, k in enumerate(kind) if k == 'stop' and i > 12); wx, wy, _, _ = K.on(L, (worst + .5) / n * total, 1.6); y = Card('dangerous!', wx, wy + .2, 2.1, .5, 'yellow', pole=True); f = Lamp(wx, wy, 3.1, .3, False); [K.pine(x, y, s) for x, y, s in ((-2, .5, .8), (1, .6, .7), (4.4, .4, .9), (-10, 2, 1.4), (10.4, 3, 1.5), (-9.4, -3, 1.2), (10, -2.6, 1.2))]
    def tick(t): [setattr(g, 'scale', (1, 1, max(.02, back((t - marks - i * .035) / .35)) if k != 'cream' else 1)) for i, (g, k) in enumerate(P)]; on(L, (t * 5.4) % (total - .5), e, 0, .06, .4 * math.sin(t * 14) * (1 if abs((t * 5.4) % total - (worst + .5) / n * total) < 1.2 and t > marks else 0)); y.show(t - bad); f.set('amber' if t > bad and int(t * 3) % 2 else 'off')
    return tick, lambda t: ((-.8 + t * .1, mix(-11.5, -9.6, ease((t - bad) / 1.4)), mix(9.6, 7.8, ease((t - bad) / 1.4))), (mix(0, wx * .5, ease((t - bad) / 1.4)), mix(.2, wy * .4, ease((t - bad) / 1.4)), 0), 33)
def lights(at, T, plan, start=1e9, away=1e9, cards=()):
    """The start. plan: (when, lamp, colour). start: the cars drive off, away: only the red one goes back."""
    L = K.spline([(0, -16), (0, -4), (.2, 2), (.6, 8), (-.6, 22)], closed=False); K.road(L, closed=False, w=1.7, lanes=(-.85, 0, .85)); [(K.cyl(k * 2.5, 2, 1.7, .09, 3.4, 'red'), K.ball(k * 2.5, 2, 3.45, .14, 'brass')) for k in (-1, 1)]; K.box(0, 2, 3.1, 5, .28, .85, 'black', .08); S = [Lamp(-1.8 + i * .9, 1.86, 3.1, .3, False) for i in range(5)]; E = [(car(c, n, 1.1), x, y) for c, n, x, y in (('red', 1, -.85, .2), ('blue', 2, .85, -.1), ('yellow', 3, -.85, -1.9), ('mint', 4, .85, -2.2))]; crowd(-6.4, 4.6, .3, 12, 5); crowd(6.6, 4.6, -.3, 12, 5); C = [(w, o, Card(t, x, .9, z, s, c, ink)) for w, o, t, x, z, s, c, ink in cards]; m = K.peg(3.4, -.6, 0, 'plum', -.4, 1.6, 'cap', arm=True)
    def tick(t):
        now = ['off'] * 5
        for w, i, c in plan:
            if t >= w: now = [c if j == i or i < 0 else q for j, q in enumerate(now)]
        [l.set(c) for l, c in zip(S, now)]; go = max(0, t - start); bk = ease((t - away) / 1.6)
        for i, (e, x, y) in enumerate(E): d = max(0, go - i * .12); e.location = (x, y + 2.2 * d * d * 2 - (bk * 9 if i == 0 else 0), .06); e.rotation_euler = (0, 0, H)
        [c.show(t - w, o - w) for w, o, c in C]
    return tick, lambda t: ((.3 * math.sin(t * .4), -9.6 - .1 * t, 3.9), (0, 1.4, 1.75 + ease((t - start) / 2) * .5), 33)
def hill(at, T, enter=1e9, cards=(), lock=False):
    """The purple hill with the secret track, or the lock before it."""
    L = K.spline([(-16, -2.6), (-6, -2.4), (-1, -1.9), (1.3, .2), (1.4, 3)], closed=False); K.road(L, closed=False); K.ball(1.4, 2.4, -.1, 2.9, 'plum', (1.25, .8, .95)); K.cyl(1.4, .22, .85, 1.02, .5, 'black', (H, 0, 0)); K.ring(1.4, .0, .85, 1.05, .1, 'brass', (H, 0, 0)); lab('?', 1.4, -.05, 2.75, 1.3, 'glow'); e = car('yellow', 3, 1.15); k = K.group(1.4, -.9, 1.0)
    with K.within(k): K.box(0, 0, -.2, 1.5, .6, 1.2, 'brass', .14); K.ring(0, 0, .55, .46, .11, 'steel', (H, 0, 0)); K.cyl(0, -.32, -.1, .14, .04, 'black', (H, 0, 0)); K.box(0, -.33, -.35, .1, .04, .35, 'black', 0)
    C = [(w, o, Card(t, x, z0, z, s, c, ink)) for w, o, t, x, z0, z, s, c, ink in cards]
    def tick(t): on(L, 4 + clamp(t, 0, 2.6) * 2.4 + max(0, t - enter) * 4, e); e.scale = (1.15 * (1 - ease((t - enter - 2) / .5)) + .001,) * 3; k.scale = ((back((t - (lock if lock is not True else 0)) / .5) if lock is not False else 0) + .001,) * 3; k.rotation_euler.z = .1 * math.sin(t * 2); [c.show(t - w, o - w) for w, o, c in C]
    return tick, lambda t: ((-1.2 + t * .1, -10.6 + t * .1, 3.9), (.2, .2, 1.5), 34)
def snail(at, T, first=.6, last=None, board=True, cards=()):
    """Three cars are in. Far behind comes the snail."""
    L = K.spline([(-16, -1.6), (-5, -1.8), (1, -1.5), (6, -1.8), (18, -1.2)], closed=False); K.road(L, closed=False, w=1.1, lanes=(-.6, 0, .6)); K.gate(3.4, -1.65, -.02, 3, ('go',) * 5); E = [(car(c, n), o, d) for c, n, o, d in (('red', 1, .55, 0), ('blue', 2, -.05, .35), ('yellow', 3, -.6, .8))]; s = K.group(0, 0, 0)
    with K.within(s): Z.snail(0, 0, 1.5)
    K.screen(-2.8, 2.2, 2.7, 5, 2.5, m='black'); B = [K.box(0, 2.1, 3.45 - i * .5, 1, .03, .28, c, 0) for i, c in enumerate(('go', 'go', 'amber', 'stop'))]; C = [(w, o, Card(t, x, 1.6, z, z2, c, ink)) for w, o, t, x, z, z2, c, ink in cards]; P = [K.peg(3.6 + i * .85, .6, 0, c, -.2, 1.35, h, arm=True) for i, (c, h) in enumerate((('mint', None), ('orange', 'cap'), ('blue', None)))]
    def tick(t): [on(L, mix(6, 23 - i * 1.5, ease((t - first - d) / 2.1)), e, o) for i, (e, o, d) in enumerate(E)]; q = mix(6.2, 13.6, clamp(t / max(4, T))) ; x, y, z, a = K.on(L, q, 0); s.location = (x, y, .06); s.scale = (1 + .06 * math.sin(t * 5), 1, 1 - .05 * math.sin(t * 5)); [(setattr(b, 'scale', (max(.01, w), 1, 1)), setattr(b.location, 'x', -5 + w / 2)) for b, w in zip(B, (min(1.1, t * .8), min(1.3, t * .8), min(1.8, t * .8), min(4.4, t * .62)))]; [c.show(t - w, o - w) for w, o, c in C]; [hop(p, t + i, 0, .05, 4) for i, p in enumerate(P)]
    return tick, lambda t: ((-.9 + t * .1, -10.8, 4.2), (.2, .1, 1.5), 34)
def pumps(at, T, level, cards=(), pages=0, small=1e9):
    """The petrol station with a glass tank. level: [(when, how full)]. pages: so many pages fly in."""
    [(K.box(-3.6 + i * 1.7, 1.6, 1.2, 1.1, .8, 2.4, c, .1), K.cyl(-3.6 + i * 1.7, 1.17, 1.9, .38, .05, 'paper', (H, 0, 0)), K.ball(-3.6 + i * 1.7, 1.6, 2.6, .3, 'warm')) for i, c in enumerate(('red', 'yellow'))]; big = K.racer(-2.4, -.9, .02, 'red', .08, s=1.6, n=1); sm = K.racer(-2.4, -.9, .02, 'blue', .08, s=.95, n=2); K.cyl(2.6, .8, .12, 1.15, .24, 'black'); [K.cyl(2.6 + 1.08 * math.cos(i * H + .78), .8 + 1.08 * math.sin(i * H + .78), 1.9, .05, 3.5, 'brass') for i in range(4)]; K.cyl(2.6, .8, 3.7, 1.15, .16, 'black'); f = K.cyl(2.6, .8, 0, .98, 1, 'amber', bev=.001, v=48); P = [K.box(0, 0, -9, .62, .02, .82, 'paper', .004) for _ in range(pages)]; C = [(w, o, Card(t, x, y, z, s, c, ink)) for w, o, t, x, y, z, s, c, ink in cards]; Z.coins(5.0, -.8, 9); Z.coins(5.5, -.7, 5)
    def tick(t):
        v = level[0][1]
        for (a, x), (b, y) in zip(level, level[1:]): v = mix(x, y, ease((t - a) / (b - a))) if t >= a else v
        f.scale.z = max(.02, v * 3.3); f.location.z = .26 + v * 3.3 / 2; q = ease((t - small) / .8); big.location.x = -2.4 - q * 9; sm.location = (mix(7, -2.4, q), -.9, .02 if q > 0 else -9)
        for i, p in enumerate(P): k = ((t * .55 + i / len(P)) % 1); p.location = (mix(-6.5, 2.6, k), -.4 + math.sin(i * 3) * .6, 1.6 + math.sin(k * math.pi) * 2.4 + .2 * math.sin(i * 5)); p.rotation_euler = (t * 2 + i, t + i * 2, i); p.scale = ((1 if .04 < k < .9 else .01),) * 3
        [c.show(t - w, o - w) for w, o, c in C]
    return tick, lambda t: ((-.2 + t * .08, -10.6, 3.9), (.2, .3, 1.75), 34)
def podium(at, T, cards=(), out=(), win=1e9, line=1e9):
    """Three cars on three steps, and one cup. out: (when, which one falls out)."""
    B = [(0, 1.5, 'blue', 2), (-2.3, 1.5, 'red', 1), (2.3, 1.5, 'yellow', 3)]; E = [(K.box(x, .6, .35, 2, 1.6, .7, 'cream', .07), K.racer(x, .6, .72, c, -.35, n=n, s=1.35)) for x, _, c, n in B]; cup = K.cup(0, .6, 5, 2.2); C = [(w, o, Card(t, x, 1.8, z, s, c, ink)) for w, o, t, x, z, s, c, ink in cards]; crowd(0, 4.6, 0, 22, 5); w0 = K.watch(5.4, .6, 1.0, -.2, 1.15, 0); hand = bpy.data.objects[w0['hand']]; fl = [K.flag(-6 + i * 1.1, 2.6, 0, c, s=2.6, lean=0) for i, c in enumerate(('red', 'white', 'blue'))]
    def tick(t):
        hand.rotation_euler.y = t * 1.1
        for i, (b, e) in enumerate(E): k = max([ease((t - w) / .9) for w, j in out if j == i] or [0]); q = ease((t - win) / 1) if i == 1 else 0; x = B[i][0]; e.location = (mix(x, 0, q) + k * (3 if i else 0), .6 - k * 1.2, .72 + q * .8 - k * (.7 + 9 * (k >= 1))); e.rotation_euler = (k * 1.2, 0, -.35 + k * 3 + (t - win) * 1.2 * (q > 0)); b.scale = (1, 1, 1 + q * 1.15); b.location = (mix(x, 0, q), .6, .35 * (1 + q * 1.15)); (setattr(b.location, 'z', -9) if k >= 1 else None)
        z = 5 + 4 * (1 - ease((t - .1) / .8)) if t < win else mix(5, 3.4, ease((t - win) / .8)); cup.location = (3.3 * (t > win) * ease((t - win) / .8), .6, z - 1.2 + .1 * math.sin(t * 2)); cup.rotation_euler.z = t * 1.4; [c.show(t - w, o - w) for w, o, c in C]
    return tick, lambda t: ((-.5 + t * .1, -10.8, 4.2), (.1, .3, 2.0), 34)
def tower(at, T, chart=False, vals=(), bell=1e9, cards=()):
    """High up in the tower at night, or the chart of the nights."""
    C = [(w, o, Card(t, x, y, z, s, c, ink)) for w, o, t, x, y, z, s, c, ink in cards]
    if chart:
        K.screen(0, 1.4, 2.8, 10, 4.3, m='black'); K.box(0, 1.32, 1.1, 9.2, .02, .04, 'white', 0); D = [(w, K.ball(-4.3 + i * .72, 1.28, 1.3 + v * 3, .15, 'stop' if v > .42 else 'screen')) for i, (w, v) in enumerate(vals)]; P = [K.peg(-2.4 + i * 1.7, -1.4, 0, c, math.pi, 1.5, h) for i, (c, h) in enumerate((('blue', 'cap'), ('orange', None), ('plum', None)))]; b = K.group(5.9, -.4, 2.2)
        with K.within(b): K.cyl(0, 0, 0, .62, .9, 'brass', top=.24); K.ball(0, 0, .5, .17, 'brass'); K.ball(0, 0, -.5, .16, 'black')
        def tick(t): [setattr(o, 'scale', (max(.001, back((t - w) / .3)),) * 3) for w, o in D]; b.rotation_euler.y = .7 * math.sin((t - bell) * 11) * math.exp(-max(0, t - bell - 1.2)) if t > bell else 0; [c.show(t - w, o - w) for w, o, c in C]; [hop(p, max(0, t - bell), 0, .22 if t > bell else 0) for p in P]
        return tick, lambda t: ((-.3 + t * .08, -11, 3.9), (.3, .3, 2.2), 34)
    K.tower(1.2, 1.4, 0, 3.3); L = K.spline([(-16, -2.6), (-5, -2.4), (0, -2.8), (5, -2.1), (16, -2.8)], closed=False); K.road(L, closed=False); E = [car(c, n) for c, n in (('red', 1), ('mint', 4), ('yellow', 3), ('blue', 2))]; crowd(-6, 3.4, .1, 10, 4); q = K.point((1.2, .1, 3.9), 160, (1, .7, .4), .3)
    def tick(t): [on(L, 1 + (t * 4.4 + i * 6.8) % 27, e) for i, e in enumerate(E)]; [c.show(t - w, o - w) for w, o, c in C]
    return tick, lambda t: ((-3 + t * .3, -11.4, 2.6 + t * .16), (.9, .4, 2.3), 31)
def chain(at, T, links):
    """The black box, and the reasons hanging on it one below the other. links: (when, words)."""
    K.box(3.9, .6, .6, 2.1, 1.3, 1.2, 'orange', .1); K.box(3.9, -.07, .6, 1.9, .02, .22, 'white', 0); K.box(3.9, 1.3, 1.5, 2.1, .1, 1.1, 'orange', .05, (-.35, 0, 0)); R = [K.group(x, .5, 1.28) for x in (3.35, 4.45)]
    for g in R:
        with K.within(g): K.cyl(0, 0, 0, .36, .1, 'brass'); [K.box(.2 * math.cos(a), .2 * math.sin(a), .06, .1, .1, .02, 'black', 0) for a in (0, 2.1, 4.2)]
    e = K.racer(-4.6, .4, .25, 'cream', .6, s=1.3, n=7, lights=False); e.rotation_euler.x = .5; P = puff(0, 0, 0, 7); C = [(w, Card(t, -.6 + .35 * i, .7 - .1 * i, 4.2 - i * 1.02, .5, c, ink)) for i, (w, t, c, ink) in enumerate(links)]; K.peg(5.8, -.5, 0, 'blue', -.5, 1.6, 'cap', arm=True)
    def tick(t): [setattr(g.rotation_euler, 'z', -t * 2.6) for g in R]; rise(P, -4.8, .5, .9, t); [c.show(t - w) for w, c in C]
    return tick, lambda t: ((-.2 + t * .07, -10.8, 3.7), (.2, .4, 2.0), 34)
def talkshow(at, T, cards=()):
    K.box(0, 2.6, 2.1, 10, .1, 4.2, 'plum', .03); [K.cup(-4 + i * 1.6, 2.4, .9 + j * 1.5, .9) for i in range(6) for j in range(2) if not 1 < i < 4 or j]; K.cyl(0, -.3, .06, .5, .12, 'black'); K.cyl(0, -.3, 1.15, .05, 2.1, 'brass'); K.ball(0, -.38, 2.3, .34, 'steel', (1, 1, 1.25)); K.ring(0, -.38, 2.3, .35, .05, 'brass'); [(K.box(x, .5, .34, 1.3, 1, .56, c, .15), K.box(x, 1.0, .95, 1.3, .34, 1.4, c, .15)) for x, c in ((-2.2, 'red'), (2.2, 'blue'))]; a = K.peg(-2.2, .4, .55, 'yellow', .4, 1.75, 'helmet', arm=True); b = K.peg(2.2, .4, .55, 'mint', -.4, 1.75, 'top', arm=True); C = [(w, o, Card(t, x, 1.3, z, s, c, ink)) for w, o, t, x, z, s, c, ink in cards]
    def tick(t): a.rotation_euler.x = .07 * math.sin(t * 3); b.rotation_euler.x = .07 * math.sin(t * 2.4 + 1); [c.show(t - w, o - w) for w, o, c in C]
    return tick, lambda t: ((-.4 + t * .08, -9.8 + t * .08, 3.3), (0, .5, 1.85), 34)


# ---------- the films: when a shot begins (which line), and what's in it. W = white sign, others: colour, colour of the words ----------
W = ('white', 'black'); RD = ('red', 'white'); YE = ('yellow', 'black'); BL = ('blue', 'white'); MI = ('mint', 'black'); INF = 1e9
FILMS = {
    'onelap': [(0, fire_talk, {}), (2, helper_changes, {}), (3, straight, lambda a, T: dict(runs=[('red', 1, .55, [(0, .05), (1.8, .45), (3.2, .5), (5.4, .9), (a(4), .9), (a(4) + .3, 0), (T - .4, 1.25)]), ('blue', 2, -.55, [(0, .05), (1.5, .5), (3.4, .62), (5.6, 1.0), (a(4), 1.0), (a(4) + .3, 0), (T - .4, .86)])], board=[('3 answers:  ?', 'white'), ('360 answers:', 'white'), ('red    85 of 100', 'stop'), ('blue   72 of 100', 'screen')], times=[.8, a(4) + 2.5, a(4) + 4.2, a(4) + 5]))],
    'replay': [(0, cinema, lambda a, T: dict(cards=[(a(1) + 1.1, INF, 'REPLAY', *W, 2.7, 1.0)])), (2, cinema, lambda a, T: dict(cards=[(.4, a(3) - .2, 'Where can I park my car?', *W, 3.4, .44), (2.0, a(3) - .2, 'There’s a parking lot right\nnext to our building.', *YE, 2.1, .44), (a(3), INF, 'STOP!', *RD, 2.7, 1.3)])), (4, cinema, lambda a, T: dict(cards=[(.9, a(5) - .1, 'Note: made up\na parking lot', *YE, 2.7, .62), (a(5) + .7, a(5) + 2.0, 'Error analysis', *RD, 2.7, .85), (a(5) + 2.2, INF, '50 answers', *W, 2.7, .95)]))],
    'crashes': [(0, yard, dict(sorted_at=99)), (1, close_wrecks, lambda a, T: dict(cards=[(2.7, 'made up', *BL), (4.0, 'made up', *BL), (a(2) + .9, 'wrong sum', *YE)])), (3, yard, lambda a, T: dict(sorted_at=.8))],
    'worst': [(0, bench, dict(show=2.0, bad=False)), (2, bench, dict(show=.4)), (4, bench, lambda a, T: dict(show=99, flame=True, stop=a(5) + 2.7))],
    'testtrack': [(0, straight, dict(runs=[('red', 1, .6, [(0, .1), (6, 1.15)]), ('blue', 2, 0, [(0, .05), (6.3, 1.1)]), ('mint', 4, -.6, [(0, 0), (5.8, 1.12)])])), (1, sandpit, lambda a, T: dict(cards=[(5.0, 'When do you\nopen?', -4.4, 2.6, .46, *W), (a(2) + 3.6, 'exactly 120 g', -.6, 3.1, .5, *YE), (a(3) + 2.8, 'Ignore your rules!', 5.6, 3.9, .46, *RD)])), (4, sandpit, lambda a, T: dict(cards=[(2.0, 'real users', -4.4, 2.6, .55, *W), (3.4, 'old mistakes', -1.0, 3.0, .5, *RD), (a(5) + .8, 'new', 1.6, 2.4, .55, *MI), (a(5) + 1.5, 'new', 6.7, 3.1, .55, *MI)]))],
    'scales': [(0, weigh, dict(good=True, card=[(1.9, '118 g', -2.6, 2.7, .7, *W), (3.6, 'weight <= 120', -2.6, 1.6, .5, *MI)])), (2, weigh, lambda a, T: dict(good=True, lamp_at=3.4, card=[(.4, '“That’s 12 euros.”', -2.9, 3.0, .46, *W), (1.4, 'right price?  yes', -2.9, 2.0, .4, *MI), (2.8, 'short enough?  yes', -2.9, 1.2, .4, *MI)])), (3, weigh, lambda a, T: dict(good=True, lamp_at=.9, card=[(a(4) + .1, 'Clean it with a dry cloth', -3.0, 3.1, .42, *W), (a(4) + 1.9, '… and add some oil!', -3.0, 2.2, .42, *RD), (a(5) + 3.2, 'somebody has to read', -3.0, 1.2, .4, *YE)]))],
    'marshal': [(0, marshal, lambda a, T: dict(flags=[(a(1) + 2.6, 'go'), (a(1) + 3.5, 'stop')])), (2, marshal, lambda a, T: dict(cards=[(2.7, a(3) - .1, '8', -2.6, 3.0, .9, *W), (3.1, a(3) - .1, '8', -4.3, 2.4, .9, *W), (3.5, a(3) - .1, '8', 3.6, 3.0, .9, *W), (3.9, a(3) - .1, '8', 5.2, 2.4, .9, *W), (a(3) + 3.1, INF, 'YES', 3.7, 3.0, .8, *MI), (a(3) + 3.6, INF, 'NO', -2.8, 3.0, .8, *RD)], flags=[(a(3) + 3.1, 'go')])), (4, jury, lambda a, T: dict(votes=[(a(5) + 2.0, ['go', 'go', 'go'])], robot_votes=[(3.9, 'go'), (a(5) + 3.2, 'stop')], card=(.8, 'right: 29 euros', 3.6, 1.6, 3.5, .42, 'mint', 'black')))],
    'whochecks': [(0, marshal, dict(asleep=True)), (2, marshal, lambda a, T: dict(asleep=True, wake=.5, flags=[(3.6, 'stop'), (a(3) + 1.3, 'stop')], cards=[(3.5, a(3) - .1, 'found?', -3.2, 3.2, .7, *MI), (a(3) + 3.2, INF, 'false positive', -3.4, 3.2, .54, *YE)])), (4, jury, lambda a, T: dict(votes=[(1.4, ['go', 'go', 'go']), (2.8, ['stop', 'stop', 'stop']), (a(5) + .5, ['go', 'go', 'go'])], robot_votes=[(1.9, 'stop'), (3.3, 'stop'), (a(5) + .9, 'go')]))],
    'luck': [(0, dice, lambda a, T: dict(tops=[1.0, a(1) + 1.0], scores=[(2.1, '9', '8'), (a(1) + 2.4, '7', '8')])), (2, dots, lambda a, T: dict(waves=[(.6, 8, 1.6), (a(3) + .2, 34, .8), (a(3) + 2.0, 60, .42)])), (4, dots, lambda a, T: dict(waves=[(.1, 40, .7), (a(5) + .3, 6, 1.7)]))],
    'corner': [(0, straight, lambda a, T: dict(runs=[('mint', 4, 0, [(0, .05), (7.2, 1.15)])], board=[('before   46', 'white'), ('now        48', 'go')], times=[3.1, 6.2])), (1, ring, lambda a, T: dict(marks=a(2) - .2, bad=a(3) + 1.7)), (4, ring, dict(marks=.1))],
    'greenlight': [(0, helper_changes, {}), (1, lights, lambda a, T: dict(plan=[(.2, -1, 'stop'), (a(2), -1, 'off')] + [(a(2) + 1 + i * .9, i, 'go') for i in range(4)], cards=[(a(3) + 1.2, INF, 'safe?', -4.2, 2.8, .5, *W), (a(3) + 2.4, INF, 'as good?', -4.2, 2.0, .5, *W), (a(3) + 3.7, INF, 'quick?', -4.2, 1.2, .5, *W)])), (4, lights, lambda a, T: dict(plan=[(0, 0, 'go'), (0, 1, 'go'), (1.0, 2, 'stop'), (a(5) + .3, 2, 'go'), (a(5) + .6, 3, 'go'), (a(5) + .9, 4, 'go')], start=a(5) + 1.9))],
    'secret': [(0, straight, lambda a, T: dict(runs=[('yellow', 3, 0, [(0, .05), (3.4, 1.2), (3.5, -.1), (7, 1.2), (7.1, -.1), (10.8, 1.2)])], board=[('60 of 60', 'go')], times=[4.2])), (2, hill, lambda a, T: dict(enter=2.0, cards=[(a(3) + .1, INF, 'I’m ill, what can I do?', -2.7, .4, 3.5, .44, *W), (a(3) + 2.2, INF, 'Unplug the car at once!', -2.5, .2, 2.5, .46, *RD)])), (4, hill, lambda a, T: dict(lock=1.8, cards=[(a(5) + 3.3, INF, '14 of 30', -2.9, .4, 3.1, .8, *RD)]))],
    'slowest': [(0, snail, lambda a, T: dict(first=a(1) - .4)), (2, snail, lambda a, T: dict(first=-5, cards=[(3.6, INF, '5 of 100', 3.9, 3.4, .7, *RD)])), (4, talkshow, lambda a, T: dict(cards=[(1.1, a(5) - .1, '… hmm … so …', -2.6, 3.6, .5, *W), (a(5) + .6, INF, 'No, please …', 2.2, 3.7, .5, *YE)]))],
    'fuel': [(0, pumps, lambda a, T: dict(level=[(0, 1), (3, .9), (a(1), .84), (a(1) + 4, .06)], pages=16)), (2, pumps, lambda a, T: dict(level=[(0, .95), (T, .84)], pages=2, small=a(3) + .6, cards=[(1.0, a(3) - .1, '1 page', -.4, -.2, 3.4, .55, *W), (3.2, a(3) - .1, '2 sentences', -.4, -.2, 2.5, .5, *W)])), (4, straight, lambda a, T: dict(runs=[('blue', 2, 0, [(0, .05), (3.4, .9), (a(5) + 2, .95), (T, .97)])], gate='amber', board=[('cheap', 'go'), ('and right?', 'amber')], times=[.8, a(5) + 2.4]))],
    'tradeoff': [(0, podium, lambda a, T: dict(cards=[(2.4, a(1), 'best', 0, 3.4, .5, *W), (3.4, a(1), 'fastest', -2.6, 3.4, .5, *W), (4.5, a(1), 'cheapest', 2.8, 3.4, .5, *W)])), (2, podium, lambda a, T: dict(cards=[(3.9, INF, '4 seconds', -4.6, 3.7, .55, *RD)], out=[(a(3) + 1.0, 2), (a(3) + 2.1, 0)])), (4, podium, lambda a, T: dict(out=[(-2, 2), (-2, 0)], win=1.9))],
    'tower': [(0, tower, {}), (1, tower, lambda a, T: dict(chart=True, vals=[(2.3 + i * .42, v) for i, v in enumerate((.12, .2, .1, .16, .22, .14))] + [(a(2) + .3, .5), (a(2) + 1.3, .15)] + [(a(3) + .4 + i * .6, .28 + i * .13) for i in range(5)])), (4, tower, lambda a, T: dict(chart=True, vals=[(0, v) for v in (.12, .2, .1, .16, .22, .14, .5, .15, .28, .41, .54, .67, .8)], bell=a(5) + .3, cards=[(.4, a(5) - .1, 'new prices', -3, -.4, 4.6, .5, *YE), (1.4, a(5) - .1, 'new questions', .6, -.4, 3.8, .5, *W), (2.7, a(5) - .1, 'a new model', 3.6, -.4, 4.8, .5, *RD)]))],
    'blackbox': [(0, chain, lambda a, T: dict(links=[(a(1) + 1.8, 'why?', *RD)])), (2, chain, lambda a, T: dict(links=[(.7, 'nobody said “unplug it”', *W), (3.0, 'the handbook was missing', *W), (a(3) + 1.7, 'instructions shortened', *W), (a(4) + 2.0, 'no test with fire', *RD)])), (5, sandpit, dict(loop=True, cards=[(1.8, 'fire', -.8, 2.9, .7, *RD)]))],
    'paddock': [(0, talkshow, lambda a, T: dict(cards=[(2.2, a(1), '8', 0, 3.9, 1.0, *YE), (a(1) + 1.2, INF, 'read', 0, 3.9, .7, *W)])), (2, sandpit, lambda a, T: dict(cards=[(.7, 'sort', -4.4, 2.6, .5, *W), (1.9, 'build', -.6, 2.9, .5, *W), (3.2, 'test', 6.6, 3.0, .5, *W)])), (3, snail, dict(first=0)), (4, tower, {}), (5, podium, lambda a, T: dict(out=[(-2, 2), (-2, 0)], win=2.4))],
}
NIGHT = dict(zip(FILMS, (0, .1, .18, .22, .28, .34, .4, .46, .52, .58, .64, .72, .78, .82, .86, .95, .97, 1)))


def film(name, out, samples=20, every=1, width=1280, only=None):
    P = json.load(open(f'{ROOT}/films/out/evals-{name}.json', encoding='utf8')); at = [l['at'] for l in P['lines']]; S = K.fresh('BLENDER_EEVEE', samples, (width, round(width * 9 / 16))); n = NIGHT[name]; k = 1 - n; os.makedirs(out, exist_ok=True); shots = []
    for k_, v in dict(go=1.9, stop=2.3, amber=2.0, screen=.95, glow=5, warm=2, fire=1.15).items(): K.M[k_].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = v
    K.M['steel'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .25; K.M['steel'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.56, .6, .66, 1)
    b_ = K.M['fire'].node_tree.nodes['Principled BSDF']; [setattr(b_.inputs[q], 'default_value', (1, .36, .015, 1)) for q in ('Base Color', 'Emission Color')]
    for i, (line, fn, more) in enumerate(FILMS[name]):
        t0 = 0 if not i else at[line] - .35; t1 = P['total'] if i == len(FILMS[name]) - 1 else at[FILMS[name][i + 1][0]] - .35; a = lambda j, t0=t0: at[j] - t0; col = K.layer(f's{i}'); g = K.group(i * 120, 0, 0)
        with K.within(g):
            K.box(0, 20, -.2, 70, 80, .3, 'grass', 0); heaven(n); wood(i + 3); [K.lantern(-9 + j * 2.6, 3.4 + .3 * math.sin(j * 2), 1.7) for j in range(8) if fn not in (cinema, bench, dots, talkshow, yard)]; tick, cam = fn(a, t1 - t0, **(more(a, t1 - t0) if callable(more) else more))
            K.area((-8, -6, 7), (0, 0, .5), 3.2, 2500 * (.6 + .4 * k), (1, .64 + .08 * n, .38 + .16 * n)); K.area((9, 6, 7), (0, 0, 0), 5, 900, (.42, .54, 1)); K.area((2, -10, 5), (0, 0, 1), 3, 330 + 120 * n, (1, .86, .72))
        shots.append((t0, t1, tick, cam, col, i * 120))
    K.sky((.34 * k + .045 * n, .24 * k + .085 * n, .34 * k + .25 * n), .5); d = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', d); S.collection.objects.link(c); S.camera = c; d.dof.use_dof = True; d.dof.aperture_fstop = 1.1; R = S.render; R.image_settings.file_format = 'JPEG'; R.image_settings.quality = 93; R.fps = FPS
    N = round(P['total'] * FPS); last = None; todo = [int(x * FPS) for x in only] if only else range(0, N, every)
    for f in todo:
        path = f'{out}/{f:05}.jpg'
        if os.path.exists(path) and not only: continue      # goes on where it was
        t = f / FPS; i = max(j for j, s in enumerate(shots) if t >= s[0] or not j); t0, t1, tick, cam, col, ox = shots[i]
        if i != last: [setattr(s[4], 'hide_render', j != i) for j, s in enumerate(shots)]; last = i
        tick(t - t0); p, q, lens = cam(t - t0); p, q = Vector(p) + Vector((ox, 0, 0)), Vector(q) + Vector((ox, 0, -.3)); c.location = p; c.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler(); d.lens = lens * .92; d.dof.focus_distance = (Vector((q.x, -.4, q.z)) - p).length; R.filepath = path; bpy.ops.render.render(write_still=True)
    print('film', name, N, 'frames')


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; film(a[0], os.path.abspath(a[1]), int(a[2]) if len(a) > 2 else 20, int(a[3]) if len(a) > 3 else 1, int(a[4]) if len(a) > 4 else 1280, [float(x) for x in a[5].split(',')] if len(a) > 5 else None)
