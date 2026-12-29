"""Landmarken im tiefen Wald: Bäume mit einem starken Ast über dem Weg, Galgen, Glockenbäume, Hochsitz, Meiler, Köhlerhütte.
Der Ast eines Baums zeigt immer zum nächsten Wegfeld. Dieselbe Regel steht in spiel/tiefwald.js (astZiel), damit der Held genau dort hängt."""
import math, random, numpy as np
AST_Y = 4.9; SEIL_Y = 4.75; GLOCKE = [(.4, 1.5), (2.6, 1.35), (4.5, 1.6)]   # Winkel und Abstand der drei Glocken an jedem Baum, gleich in tiefwald.js
ARTEN = {'ast', 'galgen', 'glockenbaum', 'hochsitz', 'meiler', 'koehler'}

def ast_ziel(R, i, j):
    """Das nächste Wegfeld: kleinster Abstand, bei Gleichstand zuerst oben, dann links. Mindestens zwei Felder weit"""
    best = None
    for b in range(R.h):
        for a, c in enumerate(R.karte[b]):
            d = (a - i) ** 2 + (b - j) ** 2
            if c == ',' and 2 <= d <= 30 and (best is None or d < best[0]): best = (d, a, b)
    return (R.X(best[1]), R.Z(best[2])) if best else (R.X(i) + 3, R.Z(j))

def ast(R, B_, x, z, y, i, j, gross):
    """Alter Baum. Ein Ast geht waagrecht über den Weg, glatt, als hinge dort oft etwas"""
    g = random.Random(i * 31 + j); N = R.N; tx, tz = ast_ziel(R, i, j); dx, dz = tx - x, tz - z; L = math.hypot(dx, dz); dx, dz = dx / L, dz / L; r = 1.05 if gross else .52; h = 13.5 if gross else 9.5
    B_.baum(R, x, z, y, r=r, hoch=h * (1.25 if gross else 1.1), seed=i * 3 + j, tiefe=3)
    q = lambda s, hh, seit=0: (x + dx * s - dz * seit, hh, z + dz * s + dx * seit)
    N.rohr([q(r * .2, 3.5), q(r * .9, 4.25), q(L * .45, AST_Y - .02, .10), q(L * .75, AST_Y + .06, -.04), q(L, AST_Y + .10, 0), q(L + .9, AST_Y + .22, .12), q(L + 1.9, AST_Y + .75, .4)], lambda t: (.30 if gross else .23) * (1 - .62 * t), 'rinde', 9, kachel=.8, zacken=.07, licht=.5)
    for s_ in (0, .92):   # Hier hängt der Held, und daneben hing schon einer: Das Holz ist an beiden Stellen blank gerieben
        for f_ in (-.10, .10):
            t_ = (4 + (s_ + f_) / .9) / 6 if s_ + f_ > 0 else (3 + (L * .25 + s_ + f_) / (L * .25)) / 6; yy = AST_Y + .10 + max(0, s_ + f_) / .9 * .12; qs = max(0, s_ + f_) / .9 * .12; rr = (.30 if gross else .23) * (1 - .62 * t_) * 1.075 + .004
            N.rohr([q(L + s_ + f_ - .062, yy - .004, qs), q(L + s_ + f_ - .04, yy, qs), q(L + s_ + f_ + .04, yy + .004, qs), q(L + s_ + f_ + .062, yy + .006, qs)], lambda t: rr * (.93 if t in (0, 1) else 1), 'a_holz', 14, kachel=.5, licht=1.)
    for k in range(5 if gross else 3):
        s = L * (.35 + .22 * k); u = g.choice((-1, 1)); N.rohr([q(s, AST_Y + .1), q(s + .4, AST_Y + .7, u * .5), q(s + .7, AST_Y + 1.5, u * 1.1), q(s + 1.2, AST_Y + 2.1, u * 1.9)], lambda t: .085 * (1 - .75 * t), 'rinde', 5, kachel=.7, zacken=.06, licht=.3)
    if gross:   # drei weitere starke Äste, damit die Krone von weitem auffällt
        a0 = math.atan2(dx, dz)
        for k in range(5):
            a = a0 + 1.1 + k * 1.02; w = g.uniform(5.2, 7.4); pt = [(x + math.sin(a) * w * t, 6.2 + k * .55 + 2.1 * math.sin(t * 2.2) + g.uniform(-.2, .2), z + math.cos(a) * w * t) for t in (.05, .25, .5, .75, 1)]; N.rohr(pt, lambda t: .42 * (1 - .72 * t), 'rinde', 8, kachel=.8, zacken=.08, licht=.35)
            for m in (2, 3, 4): p = pt[m]; b = a + g.uniform(-1, 1); N.rohr([p, (p[0] + math.sin(b) * 1., p[1] + .7, p[2] + math.cos(b) * 1.), (p[0] + math.sin(b) * 2.2, p[1] + 1.9, p[2] + math.cos(b) * 2.2)], lambda t: .12 * (1 - .8 * t), 'rinde', 5, kachel=.7, licht=.2)
    R.hind.append([round(float(x), 2), round(float(z), 2), 1.25 if gross else .7])

