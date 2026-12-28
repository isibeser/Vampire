// node tests/tuertest.js : klopft bei allen fünf Haustüren, einmal gut, einmal schlecht, einmal bis zum Letzten.
// Prüft, dass jede Szene endet, dass die Steuerung danach frei ist, und dass die Einladung gemerkt wird.
const t1 = require('./umgebung.js'); (async () => {
  const p = await t1.open({ width: 390, height: 780 }); const r = await p.evaluate(async stand => {
    const n = nachtsiegel, A = n.A, G = n.G, P = n.P, F = [], L = []; addEventListener('error', e => F.push(e.message)); n.stop(); n.W.ren.render = () => { }; const warte = ms => new Promise(r => setTimeout(r, ms)), s = q => { for (let t = 0; t < q; t += .05) n.schritt(.05); }, $ = q => document.querySelector(q);
    n.S = JSON.parse(stand); n.beginne(); Object.assign(n.S.f, { jagd1: 1, jagd2: 1, jagd3: 1, mutig: 1, trinken: 1, stimmen: 1, fenster1: 1, gier: 1 }); n.S.mensch = 0; n.S.q = 12; G.unterwegs = () => false; const E = G.einlass; n.S.tb = { zahl: 0, warn: 0, p: {}, dreht: 1e9 };
    for (const c of 'БГДЖЗ') for (const art of ['bleibt', 'nein', 'trinkt', 'geht']) {
      const S = n.S; S.phase = 'nacht'; S.tag++; S.blut = 60; S.verdacht = 0; S.hp = 100; for (const k in S.leute) S.leute[k].lebt = 1; for (const k in S.lt?.p || {}) { delete S.lt.p[k].tot; S.lt.p[k].furcht = 0; S.lt.p[k].marke = 0; } n.ort.starte('welt', 'dorf', [12, 7, 0]); s(1); for (let k = 0; k < 60 && n.sz; k++) { n.sz.n = 999; n.weiter(); s(.1); } G.fest = false; G.angst.AN().ruhe = 9e9;
      const d = n.ort.tu.find(t => t.c === c); if (!E.geht(d)) { L.push(c + ' ' + art + ' GEHT NICHT'); continue; } E.beginne(d); const wer = E.n.name; let t = 0, erg = ''; while (t < 170 && (E.n || t < 3)) {
        t += .1; s(.1); if (E.n && !E.n.gr) await warte(30); if (n.sz) { n.sz.n = 999; n.weiter(); continue; } if (n.biss) { if (!n.biss.los) n.bissAn(); else if (art === 'trinkt' && c < 'Е' && n.biss.f > .7) n.bissAus(); continue; }
        if (n.modus === 'panel') { const b = [...document.querySelectorAll('#sheet button')], q = E.n?.w.runde.flat(), gut = b.map(x => q.find(o => x.textContent.includes(o[0].slice(1, 14)))?.[1]), k = gut[0] === undefined ? { bleibt: 1, trinkt: 0, geht: 2 }[art] : gut.indexOf(art === 'nein' ? Math.min(...gut) : Math.max(...gut)); if (gut[0] === undefined) erg = 'drinnen'; b[k].click(); continue; }
        if (!$('#tat').hidden && (!/Bitte/.test($('#tat').textContent) || E.n?.atem?.z === 'haelt')) $('#tat').click(); }
      s(3); L.push(`${wer}, ${art}: ${erg || 'draußen'} nach ${t.toFixed(0)} s${G.fest || G.kam || n.modus !== 'spiel' || n.S.nichtSpeichern || n.ort.rid !== 'dorf' || !P.fig.g.visible ? ` HÄNGT fest ${G.fest} kam ${!!G.kam} ${n.modus} ${n.ort.rid}` : ''}${(art === 'nein') === !!erg ? ' FALSCH' : ''}`); }
    return { L, F: [...new Set(F)] }; }, t1.stand('st6_12.json')).catch(e => ({ L: [e.stack.slice(0, 900)], F: ['Abbruch'] }));
  console.log(r.L.join('\n')); console.log('Fehler:', r.F.length ? r.F.join(' | ') : 'keine'); await p.fin(); process.exit(r.F.length || r.L.some(l => /HÄNGT|FALSCH|NICHT/.test(l)) ? 1 : 0);
})();
