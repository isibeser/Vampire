if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Müßiggang: Dinge, die man in einer Nacht einfach so tun kann. Nichts davon ist eine Aufgabe, und nichts davon steht im Buch.
// Hier: Stirnkarte im Krug, Gräber auf dem Friedhof, der eigene Steckbrief, die Beichte. Das Theater steht in theater.js.
// Stand in S.ms: karte { abende, gewinn, tag, starr, gast }, grab { n, tag }, beichte { tag, busse, bis }, bild (eigene Zeichnung).
window.baueMusse = function (A, G, H) {
  const { szene, ged, du, KAS, kamera, spaeter, folge, wahl, mk, teil, geladen, pos } = H, { THREE, W, K, P, cv, rnd, pick, clamp, sag, kasimir } = A, L = G.leben, S = () => A.S, O = () => A.ort, T = window.TEXTE, PU = window.bauePuls(A), el = id => document.getElementById(id);
  document.head.append(Object.assign(document.createElement('style'), { textContent: '#malen{position:fixed;inset:0;z-index:60;background:#050406ee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:max(10px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));touch-action:none}#malen p{margin:0;color:#e8dcc0;font-size:17px}#malen canvas{position:static;display:block;width:auto;height:min(72vh,118vw);aspect-ratio:3/4;touch-action:none;box-shadow:0 8px 40px #000;border-radius:3px}#malen div{display:flex;gap:12px}#malen button{min-width:130px;min-height:46px;border-radius:12px;border:1px solid #c8a24a88;background:#16121a;color:#f1eadb;font-size:16px}@media(max-height:480px){#malen{flex-direction:row}#malen canvas{height:88vh}#malen div{flex-direction:column}}' }));
  const hoch = () => innerHeight > innerWidth, n = {}, weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const MS = () => { const m = S().ms ||= {}; m.karte ??= {}; m.karte.abende ??= 0; m.karte.gewinn ??= 0; m.karte.tag ??= -1; m.karte.starr ??= 0; m.karte.gast ??= 0; m.grab ??= { n: 0, tag: -1 }; m.beichte ??= { tag: -9, busse: 0, bis: 0 }; m.bild ??= ''; return m; };
  const offen = () => L.offen() && G.lehre.frei('musse') && O().id === 'welt', nacht = () => A.nacht(), J = e => (t, f) => ({ w: e.n, an: e, t, f });
  const frei = () => offen() && !G.fest && !A.sz && A.modus === 'spiel' && !G.gast && !(G.fahndung?.n.jagd > 0);
  const sperre = () => { G.fest = true; A.stickAus(); G.ohneKasimir = true; sag('', .01); };
  const ruhig = () => { PU.aus(); el('ring').classList.remove('seite'); kamera(); G.fest = false; G.ohneKasimir = false; K.stille(1); A.speichern(); A.hud(); };
  const takt = () => { const k = G.kam; if (!k || k.puls) return; const f = (c, dt) => { k(c, dt); PU.schritt(dt); }; f.puls = 1; f.an = k.an; G.kam = f; };
  function nah(e, o = {}) { const a = o.a ?? Math.atan2(P.x - e.x, P.z - e.z), d = o.d || 1.2, w = a + (o.w ?? .22); kamera({ p: () => { const p = teil(e.fig, 4); return [p[0] + Math.sin(w) * d, p[1] + .02, p[2] + Math.cos(w) * d]; }, z: () => { const p = teil(e.fig, 4); return [p[0], p[1] - (hoch() ? .14 : 0) + (hoch() ? 0 : o.h || 0), p[2]]; }, f: hoch() ? 44 : o.h ? 32 + o.h * 60 : 32, atem: .005, weich: o.weich ?? 7, ich: 1 }); G.kam.an = e; takt(); }

  // ================= Stirnkarte =================
  // Jeder klebt sich eine Karte auf die Stirn und sieht alle Karten, nur die eigene nicht. Eins bis zwölf, die höchste gewinnt.
  // Der Vampir hört die Herzen: Angst heißt, dass jemand eine hohe Karte sieht. Stolpert das Herz, war der Satz gelogen. Gedanken lesen fällt auf.
  const WER = {
    veit: { art: 'betrunken', luegt: .3, mut: .55, hoch: ['Oh, das tut mir leid für uns.', 'Da klebt was Großes.', 'Ich steige aus, bevor ich drin bin.'], tief: ['Zahl lieber gleich.', 'Ich habe schon Fliegen mit mehr Punkten gesehen.', 'Bleib sitzen. Bitte. Bleib sitzen.'] },
    korbinian: { art: 'vorsichtig', luegt: .55, mut: .35, hoch: ['Damit käme man bis Salzbrunn.', 'Ich würde mitgehen, Freund. Bis ans Ende der Straße.', 'Schöne Karte. Sehr schöne Karte.'], tief: ['So eine hatte ich, als mein Rad brach.', 'Mein Pferd zählt weiter.', 'Oje. Und das bei dem Wetter.'] },
    rupert: { art: 'mutig', luegt: .15, mut: 1, hoch: ['Die ist größer als mein dritter Vampir.', 'Ich sage nichts. Aber laufen würde ich.', 'Ha. Gut getroffen.'], tief: ['Das ist keine Karte. Das ist ein Dachs.', 'Ich gehe immer mit. Immer.', 'Klein. Aber sie hat bestimmt Charakter.'] },
    barbara: { art: 'mutig', luegt: .1, mut: .8, hoch: ['Gutes Eisen.', 'Die hält was aus.'], tief: ['Blech.', 'Das biege ich mit zwei Fingern.'] },
    konrad: { art: 'ehrlich', luegt: .05, mut: .5, hoch: ['Zwei Ziffern! Mehr kann ich nicht lesen.', 'Viele Striche. Viele ist gut, oder?'], tief: ['Nur ein Strich. Oder zwei.', 'Die ist ja kaum angefangen.'] }
  };
  const GEDANKE = [[10, ['Nicht hinsehen. Er merkt es sonst.', 'Warum immer er? Warum nie ich?']], [7, ['Gar nicht übel. Er weiß es nur nicht.', 'Knapp wird das. Knapp.']], [4, ['Damit gewinnt man keinen Hut.', 'Halb leer, das Glas. Halb voll war es vorhin.']], [1, ['Der Arme. Der Arme!', 'Wenn er jetzt mitgeht, zahlt er mein Bier.']]];
  const STARRT = ['', 'Was ist? Habe ich was im Gesicht? Außer der Karte?', 'Du siehst einen so an. Als wäre man ein Fenster.', 'Mir wird kalt, wenn der mich ansieht. Euch nicht?'];
  // Wie weit vorn und wie hoch die Karte klebt: Wer einen Hut trägt, klebt sie an den Hut
  const VOR = { x: [.135, .125], korbinian: [.255, .16], rupert: [.2, .15] };
  const ZAHL = ['', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf', 'Dreizehn'];
  const runde_ = () => Object.keys(WER).filter(k => L.lebt(k) && !(L.merk(k).furcht > 70)).slice(0, 3);
  const kannKarte = () => frei() && nacht() && O().rid === 'krug' && !G.werben?.tanzNacht?.() && runde_().length > 1 && MS().karte.tag !== S().tag && MS().karte.starr < 9;

  function blattBild(z, rueck) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 176; const x = c.getContext('2d'); x.fillStyle = z > 12 ? '#16080a' : '#e4d8b8'; x.fillRect(0, 0, 128, 176); x.strokeStyle = z > 12 ? '#c3142c' : '#5a3a20'; x.lineWidth = 5; x.strokeRect(7, 7, 114, 162); x.lineWidth = 1.5; x.strokeRect(14, 14, 100, 148);
    if (rueck) { x.fillStyle = '#6d1420'; x.fillRect(16, 16, 96, 144); x.strokeStyle = '#c8a24a'; for (let i = -6; i < 12; i++) { x.beginPath(); x.moveTo(16, 16 + i * 18); x.lineTo(112, 112 + i * 18); x.moveTo(112, 16 + i * 18); x.lineTo(16, 112 + i * 18); x.stroke(); } x.clearRect(0, 0, 128, 7); return c; }
    x.fillStyle = z > 12 ? '#e23a48' : z > 9 ? '#8a1420' : '#241812'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '92px "Grenze Gotisch",serif'; x.fillText(String(z), 64, 82); x.font = '20px "Grenze Gotisch",serif'; x.fillText(ZAHL[z], 64, 142); return c;
  }
  function karte(z, rueck) { const t = new THREE.CanvasTexture(blattBild(z, rueck)); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.105, .145), new THREE.MeshStandardMaterial({ map: t, roughness: .9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .22, side: THREE.DoubleSide })); O().gr.add(m); return m; }

  function kartenabend() {
    const k = MS().karte, wer = runde_(); sperre(); k.tag = S().tag; k.abende++; A.schwarz(1); K.creak?.(P);
    spaeter(.5, () => {
      const o = O(), [x, z] = [o.X(5), o.Zz(4)]; n.x = x; n.z = z; o.npcs.slice().forEach(e => { if (wer.includes(e.p) || weit(e, { x, z }) < 2.4) o.persoenlich(e); });
      const PL = [[0, -1.12, 0], [-.7, -1.02, .3], [.7, -1.02, -.3]]; o.mesh(b => { b.k(3); for (const [a, c] of [...PL, [0, 1.25]]) { b.add(new THREE.CylinderGeometry(.24, .22, .05, 14), 0x4a3320, a, .46, c); for (let i = 0; i < 3; i++) b.box(0x33220f, a + Math.sin(i * 2.09) * .15, .22, c + Math.cos(i * 2.09) * .15, .05, .46, .05); } }, x, 0, z);
      n.sp = wer.map((q, i) => { const [a, c, ry] = PL[i], e = o.person('!' + (T.leute[q].typ || q), 0, x + a, z + c, { n: L.name(q), stumm: 1, fest: 1, ry }); e.hoehe = .06; e.fig.spiel('sitzen', { neu: 1 }); return { k: q, e, W: WER[q] }; }); n.l = o.lampe(x, 1.95, z + .15, 0xffb060, 15, 6); n.l.wichtig = 9; o.glut(x + .3, 1.02, z - .25, 0xffb050, .22, .9); A.lichtNeu();
      P.x = x; P.z = z + 1.25; P.ry = Math.PI; P.fig.spiel('sitzen', { neu: 1 }); n.topf = 0; n.einsatz = 4; n.nr = 0; n.karten = 1; tisch(1);
      const [a, b] = n.sp.map(q => J(q.e)); szene(k.abende < 2 ? [a('Setz dich! Kannst du Stirnkarte?'), b('Karte an die Stirn, Bier dran, hält. Du siehst alle, nur deine nicht.'), a('Die höchste gewinnt. Wer Angst hat, steigt aus.')] : [a(pick(['Der Uhrmacher! Hast du Geld dabei?', 'Setz dich. Der Stuhl ist noch warm.', 'Heute hole ich mir alles zurück.']))], geben);
    });
  }
  const tisch = weich => { kamera({ p: () => [n.x, hoch() ? 1.72 : 1.5, n.z + (hoch() ? 1.95 : 1.5)], z: () => [n.x, 1.16, n.z - .5], f: hoch() ? 62 : 50, atem: .008, weich: weich ? 0 : 5, ich: 1 }); takt(); };
  function kartenWeg() { for (const q of n.sp) if (q.m) { q.m.parent?.remove(q.m); q.m = null; } n.mein?.parent?.remove(n.mein); n.mein = null; }
  function geben() {
    const s = S(); if (s.muenzen < n.einsatz) return szene([J(n.sp[0].e)('Ohne Einsatz keine Karte. So streng bin nicht mal ich.')], schluss); kartenWeg(); n.nr++; s.muenzen -= n.einsatz; n.topf = n.einsatz * (n.sp.length + 1); A.hud();
    const st = Array.from({ length: 12 }, (_, i) => i + 1); const zieh = () => st.splice(Math.random() * st.length | 0, 1)[0]; n.c = zieh(); for (const q of n.sp) { q.c = zieh(); q.gesagt = 0; q.gelesen = 0; q.raus = 0; q.m = karte(q.c); } if (n.gast) { n.gast.c = 13; n.gast.m.parent?.remove(n.gast.m); n.gast.m = karte(13); } K.blatt?.(P); spaeter(.2, () => K.blatt?.(P)); PU.aus();
    for (const q of n.sp) { const m = Math.max(n.c, ...n.sp.filter(o => o !== q).map(o => o.c)); q.sieht = m; q.fuehl = m >= 10 ? 'angst' : m <= 6 ? 'freude' : 'ruhe'; }
    if (n.nr === 3 && MS().karte.abende > 1 && !MS().karte.gast && n.sp.length === 3) return gast(); frage();
  }
  // Was man über die eigene Karte weiß, steckt in den anderen
  function frage(e) {
    if (!e) tisch(); el('ring').classList.add('seite'); const o = n.sp.map((q, i) => ['s' + i, q.e.n.split(' ')[0], 'zeigt die ' + ZAHL[q.c], 'zuhoeren']); if (n.gast) o.push(['gast', 'Herr Aurel', 'zeigt die Dreizehn', 'zuhoeren']); if (n.sieht) o.push(['les', 'Gedanken', '4 Blut', 'gedanken']); o.push(['mit', 'Mitgehen', n.einsatz + ' Münzen', 'geschenk'], ['aus', 'Aussteigen', '', 'reden']);
    A.ringAuf(o, `${n.topf} Münzen<small>${n.sieht ? n.sieht.e.n : 'Auf deiner Stirn klebt eine Karte.'}</small>`, k => { el('ring').classList.remove('seite'); if (!k) return frage(e); if (k === 'mit') return zeigen(1); if (k === 'aus') return zeigen(0); if (k === 'gast') return ansehenGast(); if (k === 'les') return lesen(n.sieht); ansehen(n.sp[+k[1]]); });
  }
  function ansehen(q) {
    n.sieht = q; nah(q.e, { w: q.e.ry ? q.e.ry * .1 : .2, h: .07 }); const luegt = q.luegt ??= Math.random() < q.W.luegt, hoch_ = n.c >= 7, sagt = luegt ? !hoch_ : hoch_; PU.an(luegt && !q.gesagt ? 'luege' : q.fuehl); if (q.gesagt) return spaeter(.5, () => frage(q.e)); q.gesagt = 1;
    szene([J(q.e)(pick(sagt ? q.W.hoch : q.W.tief))], () => { PU.an(q.fuehl); frage(q.e); });
  }
  function lesen(q) {
    const s = S(), k = MS().karte; if (s.blut < 6) { K.falsch(); sag('Zu wenig Blut.', 2); return frage(q.e); } A.blut(-4); k.starr++; n.starr = (n.starr || 0) + 1; A.lid(.5, 3); K.whisper(q.e); const g = GEDANKE.find(g => n.c >= g[0])[1];
    szene([ged(`„${pick(g)}“`)], () => { A.lid(0, 2); if (n.starr > 3) return ertappt(q); if (n.starr > 1) return szene([J(q.e)(STARRT[Math.min(3, n.starr - 1)])], () => frage(q.e)); frage(q.e); });
  }
  function zeigen(mit) {
    const s = S(), k = MS().karte; PU.aus(); n.sieht = null; if (mit && s.muenzen < n.einsatz) { K.falsch(); sag('So viel hast du nicht mehr.', 2); return frage(); } if (mit) { s.muenzen -= n.einsatz; n.topf += n.einsatz; }
    for (const q of n.sp) { q.raus = q.W.mut < 1 && q.sieht >= 10 && Math.random() > q.W.mut * .8 || q.sieht >= 8 && Math.random() > q.W.mut + .35 ? 1 : 0; if (!q.raus) n.topf += n.einsatz; } if (!mit && n.sp.every(q => q.raus)) n.sp[0].raus = 0;
    tisch(); const raus = n.sp.filter(q => q.raus); for (const q of raus) if (q.m) q.m.visible = false; n.mein = karte(n.c); n.mein.position.set(n.x, .93, n.z + .62); n.mein.rotation.set(-Math.PI / 2 + .5, 0, 0); K.blatt?.(P); const da = n.sp.filter(q => !q.raus), best = da.sort((a, b) => b.c - a.c)[0], ich = mit && (!best || n.c > best.c) && !n.gast;
    const z = [ged(raus.length ? `${raus.map(q => q.e.n.split(' ')[0]).join(' und ')} ${raus.length > 1 ? 'steigen' : 'steigt'} aus. Auf meiner Stirn klebte die ${ZAHL[n.c]}.` : `Alle gehen mit. Auf meiner Stirn klebte die ${ZAHL[n.c]}.`)];
    if (n.gast) return gastEnde(mit, z);
    if (ich) { s.muenzen += n.topf; k.gewinn += n.topf; n.siege = (n.siege || 0) + 1; K.muenzen?.(); z.push(J((best || n.sp[0]).e)(n.siege > 2 ? 'Du gewinnst immer nur, wenn du uns ansiehst.' : pick(['Verflucht. Noch mal.', 'Nimm es. Es hat mir sowieso nie gehört.', 'Glück. Reines Glück.']))); }
    else z.push(best ? J(best.e)(mit ? pick(['Meins. Alles meins!', `${ZAHL[best.c]}! Seht ihr das? ${ZAHL[best.c]}!`, 'Das Haus dankt.']) : n.c > best.c ? 'Ausgestiegen? Mit der? Du bist mir einer.' : 'Klug. Langweilig, aber klug.') : ged('Keiner will den Topf. Er bleibt stehen.'));
    A.hud(); szene(z, () => { n.einsatz = Math.min(24, Math.round(n.einsatz * 1.5)); wahl('Stirnkarte', `Runde ${n.nr} ist vorbei. Du hast ${s.muenzen} Münzen.`, [['Noch eine Runde', `Einsatz ${n.einsatz}`, '', s.muenzen < n.einsatz || n.nr > 7], ['Aufstehen', '', 'quiet']], i => i ? schluss() : geben()); });
  }
  function ertappt(q) {
    const k = MS().karte; k.starr += 2; PU.an('angst'); K.knarren?.(q.e); q.e.fig.los('sitzen'); nah(q.e, { d: 1.6, w: .3 }); szene([J(q.e)('Der sieht einem in den Kopf.'), ged('Niemand lacht. Die Karte fällt ihm von der Stirn.'), J(n.sp.find(o => o !== q).e)('Geh heim, Uhrmacher. Sofort.')], () => { A.verdacht(6); L.merk(q.k).furcht = clamp(L.merk(q.k).furcht + 25, 0, 100); G.fahndung?.steige?.(q.e); schluss(1); });
  }
  function schluss(still) { PU.aus(); kartenWeg(); if (n.gast) { n.gast.m?.parent?.remove(n.gast.m); n.gast = null; } A.schwarz(1); n.sieht = null; n.karten = 0; n.siege = n.starr = 0; spaeter(.3, () => { P.fig.los('sitzen'); ruhig(); A.neuLaden(); if (!still && MS().karte.abende === 1) spaeter(1.6, () => kasimir('Jedes Herz am Tisch. Du hast sie gezählt, bevor du die Karten gezählt hast.')); }); }

  // Der Stuhl, der leer war
  function gast() {
    const k = MS().karte, o = O(); k.gast = 1; A.finster(.85, 3); K.hauch(P); K.stille(0); spaeter(1.4, () => {
      const x = n.x + 1.24, z = n.z - .08, e = o.person('aurel', 0, x, z, { n: 'Herr Aurel', stumm: 1, fest: 1, ry: -1.45 }); o.mesh(b => b.k(3).add(new THREE.CylinderGeometry(.24, .22, .05, 14), 0x4a3320, 0, .46, 0), x, 0, z); e.fig.spiel('sitzen', { neu: 1 }); n.gast = { e, c: 13, m: karte(13) }; A.finster(0, 1.6);
      spaeter(.6, () => { nah(e, { weich: 0, d: 1.35, h: .15 }); PU.an('kalt'); szene([J(e)('Spielen Sie nur weiter. Ich bin schon den ganzen Abend hier.'), J(n.sp[0].e)('Stimmt. Oder? Doch. Stimmt.'), J(e)('Ich setze einen Namen. Sie setzen, was Sie wollen.')], () => frage(e)); });
    });
  }
  function ansehenGast() { const e = n.gast.e; n.sieht = null; nah(e, { d: 1.2, h: .15 }); PU.an('kalt'); szene([ged('Kein Herz. Nicht einmal Atem.'), du('Die Karten gehen bis zwölf.')], () => wahl('Die Dreizehn', 'Die anderen sehen in ihr Bier.', [['„Das ist keine Karte.“', 'Vor allen anderen.', 'red'], ['Weiterspielen', '', 'quiet']], i => { if (i) return frage(e); const s = S(); szene([J(e)('Endlich sagt es einer.'), J(e)('Seit hundert Jahren zahlen alle. Aus Höflichkeit.')], () => { s.muenzen += 60; K.muenzen?.(); A.hud(); aurelGeht([ged('Sein Stuhl ist leer. Auf dem Tisch liegen sechzig Münzen. Sie sind kalt.')]); }); })); }
  function gastEnde(mit, z) { const e = n.gast.e, s = S(); if (!mit) return szene([...z, J(e)('Aussteigen. Das haben schon viele versucht.')], () => aurelGeht([ged('Als ich wieder hinsehe, ist der Stuhl leer.')])); const l = runde_().concat(['hanne', 'adelheid']).filter(k => L.lebt(k) && !n.sp.some(q => q.k === k)), w = pick(l.length ? l : [n.sp[0].k]); szene([...z, J(e)(`Dreizehn. Dann nehme ich mir einen Namen. ${L.name(w)}, sagen wir.`)], () => { L.merk(w).furcht = 60; aurelGeht([ged(`Der Stuhl ist leer. Draußen ruft jemand nach ${L.name(w)}. Ganz freundlich.`)]); }); }
  function aurelGeht(z) { A.finster(.9, 5); K.hauch(P); spaeter(.8, () => { const g = n.gast; O().persoenlich(g.e); g.m.parent?.remove(g.m); n.gast = null; A.finster(0, 2); tisch(1); szene([...z, J(n.sp[0].e)('Wer war das?'), J(n.sp[1].e)('Wer war wer?')], () => schluss()); }); }

  // ================= Gräber =================
  const GRAB = [
    { t: ['Der Deckel ist von innen zerkratzt.', 'Die Kratzer hören in der Mitte auf. Der Sarg ist leer.'], kas: 'Er hat es also geschafft. Gut für ihn. Schlecht für uns.', b: 'kratzer' },
    { t: ['Ein Beutel. Daran hängt ein Zettel: „Für den, der nachsieht.“', 'Dreißig Münzen. Und keine Erklärung.'], f: s => { s.muenzen += 30; }, b: 'beutel' },
    { t: ['Im Sarg liegt ein Spiegel. Er füllt ihn ganz aus.', 'Ich beuge mich vor. Es liegt immer noch niemand darin.'], b: 'spiegel' },
    { t: ['Ein Mann richtet sich auf. „Tür zu! Es zieht!“', 'Er schuldet Veit elf Bier. Hier sucht ihn keiner.'], w: 1, b: 'mann' },
    { t: ['Zwölf Pflöcke, in Leinen gewickelt. Dazu Silber.', 'Auf dem Leinen steht mein Name. Mit Komma. Danach ist noch Platz.'], f: s => { s.silber = (s.silber || 0) + 5; s.eisen = (s.eisen || 0) + 4; }, b: 'pfloecke' },
    { t: ['Ein Brief. Er ist an mich.', '„Bitte wieder zumachen. Danke. Der Nächste.“'], kas: 'Der Nächste was?', b: 'brief' },
    { t: ['Eine Uhr. Meine Arbeit. Ich erkenne den Kratzer am Deckel.', 'Sie geht. Sie geht sogar richtig.'], f: () => { mk(4); }, b: 'uhr' },
    { t: ['Der Sarg hat keinen Boden.', 'Von unten kommt warme Luft. Und jemand zählt.'], kas: 'Zumachen. Zumachen. Zumachen.', b: 'loch' }
  ];
  const PLATZ = [[4, 7], [14.4, 9], [20, 7], [3, 4], [3.4, 10.4], [20.6, 9.4], [9.2, 10.3], [17, 7]];
  // Rund um das Grab ist das Gras platt getreten, sonst sieht man später nicht in den Sarg
  function treten(x, z, r) { const m = new THREE.Matrix4(), p = new THREE.Vector3(); O().gr.traverse(q => { if (!q.isInstancedMesh || !/gras|halm|farn|wiese/.test(q.name || 'gras') || q.count < 1) return; let neu = 0; q.updateMatrixWorld(); for (let i = 0; i < q.instanceMatrix.count; i++) { q.getMatrixAt(i, m); p.setFromMatrixPosition(m).applyMatrix4(q.matrixWorld); if (p.y < .5 && Math.hypot((p.x - x) / .85, p.z - z) < r) { m.elements[0] = m.elements[5] = m.elements[10] = m.elements[1] = m.elements[2] = m.elements[4] = m.elements[6] = m.elements[8] = m.elements[9] = 0; q.setMatrixAt(i, m); neu = 1; } } if (neu) q.instanceMatrix.needsUpdate = true; }); }
  const kannGrab = () => offen() && nacht() && O().rid === 'friedhof' && MS().grab.tag !== S().tag && MS().grab.n < GRAB.length;
  function graben() {
    const g = MS().grab, q = GRAB[g.n], st = n.gr_, x = n.gx, z = n.gz; sperre(); st.weg = 1; g.tag = S().tag; treten(x, z, 2); K.stille(0); P.x = x; P.z = z + 1.25; P.ry = Math.PI; P.fig.spiel('hand', { neu: 1 });
    n.gl = O().lampe(x + .55, 1.45, z + .7, 0xffb070, 17, 5); n.gl.wichtig = 9; A.lichtNeu(); kamera({ p: () => [x + 1.5, 1.5, z + 1.9], z: () => [x, .25, z], f: hoch() ? 52 : 40, atem: .01 });
    folge([.3, () => K.erde(.7)], [.8, () => { K.erde(.9); O().spritz(x, .3, z, 1, 10, .8); }], [.8, () => { K.erde(1); A.ruettel(.12); O().spritz(x, .3, z, 1, 12, .9); n.hueg.visible = false; n.sarg = sarg(x, z, q.b); }], [.7, () => { P.fig.los('hand'); K.deckel(.8, P); K.knarren?.(P); n.auf = .001; kamera({ p: () => [x + .28, 2.05, z + 1.02], z: () => [x, .02, z - .08], f: hoch() ? 50 : 38, atem: .008, ich: 1 }); }], [1.5, () => { if (q.w) { K.gasp(); A.schreck?.('bleich', '', 1); } szene([...q.t.map(t => ged(t)), ...q.kas ? [KAS(q.kas)] : []], () => { q.f?.(S()); g.n++; A.hud(); K.deckel(.6, P); n.auf = -1; spaeter(.5, () => { n.sarg?.g.parent?.remove(n.sarg.g); n.sarg = null; n.hueg.visible = true; n.hueg.scale.y = .6; n.gl.int = 0; n.gl.wichtig = 0; A.lichtNeu(); ruhig(); if (g.n === 1) spaeter(1, () => sag('Es gibt noch mehr davon. Eins in jeder Nacht.', 3)); }); }); }]);
  }
  // Eine Grube mit offenem Sarg, flach auf die Wiese gelegt: Der Rand aus Erde lässt ihn tief wirken
  function sarg(x, z, b_) {
    const g = new THREE.Group(); g.position.set(x, 0, z); O().gr.add(g); const m = O().mesh(b => { b.k(3); for (let i = 0; i < 96; i++) { const a = i * 2.39996, q = (i * 7919 % 97) / 97, d = 1 + q * .34, g = .05 + (i * 31 % 23) / 23 * .075; b.add(new THREE.IcosahedronGeometry(1, 1), [0x241b14, 0x2e2319, 0x1d1611, 0x382a1e][i % 4], Math.sin(a) * .66 * d, .02 + (1.34 - d) * .16, Math.cos(a) * 1.13 * d, a, i, q * 3, g * 1.25, g * .8, g); } b.box(0x0b0807, 0, .012, 0, 1.2, .01, 2.1).box(0x3a2716, -.36, .1, 0, .05, .2, 1.8).box(0x3a2716, .36, .1, 0, .05, .2, 1.8).box(0x3a2716, 0, .1, -.9, .76, .2, .05).box(0x3a2716, 0, .1, .9, .76, .2, .05); if (b_ !== 'loch') b.box(0x5a1720, 0, .03, 0, .68, .02, 1.74); else b.box(0x000000, 0, .03, 0, .68, .02, 1.74);
      if (b_ === 'beutel') b.add(new THREE.SphereGeometry(.12, 12, 9), 0x7a5a34, 0, .13, .1, 0, 0, 0, 1, .85, 1).box(0xd9cfae, .13, .06, .24, .14, .008, .1, 0, .4); if (b_ === 'pfloecke') for (let i = 0; i < 9; i++) b.add(new THREE.ConeGeometry(.026, .42, 6), 0x9a7a4c, -.2 + i * .05, .08 + (i % 2) * .03, .05, Math.PI / 2, 0, (i % 3 - 1) * .1); if (b_ === 'brief') b.box(0xe2d8bc, 0, .055, .05, .26, .008, .18, 0, .25).add(new THREE.CylinderGeometry(.026, .026, .012, 12), 0x8a1420, 0, .064, .05); if (b_ === 'kratzer') for (let i = 0; i < 14; i++) b.box(0xb08a5c, -.2 + (i % 7) * .06, .045, -.3 + (i / 7 | 0) * .34, .01, .006, .26, 0, (i % 3 - 1) * .16); b.k(8); if (b_ === 'spiegel') b.box(0x141c26, 0, .06, 0, .56, .012, 1.56).k(3).box(0x8a6a30, -.29, .06, 0, .03, .03, 1.6).box(0x8a6a30, .29, .06, 0, .03, .03, 1.6); if (b_ === 'uhr') b.add(new THREE.CylinderGeometry(.075, .075, .025, 22), 0xb08a44, 0, .06, .05).k(3).add(new THREE.CylinderGeometry(.062, .062, .006, 22), 0xe8dfc4, 0, .076, .05).box(0x120c0a, 0, .081, .035, .006, .003, .05).box(0x120c0a, .014, .081, .05, .034, .003, .006); }, 0, 0, 0); m.removeFromParent(); g.add(m);
    const d = new THREE.Group(), dm = O().mesh(b => b.k(3).box(0x45301c, 0, 0, 0, .8, .05, 1.86).box(0x2c1d10, 0, .03, 0, .1, .03, 1.5).box(0x2c1d10, 0, .03, -.35, .5, .03, .1), 0, 0, 0); dm.removeFromParent(); dm.position.set(.4, 0, 0); d.add(dm); d.position.set(-.4, .23, 0); g.add(d);
    let e = null; if (b_ === 'mann') { e = O().person('m', 4, x, z - .55, { n: '', stumm: 1, fest: 1, geist: 1, ry: 0 }); e.fig.spiel('liegen', { neu: 1 }); e.y = .02; } return { g, d, e };
  }

  // ================= Der eigene Steckbrief, mit dem Finger =================
  // Was man malt, hängt danach wirklich am Brett. Je mehr Tinte im Gesicht, desto weniger ähnlich
  function malen(bild, fertig) {
    const d = document.createElement('div'); d.id = 'malen'; d.innerHTML = '<p>Mal mit dem Finger.</p><canvas width="300" height="400"></canvas><div><button data-k="weg">Von vorn</button><button data-k="ja">Aufhängen</button></div>'; document.body.append(d); const c = d.querySelector('canvas'), x = c.getContext('2d'); x.drawImage(bild, 0, 0); let ab = null, tinte = 0; x.strokeStyle = '#1c1512'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = 6;
    const o = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 300, (e.clientY - r.top) / r.height * 400]; };
    c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture?.(e.pointerId); ab = o(e); x.beginPath(); x.arc(...ab, 3, 0, 7); x.fillStyle = '#1c1512'; x.fill(); }; c.onpointermove = e => { if (!ab) return; const p = o(e), l = Math.hypot(p[0] - ab[0], p[1] - ab[1]); if (l < 1.5) return; x.lineWidth = clamp(9 - l * .22, 3, 8); x.beginPath(); x.moveTo(...ab); x.lineTo(...p); x.stroke(); if (Math.abs(p[0] - 150) < 85 && p[1] > 95 && p[1] < 320) tinte += l; ab = p; }; c.onpointerup = c.onpointercancel = () => { ab = null; };
    d.querySelectorAll('button').forEach(b => b.onclick = () => { K.click(); if (b.dataset.k === 'weg') { x.drawImage(bild, 0, 0); tinte = 0; return; } const k = document.createElement('canvas'); k.width = 150; k.height = 200; k.getContext('2d').drawImage(c, 0, 0, 150, 200); d.remove(); fertig(k.toDataURL('image/jpeg', .6), clamp(tinte / 1500, 0, 1)); }); return d;
  }
  G.steckbriefMalen = (bild, dann) => { sperre(); malen(bild, (url, q) => { MS().bild = q > .04 ? url : ''; G.fest = false; G.ohneKasimir = false; dann(q); if (q > .04) spaeter(.6, () => kasimir(q > .7 ? 'Meisterhaft. Jetzt suchen sie einen Igel.' : q > .3 ? 'So einen kenne ich. Er schuldet mir Geld.' : 'Mehr Mut! Er hat ja noch ein Gesicht.')); }); };

  // ================= Beichten =================
  const kannBeichte = () => frei() && nacht() && O().rid === 'kirche' && L.lebt('benedikt') && S().tag - MS().beichte.tag > 2;
  const TAT = { getoetet: ['„Ich habe {N} getötet.“', 'Dann war es kein Wolf.', 'angst'], gezeichnet: ['„{N} schläft jetzt am Tag.“', 'Das sagen Sie so ruhig.', 'angst'], verschont: ['„Ich habe {N} gehen lassen.“', 'Warum beichten Sie das?', 'freude'], entkommen: ['„{N} ist mir entwischt.“', 'Gott sei Dank. Verzeihung.', 'freude'], schluck: ['„Ich habe von {N} getrunken.“', 'Getrunken. Ich habe Sie falsch verstanden. Bitte.', 'angst'] };
  function beichte() {
    const b = MS().beichte, s = S(); sperre(); b.tag = s.tag; const e = O().npcs.find(q => q.p === 'benedikt') || O().person('benedikt', 0, P.x + 1.2, P.z - .8, { n: 'Pfarrer Benedikt', stumm: 1, fest: 1 }); e.blick = P; n.be = e; PU.an('ruhe'); gitter(e); const B = J(e), l = (s.mu?.taten || []).filter(t => t.art !== 'vergessen').slice(-6).reverse(), gesehen = new Set(), taten = l.filter(t => { const k = t.wer + t.art; if (gesehen.has(k) || !L.name(t.wer)) return false; gesehen.add(k); return true; }).slice(0, 2);
    szene([B('Es ist spät. Aber setzen Sie sich. Was drückt Sie?')], () => wahl('Hinter dem Gitter', 'Er hört nur eine Stimme. Noch.', [...taten.map(t => [(TAT[t.art] || TAT.schluck)[0].replace('{N}', L.name(t.wer)), 'Die Wahrheit.', ['verschont', 'entkommen'].includes(t.art) ? '' : 'red']), ['„Ich habe eine Uhr verstellt.“', 'Auch die Wahrheit.'], ['„Ich habe Angst vor dem Morgen.“', ''], ['Schweigen', '', 'quiet']], i => {
      const t = taten[i]; if (t) { const q = TAT[t.art] || TAT.schluck; PU.an(q[2]); K.gasp(); return szene([B(q[1]), ged('Die Kerze zwischen uns brennt schief. Er atmet durch den Mund.')], () => busse(e, t)); } const r = i - taten.length;
      if (r === 0) return szene([B('Das ist keine Sünde.'), du('Warten Sie es ab.')], () => { G.turmuhr?.wink?.(); fertigB(); }); if (r === 1) { PU.an('trauer'); mk(2); return szene([B('Den haben hier alle. Seit dem Herbst.'), B('Ich zünde Ihnen eine an. Welchen Namen soll ich sagen?'), ged('Mir fällt keiner ein.')], fertigB); } szene([ged('Wir schweigen. Er kann es besser als ich.')], fertigB); }));
  }
  function gitter(e) { const x = e.x, z = e.z, a = Math.atan2(P.x - x, P.z - z); n.git = O().mesh(b => { b.k(3); for (let i = -4; i <= 4; i++) b.box(0x24160c, i * .1, 1.55, 0, .02, 1.1, .02, 0, 0, .78).box(0x24160c, i * .1, 1.55, .012, .02, 1.1, .02, 0, 0, -.78); }, x + Math.sin(a) * .52, 0, z + Math.cos(a) * .52); n.git.rotation.y = a; e.ry = a; n.bl = O().lampe(x + Math.sin(a + 1.1) * .8, 1.8, z + Math.cos(a + 1.1) * .8, 0xffb060, 9, 4); n.bl.wichtig = 9; A.lichtNeu(); nah(e, { a, d: 1.25, w: .12, weich: 0 }); }
  function busse(e, t) {
    const B = J(e), b = MS().beichte, s = S(), m = L.merk('benedikt'); wahl('Benedikt', 'Das Gitter ist dünn.', [['„Vergeben Sie mir?“', ''], ['„Sie werden schweigen.“', 'Er sieht dich zum ersten Mal an.', 'red'], ['Aufstehen und gehen', '', 'quiet']], i => {
      if (i === 0) return szene([B('Ich nicht. Das kann nur, wer fehlt.'), B('Drei Nächte. Niemanden. Dann kommen Sie wieder.')], () => { b.busse = 1; b.bis = s.tag + 3; b.zahl = (s.mu?.taten || []).length; sag('Drei Nächte lang niemanden.', 3.4); fertigB(); });
      if (i === 1) { PU.an('angst'); m.furcht = clamp(m.furcht + 45, 0, 100); mk(-3); return szene([B('Das muss ich sowieso. Das wissen Sie doch.'), ged('Seine Hand liegt auf der Glocke. Er läutet nicht. Diesmal nicht.')], () => { if (Math.random() < .4) G.fahndung?.steige?.(e); fertigB(); }); } fertigB(); });
  }
  function fertigB() { const e = n.be; n.git?.parent?.remove(n.git); n.git = null; if (n.bl) { n.bl.int = 0; n.bl.wichtig = 0; } if (e) e.blick = null; A.lichtNeu(); ruhig(); }
  // Wer die Buße hält, bekommt eine Laterne zurück. Benedikt hat dann für ihn gelogen
  function busseMorgen() { const b = MS().beichte, s = S(); if (!b.busse) return; if ((s.mu?.taten || []).length > b.zahl) { b.busse = 0; return; } if (s.tag < b.bis) return; b.busse = 0; mk(10); G.fahndung?.senke?.(2); b.dank = 1; }

  // ================= Anbindung =================
  function schritt(dt) {
    if (n.karten) { for (const q of [...n.sp || [], ...n.gast ? [n.gast] : []]) if (q.m) { const p = teil(q.e.fig, 4), a = q.e.ry, [v, h] = VOR[q.k] || (q === n.gast ? [.185, .27] : VOR.x); q.m.position.set(p[0] + Math.sin(a) * v, p[1] + h, p[2] + Math.cos(a) * v); q.m.rotation.set(-.12, a, 0, 'YXZ'); } if (n.l) n.l.int = 15 + Math.sin(A.zeit * 9) * .8; }
    if (n.sarg && n.auf) { const z = n.auf > 0 ? -2.3 : 0, d = n.sarg.d; d.rotation.z += (z * -1 - d.rotation.z) * Math.min(1, dt * 3.2); }
  }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (S() && n.r === O().gr) schritt(dt); }; }
  { const a = G.bevoelkern; G.bevoelkern = r => { a(r); PU.aus(); document.getElementById('malen')?.remove(); Object.assign(n, { r: O().gr, karten: 0, sp: [], gast: null, sarg: null, git: null, auf: 0, starr: 0, siege: 0, sieht: null }); if (!S() || !offen()) return;
    if (r === 'krug') G.stelle(5, 4, 'Stirnkarte spielen', kartenabend, { rid: 'krug', w: 2, wenn: kannKarte });
    if (r === 'friedhof' && kannGrab()) { const [i, j] = PLATZ[MS().grab.n % PLATZ.length]; let [x, z] = pos(i, j); for (let q = 0; q < 24 && !O().begehbar(O().I(x), O().J(z)); q++) { x = O().X(i) + Math.sin(q) * (.5 + q * .2); z = O().Zz(j) + Math.cos(q) * (.5 + q * .2); } n.hueg = O().mesh(b => { b.k(3); for (let q = 0; q < 14; q++) b.add(new THREE.SphereGeometry(1, 7, 5), q % 3 ? 0x2e2419 : 0x3d3022, Math.sin(q * 2.4) * .16 * Math.sqrt(q), .03, Math.cos(q * 2.4) * .3 * Math.sqrt(q), q, 0, 0, .26, .12, .28); b.box(0x4a3a2a, 0, .5, -1.2, .07, 1, .06).box(0x4a3a2a, 0, .72, -1.2, .46, .07, .05); }, x, 0, z); treten(x, z, 1.5); n.gr_ = G.stelle(0, 0, 'Das frische Grab öffnen', graben, { rid: 'friedhof', w: 1.9, wenn: () => frei() && kannGrab() }); n.gr_.x = x; n.gr_.z = z + .6; n.gx = x; n.gz = z; }
    if (r === 'kirche') G.stelle(3.5, 3, 'Beichten', beichte, { rid: 'kirche', w: 2.2, wenn: kannBeichte }); }; }
  { const a = G.phaseNeu; G.phaseNeu = () => { a?.(); const s = S(); if (!s || s.mensch || !s.ms) return; MS().karte.starr = Math.max(0, MS().karte.starr - (s.phase === 'tag' ? 1 : 0)); busseMorgen(); }; }
  { const a = G.dorfTag; G.dorfTag = b => { a?.(b); const m = S()?.ms; if (!m) return; if (m.beichte?.dank) { m.beichte.dank = 0; b.push('Pfarrer Benedikt sagt, der Gesuchte sei nach Süden geritten. Er wird dabei rot'); } if (m.karte?.gewinn > 90 && !m.karte.rede) { m.karte.rede = 1; b.push('Im Krug heißt es, der Uhrmacher könne nicht verlieren. Man solle ihn einmal ohne Augen spielen lassen'); } }; }
  return { MS, n, kartenabend, geben, frage, ansehen, lesen, zeigen, schluss, gast, ansehenGast, graben, GRAB, malen, beichte, runde_, kannKarte, kannGrab, kannBeichte, PU, busseMorgen };
};
