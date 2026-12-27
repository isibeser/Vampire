// Kämpft im Moor, bricht den Kampf an einer zufälligen Stelle ab, wechselt den Raum und prüft, ob der Held noch laufen kann.   node haengertest.js [sekunden]
// So fiel auf, dass der Schwung eines abgebrochenen Hiebs die Figur endlos weiterschob
const t1 = require('./umgebung.js'), DAUER = (+process.argv[2] || 60) * 1000;
(async () => {
  const p = await t1.open({ width: 320, height: 200 }), E = f => p.evaluate(f), roh = t1.stand('st6_15.json'), s = typeof roh === 'string' ? JSON.parse(roh) : roh;
  await p.evaluate(s => { localStorage.setItem('nachtsiegel-5-auto', JSON.stringify({ v: 5, zeit: Date.now(), info: 'Test', S: s })); Storage.prototype.setItem = () => {}; }, s); await p.reload(); await p.waitForFunction(() => window.nachtsiegel && nachtsiegel.W.modelle.alle !== false, null, { timeout: 120000 }); await p.addScriptTag({ path: require('path').join(__dirname, 'bot6.js') });
  await E(() => { const n = nachtsiegel; n.stop(); document.getElementById('cont').click(); for (let i = 0; i < 40; i++) { n.schritt(.05); if (n.sz) { n.sz.n = 999; n.weiter(); } } window.BO = window.Bot(); });
  const t0 = Date.now(); let k = 0, fest = 0;
  while (Date.now() - t0 < DAUER && fest < 3) {
    k++; const r = await E(() => {
      const n = nachtsiegel, V = n.ort, P = n.P, B = BO, zuf = l => l[Math.random() * l.length | 0]; n.S.phase = 'nacht'; n.S.blut = n.S.maxBlut; V.starte('welt', 'moor', [10, 17, 0]); B.s(4);
      for (let i = 0; i < 4; i++) { const q = V.gegner(zuf(['kutte', 'hexe', 'hund', 'wache', 'jaeger', 'ghul', 'knecht', 'lichtpriester']), P.x + (Math.random() - .5) * 8, P.z + (Math.random() - .5) * 8, 0); q.wach = 1; }
      B.L.length = 0; B.kampf(2 + Math.random() * 9); const w = zuf(['kette', 'nebel', 'frost', 'feuer', 'ruf', 'schlaf']); if (Math.random() < .3 && n.S.werk[w]) { n.S.wz = w; n.zauber(); } if (Math.random() < .6) { B.hau(); B.s(Math.random() * 4 | 0); if (Math.random() < .5) n.ausweichen(); } B.s(Math.random() * 3 | 0);
      V.starte('welt', 'ruine1', [3, 3, Math.PI]); B.s(30); if (V.rid !== 'ruine1') return ''; const da = B.zu(V.X(P.x > 0 ? 2 : 4), V.Zz(2), .35, 120); return da || V.rid !== 'ruine1' ? '' : `steht fest bei ${P.x.toFixed(2)},${P.z.toFixed(2)} Schub ${P.lx},${P.lz} ${B.fessel()}`;
    }); if (r) { fest++; console.log('FEHLER', k, r); }
  }
  console.log(`${k} Kämpfe abgebrochen, ${fest} mal festgehangen`); await p.fin(); process.exitCode = fest ? 1 : 0;
})().catch(e => { console.log(e.stack.slice(0, 900)); process.exit(1); });
