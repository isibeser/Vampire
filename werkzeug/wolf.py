"""Wolf für das Spiel aus dem CC0-Netz „3d wolf“ (OpenGameArt). Umgeformt: kleine Ohren, eigene Augen, schwere Brust, schmale Taille.
Ergebnis: kulissen/wolf.kul mit Gelenken und Fellängen im zweiten Bildfeld, dazu wolf_dif/_nor.webp.
uv1.x = gelenkA*2048 + gelenkB*64 + anteilB (0..63), uv1.y = fell*256 + verschattung. Gelenke in der Reihenfolge von G, wie in zeug.js tier().
Aufruf: NS=<spielordner> python wolf.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
from netzbau import schreibe
F = '/home/user/werk/kul/roh/3d-wolf/3dwolf_blend/'; Z = os.environ.get('NS', '/home/user/werk/nachtsiegel') + '/spiel/kulissen/'
G = ['leib', 'huefte', 'brust', 'hals', 'kopf', 'kiefer', 'schwanz1', 'schwanz2', 'vl', 'vl2', 'vl3', 'vr', 'vr2', 'vr3', 'hl', 'hl2', 'hl3', 'hr', 'hr2', 'hr3']
N = {'b_Hip': 1, 'b_Spine01': 0, 'b_Spine02': 0, 'b_Spine03': 2, 'b_Neck': 3, 'b_Head': 4, 'b_Jaw': 5, 'b_Tail01': 6, 'b_Tail02': 6, 'b_Tail03': 7, 'b_Tail04': 7}
for s, v, h in (('Right', 8, 14), ('Left', 11, 17)): N.update({f'b_{s}UpperArm': v, f'b_{s}ForeArm': v + 1, f'b_{s}Hand01': v + 2, f'b_{s}Hand02': v + 2, f'b_{s}Hand03': v + 2, f'b_{s}Leg01': h, f'b_{s}Leg02': h + 1, f'b_{s}Foot01': h + 2, f'b_{s}Foot02': h + 2, f'b_{s}Foot03': h + 2})
bpy.ops.wm.open_mainfile(filepath=F + 'dog2.blend', use_scripts=False); o = bpy.data.objects['dog2']; me = o.data; gn = {g.index: g.name for g in o.vertex_groups}
bm = bmesh.new(); bm.from_mesh(me); dl = bm.verts.layers.deform.active; weg = [v for v in bm.verts if sum(w for k, w in v[dl].items() if gn[k].endswith('Eye')) > .5]; bmesh.ops.delete(bm, geom=weg, context='VERTS'); bmesh.ops.triangulate(bm, faces=bm.faces[:])
# ein Schritt Rundung nur an langen Kanten
bm.verts.ensure_lookup_table(); lang = [e for e in bm.edges if e.calc_length() > 9.5]; bmesh.ops.subdivide_edges(bm, edges=lang, cuts=1, smooth=.6, use_grid_fill=False); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.ensure_lookup_table()
P = np.array([(v.co.x, v.co.z, -v.co.y) for v in bm.verts]) / 100; W = np.zeros((len(P), 20))
for i, v in enumerate(bm.verts):
    for k, w in v[dl].items():
        if gn[k] in N: W[i, N[gn[k]]] += w
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); kopf = W[:, 4] + W[:, 5]; hals = W[:, 3]; x, y, z = P.T; X, Y, ZZ = x.copy(), y.copy(), z.copy()
# Ohren kürzer und nach hinten gelegt
oh = st(1.10, 1.17, y) * (np.abs(x) > .045) * (z < .57); X = X - np.sign(x) * oh * .008; Y = np.where(oh > 0, y - oh * (y - 1.10) * .48, Y); ZZ = np.where(oh > 0, z - oh * .055, ZZ)
# flacher, langer Schädel mit schwerer Schnauze
stirn = kopf * st(1.02, 1.11, y) * (1 - oh); Y -= stirn * .022; schn = kopf * st(.60, .75, z); X *= 1 + .14 * schn * (y > .9); ZZ += schn * .035
# Brust und Hals schwer, Taille schmal, Pfoten kleiner
br = np.exp(-((z - .20) / .20) ** 2) * st(.42, .60, y) * (1 - kopf); X *= 1 + .26 * br; Y -= br * .05 * (1 - st(.5, .72, y)); Y += br * .025 * st(.7, .8, y); X *= 1 + .30 * hals; ZZ = np.where(hals > .2, ZZ + (z - .38) * .22 * hals, ZZ)
ta = np.exp(-((z + .22) / .13) ** 2) * st(.44, .56, y) * (1 - W[:, 14:20].sum(1)); X *= 1 - .10 * ta; Y += ta * .045 * (1 - st(.52, .68, y))
sw = W[:, 6] + W[:, 7]; X *= 1 + .25 * W[:, 7]
Q = np.stack([X, Y, ZZ], 1)
for v, q in zip(bm.verts, Q): v.co = Vector(q)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.normal_update()
uv = bm.loops.layers.uv.active; P2, N2, U2, L2, I = [], [], [], [], []; nach = {}
baum = BVHTree.FromBMesh(bm); rng = np.random.default_rng(3); ri = rng.normal(size=(40, 3)); ri /= np.linalg.norm(ri, axis=1)[:, None]
ao = []
for v in bm.verts:
    n = v.normal; t = 0; m = 0
    for d in ri:
        d = Vector(d); c = d.dot(n)
        if c < 0: d = -d; c = -c
        m += c; h = baum.ray_cast(v.co + n * .004, d, .35); t += c * (0 if h[0] and h[3] < .35 else 1)
    ao.append(t / m)
ao = np.array(ao)
fell = .034 + .030 * hals + .022 * st(.70, .82, Y) * (1 - kopf) + .040 * sw * st(-.60, -.75, ZZ) ; bei = W[:, 8:20].sum(1); fell = fell * (1 - bei * .62); fell *= 1 - .75 * (W[:, 10] + W[:, 13] + W[:, 16] + W[:, 19]) * (Y < .12)
fell = fell * (1 - kopf) + kopf * (.022 * (1 - st(.52, .60, ZZ)) + .0035); fell[oh > .3] = .006
B = np.argsort(-W, 1)[:, :2]; wa = np.take_along_axis(W, B, 1); wb = wa[:, 1] / np.maximum(wa.sum(1), 1e-9)
L = np.stack([(B[:, 0] * 2048 + B[:, 1] * 64 + np.round(wb * 63)) / 65535, (np.round(fell / .12 * 255).clip(0, 255) * 256 + np.round(ao * 255)) / 65535], 1)
assert L.max() <= 1, L.max()
for f in bm.faces:
    t = []
    for l in f.loops:
        k = (l.vert.index, round(l[uv].uv.x, 4), round(l[uv].uv.y, 4))
        if k not in nach: nach[k] = len(P2); P2.append(l.vert.co[:]); N2.append(l.vert.normal[:]); U2.append((k[1], 1 - k[2])); L2.append(L[l.vert.index])
        t.append(nach[k])
    I.append(t)
P2 = np.array(P2); U2 = np.array(U2); print('uv', U2.min(0), U2.max(0), 'P', P2.min(0), P2.max(0)); I = np.array(I); a, b, c = P2[I[:, 0]], P2[I[:, 1]], P2[I[:, 2]]; fn = np.cross(b - a, c - a); print('Flächen zeigen nach außen:', (np.sum(fn * np.array(N2)[I[:, 0]], 1) > 0).mean())
print('wolf', schreibe(Z + 'wolf.kul', P2 * 8, np.array(N2), U2, np.array(L2), np.zeros(len(P2), 'i8'), I, {'mass': 8, 'fell': .12, 'gelenke': G}))
Image.open(F + 'dog2Color.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(Z + 'wolf_dif.webp', quality=78); Image.open(F + 'dog2Normal.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(Z + 'wolf_nor.webp', quality=80)
