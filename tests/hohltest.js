// Spielt „Die hohle Alte“ allein durch und macht Bilder.  node tests/hohltest.js [ab: wald|wurzel|decke|nest|krone|herz] [bilder|ohne] [bis: Raum]
const t = require('./umgebung.js'), fs = require('fs'), AB = process.argv[2] || 'wurzel', BILD = process.argv[3] === 'bilder', BIS = process.argv[4] || '';
(async () => {
  const p = await t.open(+process.env.BREIT ? { width: +process.env.BREIT, height: +process.env.HOCH || 480 } : undefined); await p.exposeFunction('szb', () => 0).catch(() => 0);
  await p.evaluate(fs.readFileSync(t.hier('bot6.js'), 'utf8'));
  await p.evaluate(() => { const n = nachtsiegel; document.getElementById('nm').value = 'Valerian'; document.getElementById('ohne').checked = true; document.getElementById('go').click(); n.stop?.(); });
  const f = fs.readFileSync(t.hier('w5_baum.js'), 'utf8');
  const l = await p.evaluate(async ([f, AB, BILD, BIS]) => { const n = nachtsiegel, S = n.S, V = n.V, P = n.P; P.fig.hin = null; Object.assign(S, { mensch: 0, q: 11, sub: 0, herzen: 6, hp: 120, maxBlut: 300, blut: 300 }); Object.assign(S.werk, { kette: 1, ruf: 1, feuer: 1, nebel: 1 }); S.f.kasimir = 1; const B = Bot(); window.B = B; B.satt = true; /* Der Spielanfang läuft sonst im Hintergrund weiter */ n.warte.length = 0; n.G.kam = null; n.G.fest = false; n.G.ich = false; n.G.fov = 0; n.A.finsterJetzt(0); P.fig.los(); P.px = P.py = P.pz = 0; for (const a of ['rinde', 'harz']) n.W.kulisse.holz(n.A.WU, a, false); await new Promise(r => setTimeout(r, 500)); if (BILD) await B.vorraete(); const log = B.log;
    try { await (new Function('n', 'S', 'V', 'P', 'B', 'log', 'AB', 'BIS', 'return (async()=>{' + f + '})()'))(n, S, V, P, B, log, AB, BIS); } catch (e) { log('FEHLER ' + e.stack); B.klar = 0; } return { L: B.L, klar: B.klar, t: B.t, bilder: window.BILDER || {} }; }, [f, AB, BILD, BIS]);
  console.log(l.L.join('\n')); console.log('klar', l.klar, 'Zeit', l.t.toFixed(0)); for (const k in l.bilder) fs.writeFileSync(t.aus('hohl_' + (process.env.VORSATZ || '') + k + '.jpg'), Buffer.from(l.bilder[k].split(',')[1], 'base64')); await p.fin(); process.exit(l.klar ? 0 : 1);
})();