def galgen(R, B_, x, z):
    """Drei Pfosten im Dreieck, oben mit Balken verbunden. Die Seile kommen im Spiel dazu, weil sie schwingen"""
    B = B_.Bau(R, x, z, 0); e = [(math.sin(a) * 2.5, math.cos(a) * 2.5) for a in (0, 2.094, 4.189)]
    for k, (a, c) in enumerate(e):
        B.kiste(a, 2.4, c, .30, 5.2, .30, dreh=k * 2.094, licht=.9); B.kiste(a, .18, c, .72, .5, .72, 'stein', dreh=k * 2.094 + .3, licht=.8); u, v = e[(k + 1) % 3]; m = ((a + u) / 2, (c + v) / 2); l = math.hypot(u - a, v - c)
        B.kiste(m[0], 5.0, m[1], .26, .28, l + .9, dreh=math.atan2(u - a, v - c), ohne='', licht=.6)
        for s in (.16, .84): p = (a + (u - a) * s, c + (v - c) * s); B.kiste(p[0], 4.42, p[1], .12, 1.05, .12, dreh=math.atan2(u - a, v - c), nick=(-.75 if s < .5 else .75), licht=.4)
        R.hind.append([round(float(x + a), 2), round(float(z + c), 2), .34])
    # Steinkranz, und darin Erde, auf der nichts wächst
    for k in range(26):
        a = k / 26 * 6.283; B_.fels(R, x + math.sin(a) * 3.9, z + math.cos(a) * 3.9, zuf(k, .20, .42), .02, seed=k * 3, h=.7, licht=.7)
    B.kiste(1.15, .42, -.2, .5, .84, .5, licht=.8, dreh=.5); B.kiste(1.15, .86, -.2, .62, .07, .62, ohne='', licht=.6, dreh=.5)

def zuf(k, a, b): return a + (b - a) * (abs(math.sin(k * 12.9898) * 43758.5453) % 1)

def glockenbaum(R, B_, x, z, y, i, j):
    B_.baum(R, x, z, y, r=.34, hoch=8.2, seed=i * 5 + j, tiefe=3); N = R.N
    for a, d in GLOCKE:
        a += i * .7 + j; s, c = math.sin(a), math.cos(a); N.rohr([(x + s * .1, 3.0, z + c * .1), (x + s * d * .5, 3.75, z + c * d * .5), (x + s * d, 3.86, z + c * d), (x + s * (d + .7), 4.15, z + c * (d + .7))], lambda t: .11 * (1 - .65 * t), 'rinde', 6, kachel=.7, zacken=.05, licht=.35)
    R.hind.append([round(float(x), 2), round(float(z), 2), .5])

