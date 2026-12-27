"""Schneidert alle Menschen des Spiels aus einer Beschreibung und packt sie für das Spiel.
Aufruf: python leute.py <name> [bild]   Ergebnis: roh/<name>.blend, mit spielfigur.py wird daraus fig/<name>.fig"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mensch import *; from blend import *
import bmesh
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; TEX = A + 'textures/'
GOLD = ('Augen', 'Zaehne', 'Zunge', 'Wimpern', 'Brauen')
TIGHTS = []; grp = ''
for z in open('/home/user/makehumancommunity/mpfb2/src/mpfb/data/3dobjs/base.obj'):
    if z.startswith('g '): grp = z.split()[1]
    elif z.startswith('f ') and grp == 'helper-tights': TIGHTS.append([int(q.split('/')[0]) - 1 for q in z.split()[1:]])

class Schneider:
    def __init__(s, spec):
        s.spec = spec; k = {'gender': 1, 'age': .5, 'muscle': .5, 'weight': .5, 'race': {'caucasian': 1}, 'kopf': 1.08, **spec['koerper']}; s.m = m = Mensch(k, spec.get('gesicht')); leer()
        voll = m.koerper(); s.bo = um(voll['p'][np.unique(voll['tri'])])[:, 2].min(); s.N = [b['name'] for b in m.rig['bones']]; s.NI = {n: i for i, n in enumerate(s.N)}
        s.P = um(m.p) - [0, 0, s.bo]; s.W = voll['W']; s.KN = {n: (um(h) - [0, 0, s.bo], um(t) - [0, 0, s.bo]) for n, _, h, t in m.knochen()}
        s.arm = s.W[:, [i for n, i in s.NI.items() if any(k in n for k in ('upperarm', 'lowerarm', 'hand'))]].sum(1); s.TAIL = s.KN['spine_01'][0][2] + .035; s.hals = s.KN['neck_01'][0]; s.KNIE = s.KN['calf_l'][0][2]
        s.tv = sorted({v for f in TIGHTS for v in f}); s.baum = KDTree(len(s.tv)); [s.baum.insert(s.P[v], v) for v in s.tv]; s.baum.balance(); s.mats = {}; s.weg = []
        tw = [s.P[v] for v in s.tv if abs(s.P[v][2] - s.TAIL) < .02 and s.arm[v] < .3]; s.rx = max(abs(q[0]) for q in tw) + .012; y0, y1 = min(q[1] for q in tw), max(q[1] for q in tw); s.ry = (y1 - y0) / 2 + .014; s.ym = (y0 + y1) / 2
        hu = [s.P[v] for v in s.tv if s.TAIL - .16 < s.P[v][2] < s.TAIL - .04 and s.arm[v] < .3]; s.hx = max(abs(q[0]) for q in hu); s.hv = -min(q[1] for q in hu); s.hh = max(q[1] for q in hu)
        me = bpy.data.meshes.new('l'); me.from_pydata(s.P.tolist(), [], TIGHTS); s.leib = bpy.data.objects.new('leib', me); bpy.context.scene.collection.objects.link(s.leib); s.leib.modifiers.new('k', 'COLLISION'); s.leib.collision.thickness_outer = .006; s.leib.collision.damping = .6
    def mat(s, n):
        if n not in s.mats: s.mats[n] = stoff(n, None, {'Hemd': (.6, .56, .48), 'Weste': (.12, .07, .04), 'Mantel': (.05, .045, .05), 'Rock': (.10, .16, .15), 'Mieder': (.08, .13, .12), 'Schuerze': (.5, .46, .38), 'Gold': (.7, .5, .2), 'Leder': (.09, .05, .03), 'Schal': (.25, .05, .04), 'Tuch': (.2, .18, .13), 'Hut': (.03, .025, .025), 'Band': (.15, .02, .03), 'Hose': (.08, .07, .06), 'Stiefel': (.09, .06, .04), 'Robe': (.35, .33, .28), 'Schuhe': (.06, .04, .03)}.get(n, (.3, .3, .3)), .75)
        return s.mats[n]
    def gew(s, p, extra=None):
        G = np.zeros((len(p), len(s.N)))
        for i, q in enumerate(p):
            for _, v, d in s.baum.find_n(q, 4): G[i] += s.W[v] / (d + .004)
        G /= G.sum(1, keepdims=True); return extra(p, G) if extra else G
    def starr(s, o, *kw): G = np.zeros((len(o.data.vertices), len(s.N))); [G.__setitem__((slice(None), s.NI[k]), w) for k, w in kw]; return G
    def fertig(s, o, G, mat):
        o.vertex_groups.clear()
        for b in np.nonzero(G.max(0) > .01)[0]:
            g = o.vertex_groups.new(name=s.N[b])
            for v in np.nonzero(G[:, b] > .01)[0]: g.add([int(v)], float(G[v, b]), 'REPLACE')
        o.name = mat; o.data.materials.clear(); o.data.materials.append(s.mat(mat)); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
    def punkte(s, o): return [v.co for v in o.data.vertices]
    # ---- Bausteine ----
    def trikot(s, name, behalten, ab, schnitte=(), teil=1):
        bm = bmesh.new(); neu = {}
        for f in TIGHTS:
            if all(behalten(s.P[v], s.arm[v]) for v in f):
                for v in f:
                    if v not in neu: neu[v] = bm.verts.new(s.P[v])
                try: bm.faces.new([neu[v] for v in f])
                except ValueError: pass
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
        if sum(f.normal.dot(f.calc_center_median() - Vector((0, s.ym, f.calc_center_median().z))) * f.calc_area() for f in bm.faces if abs(f.calc_center_median().x) < .15) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces); bm.normal_update()
        if teil: bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=teil, use_grid_fill=True, smooth=.6)
        for co, no, wer in schnitte:
            geo = [f for f in bm.faces if wer(f.calc_center_median())]; kan = {e for f in geo for e in f.edges}; ve = {v for f in geo for v in f.verts}
            bmesh.ops.bisect_plane(bm, geom=list(ve) + list(kan) + geo, plane_co=co, plane_no=no, clear_outer=True)
        bm.normal_update(); n0 = [v.normal.copy() for v in bm.verts]
        for v, n in zip(bm.verts, n0): v.co += n * (ab(v.co) if callable(ab) else ab)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); s.stoffuv(o); return o
    def stoffuv(s, o):
        bm = bmesh.new(); bm.from_mesh(o.data); [bm.loops.layers.uv.remove(l) for l in list(bm.loops.layers.uv)]; uv = bm.loops.layers.uv.new('UV'); bm.normal_update()
        for f in bm.faces:
            n = f.normal
            for l in f.loops: q = l.vert.co; l[uv].uv = (q.y * 2, q.z * 2) if abs(n.x) > max(abs(n.y), abs(n.z)) else (q.x * 2, q.z * 2) if abs(n.y) > abs(n.z) else (q.x * 2, q.y * 2)
        bm.to_mesh(o.data); bm.free()
    def gitter(s, name, f, nu, nv, su=1, sv=1, dreh=False):
        me = bpy.data.meshes.new(name); p = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; q = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
        if dreh: q = [k[::-1] for k in q]
        me.from_pydata([list(map(float, v)) for v in p], [], q); uv = me.uv_layers.new(name='UV')
        for l in me.loops: i, j = l.vertex_index % (nu + 1), l.vertex_index // (nu + 1); uv.data[l.index].uv = (i / nu * su, j / nv * sv)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.update(); return o
    def anwenden(s, o): bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = bpy.data.meshes.new_from_object(e); o.modifiers.clear(); o.data = me; return o
    def falten(s, o, halt, bilder=20, groesser=.05, masse=.4, steif=12, biege=1.5, qual=6):
        g = o.vertex_groups.new(name='halt')
        for v in o.data.vertices: g.add([v.index], float(max(0, min(1, halt(v.co)))), 'REPLACE')
        c = o.modifiers.new('Tuch', 'CLOTH'); q = c.settings; q.quality = qual; q.mass = masse; q.tension_stiffness = q.compression_stiffness = steif; q.shear_stiffness = steif * .6; q.bending_stiffness = biege; q.vertex_group_mass = 'halt'; q.shrink_min = -groesser; q.pin_stiffness = 1
        c.collision_settings.distance_min = .004; c.collision_settings.collision_quality = 4; c.collision_settings.use_self_collision = False; c.point_cache.frame_end = bilder; sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = bilder
        for k in range(1, bilder + 1): sc.frame_set(k)
        s.anwenden(o); o.vertex_groups.clear(); sc.frame_set(1); return o
    def knitter(s, o, stark=1):
        """Gezeichnete Falten ohne Simulation: am Ellbogen, vor dem Bund und schräg über den Rücken"""
        bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update(); neu = []
        for v in bm.verts:
            q = v.co; seite = 'l' if q.x > 0 else 'r'; h, t = (Vector(x) for x in s.KN['lowerarm_' + seite]); u = Vector(s.KN['upperarm_' + seite][0]); arm = max(0, min(1, (abs(q.x) - abs(u.x) + .02) / .05)); w = s.hw(q) if abs(q.x) > abs(h.x) * .8 else -(q - h).length / (h - u).length
            g = 3.1 * math.sin(q.y * 34 + q.z * 9) ; el = math.exp(-(w / .42) ** 2) + .8 * math.exp(-((w - .95) / .22) ** 2) + .4 * math.exp(-((w + .95) / .3) ** 2); f1 = math.sin(w * 24 + g) * .0065 * el; f2 = (math.sin(q.z * 46 + abs(q.x) * 52 + q.y * 18) * .0035 + math.sin(q.z * 23 - abs(q.x) * 30) * .003) * max(0, min(1, (s.hals[2] - .06 - q.z) / .08)); neu.append(q + v.normal * stark * (f1 * arm + f2 * (1 - arm) + .003))
        for v, n in zip(bm.verts, neu): v.co = n
        bm.to_mesh(o.data); bm.free(); return o
    def dick(s, o, d, runde=0):
        q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = d; q.offset = 1; q.use_rim = True
        if runde: r = o.modifiers.new('s', 'SUBSURF'); r.levels = runde
        return s.anwenden(o)
    def treffer(s, o, x, z, von=-1): ok, p, n, _ = o.ray_cast(Vector((x, von, z)), Vector((0, -von, 0))); return (p, n) if ok else None
    def aermel(s, lang=1.02):
        def f(q, a):   # etwas länger, der saubere Schnitt kommt danach
            if a < .5: return True
            h, t = s.KN['lowerarm_' + ('l' if q[0] > 0 else 'r')]; return np.dot(q - h, t - h) < (lang + .16) * np.sum((t - h) ** 2)
        return f
    def saum(s, lang):
        r = []
        for e in 'lr': h, t = s.KN['lowerarm_' + e]; r.append((Vector(h + (t - h) * lang), Vector(t - h).normalized(), (lambda h, q: lambda c: c.x * q > abs(h[0]) * .9)(h, 1 if e == 'l' else -1)))
        return r
    def hw(s, q):   # wie nah am Handgelenk (0 Ellbogen, 1 Hand)
        h, t = s.KN['lowerarm_' + ('l' if q[0] > 0 else 'r')]; return np.dot(np.array(q) - h, t - h) / np.sum((t - h) ** 2) if abs(q[0]) > abs(h[0]) * .8 else 0
    def netzbaum(s, obs): 
        ver, pol = [], []
        for o in obs: b = len(ver); ver += [tuple(v.co) for v in o.data.vertices]; pol += [[b + i for i in p.vertices] for p in o.data.polygons]
        return BVHTree.FromPolygons(ver, pol)
    def drunter(s, oben, unter=('Hemd', 'Weste', 'Mieder'), tief=.045):
        """Was unter dem neuen Stück liegt: Verdecktes weg, Durchstoßendes hinein"""
        bv = s.netzbaum([oben])
        for o in [o for o in bpy.data.objects if o.type == 'MESH' and o is not oben and o.name.split('.')[0] in unter]:
            bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update(); bm.verts.ensure_lookup_table(); zu = {}
            for v in bm.verts:
                aussen = Vector((v.co.x, v.co.y - s.ym, 0)) if abs(v.co.x) < s.rx * 1.35 else v.normal; n = v.normal if v.normal.dot(aussen) >= 0 else -v.normal
                h = bv.ray_cast(v.co + n * .0004, n, tief)[0]; i = bv.ray_cast(v.co - n * .0004, -n, .04)[0]; zu[v.index] = bool(h or i)
                if i and not h: v.co = i - n * .004
            for _ in range(1): zu = {v.index: zu[v.index] and all(zu[e.other_vert(v).index] for e in v.link_edges) for v in bm.verts}
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(zu[v.index] for v in f.verts)], context='FACES'); bm.to_mesh(o.data); bm.free()
    # ---- Kleidung ----
    def hemd(s, name='Hemd', ab=.007, weit=.05, lang=1.0, unten=None, kragen=True):
        am = s.aermel(lang); un = s.TAIL - .05 if unten is None else unten; o = s.trikot(name, lambda q, a: (q[2] > un or a > .5) and q[2] < s.hals[2] + .012 and am(q, a), ab, s.saum(lang), 1)
        s.falten(o, lambda q: max(0, 1 - abs(q.z - s.hals[2] - .02) * 12, 1 - max(0, q.z - s.TAIL - .02) * 14, 1 - abs(s.hw(q) - lang) * 9), 18, weit, .25, 9, .08); s.hemdo = o; s.fertig(o, s.gew(s.punkte(o)), name)
        if kragen: s.fertig(k := s.dick(s.gitter('kr', lambda u, v: s._ring(u, v, .066, .010, .052, -.012, .014), 36, 5, 1.2, .15), .004), s.gew(s.punkte(k), lambda p, G: s.starr(k, ('spine_03', .5), ('neck_01', .5))), name)
        return o
    def _ring(s, u, v, r0, r1, h, tief, vorn=0, offen=.0):
        a = -math.pi / 2 + offen + u * (2 * math.pi - offen * 2); r = r0 + r1 * v; hint = .5 + .5 * math.sin(a); return (r * math.cos(a) * 1.02, s.hals[1] + .008 + r * 1.08 * math.sin(a), s.hals[2] + tief + vorn * 2 * hint + v * h)
    def schal(s, name='Schal', dick=1):
        def f(u, v): a = u * 6.28319; r = .078 * dick + .016 * math.sin(v * 3.14) + .005 * math.sin(v * 15 + 1.2 * math.sin(a * 2)); h = .5 + .5 * math.sin(a); return (r * math.cos(a), s.hals[1] + .008 + r * 1.12 * math.sin(a) - .010 * (1 - h), s.hals[2] - .034 + .034 * h + v * .078 + .006 * math.sin(a * 3 + v * 4))
        o = s.gitter('Schal', f, 48, 12, 2, .5); return s.fertig(o, s.starr(o, ('spine_03', .5), ('neck_01', .5)), name)
    def vschnitt(s, ab, oben, unten):
        r = []; vorn = lambda c: c.y < s.hals[1] - .01 and abs(c.x) < .25
        for q in (1, -1): a = Vector((q * unten, 0, ab)); b = Vector((q * oben, 0, s.hals[2] + .03)); d = (b - a).normalized(); no = Vector((-q * d.z, 0, q * d.x)); r.append((a, no, (lambda q: lambda c: vorn(c) and c.x * q > -.004 and c.z > ab - .01)(q)))
        return r
    def weste(s, name='Weste', ab=.016, v_ab=.17, unten=.09, knoepfe=5):
        sx, sz = s.KN['upperarm_l'][0][0] * .90, s.KN['upperarm_l'][0][2]; loch = [(Vector((e * sx, 0, sz)), Vector((e, 0, .22)), (lambda e: lambda c: c.x * e > sx * .6 and c.z > sz - .22)(e)) for e in (1, -1)]
        o = s.trikot(name, lambda q, a: q[2] > s.TAIL - unten and q[2] < s.hals[2] + .03 and abs(q[0]) < sx + .13, lambda q: ab, loch + (s.vschnitt(s.TAIL + v_ab, .075, .004) if v_ab else []), 1); m_ = o.modifiers.new('g', 'SMOOTH'); m_.iterations = 6; m_.factor = .5; s.dick(o, .005); s.fertig(o, s.gew(s.punkte(o)), name); s.drunter(o)
        bpy.context.view_layer.update(); oben = s.TAIL + (v_ab or .30) - .015; s.knopfreihe(o, .0, s.TAIL - unten + .05, oben, knoepfe, .0065)
        # Saumlinie vorn, wo die Weste übereinanderliegt
        def f(u, v): z = s.TAIL - unten + .004 + v * (oben + .01 - s.TAIL + unten); h = s.treffer(o, .012 + .010 * u, z); y = h[0].y if h else -.12; return (.010 + .012 * u, y - .0035 * math.sin(u * 3.14), z)
        l = s.gitter('Leiste', f, 3, 30, .05, 1); s.fertig(l, s.gew(s.punkte(l)), name); return o
    def knopf(s, p, n, r, b, mat='Gold'):
        n = Vector(n).normalized(); q = n.to_track_quat('Z', 'Y'); o = s.gitter('Knopf', lambda u, v: tuple(Vector(p) + q @ Vector((r * math.sin(v * 1.57) * math.cos(u * 6.28319), r * math.sin(v * 1.57) * math.sin(u * 6.28319), r * .55 * math.cos(v * 1.57)))), 10, 3); return s.fertig(o, s.starr(o, (b, 1)), mat)
    def knopfreihe(s, o, x, z0, z1, n, r):
        for k in range(n):
            z = z0 + (z1 - z0) * k / max(1, n - 1); t = s.treffer(o, x, z)
            if t: s.knopf(t[0], t[1], r, 'pelvis' if z < s.TAIL - .03 else 'spine_01' if z < s.TAIL + .12 else 'spine_03')
    def mantel(s, name='Mantel', ab=.024, offen=True, lang=-.10, weit=.05, kragen='steh', revers=True, glocke=1, knoepfe=5, schulter=.006, qual=6, sim=True):
        am = s.aermel(1.02); o = s.trikot(name, lambda q, a: (q[2] > s.TAIL - .02 or a > .5) and q[2] < s.hals[2] + .03 and am(q, a), lambda q: ab + schulter * max(0, min(1, (abs(q.x) - .3) * 4)), s.saum(1.02) + (s.vschnitt(s.TAIL - .05, .10, .055) if offen else []), 1); vorn = lambda c: c.y < s.hals[1] - .01 and abs(c.x) < .25
        if sim: s.falten(o, lambda q: max(0, 1 - max(0, s.hals[2] - .02 - q.z) * 12, 1 - max(0, q.z - s.TAIL) * 16, 1 if offen and vorn(q) and abs(q.x) < .12 else 0, .10 if abs(q.x) > s.KN['upperarm_l'][0][0] else .03) * .98, 18, weit, .5, 14, 1.2, qual)
        else: s.knitter(o)
        s.dick(o, .006); s.fertig(o, s.gew(s.punkte(o)), name); s.drunter(o)
        UNTEN = s.KNIE + lang; gap = .26 if offen else .03; rx, ry = s.rx + ab, s.ry + ab; hx = s.hx + ab + .012
        def schoss(u, v):
            a = -math.pi / 2 + gap + u * (2 * math.pi - gap * 2); g = v ** .85 * glocke; r = 1 + .10 * v * math.sin(a * 11 + .6) * (.35 + .65 * abs(math.sin(a / 2 + .8))); hu = min(1, v * 4.5); hu = hu * hu * (3 - 2 * hu); X = rx + (hx - rx) * hu + .11 * g; Y = (ry + .13 * g); m = s.ym
            y = m + Y * math.sin(a) * r; y = y + (max(0, s.hh + ab + .012 - (m + ry)) * hu if math.sin(a) > 0 else -max(0, s.hv + ab + .012 + (m - ry)) * hu) * abs(math.sin(a)); return (X * math.cos(a) * r, y, s.TAIL + .012 - v * (s.TAIL - UNTEN))
        q = s.gitter('Schoss', schoss, 96, 34, 4.4, 1.6); s.falten(q, lambda q: 1 if q.z > s.TAIL - .004 else 0, 26, .0, .5, 18, 2.2, 6); s.dick(q, .006); s.fertig(q, s.gew(s.punkte(q), s.rockgew(.62)), name); s.schosso = q
        if kragen == 'steh': k = s.gitter('Kragen', lambda u, v: (lambda a, hint: ((.086 + .012 * v + .030 * v * v) * 1.02 * math.cos(a), s.hals[1] + .012 + (.086 + .012 * v + .030 * v * v) * 1.06 * math.sin(a) + .01 * v, s.hals[2] - .022 + .018 * hint + v * (.094 + .042 * hint)))(*(lambda a: (a, .5 + .5 * math.sin(a)))(-math.pi / 2 + .62 + u * (2 * math.pi - 1.24))), 40, 6, 1.2, .2)
        else: k = s.gitter('Kragen', lambda u, v: (lambda a, w: ((.080 + .045 * w) * 1.06 * math.cos(a), s.hals[1] + .010 + (.080 + .045 * w) * 1.1 * math.sin(a), s.hals[2] - .010 + .030 * (.5 + .5 * math.sin(a)) + .050 * math.sin(min(1, w * 1.0) * 2.2) - .055 * w * w))(-math.pi / 2 + .30 + u * (2 * math.pi - .60), v), 40, 7, 1.2, .2)
        s.dick(k, .006); s.fertig(k, s.starr(k, ('spine_03', .8), ('neck_01', .2)), name); bpy.context.view_layer.update()
        for e in 'lr':
            a, b = (Vector(x) for x in s.KN['lowerarm_' + e]); d = (b - a).normalized(); t = d.orthogonal().normalized(); w = d.cross(t); st = s.gitter('Stulpe', lambda u, v: tuple(a.lerp(b, .76 + .25 * v) + (t * math.cos(u * 6.28319) + w * math.sin(u * 6.28319)) * (.046 + ab * .15 + .012 * v)), 26, 4, .8, .3); s.dick(st, .005); s.fertig(st, s.starr(st, ('lowerarm_' + e, 1)), name)
        if revers and offen:
            for e in (1, -1):
                kante = {}
                def f(u, v):
                    z = s.TAIL + .02 + v * (s.hals[2] + .01 - s.TAIL - .02); x = .050 + .044 * v - .03 * max(0, v - .8) * 3; b = .024 + .044 * math.sin(min(1, v * 1.05) * 2.35) ** 1.6; q = x + b * u; h = None
                    for d in (0, .01, .02, .03, .045):
                        h = s.treffer(o, e * (max(q, x + .012) + d), min(z, s.hals[2] - .03))
                        if h: break
                    y = h[0].y if h else kante.get(0, -.12); kante[0] = y; return (e * q, y - .007 - .012 * math.sin(u * 3.14) - .004 * u + max(0, z - s.hals[2] + .03) * 1.1, z)
                r = s.gitter('Revers', f, 8, 36, .3, 1.2, e < 0); m_ = r.modifiers.new('g', 'SMOOTH'); m_.iterations = 3; s.dick(r, .005); s.fertig(r, s.gew(s.punkte(r)), name)
        for e in ((1, -1) if offen else (0,)):
            for k in range(knoepfe):
                t = s.treffer(o, e * (.122 + k * .009) if offen else .0, s.TAIL + .045 + k * (s.hals[2] - s.TAIL - .13) / max(1, knoepfe - 1))
                if t: s.knopf(t[0], t[1], .0105, 'spine_03' if k > 2 else 'spine_01')
        return o
    def rockgew(s, st=.62, bis=None):
        unten = s.KNIE if bis is None else bis
        def f(p, G):
            G[:] = 0
            for i, q in enumerate(p): t = min(1, max(0, (s.TAIL - q[2]) / (s.TAIL - s.KNIE))); w = min(1, max(0, .5 + q[0] / .16)); b = st * t ** .8; G[i, s.NI['pelvis']] = 1 - b; G[i, s.NI['thigh_l']] = b * w; G[i, s.NI['thigh_r']] = b * (1 - w)
            return G
        return f
    def ding(s, item, mat, eigen_uv=False, gewicht=None, form=None, weg=True, schmal=None):
        """Fertiges Teil aus der CC0-Sammlung. eigen_uv: sein Bild passt als Stofflage, sonst Webstoff"""
        q = s.m.sache(item); s.weg += list(q['weg']) if weg else []; o = objekt(mat, q, s.bo, s.N, None, False)
        if form:
            for v in o.data.vertices: v.co = form(v.co)
        if not eigen_uv: s.stoffuv(o)
        if gewicht: return s.fertig(o, gewicht(o), mat)
        o.data.materials.clear(); o.data.materials.append(s.mat(mat))
        if mat in ('Hose', 'Stiefel'): o.modifiers.new('k', 'COLLISION'); o.collision.thickness_outer = .01
        return o
    def rock(s, name='Rock', weit=1.0):
        o = s.ding('toigo_long_full_skirt', name); oben = max(v.co.z for v in o.data.vertices); un = min(v.co.z for v in o.data.vertices); ziel = .045
        for v in o.data.vertices: t = (oben - v.co.z) / (oben - un); v.co.z = s.TAIL + .02 - t * (s.TAIL + .02 - ziel); v.co.x *= 1 + (weit - 1) * t; v.co.y *= 1 + (weit - 1) * t
        s.rocko = o; return s.fertig(o, s.gew(s.punkte(o), s.rockgew(.66)), name)
    def mieder(s, name='Mieder', ab=.010, aermel=1.0, ausschnitt=.10, weit=.03):
        am = s.aermel(aermel); o = s.trikot(name, lambda q, a: (q[2] > s.TAIL - .03 or a > .5) and q[2] < s.hals[2] + .012 and am(q, a), lambda q: ab + (.010 * max(0, min(1, (abs(q.x) - .17) * 8))) * (1 - max(0, min(1, s.hw(q))) ** 2), s.saum(aermel), 1)
        if ausschnitt:   # runder Halsausschnitt
            bm = bmesh.new(); bm.from_mesh(o.data); mi = Vector((0, s.hals[1] - .06, s.hals[2] + .02)); d = [v for v in bm.verts if ((v.co.x / .105) ** 2 + ((v.co.z - mi.z) / ausschnitt) ** 2) < 1 and v.co.y < s.hals[1] + .02 and abs(v.co.x) < .12]; bmesh.ops.delete(bm, geom=d, context='VERTS')
            for v in {v for e in bm.edges if e.is_boundary for v in e.verts}:   # Rand genau auf die Rundung ziehen
                r = math.hypot(v.co.x / .105, (v.co.z - mi.z) / ausschnitt)
                if r < 1.6 and v.co.y < s.hals[1] + .02 and v.co.z < s.hals[2] + .005: v.co.x /= r; v.co.z = mi.z + (v.co.z - mi.z) / r; ort = s.leib.closest_point_on_mesh(v.co); v.co = ort[1] + ort[2] * ab
            bm.to_mesh(o.data); bm.free()
        s.falten(o, lambda q: max(0, 1 - max(0, s.hals[2] - .16 - q.z) * 12, 1 - abs(q.x) * 4, 1 - abs(s.hw(q) - aermel) * 9), 14, weit, .3, 14, .6); s.dick(o, .004); s.miedero = o; return s.fertig(o, s.gew(s.punkte(o)), name)
    def schuerze(s, name='Schuerze', latz=False):
        bpy.context.view_layer.update(); r = s.rocko; letzt = {}; n = .012
        def f(u, v):
            x = (u - .5) * 2 * (.115 + .075 * v ** .7); z = s.TAIL + .025 - v * (s.TAIL + .025 - s.KNIE + .20); h = min((q[0].y for q in (s.treffer(r, x + d, min(z, s.TAIL)) for d in (-.02, 0, .02)) if q), default=letzt.get(u, -.13)); k = min(h, letzt.get(u, h) + .004); letzt[u] = k; return (x, k - n - .003 * math.sin(u * 40), z)
        o = s.gitter('Schuerze', f, 26, 26, 1.2, 1.8, True); m_ = o.modifiers.new('g', 'SMOOTH'); m_.iterations = 4; s.anwenden(o)
        if sum(p.normal.y for p in o.data.polygons) > 0: o.data.flip_normals()
        s.fertig(o, s.gew(s.punkte(o), s.rockgew(.66)), name); s.guertel(name, .034, .016, .012); return o
    def guertel(s, name='Leder', h=.052, ab=.02, z=.004, schnalle=False):
        bpy.context.view_layer.update(); bv = s.netzbaum([o for o in bpy.data.objects if o.type == 'MESH' and o.name.split('.')[0] in ('Hemd', 'Weste', 'Mantel', 'Mieder', 'Rock', 'Hose', 'Kittel', 'Schuerze', 'leib')]); n = 48; R = []; aussen = max(s.rx, s.hx) + .095
        for i in range(n):
            a = i / n * 6.28319; d = Vector((math.cos(a), math.sin(a), 0)); r = []
            for q in (-.4, 0, .4):
                t = bv.ray_cast(Vector((0, s.ym, s.TAIL + z + h * q)) + d * aussen, -d, aussen - .03); r.append(aussen - t[3] if t[0] else .1)
            R.append(max(r))
        for _ in range(3): R = [max(R[i], (R[i - 1] + R[(i + 1) % n]) / 2) for i in range(n)]
        for _ in range(2): R = [(R[i - 1] + 2 * R[i] + R[(i + 1) % n]) / 4 for i in range(n)]
        ab = min(ab, .008); o = s.gitter('Guertel', lambda u, v: (lambda i, a: ((R[i] + ab + .004 * math.sin(v * math.pi)) * math.cos(a), s.ym + (R[i] + ab + .004 * math.sin(v * math.pi)) * math.sin(a), s.TAIL + z + h * (v - .5)))(round(u * n) % n, u * 6.28319), n, 3, 3, .15); ry = R[n * 3 // 4] + ab; s.fertig(o, s.starr(o, ('pelvis', .5), ('spine_01', .5)), name)
        if schnalle: t = Vector((0, s.ym - ry - .008, s.TAIL + z)); k = s.gitter('Schnalle', lambda u, v: (lambda a, b: (t.x + (.024 + .005 * math.cos(b)) * math.cos(a) * 1.15, t.y - .005 * math.sin(b), t.z + (.024 + .005 * math.cos(b)) * math.sin(a)))(u * 6.28319, v * 6.28319), 16, 6); s.fertig(k, s.starr(k, ('pelvis', .5), ('spine_01', .5)), 'Gold')
        return o
    def schossrund(s, name, lang, ab=.02, weit=.05):   # kurzer geschlossener Schoß unter dem Gürtel (Kittel)
        def f(u, v): a = u * 6.28319; hu = min(1, v * 3); X = s.rx + ab + (s.hx - s.rx + .012) * hu + weit * v; r = 1 + .05 * v * math.sin(a * 13); y = s.ym + (s.ry + ab + weit * v) * math.sin(a) * r; y += (max(0, s.hh + ab + .008 - (s.ym + s.ry + ab)) if math.sin(a) > 0 else -max(0, s.hv + ab + .008 + s.ym - s.ry - ab)) * hu * abs(math.sin(a)); return (X * math.cos(a) * r, y, s.TAIL + .01 - v * lang)
        o = s.gitter('Kittel', f, 72, 14, 4, .8); s.dick(o, .005); return s.fertig(o, s.gew(s.punkte(o), s.rockgew(.62)), name)
    # ---- Kopf ----
    def kopfmitte(s):
        k = [s.P[i] for i in np.unique(s.m.koerper()['tri']) if s.P[i][2] > s.KN['head'][0][2] + .06]; k = np.array(k); return k
    def hut(s, art='breit', name='Hut', kipp=.0):
        ko = s.kopfmitte(); oben = ko[:, 2].max(); st = ko[abs(ko[:, 2] - (oben - .075)) < .02]; mx = (st[:, 0].max() - st[:, 0].min()) / 2 + .020; y0, y1 = st[:, 1].min() - .016, st[:, 1].max() + .022; my = (y1 - y0) / 2; m0 = (y0 + y1) / 2; z0 = oben - .075
        if art == 'zyl': prof = [(1.52, -.004), (1.55, .004), (1.50, .012), (1.10, .010), (1.0, .014), (.985, .06), (.97, .10), (1.0, .155), (1.04, .192), (1.02, .198), (.6, .202), (.0, .202)]; band = (.016, .052, 1.004)
        elif art == 'schlapp': prof = [(1.75, -.030), (1.78, -.024), (1.45, .004), (1.12, .008), (1.0, .014), (.99, .05), (.92, .085), (.72, .118), (.42, .128), (0, .118)]; band = (.014, .040, 1.012)
        else: prof = [(1.95, -.010), (1.98, -.002), (1.55, .006), (1.12, .006), (1.0, .012), (.98, .06), (.93, .10), (.80, .128), (.45, .136), (0, .128)]; band = (.012, .046, 1.012)
        c, w = math.cos(kipp), math.sin(kipp)
        def dreh(x, y, z): return (x, m0 + y * c + z * w, z0 + z * c - y * w)
        n = len(prof) - 1
        def f(u, v):
            t = v * n; i = min(n - 1, int(t)); g = t - i; r = prof[i][0] * (1 - g) + prof[i + 1][0] * g; h = prof[i][1] * (1 - g) + prof[i + 1][1] * g; a = u * 6.28319; rand = max(0, r - 1.1); wl = rand * (.045 * math.cos(a * 2) - (.03 if art == 'schlapp' else .0) * math.sin(a * 3)); return dreh(mx * r * math.cos(a), my * r * math.sin(a), h + wl)
        o = s.gitter('Hut', f, 40, n * 2, 1.6, .9); s.fertig(o, s.starr(o, ('head', 1)), name)
        u_ = s.gitter('Krempe', lambda u, v: (lambda r, a: dreh(mx * r * math.cos(a), my * r * math.sin(a), prof[1][1] * (r - 1) / (prof[1][0] - 1) + max(0, r - 1.1) * (.045 * math.cos(a * 2) - (.03 if art == 'schlapp' else 0) * math.sin(a * 3)) - .004))(prof[1][0] * (1 - v) + .96 * v, u * 6.28319), 40, 4, 1.6, .3, True); s.fertig(u_, s.starr(u_, ('head', 1)), name)
        b = s.gitter('Band', lambda u, v: dreh(mx * band[2] * math.cos(u * 6.28319), my * band[2] * math.sin(u * 6.28319), band[0] + (band[1] - band[0]) * v), 40, 2, 1, .1); s.fertig(b, s.starr(b, ('head', 1)), 'Band'); s.hut_z = z0; return o
    def kapuze(s, name='Tuch', eng=None):
        o = s.ding('donitz_monk_robe_hood', name, weg=False)
        if eng:   # Kopftuch: die Haube legt sich an den Kopf
            k = s.m.koerper(); bv = BVHTree.FromPolygons(s.P.tolist(), k['tri'].tolist()); mitte = s.KN['head'][0][2] + .06
            for v in o.data.vertices:
                ort, n, _, d = bv.find_nearest(v.co)
                if ort is None: continue
                r = (v.co - ort).normalized() if d > 1e-5 else n; f = max(.020, min(.036, d * eng)); f = f if v.co.z > s.hals[2] + .03 else max(f, min(d, .05)); v.co = ort + r * f
            m_ = o.modifiers.new('g', 'SMOOTH'); m_.iterations = 5; s.anwenden(o); s.dick(o, .003)
        else: s.dick(o, .004)
        s.stoffuv(o); kopf = s.KN['head'][0][2]
        def g(p, G):
            G[:] = 0
            for i, q in enumerate(p): t = min(1, max(0, (q[2] - s.hals[2] - .01) / .09)); G[i, s.NI['head']] = t; G[i, s.NI['spine_03']] = (1 - t) * .6; G[i, s.NI['neck_01']] = (1 - t) * .4
            return G
        return s.fertig(o, s.gew(s.punkte(o), g), name)
    def kopfsachen(s):
        sp = s.spec; w = s.m; alt = sp['koerper'].get('age', .5)
        for n, name in [('low-poly', 'Augen'), ('eyelashes01', 'Wimpern'), (sp.get('braue', 'eyebrow001'), 'Brauen'), ('teeth_front', 'Zaehne'), ('tongue01', 'Zunge')]:
            q = w.sache(n); q['weg'] = []; b = {'Augen': TEX + 'eye_brown.jpg'}.get(name) or q['bild']; objekt(name, q, s.bo, s.N, stoff(name, b, schnitt=bool(q['schnitt'])))
        for n, name in [(sp.get('haar'), 'Haare'), (sp.get('bart'), 'Bart')]:
            if not n: continue
            q = w.sache(n); o = objekt(name, q, s.bo, s.N, stoff(name, q['bild'], schnitt=bool(q['schnitt'])), False)
            if name == 'Haare': s.haaro = o
    def haarzaehmen(s, unter=None):
        """Haar, das über dem Hutrand oder unter dem Kopftuch läge, wegnehmen oder andrücken"""
        o = getattr(s, 'haaro', None)
        if not o: return
        if unter == 'tuch':
            bm = bmesh.new(); bm.from_mesh(o.data); kz = s.KN['head'][0]; bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > kz[1] - .055 or v.co.z < kz[2] + .06], context='VERTS'); bm.to_mesh(o.data); bm.free()
        elif unter == 'hut':
            k = s.m.koerper(); bv = BVHTree.FromPolygons(s.P.tolist(), k['tri'].tolist())
            for v in o.data.vertices:
                if v.co.z > s.hut_z - .01:
                    ort, n, _, d = bv.find_nearest(v.co); t = min(1, (v.co.z - s.hut_z + .01) / .02); lim = .012
                    if ort and d > lim: v.co = v.co.lerp(ort + (v.co - ort).normalized() * lim, t)
    def haut(s, bild):
        """Nur Haut behalten, die man sieht: Kopf, Hals, Hände, offener Ausschnitt"""
        k = s.m.koerper(s.weg); P = s.P[k['tri']]; bpy.context.view_layer.update(); hz = s.hals[2]; hand = abs(s.KN['hand_l'][0][0]) - .035; ver, pol = [], []
        for o in bpy.data.objects:
            if o.type == 'MESH' and o.name.split('.')[0] in ('Hemd', 'Weste', 'Mantel', 'Mieder', 'Robe', 'Schal', 'Tuch', 'Kleid'): b = len(ver); ver += [tuple(v.co) for v in o.data.vertices]; pol += [[b + i for i in p.vertices] for p in o.data.polygons]
        bv = BVHTree.FromPolygons(ver, pol) if ver else None; c = P.mean(1); n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); ok = (c[:, 2] > hz + .035) & (abs(c[:, 0]) < .2); ok |= (abs(P[:, :, 0]) > hand).all(1) & (c[:, 2] > s.KNIE)
        for i in np.nonzero(~ok & (c[:, 2] > hz - .20) & (abs(c[:, 0]) < .16))[0]:
            if bv is None or bv.ray_cast(Vector(c[i] + n[i] * .0005), Vector(n[i]), .05)[0] is None: ok[i] = 1
        t = k['tri']
        for _ in range(3): da = np.zeros(len(s.P), bool); da[t[ok].reshape(-1)] = 1; ok |= da[t].any(1) & ((c[:, 2] > hz - .22) | (abs(c[:, 0]) > hand - .05))
        k['tri'], k['uv'] = k['tri'][ok], k['uv'][ok]; s.hauto = objekt('Haut', k, s.bo, s.N, stoff('Haut', TEX + bild + '.jpg', rau=.5)); return s.hauto
    def spitzzahn(s):
        for e in (1, -1):
            z = [v.co for o in bpy.data.objects if o.name.startswith('Zaehne') for v in o.data.vertices]; vor = min(q.y for q in z); o = s.gitter('Zahn', lambda u, v: (e * .0128 + .0021 * (1 - v ** 1.6) * math.cos(u * 6.28319) - e * .0008 * v, vor + .004 + .0024 * (1 - v ** 1.6) * math.sin(u * 6.28319) + .0012 * v, max(q.z for q in z) - .012 - v * .0125), 8, 5); s.fertig(o, s.starr(o, ('head', 1)), 'Zaehne')
    def schluss(s, datei, proben=16):
        bpy.data.objects.remove(s.leib); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = proben; sc.world = bpy.data.worlds.new('W'); sc.world.light_settings.distance = .16; sc.render.bake.target = 'VERTEX_COLORS'
        for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials[0].name.split('.')[0] not in GOLD]:
            c = o.data.color_attributes.new('AO', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = c; o.data.color_attributes.render_color_index = 0; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='AO')
        sk = skelett(s.m, s.bo); [o.modifiers.clear() for o in bpy.data.objects if o.type == 'MESH']; [binde(o, sk) for o in list(bpy.data.objects) if o.type == 'MESH']; bpy.ops.wm.save_as_mainfile(filepath=datei); print('Dreiecke', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})

# ---------- Beschreibungen ----------
HELD = {'eyes/*-eye-scale': .55, 'eyes/*-eye-corner2': .5, 'head/head-invertedtriangular': .35, 'cheek/*-cheek-bones': .5, 'cheek/*-cheek-volume': -.35, 'nose/nose-scale-horiz': -.35, 'nose/nose-hump': .3, 'nose/nose-point': -.25, 'chin/chin-prominent': .4, 'chin/chin-width': -.4, 'mouth/mouth-upperlip-volume': .3, 'mouth/mouth-lowerlip-volume': .35, 'mouth/mouth-scale-horiz': -.15, 'eyebrows/eyebrows-trans': -.25, 'eyebrows/eyebrows-angle': .4, 'neck/neck-scale-horiz': -.2}
MIRA = {'eyes/*-eye-scale': .65, 'eyes/*-eye-corner2': .35, 'head/head-oval': .5, 'cheek/*-cheek-bones': .45, 'nose/nose-scale-horiz': -.45, 'nose/nose-point': .2, 'chin/chin-width': -.35, 'mouth/mouth-upperlip-volume': .45, 'mouth/mouth-lowerlip-volume': .5, 'mouth/mouth-angles': .35, 'nose/nose-scale-vert': -.2, 'chin/chin-height': -.15, 'eyebrows/eyebrows-angle': -.15, 'eyebrows/eyebrows-trans': .3, 'neck/neck-scale-horiz': -.3}
H = dict; hose = ('ding', ('rehmanpolanski_viking_pants', 'Hose', True), {}); stiefel = ('ding', ('rehmanpolanski_viking_boots', 'Stiefel', True), {}); schuhe = ('ding', ('toigo_ankle_boots_female', 'Schuhe'), {})
LEUTE = {
    'mensch': H(koerper=H(muscle=.6, weight=.4, race={'caucasian': .9, 'asian': .1}, kopf=1.09), gesicht=HELD, haut='skin_young_caucasian_male', haar='culturalibre_hair_05', braue='eyebrow003', kleid=[hose, stiefel, ('hemd', (), {'weit': .14}), ('weste', (), {}), ('guertel', (), {'z': -.10, 'schnalle': True, 'h': .036}), ('schal', (), {})]),
    'mira': H(koerper=H(gender=0, muscle=.55, weight=.42, kopf=1.09), gesicht=MIRA, haut='skin_young_caucasian_female', haar='long01', braue='eyebrow001', kleid=[hose, stiefel, ('hemd', (), {'weit': .04, 'kragen': False}), ('weste', (), {'v_ab': .20}), ('mantel', (), {'lang': .02, 'kragen': 'steh', 'knoepfe': 4, 'ab': .022, 'weit': .04}), ('guertel', (), {'ab': .012})]),
    'frau': H(koerper=H(gender=0, muscle=.5, weight=.42, kopf=1.09), gesicht=MIRA, haut='skin_young_caucasian_female', haar='long01', braue='eyebrow001', kleid=[schuhe, ('rock', (), {}), ('mieder', (), {'ausschnitt': .115}), ('schuerze', (), {})]),
    'fremder': H(koerper=H(age=.62, muscle=.45, weight=.30, kopf=1.04, race={'caucasian': 1}), gesicht={'head/head-rectangular': .5, 'head/head-scale-vert': .35, 'eyes/*-eye-scale': .2, 'eyes/*-eye-corner2': .4, 'cheek/*-cheek-bones': .9, 'cheek/*-cheek-volume': -.8, 'nose/nose-scale-horiz': -.5, 'nose/nose-hump': .6, 'chin/chin-prominent': .5, 'chin/chin-width': -.3, 'mouth/mouth-scale-horiz': .3, 'mouth/mouth-upperlip-volume': -.5, 'ears/*-ear-shape-pointed': .5, 'eyebrows/eyebrows-angle': .6}, haut='skin_middleage_caucasian_male', haar='short04', braue='eyebrow012', zaehne=1, kleid=[hose, stiefel, ('hemd', (), {'weit': .03}), ('weste', (), {'v_ab': .24}), ('mantel', (), {'lang': -.22, 'knoepfe': 5}), ('schal', (), {'name': 'Schal'}), ('hut', ('zyl',), {'kipp': .06})], hut=1),
    'mann1': H(koerper=H(age=.5, muscle=.55, weight=.45), gesicht={'nose/nose-scale-horiz': .3, 'chin/chin-width': .3, 'eyes/*-eye-scale': .3, 'head/head-round': .3}, haut='skin_young_caucasian_male', haar='short02', braue='eyebrow009', dorf=1, kleid=[hose, stiefel, ('hemd', (), {'weit': .06}), ('weste', (), {'v_ab': .20}), ('guertel', (), {'z': -.10, 'h': .036}), ('schal', (), {})]),
    'mann2': H(koerper=H(age=.68, muscle=.6, weight=.86, kopf=1.05), gesicht={'head/head-square': .5, 'nose/nose-scale-horiz': .5, 'chin/chin-width': .5, 'eyes/*-eye-bag': .4, 'cheek/*-cheek-volume': .5}, haut='skin_middleage_caucasian_male', haar='short01', bart='rehmanpolanski_moustache_viking', braue='eyebrow009', dorf=1, kleid=[hose, stiefel, ('hemd', ('Mantel',), {'ab': .012, 'weit': .05, 'kragen': False}), ('schossrund', ('Mantel', .24), {'ab': .016}), ('guertel', (), {'ab': .020, 'schnalle': True}), ('schal', (), {'dick': 1.08})]),
    'mann3': H(koerper=H(age=.88, muscle=.35, weight=.45), gesicht={'nose/nose-hump': .5, 'nose/nose-scale-horiz': .3, 'cheek/*-cheek-volume': -.5, 'eyes/*-eye-bag': .6, 'chin/chin-prominent': .3}, haut='skin_old_caucasian_male', haar='short04', bart='beard_short', braue='eyebrow009', dorf=1, hut=1, kleid=[hose, stiefel, ('hemd', (), {'weit': .05}), ('mantel', (), {'lang': .12, 'kragen': 'lieg', 'revers': False, 'offen': False, 'knoepfe': 5, 'ab': .016}), ('schal', (), {}), ('hut', ('schlapp',), {'kipp': .10})]),
    'frau1': H(koerper=H(gender=0, age=.5, muscle=.5, weight=.48), gesicht={'eyes/*-eye-scale': .5, 'nose/nose-point': .3, 'mouth/mouth-lowerlip-volume': .3, 'head/head-round': .3}, haut='skin_young_caucasian_female', haar='ponytail01', braue='eyebrow001', dorf=1, kleid=[schuhe, ('rock', (), {}), ('hemd', (), {'weit': .07, 'kragen': False}), ('weste', ('Mieder',), {'ab': .013, 'v_ab': .17, 'unten': .03, 'knoepfe': 5}), ('schuerze', (), {})]),
    # Liesel: ein angezogenes Dorfmädchen in weitem, hochgeschlossenem Kleid
    'kind': H(koerper=H(gender=.5, age=.19, muscle=.5, weight=.5, kopf=1.12), gesicht={'eyes/*-eye-scale': .5, 'cheek/*-cheek-volume': .3, 'head/head-round': .4}, haut='skin_young_caucasian_female', haar='ponytail01', braue='eyebrow001', dorf=1, kleid=[schuhe, ('rock', (), {'weit': 1.04}), ('mieder', (), {'ausschnitt': 0, 'weit': .05}), ('schal', (), {}), ('schuerze', (), {})]),
    'frau2': H(koerper=H(gender=0, age=.68, muscle=.45, weight=.78, kopf=1.06), gesicht={'nose/nose-scale-horiz': .3, 'cheek/*-cheek-volume': .5, 'eyes/*-eye-bag': .3, 'head/head-square': .3}, haut='skin_middleage_caucasian_female', haar='ponytail01', braue='eyebrow001', dorf=1, kleid=[schuhe, ('rock', (), {'weit': 1.04}), ('mieder', (), {'ausschnitt': 0, 'weit': .04}), ('schal', (), {}), ('schuerze', (), {})]),
    'frau3': H(koerper=H(gender=0, age=.9, muscle=.35, weight=.5), gesicht={'nose/nose-hump': .5, 'nose/nose-scale-horiz': .2, 'cheek/*-cheek-volume': -.5, 'chin/chin-prominent': .5, 'eyes/*-eye-bag': .7}, haut='skin_old_caucasian_female', haar='ponytail01', braue='eyebrow009', dorf=1, tuch=1, kleid=[schuhe, ('rock', (), {}), ('mieder', (), {'ausschnitt': 0, 'weit': .05, 'ab': .014}), ('kapuze', (), {'eng': .30}), ('schuerze', (), {})]),
    'ott': H(koerper=H(age=.92, muscle=.4, weight=.42), gesicht={'nose/nose-scale-horiz': .6, 'nose/nose-hump': .4, 'cheek/*-cheek-volume': -.7, 'eyes/*-eye-bag': .8, 'ears/*-ear-scale': .5, 'mouth/mouth-angles': -.4}, haut='skin_old_caucasian_male', haar='short04', bart='rehmanpolanski_beard_viking', braue='eyebrow009', dorf=1, hut=1, kleid=[hose, stiefel, ('hemd', (), {'weit': .05}), ('mantel', (), {'lang': -.02, 'kragen': 'lieg', 'revers': False, 'knoepfe': 4, 'ab': .020}), ('schal', (), {'dick': 1.05}), ('hut', ('schlapp',), {'kipp': .10})]),
    'priester': H(koerper=H(age=.86, muscle=.4, weight=.42), gesicht={'nose/nose-hump': .4, 'cheek/*-cheek-volume': -.6, 'cheek/*-cheek-bones': .4, 'eyes/*-eye-bag': .5, 'head/head-rectangular': .4}, haut='skin_old_caucasian_male', haar='short04', bart='beard_short', braue='eyebrow012', dorf=1, kleid=[('ding', ('toigo_ankle_boots_male', 'Schuhe'), {}), ('ding', ('donitz_monk_robe', 'Robe', True), {}), ('schal', (), {'name': 'Schal', 'dick': .98})]),
    'wache': H(koerper=H(age=.6, muscle=.75, weight=.5), gesicht={'chin/chin-width': .5, 'nose/nose-hump': .4, 'head/head-square': .4, 'cheek/*-cheek-volume': -.2}, haut='skin_middleage_caucasian_male', haar='short04', bart='beard_goatee', braue='eyebrow012', dorf=1, hut=1, kleid=[hose, stiefel, ('hemd', (), {'weit': .02}), ('mantel', (), {'offen': False, 'lang': .16, 'kragen': 'steh', 'knoepfe': 7, 'ab': .014, 'weit': .03}), ('guertel', (), {'ab': .034, 'schnalle': True}), ('hut', ('breit',), {'kipp': .10})]),
    'jaeger': H(koerper=H(age=.6, muscle=.7, weight=.45), gesicht={'cheek/*-cheek-volume': -.5, 'nose/nose-hump': .5, 'chin/chin-prominent': .4, 'eyes/*-eye-corner2': .3}, haut='skin_middleage_caucasian_male', haar=None, bart='beard_short', braue='eyebrow012', dorf=1, kleid=[hose, stiefel, ('hemd', (), {'weit': .02}), ('mantel', (), {'offen': False, 'lang': .02, 'kragen': 'lieg', 'knoepfe': 5, 'ab': .016}), ('guertel', (), {'ab': .036, 'schnalle': True}), ('kapuze', (), {})]),
    'buergermeister': H(koerper=H(age=.74, muscle=.4, weight=1.0, kopf=1.03), gesicht={'head/head-round': .6, 'cheek/*-cheek-volume': .8, 'nose/nose-scale-horiz': .5, 'chin/chin-prominent': -.2, 'eyes/*-eye-bag': .5}, haut='skin_middleage_caucasian_male', haar='short01', bart='rehmanpolanski_moustache_viking', braue='eyebrow009', dorf=1, hut=1, kleid=[hose, stiefel, ('hemd', (), {'weit': .02}), ('weste', (), {'v_ab': .24, 'knoepfe': 6}), ('mantel', (), {'lang': .08, 'kragen': 'lieg', 'knoepfe': 3}), ('schal', (), {'name': 'Hemd', 'dick': 1.12}), ('hut', ('zyl',), {'kipp': .06})]),
}
if __name__ == '__main__':
    n = sys.argv[1]; sp = LEUTE[n]; s = Schneider(sp)
    for f, a, k in sp['kleid']: getattr(s, f)(*a, **k); bpy.context.view_layer.update()
    s.kopfsachen()
    if sp.get('hut') : s.haarzaehmen('hut')
    if sp.get('tuch'): s.haarzaehmen('tuch')
    if sp.get('zaehne'): s.spitzzahn()
    s.haut(sp['haut']); s.schluss(WURZEL + f'roh/{n}.blend')
    if len(sys.argv) > 2:
        licht((1.6, -3, 3.2), 260, 1.5); licht((-2.6, -1.5, 2), 120, 2, (.7, .8, 1)); licht((.5, 3, 3), 200, 2)
        for i, (v, z, b, h, l, e) in enumerate([((1.1, -4.2, 1.35), (0, 0, .93), 330, 640, 60, 0), ((.35, -1.25, 1.68), (0, 0, 1.60), 520, 640, 70, 0), ((-2.2, 3.7, 1.5), (0, 0, .93), 330, 640, 60, 0)]): foto(f'/tmp/w/leute/{n}_{i}.jpg', v, z, b, h, l, 10)
        os.system(f'convert /tmp/w/leute/{n}_0.jpg /tmp/w/leute/{n}_1.jpg /tmp/w/leute/{n}_2.jpg +append /tmp/w/leute/{n}.jpg')
