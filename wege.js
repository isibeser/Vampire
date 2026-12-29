if(window.FIGURFASSUNG!=='?v=36'&&location.search!=='?neu=36')location.replace(location.pathname+'?neu=36');
// Zwei Wege: Auf Stufe drei muss sich jedes Haus der Burg entscheiden. Was man wählt, steht im Hof und verändert Diener, Dorf und Blut.
// Der Weg steht am Haus selbst: S.hof[p].weg ist 'a' oder 'b'. Fehlt er, gilt keiner von beiden.
window.baueWege = function (A, G, H) {
  const { szene, KAS, kamera, kasimir, spaeter, folge, wahl, mk } = H, { K, P, clamp, denkt } = A, S = () => A.S, O = () => A.ort;

  // [Name, was es ist, was es bringt], dann Kasimirs Satz, wem es gefällt und wie es dich verändert
  const WEG = {
    garten: { a: ['Kräutergarten', 'Zwischen den Rippen wächst etwas Bitteres.', 'Deine Vampire werden nur halb so schnell durstig.', 'Es riecht nach Apotheke. Die Blätter drehen sich zu dir, nicht zum Fenster.', { sanft: 8, wehmut: 6, wild: -5 }, 2], b: ['Beinhaus', 'Schädel bis unters Dach. Sortiert.', '4 Knochen mehr je Nacht. Ein Skelett kostet nur noch 2.', 'Alphabetisch. Fragt nicht, wie ich das gemacht habe.', { wild: 6, klug: 4, sanft: -6 }, -2] },
    gruft: { a: ['Familiengruft', 'Ein Bett mit Namen für jeden.', 'Alle bleiben dir leichter treu. Du kannst je Nacht einem mehr Zeit geben.', 'Jetzt haben sie Vorhänge. Einer zieht sie auf und zu. Die ganze Nacht.', { wehmut: 9, sanft: 6, gierig: -4 }, 3], b: ['Bleikammer', 'Särge in Regalen, vier übereinander.', 'Platz für 5 weitere Diener.', 'Wer unten liegt, hört alles. Wer oben liegt, fällt.', { klug: 5, stolz: -8, wehmut: -5 }, -2] },
    brunnen: { a: ['Blutlabor', 'Kupfer, Glas und ein Feuer, das nie ausgeht.', '12 Gläser statt 5. Jede Mischung ergibt zwei Elixiere.', 'Bitte nichts anfassen. Ich habe es angefasst. Bitte nichts anfassen.', { klug: 9, gierig: 5, wild: -5 }, 0], b: ['Speisung', 'Eine lange Rinne. Jeder darf trinken.', 'Der Durst deiner Vampire sinkt jede Nacht stark. Kostet dich 10 Blut.', 'Sie stehen an. Keiner drängelt. Sie sehen nur sehr genau hin, wie viel bleibt.', { gierig: 9, wild: 7, stolz: -5 }, 1] },
    kraehe: { a: ['Rabenwarte', 'Jede Krähe kennt einen Hof und seine Fenster.', 'Du weißt vorher, was die fünf Mächte vorhaben.', 'Sie melden sich zum Dienst. Eine salutiert. Mit dem falschen Flügel.', { klug: 8, stolz: 4, sanft: -4 }, -1], b: ['Sternwarte', 'Ein Rohr aus Messing und ein Loch im Dach.', 'Du siehst jede Nacht, wer im Dorf welche Stimme trägt.', 'Ich habe hineingesehen. Der Mond hat zurückgesehen.', { wehmut: 7, klug: 5, wild: -4 }, 1] },
    schmiede: { a: ['Klingenschmiede', 'Ein Amboss nur für dich.', 'Eine Stimme bleibt drei Nächte an der Klinge. Sie schlägt härter.', 'Das Feuer ist rot. Wenn du hustest, geht es aus.', { stolz: 7, wild: 5, sanft: -4 }, -1], b: ['Rüstkammer', 'Schilde, Helme, Kettenhemden in allen Größen.', 'Deine Truppen halten in der Schlacht ein Drittel mehr aus.', 'In einem Helm steht innen ein Name. Bernd sagt, es ist seiner.', { klug: 5, stolz: 5, gierig: -4 }, 0] },
    kapelle: { a: ['Blutaltar', 'Eine Schale unter dem Fenster. Sie ist nie leer.', '2 Seelen mehr je Nacht. Im Dorf redet man darüber.', 'Das Fenster war grün. Ich frage lieber nicht.', { wild: 8, stolz: 6, sanft: -10 }, -8], b: ['Zuflucht', 'Bänke, Decken und eine Tür ohne Riegel.', 'Der Verdacht sinkt. Manche danken dir mit einem Glas Liebe. Nur noch 1 Seele je Nacht.', 'Jemand hat Suppe mitgebracht. Er wollte warten, bis du isst.', { sanft: 10, wehmut: 8, stolz: -7 }, 8] }
  };
  const haus = art => S()?.hof.find(h => h?.art === art), weg = art => { const h = haus(art); return h && h.st >= 3 && h.weg || ''; };
  G.raumWeg = weg;
  G.wegName = h => h.st >= 3 && h.weg ? WEG[h.art][h.weg][0] : '';
  G.wegText = h => h.st >= 3 && h.weg ? WEG[h.art][h.weg].slice(1, 3).join(' ') : '';
  G.wegOffen = h => !!h && h.st >= 3 && !h.weg;

  // ---------- Die Entscheidung ----------
  const wo = p => O().ob.find(o => o.art === 'bau' && o.p === p), bereit = (f, t = 0) => spaeter(.15, () => { const k = O().kul; t > 9 || k && !k.wart ? f() : bereit(f, t + .15); });
  function schau(p) { const o = wo(p); if (!o) return; const s = o.x < 0 ? 1 : -1, t = S().hof[p]?.art === 'kraehe', frei = [5.6, -5.6, 3.4, -3.4].find(q => { const e = { x: o.x + s * 6, z: o.z + q }; return O().begehbar(O().I(e.x), O().J(e.z)) && O().freiSicht(e, { x: o.x + s * 2, z: o.z }); }) ?? 3.4; kamera({ p: () => t ? [o.x + s * 6, 1.4, o.z + frei] : [o.x + s * 6.4, 2.3, o.z + 2.6], z: () => [o.x, t ? 6.1 : 1.7, o.z], f: t ? 66 : 46, weich: 2.4, atem: .008 }); }
  G.wegWahl = p => {
    const h = S().hof[p]; if (!G.wegOffen(h)) return; const w = WEG[h.art]; G.fest = true; A.stickAus(); schau(p);
    spaeter(.7, () => wahl('Nur einer von beiden', 'Was hier einmal steht, bleibt.', [[w.a[0], `${w.a[1]} ${w.a[2]}`], [w.b[0], `${w.b[1]} ${w.b[2]}`], ['Noch nicht', '', 'quiet']], k => {
      const zurueck = () => { kamera(); G.fest = false; A.hud(); }; if (k === 2) return zurueck(); h.weg = 'ab'[k]; const q = w[h.weg], l = []; mk(q[5]); K.holz(); K.dig(); A.schwarz(1.5); O().begleiterWeg?.();
      for (const d of G.brut?.vam() || []) { const x = q[4][d.w] || 0; if (x) { G.brut.treu(d, x); l.push([x, d.name]); } } l.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
      A.neuLaden(); A.speichern(); G.fest = true; bereit(() => { G.fest = true; schau(p); spaeter(1.3, () => { K.macht(); szene([{ ...KAS(q[3]), bleib: 1 }], () => { zurueck(); A.speichern(); const [x, n] = l[0] || []; if (n) spaeter(.8, () => denkt(x > 0 ? `${n} war heute schon zweimal hier.` : `${n} geht seitdem einen Umweg.`, 3)); }); }); });
    }));
  };
  // Wer schon Stufe drei hat, bekommt die Wahl beim nächsten Besuch gezeigt
  { const a = G.bevoelkern; G.bevoelkern = r => { a?.(r); const s = S(); if (r !== 'hof' || s.f.wege || s.mensch || !s.hof.some(G.wegOffen)) return; spaeter(3, () => { if (O().rid !== 'hof' || G.fest || A.sz) return; s.f.wege = 1; kasimir('Eines der Häuser ist fertig. Jetzt musst du sagen, wofür.'); }); }; }

  // ---------- Jede Nacht ----------
  function nachts() {
    const s = S(), v = G.brut?.vam() || [], du = x => v.forEach(d => G.brut.durst(d, x));
    if (weg('garten') === 'a') du(-7); if (weg('brunnen') === 'b' && v.length && s.blut > 25) { A.blut(-10); du(-16); } if (weg('gruft') === 'a') v.forEach(d => { if (d.tr < 80) G.brut.treu(d, 1); });
    if (weg('kapelle') === 'a') A.verdacht(3); if (weg('kapelle') === 'b') { A.verdacht(-6); if (s.tag % 2 === 0 && G.stimmen.schenke('liebe')) spaeter(9, () => { if (!A.sz && !G.fest) denkt('In der Zuflucht stand ein Glas auf der Bank. Es war noch warm.', 3.5); }); }
  }
  { const a = G.phaseNeu; G.phaseNeu = () => { a?.(); const s = S(); if (s.phase === 'nacht' && !s.mensch && s.q >= 9) nachts(); }; }
};
