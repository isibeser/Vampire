"""Baustil für alle Orte im Freien: Dorf, Friedhof, Wald, Moor, Burghof, Schlachtfeld.
Boden mit sanften Höhen, Wegen, Pflaster und Pfützen (dazu eine kleine Karte 'plan' für die Stoffe), Fachwerkhäuser, Kirche, Gruft, Burg, Mauern, Laternen, alte Bäume.
Koordinaten wie im Spiel. Begehbarer Boden bleibt nahe Höhe 0, damit Figuren und Rätsel passen."""
import math, random, sys, numpy as np, stil_wald
from netzbau import M, rausch
from raumbau import Q
M.update({'a_holz': 21, 'a_putz': 22, 'a_dach': 23, 'a_fels': 24, 'fenster': 25, 'rotglas': 26, 'grund': 60})
RI = {'n': (0, -1), 's': (0, 1), 'w': (-1, 0), 'o': (1, 0)}; RAND = 4; AUF = 4   # RAND: Felder außen herum, AUF: Bildpunkte je Meter der Stoffkarte
zuf = random.Random(7)
def wisch(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weich(a, r):   # Kastenfilter, zweimal: fast eine Glocke
    k = np.ones(2 * r + 1) / (2 * r + 1)
    for _ in range(2):
        a = np.pad(a, r, mode='edge'); a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, a); a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 1, a)
    return a
def welle(x, z, f, s): return .5 + .25 * (np.sin(x * f + 1.3 * np.sin(z * f * .7 + s)) + np.sin(z * f * 1.13 + 1.7 * np.sin(x * f * .63 - s) + s * 2))

# ---------- Gelände ----------
class Boden:
    def __init__(s, R, stein):
        s.R = R; s.stein = stein; w, h = R.w + 2 * RAND, R.h + 2 * RAND; s.x0, s.z0 = -w * Q / 2, -h * Q / 2; nx, nz = round(w * Q * AUF), round(h * Q * AUF); s.nx, s.nz = nx, nz
        x = s.x0 + (np.arange(nx) + .5) / nx * w * Q; z = s.z0 + (np.arange(nz) + .5) / nz * h * Q; X, Z = np.meshgrid(x, z); s.w, s.h = w * Q, h * Q
        wx = X + np.sin(Z * 1.7 + X * .6) * .32 + np.sin(Z * 4.1) * .08; wz = Z + np.sin(X * 1.9 - Z * .4) * .32 + np.sin(X * 4.7) * .08
        def feld(px, pz): i = np.clip(np.round(px / Q + (R.w - 1) / 2), -RAND, R.w + RAND - 1).astype(int); j = np.clip(np.round(pz / Q + (R.h - 1) / 2), -RAND, R.h + RAND - 1).astype(int); return i, j
        K = np.full((R.h + 2 * RAND, R.w + 2 * RAND), '#'); T = {t['c'] for t in R.tueren}
        for j, r in enumerate(R.karte):
            for i, c in enumerate(r): K[j + RAND, i + RAND] = c
        s.K = K; hc = set(R.d.get('haus') or {}); i, j = feld(wx, wz); C = K[j + RAND, i + RAND]; i, j = feld(X, Z); G = K[j + RAND, i + RAND]; R.K = K
        weg = np.isin(C, [',', *[c for c in T if c not in hc]]).astype(float); pfl = (C == ':').astype(float); wand = (G == '#').astype(float)
        if stein: pfl[:] = 1; weg[:] = 0
        wasser = ((G == '~') | ((G == 'i') & (R.d['stil'] == 'moor'))).astype(float); weg = weich(weg, 2); pfl = weich(pfl, 1); wa = weich(wasser, 3); tief = weich(wand, 5)
        pf = np.maximum(wisch(.60, .72, welle(X, Z, .83, 2.) * .7 + welle(X, Z, 2.1, 5.) * .3) * np.maximum(weg, pfl), wisch(.68, .78, welle(X, Z, .61, 9.) * .75 + welle(X, Z, 1.7, 3.) * .25) * .9) * (1 - tief)
        s.weg, s.pfl, s.pf = weg, pfl, weich(pf, 1); gras = np.clip(1 - weg - pfl, 0, 1)
        H = gras * (welle(X, Z, .9, 1.) - .45) * .09 + gras * (welle(X, Z, 3.1, 4.) - .5) * .04 - weg * .02 - s.pf * .035
        if not stein: H += wisch(.35, 1., tief) * (.18 + .75 * welle(X, Z, .5, 3.) + .15 * welle(X, Z, 2.3, 8.))
        H = H * (1 - wa) - wa * .85; s.H = weich(H, 1); s.wa = wa
        # an Häusern und Mauern trockener, unter Gebäuden glatt
    def y(s, x, z):
        u = np.clip((np.asarray(x) - s.x0) / s.w * s.nx - .5, 0, s.nx - 1.001); v = np.clip((np.asarray(z) - s.z0) / s.h * s.nz - .5, 0, s.nz - 1.001); a, b = u.astype(int), v.astype(int); f, g = u - a, v - b; H = s.H
        return (H[b, a] * (1 - f) + H[b, a + 1] * f) * (1 - g) + (H[b + 1, a] * (1 - f) + H[b + 1, a + 1] * f) * g
    def netz(s, loch='o'):
        R = s.R; T = 5
        for tj in range(-RAND, R.h + RAND, T):
            for ti in range(-RAND, R.w + RAND, T):
                frei = {(i, j) for j in range(tj, min(tj + T, R.h + RAND)) for i in range(ti, min(ti + T, R.w + RAND)) if s.K[j + RAND, i + RAND] not in loch}
                while frei:
                    i, j = min(frei, key=lambda q: (q[1], q[0])); a = 1
                    while (i + a, j) in frei: a += 1
                    b = 1
                    while all((i + k, j + b) in frei for k in range(a)): b += 1
                    frei -= {(i + k, j + l) for k in range(a) for l in range(b)}; aussen = i + a <= -1 or j + b <= -1 or i >= R.w + 1 or j >= R.h + 1; je = 2 if aussen else 4
                    x = R.X(i) - Q / 2 + np.linspace(0, a * Q, a * je + 1); z = R.Z(j) - Q / 2 + np.linspace(0, b * Q, b * je + 1); X, Z = np.meshgrid(x, z); Y = s.y(X, Z); e = .15; P = np.stack([X, Y, Z], -1); g = R.N; g.gitter(P, 'grund', np.stack([X, Z], -1) / 8, zu=('r', 0, 1, 0), licht=.45 if aussen else 1.)
                    t = g.teile[-1]; X, Z = t['P'][..., 0], t['P'][..., 2]; n = np.stack([s.y(X - e, Z) - s.y(X + e, Z), np.full_like(X, 2 * e), s.y(X, Z - e) - s.y(X, Z + e)], -1); t['N'] = n / np.linalg.norm(n, axis=-1, keepdims=True)
    def bild(s): return np.clip(np.stack([s.weg, s.pfl, s.pf], -1), 0, 1)   # Rot: Weg, Grün: Pflaster, Blau: Pfütze

