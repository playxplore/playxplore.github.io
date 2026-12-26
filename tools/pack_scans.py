"""Makes the small web versions of photoscanned materials for the final bosses (js/lib/cine.js reads them).   python tools/pack_scans.py folder-with-scans
The scans are from Poly Haven (polyhaven.com, licence CC0). Three pictures for each material: colour, surface (normals), and one with the height in red and the roughness in green."""
import sys, os, numpy as np, cv2
from PIL import Image
FROM = sys.argv[1]; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); JOBS = {'evals/boss/asphalt': ('asphalt_track', 1024)}
for to, (name, size) in JOBS.items():
    pic = lambda k: Image.open(f'{FROM}/{name}_{k}.jpg').convert('RGB').resize((size, size), Image.LANCZOS); out = f'{HERE}/art/{to}'; os.makedirs(os.path.dirname(out), exist_ok=True)
    pic('Diffuse').save(f'{out}.webp', quality=78, method=6); pic('nor_gl').save(f'{out}-n.webp', quality=84, method=6)
    h = np.asarray(pic('Displacement').convert('L')).astype('f4'); lo, hi = np.percentile(h, (1, 99)); h = ((h - lo) / (hi - lo) * 255).clip(0, 255); r = np.asarray(pic('Rough').convert('L')); Image.fromarray(np.dstack([h.astype('u1'), r, np.zeros_like(r)])).resize((size * 3 // 4,) * 2, Image.LANCZOS).save(f'{out}-h.webp', quality=66, method=6); print(to, [os.path.getsize(f'{out}{x}.webp') // 1024 for x in ('', '-n', '-h')], 'KB')
# the night sky: bright parts are squeezed with a square root, so that lamps and stars survive in 8 bits
sky = cv2.cvtColor(cv2.imread(f'{FROM}/dikhololo_night.hdr', cv2.IMREAD_UNCHANGED), cv2.COLOR_BGR2RGB); top = float(np.percentile(sky, 99.97)); q = np.sqrt((sky / top).clip(0, 1)); Image.fromarray((q * 255).astype('u1')).resize((1024, 512), Image.LANCZOS).save(f'{HERE}/art/evals/boss/sky.webp', quality=86, method=6); print('sky, brightest', top, os.path.getsize(f'{HERE}/art/evals/boss/sky.webp') // 1024, 'KB')
