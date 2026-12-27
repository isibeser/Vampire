"""Setzt aus den CC0-Zweigfotos (Poly Haven, fir_sapling_medium) einen langen Tannenzweig zusammen: oben Helligkeit, unten Deckung.
Aufruf: python -I tannenzweig.py <fir_sapling_medium_twigs_diff_1k.jpg> <a_zweig.webp>"""
import sys, math, random, numpy as np
from PIL import Image, ImageFilter
b = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(b).astype('f4'); m = a.max(-1); al = np.clip((m - 22) / 34, 0, 1); l = a @ np.array([.3, .55, .15]); l = np.where(al > .3, l, 70)
rgba = Image.fromarray(np.stack([l, l, l, al * 255], -1).clip(0, 255).astype('u1'), 'RGBA'); ZW = [((310, 405, 665, 800), (495, 795)), ((645, 460, 985, 855), (808, 850)), ((665, 38, 965, 382), (827, 378)), ((190, 45, 445, 325), (313, 320))]
N = 1024; B = Image.new('RGBA', (N, N), (0, 0, 0, 0)); g = random.Random(4)
def setz(k, x, y, w, h, hell):   # Ansatz bei (x, y), Richtung w (0 = nach rechts), Länge h
    (x0, y0, x1, y1), (px, py) = ZW[k]; t = rgba.crop((x0, y0, x1, y1)); s = h / (py - y0); t = t.resize((max(1, round(t.width * s)), max(1, round(t.height * s))), Image.LANCZOS); L = Image.new('RGBA', (N, N), (0, 0, 0, 0)); R, G, B_, A = t.split(); t = Image.merge('RGBA', [c.point(lambda v: min(255, int(v * hell))) for c in (R, G, B_)] + [A]); L.paste(t, (round(x - (px - x0) * s), round(y - (py - y0) * s))); return L.rotate(90 - math.degrees(w) - 180 + 0, center=(x, y), resample=Image.BICUBIC)
for d in (0, 1):   # erst dunkle untere Lage, dann helle obere
    for i in range(13):
        t = .04 + i / 13 * .84
        for k in (-1, 1): B.alpha_composite(setz(g.randrange(4), t * N, N / 2, math.pi + k * g.uniform(.50, .98) * -1, ((1 - t) ** .7 * 420 + 90) * g.uniform(.8, 1.08) * (1 if d else .92), (1.05 + .6 * t if d else .62) * g.uniform(.85, 1.15)))
for q in range(9): B.alpha_composite(setz(2 if q % 2 else 3, (.05 + q * .105) * N, N / 2, math.pi, 240 - q * 6, 1.2 + q * .05))
B = B.crop((16, 150, 916, 890)).resize((512, 512), Image.LANCZOS); r = np.asarray(B).astype('f4'); A = r[..., 3] / 255; L = np.where(A > .05, r[..., 0], 100); L = np.where(A > .05, (L / max(1, L[A > .5].mean()) * 100).clip(20, 235), 100)
aus = np.concatenate([L, A * 255]).clip(0, 255).astype('u1'); Image.fromarray(aus).save(sys.argv[2], quality=86, method=6); print('Deckung', A.mean()); Image.fromarray(np.where(A > .4, L, 0).astype('u1')).save('/tmp/w/zw2.png')
