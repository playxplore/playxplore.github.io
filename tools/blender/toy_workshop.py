# First look for the evals course: a toy workshop as a stop-motion set.   blender -b -P tools/blender/toy_workshop.py -- out.png 64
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
def robot(x, y, z, a='red', b='cream', s=1, tilt=0):
    box(x, y, z + .55 * s, .62 * s, .42 * s, .62 * s, a, .06 * s); box(x, y, z + 1.1 * s, .5 * s, .4 * s, .4 * s, b, .07 * s); cyl(x, y, z + .89 * s, .1 * s, .1 * s, 'brass')
    for k in (-1, 1): cyl(x + k * .12 * s, y - .2 * s, z + 1.13 * s, .075 * s, .05 * s, 'black', (H, 0, 0)); cyl(x + k * .12 * s, y - .225 * s, z + 1.13 * s, .035 * s, .02 * s, 'glow', (H, 0, 0), 0); cyl(x + k * .17 * s, y, z + .15 * s, .09 * s, .3 * s, 'brass'); box(x + k * .17 * s, y - .06 * s, z + .05 * s, .22 * s, .36 * s, .1 * s, a, .03 * s); ball(x + k * .36 * s, y, z + .74 * s, .09 * s, 'brass'); cyl(x + k * .42 * s, y - .03 * s, z + .54 * s, .06 * s, .36 * s, b, (0, k * .25, 0)); ball(x + k * .47 * s, y - .04 * s, z + .34 * s, .085 * s, a); cyl(x + k * .27 * s, y, z + 1.12 * s, .06 * s, .06 * s, 'brass', (0, H, 0))
    box(x, y - .215 * s, z + .6 * s, .34 * s, .02 * s, .24 * s, b, .01); [cyl(x + (i - 1) * .1 * s, y - .235 * s, z + .6 * s, .035 * s, .03 * s, ('yellow', 'mint', 'blue')[i], (H, 0, 0), .005) for i in range(3)]; cyl(x, y, z + 1.36 * s, .015 * s, .16 * s, 'brass'); ball(x, y, z + 1.46 * s, .05 * s, 'yellow'); windkey(x, y + .2 * s, z + .6 * s, s)
def bear(x, y, z, f='felt', s=1):
    ball(x, y, z + .42 * s, .36 * s, f, (1, .85, 1.08)); ball(x, y - .06 * s, z + 1.0 * s, .3 * s, f); ball(x, y - .27 * s, z + .4 * s, .2 * s, 'felt2', (1, .5, 1.1)); ball(x, y - .31 * s, z + .94 * s, .13 * s, 'felt2', (1.1, .8, .85)); ball(x, y - .42 * s, z + .98 * s, .042 * s, 'black', (1.2, .8, .9))
    for k in (-1, 1): ball(x + k * .22 * s, y - .02 * s, z + 1.23 * s, .11 * s, f, (1, .6, 1)); ball(x + k * .22 * s, y - .07 * s, z + 1.23 * s, .065 * s, 'felt2', (1, .5, 1)); ball(x + k * .11 * s, y - .33 * s, z + 1.07 * s, .034 * s, 'black'); ball(x + k * .36 * s, y - .1 * s, z + .55 * s, .13 * s, f, (.85, .9, 1.7)); ball(x + k * .2 * s, y - .3 * s, z + .13 * s, .15 * s, f, (.9, 1.5, .9)); ball(x + k * .2 * s, y - .52 * s, z + .15 * s, .085 * s, 'felt2', (1, .25, 1))
    ring(x, y - .02 * s, z + .75 * s, .2 * s, .035 * s, 'red'); [ball(x + k * .08 * s, y - .28 * s, z + .73 * s, .06 * s, 'red', (1.4, .6, .9)) for k in (-1, 1)]
def car(x, y, z, c='blue', s=1):
    box(x, y, z + .22 * s, .95 * s, .46 * s, .2 * s, c, .08 * s); box(x - .05 * s, y, z + .4 * s, .46 * s, .38 * s, .22 * s, 'cream', .08 * s); [cyl(x + i * .3 * s, y + j * .24 * s, z + .13 * s, .13 * s, .08 * s, 'black', (H, 0, 0)) or cyl(x + i * .3 * s, y + j * .285 * s, z + .13 * s, .06 * s, .02 * s, 'brass', (H, 0, 0), .004) for i in (-1, 1) for j in (-1, 1)]; windkey(x, y - .5 * s, z + .24 * s, .0001)
