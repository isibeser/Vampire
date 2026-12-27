"""Mine: roher, runder Fels, Stützholz, Grubenlampen, Schienen, Pfützen, Erzadern und ein Lichtschacht von oben."""
import math, numpy as np
from raumbau import *
def baue(R, o):
    N, zu, d = R.N, R.zuf, R.d; x0, x1, z0, z1 = R.x0, R.x1, R.z0, R.z1; raum = d['raum']; S = R.S = o.get('S', 2.5); ST = o.get('stoffe', {}).setdefault('sohle', {})
    fest = np.array([[R.X(i), R.Z(j)] for j in range(-1, R.h + 1) for i in range(-1, R.w + 1) if R.F(i, j) == 0]); tueren = [t for t in R.tueren if t['art'] != 'haus']
    def abst(x, z): q = np.abs(np.array([x, z]) - fest) - Q / 2; return float(np.hypot(*np.maximum(q, 0).T).min())
    dmax = max(abst(R.X(i), R.Z(j)) for j in range(R.h) for i in range(R.w) if R.F(i, j)); D = min(4.2, max(2.2, dmax * 1.1)); A = min(2.1, .55 + .42 * D)
    def H(x, z):
        q = min(1, abst(x, z) / D); y = S + A * math.sqrt(max(0, 1 - (1 - q) ** 2)); t = min([math.hypot(t['x'] - x, t['z'] - z) for t in tueren] + [9]); return max(y, 3.45 - max(0, t - 1.25) * .9)
    R.H = H; TP = np.array([[t['x'], t['z']] for t in tueren]) if tueren else np.array([[99., 99.]])
    def verz(P):   # Verformung hängt nur vom Ort ab
        a = rausch(P * .55, 1) * .30 + rausch(P * 1.45, 2) * .15 + np.abs(rausch(P * 3.1, 4)) * .11 - .05 + rausch(P * 7.3, 3) * .025; t = np.sqrt(((P[..., None, [0, 2]] - TP) ** 2).sum(-1)).min(-1); k = np.clip((t - .95) / 1.3, .12, 1)
        k = k * np.where(P[..., 1] < 0, np.clip(-P[..., 1] / .9, 0, 1), 1); a = a * k[..., None]; a[..., 1] *= np.clip(P[..., 1] / 1.5, 0, 1); a[..., [0, 2]] *= np.clip(.55 + P[..., 1] / 3, .55, 1.1)[..., None]; return P + a
    N.verzug = ({'fels'}, verz); hart = lambda f: f not in (0, LOCH, UNS, WASSER); löcher = lambda f: f in (LOCH, UNS)
    # ---------- Boden, Abgrund ----------
    R.boden('sohle', kachel=2.6, rauh=.035)
    for w in R.zuege(hart, lambda f: f == 0):
        N.f(lambda u, v: R.ort(w, -.45 + u * (w['L'] + .9), -.03 * v, .01 - .9 * v), max(2, round((w['L'] + .9) / .44)), 3, 'sohle', uv=lambda p: (p[0], p[2]), kachel=2.6, rauh=.035, zu=('r', 0, 1, 0), licht=.5)
    for w in R.zuege(löcher, lambda f: not löcher(f)):
        N.f(lambda u, v: R.ort(w, u * w['L'], -6.5 + v * 6.5, 0), max(2, round(w['L'] / .3)), 18, 'fels', uv=lambda p: (p[0] + p[2], p[1]), kachel=2.3, zu=('r', w['nx'], 0, w['nz']), licht=.5)
        i, j = w['zellen'][0]
        if R.F(i - w['nx'], j - w['nz']) != 0:   # Abbruchkante, mit Bohlen gefasst
            q = 0
            while q < w['L'] - .1: l = min(w['L'] - q, zu.uniform(1.6, 2.9)); N.balken(R.ort(w, q + .02, .02, -.10), R.ort(w, q + l - .02, .02, -.10), .24, .13, seed=zu.randint(0, 40)); q += l
            for q in np.arange(.8, w['L'], 2.4): N.balken(R.ort(w, q, -1.6, .05), R.ort(w, q, .0, .0), .16, .16, seed=zu.randint(0, 40), licht=.4)
    # ---------- Wände ----------
    zuege = R.zuege(); an_wand = ('licht', 'auge', 'ring', 'schalter', 'uhr'); nah = lambda p, r: any(q['art'] in an_wand and math.hypot(q['x'] - p[0], q['z'] - p[2]) < r for q in R.dinge); kand = []
    for w in zuege:
        w['offen'] = []
        for t in tueren:
            q = (t['x'] - w['x']) * w['dx'] + (t['z'] - w['z']) * w['dz']; ab = abs((t['x'] - w['x']) * w['nx'] + (t['z'] - w['z']) * w['nz'])
            if ab < .3 and 0 < q < w['L']: w['offen'].append(dict(q=q, b=.93, u=0, k=1.95, h=1.0, t=1.5, art='tuer', hinten='dunkel'))
        for q in np.arange(1.9, w['L'] - 1.8, .55):
            p = R.ort(w, q, 0, .6); i, j = R.ij(p[0], p[2])
            if w['aussen'] and all(R.F(*R.ij(*[R.ort(w, q + e, 0, .6)[k] for k in (0, 2)])) == BODEN for e in (-1.3, 0, 1.3)) and not nah(p, 2.2) and not R.ding_nah(p[0], p[2], 1.5, ('saeule', 'leuchter')) and all(abs(e['q'] - q) > 2.5 for e in w['offen']): kand.append((w, float(q)))
    esse = zwinger = None
    if o.get('esse') and kand:
        w, q = min((k for k in kand if k[0]['nz'] == 1), key=lambda k: abs(k[1] - k[0]['L'] / 2)); esse = (w, q); w['offen'].append(dict(q=q, b=1.15, u=.82, k=1.45, h=.55, t=1.15, rund=1, hinten='fels', art='esse')); kand = [k for k in kand if k[0] is not w or abs(k[1] - q) > 3]
    if o.get('zwinger'):
        zwinger = []
        for w, q in sorted(kand, key=lambda k: (k[0]['nz'] != 1, k[1])):
            p = R.ort(w, q, 0, 0)
            if len(zwinger) < 3 and all(math.dist(p, a[2]) > 3.1 for a in zwinger): zwinger.append((w, q, p)); w['offen'].append(dict(q=q, b=.95, u=0, k=1.2, h=.6, t=1.7, rund=1, hinten='fels', art='zwinger'))
        kand = [k for k in kand if all(math.dist(R.ort(k[0], k[1], 0, 0), a[2]) > 3.2 for a in zwinger)]
    zu.shuffle(kand); kand.sort(key=lambda k: {(0, 1): 0, (1, 0): 1, (-1, 0): 1, (0, -1): 2}[(k[0]['nx'], k[0]['nz'])] + zu.random() * .8); stollen = []
    for w, q in kand:
        if len(stollen) >= o.get('stollen', 2): break
        p = R.ort(w, q, 0, 0)
        if all(math.hypot(p[0] - a[0], p[2] - a[2]) > 6 for *_, a in stollen): w['offen'].append(dict(q=q, b=1.02, u=0, k=1.75, h=.75, t=2.3, rund=1, hinten='fels', art='stollen')); stollen.append((w, q, p))
    uvw = lambda w: None
    for w in zuege:
        for e in w['offen']:
            if e['u'] > 0: continue
            l = 1.7 if e['art'] == 'tuer' else 2.5; N.f(lambda u, v: R.ort(w, e['q'] - 1.1 + 2.2 * u, .002, .02 - v * l), 5, 5, 'sohle', uv=lambda p: (p[0], p[2]), kachel=2.6, zu=('r', 0, 1, 0), rauh=.035)
        R.wand(w, lambda x, z: H(x, z) + .22, w['offen'], mat='fels', unten=-.12, kachel=2.3, rauh=0, fein=.27, laibung='fels', rahmen=None)
    # ---------- Decke, mit Lichtschacht ----------
    schacht = None
    if o.get('schacht', True):
        best = None
        for j in range(1, R.h - 1):
            for i in range(1, R.w - 1):
                x, z = R.X(i), R.Z(j)
                if R.F(i, j) != BODEN or abst(x, z) < 2 or R.ding_nah(x, z, 1.3, ('platte', 'knochen')) or R.tuer_nah(x, z, 4): continue
                e = abs(z - (z0 + (z1 - z0) * .38)) + abs(x) * .55 + zu.random() * 1.5
                if best is None or e < best[0]: best = (e, i, j)
        if best: schacht = best[1:]
    dk = lambda x, z: (x, H(x, z), z)
    for i, j, a, b in R.rechtecke(lambda f, i, j: f != 0 and (i, j) != schacht):
        N.f(lambda u, v: dk(R.X(i) - Q / 2 + u * a * Q, R.Z(j) - Q / 2 + v * b * Q), a * 7, b * 7, 'fels', uv=lambda p: (p[0] + .6 * p[1], p[2] + .6 * p[1]), kachel=2.3, zu=('r', 0, -1, 0), licht=.75)
    for w in zuege: N.f(lambda u, v: (lambda p, e: (p[0], H(e[0], e[2]) + .02 - .1 * v, p[2]))(R.ort(w, -.3 + u * (w['L'] + .6), 0, .03 - .55 * v), R.ort(w, -.3 + u * (w['L'] + .6), 0, .03)), max(2, round(w['L'] / .5)), 2, 'fels', uv=lambda p: (p[0] + .6 * p[1], p[2] + .6 * p[1]), kachel=2.3, zu=('r', 0, -1, 0), licht=.3)
    if schacht:
        sx, sz = R.X(schacht[0]), R.Z(schacht[1]); r0 = .82; yh = H(sx, sz)
        def ring(u, v): a = u * 2 * math.pi; m = Q / 2 / max(abs(math.cos(a)), abs(math.sin(a))); r = r0 + (m - r0) * v; return dk(sx + r * math.cos(a), sz + r * math.sin(a))
        N.f(ring, 32, 4, 'fels', uv=lambda p: (p[0] + .6 * p[1], p[2] + .6 * p[1]), kachel=2.3, zu=('r', 0, -1, 0), licht=.8)
        def rohr(u, v): a = u * 2 * math.pi; r = r0 * (1 + .25 * v); return (sx + r * math.cos(a), yh * (1 - v * 0) + v * 2.6 + (dk(sx + r0 * math.cos(a), sz + r0 * math.sin(a))[1] - yh) * (1 - v), sz + r * math.sin(a))
        N.f(rohr, 32, 8, 'fels', uv=lambda p: (math.atan2(p[2] - sz, p[0] - sx) * r0, p[1]), kachel=2.3, zu=None, rohr=None, licht=.7) if 0 else None
        P = np.array([[rohr(u, v) for u in np.linspace(0, 1, 33)] for v in np.linspace(0, 1, 9)]); P = verz(P); N.gitter(P, 'fels', np.array([[(u * 2 * math.pi * r0 / 2.3, v * 2.6 / 2.3) for u in np.linspace(0, 1, 33)] for v in np.linspace(0, 1, 9)]), rohr=np.array([[(sx, 2 * p[1], sz) if 0 else (2 * p[0] - sx, p[1], 2 * p[2] - sz) for p in (r_[:-1] + r_[1:]) / 2] for r_ in (P[:-1] + P[1:]) / 2]), licht=.8)
        N.f(lambda u, v: (sx - 1.6 + 3.2 * u, yh + 2.5, sz - 1.6 + 3.2 * v), 2, 2, 'mondglas', zu=('r', 0, -1, 0), licht=.05)
        ry = zu.choice((-1, 1)); R.mond = dict(loch=1, x=sx, z=sz, r0=r0 - .04, y=yh, r=[ry * .22, 1, -.20], gitter=0, b=r0, u=0, k=yh, h=0, v=[0], nx=0, nz=1)
        for y_, dr in ((yh + .55, .3), (yh + 1.4, 1.2)): N.balken((sx - 1.2 * math.cos(dr), y_, sz - 1.2 * math.sin(dr)), (sx + 1.2 * math.cos(dr), y_, sz + 1.2 * math.sin(dr)), .16, .16, seed=3, licht=.5)
    # ---------- Stützholz ----------
    vor = .02 if R.bloecke else .13; pf_ = []; sae = [q for q in R.dinge if q['art'] == 'saeule']; R.weg.add('saeule'); quer = (x1 - x0) >= (z1 - z0)   # Balken laufen über die kurze Seite
    def stempel(x, z, nx, nz, oben=2.75): N.balken((x + nx * vor, -.05, z + nz * vor), (x + nx * vor, oben, z + nz * vor), .25, .25, seed=zu.randint(0, 40), krumm=.03); pf_.append((x + nx * vor, z + nz * vor, nx, nz))
    a, b = (x0, x1) if quer else (z0, z1); n = max(1, round((b - a) / 4.2)); lin = [a + (b - a) * (k + .5) / n for k in range(n)]
    if sae: lin = sorted({round(q['x'] if quer else q['z'], 2) for q in sae} | {l for l in lin if all(abs(l - (q['x'] if quer else q['z'])) > 2.6 for q in sae)})
    lin = [l + (.0 if all(abs(l - (t['x'] if quer else t['z'])) > 1.5 or t['rn'] in ('ow' if quer else 'ns') for t in tueren) else 1.75) for l in lin]; YB = 2.86
    for l in lin:   # quer durch den Raum, Spannen zwischen Fels
        c, st = [], None; m = R.h if quer else R.w; idx = R.ij(l, 0)[0] if quer else R.ij(0, l)[1]
        for k in range(m + 1):
            f = k < m and (R.F(idx, k) if quer else R.F(k, idx)) != 0
            if f and st is None: st = k
            if not f and st is not None: c.append((st, k - 1)); st = None
        for p, q in c:
            A0, A1 = ((R.Z(p) if quer else R.X(p)) - Q / 2, (R.Z(q) if quer else R.X(q)) + Q / 2); L = A1 - A0; ok = []
            pt = lambda s, y: (l, y, s) if quer else (s, y, l)
            for s, r_ in ((A0, 1), (A1, -1)):
                e = pt(s, 0); i, j = R.ij(*[pt(s + r_ * .5, 0)[k] for k in (0, 2)]); g = R.F(i, j) in (BODEN, GITTER) and not R.tuer_nah(e[0], e[2], 1.5) and not nah(e, 1.3); ok.append(g)
                if g: stempel(e[0], e[2], 0 if quer else r_, r_ if quer else 0)
            mi = [s_ for s_ in ((q_['z'] if quer else q_['x']) for q_ in sae if abs((q_['x'] if quer else q_['z']) - l) < .3) if A0 < s_ < A1]
            if L < 9.5 or mi:
                stz = [A0 - .1] + sorted(mi) + [A1 + .1]
                for s, t in zip(stz, stz[1:]): N.balken(pt(s, YB), pt(t, YB + .02), .27, .29, seed=zu.randint(0, 40), krumm=.05)
            else:
                for s, r_, g in ((A0, 1, ok[0]), (A1, -1, ok[1])):
                    N.balken(pt(s - r_ * .3, YB), pt(s + r_ * 2.1, YB + .28), .25, .27, seed=zu.randint(0, 40))
            for s, r_, g in ((A0, 1, ok[0]), (A1, -1, ok[1])):
                if g: N.balken(pt(s + r_ * (vor + .05), 1.95), pt(s + r_ * 1.05, YB - .08), .15, .15, seed=zu.randint(0, 40), licht=.6)
    for w in zuege:   # die Wände dazwischen: Stempel mit Kopfholz
        g = [q for q in np.arange(1.3, w['L'] - 1, 3.3)] if w['L'] > 3 else []
        for q in g:
            q += zu.uniform(-.2, .4); p = R.ort(w, q, 0, 0); i, j = R.ij(*[R.ort(w, q, 0, .5)[k] for k in (0, 2)])
            if R.F(i, j) not in (BODEN, GITTER) or R.tuer_nah(p[0], p[2], 1.55) or nah(p, 1.3) or any(abs(e['q'] - q) < 1.5 for e in w['offen']) or any(math.hypot(p[0] - a[0], p[2] - a[1]) < 1.7 for a in pf_): continue
            stempel(p[0], p[2], w['nx'], w['nz'], 2.45); N.balken(R.ort(w, q - .75, 2.52, vor), R.ort(w, q + .75, 2.55, vor), .24, .2, seed=zu.randint(0, 40))
    for t in tueren:   # Türstock
        nx, nz = {'n': (0, 1), 's': (0, -1), 'w': (1, 0), 'o': (-1, 0)}[t['rn']]; tx, tz = abs(nz), abs(nx); f = lambda s, y, e: (t['x'] + tx * s + nx * e, y, t['z'] + tz * s + nz * e)
        for s in (-1, 1): N.balken(f(s * 1.10, -.05, .04), f(s * 1.10, 3.0, .04), .27, .3, seed=zu.randint(0, 40))
        N.balken(f(-1.5, 3.12, .06), f(1.5, 3.14, .06), .32, .3, seed=zu.randint(0, 40))
        for s in (-1, 1): N.balken(f(s * .95, 2.42, .05), f(s * .5, 2.98, .05), .14, .14, seed=zu.randint(0, 40), licht=.5)
    for q in sae:   # freie Stempel mit Kopfband
        x, z = q['x'], q['z']; yo = H(x, z); N.verzug, vv = None, N.verzug; N.quader(x, -.05, z, 1.0, .34, 1.0, 'fels', fase=.09, dreh=.1, licht=.9); N.verzug = vv; N.balken((x, .25, z), (x, yo + .2, z), .46, .46, seed=zu.randint(0, 40), krumm=.0, licht=1)
        for ax, az in ((1, 0), (-1, 0), (0, 1), (0, -1)): N.balken((x + ax * .2, 2.12, z + az * .2), (x + ax * .92, YB, z + az * .92), .18, .18, seed=zu.randint(0, 40))
        N.balken((x - 1.45, YB + .06, z), (x + 1.45, YB + .06, z), .3, .3, seed=zu.randint(0, 40)); N.balken((x, YB + .09, z - 1.45), (x, YB + .09, z + 1.45), .28, .28, seed=zu.randint(0, 40)); N.balken((x - .8, yo - .28, z), (x + .8, yo - .28, z), .3, .28, seed=zu.randint(0, 40))
        for k in range(4): N.rohr([(x + .33 * math.cos(b), 1.55 + .045 * k, z + .33 * math.sin(b)) for b in np.linspace(0, 6.283, 13)], .025, 'metall', 5, licht=.3) if k in (0, 3) else None
        for a_ in (.785, 2.356, 3.927, 5.498): pf_.append((x + .24 * math.cos(a_), z + .24 * math.sin(a_), math.cos(a_), math.sin(a_)))
    # ---------- Grubenlampen ----------
    def lampe_(x, y, z, watt=105, farbe=0):   # Blechlampe mit Drahtkorb
        N.dreh(x, y, z, [(.02, 0), (.115, .005), (.12, .05), (.085, .065), (.05, .07)], 'metall', 12, licht=.6); N.dreh(x, y + .27, z, [(.10, 0), (.115, .02), (.075, .075), (.03, .10), (.02, .13)], 'metall', 12, licht=.6)
        for k in range(6): a = k * 1.047; N.rohr([(x + .088 * math.cos(a), y + .06 + t * .22, z + .088 * math.sin(a)) for t in (0, .5, 1)], .006, 'metall', 4, licht=.3)
        N.rohr([(x + .05 * math.cos(a), y + .42 + .05 * math.sin(a), z) for a in np.linspace(0, 6.283, 11)], .008, 'metall', 4, licht=.3); R.kerze(x, y + .06, z, .06, .03); N.lampen.append([x, y + .17, z, watt, farbe])
    def haken(x, z, nx, nz, y=2.18, watt=105):
        N.rohr([(x + nx * e, y + h, z + nz * e) for e, h in ((.08, .34), (.2, .38), (.29, .36), (.31, .28))], .014, 'metall', 5, licht=.3); lampe_(x + nx * .31, y - .19, z + nz * .31, watt)
    fl = sum(f not in (0, LOCH, UNS) for z in R.feld for f in z) * Q * Q; soll = o.get('lampen', max(3, round(fl / 24))); frei = [p for p in pf_]; lm = lambda x, z: min([math.hypot(x - l[0], z - l[2]) for l in N.lampen] + [99])
    for q in R.dinge:
        if q['art'] == 'leuchter': R.weg.add('leuchter'); N.dinge.append(['leuchter', q['x'], 0, q['z'], zu.random() * 6, 1.62]); N.lampen.append([q['x'], 1.52, q['z'], 46, 0])
    for w, q, p in stollen:   # Blindstollen: Schienen hinein, Bretter davor, eine vergessene Lampe
        f = lambda s, y, e: R.ort(w, q + s, y, e)
        for e in np.arange(-2.2, 1.6 if not R.bloecke else .1, .62): N.balken(f(-.72 + zu.uniform(-.05, .05), .015, e), f(.72, .015, e + zu.uniform(-.05, .05)), .17, .07, seed=zu.randint(0, 40), licht=.4)
        for s in (-.5, .5): N.balken(f(s, .075, -2.2), f(s + zu.uniform(-.02, .02), .075, 1.5 if not R.bloecke else .1), .05, .06, mat='metall', licht=.5)
        for s in (-1, 1): N.balken(f(s * 1.05, -.05, -.02), f(s * .98, 2.42, -.02), .25, .27, seed=zu.randint(0, 40))
        N.balken(f(-1.45, 2.5, .02), f(1.45, 2.54, .02), .3, .28, seed=zu.randint(0, 40))
        for y, k in ((.62, .16), (1.28, -.12), (1.72, .05)): N.balken(f(-1.12, y - k, .15), f(1.12, y + k, .15), .045, .2, seed=zu.randint(0, 40))
        lampe_(*f(zu.choice((-.55, .55)), .06, -1.25), 60)
        for _ in range(9): p_ = f(zu.uniform(-.8, .8), 0, zu.uniform(-2.3, -1.2)); N.dinge.append(['brocken', p_[0], -.05, p_[2], zu.random() * 6, zu.uniform(.15, .5)])
    n = 0
    while frei and n < soll:
        x, z, nx, nz = max(frei, key=lambda p: min(6, lm(p[0], p[1])) + zu.random() * .8); frei = [p for p in frei if (p[0], p[1]) != (x, z)]
        if lm(x, z) < 2.6: continue
        haken(x, z, nx, nz); n += 1
    if (x1 - x0) > 9 and (z1 - z0) > 9:   # Laternen an Ketten über der Mitte großer Hallen
        mi = sorted(((R.X(i), R.Z(j)) for j in range(1, R.h - 1) for i in range(1, R.w - 1) if R.F(i, j) and abst(R.X(i), R.Z(j)) > 2.8 and not (schacht and math.hypot(R.X(i) - sx, R.Z(j) - sz) < 3)), key=lambda p: -abst(*p))
        for _ in range(o.get('haengend', max(1, round(fl / 130)))):
            mi = [p for p in mi if lm(*p) > 3.6]
            if not mi: break
            x, z = max(mi, key=lambda p: min(lm(*p), 6)); yl = max(3.45, H(x, z) - .95); lampe_(x, yl, z, 190); N.rohr([(x, yl + .47 + t * (H(x, z) - yl - .25), z) for t in np.linspace(0, 1, 8)], .013, 'metall', 5, zacken=.5, licht=.3)
    pl = []
    for w in zuege:
        for t in np.arange(.55, w['L'] - .5, .45):
            p = R.ort(w, t, 0, .42)
            if R.F(*R.ij(p[0], p[2])) == BODEN and not R.tuer_nah(p[0], p[2], 1.8) and not R.ding_nah(p[0], p[2], 1.2) and all(math.hypot(p[0] - a[0], p[2] - a[1]) > .5 for a in pf_) and all(abs(e['q'] - t) > e['b'] + .35 for e in w['offen']): pl.append((p, w))
    for q in sae:
        for a in (0, 1.571, 3.142, 4.712): pl.append(((q['x'] + .78 * math.cos(a), 0, q['z'] + .78 * math.sin(a)), dict(dx=.3, dz=.3)))
    for _ in range(o.get('kerzen', max(2, round(fl / 26)))):
        if not pl: break
        p, w = max(pl, key=lambda q: min(5, lm(q[0][0], q[0][2])) + zu.random()); pl = [q for q in pl if q[0] != p]; R.kerzen(p[0], 0, p[2], zu.randint(4, 8), .14 + .18 * w['dx'], .14 + .18 * w['dz'])
    # ---------- Schienen der Lore, Erz, Geröll ----------
    for q in R.dinge:
        if q['art'] != 'lore': continue
        R.weg.add('schienen'); z = q['z']
        for k in range(1, R.w - 1):
            for e in (-.55, 0, .55): N.balken((R.X(k) + e * 1.33, .025, z - .76 + zu.uniform(-.05, .05)), (R.X(k) + e * 1.33 + zu.uniform(-.04, .04), .025, z + .76), .19, .08, seed=zu.randint(0, 40), licht=.5)
        for s in (-.5, .5): N.balken((x0 - .1, .09, z + s), (x1 + .1, .09, z + s), .055, .07, mat='metall', krumm=.008, licht=.6)
    def erz(p, n, w):   # Nest aus Erzklumpen, halb im Fels
        p = verz(np.array([[p]], 'f8'))[0, 0]
        for _ in range(n):
            a, b = zu.gauss(0, .26), zu.gauss(0, .2); c = (p[0] + w['dx'] * a, p[1] + b, p[2] + w['dz'] * a); r = zu.uniform(.035, .105); e = zu.random() * 6; N.dreh(c[0], c[1] - r * .7, c[2], [(.01, 0), (r * .8, r * .25), (r, r * .8), (r * .6, r * 1.3), (.01, r * 1.5)], 'erz', 5, licht=.5, a0=e, a1=e + 2 * math.pi)
    for _ in range(o.get('erz', max(2, round(fl / 45)))):
        w = zu.choice(zuege); q = zu.uniform(.5, w['L'] - .5)
        if all(abs(e['q'] - q) > e['b'] + .5 for e in w['offen']): erz(R.ort(w, q, zu.uniform(.5, 2.2), 0), zu.randint(6, 12), w)
    for _ in range(int(fl / 3.2)):
        w = zu.choice(zuege); t = zu.uniform(.2, w['L'] - .2); p = R.ort(w, t, 0, abs(zu.gauss(0, .3)) + .05); i, j = R.ij(p[0], p[2])
        if R.F(i, j) == BODEN and not R.tuer_nah(p[0], p[2], 1.4) and not R.ding_nah(p[0], p[2], .7) and lm(p[0], p[2]) > .4: N.dinge.append(['brocken', p[0], -.02, p[2], zu.random() * 6, zu.uniform(.05, .24)])
    if schacht:
        for _ in range(8): a, r = zu.random() * 6.28, zu.uniform(.1, 1.1); N.dinge.append(['brocken', sx + r * math.cos(a), -.03, sz + r * math.sin(a), a, zu.uniform(.04, .12)])
    # ---------- Eigenheiten ----------
    def netz(c, u_, v_, r, ringe=6):   # Spinnennetz in der Ebene u, v um c
        c, u_, v_ = (np.asarray(q, 'f8') for q in (c, u_, v_)); m = 11; ri = [(a := k * 2 * math.pi / m + zu.uniform(-.12, .12), r * zu.uniform(.8, 1.15)) for k in range(m)]; pt = lambda k, t: c + (u_ * math.cos(ri[k % m][0]) + v_ * math.sin(ri[k % m][0])) * ri[k % m][1] * t
        for k in range(m): N.rohr([pt(k, t) for t in (0, .5, 1)], .006, 'faden', 3, licht=.25)
        for e in range(1, ringe + 1): t = (e + zu.uniform(-.15, .15)) / (ringe + .5); N.rohr([(pt(k // 2, t) if k % 2 == 0 else (pt(k // 2, t) + pt(k // 2 + 1, t)) / 2 * .5 + (c + ((pt(k // 2, t) + pt(k // 2 + 1, t)) / 2 - c) * .9) * .5) for k in range(2 * m + 1)], .0045, 'faden', 3, licht=.25)
    if o.get('netze'):
        for x in (x0, x1):
            for z in (z0, z1):
                sx_, sz_ = (1 if x == x0 else -1), (1 if z == z0 else -1); c = (x + sx_ * 1.15, 2.1, z + sz_ * 1.15); netz(c, (sx_ * .707, 0, -sz_ * .707), (0, 1, 0), 1.75, 9); netz((x + sx_ * .8, 2.5, z + sz_ * .8), (sx_ * .707, .2, -sz_ * .707), (.2 * sx_, .95, .2 * sz_), 1.2)
        for q in sae: netz((q['x'], 2.55, q['z'] + .95), (1, 0, 0), (0, .8, .5), .85); netz((q['x'] + .95, 2.5, q['z']), (0, 0, 1), (.5, .8, 0), .8)
        for w in zuege:   # eingesponnene Bündel an den Wänden
            for q in np.arange(2.2, w['L'] - 2, 4.4):
                if any(abs(e['q'] - q) < 2 for e in w['offen']) or zu.random() < .25: continue
                q += zu.uniform(-.6, .6); h = zu.uniform(.9, 1.5); y = zu.uniform(.7, 1.3); p = R.ort(w, q, y, .10); N.dreh(p[0], p[1], p[2], [(.02, 0), (.12, .06), (.22, h * .3), (.25, h * .55), (.19, h * .8), (.14, h * .9), (.03, h)], 'faden', 12, licht=.8); N.rohr([(p[0], p[1] + h - .03, p[2]), (p[0], p[1] + h + .5, p[2]), R.ort(w, q + .1, 3.1, -.1)], .015, 'faden', 4, licht=.2)
                for k in range(7): e = R.ort(w, q + zu.uniform(-1, 1), y + zu.uniform(-.4, 1.9), -.05); N.rohr([(p[0], p[1] + h * zu.uniform(.2, .9), p[2]), e], .006, 'faden', 3, licht=.2)
    if esse:   # Schmiedefeuer in der Wand: Sims, Glutbett, Rauchfang aus Blech
        w, q = esse; f = lambda s, y, e: R.ort(w, q + s, y, e); a, c = (2.7, .5) if w['dx'] else (.5, 2.7); N.quader(*f(0, .62, .0), a, .22, c, 'stein', fase=.05, licht=1)
        N.f(lambda u, v: f(-1.05 + 2.1 * u, .87 + .10 * math.sin(u * 3.14) * math.sin(v * 3.14) + .03 * math.sin(u * 23) * math.sin(v * 17), -.08 - .95 * v), 14, 8, 'glut', zu=('r', 0, 1, 0), licht=.3)
        for s in (-.6, 0, .6): N.lampen.append([*f(s, 1.16, -.35), 75, 2])
        N.f(lambda u, v: f((-1.4 + 2.8 * u) * (1 - .62 * v), 2.05 + 1.0 * v, .52 * (1 - v) + .04), 8, 5, 'metall', zu=('r', w['nx'], .6, w['nz']), licht=.8)
        for s in (-1, 1): N.f(lambda u, v: f(s * 1.4 * (1 - .62 * v), 2.05 + 1.0 * v, (.52 * (1 - v) + .04) * u - .1 * (1 - u)), 3, 5, 'metall', zu=('r', w['dx'] * s, .4, w['dz'] * s), licht=.6)
        for k in range(5): N.rohr([f(-1.0 + k * .16, 1.95, .62), f(-1.0 + k * .16 + .02, 1.25 - .07 * (k % 3), .60)], .014, 'metall', 5, licht=.4)
        N.rohr([f(-1.15, 1.95, .60), f(-.2, 1.95, .60)], .014, 'metall', 5, licht=.4)
    for w, q, p in zwinger or []:   # Hundeverschlag: Gitter vor einer flachen Höhle
        for s in np.linspace(-.8, .8, 8): N.rohr([R.ort(w, q + s, y, .02 + zu.uniform(-.015, .015)) for y in (-.05, .6, 1.2, 1.2 + .6 * math.sqrt(max(0, 1 - (s / .95) ** 2)))], .022, 'metall', 6, licht=.4)
        for y in (.28, 1.15): N.rohr([R.ort(w, q + s, y, .03) for s in (-.98, 0, .98)], .03, 'metall', 6, licht=.4)
        for _ in range(6): p_ = R.ort(w, q + zu.uniform(-.7, .7), 0, zu.uniform(-1.5, -.6)); N.dinge.append(['brocken', p_[0], -.03, p_[2], zu.random() * 6, zu.uniform(.08, .2)])
        N.lampen.append([*R.ort(w, q, .7, -.9), 9, 0])
    N.verzug = None
