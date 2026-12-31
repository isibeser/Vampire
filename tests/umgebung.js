// Gemeinsame Grundlage aller Tests: startet einen kleinen Server mit dem Spielordner und oeffnet das Spiel in Chrome ohne Fenster.
// Umgebungsvariablen:  DIR=<spielordner>   CHROME=<pfad zu Chrome oder Chromium>
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const SPIEL = path.resolve(process.env.DIR || path.join(__dirname, '..', 'spiel'));
const DREI = path.join(__dirname, '..', 'web', 'vorlage', 'three.module.min.js');
const AUS = path.join(__dirname, 'ausgabe'), STAENDE = path.join(__dirname, 'staende');
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f => fs.existsSync(f));
fs.mkdirSync(AUS, { recursive: true });
exports.CHROME = CHROME;
exports.hier = n => path.join(__dirname, n);
exports.aus = n => path.join(AUS, n);
// Spielstand suchen: zuerst einen selbst erspielten in ausgabe/, sonst den mitgelieferten in staende/
// Prüfungen einzelner Mechaniken brauchen alles offen, deshalb steht im Stand lp.alles (siehe spiel/lehre.js). Mit roh = 1 kommt der Stand, wie er ist, und die Möglichkeiten öffnen sich nacheinander
exports.stand = (n, roh) => { const x = fs.readFileSync([path.join(AUS, n), path.join(STAENDE, n)].find(f => fs.existsSync(f)) || path.join(STAENDE, n), 'utf8'); if (roh) return x; const s = JSON.parse(x); s.lp ??= { da: {}, probiert: {}, tag: -1, alles: 1 }; return JSON.stringify(s); };
// mehr: weitere Angaben für den Browser, etwa { userAgent }. vorher: läuft vor dem Spiel, etwa um eine Fähigkeit des Browsers wegzunehmen
exports.open = async (vp = { width: 390, height: 760 }, dpr = 1, mehr = {}, vorher) => {
  const srv = http.createServer((q, r) => {
    const f = path.join(SPIEL, q.url === '/' ? 'index.html' : q.url.slice(1).split('?')[0]);
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('js') ? 'text/javascript' : f.endsWith('css') ? 'text/css' : 'text/html' });
    r.end(fs.readFileSync(f));
  }).listen(0);
  const b = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const p = await b.newPage({ viewport: vp, hasTouch: true, deviceScaleFactor: dpr, ...mehr }); if (vorher) await p.addInitScript(vorher);
  p.on('console', m => /error/.test(m.type()) && !/404|ERR_/.test(m.text()) && console.log('C', m.text()));
  p.on('pageerror', e => console.log('ERR', e.stack));
  // three.js kommt aus dem Paket statt aus dem Netz
  await p.route('**/*jsdelivr*/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(DREI) }));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('http://localhost:' + srv.address().port + '/');
  // Erst weiter, wenn alle Figuren da sind, sonst stehen die einfachen Ersatzfiguren im Bild
  // Das Titelbild sofort anhalten: Ohne Grafikkarte bremst es das Laden der Figuren von 5 Sekunden auf über eine Minute. Nach p.reload() wieder aufrufen
  p.geladen = async () => { await p.waitForFunction(() => window.nachtsiegel, null, { timeout: 180000 }); await p.evaluate(() => nachtsiegel.stop()); await p.waitForFunction(() => nachtsiegel.W.modelle.alle !== false, null, { timeout: 180000 }); };
  await p.geladen();
  p.shot = async n => { fs.writeFileSync(path.join(AUS, n + '.png'), await p.screenshot()); };
  p.fin = async () => { await b.close(); srv.close(); };
  return p;
};
