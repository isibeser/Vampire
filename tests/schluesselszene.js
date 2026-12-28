// Spielt eine Schlüsselszene durch, misst Länge und Sätze und macht nur im Zeitfenster Bilder.
//   node tests/schluesselszene.js blut [ab] [bis] [lebt|tot] [dicht]          Das erste Blut
//   node tests/schluesselszene.js wiedersehen [ab] [bis] [a|b|c|d] [dicht]     Das Wiedersehen, der Buchstabe ist die letzte Antwort
// BREIT, HOCH: Größe. VORSATZ: Name vor den Bildern. WAHL: Antworten davor, zum Beispiel 0,2,1. Bogen: python3 tests/werkbank/bogenszene.py
// Fehler, wenn die Szene hängt, G.fest stehen bleibt oder das Ergebnis nicht im Spielstand steht
const t = require('./umgebung.js'), fs = require('fs'), SZ = process.argv[2], AB = +(process.argv[3] ?? 999), BIS = +(process.argv[4] ?? 999), ART = process.argv[5] || { blut: 'lebt', wiedersehen: 'a' }[SZ], DICHT = +(process.argv[6] || 1.4), VOR = process.env.VORSATZ || '', WAHL = (process.env.WAHL || '').split(',').filter(x => x).map(Number), STAND = { blut: 'st6_6', wiedersehen: 'st6_16' }[SZ];
if (!STAND) { console.log('Szene: blut oder wiedersehen'); process.exit(2); }
(async () => {
  const p = await t.open({ width: +process.env.BREIT || 480, height: +process.env.HOCH || 860 }); for (const f of fs.readdirSync(t.aus('.'))) if (f.startsWith(SZ + '_' + VOR)) fs.unlinkSync(t.aus(f));
  await p.exposeFunction('sichern_', (k, d) => fs.writeFileSync(t.aus(SZ + '_' + VOR + k + '.jpg'), Buffer.from(d.split(',')[1], 'base64')));
  const r = await p.evaluate(async ([SZ, S0, AB, BIS, ART, DICHT, WAHL]) => { const TOT = ART === 'tot', BLUT = SZ === 'blut';
    const n = nachtsiegel, G = n.G, V = n.V, P = n.P, L = [], $ = q => document.getElementById(q), warte = ms => new Promise(r => setTimeout(r, ms)); document.getElementById('nm').value = 'Valerian'; $('ohne').checked = true; $('go').click(); n.stop?.(); await warte(200);
    n.S = S0; n.beginne(); await warte(300); n.sz && (n.sz.l = []); n.warte.length = 0; G.fest = false; G.kam = null; n.weiter(); n.weiter(); if (BLUT) G.szenen.hunger(); else V.starte('welt', 'moor', [12, 6, Math.PI]); for (let i = 0; i < 120 && (!V.kul || V.kul.wart); i++) { n.schritt(.05); await warte(60); } P.fig.hin = null; P.fig.tuchAn = true; n.A.kasLiegt = null;
    n.sz && (n.sz.l = []); n.weiter(); n.weiter(); if (BLUT) { const e = G.m.ott; P.x = e.x - 5.5; P.z = e.z - 2; } else { G.fest = false; const e = G.m.mira; P.x = V.X(11); P.z = V.Zz(5); P.ry = -Math.PI / 2; } let wahlen = 0, x = 0, seit = 9, z = 0, zeile = null, tat = '', saetze = 0, worte = 0, stau = 0; const kurz = s => s.replace(/\s+/g, ' ').slice(0, 90), log = s => L.push(x.toFixed(1) + ' ' + s);
    const knips = async s => { seit = 0; if (x < AB || x > BIS) return; for (let i = 0; i < (n.sz?.q?.w === 'Kasimir' ? 24 : 5); i++) n.bild(.04); await sichern_(String(Math.round(x * 10)).padStart(4, '0') + '_' + s, n.W.ren.domElement.toDataURL('image/jpeg', .86)); z++; };
    const schritt = k => { for (let i = 0; i < k; i++) { n.schritt(.05); x += .05; seit += .05; } };
    while (x < 200) {
      if (n.S.q > (BLUT ? 6 : 16) && !G.fest && n.modus === 'spiel') break; if (n.biss) { const b = n.biss; if (!b.an) { schritt(12); await knips('biss'); n.bissAn(); } else if (!TOT && /gold/.test($('biss').className)) n.bissAus(); schritt(1); if (seit > DICHT) await knips('trinkt'); continue; }
      if (n.modus === 'panel') { log('BLATT ' + kurz($('sheet').innerText)); await knips('wahl'); const kn = [...document.querySelectorAll('#sheet button')].filter(b => !b.disabled), letzte = !BLUT && /Komm nach Hause/.test($('sheet').innerText); wahlen++; kn[letzte ? 'abcd'.indexOf(ART) : Math.min(kn.length - 1, WAHL.shift() ?? 0)].click(); schritt(2); continue; }
      if (n.sz) { if (n.sz.q !== zeile) { zeile = n.sz.q; const s = zeile?.t || n.sz.text || ''; schritt(18); if (!n.sz) continue; const w = $('satz').textContent.length ? n.sz.text : s; saetze++; worte += w.split(' ').length; log(($('wer').textContent || '·') + ': ' + kurz(w)); await knips('satz'); schritt(Math.max(4, Math.round(w.length * .045 * 20) - 14)); } if (n.sz) { n.weiter(); n.weiter(); } schritt(1); stau = 0; continue; }
      zeile = null; const b = $('tat'); if (!b.hidden && b.textContent !== tat) { tat = b.textContent; schritt(10); log('[' + tat + ']'); await knips('tat'); b.click(); stau = 0; continue; } if (b.hidden) tat = '';
      schritt(1); if ((stau += .05) > 25) { log('HAENGT fest ' + G.fest + ' kam ' + !!G.kam + ' modus ' + n.modus); return { L, x, saetze, worte, wahlen, gut: 0, z }; } if (seit > DICHT) await knips('film');
    }
    schritt(20); const s = n.S, gut = s.q === (BLUT ? 7 : 17) && !G.fest && !G.kam && !G.ohneKasimir && !P.fig.hin && (BLUT ? s.f.ott === (TOT ? 'tot' : 'lebt') : s.f.verz === ART && s.f.mira === (ART === 'd' ? 0 : 1)); log(`Ende q ${s.q} fest ${G.fest} kam ${!!G.kam} hin ${!!P.fig.hin} ott ${s.f.ott} schal ${s.f.schal} verz ${s.f.verz} mensch ${Math.round(s.menschlich ?? s.mk ?? 0)} Waffe ${P.fig.waffe?.visible} Raum ${V.rid}`); return { L, x, saetze, worte, wahlen, gut, z };
  }, [SZ, JSON.parse(t.stand(STAND + '.json')), AB, BIS, ART, DICHT, WAHL]);
  console.log(r.L.join('\n')); console.log('klar', r.gut ? 1 : 0, 'Sekunden', r.x.toFixed(0), 'Sätze', r.saetze, 'Wörter', r.worte, 'Wahlen', r.wahlen, 'Bilder', r.z); await p.fin(); process.exit(r.gut ? 0 : 1);
})().catch(e => { console.log('FEHLER ' + (e.stack || e).slice(0, 900)); process.exit(2); });
