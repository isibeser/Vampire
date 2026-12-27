"""Lässt Blutstropfen über das echte Gesicht laufen und merkt sich Dicke und Zeitpunkt.
Ergebnis: blut.png (R = Dicke, G = wann es dort ankommt), Blick von vorn auf das Kinn. Aufruf: python blut.py <held.blend> <aus.png>"""
import sys, bpy, numpy as np, math, random
from mathutils import Vector, noise
random.seed(9); bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); H = bpy.data.objects['Haut']; K = 768; X0, Z0, B = -.05, 1.485, .10   # Ausschnitt in Metern
xx = X0 + (np.arange(K) + .5) / K * B; zz = Z0 + (np.arange(K) + .5) / K * B; dick = np.zeros((K, K)); zeit = np.ones((K, K))
def tupf(x, z, r, d, t):
    i0, i1 = np.searchsorted(xx, (x - r, x + r)); j0, j1 = np.searchsorted(zz, (z - r, z + r))
    if i1 <= i0 or j1 <= j0: return
    q = np.hypot(xx[i0:i1][None] - x, zz[j0:j1][:, None] - z) / r; h = d * np.sqrt(np.clip(1 - q * q, 0, 1)); s = dick[j0:j1, i0:i1]; g = zeit[j0:j1, i0:i1]; m = (h > 0) & (g > t); g[m] = t; np.maximum(s, h, out=s)
def strahl(x, z): ok, p, n, _ = H.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); return (p, n) if ok else (None, None)
def rinnsal(x, z, r, t0, tempo, lang):
    vx = 0; weg = 0; t = t0; pause = 0
    while weg < lang:
        p, n = strahl(x, z)
        if p is None or n.z < -.93: break
        g = Vector((0, 0, -1)) + n * n.z; w = noise.noise(Vector((x * 260, z * 90, t0 * 7))); vx = vx * .86 + (g.x * .9 + w * .55) * .14; s = .00022; d = Vector((vx, -max(.35, -g.z))).normalized(); x += d.x * s; z += d.y * s; weg += s
        eng = .72 + .28 * noise.noise(Vector((z * 420, t0 * 3, 1))); schwund = 1 - .45 * weg / lang; tupf(x, z, r * eng * schwund, .55 * eng, t); t += s / tempo * (1 + .9 * max(0, noise.noise(Vector((z * 200, 5, t0)))))
    for k in range(10): tupf(x, z + r * .25 * k * .3, r * (1.55 - k * .07), 1.0 - .04 * k, t)   # der Tropfen am Ende
    return t
# Lippen: unregelmäßiger, dünner Film, in den Mundwinkeln mehr
for k in range(2600):
    x = random.uniform(-.0245, .0245); a = abs(x) / .0245; oben = random.random() < .33; z = 1.5628 - .0035 * a + (random.uniform(0, .0065) * (1 - a) ** .5 if oben else -random.uniform(0, .0115) * (1 - a * a) ** .6)
    w = noise.noise(Vector((x * 170, z * 260, 3))); 
    if w > (.22 if oben else -.12): tupf(x, z, random.uniform(.0005, .0013), .07 + .22 * max(0, w + .12), .02 + .10 * random.random() + .06 * a)
e = [rinnsal(-.0195, 1.5585, .00125, .10, .11, .060), rinnsal(.0165, 1.5550, .00080, .22, .085, .024), rinnsal(-.0062, 1.5455, .00105, .30, .075, .050), rinnsal(.0215, 1.5580, .0010, .42, .12, .048), rinnsal(-.0150, 1.5520, .0006, .36, .10, .013)]
print('Ende', [round(q, 2) for q in e]); m = max(e)
for x, z, r in [(-.0275, 1.549, .0009), (.028, 1.5525, .0006), (-.0305, 1.5445, .0005), (.0095, 1.5395, .0007), (.0325, 1.541, .0004), (-.012, 1.580, .0004)]: tupf(x, z, r, .7, .05)
zeit = np.clip(zeit / m, 0, 1)
def weich(a, n):
    for _ in range(n): q = np.pad(a, 1, 'edge'); a = (q[1:-1, 1:-1] * 4 + (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) * 2 + q[:-2, :-2] + q[2:, 2:] + q[:-2, 2:] + q[2:, :-2]) / 16
    return a
# Zeit etwas über den Rand ziehen, damit beim Weichzeichnen keine hellen Säume entstehen
for _ in range(8): q = np.pad(zeit, 1, 'edge'); mn = np.min([q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]], 0); zeit = np.where(dick > 0, zeit, np.minimum(zeit, mn))
b = np.ones((K, K, 4), 'f4'); b[..., 0] = weich(dick, 2); b[..., 1] = weich(zeit, 1); b[..., 2] = 0; im = bpy.data.images.new('blut', K, K); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(b.ravel()); im.filepath_raw = sys.argv[2]; im.file_format = 'PNG'; im.save()
