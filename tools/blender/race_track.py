# Second idea for the evals course: a miniature race track.   blender -b -P tools/blender/race_track.py -- out.png 64
import bpy, math, random, sys
from mathutils import Vector
out, samples = sys.argv[sys.argv.index('--')+1:][:2]; R = random.Random(5)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.samples = int(samples); C.use_denoising = True
P = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'CUDA'):
    try:
        P.compute_device_type = kind; P.get_devices(); [setattr(d, 'use', True) for d in P.devices]; C.device = 'GPU'; break
    except Exception as e: print(kind, e)
S.render.resolution_x, S.render.resolution_y = 1920, 1080; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = 0.15
def mat(name, col, rough=.5, metal=0, bump=0, scale=30, coat=0, wood=None, emit=0, fuzz=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Sheen Weight'].default_value = fuzz
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    tc = n.new('ShaderNodeTexCoord')
    if wood:
        w = n.new('ShaderNodeTexWave'); w.bands_direction = 'Y'; w.inputs['Scale'].default_value = 1.1; w.inputs['Distortion'].default_value = 5; w.inputs['Detail'].default_value = 5; w.inputs['Detail Scale'].default_value = 1.6; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.12, 2.6, 2.6); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*col, 1); r.color_ramp.elements[1].color = (*wood, 1); l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], w.inputs[0]); l.new(w.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6; k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = bump; k.inputs['Distance'].default_value = .02; l.new(tc.outputs['Object'], t.inputs[0]); l.new(t.outputs[0], k.inputs['Height']); l.new(k.outputs[0], b.inputs['Normal'])
    return m
M = dict(oak=mat('oak', (.33, .15, .055), .45, wood=(.52, .27, .11), bump=.2, scale=60), pine=mat('pine', (.62, .38, .17), .5, wood=(.74, .5, .26), bump=.15, scale=60), red=mat('red', (.72, .045, .03), .28, coat=.6, bump=.05), blue=mat('blue', (.03, .2, .5), .3, coat=.6, bump=.05), yellow=mat('yellow', (.93, .52, .03), .3, coat=.6, bump=.05), mint=mat('mint', (.2, .6, .47), .32, coat=.5, bump=.05), cream=mat('cream', (.88, .77, .58), .5, bump=.1), black=mat('black', (.012, .012, .015), .25, coat=.5), brass=mat('brass', (.83, .53, .17), .24, 1), rubber=mat('rubber', (.035, .035, .04), .75, bump=.2), felt=mat('felt', (.42, .2, .085), .95, bump=.9, scale=120, fuzz=.8), felt2=mat('felt2', (.75, .55, .33), .95, bump=.9, scale=120, fuzz=.8), wall=mat('wall', (.075, .19, .2), .9, bump=.25, scale=14), glow=mat('glow', (1, .62, .22), 1, emit=9), green=mat('green', (.1, .9, .3), 1, emit=6), redl=mat('redl', (1, .06, .03), 1, emit=6), paper=mat('paper', (.92, .87, .74), .8, bump=.1))
def fin(o, m, bev=.02, smooth=True):
    o.data.materials.append(M[m])
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; b.limit_method = 'ANGLE'
    if smooth: [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    return o
def box(x, y, z, sx, sy, sz, m, bev=.02, rot=(0, 0, 0)): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=rot); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(location=False, rotation=False); return fin(o, m, bev)
def cyl(x, y, z, r, h, m, rot=(0, 0, 0), bev=.015, v=48): bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=(x, y, z), rotation=rot, vertices=v); return fin(bpy.context.object, m, bev)
def ball(x, y, z, r, m, s=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=48, ring_count=24); o = bpy.context.object; o.scale = s; return fin(o, m, 0)
def ring(x, y, z, R_, r, m, rot=(0, 0, 0)): bpy.ops.mesh.primitive_torus_add(major_radius=R_, minor_radius=r, location=(x, y, z), rotation=rot); return fin(bpy.context.object, m, 0)
H = math.pi / 2
def windkey(x, y, z, s=1): cyl(x, y + .12 * s, z, .03 * s, .24 * s, 'brass', (H, 0, 0)); [ring(x + k * .1 * s, y + .27 * s, z, .085 * s, .028 * s, 'brass', (H, 0, 0)) for k in (-1, 1)]

