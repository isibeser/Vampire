"""Stein: Gruft, Halle, Altar, Schreine, Brunnen, Kirche. Gewölbe mit Rippen, Bündelpfeiler, Mondfenster, Nischen."""
import math, numpy as np
from raumbau import *
import moebel
def teile_auf(a, b, n0, meiden=(), soll=4.9, ungerade=False):
    L = b - a; n = max(1, round(L / soll)); best = None
    for m in {n, n + 1, max(1, n - 1)}:
        if ungerade and m % 2 == 0: continue
        for mitte in (1, 1.25, .8, 1.5):
            g = np.array([mitte if abs(i - (m - 1) / 2) < .6 else 1. for i in range(m)]); c = a + np.concatenate([[0], np.cumsum(g)]) / g.sum() * L; e = sum(max(0, 1.75 - abs(q - x)) * 4 for x in c[1:-1] for q in meiden) + abs(L / m - soll) * .5 + abs(mitte - 1) * .2
            if best is None or e < best[0] - 1e-6: best = (e, c)
    return [float(x) for x in best[1]]
def steg(R, i, j, zu):
    """Der eingestürzte Steg im Abgrund: Lager im Graben, vier Pfosten mit Kettenresten, Bordstein überall sonst, eiserne Schienen vom Stein bis zur Lücke"""
    N = R.N; x, z = R.X(i), R.Z(j); h = Q / 2; ez = 1 if R.F(i, j + 1) else -1
    # Das Lager: ein gemauerter Pfeiler mit Kragsteinen. Oben genau so tief, dass der Stein bündig liegt
    for k in range(9): b = 1.62 + .05 * math.sin(k * 2.3); N.quader(x + zu.uniform(-.03, .03), -6 + k * .5, z, b, .485, 1.72 + .05 * math.cos(k * 1.7), 'wand', kachel=2.2, fase=.03, dreh=zu.uniform(-.02, .02), licht=.6)
    N.quader(x, -1.68, z, 2.04, .20, 2.12, 'stein', fase=.04, licht=1)
    for a in (-1, 1):
        for k, (t, y) in enumerate(((.16, -2.46), (.28, -2.16), (.42, -1.88))):
            for s in (-1, 1): N.quader(x + a * .62, y, z + s * (h - t / 2 + .02), .42, .28, t + .04, 'stein', fase=.025, licht=.8)
    # Bruchkanten: was vom alten Bogen noch in der Wand steckt
    for s in (-1, 1):
        for k in range(5): t = zu.uniform(.12, .34); N.quader(x - .84 + k * .42 + zu.uniform(-.04, .04), -.30 - zu.uniform(0, .10), z + s * (h - t / 2 + .03), .38, .20, t, 'stein', fase=.03, kipp=zu.uniform(-.12, .12), licht=1)
    # Pfosten
    hohe = [.96, .52, .96, .96]; n = 0; fuesse = []
    for s in (1, -1):
        for a in (-1, 1):
            q = x + a * (h + .20), z + s * (h + .20); H_ = hohe[n]; n += 1; N.quader(q[0], 0, q[1], .40, .12, .40, 'stein', fase=.03, licht=1); N.quader(q[0], .12, q[1], .27, H_ - .12, .27, 'stein', fase=.03, licht=1, kipp=0 if H_ > .6 else .07)
            if H_ > .6: N.quader(q[0], H_, q[1], .38, .09, .38, 'stein', fase=.03, licht=1); N.dreh(q[0], H_ + .08, q[1], [(.13, 0), (.10, .03), (.05, .05), (0, .06)], 'stein', 10); fuesse.append((q[0], H_ + .10, q[1], a, s))
            else: N.quader(q[0] + .42, 0, q[1] + .22 * s, .26, .24, .34, 'stein', dreh=.7, fase=.04, licht=1); N.quader(q[0] + .30, 0, q[1] + .62 * s, .16, .12, .14, 'stein', dreh=.2, fase=.03, licht=1)
            # Kettenrest: hängt vom Pfosten in den Graben
            y = min(H_ - .16, .74); m = [(q[0], y, q[1] - s * .14), (q[0] - a * .02, y - .10, q[1] - s * .26), (q[0] - a * .03, y - .5, q[1] - s * .33), (q[0] - a * .02, -.6, q[1] - s * .35), (q[0], -1.25 - .3 * n % 1, q[1] - s * .34)]; N.rohr(m, .021, 'metall', 6, zacken=.5, licht=.5)
            N.rohr([(q[0] + .15 * math.cos(b), y, q[1] + .15 * math.sin(b)) for b in np.linspace(0, 2 * math.pi, 13)], .018, 'metall', 6, licht=.5)
    n0 = len(N.lampen)
    for q in fuesse: R.kerzen(q[0], q[1] - .03, q[2], 2, .05, .05, watt=15)
    post = N.lampen[n0:]; del N.lampen[n0:]
    # Bordstein am ganzen Graben, nur an der Lücke nicht: Der Stein kann nur hier hinein
    for w in R.zuege(lambda f: f in (LOCH, UNS), lambda f: f not in (LOCH, UNS, 0)):
        c = .0
        while c < w['L'] - .2:
            l = min(zu.uniform(.8, 1.25), w['L'] - c); p = R.ort(w, c + l / 2, 0, -.15); c += l
            if abs(p[0] - x) < h + .42 + l / 2 - .3 and abs(p[2] - z) < h + .4: continue
            if zu.random() < .06: continue
            N.quader(p[0], -.04, p[2], l - .03 if w['dx'] else .25, .17 + zu.uniform(-.015, .02), .25 if w['dx'] else l - .03, 'stein', fase=.03, dreh=zu.uniform(-.015, .015), licht=1)
    # Schienen: vom Platz des Steins zur Ecke, von der Ecke zur Lücke
    for q in R.dinge:
        if q['art'] != 'block': continue
        for s in (-1, 1):
            b = s * .62
            N.quader((q['x'] - .98 + x + .98) / 2, -.03, q['z'] + b, x - q['x'] + 1.96, .052, .17, 'stein', fase=.012, licht=1.4); N.quader(x + b, -.03, (q['z'] + .98 + z + h) / 2, .17, .056, q['z'] + .98 - z - h, 'stein', fase=.012, licht=1.4)
            for t in (-.105, .105): N.quader((q['x'] - .98 + x + .98) / 2, -.03, q['z'] + b + t, x - q['x'] + 1.96, .040, .02, 'metall', fase=.004, licht=1); N.quader(x + b + t, -.03, (q['z'] + .98 + z + h) / 2, .02, .043, q['z'] + .98 - z - h, 'metall', fase=.004, licht=1)
        R.spaeter = [[q['x'] + .7, 2.4, q['z'] + 1.9, 62, 0], [q['x'] - 1.9, 2.2, q['z'] - .6, 40, 0], [x + 1.6, 2.3, q['z'] - 1.2, 36, 0]]   # damit der Stein sich vom Boden löst
    R.spaeter += post
    # Kaltes Licht aus der Tiefe, damit man sieht, wie tief es ist
    for a, b in ((-6.6, z), (-2.2, z), (2.2 - 1.6, z), (2.2 + 1.6, z), (7.4, z), (-5.5, z - 3.3)): R.spaeter.append([a, -4.4, b, 150, 1])
