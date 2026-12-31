"""Flächenbaukasten für Kulissen. Koordinaten wie im Spiel: x nach rechts, y nach oben, z nach vorn, Meter.
Jede Fläche ist ein Gitter f(u, v) und bekommt ein eigenes Rechteck in der Lichtkarte, darum gibt es keine Nähte mitten in einer Wand."""
import numpy as np, math, zlib, json, struct
M = {n: i for i, n in enumerate(['boden', 'wand', 'stein', 'rinde', 'wachs', 'holz', 'putz', 'fels', 'metall', 'tuch', 'dunkel', 'erde', 'glas', 'dach', 'sohle', 'wasser', 'erz', 'glut', 'mondglas', 'faden', 'balken', 'dielen', 'leinen', 'ton', 'herdglut', 'messing', 'leder', 'teppich', 'laub', 'harz'])}
def rausch(p, seed=0):   # weiches Rauschen aus Sinuswellen, je Punkt ein Vektor
    p = np.asarray(p, 'f8'); a = np.array([[1.7, 9.2, 4.1], [8.3, 2.8, 5.5], [3.9, 7.7, 1.3]]) + seed; r = []
    for k in range(3):
        q = p + a[k]; r.append((np.sin(q[..., 0] * 1.31 + 2.1 * np.sin(q[..., 1] * .83 + q[..., 2] * .57)) + np.sin(q[..., 1] * 1.73 + 1.7 * np.sin(q[..., 2] * 1.09 - q[..., 0] * .61)) + np.sin(q[..., 2] * 1.49 + 1.9 * np.sin(q[..., 0] * .97 + q[..., 1] * .71))) / 3)
    return np.stack(r, -1)
