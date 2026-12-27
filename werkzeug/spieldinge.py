"""Bewegliche Dinge und Waffen für das Spiel, alle in einer Datei: kulissen/dinge.kul. Kopf: teile [name...], stoffe [name...].
Jedes Teil steht im Ursprung wie sein Vorgänger in ort.js. uv1.x trägt die Verschattung (AO), uv1.y einen Zufallswert je Brett oder Stein.
Aufruf: NS=<spielordner> python spieldinge.py"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageFilter
import netzbau
from netzbau import Netz, schreibe, rausch
Z = os.environ.get('NS', '/home/user/werk/nachtsiegel') + '/spiel/kulissen/'
ST = ['stein', 'fels', 'dholz', 'dmetall', 'messing', 'knochen', 'wachs', 'dunkel', 'ton', 'rot', 'glut', 'leder', 'erz', 'schneide', 'erde']
netzbau.M.clear(); netzbau.M.update({n: i for i, n in enumerate(ST)})
rn = np.random.default_rng(5); r_ = lambda a, b: float(rn.uniform(a, b)); T = {}; tau = 2 * math.pi
class B(Netz):
    """Netz mit ein paar Griffen mehr: Hölzer mit Maserung längs, Nieten, Ringe, Kugeln, Verformen"""
    def nach(s, k, f):   # alle Teile ab k verformen
        for t in s.teile[k:]:
            P = np.array([[f(p) for p in z] for z in t['P']]); t['P'] = P
        return s
    def setz(s, k, M):
        M = np.array(M); A = np.linalg.inv(M[:3, :3]).T
        for t in s.teile[k:]: t['P'] = t['P'] @ M[:3, :3].T + M[:3, 3]; n = t['N'] @ A.T; t['N'] = n / np.maximum(1e-9, np.linalg.norm(n, axis=-1, keepdims=True))
        if np.linalg.det(M[:3, :3]) < 0:   # gespiegelt: Umlauf umdrehen
            for t in s.teile[k:]: t['P'], t['N'], t['uv'] = t['P'][:, ::-1], t['N'][:, ::-1], t['uv'][:, ::-1]
        return s
    def holz(s, x, y, z, a, b, c, fase=.012, achse=None, dreh=0, kipp=0, m='dholz', krumm=.006, n=6):
        """Brett oder Balken: runde Kanten, Maserung in der langen Richtung, leicht krumm"""
        h = np.array([a, b, c]) / 2; i = int(np.argmax(h)) if achse is None else achse; j, k = [q for q in range(3) if q != i]; f = min(fase, h[j] * .6, h[k] * .6); v0 = r_(0, 9); u0 = r_(0, 9); se = r_(0, 50); K = len(s.teile)
        # Querschnitt mit gerundeten Ecken
        q = []; 
        for (sx, sy), w0 in zip(((1, 1), (-1, 1), (-1, -1), (1, -1)), (0, .25, .5, .75)):
            for e in (0, .5, 1): w = (w0 + e * .25) * tau; q.append((sx * (h[j] - f) + f * math.cos(w), sy * (h[k] - f) + f * math.sin(w)))
        q.append(q[0]); L = np.concatenate([[0], np.cumsum([math.dist(a_, b_) for a_, b_ in zip(q, q[1:])])]); t = np.array([-h[i], -h[i] + f, *np.linspace(-h[i] + f, h[i] - f, n + 1)[1:-1], h[i] - f, h[i]]); P = np.zeros((len(t), len(q), 3)); U = np.zeros((len(t), len(q), 2)); ax = np.zeros((len(t) - 1, len(q) - 1, 3))
        for e, w in enumerate(t):
            z_ = 1 if 0 < e < len(t) - 1 else 1 - f / max(h[j], h[k]); g = krumm * math.sin(w * 2.3 + se); g2 = krumm * math.sin(w * 1.7 + se * 2)
            for d, (o, p) in enumerate(q): P[e, d, i] = w; P[e, d, j] = o * z_ + g; P[e, d, k] = p * z_ + g2; U[e, d] = (u0 + L[d] * 1.3, v0 + w * .9)
        for e in range(len(t) - 1): ax[e, :, i] = (t[e] + t[e + 1]) / 2
        s.gitter(P, m, U, rohr=ax)
        for e in (0, -1):   # Hirnholz
            D = np.zeros((2, len(q), 3)); D[0] = P[e]; D[1] = P[e].mean(0); s.gitter(D, m, np.stack([U[e] * [1, 0] + [0, v0], U[e] * [1, 0] + [0, v0 + .08]]), zu=('r', *[(-1 if e == 0 else 1) * (d == i) for d in range(3)]))
        for t_ in s.teile[K:]: t_['var'] = r_(0, 1)
        co, si, ck, sk = math.cos(dreh), math.sin(dreh), math.cos(kipp), math.sin(kipp); s.setz(K, np.array([[co, 0, si, x], [0, 1, 0, y + b / 2], [-si, 0, co, z], [0, 0, 0, 1.]]) @ np.array([[ck, -sk, 0, 0], [sk, ck, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])); return s
    def kugel(s, x, y, z, a, b=None, c=None, mat='dmetall', n=8, kachel=.5, halb=0, rauh=0, zu=None):
        b = b or a; c = c or a; k = max(3, n // (1 if halb else 2) // (2 if halb else 1) + 1); e = lambda u, v: ((x + a * math.sin(v * math.pi * (.5 if halb else 1)) * math.cos(u * tau), y + b * math.cos(v * math.pi * (.5 if halb else 1)), z + c * math.sin(v * math.pi * (.5 if halb else 1)) * math.sin(u * tau)))
        P = np.array([[e(u, v) for u in np.linspace(0, 1, n + 1)] for v in np.linspace(0, 1, k + 1)]); 
        if rauh: P = P + rausch(P * 2.3 / max(a, .2)) * rauh + rausch(P * 6 / max(a, .2), 5) * rauh * .4; P[:, -1] = P[:, 0]
        U = np.array([[(u * tau * max(a, c) / kachel, v * math.pi * b / kachel) for u in np.linspace(0, 1, n + 1)] for v in np.linspace(0, 1, k + 1)]); s.gitter(P, mat, U, rohr=np.broadcast_to(np.array([x, y, z]), (k, n, 3)));  s.naht(); return s
    def naht(s):   # Normalen an der Naht angleichen
        N = s.teile[-1]['N']; m = N[:, 0] + N[:, -1]; m /= np.maximum(1e-9, np.linalg.norm(m, axis=-1, keepdims=True)); N[:, 0] = N[:, -1] = m; N[0] = N[0].mean(0) / max(1e-9, np.linalg.norm(N[0].mean(0))) if np.ptp(s.teile[-1]['P'][0], axis=0).max() < 1e-6 else N[0]; N[-1] = N[-1].mean(0) / max(1e-9, np.linalg.norm(N[-1].mean(0))) if np.ptp(s.teile[-1]['P'][-1], axis=0).max() < 1e-6 else N[-1]
    def stab(s, pt, r, mat='dmetall', n=8, kachel=.5, **k): s.rohr(pt, r, mat, n=n, kachel=kachel, **k); s.naht(); return s
    def rund(s, x, y, z, prof, mat, n=16, kachel=.8, **k): s.dreh(x, y, z, prof, mat, n=n, kachel=kachel, **k); s.naht(); return s
    def ringe(s, c, R, r, mat='dmetall', achse='z', n=18, m=7, bogen=tau, a0=0, oval=1):
        c = np.array(c); f = {'z': lambda w: (math.cos(w) * R, math.sin(w) * R * oval, 0), 'x': lambda w: (0, math.sin(w) * R * oval, math.cos(w) * R), 'y': lambda w: (math.cos(w) * R, 0, math.sin(w) * R * oval)}[achse]; return s.stab([c + np.array(f(a0 + bogen * i / n)) for i in range(n + 1)], r, mat, n=m, kachel=.4)
    def niete(s, x, y, z, r=.022, ri='z', vz=1, mat='dmetall'):
        k = len(s.teile); s.kugel(0, 0, 0, r, r * .6, r, mat, n=7, halb=1); M = {'y': np.eye(3), 'z': np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]]), 'x': np.array([[0, 1, 0], [1, 0, 0], [0, 0, 1]])}[ri] * 1.; E = np.eye(4); E[:3, :3] = M * (vz if ri != 'y' else 1); E[:3, 3] = (x, y, z); return s.setz(k, E)
    def blech(s, x, y, z, a, b, c, mat='dmetall', fase=.008, **k): s.quader(x, y, z, a, b, c, mat, kachel=.6, fase=fase, **k); return s
    def klotz(s, x, y, z, a, b, c, mat='stein', fase=.03, rauh=.006, n=5, **k):
        """Stein mit gebrochenen Kanten und unruhigen Flächen"""
        K = len(s.teile); h = np.array([a, b, c]) / 2; dr = k.get('dreh', 0); u0 = r_(0, 5); v0 = r_(0, 5); se = r_(0, 90)
        for ax, sg in ((0, 1), (0, -1), (1, 1), (1, -1), (2, 1), (2, -1)):
            if ax == 1 and sg < 0 and y < .01: continue
            i, j = [q for q in range(3) if q != ax]; t = lambda m: np.concatenate([[-1], np.linspace(-1 + fase / m, 1 - fase / m, n + 1), [1]]); ti, tj = t(h[i]), t(h[j]); P = np.zeros((len(tj), len(ti), 3)); U = np.zeros((len(tj), len(ti), 2))
            for e, q in enumerate(tj):
                for g, w in enumerate(ti): ra = e in (0, len(tj) - 1) or g in (0, len(ti) - 1); P[e, g, i] = w * h[i] * (1 if not ra else 1 - fase * .30 / h[i] * (abs(w) == 1)); P[e, g, j] = q * h[j] * (1 - fase * .30 / h[j] * (abs(q) == 1)); P[e, g, ax] = sg * (h[ax] - (fase * .72 if ra else 0)); U[e, g] = (u0 + P[e, g, i] / 1.1, v0 + P[e, g, j] / 1.1)
            P = P + rausch(P * 3.1 + se) * rauh + rausch(P * 9 + se, 3) * rauh * .5; s.gitter(P, mat, U, zu=('r', *[sg * (q == ax) for q in range(3)]))
        co, si = math.cos(dr), math.sin(dr); kp = k.get('kipp', 0); ck, sk = math.cos(kp), math.sin(kp); s.setz(K, np.array([[co, 0, si, x], [0, 1, 0, y + b / 2], [-si, 0, co, z], [0, 0, 0, 1.]]) @ np.array([[1, 0, 0, 0], [0, ck, -sk, 0], [0, sk, ck, 0], [0, 0, 0, 1.]])); va = r_(0, 1)
        for t_ in s.teile[K:]: t_['var'] = va
        return s
def teil(n, boden=1):
    b = B(); T[n] = (b, boden); return b
# ---------- Eisen ----------
def stange(b, x, y0, y1, r=.034, spitz=1):
    b.stab([(x, y0 + .16 if spitz else y0, 0), *[(x + .004 * math.sin(k * 2.1 + x * 9), y0 + .16 + (y1 - y0 - .16) * k / 5, 0) for k in range(1, 6)]], r, n=6, zacken=.05)
    if spitz: b.stab([(x, y0 + .19, 0), (x, y0 + .13, 0), (x, y0 + .06, 0), (x, y0 - .06, 0)], lambda t: [.05, .052, .034, .002][min(3, int(round(t * 3)))], n=6)
b = teil('gitter')
for s in range(-3, 4): stange(b, s * .27, 0, 2.93 - (s * .27) ** 2 * .42)
for y in (.5, 1.25, 2.0, 2.62):
    w = 1.84 if y < 2.4 else 1.5
    b.blech(0, y - .045, .036, w, .09, .022); b.blech(0, y - .045, -.036, w, .09, .022)
    for s in range(-3, 4):
        if abs(s * .27) < w / 2: b.niete(s * .27, y, .047); b.niete(s * .27, y, -.047, vz=-1)
b = teil('torgitter')
for s in range(-3, 4): stange(b, s * .28, 0, 2.95, .038)
for y in (.5, 1.5, 2.5):
    b.blech(0, y - .05, .04, 1.98, .1, .024); b.blech(0, y - .05, -.04, 1.98, .1, .024)
    for s in range(-3, 4): b.niete(s * .28, y, .052, .026); b.niete(s * .28, y, -.052, .026, vz=-1)
b = teil('torrahmen')
for s in (-1, 1):
    for k in range(5): b.klotz(s * 1.0, .62 * k, 0, .26 + .03 * (k % 2), .615, .52 + .05 * (k % 2), fase=.025)
b.klotz(0, 3.1, 0, 2.3, .42, .6, fase=.035); b.klotz(0, 3.5, 0, 1.5, .16, .5, fase=.03)
b = teil('schloss')
b.blech(0, 1.2, .20, .40, .46, .07, 'messing', fase=.02); b.stab([(-.11, 1.62, .235), (-.11, 1.74, .235), (-.07, 1.83, .235), (0, 1.86, .235), (.07, 1.83, .235), (.11, 1.74, .235), (.11, 1.62, .235)], .024); b.rund(0, 0, 0, [(.058, 0), (.05, .012), (.028, .012)], 'messing', 12); b.setz(len(b.teile) - 1, [[1, 0, 0, 0], [0, 0, 1, 1.45], [0, 1, 0, .235], [0, 0, 0, 1]]); b.kugel(0, 1.45, .236, .024, .024, .008, 'dunkel'); b.blech(0, 1.34, .236, .02, .1, .006, 'dunkel', fase=.002)
for x in (-1, 1):
    for y in (1.24, 1.62): b.niete(x * .165, y, .236, .02, mat='messing')
for s in (-1, 1): b.ringe((s * .32, 1.42, .17), .075, .017, achse='z', oval=1.25); b.ringe((s * .42, 1.42, .16), .075, .017, achse='y', oval=.8); b.ringe((s * .56, 1.42, .16), .08, .017, achse='z', oval=.8); b.ringe((s * .70, 1.42, .16), .075, .017, achse='y', oval=.8)
b = teil('siegel')   # Blutsiegel aus rotem Wachs mit geprägtem Halbmond
b.rund(0, 0, 0, [(0, .06), (.30, .055), (.34, .075), (.38, .085), (.43, .07), (.47, .03), (.485, 0)], 'rot', 28); b.nach(0, lambda p: p + np.array([p[0], 0, p[2]]) * .10 * math.sin(3 * math.atan2(p[2], p[0]) + 1) * (math.hypot(p[0], p[2]) > .36)); b.stab([(.21 * math.cos(w), .075, .21 * math.sin(w)) for w in np.linspace(.6, 5.4, 18)], lambda t: .01 + .05 * math.sin(math.pi * t), 'rot', n=7)
for x, l in ((-.18, .5), (.05, .74), (.2, .42)): b.stab([(x, .03, .42), (x, .035, .42 + l * .6), (x + .01, .03, .42 + l * .92), (x + .01, .03, .42 + l)], lambda t: [.03, .018, .034, .004][min(3, int(round(t * 3)))], 'rot', n=7)
b.setz(0, [[1, 0, 0, 0], [0, 0, -1, 1.45], [0, 1, 0, .17], [0, 0, 0, 1]])
# ---------- Rätsel ----------
b = teil('block'); b.klotz(0, 0, 0, 2.05, .30, 2.05, fase=.05); b.klotz(0, .29, 0, 1.92, .90, 1.92, fase=.045, rauh=.010, n=7); b.klotz(0, 1.18, 0, 2.05, .28, 2.05, fase=.06); b.klotz(0, 1.45, 0, 1.6, .07, 1.6, fase=.03)
for dx, dz in ((0, 1), (0, -1), (1, 0), (-1, 0)):
    q = .985; k = len(b.teile); b.blech(0, .36, 0, .30, .72, .03); b.ringe((0, .66, .075), .17, .024, achse='z'); b.kugel(0, .84, .05, .05, .045, .05)
    for x, y in ((-.1, .44), (.1, .44), (-.1, 1.0), (.1, 1.0)): b.niete(x, y, .016)
    a = math.atan2(dx, dz); co, si = math.cos(a), math.sin(a); b.setz(k, [[co, 0, si, dx * q], [0, 1, 0, 0], [-si, 0, co, dz * q], [0, 0, 0, 1]])
b = teil('platte'); b.klotz(0, 0, 0, 1.62, .15, 1.62, fase=.045, n=6); k = len(b.teile); b.ringe((0, .148, 0), .52, .028, 'rot', 'y', n=32); b.ringe((0, .148, 0), .60, .012, 'rot', 'y', n=32)
for i in range(3): w = i * tau / 3 + .52; b.stab([(.50 * math.cos(w), .148, .50 * math.sin(w)), (.50 * math.cos(w + tau / 3), .148, .50 * math.sin(w + tau / 3))], .018, 'rot', n=6)
b = teil('plattenrand'); [b.klotz(x * .93, 0, z * .93, 1.86 if z else .2, .05, .2 if z else 1.66, fase=.02, n=6) for x, z in ((0, 1), (0, -1), (1, 0), (-1, 0))]
b = teil('augenstein'); b.rund(0, 0, 0, [(.70, 0), (.70, .10), (.64, .17), (.52, .20), (.45, .12), (.42, .02)], 'stein', 28, kachel=1.1); b.nach(0, lambda p: np.array([p[0], p[1] + .012 * math.sin(p[0] * 13 + p[2] * 9), p[2] * .72 + .06 * math.copysign(1, p[2]) * (1 - min(1, abs(p[0]) / .7)) - 0]))
for s in (-1, 1): b.stab([(x, .19 - abs(x) * .06, s * (.40 * math.cos(x * 2.1) + .06)) for x in np.linspace(-.62, .62, 12)], lambda t: .02 + .045 * math.sin(math.pi * t), 'stein', n=7, kachel=.8)
b.setz(0, [[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, -.12], [0, 0, 0, 1]])
b = teil('augapfel'); b.kugel(0, 0, .0, .40, .30, .20, 'knochen', n=22); b.kugel(0, 0, .155, .17, .17, .05, 'glut', n=18); b.kugel(0, 0, .185, .045, .15, .032, 'dunkel', n=12)
b = teil('augensockel'); b.klotz(0, 0, 0, 1.0, .16, .9, fase=.03); b.rund(0, .15, 0, [(.40, 0), (.40, .05), (.30, .12), (.27, .5), (.33, .60), (.42, .64), (.42, .72), (0, .72)], 'stein', 18, kachel=1.)
b = teil('ringwand', 0); b.blech(0, 1.86, .035, .26, .30, .05); [b.niete(x, y, .062, .02) for x in (-.09, .09) for y in (1.9, 2.12)]; b.stab([(0, 1.98, .05), (0, 1.98, .14), (0, 1.94, .17), (0, 1.90, .15)], .03); b.ringe((0, 1.70, .16), .23, .034, 'messing', 'z', n=24)
b = teil('ringpfosten'); b.klotz(0, 0, 0, .74, .18, .74, fase=.03); b.klotz(0, .17, 0, .50, 1.62, .50, fase=.05, rauh=.012); b.klotz(0, 1.78, 0, .64, .16, .64, fase=.035); b.blech(0, 1.93, 0, .20, .09, .20); b.stab([(-.05, 1.98, 0), (-.05, 2.08, 0), (0, 2.12, 0), (.05, 2.08, 0), (.05, 1.98, 0)], .024); b.ringe((0, 2.32, 0), .24, .036, 'messing', 'z', n=24)
b = teil('hebelfuss'); b.klotz(0, 0, 0, .62, .14, .62, fase=.03); b.klotz(0, .13, 0, .46, .52, .46, fase=.035); b.blech(0, .64, 0, .36, .05, .36); b.blech(0, .69, .06, .22, .10, .03); b.blech(0, .69, -.06, .22, .10, .03)
b = teil('hebel', 0); b.stab([(0, 0, 0), (0, .25, 0), (0, .5, 0), (0, .84, 0)], lambda t: .032 - .010 * t, n=8); b.kugel(0, 0, 0, .06, .06, .075); b.stab([(0, .70, 0), (0, .76, 0), (0, .86, 0), (0, .93, 0)], lambda t: [.030, .036, .034, .028][min(3, int(round(t * 3)))], 'leder', n=9); b.kugel(0, .97, 0, .055, mat='rot', n=12); b.ringe((0, .69, 0), .032, .010, 'messing', 'y', n=12)
b = teil('tafel'); k = 0; b.klotz(0, 0, 0, 1.1, .16, .42, fase=.03); b.klotz(0, .12, -.03, .92, .98, .17, fase=.03, n=8, kipp=-.10)
for i in range(5):
    x = -.33
    while x < .26: l = r_(.05, .15); b.stab([(x, .94 - i * .14 + r_(-.008, .008), .052 + .0 + (i - 0) * .014), (x + l, .94 - i * .14 + r_(-.01, .01), .052 + i * .014)], .010, 'dunkel', n=5); x += l + .045
# ---------- Gefäße, Kerzen, Feuer ----------
for i, pr in enumerate(([(0, 0), (.15, 0), (.17, .03), (.25, .14), (.30, .30), (.29, .42), (.20, .55), (.155, .60), (.165, .64), (.205, .67), (.20, .69), (.165, .675), (.13, .62), (.12, .5)], [(0, 0), (.12, 0), (.13, .02), (.22, .10), (.27, .24), (.25, .40), (.15, .54), (.105, .62), (.105, .70), (.15, .745), (.145, .76), (.10, .73), (.08, .6)], [(0, 0), (.19, 0), (.21, .03), (.28, .16), (.31, .27), (.29, .37), (.24, .43), (.25, .465), (.27, .48), (.265, .50), (.22, .485), (.19, .42), (.18, .3)])):
    b = teil(f'krug{i}'); b.rund(0, 0, 0, pr, 'ton', 20, kachel=.9)
    if i < 2:
        for s in ((-1, 1) if i == 0 else (1,)): b.stab([(s * .16, .60, 0), (s * .24, .62, 0), (s * .31, .54, 0), (s * .30, .42, 0), (s * .27, .36, 0)], .022, 'ton', n=7)
    else: b.ringe((0, .43, 0), .245, .012, 'leder', 'y', n=20)
b = teil('staender')   # Kerzenständer: dreibeinig, geschmiedet
for i in range(3): w = i * tau / 3 + .5; c, q = math.cos(w), math.sin(w); b.stab([(c * .02, .50, q * .02), (c * .05, .36, q * .05), (c * .13, .20, q * .13), (c * .22, .09, q * .22), (c * .285, .035, q * .285), (c * .30, .07, q * .30), (c * .27, .09, q * .27)], lambda t: .022 - .007 * t, n=7)
b.rund(0, .40, 0, [(.02, 0), (.045, .02), (.05, .05), (.03, .09), (.024, .3), (.026, .33), (.048, .36), (.048, .39), (.024, .43), (.022, .68), (.03, .72), (.055, .75), (.06, .77), (.03, .80), (.06, .815), (.20, .835), (.225, .865), (.215, .868), (.19, .848), (0, .845)], 'dmetall', 16, kachel=.4)
for i in range(6): w = i * tau / 6; b.stab([(math.cos(w) * .21, 1.26, math.sin(w) * .21), (math.cos(w) * .245, 1.30, math.sin(w) * .245), (math.cos(w) * .235, 1.335, math.sin(w) * .235)], lambda t: .010 - .006 * t, n=5)
def wachs(b, x, y, z, r, h, tropf=5):
    b.rund(x, y, z, [(r * 1.18, 0), (r * 1.08, .015), (r, .05), (r * .98, h * .6), (r * .99, h - .02), (r * .9, h), (r * .72, h - .012), (0, h - .02)], 'wachs', 14, kachel=.4)
    for i in range(tropf): w = r_(0, tau); l = r_(.25, .7) * h; e = r * 1.0; b.stab([(x + math.cos(w) * e * .95, y + h - .004, z + math.sin(w) * e * .95), (x + math.cos(w) * e, y + h - l * .4, z + math.sin(w) * e), (x + math.cos(w) * e, y + h - l * .9, z + math.sin(w) * e), (x + math.cos(w) * e, y + h - l, z + math.sin(w) * e)], lambda t: [.006, .008, .013, .004][min(3, int(round(t * 3)))], 'wachs', n=6)
    b.stab([(x, y + h - .02, z), (x + .003, y + h + .025, z)], .004, 'dunkel', n=5)
for k in range(1, 8): b = teil(f'kerze{k}'); wachs(b, 0, 1.245, 0, .085, .12 + (k - 1) * .3 - .0)
b = teil('kerzen'); wachs(b, 0, 1.245, 0, .072, .40); wachs(b, .125, 1.245, .075, .05, .24, 3); wachs(b, -.115, 1.245, -.07, .055, .30, 3)
b = teil('schale')
for i in range(4): w = i * tau / 4 + .785; c, q = math.cos(w), math.sin(w); b.stab([(c * .50, 1.06, q * .50), (c * .47, .84, q * .47), (c * .33, .55, q * .33), (c * .30, .32, q * .30), (c * .43, .06, q * .43), (c * .50, .03, q * .50), (c * .51, .075, q * .51)], .028, n=8)
b.ringe((0, .42, 0), .29, .022, achse='y'); b.rund(0, .64, 0, [(0, 0), (.14, .01), (.30, .07), (.44, .20), (.53, .38), (.56, .40), (.56, .44), (.52, .44), (.42, .24), (.28, .16), (0, .14)], 'dmetall', 28, kachel=.7); b.ringe((0, 1.07, 0), .55, .026, achse='y', n=32)
for i in range(16): w = i * tau / 16; b.stab([(math.cos(w) * .55, 1.08, math.sin(w) * .55), (math.cos(w) * .60, 1.17, math.sin(w) * .60), (math.cos(w) * .58, 1.25, math.sin(w) * .58)], lambda t: .017 - .013 * t, n=6) if i % 2 else b.niete(math.cos(w) * .56, 1.06, math.sin(w) * .56, .026, 'y')
for i in range(20): w = r_(0, tau); q = math.sqrt(r_(0, 1)) * .40; b.kugel(math.cos(w) * q, .92 + r_(0, .08), math.sin(w) * q, r_(.07, .12), r_(.05, .08), r_(.07, .11), 'glut' if i % 3 == 0 else 'dunkel', n=7, rauh=.02)
b = teil('haube')
for x in (-1, 1):
    for z in (-1, 1): b.stab([(x * .74, 0, z * .74), (x * .74, 1.2, z * .74), (x * .70, 2.15, z * .70)], .035, n=8); b.kugel(x * .74, .03, z * .74, .07, .04, .07)
b.blech(0, 2.13, 0, 1.6, .06, 1.6); P = [(.98, 2.18), (.70, 2.36), (.36, 2.62), (.10, 2.86), (.02, 2.95)]
b.gitter(np.array([[(r * c, y, r * q) for c, q in ((1, 1), (-1, 1), (-1, -1), (1, -1), (1, 1))] for r, y in P]), 'dmetall', np.array([[(i * 1.6, k * .4) for i in range(5)] for k in range(5)]), rohr=np.array([[(0, 2.2, 0)] * 4] * 4)); b.kugel(0, 2.98, 0, .07, .1, .07)
b = teil('spiegelfuss'); b.klotz(0, 0, 0, 1.0, .14, .8, fase=.03); b.klotz(0, .13, 0, .62, .16, .5, fase=.03); b.rund(0, .28, 0, [(.13, 0), (.13, .03), (.06, .07), (.05, .12), (.09, .16), (.09, .19), (.05, .22)], 'messing', 14)
b = teil('spiegelglas', 0); b.blech(0, .55, .012, 1.12, 1.6, .012, 'schneide', fase=.002); b.blech(0, .5, -.02, 1.22, 1.7, .03, 'dholz', fase=.01)
# ---------- Grab ----------
def sargform(b, y, h, sc, mat, fase=.03, innen=0):
    f = [(-.38, -1.05), (.38, -1.05), (.62, -.42), (.36, 1.08), (-.36, 1.08), (-.62, -.42)]; f = [(x * sc[0], z * sc[1]) for x, z in f]; q = []
    for i, p in enumerate(f):   # Ecken runden
        a, c = np.array(f[i - 1]), np.array(f[(i + 1) % 6]); p = np.array(p); q += [p + (a - p) / np.linalg.norm(a - p) * .06, p * .993, p + (c - p) / np.linalg.norm(c - p) * .06]
    q.append(q[0]); q = np.array(q); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); hh = [(1 - fase * .9, 0), (1, fase * .8), (1, h * .5), (1, h - fase), (1 - fase * 1.2, h), (.6, h + .002), (0, h + .002)]
    P = np.array([[(x * k, y + e, z * k) for x, z in q] for k, e in hh]); U = np.array([[(l / 1.1, (e + (1 - k) * .8) / 1.1) for l in L] for k, e in hh]); 
    U[4:] = P[4:][..., [0, 2]] / 1.1; P = P + rausch(P * 4) * .005; P[:, -1] = P[:, 0]; b.gitter(P[:5], mat, U[:5], rohr=np.array([[(0, y + (hh[i][1] + hh[i + 1][1]) / 2, 0)] * (len(q) - 1) for i in range(4)])); b.gitter(P[4:], mat, U[4:], zu=('r', 0, 1, 0))
b = teil('sarg'); b.klotz(0, 0, 0, 1.55, .20, 2.4, fase=.04, n=7); b.klotz(0, .19, 0, 1.36, .06, 2.2, fase=.02); sargform(b, .24, .50, (.92, .92), 'stein'); sargform(b, .74, .06, (1.0, .97), 'stein'); sargform(b, .80, .12, (.94, .93), 'stein', .06)
b.klotz(0, .915, -.12, .13, .05, 1.25, fase=.02); b.klotz(0, .915, -.36, .56, .05, .13, fase=.02); b.ringe((0, .95, -.355), .15, .022, 'stein', 'y', n=20)
for s in (-1, 1):
    for z in (-.35, .45): b.ringe((s * (.60 if z < 0 else .50), .50, z), .09, .015, 'dmetall', 'x', bogen=tau); b.kugel(s * (.585 if z < 0 else .49), .59, z, .03)
def kreuz(b, y, h, w, d, mat='stein', kreis=1):
    b.klotz(0, y, 0, .19, h, d, mat, fase=.03, n=4); b.klotz(0, y + h * .62, 0, w, .18, d * .98, mat, fase=.03)
    if kreis: b.ringe((0, y + h * .62 + .09, 0), .27, .05, mat, 'z', n=26)
b = teil('grab0'); b.klotz(0, 0, -.35, .95, .20, .5, fase=.04); kreuz(b, .19, 1.22, .74, .17)
b = teil('grab1'); b.klotz(0, 0, -.35, .95, .16, .46, fase=.03); k = len(b.teile); n = 14
f = lambda u, v: (.38 * math.copysign(1, u - .5) if False else 0, 0, 0)
prof = [(-.39, 0), (-.39, .62), *[(-.39 * math.cos(w), .62 + .34 * math.sin(w)) for w in np.linspace(0, math.pi, 13)[1:-1]], (.39, .62), (.39, 0)]
def platte(b, prof, d, m='stein', z=0, y0=0):
    pr = np.array(prof); c = pr.mean(0); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]); st = [(0, d / 2), (.55, d / 2), (.93, d / 2), (1, d / 2 - .03), (1, -d / 2 + .03), (.93, -d / 2), (0, -d / 2)]; q = np.array([[(*(c + (p - c) * k), z + e) for p in pr] for k, e in st]); q[..., 1] += y0; q = q + rausch(q * 4) * .006
    b.gitter(q[:3], m, q[:3][..., :2] / 1.1, zu=('r', 0, 0, 1)); b.gitter(q[2:6], m, np.array([[(l / 1.1, i * .06) for l in L] for i in range(4)]), rohr=np.array([[(c[0], c[1] + y0, z)] * (len(pr) - 1)] * 3)); b.gitter(q[5:], m, q[5:][..., :2] / 1.1 + .4, zu=('r', 0, 0, -1))
platte(b, prof, .17, y0=.14, z=0); b.ringe((0, .86, .085), .17, .014, 'dunkel', 'z', n=20)
for i in range(3): b.stab([(-.2 + .03 * i, .58 - i * .1, .086), (.2 - .04 * (i % 2), .58 - i * .1, .086)], .009, 'dunkel', n=5)
b = teil('grab2'); b.klotz(0, 0, -.35, 1.0, .16, .5, fase=.03); platte(b, [(-.36, 0), (-.40, .5), (-.30, .72), (-.05, .98), (0, 1.04), (.05, .98), (.30, .72), (.40, .5), (.36, 0)], .19, y0=.14); b.klotz(0, .55, .09, .07, .42, .04, fase=.012); b.klotz(0, .76, .09, .26, .07, .04, fase=.012)
for n in ('grab0', 'grab1', 'grab2'): T[n][0].setz(2 * 0, np.eye(4)); [t.__setitem__('P', t['P'] + (np.array([0, 0, -.35]) if t['P'][..., 2].mean() > -.2 else 0)) for t in T[n][0].teile]
b = teil('huegel', 0); b.f(lambda u, v: ((u - .5) * 1.5, .02 + .24 * max(0, math.sin(u * math.pi)) ** .7 * max(0, math.sin(v * math.pi)) ** .5 - .05, .5 + (v - .5) * 2.2), 9, 12, 'erde', 1.2, rauh=.03, zu=('r', 0, 1, 0))
b = teil('grube', 0); b.f(lambda u, v: ((u - .5) * .9, .025, .5 + (v - .5) * 1.7), 1, 1, 'dunkel', 1, zu=('r', 0, 1, 0)); b.f(lambda u, v: (.45 + u * .8, .30 * math.sin(u * math.pi) * math.sin(v * math.pi) ** .6 - .02, .5 + (v - .5) * 1.9), 7, 10, 'erde', 1.2, rauh=.03, zu=('r', 0, 1, 0))
# ---------- Bergwerk ----------
b = teil('lore'); K = 0
b.f(lambda u, v: ((u - .5) * 1.5, .46, (v - .5) * 1.0), 2, 2, 'dmetall', .8, zu=('r', 0, -1, 0))
for s in (-1, 1): b.quader(0, .46, s * .55, 1.56, .72, .05, 'dmetall', kachel=.8, fase=.012); b.quader(s * .78, .46, 0, .05, .72, 1.12, 'dmetall', kachel=.8, fase=.012)
b.blech(0, 1.16, .56, 1.68, .07, .10); b.blech(0, 1.16, -.56, 1.68, .07, .10); b.blech(.80, 1.16, 0, .10, .07, 1.2); b.blech(-.80, 1.16, 0, .10, .07, 1.2)
for s in (-1, 1):
    for x in (-.6, -.2, .2, .6): b.blech(x, .46, s * .585, .07, .7, .02); [b.niete(x, y, s * .596, .018, vz=s) for y in (.55, .8, 1.05)]
    b.holz(0, .34, s * .33, 1.7, .13, .14)
    for x in (-.5, .5): k = len(b.teile); b.rund(0, 0, 0, [(.05, -.06), (.06, -.02), (.18, 0), (.20, -.02), (.235, -.02), (.235, .02), (.215, .05), (.19, .05), (.17, .03), (.07, .035), (.06, .07), (0, .075)], 'dmetall', 20); b.setz(k, [[1, 0, 0, x], [0, 0, 1, .235], [0, s, 0, s * .47], [0, 0, 0, 1]])
for x in (-.5, .5): b.stab([(x, .235, -.5), (x, .235, .5)], .035)
for i in range(22): b.kugel(r_(-.6, .6), 1.0 + r_(0, .22), r_(-.38, .38), r_(.10, .2), r_(.09, .15), r_(.1, .18), 'fels' if i % 4 else 'erz', n=9, rauh=.05)
b = teil('erz')
for x, y, z, a, h, c in ((0, .38, 0, .72, .62, .62), (.45, .2, .25, .42, .36, .4), (-.45, .22, .2, .45, .4, .38), (.1, .15, -.45, .5, .32, .35)): b.kugel(x, y, z, a, h, c, 'fels', n=18, kachel=1.2, rauh=.13)
for i in range(11): w = i * 2.4; q = .42 + .10 * math.sin(i * 3.1); y = .25 + .055 * i; f = math.sqrt(max(.1, 1 - ((y - .38) / .66) ** 2)); b.kugel(math.cos(w) * .66 * f, y, math.sin(w) * .56 * f, .11, .09, .10, 'erz', n=7, rauh=.05)
# ---------- Waffen: Griff im Ursprung, +z nach vorn ----------
def schaft(b, z0, z1, r, m='dholz', n=9): b.stab([(.004 * math.sin(k * 1.9), .004 * math.cos(k * 2.3), z0 + (z1 - z0) * k / 8) for k in range(9)], lambda t: r * (1 + .05 * math.sin(t * 11)), m, n=n, kachel=.8)
def spitze(b, z0, z1, br, d, m='schneide', schulter=.3):   # Klingenblatt mit Grat
    P = []; 
    for t in np.linspace(0, 1, 9): w = br * (min(1, .25 + t / schulter * .75) if t < schulter else (1 - (t - schulter) / (1 - schulter)) ** .75); P.append([(0, w, z0 + (z1 - z0) * t), (d * (1 - t * .7), 0, z0 + (z1 - z0) * t), (0, -w, z0 + (z1 - z0) * t), (-d * (1 - t * .7), 0, z0 + (z1 - z0) * t), (0, w, z0 + (z1 - z0) * t)])
    P = np.array(P)
    for i in range(4): b.gitter(P[:, i:i + 2], m, np.array([[(k * .1 + i * .3, t * 1.) for k in range(2)] for t in np.linspace(0, 1, 9)]), rohr=np.array([[(0, 0, (P[j, 0, 2] + P[j + 1, 0, 2]) / 2)] for j in range(8)]))
b = teil('w_speer', 0); schaft(b, -.8, 1.46, .017); b.stab([(0, 0, 1.36), (0, 0, 1.40), (0, 0, 1.52), (0, 0, 1.56)], .024); spitze(b, 1.52, 1.86, .058, .014); b.stab([(0, 0, -.80), (0, 0, -.72)], .021)
for z in (1.38, 1.5): b.ringe((0, 0, z), .024, .007, 'messing', 'z', n=12)
b.stab([(.026 * math.cos(k), .026 * math.sin(k), -.10 + k * .0095) for k in np.linspace(0, 24, 90)], .006, 'leder', n=4)
b = teil('w_gabel', 0); schaft(b, -.65, 1.2, .017); b.stab([(0, 0, 1.12), (0, 0, 1.24)], .023); b.stab([(0, -.12, 1.26), (0, 0, 1.22), (0, .12, 1.26)], .012)
for q in (-.12, 0, .12): b.stab([(0, q, 1.24), (.02, q, 1.4), (.02, q, 1.52), (0, q, 1.64)], lambda t: .011 - .009 * t, 'schneide', n=7)
b = teil('w_schaufel', 0); schaft(b, -.5, 1.0, .018); b.stab([(0, 0, .92), (0, 0, 1.06)], .026); b.f(lambda u, v: (.03 * (1 - (2 * u - 1) ** 2) - .03 * v, (u - .5) * .26 * (1 if v < .6 else math.sqrt(max(0, 1 - ((v - .6) / .42) ** 2))), 1.0 + v * .36), 8, 9, 'dmetall', .4, zu=('r', 1, 0, 0)); b.f(lambda u, v: (.03 * (1 - (2 * u - 1) ** 2) - .03 * v - .012, (u - .5) * .26 * (1 if v < .6 else math.sqrt(max(0, 1 - ((v - .6) / .42) ** 2))), 1.0 + v * .36), 8, 9, 'dmetall', .4, zu=('r', -1, 0, 0)); b.stab([(0, -.055, -.5), (0, .055, -.5)], .016, 'dholz')
b = teil('w_armbrust', 0); b.holz(0, -.035, .20, .05, .062, .70, .016, krumm=0); k = len(b.teile); b.stab([(0, -.04, -.02), (0, -.075, -.08), (0, -.10, -.18), (0, -.09, -.24)], lambda t: .026 + .012 * t, 'dholz', n=9); b.stab([(-.36, .006, .36), (-.26, .012, .46), (-.13, .012, .515), (0, .012, .53), (.13, .012, .515), (.26, .012, .46), (.36, .006, .36)], lambda t: .009 + .012 * math.sin(math.pi * t), 'dmetall', n=8, oval=.7)
b.stab([(-.355, .006, .362), (0, .034, .16), (.355, .006, .362)], .004, 'knochen', n=5); b.stab([(0, .034, .12), (0, .034, .56)], .007, 'dholz', n=6); b.stab([(0, .034, .55), (0, .034, .57), (0, .034, .63)], lambda t: .013 * (1 - t) + .001, 'schneide', n=6); b.ringe((0, -.01, .60), .045, .008, 'dmetall', 'x', n=14); b.stab([(0, -.06, .10), (0, -.10, .06), (0, -.11, .0)], .006)
for z in (.05, .46): b.blech(0, -.04, z, .056, .072, .03, 'messing', fase=.004)
b.stab([(math.cos(w) * .030, math.sin(w) * .024 - .004, .49 + .0016 * w) for w in np.linspace(0, 26, 80)], .006, 'leder', n=4)
b = teil('w_kreuz', 0); b.holz(0, -.017, .17, .036, .034, .64, .010, krumm=0); b.holz(0, -.017, .31, .30, .034, .036, .010, krumm=0); b.blech(0, -.02, .31, .06, .04, .06, 'messing', fase=.008)
for p in ((0, 0, .495), (.155, 0, .31), (-.155, 0, .31), (0, 0, -.155)): b.kugel(*p, .026, .024, .026, 'messing', n=9)
b.kugel(0, .022, .31, .016, .012, .016, 'rot', n=9); b.ringe((0, 0, .11), .024, .006, 'messing', 'z', n=12)
b = teil('w_fackel', 0); schaft(b, -.18, .34, .019); b.stab([(0, 0, .30), (0, 0, .34), (0, 0, .42), (0, 0, .49)], lambda t: [.022, .045, .052, .036][min(3, int(round(t * 3)))], 'leder', n=10, zacken=.12); b.stab([(.047 * math.cos(w), .047 * math.sin(w), .33 + w * .0075) for w in np.linspace(0, 19, 60)], .008, 'dunkel', n=5); b.ringe((0, 0, .32), .028, .009, 'dmetall', 'z', n=12)
b = teil('w_griff', 0)   # Griff der Blutklinge: gedrehtes Leder, Halbmondparier, Blutstein
b.stab([(0, 0, -.10), (0, 0, -.05), (0, 0, 0), (0, 0, .06), (0, 0, .095)], lambda t: .0165 + .003 * math.sin(math.pi * t), 'leder', n=10); b.stab([(.0185 * math.cos(w), .0185 * math.sin(w), -.095 + w * .0062) for w in np.linspace(0, 30, 110)], .0028, 'messing', n=4); b.kugel(0, 0, -.118, .024, .024, .022, 'dmetall', n=10); b.kugel(0, 0, -.138, .011, .011, .012, 'rot', n=8)
b.stab([(0, .075 * math.sin(w) * 1.0, .105 + .034 * (1 - math.cos(w)) ** 1.2) for w in np.linspace(-1.9, 1.9, 21)], lambda t: .004 + .012 * math.sin(math.pi * t), 'dmetall', n=8); b.kugel(0, 0, .11, .022, .026, .02, 'dmetall', n=12); b.kugel(.017, 0, .112, .010, .015, .013, 'rot', n=9); b.kugel(-.017, 0, .112, .010, .015, .013, 'rot', n=9)
b = teil('kettenglied', 0); pt = [(.052 * math.copysign(abs(math.cos(w)) ** .8, math.cos(w)), .092 * math.sin(w), 0) for w in np.linspace(0, tau, 15)]; b.stab(pt, .020, 'rot', n=6)
# ---------- Knochenhaufen aus CC0-Netzen (OpenGameArt: 3D dungeon debris, Paul Wortmann u.a.) ----------
def oga(namen):
    bpy.ops.wm.open_mainfile(filepath='/home/user/werk/kul/roh/3d-dungeon-debris-skull-and-bones/dungeon_debris_-_skull_and_bones_2/dungeon_debris_-_skull_and_bones_2/dungeon_skull_bone_debris_2.blend'); r = {}
    for n in namen:
        o = bpy.data.objects[n]; me = o.data; me.transform(o.matrix_world.to_3x3().to_4x4()); me.calc_loop_triangles(); r[n] = (np.array([(v.co.x, v.co.z, -v.co.y) for v in me.vertices]), np.array([t.vertices for t in me.loop_triangles]))
    return r
def flach(P, I, winkel=50, kachel=.5):   # Normalen glätten, Kanten behalten, UV aus der Lage
    f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.zeros_like(P); [np.add.at(N, I[:, k], f) for k in range(3)]; N /= np.maximum(1e-12, np.linalg.norm(N, axis=1, keepdims=True)); return P, N, np.stack([(P[:, 0] + P[:, 2] * .7), P[:, 1] + P[:, 2] * .3], -1) / kachel, I
ROH = {}
# Haustür: Angel bei x = 0, Schwelle bei y = 0
b = teil('haustuer', 0)
for k in range(5): b.holz(.134 + k * .268, .01, r_(-.004, .004), .267, 2.40, .062, fase=.016)
for y in (.35, 1.15, 1.95): b.holz(.67, y, -.052, 1.24, .15, .045, fase=.012)
for y in (.50, 1.94):
    b.blech(.60, y - .0375, .042, 1.18, .075, .016); b.kugel(1.20, y, .042, .055, .06, .012, n=10); b.stab([(-.005, y - .075, .03), (-.005, y + .075, .03)], .026)
    for x in (.10, .38, .66, .94, 1.20): b.niete(x, y, .052, .017)
b.blech(1.17, 1.05, .040, .13, .30, .014); b.ringe((1.17, 1.14, .068), .062, .011); b.kugel(1.17, 1.205, .055, .022); b.kugel(1.17, 1.095 - .02, .046, .012, 0.018, .006, 'dunkel')
if __name__ == '__main__':
    O = oga(['bone pile with skull', 'bone with ribcage'])
    for n, k in (('knochen0', 'bone pile with skull'), ('knochen1', 'bone with ribcage')): P, I = O[k]; c = (P.min(0) + P.max(0)) / 2; P = (P - [c[0], P[:, 1].min(), c[2]]) * [1.05, 1.05, 1.05]; print(n, np.ptp(P, axis=0).round(2)); ROH[n] = flach(P, I)
    P_, N_, U_, L_, A_, I_ = [], [], [], [], [], []; o = 0; namen = []; ri = np.array([(math.sqrt(1 - z * z) * math.cos(k * 2.39996), math.sqrt(1 - z * z) * math.sin(k * 2.39996), z) for k, z in enumerate(np.linspace(.03, .97, 26))])
    for n in [*T, *ROH]:
        if n in T:
            b, boden = T[n]
            for t in b.teile: t['l'] = np.zeros(t['P'].shape[:2] + (2,)); t['l'][..., 1] = t.get('var', .5)
            P, N, U, L, A, I = b.alles()
        else: P, N, U, I = ROH[n]; boden = 1; L = np.full((len(P), 2), .5); A = np.full(len(P), netzbau.M['knochen'])
        G = np.array([[-6, -.004, -6], [6, -.004, -6], [6, -.004, 6], [-6, -.004, 6]]); bv = BVHTree.FromPolygons(np.r_[P, G].tolist() if boden else P.tolist(), I.tolist() + ([[len(P), len(P) + 2, len(P) + 1], [len(P), len(P) + 3, len(P) + 2]] if boden else [])); gr = float(np.ptp(P, axis=0).max()); weit = min(.55, gr * .45)
        for i in range(len(P)):
            q = N[i]; a = np.array([1, 0, 0.]) if abs(q[0]) < .8 else np.array([0, 1., 0]); x = np.cross(q, a); x /= max(1e-9, np.linalg.norm(x)); y = np.cross(q, x); D = ri @ np.stack([x, y, q]); s = P[i] + q * .004; h = 0
            for d in D:
                e = bv.ray_cast(Vector(s), Vector(d), weit)[3]
                if e is not None: h += 1 - e / weit * .6
            L[i, 0] = max(.12, 1 - h / len(D) * 1.15)
        P_.append(P); N_.append(N); U_.append(U - np.floor(U.min(0))); L_.append(L); A_.append(A + 32 * len(namen)); I_.append(I + o); o += len(P); namen.append(n)
    P, N, U, L, A, I = map(np.concatenate, (P_, N_, U_, L_, A_, I_)); r = schreibe(Z + 'dinge.kul', P, N, U, L.clip(0, 1), A, I, {'teile': namen, 'stoffe': ST}); print('dinge.kul', r, len(namen), 'Teile'); [print(n, len(q), end='; ') for n, q in zip(namen, I_)]
    # Stoffbilder: verwittertes Holz (Maserung hochkant) und geschmiedetes Eisen, dazu Knochen
    H = '/home/user/zuujis-cc0/'; import subprocess, io
    hol = lambda r, p: Image.open(io.BytesIO(subprocess.run(['git', '-C', H + r, 'show', 'HEAD:' + p], capture_output=True, check=True).stdout)).convert('RGB').resize((512, 512), Image.LANCZOS)
    for n, r, p in (('dholz', 'polyhaven-textures-wood-2', 'kitchen_wood'), ('dmetall', 'w/polyhaven-textures-metal', 'rust_coarse_01')):
        for a, q in (('diff', 82), ('nor_gl', 86), ('arm', 78)): hol(r, f'{p}/1k/{p}_{a}_1k.jpg').save(f'{Z}{n}_{dict(diff="dif", nor_gl="nor", arm="arm")[a]}.webp', quality=q)
