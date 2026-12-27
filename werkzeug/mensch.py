"""Liest die freien (CC0) MakeHuman-Daten und setzt daraus Menschen zusammen. Nur Daten, kein fremder Code."""
import gzip, json, os, numpy as np
A = '/home/user/ffunch/vrm-avatar-maker/web/assets/'
ZIELE = '/home/user/makehumancommunity/mpfb2/src/mpfb/data/targets/'
ART = {'f': '<f4', 'I': '<u4', 'h': '<i2', 'H': '<u2'}

def lade(name, datei=None, layout=None):
    info = json.load(open(A + name + '.json')); roh = gzip.open(A + (datei or name + '.bin') + '.gz').read(); out = {}
    for k, l in (layout or info['layout']).items():
        o, n, art = l[:3]; f = l[3] if len(l) > 3 else None; b = np.frombuffer(roh, 'u1', n * (4 if art in 'fI' else 2), o)
        if f == 'planes': b = np.stack([b[:n], b[n:]], 1).reshape(-1)
        elif f == 'xyz':
            t = n // 3; lo = b[:n].reshape(3, t).T.reshape(-1); hi = b[n:].reshape(3, t).T.reshape(-1); b = np.stack([lo, hi], 1).reshape(-1)
        out[k] = np.frombuffer(b.tobytes(), ART[art]).copy()
    return info, out