def hochsitz(R, B_, x, z):
    """Ansitz auf vier schiefen Beinen, Plattform bei 4,2 m, Fenster nach Osten, Leiter im Norden. Drin ein Stuhl und elf Stummel auf dem Brett"""
    B = B_.Bau(R, x, z, 0); H = 4.2
    for a in (-1, 1):
        for c in (-1, 1): B.stab([(a * 1.45, -.2, c * 1.45), (a * 1.18, 2.2, c * 1.18), (a * 1.0, H, c * 1.0), (a * .98, H + 2.15, c * .98)], .105, 'rinde', 8, kachel=.8, zacken=.05, licht=.6); R.hind.append([round(float(x + a * 1.4), 2), round(float(z + c * 1.4), 2), .22])
    for a in (-1, 1): B.stab([(a * 1.38, .5, -1.38), (a * 1.05, H - .3, 1.05)], .06, 'rinde', 6, licht=.3); B.stab([(-1.38, .5, a * 1.38), (1.05, H - .3, a * 1.05)], .06, 'rinde', 6, licht=.3)
    for k in range(9): B.kiste(-1.08 + k * .27, H, 0, .25, .06, 2.3, ohne='', licht=.7)
    for s_, br in (('w', 1), ('s', 1)):   # geschlossene Rückwand und Seite, vorn und nach Osten offen bis auf ein Brett
        for k in range(7):
            q = -1. + k * .33; p = (-1.08, H + .95, q) if s_ == 'w' else (q, H + .95, 1.08); B.kiste(*p, *((.05, 1.95, .31) if s_ == 'w' else (.31, 1.95, .05)), ohne='', licht=.5, kipp=zuf(k + (7 if s_ == 'w' else 0), -.03, .03))
    for k in range(3): B.kiste(1.08, H + .22 + k * .3, 0, .05, .27, 2.2, ohne='', licht=.6)
    B.kiste(1.12, H + 1.02, 0, .34, .06, 2.3, ohne='', licht=.9)
    for a, s in ((-1, .30), (1, -.30)): B.kiste(a * .72, H + 2.42, 0, 1.6, .06, 2.9, 'a_dach', kipp=-a * .30 * -1, ohne='', licht=.6)
    for a in (-.28, .28): B.stab([(a, -.1, -2.15), (a, H + .5, -1.1)], .05, 'a_holz', 6, licht=.6)
    for k in range(11): t = (k + .7) / 11.6; B.kiste(0, H * t + .1, -2.12 + 1.02 * t, .62, .05, .07, ohne='', licht=.6)
    # Stuhl, dem Fenster zugewandt
    for a in (-.2, .2):
        for c in (-.2, .2): B.kiste(.12 + a, H + .24, c, .045, .46, .045, licht=.6)
    B.kiste(.12, H + .48, 0, .48, .05, .48, ohne='', licht=.8); B.kiste(-.12, H + .86, 0, .05, .5, .46, ohne='', licht=.6); [B.kiste(-.10, H + .7, c, .045, .5, .045, licht=.4) for c in (-.2, .2)]
    for k in range(11): h = zuf(k + 40, .02, .075); p = B.w((1.10 + zuf(k, -.09, .09), H + 1.05, -1. + k * .2)); g_ = zuf(k + 9, .85, 1.25); R.N.dreh(p[0], p[1], p[2], [(.058 * g_, 0), (.054 * g_, .007), (.036, .013), (.029, .022), (.027, h), (.024, h + .004), (.017, h - .003), (.008, h - .008), (.001, h - .008)], 'wachs', 16, licht=1.); B.stab([(1.10 + zuf(k, -.09, .09), H + 1.04 + h, -1. + k * .2), (1.10 + zuf(k, -.09, .09) + .004, H + 1.063 + h, -1. + k * .2 + .003)], .0028, 'dunkel', 5)
    R.schein.append([float(x + .7), H + 1.5, float(z), 7., 1])