class Netz:
    def __init__(s): s.teile = []; s.flammen = []; s.lampen = []; s.dinge = []; s.verzug = None; s.schnitt = None; s.marke = 0   # marke 1: Trugwand, verschwindet im Spiel mit dem Mondspiegel
    def gitter(s, P, mat, uv, zu=None, rohr=None, glatt=True, licht=1.0):
        """P: (nv+1, nu+1, 3). zu: Punkt oder Richtung (('r', x, y, z)), zu dem die Fläche zeigt. rohr: Achsenpunkte (nv+1 oder nu+1), Fläche zeigt weg"""
        P = np.asarray(P, 'f8'); a = P[:-1, :-1]; b = P[:-1, 1:]; c = P[1:, 1:]; d = P[1:, :-1]; n = np.cross(c - a, d - b); m = (a + b + c + d) / 4
        if rohr is not None: ziel = 2 * m - rohr   # weg von der Achse
        elif zu is None: ziel = m + n
        elif isinstance(zu, tuple) and zu[0] == 'r': ziel = m + np.array(zu[1:], 'f8')
        else: ziel = np.broadcast_to(np.asarray(zu, 'f8'), m.shape)
        um = np.sum(n * (ziel - m)) < 0
        if um: P = P[:, ::-1]; uv = uv[:, ::-1]; n = -n[:, ::-1]
        N = np.zeros_like(P); N[:-1, :-1] += n; N[:-1, 1:] += n; N[1:, 1:] += n; N[1:, :-1] += n; l = np.linalg.norm(N, axis=-1, keepdims=True); N = N / np.maximum(l, 1e-9)
        lu = np.linalg.norm(np.diff(P, axis=1), axis=-1).sum(1).max(); lv = np.linalg.norm(np.diff(P, axis=0), axis=-1).sum(0).max()
        s.teile.append(dict(P=P, N=N, uv=np.asarray(uv, 'f8'), m=M[mat] + 100 * s.marke, lu=lu * licht, lv=lv * licht))
        if s.schnitt is not None: s.teile[-1]['weg'] = s.schnitt((P[:-1, :-1] + P[:-1, 1:] + P[1:, 1:] + P[1:, :-1]) / 4)   # Löcher: Kästchen, deren Mitte darin liegt, fallen weg
    def f(s, fn, nu, nv, mat, kachel=2., uv=None, rauh=0, **k):
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); P = np.array([[fn(a, b) for a, b in zip(x, y)] for x, y in zip(u, v)], 'f8')
        if s.verzug and mat in s.verzug[0]: P = s.verzug[1](P)   # roher Fels: alle Flächen gemeinsam verformt, darum bleiben die Kanten dicht
        if rauh: P = P + rausch(P * 1.7) * rauh + rausch(P * 5, 3) * rauh * .35
        if uv is None:
            e = np.concatenate([np.zeros((nv + 1, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=-1), 1)], 1); g = np.concatenate([np.zeros((1, nu + 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=-1), 0)], 0); UV = np.stack([e, g], -1) / kachel
        else: UV = np.array([[uv(p) for p in r] for r in P], 'f8') / kachel
        s.gitter(P, mat, UV, **k)
    def quader(s, x, y, z, a, b, c, mat, kachel=1.3, dreh=0, fase=.02, ohne='', kipp=0, licht=.6):
        """Mitte unten bei (x, y, z), Maße a (x), b (Höhe), c (z), um y gedreht. ohne: Seiten weglassen (o oben, u unten, n s w e)"""
        co, si = math.cos(dreh), math.sin(dreh); ck, sk = math.cos(kipp), math.sin(kipp); h = np.array([a, b, c]) / 2
        def welt(p): p = np.asarray(p); q = np.stack([p[..., 0] * ck - p[..., 1] * sk, p[..., 0] * sk + p[..., 1] * ck, p[..., 2]], -1); return np.stack([q[..., 0] * co + q[..., 2] * si + x, q[..., 1] + y + b / 2, -q[..., 0] * si + q[..., 2] * co + z], -1)
        f = min(fase, a / 3, b / 3, c / 3); t = np.array([-1, -1, 1, 1.]); r = np.array([0, 1, 1, 0.])
        for n, (ax, sg) in {'o': (1, 1), 'u': (1, -1), 'n': (2, -1), 's': (2, 1), 'w': (0, -1), 'e': (0, 1)}.items():
            if n in ohne: continue
            i, j = [k for k in range(3) if k != ax]; P = np.zeros((4, 4, 3)); U = np.zeros((4, 4, 2))
            for e in range(4):
                for g in range(4): P[e, g, i] = t[g] * (h[i] - f * r[g]); P[e, g, j] = t[e] * (h[j] - f * r[e]); P[e, g, ax] = sg * (h[ax] - (f if not (r[g] and r[e]) else 0)); U[e, g] = (P[e, g, i], P[e, g, j])
            # Die Kante ist um die halbe Fase eingezogen, so fängt sie Licht
            ri = np.zeros(3); ri[ax] = sg; w = welt(ri) - welt(np.zeros(3)); s.gitter(welt(P), mat, (U + [x * .37 + z * .21, y]) / kachel, zu=('r', *w), licht=licht)
    def dreh(s, x, y, z, prof, mat, n=16, kachel=1.2, vier=0, licht=.7, a0=0, a1=2 * math.pi):
        w = np.linspace(a0, a1, n + 1); r0 = max(r for r, _ in prof); L = np.concatenate([[0], np.cumsum([math.dist(p, q) for p, q in zip(prof, prof[1:])])])
        P = np.array([[(x + r * (1 + vier * math.cos(4 * a)) * math.cos(a), y + h, z + r * (1 + vier * math.cos(4 * a)) * math.sin(a)) for a in w] for r, h in prof]); U = np.array([[(a * r0 / kachel, l / kachel) for a in w] for l in L])
        ax = np.array([[(x, y + (p[1] + q[1]) / 2, z)] * n for p, q in zip(prof, prof[1:])]); s.gitter(P, mat, U, rohr=ax, licht=licht)
    def rohr(s, pt, r, mat, n=8, kachel=1., zacken=0, licht=.6, oval=1, seed=0):
        pt = [np.asarray(p, 'f8') for p in pt]; R = r if callable(r) else (lambda t: r); P = []; U = []; L = 0; q0 = np.array([.3, 1, .2]); m = len(pt)
        for i, c in enumerate(pt):
            t = pt[min(m - 1, i + 1)] - pt[max(0, i - 1)]; t = t / max(1e-9, np.linalg.norm(t)); k = q0 - t * q0.dot(t); k /= max(1e-9, np.linalg.norm(k)); w = np.cross(t, k); q0 = k; L += np.linalg.norm(c - pt[i - 1]) if i else 0; e = R(i / (m - 1))
            P.append([c + (k * math.cos(b) * oval + w * math.sin(b)) * e * (1 + zacken * math.sin(3 * b + seed + L * 1.1)) for b in np.linspace(0, 2 * math.pi, n + 1)]); U.append([(b * max(R(.3), .05) / kachel, L / kachel) for b in np.linspace(0, 2 * math.pi, n + 1)])
        ax = np.array([[(pt[i] + pt[i + 1]) / 2] * n for i in range(m - 1)]); s.gitter(np.array(P), mat, np.array(U), rohr=ax, licht=licht)
    def balken(s, p0, p1, b, h, mat='holz', seed=0, krumm=.02, licht=.8, oben=(0, 1, 0), kachel=1.6):
        """Behauener Balken von p0 nach p1, Faser läuft längs, jede Seite sitzt auf einem Brett des Stoffbilds"""
        p0, p1 = np.asarray(p0, 'f8'), np.asarray(p1, 'f8'); L = np.linalg.norm(p1 - p0); t = (p1 - p0) / L; o = np.asarray(oben, 'f8')
        if abs(t @ o) > .9: o = np.array([1., 0, 0])
        q = np.cross(t, o); q /= np.linalg.norm(q); o = np.cross(q, t); n = max(2, round(L / .45)); mitte = [p0 + (p1 - p0) * i / n + (rausch(p0 * 3 + i * .45, seed) * krumm if 0 < i < n else 0) for i in range(n + 1)]; dick = [1 + .05 * math.sin(i * 1.7 + seed * 3) for i in range(n + 1)]; f = min(b, h) * .13
        for e, (na, nb, da, db) in enumerate(((o, q, h / 2, b / 2), (-o, q, h / 2, b / 2), (q, o, b / 2, h / 2), (-q, o, b / 2, h / 2))):
            k = (seed * 3 + e) % 8 if seed == int(seed) else e; P = [[mitte[i] + na * (da - (f if j in (0, 3) else 0)) * dick[i] + nb * [-db, -db + f, db - f, db][j] * dick[i] for i in range(n + 1)] for j in range(4)]
            U = [[(L * i / n / kachel + seed * .37, (int(k) + [.08, .16, .84, .92][j]) / 8) for i in range(n + 1)] for j in range(4)]; s.gitter(np.array(P), mat, np.array(U, 'f8'), zu=('r', *na), licht=licht)
        for m_, d in ((p0, -t), (p1, t)): s.gitter(np.array([[m_ + q * a + o * c for a in (-b * .46, b * .46)] for c in (-h * .46, h * .46)]), mat, np.array([[(seed * .3 + a * .12, (2 + c * .7) / 8) for a in (0, 1)] for c in (0, 1)], 'f8'), zu=('r', *d), licht=licht)
    # ---------- Lichtkarte packen ----------
    def packe(s, K, rand=2):
        fl = sum(t['lu'] * t['lv'] for t in s.teile); d = math.sqrt(K * K * .93 / fl)
        while True:
            T = [(max(3, math.ceil(t['lu'] * d) + 1), max(3, math.ceil(t['lv'] * d) + 1), i) for i, t in enumerate(s.teile)]; T = [(w, h, i, 0) if w >= h else (h, w, i, 1) for w, h, i in T]; T.sort(key=lambda q: (-q[1], -q[0]))
            if max(q[0] for q in T) + 2 * rand > K: d *= .97; continue
            # Himmelslinie: jedes Rechteck an die tiefste passende Stelle
            linie = np.zeros(K, 'i4'); gut = True
            for w, h, i, g in T:
                W, H = w + rand, h + rand; bx, by = -1, K; x = 0
                fenster = np.lib.stride_tricks.sliding_window_view(linie[:K], W)[::2].max(1) if W <= K else np.array([K]); j = int(fenster.argmin()); bx, by = j * 2, int(fenster[j])
                if by + H > K: gut = False; break
                linie[bx:bx + W] = by + H; t = s.teile[i]; nv, nu = t['P'].shape[:2]; e = np.linspace(0, 1, nu); f = np.linspace(0, 1, nv)
                # nach echter Länge verteilen
                lu = np.linalg.norm(np.diff(t['P'], axis=1), axis=-1).mean(0); lu = np.concatenate([[0], np.cumsum(lu)]); lv = np.linalg.norm(np.diff(t['P'], axis=0), axis=-1).mean(1); lv = np.concatenate([[0], np.cumsum(lv)]); e = lu / lu[-1] if lu[-1] > 0 else e; f = lv / lv[-1] if lv[-1] > 0 else f
                E, F_ = np.meshgrid(e, f); a, b = (F_, E) if g else (E, F_)
                # erste Achse ist die lange Seite
                a, b = (E, F_) if not g else (F_, E); t['l'] = np.stack([(bx + rand / 2 + .5 + a * (w - 1)) / K, (by + rand / 2 + .5 + b * (h - 1)) / K], -1)
            if gut: s.dichte = d; return d
            d *= .965
    def alles(s):
        P, N, U, L, A, I = [], [], [], [], [], []; o = 0
        for t in s.teile:
            nv, nu = t['P'].shape[:2]; k = np.arange(nv * nu).reshape(nv, nu) + o; o += nv * nu; P.append(t['P'].reshape(-1, 3)); N.append(t['N'].reshape(-1, 3)); U.append(t['uv'].reshape(-1, 2)); L.append(t['l'].reshape(-1, 2)); A.append(np.full(nv * nu, t['m'])); a, b, c, d = k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]; q = np.stack([a, b, c, a, c, d], -1); I.append((q if t.get('weg') is None else q[~t['weg']]).reshape(-1, 3))
        P, N, U, L, A, I = map(np.concatenate, (P, N, U, L, A, I)); e1 = P[I[:, 1]] - P[I[:, 0]]; e2 = P[I[:, 2]] - P[I[:, 0]]; I = I[np.linalg.norm(np.cross(e1, e2), axis=1) > 1e-7]   # entartete Dreiecke weg
        return P, N, U, L, A, I
