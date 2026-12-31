if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Die Jagd: In der ersten Nacht stand etwas am Fenster. Jetzt ist es der Spieler, und er führt Regie über die Angst der anderen.
// Ablauf: folgen und belauschen, allein erwischen, Angst machen, zupacken, entscheiden. Die Menschen stehen in leute.js, Taten in S.mu.taten (für muster.js).
window.baueBeute = function (A, G, H) {
  const { szene, ged, du, KAS, kamera, spaeter, folge, wahl, mk, frei_, teil } = H, { THREE, W, K, P, cv, rnd, pick, clamp, wd, sag, kasimir, sofort: erz } = A, L = G.leben, S = () => A.S, O = () => A.ort, FX = () => A.fx, T = window.TEXTE;
  const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  let n = null; // { gr, l: Leute auf der Straße, e: Beute, spur, ruf, folge, still, druck }, nur im nächtlichen Dorf

  // ---------- Leute auf die Straße stellen ----------
  const LATERNEN = () => { const l = []; window.KARTEN.welt.raeume[O().rid].m.forEach((z, j) => [...z].forEach((c, i) => { if (c === 'L') l.push({ x: O().X(i), z: O().Zz(j) }); })); return l; };
  // Rabenfurt ist das eigene Dorf. In Dornhag, Salzbrunn und Moorbach stellt fremde.js die Leute und ihre Eigenheiten
  const heim_ = () => O().rid === 'dorf', verdacht = v => A.verdacht(heim_() ? v : v * .4);
  function aufstellen() {
    n = { gr: O().gr, l: [], e: null, lat: LATERNEN(), spur: [], ruf: [], folge: [], still: 0, cd: 0, t: 0, hauch: [], fort: 0 };
    for (const q of heim_() ? L.heute() : G.fremde.heute()) if (!q.fort) { const e = einer(q, q.k, q.ab); if (q.mit && L.lebt(q.mit)) { const b = einer(q, q.mit, q.ab); b.j.bei = e; e.j.mit = b; if (weit(b, e) > 3) { b.x = e.x; b.z = e.z; for (const k of ['heim', 'hin', 'pfad', 'i']) b.j[k] = e.j[k]; } b.x += .7; } }
    n.herz = W.schein(0xff2030, .5, .9); n.herz.material.depthTest = false; n.herz.visible = false; n.gr.add(n.herz);
  }
  function einer(q, k, ab) {
    const w = L.wesen(k), d = L.daten(k), a = L.platz(w.von), b = L.platz(w.nach), weg = L.pfad(...a, ...b); let [x, z] = a, i = 0, rest = ab * weg.reduce((s, p, m) => s + Math.hypot(p[0] - (m ? weg[m - 1][0] : a[0]), p[1] - (m ? weg[m - 1][1] : a[1])), 0);
    for (; i < weg.length; i++) { const l = Math.hypot(weg[i][0] - x, weg[i][1] - z); if (l > rest) { x += (weg[i][0] - x) * rest / l; z += (weg[i][1] - z) * rest / l; break; } rest -= l; [x, z] = weg[i]; }
    const neu = k.startsWith('neu') || k.startsWith('fd_'), e = O().person('!' + (neu ? d.typ || d.sex : T.leute[k].typ || k), neu ? d.i : 0, x, z, { p: k, n: L.name(k), fest: 1, tempo: 1.35, r: .35, ...(neu ? { l: d } : {}) }), q_ = L.merk(k);
    e.j = { q, k, w, heim: a, hin: b, pfad: weg, i, z: 'geht', t: 0, furcht: q_.marke ? 0 : Math.min(28, q_.furcht * .5), stufe: 0, licht: 1, wissen: 0, wt: 0, ht: rnd(.5, 2), marke: q_.marke, silber: w.silber || Math.random() < .125 || q_.furcht > 25 && Math.random() < .3 || G.muster?.betrifft(k) && Math.random() < .45, falsch: L.LT().jagden > 1 && Math.random() < .05 };
    // Der Köder: geht als Einziger allein, hat keine Angst und sieht sich nicht um
    if (q.koeder && k === q.k) Object.assign(e.j, { koeder: 1, silber: 0, falsch: 0, furcht: 0, w: { ...w, warum: 'Kein Korb, kein Krug, kein Ziel.', wunsch: 'Dass es bald vorbei ist.', angst: 'Das Herz schlägt ganz ruhig. Warum?', mut: .25 } });
    e.j.lampe = O().lampe(x, 1.7, z, 0xffa050, 9, 8); A.lichtNeu(); n.l.push(e); return e;
  }
  const da = () => !!n && O().gr === n.gr, ruhig = () => da() && !A.sz && !G.fest && A.modus === 'spiel' && !n.blick, feind = () => O().fe.some(e => e.hp > 0 && !e.tot && weit(e, P) < 11);
  const jagd = () => ruhig() && n.e && !feind();

  // ---------- Was die Beute sieht ----------
  const imLicht = e => n.lat.some(l => weit(l, e) < 5) || O().npcs.some(q => q !== e && q.p && !q.liegt && !(q.starr > 0) && q !== e.j.mit && weit(q, e) < 6);
  function sieht(e) { const j = e.j; if (P.nebel > 0 || ['starr', 'versteckt', 'faellt', 'gepackt'].includes(j.z)) return false; const d = weit(e, P); if (d > G.blick.reich(j.licht ? 7.5 : 4.6)) return false; return Math.abs(wd(Math.atan2(P.x - e.x, P.z - e.z), e.ry)) < 1.05 && O().freiSicht(e, P, true); }
  function gesicht(e) { const m = L.merk(e.j.k); if (!m.weiss.some(w => w.was === 'gesicht' && !w.weiter)) m.weiss.push({ n: S().tag, was: 'gesicht' }); verdacht(6); K.cry(e); sag(`${e.n} hat dein Gesicht gesehen.`, 3.4); furcht(e, 15); }
  function entdeckt(e) {
    const j = e.j; if (j.kennt || j.marke || j.w.nie) return; j.kennt = 1;
    if (j.stufe) return gesicht(e); j.vor = j.z; j.z = 'gruss'; j.t = 2.6; e.ziel = null; e.blick = P; K.murmel(e.n, 5, e); erz(pick([`${e.n}: „Abend. Auch noch wach?“`, `${e.n}: „Du bist das. Gott sei Dank.“`, `${e.n}: „Schleich nicht so. Ich habe ein Herz.“`]), 2.8, 1);
  }

  // ---------- Furcht ----------
  // Was sie dabei sagen, steht in grauen.js
  function furcht(e, v) {
    const j = e.j; if (j.marke || j.w.nie) return; j.furcht = clamp(j.furcht + v, 0, 100); const st = j.furcht >= 100 ? 3 : j.furcht >= 67 ? 2 : j.furcht >= 34 ? 1 : 0; if (st <= j.stufe) { if (st < j.stufe && j.furcht < [0, 22, 55, 90][j.stufe]) { j.stufe = st; if (!st) { heiter(e); } } return; }
    j.stufe = st; e.blick = null; if (st === 1) { K.gasp(); G.grauen.stufe(e, 1); los(e, 'heim'); }
    if (st === 2) { K.cry(e); G.grauen.stufe(e, 2); los(e, 'flieht'); }
    if (st === 3) { j.z = 'starr'; e.ziel = null; e.fig.spiel('knien', { neu: 1 }); K.stille(0); spaeter(1.6, () => K.stille(1)); G.grauen.stufe(e, 3); }
  }
  const heiter = e => { const j = e.j; if (['heim', 'horcht', 'flieht'].includes(j.z)) { erz(`${e.n} atmet aus.`, 1.8); los(e, 'geht'); } };

  // ---------- Wie sie sich bewegen ----------
  const TEMPO = { geht: 1.35, heim: 2.25, flieht: 3.7, sucht: 1.5, weicht: 2.9, eilt: 2.7, dreht: 3.4, kommt: 1.2, freund: 3.1 };
  function los(e, z, ziel, t = 0) {
    const j = e.j; if (j.z === 'gepackt') return; j.z = z; j.t = t; e.ziel = null; e.da = null; e.blick = null; e.tempo = (TEMPO[z] || 1.35) * (j.w.art === 'betrunken' ? .86 : 1); e.fig.los();
    const nach = ziel || (z === 'heim' || z === 'flieht' ? j.heim : z === 'geht' ? j.zurueck ? j.heim : j.hin : null); if (nach) { j.pfad = L.pfad(e.x, e.z, ...nach); j.i = 0; }
  }
  const halt = (e, z, t, blick) => { const j = e.j; j.z = z; j.t = t; e.ziel = null; e.da = null; e.blick = blick || null; };
  const weiter = e => los(e, e.j.stufe > 1 ? 'flieht' : e.j.stufe ? 'heim' : 'geht');
  function angekommen(e) {
    const j = e.j; if (j.z === 'freund') return G.grauen.daFreund(e); if (j.anTuer) return G.grauen.haemmert(e); if (j.z === 'sucht') return halt(e, 'horcht', 1.8); if (j.z === 'kommt') { halt(e, 'starr', 99, P); e.fig.spiel('hypnose'); return; } if (['weicht', 'eilt', 'dreht'].includes(j.z)) return weiter(e);
    if (j.z === 'heim' || j.z === 'flieht' || j.zurueck) { halt(e, 'schluessel', j.hoff === 1 ? 5 : j.stufe > 1 ? 4.6 : j.stufe ? 2 : 1); K.klirr?.(e); if (j.stufe > 1) { erz('Der Schlüssel fällt.', 1.8); spaeter(.7, () => G.grauen.ausAugen(e)); } return; }
    j.zurueck = 1; halt(e, 'wartet', rnd(3.5, 6)); if (j.w.art === 'fromm' || j.k === 'benedikt') e.fig.spiel('beten'); else if (j.w.nach === 'U') { K.tropf?.(e); e.fig.spiel('beugen'); } else { K.knock(2, e); e.fig.spiel('klopfen'); }
  }
  function drin(e) {
    const j = e.j, m = L.merk(j.k); if (j.hoff === 1) gesicht(e); K.creak(e); K.thud(e); K.riegel?.(e); j.q.fort = 1; m.nacht = S().tag; m.furcht = clamp(m.furcht + j.furcht * .55, 0, 100); if (j.letztes) m.mittel = j.letztes; if (j.lampe) j.lampe.aus = 1, j.lampe.int = 0; const war = n.e === e; if (j.mit) { j.mit.j.bei = null; drin(j.mit); } fort(e);
    if (war && j.furcht > 20) { m.flucht = S().tag; m.schreck = Math.round(j.furcht); sag('Der Riegel fällt. Drinnen geht ein Licht an.', 3.6); tat('entkommen', e); } if (m.weiss.some(w => w.was === 'gesicht' && w.n === S().tag && !w.heim && (w.heim = 1)) && heim_()) G.fahndung?.steige(e); A.speichern();
  }
  function fort(e) { n.l = n.l.filter(q => q !== e); if (n.e === e) { n.e = null; n.spur = []; n.ruf = []; } if (e.j.lampe) { e.j.lampe.int = 0; e.j.lampe.aus = 1; A.lichtNeu(); } O().persoenlich(e); }
  function gehe(e, dt) {
    const j = e.j; j.t -= dt; j.et = (j.et || 0) - dt;
    if (j.bei) { const b = j.bei; if (!n.l.includes(b)) { j.bei = null; weiter(e); return; } if (b.j.z !== 'gepackt' && weit(b, e) < 7) { if (weit(b, e) > (j.seil ? 4.4 : 1.1)) { e.ziel = [b.x + .7, b.z + .2]; e.tempo = b.tempo * 1.15; } else { e.ziel = null; e.blick = b.blick; } return; } j.bei = null; b.j.mit = null; erz(`${e.n}: „${b.n}? Wo bist du?“`, 2.2); los(e, 'geht'); return; }
    switch (j.z) {
      case 'geht': case 'heim': case 'flieht': case 'sucht': case 'weicht': case 'eilt': case 'dreht': case 'kommt': case 'freund':
        if (j.t > 0 && ['weicht', 'eilt', 'dreht'].includes(j.z) && j.t < dt * 1.5) return weiter(e); if (!e.ziel) { if (j.i < j.pfad.length) e.ziel = j.pfad[j.i++].slice(); else return angekommen(e); }
        // Wer flieht, macht Fehler: stolpert, versteckt sich, während die Fackel noch schwingt
        if (j.z === 'flieht' && j.et < 0) { j.et = rnd(2.6, 4.6); const q = Math.random(); if (!j.hoff && !j.anTuer && q > .5 && G.grauen.anTuer(e)) break; if (q < .34) { halt(e, 'faellt', 1.7); e.fig.spiel('g_wank', { neu: 1 }); K.thud(e); if (j.licht && Math.random() < .5) loesche(e); } else if (q < .5 && weit(e, P) > 7) { const v = O().ob.filter(o => ['fass', 'brunnen', 'stand', 'bank'].includes(o.art) && weit(o, e) < 7)[0]; if (v) { const a = Math.atan2(v.x - P.x, v.z - P.z), r = (v.fest || .5) + .7; los(e, 'flieht', [v.x + Math.sin(a) * r, v.z + Math.cos(a) * r]); j.hockt = 1; } } }
        if (j.hockt && j.i >= j.pfad.length && !e.ziel) { j.hockt = 0; halt(e, 'versteckt', 6); e.fig.spiel('gebueckt'); if (j.licht) loesche(e); erz('Jemand hält den Atem an. Schlecht.', 2.2); } break;
      case 'gruss': case 'horcht': case 'wartet': case 'faellt': case 'betet': case 'zuendet': case 'versteckt': case 'haemmert': case 'starrt': if (j.t <= 0) { if (j.z === 'betet') { e.fig.los(); furcht(e, -16); } if (j.z === 'zuendet') zuende(e); if (['versteckt', 'haemmert'].includes(j.z)) e.fig.los(); weiter(e); } break;
      case 'schluessel': if (j.t <= 0) drin(e); break;
    }
  }
  function loesche(e) { const j = e.j; if (!j.licht) return; j.licht = 0; j.dunkel = 0; j.lampe.int = 0; A.lichtNeu(); K.hauch(e); K.zisch?.(e); W.blut?.staub?.(e.x, 1.75, e.z, 2, .5, [.12, .12, .13], .35); }
  function zuende(e) { const j = e.j; j.licht = 1; j.lampe.int = 9; A.lichtNeu(); K.flamme?.(e); }

  // ---------- Die Regie ----------
  // Jedes Mittel tut etwas anderes: anlocken, dunkel machen, wegtreiben, Beine machen, umdrehen, verdoppeln
  const svg = p => `<svg viewBox="0 0 32 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const MITTEL = {
    name: { n: 'Flüstern', w: 'lockt an', blut: 2, f: 15, i: svg('<path d="M5 6c6-3 11 0 11 5s-5 7-9 5M20 8c2 2 2 6 0 8M24 5c4 4 4 10 0 14M5 6v16"/>') },
    licht: { n: 'Auslöschen', w: 'macht dunkel', blut: 3, f: 18, i: svg('<path d="M16 26c-5 0-8-3-8-7 0-5 5-6 5-12 4 2 6 5 5 8 2-1 3-2 3-4 2 3 3 5 3 8 0 4-3 7-8 7zM4 4l24 21"/>') },
    laden: { n: 'Zuschlagen', w: 'treibt weg', blut: 3, f: 17, i: svg('<path d="M4 4h10v20H4zM18 6l10-3v22l-10-3zM7 8h4M7 12h4M7 16h4M7 20h4"/>') },
    schritte: { n: 'Schritte', w: 'macht Beine', blut: 2, f: 14, i: svg('<path d="M7 5c3 0 4 3 3 7l-1 4H6l-1-4C4 8 5 5 7 5zM6 19h3v3H6zM22 3c3 0 4 3 3 7l-1 4h-3l-1-4c-1-4 0-7 2-7zM21 17h3v3h-3z"/>') },
    gestalt: { n: 'Dastehen', w: 'dreht um', blut: 8, f: 27, i: svg('<circle cx="16" cy="6" r="3.4"/><path d="M8 26c0-10 3-14 8-14s8 4 8 14M12 26l1-6M20 26l-1-6"/>') },
    freund: { n: 'Freundesstimme', w: 'lockt heraus', blut: 4, f: 0, i: svg('<path d="M5 7c5-3 9 0 9 4s-4 6-7 4M18 5h9v9h-5l-3 4v-4h-1zM8 22c4-3 9-3 13 0"/>') },
    stille: { n: 'Stille', w: 'danach doppelt', blut: 2, f: 7, i: svg('<path d="M4 14h5M23 14h5M13 14h1M18 14h1"/><circle cx="16" cy="14" r="11" stroke-dasharray="3 5"/>') }
  };
  for (const k in MITTEL) A.ICON['r_' + k] = MITTEL[k].i;
  // Am Anfang gibt es zwei Mittel, die anderen kommen mit den Nächten dazu (lehre.js)
  const STUFE_ = { laden: 'mittel2', schritte: 'mittel2', gestalt: 'mittel3', freund: 'mittel3', stille: 'mittel3' }, kenne = k => !STUFE_[k] || !G.lehre || G.lehre.frei(STUFE_[k]);
  const geht = k => { const e = n.e, m = MITTEL[k]; if (!e) return 'Niemand da.'; if (!kenne(k)) return 'Das lerne ich noch.'; if (e.j.marke && k !== 'name') return 'Ein Wort genügt.'; if (S().blut < m.blut) return 'Zu wenig Blut.'; if (k === 'licht' && !e.j.licht) return 'Es ist schon dunkel.'; if (k === 'freund' && (e.j.wissen < 3 || !G.grauen.freund(e))) return 'Erst belauschen.'; if (k === 'freund' && (!e.j.stufe || e.j.freund)) return e.j.freund ? 'Nur einmal.' : 'Noch keine Angst.'; if (n.folge.at(-1) === k && n.folge.at(-2) === k) return `Das kennt ${e.n} jetzt.`; return ''; };
  function vorschlag() {
    const e = n.e, j = e.j, kann = k => !geht(k) && n.folge.at(-1) !== k; if (j.marke) return 'name'; if (kann('licht')) return 'licht'; if (j.stufe && weit(e, { x: j.heim[0], z: j.heim[1] }) < 13 && kann('gestalt')) return 'gestalt'; if (imLicht(e) && !j.stufe && kann('name')) return 'name'; if (j.wissen >= 3 && kann(j.w.furcht)) return j.w.furcht;
    const l = ['stille', 'schritte', 'laden', 'name'].filter(kann); return l[(n.ruf.length + n.l.length) % (l.length || 1)] || 'name';
  }
  function regie(k) {
    const e = n?.e; if (!jagd() || n.cd > 0 || ['gepackt', 'tot'].includes(e.j.z)) return false; if (e.j.w.nie) return furchtlos(e, k); const nein = geht(k); if (nein) { K.falsch(); sag(nein, 1.8); return false; } if (weit(e, P) > 17) { sag('Zu weit weg.', 1.6); return false; }
    const j = e.j, m = MITTEL[k], sah = sieht(e), noch = n.folge.at(-1) === k; A.blut(-m.blut); n.cd = 1.1; n.folge.push(k); n.ruf.push({ t: n.t, k }); j.letztes = k; j.arten = { ...j.arten, [k]: 1 }; if (j.marke) { K.whisper(e); erz(`„${vorname(e)}.“`, 1.6); los(e, 'kommt', [P.x, P.z]); return true; }
    let v = m.f * (j.w.furcht === k ? 1.8 : 1) * (noch ? .5 : 1) * (n.still > 0 && k !== 'stille' ? 2 : 1) * j.w.mut * (imLicht(e) ? .6 : 1) * (j.kennt && !j.stufe ? .75 : 1) * (j.licht ? .85 : 1.1); if (G.muster?.kennt(k)) { v *= .5; if (!n.sang) { n.sang = 1; spaeter(1.2, () => da() && erz(`${e.n} summt das Lied vom Markt. Es hilft.`, 2.6)); } } if (k !== 'stille' && n.still > 0) { n.still = 0; K.stille(1); } if (sah && !j.kennt) { entdeckt(e); v *= .3; }
    if (j.w.furcht === k && !j.traf) { j.traf = 1; FX()?.stern(e, 1); }
    const fest = ['starr', 'schluessel', 'versteckt'].includes(j.z);
    if (k === 'name') { K.whisper(P); erz(`„${vorname(e)} …“`, 1.8); if (!fest) { if (j.stufe < 2) { halt(e, 'horcht', 1.1, { x: P.x, z: P.z }); const p = [P.x, P.z]; if (j.w.art !== 'misstrauisch' || j.w.furcht === 'name' || Math.random() < .4) spaeter(1.1, () => { if (da() && n.l.includes(e) && j.z === 'horcht' && j.stufe < 2) { const d = weit(e, { x: p[0], z: p[1] }), q = Math.min(1, 6.5 / d); los(e, 'sucht', [e.x + (p[0] - e.x) * q, e.z + (p[1] - e.z) * q]); } }); } else los(e, 'flieht'); } }
    if (k === 'licht') { loesche(e); if (!fest && j.stufe < 2) halt(e, 'horcht', 2); }
    if (k === 'laden') { const t = O().tu.filter(t => t.art === 'haus').sort((a, b) => weit(a, e) - weit(b, e))[0]; K.laeden(t || e, 1); A.ruettel(.12); if (t) { W.blut?.staub?.(t.x - t.dx * .3, 1.6, t.z - t.dz * .3, 5, .9, [.2, .19, .17], .5); if (!fest) flucht(e, t, 'weicht', 2.4); } }
    if (k === 'schritte') { const a = Math.atan2(P.x - e.x, P.z - e.z); for (let i = 0; i < 5; i++) spaeter(i * .42, () => { if (da()) K.step(1, 'stein', { x: e.x + Math.sin(a) * (4.2 - i * .7), z: e.z + Math.cos(a) * (4.2 - i * .7) }); }); if (!fest) { e.tempo = TEMPO.eilt; if (j.z === 'geht' || j.z === 'horcht' || j.z === 'wartet') { los(e, 'eilt', j.zurueck ? j.heim : j.hin, 3.2); } } }
    if (k === 'gestalt') zeige(e, fest);
    if (k === 'freund') { if (!fest) G.grauen.ruft(e); return true; }
    if (k === 'stille') { K.stille(0); n.still = 4.5; if (!fest) halt(e, 'horcht', 2.6); }
    if (j.w.art === 'fromm' && j.furcht > 45 && j.stufe < 2 && !fest && Math.random() < .4) { halt(e, 'betet', 3); e.fig.spiel('beten', { neu: 1 }); }
    furcht(e, v); return true;
  }
  // Walburga fürchtet nichts mehr. Sie hat ihn schon gewickelt
  function furchtlos(e, k) { const j = e.j; n.cd = 1.6; n.folge.push(k); A.blut(-1); if (k === 'licht') { K.hauch(e); } else if (k === 'laden') K.laeden(e, 1); else K.whisper(P); halt(e, 'horcht', 2.4, P); j.mal = (j.mal || 0) + 1; const t = ['Ich weiß, dass du da bist, Junge.', 'Das konntest du mit sechs schon besser.', 'Bist du fertig? Es gibt noch Suppe.'][Math.min(2, j.mal - 1)]; spaeter(.7, () => { K.murmel(e.n, 5, e); erz(`${e.n}: „${t}“`, 3); if (j.mal >= 3) { j.fertig = 1; n.e = null; n.pause = 4; } }); return true; }
  const vorname = e => e.n.split(' ').at(e.j?.k?.startsWith('fd_') ? 0 : -1);
  // Vom Lärm weg, höchstens sieben Meter, dorthin, wo Platz ist
  function flucht(e, von, z, t) { const a0 = Math.atan2(e.x - von.x, e.z - von.z); for (const q of [0, .5, -.5, 1, -1, 1.5, -1.5]) for (const d of [7, 5, 3]) { const x = e.x + Math.sin(a0 + q) * d, y = e.z + Math.cos(a0 + q) * d; if (O().begehbar(O().I(x), O().J(y)) && O().freiSicht(e, { x, z: y }, true)) return los(e, z, [x, y], t); } weiter(e); }
  // Er steht vor ihr, obwohl er hinter ihr war: eine Gestalt im Nebel, einen Atemzug lang
  function zeige(e, fest) {
    const p = e.ziel || [e.x + Math.sin(e.ry) * 6, e.z + Math.cos(e.ry) * 6], a = Math.atan2(p[0] - e.x, p[1] - e.z); let x = 0, z = 0, gut = 0; for (const d of [6, 5, 4, 3]) { x = e.x + Math.sin(a) * d; z = e.z + Math.cos(a) * d; if (O().begehbar(O().I(x), O().J(z))) { gut = 1; break; } } if (!gut) return;
    const f = W.neu('held'); f.g.position.set(x, 0, z); f.g.rotation.y = a + Math.PI; n.gr.add(f.g); f.spiel('hypnose', { ein: .01 }); f.anim(.05, 0, A.zeit); const l = O().lampe(x + Math.sin(a) * 1.6, 1.4, z + Math.cos(a) * 1.6, 0x9fc4ff, 11, 7); l.wichtig = 8; A.lichtNeu(); K.bats(); FX()?.staub(x, z, 8); FX()?.stern({ x, z, fig: f }, 1);
    spaeter(1.15, () => { l.aus = 1; l.int = 0; A.lichtNeu(); FX()?.staub(x, z, 9); f.weg(); f.g.parent?.remove(f.g); }); if (!fest) { halt(e, 'horcht', .7, { x, z }); e.fig.spiel('schreck', { neu: 1 }); spaeter(.7, () => { if (da() && n.l.includes(e) && !['starr', 'gepackt'].includes(e.j.z)) flucht(e, { x, z }, 'dreht', 2.6); }); }
  }
  function auswahl() {
    const e = n.e, j = e.j; n.druck = 0; A.ringAuf(Object.keys(MITTEL).filter(kenne).map(k => { const m = MITTEL[k], x = geht(k); return ['r_' + k, m.n, x ? x.replace('.', '') : `${m.w} · ${m.blut}${j.wissen >= 3 && j.w.furcht === k ? ' · trifft' : ''}`]; }), `${e.n}<small>${['geht seinen Weg', 'hört etwas', 'läuft', 'rührt sich nicht'][j.stufe].replace('seinen Weg', 'weiter')}</small>`, k => { if (k && k.startsWith('r_')) { n.cd = 0; regie(k.slice(2)); } });
  }

  // ---------- Zupacken und entscheiden ----------
  // Wer ruhig ist und dich sieht, mit dem redet man. Alle anderen kann man greifen
  const packbar = e => { const j = e.j; if (weit(e, P) > 2.2 || j.z === 'gepackt') return false; return j.w.nie ? false : j.zug || j.folgt ? G.fremde.packbar(e) : j.marke ? j.z === 'starr' : !sieht(e) || j.stufe > 0; };
  // Beide Gesichter neben dem Ring: im Hochformat darüber, im Querformat links davon
  function griffKam(e, w) { const hoch = innerHeight > innerWidth, q = hoch ? 0 : .42; document.getElementById('ring').classList.add('seite'); kamera({ p: () => [e.x + Math.sin(w) * 1.75, 1.5, e.z + Math.cos(w) * 1.75], z: () => { const [x, y, z] = teil(e.fig, 4, 0, -.06, 0); return [x + Math.cos(w) * q, y - (hoch ? .30 : .02), z - Math.sin(w) * q]; }, f: hoch ? 50 : 36, atem: .012 }); }
  function packen(e) {
    const j = e.j; if (j.koeder) return G.fahndung.falle(e); if (j.falsch && j.stufe) return doppelt(e); if (j.silber && j.stufe > 1 && !j.silberWeg) return silber(e);
    if (j.mit && !j.seil) { j.mit.j.bei = null; j.mit.j.z = 'geht'; const b = j.mit; j.mit = null; gesicht(b); los(b, 'flieht'); } if (n.e !== e) { n.e = e; neu(e); } for (const q of n.l) if (q !== e && !q.j.fertig && !q.j.marke && !(j.seil && q.j.seil === j.seil) && weit(q, e) < 10 && sieht(q)) { gesicht(q); los(q, 'flieht'); } j.z = 'gepackt'; j.gt = -1; e.ziel = null; e.blick = null; e.starr = 0; G.fest = true; A.stickAus(); K.stille(0); K.gasp(); K.husch(); n.still = 0; const a = Math.atan2(e.x - P.x, e.z - P.z); e.ry = a; P.ry = a; P.x = e.x - Math.sin(a) * .62; P.z = e.z - Math.cos(a) * .62; e.fig.spiel(j.marke ? 'hypnose' : 'schreck', { neu: 1 }); loesche(e);
    const w = frei_(e.x, e.z, a, .5, 1.75, 1.5); griffKam(e, w); A.rot(.18); spaeter(.9, () => heim_() ? entscheide(e, true) : G.fremde.griff(e, () => entscheide(e, true)));
  }
  function entscheide(e, vorher) {
    const j = e.j, o = []; if (!da() || !n.l.includes(e)) return frei(); if (vorher) o.push(['trinken', 'Trinken', gueteWort(guete(e))]); if (!j.marke) o.push(['r_vergiss', 'Vergessen lassen', '8 Blut', 'schlaf'], ['r_marke', 'Zeichnen', j.wissen >= 3 ? 'kommt, wenn du rufst' : 'erst belauschen', 'wappen']); if (!j.marke && G.kerker?.KE().auf && G.kerker.frei() && !G.kerker.KE().kette && !L.wesen(j.k)?.nie) o.push(['r_mit', 'Mitnehmen', 'in den Kerker', 'kette']); o.push(['r_lass', j.marke ? 'Schlafen schicken' : 'Loslassen', '', 'schritt']);
    document.getElementById('ring').classList.add('seite');
    A.ringAuf(o, `${e.n}<small>${j.marke ? 'hört nur dich' : j.furcht > 66 ? 'atmet kaum noch' : j.furcht > 33 ? 'wagt nicht, sich umzudrehen' : 'steht ganz still'}</small>`, k => {
      document.getElementById('ring').classList.remove('seite'); if (k === 'trinken') { kamera(); G.fest = false; K.stille(1); const d = L.daten(j.k); G.stimmen.setze(d, j.marke ? 'liebe' : j.furcht > 25 ? 'angst' : G.stimmen.stimme(d, j.k)); d.st_ = 0; return A.trinken(e); }
      if (k === 'r_marke' && j.wissen < 3 || k === 'r_vergiss' && S().blut < 8) { K.falsch(); sag(k === 'r_marke' ? 'Du weißt zu wenig. Belausche jemanden, bevor du ihn zeichnest.' : 'Zu wenig Blut.', 2.6); return spaeter(.2, () => entscheide(e, vorher)); }
      if (k === 'r_vergiss') return vergiss(e); if (k === 'r_marke') return zeichne(e); if (k === 'r_mit') return mitnehmen(e); lass(e); });
  }
  const frei = () => { document.getElementById('ring').classList.remove('seite'); kamera(); G.fest = false; K.stille(1); };
  const guete = e => 40 + e.j.furcht * .4 + Object.keys(e.j.arten || {}).length * 5 + (e.j.hoff === 2 ? 14 : 0), gueteWort = g => g > 95 ? 'vollkommen' : g > 78 ? 'stark' : g > 58 ? 'warm' : 'dünn';
  // Nach Hause schicken: Die Figur geht ihren Weg, der Spieler hat wieder die Hand frei
  function entlasse(e, z = 'heim') { const j = e.j; j.z = 'x'; j.stufe = 0; j.furcht = Math.min(j.furcht, 30); j.kennt = 1; e.starr = 0; e.alarm = 0; j.zurueck = 1; e.fig.los(); los(e, z); if (z === 'heim') e.tempo = 1.1; j.fertig = 1; n.e = null; n.spur = []; n.ruf = []; n.folge = []; n.pause = 6; frei(); A.speichern(); }
  function lass(e) {
    const j = e.j, m = L.merk(j.k); m.nacht = S().tag; m.mittel = j.letztes; m.furcht = clamp(m.furcht + j.furcht * .6, 0, 100); m.mal++; if (j.marke) { e.fig.los(); return entlasse(e); } tat('verschont', e); mk(j.gebissen ? 0 : 2);
    if (j.gebissen) { m.narbe = 1; if (Math.random() < .5) { m.weiss.push({ n: S().tag, was: 'gesicht' }); } szene([ged(pick([`${e.n} geht, ohne sich umzusehen. Eine Hand liegt am Hals.`, `${e.n} zählt die Türen. Die eigene ist die vierte.`]))], () => entlasse(e), { mono: 1 }); } else szene([ged(pick([`Ich mache die Hände auf. ${e.n} rennt.`, `Drei Schritte. Dann erst kommt der Atem zurück.`]))], () => { entlasse(e, 'flieht'); });
  }
  // In den Kerker: Der Mensch verschwindet aus der Jagd, den Rest macht kerker.js
  function mitnehmen(e) { const j = e.j; tat('geholt', e); j.z = 'tot'; j.q.fort = 1; if (j.lampe) { j.lampe.int = 0; j.lampe.aus = 1; } n.l = n.l.filter(q => q !== e); n.e = null; n.spur = []; n.ruf = []; n.pause = 6; K.stille(1); G.kerker.mitnehmen(e); }
  function vergiss(e) { const j = e.j, m = L.merk(j.k); A.blut(-8); m.furcht = 0; if (m.weiss.some(w => w.was === 'gesicht')) G.fahndung?.senke(1, 'Ein Gesicht weniger im Kopf. Sie suchen dich weniger.'); m.weiss = m.weiss.filter(w => w.was !== 'gesicht'); m.mittel = ''; m.nacht = 0; tat('vergessen', e); K.hum(e); e.fig.spiel('hypnose', { neu: 1 }); szene([ged(`„${vorname(e)}. Du warst den ganzen Abend zu Hause.“`), { w: e.n, an: e, t: pick(['Ich war den ganzen Abend zu Hause.', 'Zu Hause. Ja. Es gab Suppe.']) }], () => entlasse(e)); }
  function zeichne(e) { const j = e.j, m = L.merk(j.k), erst = !S().f.gezeichnet; m.marke = 1; m.furcht = 0; m.weiss = []; S().f.gezeichnet = 1; tat('gezeichnet', e); K.seal?.(); A.rot(.4); mk(-3); szene([ged(`Ich sage leise: „${j.w.wunsch}“`), { w: e.n, an: e, t: 'Woher weißt du das?' }, erst ? KAS('Jetzt hört dieser Kopf auf dich. Sag nachts den Namen, dann kommt er.') : null], () => { sag(`${e.n} trägt dein Zeichen.`, 3); entlasse(e); }); }
  function silber(e) { const j = e.j; j.silberWeg = 1; j.stufe = 1; K.schnitt?.(); K.zisch?.(P); A.blitz(.6); A.schmerz(16, { x: e.x, z: e.z }); FX()?.funken(P.x, 1.3, P.z, 14, 'gold'); sag(L.frau(j.k) ? 'Eine Hutnadel. Silber.' : 'Ein Messer. Silber.', 3); j.furcht = 70; j.stufe = 2; gesicht(e); los(e, 'flieht'); P.x -= Math.sin(P.ry) * 1.4; P.z -= Math.cos(P.ry) * 1.4; }
  // Einmal in zwanzig Jagden erschrickt das Opfer den Jäger: Der echte Mensch lag die ganze Zeit im Bett
  function doppelt(e) { const j = e.j, x = e.x, z = e.z; j.q.fort = 1; const name = e.n; fort(e); G.fest = true; A.stickAus(); K.stille(0); FX()?.staub(x, z, 6); L.merk(j.k).doppelt = S().tag; spaeter(.5, () => { A.erz('Der Mantel ist leer.', 1.6); }); spaeter(2.4, () => { A.schreck('tot', null, 1); }); spaeter(4.4, () => { G.fest = false; K.stille(1); szene([ged(`${name} schläft seit Stunden. Ich höre das Herz durch die Wand.`), KAS('Und wem sind wir dann gefolgt?')], () => { O().gegner('ghul', x + .6, z + .4, null); A.speichern(); }); }); }

  // Nach dem Biss: Wer lebt, wird entlassen, vergisst oder trägt das Zeichen
  { const a = G.bissTeil; G.bissTeil = b => a(b) * (b.e.j?.z === 'gepackt' ? guete(b.e) / 60 : 1); }
  { const a = G.gebissen; G.gebissen = (e, gold) => { if (!e.j || e.j.z !== 'gepackt') return a?.(e, gold); const j = e.j, g = guete(e), l = L.LT(); j.gebissen = 1; j.gt = -4; l.beste = Math.max(l.beste, Math.round(g)); e.alarm = 0; e.starr = 99; if (g > 95 && gold) { S().seelen++; A.heil(999); sag('Vollkommen. +1 Seele', 3.5); K.macht?.(); } tat('schluck', e); spaeter(.3, () => { if (!da() || !n.l.includes(e)) return; G.fest = true; A.stickAus(); if (j.marke) return lass(e); const a = e.ry, w = frei_(e.x, e.z, a, .5, 1.75, 1.5); griffKam(e, w); entscheide(e, false); }); }; }
  { const a = G.gestorben; G.gestorben = e => { if (!e.j || !da()) return a?.(e); const j = e.j, m = L.merk(j.k); j.z = 'tot'; m.tot = S().tag; j.q.fort = 1; tat('getoetet', e); if (j.lampe) { j.lampe.int = 0; j.lampe.aus = 1; } e.ziel = null; e.fest = 1; const danach = f => G.grauen.tod(e, () => blick(e, f)); danach(fund => leiche(e, fund, () => { n.l = n.l.filter(q => q !== e); n.e = null; n.spur = []; n.ruf = []; n.pause = 5; a?.(e); A.speichern(); const f = G.nachTod; G.nachTod = null; if (f) spaeter(3, f); })); }; }

  // ---------- Der letzte Blick ----------
  // Die letzten dreißig Sekunden aus den Augen der Beute. Man läuft selbst, und man sieht sich selbst kommen
  function blick(e, fertig) {
    const j = e.j, T_ = 26, ab = Math.max(n.spur[0]?.t ?? n.t, n.t - T_), sp = n.spur.filter(q => q.t >= ab); if (sp.length < 20) return fertig(null); const s = S(), alt = { x: P.x, z: P.z, ry: P.ry, yaw: cv.yaw, fig: G.figur, kas: G.ohneKasimir, ns: s.nichtSpeichern }, w = j.w, o = O();
    G.fest = true; A.stickAus(); K.stille(0); A.lid(1, 5); s.nichtSpeichern = 1;
    spaeter(1.1, () => {
      const fern = q => Math.hypot(q.x - j.heim[0], q.z - j.heim[1]), p = sp.reduce((a, q) => fern(q) > fern(a) + .5 ? q : a, sp[0]), zu = sp.at(-1), er = o.person('held', 0, p.px, p.pz, { stumm: 1, fest: 1 }); er.fig.g.visible = false; e.fig.g.visible = false; e.weg_ = 1; G.figur = '!' + e.typ.slice(1); A.gestalt(); G.ohneKasimir = true; P.x = p.x; P.z = p.z; { const w = L.pfad(p.x, p.z, ...j.heim), q = w.find(q => Math.hypot(q[0] - p.x, q[1] - p.z) > 2) || w.at(-1) || [zu.x, zu.z]; P.ry = Math.atan2(q[0] - p.x, q[1] - p.z); } cv.yaw = P.ry + Math.PI; cv.pitch = .05;
      const li = o.lampe(P.x, 1.6, P.z, 0xffa050, 9, 8); li.wichtig = 9; A.lichtNeu(); const orte = [{ p: j.heim, art: 'tuer' }, { p: L.platz('U'), art: 'brunnen' }], fr = L.freunde(j.k)[0], fw = fr && L.wesen(fr); if (fw) orte.push({ p: L.platz(fw.von), art: 'freund', wer: fr });
      const hand = W.neu(G.figur).fackel, tor = W.schein(0xffb060, 1.5, .8); hand.removeFromParent(); n.gr.add(hand); hand.children.forEach(k => { if (k.isSprite) k.visible = false; }); const flamme = [[0xffe2a0, .10, .24, 1], [0xff9a3c, .19, .34, .8], [0xff6a20, .42, .42, .4]].map(([f, w, h, a]) => { const s = W.schein(f, 1, a); s.scale.set(w, h, 1); s.position.set(0, 0, .56); hand.add(s); s.gr = [w, h]; return s; }); tor.position.set(j.heim[0], 2.5, j.heim[1]); n.gr.add(tor);
      n.blick = { hand, flamme, tor, e, er, t: 0, ab, ende: T_ + 6, ruf: n.ruf.filter(q => q.t >= ab - 1).map(q => ({ ...q })), li, orte, alt, fund: null, ht: 0, st: 0, fertig, z: 'lauf' }; P.fig.g.visible = false; G.ich = true; G.kam = c => { const b = n?.blick; if (!b) return; const y = 1.58 + Math.sin(A.zeit * (P.v > .5 ? 11 : 2.2)) * (P.v > .5 ? .035 : .008), k = cv.yaw + Math.PI, h = -cv.pitch * .8; c.position.set(P.x, y, P.z); c.lookAt(P.x + Math.sin(k) * Math.cos(h), y + Math.sin(h), P.z + Math.cos(k) * Math.cos(h)); inDerHand(c, b); };
      G.fov = innerHeight > innerWidth ? 74 : 60; A.lid(0, 3); K.stille(1); G.fest = false; A.hud(); erz(`${vorname(e)}. Eine halbe Minute früher.`, 3); spaeter(2.6, () => erz('Dort brennt Licht. Lauf nach Hause.', 2.4));
    });
  }
  // Die Fackel links unten im Bild, wie in der eigenen Hand. Sie zittert mit
  const hv = new THREE.Vector3(), hq = new THREE.Quaternion(), he = new THREE.Euler();
  function inDerHand(c, b) {
    c.updateMatrixWorld(true); const hk = innerWidth < innerHeight, z = .006 + b.t * .0005; hv.set((hk ? -.17 : -.40) + Math.sin(A.zeit * 23) * z, -.40 + Math.sin(A.zeit * (P.v > .5 ? 11 : 2)) * .014, -.62).applyMatrix4(c.matrixWorld); b.hand.position.copy(hv); he.set(-1.25, .12, 0); b.hand.quaternion.copy(c.quaternion).multiply(hq.setFromEuler(he)); b.hand.visible = b.z === 'lauf'; b.flamme.forEach((s, i) => { const q = 1 + Math.sin(A.zeit * (17 + i * 5) + i) * .14 + Math.sin(A.zeit * 41 + i * 2) * .08; s.visible = b.li.int > 0; s.scale.set(s.gr[0], s.gr[1] * q, 1); s.position.z = .45 + s.gr[1] * q * .2; });
  }
  function blickSchritt(dt) {
    const b = n.blick, er = b.er; b.t += dt; b.e.fig.g.visible = n.herz.visible = false; if (b.z !== 'lauf') return; if ((b.ht -= dt) < 0) { b.ht = Math.max(.34, .95 - b.t * .026); K.heart(.9); A.weh(.10 + b.t * .008); } b.li.x = P.x + Math.sin(P.ry) * .4; b.li.z = P.z + Math.cos(P.ry) * .4;
    for (const r of b.ruf) if (!r.an && b.t >= r.t - b.ab) { r.an = 1; const a = cv.yaw, hinten = { x: P.x + Math.sin(a) * 4, z: P.z + Math.cos(a) * 4 }; if (r.k === 'name') { K.whisper(hinten); erz(`„${vorname(b.e)} …“`, 1.6); } if (r.k === 'licht') { b.li.int = 0; A.lichtNeu(); K.hauch(hinten); } if (r.k === 'laden') { K.laeden(hinten, 1); A.ruettel(.2); } if (r.k === 'schritte') for (let i = 0; i < 5; i++) spaeter(i * .4, () => K.step(1.2, 'stein', hinten)); if (r.k === 'stille') { K.stille(0); spaeter(2.2, () => K.stille(1)); } if (r.k === 'gestalt') erscheine(b, Math.PI, 5.5, 1); }
    for (const q of b.orte) if (!b.fund && b.t > 4 && Math.hypot(q.p[0] - P.x, q.p[1] - P.z) < 1.9) { b.fund = q; K.fund?.(); A.blitz(.3); erz(q.art === 'tuer' ? 'Der Schlüssel liegt immer unter dem dritten Stein.' : q.art === 'brunnen' ? 'Unter dem Brunnenrand steckt ein Beutel. Für später.' : `Wenn ${L.name(q.wer)} aufmacht, sage ich endlich alles.`, 3); if (q.art !== 'brunnen') K.knock(3, P); }
    // Er kommt. Nicht schnell. Er muss nicht schnell sein
    if (b.t > 13) { if (!b.st) { b.st = 1; er.x = P.x + Math.sin(cv.yaw) * 13; er.z = P.z + Math.cos(cv.yaw) * 13; er.fig.g.visible = true; K.stille(0); erz('Hinter dir.', 1.6); K.step(1.2, 'stein', er); spaeter(1.2, () => K.stille(1)); } if ((b.stT = (b.stT || 0) - dt) < 0) { b.stT = .5; K.step(1.1, 'stein', er); } const d = weit(er, P), a = Math.atan2(P.x - er.x, P.z - er.z), v = 2.6 + (b.t - 13) * .22; er.ry = a; er.x += Math.sin(a) * v * dt; er.z += Math.cos(a) * v * dt; er.v = v; if (d < 1.5 || b.t > b.ende) ergriffen(b); }
  }
  function erscheine(b, w, d, sek) { const er = b.er, a = cv.yaw + w, vor = b.st; er.x = P.x + Math.sin(a) * d; er.z = P.z + Math.cos(a) * d; er.ry = a + Math.PI; er.fig.g.visible = true; K.stich(.5); if (!vor) spaeter(sek, () => { if (n?.blick === b && !b.st) er.fig.g.visible = false; }); }
  function ergriffen(b) {
    const er = b.er; b.z = 'aus'; G.fest = true; A.stickAus(); K.stille(0); const a = Math.atan2(er.x - P.x, er.z - P.z); er.x = P.x + Math.sin(a) * 1.05; er.z = P.z + Math.cos(a) * 1.05; er.ry = a + Math.PI; er.fig.g.visible = true; b.li.int = 7; b.li.color = 0xbcd0ff; A.lichtNeu(); const k0 = cv.yaw + Math.PI, t0 = b.t;
    kamera({ p: () => [P.x, 1.52, P.z], z: () => { const k = clamp((b.t - t0) / .5, 0, 1), q = k0 + wd(a, k0) * k, h = teil(er.fig, 4, 0, .01, 0); return k < 1 ? [P.x + Math.sin(q), 1.52 + (h[1] - 1.52) * k, P.z + Math.cos(q)] : h; }, ich: 1, f: 46, atem: .02 }); W.sk?.miene?.(er.fig, { laecheln: .5 }); er.fig.spiel('hypnose');
    folge([1.7, () => { K.whisper(P); erz(`„${vorname(b.e)}.“`, 1.4); }], [1.3, () => { W.sk?.miene?.(er.fig, { kiefer: .9, zorn: .3 }); K.bite(); A.rot(.8); }], [.35, () => { A.lid(1, 9); K.heart(1); }], [1.1, () => K.heart(.5)], [1.6, () => zurueck(b)]);
  }
  function zurueck(b) {
    const { alt, e, er } = b, s = S(); O().persoenlich(er); b.hand.removeFromParent(); b.tor.removeFromParent(); b.li.aus = 1; b.li.int = 0; A.lichtNeu(); G.figur = alt.fig; A.gestalt(); G.ohneKasimir = alt.kas; P.x = alt.x; P.z = alt.z; P.ry = alt.ry; cv.yaw = alt.yaw; if (alt.ns) s.nichtSpeichern = alt.ns; else delete s.nichtSpeichern; n.blick = null; e.fig.g.visible = true; kamera(); A.lid(0, 2); K.stille(1); G.fest = false; b.fertig(b.fund);
  }
  // Wechselt der Ort mitten im Blick, wird alles zurückgestellt, sonst speichert das Spiel nie wieder
  function blickAb() { const b = n?.blick; if (!b) return; G.figur = b.alt.fig; A.gestalt(); G.ohneKasimir = b.alt.kas; if (b.alt.ns) S().nichtSpeichern = b.alt.ns; else delete S().nichtSpeichern; n.blick = null; kamera(); A.lid(0, 3); K.stille(1); G.fest = false; }
  // Was bleibt: ein Fund aus dem letzten Blick und ein Körper auf der Straße
  function leiche(e, fund, fertig) {
    const j = e.j, s = S(), l = []; if (fund) { const m = 14 + (Math.random() * 16 | 0); if (fund.art === 'tuer') { s.muenzen = (s.muenzen || 0) + m; l.push(ged('Der dritte Stein ist locker.'), ged(`Darunter liegen ein Schlüssel und ${m} Münzen.`)); } if (fund.art === 'brunnen') { s.phiolen++; s.muenzen = (s.muenzen || 0) + 6; l.push(ged('Am Brunnenrand steckt ein Beutel. Eine Phiole, sechs Münzen, ein Kamm.')); } if (fund.art === 'freund') { s.geheim++; if (s.bs) s.bs.wissen = (s.bs.wissen || 0) + 1; l.push(ged(j.w.geheim)); } }
    szene(l, () => wahl(e.n, 'Die Straße ist leer. Noch.', [['Liegen lassen', 'Der Morgen findet, was hier liegt.'], ['Forttragen', S().blut < 8 ? 'Dafür fehlt dir Blut.' : '8 Blut. Morgen fehlt nur jemand.', 'red', S().blut < 8], ['An den Waldrand legen', S().blut < 4 ? 'Dafür fehlt dir Blut.' : '4 Blut. Und eine Pfote in den Staub drücken.', '', S().blut < 4]], k => { const t = s.mu.taten.at(-1); if (k) { A.blut(k === 1 ? -8 : -4); K.nebel?.(); FX()?.staub(e.x, e.z, 12); O().persoenlich(e); L.merk(j.k)[k === 1 ? 'spurlos' : 'wald'] = 1; if (t?.wer === j.k) t[k === 1 ? 'spurlos' : 'wald'] = 1; if (k === 2) { L.merk(j.k).gefunden = s.tag; if (t?.wer === j.k) { t.i = 4; t.j = 18; } } } else { L.merk(j.k).gefunden = s.tag; verdacht(10); } fertig(); }), { mono: 1 });
  }

  // ---------- Buch der Taten ----------
  function tat(art, e) { const s = S(), m = s.mu ||= {}; m.taten ??= []; m.taten.push({ n: s.tag, ort: O().rid, ...(heim_() ? {} : { weg: 1 }), wer: e.j.k, frau: L.frau(e.j.k) ? 1 : 0, art, x: Math.round(e.x), z: Math.round(e.z), i: O().I(e.x), j: O().J(e.z), uhr: G.muster?.uhrzeit(), mittel: [...Object.keys(e.j.arten || {}).filter(k => k !== e.j.letztes), ...e.j.letztes ? [e.j.letztes] : []], zeugen: O().npcs.filter(q => q !== e && q.p && !q.liegt && weit(q, e) < 11).map(q => q.p).slice(0, 3) }); if (m.taten.length > 60) m.taten.shift(); if (art !== 'schluck') L.LT().jagden++; if (!heim_()) G.fremde.tat(art, e); }

  // ---------- Jeder Augenblick ----------
  function schritt(dt) {
    if (!da()) { G.grauen.abbruch(); blickAb(); n = null; G.schulter = 0; return; } n.t += dt; n.cd -= dt; if (n.still > 0 && (n.still -= dt) <= 0) K.stille(1); if (n.pause > 0) n.pause -= dt; if (n.blick) return blickSchritt(dt); if (G.grauen.schritt(dt)) { n.herz.visible = false; return; } if (A.sz || A.modus !== 'spiel') { n.herz.visible = false; for (const e of n.l) if (e.ziel && !G.fest) e.x += 0; return; }
    for (const e of [...n.l]) {
      const j = e.j; if (e.fig.fackel) { e.fig.fackel.visible = j.z !== 'gepackt' && j.z !== 'tot'; e.fig.g.userData.f.visible = !!j.licht; } if (j.z === 'tot') continue; if (j.z === 'gepackt') { if (!G.fest && A.modus === 'spiel' && (j.gt = (j.gt || 0) + dt) > .7) { j.gt = 0; j.z = 'x'; e.starr = 0; los(e, 'flieht'); } continue; } G.grauen.hoffe(e, dt); gehe(e, dt); if (!n || !n.l.includes(e)) continue; const l = j.lampe; l.x = e.x + Math.sin(e.ry - .5) * .5; l.z = e.z + Math.cos(e.ry - .5) * .5; if (j.licht) l.int = 9 + Math.sin(n.t * 11 + e.x) * .8;
      if (!j.licht && !j.marke) { j.dunkel = (j.dunkel || 0) + dt; if (j.dunkel > 6.5 && j.stufe < 2 && ['geht', 'heim', 'horcht'].includes(j.z)) { halt(e, 'zuendet', 1.4); K.zunder?.(e); j.dunkel = 0; } }
      if (j.furcht > 0) furcht(e, -(imLicht(e) ? 3.2 : j.licht ? 1.1 : .4) * (j.stufe > 1 ? .4 : 1) * dt);
      if (!j.fertig && !j.zug && !j.folgt && !j.marke && !j.kennt && !['starr', 'versteckt', 'faellt', 'gepackt', 'x'].includes(j.z)) { if (G.blick.auge(e, dt, { weit: j.licht ? 7.5 : 4.6, winkel: 1.05, kegel: 0, taub: 1 }) >= 1) { G.blick.ruhe_(e); entdeckt(e); } } if (j.kennt && !j.stufe && weit(e, P) > 9 && (j.vergisst = (j.vergisst || 0) + dt) > 5) { j.kennt = 0; j.vergisst = 0; }  if (!j.fertig && !j.marke && G.blick.laut() > 1 && !j.zug && weit(e, P) < 6 && ['geht', 'wartet', 'heim'].includes(j.z) && !(j.hoert > n.t)) { j.hoert = n.t + 4; furcht(e, 6); halt(e, 'horcht', 1.4, { x: P.x, z: P.z }); }
      if (j.stufe) { const g = O().npcs.find(q => q.p === 'gregor'); if (g && weit(g, e) < 4 && !j.gerettet) { j.gerettet = 1; erz(`${e.n}: „Gregor! Da hinten! Da ist etwas!“`, 3); A.verdacht(12); g.blick = null; g.ziel = [P.x, P.z]; g.tempo = 2.6; furcht(e, -50); if (n.e === e) tat('entkommen', e); } }
      atmen(e, dt);
    }
    // Wen jage ich? Den Nächsten, auf den ich schaue. Sobald die Angst anfängt, bleibt es dabei
    if (n.e && (!n.l.includes(n.e) || weit(n.e, P) > 26)) { n.e = null; n.spur = []; n.ruf = []; n.folge = []; } if (!(n.pause > 0) && (n.wahlT = (n.wahlT || 0) - dt) < 0 && (!n.e || !n.e.j.stufe && !n.folge.length) && !feind()) { n.wahlT = .4; const w = e => weit(e, P) * (1 + .5 * Math.abs(wd(Math.atan2(e.x - P.x, e.z - P.z), cv.yaw + Math.PI))), b = n.l.filter(e => !e.j.fertig && !e.j.bei && (!e.j.zug || G.fremde.packbar(e, 1)) && (!e.j.w.nie || S().f.jagd1) && weit(e, P) < 15 && O().freiSicht(e, P)).sort((a, b) => w(a) - w(b))[0]; if (b && b !== n.e && (!n.e || w(b) < w(n.e) * .6)) { n.e = b; neu(b); } }
    ueberSchulter(dt); const e = n.e; n.herz.visible = !!e && e.j.z !== 'gepackt'; if (!e) return; const j = e.j; if ((n.st = (n.st || 0) - dt) < 0) { n.st = .25; n.spur.push({ t: n.t, x: e.x, z: e.z, px: P.x, pz: P.z }); if (n.spur.length > 160) n.spur.shift(); }
    { const s = .62 - j.furcht * .0038 - (weit(e, P) < 6 ? .04 : 0); n.puls = (n.puls || 0) + dt; if (n.puls > s * 1.35) { n.puls = 0; const d = weit(e, P); if (d < 18) K.heart(clamp(.75 - d * .032, .08, .7)); } const k = Math.max(0, 1 - n.puls * 4.5); n.herz.position.set(e.x, (j.z === 'starr' || j.z === 'versteckt' ? .72 : 1.18) * (e.fig.g.scale.y || 1), e.z); n.herz.scale.setScalar(.34 + k * (.3 + j.furcht * .003)); n.herz.material.opacity = .35 + k * .6; n.herz.material.color.setHex(j.marke ? 0xff9ab0 : 0xff2030); }
    // Belauschen: nah dran, ungesehen. Drei Dinge nacheinander
    if (!G.fest && !j.marke && j.wissen < 3 && !j.stufe && weit(e, P) < 9.5 && !j.kennt && G.blick.laut() < 2) { j.wt += dt; if (j.wt > 2.8) { j.wt = 0; j.wissen++; if (j.wissen === 2) L.merk(j.k).wunsch = 1; erz([j.w.warum, `Ein Wunsch: ${j.w.wunsch.charAt(0).toLowerCase() + j.w.wunsch.slice(1)}`, j.w.angst][j.wissen - 1], 3); if (j.wissen === 3) { K.ziel?.(1); if (!S().f.jagd2) { S().f.jagd2 = 1; spaeter(2.6, () => da() && sag(kenne('laden') ? 'Der rote Knopf macht Angst. Halten zeigt alle Künste.' : 'Jetzt. Der rote Knopf unten.', 4)); } } } }
    if (n.druck && (n.dt += dt) > .34 && jagd()) auswahl();
  }
  // Über die Schulter: Die Kamera rückt zur Seite, damit die Figur die Beute nicht verdeckt. Steht dort eine Wand, nimmt sie die andere
  function ueberSchulter(dt) {
    const w = innerWidth < innerHeight ? .52 : .85, cy = Math.cos(cv.yaw), sy = Math.sin(cv.yaw); if ((n.schT = (n.schT || 0) - dt) < 0) { n.schT = .4; const frei = q => O().kamera(P.x, 1.7, P.z, cy * q, 0, -sy * q, 1.6) >= 1.5; n.sch = !n.e ? 0 : frei(n.sch || 1) ? n.sch || 1 : frei(-(n.sch || 1)) ? -n.sch || -1 : 0; }
    G.schulter = (G.schulter || 0) + ((n.sch || 0) * w - (G.schulter || 0)) * Math.min(1, dt * 2.2); if (Math.abs(G.schulter) < .01) G.schulter = 0;
  }
  function neu(e) {
    const s = S(); n.spur = []; n.ruf = []; n.folge = []; if (e.j.marke) return void sag(`${e.n} trägt dein Zeichen. Ein Wort genügt.`, 3); if (s.f.jagd1) return; s.f.jagd1 = 1; 
    szene([KAS('Siehst du die Fackel? Sie geht allein.'), du('Ich will nur trinken.'), KAS('Das wollte der am ersten Abend auch.'), KAS('Geh hinterher. Und hör erst einmal zu.')], null);
  }
  // Kalter Atem, Zittern, Stolpern: Furcht ist kein Balken
  function atmen(e, dt) {
    const j = e.j, f = j.furcht / 100; if ((j.ht -= dt) < 0) { j.ht = 2.6 - f * 1.9; if (weit(e, P) < 14 && j.z !== 'versteckt' || j.z === 'versteckt' && Math.random() < .6) { const p = teil(e.fig, 4, Math.sin(e.ry) * .16, -.04, Math.cos(e.ry) * .16); W.blut?.wolke?.(p[0], p[1], p[2], { s: .10 + f * .07, a: .16 + f * .12, c: [.62, .68, .74], l: .8 + f * .4, wx: 1.6 }); if (f > .5) K.hauch(e); } }
    if (f > .3 && !e.ziel) { e.fig.g.position.x += Math.sin(n.t * 61) * .006 * f; e.fig.g.rotation.z = Math.sin(n.t * 47) * .012 * f; } else e.fig.g.rotation.z = 0;
  }

  // ---------- Knöpfe ----------
  // Der große Knopf wird während der Jagd zum Regieknopf: antippen nimmt das Passende, halten zeigt alle
  const hit = document.getElementById('hit'), klinge = hit.firstElementChild; let zeigt = '';
  function knopf() { const an = jagd() && weit(n.e, P) < 17 && !['gepackt', 'tot'].includes(n.e.j.z) && (n.e.j.wissen > 0 || n.e.j.stufe || n.e.j.marke || n.e.j.kennt), k = an ? vorschlag() : ''; if (an) { G.schussNeu = MITTEL[k].n; if (zeigt !== k) { zeigt = k; const d = document.createElement('div'); d.innerHTML = MITTEL[k].i; hit.replaceChild(d.firstElementChild, hit.firstElementChild); } } else if (zeigt) { zeigt = ''; G.schussNeu = null; hit.replaceChild(klinge, hit.firstElementChild); } if (n) n.k = k; return an; }
  { const a = G.hieb; G.hieb = () => { if (!n?.k || !jagd()) return a?.() || false; n.druck = 1; n.dt = 0; return true; }; }
  const lose = () => { if (!n?.druck) return; n.druck = 0; if (n.k && jagd()) regie(n.k); }; addEventListener('pointerup', lose); addEventListener('pointercancel', () => { if (n) n.druck = 0; }); addEventListener('keyup', e => { if ([' ', 'j'].includes(e.key.toLowerCase())) lose(); });
  { const a = G.vorrang; G.vorrang = () => { const g = a?.(); if (g || !da()) return g || null; if (n.blick) return [null, null]; if (!ruhig()) return null; const e = n.l.filter(e => !e.j.fertig && packbar(e)).sort((a, b) => weit(a, P) - weit(b, P))[0]; return e ? ['Zupacken', () => packen(e), 'rot'] : null; }; }

  // ---------- Haken ----------
  { const a = G.bevoelkern; G.bevoelkern = r => { a(r); blickAb(); n = null; G.schulter = 0; if (O().rid === r && O().id === 'welt' && A.nacht() && (r === 'dorf' ? L.offen() : G.fremde?.offen(r))) { aufstellen(); if (r !== 'dorf') G.fremde.bereit(); } }; }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (!S()) return; if (!n) return void G.grauen.schritt(dt); schritt(dt); knopf(); }; }
  { const a = G.blutTempo; G.blutTempo = () => n?.blick ? .52 : a(); }
  { const a = G.rede; G.rede = e => { const m = e.p && S().lt?.p?.[e.p]; if (m?.doppelt && S().phase === 'tag' && S().tag - m.doppelt <= 2) { m.doppelt = 0; return [{ w: e.n, an: e, t: 'Gestern Nacht? Da lag ich im Bett. Warum fragst du?' }]; } return a?.(e); }; }
  { const a = G.lade; G.lade = () => { if (n?.blick) { G.kam = null; G.ich = false; G.figur = null; G.ohneKasimir = false; } n = null; a?.(); }; }

  // Vom Fenster zurück: Die Tür geht von innen auf, und jemand kommt heraus
  function oeffnet(k, f, arten) { if (!n) aufstellen(); const e = einer({ k, ab: 0 }, k, 0), j = e.j, aus = P.ry + Math.PI; j.q = L.heute().find(q => q.k === k) || j.q; e.x = P.x + Math.sin(aus) * .8; e.z = P.z + Math.cos(aus) * .8; j.furcht = f; j.stufe = f > 66 ? 2 : 1; j.wissen = 3; j.arten = arten; j.silber = j.falsch = 0; j.letztes = Object.keys(arten).at(-1); packen(e); }

  // Die erste Jagd: Das Ziel oben sagt immer nur den nächsten Schritt
  const ERST = { name: 'Tippe auf „Flüstern“. Lock dein Opfer ins Dunkle.', licht: 'Tippe auf „Auslöschen“. Nimm deinem Opfer das Licht.' };
  const erste = () => da() && heim_() && !n.blick && !(S().lt?.jagden > 0) && !S().f.jagdGut && n.e && !n.e.j.marke && !['gepackt', 'tot', 'x'].includes(n.e.j.z);
  { const a = G.ziel; G.ziel = () => { if (!S() || !erste()) { if (G.leuchte === 'hit') G.leuchte = ''; return a(); } const e = n.e, j = e.j, d = weit(e, P), z = { r: 'dorf', e }; G.leuchte = !j.stufe && j.wissen > 2 && !j.kennt && d < 13 ? 'hit' : G.leuchte === 'hit' ? '' : G.leuchte;
    if (j.stufe && !sieht(e) || packbar(e)) return [d < 2.3 ? 'Jetzt. Tippe auf „Zupacken“.' : 'Komm von hinten heran und pack zu.', z, '']; if (j.kennt && !j.stufe) return ['Du bist aufgefallen. Geh ein Stück weg und fang neu an.', z, '']; if (j.wissen > 2) return [ERST[vorschlag()] || `Tippe auf „${MITTEL[vorschlag()].n}“. Mach deinem Opfer Angst.`, z, '']; return [d > 9 ? 'Folge der Fackel, aber duck dich.' : `Bleib nah und hör zu (${j.wissen} von 3).`, z, '']; }; }
  { const a = G.gebissen; G.gebissen = (e, gold) => { if (e.j) S().f.jagdGut = 1; return a?.(e, gold); }; }

  return { get n() { return n; }, heim: e => { if (n?.l.includes(e)) { e.j.zurueck = 1; e.j.z = 'x'; los(e, 'flieht'); } }, oeffnet, regie, MITTEL, packen, guete, vorschlag, aufstellen, furcht, blick, los, halt, sieht, gesicht, einer, griffKam };
};
