"""Macht aus einer .blend-Figur eine Datei für das Spiel: 17 Knochen, Arme nach unten, wenige Netze, klein gepackt.
Aufruf: python spielfigur.py <figur.blend> <aus.fig> [faust=r] [dreiecke=30000]
Format: 4 Bytes Länge, JSON-Kopf, danach die Zahlenfelder am Stück."""
import sys, json, struct, numpy as np, bpy
from mathutils import Vector
OPT = dict(a.split('=') for a in sys.argv[3:]); FAUST = OPT.get('faust', 'r'); SOLL = int(OPT.get('dreiecke', 30000)); S = .96
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); sk = bpy.data.objects['Skelett']
y_oben = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)   # Blender: z oben, -y vorn. Spiel: y oben, +z vorn
J = {b.name: y_oben(np.array(b.head_local)) for b in sk.data.bones}; S = S if abs(J['pelvis'][1] - .93) < .004 else round(.893 / J['pelvis'][1], 4); J = {k: v * S for k, v in J.items()}; dy = .9 - J['pelvis'][1]
for k in J: J[k] = J[k] + [0, dy, 0]
ALT = ['pelvis', 'spine_01', 'spine_03', 'neck_01', 'head', 'upperarm_r', 'lowerarm_r', 'hand_r', 'upperarm_l', 'lowerarm_l', 'hand_l', 'thigh_r', 'calf_r', 'foot_r', 'thigh_l', 'calf_l', 'foot_l']
def ziel(n):   # neuer Knochen -> alte Nummer (oder zwei mit Anteil)
    for a, b in (('spine_02', [(1, .5), (2, .5)]), ('clavicle', [(2, 1)]), ('eye', [(4, 1)]), ('ball', None)):
        if n.startswith(a): return b or [(13 if n.endswith('_r') else 16, 1)]
    if n in ALT: return [(ALT.index(n), 1)]
    if n[-2:] in ('_l', '_r'): return [(7 if n.endswith('_r') else 10, 1)]
    return [(0, 1)]
