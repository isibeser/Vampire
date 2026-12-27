"""Haus: dunkles Fachwerk mit fleckigem Putz, Dielen, Balkendecke oder offener Dachstuhl, Sprossenfenster mit Mondlicht, Herd, Borde mit Krügen.
Jedes Feld der Karte ist ein Gefach zwischen zwei Ständern. Ruinen haben ein Loch im Dach, Schutt und kein Feuer."""
import math, numpy as np
from raumbau import *
from moebel import balk, Platz, stelle, AN_WAND
def baue(R, o):
    N, zu, d = R.N, R.zuf, R.d; x0, x1, z0, z1 = R.x0, R.x1, R.z0, R.z1; LX, LZ = x1 - x0, z1 - z0; ruine = bool(d.get('ruine')); flach = o.get('decke') == 'flach'; W = 2.72; R.S = 1.75; R.kalt = 1 if ruine else .55
    if d['raum'] == 'krug':
        for q in R.dinge: q['bier'] = 1
    laengs = LX >= LZ; a0, a1, b0, b1 = (x0, x1, z0, z1) if laengs else (z0, z1, x0, x1); bm, hb = (b0 + b1) / 2, (b1 - b0) / 2; steil = min(.62, 2.9 / hb)   # a: entlang des Firstes, b: quer
    P = (lambda a, y, b: (a, y, b)) if laengs else (lambda a, y, b: (b, y, a))
    def H(x, z): b = z if laengs else x; return W if flach else W + (hb - abs(b - bm)) * steil
    R.H = H
    # Dielen
    N.f(lambda u, v: (x0 + u * LX, 0, z0 + v * LZ), max(6, round(LX * 2)), max(6, round(LZ * 2)), 'dielen', uv=(lambda p: (p[0], p[2])) if laengs else (lambda p: (p[2], p[0])), kachel=2.1, rauh=.012, zu=('r', 0, 1, 0), licht=1.3)
    # Wände: Gefache
    zuege = R.zuege(); schwer = [q for q in R.dinge if q['art'] in ('schrank', 'herd', 'regal', 'uhren', 'werkbank')]; feld = []
    for w in zuege:
        n = round(w['L'] / Q)
        for k in range(n):
            q = (k + .5) * Q; p = R.ort(w, q, 0, 0); f = dict(w=w, q=q, p=p, tuer=any(math.hypot(t['x'] - p[0], t['z'] - p[2]) < .4 for t in R.tueren), schwer=min([math.hypot(s['x'] - p[0], s['z'] - p[2]) for s in schwer] + [9]), ding=min([math.hypot(s['x'] - p[0], s['z'] - p[2]) for s in R.dinge] + [9]), rand=min(k, n - 1 - k)); feld.append(f)
    # Mondfenster: am liebsten hinten, nicht hinter Schrank und Herd; dazu höchstens zwei weitere Fenster an anderen Wänden
    gut = [f for f in feld if not f['tuer'] and f['schwer'] > 1.35 and f['w']['aussen']]; rang = {(0, 1): 0, (1, 0): 1, (-1, 0): 1, (0, -1): 2.5}; haupt = []
    gut.sort(key=lambda f: (rang[(f['w']['nx'], f['w']['nz'])] + (0 if f['ding'] > 1.4 else .4), abs(f['q'] - f['w']['L'] / 2)))
    if gut:
        e = gut[0]; w = e['w']; b, u, k, h = (.78, .95, 2.18, .02) if ruine else (.62, 1.22, 2.16, .02); haupt = [e]; nb = [f for f in gut if f['w'] is w and f is not e and abs(f['q'] - e['q']) < 2 * Q + .1]; nb.sort(key=lambda f: abs(f['q'] - e['q'])); haupt += nb[:1 if LX * LZ < 110 else 2]
        R.mond = dict(x=e['p'][0], z=e['p'][2], nx=w['nx'], nz=w['nz'], b=b, u=u, k=k, h=h, v=[round(f['q'] - e['q'], 3) for f in haupt])
        for f in haupt: f['fenster'] = (b, u, k, 'mond')
    neben = []
    for f in gut[1:]:
        if len(neben) >= 2 or f in haupt or f['w'] is haupt[0]['w'] or any(f['w'] is g['w'] for g in neben): continue
        neben.append(f); f['fenster'] = (.46, 1.28, 2.10, 'glas')
    st = lambda w, q, y, c, L, ho, t, **k: balk(N, R.ort(w, q - L / 2, y + ho / 2, c), R.ort(w, q + L / 2, y + ho / 2, c), t, ho, 'balken', **k)   # Riegel
    for f in feld:
        w, q = f['w'], f['q']; O = lambda a, y, c=0: R.ort(w, q + a, y, c); uvb = lambda a, y: ((a + 1.1) / 2.6 + .76, y / 2.6); off = zu.choice((0, .31, .12, -.2)); hi = ('r', w['nx'], 0, w['nz'])
        def putz(a, b, u, v, mat='putz'):
            if b - a < .02 or v - u < .02: return
            nu, nv = max(1, round((b - a) / .28)), max(1, round((v - u) / .28)); U = np.array([[uvb(a + (b - a) * i / nu, u + (v - u) * j / nv + off) for i in range(nu + 1)] for j in range(nv + 1)]); V = np.array([[O(a + (b - a) * i / nu, u + (v - u) * j / nv) for i in range(nu + 1)] for j in range(nv + 1)]); V = V + rausch(V * 1.9) * .014; N.gitter(V, mat, U, zu=hi)
        if f['tuer']:
            b, k = .74, 2.52; putz(-1.1, -b, 0, W + .1); putz(b, 1.1, 0, W + .1); putz(-b, b, k, W + .1)
            for s in (-1, 1): balk(N, O(s * (b + .10), 0, .02), O(s * (b + .10), k + .02, .02), .20, .22, oben=(w['nx'], 0, w['nz'])); N.f(lambda p, v: O(s * b, p * k, -1.5 * v), 3, 4, 'dielen', zu=('r', -s * w['dx'], 0, -s * w['dz']), licht=.5)
            st(w, q, k, .03, 2.1, .24, .26); N.f(lambda p, v: O(-b + 2 * b * p, .001, .02 - v * 1.6), 3, 4, 'dielen', zu=('r', 0, 1, 0), licht=.5); N.f(lambda p, v: O(-b + 2 * b * p, k, -1.5 * v), 3, 3, 'dunkel', zu=('r', 0, -1, 0), licht=.3); N.f(lambda p, v: O(-b * 1.05 + 2.1 * b * p, -.05 + v * (k + .1), -1.5), 3, 3, 'dunkel', zu=hi, licht=.3)
            for s in (-1, 1): st(w, q + s * .98, 0, .03, .28, .30, .14)
            continue
        if f.get('fenster'):
            b, u, k, art = f['fenster']; putz(-1.1, -b, .3, W + .1); putz(b, 1.1, .3, W + .1); putz(-b, b, .3, u); putz(-b, b, k, W + .1); t = .34
            for s in (-1, 1): N.f(lambda p, v: O(s * b, u + p * (k - u), -t * v), 3, 2, 'putz', zu=('r', -s * w['dx'], 0, -s * w['dz']), kachel=2.4, licht=.7); balk(N, O(s * (b + .07), u - .1, .015), O(s * (b + .07), k + .1, .015), .15, .13, oben=(w['nx'], 0, w['nz']))
            N.f(lambda p, v: O(-b + 2 * b * p, u, .02 - (t + .02) * v), 4, 2, 'dielen', zu=('r', 0, 1, 0), licht=.8); N.f(lambda p, v: O(-b + 2 * b * p, k, -t * v), 3, 2, 'putz', zu=('r', 0, -1, 0), kachel=2.4, licht=.6)
            st(w, q, u - .12, .04, 2 * b + .42, .12, .20); st(w, q, k, .02, 2 * b + .34, .14, .15)
            if not (ruine and art == 'mond'):
                for x in ((-b * .34, b * .34) if b > .6 else (0,)): balk(N, O(x, u, -.3), O(x, k, -.3), .045, .05, oben=(w['nx'], 0, w['nz']), kappe=False)
                balk(N, O(-b, u + (k - u) * .48, -.3), O(b, u + (k - u) * .48, -.3), .05, .045, kappe=False)
            for s in (-1, 1): balk(N, O(s * (b - .02), u, -.3), O(s * (b - .02), k, -.3), .05, .06, oben=(w['nx'], 0, w['nz']), kappe=False)
            if art == 'glas': N.f(lambda p, v: O(-b + 2 * b * p, u + v * (k - u), -.315), 2, 2, 'glas', uv=lambda p: (p[0] + p[2], p[1]), kachel=1, zu=hi, licht=.3); p_ = O(0, (u + k) / 2, .30); N.lampen.append([*p_, 75 if ruine else 16, 1])
        else: putz(-1.1, 1.1, .3, W + .1)
        # Riegel und Streben
        st(w, q, .30, .0, Q, .20, .16)
        if not f.get('fenster'):
            if f['schwer'] > 1.2: st(w, q, 1.40, -.02, Q, .15, .14)
            v = zu.random()
            if f['rand'] == 0 or v < .3: s = 1 if f['q'] < w['L'] / 2 else -1; balk(N, O(-s * .98, .52, -.03), O(s * .72, 2.52, -.03), .15, .12, oben=(w['nx'], 0, w['nz']), krumm=.012)
        N.f(lambda p, v: O(-1.1 + 2.2 * p, .31 * v, .055 - .02 * v), 7, 2, 'wand', kachel=2.2, rauh=.02, zu=hi); N.f(lambda p, v: O(-1.1 + 2.2 * p, .315, .04 - .06 * v), 5, 1, 'wand', kachel=2.2, zu=('r', 0, 1, 0), licht=.5)
    for w in zuege:   # Ständer und Rähm
        n = round(w['L'] / Q)
        for k in range(1, n):
            if any(f['w'] is w and f['tuer'] and abs(f['q'] - k * Q) < 1.2 for f in feld): y0 = 0
            else: y0 = .28
            balk(N, R.ort(w, k * Q, y0, -.01), R.ort(w, k * Q, W, -.01), .24, .20, oben=(w['nx'], 0, w['nz']), krumm=.010)
        st(w, w['L'] / 2, W - .24, .01, w['L'], .26, .22, krumm=.008)
    for x in (x0, x1):
        for z in (z0, z1): sx, sz = (1 if x == x0 else -1), (1 if z == z0 else -1); balk(N, (x + sx * .06, 0, z + sz * .06), (x + sx * .06, W, z + sz * .06), .26, .26)
    # Decke
    loch = None
    if ruine: c = R.X(R.w // 2) + 1.1 * (1 if zu.random() < .5 else -1); loch = lambda x, z: math.hypot((x - c) / 2.6, (z + .4) / 2.3) + .22 * math.sin(x * 3.1 + z * 2.3) < 1
    if flach:
        y = W + .085; N.f(lambda u, v: (x0 + u * LX, y, z0 + v * LZ), round(LX * 1.5), round(LZ * 1.5), 'dielen', uv=(lambda p: (p[0], p[2])) if laengs else (lambda p: (p[2], p[0])), kachel=2.1, zu=('r', 0, -1, 0), licht=.8); m = round((a1 - a0) / 1.1)
        for k in range(1, m): a = a0 + (a1 - a0) * k / m; balk(N, P(a, y - .09, b0), P(a, y - .09, b1), .17, .20, krumm=.012, kappe=False)
        balk(N, P(a0, W - .08, bm), P(a1, W - .08, bm), .28, .26, krumm=.014, kappe=False)
        for a, s in ((a0, 1), (a1, -1)): balk(N, P(a + s * .12, W - .85, bm), P(a + s * .72, W - .16, bm), .14, .16)
    else:
        first = W + hb * steil; m = round((a1 - a0) / 1.1)
        for s in (-1, 1):   # Schalung zwischen den Sparren
            sch = lambda u, v: P(a0 + (a1 - a0) * u, W + .06 + (first - W) * v, bm + s * hb * (1 - v)); nu, nv = round((a1 - a0) * 2), round(hb * 2.4); g = [[sch(i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)]; uv_ = lambda p: ((p[0], (p[1] - W) * 1.9) if laengs else (p[2], (p[1] - W) * 1.9)); zi = ('r', *P(0, -1, -s * steil))
            if not loch: N.gitter(np.array(g), 'dielen', np.array([[uv_(p) for p in r] for r in g]) / 2.1, zu=zi, licht=.75)
            else:
                for j in range(nv):   # einzelne Bretter, einige fehlen
                    i = 0
                    while i < nu:
                        if loch(*(lambda c: (c[0], c[2]))(sch((i + .5) / nu, (j + .5) / nv))) or zu.random() < .03: i += 1; continue
                        k = i
                        while k < nu and not loch(*(lambda c: (c[0], c[2]))(sch((k + .5) / nu, (j + .5) / nv))): k += 1
                        V = np.array([[sch(e / nu + (zu.uniform(-.25, .25) / nu if e in (i, k) and 0 < e < nu else 0), jj / nv) for e in range(i, k + 1)] for jj in (j, j + .97)]); N.gitter(V, 'dielen', np.array([[uv_(p) for p in r] for r in V]) / 2.1, zu=zi, licht=.75); i = k
            for k in range(m + 1):
                a = min(max(a0 + (a1 - a0) * k / m, a0 + .08), a1 - .08); q0, q1 = P(a, W - .02, bm + s * (hb + .0)), P(a, first - .06, bm)
                if loch and loch(a if laengs else bm, bm + s * hb * .3 if laengs else a): e = zu.uniform(.25, .62); q1 = tuple(np.array(q0) + (np.array(q1) - np.array(q0)) * e)
                balk(N, q0, q1, .13, .18, krumm=.010)
        balk(N, P(a0, first - .10, bm), P(a1, first - .10, bm), .16, .20, krumm=.012)
        for a in (a0, a1):   # Giebel: Putz, Ständer
            s = 1 if a == a0 else -1; n = P(s, 0, 0); N.f(lambda u, v: P(a, W + (first - W + .06) * v, bm + (2 * u - 1) * hb * (1 - v)), 14, 8, 'putz', uv=lambda p: (p[0] + p[2], p[1]), kachel=2.6, rauh=.014, zu=('r', *n)); balk(N, P(a, W, bm), P(a, first, bm), .2, .16, oben=n)
            for t in (-1, 1): balk(N, P(a, W, bm + t * hb * .5), P(a, W + (first - W) * .5, bm + t * hb * .5), .16, .13, oben=n)
            balk(N, P(a, W + (first - W) * .5, bm - hb * .5), P(a, W + (first - W) * .5, bm + hb * .5), .15, .15)
        nb_ = max(2, round((a1 - a0) / 3.3))
        for k in range(1, nb_):   # Zerrbalken mit Hängesäule und Kopfbändern
            a = a0 + (a1 - a0) * k / nb_; gebr = loch and k == nb_ // 2 and LZ > 0
            balk(N, P(a, W + .02, b0 - .02), P(a, W + .02, b1 + .02), .24, .28, krumm=.016, kappe=False); balk(N, P(a, W + .1, bm), P(a, first - .1, bm), .18, .18, krumm=.01)
            for t in (-1, 1): balk(N, P(a, W + .2, bm + t * hb * .42), P(a, first - .75, bm + t * .05), .12, .14); balk(N, P(a, W - .80, bm + t * (hb - .10)), P(a, W - .06, bm + t * (hb - .78)), .14, .15, oben=(0, 1, 0))
            y = W + (first - W) * .55; balk(N, P(a, y, bm - hb * .45), P(a, y, bm + hb * .45), .13, .16)
    R.kopf = {'tief': .9}
    if ruine and R.mond: R.kopf['stab'] = 0
    if loch: R.kopf = {**R.kopf, 'himmel': [round(c, 2), round(W + hb * steil + 1.6, 2), 0, round(LX * .8, 1), round(LZ * .9, 1)]}
    # Möbel der Karte, danach Kleinkram an freien Wänden
    stelle(R, H)
    frei = [f for f in feld if not f['tuer'] and not f.get('fenster') and f['schwer'] > 1.45 and not any(t['art'] == 'haus' and math.hypot(t['x'] - f['p'][0], t['z'] - f['p'][2]) < 1.3 for t in R.tueren)]; zu.shuffle(frei)
    for n_, f in enumerate(frei[:max(2, round(LX * LZ / 14))]):
        w = f['w']; o_ = R.ort(w, f['q'], 0, .55); p = Platz(R, o_[0], o_[2], math.atan2(w['nx'], w['nz'])); art = (0, 3, 1, 2, 3)[n_ % 5]
        if ruine and art != 0: continue
        if art in (0, 2):   # Bord mit Krügen
            for y in ((1.62, 2.05) if not flach else (1.62,)):
                p.brett(0, y, -.42, 1.5, .045, .24)
                for x in (-.6, .6): p.balk((x, y - .22, -.53), (x, y, -.34), .05, .05, kappe=False)
                x = -.62
                while x < .62:
                    if ruine and zu.random() < .6: x += .3; continue
                    if zu.random() < .75: g = zu.uniform(.85, 1.15); p.krug(x, y + .045, -.42, g); x += zu.uniform(.19, .30)
                    else: p.buecher(x, x + .22, y + .045, -.43, .15, .22); x += .32
        elif art == 1:   # Kräuter und Pfannen an der Stange
            p.balk((-.8, 2.02, -.42), (.8, 2.02, -.42), .045, .045)
            for x in np.arange(-.68, .7, .23):
                x += zu.uniform(-.04, .04); l = zu.uniform(.24, .4)
                if zu.random() < .65: p.f(lambda u, v: (x + (.012 + .065 * math.sin(v * math.pi * .8) ** 1.2) * math.cos(u * 6.283) * (1 + .25 * math.sin(u * 31)), 2.0 - l * v, -.42 + (.012 + .055 * math.sin(v * math.pi * .8) ** 1.2) * math.sin(u * 6.283)), 9, 6, 'rinde', zu=(0, 0, 1), kachel=.4, licht=.5)
                else: p.rohr([(x, 2.0, -.42), (x, 2.0 - l, -.45)], .008, 'metall', 5); p.scheibe(x, 2.0 - l - .11, -.44, .12, 'metall', .035, 16)
        else: p.kerzen(0, 1.665, -.42, 0) if False else None; p.brett(0, 1.50, -.44, .5, .05, .2); p.balk((0, 1.25, -.54), (0, 1.5, -.38), .06, .06, kappe=False); p.kerzen(0, 1.55, -.42, 5, .19, .05, 20)
    # Ecken: Fass, Säcke, Kiste. Sie stehen dicht in der Ecke und zählen als Hindernis
    for sx, sz in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        x, z = (x0 if sx < 0 else x1) - sx * .45, (z0 if sz < 0 else z1) - sz * .45
        if R.ding_nah(x, z, 1.6) or R.tuer_nah(x, z, 1.7): continue
        p = Platz(R, x, z, math.atan2(-sx, -sz)); v = zu.random()
        if v < .5: p.fass(0, 0); p.krug(.02, .81, 0, 1, 1) if not ruine else None
        elif v < .8: p.sack(-.06, 0); p.sack(.30, .12, .85)
        else: p.kasten(0, 0, 0, .62, .5, .5, 'dielen', kachel=.9); p.korb(0, .5, 0, 1.1)
        R.hind.append([round(x, 2), round(z, 2), .42])
    if not ruine:   # Teppich, Laternen an den Balken
        t = next((q for q in R.dinge if q['art'] == 'tisch'), None)
        if t and d['raum'] not in ('krug',): N.f(lambda u, v: (t['x'] + (2 * u - 1) * 1.65, .016 + .004 * math.sin(u * 17) * math.sin(v * 11), t['z'] + (2 * v - 1) * 1.12), 16, 12, 'teppich', uv=lambda p: ((p[0] - t['x']) / 3.3 + .5, (p[2] - t['z']) / 2.24 + .5), kachel=1, zu=('r', 0, 1, 0))
        nl = max(1, round((a1 - a0) / 6)); ys = 2.12
        for k in range(nl):
            a = a0 + (a1 - a0) * (k + .5) / nl + (.0 if flach else 0); c_ = P(a, ys, bm); oben = (W - .2 if flach else H(c_[0], c_[2]) - .2); laterne(R, c_[0], ys, c_[2], oben, o.get('laterne', 190))
    else:   # Schutt unter dem Loch, Mondlicht von oben, ein paar vergessene Kerzen
        for dx in (-1.2, 1.2): N.lampen.append([c + dx, 3.4, -.4, 300, 1])
        t = next((q for q in R.dinge if q['art'] == 'tisch'), None)
        if t: R.kerzen(t['x'] + .35, .86, t['z'], 5, .14, .14, 26)
        e_ = [(sx, sz) for sx in (-1, 1) for sz in (-1, 1)]; zu.shuffle(e_)
        for sx, sz in e_[:2]:
            x, z = (x0 if sx < 0 else x1) - sx * .95, (z0 if sz < 0 else z1) - sz * .55
            if not R.ding_nah(x, z, .8) and not R.tuer_nah(x, z, 1.3): R.kerzen(x, 0, z, 6, .24, .12, 22)
        for _ in range(26): x, z = c + zu.gauss(0, 1.3), -.4 + zu.gauss(0, 1.0); g = zu.uniform(.04, .15); (N.dinge.append(['brocken', x, -.01, z, zu.random() * 6, g]) if x0 + .3 < x < x1 - .3 and z0 + .3 < z < z1 - .3 and not R.tuer_nah(x, z, 1.4) else None)
        for _ in range(9):
            x, z, a = c + zu.gauss(0, 1.4), -.3 + zu.gauss(0, 1.1), zu.random() * 3; l = zu.uniform(.4, 1.1); e = (x + math.cos(a) * l, .05 + zu.random() * .10, z + math.sin(a) * l)
            if all(x0 + .3 < q < x1 - .3 for q in (x, e[0])) and all(z0 + .3 < q < z1 - .3 for q in (z, e[2])) and not R.tuer_nah(x, z, 1.6): balk(N, (x, .05, z), e, zu.uniform(.08, .2), .035, 'dielen')
        w, q = haupt[0]['w'], haupt[0]['q']; y = W
        for s, sd in ((-1.0, 3), (.95, 8)): R.wurzel([R.ort(w, q + s, 2.6, -.1), R.ort(w, q + s * 1.1, 1.9, .09), R.ort(w, q + s * .9, 1.1, .10), R.ort(w, q + s * 1.15, .4, .13), R.ort(w, q + s * 1.3, .03, .4), R.ort(w, q + s * 1.1, -.03, 1.0)], lambda u: .06 * (1 - u) ** .8 + .012, 7, 5, sd)
def laterne(R, x, y, z, oben, watt):
    N = R.N; N.rohr([(x, y + .42 + t * (oben - y - .42), z) for t in np.linspace(0, 1, 6)], .010, 'metall', 5, zacken=.4, licht=.4)
    N.dreh(x, y, z, [(.01, .0), (.13, 0), (.135, .02), (.11, .03), (.01, .035)], 'metall', 12, licht=.4); N.dreh(x, y + .28, z, [(.13, 0), (.14, .01), (.07, .09), (.03, .11), (.035, .14), (.01, .15)], 'metall', 12, licht=.4)
    for a in range(4): b = a * math.pi / 2 + .4; N.rohr([(x + .115 * math.cos(b), y + .02, z + .115 * math.sin(b)), (x + .115 * math.cos(b), y + .29, z + .115 * math.sin(b))], .008, 'metall', 5, licht=.3)
    R.kerze(x, y + .03, z, .10, .032); N.lampen.append([x, y - .10, z, watt, 0])
