#!/usr/bin/env python3
"""Baut das ganze Spiel in eine einzige HTML-Datei (web/nachtsiegel.html).

Aufruf:  python3 web/einzeln.py [ziel.html]
Die Datei braucht weder Internet noch Server, ein Doppelklick am Computer genuegt.
three.js kommt aus web/vorlage/three.iife.js (window.THREE statt Import).
"""
import base64
import re
import sys
from pathlib import Path

WEB = Path(__file__).resolve().parent
SPIEL = WEB.parent / 'spiel'
ANZAHL = 79  # so viele Skripte stehen in index.html, bei einer neuen Datei erhoehen
ziel = Path(sys.argv[1]) if len(sys.argv) > 1 else WEB / 'nachtsiegel.html'


def lies(pfad):
    return pfad.read_text(encoding='utf-8')


def sicher(js):
    return js.replace('</script', '<\\/script')


def einbetten(m):
    name = m.group(1)
    js = lies(SPIEL / name)
    if name == 'spiel.js':
        laden = re.search(r"let THREE; try \{ THREE = await import\([^)]*\); \} catch \(e\) \{.*?return; \}", js)
        assert laden, 'Die Zeile, die three.js laedt, sieht in spiel.js anders aus als erwartet'
        js = js.replace(laden.group(0), 'const THREE = window.THREE;')
    return '<script>\n' + sicher(js) + '\n</script>'


h = lies(SPIEL / 'index.html')
h, n = re.subn(r'<script src="([a-z]+\.js)"></script>', einbetten, h)
assert n == ANZAHL, f'{n} Skripte gefunden, erwartet {ANZAHL}'
h, n = re.subn(r'<link rel="stylesheet" href="schrift\.css">', lambda m: '<style>' + lies(SPIEL / 'schrift.css') + '</style>', h)
assert n == 1
i = h.index('<script>')
figuren = ','.join(f'"{d.name}":"{base64.b64encode(d.read_bytes()).decode()}"' for d in [*sorted((SPIEL / 'figuren').iterdir()), *sorted((SPIEL / 'kulissen').iterdir())] if d.is_file())
h = h[:i] + '<script>window.FIGURDATEN={' + figuren + '}</script>\n' + h[i:]
h = h[:i] + '<script>' + sicher(lies(WEB / 'vorlage' / 'three.iife.js')) + ';window.THREE=THREE;</script>\n' + h[i:]
h = h.replace('<style>', '''<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Nachtsiegel">
<style>''', 1)
ziel.write_text(h, encoding='utf-8')
print(ziel, len(h) // 1024, 'KB')
