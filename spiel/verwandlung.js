// Die Verwandlung in neun Bildern: der Tropfen, die Kerze, die Schritte, die Hand, der Schnitt, der Faden, der Schluck, und elf Herzschläge.
// Danach der letzte Blick vom Boden. Alles spielt auf einer Steinplatte in der Gruft, im Licht einer einzigen Kerze.
// Mira steht die ganze Zeit im Hintergrund. In jedem Bild steht sie ein Stück näher. Niemand sagt etwas dazu.
window.baueVerwandlung = function (A, G, H) {
  const { THREE, W, K, P, szene, denkt, spaeter } = A, { ged, du, sp, kamera, folge, fig, weg, wird, puls } = H, S = () => A.S, O = () => A.ort, M = () => H.m(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
  const Mo = (t, f) => sp('Mira', t, f), Fo = (t, f) => sp('Der Fremde', t, f), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  // Maße: die Platte, der Kopf darauf, die Kerze daneben
  const PH = .62, PZ = 1.46, LZ = 1.45, KO = { x: 0, y: PH + .13, z: LZ - .66 }, KX = -.36, KZ = .56, KY = PH + .165;
  // Wo der Schnitt am Handgelenk sitzt (Ruhehaltung des Fremden, rechte Hand, Innenseite)
  const SCHNITT = [-.156, .894, .016];
  let n = {}, t = 0; const hoch = () => innerHeight > innerWidth;

  // ---------- Bühne ----------
  const buehne = (o = {}, tempo = 2.4, jetzt) => A.buehne({ karte: .022, lampe: 0, mond: .07, umgeb: .04, ...o }, tempo, jetzt);
  // Nur diese eine Kerze brennt. Alle anderen Flammen im Raum sind aus
  function kerze(v, o = {}) { Object.assign(W.kulisse.flamme, { x: KX, z: KZ, r: .25, nah: v, fern: 0, nx: 0, nz: 0 }); const l = n.licht; if (l) { l.int = 6 * v; l.aus = v <= .01; A.lichtNeu(); } n.kv = v; n.kn = [o.nx || 0, o.nz || 0]; }
  // Eine Flamme für die Nähe: blau am Docht, weiß im Kern, neigbar. schwarz: ein Loch in Flammenform
  function flamme(x, y, z, gr = .030) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 10), new THREE.ShaderMaterial({ name: 'nahflamme', transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { v: { value: 1 }, s: { value: 0 }, t: { value: 0 }, g: { value: gr }, n: { value: new THREE.Vector2() } },
      vertexShader: 'uniform float g,t;uniform vec2 n;varying vec2 u;void main(){u=vec2(position.x*2.,position.y+.5);float h=1.+.06*sin(t*9.)+.04*sin(t*23.);vec3 w=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;w.xz+=n*u.y*u.y*g*1.6;w.y+=(u.y*3.5*h-.25-.7*length(n)*u.y)*g;vec4 p=viewMatrix*vec4(w,1.);p.x+=u.x*g*1.5+sin(t*5.3+u.y*3.)*g*.10*u.y*u.y;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform float v,s,t;varying vec2 u;void main(){float y=clamp((u.y-.07)/.80,0.,1.),b=1.55*pow(y,.55)*pow(1.-y,1.05),x=abs(u.x)*1.5/max(.02,b),k=smoothstep(1.,.55,x)*step(.001,y)*step(y,.999),i=smoothstep(.72,.10,x)*smoothstep(.10,.30,y)*smoothstep(1.,.45,y);vec3 c=mix(vec3(1.,.36,.05),vec3(1.,.80,.42),i)*(.35+1.15*smoothstep(.05,.4,y))*k+vec3(.10,.22,.75)*k*smoothstep(.26,.02,y)*.8;float h=exp(-dot(vec2(u.x*2.1,(u.y-.42)*2.6),vec2(u.x*2.1,(u.y-.42)*2.6))*2.2);c+=vec3(.55,.20,.045)*h*.42;c*=v*(.94+.06*sin(t*13.));float r=smoothstep(1.12,.86,x)*smoothstep(.62,.95,x)*step(.001,y)*step(y,.999);vec3 d=vec3(.30,.03,.36)*r+vec3(.16,.02,.20)*h*.35;gl_FragColor=vec4(mix(c,d,s),s*smoothstep(1.02,.90,x)*step(.001,y)*step(y,.999));}' }));
    m.material.userData.t = 1; m.frustumCulled = false; m.renderOrder = 6; m.position.set(x, y, z); O().gr.add(m); return m;
  }
  function platte() {
    O().mesh(b => { b.k(1); b.box(0x4c5154, 0, PH - .07, 0, 1.0, .14, 2.42); b.box(0x3f4447, 0, PH / 2 - .06, 0, .80, PH - .10, 2.16); b.box(0x4c5154, 0, .05, 0, 1.0, .10, 2.42); }, 0, 0, PZ);
    // Eine heruntergebrannte Kerze in ihrem eigenen Wachs
    O().mesh(b => { const w = 0xb9ab86; b.k(6).add(new THREE.CylinderGeometry(.020, .024, .14, 18), w, 0, .07, 0).add(new THREE.CylinderGeometry(.036, .060, .022, 20), w, 0, .010, 0).add(new THREE.SphereGeometry(1, 14, 9), w, .020, .035, .012, 0, 0, 0, .012, .030, .011).add(new THREE.SphereGeometry(1, 14, 9), w, -.017, .050, .014, 0, 0, 0, .009, .036, .009); b.k(0).add(new THREE.CylinderGeometry(.0018, .0018, .022, 6), 0x0a0806, 0, .150, 0); }, KX, PH, KZ);
    n.flamme = flamme(KX, KY - .008, KZ); n.licht = O().lampe(KX + .06, KY + .045, KZ + .06, 0xffa04a, 6, 7);
  }
  // Der Held liegt auf dem Rücken, der Kopf neben der Kerze
  function liegt() { P.fig.los(); P.x = 0; P.z = LZ; P.ry = 0; P.py = PH; P.fig.spiel('liegen', { neu: 1, ein: .01 }); P.fig.blick = n.dreh = 0; G.taumel = 0; }
  // Er: über die Platte gebeugt, auf der rechten Seite des Helden
  function er(sicht = true) { const f = M().fremd; f.ziel = null; f.blick = null; f.geist = 1; f.x = .66; f.z = .90; f.ry = -Math.PI / 2; f.fig.los(); f.fig.spiel('neigt', { neu: 1, ein: .01 }); f.fig.g.visible = sicht; if (f.fig.tuch) f.fig.tuch.m.visible = sicht; n.fSicht = sicht; if (!n.haende) { n.haende = 1; W.sk.haende(f.fig, { naegel: 1.1 }); } f.fig.hin = {}; return f; }
  // Mira im Hintergrund. nah: 0 am Ende des Raums, 1 am Fußende der Platte
  function sie(nah) { const e = M().mira; if (!e) return; e.fig.g.visible = true; e.ziel = null; e.blick = null; e.geist = 1; e.x = lerp(-1.3, -.95, nah); e.z = lerp(-4.4, -.72, nah); e.ry = Math.atan2(0 - e.x, .8 - e.z); }

  // ---------- Hände führen ----------
  // Eine Hand gleitet zu ihrem Ziel. ort, fi, ha wie in koerper.js, dazu Finger und Dauer
  function hand(s, q, sek = .8, f) { const a = n.h ||= {}, j = a[s]; a[s] = { von: j ? { o: [...j.jetzt.o], fi: [...j.jetzt.fi], ha: [...j.jetzt.ha], el: [...j.jetzt.el] } : null, q: { el: [.8, -.5, 0], ...q }, t: 0, sek, f, jetzt: j?.jetzt || { o: [0, 1, 0], fi: [...q.fi], ha: [...q.ha], el: [0, 0, 0], k: 1 } }; if (!j) { const o = typeof q.o === 'function' ? q.o() : q.o; for (let i = 0; i < 3; i++) a[s].jetzt.o[i] = o[i]; } M().fremd.fig.hin[s] = a[s].jetzt; if (q.form) for (const k in q.form) n.form[k + s] = q.form[k]; }
  function haendeSchritt(dt) { const fr = M().fremd; if (!fr || !n.h) return; for (const s in n.h) { const h = n.h[s]; h.t += dt; const k = h.sek <= 0 ? 1 : glatt(h.t / h.sek), z = h.jetzt, zi = q => typeof q === 'function' ? q() : q, q = h.q; for (const c of ['o', 'fi', 'ha', 'el']) { const b = zi(q[c]); for (let i = 0; i < 3; i++) z[c][i] = h.von ? lerp(h.von[c][i], b[i], k) : b[i]; } if (q.zit) { z.o[0] += Math.sin(t * 31) * q.zit; z.o[2] += Math.sin(t * 37) * q.zit; } if (h.f && h.t >= h.sek) { const f = h.f; h.f = null; f(); } } const F = fr.fig.finger, neu = {}; for (const k in n.form) neu[k] = F[k] + (n.form[k] - F[k]) * Math.min(1, dt * 6); fr.fig.haende(neu); }

  // ---------- Blut ----------
  const bl = W.blut, lippe = () => { const mo = W.modelle.netze[P.fig.look?.netz]; if (!mo) return null; const [ay, az, s] = mo.aug; return [0, (1.5665 - 1.6385) * s + ay, (.158 - .147) * s + az]; };
  const lippenOrt = () => n.lO ||= bl.ortVon(P.fig, lippe()), schnittOrt = () => n.sO ||= bl.ortVon(M().fremd.fig, SCHNITT);
  const welt = f => { const v = f(V()); return [v.x, v.y, v.z]; };
  // Auf den Lippen: ein nasser Fleck, und dünne Linien, die über die Wange nach hinten laufen, weil er liegt
  function kleckst(stark = 1) { const l = lippe(); if (!l) return; const s = n.kl = (n.kl || 0) + 1, seite = s % 2 ? 1 : -1; if (s < 4) bl.stelle(P.fig, [l[0] + .004 * seite * (s - 1), l[1] + .001, l[2]], .0055 + .002 * stark, 0); if (s < 7) bl.rinnsal(P.fig, [.010 * seite + .004 * seite * s, l[1] - .002, l[2] - .004], { ri: [seite * .75, -.30 + .1 * s, -1], l: .05 + .02 * stark + .008 * s, r: .0013 + .0004 * stark, sek: 2.6 }); K.tropf(P); }

  // ---------- Vom Gespräch in die Dunkelheit ----------
  // Die Kerzen gehen aus, eine nach der anderen. Dann ist er nicht mehr da, wo er war
  function griff() {
    const f = M().fremd; n = { gr: O().gr, form: {} }; G.fest = true; K.sog(1.5); A.buehne({ karte: .10, lampe: 0, mond: .4, umgeb: .15 }, 1.1); n.loesch = 1; const px = P.x, pz = P.z; P.ry = Math.atan2(f.x - px, f.z - pz); kamera({ p: () => [px - .75, 1.45, pz + 1.55], z: () => [px + .25, 1.42, pz - .3], f: 40, atem: .006 }); f.blick = null; f.x = px + .95; f.z = pz - .95; f.ry = Math.atan2(px - f.x, pz - f.z);
    folge([1.3, () => { K.stille(0); f.fig.g.visible = false; if (f.fig.tuch) f.fig.tuch.m.visible = false; n.weg = 1; K.husch(); }], [1.0, () => { K.ohr(1, 1); denkt('Er steht nicht mehr da.', 1.4); }], [1.3, () => { K.hauch(P); A.ruettel(.6); K.thud(); A.lid(1, 14); A.finsterJetzt(1); }], [.5, bild1]);
  }

  // ---------- 1. Schwarz, ein Tropfen ----------
  function bild1() {
    n.weg = n.loesch = 0; K.dumpf(.35, .1); K.stille(0); if (!n.licht) platte(); liegt(); er(false); sie(0); W.sk.miene(P.fig, { lider: 1, kiefer: .08 }); n.held = { lider: 1, kiefer: .08, schreck: 0, zorn: 0 }; buehne({}, 9, 1); kerze(1);
    folge([1.5, () => K.tropf(P)], [2.0, () => K.tropf(P)], [1.5, bild2]);
  }
  // ---------- 2. Eine Kerze, darüber nichts ----------
  const auge = (dx = 0, dy = 0, dz = 0) => () => [KO.x + dx, KO.y + .10 + dy, KO.z + dz];
  function bild2() {
    A.finsterJetzt(0); K.dumpf(0, 1.4); n.held.lider = .25; kamera({ p: auge(.02, .02, .10), z: () => [KX - .02, KY + .030, KZ - .02], f: 46, ich: 1, atem: .008, r: -.35 });
    A.lid(.62, .9); folge([1.1, () => A.lid(.9, 1.2)], [.6, () => A.lid(.12, .6)], [1.4, () => denkt('Stein unter mir. Eine Kerze. Sonst nichts.', 2.4)], [2.5, bild3]);
  }
  // ---------- 3. Schritte im Kreis ----------
  // Zwischen zwei Schritten liegt zu viel Zeit. Wo er vorbeigeht, neigt sich die Flamme
  function bild3() {
    const w0 = 2.3, sch = i => { const a = w0 + i * 1.02, r = 1.9 - i * .10; n.wo = { a, r }; K.step(1.5 + i * .12, 'stein', { x: Math.sin(a) * r, z: KO.z + Math.cos(a) * r }); n.zug = .9; n.zugR = [Math.sin(a + 1.6), Math.cos(a + 1.6)]; }, P_ = [0, 1.5, 1.9, 2.4, 3.0]; let s = 0;
    P_.forEach((d, i) => { s += d; spaeter(s, () => { sch(i); if (i === 2) schattenlauf(); }); });
    spaeter(1.9, () => denkt('Jemand geht um mich herum. Ich zähle mit.', 2.2)); spaeter(5.4, () => denkt('Zwischen zwei Schritten liegt zu viel Zeit.', 2.4));
    spaeter(s + 1.7, () => { K.hauch(P); kerze(.55, { nx: .8 }); spaeter(.5, () => { kerze(1); szene([Fo('Da läuft mir einer barfuß hinterher.', () => K.whisper(P)), Fo('Ich glaube, ich behalte ihn.')], bild4); }); });
  }
  // Etwas geht zwischen Kerze und Dunkelheit vorbei. Man sieht nur, was es verdeckt
  function schattenlauf() { const f = M().fremd; f.fig.los(); f.fig.hin = null; f.fig.g.visible = true; n.fSicht = true; f.x = -1.35; f.z = 1.9; f.ry = Math.PI; f.ziel = null; f.gleitet = 1; n.lauf = { t: 0, a: [-1.35, 1.9], b: [-1.15, -1.5], sek: 3.4 }; }

  // ---------- 4. Die Hand am Kinn ----------
  // Von oben ums Kinn: der Zeigefinger an der Wange, die Nägel unter dem Kiefer
  const kinn = (o = {}) => ({ o: () => { const l = welt(lippenOrt()); return [l[0] + .090, l[1] + .040 + (o.hoch || 0), l[2] + .078 + (o.weit || 0)]; }, fi: [-.84, -.22, -.45], ha: [-.2, -.88, -.42], el: [.9, .2, .8], form: { griff: o.griff ?? .58, zeig: 0 } });
  function bild4() {
    n.lauf = null; er(); sie(.25); n.held.lider = 0; n.held.schreck = .5; W.sk.miene(P.fig, { lider: 0, schreck: .5 }); hand('R', { o: [.52, 1.10, .50], fi: [-.4, -.9, 0], ha: [0, 0, 1] }, 0); hand('L', { o: [.42, 1.22, 1.12], fi: [-.6, -.8, -.1], ha: [-.4, -.4, -.8], form: { griff: .05 } }, 0); K.gelenk(P, 4);
    // Zum ersten Mal sieht man, wie nah er die ganze Zeit war
    kamera({ p: () => [-1.62, 1.52, 2.55], z: () => [.16, 1.02, .92], f: 40, atem: .003 }); vor(-.62, 1.40, 1.05, 5);
    folge([1.5, () => { K.gasp(); vor(-.42, 1.18, 1.02, 3.4); kamera({ p: () => [KO.x - .58, KO.y + .17, KO.z + .20], z: () => [KO.x + .03, KO.y + (hoch() ? .06 : .095), KO.z + (hoch() ? .03 : .075)], f: hoch() ? 34 : 27, atem: .003 }); hand('L', kinn(), 1.6, () => { K.gelenk(P, 2); puls(.8); n.held.zorn = .8; }); }], [2.3, () => { n.drehZ = -.55; K.gelenk(P, 3); }], [1.1, () => A.tat('Den Kopf wegdrehen', wehren)]);
  }
  function wehren() {
    n.drehZ = .35; n.held.zorn = 1; K.gasp(); A.ruettel(.25); puls(.55); n.zitter = 1;
    folge([1.2, () => { n.drehZ = -.80; n.zitter = 0; K.gelenk(P, 7); A.ruettel(.3); K.knarren(P); }], [1.1, () => szene([ged('Er dreht mich zurück. Ganz vorsichtig. Wie eine Uhr.'), Fo('Das hat gar keinen Zweck. Aber es ist sehr höflich, dass Sie es versuchen.')], bild5)]);
  }

  // ---------- 5. Der Schnitt ----------
  // Er richtet sich auf und hält sein eigenes Handgelenk ins Licht. Die Spitze des linken Zeigefingers sitzt bei fi, ha und Daumen in diesen Abständen
  const spitzeAb = (z, fi, ha) => { const f = V(...fi).normalize(), h = V(...ha), g = M().fremd.fig.g.scale.x; h.addScaledVector(f, -h.dot(f)).normalize(); const d = V().crossVectors(h, f); return z.addScaledVector(f, -.182 * g).addScaledVector(h, -.050 * g).addScaledVector(d, -.035 * g); };
  function bild5() {
    puls(0); K.stille(0); const f = M().fremd, s = SCHNITT; er(); f.x = .70; f.fig.los(); f.fig.spiel('hypnose', { neu: 1, ein: .01 }); f.fig.modell?.uni.aermel.value.set(.975, 0); sie(.4); n.drehZ = 0; n.held.zorn = .2; n.sO = null; n.h = null;
    const W_ = [.40, 1.27, .84], fi = [-.72, -.04, .69], nf = [-.30, -.52, -.80], nh = [-.30, -.70, .55]; hand('R', { o: W_, fi, ha: [-.46, .70, -.52], el: [.6, -.7, -.5], elle: 1, form: { griff: .22, zeig: 0 } }, 0);
    // Der Nagel des linken Zeigefingers fährt quer über die Innenseite
    const von = bl.ortVon(f.fig, [s[0], s[1], s[2] - .016]), bis = bl.ortVon(f.fig, [s[0], s[1] + .002, s[2] + .017]), a = V(), b = V(); n.nagelK = 0; n.nagelAn = 0; n.nagelZ = 0; n.zieh = 0;
    hand('L', { o: () => { von(a); bis(b); a.lerp(b, n.nagelK); a.y += .001; const u = 1 - n.nagelAn; a.x += .02 * u; a.y += .10 * u; a.z += .10 * u; spitzeAb(a, nf, nh); return [a.x, a.y, a.z]; }, fi: nf, ha: nh, el: [.7, -.4, .8], form: { zeig: 1, griff: 0 } }, 0);
kamera({ p: () => [W_[0] - .135, W_[1] + .185, W_[2] - .215], z: () => { const v = welt(schnittOrt()); return hoch() ? [v[0] - .004, v[1] - .004, v[2] + .006] : [v[0] - .018, v[1] - .004, v[2] + .018]; }, f: hoch() ? 21 : 17.5, atem: .0008 }); vor(W_[0] - .16, W_[1] + .25, W_[2] - .13, 4.2, 0xffa866); buehne({}, 9, 1);
    folge([.8, () => { n.nagelZ = 1; }], [1.0, () => { n.zieh = 1; K.kratzen(P); n.linie = bl.rinnsal(f.fig, [s[0], s[1], s[2] - .016], { l: .033, r: .0013, sek: 1.15, spitz: 1, wild: .12, ri: [0, .06, 1], c: [.16, .006, .010] }); }],
      [1.3, () => { n.nagelZ = 0; K.heart(1); }], [1.6, () => { K.heart(1); fuellt(); }], [2.3, () => szene([ged('Fast schwarz. Es riecht nach Eisen und alten Büchern.'), Fo('Trinken Sie.')], bild6)]);
  }
  // Einen Herzschlag lang geschieht nichts. Dann füllt sich die Linie
  function fuellt() { const f = M().fremd.fig, s = SCHNITT, dunkel = [.20, .002, .005]; K.schnitt(); A.stich(.25, 0); bl.stelle(f, s, .017, 0); bl.rinnsal(f, [s[0], s[1], s[2] - .0175], { l: .035, r: .0027, sek: 1.3, spitz: 1, wild: .12, ri: [0, .10, 1], c: dunkel }); [[.012, .055, 2.4, .5], [-.003, .062, 2.8, .9], [.006, .034, 2.0, 1.4]].forEach(([dz, l, sek, nach]) => bl.rinnsal(f, [s[0], s[1] - .001, s[2] + dz], { l, r: .0016, sek, nach, ri: [-.1, -.35, 1], wild: .5, c: dunkel })); }

  // ---------- 6. Der erste Tropfen ----------
  // Er dreht das Handgelenk um. Der Schnitt zeigt jetzt nach unten, genau über den Mund
  const ueberMund = (h = .150) => ({ o: () => { const l = welt(lippenOrt()); return [l[0] + .020, l[1] + h, l[2] - .004]; }, fi: [-.55, .10, -.80], ha: [.05, -.98, -.12], el: [.4, .8, .4], elle: 1, form: { griff: .95 } });
  // Die linke Hand liegt um den Unterkiefer, der Daumen auf dem Kinn
  const kiefer = (o = {}) => ({ o: () => { const l = welt(lippenOrt()); return [l[0] + .080, l[1] - .088 + (o.hoch || 0), l[2] + .070]; }, fi: [-.97, .05, -.20], ha: [-.10, .15, -.98], el: [.8, .3, .6], form: { griff: o.griff ?? .5, zeig: 0 } });
  const profil = (o = {}) => kamera({ p: () => { const l = welt(lippenOrt()); return [l[0] - .52, l[1] + .085, l[2] + .30]; }, z: () => { const l = welt(lippenOrt()); return [l[0] + .02, l[1] + .047, l[2] - .006]; }, f: 34, atem: .0016, ...o });
  function bild6() {
    er(); vor(KO.x - .42, KO.y + .42, KO.z + .20, 2.3, 0xffd2a4); n.h = null; sie(.55); n.sO = null; hand('L', { o: [.46, 1.16, 1.20], fi: [-.6, -.8, -.1], ha: [-.4, -.4, -.8], form: { griff: .05 } }, 0); hand('R', ueberMund(), 0); n.drehZ = n.dreh = 0; W.sk.miene(P.fig, { kiefer: .22, schreck: .6 }); Object.assign(n.held, { kiefer: .22, schreck: .6, zorn: .2 }); profil(); puls(.9);
    n.tropf = bl.reift({ a: schnittOrt(), r: .0052, reif: 3.6, reisst: .11, zeit: .16, ziel: z => { lippenOrt()(z); return z; }, f: () => { n.tropf = null; K.tropf(P); kleckst(.4); A.weh(.3); n.held.zorn = 1; n.held.kiefer = 0; spaeter(1.1, bild6b); }, bleibt: 1.4 });
    spaeter(.9, () => A.tat('Die Lippen zusammenpressen', () => { n.held.kiefer = 0; n.held.zorn = 1; W.sk.miene(P.fig, { kiefer: 0 }); K.gasp(); n.zu = 1; }));
  }
  function bild6b() { A.tat(); szene([ged(n.zu ? 'Er liegt auf meinen Lippen. Kalt. Er wartet.' : 'Kalt. Und er bewegt sich.'), Fo('Sie müssen nicht wollen.')], bild7); }

  // ---------- 7. Der Faden ----------
  // Der Daumen öffnet den Mund. Den Atem kann man anhalten, bis man nicht mehr kann. Den Augenblick bestimmt der Spieler
  function bild7() {
    sie(.75); hand('L', kiefer(), .9); n.held.kiefer = .62; n.held.zorn = .5; n.held.schreck = .8; K.gelenk(P, 3); profil({ weich: 1.2, f: 30 });
    folge([1.0, () => { K.sog(.8); n.faden = bl.faden({ a: schnittOrt(), b: z => { lippenOrt()(z); z.y -= .004; return z; }, r: .0030, perlen: .8, da: () => { kleckst(1); n.fuell = 1; n.luft = 0; }, fluss: z => { if (Math.random() < .10) kleckst(.7); if (Math.random() < .3) bl.tropfen({ x: z.x, y: z.y + .004, z: z.z, vx: A.rnd(-.12, .12), vy: A.rnd(.1, .3), vz: A.rnd(-.12, .12), r: .0018, l: .35 }); } }); }],
      [1.3, () => { puls(.75); K.atem(.6); denkt('Ich halte die Luft an.', 1.8); n.luft = .001; A.tat('Schlucken', () => bild8(1), true); }]);
  }
  function luftSchritt(dt) {
    const a = n.luft; n.luft += dt; const k = clamp(n.luft / 14, 0, 1); A.finster(.62 * k); n.puT = (n.puT || 0) - dt; if (n.puT < 0) { n.puT = lerp(.85, .38, k); puls(n.puT); } A.zustand('bleich', .5 * k, 2);
    const ab = (z, f) => { if (a < z && n.luft >= z) f(); }; ab(4.5, () => A.erz('„Ich habe Zeit.“', 2)); ab(8.5, () => denkt('Meine Finger werden taub.', 2)); ab(11.5, () => denkt('Nur noch ein bisschen.', 2)); ab(14, () => { A.tat(); bild8(0); });
  }

  // ---------- 8. Der Schluck ----------
  function bild8(selbst) {
    n.luft = 0; S().f.schluck = selbst ? 'selbst' : 'zwang'; puls(0); K.schluck(); n.held.kiefer = .1; W.sk.miene(P.fig, { kiefer: .1 }); n.faden?.los_(); K.stille(0); K.dumpf(1, .05); A.finster(0);
    kamera({ p: () => [KO.x - (hoch() ? .02 : .09), KO.y + .66, KO.z + .16], z: () => [KO.x - (hoch() ? .02 : .09), KO.y + .04, KO.z + .02], f: 30, atem: 0, r: .05 }); hand('R', { o: [.45, 1.25, .55], fi: [-.6, -.8, 0], ha: [0, 0, 1] }, .7); hand('L', { o: [.50, 1.20, 1.15], fi: [-.6, -.8, 0], ha: [0, 0, -1] }, .7); n.held.schreck = 1; n.held.zorn = 0; n.fSicht = false; vor(0, 0, 0, 0);
    // Ein einziger Herzschlag: Die Adern leuchten, und die Kerze brennt schwarz
    folge([.9, () => { K.heart(1.5); A.zustand('adern', 1, 14); n.schw = 1; kerze(.34); A.ruettel(.25); }], [.42, () => { A.zustand('adern', 0, 3.2); n.schw = 0; kerze(1); }], [1.4, () => { K.dumpf(.2, 1.5); denkt(selbst ? 'Es ist kalt. Es weiß, wo es hinwill.' : 'Das war nicht ich. Das war mein Hals.', 2.4); }], [2.6, () => denkt('Und dann schmeckt es nach mehr.', 2)], [2.2, seinBlut]);
  }

  // ---------- Was in seinem Blut mitschwimmt ----------
  // Zwei kurze Einstellungen: ein gedeckter Tisch, und eine Hand an einer Klinke
  function fern(x, y, z, int, farbe = 0xffa04a, weit = 7) { const l = n.tl ||= O().lampe(x, y, z, farbe, 0, weit); Object.assign(l, { x, y, z, int, color: farbe, range: weit, aus: int <= .01, wichtig: 9 }); A.lichtNeu(); }
  // Kaltes Licht steht in der Tür nach draußen
  function ausgang() { const x = O().X(4), z = O().Zz(7) - .1; fern(x, 1.9, z - .8, 16, 0x7f9fe0, 12); if (!n.glanz) { const q = n.glanz = W.schein(0x6f92e0, 1, .62); q.scale.set(5.2, 6.4, 1); q.position.set(x, 1.1, z); O().gr.add(q); } }
  function seinBlut() {
    const f = M().fremd; A.lid(1, 8); K.sog(.9); folge([.5, () => {
      const X = -5.2, Z = 5.0, g = n.tafel = []; g.push(O().mesh(b => { b.k(3).box(0x2c1a10, 0, .74, 0, 1.7, .06, .86); for (const x of [-.75, .75]) for (const z of [-.34, .34]) b.box(0x24150c, x, .36, z, .07, .72, .07); for (const x of [-1.12, 1.12]) { b.box(0x2c1a10, x, .46, 0, .44, .05, .44); b.box(0x2c1a10, x + .20 * Math.sign(x), .86, 0, .05, .80, .44); for (const a of [-.18, .18]) for (const c of [-.18, .18]) b.box(0x24150c, x + a, .22, c, .045, .44, .045); } for (const x of [-.55, .55]) { b.k(6).add(new THREE.CylinderGeometry(.13, .09, .022, 26), 0x8d8878, x, .782, 0).add(new THREE.CylinderGeometry(.035, .012, .10, 16), 0x8d8878, x * .62, .86, -.20).add(new THREE.CylinderGeometry(.030, .034, .008, 16), 0x8d8878, x * .62, .776, -.20).add(new THREE.CylinderGeometry(.005, .005, .04, 8), 0x8d8878, x * .62, .795, -.20); } b.add(new THREE.CylinderGeometry(.018, .020, .13, 14), 0xb9ab86, 0, .835, 0); }, X, 0, Z)); g.push(n.tf = flamme(X, .905, Z)); fern(X - .09, .98, Z + .10, 8); kerze(0); P.x = X; P.z = Z; n.fSicht = true; f.fig.g.visible = true; if (M().mira) M().mira.fig.g.visible = false;
      // Er sitzt schon da. Er wartet, dass jemand sich setzt
      f.fig.hin = null; n.h = null; f.fig.los(); f.x = X + 1.10; f.z = Z; f.ry = -Math.PI / 2; f.hoehe = -.02; f.fig.spiel('sitzen', { neu: 1, ein: .01 }); n.schein = P.fig.g.visible; let zug = 0; n.fahrt = dt => { zug += dt; }; kamera({ p: () => [X - 1.05 + zug * .05, 1.24, Z + 1.10 - zug * .07], z: () => [X + .35, .98, Z - .05], f: 40, atem: .003, ich: 1 }); buehne({ karte: .03, lampe: 0, mond: 0 }, 9, 1); A.lid(0, 6); K.dumpf(.45, .3); K.leier(null, 6, .5); }],
      [.8, () => denkt('Da ist noch jemand in diesem Blut.', 2.2)], [2.4, () => denkt('Ein Tisch für zwei. Seit hundert Jahren.', 2.2)], [2.5, () => A.lid(1, 9)], [.35, tuerbild]);
  }
  function tuerbild() {
    const f = M().fremd, X = 5.2, Z = 5.4; f.fig.g.visible = false; n.fSicht = false; for (const q of n.tafel || []) q.visible = false; P.x = X; P.z = Z - .4; kerze(0); fern(X + .22, 1.58, Z - .92, 18);
    const g = n.tuer = new THREE.Group(), m = O().mesh(b => { b.k(3); for (let i = 0; i < 4; i++) b.box([0x3a2415, 0x322012, 0x3f2817, 0x35210f][i], .115 + i * .235, 1.1, 0, .225, 2.2, .06); b.box(0x2a180d, .47, .55, -.045, .90, .13, .03).box(0x2a180d, .47, 1.75, -.045, .90, .13, .03); b.k(8).box(0x3b3a38, .84, 1.05, -.05, .055, .22, .02).add(new THREE.CylinderGeometry(.011, .011, .06, 10), 0x4a4844, .84, 1.08, -.085, Math.PI / 2, 0, 0).add(new THREE.CylinderGeometry(.010, .012, .15, 12), 0x4a4844, .775, 1.08, -.115, 0, 0, Math.PI / 2); }, 0, 0, 0); g.position.set(X, 0, Z); g.add(m); O().gr.add(g); n.tuerW = 0;
    const e = n.magd = W.neu('magd'); e.g.position.set(X + .98, 0, Z - .60); e.g.rotation.y = 0; W.sk.haende(e, { detail: .7 }); e.haende({ griffR: .8 }); e.spiel('hypnose', { neu: 1, ein: .01 }); e.hin = { R: { o: [X + .80, 1.135, Z - .175], fi: [-.10, -.55, .75], ha: [0, -.8, -.5], el: [-.6, -.6, -.2] } }; (n.muell ||= []).push(() => e.weg());
    kamera({ p: () => [X + .02, 1.27, Z - .80], z: () => [X + .76, 1.10, Z - .10 + .6 * Math.sin(-(n.tuerW || 0))], f: 34, atem: .002, ich: 1 }); A.lid(0, 7); K.dumpf(.35, .2);
    folge([.9, () => denkt('Und Türen. So viele Türen.', 1.8)], [1.3, () => { K.riegel(P); n.tuerZ = -.5; K.creak(P); }], [1.2, () => denkt('Es ist immer dieselbe Hand, die sie aufmacht.', 2.2)], [2.4, () => { A.lid(1, 9); }], [.4, () => { weggeraeumt(); lauf(); }]);
  }
  function weggeraeumt() { for (const q of n.tafel || []) q.parent?.remove(q); n.tafel = null; n.tuer?.parent?.remove(n.tuer); n.tuer = null; for (const f of n.muell || []) f(); n.muell = []; n.magd = null; n.fahrt = null; if (n.tl) fern(0, 0, 0, 0); }

  // ---------- Sie wacht auf ----------
  function lauf() {
    const m = M(), f = er(); f.hoehe = 0; buehne({ mond: .34 }, 9, 1); kerze(1); liegt(); hand('R', { o: [.45, 1.15, .5], fi: [-.5, -.85, 0], ha: [0, 0, 1] }, 0); hand('L', { o: [.45, 1.12, 1.2], fi: [-.5, -.85, 0], ha: [0, 0, -1] }, 0); K.dumpf(0, .6); K.stille(0); let e = m.mira = wird(m.mira, 'frau'); e.geist = 1; sie(1); e.fig.spiel('schreck'); n.held.schreck = .4; n.held.kiefer = .1;
    f.fig.los(); f.fig.hin = null; n.h = null; f.blick = e; f.x = .82; f.z = .60;
    kamera({ p: () => [e.x + .72, 1.40, e.z + 1.05], z: () => [e.x, 1.42, e.z], f: 27, atem: .003 }); vor(e.x + .35, 1.15, e.z + .75, 2.6); A.lid(0, 4);
    folge([.7, () => szene([Mo('{n}?', () => K.gasp()), ged('Er beugt sich zu ihr. Es klingt wie Danke.', () => { f.x = e.x + .62; f.z = e.z - .10; f.ry = Math.atan2(e.x - f.x, e.z - f.z); f.fig.spiel('neigt', { neu: 1, ein: .01 }); f.blick = null; K.whisper(f); G.hinweis('danke', 1); vor(e.x - .35, 1.30, e.z + .85, 3.4); kamera({ p: () => [e.x - .85, 1.50, e.z + .95], z: () => [e.x + .16, 1.50, e.z - .02], f: 27, atem: .002 }); })], () => {
      vor(0, 0, 0, 0); f.fig.los(); f.blick = P; f.x = .95; f.z = -.25; f.ry = Math.PI + .4; P.fig.spiel('stuetzt', { neu: 1 }); n.drehZ = -.9; kamera({ p: () => [KO.x - .75, KO.y + .42, KO.z + .92], z: () => [KO.x + .02, KO.y + .20, KO.z + .02], f: 32, atem: .004 }); K.atem(.6);
      spaeter(.8, () => A.tat('„Lauf!“', () => { K.gasp(); n.held.kiefer = .5; spaeter(.35, () => { n.held.kiefer = .1; }); const e = m.mira; e.fig.los(); e.blick = null; e.tempo = 4.6; e.ziel = [-1.05, 3.3]; e.da = () => { e.ziel = [O().X(4), O().Zz(8)]; e.da = () => { e.fig.g.visible = false; }; }; for (let i = 0; i < 10; i++) spaeter(.1 + i * .25, () => K.step(1.2, 'stein', e)); ausgang(); kamera({ p: () => [KO.x + .06, KO.y + .34, KO.z + .16], z: () => [-.45, 1.0, 8], f: 40, atem: .008, ich: 1 }); spaeter(2.3, sterben); }, true));
    })]);
  }
  function vor(x, y, z, int, farbe = 0xffb878) { const l = n.vor ||= O().lampe(x, y, z, farbe, 0, 3); l.x = x; l.y = y; l.z = z; l.int = int; l.color = farbe; l.aus = int <= .01; l.wichtig = 9; A.lichtNeu(); }

  // Er beugt sich ins Bild. Seine Hand kommt näher, bis nichts mehr übrig ist
  function sterben() {
    const f = er(); f.x = .60; f.z = .78; P.fig.spiel('liegen', { neu: 1, ein: .01 }); n.form = { griffL: .3, griffR: .3 }; buehne({ mond: .06 }, 4); W.sk.miene(f.fig, { laecheln: .7 }); hand('L', { o: [.52, 1.10, 1.15], fi: [-.4, -.9, 0], ha: [0, 0, -1] }, 0); hand('R', { o: [.52, 1.12, .45], fi: [-.4, -.9, 0], ha: [0, 0, 1] }, 0); vor(-.10, KO.y + .30, KO.z + .42, 1.5);
    const blick = (o = {}) => kamera({ p: auge(-.02, .02, .04), z: () => H.teil(f.fig, 4, -.02, .02, 0), ich: 1, f: 38, atem: .006, r: .22, ...o }); blick(); K.traube(208, 7, .3);
    folge([.5, () => szene([Fo('Geben wir ihr einen Vorsprung. Sie läuft so schön.'), Fo('Mein Blut haben Sie. Jetzt müssen Sie nur noch sterben.', () => { blick({ f: 30, weich: 1 }); puls(.6); })], () => { K.sog(1.6); hand('L', { o: () => [KO.x + .10, KO.y + .235, KO.z + .165], fi: [-.45, -.30, -.85], ha: [-.1, -.95, .2], el: [.9, .3, .6], form: { griff: .12 } }, 1.5); folge([1.15, () => { A.lid(1, 3.5); }], [.55, () => { A.finsterJetzt(1); puls(0); K.stille(0); }], [1.5, () => { K.genick(); A.ruettel(.4); }], [1.3, () => K.thud()], [1.4, boden]); })]);
  }

  // ---------- 9. Elf Schläge ----------
  function boden() {
    const m = M(), f = m.fremd, e = m.mira, bx = .95, bz = 2.6; weggeraeumt(); f.fig.hin = null; n.h = null; vor(0, 0, 0, 0); f.fig.los(); W.sk.miene(f.fig, { laecheln: 0 }); f.hoehe = 0; f.fig.g.visible = true; n.fSicht = true; P.py = 0; P.x = bx; P.z = bz; P.ry = Math.PI; P.fig.los(); P.fig.spiel('liegen', { neu: 1, ein: .01 }); P.fig.blick = n.dreh = n.drehZ = 0; n.held = null; K.dumpf(.55, .4); buehne({ karte: .06, mond: .20, umgeb: .10 }, 9, 1);
    const [ax, az] = [O().X(4) + .15, O().Zz(6) + .35]; if (e) { e.x = ax; e.z = az; e.geist = 1; e.ziel = null; e.da = null; e.fig.g.visible = true; e.fig.los(); e.blick = { x: bx, z: bz }; e.v = 0; e.tempo = .5; } f.ziel = null; f.x = bx - 1.15; f.z = bz + .4; f.blick = e; f.ry = 0; let kr = 0;
    vor(ax + 1.1, .55, az - 1.2, 7); ausgang(); kamera({ p: () => [bx + .05, .17, bz + .95 + kr], z: () => [ax, .42, az], r: .95, ich: 1, f: 44, atem: .005 }); A.finsterJetzt(0); A.lid(.10, .9);
    // Die Schläge werden langsamer. Man kann sie mitzählen. Bei elf hört es auf, wie die Spieluhr
    const AB = [1.0, 1.05, 1.1, 1.2, 1.3, 1.45, 1.65, 1.9, 2.2, 2.6]; n.sl = { n: 0, t: 0, AB };
    folge([1.2, () => denkt('Der Boden ist warm. Nein. Ich bin kalt.', 2.2)], [1.9, () => A.tat('Die Hand nach ihr ausstrecken', () => {
      K.erde(.4); n.arm = 1; kr = .18; denkt('Mira.', 1.2); folge([1.2, () => { if (e) { e.blick = null; e.ziel = [e.x, e.z + .5]; } K.step(.8, 'stein', e); kamera({ p: () => [bx + .02, .17, bz + 1.05], z: () => [e.x, .10, e.z], r: .95, ich: 1, f: 22, atem: .004, weich: 2.4 }); G.hinweis('fuss', 1); }], [.7, () => denkt('Ihr Fuß geht einen Schritt zurück.', 2.2)], [2.4, () => { if (e) { e.tempo = 4.8; e.ziel = [O().X(4), O().Zz(8) + 1]; } for (let i = 0; i < 6; i++) spaeter(i * .25, () => K.step(1.1, 'stein', e)); kamera({ p: () => [bx + .05, .17, bz + 1.1], z: () => [ax, .42, az], r: .95, ich: 1, f: 46, atem: .004, weich: 2 }); }],
        [1.4, () => { f.gleitet = 1; f.tempo = .9; f.blick = null; f.ziel = [O().X(4), O().Zz(8)]; denkt('Er geht ihr nicht nach. Er spaziert.', 2.2); }], [2.6, () => { A.lid(.55, .35); n.zaehl = 1; denkt('Mein Herz. Ich zähle mit. Das kann ich.', 2.2); }]);
    })]);
  }
  // Der zwölfte Schlag kommt nicht
  function herzSchritt(dt) {
    const s = n.sl; s.t -= dt; if (s.t > 0) return; if (s.n >= 11) return; if (s.n >= 5 && !n.zaehl) { s.t = 1.3; K.heart(.8); A.weh(.2); return; }
    s.n++; const k = s.n / 11; K.heart(1.1 - .5 * k); A.weh(.32 * (1 - .6 * k)); A.lid(clamp(.40 + .55 * k, 0, .94), .8); K.dumpf(.55 + .2 * k, .8); n.pl = 1; if (s.n > 7) spaeter(.25, () => denkt(['Acht.', 'Neun.', 'Zehn.', 'Elf.'][s.n - 8], 1.2)); s.t = s.AB[s.n - 1] ?? 9; if (s.n === 11) folge([3.4, () => { A.lid(1, .5); K.dumpf(1, 1.2); }], [2.6, ende]);
  }
  // Schwarz. Der Titel. Dann hört man, was man hört, wenn man tot ist
  function ende() {
    A.finsterJetzt(1); A.lid(0, 9); for (const z of ['adern', 'bleich']) A.zustand(z, 0, 9, 1); K.dumpf(0, .1); K.schlag(); K.traube(147, 7, .5); A.titelbild('NACHTSIEGEL', 3.2); n.sl = null; vor(0, 0, 0, 0); G.fest = true; spaeter(3.9, () => { bl.leer(); A.buehne(); n = {}; H.begraben(); });
  }

  // ---------- Jeder Augenblick ----------
  function schritt(dt, zeit) {
    t = zeit; if (!n.gr) return; if (n.gr !== O().gr) { for (const f of n.muell || []) try { f(); } catch (e) { } n = {}; return; }
    const f = M().fremd; if (n.weg && f) { f.fig.g.visible = false; if (f.fig.tuch) f.fig.tuch.m.visible = false; } if (n.flamme) { const u = n.flamme.material.uniforms, q = Math.min(1, dt * 14); u.t.value += dt; u.s.value += ((n.schw ? 1 : 0) - u.s.value) * q; u.v.value += (n.kv - u.v.value) * q; u.n.value.x += (n.kn[0] - u.n.value.x) * q * .6; u.n.value.y += (n.kn[1] - u.n.value.y) * q * .6; }
    if (f && n.fSicht === false) { f.fig.g.visible = false; if (f.fig.tuch) f.fig.tuch.m.visible = false; }
    if (n.loesch > 0) { n.loesch = Math.max(.001, n.loesch - dt * .75); Object.assign(W.kulisse.flamme, { r: 0, fern: n.loesch }); }
    if (n.zug > 0) { n.zug = Math.max(0, n.zug - dt * .8); const k = Math.sin(n.zug / .9 * Math.PI); kerze(1 - .25 * k, { nx: n.zugR[0] * k * 1.3, nz: n.zugR[1] * k * 1.3 }); }
    if (n.lauf) { const l = n.lauf; l.t += dt; const k = l.t / l.sek; if (f) { f.x = lerp(l.a[0], l.b[0], k); f.z = lerp(l.a[1], l.b[1], k); } if (k >= 1) { n.lauf = null; if (f) f.fig.g.visible = false; n.fSicht = false; } }
    if (n.nagelZ != null) { n.nagelAn = (n.nagelAn || 0) + (n.nagelZ - (n.nagelAn || 0)) * Math.min(1, dt * 5); } if (n.zieh && n.nagelK < 1) n.nagelK = Math.min(1, n.nagelK + dt / 1.15);
    haendeSchritt(dt); if (n.drehZ != null) { n.dreh = (n.dreh || 0) + (n.drehZ - (n.dreh || 0)) * Math.min(1, dt * 3.2); P.fig.blick = n.dreh + (n.zitter ? Math.sin(t * 43) * .05 : 0); }
    if (n.held && P.fig.modell) { const h = n.hj ||= { ...n.held }; for (const k in n.held) h[k] = (h[k] ?? 0) + (n.held[k] - (h[k] ?? 0)) * Math.min(1, dt * 7); Object.assign(P.fig.modell.form, h); }
    if (n.luft > 0) luftSchritt(dt); if (n.sl) herzSchritt(dt); n.fahrt?.(dt); if (n.tuer) { n.tuerW += ((n.tuerZ || 0) - n.tuerW) * Math.min(1, dt * 1.3); n.tuer.rotation.y = n.tuerW; if (n.magd) { n.magd.hin.R.o[0] = n.tuer.position.x + .80 * Math.cos(n.tuerW); const v = -Math.sin(n.tuerW); n.magd.hin.R.o[2] = n.tuer.position.z - .175 + .80 * v; n.magd.g.position.z = n.tuer.position.z - .60 + .72 * v; } } n.magd?.anim(dt, 0, t);
  }
  return { kinn, schnitt: () => welt(schnittOrt()), lippe: () => welt(lippenOrt()), handort: s => H.teil(M().fremd.fig, s === 'R' ? 7 : 10), griff, bild1, bild2, bild3, bild4, wehren, bild5, bild6, bild7, bild8, seinBlut, tuerbild, lauf, sterben, boden, ende, schritt, platte, er, sie, liegt, hand, kerze, get n() { return n; }, set n(v) { n = v; } };
};
