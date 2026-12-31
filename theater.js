if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Das Wandertheater Sperling. Jede sechste Nacht steht ein Wagen am Markt und spielt, was in Rabenfurt geschehen ist, also das, was der Spieler getan hat.
// Der Darsteller des Uhrmachers trägt den Steckbrief als Maske, auch den selbst bemalten. Wer auf die Bühne geht, verändert das Stück fürs nächste Mal.
// Stand in S.ms.th: { n (gesehene Vorstellungen), tag, wie ('', 'text', 'wahr', 'zaehne') }
window.baueTheater = function (A, G, H) {
  const { szene, ged, du, kamera, spaeter, folge, wahl, mk, teil, pos } = H, { THREE, K, P, cv, rnd, pick, clamp, sag, kasimir } = A, L = G.leben, S = () => A.S, O = () => A.ort, n = {};
  const hoch = () => innerHeight > innerWidth, TH = () => { const m = S().ms ||= {}; return m.th ??= { n: 0, tag: -9, wie: '' }; }, J = e => (t, f) => ({ w: e.n, an: e, t, f }), HO = .72, B = 1.34;
  const heute = () => L.offen() && G.lehre.frei('theater') && A.nacht() && S().tag % 6 === 2 && !(G.fahndung?.FA().stufe > 4);
  const kann = () => O().rid === 'dorf' && n.da && !G.fest && !A.sz && A.modus === 'spiel' && !G.gast && !(G.fahndung?.n.jagd > 0) && TH().tag !== S().tag;

  // ---------- Gemalte Hintergründe, absichtlich schief ----------
  function kulisse(art) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 440; const x = c.getContext('2d'); let z = 77; const r = (a, b) => { z = (z * 16807) % 2147483647; return a + (b - a) * z / 2147483647; }, f = (p, c_) => { x.fillStyle = c_; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + r(-3, 3), b + r(-3, 3))); x.closePath(); x.fill(); }, haus = (a, b, w, h, d) => { f([[a, b], [a + 6, b - h], [a + w - 4, b - h + 8], [a + w, b]], '#3b3527'); f([[a - 14, b - h + 6], [a + w * .45, b - h - d], [a + w + 14, b - h + 12]], '#241c1a'); f([[a + w * .3, b - h * .7], [a + w * .62, b - h * .72], [a + w * .6, b - h * .36], [a + w * .3, b - h * .34]], '#c79a3c'); };
    if (art === 'stube') { x.fillStyle = '#4a3a26'; x.fillRect(0, 0, 512, 440); for (let i = 0; i < 9; i++) f([[i * 60 - 4, 0], [i * 60 + 3, 0], [i * 60 + 5, 440], [i * 60 - 2, 440]], '#2f2418'); f([[176, 60], [342, 72], [336, 236], [170, 228]], '#141c34'); x.fillStyle = '#d8cfa6'; x.beginPath(); x.ellipse(256, 150, 58, 34, .06, 0, 7); x.fill(); x.fillStyle = '#6a1016'; x.beginPath(); x.arc(262, 152, 23, 0, 7); x.fill(); x.fillStyle = '#0a0608'; x.beginPath(); x.arc(262, 152, 10, 0, 7); x.fill(); f([[250, 60], [262, 60], [258, 236], [246, 236]], '#2f2418'); f([[396, 96], [462, 90], [470, 420], [390, 420]], '#1f150e'); x.fillStyle = '#d8cfa6'; x.beginPath(); x.arc(430, 142, 26, 0, 7); x.fill(); x.strokeStyle = '#1f150e'; x.lineWidth = 5; x.beginPath(); x.moveTo(430, 142); x.lineTo(424, 124); x.moveTo(430, 142); x.lineTo(444, 150); x.stroke(); }
    else if (art === 'gasse') { x.fillStyle = '#18203c'; x.fillRect(0, 0, 512, 440); x.fillStyle = '#ddd3a4'; x.beginPath(); x.arc(330, 104, 74, 0, 7); x.fill(); x.fillStyle = '#b9ae80'; for (const [a, b, w] of [[306, 84, 14], [350, 120, 18], [338, 70, 8]]) { x.beginPath(); x.arc(a, b, w, 0, 7); x.fill(); } haus(6, 420, 118, 190, 78); haus(132, 420, 92, 130, 60); haus(382, 420, 126, 210, 84); f([[0, 408], [512, 400], [512, 440], [0, 440]], '#2c2a22'); }
    else { x.fillStyle = '#2a1626'; x.fillRect(0, 0, 512, 440); f([[60, 440], [150, 250], [360, 236], [470, 440]], '#171018'); f([[180, 260], [176, 120], [214, 118], [216, 176], [296, 172], [294, 96], [338, 92], [344, 250]], '#0d090e'); f([[168, 124], [196, 60], [222, 120]], '#0d090e'); f([[286, 98], [316, 26], [346, 94]], '#0d090e'); x.fillStyle = '#d8b04a'; for (const [a, b] of [[190, 146], [308, 126], [240, 204], [272, 202]]) x.fillRect(a, b, 13, 19); x.strokeStyle = '#ddd3a4'; x.lineWidth = 7; x.beginPath(); x.moveTo(400, 30); x.lineTo(376, 92); x.lineTo(410, 88); x.lineTo(384, 160); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  // Die Maske: das Gesicht aus dem Steckbrief, oval ausgeschnitten
  function maske() {
    const c = document.createElement('canvas'); c.width = 170; c.height = 236; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const mal = (b, k) => { x.clearRect(0, 0, 170, 236); x.save(); x.beginPath(); x.ellipse(85, 118, 82, 115, 0, 0, 7); x.clip(); x.fillStyle = '#d3c39a'; x.fillRect(0, 0, 170, 236); x.drawImage(b, 65 * k, 92 * k, 170 * k, 236 * k, 0, 0, 170, 236); x.restore(); x.strokeStyle = '#1c1512'; x.lineWidth = 3; x.beginPath(); x.ellipse(85, 118, 82, 115, 0, 0, 7); x.stroke(); t.needsUpdate = true; };
    mal(G.fahndung.steckbild(Math.max(.75, G.fahndung.FA().bild)), 1); const eig = S().ms?.bild; if (eig) { const i = new Image(); i.onload = () => mal(i, .5); i.src = eig; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.25, .345), new THREE.MeshStandardMaterial({ map: t, roughness: 1, alphaTest: .5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .3 })); O().gr.add(m); return m;
  }
  function vorhangStoff() { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 128; i++) { const v = .5 + .5 * Math.sin(i / 128 * Math.PI * 8); x.fillStyle = `rgb(${34 + v * 52},${26 + v * 34},${52 + v * 44})`; x.fillRect(i, 0, 1, 128); } x.fillStyle = '#b08a3c'; x.fillRect(0, 116, 128, 7); x.fillStyle = '#6b5a78'; x.fillRect(22, 38, 20, 24); x.strokeStyle = '#c9b88a'; x.setLineDash([3, 3]); x.strokeRect(22, 38, 20, 24); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

  // ---------- Wagen, Vorhang, Rampenlicht ----------
  function aufbauen() {
    const o = O(), [x, z] = pos(11, 3.1); Object.assign(n, { da: 1, x, z, auf: 0, zu: 0, spieler: [], leute: [], mas: null }); const t = TH();
    o.mesh(b => {
      b.k(3).box(0x3f2b1a, 0, HO - .05, 0, 3.7, .1, 2.2).box(0x2c1d11, 0, HO / 2 - .04, 1.04, 3.6, HO - .12, .06).box(0x2c1d11, 0, HO / 2 - .04, -1.04, 3.6, HO - .12, .06); for (const s of [-1, 1]) { b.box(0x34231a, s * 1.62, HO + 1.3, 1, .14, 2.6, .14).box(0x34231a, s * 1.62, HO + 1.3, -1, .14, 2.6, .14).box(0x4a3322, s * 1.68, HO + 1.3, 0, .05, 2.5, 2); for (const q of [-.68, .68]) { b.add(new THREE.TorusGeometry(.44, .05, 8, 22), 0x2a1b10, s * 1.92, .46, q, 0, Math.PI / 2); for (let i = 0; i < 6; i++) b.box(0x33220f, s * 1.92, .46, q, .03, .84, .04, i * Math.PI / 6, 0, 0); } }
      b.box(0x3b2817, 0, HO + 2.62, 1.02, 3.7, .34, .12).box(0x8a6a30, 0, HO + 2.45, 1.09, 3.6, .05, .04).box(0x8a6a30, 0, HO + 2.8, 1.09, 3.6, .05, .04).add(new THREE.CylinderGeometry(1.98, 1.98, 2.3, 18, 1, true, -.95, 1.9), 0x4d4436, 0, HO + 1.25, 0, Math.PI / 2, 0, 0); for (let i = -2; i <= 2; i++) b.add(new THREE.CylinderGeometry(.09, .07, .07, 10, 1, true), 0x6a5a3a, i * .6, HO + .03, 1.02).add(new THREE.CylinderGeometry(.03, .03, .08, 8), 0xe6dcc0, i * .6, HO + .05, .98);
      for (let i = 0; i < 4; i++) b.box(0x3a2818, 1.35 - i * .02, HO - .17 - i * .17, 1.2 + i * .2, .8, .05, .22);
    }, x, 0, z);
    for (let i = -2; i <= 2; i++) o.glut(x + i * .6, HO + .15, z + .98, 0xffb050, .3, .9); n.l = o.lampe(x + .3, HO + 1.75, z + 2.5, 0xffa850, 34, 9); n.l.wichtig = 8; n.l2 = o.lampe(x, HO + 2.1, z + .5, 0xffc890, 13, 5);
    const flach = (w, h, m, a, b_, c) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x + a, b_, z + c); o.gr.add(q); return q; }, stoff = vorhangStoff(); n.bild = flach(3.2, 2.5, new THREE.MeshStandardMaterial({ roughness: 1, map: kulisse('gasse'), emissiveMap: kulisse('gasse'), emissive: 0xffffff, emissiveIntensity: .34 }), 0, HO + 1.25, -.95); n.vor = [-1, 1].map(s => { const q = flach(1.62, 2.44, new THREE.MeshStandardMaterial({ map: stoff, roughness: 1, side: THREE.DoubleSide }), s * .8, HO + 1.24, .86); q.userData.s = s; return q; }); n.vs = 1;
    const sch = document.createElement('canvas'); sch.width = 512; sch.height = 64; const y = sch.getContext('2d'); y.fillStyle = '#2c1d11'; y.fillRect(0, 0, 512, 64); y.fillStyle = '#d8b660'; y.textAlign = 'center'; y.font = '42px "Grenze Gotisch",serif'; y.fillText('Wandertheater Sperling', 256, 46); const st = new THREE.CanvasTexture(sch); st.colorSpace = THREE.SRGBColorSpace; flach(2.6, .3, new THREE.MeshStandardMaterial({ map: st, roughness: .9, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: .35 }), 0, HO + 2.63, 1.09);
    const wer = [['bauer', 1], ['frau', 2], ['m', 3], ['magd', 1], ['mensch', 2], ['frau', 5]]; n.leute = wer.map(([typ, i], k) => { const e = o.person('!' + typ, i, x + (k - 2.5) * .78 + (k % 2 ? .1 : -.1), z + 3.5 + (k % 2) * .62, { n: '', stumm: 1, fest: 1, ry: Math.PI }); e.blick = null; return e; });
    G.stelle(11, 5.2, () => 'Dem Theater zusehen', vorstellung, { rid: 'dorf', w: 2.6, wenn: kann }); if (t.tag === S().tag) n.vs = 1; A.lichtNeu();
  }
  const total = (weich = 4) => (n.soll = 34, kamera({ p: () => [n.x + (hoch() ? 0 : .3), 1.86, n.z + (hoch() ? 6.1 : 5.1)], z: () => [n.x, HO + (hoch() ? 1.05 : 1.12), n.z], f: hoch() ? 50 : 38, atem: .01, weich, ich: 1 }), G.kam.an = { x: n.x, z: n.z });
  function nah(e, o = {}) { n.soll = 58; const a = o.a ?? e.ry, d = o.d || 1.35, w = a + (o.w ?? .25); kamera({ p: () => { const p = teil(e.fig, 4); return [p[0] + Math.sin(w) * d, p[1] - .12, p[2] + Math.cos(w) * d]; }, z: () => { const p = teil(e.fig, 4); return [p[0], p[1] - (hoch() ? .12 : .02), p[2]]; }, f: hoch() ? 46 : 33, atem: .006, weich: o.weich ?? 6, ich: o.ich ?? 1 }); G.kam.an = e; }
  // Publikum von der Bühne aus
  const saal = (weich = 5) => (n.soll = 15, kamera({ p: () => [n.x - .2, HO + 1.62, n.z + .5], z: () => [n.x, 1.35, n.z + 4], f: hoch() ? 62 : 46, atem: .008, weich, ich: 1 }), G.kam.an = { x: n.x, z: n.z + 3.6 });
  function vorhang(auf) { n.vs = auf ? 0 : 1; K.vorhang?.(); }
  function auf(typ, i, dx, dz, name, o = {}) { const e = O().person(typ, i, n.x + dx, n.z + dz, { n: name, stumm: 1, fest: 1, ry: o.ry ?? 0 }); e.y = HO; O().stelle(e); e.fig.g.updateMatrixWorld(true); n.spieler.push(e); return e; }
  function leer() { for (const e of n.spieler) O().persoenlich(e); n.spieler = []; n.mas?.parent?.remove(n.mas); n.mas = null; n.uhr = null; }
  const bildWechsel = (art, dann) => { vorhang(0); spaeter(.8, () => { leer(); n.bild.material.map?.dispose(); n.bild.material.map = n.bild.material.emissiveMap = kulisse(art); n.bild.material.needsUpdate = true; dann(); total(6); spaeter(.25, () => { K.drum?.(); vorhang(1); }); }); };
  const uhrmacher = (dx, ry) => { const e = auf('mensch', 1, dx, 0, 'Der Uhrmacher', { ry }); n.uhr = e; n.mas = maske(); return e; };

  // ---------- Das Stück ----------
  const letzte = () => (S().mu?.taten || []).filter(t => L.name(t.wer) && t.art !== 'vergessen').slice(-1)[0];
  function vorstellung() {
    const t = TH(); t.tag = S().tag; t.n++; G.fest = true; A.stickAus(); G.ohneKasimir = true; sag('', .01); A.schwarz(1); K.leierlied?.(n); spaeter(.4, () => {
      A.buehne({ lampe: 1.7, mond: .75 }, 3); P.x = n.x + 1.9; P.z = n.z + 4.9; P.ry = Math.PI; total(0); const pr = auf('buergermeister', 0, 0, 1.0, 'Prinzipal Sperling'); n.pr = pr; const li = O().lampe(n.x + .8, HO + 1.7, n.z + 2.7, 0xffc890, 15, 4.5); li.wichtig = 8; A.lichtNeu(); vorhang(0); K.drum?.();
      szene([J(pr)(t.n > 1 ? 'Der Uhrmacher! Auf Wunsch. Und mit neuem Schluss!' : 'Der Uhrmacher! Ein Trauerspiel in drei Bildern.', () => nah(pr, { d: 1.7, w: .2 })), J(pr)('Alles daran ist wahr. Wir haben im Krug gefragt.')], () => { li.int = 0; li.aus = 1; A.lichtNeu(); bild1(); });
    });
  }
  function bild1() {
    bildWechsel('stube', () => { n.a = uhrmacher(-.55, .7); n.b = auf('fremdmantel', 0, .75, .1, 'Der Fremde', { ry: -.7 }); });
    spaeter(1.9, () => { n.b.fig.spiel('beschwoeren', { neu: 1 }); szene([J(n.b)('Ihr Blut, Herr! Oder Ihr Leben!'), J(n.a)('Nehmt beides! Aber lasst mir die Standuhr!', () => { nah(n.a, { d: 1.15 }); n.a.fig.spiel('schreck', { neu: 1 }); }), ged('Das ist mein Gesicht. Aus Papier.'), ged('So war es nicht. Er hat höflich gefragt.', () => total())], bild2); });
  }
  const ZWEI = {
    getoetet: [N => [J(n.b)('Wer ist da? Ach. Nur der Uhrmacher.'), J(n.a)('Nur!', () => { n.a.fig.spiel('beissen', { neu: 1 }); spaeter(.4, () => { K.cry?.(); n.b.fig.spiel('tod', { neu: 1 }); }); })], N => `${N} hat etwas anderes gesagt. Ich weiß es noch.`],
    gezeichnet: [() => [J(n.b)('Mir ist auf einmal so kalt.'), J(n.a)('Das vergeht. Alles vergeht.', () => nah(n.a, { d: 1.15 }))], () => 'Das habe ich wirklich gesagt. Woher wissen die das?'],
    verschont: [() => [J(n.b)('Er sah mich an. Und dann ging er.'), J(n.a)('Ich habe schon gegessen!', () => { n.a.fig.spiel('husch', { neu: 1 }); })], () => 'In der zweiten Reihe lacht jemand zu laut.'],
    schluck: [() => [J(n.a)('Nur ein Schluck! Nur einer!', () => { n.a.fig.spiel('beissen', { neu: 1 }); }), J(n.b)('Das sagt mein Mann auch immer!')], () => 'Ich sage nie „nur“.'],
    entkommen: [() => [J(n.b)('Ich lief. Und er lief nicht. Er war einfach da!'), J(n.a)('Bleibt stehen! Ich bin nur sehr hungrig!', () => { n.b.fig.spiel('schreck', { neu: 1 }); })], N => `${N} erzählt es seit Tagen. Jedes Mal ist die Tür schwerer.`],
    x: [() => [J(n.b)('Der Wolf! Immer war es der Wolf!'), J(n.a)('Heult. Heult, sage ich! Sie sehen her!', () => { K.howl?.(); })], () => 'Es gab nie einen Wolf.']
  };
  function bild2() {
    const t = letzte(), art = t ? ZWEI[t.art] ? t.art : 'schluck' : 'x', N = t ? L.name(t.wer) : 'Die Frau', q = ZWEI[art]; n.tat = t; bildWechsel('gasse', () => { n.a = uhrmacher(-.6, .8); n.b = auf(t && !t.frau ? 'm' : 'frau', 4, .6, .15, N, { ry: -.8 }); });
    spaeter(1.9, () => szene([...q[0](N), ged(q[1](N), () => total())], bild3));
  }
  function bild3() {
    const t = TH(), wie = t.wie; bildWechsel('burg', () => { n.a = uhrmacher(.45, -.5); n.b = auf('jaeger', 0, -.65, .1, 'Prinzipal Sperling', { ry: .8 }); });
    spaeter(1.9, () => {
      const l = wie === 'wahr' ? [J(n.a)('Sie hat meinen Namen gesagt. Dann war ich satt.', () => nah(n.a, { d: 1.05 })), ged('Das ist von mir. Er hat es besser gelernt als ich.')] : wie === 'zaehne' ? [J(n.a)('Seht her! Echte Zähne! Echtes Wachs!', () => nah(n.a, { d: 1.05 })), ged('Meine waren besser.')] : [J(n.b)('Stirb, Ungeheuer!', () => { n.b.fig.spiel('g_stoss', { neu: 1 }); spaeter(.5, () => { K.thud?.(n.a); n.a.fig.spiel('tod', { neu: 1 }); }); }), ged('Ich sterbe lange. Viel zu lange.')];
      szene([...l, J(n.b)(t.n > 1 && wie ? 'Und heute? Ist der Herr von neulich da?' : 'Ein Freiwilliger! Wer spielt das Ende richtig?', () => nah(n.b, { d: 1.5 }))], frage);
    });
  }
  function frage() { total(); wahl('Vor der Bühne', 'Alle drehen sich um. Neben dir ist plötzlich viel Platz.', [['Klatschen', 'Wie alle.'], ['Lachen', 'Laut. Und als Einziger.'], ['Auf die Bühne gehen', 'Du kennst die Rolle.', 'red'], ['Leise gehen', '', 'quiet']], i => {
    if (i === 0) { K.klatsch?.(40); return szene([J(n.b)('Danke! Danke! Der Hut geht herum!')], () => { S().muenzen = Math.max(0, S().muenzen - 2); A.hud(); ende(); }); }
    if (i === 1) { saal(0); for (const e of n.leute) e.blick = P; K.stille(0); return szene([ged('Mein Lachen kommt vom Kirchturm zurück. Es ist zu lang.'), J(n.b)('Der Herr amüsiert sich. Beim Sterben.')], () => { A.verdacht(4); ende(); }); }
    if (i === 3) return ende(); buehne();
  }); }
  function buehne() {
    A.schwarz(1.2); K.step(1, 'holz'); spaeter(.35, () => { leer(); n.vs = 0; P.x = n.x; P.z = n.z + .25; P.ry = 0; P.py = HO; n.ich = 1; n.b = auf('buergermeister', 0, -1.05, -.3, 'Prinzipal Sperling', { ry: .9 }); saal(0); K.klatsch?.(14);
      spaeter(1.1, () => wahl('Im Rampenlicht', 'Sechs Gesichter. Sechs Herzen. Alle warten.', [['Den Text sprechen', '„Stirb, Ungeheuer“ und so weiter.'], ['Die Wahrheit sagen', 'Sie werden es für Kunst halten.'], ['Die Zähne zeigen', 'Echte.', 'red']], i => [text, wahr, zaehne][i]())); });
  }
  const ich = (weich = 5) => { kamera({ p: () => { const p = teil(P.fig, 4); return [p[0] + .42, p[1] - .22, p[2] + 1.25]; }, z: () => { const p = teil(P.fig, 4); return [p[0], p[1] - (hoch() ? .06 : 0), p[2]]; }, f: hoch() ? 40 : 28, atem: .006, weich }); };
  function text() { const t = TH(); t.wie = 'text'; ich(0); szene([du('Ich bin das Ungeheuer. Weh mir. Ich sterbe.'), { w: 'Jemand im Publikum', an: n.leute[1], t: 'Den glaubt dem keiner!', f: () => saal(0) }, J(n.b)('Setzen Sie sich, Herr. Uhren sind auch schön.', () => nah(n.b, { d: 1.4 }))], () => { G.fahndung?.senke?.(1); A.verdacht(-6); ende(() => sag('Wer so schlecht spielt, ist kein Vampir.', 3.4)); }); }
  function wahr() { const t = TH(); t.wie = 'wahr'; K.stille(0); ich(0); szene([du('Sie hat meinen Namen gesagt. Dann war ich satt.'), ged('Niemand hustet. Einer nimmt den Hut ab.', () => saal(0)), J(n.b)('Das steht nicht im Stück. Ab morgen schon.', () => nah(n.b, { d: 1.4 }))], () => { mk(5); K.klatsch?.(50); saal(); for (const k of ['hanne', 'veit', 'barbara', 'konrad', 'adelheid']) if (L.lebt(k)) { const m = L.merk(k); m.gunst = clamp((m.gunst || 0) + 6, 0, 100); } spaeter(2, () => ende()); }); }
  function zaehne() {
    const t = TH(); t.wie = 'zaehne'; ich(0); A.ruettel?.(.06); K.stille(0); K.hauch(P); n.zahn = 1; n.l.int = 5; P.fig.spiel('g_offen', { neu: 1 }); spaeter(1.1, () => { K.gasp(); saal(0); for (const e of n.leute) e.fig.spiel('schreck', { neu: 1 }); szene([ged('Drei Sekunden. Sechs Herzen setzen aus.')], () => { n.zahn = 0;
      if (S().verdacht > 55) { K.cry?.(); szene([{ w: 'Jemand im Publikum', an: n.leute[3], t: 'Das ist kein Wachs!' }], () => { A.verdacht(10); G.fahndung?.steige?.(n.leute[3], 1); ende(() => { for (const e of n.leute) e.flieht = 1; }); }); return; }
      K.klatsch?.(80); for (const e of n.leute) { e.fig.los('schreck'); e.fig.spiel('verbeugen', { neu: 1 }); } spaeter(1.6, () => { nah(n.b, { d: 1.25 }); szene([J(n.b)('Wie machen Sie das? Darf ich mal?'), ged('Er fasst an den Eckzahn. Sein Finger blutet.'), J(n.b)('Wir reisen heute noch ab. Nehmen Sie den Hut. Mit allem.')], () => { S().muenzen += 34; K.muenzen?.(); A.hud(); ende(); }); }); }); });
  }
  function ende(dann) { A.schwarz(1.5); spaeter(.5, () => { A.buehne(); leer(); n.vs = 1; n.ich = 0; P.py = 0; P.x = n.x + .3; P.z = n.z + 5.6; P.ry = Math.PI; cv.yaw = 0; for (const e of n.leute) { e.fig.los('schreck'); e.blick = null; } kamera(); K.stille(1); G.fest = false; G.ohneKasimir = false; A.hud(); A.speichern(); dann?.(); if (TH().n === 1) spaeter(2.4, () => kasimir('Achtzehnmal habe ich mich sterben sehen. Nie war die Nase richtig.')); }); }

  // ---------- Anbindung ----------
  function schritt(dt) {
    n.zu += (n.vs - n.zu) * Math.min(1, dt * 3.4); for (const q of n.vor) { const s = q.userData.s, b = .2 + n.zu * .8; q.scale.x = b; q.position.x = n.x + s * (1.6 - .81 * b); } if (n.l && !n.zahn) n.l.int = (n.soll || 34) + Math.sin(A.zeit * 11) * .7 + Math.sin(A.zeit * 27) * .4;
    
    if (n.mas && n.uhr) { const p = teil(n.uhr.fig, 4), a = n.uhr.ry; n.mas.position.set(p[0] + Math.sin(a) * .145, p[1] + .04, p[2] + Math.cos(a) * .145); n.mas.rotation.set(-.05, a, Math.sin(A.zeit * 2.1) * .05, 'YXZ'); }
    if (n.ich) P.py = HO; else if (!G.fest) { const dx = P.x - n.x, dz = P.z - n.z; if (Math.abs(dx) < 2.2 && Math.abs(dz) < 1.5) { if (Math.abs(dx) / 2.2 > Math.abs(dz) / 1.5) P.x = n.x + Math.sign(dx) * 2.2; else P.z = n.z + (Math.sign(dz) || 1) * 1.5; } }
  }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (n.da && n.r === O().gr) schritt(dt); }; }
  { const a = G.bevoelkern; G.bevoelkern = r => { a(r); Object.assign(n, { r: O().gr, da: 0, ich: 0, zahn: 0, mas: null, uhr: null, spieler: [], leute: [] }); if (S() && r === 'dorf' && heute()) aufbauen(); }; }
  { const a = G.dorfTag; G.dorfTag = b => { a?.(b); if (S() && S().tag % 6 === 2 && L.offen() && G.lehre.frei('theater')) b.push('Ein Wagen steht am Markt. „Wandertheater Sperling“, liest jemand vor. „Heute Nacht: Der Uhrmacher“'); }; }
  return { n, TH, heute, kann, vorstellung, bild1, bild2, bild3, frage, buehne, text, wahr, zaehne, ende, aufbauen, maske, kulisse };
};
