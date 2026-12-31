// Das Grauen der eigenen Jagd. beute.js regelt, wie ein Mensch läuft und was ihm Angst macht. Hier steht, was es für ihn bedeutet:
// eigene Sätze bis zum letzten, der Blick aus seinen Augen, falsche Hoffnung, fremde Türen, die zubleiben, und die Hände beim Trinken.
// Regeln: keine Wunde im Bild, nichts wird erklärt, nach einem Tod bleibt es still.
window.baueGrauen = function (A, G, H) {
  const { kamera, spaeter, folge, teil, frei_ } = H, { W, K, P, cv, rnd, pick, clamp, wd, sofort: erz } = A, L = G.leben, J = G.pirsch, S = () => A.S, O = () => A.ort, N = () => J.n, FX = () => A.fx;
  const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), vorname = e => e.n.split(' ').at(e.j?.k?.startsWith('fd_') ? 0 : -1), mein = e => !!e?.j && N()?.l.includes(e);

  // ---------- Was sie sagen ----------
  // verdacht: noch ein Witz. panik: nur noch Namen. still: kein Schrei mehr. hoff: gleich zu Hause. bruch: die Hoffnung ist aus. ende: der letzte Satz, er hört mitten im Wort auf
  const SATZ = {
    konrad: { verdacht: ['Berta? Bist du aus dem Stall?', 'Hanne? Hör auf mit dem Unsinn.', 'Ich habe eine Mistgabel. Zu Hause.'], panik: ['Hanne! Mach auf! Ich bin es!', 'Nimm die Kühe! Nimm sie alle!', 'Ich kann nicht so schnell. Mein Knie!'], still: ['Die Zettel liegen unter dem Bett. Lies du sie mir vor.', 'Es ist so still. Bei mir ist es nie still.'], hoff: ['Da ist der Zaun. Mein Zaun.', 'Hanne hat Licht gelassen. Gutes Mädchen.'], bruch: ['Den habe ich doch in der Tasche gehabt.', 'Ich war doch schon da.'], ende: ['Sag Hanne, ich habe sie alle aufgeh', 'Wer melkt denn morgen die'] },
    hanne: { verdacht: ['Elf Schritte bis zum Licht. Zehn.', 'Konrad, wenn du das bist, schläfst du im Stall.', 'Der Eimer war das. Nur der Eimer.'], panik: ['Neun. Acht. Bitte. Sieben.', 'Konrad! Konrad, wach auf!', 'Ich habe nichts bei mir! Nur Wasser!'], still: ['Ich wollte einmal das Meer sehen.', 'Null.'], hoff: ['Drei. Zwei. Gleich.', 'Ich sehe unser Fenster. Ich sehe es.'], bruch: ['Eins. Es war nur noch eins.', 'Bitte. Er kann doch nicht lesen.'], ende: ['Ist es laut, das M', 'Er weiß nicht, wo die Kerzen'] },
    benedikt: { verdacht: ['Herr? … Endlich?', 'Ich höre. Ich höre doch zu.', 'Wenn das eine Prüfung ist, bin ich müde.'], panik: ['Du bist nicht Er. Du bist nicht Er!', 'Vater unser, der du … der du …', 'Walburga! Läute! Jemand muss läuten!'], still: ['Dann war da nie jemand.', 'Ich habe es ihnen jeden Sonntag versprochen.'], hoff: ['Die Kirchentür. Danke. Danke.', 'Er hat mich also doch gehört.'], bruch: ['Das ist ein grausamer Witz, Herr.', 'Ich habe Ihm eben noch gedankt.'], ende: ['Sag ihnen, dass Er am Ende', 'Es ist gar nicht hell, es ist'] },
    barbara: { verdacht: ['Ich habe einen Hammer. Und einen schlechten Tag.', 'Wer schleicht, zahlt doppelt.', 'Veit, wenn du das bist, brennt dein Krug.'], panik: ['Komm raus, wo ich dich sehe!', 'Eins gegen eins! Traust du dich nicht?', 'Korbinian! Den großen Hammer! Schnell!'], still: ['Mach es ordentlich. Nicht krumm.', 'Meine Hände zittern. Das haben sie noch nie getan.'], hoff: ['Die Esse glüht noch. Drinnen habe ich Eisen.', 'Noch fünf Schritte. Dann drehe ich den Spieß um.'], bruch: ['Gut gemacht. Das war sauber.', 'Ich habe die Tür selbst geschmiedet.'], ende: ['Lass das Feuer nicht ausg', 'Der Kessel für Hanne ist noch nicht'] },
    ansgar: { verdacht: ['Wir haben eine Abmachung! Ein Name im Monat!', 'Das Amt ist geschlossen. Kommen Sie am Montag.', 'Ich notiere mir das. Ich notiere mir alles.'], panik: ['Nicht ich! Ich schreibe die Liste, ich stehe nicht darauf!', 'Nehmen Sie den Schmied! Den Wirt! Ich habe Vorschläge!', 'Ich habe Ihnen immer gute Namen gegeben!'], still: ['Schreiben Sie meinen richtig.', 'Elf Namen. Ich weiß sie alle noch.'], hoff: ['Die Amtstür hat drei Schlösser. Drei.', 'Drinnen liegt die Liste. Ich streiche mich einfach.'], bruch: ['Wer hat Ihnen den Zweitschlüssel gegeben?', 'Ich stand gar nicht darauf. Ich habe nachgesehen.'], ende: ['Der nächste Name wäre', 'Mit zwei n, bitte. Ansgar mit'] },
    veit: { verdacht: ['Wir haben schon zu. Nein. Wir haben noch auf.', 'Bist du das, Bruder?', 'Ich bin betrunken. Das zählt nicht.'], panik: ['Bezahl nicht! Du musst nie bezahlen!', 'Barbara! Barbara, da ist einer aus dem Fass!', 'Ich habe Frau und Kind! Nein. Habe ich nicht. Bitte!'], still: ['Bleib noch. Du bist der letzte Gast.', 'Dein Stuhl steht noch am Fenster.'], hoff: ['Der Krug. Zu Hause ist, wo es nach Bier riecht.', 'Gleich schenke ich mir einen ein. Einen großen.'], bruch: ['Wir haben geschlossen. Bitte. Wir haben geschlossen.', 'Ich habe den Stuhl doch hochgestellt.'], ende: ['Die Runde geht auf', 'Mach das Licht aus, wenn du'] },
    korbinian: { verdacht: ['Ruhig, mein Guter. Das ist nur der Wind.', 'Moorbach ist weit weg. Weit weg.', 'Brauchst du eine Fahrt? Ich fahre nachts nicht.'], panik: ['Die Türen waren alle offen. Alle offen!', 'Rupert! Du hast gesagt, du triffst alles!', 'Ich fahre dich! Wohin du willst! Umsonst!'], still: ['Die Suppe. Ich hätte sie nicht essen dürfen.', 'Bindest du das Pferd los? Es kennt den Weg.'], hoff: ['Es wiehert. Es hat mich gehört.', 'Aufsitzen und fort. Nur fort.'], bruch: ['Es steht ganz ruhig neben dir.', 'Bis hierher war die Straße. Mehr ist da nicht.'], ende: ['Es hatte Durst, gib ihm noch', 'Hinter dem Pass soll es'] },
    adelheid: { verdacht: ['Eins, zwei, drei, vier. Das sind nicht meine.', 'Ich nähe nachts keine Hemden. Kommen Sie morgen.', 'Haben Sie Maß genommen? Von hinten?'], panik: ['Liesel wartet! Hören Sie? Sie wartet!', 'Ich habe das Kleid genäht! Ich habe nie gefragt!', 'Hanne! Hanne, bitte, nur eine Tür!'], still: ['Wer macht das Licht bei ihr aus?', 'Ich habe Ihren Mantel genäht. Er sitzt gut.'], hoff: ['Sie hat das Licht angelassen. Ich habe es verboten.', 'Leise jetzt. Sie soll nicht aufwachen.'], bruch: ['Nicht hier. Bitte. Nicht vor der Tür.', 'Sprechen Sie leise. Sie hat so leichten Schlaf.'], ende: ['Das Garn ist in der obersten', 'Sie fürchtet sich im Dunk'] },
    rupert: { verdacht: ['Ein Dachs. Nur ein Dachs.', 'Ich habe drei von euch. An der Wand. Drei!', 'So still ist der Wald nur, wenn etwas jagt.'], panik: ['Ich habe gelogen! Es waren Dachse!', 'Korbinian! Den Wagen! Hol den Wagen!', 'Nicht rennen. Wer rennt, ist Beute. Nicht rennen!'], still: ['Ein guter Jäger erkennt so etwas.', 'Sie sehen dich an, bevor es vorbei ist. Jetzt weiß ich, warum.'], hoff: ['Der Bau. Zurück in den Bau.', 'Du hast die Spur verloren. Ich kenne das.'], bruch: ['Vor dem Bau warten. So mache ich es auch.', 'Du warst vor mir da. Alter Trick.'], ende: ['Der Hund war besser als', 'Erzähl ihnen, es war ein großer'] }
  };
  const JEDER = {
    verdacht: ['Ich habe dich gehört. Du hast mich auch gehört, oder?', 'Ich bin neu hier. Ich kenne niemanden, der so geht.', 'Falls das ein Brauch ist: Ich mag ihn nicht.', 'Hallo? … Gut. Niemand. Gut.'], panik: ['Macht auf! Ihr seid doch wach! Ich sehe euch!', 'Ich bin noch keine Woche hier!', 'Sie haben gesagt, das Dorf ist sicher!', 'Nehmen Sie das Haus! Ich gehe, ich gehe noch heute!'],
    still: ['Im letzten Dorf hat es auch so angefangen.', 'Mein richtiger Name steht im Futter vom Mantel.', 'Es ist gar nicht kalt. Komisch.'], hoff: ['Da. Da vorn ist es.', 'Wer zu Hause ist, dem passiert nichts.'], bruch: ['Aber ich war doch schon da.', 'Sie haben die ganze Zeit hier gestanden.'], ende: ['Ich heiße gar nicht', 'Schreiben Sie meiner', 'Es tut ja gar nicht']
  };
  // Jeder Satz kommt in einer Nacht nur einmal. Wer lange lebt, wiederholt sich erst, wenn alles gesagt ist
  function satz(e, art) { const m = L.merk(e.j.k), l = (SATZ[e.j.k] || JEDER)[art], g = m.gesagt ||= {}, frei = l.map((_, i) => i).filter(i => !(g[art] || []).includes(i)), i = frei.length ? pick(frei) : Math.random() * l.length | 0; g[art] = frei.length > 1 ? [...g[art] || [], i] : [i]; return l[i]; }
  function sagt(e, art, sek = 2.6) { const t = satz(e, art); K.murmel(e.n, 5, e); erz(`${e.n}: „${t}“`, sek); return t; }

  // ---------- Aus ihren Augen ----------
  // Höchstens dreimal je Jagd sieht man, was die Beute sieht: eine Gestalt am Ende der Gasse. Sie blinzelt, und die Gestalt steht näher
  let g = null, zu = null; // g: der Blick, zu: wer gerade gebissen wird
  const leer = (f, an) => { for (const w of [f.waffe, f.fackel]) if (w) w.visible = !an; };
  // Ein offenes Türblatt stünde vor der Kamera. Solange etwas Wichtiges zu sehen ist, bleiben die Türen daneben zu
  let blaetter = [];
  function tuerenZu(p) { for (const d of O().tu) if (d.dreh != null && d.spalt == null && weit(d, p) < 4.5) { d.spalt = 0; blaetter.push(d); } }
  function tuerenAuf() { for (const d of blaetter) if (d.spalt === 0) d.spalt = null; blaetter = []; }
  const kopf = f => teil(f, 4, 0, .02, 0);
  const kann = e => mein(e) && !g && !G.fest && !A.sz && A.modus === 'spiel' && !N().blick && !(P.nebel > 0) && !['gepackt', 'tot', 'versteckt'].includes(e.j.z);
  function ausAugen(e) {
    const j = e.j, d = weit(e, P); if (!kann(e) || (j.gb || 0) >= 3 || d < 3.2 || d > 15 || !O().freiSicht(e, P, true)) return false; j.gb = (j.gb || 0) + 1;
    const a = Math.atan2(P.x - e.x, P.z - e.z), y = kopf(e.fig)[1], x = e.x + Math.sin(a) * .16, z = e.z + Math.cos(a) * .16, hoch = innerHeight > innerWidth; g = { e, yaw: cv.yaw, l: O().lampe(P.x + Math.sin(a) * 1.5, 2.3, P.z + Math.cos(a) * 1.5, 0x9fc0ff, 15, 6), augen: [-1, 1].map(s => { const q = W.schein(0xff2a18, .10, 1); q.s = s; q.material.depthTest = false; q.renderOrder = 9; q.visible = false; O().gr.add(q); return q; }) }; g.l.wichtig = 9; A.buehne({ karte: .10, lampe: .16, mond: .40, umgeb: .10 }, 30); A.lichtNeu();
    G.fest = true; A.stickAus(); P.ry = a + Math.PI; e.fig.g.visible = false; if (j.lampe) j.lampe.int *= .4; K.stille(0); K.hauch(e); P.fig.spiel('hypnose', { neu: 1, ein: .01 }); W.sk?.miene?.(P.fig, { lider: 0, laecheln: 0 });
    const zit = () => (Math.sin(A.zeit * 31) + Math.sin(A.zeit * 47)) * .004 * (1 + j.furcht / 60), sicht = f => kamera({ p: () => [x + zit(), y + zit(), z], z: () => { const k = kopf(P.fig); return [k[0], k[1] - .22, k[2]]; }, f, atem: .016, r: rnd(-.03, .03) }); sicht(hoch ? 40 : 30);
    folge([.85, () => A.lid(1, 16)], [.14, () => { if (!g) return; naeher(e, a, d); K.heart(1.2); for (const q of g.augen) q.visible = true; sicht(hoch ? 34 : 24); W.sk?.miene?.(P.fig, { laecheln: j.gb > 1 ? 1.1 : .5, lider: 0 }); A.lid(0, 16); }], [.72, () => A.lid(1, 16)], [.12, zurueck]); return true;
  }
  // Der Lidschlag bringt ihn wirklich näher, aber nie auf Griffweite und nie durch eine Wand
  function naeher(e, a, d) { for (const k of [.52, .66, .8]) { const q = Math.max(2.9, d * k), x = e.x + Math.sin(a) * q, z = e.z + Math.cos(a) * q; if (q < d && O().begehbar(O().I(x), O().J(z)) && O().freiSicht(e, { x, z }, true)) { P.x = x; P.z = z; g.l.x = x + Math.sin(a) * 1.5; g.l.z = z + Math.cos(a) * 1.5; return; } } }
  function augenlos(q) { for (const s of q?.augen || []) s.parent?.remove(s); A.buehne(); }
  function zurueck() { const q = g; g = null; if (!q) return; augenlos(q); q.l.int = 0; q.l.aus = 1; A.lichtNeu(); q.e.fig.g.visible = true; P.fig.los?.('hypnose'); W.sk?.miene?.(P.fig, { laecheln: 0, lider: 0 }); kamera(); cv.yaw = Math.atan2(P.x - q.e.x, P.z - q.e.z); cv.neu = 1; K.stille(1); G.fest = false; A.lid(0, 14); }

  // ---------- Angst hat Stufen ----------
  function stufe(e, st) {
    const j = e.j; if (st === 1) sagt(e, 'verdacht'); if (st === 2) sagt(e, 'panik', 2.2);
    if (st === 3) spaeter(.9, () => { if (mein(e) && e.j.z === 'starr') sagt(e, 'still', 3.6); }); else spaeter(st === 1 ? 1.5 : 1.1, () => { if (mein(e) && j.stufe >= st) ausAugen(e); });
  }

  // ---------- Fremde Türen ----------
  // Wer rennt, schlägt an die nächste Tür. Drinnen ist jemand wach. Das Licht geht aus
  const wohnt = c => Object.keys(L.WER).find(k => L.WER[k].von === c && L.lebt(k));
  function anTuer(e) {
    const j = e.j; if ((j.tueren || 0) >= 2 || O().rid !== 'dorf') return false; const t = O().tu.filter(t => t.art === 'haus' && t.c !== j.w.von && t !== j.letzteTuer).map(t => ({ t, x: t.x - t.dx * 1.15, z: t.z - t.dz * 1.15 })).filter(q => weit(q, e) < 7 && weit(q, P) > 3).sort((a, b) => weit(a, e) - weit(b, e))[0]; if (!t) return false;
    j.tueren = (j.tueren || 0) + 1; j.letzteTuer = j.anTuer = t.t; J.los(e, 'flieht', [t.x, t.z]); return true;
  }
  function haemmert(e) {
    const j = e.j, t = j.anTuer; j.anTuer = null; J.halt(e, 'haemmert', 3.4, t); e.fig.spiel('klopfen', { neu: 1 }); const wer = wohnt(t.c), da_ = () => mein(e) && j.z === 'haemmert'; for (let i = 0; i < 4; i++) spaeter(i * .5, () => da_() && K.knock(2, t));
    spaeter(.4, () => da_() && erz(`${e.n}: „${wer && !(L.merk(wer).tot) ? `${L.name(wer).split(' ').at(-1)}! Macht auf! Bitte!` : 'Ist da jemand? Bitte!'}“`, 2)); const l = O().lampe(t.x - t.dx * .4, 1.9, t.z - t.dz * .4, 0xffa04a, wer ? 6 : 0, 4); l.wichtig = 7; A.lichtNeu();
    spaeter(2.3, () => { l.int = 0; l.aus = 1; A.lichtNeu(); if (!da_()) return; K.riegel?.(t); erz(wer ? `${L.name(wer)} macht drinnen das Licht aus.` : 'Drinnen ist niemand mehr. Schon lange.', 2.8); });
  }

  // ---------- Hoffnung ----------
  // Man lässt ihn laufen. Die Angst fällt, das Herz wird ruhiger, da vorn brennt Licht. Dann ist man vor ihm da
  const laeuft = e => ['heim', 'flieht', 'eilt', 'weicht'].includes(e.j.z), rest = e => Math.hypot(e.x - e.j.heim[0], e.z - e.j.heim[1]);
  const darfLassen = e => mein(e) && !e.j.hoff && e.j.stufe > 0 && laeuft(e) && !e.j.marke && !e.j.w.nie && weit(e, P) > 3 && weit(e, P) < 14 && rest(e) > 6, darfBrechen = e => mein(e) && e.j.hoff === 1 && (rest(e) < 9 || e.j.z === 'schluessel');
  function lassen(e) { const j = e.j; j.hoff = 1; j.hoffT = 0; J.los(e, 'heim'); e.tempo = 2.7; K.stille(1); erz('Ich bleibe stehen. Er soll es hören.'.replace('Er', L.frau(j.k) ? 'Sie' : 'Er'), 2.4); spaeter(3.2, () => { if (mein(e) && j.hoff === 1) sagt(e, 'hoff'); }); }
  function hoffe(e, dt) { const j = e.j; if (j.hoff !== 1) return; j.hoffT += dt; if (j.furcht > 40) j.furcht = Math.max(40, j.furcht - dt * 9); if (j.stufe > 1 && j.furcht < 55) j.stufe = 1; }
  // Vor ihm dort sein: Der Schlüssel fällt, und jemand hebt ihn auf
  function brechen(e) {
    const j = e.j, o = O(), t = o.tu.find(t => t.c === j.w.von && t.art === 'haus') || { x: j.heim[0], z: j.heim[1] + 1, dx: 0, dz: 1 }; if (S().blut < 4) { K.falsch(); return A.sag('Zu wenig Blut.', 1.8); } A.blut(-4); j.hoff = 2; j.arten = { ...j.arten, hoffnung: 1 }; j.letztes = 'hoffnung'; G.fest = true; A.stickAus(); K.bats(); A.lid(1, 12);
    folge([.35, () => {
      if (!mein(e)) return ab(); const [x, z] = j.heim, tx = t.dx, tz = t.dz, sx = -tz, sz = tx; J.halt(e, 'schluessel', 99); e.x = x; e.z = z; e.ry = Math.atan2(tx, tz); P.x = x + sx * .95 + tx * .25; P.z = z + sz * .95 + tz * .25; P.ry = Math.atan2(x - P.x, z - P.z); P.fig.g.visible = true; leer(P.fig, 1); leer(e.fig, 1); const m = { k: null, l: o.lampe(x - tx * .7, 1.9, z - tz * .7, 0xffa050, 13, 4.5) }; m.l.wichtig = 9; g2 = m; if (j.lampe) j.lampe.int = 0; j.licht = 0; A.lichtNeu();
      m.k = o.mesh(b => { b.k(2); b.box(0xb9a26a, 0, 0, 0, .016, .13, .012).box(0xb9a26a, .026, -.052, 0, .045, .014, .010).box(0xb9a26a, .022, -.026, 0, .036, .012, .010).box(0xb9a26a, 0, .082, 0, .056, .012, .012).box(0xb9a26a, -.022, .062, 0, .012, .05, .012).box(0xb9a26a, .022, .062, 0, .012, .05, .012); }, x + tx * .42, 1.12, z + tz * .42); W.sk.haende?.(e.fig, { detail: .9 }); e.fig.los(); e.fig.haende?.({ griffR: .6 }); e.fig.hin = { R: { o: () => [x + tx * .34 + Math.sin(A.zeit * 23) * .006, 1.10 + Math.sin(A.zeit * 29) * .006, z + tz * .34], fi: [tx, 0, tz], ha: [0, -1, 0], el: [0, -1, 0] } }; K.stille(0);
      kamera({ p: () => [x + tx * .10 - sx * .80, 1.38, z + tz * .10 - sz * .80], z: () => [x + tx * .30, 1.14, z + tz * .30], f: 40, atem: .008, scharf: true }); A.lid(0, 9); K.atem(.8); K.klirr?.(e);
    }], [1.6, () => { if (!g2) return; g2.fall = 0; }], [.45, () => { K.clank(e); K.klirr?.(e); if (g2) e.fig.haende?.({ griffR: 0 }), kamera({ p: () => [e.x + t.dx * .75 + t.dz * .85, .34, e.z + t.dz * .75 - t.dx * .85], z: () => [e.x + t.dx * .34, .03, e.z + t.dz * .34], f: 38, atem: .004, scharf: true }); }], [1.3, () => K.heart(1)],
    [.5, () => { const k = g2; if (!k) return; k.hand = 0; W.sk.haende?.(P.fig, { detail: .9, naegel: 1 }); const c = Math.cos(P.ry), s = Math.sin(P.ry), wo = () => [P.x + s * .46 - c * .06, 1.16, P.z + c * .46 + s * .06]; P.fig.hin = { R: { o: wo, fi: [s, .05, c], ha: [0, 1, 0], el: [0, -1, 0] } }; P.fig.haende?.({ griffR: .55 }); k.wo = wo; e.fig.hin = null; kamera({ p: () => [e.x + t.dx * .62 + t.dz * .18, 1.36, e.z + t.dz * .62 - t.dx * .18], z: () => { const p = wo(); return [p[0], p[1] + .04, p[2]]; }, f: 34, atem: .003, scharf: true }); }],
    [1.0, () => { K.whisper(P); erz('„Suchen Sie den?“', 2.4); }], [2.3, () => { e.ry = Math.atan2(P.x - e.x, P.z - e.z); e.fig.spiel('schreck', { neu: 1 }); K.gasp(); W.sk?.miene?.(P.fig, { laecheln: 1.3, lider: 0 }); const y = kopf(e.fig)[1]; e.fig.g.visible = false; kamera({ p: () => [e.x, y, e.z], z: () => kopf(P.fig), f: 40, atem: .014 }); g2 && (g2.l.x = P.x - t.dx * .8 - Math.sin(P.ry) * -.7, g2.l.z = P.z - t.dz * .8 - Math.cos(P.ry) * -.7, g2.l.int = 6); }],
    [1.5, () => { if (mein(e)) sagt(e, 'bruch', 2.6); }], [2.5, () => ab(e)]);
  }
  let g2 = null;
  function ab(e) { const m = g2; g2 = null; if (m) { m.k?.parent?.remove(m.k); m.l.int = 0; m.l.aus = 1; A.lichtNeu(); } P.fig.hin = null; P.fig.haende?.({ griffR: 0 }); leer(P.fig, 0); if (e?.fig) { leer(e.fig, 0); e.fig.hin = null; e.fig.haende?.({ griffR: 0 }); } W.sk?.miene?.(P.fig, { laecheln: 0 }); kamera(); K.stille(1); G.fest = false; if (!mein(e)) return; e.fig.g.visible = true; e.j.furcht = 100; e.j.stufe = 3; e.j.silber = 0; e.j.z = 'starr'; J.packen(e); }

  // ---------- Die Stimme eines Freundes ----------
  const freund = e => L.freunde(e.j.k)[0];
  function ruft(e) { const f = freund(e), n_ = L.name(f), j = e.j; K.murmel(n_, 6, P); erz(`${n_.split(' ').at(-1)}s Stimme: „${vorname(e)}? Hier drüben. Schnell.“`.replace('ss Stimme', 's Stimme'), 2.8); j.freund = f; J.halt(e, 'horcht', 1.2, { x: P.x, z: P.z }); spaeter(1.2, () => { if (mein(e) && j.z === 'horcht') { j.furcht = Math.min(j.furcht, 50); J.los(e, 'freund', [P.x, P.z]); } }); }
  function daFreund(e) {
    const j = e.j, d = weit(e, P); if (d > 5.5) { J.halt(e, 'horcht', 2, P); return; } J.halt(e, 'starrt', 2.4, P); e.ry = Math.atan2(P.x - e.x, P.z - e.z); K.stille(0); erz(`${e.n}: „${L.name(j.freund).split(' ').at(-1)}?“`, 1.6); j.arten = { ...j.arten, freund: 1 }; j.hoff = 2; spaeter(1.5, () => { if (!mein(e) || j.z === 'gepackt') return; K.stille(1); K.gasp(); J.furcht(e, 100); });
  }

  // ---------- Die Hände beim Trinken ----------
  // Erst halten sie sich an ihm fest. Dann öffnen sie sich, Finger für Finger. Der letzte Satz hört auf, bevor er fertig ist
  { const a = G.bissLos; G.bissLos = () => { a?.(); const b = A.biss, e = b?.e; if (!e || e.liegt) return; zu = { b, e, t: 0, wort: 0, f: 0 }; const f = e.fig; W.sk.haende?.(f, { detail: .9 }); f.haende?.({ griffR: .9, griffL: .9 }); // Er steht hinter ihr. Ihre Hände greifen nach seinem Arm vor der eigenen Brust, dann sinken sie
      const hand = s => ({ o: () => { const k = clamp(((zu?.f || 0) - (s > 0 ? .5 : .66)) / .26, 0, 1), c = Math.cos(e.ry), q = Math.sin(e.ry), v = .24 - k * .16, d = s * (.07 + k * .20); return [e.x + c * d + q * v, 1.27 - k * k * .47 + Math.sin(A.zeit * 27 + s) * .006 * (1 - k), e.z - q * d + c * v]; }, get fi() { const k = zu?.f > (s > 0 ? .62 : .78) ? 1 : 0; return k ? [0, -1, 0] : [-Math.cos(e.ry) * s, .4, Math.sin(e.ry) * s]; }, get ha() { return [-Math.sin(e.ry), 0, -Math.cos(e.ry)]; }, el: [0, -1, 0] }); f.hin = { R: hand(-1), L: hand(1) };
      if (!G.kam) { const w = frei_(P.x, P.z, P.ry + Math.PI, .85, 1.15, 1.5); zu.kam = 1; tuerenZu(P); leer(P.fig, 1); zu.l = O().lampe(P.x + Math.sin(w) * 1.3 + .3, 2.15, P.z + Math.cos(w) * 1.3, 0xffb27a, 7, 3.6); zu.l.wichtig = 9; A.lichtNeu(); document.body.classList.add('handbiss'); kamera({ p: () => [P.x + Math.sin(w) * 1.15, 1.66, P.z + Math.cos(w) * 1.15], z: () => { const q = innerHeight > innerWidth ? 0 : .3; return [P.x + Math.cos(w) * q, 1.42 - .22 * clamp(((zu?.f || 0) - .6) * 2, 0, 1), P.z - Math.sin(w) * q]; }, /* quer stehen beide links, rechts liegt die Anzeige */ f: innerHeight > innerWidth ? 56 : 42, atem: .008, weich: 4 }); } }; }
  { const a = G.bissDenkt; G.bissDenkt = f => { a?.(f); if (!zu) return; zu.f = f; const k = clamp((f - .5) / .4, 0, 1); zu.e.fig.haende?.({ griffR: .9 - k * .85, griffL: .9 - Math.min(1, k * 1.25) * .85 }); const e = zu.e, wen = e.j ? e : G.einlass?.gast(e), T = document.getElementById('bissText'); if (!wen || G.m?.ottBiss) return; const w = f > .84 ? 3 : f > .56 ? 2 : f > .16 ? 1 : 0; if (w <= zu.wort) return; zu.wort = w; if (w === 1) T.textContent = 'Zwei Hände halten sich an dir fest.'; if (w === 2) T.textContent = 'Eine lässt los.'; if (w === 3) { K.murmel(e.n, 3, e); T.textContent = `„${satz(wen, 'ende')}—“`; K.stille(0); } }; }
  function losgelassen() { const q = zu; zu = null; if (!q) return; q.e.fig.hin = null; q.e.fig.haende?.({ griffR: 0, griffL: 0 }); document.body.classList.remove('handbiss'); leer(P.fig, 0); tuerenAuf(); if (q.l) { q.l.int = 0; q.l.aus = 1; A.lichtNeu(); } if (q.kam) kamera(); }
  // Jeder Biss endet hier, auch ohne Jagd: im Krug, im Wald, bei Tag. Sonst blieben Nahkamera, Lampe und verdeckte Texte stehen
  { const a = G.bissFrei; G.bissFrei = () => { a?.(); losgelassen(); }; }
  // Zu großer Durst: Die Hände hören eine halbe Sekunde später auf als der Wille. Beim ersten Mal tötet das nie
  function gier(b) { if (S().blut >= 15 || b.gier || b.glas || G.m?.ottBiss || b.f >= 1) return false; b.gier = .5; if (b.f >= b.lo && b.f <= b.hi) b.deckel = b.hi - .002; // Wer im Gold loslässt, bleibt im Gold
    if (!S().f.gier) { S().f.gier = 1; b.deckel ??= .96; } document.getElementById('bissRuf').textContent = ''; document.getElementById('bissText').textContent = 'Ich habe losgelassen. Mein Mund nicht.'; K.heart(1.3); return true; }

  // ---------- Danach nichts ----------
  // Kein Text, keine Punkte. Wind, und eine Laterne, die ausgeht
  function tod(e, fertig) {
    losgelassen(); tuerenZu(e); const x = e.x, z = e.z, a = P.ry; G.fest = true; A.stickAus(); K.stille(0); W.sk.haende?.(e.fig, { detail: .9 }); const l = O().lampe(x + Math.cos(a) * .9, .35, z - Math.sin(a) * .9, 0xffa050, 12, 5); l.wichtig = 9; A.lichtNeu(); tot = { l, t: 0 };
    const w = frei_(x, z, a, 1.25, 2.2, .6); kamera({ p: () => [x + Math.sin(w) * 2.15, .42, z + Math.cos(w) * 2.15], z: () => [x, .22, z], f: 40, atem: .003 }); K.wind?.(); folge([6.4, () => A.lid(1, 2)], [1.0, () => { l.int = 0; l.aus = 1; tot = null; tuerenAuf(); A.lichtNeu(); kamera(); K.stille(1); G.fest = false; A.lid(0, 3); fertig(); }]);
  }
  let tot = null;

  // ---------- Jeder Augenblick ----------
  function schritt(dt) {
    if (g) for (const q of g.augen) { const p = teil(P.fig, 4, 0, .055, 0), c = Math.cos(P.ry), s = Math.sin(P.ry); q.position.set(p[0] + c * q.s * .034 + s * .115, p[1], p[2] - s * q.s * .034 + c * .115); }
    if (zu && A.biss !== zu.b) losgelassen(); if (tot) { tot.t += dt; tot.l.int = 12 * Math.max(0, 1 - tot.t / 5.6) * (.8 + .2 * Math.sin(tot.t * 17) * Math.sin(tot.t * 5)); }
    if (g2?.k) { if (g2.fall != null && !g2.wo) { g2.fall = Math.min(1, g2.fall + dt / .42); g2.k.position.y = 1.12 - 1.09 * g2.fall * g2.fall; g2.k.rotation.x = g2.fall * 1.57; g2.k.rotation.z = g2.fall * .7; } if (g2.wo) { const p = g2.wo(); g2.k.position.set(p[0], p[1] - .05, p[2]); g2.k.rotation.set(0, A.zeit * .4, Math.sin(A.zeit * 2) * .06); } }
    return !!(g || g2 || tot);
  }
  // Der Ort wechselt mitten darin: nichts darf hängen bleiben
  function abbruch() { blaetter = []; if (g || g2 || tot) { if (g) augenlos(g); g = g2 = tot = null; P.fig.hin = null; kamera(); K.stille(1); G.fest = false; } if (zu) losgelassen(); }

  // ---------- Handlungstaste ----------
  { const a = G.vorrang; G.vorrang = () => { const q = a?.(); if (q || g || g2 || tot) return q || null; const e = N()?.e; if (!e || !mein(e) || G.fest || A.sz || A.modus !== 'spiel' || N().blick) return null; if (darfBrechen(e)) return ['Vor ' + (L.frau(e.j.k) ? 'ihr' : 'ihm') + ' da sein', () => brechen(e), 'rot']; if (darfLassen(e)) return ['Laufen lassen', () => lassen(e)]; return null; }; }
  // ---------- Die Toten gehen mit ----------
  // Einmal in jeder Nacht flüstert in der Halle der letzte Satz eines Toten. Nie zweimal nacheinander derselbe Mensch
  let warteT = 0;
  function halle(dt) {
    const s = S(); if (!s || s.mensch || O().rid !== 'halle' || O().id !== 'welt' || !A.nacht()) { warteT = 0; return; } const l = s.lt; if (!l || l.fluestert === s.tag || G.fest || G.gast || A.sz || A.modus !== 'spiel') return; if ((warteT += dt) < 16) return;
    const tot = Object.keys(l.p || {}).filter(k => l.p[k].tot && L.name(k) !== k), wahl_ = tot.length > 1 ? tot.filter(k => k !== l.fluesterer) : tot; l.fluestert = s.tag; if (!wahl_.length) return; const k = l.fluesterer = pick(wahl_), t = (SATZ[k] || JEDER).ende, i = l.p[k].gesagt?.ende?.at(-1) ?? 0; K.stille(0); A.stich?.(.25);
    H.spaeter(1.4, () => { K.whisper(P); A.sag(`${L.name(k)}: „${t[i] || t[0]} …“`, 4.5); }); H.spaeter(6, () => K.stille(1));
  }
  { const a = G.schritt; G.schritt = dt => { a(dt); halle(dt); }; }
  return { satz, sagt, stufe, ausAugen, anTuer, haemmert, lassen, brechen, hoffe, freund, ruft, daFreund, gier, tod, schritt, abbruch, SATZ, JEDER, get zu() { return zu; }, get blickt() { return !!(g || g2 || tot); } };
};
