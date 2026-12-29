"""Malt den Grundriss des tiefen Waldes: Wege, Lichtungen, Dickicht, Bach und Landmarken. Ausgabe sind die Zeilen für spiel/karten.js.
Aufruf: python3 waldkarte.py [bild.png]. Geändert wird hier, nicht in den Zeilen selbst. Danach raumdaten.js und aussenbacken.py laufen lassen."""
import math, random, sys
W, H = 60, 44; z = random.Random(5); K = [['#'] * W for _ in range(H)]
STRASSE = [(59, 22), (54, 22), (50, 21), (45, 18), (39, 18), (33, 21), (28, 24), (23, 28), (20, 33), (22, 38), (26, 41), (26, 43)]
NORD = [(45, 18), (46, 13), (42, 9), (36, 7), (29, 8), (23, 6), (17, 8), (12, 12), (10, 18), (9, 23), (12, 28), (17, 31), (20, 33)]
SUED = [(50, 21), (52, 26), (50, 31), (45, 35), (38, 36), (31, 37), (22, 38)]
STICH = [(28, 24), (25, 18), (24, 13), (23, 6)]
BACH = [(59, 29), (54, 29), (48, 27), (42, 29), (37, 32), (33, 35), (33, 40), (36, 43)]
LICHTUNG = [(31, 21, 5, 4), (37, 8, 6, 4), (14, 9, 7, 5), (8, 26, 6, 5), (45, 35, 6, 4), (25, 13, 3, 3), (53, 22, 3, 3), (24, 39, 4, 3)]
def d_(p, a, b):
    vx, vy = b[0] - a[0], b[1] - a[1]; t = max(0, min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy))); return math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy)
def linie(p, l): return min(d_(p, a, b) for a, b in zip(l, l[1:]))
def welle(i, j): return .5 * math.sin(i * .71 + 1.7 * math.sin(j * .37)) + .5 * math.sin(j * .63 + 1.3 * math.sin(i * .41 + 2))
for j in range(1, H - 1):
    for i in range(1, W - 1):
        p = (i, j); w = min(linie(p, STRASSE) - 3.0, linie(p, NORD) - 2.3, linie(p, SUED) - 2.4, linie(p, STICH) - 1.9)
        l = min((math.hypot((i - a) / c, (j - b) / d) - 1) * min(c, d) for a, b, c, d in LICHTUNG)
        if min(w + welle(i, j) * 1.1, l + welle(i * 1.7, j * 1.7) * .5) < 0: K[j][i] = '.'
def malen(l, c, br, nur=None):
    for j in range(H):
        for i in range(W):
            if linie((i, j), l) <= br and (nur is None or K[j][i] in nur) and (0 < i < W - 1 and 0 < j < H - 1): K[j][i] = c
malen(BACH, '~', .95)
for l, b in ((NORD, .5), (SUED, .5), (STICH, .45), (STRASSE, .85)): malen(l, ',', b)
# Das Wasser reicht bis an den Rand des Dickichts, dort steht es zwischen Bäumen
for j in range(1, H - 1):
    for i in range(1, W - 1):
        c = K[j][i]
        if c == '.':
            r = z.random(); rand = any(K[j + b][i + a] == '#' for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))); weg = any(K[j + b][i + a] in ',~' for a in (-1, 0, 1) for b in (-1, 0, 1))
            if not weg and r < .05: K[j][i] = 'T'
            elif not weg and r < .085: K[j][i] = 't'
            elif r < (.20 if rand else .10) and not weg: K[j][i] = '"'
def setze(i, j, c, frei=1):
    for b in range(-frei, frei + 1):
        for a in range(-frei, frei + 1):
            if K[j + b][i + a] in 'Tt"#': K[j + b][i + a] = '.'
    K[j][i] = c
# Landmarken. a Ast über der Straße, A die Hängeeiche, P Galgen, B Glockenbaum, J Hochsitz, Q Meiler, X Truhe, k Köhlerhütte
for i, j, c in ((31, 18, 'A'), (42, 16, 'a'), (24, 25, 'a'), (51, 19, 'a'), (23, 34, 'a'), (15, 28, 'a')): setze(i, j, c)
setze(7, 25, 'P', 2)
for i, j in ((33, 6), (35, 9), (38, 5), (39, 10), (41, 7), (36, 5)): setze(i, j, 'B')
setze(47, 37, 'J', 1); setze(11, 6, 'Q', 1); setze(16, 11, 'Q', 1); setze(18, 5, 'Q', 1); setze(8, 10, 'k', 2)
for i, j, c in ((38, 8, 'X'), (3, 28, 'c')): setze(i, j, c, 0)
for i, j in ((25, 15), (10, 20), (40, 34), (46, 11)): setze(i, j, 'h', 0)
K[22][59] = 'μ'; K[43][26] = 'ν'
for j in (21, 22, 23): K[j][58] = ',' if j == 22 else '.'
K[42][26] = ','
# Ist alles zu Fuß erreichbar?
fest = set('#Tta~"APBJQkX'); da = {(58, 22)}; q = [(58, 22)]
while q:
    i, j = q.pop()
    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        u, v = i + a, j + b
        if 0 <= u < W and 0 <= v < H and (u, v) not in da and K[v][u] not in fest: da.add((u, v)); q.append((u, v))
frei = {(i, j) for j in range(H) for i in range(W) if K[j][i] not in fest}; weg = frei - da
for i, j in weg:
    if K[j][i] in '.': K[j][i] = '#'
rest = {(i, j) for i, j in weg if K[j][i] not in '.#'}
# Leeren Rand abschneiden: links zwei Spalten, oben drei Zeilen
K = [r[2:] for r in K[3:]]
print('frei', len(frei - weg), 'abgeschnitten', len(weg), 'davon wichtig', rest, 'von', W * H, file=sys.stderr)
for r in K: print("        '" + ''.join(r) + "',")
if len(sys.argv) > 1:
    from PIL import Image
    F = {'#': (28, 40, 34), '.': (90, 110, 80), ',': (170, 140, 100), '~': (50, 80, 130), 'T': (20, 90, 50), 't': (90, 70, 60), '"': (70, 130, 70)}; W, H = len(K[0]), len(K); im = Image.new('RGB', (W, H))
    for j in range(H):
        for i in range(W): im.putpixel((i, j), F.get(K[j][i], (240, 60, 60)))
    im.resize((W * 14, H * 14), 0).save(sys.argv[1])
