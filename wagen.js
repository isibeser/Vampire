if(window.FIGURFASSUNG!=='?v=26'&&location.search!=='?neu=26')location.replace(location.pathname+'?neu=26');
// Handel zwischen den Mächten: Gläser an Florentin Beer verkaufen (er fragt nach der Herkunft) und eigene Wagen über die Straßen schicken.
// Jede Straße gehört einer Macht. Wie sie zu dir steht, entscheidet, ob der Wagen ankommt. Stand: S.gf.wagen, S.gf.lug (offene Lügen)
window.baueWagen = function (A, G, H) {
  const { szene, ged, kamera, spaeter, wahl, weg, mk, pos } = H, { K, P, clamp } = A, S = () => A.S, O = () => A.ort, L = G.geflecht, { GF, MACHT, ALLE, zu, kraft, weiss, pakt, wen } = L, h = () => G.handel.h, M = m => GF().m[m], vam = () => G.brut.vam().filter(d => !d.wund);
  const beutel = () => `<div class="beutel"><b>${S().muenzen || 0}</b> Münzen</div>`, fertig = () => { K.zahn(4); A.hud(); A.speichern(); };

  // ---------- Gläser verkaufen ----------
  const WERT = { liebe: 130, schuld: 85, trauer: 75, angst: 60, zorn: 55 }, kaeufer = k => ALLE.find(m => MACHT[m].liebt === k);
  const wert = (k, x = 1) => Math.round(WERT[k] * h().blutF * (L.seite('gilde') > 0 ? 1.1 : L.seite('gilde') < 0 ? .8 : 1) * x), hat = () => { const g = G.stimmen.BS().glas; return Object.keys(WERT).filter(k => g[k] > 0); };
  function glaeser(t = '') {
    const g = G.stimmen.BS().glas, l = hat(), ST = G.stimmen.ST; if (!S().f.glasbeer) { S().f.glasbeer = 1; A.zu(); return szene([{ w: 'Florentin Beer', an: G.handel.r.keller, t: 'Zorn hat Bläschen. Angst wird nie warm. Ich prüfe jedes Glas.' }], () => glaeser()); }
    A.blatt(`<h2>Gläser verkaufen</h2>${beutel()}<p class="sub">${t || 'Beer hält jedes Glas gegen die Laterne.'}</p>` + (l.map(k => A.opt(k, `Ein Glas ${ST[k].n}<em>+${wert(k)}</em>`, `Du hast ${g[k]}. Es geht an ${wen(kaeufer(k))}.`)).join('') || '<p>Du hast kein volles Glas mehr.</p>') + A.opt('x', 'Zurück', '', 'quiet bleib'), k => { if (k === 'x') return G.handel.keller(); herkunft(k); });
  }
  function herkunft(k) {
    wahl('Florentin Beer', '„Und von wem ist das?“', [['„Aus dem Dorf. Von gestern.“', `Die Wahrheit. ${wert(k, 1.15)} Münzen. Die Gilde merkt sich das.`], ['„Ein Wanderer. Weit weg.“', `Gelogen. ${wert(k, 1.15)} Münzen. Irgendwann prüft es jemand.`], ['„Frag mich etwas anderes.“', `${wert(k, .6)} Münzen. Dafür bleibt es unter euch.`], ['Doch nicht', '', 'quiet']], i => {
      if (i > 2) return glaeser(); const s = S(), g = GF(), n = wert(k, i > 1 ? .6 : 1.15); G.stimmen.BS().glas[k]--; s.muenzen = (s.muenzen || 0) + n; h().verdient += n; h().blutF = clamp(h().blutF * .93, .5, 2); zu(kaeufer(k), 4); if (i === 0) { weiss('gilde', 10); weiss('mensch', 6); zu('gilde', 3); } if (i === 1) g.lug = (g.lug || 0) + 1; if (k === 'liebe') mk(-2);
      fertig(); glaeser(['Er schreibt den Namen auf. In Schönschrift.', 'Er nickt. Dann riecht er noch einmal daran.', 'Er zahlt weniger und lächelt mehr.'][i]); });
  }
  // Je mehr offene Lügen, desto eher öffnet jemand ein Glas
  function pruefen() {
    const g = GF(), n = g.lug || 0; if (!n) return []; if (Math.random() > n * .14) { if (Math.random() < .1) g.lug--; return []; }
    g.lug = 0; zu('gilde', -12 - 6 * n); weiss('gilde', 14); h().blutF *= .75; for (const w in h().f) h().f[w] = clamp(h().f[w] * .88, .45, 1.8); return [[9, 'Die Gilde hat ein Glas geprüft. Das Etikett log.']];
  }

  // ---------- Der eigene Wagen ----------
  // f: das Wievielfache zurückkommt, s: wie sicher die Straße ist, wenn ihr Herr dir gleichgültig ist
  const STR = {
    gilde: { wer: 'Gilde', n: 'Handelsstraße', auf: 'die Handelsstraße', f: 1.5, s: .78, los: 'Der Kutscher zählt die Räder. Dann zählt er das Geld.', nie: 'Dein Wagen ist weg. Der Zöllner zuckt mit den Schultern.' },
    orden: { wer: 'Orden', n: 'Salzstraße', auf: 'die Salzstraße', f: 1.9, s: .58, los: 'Der Kutscher bekreuzigt sich. Er meint nicht die Straße.', nie: 'Dein Wagen ist verbrannt. Die Asche riecht nach Weihrauch.' },
    rudel: { wer: 'Rudel', n: 'Moorweg', auf: 'den Moorweg', f: 2.5, s: .48, los: 'Der Kutscher bindet Glöckchen ab. Hier hört jemand zu.', nie: 'Dein Wagen liegt im Moor. Der Kutscher kam zu Fuß.' },
    hof: { wer: 'Aurels Hof', n: 'Hoher Pass', auf: 'den Hohen Pass', f: 3.1, s: .42, los: 'Der Kutscher dreht sich nicht um. Kluger Mann.', nie: 'Dein Wagen kam leer zurück. Auf dem Bock lag ein Hut.' }
  };
  const sicher = (m, mit) => clamp(STR[m].s + M(m).h / 140 + (pakt(m) ? .4 : 0) + (mit ? .22 : 0) - (m === 'gilde' && GF().plan.rudel === 'karren' ? .25 : 0), .05, .97), wort = x => x >= .86 ? 'Dort fasst ihn keiner an.' : x >= .64 ? 'Meistens kommt er an.' : x >= .4 ? 'Jeder zweite kommt an.' : '<b class="warn">Den siehst du kaum wieder.</b>';
  let einsatz = 60; const reihe = l => `<div class="nav" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([k, n, an]) => `<button data-k="${k}" class="${an ? 'an' : ''}">${n}</button>`).join('')}</div>`;
  function blatt(kopf) {
    const s = S(), w = GF().wagen, r = w && w.tag - s.tag; if (w) return A.blatt(kopf + `<p>Dein Wagen rollt über ${STR[w.m].auf}. ${r > 1 ? 'Noch zwei Nächte.' : 'Morgen Abend weißt du mehr.'}</p><p class="sub">${wort(sicher(w.m, w.mit))} Wer ihren Herrn beschenkt, beschenkt auch den Wagen.</p>` + A.opt('x', 'Weitergehen', '', 'quiet bleib'), k => G.handel.markt.tipp(k));
    A.blatt(kopf + `<p class="sub">In zwei Nächten kommt der Wagen zurück. Jede Straße gehört jemandem.</p>${reihe([['e60', 'Ware für 60', einsatz === 60], ['e150', 'Ware für 150', einsatz === 150]])}<div class="zwei strassen">` + Object.keys(STR).map(m => A.opt('w_' + m, `${STR[m].n}<em>+${Math.round(einsatz * STR[m].f)}</em>`, `${STR[m].wer}. ${wort(sicher(m))}`, '', (s.muenzen || 0) < einsatz)).join('') + '</div>' + A.opt('x', 'Weitergehen', '', 'quiet bleib'), k => { if (k[0] === 'e') { einsatz = +k.slice(1); return blatt(kopf); } if (k[1] === '_') return wache(k.slice(2)); G.handel.markt.tipp(k); });
  }
  function wache(m) { const l = vam().slice(0, 3); if (!l.length) return los(m, ''); wahl('Wer fährt mit?', wort(sicher(m, 1)).replace(/<[^>]+>/g, ''), [...l.map(d => [d.name, 'Sitzt neben dem Kutscher und lächelt nicht.']), ['Niemand', 'Nur der Kutscher.'], ['Doch nicht', '', 'quiet']], i => { if (i > l.length) return G.handel.markt.tipp('w'); los(m, l[i]?.name || ''); }); }
  let F = null;
  function los(m, mit) {
    const s = S(); s.muenzen -= einsatz; GF().wagen = { m, mit, v: einsatz, tag: s.tag + 2 }; zu(m, 1); A.speichern(); A.zu(); if (O().rid !== 'dorf') return A.hud();
    G.fest = true; A.stickAus(); const [x, z] = pos(13.3, 14.6), w = G.sippe.wagenBauen(x, z), leute = [-1, 1].map(q => O().person('bauer', q > 0 ? 2 : 5, x + q * .3, z + 2.4, { n: 'Fuhrmann', stumm: 1, ry: 0, tempo: 1.2, ziel: [x + q * .3, z + 60] })); F = { w, leute, t: 0 }; K.holz?.(w); K.stille(0);
    kamera({ p: () => [x - 1.7, 1.15, z - 3.2], z: () => [w.x + .2, 1.15, w.z + 1.2], f: 46, atem: .012 });
    spaeter(1.2, () => szene([ged(STR[m].los)], () => { const f = F; F = null; f.leute.forEach(weg); f.w.g.parent?.remove(f.w.g); f.w.licht.aus = true; A.lichtNeu(); kamera(); K.stille(1); G.fest = false; A.hud(); A.sag(mit ? `${mit} fährt mit. In zwei Nächten weißt du mehr.` : 'In zwei Nächten weißt du mehr.', 3.5); }));
  }
  // Am Abend, an dem er zurück sein müsste
  function ankunft() {
    const s = S(), g = GF(), w = g.wagen; if (!w || s.tag < w.tag) return []; g.wagen = null; const d = w.mit && G.brut.vam().find(q => q.name === w.mit), gut = Math.random() < sicher(w.m, d), geld = n => { s.muenzen = (s.muenzen || 0) + n; h().verdient += n; };
    if (gut) { const n = Math.round(w.v * STR[w.m].f); geld(n); zu(w.m, 3); kraft('gilde', 1); if (d) G.brut.treu(d, 3); return [[12, `Dein Wagen ist zurück. ${n} Münzen.`]]; }
    kraft(w.m, 4); if (!d) return [[12, STR[w.m].nie]]; geld(Math.round(w.v * .6)); d.wund = 2; kraft(w.m, -9); return [[12, `${d.name} bringt nur den halben Wagen heim. Und eine Wunde.`]];
  }
  L.mehr.push(ankunft, pruefen);
  { const a = G.schritt; G.schritt = dt => { a(dt); if (!F) return; const w = F.w, v = 1.2 * dt; F.t += dt; w.z += v; w.g.position.z = w.z; w.g.rotation.z = Math.sin(F.t * 5) * .008; w.raeder.forEach(r => { r.rotation.x += v / .5; }); w.licht.z = w.z; }; }
  G.wagen = { glaeser, hat, blatt, wache, los, ankunft, pruefen, sicher, STR };
};
