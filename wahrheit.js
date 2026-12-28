if(window.FIGURFASSUNG!=='?v=34'&&location.search!=='?neu=34')location.replace(location.pathname+'?neu=34');
// Miras Geheimnis: was man früh sehen kann, was man später versteht, und was sie daraus macht.
// 1612 hat eine Magd die Hintertür geöffnet. Seitdem öffnet sie Türen. Einmal wollte sie nicht mehr.
window.baueWahrheit = function (A, G, H) {
  const { THREE, W, K, P } = A, O = () => A.ort, S = () => A.S, { szene, ged, du, innen, KAS, kamera, kasimir, fundBlatt, spaeter, folge, wahl, denkt, sag, fig, weg, mk, auf, gehen } = H;
  const nacht = () => S().phase === 'nacht', weiss = () => !!S().f.wahr; let braut = null;
  G.weiss = weiss;

  // ---------- Kleine Unstimmigkeiten in der Welt ----------
  const tafel = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x1a120b, fog: true })); let steht = 0; G.rueckblick.gemaelde(weiss(), t => { if (steht && !m.parent) return; /* Raum schon verlassen */ m.material.map = t; m.material.color.setHex(0xd8ccb8); m.material.needsUpdate = true; bildM = m; }); steht = 1; return m; }; // ist das Bild schon gemalt, kommt es sofort zurück, noch bevor die Tafel hängt
  let bildM = null; const BX = 10.2; // rechts vom Wandpfeiler, sonst verdeckt er den Bräutigam
  G.wahrRaum = k => { const s = S(), o = O(); braut = null; if (s.mensch) return;
    if (k === 'halle' && s.q >= 9) {
      const x = o.X(BX), z = o.Zz(.56), m = tafel(1.9, 1.35); m.position.set(x, 2.05, z); o.gr.add(m); o.mesh(b => { for (const d of [-1, 1]) b.k(3).box(0x4a2f1c, d * 1.0, 2.05, 0, .12, 1.6, .1).box(0x4a2f1c, 0, 2.05 + d * .73, 0, 2.1, .12, .1); }, x, 0, z); o.lampe(x, 2.3, z + 1.1, 0xffb070, 7, 4);
      G.stelle(BX, 1.5, 'Das Bild ansehen', gemaelde, { w: 1.9, rid: k });
      if (nacht() && s.q >= 12 && s.q < 16 && !s.f.brautda) { /* erst, wenn er ein paar Schritte von der Kellertreppe weg ist, sonst steht der offene Deckel im Bild */ let n = 0; const da = () => { if (O().rid !== 'halle' || s.f.brautda) return; if (!G.fest && A.modus === 'spiel' && (++n > 25 || Math.hypot(O().X(2) - P.x, O().Zz(8) - P.z) > 3)) return brautKommt(); spaeter(.6, da); }; spaeter(2.5, da); }
    }
    if (k === 'moor') G.stelle(15.6, 12, 'Hausnummer sieben', tante, { w: 2, rid: k, wenn: () => S().q >= 15 && !S().hw?.tante });
    if (k === 'heim' && s.q >= 10) { const x = o.X(5.15), z = o.Zz(.56), v = !s.f.tuchweg; o.mesh(b => { for (const d of [-1, 1]) b.k(3).box(0x3b2a1f, d * .56, 1.3, 0, .1, 1.9, .1); b.box(0x3b2a1f, 0, 2.27, 0, 1.22, .12, .12).box(0x3b2a1f, 0, .36, 0, 1.22, .1, .12); b.k(8).box(0x4c6a72, 0, 1.3, -.02, 1.02, 1.82, .03); if (v) { b.k(0).box(0xcfc7b2, 0, 1.42, .07, 1.2, 1.72, .05, .03); for (let i = 0; i < 6; i++) b.box(0xb9ae8c, -.5 + i * .2, 1.38, .1, .035, 1.6 - (i % 3) * .12, .03, .03, 0, (i % 2 ? 1 : -1) * .03); } }, x, 0, z); }
    if (k === 'heim' && s.q >= 10 && !s.f.tuchweg) G.stelle(5.15, 1.5, 'Das Tuch vom Spiegel nehmen', tuch, { w: 1.7, rid: k });
  };
  // Erst das ganze Bild, dann so nah, dass man die Farbe riecht
  function gemaelde() {
    const s = S(), neu = !s.hw?.bild, o = O(), x = o.X(BX), z = o.Zz(.56), y = 2.05, hoch = innerHeight > innerWidth, k = bildM?.material.map?.userData.kopf || [.36, .16], kx = x + k[0] * 1.9, ky = y + k[1] * 1.35, war = [P.x, P.z]; G.fest = true; G.ohneKasimir = true; A.stickAus?.(); K.blatt?.(P); G.pWeg = 1;
    const l = o.lampe(x - .7, 2.5, z + 1.0, 0xffb070, 5, 4, 0); l.wichtig = 9; A.lichtNeu(); const ende = f => { G.pWeg = 0; G.ohneKasimir = false; l.aus = 1; l.int = 0; A.lichtNeu(); [P.x, P.z] = war; kamera(); f?.(); };
    kamera({ p: () => [x + .10, 1.95, z + (hoch ? 3.6 : 2.5)], z: () => [x, y, z], f: hoch ? 40 : 36, atem: .004 });
    const nah = () => kamera({ p: () => [kx - .06, ky + .02, z + .62], z: () => [kx, ky - .01, z], f: hoch ? 40 : 30, weich: 1.6, atem: .002 });
    if (weiss()) return folge([.5, () => { K.leier(null, 11, .5); denkt('Rabenfurt, im Frühling 1612.', 2); }], [2.2, nah], [1.0, () => denkt('Ihr Gesicht ist wieder da.', 2)], [2.3, () => denkt('Wer erinnert sich da? Ich oder das Bild?', 2.6)], [2.8, () => ende(() => { G.fest = false; })]);
    folge([.5, () => { K.strich?.(); denkt('Rabenfurt, im Frühling 1612.', 2); }], [2.2, () => denkt('Die Braut sieht zur Tür.', 2)], [1.4, () => A.tat('Näher', () => { A.tat(); nah(); folge([.9, () => denkt('Am Rand steht eine Magd.', 1.8)], [2.0, () => { K.kratzen(P); K.metall(null, .5); denkt('Jemand hat ihr Gesicht weggekratzt. Mit den Fingernägeln.', 2.8); }], [3.0, () => {
      if (!neu) return ende(() => { G.fest = false; });
      szene([ged('Rotes Haar. Man sieht es noch unter den Kratzern.'), { ...KAS('Schreckliches Bild. Ich sehe darauf dick aus.', () => { G.ohneKasimir = false; kamera({ p: () => [x + .10, 1.95, z + (hoch ? 3.6 : 2.5)], z: () => [x, y, z], f: hoch ? 40 : 36, atem: .004 }); }), bleib: 1 }, du('Wer ist die Magd?'), { ...KAS('…'), bleib: 1 }, { ...KAS('Personal. Man kann sich nicht jedes Gesicht merken.'), bleib: 1 }, ged('Er hat sich den Namen jedes Hundes gemerkt.')], () => ende(() => G.hinweis('bild'))); }]); })]);
  }
  function tante() { szene([ged('Hausnummer sieben. Hier wohnt ihre Tante, hat sie gesagt.'), ged('Hier steht ein Birnbaum.'), KAS('Vielleicht eine sehr stille Tante.'), du('In der Rinde sind Kerben. Eine für jeden Herbst.'), ged('Ich zähle bis hundert.', () => K.kratzen(P)), innen('Wen hast du geheiratet?')], () => { G.hinweis('tante'); A.speichern(); }, { mono: 1 }); }
  function tuch() { const s = S(); s.f.tuchweg = 1; G.fest = true; K.husch(P); folge([.5, () => denkt('Sie hat ihn zugedeckt. Wegen der Motten. Motten fressen keine Spiegel.', 3.6)], [3.8, () => { K.sog(1.6); K.stille(0); denkt('Ich sehe mich nicht. Natürlich nicht. Aber …', 2.4); }], [2.6, () => A.schreck('mira', 'Im Spiegel, wo du stehen müsstest', 1)], [2.6, () => { K.stille(1); szene([ged('Sie stand hinter mir. Im Spiegel. Mit einer Schürze und einer Haube, wie auf alten Bildern.'), ged('Hinter mir ist nur das Bett.'), KAS('Wer war das?'), du('Meine Frau.'), KAS('… Lass uns gehen. Bitte.')], () => { G.fest = false; G.hinweis('spiegel'); G.hinweis('kasimir', 1); A.speichern(); }, { mono: 1 }); }]); }
  // Die nasse Braut in der Halle: mit jedem Flackern steht sie näher. Sie will nicht erschrecken. Sie will, dass jemand zum Brunnen kommt.
  function brautKommt() { const s = S(), o = O(); s.f.brautda = 1; G.fest = true; A.stickAus?.(); K.stille(0); const e = braut = fig('bleiche', 6, 1.4, { ry: 0 }); e.fig.g.visible = false; const seite = P.x > o.X(6) ? -1 : 1, von = [P.x + seite * 1.2, 1.75, P.z + 2.1]; let n = 0; const ab = [.74, .5, .3, .17];
    kamera({ p: () => von, z: () => [e.x, 1.45, e.z], f: 46, atem: .03 }); const stell = q => { e.x = P.x + (o.X(6) - P.x) * q; e.z = P.z + (o.Zz(1.2) - P.z) * q - .55; e.ry = Math.atan2(P.x - e.x, P.z - e.z); e.fig.g.visible = true; };
    const flack = () => { A.finster(1); K.tropf(P); K.stich(.4 + n * .15); spaeter(.38, () => { stell(ab[n]); A.finster(n < 3 ? .25 : .05); K.traube(110 + n * 24, 4 + n, .22 + n * .08); A.weh(.2 + n * .12); if (++n < 4) spaeter(1.25 - n * .18, flack); else spaeter(.5, () => { A.schreck('bleich', 'Die Braut in der Halle'); weg(e); braut = null; A.finster(0); spaeter(2, nach); }); }); };
    const nach = () => { K.stille(1); const l = o.mesh(b => { for (let i = 0; i < 7; i++) b.k(5).add(new THREE.CircleGeometry(.14 + (i % 3) * .05, 9), 0x1b2a30, Math.sin(i * 2.1) * .2, .02, -i * .62, -Math.PI / 2, 0, i, 1, 1.7, 1); }, P.x, 0, P.z - .5); const lache = () => kamera({ p: () => [P.x + seite * .7, .5, P.z - 3.3], z: () => [P.x, .85, P.z], f: 50, atem: .01 }); /* tief über den nassen Spuren, sie enden vor seinen Schuhen */ szene([ged('Nichts. Nur Wasser auf dem Boden. Es riecht nach Brunnen.', lache), KAS('Sie trug ein Hochzeitskleid.'), du('Du hast sie gesehen?', () => kamera()), KAS('Ich habe sie erkannt. Das ist schlimmer.'), ged('Sie hat etwas gesagt, bevor das Licht zurückkam. Ein Wort. „Magd.“', lache)], () => { kamera(); G.fest = false; A.speichern(); }); };
    denkt('Es tropft. Hier drin regnet es nicht.', 2.4); spaeter(2.2, flack); }

  // ---------- Walburga denkt es, wenn man genau hinhört ----------
  G.wahrDenkt = e => e.p === 'walburga' && S().q >= 12 && !S().hw?.walburga ? { t: '„Neun Winter ist es her, da stand sie vor der Tür. ‚Großmutter‘, hat sie gesagt. So freundlich. Da wusste ich es dann auch. Ich hatte nie eine Tochter. Wie soll ich da eine Enkelin haben?“', an: e, kopf: 1 } : null;
  G.wahrGelesen = e => { const s = S(); if (e.p !== 'walburga' || s.q < 12 || s.hw?.walburga) return; spaeter(.4, () => szene([ged('Ich höre den Gedanken zweimal. Beim zweiten Mal ist er lauter.'), KAS('Alte Leute vergessen eben.'), du('Eine Tochter?')], () => G.hinweis('walburga'))); };

  // ---------- Unter dem Brunnen: Sidonie nennt den Namen ----------
  G.enthuellung = fertig => { const s = S(), SI = (t, f) => ({ w: 'Sidonie', t, f }), kennt = Object.keys(s.hw || {}).length, hoch = innerHeight > innerWidth;
    // Ihr Spiegel liegt in seiner Hand. Sie steht darin, wo er stehen müsste. ry: er sieht zur Mitte des Saals, damit hinter der Kamera keine Wand ist
    const ry = Math.atan2(O().X(6) - P.x, O().Zz(5) - P.z), dx = Math.sin(ry), dz = Math.cos(ry), rx = -dz, rz = dx, st = [P.x, P.z], an = (a, b, y) => [st[0] + dx * a + rx * b, y, st[1] + dz * a + rz * b], sp = an(.56, .10, 1.36); let h = null, waffen = [];
    const nimm = () => { P.ry = ry; P.fig.los?.(); h = G.rueckblick.handspiegel(...sp, ry + Math.PI, 'bleiche'); h.z = 0; waffen = [P.fig.waffe, P.fig.klinge].filter(q => q?.visible); for (const q of waffen) q.visible = false; W.sk.haende?.(P.fig, { naegel: 1.1 }); P.fig.hin = { R: { o: an(.45, .12, 1.10), fi: [dx, .10, dz], ha: [-rx, 0, -rz], el: [rx * .6, -.8, rz * .6], elle: .5 } }; P.fig.haende?.({ griffR: .85 }); G.ohneKasimir = true; },
      leg = () => { h?.weg(); h = null; P.fig.hin = null; P.fig.haende?.({ griffR: 0 }); for (const q of waffen) q.visible = true; G.ohneKasimir = false; kamera(); };
    const glas = () => { if (h) h.z = 1; G.ohneKasimir = true; kamera({ p: () => an(-.02, .22, 1.56), z: () => an(.56, .10, 1.36), f: hoch ? 40 : 34, atem: .006 }); }, ich = () => { G.ohneKasimir = true; kamera({ p: () => an(1.25, -.34, 1.52), z: () => an(0, 0, 1.56), f: hoch ? 40 : 32, atem: .008 }); }, sie = (t, f) => SI(t, () => { glas(); f?.(); }), er = t => du(t, ich), KA = t => KAS(t, () => { G.ohneKasimir = false; kamera(); });
    nimm(); ich();
    szene([ged('Ein Mann im Spiegel. Müde Augen, Öl an den Fingern. Ich.', ich), KA('Sidonie? Du bist nass.'), sie('Und du bist kürzer geworden, Bruder.', () => K.tropf(P)), er('Was hat Aurel Ihnen getan?'),
      sie('Ich habe Nein gesagt. Vor dem Altar. Da hat er gelächelt.'), sie('In der Nacht waren alle Türen verriegelt. Jemand hat ihm aufgemacht.'), KA('Sidonie. Nicht.'), er('Wer?'), sie('Meine Magd. Wenn sie Angst hatte, hat sie gesummt.'), sie('Elf Töne.', () => { K.stille(0); K.leier(null, 11, .7); A.zustand('bleich', .7, .5); }), { ...innen('Nein.'), f: ich }, sie('Sie hieß Mira.', () => { A.stich(1.2); A.ruettel(.25); K.metall(null, .9); })],
      // Sie hat aufgemacht. Wer hier drückt, macht es noch einmal
      () => spaeter(.9, () => { leg(); G.rueckblick.kueche(() => spaeter(.3, zwei)); }));
    function zwei() { G.rueckblick.daheim({ teller: s.hw?.teller || kennt < 4, spiegel: s.hw?.spiegel }, () => spaeter(.4, drei)); }
    function drei() { A.zustand('bleich', 0, 1); nimm(); ich(); szene([ged(kennt > 8 ? 'Seit der Tür habe ich es gewusst. Ich habe weggesehen.' : 'Neun Winter. Ich habe neben ihr geschlafen.', ich), ged('Drei Männer. Und dann ein Uhrmacher.'), er('Kasimir. Du hast sie erkannt.'), KA('Am ersten Abend. An den Füßen.'), er('Und du hast nichts gesagt.'), KA('Du hättest gefragt, warum ich mir da so sicher bin.'), sie('Warum bist du dir da so sicher, Bruder?')],
      () => { leg(); G.rueckblick.wein(() => { nimm(); szene([sie('Hundert Jahre habe ich gedacht, es war nur sie.', () => K.stille(1)), KA('Ich auch. Tagsüber. Nachts wusste ich es besser.'), er('War alles gelogen? Jeder Tag?'), sie('Seit neun Jahren legt mir nachts jemand Blumen auf den Brunnenrand.'), ged('Sonntags. Die Blumen waren nie für das Wegkreuz.', ich), er('Wo ist sie?'), sie('Oben. Sie wartet schon länger auf dich als du auf sie.'), sie('Nimm meinen Spiegel mit. Er zeigt jedem, wie alt er ist.')], () => { leg(); G.fest = false; s.f.wahr = 1; mk(5); fertig(); }); }); }); }
  };

  // ---------- Kapitel 10: Der Nebel vor Moorbach ----------
  // Erst reden, dann der Spiegel, dann fragt der Held selbst. Jede Frage nur einmal, und er darf jederzeit aufhören
  G.miraTreffen = e => {
    const s = S(), o = O(), M = (t, f) => ({ w: 'Mira', an: e, t, f }), J = (t, f) => ({ w: 'Die Jägerin', an: e, t, f }), hoch = innerHeight > innerWidth; K.stille(0); e.blick = P; G.fest = true; A.stickAus?.();
    // Beide stehen sich auf dem Steg gegenüber, er immer südlich von ihr: links und rechts ist Wasser. d zeigt vom Helden zu ihr, r nach seiner rechten Seite
    const dx = 0, dz = -1, rx = 1, rz = 0, st = [e.x, e.z + 1.9]; let halt = 1; const gr = o.gr; e.ry = 0; G.ohneKasimir = true;
    const steh = () => { if (!halt || S() !== s || O().gr !== gr) return; P.x = st[0]; P.z = st[1]; P.ry = Math.atan2(dx, dz); spaeter(.01, steh); }; steh();
    const licht = (x, z, y, f, i, w) => { const q = o.lampe(x, y, z, f, i, w); q.wichtig = 9; return q; }; licht(e.x + rx * 1.1 - dx * 1.2, e.z + rz * 1.1 - dz * 1.2, 2.2, 0xd8e4c0, 9, 6); licht(st[0] - rx * .9 + dx * 1.1, st[1] - rz * .9 + dz * 1.1, 2.3, 0xd8e4c0, 7, 5); A.lichtNeu();
    const an = (a, b, y) => [st[0] + dx * a + rx * b, y, st[1] + dz * a + rz * b], w = hoch ? 1.35 : 1;
    const weit = () => kamera({ p: () => an(.95, 3.1 * w, 1.55), z: () => an(.95, 0, 1.22), f: 42, atem: .02 }), sie = () => kamera({ p: () => an(.62, .42 * w, 1.60), z: () => an(1.9, .02, 1.53), f: hoch ? 42 : 34, atem: .012 }), ich = () => kamera({ p: () => an(1.35, -.46 * w, 1.62), z: () => an(0, 0, 1.62), f: hoch ? 42 : 34, atem: .012 });
    weit();
    szene([J('Keinen Schritt weiter.'), ged('Sie steht barfuß im Moor. Die Armbrust zittert nicht.', sie), J('Ein Bolzen. Ich schieße zu weit links. Ich habe geübt.')], () => { ich(); wahl('Die Jägerin', '', [['„Du hast mir die Decke weggenommen.“'], ['„Sidonie lässt dich grüßen.“'], ['Schweigen', '', 'quiet']], k => { s.f.moorwort = 'abc'[k];
      szene([...[[du('Vierhundert Zahnräder. Und dann hast du mir die Decke weggenommen.', ich), M('…', sie), M('Du hättest nicht in den Brunnen steigen sollen.')], [du('Sidonie lässt dich grüßen.', ich), M('Sidonie grüßt niemanden.', sie)], [ged('Ich sage nichts. Der Bolzen sinkt eine Handbreit.', weit), M('So hast du früher auch geschwiegen. Beim Zählen.', sie)]][k], du('Wie alt bist du, Mira?', ich), M('…', sie)], () => A.tat('Den Spiegel zeigen', () => { A.tat(); spiegeln(); })); }); });

    // Der Spiegel liegt in seiner rechten Hand und zeigt ihr, wer 1612 die Tür geöffnet hat
    function spiegeln() {
      const ry = Math.atan2(dx, dz), sp = an(.58, .13, 1.30), h = G.rueckblick.handspiegel(...sp, ry), g = [sp[0] - dx * .105 + rx * .03, 1.045, sp[2] - dz * .105 + rz * .03], waffen = [P.fig.waffe, P.fig.klinge].filter(q => q?.visible); h.z = 0; for (const q of waffen) q.visible = false; W.sk.haende?.(P.fig, { naegel: 1.1 }); P.fig.hin = { R: { o: g, fi: [dx, .10, dz], ha: [-rx, 0, -rz], el: [rx * .6, -.8, rz * .6], elle: .5 } }; P.fig.haende?.({ griffR: .85 });
      const ueber = () => kamera({ p: () => an(2.02, .46, 1.60), z: () => an(.40, .10, 1.36), f: hoch ? 46 : 34, atem: .012 }), glas = () => kamera({ p: () => an(1.28, .20, 1.36), z: () => an(.58, .13, 1.27), f: hoch ? 36 : 30, atem: .008 });
      ueber(); K.metall(null, .6); denkt('Ich halte ihr den Spiegel hin.', 2);
      folge([1.5, () => { h.z = 1; K.leier(null, 5, .6, 1); }], [1.2, glas], [2.6, () => { sie(); denkt('Sie sieht nicht weg.', 2); }], [2.2, () => szene([M('Er war ganz nass. Ich dachte: der arme Mann.'), M('Mehr habe ich nicht gedacht.', glas), M('Alle paar Jahre kam ein Brief. Darin stand eine Adresse.', () => { sie(); K.blatt?.(P); }), M('Dann habe ich mich in eine Haustür verliebt.')], () => { ueber(); h.z = 0; spaeter(.9, () => { h.weg(); P.fig.hin = null; P.fig.haende?.({ griffR: 0 }); for (const q of waffen) q.visible = true; fragen(); }); })]);
    }

    // Fragen, bis er genug hat
    function fragen() {
      const offen = [
        ['„Und ich?“', () => [du('Und ich?', ich), M('Du warst eine Adresse.', () => { sie(); A.stich(.6); K.thud(P); }), ged('Da ist es. Es passt genau zwischen zwei Rippen.', ich), M('Der Eimer lag nicht zufällig im Brunnen. Die Leiter auch nicht.', sie)]],
        ['„Hast du die Tür geöffnet?“', () => [du('In der Nacht. Hast du ihm geöffnet?', ich), M('Ich habe den Riegel zugehalten. Mit beiden Händen.', sie), M('Er hat Bitte gesagt.'), M('Meine Hände gehören ihm. Seit 1612.', weit), M(s.f.band && s.f.arm !== 0 ? 'Du hast mich am Ärmel gehalten. Das hat vor dir keiner.' : 'Du wolltest Nein sagen. Ich habe es gesehen.', sie)]],
        ['„Was war mit dem Brief?“', () => [du('Der Brief mit meinem Namen.', ich), M('Im ersten Winter habe ich auf ihn gewartet.', sie), M('Im zweiten habe ich gehofft, dass er verloren geht.'), M('Im neunten kam er. Ich habe ihn verbrannt.', () => K.phon(277, 4, .05))]],
        ['„Was ist in Moorbach passiert?“', () => [du('Moorbach.', ich), M('Elf Menschen. Er hat mir ihre Schuhe geschickt.', () => { sie(); K.metall(null, .8); A.weh(.4); }), M('Alle geputzt.')]]];
      if (s.f.band === 1) offen.splice(2, 0, ['Ihr das rote Band geben', () => { s.f.band = 2; return [du('Das lag auf deinem Teller.', ich), M('Er hat es mir zurückgebracht. In jener Nacht.', sie), M('Ich war draußen, {n}. Jede Nacht. Ich habe es nicht gewusst.'), ged('Sie bindet es nicht um. Sie hält es fest wie ein Geländer.', weit)]; }]);
      // Höchstens drei Fragen auf einmal, die nächste rückt nach
      const runde = () => { ich(); const da = offen.slice(0, 3); wahl('Mira', '', [...da.map(q => [q[0]]), ['„Genug.“', '', 'quiet']], k => { if (k >= da.length) return urteil(); const q = offen.splice(k, 1)[0]; szene(q[1](), offen.length ? runde : urteil); }); }; runde();
    }

    function urteil() {
      szene([M('Ich wollte es dir sagen. Jeden Abend.', sie), M('Aber du hast neben mir geschlafen.'), M('Wie jemand, dem nichts passieren kann.')], () => { weit(); K.metall(null, .7); wahl('Mira', 'Die Armbrust liegt im Moor. Sie wartet.', [['„Komm nach Hause.“'], ['„Sag mir ihre Namen.“'], ['„Du bist frei. Von mir auch.“'], ['Schweigen und gehen', '', 'red']], k => { s.f.verz = 'abcd'[k]; const l = [];
        if (k === 0) { mk(8); s.f.mira = 1; l.push(M('Das kannst du nicht wollen.', sie), du('Die Decke bekommst du auch.', ich), M('…', sie), ged('Sie lacht. Es klingt wie eine Tür, die lange klemmte.')); }
        if (k === 1) { mk(3); s.f.mira = 1; l.push(M('Veit. Er hat beim Rasieren gesungen. Immer falsch.', sie), M('Lorenz. Er hatte Angst vor Gänsen. Das wusste nur ich.'), M('Bernd. Er ließ mir jeden Abend eine Kerze brennen.', () => K.leier(null, 3, .6)), du('Bernd räumt meinen Burghof auf.', ich), M('… Ist er dir böse?', sie), du('Er klappert dein Lied.', ich)); }
        if (k === 2) { mk(4); s.f.mira = 1; l.push(M('Frei.', sie), M('Wo fängt man da an?')); }
        if (k === 3) { mk(-6); s.f.mira = 0; l.push(ged('Ich drehe mich um. Hinter mir atmet jemand aus.', ich), M('Ja. Das verstehe ich.', sie)); }
        szene(l, () => { K.leier(null, 11, .5, 1); sie(); szene([M('Hör zu. Er ruft mich. Meine Hände wissen es schon.'), M('Wenn du zu ihm kommst, stehe ich dort.'), M('Er wird mich bitten, die Tür zu öffnen.'), M('Und ich werde es tun.')], () => k < 3 ? A.tat('„Ich habe Nein gesagt.“', () => { A.tat(); szene([du('Ich habe Nein gesagt.', ich), M('Was?', sie), du('In der Gruft. Mit dem Glas am Mund.', ich), KAS('… Oh. Darum hört er nicht auf ihn. Er war nie eingeladen.'), M('Wie sagt man das?', sie), du('Man holt Luft. Dann ist es ganz kurz.', ich)], fort); }) : fort()); }); }); });
      // Ihre Füße gehen, bevor sie es will
      function fort() {
        weit(); K.stille(0); halt = 0; const nach = () => { K.stille(1); G.ohneKasimir = false; kamera(); weg(e); szene([ged('Ihre Füße sind losgegangen. Sie hat ihnen dabei zugesehen.'), KAS(k_() ? 'Ich habe hundert Jahre geschwiegen. Ich kann es nicht empfehlen.' : 'Ich habe viele Ehen gesehen. Diese hat wenigstens Zeit.'), KAS('Aurel sitzt in Hohenfahl. Davor liegt die Moorwacht.'), KAS('Zwei Burgen. Dann stehen wir vor seiner Tür. Diesmal klopfen wir.')], () => { G.fest = false; auf(17); }); };
        e.geist = 1; e.blick = null; e.tempo = 1.6; e.ziel = [O().X(9), O().Zz(-1)]; e.da = null; let i = 0; const zieh = () => { if (i++ > 60) return; i % 20 === 1 && K.leier?.(null, 4, .4, 1); spaeter(.05, zieh); }; zieh(); spaeter(3.2, () => { A.finster(1); spaeter(.5, () => { A.finster(0); nach(); }); });
      }
      const k_ = () => s.f.verz === 'd';
    }
  };

  // ---------- Die letzte Tür ----------
  // Dasselbe Bild wie in der ersten Nacht: zwei Hände am Riegel, dahinter steht der Nebel. Nur fehlt diesmal das letzte Wort
  G.letzteTuer = (m, weiter) => { const s = S(), ok = !!(s.f.lied || s.mk >= 50 && s.f.mira), F = (t, f) => ({ w: 'Aurel', an: m.fremd, t, f }), M = (t, f) => ({ w: 'Mira', t, f }), /* ohne an: Wer spricht, dreht sich sonst zum Helden */ o = O(), hoch = innerHeight > innerWidth, f = m.fremd, e = m.mira, TX = o.X(2.3), TZ = o.Zz(.5), kopf = (g, dy = 0) => { const v = new THREE.Vector3().setFromMatrixPosition(g.fig.kn[4].matrixWorld); return [v.x, v.y + dy, v.z]; };
    const T = G.ersteNacht.tuer.letzteTuer(TX, TZ), lampe = (x, y, z, c, i, w) => { const l = o.lampe(x, y, z, c, i, w); l.wichtig = 9; return l; }; lampe(TX + .75, 2.25, TZ + .95, 0xffb070, 20, 4.5); lampe(TX - .9, 1.5, TZ + 1.6, 0xffa352, 7, 4); lampe(o.X(5.2) - .7, 1.7, o.Zz(1.9) + 1.2, 0xffb890, 8, 4); A.lichtNeu(); G.ohneKasimir = true;
    const weit = () => kamera({ p: () => [o.X(4.6), 1.7, o.Zz(5.0)], z: () => [o.X(3.5), 1.15, o.Zz(.6)], f: hoch ? 52 : 40, atem: .01 }), sie = (q = 30) => kamera({ p: () => { const k = kopf(e); return [k[0] + .52, k[1] + .01, Math.max(TZ + .30, k[2] - .34)]; }, z: () => { const k = kopf(e, hoch ? -.01 : -.05); return [k[0], k[1], k[2] - .05]; }, f: hoch ? q * 1.1 : q, atem: .004 }), er = (q = 30) => kamera({ p: () => [f.x - .30, 1.52, f.z + 1.15], z: () => kopf(f, hoch ? -.02 : -.07), f: hoch ? q * 1.1 : q, atem: .004 }), lach = (k, t = 1) => W.sk.miene(f.fig, { laecheln: k });
    f.x = o.X(5.2); f.z = o.Zz(1.9); e.x = o.X(3.5); e.z = o.Zz(2); for (const q of o.npcs) if (q !== e && q !== f) q.fig.g.visible = false; lach(.5); weit();
    szene([F('Der Erste, der mir nachgelaufen ist. Und der Erste, der ankommt.', () => er(34)), F('Hinter dieser Tür stehen alle, die ich je gemacht habe.', () => T.von(.35, 44)), du('Lassen Sie sie gehen.'), F('Mira. Sie wissen, was man sagt.', () => { er(24); lach(.9); K.stille(0); K.leier(null, 11, .6, 1); A.zustand('bleich', .6, .8); })], () => {
      // Ihre Füße gehen, bevor sie es will
      e.blick = null; e.geist = 1; e.tempo = .9; e.ziel = [TX + .42, TZ + .86]; kamera({ p: () => [e.x + .85, .20, e.z + .75], z: () => [e.x, .16, e.z - .05], f: hoch ? 44 : 34, atem: .001 }); denkt('Ihre Füße gehen los.', 2);
      folge([2.6, () => { e.ziel = null; e.x = TX + .42; e.z = TZ + .86; e.ry = Math.PI; e.fig.blick = 0; if (e.fig.waffe) e.fig.waffe.visible = false; T.hand(e.fig); T.zittern(1.3); T.von(.62, 34); denkt('Beide Hände am Riegel. Wie damals.', 2.2); }], [2.4, () => szene([M('Bitte.', () => { sie(26); K.heart(1); }), M('Treten Sie …', () => { T.riegel(.45); T.von(.62, 26); K.heart(1.2); })], ok ? helfen : nichts)]);
    });
    // Er hat ihr beigebracht, wie man Nein sagt. Jetzt hilft er ihr beim Luftholen
    const helfen = () => { sie(22); A.tat(s.f.lied ? 'Den letzten Ton summen' : 'Mit ihr Luft holen', () => { A.tat(); s.f.lied ? K.spieluhr(null, 12) : K.atem(1); folge([1.6, () => szene([M('Nein.', () => { sie(17); A.zustand('bleich', 0, 3); A.stich(1.4); A.blitz(1.2); K.macht(); })], () => {
      T.riegel(0); T.zittern(0); T.von(.62, 30); K.thud(T.q); K.bruch?.(P); A.ruettel(.5);
      folge([1.3, () => szene([F('Wie bitte?', () => { er(22); lach(0); }), M('Hundert Jahre habe ich gedacht, das Wort ist länger.', () => { e.fig.hin = null; e.fig.haende?.({ griffR: 0, griffL: 0 }); e.ry = 0; kamera({ p: () => { const k = kopf(e); return [k[0] + .28, k[1], k[2] + .85]; }, z: () => kopf(e, hoch ? -.01 : -.05), f: hoch ? 32 : 28, atem: .004 }); }), du('Es ist vorbei, Aurel.'), F('Dann bleibt der Ring. Wer ihn bricht, bricht alle, die daran hängen.', () => er(28)), F('Vor allem Sie.', () => { er(20); lach(.6); }), KAS('Er lügt nicht. Ich hätte es erwähnen sollen.', () => { G.ohneKasimir = false; })], ende)]);
    })]); }); };
    const nichts = () => { sie(20); folge([1.2, () => szene([M('… ein.', () => { K.stille(0); })], () => {
      T.riegel(1); T.zittern(0); T.von(.62, 30); folge([1.0, () => { e.fig.hin = null; e.fig.haende?.({ griffR: 0, griffL: 0 }); e.x = TX - 1.05; e.z = TZ + .75; e.ry = 1.9; T.auf(); kamera({ p: () => [TX + .85, 1.62, TZ + 2.35], z: () => [TX - .05, 1.10, TZ + .1], f: hoch ? 62 : 50, atem: .003 }); }], [1.3, () => { T.fall(); K.traube(98, 7, .5); A.weh(.7); s.hp = Math.max(10, s.hp - 15); denkt('Sie weint dabei.', 2.4); }], [2.6, () => szene([F('Danke.', () => { er(22); lach(1.4); }), du('Dann breche ich den Ring.'), F('Wer ihn bricht, bricht alle, die daran hängen. Vor allem Sie.', () => er(28)), KAS('Er lügt nicht. Ich hätte es erwähnen sollen.', () => { G.ohneKasimir = false; })], ende)]); })]); };
    const ende = () => { m.mira.ziel = null; m.mira.blick = P; A.finster(0); A.zustand('bleich', 0, 1); K.stille(1); G.ohneKasimir = false; weit(); weiter(ok); };
  };
  G.graeberTag = () => { const s = S(), b = s.diener?.some(d => d.name === 'Bernd'); return `Sonntags bringt sie Blumen auf den Friedhof. Eine für Veit, eine für Lorenz${b ? ', und Bernd bekommt seine persönlich' : ', eine für Bernd'}. Dieses Jahr hat sie ihr erstes graues Haar gefunden. Sie hat es niemandem gezeigt außer allen.`; };
  G.wahrSchritt = () => { };
};
