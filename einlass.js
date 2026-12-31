if(window.FIGURFASSUNG!=='?v=39'&&location.search!=='?neu=39')location.replace(location.pathname+'?neu=39');
// An der Haustür: In der ersten Nacht stand der Fremde draußen, und drinnen lag eine Hand auf dem Riegel. Jetzt steht der Spieler draußen.
// Man sieht alles von innen, mit denselben Bildern wie damals, und hört sich selbst durch das Holz. Kein Text weist darauf hin.
// Ablauf: klopfen, lauschen, was hinter der Tür gemurmelt wird, zweimal das Richtige sagen, im richtigen Atemzug „Bitte.“, fragen, eintreten.
window.baueEinlass = function (A, G, H) {
  const { szene, ged, du, kamera, wahl, mk, teil } = H, { THREE, W, K, P, rnd, pick, clamp, sag, sofort: erz } = A, L = G.leben, S = () => A.S, O = () => A.ort, T = window.TEXTE, KL = () => G.ersteNacht.tuer, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
  // Tür im Dorf: Raum, wer dort aufmacht, und was drinnen steht. Die Kirche fehlt mit Absicht
  const HAUS = { 'Б': ['konrad', ['konrad', 'hanne']], 'Г': ['schmiede', ['barbara']], 'Д': ['amt', ['ansgar']], 'Ж': ['krug', ['veit']], 'З': ['naeherin', ['adelheid']] };
  // hoert: was man durch das Holz murmeln hört. runde: [Satz, wie sehr er trifft, Antwort]. Wer zugehört hat, weiß, was zieht
  const WER = {
    konrad: { klopft: 0, wer: 'Wer klopft da? Es ist mitten in der Nacht.', hoert: 'Wieder ein Zettel. Und ich nicke wieder.', runde: [[['„Ich lese den Leuten vor. Briefe, Zettel, alles.“', 22, 'Zettel? … Auch nachts?'], ['„Ihre Suppe riecht man bis zur Straße.“', 10, 'Das sagen alle. Und dann bleiben sie weg.'], ['„Ihre Kühe sind so still heute.“', -16, 'Woher weißt du das mit den Kühen?']], [['„Niemand muss wissen, dass Sie nicht lesen können.“', 24, 'Elf Jahre. Elf Jahre hat das keiner gesagt.'], ['„Ich bleibe auch nicht lange.“', 5, 'Das sagen die, die lange bleiben.'], ['„Hanne schläft doch schon.“', -12, 'Was geht dich Hanne an?']]], ja: 'Einen Zettel. Dann gehst du wieder.', drin: 'Setz dich. Der hier. Lies ganz langsam.', danke: 'Sie schreibt, dass sie mich mag. Die ganze Zeit schon.' },
    hanne: { klopft: 0, wer: 'Konrad? Hast du dich ausgesperrt?', hoert: 'Blau. Oder grün. Bestimmt ist es blau.', runde: [[['„Ich komme vom Meer. Es hängt noch in meinem Mantel.“', 24, 'Vom Meer? … Wie laut ist es?'], ['„Bei Ihnen brennt als Einziger noch Licht.“', 8, 'Ich schreibe. Nur einen Zettel.'], ['„Konrad schickt mich.“', -16, 'Konrad kann nicht einmal seine Stiefel schicken.']], [['„Nachts leuchtet es. Von unten.“', 24, 'Es leuchtet. Das hat mir niemand erzählt.'], ['„Ich habe Ihnen eine Muschel mitgebracht.“', 12, 'Für mich? Sie kennen mich doch gar nicht.'], ['„Machen Sie auf. Es ist kalt.“', -10, 'Dann gehen Sie schneller.']]], ja: 'Erzählen Sie es mir. Aber leise.', drin: 'Setzen Sie sich ans Licht. Von Anfang an, bitte.', danke: 'Ich rieche es noch. Salz. Kommen Sie wieder?' },
    barbara: { klopft: 1, wer: 'Was?!', hoert: 'Nägel. Nägel. Immer nur Nägel.', runde: [[['„Ich suche ein Schwert. Kein nützliches. Ein schönes.“', 24, 'Ein schönes. Das hat noch keiner bestellt.'], ['„Mein Pferd lahmt.“', 9, 'Welches Bein? Rede.'], ['„So spät noch ganz allein?“', -20, 'Nicht allein. Mit Hammer.']], [['„Sie dürfen es machen, wie Sie wollen.“', 24, 'Ohne Zeichnung? … Ohne Maß?'], ['„Ich zahle das Doppelte.“', 3, 'Geld habe ich. Zeit nicht.'], ['„Haben Sie etwa Angst?“', -10, 'Nein. Genau das macht mir Sorgen.']]], ja: 'Eine Stunde. Das Feuer ist noch warm.', drin: 'Stell dich ans Licht. Wie schwer darf es sein?', danke: 'Ich fange morgen an. Vor den Nägeln.' },
    ansgar: { klopft: 0, wer: 'Das Amt ist geschlossen. Dienstags. Vielleicht.', hoert: 'Neun, zehn, elf. Es geht einfach nicht auf.', runde: [[['„Es geht um die Liste.“', 22, 'Leise! Um Himmels willen, leise!'], ['„Sie arbeiten zu viel, Herr Bürgermeister.“', 12, 'Das sagt sonst niemand. Dabei stimmt es.'], ['„Ich bringe einen Brief.“', -16, 'Keine Briefe mehr. Bitte. Keine Briefe.']], [['„Man kann einen Namen auch wieder streichen.“', 24, 'Streichen? … Das geht?'], ['„Ihrer steht nicht darauf. Noch nicht.“', 11, 'Was heißt noch? Was heißt denn noch?'], ['„Ganz Rabenfurt redet davon.“', -10, 'Dann reden Sie mit Rabenfurt.']]], ja: 'Schnell. Bevor uns jemand sieht.', drin: 'Hier liegt sie. Hier ist auch die Feder.', danke: 'Einer weniger. Ich schlafe heute. Ich glaube, ich schlafe.' },
    veit: { klopft: 0, wer: 'Wir haben geschlossen. Außer du bist mein Bruder.', hoert: 'Alle Stühle hoch. Nur der am Fenster nicht.', runde: [[['„Ich sitze gern, wo es zieht.“', 24, 'Das hat er auch immer gesagt.'], ['„Haben Sie noch einen Stuhl frei?“', 12, 'Einen. Der ist eigentlich besetzt.'], ['„Ich zahle, was die anderen schulden.“', -8, 'Das glaube ich seit Jahren keinem mehr.']], [['„Dann halte ich ihm den Platz warm.“', 24, 'Da hat so lange keiner gesessen.'], ['„Niemand sollte allein austrinken.“', 12, 'Nein. Das sollte niemand.'], ['„Ihr Bruder kommt nicht mehr.“', -20, 'Geh. Geh weg von meiner Tür.']]], ja: 'Ein Glas. Dann ist Schluss.', drin: 'Setz dich ans Fenster. Ich hole zwei.', danke: 'Schön war das. Wie früher. Genau wie früher.' },
    adelheid: { klopft: 1, wer: 'Wir haben geschlossen. Kommen Sie morgen.', hoert: 'Eine Naht noch. Es sieht ja doch niemand.', runde: [[['„Bei Ihnen brennt Licht. Und da hängt ein Kleid.“', 22, 'Sie sehen es? Von draußen?'], ['„Mein Mantel ist gerissen.“', 9, 'Der hält bis morgen. Meine Mäntel halten.'], ['„Sie haben für einen Zylinder genäht.“', -18, 'Ich habe nie gefragt, für wen.']], [['„Es ist das Schönste im ganzen Tal.“', 24, 'Das hat noch niemand gesehen. Niemand.'], ['„Morgen hat es wieder keiner gesehen.“', 14, 'Sie sind grausam. Und Sie haben recht.'], ['„Machen Sie auf. Ich friere.“', -8, 'Gehen Sie ein Stück. Gehen hilft.']]], ja: 'Nur ansehen. Und leise. Hier schläft jemand.', drin: 'Hier. Fassen Sie es ruhig an.', danke: 'Sie haben es gesehen. Jetzt ist es für jemanden.' }
  };
  const NEIN = ['Gehen Sie jetzt. Ich habe Sie nicht gehört.', 'Ich mache nachts nicht auf. Niemandem.', 'Sie sind mir zu freundlich.'], WARNT = ['Rupert sagt, man soll nicht antworten, wenn einer höflich ist.', 'Sie sagen am Brunnen, er bittet immer. Bitten Sie auch?', 'Nicht antworten, hat Barbara gesagt. Nicht antworten.'];
  let n = null;
  // Was für diesen Besuch geplant war, geschieht nur, solange er dauert
  const spaeter = (t, f) => { const q = n; H.spaeter(t, () => { if (n === q) f(); }); }, folge = (...l) => { let s = 0; for (const [d, f] of l) spaeter(s += d, f); };

  // ---------- Vor der Tür ----------
  const nacht = () => S().tag, TB = () => { const s = S(), b = s.tb ||= {}; b.zahl ??= 0; b.warn ??= 0; b.p ||= {}; return b; };
  function werDa(c) { const h = HAUS[c]; return h && h[1].find(k => L.lebt(k) && !G.unterwegs(k) && !(L.daten(k).geh > 0) && !L.merk(k).marke) || null; }
  const geht = d => !!d && d.art === 'haus' && O().rid === 'dorf' && L.offen() && S().q > 9 && G.lehre.frei('klopfen') && A.nacht() && !!werDa(d.c) && TB().p[d.c] !== nacht();
  function nah() { if (n || G.fest || A.sz || A.modus !== 'spiel' || !S() || O().rid !== 'dorf' || O().id !== 'welt' || G.pirsch.n?.e?.j.stufe) return null; const d = O().tu.find(t => t.art === 'haus' && Math.hypot(t.x - t.dx * 1.1 - P.x, t.z - t.dz * 1.1 - P.z) < 1.5); return d && geht(d) ? d : null; }
  { const a = G.vorrang; G.vorrang = () => { const g = a?.(); if (g) return g; const d = nah(); if (!d) return null; const q = O().aktion(), std = Array.isArray(q?.[0]) ? q[0] : q; return [['Höflich klopfen', () => beginne(d)], std && !/klopfen/i.test(std[0]) ? std : null]; }; }

  // ---------- Bühne: das Zimmer dahinter ----------
  // Alles an der Tür in ihren eigenen Maßen: u an der Wand entlang, y hoch, w in den Raum hinein (nach draußen negativ)
  const D = (u, y, w) => { const d = n.d; return [d.x - d.dx * w - d.dz * u, y, d.z - d.dz * w + d.dx * u]; }, dreh = w => Math.atan2(n.d.dx, n.d.dz) + (w || 0);
  const kam = (p, z, f, o = {}) => { const q = typeof z === 'function' ? z : () => D(...z); kamera({ p: () => D(...p), z: q, f: innerHeight > innerWidth ? f * 1.12 : f, atem: .002, scharf: true, ...o }); }, kopf = f => () => teil(f, 4, 0, 0, 0);
  function beginne(d) {
    const s = S(), c = d.c, k = werDa(c), b = TB(); if (!k) return; b.p[c] = nacht(); K.knock(1, d); G.fest = true; A.stickAus(); A.lid(1, 4); n = { c, k, w: WER[k], name: L.name(k), aussen: [d.x - d.dx * 2.3, d.z - d.dz * 2.3], ry: Math.atan2(d.dx, d.dz), v: clamp(46 - b.warn * 9 - L.merk(k).furcht * .3, 14, 60), art: wendung(b), ns: s.nichtSpeichern, t: 0, z: '', r: 0, rZ: 0, takt: [] };
    spaeter(.6, () => { s.nichtSpeichern = 1; G.ohneKasimir = true; const h = HAUS[c][0]; O().starte('welt', h, [3, 2, 0]); G.fest = true; A.lid(1, 99, 1); const los = () => O().kul?.wart ? spaeter(.2, los) : bau(); los(); });
  }
  function bau() {
    const o = O(), d = n.d = o.tu.find(t => t.c === n.c); if (!d?.m) return ende('nichts'); n.gr = o.gr; o.npcs.slice().forEach(e => o.persoenlich(e)); document.querySelectorAll('#raum,#karte').forEach(q => q.style.opacity = 0); n.sinn = d.sinn; d.sinn = .86; d.spalt = 0; d.auf = 0;
    const kl = KL(), e = n.e = o.person(T.leute[n.k].typ || n.k, 0, ...((p) => [p[0], p[2]])(D(.55, 0, 2.2)), { p: n.k, n: n.name, stumm: 1, fest: 1, geist: 1, tempo: 1, r: .1 }); e.ry = dreh(.2); W.sk.haende?.(e.fig, { detail: .9 }); [P.x, , P.z] = D(-1.2, 0, 2.6); P.fig.g.visible = false; G.pWeg = 1;
    n.spalt = kl.spaltAn(d); n.spalt.u.schuh.value = 0; n.stange = kl.riegelAn(d, d); riegel(); n.ke = kl.kerzeBauen(); n.ke.wo = () => D(-.62, .02, 1.05); n.ke.dy = .55; n.ke.int = 26; n.licht = o.lampe(...D(1.0, 1.9, .9), 0xffa050, 5, 3.4); n.licht.wichtig = 8; n.kalt = o.lampe(...D(-.3, 2.2, -.9), 0x9dbbe6, 0, 6); n.kalt.wichtig = 8;
    n.nacht = o.mesh(b => { b.k(0).box(0x0a121d, 0, 1.6, 0, 5, 4, .04); }, ...D(0, 0, -2.6)); n.nacht.rotation.y = dreh(); n.nacht.visible = false; A.lichtNeu(); A.buehne({ karte: .22, lampe: .16, mond: .25, umgeb: .16 }, 9, true); K.stille(1); n.tick = .6;
    // Dasselbe Bild wie damals: der Lichtstreif unter der Tür, und zwei Schuhe
    kam([.62, .13, 1.45], [.05, .10, -.05], 34); A.lid(0, 2); folge([1.4, () => { n.schuh = 1; K.knarren(P); }], [1.5, klopfen]);
  }
  const riegel = () => { const kl = KL(); n.stange?.position.set(1.19 - kl.WEG * glatt(n.r), kl.RIEGEL_Y + (n.hop || 0), .088); };
  const an = (x, y, z) => { n.d.m.updateMatrixWorld(true); const v = new THREE.Vector3(x, y, z).applyMatrix4(n.d.m.matrixWorld); return [v.x, v.y, v.z]; };
  const stell = (u, w, ry) => { const [x, , z] = D(u, 0, w); n.e.x = x; n.e.z = z; n.e.ry = dreh(ry); n.e.ziel = null; }, sie = (t, f) => ({ w: n.name, an: n.e, t, f }), ich = (t, f) => ({ ...du(t), f: () => { K.whisper(n.d); f?.(); } });

  // ---------- Klopfen: Der Spieler schlägt selbst, im eigenen Takt ----------
  function klopfen() {
    kam([.75, 1.62, .95], [.04, 1.42, .05], 34); const schlag = () => { n.takt.push(n.t); K.knock(1, n.d); n.beb = 1; n.hopV = 1; A.ruettel(.16); if (n.takt.length === 1) kam([.16, 1.56, .95], () => an(1.12, KL().RIEGEL_Y, .1), 30); if (n.takt.length < 3) spaeter(.12, () => A.tat('Klopfen', schlag)); else spaeter(1.2, n.art === 'leer' ? vonSelbst : n.art === 'falle' ? freundlich : antwort); };
    A.tat('Klopfen', schlag);
  }
  function antwort() {
    const q = n.takt, ab = (q[2] - q[0]) / 2, eilig = ab < .55, passt = eilig === !!n.w.klopft; n.v += passt ? 12 : -4; if (ab < .22) { n.v -= 12; A.verdacht(3); } n.tick = 0; K.stille(0); stell(.55, 1.5, .1); n.ke.wo = () => D(-.10, .02, 1.35);
    kam([-.35, 1.5, .55], kopf(n.e.fig), 30); W.sk.miene?.(n.e.fig, { schreck: passt ? .2 : .6, lider: 0 });
    spaeter(.8, () => { const warn = TB().warn > 1; szene([warn ? sie(pick(WARNT)) : sie(n.w.wer), sie(`${n.w.hoert}`, () => { K.stille(1); n.tick = .6; kam([.10, 1.55, .45], kopf(n.e.fig), 24, { weich: 1.2 }); }), ich('Guten Abend. Verzeihen Sie die Stunde.', () => kam([1.0, 1.45, 1.8], [.24, 1.34, 0], 34)), ich('Hier war das einzige Licht.', () => kam([.8, 1.42, 1.4], [.26, 1.34, 0], 32, { weich: .9 }))], () => runde(0)); });
  }

  // ---------- Zwei Türen, die anders sind ----------
  // leer: Niemand ist da, und jemand öffnet. falle: Sie haben ihn erwartet. Selten, nie zweimal in einer Woche
  function wendung(b) { if (n?.art) return n.art; if (b.zahl < 2 || S().tag - (b.dreht ?? -9) < 6 || Math.random() > .3) return ''; b.dreht = S().tag; b.mal = (b.mal || 0) + 1; return b.warn >= 2 && b.mal % 2 === 0 && andere().length > 1 ? 'falle' : 'leer'; }
  const andere = () => ['konrad', 'barbara', 'hanne', 'ansgar', 'veit', 'adelheid', 'korbinian'].filter(k => k !== n?.k && L.lebt(k)).slice(0, 3), stimme = (t, f) => ({ w: 'Eine Stimme', t, f: () => { K.whisper(P); f?.(); } });
  function vonSelbst() {
    n.tick = 0; K.stille(0); n.e.fig.g.visible = false; n.e.geist = 1; aufRiegel(30);
    folge([2.6, () => { n.rZ = 1; K.riegel(n.d); aufRiegel(24, { weich: 1 }); }], [2.2, oeffnen]);
  }
  function freundlich() {
    n.tick = 0; K.stille(0); stell(.55, 1.0, .1); W.sk.miene?.(n.e.fig, { laecheln: .9, lider: 0 }); kam([-.35, 1.5, .55], kopf(n.e.fig), 28);
    spaeter(.8, () => szene([sie('Ach, Sie sind es. Kommen Sie nur.'), ich('Sie kennen mich doch gar nicht.', () => { stell(.35, .75, .05); kam([-.5, 1.5, .3], kopf(n.e.fig), 26); }), sie('Es ist offen. Es war den ganzen Abend offen.', () => kam([-.42, 1.53, .3], kopf(n.e.fig), 21, { weich: 1.4 }))], () => { n.rZ = 1; K.riegel(n.d); aufRiegel(26); spaeter(1.6, oeffnen); }));
  }
  function leerDrin() {
    n.geht = null; [P.x, , P.z] = D(-.2, 0, 1.75); P.ry = dreh(0); n.d.tempoZu = .5; n.d.spalt = 0; K.creak(n.d); kam([.1, 1.62, 1.6], [.25, 1.1, 5], 46, { ich: 1 }); n.kalt.int = 0; A.lichtNeu();
    folge([2.2, () => { K.thud(n.d); A.ruettel(.2); }], [1.0, () => { n.rZ = 0; K.riegel(n.d); aufRiegel(28); }], [2.4, () => szene([ged('Ich habe den Riegel nicht berührt.', () => kam([-.75, 1.5, .5], kopf(P.fig), 26)), stimme('Setzen Sie sich doch. Sie sitzen ja schon.')], () => {
      n.nacht.visible = false; kam([.75, 1.62, 1.75], [.04, 1.42, .05], 36); const poch = () => { K.knock(1, n.d); n.beb = 1; n.hopV = 1; A.ruettel(.22); }; folge([1.6, poch], [.9, poch], [.9, poch], [1.8, () => szene([stimme('Guten Abend. Verzeihen Sie die Stunde.', () => kam([.45, 1.5, 1.1], [.05, 1.38, 0], 28, { weich: .8 })), ged('Das ist meine Stimme.', () => { K.heart(1.3); kam([-.55, 1.55, .5], kopf(P.fig), 20); })], () => {
        aufRiegel(30); A.tat('Den Riegel festhalten', () => { A.tat(); K.heart(1.5); szene([stimme('Bitte.')], () => { n.rZ = 1; K.riegel(n.d); aufRiegel(20, { weich: .5 }); spaeter(1.3, () => { n.ke.int = 0; n.licht.int = 0; n.ke.g.visible = false; A.lichtNeu(); K.dumpf(.4, 1.6); A.ruettel(.7); A.lid(1, 40, 1); K.stille(0); ende('leer'); }); }); }, 'rot'); })]);
    })]);
  }
  function falle() {
    const o = O(), l = andere(); n.geht = null; [P.x, , P.z] = D(-.1, 0, 1.45); P.ry = dreh(0); stell(.1, 2.3, Math.PI); n.e.blick = null; n.e.ry = dreh(Math.PI); n.ke.int = 10; n.licht.int = 0; A.lichtNeu(); n.d.tempoZu = 5; n.d.spalt = 0; K.stille(0);
    n.mehr = l.map((k, i) => { const [x, , z] = D([-.62, .78, .16][i], 0, [2.9, 3.0, 3.7][i]), e = o.person(T.leute[k].typ || k, 0, x, z, { p: k, n: L.name(k), stumm: 1, fest: 1, geist: 1, r: .1 }); e.ry = dreh(0); e.fig.g.visible = false; return e; });
    kam([.2, 1.6, .7], [.1, 1.4, 2.4], 40, { ich: 1 });
    folge([.8, () => { K.thud(n.d); A.ruettel(.5); }], [1.6, () => szene([ich('Sie drehen mir den Rücken zu.'), sie('Rupert sagt, man soll ihm nicht in die Augen sehen.')], () => { n.mehr.forEach(e => { e.fig.g.visible = true; W.sk.miene?.(e.fig, { lider: 1 }); }); W.sk.miene?.(n.e.fig, { lider: 1, laecheln: 0 }); stell(.1, 2.3, 0); kam([.2, 1.6, .6], [.1, 1.42, 2.4], 50, { ich: 1 }); n.licht.int = 40; [n.licht.x, , n.licht.z] = D(.2, 0, 1.3); A.lichtNeu(); A.stich(1); A.ruettel(.3);
      folge([1.8, () => szene([{ w: n.mehr[0].n, an: n.mehr[0], t: 'Jetzt.', f: () => K.bell(2) }], () => { A.schmerz(Math.max(0, Math.min(18, S().hp - 8)), null, true); A.verdacht(12); K.gasp(); A.ruettel(.9); A.lid(1, 40, 1); TB().warn = 1; ende('falle'); })]); })]);
  }

  // ---------- Schmeicheln ----------
  function runde(i) {
    const r = n.w.runde[i], l = r.map((q, k) => [q, Math.random()]).sort((a, b) => a[1] - b[1]).map(q => q[0]); stell(i ? .32 : .45, i ? .62 : 1.0, .05); n.ke.wo = () => D(-.35, .02, .95);
    wahl(n.name, i ? 'Man hört den Atem. Ganz nah am Holz.' : '„' + n.w.hoert + '“', l.map(q => [q[0]]), k => {
      const q = l[k ?? 0]; n.v = clamp(n.v + q[1], 0, 100); const nah = q[1] > 0; if (!nah) K.gelenk(n.e, 3); szene([ich(q[0].slice(1, -1), () => { kam([-.42, 1.53, .22 + (i ? 0 : .3)], kopf(n.e.fig), 25); W.sk.miene?.(n.e.fig, { laecheln: q[1] > 18 ? .7 : q[1] > 0 ? .3 : 0, schreck: nah ? 0 : .6, lider: nah ? .18 : 0 }); }), sie(q[2], () => kam([-.42, 1.53, .22 + (i ? 0 : .3)], kopf(n.e.fig), 21, { weich: 1.4 }))], () => n.v < 24 ? nein() : i ? hand() : runde(1));
    });
  }

  // ---------- Die Hand auf dem Riegel ----------
  // Sie hält ihn zu. Wer „Bitte.“ sagt, während sie atmet, verliert sie. In dem Augenblick, in dem sie den Atem anhält, gehört sie ihm
  function hand() {
    const e = n.e, f = e.fig; stell(.52, .54, 0); const z = (q, s) => () => { const p = an(q - KL().WEG * glatt(n.r), KL().RIEGEL_Y, .165), w = (n.zitter || 0) * .004; return [p[0] + Math.sin(A.zeit * 47 + q * 9) * w, p[1] + .05 + Math.sin(A.zeit * 61 + q) * w, p[2] + Math.sin(A.zeit * 39 + s) * w]; }, r = D(1, 0, 0), m = D(0, 0, 0), q = [r[0] - m[0], 0, r[2] - m[2]]; f.los(); f.hin = { R: { o: z(1.22, 1), fi: [n.d.dx * .86, -.42, n.d.dz * .86], ha: [-n.d.dx * .42, -.86, -n.d.dz * .42], el: [-n.d.dx * .4 + q[0] * .5, -.8, -n.d.dz * .4 + q[2] * .5] }, L: { o: z(.98, 2), fi: [n.d.dx * .86, -.42, n.d.dz * .86], ha: [-n.d.dx * .42, -.86, -n.d.dz * .42], el: [-n.d.dx * .4 - q[0] * .5, -.8, -n.d.dz * .4 - q[2] * .5] } }; f.haende?.({ griffR: .95, griffL: .95 });
    W.sk.miene?.(f, { laecheln: .2, schreck: .3, lider: .1 }); n.licht.int = 12; A.lichtNeu(); aufRiegel(34); K.stille(0); n.zitter = .8; n.atem = { t: 0, z: 'atmet', bis: rnd(2.8, 5.2), at: 0, mal: 0 }; spaeter(.7, () => { if (n?.atem) A.tat('„Bitte.“', bitte, 'rot'); });
  }
  // Von der Seite, an der sie steht, damit der Arm die Hände nicht verdeckt
  const aufRiegel = (f, o) => { const q = an(1.10, KL().RIEGEL_Y, .12), u = (q[0] - n.d.x) * -n.d.dz + (q[2] - n.d.z) * n.d.dx, s = u > 0 ? 1 : -1; kam([u + s * .92, KL().RIEGEL_Y + .56, .40], () => an(1.06, KL().RIEGEL_Y - .01, .10), f, o); };
  function atmen(dt) {
    const a = n.atem; if (!a || a.aus) return; a.t += dt; if ((a.at -= dt) < 0 && a.z === 'atmet') { a.at = 1.15; K.atem(.75); K.tick(); }
    if (a.z === 'atmet' && a.t > a.bis) { a.z = 'haelt'; a.t = 0; a.bis = .95 + n.v * .009; n.zitter = 0; K.heart(.9); aufRiegel(27, { weich: 1.5 }); }
    if (a.z === 'haelt' && a.t > a.bis) { a.mal++; a.z = 'atmet'; a.t = 0; a.bis = rnd(2, 3.6); a.at = .1; n.zitter = 1 + a.mal * .4; n.v -= 10; aufRiegel(34, { weich: 1.5 }); if (a.mal > 2) { a.aus = 1; A.tat(); nein(); } }
  }
  function bitte() {
    const a = n.atem, gut = a.z === 'haelt'; if (a.aus) return; a.aus = 1; K.whisper(n.d); erz('„Bitte.“', 1.5); n.zitter = 0;
    if (!gut) { n.v -= 26; K.gasp(); if (n.v < 24 || a.zweit) return spaeter(1.4, nein); return spaeter(1.6, () => { K.gelenk(n.e, 2); szene([sie('Was haben Sie da gerade gesagt?', () => kam([-.42, 1.53, .24], kopf(n.e.fig), 22))], () => { hand(); n.atem.zweit = 1; }); }); }
    W.sk.miene?.(n.e.fig, { laecheln: .7, schreck: 0, lider: .3 }); aufRiegel(24, { weich: 1 }); spaeter(1.5, () => { n.rZ = 1; K.riegel(n.d); }); spaeter(2.8, oeffnen);
  }

  // ---------- Sie macht auf ----------
  function oeffnen() {
    const e = n.e, f = e.fig; A.tat(); f.hin = null; f.haende?.({ griffR: 0, griffL: 0 }); n.nacht.visible = true; for (const m of n.spalt.m) m.visible = false; [P.x, , P.z] = D(-.05, 0, -1.02); P.ry = dreh(Math.PI); P.fig.g.visible = true; G.pWeg = 0; P.fig.spiel('hypnose', { neu: 1, ein: .01 }); leer(1); W.sk.miene?.(P.fig, { lider: 0, laecheln: 0 }); n.kalt.int = 60; { const [x, y, z] = D(-.1, 2.35, -1.75); Object.assign(n.kalt, { x, y, z }); } n.licht.int = 7; n.ke.int = 16; A.buehne({ karte: .14, lampe: .24, mond: .3, umgeb: .13 }, 2); A.lichtNeu();
    stell(.85, 1.15, -.35); n.d.tempo = .34; n.d.spalt = 1; K.creak(n.d); K.door(n.d); n.ke.wo = () => D(-.62, .02, 1.55); kam([.62, 1.50, 2.55], [-.02, 1.34, -.4], 36);
    folge([2.6, () => { K.stille(0); K.heart(1.1); kam([.30, 1.45, 1.25], kopf(P.fig), 30, { weich: .9 }); }], [1.7, () => { W.sk.miene?.(P.fig, { laecheln: .9, lider: 0 }); n.licht.int = 40; n.ke.int = 34; A.buehne({ karte: .22, lampe: .6, mond: .3, umgeb: .18 }, 1.4); A.lichtNeu(); }], [1.1, () => A.tat('„Darf ich eintreten?“', darf)]);
  }
  const leer = an => { for (const w of [P.fig.waffe, P.fig.fackel]) if (w) w.visible = !an; };
  function darf() {
    const e = n.e, leer = n.art === 'leer'; K.whisper(n.d); n.licht.int = 14; n.ke.int = 46; A.lichtNeu(); szene([leer ? stimme('Sie müssen nicht fragen. Sie waren schon hier.', () => kam([-.25, 1.6, -.2], [.3, 1.2, 4], 44, { ich: 1 })) : sie(n.art ? 'Aber ja. Wir bitten darum.' : n.w.ja, () => { stell(.55, 1.1, -.15); W.sk.miene?.(e.fig, { laecheln: .5, lider: .1 }); kam([-.45, 1.52, .15], kopf(e.fig), 26); })], () => {
      // Der Schuh auf der Schwelle, wie damals
      stell(-.95, 1.9, .5); kam([.72, .15, 1.0], [.0, .12, -.02], 36); n.geht = { t: 0 }; folge([1.9, () => { K.stille(0); K.thud(n.d); A.ruettel(.12); }], [1.6, () => leer ? szene([ich('Guten Abend?', () => kam([.55, 1.58, 2.5], kopf(P.fig), 25))], leerDrin) : n.art === 'falle' ? falle() : szene([ich('Danke.', () => kam([.55, 1.58, 2.5], kopf(P.fig), 25)), ich('Schließen Sie bitte ab. Man weiß nie, wer noch kommt.', () => kam([.45, 1.56, 2.2], kopf(P.fig), 21, { weich: .8 }))], abschliessen)]);
    });
  }
  function abschliessen() {
    const s = S(), h = HAUS[n.c][0]; n.geht = null; [P.x, , P.z] = D(-.55, 0, 2.05); P.ry = dreh(.3); stell(.3, .55, .1); n.d.tempoZu = .8; n.d.spalt = 0; K.door(n.d); n.kalt.int = 0; A.buehne({ karte: .26, lampe: .20, mond: .25, umgeb: .18 }, 2); A.lichtNeu(); aufRiegel(34); s.ein[h] = 1; G.eingeladen?.(h);
    folge([1.4, () => { n.nacht.visible = false; K.thud(n.d); A.ruettel(.12); }], [.7, () => { n.rZ = 0; K.riegel(n.d); aufRiegel(26, { weich: 1.2 }); }], [1.4, () => { stell(.05, 1.15, Math.PI - .5); n.e.blick = P; n.licht.x = D(.9, 0, 1.6)[0]; n.licht.z = D(.9, 0, 1.6)[2]; A.lichtNeu(); szene([sie(n.w.drin, () => kam([-.75, 1.55, 1.75], kopf(n.e.fig), 28))], drinnen); }]);
  }

  // ---------- Drinnen ----------
  function drinnen() {
    TB().zahl++; const e = n.e, m = L.merk(n.k); K.stille(0); wahl(n.name, 'Die Tür ist abgeschlossen. Von innen.', [['Näher kommen', 'Trinken. Es wird niemand klopfen.', 'red'], ['Bleiben und zuhören', 'Bis die Kerze unten ist.'], ['Gehen', 'Das Licht war schön.']], k => {
      if (k === 0) { n.biss = 1; TB().warn = Math.min(3, TB().warn + 1); G.fest = false; kamera(); G.stimmen.setze(L.daten(n.k), 'liebe'); const [x, , z] = D(-.55, 0, 1.55); P.x = x; P.z = z; P.ry = Math.atan2(e.x - x, e.z - z); return A.trinken(e); }
      if (k === 1) { A.lid(1, 1.6); return spaeter(1.6, () => { n.ke.int = 9; A.lichtNeu(); A.lid(0, 1.4); K.tick(); const neu = !m.bleibt; m.bleibt = 1; m.furcht = 0; if (neu) S().geheim++; mk(3); A.verdacht(-6); szene([neu ? sie(L.wesen(n.k).geheim ? 'Das habe ich noch niemandem gesagt.' : n.w.danke) : null, neu ? ged(L.wesen(n.k).geheim) : null, sie(n.w.danke, () => kam([-.75, 1.55, 1.75], kopf(e.fig), 24))].filter(Boolean), () => ende('gut')); }); }
      mk(2); szene([ich('Danke für das Licht.'), sie('Sie waren gar nicht so lange da.')], () => ende('gut'));
    });
  }
  // Nach dem Trinken: lebt der Mensch, sitzt er am Tisch und lächelt. Stirbt er, brennt die Kerze herunter
  { const a = G.gebissen; G.gebissen = (e, gold) => { if (!n || n.e !== e) return a?.(e, gold); a?.(e, gold); const m = L.merk(n.k); m.narbe = 1; m.nacht = nacht(); G.fest = true; spaeter(.4, () => szene([sie(gold ? 'Kommen Sie gut nach Hause.' : 'Mir ist so kalt. Machen Sie die Tür zu?')], () => ende(gold ? 'gut' : 'schwach'))); }; }
  { const a = G.gestorben; G.gestorben = e => { if (!n || n.e !== e) return a?.(e); const m = L.merk(n.k); m.tot = nacht(); m.gefunden = nacht(); a?.(e); G.grauen.tod(e, () => ende('tot')); }; }

  // ---------- Enden ----------
  function nein() {
    A.tat(); const e = n.e; n.atem = null; if (e.fig.hin) { e.fig.hin = null; e.fig.haende?.({ griffR: 0, griffL: 0 }); } n.zitter = 0; stell(.5, 1.5, .1); W.sk.miene?.(e.fig, { schreck: .6, laecheln: 0, lider: 0 }); szene([sie(pick(NEIN), () => kam([-.3, 1.5, .5], kopf(e.fig), 26))], () => { K.hauch(e); n.ke.int = 0; n.licht.int = 0; n.ke.g.visible = false; A.lichtNeu(); n.schuh = 1; kam([.62, .13, 1.45], [.05, .10, -.05], 34); K.stille(0); A.verdacht(6); L.merk(n.k).furcht = clamp(L.merk(n.k).furcht + 14, 0, 100); folge([1.8, () => { n.schuh = 0; }], [1.8, () => ende('nein')]); });
  }
  function aufraeumen() { const q = n; n = null; if (!q) return; if (q.ns) S().nichtSpeichern = q.ns; else delete S().nichtSpeichern; if (q.d) { q.d.sinn = q.sinn; q.d.spalt = null; } if (q.e?.fig) q.e.fig.hin = null; A.tat(); G.pWeg = 0; G.ohneKasimir = false; leer(0); P.fig.g.visible = true; P.fig.los?.('hypnose'); W.sk.miene?.(P.fig, { laecheln: 0 }); document.querySelectorAll('#raum,#karte').forEach(q => q.style.opacity = ''); }
  function ende(wie) {
    const q = n; if (!q || q.aus) return; q.aus = 1; G.fest = true; A.lid(1, 3); spaeter(.7, () => { aufraeumen(); A.buehne(); kamera(); O().starte('welt', 'dorf', [12, 8, 0]); [P.x, P.z] = q.aussen; P.v = P.vx = P.vz = 0; P.ry = q.ry + Math.PI; A.cv.yaw = P.ry + Math.PI; A.cv.neu = 1; K.stille(1); G.fest = false; A.lid(0, 2.4); A.speichern();
      if (wie === 'gut' || wie === 'tot' || wie === 'schwach') spaeter(1.2, () => { K.riegel?.(P); }); if (wie === 'nein') spaeter(1, () => sag('Hinter der Tür hält jemand den Atem an.', 3)); if (wie === 'leer') spaeter(1, () => sag('Die Tür ist zu. Dahinter hat nie Licht gebrannt.', 4)); if (wie === 'falle') spaeter(1, () => sag('Drinnen lacht niemand. Sie zählen nach, ob alle noch da sind.', 4)); const f = G.nachTod; G.nachTod = null; if (f) spaeter(3, f); });
  }

  // ---------- Jeder Augenblick ----------
  { const a = G.schritt; G.schritt = dt => { a(dt); if (!n?.gr) return; if (O().gr !== n.gr) { aufraeumen(); kamera(); A.tat(); G.fest = false; return; } n.t += dt; const u = n.spalt.u; u.t.value += dt; u.schuh.value += clamp((n.schuh || 0) - u.schuh.value, -dt * .9, dt * .9); if (n.ke) KL().kerzeLauf(n.ke, dt);
    if (n.beb > 0) { n.beb = Math.max(0, n.beb - dt * 4); const p = n.d.m.position; n.p0 ??= [p.x, p.z]; const w = .016 * n.beb * Math.abs(Math.sin(n.beb * 21)); p.x = n.p0[0] - n.d.dx * w; p.z = n.p0[1] - n.d.dz * w; }
    if (n.hopV != null) { n.hop = Math.max(0, (n.hop || 0) + n.hopV * .32 * dt); n.hopV -= dt * 7; if (n.hop <= 0 && n.hopV < 0) { n.hopV = null; n.hop = 0; K.clank(n.d); } riegel(); } if (n.r !== n.rZ) { n.r += clamp(n.rZ - n.r, -dt * 1.5, dt * 1.5); riegel(); }
    if (n.tick > 0 && (n.tickT = (n.tickT || 0) - dt) < 0) { n.tickT = 1; K.tick(); } atmen(dt);
    if (n.geht) { n.geht.t += dt; const [x, , z] = D(-.05 - .4 * glatt(n.geht.t / 3.2), 0, -1.02 + 2.5 * glatt(n.geht.t / 3.2)); P.v = Math.hypot(x - P.x, z - P.z) / Math.max(dt, .001); P.x = x; P.z = z; if (n.geht.t > .1 && !n.geht.los) { n.geht.los = 1; P.fig.los('hypnose'); K.step(1, 'holz', P); } } }; }
  { const a = G.lade; G.lade = () => { if (n) { aufraeumen(); G.kam = null; G.ich = false; } a?.(); }; }
  return { get n() { return n; }, zu: d => A.nacht() && O().rid === 'dorf' && TB().p[d.c] === nacht(), geht, beginne, werDa, bitte, WER, HAUS, gast: e => n?.e === e ? { n: n.name, j: { k: n.k } } : null };
};
