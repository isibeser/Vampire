// node tests/jagdtest.js [Anzahl] [hoch] : jagt so oft hintereinander im nächtlichen Dorf, jedes Mal mit anderer Laune.
// Prüft, dass jede Jagd endet, dass die Steuerung danach frei ist, und zeigt, wie verschieden die Abläufe sind.
const t1 = require('./umgebung.js'); (async () => {
  const zahl = +process.argv[2] || 10, hoch = process.argv.includes('hoch'), p = await t1.open(hoch ? { width: 390, height: 780 } : { width: 844, height: 390 });
  const r = await p.evaluate(async ([zahl, stand]) => {
    const n = nachtsiegel, A = n.A, G = n.G, P = n.P, F = [], L = []; addEventListener('error', e => F.push(e.message)); n.stop(); n.W.ren.render = () => { }; const warte = ms => new Promise(r => setTimeout(r, ms));
    const mitte = []; let S = JSON.parse(stand); n.S = S; n.beginne(); Object.assign(S.f, { jagd1: 1, jagd2: 1, jagd3: 1, mutig: 1, trinken: 1, stimmen: 1, fenster1: 1 }); S.mensch = 0; A.gestalt();
    const O = n.ort, s = q => { for (let t = 0; t < q; t += .05) n.schritt(.05); }, B = () => G.pirsch.n, d = e => Math.hypot(e.x - P.x, e.z - P.z), knopf = f => { const b = [...document.querySelectorAll(f)].filter(b => !b.disabled && !b.hidden); if (b.length) b[Math.random() * b.length | 0].click(); return b.length; };
    const weg = () => { let k = 0; while ((n.sz || n.modus === 'panel') && k++ < 60) { if (n.sz) { n.sz.n = 999; n.weiter(); } else knopf('#sheet button'); s(.1); } };
    for (let z = 0; z < zahl; z++) {
      S = n.S; S.phase = 'nacht'; S.tag++; S.wetter = 'klar'; S.blut = S.maxBlut = Math.max(90, S.maxBlut); S.verdacht = 0; S.hp = 120; for (const k in S.leute) { S.leute[k].lebt = 1; S.leute[k].schwach = 0; } for (const k in S.lt?.p || {}) { S.lt.p[k].furcht = Math.min(20, S.lt.p[k].furcht); delete S.lt.p[k].tot; }
      O.starte('welt', 'dorf', [12, 7, 0]); for (let i = 0; i < 80 && O.kul?.wart; i++) await warte(100); s(.6); weg(); G.fest = false; const ab = [], vor = (S.mu?.taten || []).length; if (!B()) { L.push(z + ' KEINE LEUTE'); continue; }
      const e = B().l.filter(q => !q.j.bei && !q.j.w.nie)[Math.random() * 2 | 0] || B().l[0], laune = ['sanft', 'gierig', 'grausam', 'geduldig'][z % 4]; ab.push(e.n, laune); let zeit = 0, art = '', letzt = 0, fenster = 0;
      while (zeit < 150) {
        zeit += .2; s(.2); weg(); const b = B(); if (b?.blick) { n.stick.on = true; n.stick.x = Math.sin(zeit) * .3; n.stick.y = -1; if (art !== 'blick') { art = 'blick'; ab.push('letzter Blick'); } continue; } n.stick.x = n.stick.y = 0; n.stick.on = false;
        if (G.scheibe.n) { fenster = 1; const q = G.scheibe.n; if (q.e && !q.aus && q.cd <= 0) { if (q.pos === 3 && q.f > 30) { ab.push('zeig f' + q.f.toFixed(0)); G.scheibe.zeig(); } else { const m = Object.keys(G.scheibe.MITTEL)[Math.random() * 6 | 0]; ab.push('F:' + m); G.scheibe.tu(m); } } await warte(1); continue; }
        if (n.biss) { if (!n.biss.an && !n.biss.los) n.bissAn(); else if (laune !== 'grausam' && /gold/.test(document.getElementById('biss').className)) n.bissAus(); continue; }
        if (n.modus === 'ring') { const k = laune === 'sanft' ? ['r_lass', 'r_vergiss'] : laune === 'geduldig' && e.j.wissen > 2 ? ['r_marke', 'trinken', 'r_lass'] : ['trinken', 'r_lass'], q = k.map(k => document.querySelector(`#ring [data-k="${k}"]`)).find(Boolean); ab.push(q?.dataset.k || 'zu'); (q || document.querySelector('#ring .weg')).click(); continue; }
        const taten = S.mu?.taten || []; if (taten.length > vor && !G.fest && !b?.blick && b?.e?.j.z !== 'tot') { const t = taten.at(-1).art; if (t !== 'schluck') { if (t === 'entkommen' && !fenster && G.scheibe.wach(e.j.k) && G.leben) { const w = G.leben.wesen(e.j.k), t = O.tu.find(t => t.c === w.von); P.x = t.x - t.dx * 1.4; P.z = t.z - t.dz * 1.4; s(.2); weg(); const v = G.vorrang(), f = (Array.isArray(v?.[0]) ? v[0] : v); if (f && f[0] === 'Ans Fenster') { ab.push('ans Fenster'); f[1](); for (let i = 0; i < 100 && !G.scheibe.n?.e; i++) { s(.1); await warte(30); } fenster = 1; continue; } } break; } }
        if (b && !b.l.includes(e) && !G.fest && !n.sz && n.modus === 'spiel') { ab.push('ungestört daheim'); break; } if (!b || !b.l.includes(e) || G.fest) continue; if (e.j.z !== art) ab.push(art = e.j.z);
        // hinterher, in Reichweite, ungesehen
        const ziel = e.j.wissen < 3 && laune === 'geduldig' && !e.j.stufe ? 6 : e.j.stufe > 1 || laune === 'gierig' ? 1 : 3.4, w = d(e), a = Math.atan2(e.x - P.x, e.z - P.z); if (w > ziel) { const q = Math.min(1.2, w - ziel); P.x += Math.sin(a) * q; P.z += Math.cos(a) * q; P.ry = a; n.cv.yaw = a + Math.PI; }
        if (zeit - letzt > 1.6 && b.e === e && (e.j.wissen >= (laune === 'geduldig' ? 3 : 1) || e.j.stufe || e.j.kennt) && laune !== 'sanft') { const m = Math.random() < .5 ? G.pirsch.vorschlag() : Object.keys(G.pirsch.MITTEL)[Math.random() * 6 | 0]; if (G.pirsch.regie(m)) { ab.push('R:' + m); letzt = zeit; } }
        const v = G.vorrang(); if (v && v[0] === 'Zupacken' && (laune === 'sanft' || laune === 'gierig' && e.j.stufe || e.j.stufe > 1 || zeit > 60)) { ab.push('packt f' + e.j.furcht.toFixed(0)); v[1](); }
      }
      s(3); weg(); s(2); weg(); L.push(`${z + 1}. ${ab.join(' > ')} = ${(n.S.mu?.taten || []).at(-1)?.art} (${zeit.toFixed(0)} s)${G.fest || G.kam || n.modus !== 'spiel' || n.S.nichtSpeichern ? ' HÄNGT fest ' + G.fest + ' kam ' + !!G.kam + ' ' + n.modus + ' ' + n.S.nichtSpeichern : ''}${zeit >= 150 ? ' ZU LANG' : ''}`); mitte.push(ab.join('>'));
    }
    return { L, F: [...new Set(F)].slice(0, 6), verschieden: new Set(mitte).size };
  }, [zahl, t1.stand('st6_11.json')]).catch(e => ({ L: [e.stack.slice(0, 900)], F: [] }));
  console.log(r.L.join('\n')); console.log('Fehler:', r.F.length ? r.F.join(' | ') : 'keine', '· verschiedene Abläufe:', r.verschieden, 'von', zahl); await p.fin(); process.exit(r.F.length || r.L.some(l => /HÄNGT|ZU LANG|KEINE/.test(l)) ? 1 : 0);
})();
