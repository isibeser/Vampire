"""Skelette für das Spiel: runde, glaubwürdige Knochen an denselben 17 Gelenken wie koerper.js (masse für t:'skelett').
Schädel und Wirbel aus CC0-Netzen (OpenGameArt: human-skull von CDmir, dungeon debris von Paul Wortmann), der Rest selbst geformt.
Ergebnis: kulissen/gerippe.kul. Gruppe = (satz * 20 + knochen) * 32 + stoff. Satz 0 Gerippe, 1 Lendentuch, 2 Rüstung. Knochen 17: Tuch, das den Beinen folgt, 18: Tuch am Rumpf.
Aufruf: NS=<spielordner> python gerippe.py"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, bmesh
import spieldinge as sd
from spieldinge import B, ST, rn, r_, tau, flach
import netzbau
from netzbau import schreibe, rausch
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
ST2 = ST + ['schaedel', 'dtuch', 'auge']; netzbau.M.clear(); netzbau.M.update({n: i for i, n in enumerate(ST2)})
Z = sd.Z; H, BA, C, N, K, OR, UR, HR, OL, UL, HL, TR, SR, FR, TL, SL, FL = range(17); T = {}
def t(satz, kn): return T.setdefault((satz, kn), B())
kb = 'knochen'
def roehre(b, a, c, r0, r1, rm, bieg=(0, 0, 0), n=9, m=9, mat=kb):   # Röhrenknochen: dicke Enden, schlanke Mitte
    a, c = np.array(a, 'f8'), np.array(c, 'f8'); b.stab([a + (c - a) * k + np.array(bieg) * math.sin(k * math.pi) for k in np.linspace(0, 1, m)], lambda t: rm + (r0 - rm) * max(0, 1 - t / .24) ** 1.7 + (r1 - rm) * max(0, 1 - (1 - t) / .22) ** 1.7, mat, n=n, kachel=.3)
# ---------- Schädel und Wirbel aus CC0 ----------
def schaedel():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath='/home/user/werk/kul/roh/human-skull-0/skull-fbx/skull-fbx/skull-Low4K.fbx'); o = [o for o in bpy.data.objects if o.type == 'MESH'][0]; me = o.data; me.transform(o.matrix_world); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = .62; o.matrix_world.identity(); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.calc_loop_triangles(); s = .258 / 2.85
    P = np.array([(v.co.x * s, 1.535 + (v.co.z + 1.783) * s, -v.co.y * s + .030) for v in me.vertices]); nl = len(me.loops); uv = np.empty(nl * 2, 'f4'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) * [1, -1] + [0, 1]; lv = np.empty(nl, int); me.loops.foreach_get('vertex_index', lv); n = np.empty(nl * 3, 'f4'); me.corner_normals.foreach_get('vector', n); n = n.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1]; tr = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('loops', tr)
    k = np.c_[lv, np.round(uv * 4096), np.round(n * 12)].astype(int)[tr]; _, e, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); l = tr[e]; print('Schädel', len(tr) // 3); return P[lv[l]], n[l], uv[l], inv.reshape(-1, 3)
def wirbel():
    O = sd.oga(['spine']); P, I = O['spine']; eltern = np.arange(len(P))
    def f(i):
        while eltern[i] != i: eltern[i] = eltern[eltern[i]]; i = eltern[i]
        return i
    for a, b, c in I: eltern[f(a)] = f(b); eltern[f(b)] = f(c)
    g = np.array([f(i) for i in range(len(P))]); l = []
    for q in np.unique(g): m = g == q; l.append((P[m].mean(0), m)) if m.sum() > 60 else None
    return P, I, g, l
W_ = {}
def spinalkanal(n=17):
    """Wirbel in einer sanften S-Linie vom Becken zum Schädel, jeder Wirbel gehört zu einem Knochen"""
    P, I, g, l = wirbel(); # Achse der Vorlage: Spiel-z, geordnet
    l.sort(key=lambda q: -q[0][2]); print('Wirbel', len(l), [np.round(q[0], 2).tolist() for q in l[:3]]); aus = []; ys = np.linspace(.955, 1.545, 21)
    for i, y in enumerate(ys):
        c, m = l[min(len(l) - 1, 2 + i)]; Q = P[m] - c; idx = -np.ones(len(P), int); idx[m] = np.arange(m.sum()); J = idx[I[m[I[:, 0]]]]
        # örtliche Achse: Nachbarwirbel
        a, d = l[max(0, 1 + i)][0], l[min(len(l) - 1, 3 + i)][0]; v = d - a; v /= np.linalg.norm(v); o = np.array([0, 1., 0]); o -= v * o.dot(v); o /= np.linalg.norm(o); x = np.cross(v, -o); w = Q @ np.stack([x, v, o], 1)   # x quer, v hoch, o hinten/vorn
        w = w * (.070 - .016 * min(1, i / 9) if i < 16 else .060) / np.ptp(w[:, 0]); w[:, 1] *= .0355 / max(.012, np.ptp(w[:, 1]) * .72); z = -.045 - .030 * math.sin((y - .95) / .6 * math.pi * 1.05) + .03 * (y > 1.42) * (y - 1.42) / .1
        w[:, 2] = -w[:, 2]; J = J[:, ::-1] if np.linalg.det(np.stack([x, v, o], 1)) > 0 else J
        aus.append((w + [0, y, z], J, H if y < .97 else BA if y < 1.10 else C if y < 1.44 else N if y < 1.53 else K, z))
    return aus
# ---------- eigene Knochen ----------
def becken():
    b = t(0, H)
    for s in (-1, 1):
        # Beckenschaufel als gewölbte Fläche, doppelt für die Dicke
        def f(u, v, d): w = -2.35 + u * 3.0; r = .058 + .062 * v; return (s * (.028 + r * .80 * max(0, math.cos((u - .5) * 1.5)) * (.35 + .65 * v) + .030 * v + d * .5), .885 + .115 * v ** .85 * math.sin(.35 + u * 2.35), .058 - u * .125 + d * .3)
        b.f(lambda u, v: f(u, v, 0), 10, 6, kb, .3, zu=('r', s, .1, .2)); b.f(lambda u, v: f(u, v, -.012), 10, 6, kb, .3, zu=('r', -s, .3, .1))
        b.stab([f(u, 1, -.006) for u in np.linspace(0, 1, 11)], lambda t: .011 + .004 * math.sin(t * math.pi), kb, n=7, kachel=.3)
        b.stab([(s * .006, .865, .066), (s * .035, .868, .064), (s * .062, .876, .044), (s * .078, .885, .016)], lambda t: .013 + .003 * t, kb, n=8, kachel=.3); b.stab([(s * .010, .858, .062), (s * .026, .832, .044), (s * .040, .812, .010), (s * .050, .812, -.018), (s * .062, .845, -.022), (s * .075, .872, -.008)], lambda t: .010 + .006 * math.sin(t * math.pi), kb, n=8, kachel=.3); b.kugel(s * .080, .872, .004, .033, .033, .033, kb, n=10, kachel=.3)
    b.f(lambda u, v: ((u - .5) * .10 * (1 - v * .75), .985 - v * .155, -.060 - .030 * math.sin(v * math.pi * .8) + .022 * (2 * u - 1) ** 2 * (1 - v)), 6, 7, kb, .3, zu=('r', 0, 0, -1)); b.f(lambda u, v: ((u - .5) * .10 * (1 - v * .75), .985 - v * .155, -.046 - .030 * math.sin(v * math.pi * .8)), 6, 7, kb, .3, zu=('r', 0, 0, 1))
def brust():
    b = t(0, C)
    for i in range(12):
        y = 1.445 - i * .0315; br = [.062, .092, .112, .124, .132, .137, .139, .137, .131, .121, .104, .084][i]; ti = [.050, .070, .083, .092, .098, .101, .101, .098, .092, .080, .062, .046][i]; fall = [.030, .045, .060, .072, .082, .090, .096, .100, .100, .095, .070, .050][i]; ende = 2.78 if i < 7 else [2.55, 2.42, 2.25, 1.75, 1.35][i - 7]
        zr = -.075 - .010 * math.sin(i / 11 * math.pi)
        for s in (-1, 1):
            pt = []
            for w in np.linspace(.12, ende, 13): e = 1 - .10 * (w < .5) * (.5 - w); pt.append((s * br * math.sin(w) ** .86 * e, y - fall * (w / 2.8) ** 1.15 + .010 * math.sin(w * 2), zr + .070 - (ti + .022) * math.cos(w) * 1.0 + (.0 if w < 1.5 else .004)))
            if i < 7: j = 1.428 - i * .030; pt.append((s * .018, j - .008 * (i > 4) * (i - 4), .098 - .004 * abs(i - 4)))
            b.stab(pt, lambda t: (.0066 if i else .0075) * (1 - .25 * t) + .002 * (t < .06), kb, n=7, kachel=.25, oval=1.55)
    b.stab([(0, 1.445, .062), (0, 1.42, .078), (0, 1.38, .090), (0, 1.32, .100), (0, 1.26, .104), (0, 1.225, .100), (0, 1.205, .094)], lambda t: [.020, .024, .014, .016, .017, .010, .005][min(6, int(round(t * 6)))], kb, n=8, kachel=.3)
    for s in (-1, 1):   # Schlüsselbein und Schulterblatt
        b.stab([(s * .016, 1.443, .066), (s * .055, 1.452, .072), (s * .105, 1.450, .048), (s * .150, 1.440, .012), (s * .178, 1.428, -.004)], lambda t: .0085 + .003 * abs(2 * t - 1), kb, n=7, kachel=.3)
        P = np.array([[(s * (.062 + .098 * u * (1 - v * .72) + .012 * v), 1.435 - .170 * v - .010 * u, -.108 + .030 * u * (1 - v) + .012 * v - .010 * math.sin(u * math.pi) + d) for u in np.linspace(0, 1, 6)] for v in np.linspace(0, 1, 8) for d in (0,)]); b.gitter(P, kb, P[..., :2] / .3, zu=('r', 0, 0, -1)); b.gitter(P + [0, 0, .008], kb, P[..., :2] / .3, zu=('r', 0, 0, 1)); b.stab([*P[:, 0]], .006, kb, n=6, kachel=.3); b.stab([(s * .075, 1.405, -.114), (s * .125, 1.425, -.108), (s * .165, 1.438, -.060), (s * .186, 1.430, -.022)], lambda t: .008 + .003 * t, kb, n=7, kachel=.3); b.stab([(s * .150, 1.42, -.055), (s * .166, 1.412, -.012), (s * .160, 1.412, .018)], .008, kb, n=7, kachel=.3)
def arm(s):
    o, u, h = (OR, UR, HR) if s < 0 else (OL, UL, HL); x = s * .185; b = t(0, o); roehre(b, (x, 1.388, 0), (x, 1.112, 0), .021, .019, .0115, (s * .004, 0, -.004)); b.kugel(x - s * .008, 1.392, .002, .024, .023, .023, kb, n=10, kachel=.3); b.kugel(x - s * .016, 1.104, 0, .014, .014, .017, kb, n=8, kachel=.3); b.kugel(x + s * .014, 1.106, 0, .012, .013, .015, kb, n=8, kachel=.3)
    b = t(0, u); roehre(b, (x + s * .013, 1.092, .006), (x + s * .010, .852, .010), .011, .015, .0075, (s * .012, 0, .004)); roehre(b, (x - s * .010, 1.100, -.006), (x - s * .012, .850, -.008), .015, .010, .0078, (-s * .006, 0, -.004)); b.kugel(x - s * .010, 1.112, -.016, .012, .018, .012, kb, n=8, kachel=.3)
    b = t(0, h); x0 = x
    for i in range(7): b.kugel(x0 + (i % 2 - .5) * .014, .832 - (i // 4) * .013, -.024 + (i % 4) * .015 + .006 * (i // 4), .009, .0085, .009, kb, n=7, kachel=.2)
    for i in range(4):   # Faust um einen Griff längs z
        z = (1.5 - i) * .0185; l = [.96, 1.06, 1.0, .84][i]; k = [(s * .004, .818, z * .65), (s * .017, .790, z * .9), (s * .020, .764 + .004 * abs(i - 1), z), (s * .002, .742 - .002 * l, z * 1.02), (-s * .024 * l, .752, z * 1.0), (-s * .029 * l, .780, z * .98), (-s * .020, .793, z * .96)]
        for a, c, r in ((0, 2, .0062), (2, 3, .0060), (3, 4, .0056), (4, 6, .0050)): p = [np.array(q) + [x0, 0, 0] for q in k[a:c + 1]]; p = p if len(p) > 2 else [p[0], (p[0] + p[1]) / 2, p[1]]; b.stab(p, lambda t, r=r: r * (.72 + .55 * abs(2 * t - 1) ** 2), kb, n=6, kachel=.2)
    p = [np.array(q) + [x0, 0, 0] for q in ((0, .822, .020), (-s * .008, .802, .040), (-s * .018, .782, .046), (-s * .030, .768, .034), (-s * .034, .764, .016))]; b.stab(p[:3], lambda t: .0065 * (.75 + .5 * abs(2 * t - 1) ** 2), kb, n=6, kachel=.2); b.stab(p[2:], lambda t: .0056 * (.8 + .4 * abs(2 * t - 1) ** 2), kb, n=6, kachel=.2)
def bein(s):
    o, u, f = (TR, SR, FR) if s < 0 else (TL, SL, FL); x = s * .085; b = t(0, o); b.kugel(x - s * .002, .872, .004, .024, .024, .024, kb, n=10, kachel=.3); b.stab([(x, .872, .004), (x + s * .022, .862, .002), (x + s * .040, .846, 0)], .015, kb, n=8, kachel=.3); b.kugel(x + s * .044, .856, -.002, .016, .022, .018, kb, n=8, kachel=.3); roehre(b, (x + s * .038, .850, 0), (x + s * .002, .492, .004), .021, .026, .0145, (s * .006, 0, .012), m=11); b.kugel(x - s * .017, .478, -.004, .019, .021, .026, kb, n=9, kachel=.3); b.kugel(x + s * .017, .478, -.004, .019, .021, .026, kb, n=9, kachel=.3)
    b = t(0, u); b.kugel(x, .480, .034, .019, .021, .010, kb, n=9, kachel=.3); roehre(b, (x - s * .002, .452, .002), (x - s * .006, .105, .004), .030, .018, .0125, (0, 0, .006), m=11); roehre(b, (x + s * .026, .440, -.012), (x + s * .020, .092, -.006), .010, .011, .0058, (0, 0, -.004)); b.kugel(x - s * .014, .092, .004, .011, .016, .013, kb, n=8, kachel=.3)
    b = t(0, f); b.kugel(x, .076, .004, .021, .017, .026, kb, n=9, kachel=.3); b.stab([(x + s * .004, .062, .0), (x + s * .006, .042, -.026), (x + s * .006, .026, -.050)], lambda t: .019 + .003 * t, kb, n=9, kachel=.3); b.kugel(x, .052, .040, .024, .014, .024, kb, n=9, kachel=.3)
    for i in range(5):
        q = (i - 2) * .0165; sx = x + s * (q * .8 + .004); zz = [.150, .158, .152, .142, .130][i]; d = [.0088, .0062, .006, .006, .006][i]; b.stab([(sx, .050 - .003 * i, .052), (x + s * (q + .006), .034 - .002 * i, .100), (x + s * (q * 1.15 + .006), .016, zz)], lambda t, d=d: d * (.8 + .5 * abs(2 * t - 1) ** 2), kb, n=6, kachel=.2); b.stab([(x + s * (q * 1.15 + .006), .015, zz), (x + s * (q * 1.2 + .006), .016, zz + .024), (x + s * (q * 1.2 + .006), .009, zz + .046 - .004 * i)], lambda t, d=d: d * (1.05 - .45 * t), kb, n=6, kachel=.2)
def augen(b): 
    for s in (-1, 1): b.kugel(s * .0335, 1.6715, .094, .0085, .0085, .005, 'auge', n=9)
# ---------- Tuch und Rüstung ----------
def huelle(b, ringe, mat, n=36, f=9, ph=0, a0=0, a1=tau, fetzen=.0, kachel=.45, innen=1, fall=.004, dick=.006):
    """Stoff aus Ringen [Höhe, Breite, Tiefe, Falte]; unten zerrissen"""
    P = []; m = len(ringe)
    for j, (y, a, c, w) in enumerate(ringe):
        z = []
        for i in range(n + 1): q = a0 + (a1 - a0) * i / n; k = 1 + w * (math.sin(q * f + ph + y * 3) + .4 * math.sin(q * (2 * f + 1) + ph)); riss = (fetzen * (.5 + .5 * math.sin(i * 2.7 + ph) + .45 * math.sin(i * 5.1 + ph * 2) + .3 * math.sin(i * 9.7)) * (j / (m - 1)) ** 3 if fetzen else 0); z.append((math.sin(q) * a * k, y + riss, math.cos(q) * c * k))
        P.append(z)
    P = np.array(P); P = P + rausch(P * 7) * fall; ax = np.array([[(0, (P[j, 0, 1] + P[j + 1, 0, 1]) / 2, 0)] * n for j in range(m - 1)]); U = np.array([[(i / n * tau * .17 / kachel * 2, j_[0] / kachel * 2) for i in range(n + 1)] for j_ in ringe]); b.gitter(P, mat, U, rohr=ax)
    if abs(a1 - a0 - tau) < .01: b.naht()
    if innen: k = 1 - dick / .18; Pi = P * [k, 1, k]; N0 = len(b.teile); b.gitter(Pi, mat, U, rohr=ax); t_ = b.teile[N0]; t_['P'] = t_['P'][:, ::-1]; t_['N'] = -t_['N'][:, ::-1]; t_['uv'] = t_['uv'][:, ::-1]
def lendentuch(satz, mat='dtuch'):
    b = t(satz, 17); huelle(b, [(.955, .148, .112, .02), (.92, .152, .118, .03), (.85, .160, .130, .05), (.76, .172, .146, .07), (.66, .184, .158, .09), (.53, .196, .170, .11)], mat, n=48, f=7, ph=1.3, fetzen=.13)
    b = t(satz, H); huelle(b, [(.972, .150, .114, 0), (.965, .157, .121, 0), (.940, .157, .121, 0), (.932, .150, .114, 0)], 'leder', n=28, innen=0, fall=.001); b.blech(0, .928, .118, .055, .052, .012, 'messing', fase=.005)
def ruestung():
    lendentuch(2); b = t(2, 18)   # zerfetzter Waffenrock über den Rippen, vorn offen gerissen
    huelle(b, [(1.462, .098, .080, .01), (1.448, .150, .100, .015), (1.41, .178, .130, .02), (1.33, .176, .142, .03), (1.22, .168, .140, .04), (1.10, .154, .122, .05), (.97, .152, .116, .05)], 'dtuch', n=44, f=8, ph=.4, a0=.42, a1=tau - .20, fetzen=.05)
    b = t(2, C); huelle(b, [(1.525, .070, .064, 0), (1.518, .078, .072, 0), (1.49, .080, .076, 0), (1.468, .118, .098, 0), (1.452, .150, .112, 0), (1.440, .152, .114, 0)], 'dmetall', n=28, innen=1, fall=.0012)
    for i in range(14): q = tau * i / 14; b.niete(math.sin(q) * .140, 1.459, math.cos(q) * .106, .0065, 'y')
    # Brustriemen und halbe Brustplatte
    b.stab([(-.150, 1.445, .062), (-.095, 1.38, .116), (-.02, 1.28, .138), (.06, 1.18, .130), (.125, 1.09, .088), (.150, 1.04, .02), (.10, 1.06, -.09), (.0, 1.17, -.140), (-.09, 1.32, -.140), (-.145, 1.42, -.07), (-.150, 1.445, .062)], .0125, 'leder', n=7, oval=.45); b.niete(-.02, 1.28, .143, .017, 'z', mat='messing')
    for s in (-1, 1):   # Schulterstücke aus drei Lamellen
        b = t(2, OR if s < 0 else OL); x = s * .195
        for i, (r, y0, w0, w1) in enumerate(((.074, 1.398, 1.40, .10), (.080, 1.380, .42, -.22), (.078, 1.352, .34, -.28), (.074, 1.324, .30, -.30))):   # Kuppel und drei Lamellen darunter
            c = np.array([s * .176, y0, 0]); P = np.array([[c + [s * r * math.cos(v) * math.cos(u * .95), r * .92 * math.sin(v), r * 1.10 * math.cos(v) * math.sin(u)] for u in np.linspace(-1.9, 1.9, 17)] for v in np.linspace(w0, w1, 6)]); U = np.array([[(i_ * .06, j * .05) for i_ in range(17)] for j in range(6)]) * 2; b.gitter(P, 'dmetall', U, rohr=np.broadcast_to(c, (5, 16, 3))); Q = c + (P - c) * .95; k = len(b.teile); b.gitter(Q, 'dmetall', U, rohr=np.broadcast_to(c, (5, 16, 3))); q = b.teile[k]; q['P'] = q['P'][:, ::-1]; q['N'] = -q['N'][:, ::-1]; b.stab([*P[-1]], .0045, 'dmetall', n=6)
            for u in (2, 8, 14): b.niete(*(P[-2][u] + (P[-2][u] - c) * .01), .0065, 'x', s)
        b = t(2, UR if s < 0 else UL); xa = s * .185   # Armschiene
        b.rund(xa, 0, 0, [(.036, 1.058), (.039, 1.055), (.041, 1.04), (.036, .96), (.033, .89), (.036, .872), (.034, .868), (.030, .872)], 'dmetall', 16, kachel=.4); b.rund(xa, 0, 0, [(.040, 1.012), (.042, 1.008), (.040, .998), (.0385, .994)], 'leder', 16); b.rund(xa, 0, 0, [(.0355, .918), (.0385, .912), (.0375, .900), (.034, .896)], 'leder', 16)
        b = t(2, SR if s < 0 else SL); xb = s * .085   # Beinschiene, vorn mit Grat
        P = np.array([[(xb + (r + .006 * math.exp(-(u / .25) ** 2)) * math.sin(u), y, .004 + (r * 1.12 + .010 * math.exp(-(u / .25) ** 2)) * math.cos(u)) for u in np.linspace(-2.1, 2.1, 17)] for y, r in ((.462, .044), (.455, .048), (.40, .050), (.30, .046), (.20, .040), (.135, .042), (.128, .040))]); U = np.array([[(i_ * .03, j * .09) for i_ in range(17)] for j in range(7)]) * 2; c = np.array([[(xb, (P[j, 0, 1] + P[j + 1, 0, 1]) / 2, 0)] * 16 for j in range(6)]); b.gitter(P, 'dmetall', U, rohr=c); k = len(b.teile); Q = P.copy(); Q[..., 0] = xb + (P[..., 0] - xb) * .92; Q[..., 2] *= .92; b.gitter(Q, 'dmetall', U, rohr=c); q = b.teile[k]; q['P'] = q['P'][:, ::-1]; q['N'] = -q['N'][:, ::-1]
        for y in (.40, .21): b.rund(xb, 0, .003, [(.050 if y > .3 else .041, y + .010), (.0535 if y > .3 else .0445, y + .006), (.0535 if y > .3 else .0445, y - .006), (.050 if y > .3 else .041, y - .010)], 'leder', 18)
        b = t(2, TR if s < 0 else TL); b.kugel(xb, .487, .030, .045, .046, .030, 'dmetall', n=14)
    b = t(2, K)   # Eisenhelm mit Nasenschutz, Stirnreif und Kamm, darunter Reste einer Kettenhaube
    cy, cz = 1.700, -.002; pr = [(.1015, 0), (.1035, .012), (.1010, .045), (.092, .078), (.072, .108), (.045, .127), (.018, .137), (0, .140)]
    k = len(b.teile); b.rund(0, 0, 0, pr, 'dmetall', 28, kachel=.4); b.rund(0, 0, 0, [(.099, 0), (.0995, .045), (.088, .080), (.068, .106), (.04, .122), (0, .13)], 'dmetall', 20); q = b.teile[-1]; q['P'] = q['P'][:, ::-1]; q['N'] = -q['N'][:, ::-1]; b.rund(0, 0, 0, [(.100, -.012), (.1075, -.010), (.1085, 0), (.1085, .014), (.1040, .018)], 'dmetall', 28, kachel=.4); b.setz(k, [[.90, 0, 0, 0], [0, 1.0, 0, cy], [0, 0, 1.16, cz], [0, 0, 0, 1]])
    for i in range(16): q = tau * i / 16; b.niete(math.sin(q) * .0985, cy + .003, cz + math.cos(q) * .1265, .006, 'x' if abs(math.sin(q)) > .7 else 'z', math.copysign(1, math.sin(q) if abs(math.sin(q)) > .7 else math.cos(q)))
    b.stab([(0, cy + .06 * math.sin(w) * 0 + .142 * math.sin(w), cz + .127 * math.cos(w)) for w in np.linspace(.02, math.pi - .02, 17)], .0085, 'dmetall', n=7, oval=.8); b.f(lambda u, v: ((u - .5) * .026 * (1 - .15 * v), cy + .012 - .078 * v, cz + .1285 + .010 * v - .006 * (2 * u - 1) ** 2), 4, 5, 'dmetall', .4, zu=('r', 0, 0, 1)); b.f(lambda u, v: ((u - .5) * .026 * (1 - .15 * v), cy + .012 - .078 * v, cz + .1235 + .010 * v), 2, 3, 'dmetall', .4, zu=('r', 0, 0, -1))
    huelle(b, [(1.702, .091, .107, .0), (1.66, .093, .104, .02), (1.61, .090, .096, .03), (1.555, .098, .092, .04), (1.505, .122, .104, .05)], 'dmetall', n=30, f=9, a0=1.05, a1=tau - 1.05, fetzen=.035, kachel=.12)
def alles():
    becken(); brust(); [arm(s) or bein(s) for s in (-1, 1)]; augen(t(0, K)); lendentuch(1); ruestung(); E = []; bones = []
    for (satz, kn), b in T.items():
        for q in b.teile: q['l'] = np.zeros(q['P'].shape[:2] + (2,)); q['l'][..., 1] = q.get('var', .5)
        E.append((satz, kn, *b.alles()))
    P, N_, U, I = schaedel(); E.append((0, K, P, N_, U, np.full((len(P), 2), .5), np.full(len(P), netzbau.M['schaedel']), I))
    for P, J, kn, z in spinalkanal(): P, N_, U, J = flach(P, J, kachel=.2); E.append((0, kn, P, N_, U, np.full((len(P), 2), .5), np.full(len(P), netzbau.M['knochen']), J))
    # Verschattung mit allem, was zum Satz gehört
    ri = np.array([(math.sqrt(1 - z * z) * math.cos(k * 2.39996), math.sqrt(1 - z * z) * math.sin(k * 2.39996), z) for k, z in enumerate(np.linspace(.03, .97, 20))]); V = []; F = []; o = 0
    for e in E:
        if e[0] != 2: V.append(e[2]); F.append(e[7] + o); o += len(e[2])
    bv0 = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(F).tolist()); V = []; F = []; o = 0
    for e in E:
        if e[0] != 1: V.append(e[2]); F.append(e[7] + o); o += len(e[2])
    bv2 = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(F).tolist()); P_, N2, U_, L_, A_, I_ = [], [], [], [], [], []; o = 0
    for satz, kn, P, N_, U, L, A, I in E:
        bv = bv2 if satz == 2 else bv0; L = L.copy()
        for i in range(len(P)):
            q = N_[i]; a = np.array([1, 0, 0.]) if abs(q[0]) < .8 else np.array([0, 1., 0]); x = np.cross(q, a); x /= max(1e-9, np.linalg.norm(x)); D = ri @ np.stack([x, np.cross(q, x), q]); s = P[i] + q * .003; h = sum(1 - e[3] / .16 * .7 for e in (bv.ray_cast(Vector(s), Vector(d), .16) for d in D) if e[3] is not None); L[i, 0] = max(.10, 1 - h / 20 * 1.1)
        P_.append(P); N2.append(N_); U_.append(U - np.floor(U.min(0))); L_.append(L); A_.append(A + 32 * (satz * 20 + kn)); I_.append(I + o); o += len(P)
    # im Zehntelmillimeter ablegen: Maße mal 4 (gerippe.js teilt wieder)
    r = schreibe(Z + 'gerippe.kul', np.concatenate(P_) * 8, np.concatenate(N2), np.concatenate(U_), np.concatenate(L_).clip(0, 1), np.concatenate(A_), np.concatenate(I_), {'stoffe': ST2, 'mass': 8}); print('gerippe', r); [print(satz, sum(len(e[7]) for e in E if e[0] == satz)) for satz in range(3)]
    S = '/home/user/werk/kul/roh/human-skull-0/skull-fbx/skull-fbx/'; Image.open(S + 'Skull-Low.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(Z + 'schaedel_dif.webp', quality=82); Image.open(S + 'Skull-Low-normal.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(Z + 'schaedel_nor.webp', quality=84)
    for a, q in (('diff', 80), ('nor_gl', 84), ('arm', 76)): Image.open(f'/home/user/werk/probe/stoffe/caban_{a}.jpg').convert('RGB').resize((256, 256), Image.LANCZOS).save(f'{Z}dtuch_{dict(diff="dif", nor_gl="nor", arm="arm")[a]}.webp', quality=q)
if __name__ == '__main__': alles()