def baue(R, o):
    N, zu, d = R.N, R.zuf, R.d; x0, x1, z0, z1 = R.x0, R.x1, R.z0, R.z1; LX, LZ = x1 - x0, z1 - z0
    # Joche: an den Säulen der Karte, sonst quer über die kurze Seite
    sae = [q for q in R.dinge if q['art'] == 'saeule']; R.weg.add('saeule'); R.pfeilerart = o.get('pfeiler', 'buendel'); R.fuge = o.get('fuge'); soll_ = o.get('joch', 4.9); apsis = o.get('apsis'); tx = [t['x'] for t in R.tueren if t['rn'] in 'ns']; tz = [t['z'] for t in R.tueren if t['rn'] in 'ow']
    def linien(a, b, p, meiden): 
        v = [a]
        for x in sorted(set(round(q, 1) for q in p)):
            if x - v[-1] > 1.6 and b - x > 1.6: v.append(x)
        v.append(b); r = [a]
        for p_, q_ in zip(v, v[1:]): r += teile_auf(p_, q_, 0, meiden, soll_)[1:] if q_ - p_ > 7.4 else [q_]
        return r
    if sae: gx, gz = linien(x0, x1, [q['x'] for q in sae], tx), linien(z0, z1, [q['z'] for q in sae], tz)
    elif LX >= LZ: gx, gz = teile_auf(x0, x1, 0, [] if apsis else tx, soll_, bool(apsis)), [z0, z1]
    else: gx, gz = [x0, x1], teile_auf(z0, z1, 0, tz, soll_)
    weit = max(max(np.diff(gx)), max(np.diff(gz))); eng = min(LX, LZ); S = o.get('S', 2.75 if eng < 7 else 3.05 if eng < 12 else 3.4); HB = o.get('HB', float(np.clip(.30 * min(eng, weit) + .75, 1.5, 3.3)))
    def uv_(x, z):
        a = min(max(np.searchsorted(gx, x) - 1, 0), len(gx) - 2); b = min(max(np.searchsorted(gz, z) - 1, 0), len(gz) - 2); return 2 * (x - gx[a]) / (gx[a + 1] - gx[a]) - 1, 2 * (z - gz[b]) / (gz[b + 1] - gz[b]) - 1
    def H(x, z): u, v = uv_(min(max(x, x0 + 1e-4), x1 - 1e-4), min(max(z, z0 + 1e-4), z1 - 1e-4)); return S + HB * max(pf(u), pf(v))
    R.H = H; R.S = S
    # Boden, Abgründe
    R.boden(kachel=o.get('platten', 2.4)); löcher = lambda f: f in (LOCH, UNS)
    for w in R.zuege(löcher, lambda f: not löcher(f)):
        N.f(lambda u, v: R.ort(w, u * w['L'], -6 + v * 6.0, 0), max(2, round(w['L'] / .6)), 9, 'wand', uv=lambda p: (p[0] + p[2], p[1]), kachel=2.6, rauh=.07, zu=('r', w['nx'], 0, w['nz']), licht=.6)
        i, j = w['zellen'][0]
        N.f(lambda u, v: R.ort(w, u * w['L'], .012 - .10 * v ** 2, .02 - .30 * (1 - v)), max(2, round(w['L'] / .4)), 3, 'stein', kachel=1.3, rauh=.012, zu=('r', w['nx'] * .4, 1, w['nz'] * .4))
    ab = o.get('abgrund')
    if ab:   # Tiefe mit Wasser oder Glut statt Schwarz
        for i, j, a, b in R.rechtecke(lambda f, *_: löcher(f)):
            x, z = R.X(i) - Q / 2, R.Z(j) - Q / 2; y = -4.6 if ab == 'glut' else -3.6; N.f(lambda u, v: (x + u * a * Q, y, z + v * b * Q), a * 3, b * 3, ab, zu=('r', 0, 1, 0), licht=.35)
            for k in range(m := max(1, round(a / 2))):
                for l in range(n_ := max(1, round(b / 2))): N.lampen.append([x + (k + .5) * a * Q / m, y + 1.5, z + (l + .5) * b * Q / n_, 290 if ab == 'glut' else 170, 2 if ab == 'glut' else 1])
    if o.get('steg'): steg(R, *o['steg'], zu)
    for i, j, a, b in R.rechtecke(lambda f, *_: f == WASSER): x, z = R.X(i) - Q / 2, R.Z(j) - Q / 2; N.f(lambda u, v: (x + u * a * Q, -.15, z + v * b * Q), a * 3, b * 3, 'wasser', zu=('r', 0, 1, 0), licht=.6)
    for w in R.zuege(lambda f: f == WASSER, lambda f: f != WASSER):
        N.f(lambda u, v: R.ort(w, u * w['L'], -.6 + v * .6, 0), max(2, round(w['L'] / .6)), 2, 'stein', kachel=1.3, zu=('r', w['nx'], 0, w['nz']), licht=.5); i, j = w['zellen'][0]
        if R.F(i - w['nx'], j - w['nz']): N.f(lambda u, v: R.ort(w, u * w['L'], .03 - .06 * v ** 2, .05 - .42 * (1 - v)), max(2, round(w['L'] / .4)), 3, 'stein', kachel=1.3, rauh=.012, zu=('r', w['nx'] * .4, 1, w['nz'] * .4))
    # Wände mit Türen, Mondfenster, Nischen
    R.leitern = []
    zuege = R.zuege(); fens = None; kand = []
    for w in zuege:
        w['offen'] = []; a0 = (w['x'] if w['dx'] else w['z']); w['a0'] = a0
        for t in R.tueren:
            q = (t['x'] - w['x']) * w['dx'] + (t['z'] - w['z']) * w['dz']; ab = abs((t['x'] - w['x']) * w['nx'] + (t['z'] - w['z']) * w['nz'])
            if t['art'] == 'leiter':   # kein Durchgang: Man kommt von oben (siehe leiter)
                if ab < .3 and 0 < q < w['L']:
                    R.leitern.append((w, q))
                    if o.get('zugemauert', False): w['offen'].append(dict(q=q, b=.93, u=0, k=1.95, h=1.0, t=.30, art='zu', hinten='fels', rund=o.get('rund')))
                continue
            if ab < .3 and 0 < q < w['L']: w['offen'].append(dict(q=q, b=.93, u=0, k=1.95, h=1.0, t=1.5, art='tuer', hinten='dunkel', rund=o.get('rund'), trug=t['art'] == 'trug') if t['art'] != 'haus' else dict(q=q, b=.74, u=0, k=2.5, h=.5, t=1.5, art='tuer', hinten='dunkel', rund=True))
        g = gx if w['dx'] else gz; w['joche'] = [(p, q) for p, q in zip(g, g[1:]) if p >= a0 - .1 and q <= a0 + w['L'] + .1]
        wd = lambda p: any(q['art'] in ('licht', 'auge', 'ring', 'schalter', 'uhr') and math.hypot(q['x'] - p[0], q['z'] - p[2]) < 1.7 for q in R.dinge)
        for p, q in w['joche']:
            m = (p + q) / 2; br = q - p; pos = R.ort(w, m - a0, 0, 0)
            if any(abs(e['q'] - (m - a0)) < 1.9 for e in w['offen']) or wd(pos): continue
            i, j = R.ij(pos[0] + w['nx'] * .5, pos[2] + w['nz'] * .5); tief = R.F(i, j) in (LOCH, UNS, WASSER); kand.append((w, m - a0, br, pos, tief, w['aussen']))
    mitte = None
    if apsis:   # Thron in der Rückwand, Fenster links und rechts davon
        k0 = min((k for k in kand if k[0]['nz'] == 1 and k[5]), key=lambda k: abs(k[1] - k[0]['L'] / 2)); w, q, br, pos, *_ = k0; b = min(1.62, br / 2 - .55); h = b * 1.25; tf = 2.4; k_ = min(2.9, H(pos[0], pos[2] + .01) - h - .35)
        w['offen'].append(dict(q=q, b=b, u=0, k=k_, h=h, t=tf, hinten='wand', art='apsis')); mitte = (w, q, b, tf); kand.remove(k0); N.f(lambda u, v: R.ort(w, q - b + 2 * b * u, .003, .02 - v * .3), 4, 1, 'boden', uv=lambda p: (p[0], p[2]), kachel=2.4, zu=('r', 0, 1, 0))
        f = [k for k in kand if k[0] is w and k[5] and k[2] > 2.6]; f.sort(key=lambda k: abs(k[1] - q)); paar = f[:2]
        if len(paar) == 2:
            br = min(k[2] for k in paar); b = min(.95, br / 2 - .75); oben = H(paar[0][3][0], pos[2] + .01); h = b * 1.6; kf = min(4.3, oben - h - .45); u = max(1.75, kf - 2.3); fens = dict(x=pos[0], z=pos[2], nx=w['nx'], nz=w['nz'], b=b, u=u, k=kf, h=h, v=[round(k[1] - q, 3) for k in paar])
            for k in paar: w['offen'].append(dict(q=k[1], b=b, u=u, k=kf, h=h, t=.55, art='fenster')); kand.remove(k)
    elif o.get('fenster', True) and not any(q['art'] in ('licht', 'spiegel') for q in R.dinge):
        f = [k for k in kand if k[5] and k[2] > 2.6]
        if f:   # am liebsten hinten, sonst seitlich, möglichst in der Mitte der Wand
            f.sort(key=lambda k: ({(0, 1): 0, (1, 0): 1, (-1, 0): 1, (0, -1): 3}[(k[0]['nx'], k[0]['nz'])], abs(k[1] - k[0]['L'] / 2))); w, q, br, pos, *_ = f[0]; b = min(.95, br / 2 - .75); oben = H(pos[0] + w['nx'] * .01, pos[2] + w['nz'] * .01); h = b * 1.6; k_ = min(4.3, oben - h - .45); u = max(1.75, k_ - 2.1)
            reihe = [k for k in f if k[0] is w and abs(k[2] - br) < 1.2][:3]; fens = dict(x=pos[0], z=pos[2], nx=w['nx'], nz=w['nz'], b=b, u=u, k=k_, h=h, v=[round(k[1] - q, 3) for k in reihe])
            for k in reihe: w['offen'].append(dict(q=k[1], b=b, u=u, k=k_, h=h, t=.55, art='fenster')); kand.remove(k)
    nisch = [k for k in kand if not k[4] and k[2] > 2.7]; zu.shuffle(nisch); nn = o.get('nischen', max(1, round(LX * LZ / 55)))
    arten = o.get('nischenart', ['statue', 'statue', 'kerzen']); nn = o.get('nischen', nn)
    if o.get('sarg'):   # Wandgräber zuerst, sie brauchen Platz
        for k in [k for k in nisch if k[2] > 3.1][:o['sarg']]: w, q = k[:2]; nisch.remove(k); w['offen'].append(dict(q=q, b=1.22, u=.34, k=1.35, h=.95, t=1.02, rund=1, hinten='wand', art='nische')); R.sarg(w, q)
    for n_, (w, q, br, pos, *_) in enumerate(nisch[:nn]):
        art = arten[(n_ + len(R.name)) % len(arten)]
        if art == 'brunnen': w['offen'].append(dict(q=q, b=.72, u=.62, k=1.75, h=.72, t=.75, rund=1, hinten='wand', art='nische')); R.wandbrunnen(w, q); continue
        if art == 'glut':   # Glutbecken hinter der Mauer
            w['offen'].append(dict(q=q, b=.62, u=.55, k=1.45, h=.8, t=.8, hinten='wand', art='nische')); N.f(lambda u, v: R.ort(w, q - .62 + 1.24 * u, .62 + .09 * math.sin(u * 3.14) * math.sin(v * 3.14), -.06 - .74 * v), 8, 6, 'glut', zu=('r', 0, 1, 0), licht=.3); a_, c_ = (1.5, .3) if w['dx'] else (.3, 1.5); N.quader(*R.ort(w, q, .42, .03), a_, .17, c_, 'stein', fase=.04); N.lampen.append([*R.ort(w, q, 1.0, -.2), 85, 2]); continue
        w['offen'].append(dict(q=q, b=.72, u=.62, k=2.15, h=.72 if o.get('rund') else 1.0, t=.72, rund=o.get('rund'), hinten='wand', art='nische')); p = R.ort(w, q, .62, -.38)
        if art == 'statue': N.dinge.append(['statue', p[0], p[1], p[2], math.atan2(w['nx'], w['nz']), 1.02]); R.kerzen(*R.ort(w, q + .42, .62, -.2), 2, .1, .08)
        else: R.kerzen(*R.ort(w, q, .62, -.33), 6, .42 if w['dx'] else .2, .2 if w['dx'] else .42)
    for w in zuege:
        ow = w['offen']; tr = [e for e in ow if e.get('trug')]
        for e in ow:
            if e['art'] == 'tuer': N.f(lambda u, v: R.ort(w, e['q'] - 1 + 2 * u, .001, .02 - v * 1.6), 4, 4, 'boden', uv=lambda p: (p[0], p[2]), kachel=2.4, zu=('r', 0, 1, 0))
        R.wand(w, lambda x, z: H(x, z) + .07, ow, sockel=(.42, .09) if not o.get('glatt') else None)
        if fens and any(e['art'] == 'fenster' for e in ow):
            for e in [e for e in ow if e['art'] == 'fenster']:
                b, u, k, h = e['b'], e['u'], e['k'], e['h']
                for x in ((-b * .34, b * .34) if b > .6 else (0,)): N.f(lambda p, v: (lambda c: tuple(np.array(R.ort(w, e['q'] + x, u + v * (k + h * .9 - u), -.3)) + np.array([math.cos(c) * .045, 0, math.sin(c) * .045])))(p * 2 * math.pi), 8, 3, 'stein', kachel=1, rohr=np.array([[R.ort(w, e['q'] + x, u + (r + .5) / 3 * (k + h * .9 - u), -.3)] * 8 for r in range(3)]))
                for y in (u + (k - u) * .48, k): p = R.ort(w, e['q'], y, -.3); N.quader(p[0], y - .035, p[2], 2 * b if w['dx'] else .07, .07, .07 if w['dx'] else 2 * b, 'stein')
                p = R.ort(w, e['q'], u, .02); N.quader(p[0], u - .14, p[2], 2 * b + .4 if w['dx'] else .34, .14, .34 if w['dx'] else 2 * b + .4, 'stein')
    if mitte: R.thron(mitte[0], mitte[1], mitte[3], mitte[2])
    luken = [R.ort(w, q, 0, .70) for w, q in R.leitern]; LB = .56   # Mitte und halbe Breite der Luke im Gewölbe
    N.schnitt = (lambda c: np.any([np.maximum(abs(c[..., 0] - l[0]), abs(c[..., 2] - l[2])) < LB for l in luken], 0)) if luken else None
    # Gewölbe je Joch, Grate genau auf den Rippen
    for a, b in zip(gx, gx[1:]):
        for c, e in zip(gz, gz[1:]):
            mx, mz, hx, hz = (a + b) / 2, (c + e) / 2, (b - a) / 2, (e - c) / 2; fein = any(a - .6 < l[0] < b + .6 and c - .6 < l[2] < e + .6 for l in luken); n = 64 if fein else 9
            for k in range(4):   # vier Kappen, jede ein Dreieck als Fächer
                w_ = k * math.pi / 2; ca, sa = round(math.cos(w_)), round(math.sin(w_))
                def kap(u, v): r = math.sin(v * math.pi / 2) if v < 1 else 1; t = (2 * u - 1) * r; x, z = r * ca - t * sa, r * sa + t * ca; return (mx + hx * x, S + HB * pf(t / 1.), mz + hz * z)
                # Kappe: Scheitel folgt dem Schildbogen, darum hängt die Höhe nur von t ab
                N.f(kap, 80 if fein else 12, n, 'wand', uv=lambda p: (p[0], p[2]), kachel=2.6, rauh=.045, zu=(mx, S - .5, mz), licht=.75)
            for s in (1, -1): N.rohr([(mx + hx * t, S + HB * pf(t) - .05, mz + s * hz * t) for t in np.sin(np.linspace(-1, 1, 25) * math.pi / 2)], .085, 'stein', 7)
            N.dreh(mx, S + HB - .27, mz, [(.02, 0), (.13, .02), (.21, .09), (.22, .16), (.14, .26)], 'stein', 12)
    N.schnitt = None
    for (w, q), l in zip(R.leitern, luken): R.leiter(w, q, l, LB, H, o.get('leiter', 'holz'))
    # Gurtbögen, Schildbögen
    for x in gx:
        r = .07 if x in (x0, x1) else .125; ein = .06 if x == x0 else -.06 if x == x1 else 0
        for c, e in zip(gz, gz[1:]): N.rohr([(x + ein, S + HB * pf(t) - (.02 if ein else .08), (c + e) / 2 + (e - c) / 2 * t) for t in np.sin(np.linspace(-1, 1, 23) * math.pi / 2)], r, 'stein', 8)
    for z in gz:
        r = .07 if z in (z0, z1) else .125; ein = .06 if z == z0 else -.06 if z == z1 else 0
        for a, b in zip(gx, gx[1:]): N.rohr([((a + b) / 2 + (b - a) / 2 * t, S + HB * pf(t) - (.02 if ein else .08), z + ein) for t in np.sin(np.linspace(-1, 1, 23) * math.pi / 2)], r, 'stein', 8)
    # Pfeiler
    for x in gx:
        for z in gz:
            rand_x, rand_z = x in (x0, x1), z in (z0, z1); i, j = R.ij(x, z); frei = [R.F(*R.ij(x + a * .4, z + b * .4)) for a in (1, -1) for b in (1, -1)]
            if not rand_x and not rand_z:
                if any(math.hypot(q['x'] - x, q['z'] - z) < .6 for q in sae): R.pfeiler(x, z, S); continue
                if not any(frei): continue
                N.dreh(x, S - .55, z, [(.02, 0), (.10, .05), (.12, .12), (.07, .2), (.16, .3), (.34, .46), (.42, .55), (.42, .62), (.1, .66)], 'stein', 14); continue
            if not any(frei): continue
            boden = any(f not in (0, LOCH, UNS) for f in frei)
            if boden and not R.tuer_nah(x, z, 1.55) and not (fens and abs((x - fens['x']) * fens['nx'] + (z - fens['z']) * fens['nz']) < .3 and any(math.hypot(x - fens['x'] - fens['nz'] * v, z - fens['z'] - fens['nx'] * v) < fens['b'] + .5 for v in fens['v'])): R.pfeiler(x, z, S, .82)
            else: R.konsole(x, z, S)
    for q in sae:
        if not any(math.hypot(q['x'] - x, q['z'] - z) < .6 for x in gx for z in gz): R.pfeiler(q['x'], q['z'], S)
    # Schächte der Karte: runde Öffnung im Scheitel, durch die der Mond schaut
    for q in R.dinge:
        if q['art'] != 'schacht': continue
        y = min(H(q['x'] + a * .75, q['z'] + b * .75) for a in (-1, 0, 1) for b in (-1, 0, 1)) - .05; N.dreh(q['x'], y - .02, q['z'], [(.80, .5), (.80, 0), (.88, -.06), (1.0, -.02), (1.04, .10), (1.04, .6)], 'stein', 26, licht=.8); N.dreh(q['x'], y + .06, q['z'], [(.80, 0), (.4, 0), (.004, 0)], 'mondglas', 20, licht=.2)
        for a in (0, 1.5708): N.rohr([(q['x'] + t * math.cos(a), y, q['z'] + t * math.sin(a)) for t in (-.8, 0, .8)], .03, 'metall', 6, licht=.4)
    # Fackeln und Banner an den Wänden zwischen den Pfeilern
    lm = lambda p: min([math.hypot(p[0] - l[0], p[2] - l[2]) for l in N.lampen if l[1] > 0] + [9]); frei_w = []
    for w in zuege:
        for t in np.arange(.8, w['L'] - .7, .35):
            p = R.ort(w, t, 0, .3)
            if R.tuer_nah(p[0], p[2], 1.75) or any(math.hypot(p[0] - x, p[2] - z) < .95 for x in gx for z in gz) or any(abs(e['q'] - t) < e['b'] + .55 for e in w['offen']) or any(q['art'] in ('licht', 'auge', 'ring', 'schalter', 'uhr') and math.hypot(q['x'] - p[0], q['z'] - p[2]) < 1.8 for q in R.dinge): continue
            frei_w.append((w, float(t), p))
    zu.shuffle(frei_w)
    for _ in range(o.get('fackeln', 0)):
        g = [k for k in frei_w if lm(k[2]) > 2.6]
        if not g: break
        w, t, p = max(g, key=lambda k: min(lm(k[2]), 6)); R.fackel(w, t, watt=o.get('fackelwatt', 80), farbe=o.get('fackelfarbe', 0)); frei_w = [k for k in frei_w if math.dist(k[2], p) > 1.0]
    ban = []
    for w, t, p in sorted(frei_w, key=lambda k: -k[0]['nz']):
        if len(ban) >= o.get('banner', 0): break
        if w['L'] > 3 and all(math.dist(p, b_) > 3.4 for b_ in ban) and H(p[0], p[2]) > 3.75: ban.append(p); R.banner(w, t)
    # Dinge der Karte, die fest stehen
    ruhe = []
    for q in R.dinge:
        if q['art'] == 'leuchter': R.weg.add('leuchter'); N.dinge.append(['leuchter', q['x'], 0, q['z'], zu.random() * 6, 1.62]); N.lampen.append([q['x'], 1.52, q['z'], o.get('leuchter', 52), o.get('kerzenfarbe', 0)]); ruhe.append((q['x'], q['z']))
    if R.d['ort'] == 'welt': moebel.stelle(R, H)
    # Kerzengruppen an den Wänden, gerecht verteilt
    fl = sum(f not in (0, LOCH, UNS, WASSER) for z in R.feld for f in z) * Q * Q; soll = o.get('kerzen', max(3, round(fl / 15 - len(ruhe) * .6))); pl = []
    for w in zuege:
        for t in np.arange(.55, w['L'] - .5, .45):
            p = R.ort(w, t, 0, .42); i, j = R.ij(p[0], p[2])
            if R.F(i, j) != BODEN or R.tuer_nah(p[0], p[2], 1.8) or R.ding_nah(p[0], p[2], 1.3) or any(math.hypot(p[0] - x, p[2] - z) < .85 for x in gx for z in gz) or any(e['q'] - e['b'] - .3 < t < e['q'] + e['b'] + .3 for e in w['offen'] if e['u'] < .5): continue
            pl.append((p, w))
    # auch rund um freie Pfeiler, damit die Mitte nicht im Dunkeln liegt
    for q in sae:
        for a in (.785, 2.356, 3.927, 5.498): pl.append(((q['x'] + .86 * math.cos(a), 0, q['z'] + .86 * math.sin(a)), dict(dx=.5, dz=.5)))
    n0 = len(N.lampen)
    while pl and len(N.lampen) - n0 < soll:
        dq = lambda p: min([math.hypot(p[0] - l[0], p[2] - l[2]) for l in N.lampen] + [7]) + zu.random() * .9; p, w = max(pl, key=lambda q: dq(q[0])); pl = [q for q in pl if q[0] != p]
        if min([math.hypot(p[0] - l[0], p[2] - l[2]) for l in N.lampen] + [9]) < 1.8: continue
        R.kerzen(p[0], 0, p[2], zu.randint(6, 9), .16 + .18 * w['dx'], .16 + .18 * w['dz'], watt=o.get('kerzenwatt', 12), farbe=o.get('kerzenfarbe', 0))
    # Radleuchter über der Mitte großer Räume
    if o.get('radleuchter', eng >= 8):
        for a, b in zip(gx, gx[1:]):
            for c, e in zip(gz, gz[1:]):
                nx, nz = max(1, round((b - a) / 7.5)), max(1, round((e - c) / 7.5))
                for ix in range(nx):
                    for iz in range(nz):
                        mx, mz = a + (ix + .5) * (b - a) / nx, c + (iz + .5) * (e - c) / nz
                        if min(b - a, e - c) > 3.4 and min([math.hypot(mx - l[0], mz - l[2]) for l in N.lampen] + [9]) > (2.2 if min(b - a, e - c) > 4.2 else 3.6) and not any(q['art'] in ('schacht', 'last') and math.hypot(q['x'] - mx, q['z'] - mz) < 2 for q in R.dinge): R.radleuchter(mx, 3.05, mz, H(mx, mz) - .2, watt=(85 if eng < 12 else 120) * o.get('radwatt', 1), farbe=o.get('radfarbe', 0) if (iz + gx.index(a)) % 2 == 0 else 0)
    N.lampen += getattr(R, 'spaeter', [])   # erst jetzt, sonst hielten die Radleuchter Abstand davon
    # Geröll und Wurzeln
    for _ in range(int(fl / 6)):
        w = zu.choice(zuege); t = zu.uniform(.3, w['L'] - .3); p = R.ort(w, t, 0, abs(zu.gauss(0, .5)) + .12); i, j = R.ij(p[0], p[2])
        if R.F(i, j) == BODEN and not R.tuer_nah(p[0], p[2], 1.5) and not R.ding_nah(p[0], p[2], .7) and not any(math.hypot(p[0] - l[0], p[2] - l[2]) < .4 for l in N.lampen): N.dinge.append(['brocken', p[0], -.01, p[2], zu.random() * 6, zu.uniform(.04, .17)])
    if o.get('wurzeln', True) and fl > 60:
        gut = [(w, t) for w in zuege for t in np.arange(1, w['L'] - 1, .5) if w['aussen'] and all(abs(e['q'] - t) > e['b'] + .7 for e in w['offen'])]; g2 = [g for g in gut if not R.ding_nah(*[R.ort(g[0], g[1], 0, .6)[k] for k in (0, 2)], 1.5)]
        for n_, (w, t) in enumerate(zu.sample(g2, min(len(g2), 1 + (fl > 160)))):
            T = H(*[R.ort(w, t, 0, .05)[k] for k in (0, 2)]); sd = zu.random() * 9
            for k in range(5):
                a = zu.uniform(-1.9, 1.9) * (k > 0); y0 = T + .1; R.wurzel([R.ort(w, t, y0, -.1), R.ort(w, t + a * .15, T * .72, .12), R.ort(w, t + a * .45, T * .42, .10), R.ort(w, t + a * .75, T * .14, .16), R.ort(w, t + a, .05, .3 + .25 * (k == 0)), R.ort(w, t + a * 1.25, -.04, .5 + .7 * (k == 0))], lambda u, k=k: ((.17 if k == 0 else .085) * (1 - u) ** .8 + .018), 9 if k == 0 else 6, 5, sd + k)
    # Mond
    if fens: R.mond = fens
