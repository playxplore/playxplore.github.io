"""The box of parts for the Lantern Ring, the miniature race track of the course "Evals & error analysis".
Everything in the course's pictures and films is built with it. Units: a car is about 1.25 long."""
import bpy, math, random
from mathutils import Vector
H = math.pi / 2; M = {}; CACHE = {}; GROUP = [None]; PARENT = [None]
COL = dict(red=(.72, .04, .028), blue=(.025, .17, .5), yellow=(.93, .5, .025), mint=(.17, .58, .45), cream=(.88, .77, .58), white=(.9, .88, .84), black=(.012, .012, .016), plum=(.2, .035, .16), orange=(.9, .22, .03))


def fresh(engine='CYCLES', samples=48, size=(1920, 1080), clear=False, exposure=.15):
    bpy.ops.wm.read_factory_settings(use_empty=True); M.clear(); CACHE.clear(); GROUP[0] = PARENT[0] = None; S = bpy.context.scene; S.render.engine = engine
    if engine == 'CYCLES':
        S.cycles.samples = samples; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; P = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'CUDA'):
            try: P.compute_device_type = kind; P.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in P.devices]; S.cycles.device = 'GPU'; break
            except Exception as e: print(kind, e)
        try: S.cycles.denoiser = 'OPTIX'
        except Exception: pass
        S.render.use_persistent_data = True
    else:
        E = S.eevee; E.taa_render_samples = samples
        for k, v in dict(use_raytracing=True, use_shadows=True, use_gtao=True, shadow_ray_count=2, shadow_step_count=6).items():
            if hasattr(E, k): setattr(E, k, v)
    S.render.resolution_x, S.render.resolution_y = size; S.render.resolution_percentage = 100; S.render.film_transparent = clear; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = exposure; S.render.image_settings.file_format = 'PNG'
    if clear: S.render.image_settings.color_mode = 'RGBA'
    paints(); return S


def mat(name, col, rough=.5, metal=0, bump=0, scale=30, coat=0, wood=None, emit=0, fuzz=0, spots=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Sheen Weight'].default_value = fuzz
    if emit: I['Emission Color'].default_value = (*col, 1); I['Emission Strength'].default_value = emit
    tc = n.new('ShaderNodeTexCoord'); ramp = lambda a, z, lo=.3, hi=.7: (lambda r: (setattr(r.color_ramp.elements[0], 'color', (*a, 1)), setattr(r.color_ramp.elements[1], 'color', (*z, 1)), setattr(r.color_ramp.elements[0], 'position', lo), setattr(r.color_ramp.elements[1], 'position', hi), r)[-1])(n.new('ShaderNodeValToRGB'))
    if wood:
        w = n.new('ShaderNodeTexWave'); w.bands_direction = 'Y'; w.inputs['Scale'].default_value = 1.1; w.inputs['Distortion'].default_value = 5; w.inputs['Detail'].default_value = 5; w.inputs['Detail Scale'].default_value = 1.6; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.12, 2.6, 2.6); r = ramp(col, wood, 0, 1); l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], w.inputs[0]); l.new(w.outputs[0], r.inputs[0]); l.new(r.outputs[0], I['Base Color'])
    if spots:      # large soft patches of a second colour
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = spots[1]; t.inputs['Detail'].default_value = 4; g = n.new('ShaderNodeNewGeometry'); r = ramp(col, spots[0]); l.new(g.outputs['Position'], t.inputs[0]); l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], I['Base Color'])
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6; k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = bump; k.inputs['Distance'].default_value = .02; l.new(tc.outputs['Object'], t.inputs[0]); l.new(t.outputs[0], k.inputs['Height']); l.new(k.outputs[0], I['Normal'])
    M[name] = m; return m


