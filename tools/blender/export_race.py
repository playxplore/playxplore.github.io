# The whole race track as models for the browser: js/evals/boss/world.js reads them.   blender -b -P tools/blender/export_race.py -- outfile
# Format: a line of JSON (its length first, 4 bytes), then the numbers. Every vertex: position as 3 floats, normal as 3 signed bytes and one empty one. Then the indices, 4 bytes each.
import sys, os, math, json, struct, runpy; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy, numpy as np, kit as K
from mathutils import Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
# lighter models: small balls and rings need fewer planes, and every tree is the same tree in another size
K.ball = lambda x, y, z, r, m, s=(1, 1, 1): K.put(K.shape(('ball', *K.r4(r)), lambda: bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=36 if r > .4 else 24 if r > .14 else 14, ring_count=18 if r > .4 else 12 if r > .14 else 8), m), (x, y, z), (0, 0, 0), s)
K.ring = lambda x, y, z, R_, r, m, rot=(0, 0, 0): K.put(K.shape(('ring', *K.r4(R_, r)), lambda: bpy.ops.mesh.primitive_torus_add(major_radius=R_, minor_radius=r, major_segments=36 if R_ > .3 else 22, minor_segments=8), m), (x, y, z), rot)
_cyl = K.cyl; K.cyl = lambda x, y, z, r, h, m, rot=(0, 0, 0), bev=.015, v=40, top=None: _cyl(x, y, z, r, h, m, rot, bev if r > .05 else 0, min(v, 40 if r > .3 else 26 if r > .12 else 12), top)
_pine, _bush = K.pine, K.bush
def same(f):
    def g(x, y, s=1, *a):
        with K.within(K.group(x, y, 0, x * 7.3, s)): f(0, 0, 1, *a)
    return g
K.pine, K.bush = same(_pine), same(_bush)

meshes, blobs, seen = [], [], {}
def take(o, dg):
    """The mesh of an object, once for each shape."""
    key = (o.data.name, o.type)
    if key in seen: return seen[key]
    e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); n = len(me.loop_triangles)
    if not n: seen[key] = None; return None
    P = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); T = np.empty(n * 3, 'i4'); me.loop_triangles.foreach_get('vertices', T); C = np.empty(n * 9, 'f4'); me.loop_triangles.foreach_get('split_normals', C); C = np.round(C.reshape(-1, 3) * 127).astype('i1'); V = P[T]
    full = np.concatenate([np.round(V, 4), C.astype('f4')], 1); u, inv = np.unique(full, axis=0, return_inverse=True); e.to_mesh_clear(); m = o.data.materials[0].name if o.data.materials else 'white'
    seen[key] = len(meshes); meshes.append({'m': m, 'v': len(u), 'i': int(inv.size)}); blobs.append((u, inv.reshape(-1))); return seen[key]
def collect(skip=lambda o: False):
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); out = []
    for o in bpy.context.scene.objects:
        if o.type not in ('MESH', 'FONT') or skip(o): continue
        k = take(o, dg)
        if k is not None: M = o.matrix_world; out.append([k, [round(M[r][c], 4) for c in range(4) for r in range(3)]])
    return out
# ---------- the racing car, with its numbers. Wheels are told by their place ----------
K.fresh(engine='BLENDER_EEVEE'); cars = {}
e = K.racer(0, 0, 0, 'red'); cars['body'] = collect(); seen.clear(); numbers = []
for n in range(1, 7): bpy.ops.wm.read_factory_settings(use_empty=True); K.M.clear(); K.CACHE.clear(); K.paints(); K.text(str(n), .28, 0, .37, .2, 'black', (0, .13, -K.H), .003); numbers.append(collect()); seen.clear()
# ---------- the world: exactly the map of the course page ----------
world = []
def save(_=None):
    global world
    world = collect(lambda o: o.data.name.startswith('strip') or (o.data.materials and o.data.materials[0].name == 'grass'))
_fresh = K.fresh; K.fresh = lambda **k: _fresh(engine='BLENDER_EEVEE'); K.shoot = save; K.point = lambda *a, **k: None; sys.argv = sys.argv[:sys.argv.index('--') + 1] + [os.path.dirname(OUT) or '.', 'wide', 'night']; runpy.run_path(f'{HERE}/map.py', run_name='__main__')
head = json.dumps({'meshes': meshes, 'car': cars['body'], 'numbers': numbers, 'world': world}, separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4)
import gzip      # packed, because the web server doesn't pack this kind of file. The browser unpacks it
with gzip.open(OUT, 'wb') as f:
    f.write(struct.pack('<I', len(head))); f.write(head)
    for u, inv in blobs: a = np.zeros(len(u), np.dtype([('p', '<f4', 3), ('n', 'i1', 4)])); a['p'] = u[:, :3]; a['n'][:, :3] = u[:, 3:]; f.write(a.tobytes()); f.write(inv.astype('<u4').tobytes())
tri = sum(meshes[k]['i'] // 3 for k, _ in world); print('EXPORT', len(meshes), 'shapes', len(world), 'things', tri, 'triangles in the world', sum(meshes[k]['i'] // 3 for k, _ in cars['body']), 'in a car', os.path.getsize(OUT) // 1024, 'KB')
