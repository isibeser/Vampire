#!/usr/bin/env node
// Startet das Spiel auf dem eigenen Rechner:  node starten.js [port]
// Braucht nur Node, kein npm install und kein Internet: three.js kommt aus web/vorlage/.
const http = require('http'), fs = require('fs'), path = require('path');
const SPIEL = path.join(__dirname, 'spiel'), DREI = path.join(__dirname, 'web', 'vorlage', 'three.module.min.js');
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const port = +process.argv[2] || 8080;
http.createServer((frage, antwort) => {
  const name = decodeURIComponent(frage.url.split('?')[0]);
  if (name === '/favicon.ico') { antwort.writeHead(204); return antwort.end(); }
  const datei = name === '/three.module.min.js' ? DREI : path.join(SPIEL, name === '/' ? 'index.html' : path.normalize(name));
  if (datei !== DREI && !datei.startsWith(SPIEL + path.sep) || !fs.existsSync(datei) || !fs.statSync(datei).isFile()) { antwort.writeHead(404); return antwort.end(); }
  let inhalt = fs.readFileSync(datei);
  if (path.basename(datei) === 'spiel.js') inhalt = String(inhalt).replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[^']*/, '/three.module.min.js');
  antwort.writeHead(200, { 'content-type': ART[path.extname(datei)] || 'application/octet-stream', 'cache-control': 'no-store' });
  antwort.end(inhalt);
}).listen(port, () => console.log(`Nachtsiegel laeuft: http://localhost:${port}/`));
