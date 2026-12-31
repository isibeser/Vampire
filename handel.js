if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Handel: Münzen, Nachtmarkt, Mine, Bluthändler. Und der Kreislauf: Silber macht reich und bewaffnet die Menschen.
window.baueHandel = function (A, G, H) {
  const { szene, KAS, ged, kasimir, spaeter, pos, mk } = H, { K, P, THREE, clamp, rnd, pick, dist, wd } = A, S = () => A.S, O = () => A.ort, B = () => A.B;
  // ---------- Zahlen ----------
  // Ware: [Name, Verkaufspreis, wie stark ein Stück den Preis drückt]. Kaufen kostet das 1,6-Fache.
  const WARE = { gold: ['Gold', 60, .06], silber: ['Silber', 40, .05], eisen: ['Eisen', 8, .03], stein: ['Stein', 4, .03], knochen: ['Knochen', 5, .03] }, AUF = 1.6, FERN = .6;
  const ERSATZ = { stein: 8, eisen: 16, knochen: 10 }, STOLLEN = [0, 2, 4, 6], STPREIS = [0, 0, 200, 450], TRIBUT = { kraehenfels: 10, moorwacht: 20, hohenfahl: 30 }, LOHN = [12, 8, 6, 4], PHIOLE = 90, FEST = 60, MARKT = 10;
  // Silber bei den Menschen: ab wann, was man sieht, was es heißt
  const STUFE = [0, 5, 12, 20, 30], HEISST = ['kaum genug für einen Löffel', 'silberne Löffel über den Türen', 'genug für Bolzen', 'genug für Netze', 'genug für eine Glocke'], HART = [1, 1.05, 1.12, 1.2, 1.3];
  const VORHER = ['', 'Sie hängen Löffel über die Türen. Silberne. Hübsch, und schlecht für dich.', 'Hörst du das Hämmern? Ab morgen Nacht tragen die Wachen Silberbolzen.', 'Netze mit Silberfäden. Ab morgen Nacht wird im Dorf niemand mehr zu Nebel oder Fledermaus.', 'Sie gießen eine Glocke aus Silber. Wenn sie in der Schlacht läutet, schweigt deine Magie.'], JETZT = ['', 'Im Dorf hängt Silber über den Türen.', 'Die Wachen tragen jetzt Silberbolzen.', 'Silbernetze hängen über dem Dorf.', 'Die Silberglocke ist fertig.'];
  const VOR = { f: {}, vorrat: 0, stufe: 0, st: 1, goldRest: 0, blei: 0, bleiBis: 0, blutF: 1, durst: 0, eigen: -9, fest: -9, dieb: -9, wein: 0, abend: null, schl: 0, verdient: 0 };
  // Jeder Wert hat eine Vorgabe, damit alte Stände weiterlaufen
  const h = () => { const s = S(); for (const k of ['muenzen', 'gold', 'silber']) if (!(s[k] >= 0)) s[k] = 0; const q = s.handel = s.handel || {}; for (const k in VOR) if (q[k] === undefined) q[k] = k === 'f' ? {} : VOR[k]; for (const w in WARE) if (!(q.f[w] > 0)) q.f[w] = 1; return q; };
  const stufe = v => STUFE.reduce((a, n, i) => v >= n ? i : a, 0), offen = () => { const s = S(); return !s.mensch && s.q >= MARKT && G.lehre.frei('markt'); }, mz = n => n + (n === 1 ? ' Münze' : ' Münzen');

  // ---------- Preise ----------
  const preis = w => Math.max(1, Math.round(WARE[w][1] * h().f[w])), kaufpreis = w => Math.max(2, Math.round(WARE[w][1] * h().f[w] * AUF));
  // Jedes Stück drückt oder hebt den Preis des nächsten
  function summe(w, n, kauf) { let f = h().f[w], g = 0; for (let i = 0; i < n; i++) { g += Math.max(1, Math.round(WARE[w][1] * f * (kauf ? AUF : 1))); f = clamp(f * (kauf ? 1 + WARE[w][2] : 1 - WARE[w][2]), .4, 1.9); } return [g, f]; }
  const lage = w => { const f = h().f[w]; return f > 1.12 ? '<i class="hoch">steht hoch</i>' : f < .88 ? '<i class="tief">steht niedrig</i>' : ''; };
  // art: 'dorf' (voller Preis, Silber bleibt im Tal), 'blei' (gestreckt), 'fern' (weniger Geld, keine Folgen)
  function verkaufe(w, n, art = 'dorf') {
    const s = S(), q = h(); n = Math.min(n, s[w]); if (w === 'silber' && art === 'blei') n = Math.min(n, 5); if (!(n > 0)) return null; let [g, f] = summe(w, n); if (art === 'fern') g = Math.round(g * FERN); else q.f[w] = f;
    s[w] -= n; s.muenzen += g; q.verdient += g; const e = { g, n, vor: stufe(q.vorrat) }; if (w === 'gold') A.verdacht(-n);
    if (w === 'silber' && art === 'dorf') q.vorrat += n; if (art === 'blei') { q.blei++; if (q.blei > 2) { q.blei = 0; q.bleiBis = s.tag + 4; q.vorrat += n; A.verdacht(22); e.ertappt = 1; } }
    e.nach = stufe(q.vorrat); return e; }
  function kaufe(w, n) { const s = S(), q = h(); if (w === 'silber') n = Math.min(n, q.vorrat); if (!(n > 0)) return null; const [g, f] = summe(w, n, 1); if (s.muenzen < g) return null; s.muenzen -= g; s[w] += n; q.f[w] = f; if (w === 'silber') q.vorrat -= n; return { g, n }; }
  const leistbar = w => { let n = 0; const m = w === 'silber' ? h().vorrat : 99; while (n < m && summe(w, n + 1, 1)[0] <= S().muenzen) n++; return n; };

  // ---------- Bauen: fehlende Steine, Eisen und Knochen darf man mit Münzen ausgleichen ----------
  G.fehlt = k => { h(); let g = 0; for (const a in k) { const d = k[a] - S()[a]; if (d > 0) { if (!ERSATZ[a]) return null; g += d * ERSATZ[a]; } } return g > 0 && S().muenzen >= g && offen() ? g : null; };
  G.gleicheAus = k => { const g = G.fehlt(k); if (!g) return; const s = S(); s.muenzen -= g; for (const a in k) s[a] = Math.max(s[a], k[a]); };

  // ---------- Jeden Abend: Einkommen, Preise, Folgen ----------
  function abend() {
    const s = S(); if (!offen()) return; const q = h(), z = [], da = r => s.diener.filter(d => d.rolle === r && !(d.zug === 'faul' && s.tag % 2)), hd = da('haendler'), er = s.f.minenfund ? da('erz').slice(0, STOLLEN[q.st]) : [];
    let m = 0; hd.forEach((d, i) => { m += LOHN[Math.min(i, 3)] + (d.zug === 'fleiss' ? 4 : 0); }); for (const k in s.burgen) m += TRIBUT[k] || 0; s.muenzen += m; q.verdient += m; if (m) z.push(`Kasse: +${mz(m)}`);
    if (er.length) { const auf = s.diener.some(d => d.rolle === 'aufseher') ? 2 : 1, si = er.length * 2 * auf + er.filter(d => d.zug === 'stark').length; q.goldRest += er.length * auf / 2; const go = Math.floor(q.goldRest); q.goldRest -= go; s.silber += si; s.gold += go; z.push(`Mine: +${si} Silber${go ? `, +${go} Gold` : ''}`); }
    for (const w in WARE) q.f[w] = clamp(q.f[w] + (1 - q.f[w]) * .35 + rnd(-.08, .08), .45, 1.8); if (s.stat.schlachten > q.schl) q.f.eisen = Math.max(q.f.eisen, 1.5); q.schl = s.stat.schlachten || 0; q.blutF = clamp(q.blutF + (1 - q.blutF) * .4, .8, 2);
    if (s.tag % 3 === 0 && q.vorrat > 0) q.vorrat--; if (s.tag % 4 === 0 && q.blei > 0) q.blei--; const n = stufe(q.vorrat), alt = q.stufe; q.stufe = n; let t = '', dur = q.durst > 0; if (dur) { q.durst--; A.blut(-30); }
    if (n > alt) t = JETZT[n]; else if (n < alt) t = 'Im Dorf wird das Silber knapp. Gut für dich.'; else if (dur) t = 'Der schwarze Jahrgang macht durstig.'; else { const w = ['gold', 'silber', 'eisen'].sort((a, b) => q.f[b] - q.f[a])[0]; t = !s.f.markt1 ? 'In Rabenfurt ist heute Nachtmarkt.' : q.f[w] > 1.12 ? `${WARE[w][0]} steht hoch: ${mz(preis(w))}.` : ''; }
    if (t) z.push(t); q.abend = z.length ? z.slice(0, 3) : null; if (q.abend) spaeter(3.4, zeigen);
  }
  G.abendText = () => { if (!offen()) return ''; const q = h(), z = q.abend; q.abend = null; return z ? `<p><b>Der Abend:</b> ${z.map(t => t.replace(/\.$/, '')).join('. ')}.</p>` : ''; };
  let karteT = 0; const el = document.createElement('div'); el.id = 'abend'; document.getElementById('hud').append(el);
  function zeigen() { if (!S() || S().phase !== 'nacht') return; const q = h(); if (!q.abend) return; if (A.sz || G.fest || G.kam || B().schlacht || +document.getElementById('erz').style.opacity) return spaeter(3, zeigen); el.innerHTML = q.abend.map(t => `<div>${t}</div>`).join(''); q.abend = null; el.classList.add('an'); karteT = 6.5; K.zahn(3); }

  // ---------- Der Marktstand ----------
  let menge = 1, seite = 'v', silberAn = false; const zahl = n => menge === 0 ? n : Math.min(menge, n);
  const beutel = () => { const s = S(); return `<div class="beutel"><b>${s.muenzen}</b> Münzen<span>${s.gold} Gold</span><span>${s.silber} Silber</span></div>`; }, reihe = l => `<div class="nav" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([k, n, an]) => `<button data-k="${k}" class="${an ? 'an' : ''}">${n}</button>`).join('')}</div>`, mengen = () => reihe([['m1', '1 Stück', menge === 1], ['m5', '5 Stück', menge === 5], ['m0', seite === 'k' && !silberAn ? 'So viel es geht' : 'Alles', menge === 0]]);
  const mass = v => { const n = stufe(v); return `<div class="mass" role="img" aria-label="Silber im Dorf">${[1, 2, 3, 4].map(i => `<i class="${n >= i ? 'an' : ''}"></i>`).join('')}</div><p class="sub">Silber im Dorf: ${HEISST[n]}.</p>`; };
  const zurueck = f => f && f[0] === 'm' ? (menge = +f.slice(1), true) : false, fertig = () => { K.zahn(4); A.hud(); A.speichern(); };
  function markt(t = '') {
    silberAn = false; const s = S(), q = h(), opt = A.opt, wa = G.wagen && G.geflecht.offen(); if (!wa && seite === 'w') seite = 'v'; let x = `<h2>Nachtmarkt</h2>${beutel()}${t ? `<p class="sub">${t}</p>` : ''}${reihe([['v', 'Verkaufen', seite === 'v'], ['k', 'Kaufen', seite === 'k'], ...(wa ? [['w', 'Wagen', seite === 'w']] : [])])}`; if (seite === 'w') return G.wagen.blatt(x); x += mengen();
    if (seite === 'v') { const l = Object.keys(WARE).filter(w => s[w] > 0); x += l.map(w => { const n = zahl(s[w]), g = summe(w, n)[0]; return opt('v_' + w, `${n} ${WARE[w][0]}<em>${w === 'silber' ? 'bis ' : '+'}${g}</em>`, `${mz(preis(w))} das Stück. Du hast ${s[w]}. ${lage(w)}`, w === 'silber' ? 'silber' : ''); }).join('') || '<p>Du hast nichts zu verkaufen. Diener bringen dir Eisen, Gold und Silber aus der Mine.</p>'; }
    else { x += ['stein', 'eisen', 'knochen'].map(w => { const n = menge || Math.max(1, leistbar(w)), g = summe(w, n, 1)[0]; return opt('k_' + w, `${n} ${WARE[w][0]}<em>${g}</em>`, `Du hast ${s[w]}. ${lage(w)}`, '', s.muenzen < g); }).join(''); const ph = Math.round(PHIOLE * (q.f.phiole || 1)); x += opt('phiole', `Phiole<em>${ph}</em>`, 'Rettet dich einmal, wenn du fällst.', '', s.muenzen < ph); if (q.vorrat > 0) { const n = Math.min(menge || Math.max(1, leistbar('silber')), q.vorrat), g = summe('silber', n, 1)[0]; x += opt('k_silber', `${n} Silber zurückkaufen<em>${g}</em>`, `Dann fehlt es der Schmiede. Dort liegt ${HEISST[stufe(q.vorrat)]}.`, 'silber', s.muenzen < g); } x += opt('fest', `Dem Dorf ein Fest stiften<em>${FEST}</em>`, q.fest === s.tag ? 'Heute wird schon gefeiert.' : 'Wer satt ist, sucht keine Vampire. Der Verdacht sinkt.', '', s.muenzen < FEST || q.fest === s.tag); }
    A.blatt(x + opt('x', 'Weitergehen', '', 'quiet bleib'), markt.tipp);
  }
  markt.tipp = k => {
      const s = S(), q = h(); if (k === 'x') return A.zu(); if (k === 'v' || k === 'k' || k === 'w') { seite = k; return markt(); } if (zurueck(k)) return markt(); if (k === 'v_silber') return silberBlatt();
      if (k[1] === '_') { const w = k.slice(2), r = k[0] === 'v' ? verkaufe(w, zahl(s[w])) : kaufe(w, menge || Math.max(1, leistbar(w))); if (!r) return K.falsch(); fertig(); return markt(); }
      if (k === 'phiole') { s.muenzen -= Math.round(PHIOLE * (q.f.phiole || 1)); q.f.phiole = Math.min(2, (q.f.phiole || 1) * 1.25); s.phiolen++; } if (k === 'fest') { s.muenzen -= FEST; q.fest = s.tag; A.verdacht(-15); mk(2); } fertig(); markt();
  };
  // Silber ist eine Entscheidung: wohin damit?
  function silberBlatt() {
    silberAn = true; const s = S(), q = h(), opt = A.opt, n = zahl(s.silber), g = summe('silber', n)[0], nb = Math.min(n, 5), gb = summe('silber', nb)[0], a = stufe(q.vorrat), b = stufe(q.vorrat + n); if (!n) return markt();
    A.blatt(`<h2>Wohin mit dem Silber?</h2>${beutel()}${mass(q.vorrat)}${mengen()}` + opt('dorf', `${n} an die Schmiede<em>+${g}</em>`, b > a ? `<b class="warn">Danach haben sie ${HEISST[b]}.</b>` : 'Das meiste Geld. Aber sie machen Waffen daraus.', 'red') + opt('blei', `${nb} mit Blei gestreckt<em>+${gb}</em>`, q.bleiBis > s.tag ? 'Sie prüfen jetzt jeden Barren.' : q.blei > 1 ? '<b class="warn">Zweimal ging es gut. Diesmal merken sie es.</b>' : 'Solche Bolzen brechen. Zweimal geht das gut.', '', q.bleiBis > s.tag) + opt('fern', `${n} über die Berge<em>+${Math.round(g * FERN)}</em>`, 'Weniger Geld. Kein Barren bleibt im Tal.') + opt('z', 'Zurück', '', 'quiet'), k => {
      if (k === 'z') return markt(); if (zurueck(k)) return silberBlatt(); const r = verkaufe('silber', n, k); if (!r) return K.falsch(); fertig();
      if (r.ertappt) { A.zu(); K.falsch(); return spaeter(.3, () => kasimir('Blei! Sie haben hineingebissen. Und jetzt fragen alle, von wem es kam.')); }
      if (r.nach > r.vor) { A.zu(); A.neuLaden(); return spaeter(.4, () => { K.clank(schmied()); kasimir(VORHER[r.nach]); }); } s.silber ? silberBlatt() : markt(); });
  }

  // ---------- Florentin Beer, Weinhändler ----------
  const ERINNERT = ['ein Sommer, ein Hund und eine offene Tür.', 'der Geruch von nassem Heu und jemand, der lacht.', 'ein Lied ohne Worte, und warme Hände.', 'eine Treppe, vor der ein Kind keine Angst mehr hat.'], blutmond = () => S().blutmond === S().tag, bp = n => Math.round(n * h().blutF * (blutmond() ? 1.4 : 1));
  const WEIN = { schlacht: ['Schlachtblut', 10, 15, '15 Blut, vom Metzger. Löscht andere Blutwirkungen.'], land: ['Landwein', 30, 35, '35 Blut, von armen Leuten.'], name: ['Flasche mit Namen', 80, 50, '50 Blut und eine Erinnerung.'], schwarz: ['Schwarzer Jahrgang', 200, 999, 'Ganz voll. Danach drei Abende Durst.'] };
  function trinke(k) { const s = S(), q = h(), w = WEIN[k], g = bp(w[1]); if (s.muenzen < g) return null; s.muenzen -= g; q.blutF = Math.min(2, q.blutF * 1.08); A.blut(w[2]); K.schluck?.(); let t = ''; if (k === 'schlacht') s.wirk = ''; if (k === 'schwarz') q.durst = 3;
    if (k === 'land' || k === 'name') { const l = s.neu.filter(l => l.lebt), o = l.length ? pick(l) : null; q.wein++; if (o && (k === 'name' || q.wein % 3 === 0)) o.schwach = 2; if (k === 'name') { s.geheim++; t = `Du schmeckst ${o ? o.name : 'jemanden aus Moorbach'}: ${pick(ERINNERT)}`; } else if (q.wein % 3 === 0) t = 'Im Dorf tragen einige jetzt Verbände am Arm.'; } return { g, t }; }
  function keller(t = '') { const s = S(), q = h(), opt = A.opt, zu = 3 - (s.tag - q.eigen); A.blatt(`<h2>Florentin Beer</h2>${beutel()}<p class="sub">${t || (blutmond() ? 'Blutmond. Heute zahlen alle mehr.' : 'Wer hier trinkt, beißt niemanden. Er bezahlt nur.')} Dein Blut: ${Math.round(s.blut)} von ${s.maxBlut}.</p>` + Object.entries(WEIN).map(([k, w]) => opt(k, `${w[0]}<em>${bp(w[1])}</em>`, w[3], k === 'schwarz' ? 'red' : '', s.muenzen < bp(w[1]) || s.blut >= s.maxBlut)).join('') + (G.wagen && G.geflecht.offen() && G.wagen.hat().length ? opt('glas', 'Gläser verkaufen', 'Zorn, Angst, Trauer, Liebe, Schuld. Er fragt, von wem.') : '') + opt('eigen', 'Dein eigenes Blut verkaufen<em>+150</em>', zu > 0 ? `Beer wartet noch ${zu} ${zu > 1 ? 'Nächte' : 'Nacht'}.` : 'Kostet 45 Blut. Es macht Menschen süchtig.', '', zu > 0 || s.blut < 50) + opt('x', 'Weitergehen', '', 'quiet bleib'), k => { if (k === 'x') return A.zu(); if (k === 'glas') return G.wagen.glaeser(); if (k === 'eigen') { eigen(); fertig(); return keller('Er hält das Glas gegen das Licht und lächelt.'); } const r = trinke(k); if (!r) return K.falsch(); fertig(); keller(r.t); }); }
  function eigen() { const s = S(), q = h(); A.blut(-45); s.muenzen += 150; q.verdient += 150; q.eigen = s.tag; A.verdacht(6); mk(-3); }

  // ---------- Die Mine und die Kasse im Burgmenü ----------
  G.rolleDa = r => r === 'erz' ? !!S().f.minenfund : r === 'haendler' ? offen() : true;
  G.kasse = () => { const s = S(); if (!offen()) return ''; const q = h(), n = q.st, er = s.diener.filter(d => d.rolle === 'erz').length; return beutel() + (s.f.minenfund ? `<p class="sub">In den Stollen graben ${Math.min(er, STOLLEN[n])} von ${STOLLEN[n]} Dienern nach Gold und Silber.${er > STOLLEN[n] ? ' <b>Mehr passen nicht hinein.</b>' : ''} Silber im Dorf: ${HEISST[stufe(q.vorrat)]}.</p>` + (n < 3 ? A.opt('stollen', `Stollen ausbauen<em>${STPREIS[n + 1]}</em>`, `Platz für ${STOLLEN[n + 1]} Diener statt ${STOLLEN[n]}.`, '', s.muenzen < STPREIS[n + 1]) : '') : '<p class="sub">Nachts ist Markt in Rabenfurt.</p>'); };
  G.kasseTipp = k => { if (k !== 'stollen') return false; const s = S(), q = h(), p = STPREIS[q.st + 1]; if (q.st < 3 && s.muenzen >= p) { s.muenzen -= p; q.st++; K.dig(); K.holz(); A.speichern(); } A.menue('burg'); return true; };
  G.vorrat = () => { if (!offen()) return []; const s = S(); h(); const nah = ['dorf', 'hof', 'halle', 'schmiede'].includes(O().rid); return [['Münzen', s.muenzen, 1], ['Gold', s.gold, nah && s.gold], ['Silber', s.silber, nah && s.silber]]; };
  { const a = G.aufgaben; G.aufgaben = n => { const l = a(n); if (offen()) l.splice(1, 0, ['Der Nachtmarkt', S().f.markt1 ? `${mz(S().muenzen ?? 0)} im Beutel. Silber im Dorf: ${HEISST[stufe(h().vorrat)]}.` : 'Nachts stehen zwei Stände auf dem Dorfplatz von Rabenfurt.', S().f.markt1]); return l; }; }

  // ---------- Der Dorfplatz bei Nacht ----------
  const r = { staende: [], wache: [], hammer: 0, glocke: 0 }, HOLZ = 0x3b2a1f, SILBER = 0xd4e2ea, WEG = [[[21, 6], [13, 6], [8, 6], [8, 12], [13, 12], [21, 12]], [[21, 17], [21, 10], [13, 7], [6, 10], [6, 17], [13, 17]], [[4, 10], [10, 10], [16, 7], [22, 10], [16, 17], [10, 17]]];
  const schmied = () => { const [x, z] = pos(4, 8); return { x, z }; };
  function stand_(i, j, seite, tuch, waren) { const [x, z] = pos(i, j), q = O().mesh(b => { b.k(3).box(0x4e3a28, 0, .9, 0, 3, .12, 1.2).box(0x35281d, 0, .45, .5, 2.9, .8, .06).k(0).box(tuch, 0, 2.5, .1, 3.5, .08, 1.9, .2).k(3); for (const a of [-1.4, 1.4]) for (const c of [-.55, .55]) b.box(HOLZ, a, 1.25, c, .11, 2.5, .11); waren(b); }, x, 0, z); q.rotation.y = seite * Math.PI / 2; q.castShadow = true; r.staende.push({ x, z }); O().lampe(x + seite * .7, 2.1, z, 0xffa850, 11, 9); O().glut(x + seite * .5, 2.05, z - 1.1, 0xffb050, .8, .8); return [x, z]; }
  function platz() {
    const s = S(), q = h(), { cyl, SPH } = A.W.bauzeug; r.staende = []; r.wache = []; const v = stufe(q.vorrat); if (v) zeichen(v, cyl, SPH); if (!A.nacht()) return;
    const [hx, hz] = stand_(11, 13, 1, 0x2f5a5a, b => { b.k(8); for (let i = 0; i < 4; i++) b.box(i % 2 ? 0xd9a83a : 0xc9d3d8, -1.1 + i * .32, 1.02, .2, .26, .1, .14); b.k(3).box(0x5a4028, .6, 1.12, -.1, .6, .34, .5).k(8).add(cyl(.02, .02, 6), 0x9a8448, 1.15, 1.3, .1, 0, 0, 0, 1, .7, 1).box(0x9a8448, 1.15, 1.64, .1, .62, .03, .03); for (const a of [-.28, .28]) b.add(cyl(.12, .06, 9), 0x9a8448, 1.15 + a, 1.4, .1, 0, 0, 0, 1, .05, 1); });
    const [bx, bz] = stand_(16, 13, -1, 0x5a1420, b => { b.k(8); for (let i = 0; i < 9; i++) { const x = -1.2 + i * .3, z = i % 2 ? .1 : -.2; b.add(cyl(.07, .08, 8), i % 4 === 3 ? 0x140408 : 0x6a0c18, x, 1.13, z, 0, 0, 0, 1, .34, 1).add(cyl(.025, .04, 6), 0x20120e, x, 1.38, z, 0, 0, 0, 1, .18, 1); } });
    for (const [n, x, z, d, typ, i, w] of [['Hedda Pfennig', hx, hz, 1, 'w', 5, 'markt'], ['Florentin Beer', bx, bz, -1, 'm', 3, 'keller']]) { const e = O().person(typ, i, x - d * 1.15, z, { n, haendler: w, fest: 1, fest_: 1 }); e.ry = d * Math.PI / 2; e.blick = P; r[w] = e; const st = G.stelle(0, 0, n + (w === 'markt' ? ', Markt' : ', Wein'), () => hin(w), { rid: 'dorf', w: 2.6 }); st.x = x + d * 1.1; st.z = z; }
    // Eine Schnur mit Laternen zeigt schon von weitem, wo der Markt ist
    O().mesh(b => { b.k(3); const n = 8, a = hx + .4, c = bx - .4; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, y = t => 3.7 - Math.sin(t * Math.PI) * .7, x0 = a + (c - a) * t0, x1 = a + (c - a) * t1; b.box(0x1a1410, (x0 + x1) / 2, (y(t0) + y(t1)) / 2, hz, Math.hypot(x1 - x0, y(t1) - y(t0)) + .05, .03, .03, 0, 0, Math.atan2(y(t1) - y(t0), x1 - x0)); } for (const x of [a, c]) b.box(HOLZ, x, 1.85, hz, .12, 3.7, .12); }, 0, 0, 0); for (let i = 1; i < 8; i += 2) { const t = i / 8, x = hx + .4 + (bx - hx - .8) * t, y = 3.45 - Math.sin(t * Math.PI) * .7; O().mesh(b => b.k(8).add(cyl(.11, .09, 6), 0xffc46a, 0, 0, 0, 0, 0, 0, 1, .28, 1), x, y, hz); O().glut(x, y, hz, i % 4 === 1 ? 0xffb050 : 0xff7a50, 1.0, .65); }
    // Ab Bolzen: zusätzliche Wachen mit Armbrust
    for (let i = 0; i < clamp(q.stufe - 1, 0, 3); i++) { const w = WEG[i], e = O().person('jaeger', i, ...pos(...w[0]), { n: 'Wache', silber: 1, fest: 1, fest_: 1, stumm: 1, tempo: 1.5, wi: 0, sieht: 0, cd: 2 }); r.wache.push(e); }
    if (!s.f.markt0) { s.f.markt0 = 1; spaeter(1.6, () => { if (O().rid === 'dorf' && !A.sz && !G.fest && karteT <= 0) kasimir('Licht auf dem Dorfplatz, mitten in der Nacht. Ein Markt für Leute, die nicht schlafen.'); }); }
  }
  // Was die Menschen mit dem Silber tun, sieht man sofort. Wirken tut es erst am nächsten Abend.
  function zeichen(v, cyl, SPH) {
    for (const d of O().tu || []) if (d.zu !== 'heim' && d.dx != null && !['friedhof', 'wald'].includes(d.zu)) { const x = d.x - d.dx * .28, z = d.z - d.dz * .28, m = O().mesh(b => b.k(8).add(SPH, SILBER, 0, .16, 0, 0, 0, 0, .08, .11, .03).box(SILBER, 0, -.08, 0, .035, .34, .025), x, 2.62, z); m.rotation.y = Math.atan2(-d.dx, -d.dz); O().glut(x, 2.75, z, 0xdff2ff, .5, .4); }
    if (v > 1) { const e = schmied(); r.feuer = O().glut(e.x, 1.6, e.z, 0xff7a20, 2.6, .7); O().lampe(e.x + .8, 1.6, e.z, 0xff7a20, 16, 11); O().mesh(b => { b.k(3).box(0x4e3a28, 0, .4, 0, .7, .7, 1.1).k(8); for (let i = 0; i < 7; i++) b.box(SILBER, -.2 + (i % 3) * .2, .95 + (i % 2) * .05, -.35 + i * .11, .03, .6, .03, .2 - i * .06, 0, .1); }, e.x + .4, 0, e.z + 2.3); }
    if (v > 2) { const [x, z] = pos(15.6, 7.4); O().mesh(b => { b.k(3); for (const a of [-1.5, 1.5]) b.box(HOLZ, a, 1.3, 0, .13, 2.6, .13); b.box(HOLZ, 0, 2.55, 0, 3.2, .1, .1).k(8); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.box(SILBER, -1.3 + i * .32, 1.45, s * .02, .02, 2.3, .02, 0, 0, s * .32); }, x, 0, z); O().glut(x, 1.6, z, 0xcfeaff, 2.2, .22); }
    if (v > 3) { const [x, z] = pos(10.4, 7.6); O().mesh(b => { b.k(3); for (const a of [-1.1, 1.1]) b.box(HOLZ, a, 1.5, 0, .2, 3, .2); b.box(HOLZ, 0, 3, 0, 2.7, .2, .24).k(8).add(cyl(.32, .72, 16), SILBER, 0, 1.95, 0, 0, 0, 0, 1, 1.1, 1).add(SPH, SILBER, 0, 2.5, 0, 0, 0, 0, .32, .22, .32).add(cyl(.76, .76, 16), SILBER, 0, 1.38, 0, 0, 0, 0, 1, .1, 1).add(SPH, 0x55606a, 0, 1.26, 0, 0, 0, 0, .13); }, x, 0, z).castShadow = true; O().glut(x, 1.9, z, 0xdff2ff, 3, .3); }
  }
  function hin(w) { const s = S(), e = r[w]; menge = 1; h(); if (w === 'markt') { if (s.f.markt1) return markt(); s.f.markt1 = 1; s.muenzen += 20; return szene([{ w: 'Hedda', an: e, t: 'Nachts frage ich nicht, woher etwas kommt. Nur, was es wiegt.' }, KAS('Merk dir eins: Gold macht sie satt. Silber macht sie mutig.')], () => markt('In deinem Mantel stecken noch 20 Münzen.')); }
    if (s.f.beer1) return keller(); s.f.beer1 = 1; szene([{ w: 'Florentin Beer', an: e, t: 'Guten Abend. Rot, trocken, und niemand muss schreien.' }, ged('Auf keiner Flasche ist eine Traube.')], () => keller()); }
  // In der Schmiede liegt das Silber der Menschen. Einmal je Nacht kann man es holen.
  function lager() { const q = h(); if (q.vorrat < 1) return; const [x, z] = pos(5, 2.9); O().mesh(b => { b.k(3).box(0x4e3a28, 0, .3, 0, .9, .6, .6).k(8); for (let i = 0; i < Math.min(9, q.vorrat); i++) b.box(SILBER, -.26 + (i % 3) * .26, .66 + (i / 3 | 0) * .1, 0, .22, .09, .42); }, x, 0, z); O().glut(x, .8, z, 0xdff2ff, 1.1, .3); G.stelle(5, 2.9, 'Silber stehlen', o => { const n = stiehl(); if (!n) return A.sag('Heute Nacht wäre das ein zweites Mal. Das merkt sogar das Dorf.', 3); o.weg = n.leer; A.sag(`${n.n} Barren weniger für ihre Waffen. ${n.b} davon behältst du.`, 4); fertig(); A.neuLaden(); }, { rid: 'schmiede', w: 1.7 }); }
  function stiehl() { const s = S(), q = h(); if (q.dieb === s.tag || q.vorrat < 1) return null; q.dieb = s.tag; const n = Math.min(6, q.vorrat), b = Math.ceil(n / 3); q.vorrat -= n; s.silber += b; A.verdacht(8); A.untat(12); K.clank(P); return { n, b, leer: q.vorrat < 1 }; }

  // ---------- Silber im Kampf ----------
  G.netze = () => offen() && h().stufe > 2; G.zauberSperre = k => { if (k === 'nebel' && G.netze() && O().id === 'welt' && O().rid === 'dorf') { K.falsch(); A.sag('Silbernetze über dem Dorf. Hier wirst du nicht zu Nebel.', 3); return true; } return false; };
  // Wer die Burg angreift, bringt mit, was dein Silber hergibt. Danach sind die Bolzen verschossen.
  G.silberHeer = o => { if (!offen()) return o; const q = h(), n = q.stufe; if (!n) return o; const mix = [...o.mix]; if (n > 2) mix[0] = 'jaeger'; if (n > 3) mix[3] = 'jaeger'; r.glocke = 22; const f = o.danach; return { ...o, mix, dmg: HART[n], glocke: n > 3, danach: g => { const q = h(); q.vorrat = Math.max(0, q.vorrat - 8); q.stufe = Math.min(q.stufe, stufe(q.vorrat)); f(g); } }; };
  function wachen(dt) {
    const s = S(), frei = !A.sz && !G.fest && P.nebel <= 0, frieden = r.staende.some(q => dist(q, P) < 5.5); for (const e of r.wache) { e.cd -= dt; const d = dist(e, P), sicht = frei && !frieden && s.verdacht > 35 && d < 10 && O().freiSicht(e, P, true) && (e.sieht > 0 || Math.cos(wd(Math.atan2(P.x - e.x, P.z - e.z), e.ry)) > .1);
      if (!sicht) { e.sieht = Math.max(0, e.sieht - dt * 1.5); if (!e.sieht) e.blick = null; if (!e.ziel && !e.sieht) { const w = WEG[r.wache.indexOf(e)]; e.wi = (e.wi + 1) % w.length; e.ziel = pos(...w[e.wi]); e.frist = 26; } continue; }
      e.ziel = null; e.blick = P; if (!e.sieht) { K.warn(e); if (!s.f.bolzen1) { s.f.bolzen1 = 1; A.sag('Silberbolzen! Weich aus oder verschwinde.', 3.5); } } if (e.cd > 0) { e.sieht = Math.max(e.sieht, .1); continue; } const vor = e.sieht; e.sieht += dt; if (vor < .7 && e.sieht >= .7) { K.blink?.(e); A.fx.stern(e); } if (e.sieht > 1.15) { e.sieht = .1; e.cd = 4.5; K.schuss(e); A.fx.funken?.(e.x, 1.4, e.z, 3, 'gold'); A.schmerz(8 * HART[h().stufe], e); } }
  }
  function schritt(dt) {
    if (karteT > 0 && (karteT -= dt) <= 0) el.classList.remove('an'); if (!S() || S().mensch) return; const sl = B()?.schlacht; if (sl) { if (sl.o.glocke && !sl.ende && (r.glocke -= dt) <= 0) { r.glocke = 38; P.zCd = 10; K.bell(2); A.blitz(.5); A.banner('Die Silberglocke', 'Zehn Sekunden lang keine Zauber'); } return; }
    if (O().id !== 'welt' || O().rid !== 'dorf') return; for (const q of r.staende) { const dx = P.x - q.x, dz = P.z - q.z; if (Math.abs(dx) < 1.05 && Math.abs(dz) < 1.9 && !(P.hoch > 0)) { if (1.05 - Math.abs(dx) < 1.9 - Math.abs(dz)) P.x = q.x + 1.05 * (Math.sign(dx) || 1); else P.z = q.z + 1.9 * (Math.sign(dz) || 1); } }
    if (r.wache.length) wachen(dt); if (stufe(h().vorrat) > 1 && A.nacht() && (r.hammer -= dt) <= 0) { r.hammer = rnd(.9, 2.6); const e = schmied(); if (dist(e, P) < 30) { K.clank(e); if (dist(e, P) < 16) A.fx.funken?.(e.x + .5, 1.3, e.z, 4, 'gold'); } }
  }

  // ---------- Anschluss ----------
  { const a = G.bevoelkern; G.bevoelkern = k => { a(k); if (!offen() || O().id !== 'welt') return; if (k === 'dorf') platz(); if (k === 'schmiede') lager(); }; }
  { const a = G.person; G.person = e => e.haendler ? [e.n, () => hin(e.haendler)] : e.silber ? null : a(e); } { const a = G.schritt; G.schritt = dt => { a(dt); schritt(dt); }; } { const a = G.phaseNeu; G.phaseNeu = () => { a?.(); if (S().phase === 'nacht') abend(); }; } { const a = G.lade; G.lade = () => { h(); el.classList.remove('an'); karteT = 0; a(); }; }
  G.handel = { zeigen, get h() { return h(); }, preis, kaufpreis, summe, verkaufe, kaufe, trinke, eigen, abend, stufe, stiehl, markt, silberBlatt, keller, hin, WARE, r };
};
