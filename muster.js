if(window.FIGURFASSUNG!=='?v=39'&&location.search!=='?neu=39')location.replace(location.pathname+'?neu=39');
// Was das Dorf glaubt: Aus deinen Taten wird eine Erklärung, aus der Erklärung ein Lied, und beides verändert, wie sich Rabenfurt verhält.
// Stand in S.mu: taten (schreibt beute.js), theorie, name, seit, lenk (vom Spieler gelegte Fährte), stumm, lied, vogt (ermittlerin.js).
window.baueMuster = function (A, G, H) {
  const { szene, ged, du, KAS, kamera, spaeter, wahl, mk, teil } = H, { THREE, W, K, P, cv, pick, clamp, sag, kasimir, sofort: erz } = A, S = () => A.S, O = () => A.ort, L = G.leben, M = window.baueMoritat(A);
  const NACHT = 260, weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), pos = (i, j) => [O().X(i), O().Zz(j)];
  const MU = () => { const m = S().mu ||= {}; m.taten ??= []; m.theorie ??= ''; m.name ??= ''; m.seit ??= 0; m.lenk ??= null; m.stumm ??= 0; m.nadel ??= 0; m.koeder ??= 0; m.vogt ??= 0; m.lied ??= null; m.frueher ??= []; return m; };
  const offen = () => L.offen(), imDorf = () => O().id === 'welt' && O().rid === 'dorf';

  // ---------- Von Taten zu einer Meinung ----------
  // Je Mensch und Nacht zählt nur das Schlimmste. Was vergessen gemacht oder von der Karte genommen wurde, zählt nicht
  const RANG = { getoetet: 3, entkommen: 2, schluck: 1 };
  function spuren(tage = 10) {
    const s = S(), l = MU().taten.filter(t => s.tag - t.n < tage && !t.weg), aus = new Map(); for (const t of l) { const k = t.wer + t.n; if (t.art === 'vergessen') { aus.delete(k); continue; } if (RANG[t.art] && (RANG[aus.get(k)?.art] || 0) < RANG[t.art]) aus.set(k, t); } return [...aus.values()];
  }
  const feld = t => [t.i ?? Math.round(t.x / 2.2 + 14.5), t.j ?? Math.round(t.z / 2.2 + 10)];
  function platz(t) { const [i, j] = feld(t); if (t.wald || i < 4 || i > 26 || j > 17 || j < 2) return 'wald'; if (Math.hypot(i - 12, j - 9) < 3.6) return 'brunnen'; if (Math.hypot(i - 23, j - 5) < 3.4) return 'kirche'; if (Math.hypot(i - 9, j - 14) < 3.2) return 'krug'; return 'gasse'; }
  // Drei ähnliche Taten sind ein Muster. Das Seltenste, was sie gemeinsam haben, gibt den Namen
  const NAMEN = { licht: 'der Laternenmann', name: 'der Rufer', schritte: 'der Nachgänger', laden: 'der Klopfer', gestalt: 'der lange Herr', stille: 'der Leise', spurlos: 'der Schneider', brunnen: 'der Brunnenmann', kirche: 'der letzte Beter', krug: 'der späte Gast', wald: 'der Mann vom Waldrand', 1: 'der Kavalier', 0: 'der Gevatter' };
  function merkmal(l) {
    const z = f => { const n = {}; for (const t of l) { const w = f(t); if (w != null && w !== '') n[w] = (n[w] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1])[0] || ['', 0]; };
    for (const [art, f] of [['mittel', t => t.mittel?.at(-1)], ['spurlos', t => t.spurlos ? 'spurlos' : null], ['ort', t => { const p = platz(t); return p === 'gasse' || t.bett ? null : p; }]]) { const [w, n] = z(f); if (n >= (art === 'spurlos' ? 5 : 3) && n >= l.length * .5) return { art, wert: w, n, name: NAMEN[w] }; }
    const [w, n] = z(t => t.frau ? 1 : 0); return n >= 3 && n === l.length ? { art: 'frau', wert: +w, n, name: NAMEN[w] } : null;
  }
  const zeugen = () => Object.entries(L.LT().p).filter(([k, q]) => L.lebt(k) && q.weiss.some(w => w.was === 'gesicht' && S().tag - w.n < 10)).map(([k]) => k);
  function werte() {
    const m = MU(), l = spuren(), da = l.filter(t => t.art === 'getoetet' && !t.spurlos), me = merkmal(l), w = {
      woelfe: da.reduce((a, t) => a + (t.wald ? 4 : platz(t) === 'wald' ? 2.2 : 0), 0), seuche: l.filter(t => t.art === 'schluck').length * 1.8, fort: l.filter(t => t.spurlos).length * 1.8,
      moerder: me ? 2 + me.n * 1.3 : 0, vampir: zeugen().length * 2.3 + da.filter(t => !t.wald).length * 1.5 + (S().verdacht > 70 ? 2 : 0) };
    if (m.lenk && m.lenk.bis > S().tag) w[m.lenk.th] += m.lenk.k; if (m.theorie) w[m.theorie] += 1.4; return { w, l, me };
  }
  function deute() {
    const m = MU(), { w, l, me } = werte(), [th, n] = Object.entries(w).sort((a, b) => b[1] - a[1])[0], neu = l.length >= 3 && n >= 5 ? th : l.length ? m.theorie && w[m.theorie] > 3 ? m.theorie : '' : ''; const name = neu === 'moerder' ? me?.name || m.name || 'der Fremde' : '';
    m.merk = neu === 'moerder' && me ? { art: me.art, wert: me.wert } : null; if (neu === m.theorie && name === m.name) return false; if (m.theorie && neu !== m.theorie) m.frueher = [...m.frueher.filter(q => q !== m.theorie), m.theorie].slice(-3); m.theorie = neu; m.name = name; m.seit = S().tag; m.neu = 1; m.lied = null; return true;
  }
  const th = () => offen() ? MU().theorie : '';

  // ---------- Wie sich das Dorf danach verhält ----------
  const WORT = { woelfe: 'Wölfe', seuche: 'Ein Fieber', fort: 'Alle laufen davon', moerder: 'Ein Mörder', vampir: 'Der Herr von der Burg', '': 'Noch nichts' };
  // Wen das Muster trifft, der ändert sein Leben: geht zu zweit und trägt Silber
  const betrifft = k => { const m = MU(); if (th() !== 'moerder' || !m.merk) return false; return m.merk.art === 'frau' ? (L.frau(k) ? 1 : 0) === m.merk.wert : true; };
  // Eine Methode, von der alle singen, wirkt nur noch halb
  const kennt = mittel => th() === 'moerder' && MU().merk?.art === 'mittel' && MU().merk.wert === mittel;
  const wieviele = () => ({ seuche: 1, vampir: 2, fort: 4 }[th()] || 3);
  const koederNacht = () => th() === 'moerder' && S().tag > MU().seit && S().tag - MU().koeder >= 4;
  const MACHT = { woelfe: g => { g.zu('rudel', -5); g.kraft('rudel', -3); }, seuche: g => g.kraft('mensch', -2), fort: g => { g.zu('gilde', -4); g.bz('mensch', 'gilde', -5); }, moerder: g => g.kraft('mensch', 2), vampir: g => { g.kraft('orden', 3); g.zu('mensch', -3); } }, RUHE = { woelfe: -6, seuche: -5, fort: -5, moerder: 2, vampir: 5 };
  function morgen() { const m = MU(); deute(); const t = m.theorie; G.fahndung?.begrenze(); if (!t) return; A.verdacht(RUHE[t]); if (G.geflecht?.offen()) MACHT[t](G.geflecht); }
  { const a = G.phaseNeu; G.phaseNeu = () => { a?.(); if (offen() && S().phase === 'tag') morgen(); }; }

  // Der Bote schreibt auf, was alle schon wissen
  const KOPF = {
    woelfe: ['Der Wald kommt näher', 'Rupert führt die Treibjagd. Wer etwas findet, soll es zudecken und rufen.'], seuche: ['Bleich ist kein Teint', 'Wer am Hals juckt, bleibt zu Hause. Wer lächelt und nicht isst, auch.'],
    fort: ['Schon wieder einer verreist', 'Der Bürgermeister bittet alle, die fortgehen, sich vorher abzumelden. Auch nachts.'], vampir: ['Der Herr lädt nie zum Essen ein', 'Der Pfarrer verleiht Kreuze. Bisher kam eines zurück. Es war verbogen.'], '': ['Man grüßt wieder', 'Seit Tagen ist nichts geschehen. Die Leute wissen nicht, worüber sie reden sollen.']
  };
  const MERK = { licht: 'Immer geht vorher das Licht aus. Die Kinder schlafen jetzt bei Lampe.', name: 'Er ruft jeden beim Namen. Die Leute grüßen sich nur noch mit „He“.', schritte: 'Man hört ihn, aber einen Schritt zu spät.', laden: 'Er klopft mit fremden Läden. Wer nachsieht, sieht nichts. Das ist er.', gestalt: 'Er steht erst da. Dann steht er hier.', stille: 'Wenn die Hunde schweigen, ist er schon in der Gasse.', spurlos: 'Er lässt nichts liegen. Nicht einmal einen Knopf.', 1: 'Er wartet nur auf Frauen. Sie gehen jetzt zu dritt. Gezählt wird unterwegs.', 0: 'Er wartet nur auf Männer. Der Krug schließt um acht. Drei Stühle bleiben oben.' };
  G.schlagzeile = () => { if (!offen()) return null; const m = MU(); if (!m.neu) return null; m.neu = 0; if (m.theorie === 'moerder') return [`„${gross(m.name)}“`, `So nennen sie ihn seit gestern. ${MERK[m.merk?.wert] || 'Er kommt immer an denselben Ort. Und keiner geht mehr hin.'}`]; return m.theorie || m.frueher.length ? KOPF[m.theorie] : null; };
  const gross = t => t.charAt(0).toUpperCase() + t.slice(1);

  // Was sie sagen, wenn man sie am Tag anspricht
  const REDE = {
    woelfe: ['Der Wolf stand am Zaun. Er hat gewartet, bis ich fertig war.', 'Wir gehen am Sonntag alle in den Wald. Mit Töpfen.', 'Seit wann machen Wölfe die Tür wieder zu?', 'Nimm den Hund mit rein. Und dann nimm ihn nicht mit rein.'],
    seuche: ['Bleib da drüben. Du bist auch so blass.', 'Riech mal. Essig. Alles riecht nach Essig.', 'Es fängt am Hals an. Zeig deinen Hals.', 'Die Suppe stellen wir ihnen vor die Tür. Am Morgen ist sie noch da.'],
    fort: ['Erst der Hut, dann der Mann. So fängt es an.', 'Wenn du gehst, sag es. Bitte. Einer muss es sagen.', 'Drei Betten sind leer. Die Straße hat keine Spur.', 'Sie schreiben bestimmt. Alle schreiben irgendwann.'],
    moerder: ['{T} war gestern bei meiner Schwester. Sie hat keine Schwester. Ich meine: ich.', 'Geh nicht allein. Auch nicht mit mir.', 'Er grüßt freundlich, sagt man. Du grüßt auch freundlich.', 'Ich zähle abends die Türen. Es sind immer gleich viele. Noch.'],
    vampir: ['Komm in die Sonne. Nur einen Schritt.', 'Hast du heute schon etwas gegessen? Hier. Iss.', 'Ich habe dich noch nie blinzeln sehen.', 'Der Pfarrer sagt, ich soll dich nicht hereinbitten. Also: Bleib draußen.']
  };
  const EIGEN = { rupert: { woelfe: 'Das waren keine Wölfe. Wölfe decken keinen zu.' }, benedikt: { vampir: 'Ich habe den Messwein geweiht. Zweimal. Zur Sicherheit.' }, adelheid: { moerder: 'Ich nähe jetzt Taschen für Messer. Unter jede Schürze.' }, veit: { fort: 'Er schuldet mir noch drei Bier. So einer geht nicht einfach.' }, walburga: { seuche: 'Fieber macht heiß. Die sind alle kalt, Junge.' } };
  { const a = G.rede; G.rede = e => { const g = a?.(e), t = offen() && e.p && S().phase === 'tag' ? MU().theorie : ''; if (g || !t || !L.wesen(e.p)) return g; const q = L.merk(e.p); if (q.meint === S().tag) return g; q.meint = S().tag; return [{ w: e.n, an: e, t: (EIGEN[e.p]?.[t] || pick(REDE[t])).replace('{T}', gross(MU().name)) }]; }; }
  { const a = G.dorfTag; G.dorfTag = b => { a?.(b); if (!offen()) return; const m = MU(); if (m.stumm > S().tag) b.push('Philine Zeisig bewegt den Mund. Den Rest singen die Leute'); }; }
  { const a = G.aufgaben; G.aufgaben = n => { const l = a(n); if (offen() && MU().taten.length) l.push(['Was das Dorf glaubt', MU().theorie ? `${MU().theorie === 'moerder' ? gross(MU().name) : WORT[MU().theorie]}. So erzählen sie es. Auf dem Markt gibt es ein Lied darüber, im Krug eine Karte.` : 'Noch hat niemand eine Erklärung.', 0]); return l; }; }

  // ---------- Was man im Dorf davon sieht ----------
  const n = { fallen: [], saengerin: null, tafel: null, lied: null, chor: 0 };
  const tueren = () => (O().tu || []).filter(d => d.art === 'haus' && d.dx != null && d.zu !== 'heim');
  function zeichen() {
    const t = th(), { cyl, SPH } = A.W.bauzeug; n.fallen = []; if (!t) return;
    // Kreide und eine Kerze, wo zuletzt jemand lag
    const letzte = spuren().filter(q => q.art === 'getoetet' && !q.spurlos).at(-1); if (letzte) { const [x, z] = pos(...feld(letzte)); O().mesh(b => { b.k(8); for (let i = 0; i < 18; i++) { const w = i / 18 * 6.283, r = .62 + Math.sin(w * 2) * .2; b.box(0xd9d6c8, Math.cos(w) * r * .7, .03, Math.sin(w) * r * 1.4, .16, .012, .05, 0, -w, 0); } b.add(cyl(.05, .06, 8), 0xd8cfae, .3, .12, -.2, 0, 0, 0, 1, .22, 1); }, x, 0, z); O().glut(x + .3, .32, z - .2, 0xffb050, .6, .9); }
    if (t === 'woelfe') {
      const [fx, fz] = pos(13.4, 8.1); O().mesh(b => { b.k(3); for (const a of [-1.1, 1.1]) b.box(0x3b2a1f, a, .95, 0, .1, 1.9, .1); b.box(0x3b2a1f, 0, 1.85, 0, 2.4, .08, .08).k(7); for (const a of [-.62, .05, .7]) b.box(0x4a4640, a, 1.28, .04, .46, 1.05, .07, 0, 0, a * .05).add(SPH, 0x3a3733, a, 1.86, .1, 0, 0, 0, .13, .11, .19).box(0x4a4640, a, .62, .04, .1, .5, .05); }, fx, 0, fz);
      for (const [i, j] of [[3, 11], [5, 18.4], [14, 18.6], [23, 18.4]]) { const [x, z] = pos(i, j), m = O().mesh(b => { b.k(8).add(new THREE.TorusGeometry(.34, .025, 5, 16), 0x5a5f64, 0, .07, 0, Math.PI / 2, 0, 0); for (let q = 0; q < 12; q++) { const w = q / 12 * 6.283; b.add(new THREE.ConeGeometry(.03, .16, 4), 0x8a9096, Math.cos(w) * .34, .14, Math.sin(w) * .34, Math.sin(w) * -.5, 0, Math.cos(w) * .5); } }, x, 0, z); n.fallen.push({ x, z, m }); }
      for (const [i, j, w] of [[4.4, 17.4, 2.6], [22.4, 17.6, .4]]) { const e = O().person('jaeger', i | 0, ...pos(i, j), { n: 'Treiber', fest: 1, fest_: 1, treiber: 1 }); e.ry = w; }
    }
    if (t === 'seuche') for (const d of tueren()) { const x = d.x - d.dx * .22, z = d.z - d.dz * .22, m = O().mesh(b => b.k(0).box(0xe8e2d0, 0, 0, 0, .5, .09, .02, 0, 0, .78).box(0xe8e2d0, 0, 0, 0, .5, .09, .02, 0, 0, -.78).k(3).box(0xb09a58, .75, -.95, .1, .32, .5, .3), x, 1.35, z); m.rotation.y = Math.atan2(-d.dx, -d.dz); }
    if (t === 'seuche') for (const [i, j] of [[10, 9], [16, 11]]) { const [x, z] = pos(i, j); O().mesh(b => b.k(8).add(cyl(.34, .2, 12), 0x2a2c30, 0, .62, 0, 0, 0, 0, 1, .3, 1).add(cyl(.05, .3, 8), 0x2a2c30, 0, .24, 0, 0, 0, 0, 1, .5, 1), x, 0, z); O().glut(x, .85, z, 0x9fd06a, 1.1, .5); if (A.nacht()) O().lampe(x, 1, z, 0x9fd06a, 7, 7); n.rauch = [...n.rauch || [], [x, z]]; } else n.rauch = [];
    if (t === 'fort') { const l = spuren().filter(q => q.spurlos).slice(-4), [x, z] = pos(14.2, 9.6); O().mesh(b => { b.k(3).box(0x3b2a1f, 0, 1, 0, .14, 2, .14).box(0x5a4028, 0, 1.42, .06, 1.5, 1, .06).k(0); for (let i = 0; i < 6; i++) b.box(i % 3 ? 0xd8cfb4 : 0xc9bd98, -.5 + i % 3 * .5, 1.65 - (i / 3 | 0) * .46, .1, .36, .4, .012, 0, 0, (i * 37 % 7 - 3) * .03); }, x, 0, z); G.stelle(14.2, 9.9, 'Zettel lesen', () => szene([ged(l.length ? `„${l.map(q => L.name(q.wer)).join(', ')}. Wer etwas weiß, klopfe bitte.“` : '„Wer geht, soll wenigstens schreiben.“'), ged(pick(['Jemand hat eine Blume dazugesteckt.', 'Auf der Rückseite steht: Suppe ist warm.', 'Unten ist noch Platz für Namen.']))], null, { mono: 1 }), { rid: 'dorf', w: 1.9 }); }
    if (t === 'moerder') for (const d of tueren()) for (const s of [-1, 1]) { const x = d.x - d.dx * .5 + d.dz * s * .85, z = d.z - d.dz * .5 + d.dx * s * .85; O().mesh(b => b.k(3).add(cyl(.05, .06, 8), 0xd8cfae, 0, .1, 0, 0, 0, 0, 1, .2, 1), x, 0, z); O().glut(x, .3, z, 0xffb050, .55, .9); }
    if (t === 'vampir') for (const d of tueren()) { const x = d.x - d.dx * .26, z = d.z - d.dz * .26, m = O().mesh(b => { b.k(0); for (let i = 0; i < 9; i++) { const a = -.8 + i * .2; b.add(SPH, i % 2 ? 0xe6dcc4 : 0xd2c4a4, a, 2.28 - Math.cos(a * 1.8) * .22, .02, 0, 0, 0, .07, .08, .07); } }, x, 0, z); m.rotation.y = Math.atan2(-d.dx, -d.dz); }
  }
  function schrittDorf(dt) {
    for (const f of n.fallen) if (!f.zu && P.nebel <= 0 && !(P.hoch > 0) && Math.hypot(P.x - f.x, P.z - f.z) < .55) { f.zu = 1; f.m.scale.set(1, 3.4, .35); K.clank(f); K.genick?.(); A.schmerz(9, f); A.ruettel(.4); sag('Eine Wolfsfalle. Für den Falschen.', 3); }
    if (n.rauch?.length && (n.rt = (n.rt || 0) - dt) < 0) { n.rt = .7; for (const [x, z] of n.rauch) if (Math.hypot(P.x - x, P.z - z) < 22) W.blut?.staub?.(x, 1.1, z, 1, .8, [.24, .30, .16], .3); }
  }

  // ---------- Philine Zeisig und ihre Bilder ----------
  const zeugeNeu = () => zeugen().at(-1) || null;
  function lied() { const m = MU(); if (!m.lied || m.lied.tag !== S().tag && spuren().length !== m.lied.n) { const l = spuren(); m.lied = { tag: S().tag, n: l.length, th: m.theorie, t: l.slice(-3).map(t => ({ wer: t.wer, frau: t.frau, art: t.art, mittel: t.mittel, wald: t.wald, spurlos: t.spurlos, bett: t.bett })), zeuge: zeugeNeu(), name: m.name }; } const q = m.lied; return M.dichte(q.t, q.th, { titel: q.name, zeuge: q.zeuge, name: k => L.name(k).split(' ').at(-1) }); }
  const ORT_ = [20.4, 9.2];
  function buehne_() {
    n.saengerin = n.tafel = null; if (!MU().taten.length) return; const [x, z] = pos(...ORT_), l = lied(), t = M.tafel(l), ry = -Math.PI / 2, g = O().mesh(b => { b.k(3); for (const a of [-1.42, 1.42]) b.box(0x3b2a1f, a, 1.5, -.06, .1, 3, .1); b.box(0x3b2a1f, 0, 2.98, -.06, 3.1, .1, .12).box(0x2a1d15, 0, 1.92, -.05, 2.78, 2.02, .05).box(0x4e3a28, 0, .16, .9, 2.6, .3, 1.1).box(0x8a6a40, 1.62, 1, .1, .035, 2.1, .035, .12, 0, .1); }, x, 0, z); g.rotation.y = ry; g.castShadow = true;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 2.62 * t.h / t.b), new THREE.MeshStandardMaterial({ map: t.t, roughness: 1, emissive: 0xffffff, emissiveMap: t.t, emissiveIntensity: .5 })); f.position.set(0, 1.92, -.015); g.add(f); n.tafel = { x, z, ry, mitte: t.mitte, b: 2.62, h: 2.62 * t.h / t.b, l };
    const e = O().person('saengerin', 1, x - .85, z + 1.72, { n: 'Philine Zeisig', fest: 1, fest_: 1, zeisig: 1, gr: 1 }); e.ry = ry; n.saengerin = e; if (A.nacht()) { const a = O().lampe(x - 1.3, 2.7, z, 0xffb060, 15, 9); a.wichtig = 1; O().glut(x - .2, 3.1, z - 1.35, 0xffb050, .8, .9); O().glut(x - .2, 3.1, z + 1.35, 0xffb050, .8, .9); }
    const st = G.stelle(0, 0, MU().stumm > S().tag ? 'Die Tafel ansehen' : 'Der Moritat zuhören', () => singen(), { rid: 'dorf', w: 2.7 }); st.x = x - 1.9; st.z = z + .4;
  }
  // Der Rahmen steht: Kamera von Bild zu Bild, darunter die Verse. Antippen blättert, „Genug“ hört auf
  const el = document.getElementById('lied');
  function singen() {
    const t = n.tafel; if (!t || n.lied) return; const stumm = MU().stumm > S().tag; if (stumm) return nurBild(); G.fest = true; G.pWeg = 1; A.stickAus(); n.lied = { i: -1, teil: 0, t: 0, l: t.l }; MU().gehoert = S().tag; const w = t.ry;
    kamera({ p: () => { const q = n.lied, k = innerHeight > innerWidth, m = q?.i >= 0 ? t.mitte[q.i] : [0, 0], d = q?.i >= 0 ? k ? 1.55 : 1.75 : k ? 3.9 : 2.9, a = m[0] * t.b * (q?.i >= 0 ? .9 : 0); return [t.x + Math.sin(w) * d + Math.cos(w) * a, 1.75 + m[1] * t.h * .5, t.z + Math.cos(w) * d - Math.sin(w) * a]; }, z: () => { const q = n.lied, k = innerHeight > innerWidth, m = q?.i >= 0 ? t.mitte[q.i] : [0, 0], a = m[0] * t.b; return [t.x + Math.cos(w) * a, 1.92 + m[1] * t.h - (q?.i >= 0 ? k ? .16 : .13 : .1), t.z - Math.sin(w) * a]; }, f: 44, weich: 3.2, atem: .006 });
    n.saengerin.fig.spiel('geste1', { neu: 1 }); el.hidden = false; el.className = ''; el.innerHTML = `<b>${t.l.titel}</b>`; K.stille(0);
  }
  function nurBild() { szene([ged('Philine öffnet den Mund. Es kommt nichts.'), ged('Sie zeigt auf das erste Bild. Dann auf mich.')], null, { mono: 1 }); }
  function strophe(i) { const q = n.lied, s = q.l.strophen[i]; q.i = i; q.teil = 0; q.t = 0; q.bis = M.singe(q.l.th, 0, null, 1); n.saengerin?.fig.spiel(i % 2 ? 'geste2' : 'geste1', { neu: 1 }); el.innerHTML = s.z.map(z => `<p>${z}</p>`).join(''); zeile(0); }
  const zeile = a => [...el.children].forEach((p, i) => { if (i === a || i < a) p.classList.add('an'); });
  function liedSchritt(dt) {
    const q = n.lied; q.t += dt; if (q.i < 0) { if (q.t > 2.2) strophe(0); return; } const halb = q.bis * .48; if (q.t > halb) zeile(q.teil * 2 + 1); if (q.t < q.bis) return; if (!q.teil) { q.teil = 1; q.t = 0; q.bis = M.singe(q.l.th, 1, null, 1); zeile(2); return; } if (q.t < q.bis + .5) return; q.i + 1 < q.l.strophen.length ? strophe(q.i + 1) : liedAus(); }
  function weiterLied() { const q = n.lied; if (!q || q.t < .25) return; if (q.i < 0) return strophe(0); q.i + 1 < q.l.strophen.length ? strophe(q.i + 1) : liedAus(); }
  function liedAus(still) { if (!n.lied) return; n.lied = null; G.pWeg = 0; el.hidden = true; kamera(); K.stille(1); G.fest = false; if (!still) spaeter(.35, danach); }
  el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); weiterLied(); }); document.getElementById('liedAus').addEventListener('click', () => liedAus()); addEventListener('keydown', e => { if (n.lied && [' ', 'Enter', 'e', 'E'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); weiterLied(); } if (n.lied && e.key === 'Escape') liedAus(); }, true);
  const ZWEITE = { woelfe: 'Wölfe also. Wölfe reimen sich gut.', seuche: 'Fieber. Da tanzt keiner, aber alle hören zu.', fort: 'Die Straße. Ein trauriges Lied. Traurige zahlen besser.' };
  function danach() {
    if (A.sz || G.fest || A.modus !== 'spiel') return; const s = S(), m = MU(), e = n.saengerin, erst = !s.f.zeisig1; s.f.zeisig1 = 1; s.muenzen ??= 0; const geld = m.bezahlt ? 30 : 20, blut = 12;
    const frage = () => wahl('Philine Zeisig', m.theorie === 'vampir' ? 'Sie sieht dir auf den Mund, nicht in die Augen.' : 'Sie hält dir den Hut hin. Die Leute sehen zu.', [['Ein anderes Lied kaufen', s.muenzen < geld ? `Kostet ${geld} Münzen. So viel hast du nicht.` : `${geld} Münzen. Morgen singt sie, was du willst.`, '', s.muenzen < geld], ['Laut lachen', s.verdacht < 45 ? 'Ein Lied, über das man lacht, glaubt keiner.' : 'Du müsstest der Erste sein, der lacht.'], ['Ihr die Stimme nehmen', s.blut < blut ? 'Dafür fehlt dir Blut.' : `${blut} Blut. Sie bleibt am Leben, das Lied auch.`, 'red', s.blut < blut], ['Weitergehen', '', 'quiet']], k => {
      if (k === 0) return wahl('Was soll sie singen?', 'Philine spitzt schon den Stift.', [['Von Wölfen', 'Dann ziehen sie in den Wald. Das Rudel wird es merken.'], ['Von einem Fieber', 'Dann bleiben sie nachts zu Hause.'], ['Von der langen Straße', 'Dann sind die Verschwundenen nur verreist.'], ['Doch nichts', '', 'quiet']], q => { const w = ['woelfe', 'seuche', 'fort'][q]; if (!w) return; s.muenzen -= geld; m.bezahlt = 1; lenke(w, 5, 14); K.muenzen?.(); K.fund?.(); szene([{ w: e.n, an: e, t: ZWEITE[w] }], () => A.speichern()); });
      if (k === 1) { K.murmel('Kasimir', 3, P); if (s.verdacht < 45) { A.verdacht(-9); m.lenk = null; m.lied = null; m.ausgelacht = s.tag; return szene([ged('Einer lacht mit. Dann zwei. Dann alle.'), { w: e.n, an: e, t: 'Morgen lacht ihr nicht mehr.' }], () => A.speichern()); } A.verdacht(7); for (const q of O().npcs) if (weit(q, P) < 14 && q.p) q.blick = P; K.stille(0); return szene([ged('Ich lache. Sonst lacht niemand.'), ged('Sie sehen mir alle auf die Zähne.')], () => { K.stille(1); A.speichern(); }, { mono: 1 }); }
      if (k === 2) { A.blut(-blut); mk(-4); m.stumm = s.tag + 4; m.chor = s.tag; K.hum?.(e); e.fig.spiel('hypnose', { neu: 1 }); return szene([du('Das Lied ist zu Ende.'), ged('Sie singt weiter. Man sieht es an den Lippen.')], () => { e.fig.los(); A.neuLaden(); A.speichern(); }); } });
    if (!erst) return frage(); szene([{ w: e.n, an: e, t: 'Ich singe nur, was passiert ist. Ich mache es nur schöner.' }, KAS('Beim letzten Vers sehen alle zum Berg. Hast du das gesehen?')], frage);
  }
  // Eine Lüge ist genau so stark, dass sie heute gewinnt (höchstens `most`). Jede neue Tat danach arbeitet gegen sie
  function lenke(th, k, most) { const m = MU(); m.lenk = null; const { w } = werte(); m.lenk = { th, bis: S().tag + 4, k: Math.max(k, Math.min(most, Math.max(...Object.values(w)) - w[th] + .6)) }; }

  // Wer ihr die Stimme nimmt, hört das Lied am nächsten Tag von allen. Sie bleiben stehen, drehen sich um und singen
  function chor(dt) {
    const m = MU(), s = S(); if (n.chor > 0) { n.chor -= dt; (n.sing || []).forEach((e, i) => { e.ziel = null; e.blick = P; e.wT = 3; W.sk?.miene?.(e.fig, { kiefer: n.chor > 0 && n.chor < 10 ? .06 + .16 * Math.abs(Math.sin(n.chor * 4.6 + i * .2)) : 0 }); }); if (n.chor <= 0) { K.stille(1); n.sing = null; if (!s.f.chor1) { s.f.chor1 = 1; spaeter(.8, () => kasimir('Du hast ihr das Lied genommen. Jetzt gehört es allen.')); } } return; }
    if (m.stumm <= s.tag || m.chor === s.tag || s.phase !== 'tag') return; if (A.sz || G.fest || G.kam || A.modus !== 'spiel') { n.ruhe = 0; return; } if ((n.ruhe = (n.ruhe || 0) + dt) < 2.5) return; const l = O().npcs.filter(e => e.p && !e.liegt && !e.stumm && !e.j && weit(e, P) < 17); if (l.length < 2) return; m.chor = s.tag; A.verdacht(6); K.stille(0); n.sing = l; n.chor = 11.5; l.forEach(e => { e.ziel = null; e.blick = P; }); const t = lied(), z = t.strophen.at(-1).z;
    // Ein kurzer Blick auf die Gesichter. Die Steuerung bleibt frei
    const hoch = innerHeight > innerWidth, e = l.sort((q, r) => weit(q, P) - weit(r, P))[0], w = Math.atan2(P.x - e.x, P.z - e.z) + .28, d = 1.4, u = [e.x + Math.sin(w) * d, e.z + Math.cos(w) * d]; if (O().begehbar(O().I(u[0]), O().J(u[1])) && weit(e, P) > 2.5) spaeter(1.3, () => { if (!imDorf() || A.sz || G.kam) return; kamera({ p: () => [u[0], teil(e.fig, 4)[1] + .03, u[1]], z: () => teil(e.fig, 4, 0, hoch ? -.12 : 0, 0), f: hoch ? 44 : 34, atem: .006 }); spaeter(3.2, () => { if (!A.sz && G.kam && !G.fest) kamera(); }); });
    spaeter(1.6, () => { if (!imDorf()) return; const w = M.singe(t.th, 0, l[0], .7); l.slice(1, 4).forEach((e, i) => spaeter(.05 + i * .06, () => M.singe(t.th, 0, e, .55))); erz(`„${z[0]} ${z[1]}“`, w); spaeter(w + .3, () => { if (!imDorf()) return; const v = M.singe(t.th, 1, l[0], .8); l.slice(1, 4).forEach((e, i) => spaeter(.05 + i * .06, () => M.singe(t.th, 1, e, .6))); erz(`„${z[2]} ${z[3]}“`, v); }); });
  }

  // ---------- Theklas Karte ----------
  function karte() {
    const c = document.createElement('canvas'), Q = 22, m = window.KARTEN.welt.raeume.dorf.m, b = m[0].length * Q, h = m.length * Q; c.width = b; c.height = h + 40; const x = c.getContext('2d'), mu = MU(); let z = 4711; const r = (a, q) => { z = (z * 16807) % 2147483647; return a + (q - a) * z / 2147483647; };
    x.fillStyle = '#cdbd95'; x.fillRect(0, 0, b, h + 40); for (let i = 0; i < 240; i++) { x.fillStyle = `rgba(80,56,26,${r(.02, .08)})`; x.fillRect(r(0, b), r(0, h + 40), r(3, 70), r(1, 3)); }
    m.forEach((q, j) => [...q].forEach((a, i) => { const u = i * Q, v = j * Q; if (a === ',' || a === ':') { x.fillStyle = '#a98f5e'; x.fillRect(u - 1, v - 1, Q + 2, Q + 2); } if (a === 'H' || /[А-ЯЁ]/.test(a)) { x.fillStyle = '#3a2a1c'; x.fillRect(u, v, Q + 1, Q + 1); } if (a === 'T' || a === 't' || a === '#') { x.strokeStyle = '#4a4630'; x.lineWidth = 2; x.beginPath(); x.moveTo(u + 11, v + 20); x.lineTo(u + 11, v + 12); x.moveTo(u + 4, v + 14); x.lineTo(u + 11, v + 3); x.lineTo(u + 18, v + 14); x.closePath(); x.stroke(); } if (a === 'U') { x.strokeStyle = '#2f4a55'; x.lineWidth = 4; x.beginPath(); x.arc(u + 11, v + 11, 11, 0, 7); x.stroke(); } }));
    const l = spuren(), p = l.map(t => { const [i, j] = feld(t); return [i * Q + 11 + r(-5, 5), j * Q + 11 + r(-5, 5), t]; }), t = mu.theorie, ziel = { woelfe: [40, h - 30], seuche: [b * .52, h * .46], fort: [30, 11 * Q], moerder: [b * .55, h * .5], vampir: [b * .5, 14] }[t];
    if (ziel) for (const [a, q] of p) { x.strokeStyle = '#9c1c1c'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(a, q - 9); x.quadraticCurveTo((a + ziel[0]) / 2, (q + ziel[1]) / 2 + 12, ...ziel); x.stroke(); }
    for (const [a, q, d] of p) { x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(a, q); x.lineTo(a + 9, q + 6); x.stroke(); x.strokeStyle = '#2a2622'; x.lineWidth = 2; x.beginPath(); x.moveTo(a, q); x.lineTo(a, q - 9); x.stroke(); x.fillStyle = d.art === 'getoetet' ? '#b01820' : d.art === 'schluck' ? '#e6dcc4' : '#c98a2a'; x.beginPath(); x.arc(a, q - 12, 6.5, 0, 7); x.fill(); x.strokeStyle = '#1a1210'; x.lineWidth = 1.5; x.stroke(); }
    x.textAlign = 'left'; x.textBaseline = 'middle'; let u = 16; x.font = 'italic 25px "Nacht Sans",sans-serif'; for (const f of mu.frueher.filter(f => f !== t)) { x.fillStyle = '#6b5a40'; const w = WORT[f]; x.fillText(w, u, h + 20); const g = x.measureText(w).width; x.strokeStyle = '#9c1c1c'; x.lineWidth = 3; x.beginPath(); x.moveTo(u - 4, h + 22); x.lineTo(u + g + 4, h + 17); x.stroke(); u += g + 26; if (u > b * .56) break; } x.fillStyle = '#7a1216'; x.font = '34px "Grenze Gotisch",serif'; x.fillText((t === 'moerder' ? gross(mu.name) : WORT[t]) + '?', u, h + 20); return c;
  }
  function haengen() {
    n.brett = null; if (!spuren(30).length) return; const [x, z] = pos(7.3, 3), g = O().mesh(b => b.k(3).box(0x3b2a1f, 0, 1.62, 0, 2.12, 1.62, .06), x, 0, z); g.rotation.y = -Math.PI / 2; n.brett = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.48), new THREE.MeshStandardMaterial({ roughness: 1, emissive: 0xffffff, emissiveIntensity: .45 })); n.brett.position.set(0, 1.62, .04); g.add(n.brett); neuMalen(); const la = O().lampe(x - .9, 2.3, z, 0xffb060, 9, 5); la.wichtig = 1;
    const e = O().person('thekla', 1, ...pos(6.7, 2.1), { n: 'Thekla Amsel', fest: 1, fest_: 1, thekla: 1 }); e.blick = { x, z }; n.thekla = e; const st = G.stelle(6.9, 3.2, 'Theklas Karte', () => karteAuf(), { rid: 'krug', w: 1.8 }); st.erst = 0;
  }
  function neuMalen() { if (!n.brett) return; const t = new THREE.CanvasTexture(karte()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; n.brett.material.map?.dispose(); n.brett.material.map = n.brett.material.emissiveMap = t; n.brett.material.needsUpdate = true; }
  const GRIFF = { woelfe: ['Fäden zum Waldrand ziehen', 'Morgen denkt Thekla an Wölfe.'], seuche: ['Kreise um die Betten malen', 'Morgen denkt Thekla an ein Fieber.'], fort: ['Fäden zur Landstraße ziehen', 'Morgen denkt Thekla an Ausreißer.'] };
  function karteAuf() {
    const s = S(), m = MU(); if (!s.f.thekla1) { s.f.thekla1 = 1; return szene([{ w: 'Thekla Amsel', an: n.thekla, t: 'Jede Nadel ist ein Mensch. Fassen Sie bitte nichts an.' }, KAS('Sie hat zu jeder Nadel dazugeschrieben, wer zu Hause wartet.')], karteAuf); }
    const nacht = A.nacht(), fertig = m.nadel === s.tag, arm = s.blut < 6, zu = !nacht || fertig || arm, l = spuren(), grund = !nacht ? 'Am Tag sehen zu viele zu.' : fertig ? 'Zweimal in einer Nacht merkt sie es.' : arm ? 'Dafür fehlt dir Blut.' : '';
    A.blatt(`<h2>Theklas Karte</h2><div id="tk"></div><p class="sub">${l.length ? `Rot liegt im Grab, Gelb ist gerannt, Weiß ist nur blass. ${zu ? grund : 'Für 6 Blut hört Thekla draußen ihren Namen. Dann hast du kurz Zeit.'}` : 'Keine frischen Nadeln. Nur die Löcher von früher.'}</p>` + (l.length ? Object.entries(GRIFF).filter(([k]) => k !== m.theorie).map(([k, [a, b]]) => A.opt(k, a, b, '', zu)).join('') + A.opt('weg', 'Die neueste Nadel einstecken', `${L.name(l.at(-1).wer)} war nie hier.`, 'red', zu) : '') + A.opt('x', 'Zurück', '', 'quiet'), k => {
      A.zu(); if (k === 'x') return; m.nadel = s.tag; A.blut(-6); K.whisper(P); n.thekla.blick = { x: O().X(4), z: O().Zz(0) }; if (k === 'weg') { const t = l.at(-1); for (const q of m.taten) if (q.wer === t.wer && q.n === t.n) q.weg = 1; } else lenke(k, 3.5, 6); m.lied = null; neuMalen(); K.tick?.(); spaeter(1.4, () => { if (n.thekla) n.thekla.blick = P; }); szene([{ w: 'Thekla Amsel', an: n.thekla, t: pick(['War da jemand an der Tür?', 'Komisch. Mich hat doch jemand gerufen.']) }], () => A.speichern()); });
    document.getElementById('tk')?.append(karte());
  }
  const THEKLA = { woelfe: 'Wölfe gehen im Kreis. Diese Nadeln nicht.', seuche: 'Ein Fieber geht von Haus zu Haus. Das hier springt.', fort: 'Drei gehen fort, und keiner nimmt die gute Jacke.', moerder: 'Er mag es ordentlich. Ich auch. Das macht mir Bauchweh.', vampir: 'Alle Fäden zeigen den Berg hinauf. Ich habe es viermal geprüft.', '': 'Noch sind es nur Punkte. Geben Sie mir Zeit.' };
  { const a = G.person; G.person = e => e.thekla ? [e.n, () => szene([{ w: e.n, an: e, t: THEKLA[MU().theorie] }])] : e.zeisig ? null : e.treiber ? [e.n, () => szene([{ w: e.n, an: e, t: pick(['Leise. Er ist da drin. Ich rieche ihn.', 'Halt meine Hand. Nein, die andere. Du bist ja eiskalt.', 'Geh heim. Hier wird gleich geschossen.']) }])] : a(e); }

  // ---------- Taten, die nicht auf der Straße geschehen ----------
  const HAUS = ['konrad', 'naeherin', 'kirche', 'amt', 'krug', 'schmiede', 'ott', 'walburga'], TUER = { konrad: [18, 14], naeherin: [25, 13], kirche: [23, 5], amt: [25, 7], krug: [9, 14], schmiede: [3, 8], ott: [4, 4], walburga: [5, 4] };
  function daheim(e, art) { const r = O().rid; if (!offen() || e.j || O().id !== 'welt' || !HAUS.includes(r) && r !== 'dorf' || !(e.p || e.l)) return; const k = e.p || 'neu' + e.l.id; if (k === 'ott' || !L.wesen(k)) return; const [i, j] = r === 'dorf' ? [O().I(e.x), O().J(e.z)] : TUER[r]; MU().taten.push({ n: S().tag, ort: 'dorf', wer: k, frau: L.frau(k) ? 1 : 0, art, i, j, x: 0, z: 0, uhr: uhrzeit(), bett: r === 'dorf' ? 0 : 1, mittel: [], zeugen: [] }); if (MU().taten.length > 60) MU().taten.shift(); }
  { const a = G.gebissen; G.gebissen = (e, gold) => { if (!e.j) daheim(e, 'schluck'); return a?.(e, gold); }; } { const a = G.gestorben; G.gestorben = e => { if (!e.j) daheim(e, 'getoetet'); return a?.(e); }; }
  // Die Nacht geht von acht Uhr abends bis fünf Uhr früh
  const uhrzeit = () => { const m = Math.round((G.turmuhr ? G.turmuhr.zeigt() : clamp(S().t / NACHT, 0, 1) * 540) / 5) * 5 + 1200; return [(m % 1440) / 60 | 0, m % 60]; };

  // ---------- Haken ----------
  { const a = G.bevoelkern; G.bevoelkern = r => { a(r); n.fallen = []; n.rauch = []; n.saengerin = n.tafel = n.brett = n.thekla = null; n.sing = null; if (n.chor > 0) { n.chor = 0; K.stille(1); } if (!offen() || O().id !== 'welt') return; if (r === 'dorf') { zeichen(); if (G.lehre.frei('lied')) buehne_(); } if (r === 'krug') haengen(); }; }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (!S()) return; if (n.lied) { if (!imDorf()) liedAus(1); else return liedSchritt(dt); } if (!imDorf() || !offen()) return; schrittDorf(dt); chor(dt); }; }
  { const a = G.lade; G.lade = () => { if (n.lied) { n.lied = null; G.pWeg = 0; el.hidden = true; G.fest = false; } n.chor = 0; a?.(); MU(); }; }
  return { MU, M, n, spuren, merkmal, werte, deute, morgen, th, betrifft, kennt, wieviele, koederNacht, lied, singen, liedAus, weiterLied, karteAuf, karte, danach, zeugen, platz, feld, uhrzeit, lenke, gross, WORT, NAMEN };
};
