"""Gebaute Möbel für alle Kulissen: Herd, Tisch, Bett, Schrank, Regal, Werkbank, Uhren, Amboss, Bank, Altar, Thron, Runentisch, Sarg, Wendeltreppe.
stelle(R) baut alles, was die Karte an festen Dingen hat, genau dort, wo es im Spiel steht, und trägt es in R.weg ein. Vorn ist bei jedem Möbel +z, die Wand liegt bei z = -.55."""
import math, random, numpy as np
from netzbau import rausch
def balk(N, p0, p1, b, h, mat='balken', oben=(0, 1, 0), kappe=True, krumm=.005, kachel=1.1, licht=.6, fase=.014, n=None):
    """Balken von p0 nach p1, b breit, h hoch (in Richtung oben), Maserung läuft längs, Kanten leicht gebrochen und von Hand behauen"""
    p0, p1 = np.array(p0, 'f8'), np.array(p1, 'f8'); L = np.linalg.norm(p1 - p0); t = (p1 - p0) / L; o = np.array(oben, 'f8'); o = np.array([0, 0, 1.]) if abs(o @ t) > .95 else o; o = o - t * (o @ t); o /= np.linalg.norm(o); s = np.cross(t, o)
    f = min(fase, b / 4, h / 4); n = n or max(1, min(9, round(L / .45))); x, y = b / 2, h / 2; q = [(-x + f, -y), (x - f, -y), (x, -y + f), (x, y - f), (x - f, y), (-x + f, y), (-x, y - f), (-x, -y + f), (-x + f, -y)]; l = np.concatenate([[0], np.cumsum([math.dist(a, c) for a, c in zip(q, q[1:])])]); v = (p0[0] * .37 + p0[1] * .53 + p0[2] * .29)
    P = np.array([[p0 + t * L * i / n + s * a + o * c for i in range(n + 1)] for a, c in q]); P = P + rausch(P * 3.1, 2) * krumm if krumm else P; P[-1] = P[0]; U = np.array([[(L * i / n / kachel + v, k / kachel + v * 1.7) for i in range(n + 1)] for k in l]); ax = np.array([[p0 + t * L * (i + .5) / n for i in range(n)]] * 8); N.gitter(P, mat, U, rohr=ax, licht=licht)
    if kappe:
        for e, r in ((0, -1), (n, 1)): m = P[:-1, e].mean(0); N.gitter(np.stack([P[:, e], np.repeat(m[None], 9, 0)]), mat, np.stack([np.array(q) * .5, np.zeros((9, 2))]) / kachel + v, zu=('r', *(t * r)), licht=licht * .7)
