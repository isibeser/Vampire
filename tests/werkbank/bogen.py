# bogen.py <name> <spalten> <höhe> [nummern]: legt die Bilder einer Probe zu einem Bogen zusammen
import sys, glob, os
from PIL import Image
hier = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
n, sp, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); w = sys.argv[4:]
a = sorted(glob.glob(f'{hier}/ausgabe/bl_{n}/0*.jpg')); a = [a[int(i)] for i in w] if w else a
a = [Image.open(f).convert('RGB') for f in a]; a = [x.resize((x.width * h // x.height, h)) for x in a]; W = a[0].width; sp = min(sp, len(a))
b = Image.new('RGB', (W * sp, h * ((len(a) + sp - 1) // sp)))
for i, x in enumerate(a): b.paste(x, (i % sp * W, i // sp * h))
b.save(f'{hier}/ausgabe/bogen_{n}.jpg', quality=86)