class Mensch:
    def __init__(s, koerper, gesicht=None):
        bi, b = lade('base'); s.N = bi['vertexCount']; s.p = b['positions'].reshape(-1, 3).astype('f8'); s.quelle = b['source']; s.uv = b['uv'].reshape(-1, 2); s.idx = b['indices'].reshape(-1, 3)
        s.rig, sk = lade('rig', 'skin.bin'); s.j = sk['joints'].reshape(-1, 4).astype(int); s.w = sk['weights'].reshape(-1, 4).astype('f8')
        s.makro(koerper)
        for k, v in (gesicht or {}).items(): s.ziel(k, v)
        s.kopf(koerper.get('kopf', 1)); s.formen()
    def sparsam(s, d, name): return np.cumsum(d[name + ':g'].astype(int)) - 1, d[name + ':d'].reshape(-1, 3).astype('f8')
    def makro(s, k):
        info, d = lade('macros'); mehr = info.get('more')
        def teile(name):
            v = k[name]; r = []
            for p in info['macro']['macrotargets'][name]['parts']:
                if p['lowest'] < v < p['highest']:
                    q = (v - p['lowest']) / (p['highest'] - p['lowest']); r += [(p['low'], 1 - q)] if p['low'] else []; r += [(p['high'], q)] if p['high'] else []
            return r
        c = {n: teile(n) for n in ('gender', 'age', 'muscle', 'weight')}; st = []
        for r, rw in k['race'].items(): st += [(f'{r}-{g}-{a}', rw * gw * aw) for a, aw in c['age'] for g, gw in c['gender']]
        st += [(f'universal-{g}-{a}-{m}-{w}', gw * aw * mw * ww) for g, gw in c['gender'] for a, aw in c['age'] for m, mw in c['muscle'] for w, ww in c['weight']]
        rest = None
        for n, w in st:
            if w < .005: continue
            q = d
            if n + ':g' not in d:
                if rest is None: rest = lade('macros', mehr['file'], mehr['layout'])[1]
                q = rest
            if n + ':g' in q: i, v = s.sparsam(q, n); s.p[i] += v * w * info['quant']
    def ziel(s, name, v):
        """name wie 'nose/nose-hump' oder 'eyes/*-eye-scale'; negativ nimmt die Gegenform"""
        if not v: return
        o, n = name.split('/')
        for m in ([n.replace('*', 'l'), n.replace('*', 'r')] if '*' in n else [n]):
            f = None
            for e in (('-incr', '-up', '-in', '-forward', '-convex', '') if v > 0 else ('-decr', '-down', '-out', '-backward', '-concave')):
                if os.path.exists(ZIELE + f'{o}/{m}{e}.target.gz'): f = ZIELE + f'{o}/{m}{e}.target.gz'; break
            if not f: raise KeyError(name)
            for z in gzip.open(f, 'rt'):
                t = z.split()
                if len(t) == 4 and t[0] != '#': s.p[int(t[0])] += np.array([float(q) for q in t[1:]]) * abs(v)
    def kopf(s, f):
        """Kopf etwas größer, weich in den Hals übergehend (gezeichneter Stil statt Passfoto)"""
        nr = {b['name']: i for i, b in enumerate(s.rig['bones'])}; g = np.zeros(s.N)
        for k in range(4): g += s.w[:, k] * np.isin(s.j[:, k], [nr['head'], nr['eye_l'], nr['eye_r']])
        o = s.p[s.rig['cubes']['joint-neck']].mean(0) if 'joint-neck' in s.rig['cubes'] else s.p[g > .5].mean(0); y = s.p[:, 1]
        for n, q in s.rig['cubes'].items():
            if s.p[q, 1].mean() > o[1] + .4 and abs(s.p[q, 0].mean()) < 1: g[q] = 1
        g[(g < .01) & (y > o[1] + .6) & (np.abs(s.p[:, 0]) < 1.4)] = 1; s.p = o + (s.p - o) * (1 + (f - 1) * g[:, None])
    def formen(s):
        info, d = lade('faces'); s.form = {}
        for n in info['targets']: i, v = s.sparsam(d, n); a = np.zeros((s.N, 3)); a[i] = v * info['quant']; s.form[n] = a
    def knochen(s):
        def pt(e): return s.p[s.rig['cubes'][e['cube']] if 'cube' in e else e['mean']].mean(0)
        return [(b['name'], b['parent'], pt(b['head']), pt(b['tail'])) for b in s.rig['bones']]
    def sache(s, name):
        """Kleidung, Haare, Augen: an diesen Körper angepasst. Punkte sind die Quellpunkte, UV je Ecke."""
        info, d = lade('items/' + name); refs = d['refs'].reshape(-1, 3).astype(int); w = d['weights'].reshape(-1, 3).astype('f8'); o = d['offsets'].reshape(-1, 3).astype('f8'); sc = info['scale']
        f = np.array([abs(s.p[sc[a][0], k] - s.p[sc[a][1], k]) / sc[a][2] if a in sc else 1 for k, a in enumerate('xyz')]); mix = lambda q: np.einsum('vr,vrk->vk', w, q[refs])
        n = len(refs); W = np.zeros((n, len(s.rig['bones'])))
        for r in range(3):
            for k in range(4): np.add.at(W, (np.arange(n), s.j[refs[:, r], k]), s.w[refs[:, r], k] * w[:, r])
        W = np.maximum(W, 0); W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
        idx = d['indices'].reshape(-1, 3).astype(int); return {'p': mix(s.p) + o * f, 'tri': d['source'].astype(int)[idx], 'uv': d['uv'].reshape(-1, 2)[idx], 'W': W, 'form': {k: mix(v) for k, v in s.form.items()}, 'weg': d['delete'].astype(int), 'bild': A + 'textures/' + info['texture'] if info.get('texture') else None, 'schnitt': info.get('cutout')}
    def koerper(s, weg=()):
        t = s.quelle.astype(int)[s.idx]; h = np.zeros(s.N, bool); h[list(weg)] = 1; ok = ~h[t].any(1); W = np.zeros((s.N, len(s.rig['bones'])))
        for k in range(4): np.add.at(W, (np.arange(s.N), s.j[:, k]), s.w[:, k])
        return {'p': s.p.copy(), 'tri': t[ok], 'uv': s.uv[s.idx][ok], 'W': W, 'form': s.form}
