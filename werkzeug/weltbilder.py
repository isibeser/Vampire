"""Stoffstapel für die Orte im Spiel (Stein, Putz, Holz, Dach, Erde). Quellen: Poly Haven (CC0), Spiegel unter github.com/zuujis-cc0.
Aufruf: python3 -I weltbilder.py <ziel>   schreibt welt.webp (Farbe, Helligkeit angeglichen) und weltrelief.webp (Rot, Grün: Relief, Blau: Rauheit).
Lagen: 0 Mauer, 1 Bodenplatten, 2 roher Stein, 3 Putz, 4 Bretter, 5 Rinde, 6 Schindeln, 7 Erde, 8 bewachsener Boden"""
import sys, os, subprocess, io, numpy as np
from PIL import Image
def gaussian_filter(a, s):   # weich, über den Rand hinweg
    f = np.fft.fftfreq(a.shape[0]); g = np.exp(-2 * np.pi ** 2 * s * s * (f[:, None] ** 2 + f[None] ** 2)); g = g[..., None] if a.ndim == 3 else g
    return np.fft.ifft2(np.fft.fft2(a, axes=(0, 1)) * g, axes=(0, 1)).real.astype('f4')
Z = sys.argv[1]; N = 1024; G = '/home/user/zuujis-cc0/polyhaven-textures-'
# Name, Quelle, wie viel eigene Farbe bleibt, wie stark Hell und Dunkel, Drehung, Relief
LAGEN = [('castle_wall_slates', 'brick-and-block', .55, 1.0, 0, 1), ('rock_tile_floor', 'stone-3', .45, .85, 0, 1), ('rock_boulder_dry', 'stone-3', .5, 1.15, 0, 1), ('worn_mossy_plasterwall', 'concrete-4', .5, .9, 0, 1),
         ('brown_planks_03', 'wood', .5, 1.1, 0, 1), ('bark_brown_02', 'wood', .5, 1.0, 0, 1), ('red_slate_roof_tiles_01', 'stone-3', .3, .9, 0, 1), ('forest_ground_04', 'ground-and-terrain-2', .6, 1.0, 0, 1), ('forrest_ground_01', 'ground-and-terrain-2', .55, .9, 0, 1)]
def hol(r, n, a):
    d = subprocess.run(['git', '-C', G + r, 'show', f'HEAD:{n}/1k/{n}_{a}_1k.jpg'], capture_output=True, check=True).stdout
    b = Image.open(io.BytesIO(d)).convert('RGB')
    if n == 'red_slate_roof_tiles_01': b = b.crop((0, int(b.height * .078), b.width, int(b.height * .952)))   # heller First oben weg, ganze Reihen
    return np.asarray(b.resize((N, N), Image.LANCZOS), 'f4') / 255
lin = lambda c: np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); sr = lambda c: np.where(c < .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055)
F, R = [], []
for n, r, bunt, kon, dreh, rel in LAGEN:
    f = lin(hol(r, n, 'diff')); no = hol(r, n, 'nor_gl'); ru = hol(r, n, 'arm')
    h = f @ [.3, .59, .11]; k = f / np.maximum(h[..., None], 1e-4); m = k.reshape(-1, 3).mean(0); k = 1 + (k / m - 1) * bunt + (m / m.mean() - 1) * bunt * .35; k = k - gaussian_filter(k, 90) + 1 if n in ('bark_brown_02', 'red_slate_roof_tiles_01', 'forrest_ground_01') else k   # Farbstich raus, Farbwechsel bleibt
    ao = ru[..., 0]; h = h / (gaussian_filter(h, 110) / h.mean()) ** .8   # große Flecken raus, sonst sieht man die Wiederholung
    h = (h / h.mean()) ** kon * (.35 + .65 * ao); h = h / h.mean() * .18
    F.append((sr((h[..., None] * k).clip(0, 1)) * 255).round().astype('u1')[::-1]); R.append((np.stack([no[..., 0], no[..., 1], ru[..., 1]], -1) * 255).round().astype('u1')[::-1])
    print(n, 'Rauheit', ru[..., 1].mean().round(2), 'heller als 1:', (h > .95).mean().round(4))
Image.fromarray(np.concatenate(F)).save(Z + 'welt.webp', quality=62, method=5); Image.fromarray(np.concatenate(R)).save(Z + 'weltrelief.webp', quality=66, method=5)
for f in ('welt.webp', 'weltrelief.webp'): print(f, os.path.getsize(Z + f) // 1024, 'KB')
