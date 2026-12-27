# szenenbogen.py <ordner> <ziel> [spalten zeilen]: macht aus den Bildern von BILDER=<ordner> node spieltest.js beschriftete Bögen <ziel>_0.jpg, <ziel>_1.jpg …
import sys, json, textwrap
from PIL import Image, ImageDraw, ImageFont
o, ziel = sys.argv[1].rstrip('/'), sys.argv[2]; sp, ze = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (6, 7)
l = json.load(open(o + '/liste.json', encoding='utf8')); F = ImageFont.load_default(13); n = sp * ze
for b in range(0, len(l), n):
    t = [(Image.open(f'{o}/{f}').convert('RGB'), f, x) for f, x in l[b:b + n]]; W, H = t[0][0].size; B = Image.new('RGB', (W * sp, (H + 36) * ((len(t) + sp - 1) // sp))); d = ImageDraw.Draw(B)
    for i, (q, f, x) in enumerate(t):
        X, Y = i % sp * W, i // sp * (H + 36); B.paste(q, (X, Y)); d.multiline_text((X + 4, Y + H + 1), '\n'.join(textwrap.wrap(f[:4] + ' ' + x, 62)[:2]), fill=(235, 225, 200), font=F)
    B.save(f'{ziel}_{b // n}.jpg', quality=82); print(f'{ziel}_{b // n}.jpg', len(t))
