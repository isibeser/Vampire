"""Baut einen Raum des Spiels als Kulisse und rechnet sein Licht aus.
Aufruf: python kulisse.py <daten.json> <zielordner> [kante] [proben]   ->  <raum>.kul (Netz, Kerzen, Lampen) und <raum>.webp (Lichtkarte)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, math, time, importlib, subprocess, numpy as np, bpy
from mathutils import Vector, Matrix
from PIL import Image
import raumbau; from netzbau import schreibe, M
t0 = time.time(); R = raumbau.Raum(sys.argv[1]); ZIEL = sys.argv[2]; stil = R.d['stil']; KANTE = int(sys.argv[3]) if len(sys.argv) > 3 else 0; PROBEN = int(sys.argv[4]) if len(sys.argv) > 4 else 40
import stile; mod, opt = stile.fuer(R); importlib.import_module(mod).baue(R, opt); N = R.N
if not KANTE: KANTE = int(np.clip(round(math.sqrt(sum(t['lu'] * t['lv'] for t in N.teile) * opt.get('dichte', 16.5) ** 2 / .86) / 64) * 64, 640, 1408))
N.packe(KANTE); P, NO, U, L, A, I = N.alles()
FARBE = {'boden': (.20, .19, .17), 'wand': (.24, .22, .19), 'stein': (.26, .25, .23), 'rinde': (.16, .12, .08), 'wachs': (.80, .70, .52), 'holz': (.16, .10, .06), 'putz': (.30, .25, .18), 'fels': (.17, .15, .13), 'metall': (.12, .11, .10), 'tuch': (.22, .03, .04), 'dunkel': (.004, .004, .005), 'erde': (.10, .08, .06), 'glas': (.03, .04, .06), 'dach': (.10, .07, .06), 'sohle': (.13, .11, .09), 'wasser': (.02, .03, .035), 'erz': (.30, .18, .09), 'glut': (.04, .02, .02), 'mondglas': (.05, .06, .08), 'faden': (.42, .41, .38), 'balken': (.075, .042, .028), 'dielen': (.11, .085, .06), 'leinen': (.42, .37, .28), 'ton': (.17, .09, .055), 'herdglut': (.05, .02, .01), 'messing': (.25, .17, .07), 'leder': (.10, .055, .035), 'teppich': (.06, .02, .02), 'laub': (.09, .065, .04), 'harz': (.20, .05, .015), **opt.get('farben', {})}
for n_ in FARBE:
    t_ = opt.get('stoffe', {}).get(n_, opt.get('stoffe', {}).get('alle', {})).get('ton')
    if t_: FARBE[n_] = tuple(min(.8, a * b) for a, b in zip(FARBE[n_], t_))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; um = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], -1)
me = bpy.data.meshes.new('Raum'); me.from_pydata(um(P).tolist(), [], I.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); ma = A[I[:, 0]] % 100; vor = sorted(set(ma.tolist())); nam = {v: k for k, v in M.items()}; me.polygons.foreach_set('material_index', [vor.index(int(q)) for q in ma])
bild = bpy.data.images.new('Licht', KANTE, KANTE, float_buffer=True)
def stoff(n, f):
    m = bpy.data.materials.new(n); m.use_nodes = True; k = m.node_tree.nodes; k.clear(); b = k.new('ShaderNodeBsdfTransparent' if n == 'mondglas' else 'ShaderNodeBsdfDiffuse'); b.inputs[0].default_value = (1, 1, 1, 1) if n == 'mondglas' else (*f, 1); z = k.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(b.outputs[0], z.inputs[0]); t = k.new('ShaderNodeTexImage'); t.image = bild; k.active = t; t.select = True; return m
for q in vor: me.materials.append(stoff(nam[q], FARBE[nam[q]]))
uv = me.uv_layers.new(name='Licht'); uv.data.foreach_set('uv', L[I.reshape(-1)].astype('f4').reshape(-1)); me.update(); me.normals_split_custom_set_from_vertices(um(NO).tolist()); o = bpy.data.objects.new('Raum', me); col.objects.link(o)
# fertige Modelle werfen Schatten und helfen beim Zurückwerfen
VORL = '/home/user/werk/kul/dinge/'
netze = {}
for n, x, y, z, w, s in N.dinge:
    if n not in netze:
        with bpy.data.libraries.load(VORL + n + '.blend') as (von, zu): zu.meshes = [von.meshes[0]]
        netze[n] = zu.meshes[0]; netze[n].materials.clear(); netze[n].materials.append(stoff(n, {'leuchter': (.25, .16, .06), 'brocken': (.15, .14, .13)}.get(n, (.3, .28, .25))))
    k = bpy.data.objects.new(n, netze[n]); col.objects.link(k); k.matrix_world = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(w, 4, 'Z') @ Matrix.Scale(s, 4); k.visible_shadow = n != 'leuchter'
# Äste, die nur Schatten werfen: das Netz dazu baut erst das Spiel (Krone)
for pt, dick in getattr(R, 'schatten', []):
    ku = bpy.data.curves.new('Ast', 'CURVE'); ku.dimensions = '3D'; ku.bevel_depth = dick; sp = ku.splines.new('POLY'); sp.points.add(len(pt) - 1)
    for k, (x, y, z) in enumerate(pt): sp.points[k].co = (x, -z, y, 1); sp.points[k].radius = 1 - .8 * k / (len(pt) - 1)
    q = bpy.data.objects.new('Ast', ku); col.objects.link(q); q.visible_diffuse = False
# Licht
LF = [(1, .54, .24), (.55, .72, 1), (1, .30, .12), (.45, .75, 1)]
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*opt.get('himmel', (.10, .16, .28)), 1); w.node_tree.nodes['Background'].inputs[1].default_value = opt.get('himmel_kraft', .35)
def lampe(art, p, e, f, nach=None, groesse=1, rad=.07):
    l = bpy.data.lights.new('l', art); l.energy = e; l.color = f; q = bpy.data.objects.new('l', l); col.objects.link(q); q.location = (p[0], -p[2], p[1])
    if art == 'POINT': l.shadow_soft_size = rad
    if art == 'SUN': l.angle = .012
    if art == 'AREA': l.size = groesse
    if nach is not None: q.rotation_euler = (Vector((nach[0], -nach[2], nach[1])) - q.location).to_track_quat('-Z', 'Y').to_euler()
for x, y, z, e, f in N.lampen: lampe('POINT', (x, y, z), e, LF[f])
S = getattr(R, 'S', 3.)
for i, j, a, b in R.rechtecke(lambda f, *_: f != 0):
    for k in range(max(1, round(a / 3))):
        for q in range(max(1, round(b / 3))): lampe('AREA', (R.X(i) - 1.1 + (k + .5) * a * 2.2 / max(1, round(a / 3)), S + .9, R.Z(j) - 1.1 + (q + .5) * b * 2.2 / max(1, round(b / 3))), .62 * 2.2 * 2.2 * a * b / max(1, round(a / 3)) / max(1, round(b / 3)) * R.kalt * opt.get('nacht', 1.5), opt.get('nachtfarbe', (.42, .58, 1)), groesse=min(4, 1.2 * min(a, b)))
mf = opt.get('mondfarbe', (1, 1, 1)); mr = None
if R.mond and R.mond.get('loch'):
    f = R.mond; mr = np.array(f['r'], 'f8'); mr /= np.linalg.norm(mr); f['r'] = [round(float(v), 4) for v in mr]; lampe('SUN', (0, 9, 0), 9 * opt.get('mondkraft', 1), tuple(a * b for a, b in zip((.55, .72, 1), mf)), nach=(-mr[0], 9 - mr[1], -mr[2])); lampe('AREA', (f['x'], f['y'] - .2, f['z']), 90 * opt.get('mondkraft', 1), tuple(a * b for a, b in zip((.50, .68, 1), mf)), nach=(f['x'], 0, f['z']), groesse=f['r0'] * 1.6)
elif R.mond:
    f = R.mond; tx, tz = f['nz'], f['nx']; mr = np.array([-f['nx'], 0, -f['nz']]) * 1.0 + np.array([tx, 0, tz]) * .13; tiefe = (R.z1 - R.z0) if f['nz'] else (R.x1 - R.x0); mr[1] = max(.75, f['k'] / max(3.2, tiefe * .55)); mr /= np.linalg.norm(mr); f['r'] = [round(float(v), 4) for v in mr]
    lampe('SUN', (0, 9, 0), 7 * opt.get('mondkraft', 1), tuple(a * b for a, b in zip((.55, .72, 1), mf)), nach=(-mr[0], 9 - mr[1], -mr[2]))
    for v in f['v']: p = (f['x'] + tx * v + f['nx'] * .4, (f['u'] + f['k'] + f['h']) / 2, f['z'] + tz * v + f['nz'] * .4); lampe('AREA', p, 60 * f['b'] / .95 * opt.get('mondkraft', 1), tuple(a * b for a, b in zip((.50, .68, 1), mf)), nach=(p[0] + f['nx'] * 5, .5, p[2] + f['nz'] * 5), groesse=1.4 * f['b'])
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = PROBEN; c.max_bounces = 5; c.sample_clamp_indirect = 1.5; c.caustics_reflective = c.caustics_refractive = False; c.use_denoising = False; sc.render.bake.margin = 3; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('KERNE', '4'))
bpy.context.view_layer.objects.active = o; o.select_set(True); t1 = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); t2 = time.time()
a = np.empty(KANTE * KANTE * 4, 'f4'); bild.pixels.foreach_get(a); a = a.reshape(KANTE, KANTE, 4)
# entrauschen: Karte als leuchtende Tafel abfotografieren
sys.path.insert(0, os.path.dirname(__file__)); from entrauschen import glatt; g = glatt(a[..., :3], ZIEL + '/_' + R.name)
os.makedirs(ZIEL, exist_ok=True); b = (np.clip(np.cbrt(np.maximum(g, 0) * 1.0 / 7.8), 0, 1) * 255 + .5).astype('u1'); Image.fromarray(b).save(f'{ZIEL}/{R.name}.webp', quality=88, method=6)
kopf = {'flammen': [[round(float(v), 3) for v in f] for f in N.flammen], 'lampen': [[round(float(v), 3) for v in l] for l in N.lampen if l[1] > -4], 'dinge': [[n, *[round(float(v), 3) for v in r]] for n, *r in N.dinge], 'weg': sorted(R.weg), 'mond': R.mond, 'hind': R.hind, 'S': S, 'namen': nam, **({'mondfarbe': list(mf)} if 'mondfarbe' in opt else {}), **({'stoffe': opt['stoffe']} if 'stoffe' in opt else {}), **R.d.get('extra', {}), **getattr(R, 'kopf', {})}
gr, np_, nt = schreibe(f'{ZIEL}/{R.name}.kul', P, NO, U, L, A, I, kopf); print(R.name, 'Dreiecke', nt, 'Netz', gr // 1024, 'KB, Licht', os.path.getsize(f'{ZIEL}/{R.name}.webp') // 1024, 'KB, Dichte', round(N.dichte, 1), 'px/m, Lampen', len(N.lampen), 'Zeit', round(t1 - t0), round(t2 - t1), round(time.time() - t2))
