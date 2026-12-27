"""Macht aus CC0-Modellen (Poly Haven, OpenGameArt über github.com/zuujis-cc0) kleine Netze für bewegliche Dinge und Waffen.
Aufruf: NS=<spielordner> python fundstuecke.py [name ...]   Quelle: /home/user/werk/kul/roh. Ergebnis: kulissen/ding_<name>.kul mit teile:{name:[start,anzahl]} und Bilder <name>_dif/_nor/_arm.webp"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from PIL import Image
from netzbau import schreibe
R = '/home/user/werk/kul/roh/'; Z = os.environ.get('NS', '/home/user/werk/nachtsiegel') + '/spiel/kulissen/'
def lade(f): bpy.ops.wm.read_factory_settings(use_empty=True); (bpy.ops.import_scene.gltf if f.endswith('gltf') else bpy.ops.import_scene.fbx if f.endswith('fbx') else bpy.ops.wm.open_mainfile)(filepath=R + f); return {o.name: o for o in bpy.data.objects if o.type == 'MESH'}
def verein(l):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active = l[0]
    if len(l) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); return o
def duenn(o, ziel):
    me = o.data; me.calc_loop_triangles(); t = len(me.loop_triangles)
    if t <= ziel: return
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0003); bm.to_mesh(me); bm.free(); q = o.modifiers.new('d', 'DECIMATE'); q.ratio = ziel / t; bpy.context.view_layer.update(); neu = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = neu
def werte(o, M):
    """Punkte im Spielraum: M bildet Blender (z oben) auf Spiel (y oben) ab"""
    me = o.data; me.calc_loop_triangles(); nl = len(me.loops); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); n = np.empty(nl * 3, 'f4'); me.corner_normals.foreach_get('vector', n); n = n.reshape(-1, 3); lv = np.empty(nl, int); me.loops.foreach_get('vertex_index', lv); uv = np.zeros(nl * 2, 'f4')
    if me.uv_layers: me.uv_layers[0].data.foreach_get('uv', uv)
    uv = uv.reshape(-1, 2) * [1, -1] + [0, 1]; tri = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('loops', tri); M = np.array(M); A = M[:3, :3]; P = co[lv] @ A.T + M[:3, 3]; N = n @ np.linalg.inv(A); N /= np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True))
    if np.linalg.det(A) < 0: tri = tri.reshape(-1, 3)[:, ::-1].reshape(-1)
    k = np.concatenate([np.round(P * 5000), np.round(N * 30), np.round(uv * 4096)], 1).astype(int)[tri]; _, e, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); l = tri[e]; return P[l], N[l], uv[l], inv.reshape(-1, 3)
YZ = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))   # Blender -> Spiel
def raus(n, teile, tex, gr=512, qual=84, verschieb=None):
    """teile: {name: (P,N,U,I)}"""
    P, N, U, A, I = [], [], [], [], []; o = 0
    for k, (p, q, u, i) in enumerate(teile.values()): P.append(p); N.append(q); U.append(u); A.append(np.full(len(p), k)); I.append(i + o); o += len(p)
    P, N, U, A, I = map(np.concatenate, (P, N, U, A, I)); r = schreibe(f'{Z}ding_{n}.kul', P.astype('f8'), N, U, np.zeros((len(P), 2)), A, I, {'teile': list(teile)}); print(n, r, P.min(0).round(2), P.max(0).round(2))
    if tex:
        for a, q in (('dif', qual), ('nor', qual + 4), ('arm', qual - 4)): im = Image.open(R + tex[a]).convert('RGB').resize((gr, gr), Image.LANCZOS); im.save(f'{Z}{n}_{a}.webp', quality=q)
def ph(o, n=None): n = n or o.split('/')[0]; return {'dif': f'{o}/textures/{n}_diff_1k.jpg', 'nor': f'{o}/textures/{n}_nor_gl_1k.jpg', 'arm': f'{o}/textures/{n}_arm_1k.jpg'}
def truhe():
    l = lade('treasure_chest/1k/treasure_chest_1k.gltf'); s = 1.2; d = verein([l['treasure_chest_lid'], l['treasure_chest_lock']]); u = verein([l[k] for k in l if k not in ('treasure_chest_lid', 'treasure_chest_lock')]); duenn(d, 4200); duenn(u, 5200)
    S = Matrix.Scale(s, 4); g = Matrix.Translation((0, -.42, .26))   # Angel hinten an der Oberkante
    raus('truhe', {'unten': werte(u, S @ YZ), 'deckel': werte(d, S @ g @ YZ)}, ph('treasure_chest/1k', 'treasure_chest'), qual=82)
def fass(): l = lade('wine_barrel_01/1k/wine_barrel_01_1k.gltf'); o = verein(list(l.values())); duenn(o, 2600); raus('fass', {'fass': werte(o, Matrix.Scale(1.12, 4) @ YZ)}, ph('wine_barrel_01/1k', 'wine_barrel_01'))
def tuer(): l = lade('large_castle_door/large_castle_door_1k.gltf'); o = verein(list(l.values())); duenn(o, 6500); raus('tuer', {'tuer': werte(o, Matrix.Diagonal((.95, .985, .95, 1)) @ YZ)}, ph('large_castle_door'))
def spiegel():   # Rahmen 0.49 x 0.74 auf 1.3 x 1.8, Mitte bei 1.35
    l = lade('ornate_mirror_01/1k/ornate_mirror_01_1k.gltf'); o = verein(list(l.values())); duenn(o, 6000); P = np.array([v.co for v in o.data.vertices]); lo, hi = P.min(0), P.max(0); M = Matrix.Translation((0, 1.35, 0)) @ Matrix.Diagonal((1.35 / (hi[0] - lo[0]), 1.85 / (hi[2] - lo[2]), 2.4, 1)) @ Matrix.Translation((0, -(lo[2] + hi[2]) / 2, 0)) @ YZ; raus('spiegel', {'spiegel': werte(o, M)}, ph('ornate_mirror_01/1k', 'ornate_mirror_01'))
def schwert():   # Griff im Ursprung, Klinge nach +z
    l = lade('antique_estoc/1k/antique_estoc_1k.gltf'); o = verein(list(l.values())); P = np.array([v.co for v in o.data.vertices]); print('schwert', P.min(0), P.max(0)); duenn(o, 3000); np.save('/tmp/w/schwert.npy', P); raus('schwert', {'schwert': werte(o, SCHWERT)}, ph('antique_estoc/1k', 'antique_estoc'))
def schild():
    import json
    l = lade('kite_shield/1k/kite_shield_1k.gltf'); k = verein([l['kite_shield_body']]); m = verein([l[q] for q in l if q != 'kite_shield_body']); duenn(k, 1500); duenn(m, 2600)
    # beide Bilder nebeneinander in eines: links Schild, rechts Beschläge
    T = {a: Image.new('RGB', (1024, 512)) for a in ('dif', 'nor', 'arm')}
    for a in T:
        for i, q in enumerate(('body', 'clamps_trim')): T[a].paste(Image.open(R + f'kite_shield/1k/textures/kite_shield_{q}_{dict(dif="diff", nor="nor_gl", arm="arm")[a]}_1k.jpg').convert('RGB').resize((512, 512), Image.LANCZOS), (512 * i, 0))
        T[a].save(f'{Z}schild_{a}.webp', quality=82)
    P = np.array([v.co for v in k.data.vertices]); print('schild', P.min(0), P.max(0)); a = werte(k, SCHILD); b = werte(m, SCHILD); fr = lambda u, i: np.c_[(u[:, 0] - np.floor(u[:, 0])) * .5 + .5 * i, u[:, 1] - np.floor(u[:, 1])]
    raus('schild', {'schild': (np.r_[a[0], b[0]], np.r_[a[1], b[1]], np.r_[fr(a[2], 0), fr(b[2], 1)], np.r_[a[3], b[3] + len(a[0])])}, None)
SCHWERT = Matrix.Scale(.86, 4) @ Matrix(((0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 1, -.055), (0, 0, 0, 1))); SCHILD = Matrix.Translation((.02, -.02, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Y") @ Matrix.Scale(.8, 4) @ YZ
if __name__ == '__main__': [globals()[n]() for n in (sys.argv[1:] or ['truhe', 'fass', 'tuer', 'spiegel', 'schwert', 'schild'])]
