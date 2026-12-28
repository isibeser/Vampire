#!/usr/bin/env python3
"""Baut das Spiel als fertigen Ordner fuer eine Webseite.

Aufruf:  python3 web/seite.py <ziel-ordner> [--adresse https://meine-seite.example] [--higgsfield]

Ohne --higgsfield sind alle Pfade relativ. Der Ordner laeuft dann bei jedem Anbieter fuer
statische Seiten, auch in einem Unterordner. --adresse ist die spaetere Webadresse und wird
nur fuer das Vorschaubild beim Teilen des Links gebraucht.

--higgsfield baut die Fassung fuer nachtsiegel.higgsfield.app: absolute Pfade und Knoepfe,
die ueber dem Zeichen "Made in Higgsfield" unten rechts liegen.

Es wird nichts von fremden Servern geladen: three.js, Symbole und Vorschaubild kommen aus
web/vorlage/, die Schriften werden aus schrift.css als eigene Dateien herausgeschrieben,
weil manche Anbieter eingebettete Schriften (data:) verbieten.
"""
import argparse
import base64
import json
import re
import shutil
from pathlib import Path

FASSUNG = 34
FASSUNG_SCHRIFT = 7  # ebenso, wenn sich schrift.css aendert
ANZAHL = 79          # so viele Skripte stehen in index.html, bei einer neuen Datei erhoehen

WEB = Path(__file__).resolve().parent
SPIEL = WEB.parent / 'spiel'
VORLAGE = WEB / 'vorlage'

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('ziel', type=Path)
p.add_argument('--adresse', default='')
p.add_argument('--higgsfield', action='store_true')
a = p.parse_args()
W = '/' if a.higgsfield else './'
adresse = a.adresse.rstrip('/') or ('https://nachtsiegel.higgsfield.app' if a.higgsfield else '')
a.ziel.mkdir(parents=True, exist_ok=True)


def lies(pfad):
    return pfad.read_text(encoding='utf-8')


def schreibe(name, text):
    (a.ziel / name).write_text(text, encoding='utf-8')


kopf = f'''<meta name="description" content="Ein gezeichnetes Vampir-Horror-Abenteuer für Handy und Computer.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0b1116">
<meta property="og:title" content="Nachtsiegel">
<meta property="og:description" content="Nach dem Dunkelwerden macht man nicht auf.">
''' + (f'<meta property="og:image" content="{adresse}/vorschau.jpg">\n' if adresse else '') + f'''<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Nachtsiegel">
<link rel="manifest" href="{W}manifest.webmanifest">
<link rel="icon" href="{W}symbol-192.png">
<link rel="apple-touch-icon" href="{W}symbol-180.png">
<link rel="stylesheet" href="{W}schrift.css?v={FASSUNG_SCHRIFT}">'''

h = lies(SPIEL / 'index.html')
h, n1 = re.subn(r'<link rel="stylesheet" href="schrift\.css">', lambda m: kopf, h)
h, n2 = re.subn(r'<meta name="claude:search"[^>]*>\n', '', h)
h, n3 = re.subn(r'<script src="([a-z]+\.js)">', rf'<script src="{W}\1?v={FASSUNG}">', h)
assert (n1, n2, n3) == (1, 1, ANZAHL), (n1, n2, n3)

if a.higgsfield:
    # Der Anbieter zeigt unten rechts ein eigenes Zeichen (etwa 165 x 28 Punkte, 12 vom Rand). Knoepfe und Texte bleiben darueber.
    h, n = re.subn(r'</head>', """<style>
#acts{bottom:62px}#tat{bottom:66px}#tat:not([hidden])~#hud #erz{bottom:152px}#rede,#rede.ged{bottom:52px}#panel{padding-bottom:50px}#title{padding-bottom:50px}#biss{padding-bottom:54px}#balz{padding-bottom:64px}
@media(max-height:520px){#acts{bottom:48px}#tat{bottom:50px}#tat:not([hidden])~#hud #erz{bottom:112px}#rede,#rede.ged{bottom:46px}#panel{padding-bottom:46px}#title{padding-bottom:12px}#biss{padding-bottom:46px}#balz{padding-bottom:50px}#title .low>p:last-child,#go:has(+#cont[hidden]),#cont{margin-right:170px}#cont{font-size:15px;line-height:1.15}}
</style>
</head>""", h, count=1)
    assert n == 1
# Haelt ein Browser noch die alte Startseite, bekommt sie die neuen Skripte und bleibt haengen. Jedes Skript prueft das und laedt die Seite einmal neu
WACHE = f"if(window.FIGURFASSUNG!=='?v={FASSUNG}'&&location.search!=='?neu={FASSUNG}')location.replace(location.pathname+'?neu={FASSUNG}');\n"
h = h.replace('<script src=', f"<script>window.FIGURFASSUNG='?v={FASSUNG}';if(location.search==='?neu={FASSUNG}')history.replaceState(null,'',location.pathname)</script>\n<script src=", 1)
schreibe('index.html', h)
shutil.copytree(SPIEL / 'figuren', a.ziel / 'figuren', dirs_exist_ok=True)
shutil.copytree(SPIEL / 'kulissen', a.ziel / 'kulissen', dirs_exist_ok=True)

for name in re.findall(r'<script src="\.?/([a-z]+\.js)\?v=\d+">', h):
    js = lies(SPIEL / name)
    if name == 'spiel.js':
        js, n = re.subn(r"https://cdn\.jsdelivr\.net/npm/three@[^']*", W + 'three.module.min.js', js)
        assert n == 1
    assert 'https://' not in js, f'{name} laedt etwas von einem fremden Server'
    schreibe(name, WACHE + js)
for name in ('comic.js', 'bilder.js'):   # gab es bis Fassung 22, alte Startseiten fragen noch danach
    schreibe(name, WACHE)

for datei in VORLAGE.iterdir():
    if datei.is_file() and datei.name != 'three.iife.js':
        shutil.copy(datei, a.ziel / datei.name)

schriften = []


def schrift(m):
    schriften.append(f'nacht-{len(schriften) + 1}.woff2')
    (a.ziel / schriften[-1]).write_bytes(base64.b64decode(m.group(1)))
    return f'url({W}{schriften[-1]})'


css = re.sub(r'url\(["\']?data:font/woff2;base64,([^)"\']+)["\']?\)', schrift, lies(SPIEL / 'schrift.css'))
assert len(schriften) >= 3 and 'data:' not in css
schreibe('schrift.css', css)

start = '/' if a.higgsfield else './'
schreibe('manifest.webmanifest', json.dumps({
    'name': 'Nachtsiegel', 'short_name': 'Nachtsiegel', 'lang': 'de', 'start_url': start, 'scope': start,
    'id': start, 'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'], 'orientation': 'any', 'background_color': '#0b1116', 'theme_color': '#0b1116',
    'icons': [{'src': f'{W}symbol-{g}.png', 'sizes': f'{g}x{g}', 'type': 'image/png'} for g in (192, 512)]}))
print(f'{a.ziel}: {len(list(a.ziel.iterdir()))} Dateien')
