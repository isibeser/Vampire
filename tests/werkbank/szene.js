// Jede Szene aus G.szenen: spielt sie durch und legt zu jeder Zeile, jeder Taste und alle DICHT Sekunden ein Bild ab. ANFANG stellt den Stand her (szene.sh)
ANFANG;
const AB = 0, BIS = 999, DICHT = 1.2, STOPP = () => false; let x = 0, seit = 0, lk = null, zeile = '', tat = 0, saetze = 0; const F = async t => { seit = 0; if (x >= AB) await B(x.toFixed(1) + ' ' + t); }, TXT = () => document.getElementById('wer').textContent + ': ' + document.getElementById('satz').textContent;
for (let i = 0; i < 9000 && x < BIS; i++) {
  n.schritt(.05); x += .05; if (i % 4 === 0) n.bild(.05); if (G.kam !== lk) { lk = G.kam; seit = Math.max(seit, DICHT - .5); } seit += .05; if (seit > DICHT) await F(''); if (STOPP()) break;
  if (n.biss) { const z = n.biss; if (!z.an && !z.los) n.bissAn(); else if (/gold/.test(document.getElementById('biss').className)) n.bissAus(); continue; }
  if (n.sz && n.sz.q !== zeile) { zeile = n.sz.q; saetze++; S(1); x += 1; if (!n.sz) continue; n.sz.n = n.sz.text.length - 1; S(.05); await F(TXT()); LL(x.toFixed(1), TXT()); const d = Math.max(0, TXT().length * .045 - 1); S(d); x += d; if (!n.sz) continue; n.weiter(); n.weiter(); continue; } if (!n.sz) zeile = '';
  if (n.modus === 'panel') { const t = document.querySelector('#sheet h2')?.textContent; await F('BLATT ' + t); LL(x.toFixed(1), 'BLATT', t); K(0); continue; }
  const b = document.getElementById('tat'); if (!b.hidden && !tat) { tat = 1; S(.5); x += .5; LL(x.toFixed(1), '[' + b.textContent + ']'); await F('[' + b.textContent + ']'); if (b.classList.contains('halt')) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); else b.click(); } if (b.hidden) tat = 0;
}
LL('Ende', x.toFixed(1), 'Zeilen', saetze, 'fest', G.fest, n.modus);
