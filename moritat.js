if(window.FIGURFASSUNG!=='?v=36'&&location.search!=='?neu=36')location.replace(location.pathname+'?neu=36');
// Die Moritat: Philine Zeisig singt auf dem Markt über die Taten der letzten Nächte. Text, Melodie und Bildtafel entstehen aus S.mu.taten.
// Hier steht nur, was man hört und sieht. Was das Dorf daraus macht, steht in muster.js.
window.baueMoritat = function (A) {
  const { THREE, K, clamp } = A; document.fonts?.load?.('40px "Grenze Gotisch"', 'Das Lied'); document.fonts?.load?.('italic 25px "Nacht Sans"', 'Das Lied');

  // ---------- Die Verse ----------
  // Vier Zeilen, die zweite reimt auf die vierte. {N} ist der Name, {er} und {Er} richten sich nach der Person
  const ANFANG = {
    '': ['Ihr Leute, stellt die Körbe ab,', 'ich sing, was hier geschah.', 'Wer mir das letzte Mal nicht glaubt,', 'ist heute nicht mehr da.'],
    woelfe: ['Der Wald ist schwarz, der Wald ist alt,', 'der Mond steht überm Moor.', 'Und was zu spät nach Hause geht,', 'das kratzt nur noch am Tor.'],
    seuche: ['Das Fieber kommt nicht mit dem Wind,', 'es kommt zur Schlafenszeit.', 'Es macht die roten Wangen weiß', 'und macht die Augen weit.'],
    fort: ['Die Straße ist so lang, so grau,', 'sie nimmt, was ihr gefällt.', 'Erst nimmt sie einen Wandersmann,', 'dann nimmt sie alle Welt.'],
    moerder: ['Ein Mann geht durch das stille Dorf,', 'er hat es gar nicht weit.', 'Er kennt die Türen und den Hund,', 'und er hat sehr viel Zeit.'],
    vampir: ['Auf einem Berge steht ein Haus,', 'dort brennt ein Licht bei Nacht.', 'Man hat dem Herrn noch nie ein Brot', 'und niemals Salz gebracht.']
  };
  const TOD = {
    name: ['Es rief ein Mund nach {N},', 'so leis, so wohlbekannt.', 'Wer nachts auf seinen Namen hört,', 'den nimmt er bei der Hand.'],
    licht: ['{N} trug ein kleines Licht,', 'das Licht ging plötzlich aus.', 'Der Hund hat bis zum Tag gebellt.', 'Es kam kein Mensch nach Haus.'],
    laden: ['Die Läden schlugen, einer, zwei,', 'und {N} blieb stehn.', 'Beim dritten war die Gasse leer.', 'So leicht kann einer gehn.'],
    schritte: ['Und jeden Schritt, den {N} ging,', 'den ging ein zweiter mit.', 'Am Ende von der Gasse war', 'nur noch der zweite Schritt.'],
    gestalt: ['Es stand ein Herr am Wegesrand,', 'so lang und still und schmal.', 'Und {N} sprach: Grüß Gott, mein Herr.', 'Es war das letzte Mal.'],
    stille: ['Kein Hund, kein Wind, kein Uhrenschlag,', 'so still war es im Ort.', 'Man hörte, wie ein Schlüssel fiel.', 'Und {N} war schon fort.'],
    '': ['Und {N} ging zum Brunnen hin,', 'die Nacht war kalt und klar.', 'Am Morgen fand man einen Schuh', 'und was daneben war.']
  };
  const WALD = ['Am Waldrand, wo die Krähen sind,', 'lag {N} tief im Laub.', 'Daneben war, so groß wie Brot,', 'die Tatze tief im Staub.'];
  const SPURLOS = [['Der Teller steht noch auf dem Tisch,', 'das Bett ist glatt und kalt.', 'Und {N}, sagt man, sei verreist.', 'Man sagt, {er} schreibe bald.'], ['Bei {N} hängt der gute Hut', 'noch immer an der Wand.', 'Kein Mensch geht ohne seinen Hut', 'so weit hinaus ins Land.']];
  const BISS = [['Und {N} kam am Morgen bleich', 'und trug den Kragen hoch.', 'Man fragte: Wer hat das getan?', '{Er} lächelt immer noch.'], ['Und {N} schläft bis in den Tag,', 'die Suppe bleibt jetzt stehn.', 'Und wenn man nach dem Halstuch fragt,', 'dann will {er} plötzlich gehn.'], ['Die Tür war zu, der Riegel fest,', 'und {N} lag im Traum.', 'Am Morgen stand das Fenster auf,', 'und Erde lag im Raum.']];
  const FLUCHT = [['Nur {N} kam davon und lief', 'und schlug die Türe zu.', 'Und durch das Schlüsselloch, ganz leis,', 'kam eine Stimme: Du.'], ['Und {N} rannte, was {er} konnt,', 'und schob den Riegel vor.', 'Die ganze Nacht, die ganze Nacht', 'lag etwas noch am Tor.']];
  const ZEUGE = ['Doch {N} hat es gesehn und schwört', 'auf Stein und Bein und Brot:', 'Der Mann war bleich, der Mann war schön,', 'und seine Augen rot.'];
  const ENDE = {
    '': ['Noch weiß ich nicht, wie’s weitergeht,', 'das Lied ist noch nicht aus.', 'Ihr Leute, gebt mir einen Pfennig', 'und geht nicht spät nach Haus.'],
    woelfe: ['Drum zündet an, was brennen will,', 'und bleibt bei Nacht zu zwein.', 'Es heult der Wald, es heult der Wind.', 'Und einer heult allein.'],
    seuche: ['Drum kocht das Wasser, wischt die Tür,', 'nehmt Essig mit Bedacht.', 'Das Fieber beißt nur einen Fleck,', 'und zwar um Mitternacht.'],
    fort: ['Drum haltet eure Liebsten fest,', 'die Straße zieht so sehr.', 'Wer geht, der schreibt. Wer schreibt, der lebt.', 'Nur schreibt hier keiner mehr.'],
    moerder: ['Drum fragt ihr, wer es denn wohl sei,', 'der durch die Gassen geht:', '„{T}“, sagt jedes Haus,', 'in dem ein Licht noch steht.'],
    vampir: ['Drum hängt das Silber an die Tür', 'und bittet keinen rein.', 'Er klopft sehr höflich, dreimal leis.', 'Und er wird freundlich sein.']
  };
  const TITEL = { '': 'Was hier geschah', woelfe: 'Das Lied vom grauen Gast', seuche: 'Das Lied vom weißen Fieber', fort: 'Das Lied von der langen Straße', moerder: 'Das Lied vom Mann in der Gasse', vampir: 'Das Lied vom Haus am Berg' };
  const setze = (v, p) => v.map(z => z.replace('{N}', p.name || '').replace(/\{er\}/g, p.frau ? 'sie' : 'er').replace(/\{Er\}/g, p.frau ? 'Sie' : 'Er').replace('{T}', p.titel || ''));
  // Welcher Vers gehört zu einer Tat? Dazu das Bild, das auf der Tafel hängt
  function vers(t, i) {
    const m = t.mittel?.at(-1) || '';
    if (t.art === 'getoetet') return t.spurlos ? [SPURLOS[i % 2], i % 2 ? 'hut' : 'teller'] : t.wald ? [WALD, 'tatze'] : [TOD[m] || TOD[''], { name: 'mund', licht: 'laterne', laden: 'laden', schritte: 'schritte', gestalt: 'herr', stille: 'schluessel' }[m] || 'schuh'];
    if (t.art === 'entkommen') return [FLUCHT[i % 2], i % 2 ? 'riegel' : 'schluesselloch'];
    if (t.bett) return [BISS[2], 'fenster']; return [BISS[i % 2], i % 2 ? 'halstuch' : 'kragen'];
  }
  // Aus höchstens drei Taten und einer Meinung wird ein Lied: { titel, th, strophen: [{ z: vier Zeilen, bild }] }
  function dichte(taten, th, { titel = '', zeuge = null, name = k => k } = {}) {
    const l = [{ z: ANFANG[th], bild: { '': 'korb', woelfe: 'wald', seuche: 'bett', fort: 'strasse', moerder: 'gasse', vampir: 'burg' }[th] }], schon = new Set();
    for (const [i, t] of taten.entries()) { let [v, bild] = vers(t, i); if (schon.has(bild)) [v, bild] = vers(t, i + 1); if (schon.has(bild)) continue; schon.add(bild); l.push({ z: setze(v, { name: name(t.wer), frau: t.frau }), bild }); if (l.length > 3) break; }
    if (zeuge && l.length < 5) l.push({ z: setze(ZEUGE, { name: name(zeuge) }), bild: 'augen' });
    l.push({ z: setze(ENDE[th], { titel: titel ? titel[0].toUpperCase() + titel.slice(1) : 'Der Fremde' }), bild: { '': 'pfennig', woelfe: 'wolf', seuche: 'essig', fort: 'brief', moerder: 'name', vampir: 'zahn' }[th], name: titel }); return { titel: TITEL[th], th, strophen: l };
  }

  // ---------- Die Melodien ----------
  // Je Meinung ein eigenes Lied: vier Zeilen zu 8, 6, 8 und 6 Silben, Halbtöne über dem Grundton. Takt in Sekunden je Silbe
  const WEISE = {
    '': { f: 220, takt: .30, n: [[0, 2, 4, 2, 4, 7, 4, 2], [4, 2, 0, -3, 2, 0], [4, 7, 9, 7, 4, 7, 4, 2], [4, 2, 0, -3, 2, 0]] },
    woelfe: { f: 220, takt: .36, n: [[0, 3, 2, 0, 3, 5, 7, 5], [3, 2, 3, 0, -2, 0], [7, 5, 3, 5, 7, 8, 7, 5], [5, 3, 2, -2, 2, 0]] },
    seuche: { f: 233, takt: .33, n: [[0, 1, 0, 1, 3, 1, 0, -1], [0, 3, 1, 0, -1, 0], [6, 5, 3, 5, 3, 1, 3, 1], [1, 3, 1, -1, 1, 0]] },
    fort: { f: 262, takt: .27, n: [[-5, 0, 0, 2, 4, 4, 2, 4], [5, 4, 2, 0, 2, 0], [4, 7, 7, 5, 4, 2, 4, 5], [5, 4, 2, -1, 2, 0]] },
    moerder: { f: 247, takt: .34, n: [[0, 3, 3, 2, 0, -1, 0, 2], [3, 2, 0, -1, 2, 0], [3, 7, 7, 8, 7, 5, 3, 5], [3, 2, 0, -1, -1, 0]] },
    vampir: { f: 196, takt: .38, n: [[0, 1, 1, 4, 5, 4, 1, 0], [1, 4, 5, 4, 1, 0], [7, 8, 7, 5, 4, 5, 7, 5], [4, 5, 4, 1, 1, 0]] }
  };
  // Zwei Zeilen auf einmal: so lange, wie man sie liest
  function singe(th, teil, wo, leise = 1) { const w = WEISE[th] || WEISE['']; let t = 0; for (const z of w.n.slice(teil * 2, teil * 2 + 2)) { z.forEach((h, i) => { const lang = i === z.length - 1 ? 2 : i % 2 ? 1.25 : .75; K.gesang?.(w.f * 2 ** (h / 12), w.takt * lang * .96, t, wo, leise); t += w.takt * lang; }); t += w.takt * .5; } K.drehleier?.(w.f / 2, t, wo, leise); return t; }

  // ---------- Die Bildtafel ----------
  // Holzschnitte: schwarze Druckerfarbe auf Papier, dazu ein Rot. Jedes Bild ist 200 mal 200 groß
  const SW = '#17120f', PA = '#d9ccaa', RO = '#9c1c1c';
  let zufall = 1; const rn = (a, b) => { zufall = (zufall * 16807) % 2147483647; return a + (b - a) * (zufall / 2147483647); };
  const eck = (x, p, f = SW) => { x.fillStyle = f; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + rn(-1.2, 1.2), b + rn(-1.2, 1.2))); x.closePath(); x.fill(); };
  const kreis = (x, a, b, r, f = SW, s = 1) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 26; i++) { const w = i / 26 * 6.283, q = r + rn(-.02, .02) * r; x[i ? 'lineTo' : 'moveTo'](a + Math.cos(w) * q, b + Math.sin(w) * q * s); } x.closePath(); x.fill(); };
  const strich = (x, p, w = 4, f = SW) => { x.strokeStyle = f; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); };
  // Der Schnitt des Messers: schmale Keile in einer Richtung
  const schnitt = (x, a, b, w, h, n, f = PA, dreh = 0) => { for (let i = 0; i < n; i++) { const p = a + rn(0, w), q = b + rn(0, h), l = rn(9, 24); x.save(); x.translate(p, q); x.rotate(dreh + rn(-.12, .12)); eck(x, [[-l, 0], [0, -1.7], [l, 0], [0, 1.7]], f); x.restore(); } };
  const nacht = x => { x.fillStyle = SW; x.fillRect(0, 0, 200, 200); schnitt(x, 0, 6, 200, 70, 22); }, tag = x => { x.fillStyle = PA; x.fillRect(0, 0, 200, 200); schnitt(x, 0, 150, 200, 50, 16, SW); };
  const mensch = (x, a, b, g, f = SW, kopf = f) => { kreis(x, a, b - 62 * g, 12 * g, kopf); eck(x, [[a - 11 * g, b - 50 * g], [a + 11 * g, b - 50 * g], [a + 20 * g, b], [a - 20 * g, b]], f); };
  const haus = (x, a, b, w, h, f = PA, l = 0) => { eck(x, [[a, b], [a, b - h], [a + w / 2, b - h - w * .55], [a + w, b - h], [a + w, b]], f); eck(x, [[a + w * .4, b], [a + w * .4, b - h * .55], [a + w * .62, b - h * .55], [a + w * .62, b]], f === PA ? SW : PA); if (l) eck(x, [[a + w * .12, b - h * .6], [a + w * .3, b - h * .6], [a + w * .3, b - h * .85], [a + w * .12, b - h * .85]], RO); };
  const BILD = {
    korb: x => { tag(x); eck(x, [[50, 120], [150, 120], [136, 172], [64, 172]]); for (let i = 0; i < 5; i++) strich(x, [[58, 130 + i * 9], [142, 130 + i * 9]], 2, PA); x.lineWidth = 7; x.strokeStyle = SW; x.beginPath(); x.arc(100, 120, 42, Math.PI, 0); x.stroke(); for (const a of [74, 98, 124]) kreis(x, a, 112, 14, RO); },
    wald: x => { nacht(x); kreis(x, 142, 52, 25, PA); for (let i = 0; i < 7; i++) { const a = 10 + i * 30, h = rn(90, 140); eck(x, [[a - 22, 200], [a, 200 - h], [a + 22, 200]], i % 2 ? '#2c231c' : PA); if (i % 2 === 0) schnitt(x, a - 9, 130, 18, 60, 7, SW, 1.5); } kreis(x, 78, 150, 4, RO); kreis(x, 92, 150, 4, RO); },
    bett: x => { tag(x); eck(x, [[24, 92], [36, 92], [36, 176], [24, 176]]); eck(x, [[166, 118], [178, 118], [178, 176], [166, 176]]); eck(x, [[34, 134], [168, 134], [168, 160], [34, 160]]); eck(x, [[40, 112], [86, 116], [86, 136], [40, 134]], PA); strich(x, [[40, 112], [86, 116], [86, 134]], 3); kreis(x, 64, 114, 13, PA); strich(x, [[56, 113], [61, 114]], 3); strich(x, [[68, 114], [73, 113]], 3); strich(x, [[60, 121], [69, 121]], 2); x.strokeStyle = SW; x.lineWidth = 3; x.beginPath(); x.arc(64, 114, 13, 0, 7); x.stroke(); kreis(x, 82, 128, 2.6, RO); kreis(x, 90, 129, 2.6, RO); schnitt(x, 60, 138, 100, 18, 14); },
    strasse: x => { tag(x); eck(x, [[92, 60], [108, 60], [182, 200], [18, 200]]); schnitt(x, 60, 90, 80, 100, 26, PA, 1.57); mensch(x, 100, 92, .42); eck(x, [[0, 62], [60, 46], [120, 60], [200, 50], [200, 64], [0, 64]]); kreis(x, 156, 28, 15, RO); },
    gasse: x => { nacht(x); haus(x, -14, 200, 66, 96, PA, 1); haus(x, 148, 200, 66, 110); eck(x, [[74, 200], [126, 200], [112, 92], [88, 92]], '#3a2f26'); mensch(x, 100, 176, 1.05, PA, PA); eck(x, [[82, 110], [118, 110], [118, 103], [82, 103]], PA); eck(x, [[90, 104], [110, 104], [108, 82], [92, 82]], PA); },
    burg: x => { nacht(x); eck(x, [[0, 200], [58, 118], [142, 112], [200, 200]], PA); schnitt(x, 40, 130, 120, 60, 26, SW, 1); eck(x, [[66, 120], [66, 66], [78, 66], [78, 50], [90, 34], [102, 50], [102, 80], [122, 80], [122, 60], [130, 46], [138, 60], [138, 116]], PA); eck(x, [[85, 58], [95, 58], [95, 72], [85, 72]], RO); kreis(x, 160, 40, 17, PA); kreis(x, 167, 36, 15); },
    mund: x => { nacht(x); eck(x, [[40, 104], [76, 84], [100, 92], [124, 84], [160, 104], [126, 134], [100, 140], [74, 134]], PA); eck(x, [[56, 106], [100, 102], [144, 106], [118, 120], [82, 120]], SW); eck(x, [[78, 104], [86, 103], [82, 116]], PA); eck(x, [[114, 103], [122, 104], [118, 116]], PA); for (const r of [1, 2, 3]) { x.strokeStyle = RO; x.lineWidth = 4; x.beginPath(); x.arc(100, 112, 52 + r * 13, -.5, .5); x.stroke(); } },
    laterne: x => { nacht(x); strich(x, [[62, 200], [62, 44], [106, 44], [106, 60]], 7, PA); eck(x, [[90, 62], [122, 62], [128, 112], [84, 112]], PA); eck(x, [[96, 70], [116, 70], [120, 104], [92, 104]]); strich(x, [[106, 88], [104, 72], [112, 56], [104, 38], [114, 22]], 4, '#8a7f68'); mensch(x, 152, 190, .8, '#3a2f26', PA); },
    laden: x => { tag(x); eck(x, [[60, 40], [140, 40], [140, 150], [60, 150]]); for (const s of [-1, 1]) eck(x, [[100 + s * 42, 44], [100 + s * 86, 30], [100 + s * 86, 160], [100 + s * 42, 146]], s < 0 ? SW : RO); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) strich(x, [[100 + s * 48, 58 + i * 15], [100 + s * 80, 54 + i * 17]], 3, PA); kreis(x, 100, 92, 13, PA); strich(x, [[94, 92], [95, 92]], 5); strich(x, [[105, 92], [106, 92]], 5); },
    schritte: x => { nacht(x); for (let i = 0; i < 4; i++) { const y = 176 - i * 42, a = i % 2 ? 84 : 62; for (const [q, f] of [[a, PA], [a + 58, RO]]) { kreis(x, q, y - 9, 10, f, 1.35); kreis(x, q, y + 11, 7, f); } } },
    herr: x => { nacht(x); kreis(x, 100, 92, 78, PA); mensch(x, 100, 194, 2.1); eck(x, [[60, 88], [140, 88], [156, 200], [44, 200]]); eck(x, [[74, 74], [92, 88], [100, 80], [108, 88], [126, 74], [128, 100], [72, 100]], RO); kreis(x, 91, 60, 3.6, PA); kreis(x, 109, 60, 3.6, PA); schnitt(x, 78, 116, 44, 76, 10, '#5a4a3a', 1.57); },
    schluessel: x => { tag(x); x.strokeStyle = SW; x.lineWidth = 11; x.beginPath(); x.arc(70, 74, 24, 0, 7); x.stroke(); strich(x, [[88, 90], [146, 146]], 11); strich(x, [[134, 134], [120, 150]], 9); strich(x, [[148, 148], [134, 164]], 9); for (const [a, b] of [[40, 160], [64, 178], [98, 172]]) strich(x, [[a, b], [a + 16, b - 5]], 4, RO); },
    schuh: x => { tag(x); eck(x, [[56, 84], [90, 84], [94, 122], [150, 140], [160, 160], [54, 160]]); eck(x, [[52, 160], [162, 160], [162, 170], [92, 170], [92, 178], [52, 178]]); for (let i = 0; i < 3; i++) strich(x, [[72, 98 + i * 13], [92, 95 + i * 13]], 3, PA); kreis(x, 156, 184, 15, RO, .4); kreis(x, 116, 188, 24, RO, .35); },
    tatze: x => { tag(x); kreis(x, 100, 124, 36, SW, .84); for (const [a, b, r] of [[52, 86, 15], [82, 62, 17], [118, 62, 17], [148, 86, 15]]) { kreis(x, a, b, r, SW, 1.25); eck(x, [[a - 5, b - r * 1.1], [a, b - r * 1.9], [a + 5, b - r * 1.1]], RO); } schnitt(x, 74, 108, 50, 30, 10); },
    teller: x => { tag(x); eck(x, [[10, 146], [190, 146], [190, 160], [10, 160]]); eck(x, [[30, 160], [42, 160], [42, 200], [30, 200]]); eck(x, [[158, 160], [170, 160], [170, 200], [158, 200]]); kreis(x, 96, 134, 44, SW, .28); kreis(x, 96, 131, 32, PA, .22); strich(x, [[150, 142], [170, 118]], 5); strich(x, [[112, 118], [108, 96], [116, 80]], 3, '#8a7f68'); eck(x, [[54, 50], [58, 50], [58, 122], [54, 122]]); },
    hut: x => { tag(x); eck(x, [[96, 24], [104, 24], [104, 66], [96, 66]]); kreis(x, 100, 112, 62, SW, .24); eck(x, [[66, 110], [70, 64], [130, 64], [134, 110]]); eck(x, [[67, 92], [133, 92], [134, 106], [66, 106]], RO); schnitt(x, 76, 70, 48, 18, 6); },
    kragen: x => { nacht(x); kreis(x, 100, 82, 34, PA, 1.2); eck(x, [[58, 200], [62, 104], [84, 124], [100, 132], [116, 124], [138, 104], [142, 200]], '#4a3c30'); strich(x, [[86, 78], [94, 80]], 4); strich(x, [[106, 80], [114, 78]], 4); strich(x, [[88, 101], [100, 107], [114, 98]], 4, RO); eck(x, [[64, 60], [72, 34], [128, 34], [136, 60], [100, 50]], SW); },
    halstuch: x => { nacht(x); eck(x, [[70, 0], [130, 0], [128, 96], [168, 126], [186, 200], [14, 200], [32, 126], [72, 96]], PA); kreis(x, 88, 58, 5.5, RO); kreis(x, 110, 62, 5.5, RO); strich(x, [[88, 62], [87, 84]], 4, RO); strich(x, [[110, 66], [111, 92]], 4, RO); eck(x, [[46, 100], [154, 92], [160, 120], [42, 130]], '#5a1c1a'); eck(x, [[112, 112], [140, 108], [152, 190], [124, 196]], '#5a1c1a'); schnitt(x, 54, 102, 96, 22, 9, SW); },
    fenster: x => { nacht(x); eck(x, [[56, 34], [144, 34], [144, 150], [56, 150]], PA); eck(x, [[96, 34], [104, 34], [104, 150], [96, 150]]); eck(x, [[56, 86], [144, 86], [144, 92], [56, 92]]); eck(x, [[104, 40], [140, 26], [140, 158], [104, 146]], '#3a2f26'); kreis(x, 78, 60, 11, SW); kreis(x, 82, 57, 9, PA); schnitt(x, 40, 160, 120, 26, 14, RO); },
    schluesselloch: x => { x.fillStyle = PA; x.fillRect(0, 0, 200, 200); schnitt(x, 0, 0, 200, 200, 40, '#7d7058', 1.57); eck(x, [[58, 30], [142, 30], [142, 176], [58, 176]]); kreis(x, 100, 82, 26, PA); eck(x, [[90, 96], [110, 96], [120, 150], [80, 150]], PA); kreis(x, 100, 84, 15, SW, .8); kreis(x, 100, 84, 7, RO); kreis(x, 102, 82, 2, PA); },
    riegel: x => { x.fillStyle = PA; x.fillRect(0, 0, 200, 200); for (let i = 0; i < 5; i++) strich(x, [[i * 48 + 4, 0], [i * 48 + 4, 200]], 5); schnitt(x, 0, 0, 200, 200, 30, '#7d7058', 1.57); eck(x, [[18, 86], [182, 86], [182, 112], [18, 112]]); eck(x, [[48, 76], [66, 76], [66, 122], [48, 122]], RO); eck(x, [[134, 76], [152, 76], [152, 122], [134, 122]], RO); for (let i = 0; i < 4; i++) strich(x, [[70 + i * 14, 178], [84 + i * 14, 138]], 5); },
    augen: x => { x.fillStyle = SW; x.fillRect(0, 0, 200, 200); for (const a of [62, 138]) { eck(x, [[a - 32, 100], [a, 78], [a + 32, 100], [a, 120]], PA); kreis(x, a, 99, 15, RO); kreis(x, a, 99, 6); } strich(x, [[30, 66], [92, 82]], 7, PA); strich(x, [[170, 66], [108, 82]], 7, PA); },
    pfennig: x => { tag(x); kreis(x, 100, 96, 52); kreis(x, 100, 96, 43, PA); kreis(x, 100, 96, 38); eck(x, [[82, 74], [118, 74], [118, 82], [104, 82], [104, 122], [94, 122], [94, 82], [82, 82]], PA); },
    wolf: x => { nacht(x); kreis(x, 138, 56, 34, PA); eck(x, [[30, 200], [48, 140], [70, 112], [84, 84], [112, 40], [118, 54], [130, 34], [126, 66], [112, 88], [116, 122], [142, 160], [150, 200]], '#3a2f26'); eck(x, [[40, 200], [56, 146], [78, 116], [92, 88], [114, 50], [118, 66], [104, 92], [104, 128], [124, 164], [130, 200]], PA); schnitt(x, 56, 120, 56, 74, 18, SW, 1.2); kreis(x, 110, 64, 3.4, RO); },
    essig: x => { tag(x); eck(x, [[82, 64], [118, 64], [118, 84], [140, 104], [140, 176], [60, 176], [60, 104], [82, 84]]); eck(x, [[88, 44], [112, 44], [112, 64], [88, 64]], RO); eck(x, [[72, 116], [128, 116], [128, 152], [72, 152]], PA); strich(x, [[100, 122], [100, 146]], 6); strich(x, [[88, 134], [112, 134]], 6); },
    brief: x => { tag(x); eck(x, [[30, 60], [170, 60], [170, 150], [30, 150]]); eck(x, [[36, 66], [164, 66], [164, 144], [36, 144]], PA); strich(x, [[36, 66], [100, 112], [164, 66]], 5); kreis(x, 100, 112, 13, RO); schnitt(x, 60, 128, 80, 10, 5, SW); },
    name: (x, s) => { x.fillStyle = SW; x.fillRect(0, 0, 200, 200); schnitt(x, 0, 0, 200, 40, 10); schnitt(x, 0, 160, 200, 40, 10); x.fillStyle = PA; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = (s.name || 'Der Fremde').split(' '), g = Math.min(46, 440 / Math.max(...w.map(q => q.length))); x.font = `${g}px "Grenze Gotisch",serif`; w.forEach((q, i) => { x.fillStyle = i ? '#c22a24' : PA; x.fillText(q[0].toUpperCase() + q.slice(1), 100, 100 + (i - (w.length - 1) / 2) * g * 1.15); }); },
    zahn: x => { nacht(x); eck(x, [[34, 66], [166, 66], [158, 92], [42, 92]], PA); for (let i = 0; i < 7; i++) { const a = 46 + i * 16, l = i === 1 || i === 5 ? 58 : 20; eck(x, [[a, 90], [a + 13, 90], [a + 7, 90 + l]], PA); } kreis(x, 69, 158, 5, RO); kreis(x, 133, 160, 5, RO); strich(x, [[69, 158], [69, 176]], 4, RO); strich(x, [[133, 160], [133, 184]], 4, RO); }
  };
  const FELD = { 5: [[0, 0], [1, 0], [2, 0], [.5, 1], [1.5, 1]], 6: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], 4: [[.5, 0], [1.5, 0], [.5, 1], [1.5, 1]], 3: [[0, .5], [1, .5], [2, .5]], 2: [[.5, .5], [1.5, .5]] };
  // Die ganze Tafel auf einer Leinwand. Zurück kommen auch die Mitten der Bilder, damit Kamera und Zeigestab wissen, wohin
  function tafel(lied) {
    const c = document.createElement('canvas'), b = 720, h = 520; c.width = b; c.height = h; const x = c.getContext('2d'), n = lied.strophen.length, feld = FELD[clamp(n, 2, 6)], mitte = []; zufall = 7919;
    x.fillStyle = '#cbbb94'; x.fillRect(0, 0, b, h); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(70,50,24,${rn(.02, .07)})`; x.fillRect(rn(0, b), rn(0, h), rn(2, 60), rn(1, 3)); } for (const [a, q] of [[0, 0], [b, 0], [0, h], [b, h]]) { const g = x.createRadialGradient(a, q, 0, a, q, 200); g.addColorStop(0, 'rgba(60,38,16,.55)'); g.addColorStop(1, 'rgba(60,38,16,0)'); x.fillStyle = g; x.fillRect(0, 0, b, h); }
    x.fillStyle = SW; x.textAlign = 'center'; x.font = '38px "Grenze Gotisch",serif'; x.fillText(lied.titel, b / 2, 44);
    lied.strophen.forEach((s, i) => { const [u, v] = feld[i], px = 30 + u * 224, py = 66 + v * 222; x.save(); x.translate(px + 6, py + 4); x.fillStyle = SW; x.fillRect(-5, -5, 210, 210); x.beginPath(); x.rect(0, 0, 200, 200); x.clip(); BILD[s.bild]?.(x, s); x.restore(); mitte.push([(px + 106) / b - .5, .5 - (py + 104) / h]); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, c, mitte, b, h };
  }
  return { dichte, singe, tafel, WEISE, TITEL, BILD, ANFANG, ENDE };
};