class Platz:
    """Eigenes Koordinatensystem eines Möbels: x nach rechts, y hoch, z nach vorn, um y gedreht wie im Spiel"""
    def __init__(s, R, x, z, ry=0, y=0): s.R, s.N, s.x, s.z, s.ry, s.y = R, R.N, x, z, ry, y; s.c, s.s = math.cos(ry), math.sin(ry); s.zu = random.Random(round(x * 31 + z * 17 + 5))
    def p(s, x, y, z): return (s.x + x * s.c + z * s.s, s.y + y, s.z - x * s.s + z * s.c)
    def r(s, x, y, z): return ('r', x * s.c + z * s.s, y, -x * s.s + z * s.c)
    def balk(s, a, b, br, ho, mat='balken', oben=(0, 1, 0), **k): balk(s.N, s.p(*a), s.p(*b), br, ho, mat, s.r(*oben)[1:], **k)
    def brett(s, x, y, z, a, b, c, mat='balken', **k):   # Mitte unten, Maserung längs der längsten Seite
        m = max(a, b, c); k.setdefault('krumm', .002)
        if m == a: s.balk((x - a / 2, y + b / 2, z), (x + a / 2, y + b / 2, z), c, b, mat, **k)
        elif m == b: s.balk((x, y, z), (x, y + b, z), a, c, mat, oben=(0, 0, 1), **k)
        else: s.balk((x, y + b / 2, z - c / 2), (x, y + b / 2, z + c / 2), a, b, mat, **k)
    def kasten(s, x, y, z, a, b, c, mat, dreh=0, **k): q = s.p(x, y, z); s.N.quader(*q, a, b, c, mat, dreh=s.ry + dreh, **k)
    def dreh(s, x, y, z, prof, mat, n=12, **k): s.N.dreh(*s.p(x, y, z), prof, mat, n, **k)
    def rohr(s, pts, r, mat, n=6, **k): s.N.rohr([s.p(*q) for q in pts], r, mat, n, **k)
    def f(s, fn, nu, nv, mat, zu=(0, 1, 0), **k): s.N.f(lambda u, v: s.p(*fn(u, v)), nu, nv, mat, zu=s.r(*zu), **k)
    def knolle(s, x, y, z, a, b, c, mat, n=10, e=.8, **k):   # weiches Kissen, Brot, Sack
        m = np.array(s.p(x, y, z)); pw = lambda q: math.copysign(abs(q) ** e, q); s.N.f(lambda u, v: s.p(x + a * pw(math.cos(u * 2 * math.pi)) * math.sin(v * math.pi) ** e, y + b * pw(math.cos(v * math.pi)), z + c * pw(math.sin(u * 2 * math.pi)) * math.sin(v * math.pi) ** e), n, max(5, n * 2 // 3), mat, rohr=np.broadcast_to(m, (max(5, n * 2 // 3), n, 3)), kachel=.8, **k)
    def scheibe(s, x, y, z, r, mat, d=.02, n=18, r0=0):   # runde Platte, zeigt nach vorn
        s.f(lambda u, v: (x + (r0 + (r - r0) * v) * math.cos(u * 2 * math.pi), y + (r0 + (r - r0) * v) * math.sin(u * 2 * math.pi), z), n, 1, mat, zu=(0, 0, 1), kachel=.6, licht=.6)
        if d: P = np.array([[s.p(x + r * math.cos(a), y + r * math.sin(a), z - d * v) for a in np.linspace(0, 2 * math.pi, n + 1)] for v in (0, 1)]); s.N.gitter(P, mat, np.array([[(a * r, v * d) for a in np.linspace(0, 6.28, n + 1)] for v in (0, 1)]), rohr=np.array([[s.p(x, y, z - d / 2)] * n]), licht=.5)
    def kerzen(s, x, y, z, n, wx=.15, wz=.08, watt=12): q = s.p(x, y, z); quer = abs(s.s) > .7; s.R.kerzen(*q, n, wz if quer else wx, wx if quer else wz, watt=watt)
    def krug(s, x, y, z, g=1., art=None, mat='ton'):
        a = s.zu.randrange(5) if art is None else art; pr = [[(.05, 0), (.075, .03), (.095, .10), (.085, .17), (.05, .22), (.045, .25), (.06, .275), (.05, .27), (.03, .2)], [(.04, 0), (.055, .01), (.055, .12), (.06, .135), (.05, .13), (.045, .03)], [(.05, 0), (.06, .02), (.10, .06), (.125, .085), (.12, .09), (.08, .05), (.01, .03)], [(.045, 0), (.065, .02), (.068, .14), (.055, .19), (.022, .235), (.02, .30), (.027, .305), (.012, .30)], [(.08, 0), (.10, .02), (.12, .12), (.115, .22), (.09, .27), (.10, .29), (.09, .30), (.07, .24)]][a]
        s.dreh(x, y, z, [(r * g, h * g) for r, h in pr], mat, 12, licht=.6)
        if a in (0, 1): t = s.zu.random() * 6; r_ = (.09 if a == 0 else .055) * g; s.rohr([(x + math.cos(t) * (r_ + .035 * g * math.sin(q * math.pi)), y + ((.21 if a == 0 else .115) - (.13 if a == 0 else .08) * q) * g, z + math.sin(t) * (r_ + .035 * g * math.sin(q * math.pi))) for q in np.linspace(0, 1, 6)], .009 * g, mat, 5, licht=.4)
    def fass(s, x, z, g=1.):
        s.dreh(x, 0, z, [(.02, .02), (.25 * g, .02), (.27 * g, 0), (.31 * g, .22 * g), (.33 * g, .42 * g), (.31 * g, .62 * g), (.27 * g, .84 * g), (.25 * g, .84 * g), (.245 * g, .80 * g), (.01, .80 * g)], 'dielen', 16, kachel=.9)
        for y, r in ((.10, .292), (.27, .322), (.58, .322), (.74, .292)): s.dreh(x, y * g, z, [(r * g, 0), (r * g + .012, .005), (r * g + .008, .05), (r * g, .055)], 'metall', 16, licht=.4)
    def sack(s, x, z, g=1.): s.knolle(x, .24 * g, z, .24 * g, .28 * g, .21 * g, 'leinen', 12, .75); s.dreh(x, .46 * g, z, [(.09 * g, 0), (.045 * g, .04 * g), (.05 * g, .06 * g), (.10 * g, .13 * g), (.03, .10 * g)], 'leinen', 9)
    def korb(s, x, y, z, g=1.): s.dreh(x, y, z, [(.02, .01), (.15 * g, 0), (.17 * g, .08 * g), (.20 * g, .17 * g), (.215 * g, .18 * g), (.19 * g, .175 * g), (.15 * g, .05 * g), (.01, .04 * g)], 'rinde', 14, kachel=.4)
    def buecher(s, x0, x1, y, z, tief=.17, hoch=.26, liegt=.1):
        x = x0
        while x < x1 - .03:
            d = s.zu.uniform(.025, .065); h = hoch * s.zu.uniform(.72, 1); m = s.zu.choice(['leder', 'leder', 'tuch', 'leinen', 'balken']); k = s.zu.uniform(.12, .3) if s.zu.random() < liegt else 0; s.kasten(x + d / 2 + k * h * .4, y, z, d, h, tief, m, kipp=-k, ohne='un', fase=.006, licht=.45); x += d + .003 + k * h * .8
    def hocker(s, x, z, g=1.):
        s.dreh(x, .43 * g, z, [(.02, 0), (.18, 0), (.195, .012), (.195, .04), (.18, .05), (.01, .048)], 'balken', 12, kachel=.7)
        for a in (.5, 2.6, 4.7): s.balk((x + .10 * math.cos(a), .44 * g, z + .10 * math.sin(a)), (x + .19 * math.cos(a), 0, z + .19 * math.sin(a)), .038, .038, kappe=False, licht=.4)
# ---------- Möbel ----------
def herd(p, q, R, H=None):
    r = R.d.get('ruine'); h1 = 1.32; oben = (H or (lambda x, z: 2.9))(*[p.p(0, 0, -.2)[k] for k in (0, 2)]) + .05
    p.kasten(0, 0, .04, 2.05, .2, 1.2, 'stein'); p.f(lambda u, v: (-.62 + 1.24 * u, .19 + v * (h1 - .1), -.42), 5, 5, 'wand', zu=(0, 0, 1), kachel=1.8, rauh=.02)
    for s in (-1, 1): p.kasten(s * .80, .18, -.06, .38, h1 - .15, .96, 'wand', kachel=1.8, fase=.03, licht=.9); p.kasten(s * .80, h1 - .13, .02, .46, .13, 1.06, 'stein')
    p.balk((-1.12, h1 + .11, .43), (1.12, h1 + .11, .43), .26, .24); p.brett(0, h1 + .23, .44, 2.3, .05, .34)
    pr = [(1.0, h1 + .02, .52), (.98, h1 + .28, .44), (.62, 2.35, .06), (.52, oben, 0)]   # Rauchfang läuft nach oben zu
    for a, b in zip(pr, pr[1:]):
        p.f(lambda u, v: ((2 * u - 1) * (a[0] + (b[0] - a[0]) * v), a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v - .0), 8, 4, 'putz', zu=(0, 0, 1), kachel=2.4, rauh=.012)
        for s in (-1, 1): p.f(lambda u, v: (s * (a[0] + (b[0] - a[0]) * v), a[1] + (b[1] - a[1]) * v, -.56 + u * (a[2] + (b[2] - a[2]) * v + .56)), 4, 4, 'putz', zu=(s, .0, 0), kachel=2.4, rauh=.012)
    p.f(lambda u, v: (-.62 + 1.24 * u, h1 + .02, -.5 + v), 3, 3, 'dunkel', zu=(0, -1, 0))
    for k in range(5): a = p.zu.uniform(-.25, .25); y = .27 + .09 * (k // 3); p.rohr([(-.36 + .04 * k, y, .02 + (k % 3 - 1) * .13), (0, y + .02, .02 + (k % 3 - 1) * .12 + a * .1), (.36 - .03 * k, y + .03 * (k % 2), .02 + (k % 3 - 1) * .13 + a * .3)], .055, 'rinde', 8, kachel=.6, zacken=.1, seed=k)
    if not r:
        p.f(lambda u, v: (-.42 + .84 * u, .215 + .05 * math.sin(u * math.pi) * math.sin(v * math.pi), -.28 + .56 * v), 8, 6, 'herdglut', rauh=.03)
        for x, y, z, g in ((-.22, .34, .0, .17), (-.06, .38, -.06, .30), (.12, .36, .02, .24), (.26, .32, -.02, .14), (.02, .33, .12, .13), (-.14, .3, .13, .09), (.2, .3, .13, .08)): p.N.flammen.append((*p.p(x, y, z), g))
        p.N.lampen.append([*p.p(0, .62, .16), 360, 0]); p.N.lampen.append([*p.p(0, .5, .62), 90, 0])
    else: p.f(lambda u, v: (-.5 + u, .2 + .1 * math.sin(u * math.pi) * math.sin(v * math.pi), -.35 + .75 * v), 8, 6, 'erde', rauh=.04)
    p.rohr([(-.6, 1.16, .02), (.6, 1.16, .02)], .016, 'metall', 6); p.rohr([(.17, 1.16, .02), (.17, .96, .02)], .01, 'metall', 5); p.dreh(.17, .70, .02, [(.02, 0), (.12, .02), (.17, .09), (.165, .18), (.14, .22), (.155, .235), (.13, .23), (.12, .16), (.01, .14)], 'metall', 16)
    p.rohr([(.17 + .14 * math.cos(a), .91 + .10 * math.sin(a), .02) for a in np.linspace(0, math.pi, 9)], .007, 'metall', 5)
    if not r: p.kerzen(-.82, h1 + .28, .44, 3, .12, .05); p.krug(.55, h1 + .28, .44, 1., 0); p.krug(.80, h1 + .28, .45, .9, 4); p.krug(.98, h1 + .28, .42, 1., 1)
    for k in range(3): p.rohr([(1.02, .28 + .0 * k, .1 + .13 * k), (1.36, .28, .1 + .13 * k)], .055, 'rinde', 7, kachel=.6) if False else None
def tisch(p, q, R):
    r = R.d.get('ruine')
    for k in range(4): p.brett(0, .80, -.375 + .25 * k, 1.74 - .02 * (k % 2), .06, .243, krumm=.004)
    for s in (-1, 1):
        p.brett(s * .64, .72, 0, .09, .08, .92); p.brett(s * .64, 0, 0, .10, .08, .82)
        for c in (-1, 1): p.balk((s * .64, .06, c * .30), (s * .64, .74, c * .16), .08, .09, kappe=False)
    p.balk((-.62, .30, 0), (.62, .30, 0), .05, .11)
    if r: p.krug(-.4, .86, .1, .9, 2); return
    p.hocker(-1.10, .04); p.hocker(1.10, -.05); p.kerzen(.30, .86, 0, 4, .11, .11, 20)
    p.krug(-.38, .86, .14, 1.15, 2); p.krug(-.10, .86, -.26, 1., 1); p.krug(.62, .86, -.28, 1.05, 0); p.dreh(-.55, .86, -.22, [(.01, .004), (.13, 0), (.155, .02), (.15, .024), (.01, .01)], 'ton', 16)
    if q.get('bier'):
        for a, b in ((-.62, .3), (.05, .32), (.66, .22)): p.krug(a, .86, b, 1.1, 1, 'balken')
    else: p.knolle(-.54, .91, -.22, .12, .06, .08, 'leder', 10); p.kasten(.66, .86, .26, .2, .045, .15, 'leder', dreh=.4, fase=.006)
def bett(p, q, R):
    r = R.d.get('ruine')
    for x in (-.95, .95): p.brett(x, 0, -1.0, .13, 1.42, .13); p.brett(x, 0, 1.02, .12, .86, .12); p.dreh(x, 1.42, -1.0, [(.05, 0), (.075, .05), (.05, .11), (.01, .13)], 'balken', 10); p.dreh(x, .86, 1.02, [(.045, 0), (.07, .045), (.045, .10), (.01, .115)], 'balken', 10); p.balk((x, .32, -.95), (x, .32, .97), .06, .22)
    for k in range(4): p.brett(0, .42 + .215 * k, -1.0, 1.82, .20, .05)
    p.balk((-.98, 1.32, -1.0), (.98, 1.32, -1.0), .10, .12); p.brett(0, .30, 1.02, 1.82, .34, .05)
    if r: p.f(lambda u, v: (-.9 + 1.8 * u, .30 + .04 * math.sin(u * 7) * math.sin(v * 5), -.95 + 1.9 * v), 10, 10, 'leinen', rauh=.03); return
    p.f(lambda u, v: (-.9 + 1.8 * u, .53 - .10 * (abs(2 * u - 1) ** 8) + .02 * math.sin(u * 9 + v * 4), -.95 + 1.9 * v), 14, 10, 'leinen', kachel=.9)
    for x in (-.42, .44): p.knolle(x, .60, -.70, .36, .085, .22, 'leinen', 16, .7)
    def decke(u, v):   # Decke hängt an den Seiten herunter und wirft Falten
        x = (2 * u - 1) * 1.28; z = -.38 + 1.36 * v; s = abs(x); fa = .018 * math.sin(z * 9 + s * 2) + .014 * math.sin(x * 6 + z * 4)
        if s < .88: return (x, .60 + .025 * math.cos(x * 1.6) + fa, z)
        t = min(1, (s - .88) / .40); return (math.copysign(.88 + .125 * math.sin(min(1, t * 2.2) * math.pi / 2) + .03 * math.sin(z * 11) * t, x), .60 - .36 * t ** 1.3 + fa * (1 - t), z)
    p.f(decke, 30, 14, 'tuch', kachel=.7); p.f(lambda u, v: (-.94 + 1.88 * u, .635 + .025 * math.sin(v * math.pi) + .012 * math.sin(u * 14), -.52 + .26 * v), 18, 5, 'leinen', kachel=.8)
def schrank(p, q, R):
    r = R.d.get('ruine'); p.brett(0, 0, -.18, 1.56, .14, .76); p.kasten(0, .14, -.20, 1.44, 2.0, .68, 'dielen', kachel=1.1, licht=.8)
    for x in (-.70, 0, .70): p.brett(x, .14, .155, .10 if x else .07, 2.0, .05)
    for y in (.16, 1.12, 2.02):
        for s in (-1, 1): p.brett(s * .355, y, .15, .62, .10, .04)
    for y, h in ((2.14, .07), (2.21, .06), (2.27, .05)): p.brett(0, y, -.18 + .02, 1.52 + (y - 2.14) * 1.6, h, .74 + (y - 2.14) * 1.2)
    for s in (-1, 1):
        for y in (.45, 1.75): p.kasten(s * .58, y, .185, .20, .045, .015, 'metall', fase=.004, licht=.4)
        p.rohr([(s * .10 + .028 * math.cos(a), 1.08 + .035 * math.sin(a), .20) for a in np.linspace(0, 2 * math.pi, 10)], .006, 'messing', 5, licht=.4)
    if not r: p.korb(-.42, 2.32, -.12, 1.); p.krug(.10, 2.32, -.1, 1.1, 4); p.krug(.40, 2.32, -.05, 1.15, 0)
def regal(p, q, R):   # Bücherwand der Burg
    for x in (-1.02, 1.02): p.brett(x, 0, -.28, .10, 3.15, .46)
    p.f(lambda u, v: (-1 + 2 * u, 3.1 * v, -.50), 2, 3, 'dielen', zu=(0, 0, 1), kachel=1.4)
    for y in (.06, .62, 1.18, 1.74, 2.30, 2.86): p.brett(0, y, -.28, 1.98, .05, .44)
    for k, y in enumerate((.11, .67, 1.23, 1.79, 2.35)):
        if k == 2: p.buecher(-.94, .10, y, -.24, .26, .40); p.krug(.34, y, -.2, 1.2, 4, 'messing'); p.dreh(.68, y, -.2, [(.05, 0), (.06, .02), (.02, .05), (.09, .12), (.115, .20), (.09, .29), (.05, .31), (.01, .31)], 'leinen', 14)
        else: p.buecher(-.94, .94, y, -.24, .26, .42)
    p.brett(0, 3.12, -.26, 2.26, .10, .56); p.brett(0, 3.22, -.26, 2.36, .06, .62); p.kerzen(-.6, 3.28, -.15, 3, .1, .05, 8)
def werkbank(p, q, R):
    for k in range(4): p.brett(0, .82, -.36 + .22 * k, 1.8, .08, .214, krumm=.004)
    for x in (-.74, .74):
        for z in (-.36, .3): p.brett(x, 0, z, .11, .83, .11)
        p.brett(x, .16, -.03, .08, .09, .62)
    p.brett(0, .24, -.05, 1.6, .035, .6); p.brett(0, .68, .32, 1.6, .14, .05)
    for _ in range(9):   # Rädchen
        r = p.zu.uniform(.035, .10); x, z = p.zu.uniform(-.75, .75), p.zu.uniform(-.25, .25); p.dreh(x, .90, z, [(r * .3, .012), (r * .75, .012), (r * .8, .016), (r, .016), (r, 0)], 'messing', 14, licht=.5)
    p.brett(.52, .90, -.12, .34, .24, .22); p.scheibe(.52, 1.03, .0, .085, 'leinen', 0); p.scheibe(.52, 1.03, .004, .095, 'messing', 0, r0=.08); p.kerzen(-.60, .90, -.16, 3, .08, .08, 13); p.krug(-.3, .90, -.25, .9, 1)
    p.kasten(-.4, .275, -.05, .5, .26, .4, 'dielen', kachel=.8); p.korb(.35, .275, -.05, 1.1); p.brett(0, 1.45, -.44, 1.7, .04, .2)
    for x in (-.6, -.1): p.krug(x, 1.49, -.42, .9)
    p.buecher(.2, .72, 1.49, -.44, .14, .22)
    for k, x in enumerate((-.7, -.45, -.2, .1, .4, .66)): p.rohr([(x, 1.42, -.50), (x, 1.42 - .16 - .04 * (k % 3), -.50)], .012, 'balken', 6, licht=.4); p.kasten(x, 1.42 - .24 - .04 * (k % 3), -.50, .05, .08, .03, 'metall', fase=.006, licht=.4)
def uhren(p, q, R):
    def uhr(x, y, r):
        p.scheibe(x, y, -.43, r, 'balken', .11, 24); p.scheibe(x, y, -.425, r * .82, 'leinen', 0, 24); p.rohr([(x + r * .84 * math.cos(a), y + r * .84 * math.sin(a), -.42) for a in np.linspace(0, 2 * math.pi, 25)], .018, 'messing', 6)
        for k in range(12): a = k * .5236; p.balk((x + math.sin(a) * r * .60, y + math.cos(a) * r * .60, -.418), (x + math.sin(a) * r * .74, y + math.cos(a) * r * .74, -.418), .014, .006, 'metall', krumm=0, licht=.3, n=1)
        for a, l in ((.55, .55), (-1.4, .38)): p.balk((x, y, -.412), (x + math.sin(a) * r * l, y + math.cos(a) * r * l, -.412), .018, .008, 'metall', krumm=0, licht=.3, n=1)
    uhr(-.62, 2.02, .34); uhr(.62, 1.86, .28); uhr(.08, 1.62, .20)
    # Standuhr mit Pendel
    p.brett(.08, 0, -.34, .46, .22, .34); p.brett(.08, .22, -.36, .36, .98, .26); p.scheibe(.08, .80, -.222, .055, 'messing', 0, 14); p.balk((.08, 1.1, -.222), (.08, .82, -.222), .012, .006, 'messing', krumm=0, n=1); p.brett(.08, 1.20, -.36, .44, .05, .32)
    p.brett(0, 2.52, -.44, 1.7, .05, .2); p.krug(-.6, 2.57, -.42, 1, 3); p.krug(.1, 2.57, -.42, 1, 4); p.krug(.5, 2.57, -.42, .9, 0)
def amboss(p, q, R):
    p.dreh(0, 0, 0, [(.42, 0), (.40, .1), (.37, .3), (.36, .58), (.34, .60), (.01, .60)], 'rinde', 16, kachel=.7)
    for y in (.12, .46): p.dreh(0, y, 0, [(.375, 0), (.40, .005), (.395, .05), (.37, .055)], 'metall', 16, licht=.4)
    p.kasten(0, .60, 0, .52, .07, .32, 'metall', fase=.02); p.kasten(0, .67, 0, .30, .10, .19, 'metall', fase=.03); p.kasten(-.06, .77, 0, .70, .15, .24, 'metall', fase=.015, licht=1); p.rohr([(.28, .85, 0), (.42, .865, 0), (.56, .885, 0), (.68, .905, 0)], lambda t: .072 * (1 - t) ** .6 + .006, 'metall', 12)
    p.balk((-.30, .945, .02), (.12, .945, .08), .03, .03); p.kasten(-.30, .92, .02, .07, .07, .17, 'metall', dreh=.15)
def kirchbank(p, q, R):   # Bank blickt nach -z (zum Altar)
    p.brett(0, .43, -.02, 1.92, .055, .42); p.brett(0, .72, .24, 1.92, .22, .035); p.brett(0, .50, .24, 1.92, .16, .03); p.balk((-.98, .98, .25), (.98, .98, .25), .09, .07); p.brett(0, .14, -.10, 1.88, .05, .1)
    for s in (-1, 1): p.brett(s * .95, 0, .02, .07, .46, .50); p.brett(s * .95, .44, .20, .075, .56, .16); p.dreh(s * .95, 1.0, .22, [(.04, 0), (.06, .035), (.035, .08), (.01, .09)], 'balken', 9)
def kreuz(p, y, z, h=1.9, mat='messing', d=.07):
    m = y + h * .68; p.balk((0, y, z), (0, y + h, z), d, d * .8, mat, krumm=0); p.balk((-h * .30, m, z), (h * .30, m, z), d, d * .8, mat, oben=(0, 1, 0), krumm=0)
    for x, e in ((0, y + h), (-h * .30, m), (h * .30, m)): p.knolle(x, e, z, d * .95, d * .95, d * .7, mat, 10, 1)
    w = np.linspace(0, 2 * math.pi, 25); p.rohr([(h * .13 * math.cos(a), m + h * .13 * math.sin(a), z) for a in w], d * .22, mat, 6)
def kirchaltar(p, q, R):
    p.kasten(0, 0, 0, 3.0, .16, 1.5, 'stein', fase=.03); p.kasten(0, .16, 0, 2.5, .10, 1.0, 'stein', fase=.03); p.kasten(0, .26, 0, 2.3, .72, .82, 'stein', fase=.02, licht=1); p.kasten(0, .98, 0, 2.64, .13, 1.04, 'stein', fase=.03, licht=1)
    for x in (-1.0, -.5, 0, .5, 1.0): p.dreh(x, .27, .41, [(.075, 0), (.075, .05), (.05, .08), (.045, .55), (.06, .60), (.075, .66), (.075, .70)], 'stein', 10)
    p.f(lambda u, v: (-.62 + 1.24 * u, 1.118 if v < .55 else 1.118 - 1.35 * (v - .55), -.50 + 1.03 * min(1, v / .55) + .012 * math.sin(u * 16) * max(0, v - .55) * 3), 24, 14, 'leinen', kachel=.8)
    p.f(lambda u, v: (-.20 + .40 * u, 1.124 if v < .5 else 1.124 - 1.5 * (v - .5), -.50 + 1.045 * min(1, v / .5) + .01 * math.sin(u * 8) * max(0, v - .5) * 3), 8, 14, 'tuch', kachel=.6)
    p.kasten(0, 1.11, -.34, .42, .13, .26, 'stein'); kreuz(p, 1.24, -.34, 1.75, 'messing', .075)
    for s in (-1, 1): p.kerzen(s * 1.02, 1.11, -.05, 5, .20, .26, 13); p.dreh(s * .55, 1.11, -.22, [(.07, 0), (.075, .02), (.025, .05), (.02, .30), (.06, .33), (.065, .35), (.01, .35)], 'messing', 12); q_ = p.p(s * .55, 1.45, -.22); R.kerze(*q_, .26, .03); R.N.lampen.append([q_[0], q_[1] + .36, q_[2], 16, 0])
    p.dreh(.28, 1.12, .12, [(.055, 0), (.06, .015), (.018, .05), (.016, .10), (.05, .14), (.062, .20), (.058, .23), (.045, .16), (.01, .13)], 'messing', 14); p.kasten(-.25, 1.125, .12, .34, .05, .25, 'leder', dreh=.12, fase=.01)
def thron(p, q, R):
    p.kasten(0, 0, .30, 3.5, .15, 2.5, 'stein', fase=.03, licht=1); p.kasten(0, .15, .12, 2.7, .15, 1.8, 'stein', fase=.03, licht=1); y = .30
    p.f(lambda u, v: (-.55 + 1.1 * u, (.312 if v < .42 else .165 if v < .68 else .012) if v < .97 else .012, -.1 + 2.3 * v), 8, 40, 'tuch', kachel=.8)
    p.brett(0, y + .30, -.12, 1.30, .14, .95); p.kasten(0, y + .02, -.16, 1.12, .3, .8, 'balken')
    for s in (-1, 1):
        p.brett(s * .62, y, .28, .15, .50, .15); p.brett(s * .62, y + .50, .26, .10, .32, .10); p.balk((s * .62, y + .86, -.60), (s * .62, y + .86, .40), .15, .11); p.knolle(s * .62, y + .90, .42, .10, .10, .10, 'messing', 12, 1)
        p.brett(s * .66, y, -.62, .17, 3.05, .17); p.dreh(s * .66, y + 3.05, -.62, [(.10, 0), (.12, .05), (.07, .12), (.085, .2), (.03, .5), (.004, .85)], 'balken', 9); p.balk((s * .62, y + .42, -.55), (s * .62, y + .80, .2), .05, .3)
    for k in range(5): p.brett(-.44 + .22 * k, y + .4, -.62, .21, 2.35 + .35 * (1 - abs(k - 2) / 2), .07)
    p.f(lambda u, v: (-.42 + .84 * u, y + .62 + 1.75 * v, -.555 + .05 * math.sin(u * math.pi) * math.sin(v * math.pi) ** .5), 12, 12, 'tuch', zu=(0, 0, 1), kachel=.6); p.knolle(0, y + .50, -.10, .52, .09, .40, 'tuch', 16, .6)
    pt = [(-.66 + 1.32 * t, y + 2.75 + .62 * math.sin(t * math.pi) ** .8, -.60) for t in np.linspace(0, 1, 15)]; p.rohr(pt, .06, 'balken', 8); p.scheibe(0, y + 2.98, -.55, .17, 'messing', .05, 18); p.scheibe(0, y + 2.98, -.545, .10, 'tuch', 0, 14)
    for s in (-1, 1): p.kerzen(s * 1.42, .15, .75, 5, .14, .14, 14)
def runentisch(p, q, R):
    p.dreh(0, 0, 0, [(1.15, 0), (1.15, .10), (1.02, .14), (.55, .30), (.42, .45), (.46, .70), (.75, .88), (1.22, .96), (1.32, 1.0), (1.34, 1.10), (1.26, 1.13), (1.20, 1.115), (.01, 1.115)], 'stein', 24, licht=1)
    p.rohr([(1.08 * math.cos(a), 1.12, 1.08 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 33)], .012, 'messing', 5)
    for k in range(6): a = k * 1.047; p.dreh(.86 * math.sin(a), 1.115, .86 * math.cos(a), [(.16, 0), (.155, .02), (.13, .03), (.12, .01), (.01, .008)], 'messing', 18); b = a + 2.094; p.rohr([(.62 * math.sin(a), 1.118, .62 * math.cos(a)), (.62 * math.sin(b), 1.118, .62 * math.cos(b))], .010, 'messing', 4)
    p.rohr([(.62 * math.cos(a), 1.118, .62 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 33)], .010, 'messing', 4); p.kerzen(-.25, 1.115, -.28, 3, .10, .10, 12); p.krug(.30, 1.115, -.2, 1, 3, 'messing')
def ruhe(p, q, R):   # Sarg des Hausherrn
    k = [(-.36, -1.12), (.36, -1.12), (.60, -.50), (.42, 1.12), (-.42, 1.12), (-.60, -.50), (-.36, -1.12)]
    def ring(y0, y1, g0, g1, mat):
        for a, b in zip(k, k[1:]):
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); p.f(lambda u, v: (lambda g: ((a[0] + (b[0] - a[0]) * u) * g, y0 + (y1 - y0) * v, (a[1] + (b[1] - a[1]) * u) * g))(g0 + (g1 - g0) * v), 4, 2, mat, zu=(m[0], .35 * (g0 > g1), m[1]), kachel=1.1)
    def deckel(y, g, mat): p.f(lambda u, v: (lambda z, w: ((2 * u - 1) * w * g, y, z * g))(-1.12 + 2.24 * v, np.interp(-1.12 + 2.24 * v, [-1.12, -.5, 1.12], [.36, .60, .42])), 4, 12, mat, kachel=1.1)
    p.kasten(0, 0, 0, 1.5, .18, 2.6, 'stein', fase=.03); ring(.18, .24, 1.06, 1.06, 'balken'); deckel(.24, 1.06, 'balken'); ring(.24, .74, .94, 1.0, 'balken'); ring(.74, .80, 1.08, 1.08, 'balken'); ring(.80, .95, 1.06, .80, 'balken'); deckel(.95, .80, 'balken'); kr = Platz(R, *p.p(0, 0, 0)[::2], p.ry, p.y)
    kr.balk((0, .962, -.75), (0, .962, .7), .06, .02, 'messing', krumm=0); kr.balk((-.27, .962, -.40), (.27, .962, -.40), .06, .02, 'messing', krumm=0)
    for s in (-1, 1):
        for z, w in ((-.5, .60), (.1, .54), (.65, .48)): p.rohr([(s * (w + .02 + .05 * math.sin(a)), .50 - .06 * math.cos(a) * 0 + .0, z + .11 * math.cos(a)) for a in np.linspace(0, math.pi, 8)], .013, 'messing', 5)
    p.kerzen(.62, .18, 1.18, 3, .06, .06); p.kerzen(-.62, .18, 1.18, 3, .06, .06)
def dach(p, q, R):   # Wendeltreppe nach oben
    n = 15; H = 4.8; p.dreh(0, 0, 0, [(.26, 0), (.26, .1), (.17, .16), (.17, H)], 'stein', 14)
    for i in range(n):
        a = i * .42; y = .12 + i * .31
        for t, z in ((1, 0),): 
            kante = lambda r, d: (r * math.cos(a + d), r * math.sin(a + d))
            for h, zu in ((y, (0, 1, 0)), (y - .14, (0, -1, 0))): p.f(lambda u, v: (lambda r, d: ((.12 + 1.2 * r) * math.cos(a + d), h, (.12 + 1.2 * r) * math.sin(a + d)))(v, -.25 + .5 * u), 5, 3, 'stein', zu=zu, kachel=1.2)
            p.f(lambda u, v: (1.32 * math.cos(a - .25 + .5 * u), y - .14 + .14 * v, 1.32 * math.sin(a - .25 + .5 * u)), 5, 1, 'stein', zu=(math.cos(a), 0, math.sin(a)))
            for d in (-.25, .25): p.f(lambda u, v: ((.12 + 1.2 * u) * math.cos(a + d), y - .14 + .14 * v, (.12 + 1.2 * u) * math.sin(a + d)), 3, 1, 'stein', zu=(-math.sin(a + d) * d * 4, 0, math.cos(a + d) * d * 4))
    p.rohr([(1.26 * math.cos(i * .42), 1.05 + i * .31, 1.26 * math.sin(i * .42)) for i in np.linspace(0, n - 1, 40)], .028, 'metall', 6)
    for i in range(0, n): a = i * .42; p.rohr([(1.26 * math.cos(a), .12 + i * .31, 1.26 * math.sin(a)), (1.26 * math.cos(a), 1.05 + i * .31, 1.26 * math.sin(a))], .013, 'metall', 5, licht=.35)
BAUT = dict(herd=herd, tisch=tisch, bett=bett, schrank=schrank, regal=regal, werkbank=werkbank, uhren=uhren, amboss=amboss, kirchbank=kirchbank, kirchaltar=kirchaltar, thron=thron, runentisch=runentisch, ruhe=ruhe, dach=dach)
AN_WAND = ('schrank', 'herd', 'regal', 'uhren', 'werkbank', 'thron')
def drehung(R, q):   # wie in ort.js
    i, j = q['i'], q['j']; return 0 if not R.F(i, j - 1) else math.pi / 2 if not R.F(i - 1, j) else -math.pi / 2 if not R.F(i + 1, j) else math.pi if not R.F(i, j + 1) else 0
def stelle(R, H=None):
    for q in R.dinge:
        f = BAUT.get(q['art'])
        if not f: continue
        p = Platz(R, q['x'], q['z'], drehung(R, q) if q['art'] in AN_WAND or q['art'] in ('bett', 'ruhe') else 0); R.weg.add(q['art']); f(p, q.get('q', q), R, H) if f is herd else f(p, q.get('q', q), R)
