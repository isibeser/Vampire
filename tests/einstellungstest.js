// Prüft die Einstellungen und das Vollbild auf drei nachgestellten Geräten: Android, iPhone, Computer.   node einstellungstest.js [android iphone computer]
// Bilder: ausgabe/einst_<gerät>_<n>.png
const t1 = require('./umgebung.js');
const UA = { android: 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36', iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1' };
const GERAETE = { android: [{ width: 412, height: 780 }, { userAgent: UA.android, isMobile: true }], iphone: [{ width: 844, height: 390 }, { userAgent: UA.iphone, isMobile: true }, () => { delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen; Object.defineProperty(document, 'fullscreenEnabled', { value: false }); }], computer: [{ width: 1280, height: 720 }, { hasTouch: false }] };
let fehler = 0; const pruefe = (g, n, w) => { if (!w) fehler++; console.log(g, w ? 'ok    ' : 'FEHLER', n); };
async function geraet(g) {
  const [vp, mehr, vorher] = GERAETE[g], p = await t1.open(vp, 1, mehr, vorher), E = (f, a) => p.evaluate(f, a), ok = (n, w) => pruefe(g, n, w); let nr = 0; const male = async () => { await E(() => { const n = nachtsiegel, gl = n.W.ren.getContext(); n.bild(.05); n.bild(.05); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }); await bild(); }; const bild = () => p.shot(`einst_${g}_${nr++}`), klick = s => p.click(s), lies = () => E(() => JSON.parse(localStorage.getItem('nachtsiegel-einstellungen') || '{}')), da = s => E(s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }, s);
  await p.waitForFunction(() => !document.getElementById('go').disabled, null, { timeout: 90000 }); await E(() => { const n = nachtsiegel; n.bild(.05); }); await male();
  // Titel
  await klick('#einst'); ok('Blatt geht vom Titel aus auf', await da('.einst')); await bild();
  for (const s of ['ton', 'steuerung', 'spiel']) { await klick(`[data-k=n_${s}]`); await bild(); ok(`Seite ${s} ragt nicht über den Rand`, await E(() => document.getElementById('sheet').scrollWidth <= document.getElementById('sheet').clientWidth + 1)); }
  await klick('[data-k=n_ton]'); await E(() => { const r = document.querySelector('[data-r=musik]'); r.value = 20; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); }); ok('Musikregler wird gemerkt', (await lies()).musik === 20);
  await klick('[data-k=n_spiel]'); await klick('[data-w=schrift][data-v="2"]'); await klick('[data-u=sanft]'); await bild(); ok('Schrift wirkt sofort', await E(() => document.documentElement.classList.contains('schrift2'))); ok('Sanfte Schrecken am Titel gesetzt', await E(() => document.getElementById('soft').checked));
  if (g !== 'computer') { await klick('[data-k=n_steuerung]'); await klick('[data-u=links]'); await klick('[data-w=knoepfe][data-v="1"]'); }
  await klick('[data-k=x]'); ok('Fertig führt zum Titel zurück', await E(() => document.getElementById('panel').hidden && !document.getElementById('title').hidden));
  // Neu laden
  await p.reload(); await p.waitForFunction(() => window.nachtsiegel && nachtsiegel.W.modelle.alle !== false, null, { timeout: 120000 }); await E(() => nachtsiegel.stop()); await p.waitForFunction(() => !document.getElementById('go').disabled, null, { timeout: 90000 }); ok('Nach dem Neuladen noch da', await E(() => document.documentElement.classList.contains('schrift2') && document.getElementById('soft').checked));
  // Vollbild
  await klick('#voll'); await p.waitForTimeout(400);
  if (g === 'iphone') { ok('iPhone zeigt die Anleitung', await da('.schritte')); await bild(); await klick('[data-k=x]'); }
  else { ok('Vollbild an', await E(() => !!document.fullscreenElement)); ok('Knopf heißt jetzt anders', await E(() => document.getElementById('voll').textContent === 'Vollbild verlassen')); await klick('#voll'); await p.waitForTimeout(400); ok('Vollbild wieder aus', await E(() => !document.fullscreenElement)); }
  // Spiel, Vorspiel
  await klick('#go'); await p.waitForTimeout(300); ok(g === 'android' ? 'Android startet im Vollbild' : 'Startet ohne Vollbild', await E(() => !!document.fullscreenElement) === (g === 'android'));
  await E(() => { const n = nachtsiegel; for (let i = 0; i < 900 && (n.G.fest || n.G.kam || n.sz || n.modus !== 'spiel'); i++) { if (n.modus === 'panel') document.querySelector('#sheet [data-k]').click(); else if (n.sz) n.weiter(); else { const t = document.getElementById('tat'); if (!t.hidden) t.click(); } n.schritt(.1); } for (let i = 0; i < 4; i++) n.bild(.4); }); await male(); ok('Zahnrad im Vorspiel zu sehen', await da('#zahn'));
  // Mitten im Spiel, als Vampir
  await E(() => { const n = nachtsiegel; n.zu?.(); const s = n.S; Object.assign(s.f, { kasimir: 1, griff: 1, probe: 1, seele: 1 }); s.q = 9; s.mensch = 0; s.werk = { kette: 1 }; s.wo = ['welt', 'halle', [6, 6, 0]]; n.beginne(); for (let i = 0; i < 20; i++) { if (n.sz) n.weiter(); n.schritt(.1); } for (let i = 0; i < 6; i++) n.bild(.4); }); await male();
  await E(() => { document.getElementById('zahn').click(); }); ok('Zahnrad öffnet die Einstellungen', await da('.einst')); await E(() => document.querySelector('[data-k=n_spiel]').click()); ok('Schwierigkeit steht im laufenden Spiel', await da('[data-w=schwer]')); await E(() => document.querySelector('[data-w=schwer][data-v=erz]').click()); ok('Schwierigkeit wechselt', await E(() => nachtsiegel.S.schwer === 'erz')); await bild();
  await E(() => document.querySelector('[data-k=n_bild]').click()); if (g === 'iphone') { await E(() => document.querySelector('[data-k=voll]').click()); await bild(); ok('Anleitung bietet den Code an', await da('[data-k=code]')); await E(() => document.querySelector('[data-k=x]').click()); ok('Zurück führt zu den Einstellungen', await da('.einst')); }
  for (const s of ['niedrig', 'mittel', 'hoch', 'auto']) { await E(s => { document.querySelector(`[data-w=grafik][data-v=${s}]`).click(); nachtsiegel.bild(.05); }, s); }
  await E(() => document.querySelector('[data-k=vor]').click()); ok('Alles auf Anfang', (await lies()).musik === 100 && await E(() => !document.documentElement.classList.contains('schrift2')));
  await E(() => document.querySelector('[data-k=x]').click()); ok('Fertig führt ins Spiel zurück', await E(() => document.getElementById('panel').hidden && nachtsiegel.modus === 'spiel'));
  await E(() => document.getElementById('menu').click()); await male(); await E(() => document.querySelector('[data-k=einst]').click()); ok('Aus dem Menü zu den Einstellungen', await da('.einst')); await E(() => document.querySelector('#sheet [data-k=x]').click()); ok('Und zurück ins Menü', await E(() => !!document.querySelector('[data-k=einst]')));
  await p.fin();
}
(async () => { const l = process.argv.slice(2); await Promise.all((l.length ? l : Object.keys(GERAETE)).map(g => geraet(g).catch(e => { fehler++; console.log(g, 'FEHLER', e.message.slice(0, 600)); }))); console.log(fehler ? fehler + ' Fehler' : 'Alles in Ordnung'); process.exit(fehler ? 1 : 0); })();
