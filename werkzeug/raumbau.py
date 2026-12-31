"""Gemeinsame Helfer für alle Kulissen: Grundriss lesen, Wandzüge mit Öffnungen, Kerzen, Wurzeln, Säulen."""
import json, math, random, numpy as np
from netzbau import Netz, rausch, M
Q = 2.2
BODEN, LOCH, GITTER, UNS, WASSER, EIS = 1, 2, 3, 4, 6, 7
def spitz(t, b, h):   # Spitzbogen: t 0..1 von links nach rechts, halbe Breite b, Höhe h -> (x, y)
    s = 1 - abs(2 * t - 1); R = (b * b + h * h) / (2 * b); a = s * 2 * math.asin(min(1, math.hypot(b, h) / 2 / R)); x = b - R * (1 - math.cos(a)); return (-x if t < .5 else x, R * math.sin(a))
def rund(t, b, h): a = math.pi * (1 - t); return (b * math.cos(a), h * math.sin(a))
def pf(t, k=1.12):   # Gewölbeprofil: 0 am Kämpfer (|t| = 1), 1 im Scheitel
    x = 1 - min(1, abs(t)); R = (1 + k * k) / 2; return math.sqrt(max(0, R * R - (R - x) ** 2)) / k
class Raum:
    def __init__(s, datei):
        d = s.d = json.load(open(datei)); s.w, s.h, s.feld, s.karte = d['w'], d['h'], d['feld'], d['karte']; s.N = Netz(); s.zuf = random.Random(d['ort'] + d['raum']); s.name = d['ort'] + '_' + d['raum']
        s.x0, s.x1, s.z0, s.z1 = s.X(.5), s.X(s.w - 1.5), s.Z(.5), s.Z(s.h - 1.5); s.dinge = d['dinge']; s.tueren = d['tueren']; s.mond = None; s.kalt = 1.; s.hind = []; s.weg = set()   # weg: Dinge des Spiels, die hier schon gebaut sind
        s.raetsel = any(q['art'] in ('kerze', 'schale', 'licht', 'spiegel') for q in s.dinge); s.bloecke = any(q['art'] in ('block', 'platte', 'last', 'lore') for q in s.dinge)
    def X(s, i): return (i - (s.w - 1) / 2) * Q
    def Z(s, j): return (j - (s.h - 1) / 2) * Q
    def F(s, i, j): return 0 if i < 0 or j < 0 or i >= s.w or j >= s.h else s.feld[j][i]
    def ij(s, x, z): return round(x / Q + (s.w - 1) / 2), round(z / Q + (s.h - 1) / 2)
    def tuer_nah(s, x, z, d=1.7): return any(math.hypot(t['x'] - x, t['z'] - z) < d for t in s.tueren)
    def ding_nah(s, x, z, d=1.2, ohne=()): return any(math.hypot(t['x'] - x, t['z'] - z) < d for t in s.dinge if t['art'] not in ohne)
    # Rechtecke gleicher Felder
    def rechtecke(s, wahl):
        frei = {(i, j) for j in range(s.h) for i in range(s.w) if wahl(s.F(i, j), i, j)}; r = []
        while frei:
            i, j = min(frei, key=lambda q: (q[1], q[0])); a = 1
            while (i + a, j) in frei: a += 1
            b = 1
            while all((i + k, j + b) in frei for k in range(a)): b += 1
            r.append((i, j, a, b)); frei -= {(i + k, j + l) for k in range(a) for l in range(b)}
        return r
    def boden(s, mat='boden', y=0, kachel=2.4, rauh=.018, wahl=None, je=5, **k):
        for i, j, a, b in s.rechtecke(wahl or (lambda f, *_: f not in (0, LOCH, UNS, WASSER))):
            x, z = s.X(i) - Q / 2, s.Z(j) - Q / 2; s.N.f(lambda u, v: (x + u * a * Q, y, z + v * b * Q), a * je, b * je, mat, uv=lambda p: (p[0], p[2]), kachel=kachel, rauh=rauh, zu=('r', 0, 1, 0), licht=1.25, **k)
    # Wandzüge: gerade Stücke zwischen offenem Feld und Mauer. (x, z) Anfang, (dx, dz) Richtung, (nx, nz) in den Raum, Länge
    def zuege(s, innen=lambda f: f != 0, aussen=lambda f: f == 0):
        r = []
        for nx, nz in ((0, 1), (0, -1), (1, 0), (-1, 0)):   # Mauer liegt gegen die Normale
            for a in range(s.h if nz else s.w):
                st = None; n = s.w if nz else s.h
                for b in range(n + 1):
                    i, j = (b, a) if nz else (a, b); da = b < n and innen(s.F(i, j)) and aussen(s.F(i - nx, j - nz))
                    if da and st is None: st = b
                    if not da and st is not None:
                        L = (b - st) * Q; x, z = (s.X(st) - Q / 2, s.Z(a) - nz * Q / 2) if nz else (s.X(a) - nx * Q / 2, s.Z(st) - Q / 2); r.append(dict(x=x, z=z, dx=1 if nz else 0, dz=0 if nz else 1, nx=nx, nz=nz, L=L, aussen=(a - (nz or nx)) in (0, (s.h if nz else s.w) - 1), zellen=[(q, a) if nz else (a, q) for q in range(st, b)])); st = None
        return r
    @staticmethod
    def ort(w, q, y, d): return (w['x'] + w['dx'] * q + w['nx'] * d, y, w['z'] + w['dz'] * q + w['nz'] * d)
    def wand(s, w, H, offen=(), mat='wand', unten=0, kachel=2.6, rauh=.04, fein=.32, laibung='stein', rahmen='stein', sockel=None):
        """H(x, z): Oberkante. offen: Liste dict(q=Mitte, b=halbe Breite, u=Unterkante, k=Kämpfer, h=Bogenhöhe, t=Tiefe, rund, hinten=Stoff)"""
        O = lambda q, y, d=0: s.ort(w, q, y, d); hi = ('r', w['nx'], 0, w['nz']); N = s.N; uv = (lambda p: (p[0], p[1])) if w['nz'] else (lambda p: (p[2], p[1]))
        def oben(q): x, _, z = O(q, 0); return H(x - w['nx'] * -.001, z - w['nz'] * -.001)
        def stueck(a, b, u, o):
            if b - a < .01: return
            nu = max(1, round((b - a) / fein)); hm = max(1, round(4.4 / fein)); N.f(lambda p, v: (lambda q: (lambda yu, yo: O(q, yu + v * (yo - yu)))(u(q), o(q)))(a + p * (b - a)), nu, hm, mat, uv=uv, kachel=kachel, rauh=rauh, zu=hi)
        c = 0
        for o in sorted(offen, key=lambda o: o['q']):
            m, b, u, k, h, t = o['q'], o['b'], o['u'], o['k'], o['h'], o.get('t', .6); B = rund if o.get('rund') else spitz; stueck(c, m - b, lambda q: unten, oben); c = m + b
            if u > unten: stueck(m - b, m + b, lambda q: unten, lambda q: u)
            def ob(p, v): x, y = B(p, b, h); x = x - .05 if p <= 0 else x + .05 if p >= 1 else x; yo = oben(m + x); y0 = k + y; return O(m + x, y0 + v * (yo - y0))
            N.f(ob, 18, 9, mat, uv=uv, kachel=kachel, zu=hi)
            def laib(p, v, r=0):
                if p < .2: x, y = -b, u + (k - u) * p / .2
                elif p > .8: x, y = b, k - (k - u) * (p - .8) / .2
                else: x, y = B((p - .2) / .6, b, h); y += k
                return O(m + x, y, -t * v), x, y
            N.f(lambda p, v: laib(p, v)[0], 30, 3, laibung, kachel=1.5, zu=O(m, (u + k) / 2, -t / 2), licht=.8)
            if u > unten: N.f(lambda p, v: O(m - b + 2 * b * p, u, -t * v), 4, 2, laibung, kachel=1.5, zu=('r', 0, 1, 0), licht=.8)
            if o.get('trug'):   # Scheinwand: füllt die Öffnung, im Spiel ausblendbar
                N.marke = 1; N.f(lambda p, v: (lambda x, y: O(m + x * 1.035, unten + v * (k + y * 1.035 + .02 - unten), -.008))(*B(p, b, h)), 16, 10, mat, uv=uv, kachel=kachel, rauh=rauh, zu=hi); N.marke = 0
            if rahmen and not o.get('trug') and o.get('rahmen', True):
                for br, vo, ein in ((.115, .10, .0), (.07, .07, -.13)):   # zwei Wülste, außen und in der Laibung
                    def rp(p, v):
                        _, x, y = laib(p, 0); a = v * 2 * math.pi; e = np.array([x, max(0, y - k)]) if y > k else np.array([1. if x > 0 else -1., 0.]); e = e / max(1e-6, np.linalg.norm(e)); r_ = br * .9 if ein == 0 else -.02; return O(m + x + e[0] * (r_ - br * math.cos(a)), y + e[1] * (r_ - br * math.cos(a)), ein + vo * math.sin(a))
                    P = np.array([[rp(p, v) for p in np.linspace(0, 1, 37)] for v in np.linspace(0, 1, 9)]); ax = P[:-1].mean(0); ax = (ax[:-1] + ax[1:]) / 2; L = np.linspace(0, 2 * (k - u) + 3 * b, 37); N.gitter(P, rahmen, np.stack([np.tile(L, (9, 1)), np.tile(np.linspace(0, .6, 9)[:, None], (1, 37))], -1), rohr=np.tile(ax, (8, 1, 1)), licht=.7)
            if o.get('hinten'): N.f(lambda p, v: O(m - b * 1.1 + 2.2 * b * p, u - .05 + v * (k + h - u + .15), -t), 6, 6, o['hinten'], uv=uv, kachel=kachel, zu=hi, licht=.6)
        stueck(c, w['L'], lambda q: unten, oben)
        if sockel:   # vorspringender Sockel, an Türen unterbrochen
            hs, ts = sockel; offen_ = lambda q: s.F(*s.ij(*[O(q, 0, -.5)[k] for k in (0, 2)])) != 0; e0, e1 = (ts if offen_(-.5) else 0), (ts if offen_(w['L'] + .5) else 0); c = -e0; sch = [o for o in offen if o.get('trug')]
            def leiste(c, a): pr = [(0, ts), (hs * .72, ts), (hs * .86, ts * .8), (hs, ts * .25), (hs + .02, -.02)]; nu = max(1, round((a - c) / .5)); P = np.array([[O(c + (a - c) * i / nu, unten + y, d) for i in range(nu + 1)] for y, d in pr]); U = np.array([[((c + (a - c) * i / nu) / 1.4, k_ * .12) for i in range(nu + 1)] for k_ in range(len(pr))]); N.gitter(P, 'stein', U, zu=('r', w['nx'], .5, w['nz']))
            N.marke = 1
            for o in sch: leiste(o['q'] - o['b'], o['q'] + o['b'])
            N.marke = 0
            for a, b in [(o['q'] - o['b'] - (0 if o.get('trug') else .16), o['q'] + o['b'] + (0 if o.get('trug') else .16)) for o in sorted(offen, key=lambda o: o['q']) if o['u'] < hs] + [(w['L'] + e1, 0)]:
                if a - c > .05: leiste(c, a)
                c = b
    # ---------- Bauteile ----------
    def pfeiler(s, x, z, S, stark=1., unten=0, kap=True):
        N = s.N; r = stark; v = .05; art = getattr(s, 'pfeilerart', 'buendel'); h = S - unten
        if art == 'rund':   # dicke Trommeln, Würfelkapitell (Brunnen)
            N.dreh(x, unten, z, [(.66 * r, 0), (.66 * r, .14), (.60 * r, .17), (.62 * r, .25), (.55 * r, .33), (.46 * r, .38)], 'stein', 24)
            for k in range(m := max(2, round((h - .95) / .55))): a, b = unten + .38 + (h - .95) * k / m, (h - .95) / m; q = .43 * r * (1 + .02 * math.sin(k * 2.6 + x)); N.dreh(x, a, z, [(q - .02, 0), (q, .025), (q, b - .025), (q - .02, b)], 'stein', 20, licht=.6)
            if kap: N.dreh(x, S - .57, z, [(.43 * r, 0), (.50 * r, .03), (.46 * r, .07)], 'stein', 20); N.dreh(x, S - .50, z, [(.44 * r, 0), (.52 * r, .16), (.62 * r, .34), (.66 * r, .36), (.66 * r, .5), (.3 * r, .52)], 'stein', 24, vier=.09)
            return
        if art == 'dorn':   # Altar: schlanker Achtkant mit gedrehten Rippen, Kelch wie eine Dornenkrone
            N.dreh(x, unten, z, [(.68 * r, 0), (.68 * r, .2), (.56 * r, .22), (.56 * r, .46), (.42 * r, .52), (.36 * r, .62)], 'stein', 8); N.dreh(x, unten + .55, z, [(.27 * r, k * (h - 1.2) / 6) for k in range(7)], 'stein', 12)
            for a in range(6): N.rohr([(x + .30 * r * math.cos(b := a * 1.0472 + 2.6 * t), unten + .56 + t * (h - 1.2), z + .30 * r * math.sin(b)) for t in np.linspace(0, 1, 15)], .062 * r, 'stein', 6, licht=.6)
            if kap:
                N.dreh(x, S - .66, z, [(.33 * r, 0), (.41 * r, .04), (.35 * r, .09), (.38 * r, .25), (.55 * r, .47), (.66 * r, .55), (.66 * r, .66), (.3 * r, .68)], 'stein', 16)
                for a in range(8): w_ = a * .7854 + .39; N.rohr([(x + q * r * math.cos(w_), S + y, z + q * r * math.sin(w_)) for q, y in ((.38, -.55), (.52, -.40), (.70, -.24), (.80, -.05))], lambda t: .045 * (1 - t) + .004, 'metall', 5, licht=.4)
            return
        if art == 'kant':   # Schreine: glatter, sich verjüngender Vierkant mit Leuchtfuge
            fu = getattr(s, 'fuge', None); N.quader(x, unten, z, 1.18 * r, .30, 1.18 * r, 'stein', fase=.04, licht=.8); N.quader(x, unten + .30, z, .98 * r, .16, .98 * r, 'stein', fase=.05)
            for k in range(m := 3): b_ = (h - .92) / m; N.quader(x, unten + .46 + k * b_, z, (.78 - .05 * k) * r, b_ - .012, (.78 - .05 * k) * r, 'stein', fase=.045, ohne='ou', licht=.8)
            if fu:
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): N.f(lambda u, v: (x + a * (.394 - .05 * v) * r + b * (u - .5) * .05, unten + .8 + v * (h - 1.7), z + b * (.394 - .05 * v) * r + a * (u - .5) * .05), 1, 5, fu, zu=('r', a, 0, b), licht=.2)
            if kap: N.quader(x, S - .46, z, .80 * r, .16, .80 * r, 'stein', fase=.04); N.quader(x, S - .30, z, 1.02 * r, .14, 1.02 * r, 'stein', fase=.05); N.quader(x, S - .16, z, 1.22 * r, .18, 1.22 * r, 'stein', fase=.03)
            return
        N.dreh(x, unten, z, [(.62 * r, 0), (.62 * r, .16), (.58 * r, .20), (.54 * r, .34), (.58 * r, .38), (.55 * r, .44), (.40 * r, .52)], 'stein', 24, vier=v); N.dreh(x, unten + .5, z, [(.30 * r, k * (S - unten - .92) / 6) for k in range(7)], 'stein', 16)
        for a in range(4): N.dreh(x + .30 * r * math.cos(a * math.pi / 2), unten + .5, z + .30 * r * math.sin(a * math.pi / 2), [(.105 * r, k * (S - unten - .92) / 4) for k in range(5)], 'stein', 9, licht=.6)
        if kap: N.dreh(x, S - .45, z, [(.42 * r, -.02), (.45 * r, .02), (.42 * r, .06), (.44 * r, .14), (.52 * r, .26), (.60 * r, .33), (.62 * r, .36), (.62 * r, .44), (.30 * r, .47)], 'stein', 24, vier=v)
    def konsole(s, x, z, S, r=.5): s.N.dreh(x, S - .62, z, [(.03, -.12), (.10, -.05), (.13, .02), (.10, .10), (.16, .24), (.30, .40), (.36, .44), (.36, .56), (.05, .60)], 'stein', 16, licht=.7)
    def kerze(s, x, y, z, h, r):
        N = s.N; n = 10; ph = s.zuf.random() * 6; prof = [(r * 1.6, 0), (r * 1.2, .014), (r, .05), (r * 1.03, h - .008), (r * .9, h), (.002, h - .010)]
        P = []; U = []
        for a_, b_ in prof:
            P.append([(x + a_ * (t := 1 + .16 * max(0, math.sin(a * 3 + ph)) * (1 if b_ > .02 else 1.8)) * math.cos(a), y + b_ - (.012 * max(0, math.sin(a * 2 + ph)) if b_ > h * .8 else 0), z + a_ * t * math.sin(a)) for a in np.linspace(0, 2 * math.pi, n + 1)]); U.append([(a, b_ * 4) for a in np.linspace(0, 1, n + 1)])
        ax = np.array([[(x, y + (p[1] + q[1]) / 2 - .02, z)] * n for p, q in zip(prof, prof[1:])]); N.gitter(np.array(P), 'wachs', np.array(U), rohr=ax, licht=.7); N.flammen.append((x, y + h, z, r))
    def kerzen(s, x, y, z, n, weit=.24, wz=None, watt=12, farbe=0):
        """Gruppe abgebrannter Stümpfe, eine gemeinsame Lichtquelle"""
        orte = []; wz = weit if wz is None else wz; F = []
        for _ in range(90):
            if len(orte) >= n: break
            q = (x + s.zuf.uniform(-weit, weit), z + s.zuf.uniform(-wz, wz))
            if all(math.dist(q, o) > .1 for o in orte): orte.append(q); h = s.zuf.uniform(.07, .30); s.kerze(q[0], y, q[1], h, s.zuf.uniform(.028, .042)); F.append((q[0], y + h, q[1]))
        c = np.mean(F, 0); s.N.lampen.append([c[0], c[1] + .10, c[2], watt * len(F), farbe])
    def fackel(s, w, q, y=1.72, watt=80, farbe=2):   # Eisenkorb am Wandarm, eine große Flamme
        N = s.N; f = lambda t, h, e: s.ort(w, q + t, y + h, e); N.rohr([f(0, -.34, .02), f(0, -.30, .16), f(0, -.12, .27), f(0, .0, .30)], .018, 'metall', 6, licht=.5); N.quader(*f(0, -.46, .02), .13, .26, .04 if w['dx'] else .13, 'metall', licht=.5) if w['dx'] else N.quader(*f(0, -.46, .02), .04, .26, .13, 'metall', licht=.5)
        p = f(0, 0, .30); N.dreh(p[0], p[1] - .04, p[2], [(.015, 0), (.06, .02), (.085, .10), (.10, .16), (.085, .16), (.02, .10)], 'metall', 10, licht=.6)
        for k in range(5): a = k * 1.2566; N.rohr([(p[0] + .098 * math.cos(a), p[1] + .10, p[2] + .098 * math.sin(a)), (p[0] + .12 * math.cos(a), p[1] + .24, p[2] + .12 * math.sin(a))], .009, 'metall', 4, licht=.4)
        N.flammen.append((p[0], p[1] + .10, p[2], .125)); N.flammen.append((p[0] + .04, p[1] + .10, p[2] + .03, .08)); N.lampen.append([p[0] + w['nx'] * .05, p[1] + .30, p[2] + w['nz'] * .05, watt, farbe])
    def sarg(s, w, q, y=.35, e=-.52, L=2.1):   # Steinsarg quer in der Wand, Deckel mit Grat und Kreuz
        N = s.N; m = lambda a, c: (a, c) if w['dx'] else (c, a); p = lambda t, h, d: s.ort(w, q + t, h, d); a, c = m(L, .74); N.quader(*p(0, y, e), a, .10, c, 'stein', fase=.03, licht=.9); a, c = m(L - .12, .62); N.quader(*p(0, y + .10, e), a, .42, c, 'stein', fase=.02, licht=1)
        for t in (-.62, 0, .62): a, c = m(.42, .03); N.quader(*p(t, y + .19, e + .315), a, .24, c, 'stein', fase=.02)
        y1 = y + .52; pr = [(.37, 0), (.37, .07), (.12, .19), (-.12, .19), (-.37, .07), (-.37, 0)]; lg = L / 2; P = np.array([[p(-lg + 2 * lg * u, y1 + h, e + d) for u in np.linspace(0, 1, 5)] for d, h in pr]); N.gitter(P, 'stein', np.array([[(u * L / 1.3, k * .17) for u in np.linspace(0, 1, 5)] for k in range(6)]), rohr=np.array([[p(0, y1, e)] * 4] * 5) if 0 else np.array([[p(-lg + 2 * lg * (i + .5) / 4, y1 + .02, e) for i in range(4)] for _ in range(5)]), licht=1)
        for g in (-1, 1): N.gitter(np.array([[p(g * lg, y1 + h * v, e + d) for d, h in pr[:3] + pr[3:]] for v in (0, 1)]), 'stein', np.array([[(d, h * v) for d, h in pr] for v in (0, 1)]), zu=('r', w['dx'] * g, 0, w['dz'] * g), licht=.6)
        a, c = m(1.3, .07); N.quader(*p(0, y1 + .17, e), a, .05, c, 'stein', fase=.012); a, c = m(.07, .30); N.quader(*p(.32, y1 + .165, e), a, .05, c, 'stein', fase=.012)
        s.kerzen(*p(-lg - .02 + .25, y1 + .07, e + .30), 2, .08, .05, watt=14) if 0 else None; s.kerzen(*p(-.55, y, e + .46), 3, .22 if w['dx'] else .05, .05 if w['dx'] else .22, watt=12); s.kerzen(*p(.6, y, e + .46), 3, .22 if w['dx'] else .05, .05 if w['dx'] else .22, watt=12)
    def banner(s, w, q, oben=3.3, b=.52, L=2.1, d=.12):   # schweres Tuch an einer Eisenstange, unten in zwei Zungen, darauf ein Ring mit Tropfen
        N = s.N; f = lambda t, y, e: s.ort(w, q + t, y, e); N.rohr([f(-b - .12, oben, d), f(0, oben + .01, d), f(b + .12, oben, d)], .02, 'metall', 6, licht=.5)
        for g in (-1, 1): N.dreh(*f(g * (b + .14), oben - .045, d), [(.005, 0), (.04, .03), (.045, .05), (.005, .1)], 'metall', 8, licht=.4)
        N.f(lambda u, v: (lambda t, l: f(t * (1 - .05 * math.sin(v * 3)), oben - l, d + .03 * math.sin(t * 9 + v * 2) * (.3 + v) + .02 * math.sin(v * 7)))((2 * u - 1) * b, v * (L - .42 * (1 - abs(abs(2 * u - 1) * 2 - 1)) * 0 + .38 * (abs(math.sin(u * 2 * math.pi)) - .5))), 18, 12, 'tuch', zu=('r', w['nx'], 0, w['nz']), licht=.8)
        z = d + .055; N.rohr([f(.2 * math.cos(a), oben - .78 + .2 * math.sin(a), z) for a in np.linspace(0, 2 * math.pi, 21)], .016, 'erz', 5, licht=.4); N.rohr([f(0, oben - .72, z), f(0, oben - .85, z), f(0, oben - 1.02, z), f(0, oben - 1.12, z)], lambda t: .006 + .05 * math.sin(min(1, t * 1.15) * 2.7) ** 2, 'erz', 7, licht=.4)
    def thron(s, w, q, tief=2.4, breit=1.62):   # Podest mit drei Stufen in der Apsis, darauf ein Steinsitz mit hoher Lehne
        N = s.N; f = lambda t, y, e: s.ort(w, q + t, y, e); m = lambda a, c: (a, c) if w['dx'] else (c, a)
        for k in range(3): e0 = -.12 - .36 * k; l = tief - .12 - .36 * k; a, c = m(2 * breit - .02, l); N.quader(*f(0, .17 * k, e0 - l / 2), a, .17, c, 'stein', fase=.03, ohne='u', licht=1)
        e = -tief + .62; y = .51; qd = lambda t, h, d, a, b, c, mat='stein', fa=.03: N.quader(*f(t, y + h, e + d), *((a, b, c) if w['dx'] else (c, b, a)), mat, fase=fa, licht=1)
        qd(0, 0, .06, 1.12, .40, .74); qd(0, .40, .08, .72, .09, .62, 'tuch', .04)
        for g in (-1, 1):
            qd(g * .47, .40, .06, .17, .34, .70); qd(g * .47, .74, .09, .22, .07, .78); N.dreh(*f(g * .47, y + .81, e + .40), [(.02, 0), (.075, .03), (.085, .08), (.05, .14), (.01, .16)], 'stein', 10); qd(g * .5, .0, -.32, .20, 1.95, .20); N.dreh(*f(g * .5, y + 1.95, e - .32), [(.13, 0), (.15, .05), (.09, .10), (.07, .2), (.035, .48), (.004, .72)], 'stein', 10)
        N.f(lambda u, v: (lambda x: f(x, y + .4 + v * (1.35 + spitz(u, .42, .85)[1]), e - .26))((2 * u - 1) * .42), 12, 8, 'stein', zu=('r', w['nx'], 0, w['nz']), licht=1, kachel=1.3); N.f(lambda u, v: (lambda x: f(x, y + .55 + v * (1.05 + spitz(u, .28, .5)[1]), e - .235))((2 * u - 1) * .28), 8, 6, 'tuch', zu=('r', w['nx'], 0, w['nz']), licht=.8)
        N.rohr([f(spitz(t, .42, .85)[0], y + 1.75 + spitz(t, .42, .85)[1], e - .27) for t in np.linspace(0, 1, 13)], .05, 'stein', 7)
        for g in (-1, 1): s.kerzen(*f(g * (breit - .32), .51, e + .1), 9, .2, .24); s.kerzen(*f(g * (breit - .3), .17, -.62), 6, .2, .10) if w['dx'] else s.kerzen(*f(g * (breit - .3), .17, -.62), 6, .1, .2)
    def wandbrunnen(s, w, q, u=.62):   # Nische mit Becken, aus einem Rohr rinnt Wasser
        N = s.N; f = lambda t, y, e: s.ort(w, q + t, y, e); p = f(0, u - .02, -.12); N.dreh(*p, [(.10, -.30), (.30, -.16), (.50, .04), (.56, .16), (.56, .22), (.48, .22), (.44, .12), (.05, .06)], 'stein', 22, licht=.9); N.dreh(p[0], u + .13, p[2], [(.47, 0), (.24, .001), (.004, .0)], 'wasser', 18, licht=.5)
        o = f(0, 1.72, -.60); N.dreh(*f(0, 1.56, -.70), [(.02, 0), (.19, .05), (.24, .16), (.19, .28), (.02, .33)], 'stein', 14); N.rohr([o, f(0, 1.74, -.42), f(0, 1.71, -.34)], .035, 'metall', 7, licht=.5); N.rohr([f(0, 1.70, -.33), f(0, 1.60, -.27), f(0, 1.2, -.235), f(0, .76, -.23)], lambda t: .017 + .006 * math.sin(t * 19), 'wasser', 6, licht=.3); N.lampen.append([*f(0, 1.25, .1), 16, 1])
    def radleuchter(s, x, y, z, oben, r=.62, n=8, watt=85, farbe=0):
        """Eiserner Reif an drei Ketten, mit Kerzen: hellt die Mitte großer Räume auf und steht niemandem im Weg"""
        N = s.N; w = np.linspace(0, 2 * math.pi, 33)
        for h, d in ((0, .022), (.10, .014)): N.rohr([(x + r * math.cos(a), y + h, z + r * math.sin(a)) for a in w], d, 'metall', 6, licht=.5)
        for k in range(3): a = k * 2.0944 + .4; N.rohr([(x + r * math.cos(a) * (1 - t), y + .1 + t * 1.0, z + r * math.sin(a) * (1 - t)) for t in np.linspace(0, 1, 6)], .011, 'metall', 5, zacken=.5, licht=.4)
        N.rohr([(x, y + 1.05 + t * (oben - y - 1.05), z) for t in np.linspace(0, 1, 9)], .016, 'metall', 5, zacken=.5, licht=.4)
        for k in range(n): a = k * 2 * math.pi / n; p = (x + r * math.cos(a), z + r * math.sin(a)); N.dreh(p[0], y + .02, p[1], [(.012, 0), (.055, .04), (.06, .055), (.02, .05)], 'metall', 8, licht=.4); s.kerze(p[0], y + .06, p[1], s.zuf.uniform(.09, .2), .026)
        N.lampen.append([x, y + .30, z, watt, farbe])
    def wurzel(s, weg, dicke, seiten=8, je=5, seed=0):
        P = [np.array(p, 'f8') for p in weg]; n = (len(P) - 1) * je; pt = []
        for i in range(n + 1):
            u = i / n * (len(P) - 1); k = min(len(P) - 2, int(u)); f = u - k; a, b, c, d = P[max(0, k - 1)], P[k], P[k + 1], P[min(len(P) - 1, k + 2)]; q = .5 * ((2 * b) + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3); pt.append(q + rausch(q * 2.3, seed) * .06)
        s.N.rohr(pt, dicke, 'rinde', seiten, kachel=.7, zacken=.14, seed=seed); return pt
    def leiter(s, w, q, l, b, H, art='holz'):
        """Luke im Gewölbe mit Schacht nach oben, Licht darin, davor eine Leiter (holz) oder Steigeisen in der Wand (eisen)"""
        N = s.N; u = lambda x, z: H(min(max(x, s.x0 + .02), s.x1 - .02), min(max(z, s.z0 + .02), s.z1 - .02)); hoehen = [u(l[0] + a * b, l[2] + c * b) for a in (-1, 0, 1) for c in (-1, 0, 1)]; y0, y1 = min(hoehen) - .10, max(hoehen) + .06; yo = y1 + 1.35; f = lambda t, y, e: s.ort(w, q + t, y, e); m = lambda a, c: (a, c) if w['dx'] else (c, a)
        # Rahmen aus vier Balken oder Steinen, verdeckt die Schnittkante
        stoff, d = ('balken', .17) if art == 'holz' else ('stein', .20)
        for g in (-1, 1):
            a, c = m(2 * b + 2 * d, d); N.quader(*f(0, y0, .70 + g * (b + d / 2 - .02)), a, y1 - y0, c, stoff, fase=.02, licht=1); a, c = m(d, 2 * b); N.quader(*f(g * (b + d / 2 - .02), y0, .70), a, y1 - y0, c, stoff, fase=.02, licht=1)
        # Schacht
        for g in (-1, 1):
            N.f(lambda u_, v: f(-b + 2 * b * u_, y1 - .1 + v * (yo - y1 + .1), .70 + g * b), 6, 8, 'wand', kachel=2.0, rauh=.02, zu=('r', -g * w['nx'], 0, -g * w['nz']), licht=1); N.f(lambda u_, v: f(g * b, y1 - .1 + v * (yo - y1 + .1), .70 - b + 2 * b * u_), 6, 8, 'wand', kachel=2.0, rauh=.02, zu=('r', -g * w['dx'], 0, -g * w['dz']), licht=1)
        N.f(lambda u_, v: f(-b + 2 * b * u_, yo, .70 - b + 2 * b * v), 4, 4, 'balken' if art == 'holz' else 'dunkel', zu=('r', 0, -1, 0), licht=.8)
        N.lampen.append([*f(.12, yo - .42, .78), 210 if art == 'holz' else 170, 0 if art == 'holz' else 1]); N.lampen.append([*f(0, y0 - .10, .92), 95 if art == 'holz' else 70, 0 if art == 'holz' else 1])   # der Schein, der durch die Luke auf die Sprossen fällt
        if art == 'eisen':   # Bügel in der Wand, dazu ein Seil in der Mitte
            for k in range(int((yo - .2) / .34)): y = .42 + k * .34; e = .13 if k % 7 != 4 else .07; N.rohr([f(-.21, y, -.02), f(-.21, y + .01, e), f(0, y - .012, e + .015), f(.21, y + .01, e), f(.21, y, -.02)], .016, 'metall', 6, licht=.6)
            N.rohr([f(.02 + .03 * math.sin(k * .8), yo - k * (yo - .5) / 16, .70 + .02 * math.sin(k * 1.3)) for k in range(17)], .022, 'faden', 6, licht=.6); p = f(.02, .06, .74); N.dreh(*p, [(.15, 0), (.17, .02), (.20, .30), (.205, .31), (.19, .30), (.14, .04)], 'holz', 14, licht=.9)
            for h in (.07, .24): N.dreh(p[0], p[1] + h, p[2], [(.172 + h * .1, 0), (.182 + h * .1, .005), (.182 + h * .1, .035), (.172 + h * .1, .04)], 'metall', 14, licht=.5)
            return
        top = yo - .25; e = lambda y: 1.42 - 1.02 * y / top   # die Leiter lehnt am oberen Rand
        for g in (-1, 1): N.balken(f(g * .27, -.02, e(0)), f(g * .25, top, e(top)), .105, .070, 'holz', seed=3 + g, krumm=.012, licht=1.4)
        for k in range(int((top - .15) / .31)):
            y = .32 + k * .31; k_ = .012 * math.sin(k * 2.3); N.rohr([f(-.29, y - k_, e(y)), f(0, y - .008, e(y) + .004), f(.29, y + k_, e(y))], .030, 'holz', 7, licht=1.0)
            if k in (3, 4, 9):   # geflickt, mit Strick umwickelt
                for g in (-1, 1):
                    for j in range(3): N.dreh(*f(g * .262, y - .035 + j * .022, e(y)), [(.052, 0), (.062, .011), (.052, .022)], 'faden', 9, licht=.4)
