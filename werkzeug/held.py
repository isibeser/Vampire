"""Baut den Helden: Mensch, Hemd, Weste, Mantel, Gürtel. Aufruf: python held.py <aus.blend>"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from mensch import *; from blend import *
import bmesh
from mathutils.kdtree import KDTree
GES = {'eyes/*-eye-scale': .55, 'eyes/*-eye-corner2': .5, 'head/head-invertedtriangular': .35, 'cheek/*-cheek-bones': .5, 'cheek/*-cheek-volume': -.5, 'nose/nose-scale-horiz': -.35, 'nose/nose-hump': .3, 'nose/nose-point': -.25, 'chin/chin-prominent': .4, 'chin/chin-width': -.4, 'ears/*-ear-shape-pointed': .9, 'mouth/mouth-upperlip-volume': .3, 'mouth/mouth-lowerlip-volume': .35, 'mouth/mouth-scale-horiz': -.15, 'eyebrows/eyebrows-trans': -.25, 'eyebrows/eyebrows-angle': .4, 'neck/neck-scale-horiz': -.2}
m = Mensch({'gender': 1, 'age': .5, 'muscle': .6, 'weight': .4, 'race': {'caucasian': .9, 'asian': .1}, 'kopf': 1.09}, GES)
leer(); voll = m.koerper(); bo = um(voll['p'][np.unique(voll['tri'])])[:, 2].min(); N = [b['name'] for b in m.rig['bones']]; NI = {n: i for i, n in enumerate(N)}
P = um(m.p) - [0, 0, bo]; W = voll['W']; KN = {n: (um(h) - [0, 0, bo], um(t) - [0, 0, bo]) for n, _, h, t in m.knochen()}
# Hilfsnetz "Trikot": eine glatte zweite Haut, aus der die Kleidung geschneidert wird
grp, tri = '', []
for z in open('/home/user/makehumancommunity/mpfb2/src/mpfb/data/3dobjs/base.obj'):
    if z.startswith('g '): grp = z.split()[1]
    elif z.startswith('f ') and grp == 'helper-tights': tri.append([int(q.split('/')[0]) - 1 for q in z.split()[1:]])
arm = W[:, [i for n, i in NI.items() if any(k in n for k in ('upperarm', 'lowerarm', 'hand'))]].sum(1)
TAIL = KN['spine_01'][0][2] + .035
baum = KDTree(len(P)); tv = sorted({v for f in tri for v in f}); [baum.insert(P[v], v) for v in tv]; baum.balance()
def gewichte(p, extra=None):
    G = np.zeros((len(p), len(N)))
    for i, q in enumerate(p):
        for _, v, d in baum.find_n(q, 4): G[i] += W[v] / (d + .004)
    G /= G.sum(1, keepdims=True); return extra(p, G) if extra else G
def fertig(o, G, mat, glatt=True):
    for b in np.nonzero(G.max(0) > .01)[0]:
        g = o.vertex_groups.new(name=N[b])
        for v in np.nonzero(G[:, b] > .01)[0]: g.add([int(v)], float(G[v, b]), 'REPLACE')
    o.data.materials.clear(); o.data.materials.append(mat); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
def aus_trikot(name, behalten, ab, schnitte=(), teil=1):
    """Stück aus dem Trikot schneiden, um 'ab' nach außen setzen, an Ebenen sauber beschneiden"""
    bm = bmesh.new(); neu = {}
    for f in tri:
        if all(behalten(P[v], arm[v]) for v in f):
            for v in f:
                if v not in neu: neu[v] = bm.verts.new(P[v])
            try: bm.faces.new([neu[v] for v in f])
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
    if teil: bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=teil, use_grid_fill=True, smooth=.6)
    for co, no, wer in schnitte:
        geo = [f for f in bm.faces if wer(f.calc_center_median())]; kan = {e for f in geo for e in f.edges}; ve = {v for f in geo for v in f.verts}
        bmesh.ops.bisect_plane(bm, geom=list(ve) + list(kan) + geo, plane_co=co, plane_no=no, clear_outer=True)
    bm.normal_update(); n0 = [v.normal.copy() for v in bm.verts]
    for v, n in zip(bm.verts, n0): v.co += n * (ab(v.co) if callable(ab) else ab)
    # Naht-UV: Abwicklung um Körper und Arm, in Metern, damit der Stoff überall gleich fein ist
    uv = bm.loops.layers.uv.new('UV')
    for f in bm.faces:
        c = f.calc_center_median(); n = f.normal
        for l in f.loops:
            q = l.vert.co; l[uv].uv = (q.y * 2, q.z * 2) if abs(n.x) > max(abs(n.y), abs(n.z)) else (q.x * 2, q.z * 2) if abs(n.y) > abs(n.z) else (q.x * 2, q.y * 2)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def gitter(name, f, nu, nv, su=1, sv=1, dreh=False):
    """Fläche aus einer Formel f(u, v)"""
    me = bpy.data.meshes.new(name); p = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; q = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    if dreh: q = [k[::-1] for k in q]
    me.from_pydata([list(map(float, v)) for v in p], [], q); uv = me.uv_layers.new(name='UV')
    for l in me.loops: i, j = l.vertex_index % (nu + 1), l.vertex_index // (nu + 1); uv.data[l.index].uv = (i / nu * su, j / nv * sv)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.update(); return o
def anwenden(o):
    bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = bpy.data.meshes.new_from_object(e); o.modifiers.clear(); o.data = me; return o
def falten(o, halt, bilder=26, groesser=.05, masse=.4, steif=12, biege=1.5, qual=8):
    """Stoffsimulation: das Tuch ist etwas größer als der Körper und legt sich in echte Falten"""
    g = o.vertex_groups.new(name='halt')
    for v in o.data.vertices: g.add([v.index], float(halt(v.co)), 'REPLACE')
    c = o.modifiers.new('Tuch', 'CLOTH'); s = c.settings; s.quality = qual; s.mass = masse; s.tension_stiffness = s.compression_stiffness = steif; s.shear_stiffness = steif * .6; s.bending_stiffness = biege; s.vertex_group_mass = 'halt'; s.shrink_min = -groesser; s.pin_stiffness = 1
    c.collision_settings.distance_min = .004; c.collision_settings.use_self_collision = False; c.point_cache.frame_end = bilder; sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = bilder
    for k in range(1, bilder + 1): sc.frame_set(k)
    anwenden(o); o.vertex_groups.clear(); sc.frame_set(1); return o
def dick(o, d, runde=1):
    q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = d; q.offset = 1; q.use_rim = True
    if runde: s = o.modifiers.new('s', 'SUBSURF'); s.levels = runde
    return anwenden(o)
S = '/home/user/werk/probe/stoffe/'; M = {'wolle': stoff('Mantel', S + 'caban_diff.jpg', rau=.85), 'futter': stoff('Futter', S + 'crepe_satin_diff.jpg', rau=.4), 'leinen': stoff('Hemd', S + 'cotton_jersey_diff.jpg', rau=.9), 'leder': stoff('Leder', S + 'brown_leather_diff.jpg', rau=.45), 'weste': stoff('Weste', S + 'crepe_georgette_diff.jpg', rau=.5), 'gold': stoff('Gold', None, (.75, .52, .22), .32, metall=1)}
# Körper als Hindernis für den Stoff
leib = gitter('leib', lambda u, v: (0, 0, 0), 1, 1); me = bpy.data.meshes.new('l'); me.from_pydata(P.tolist(), [], tri); leib.data = me; leib.modifiers.new('k', 'COLLISION'); leib.collision.thickness_outer = .006; leib.collision.damping = .6
hals = KN['neck_01'][0]; hand = {s: KN['hand_' + s][0] for s in 'lr'}; aermel = lambda q, a: a < .5 or np.dot(q - KN['lowerarm_' + ('l' if q[0] > 0 else 'r')][0], KN['lowerarm_' + ('l' if q[0] > 0 else 'r')][1] - KN['lowerarm_' + ('l' if q[0] > 0 else 'r')][0]) < 1.02 * np.sum((KN['lowerarm_l'][1] - KN['lowerarm_l'][0]) ** 2)
vorn = lambda c: c.y < hals[1] - .01 and abs(c.x) < .25
def vschnitt(ab, oben, unten):   # V-förmige Öffnung vorn: zwei Ebenen, je Seite eine
    r = []
    for s in (1, -1): a = Vector((s * unten, 0, ab)); b = Vector((s * oben, 0, hals[2] + .03)); d = (b - a).normalized(); no = Vector((-s * d.z, 0, s * d.x)); r.append((a, no, (lambda s: lambda c: vorn(c) and c.x * s > -.004 and c.z > ab - .01)(s)))
    return r
def nur(o, wer):   # nur behalten, was man sehen kann: nichts Verdecktes, das durchstoßen könnte
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not wer(f.calc_center_median())], context='FACES'); bm.to_mesh(o.data); bm.free()
hemd = aus_trikot('Hemd', lambda q, a: (q[2] > TAIL - .06 or a > .5) and q[2] < hals[2] + .012 and aermel(q, a), .006, [], 1)
bpy.context.view_layer.update(); nur(hemd, lambda c: vorn(c) and abs(c.x) < .115); falten(hemd, lambda q: max(0, 1 - abs(q.z - hals[2] - .03) * 14, 1 - abs(q.z - TAIL) * 9, 1 if abs(q.x) > .085 else 0), 16, .035, .25, 9, .2)
fertig(hemd, gewichte([v.co for v in hemd.data.vertices]), M['leinen'])
mantel = aus_trikot('Mantel', lambda q, a: (q[2] > TAIL - .02 or a > .5) and q[2] < hals[2] + .03 and aermel(q, a), lambda q: .024 + .006 * max(0, min(1, (abs(q.x) - .3) * 4)), vschnitt(TAIL - .05, .10, .055), 1)
falten(mantel, lambda q: max(0, 1 - max(0, hals[2] - .02 - q.z) * 12, 1 - max(0, q.z - TAIL) * 16, 1 if vorn(q) and abs(q.x) < .12 else 0) * .98, 20, .055, .5, 14, 1.2)
dick(mantel, .006, 0); fertig(mantel, gewichte([v.co for v in mantel.data.vertices]), M['wolle'])
# Schoß des Mantels, vorn offen, mit Glockenfalten
tw = [P[v] for v in tv if abs(P[v][2] - TAIL) < .02 and arm[v] < .3]; rx = max(abs(q[0]) for q in tw) + .026; y0, y1 = min(q[1] for q in tw), max(q[1] for q in tw); ry = (y1 - y0) / 2 + .028; ym = (y0 + y1) / 2; KNIE = KN['calf_l'][0][2]; UNTEN = KNIE - .10
def schoss(u, v):
    a = -math.pi / 2 + .26 + u * (2 * math.pi - .52); g = v ** .85; r = 1 + .12 * v * math.sin(a * 11 + .6) * (.35 + .65 * abs(math.sin(a / 2 + .8))); return ((rx + .13 * g) * math.cos(a) * r, ym + (ry + .14 * g) * math.sin(a) * r, TAIL + .012 - v * (TAIL - UNTEN))
sch = gitter('Schoss', schoss, 110, 44, 4.4, 1.6); falten(sch, lambda q: 1 if q.z > TAIL - .004 else 0, 34, .0, .5, 18, 2.2, 7); dick(sch, .006, 0)
def schw(p, G):
    G[:] = 0
    for i, q in enumerate(p):
        t = min(1, max(0, (TAIL - q[2]) / (TAIL - KNIE))); s = min(1, max(0, .5 + q[0] / .16)); b = .62 * t ** .8; G[i, NI['pelvis']] = 1 - b; G[i, NI['thigh_l']] = b * s; G[i, NI['thigh_r']] = b * (1 - s)
    return G
fertig(sch, gewichte([v.co for v in sch.data.vertices], schw), M['wolle'])
# Stehkragen, Aufschläge, Gürtel, Stulpen, Knöpfe
def kragen(u, v): a = -math.pi / 2 + .62 + u * (2 * math.pi - 1.24); r = .086 + .012 * v + .030 * v * v; hint = .5 + .5 * math.sin(a); return (r * 1.02 * math.cos(a), hals[1] + .012 + r * 1.06 * math.sin(a) + .01 * v, hals[2] - .022 + .018 * hint + v * (.094 + .042 * hint))
kr = gitter('Kragen', kragen, 48, 8, 1.2, .2); dick(kr, .006, 1); fertig(kr, gewichte([v.co for v in kr.data.vertices], lambda p, G: np.eye(len(N))[[NI['spine_03']] * len(p)] * .75 + np.eye(len(N))[[NI['neck_01']] * len(p)] * .25), M['wolle'])
def treffer(o, x, z): ok, p, n, _ = o.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); return (p, n) if ok else None
def binde_(u, v):
    a = u * 6.28319; r = .071 + .008 * math.sin(v * 3.14) + .0035 * math.sin(v * 15 + 1.2 * math.sin(a * 2)); hint = .5 + .5 * math.sin(a); return (r * math.cos(a), hals[1] + .008 + r * 1.10 * math.sin(a) - .010 * (1 - hint), hals[2] - .030 + .034 * hint + v * .076)
hb = gitter('Halsbinde', binde_, 56, 14, 1, .2); fertig(hb, gewichte([v.co for v in hb.data.vertices], lambda p, G: np.eye(len(N))[[NI['spine_03']] * len(p)] * .5 + np.eye(len(N))[[NI['neck_01']] * len(p)] * .5), M['leinen'])
bpy.context.view_layer.update()
def fall(lage, lang, breit, auf):   # Jabot: gekräuselte Lagen, jede etwas kürzer als die darunter
    def f(u, v):
        x = (u - .5) * 2; g = .25 + .75 * v ** .7; z = hals[2] + .008 - .012 * lage - v * lang * (1 - .10 * abs(x)); q = x * breit * g; h = treffer(hemd, max(-.05, min(.05, q)), min(z, hals[2] - .03)); y = min(h[0].y if h else -.1, hals[1] - .060 - .0 * v); return (q + .004 * v * math.sin(v * 9 + lage), y - auf - (.010 * v + .003) * math.sin(x * 11 + lage * 1.7 + v * 1.2) - .012 * math.sin(v * 2.4), z)
    o = gitter('Jabot', f, 44, 18, .5, .4); fertig(o, gewichte([v.co for v in o.data.vertices], lambda p, G: np.eye(len(N))[[NI['spine_03']] * len(p)]), M['leinen'])
fall(0, .185, .052, .012); fall(1, .135, .046, .020); fall(2, .085, .038, .028)
def band(z, h, dr, name, mat, n=72): o = gitter(name, lambda u, v: ((rx + dr + .006 * math.sin(v * math.pi)) * math.cos(u * 6.28319), ym + (ry + dr + .006 * math.sin(v * math.pi)) * math.sin(u * 6.28319), z + h * (v - .5)), n, 5, 3, .15); fertig(o, gewichte([v.co for v in o.data.vertices], lambda p, G: np.eye(len(N))[[NI['pelvis']] * len(p)] * .5 + np.eye(len(N))[[NI['spine_01']] * len(p)] * .5), mat); return o
band(TAIL + .004, .052, .009, 'Guertel', M['leder'])
def stulpe(s):
    a, b = KN['lowerarm_' + s]; a, b = Vector(a), Vector(b); d = (b - a).normalized(); q = d.orthogonal().normalized(); w = d.cross(q)
    o = gitter('Stulpe_' + s, lambda u, v: tuple(a.lerp(b, .74 + .27 * v) + (q * math.cos(u * 6.28319) + w * math.sin(u * 6.28319)) * (.050 + .012 * v + .004 * math.sin(u * 18))), 36, 6, .8, .3); dick(o, .005, 1); i = NI['lowerarm_' + s]; fertig(o, np.eye(len(N))[[i] * len(o.data.vertices)], M['wolle'])
stulpe('l'); stulpe('r')
def knopf(p, n, r, b):
    n = Vector(n).normalized(); q = n.to_track_quat('Z', 'Y'); o = gitter('Knopf', lambda u, v: tuple(Vector(p) + q @ Vector((r * math.sin(v * 1.57) * math.cos(u * 6.28319), r * math.sin(v * 1.57) * math.sin(u * 6.28319), r * .55 * math.cos(v * 1.57)))), 14, 5); G = np.eye(len(N))[[NI[b]] * len(o.data.vertices)]; fertig(o, G, M['gold'])
bpy.context.view_layer.update(); kante = {}
def westenteil(s):   # Weste: zwei Vorderteile, oben V-Ausschnitt, unten übereinandergeknöpft
    def f(u, v):
        z = TAIL - .02 + v * (hals[2] - .02 - TAIL + .02); i = max(-.012 if s > 0 else -.002, (z - TAIL - .15) * .52); x = i + (.135 - i) * u; h = treffer(hemd, s * max(-.07, min(.07, x)), min(z, hals[2] - .035)); y = h[0].y if h else kante.get(s, -.12); kante[s] = y; y += -.010 - (.003 if s > 0 else 0) + max(0, x - .05) * .5; g = treffer(mantel, s * x, z); return (s * x, max(y, g[0].y + .012) if g and g[0].y < hals[1] - .02 else y, z)
    o = gitter('Weste', f, 14, 44, .35, 1, s < 0); s_ = o.modifiers.new('g', 'SMOOTH'); s_.iterations = 4; dick(o, .004, 1); fertig(o, gewichte([v.co for v in o.data.vertices]), M['weste']); return o
bpy.context.view_layer.update(); weste = westenteil(1); westenteil(-1); bpy.context.view_layer.update(); kante.clear()
def aufschlag(s):   # Revers: folgt der Mantelkante, oben breit, unten schmal, leicht abgehoben
    def f(u, v):
        z = TAIL + .02 + v * (hals[2] + .01 - TAIL - .02); x = .050 + .044 * v - .03 * max(0, v - .8) * 5 * .6; b = .024 + .044 * math.sin(min(1, v * 1.05) * 2.35) ** 1.6; q = x + b * u; h = None
        for d in (0, .01, .02, .03, .045):
            h = treffer(mantel, s * (max(q, x + .012) + d), min(z, hals[2] - .03))
            if h: break
        y = h[0].y if h else kante.get(s, -.12); kante[s] = y; zu = max(0, z - hals[2] + .03); return (s * q, y - .007 - .012 * math.sin(u * 3.14) - .004 * u + zu * 1.1, z)
    o = gitter('Revers', f, 10, 46, .3, 1.2, s < 0); s_ = o.modifiers.new('g', 'SMOOTH'); s_.iterations = 3; dick(o, .005, 1); fertig(o, gewichte([v.co for v in o.data.vertices]), M['wolle'])
aufschlag(1); aufschlag(-1); bpy.context.view_layer.update()
for k in range(4):
    t = treffer(weste, .002, TAIL + .042 + k * .030)
    if t: knopf(t[0], t[1], .0070, 'spine_02' if k > 2 else 'spine_01')
for s in (1, -1):
    for k in range(5):
        t = treffer(mantel, s * (.122 + k * .011), TAIL + .045 + k * .05)
        if t: knopf(t[0], t[1], .0105, 'spine_03' if k > 2 else 'spine_01')
bpy.data.objects.remove(leib)
# Der Mensch selbst
sachen = [('rehmanpolanski_viking_pants', 'Hose', .75), ('rehmanpolanski_viking_boots', 'Stiefel', .5)]; weg = []
for n, name, r in sachen: q = m.sache(n); weg += list(q['weg']); objekt(name, q, bo, N, stoff(name, q['bild'], rau=r), False)
T = A + 'textures/'; koe = m.koerper(weg); drin = lambda t: ~((P[t][:, :, 2] < hals[2] - .02).all(1) & (P[t][:, :, 2] > KNIE).all(1) & (np.abs(P[t][:, :, 0]) < abs(hand['l'][0]) - .03).all(1)); ok = drin(koe['tri'])
# Halsausschnitt bleibt Haut
aus = (P[koe['tri']][:, :, 1] < hals[1]).all(1) & (P[koe['tri']][:, :, 2] > hals[2] - .16).all(1) & (np.abs(P[koe['tri']][:, :, 0]) < .12).all(1); ok |= aus; koe['tri'], koe['uv'] = koe['tri'][ok], koe['uv'][ok]; objekt('Haut', koe, bo, N, stoff('Haut', T + 'skin_young_caucasian_male.jpg', rau=.5))
for n, name, b, r in [('low-poly', 'Augen', T + 'eye_ice.jpg', .08), ('eyelashes01', 'Wimpern', None, .8), ('eyebrow003', 'Brauen', None, .8), ('teeth_front', 'Zaehne', None, .2), ('tongue01', 'Zunge', None, .3), ('culturalibre_hair_05', 'Haare', None, .4)]:
    q = m.sache(n); q['weg'] = []; b = b or q['bild']; objekt(name, q, bo, N, stoff(name, b, rau=r, schnitt=bool(q['schnitt'])), name != 'Haare')
def zahn(s):   # Eckzähne: spitz, leicht nach innen gebogen
    o = gitter('Zahn', lambda u, v: (s * .0128 + .0021 * (1 - v ** 1.6) * math.cos(u * 6.28319) - s * .0008 * v, -.1535 + .0024 * (1 - v ** 1.6) * math.sin(u * 6.28319) + .0012 * v, 1.5715 - v * .0125), 12, 8, .05, .05); fertig(o, np.eye(len(N))[[NI['head']] * len(o.data.vertices)], bpy.data.materials['Zaehne'])
zahn(1); zahn(-1)
# Umgebungsschatten in die Ecken: unter Kragen, Revers, Haar
for o in bpy.data.objects:   # offene Flächen zeigen nach außen, sonst rechnet der Schatten auf der falschen Seite
    if o.type == 'MESH' and o.name.split('.')[0] in ('Jabot', 'Halsbinde', 'Guertel', 'Zahn') and sum(f.normal.dot(f.center - Vector((0, .0, f.center.z))) * f.area for f in o.data.polygons) < 0: o.data.flip_normals(); print('gedreht', o.name)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.world = bpy.data.worlds.new('W'); sc.world.light_settings.distance = .16; sc.render.bake.target = 'VERTEX_COLORS'
for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.name.split('.')[0] not in ('Augen', 'Zaehne', 'Zahn', 'Zunge', 'Wimpern', 'Brauen')]:
    c = o.data.color_attributes.new('AO', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = c; o.data.color_attributes.render_color_index = 0; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='AO')
sk = skelett(m, bo)
for o in list(bpy.data.objects):
    if o.type == 'MESH': binde(o, sk)
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[1]); print('Dreiecke', sum(len(o.data.loop_triangles) or sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'), {o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