def dreh(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def um_achse(a, w): a = a / np.linalg.norm(a); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(w) * K + (1 - np.cos(w)) * K @ K
def M(R, von, nach): m = np.eye(4); m[:3, :3] = R; m[:3, 3] = nach - R @ von; return m
T = {n: np.eye(4) for n in J}; AB = np.array([0, -1., 0]); an = lambda m, p: m[:3, :3] @ p + m[:3, 3]; K17 = [J[n].copy() for n in ALT]; K17[1] = J['spine_01']; K17[2] = J['spine_03']
for s, vz in (('r', 1), ('l', -1)):
    o, e, h, mi = J['upperarm_' + s], J['lowerarm_' + s], J['hand_' + s], J['middle_01_' + s]
    A = M(dreh(e - o, AB), o, o); e1 = an(A, e); B = M(dreh(A[:3, :3] @ (h - e), AB), e1, e1) @ A; h1 = an(B, h); C = M(dreh(B[:3, :3] @ (mi - h), AB), h1, h1) @ B
    q = C[:3, :3] @ (J['index_01_' + s] - J['pinky_01_' + s]); w = np.arctan2(-q[0], q[2]); w = -np.arctan2(q[0], q[2]); R = um_achse(np.array([0, 1., 0]), w); C = M(R, h1, h1) @ C; Bh = M(um_achse(np.array([0, 1., 0]), w * .45), e1, e1) @ B
    print(s, 'Hand gedreht', round(np.degrees(w)), 'Oberarm', np.linalg.norm(e - o).round(3), 'Unterarm', np.linalg.norm(h - e).round(3))
    T['upperarm_' + s] = A; T['lowerarm_' + s] = Bh; T['hand_' + s] = C; k = 5 if s == 'r' else 8; K17[k:k + 3] = [o, e1, h1]
    faust = s in FAUST; z = np.array([0, 0, 1.])
    for i, f in enumerate(('index', 'middle', 'ring', 'pinky')):
        P = C
        for g, wi in zip('123', ((66, 88, 58) if faust else (10 + 5 * i, 16 + 5 * i, 12))):
            p = an(P, J[f'{f}_0{g}_{s}']); P = M(um_achse(z, vz * np.radians(wi)), p, p) @ P; T[f'{f}_0{g}_{s}'] = P
    P = C
    for g, (wx, wz, wy) in zip('123', (((30, 28, 60), (0, 0, 40), (0, 0, 40)) if faust else ((0, 6, 10), (0, 4, 0), (0, 4, 0)))):
        p = an(P, J[f'thumb_0{g}_{s}']); P = M(um_achse(np.array([0, 1., 0]), vz * np.radians(wy)) @ um_achse(np.array([1., 0, 0]), np.radians(wx)) @ um_achse(z, vz * np.radians(wz)), p, p) @ P; T[f'thumb_0{g}_{s}'] = P
    o, e, h, b = (J[n + '_' + s] for n in ('thigh', 'calf', 'foot', 'ball')); A = M(dreh(e - o, AB), o, o); e1 = an(A, e); B = M(dreh(A[:3, :3] @ (h - e), AB), e1, e1) @ A; h1 = an(B, h); q = b - h; C = M(um_achse(np.array([0, 1., 0]), -np.arctan2(q[0], q[2])), h, h1)
    T['thigh_' + s] = A; T['calf_' + s] = B; T['foot_' + s] = T['ball_' + s] = C; k = 11 if s == 'r' else 14; K17[k:k + 3] = [o, e1, h1]; fu = h1[1] - (h[1] - 0); print('Bein', np.linalg.norm(e - o).round(3), np.linalg.norm(h - e).round(3), 'Knöchel', h1.round(3))
    T['foot_' + s] = T['ball_' + s] = C
# ---------- Netze einsammeln ----------
FORM = {'blinzeln': ['eyeBlinkLeft', 'eyeBlinkRight'], 'kiefer': ['jawOpen'], 'laecheln': ['mouthSmileLeft', 'mouthSmileRight'], 'zorn': ['browDownLeft', 'browDownRight'], 'schreck': ['browInnerUp', 'eyeWideLeft', 'eyeWideRight']}
GRUPPE = {'Haut': 'haut', 'Augen': 'haut', 'Zaehne': 'haut', 'Zunge': 'haut', 'Brauen': 'faden', 'Wimpern': 'faden', 'Haare': 'haar', 'Bart': 'bart'}
KOPFTEIL = ['Haut', 'Augen', 'Zaehne', 'Zunge', 'Brauen', 'Wimpern', 'Haare', 'Bart']
MAL = {'Mantel': 1.6, 'Hemd': 3, 'Weste': 2.4, 'Halsbinde': 1, 'Rock': 1.6, 'Mieder': 2, 'Schuerze': 2.4, 'Schal': 1.5, 'Tuch': 2, 'Hut': 2, 'Kittel': 1.6, 'Schuhe': 1.5}; HAUTSOLL = int(OPT.get('haut', 0)); HAARSOLL = int(OPT.get('haar', 0)); netze = [o for o in bpy.data.objects if o.type == 'MESH']; dep = lambda: bpy.context.evaluated_depsgraph_get()
kleid = [o for o in netze if o.data.materials[0].name not in GRUPPE]; summe = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in kleid); gr = {}; slots = []
for o in netze:
    mat = o.data.materials[0].name.split('.')[0]; g = GRUPPE.get(mat, 'kleid'); n0 = sum(len(p.vertices) - 2 for p in o.data.polygons)
    for m in list(o.modifiers): o.modifiers.remove(m)
    if g == 'kleid':
        ziel_n = n0 * SOLL / summe if summe > SOLL else n0; ziel_n = n0 if mat in ('Hose', 'Stiefel') and not HAUTSOLL else max(ziel_n, min(n0, 700))
        if n0 > 400 and ziel_n < n0: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = ziel_n / n0; bpy.context.view_layer.update(); neu = bpy.data.meshes.new_from_object(o.evaluated_get(dep())); namen = [q.name for q in o.vertex_groups]; o.modifiers.clear(); o.data = neu
    if g == 'kleid' or not (HAUTSOLL if mat == 'Haut' else HAARSOLL if g in ('haar', 'bart') else 0): pass
    elif n0 > (z_ := HAUTSOLL if mat == 'Haut' else HAARSOLL):   # Dorfleute: Kopf und Hände sparsamer, Gesichtsformen werden danach neu übertragen
        alt = o.data.copy(); keys = {k.name: np.array([q.co for q in k.data]) for k in o.data.shape_keys.key_blocks} if o.data.shape_keys else {}; o.shape_key_clear() if keys else None
        if mat == 'Haut':
            vg = o.vertex_groups.new(name='schutz'); hz_ = sk.data.bones['head'].head_local.z
            for v in o.data.vertices: vg.add([v.index], 1 if v.co.y < sk.data.bones['head'].head_local.y - .03 and v.co.z > hz_ - .04 else .15, 'REPLACE')
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = z_ / n0
        if mat == 'Haut': d.vertex_group = 'schutz'; d.vertex_group_factor = 1; d.invert_vertex_group = True
        bpy.context.view_layer.update(); neu = bpy.data.meshes.new_from_object(o.evaluated_get(dep())); o.modifiers.clear(); o.data = neu
        if mat == 'Haut': o.vertex_groups.remove(o.vertex_groups['schutz'])
        if keys:
            from mathutils.bvhtree import BVHTree; from mathutils.interpolate import poly_3d_calc; alt.calc_loop_triangles(); tr = [tuple(t.vertices) for t in alt.loop_triangles]; b_ = keys['Basis'] if 'Basis' in keys else next(iter(keys.values())); bv = BVHTree.FromPolygons(b_.tolist(), tr); er = []
            for v in o.data.vertices: ort, _, i, _ = bv.find_nearest(v.co); er.append((tr[i], poly_3d_calc([Vector(b_[q]) for q in tr[i]], ort)))
            p0 = np.array([v.co for v in o.data.vertices]); o.shape_key_add(name='Basis')
            for k, a in keys.items():
                if k == 'Basis' or not any(k in l for l in FORM.values()): continue
                dl = a - b_; q = o.shape_key_add(name=k); q.data.foreach_set('co', (p0 + np.array([sum(dl[i] * w for i, w in zip(t, ws)) for t, ws in er])).astype('f4').reshape(-1))
    me = o.data; me.calc_loop_triangles(); nv = len(me.vertices); co = np.empty(nv * 3); me.vertices.foreach_get('co', co); p = y_oben(co.reshape(-1, 3)) * S + [0, dy, 0]
    nl = len(me.loops); ln = np.empty(nl * 3, 'f4'); me.corner_normals.foreach_get('vector', ln); ln = y_oben(ln.reshape(-1, 3)); lv = np.empty(nl, int); me.loops.foreach_get('vertex_index', lv); uv = np.empty(nl * 2, 'f4'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) * MAL.get(mat, 1)
    ao = np.ones(nv); a = me.color_attributes.get('AO')
    if a: c = np.empty(len(a.data) * 4, 'f4'); a.data.foreach_get('color', c); c = c.reshape(-1, 4)[:, 0]; ao = c if a.domain == 'POINT' else np.bincount(lv, c, nv) / np.maximum(1, np.bincount(lv, minlength=nv))
    GN = [q.name for q in o.vertex_groups]; W = np.zeros((nv, len(GN)))
    for v in me.vertices:
        for q in v.groups: W[v.index, q.group] = q.weight
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9); Tm = np.einsum('vb,bij->vij', W, np.array([T[n] for n in GN])); p2 = np.einsum('vij,vj->vi', Tm[:, :3, :3], p) + Tm[:, :3, 3]
    W17 = np.zeros((nv, 17))
    for i, n in enumerate(GN):
        for z, a_ in ziel(n): W17[:, z] += W[:, i] * a_
    Nl = np.einsum('vij,vj->vi', Tm[lv][:, :3, :3], ln); Nl /= np.maximum(np.linalg.norm(Nl, axis=1, keepdims=True), 1e-9); F = {}
    if me.shape_keys and g in ('haut', 'faden'):
        b0 = np.empty(nv * 3); me.shape_keys.reference_key.data.foreach_get('co', b0)
        for k, l in FORM.items():
            d = np.zeros(nv * 3)
            for x in l:
                if x in me.shape_keys.key_blocks: q = np.empty(nv * 3); me.shape_keys.key_blocks[x].data.foreach_get('co', q); d += q - b0
            F[k] = np.einsum('vij,vj->vi', Tm[:, :3, :3], y_oben(d.reshape(-1, 3)) * S)
    tri = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('loops', tri)
    if g == 'kleid' or g == 'haar' and False:
        if mat not in slots: slots.append(mat)
        teil = slots.index(mat)
    else: teil = KOPFTEIL.index(mat)
    # Ecken zusammenfassen: gleicher Punkt, gleiche Normale, gleiche UV
    key = np.concatenate([lv[:, None], np.round(Nl * 24).astype(int), np.round(uv * 4096).astype(int)], 1)[tri]; _, erst, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); l = tri[erst]; v = lv[l]
    d = gr.setdefault(g, {'p': [], 'n': [], 'uv': [], 'ao': [], 't': [], 'w': [], 'i': [], 'F': {k: [] for k in FORM}, 'N': 0})
    d['p'].append(p2[v]); d['n'].append(Nl[l]); d['uv'].append(uv[l]); d['ao'].append(ao[v]); d['t'].append(np.full(len(v), teil)); d['w'].append(W17[v]); d['i'].append(inv.reshape(-1) + d['N']); d['N'] += len(v); 
    for k in FORM: d['F'][k].append(F[k][v] if k in F else np.zeros((len(v), 3)))
    print(mat, g, n0, '->', len(tri) // 3)
kopf = {'s': float(S), 'dy': float(dy), 'knochen': np.round(np.array(K17), 4).tolist(), 'slots': slots, 'netze': {}}; blob = bytearray()
def feld(a):
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(a.tobytes()); return o
for g, d in gr.items():
    p = np.concatenate(d['p']); lo, hi = p.min(0), p.max(0); sp = max(hi - lo) / 65535; q = np.round((p - lo) / sp).astype('<u2'); W = np.concatenate(d['w']); order = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, order, 1); w = w / w.sum(1, keepdims=True); wi = np.round(w * 255).astype(int); wi[:, 0] += 255 - wi.sum(1)
    uv = np.concatenate(d['uv']); ul, us = uv.min(0), (np.ptp(uv, axis=0).max() or 1) / 65535; e = {'n': len(p), 'min': lo.tolist(), 'skala': float(sp), 'uvmin': ul.tolist(), 'uvskala': float(us)}
    e['p'] = feld(q); e['nor'] = feld(np.c_[np.round(np.concatenate(d['n']) * 127), np.zeros(len(p))].astype('i1')); e['uv'] = feld(np.round((uv - ul) / us).astype('<u2')); e['zus'] = feld(np.c_[np.round(np.concatenate(d['ao']).clip(0, 1) * 255), np.concatenate(d['t'])].astype('u1')); e['ki'] = feld(order.astype('u1')); e['kg'] = feld(wi.astype('u1'))
    if False: r = np.concatenate(d['r']); e['ruhe'] = 0
    i = np.concatenate(d['i']); e['in'] = len(i); e['i'] = feld(i.astype('<u4' if len(p) > 65535 else '<u2')); e['gross'] = len(p) > 65535; e['formen'] = {}
    for k in FORM:
        f = np.concatenate(d['F'][k]); nz = np.nonzero(np.abs(f).max(1) > 1e-4)[0]
        if len(nz): m = np.abs(f).max() / 32767; e['formen'][k] = {'n': len(nz), 'skala': float(m), 'i': feld(nz.astype('<u2')), 'd': feld(np.round(f[nz] / m).astype('<i2'))}
    kopf['netze'][g] = e; print(g, 'Punkte', len(p), 'Dreiecke', len(i) // 3)
h = json.dumps(kopf).encode(); h += b' ' * (-len(h) % 4); open(sys.argv[2], 'wb').write(struct.pack('<I', len(h)) + h + bytes(blob)); print(sys.argv[2], (len(h) + len(blob)) // 1024, 'KB', slots)