def paints():
    for k in ('red', 'blue', 'yellow', 'mint', 'plum', 'orange'): mat(k, COL[k], .28, coat=.6, bump=.04)
    for a in (('cream', COL['cream'], .5, 0, .1), ('white', COL['white'], .35), ('black', COL['black'], .25), ('brass', (.83, .53, .17), .24, 1), ('steel', (.5, .52, .55), .3, 1), ('rubber', (.035, .035, .04), .75, 0, .2), ('paper', (.92, .87, .74), .8, 0, .1), ('hedge', (.03, .2, .09), .9, 0, .9, 40), ('glass', (.05, .12, .2), .06), ('brick', (.42, .1, .06), .8, 0, .5, 40), ('stone', (.36, .35, .36), .8, 0, .5, 20), ('road', (.03, .032, .042), .5, 0, .12, 80), ('soot', (.02, .018, .017), .95, 0, .6)): mat(*a)
    mat('pine', (.6, .36, .16), .5, wood=(.74, .5, .26), bump=.15, scale=60); mat('oak', (.33, .15, .055), .45, wood=(.52, .27, .11), bump=.2, scale=60); mat('grass', (.032, .13, .04), .95, bump=1, scale=90, fuzz=.4, spots=((.05, .19, .045), .32)); mat('sand', (.62, .44, .22), .95, bump=.6, scale=60)
    for k, c, e in (('glow', (1, .6, .2), 9), ('warm', (1, .55, .2), 3), ('go', (.08, .95, .3), 7), ('stop', (1, .05, .025), 8), ('off', (.09, .03, .03), 0), ('screen', (.12, .5, .75), 1.6), ('fire', (1, .3, .03), 14), ('amber', (1, .5, .03), 7)): mat(k, c, .4, emit=e)


def put(data, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    o = bpy.data.objects.new(data.name, data); (GROUP[0] or bpy.context.scene.collection).objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = scale
    if PARENT[0]: o.parent = PARENT[0]
    return o


def shape(key, make, m, bev=0, smooth=True):
    """A mesh that's made once and then used again and again."""
    key = (key, m, bev)
    if key not in CACHE:
        make(); o = bpy.context.object; o.data.materials.append(M[m])
        if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'
        if smooth: [setattr(p, 'use_smooth', True) for p in o.data.polygons]
        if bev: d = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        else: d = o.data
        bpy.data.objects.remove(o); CACHE[key] = d
    return CACHE[key]


r4 = lambda *a: tuple(round(x, 4) for x in a)
def box(x, y, z, sx, sy, sz, m, bev=.02, rot=(0, 0, 0)):
    def make(): bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(scale=True)
    return put(shape(('box', *r4(sx, sy, sz)), make, m, min(bev, min(sx, sy, sz) * .45), smooth=False), (x, y, z), rot)
def cyl(x, y, z, r, h, m, rot=(0, 0, 0), bev=.015, v=40, top=None):
    make = (lambda: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=v)) if top is None else (lambda: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=top, depth=h, vertices=v))
    return put(shape(('cyl', *r4(r, h, v, -1 if top is None else top)), make, m, min(bev, r * .4, h * .4)), (x, y, z), rot)
def ball(x, y, z, r, m, s=(1, 1, 1)): return put(shape(('ball', r4(r)), lambda: bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=36, ring_count=18), m), (x, y, z), (0, 0, 0), s)
def ring(x, y, z, R_, r, m, rot=(0, 0, 0)): return put(shape(('ring', *r4(R_, r)), lambda: bpy.ops.mesh.primitive_torus_add(major_radius=R_, minor_radius=r, major_segments=40, minor_segments=12), m), (x, y, z), rot)
def group(x=0, y=0, z=0, a=0, s=1):
    e = bpy.data.objects.new('g', None); (GROUP[0] or bpy.context.scene.collection).objects.link(e); e.location = (x, y, z); e.rotation_euler.z = a; e.scale = (s, s, s); e.parent = PARENT[0]; return e
class within:
    """with within(group(...)): everything made in here belongs to the group."""
    def __init__(s, e): s.e = e
    def __enter__(s): s.old = PARENT[0]; PARENT[0] = s.e; return s.e
    def __exit__(s, *a): PARENT[0] = s.old
