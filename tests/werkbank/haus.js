// Das eigene Haus: Die Nebelwand hält den Helden auf, bis Walburga ihn hereinbittet. DICHT Sekunden zwischen zwei Bildern
go(); await warte(300); weg(); const S0 = STAND; n.S = S0; n.beginne(); await warte(300); weg(); S0.phase = 'nacht'; S0.wetter = 'klar'; S0.q = 7; S0.sub = 0; delete S0.ein.heim; delete S0.ein.walburga;
n.ort.starte('welt', 'dorf', [12, 8, 0]); await warte(700); S(1); weg(); S(.4); weg(); const DICHT = .8, AB = 0, BIS = 999, d = n.V.tu.find(t => t.zu === 'heim'); P.x = d.x - d.dx * 2.6; P.z = d.z - d.dz * 2.6; S(.3); G.szenen.schwelle(d);
let x = 0, seit = 0, lk = null, zeile = '', tat = 0, oma = 0; const F = async t => { seit = 0; if (x >= AB) await B(x.toFixed(1) + ' ' + t); }, TXT = () => document.getElementById('wer').textContent + ': ' + document.getElementById('satz').textContent;
for (let i = 0; i < 2400 && x < BIS; i++) {
  n.schritt(.05); x += .05; if (i % 4 === 0) n.bild(.05); if (G.kam !== lk) { lk = G.kam; seit = Math.max(seit, DICHT - .3); } seit += .05; if (seit > DICHT && (G.fest || G.kam)) await F('');
  if (n.sz && n.sz.q !== zeile) { zeile = n.sz.q; S(1); x += 1; if (!n.sz) continue; n.sz.n = n.sz.text.length - 1; S(.05); await F(TXT()); LL(x.toFixed(1), TXT()); n.weiter(); n.weiter(); continue; } if (!n.sz) zeile = '';
  if (n.modus === 'panel') { const t = document.querySelector('#sheet h2')?.textContent; await F('BLATT ' + t); LL(x.toFixed(1), 'BLATT', t); if (/Eingeladen/.test(t)) break; K(0); continue; }
  const b = document.getElementById('tat'); if (!b.hidden && !tat) { tat = 1; S(.5); x += .5; LL(x.toFixed(1), '[' + b.textContent + ']'); await F('[' + b.textContent + ']'); b.click(); } if (b.hidden) tat = 0;
  if (!G.fest && !n.sz && !G.kam && S0.sub === 1 && !oma && n.V.npcs.find(e => e.oma)) { oma = 1; S(.5); if (n.sz) continue; const e = n.V.npcs.find(e => e.oma); LL('frei', x.toFixed(1)); P.x = e.x - .9; P.z = e.z; S(.2); G.person(e)[1](); S(.3); }
}
LL('Ende', x.toFixed(1), 'fest', G.fest, 'sub', S0.sub, JSON.stringify(S0.ein), n.modus);