# ---------- Baukasten in eigenen Achsen: Vorderseite zeigt nach +z ----------
class Bau:
    def __init__(s, R, x, z, rot, y=0): s.R, s.N, s.x, s.z, s.y, s.rot = R, R.N, x, z, y, rot; s.c, s.s = math.cos(rot), math.sin(rot)
    def w(s, p): p = np.asarray(p, 'f8'); return np.stack([s.x + p[..., 0] * s.c + p[..., 2] * s.s, s.y + p[..., 1], s.z - p[..., 0] * s.s + p[..., 2] * s.c], -1)
    def r(s, n): return ('r', n[0] * s.c + n[2] * s.s, n[1], -n[0] * s.s + n[2] * s.c)
    def platte(s, a, b, c, d, mat, n, nu=1, nv=1, kachel=2.4, licht=.7, rauh=0, um=False, off=None):
        """a unten links, b unten rechts, c oben rechts, d oben links. Bild läuft entlang a->b (u) und a->d (v)"""
        a, b, c, d = (np.asarray(p, 'f8') for p in (a, b, c, d)); u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); u, v = u[..., None], v[..., None]; P = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v; o = off or (zuf.random() * 7, 0)
        x = np.asarray([0, 0, 0]); lu = np.linalg.norm(b - a); lv = np.linalg.norm(d - a); vers = np.dot(d - a, (b - a) / max(lu, 1e-6)); vert = np.dot(c - b, (b - a) / max(lu, 1e-6)); U = np.concatenate([u * lu + v * (vers * (1 - u) + vert * u), v * lv], -1) / kachel + np.array(o)
        if rauh: P = P + rausch(P * 1.7, 1) * rauh
        if um: U = U[..., ::-1]
        s.N.gitter(s.w(P), mat, U, zu=s.r(n), licht=licht)
    def kiste(s, x, y, z, a, b, c, mat='a_holz', ohne='u', kipp=0, dreh=0, kachel=1.3, licht=.35, nick=0):
        """Mitte (x, y, z), Maße a b c. kipp um z, nick um x, dreh um y. Holz läuft entlang der längsten Kante"""
        A = np.array([a, b, c]) / 2; ck, sk, cd, sd, cn, sn = math.cos(kipp), math.sin(kipp), math.cos(dreh), math.sin(dreh), math.cos(nick), math.sin(nick); D = np.array([[cd, 0, sd], [0, 1, 0], [-sd, 0, cd]]) @ np.array([[1, 0, 0], [0, cn, -sn], [0, sn, cn]]) @ np.array([[ck, -sk, 0], [sk, ck, 0], [0, 0, 1]]); lang = int(np.argmax(A)); m = np.array([x, y, z])
        for n, (ax, sg) in {'o': (1, 1), 'u': (1, -1), 'n': (2, -1), 's': (2, 1), 'w': (0, -1), 'e': (0, 1)}.items():
            if n in ohne: continue
            i, j = [k for k in range(3) if k != ax]
            if lang == i: i, j = j, i   # j ist die lange Achse, sie läuft mit dem Bild nach oben
            q = []
            for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)): p = np.zeros(3); p[ax] = sg * A[ax]; p[i] = u * A[i]; p[j] = v * A[j]; q.append(m + D @ p)
            nr = np.zeros(3); nr[ax] = sg; s.platte(*q, mat, D @ nr, kachel=kachel, licht=licht, off=(zuf.random() * 5, zuf.random() * 5))
    def wand(s, x0, x1, y0, y1, z, mat, tuer=None, seite='s', fein=.7, **k):
        """Senkrechte Fläche in Seitenrichtung. seite s/n/e/w, z ist der Abstand. tuer (x, halbe Breite, Höhe) bleibt offen"""
        def P(q, y): return {'s': (q, y, z), 'n': (-q, y, -z), 'e': (z, y, -q), 'w': (-z, y, q)}[seite]
        n = {'s': (0, 0, 1), 'n': (0, 0, -1), 'e': (1, 0, 0), 'w': (-1, 0, 0)}[seite]; l = [(x0, x1, y0, y1)] if not tuer else [(x0, tuer[0] - tuer[1], y0, y1), (tuer[0] + tuer[1], x1, y0, y1), (tuer[0] - tuer[1], tuer[0] + tuer[1], tuer[2], y1)]
        for a, b, c, d in l:
            if b - a > .01 and d - c > .01: s.platte(P(a, c), P(b, c), P(b, d), P(a, d), mat, n, max(1, round((b - a) / fein)), max(1, round((d - c) / fein)), off=(a / k.get('kachel', 2.4) + 3, c / k.get('kachel', 2.4)), **k)
    def giebel(s, b, y0, y1, z, mat, seite='s', **k):
        sg = 1 if seite == 's' else -1; s.platte((-b * sg, y0, z * sg), (0, y0, z * sg), (0, y1, z * sg), (-b * sg, y0, z * sg), mat, (0, 0, sg), 4, 1, **k); s.platte((0, y0, z * sg), (b * sg, y0, z * sg), (b * sg, y0, z * sg), (0, y1, z * sg), mat, (0, 0, sg), 4, 1, **k)
    def dach(s, bx, y0, y1, z0, z1, loch=0, mat='a_dach', durch=.10, dick=.14, kachel=1.9, fein=1.):
        """Zwei Schrägen mit First entlang z, leicht durchgesackt. loch: Anteil fehlender Felder"""
        for sg in (-1, 1):
            nu = max(4, round((z1 - z0) / fein)); nv = 4; L = math.hypot(bx, y1 - y0)
            def f(u, v, t=0): q = math.sin(u * math.pi) * durch * (.3 + v); return (sg * bx * (1 - v), y0 + (y1 - y0) * v - q - .05 * math.sin(v * math.pi) - t, z0 + u * (z1 - z0))
            for h in ([(0, nu, 0, nv)] if not loch else [(i, i + 1, j, j + 1) for i in range(nu) for j in range(nv) if zuf.random() > loch]):
                g = np.meshgrid(np.linspace(h[0] / nu, h[1] / nu, h[1] - h[0] + 1), np.linspace(h[2] / nv, h[3] / nv, h[3] - h[2] + 1)); P = np.array([[f(a, b) for a, b in zip(x, y)] for x, y in zip(*g)]); s.N.gitter(s.w(P), mat, np.stack([g[0] * (z1 - z0), -g[1] * L], -1) / kachel, zu=s.r((sg, 1, 0)), licht=.45)
                Pu = np.array([[f(a, b, dick) for a, b in zip(x, y)] for x, y in zip(*g)]); s.N.gitter(s.w(Pu[::max(1, len(Pu) - 1), ::max(1, len(Pu[0]) - 1)]), 'a_holz', np.array([[(0, 0), (0, (z1 - z0) / 1.3)], [(L / 1.3, 0), (L / 1.3, (z1 - z0) / 1.3)]])[..., ::-1], zu=s.r((-sg, -1, 0)), licht=.3)
            for z in (z0, z1): n = (0, 0, -1 if z == z0 else 1); s.platte((sg * bx, y0 - dick - .04, z), (0, y1 - dick - .04, z), (0, y1 + .05, z), (sg * bx, y0 + .05, z), 'a_holz', n, um=True, kachel=1.3, licht=.35)
            s.platte((sg * bx, y0 - dick, z0), (sg * bx, y0 - dick, z1), (sg * bx, y0 + .02, z1), (sg * bx, y0 + .02, z0), 'a_holz', (sg, 0, 0), um=True, kachel=1.3, licht=.35)
        if not loch: s.kiste(0, y1 + .02 - durch * .8, (z0 + z1) / 2, .26, .16, z1 - z0 + .04, 'stein', ohne='uns', licht=.3)
    def bogen(s, x, u, k, b, h, z, mat, seite='s', d=.09, tief=None, glas=None, sprossen=1):
        """Spitzbogenfenster mit Steinrahmen. u Unterkante, k Kämpfer, b halbe Breite, h Bogenhöhe"""
        from raumbau import spitz
        def P(q, y, t=0): e = z + t; return {'s': (q, y, e), 'n': (-q, y, -e), 'e': (e, y, -q), 'w': (-e, y, q)}[seite]
        n = {'s': (0, 0, 1), 'n': (0, 0, -1), 'e': (1, 0, 0), 'w': (-1, 0, 0)}[seite]; t = np.linspace(0, 1, 11); o = [spitz(q, b, h) for q in t]
        if glas: Pt = np.array([[P(x + a, u, .08) for a, _ in o], [P(x + a, k + c, .08) for a, c in o]]); s.N.gitter(s.w(Pt), glas, np.array([[(a, u) for a, _ in o], [(a, k + c) for a, c in o]]), zu=s.r(n), licht=.15)
        s.N.rohr([s.w(P(x - b, u, .03))] + [s.w(P(x + a, k + c, .03)) for a, c in o] + [s.w(P(x + b, u, .03))], d, mat, 6, licht=.4)
        if glas:
            s.kiste(*P(x, u - .06, .06), *((2 * b + .4, .14, .24) if seite in 'sn' else (.24, .14, 2 * b + .4)), mat, licht=.4)
            for q in ([-b / 3, b / 3] if sprossen > 1 else [0]): s.kiste(*P(x + q, (u + k + h * .8) / 2, .10), *((.05, k - u + h * .75, .05) if seite in 'sn' else (.05, k - u + h * .75, .05)), 'metall', ohne='uon' if seite == 's' else 'uo', licht=.2)
    def stab(s, pt, r, mat='a_holz', n=6, **k): s.N.rohr([s.w(p) for p in pt], r, mat, n, **k)
    def licht(s, x, y, z, watt, f=0): p = s.w((x, y, z)); s.N.lampen.append([*map(float, p), watt, f])
    def flamme(s, x, y, z, r=.03): s.N.flammen.append((*map(float, s.w((x, y, z))), r))
    def laterne(s, x, y, z, watt=55, haken=None):
        """Eiserne Laterne mit Kerze, (x, y, z) ist die Mitte des Lichts"""
        for a in (-.11, .11):
            for c in (-.11, .11): s.kiste(x + a, y, z + c, .022, .36, .022, 'metall', ohne='uo', licht=.2)
        s.kiste(x, y - .19, z, .30, .035, .30, 'metall', ohne='', licht=.3); s.N.dreh(*s.w((x, y + .17, z)), [(.21, 0), (.17, .05), (.07, .14), (.03, .22), (.001, .23)], 'metall', 8, licht=.4); s.N.dreh(*s.w((x, y - .17, z)), [(.036, 0), (.034, .13), (.001, .135)], 'wachs', 7, licht=.5); s.flamme(x, y - .035, z, .036); s.licht(x, y + .02, z, watt)
        if haken: s.stab([(x, y + .39, z), (x, haken, z)], .012, 'metall', 4, licht=.2)

def fenster(B, x, y, seite, z, b=.8, h=.86, an=True, laden=True):
    n = {'s': 1, 'n': 1, 'e': 0, 'w': 0}[seite]
    def P(q, yy, t): return {'s': (q, yy, z + t), 'n': (-q, yy, -z - t), 'e': (z + t, yy, -q), 'w': (-z - t, yy, q)}[seite]
    def K(q, yy, t, a, bb, c, mat='a_holz', **k): B.kiste(*P(q, yy, t), *((a, bb, c) if n else (c, bb, a)), mat, **k)
    nr = {'s': (0, 0, 1), 'n': (0, 0, -1), 'e': (1, 0, 0), 'w': (-1, 0, 0)}[seite]; B.platte(P(x - b / 2, y - h / 2, .025), P(x + b / 2, y - h / 2, .025), P(x + b / 2, y + h / 2, .025), P(x - b / 2, y + h / 2, .025), 'fenster' if an else 'glas', nr, licht=.15, off=(x, y))
    hin = {'s': 'n', 'n': 's', 'e': 'w', 'w': 'e'}[seite]
    for q in (-1, 1): K(x + q * (b / 2 + .04), y, .05, .09, h + .18, .11, ohne='u' + hin)
    K(x, y + h / 2 + .05, .06, b + .26, .11, .14, ohne=hin); K(x, y - h / 2 - .05, .08, b + .3, .09, .2, ohne=hin); K(x, y, .04, .045, h, .05, ohne='uo' + hin, licht=.2); K(x, y + .08, .04, b, .04, .045, ohne=hin, licht=.2)
    if laden:
        for q in (-1, 1): K(x + q * (b * .75 + .10), y, .045, b * .46, h + .06, .05, ohne=hin, licht=.45)
    if an: p = P(x, y, .5); w = B.w(p); B.R.schein.append([*map(float, w), 9., 0])