def layer(name): c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); GROUP[0] = c; return c
def text(t, x, y, z, size, m, rot=(H, 0, 0), deep=.01, font=None, align='CENTER'):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = size; c.extrude = deep; c.align_x = align; c.align_y = 'CENTER'; c.materials.append(M[m])
    if font: c.font = bpy.data.fonts.load(font, check_existing=True)
    return put(c, (x, y, z), rot)

# ---------- the track ----------
def spline(pts, closed=True, step=.12):
    """A smooth line through the points (x, y, z), with even steps."""
    P = [Vector((*p, 0)[:3]) for p in pts]; n = len(P); out = []
    for i in range(n if closed else n - 1):
        a, b, c, d = (P[(i + k) % n] if closed else P[max(0, min(n - 1, i + k))] for k in (-1, 0, 1, 2)); t0 = 0; t1 = t0 + max((b - a).length, 1e-4) ** .5; t2 = t1 + max((c - b).length, 1e-4) ** .5; t3 = t2 + max((d - c).length, 1e-4) ** .5
        for j in range(24):
            t = t1 + (t2 - t1) * j / 24; q = lambda u, v, s, e: u * ((e - t) / (e - s)) + v * ((t - s) / (e - s)); A, B, C_ = q(a, b, t0, t1), q(b, c, t1, t2), q(c, d, t2, t3); out.append(q(q(A, B, t0, t2), q(B, C_, t1, t3), t1, t2))
    if closed: out.append(out[0].copy())
    else: out.append(P[-1])
    even = [out[0]]; left = step
    for a, b in zip(out, out[1:]):
        L = (b - a).length; at = left
        while at <= L: even.append(a.lerp(b, at / L)); at += step
        left = at - L
    return even
def sides(line, i, closed): a, b = (line[i - 1], line[(i + 1) % len(line)]) if closed else (line[max(0, i - 1)], line[min(len(line) - 1, i + 1)]); d = (b - a); d.z = 0; d.normalize(); return Vector((-d.y, d.x, 0))
def strip(line, w, h, m, off=0, z=0, closed=True, name='strip'):
    """A band with the cross section 2w by 2h along the line."""
    v = []; f = []; n = len(line)
    for i, p in enumerate(line): s = sides(line, i, closed); v += [p + s * (off + a) + Vector((0, 0, z + b)) for a, b in ((-w, -h), (-w * .97, h), (w * .97, h), (w, -h))]
    for i in range(n if closed else n - 1): j = (i + 1) % n; f += [(i * 4 + k, i * 4 + (k + 1) % 4, j * 4 + (k + 1) % 4, j * 4 + k) for k in range(4)]
    d = bpy.data.meshes.new(name); d.from_pydata(v, [], f); d.materials.append(M[m]); d.update(); return put(d)