def schreibe(datei, P, N, U, L, A, I, kopf):
    """Nach Stoff sortiert, spaltenweise als Differenzen, mit deflate gepackt. Gegenstück: kulisse.js"""
    ord_ = np.argsort(A[I[:, 0]], kind='stable'); I = I[ord_]; m = A[I[:, 0]]; gruppen = [[int(k % 100), int(np.argmax(m == k) * 3), int((m == k).sum() * 3)] + ([int(k // 100)] if k > 99 else []) for k in np.unique(m)]
    # Punkte in der Reihenfolge ihres ersten Auftretens
    f = I.reshape(-1); _, erst = np.unique(f, return_index=True); r = f[np.sort(erst)]; neu = np.full(len(P), -1, 'i8'); neu[r] = np.arange(len(r)); I = neu[I]; P, N, U, L = P[r], N[r], U[r], L[r]
    U = U - np.floor(U.min(0)); q = [np.round(P * 1000).astype('i4')[:, k] for k in range(3)] + [np.round(N * 127).astype('i4')[:, k] for k in range(3)] + [np.round(U * 1024).astype('i4')[:, k] for k in range(2)] + [np.round(L * 65535).astype('i4')[:, k] for k in range(2)]
    def spalte(x): d = np.diff(np.concatenate([[0], x])); z = ((d << 1) ^ (d >> 31)).astype('u4'); assert z.max() < 1 << 24, z.max(); return b''.join(((z >> s) & 255).astype('u1').tobytes() for s in (0, 8, 16))
    ix = I.reshape(-1).astype('i4'); roh = b''.join(spalte(x) for x in q) + spalte(ix); c = zlib.compressobj(9, zlib.DEFLATED, -15); g = c.compress(roh) + c.flush()
    k = json.dumps({**kopf, 'n': len(P), 'i': len(ix), 'gruppen': gruppen}, separators=(',', ':')).encode(); open(datei, 'wb').write(struct.pack('<I', len(k)) + k + g); return len(g) + len(k), len(P), len(ix) // 3