def haus(R, x, z, rot, o):
    B = Bau(R, x, z, rot); ru = o.get('ruine'); h = .8 if o.get('klein') else 1.18 if o.get('gross') else 1.; u = 3.1 * h; g = 4.95 * h; f = 8.4 * h; e = 0 if ru else 1; an = lambda: not ru and zuf.random() < .75
    # Steinsockel, Erdgeschoss, Obergeschoss mit Überstand
    for s_, br, ti in (('s', 3.05, 3.1), ('n', 3.05, 3.1), ('e', 3.1, 3.05), ('w', 3.1, 3.05)):
        B.wand(-br, br, -.15, 1., ti, 'wand', tuer=(0, .72, 9) if s_ == 's' else None, seite=s_, licht=.8, rauh=.03, fein=.5); B.platte(*[{'s': (q, 1., t), 'n': (-q, 1., -t), 'e': (t, 1., -q), 'w': (-t, 1., q)}[s_] for q, t in ((-br, ti), (br, ti), (br, ti - .12), (-br, ti - .12))], 'stein', (0, 1, 0), licht=.3)
        B.wand(-br + .08, br - .08, 1., u, ti - .09, 'a_putz', tuer=(0, .72, 2.5) if s_ == 's' else None, seite=s_, licht=.75, kachel=3.); B.wand(-br - .12, br + .12, u, g, ti + .14, 'a_putz', seite=s_, licht=.65, kachel=3.)
    B.giebel(3.2, g, f - .1, 3.24, 'a_putz', 's', licht=.6, kachel=3.); B.giebel(3.2, g, f - .1, 3.24, 'a_putz', 'n', licht=.4, kachel=3.)
    B.platte((-3.2, u, -3.24), (3.2, u, -3.24), (3.2, u, 3.24), (-3.2, u, 3.24), 'a_holz', (0, -1, 0), licht=.3)
    B.platte((-.72, 0, 2.8), (.72, 0, 2.8), (.72, 2.5, 2.8), (-.72, 2.5, 2.8), 'dunkel', (0, 0, 1), licht=.1)
    # Tür: Pfosten, Sturz, Schwelle
    for q in (-1, 1): B.kiste(q * .83, 1.26, 3.14, .24, 2.6, .42, licht=.5)
    B.kiste(0, 2.64, 3.16, 2.05, .26, .46, ohne='', licht=.5); B.kiste(0, .03, 3.5, 1.7, .14, .8, 'stein', licht=.9); B.kiste(0, 2.98, 3.62, 2.3, .06, 1.0, 'a_dach', ohne='', nick=.38, licht=.5)
    for q in (-1, 1): B.kiste(q * .95, 2.72, 3.5, .1, .1, .75, nick=-.6, licht=.3)
    # Balken
    for s_, ti, br in (('s', 3.24, 3.2), ('n', 3.24, 3.2), ('e', 3.2, 3.24), ('w', 3.2, 3.24)):
        hin = {'s': 'n', 'n': 's', 'e': 'w', 'w': 'e'}[s_]; qu = s_ in 'sn'
        def K(q, y, a, b, d=.10, kipp=0, t=ti, ohne=''):
            p = {'s': (q, y, t), 'n': (-q, y, -t), 'e': (t, y, -q), 'w': (-t, y, q)}[s_]; dr = {'s': 0, 'n': math.pi, 'e': math.pi / 2, 'w': -math.pi / 2}[s_]; B.kiste(*p, a, b, d * 2, dreh=dr, kipp=kipp, ohne='n' + ohne, licht=.4)
        K(0, u + .02, 2 * br + .16, .26, .12); K(0, g - .08, 2 * br + .1, .2, .09)
        for q in (-1, 1): K(q * (br - .06), (u + g) / 2, .24, g - u - .3, .09, ohne='uo'); K(q * (br * .5 + .35), (u + g) / 2, .15, g - u - .3, .07, ohne='uo'); K(q * (br - .55), (u + g) / 2, .14, (g - u) * 1.12, .06, kipp=q * .5, ohne='uo')
        K(0, (u + g) / 2, .15, g - u - .3, .07, ohne='uo')
        for q in (-1, 1): K(q * (br - .2), (1 + u) / 2, .22, u - 1.1, .08, t=ti - .23 + .0, ohne='uo')
        if s_ != 's': K(0, (1 + u) / 2, .16, u - 1.1, .06, t=ti - .23, ohne='uo'); K(-1.05, (1 + u) / 2, .13, (u - 1.) * 1.1, .05, kipp=.55, t=ti - .23, ohne='uo')
        if qu:
            K(0, (g + f) / 2 - .15, .18, f - g - .5, .07, ohne='uo'); K(0, g + (f - g) * .5, 3.2, .17, .08)
            for q in (-1, 1): K(q * .95, g + (f - g) * .25, .15, 1.9 * h, .07, kipp=q * .42, ohne='uo')
    B.dach(3.72, 4.62 * h, f + .12, -3.75, 3.78, loch=.42 if ru else 0)
    if ru:
        for i in range(7):
            for q in (-1, 1): L = math.hypot(3.6, f - 4.7 * h); B.kiste(q * 1.8, (4.6 * h + f) / 2 - .1, -3.3 + i * 1.1, .12, L, .14, kipp=q * math.atan2(3.6, f - 4.7 * h), ohne='uo', licht=.3)
        for i in range(5): B.kiste(zuf.uniform(-2.6, 2.6), zuf.uniform(1.2, 3.8), 3.5, .2, zuf.uniform(1.4, 2.8), .07, kipp=zuf.uniform(-1.2, 1.2), licht=.4)
    # Fenster wie im alten Haus, damit alle Ansichten bleiben
    for q in (-1, 1): fenster(B, q * 1.02, (u + g) / 2, 's', 3.24, h=.9 * h, an=an(), laden=False); fenster(B, q * 2.02, 1.98, 's', 3.01, h=.8, an=an(), laden=not o.get('klein'))
    fenster(B, 0, g + (f - g) * .27, 's', 3.24, b=.55, h=.6, an=an(), laden=False) if not o.get('uhr') else None
    fenster(B, -1.2, (u + g) / 2, 'e', 3.2, an=an(), laden=False); fenster(B, -1.2, (u + g) / 2, 'w', 3.2, an=an(), laden=False); fenster(B, 1.3, 1.95, 'e', 2.97, h=.8, an=an() and not o.get('esse')) if not o.get('esse') else None; fenster(B, 1.2, 1.95, 'w', 2.97, h=.8, an=an()); fenster(B, .95, (u + g) / 2, 'n', 3.24, an=an(), laden=False)
    # Schornstein
    B.kiste(1.7, 7.5 * h, -1.4, .85, 3.6, .85, 'wand', licht=.6, kachel=2.4); B.kiste(1.7, 7.5 * h + 1.86, -1.4, 1.02, .16, 1.02, 'stein', ohne='', licht=.4)
    if not ru:
        B.stab([(-1.42, 2.78, 3.15), (-1.42, 2.82, 3.5), (-1.42, 2.8, 3.78)], .022, 'metall', 5, licht=.3); B.stab([(-1.42, 2.5, 3.15), (-1.42, 2.6, 3.3), (-1.42, 2.8, 3.55)], .016, 'metall', 4, licht=.3); B.laterne(-1.42, 2.3, 3.72, 60, 2.8)
        # Holzstoß an der Seite
        if zuf.random() < .7 and not o.get('esse'):
            for j in range(4):
                for i in range(6 - j % 2): r = zuf.uniform(.085, .11); xx = 3.42; zz = -2.4 + i * .23 + (j % 2) * .11; B.stab([(xx - .28, .1 + j * .19, zz), (xx + .32, .1 + j * .19, zz)], r, 'rinde', 6, licht=.3); B.N.dreh(*B.w((xx + .32, .1 + j * .19, zz)), [(.001, .001), (.001, .0)], 'a_holz', 3, licht=.1) if 0 else B.platte(*[(xx + .325, .1 + j * .19 + r * .8 * a, zz + r * .8 * c) for a, c in ((-1, 1), (-1, -1), (1, -1), (1, 1))], 'a_holz', (1, 0, 0), licht=.3)
    if o.get('kraut'):
        B.kiste(0, 2.44, 3.86, 2.2, .05, .05, licht=.2)
        for i in range(8): B.N.dreh(*B.w((-1. + i * .29, 1.92, 3.86)), [(.001, 0), (.05, .1), (.075, .22), (.02, .45), (.01, .5)], 'rinde', 6, licht=.3)
    if o.get('esse'):
        B.kiste(-2.2, 5.4, -1., 1.5, 10.8, 1.5, 'wand', licht=.6); B.kiste(-2.2, 10.9, -1., 1.75, .22, 1.75, 'stein', ohne='', licht=.4); B.platte((3.13, .55, 2.2), (3.13, .55, .9), (3.13, 1.6, .9), (3.13, 1.6, 2.2), 'fenster', (1, 0, 0), licht=.2)
        for z_, y_, a, c in ((.8, 1.1, .3, 1.5), (2.3, 1.1, .3, 1.5)): B.kiste(3.2, y_, z_, .34, c, a, 'stein', licht=.5)
        B.kiste(3.2, 1.75, 1.55, .36, .3, 1.9, 'stein', ohne='', licht=.5); B.licht(3.9, 1.2, 1.55, 40, 2); B.kiste(4.4, .32, 1.6, .42, .64, .42, 'a_holz', licht=.5); B.kiste(4.4, .74, 1.6, .26, .2, .72, 'metall', ohne='', licht=.5); B.kiste(4.4, .74, 2.05, .14, .14, .3, 'metall', ohne='', licht=.4)
    if o.get('schild'):
        B.stab([(1.9, 3.55, 3.3), (1.9, 3.62, 4.5)], .035, 'metall', 5, licht=.4); B.kiste(1.9, 2.98, 4.2, .08, .8, .95, ohne='', licht=.8); [B.stab([(1.9, 3.6, zz), (1.9, 3.38, zz)], .012, 'metall', 4, licht=.2) for zz in (3.9, 4.45)]; B.N.dreh(*B.w((1.9, 2.75, 4.2)), [(.001, 0), (.10, .0), (.03, .05), (.03, .15), (.13, .3), (.13, .42), (.001, .42)], 'metall', 10, licht=.5)
    if o.get('uhr'):
        c = B.w((0, g + (f - g) * .3, 3.30)); y = g + (f - g) * .3; B.stab([(math.cos(a) * .62, y + math.sin(a) * .62, 3.34) for a in np.linspace(0, 2 * math.pi, 21)], .05, 'metall', 6, licht=.4); B.N.gitter(B.w(np.array([[(math.cos(a) * r, y + math.sin(a) * r, 3.32) for a in np.linspace(0, 2 * math.pi, 21)] for r in (.001, .6)])), 'a_putz', np.zeros((2, 21, 2)) + .3, zu=B.r((0, 0, 1)), licht=.6)
        for i in range(12): a = i * math.pi / 6; B.kiste(math.sin(a) * .5, y + math.cos(a) * .5, 3.335, .04, .1, .02, 'metall', kipp=-a, licht=.2, ohne='n')
        B.kiste(.1, y + .12, 3.345, .05, .34, .02, 'metall', kipp=-.6, ohne='n', licht=.2); B.kiste(-.16, y + .04, 3.35, .04, .44, .02, 'metall', kipp=1.3, ohne='n', licht=.2)

