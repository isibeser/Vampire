if(window.FIGURFASSUNG!=='?v=38'&&location.search!=='?neu=38')location.replace(location.pathname+'?neu=38');
// Rückblicke: was 1612 an der Küchentür geschah und an allen Türen danach.
// Gespielt wird auf einer eigenen kleinen Bühne weit neben dem Raum. Wer „Öffnen“ drückt, ist jedes Mal sie.
window.baueRueckblick = function (A, G, H) {
  const { THREE, W, K, P, denkt, spaeter } = A, { kamera, folge, teil, inschrift, falsch, haube } = H, O = () => A.ort, hoch = () => innerHeight > innerWidth, glatt = k => (k = k < 0 ? 0 : k > 1 ? 1 : k, k * k * (3 - 2 * k)), misch = (a, b, k) => a + (b - a) * k;
  let n = null, t = 0;

  // ---------- Bühne ----------
  function lampe(i, x, y, z, int, farbe = 0xffa24f, weit = 6) { const l = n.l[i] ||= O().lampe(0, 0, 0, farbe, 0, weit, 0); Object.assign(l, { x: n.x + x, y, z: n.z + z, int, color: farbe, range: weit, aus: int <= .01, wichtig: 9 }); A.lichtNeu(); }
  const dunkel = () => { for (const i in n.l) Object.assign(n.l[i], { int: 0, aus: 1 }); A.lichtNeu(); };
  const bau = (f, x = 0, y = 0, z = 0) => { const q = O().mesh(f, n.x + x, y, n.z + z); n.dinge.push(q); return q; };
  const dazu = (q, x = 0, y = 0, z = 0) => { q.position.set(n.x + x, y, n.z + z); O().gr.add(q); n.dinge.push(q); return q; };
  function wer(typ, i, x, z, ry, clip = 'hypnose') { const f = W.neu(typ, i); f.g.position.set(n.x + x, 0, n.z + z); f.g.rotation.y = ry; f.spiel(clip, { neu: 1, ein: .01 }); f.tuch?.neu(); n.leute.push(f); return f; }
  const ort = (x, y, z) => [n.x + x, y, n.z + z], ka = (p, z, f, o = {}) => kamera({ p: typeof p === 'function' ? p : () => ort(...p), z: typeof z === 'function' ? z : () => ort(...z), f: hoch() ? f * 1.38 : f, atem: .003, ...o });
  function auf() {
    n = { gr: O().gr, ort: [P.x, P.z, P.ry], x: O().X(0) - 70, z: O().Zz(0) - 70, l: {}, dinge: [], leute: [], w: 0, wz: 0, fest: G.fest, kas: G.ohneKasimir }; G.fest = true; G.pWeg = 1; G.ohneKasimir = true; A.stickAus?.(); A.buehne({ karte: 0, lampe: 0, mond: 0, umgeb: .035 }, 9, 1); P.x = n.x; P.z = n.z; K.stille(0); A.lid(0, 9);
  }
  function leeren() { for (const f of n.leute) f.weg(); for (const q of n.dinge) { q.parent?.remove(q); if (!q.geometry?.userData.teil) q.geometry?.dispose(); } n.leute = []; n.dinge = []; n.tuer = n.sie = n.er = n.jeder = n.regen = n.halt = null; n.w = n.wz = n.fz = n.fahrt = 0; dunkel(); }
  // Schwarz, umbauen, wieder hell. Bei jedem Schnitt ein Lidschlag
  const schnitt = f => () => { A.lid(1, 12); spaeter(.16, () => { leeren(); f(); A.lid(0, 9); }); };
  function zu(dann) { A.lid(1, 9); spaeter(.25, () => { leeren(); const [x, z, ry] = n.ort; P.x = x; P.z = z; P.ry = ry; G.pWeg = 0; G.ohneKasimir = n.kas; n = null; A.buehne(); kamera(); G.fest = true; dann(); A.lid(0, 5); }); }

  // Regen vor der Tür: dünne Striche, die im Gegenlicht aufleuchten
  function regen(b = 4, z0 = .5, z1 = 4.5) {
    const N = 260, a = new Float32Array(N * 18), q = new Float32Array(N * 12); for (let i = 0; i < N; i++) { const x = A.rnd(-b, b), z = A.rnd(z0, z1), s = A.rnd(0, 1), l = A.rnd(.10, .24); [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]].forEach(([u, v], j) => { a.set([x + u * .0030, v * l, z], i * 18 + j * 3); q.set([s, v], i * 12 + j * 2); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 2));
    const m = new THREE.ShaderMaterial({ name: 'striche', transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { t: { value: 0 } }, vertexShader: 'attribute vec2 q;uniform float t;varying float v;void main(){vec3 p=position;p.y+=fract(q.x-t*(1.9+q.x*.5))*3.6-.1;p.x+=p.y*.05;v=q.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(vec3(.16,.19,.23)*sin(v*3.1416),1.);}' });
    m.userData.t = 1; const r = new THREE.Mesh(g, m); r.frustumCulled = false; n.regen = m.uniforms; n.striche = r; return dazu(r);
  }
  // Die Nacht hinter der Tür: unten Nebel, oben fast nichts, davor steht jeder als Schatten
  function nacht(farbe = [.030, .041, .056], z = 5) {
    const m = new THREE.ShaderMaterial({ name: 'fernenacht', uniforms: { f: { value: new THREE.Vector3(...farbe) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 f;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float r(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1.,0.)),k.x),mix(h(i+vec2(0.,1.)),h(i+1.),k.x),k.y);}
void main(){vec2 p=(u-vec2(.5,.36))*vec2(2.4,1.5);float a=exp(-dot(p,p)*3.2)*(.62+.55*r(u*vec2(9.,6.))+.25*r(u*23.));gl_FragColor=vec4(f*a,gl_FragCoord.w);}` }); const q = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), m); q.rotation.y = Math.PI; return dazu(q, .5, 2.6, z);
  }

  // ---------- Eine Tür ----------
  // Angel links (x = 0), Klinke rechts, sie geht nach draußen auf (+z). Dieselbe Einstellung wie in seinem Blut, bei der Verwandlung
  function tuer({ wand = 0x6d6a62, art = 1, holz = [0x3a2415, 0x322012, 0x3f2817, 0x35210f], sie = 'magd', i = 0, draussen = [.030, .041, .056], licht = 0xffa24f } = {}) {
    n.tuer = bau(b => { b.k(3); for (let q = 0; q < 4; q++) b.box(holz[q % holz.length], .115 + q * .235, 1.1, 0, .225, 2.2, .06); b.box(0x2a180d, .47, .55, -.045, .90, .13, .03).box(0x2a180d, .47, 1.75, -.045, .90, .13, .03); b.k(8).box(0x3b3a38, .84, 1.05, -.05, .055, .22, .02).add(new THREE.CylinderGeometry(.011, .011, .06, 10), 0x4a4844, .84, 1.08, -.085, Math.PI / 2, 0, 0).add(new THREE.CylinderGeometry(.010, .012, .15, 12), 0x4a4844, .775, 1.08, -.115, 0, 0, Math.PI / 2); });
    bau(b => { b.k(art).box(wand, -1.55, 1.6, .06, 3.0, 3.2, .30).box(wand, 2.53, 1.6, .06, 3.0, 3.2, .30).box(wand, .47, 2.75, .06, 1.2, .95, .30); b.k(3).box(0x2a1a10, -.07, 1.12, .02, .12, 2.28, .36).box(0x2a1a10, 1.01, 1.12, .02, .12, 2.28, .36).box(0x2a1a10, .47, 2.29, .02, 1.24, .14, .38); b.k(1.1).box(0x55585a, .47, .02, .10, 1.10, .08, .46).box(0x3d4042, .5, -.06, -2.2, 7, .10, 4.6).box(0x24292c, .5, -.09, 3.2, 9, .10, 6.2); });
    // Hinter ihr: eine Küche, die man nur am Feuer erkennt
    bau(b => { b.k(art).box(wand, .5, 1.6, -4.3, 7, 3.2, .3); b.k(3).box(0x2a1a10, -1.2, .82, -3.3, 1.5, .07, .8); for (const x of [-1.85, -.55]) b.box(0x24150c, x, .40, -3.3, .08, .80, .7); b.k(6); for (let q = 0; q < 4; q++) b.add(new THREE.CylinderGeometry(.07, .05, .14, 14), 0x7a6a54, -1.7 + q * .3, .93, -3.3); }); const g = W.schein ? W.schein(0xff8a3a, 1.6, .5) : null; if (g) { W.tinte(g); dazu(g, 1.7, .7, -3.9); }
    nacht(draussen); regen(); const e = n.sie = wer(sie, i, .98, -.60, 0); if (sie === 'magd') haube(e); W.sk.haende(e, { detail: .7 }); e.haende({ griffR: .8 }); e.hin = { R: { o: ort(.80, 1.135, -.175), fi: [-.10, -.55, .75], ha: [0, -.8, -.5], el: [-.6, -.6, -.2] } };
    lampe(0, .22, 1.58, -.92, 18, licht, 7); lampe(1, 1.6, .9, -3.4, 9, 0xff7a30, 5); n.zug = [[.02, 1.27, -.80], [.76, 1.10, -.10], 0];
  }
  const vorDerHand = () => { n.fahrt = 0; ka(() => { const k = glatt(n.fahrt), a = n.zug[0]; return ort(misch(a[0], .06, k), misch(a[1], 1.50, k), misch(a[2], -1.72, k)); }, () => { const k = glatt(n.fahrt), h = .6 * Math.sin(-n.w); return ort(misch(.76, .50, k), misch(1.10, 1.46, k), misch(-.10 + h * .4, 1.2, k)); }, 34); };
  // Er steht immer gleich da. Der Hut, die Schultern, ein Schritt Abstand
  function er(z = 1.55) { const f = n.er = wer('fremder', 0, .50, z, Math.PI); lampe(2, 1.0, 2.5, z + .9, 22, 0x9cc0f0, 6); lampe(0, .22, 1.58, -.92, 9, 0xffa24f, 7); return f; }
  function oeffnen(dann) { K.riegel(P); er(); spaeter(.18, () => { K.creak(P); n.wz = 1.75; n.fz = 1; K.stille(0); }); spaeter(1.5, dann); }
  const knopf = f => A.tat('Öffnen', () => { A.tat(); f(); });

  // ---------- 1612 ----------
  function kueche(weiter) {
    auf(); A.lid(1, 9, 1); tuer(); vorDerHand(); A.lid(0, 4);
    folge([.6, () => denkt('1612. Es regnet.', 2)], [1.6, () => K.knock(3, P)], [1.3, () => knopf(() => oeffnen(() => {
      denkt('Er hat so freundlich gefragt.', 2.4);
      folge([1.7, gesicht], [2.6, kinn], [.5, () => denkt('„Sie öffnen so schön Türen, Mira.“', 2.6)], [2.7, () => denkt('„Behalten Sie das bei.“', 2)], [2.0, () => { K.phon(311, 4, .07); }], [.4, schnitt(() => brunnen(weiter))]);
    }))]);
  }
  // Von draußen, durch seine Augen: Jetzt sieht man, wer die Magd ist
  function gesicht() { const e = n.sie; n.striche.visible = false; n.er.g.visible = false; if (n.er.tuch) n.er.tuch.m.visible = false; e.hin = null; W.sk.miene(e, { laecheln: .35 }); e.g.position.set(n.x + .56, 0, n.z - .42); e.g.rotation.y = 0; lampe(0, 1.05, 1.62, .35, 5, 0xffb070, 3); K.leier(null, 11, .5, 1); ka([.34, 1.66, .92], () => teil(e, 4, 0, .035, 0), 30); }
  function kinn() {
    const e = n.sie, f = n.er; f.g.visible = true; if (f.tuch) f.tuch.m.visible = true; /* Beide stehen jetzt in der Küche, sonst verdeckt der Türrahmen ihn */ e.g.position.set(n.x + .50, 0, n.z - 1.62); f.g.position.set(n.x + .50, 0, n.z - 1.06); f.g.rotation.y = Math.PI; f.spiel('hypnose', { neu: 1, ein: .01 }); f.tuch?.neu(); W.sk.haende(f, { naegel: 1.1 }); f.haende({ zeigR: .2, griffR: .35 }); W.sk.miene(e, { laecheln: 0, schreck: .35, lider: .1 }); W.sk.miene(f, { laecheln: .5 });
    f.tuchAn = false; if (f.tuch) f.tuch.m.visible = false; f.hin = {}; n.halt = () => { e.g.updateMatrixWorld(true); const k = teil(e, 4, .0, -.055, .085); f.hin.R = { o: [k[0] + .01, k[1] - .125, k[2] + .115], fi: [-.05, .72, -.70], ha: [0, .70, .70], el: [-.5, -.8, .3], elle: .5 }; }; lampe(0, -.60, 1.80, -1.20, 17, 0xffa860, 4); lampe(2, 1.5, 2.0, -.7, 13, 0x9cc0f0, 4); K.stich(.4); ka(() => teil(e, 4, -1.32, .03, .28), () => teil(e, 4, 0, .055, .26), 36, { r: .03 });
  }

  // ---------- Der Brunnen ----------
  // Von ganz unten gesehen: ein heller Kreis, und darin sinkt etwas Weißes
  function brunnen(weiter) {
    bau(b => { b.k(1.1); for (let r = 0; r < 15; r++) for (let i = 0; i < 12; i++) { const a = (i + (r % 2) * .5) / 12 * 6.283; b.box([0x3a4244, 0x2f383b, 0x444c4d][(i + r) % 3], Math.sin(a) * 1.32, .3 + r * .52, Math.cos(a) * 1.32, .70, .50, .26, 0, a, 0); } });
    const s = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), new THREE.ShaderMaterial({ name: 'brunnenhimmel', uniforms: { t: { value: 0 } }, side: THREE.DoubleSide, vertexShader: 'varying vec2 u;void main(){u=position.xy/1.25;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec2 u;void main(){float w=sin(u.x*7.+t*1.3)*sin(u.y*8.-t*1.1)+.5*sin(u.x*15.-t*2.+u.y*9.);float a=smoothstep(1.,.55,length(u));gl_FragColor=vec4(mix(vec3(.05,.10,.12),vec3(.55,.75,.80),a)*(.62+.24*w),gl_FragCoord.w);}' })); s.rotation.x = Math.PI / 2; dazu(s, 0, 7.6, 0); n.flaeche = s.material.uniforms;
    const e = wer('bleiche', 0, 0, 0, .4, 'liegen'); n.sinkt = 0; n.jeder = dt => { n.sinkt += dt; const k = n.sinkt; n.flaeche.t.value = k; e.g.position.set(n.x + Math.sin(k * .6) * .10, 5.6 - k * .52, n.z + Math.cos(k * .5) * .06); e.g.rotation.set(.10 + Math.sin(k * .5) * .06, .4 + k * .07, Math.sin(k * .7) * .10); };
    n.jeder(0); lampe(0, .2, 7.0, .2, 46, 0xa8e0ea, 9); lampe(1, .5, 1.4, -.4, 9, 0x6aa8b4, 6); K.sog(1.6); K.dumpf(.7, .2); ka([.12, .25, -.1], [0, 6, .06], 46, { r: .2 });
    folge([.9, () => denkt('Am Morgen war niemand mehr da, der Nein sagen konnte.', 3.2)], [1.6, () => K.tropf(P)], [2.0, () => K.dumpf(0, .5)], [.2, schnitt(() => stadt(weiter))]);
  }

  // ---------- Alle Türen danach ----------
  function stadt(weiter) {
    tuer({ wand: 0xa79a86, art: 2, holz: [0x4b2f2a, 0x40261f], sie: 'frau', i: 3, draussen: [.040, .038, .048] }); vorDerHand(); K.knock(2, P);
    folge([.5, () => denkt('Eine Stadt. Ein neuer Name.', 2)], [.7, () => knopf(() => oeffnen(schnitt(() => {
      tuer({ wand: 0xbda58a, art: 2, holz: [0x3d4a3a, 0x344033], sie: 'frau', i: 1, draussen: [.030, .045, .043], licht: 0xffb060 }); vorDerHand(); K.knock(2, P);
      folge([.5, () => denkt('Ein Dorf. Noch ein Dorf.', 2)], [.7, () => knopf(() => oeffnen(schnitt(() => steine(weiter))))]);
    })))]);
  }

  // ---------- Vier Steine ----------
  function steine(weiter) {
    const l = [['Veit', 'Müller', '1571 – 1634'], ['Lorenz', 'Dachdecker', '1602 – 1661'], ['Bernd', 'Kerzenzieher', '1639 – 1690'], [falsch(A.S.name || 'Valerian')]], ab = 1.5;
    bau(b => { b.k(2).box(0x231c15, 2.2, -.05, .2, 10, .10, 7); for (let i = 0; i < 90; i++) b.add(new THREE.IcosahedronGeometry(1, 0), [0x2b2119, 0x382b20, 0x1f1812][i % 3], A.rnd(-1.5, 6), .01, A.rnd(-.9, 1.6), i, i * 2, i * 3, A.rnd(.02, .05), A.rnd(.015, .03), A.rnd(.02, .05)); });
    l.forEach((z, i) => { bau(b => { b.k(1.1).add(A.BT.FORM.rundstein, [0x74776f, 0x7f827c, 0x868983, 0x8f938e][i], 0, 0, 0, -.03, (i % 2 ? -1 : 1) * .05, (i - 1.5) * .02); b.k(2).add(new THREE.SphereGeometry(1, 20, 9), 0x2c221a, 0, -.04, .75, 0, 0, 0, .40, .10 + .03 * i, .72); }, i * ab, 0, 0);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(.80, .60), new THREE.MeshBasicMaterial({ map: inschrift(...z), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); W.tinte(s); s.rotation.set(-.03, (i % 2 ? -1 : 1) * .05, (i - 1.5) * .02); dazu(s, i * ab - (i - 1.5) * .015, .74, .112);
      // Auf jedem liegt eine Blume. Auf dem letzten noch nicht
      if (i < 3) bau(b => { b.k(5).add(new THREE.CylinderGeometry(.005, .006, .30, 6), 0x33442a, 0, .06, 0, 0, .5, Math.PI / 2 - .1); b.k(0); for (let q = 0; q < 7; q++) { const a = q / 7 * 6.283; b.add(new THREE.SphereGeometry(1, 8, 6), 0x9c1f26, .15 + Math.cos(a) * .022, .072 + Math.sin(a) * .020, .012, 0, 0, a, .022, .014, .010); } b.add(new THREE.SphereGeometry(1, 8, 6), 0xc99a3a, .15, .072, .020, 0, 0, 0, .010); }, i * ab + .08, .06, .74); });
    regen(5, .25, 1.05); nacht([.022, .031, .044], -3.6).rotation.y = 0; let k = 0; n.jeder = dt => { k = Math.min(1, k + dt / 7.4); const x = misch(-.1, 3 * ab, glatt(k)); lampe(0, x - .50, 1.45, 1.05, 11, 0xffb070, 4); lampe(1, x + .9, 2.4, -.6, 6, 0x8fb0e0, 5); };
    n.jeder(0); K.schlag(1); ka(() => ort(misch(-.35, 3 * ab - .18, glatt(k)), .86, 1.72), () => ort(misch(-.1, 3 * ab, glatt(k)), .66, 0), hoch() ? 34 : 38);
    folge([.7, () => denkt('Veit.', 1.4)], [1.7, () => { K.bell?.(1); denkt('Lorenz.', 1.4); }], [1.7, () => { K.bell?.(1); denkt('Bernd.', 1.4); }], [1.8, () => { K.stille(0); K.kratzen(P); }], [1.2, () => denkt('Sie hat alle nach Rabenfurt gebracht.', 2.4)], [2.7, () => zu(weiter)]);
  }

  // ---------- Was ich hätte sehen können ----------
  // Zwei Blicke, dann die eigene Haustür. Dieselbe Hand, dasselbe Klopfen
  function daheim({ teller, spiegel }, weiter) {
    auf(); A.lid(1, 9, 1); const l = []; if (teller) l.push(tisch); if (spiegel) l.push(tuch); const naechst = () => { const f = l.shift(); if (!f) return leeren(), haustuer(weiter), A.lid(0, 9); leeren(); f(); A.lid(0, 9); spaeter(2.5, () => { A.lid(1, 12); spaeter(.16, naechst); }); }; naechst();
  }
  function tisch() {
    bau(b => { b.k(3).box(0x3a2415, 0, .74, 0, 1.5, .06, .95); b.box(0x2c1a10, 0, .60, .60, .42, .05, .4).box(0x2c1a10, 0, .95, .80, .42, .7, .05); const T = (x, z) => b.k(6).add(new THREE.CylinderGeometry(.135, .09, .022, 28), 0x9a927c, x, .782, z).add(new THREE.CylinderGeometry(.095, .095, .004, 28), 0x857d68, x, .794, z); T(0, -.24); T(0, .24); const brot = (x, y, z, s) => b.k(6).add(new THREE.SphereGeometry(1, 16, 10), 0x8a5a2c, x, y, z, 0, .4, 0, .075 * s, .036 * s, .052 * s); brot(-.01, .825, -.24, 1); b.add(new THREE.SphereGeometry(1, 10, 8), 0xa03424, .062, .815, -.205, 0, 0, 0, .024);
      for (let i = 0; i < 13; i++) b.add(new THREE.IcosahedronGeometry(1, 0), 0x9a6a38, A.rnd(-.07, .07), .799, .24 + A.rnd(-.07, .07), i, i, 0, A.rnd(.003, .007)); b.k(8).box(0x8d8f8c, .20, .776, -.24, .016, .004, .20).box(0x8d8f8c, .19, .776, .25, .016, .004, .20, 0, .5); b.k(6).add(new THREE.CylinderGeometry(.018, .020, .12, 14), 0xb9ab86, -.36, .83, 0); });
    const g = W.schein?.(0xffa040, .34, .9); if (g) { W.tinte(g); dazu(g, -.36, .92, 0); } lampe(0, -.34, 1.02, .02, 4.2, 0xffa24f, 3); K.strich?.(); ka([.10, 1.66, .66], [-.04, .79, -.02], 38); denkt('Sie hat nie etwas gegessen.', 2.1);
  }
  // Ein kleiner Wandspiegel unter einem Laken. Unten sieht man noch einen Streifen Glas und den Rahmen
  function tuch() {
    bau(b => { b.k(2).box(0x8f8370, 0, 1.6, -.22, 5, 3.4, .2); b.k(3); for (const d of [-1, 1]) b.box(0x3a2616, d * .40, 1.46, -.07, .07, 1.12, .06); for (const y of [.90, 2.02]) b.box(0x3a2616, 0, y, -.07, .87, .07, .06); b.k(8).box(0x2c3a44, 0, 1.46, -.09, .76, 1.06, .02); });
    const c = new THREE.PlaneGeometry(1.0, .98, 60, 40), a = c.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), v = .5 - a.getY(i) / .98, fall = Math.max(0, v - .06), schief = .10 * x; let y = 2.075 - v * .98 - schief * v * 1.6; const z = v < .06 ? -.10 + v * 2.3 : .045 + (.010 + .030 * fall) * Math.sin(x * 24 + fall * 2.2) + .012 * Math.sin(x * 51 + 1.3 + fall * 3); a.setXYZ(i, x * (1 - .07 * fall) + .012 * Math.sin(v * 9), y - .02 * Math.cos(x * 6.2) * fall, z); } c.computeVertexNormals(); dazu(new THREE.Mesh(c, W.kulisse.licht(new THREE.MeshStandardMaterial({ name: 'spiegeltuch', color: 0xd9d0bb, roughness: .95, side: THREE.DoubleSide }), { beide: 1 })), 0, 0, 0);
    lampe(0, -1.05, 1.75, .75, 13, 0xffa24f, 5); K.kratzen(P); ka([.34, 1.46, 2.55], [0, 1.44, 0], 40); denkt('Sie hat den Spiegel zugedeckt.', 2.1);
  }
  function haustuer(weiter) {
    tuer({ wand: 0xb9ac91, art: 2, sie: 'frau' }); n.sie.hin = null; vorDerHand(); ka([-.55, 1.62, -2.1], [.72, 1.25, -.2], 36); K.knarren?.(P); denkt('Sie stand schon an der Tür.', 2);
    folge([2.1, () => denkt('Dann erst hat es geklopft.', 2)], [.9, () => K.knock(3, P)], [1.4, () => { const e = n.sie; e.hin = { R: { o: ort(.80, 1.135, -.175), fi: [-.10, -.55, .75], ha: [0, -.8, -.5], el: [-.6, -.6, -.2] } }; vorDerHand(); K.heart(1); }], [.5, () => knopf(() => oeffnen(() => { K.stich(1); denkt('„Danke.“', 2); folge([.3, () => W.sk.miene(n.er, { laecheln: .6 })], [2.1, () => zu(weiter)]); }))]);
  }

  // ---------- Der gute Wein ----------
  // Er steht vor der offenen Tür und kommt nicht herein. Noch hat ihn keiner gebeten
  function wein(weiter) {
    auf(); A.lid(1, 9, 1); A.lid(0, 4); tuer({}); n.w = n.wz = 1.75; const m = n.sie; m.hin = null; m.g.position.set(n.x + 1.75, 0, n.z - .75); m.g.rotation.y = -1.2; const f = er(.92); f.hin = { R: { o: ort(.30, 1.16, .50), fi: [.2, .15, -1], ha: [1, .1, .1], el: [-.6, -.7, .2] } }; W.sk.haende(f, { naegel: 1.1 }); f.haende({ griffR: .75 });
    bau(b => { b.k(8).add(new THREE.CylinderGeometry(.040, .044, .19, 18), 0x16241a, 0, 0, 0).add(new THREE.CylinderGeometry(.014, .036, .06, 16), 0x16241a, 0, .125, 0).add(new THREE.CylinderGeometry(.013, .013, .08, 12), 0x16241a, 0, .19, 0); b.k(6).add(new THREE.CylinderGeometry(.016, .016, .03, 12), 0x5a1512, 0, .235, 0); }, .335, 1.20, .47);
    // Der Hausherr von hinten. Sein Gesicht sieht man nicht, auch später nie
    const h = wer('m', 4, -.62, -1.55, .55); h.hin = {}; lampe(0, -.2, 1.9, -1.2, 11, 0xffa24f, 6); K.stille(0); ka([-1.35, 1.72, -2.9], [.30, 1.30, .6], 40);
    // Derselbe Nebel wie an der eigenen Haustür, hundert Jahre früher. Den Satz sagt diesmal, wer hier drückt
    const w = G.ersteNacht.tuer.wand({ x: n.x + .52, z: n.z + .02, dx: 0, dz: 1 }, { aussen: .04, b: 1.36, h: 2.24, zu: .30 }); n.jeder = dt => w.schritt(dt);
    folge([.7, () => denkt('Die Magd hat nur den Riegel gehoben.', 2.4)], [2.6, () => { K.clank?.(); ka([-.10, 1.52, -.75], () => teil(f, 4, 0, -.12, 0), 38); denkt('Hereingebeten hat ihn ein anderer.', 2.6); }], [2.4, () => A.tat('„Bitte. Treten Sie ein.“', () => {
      A.tat(); K.schlag(.8); w.bitte(); K.sog(.7); ka([-.45, .20, -.75], [.52, .16, .34], 40); lampe(0, -.15, .95, -.75, 30, 0xffa24f, 4); f.hin = null; let s = 0, da = 0; n.jeder = dt => { w.schritt(dt); s = Math.min(1, s + dt / 1.7); f.g.position.z = n.z + misch(.92, -.18, s); f.lauf = s < 1 ? .8 : 0; if (s > .55 && !da) { da = 1; K.step(1.2, 'stein', P); A.ruettel(.12); } };
      folge([1.9, () => { K.stich(.8); A.lid(1, 6); }], [.5, () => { w.weg(); zu(weiter); }]); })]);
  }

  // ---------- Der Spiegel in der Hand ----------
  // Ein kleiner Spiegel, der nicht zeigt, wer davor steht, sondern wer sie war. Nur einmal gemalt, das Bild atmet im Glas
  function handspiegel(x, y, z, ry, wer_ = 'magd') {
    const rt = new THREE.WebGLRenderTarget(320, 416, { samples: 0 }), g = new THREE.Group(), m = new THREE.Mesh(new THREE.CircleGeometry(.5, 48), new THREE.ShaderMaterial({ name: 'handspiegel', uniforms: { b: { value: rt.texture }, t: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D b;uniform float t,k;varying vec2 u;void main(){vec2 p=u+vec2(sin(u.y*19.+t*1.7),cos(u.x*17.+t*1.3))*.006*(1.4-k);vec3 c=texture2D(b,p).rgb;c=mix(vec3(.035,.045,.050),c*vec3(.92,1.,.96)*1.25,k);float r=length(u-.5)*2.;c*=smoothstep(1.02,.80,r)*.9+.1;gl_FragColor=vec4(c,gl_FragCoord.w);}' }));
    m.scale.set(.205, .27, 1); g.add(m); const rahmen = O().mesh(b => { b.k(8); b.add(new THREE.TorusGeometry(1, .09, 8, 40), 0x6a5a30, 0, 0, -.004, 0, 0, 0, .108, .141, .12); b.add(new THREE.CylinderGeometry(.011, .014, .15, 10), 0x5a4a26, 0, -.215, -.004); b.add(new THREE.CircleGeometry(1, 30), 0x2a2418, 0, 0, -.012, 0, Math.PI, 0, .105, .138, 1); }, 0, 0, 0); g.add(rahmen); g.position.set(x, y, z); g.rotation.y = ry; O().gr.add(g);
    // Sie selbst steht vierzig Meter über dem Ort. Dort sieht niemand hin, und die Lampe zählt trotzdem, denn gewählt wird nach dem Abstand zum Helden
    const z_ = W.neu(wer_), c = new THREE.PerspectiveCamera(24, 320 / 416, .1, 8), l = O().lampe(x - .5, 41.75, z + .8, 0xffb070, 7, 4, 0), l2 = O().lampe(x + .8, 41.9, z - .5, 0x9cc0f0, 6, 4, 0); l.wichtig = l2.wichtig = 9; if (wer_ === 'magd') haube(z_); z_.g.position.set(x, 40, z); z_.spiel('hypnose', { neu: 1, ein: .01 }); A.lichtNeu(); const q = { g, u: m.material.uniforms, z: 1, i: 0, fig: z_ };
    q.schritt = (dt, t) => { q.u.t.value = t; q.u.k.value += (q.z - q.u.k.value) * Math.min(1, dt * .9); z_.anim(dt, 0, t); if (q.i++ % 3) return; const k = teil(z_, 4, 0, .03, 0); c.position.set(k[0] - .12, k[1] + .03, k[2] + .95); c.lookAt(k[0], k[1], k[2]); c.updateMatrixWorld(); const R = W.ren, a = R.getRenderTarget(), s = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.clear(); R.render(W.scene, c); R.setRenderTarget(a); R.shadowMap.autoUpdate = s; };
    q.weg = () => { hs = null; g.parent?.remove(g); z_.weg(); for (const v of [l, l2]) { v.int = 0; v.aus = 1; } A.lichtNeu(); rt.dispose(); }; return hs = q;
  }
  let hs = null;

  // ---------- Das Hochzeitsbild von 1612 ----------
  // Vier Leute stehen einmal Modell, danach macht ein zweiter Durchgang Öl, Firnis und Risse daraus. Gemalt wird nur einmal je Spielstart
  const gemalt = {}; let modell = null;
  function gemaelde(ganz, fertig) {
    const k = ganz ? 1 : 0; if (gemalt[k]) return fertig(gemalt[k]); if (modell) return; const x = P.x, y = 40, z = P.z, l = [];
    const stell = (typ, i, dx, dz, ry, clip = 'hypnose') => { const f = W.neu(typ, i); f.g.position.set(x + dx, y, z + dz); f.g.rotation.y = ry; f.spiel(clip, { neu: 1, ein: .01 }); f.tuch?.neu(); f.g.visible = false; l.push(f); return f; };
    stell('m', 4, -1.02, -.12, .22); stell('fremder', 0, -.38, .02, .10); stell('braut', 0, .26, .10, 1.15); const e = stell('magd', 0, 1.06, -.10, -.18); haube(e); W.sk.miene(e, { laecheln: .1 });
    const la = [[-1.5, 42.3, 2.0, 26, 0xffc890], [1.6, 42.0, 1.7, 17, 0xffb878]].map(([a, b, c, i, f]) => { const q = O().lampe(x + a, b, z + c, f, i, 7, 0); q.wichtig = 9; return q; }); A.lichtNeu(); modell = { l, la, t: 0, bild: W.ren.info.render.frame, gr: O().gr, k, fertig, x, y, z };
  }
  function abmalen() {
    const m = modell; modell = null; const B = 1536, H = 1092, R = W.ren, a = new THREE.WebGLRenderTarget(B, H, { samples: 4 }), b = new THREE.WebGLRenderTarget(B, H, { samples: 0, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), c = new THREE.PerspectiveCamera(27, B / H, .1, 14), rt = R.getRenderTarget(), sch = R.shadowMap.autoUpdate, farbe = R.getClearColor(new THREE.Color()), al = R.getClearAlpha();
    c.position.set(m.x, m.y + 1.42, m.z + 4.0); c.lookAt(m.x, m.y + 1.14, m.z); c.updateMatrixWorld(); m.l[3].g.updateMatrixWorld(true); const kopf = teil(m.l[3], 4, 0, .035, .04), v = new THREE.Vector3(...kopf).project(c); R.shadowMap.autoUpdate = false; const himmel = W.himmel.visible, nebel = W.scene.fog; W.himmel.visible = false; W.scene.fog = null; R.setRenderTarget(a); R.setClearColor(0x000000, 0); R.clear(); R.render(W.scene, c);
    // Malen: Kuwahara macht aus dem Foto Pinselflecken, danach brauner Grund, Firnis, Risse. Ohne ganz: die Kratzer auf dem einen Gesicht
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { b: { value: a.texture }, k: { value: new THREE.Vector2(v.x * .5 + .5, v.y * .5 + .5) }, g: { value: m.k } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D b;uniform vec2 k;uniform float g;varying vec2 u;const vec2 px=vec2(1./1536.,1./1092.);
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
vec3 grund(vec2 p){float n=r(p*vec2(5.,4.))*.5+r(p*vec2(13.,9.))*.3+r(p*vec2(60.,22.))*.2;return mix(vec3(.030,.018,.010),vec3(.17,.105,.055),n*smoothstep(1.1,.1,length((p-vec2(.46,.62))*vec2(1.1,1.3))));}
vec3 hol(vec2 p){vec4 t=texture2D(b,p);vec3 c=t.rgb*.62;c=c/(c+.62)*1.22+vec3(.012,.008,.005);return mix(grund(p),c,step(.004,t.a));}
float riss(vec2 p){vec2 i=floor(p);float a=9.,c=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=i+vec2(x,y);float d=length(o+vec2(h(o),h(o+7.3))-p);if(d<a){c=a;a=d;}else c=min(c,d);}return smoothstep(.0,.045,c-a);}
void main(){vec2 p=u+(vec2(r(u*70.),r(u*70.+9.))-.5)*.004;vec3 m[4];float s[4];for(int i=0;i<4;i++){m[i]=vec3(0.);s[i]=0.;}for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);for(int y=0;y<5;y++)for(int x=0;x<5;x++){vec3 c=hol(p+o*vec2(x,y)*px*1.45);m[i]+=c;s[i]+=dot(c,c);}m[i]/=25.;s[i]=s[i]/25.-dot(m[i],m[i]);}
 vec3 c=m[0];float w=s[0];for(int i=1;i<4;i++)if(s[i]<w){w=s[i];c=m[i];}
 float st=r(vec2(u.x*260.+r(u*9.)*20.,u.y*46.));c*=.86+.26*st;c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.25,.98,.62),.42)+vec3(.016,.010,.004);vec2 rp=u*vec2(84.,60.)+vec2(r(u*24.),r(u*24.+5.))*1.6;c*=mix(1.,mix(.55,1.,riss(rp)),smoothstep(.30,.62,r(u*6.+2.)));c*=.94+.06*sin(u.x*3217.)*sin(u.y*2287.);
 if(g<.5){vec2 d=(u-k)*vec2(1536./1092.,1.);float f=length(d*vec2(1.25,1.));vec3 l=vec3(.40,.33,.22)*(.6+.6*r(u*160.));for(int i=0;i<17;i++){float n=float(i),a=1.15+(h(vec2(n,3.))-.5)*.75,q=(h(vec2(n,5.))-.5)*.105,y=dot(d,vec2(cos(a),sin(a))),x=dot(d,vec2(-sin(a),cos(a)))-q+.010*sin(y*30.+n)+(r(vec2(y*90.,n))-.5)*.0035,e=.040+.055*h(vec2(n,8.));float z=smoothstep(.0044,.0016,abs(x))*smoothstep(e,e*.55,abs(y+(h(vec2(n,1.))-.5)*.02));c=mix(c,i%4==0?vec3(.012,.008,.006):l,z);}c=mix(c,l*.72,smoothstep(.052,.022,f+.018*(r(u*85.)-.5))*.80);}
 vec2 e=min(u,1.-u);c*=smoothstep(0.,.10,min(e.x,e.y))*.55+.45;gl_FragColor=vec4(c,1.);}` })), sz = new THREE.Scene(), ca = new THREE.Camera(); q.frustumCulled = false; sz.add(q); R.setRenderTarget(b); R.render(sz, ca); R.setRenderTarget(rt); R.setClearColor(farbe, al); R.shadowMap.autoUpdate = sch; W.himmel.visible = himmel; W.scene.fog = nebel; a.dispose(); q.geometry.dispose(); q.material.dispose();
    for (const f of m.l) f.weg(); for (const l of m.la) { l.int = 0; l.aus = 1; } A.lichtNeu(); gemalt[m.k] = b.texture; b.texture.userData.kopf = [v.x * .5, v.y * .5]; m.fertig(b.texture);
  }

  // ---------- Jeder Augenblick ----------
  function schritt(dt, zeit) {
    t = zeit; if (modell) { const m = modell; if (O().gr !== m.gr) { for (const f of m.l) f.weg(); modell = null; } else { for (const f of m.l) f.anim(dt, 0, t); const v_ = m.t; if ((m.t += dt) > .4 && v_ <= .4) A.lichtNeu(); const b_ = W.ren.info.render.frame - m.bild; if (m.t > .9 && b_ > 52) for (const f of m.l) f.g.visible = true; /* vorher sitzen sie unsichtbar Modell, sonst rechnet das Handy vier Leute mit, die keiner sieht */ if (m.t > .95 && b_ > 60) abmalen(); /* Lampen gehen erst mit dem Zeichnen an */ } } if (hs) { if (hs.g.parent !== O().gr) hs.weg(); else hs.schritt(dt, t); } if (!n) return;
    if (n.gr !== O().gr) { for (const f of n.leute) f.weg(); G.pWeg = 0; G.ohneKasimir = false; n = null; return; } // anderer Raum: der Film ist vorbei
    P.x = n.x; P.z = n.z; // sonst schiebt der Raum den Helden zurück, und die Lampen hier gehen aus
    n.w += (n.wz - n.w) * Math.min(1, dt * 2.4); if (n.tuer) n.tuer.rotation.y = -n.w; if (n.fz && n.fahrt < 1) n.fahrt = Math.min(1, n.fahrt + dt / 1.5); if (n.sie?.hin?.R && n.tuer) { const c = Math.cos(n.w), s = Math.sin(n.w), h = Math.min(1, n.w * 1.6); if (h >= 1) n.sie.hin = null; else n.sie.hin.R.o = ort(.80 * c, 1.135, -.175 + .80 * s); }
    n.jeder?.(dt); n.halt?.(); if (n.regen) n.regen.t.value = t; for (const f of n.leute) f.anim(dt, f.lauf || 0, t);
  }
  return { kueche, daheim, wein, handspiegel, gemaelde, schritt, einzeln: { auf, gesicht, kinn, brunnen, stadt, steine }, /* einzeln: nur für die Werkbank */ get n() { return n; } };
};
