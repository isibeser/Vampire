// Sucht in allen Skripten nach Namen, die es nicht gibt. `node --check` findet so etwas nicht, erst die Szene bleibt dann stehen.
//   node tests/namencheck.js      (holt beim ersten Mal eslint, dauert ein paar Sekunden)
const { spawnSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), O = path.join(__dirname, '..', 'spiel');
const EIGENE = ['THREE', 'TEXTE', 'KARTEN', 'ZAUBER', 'Klang', 'nachtsiegel'], D = fs.mkdtempSync(path.join(os.tmpdir(), 'namen-')), regel = path.join(D, 'regel.json'), dateien = fs.readdirSync(O).filter(f => f.endsWith('.js') && !/three|kulissenliste/.test(f)).map(f => path.join(O, f));
fs.writeFileSync(regel, JSON.stringify({ root: true, env: { browser: true, es2022: true }, parserOptions: { ecmaVersion: 2022 }, globals: Object.fromEntries(EIGENE.map(n => [n, 'readonly'])), rules: { 'no-undef': 'error' } }));
const r = spawnSync('npx', ['--yes', 'eslint@8', '--no-eslintrc', '-c', regel, '--format', 'json', ...dateien], { encoding: 'utf8', cwd: D, maxBuffer: 1e9 });
if (!r.stdout.trim().startsWith('[')) { console.log('eslint lief nicht:', r.stderr); process.exit(2); }
const f = JSON.parse(r.stdout).flatMap(q => q.messages.map(m => `${path.basename(q.filePath)}:${m.line}:${m.column} ${m.message}`)).filter(q => !/'baue[A-ZÄÖÜ]\w*'/.test(q));
console.log(f.length ? f.join('\n') : 'Alle Namen gibt es.'); process.exit(f.length ? 1 : 0);
