"""Das Innere der Eiche: Rindenwände und eine Kuppel aus einer einzigen Verzerrung, Laubboden, verdrehte Wurzelsäulen, ein Astloch voll Mondlicht,
Kerzen der Beterinnen und Tropfen aus leuchtendem Harz. Der Grundriss ist der aus karten.js, das Herz unter dem Harz schlägt weiter (kPuls)."""
import math, numpy as np
from raumbau import *
import moebel
def feld(P):   # überall dasselbe Feld, darum reißt keine Ecke auf
    P = np.asarray(P, 'f8'); y = P[..., 1:2]; h = np.clip(y / 1.6, 0, 1); Pf = P * np.array([1, .16, 1]); d = rausch(P * .8, 1) * (.07 + .13 * h) + rausch(Pf * 3.6, 5) * (.035 + .06 * h) + rausch(Pf * 9, 2) * .018; d[..., 1:2] *= np.where(y < .08, .12, .5); return P + d
def baue(R, o):
    N, zu, d = R.N, R.zuf, R.d; x0, x1, z0, z1 = R.x0, R.x1, R.z0, R.z1; LX, LZ = x1 - x0, z1 - z0; hoch = d.get('hoch') or 6; S = R.S = 3.5; apex = min(hoch + .6, S + min(LX, LZ) * .36 + .3)
    hz = [(R.X(i), R.Z(j)) for j in range(R.h) for i in range(R.w) if R.karte[j][i] == 'h']; hm = np.mean(hz, 0) if hz else None
    def H(x, z): a, b = min(1, abs(x - (x0 + x1) / 2) / (LX / 2)), min(1, abs(z - (z0 + z1) / 2) / (LZ / 2)); return S + (apex - S) * math.sqrt(max(0, 1 - max(a, b) ** 2.2)) * (1 - .15 * a * b)
    R.H = H; alt = N.gitter
    def krumm(P, mat, uv, zu=None, rohr=None, **k): return alt(feld(P), mat, uv, zu=zu, rohr=rohr, **k)
    # Boden: Laub, Harz über dem Herzen, Abgründe
    N.gitter = krumm; tief = lambda f: f in (LOCH, UNS); harz_ = lambda i, j: R.karte[j][i] == 'h'
    R.boden('laub', kachel=2.6, rauh=0, je=6, wahl=lambda f, i, j: f != 0 and not tief(f) and not harz_(i, j)); R.boden('harz', kachel=2.4, rauh=0, je=5, wahl=lambda f, i, j: f != 0 and not tief(f) and harz_(i, j)) if hz else None
    for w in R.zuege(tief, lambda f: not tief(f)): N.f(lambda u, v: R.ort(w, u * w['L'], -6 + v * 6.0, 0), max(4, round(w['L'] / .37)), 12, 'rinde', uv=lambda p: (p[0] + p[2], p[1]), kachel=1.6, zu=('r', w['nx'], 0, w['nz']), licht=.6)
    # Wände: Türen, Astloch
    zuege = R.zuege(); kand = []
    for w in zuege:
        w['offen'] = []
        for t in R.tueren:
            q = (t['x'] - w['x']) * w['dx'] + (t['z'] - w['z']) * w['dz']; ab = abs((t['x'] - w['x']) * w['nx'] + (t['z'] - w['z']) * w['nz'])
            if ab < .3 and 0 < q < w['L']: w['offen'].append(dict(q=q, b=.95, u=0, k=1.9, h=1.05, t=1.5, hinten='dunkel'))
        if w['aussen'] and w['L'] > 4:
            for q in np.arange(2.2, w['L'] - 2, 1.1):
                p = R.ort(w, q, 0, 0); i, j = R.ij(p[0] + w['nx'] * .5, p[2] + w['nz'] * .5)
                if all(abs(e['q'] - q) > 2.6 for e in w['offen']): kand.append(({(0, 1): 0, (1, 0): 1, (-1, 0): 1, (0, -1): 3}[(w['nx'], w['nz'])] + abs(q - w['L'] / 2) * .08, w, q, p))
    if kand and o.get('mond', True):
        _, w, q, p, = min(kand, key=lambda k: k[0]); b, u, k, h = .85, 1.35, 2.15, 1.0; w['offen'].append(dict(q=q, b=b, u=u, k=k, h=h, t=.8, mond=1)); R.mond = dict(x=p[0], z=p[2], nx=w['nx'], nz=w['nz'], b=b, u=u, k=k, h=h, v=[0]); R.kopf = {'stab': 0, 'tief': 1.2}
    for w in zuege: R.wand(w, H, w['offen'], mat='rinde', kachel=1.7, rauh=0, fein=Q / 7, laibung='rinde', rahmen='rinde')
    # Kuppel
    lm = o.get('loch'); offen_ = lambda i, j: lm and abs(i - lm[0]) <= 1 and abs(j - lm[1]) <= 1
    if lm:   # Loch in der Kuppel, darüber ein Stück hohler Stamm. Der Mond fällt fast senkrecht bis auf den Boden
        sx, sz, r0, m0 = R.X(lm[0]), R.Z(lm[1]), 2.1, Q * 1.5; yh = H(sx, sz)
        def ring(u, v): a = u * 2 * math.pi; m = m0 / max(abs(math.cos(a)), abs(math.sin(a))); r = r0 * (1 + .10 * math.sin(a * 3 + 1) + .06 * math.sin(a * 7)); r += (m - r) * v; x, z = sx + r * math.cos(a), sz + r * math.sin(a); return (x, H(x, z), z)
        N.f(ring, 48, 7, 'rinde', uv=lambda p: (p[0], p[2]), kachel=1.9, zu=('r', 0, -1, 0), licht=.7)
        P = np.array([[(lambda q: (sx + (q[0] - sx) * (1 + .12 * v), q[1] + 3 * v, sz + (q[2] - sz) * (1 + .12 * v)))(ring(u, 0)) for u in np.linspace(0, 1, 49)] for v in np.linspace(0, 1, 9)]); N.gitter(P, 'rinde', np.array([[(u * 7.7, v * 1.8) for u in np.linspace(0, 1, 49)] for v in np.linspace(0, 1, 9)]), rohr=np.array([[(2 * p[0] - sx, p[1], 2 * p[2] - sz) for p in (r_[:-1] + r_[1:]) / 2] for r_ in (P[:-1] + P[1:]) / 2]), licht=.6)
        N.f(lambda u, v: (sx - 3 + 6 * u, yh + 2.9, sz - 3 + 6 * v), 2, 2, 'mondglas', zu=('r', 0, -1, 0), licht=.05); R.mond = dict(loch=1, x=sx, z=sz, r0=r0, y=yh, r=[.13, 1, -.17], gitter=0, strahl=.42)
    for i, j, a, b in R.rechtecke(lambda f, i, j: f != 0 and not offen_(i, j)):
        x, z = R.X(i) - Q / 2, R.Z(j) - Q / 2; N.f(lambda u, v: (x + u * a * Q, H(x + u * a * Q, z + v * b * Q), z + v * b * Q), a * 7, b * 7, 'rinde', uv=lambda p: (p[0], p[2]), kachel=1.9, zu=('r', 0, -1, 0), licht=.7)
    N.gitter = alt
    # Wurzelsäulen
    for q in [q for q in R.dinge if q['art'] == 'saeule']:
        x, z = q['x'], q['z']; T = H(x, z) + .2
        for s in range(4):
            a0 = s * 1.571 + zu.uniform(-.3, .3); R.wurzel([(x + math.cos(a0 + t * 3.1) * (.36 - .14 * t + .5 * max(0, t - .75)), -.15 + (T + .1) * t, z + math.sin(a0 + t * 3.1) * (.36 - .14 * t + .5 * max(0, t - .75))) for t in np.linspace(0, 1, 8)], lambda u: .27 - .06 * u + .16 * (1 - u) ** 7, 10, 4, s * 2.1)
        for s in range(7):
            a = s * .9 + zu.uniform(-.3, .3); l = zu.uniform(1.0, 1.7); k = zu.uniform(-.35, .35); c, e = math.cos(a), math.sin(a); R.wurzel([(x + c * .2, .95, z + e * .2), (x + c * .55, .32, z + e * .55), (x + c * l * .75 - e * k, .05, z + e * l * .75 + c * k), (x + c * l - e * k * .5, -.12, z + e * l + c * k * .5)], lambda u: .17 * (1 - u) + .03, 8, 5, s)
    R.weg.add('saeule'); ruhe = []
    for q in R.dinge:
        if q['art'] == 'leuchter': R.weg.add('leuchter'); N.dinge.append(['leuchter', q['x'], 0, q['z'], zu.random() * 6, 1.62]); N.lampen.append([q['x'], 1.52, q['z'], 130, 0]); ruhe.append((q['x'], q['z']))
    # Wurzeln an Wänden und Kuppel
    n = 0
    for w in zuege:
        for t in np.arange(.5, w['L'] - .3, .95):
            t += zu.uniform(-.25, .25); n += 1
            if any(abs(e['q'] - t) < e['b'] + .30 for e in w['offen']): continue
            p = R.ort(w, t, 0, .5); i, j = R.ij(p[0], p[2])
            if tief(R.F(i, j)): continue
            T = H(*[R.ort(w, t, 0, 0)[k] for k in (0, 2)]); s = zu.uniform(-.55, .55); g = zu.uniform(.08, .20); dick = zu.random() < .35 and not R.ding_nah(p[0], p[2], 1.2)
            if any(abs(e['q'] - t - s) < e['b'] + .3 for e in w['offen']): s = 0
            c = np.array([(x0 + x1) / 2, 0, (z0 + z1) / 2]); e = np.array(R.ort(w, t, 0, 0)); r_ = c - e; r_ /= np.linalg.norm(r_); l = zu.uniform(.8, 2.6)
            ob = [tuple((lambda q_: (q_[0], H(q_[0], q_[2]) - .04, q_[2]))(e + r_ * l * f)) for f in (1, .55, .2)]
            R.wurzel([*ob, R.ort(w, t, T * .92, .05), R.ort(w, t + s * .2, T * .62, .10), R.ort(w, t + s * .6, T * .3, .08), R.ort(w, t + s, .22, .14), R.ort(w, t + s * 1.1, .02, .42 + .5 * dick), R.ort(w, t + s * 1.2, -.12, .7 + .8 * dick)], lambda u, g=g * (1.3 if dick else 1): g * (.35 + .65 * min(1, u * 2.2)) * (1 if u < .8 else 1 - .75 * (u - .8) / .2), 8, 4, n)
    for w in zuege:   # Kranz aus Wurzeln, wo die Wand in die Kuppel übergeht
        for k in range(2): R.wurzel([R.ort(w, q_, H(*[R.ort(w, q_, 0, 0)[e] for e in (0, 2)]) + zu.uniform(-.22, .16), .06 + .08 * k) for q_ in np.linspace(-.1, w['L'] + .1, max(4, round(w['L'] / 1.3)))], lambda u: .13 + .04 * math.sin(u * 19), 8, 3, 50 + k)
    # Ring aus Wurzeln um das Harz
    if hz:
        ax, az = max(abs(q[0] - hm[0]) for q in hz) + Q / 2, max(abs(q[1] - hm[1]) for q in hz) + Q / 2
        def ring(a, v): c, s = math.cos(a), math.sin(a); e = (abs(c) ** 12 + abs(s) ** 12) ** (-1 / 12); return hm[0] + c * (ax * e + v), hm[1] + s * (az * e + v)
        for s in range(30):
            a0, l, v, g = s * 6.283 / 30, zu.uniform(.45, .9), zu.uniform(-.35, .25), zu.uniform(.06, .14); pt = []
            for t in np.linspace(0, 1, 7): x, z = ring(a0 + l * t, v + zu.uniform(-.1, .1)); pt.append((x, .05 - .24 * abs(2 * t - 1) ** 4, z))
            R.wurzel(pt, lambda u, g=g: g * (1 - .6 * abs(2 * u - 1)), 7, 3, s)
        for s in range(7):   # Adern über dem Harz
            a = s * .9 + .3; e = ring(a, .1); R.wurzel([(e[0], .02, e[1]), *[(hm[0] + (e[0] - hm[0]) * f + zu.uniform(-.35, .35), .015, hm[1] + (e[1] - hm[1]) * f + zu.uniform(-.35, .35)) for f in (.75, .5, .28)], (hm[0] + math.cos(a) * .5, -.06, hm[1] + math.sin(a) * .5)], lambda u: .055 * (1 - u) + .015, 6, 4, s)
        for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1), (0, 0)): N.lampen.append([hm[0] + a * ax * .5, .55, hm[1] + b * az * .5, 300, 2])
        N.lampen.append([hm[0], apex - 1.2, hm[1], 1100, 1])
    # Harztropfen: kleine rote Lichter an der Rinde
    fl = sum(f not in (0, LOCH, UNS) for z in R.feld for f in z) * Q * Q; tr = 0; lose = [(w, t) for w in zuege for t in np.arange(.8, w['L'] - .7, .7)]; zu.shuffle(lose)
    for w, t in lose:
        if tr >= fl / 22 * o.get('tropfen', 1): break
        p = R.ort(w, t, 0, .3)
        if any(abs(e['q'] - t) < e['b'] + .5 for e in w['offen']) or min([math.hypot(p[0] - l[0], p[2] - l[2]) for l in N.lampen] + [9]) < 2.3: continue
        y = zu.uniform(1.5, 2.3); m = moebel.Platz(R, *R.ort(w, t, 0, 0)[::2], math.atan2(w['nx'], w['nz']))
        for k in range(5): g = zu.uniform(.035, .10); m.knolle(zu.uniform(-.3, .3), y + zu.uniform(-.45, .3), .04 + .03 * k * .5, g, g * 1.9, g * .8, 'harz', 10, 1, licht=.4)
        m.knolle(0, y, .06, .15, .30, .12, 'harz', 12, 1, licht=.4); p = R.ort(w, t, y, .42); N.lampen.append([*p, 85, 2]); tr += 1
    for q in [q for q in R.dinge if q['art'] == 'saeule' and o.get('saeulenkerzen')]:   # Kerzen am Fuß der Säulen, wo keine Wand Licht gibt
        for t in range(2): a = zu.uniform(0, 6.28) + t * 2.6; R.kerzen(q['x'] + math.cos(a) * .95, .02, q['z'] + math.sin(a) * .95, 7, .2, .2, watt=o['saeulenkerzen'])
    if o.get('gesicht'): N.lampen.append([R.X(o['gesicht'][0]), 1.3, R.Z(o['gesicht'][1]) + 2.4, 420, 2])   # Glut unter dem Kinn der Wurzelmutter
    # Kerzen der Beterinnen
    pl = []
    for w in zuege:
        for t in np.arange(.55, w['L'] - .5, .45):
            p = R.ort(w, t, 0, .55); i, j = R.ij(p[0], p[2])
            if R.F(i, j) != BODEN or R.tuer_nah(p[0], p[2], 1.8) or R.ding_nah(p[0], p[2], 1.25): continue
            pl.append((p, w))
    k0 = 0
    while pl and k0 < max(3, round(fl / 17)) * o.get('kerzen', 1):
        dq = lambda p: min([math.hypot(p[0] - l[0], p[2] - l[2]) for l in N.lampen if l[4] == 0] + [7]) + zu.random() * .9; p, w = max(pl, key=lambda q: dq(q[0])); pl = [q for q in pl if q[0] != p]
        if min([math.hypot(p[0] - l[0], p[2] - l[2]) for l in N.lampen if l[4] == 0] + [9]) < 2: break
        R.kerzen(p[0], 0.02, p[2], zu.randint(6, 9), .18 + .2 * w['dx'], .18 + .2 * w['dz'], watt=o.get('kerzenwatt', 30)); k0 += 1
    # Wurzelleuchter: ein Reif an Ranken über der Mitte
    if min(LX, LZ) >= 8 and not hz and o.get('reif', True):
        for k in range(max(1, round(LX / 9))):
            x = x0 + (k + .5) * LX / max(1, round(LX / 9)); z = (z0 + z1) / 2; i, j = R.ij(x, z)
            if R.F(i, j): R.radleuchter(x, 3.0, z, H(x, z), watt=210)
    # Wurzeln hängen aus dem Dunkel wie Finger, die suchen. Keine reicht tiefer als vier Meter
    for k in range(o.get('haenge', 0)):
        x, z = zu.uniform(x0 + 1.5, x1 - 1.5), zu.uniform(z0 + 1.5, z1 - 1.5)
        if R.F(*R.ij(x, z)) == 0: continue
        T = H(x, z) + .1; e = zu.uniform(min(4.2, T - 2), max(4.4, T - 3)); sx, sz = zu.uniform(-.8, .8), zu.uniform(-.8, .8); g = zu.uniform(.12, .24); m_ = (x + sx, e + .9, z + sz)
        R.wurzel([(x, T, z), (x + sx * .3, T - (T - e) * .3, z + sz * .2), (x + sx * .9, T - (T - e) * .65, z + sz * .8), m_], lambda u, g=g: g * (1 - .45 * u), 8, 4, 300 + k)
        for f in range(4): a = f * 1.35 + k; l = zu.uniform(.6, 1.1); R.wurzel([m_, (m_[0] + math.cos(a) * .22, m_[1] - l * .3, m_[2] + math.sin(a) * .22), (m_[0] + math.cos(a) * .34, m_[1] - l * .7, m_[2] + math.sin(a) * .34), (m_[0] + math.cos(a) * .24, m_[1] - l * 1.15, m_[2] + math.sin(a) * .24)], lambda u, g=g: g * .42 * (1 - u) + .012, 6, 4, 340 + k * 5 + f)
    if o.get('flecht'):   # Nest: die Wände sind mit armdicken Ruten umflochten
        for w in zuege:
            for k in range(9):
                h0 = .12 + k * .19; n_ = max(4, round(w['L'] / .8)); st = [(q_, h0 + .13 * math.sin(q_ * 1.9 + k * 2.1), .22 + .10 * math.sin(q_ * 2.6 + k * 3.14) + (8 - k) * .03) for q_ in np.linspace(.1, w['L'] - .1, n_)]; zug = []
                for q_, y, d_ in st:
                    if any(abs(e['q'] - q_) < e['b'] + .35 for e in w['offen'] if e['u'] < 1):
                        if len(zug) > 3: R.wurzel(zug, .075, 6, 3, 400 + k)
                        zug = []
                    else: zug.append(R.ort(w, q_, y, d_))
                if len(zug) > 3: R.wurzel(zug, .075, 6, 3, 400 + k)
    for _ in range(int(fl / 7)):
        w = zu.choice(zuege); p = R.ort(w, zu.uniform(.3, w['L'] - .3), 0, abs(zu.gauss(0, .6)) + .2); i, j = R.ij(p[0], p[2])
        if R.F(i, j) == BODEN and not R.tuer_nah(p[0], p[2], 1.5) and not R.ding_nah(p[0], p[2], .7): N.dinge.append(['brocken', p[0], -.02, p[2], zu.random() * 6, zu.uniform(.05, .18)])
