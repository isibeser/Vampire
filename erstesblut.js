if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Kapitel 2, das erste Blut. Gebaut nach PROMPT-SZENEN.md, Szene 6.
// Frage: Tut er es? Ott will ihn wärmen. Der Held will gehen. Der Hunger will trinken.
// Das Bild, das bleibt: Ott hält ihm seinen Schal hin, und die Hand nimmt nicht den Schal.
window.baueErstesBlut = function (A, G, H) {
  const { THREE, W, K, P, denkt, spaeter, szene, wahl, fundBlatt } = A, { folge, teil, puls, frei_, gehen, auf, haltung, du, ged, KAS, innen, EW, M } = H, O = () => A.ort, S = () => A.S;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), misch = (a, b, k) => a + (b - a) * k, hoch = () => innerHeight > innerWidth;
  let n = {}, t = 0; const HALS = 3;
  // Nach einem Schnitt stehen die Figuren erst im nächsten Bild am neuen Ort. Darum setzt die Kamera einen Wimpernschlag später noch einmal neu an
  let kn = 0; function kamera(q) { H.kamera(q); const k = ++kn; if (q) spaeter(.07, () => { if (k === kn) H.kamera(q); }); }

  // ---------- Der Schal ----------
  // Ein gestrickter Schlauch mit flachem Querschnitt. rot: 0 bis 1, wie viel davon nass ist
  let wolle = null; const stoff = () => wolle ||= O().kul ? W.kulisse.licht(new THREE.MeshStandardMaterial({ name: 'schal', vertexColors: true, roughness: .95, side: THREE.DoubleSide }), { glanz: .25 }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.DoubleSide });
  function strick(pfad, breit, w = .11, d = .014, rot = () => 0) {
    const c = new THREE.CatmullRomCurve3(pfad.map(p => V(...p)), false, 'centripetal'), nu = 150, nv = 72, po = [], co = [], ix = [], f = new THREE.Color(), hell = new THREE.Color(0xc9bda2), dunkel = new THREE.Color(0x3f4a40), blut = new THREE.Color(0xa30a14), p = V(), ta = V(), no = V(), lang = c.getLength();
    for (let i = 0; i <= nu; i++) { const u = i / nu; c.getPointAt(u, p); c.getTangentAt(u, ta); const b = V(...breit(u)); b.addScaledVector(ta, -b.dot(ta)).normalize(); no.crossVectors(ta, b).normalize(); const knick = 1 - .12 * Math.sin(u * 23), rand = Math.min(u, 1 - u) * lang, streif = rand > .035 && rand < .055 || rand > .070 && rand < .090 ? 1 : 0;
      for (let j = 0; j <= nv; j++) { const a = j / nv * 6.2832, q = Math.cos(a), rippe = 1 + .35 * Math.cos(q * 26), h = Math.sin(a) * d * rippe * (1 + .5 * Math.sin(u * 17 + q * 2)); po.push(p.x + b.x * q * w / 2 * knick + no.x * h, p.y + b.y * q * w / 2 * knick + no.y * h, p.z + b.z * q * w / 2 * knick + no.z * h);
        const r = clamp(rot(u, q) + .25 * Math.sin(u * 40 + q * 5) * (rot(u, q) > .02 ? 1 : 0), 0, 1); f.copy(streif ? dunkel : hell).multiplyScalar(.66 + .22 * Math.cos(q * 26) + .12 * Math.cos(u * 620 + Math.cos(q * 26) * 1.5)).lerp(blut, r); co.push(f.r, f.g, f.b); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(po, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, stoff()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
  }
  // Um den Hals gelegt, beide Enden vorn. Hängt am Brustknochen und macht jede Bewegung mit
  function umlegen(e, rot) {
    const f = e?.fig, k = f?.m?.k?.[HALS]; if (!k) return null; const o = [], y0 = k[1] + .012; o.push([.060, y0 - .27, .150], [.058, y0 - .15, .150], [.066, y0 - .04, .118]); for (let i = 0; i <= 10; i++) { const a = 1.05 - i / 10 * 6.2832 * 1.02; o.push([Math.sin(a) * .088, y0 + .012 * Math.cos(a * .5) + i * .002, Math.cos(a) * .098 + .006]); } o.push([-.030, y0 - .07, .140], [-.045, y0 - .16, .155], [-.042, y0 - .23, .155]);
    const m = strick(o.map(q => [q[0] - k[0], q[1] - k[1], q[2] - k[2]]), u => u < .16 || u > .86 ? [1, 0, 0] : [0, 1, .15], .070, .014, rot); f.kn[HALS].add(m); W.tinte?.(m); return m;
  }
  const ab = q => { q?.parent?.remove(q); q?.geometry.dispose(); };

  // ---------- Weggehen ----------
  // Er geht, man sieht sein Gesicht, hinter ihm wird Otts Licht kleiner. Ein Lidschlag. Er steht hinter Ott
  function weggehen() {
    const m = M(), e = m.ott, d = Math.hypot(P.x - e.x, P.z - e.z) || 1, v = [(P.x - e.x) / d, (P.z - e.z) / d]; m.zug = 1; m.ottZu = 1; m.tatDa = 0; G.fest = true; G.ohneKasimir = true; A.stickAus(); P.ry = Math.atan2(v[0], v[1]);
    kamera({ p: () => [P.x + v[0] * 1.45 + v[1] * .30, 1.60, P.z + v[1] * 1.45 - v[0] * .30], z: () => teil(P.fig, 4, 0, -.03, 0), f: hoch() ? 44 : 32, atem: .012 }); gehen(P.x + v[0] * 3.1, P.z + v[1] * 3.1, 3.4, () => 0);
    denkt('Ich gehe. Ich gehe einfach nach Hause.', 2.6); for (const [s, l] of [[.4, .4], [1.3, .6], [2.0, .8], [2.6, 1]]) spaeter(s, () => K.heart(l));
    folge([3.0, () => { A.lid(1, 9); K.stille(0); }], [.5, () => { m.gang = null; blut(e, 1); }]);
  }

  // ---------- Vor Ott ----------
  // Während des Lidschlags rückt Ott dorthin, wo ringsum kein Grabstein die Sicht nimmt
  function platz(e) {
    const o = O(), st = o.ob.filter(q => !q.weg && (q.fest || q.art === 'grab')).map(q => [q.x, q.z - (q.art === 'grab' ? .6 : 0)]); let b = null, w = -1e9; const i_ = x => Math.round((x - o.X(0)) / (o.X(1) - o.X(0))), j_ = z => Math.round((z - o.Zz(0)) / (o.Zz(1) - o.Zz(0)));
    for (let a = -8; a <= 8; a++) for (let c = -8; c <= 8; c++) { const x = e.x + a * .5, z = e.z + c * .5; let gut = 1; for (const [dx, dz] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) if (!o.begehbar(i_(x + dx), j_(z + dz))) gut = 0; if (!gut) continue; const frei = Math.min(2.4, ...st.map(q => Math.hypot(q[0] - x, q[1] - z))), p = frei * 3 - Math.hypot(a, c) * .22; if (p > w) { w = p; b = [x, z]; } } return b || [e.x, e.z];
  }
  function blut(e, gegangen) {
    const m = M(); m.ottZu = 1; G.fest = true; G.ohneKasimir = true; A.stickAus(); e.fest = 1; e.ziel = null; e.blick = null; const a0 = Math.atan2(e.x - P.x, e.z - P.z); [e.x, e.z] = platz(e); const w = frei_(e.x, e.z, a0 + Math.PI, 0, 1.4), a = w + Math.PI;
    n = { e, a, v: [Math.sin(a), Math.cos(a)], r: [-Math.cos(a), Math.sin(a)] }; if (!P.fig.haende) W.sk.haende?.(P.fig, { detail: .9, naegel: 1 }); W.sk.haende?.(e.fig, { detail: .9 }); n.schal = m.schal; stelle(.62); e.ry = a; K.stille(0); A.zustand('adern', .22, 2);
    // Durch seine Augen: Otts Nacken, eine Unterarmlänge entfernt
    kamera({ p: () => [P.x, 1.62, P.z], z: () => [e.x, 1.40, e.z], ich: 1, f: hoch() ? 44 : 38, atem: .010 }); A.lid(0, 7); K.stich(.45); A.ruettel(.12); licht(-.9, .2, 2.1, 5);
    folge([.5, () => denkt(gegangen ? 'Ich bin doch weggegangen.' : 'Nach Hause. Ich wollte nach Hause.', 2.2)], [.8, () => K.heart(.8)], [1.5, () => { n.dreh = 1; K.schleifen?.(e, .3, .5); }], [.7, reden]);
  }
  // Abstand der beiden, auf einer Linie mit Ott als festem Punkt
  function stelle(d) { const { e, a, v } = n; P.x = e.x - v[0] * d; P.z = e.z - v[1] * d; P.ry = a; P.vx = P.vz = 0; }
  // Orte in Armlängen: r nach rechts vom Helden, f nach vorn, y Höhe
  const an = (r, f, y) => [n.bx + n.r[0] * r + n.v[0] * f, y, n.bz + n.r[1] * r + n.v[1] * f], zu = (r, f, y) => [n.r[0] * r + n.v[0] * f, y, n.r[1] * r + n.v[1] * f];
  function licht(r, f, y, int, farbe = 0xffb27a) { n.bx = P.x; n.bz = P.z; const [x, , z] = an(r, f, y); n.l ||= O().lampe(x, y, z, farbe, 0, 5); Object.assign(n.l, { x, y, z, int, color: farbe, wichtig: 9, aus: int <= .01 }); A.lichtNeu(); }
  const OTT = (x, f) => ({ w: 'Ott', an: n.e, t: x, f });
  const er = (f = 34) => { for (const w of [n.e.fig.waffe, n.e.fig.fackel]) if (w) w.visible = false; kamera({ p: () => [P.x + n.v[0] * .10 - n.r[0] * .20, teil(n.e.fig, 4)[1] - .13, P.z + n.v[1] * .10 - n.r[1] * .20], z: () => teil(n.e.fig, 4, 0, -.02, 0), ich: 1, f, atem: .006 }); };
  const ich = () => kamera({ p: () => [n.e.x - n.v[0] * .10 - n.r[0] * .22, 1.56, n.e.z - n.v[1] * .10 - n.r[1] * .22], z: () => teil(P.fig, 4, 0, -.03, 0), f: hoch() ? 46 : 34, atem: .012 });
  function reden() {
    const e = n.e; e.blick = P; stelle(1.05); e.ry = n.a + Math.PI; n.dreh = 0; licht(-.7, .45, 1.9, 6);
    szene([OTT('Uhrmacher? Dich habe ich doch eingegraben.', () => { er(); e.fig.spiel('geste1'); }), du('Ich weiß. Gehen Sie nach Hause, Ott.', ich), OTT('Aber ich habe den Deckel selbst zugenagelt. Elf Nägel!', () => { er(); }), du('Es waren zwölf.', ich), OTT('Du hast mitgezählt?', () => { er(36); W.sk.miene?.(e.fig, { schreck: .5 }); }), du('Ott. Laufen Sie weg. Bitte!', () => { ich(); W.sk.miene?.(P.fig, { schreck: .8, kiefer: .3 }); K.heart(1); }), OTT('Ach, Junge. Du zitterst ja. Hier, nimm meinen Schal.', () => { er(42); e.fig.los(); })], haende);
  }

  // ---------- Die Hände ----------
  // Jede Hand hat einen Weg aus Stationen: [rechts, vorn, Höhe], Fingerrichtung, Handfläche
  const ST = { unten: [[.20, .16, .82], [0, .3, -1], [-1, 0, 0]], schal: [[.060, .285, 1.205], [-.10, 1, -.22], [0, -.2, -1]], gelenk: [[.062, .395, 1.160], [-.50, .85, -.30], [-.1, -.25, -1]], offen: [[.085, .365, 1.225], [-.35, 1, .12], [-.1, .1, -1]] };
  function hand(nach, sek) { const h = n.h ||= { ist: ST.unten, k: 1 }; h.von = lage(h); h.zu = ST[nach]; h.k = 0; h.sek = sek; }
  const lage = h => h.k >= 1 ? h.zu || h.ist : h.von.map((l, i) => l.map((x, j) => misch(x, h.zu[i][j], glatt(h.k))));
  const griff = (f, z) => { n.g = { ...(n.g || {}), ...z }; };
  function haende() {
    const { e } = n, f = e.fig; K.husch(e); A.lid(1, 12); folge([.16, () => {
      A.tat(); stelle(.94); n.bx = P.x; n.bz = P.z; P.fig.los(); f.los(); for (const w of [f.waffe, f.fackel, P.fig.waffe, P.fig.klinge]) if (w) w.visible = false; ab(n.schal); M().schal = null;
      // Otts Hand liegt offen da, der Schal darüber
      const alt = () => .004 * Math.sin(t * 9); f.hin = { R: { o: () => an(0, .53 + alt(), 1.075 + alt()), fi: zu(0, -1, .04), ha: [0, 1, 0], el: [0, -1, 0] } }; f.haende?.({ griffR: .16 });
      n.tuch = strick([[-.075, .392, .70], [-.072, .392, .82], [-.064, .395, .98], [-.044, .395, 1.078], [0, .395, 1.104], [.042, .392, 1.075], [.058, .388, .97], [.064, .388, .80]].map(p => an(...p)), () => [n.v[0], 0, n.v[1]], .088, .013); O().gr.add(n.tuch); W.tinte?.(n.tuch);
      n.h = { ist: ST.unten, k: 1 }; n.g = { griffR: .12 }; P.fig.hin = { R: { o: () => { const w = (n.zitter || 0) * .004, p = lage(n.h)[0]; return an(p[0] + Math.sin(t * 47) * w, p[1] + Math.sin(t * 39) * w, p[2] + Math.sin(t * 61) * w); }, get fi() { return zu(...lage(n.h)[1]); }, get ha() { return zu(...lage(n.h)[2]); }, el: [n.r[0] * .8, -.9, n.r[1] * .8] } };
      kamera({ p: () => an(-.47, .24, 1.43), z: () => an(0, .44, 1.09), f: hoch() ? 40 : 34, atem: .003, scharf: true }); licht(-.55, .62, 1.75, 4.2); A.zustand('adern', 0, 2); A.lid(0, 9);
    }], [.9, () => { hand('schal', 1.3); }], [1.6, () => { n.zitter = 1; K.heart(1); }], [.9, () => { n.zitter = 0; hand('gelenk', .30); griff(0, { griffR: .30 }); }], [.26, () => { n.gs = 16; griff(0, { griffR: .86 }); K.schlag(.7); K.gelenk(P, 5); A.ruettel(.25); f.haende?.({ griffR: .42 }); n.weich = 1; W.sk.miene?.(f, { schreck: .5 }); }],
      [1.1, () => szene([ged('Ich wollte nur den Schal nehmen.'), OTT('Junge. Du drückst zu fest.', () => { puls(.7); n.zitter = 1; }), du('Ich weiß. Ich kann nicht loslassen.'), OTT('Was heißt, du kannst nicht?')], () => A.tat('Loslassen', loslassen))]);
  }
  // Finger für Finger. Es gelingt. Dann kommt die andere Hand
  function loslassen() {
    A.tat(); n.gs = 9; n.zitter = 2.2; const auf_ = [.66, .46, .27, .06]; auf_.forEach((g, i) => spaeter(.35 + i * .62, () => { griff(0, { griffR: g }); K.gelenk(P, 3 + i); K.heart(.6 + i * .15); }));
    folge([2.7, () => { hand('offen', .7); n.zitter = .3; puls(0); K.stille(0); }], [.7, () => denkt('Da. Ich kann es.', 1.8)], [2.3, andere]);
  }
  function andere() {
    const { e } = n, f = e.fig; stelle(.60); n.bx = P.x; n.bz = P.z; ab(n.tuch); n.tuch = null; f.hin = null; f.spiel('schreck', { neu: 1, ein: .05 }); W.sk.miene?.(f, { schreck: 1 }); f.haende?.({ griffR: 0 });
    n.h = null; n.gs = 20; n.g = { griffR: .2, griffL: .62 }; P.fig.haende?.({ griffL: .62 }); W.sk.miene?.(P.fig, { schreck: .7, kiefer: .12 }); P.fig.hin = { L: { o: () => { const p = teil(f, 3, 0, 0, 0); return [p[0] - n.r[0] * .115 - n.v[0] * .11, p[1] + .005, p[2] - n.r[1] * .115 - n.v[1] * .11]; }, get fi() { return zu(.22, 1, .34); }, get ha() { return zu(1, -.1, 0); }, el: [-n.r[0], -.7, -n.r[1]] } };
    kamera({ p: () => an(-1.12, .20, 1.60), z: () => an(0, .32, 1.44), f: hoch() ? 46 : 34, atem: .008 }); licht(-.75, .75, 1.95, 6); K.schlag(1.2); K.gasp(e); A.ruettel(.6); A.weh(.5); A.zustand('adern', .5, 3); K.stille(0);
    folge([1.3, () => denkt('Das war die andere.', 1.8)], [1.9, () => szene([innen('Nur ein Schluck.', () => { K.rau(70, 66, 1.4, .2, 30); puls(.42); })], () => { A.finster(.35); A.tat('Beißen', () => beissen(e), true); })]);
  }
  function beissen(e) {
    const m = M(); if (!n.e) n = { e, a: Math.atan2(e.x - P.x, e.z - P.z) }; puls(0); K.schlag(); A.lid(1, 9); A.finster(0); G.ohneKasimir = true; const v = [Math.sin(n.a), Math.cos(n.a)]; if (m.schal) { ab(m.schal); m.schal = null; }
    spaeter(.4, () => { P.fig.hin = null; n.h = n.g = null; P.fig.haende?.({ griffR: 0, griffL: 0 }); if (n.l) licht(0, 0, 1, 0); P.ry = n.a; P.x = e.x - v[0] * .56; P.z = e.z - v[1] * .56; e.fig.spiel('schreck', { neu: 1 }); W.sk.miene?.(e.fig, { schreck: 0 }); A.zustand('adern', .2, 2); });
    spaeter(.5, () => { A.lid(0, 9); EW.biss(e, lassen => szene([{ ...ged('Sein Herz wird leiser. Ich muss loslassen, bevor es stockt.'), bleib: 1 }], () => { lassen(); G.ohneKasimir = true; S().f.trinken = 1; const q = [Math.cos(n.a), -Math.sin(n.a)]; kamera({ p: () => [e.x - v[0] * .30 + q[0] * .98, 1.52, e.z - v[1] * .30 + q[1] * .98], z: () => [e.x - v[0] * .26, 1.36, e.z - v[1] * .26], f: 34, atem: .006 }); m.ottBiss = 1; m.bd = 0; window.nachtsiegel.trinken(e); })); });
  }

  // ---------- Danach ----------
  // Er sagt denselben Satz noch einmal. Dann sucht er seinen Schal
  function nach(e, gold, tot) {
    const m = M(), s = S(); m.ottBiss = 0; m.ottZu = 1; s.f.ott = tot ? 'tot' : 'lebt'; s.leute.ott.lebt = tot ? 0 : 1; s.f.schal = tot ? 0 : 1; G.fest = true; G.ohneKasimir = true; K.dumpf(0, .05); A.zustand('bleich', 0, .7); A.zustand('adern', 0, 2); A.blitz(.25); K.stille(0); K.phon(622, 4, .05);
    const a = P.ry; n = { ...n, e, a, v: [Math.sin(a), Math.cos(a)], r: [-Math.cos(a), Math.sin(a)], h: null, g: null }; if (!P.fig.haende) W.sk.haende?.(P.fig, { detail: .9, naegel: 1 }); P.fig.modell?.blut(1.6); if (e) { e.blick = null; if (!tot) { e.fig.los(); e.x = P.x + n.v[0] * 1.25; e.z = P.z + n.v[1] * 1.25; e.ry = a + 2.2; } }
    P.fig.spiel('knien', { neu: 1 }); licht(-.8, .8, 1.5, 5); const wk = frei_(P.x, P.z, a, .75, 1.9); kamera({ p: () => [P.x + Math.sin(wk) * 1.75, .92, P.z + Math.cos(wk) * 1.75], z: () => teil(P.fig, 4, 0, -.10, 0), f: hoch() ? 44 : 34, atem: .006 }); for (const q of [1, -1]) W.blut.rinnsal(P.fig, [.020 * q, 1.572, .092], { l: .060, r: .0024, ri: [q * .3, -1, -.1], sek: 1.2, wild: .3 });
    const frage = () => { G.ohneKasimir = false; szene(tot ? [KAS('Er war der Erste, der dir etwas geschenkt hat.'), du('Ich wollte das nicht.'), KAS('Das glaube ich dir. Er hätte es auch gern geglaubt.'), KAS('Und noch etwas. Ein leeres Dorf ernährt keinen Vampir.')] : [du('Er erinnert sich an nichts.'), KAS('Nein. Das Vergessen ist im Biss schon drin. Sehr praktisch.'), du('Und ich? Vergesse ich es auch?'), KAS('Nein. Das ist der Preis.')], () => wahl('Wie war es?', 'Kasimir fragt es beiläufig. Er sieht dich dabei sehr genau an.', [['„Entsetzlich. Nie wieder so.“', 'Du hältst am Menschen in dir fest.'], ['„Es war gut. Das ist das Schlimmste.“', 'Du lügst dich nicht an.'], ['„Ich will mehr.“', 'Der Hunger bekommt eine Stimme.', 'red']], k => { haltung(k); szene([[KAS('Das hat er auch gesagt. Beim ersten Mal.'), du('Wer?'), KAS('Der mit dem Hut. Also pass auf dich auf.')], [KAS('Endlich ein Ehrlicher. Die meisten brauchen dafür vierzig Jahre.'), du('Und was macht man dann damit?'), KAS('Man isst rechtzeitig. Bevor man muss.')], [KAS('Das ging schnell.'), du('Hast du Angst vor mir?'), KAS('Ich bin aus Knochen. Aber ich merke mir den Satz.')]][k], ende); })); };
    if (tot) return szene([ged('Alles ist scharf. Jeder Grashalm hat einen Rand.', () => K.stille(1)), ged('Er ist so leicht. Sein Tee dampft noch.', () => tief(e)), ged('Ich lege ihm den Schal wieder um.', () => { umlegen(e, u => clamp(.9 - Math.abs(u - .5) * 3, 0, .9)); K.husch(P); })], () => { raeumen(); kamera(); G.ohneKasimir = false; spaeter(.9, frage); });
    szene([ged('Alles ist scharf. Jeder Grashalm hat einen Rand.')], () => { A.lid(1, 9); spaeter(.3, () => {
      P.fig.los(); stelle(1.05); e.ry = a + Math.PI; e.blick = P; for (const w of [e.fig.waffe, e.fig.fackel]) if (w) w.visible = true; licht(-.7, .45, 1.9, 6); er(); A.lid(0, 5);
      szene([OTT('Uhrmacher? Dich habe ich doch eingegraben.', () => { er(); e.fig.spiel('geste1', { neu: 1 }); }), ged('Er sagt es noch einmal. Genau so.', ich), OTT('Kalt heute. Wo ist denn mein Schal?', () => { er(42); e.fig.los(); }), du('Den habe ich nicht gesehen.', rot)], () => { raeumen(); kamera(); K.stille(1); G.ohneKasimir = false; spaeter(.9, frage); });
    }); });
  }
  // Von oben auf den, der nicht mehr aufsteht
  function tief(e) { if (!e) return; for (const w of [e.fig.waffe, e.fig.fackel]) if (w) w.visible = false; const k = teil(e.fig, 4), c = teil(e.fig, 2), q = [k[0] - c[0], k[2] - c[2]], l = Math.hypot(...q) || 1; q[0] /= l; q[1] /= l;
    // Eine Hand liegt auf der Brust, wo der Schal war, die andere offen im Gras
    const s_ = [q[1], -q[0]], bei = (h, r, y) => [c[0] + q[0] * h + s_[0] * r, c[1] + y, c[2] + q[1] * h + s_[1] * r], w_ = (h, r, y) => [q[0] * h + s_[0] * r, y, q[1] * h + s_[1] * r]; e.fig.hin = { R: { o: bei(-.06, .06, .165), fi: w_(.35, -1, .05), ha: [0, -1, 0], el: w_(-.4, 1, -.3) }, L: { o: bei(-.16, -.44, -.02), fi: w_(-.5, -1, 0), ha: [0, 1, 0], el: w_(-.2, -1, -.4) } }; e.fig.haende?.({ griffR: .35, griffL: .30 }); n.liegt = e;
    kamera({ p: () => [k[0] - q[0] * .62 + q[1] * .30, k[1] + 1.05, k[2] - q[1] * .62 - q[0] * .30], z: () => [k[0] - q[0] * .12, k[1], k[2] - q[1] * .12], f: 34, atem: .004, scharf: true }); Object.assign(n.l, { x: k[0] + q[1] * .7, y: k[1] + .9, z: k[2] - q[0] * .7, int: 5, aus: false }); A.lichtNeu(); }
  // Die Hand mit dem Schal
  function rot() {
    const f = P.fig; n.bx = P.x; n.bz = P.z; f.los(); n.g = { griffR: .72 }; f.haende?.({ griffR: .72 }); const o = [.30, .12, .88]; f.hin = { R: { o: an(...o), fi: zu(.10, .10, -1), ha: zu(-1, .1, 0), el: zu(.8, -.7, -.3) } }; for (const w of [f.waffe, f.klinge]) if (w) w.visible = false;
    // Dicht am Bein, vor dem dunklen Mantel: der Schal, von unten her rot
    n.tuch = strick([[.315, .200, .30], [.320, .200, .46], [.315, .195, .62], [.310, .180, .755], [.305, .140, .790], [.305, .095, .755], [.310, .070, .62], [.320, .060, .44]].map(p => an(...p)), () => [n.r[0], 0, n.r[1]], .090, .015, u => u < .5 ? clamp(1.25 - u * 2.9, 0, 1) : clamp((u - .70) * 3.4, 0, 1)); O().gr.add(n.tuch); W.tinte?.(n.tuch); const spitze = V(...an(.315, .200, .29)); n.tr = W.blut.tropft(() => spitze.clone(), { takt: .8, r: .006 });
    kamera({ p: () => an(.62, 1.02, .98), z: () => an(.26, .10, .70), f: hoch() ? 38 : 36, atem: .004, scharf: true }); licht(.95, .75, 1.35, 4.6, 0xd8dce4);
  }
  function raeumen() { ab(n.tuch); n.tr?.weg?.(); P.fig.hin = null; P.fig.haende?.({ griffR: 0, griffL: 0 }); for (const w of [P.fig.waffe]) if (w) w.visible = true; if (n.l) { n.l.int = 0; n.l.aus = 1; A.lichtNeu(); } n = {}; G.scharf = 0; A.gestalt?.(); }
  function ende() { const s = S(); raeumen(); G.ohneKasimir = false; K.stille(1); P.fig.los(); kamera(); s.f.lesen = 1; auf(7); fundBlatt('Gedanken lesen', '<p>Mit dem Blut kommt noch etwas: Du hörst, was Menschen denken.</p><p class="sub">Sprich jemanden an. Der Ring zeigt dir: reden, Gedanken lesen, Blut trinken.</p>', () => { G.fest = false; A.speichern(); denkt('Nach Hause. Vielleicht ist sie entkommen.', 3); }); }

  function schritt(dt, t_) {
    t = t_; if (n.h && n.h.k < 1) n.h.k = Math.min(1, n.h.k + dt / n.h.sek); if (n.dreh && n.e) { const d = n.a + Math.PI - n.e.ry; n.e.ry += d * Math.min(1, dt * 6); }
    if (n.liegt) n.liegt.fig.anim(dt, 0, t);
    if (n.g && P.fig.haende) { const F = P.fig.finger, z = {}; for (const k in n.g) z[k] = F[k] + (n.g[k] - F[k]) * Math.min(1, dt * (n.gs || 9)); P.fig.haende(z); }
  }
  // Später auf dem Friedhof: Der Schal kommt zurück. Einmal
  function zurueck(e) {
    const s = S(), a = Math.atan2(e.x - P.x, e.z - P.z), ding = [e.fig.waffe, e.fig.fackel].filter(q => q?.visible), fest = e.fest; s.f.schal = 2; G.fest = true; G.ohneKasimir = true; A.stickAus(); e.ziel = null; e.fest = 1; n = { e, a, v: [Math.sin(a), Math.cos(a)], r: [-Math.cos(a), Math.sin(a)], gr: O().gr }; stelle(1.05); e.ry = a + Math.PI; e.blick = P; e.fig.los(); for (const w of ding) w.visible = false;
    szene([du('Ihr Schal, Ott. Er lag im Gras.', ich), OTT('War der nicht einmal weiß?', () => er(36)), ged('Er bindet ihn um. Genau über die zwei Punkte.', () => { umlegen(e, u => clamp(.42 + .35 * Math.sin(u * 29), 0, .8)); K.husch(e); er(44); })], () => { for (const w of ding) w.visible = true; e.fest = fest; raeumen(); G.ohneKasimir = false; kamera(); G.fest = false; A.mk(4); A.speichern(); });
  }
  return { schritt, weggehen, blut, beissen, nach, umlegen, zurueck };
};