# table, wall, shelves
box(0, .6, -.15, 13, 6, .3, 'oak', .05); box(0, 3.4, 2.5, 14, .2, 7, 'wall', 0)
for zz in (1.75, 3.1): box(0, 2.95, zz, 9.6, .75, .1, 'pine', .02); [box(x, 3.05, zz - .18, .08, .5, .28, 'pine') for x in (-4.4, -1.5, 1.5, 4.4)]
for i in range(9): x = -4.2 + i * 1.05; k = i % 4; robot(x, 2.9, 1.8, *[('blue', 'cream'), ('mint', 'yellow'), ('yellow', 'red'), ('red', 'cream')][k], .62) if i % 2 == 0 else bear(x, 2.95, 1.8, 'felt' if i % 4 == 1 else 'felt2', .62)
for i in range(6): x = -3.7 + i * 1.5; box(x, 2.9, 3.36, .6 + R.random() * .4, .5, .4, ('red', 'cream', 'blue', 'yellow', 'mint', 'pine')[i], .03); (ball(x, 2.85, 3.74, .16, ('yellow', 'red', 'mint')[i % 3]) if i % 2 else car(x, 2.9, 3.56, ('blue', 'red', 'mint')[i % 3], .55))
# conveyor belt with rollers
box(0, 0, .42, 10.5, 1.15, .1, 'rubber', .045); [cyl(-5 + i * .5, 0, .34, .09, 1.1, 'brass', (H, 0, 0)) for i in range(21)]; [box(0, k * .66, .3, 10.6, .12, .34, 'red', .04) for k in (-1, 1)]; [cyl(x, k * .66 , .1, .08, .3, 'brass') for x in (-4, -2, 0, 2, 4) for k in (-1, 1)]; [cyl(-5 + i * 1.0, -.73, .3, .045, .03, 'brass', (H, 0, 0), .005) for i in range(11)]
bear(-3.05, 0, .47, 'felt', 1); robot(-1.05, 0, .47, 'blue', 'cream', 1); bear(2.75, 0, .47, 'felt2', 1); car(4.6, 0, .47, 'yellow', 1.05)
# the testing machine: an arch over the belt with a stamp, a dial and two lamps
for k in (-1, 1): box(.85 + k * .78, .1, 1.35, .2, .95, 1.8, 'mint', .05)
box(.85, .1, 2.45, 2.0, 1.05, .5, 'mint', .09); cyl(.85, -.46, 2.45, .2, .08, 'brass', (H, 0, 0)); cyl(.85, -.5, 2.45, .165, .04, 'paper', (H, 0, 0), .003); box(.88, -.53, 2.5, .02, .015, .16, 'red', 0, (0, .5, 0)); cyl(.85, .05, 2.0, .1, .5, 'brass'); cyl(.85, .05, 1.72, .28, .14, 'red', bev=.04); ring(.85, .05, 1.92, .12, .03, 'brass')
for k, m in ((-1, 'redl'), (1, 'green')): cyl(.85 + k * .58, -.46, 2.46, .12, .06, 'brass', (H, 0, 0)); ball(.85 + k * .58, -.5, 2.46, .095, m if k == 1 else 'red')
robot(.85, 0, .47, 'yellow', 'cream', .8)
# tools and broken toys in front
bear(-4.55, -1.5, 0, 'felt', .8); robot(4.4, -1.55, 0, 'red', 'cream', .78); box(-2.6, -1.75, .04, 1.1, .8, .05, 'paper', .004, (0, 0, .3)); box(-2.55, -1.72, .07, 1.0, .7, .02, 'paper', .004, (0, 0, .12)); cyl(-2.2, -1.9, .12, .035, .9, 'yellow', (0, H, .5), .004, 6)
for i in range(16): a = R.random() * 6.3; r = R.random() ** .5 * .55; cyl(1.5 + math.cos(a) * r, -1.75 + math.sin(a) * r * .7, .03, .07 + R.random() * .06, .04, 'brass', (R.random() * .3, R.random() * .3, 0), .008, 12)
cyl(2.75, -1.9, .13, .05, .75, 'red', (0, H, -.5)); cyl(3.2, -2.14, .13, .022, .45, 'brass', (0, H, -.5)); ball(.4, -1.95, .16, .16, 'mint'); ring(-.7, -1.9, .06, .2, .05, 'brass')
# lamp hanging over the machine
cyl(-1.2, .6, 5.0, .012, 2.2, 'black'); bpy.ops.mesh.primitive_cone_add(radius1=.62, radius2=.12, depth=.45, location=(-1.2, .6, 3.95), vertices=64); fin(bpy.context.object, 'red', .02); ball(-1.2, .6, 3.76, .16, 'glow')
def area(loc, to, size, power, col): bpy.ops.object.light_add(type='AREA', location=loc); o = bpy.context.object; o.data.size = size; o.data.energy = power; o.data.color = col; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-6, -5, 7), (0, 0, .5), 3.2, 900, (1, .82, .6)); area((7, -3, 4), (0, 0, 1), 4, 260, (.5, .72, 1)); area((3, 2.6, 6.2), (0, 2.9, 1.5), 2, 160, (1, .66, .36)); bpy.ops.object.light_add(type='POINT', location=(-1.2, .5, 3.45)); bpy.context.object.data.energy = 210; bpy.context.object.data.color = (1, .62, .3); bpy.context.object.data.shadow_soft_size = .2
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.05, .07, .1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .5
bpy.ops.object.camera_add(location=(-1.0, -10.6, 3.7)); cam = bpy.context.object; cam.data.lens = 46; cam.rotation_euler = (Vector((.05, .2, 1.35)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector((.3, -.1, 1.1)) - cam.location).length; cam.data.dof.aperture_fstop = .55; S.camera = cam
S.render.image_settings.file_format = 'PNG'; S.render.filepath = out; bpy.ops.render.render(write_still=True)
