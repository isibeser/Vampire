// node tests/satzliste.js [Datei ...] : zieht alle deutschen Sätze aus spiel/*.js und meldet Sätze über zwölf Wörter, mehr als vier Sätze am Stück, Gedankenstriche und Zeilen, die in mehreren Dateien stehen.
// Schaut nur auf Zeichenketten mit mindestens drei Wörtern. Briefe, Lieder und Zeitungen dürfen länger sein.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'spiel'), nur = process.argv.slice(2), wo = new Map(); let sum = 0; const zeilen = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && !/liste|material|modell|effekt|natur|bauten/.test(f)).sort()) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8'), meldungen = []; let zahl = 0;
  for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
    const t = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); if (!/[a-zäöüß] [A-ZÄÖÜa-zäöüß]+ \S/.test(t) || /[{};=]|=>|url\(/.test(t)) continue;
    zahl++; const nr = s.slice(0, m.index).split('\n').length, saetze = t.split(/(?<=[.!?…])\s+/), lang = saetze.filter(q => q.split(/\s+/).length > 12); if (lang.length) meldungen.push([nr, 'lang', lang[0]]); if (saetze.length > 4 && !/<p/.test(m[1])) meldungen.push([nr, 'viele', t.slice(0, 90)]); if (/[–—]/.test(t)) meldungen.push([nr, 'strich', t.slice(0, 90)]);
    if (t.length > 24) { if (!wo.has(t)) wo.set(t, new Set()); wo.get(t).add(f); }
  }
  sum += zahl; zeilen.push([f, zahl, meldungen.length]); if (nur.includes(f)) for (const q of meldungen) console.log(`${f}:${q[0]} ${q[1]}: ${q[2]}`);
}
if (!nur.length) for (const [f, a, b] of zeilen.filter(z => z[1])) console.log(f.padEnd(20), String(a).padStart(5), 'Texte', String(b).padStart(4), 'Meldungen'); console.log('Zusammen', sum); for (const [t, q] of wo) if (q.size > 1) console.log('doppelt in', [...q].join(', ') + ':', t.slice(0, 90));