def road(line, closed=True, w=.9, lanes=(-.4, 0, .4), kerb=True):
    if closed and (line[0] - line[-1]).length < .2: line = line[:-1]
    strip(line, w + .1, .05, 'cream', z=-.035, closed=closed); strip(line, w, .06, 'road', closed=closed); [strip(line, .022, .018, 'brass', off=o, z=.055, closed=closed) for o in lanes]
    if kerb:
        bend = [0] * len(line)
        for i in range(len(line)):
            k = 7; a, b, c = line[(i - k) % len(line)], line[i], line[(i + k) % len(line)]
            if not closed and (i < k or i >= len(line) - k): continue
            u, v = b - a, c - b; bend[i] = math.atan2(u.x * v.y - u.y * v.x, u.x * v.x + u.y * v.y)
        for i, a in enumerate(bend):
            if abs(a) > .24 and i % 3 == 0: s = sides(line, i, closed); q = line[i] + s * (math.copysign(w + .02, a)); d = Vector((s.y, -s.x, 0)); box(q.x, q.y, q.z + .035, .3, .22, .08, 'red' if i // 3 % 2 else 'white', .02, (0, 0, math.atan2(d.y, d.x)))
def on(line, d, off=0):
    """Place and direction at the distance d along the line."""
    n = len(line) - 1; L = (line[1] - line[0]).length or .12; x = d / L; i = int(x) % n; p = line[i].lerp(line[i + 1], x - int(x)); q = line[min(i + 2, n)] - line[max(i - 1, 0)]; s = Vector((-q.y, q.x, 0)).normalized(); p = p + s * off; return p.x, p.y, p.z, math.atan2(q.y, q.x)

# ---------- things ----------
def racer(x, y, z, c, a=0, n=None, s=1, lights=True, helmet='cream'):
    e = group(x, y, z, a, s)
    with within(e):
        ball(0, 0, .2, .5, c, (1.25, .42, .34)); box(.1, 0, .13, 1.05, .34, .1, c, .05); ball(-.12, 0, .33, .17, helmet, (1.1, .9, .9)); ball(-.02, 0, .375, .115, 'black', (1, 1.05, .62)); box(-.55, 0, .42, .16, .52, .035, c, .012); [cyl(-.55, k * .16, .33, .02, .2, 'brass') for k in (-1, 1)]; cyl(.28, 0, .352, .13, .02, 'paper', (0, .13, 0), .004)
        if n is not None: text(str(n), .28, 0, .37, .2, 'black', (0, .13, -H), .003)
        for i in (-.36, .38):
            for k in (-1, 1): cyl(i, k * .29, .15, .15, .11, 'rubber', (H, 0, 0), .035); cyl(i, k * .35, .15, .075, .02, 'brass', (H, 0, 0), .006)
        cyl(-.2, .22, .2, .03, .8, 'brass', (0, H, 0)); cyl(-.2, -.22, .2, .03, .8, 'brass', (0, H, 0)); [ball(.6, k * .1, .2, .035, 'glow' if lights else 'white') for k in (-1, 1)]
    return e
def pine(x, y, s=1, m='mint'):
    cyl(x, y, .15 * s, round(.09 * s, 3), round(.4 * s, 3), 'oak')
    for i in range(3): put(shape(('cone', i), lambda i=i: bpy.ops.mesh.primitive_cone_add(radius1=.62 - i * .14, radius2=.03, depth=.75, vertices=36), m, .03), (x, y, (.6 + i * .42) * s), (0, 0, 0), (s, s, s))
def bush(x, y, s=1): ball(x, y, .18 * s, .3, 'hedge', (s * 1.2, s, s * .8)); ball(x + .25 * s, y + .1 * s, .14 * s, .3, 'hedge', (s * .8, s * .7, s * .6))
def lantern(x, y, h=1.1, power=0, m='glow'):
    cyl(x, y, h / 2, .022, h, 'brass'); ball(x, y, h, .075, m)
    if power: point((x, y, h + .02), power)
def peg(x, y, z=0, c='red', a=0, s=1, hat=None, eyes=True, arm=None, skin='pine'):
    """A little wooden person. a: where it looks (0 is to the viewer)."""
    e = group(x, y, z, a, s)
    with within(e):
        cyl(0, 0, .21, .17, .42, c, top=.09); ball(0, 0, .52, .15, skin)
        if eyes: [ball(k * .055, -.135, .54, .02, 'black') for k in (-1, 1)]
        if hat == 'cap': ball(0, 0, .575, .152, 'white', (1.02, 1.02, .72)); box(0, -.16, .58, .2, .16, .025, 'white', .01)
        if hat == 'helmet': ball(0, .01, .55, .17, c, (1, 1, .95)); box(0, -.135, .55, .2, .07, .07, 'black', .02)
        if hat == 'top': cyl(0, 0, .74, .11, .2, 'black'); cyl(0, 0, .645, .18, .025, 'black')
        if arm: [cyl(k * .16, -.05, .34, .03, .24, c, (.6, k * -.7, 0)) for k in (-1, 1)]
    return e
def robot(x, y, z=0, a=0, s=1, c='steel'):
    """The AI marshal: a little tin robot with a white cap."""
    e = group(x, y, z, a, s)
    with within(e):
        cyl(0, 0, .2, .17, .38, c, top=.13); box(0, 0, .54, .34, .28, .24, c, .05); box(0, -.142, .54, .26, .01, .15, 'black', .003); [ball(k * .065, -.15, .55, .03, 'screen', (1, .4, 1)) for k in (-1, 1)]; [cyl(k * .19, 0, .54, .04, .05, 'brass', (0, H, 0)) for k in (-1, 1)]; ball(0, 0, .66, .13, 'white', (1.1, 1.1, .45)); box(0, -.17, .665, .2, .16, .02, 'white', .008); [ball(.03, -.17 + .01 * i, .16 + i * .08, .018, ('stop', 'amber', 'go')[i]) for i in range(3)]
    return e
def flag(x, y, z, m, a=0, lean=.3, s=1, chequer=False):
    e = group(x, y, z, a, s)
    with within(e):
        cyl(0, 0, .35, .014, .7, 'oak', (0, 0, 0))
        if chequer: [box(.045 + i * .075, .02 * math.sin(i * 1.2), .66 - j * .075, .075, .012, .075, ('black', 'white')[(i + j) % 2], 0) for i in range(6) for j in range(4)]
        else: [box(.045 + i * .075, .03 * math.sin(i * 1.1), .55, .08, .012, .3, m, 0, (0, 0, .4 * math.cos(i * 1.1))) for i in range(6)]
    e.rotation_euler.y = lean; return e
def stand(x, y, a=0, n=12, rows=4, rnd=None, full=.82):
    rnd = rnd or random.Random(3); e = group(x, y, 0, a)
    with within(e):
        for r in range(rows):
            box(0, r * .5, .2 + r * .32, n * .52, .5, .32, 'pine', .02)
            for i in range(n):
                if rnd.random() < full: c = rnd.choice(('red', 'blue', 'yellow', 'mint', 'cream', 'orange')); X = (i - n / 2 + .5) * .52 + rnd.uniform(-.05, .05); cyl(X, r * .5, .47 + r * .32, .14, .26, c, top=.09); ball(X, r * .5, .68 + r * .32, .125, rnd.choice(('pine', 'cream', 'oak')))
    return e
def gate(x, y, a=0, wide=2.5, lamps=('stop', 'stop', 'amber', 'go', 'go'), sign=None):
    """The start gate. It stands across the track, a: the direction in which the cars drive."""
    e = group(x, y, 0, a)
    with within(e):
        for k in (-1, 1): cyl(0, k * wide / 2, .9, .07, 1.9, 'red'); ball(0, k * wide / 2, 1.88, .11, 'brass')
        box(0, 0, 1.72, .22, wide, .42, 'black', .05); [ball(k * .12, (i - 2) * .4, 1.72, .12, l) for i, l in enumerate(lamps) for k in (-1, 1)]
    return e
def garage(x, y, c='red', a=0, open_=True, n=None, w=1.7, d=1.7):
    e = group(x, y, 0, a)
    with within(e):
        box(0, .1, .62, w, d, 1.24, 'cream', .04); box(0, .02, 1.34, w + .2, d + .25, .2, c, .06); box(0, -d / 2 + .09, .48, w - .4, .05, .96, 'black' if open_ else 'steel', .01)
        if open_: box(0, -d / 2 + .07, .9, w - .4, .06, .16, 'steel', .01); ball(0, -d / 2 + .2, .82, .05, 'glow')
        else: [box(0, -d / 2 + .055, .12 + i * .16, w - .44, .02, .12, 'steel', .02) for i in range(6)]
        cyl(0, -d / 2 - .05, 1.34, .16, .06, 'paper', (H, 0, 0))
        if n is not None: text(str(n), 0, -d / 2 - .09, 1.34, .24, 'black')
    return e
def tower(x, y, a=0, h=3):
    e = group(x, y, 0, a)
    with within(e):
        cyl(0, 0, h / 2, .5, h, 'cream', top=.38); [ring(0, 0, z * h, .5 - .12 * z, .03, 'red') for z in (.3, .6)]; cyl(0, 0, h + .3, .72, .6, 'glass', v=10); [box(.71 * math.cos(i * math.pi / 5 + .314), .71 * math.sin(i * math.pi / 5 + .314), h + .3, .05, .05, .62, 'brass', .01) for i in range(10)]; cyl(0, 0, h + .02, .82, .1, 'red'); cyl(0, 0, h + .68, .86, .16, 'red', top=.5); cyl(0, 0, h + 1.1, .02, .8, 'brass'); ball(0, 0, h + 1.5, .07, 'stop'); cyl(0, 0, h + .3, .5, .3, 'warm', v=10)
    return e
def watch(x, y, z=.86, a=.35, s=1, hand=.5):
    """The big stopwatch, leaning back a little."""
    e = group(x, y, z, a, s); e.rotation_euler.x = -.12
    with within(e):
        cyl(0, 0, 0, .8, .2, 'brass', (H, 0, 0), .05, 72); cyl(0, -.09, 0, .7, .05, 'paper', (H, 0, 0), .005, 72); cyl(0, 0, .9, .1, .2, 'brass'); ring(0, 0, 1.1, .16, .035, 'brass', (H, 0, 0)); cyl(.62, 0, .62, .07, .14, 'brass', (0, .78, 0))
        for i in range(60): t = i / 60 * 2 * math.pi; box(math.sin(t) * .6, -.12, math.cos(t) * .6, .03 if i % 5 == 0 else .012, .012, .14 if i % 5 == 0 else .07, 'black', 0, (0, t, 0))
        p = group(0, -.135, 0)
        with within(p): box(0, 0, .22, .03, .015, .62, 'red', 0); ball(0, 0, 0, .05, 'black')
        p.rotation_euler.y = hand; e['hand'] = p.name
    return e
def tyres(x, y, n=4, c=None): [cyl(x + .02 * (-1) ** i, y, .11 + i * .2, .26, .2, 'rubber' if not c or i % 2 else c, bev=.06) for i in range(n)]
def can(x, y, a=.3, s=1):
    e = group(x, y, 0, a, s)
    with within(e): box(0, 0, .42, .62, .34, .84, 'red', .06); cyl(-.15, 0, .9, .07, .2, 'brass', (0, .4, 0)); ring(.12, 0, .92, .14, .03, 'black', (H, 0, 0)); box(0, -.175, .4, .4, .02, .4, 'paper', .01)
    return e
def cup(x, y, z=0, s=1, m='brass'):
    e = group(x, y, z, 0, s)
    with within(e): cyl(0, 0, .05, .2, .1, 'black'); cyl(0, 0, .17, .04, .18, m); cyl(0, 0, .42, .1, .36, m, top=.24); [ring(k * .24, 0, .44, .1, .022, m, (H, 0, 0)) for k in (-1, 1)]
    return e
def scales(x, y, a=0, s=1, needle=.4):
    e = group(x, y, 0, a, s)
    with within(e):
        box(0, 0, .16, 1.9, 1.2, .3, 'mint', .06); box(0, 0, .36, 1.7, 1.0, .06, 'steel', .02); cyl(0, .78, .8, .06, 1.5, 'brass'); cyl(0, .74, 1.7, .5, .16, 'mint', (H, 0, 0), .04, 60); cyl(0, .655, 1.7, .42, .03, 'paper', (H, 0, 0), .004, 60)
        for i in range(21): t = (i - 10) / 10 * 2.2; box(math.sin(t) * .36, .635, 1.7 + math.cos(t) * .36, .02, .01, .09 if i % 5 == 0 else .05, 'black', 0, (0, t, 0))
        p = group(0, .625, 1.7)
        with within(p): box(0, 0, .13, .025, .012, .34, 'red', 0); ball(0, 0, 0, .04, 'black')
        p.rotation_euler.y = needle; e['hand'] = p.name
    return e
def crane(x, y, a=0, s=1, hook=True):
    """The tow truck."""
    e = group(x, y, 0, a, s)
    with within(e):
        box(.1, 0, .3, 1.5, .6, .2, 'yellow', .06); box(.55, 0, .6, .5, .56, .5, 'yellow', .1); box(.6, 0, .68, .44, .58, .22, 'glass', .03); cyl(-.3, 0, .75, .035, .95, 'black', (0, -.75, 0)); ball(-.62, 0, 1.08, .05, 'brass'); box(.52, 0, .9, .12, .3, .08, 'amber', .03)
        if hook: cyl(-.62, 0, .85, .008, .42, 'steel'); ring(-.62, 0, .6, .05, .014, 'steel', (H, 0, 0))
        for i in (-.4, .55):
            for k in (-1, 1): cyl(i, k * .31, .18, .18, .12, 'rubber', (H, 0, 0), .035); cyl(i, k * .375, .18, .08, .02, 'brass', (H, 0, 0), .006)
    return e
def screen(x, y, z=1.1, w=2, h=1.2, a=0, m='screen'):
    e = group(x, y, z, a)
    with within(e): box(0, 0, 0, w, .12, h, 'black', .04); box(0, -.065, 0, w - .14, .01, h - .14, m, 0); [cyl(k * w * .35, .02, -z / 2 - h / 4, .035, z - h / 2 + .1, 'brass') for k in (-1, 1)]
    return e
def fence(line, off, step=.8, m='white', closed=False):
    for i in range(0, len(line) - 1, max(1, int(step / .12))): s = sides(line, i, closed); q = line[i] + s * off; box(q.x, q.y, .12, .05, .05, .24, m, .01)
    strip(line, .02, .02, m, off=off, z=.2, closed=closed)

# ---------- light and camera ----------
def area(loc, to, size, power, col): d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = power; d.color = col; o = put(d, loc); o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def sun(frm, power, col, soft=.05): d = bpy.data.lights.new('s', 'SUN'); d.energy = power; d.color = col; d.angle = soft; o = put(d); o.rotation_euler = (-Vector(frm)).to_track_quat('-Z', 'Y').to_euler(); return o
def point(loc, power, col=(1, .62, .28), r=.08): d = bpy.data.lights.new('p', 'POINT'); d.energy = power; d.color = col; d.shadow_soft_size = r; return put(d, loc)
def sky(col, k=1): w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = k; return b
def cam(loc, to, lens=40, focus=None, f=.8):
    d = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', d); bpy.context.scene.collection.objects.link(o); o.location = loc; d.lens = lens; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    if f: d.dof.use_dof = True; d.dof.focus_distance = (Vector(focus or to) - Vector(loc)).length; d.dof.aperture_fstop = f
    return o
TILT = math.radians(48)      # how far the flat pictures look down. A place (x, y, z) stands at (x, y·sin + z·cos) in them
def flat(cx, cy, w):
    """The camera of the maps: no perspective, w units wide, its middle at the ground place (cx, cy)."""
    d = bpy.data.cameras.new('c'); d.type = 'ORTHO'; S = bpy.context.scene; R = S.render; d.ortho_scale = w if R.resolution_x >= R.resolution_y else w * R.resolution_y / R.resolution_x; d.clip_end = 400; o = bpy.data.objects.new('c', d); S.collection.objects.link(o); o.rotation_euler = (H - TILT, 0, 0); o.location = (cx, cy - math.cos(TILT) * 120, math.sin(TILT) * 120); S.camera = o; return o
def dusk(k=1): sun((-5, -3.4, 4.2), 3.1 * k, (1, .62, .36), .06); sun((6, 5, 6), .75 * k, (.5, .62, 1), .4); return sky((.30, .27, .42), .62 * k)
def night(k=1): sun((5, 5, 7), .62 * k, (.42, .58, 1), .2); sun((-5, -4, 5), .22 * k, (1, .7, .5), .3); return sky((.045, .075, .2), .75 * k)
def shoot(out): bpy.context.scene.render.filepath = out; bpy.ops.render.render(write_still=True)