def meiler(R, B_, x, z, k):
    """Kohlenmeiler: Erdkuppel mit Holzkranz, oben und an zwei Löchern glüht es"""
    N = R.N; nu, nv = 22, 8; u, v = np.meshgrid(np.linspace(0, 2 * math.pi, nu + 1), np.linspace(-.10, math.pi / 2, nv + 1)); r = 2.15; g = 1 + .05 * np.sin(u * 5 + k) * np.cos(v) + .04 * np.sin(u * 9 + v * 6); P = np.stack([x + np.cos(v) ** .8 * np.sin(u) * r * g, np.sin(v) * 2.35 * g, z + np.cos(v) ** .8 * np.cos(u) * r * g], -1) if 0 else np.stack([x + np.abs(np.cos(v)) ** .8 * np.sin(u) * r * g, np.sin(v) * 2.35 * g, z + np.abs(np.cos(v)) ** .8 * np.cos(u) * r * g], -1); P[:, -1] = P[:, 0]; P[-1] = P[-1].mean(0)
    N.gitter(P, 'grund', np.stack([u * r, v * r], -1) / 8, rohr=np.broadcast_to(np.array([x, .4, z]), (nv, nu, 3)), licht=.9); B = B_.Bau(R, x, z, k * .8)
    for i in range(30): a = i / 30 * 6.283; B.stab([(math.sin(a) * (r + .16), -.05, math.cos(a) * (r + .16)), (math.sin(a) * (r - .12), .62 + zuf(i, 0, .25), math.cos(a) * (r - .12))], .075, 'rinde', 5, licht=.4)
    for a, y_ in ((.5, .85), (3.4, .95), (5.1, .8)):
        s, c = math.sin(a), math.cos(a); pt = lambda w, r_, t: (s * t + c * math.cos(w) * r_, y_ + math.sin(w) * r_ * .8 + (2.16 - t) * -.3, c * t - s * math.cos(w) * r_); m_ = 11
        ro = [.15 + zuf(q_ + k * 3, -.03, .04) for q_ in range(m_)]; ro.append(ro[0]); N.gitter(np.array([[B.w(pt(q_ / m_ * 6.283, ro[q_] * f_, t_)) for q_ in range(m_ + 1)] for f_, t_ in ((.02, 2.13), (.6, 2.15), (1., 2.20))]), 'fenster', np.zeros((3, m_ + 1, 2)), zu=B.r((s, 0, c)), licht=.2)
        for q_ in range(m_): w_ = q_ / m_ * 6.283 + zuf(q_, -.1, .1); B.stab([pt(w_, ro[q_] * .92, 2.02), pt(w_ + .1, ro[q_] * 1.12, 2.24), pt(w_ + .2, ro[q_] * 1.7, 2.20)], .038, 'rinde', 5, licht=.3)
        p = B.w((s * 2.7, y_ + .1, c * 2.7)); N.lampen.append([*map(float, p), 34., 2])
    for i in range(4): B.stab([(2.9 + i * .05, .1 + i * .13, -1.2), (2.95 - i * .03, .1 + i * .13, 1.0)], .10, 'rinde', 6, licht=.4)
    B.stab([(-2.2, 0, 1.6), (-1.35, 2.2, .6)], .035, 'a_holz', 5, licht=.4); R.hind.append([round(float(x), 2), round(float(z), 2), 2.25])

def koehler(R, B_, x, z):
    """Köhlerhütte: Stangen zu einem Kegel gestellt, mit Rinde und Erde gedeckt, der Eingang zeigt nach Süden"""
    B = B_.Bau(R, x, z, .4); N = R.N
    for i in range(22):
        a = (i + .5) / 22 * 6.283
        if abs(math.remainder(a, 6.283)) < .30: continue
        s, c = math.sin(a), math.cos(a); B.stab([(s * 2.15, -.1, c * 2.15), (s * 1.0, 2.05, c * 1.0), (-s * .16, 4.15 + zuf(i, 0, .5), -c * .16)], .085, 'rinde', 6, kachel=.8, licht=.5)
    n = 20; a = np.linspace(.34, 5.94, n + 1); t = np.linspace(0, 1, 6)[:, None]; P = np.stack([np.sin(a) * (2.02 - 1.84 * t), np.broadcast_to(t * 3.6, (6, n + 1)), np.cos(a) * (2.02 - 1.84 * t)], -1); N.gitter(B.w(P), 'grund', np.stack([np.broadcast_to(a * 2, (6, n + 1)), np.broadcast_to(t * 4, (6, n + 1))], -1) / 6, zu=None, rohr=np.broadcast_to(np.array(B.w((0, 1, 0))), (5, n, 3)), licht=.6)
    B.platte((-.62, 0, 1.2), (.62, 0, 1.2), (.35, 1.95, .95), (-.35, 1.95, .95), 'dunkel', (0, 0, 1), licht=.1)
    for s in (-1, 1): B.stab([(s * .68, -.1, 2.1), (s * .36, 2.0, 1.12)], .10, 'rinde', 6, licht=.6)
    B.laterne(.95, 1.7, 1.75, 74, 2.3); B.stab([(1.3, -.1, 1.55), (1.2, 2.2, 1.6), (.95, 2.34, 1.75)], .05, 'rinde', 6, licht=.5); B.stab([(-1.6, .28, 2.5), (-.2, .28, 3.1)], .22, 'rinde', 8, licht=.7); R.hind.append([round(float(x), 2), round(float(z), 2), 2.2])

def stelle(R, B_, q, y):
    a, x, z, i, j = q['art'], q['x'], q['z'], q['i'], q['j']
    if a == 'ast': ast(R, B_, x, z, y, i, j, R.karte[j][i] == 'A')
    elif a == 'galgen': galgen(R, B_, x, z)
    elif a == 'glockenbaum': glockenbaum(R, B_, x, z, y, i, j)
    elif a == 'hochsitz': hochsitz(R, B_, x, z)
    elif a == 'meiler': meiler(R, B_, x, z, i + j)
    elif a == 'koehler': koehler(R, B_, x, z)
