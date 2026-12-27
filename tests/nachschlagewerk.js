// Schreibt wissen/nachschlagewerk.md: Orte, Figuren, Aufgaben, Kuenste, Bauten und alle Namen der inneren Schnittstellen, direkt aus dem laufenden Spiel gelesen.
// Aufruf: node nachschlagewerk.js     (nach groesseren Umbauten wiederholen)
const t1 = require('./umgebung.js'), fs = require('fs'), path = require('path');
(async () => {
  const p = await t1.open({ width: 200, height: 200 });
  const d = await p.evaluate(() => {
    const n = nachtsiegel; document.getElementById('nm').value = 'Valerian'; document.getElementById('go').click(); for (let i = 0; i < 10; i++) n.schritt(.05);
    const S = n.S, w = o => Object.keys(o).join(', '), z = o => Object.entries(o || {}).map(([a, b]) => b + ' ' + a).join(', ');
    const q = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20].map(q => { S.q = q; let t = ''; try { t = n.G.ziel()[0]; } catch (e) { t = '(braucht einen laufenden Ort)'; } return [q, n.G.titel(q), t || '(Szene)']; });
    return {
      q, stand: S,
      orte: Object.entries(KARTEN).map(([k, v]) => [k, v.name || '', Object.entries(v.raeume || {}).map(([a, r]) => [a, r.n || '', r.m[0].length + ' x ' + r.m.length])]),
      leute: Object.entries(TEXTE.leute).map(([k, l]) => [k, l.n || '', l.alter || '', l.haus || '', l.wirk || '']),
      kunst: Object.entries(KUENSTE).map(([k, a]) => [k, a.n, a.t, a.ab, a.wo]),
      bau: Object.entries(n.B.BAU).map(([k, b]) => [k, b.n, b.t, z(b.k)]), rollen: Object.entries(n.B.ROLLEN).map(([k, r]) => [k, r[0], r[1]]),
      burgen: Object.entries(n.B.BURGEN).map(([k, b]) => [k, b.n, b.emp, b.tor, (b.mix || []).join(', '), b.t]),
      erin: ERINNERUNGEN.map(e => [e.k, e.n, e.wo, e.ab]),
      api: { 'A (Spielkern, spiel.js)': w(n.A), 'G (Geschichte)': w(n.G), 'O (Ort, ort.js)': w(n.ort), 'W (Welt und Figuren)': w(n.W), 'B (Burg)': w(n.B), 'K (Klang, klang.js)': w(Klang), 'W.TYP (Figurentypen)': w(n.W.TYP), 'window.nachtsiegel (Testzugang)': w(n) }
    };
  });
  const T = (kopf, l) => `| ${kopf.join(' | ')} |\n| ${kopf.map(() => '---').join(' | ')} |\n` + l.map(r => `| ${r.map(x => String(x ?? '').replace(/\|/g, '/').replace(/\n/g, ' ')).join(' | ')} |`).join('\n') + '\n';
  const m = ['# Nachschlagewerk', '', 'Diese Datei wird von `tests/nachschlagewerk.js` aus dem laufenden Spiel erzeugt. Nicht von Hand ändern.', '',
    '## Hauptaufgaben', '', 'Die Aufgabennummer steht in `S.q`. Die Texte zeigen, was am Anfang einer Aufgabe oben im Bild steht. Manche Aufgaben haben Unterschritte in `S.sub` und `S.f`.', '', T(['q', 'Kapitel', 'Erster Auftrag'], d.q),
    '## Orte', '', ...d.orte.flatMap(([k, n, r]) => [`### ${k}${n ? ' (' + n + ')' : ''}`, '', T(['Raum', 'Name', 'Felder'], r)]),
    '## Bewohner mit eigener Rolle', '', T(['Kürzel', 'Name', 'Alter', 'Haus', 'Wirkung des Blutes'], d.leute), '## Künste', '', T(['Kürzel', 'Name', 'Wirkung', 'ab q', 'Hinweis im Buch'], d.kunst),
    '## Gebäude der Burg', '', T(['Kürzel', 'Name', 'Wirkung', 'Kosten Stufe 1'], d.bau), '## Aufgaben der Diener', '', T(['Kürzel', 'Name', 'Wirkung'], d.rollen),
    '## Feindliche Burgen', '', T(['Kürzel', 'Name', 'empfohlene Diener', 'Tor', 'Gegner', 'Beschreibung'], d.burgen), '## Erinnerungen an Mira', '', T(['Kürzel', 'Name', 'Ort', 'ab q'], d.erin),
    '## Schnittstellen im Code', '', ...Object.entries(d.api).flatMap(([k, v]) => ['**' + k + ':** ' + v, '']), '## Spielstand eines neuen Spiels', '', '```json', JSON.stringify(d.stand), '```', ''].join('\n');
  fs.writeFileSync(path.join(__dirname, '..', 'wissen', 'nachschlagewerk.md'), m); console.log('geschrieben', m.length, 'Zeichen'); await p.fin();
})().catch(e => { console.log(e.stack.slice(0, 1200)); process.exit(1); });