def track(pts, w, z, m, off=0, h=.06):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '2D'; sp = c.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1); sp.use_cyclic_u = True
    for p, (x, y) in zip(sp.bezier_points, pts): p.co = (x, y, 0); p.handle_left_type = p.handle_right_type = 'AUTO'
    c.offset = off; c.extrude = 0; c.bevel_depth = 0; prof = bpy.data.curves.new('p', 'CURVE'); prof.dimensions = '2D'; q = prof.splines.new('POLY'); q.points.add(3)
    for p, (x, y) in zip(q.points, ((-w, -h), (w, -h), (w, h), (-w, h))): p.co = (x, y, 0, 1)
    q.use_cyclic_u = True; po = bpy.data.objects.new('p', prof); bpy.context.collection.objects.link(po); po.hide_render = True; c.bevel_mode = 'OBJECT'; c.bevel_object = po; c.resolution_u = 40; o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); o.location.z = z; o.data.materials.append(M[m]); return o
def racer(x, y, z, c, a, n=0, s=1):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); e.location = (x, y, z); e.rotation_euler.z = a; e.scale = (s, s, s); k0 = set(bpy.data.objects)
    ball(0, 0, .2, .5, c, (1.25, .42, .34)); box(.1, 0, .13, 1.05, .34, .1, c, .05); ball(-.12, 0, .33, .17, 'cream', (1.1, .9, .9)); ball(-.12, 0, .36, .125, 'black'); box(-.55, 0, .42, .16, .52, .035, c, .012); [cyl(-.55, k * .16, .33, .02, .2, 'brass') for k in (-1, 1)]; cyl(.28, 0, .352, .13, .02, 'paper', (0, .13, 0), .004); box(.05, 0, .37, .7, .06, .02, 'cream', .005, (0, .05, 0))
    for i in (-.36, .38):
        for k in (-1, 1): cyl(i, k * .29, .15, .15, .11, 'rubber', (H, 0, 0), .035); cyl(i, k * .35, .15, .075, .02, 'brass', (H, 0, 0), .006)
    cyl(-.2, .22, .2, .03, .8, 'brass', (0, H, 0)); [ball(.6, k * .1, .2, .035, 'glow') for k in (-1, 1)]
    for o in set(bpy.data.objects) - k0: o.parent = e
M['grass'] = mat('grass', (.045, .16, .035), .95, bump=1, scale=90, fuzz=.5); M['road'] = mat('road', (.03, .032, .04), .5, bump=.1, scale=80)
box(0, 1, -.2, 26, 18, .3, 'grass', 0); L = [(-5.2, -.6), (-3.4, -2.1), (.5, -1.75), (4.2, -2.0), (5.9, .2), (3.6, 2.4), (.9, 1.3), (-1.6, 2.7), (-4.6, 2.2)]
track(L, 1.0, -.035, 'cream', h=.05); track(L, .9, 0, 'road'); [track(L, .022, .05, 'brass', off=o, h=.018) for o in (-.4, 0, .4)]
racer(-1.0, -1.45, .07, 'red', .06); racer(1.45, -1.05 - .35, .07, 'blue', -.02); racer(3.5, -2.3, .07, 'yellow', .12); racer(4.9, 1.6, .07, 'mint', 2.2, s=.95); racer(-3.2, 2.75, .07, 'cream', 3.3, s=.95)
# start gate with lamps, a stopwatch, a fuel can, tyres, a grandstand and pines
for k in (-1, 1): cyl(-2.45, -1.95 + k * 1.25, .9, .07, 1.9, 'red'); ball(-2.45, -1.95 + k * 1.25, 1.88, .11, 'brass')
box(-2.45, -1.95, 1.72, .22, 2.5, .42, 'black', .05); [ball(-2.33, -2.75 + i * .4, 1.72, .12, ('redl', 'redl', 'yellow', 'green', 'green')[i]) for i in range(5)]
cyl(-4.6, -3.45, .85, .8, .2, 'brass', (H - .12, 0, .35), .05, 96); cyl(-4.57, -3.555, .86, .69, .04, 'paper', (H - .12, 0, .35), .005, 96); cyl(-4.6, -3.45, 1.78, .1, .22, 'brass', (0, 0, 0)); ring(-4.6, -3.43, 1.98, .16, .035, 'brass', (H, 0, .35))
for i in range(12):
    a = i / 12 * 2 * math.pi; x = math.sin(a) * .56; z = math.cos(a) * .56; box(-4.55 + x * math.cos(.35), -3.585 + x * math.sin(.35) + z * .12, .86 + z, .03, .015, .1 if i % 3 else .16, 'black', 0, (0, a, .35))
