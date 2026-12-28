"""Die Krone der hohlen Alten: drei abgebrochene Astgabeln im Freien, ohne Wand und Dach. Himmel, Tal, Äste und Laub baut hohl.js zur Laufzeit.
Jede Insel ist ein Stern um ihre Mitte: oben Laub, am Rand Wurzelwülste, darunter läuft die Rinde ins Dunkel."""
import math, numpy as np
from raumbau import *
from stil_wurzel import feld
def baue(R, o):
    N, zu = R.N, R.zuf; R.S = 8.; R.H = lambda x, z: 8.; alt = N.gitter
    def krumm(P, mat, uv, zu=None, rohr=None, **k): return alt(feld(P), mat, uv, zu=zu, rohr=rohr, **k)
    # Inseln: zusammenhängende Felder. Die Zeile vor der Tür ist eine eigene, sonst ist die Form kein Stern
    frei = {(i, j) for j in range(R.h) for i in range(R.w) if R.F(i, j) not in (0, LOCH, UNS)}; tz = max(j for _, j in frei); ins = [{q for q in frei if q[1] == tz}]; rest = frei - ins[0]
    while rest:
        a = [min(rest)]; g = set(a)
        while a: i, j = a.pop(); n = [q for q in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)) if q in rest and q not in g]; g |= set(n); a += n
        ins.append(g); rest -= g
    NW = 72
    for nr, g in enumerate(ins):
        kern = [q for q in g if sum((q[0] + a, q[1] + b) in g for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) >= 3] or list(g); cx, cz = R.X(np.mean([q[0] for q in kern])), R.Z(np.mean([q[1] for q in kern])); w = np.linspace(0, 2 * math.pi, NW + 1); r = []
        for a in w:
            d = 0
            while R.ij(cx + math.cos(a) * d, cz + math.sin(a) * d) in g: d += .05
            r.append(d + .3)
        r = np.array(r[:-1]); k = np.exp(-(np.arange(-4, 5) / 1.7) ** 2); k /= k.sum(); g_ = sum(np.roll(r, s) * k[s + 4] for s in range(-4, 5)); r = np.maximum(g_, r - .45) + .10 * np.sin(np.arange(NW) * 2 * math.pi / NW * 7 + nr) + .06 * np.sin(np.arange(NW) * 2 * math.pi / NW * 17); r = np.append(r, r[0]); y0 = -.02 if nr == 0 else 0; stamm = len(g) > 12
        rad = lambda a, r=r: float(np.interp((a % (2 * math.pi)) / (2 * math.pi) * NW, np.arange(NW + 1), r)); P_ = lambda a, f, y, cx=cx, cz=cz, rad=rad: (cx + math.cos(a) * rad(a) * f, y, cz + math.sin(a) * rad(a) * f)
        N.gitter = krumm
        # Deckel aus Laub, je Achtel ein Blatt der Lichtkarte
        for e in range(8): N.f(lambda u, v, e=e: P_((e + u) * math.pi / 4, .02 + .98 * v, y0), 9, max(8, round(r.max() / .4)), 'laub', uv=lambda p: (p[0], p[2]), kachel=2.6, zu=('r', 0, 1, 0), licht=1.1)
        # Rand und Unterseite
        pr = [(1, 0), (1.035, -.10), (1.05, -.45), (1.0, -1.2), (.94, -2.6), (.98, -6), (1.05, -13), (1.25, -30)] if stamm else [(1, 0), (1.04, -.10), (1.06, -.45), (.98, -1.1), (.80, -2.2), (.52, -3.6), (.34, -4.6)] if nr else [(1, 0), (1.03, -.1), (1.04, -.6), (.98, -2), (.92, -6), (.9, -14)]
        L = np.concatenate([[0], np.cumsum([math.hypot((a[0] - b[0]) * r.mean(), a[1] - b[1]) for a, b in zip(pr, pr[1:])])]); nv = 46 if stamm else 26
        for e in range(6):
            tt = np.linspace(0, 1, nv + 1) ** 1.6 * L[-1]; ww = np.linspace(e, e + 1, 13) * math.pi / 3; F_ = np.interp(tt, L, [q[0] for q in pr]); Y_ = np.interp(tt, L, [q[1] for q in pr]); P = np.array([[P_(a, f * (1 + .05 * math.sin(a * 11 + nr) * min(1, -y)), y + y0) for a in ww] for f, y in zip(F_, Y_)]); U = np.array([[(a * r.mean() / 1.7, t / 1.7) for a in ww] for t in tt]); N.gitter(P, 'rinde', U, rohr=np.array([[(cx, (a[0][1] + b[0][1]) / 2 - .3, cz)] * 12 for a, b in zip(P, P[1:])]), licht=.42)
        N.gitter = alt
        # Wülste am Rand, einige kippen über die Kante und hängen
        for s in range(round(r.mean() * 7)):
            a0 = s * 2 * math.pi / round(r.mean() * 7) + zu.uniform(-.1, .1); l = zu.uniform(.5, 1.1); v = zu.uniform(-.02, .05); dk = zu.uniform(.09, .21); haengt = zu.random() < .45; pt = []
            for t in np.linspace(0, 1, 7): pt.append(P_(a0 + l * t, 1 + v + (.05 * max(0, t - .55) if haengt else 0), y0 + .07 - .3 * abs(2 * t - 1) ** 4 - (6.5 * max(0, t - .6) ** 1.4 if haengt else 0)))
            R.wurzel(pt, lambda u, dk=dk: dk * (1 - .6 * abs(2 * u - 1)), 7, 3, s + nr * 40)
        if not stamm and nr:   # der Ast, der die Insel trägt, läuft hinab zum Stamm
            R.wurzel([(cx, -2.4, cz), (cx * .93, -5, cz + .8), (cx * .72, -9, cz + 3), (cx * .4, -14, cz + 6), (cx * .1, -20, cz + 8)], lambda u: 1.35 + .9 * u, 14, 6, nr * 9)
            sg = 1 if cx > 0 else -1
            for q in range(5):   # abgerissene Splitter an der Außenseite
                a = (0 if sg > 0 else math.pi) + (q - 2) * .33; h = zu.uniform(.8, 2.6); p = P_(a, 1.03, 0); R.wurzel([(p[0], -.8, p[2]), (p[0] + sg * .10, h * .35, p[2]), (p[0] + sg * .25, h * .75, p[2] + .1), (p[0] + sg * .5, h, p[2] + .15)], lambda u: .34 * (1 - u) ** .8 + .015, 7, 4, q + nr * 7)
    # Der Knorren mit der Tür: vorn eine Wand mit Bogen, dahinter eine halbe Kuppel
    N.gitter = krumm; t = R.tueren[0]; w = [q for q in R.zuege(lambda f: f not in (0, LOCH, UNS), lambda f: f == 0)][0]; B, HO, zt = 4.7, 4.5, t['z']
    H = lambda x, z: .05 + HO * math.sqrt(max(0, 1 - ((x - t['x']) / B) ** 2)); q = (t['x'] - w['x']) * w['dx']; w = dict(w, x=w['x'] + w['dx'] * (q - B), L=2 * B)
    R.wand(w, H, [dict(q=B, b=.95, u=0, k=1.9, h=1.05, t=1.5, hinten='dunkel')], mat='rinde', kachel=1.7, rauh=0, fein=Q / 7, laibung='rinde', rahmen='rinde')
    N.f(lambda u, v: (t['x'] - B * math.cos(math.pi * u), .05 + HO * math.sin(math.pi * u) * math.cos(v * math.pi / 2), zt + 3.4 * math.sin(v * math.pi / 2) * math.sin(math.pi * u) ** .6), 34, 16, 'rinde', kachel=1.7, zu=('r', 0, 1, .5), licht=.6); N.gitter = alt
    for k in range(18):   # Wurzeln fallen vom Scheitel über den Bogen
        s = -1 if k % 2 else 1; e = 1.15 + (k // 2) * .42 + zu.uniform(-.16, .16); g = zu.uniform(.07, .26); y1 = H(t['x'] + e, 0)
        R.wurzel([(t['x'] + s * e * .35, HO * .98, zt + .9), (t['x'] + s * e * .55, HO * .97, zt - .02), (t['x'] + s * (e * .8 + .12 + zu.uniform(-.25, .25)), max(.5, y1 * .80), zt - zu.uniform(.12, .34)), (t['x'] + s * (e + zu.uniform(-.12, .32)), y1 * .42, zt - zu.uniform(.10, .34)), (t['x'] + s * (e + .12), .16, zt - .28), (t['x'] + s * (e + .3), -.1, zt - .75 - .4 * zu.random())], lambda u, g=g: g * (.6 + .4 * min(1, u * 2)) * (1 if u < .8 else 1 - .7 * (u - .8) / .2), 8, 5, 200 + k)
    for k in range(6):   # drei quer, damit nichts wie ein Vorhang fällt
        s = -1 if k % 2 else 1; y = 3.15 + k * .16; R.wurzel([(t['x'] - s * (2.6 - k * .1), y - 1.3, zt - .22), (t['x'] - s * 1.3, y - .25, zt - .30), (t['x'], y + .1, zt - .26), (t['x'] + s * 1.5, y - .15, zt - .34), (t['x'] + s * 2.9, y - 1.5, zt - .24), (t['x'] + s * 3.6, .1, zt - .5)], lambda u: .15 * (1 - .7 * abs(2 * u - 1)) + .03, 8, 5, 260 + k)
    for s in (-1, 1): R.kerzen(t['x'] + s * 2.15, .02, zt - .62, 7, .24, .16, watt=26)
    R.schatten = []; r_ = np.array([.42, .50, -.76]) / .5
    for g in ins:   # Astwerk über jeder Insel, zum Mond hin versetzt: sein Schatten liegt genau auf dem Laub
        for i, j in sorted(g)[::3]:
            y = zu.uniform(4, 8); p = np.array([R.X(i), 0, R.Z(j)]) + r_ * y + np.array([zu.uniform(-1, 1), 0, zu.uniform(-1, 1)]); a = zu.uniform(0, 6.28); w = [p]
            for k in range(7): a += zu.uniform(-.45, .45); w.append(w[-1] + np.array([math.cos(a) * .7, zu.uniform(-.15, .25), math.sin(a) * .7]))
            R.schatten.append((w, .13))
            for k in (2, 3, 4, 5, 6):
                b = a + zu.uniform(-1.6, 1.6); v = [w[k]]
                for _ in range(4): b += zu.uniform(-.4, .4); v.append(v[-1] + np.array([math.cos(b) * .4, .08, math.sin(b) * .4]))
                R.schatten.append((v, .045))
    r = np.array([.42, .50, -.76]); r /= np.linalg.norm(r); R.mond = dict(loch=1, frei=1, x=round(float(r[0] / r[1] * 20), 2), y=20, z=round(float(r[2] / r[1] * 20), 2), r0=70, r=[float(v) for v in r]); R.weg.update(('saeule',))