def turmdach(B, x, z, y, r, h, n=4, mat='a_dach', dreh=0, knick=.12):
    w = np.linspace(0, 2 * math.pi, n + 1) + (math.pi / 4 if n == 4 else 0) + dreh
    for a, b in zip(w, w[1:]):
        t = np.linspace(0, 1, 7); rr = lambda q: r * ((1 - q) * (1 - knick) + knick * (1 - q) ** 4); P = np.array([[(x + rr(q) * math.sin(c) + 0, y + q * h, z + rr(q) * math.cos(c)) for c in np.linspace(a, b, 3)] for q in t])
        if n == 4: P[:, 1] = (P[:, 0] + P[:, 2]) / 2
        m = (a + b) / 2; br = 2 * r * math.sin((b - a) / 2); U = np.array([[(q2 * (1 - q) * br, -q * h * 1.05) for q2 in (-.5, 0, .5)] for q in t]) / 1.9; B.N.gitter(B.w(P), mat, U, zu=B.r((math.sin(m), .3, math.cos(m))), licht=.4)
def turm(B, x, z, r, y0, y1, mat='wand', n=16, licht=.55, kachel=2.6, r2=None):
    p = B.w((x, 0, z)); hs = np.linspace(y0, y1, max(2, round((y1 - y0) / 2.5)) + 1); B.N.dreh(p[0], B.y, p[2], [((r2 or r) + (r - (r2 or r)) * ((h - y0) / (y1 - y0)), h) for h in hs], mat, n, kachel=kachel, licht=licht)
def zinnen(B, a, b, y, z, seite, tief=.7, br=.95, abst=1.7, mat='wand'):
    n = max(1, int((b - a) / abst))
    for i in range(n): q = a + (i + .5) * (b - a) / n; p = {'s': (q, y + .5, z), 'n': (q, y + .5, -z), 'e': (z, y + .5, q), 'w': (-z, y + .5, q)}[seite]; B.kiste(*p, *((br, 1., tief) if seite in 'sn' else (tief, 1., br)), mat, licht=.35, kachel=2.6)

def kirche(R, x, z, rot):
    B = Bau(R, x, z, rot)
    B.wand(-5, 5, -.2, 6, 4.3, 'wand', seite='n', licht=.5, rauh=.04)
    for s_ in 'ew':
        n = 1 if s_ == 'e' else -1; B.platte((5 * n, -.2, -4.3), (5 * n, -.2, 2.3), (5 * n, 6, 2.3), (5 * n, 6, -4.3), 'wand', (n, 0, 0), 10, 8, licht=.65, rauh=.04, kachel=2.6)
        for i in range(3): zz = -3.6 + i * 2.6; B.kiste(5.35 * n, 1.8, zz, .8, 3.8, .7, 'wand', licht=.45, kachel=2.6); B.kiste(5.22 * n, 4.1, zz, .55, 1.0, .6, 'wand', licht=.4, kachel=2.6); B.kiste(5.42 * n, 3.78, zz, .9, .12, .8, 'stein', kipp=-n * .5, ohne='', licht=.3)
        for zz in (-2.3, .3):
            q = -zz if s_ == 'e' else zz; B.bogen(q, 1.9, 3.7, .5, .95, 5.0, 'stein', s_, glas='fenster', sprossen=2); p = B.w((5.7 * n, 3.2, zz)); R.schein.append([*map(float, p), 14., 0])
    for n in (-1, 1): B.platte((2.1 * n, -.2, 2.3), (5 * n, -.2, 2.3), (5 * n, 6, 2.3), (2.1 * n, 6, 2.3), 'wand', (0, 0, 1), 5, 8, licht=.8, rauh=.04, kachel=2.6); B.bogen(3.6 * n, 1.9, 3.7, .5, .95, 2.3, 'stein', 's', glas='fenster', sprossen=2); p = B.w((3.6 * n, 3.2, 3.1)); R.schein.append([*map(float, p), 14., 0])
    B.giebel(5, 6, 10.3, 2.3, 'wand', 's', licht=.4); B.giebel(5, 6, 10.3, 4.3, 'wand', 'n', licht=.3); B.kiste(0, 5.95, 2.36, 10.3, .22, .3, 'stein', licht=.3, ohne=''); B.dach(5.6, 5.7, 10.5, -4.7, 2.7, durch=.06)
    # Turm mit Portal
    B.wand(-2.2, 2.2, -.2, 12, 4.3, 'wand', tuer=(0, .95, 2.9), licht=.9, rauh=.03, fein=.55)
    for n in (-1, 1): B.platte((2.2 * n, -.2, .9), (2.2 * n, -.2, 4.3), (2.2 * n, 12, 4.3), (2.2 * n, 12, .9), 'wand', (n, 0, 0), 5, 16, licht=.55, rauh=.03, kachel=2.4); B.platte((.95 * n, -.1, 3.85), (.95 * n, -.1, 4.3), (.95 * n, 2.9, 4.3), (.95 * n, 2.9, 3.85), 'stein', (-n, 0, 0), licht=.7); B.kiste(2.3 * n, 2.2, 4.45, .7, 4.6, .55, 'wand', licht=.5, kachel=2.4); B.kiste(2.3 * n, 4.62, 4.5, .82, .16, .75, 'stein', nick=.35, ohne='', licht=.3); B.kiste(.82 * n, 1.3, 3.98, .24, 2.7, .3, 'stein', licht=.6)
    B.wand(-2.2, 2.2, 9., 12, -.9, 'wand', seite='s', licht=.2); B.platte((2.2, 8, .9), (-2.2, 8, .9), (-2.2, 12, .9), (2.2, 12, .9), 'wand', (0, 0, -1), 3, 3, licht=.3)
    B.platte((-.95, -.05, 3.9), (.95, -.05, 3.9), (.95, 2.9, 3.9), (-.95, 2.9, 3.9), 'dunkel', (0, 0, 1), licht=.1); B.kiste(0, 2.72, 4.0, 1.9, .3, .34, 'stein', ohne='', licht=.6)
    for i in range(3): B.bogen(0, .0, 2.35, .98 + i * .16, .95 + i * .13, 4.28 + i * .07, 'stein', 's', d=.085)
    for i in range(2): B.kiste(0, .04 - i * .06, 4.75 + i * .35, 2.9 + i * .6, .16, .8, 'stein', licht=.9)
    for a in (-1, 1): B.licht(1.35 * a, 2.5, 4.75, 38); B.laterne(1.35 * a, 2.5, 4.75, 1, 2.95); B.stab([(1.35 * a, 2.95, 4.3), (1.35 * a, 3.0, 4.8)], .02, 'metall', 4, licht=.2)
    y = 6.6; B.stab([(math.cos(a) * .95, y + math.sin(a) * .95, 4.36) for a in np.linspace(0, 2 * math.pi, 25)], .11, 'stein', 7, licht=.5); B.N.gitter(B.w(np.array([[(math.cos(a) * r, y + math.sin(a) * r, 4.33) for a in np.linspace(0, 2 * math.pi, 25)] for r in (.001, .92)])), 'fenster', np.array([[(math.cos(a) * r, math.sin(a) * r) for a in np.linspace(0, 2 * math.pi, 25)] for r in (.001, .92)]), zu=B.r((0, 0, 1)), licht=.15); p = B.w((0, y, 5.2)); R.schein.append([*map(float, p), 26., 0])
    for i in range(4): a = i * math.pi / 4; B.kiste(0, y, 4.37, .07, 1.85, .07, 'stein', kipp=a, ohne='n', licht=.3)
    for yy in (4.75, 8.6, 11.9): B.kiste(0, yy, 2.6, 4.7, .24, 3.7, 'stein', ohne='', licht=.35)
    for s_, zz in (('s', 4.3), ('e', 2.2), ('w', 2.2)):
        for q in (-.55, .55): qq = q if s_ == 's' else (q - 2.6 if s_ == 'e' else q + 2.6); B.bogen(qq, 9.3, 10.4, .32, .6, zz, 'stein', s_, glas='dunkel')
    zz = 2.6; B2 = Bau(R, *B.w((0, 0, zz))[[0, 2]], rot); turmdach(B2, 0, 0, 11.95, 3.45, 10.3); B.kiste(0, 23., zz, .14, 2.3, .14, 'metall', ohne='', licht=.3); B.kiste(0, 23.3, zz, 1.1, .14, .14, 'metall', ohne='', licht=.3)