box(-4.47, -3.6, 1.05, .03, .02, .5, 'red', 0, (0, .5, .35)); ball(-4.555, -3.6, .86, .05, 'black')
for i, (x, y) in enumerate(((5.0, -3.9), (5.42, -3.7), (5.2, -4.1))): cyl(x, y, .13 + .0, .27, .2, 'rubber', bev=.06)
cyl(5.2, -3.9, .33, .27, .2, 'rubber', bev=.06); box(3.55, -3.85, .42, .62, .34, .84, 'red', .06, (0, 0, .3)); cyl(3.4, -3.9, .92, .07, .2, 'brass', (0, .4, .3)); ring(3.68, -3.8, .92, .14, .03, 'black', (H, 0, .3))
for r in range(4): box(-.6, 4.6 + r * .5, .2 + r * .32, 6.2, .5, .32, 'pine', .02); [ball(-3.4 + i * .52, 4.55 + r * .5, .55 + r * .32, .15, R.choice(('red', 'blue', 'yellow', 'mint', 'cream', 'felt'))) or cyl(-3.4 + i * .52, 4.55 + r * .5, .4 + r * .32, .13, .22, R.choice(('red', 'blue', 'yellow', 'mint', 'cream'))) for i in range(12) if R.random() < .82]
for x, y, s in [(-6.4, 3.6, 1.2), (-7.2, 1.2, 1), (-5.6, 5.4, 1.5), (5.4, 4.4, 1.4), (7.4, 2.6, 1.1), (7.2, -1.6, .9), (4.2, 5.8, 1.6), (.2, .1, .55), (1.1, -.1, .45), (-2.7, .55, .6), (2.8, .5, .55)]:
    cyl(x, y, .15 * s, .09 * s, .4 * s, 'oak')
    for i in range(3): bpy.ops.mesh.primitive_cone_add(radius1=(.62 - i * .14) * s, radius2=.03, depth=.75 * s, location=(x, y, (.6 + i * .42) * s), vertices=40); fin(bpy.context.object, 'mint', .03)
[cyl(-7 + i * 1.75, 3.55, .55, .02, 1.1, 'brass') and ball(-7 + i * 1.75, 3.55, 1.12, .07, 'glow') for i in range(9)]
def area(loc, to, size, power, col): bpy.ops.object.light_add(type='AREA', location=loc); o = bpy.context.object; o.data.size = size; o.data.energy = power; o.data.color = col; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-7, -4, 8), (0, 0, 0), 3, 950, (1, .72, .45)); area((8, 6, 7), (0, 0, 0), 5, 520, (.4, .55, 1)); area((2, -8, 5), (1, -1, 0), 3, 160, (1, .85, .7))
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.03, .05, .13, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .8
bpy.ops.object.camera_add(location=(-1.6, -10.2, 5.4)); cam = bpy.context.object; cam.data.lens = 40; cam.rotation_euler = (Vector((.05, -.3, .3)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector((.3, -1.5, .3)) - cam.location).length; cam.data.dof.aperture_fstop = .5; S.camera = cam
S.render.image_settings.file_format = 'PNG'; S.render.filepath = out; bpy.ops.render.render(write_still=True)
