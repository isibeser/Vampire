if(window.FIGURFASSUNG!=='?v=38'&&location.search!=='?neu=38')location.replace(location.pathname+'?neu=38');
// Kapitel 9, das Wiedersehen. Gebaut nach PROMPT-SZENEN.md, Szene 8.
// Frage: Verzeiht er ihr? Er will die Wahrheit. Sie will einmal nicht gehorchen.
// Das Bild, das bleibt: Mitten im Moor steht eine Tür ohne Haus. Diesmal klopft er, und ihre zwei Hände halten den Riegel zu.
// Regel: Wer „Bitte“ sagt, dem machen ihre Hände auf. Am Ende öffnet sie zum ersten Mal, ohne dass jemand gebeten hat.
window.baueWiedersehen = function (A, G, H) {
  const { THREE, W, K, P, denkt, spaeter, szene, wahl } = A, { kamera, folge, teil, auf, ged, KAS, du, weg, mk } = H, O = () => A.ort, S = () => A.S, KL = () => G.ersteNacht.tuer;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), misch = (a, b, k) => a + (b - a) * k, hoch = () => innerHeight > innerWidth;
  // Die Tür steht auf dem Steg zwischen zwei Feldern. Mira ist nördlich davon, er südlich. F: ihre Außenseite, L: Mitte des Spalts in den Brettern
  let n = null, T = null, t = 0; const LY = 1.560, ort = () => ({ x: O().X(9), z: O().Zz(4) + O().Zz(1) / 2 - O().Zz(0) / 2 });
  function raum() {
    const s = S(); T = null; n = null; if (s.q < 16) return; const { x, z } = ort(); T = KL().letzteTuer(x, z, { um: 1, luke: [3, 4, LY - .052, LY + .052] }); T.x = x; T.z = z; T.F = z - .17; T.lx = x + .69 - .78; T.gr = O().gr; T.wand.zu = 0;
    if (s.q > 16) { T.offen(1); return; } kerze();
  }
  function kerze() { const v = KL().v, k = v.ke = KL().kerzeBauen(); k.wo = () => [T.x + .46, .02, T.z - 1.15]; k.dy = .75; k.int = 16; T.schein = O().glut(T.lx, LY, T.z - .75, 0xff9a48, .55, .9); }
  // Sie steht schon dahinter, bevor man kommt. Man sieht nur ihr Licht im Spalt
  const stellen = e => { if (!T || !e) return; e.x = T.x + .05; e.z = T.z - .95; e.ry = 0; e.fest = 1; e.geist = 1; e.blick = null; if (e.fig.waffe) e.fig.waffe.visible = false; };

  // ---------- Bilder ----------
  const MI = (x, f) => ({ w: 'Mira', an: n.e, t: x, f }), licht = (k, x, y, z, farbe, int, weit) => { const l = n[k] ||= O().lampe(x, y, z, farbe, 0, weit); Object.assign(l, { x, y, z, int, wichtig: 9, aus: int <= .01 }); A.lichtNeu(); };
  const cam = (p, z, f, o = {}) => kamera({ p: typeof p === 'function' ? p : () => p, z: typeof z === 'function' ? z : () => z, f: hoch() ? f * (o.b || 1.1) : f, atem: .004, scharf: true, ...o });
  const steht = (f = 36, o) => cam([T.x + (hoch() ? 1.15 : 2.1), 1.30, T.z + 5.4], [T.x + (hoch() ? .12 : .3), hoch() ? 1.30 : 1.15, T.z], f, { b: 1.2, scharf: false, ...o });
  // Durch den Spalt: von draußen ihre Augen, von drinnen seine
  const da = (x, z, sicht = true) => { const e = n.e; e.x = x; e.z = z; e.ry = 0; const g = e.fig.g; g.position.set(x, 0, z); g.rotation.y = 0; g.visible = sicht; };
  const ihre = (f = 24, o) => { da(T.lx + .01, T.F - .25); cam([T.lx + .07, LY + .012, T.F + .56], [T.lx, LY, T.F - .08], f, { ich: 1, ...o }); }, seine = (f = 27, o) => { da(T.lx + .01, T.F - .25, false); cam([T.lx - .05, LY - .07, T.F - .62], [T.lx + .01, LY + .012, T.F + .1], f, o); };
  const haende = (f = 32, o) => { da(T.x - .42, T.z - .86); T.haende(f, o); };
  const anSpalt = () => { n.held = [T.lx + .02, T.F + .62]; P.ry = Math.PI; W.sk.miene?.(n.e.fig, { schreck: .25, lider: 0 }); };

  // ---------- 1: Die Tür ohne Haus ----------
  function treffen(e) {
    const s = S(); if (!T || T.gr !== O().gr) raum(); G.fest = true; G.ohneKasimir = true; A.stickAus?.(); K.stille(0); P.fall = 0; P.hoch = 0; n = { e, gr: O().gr, s, held: [T.x - .12, T.z + 1.55], waffen: [P.fig.waffe, P.fig.klinge, P.fig.fackel].filter(q => q?.visible) }; stellen(e); for (const q of n.waffen) q.visible = false; if (!P.fig.haende) W.sk.haende?.(P.fig, { detail: .9, naegel: 1.1 }); W.sk.haende?.(e.fig, { detail: .9 });
    A.lid(1, 9, 1); P.ry = Math.PI; setz(); licht('kalt', T.x + 1.3, 2.5, T.z + 1.9, 0xb4c8dc, 16, 6); licht('warm', T.x + .2, 1.2, T.z - .8, 0xffa050, 12, 3.6); steht(); A.lid(0, 1.6);
    folge([1.6, () => szene([ged('Eine Tür. Das Haus dazu liegt im Moor.')], () => A.tat('Anklopfen', klopfen))]);
  }
  const setz = () => { if (n?.held) { [P.x, P.z] = n.held; P.vx = P.vz = 0; } };

  // ---------- 2: Seine Hand am Holz. Dasselbe Bild wie damals, nur gehört die Hand jetzt ihm ----------
  const schwung = q => q < .14 ? .065 * glatt(q / .14) : q < .20 ? misch(.065, -.068, (q - .14) / .06) : q < .27 ? -.068 : q < .5 ? misch(-.068, 0, glatt((q - .27) / .23)) : 0;
  function klopfen() {
    A.tat(); n.held = [T.x + .10, T.F + .80]; n.kl = { t: 9, y: 1.06, offen: 0, ab: .07 }; const k = n.kl, f = P.fig; f.los(); f.haende({ griffR: .95 });
    f.hin = { R: { o: () => [T.x + .30, k.y, T.F + k.ab + schwung(k.t)], get fi() { const q = glatt(k.offen); return [.05, misch(.34, .98, q), misch(-.90, -.16, q)]; }, get ha() { const q = glatt(k.offen); return [0, misch(-.92, -.1, q), misch(-.34, -1, q)]; }, el: [.45, -.8, .5] } };
    licht('kalt', T.x + 1.30, 2.35, T.F + 1.0, 0xa9c4ea, 26, 5); cam([T.x + 1.18, 1.50, T.F + .56], [T.x + .22, 1.30, T.F + .04], 33, { b: 1.15, atem: .001 });
    const hau = () => { k.t = 0; spaeter(.20, () => { K.knock(1, T.q); T.beben(); A.ruettel(.2); }); };
    folge([.9, hau], [.95, hau], [.95, hau], [.8, () => { k.offen = .001; f.haende({ griffR: .04 }); k.ab = .035; }], [.4, () => szene([ged('So hat er auch geklopft.', () => K.heart(.8))], riegel)]);
  }

  // ---------- 3: Zwei Hände am Riegel ----------
  function riegel() {
    const e = n.e, s = S(); P.fig.hin = null; P.fig.haende({ griffR: 0 }); n.kl = null; n.held = [T.x + .1, T.F + .95]; T.hand(e.fig, { y: .075, z: .150 }); e.fig.haende?.({ griffR: 1.05, griffL: 1.05 }); T.zittern(1.2); licht('warm', T.x - .75, 2.0, T.F - .95, 0xffa050, 13, 3.2); haende(36); K.clank(T.q); licht('kalt', T.x + .9, 2.2, T.F + 1.5, 0xa9c4ea, 6, 4);
    folge([1.5, () => szene([MI('Sag jetzt nicht Bitte.', () => haende(28, { weich: .8 })), MI('Wer Bitte sagt, dem machen meine Hände auf.')], () => wahl('Mira', 'Ihre Hände halten den Riegel zu. Sie zittern.', [['„Bitte.“', 'Ihre Hände gehorchen dir.', 'red'], ['„Dann lass zu.“', 'Du redest durch das Holz mit ihr.'], ['Schweigen', '', 'quiet']], k => {
      s.f.moorwort = 'abc'[k];
      if (k === 0) { mk(-5); T.zittern(0); e.fig.haende?.({ griffR: .9, griffL: .9 }); haende(26); K.whisper(T.q); return folge([.7, () => T.riegel(1)], [.9, () => szene([MI('Siehst du. So einfach bin ich.', () => ihre(26)), ged('Genau so hat er es gemacht.', () => seine(26)), du('Mach wieder zu, Mira.')], () => { T.riegel(0); haende(28); spaeter(1.0, spiegel); })]); }
      if (k === 1) { mk(4); T.zittern(0); e.fig.haende?.({ griffR: .7, griffL: .7 }); haende(28); return folge([.5, () => szene([du('Dann lass zu.'), MI('Das hat noch keiner gesagt.', () => haende(24, { weich: .7 }))], spiegel)]); }
      mk(1); haende(26); K.stille(0); K.tick?.(); folge([1.0, () => K.tick?.()], [1.0, () => { K.tick?.(); T.zittern(0); szene([MI('So schweigst nur du. Beim Zählen.', () => ihre(26))], spiegel); }]);
    }))]);
  }

  // ---------- 4: Der Spiegel vor dem Spalt ----------
  // Von draußen sieht man ihre Augen. Von drinnen steht im selben Spalt die Magd von 1612
  function spiegel() {
    const f = P.fig; anSpalt(); licht('warm', T.lx + .28, 1.75, T.F - .55, 0xffb070, 5, 2); licht('kalt', T.lx + .7, 1.9, T.F + .9, 0xa9c4ea, 9, 4); ihre(27);
    const sp = [T.lx - .005, LY + .005, T.F + .20], h = n.sp = G.rueckblick.handspiegel(...sp, Math.PI), hp = [sp[0] - .02, sp[1] - .255, sp[2] + .10]; h.g.visible = false; h.z = 0;
    folge([1.0, () => { n.held = [T.lx - .16, T.F + .66]; h.g.visible = true; f.hin = { R: { o: hp, fi: [0, .10, -1], ha: [-1, 0, 0], el: [.6, -.8, .1], elle: .5 } }; f.haende?.({ griffR: .85 }); seine(30, { p: () => [T.lx - .03, LY + .006, T.F - .60], z: () => sp }); h.z = 1; K.metall(null, .5); K.leier(null, 5, .6, 1); }],
      [1.9, () => szene([ged('Im Spalt steht jetzt eine Magd. 1612.'), du('Das bist du. Damals.'), MI('Es hat geregnet. Er war ganz nass. Ich dachte: der arme Mann.', () => { h.g.visible = false; ihre(23); }), MI('Mehr habe ich nicht gedacht.', () => { h.g.visible = true; seine(24, { p: () => [T.lx - .03, LY + .006, T.F - .60], z: () => sp }); })], () => { h.weg(); n.sp = null; f.hin = null; f.haende?.({ griffR: 0 }); anSpalt(); fragen(); })]);
  }

  // ---------- 5: Fragen, bis er genug hat ----------
  function fragen() {
    const s = S(), offen = [
      ['„Und ich?“', () => [du('Und ich?', () => seine(27)), MI('Du warst eine Adresse.', () => { ihre(22); A.stich(.6); K.thud(P); }), ged('Das passt genau zwischen zwei Rippen.', () => seine(23)), du('Sieben Jahre, Mira. War irgendetwas davon echt?', () => seine(21)), MI('Am Anfang nicht. Du hast geschnarcht und nach Öl gerochen.', () => ihre(23)), MI('Dann bist du im Winter krank geworden. Und ich hatte Angst um dich.', () => ihre(21)), MI('Das war nicht ausgemacht.', () => ihre(19, { weich: .6 }))]],
      ['„Warum hast du ihm geöffnet?“', () => [MI('Er hat Bitte gesagt.', () => ihre(23)), du('Das ist alles? Ein Wort?', () => seine(24)), MI('Bei mir reicht es. Ich habe den Riegel zugehalten. Mit beiden Händen.', () => haende(28)), du('Sieben Sekunden. Ich habe mitgezählt.', () => seine(24)), MI('Du hast es gesehen?', () => ihre(21)), du('Ich habe gedacht, du hast Angst vor ihm.'), MI('Hatte ich. Um dich.', () => ihre(19))]],
      ['„Was stand in dem Brief?“', () => [MI('Dein Name. Mehr schreibt er nie.', () => { ihre(23); K.phon(277, 4, .05); }), du('Und du hast mir nichts gesagt.', () => seine(24)), MI('Ich habe ihn verbrannt. Da kamen elf Paar Schuhe. Aus Moorbach.', () => { ihre(23); K.metall(null, .8); A.weh(.4); }), MI('Alle geputzt. Er wollte mir zeigen, dass er noch zählen kann.', () => ihre(19))]]];
    if (s.f.band === 1) offen.splice(2, 0, ['Ihr das rote Band geben', () => { s.f.band = 2; return [ged('Ich schiebe das rote Band durch den Spalt.', () => seine(27)), MI('Er hat es mir zurückgebracht. In jener Nacht.', () => ihre(22)), ged('Sie hält es fest wie ein Geländer.')]; }]);
    // Höchstens drei auf einmal, die nächste rückt nach
    const runde = () => { ihre(25); const l = offen.slice(0, 3); spaeter(.25, () => wahl('Mira', 'Zwischen den Brettern siehst du ihr Gesicht.', [...l.map(q => [q[0]]), ['„Genug.“', '', 'quiet']], k => { if (k >= l.length) return urteil(); const q = offen.splice(k, 1)[0]; szene(q[1](), offen.length ? runde : urteil); })); }; runde();
  }

  // ---------- 6: Was er damit macht ----------
  function urteil() {
    const s = S(), e = n.e, bernd = s.diener?.some(d => d.name === 'Bernd');
    szene([MI('Ich wollte es dir sagen. Jeden Abend.', () => ihre(23)), du('Und warum hast du es nicht getan?', () => seine(24)), MI('Du hast so ruhig geschlafen. Das wollte ich noch einen Abend länger haben.', () => ihre(20, { weich: .6 })), du('Zweitausendfünfhundert Abende, Mira.', () => seine(22)), MI('Ja. Es wurde jeden Abend schwerer.', () => ihre(20))], () => { haende(34); spaeter(.5, () => wahl('Mira', 'Zwischen euch ist nur noch ein Riegel.', [['„Komm nach Hause.“'], ['„Sag mir ihre Namen.“'], ['„Du bist frei. Von mir auch.“'], ['Schweigen und gehen', '', 'red']], k => {
      s.f.verz = 'abcd'[k]; s.f.mira = k < 3 ? 1 : 0; mk([8, 3, 4, -6][k]); if (k === 3) return gehen();
      szene([[du('Komm nach Hause.', () => seine(24)), MI('Das kannst du nicht wollen. Du bist meinetwegen tot.', () => ihre(22)), du('Ich weiß. Ich bin trotzdem hier.', () => seine(23)), MI('Und wenn er wieder klopft?', () => ihre(21)), du('Dann machen wir beide nicht auf.', () => seine(21))], [MI('Veit hat beim Rasieren gesungen. Immer falsch.', () => ihre(23)), MI('Lorenz hatte Angst vor Gänsen.'), MI('Bernd ließ mir jeden Abend eine Kerze brennen.', () => { ihre(20); K.leier(null, 3, .6); }), bernd ? du('Bernd räumt meinen Burghof auf.', () => seine(23)) : null].filter(Boolean), [du('Du bist frei. Von mir auch.', () => seine(24)), MI('Sag das nicht, wenn du es nicht so meinst.', () => ihre(22)), du('Ich meine es so. Du schuldest mir nichts.', () => seine(22)), MI('Frei. Wo fängt man da an?', () => ihre(20))]][k], oeffnen);
    })); });
  }

  // ---------- 7: Niemand hat Bitte gesagt ----------
  function oeffnen() {
    const e = n.e; T.zittern(0); e.fig.haende?.({ griffR: .9, griffL: .9 }); licht('warm', T.x - .75, 2.0, T.F - .95, 0xffa050, 13, 3.2); haende(30); K.stille(0); n.held = [T.x + .02, T.F + 1.05]; P.ry = Math.PI;
    folge([1.3, () => szene([ged('Niemand hat Bitte gesagt.', () => cam([T.x - .41, 1.90, T.z - .40], [T.x - .41, 1.40, T.z - .34], hoch() ? 40 : 46))], () => { T.riegel(1); folge([1.1, () => {
      // Er steht da, wo der andere stand: schwarz im Nebel, und kommt nicht weiter
      e.fig.hin = null; e.fig.haende?.({ griffR: 0, griffL: 0 }); da(T.x + .52, T.F - 1.05); e.ry = -.35; if (T.schein) T.schein.visible = false; T.auf(); T.wand.zu = .78; licht('kalt', T.x - .5, 2.6, T.F + 2.5, 0xb4c8dc, 40, 6); licht('warm', T.x + .1, 1.5, T.F - 1.6, 0xffa050, 6, 3); cam([T.x + .16, 1.50, T.F - 2.35], [T.x - .02, 1.30, T.F + .4], 40, { b: 1.12, atem: .003 }); }],
    [1.7, () => { n.zeig = { t: 0 }; const f = P.fig, q = () => [T.x + .16, misch(1.02, 1.36, glatt(n.zeig?.t || 0)), T.F + misch(.42, .14, glatt(n.zeig?.t || 0))]; f.haende?.({ griffR: -.5 }); f.hin = { R: { o: q, fi: [0, 1, -.1], ha: [0, -.1, -1], el: [.5, -.9, .3] } }; T.wand.hand = q; cam([T.x - .10, 1.50, T.F - .95], [T.x + .08, 1.43, T.F + .3], 43, { ich: 0 }); K.scheibe?.(0, T.q); K.phon(311, 2.6, .07); }],
    [1.6, () => szene([MI('Ich bitte dich nicht herein.', () => { const k = teil(e.fig, 4); cam([T.x - .30, 1.50, T.F + .10], () => teil(e.fig, 4, 0, -.02, 0), 30); W.sk.miene?.(e.fig, { schreck: 0, lider: 0 }); e.ry = -.5; }), MI('Ich komme heraus.', () => W.sk.miene?.(e.fig, { laecheln: .35 }))], heraus)]); })]);
  }
  // Ihr erster eigener Schritt seit 1612
  function heraus() {
    const e = n.e; P.fig.hin = null; P.fig.haende?.({ griffR: 0 }); T.wand.hand = null; n.held = [T.x - .02, T.F + 1.75]; e.x = T.x + .02; e.z = T.F - .95; e.ry = 0; cam([T.x + .62, 1.56, T.F + 2.85], [T.x + .04, 1.26, T.F], 36, { b: 1.2 }); licht('kalt', T.x + 1.5, 2.6, T.F + 1.6, 0xc4d4e4, 30, 6);
    folge([.4, () => { e.tempo = .75; e.ziel = [T.x + .02, T.F + .98]; }], [1.0, () => { T.fall(); K.stille(1); }], [2.0, () => { e.ziel = null; e.ry = 0; const s = S().f.verz; szene([ged(s === 'a' ? 'Sie lacht. Es klingt wie eine Tür, die lange klemmte.' : 'Kein Holz mehr dazwischen. Sie riecht nach Rauch.', () => { W.sk.miene?.(e.fig, { laecheln: .6 }); sie(26); })], ruf); }]);
  }
  const sie = (f = 24, o) => cam(() => [P.x - .34, 1.60, P.z - .10], () => teil(n.e.fig, 4, 0, -.02, 0), f, { b: 1.2, ...o }), er = (f = 24, o) => cam(() => [n.e.x + .36, 1.52, n.e.z + .06], () => teil(P.fig, 4, 0, -.03, 0), f, { b: 1.2, ...o });

  // ---------- 8: Er ruft sie. Und der Held bringt ihr ein Wort bei ----------
  function ruf() {
    const e = n.e; K.stille(0); K.leier(null, 11, .5, 1); A.zustand('bleich', .5, .8); W.sk.miene?.(e.fig, { laecheln: 0, schreck: .6 });
    folge([1.0, () => szene([MI('Er ruft. Meine Hände wissen es schon.', () => sie(24)), du('Dann geh nicht hin.', () => er(24)), MI('Das ist keine Frage von Wollen. Er sagt Bitte, und ich mache auf.', () => sie(21, { weich: .6 }))], () => { er(24); A.tat('„NEIN!“', () => { A.tat(); K.stich?.(.5); A.stich(1.2); A.blitz(1); K.macht(); A.ruettel(.5); A.zustand('bleich', 0, 3); W.sk.miene?.(P.fig, { zorn: .5, kiefer: .35 });
      szene([du('Nein.', () => er(20)), MI('Wie macht man das?', () => { W.sk.miene?.(P.fig, { zorn: 0, kiefer: 0 }); W.sk.miene?.(e.fig, { schreck: .2 }); sie(22); }), du('Man holt Luft. Dann ist es ganz kurz.', () => er(22)), MI('Und wenn er böse wird?', () => sie(21)), du('Dann hast du es richtig gesagt.', () => er(21))], fort); }); })]);
  }
  // Ihre Füße gehen rückwärts, zurück durch die Tür. Ihr Gesicht bleibt bei ihm
  function fort() {
    const e = n.e; n.held = [T.x - .24, T.F + 1.8]; P.ry = Math.PI; n.fort = { t: 0, z: e.z }; K.leier(null, 11, .4, 1); licht('kalt', T.x - .5, 2.6, T.F + .4, 0xb4c8dc, 22, 6); licht('warm', T.x - .3, 1.6, T.F - 1.5, 0xffa050, 12, 4); cam([T.x + .24, 1.56, T.F + 3.5], () => [T.x + .04, 1.28, T.F - .6], 32, { b: 1.2, atem: .006 });
    folge([1.6, () => szene([ged('Ihre Füße gehen. Ihr Mund übt ein Wort.')], () => folge([1.2, () => A.finster(1)], [.6, danach]))]);
  }
  // Ohne Verzeihen bleibt die Tür zu
  function gehen() {
    const e = n.e; W.sk.miene?.(e.fig, { lider: .5, schreck: 0 }); n.held = [T.x + .2, T.F + 1.7]; P.ry = 0; cam([T.x + 1.0, 1.50, T.F + 3.3], () => teil(P.fig, 4, 0, -.25, 0), 34, { b: 1.2 }); K.step?.(1, 'holz', P);
    folge([1.4, () => szene([ged('Hinter mir atmet jemand aus.'), MI('Ja. Das verstehe ich.', () => { T.zittern(.5); haende(32); })], () => { K.leier(null, 11, .5, 1); A.zustand('bleich', .4, 1); folge([1.4, () => { T.zittern(0); T.riegel(1); haende(26, { weich: .6 }); }], [1.2, () => szene([MI('Er ruft. Meine Hände wissen es schon.')], () => { K.creak(T.q); steht(34); licht('warm', 0, 0, 0, 0xffa050, 0, 3); if (KL().v.ke) KL().v.ke.int = 0; folge([1.4, () => A.finster(1)], [.6, danach]); })]); })]);
  }

  // ---------- 9: Danach ----------
  function danach() {
    const s = S(), d = s.f.verz === 'd', e = n.e; raeumen(); weg(e); T.offen(1); A.finster(0); K.stille(1); kamera();
    szene([KAS(d ? 'Ich habe hundert Jahre geschwiegen. Ich kann es nicht empfehlen.' : 'Du hast in der Gruft Nein gesagt. Darum gehorchst du ihm nicht.'), KAS('Aurel sitzt in Hohenfahl. Davor liegt die Moorwacht.'), KAS('Zwei Burgen. Dann stehen wir vor seiner Tür.')], () => { G.fest = false; auf(17); });
  }
  function raeumen() {
    const q = n; n = null; if (!q) return; q.sp?.weg(); const f = P.fig; f.hin = null; f.haende?.({ griffR: 0, griffL: 0 }); W.sk.miene?.(f, { zorn: 0, kiefer: 0 }); for (const w of q.waffen) w.visible = true; for (const k of ['kalt', 'warm']) if (q[k]) { q[k].int = 0; q[k].aus = 1; } A.lichtNeu(); A.zustand('bleich', 0, 2); G.ohneKasimir = false; G.scharf = 0; A.gestalt?.(); if (T) { T.wand.hand = null; if (KL().v.ke) { KL().v.ke.int = 0; KL().v.ke.g.visible = false; } }
  }

  function schritt(dt, t_) {
    t = t_; if (!n) return; if (n.gr !== O().gr) { raeumen(); return; } setz();
    if (n.kl) { n.kl.t += dt; n.kl.y += (1.32 - n.kl.y) * Math.min(1, dt * 3.4); if (n.kl.offen) n.kl.offen = Math.min(1, n.kl.offen + dt * 1.8); }
    if (n.zeig) n.zeig.t = Math.min(1, n.zeig.t + dt * 1.2);
    if (n.fort) { const q = n.fort, e = n.e; q.t += dt; e.ziel = null; e.blick = null; e.fest = 1; e.x = T.x + .02; e.ry = 0; e.z = q.z - q.t * .62; W.sk.miene?.(e.fig, { schreck: .35, kiefer: q.t > 1.4 ? .30 * Math.max(0, Math.sin(q.t * 3.1)) : 0 }); }
  }
  return { raum, stellen, treffen, schritt, get n() { return n; } };
};