def gruft(R, x, z):
    B = Bau(R, x, z, 0); b = 2.5
    for s_ in 'nwe': B.wand(-b, b, -.2, 3.3, b, 'wand', seite=s_, licht=.8, rauh=.04, fein=.6)
    B.wand(-b, b, -.2, 3.3, b, 'wand', tuer=(0, .85, 2.75), licht=1., rauh=.03, fein=.45); B.giebel(b + .1, 3.3, 5., b, 'wand', 's', licht=.8); B.giebel(b + .1, 3.3, 5., b, 'wand', 'n', licht=.4); B.dach(b + .55, 3.2, 5.25, -b - .4, b + .75, durch=.03, dick=.2); B.kiste(0, 3.3, b + .1, 2 * b + .5, .3, .5, 'stein', ohne='', licht=.6)
    # Gang ins Dunkel, unten glimmt eine Kerze
    for n in (-1, 1): B.platte((.85 * n, -1.2, .4), (.85 * n, -1.2, b), (.85 * n, 2.75, b), (.85 * n, 2.75, .4), 'stein', (-n, 0, 0), 4, 5, licht=1.)
    B.platte((-.85, 2.75, .4), (.85, 2.75, .4), (.85, 2.75, b), (-.85, 2.75, b), 'stein', (0, -1, 0), licht=.5); B.platte((-.85, -1.2, .4), (.85, -1.2, .4), (.85, 2.75, .4), (-.85, 2.75, .4), 'wand', (0, 0, 1), 3, 6, licht=.8, rauh=.04)
    for i in range(4): B.kiste(0, .0 - i * .26, b - .25 - i * .42, 1.7, .26, .46, 'stein', licht=1.)
    B.licht(0, 1.4, 1.1, 26); R.kerze(*B.w((-.62, -.72, .75)), .22, .04); R.kerze(*B.w((-.45, -.78, .62)), .14, .035)
    for i in range(3): B.bogen(0, 0, 2.0, .92 + i * .17, .85 + i * .14, b + .02 + i * .08, 'stein', 's', d=.09)
    for n in (-1, 1):
        p = B.w((1.75 * n, 0, b + .75)); B.N.dreh(p[0], 0, p[2], [(.34, -.1), (.34, .16), (.27, .22), (.22, .34), (.19, .45), (.175, 2.5), (.24, 2.62), (.31, 2.78), (.31, 2.95)], 'stein', 14, licht=.8); B.kiste(1.75 * n, 3.05, b + .4, .7, .22, 1.3, 'stein', ohne='', licht=.6); R.kerzen(*B.w((1.18 * n, .02, b + .75)), 5, .17, .2, watt=17); s = B.w((3.35 * n, 0, b + .5)); B.kiste(3.35 * n, .2, b + .5, .95, .5, .95, 'stein', licht=.8); B.N.dinge.append(['statue', s[0], .45, s[2], 0, 1.]); R.hind.append([float(s[0]), float(s[2]), .62])
    for i in range(2): B.kiste(0, .02 - i * .05, b + .75 + i * .4, 4.6 + i * .5, .14, 1.7, 'stein', licht=1.1)
    B.stab([(math.cos(a) * .42, 4.05 + math.sin(a) * .42, b + .06) for a in np.linspace(0, 2 * math.pi, 17)], .06, 'stein', 6, licht=.4); B.kiste(0, 4.05, b + .06, .09, .84, .09, 'stein', ohne='n', licht=.3); B.kiste(0, 4.05, b + .06, .84, .09, .09, 'stein', ohne='n', licht=.3); B.kiste(0, 5.75, b + .5, .12, .95, .12, 'stein', ohne='', licht=.3); B.kiste(0, 5.9, b + .5, .55, .12, .12, 'stein', ohne='', licht=.3)

def laterne(R, x, z):   # Lichtpunkt wie im Spiel bei x + .65, 2.6
    B = Bau(R, x, z, 0); B.kiste(0, 1.5, 0, .17, 3.3, .17, licht=.8); B.kiste(0, .1, 0, .42, .4, .42, 'stein', licht=.7); B.kiste(.32, 3.0, 0, .95, .11, .11, ohne='', licht=.5); B.kiste(.24, 2.72, 0, .07, .62, .07, kipp=-.75, licht=.4); B.kiste(0, 3.18, 0, .26, .08, .26, ohne='', licht=.3); B.laterne(.65, 2.48, 0, 78, 2.96)
