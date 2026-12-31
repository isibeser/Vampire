if(window.FIGURFASSUNG!=='?v=38'&&location.search!=='?neu=38')location.replace(location.pathname+'?neu=38');
// Das Blut erinnert sich: Blut trägt, was ein Mensch zuletzt gefühlt hat. Fünf Stimmen im Herzschlag, Gläser, Elixiere,
// die getränkte Klinge und was eine Stimme aus einem neuen Vampir macht. Alles steht in S.bs, jeder Wert hat eine Vorgabe.
window.baueStimmen = function (A, G, H) {
  const { szene, ged, KAS, kasimir, spaeter, folge, wahl, mk, pos, kamera } = H, { K, P, W, THREE, clamp, rnd, pick, sag, dist } = A, T = window.TEXTE, $ = i => document.getElementById(i);
  const S = () => A.S, O = () => A.ort, FX = () => A.fx, B = () => A.B;

  // ---------- Die fünf Stimmen ----------
  const ST = {
    zorn: { n: 'Zorn', f: '#ff5a2a', hoert: ['Das Herz hämmert von innen gegen die Rippen.', 'Jeder Schlag klingt wie eine Faust auf Holz.'], trinkt: 'Meine Hände gehen zu. Von allein.', wirkt: 'Bis zum Morgen triffst du härter.', heer: 'krieger' },
    angst: { n: 'Angst', f: '#b9f0e4', hoert: ['Das Herz rennt. Der Mensch steht still.', 'So schnell schlägt sonst nur ein Vogel.'], trinkt: 'Meine Füße kennen plötzlich jeden Fluchtweg.', wirkt: 'Bis zum Morgen bist du schneller und leiser. Aber deine Hände zittern.', heer: 'magier' },
    trauer: { n: 'Trauer', f: '#5f8cff', hoert: ['Nach jedem dritten Schlag kommt eine Pause.', 'Es schlägt, als hörte ihm niemand mehr zu.'], trinkt: 'Ein Zimmer. Ein leeres Bett. Darunter wackelt eine Diele.', wirkt: '', heer: 'magier' },
    liebe: { n: 'Liebe', f: '#ffb35e', hoert: ['Ruhig und warm. Es rechnet nicht mit dir.', 'Das Herz schlägt für zwei.'], trinkt: 'Jemand hat ein Licht im Fenster gelassen.', wirkt: 'Alle Herzen voll. Zauber kosten bis zum Morgen weniger.', heer: 'krieger' },
    schuld: { n: 'Schuld', f: '#c08cff', hoert: ['Zwei Schläge. Einer davon klingt gelogen.', 'Es stolpert, sobald du den Namen sagst.'], trinkt: '', wirkt: 'Du kennst jetzt ein Geheimnis. Es ist etwas wert.', heer: 'krieger' }
  }, ALLE = Object.keys(ST);
  const NULL = () => Object.fromEntries(ALLE.map(k => [k, 0]));
  const VOR = { im: '', kl: '', klN: 0, wissen: 0, zunge: 0, grau: 0, tag: -1, offen: 0 };
  const BS = () => { const s = S(), b = s.bs ||= {}; b.glas = { ...NULL(), ...b.glas }; b.rez ||= {}; b.ex ||= {}; b.el ||= {}; for (const k in VOR) b[k] ??= VOR[k]; return b; };
  const da = () => { const s = S(); return !!s && !s.mensch && s.q >= 9; }, zahl = () => ALLE.reduce((a, k) => a + BS().glas[k], 0), platz = () => 5 + (G.raumWeg?.('brunnen') === 'a' ? 7 : 0);
  const im = k => da() && BS().im === k, el = k => da() && !!BS().el[k];
  const punkt = k => `<i class="stimme" style="--st:${ST[k].f}"></i>`;

  // Was jemand ohne dein Zutun fühlt
  const WESEN = { konrad: 'angst', hanne: 'liebe', benedikt: 'trauer', barbara: 'zorn', ansgar: 'schuld', veit: 'trauer', korbinian: 'schuld', adelheid: 'schuld', rupert: 'angst', ott: 'trauer', gregor: 'angst', walburga: 'liebe' }, PAAR = { konrad: 'hanne', hanne: 'konrad' };
  const grund = (l, p) => WESEN[p] || ['trauer', 'angst', 'zorn', 'schuld', 'liebe'][((l.i || 0) * 7 + (l.id || 0) * 3 + (l.name || '').length) % 5];
  function stimme(l, p) {
    const s = S(); if (l.st && l.stT >= s.tag) return l.st; if (PAAR[p] && s.leute[PAAR[p]] && !s.leute[PAAR[p]].lebt) return 'trauer'; if (l.angst > 0) return l.biss > 2 ? 'zorn' : 'angst'; return grund(l, p);
  }
  const setze = (l, k) => { l.st = k; l.stT = S().tag + 1; };

  // ---------- Zuhören: ein Satz, drei Antworten. Die Antwort macht das Blut ----------
  const ZU = {
    konrad: ['Drei Kühe in einer Woche. Ich habe gesagt, es war das Futter.', ['„Und was war es?“', 'angst', 'Es hatte Hände.'], ['„Du hast alle belogen.“', 'schuld', 'Sie hätten sonst nichts mehr gekauft.'], ['„Heute Nacht stelle ich jemanden an deinen Stall.“', 'liebe', 'Das hat mir noch keiner angeboten.']],
    hanne: ['Ich schreibe ihm jeden Tag einen Zettel. Er nickt immer.', ['„Er kann nicht lesen.“', 'trauer', 'Ich weiß. Ich schreibe trotzdem.'], ['„Und wenn er es merkt?“', 'schuld', 'Dann hat er elf Jahre umsonst genickt.'], ['„Was steht heute darauf?“', 'liebe', 'Dass er die Stiefel ausziehen soll. Und das andere.']],
    benedikt: ['Seit Ostern nehme ich Kirschsaft. Niemand hat es gemerkt.', ['„Einer schon.“', 'schuld', 'Dann hat auch er nichts gesagt.'], ['„Was war an Ostern?“', 'trauer', 'Da hat zuletzt jemand geantwortet.'], ['„Ich trinke auch keinen Wein.“', 'liebe', 'Dann sind wir schon zwei.']],
    barbara: ['Zwölf Speerspitzen, ohne Rechnung. Wer bestellt so etwas?', ['„Jemand, der dich für dumm hält.“', 'zorn', 'Das hält er genau bis morgen.'], ['„Jemand, der bald Besuch bekommt.“', 'angst', 'Von wem? Warum siehst du mich so an?'], ['„Und du hast nicht gefragt.“', 'schuld', 'Doch. Aber leise.']],
    ansgar: ['Ordnung ist alles. Man muss nur die Listen sauber führen.', ['„Welche Listen?“', 'schuld', 'Habe ich Listen gesagt? Ich sagte Kisten.'], ['„Ein Name fehlt noch.“', 'angst', 'Welcher? Sagen Sie mir, welcher.'], ['„Wer hat Ihnen immer Kuchen gebracht?“', 'trauer', 'Hören Sie auf. Bitte.']],
    veit: ['Früher war hier jeder Stuhl besetzt. Siehst du das?', ['„Wer saß dort am Fenster?“', 'trauer', 'Mein Bruder. Er mochte es, wenn es zieht.'], ['„Wie viele haben nie bezahlt?“', 'zorn', 'Alle! Die Toten am meisten.'], ['„Dann setze ich mich dazu.“', 'liebe', 'Der erste Krug geht aufs Haus.']],
    korbinian: ['In Moorbach stand ein Teller Suppe. Er war noch warm.', ['„Du hast ihn gegessen.“', 'schuld', 'Ich hatte seit dem Morgen nichts.'], ['„Für wen war er?“', 'trauer', 'Der Löffel war so klein.'], ['„Fährst du noch einmal hin?“', 'angst', 'Das Pferd nicht. Und ich auch nicht.']],
    adelheid: ['Ich habe ein weißes Kleid genäht. Niemand wollte die Maße nennen.', ['„Wer hat es bestellt?“', 'angst', 'Es war November. Man sah keinen Atem.'], ['„Du hast nichts gesagt.“', 'schuld', 'Er hat gut bezahlt. Liesel hat jetzt Schuhe.'], ['„Zeig mir eine Naht.“', 'liebe', 'Die hier hält hundert Jahre.']],
    rupert: ['Drei Vampire, mit dieser Armbrust. Frag, wen du willst.', ['„Es waren Dachse.“', 'schuld', 'Einer war sehr groß.'], ['„Dann zeig mir, wie.“', 'angst', 'Jetzt? Ohne Zeugen?'], ['„Dein Hund ist noch in der Mine.“', 'trauer', 'Er kam immer auf den ersten Pfiff.']],
    ott: ['Das elfte Grab habe ich auf Vorrat gegraben.', ['„Für wen?“', 'trauer', 'Für mich. Dann muss es kein anderer.'], ['„Meins war zu flach.“', 'schuld', 'Es hat geregnet. Und mein Knie.'], ['„Ich helfe dir beim Zuschütten.“', 'liebe', 'Du warst immer ein guter Junge.']],
    gregor: ['Zwölf Uhr, und da steht einer. Ich rufe: Alles ist gut.', ['„Wo genau steht er?“', 'angst', 'Nicht umdrehen.'], ['„Du hast nicht geläutet.“', 'schuld', 'Zur Glocke sind es sieben Schritte.'], ['„Heute stehe ich mit dir.“', 'liebe', 'Zu zweit ist es nur noch dunkel.']]
  };
  const ZU_NEU = [
    ['Wir sind zu fünft gekommen. Ich decke immer noch für fünf.', ['„Wie viele seid ihr jetzt?“', 'trauer', 'Zwei. Und ein Hund.'], ['„Deck morgen für vier.“', 'zorn', 'Raus.'], ['„Dann esse ich heute mit.“', 'liebe', 'Der Stuhl wackelt. Setz dich trotzdem.']],
    ['Das Haus stand leer. Keiner hat gesagt, warum.', ['„Da lag noch Besteck.“', 'schuld', 'Wir essen mit ihren Löffeln.'], ['„Hört ihr es nachts?“', 'angst', 'Es klopft. Von innen.'], ['„Behaltet es. Es ist eures.“', 'liebe', 'Das hat noch nie jemand zu mir gesagt.']],
    ['Mein Vater hat mich vor Rabenfurt gewarnt.', ['„Und trotzdem bist du hier.“', 'zorn', 'Gerade deshalb.'], ['„Was sagt er heute?“', 'trauer', 'Heute sagt er nichts mehr.'], ['„Er hatte recht.“', 'angst', 'Warum lächelst du dabei nicht?']],
    ['Meine Schwester hat geklopft. Ich habe nicht aufgemacht.', ['„Vielleicht war sie es nicht.“', 'angst', 'Sie kannte unser Zeichen.'], ['„Wie lange hat sie geklopft?“', 'schuld', 'Bis es hell wurde.'], ['„Du hast heute mir aufgemacht.“', 'liebe', 'Ja. Einmal wollte ich es tun.']]
  ];
  const TRAUM = ['Die Lippen bewegen sich. Da ist ein Name.', 'Eine Hand sucht im Schlaf nach einer anderen.', 'Im Traum geht jemand eine Treppe hinunter. Sie hört nicht auf.'];
  function zuhoeren(b) {
    const { e, l } = b, p = e.p, q = e.l ? ZU_NEU[(l.i || 0) % 4] : ZU[p]; l.zu = S().tag + S().phase;
    if (e.liegt) { setze(l, grund(l, p) === 'zorn' || grund(l, p) === 'angst' ? 'trauer' : grund(l, p)); K.whisper(e); b.text = pick(TRAUM); return zeichne(b); }
    const zurueck = () => { b.pause = 0; e.blick = null; b.halten(1); $('biss').hidden = false; A.modus = 'biss'; zeichne(b); }; b.pause = 1; b.halten(0); $('biss').hidden = true; A.modus = 'spiel'; e.blick = P;
    const X = t => ({ w: e.n, an: e, t }); szene([X(q[0])], () => wahl(e.n, '', q.slice(1).map(o => [o[0]]), k => {
      const [, st, t] = q[1 + (k ?? 0)]; const kalt = st === 'liebe' && (S().mk < 38 || l.angst > 0); setze(l, kalt ? 'angst' : st); if (st === 'liebe' && !kalt) { l.angst = 0; mk(1); }
      szene([X(kalt ? 'Das sagst du. Und deine Zähne sagen etwas anderes.' : t)], () => { b.text = pick(ST[stimme(l, p)].hoert); zurueck(); }); }));
  }
  function erschrecken(b) {
    const { e, l } = b, war = stimme(l, e.p); K.dumpf?.(.5, .2); spaeter(.7, () => K.dumpf?.(0, .5)); A.ruettel(.12); mk(-1); if (!e.liegt) { l.angst = Math.max(1, l.angst || 0); A.untat(7, e, 1); }
    if (war === 'angst') { setze(l, 'zorn'); b.text = e.liegt ? 'Im Traum dreht sich jemand um und schlägt zurück.' : 'Zu viel. Die Hand hört auf zu zittern und wird zur Faust.'; } else { setze(l, 'angst'); b.text = e.liegt ? 'Du flüsterst einen Satz ins Ohr. Die Lider zucken.' : pick(['Du sagst nichts. Du lächelst nur etwas zu lange.', 'Du lässt die Zähne sehen. Ganz kurz.']); }
    K.atem?.(.8); zeichne(b);
  }
  function beruhigen(b) {
    const { e, l } = b; if (S().blut < 4) { K.falsch(); return sag('Zu wenig Blut für einen ruhigen Blick.', 2); } A.blut(-4); K.hum?.(e); const g = grund(l, e.p), z = ['zorn', 'angst'].includes(stimme(l, e.p)); setze(l, z && ['zorn', 'angst'].includes(g) ? 'trauer' : g); b.ruhe = 1; b.lo = Math.max(.4, b.lo - .05); $('bissGold').style.bottom = b.lo * 100 + '%'; $('bissGold').style.height = (b.hi - b.lo) * 100 + '%';
    b.text = z ? 'Du summst elf Töne. Darunter kommt etwas anderes hervor.' : 'Du summst elf Töne. Die Schultern sinken.'; zeichne(b);
  }

  // ---------- Im Biss: Farbe des Herzens, drei Knöpfe, ein Glas ----------
  const frei = b => da() && !G.m?.ottBiss && !!b;
  function zeichne(b) {
    const h = $('bissHerz').firstElementChild, w = $('bissTon'); if (!frei(b)) { w.hidden = true; h.setAttribute('fill', '#d8233c'); $('bissFuell').style.background = ''; return; }
    const k = stimme(b.l, b.e.p), q = ST[k], voll = zahl() >= platz(); b.st = k; h.setAttribute('fill', q.f); $('bissHerz').style.filter = `drop-shadow(0 0 16px ${q.f})`; $('bissFuell').style.background = q.f; if (b.text) $('bissText').textContent = b.text; w.hidden = false; w.style.visibility = '';
    const zu = b.l.zu === S().tag + S().phase || !ZU[b.e.p] && !b.e.l; w.innerHTML = `<b style="color:${q.f}">${q.n}</b><button data-t="ruhe" ${b.ruhe ? 'disabled' : ''}>${b.e.liegt ? 'Wiegen' : 'Beruhigen'}</button><button data-t="angst" ${b.schreck > 1 ? 'disabled' : ''}>${b.e.liegt ? 'Albtraum' : 'Erschrecken'}</button><button data-t="zu" ${zu ? 'disabled' : ''}>Zuhören</button><button data-t="glas" class="${b.glas ? 'an' : ''}" ${voll && !b.glas ? 'disabled' : ''}>Ins Glas<small>${zahl()} / ${platz()}</small></button>`;
    w.querySelectorAll('button').forEach(o => o.onclick = () => { if (b.los || b.pause) return; K.click(); const t = o.dataset.t; if (t === 'glas') { b.glas = !b.glas; return zeichne(b); } if (t === 'angst') { b.schreck = (b.schreck || 0) + 1; return erschrecken(b); } if (t === 'ruhe') return beruhigen(b); zuhoeren(b); });
  }
  G.bissAuf = b => { if (frei(b)) { b.text = pick(ST[stimme(b.l, b.e.p)].hoert); if (im('angst')) { b.lo += .03; b.hi -= .05; } } $('bissGold').style.bottom = b.lo * 100 + '%'; $('bissGold').style.height = (b.hi - b.lo) * 100 + '%'; zeichne(b); };
  G.bissLos = () => { $('bissTon').style.visibility = 'hidden'; };
  // Vor dem ersten freien Biss erklärt Kasimir in zwei Sätzen, was die Farbe heißt
  G.bissVorher = weiter => { const s = S(); if (!da() || s.f.stimmen || G.m?.ottBiss) return false; s.f.stimmen = 1; szene([KAS('Halt. Sieh dir das Herz an, nicht den Hals.'), KAS('Es hat eine Farbe. Was sie zuletzt gefühlt haben, trinkst du mit.')], weiter); return true; };

  // Anteil des Blutes, das bei einem selbst ankommt
  G.bissTeil = b => b.glas && b.st ? .4 : 1;
  // Nach dem Biss: Zeilen für die Szene, Wirkung oder Glas
  const fund = (e, l) => { if (l.fund) return ''; l.fund = 1; const n = 8 + Math.floor(rnd(16)); S().muenzen = (S().muenzen || 0) + n; return `+${n} Münzen. Sie lagen unter der Diele, von der das Blut wusste.`; };
  G.bissStimme = (b, gold) => {
    if (!b.st || !gold && b.f < b.lo) return null; const k = b.st, q = ST[k], bs = BS(), e = b.e; b.l.st = ''; if (k === 'liebe') { b.l.stT = 0; }
    if (b.glas) { bs.glas[k]++; K.klirr?.(e); const erst = !S().f.glas; S().f.glas = 1; return { zeile: 'Das Glas wird in meiner Hand warm.', ruf: `Ein Glas ${q.n}. Du hast ${zahl()} von ${platz()}.`, danach: erst ? () => spaeter(1.5, () => szene([KAS('In der Halle stand früher mein Labor. Links, neben dem Regal.'), KAS('Zwei Gläser hinein, ein Wunder heraus. Oder ein Loch im Tisch.')])) : null }; }
    let ruf = q.wirkt, zeile = q.trinkt; if (k === 'trauer') ruf = fund(e, b.l) || 'Du hast sein Leben gesehen. Es war ein kurzer Flur.'; else if (k === 'schuld') { bs.wissen++; S().geheim++; zeile = `${e.n} hat es nie gesagt. Jetzt muss es keiner mehr sagen.`; } else if (k === 'liebe') { A.heil(999); bs.im = k; } else bs.im = k;
    if (gold && k === 'liebe') A.verdacht(-5); return { zeile, ruf, danach: null };
  };

  // ---------- Was die Stimme im Blut des Helden tut ----------
  G.blutKraft = () => (im('zorn') ? 1.25 : 1) * (el('wut') ? 1.4 : 1);
  G.blutTempo = () => im('angst') ? 1.12 : 1;
  G.blutKosten = () => el('satt') ? .5 : im('liebe') ? .7 : 1;
  G.blutHaut = () => el('baer') ? .6 : 1;
  G.blutBlick = () => A.S?.bs && BS().grau > A.zeit ? 0 : im('angst') ? .7 : 1;
  G.blutRache = (n, von) => { if (el('mass') && von?.hp > 0 && !von.tot && von !== O().boss) O().trifft(von, n * 1.5, false, true, { stoss: 6 }); };
  G.kopfFrei = () => { const b = BS(); if (!(b.zunge > 0)) return false; b.zunge--; S().geheim++; b.wissen++; return true; };
  const HAT_GETOETET = ['wache', 'jaeger', 'soldat', 'ritter', 'kutte', 'lichtpriester', 'silberner', 'gloeckner', 'vorarbeiter', 'raban'];
  G.klingeStimme = (e, n, o) => { if (A.S.f.herzholz) n *= 1.12; if (G.raumWeg?.('schmiede') === 'a') n *= 1.15; const k = da() ? BS().kl : ''; if (!k || o.rueck) return n;
    if (k === 'zorn' && e !== O().boss) e.feuer = Math.max(e.feuer || 0, 2.4); else if (k === 'liebe') A.heil(2.2); else if (k === 'schuld' && (HAT_GETOETET.includes(e.art) || e === O().boss)) n *= 1.7; else if (k === 'angst' && e !== O().boss) { e.bange = (e.bange || 0) + 1; if (e.bange % 4 === 0) { e.schlaf = 1.4; K.stoehnen?.(e); FX()?.funken(e.x, 1.3, e.z, 8, 'eis'); } } return n; };
  G.klingeDurch = () => da() && BS().kl === 'trauer';
  const farbe = new THREE.Color(); G.klingeFarbe = () => { const k = da() ? BS().kl : ''; return k ? farbe.set(ST[k].f) : null; };

  // ---------- Das Labor ----------
  // Zwei Gläser, zehn Elixiere. Was es wird, weiß man erst nach dem ersten Versuch
  const REZ = {
    'angst+zorn': ['schrei', 'Der Schrei', 'Alle um dich herum erstarren.', 1], 'liebe+trauer': ['satt', 'Nacht ohne Hunger', 'Zauber kosten bis zum Morgen die Hälfte.'], 'trauer+zorn': ['wut', 'Witwenwut', 'Bis zum Morgen schlägst du viel härter zu.'], 'liebe+zorn': ['baer', 'Bärenherz', 'Bis zum Morgen tut dir fast nichts weh.'],
    'schuld+zorn': ['mass', 'Gleiches Maß', 'Wer dich trifft, trifft bis zum Morgen auch sich.'], 'angst+trauer': ['grau', 'Graue Stunde', 'Eine Weile sieht dich niemand.', 1], 'angst+liebe': ['wiege', 'Wiegenlied', 'Alle in der Nähe schlafen ein. Der Verdacht sinkt.', 1], 'angst+schuld': ['zunge', 'Lose Zunge', 'Die nächsten drei Köpfe verraten dir doppelt so viel.', 1],
    'schuld+trauer': ['brief', 'Letzter Brief', 'Rettet dich einmal, wenn du fällst.', 1], 'liebe+schuld': ['wort', 'Zweites Wort', 'Wer von deinem Blut am weitesten weg ist, kommt zurück.', 1]
  }, NACH = Object.fromEntries(Object.values(REZ).map(r => [r[0], r]));
  const paar = (a, b) => [a, b].sort().join('+');
  function trinkEl(k) {
    const s = S(), b = BS(), q = NACH[k]; if (!(b.ex[k] > 0)) return; if (k === 'wort' && !G.brut?.vam().length) { K.falsch(); return sag('Noch trägt niemand dein Blut.', 2.5); } b.ex[k]--; K.schluck?.(); A.rot(.4); FX()?.tusche(P.x, 1.4, P.z, 'blut', .8, 3);
    if (!q[3]) b.el[k] = 1; else if (k === 'brief') s.phiolen++; else if (k === 'zunge') b.zunge = 3; else if (k === 'grau') b.grau = A.zeit + 75;
    else if (k === 'schrei') { K.schrei?.(1) || K.cry?.(P); A.ruettel(.5); A.blitz(.5); for (const e of O().fe) if (e.hp > 0 && !e.tot && dist(e, P) < 9) { if (e === O().boss) e.cd = Math.max(e.cd || 0, 3); else { e.schlaf = 6; O().taumel(e); } } for (const e of O().npcs) if (e.p && dist(e, P) < 9) e.starr = 7; }
    else if (k === 'wiege') { K.spieluhr?.(null, 11); A.verdacht(-15); for (const e of O().npcs) if (e.p && dist(e, P) < 16) A.schlaeft(e); for (const e of O().fe) if (e.hp > 0 && e !== O().boss && dist(e, P) < 9) e.schlaf = 9; }
    else if (k === 'wort') { const d = G.brut.vam().sort((x, y) => x.tr - y.tr)[0]; d.tr = Math.max(d.tr, 70); d.z = d.zs = 0; d.ge = s.tag; d.gr = { durst: 0, fern: 0, luege: 0, droh: 0 }; spaeter(1.2, () => A.denkt(`${d.name} hat eben meinen Namen gesagt. Bis hierher.`, 3.5)); }
    sag(q[1] + '. ' + q[2], 4); A.hud(); A.speichern();
  }
  const glaeser = (an = []) => `<div class="glaeser">${ALLE.map(k => `<button data-k="g_${k}" class="${an.includes(k) ? 'an' : ''}" style="--st:${ST[k].f}" ${BS().glas[k] > 0 ? '' : 'disabled'}><i style="--v:${Math.min(1, BS().glas[k] / 3)}"></i>${ST[k].n}<small>${BS().glas[k]}</small></button>`).join('')}</div>`;
  function labor(an = [], t = '') {
    const b = BS(), n = an.filter(Boolean), r = n.length === 2 ? REZ[paar(...n)] : null, kn = r && b.rez[r[0]], l = Object.values(REZ).filter(q => b.rez[q[0]]), genug = n.length === 2 && (n[0] !== n[1] || b.glas[n[0]] > 1);
    A.blatt(`<h2>Das Labor</h2><p class="sub">${t || 'Such zwei Stimmen aus. Oder eine für die Klinge.'}</p>${glaeser(n)}<div class="zwei">` + A.opt('misch', n.length === 2 ? `Mischen: ${n.map(k => ST[k].n).join(' und ')}` : 'Mischen', r ? kn ? `${r[1]}. ${r[2]}` : 'Das hat hier noch keiner versucht.' : 'Zwei verschiedene Stimmen.', 'red', !genug) + A.opt('klinge', n.length === 1 ? `Die Klinge tränken: ${ST[n[0]].n}` : 'Die Klinge tränken', n.length === 1 ? KLINGE[n[0]] : b.kl ? b.klN > 1 ? `Sie trägt ${ST[b.kl].n}. Noch ${b.klN} Nächte.` : `Sie trägt ${ST[b.kl].n}, bis es hell wird.` : lang() > 1 ? 'Eine Stimme. Sie hält drei Nächte.' : 'Eine Stimme. Sie hält bis zum Morgen.', '', n.length !== 1) + '</div>' + (l.length ? `<h3>Gefunden: ${l.length} von 10</h3>${l.map(q => `<div class="auf"><b>${q[1]}${b.ex[q[0]] ? ' × ' + b.ex[q[0]] : ''}</b><small>${rezept(q[0])}. ${q[2]}</small></div>`).join('')}` : '') + A.opt('x', 'Weitergehen', '', 'quiet bleib'), k => {
      if (k === 'x') return A.zu(); if (k.startsWith('g_')) { const q = k.slice(2), i = n.indexOf(q); if (i >= 0) n.splice(i, 1); else { if (n.length > 1) n.shift(); n.push(q); } return labor(n); }
      if (k === 'klinge') { b.glas[n[0]]--; b.kl = n[0]; b.klN = lang(); K.klinge?.(1); K.schluck?.(); A.speichern(); return labor([], `Die Klinge trinkt es aus. ${KLINGE[n[0]]}`); }
      if (k === 'misch') { b.glas[n[0]]--; b.glas[n[1]]--; const neu = !b.rez[r[0]]; b.rez[r[0]] = 1; b.ex[r[0]] = (b.ex[r[0]] || 0) + (G.raumWeg?.('brunnen') === 'a' ? 2 : 1); K.klirr?.(P); K.schluck?.(); if (neu) K.macht(); A.speichern(); return labor([], `${neu ? 'Neu: ' : ''}${r[1]}. ${r[2]}`); } });
  }
  const lang = () => G.raumWeg?.('schmiede') === 'a' ? 3 : 1;
  // Ein geschenktes Glas, wenn noch Platz ist
  const schenke = (k, n = 1) => { const b = BS(); if (!da() || zahl() >= platz()) return false; b.glas[k] += Math.min(n, platz() - zahl()); A.hud(); return true; };
  // Sternwarte: wer heute welche Stimme trägt
  function sterne() { if (G.raumWeg?.('kraehe') !== 'b') return ''; const s = S(), l = {}; for (const p in s.leute) if (s.leute[p].lebt && T.leute[p]) (l[stimme(s.leute[p], p)] ||= []).push(T.leute[p].n); for (const q of s.neu) if (q.lebt) (l[stimme(q)] ||= []).push(q.name); return `<h3>Heute über dem Dorf</h3>${ALLE.filter(k => l[k]).map(k => `<div class="auf"><b>${punkt(k)}${ST[k].n}</b><small>${l[k].join(', ')}</small></div>`).join('')}`; }
  const rezept = k => Object.keys(REZ).find(q => REZ[q][0] === k).split('+').map(q => ST[q].n).join(' und ');
  const KLINGE = { zorn: 'Was sie trifft, brennt.', angst: 'Jeder vierte Treffer lähmt.', trauer: 'Schilde halten sie nicht auf.', liebe: 'Jeder Treffer heilt dich.', schuld: 'Wer getötet hat, spürt sie doppelt.' };
  // Seite „Blut“ im Menü: was man bei sich trägt
  G.blutBlatt = zurueck => { const b = BS(), l = Object.keys(b.ex).filter(k => b.ex[k] > 0), wi = [b.im && `In dir: ${ST[b.im].n}`, b.kl && `An der Klinge: ${ST[b.kl].n}`, ...Object.keys(b.el).map(k => NACH[k]?.[1])].filter(Boolean);
    return [`<h2>Blut</h2><p class="sub">${wi.length ? wi.join('. ') + '. Bis zum Morgen.' : 'Fünf Stimmen. Was jemand zuletzt gefühlt hat, trinkst du mit.'}</p>${glaeser()}<p class="sub">${zahl()} von ${platz()} Gläsern voll. ${b.wissen ? `Du kennst ${b.wissen} ${b.wissen > 1 ? 'Geheimnisse' : 'Geheimnis'}, für das jemand zahlen würde.`.replace('Geheimnisse, für das', 'Geheimnisse, für die') : ''}</p>${l.map(k => A.opt('e_' + k, `${NACH[k][1]}<em>${b.ex[k]}</em>`, NACH[k][2] + ' Jetzt trinken.')).join('')}${!l.length ? '<p class="sub">Keine Elixiere. Das Labor steht in der Halle, links neben dem Regal.</p>' : ''}${sterne()}`, k => { if (k.startsWith('g_')) return zurueck(); if (k.startsWith('e_')) { A.zu(); trinkEl(k.slice(2)); } }]; };

  // Der Labortisch in der Halle. Volle Gläser leuchten
  const LAB = [2.35, 1.5]; let gl = null;
  function tisch() {
    const [x, z] = pos(...LAB), b = BS(); gl = { x, z, l: [] };
    O().mesh(q => { q.k(3).box(0x2c1a12, 0, .86, 0, 1.7, .09, .74).box(0x23140d, 0, .2, 0, 1.5, .06, .6); for (const a of [-.76, .76]) for (const c of [-.3, .3]) q.box(0x2c1a12, a, .42, c, .1, .84, .1); q.k(8).add(new THREE.TorusGeometry(.13, .018, 8, 20), 0x8a7440, -.62, 1.02, .05, Math.PI / 2).add(new THREE.CylinderGeometry(.018, .018, .34, 8), 0x8a7440, -.62, 1.06, -.1).add(new THREE.SphereGeometry(.13, 16, 12), 0x3a2a22, -.62, 1.14, .05); q.k(0).box(0x5a1420, .55, .915, .18, .3, .03, .22, 0, .3); }, x, 0, z);
    ALLE.forEach((k, i) => { const gx = x - .3 + i * .2, v = Math.min(1, b.glas[k] / 3), m = new THREE.Mesh(GLAS, new THREE.MeshPhysicalMaterial({ color: 0xd8e4e0, roughness: .08, transparent: true, opacity: .28, side: THREE.DoubleSide })); m.position.set(gx, .905, z - .06); O().gr.add(m);
      if (v > 0) { const h = .06 + .16 * v, s = new THREE.Mesh(new THREE.CylinderGeometry(.042, .036, h, 14), new THREE.MeshStandardMaterial({ color: ST[k].f, emissive: ST[k].f, emissiveIntensity: .55, roughness: .3 })); s.position.set(gx, .915 + h / 2, z - .06); O().gr.add(s); const g = O().glut(gx, 1.0, z - .06, new THREE.Color(ST[k].f).getHex(), .34, .35); gl.l.push([g, i]); } });
    O().ob.push({ art: 'dach', x, z, i: O().I(x), j: O().J(z), fest: 1, kasten: [.95, .5], ho: 1, q: {} }); O().lampe(x, 1.75, z + .7, 0xffb070, 7, 4); G.stelle(LAB[0], LAB[1] + .55, 'Das Labor', () => labor(), { rid: 'halle', w: 1.5 });
  }
  const GLAS = new THREE.LatheGeometry([[0, 0], [.04, 0], [.05, .02], [.05, .2], [.028, .25], [.028, .3], [.036, .31]].map(q => new THREE.Vector2(...q)), 18);

  // ---------- Das Ritual ----------
  // Beruf und Stimme bestimmen, was jemand wird. Eine zweite Stimme gibt eine zweite Gabe und einen zweiten Makel
  const GABE = { zorn: ['schlägt härter zu', 'gehorcht schlecht'], angst: ['sieht jede Wache zuerst', 'verrät dich, wenn der Orden drückt'], trauer: ['hört Lügen', 'hält das Alleinsein nicht aus'], liebe: ['verrät dich nie', 'verzeiht keine Grausamkeit'], schuld: ['arbeitet jede Nacht für zwei', 'sucht die Strafe'] };
  const FEHLT = { schatten: ['Schatten', 'wirft keinen Schatten mehr und dreht sich danach um'], name: ['Namen', 'fragt dreimal, wie es heißt'], waerme: ['Wärme', 'hält die Hand in die Kerze und wartet'], schlaf: ['Schlaf', 'macht die Augen nie wieder ganz zu'] };
  G.ritualWahl = (e, l, weiter) => {
    const k = stimme(l, e.p), b = BS(), da_ = ALLE.filter(q => q !== k && b.glas[q] > 0), t = x => `${punkt(x)}${GABE[x][0]}, ${GABE[x][1]}`;
    A.blatt(`<h2>${e.n}</h2><p>In ${e.n} schlägt <b style="color:${ST[k].f}">${ST[k].n}</b>. Wer so stirbt, ${GABE[k][0]}. Und ${GABE[k][1]}.</p>` + A.opt('nur', 'Nur mein Blut geben', '30 Blut, 1 Seele', 'red') + da_.map(q => A.opt('m_' + q, `Ein Glas ${ST[q].n} beimischen`, t(q))).join('') + (da_.length ? '' : '<p class="sub">Mit einem Glas Blut könntest du eine zweite Stimme beimischen.</p>') + A.opt('x', 'Lieber nicht', '', 'quiet'), q => { A.zu(); if (q === 'x') { e.blick = null; return; } const z = q === 'nur' ? '' : q.slice(2); if (z) b.glas[z]--; weiter([k, z]); });
  };
  G.ritualArt = (st, q) => q >= .92 && st[1] ? 'fuerst' : ST[st[0]].heer;
  G.ritualFertig = (d, st, q) => { d.stim = st[0]; d.stim2 = st[1] || ''; d.klar = q >= .72 ? 1 : 0; if (!d.klar) d.fehlt = pick(Object.keys(FEHLT)); };
  // Danach liegt jemand auf dem Boden, und man wartet. Wer dreht sich um, wer steht auf?
  function lage(e) { // Liegerichtung und Kameraseite, bei denen keine Wand im Weg steht
    for (const w of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) for (const s of [1, -1]) { const [x, z] = stelle(e, w, 1.5 * s, 2.1); if (O().begehbar(O().I(x), O().J(z)) && O().freiSicht({ x, z }, e)) return [w, s]; } return [0, 1];
  }
  const stelle = (e, w, x, z) => [e.x + Math.cos(w) * x + Math.sin(w) * z, e.z - Math.sin(w) * x + Math.cos(w) * z];
  G.ritualFilm = (e, erg, erst, dann) => {
    const [w, s] = lage(e), an = (x, y, z) => { const [a, b] = stelle(e, w, x * s, z); return [a, y, b]; }; G.fest = G.ohneKasimir = true; A.stickAus(); e.blick = null; e.stumm = 1; e.ry = w; K.stille(0); A.dunkel(1.1); e.fig.los?.(); e.fig.spiel('liegen', { neu: 1 });
    [P.x, , P.z] = an(-.95, 0, .1); P.ry = Math.atan2(e.x - P.x, e.z - P.z); O().schieb?.(P, .38); P.fig.spiel('knien', { neu: 1 }); kamera({ p: () => an(1.25, 2.05, 1.9), z: () => an(0, .3, -.35), f: 42, atem: .01 });
    const ende = () => { kamera(); P.fig.los(); O().persoenlich(e); K.stille(1); G.fest = G.ohneKasimir = false; A.hud(); };
    folge([.7, () => K.heart(.7)], [1.7, () => K.heart(.35)], [1.2, () => { kamera({ p: () => an(.75, 1.05, .75), z: () => an(0, .3, -.7), f: 36, weich: .8, atem: .006 }); A.denkt('Ich zähle bis elf.', 2.2); }], [2.7, () => {
      if (erg === 'tot') return dann(ende); if (erst) { A.schwarz(1.6); return spaeter(.4, () => dann(ende)); }
      K.gasp(); A.rot(.6); e.fig.los('liegen'); e.fig.spiel('aufsetzen', { neu: 1 }); W.sk?.miene?.(e.fig, { lid: 0 }); kamera({ p: () => an(.7, 1.0, 1.7), z: () => an(0, .66, 0), f: 40, weich: 3, atem: .012 }); spaeter(.9, () => dann(ende)); }]);
  };
  G.ritualText = d => d.klar === 0 ? [{ t: `${d.name} schlägt die Augen auf. Etwas fehlt darin.` }, { t: `${d.sex === 'w' ? 'Sie' : 'Er'} ${FEHLT[d.fehlt][1].replace('wie es heißt', d.sex === 'w' ? 'wie sie heißt' : 'wie er heißt')}.` }] : null;
  // Was über jemanden im Hof steht
  const gaben = d => [d.stim, d.stim2].filter(Boolean), hatG = (d, k) => gaben(d).includes(k);
  G.gabenText = d => { const l = gaben(d); return (l.length ? l.map(k => punkt(k) + ST[k].n).join(' ') : '') + (d.fehlt ? ` Ohne ${FEHLT[d.fehlt][0]}` : ''); };
  // Jede Nacht: Gabe und Makel
  function nachts() {
    const s = S(), v = G.brut?.vam() || []; if (!v.length) return; const grausam = s.mk < (s.bs.mkAlt ?? s.mk) - 5; s.bs.mkAlt = s.mk; const tr = G.brut.treu;
    for (const d of v) { if (hatG(d, 'zorn') && s.tag - d.ge >= 2) tr(d, -2); if (hatG(d, 'angst')) { A.verdacht(-3); if ((s.kg?.uhr || 0) >= 7) tr(d, -2); } if (hatG(d, 'trauer') && v.length < 2) tr(d, -3); if (hatG(d, 'liebe')) { if (grausam) tr(d, -7); d.tr = Math.max(d.tr, 38); } if (hatG(d, 'schuld')) { s.stein += 2; s.muenzen = (s.muenzen || 0) + 4; if (!d.wund && Math.random() < .12) { d.wund = 2; spaeter(6, () => { if (!A.sz && !G.fest) kasimir(`${d.name} hat wieder die Sonne gesucht. Nur die Hand, sagt ${d.sex === 'w' ? 'sie' : 'er'}.`); }); } } if (d.fehlt) d.tr = Math.min(d.tr, 78); }
  }
  // Ein Glas für jemanden vom Hof
  G.glasGeben = (d, danach) => { const b = BS(), l = ALLE.filter(k => b.glas[k] > 0); wahl('Ein Glas für ' + d.name, d.fehlt ? `Seit dem Ritual fehlt etwas. Liebe könnte es füllen.` : 'Der Durst ist danach still. Die Stimme bleibt.', [...l.map(k => [`${ST[k].n}`, { zorn: 'Schlägt eine Woche lang härter zu.', angst: 'Wird schreckhaft, aber wachsam.', trauer: 'Wird still und bleibt gern in deiner Nähe.', liebe: 'Vergisst den Abstand zwischen euch.', schuld: 'Arbeitet, als müsste etwas gutgemacht werden.' }[k]]), ['Behalten', '', 'quiet']], q => { const k = l[q]; if (!k) return; danach(k, () => { b.glas[k]--; G.brut.durst(d, -80); G.brut.treu(d, { zorn: 2, angst: -5, trauer: 8, liebe: 18, schuld: 4 }[k]); if (k === 'liebe' && d.fehlt) { d.fehlt = ''; d.klar = 1; } if (k === 'zorn') d.zornT = S().tag + 7; if (k === 'schuld') S().stein += 3; A.speichern(); A.hud(); }); }); };
  G.glasDa = () => da() && zahl() > 0;
  G.kraftVon = d => (hatG(d, 'zorn') ? 1.25 : 1) * (d.zornT >= S().tag ? 1.2 : 1);

  // ---------- Haken ----------
  { const a = G.phaseNeu; G.phaseNeu = () => { a?.(); if (!da()) return; const b = BS(); if (S().phase === 'tag') { b.im = ''; if (--b.klN <= 0) { b.kl = ''; b.klN = 0; } b.el = {}; b.grau = 0; } else nachts(); }; }
  { const a = G.bevoelkern; G.bevoelkern = k => { a(k); gl = null; if (k === 'halle' && O().rid === k && O().id === 'welt' && da() && (S().f.glas || S().q > 11)) tisch(); }; }
  { const a = G.schritt; let g = 0; G.schritt = dt => { a(dt); g += dt; if (gl) for (const [m, i] of gl.l) m.material.opacity = .28 + .12 * Math.sin(g * 1.7 + i * 1.3); }; }
  { const a = G.lade; G.lade = () => { if (S()) { BS().grau = 0; } a(); }; }
  G.stimmen = { ST, ALLE, BS, stimme, grund, setze, zahl, platz, labor, trinkEl, REZ, nachts, tisch, hatG, punkt, schenke };
};
