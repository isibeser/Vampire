#!/usr/bin/env python3
"""Schreibt spiel/kulissenliste.js: welche Räume fertig gebaut vorliegen, was sie schon enthalten (weg) und was in ihnen im Weg steht (hind)."""
import json, struct
from pathlib import Path
S = Path(__file__).resolve().parent.parent / 'spiel'; l = {}
for d in sorted((S / 'kulissen').glob('*.kul')):
    if d.name.startswith('ding_') or not d.with_suffix('.webp').exists(): continue
    b = d.read_bytes(); k = json.loads(b[4:4 + struct.unpack('<I', b[:4])[0]]); l[d.stem] = {'weg': k.get('weg', []), 'hind': k.get('hind', []), **({'aussen': 1, 'stamm': k['stamm']} if k.get('aussen') else {})}
(S / 'kulissenliste.js').write_text('// Erzeugt von web/kulissenliste.py. Räume mit ausgerechnetem Licht.\nwindow.KULISSEN = ' + json.dumps(l, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8'); print(len(l), 'Kulissen')