def wegleuchten(R, n, weit=9.):
    """Krumme Pfähle mit Laterne am Wegrand, wo es sonst keine Lichter gibt"""
    K = R.K; r_ = RAND; k = [(i, j) for j in range(2, R.h - 2) for i in range(2, R.w - 2) if K[j + r_, i + r_] == '.' and any(K[j + b + r_, i + a + r_] in ',:' for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]; zuf.shuffle(k); da = [(q[0], q[2]) for q in R.N.lampen]
    for i, j in k:
        if n <= 0: break
        a, b = next((a, b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if K[j + b + r_, i + a + r_] in ',:'); x, z = R.X(i) + a * .35, R.Z(j) + b * .35
        if any(math.hypot(x - p, z - q) < weit for p, q in da) or R.ding_nah(x, z, 2.1) or R.tuer_nah(x, z, 4): continue
        n -= 1; da.append((x, z)); B = Bau(R, x, z, math.atan2(a, b) - math.pi / 2); g = zuf.uniform(-.08, .08); B.stab([(0, -.2, 0), (g, .9, .03), (.02, 1.8, -.02), (.10 + g, 2.55, .02), (.38, 2.95, .02), (.72, 2.98, 0)], lambda t: .085 * (1 - .55 * t), 'rinde', 7, kachel=.7, zacken=.12, licht=.6); B.laterne(.66, 2.38, 0, 125, 2.95); fels(R, x - .1, z + .1, .24, .02, seed=i, licht=.6); R.hind.append([round(float(x), 2), round(float(z), 2), .24])
def brunnen(R, x, z, dach=True):
    B = Bau(R, x, z, .35); p = B.w((0, 0, 0)); N = R.N
    N.dreh(p[0], 0, p[2], [(1.78, -.1), (1.78, .1), (1.55, .12), (1.5, .75), (1.62, .8), (1.64, .98), (1.55, 1.02), (1.22, 1.02), (1.18, .95), (1.15, -1.2)], 'wand', 24, kachel=2.2, licht=1.); w = np.linspace(0, 2 * math.pi, 25); N.gitter(np.array([[(p[0] + r * math.cos(a), -1., p[2] + r * math.sin(a)) for a in w] for r in (.001, 1.15)]), 'glas', np.zeros((2, 25, 2)), zu=('r', 0, 1, 0), licht=.3)
    if dach:
        for s in (-1, 1): B.kiste(s * 1.33, 1.75, 0, .17, 2.7, .19, licht=.7); B.kiste(s * 1.0, 2.75, 0, .09, .8, .1, kipp=s * .8, licht=.3)
        B.kiste(0, 2.98, 0, 3.0, .14, .16, ohne='', licht=.5); B3 = Bau(R, x, z, .35 + math.pi / 2); B3.dach(1.25, 2.85, 3.85, -1.75, 1.75, durch=.04, dick=.08, fein=.8); B.stab([(-1.3, 2.25, 0), (1.3, 2.25, 0)], .075, 'a_holz', 8, licht=.5); B.stab([(t * .02, 2.25 - t * .12, .08) for t in range(9)], .018, 'a_holz', 4, licht=.2); B.stab([(1.42, 2.25, 0), (1.6, 2.25, 0), (1.6, 2.0, .1), (1.75, 2.0, .1)], .02, 'metall', 5, licht=.2)
        q = B.w((.18, 1.02, .08)); N.dreh(q[0], q[1], q[2], [(.001, 0), (.13, 0), (.17, .3), (.15, .3), (.12, .04)], 'a_holz', 10, licht=.5); R.kerzen(*B.w((-1.36, 1.02, .28)), 3, .09, .14, watt=22)
def wegkreuz(R, x, z):
    B = Bau(R, x, z, 0); B.kiste(0, .08, 0, 1.7, .3, 1.7, 'stein', licht=1.); B.kiste(0, .32, 0, 1.2, .24, 1.2, 'stein', licht=.9); B.kiste(0, .55, 0, .75, .26, .75, 'stein', licht=.9)
    prof = [(-.15, 0), (-.11, 1.25), (-.5, 1.22), (-.5, 1.52), (-.11, 1.5), (-.13, 2.05), (.13, 2.05), (.11, 1.5), (.5, 1.52), (.5, 1.22), (.11, 1.25), (.15, 0)]; steinform(B, prof, .22, 0, .66, 0); B.stab([(math.cos(a) * .36, .66 + 1.37 + math.sin(a) * .36, 0) for a in np.linspace(0, 2 * math.pi, 17)], .055, 'stein', 6, licht=.4); R.kerzen(x, .46, z + .5, 5, .4, .08, watt=20)
def steinform(B, umriss, tief, x, y, z, nick=0, kipp=0, dreh=0, mat='stein', licht=.9):
    """Platte aus einem Umriss (gegen den Uhrzeiger oder mit, geschlossen), Vorder- und Rückseite als Fächer in Streifen, Rand rundum"""
    cn, sn, ck, sk, cd, sd = math.cos(nick), math.sin(nick), math.cos(kipp), math.sin(kipp), math.cos(dreh), math.sin(dreh)
    def w(px, py, pz): a, b = px * ck - py * sk, px * sk + py * ck; b, c = b * cn - pz * sn, b * sn + pz * cn; return (x + a * cd + c * sd, y + b, z - a * sd + c * cd)
    u = [np.array(p, 'f8') for p in umriss]; ys = sorted({round(float(p[1]), 3) for p in u}); links, rechts = [], []
    def rand(yy, eps):   # äußerste Kreuzung auf dieser Höhe
        xs = []
        for p, q in zip(u, u[1:] + u[:1]):
            a, b = p[1], q[1]
            if min(a, b) - 1e-9 <= yy + eps <= max(a, b) + 1e-9 and abs(a - b) > 1e-9: xs.append(p[0] + (q[0] - p[0]) * (yy + eps - a) / (b - a))
        return (min(xs), max(xs)) if xs else (0, 0)
    f = tief / 2; e = .025
    for a, b in zip(ys, ys[1:]):
        if b - a < .004: continue
        l0, r0 = rand(a, 1e-4); l1, r1 = rand(b, -1e-4)
        for sg in (1, -1): B.platte(w(l0, a, f * sg), w(r0, a, f * sg), w(r1, b, f * sg), w(l1, b, f * sg), mat, np.array(w(0, 0, sg)) - np.array(w(0, 0, 0)), 1, 1, kachel=1.1, licht=licht if sg > 0 else licht * .6, off=(x * .3 + .5 + (l0 / 1.1), y + a / 1.1))
    P = np.array([[w(*p, f) for p in u + u[:1]], [w(*p, -f) for p in u + u[:1]]]); L = np.concatenate([[0], np.cumsum([np.linalg.norm(q - p) for p, q in zip(u, u[1:] + u[:1])])]) / 1.1; m = np.array(w(0, sum(p[1] for p in u) / len(u), 0)); ax = np.array([[(np.array(w(*(p + (q - p) / 2), 0)) - .05 * np.array([(q - p)[1], 0, 0]) * 0 + (m - np.array(w(*(p + q) / 2, 0))) * .05) for p, q in zip(u, u[1:] + u[:1])]])
    # Kanten hart lassen: jedes Stück Rand für sich
    for i, (p, q) in enumerate(zip(u, u[1:] + u[:1])):
        if np.linalg.norm(q - p) < .01 or (p[1] == ys[0] and q[1] == ys[0]): continue
        n2 = np.array([(q - p)[1], -(q - p)[0]]); 
        fl = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(u, u[1:] + u[:1])); n2 = n2 if fl > 0 else -n2; n3 = np.array(w(n2[0], n2[1], 0)) - np.array(w(0, 0, 0)); B.platte(w(*p, f), w(*q, f), w(*q, -f), w(*p, -f), mat, n3, kachel=1.1, licht=licht * .5)
def grab(R, x, z, k):
    B = Bau(R, x, z, 0); nx, kz, dr = zuf.uniform(-.12, .05), zuf.uniform(-.09, .09), zuf.uniform(-.12, .12); bg = lambda n, r, y, a=0: [(math.cos(t) * r, y + math.sin(t) * r) for t in np.linspace(a, math.pi - a, n)]
    B.kiste(0, .06, -.6, 1.2, .2, .5, 'stein', dreh=dr, licht=.8); art = k % 5
    if art == 1: u = [(.15, 0), (.10, .92), (.44, .89), (.44, 1.21), (.10, 1.18), (.14, 1.52), (-.14, 1.52), (-.10, 1.18), (-.44, 1.21), (-.44, .89), (-.10, .92), (-.15, 0)]
    elif art == 3: u = [(.44, 0), (.42, .8), (.34, 1.1), (.18, 1.36), (0, 1.52), (-.18, 1.36), (-.34, 1.1), (-.42, .8), (-.44, 0)]
    elif art == 4: u = [(.5, 0), (.5, .8), (.36, .82)] + bg(7, .34, .92, .1) + [(-.36, .82), (-.5, .8), (-.5, 0)]
    else: u = [(.48, 0), (.46, .8)] + bg(9, .46, .82, .05) + [(-.46, .8), (-.48, 0)]
    u = [(a * (1 + zuf.uniform(-.03, .03)), b) for a, b in u]; steinform(B, u, .2, 0, .12, -.6, nick=nx, kipp=kz, dreh=dr)
    if art == 1: B.stab([(math.cos(a) * .3, 1.17 + math.sin(a) * .3, -.6 + 1.05 * nx) for a in np.linspace(0, 2 * math.pi, 15)], .045, 'stein', 5, licht=.4)
    else:
        for q in range(3): B.kiste(math.sin(dr) * .1, .82 - q * .13, -.6 + .106 + (.7 - q * .13) * nx, .5 - (q % 2) * .14, .025, .012, 'dunkel', dreh=dr, ohne='n', licht=.1)
    if zuf.random() < .30: R.kerzen(x + zuf.uniform(-.25, .25), .0, z - .22, 3, .16, .09, watt=20)
def mauern(R):
    K = R.K; r_ = RAND; fertig = set()
    for j in range(R.h):
        for i in range(R.w):
            if K[j + r_, i + r_] != 'M' or (i, j) in fertig: continue
            a = 1
            while K[j + r_, i + a + r_] == 'M': a += 1
            b = 1
            while K[j + b + r_, i + r_] == 'M': b += 1
            if b > a: zellen = [(i, j + k) for k in range(b)]; rot = math.pi / 2; n = b
            else: zellen = [(i + k, j) for k in range(a)]; rot = 0; n = a
            fertig |= set(zellen); x = sum(R.X(p) for p, _ in zellen) / n; z = sum(R.Z(q) for _, q in zellen) / n; B = Bau(R, x, z, rot); L = n * Q / 2
            for s_ in 'sn': B.wand(-L, L, -.2, 1.42, .36, 'wand', seite=s_, licht=.9, rauh=.05, fein=.4)
            for s_ in 'ew': B.wand(-.36, .36, -.2, 1.42, L, 'wand', seite=s_, licht=.7)
            m = round(2 * L / .72)
            for k in range(m): B.kiste(-L + (k + .5) * 2 * L / m, 1.47, 0, 2 * L / m * .97, .17, .92, 'stein', ohne='', dreh=zuf.uniform(-.02, .02), kipp=zuf.uniform(-.02, .02), licht=.6)
            for e in (-1, 1): B.kiste(e * (L - .25), .95, 0, .62, 2.3, .98, 'wand', licht=.7, kachel=2.4); B.kiste(e * (L - .25), 2.16, 0, .78, .16, 1.12, 'stein', ohne='', licht=.6); p = B.w((e * (L - .25), 2.24, 0)); turmdach(Bau(R, p[0], p[2], rot), 0, 0, 2.22, .5, .42, mat='stein', knick=0)
            for k in range(int(2 * (L - .6) / .21)):
                q = -L + .7 + k * .21; hh = 1.02 + .06 * math.sin(k * 1.9)
                if zuf.random() > .06: B.kiste(q, 1.55 + hh / 2, 0, .028, hh, .028, 'metall', ohne='uo', kipp=zuf.uniform(-.03, .03), licht=.2); B.kiste(q, 1.57 + hh, 0, .05, .05, .05, 'metall', kipp=.78, ohne='', licht=.2)
            for y in (1.72, 2.36): B.kiste(0, y, 0, 2 * L - 1.1, .035, .045, 'metall', ohne='', licht=.3)
def stand(R, x, z):
    B = Bau(R, x, z, 0); B.kiste(0, .9, 0, 3, .1, 1.3, ohne='', licht=.8); B.kiste(0, .45, .55, 2.9, .85, .06, licht=.6)
    for a in (-1.42, 1.42):
        for c in (-.65, .65): B.kiste(a, 1.25, c, .11, 2.6 + (.25 if c < 0 else 0), .11, licht=.5)
    for i in range(10): t = np.linspace(-1.75 + i * .35, -1.75 + (i + 1) * .35, 2); P = np.array([[(a, 2.78 - v * .5 - .10 * math.sin(v * math.pi) - (.03 if k else 0), -1.0 + v * 2.15) for k, a in enumerate(t)] for v in np.linspace(0, 1, 6)]); m = 'tuch' if i % 2 else 'a_putz'; [B.N.gitter(B.w(P), m, np.zeros((6, 2, 2)) + np.stack(np.meshgrid([0, .3], np.linspace(0, 2, 6)), -1), zu=B.r((0, s, 0)), licht=.5) for s in (1, -1)]; B.platte((t[0], 2.02, 1.16), (t[1], 2.02, 1.16), (t[1], 2.26, 1.15), (t[0], 2.26, 1.15), m, (0, 0, 1), licht=.4)
    for k in range(3): xx = -1. + k * 1.; [B.kiste(xx + a, 1.02, c, *(q), licht=.4) for a, c, q in ((0, .4, (.8, .16, .04)), (0, -.3, (.8, .16, .04)), (-.4, .05, (.04, .16, .7)), (.4, .05, (.04, .16, .7)))]; [B.N.dreh(*B.w((xx + zuf.uniform(-.3, .3), .96, .05 + zuf.uniform(-.26, .32))), [(.001, 0), (.06, .02), (.085, .08), (.06, .15), (.001, .16)], ('tuch', 'rinde', 'a_putz')[k], 7, licht=.3) for _ in range(12)]
    B.laterne(1.05, 1.95, .5, 42, 2.4); B.kiste(-2.1, .3, .4, .7, .6, .7, licht=.5); B.kiste(2.05, .22, -.2, .6, .45, .5, licht=.5, dreh=.4)
def bank(R, x, z, dreh=0):
    B = Bau(R, x, z, dreh); [B.kiste(0, .48, c, 1.75, .06, .2, ohne='', licht=.6) for c in (-.12, .11)]; B.kiste(0, .84, -.27, 1.75, .24, .05, ohne='', nick=-.12, licht=.6); [B.kiste(s * .72, .24, 0, .1, .48, .42, licht=.4) or B.kiste(s * .72, .7, -.27, .08, .6, .07, nick=-.12, licht=.3) for s in (-1, 1)]

# ---------- Alte Bäume und Felsen ----------
def baum(R, x, z, y, r=.42, hoch=7., tot=True, seed=0, tiefe=3):
    """Knorriger Stamm mit Wurzeln und Ästen"""
    g = random.Random(seed * 77 + int(x * 13) + int(z * 7)); N = R.N
    def ast(p, d, r0, L, e):
        n = 7 if e == tiefe else 5; pt = [np.array(p, 'f8')]; d = np.array(d, 'f8'); w = np.array([g.uniform(-1, 1), 0, g.uniform(-1, 1)]) * .16
        for k in range(n): d = d + w + np.array([g.uniform(-.16, .16), g.uniform(-.02, .10), g.uniform(-.16, .16)]); d /= np.linalg.norm(d); pt.append(pt[-1] + d * L / n)
        N.rohr(pt, (lambda t: r0 * (1 + .9 * max(0, 1 - t * 6) ** 2) * (1 - .45 * t)) if e == tiefe else (lambda t: r0 * (1 - .62 * t)), 'rinde', 10 if e == tiefe else 6 if e > 1 else 4, kachel=.9, zacken=.14 if e == tiefe else .06, licht=.55 if e == tiefe else .22, seed=g.random() * 6)
        if e:
            for i in range(3 if e == tiefe else 2 + (g.random() < .4)):
                a = g.uniform(0, 6.28) if i else math.atan2(d[0], d[2]) + g.uniform(-.8, .8); k = g.randint(max(2, n - 3), n) if i else n; ne = g.uniform(.45, 1.15); q = np.array([math.sin(a) * math.sin(ne), math.cos(ne) + .12, math.cos(a) * math.sin(ne)]); ast(pt[k], (q + d * .45), r0 * (.52 if e == tiefe else .5), L * g.uniform(.5, .72), e - 1)
    ast((x, y - .3, z), (g.uniform(-.12, .12), 1, g.uniform(-.12, .12)), r, hoch * .55, tiefe)
    for i in range(6): a = i * 1.047 + g.uniform(-.3, .3); l = g.uniform(1.1, 2.) * (r / .42); N.rohr([(x + math.sin(a) * r * .5, y + .55, z + math.cos(a) * r * .5), (x + math.sin(a) * l * .5, y + .20, z + math.cos(a) * l * .5), (x + math.sin(a + .2) * l * .8, y + .05, z + math.cos(a + .2) * l * .8), (x + math.sin(a + .35) * l * 1.1, y - .12, z + math.cos(a + .35) * l * 1.1)], lambda t: r * .45 * (1 - .8 * t), 'rinde', 6, kachel=.8, zacken=.1, licht=.4)
def fels(R, x, z, r, y=0, mat='a_fels', h=.8, seed=0, licht=.7):
    N = R.N; nu, nv = 12, 7; u, v = np.meshgrid(np.linspace(0, 2 * math.pi, nu + 1), np.linspace(-.35, math.pi / 2, nv + 1)); D = np.stack([np.cos(v) * np.sin(u), np.sin(v), np.cos(v) * np.cos(u)], -1); g = 1 + .34 * rausch(D * 1.9 + seed * 3.1)[..., 0:1] + .14 * rausch(D * 4.3 + seed)[..., 1:2]; P = D * g * r * np.array([1, h, 1]); P[:, -1] = P[:, 0]; P[-1] = P[-1].mean(0); P = P + np.array([x, y, z]); N.gitter(P, mat, np.stack([u * r * .9, v * r], -1) / 2., rohr=np.broadcast_to(np.array([x, y, z]), (nv, nu, 3)), licht=licht)

def mine(R, x, z):
    B = Bau(R, x, z, 0); g = random.Random(3)
    for i, (a, b, c, r) in enumerate([(-2.7, 1., -1.4, 2.2), (2.7, 1., -1.5, 2.2), (-1.6, 3.2, -1.9, 2.3), (1.7, 3.3, -2., 2.3), (0, 4.6, -2.4, 2.1), (-3.6, .2, .1, 1.3), (3.6, .1, .0, 1.4), (0, 3.9, -.9, 1.5), (-2., .1, .9, .7), (2.2, .1, 1., .6)]): p = B.w((a, 0, c)); fels(R, p[0], p[2], r, b, seed=i, h=.95, licht=.8)
    for n in (-1, 1): B.platte((1. * n, -.3, -1.8), (1. * n, -.3, 1.), (1. * n, 2.9, 1.), (1. * n, 2.9, -1.8), 'a_fels', (-n, 0, 0), 5, 5, rauh=.1, licht=.9); B.kiste(1.12 * n, 1.5, 1.05, .3, 3.1, .3, kipp=-.04 * n, licht=.8); B.kiste(1.08 * n, 1.5, -.5, .26, 3., .26, licht=.6); B.kiste(.4 * n, .05, .9, .06, .07, 4.4, 'metall', ohne='', licht=.4)
    B.platte((-1, 2.9, -1.8), (1, 2.9, -1.8), (1, 2.9, 1.), (-1, 2.9, 1.), 'a_fels', (0, -1, 0), 3, 4, rauh=.08, licht=.5); B.platte((-1, -.3, -1.8), (1, -.3, -1.8), (1, 2.9, -1.8), (-1, 2.9, -1.8), 'dunkel', (0, 0, 1), licht=.1); B.kiste(0, 3.08, 1.05, 3.1, .34, .4, ohne='', licht=.8); B.kiste(0, 2.9, -.5, 2.4, .28, .3, ohne='', licht=.5)
    for i in range(7): B.kiste(0, .01, -1. + i * .6, 1.4, .08, .2, licht=.6)
    B.laterne(-.72, 2.4, 1.35, 52, 2.9); B.licht(.4, 1.6, -.9, 14)

# ---------- Burghof ----------
def burg(R):
    B = Bau(R, 0, 0, 0); T = 20.4; g = random.Random(5); warm = 'fenster'
    for s_ in 'news':   # Ringmauer innen, mit Wehrgang und Zinnen
        B.wand(-T, T, -.3, 6.1, -(T - .75), 'wand', tuer=(0, 2.2, 5.2) if s_ == 'n' else None, seite=s_, licht=.75, rauh=.06, fein=.95, kachel=3.2)
        B.wand(-T, T, 5., 6.2, T + .75, 'wand', seite=s_, licht=.15, kachel=3.2)
        a = {'s': ((-T, 6.1, T - .75), (T, 6.1, T - .75), (T, 6.1, T + .75), (-T, 6.1, T + .75)), 'n': ((-T, 6.1, -T - .75), (T, 6.1, -T - .75), (T, 6.1, -T + .75), (-T, 6.1, -T + .75)), 'e': ((T - .75, 6.1, -T), (T + .75, 6.1, -T), (T + .75, 6.1, T), (T - .75, 6.1, T)), 'w': ((-T - .75, 6.1, -T), (-T + .75, 6.1, -T), (-T + .75, 6.1, T), (-T - .75, 6.1, T))}[s_]; B.platte(*a, 'stein', (0, 1, 0), 8, 1, licht=.25); zinnen(B, -T, T, 6.1, T - .35, s_)
        B.kiste(*{'s': (0, 5.6, T - .85), 'n': (0, 5.6, -T + .85), 'e': (T - .85, 5.6, 0), 'w': (-T + .85, 5.6, 0)}[s_], *((2 * T, .28, .3) if s_ in 'sn' else (.3, .28, 2 * T)), 'stein', ohne='', licht=.25)
        if s_ in 'ew':
            n = 1 if s_ == 'e' else -1
            for zz in (-14, -6, 2, 10, 17): B.kiste(n * (T - 1.05), 2.5, zz, .8, 5.6, .95, 'wand', licht=.5, kachel=2.6); B.kiste(n * (T - 1.2), 5.2, zz, 1.1, .2, 1.1, 'stein', ohne='', kipp=n * .35, licht=.3)
    for x in (-T, T):
        for z in (-T, T): turm(B, x, z, 2.7, -.3, 10.2, r2=3.05, licht=.5); turm(B, x, z, 3.25, 10.2, 11.4, r2=2.7, licht=.35); turmdach(B, x, z, 11.3, 3.7, 7.6, n=12); B.bogen(x * .0, 0, 0, .1, .1, 0, 'stein') if 0 else None
    # Tor nach Süden
    for n in (-1, 1): B.kiste(4.4 * n, 4.2, T - .1, 2.6, 9.4, 3., 'wand', licht=.6, kachel=2.8); B4 = Bau(R, 4.4 * n, T - .1, 0); zinnen(B4, -1.3, 1.3, 8.9, 1.2, 'n', br=.7, abst=.95); B.platte((2.2 * n, -.2, T - 1.6), (2.2 * n, -.2, T + 1.4), (2.2 * n, 5.2, T + 1.4), (2.2 * n, 5.2, T - 1.6), 'stein', (-n, 0, 0), 3, 5, licht=.6); B.licht(2.9 * n, 3., T - 2.4, 70); fackel(B, 2.95 * n, 2.85, T - 1.62, (0, -1))
    B.kiste(0, 6.6, T, 7, 2.8, 1.9, 'wand', licht=.5, ohne='', kachel=2.8); [B.kiste(-1.95 + i * .43, 3.0, T + .4, .09, 5.4, .09, 'metall', licht=.3) for i in range(10)]; [B.kiste(0, y, T + .4, 4.3, .09, .11, 'metall', ohne='', licht=.3) for y in (1.2, 2.5, 3.8, 5.)]
    # Palas mit Bergfried. Tür bei z = -9.9
    V = 9.9; B.wand(-11.5, 11.5, -.2, 14.4, -V, 'wand', tuer=(0, 1.1, 3.1), licht=1., rauh=.05, fein=.8, kachel=3.)
    for s_, n in (('e', 1), ('w', -1)): B.platte((11.5 * n, -.2, -18.9), (11.5 * n, -.2, -V), (11.5 * n, 14.4, -V), (11.5 * n, 14.4, -18.9), 'wand', (n, 0, 0), 8, 10, licht=.55, rauh=.05, kachel=3.); turm(B, 10.6 * n, -9.4, 1.9, -.3, 19., r2=2.15, licht=.55, n=14); turm(B, 10.6 * n, -9.4, 2.3, 18.6, 19.6, r2=1.9, licht=.3, n=14); turmdach(B, 10.6 * n, -9.4, 19.5, 2.8, 9., n=10)
    zinnen(B, -11.5, 11.5, 14.4, V + .2, 'n', tief=.6); B.kiste(0, 14.3, -V + .12, 23.4, .4, .5, 'stein', ohne='', licht=.3); B.platte((-11.5, 14.4, -V), (11.5, 14.4, -V), (11.5, 14.4, -18.9), (-11.5, 14.4, -18.9), 'stein', (0, 1, 0), 4, 2, licht=.15)
    B.wand(-4, 4, 13, 27, -12.4, 'wand', licht=.45, kachel=3., fein=1.2)
    for n in (-1, 1): B.platte((4 * n, 13, -19.4), (4 * n, 13, -12.4), (4 * n, 27, -12.4), (4 * n, 27, -19.4), 'wand', (n, 0, 0), 5, 9, licht=.35, kachel=3.)
    turmdach(Bau(R, 0, -15.9, 0), 0, 0, 26.8, 6.4, 13.)
    # Fenster: hohe Spitzbögen, warm von innen
    for q in (-7.6, -5.2, 5.2, 7.6): B.bogen(q, 5.6, 8.4, .62, 1.2, -V, 'stein', 's', glas=warm, sprossen=2); R.schein.append([q, 7.5, -V + 1., 20., 0])
    for q in (-2.5, 0, 2.5): B.bogen(q, 6.4 + (0 if q else .4), 9.2 + (0 if q else .4), .75, 1.4, -V, 'stein', 's', glas=warm, sprossen=2)
    R.schein.append([0, 8., -V + 1.2, 55., 0]); [B.bogen(q, 19, 21.5, .5, 1., -12.4, 'stein', 's', glas=warm) for q in (-1.7, 1.7)]; [B.kiste(q, 7, -V + .3, .75, 14, .7, 'wand', licht=.5, kachel=3.) for q in (-9.0, -3.9, 3.9, 9.0)]
    # Portal
    for n in (-1, 1): B.platte((1.1 * n, -.1, -V - .5), (1.1 * n, -.1, -V), (1.1 * n, 3.1, -V), (1.1 * n, 3.1, -V - .5), 'stein', (-n, 0, 0), licht=.7); p = (1.95 * n, 0, -V + .7); B.N.dreh(p[0], 0, p[2], [(.42, -.1), (.42, .2), (.34, .27), (.27, .42), (.24, .55), (.22, 2.9), (.30, 3.05), (.4, 3.25), (.4, 3.45)], 'stein', 16, licht=.8); B.kiste(1.95 * n, 3.6, -V + .5, .95, .3, 1.5, 'stein', ohne='', licht=.6); fackel(B, 3.05 * n, 2.7, -V + .02, (0, 1)); B.licht(3.05 * n, 3.15, -V + .75, 70)
    B.platte((-1.1, -.1, -V - .7), (1.1, -.1, -V - .7), (1.1, 3.1, -V - .7), (-1.1, 3.1, -V - .7), 'dunkel', (0, 0, 1), licht=.1); B.giebel(2.55, 3.75, 5.6, -V + 1.2, 'stein', 's', licht=.7); [B.platte((n * 2.6, 3.7, -V), (n * 2.6, 3.7, -V + 1.3), (0, 5.7, -V + 1.3), (0, 5.7, -V), 'a_dach', (n, 1, 0), licht=.4) for n in (-1, 1)]; [B.bogen(0, 0, 2.3, 1.15 + i * .2, 1.0 + i * .15, -V + .02 + i * .08, 'stein', 's', d=.1) for i in range(3)]
    for i in range(3): B.kiste(0, .02 - i * .05, -V + 1.1 + i * .45, 6. + i * .5, .14, 2., 'stein', licht=1.)
    # Feuerkörbe im Hof
    for x, z in ((-5.5, 12.1), (5.5, 12.1), (-8.8, -4.4), (8.8, -4.4)):
        p = B.w((x, 0, z)); [B.stab([(x + math.cos(a) * .42, -.02, z + math.sin(a) * .42), (x + math.cos(a) * .16, .8, z + math.sin(a) * .16), (x + math.cos(a) * .34, 1.32, z + math.sin(a) * .34)], .022, 'metall', 5, licht=.3) for a in (0, 2.09, 4.19)]; R.N.dreh(p[0], .92, p[2], [(.001, 0), (.2, .02), (.33, .2), (.36, .34), (.31, .34), (.24, .12), (.001, .10)], 'metall', 12, licht=.6); [B.flamme(x + a, 1.05, z + b, r) for a, b, r in ((0, 0, .26), (.13, .06, .18), (-.12, .08, .19), (.02, -.13, .17), (-.08, -.08, .2))]; B.licht(x, 1.65, z, 105); R.hind.append([float(x), float(z), .5])
    for x in (-13, -9.5, 9.5, 13): B.platte((x - .7, 1.6 + 2, 19.6 * 0 - V + .06), (x + .7, 3.6, -V + .06), (x + .7, 8.4, -V + .06), (x - .7, 8.4, -V + .06), 'tuch', (0, 0, 1), 4, 6, rauh=.05, licht=.5) if abs(x) < 11 else None
def fackel(B, x, y, z, n):
    B.stab([(x, y - .35, z + n[1] * .06), (x, y - .1, z + n[1] * .28), (x, y + .12, z + n[1] * .36)], .035, 'a_holz', 6, licht=.3); B.stab([(x, y - .1, z), (x, y - .05, z + n[1] * .27)], .02, 'metall', 4, licht=.2); B.N.dreh(*B.w((x, y + .05, z + n[1] * .36)), [(.05, 0), (.09, .08), (.10, .16), (.06, .14), (.001, .10)], 'metall', 8, licht=.3); [B.flamme(x + a, y + .15, z + n[1] * .36 + b, r) for a, b, r in ((0, 0, .15), (.05, .02, .11), (-.05, -.02, .11))]

# ---------- alles zusammen ----------
def baue(R, o):
    d = R.d; stil = d['stil']; N = R.N; stein = stil == 'hof'; R.schein = []; R.stamm = []; G = R.G = Boden(R, stein); G.netz('o' if stil != 'moor' else 'o'); K = R.K; r_ = RAND; zuf.seed(d['raum']); R.baeume = [b for b in d.get('baum', [])]; Y = lambda x, z: float(G.y(x, z))
    hs = d.get('haus') or {}
    for c, h in hs.items():
        for j, r in enumerate(d['karte']):
            i = r.find(c)
            if i < 0: continue
            dx, dz = RI[h['r']]; rot = math.atan2(-dx, -dz)
            if h.get('art') == 'kirche': kirche(R, R.X(i) + dx * Q * 1.5, R.Z(j) + dz * Q * 1.35, rot)
            else: haus(R, R.X(i) + dx * Q, R.Z(j) + dz * Q, rot, h)
    mauern(R)
    if d.get('burg'): burg(R)
    n = 0
    for q in d['dinge']:
        a, x, z = q['art'], q['x'], q['z']
        if a == 'laterne': laterne(R, x, z)
        elif a == 'grab': grab(R, x, z, q['i'] + q['j'])
        elif a == 'brunnen': brunnen(R, x, z)
        elif a == 'stand': stand(R, x, z)
        elif a == 'bank': bank(R, x, z)
        elif a == 'wegkreuz': wegkreuz(R, x, z)
        elif a == 'totbaum': baum(R, x, z, Y(x, z), r=.24 + .1 * ((q['i'] * 3 + q['j']) % 3) / 2, hoch=6.4 + (q['i'] % 3), seed=n, tiefe=3)
        elif a in stil_wald.ARTEN: stil_wald.stelle(R, sys.modules[__name__], q, Y(x, z))
        elif a == 'eingang':
            zi = q.get('ziel') or ''
            if zi == 'gruft': gruft(R, x, R.Z(q['j']) - Q)
            elif zi == 'mine': mine(R, x, R.Z(q['j']) - .3)
            elif zi == 'brunnen': brunnen(R, x, z)
        n += 1
    R.weg |= {'laterne', 'grab', 'brunnen', 'stand', 'bank', 'wegkreuz', 'totbaum', 'eingang'} | stil_wald.ARTEN
    # Felsen: Felder F und Findlinge am Rand
    for j in range(R.h):
        for i in range(R.w):
            if K[j + r_, i + r_] == 'F':
                for k in range(2): fels(R, R.X(i) + zuf.uniform(-.5, .5), R.Z(j) + zuf.uniform(-.5, .5), zuf.uniform(1.1, 1.6), zuf.uniform(.2, .9), seed=i * 7 + j + k * 31, h=zuf.uniform(1., 1.6))
    wegleuchten(R, 24 if d['raum'] == 'tiefwald' else {'wald': 9, 'moor': 6, 'dorf': 0, 'friedhof': 2}.get(stil, 0), 8. if d['raum'] == 'tiefwald' else 9.)
    # Ränder: dicke alte Stämme und Findlinge statt nur Tannen
    vorn = [(i, j) for j in range(R.h) for i in range(R.w) if K[j + r_, i + r_] == '#' and any(K[j + b + r_, i + a + r_] not in '#' for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    dicht = {'dorf': .10, 'friedhof': .22, 'wald': .26, 'moor': .20, 'feld': .12}.get(stil, 0); zuf.shuffle(vorn); genommen = []
    for i, j in vorn:
        if len(genommen) >= dicht * len(vorn) or stein: break
        x, z = R.X(i) + zuf.uniform(-.4, .4), R.Z(j) + zuf.uniform(-.4, .4)
        if R.tuer_nah(x, z, 3.2) or any(math.hypot(x - a, z - b) < 5. for a, b in genommen): continue
        genommen.append((x, z)); baum(R, x, z, Y(x, z), r=zuf.uniform(.45, .75) if stil in ('wald', 'moor') else zuf.uniform(.36, .55), hoch=zuf.uniform(8, 12), seed=i + j * 31, tiefe=3); R.stamm.append([i, j]); N.flammen
    for i, j in vorn:
        if not stein and zuf.random() < {'wald': .30, 'moor': .22, 'friedhof': .16, 'feld': .16}.get(stil, .10): x, z = R.X(i) + zuf.uniform(-.9, .9), R.Z(j) + zuf.uniform(-.9, .9); r = zuf.uniform(.35, .95); (None if R.tuer_nah(x, z, 2.4) else fels(R, x, z, r, Y(x, z) - .05, seed=i * 5 + j, licht=.5))
    # Schlucht im Wald: Felswände nach unten
    loch = {(i, j) for j in range(R.h) for i in range(R.w) if K[j + r_, i + r_] == 'o'}
    B = Bau(R, 0, 0, 0)
    for i, j in loch:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (i + a, j + b) in loch: continue
            x, z = R.X(i) + a * Q / 2, R.Z(j) + b * Q / 2; tx, tz = b * Q / 2, a * Q / 2; p = lambda s, y: (x + tx * s, y, z + tz * s); y0, y1 = Y(*p(-1, 0)[::2]), Y(*p(1, 0)[::2]); B.platte(p(-1, -8), p(1, -8), p(1, y1 + .02), p(-1, y0 + .02), 'a_fels', (-a, 0, -b), 4, 10, rauh=.12 * 0 + .0, licht=.6, off=((x + z) / 2.4, 0))
        B.platte((R.X(i) - Q / 2, -8, R.Z(j) + Q / 2), (R.X(i) + Q / 2, -8, R.Z(j) + Q / 2), (R.X(i) + Q / 2, -8, R.Z(j) - Q / 2), (R.X(i) - Q / 2, -8, R.Z(j) - Q / 2), 'dunkel', (0, 1, 0), licht=.05)
