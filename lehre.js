if(window.FIGURFASSUNG!=='?v=39'&&location.search!=='?neu=39')location.replace(location.pathname+'?neu=39');
// Eins nach dem anderen: Jede Möglichkeit in Rabenfurt hat einen Platz in der Reihe. Je Nacht kommt höchstens eine dazu, mit einem Satz von Kasimir,
// einem goldenen Zeichen am Ort und danach einer Seite im Buch. Die anderen Dateien fragen mit G.lehre.frei('markt'), ob ihre Sache schon dran ist.
// Stand in S.lp: { da: { was: Nacht }, probiert: { was: 1 }, tag, alles }. Ab Aufgabe 16 ist alles frei, alte Stände ab Aufgabe 12 auch.
window.baueLehre = function (A, G) {
  const { THREE, P, sag, kasimir, spaeter } = A, S = () => A.S, O = () => A.ort, L = G.leben;
  const jagden = s => s.lt?.jagden || 0, taten = s => s.mu?.taten?.length || 0;
  // was, Titel, Bedingung, Satz von Kasimir (leer: die Datei sagt es selbst), Ort des Zeichens, wie es geht, woran man sieht, dass ein alter Stand es schon benutzt hat
  const LISTE = [
    ['jagd', 'Jagen', () => true, 'Du hast Durst. In Rabenfurt geht nachts immer jemand allein nach Hause.', null, 'Folge jemandem, der allein geht. Bleib nah und hör zu. Dann flüstere, bis er stehen bleibt, und komm von hinten.', s => jagden(s) > 0],
    ['klopfen', 'Anklopfen', s => jagden(s) > 0 || taten(s) > 0 || s.f.jagd2, 'Heute darfst du klopfen. Wer dich hereinbittet, ist selbst schuld.', () => tuer('А'), 'Geh nachts an eine Haustür. Wer dich einlädt, öffnet dir auch morgen.', s => Object.keys(s.tb?.p || {}).length],
    ['markt', 'Der Nachtmarkt', s => s.q >= 10, '', ['dorf', 13, 9.6], 'Auf dem Dorfplatz gibt es nachts Münzen für Blut, Knochen und Fundstücke.', s => s.f.markt0],
    ['mittel2', 'Türen und Schritte', s => jagden(s) > 0 || taten(s) > 0, 'Halt den roten Knopf auf der Jagd. Da stehen jetzt zwei neue Künste.', null, 'Zuschlagen treibt jemanden von einem Haus weg. Schritte machen ihm Beine.', s => jagden(s) > 2],
    ['fenster', 'Am Fenster', s => Object.values(s.lt?.p || {}).some(q => q.flucht), 'Wer dir entwischt, liegt jetzt wach. Hinter einem Fenster.', null, 'Wer nach Hause entkommt, ist noch nicht in Sicherheit. Geh in derselben Nacht an sein Fenster.', s => Object.values(s.lt?.p || {}).some(q => q.fenster)],
    ['lied', 'Das Lied vom Markt', s => taten(s) > 2, 'Am Markt singt eine Frau. Von dir, glaube ich.', ['dorf', 19.4, 9.4], 'Die Sängerin singt, was du getan hast. Je anders du jagst, desto falscher rät das Dorf.', s => taten(s) > 6],
    ['kerker', 'Die Klappe', s => s.q >= 11 || jagden(s) > 3, '', ['halle', 10.7, 8.05], 'Gefangene wissen Dinge. Bring jemanden von der Jagd mit und frag ihn hinter der Klappe in der Halle.', s => s.ke?.auf],
    ['mittel3', 'Gestalt, Stille, Stimme', s => jagden(s) > 2 || s.q >= 12, 'Drei letzte Künste für die Jagd. Die schönste steht einfach nur da.', null, 'Dastehen lässt jemanden umdrehen. Stille macht die nächste Angst doppelt. Eine Freundesstimme lockt heraus.', s => jagden(s) > 4],
    ['naehe', 'Nähe', s => s.q >= 11, '', null, 'Sieh jemanden lange an. Wer dir vertraut, öffnet dir mehr als eine Tür.', s => s.wb],
    ['uhr', 'Die Turmuhr', s => s.q >= 11, 'Die Kirche hat eine Tür für den Uhrmacher. Du bist doch einer.', ['dorf', 23, 5.7], 'Wer an der Turmuhr dreht, bestimmt, wann das Dorf schlafen geht.', s => s.uh?.mal],
    ['reich', 'Dein Reich', s => s.q >= 11, 'Auf dem Kriegstisch liegt eine Karte. Vier Dörfer, und keines weiß, dass es deins ist.', ['halle', 6, 2.6], 'Auf der Karte des Reiches setzt du für jedes Dorf fest, wie du dort herrschst.', s => Object.values(s.rk?.o || {}).some(q => q.art)],
    ['musse', 'Karten und Beichte', s => s.q >= 12, 'Im Krug spielen sie Karten. Ich habe dort einmal ein Bein verloren.', () => tuer('Ж'), 'Im Krug wird gespielt, in der Kirche gebeichtet, auf dem Friedhof gegraben. Nachts sind alle ehrlicher.', s => s.ms],
    ['theater', 'Das Theater', s => s.q >= 12, 'Manchmal steht ein Wagen am Markt. Sie spielen ein Stück über einen Uhrmacher.', null, 'Alle sechs Nächte kommt das Wandertheater. Du darfst auf die Bühne.', s => s.th],
    ['fremde', 'Andere Dörfer', s => s.q >= 12, 'Du kannst fliegen. Rabenfurt ist nicht das einzige Dorf mit Hälsen.', null, 'In Dornhag, Salzbrunn und Moorbach kennt dich niemand. Jedes Dorf hat eigene Regeln.', s => s.fd],
    ['pfade', 'Dein Bildnis', s => s.q >= 13, '', ['halle', 3.35, 8.75], 'Das Bild in der Halle zeigt, was du nachts wirst. Es schenkt dir dafür eine Gabe.', s => s.pf?.weg]
  ], VON = Object.fromEntries(LISTE.map(q => [q[0], q]));
  const tuer = c => { const t = O().tu?.find(q => q.c === c); return t ? ['dorf', 0, 0, t] : null; };

  // ---------- Stand ----------
  function LP() {
    const s = S(); if (s.lp) return s.lp; const lp = { da: {}, probiert: {}, tag: -1 }; if (s.q >= 12) lp.alles = 1; else if (s.q >= 10) for (const q of LISTE) { let v = 0; try { v = q[6]?.(s); } catch { } if (v) { lp.da[q[0]] = 0; lp.probiert[q[0]] = 1; } } return s.lp = lp;
  }
  const alles = () => { const s = S(); return s.q >= 16 || !!LP().alles; };
  // Was die Geschichte braucht, ist spätestens zu dieser Aufgabe da, auch wenn der Spieler die Nächte überspringt
  const SPAET = { markt: 12, klopfen: 12, kerker: 13, naehe: 13, reich: 14, fremde: 15 };
  const frei = k => { const s = S(); if (!s || s.mensch) return false; return alles() || LP().da[k] != null || s.q >= (SPAET[k] ?? 16); };
  // Die Suche nach mir beginnt erst, wenn die erste Jagd vorbei ist
  const suche = () => alles() || jagden(S()) > 0 || Object.keys(LP().da).length > 1;

  // ---------- Eine neue Sache je Nacht ----------
  let zeig = null, wart = 0;
  function naechste() {
    const s = S(), lp = LP(); if (alles() || !L.offen() || !A.nacht() || lp.tag === s.tag || s.dh && s.dh.st < 6) return; const alt = Object.keys(lp.da), letzte = alt.at(-1); if (letzte && !lp.probiert[letzte] && s.tag - lp.da[letzte] < 2 && alt.length > 0 && zeichenOrt(letzte)) return;
    lp.tag = s.tag; for (let i = 0; i < (s.q >= 14 ? 2 : 1); i++) { const q = LISTE.find(q => lp.da[q[0]] == null && q[2](s)); if (!q) return; lp.da[q[0]] = s.tag; lp.neu = q[0]; wart = 3.5; } A.speichern();
  }
  function ansagen() { const lp = LP(), q = VON[lp.neu]; lp.neu = ''; if (!q) return; if (q[3]) kasimir(q[3]); spaeter(q[3] ? 5.4 : .2, () => { if (!A.sz && !G.fest && A.modus === 'spiel') sag(`Neu: ${q[1]}. Steht im Buch.`, 3.4); }); }
  const zeichenOrt = k => { const o = VON[k]?.[4]; return typeof o === 'function' ? (O().rid === 'dorf' ? o() : ['dorf']) : o; };

  // ---------- Das goldene Zeichen am Ort ----------
  const el = document.createElement('div'), v3 = new THREE.Vector3(); el.className = 'neuz'; el.hidden = true; el.innerHTML = '<b></b><span></span>'; document.getElementById('marks').append(el);
  function suchZeichen() {
    zeig = null; if (alles()) return; const lp = LP(), s = S(); for (const k in lp.da) { if (lp.probiert[k]) continue; const o = zeichenOrt(k); if (!o) { if (s.tag > lp.da[k]) lp.probiert[k] = 1; continue; } if (s.tag - lp.da[k] > 2) { lp.probiert[k] = 1; continue; } if (o[0] !== O().rid || !A.nacht()) continue; const t = o[3]; zeig = { k, x: t ? t.x : O().X(o[1]), z: t ? t.z : O().Zz(o[2]) }; }
  }
  function bild(cam) {
    const an = zeig && S() && A.modus === 'spiel' && !A.sz && !G.fest && !G.kam && !(G.fahndung?.n.jagd > 0) && !G.pirsch?.n?.e; if (!an) { if (!el.hidden) el.hidden = true; return; } const d = Math.hypot(zeig.x - P.x, zeig.z - P.z); if (d < 2.6) { LP().probiert[zeig.k] = 1; zeig = null; el.hidden = true; return; }
    v3.set(zeig.x, 2.6, zeig.z).project(cam); const drin = v3.z < 1 && Math.abs(v3.x) < .96; el.hidden = !drin; if (!drin) return; const t = VON[zeig.k][1]; if (el.lastChild.textContent !== t) el.lastChild.textContent = t; el.style.transform = `translate(${((v3.x * .5 + .5) * innerWidth).toFixed(1)}px,${Math.max(innerHeight * .2, Math.min(innerHeight * .62, (-v3.y * .5 + .5) * innerHeight)).toFixed(1)}px)`;
  }

  // ---------- Im Buch ----------
  const buch = () => { const s = S(); if (s.mensch || !L.offen() && !s.lp) return ''; const l = LISTE.filter(q => frei(q[0])); return l.length ? `<h3>Was ich kann</h3>${l.reverse().map(q => `<div class="auf"><b>${q[1]}</b><small>${q[5]}</small></div>`).join('')}` : ''; };

  // ---------- Haken ----------
  let t = 0;
  { const a = G.schritt; G.schritt = dt => { a(dt); const s = S(); if (!s || s.mensch || O().id !== 'welt') { zeig = null; return; } if ((t -= dt) < 0) { t = .5; if (L.offen()) { naechste(); suchZeichen(); } } if (s.lp?.neu && !A.sz && !G.fest && A.modus === 'spiel' && !O().fe.some(e => e.wach && e.hp > 0) && (wart -= dt) < 0) ansagen(); }; }
  { const a = G.lade; G.lade = () => { zeig = null; wart = 3; a?.(); if (S() && !S().mensch && L.offen()) LP(); }; }
  return { frei, suche, buch, bild, LISTE, LP, naechste };
};
