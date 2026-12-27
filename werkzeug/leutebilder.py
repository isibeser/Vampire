"""Zusätzliche Bilder für die Leute: Häute je Alter, Haare und Bärte (nur Helligkeit und Umriss), Robe als weitere Stofflage. Aufruf: python leutebilder.py <ziel>"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
Z = sys.argv[1]; T = '/home/user/ffunch/vrm-avatar-maker/web/assets/textures/'; N = 512
for n, d, g in [('haut_w', 'skin_young_caucasian_female', 1024), ('haut_mm', 'skin_middleage_caucasian_male', 768), ('haut_mw', 'skin_middleage_caucasian_female', 768), ('haut_am', 'skin_old_caucasian_male', 768), ('haut_aw', 'skin_old_caucasian_female', 768)]: Image.open(T + d + '.jpg').convert('RGB').resize((g, g), Image.LANCZOS).save(Z + n + '.webp', quality=84)
def haar(ziel, quelle, g=512, rand=.8):
    """Haarfarbe kommt aus der Figur: hier bleiben Strähnen (Helligkeit gegen die Umgebung) und der Umriss"""
    b = Image.open(T + quelle + '.webp').convert('RGBA').resize((g, g), Image.LANCZOS); a = np.asarray(b, 'f4') / 255; l = a[..., :3].mean(2); al = a[..., 3]
    w = lambda x: np.asarray(Image.fromarray((x.clip(0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(g / 24)), 'f4') / 255
    m = w(l * al) / np.maximum(w(al), .02); d = l / np.maximum(m, .03); d = ((d - 1) * .8 + 1) * .33; d = np.where(al > .02, d, .33).clip(.04, .55)
    v = np.linspace(0, 1, 4); out = np.concatenate([np.repeat(d[..., None], 3, 2), al[..., None]], 2); Image.fromarray((out * 255).astype('u1'), 'RGBA').save(Z + ziel + '.webp', quality=80, exact=True); print(ziel, 'deckend', (al > .42).mean().round(2))
for z, q, g in [('haar_lang', 'long01', 768), ('haar_zopf', 'ponytail01', 512), ('haar_kurz1', 'short01', 512), ('haar_kurz2', 'short02', 512), ('haar_kurz4', 'short04', 512), ('bart_kurz', 'beard_short', 512), ('bart_lang', 'rehmanpolanski_beard_viking', 512), ('bart_schnurr', 'rehmanpolanski_moustache_viking', 256), ('bart_kinn', 'beard_goatee', 256)]: haar(z, q, g)
# Lage 6: Robe (hell gerechnet, damit sie jede Farbe annehmen kann)
s = np.asarray(Image.open(Z + 'stoffe.webp').convert('RGB'))[:6 * N]; r = np.asarray(Image.open(T + 'donitz_monk_robe.jpg').convert('RGB').resize((N, N), Image.LANCZOS), 'f4').mean(2); r = np.repeat((r / r.mean() * 118).clip(0, 255).astype('u1')[..., None], 3, 2)
Image.fromarray(np.concatenate([s, r])).save(Z + 'stoffe.webp', quality=84)
for f in sorted(os.listdir(Z)): print(f, os.path.getsize(Z + f) // 1024, 'KB')
