// Spielt die Orte im tiefen Wald durch und macht im Zeitfenster Bilder.
//   node tests/waldtest.js alles                          alle Orte ohne Bilder, prüft nur, ob jede Szene endet
//   node tests/waldtest.js ast|jagd|meiler|koehler|galgen|glocken|sitz [dicht] [ab] [bis]     ein Ort, alle <dicht> Sekunden ein Bild
// BREIT, HOCH: Größe. VORSATZ: Name vor den Bildern. WAHL: Antwort beim Zugreifen (0 trinken, 1 alles, 2 absetzen). ZU=frueh: zu früh zugreifen. BAUM: welcher Ast. Q: Kapitel
const t = require('./umgebung.js'), fs = require('fs'), WAS = process.argv[2] || 'alles', DICHT = +(process.argv[3] || 0), AB = +(process.argv[4] || 0), BIS = +(process.argv[5] || 999), VOR = process.env.VORSATZ || '';
(async () => {
  const p = await t.open({ width: +process.env.BREIT || 480, height: +process.env.HOCH || 860 });
  await p.exposeFunction('sichern_', (k, d) => fs.writeFileSync(t.aus('wald_' + VOR + k + '.jpg'), Buffer.from(d.split(',')[1], 'base64')));
  const alle = WAS === 'alles' ? ['ast', 'jagd', 'meiler', 'koehler', 'galgen', 'glocken', 'sitz'] : [WAS]; let gut = 1;
  if (DICHT) for (const f of fs.readdirSync(t.aus('.'))) if (alle.some(w => f.startsWith('wald_' + VOR + w + '_'))) fs.unlinkSync(t.aus(f));
  const r = await p.evaluate(async ([S0, alle, DICHT, AB, BIS, E]) => {
    const n = nachtsiegel, G = n.G, V = n.V, P = n.P, L = [], $ = q => document.getElementById(q), warte = ms => new Promise(r => setTimeout(r, ms)); $('nm').value = 'Valerian'; $('ohne').checked = true; $('go').click(); n.stop?.(); await warte(200);
    n.S = S0; n.beginne(); await warte(300); n.sz && (n.sz.l = []); n.warte.length = 0; G.fest = false; G.kam = null; n.weiter(); n.weiter(); if (E.Q) n.S.q = E.Q; n.S.phase = 'nacht'; n.S.t = 0; n.S.wetter = 'klar'; n.S.mensch = 0; n.S.blut = 60; n.S.tw = { da: 1 }; V.starte('welt', 'tiefwald', [30, 17, Math.PI]);
    for (let i = 0; i < 160 && V.kul?.wart; i++) { n.schritt(.05); await warte(60); } n.sz && (n.sz.l = []); n.weiter(); n.weiter(); n.warte.length = 0; P.fig.hin = null; const T = G.tiefwald, R = n.W.ren, malen = R.render.bind(R); let gut = 1, still = 0; /* Zwischen den Bildern läuft alles weiter, nur gemalt wird nicht */ R.render = (s, c) => { if (!still) return malen(s, c); s.updateMatrixWorld?.(); c?.updateMatrixWorld?.(); };
    for (const was of alle) {
      let x = 0, seit = 9, z = 0, zeile = null, tat = '', stau = 0; const log = s => L.push(was + ' ' + x.toFixed(1) + ' ' + s), knips = async s => { seit = 0; if (!DICHT || x < AB || x > BIS) return; n.bild(.001); await sichern_(was + '_' + String(Math.round(x * 10)).padStart(4, '0') + '_' + s, n.W.ren.domElement.toDataURL('image/jpeg', .88)); z++; }, schritt = k => { for (let i = 0; i < k; i++) { n.schritt(.05); if (DICHT) { still = 1; n.bild(.05); still = 0; } x += .05; seit += .05; } };
      const art = { jagd: 'ast', ast: 'ast', koehler: 'koehler', meiler: 'meiler', galgen: 'galgen', sitz: 'hochsitz' }[was], l = V.ob.filter(o => o.art === art), o = was === 'glocken' ? { x: T.n.frei.g.position.x, z: T.n.frei.g.position.z } : l[+E.BAUM || 0]; if (!o) { log('FEHLT'); gut = 0; continue; }
      if (was === 'jagd') n.S.tw.ast = 1; const st = G.m.st.filter(q => q.rid === 'tiefwald' && (art !== 'ast' || true)).sort((a, b) => { const [i, j] = art === 'ast' ? T.astZiel(o) : [0, 0], X = art === 'ast' ? V.X(i) : o.x, Z = art === 'ast' ? V.Zz(j) : o.z; return Math.hypot(a.x - X, a.z - Z) - Math.hypot(b.x - X, b.z - Z); })[0]; P.x = st.x + .6; P.z = st.z + .9; schritt(4); if (DICHT) { for (let i = 0; i < 12; i++) n.bild(.05); await knips('vorher'); } if (st.wenn && !st.wenn()) { log('GESPERRT ' + st.label); gut = 0; continue; } log('[' + st.label + ']'); st.f(); let zugriffe = 0;
      while (x < 90) {
        if (!G.fest && n.modus === 'spiel' && x > 1) break;
        if (n.modus === 'panel') { log('BLATT ' + $('sheet').innerText.replace(/\s+/g, ' ').slice(0, 160)); await knips('wahl'); [...document.querySelectorAll('#sheet button')].filter(b => !b.disabled)[+E.WAHL || 0].click(); schritt(2); continue; }
        if (n.sz) { if (n.sz.q !== zeile) { zeile = n.sz.q; schritt(16); if (!n.sz) continue; const w = n.sz.text || zeile?.t || ''; log(($('wer').textContent || '·') + ': ' + w); await knips('satz'); schritt(Math.max(6, Math.round(w.length * .9) - 10)); } if (n.sz) { n.weiter(); n.weiter(); } schritt(1); continue; }
        zeile = null; const b = $('tat'), d = T.n.w?.e?.reise ? T.n.w.e.reise.s - T.n.w.st.mitte : -99; if (!b.hidden && !(was === 'jagd' && !zugriffe && (E.ZU === 'frueh' ? d < -3 : b.textContent !== 'Zugreifen' || d < -.5))) { if (b.textContent !== tat) { tat = b.textContent; log('[' + tat + ']'); await knips('tat'); } if (tat === 'Zugreifen') zugriffe++; b.click(); stau = 0; tat = ''; schritt(1); continue; }
        schritt(1); if ((stau += .05) > 34) { log('HAENGT fest ' + G.fest + ' kam ' + !!G.kam + ' w ' + T.n.w?.wie); gut = 0; break; } if (seit > DICHT) await knips('film');
      }
      schritt(30); const f = !G.fest && !G.kam && !G.ohneKasimir && !P.kopf && !P.py && !P.fig.hin && !G.pWeg && n.S.tw[was === 'jagd' ? 'ast' : was]; if (!f) gut = 0; await knips('nachher'); log(`Ende ${f ? 'gut' : 'SCHLECHT'} fest ${G.fest} kam ${!!G.kam} kasimir ${!G.ohneKasimir} kopf ${P.kopf} blut ${Math.round(n.S.blut)} verdacht ${Math.round(n.S.verdacht)} Leute ${V.npcs.length} Lampen ${n.W.lampen.filter(q => !q.aus && q.raum && !q.kul).length} Bilder ${z}`);
    }
    return { L, gut };
  }, [JSON.parse(t.stand('st6_12.json')), alle, DICHT, AB, BIS, { WAHL: process.env.WAHL, ZU: process.env.ZU, BAUM: process.env.BAUM, Q: +process.env.Q || 0 }]);
  console.log(r.L.join('\n')); console.log('klar', r.gut); await p.fin(); process.exit(r.gut ? 0 : 1);
})().catch(e => { console.log('FEHLER ' + (e.stack || e).slice(0, 1200)); process.exit(2); });
