if(window.FIGURFASSUNG!=='?v=39'&&location.search!=='?neu=39')location.replace(location.pathname+'?neu=39');
// Nähe: Man kann jeden Erwachsenen in Rabenfurt umwerben. Sieben Stufen, eine je Tag: Blick, Wort, Geschenk, Spaziergang, Geheimnis, Einladung, Vertrauen.
// Jeder will selbst etwas. Die Absichten sind bei jedem Spiel anders verteilt, und nur der Puls (puls.js) und kleine Lügen verraten sie.
// Stand in S.wb: abs (Absicht je Name), p je Person { st, ver, tag, ton, spur, glaubt, hat (Ausreden), geheim, treff: { tag, was }, aus }, gef (Gefährte), tanz, gerissen, eifer.
window.baueWerben = function (A, G, H) {
  const { szene, ged, du, KAS, kamera, spaeter, folge, wahl, mk, teil, frei_, geladen, fundBlatt } = H, { THREE, W, K, P, cv, pick, clamp, sag, kasimir, sofort: erz } = A, L = G.leben, FA = G.fahndung, S = () => A.S, O = () => A.ort, T = window.TEXTE, PU = window.bauePuls(A), X = window.WERBETEXTE;
  const n = { gang: null, tanz: null, tisch: null, blick: null, lauf: null, warten: [], e: null }, pos = (i, j) => [O().X(i), O().Zz(j)], weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), hoch = () => innerHeight > innerWidth, imDorf = () => O().id === 'welt' && O().rid === 'dorf';
  const FEST = ['barbara', 'veit', 'korbinian', 'adelheid', 'rupert'], ART = ['liebt', 'verkauft', 'jagt', 'will', 'flieht'], PAAR = { konrad: 'hanne', hanne: 'konrad' };
  const WB = () => { const w = S().wb ||= {}; if (!w.abs) { const l = [...ART]; w.abs = {}; for (const k of FEST) w.abs[k] = l.splice(Math.random() * l.length | 0, 1)[0]; } w.p ??= {}; w.gef ??= ''; w.tanz ??= 0; w.gerissen ??= 0; w.eifer ??= 0; w.mira ??= 0; w.post ??= []; return w; };
  const darf = k => !!k && (FEST.includes(k) || k in PAAR || k.startsWith('neu')) && L.lebt(k), offen = () => L.offen() && G.lehre.frei('naehe');
  const absicht = k => { const w = WB(); return k in PAAR ? 'gebunden' : w.abs[k] ||= pick(ART); };
  const Q = k => { const q = WB().p[k] ||= {}; q.st ??= 0; q.ver ??= 0; q.tag ??= -1; q.ton ??= 0; q.spur ??= 0; q.glaubt ??= 0; q.hat ??= {}; q.geheim ??= ''; q.treff ??= null; q.aus ??= ''; return q; };
  const frau = k => L.frau(k), er = k => frau(k) ? 'sie' : 'er', Er = k => frau(k) ? 'Sie' : 'Er', ihr = k => frau(k) ? 'ihr' : 'ihm', ihre = k => frau(k) ? 'ihre' : 'seine', name = k => L.name(k), nam = k => name(k).split(' ').at(-1), pw = k => X.P[k] || X.P.neu;
  const haus = k => k.startsWith('neu') ? 'krug' : T.leute[k].haus, tuer = k => ({ konrad: 'Б', hanne: 'Б', barbara: 'Г', adelheid: 'З' })[k] || 'Ж', J = e => (t, f) => ({ w: e.n, an: e, t, f });
  const mag = (q, x) => { q.ver = clamp(q.ver + x, 0, 100); }, merkt = k => { const m = L.merk(k); m.gunst = Q(k).ver; };
  const herzton = (e, x) => W.sk?.miene?.(e.fig, x);

  // ---------- Bild: das Gesicht des anderen, oben der Puls ----------
  function gesicht(e, o = {}) {
    const a = o.a ?? Math.atan2(P.x - e.x, P.z - e.z), d = o.d || 1.12, w = o.fest ? a + (o.w || 0) : frei_(e.x, e.z, a, o.w ?? .32, d, 1.5); let p = null;
    kamera({ p: () => { p = teil(e.fig, 4, 0, 0, 0); return [p[0] + Math.sin(w) * d, p[1] + (o.h ?? .03), p[2] + Math.cos(w) * d]; }, z: () => { p = teil(e.fig, 4, 0, 0, 0); return [p[0], p[1] - (hoch() ? .2 : .05), p[2]]; }, f: o.f || (hoch() ? 42 : 32), atem: .006, weich: o.weich ?? 5, ich: 1 }); takt();
  }
  // Wer dicht am Kamin steht, hätte im Großbild ein weißes Gesicht. So lange werden nahe Lampen gedämpft
  function dimme(e) { heller(); W.kulisse.nah = new THREE.Vector3(e.x, 1.55, e.z); cv.neu = 1; n.licht = W.lampen.filter(l => l.int > 0 && l !== e.lampe && l !== n.tisch?.l).map(l => [l, l.int, Math.hypot(l.x - e.x, l.y - 1.5, l.z - e.z)]).filter(q => q[2] < 2); for (const [l, i, d] of n.licht) l.int = i * Math.max(.12, (d / 2) ** 2); }
  function heller() { if (W.kulisse) W.kulisse.nah = null; for (const [l, i] of n.licht || []) l.int = i; n.licht = null; }
  function takt() { const k = G.kam; if (!k || k.puls) return; const f = (cam, dt) => { k(cam, dt); PU.schritt(dt); }; f.puls = 1; G.kam = f; }
  function anfang(e, art = 'ruhe') { G.fest = true; sag('', .01); dimme(e); A.stickAus(); G.ohneKasimir = true; n.e = e; e.ziel = null; e.blick = P; P.ry = Math.atan2(e.x - P.x, e.z - P.z); if (!e.gesetzt) e.ry = P.ry + Math.PI; K.stille(0); gesicht(e, { weich: 0, w: e.lampe ? -.42 : .32 }); PU.an(art); }
  function ende(f) { const e = n.e; PU.aus(); glasWeg(); heller(); kamera(); G.fest = false; G.ohneKasimir = false; K.stille(1); if (e) { e.blick = null; herzton(e, { laecheln: 0, schreck: 0, zorn: 0 }); e.fig.los?.(); } n.e = null; A.speichern(); f?.(); }
  const sagt = (e, t, art, laecheln) => { if (art) PU.an(art); if (laecheln != null) herzton(e, { laecheln }); return J(e)(t); };

  // ---------- Kasimir erklärt den Faden, ein einziges Mal ----------
  const lehre = f => { const s = S(); if (s.f.puls1) return f(); s.f.puls1 = 1; PU.an('freude'); szene([KAS('Hörst du das? Schnell und rund. Da freut sich einer.')], () => { PU.an('angst'); szene([KAS('Schnell und dünn. Da will einer weg.')], () => { PU.an('luege'); szene([KAS('Und wenn ein Schlag fehlt, war es gelogen. Bei mir fehlen alle.')], () => { PU.an('ruhe'); f(); }); }); }); };

  // ---------- Eine Runde: Satz, Puls, Antwort ----------
  // n näher kommen, r Raum lassen, f fragen, s schweigen. Was richtig ist, entscheidet der Puls, nicht der Satz
  const WERT = { freude: { n: 2, s: 1, f: 0, r: -1 }, angst: { r: 2, s: 1, f: -1, n: -2 }, trauer: { s: 2, f: 1, n: 0, r: -2 }, luege: { f: 1, s: 1, n: 0, r: 0 } };
  function runde(e, k, satz, art, weiter) {
    const q = Q(k), p = pw(k); PU.an(art); szene([J(e)(satz[0])], () => wahl(e.n, `„${satz[0]}“`, satz[1].map(o => [o[1]]), i => {
      const zu = satz[1][i][0], w = WERT[art][zu]; if (art === 'luege') {
        const ab = X.ABS[absicht(k)]; if (zu === 'f') { q.spur++; mag(q, -2); PU.an('angst'); K.whisper(e); return szene([J(e)(pick(X.ERTAPPT)), ged(ab.spur[Math.min(q.spur - 1, ab.spur.length - 1)].replaceAll('{Er}', Er(k)).replaceAll('{er}', er(k)))], () => weiter(1)); }
        if (zu === 's') { mag(q, 2); return szene([ged('Ein Schlag hat gefehlt. Ich sage nichts.')], () => weiter(1)); } q.glaubt++; mag(q, 5); PU.an('freude'); return szene([sagt(e, pick(p.gut), null, .5)], () => weiter(1));
      }
      if (w > 0) { mag(q, 3 + w * 3); PU.an('freude'); return szene([sagt(e, pick(p.gut), null, .55)], () => weiter(w)); } if (w === 0) { PU.an('ruhe'); return szene([J(e)(pick(X.NAJA))], () => weiter(0)); }
      q.ton++; mag(q, -5); PU.an(art === 'angst' ? 'angst' : 'kalt'); K.falsch?.(); szene([sagt(e, pick(p.schlecht), null, 0)], () => weiter(w));
    }));
  }
  const mische = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const luege = (k, i = 0) => { const l = X.ABS[absicht(k)].luegen; return l[i % l.length]; }, antworten = s => [s[0], mische(s[1])];
  function rauf(k, x = 6) { const q = Q(k), s = S(); q.st++; q.tag = s.tag; q.ton = 0; mag(q, x); merkt(k); }
  function patzer(e, k, t) { const q = Q(k); q.tag = S().tag; q.ton = 0; q.miss = (q.miss || 0) + 1; mag(q, -6); merkt(k); if (q.miss > 2 && q.st > 2) return bruch(k, e, 'kalt'); szene([J(e)(t || pick(pw(k).schlecht))], () => ende(() => sag('Morgen vielleicht.', 2.4))); }
  const treffen = (k, was) => { const q = Q(k), s = S(); q.treff = { tag: s.phase === 'nacht' ? s.tag + 1 : s.tag, was }; };

  // ---------- 1. Blick ----------
  // Halten, solange das Herz schneller wird. Loslassen, bevor es dünn wird
  const el = document.getElementById('blick');
  function blick(e, k) {
    anfang(e, 'ruhe'); const q = Q(k), auf = 1.5 + Math.random() * 1.2, zu = auf + 2.3; lehre(() => { gesicht(e, { w: .12, d: 1.3 }); n.blick = { t: 0, an: 0, auf, zu, e, k }; el.hidden = false; el.querySelector('p').textContent = S().f.wb1 ? 'Halte den Blick. Sieh weg, bevor es zu viel wird.' : 'Leg den Finger auf das Bild und halte den Blick. Lass los, bevor es zu viel wird.'; });
    const b = () => n.blick; el.onpointerdown = ev => { ev.preventDefault(); if (b() && !b().aus) b().an = 1; }; el.onpointerup = el.onpointercancel = ev => { ev.preventDefault(); if (b()?.an) blickWeg(); };
  }
  el.oncontextmenu = ev => ev.preventDefault();
  for (const art of ['keydown', 'keyup']) addEventListener(art, ev => { const b = n.blick; if (!b || b.aus || ev.repeat || ![' ', 'e', 'E', 'Enter'].includes(ev.key)) return; ev.preventDefault(); if (art === 'keydown') b.an = 1; else if (b.an) blickWeg(); });
  function blickSchritt(dt) { const b = n.blick; if (!b || b.aus) return; if (!b.an) { b.w = (b.w || 0) + dt; if (b.w > 14) blickWeg(); return; } b.t += dt; el.style.setProperty('--b', clamp(b.t / b.zu, 0, 1)); PU.an(b.t < b.auf ? 'ruhe' : b.t < b.zu ? 'freude' : 'angst'); herzton(b.e, { laecheln: b.t > b.auf && b.t < b.zu ? .4 : 0, schreck: b.t > b.zu ? .5 : 0 }); if (b.t > b.zu + 1.7) blickWeg(); }
  function blickWeg() {
    const b = n.blick; if (!b || b.aus) return; b.aus = 1; el.hidden = true; el.style.setProperty('--b', 0); n.blick = null; const { e, k } = b, q = Q(k); if (b.t < b.auf) { q.kurz = (q.kurz || 0) + 1; return szene([ged(b.t < .3 ? `${Er(k)} hat es nicht bemerkt.` : 'Zu kurz. Das macht jeder.')], () => { if (q.kurz > 2) { q.kurz = 0; q.tag = S().tag; } ende(); }); }
    if (b.t > b.zu) { PU.an('angst'); q.tag = S().tag; mag(q, -3); return szene([J(e)(pick(X.STARRT)), ged(`${Er(k)} zählt die Schritte bis zur Tür.`)], () => ende()); } PU.an('freude'); rauf(k, 8); szene([ged(pw(k).blick)], () => ende(() => { if (!S().f.wb1) { S().f.wb1 = 1; spaeter(.8, () => kasimir(`Du blinzelst nur noch, wenn jemand hinsieht. Hast du das gemerkt?`)); } }));
  }

  // ---------- 2. Wort ----------
  function wort(e, k) {
    anfang(e); lehre(() => { const p = pw(k), l = mische(p.satz).slice(0, 2), q = Q(k); let g = 0; const art = s => pick(s[2]);
      runde(e, k, antworten(l[0]), art(l[0]), a => { g += a; gesicht(e, { w: -.3 }); runde(e, k, antworten(luege(k, 0)), 'luege', b => { g += b; gesicht(e, { w: .15, d: .98 }); runde(e, k, antworten(l[1]), art(l[1]), c => { g += c; if (q.ton >= 2 || g < 2) return patzer(e, k); rauf(k); szene([J(e)(p.bis)], () => ende(() => sag(`${Er(k)} wartet auf ein Zeichen. Morgen.`, 3))); }); }); });
    });
  }

  // ---------- 3. Geschenk ----------
  function geschenk(e, k) {
    const s = S(), q = Q(k), w = L.wesen(k), weiss = L.merk(k).wunsch, ab = absicht(k); s.muenzen ??= 0; anfang(e); szene([J(e)(pw(k).leer)], () => wahl('Was gibst du?', weiss ? `Du hast gehört, was ${er(k)} sich wünscht: ${w.wunsch}` : `Was ${er(k)} sich wünscht, erzählt ${er(k)} nur, wenn niemand zuhört.`, [['Etwas, das dazu passt', weiss ? '10 Münzen' : 'Du kennst den Wunsch nicht. Belausche ' + (frau(k) ? 'sie' : 'ihn') + ' nachts auf der Straße.', '', !weiss || s.muenzen < 10], ['Etwas Teures', '25 Münzen', '', s.muenzen < 25], ['Blumen', 'Vom Friedhof. Sie sind frisch.'], ['Nichts', 'Nur den Rest des Abends.', 'quiet']], i => {
      const gut = (x, art, l) => { PU.an(art); rauf(k, x); treffen(k, 'gang'); szene([...l, J(e)(X.ORT.gang)], () => ende(() => sag(`${nam(k)} wartet ${s.phase === 'nacht' ? 'morgen Nacht' : 'heute Nacht'} am Brunnen.`, 4))); };
      if (i === 0) { s.muenzen -= 10; K.fund?.(); return gut(16, 'freude', [ged('Ich lege es hin und sage nichts dazu.'), sagt(e, X.PASST, null, .7)]); } if (i === 1) { s.muenzen -= 25; K.fund?.(); const gier = ab === 'verkauft'; if (gier) q.spur++; return gut(gier ? 14 : 4, gier ? 'freude' : 'angst', [J(e)(gier ? 'Was hat das gekostet? Nur so.' : 'Das ist zu viel. Wer hat das vorher getragen?'), ...gier ? [ged('Ein Fingernagel kratzt über das Metall. Es ist echt.')] : []]); }
      if (i === 2) { if (Math.random() < .5) { q.tag = s.tag; mag(q, -4); PU.an('angst'); return szene([J(e)('Da hängt eine Schleife dran.'), J(e)('„Ruhe in Frieden.“')], () => ende(() => kasimir('Sag nicht, wo sie lagen. Sie riechen ohnehin schon danach.'))); } return gut(5, 'ruhe', [J(e)('Um diese Jahreszeit? Wo wachsen die?')]); }
      if (ab === 'liebt') { q.spur++; return gut(12, 'freude', [sagt(e, 'Das reicht. Setz dich.', null, .6)]); } PU.an('kalt'); q.tag = s.tag; szene([J(e)(pick(X.NAJA)), ged('Der Faden wird flach.')], () => ende());
    }));
  }

  // ---------- Verabredungen im Dorf ----------
  const ORT = { gang: [10, 10.6], geheim: [20.4, 7.6] };
  function platz(i, j) { const o = O(); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [2, 0], [0, 2]]) if (o.begehbar(Math.round(i + a), Math.round(j + b))) return [Math.round(i + a), Math.round(j + b)]; return [i, j]; }
  const heute = k => { const q = WB().p[k], t = q?.treff; return !!t && !q.aus && t.tag === S().tag && S().phase === 'nacht' && L.lebt(k); };
  function person(k, x, z, o = {}) { const neu = k.startsWith('neu'), d = L.daten(k); return O().person((o.licht ? '!' : '') + (neu ? d.sex : T.leute[k].typ || k), neu ? d.i : 0, x, z, { p: k, n: name(k), fest: 1, fest_: 1, wb: 1, r: .32, ...(neu ? { l: d } : {}), ...o }); }
  function warten() {
    for (const k in WB().p) if (heute(k)) { const t = Q(k).treff; let x, z, ry = 0; if (ORT[t.was]) [x, z] = pos(...platz(...ORT[t.was])); else { [x, z] = L.platz(tuer(k)); } const e = person(k, x, z, { licht: 1, ry }); e.treff = t.was; e.lampe = O().lampe(x, 1.7, z, 0xffa858, 10, 7); n.warten.push(e); } A.lichtNeu();
    const w = n.warten; if (w.length > 1 && !WB().verglichen) { const [a, b] = w; [b.x, b.z] = [a.x + 1, a.z]; b.lampe.x = b.x; a.ver = b.ver = 1; }
  }
  { const a = G.wo; G.wo = k => { const g = a?.(k); if (g !== undefined || !S()?.wb || !offen()) return g; if (heute(k)) return null; if (tanzNacht() && S().phase === 'nacht' && TANZT[k]) return ['krug', ...TANZT[k]]; return g; }; }
  const trifft = k => !!S()?.wb && (heute(k) || tanzNacht() && !!TANZT[k]);

  // ---------- 4. Spaziergang ----------
  // Man geht wirklich. Der andere geht nebenher und sieht hin: Wasser, Atem, Kirche, Hand
  function gang(e, k) {
    anfang(e, 'freude'); e.lampe && (e.lampe.folgt = 1); szene([J(e)(pw(k).gang)], () => { const q = Q(k); q.treff = null; q.tag = S().tag; PU.aus(); kamera(); G.fest = false; n.e = null; e.blick = null; K.stille(1); n.gang = { e, k, t: 0, ev: [], ruhe: 0, x: P.x, z: P.z }; sag('Geh ein Stück. ' + Er(k) + ' geht neben dir.', 3.4); });
  }
  const BRUNNEN = (() => { const m = window.KARTEN.welt.raeume.dorf.m, j = m.findIndex(r => r.includes('U')); return [m[j].indexOf('U'), j]; })();
  const UMSTAND = { wasser: g => g.t > 4 && Math.hypot(P.x - pos(...BRUNNEN)[0], P.z - pos(...BRUNNEN)[1]) < 4.2, kirche: g => Math.hypot(P.x - pos(23, 6)[0], P.z - pos(23, 6)[1]) < 6, hand: g => g.t > 12, atem: g => g.t > 30, pfuetze: g => g.t > 48 };
  function gangSchritt(dt) {
    const g = n.gang, e = g.e; if (!O().npcs.includes(e) || !imDorf() || e.liegt || !L.lebt(g.k)) { n.gang = null; return; } if (A.sz || G.fest || A.modus !== 'spiel') return; g.t += dt; g.ruhe += dt; if (e.lampe) { e.lampe.x = e.x; e.lampe.z = e.z; e.lampe.m?.position.set(e.x, 1.7, e.z); }
    if (FA.n.jagd > 0) { n.gang = null; mag(Q(g.k), -4); e.tempo = 3.6; const [x, z] = L.platz(tuer(g.k)); e.pf = L.pfad(e.x, e.z, x, z); e.treff = ''; n.lauf = e; erz(`${e.n}: „Wer sind die? Was wollen die von dir?“`, 2.6); treffen(g.k, 'gang'); return; }
    const a = P.ry + 1.35, zx = P.x + Math.sin(a) * .95, zz = P.z + Math.cos(a) * .95, d = Math.hypot(zx - e.x, zz - e.z); if (d > .45) { e.tempo = d > 3 ? 4.2 : d > 1.2 ? 2.7 : 1.5; const nah = O().begehbar(O().I(zx), O().J(zz)); e.ziel = nah ? [zx, zz] : [P.x, P.z]; if (!nah && d < 1.3) e.ziel = null; e.blick = null; } else { e.ziel = null; e.blick = { x: e.x + Math.sin(P.ry) * 4 + (P.x - e.x) * .6, z: e.z + Math.cos(P.ry) * 4 + (P.z - e.z) * .6 }; }
    if (!g.red && g.t > 3.5) { g.red = 1; erz(`${e.n}: „${pick(X.WEG)}“`, 3); } if (g.ruhe < 7 || weit(e, P) > 3) return; const w = Object.keys(UMSTAND).find(u => !g.ev.includes(u) && UMSTAND[u](g)); if (w) { g.ruhe = 0; g.ev.push(w); return umstand(e, g.k, w); } if (g.ev.length > 2 || g.t > 95) { n.gang = null; abschied(e, g.k); }
  }
  // Was das Wasser und der Spiegel zeigen: Die Kamera steht im Spiegelbild und sieht zurück. Der Held fehlt darin wirklich
  const glas = document.getElementById('glas'), glasWeg = () => { glas.hidden = true; glas.className = ''; };
  function imWasser(e, brunnen) {
    if (brunnen) { const [x, z] = pos(...BRUNNEN); for (const [i, j] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) if (O().begehbar(BRUNNEN[0] + i, BRUNNEN[1] + j)) { e.x = x + i * 1.95 - j * .35; e.z = z + j * 1.95 - i * .35; P.x = x + i * 2 + j * .75; P.z = z + j * 2 + i * .75; break; } e.ry = Math.atan2(x - e.x, z - e.z); P.ry = Math.atan2(x - P.x, z - P.z); }
    const ry = e.ry, d = brunnen ? 1.05 : 1.25, y = brunnen ? 1.12 : .12, s = hoch() ? -.26 : -.2; e.blick = null; kamera({ p: () => [e.x + Math.sin(ry) * d, y, e.z + Math.cos(ry) * d], z: () => { const h = teil(e.fig, 4, 0, 0, 0); return [h[0] + Math.cos(ry) * s, h[1] - .12, h[2] - Math.sin(ry) * s]; }, f: hoch() ? 56 : 44, atem: .014, ich: 1 }); takt(); glas.className = 'wasser'; glas.hidden = false;
  }
  function imSpiegel() { const t = n.tisch; kamera({ p: () => [t.x + .62, 1.62, t.z + 2.15], z: () => [t.x + .09, hoch() ? 1.0 : 1.04, t.z - .3], f: hoch() ? 47 : 33, atem: .006, ich: 1 }); takt(); glas.className = 'spiegel'; glas.hidden = false; }
  // Eine Ausrede muss man sich merken. Der andere tut es
  function frageAusrede(e, k, was, frage, weiter) {
    const q = Q(k), l = mische(Object.entries(X.AUSREDE)); PU.an('ruhe'); szene([J(e)(frage)], () => wahl(e.n, `„${frage}“`, l.map(([, t]) => [t[0]]), i => { const z = l[i][0], oft = Object.values(q.hat).filter(h => h === z).length; q.hat[was] = z; if (oft > 1) { mag(q, -4); PU.an('kalt'); return szene([J(e)(`Schon wieder ${X.AUSREDE[z][2]}?`)], weiter); } mag(q, 2); PU.an(oft ? 'ruhe' : 'freude'); szene([J(e)(X.AUSREDE[z][1])], weiter); }));
  }
  function umstand(e, k, w) {
    const q = Q(k), ab = absicht(k), weiter = () => { ende(); G.ohneKasimir = true; }; e.ziel = null; anfang(e);
    if (w === 'wasser' || w === 'pfuetze') { imWasser(e, w === 'wasser'); PU.an('freude'); return szene([ged(w === 'wasser' ? 'Im Brunnen steht der Mond. Daneben ein Gesicht.' : 'Vor uns liegt eine Pfütze. Darin steht ein Mensch.'), ged('Es müssten zwei sein.')], () => wahl('Das Wasser', `${nam(k)} beugt sich vor.`, [['Einen Kiesel hineinwerfen', 'Das Bild zerbricht.'], ['„Sieh nach oben. Der Mond ist dort größer.“'], [`${frau(k) ? 'Sie' : 'Ihn'} hinsehen lassen`, 'Vielleicht fällt es nicht auf.']], i => {
      if (i === 0) glas.classList.add('wurf'); else { glasWeg(); e.blick = P; gesicht(e, { weich: 0 }); }
      if (i === 0) { K.tropf?.(P); mag(q, 3); return szene([J(e)('Was hast du dir gewünscht?'), du('Zeit.')], weiter); } if (i === 1) { const gut = ab === 'liebt' || ab === 'flieht' || ab === 'gebunden'; PU.an(gut ? 'freude' : 'ruhe'); mag(q, gut ? 5 : 1); return szene([J(e)(gut ? 'Du siehst gar nicht den Mond an.' : 'Ja. Rund. Und jetzt?')], weiter); }
      if (ab === 'will') { q.spur++; PU.an('freude'); return szene([J(e)('Nur ich. Wie hübsch.'), ged(`${Er(k)} sieht nicht erschrocken aus.`)], weiter); } if (ab === 'jagt') { q.spur++; PU.an('angst'); return szene([ged(`${Er(k)} nickt, als hätte ${er(k)} gewonnen.`)], weiter); } mag(q, -9); PU.an('angst'); szene([J(e)('Das Wasser ist schmutzig.'), J(e)('Ganz sicher ist es schmutzig.')], weiter);
    })); }
    if (w === 'kirche') { return frageAusrede(e, k, 'kirche', 'Kommst du kurz mit hinein? Nur eine Kerze.', weiter); } frageAusrede(e, k, w, w === 'hand' ? 'Deine Hand ist eiskalt. Warum?' : 'Man sieht deinen Atem nicht. Meinen schon.', weiter);
  }
  function abschied(e, k) { const q = Q(k); anfang(e, 'freude'); szene([J(e)(pw(k).tschau)], () => { rauf(k, 8); treffen(k, 'geheim'); ende(() => { heim(e, k); sag(`${nam(k)} will dir morgen Nacht etwas sagen. An der Kirchenmauer.`, 4.4); if (S().f.mira) WB().mira = 1; }); }); }
  function heim(e, k) { const [x, z] = L.platz(tuer(k)); e.tempo = 1.6; e.pf = L.pfad(e.x, e.z, x, z); e.treff = ''; n.lauf = e; }

  // ---------- 5. Geheimnis ----------
  function geheimnis(e, k) {
    const q = Q(k), ab = absicht(k); q.treff = null; anfang(e, 'angst'); szene([J(e)('Komm näher. Näher.')], hoeren);
    function hoeren() { gesicht(e, { d: .84, w: .5 }); K.whisper(e); szene([ged(L.wesen(k).geheim)], () => { PU.an('ruhe'); szene([J(e)('Jetzt du.')], () => runde(e, k, antworten(luege(k, 1)), 'luege', geben)); }); }
    function geben() {
      PU.an(['verkauft', 'jagt'].includes(ab) ? 'freude' : 'ruhe'); wahl('Dein Geheimnis', `${nam(k)} wartet. Der Faden auch.`, [['„Ich schlafe im Keller der Burg. Am Tag.“', 'Das ist wahr.'], ['„Ich habe seit einem Jahr nichts gegessen.“', 'Das ist wahr, aber klein.'], ['„Ich schlafe im alten Turm.“', 'Das ist gelogen.'], ['Nichts sagen', '', 'quiet']], i => {
        q.geheim = ['gross', 'klein', 'falsch', 'nichts'][i]; mag(q, [22, 12, 9, -12][i]); PU.an(i === 3 ? 'kalt' : ab === 'liebt' ? 'angst' : 'freude'); WB().post.push({ k, tag: S().tag + 1, was: 'geheim' }); rauf(k, 2); treffen(k, 'haus');
        szene([J(e)(X.GEHEIM[ab][i === 3 ? 1 : 0])], () => ende(() => { heim(e, k); sag(`Morgen Nacht steht ${ihre(k)} Tür offen.`, 4); }));
      });
    }
  }

  // ---------- 6. Einladung ----------
  // Der Tisch steht im echten Raum des Hauses. Alle anderen sind heute nicht da
  const STUBE = { konrad: [3, 3], naeherin: [3, 3], krug: [3, 4], schmiede: [3, 2] };
  function hinein(e, k, weiter) {
    G.fest = true; A.stickAus(); G.ohneKasimir = true; Q(k).treff = null; K.door?.(P); A.schwarz(1.4); spaeter(.7, () => { const h = haus(k); S().ein[h] = 1; O().starte('welt', h, [STUBE[h][0], STUBE[h][1] + 1, Math.PI]); G.fest = true; geladen(() => { for (const q of [...O().npcs]) O().persoenlich(q); const t = decken(k); weiter(t.e); }); });
  }
  function decken(k) {
    const h = haus(k), [x, z] = pos(...STUBE[h]), { cyl } = W.bauzeug; if (h === 'schmiede') O().mesh(b => { b.k(3).box(0x3a2415, 0, .8, 0, 1.3, .07, .8); for (const s of [-1, 1]) for (const r of [-1, 1]) b.box(0x2c1a10, s * .56, .4, r * .32, .08, .8, .08); }, x, 0, z);
    G.brut.stuhl(x, z - .92, 0); G.brut.stuhl(x, z + .92, Math.PI); const y = h === 'schmiede' ? .84 : .8; O().mesh(b => { b.k(0).add(cyl(.028, .034, 10), 0xe8dcc0, -.34, y + .1, -.3, 0, 0, 0, 1, .2, 1).k(8).add(cyl(.12, .07, 20), 0x6a5a40, -.02, y + .035, .26, 0, 0, 0, 1, .07, 1).k(0).add(cyl(.1, .1, 20), 0x7a3a20, -.02, y + .062, .26, 0, 0, 0, 1, .01, 1); }, x, 0, z);
    O().glut(x - .34, y + .25, z - .3, 0xffb050, .22, .95); const l = O().lampe(x + .34, y + .46, z + .12, 0xffb868, 11, 7); l.wichtig = 5; const e = person(k, x, z - .9, { ry: 0 }); e.gesetzt = 1; e.hoehe = .04; e.fig.spiel('sitzen', { neu: 1 }); P.x = x; P.z = z + .9; P.ry = Math.PI; cv.yaw = 0; P.fig.spiel('sitzen', { neu: 1 }); n.tisch = { gr: O().gr, x, z, y, e, l, k }; A.lichtNeu(); return n.tisch;
  }
  const HUT = ['korbinian', 'konrad', 'rupert'];
  const amTisch = (o = {}) => { const t = n.tisch; gesicht(t.e, { a: 0, w: o.w ?? .3, d: o.d || 1.18, h: HUT.includes(t.k) ? -.04 : .06, fest: 1, weich: 4, ...o }); };
  function tischAn(e, art) { G.fest = true; n.e = e; G.ohneKasimir = true; A.schwarz(0); K.stille(0); amTisch({ weich: 0 }); PU.an(art); }
  function hinaus(f) { G.fest = true; PU.aus(); glasWeg(); heller(); A.lid(1, 4); spaeter(.8, () => { const k = n.tisch?.k; P.fig.los?.(); n.tisch = null; kamera(); K.stille(1); O().starte('welt', 'dorf', tuer(k)); A.lid(0, 2); G.fest = false; G.ohneKasimir = false; n.e = null; A.speichern(); f?.(); }); }
  function einladung(e0, k) {
    anfang(e0, 'freude'); szene([J(e0)('Komm herein.')], () => hinein(e0, k, e => { tischAn(e, 'freude'); const q = Q(k), ab = absicht(k), merke = Object.keys(q.hat).filter(w => X.WAR[w]);
      const eins = () => szene([ged('Kein Siegel. Keine Wand. Nur eine Tür, die aufgeht.'), J(e)(pw(k).essen)], () => frageAusrede(e, k, 'suppe', 'Du rührst nichts an. Warum?', zwei));
      const zwei = () => { amTisch({ w: -.34 }); PU.an('freude'); szene([J(e)('Da hängt ein Spiegel. Rück ein Stück zur Seite.')], () => wahl('Der Spiegel', `${nam(k)} will wissen, wie ihr zusammen ausseht.`, [['Die Kerze ausblasen', 'Dann sieht niemand etwas.'], ['„Ich weiß, wie du aussiehst.“'], ['Hineinsehen lassen', '']], i => {
        if (i === 0) { K.hauch?.(P); n.tisch.l.int = 5; mag(q, 6); return szene([sagt(e, 'So geht es auch.', 'freude', .6)], () => { n.tisch && (n.tisch.l.int = 15); drei(); }); } if (i === 1) { mag(q, 4); return szene([sagt(e, 'Dann sag es.', 'freude', .5), du('Wie jemand, der gleich etwas fragt.')], drei); }
        q.gesehen = 1; imSpiegel(); if (ab === 'will') { q.spur++; mag(q, 8); return szene([sagt(e, 'Ein Stuhl. Eine Kerze. Und ich.', 'freude', .7), J(e)('Ich habe es mir schlimmer vorgestellt.')], drei); } mag(q, -8); szene([ged('Ein Stuhl ist besetzt. Einer ist leer.'), sagt(e, 'Der Spiegel ist alt.', 'angst', 0), ged(`${Er(k)} dreht ihn zur Wand.`)], drei); })); };
      const drei = () => { glasWeg(); amTisch({ w: .12, d: 1.02 }); if (!merke.length) return vier(1); const w = pick(merke), l = mische(Object.entries(X.AUSREDE)); PU.an('ruhe'); szene([J(e)(X.WAR[w])], () => wahl(e.n, `„${X.WAR[w]}“`, l.map(([, t]) => [t[0]]), i => { const ok = l[i][0] === q.hat[w]; if (ok) { mag(q, 8); return szene([sagt(e, 'Stimmt. Das hast du gesagt.', 'freude', .5)], () => vier(1)); } q.ton++; mag(q, -14); szene([sagt(e, `Neulich war es ${X.AUSREDE[q.hat[w]][2]}.`, 'kalt', 0)], () => vier(0)); })); };
      const vier = ok => { if (ab === 'gebunden') return partner(e, k); if (!ok && q.ver < 45) { q.miss = (q.miss || 0) + 1; q.tag = S().tag; treffen(k, 'haus'); return szene([J(e)('Es ist spät. Nimm deinen Mantel.')], () => hinaus(() => sag(`${Er(k)} lässt dich morgen noch einmal herein. Vielleicht.`, 3.4))); } rauf(k, 8); treffen(k, 'trau'); szene([J(e)(pw(k).nacht)], () => hinaus(() => sag(`Die Tür von ${nam(k)} steht dir jetzt offen. Auch morgen Nacht.`, 4))); };
      eins(); }));
  }

  // ---------- Wer verheiratet ist, hat jemanden, der früher nach Hause kommt ----------
  function partner(e, k) {
    const b = PAAR[k], q = Q(k); if (!L.lebt(b)) { rauf(k, 8); treffen(k, 'trau'); return szene([J(e)(pw(k).nacht)], () => hinaus()); } PU.an('angst'); K.knock(3, P); A.ruettel(.2); szene([J(e)(b === 'konrad' ? 'Das ist Konrad. Er kommt nie vor zwölf.' : 'Das ist Hanne. Sie hat den Schlüssel.')], () => wahl('Der Schlüssel dreht sich', 'Drei Schritte bis zur Tür. Zwei bis zum Fenster.', [['Zu Nebel werden', '8 Blut', '', S().blut < 8], ['Unter den Tisch', 'Man sieht dort alles. Nur keine Gesichter.'], ['Sitzen bleiben', '', 'rot']], i => {
      const x = n.tisch.x, z = n.tisch.z, p = person(b, x, z + 1.9, { ry: Math.PI }); p.blick = e; if (i === 0) { A.blut(-8); K.husch?.(P); P.nebel = 1.2; mag(q, 6); rauf(k, 4); treffen(k, 'trau'); return szene([{ w: name(b), an: p, t: 'Warum stehen hier zwei Teller?' }, J(e)('Ich habe Hunger.')], () => hinaus(() => { P.nebel = 0; })); }
      if (i === 1) { P.fig.los?.(); P.z = z; P.py = -.3; kamera({ p: () => [x + .1, .34, z + .25], z: () => [x, .28, z + 2], f: hoch() ? 52 : 38, atem: .008 }); takt(); PU.an('angst'); K.stille(0); folge([.8, () => { K.step(1, 'holz', p); p.ziel = [x + .35, z + 1.15]; }], [2.2, () => { K.creak(p); szene([{ w: name(b), an: P, t: 'Zwei Teller.' }, { w: e.n, an: P, t: 'Einer ist für morgen.' }], () => { if (Math.random() < .5 + q.ver / 250) { P.py = 0; rauf(k, 8); treffen(k, 'trau'); return szene([ged('Die Stiefel gehen ins Bett. Einer nach dem anderen.')], () => hinaus()); } szene([{ w: name(b), an: P, t: 'Und wem gehört der dritte Schuh?' }], () => { P.py = 0; erwischt(k, b, p); }); }); }]); return; }
      amTisch({ w: .5, d: 1.5 }); szene([{ w: name(b), an: p, t: 'Das ist mein Stuhl.' }], () => erwischt(k, b, p)); }));
  }
  function erwischt(k, b, p) {
    const q = Q(k), w = WB(), s = S(); PU.aus(); P.fig.los?.(); K.stich?.(.6); A.ruettel(.3); kamera({ p: () => { const h = teil(p.fig, 4); return [h[0] + .5, h[1] - .1, h[2] - 1.25]; }, z: () => { const h = teil(p.fig, 4); return [h[0], h[1] - (hoch() ? .3 : .08), h[2]]; }, f: hoch() ? 44 : 34, atem: .01 }); herzton(p, { zorn: .8 }); szene([{ w: name(b), an: p, t: 'Ich kenne jeden Weg in diesem Dorf.' }, { w: name(b), an: p, t: 'Du nicht.' }], () => wahl(name(b), `${b === 'konrad' ? 'Er' : 'Sie'} nimmt die Laterne vom Haken.`, [['„Vergiss, dass ich hier war.“', '12 Blut', '', s.blut < 12], [`„Es ist meine Schuld. Nicht ${ihre(k)}.“`, `Du siehst ${frau(k) ? 'sie' : 'ihn'} so nicht wieder.`], ['Gehen', '', 'rot']], i => {
      if (i === 0) { A.blut(-12); K.sog?.(.8); w.vergass = s.tag; rauf(k, 0); treffen(k, 'trau'); return szene([ged(`${b === 'konrad' ? 'Seine' : 'Ihre'} Augen werden glatt wie Wasser.`), { w: name(b), an: p, t: 'Ich wollte nur schlafen gehen.' }], () => hinaus()); }
      if (i === 1) { q.aus = 'bruch'; q.st = 0; mk(4); setzeStimme(k, 'trauer'); setzeStimme(b, 'zorn'); return szene([{ w: name(b), an: p, t: 'Dann geh. Und nimm deinen Teller mit.' }], () => hinaus()); } w.eifer = b; w.eiferBis = s.tag + 6; w.eiferUm = k; q.aus = 'verboten'; szene([{ w: name(b), an: p, t: 'Lauf nur. Ich habe Zeit.' }], () => hinaus(() => { FA.steige(null, 1); sag(`${name(b)} sucht dich jetzt. Jede Nacht.`, 4); })); }));
  }
  const setzeStimme = (k, st) => { const d = L.daten(k); if (d) G.stimmen?.setze?.(d, st); };

  // ---------- 7. Vertrauen ----------
  // Mit geschlossenen Augen sieht man nur noch den Faden. Was danach geschieht, hängt von der Absicht ab
  function vertrauen(e0, k) {
    anfang(e0, 'freude'); szene([J(e0)('Ich habe das Licht brennen lassen.')], () => hinein(e0, k, e => { const q = Q(k), ab = absicht(k); tischAn(e, ab === 'liebt' || ab === 'gebunden' ? 'freude' : 'angst'); szene([ged(pw(k).stille), J(e)('Mach die Augen zu.')], () => wahl('Die Augen schließen?', q.spur ? `Du erinnerst dich: ${X.ABS[ab].wink}` : 'Der Faden ist schnell. Schnell kann vieles heißen.', [['Die Augen schließen', 'Vertrauen.'], ['Die Hand festhalten', 'Etwas stimmt nicht.'], ['„Ich bin tot. Seit einem Jahr.“', 'Die Wahrheit.']], i => SCHLUSS[ab](e, k, i))); }));
  }
  const dunkel = (art, f) => { PU.an(art, 1.2); A.lid(1, 5); K.stille(0); spaeter(2.6, f); }, hell = () => A.lid(0, 3);
  // Endgültig: aus sagt, was aus den beiden geworden ist
  function fest(k, aus, x = 0) { const q = Q(k); q.aus = aus; q.treff = null; q.tag = S().tag; if (aus === 'liebt') { q.st = 7; WB().gef = k; WB().neid = 1; for (const d of G.brut?.vam?.() || []) G.brut.treu(d, -3); } mag(q, x); merkt(k); }
  const raus = t => hinaus(() => t && sag(t, 4));
  function trink(e, k, f) { A.lid(1, 4); K.bite?.(e); K.sog?.(1); A.rot?.(.6); A.blut(45); spaeter(1.6, f); }
  // Eine silberne Nadel, zwischen Gesicht und Kamera
  function nadel(e) { const [x, y, z] = teil(e.fig, 4, 0, 0, 0), { cyl } = W.bauzeug, gr = O().mesh(b => b.k(8).add(cyl(.0004, .0036, 8), 0x9aa3b0, 0, .12, 0, 0, 0, 0, 1, .24, 1).add(cyl(.0085, .0085, 12), 0x7d8794, 0, -.004, 0, 0, 0, 0, 1, .014, 1), x + .1, y - .13, z + .34); gr.rotation?.set(.75, 0, .5); }
  const SCHLUSS = {
    liebt(e, k, i) {
      const q = Q(k), paar = (l, x) => { fest(k, 'liebt', x); mk(6); G.stimmen?.schenke?.('liebe', 1); szene(l, () => trink(e, k, () => raus(`${nam(k)} gibt dir freiwillig. Kein Blut im Tal ist stärker.`)), {}); };
      if (i === 1) { PU.an('kalt'); mag(q, -25); q.miss = 0; treffen(k, 'trau'); q.treff.tag = S().tag + 2; return szene([ged(`In ${ihre(k)}r Hand liegt ein Schlüssel.`), sagt(e, 'Das war der Schlüssel. Für dich.', null, 0)], () => raus('Übermorgen brennt dort vielleicht wieder Licht.')); }
      if (i === 2) return paar([sagt(e, 'Ich weiß. Du hast nie geblinzelt.', 'freude', .7), ged(`${Er(k)} knöpft den Kragen auf.`)], 40); dunkel('freude', () => szene([ged('Etwas Warmes liegt an meinem Mund. Ein Handgelenk.')], () => { hell(); szene([sagt(e, 'Nimm. Ich habe es mir gut überlegt.', null, .6)], () => { fest(k, 'liebt', 30); mk(6); G.stimmen?.schenke?.('liebe', 1); trink(e, k, () => raus(`${nam(k)} gibt dir freiwillig. Kein Blut im Tal ist stärker.`)); }); }));
    },
    jagt(e, k, i) {
      const q = Q(k), s = S(), stich = () => { WB().gerissen++; fest(k, 'feind', -100); L.merk(k).weiss.push({ n: s.tag, was: 'gesicht' }); hell(); PU.aus(); herzton(e, { zorn: 1, kiefer: .2 }); amTisch({ d: .74, w: .1, h: .02, weich: 0 }); nadel(e); K.stich?.(1); K.klinge?.(e); A.blitz(.9); A.ruettel(.7); A.rot?.(1); A.schmerz(26, e, true); PU.aus(); spaeter(1.1, () => szene([J(e)('Drei Wochen habe ich gelächelt.'), J(e)('Das war das Schwerste.')], () => { const f = FA.FA(); f.stufe = Math.max(f.stufe, Math.min(4, FA.deckel())); f.tag = s.tag; f.bild = 1; raus('Eine silberne Nadel. Draußen warten Laternen.'); spaeter(2.2, () => { FA.n.jagd = 8; K.horn?.(); }); })); };
      if (i === 0) return dunkel('angst', stich); if (i === 2 && q.ver < 60) return szene([sagt(e, 'Das weiß ich. Seit dem ersten Abend.', 'angst', 0)], stich); if (i === 2) { fest(k, 'schont', 5); FA.senke(2); mk(4); return szene([sagt(e, 'Das weiß ich. Seit dem ersten Abend.', 'angst', 0), ged('Eine silberne Nadel rollt über den Tisch. Zu mir.'), J(e)('Geh. Bevor ich es mir anders überlege.')], () => raus(`${nam(k)} hat dich gehen lassen. Und sagt den anderen nichts.`)); }
      K.klirr?.(e); PU.an('angst'); szene([ged('Zwischen den Fingern: eine Nadel. Silber.'), J(e)('Du hättest die Augen schließen sollen.')], () => wahl(nam(k), 'Das Herz rast. Die Hand zittert nicht.', [['Loslassen', `${Er(k)} wird es nicht verstehen.`], ['„Vergiss mich.“', '8 Blut', '', s.blut < 8], ['Trinken', '', 'rot']], j => {
        if (j === 0) { fest(k, 'schont'); mk(5); return szene([J(e)('Warum?'), du('Du hast gut getanzt.')], () => raus()); } if (j === 1) { A.blut(-8); q.st = 0; q.ver = 0; q.spur = 0; q.hat = {}; q.treff = null; return szene([ged('Die Nadel fällt. Niemand bückt sich danach.'), J(e)('Kennen wir uns?')], () => raus()); } fest(k, 'bruch', -60); L.daten(k).schwach = 3; setzeStimme(k, 'zorn'); A.verdacht(5); trink(e, k, () => raus('Es schmeckt nach Weihrauch und Wut.'));
      }));
    },
    verkauft(e, k, i) {
      const q = Q(k), s = S(), w = WB(); s.muenzen ??= 0; if (i === 0) return dunkel('luege', () => { const m = Math.ceil(s.muenzen * .6); s.muenzen -= m; w.gerissen++; fest(k, 'dieb', -60); w.fort = { ...w.fort, [k]: s.tag + 4 }; O().persoenlich(e); e.fig.weg?.(); PU.aus(); n.e = null; kamera({ p: () => [n.tisch.x, 1.5, n.tisch.z + .7], z: () => [n.tisch.x, 1.05, n.tisch.z - .9], f: hoch() ? 50 : 38, atem: .006 }); K.door?.(P); hell(); szene([ged('Der Stuhl ist leer.'), ged('Meine Taschen auch.')], () => fundBlatt('Quittung', `<p>Erhalten: ${m ? `${m} Münzen und ` : ''}ein schöner Abend.</p><p>Beides war den Preis wert.</p>`, () => raus())); });
      if (i === 2) { w.gerissen++; fest(k, 'dieb', -40); w.post.push({ k, tag: s.tag + 1, was: 'tot' }); return szene([sagt(e, 'Warte. Den letzten Satz noch einmal. Wort für Wort.', 'freude', .8), ged('Unter dem Tisch kratzt ein Bleistift.')], () => raus()); }
      PU.an('angst'); szene([ged('Die Hand steckt in meiner Tasche.'), J(e)('Ich suche mein Taschentuch.')], () => wahl(nam(k), 'Wer verkauft, verkauft auch an dich.', [['„Verkauf ihnen, was ich dir sage.“', '20 Münzen', '', s.muenzen < 20], ['Loslassen', ''], ['Trinken', '', 'rot']], j => { if (j === 0) { s.muenzen -= 20; fest(k, 'doppel', 10); K.fund?.(); return szene([sagt(e, 'Gegen Aufpreis auch mit Rechtschreibung.', 'freude', .7)], () => raus('Ab morgen steht im Boten, was dir nützt.')); } if (j === 1) { fest(k, 'bruch', -20); return szene([J(e)('Schade. Es war fast echt.')], () => raus()); } fest(k, 'bruch', -60); L.daten(k).schwach = 3; setzeStimme(k, 'zorn'); A.verdacht(5); trink(e, k, () => raus('Es schmeckt nach Kupfer.')); }));
    },
    will(e, k, i) {
      const q = Q(k), s = S(), bitte = l => szene([...l, J(e)('Mach mich so.')], () => wahl('Was sagst du?', `${nam(k)} hat den Kragen schon geöffnet.`, [['„Ja.“', 'Verwandeln: 30 Blut, 1 Seele', '', s.blut < 30 || s.seelen < 1 || !s.f.wandel || k in PAAR], ['„Noch nicht.“', `${Er(k)} fragt wieder.`], ['„Nein.“', '', 'rot']], j => {
        if (j === 0) { mag(q, 20); treffen(k, 'trau'); PU.aus(); P.fig.los?.(); e.fig.los?.(); e.hoehe = 0; e.gesetzt = 0; kamera(); G.fest = false; G.ohneKasimir = false; n.tisch = null; n.e = null; e.x += 1; P.x = e.x; P.z = e.z + 1; return A.wandeln(e); } if (j === 1) { mag(q, -4); treffen(k, 'trau'); q.treff.tag = s.tag + 3; return szene([J(e)('Ich werde nicht jünger. Das ist ja das Problem.')], () => raus()); }
        fest(k, 'bruch', -50); setzeStimme(k, 'zorn'); WB().post.push({ k, tag: s.tag + 1, was: 'tot' }); szene([sagt(e, 'Dann erzähle ich es eben jemandem, der Nein nicht mag.', 'kalt', 0)], () => raus()); }));
      if (i === 1) { PU.an('angst'); return bitte([ged(`In ${ihre(k)}r Hand liegt ein Messer. Der Schnitt ist schon da.`), J(e)('Es ist für dich.')]); } if (i === 2) return bitte([sagt(e, 'Endlich sagst du es.', 'freude', .7)]); dunkel('freude', () => szene([J(e)('Ich weiß, was du bist. Ich wusste es am ersten Abend.')], () => { hell(); bitte([]); }));
    },
    flieht(e, k, i) {
      const s = S(), w = WB(), los = l => szene([...l, J(e)('Die Wachpläne. Alle. Der Wagen steht hinter der Kirche.')], () => wahl(nam(k), 'Auf dem Papier stehen Namen, Wege und Uhrzeiten.', [['Geld für den Weg geben', '20 Münzen', '', (s.muenzen || 0) < 20], ['Bis zur Brücke mitgehen', 'Weiter kannst du nicht.'], ['„Bleib.“', '']], j => {
        w.plan = s.tag + 6; FA.senke(3); if (j === 0) { s.muenzen -= 20; mk(3); } if (j === 2) { fest(k, 'bruch', -10); setzeStimme(k, 'trauer'); return szene([sagt(e, 'Du kannst jede Nacht fliegen. Und ich soll bleiben.', 'trauer', 0)], () => raus('Die Wachpläne hast du. Den Rest nicht.')); } fest(k, 'weg', 20); w.fort = { ...w.fort, [k]: s.tag + (k === 'barbara' ? 4 : 8) }; szene(j === 1 ? [ged('An der Brücke bleibe ich stehen. Das Wasser ist breit.'), sagt(e, 'Ich schreibe dir. Wohin eigentlich?', 'freude', .5)] : [sagt(e, 'Ich bringe dir einen Stein vom Meer mit.', 'freude', .6)], () => raus('Sechs Nächte lang kennst du jede Runde der Wache.')); }));
      if (i === 1) return los([ged('Papier. Klein gefaltet und feucht vom Festhalten.')]); if (i === 2) return los([sagt(e, 'Dann komm mit. Tote zahlen keinen Zoll.', 'freude', .6)]); dunkel('angst', () => { szene([ged('Papier raschelt. Es riecht nach Leder und Reise.')], () => { hell(); los([]); }); });
    },
    gebunden(e, k, i) {
      const s = S(), w = WB(), b = PAAR[k], gut = () => { fest(k, 'freund', 10); mk(8); setzeStimme(k, 'liebe'); setzeStimme(b, 'liebe'); w.eifer = ''; A.verdacht(-8); }, liebt = () => { fest(k, 'liebt', 20); w.eifer = b; w.eiferBis = s.tag + 5; };
      const frage = () => k === 'hanne' ? szene([J(e)('Elf Jahre schreibe ich Zettel. Den hier liest einer.')], () => wahl('Der Zettel', '„Morgen stehe ich wieder am Stand. Und du?“', [['Einstecken', 'Er riecht nach Mehl.'], ['„Lies ihn Konrad vor. Laut.“', 'Er hat nie einen verstanden.'], ['In die Kerze halten', '', 'rot']], j => { if (j === 0) { liebt(); return szene([sagt(e, 'Dann schreibe ich ab jetzt zwei.', 'freude', .6)], () => raus('Konrad zählt neuerdings die Zettel.')); } if (j === 1) { gut(); return szene([sagt(e, 'Er kann nicht lesen. Ich weiß es seit elf Jahren.', 'trauer', 0), du('Hören kann er.')], () => raus('Am nächsten Morgen hört man Hanne bis zum Brunnen lesen.')); } bruch(k, e, 'zorn'); }))
        : szene([ged('Er schiebt mir einen Stapel Zettel hin.'), J(e)('Ich kann nicht lesen. Lies du.')], () => wahl('Elf Jahre Zettel', 'Auf jedem steht derselbe Satz. Es ist kein Satz über Rüben.', [['„Da steht, dass sie dich liebt.“', 'Das ist wahr.'], ['„Da steht: Kohl, Rüben, Kohl.“', 'Das ist gelogen.'], ['Den Stapel zurückschieben', '', 'quiet']], j => { if (j === 0) { gut(); return szene([sagt(e, 'Auf allen?', 'trauer', 0), du('Auf allen.')], () => raus('Konrad kocht in dieser Nacht noch einmal. Für zwei.')); } if (j === 1) { liebt(); w.luege = 1; return szene([sagt(e, 'Dachte ich mir.', 'trauer', 0), ged('Ein Schlag fehlt. Diesmal bin ich es.')], () => raus('Hanne sieht ihm neuerdings beim Kochen zu. Und dir.')); } bruch(k, e, 'trauer'); }));
      if (i === 2) return szene([sagt(e, 'Dann hast du es gut. Ich bin nur verheiratet.', 'ruhe', .4)], frage); if (i === 1) return szene([ged('Die Hand hält Papier fest. Nur Papier.')], frage); dunkel('freude', () => { hell(); frage(); });
    }
  };

  // ---------- Ende einer Geschichte ----------
  function bruch(k, e, art) { const q = Q(k), st = absicht(k) === 'liebt' ? 'trauer' : art === 'trauer' ? 'trauer' : 'zorn'; q.aus = 'bruch'; q.treff = null; q.st = Math.min(q.st, 1); if (WB().gef === k) WB().gef = ''; mag(q, -60); merkt(k); setzeStimme(k, st); if (st === 'zorn') { L.merk(k).weiss.push({ n: S().tag, was: 'gesicht' }); A.verdacht(6); } if (!e) return; const f = () => sag(st === 'zorn' ? `${nam(k)} geht direkt zum Brunnen. Dort stehen Leute.` : `${nam(k)} macht heute kein Licht mehr an.`, 4); PU.an(st === 'zorn' ? 'angst' : 'trauer'); szene([sagt(e, st === 'zorn' ? 'Ich habe allen erzählt, du wärst anders.' : 'Ist gut. Der Weg ist ja kurz.', null, 0)], () => n.tisch ? hinaus(f) : ende(f)); }
  // Wer Zuneigung befiehlt, bekommt eine Puppe
  function zwang(e, k) {
    const q = Q(k); anfang(e, 'freude'); A.blut(-8); K.sog?.(1); szene([du('Hab mich gern.')], () => { PU.an('leer'); herzton(e, { laecheln: 1 }); gesicht(e, { d: .8, w: 0 }); szene([J(e)('Ich habe dich gern.'), J(e)('Ich habe dich gern.'), J(e)('Ich habe dich gern.')], () => { q.st = 0; q.ver = 0; q.treff = null; q.tag = S().tag + 2; q.leer = S().tag + 3; if (WB().gef === k) WB().gef = ''; q.aus = ''; mk(-6); const d = L.daten(k); if (d) { d.st = ''; } szene([ged('Der Faden schlägt gleichmäßig. Wie eine Uhr.'), ged('Ich kenne mich mit Uhren aus. Niemand wohnt darin.')], () => ende(() => sag('Drei Tage lang wird diese Stimme leer sein.', 4))); }); });
  }

  // ---------- Der Tanz: nicht nach der Musik, nach dem Herzen ----------
  const TANZT = { barbara: [1, 4], adelheid: [7, 4], hanne: [7, 3], konrad: [6, 1] }, bz = id => document.getElementById(id), SPRUCH = ['Du zählst ja.', 'Alle sehen her.', 'Links. Nein, dein Links.', 'Kalt. Und trotzdem.', 'Die Musik ist zu langsam.', 'Nicht loslassen.'];
  const tanzNacht = () => { const s = S(); return !!s && offen() && s.tag % 5 === 3 && s.phase === 'nacht'; };
  const DREH = () => A.soft ? .4 : .95;
  function tanz(e, k) {
    const [x, z] = pos(4, 3), q = Q(k), platz0 = [e.x, e.z]; anfang(e, 'ruhe'); K.stille(1); WB().tanz = S().tag; for (const p of O().npcs) if (p !== e) { p.blick = e; p.ziel = null; const d = Math.hypot(p.x - x, p.z - z) || 1; if (d < 1.5) { p.x = x + (p.x - x) / d * 1.9; p.z = z + (p.z - z) / d * 1.9; } } A.dunkel(.5); szene([J(e)('Du tanzt? Du siehst aus wie einer, der zusieht.')], () => lehre(() => {
      let t = 1.7; const zeit = []; for (let i = 0; i < 10; i++) { zeit.push(t); t += .92 + Math.sin(i * 1.7) * .16; } heller(); n.tanz = { e, k, x, z, platz0, t: 0, i: 0, p: 0, zeit }; e.fest = 1; kamera({ p: () => { const t = n.tanz?.t || 0, w = t * DREH() + 1.57 + Math.sin(t * .5) * .75, d = hoch() ? 2.05 : 1.8; return [x + Math.sin(w) * d, 1.62, z + Math.cos(w) * d]; }, z: () => [x, hoch() ? 1.12 : 1.34, z], f: hoch() ? 50 : 42, weich: 6 }); takt(); PU.an('ruhe', 1.25); PU.n.hand = 1;
      bz('balz').hidden = false; bz('balz').classList.add('tanz'); bz('balzHerz').innerHTML = bz('bissHerz').innerHTML; bz('balzHerz').firstElementChild.setAttribute('fill', '#c8303c'); bz('balzRing').style.setProperty('--st', '#ffb59a'); bz('balzPunkte').innerHTML = zeit.map(() => '<i></i>').join(''); bz('balzText').textContent = 'Tanz nicht nach der Musik. Tippe, wenn das Herz schlägt.';
    }));
  }
  function tanzSchritt(dt) {
    const q = n.tanz, { e } = q; q.t += dt; const a = q.t * DREH(); P.x = q.x + Math.sin(a) * .3; P.z = q.z + Math.cos(a) * .3; e.x = q.x - Math.sin(a) * .3; e.z = q.z - Math.cos(a) * .3; P.ry = a + Math.PI; e.ry = a; e.blick = null; P.v = 1; e.v = 1; const z = q.zeit[q.i]; if (z === undefined) { if (q.t > q.zeit.at(-1) + .8) tanzEnde(); return; }
    const vor = q.i ? q.zeit[q.i - 1] : 0, k = clamp((z - q.t) / Math.min(1.1, z - vor), 0, 1); q.schlag = Math.max(0, (q.schlag || 0) - dt * 3.4); if (!q.laut && q.t >= z) { q.laut = 1; q.schlag = 1; PU.stoss(.55 + q.p / 18); } bz('balzRing').style.transform = `scale(${1 + k * 1.7})`; bz('balzRing').style.opacity = 1 - k * .75; bz('balzHerz').style.transform = `scale(${1 + q.schlag * .16})`; if (q.t > z + .3) tanzWert(0);
  }
  function tanzWert(w) { const q = n.tanz; q.p += w; bz('balzPunkte').children[q.i].className = w > .8 ? 'gut' : w ? 'halb' : 'weg'; q.i++; q.laut = 0; herzton(q.e, { laecheln: clamp(q.p / q.i - .3, 0, .7) }); if (!w) K.step(1, 'holz', P); if (q.i % 3 === 1) bz('balzText').textContent = `„${w ? SPRUCH[(q.i + (q.spr = (q.spr || 0) + 1)) % SPRUCH.length] : 'Das war mein Fuß.'}“`; }
  function tanzTipp() { const q = n.tanz; if (!q || q.i >= q.zeit.length) return; const d = q.t - q.zeit[q.i]; if (d < -.5) return; if (!q.laut && Math.abs(d) < .3) { q.laut = 1; q.schlag = 1; PU.stoss(.6 + q.p / 18); } tanzWert(Math.abs(d) < .15 ? 1 : Math.abs(d) < .3 ? .6 : 0); }
  bz('balz').addEventListener('pointerdown', ev => { if (n.tanz) { ev.preventDefault(); tanzTipp(); } }); addEventListener('keydown', ev => { if (n.tanz && !ev.repeat && [' ', 'e', 'E', 'Enter'].includes(ev.key)) { ev.preventDefault(); tanzTipp(); } });
  function tanzWeg() { n.tanz = null; PU.n.hand = 0; bz('balz').hidden = true; bz('balz').classList.remove('tanz'); }
  function tanzEnde() {
    const { e, k, p, zeit, platz0 } = n.tanz, q = Q(k), g = p / zeit.length, w = WB(), b = PAAR[k]; tanzWeg(); P.v = 0; dimme(e); gesicht(e, { w: .2 }); w.klatsch = k; w.mira = S().f.mira ? 1 : 0; const gut = g >= .6; if (gut) { mag(q, 12); if (q.st < 3) { const t = q.tag; rauf(k, 2); q.tag = t; } } else mag(q, g > .35 ? 3 : -5); PU.an(gut ? 'freude' : 'ruhe'); merkt(k);
    szene([sagt(e, gut ? 'Du hast gar nicht auf die Musik gehört.' : g > .35 ? 'Beim nächsten Mal führe ich.' : 'Ich brauche morgen neue Schuhe.', null, gut ? .8 : .2), ...gut ? [du('Welche Musik?')] : []], () => { for (const p of O().npcs) p.blick = null; [e.x, e.z] = platz0; e.v = 0; const pa = b && O().npcs.find(p => p.p === b); ende(() => { if (pa) { pa.blick = P; erz(`${pa.n} klatscht als Einzige${b === 'konrad' ? 'r' : ''} nicht mit.`, 3); w.eiferT = 1; } else if (!S().f.tanz1) { S().f.tanz1 = 1; kasimir('Alle haben auf eure Füße gesehen. Nur einer hat gezählt, wer atmet.'); } }); });
  }

  // ---------- Zwei Verabredungen an einem Brunnen ----------
  function vergleich(e) {
    const w = WB(), l = n.warten.filter(q => q.ver), [a, b] = l, ka = a.p, kb = b.p; w.verglichen = S().tag; anfang(a, 'angst'); gesicht(a, { d: 1.9, w: -.3 }); szene([J(a)('Du zuerst.'), J(b)(`Nein, du. ${frau(ka) ? 'Dir' : 'Dir'} hat er denselben Satz gesagt.`)], () => wahl('Sie haben verglichen', 'Zwei Laternen. Zwei Fäden. Beide dünn.', [[`Zu ${nam(ka)} gehen`, ''], [`Zu ${nam(kb)} gehen`, ''], ['„Ich kann das erklären.“', 'Kannst du nicht.', 'rot']], i => {
      if (i === 2) { bruch(ka); bruch(kb); PU.an('kalt'); return szene([J(a)('Nein.'), J(b)('Nein.')], () => ende(() => kasimir('Jetzt reden sie miteinander. Über deine Hände. Über den Spiegel. Über alles.'))); } const [e1, k1, e2, k2] = i ? [b, kb, a, ka] : [a, ka, b, kb]; bruch(k2); heim(e2, k2); e1.ver = 0; mag(Q(k1), 10); n.e = e1; gesicht(e1); PU.an('freude'); szene([J(e2)('Viel Glück. Er vergisst zu atmen.')], () => ende());
    }));
  }

  // ---------- Der Gefährte ----------
  function naehe(e, k) {
    const q = Q(k), w = WB(), s = S(), koe = L.heute().find(x => x.koeder && !x.fort), o = [], tu = []; const dazu = (x, f) => { o.push(x); tu.push(f); };
    if (q.aus === 'liebt') { const satt = s.tag - (w.trank ?? -9) >= 2; dazu(['Um Blut bitten', satt ? 'Freiwillig. Das stärkste im Tal.' : 'Heute nicht. Der Schwindel ist noch da.', '', !satt], () => { w.trank = q.tag = s.tag; anfang(e, 'freude'); szene([sagt(e, pick(['Du hättest nicht fragen müssen.', 'Links. Rechts tut es noch weh.', 'Aber erzähl mir dabei etwas.']), null, .5)], () => { A.lid(1, 4); K.sog?.(.8); PU.an('ruhe'); A.blut(60); mk(1); if (Math.random() < .5) G.stimmen?.schenke?.('liebe', 1); spaeter(1.8, () => { A.lid(0, 3); ende(); }); }); });
      dazu(['„Was erzählt man heute?“', 'Am Tag hört man mehr als in der Nacht.'], () => { q.tag = s.tag; anfang(e, 'ruhe'); szene([J(e)(koe ? `Geh heute nicht zu ${L.name(koe.k)}. Da warten Leute mit Netzen.` : FA.FA().stufe > 1 ? 'Sie gehen heute zu zweit. Der Zweite hört schlecht.' : 'Nichts. Das ist das beste Gerücht seit Wochen.')], () => ende(() => koe && FA.senke(1))); }); }
    if (q.st > 0 && !q.aus && q.leer !== s.tag) dazu(['„Hab mich gern.“', 'Ein Befehl. 8 Blut', 'rot', s.blut < 8], () => zwang(e, k)); if (!q.aus && q.treff) dazu(['Verabredung', q.treff.tag > s.tag || s.phase === 'nacht' ? 'Morgen Nacht.' : 'Heute Nacht.'], () => szene([J(e)(X.ORT.gang && { gang: 'Am Brunnen. Du hast es doch nicht vergessen?', geheim: 'An der Kirchenmauer. Allein.', haus: 'Du weißt, wo ich wohne.', trau: 'Du weißt, wo ich wohne.' }[q.treff.was])], () => { e.blick = null; }));
    dazu(['Schluss machen', '', 'quiet'], () => { anfang(e, 'ruhe'); szene([du('Ich komme nicht wieder.')], () => bruch(k, e, 'trauer')); }); dazu(['Nichts', '', 'quiet'], () => { e.blick = null; }); wahl(e.n, q.aus === 'liebt' ? 'Der Faden schlägt ruhig, wenn du da bist.' : q.treff ? 'Ihr seid verabredet.' : 'Für heute ist alles gesagt.', o, i => tu[i]());
  }

  // ---------- Was am nächsten Tag daraus wird ----------
  function morgen() {
    const w = WB(), s = S(); for (const k in w.p) { const q = w.p[k]; if (!L.lebt(k)) continue; if (!q.aus && !q.treff && q.st > 2 && q.st < 7) q.treff = { tag: s.tag, was: ['gang', 'geheim', 'haus', 'trau'][q.st - 3] }; if (q.aus === 'weg' && (w.fort?.[k] || 0) <= s.tag) { q.aus = 'freund'; w.stein = k; } if (q.treff && q.treff.tag < s.tag) { q.versetzt = (q.versetzt || 0) + 1; mag(q, -10); if (q.versetzt > 1) { bruch(k, null, 'zorn'); q.versetzt = 0; } else q.treff.tag = s.tag; } if (q.aus === 'liebt' && s.tag - q.tag > 8) { bruch(k, null, 'trauer'); } if (q.aus === 'bruch' && s.tag - q.tag > 9) { q.aus = ''; q.st = 0; q.ver = 0; q.miss = 0; q.spur = 0; q.hat = {}; } }
    if (w.gef && L.lebt(w.gef)) A.verdacht(-3); if (Object.values(w.p).some(q => q.aus === 'doppel')) A.verdacht(-4); if (w.verglichen && s.tag - w.verglichen > 6) w.verglichen = 0; if (w.eiferT) { w.eiferT = 0; } if (w.eifer && (s.tag > w.eiferBis || !L.lebt(w.eifer))) w.eifer = '';
    for (const p of w.post.filter(p => p.tag <= s.tag)) { const q = Q(p.k), ab = absicht(p.k); if (p.was === 'tot') { w.kopf = 'tot'; A.verdacht(16); G.muster?.lenke('vampir', 5, 12); } else if (ab === 'verkauft') { if (q.geheim === 'gross') { w.kopf = 'gross'; w.gerissen++; A.verdacht(14); w.sarg = 1; } if (q.geheim === 'klein') { w.kopf = 'klein'; w.gerissen++; A.verdacht(6); } if (q.geheim === 'falsch') { w.kopf = 'falsch'; A.verdacht(-10); FA.senke(1); } } else if (ab === 'jagt' && q.geheim === 'gross') { w.sarg = 1; w.gerissen++; } else if (ab === 'jagt' && q.geheim === 'falsch') { w.kopf = 'falsch'; A.verdacht(-6); } } w.post = w.post.filter(p => p.tag > s.tag);
  }
  function abend() { const w = WB(), s = S(); if (w.sarg) { w.sarg = 0; s.hp = Math.max(8, s.hp - s.herzen * 5); s.blut = Math.max(10, s.blut - 25); spaeter(2.4, () => { A.rot?.(.5); K.heart(1); erz('In meinem Sarg steckt eine Nadel. Jemand wusste, wo ich schlafe.', 5); }); } const l = Object.keys(w.p).filter(heute); if (l.length) spaeter(6, () => S().phase === 'nacht' && !A.sz && sag(`${l.map(nam).join(' und ')} ${l.length > 1 ? 'warten' : 'wartet'} heute Nacht auf dich.`, 4)); else if (tanzNacht()) spaeter(6, () => S().phase === 'nacht' && !A.sz && sag('Aus dem Krug kommt Musik. Heute wird getanzt.', 4)); }
  { const a = G.phaseNeu; G.phaseNeu = () => { a?.(); if (!offen()) return; if (S().phase === 'tag') morgen(); else abend(); }; }
  { const a = G.schlagzeile; G.schlagzeile = () => { const w = offen() ? WB() : {}; if (w.kopf) { const k = w.kopf; w.kopf = ''; return X.KOPF[k]; } return a?.() || null; }; }
  { const a = G.dorfTag; G.dorfTag = b => { a?.(b); if (!offen()) return; const w = WB(); if (w.klatsch) { b.push(`${name(w.klatsch)} hat mit dem Herrn von der Burg getanzt. Er kam nie außer Atem`); w.klatsch = ''; } }; }

  // ---------- Anschluss an Gespräch, Ring und Welt ----------
  const STUFE = ['Ansehen', 'Umwerben', 'Beschenken'];
  { const a = G.ring; G.ring = e => { const g = a?.(e) || []; if (!offen() || !darf(e.p) || e.liegt || e.j || e.schlaf > 0) return g.length ? g : null; const k = e.p, q = Q(k), s = S(); if (tanzNacht() && O().rid === 'krug' && WB().tanz !== s.tag && q.st > 0 && !['feind', 'bruch', 'dieb'].includes(q.aus)) g.push(['wb_tanz', 'Tanzen', 'nach dem Herzen', 'herz']); if (WB().stein === k) g.push(['wb_stein', 'Der Stein', 'vom Meer', 'herz']); if (['feind', 'bruch', 'dieb', 'schont', 'vampir', 'freund', 'doppel', 'weg', 'verboten'].includes(q.aus)) return g.length ? g : null; const ruht = q.aus === 'liebt' || q.st > 2 || q.tag >= s.tag; g.push(['wb', ruht ? 'Nähe' : STUFE[q.st], ruht ? '' : ['ein Blick', 'ein Wort', 'ein Geschenk'][q.st], 'herz']); return g; }; }
  { const a = G.ringWahl; G.ringWahl = (k, e) => { if (k === 'wb_tanz') return tanz(e, e.p); if (k === 'wb_stein') { WB().stein = ''; mk(5); anfang(e, 'freude'); return szene([J(e)('Vom Meer. Ich habe es versprochen.'), ged('Ich halte ihn ans Ohr. Es rauscht. Bei mir rauscht sonst nichts.')], () => ende()); } if (k !== 'wb') return a(k, e); const q = Q(e.p), s = S(); if (q.leer >= s.tag) { PU.an('leer'); return szene([J(e)('Ich habe dich gern.')], () => { PU.aus(); e.blick = null; }); } if (q.aus === 'liebt' || q.st > 2 || q.tag >= s.tag) return q.st || q.aus ? naehe(e, e.p) : (sag('Heute nicht mehr.', 2), e.blick = null); [blick, wort, geschenk][q.st](e, e.p); }; }
  { const a = G.person; G.person = e => { if (!e.wb) return a(e); if (e.ver) return [e.n, () => vergleich(e)]; const f = { gang, geheim: geheimnis, haus: einladung, trau: vertrauen }[e.treff]; return f && !n.gang ? [e.n, () => f(e, e.p)] : null; }; }
  { const a = G.vorrang; G.vorrang = () => n.gang && !(FA.n.jagd > 0) ? [null, null] : a?.() || null; }
  { const a = G.bevoelkern; G.bevoelkern = r => { a(r); n.warten = []; n.gang = null; n.lauf = null; if (n.tanz) tanzWeg(); if (!n.tisch) PU.aus(); if (!S() || !offen() || O().id !== 'welt') return; const w = WB(), s = S(); if (!s.f.wb0 && !Object.keys(w.p).length && (r === 'dorf' || r === 'krug') && s.f.markt0) spaeter(22, () => { if (!A.sz && !G.fest && !s.f.wb0 && !(FA.n.jagd > 0) && ['dorf', 'krug'].includes(O().rid)) { s.f.wb0 = 1; kasimir('Sieh jemanden an. Länger als nötig. Nicht mich!'); } });
    if (r === 'dorf' && s.phase === 'nacht') { warten(); if (w.eifer) eifersucht(); } if (r === 'halle' && w.neid) { const d = (G.brut?.vam?.() || [])[0]; if (d) spaeter(9, () => { if (!A.sz && !G.fest && O().rid === 'halle') { w.neid = 0; erz(`${d.name}: „Du riechst nach jemandem.“`, 3); } }); }
    if (r === 'halle' && w.mira && s.f.mira) { w.mira = 0; spaeter(5, () => !A.sz && !G.fest && O().rid === 'halle' && erz('Mira: „Wie war die Musik?“', 3)); } }; }
  function eifersucht() { const w = WB(), [x, z] = L.platz(tuer(w.eifer)), e = FA.einer(1, x, z, 0, [w.eifer, name(w.eifer)]); e.h.hp = 5; e.h.eifer = 1; if (!w.eiferSah) { w.eiferSah = 1; spaeter(4, () => !A.sz && imDorf() && erz(`${name(w.eifer)}: „Ich weiß, dass du da bist.“`, 3)); } }
  { const a = G.musik; G.musik = () => tanzNacht() && O().id === 'welt' && O().rid === 'krug' && !n.tisch ? 'tanz' : a?.() || null; }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (!S() || !n) return; if (n.blick) blickSchritt(dt); if (n.tanz) tanzSchritt(dt); if (n.gang) gangSchritt(dt); const e = n.lauf; if (e) { if (!O().npcs.includes(e)) n.lauf = null; else if (!e.ziel) { const p = e.pf?.shift(); if (p) e.ziel = p; else { n.lauf = null; if (e.lampe) { e.lampe.int = 0; e.lampe.aus = 1; } O().persoenlich(e); A.lichtNeu(); } } if (e.lampe) { e.lampe.x = e.x; e.lampe.z = e.z; } } }; }
  { const a = G.gestorben; G.gestorben = e => { const k = e.p, q = k && S().wb?.p?.[k]; if (q && q.st > 1 && q.aus !== 'tot') { const nah = q.ver > 35 || q.aus === 'liebt'; q.aus = 'tot'; q.treff = null; if (WB().gef === k) WB().gef = ''; if (nah) WB().brief = k; } return a?.(e); }; }
  // Wer gebissen wird, während man um ihn wirbt, vergisst das nicht so schnell
  { const a = G.gebissen; G.gebissen = (e, gold) => { a?.(e, gold); const q = S().wb?.p?.[e.p]; if (!q || !q.st || q.aus) return; if (n.gang?.e === e) n.gang = null; mag(q, -30); if (q.ver < 20) bruch(e.p, null, 'zorn'); }; }
  { const a = G.aufgaben; G.aufgaben = x => { const l = a(x); if (!offen() || !S().wb) return l; const w = WB(), t = Object.keys(w.p).filter(k => w.p[k].treff && !w.p[k].aus && L.lebt(k)); if (t.length) l.push(['Nähe', t.map(k => `${nam(k)} wartet ${w.p[k].treff.tag <= S().tag ? 'heute Nacht' : 'an einem anderen Abend'} ${{ gang: 'am Brunnen', geheim: 'an der Kirchenmauer' }[w.p[k].treff.was] || 'an der eigenen Tür'}.`).join(' '), 0]); return l; }; }
  // Wer Gedanken liest, kennt auch den Wunsch
  { const a = G.gelesenKopf; G.gelesenKopf = e => { a?.(e); if (S()?.lt && offen() && darf(e.p)) L.merk(e.p).wunsch = 1; }; }
  { const a = G.verwandelt; G.verwandelt = e => { a?.(e); const q = S().wb?.p?.[e.p]; if (q && !q.aus && q.st > 5) { fest(e.p, 'vampir'); const d = S().diener.at(-1); if (d) { d.tr = 90; d.wb = 1; } } }; }
  // Der Brief wird gefunden, wenn man das nächste Mal nach Hause in die Halle kommt
  function brief() { const w = WB(), k = w.brief; if (!k) return; w.brief = ''; fundBlatt(`Ein Brief von ${name(k)}`, `<p>„${pw(k).brief}“</p><p>Er wurde vor dieser Nacht geschrieben.</p>`, () => mk(-4)); }
  { const a = G.bevoelkern; G.bevoelkern = r => { a(r); if (r === 'halle' && S()?.wb?.brief && offen()) spaeter(3, () => !A.sz && !G.fest && A.modus === 'spiel' && O().rid === 'halle' && brief()); }; }
  { const a = G.lade; G.lade = () => { if (n.tanz) tanzWeg(); n.blick = null; el.hidden = true; n.gang = n.lauf = n.tisch = n.e = null; n.warten = []; PU.aus(); glasWeg(); n.licht = null; a?.(); if (S()) WB(); }; }
  const plan = () => !!S()?.wb && (S().wb.plan || 0) >= S().tag, fort = k => (S()?.wb?.fort?.[k] || 0) > S().tag && ![12, 13].includes(S().q);
  { const a = G.wo; G.wo = k => { const g = a?.(k); return g === undefined && fort(k) ? null : g; }; }
  return { WB, Q, n, PU, darf, umstand, absicht, trifft: k => trifft(k) || fort(k), plan, heute, tanzNacht, blick, wort, geschenk, gang, geheimnis, einladung, vertrauen, tanz, tanzTipp, naehe, zwang, bruch, morgen, abend, treffen, person, hinaus, warten, blickWeg, probe: { hinein, tischAn, amTisch, imSpiegel, imWasser, glasWeg, nadel } };
};
