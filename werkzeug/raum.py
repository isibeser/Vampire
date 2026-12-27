"""Baut die Gruft und rechnet das Licht einmal vollständig aus (Lichtkarte). Aufruf: python raum.py <kante> <proben>"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import bpy, math, random, json; from mathutils import Vector, Matrix, noise; from blend import *
import bmesh
random.seed(1712); leer(); S = '/home/user/werk/probe/stoffe/'; D = '/home/user/werk/probe/dinge/'; KANTE, PROBEN = int(sys.argv[1]), int(sys.argv[2]); col = bpy.context.scene.collection
MAT = {}
for n, d, f in [('boden', 'rock_tile_floor_02', 1.5), ('wand', 'castle_wall_slates', .75), ('stein', 'rock_boulder_dry', .8), ('rinde', 'bark_brown_02', .7)]:
    m = MAT[n] = stoff(n, S + d + '_diff.jpg', rau=.8); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = next(x for x in nt.nodes if x.type == 'TEX_IMAGE'); h = nt.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = f; h.inputs['Saturation'].default_value = .7; nt.links.new(t.outputs[0], h.inputs['Color']); nt.links.new(h.outputs[0], b.inputs['Base Color'])
MAT['wachs'] = stoff('wachs', None, (.80, .70, .52), .5)
teile = []; flammen = []
INNEN = lambda c: Vector((c.x * .5, max(-7, min(7, c.y)), 2.3))   # so zeigen Wände und Gewölbe sicher in den Raum
def richte(me, zu):   # Flächen zum Zielpunkt drehen, Rohre nach außen
    if zu == 'rohr': bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return
    z = zu if callable(zu) else lambda c: Vector(zu)
    if sum((1 if f.normal.dot(z(f.center) - f.center) > 0 else -1) * f.area for f in me.polygons) < 0: me.flip_normals()
def netz(name, p, q, mat, uv=None, glatt=True, kachel=2.0, zu=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in p], [], q); me.materials.append(MAT[mat]); me.polygons.foreach_set('use_smooth', [glatt] * len(me.polygons)); me.update()
    if zu: richte(me, zu); me.update()
    l = me.uv_layers.new(name='UV')
    for f in me.polygons:
        n = f.normal
        for i in f.loop_indices:
            v = me.vertices[me.loops[i].vertex_index].co; l.data[i].uv = uv(me.loops[i].vertex_index) if uv else (v.y / kachel, v.z / kachel) if abs(n.x) > .6 else (v.x / kachel, v.y / kachel) if abs(n.z) > .7 else (v.x / kachel, v.z / kachel)
    o = bpy.data.objects.new(name, me); col.objects.link(o); teile.append(o); return o
def flaeche(name, f, nu, nv, mat, um=False, rauh=0, **k):
    p = [Vector(f(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu + 1)]
    if rauh: p = [v + Vector(noise.noise_vector(v * 1.7)) * rauh + Vector(noise.noise_vector(v * 5)) * rauh * .35 for v in p]
    q = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]; return netz(name, p, [x[::-1] for x in q] if um else q, mat, **k)
def quader(x, y, z, a, b, c, mat='stein', fase=.03, dreh=0, neig=0, kachel=1.3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(a, b, c), verts=bm.verts); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=fase, segments=2, profile=.7, affect='EDGES')
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(dreh, 4, 'Z') @ Matrix.Rotation(neig, 4, 'X'); p = [M @ v.co for v in bm.verts]; bm.verts.index_update(); q = [[v.index for v in f.verts] for f in bm.faces]; bm.free(); o = netz('quader', p, q, mat, glatt=False, kachel=kachel); return o
def drehteil(x, y, z, prof, mat='stein', n=20, kachel=1.2, vier=0):
    p = [(x + r * (1 + vier * math.cos(4 * a)) * math.cos(a), y + r * (1 + vier * math.cos(4 * a)) * math.sin(a), z + h) for r, h in prof for a in [i / n * 2 * math.pi for i in range(n + 1)]]; w = n + 1
    q = [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(len(prof) - 1) for i in range(n)]; r0 = max(r for r, _ in prof); return netz('drehteil', p, q, mat, uv=lambda k: ((k % w) / n * r0 * 6.28 / kachel, p[k][2] / kachel))
def bogen(t, b, h):   # Spitzbogen: t 0..1 von links nach rechts, halbe Breite b, Höhe h
    s = 1 - abs(2 * t - 1); R = (b * b + h * h) / (2 * b); a = s * math.asin(min(1, h / R)); x = b - R * (1 - math.cos(a)); return (-x if t < .5 else x, R * math.sin(a))
YP = [-7.4, -3.8, -.2, 3.4]; XP = 2.9; XW = 4.9; Y0, Y1 = -9.2, 9.4
# Boden und Stufen zum Altarraum
flaeche('boden', lambda u, v: (-XW - .2 + u * (2 * XW + .4), Y0 + v * (Y1 - Y0), 0), 60, 110, 'boden', rauh=.018, kachel=2.4, zu=INNEN)
for k in range(3): quader(0, 5.0 + k * .42 + (Y1 - 5) / 2, .09 + k * .18, 2 * XW - .3, Y1 - 5 + .02, .18, 'boden', .025, kachel=2.4)
# Seitenwände, Rückwand, Eingangswand
for s in (1, -1): flaeche('wand', lambda u, v: (s * XW, Y0 - .15 + u * (Y1 - Y0 + .3), v * 4.45), 90, 24, 'wand', rauh=.045, kachel=2.6, zu=INNEN)
def wand_mit_bogen(y, b, unten, spr, h, vor, oben=8.2, tief=.7):
    um = vor < 0
    for s in (1, -1): flaeche('wand', lambda u, v: (s * (b + u * (XW + .1 - b)), y, v * oben), 22, 40, 'wand', rauh=.03, kachel=2.6, zu=INNEN)
    if unten > 0: flaeche('wand', lambda u, v: (-b + u * 2 * b, y, v * unten), 10, 10, 'wand', rauh=.02, kachel=2.6, zu=INNEN)
    def ob(u, v): x, z = bogen(u, b, h); return (x, y, spr + z + v * (oben - spr - z))
    flaeche('wand', ob, 30, 16, 'wand', kachel=2.6, zu=INNEN)
    def laib(u, v):
        if u < .2: x, z = -b, unten + (spr - unten) * u / .2
        elif u > .8: x, z = b, spr - (spr - unten) * (u - .8) / .2
        else: x, z = bogen((u - .2) / .6, b, h); z += spr
        return (x, y + vor * tief * v, z)
    flaeche('laibung', laib, 50, 5, 'stein', kachel=1.6, zu=(0, y + vor * tief / 2, (unten + spr + h) / 2))
    def rahmen(u, v): p = Vector(laib(u, 0)); a = v * math.pi; n = Vector((p.x, 0, max(0, p.z - spr))).normalized() if p.z > spr else Vector((1 if p.x > 0 else -1, 0, 0)); return p + n * (.02 + .11 * (1 - math.cos(a))) + Vector((0, -vor * .11 * math.sin(a), 0))
    flaeche('rahmen', rahmen, 60, 8, 'stein', kachel=1.2, zu=INNEN)
wand_mit_bogen(Y1, .95, 2.5, 4.6, 1.9, 1); wand_mit_bogen(Y0, 1.02, 0, 2.05, .95, -1, tief=.35)
for x in (-.32, .32): drehteil(x, Y1 + .3, 2.5, [(.05, 0), (.05, 3.4)], n=8)   # Maßwerk
for z in (3.5, 4.55): quader(0, Y1 + .3, z, 1.9, .07, .07, fase=.015)
quader(0, Y1 + .28, 2.5, 2.1, .9, .12)
# Pfeiler: Kern mit vier Diensten, Sockel und Kapitell
for y in [Y0] + YP + [Y1]:
    for s in (1, -1):
        x = s * XP; drehteil(x, y, 0, [(.62, 0), (.62, .16), (.58, .20), (.54, .34), (.58, .38), (.55, .44), (.40, .52)], n=32, vier=.05); drehteil(x, y, .5, [(.30, k * .2) for k in range(13)], n=24)
        for a in range(4): drehteil(x + .30 * math.cos(a * 1.5708), y + .30 * math.sin(a * 1.5708), .5, [(.105, k * .3) for k in range(9)], n=12)
        drehteil(x, y, 2.86, [(.42, -.02), (.45, .02), (.42, .06), (.44, .14), (.52, .26), (.60, .33), (.62, .36), (.62, .44), (.56, .47)], n=32, vier=.05)
# Arkaden zwischen den Pfeilern
SP, HB, OB = 3.33, 1.45, 5.35; yb = [Y0] + YP + [Y1]
for s in (1, -1):
    for a, b in zip(yb, yb[1:]):
        m, w = (a + b) / 2, (b - a) / 2 - .02; h = HB if b - a > 2.5 else .9
        for d, um in ((-.26, True), (.26, False)):
            def ob(u, v): y, z = bogen(u, w - .30, h); return (s * XP + d, m + y * w / (w - .30) if v > .98 else m + y, SP + z + v * (OB - SP - z))
            flaeche('arkade', ob, 26, 12, 'wand', um=um, kachel=2.6)
        def lb(u, v): y, z = bogen(u, w - .30, h); return (s * XP - .26 + .52 * v, m + y, SP + z)
        flaeche('arkade', lb, 30, 5, 'stein', kachel=1.4, zu=(s * XP, m, SP - .5))
        for d in (-.26, .26):
            def rp(u, v): y, z = bogen(u, w - .30, h); a_ = v * 2 * math.pi; k = Vector((0, y, z)).normalized(); return Vector((s * XP + d, m + y, SP + z)) + k * (.06 + .06 * math.cos(a_)) + Vector((.06 * math.sin(a_), 0, 0))
            flaeche('wulst', rp, 34, 8, 'stein', kachel=1, zu='rohr')
# Mittelgewölbe mit Rippen, Seitengewölbe
GB, GH = XP - .02, 2.75
def gew(u, v): x, z = bogen(u, GB, GH); return (x, Y0 - .15 + v * (Y1 - Y0 + .3), OB - .05 + z)
flaeche('gewoelbe', gew, 30, 90, 'wand', rauh=.05, kachel=2.6, zu=INNEN)
def rippe(f, n, r=.10):
    pt = [Vector(f(i / n)) for i in range(n + 1)]; p = []
    for i, c in enumerate(pt):
        t = (pt[min(n, i + 1)] - pt[max(0, i - 1)]).normalized(); m = Vector((0, c.y, OB - .4)); k = (c - m); k = (k - t * k.dot(t)).normalized(); w = t.cross(k)
        for a in range(9): b = a / 8 * 2 * math.pi; p.append(c - k * (r * .7 + r * math.cos(b)) + w * r * .8 * math.sin(b))
    netz('rippe', p, [(j * 9 + i, j * 9 + i + 1, (j + 1) * 9 + i + 1, (j + 1) * 9 + i) for j in range(n) for i in range(8)], 'stein', kachel=1, zu='rohr')
for y in YP: rippe(lambda t, y=y: (bogen(t, GB, GH)[0], y, OB - .05 + bogen(t, GB, GH)[1]), 34, .13)
for a, b in zip([Y0] + YP, YP + [Y1]):
    for r in (0, 1): rippe(lambda t: (bogen(t, GB, GH)[0], a + (b - a) * (t if r else 1 - t), OB - .05 + bogen(t, GB, GH)[1]), 34, .085)
for s in (1, -1): flaeche('seite', lambda u, v: (s * (XP + .1 + (XW - XP + .02) * u), Y0 - .15 + v * (Y1 - Y0 + .3), 4.15 + .75 * math.sin(math.pi * (.12 + .83 * u))), 12, 80, 'wand', rauh=.04, kachel=2.6, zu=lambda c: Vector((c.x, c.y, 2)))
# Sarkophag, der Deckel steht offen
z0 = .54; quader(0, 7.35, z0 + .08, 1.35, 2.7, .16); quader(0, 7.35, z0 + .20, 1.2, 2.5, .1)
for x, y, a, b in ((-.5, 7.35, .14, 2.3), (.5, 7.35, .14, 2.3), (0, 6.27, 1.14, .14), (0, 8.43, 1.14, .14)): quader(x, y, z0 + .58, a, b, .7, fase=.02)
for x in (-1, 1):
    for k in range(5): quader(x * .59, 6.5 + k * .425, z0 + .58, .07, .10, .62, fase=.02)
quader(.62, 7.2, z0 + 1.02, 1.3, 2.55, .13, dreh=.16, fase=.04); quader(.62, 7.2, z0 + 1.12, .95, 2.15, .1, dreh=.16, fase=.045)
for s in (1, -1): quader(s * 3.75, 7.0, z0 + .4, 1.0, 1.0, .8); quader(s * 3.75, 7.0, z0 + .83, 1.12, 1.12, .1); quader(s * 3.75, 7.0, z0 + .05, 1.15, 1.15, .12)
# Wurzeln brechen durch Gewölbe und Wand
def wurzel(weg, dicke, seiten=12, zacken=.12):
    P_ = [Vector(p) for p in weg]; n = len(P_) * 9; pt = []
    for i in range(n + 1):
        u = i / n * (len(P_) - 1); k = min(len(P_) - 2, int(u)); f = u - k; a, b, c, d = P_[max(0, k - 1)], P_[k], P_[k + 1], P_[min(len(P_) - 1, k + 2)]; pt.append(.5 * ((2 * b) + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3) + Vector(noise.noise_vector(b.lerp(c, f) * 2.3)) * .07)
    p = []; L = 0; ll = []; q0 = Vector((.3, .2, 1)); ph = random.random() * 9
    for i, c in enumerate(pt):
        t = (pt[min(n, i + 1)] - pt[max(0, i - 1)]).normalized(); k = (q0 - t * q0.dot(t)).normalized(); w = t.cross(k); q0 = k; r = dicke(i / n); L += (c - pt[i - 1]).length if i else 0; ll.append(L)
        for a in range(seiten + 1): b = a % seiten / seiten * 2 * math.pi; e = r * (1 + zacken * math.sin(3 * b + ph + L * 1.1) + zacken * .6 * noise.noise(Vector((math.cos(b) * 2, math.sin(b) * 2, L * 3 + ph)))); p.append(c + k * e * math.cos(b) + w * e * math.sin(b))
    w = seiten + 1; netz('wurzel', p, [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(n) for i in range(seiten)], 'rinde', uv=lambda k: ((k % w) / seiten * max(1, round(dicke(.3) * 5)), ll[k // w] * .55)); return pt
r1 = [(3.6, 1.7, 6.6), (4.2, 1.5, 5.2), (4.6, 1.2, 3.6), (4.3, .9, 2.0), (4.0, .5, .8), (3.3, -.1, .16), (2.2, -.9, .10), (1.1, -1.3, .04), (.2, -1.9, -.06)]
wurzel(r1, lambda u: .36 * (1 - u) ** .8 + .04, 16)
for k, (z, e) in enumerate([((4.4, 2.2, 4.4), (4.3, 5.0, .12)), ((4.5, .4, 3.4), (4.4, -3.2, .1)), ((4.4, 1.6, 2.6), (3.2, 3.0, .08)), ((4.2, .8, 1.6), (1.4, .7, .02)), ((4.6, .7, 4.0), (4.7, -5.6, 1.4)), ((4.2, .7, 1.4), (2.9, -2.6, .03))]):
    z, e = Vector(z), Vector(e); m = [z.lerp(e, f) + Vector((random.uniform(-.25, .25), random.uniform(-.25, .25), math.sin(f * 3.1) * random.uniform(-.7, .1))) for f in (.25, .5, .75)]; m = [Vector((min(q.x, 4.72), q.y, max(q.z, .07))) for q in m]; wurzel([(4.7, 1.3, 4.2 - k * .3), z, *m, e, e + (e - m[-1]) * .5 - Vector((0, 0, .12))], lambda u, k=k: (.17 - k * .012) * (1 - u) ** .7 + .018, 10)
for k in range(16):   # dünne Wurzelfäden aus dem Gewölbe
    x, y = random.uniform(-2.2, 2.4), random.choice([random.uniform(-7, 4), random.uniform(0, 3)]); z = OB - .1 + next(bogen(t / 200, GB, GH)[1] for t in range(201) if bogen(t / 200, GB, GH)[0] >= x); l = random.uniform(.5, 1.9); wurzel([(x, y, z + .1), (x + .1, y, z - l * .4), (x - .06, y + .08, z - l * .7), (x + .05, y, z - l)], lambda u: .022 * (1 - u) + .003, 5)
# Kerzen: abgebrannte Stümpfe in Gruppen
def kerze(x, y, z, h, r):
    n = 14; ph = random.random() * 6; prof = [(r * 1.5, 0), (r * 1.25, .012), (r * 1.02, .05), (r, h * .6), (r * 1.03, h - .008), (r * .92, h), (r * .55, h - .010), (.001, h - .012)]; p = []
    for a_, b_ in prof:
        for i in range(n + 1): a = i % n / n * 2 * math.pi; t = 1 + .16 * max(0, math.sin(a * 3 + ph)) * (1 if b_ > .02 else 1.8); p.append((x + a_ * t * math.cos(a), y + a_ * t * math.sin(a), z + b_ - (.012 * max(0, math.sin(a * 2 + ph)) if b_ > h * .8 else 0)))
    w = n + 1; netz('kerze', p, [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(len(prof) - 1) for i in range(n)], 'wachs'); flammen.append((x, y, z + h, r))
def gruppe(x, y, z, n, weit):
    orte = []
    for _ in range(60):
        if len(orte) >= n: break
        q = (x + random.uniform(-weit, weit), y + random.uniform(-weit, weit))
        if all(math.dist(q, o) > .105 for o in orte): orte.append(q); kerze(*q, z, random.uniform(.07, .30), random.uniform(.028, .042))
gruppe(-2.35, -4.4, 0, 5, .24); gruppe(2.3, -7.9, 0, 4, .22); gruppe(-2.4, 2.75, 0, 6, .26); gruppe(1.9, 5.25, .18, 5, .2); gruppe(-1.9, 5.7, .36, 6, .22); gruppe(-3.0, 8.3, .54, 7, .3); gruppe(2.6, 8.4, .54, 5, .26); gruppe(-4.5, -1.8, 0, 4, .2)
# fertige Modelle dazu
def ding(n, wer, orte, ziel):
    vor = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{D}{n}/{n}_1k.gltf'); neu = [o for o in bpy.data.objects if o not in vor]; r = []
    for o in neu:
        if o.type == 'MESH' and wer(o.name):
            bpy.context.view_layer.update(); me = o.data; me.transform(o.matrix_world); o.data.calc_loop_triangles(); t = len(me.loop_triangles)
            if t > ziel: o.parent = None; o.matrix_world = Matrix(); q = o.modifiers.new('d', 'DECIMATE'); q.ratio = ziel / t; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
            for (x, y, z, w, s) in orte: k = bpy.data.objects.new(n, me); col.objects.link(k); k.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(w, 4, 'Z') @ Matrix.Scale(s, 4); r.append(k)
    for o in neu: bpy.data.objects.remove(o)
    return r
dinge = ding('large_castle_door', lambda n: True, [(0, Y0 - .18, .0, math.pi, 1.02)], 9000) + ding('gothic_statue', lambda n: True, [(3.75, 7.0, z0 + .88, -.35, 1.15), (-3.75, 7.0, z0 + .88, .35, 1.15)], 9000)
vor = ding('brass_candleholders', lambda n: n.endswith('_03'), [(-1.55 - .4 * 1.5, 6.5, .54, 0, 1.5), (1.75 - .4 * 1.5, 6.3, .54, 0, 1.5)], 9000); dinge += vor
st = [(random.uniform(3.2, 4.6), random.uniform(-2.5, 4.4), .02, random.random() * 6, random.uniform(.10, .34)) for _ in range(20)] + [(random.choice([-1, 1]) * random.uniform(3.7, 4.6), random.uniform(-8.6, 4), .0, random.random() * 6, random.uniform(.05, .2)) for _ in range(16)] + [(random.uniform(-2, 2.4), random.uniform(-7, 4), 0, random.random() * 6, random.uniform(.02, .06)) for _ in range(26)]
dinge += ding('boulder_01', lambda n: True, st, 700)
bpy.context.view_layer.update()
if len(sys.argv) > 3: bpy.ops.wm.save_as_mainfile(filepath='/home/user/werk/probe/roh/raum_roh.blend')
# Licht: Mond durchs Fenster, Kerzen, ein Hauch Nacht
w = bpy.data.worlds.new('W'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .16, .28, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
def lampe(art, p, e, f, r=.03, ziel=None):
    l = bpy.data.lights.new('l', art); l.energy = e; l.color = f; o = bpy.data.objects.new('l', l); col.objects.link(o); o.location = p
    if art == 'POINT': l.shadow_soft_size = r
    if art == 'SUN': l.angle = .012
    if ziel: o.rotation_euler = (Vector(ziel) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
lampe('SUN', (1.2, 16, 12), 7, (.55, .72, 1), ziel=(-.4, 3.0, 0))
gr = {}
for x, y, z, r in flammen: gr.setdefault((round(x / 1.2), round(y / 1.2)), []).append((x, y, z))
KL = []
for y in (-6, -1.5, 3): l = bpy.data.lights.new('nacht', 'AREA'); l.energy = 26; l.size = 4; l.color = (.42, .58, 1); o = bpy.data.objects.new('nacht', l); col.objects.link(o); o.location = (0, y, 5.2)
l = bpy.data.lights.new('fenster', 'AREA'); l.energy = 130; l.size = 2; l.color = (.50, .68, 1); o = bpy.data.objects.new('fenster', l); col.objects.link(o); o.location = (0, 8.9, 4.4); o.rotation_euler = (Vector((0, 0, 1)) - Vector((0, 8.9, 4.4))).to_track_quat('-Z', 'Y').to_euler()
for g in gr.values(): c = [sum(q[i] for q in g) / len(g) for i in range(3)]; lampe('POINT', (c[0], c[1], c[2] + .10), 9 * len(g), (1, .54, .24), .07); KL.append((*c, len(g)))
for o in vor: p = o.matrix_world.translation; hx = p.x + .6; lampe('POINT', (hx, p.y, p.z + 1.42), 60, (1, .54, .24), .12); KL.append((hx, p.y, p.z + 1.36, 7))
# Alles Feste zu einem Netz je Stoff, mit eigener UV-Lage für die Lichtkarte
for o in teile: [p for p in ()]
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in teile]; bpy.context.view_layer.objects.active = teile[0]; bpy.ops.object.join(); R = bpy.context.view_layer.objects.active; R.name = 'Raum'; me = R.data; me.uv_layers.new(name='Licht'); me.uv_layers.active = me.uv_layers['Licht']
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0012, area_weight=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
me.calc_loop_triangles(); print('Raum', len(me.loop_triangles), 'Kerzen', len(flammen), 'Gruppen', len(KL)); bild = bpy.data.images.new('Lichtkarte', KANTE, KANTE, float_buffer=True)
for m in me.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = bild; m.node_tree.nodes.active = n; [x.__setattr__('select', x == n) for x in m.node_tree.nodes]
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = PROBEN; sc.cycles.max_bounces = 5; sc.cycles.sample_clamp_indirect = 1.5; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False; sc.cycles.use_denoising = False; sc.render.bake.margin = 6; bpy.ops.object.select_all(action='DESELECT'); R.select_set(True); bpy.context.view_layer.objects.active = R
import time; t0 = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); print('Lichtkarte', round(time.time() - t0), 's')
import numpy as np; a = np.empty(KANTE * KANTE * 4, 'f4'); bild.pixels.foreach_get(a); np.save('/home/user/werk/probe/roh/licht.npy', a.reshape(KANTE, KANTE, 4)[::-1, :, :3].astype('f2'))
me.uv_layers.active = me.uv_layers['UV']
json.dump({'flammen': [[round(v, 3) for v in (x, z, -y, r)] for x, y, z, r in flammen], 'lichter': [[round(v, 3) for v in (x, z, -y)] + [n] for x, y, z, n in KL]}, open('/home/user/werk/probe/roh/raum.json', 'w'))
for m in bpy.data.materials:
    if m.node_tree and m.name in MAT:
        for x in [x for x in m.node_tree.nodes if x.type in ('TEX_IMAGE', 'HUE_SAT')]: m.node_tree.nodes.remove(x)
for o in list(bpy.data.objects):
    if o.type == 'LIGHT': bpy.data.objects.remove(o)
bpy.ops.wm.save_as_mainfile(filepath='/home/user/werk/probe/roh/raum.blend')
bpy.ops.export_scene.gltf(filepath='/home/user/werk/probe/roh/raum.glb', export_format='GLB', export_yup=True, export_image_format='JPEG', export_image_quality=82, export_animations=False)
print('GLB', os.path.getsize('/home/user/werk/probe/roh/raum.glb') // 1024, 'KB')
