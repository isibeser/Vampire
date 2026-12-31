if(window.FIGURFASSUNG!=='?v=39'&&location.search!=='?neu=39')location.replace(location.pathname+'?neu=39');
// Am Fenster: Wer nach Hause entkommt, ist noch nicht entkommen. Was der Gast in der ersten Nacht mit Mira gemacht hat, macht jetzt der Spieler.
// Man steht draußen und sieht hinein. Ziel ist, dass jemand von selbst ans Glas kommt und öffnet. Straße und Ausgänge stehen in beute.js.
window.baueFenster = function (A, G, H) {
  const { szene, ged, KAS, kamera, spaeter, folge } = H, { W, K, P, rnd, pick, clamp, sag, kasimir, sofort: erz } = A, L = G.leben, S = () => A.S, O = () => A.ort, el = id => document.getElementById(id);
  // Haus zur Tür: Raum und Spalte, vor der das Fenster sitzt. Die Kirche fehlt mit Absicht
  const HAUS = { 'Б': ['konrad', 3], 'Г': ['schmiede', 3], 'Д': ['amt', 5], 'Ж': ['krug', 4], 'З': ['naeherin', 3], 'А': ['walburga', 3] };
  let n = null;

  // ---------- Vor der Tür ----------
  const heim = k => { const w = L.wesen(k); return w && HAUS[w.von] ? w.von : null; };
  // Wer heute Nacht geflohen ist und noch wach liegt
  const wach = k => { const m = S().lt?.p?.[k]; return m && G.lehre.frei('fenster') && m.flucht === S().tag && m.fenster !== S().tag && L.lebt(k) && heim(k); };
  function vorTuer() { if (n || !L.offen() || !A.nacht() || O().rid !== 'dorf' || G.fest || A.sz || A.modus !== 'spiel') return null; const p = S().lt?.p; if (!p) return null; for (const k in p) if (wach(k)) { const t = O().tu.find(t => t.c === heim(k)); if (t && Math.hypot(t.x - t.dx * 1.2 - P.x, t.z - t.dz * 1.2 - P.z) < 2.6) return k; } return null; }
  { const a = G.vorrang; G.vorrang = () => { const g = a?.(); if (g) return g; const k = vorTuer(); if (!k) return null; const q = O().aktion(), std = Array.isArray(q?.[0]) ? q[0] : q; return [['Ans Fenster', () => beginne(k)], std || null]; }; }

  // ---------- Bühne ----------
  function beginne(k) {
    const c = heim(k), [r, sp] = HAUS[c], t = O().tu.find(t => t.c === c), m = L.merk(k), s = S(); m.fenster = s.tag; n = { k, name: L.name(k), w: L.wesen(k), tuer: [t.x - t.dx * 1.6, t.z - t.dz * 1.6], ry: Math.atan2(t.dx, t.dz), f: clamp(m.schreck || 30, 18, 60), pos: 0, folge: [], arten: {}, licht: 1, cd: 2.5, t: 0, still: 0, zahl: 0, ns: s.nichtSpeichern, zufall: 2 + (Math.random() * 2 | 0) };
    G.fest = true; A.stickAus(); K.stille(0); A.lid(1, 4); spaeter(.6, () => { s.nichtSpeichern = 1; G.ohneKasimir = true; O().starte('welt', r, [sp, 3, 0]); G.fest = true; A.lid(1, 99, 1); const los = () => O().kul?.wart ? spaeter(.2, los) : bau(r, sp); los(); });
  }
  function bau(r, sp) {
    const o = O(), z0 = o.Zz(0) + 1.1, x0 = o.X(sp), k = n.k, d = L.daten(k), neu = k.startsWith('neu'); n.gr = o.gr; n.x = x0; n.z = z0; o.npcs.slice().forEach(e => o.persoenlich(e)); document.querySelectorAll('#raum,#karte').forEach(q => q.style.opacity = 0);
    n.orte = [[x0 + (r === 'amt' ? 1.3 : -1.3), o.Zz(3) - .5], [x0 + .7, z0 + 4.1], [x0 - .25, z0 + 2.75], [x0 + .03, z0 + 1.42]]; const e = n.e = o.person(neu ? d.sex : window.TEXTE.leute[k].typ || k, neu ? d.i : 0, ...n.orte[0], { stumm: 1, fest: 1, n: n.name, tempo: 1.1, r: .1 }); e.blick = { x: x0, z: o.Zz(3) };
    P.x = x0; P.z = z0 + .4; P.v = 0;
    // Fensterkreuz und die dunkle Hauswand drum herum
    const f = o.mesh(b => { b.k(3); for (const s of [-1, 1]) b.box(0x3a281a, s * .56, 0, 0, .10, 1.42, .10).box(0x332216, 0, s * .70, 0, 1.22, .10, .10).box(0x3a281a, s * .27, 0, .01, .022, 1.36, .03); b.box(0x3a281a, 0, .34, .01, 1.06, .024, .03).box(0x2b1e14, 0, -.80, -.06, 1.44, .07, .24); b.k(2); for (const s of [-1, 1]) b.box(0x2c2620, s * 1.62, 0, .05, 2.02, 4, .06).box(0x2c2620, 0, s * 1.76, .05, 1.3, 2.02, .06); }, x0, 1.62, z0 + .80); n.rahmen = f; f.castShadow = false;
    n.glas = G.ersteNacht.glas(x0, 1.62, z0 + .82, Math.PI, 1.06, 1.36); n.glas.hell.value = .7; n.glas.nass.value = S().wetter === 'klar' ? .25 : 1; n.glas.warm.value = .8;
    n.kerze = o.lampe(x0 + (r === 'amt' ? 1.0 : 0), 1.25, o.Zz(3), 0xffa04a, 22, 11); n.kerze.wichtig = 9; o.lampe(x0 - .9, 2.3, z0 + .1, 0x8fb0d8, 2.2, 2.6); n.mond = o.lampe(x0 + .5, 2.0, z0 + .95, 0x9fc4ff, 0, 3.2); n.mond.wichtig = 9; A.lichtNeu(); A.buehne({ karte: .62, lampe: .7, mond: .6, umgeb: .6 }, 9, true);
    const hoch = innerHeight > innerWidth; n.bx = x0; n.bz = z0 + 3.4; kamera({ p: () => [x0 + Math.sin(n.t * .4) * .025, 1.63 + Math.sin(n.t * .9) * .012, z0 + .06], z: () => { const e = n?.e; if (e) { n.bx += (e.x - n.bx) * .05; n.bz += (e.z - n.bz) * .05; } return [x0 + (n.bx - x0) * .45, n.pos === 3 ? 1.50 : 1.42, n.bz]; }, f: hoch ? 60 : 50, ich: 1, atem: .01 });
    tafel(true); A.lid(0, 2.4); spaeter(1.4, () => { K.stille(1); erz(`${n.name}. Hinter dünnem Glas.`, 2.6); if (!S().f.fenster1) { S().f.fenster1 = 1; spaeter(3, () => { erz('Kasimir: „Du willst hinein. Also muss jemand öffnen.“', 3.2); K.murmel('Kasimir', 6); }); spaeter(6.6, () => { if (n && !n.zahl) { erz('Kasimir: „Und jetzt warte. Warten ist das Beste daran.“', 3.4); K.murmel('Kasimir', 7); } }); } });
  }

  // ---------- Die Knöpfe ----------
  const svg = p => `<svg viewBox="0 0 32 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const MITTEL = {
    hauch: { n: 'Hauchen', f: 8, i: svg('<path d="M4 10h14c4 0 4-6 0-6M4 16h20c5 0 5 7 0 7M4 22h9"/>') }, klopf: { n: 'Klopfen', f: 10, i: svg('<path d="M10 24V13a3 3 0 016 0v-3a3 3 0 016 0v9c0 4-3 6-6 6zM4 6l3 2M10 3l1 3M18 3l-1 3"/>') }, laden: { n: 'Laden', f: 17, i: '' }, licht: { n: 'Kerze', f: 14, i: '' }, name: { n: 'Name', f: 9, i: '' }, stille: { n: 'Stille', f: 4, i: '' }
  };
  for (const k of ['laden', 'licht', 'name', 'stille']) MITTEL[k].i = G.pirsch.MITTEL[k].i;
  function tafel(an) {
    let d = el('scheibe'); document.body.classList.toggle('amfenster', an); if (!an) { d?.remove(); return; } d?.remove(); d = document.createElement('div'); d.id = 'scheibe'; d.innerHTML = Object.keys(MITTEL).map(k => `<button data-k="${k}">${MITTEL[k].i}<span>${MITTEL[k].n}</span></button>`).join('') + '<button data-k="weg" class="weg">In den Schatten</button><button data-k="zeig" class="zeig" hidden>Zeig dich</button>'; document.body.append(d);
    d.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); K.click?.(); if (!n || n.cd > 0 || n.aus) return; b.dataset.k === 'weg' ? ende('weg') : b.dataset.k === 'zeig' ? zeig() : tu(b.dataset.k); });
  }
  const zeichne = () => { const d = el('scheibe'); if (!d) return; d.classList.toggle('warten', n.cd > 0); d.querySelector('.zeig').hidden = n.pos !== 3; d.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k; if (MITTEL[k]) b.classList.toggle('matt', k === 'licht' && !n.licht || n.folge.at(-1) === k && n.folge.at(-2) === k); }); };

  // ---------- Die Regie ----------
  const SAGT = {
    hauch: ['Das Glas beschlägt. Von außen.', 'Eine Hand hebt sich und lässt es bleiben.'], klopf: ['Zweimal. Wie Besuch.', 'Um diese Zeit klopft niemand Gutes.'], laden: ['Der Laden schlägt. Ein Stuhl fällt um.', 'Ein Schritt zurück. Noch einer.'],
    licht: ['Die Kerze geht aus. Drinnen atmet jemand schneller.', 'Dunkel. Jetzt sieht man besser hinaus.'], name: ['Der Kopf dreht sich zum Fenster.', 'Diese Stimme kennt niemand hier.'], stille: ['Nichts. Das ist schlimmer.', 'Drinnen wartet jemand auf das nächste Geräusch.']
  };
  const RUFT = [['Wer ist da?', 'Konrad?', 'Ist da jemand?'], ['Geh weg.', 'Ich mache nicht auf.', 'Ich habe nichts getan.'], ['Bitte nicht.', 'Vater unser im Himmel.', 'Nein. Nein.']];
  function ruft() { const q = RUFT[n.f > 66 ? 2 : n.f > 33 ? 1 : 0]; K.murmel(n.name, 4, n.e); erz(`„${pick(q)}“`, 2); }
  function geh(p) { p = clamp(p, 0, 3); const e = n.e; if (p === n.pos) return; n.pos = p; const [x, z] = n.orte[p]; e.fig.los(); e.blick = null; e.ziel = [x, z]; e.tempo = p > 1 ? .9 : n.f > 60 ? 2.2 : 1.2; e.da = () => { if (n) e.blick = p ? { x: n.x, z: n.z } : { x: n.x, z: O().Zz(3) }; }; }
  function tu(k) {
    const m = MITTEL[k], w = n.w; if (n.gregor > 0) return ertappt(); if (k === 'licht' && !n.licht) { K.falsch(); return sag('Es ist schon dunkel.', 1.5); } if (n.folge.at(-1) === k && n.folge.at(-2) === k) { K.falsch(); return sag(`Das kennt ${n.name} jetzt.`, 1.8); }
    const noch = n.folge.at(-1) === k; n.folge.push(k); n.arten[k] = 1; n.zahl++; n.cd = 2.1; let v = m.f * (w.furcht === k ? 1.7 : 1) * (noch ? .5 : 1) * (n.still && k !== 'stille' ? 2 : 1) * w.mut * (n.licht ? 1 : 1.2); if (k !== 'stille' && n.still) { n.still = 0; K.stille(1); }
    const vor = n.f; n.f = clamp(n.f + v, 0, 100); let zieh = 0; if (k === 'hauch') { n.hauch = 1.5; K.hauch(P); zieh = n.f < 62 ? 1 : 0; } if (k === 'klopf') { K.knock(2, P); A.ruettel(.05); zieh = noch ? 0 : 1; } if (k === 'laden') { K.laeden(P, 1); A.ruettel(.25); zieh = -1; } if (k === 'name') { K.whisper(P); zieh = n.f < 55 ? 2 : w.furcht === 'name' ? -1 : 1; } if (k === 'stille') { K.stille(0); n.still = 1; zieh = w.art === 'neugierig' || n.f < 40 ? 1 : 0; }
    if (k === 'licht') { n.licht = 0; n.kerze.int = 0; A.lichtNeu(); K.hauch(n.e); K.zisch?.(n.e); A.buehne({ karte: .10, lampe: .10, mond: .6, umgeb: .24 }, 3); n.dunkel = 7; } if (n.f > 82 && zieh > 0) zieh = -1;
    erz(k === 'name' ? `„${n.name.split(' ').at(-1)} …“` : pick(SAGT[k]), 2); spaeter(.8, () => { if (!n || n.aus) return; geh(n.pos + zieh); if (n.f >= 34 && vor < 34 || n.f >= 67 && vor < 67 || Math.random() < .3) ruft(); if (n.f >= 67) { K.gasp(); n.e.fig.spiel('schreck', { neu: 1 }); } if (n.f >= 100) return spaeter(.8, schrei); if (n.zahl === n.zufall) spaeter(1.6, zufall); });
  }
  // Jedes Fenster hat einen Augenblick, den niemand bestellt hat
  function zufall() {
    if (!n || n.aus || n.pos === 3) return; const q = pick(['katze', 'gregor', 'dunkel']); if (q === 'katze') { K.kratzen?.(P); erz('Auf dem Sims sitzt eine Katze. Sie sieht dich an.', 3); n.f = Math.max(12, n.f - 14); spaeter(1.4, () => { if (n && !n.aus) { erz(`${n.name} lacht. Leise und zu lange.`, 2.4); geh(n.pos + 1); } }); }
    if (q === 'gregor') { n.gregor = 4.2; K.step(1, 'stein', { x: P.x + 3, z: P.z - 4 }); erz('Stiefel auf Stein. Gregor. Nicht bewegen.', 3.4); for (let i = 0; i < 7; i++) spaeter(i * .55, () => n && K.step(1, 'stein', { x: P.x + 3 - i, z: P.z - 3 })); }
    // Hier erschrickt der Jäger: Drinnen geht das Licht aus, und das Gesicht ist schon da
    if (q === 'dunkel' && n.licht) { n.cd = 4; n.licht = 0; n.kerze.int = 0; A.lichtNeu(); K.hauch(n.e); A.buehne({ karte: .06, lampe: .06, mond: .4, umgeb: .16 }, 5); K.stille(0); erz(`${n.name} hat die Kerze selbst gelöscht.`, 2); n.dunkel = 9; const e = n.e; spaeter(1.2, () => { if (!n || n.aus) return; e.ziel = null; e.x = n.orte[3][0]; e.z = n.orte[3][1]; n.pos = 3; n.bx = e.x; n.bz = e.z; e.fig.g.visible = false; }); spaeter(2.7, () => { if (!n || n.aus) return; e.fig.g.visible = true; e.blick = { x: n.x, z: n.z }; e.ry = Math.PI; n.mond.int = 7; A.lichtNeu(); K.stich(.8); A.ruettel(.3); K.stille(1); }); }
  }

  // ---------- Vier Enden ----------
  function zeig() {
    if (n.gregor > 0) return ertappt(); n.aus = 1; tafel(false); const e = n.e, f = n.f; K.stille(0); K.whisper(P); n.mond.int = 9; A.lichtNeu(); e.blick = { x: n.x, z: n.z };
    if (f > 84) return spaeter(.7, schrei); if (f < 30) return spaeter(.8, () => { K.murmel(n.name, 5, e); erz(`„Ach, du bist das. Hast du mich erschreckt.“`, 3); spaeter(2.8, () => ende('gruss')); });
    e.fig.spiel('hypnose', { neu: 1 }); folge([1.4, () => { erz(pick(['Die Hand geht zum Riegel. Niemand hat es ihr gesagt.', 'Der Riegel geht auf. Von innen.']), 3); K.riegel?.(e); }], [2.2, () => { K.creak(e); A.lid(1, 3); }], [.9, () => ende('offen')]);
  }
  function schrei() { if (!n) return; n.aus = 1; tafel(false); K.cry(n.e); A.ruettel(.3); n.e.fig.spiel('schreck', { neu: 1 }); erz(`„${n.w.art === 'fromm' ? 'Herr, hilf!' : 'Hilfe! Gregor!'}“`, 2.4); A.verdacht(9); const m = L.merk(n.k); m.furcht = 100; G.fahndung?.steige(); spaeter(2.2, () => ende('schrei')); }
  function ertappt() { n.aus = 1; tafel(false); K.stich(.6); erz('Gregor: „He! Weg vom Fenster!“', 2.4); A.verdacht(14); G.fahndung?.steige(null, .08); spaeter(2.2, () => ende('gregor')); }
  function ende(wie) {
    const q = n, s = S(), m = L.merk(q.k); q.aus = 1; tafel(false); A.lid(1, 3); m.furcht = clamp(m.furcht + q.f * .3, 0, 100); m.mittel = { hauch: 'stille', klopf: 'schritte' }[q.folge.at(-1)] || q.folge.at(-1) || m.mittel; m.nacht = s.tag;
    spaeter(.7, () => { A.buehne(); G.kam = null; G.ich = false; G.fov = 0; G.ohneKasimir = false; if (q.ns) s.nichtSpeichern = q.ns; else delete s.nichtSpeichern; n = null; document.querySelectorAll('#raum,#karte').forEach(q => q.style.opacity = ''); O().starte('welt', 'dorf', [12, 8, 0]); P.x = q.tuer[0]; P.z = q.tuer[1]; P.ry = q.ry; A.cv.yaw = q.ry + Math.PI; kamera(); K.stille(1); G.fest = false; A.lid(0, 2.4);
      if (wie === 'offen') return G.pirsch.oeffnet(q.k, q.f, q.arten); A.speichern(); if (wie === 'schrei') spaeter(1, () => sag('In drei Häusern geht Licht an.', 3)); if (wie === 'gruss') spaeter(1, () => szene([KAS('Jemand hat aufgemacht und gelächelt. Weißt du noch, wer das immer zuerst tut?')], null)); });
  }

  // ---------- Jeder Augenblick ----------
  { const a = G.schritt; G.schritt = dt => { a(dt); if (!n) return; if (n.gr && O().gr !== n.gr) return void abbruch(); if (!n.e) return; n.t += dt; n.cd -= dt; n.glas.t.value += dt; if (n.gregor > 0 && (n.gregor -= dt) <= 0) erz('Die Stiefel gehen weiter.', 2);
    n.hauch = Math.max(0, (n.hauch || 0) - dt * .28); n.glas.f1.value.set(-.05, .02 - (n.pos === 3 ? .1 : 0), .16 + .10 * Math.min(1, n.hauch), Math.min(1, n.hauch)); const nah = n.pos === 3 && !n.e.ziel ? 1 : 0; n.glas.f0.value.set(.06, -.03, .10 + .05 * n.f / 100, lerp_(n.glas.f0.value.w, nah * (.35 + .35 * Math.max(0, Math.sin(n.t * (2 + n.f * .05)))), dt * 4)); n.mond.int += ((n.pos === 3 ? 6.5 : n.licht ? 0 : 2.4) - n.mond.int) * Math.min(1, dt * 2); if (n.licht) n.kerze.int = 22 + Math.sin(n.t * 13) * 1.2;
    if (!n.aus && !n.licht && (n.dunkel -= dt) < 0) { n.licht = 1; A.lichtNeu(); K.zunder?.(n.e); A.buehne({ karte: .62, lampe: .7, mond: .6, umgeb: .6 }, 2); if (n.pos < 3) geh(0); }
    if (!n.aus) { n.f = Math.max(0, n.f - dt * (n.licht ? 1.7 : .5)); if (n.f < 6 && n.zahl > 1 || n.t > 100) { n.aus = 1; tafel(false); n.kerze.int = 0; A.lichtNeu(); erz('Drinnen geht das Licht aus. Jemand schläft trotzdem ein.', 3); spaeter(2.6, () => ende('schlaf')); return; } }
    if ((n.hz = (n.hz || 0) - dt) < 0) { n.hz = .95 - n.f * .006; K.heart(clamp(.2 + n.pos * .12, 0, .7)); } zeichne(); }; }
  const lerp_ = (a, b, k) => a + (b - a) * Math.min(1, k);
  function abbruch() { tafel(false); if (n.ns) S().nichtSpeichern = n.ns; else delete S().nichtSpeichern; G.ohneKasimir = false; document.querySelectorAll('#raum,#karte').forEach(q => q.style.opacity = ''); n = null; }
  { const a = G.lade; G.lade = () => { if (n) { tafel(false); G.kam = null; G.ich = false; G.ohneKasimir = false; n = null; } a?.(); }; }
  return { get n() { return n; }, beginne, tu, zeig, wach, MITTEL };
};
