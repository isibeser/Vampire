if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Der tiefe Wald, westlich vom Krähenwald. Der Grundriss kommt aus werkzeug/waldkarte.py, das Aussehen aus werkzeug/stil_wald.py. Hier steht, was dort geschieht.
// Der Ast: Der Held hängt kopfüber über der Straße und wartet, genau wie jemand einmal vor seinem Fenster hing. Das Bild, das bleibt: Im Licht der fremden Laterne hängt neben ihm noch einer.
// Dazu fünf Orte mit je einem Bild und fast ohne Worte: Meiler, Köhlerhütte, Galgen, Glockenbäume, Hochsitz.
// Stand in S.tw: { da, ast: erste Nacht am Ast, tag, zahl: Reisende in dieser Nacht, huete: [[Baum, Farbe], …], meiler, koehler, galgen, glocken, sitz }
window.baueTiefwald = function (A, G, H) {
  const { THREE, W, K, P, cv, rnd, pick, clamp, denkt } = A, { szene, ged, KAS, kamera, folge, spaeter, fig, weg, teil, mk, wahl } = H, { ringe } = W.bauzeug, O = () => A.ort, S = () => A.S, TW = () => S().tw ||= {};
  const AST_Y = 4.86, SEIL_Y = 4.86, GLOCKE = [[.4, 1.5], [2.6, 1.35], [4.5, 1.6]], hoch = () => innerHeight > innerWidth, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), misch = (a, b, k) => a + (b - a) * k, weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const da = () => O().rid === 'tiefwald' && O().id === 'welt', miene = (f, q, v) => W.sk.miene?.(f, q, v), tat = (l, f, rot) => A.tat(l, f, rot);
  let n = {}, t = 0;

  // ---------- Bauteile ----------
  const HUT = [0x0c0b10, 0x3a2a1c, 0x2b3230, 0x4a3b2a, 0x23242c];
  const hutBau = c => b => { b.k(1).add(ringe([[0, .20, .19, 0], [.014, .205, .195, 0], [.024, .13, .12, 0]], 24), c, 0, .01, 0).add(new THREE.CylinderGeometry(.095, .125, .15, 22), c, 0, .09, 0).add(new THREE.CylinderGeometry(.127, .129, .035, 22), 0x17110e, 0, .04, 0); };
  const laterneBau = b => { b.k(8).add(new THREE.CylinderGeometry(.055, .065, .02, 12), 0x3b352c, 0, 0, 0).add(new THREE.CylinderGeometry(.035, .065, .05, 12), 0x3b352c, 0, .19, 0).add(new THREE.TorusGeometry(.04, .006, 6, 14), 0x3b352c, 0, .25, 0); for (let i = 0; i < 4; i++) b.box(0x3b352c, Math.cos(i * 1.571) * .052, .095, Math.sin(i * 1.571) * .052, .008, .17, .008); };
  // Dieselbe Regel wie ast_ziel in stil_wald.py: das nächste Wegfeld, bei Gleichstand zuerst oben, dann links
  function astZiel(o) { const m = KARTEN.welt.raeume.tiefwald.m; let b = null; m.forEach((r, j) => [...r].forEach((c, i) => { const d = (i - o.i) ** 2 + (j - o.j) ** 2; if (c === ',' && d >= 2 && d <= 30 && (!b || d < b[0])) b = [d, i, j]; })); return b ? [b[1], b[2]] : [o.i + 1, o.j]; }
  // Der Weg unter dem Ast hindurch: von weit her bis weit fort, als Liste von Punkten. m ist die Stelle unter dem Ast
  function strecke(i0, j0) {
    const m = KARTEN.welt.raeume.tiefwald.m, k = (i, j) => i + j * 100, von = { [k(i0, j0)]: null }, l = [[i0, j0, 0]]; for (let q = 0; q < l.length; q++) { const [i, j, d] = l[q]; if (d >= 13) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) if (m[j + b]?.[i + a] === ',' && !(k(i + a, j + b) in von)) { von[k(i + a, j + b)] = [i, j]; l.push([i + a, j + b, d + 1]); } }
    const lauf = q => { const r = []; for (let p = [q[0], q[1]]; p; p = von[k(p[0], p[1])]) r.push(p); return r; }, a = l.reduce((p, q) => q[2] > p[2] ? q : p), wa = Math.atan2(a[0] - i0, a[1] - j0), b = l.filter(q => q[2] >= Math.min(8, a[2])).sort((p, q) => Math.cos(Math.atan2(p[0] - i0, p[1] - j0) - wa) - Math.cos(Math.atan2(q[0] - i0, q[1] - j0) - wa))[0] || a;
    const hin = lauf(a), her = lauf(b).reverse(), r = [...hin, ...her.slice(1)].map(([i, j]) => [O().X(i), O().Zz(j)]), w = r.map((p, i) => [0, 1].map(c => (r[Math.max(0, i - 1)][c] + p[c] * 2 + r[Math.min(r.length - 1, i + 1)][c]) / 4)); w[hin.length - 1] = r[hin.length - 1]; const s = [0]; for (let i = 1; i < w.length; i++) s.push(s[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]));
    return { w, s, mitte: s[hin.length - 1], ende: s.at(-1), bei(q) { let i = 1; while (i < s.length - 1 && s[i] < q) i++; const k_ = clamp((q - s[i - 1]) / (s[i] - s[i - 1] || 1), 0, 1), [ax, az] = w[i - 1], [bx, bz] = w[i]; return { x: misch(ax, bx, k_), z: misch(az, bz, k_), ry: Math.atan2(bx - ax, bz - az) }; } };
  }

  // ---------- Ein Reisender mit Laterne ----------
  const REISE = [['m', 2, 'er'], ['m', 5, 'er'], ['w', 4, 'sie'], ['m', 7, 'er'], ['w', 6, 'sie']];
  function reisender(st, tempo = 1.35) {
    const [typ, i, wer] = pick(REISE), p = st.bei(0), e = fig(typ, 0, 0, { i, geist: 1 }); e.x = p.x; e.z = p.z; e.ry = p.ry; O().stelle(e); W.sk.haende?.(e.fig, { detail: .7 }); e.fig.haende?.({ griffR: 1 }); const g = O().mesh(laterneBau, p.x, .8, p.z), gl = O().glut(0, 0, 0, 0xffb45a, .75, .95), l = O().lampe(p.x, 1.1, p.z, 0xffa860, 15, 9); l.wichtig = 9; const hut = wer === 'er' ? pick(HUT.slice(1)) : 0; let h = null; if (hut) { h = O().mesh(hutBau(hut), 0, 0, 0); } A.lichtNeu();
    e.reise = { st, s: 0, v: tempo, g, gl, l, hut, h, wer, T: 0, halt: 0, boden: 0 }; return e;
  }
  function reise(e, dt) {
    const r = e.reise; if (!r) return; if (!r.fest) { if (r.halt > 0) { r.halt -= dt; e.v = 0; } else { r.s += r.v * dt; e.v = r.v; const p = r.st.bei(r.s); e.x = p.x; e.z = p.z; e.ry += A.wd(p.ry, e.ry) * Math.min(1, dt * 5); if ((r.T -= dt) < 0) { r.T = .62; K.step(.7, 'erde', e); } } }
    if (r.h && !r.hutLos) { const k = teil(e.fig, 4, 0, .115, -.01); r.h.position.set(...k); r.h.rotation.y = e.ry; }
    if (!r.boden) { const k = teil(e.fig, 7, 0, -.09, 0), w = Math.sin(t * 4.1) * .07; r.g.position.set(k[0], k[1] - .24, k[2]); r.g.rotation.set(w, e.ry, w * .6); } const q = r.g.position; r.gl.position.set(q.x, q.y + .10, q.z); r.l.x = q.x + Math.sin(e.ry) * .3; r.l.y = q.y + .25; r.l.z = q.z + Math.cos(e.ry) * .3; if (!r.aus) r.l.int = 15 + Math.sin(t * 13) * 1.1;
  }
  function reiseWeg(e) { const r = e?.reise; if (!r) return; e.reise = null; for (const q of [r.g, r.gl, r.hutLos === 2 ? null : r.h]) q?.parent?.remove(q); r.l.int = 0; r.l.aus = 1; A.lichtNeu(); weg(e); }

  // ---------- Der Ast ----------
  // Kopfüber am Ast über der Mitte des Wegs. Der Kopf hängt in 3,1 m Höhe, das Gesicht zeigt dem entgegen, der kommt
  function hinauf(o) {
    const s = S(), tw = TW(); if (tw.tag !== s.tag) { tw.tag = s.tag; tw.zahl = 0; } const [zi, zj] = astZiel(o), x = O().X(zi), z = O().Zz(zj), st = strecke(zi, zj), ein = st.bei(st.mitte - 6), dir = Math.atan2(ein.x - x, ein.z - z), L = Math.hypot(x - o.x, z - o.z) || 1;
    n.sz = 1; G.fest = true; A.stickAus?.(); tat(); A.finster(1); K.husch(); G.ohneKasimir = true;
    ruhe(true); spaeter(.42, () => { if (!da()) return; P.x = x; P.z = z; P.ry = dir; P.v = 0; P.py = AST_Y; P.kopf = Math.PI; if (P.fig.waffe) P.fig.waffe.visible = false; P.fig.spiel('kopfunter', { neu: 1 }); miene(P.fig, { laecheln: 0, lider: .1 }, 20); K.creak(P); O().begleiterWeg?.();
      n.w = { o, x, z, dir, st, bx: (x - o.x) / L, bz: (z - o.z) / L, t: 0, sicht: Math.sign(Math.cos(dir) * (x - o.x) - Math.sin(dir) * (z - o.z)) || 1, wart: 2.5, e: null, wie: '', erst: !tw.ast }; n.licht = O().lampe(x + Math.sin(dir) * 1.5, 3.7, z + Math.cos(dir) * 1.5, 0x9cb8e8, 5, 4.5); n.licht.wichtig = 9; A.lichtNeu();
      // Erst sein Gesicht, aufrecht wie immer. Dann dreht sich die Welt, und man sieht, dass er es ist, der falsch herum hängt
      const f = [Math.sin(dir), Math.cos(dir)]; spaeter(.2, () => { if (!n.w) return; kamera({ p: () => [x + f[0] * 1.05, 3.16, z + f[1] * 1.05], z: () => teil(P.fig, 4, 0, .02, 0), f: hoch() ? 40 : 32, r: Math.PI, atem: .004 }); A.finsterJetzt(1); A.finster(0); });
      folge([1.6, () => { kamera({ p: () => [x + f[0] * 1.75, 3.3, z + f[1] * 1.75], z: () => teil(P.fig, 4, 0, -.12, 0), f: hoch() ? 46 : 36, r: 0, weich: 2.1, atem: .004 }); }], [2.1, () => { if (n.w) n.w.erst ? ersteNacht() : warten(); }]); });
  }
  const quer = w => [Math.cos(w.dir), -Math.sin(w.dir)];
  // Über seine Schulter die Straße entlang
  function warteBild() {
    const w = n.w, f = [Math.sin(w.dir), Math.cos(w.dir)], q = quer(w), s = -(Math.sign(q[0] * w.bx + q[1] * w.bz) || 1), a = w.st.bei(w.st.mitte - 9); P.fig.spiel('fledermaus', { neu: 1 }); lichtAn(w.x - f[0] * 1.2 + q[0] * s * 1.9, 3.9, w.z - f[1] * 1.2 + q[1] * s * 1.9, 0x9cb8e8, 5, 4.5);
    kamera({ p: () => [w.x - f[0] * 1.55 + q[0] * s * .62, 3.55, w.z - f[1] * 1.55 + q[1] * s * .62], z: () => { const e = w.e, k = e ? glatt((8 - weit(e, w)) / 6) : 0, x = misch(w.x, a.x, .8), z = misch(w.z, a.z, .8); return [misch(x, e ? e.x : x, k), misch(1.5, 1.1, k), misch(z, e ? e.z + f[1] * .3 : z, k)]; }, f: hoch() ? 58 : 46, atem: .010 });
  }
  function lichtAn(x, y, z, c, int, r) { const l = n.licht; if (!l) return; l.x = x; l.y = y; l.z = z; l.color = c; l.int = int; l.range = r; A.lichtNeu(); }
  function warten() { const w = n.w; w.wie = 'warten'; w.wart = rnd(2, 4); warteBild(); }
  function runter(sag_) {
    const w = n.w; if (!w) return; tat(); w.wie = 'runter'; A.finsterJetzt(1); K.husch(); spaeter(.25, () => { boden(); n.sz = 0; const p = w.st.bei(w.st.mitte + 1.2); P.x = p.x; P.z = p.z; P.ry = w.dir; K.thud(P); A.finster(0); kamera(); cv.yaw = P.ry + Math.PI; G.fest = false; if (sag_) denkt(sag_, 3); A.speichern(); });
  }
  // Alles, was am Ast hängt, geht hier wieder los. Läuft auch bei jedem Raumwechsel
  function boden() { if (P.kopf) { P.kopf = 0; if (P.fig.waffe) P.fig.waffe.visible = true; P.py = 0; for (const k of ['kopfunter', 'fledermaus', 'hinabgreifen', 'festhalten']) P.fig.los(k); miene(P.fig, { laecheln: 0, lider: 0 }, 20); G.ohneKasimir = G.pWeg = false; ruhe(false); } if (n.licht) { n.licht.int = 0; n.licht.aus = 1; n.licht = null; } reiseWeg(n.w?.e); if (n.neben) { n.neben.weg(); n.neben = null; } n.w = null; tat(); A.lichtNeu(); }

  // Beim ersten Mal ist man dort oben nicht allein
  function ersteNacht() {
    const w = n.w, f = [Math.sin(w.dir), Math.cos(w.dir)], e = w.e = reisender(w.st, 1.5); e.reise.s = Math.max(0, w.st.mitte - 15); w.wie = 'szene'; warteBild(); K.stille(1);
    // Er hängt weiter außen am selben Ast, dem Helden zugewandt
    const nb = n.neben = W.sk.grausig(W.neu(S().q >= 18 ? 'bleichedunkel' : 'fremder'), { licht: [.012, .010, .008], schwarz: .2 }), nx = w.x + w.bx * .92, nz = w.z + w.bz * .92; nb.tuchAn = false; if (nb.tuch) nb.tuch.m.visible = false; nb.spiel('kopfunter', { neu: 1 }); nb.g.rotation.set(0, w.dir, Math.PI); nb.g.position.set(nx, AST_Y, nz); miene(nb, { lider: 1, laecheln: .9 }, 30); nb.g.visible = false; W.scene.add(nb.g);
    const mx = w.x + w.bx * .46, mz = w.z + w.bz * .46, zwei = (a, y = 3.25) => kamera({ p: () => [mx + f[0] * a + w.bx * .92, y, mz + f[1] * a + w.bz * .92], z: () => [mx, 3.22, mz], f: hoch() ? 44 : 33, atem: .003 });
    folge([4.2, () => { K.stille(0); P.fig.spiel('kopfunter', { neu: 1 }); lichtAn(mx + f[0] * 1.5, 3.7, mz + f[1] * 1.5, 0x9cb8e8, 1.8, 4.5); nb.g.visible = true; zwei(hoch() ? 2.5 : 2.2); }],
      // Die Laterne kommt hinter der Kamera näher. Ihr Licht steigt an beiden hoch
      [2.6, () => { K.heart(.7); w.hell = 1; }], [1.5, () => { K.stich(.35); K.heart(1); }], [1.4, () => { miene(nb, { lider: 0 }, 2.2); w.dreh = 1; }], [1.3, () => { K.traube(66, 3, .3); miene(nb, { laecheln: 1.5 }, 1.2); P.fig.blick = 0; }],
      // Von oben: Der Mensch bleibt stehen, hebt die Laterne und sieht überall hin. Nur nicht nach oben
      [1.7, () => { const r = e.reise; w.hell = 0; n.licht.int = 0; r.s = w.st.mitte - .2; r.halt = 2.6; kamera({ p: () => [mx - f[0] * .5, 4.6, mz - f[1] * .5], z: () => [e.x, .9, e.z], f: hoch() ? 52 : 40, atem: .004 }); K.gasp(); }], [2.9, () => K.step(1, 'erde', e)],
      [1.6, () => { e.reise.s += 7; A.finster(1); }], [.5, () => { nb.g.visible = false; lichtAn(mx + f[0] * 1.7, 5.6, mz + f[1] * 1.7, 0xa8c0f0, 7, 5); G.pWeg = true; kamera({ p: () => [mx + f[0] * (hoch() ? 1.75 : 1.35), AST_Y + .75, mz + f[1] * (hoch() ? 1.75 : 1.35)], z: () => [mx, AST_Y + .12, mz], f: hoch() ? 50 : 38, atem: .004 }); A.finster(0); }],
      [1.0, () => szene([ged('Zwei Stellen am Ast sind blank gerieben.'), ged('Ich hänge zum ersten Mal hier.')], () => { K.stille(1); TW().ast = 1; reiseWeg(w.e); w.e = null; G.pWeg = false; warteBild(); tat('Hinunter', () => runter()); })]);
  }

  function wartSchritt(dt) {
    const w = n.w; w.t += dt; P.v = 0; P.kopf = Math.PI + Math.sin(w.t * 1.15) * .014; if (w.nah && w.e) { if (w.beisst) { const f = [Math.sin(w.dir), Math.cos(w.dir)]; w.ran = Math.min(.34, (w.ran || 0) + dt * .7); w.e.x = w.x + f[0] * (.62 - w.ran); w.e.z = w.z + f[1] * (.62 - w.ran); } w.e.y += (teil(P.fig, 4)[1] - .02 + (w.ran || 0) * .55 - teil(w.e.fig, 4)[1]) * Math.min(1, dt * 14); O().stelle(w.e); } if (w.e) reise(w.e, dt); if (n.neben) { n.neben.anim?.(dt, 0, t); if (w.dreh) { w.kopfd = Math.min(.8, (w.kopfd || 0) + dt * .9); n.neben.blick = w.kopfd * w.sicht; } }
    if (w.hell) { const d = weit(w.e, w), k = Math.max(2.9, d), f = [Math.sin(w.dir), Math.cos(w.dir)], l = n.licht; /* bleibt immer hinter der Kamera, sonst schwebt sein Schein im Bild */ l.color = 0xffa860; l.x = w.x + w.bx * .46 + f[0] * k; l.y = 2.3; l.z = w.z + w.bz * .46 + f[1] * k; l.range = 9; l.int = 62 * glatt(1 - (d - 1) / 6); }
    if (w.wie !== 'warten') return; const e = w.e;
    if (!e) { if ((w.wart -= dt) < 0) { const tw = TW(); if ((tw.zahl || 0) >= 3) { w.wie = 'leer'; return runter('Heute kommt niemand mehr.'); } tw.zahl = (tw.zahl || 0) + 1; w.e = reisender(w.st); w.e.reise.s = Math.max(0, w.st.mitte - 19); w.e.reise.schaut = Math.random() < .4; } knopf(w, 'Hinunter', () => runter()); return; }
    const r = e.reise, d = r.s - w.st.mitte; if (r.schaut && d > -.35) { r.schaut = 0; r.halt = rnd(1.4, 2.4); K.gasp(); } if (d > 9 || r.s >= w.st.ende - .2) { reiseWeg(e); w.e = null; w.wart = rnd(4, 8); return; }
    if (Math.abs(d) < 1.15) knopf(w, 'Zugreifen', () => greifen(true), true); else if (d < 0 && d > -4.2) knopf(w, 'Zugreifen', () => greifen(false), true); else knopf(w, d < 0 ? '' : 'Hinunter', () => runter());
  }
  function knopf(w, l, f, rot) { const k = l + (rot ? f.toString().includes('true') : ''); if (w.kn === k) return; w.kn = k; l ? tat(l, () => { w.kn = ''; f(); }, rot) : tat(); }

  // ---------- Zugreifen ----------
  const SATZ = { er: ['Meine Mutter hat gesagt: Sieh nie nach oben.', 'Ich habe nur Kohle dabei. Bitte.', 'Du bist kein Ast.'], sie: ['Ich dachte, das tropft vom Baum.', 'Ich werde zu Hause erwartet. Um acht.', 'Du hast ja ganz saubere Hände.'] };
  function greifen(gut) {
    const w = n.w, e = w.e, r = e.reise, f = [Math.sin(w.dir), Math.cos(w.dir)], q = quer(w); tat(); w.wie = 'griff'; K.stille(0); r.fest = 1; e.v = 0;
    if (!gut) { // Zu früh: Die Hand greift ins Leere, und jetzt sieht er doch nach oben
      K.husch(); e.ry = Math.atan2(w.x - e.x, w.z - e.z); e.fig.spiel('schreck', { neu: 1 }); miene(e.fig, { schreck: 1, kiefer: .8 }, 20); kamera({ p: () => [w.x - f[0] * .3, 3.9, w.z - f[1] * .3], z: () => teil(e.fig, 4), f: hoch() ? 40 : 30, atem: .01 }); K.scream('mensch'); A.verdacht(5); A.ruettel(.3);
      return folge([1.3, () => { K.stille(1); runter('Zu früh. Er erzählt es jetzt überall.'.replace('Er ', r.wer === 'er' ? 'Er ' : 'Sie ')); }]);
    }
    // Von unten gesehen: Die Laterne fällt, die Füße gehen nach oben aus dem Bild. Dann kommt nur der Hut zurück
    e.x = w.x; e.z = w.z; const lx = w.x + f[0] * .75 + q[0] * .2, lz = w.z + f[1] * .75 + q[1] * .2; r.boden = 1; w.zieh = 0; w.zieh = -.55; w.fall = { y: .8, v: 0, x: lx, z: lz }; n.licht.int = 0; P.fig.spiel('hinabgreifen', { neu: 1 }); spaeter(.5, () => { e.fig.spiel('haengen', { neu: 1 }); miene(e.fig, { schreck: 1, kiefer: .7 }, 20); K.gasp(); K.husch(); A.ruettel(.25); });
    kamera({ p: () => [w.x + f[0] * 3.1 - q[0] * .5, .32, w.z + f[1] * 3.1 - q[1] * .5], z: () => [w.x, hoch() ? 1.15 : .92, w.z], f: hoch() ? 42 : 46, atem: .003 });
    folge([1.75, () => { if (r.h) { r.hutLos = 1; w.hutf = { y: 3.6, v: 0 }; } else K.tropf(P); }], [1.5, () => { K.heart(1); nah(e); }]);
  }
  // Kopf an Kopf. Seiner steht richtig herum, meiner nicht
  function nah(e) {
    const w = n.w, r = e.reise, f = [Math.sin(w.dir), Math.cos(w.dir)], q = quer(w), er = r.wer === 'er'; P.fig.spiel('festhalten', { neu: 1 }); const kp = teil(P.fig, 4), ky = kp[1]; e.x = w.x + f[0] * .62; e.z = w.z + f[1] * .62; e.ry = w.dir + Math.PI; w.zieh = 9; w.nah = 1; e.y = ky - 1.60; e.fig.los('schreck'); e.fig.los('haengen'); e.fig.spiel('hilflos', { neu: 1 }); e.fig.haende?.({ griffR: 0 }); miene(e.fig, { schreck: .8, kiefer: .15 }, 20); O().stelle(e); lichtAn(w.x + f[0] * .5 + q[0] * 2.6, 2.5, w.z + f[1] * .5 + q[1] * 2.6, 0xffb070, 12, 7);
    kamera({ p: () => [w.x + f[0] * .34 + q[0] * 1.55, ky + .04, w.z + f[1] * .34 + q[1] * 1.55], z: () => [w.x + f[0] * .34, ky - .01, w.z + f[1] * .34], f: hoch() ? 42 : 30, atem: .004 });
    szene([{ w: er ? 'Der Reisende' : 'Die Reisende', t: pick(SATZ[r.wer]) }], () => wahl(er ? 'Er hängt an deiner Hand.' : 'Sie hängt an deiner Hand.', '', [['Trinken', er ? 'Er wacht am Wegrand auf.' : 'Sie wacht am Wegrand auf.'], ['Nichts übrig lassen', er ? 'Sein Hut bleibt hier.' : 'Ihre Laterne bleibt hier.', 'red'], ['Absetzen', '', 'quiet']], k => ende(e, k)));
  }
  function ende(e, k) {
    const w = n.w, s = S(), tw = TW(), r = e.reise, er = r.wer === 'er';
    if (k === 2) { mk(2); return runter(er ? 'Er läuft. Er sieht jetzt immer nach oben.' : 'Sie läuft. Sie sieht jetzt immer nach oben.'); }
    K.bite(); w.beisst = 1; miene(e.fig, { lider: .8, schreck: 0 }, 2); A.zustand?.('adern', .6, 1); folge([.6, () => K.schluck()], [.7, () => K.schluck()], [.7, () => { if (k) { K.schluck(); K.heart(.4); } }], [k ? 1.1 : .3, () => {
      A.zustand?.('adern', 0, 1); s.blut = Math.min(s.maxBlut, s.blut + (k ? 50 : 24)); if (k) { mk(-4); s.stat.tote++; A.verdacht(2); (tw.huete ||= []).push([w.o.key || w.o.i, r.hut || 0]); r.hutLos = r.hutLos ? 1 : 0; } else mk(-1); A.hud(); runter(k ? er ? 'Den Hut hänge ich an den Ast. Er findet ihn sonst nicht wieder.' : 'Die Laterne brennt noch. Ich hänge sie an den Ast.' : er ? 'Er schnarcht. Morgen tut ihm der Nacken weh.' : 'Sie schläft. Morgen glaubt sie, es war der Weg.'); spaeter(.6, () => da() && trophaeen()); }]);
  }
  // Wer hier alles ausgetrunken hat, sieht es dem Baum an
  function trophaeen() {
    if (n.tro) for (const m of n.tro) m.parent?.remove(m); n.tro = []; const je = {}; for (const [b, c] of TW().huete || []) { const o = O().ob.find(q => q.art === 'ast' && (q.key || q.i) === b); if (!o) continue; const k = je[b] = (je[b] || 0) + 1, [zi, zj] = astZiel(o), zx = O().X(zi), zz = O().Zz(zj), L = Math.hypot(zx - o.x, zz - o.z), d = L * .42 + (k - 1) * .34; if (d > L - .5) continue; const x = o.x + (zx - o.x) / L * d, z = o.z + (zz - o.z) / L * d;
      const s = O().mesh(q => q.k(3).box(0x6a5a40, 0, 0, 0, .012, .34, .012), x, AST_Y - .28, z), m = c ? O().mesh(hutBau(c), x, AST_Y - .60, z) : O().mesh(laterneBau, x, AST_Y - .72, z); m.rotation.y = k * 1.9; n.tro.push(s, m); if (!c) { const g = O().glut(x, AST_Y - .62, z, 0xffb45a, .5, .8); n.tro.push(g); } }
  }

  // ---------- Fünf Orte ----------
  const an = (o, a, r, y) => [o.x + Math.sin(a) * r, y, o.z + Math.cos(a) * r];
  // Während einer Szene bleibt jedes Tier stehen, und keines steht im Bild
  function ruhe(an_) { if (an_) { n.still = O().fe.filter(e => e.hp > 0 && !e.tot); for (const e of n.still) { e.z_ = 'opfer'; if (weit(e, P) < 15) e.fig.g.visible = false; } } else { for (const e of n.still || []) { e.z_ = 'warte'; e.t = 1; e.fig.g.visible = true; } n.still = null; } }
  // Laden oder Raumwechsel mitten in einer Szene
  function abbruch() { if (P.kopf) boden(); if (n.sz) { P.fig.los(); if (P.fig.waffe) P.fig.waffe.visible = true; A.buehne({}, 9, true); kamera(); G.ernst = G.ohneKasimir = G.pWeg = G.fest = false; } n = {}; }
  function szeneAn() { n.sz = 1; ruhe(true); G.fest = true; A.stickAus?.(); tat(); K.stille(0); G.ernst = true; G.ohneKasimir = true; }
  function szeneAus(ry) { n.sz = 0; ruhe(false); kamera(); if (ry != null) cv.yaw = ry; K.stille(1); G.ernst = false; G.ohneKasimir = false; G.fest = false; A.speichern(); }
  // Im Meiler glüht Holz. Es klopft trotzdem jemand
  function meiler(o) {
    szeneAn(); const a = Math.atan2(P.x - o.x, P.z - o.z), l = O().ob.filter(q => q.art === 'meiler' && q !== o).sort((p, q) => weit(p, o) - weit(q, o))[0] || o; P.x = o.x + Math.sin(a) * 2.62; P.z = o.z + Math.cos(a) * 2.62; P.ry = a + Math.PI - .9; TW().meiler = 1; P.fig.spiel('beugt', { neu: 1 });
    const li = O().lampe(...an(o, a + .75, 2.75, .8), 0xff7a30, 3, 3.4); li.wichtig = 9; A.lichtNeu(); const poch = (z, q, l_, h) => { K.knock(1, q); l_.int = h; spaeter(.28, () => { if (!l_.aus) l_.int = z; }); };
    kamera({ p: () => an(o, a + .62, hoch() ? 4.3 : 4.0, 1.35), z: () => an(o, a + .06, 2.35, 1.32), f: hoch() ? 44 : 34, atem: .004 });
    folge([1.7, () => poch(3, o, li, 9)], [1.2, () => poch(3, o, li, 9)], [1.2, () => { poch(3, o, li, 11); K.heart(.6); }], [1.3, () => tat('Zurückklopfen', () => { tat(); P.fig.los('beugt'); P.ry = a + Math.PI; P.fig.spiel('klopfen', { neu: 1 }); spaeter(.35, () => K.knock(3, P));
      folge([2.9, () => { li.int = 0; li.aus = 1; P.fig.los('klopfen'); const b = Math.atan2(l.x - P.x, l.z - P.z), g = O().lampe(l.x, 2.2, l.z, 0xff6a20, 0, 9); g.wichtig = 9; A.lichtNeu(); kamera({ p: () => [P.x - Math.sin(b) * 1.5 + Math.cos(b) * .45, 1.75, P.z - Math.cos(b) * 1.5 - Math.sin(b) * .45], z: () => [l.x, 1.1, l.z], f: hoch() ? 50 : 38, atem: .006 }); P.ry = b; for (let i = 0; i < 3; i++) spaeter(1 + i * 1.2, () => poch(14, l, g, 60)); spaeter(5.2, () => { g.int = 0; g.aus = 1; A.lichtNeu(); }); }], [4.8, () => szene([ged('Das kam aus dem anderen.')], () => szeneAus(P.ry + Math.PI))]); })]);
  }
  // An der Köhlerhütte antwortet jemand, den der Held kennt
  function koehler(o) {
    szeneAn(); TW().koehler = 1; const T = [o.x + Math.sin(.4) * 2.6, o.z + Math.cos(.4) * 2.6]; P.x = o.x + Math.sin(.4) * 3.25; P.z = o.z + Math.cos(.4) * 3.25; P.ry = .4 + Math.PI; K.knock(3, { x: T[0], z: T[1] }); P.fig.spiel('geste1', { neu: 1 });
    kamera({ p: () => [P.x + Math.sin(.4) * 1.5 + Math.cos(.4) * .7, 1.72, P.z + Math.cos(.4) * 1.5 - Math.sin(.4) * .7], z: () => [T[0], 1.25, T[1]], f: hoch() ? 50 : 38, atem: .006 });
    folge([2.6, () => szene([{ w: S().name || 'Du', t: 'Herein.' }], () => { K.heart(.9); kamera({ p: () => [T[0], 1.35, T[1]], z: () => teil(P.fig, 4, 0, -.02, 0), f: hoch() ? 36 : 28, atem: .003 }); const l = O().lampe(T[0] - .4, 1.9, T[1] + .4, 0x9cb8e8, 1.7, 4); l.wichtig = 9; A.lichtNeu(); n.weg_ = () => { l.int = 0; l.aus = 1; };
      szene([ged('Das war meine Stimme.')], () => { K.hauch(o); A.buehne({ lampe: .04 }, 1.6); folge([1.9, () => { K.ohr(1, 1); }], [.7, () => szene([{ w: 'Hinter dir', t: 'Herein.' }], () => { K.stich(.6); const b = .4; P.ry = b; kamera({ p: () => [P.x - Math.sin(b) * 1.3 + Math.cos(b) * .4, 1.7, P.z - Math.cos(b) * 1.3 - Math.sin(b) * .4], z: () => [P.x + Math.sin(b) * 6, 1.1, P.z + Math.cos(b) * 6], f: hoch() ? 52 : 40, atem: .008, weich: 9 }); folge([2.4, () => { n.weg_?.(); n.weg_ = null; A.buehne({}, .5); szeneAus(P.ry + Math.PI); }]); })]); }); })]);
  }
  // Drei Seile. Hält man eines an, schwingen die anderen
  function galgenBau(o) {
    n.seile = []; const e = [0, 2.094, 4.189].map(a => [Math.sin(a) * 2.5, Math.cos(a) * 2.5]); for (let k = 0; k < 4; k++) { const r_ = k === 3 ? 1 : k, [a, b] = [e[r_], e[(r_ + 1) % 3]], u = k === 3 ? .76 : .5, neu = k === 3, g = new THREE.Group(); g.position.set(o.x + misch(a[0], b[0], u), SEIL_Y, o.z + misch(a[1], b[1], u)); g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
      const m = O().mesh(q => { q.k(3); for (let i = 0; i < 12; i++) q.add(new THREE.CylinderGeometry(.017, .017, .175, 7), i % 2 ? neu ? 0xb8a274 : 0x8a7450 : neu ? 0xa8925f : 0x7a6644, 0, -.085 - i * .168, 0, 0, 0, i % 2 ? .05 : -.05); for (let i = 0; i < 6; i++) q.add(new THREE.TorusGeometry(.028, .013, 6, 12), 0x8a7450, 0, -2.06 - i * .026, 0, Math.PI / 2, 0, 0); q.add(new THREE.TorusGeometry(.13, .016, 7, 26), 0x7a6644, 0, -2.36, 0, 0, Math.PI / 2, 0, 1, 1.25, 1); }, 0, 0, 0); m.removeFromParent(); g.add(m); g.visible = k < 3 || !!TW().galgen; O().gr.add(g); n.seile.push({ g, a: 0, z: k === 1 ? .20 : 0, ph: k * 1.3 }); }
  }
  function galgen(o) {
    szeneAn(); TW().galgen = 1; const s = n.seile[1], q = s.g.position, a = Math.atan2(q.x - o.x, q.z - o.z); P.x = q.x + Math.sin(a) * .8; P.z = q.z + Math.cos(a) * .8; P.ry = a + Math.PI; const li = O().lampe(o.x + Math.sin(a) * 3.6, 4.4, o.z + Math.cos(a) * 3.6, 0xa8c0f0, 9, 8); li.wichtig = 9; A.lichtNeu(); kamera({ p: () => [q.x + Math.sin(a + .7) * 2.3, 1.35, q.z + Math.cos(a + .7) * 2.3], z: () => [q.x, 2.35, q.z], f: hoch() ? 50 : 40, atem: .004 });
    folge([1.8, () => { s.z = 0; s.a = 0; K.creak(q); }], [1.7, () => { n.seile[0].z = n.seile[2].z = .46; K.knarren(o); kamera({ p: () => an(o, a, 6.4, 1.0), z: () => [o.x, 2.9, o.z], f: hoch() ? 60 : 44, atem: .004 }); }], [2.6, () => tat('Loslassen', () => { tat(); for (const k of n.seile) k.z = 0; for (const k of n.seile) k.a = 0; K.thud(o); A.finsterJetzt(1); n.seile[3].g.visible = true; n.seile[3].z = .07;
      folge([.7, () => { kamera({ p: () => an(o, a, 6.4, 1.0), z: () => [o.x, 2.9, o.z], f: hoch() ? 60 : 44, atem: .004 }); A.finster(0); }], [2.2, () => szene([ged('Vorhin waren es drei.')], () => { li.int = 0; li.aus = 1; n.seile[3].z = 0; A.lichtNeu(); szeneAus(P.ry + Math.PI); })]); })]);
  }
  // Achtzehn Glocken, siebzehn davon ausgestopft
  function glockenBau() {
    n.glocken = []; const l = O().ob.filter(o => o.art === 'glockenbaum'); l.forEach((o, b) => GLOCKE.forEach(([a, d], k) => { a += o.i * .7 + o.j; const g = new THREE.Group(), frei = b === 0 && k === 2, gr = 1.25 + ((b * 3 + k) % 4) * .14; g.position.set(o.x + Math.sin(a) * d, 3.80, o.z + Math.cos(a) * d); g.rotation.y = a;
      const m = O().mesh(q => { q.k(8).add(ringe([[0, .165, .165, 0], [.02, .160, .160, 0], [.10, .115, .115, 0], [.20, .095, .095, 0], [.25, .06, .06, 0], [.27, .012, .012, 0]], 22), 0x7a5a2c, 0, -.62, 0).box(0x4a3a24, 0, -.17, 0, .02, .36, .02); if (frei) q.add(new THREE.CylinderGeometry(.008, .008, .3, 7), 0x2a241c, 0, -.48, 0).add(new THREE.SphereGeometry(.042, 12, 9), 0x2a241c, 0, -.635, 0); else { q.k(1).add(new THREE.SphereGeometry(.125, 12, 8), 0x1c100c, 0, -.60, 0, 0, 0, 0, 1, .5, 1); const farbe = [0x2a1712, 0x5a4630, 0x120d0c, 0x6a5a48][(b + k) % 4]; for (let i = 0; i < 26; i++) { const w = i * 2.4, r = .03 + (i % 5) * .02, l = .16 + (i * 7 % 9) * .035, x = Math.cos(w) * r, z = Math.sin(w) * r, ax = Math.cos(w) * .035, az = Math.sin(w) * .035; q.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, -.62, z], [x + ax, -.62 - l * .3, z + az], [x + ax * 1.3, -.62 - l * .7, z + az * 1.2], [x + ax * .8, -.62 - l, z + az * .7]].map(p => new THREE.Vector3(...p))), 5, .0035, 3), farbe, 0, 0, 0); } } }, 0, 0, 0); m.removeFromParent(); m.scale.setScalar(gr); if (frei) { m.position.y = -.68; const s = O().mesh(q => q.k(3).box(0x6a5a40, 0, -.42, 0, .02, .84, .02), 0, 0, 0); s.removeFromParent(); g.add(s); } g.add(m); O().gr.add(g); const e = { g, m, o, frei, a: 0, z: 0, ph: b * .9 + k * 2.1 }; n.glocken.push(e); if (frei) n.frei = e; }));
  }
  function glocken() {
    szeneAn(); TW().glocken = 1; const e = n.frei, q = e.g.position, nb = n.glocken.find(k => k.o === e.o && k !== e).g.position, w = Math.atan2(q.x - nb.x, q.z - nb.z); P.x = q.x - .30; P.z = q.z; P.ry = Math.PI / 2; const waffe = P.fig.waffe; if (waffe) waffe.visible = false; P.fig.spiel('hochfassen', { neu: 1 });
    // Erst eine von den anderen, ganz nah. Der Blick in die ganze Lichtung ist ausgesucht: Von hier hängen sechs Glocken frei im Bild
    const l = O().lampe(nb.x + Math.sin(w) * 1.5, 2.2, nb.z + Math.cos(w) * 1.5, 0xb8c8f0, 9, 6); l.wichtig = 9; A.lichtNeu(); kamera({ p: () => [nb.x + Math.sin(w + .5) * 1.35, 2.35, nb.z + Math.cos(w + .5) * 1.35], z: () => [nb.x, 2.86, nb.z], f: hoch() ? 42 : 34, atem: .003 });
    folge([1.4, () => szene([ged('Siebzehn sind ausgestopft. Mit Haar.')], () => { l.x = q.x + 2.2; l.y = 3.4; l.z = q.z + 1.6; l.int = 16; l.range = 11; A.lichtNeu(); const cx = q.x + 4.36, cz = q.z + .02; kamera({ p: () => [cx, 1.42, cz], z: () => [cx - 5.93, 2.15, cz + .92], f: hoch() ? 54 : 48, atem: .004 });
      folge([1.5, () => { for (const k of n.glocken) if (!k.frei) k.z = .62; K.hauch(P); }], [.8, () => K.thud(P)], [.9, () => K.thud(P)], [.9, () => { K.thud(P); K.heart(1); }], [.9, () => { for (const k of n.glocken) { k.z = 0; k.a = 0; } K.stich(.3); }], [1.5, () => { P.fig.los('hochfassen'); e.z = .5; K.bell(1, q); }], [2.6, () => { e.z = 0; l.int = 0; l.aus = 1; if (waffe) waffe.visible = true; A.lichtNeu(); szeneAus(P.ry + Math.PI); }]); })]);
  }
  // Der Hochsitz zeigt nicht auf Wild. Und wer hier saß, ist noch in der Nähe
  function sitz(o) {
    szeneAn(); TW().sitz = 1; A.finsterJetzt(1); K.creak(o); const vor = [P.x, P.z], H_ = 4.2, x = o.x, z = o.z, st = [x + 1.135, H_ + 1.096, z + .603], bau = [], flach = (c, a, b, u, v, w, op = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, fog: false })); m.position.set(u, v, w); m.rotation.y = -Math.PI / 2; O().gr.add(m); bau.push(m); return m; };
    // Das eigene Fenster: weit weg gedacht, aber dicht vor den Bäumen gebaut, damit kein Zweig davor hängt
    const fx = x + 6.2, fy = H_ + 2.04, fz = z - .16; flach(0x0b0807, .50, .56, fx + .02, fy, fz); for (const a of [-.11, .11]) for (const c of [-.12, .12]) flach(0xffb860, .19, .21, fx, fy + c, fz + a); const gl = O().glut(fx - .1, fy, fz, 0xffa850, 1.7, .55), ra = O().glut(...st, 0xff6a24, .07, 1), l = O().lampe(x + .3, H_ + 1.9, z - .3, 0xa8c0f0, 7, 4), hut = O().mesh(hutBau(HUT[0]), x + .05, H_ - .5, z - 1.36), stumpf = O().mesh(b => b.k(0).add(new THREE.LatheGeometry([[.082, -.012], [.081, .010], [.074, .016], [.050, .020], [.034, .023], [.029, .030], [.027, .046], [.023, .050], [.014, .045], [.001, .043]].map(q => new THREE.Vector2(...q)), 20), 0xcfc3a4, 0, 0, 0).add(new THREE.CylinderGeometry(.0028, .0034, .022, 6), 0x0a0806, .001, .054, 0, .16), st[0], st[1] - .064, st[2]), hell = O().lampe(x - .15, H_ - 2, z - 5.2, 0x9db4e8, 0, 6); bau.push(gl, ra, hut, stumpf); l.wichtig = 9; hut.scale.set(1.15, 1.7, 1.15); A.lichtNeu(); G.pWeg = true;
    const rauch = [0, 1, 2, 3, 4].map(() => { const m = O().glut(st[0], st[1], st[2], 0x8a94a8, .12, .2); bau.push(m); return m; });
    spaeter(.8, () => { A.finster(0); kamera({ p: () => [x - .30, H_ + 1.48, z - .05], z: () => [x + 6, H_ + (hoch() ? 1.75 : 1.55), z + .25], f: hoch() ? 58 : 46, atem: .004 }); });
    n.sitz = () => { ra.material.opacity = .75 + .25 * Math.sin(t * 7); rauch.forEach((m, i) => { const k = (t * .32 + i / 5) % 1; m.position.set(st[0] + Math.sin(t + i) * .02 * k, st[1] + k * .42, st[2] + Math.sin(t * 1.7 + i * 2) * .03 * k); m.scale.setScalar(.05 + k * .16); m.material.opacity = .30 * Math.sin(k * 3.14); }); };
    folge([2.8, () => szene([ged('Elf Kerzen. Ein Stuhl. Und dahinten mein Fenster.')], () => { kamera({ p: () => [x + .42, H_ + 1.36, z + .30], z: () => [st[0], st[1] + .05, st[2] + .04], f: hoch() ? 34 : 26, atem: .002 }); szene([ged('Eine glüht noch.')], () => {
      folge([.9, () => K.creak(o)], [1.1, () => { K.creak(o); l.x = x + .5; l.z = z - .4; l.int = 9; hell.int = 13; hell.wichtig = 8; A.lichtNeu(); kamera({ p: () => [x + .16, H_ + 1.42, z + .70], z: () => [x + .02, H_ + .22, z - 1.3], f: hoch() ? 52 : 42, atem: .003 }); }], [1.2, () => { K.creak(o); K.heart(1); }], [1.0, () => { n.hut = { m: hut, y0: H_ - .5, y1: H_ + .10, t: 0 }; K.knarren(o); }], [2.7, () => { K.stich(.7); A.finsterJetzt(1); n.hut = null; n.sitz = null; for (const m of bau) m.parent?.remove(m); l.int = hell.int = 0; l.aus = hell.aus = 1; }], [.9, () => { G.pWeg = false; [P.x, P.z] = vor; P.ry = Math.PI; A.lichtNeu(); A.finster(0); szeneAus(0); }]); }); })]);
  }

  // ---------- Anschluss an das Spiel ----------
  function bauen() {
    const o = O(), s = S(); n = {}; const nacht = () => A.nacht() && !G.hell && !G.fest; galgenBau(o.ob.find(q => q.art === 'galgen')); glockenBau(); trophaeen(); if (s.mensch) return;
    const st = (q, l, f, w, wenn, dx = 0, dz = 0) => { const p = G.stelle(0, 0, l, () => f(q), { rid: 'tiefwald', w, wenn }); p.x = q.x + dx; p.z = q.z + dz; return p; };
    for (const q of o.ob.filter(q => q.art === 'ast')) { const [i, j] = astZiel(q); st(q, 'Hinaufspringen', hinauf, 2.1, nacht, o.X(i) - q.x, o.Zz(j) - q.z); }
    for (const q of o.ob.filter(q => q.art === 'meiler')) st(q, 'Am Meiler horchen', meiler, 3.5, () => nacht() && !TW().meiler);
    for (const q of o.ob.filter(q => q.art === 'koehler')) st(q, 'Anklopfen', koehler, 2.0, () => nacht() && !TW().koehler, Math.sin(.4) * 3.2, Math.cos(.4) * 3.2);
    { const q = o.ob.find(q => q.art === 'galgen'); if (q) st(q, 'Das Seil anhalten', galgen, 3.4, () => nacht() && !TW().galgen); }
    if (n.frei) { const p = n.frei.g.position; st({ x: p.x, z: p.z }, 'Die eine Glocke festhalten', glocken, 2.0, () => nacht() && !TW().glocken); }
    { const q = o.ob.find(q => q.art === 'hochsitz'); if (q) st(q, 'Hinaufsteigen', sitz, 1.9, () => nacht() && !TW().sitz, 0, -2.7); }
  }
  { const a = G.bevoelkern; G.bevoelkern = r => { if (P.kopf || n.sz) abbruch(); a?.(r); if (O().rid !== r) return; if (r === 'tiefwald') bauen(); else n = {}; }; }
  { const a = G.raum; G.raum = (id, k) => { a?.(id, k); if (id !== 'welt' || k !== 'tiefwald' || S().mensch || TW().da) return; TW().da = 1; spaeter(2.4, () => da() && !G.fest && szene([KAS('Hier war ich noch nie. Das heißt etwas. Ich war überall.')])); }; }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (!da()) return; t += dt; if (n.w || n.sz) P.schutz = Math.max(P.schutz, .5); if (n.w) wartSchritt(dt);
    if (n.w?.zieh != null && n.w.zieh < 9 && n.w.e) { const w = n.w, e = w.e, r = e.reise; w.zieh += dt; e.y = 5.2 * Math.max(0, w.zieh / .8) ** 1.6; O().stelle(e); if (w.fall && w.zieh > 0) { const q = w.fall; q.v += 9.8 * dt; q.y = Math.max(.07, q.y - q.v * dt); if (q.y <= .07 && !q.da) { q.da = 1; K.clank(q); } r.g.position.set(q.x, q.y, q.z); r.g.rotation.set(q.da ? 1.45 : .4, .6, 0); } if (w.hutf) { const q = w.hutf; q.v = Math.min(2.6, q.v + 9.8 * dt); q.y = Math.max(.02, q.y - q.v * dt); r.h.position.set(w.x + .2 + Math.sin(q.y * 3) * .12, q.y, w.z + .1); r.h.rotation.set(Math.sin(q.y * 4) * .3 * Math.min(1, q.y), q.y * 2, 0); } }
    if (n.seile) for (const q of n.seile) { if (q.z || q.a > .001) q.a += (q.z - q.a) * Math.min(1, dt * 1.6); q.g.rotation.x = Math.sin(t * 2.05 + q.ph) * q.a; }
    if (n.glocken) for (const q of n.glocken) { if (q.z || q.a > .001) q.a += (q.z - q.a) * Math.min(1, dt * 3); q.m.rotation.x = Math.sin(t * 4.2 + q.ph * .3) * q.a; }
    n.sitz?.(); if (n.hut) { n.hut.t += dt; n.hut.m.position.y = misch(n.hut.y0, n.hut.y1, glatt(n.hut.t / 1.9)); } }; }
  { const a = G.wegZu; G.wegZu = d => { const s = S(), k = O().rid; if (!s.mensch) { if (d.zu === 'tiefwald' && k === 'wald' && s.q < 9) return 'Dort hinten brennt kein einziges Licht. Nicht heute.'; if (d.zu === 'tiefwald' && k === 'heimweg' && s.dh?.st === 5) return 'Nicht wieder tiefer hinein. Nach Hause.'; if (d.zu === 'dornhag' && k === 'heimweg' && s.dh?.st !== 5 && s.dh?.st !== 6) return 'Das Tor ist zu. Hier bittet mich niemand herein.'; } return a(d); }; }
  { const a = G.aufgaben; G.aufgaben = x => { const l = a(x), s = S(), tw = s.tw; if (s.mensch || !tw?.da) return l; const z = ['ast', 'meiler', 'koehler', 'galgen', 'glocken', 'sitz'].filter(k => tw[k]).length; l.push(['Der tiefe Wald', z < 6 ? `Westlich vom Krähenwald. Nachts hast du dort ${['noch nichts', 'eines', 'zwei', 'drei', 'vier', 'fünf'][z]} von sechs Dingen gefunden.` : 'Du hast alles gefunden, was dort auf dich gewartet hat. Von den Ästen über der Straße kannst du weiter jagen.', z === 6]); return l; }; }
  G.tiefwald = { get n() { return n; }, hinauf, astZiel, strecke, greifen, nah, boden, warten, meiler, koehler, galgen, glocken, sitz, TW };
};
