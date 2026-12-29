// node angsttest.js [Minuten je Ort] : läuft im Zeitraffer durch sechs Orte und schreibt auf, was der Angstregisseur tut.
// Fehler sind: zwei große Schrecken zu dicht, ein Schreck in den ersten 90 Sekunden, ein stehen gebliebenes G.fest, zu wenige oder zu viele Vorzeichen
const t1 = require('./umgebung.js'); (async () => {
  const min = +process.argv[2] || 10, p = await t1.open({ width: 390, height: 760 });
  const r = await p.evaluate(async ([min, stand]) => {
    const n = nachtsiegel, A = n.A, G = n.G, P = n.P, L = [], F = [], warte = ms => new Promise(r => setTimeout(r, ms)); addEventListener('error', e => F.push(e.message)); n.stop(); n.W.ren.render = () => { };
    const S = JSON.parse(stand); n.S = S; n.beginne(); Object.assign(S.f, { jagd1: 1, jagd2: 1, jagd3: 1, mutig: 1, trinken: 1, stimmen: 1, fenster1: 1, augen: 1 }); A.gestalt(); const O = n.ort, R = G.angst; let T = 0, klein = 0, letzte = -1e9; const gross = [], hiebe = []; let hz = R.AN().hz || 0, hT = -1e9; // Der Stand kann schon Hiebe mitbringen
    const weg = () => { let k = 0; while ((n.sz || n.modus === 'panel') && k++ < 60) { if (n.sz) { n.sz.n = 999; n.weiter(); } else document.querySelector('#sheet button')?.click(); n.schritt(.05); } };
    const mm = () => Math.floor(T / 60) + ':' + String(Math.floor(T % 60)).padStart(2, '0'), alt = {};
    const zahl = q => Object.values(q).reduce((a, b) => a + b, 0), schau = () => { const a = R.AN(); if ((a.hz || 0) > hz) { hz = a.hz; hiebe.push(a.hl); if (T - hT < 150) F.push('zwei Hiebe in ' + (T - hT).toFixed(0) + ' s'); hT = T; L.push(`> ${mm()} ${O.rid}: HIEB ${a.hl}`); } for (const k in a.z) if ((alt[k] || 0) < a.z[k]) { alt[k] = a.z[k]; klein++; L.push(`  ${mm()} ${O.rid}: ${k} (Druck ${R.druck.toFixed(0)})`); } for (const k in a.g) if (!alt['g' + k]) { alt['g' + k] = 1; gross.push(k); L.push(`# ${mm()} ${O.rid}: GROSS ${k}`); if (T - letzte < 300) F.push('zwei große in ' + (T - letzte).toFixed(0) + ' s'); if (T < 90) F.push('zu früh nach dem Laden'); letzte = T; } };
    for (const [r, i, j] of [['friedhof', 11, 9], ['dorf', 12, 7], ['wald', 13, 14], ['moor', 9, 9], ['hof', 9, 14], ['dorf', 12, 12]]) {
      S.phase = 'nacht'; S.wetter = 'klar'; O.starte('welt', r, [i, j, 0]); await warte(60); n.schritt(.05); weg(); G.fest = false; let a = Math.random() * 6, frei = 0;
      for (let t = 0; t < min * 60; t += .1) {
        S.hp = 200; S.blut = 90; S.verdacht = 0; P.schutz = 9; if (O.rid !== r) { O.starte('welt', r, [i, j, 0]); n.schritt(.05); }
        if (n.sz || n.modus === 'panel') weg(); for (const e of O.fe) if (e.hp > 0) { e.hp = 0; e.tot = 1; }
        if (Math.random() < .03) a = Math.random() * 6.28; n.stick.on = Math.sin(t * .13) > -.3; n.stick.x = n.stick.on ? Math.sin(a) * .7 : 0; n.stick.y = n.stick.on ? Math.cos(a) * .7 : 0; if (Math.random() < .01) n.cv.yaw += 1.5;
        n.schritt(.1); T += .1; schau(); frei = G.fest && !n.sz ? frei + .1 : 0; if (frei > 40) { F.push('G.fest steht in ' + r); G.fest = false; frei = 0; } if ((t * 10 | 0) % 300 === 0) await warte(0);
      }
    }
    const std = T / 3600; L.push(`${(T / 60).toFixed(0)} Minuten: ${klein} Vorzeichen (${(klein / std).toFixed(1)} je Stunde), große: ${gross.join(', ') || 'keine'}, Hiebe: ${hiebe.length}`); if (hiebe.length < T / 900 || hiebe.length > T / 200) F.push('Hiebe: ' + hiebe.length); if (klein / std < 7 || klein / std > 24) F.push('Vorzeichen je Stunde: ' + (klein / std).toFixed(1)); return { L, F };
  }, [min, t1.stand('st6_12.json')]).catch(e => ({ L: [], F: [e.stack.slice(0, 700)] }));
  console.log(r.L.join('\n')); console.log('Fehler:', r.F.length ? [...new Set(r.F)].join(' | ') : 'keine'); await p.fin(); process.exit(r.F.length ? 1 : 0);
})();
