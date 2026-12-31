if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Der Angstregisseur: ein unsichtbarer Druck von 0 bis 100 entscheidet, was gerade passieren darf. Siehe PROMPT-ANGST.md, Kapitel 3.
// Vorzeichen (ZEICHEN) sind klein und ohne Text. Große Schrecken (GROSS) gibt es jeden nur ein einziges Mal, danach ist Ruhe.
// Hiebe (HIEB) sind plötzlich, kurz und kommen immer wieder, alle vier bis acht Minuten in der Dunkelheit. Manchmal verstummt nur alles, und der Hieb kommt erst, wenn man aufatmet.
// Nichts hiervon stört Kampf, Gespräch, Jagd oder Bauen, und nichts nimmt Leben oder Dinge weg.
// Stand in S.an: { z: { zeichen: wie oft }, g: { schreck: Tag }, ruhe: Sekunden bis zum nächsten großen, klein: bis zum nächsten kleinen, hieb: bis zum nächsten Hieb, hz: wie viele schon, hl: der letzte }
window.baueAngst = function (A, G, H) {
  const { THREE, W, K, P, cv, rnd, pick, clamp, denkt } = A, { ged, szene, kamera, spaeter, folge, fig, weg, teil } = H, { Bau, FM, ringe } = W.bauzeug, S = () => A.S, O = () => A.ort;
  const AN = () => S().an ||= { z: {}, g: {}, ruhe: 240, klein: 60 }, weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), hoch = () => innerHeight > innerWidth;
  const GROSS_PAUSE = 420, KLEIN = [90, 190], ERST = 90; // Sekunden: zwischen großen Schrecken, zwischen Vorzeichen, Schonzeit nach dem Laden
  let druck = 0, seit = 0, still = 0, nach = 0, laeuft = null, gross = null, raum = null, pfad = [], herzT = 0, ernstT = 0, dinge = [];

  // ---------- Darf gerade etwas geschehen? ----------
  const nachtOrt = () => { const o = O(); return o.aussen ? A.nacht() && !G.hell : o.id !== 'welt'; };
  const kampf = () => O().fe.some(e => e.hp > 0 && !e.tot && e.wach && weit(e, P) < 14) || O().boss && !O().boss.tot;
  const jagt = () => { const j = G.pirsch?.n?.e?.j; return !!j && (j.stufe > 0 || j.folgt); };
  const beschaeftigt = () => { const s = S(); return !s || s.mensch || s.q < 6 || G.fest || G.kam || A.sz || A.B?.schlacht || G.krieg?.n?.lager || jagt() || G.jagd?.n?.jagd || G.brut?.n?.jagd || G.verloren?.(O().rid); };

  // ---------- Wo ist was? ----------
  // Die Kamera steht bei P + (sin yaw, cos yaw). Dort sieht man nichts, dort wohnt der Schrecken
  const dort = (w, d) => ({ x: P.x + Math.sin(cv.yaw + w) * d, z: P.z + Math.cos(cv.yaw + w) * d }), hinten = d => dort(rnd(-.5, .5), d), vorn = d => dort(Math.PI + rnd(-.3, .3), d);
  const frei = q => O().begehbar(O().I(q.x), O().J(q.z)), winkel = q => Math.abs(A.wd(Math.atan2(q.x - P.x, q.z - P.z), cv.yaw + Math.PI)), sichtbar = q => O().blickFrei(P.x, P.z, q.x, q.z);
  const tueren = () => O().tu.filter(d => d.art === 'haus' && d.dreh != null), nahe = (l, a, b) => l.filter(q => weit(q, P) > a && weit(q, P) < b).sort((p, q) => weit(p, P) - weit(q, P))[0];

  // Eine angelehnte Tür: dahinter brennt Licht, sonst sieht man den Spalt nicht
  const warm = new THREE.MeshBasicMaterial({ color: 0xd8772a, fog: false }), blatt = new THREE.PlaneGeometry(1.30, 2.36);
  function anlehnen(d, weit_, tempo) { d.spalt = weit_; d.tempo = tempo; if (d.licht_) return; const m = d.licht_ = new THREE.Mesh(blatt, warm); m.position.set(d.x + d.dx * .07, 1.24, d.z + d.dz * .07); m.rotation.y = Math.atan2(-d.dx, -d.dz); O().gr.add(m); const l = d.lampe_ = O().lampe(d.x - d.dx * .5, 1.2, d.z - d.dz * .5, 0xffa04a, 9, 5); l.wichtig = 6; A.lichtNeu(); }
  function schliessen(d, tempo) { d.spalt = null; d.tempo = 0; d.tempoZu = tempo; const m = d.licht_, l = d.lampe_; d.licht_ = d.lampe_ = null; spaeter(Math.min(1.2, .35 / tempo), () => { m?.parent?.remove(m); if (l) { l.int = 0; l.aus = 1; A.lichtNeu(); } }); }

  // ---------- Vorzeichen ----------
  // Jedes gibt false zurück, wenn es hier nicht geht, sonst einen Schritt (dt) => fertig?, oder true, wenn es gleich vorbei ist
  const uhr = (sek, f, ende) => { let t = 0; return dt => { t += dt; f?.(t, dt); if (t < sek) return false; ende?.(); return true; }; };
  const ZEICHEN = {
    // Alles verstummt. Dann ein einziges Geräusch hinter einem
    stille: () => { K.stille(0); still = 4.5; spaeter(3.2, () => K.gelenk(hinten(4), 3)); return true; },
    // Man bleibt stehen. Etwas hinter einem braucht einen Schritt länger
    schritte: () => { let lief = 0; return dt => { if (P.v > 1.2) lief += dt; else if (lief > 1.6) { const q = hinten(3.2), art = O().aussen ? 'erde' : 'stein'; spaeter(.34, () => K.step(1.5, art, q)); spaeter(.92, () => K.step(1.1, art, q)); return true; } else if (P.v < .2) lief = 0; return false; }; },
    atem: () => { K.ohr(pick([-1, 1]), 1); return true; },
    fluestern: () => { K.whisper(hinten(2.2)); return true; },
    summen: () => { if (S().f.verz === 'a') return false; K.leier(vorn(15), 7, .35, 0); return true; },
    herz: () => { for (let i = 0; i < 6; i++) spaeter(i * 1.15, () => K.heart(.32 + i * .05)); return true; },
    // Kasimir sagt nichts. Sein Licht wird klein
    kasimir: () => { if (!S().f.kasimir || G.ohneKasimir) return false; K.gelenk(P, 2); return uhr(7, t => { G.kasStill = Math.min(1, t * 1.4) * Math.min(1, (7 - t) * .9); }, () => { G.kasStill = 0; }); },
    // Ein Fensterladen schlägt zweimal. Beim dritten Mal hält ihn jemand fest
    laden: () => { const d = O().aussen && nahe(tueren(), 3, 16); if (!d) return false; K.thud(d); spaeter(1.1, () => K.thud(d)); spaeter(2.2, () => K.knarren(d)); return true; },
    // Es klopft. Dreimal, höflich. Hinter dieser Wand ist nur Fels
    klopfen: () => { if (O().aussen) return false; const q = dort(pick([-1.6, 1.6]), 5); K.knock(3, q); return true; },
    // Ein Licht geht aus, immer das vor einem
    licht: () => { const l = W.lampen.filter(q => !q.aus && !q.kul && q.int > 3 && weit(q, P) > 3 && weit(q, P) < 14 && winkel(q) < .9).sort((a, b) => weit(a, P) - weit(b, P))[0]; if (!l) return false; l.aus = 1; K.hauch(l); A.lichtNeu(); const da = l; return uhr(5, null, () => { da.aus = 0; A.lichtNeu(); K.zisch?.(); }); },
    // Eine Tür geht einen Spalt weit auf. Geht man hin, geht sie zu
    tuer: () => { const d = O().aussen && nahe(tueren(), 4, 15); if (!d || !sichtbar({ x: d.x + d.dx * -1.5, z: d.z + d.dz * -1.5 })) return false; anlehnen(d, .30, .45); const zu = () => { schliessen(d, 9); K.thud(d); }; let t = 0; return dt => { t += dt; if (weit(d, P) < 3 || t > 16) { zu(); return true; } return false; }; },
    // Weit weg steht jemand. Sieht man richtig hin, war da nur ein Baum
    gestalt: () => { if (!O().aussen) return false; let q = null; for (let i = 0; i < 24 && !q; i++) { const w = Math.PI + pick([-1, 1]) * rnd(.35, .95), z = dort(w, rnd(11, 18)); if (frei(z) && sichtbar(z)) q = z; } if (!q) return false; const e = fig(S().q >= 18 ? 'bleiche' : 'fremder', 0, 0, { geist: 1 }); e.x = q.x; e.z = q.z; e.blick = P; e.ry = Math.atan2(P.x - q.x, P.z - q.z); O().stelle(e); let t = 0, sah = 0; const fort = () => { weg(e); return true; }; dinge.push(() => weg(e));
      return dt => { t += dt; if (winkel(e) < .22) sah += dt; if (sah > 1.1 || weit(e, P) < 7.5) { A.finster(1); K.stich(.22); spaeter(.13, () => { A.finster(0); }); return fort(); } if (t > 26 && winkel(e) > 1.2) return fort(); return t > 45 && fort(); }; },
    // Nasse Abdrücke auf dem eigenen Weg. Sie holen auf
    spur: () => { if (pfad.length < 14) return false; const g = new THREE.Group(); O().gr.add(g); const l = pfad.slice(-14, -1); let i = 0, T = 0, aus = 0; const fort = () => { g.parent?.remove(g); }; dinge.push(fort);
      return dt => { T -= dt; if (i < l.length && T < 0) { T = .52 - i * .016; const [x, z] = l[i], [nx, nz] = l[i + 1] || [P.x, P.z], ry = Math.atan2(nx - x, nz - z); g.add(abdruck(x, z, ry, i % 2 ? 1 : -1)); if (i > 4) K.step(.5 + i * .06, 'stein', { x, z }); i++; if (weit({ x, z }, P) < 1.0) i = l.length; return false; } if (i >= l.length) { aus += dt; if (aus > 14) { fort(); return true; } } return false; }; },
    // Ein Hut liegt da, wo man eben noch ging. Dreht man sich um, ist er fort
    hut: () => { if (S().q >= 18 || pfad.length < 12) return false; const [x, z] = pfad[pfad.length - 11]; if (weit({ x, z }, P) < 3.4) return false; const m = O().mesh(hutBau, x, 0, z); m.rotation.y = rnd(6); let sah = 0, t = 0; const fort = () => { m.parent?.remove(m); return true; }; dinge.push(fort); return dt => { t += dt; const w = winkel({ x, z }); if (w < .5) sah += dt; if (sah > .8 && w > 1.35) return fort(); return t > 60 && w > 1.35 && fort(); }; }
  };
  const hutBau = b => { b.k(1).add(ringe([[0, .24, .22, 0], [.018, .245, .225, 0], [.03, .16, .15, 0]], 26), 0x0c0b10, 0, .01, 0).add(new THREE.CylinderGeometry(.135, .150, .30, 26), 0x0c0b10, 0, .17, 0).add(new THREE.CylinderGeometry(.153, .155, .05, 26), 0x6b0d18, 0, .055, 0); };
  const nassM = new THREE.MeshBasicMaterial({ color: 0x05080c, transparent: true, opacity: .72, depthWrite: false }), glanzM = new THREE.MeshBasicMaterial({ color: 0x54708f, transparent: true, opacity: .30, depthWrite: false }), kreis = new THREE.CircleGeometry(1, 14);
  function abdruck(x, z, ry, s) {
    const f = new THREE.Group(), o = (dx, dz, r, l) => { for (const [m, e, h] of [[nassM, 1.12, 0], [glanzM, .8, .003]]) { const c = new THREE.Mesh(kreis, m); c.rotation.x = -Math.PI / 2; c.position.set(dx, h, dz); c.scale.set(r * e, l * e, 1); c.renderOrder = 4; f.add(c); } };
    o(0, -.075, .036, .046); o(.006 * s, .045, .045, .058); for (let i = 0; i < 5; i++) o((-.036 + i * .018) * s, .118 - i * .008, .010 + (i ? 0 : .005), .012); f.position.set(x + Math.cos(ry) * s * .10, .036, z - Math.sin(ry) * s * .10); f.rotation.y = ry; return f;
  }

  // ---------- Hiebe ----------
  const wesen = () => S().q >= 18 || Math.random() < .6 ? 'bleiche' : 'fremder';
  function stellt(typ, q, ry) { const e = fig(typ, 0, 0, { geist: 1 }); e.x = q.x; e.z = q.z; e.ry = ry ?? Math.atan2(P.x - q.x, P.z - q.z); O().stelle(e); W.sk.grausig?.(e.fig, typ === 'fremder' ? { schwarz: .6, satt: .4 } : {}); W.sk.miene?.(e.fig, { schreck: 1, kiefer: 1, lider: 0 }); e.fig.maul?.(1); const l = e.schein = O().lampe(q.x, 1.7, q.z, 0xa9c4ea, 0, 4); l.wichtig = 9; dinge.push(() => fort_(e)); return e; }
  // Die verzerrten Köpfe sind eigene Kopien und müssen wieder aus dem Speicher
  function fort_(e) { if (e.weg_) return; e.weg_ = 1; e.schein.int = 0; e.schein.aus = 1; A.lichtNeu(); if (e.fig.grausig) for (const h of e.fig.modell.teile) if (h.morphTargetDictionary?.kiefer !== undefined) h.geometry.dispose(); weg(e); }
  const schein = (e, int) => { const d = weit(e, P) || 1; e.schein.x = e.x + (P.x - e.x) / d * .9 + .3; e.schein.z = e.z + (P.z - e.z) / d * .9; e.schein.int = int; };
  const linie = (a, b) => { const l = weit(a, b), m = Math.ceil(l / .6); for (let i = 0; i <= m; i++) if (!frei({ x: a.x + (b.x - a.x) * i / m, z: a.z + (b.z - a.z) * i / m })) return false; return true; }, knall = (v = 1) => { K.stich(v); K.traube(150, 1.1, .5 * v); A.ruettel(.6 * v); };
  const zuck = (e, sek = .12) => { A.finsterJetzt(1); fort_(e); spaeter(sek, () => A.finster(0)); };
  // Jeder Hieb gibt null zurück, wenn es hier nicht geht, sonst einen Schritt (dt) => fertig?
  const HIEB = {
    // Ein Lidschlag Dunkelheit. Danach steht es zwischen einem selbst und dem, der zusieht
    blitz: () => { const w = pick([-1, 1]), s = hoch() ? .30 : .55, v = frei(dort(w * s, 1.75)) ? w : -w, q = dort(v * s, 1.75); if (!frei(q)) return null; let e = null; A.finsterJetzt(1); K.hauch(P); return uhr(.95, t => { if (t > .2 && !e) { e = stellt('bleiche', q, cv.yaw - v * .10); e.schein.x = q.x + Math.sin(cv.yaw) * .8; e.schein.z = q.z + Math.cos(cv.yaw) * .8; e.schein.int = 9; A.lichtNeu(); A.finsterJetzt(0); knall(1); } }, () => zuck(e, .3)); },
    // Es steht mit dem Rücken zu einem. Sieht man es an, dreht es sich um und rennt
    rennt: () => { let q = null; for (const d of [13, 11, 9, 7]) for (let i = 0; i < 6 && !q; i++) { const z = dort(Math.PI + (S().f.kasimir ? 1 : pick([-1, 1])) /* rechts hängt Kasimirs Laterne im Bild */ * rnd(.07, hoch() ? .17 : .4), d); if (linie(z, P) && sichtbar(z)) q = z; } if (!q) return null; const e = stellt(wesen(), q, Math.atan2(q.x - P.x, q.z - P.z)), w = (Math.sin(cv.yaw - Math.atan2(P.x - q.x, P.z - q.z)) > 0 ? 1 : -1) * (hoch() ? .5 : .75); let t = 0, sah = 0, los = 0, T = 0;
      return dt => { t += dt; if (winkel(e) < (hoch() ? .24 : .5)) sah += dt; if (!los) { if (sah > 1.5 || weit(e, P) < 5) { los = .001; K.gelenk(e, 6); } else if (t > 14) { fort_(e); return true; } return false; } los += dt; e.ry += clamp(wd_(Math.atan2(P.x - e.x, P.z - e.z), e.ry), -dt * 9, dt * 9); if (los < .55) return false; const zx = P.x + Math.cos(cv.yaw) * w, zz = P.z - Math.sin(cv.yaw) * w, d = Math.hypot(zx - e.x, zz - e.z) || 1, v = 8.6; e.v = v; e.x += (zx - e.x) / d * v * dt; e.z += (zz - e.z) / d * v * dt; schein(e, 10); if ((T -= dt) < 0) { T = .17; K.step(1.8, O().aussen ? 'erde' : 'stein', e); } if (d < 1.45) { knall(1); A.weh(.5); zuck(e, .45); return true; } if (los > 4) { fort_(e); return true; } return false; }; },
    // Etwas läuft dicht vor einem vorbei
    quer: () => { const w = pick([-1, 1]), a = dort(Math.PI - w * .8, 4.2), b = dort(Math.PI + w * .8, 4.2); if (!linie(a, b)) return null; const e = stellt(wesen(), a, Math.atan2(b.x - a.x, b.z - a.z)); e.schein.x = (a.x + P.x) / 2; e.schein.z = (a.z + P.z) / 2; e.schein.int = 14; A.lichtNeu(); knall(.75); return uhr(.62, (t, dt) => { e.v = 9; const k = Math.min(1, t / .6); e.x = a.x + (b.x - a.x) * k; e.z = a.z + (b.z - a.z) * k; }, () => { zuck(e, .1); K.step(1.4, O().aussen ? 'erde' : 'stein', b); }); },
    // Alle Türen und Läden schlagen zugleich zu
    schlag: () => { const l = O().tu.filter(d => weit(d, P) < 16); if (!l.length) return null; const q = l.sort((a, b) => weit(a, P) - weit(b, P))[0]; K.thud(q); K.metall(null, .7); K.stich(.8); A.ruettel(.5); A.finsterJetzt(.8); spaeter(.4, () => A.finster(0)); spaeter(1.6, () => K.whisper(P)); return () => true; },
    // Das Gesicht selbst. Selten, sonst verliert es seine Kraft
    gesicht: () => { if ((AN().hz || 0) % 4 !== 3) return null; A.schreck(S().q >= 18 ? 'mira' : 'bleich', null, true, { roll: rnd(-.3, .3), dauer: .8 }); return () => true; }
  };
  const wd_ = A.wd;
  // Erst wird es still. Beim vierten Teil der Male geschieht dann nichts, und der Hieb kommt kurz danach
  function ausholen(k) { const a = AN(); let t = 0, f = null; const leer = !k && Math.random() < .25 && !a.leer; a.leer = leer ? 1 : 0; K.stille(0); still = 99; const dauer = rnd(2.4, 4.6);
    return dt => { t += dt; if (f) { if (!f(dt)) return false; still = 0; K.stille(1); a.hz = (a.hz || 0) + 1; a.hieb = rnd(200, 400); druck = Math.max(0, druck - 18); nach = 7; a.klein = Math.max(a.klein, 40); a.ruhe = Math.max(a.ruhe, 60); return true; }
      if (t < dauer) return false; if (leer) { still = 0; K.stille(1); a.hieb = rnd(14, 34); return true; } const l = k ? [k] : Object.keys(HIEB).filter(q => q !== a.hl).sort((p, q) => (q === 'gesicht') - (p === 'gesicht') || Math.random() - .5); for (const q of l) if (f = HIEB[q]()) { a.hl = q; return false; } still = 0; K.stille(1); a.hieb = 25; return true; }; }

  // ---------- Große Schrecken ----------
  const vorbei = k => { const a = AN(); a.g[k] = S().tag || 1; ruhig(); };
  // Nach jedem großen Schreck: lange nichts. Auch die festen Schrecken der Geschichte melden sich hier (A.schreck)
  function ruhig() { if (!S()) return; const a = AN(); a.ruhe = GROSS_PAUSE; a.klein = Math.max(a.klein, 110); druck = 20; nach = 20; ernstT = Math.max(ernstT, 60); laeuft = null; }
  const GROSS = {
    // Miras Lied im Wald. Man geht ihm nach. Beim elften Ton ist es über einem
    toene: {
      geht: () => O().rid === 'wald' && O().id === 'welt' && S().q >= 9,
      los() {
        let ort = null, k = 0, T = 0, t = 0, warte = 0; const TOENE = [4, 4, 3];
        const weiter = () => { let q = null; for (let i = 0; i < 40 && !q; i++) { const z = dort(Math.PI + rnd(-.9, .9), rnd(9, 13)); if (frei(z)) q = z; } ort = q; T = .4; return !!q; };
        if (!weiter()) return null; K.stille(0); still = 99;
        return dt => { t += dt; if (beschaeftigt() || kampf()) { K.stille(1); still = 0; return 'ab'; } if (warte) return false; if ((T -= dt) < 0) { T = 6.5; K.leier(ort, TOENE[k], .55, 0); }
          if (weit(ort, P) < 3.2) { if (++k < 3 && weiter()) return false; warte = 1; oben(); return 'da'; } if (t > 75) { K.stille(1); still = 0; K.leier(hinten(2.5), 1, .8, 0); return 'ab'; } return false; };
      }
    },
    // Rabenfurt bei Nacht: Alle Türen stehen einen Spalt offen. Schließt sich eine, schließen sich alle
    tueren: {
      geht: () => O().rid === 'dorf' && S().q >= 9 && tueren().length > 4 && !(G.fahndung?.n?.jagd > 0) && !O().npcs.some(e => e.p && !e.stumm && weit(e, P) < 9),
      los() {
        const l = tueren(); for (const d of l) anlehnen(d, .28, .30); K.stille(0); still = 99; let t = 0; const zu = d => schliessen(d, 14);
        return dt => { t += dt; if (beschaeftigt() || kampf()) { l.forEach(zu); K.stille(1); still = 0; return 'ab'; } const d = l.find(q => weit(q, P) < 3.4); if (!d && t < 50) return false; if (!d) { l.forEach(zu); K.stille(1); still = 0; return 'ab'; }
          schliessen(d, .5); K.creak(d); const rest = l.filter(q => q !== d);
          spaeter(2.6, () => { for (const q of rest) { zu(q); K.thud(q); } K.thud(P); K.metall(null, .6); A.stich(1.1); A.ruettel(.45); A.finster(1); spaeter(.5, () => A.finster(.35)); });
          spaeter(6.4, () => K.knock(3, d)); spaeter(10.5, () => { A.finster(0); K.stille(1); still = 0; }); return 'da'; };
      }
    }
  };
  function oben() {
    // Stille, ein Tropfen, und dann von da, wo niemand hinsieht
    K.stille(0); spaeter(1.6, () => K.tropf(P)); spaeter(2.5, () => { K.tropf(P); denkt('Es tropft. Es regnet nicht.', 1.7); });
    spaeter(4.6, () => { G.fest = true; A.stickAus?.(); A.schreck('mira', null, true, { roll: Math.PI, weg: () => { K.stille(0); const g = new THREE.Group(); O().gr.add(g); const a = P.ry; for (const s of [-1, 1]) g.add(abdruck(P.x + Math.sin(a) * .62, P.z + Math.cos(a) * .62, a + Math.PI, s)); g.position.y = .07; dinge.push(() => g.parent?.remove(g));
      kamera({ p: () => [P.x + Math.sin(a) * 1.75 + Math.cos(a) * .35, 1.25, P.z + Math.cos(a) * 1.75 - Math.sin(a) * .35], z: () => [P.x + Math.sin(a) * .42, .10, P.z + Math.cos(a) * .42], f: hoch() ? 44 : 40, atem: .02 }); spaeter(1.0, () => denkt('Nackte Füße. Sie stehen genau vor meinen.', 2.6)); spaeter(4.4, () => { kamera(); G.fest = false; cv.neu = 1; }); spaeter(16, () => { K.stille(1); still = 0; }); } }); });
  }

  // ---------- Das Schlüsselloch: Der Spieler sieht selbst hindurch ----------
  const loch = document.createElement('div'); loch.id = 'loch'; loch.hidden = true; loch.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="lochR" cx="50%" cy="50%" r="40%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".94"/></radialGradient></defs><circle cx="50" cy="50" r="42" fill="url(#lochR)"/><path fill="#020202" fill-rule="evenodd" d="M-200-200H300V300H-200ZM50 24a19 19 0 0 0-10.400 34.900L34 84h32l-5.600-25.100A19 19 0 0 0 50 24z"/></svg>';
  document.body.insertBefore(loch, document.getElementById('shade')); const TIEF = -40;
  function schluesselloch(st) {
    const o = O(), bx = P.x, bz = P.z, zurueck = [P.x, P.z, P.ry]; G.fest = true; A.stickAus?.(); K.stille(0); ernstT = 90; G.ernst = true;  st.weg = 1; const teile = [], y = TIEF, da = m => { teile.push(m); return m; };
    // Ein schwarzer Kasten tief unter der Welt, darin ein Tisch, eine Kerze und jemand, der schläft
    const kasten = da(new THREE.Mesh(new THREE.BoxGeometry(9, 7, 11), new THREE.MeshBasicMaterial({ color: 0x010101, side: THREE.BackSide, fog: false }))); kasten.position.set(bx, y + 2, bz); o.gr.add(kasten);
    da(o.mesh(b => { b.k(3).box(0x3a2818, 0, .74, 0, 1.3, .06, .8).box(0x2c1e12, -.55, .37, .3, .07, .74, .07).box(0x2c1e12, .55, .37, .3, .07, .74, .07).box(0x2c1e12, -.55, .37, -.3, .07, .74, .07).box(0x2c1e12, .55, .37, -.3, .07, .74, .07).box(0x1c140d, 0, -.02, 0, 6, .04, 6).box(0x241a11, 0, 1.4, -2.2, 6, 2.9, .1); b.k(6).add(new THREE.CylinderGeometry(.022, .026, .16, 14), 0xd8c9a4, .30, .85, .12); }, bx, y, bz)); const fl = da(o.glut(bx + .30, y + .97, bz + .12, 0xffb050, .55, .95)), l = o.lampe(bx + .30, y + 1.15, bz + .25, 0xffa04a, 16, 6); l.wichtig = 12;
    const e = fig('w', 0, 0, { i: 3, geist: 1 }); e.x = bx + .02; e.z = bz - .62; e.y = y; e.ry = 0; o.stelle(e); e.fig.spiel('sitzen', { neu: 1 }); W.sk.miene(e.fig, { lider: 1 });
    const maus = da(o.mesh(b => b.k(5).add(new THREE.SphereGeometry(.05, 12, 8), 0x2a2420, 0, .03, 0, 0, 0, 0, .7, .6, 1.3).add(new THREE.SphereGeometry(.028, 10, 8), 0x2a2420, 0, .03, .07), bx - .6, y + .77, bz + .2)); maus.visible = false; let mT = -1;
    n.loch = dt => { e.fig.neig = .55 + Math.sin(performance.now() * .0012) * .03; if (mT >= 0) { mT += dt; maus.position.x = bx - .6 + mT * 1.6; maus.rotation.y = Math.PI / 2; maus.visible = mT < .75; } if (l.int > 3) l.int = 16 + Math.sin(performance.now() * .011) * 1.2; };
    P.fig.spiel('hand', { neu: 1 }); K.knarren(P); loch.hidden = false; const blick = q => { kamera({ p: () => [bx + .10, y + 1.42, bz + 2.05], z: () => [bx + .08, y + .92, bz - .3], f: hoch() ? 37 : 40, atem: .006, scharf: true, ...q }); }; blick(); G.pWeg = 1; A.lichtNeu(); let auge = null;
    const ende = () => { n.loch = null; loch.hidden = true; G.pWeg = 0; for (const m of teile) m.parent?.remove(m); weg(e); weg(auge); l.int = 0; l.aus = 1; A.lichtNeu(); };
    folge([1.2, () => K.atem(.5)], [1.7, () => K.atem(.45)], [1.0, () => { mT = 0; K.kratzen({ x: P.x + 1, z: P.z }); }], [1.9, () => K.atem(.4)], [2.4, () => { K.hauch(P); l.int = 0; l.aus = 1; fl.visible = false; A.lichtNeu(); }],
      // Jetzt ist es dunkel. Dass das Dunkel ganz nah ist, merkt man erst, als es die Augen aufmacht
      [1.5, () => { weg(e); auge = fig('bleiche', 0, 0, { geist: 1 }); auge.x = bx; auge.z = bz + .6; auge.y = y; auge.ry = 0; o.stelle(auge); W.sk.miene(auge.fig, { lider: 1 }); l.x = bx + .16; l.y = y + 1.72; l.z = bz + 1.15; l.int = 1.1; l.aus = 0; l.wichtig = 12; l.range = 3; fl.visible = false; A.lichtNeu(); kamera({ p: () => { const k = teil(auge.fig, 4, 0, 0, 0); return [k[0] + .034, k[1] + .034, k[2] + .36]; }, z: () => { const k = teil(auge.fig, 4, 0, 0, 0); return [k[0] + .034, k[1] + .030, k[2]]; }, f: hoch() ? 20 : 15, atem: .001, scharf: true }); }],
      [1.9, () => { l.int = 2.1; W.sk.miene(auge.fig, { lider: 0, schreck: .8 }); K.stich(1); K.traube(140, 6, .3); A.ruettel(.12); }], [.75, () => W.sk.miene(auge.fig, { lider: 1 })], [.12, () => W.sk.miene(auge.fig, { lider: 0, schreck: 1 })],
      [.55, () => { A.finsterJetzt(1); K.thud(P); ende(); [P.x, P.z, P.ry] = zurueck; P.fig.los(); kamera(); cv.neu = 1; P.vx = -Math.sin(P.ry) * 5; P.vz = -Math.cos(P.ry) * 5; A.finster(0); }], [1.3, () => K.knock(3, { x: zurueck[0] + Math.sin(zurueck[2]), z: zurueck[1] + Math.cos(zurueck[2]) })],
      [1.8, () => { G.fest = false; vorbei('loch'); denkt('Von innen. Dreimal. Sehr höflich.', 3); }], [9, () => K.stille(1)]);
  }
  const n = { loch: null };

  // ---------- Der Sarg: Einmal ist man darin nicht allein ----------
  // burg.js fragt vor dem Schlafen. true heißt: Der Regisseur übernimmt und ruft weiter()
  function sarg(weiter) {
    const s = S(), a = AN(); if (a.g.sarg || s.q < 12 || a.ruhe > 0) return false; G.fest = true; A.schwarz(9.6); K.stille(0); vorbei('sarg'); nach = 40;
    folge([1.9, () => K.atem(.5)], [2.3, () => K.ohr(-1, 1)], [2.4, () => K.ohr(-1, 1)], [1.7, () => K.whisper({ x: P.x - .6, z: P.z })], [1.2, () => { K.stille(1); G.fest = false; weiter(); spaeter(3.4, () => denkt('Das Kissen neben mir ist eingedrückt.', 3.4)); }]); return true;
  }

  // ---------- Schritt ----------
  function wechsel() { raum = O().rid + O().id; laeuft = null; gross = null; pfad = []; for (const f of dinge) try { f(); } catch (e) { } dinge = []; if (still > 0) { still = 0; K.stille(1); } G.kasStill = 0;
    if (O().rid === 'dorf' && O().id === 'welt' && !AN().g.loch) { const d = O().tu.find(q => q.c === 'Г'); if (d) { const st = G.stelle(0, 0, 'Durch das Schlüsselloch sehen', q => schluesselloch(q), { rid: 'dorf', w: 1.9, wenn: () => A.nacht() && S().q >= 9 && G.lehre.frei('klopfen') && AN().ruhe <= 0 && !beschaeftigt() && !kampf() }); st.x = d.x - d.dx * .9; st.z = d.z - d.dz * .9; } } }
  function schritt(dt) {
    const s = S(); if (!s || !O()?.raum) return; n.loch?.(dt); const a = AN(); seit += dt; a.ruhe = Math.max(0, a.ruhe - dt); if (raum !== O().rid + O().id) wechsel();
    a.hieb ??= 170; if (nachtOrt() && !beschaeftigt()) a.hieb -= dt;
    const letzte = pfad[pfad.length - 1]; if (!letzte || Math.hypot(letzte[0] - P.x, letzte[1] - P.z) > .62) { pfad.push([P.x, P.z]); if (pfad.length > 40) pfad.shift(); }
    ernstT = Math.max(0, ernstT - dt); G.ernst = ernstT > 0 || druck > 55 || !!gross; nach = Math.max(0, nach - dt);
    if (still > 0 && still < 90 && (still -= dt) <= 0) K.stille(1);
    if (beschaeftigt() || kampf()) { druck = Math.max(0, druck - dt * (A.sz ? 9 : 4)); if (!gross) { if (laeuft && (kampf() || A.sz)) return; laeuft?.(dt) && (laeuft = null); return; } }
    else {
      // Was hebt, was senkt: Dunkelheit und Alleinsein gegen Licht und Menschen
      const leute = O().npcs.some(e => e.p && !e.stumm && weit(e, P) < 8), hell = !nachtOrt(), lauert = O().fe.some(e => e.hp > 0 && !e.tot && !e.wach && weit(e, P) < 12);
      druck = clamp(druck + dt * (nach > 0 ? -1 : hell ? -2 : (leute ? -.6 : .42) + (lauert ? .5 : 0) + (s.blut < s.maxBlut * .25 ? .4 : 0) + (G.blutmond?.() ? .3 : 0)), 0, 100);
    }
    if (druck > 60 && (herzT -= dt) < 0) { herzT = 2.4 - (druck - 60) * .03; K.heart(.12 + (druck - 60) * .006); }
    if (gross) { const r = gross.f(dt); if (r === 'da') { vorbei(gross.k); gross = null; } else if (r === 'ab') { gross = null; a.ruhe = Math.max(a.ruhe, 150); druck = 35; } return; }
    if (laeuft) { if (laeuft(dt) || (n.zt += dt) > 70) laeuft = null; return; }
    if (beschaeftigt() || kampf() || nach > 0 || seit < ERST) return;
    if (druck > 62 && a.ruhe <= 0) { a.ruhe = 80; if (Math.random() < .2) { druck = 40; return; } const l = Object.keys(GROSS).filter(k => !a.g[k] && GROSS[k].geht()); if (l.length && starte(pick(l))) return; a.ruhe = 45; }
    if (a.hieb <= 0 && druck > 16 && nachtOrt()) { n.zt = 0; laeuft = ausholen(); return; }
    if (druck > 18 && (a.klein -= dt) <= 0) { if (!nachtOrt()) { a.klein = 30; return; } const l = Object.keys(ZEICHEN).filter(k => k !== a.zl && (a.z[k] || 0) < 6).sort((p, q) => (a.z[p] || 0) - (a.z[q] || 0) || Math.random() - .5); a.klein = 25; for (const k of l.slice(0, 7)) if (zeichen(k)) break; }
  }
  function zeichen(k) { const r = ZEICHEN[k](); if (!r) return false; const a = AN(); a.z[k] = (a.z[k] || 0) + 1; a.zl = k; a.klein = rnd(...KLEIN); druck = Math.min(100, druck + 8); n.zt = 0; laeuft = typeof r === 'function' ? r : null; return true; }
  function starte(k) { const f = GROSS[k].los(); if (!f) return false; gross = { k, f }; return true; }
  return { hieb: k => { n.zt = 0; laeuft = ausholen(k); }, HIEB, schritt, zeichen, starte, ruhig, sarg, schluesselloch, oben, abdruck, ZEICHEN, GROSS, hutBau, get druck() { return druck; }, set druck(v) { druck = v; }, get laeuft() { return !!laeuft; }, get gross() { return gross?.k; }, n, AN, warum: () => ({ fest: G.fest, kam: !!G.kam, sz: !!A.sz, schl: !!A.B?.schlacht, lager: !!G.krieg?.n?.lager, jagt: jagt(), jagd: !!G.jagd?.n?.jagd, brut: !!G.brut?.n?.jagd, verl: !!G.verloren?.(O().rid), kampf: !!kampf(), hell: !nachtOrt() }), ernst: sek => { ernstT = Math.max(ernstT, sek); }, seitJetzt: v => { seit = v; } };
};
