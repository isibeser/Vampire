if(window.FIGURFASSUNG!=='?v=39'&&location.search!=='?neu=39')location.replace(location.pathname+'?neu=39');
// Die Turmuhr von Rabenfurt. Der Held war Uhrmacher, und das ganze Dorf richtet sich nach diesem einen Zifferblatt.
// Man klettert nachts hinauf und dreht den Zeiger mit dem Finger. Vor: Alle gehen heim, die Wache löst ab. Zurück: Alle bleiben draußen.
// Angehalten: Niemand weiß später, wann etwas geschah. Dreizehn Schläge: Panik. Stand in S.ms.uhr { tag, wie, mal, seit, t, waechter, stand }.
window.baueUhr = function (A, G, H) {
  const { szene, ged, du, kamera, spaeter, folge, wahl, mk, pos } = H, { THREE, W, K, P, cv, rnd, pick, clamp, sag, kasimir } = A, L = G.leben, FA = G.fahndung, S = () => A.S, O = () => A.ort, n = {}, hoch = () => innerHeight > innerWidth;
  document.head.append(Object.assign(document.createElement('style'), { textContent: '#zeiger{position:fixed;inset:0;z-index:55;touch-action:none;cursor:grab}#zeiger p{position:absolute;left:0;right:0;top:max(64px,calc(env(safe-area-inset-top) + 50px));margin:0;text-align:center;color:#f1eadb;font:30px "Grenze Gotisch",serif;text-shadow:0 2px 12px #000;pointer-events:none}#zeiger small{display:block;margin-top:4px;font:15px "Nacht Sans",sans-serif;color:#cdbf9f}@media(orientation:landscape){#zeiger p{left:14px;right:62vw;top:34vh}}#zeiger div{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:9px;justify-content:center;padding:0 12px}#zeiger button{min-height:46px;min-width:112px;padding:0 14px;border-radius:12px;border:1px solid #c8a24a88;background:#100c12e8;color:#f1eadb;font-size:16px}#zeiger button.rot{background:#6d1420}' }));
  const UH = () => { const m = S().ms ||= {}; return m.uhr ??= { tag: -9, wie: '', mal: 0, seit: 0, t: 0, waechter: 0, stand: -9 }; };
  const heute = w => { const u = S()?.ms?.uhr; return !!u && u.tag === S().tag && S().phase === 'nacht' && (!w || u.wie === w); };
  // Minuten seit acht Uhr abends, wie bei den Taten in muster.js. Die Nacht dauert im Spiel 260 Sekunden und auf der Uhr neun Stunden
  const echt = () => clamp(S().t / 260, 0, 1) * 540, zeigt = () => { const u = S().ms?.uhr; return S().phase !== 'nacht' ? 540 + S().t / 210 * 900 : u && u.tag === S().tag ? u.wie === 'stand' ? u.t : u.t + echt() - u.seit : echt(); };
  const ZAHL = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
  function wort(m) { const t = ((Math.round((m + 480) / 5) * 5) % 720 + 720) % 720, h = Math.floor(t / 60), q = t % 60, a = ZAHL[h], b = ZAHL[(h + 1) % 12]; return q === 0 ? a === 'eins' ? 'Ein Uhr' : a[0].toUpperCase() + a.slice(1) + ' Uhr' : q === 15 ? `Viertel nach ${a}` : q === 30 ? `Halb ${b}` : q === 45 ? `Viertel vor ${b}` : q < 30 ? `${{ 5: 'Fünf', 10: 'Zehn', 20: 'Zwanzig', 25: 'Fünfundzwanzig' }[q]} nach ${a}` : `${{ 35: 'Fünfundzwanzig', 40: 'Zwanzig', 50: 'Zehn', 55: 'Fünf' }[q]} vor ${b}`; }

  // ---------- Das Zifferblatt ----------
  function blattBild() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), g = x.createRadialGradient(256, 256, 30, 256, 256, 256); g.addColorStop(0, '#f0dca8'); g.addColorStop(.75, '#d9b878'); g.addColorStop(1, '#7a5426'); x.fillStyle = g; x.beginPath(); x.arc(256, 256, 255, 0, 7); x.fill(); x.strokeStyle = '#2a1a0c'; x.lineWidth = 6; for (const r of [246, 168]) { x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); }
    x.fillStyle = '#1d120a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '52px "Grenze Gotisch",serif'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { x.save(); x.translate(256, 256); x.rotate(i * Math.PI / 6); x.fillText(t, 0, -204); x.restore(); }); for (let i = 0; i < 60; i++) { x.save(); x.translate(256, 256); x.rotate(i * Math.PI / 30); x.fillRect(-1.5, -168, 3, i % 5 ? 9 : 18); x.restore(); }
    // Risse und ein kleiner Kratzer zwischen zwölf und eins, als hätte dort einmal noch etwas gestanden
    x.strokeStyle = '#4a321a88'; x.lineWidth = 2; for (const l of [[[120, 90], [170, 160], [160, 220]], [[400, 380], [350, 330], [372, 290]]]) { x.beginPath(); l.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); } x.save(); x.translate(256, 256); x.rotate(Math.PI / 12); x.strokeStyle = '#6a481f'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(-16 + i * 4, -222 + (i % 3) * 5); x.lineTo(-22 + i * 4 + (i % 2) * 8, -188); x.stroke(); } x.restore(); return c;
  }
  function bauen() {
    const o = O(), [x, z0] = pos(23, 4), z = z0 + 1.44, y = 6.6; Object.assign(n, { da: 1, x, y, z }); const t = new THREE.CanvasTexture(blattBild()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; document.fonts?.load?.('52px "Grenze Gotisch"').then(() => { t.image = blattBild(); t.needsUpdate = true; });
    const g = new THREE.Group(); g.position.set(x, y, z); o.gr.add(g); const m = new THREE.Mesh(new THREE.CircleGeometry(.98, 48), new THREE.MeshStandardMaterial({ map: t, roughness: .8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .55 })); g.add(m); n.blatt = m;
    const r = o.mesh(b => { b.k(8).add(new THREE.TorusGeometry(1, .07, 10, 48), 0x4a3a24, 0, 0, .01); b.k(3).box(0x33241a, -.2, -1.32, .3, 3.9, .1, .66).box(0x281b12, -1.5, -1.62, .16, .1, .56, .3).box(0x281b12, 1.2, -1.62, .16, .1, .56, .3); }, 0, 0, 0); r.removeFromParent(); g.add(r);
    n.zg = [[.56, .075], [.84, .045]].map(([l, b_], i) => { const q = o.mesh(b => b.k(3).box(0x0a0605, 0, l / 2 - .06, 0, b_, l, .018).add(new THREE.ConeGeometry(b_ * 1.15, .15, 4), 0x120c08, 0, l + .0, 0).add(new THREE.CylinderGeometry(.06, .06, .03, 14), 0x120c08, 0, 0, 0, Math.PI / 2), 0, 0, 0); q.removeFromParent(); q.position.set(0, 0, .035 + i * .025); g.add(q); return q; }); stelleZeiger(zeigt());
    G.stelle(23, 5.7, () => n.wache ? 'An der Wache vorbei' : 'Zur Turmuhr hinauf', hinauf, { rid: 'dorf', w: 1.7, wenn: kann }); if (UH().waechter === S().tag) waechter();
  }
  const stelleZeiger = m => { const t = m + 480; n.zg[1].rotation.z = -(t % 60) / 60 * 6.2832; n.zg[0].rotation.z = -(t % 720) / 720 * 6.2832; };
  const kann = () => n.da && L.offen() && G.lehre.frei('uhr') && A.nacht() && !G.fest && !A.sz && A.modus === 'spiel' && !G.gast && !(FA?.n.jagd > 0) && !heute() && !n.wache;
  // Wer zu oft dreht, findet unten jemanden, der aufpasst. Er schläft gern
  function waechter() { const e = FA.einer?.(0, n.x + .9, n.z + 2.1, null, ['wache', 'Turmwächter']); if (!e) return; e.h.pf = []; e.h.steht = 1; n.wache = e; e.ry = 0; }

  // ---------- Oben ----------
  function hinauf() {
    G.fest = true; A.stickAus(); G.ohneKasimir = true; sag('', .01); K.bats(); A.schwarz(1.2); K.stille(0); n.alt = [P.x, P.z, cv.yaw]; spaeter(.4, () => {
      P.x = n.x - 1.52; P.z = n.z + .42; P.py = n.y - 1.27; P.ry = 2.35; P.fig.spiel('hand', { neu: 1 }); n.l = O().lampe(n.x + .3, n.y + .3, n.z + 1.9, 0xffc078, 11, 6); n.l.wichtig = 9; A.lichtNeu(); n.oben = 1; n.min = n.von = zeigt(); n.tick = Math.floor(n.min / 5); n.ging = 0; K.creak?.(P);
      kamera({ p: () => [n.x - .1 + (hoch() ? 0 : .8), n.y + .5, n.z + (hoch() ? 4.3 : 3.5)], z: () => [n.x - (hoch() ? .3 : .55), n.y - (hoch() ? .18 : .05), n.z], f: hoch() ? 60 : 46, atem: .012 }); G.kam.an = { x: n.x, z: n.z }; spaeter(.7, zeiger);
    });
  }
  const wirkung = () => { const d = n.min - n.von; return Math.abs(d) < 25 ? '' : d > 0 ? 'vor' : 'rueck'; }, SAGT = { '': 'Zieh den Zeiger im Kreis.', vor: 'So spät? Dann gehen alle heim.', rueck: 'So früh? Dann bleibt der Krug offen.' };
  function zeiger() {
    const d = document.createElement('div'), u = UH(); d.id = 'zeiger'; d.innerHTML = `<p></p><div><button data-k="gut">Loslassen</button><button data-k="halt">Anhalten</button>${u.mal > 0 ? '<button data-k="drei" class="rot">Dreizehn</button>' : ''}</div>`; document.body.append(d); const p = d.querySelector('p'), v = new THREE.Vector3(), zeig = () => { p.innerHTML = `${wort(n.min)}<small>${SAGT[wirkung()]}</small>`; }; zeig(); let w = null;
    const winkel = e => { v.set(n.x, n.y, n.z).project(W.cam); return Math.atan2(e.clientX - (v.x * .5 + .5) * innerWidth, -(e.clientY - (.5 - v.y * .5) * innerHeight)); };
    d.onpointerdown = e => { if (e.target.closest('button')) return; d.setPointerCapture?.(e.pointerId); w = winkel(e); }; d.onpointermove = e => { if (w === null) return; const a = winkel(e); let k = a - w; k = Math.atan2(Math.sin(k), Math.cos(k)); w = a; const alt = n.min; n.min = clamp(n.min + k / 6.2832 * 60, n.von - 300, n.von + 420); stelleZeiger(n.min); zeig(); const t = Math.floor(n.min / 5); if (t !== n.tick) { n.tick = t; K.tick(); } if (Math.floor(n.min / 60) !== Math.floor(alt / 60)) { K.bell(1); K.metall?.(P, .3); } }; d.onpointerup = d.onpointercancel = () => { w = null; };
    d.querySelectorAll('button').forEach(b => b.onclick = () => { d.remove(); K.click(); fertig(b.dataset.k === 'halt' ? 'stand' : b.dataset.k === 'drei' ? 'drei' : wirkung()); });
  }
  function fertig(wie) {
    const u = UH(), s = S(); if (!wie) return szene([ged('Sie geht richtig. Ich lasse sie. Berufsehre.')], hinunter); u.tag = s.tag; u.wie = wie; u.mal++; u.t = n.min; u.seit = echt(); if (wie === 'stand') u.stand = s.tag; if (u.mal > 1 && u.mal % 2 === 0) u.waechter = s.tag + 1;
    ({ vor, rueck, stand, drei })[wie]();
  }
  // Vom Turm hinunter auf das Dorf
  const dorf = (lampe, weich = 0) => { A.schwarz(.8); A.buehne({ mond: 2.1, umgeb: 1.7, lampe: 1.2 }, 9); spaeter(1.2, () => A.buehne({ mond: 2.1, umgeb: 1.7, lampe }, .5)); kamera({ p: () => [n.x - 1.5, n.y + 5.5, n.z + 5.5], z: () => [O().X(15), .4, O().Zz(11.5)], f: hoch() ? 56 : 44, atem: .014, weich, ich: 1 }); G.kam.an = { x: O().X(16), z: O().Zz(10) }; };
  const schlaege = (k, dt = .62) => { for (let i = 0; i < k; i++) spaeter(i * dt, () => { K.bell(1); A.ruettel(.03); }); };
  function vor() { dorf(.25); schlaege(3); for (const e of G.pirsch?.n?.l || []) spaeter(rnd(.6, 2.4), () => { e.ziel = null; G.pirsch.heim(e); }); for (const e of [...FA.n.l]) spaeter(rnd(1, 3), () => fort(e)); spaeter(3.4, () => szene([ged('Unten gähnt jemand. Dann gähnt die Straße.'), ged('Die Wache geht nach Hause. Die Ablösung kommt nach der Uhr.')], () => hinunter(() => { UH().leer = 1; n.ruhe = 110; }))); }
  function fort(e) { if (!FA.n.l.includes(e)) return; e.ziel = null; e.blick = null; e.h.z = 'fort'; e.h.pf = L.pfad(e.x, e.z, ...pos(13, 1.4)); e.tempo = 2.1; }
  function rueck() { dorf(1.7); schlaege(1); const l = L.heute(), da = new Set(l.flatMap(q => [q.k, q.mit])), mehr = Object.keys(L.WER).filter(k => !da.has(k) && L.lebt(k) && !L.WER[k].nie && L.merk(k).furcht < 72 && G.wo?.(k) === undefined).sort(() => Math.random() - .5).slice(0, 3); mehr.forEach((k, i) => l.push({ k, ab: .05 + i * .12 })); spaeter(1.6, () => szene([ged('Eine Tür geht wieder auf. Dann noch eine.'), ged('Sie wundern sich nicht. Sie bestellen.')], () => hinunter())); }
  function stand() { K.metall?.(P, .8); K.stille(0); n.ging = 1; spaeter(1, () => szene([ged('Ich lege die Hand auf das Pendel. Es hält still wie ein Hase.'), ged('Was heute Nacht geschieht, geschieht um ' + wort(n.min).replace(/^(?!Viertel)./, q => q.toLowerCase()).replace(/ Uhr$/, '') + '.')], () => hinunter())); }
  function drei() {
    const s = S(); if (s.blut < 12) { K.falsch(); UH().tag = -9; UH().mal--; return szene([ged('Dafür brauche ich mehr Kraft. Mehr Blut.')], hinunter); } A.blut(-10); dorf(1.9); schlaege(13, .5); K.stille(0);
    spaeter(6.2, () => { const [x, z] = pos(23, 7); for (const e of G.pirsch?.n?.l || []) G.pirsch.heim(e); for (const e of FA.n.l) FA.suche(e, x + rnd(-2, 2), z + rnd(-1, 1), 40); K.cry?.({ x, z }); spaeter(.5, () => K.howl?.()); laufen(); });
    spaeter(7.2, () => szene([ged('Dreizehn.'), ged('In jedem Haus geht Licht an. In jedem Haus zählt jemand nach.')], () => { const m = S().ms?.karte; if (m?.gast && !UH().aurel) { UH().aurel = 1; return brunnen(); } hinunter(danach); }));
  }
  const danach = () => { A.verdacht(7); mk(-2); spaeter(1.4, () => kasimir('Dreizehn? Das hat die Uhr nicht mehr getan, seit … Egal. Tu das nicht wieder.')); };
  // Alle laufen zur Kirche
  function laufen() { const o = O(); n.volk = [['m', 3], ['frau', 2], ['bauer', 1], ['frau', 5], ['magd', 1], ['mensch', 4]].map(([t, i], k) => { const von = pos(...[[6, 5], [6, 13], [9, 17], [18, 17], [24, 12], [12, 13]][k]), e = o.person('!' + t, i, von[0], von[1], { n: '', stumm: 1, fest: 1, tempo: 3.3 }); e.pf = L.pfad(e.x, e.z, ...pos(23, 6)); return e; }); }
  function brunnen() { const b = O().ob.find(q => q.art === 'brunnen'), x = b ? b.x : O().X(13), z = b ? b.z : O().Zz(9), e = O().person('aurel', 0, x + 1.5, z + .4, { n: 'Herr Aurel', stumm: 1, fest: 1, geist: 1 }); e.ry = Math.atan2(n.x - e.x, n.z - e.z); const li = O().lampe(e.x + .8, 2.6, e.z + 1.2, 0xa8c4ff, 12, 5); li.wichtig = 9; A.lichtNeu(); kamera({ p: () => [n.x - 1.2, n.y + 2.4, n.z + 1.6], z: () => [e.x, 1.3, e.z], f: hoch() ? 17 : 13, atem: .01, weich: 1.6, ich: 1 }); G.kam.an = e; spaeter(1.8, () => szene([ged('Einer läuft nicht. Er steht am Brunnen und zieht den Hut.')], () => { O().persoenlich(e); li.int = 0; li.wichtig = 0; hinunter(danach); })); }
  function hinunter(dann) { A.schwarz(1.4); spaeter(.4, () => { n.oben = 0; document.getElementById('zeiger')?.remove(); if (n.l) { n.l.int = 0; n.l.wichtig = 0; } A.buehne(); P.py = 0; P.fig.los('hand'); [P.x, P.z] = n.alt; P.ry = 0; cv.yaw = Math.PI; cv.neu = 1; kamera(); K.stille(1); G.fest = false; G.ohneKasimir = false; A.lichtNeu(); if (heute('rueck')) A.neuLaden(); A.speichern(); A.hud(); typeof dann === 'function' && dann(); if (UH().mal === 1 && !S().f.uhr1) { S().f.uhr1 = 1; spaeter(1.2, () => kasimir('Ein ganzes Dorf hängt an deinem Zeiger. Einem hier fällt es auf. Er lüftet den Hut.')); } }); }

  // ---------- Danach ----------
  // Solange die Wache auf die Ablösung wartet, kommt kein Nachschub
  const leer = () => heute('vor') && S().ms.uhr.leer === 1;
  function schritt(dt) {
    if (!n.oben) { n.zt = (n.zt || 0) - dt; if (n.zt < 0) { n.zt = 1; stelleZeiger(zeigt()); } }
    if (leer()) { n.ruhe = (n.ruhe ?? 60) - dt; if (n.ruhe < 0) { S().ms.uhr.leer = 0; if (FA.ZAHL[FA.FA().stufe] > 0) { sag('Die Ablösung kommt.', 2.8); K.horn?.(); FA.nachschub(); } } }
    for (const e of n.volk || []) if (!e.ziel) { if (e.pf?.length) e.ziel = e.pf.shift(); else { O().persoenlich(e); n.volk = n.volk.filter(q => q !== e); } }
    if (n.wache && (!FA.n.l.includes(n.wache) || n.wache.h.z === 'schlaeft')) n.wache = null; else if (n.wache?.h.z === 'runde' && n.wache.h.steht) { n.wache.ziel = null; n.wache.h.pf = []; const w = n.wache; w.x += (n.x + .9 - w.x) * Math.min(1, dt); w.z += (n.z + 2.1 - w.z) * Math.min(1, dt); w.ry = Math.sin(A.zeit * .35) * 1.1; }
  }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (n.da && n.r === O().gr && S()) schritt(dt); }; }
  { const a = G.bevoelkern; G.bevoelkern = r => { a(r); document.getElementById('zeiger')?.remove(); Object.assign(n, { r: O().gr, da: 0, oben: 0, volk: null, wache: null }); if (S() && O().id === 'welt' && r === 'dorf') bauen(); }; }
  { const a = G.phaseNeu; G.phaseNeu = () => { a?.(); const u = S()?.ms?.uhr; if (!u || S().phase !== 'tag' || S().mensch) return; u.leer = 0; if (u.tag === S().tag - 1 || u.tag === S().tag) { u.sagen = u.wie; if (u.wie === 'stand') { FA.senke?.(1); } } }; }
  const SATZ = { vor: ['Heute sind alle zu früh aufgewacht. Die Turmuhr schweigt dazu', 'Der Bäcker hat um Mitternacht gebacken. Er schwört, es war vier'], rueck: ['Der Krug hatte bis zum Morgen offen. Niemand hat es gemerkt', 'Alle kamen eine Stunde zu spät. Zusammen, also pünktlich'], stand: ['Alle sagen dieselbe Uhrzeit. Vogt hat ihr Heft zugeklappt', 'Die Turmuhr stand. Was heute Nacht war, war um dieselbe Zeit'], drei: ['Walburga hat dreizehn gezählt. Hanne auch. Seitdem ist eine Stunde zu viel im Dorf', 'Niemand spricht über die Glocke. Alle sprechen über das Wetter'] };
  { const a = G.dorfTag; G.dorfTag = b => { a?.(b); const u = S()?.ms?.uhr; if (!u?.sagen) return; b.push(pick(SATZ[u.sagen])); if (u.waechter >= S().tag) b.push('Vor dem Turm steht jetzt ein Wächter'); u.sagen = ''; }; }
  // Benedikt nach der Beichte „Ich habe eine Uhr verstellt“
  const wink = () => { const u = UH(); if (u.waechter) u.waechter = 0; };
  return { n, UH, heute, kann, hinauf, fertig, wort, zeigt, echt, leer, wink, stelleZeiger, drei, brunnen, hinunter };
};
