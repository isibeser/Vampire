if(window.FIGURFASSUNG!=='?v=34'&&location.search!=='?neu=34')location.replace(location.pathname+'?neu=34');
// Die Menschen von Rabenfurt bei Nacht: wer vor die Tür geht, wohin, was sich jemand wünscht, wovor er sich fürchtet, und was er am nächsten Tag noch weiß.
// Stand in S.lt: p je Person { furcht, gunst, weiss: [], marke, mal, mittel, nacht }, nacht: { tag, wer: [{ k, mit, fort }] }, jagden, beste.
// Die Jagd selbst steht in beute.js.
window.baueLeute = function (A, G, H) {
  const { szene, ged, KAS } = H, { K, pick } = A, S = () => A.S, O = () => A.ort, T = window.TEXTE;
  const LT = () => { const l = S().lt ||= {}; l.p ??= {}; l.nacht ??= { tag: -1, wer: [] }; l.jagden ??= 0; l.beste ??= 0; return l; };
  const merk = k => { const q = LT().p[k] ||= {}; q.furcht ??= 0; q.gunst ??= 0; q.weiss ??= []; q.marke ??= 0; q.mal ??= 0; return q; };

  // furcht ist das Mittel, das bei diesem Menschen doppelt wirkt: name, licht, laden, schritte, gestalt, stille
  // art: neugierig geht jedem Geräusch nach, mutig fürchtet sich langsam, fromm betet, misstrauisch bleibt im Licht, betrunken stolpert
  const WER = {
    konrad: { von: 'Б', nach: 'Ж', warum: 'Er geht noch auf ein Bier.', wunsch: 'Einmal einen Zettel selbst lesen können.', furcht: 'stille', angst: 'Auf seinem Hof ist es nie still. Nie.', freunde: ['hanne', 'veit'], mut: .9, art: 'neugierig', geheim: 'Drei tote Kühe liegen hinter Konrads Scheune. Alle drei ohne Blut.' },
    hanne: { von: 'Б', nach: 'U', warum: 'Sie holt Wasser für morgen.', wunsch: 'Einmal das Meer sehen.', furcht: 'licht', angst: 'Sie zählt die Schritte bis zur nächsten Laterne.', freunde: ['konrad', 'adelheid'], mut: 1.1, art: 'neugierig', geheim: 'Hanne schreibt Konrad Zettel. Sie weiß längst, dass er nicht lesen kann.' },
    benedikt: { von: 'В', nach: 'α', warum: 'Er geht zu den Gräbern, beten.', wunsch: 'Ein Zeichen. Er nähme auch ein kleines.', furcht: 'name', angst: 'Er wartet seit Jahren, dass ihn jemand ruft.', freunde: ['walburga', 'ott'], mut: 1, art: 'fromm', geheim: 'Der Messwein ist seit Ostern Kirschsaft.' },
    barbara: { von: 'Г', nach: 'Ж', warum: 'Sie bringt Veit ein Messer.', wunsch: 'Ein Schwert schmieden, das keiner bestellt hat.', furcht: 'schritte', angst: 'Was sie nicht sieht, kann sie nicht schlagen.', freunde: ['veit', 'korbinian'], mut: .78, art: 'mutig', geheim: 'Zwölf Speerspitzen ohne Rechnung. Barbara hat sie gezählt.' },
    ansgar: { von: 'Д', nach: 'В', warum: 'Er will beichten. Wieder einmal.', wunsch: 'Eine Nacht ohne Briefe.', furcht: 'name', angst: 'Jemand könnte die Liste laut vorlesen.', freunde: ['korbinian', 'benedikt'], mut: 1.15, art: 'misstrauisch', geheim: 'Unter Ansgars Schreibtisch liegt schwarze Tinte für zehn Jahre.' },
    veit: { von: 'Ж', nach: 'U', warum: 'Er kippt saures Bier in den Brunnen.', wunsch: 'Ein Gast, der nie wieder geht.', furcht: 'laden', angst: 'In seinem Keller klopft ein Fass.', freunde: ['konrad', 'barbara'], mut: .95, art: 'betrunken', geheim: 'Hinter dem dritten Fass hängt der Schlüssel zu Veits Kasse.' },
    korbinian: { von: 'Ж', nach: [5, 12], warum: 'Er sieht nach seinem Pferd.', wunsch: 'Weiter fahren, als die Straße reicht.', furcht: 'laden', angst: 'In Moorbach standen alle Türen offen.', freunde: ['barbara', 'rupert'], mut: 1, art: 'neugierig', geheim: 'Korbinian hat in Moorbach eine fremde Suppe gegessen. Sie war noch warm.' },
    adelheid: { von: 'З', nach: 'Д', warum: 'Sie liefert einen Mantel ab.', wunsch: 'Ein Kleid nähen, das niemand bezahlt.', furcht: 'schritte', angst: 'Alle zehn Schritte sieht sie sich um.', freunde: ['hanne', 'walburga'], mut: 1.1, art: 'misstrauisch', geheim: 'Adelheid hat ein Hochzeitskleid in Miras Größe genäht. Bezahlt hat ein Zylinder.' },
    rupert: { von: 'β', nach: 'Ж', warum: 'Er kommt aus dem Wald. Ohne Beute.', wunsch: 'Einmal etwas Echtes erlegen.', furcht: 'stille', angst: 'Im Wald ist Stille die Warnung.', freunde: ['korbinian', 'veit'], mut: .82, art: 'mutig', silber: 1, geheim: 'Ruperts drei Vampire waren Dachse.' },
    // Sie geht selten und fürchtet nichts: nie ist sie Beute
    walburga: { von: 'А', nach: 'α', warum: 'Sie bringt den Toten Suppe. Alte Sitte.', wunsch: 'Alle ihre Kinder an einem Tisch.', furcht: '', angst: 'Sie sieht sich kein einziges Mal um.', freunde: ['benedikt', 'adelheid'], mut: 0, art: 'mutig', nie: 1, geheim: '' }
  };
  // Zugezogene bekommen ihr Wesen aus ihrer Nummer, damit es jede Nacht dasselbe ist
  const NEU = [
    { von: 'Ж', nach: 'А', warum: 'Der Krug schließt. Zeit fürs Bett.', wunsch: 'Ein Haus mit eigener Tür.', furcht: 'gestalt', angst: 'Im letzten Dorf stand nachts jemand am Zaun.', mut: 1, art: 'betrunken', geheim: 'Im letzten Dorf stand derselbe Mann am Zaun. Mit Zylinder.' },
    { von: 'Б', nach: 'Г', warum: 'Der Schmied schuldet noch Nägel.', wunsch: 'Dass hier niemand nach früher fragt.', furcht: 'name', angst: 'Der Name ist falsch. Der echte stand auf einem Zettel.', mut: 1.05, art: 'misstrauisch', geheim: 'Der Name ist falsch. Der richtige steht auf einem Steckbrief.' },
    { von: 'З', nach: 'U', warum: 'Der Eimer ist leer, das Kind hat Durst.', wunsch: 'Einmal durchschlafen.', furcht: 'licht', angst: 'Ohne Licht kommt der Brand zurück.', mut: 1.1, art: 'neugierig', geheim: 'Das alte Haus brannte nicht von allein.' },
    { von: 'В', nach: 'Ж', warum: 'Nach dem Beten kommt der Durst.', wunsch: 'Einmal beim Kartenspiel gewinnen.', furcht: 'stille', angst: 'Wenn es still ist, hört man die Würfel.', mut: .9, art: 'fromm', geheim: 'Unter der zweiten Kirchenbank klebt ein As.' },
    { von: 'Ж', nach: 'Д', warum: 'Ein Brief muss noch zum Amt.', wunsch: 'Wissen, was in den Briefen steht.', furcht: 'schritte', angst: 'Der letzte Bote kam nicht wieder.', mut: .95, art: 'neugierig', geheim: 'Drei Briefe hat der Bote geöffnet. In jedem stand nur ein Name.' }
  ];
  const fern = k => k.startsWith('fd_'), zug = k => fern(k) ? G.fremde?.daten(k) || null : k.startsWith('neu') ? S().neu.find(l => 'neu' + l.id === k) : null, wesen = k => { if (WER[k]) return WER[k]; if (fern(k)) return G.fremde?.wesen(k) || null; const l = zug(k); return l ? NEU[l.id % NEU.length] : null; };
  const daten = k => k.startsWith('neu') || fern(k) ? zug(k) : S().leute[k], name = k => zug(k)?.name || T.leute[k]?.n || k, lebt = k => !!daten(k)?.lebt, frau = k => zug(k) ? zug(k).sex === 'w' : ['hanne', 'barbara', 'adelheid', 'walburga'].includes(k);
  const freunde = k => fern(k) ? G.fremde.freunde(k).filter(lebt) : (wesen(k)?.freunde || S().neu.filter(l => l.lebt && 'neu' + l.id !== k).slice(0, 2).map(l => 'neu' + l.id)).filter(lebt);

  // ---------- Wer geht heute Nacht vor die Tür? ----------
  const offen = () => { const s = S(); return !!s && !s.mensch && (s.q >= 10 || s.q === 9 && s.sub > 0) && s.f.trinken; };
  let zaehlt = false; // solange heute() auswählt, darf G.wo nicht wieder hier landen
  function heute() {
    const l = LT(), s = S(); if (l.nacht.tag === s.tag) return l.nacht.wer; zaehlt = true; const kann = [...Object.keys(WER), ...s.neu.map(q => 'neu' + q.id)].filter(k => { const d = daten(k); return d?.lebt && !WER[k]?.nie && !(d.schwach > 0) && !(d.geh > 0) && merk(k).furcht < 72 && !(k === 'ansgar' && s.q < 14) && !G.werben?.trifft(k) && G.wo?.(k) === undefined; }); zaehlt = false;
    const wer = []; const M = G.muster, viele = M?.wieviele() ?? 3, koeder = M?.koederNacht(); while (wer.length < viele && kann.length) { const k = kann.splice(Math.random() * kann.length | 0, 1)[0], q = { k, ab: wer.length * .3 + Math.random() * .2 }; if (koeder && !wer.some(w => w.koeder) && M.betrifft(k) && !WER[k]?.silber) { q.koeder = 1; M.MU().koeder = s.tag; } else if (merk(k).furcht > 34 || M?.betrifft(k)) { const m = freunde(k).find(f => kann.includes(f)); if (m) { q.mit = m; kann.splice(kann.indexOf(m), 1); } } wer.push(q); }
    if (lebt('walburga') && s.tag % 4 === 1) wer.push({ k: 'walburga', ab: .25 }); l.nacht = { tag: s.tag, wer }; return wer;
  }
  // Wer unterwegs ist, liegt nicht zugleich im Bett
  const unterwegs = k => { const s = S(); if (!offen() || s.phase !== 'nacht') return false; return heute().some(q => !q.fort && (q.k === k || q.mit === k)); };
  { const a = G.wo; G.wo = k => { const g = a?.(k); return g === undefined && !zaehlt && WER[k] && unterwegs(k) ? null : g; }; }
  G.unterwegs = unterwegs;

  // ---------- Wege durch das Dorf ----------
  // Der billigste Weg über die Karte. Wege und Pflaster kosten wenig, Wiese mehr. So gehen Leute auf der Straße und nicht durch Beete
  function pfad(x0, z0, x1, z1) {
    const o = O(), m = window.KARTEN.welt.raeume[o.rid].m, B = m[0].length, i0 = o.I(x0), j0 = o.J(z0), i1 = o.I(x1), j1 = o.J(z1), k = (i, j) => j * B + i, kosten = (i, j) => { if (!o.begehbar(i, j)) return 0; const c = m[j]?.[i]; return c === ',' || c === ':' ? 1 : c === '.' ? 2.4 : c === '"' ? 6 : 0; };
    const weit = new Map([[k(i0, j0), 0]]), von = new Map(), liste = [[0, i0, j0]]; while (liste.length) { let b = 0; for (let q = 1; q < liste.length; q++) if (liste[q][0] < liste[b][0]) b = q; const [d, i, j] = liste.splice(b, 1)[0]; if (i === i1 && j === j1) break; if (d > weit.get(k(i, j))) continue; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = i + a, v = j + c, w = u === i1 && v === j1 ? 1 : kosten(u, v); if (!w || a && c && (!kosten(i + a, j) || !kosten(i, j + c))) continue; const n = d + w * (a && c ? 1.42 : 1); if (n < (weit.get(k(u, v)) ?? 1e9)) { weit.set(k(u, v), n); von.set(k(u, v), [i, j]); liste.push([n, u, v]); } } }
    const l = []; let p = [i1, j1]; if (!von.has(k(i1, j1))) return [[x1, z1]]; while (p && !(p[0] === i0 && p[1] === j0)) { l.unshift(p); p = von.get(k(...p)); }
    // Nur die Ecken behalten, sonst zuckt der Gang an jedem Feld
    const e = l.filter((q, n) => !n || n === l.length - 1 || l[n + 1][0] - q[0] !== q[0] - l[n - 1][0] || l[n + 1][1] - q[1] !== q[1] - l[n - 1][1]).map(([i, j]) => [o.X(i), o.Zz(j)]); e[e.length - 1] = [x1, z1]; return e;
  }
  // Ein Platz auf der Karte: Tür, Brunnen oder Feld
  function platz(q) {
    const o = O(); if (Array.isArray(q)) return [o.X(q[0]), o.Zz(q[1])]; if (q === 'U') { const b = o.ob.find(b => b.art === 'brunnen'); return b ? [b.x - 1.9, b.z + 1.6] : [o.X(12), o.Zz(10)]; }
    const t = o.tu.find(t => t.c === q); if (!t) return [o.X(12), o.Zz(6)]; return [t.x - t.dx * 1.4, t.z - t.dz * 1.4];
  }

  // ---------- Was sie am nächsten Tag noch wissen ----------
  // mittel: was der Jäger benutzt hat. Danach richtet sich, was sie erzählen
  const NACHHER = {
    name: ['Heute Nacht hat jemand meinen Namen gesagt. Ganz nah.', 'Rufst du nachts nach mir? Nein? Dann war es keiner.'], licht: ['Meine Fackel ging aus. Es war kein Wind.', 'Ich gehe nur noch mit zwei Fackeln.'], laden: ['Alle Läden haben geschlagen. Aber nur dort, wo ich war.', 'Ich habe den Laden festgenagelt. Er schlägt trotzdem.'],
    schritte: ['Da waren Schritte. Immer einer mehr als meine.', 'Wenn ich stehen blieb, ging es noch zwei Schritte weiter.'], gestalt: ['Er stand vor mir. Dabei war er hinter mir.', 'Er war groß. Mehr weiß ich nicht. Er war vor allem da.'], freund: ['Jemand hat mich gerufen. Mit einer Stimme, die ich kenne.', 'Warst du heute Nacht draußen? Du hast mich doch gerufen.'], hoffnung: ['Mein Schlüssel lag heute Morgen auf dem Tisch. Drinnen.', 'Er hat Sie zu mir gesagt. Ganz höflich.'],
    stille: ['Kennst du das? Wenn nicht einmal die Hunde bellen?', 'Es war so still, dass ich mein Herz gehört habe.']
  };
  const NARBE = ['Der Schal? Mir ist kalt. Frag nicht weiter.', 'Zwei Mückenstiche. Im Winter. Ja.', 'Ich habe geträumt, dass mich jemand gehen lässt.'], BLUMEN = ['Ich habe Blumen vor deine Tür gelegt. Ich weiß nicht, warum.'];
  const MARKE = ['Ich habe wieder von einer Tür geträumt. Du standest dahinter.', 'Komisch. Wenn du kommst, juckt mein Hals.', 'Du musst nur rufen. Warum habe ich das gerade gesagt?'], WEISS = ['Bleib da stehen. Genau da. Ich habe dich gesehen.', 'Ich sage nichts. Aber komm mir nachts nicht mehr nah.'], TOT = n => [`${n} war heute nicht bei der Arbeit. Der Teller steht noch da.`, `Hast du ${n} gesehen? Die Tür ist offen, das Bett ist kalt.`];
  { const a = G.rede; G.rede = e => { const g = a?.(e); if (g || !offen() || !e.p || !wesen(e.p) || S().phase !== 'tag') return g; const q = merk(e.p), sagt = t => [{ w: e.n, an: e, t }]; if (q.erzaehlt === S().tag) return g; q.erzaehlt = S().tag;
    if (q.weiss.some(w => w.was === 'gesicht')) return sagt(pick(WEISS)); if (q.marke) return sagt(pick(MARKE)); if (q.narbe === 1 && q.nacht && S().tag - q.nacht <= 3) { q.narbe = 2; return sagt(pick(q.mal > 2 ? BLUMEN : NARBE)); } const fehlt = freundTot(e.p); if (fehlt) return sagt(pick(TOT(name(fehlt)))); if (q.nacht && S().tag - q.nacht <= 2 && q.mittel) return sagt(pick(NACHHER[q.mittel] || NACHHER.stille)); return g; }; }
  const freundTot = k => (wesen(k)?.freunde || []).find(f => LT().p[f]?.tot && S().tag - LT().p[f].tot <= 3);

  // Ein Gerücht läuft über Freunde, nicht über Zauberei: Wer ein Gesicht gesehen hat, sagt es morgens den zwei Nächsten
  function morgen() {
    const l = LT(), s = S(); let laut = 0; for (const k in l.p) { const q = l.p[k]; q.furcht = Math.max(0, q.furcht - 9); if (!lebt(k)) continue; for (const w of q.weiss) if (w.was === 'gesicht' && !w.weiter) { w.weiter = 1; laut++; for (const f of freunde(k)) if (WER[f] || zug(f)) { const m = merk(f); if (!m.weiss.some(x => x.wer === k)) m.weiss.push({ n: s.tag, was: 'gehört', wer: k }); } } q.weiss = q.weiss.slice(-6); }
    if (laut) A.verdacht(9 * laut); return laut;
  }
  { const a = G.phaseNeu; G.phaseNeu = () => { a?.(); if (!offen()) return; if (S().phase === 'tag') morgen(); }; }
  { const a = G.dorfTag; G.dorfTag = b => { a?.(b); if (!offen()) return; const l = LT(), k = Object.keys(l.p).find(k => l.p[k].gefunden === S().tag - 1 || l.p[k].gefunden === S().tag); if (k) { b.push(`${name(k)} wurde ${fern(k) ? `in ${G.fremde.ortName(k)} ` : ''}am Morgen gefunden. Niemand hat heute gefrühstückt`); l.p[k].gefunden = 0; } const w = Object.keys(l.p).find(k => l.p[k].weiss.some(q => q.was === 'gesicht') && lebt(k)); if (w) b.push(`${name(w)} erzählt am Brunnen von einem Gesicht`); }; }

  return { WER, LT, merk, wesen, daten, name, lebt, frau, freunde, offen, heute, unterwegs, pfad, platz };
};
