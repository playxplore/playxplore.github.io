# The cars from 48 sides, seen from the angle of the maps, with their shadow.   blender -b -P tools/blender/cars.py -- outdir
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit as K, bpy
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True); N = 48; ONLY = sys.argv[sys.argv.index('--') + 2:]
for name in ONLY or ('red', 'blue', 'yellow', 'mint', 'cream'):
    for time in ('dusk', 'night'):
        S = K.fresh(samples=24, size=(192, 160), clear=True); bpy.ops.mesh.primitive_plane_add(size=8); p = bpy.context.object; p.is_shadow_catcher = True
        car = K.racer(0, 0, 0, name); (K.dusk if time == 'dusk' else K.night)(); K.flat(0, .06, 1.92)
        for i in range(N): car.rotation_euler.z = i / N * 2 * math.pi; K.shoot(f'{out}/{name}-{time}-{i:02}.png')
print('cars done')
