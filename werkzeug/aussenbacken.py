"""Baut einen Ort im Freien als Kulisse und rechnet sein Licht aus.
Aufruf: python aussenbacken.py <daten.json> <zielordner> [kante 0 = passend] [proben]
->  <ort>.kul (Netz in Kacheln, Lampen, Flammen), <ort>.webp (Lichtkarte, grau: links Lampen, rechts oben Himmel, rechts unten Mond oder Sonne), <ort>_plan.webp (Weg, Pflaster, Pfützen).
Lampen, Himmel und Mond liegen getrennt, darum passt dieselbe Kulisse zu Nacht, Sturm, Abend und Tag."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, math, time, numpy as np, bpy
from mathutils import Vector, Matrix
from PIL import Image
import raumbau, stil_aussen; from netzbau import schreibe, M
t0 = time.time(); R = raumbau.Raum(sys.argv[1]); ZIEL = sys.argv[2]; KANTE = int(sys.argv[3]) if len(sys.argv) > 3 else 0; PROBEN = int(sys.argv[4]) if len(sys.argv) > 4 else 48; DICHTE = float(os.environ.get('DICHTE', '15')); NUR = os.environ.get('NURNETZ')
MOND = np.array([.24, .60, -.763]); MOND /= np.linalg.norm(MOND)   # Richtung zu Mond und Sonne, gleich in kulisse.js
stil_aussen.baue(R, {}); N = R.N; os.makedirs(ZIEL, exist_ok=True)
if not KANTE: KANTE = int(np.clip(round(math.sqrt(sum(t['lu'] * t['lv'] for t in N.teile) * DICHTE ** 2 / .84) / 64) * 64, 768, 2048))
N.packe(KANTE); P, NO, U, L, A, I = N.alles(); nam = {v: k for k, v in M.items()}; plan = R.G.bild()
# Kacheln von 8 Feldern: nur was im Blick liegt, wird gezeichnet
KA = 8 * 2.2; mi = P[I].mean(1); nx = max(1, math.ceil(R.G.w / KA)); ka = np.clip(((mi[:, 2] - R.G.z0) // KA), 0, 98).astype(int) * nx + np.clip(((mi[:, 0] - R.G.x0) // KA), 0, nx - 1).astype(int)
if '--netz' in sys.argv or NUR: print(R.name, 'Dreiecke', len(I), 'Teile', len(N.teile), 'Kante', KANTE, 'Dichte', round(N.dichte, 1), {nam[k]: int((A[I[:, 0]] == k).sum()) for k in np.unique(A)})
if NUR: sys.exit()
FARBE = {'grund': (.075, .062, .045), 'wand': (.20, .18, .15), 'stein': (.24, .23, .21), 'rinde': (.10, .08, .06), 'wachs': (.7, .6, .45), 'a_holz': (.13, .09, .06), 'a_putz': (.34, .31, .26), 'a_dach': (.09, .09, .10), 'a_fels': (.16, .14, .12), 'metall': (.06, .06, .06), 'tuch': (.20, .03, .04), 'dunkel': (.004, .004, .005), 'glas': (.03, .04, .06), 'fenster': (.05, .04, .03)}
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; um = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], -1)
me = bpy.data.meshes.new('Ort'); me.from_pydata(um(P).tolist(), [], I.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); ma = A[I[:, 0]]; vor = sorted(set(ma.tolist())); me.polygons.foreach_set('material_index', [vor.index(int(q)) for q in ma])
bild = bpy.data.images.new('Licht', KANTE, KANTE, float_buffer=True); scheiben = []
def stoff(n, f, glut=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; k = m.node_tree.nodes; k.clear(); b = k.new('ShaderNodeBsdfDiffuse'); b.inputs[0].default_value = (*f, 1); z = k.new('ShaderNodeOutputMaterial'); aus = b.outputs[0]
    if glut: e = k.new('ShaderNodeEmission'); e.inputs[1].default_value = glut; s = k.new('ShaderNodeAddShader'); m.node_tree.links.new(b.outputs[0], s.inputs[0]); m.node_tree.links.new(e.outputs[0], s.inputs[1]); aus = s.outputs[0]; scheiben.append((e, glut))
    m.node_tree.links.new(aus, z.inputs[0]); t = k.new('ShaderNodeTexImage'); t.image = bild; k.active = t; t.select = True; return m
for q in vor: me.materials.append(stoff(nam[q], FARBE[nam[q]], 4.5 if nam[q] == 'fenster' else 0))
uv = me.uv_layers.new(name='Licht'); uv.data.foreach_set('uv', L[I.reshape(-1)].astype('f4').reshape(-1)); me.update(); me.normals_split_custom_set_from_vertices(um(NO).tolist()); o = bpy.data.objects.new('Ort', me); col.objects.link(o)
VORL = '/home/user/werk/kul/dinge/'; netze = {}
for n, x, y, z, w, s in N.dinge:
    if n not in netze:
        with bpy.data.libraries.load(VORL + n + '.blend') as (von, zu): zu.meshes = [von.meshes[0]]
        netze[n] = zu.meshes[0]; netze[n].materials.clear(); netze[n].materials.append(stoff(n, (.25, .24, .22)))
    k = bpy.data.objects.new(n, netze[n]); col.objects.link(k); k.matrix_world = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(w, 4, 'Z') @ Matrix.Scale(s, 4)
# Bäume des Spiels als einfache Kegel und Kugeln: sie werfen Schatten und nehmen Himmel weg, gezeichnet werden sie im Spiel
laubm = stoff('laub', (.03, .045, .03)); k_ = bpy.data.meshes
def kegel(lagen, n=7):
    v, f = [], []
    for r, y0, y1 in lagen:
        a = len(v); v += [(r * math.cos(i / n * 6.283), r * math.sin(i / n * 6.283), y0) for i in range(n)] + [(0, 0, y1)]; f += [(a + i, a + (i + 1) % n, a + n) for i in range(n)]
    m = k_.new('k'); m.from_pydata(v, [], f); m.materials.append(laubm); return m
form = {'tanne': kegel([(1.75, 1.6, 4.4), (1.3, 3.6, 6.4), (.8, 5.6, 8.4), (.22, -.2, 5)]), 'fern': kegel([(1.8, 1.6, 5.2), (1.1, 4.4, 8.4), (.2, -.2, 5)]), 'eiche': kegel([(1.9, 3.0, 5.4), (2.1, 4.0, 2.6), (.35, -.2, 4)], 8), 'tot': kegel([(.3, -.2, 4.5)], 5)}
stamm = {tuple(q) for q in R.stamm}
baeume = [b for b in R.baeume if b[0] in form and R.ij(b[1], b[3]) not in stamm] + [['tanne', q['x'], 0, q['z'], .7 + ((q['i'] * 7 + q['j'] * 3) % 5) * .1, None] for q in R.dinge if q['art'] == 'tanne']
for n, x, y, z, s, sy in baeume: k = bpy.data.objects.new(n, form[n]); col.objects.link(k); k.location = (x, -z, y); k.scale = (s, s, sy or s)
LF = [(1, .54, .24), (.55, .72, 1), (1, .42, .16)]; lampen = []
for x, y, z, e, f in N.lampen:
    if e < 2: continue
    l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = (1, 1, 1); l.shadow_soft_size = .08; q = bpy.data.objects.new('l', l); col.objects.link(q); q.location = (x, -z, y); lampen.append(q)
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; kn = w.node_tree.nodes; bg = kn['Background']; co = kn.new('ShaderNodeTexCoord'); se = kn.new('ShaderNodeSeparateXYZ'); ra = kn.new('ShaderNodeMapRange'); ra.inputs[1].default_value = -.05; ra.inputs[2].default_value = .9; ra.inputs[3].default_value = .55; ra.inputs[4].default_value = 1.15; w.node_tree.links.new(co.outputs['Generated'], se.inputs[0]); w.node_tree.links.new(se.outputs[2], ra.inputs[0]); w.node_tree.links.new(ra.outputs[0], bg.inputs[0])
sl = bpy.data.lights.new('mond', 'SUN'); sl.energy = math.pi; sl.angle = .02; so = bpy.data.objects.new('mond', sl); col.objects.link(so); so.rotation_euler = Vector((-MOND[0], MOND[2], -MOND[1])).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; c = sc.cycles; c.max_bounces = 4; c.sample_clamp_indirect = 2; c.caustics_reflective = c.caustics_refractive = False; c.use_denoising = False; sc.render.bake.margin = 4; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('KERNE', '4')); bpy.context.view_layer.objects.active = o; o.select_set(True)
# Für Figuren, Gras und Dunst: wie viel Mond und Himmel kommt in Brusthöhe an? Kleine Karte von oben
tp = time.time(); dg = bpy.context.evaluated_depsgraph_get(); G = R.G; md = Vector((MOND[0], -MOND[2], MOND[1])); g_ = np.random.default_rng(3)
def strahlen(je, richt):
    nx_, nz_ = G.nx // je, G.nz // je; a = np.zeros((nz_, nx_), 'f4')
    for j in range(nz_):
        for i in range(nx_): p = Vector((G.x0 + (i + .5) / nx_ * G.w, -(G.z0 + (j + .5) / nz_ * G.h), 1.1)); r = richt(); a[j, i] = sum(0 if sc.ray_cast(dg, p, d)[0] else g for d, g in r) / sum(g for _, g in r)
    return a
def kugel(n=14): r = []; [r.append((Vector((math.cos(w) * math.sqrt(1 - h * h), math.sin(w) * math.sqrt(1 - h * h), h)), h)) for h, w in zip((np.arange(n) + g_.random()) / n * .9 + .1, np.arange(n) * 2.39996 + g_.random() * 6.28)]; return r
mk = strahlen(1, lambda: [(md, 1)]); hk = strahlen(3, kugel); gros = lambda a, r: np.asarray(Image.fromarray(a).resize((G.nx, G.nz), Image.BICUBIC)); mk = stil_aussen.weich(mk, 1); hk = stil_aussen.weich(gros(hk, 1), 2)
Image.fromarray((np.clip(np.concatenate([plan, np.stack([mk, hk, hk * 0], -1)], 1), 0, 1) * 255 + .5).astype('u1')).save(f'{ZIEL}/{R.name}_plan.webp', lossless=True, method=6); tp = time.time() - tp
karten = []; zeiten = [round(tp)]
def rechne(lampe, himmel, mond, proben, art):
    t = time.time(); bg.inputs[1].default_value = himmel; so.hide_render = not mond
    for q in lampen: q.hide_render = not lampe
    for e, g in scheiben: e.inputs[1].default_value = g if lampe else 0
    c.samples = max(1, proben); bpy.ops.object.bake(type='DIFFUSE', pass_filter=art); a = np.empty(KANTE * KANTE * 4, 'f4'); bild.pixels.foreach_get(a); karten.append(a.reshape(KANTE, KANTE, 4)[..., :3].mean(-1)); zeiten.append(round(time.time() - t))
rechne(1, 0, 0, PROBEN, {'DIRECT', 'INDIRECT'}); rechne(0, 1, 0, PROBEN * 2 // 3, {'DIRECT', 'INDIRECT'}); rechne(0, 0, 1, max(4, PROBEN // 3), {'DIRECT'})
from entrauschen import glatt
karten = [glatt(np.repeat(a[..., None], 3, -1), f'{ZIEL}/_{R.name}{i}').mean(-1) for i, a in enumerate(karten)]
halb = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
kod = lambda a, m: (np.clip(np.cbrt(np.maximum(a, 0) / m), 0, 1) * 255 + .5).astype('u1'); wur = lambda a, m: (np.clip(np.sqrt(np.maximum(a, 0) / m), 0, 1) * 255 + .5).astype('u1')
g = np.zeros((KANTE, KANTE * 3 // 2), 'u1'); g[:, :KANTE] = kod(karten[0], 7.8); g[:KANTE // 2, KANTE:] = wur(halb(karten[1]), 1.3); g[KANTE // 2:, KANTE:] = wur(halb(karten[2]), 1.); Image.fromarray(g).save(f'{ZIEL}/{R.name}.webp', quality=84, method=6)
r3 = lambda l: [[round(float(v), 3) for v in q] for q in l]
kopf = {'aussen': 1, 'spalten': nx, 'plan': [round(R.G.x0, 3), round(R.G.z0, 3), round(R.G.w, 3), round(R.G.h, 3)], 'flammen': r3(N.flammen), 'lampen': r3([l for l in N.lampen if l[3] >= 2] + [[*q[:4], 0] for q in R.schein]), 'dinge': [[n, *[round(float(v), 3) for v in r]] for n, *r in N.dinge], 'weg': sorted(R.weg), 'stamm': R.stamm, 'mond': None, 'hind': R.hind, 'namen': nam}
A2 = ka * 100 + ma; E = A.copy(); F = I.copy()   # schreibe() ordnet nach der Zahl am ersten Eckpunkt: Kachel * 100 + Stoff. Ecken, die zwei Kacheln teilen, werden verdoppelt
schl = F.reshape(-1).astype('i8') * 100000 + np.repeat(A2, 3); un, erst, um_ = np.unique(schl, return_index=True, return_inverse=True); alt = F.reshape(-1)[erst]; I = um_.reshape(-1, 3); P, NO, U, L = P[alt], NO[alt], U[alt], L[alt]; A = (un % 100000).astype(int)
gr, np_, nt = schreibe(f'{ZIEL}/{R.name}.kul', P, NO, U, L, A, I, kopf); print(R.name, 'Dreiecke', nt, 'Punkte', np_, 'Netz', gr // 1024, 'KB, Licht', os.path.getsize(f'{ZIEL}/{R.name}.webp') // 1024, 'KB, Kante', KANTE, 'Dichte', round(N.dichte, 1), 'px/m, Lampen', len(lampen), 'Gruppen', len(np.unique(A)), 'Zeit', zeiten, round(time.time() - t0))
