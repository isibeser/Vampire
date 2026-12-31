if(window.FIGURFASSUNG!=='?v=39'&&location.search!=='?neu=39')location.replace(location.pathname+'?neu=39');
// Nachtchemie: Feuer, Wasser, Frost, Blut, Nebel und Wind folgen draußen überall denselben Regeln. Nichts davon ist eine Aufgabe.
// Feuer frisst Holz und trockenes Gras und läuft mit dem Wind. Regen löscht. Frost auf Nässe wird Glatteis, auf Blut werden es rote Splitter, auf Feuer wird es Dampf.
// Schlafnebel brennt. Fässer platzen. Blut lockt Hunde. Nasses Pulver schießt nicht. Der Blitz nimmt den höchsten Baum. Feuer nimmt Spuren.
// Was man zum ersten Mal sieht, merkt sich S.ch { name: 1 }. In Verliesen gelten weiter die Rätsel aus ort.js, hier passiert nur draußen etwas.
window.baueChemie = function (A, G, H) {
  const { spaeter } = H, { THREE, K, P, rnd, pick, clamp, sag, kasimir } = A, S = () => A.S, O = () => A.ort, FX = () => A.fx, FA = G.fahndung, n = { wort: [], wt: 0, ball: [], br: [], eis: [], blut: [], neb: [], da: [] };
  const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), draussen = () => O().aussen && O().id === 'welt', regen = () => !!A.regen?.() && draussen(), fern = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  const BRENNT = { tanne: 15, totbaum: 13, fass: 1.9, stand: 14, bank: 9, wegkreuz: 9 };
  // ---------- Entdeckungen ----------
  const REGEL = { feuer: 'Feuer frisst, was trocken ist.', wind: 'Der Wind trägt das Feuer weiter.', regen: 'Regen löscht jedes Feuer.', dampf: 'Frost auf Feuer gibt Dampf. Dahinter sieht dich niemand.', eis: 'Frost auf Nässe wird Glatteis.', splitter: 'Frost auf Blut gibt rote Splitter.', nebel: 'Schlafnebel brennt. Sehr schnell.', fass: 'Ein brennendes Fass platzt.', blut: 'Blut lockt Hunde und Wölfe.', pulver: 'Nasses Pulver schießt nicht.', blitz: 'Der Blitz nimmt den höchsten Baum.', spuren: 'Feuer nimmt Spuren mit.' }, ZAHL = Object.keys(REGEL).length;
  const CH = () => S().ch ||= {}, alle = () => { const s = S(); return !!s?.ch && Object.keys(REGEL).every(k => s.ch[k]); };
  function lerne(k) { const c = CH(); if (c[k]) return; c[k] = 1; K.fund?.(); const z = Object.keys(REGEL).filter(q => c[q]).length; n.wort.push(() => sag(REGEL[k], 3)); if (z === 1) n.wort.push(() => kasimir('Merk dir das. Die Nacht hat Regeln. Es sind zwölf.')); if (z === ZAHL) n.wort.push(() => kasimir('Alle zwölf. Ab heute kosten dich Feuer und Frost nur die Hälfte.')); }
  { const a = G.blutKosten; G.blutKosten = k => (a ? a(k) : 1) * (alle() && (k === 'feuer' || k === 'frost') ? .5 : 1); }
  { const a = G.aufgaben; G.aufgaben = k => { const l = a(k), c = S()?.ch; if (c && Object.keys(c).length) { const da = Object.keys(REGEL).filter(q => c[q]); l.push([`Nachtchemie, ${da.length} von ${ZAHL}`, da.map(q => REGEL[q]).join(' ') + (da.length < ZAHL ? ' Es gibt noch mehr. Probier es aus.' : ''), da.length === ZAHL]); } return l; }; }

  // ---------- Rauch und Dampf: weiche Punkte ----------
  const MAX = 110; let pk = null, pt = [];
  function punkte() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); b.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX * 4), 4)); pk = new THREE.Points(b, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 2.1, vertexColors: true, transparent: true, depthWrite: false, fog: true })); pk.frustumCulled = false; pk.renderOrder = 5;
  }
  const puff = (x, y, z, hell, leben = 3) => { if (pt.length >= MAX) pt.shift(); pt.push({ x, y, z, h: hell, t: leben, l: leben, a: rnd(-.25, .25) }); };
  function rauchBild(dt) {
    if (!pt.length) { if (pk) pk.visible = false; return; } if (!pk) punkte(); if (pk.parent !== O().gr) O().gr.add(pk); pk.visible = true; const p = pk.geometry.attributes.position, c = pk.geometry.attributes.color, w = n.wind; pt = pt.filter(q => (q.t -= dt) > 0);
    for (let i = 0; i < MAX; i++) { const q = pt[i]; if (!q) { p.setXYZ(i, 0, -50, 0); c.setXYZW(i, 0, 0, 0, 0); continue; } const k = q.t / q.l; q.y += dt * (.55 + k * .5); q.x += Math.sin(w + q.a) * dt * .85; q.z += Math.cos(w + q.a) * dt * .85; p.setXYZ(i, q.x, q.y, q.z); c.setXYZW(i, q.h, q.h, q.h * 1.04, Math.min(1, (1 - k) * 5) * k * (q.h > .3 ? .5 : .42)); } p.needsUpdate = c.needsUpdate = true;
  }

  // ---------- Feuer ----------
  const zelle = (x, z) => O().I(x) + ',' + O().J(z), gras = (x, z) => { const m = window.KARTEN.welt.raeume[O().rid]?.m, c = m?.[O().J(z)]?.[O().I(x)]; return c === '.' || c === '"'; };
  const holz = (x, z, r) => O().ob.find(o => BRENNT[o.art] && !o.weg && !o.verkohlt && !o.brennt && Math.hypot(o.x - x, o.z - z) < r);
  function zuend(x, z, o, stufe = 0) {
    if (!draussen() || n.br.length > 8 || n.br.some(f => fern(f, x, z) < .8) || n.asche.has(zelle(x, z)) && !o) return null; const lang = o ? BRENNT[o.art] : 4.2, gross = o ? ['tanne', 'totbaum', 'stand'].includes(o.art) ? 3.4 : 2 : 1.3; if (o) { o.verkohlt = 1; x = o.x; z = o.z; } n.asche.add(zelle(x, z));
    const f = { x, z, o, t: lang, l: lang, gross, stufe, w: rnd(.8, 1.4), p: 0, m: [] }; for (let i = 0; i < (gross > 3 ? 7 : 2); i++) { const m = A.N.feuer(.1), a = i * 2.4 + rnd(.8), d = gross > 3 ? 1.25 - i * .13 : .22 * gross; m.position.set(x + Math.sin(a) * d, .05 + (gross > 3 ? i * .5 : 0), z + Math.cos(a) * d); O().gr.add(m); f.m.push(m); }
    f.glut = O().glut(x, .5, z, 0xff8a30, gross * 1.3, .5); if (n.br.filter(q => q.li).length < 3) { f.li = O().lampe(x, gross > 3 ? 2 : 1, z, 0xff8a38, 0, 9); A.lichtNeu(); } n.br.push(f); K.burn(); if (o) lerne(o.art === 'fass' ? 'fass' : 'feuer'); if (n.neb.some(q => fern(q, x, z) < q.r)) verpuffung(x, z); alarm(f); return f;
  }
  function aus(f, zischt) { for (const m of f.m) m.parent?.remove(m); f.glut?.parent?.remove(f.glut); if (f.li) { f.li.int = 0; f.li.aus = 1; A.lichtNeu(); } n.br = n.br.filter(q => q !== f); if (zischt) K.zisch(); fleck(f.x, f.z, f.gross * .45, 0x070505, .62); }
  function fleck(x, z, r, farbe, a) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: a, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .025, z); m.renderOrder = 1; O().gr.add(m); return m; }
  // Feuer ruft Leute. Wer löscht, sieht nicht auf dich
  function alarm(f) { if (O().rid !== 'dorf' || !A.nacht() || !FA) return; n.brand++; if (!n.ruf) { n.ruf = 14; K.murmel?.('Feuer', 5, f); sag(pick(['„Feuer! Am Markt! Feuer!“', '„Es brennt! Eimer! Es brennt!“']), 2.2); K.bell(2); } for (const e of FA.n.l) if (['runde', 'stutzt', 'sucht'].includes(e.h.z) && weit(e, f) < 26) FA.suche(e, f.x + rnd(-1.2, 1.2), f.z + rnd(1, 1.6), 9); }
  function brandSpuren(f) { const s = S(), t = (s.mu?.taten || []).filter(q => q.n === s.tag && q.ort === 'dorf' && q.art === 'getoetet' && !q.spurlos && Math.hypot(q.x - f.x, q.z - f.z) < 4.5); if (O().rid === 'dorf' && t.length) { for (const q of t) q.weg = 1; lerne('spuren'); } }
  function brennt(dt) {
    const nass = regen(); for (const f of [...n.br]) {
      f.t -= dt * (nass ? 5 : 1); const k = clamp(Math.min((f.l - f.t) * 2.4, f.t * .9), 0, 1), z = A.zeit; f.m.forEach((m, i) => m.scale.setScalar(Math.max(.01, f.gross * (i ? .62 - (i > 4 ? .16 : 0) : .85) * k * (1 + .12 * Math.sin(z * 13 + i * 2 + f.x))))); if (f.li) f.li.int = k * (f.gross > 3 ? 17 : 10) * (1 + .14 * Math.sin(z * 17 + f.z)); if (f.glut?.material) f.glut.material.opacity = .42 * k;
      if ((f.p -= dt) < 0) { f.p = f.gross > 3 ? .32 : .55; puff(f.x + rnd(-.3, .3), f.gross * .8, f.z + rnd(-.3, .3), nass ? .5 : .1, 3.4); }
      if (f.o?.art === 'fass' && f.t < .35) { aus(f); platzen(f); continue; } if (f.t <= 0) { if (nass) lerne('regen'); brandSpuren(f); aus(f, nass); continue; }
      // Wer drinsteht, verbrennt sich
      const r = f.gross * .42 + .3; if (!G.fest && fern(P, f.x, f.z) < r && P.nebel <= 0 && P.roll <= 0 && (n.heiss = (n.heiss || 0) - dt) < 0) { n.heiss = .7; A.schmerz(3, f); K.zisch(); } for (const e of O().fe) if (e.hp > 0 && !e.tot && !e.boss && fern(e, f.x, f.z) < r + .2 && !(e.ch > A.zeit)) { e.ch = A.zeit + .8; O().trifft(e, 7, false, true, { feuer: 1 }); }
      if (FA && O().rid === 'dorf') for (const e of FA.n.l) if (e.h.z === 'sucht' && weit(e, f) < 2.4) { f.t -= dt * 1.6; e.blick = f; if (Math.random() < dt * 2) { O().spritz(f.x, .5, f.z, 3, 5, .6); puff(f.x, .8, f.z, .6, 2); } }
      if (nass || f.stufe > 5 || (f.w -= dt) > 0) continue; f.w = rnd(.9, 1.5); const o = holz(f.x, f.z, f.gross > 3 ? 3.4 : 2.7); if (o && Math.random() < .5) { zuend(o.x, o.z, o, f.stufe + 1); continue; } const a = n.wind + rnd(-.55, .55), x = f.x + Math.sin(a) * 1.35, z_ = f.z + Math.cos(a) * 1.35; if (gras(x, z_) && Math.random() < .62 && zuend(x, z_, null, f.stufe + 1) && f.stufe > 0) lerne('wind');
    }
  }
  function platzen(o) { feuerball(o.x, o.z, 2.4); K.bruch(o); K.donner(.55); A.ruettel(.5); if (o.o) { o.o.weg = true; o.o.fest = 0; if (o.o.m) o.o.m.visible = false; } O().spritz(o.x, .8, o.z, 1, 26, 1.5); druck(o.x, o.z, 3.6, 22); for (let i = 0; i < 3; i++) { const a = i * 2.1 + rnd(1); zuend(o.x + Math.sin(a) * 1.5, o.z + Math.cos(a) * 1.5, null, 3); } }
  function verpuffung(x, z) { const q = n.neb.find(q => fern(q, x, z) < q.r); if (!q) return; n.neb = n.neb.filter(w => w !== q); A.blitz?.(.5); K.donner(.8); K.burn(); A.ruettel(.6); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; FX()?.funken?.(q.x + Math.sin(a) * q.r * .6, .9, q.z + Math.cos(a) * q.r * .6, 5, 'gold'); puff(q.x + Math.sin(a) * q.r * .6, .8, q.z + Math.cos(a) * q.r * .6, .15, 2.4); } feuerball(q.x, q.z, q.r); druck(q.x, q.z, q.r + .4, 30); lerne('nebel'); }
  // Ein kurzer Ball aus Flammen, dazu ein Ring auf dem Boden
  function feuerball(x, z, r) { const b = { x, z, r, t: .75, m: [], li: O().lampe(x, 1.6, z, 0xffa040, 60, 14) }; b.li.wichtig = 9; for (let i = 0; i < 13; i++) { const m = A.N.feuer(1), a = i * 2.4; m.userData.a = a; m.userData.d = Math.sqrt(i / 13); O().gr.add(m); b.m.push(m); } b.ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); b.ring.rotation.x = -Math.PI / 2; b.ring.position.set(x, .12, z); O().gr.add(b.ring); n.ball.push(b); A.lichtNeu(); }
  function baelle(dt) { for (const b of [...n.ball]) { b.t -= dt; const k = clamp(1 - b.t / .75, 0, 1); for (const m of b.m) { const d = b.r * m.userData.d * (.35 + .75 * Math.sqrt(k)); m.position.set(b.x + Math.sin(m.userData.a) * d, .1 + k * 1.1, b.z + Math.cos(m.userData.a) * d); m.scale.setScalar(Math.max(.01, 3.1 * Math.sin(Math.min(1, k * 1.12 + .12) * Math.PI))); } b.ring.scale.setScalar(.4 + b.r * 1.5 * Math.sqrt(k)); b.ring.material.opacity = 1 - k; b.li.int = 60 * (1 - k); if (b.t <= 0) { for (const m of [...b.m, b.ring]) m.parent?.remove(m); b.li.aus = 1; A.lichtNeu(); n.ball = n.ball.filter(q => q !== b); } } }
  // Druckwelle: wirft Gegner und Häscher um und tut auch dem Helden weh
  function druck(x, z, r, k) { for (const e of [...O().fe]) if (e.hp > 0 && !e.tot && fern(e, x, z) < r) O().trifft(e, e.boss ? k * .4 : k, false, true, { feuer: 1, stoss: 14 }); if (FA && O().rid === 'dorf') for (const e of FA.n.l) if (fern(e, x, z) < r) umfallen(e, 7); if (fern(P, x, z) < r * .7 && P.nebel <= 0 && P.roll <= 0 && !G.fest) A.schmerz(7, { x, z }); }
  function umfallen(e, t) { const h = e.h; if (!h || ['schlaeft', 'fort'].includes(h.z)) return; e.ziel = null; e.blick = null; h.pf = []; h.z = 'schlaeft'; h.t = t; h.seh = 0; e.fig.spiel('tod', { neu: 1 }); K.thud?.(e); }

  // ---------- Frost, Eis, Dampf ----------
  function eisfleck(x, z, blutig) { const r = 2.3, m = fleck(x, z, r, blutig ? 0x8a1420 : 0xa8d4e8, .5); m.position.y = .035; const zack = O().mesh(b => { b.k(6); for (let i = 0; i < (blutig ? 22 : 9); i++) { const a = i * 2.4, d = Math.sqrt(i / 22) * r * .92; blutig ? b.add(new THREE.ConeGeometry(.05, .3 + (i % 3) * .14, 5), i % 2 ? 0xa01424 : 0xd84a58, Math.sin(a) * d, .14, Math.cos(a) * d, rnd(-.4, .4), 0, rnd(-.4, .4)) : b.box(0xe2f2f6, Math.sin(a) * d * 1.4, .045, Math.cos(a) * d * 1.4, rnd(.4, 1.1), .012, .04, 0, a, 0); } }, x, 0, z); n.eis.push({ x, z, r, m, zack, t: 22, blutig }); if (n.eis.length > 5) eisWeg(n.eis[0]); K.klirr({ x, z }); lerne(blutig ? 'splitter' : 'eis'); }
  function eisWeg(q) { q.m.parent?.remove(q.m); q.zack.parent?.remove(q.zack); n.eis = n.eis.filter(w => w !== q); }
  const dampf = (x, z, r = 2.8) => { n.da.push({ x, z, r, t: 7, p: 0 }); K.zisch(); for (let i = 0; i < 9; i++) puff(x + rnd(-1.2, 1.2), rnd(.3, 1.4), z + rnd(-1.2, 1.2), .62, 4); lerne('dampf'); };
  function frost() {
    const vorn = q => { const d = weit(q, P); return d < 8 && (d < 1.8 || Math.cos(Math.atan2(q.x - P.x, q.z - P.z) - P.ry) > .55); }; for (const f of [...n.br]) if (vorn(f)) { aus(f, 1); dampf(f.x, f.z, f.gross > 3 ? 3.4 : 2.6); } for (const f of [...n.eis]) if (vorn(f)) f.t = 22; const b = n.blut.find(vorn); if (b) { b.m.parent?.remove(b.m); n.blut = n.blut.filter(q => q !== b); return eisfleck(b.x, b.z, 1); }
    const x = P.x + Math.sin(P.ry) * 3.4, z = P.z + Math.cos(P.ry) * 3.4, i = O().I(x), j = O().J(z); let nass = regen(); for (let a = -1; a < 2 && !nass; a++) for (let c = -1; c < 2; c++) if (O().F(i + a, j + c) === 6) nass = true; if (nass && O().F(i, j) !== 6 && O().begehbar(i, j)) eisfleck(x, z);
  }
  function eis(dt) {
    for (const q of [...n.eis]) { q.t -= dt; q.m.material.opacity = .5 * clamp(q.t * .5, 0, 1); if (q.t <= 0) { eisWeg(q); continue; }
      for (const e of O().fe) if (e.hp > 0 && !e.tot && !e.boss && !(e.schlaf > 0) && fern(e, q.x, q.z) < q.r && !(e.glatt > A.zeit) && e.art !== 'fleder') { e.glatt = A.zeit + 5; if (q.blutig) { O().trifft(e, 12, false, true); O().spritz(e.x, .4, e.z, 0, 8, .8); } O().taumel(e); } if (FA && O().rid === 'dorf') for (const e of FA.n.l) if (e.v > .3 && fern(e, q.x, q.z) < q.r) { umfallen(e, q.blutig ? 9 : 5); sag('Er rutscht aus. Die Laterne rutscht weiter.', 2.2); }
      // Auf Eis trägt das Weichen doppelt so weit
      if (P.roll > 0 && fern(P, q.x, q.z) < q.r + .4) { const v = 7 * dt, a = Math.atan2(P.vx || Math.sin(P.ry), P.vz || Math.cos(P.ry)), x = P.x + Math.sin(a) * v, z = P.z + Math.cos(a) * v; if (O().begehbar(O().I(x), O().J(z))) { P.x = x; P.z = z; } } }
    for (const q of [...n.da]) { q.t -= dt; if ((q.p -= dt) < 0) { q.p = .3; puff(q.x + rnd(-q.r, q.r) * .55, rnd(.3, 1.5), q.z + rnd(-q.r, q.r) * .55, .6, 3); } if (q.t <= 0) n.da = n.da.filter(w => w !== q); }
    for (const q of [...n.neb]) { q.t -= dt; if ((q.p -= dt) < 0) { q.p = .35; puff(q.x + rnd(-q.r, q.r) * .6, rnd(.2, .9), q.z + rnd(-q.r, q.r) * .6, .34, 2.6); } if (q.t <= 0) n.neb = n.neb.filter(w => w !== q); else if (n.br.some(f => fern(f, q.x, q.z) < q.r)) verpuffung(q.x, q.z); }
  }
  // Steht Dampf oder dichter Rauch dazwischen? fahndung.js fragt hier nach
  function verdeckt(e, p) { if (!n.r || n.r !== O().gr) return false; const dx = p.x - e.x, dz = p.z - e.z, l = dx * dx + dz * dz || 1, trifft = (x, z, r) => { const k = clamp(((x - e.x) * dx + (z - e.z) * dz) / l, 0, 1); return Math.hypot(e.x + dx * k - x, e.z + dz * k - z) < r; }; return n.da.some(q => trifft(q.x, q.z, q.r)) || n.br.some(f => f.gross > 1.5 && trifft(f.x + Math.sin(n.wind) * 1.9, f.z + Math.cos(n.wind) * 1.9, 1.7)); }

  // ---------- Blut ----------
  function lache(x, z) { if (!draussen() || n.blut.some(q => fern(q, x, z) < 1.4)) return; const m = fleck(x, z, .55, 0x3a0508, .8); m.scale.set(1.2, .8, 1); n.blut.push({ x, z, m, t: 45 }); if (n.blut.length > 6) { const q = n.blut.shift(); q.m.parent?.remove(q.m); } }
  // Hunde, Wölfe und Ghule gehen erst zum Blut und dann zu dir. ort.js fragt vor jedem ihrer Schritte
  function lenkt(e, dt) {
    if (!n.blut.length || !['hund', 'ghul'].includes(e.art) || e.boss || e.satt || weit(e, P) < 2.4) return false; const q = n.blut.find(q => weit(q, e) < 9 && q.t > 0); if (!q) return false; const d = weit(q, e), a = Math.atan2(q.x - e.x, q.z - e.z); if (d > .85) { O().lauf(e, a, 3.4, dt); return true; }
    e.leckt = (e.leckt || 0) + dt; e.v = 0; O().dreh(e, a, dt, 6); if (Math.random() < dt * 1.6) K.schluck?.(e); lerne('blut'); if (e.leckt > 5.5) { e.satt = 1; e.leckt = 0; } return true;
  }

  // ---------- Blitz ----------
  function gewitter(dt) { if (!regen() || G.fest || A.sz || A.modus !== 'spiel') return; if ((n.bl -= dt) > 0) return; n.bl = rnd(38, 75); const l = O().ob.filter(o => ['tanne', 'totbaum'].includes(o.art) && !o.verkohlt && weit(o, P) > 6 && weit(o, P) < 19); if (!l.length) return; const vorn = l.filter(o => Math.cos(Math.atan2(o.x - P.x, o.z - P.z) - (A.cv.yaw + Math.PI)) > .4), o = pick(vorn.length ? vorn : l); strahl(o); }
  function strahl(o) { const p = [[o.x + rnd(-2, 2), 17, o.z + rnd(-2, 2)]]; for (let i = 1; i < 8; i++) p.push([o.x + rnd(-1.1, 1.1) * (1 - i / 8), 17 - i * 2, o.z + rnd(-1.1, 1.1) * (1 - i / 8)]); p.push([o.x, 1, o.z]); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'catmullrom', .05), 40, .055, 5), new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, fog: false })); O().gr.add(m); n.strahl = { m, t: .28 }; A.blitz?.(.9); K.donner(1); A.ruettel(.35); druck(o.x, o.z, 2.6, 34); const f = zuend(o.x, o.z, o); if (f) f.t = f.l = 22; lerne('blitz'); }

  // ---------- Anbindung ----------
  // Ende einer Feuerzunge, aus ort.js
  G.einschlag = (art, x, z) => { if (art !== 'feuer' || !draussen()) return; const e = n.eis.find(q => fern(q, x, z) < q.r); if (e) { eisWeg(e); return dampf(x, z); } if (n.neb.some(q => fern(q, x, z) < q.r)) return verpuffung(x, z); const o = holz(x, z, 1.7); if (o) return zuend(o.x, o.z, o); if (gras(x, z) && !regen()) zuend(x, z); };
  { const a = G.gewirkt; G.gewirkt = k => { a?.(k); if (!draussen()) return; if (k === 'frost') spaeter(.12, () => n.r === O().gr && frost()); if (k === 'schlaf') { n.neb.push({ x: P.x, z: P.z, r: 3.7, t: 9, p: 0 }); for (let i = 0; i < 12; i++) puff(P.x + rnd(-2.6, 2.6), rnd(.2, .9), P.z + rnd(-2.6, 2.6), .34, 3); } }; }
  // Nasses Pulver: Bei Regen versagt fast jeder zweite Schuss
  G.nass = e => { if (!regen() || Math.random() > .45) return false; K.click?.(); O().spritz(e.x, 1.4, e.z, 3, 3, .4); lerne('pulver'); return true; };
  function schritt(dt) {
    n.ruf = Math.max(0, n.ruf - dt); if (n.strahl && (n.strahl.t -= dt) < 0) { n.strahl.m.parent?.remove(n.strahl.m); n.strahl = null; } else if (n.strahl) n.strahl.m.visible = Math.sin(n.strahl.t * 90) > -.3; if ((n.wt -= dt) < 0 && n.wort.length && !A.sz && !G.fest) { n.wt = 5.2; n.wort.shift()(); } brennt(dt); eis(dt); baelle(dt); gewitter(dt); rauchBild(dt);
    for (const q of [...n.blut]) if ((q.t -= dt) <= 0) { q.m.parent?.remove(q.m); n.blut = n.blut.filter(w => w !== q); } const hp = S().hp; if (n.hp - hp > 4 && !G.fest) lache(P.x, P.z); n.hp = hp; for (const e of O().fe) if ((e.hp <= 0 || e.tot) && !e.lache && !e.trug) { e.lache = 1; if (!['krieger', 'puppe', 'fleder', 'geist'].includes(e.art)) lache(e.x, e.z); }
  }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (S() && !S().mensch && n.r === O().gr && draussen()) schritt(dt); }; }
  { const a = G.bevoelkern; G.bevoelkern = r => { if (n.brand > 2 && n.rid === 'dorf' && S() && r !== 'dorf') { S().f.brand = S().tag; } a(r); pt = []; Object.assign(n, { r: O().gr, rid: r, ball: [], br: [], eis: [], blut: [], neb: [], da: [], asche: new Set(), wind: ((S()?.tag || 0) * 2.399) % 6.283, bl: rnd(16, 45), ruf: 0, brand: 0, strahl: null, hp: S()?.hp || 0 }); }; }
  { const a = G.dorfTag; G.dorfTag = b => { a?.(b); const s = S(); if (s?.f.brand && s.tag - s.f.brand < 2) { s.f.brand = 0; b.push(pick(['Am Markt riecht es nach Rauch. Keiner weiß, womit es anfing', 'Heute Nacht hat es gebrannt. Alle haben gelöscht, und keiner hat etwas anderes gesehen'])); } }; }
  return { n, REGEL, CH, alle, lerne, zuend, verpuffung, platzen, dampf, eisfleck, frost, lache, lenkt, verdeckt, strahl, regen, draussen, holz };
};
