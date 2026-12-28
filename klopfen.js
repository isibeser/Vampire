if(window.FIGURFASSUNG!=='?v=33'&&location.search!=='?neu=33')location.replace(location.pathname+'?neu=33');
// Er klopft: der erste Besuch, vom Schatten im Türspalt bis zum leeren Platz am Tisch.
// Regeln: Man sieht jede Handlung groß. Der Spieler versucht es immer selbst, und der Körper gehorcht nicht. Der Fremde bleibt höflich.
// Mira sagt in dieser Nacht nie Nein. Dass sie es nie gesagt hat, erfährt man erst viel später.
window.baueKlopfen = function (A, G, H, N) {
  const { THREE, W, K, P, cv, szene, denkt, spaeter } = A, { ged, du, sp, folge, fig, weg, teil, puls, auf, wahl } = H, { TX, TZ, KX, KZ, KY, TUER, kerze, buehne, nachtTuer, spiegel, haube, raum, hocker, sitzP } = N;
  const S = () => A.S, O = () => A.ort, M = () => H.m(), clamp = (q, a, b) => q < a ? a : q > b ? b : q, lerp = (a, b, k) => a + (b - a) * k, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
  const Mo = (t, f) => sp('Mira', t, f), Fo = (t, f) => sp('Der Fremde', t, f), St = (t, f) => sp('Eine Stimme', t, f), touch = () => matchMedia('(pointer:coarse)').matches;
  const V3 = new THREE.Vector3(), RIEGEL_Y = 1.40, WEG = .20;
  let v = {}, t = 0;
  // Scharf ist immer das, worauf die Kamera zielt. Hochkant sieht man seitlich weniger, darum weiter: b
  const hoch = () => innerHeight > innerWidth, kamera = q => H.kamera(q && { scharf: true, ...q, f: q.f * (hoch() ? q.b || 1 : 1) });
  const heldLicht = int => { const l = N.n.vorHeld ||= O().lampe(TX - .2, 1.5, TZ - .75, 0xffa04a, 0, 2.4); l.int = int; l.aus = int <= .01; l.wichtig = 9; A.lichtNeu(); };
  // Das warme Licht auf dem, was man sehen soll. Es geht immer vor
  const vor = (x, y, z, int, weit = 2.6) => { N.vor(x, y, z, int * 3, weit + .8); const l = N.n.vor; if (l) l.wichtig = 9; };

  // ---------- Requisiten ----------
  // Der Lichtstreif unter der Tür. schuh: 0 niemand, 1 er steht davor
  const SPALT = /* glsl */`varying vec2 p;uniform float t,schuh,an,boden;float h1(float v){return fract(sin(v*127.1)*43758.5453);}
float fuss(float x,float m,float b){return smoothstep(b,b*.72,abs(x-m));}
void main(){float x=p.x;float s=schuh*max(fuss(x,-.02,.085),fuss(x,.23,.085)),re=0.;
 if(boden<.5){for(int i=0;i<3;i++){float g=26.+float(i)*13.,c=floor(x*g),r=h1(c+float(i)*17.),q=fract(t*(1.6+r)+r*7.);vec2 d=vec2(fract(x*g)-.5,(p.y-.004-q*(1.-q)*.12)*g);re+=smoothstep(.34,.0,length(d))*step(.45,r)*(1.-smoothstep(.0,.6,schuh*step(abs(x-.105),.30)));}
  float y=smoothstep(.0,.012,p.y)*smoothstep(.075,.055,p.y);gl_FragColor=vec4((vec3(.24,.33,.46)*(.75+.25*h1(floor(t*9.)))*y+vec3(.5,.62,.75)*re)*(1.-s)*an,1.);return;}
 float l=clamp(p.y/1.35,0.,1.);float br=.02+.10*l;s=schuh*max(smoothstep(.085+br,.085-br*.4,abs(x+.02-l*.05)),smoothstep(.085+br,.085-br*.4,abs(x-.23+l*.02)));gl_FragColor=vec4(vec3(.16,.22,.31)*pow(1.-l,2.4)*(1.-.92*s)*smoothstep(.66,.5,abs(x))*an,1.);}`;
  // Beides geht an jeder Haustür: d mit x, z und der Richtung dx, dz nach draußen
  const anTuer = d => { const g = new THREE.Group(); g.position.set(d.x, 0, d.z); g.rotation.y = Math.atan2(-(d.dz || 0), d.dx ?? 1); O().gr.add(g); return g; };
  function spaltAn(q) {
    const g_ = anTuer(q);
    const u = { t: { value: 0 }, schuh: { value: 0 }, an: { value: 1 }, boden: { value: 0 } }, w = { ...u, boden: { value: 1 } }, bau = (g, uni, add) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'tuerspalt', uniforms: uni, depthWrite: false, transparent: true, ...(add ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } : {}), vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SPALT })); m.material.userData.t = 1; g_.add(m); return m; };
    const a = new THREE.PlaneGeometry(1.36, .09); a.translate(0, .045, 0); const m1 = bau(a, u); m1.position.set(.10, .0, 0); m1.rotation.y = -Math.PI / 2; const b = new THREE.PlaneGeometry(1.36, 1.35); b.translate(0, .675, 0); const m2 = bau(b, w, 1); m2.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'YXZ'); m2.position.set(-.02, .022, 0); m2.renderOrder = 3; return { u, m: [m1, m2] };
  }
  const spalt = () => { v.spalt = spaltAn(TUER); };
  // Der Riegel auf der Innenseite der Tür. v.r: 0 zu, 1 offen. v.hop: wie hoch er gerade hüpft
  function riegelAn(d, q) {
    if (!d?.m) return null; const eisen = (b, ...a) => b.box(...a), halter = O().mesh(b => { b.k(8); for (const x of [.86, 1.16]) { eisen(b, 0x3c3935, x, RIEGEL_Y, .062, .05, .13, .018); eisen(b, 0x4a4640, x, RIEGEL_Y + .036, .088, .05, .016, .060); eisen(b, 0x4a4640, x, RIEGEL_Y - .036, .088, .05, .016, .060); eisen(b, 0x4a4640, x, RIEGEL_Y, .118, .05, .088, .012); } }, 0, 0, 0), stange = O().mesh(b => { b.k(8).add(new THREE.CylinderGeometry(.019, .019, .60, 16), 0x6a655c, 0, 0, 0, 0, 0, Math.PI / 2).add(new THREE.SphereGeometry(.020, 12, 8), 0x6a655c, .30, 0, 0).add(new THREE.CylinderGeometry(.011, .013, .075, 12), 0x77716a, -.13, 0, .045, Math.PI / 2, 0, 0).add(new THREE.SphereGeometry(.024, 14, 10), 0x857e74, -.13, 0, .09); }, 0, 0, 0);
    d.m.add(halter, stange); anTuer(q).add(O().mesh(b => { b.k(8).box(0x4a4640, 0, RIEGEL_Y + .036 + .06, 0, .06, .016, .07).box(0x4a4640, 0, RIEGEL_Y - .036 + .06, 0, .06, .016, .07).box(0x3c3935, .028, RIEGEL_Y + .06, 0, .012, .12, .09).box(0x4a4640, -.028, RIEGEL_Y + .06, 0, .012, .088, .07); }, -.09, 0, .80)); return stange;
  }
  const riegelBauen = () => { v.stange = riegelAn(v.d, TUER); stelleRiegel(); };
  const stelleRiegel = () => { v.stange?.position.set(1.19 - WEG * glatt(v.r || 0), RIEGEL_Y + (v.hop || 0), .088); };
  // Ein Ort an der Tür, in ihren eigenen Maßen: x von der Angel weg, z in den Raum hinein. Geht mit, wenn sie sich dreht
  const an = (x, y, z) => { v.d.m.updateMatrixWorld(true); V3.set(x, y, z).applyMatrix4(v.d.m.matrixWorld); return [V3.x, V3.y, V3.z]; };
  // Miras Kerze: Teller, Wachs, Flamme, und das Licht wandert mit
  const FLAMME = 'varying vec2 p;uniform float t,zug,an;float h(float q){return fract(sin(q*91.7)*437.5);}float n1(float q){float i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}void main(){float y=p.y+.5,x=p.x-zug*y*y*.6-(n1(t*7.+y*2.)-.5)*.15*y;float b=.17*sqrt(max(0.,y*1.25))*(1.-smoothstep(.12,.92*an,y));float d=abs(x)/max(.0001,b),k=(1.-smoothstep(.55,1.,d))*step(0.,y)*step(.01,an);vec3 c=mix(vec3(1.5,.42,.07),vec3(2.6,1.75,.75),smoothstep(1.,.1,d)*smoothstep(.02,.3,y));gl_FragColor=vec4(mix(c,vec3(.18,.35,1.2),smoothstep(.16,.0,y)*.6),k);if(k<.01)discard;}';
  function kerzeBauen() {
    const g = new THREE.Group(), w = O().mesh(b => b.k(8).add(new THREE.CylinderGeometry(.062, .048, .014, 24), 0x7b6a3c, 0, .0, 0).add(new THREE.TorusGeometry(.022, .005, 8, 18), 0x7b6a3c, .075, .004, 0, Math.PI / 2, 0, 0).k(6).add(new THREE.CylinderGeometry(.017, .020, .13, 18), 0xd8c9a4, 0, .070, 0).add(new THREE.SphereGeometry(.017, 12, 8), 0xcdbb92, 0, .134, 0, 0, 0, 0, 1, .3, 1).add(new THREE.CylinderGeometry(.0018, .0018, .02, 5), 0x120c08, 0, .147, 0), 0, 0, 0); g.add(w);
    const u = { t: { value: 0 }, zug: { value: 0 }, an: { value: 1 } }, f = new THREE.Mesh(new THREE.PlaneGeometry(.085, .105), new THREE.ShaderMaterial({ name: 'kerzchen', transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 p;void main(){p=position.xy/vec2(.085,.105);vec4 m=modelViewMatrix*vec4(0.,position.y,0.,1.);m.x+=position.x;gl_Position=projectionMatrix*m;}', fragmentShader: FLAMME })); f.material.userData.t = 1; f.position.y = .200; f.renderOrder = 5; g.add(f); O().gr.add(g);
    const l = O().lampe(0, 1, 0, 0xffa352, 10, 6.5); l.wichtig = 9; A.lichtNeu(); return { g, u, l, wo: null, int: 10, dx: 0, dy: .30 };
  }
  const handkerze = () => { v.ke = kerzeBauen(); };
  function kerzeLauf(k, dt) { const p = k.wo?.(); k.u.t.value += dt; if (p) { k.g.position.set(...p); const vx = (p[0] - (k.x0 ?? p[0])) / Math.max(dt, .001); k.x0 = p[0]; k.u.zug.value += (clamp((k.zug || 0) - vx * .5, -1.2, 1.2) - k.u.zug.value) * Math.min(1, dt * 5); k.l.x = p[0] + k.dx; k.l.y = p[1] + k.dy; k.l.z = p[2]; } k.l.int = k.int * (.94 + .06 * Math.sin(A.zeit * 13) * Math.sin(A.zeit * 7.3)); k.l.aus = k.int <= .01; }
  // Das rote Haarband: ein Streifen Stoff, der durchhängt
  function band() { const g = new THREE.PlaneGeometry(.030, .34, 2, 26), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = .17 - a.getY(i), x = a.getX(i); a.setXYZ(i, x * (1 - .25 * Math.sin(y * 20)) + .010 * Math.sin(y * 17), -y, .012 * Math.sin(y * 24) + x * .6 * Math.sin(y * 9)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, W.kulisse.licht(new THREE.MeshStandardMaterial({ name: 'haarband', color: 0xc01226, emissive: 0x3a0208, roughness: .55, side: THREE.DoubleSide }), { beide: 1 })); m.castShadow = true; O().gr.add(m); v.band = m; return m; }
  // Abdrücke nackter Füße, nass, von ihrem Platz bis hinaus. Von ihm gibt es keine
  function spuren() { const ma = new THREE.MeshBasicMaterial({ color: 0x0a1016, transparent: true, opacity: .62, depthWrite: false }), gl = new THREE.MeshBasicMaterial({ color: 0x7f9cc0, transparent: true, opacity: .16, depthWrite: false }), g = new THREE.CircleGeometry(1, 14), wegs = [[1.75, 1.0], [2.5, .55], [3.25, .05], [3.95, -.45], [4.6, -.85], [5.2, -1.08]]; let i = 0; for (let q = 0; q < wegs.length - 1; q++) { const [ax, az] = wegs[q], [bx, bz] = wegs[q + 1], ry = Math.atan2(bx - ax, bz - az); for (const k of [0, .5]) { const s = i++ % 2 ? 1 : -1, x = lerp(ax, bx, k) + Math.cos(ry) * s * .09, z = lerp(az, bz, k) - Math.sin(ry) * s * .09, f = new THREE.Group(); const o = (dx, dz, r, l, m, h = 0) => { const c = new THREE.Mesh(g, m); c.rotation.x = -Math.PI / 2; c.position.set(dx, h, dz); c.scale.set(r, l, 1); f.add(c); }; for (const [m, e, h] of [[ma, 1.12, 0], [gl, .8, .002]]) { o(0, -.075, .032 * e, .040 * e, m, h); o(.008 * s, -.01, .024 * e, .055 * e, m, h); o(0, .055, .042 * e, .040 * e, m, h); for (let j = 0; j < 5; j++) o((j - 2) * .017 + .004 * s, .112 - Math.abs(j - 2 + s * 1.2) * .006, .0085 * e, .011 * e, m, h); } f.position.set(x, .024, z); f.rotation.y = ry; O().gr.add(f); } } }

  // ---------- Hilfen ----------
  const auge = () => [TX - .98, 1.40, TZ + .46], aufIhn = (o = {}) => kamera({ p: () => [TX + .40, 1.36, TZ - .18], z: () => [P.x, 1.18, TZ], f: 26, atem: .004, ...o }), blitz = q => { N.n.blitz = q; A.blitz(q * .5); };
  const kopfVon = (f, dx = 0, dy = 0, dz = 0) => () => teil(f, 4, dx, dy, dz), frei = f => { f.hin = null; };
  function haende(f, o) { if (!f.haende) W.sk.haende(f, o); return f; }
  // Weiche Mienen: v.mi = [Figur, Ziel, Tempo]
  function miene(f, z, tempo = 1.2) { const m = (v.mi ||= new Map()); const alt = m.get(f) || { ist: {} }; for (const k in z) alt.ist[k] ??= f.modell?.form[k] || 0; m.set(f, { ist: alt.ist, z: { ...(alt.z || {}), ...z }, tempo }); }
  const lauf = (e, x, z, tempo, dann) => { e.geist = 1; e.blick = null; e.tempo = tempo; e.ziel = [x, z]; e.da = dann; };
  const dreh = (e, ry, tempo = 1.5) => { v.dreh = { e, ry, tempo }; };
  const kaltesLicht = int => { const l = v.kalt ||= O().lampe(TUER.x + .55, 2.05, TUER.z + .35, 0x9dbbe6, 0, 6); l.wichtig = 8; l.x = TUER.x + .55; l.y = 2.05; l.z = TUER.z + .35; l.int = int; l.aus = int <= .01; A.lichtNeu(); };
  // Beide Hände am Riegel
  const amRiegel = f => { const z = (q, dy = 0) => () => { const p = an(q - WEG * glatt(v.r || 0), RIEGEL_Y + dy, .165); const w = (v.zitter || 0) * .004; return [p[0] + Math.sin(t * 47 + q * 9) * w, p[1] + .05 + Math.sin(t * 61 + q) * w, p[2]]; }; f.hin = { R: { o: z(1.22), fi: [.86, -.42, -.10], ha: [-.42, -.86, 0], el: [-.4, -.8, .5] }, L: { o: z(.98), fi: [.86, -.42, .10], ha: [-.42, -.86, 0], el: [-.4, -.8, -.5] } }; haende(f, { detail: .9 }); f.haende({ griffR: .95, griffL: .95 }); };
  // Die Kerze in Miras rechter Hand, vor der Brust
  const traegt = e => { const f = e.fig; haende(f, { detail: .9 }); f.haende({ griffR: .55 }); const o = (s, vorn, y) => () => { const c = Math.cos(e.ry), q = Math.sin(e.ry); return [e.x + q * vorn - c * s, y, e.z + c * vorn + q * s]; }; f.hin = { R: { o: o(.10, .34, 1.08), get fi() { return [Math.sin(e.ry), .05, Math.cos(e.ry)]; }, ha: [0, 1, 0], el: [0, -1, 0] } }; v.ke.wo = () => { const p = o(.08, .44, 1.115)(); return p; }; };

  // ---------- Bild 1 und 2: Schuhe im Türspalt, dann klopft es ----------
  function klopfen() {
    const m = M(), e = m.mira, f = e.fig; v = { gr: O().gr, r: 0, d: m.auf ||= O().tu.find(q => q.c === 'Е'), tick: 1.0 }; if (v.d) { v.d.sinn = .86; v.d.zwang = 0; v.d.auf = 0; } spalt(); riegelBauen(); nachtTuer(); haende(f, { detail: .9 }); haende(P.fig, { detail: .9 });
    e.ziel = null; e.blick = null; e.geist = 1; e.x = 4.98; e.z = TUER.z - .22; e.ry = Math.PI / 2; K.stille(1); vor(4.35, 1.75, TUER.z + 1.25, 4.5, 3.4);
    kamera({ p: () => [4.02 + Math.min(.35, (v.zug = (v.zug || 0) + .0012)), .13, TUER.z + .62], z: () => [5.55, .10, TUER.z + .05], f: 34, atem: .001 });
    folge([1.7, () => { v.schuhZ = 1; K.knarren(TUER); }], [2.1, () => { v.tippt = 1; f.hin = { R: { o: () => [5.30 + .028 * (v.tipp || 0), 1.47, TUER.z + .02], fi: [.62, .78, .05], ha: [1, -.6, 0], el: [-.3, -1, .4] } }; f.haende({ zeigR: .85 }); kamera({ p: () => [4.72, 1.60, TUER.z + .92], z: () => [5.17, 1.52, TUER.z - .06], f: 32, atem: .002 }); }],
      [.8, () => { v.tippT = 0; }], [3.7, () => { v.tippt = 0; frei(f); f.haende({ zeigR: 0 }); kamera({ p: () => [4.30, 1.62, TUER.z + .75], z: () => [5.46, 1.42, TUER.z + .05], f: 34, atem: 0 }); e.x = 4.4; e.z = TUER.z - 1.0; }],
      [.05, () => vor(4.75, 2.0, TUER.z + .75, 11, 3)], [.30, () => schlag()], [1.15, () => { const p = an(1.12, RIEGEL_Y, .1); kamera({ p: () => [p[0] - .62, p[1] + .16, p[2] + .30], z: () => p, f: 30, atem: 0 }); }], [.10, () => { schlag(); v.hopV = 1.0; }],
      [1.15, () => { P.fig.blick = 0; aufIhn({ f: 28 }); }], [.10, () => { schlag(); v.flack = 1; P.fig.blick = .55; miene(P.fig, { schreck: .5 }, 6); }], [.9, () => { K.stille(0); v.still = 1; }],
      [1.3, () => { e.x = 4.72; e.z = TUER.z - .05; e.ry = Math.PI / 2 - .5; vor(4.0, 1.8, TUER.z + 1.1, 5, 3); kamera({ p: () => [4.55, 1.52, TUER.z + 1.35], z: kopfVon(f, .02, -.04, 0), f: 30, atem: .002 }); }], [.5, () => szene([Mo('Siehst du.')], aufstehen)]);
  }
  function schlag() { K.knock(1, TUER); v.beb = 1; A.ruettel(.25); O().spritz(TUER.x - .16, 2.25, TUER.z + A.rnd(-.4, .4), 3, 7, .25); }

  // ---------- Bild 3: Die Beine ----------
  function aufstehen() {
    aufIhn({ p: () => [TX + .55, 1.30, TZ - .55], z: () => [P.x, 1.06, TZ], f: 34 });
    const fuss = () => { P.fig.spiel('zuckt', { neu: 1 }); K.heart(1); kamera({ p: () => [TX - .18, .24, TZ - .72], z: () => [P.x + .36, .14, TZ], f: 30, atem: .001 }); spaeter(1.7, () => szene([ged('Meine Beine stehen nicht auf.')], () => { P.fig.spiel('sitzen', { neu: 1 }); stimme(); })); };
    spaeter(.5, () => A.tat('Aufstehen', () => { P.fig.spiel('stemmt', { neu: 1 }); K.atem(.9); K.knarren(P); folge([1.42, () => { K.thud(P); A.ruettel(.2); }], [.9, () => A.tat('Aufstehen', fuss)]); }));
  }

  // ---------- Bild 4: Die Stimme ----------
  const naeher = (k, hart) => () => kamera({ p: () => [2.0 + k * .42, 1.40, TUER.z + .60 - k * .08], z: () => [5.2, 1.36, TUER.z + .10 + k * .07], f: 32 - k * 1.5, b: 1.2, atem: .002, ...(hart ? {} : { weich: .9 }) });
  function stimme() {
    const e = M().mira; e.x = 4.86; e.z = TUER.z - .22; vor(3.6, 1.95, TUER.z + 1.0, 6, 3.6); e.ry = Math.PI / 2; naeher(0, 1)(); K.whisper(TUER);
    spaeter(.8, () => szene([St('Guten Abend. Verzeihen Sie die Stunde.', naeher(1)), St('Meine Kutsche liegt im Graben. Hier war das einzige Licht.', naeher(2)), du('Es brennt nur eine Kerze.', () => aufIhn()), St('Ja. Mehr braucht es nicht.', () => { kamera({ p: () => [3.2, 1.40, TUER.z + .4], z: () => [5.2, 1.36, TUER.z + .28], f: 28, b: 1.3, atem: .002 }); })], () => wahl('Vor der Tür', 'Draußen prasselt der Regen. Nur vor der Tür ist es still.', [['„Wer sind Sie?“'], ['„Gehen Sie. Wir machen nicht auf.“'], ['Schweigen']], k => {
      S().f.antwort = 'abc'[k]; szene([St(['Jemand, der friert. Wie Sie.', 'Sie nicht. Das habe ich verstanden.', 'Er hält den Atem an. Das hört man bis hier draußen.'][k], naeher(4)), St('Ihr Mann friert, Mira.', naeher(5)), Mo('Woher kennen Sie meinen Namen?', () => profil(24, 1)), St('Sie haben ihn mir gesagt. Letzte Woche. Im Schlaf.', () => { K.whisper(TUER); })], schmeicheln); })));
  }

  // ---------- Bild 5: Er schmeichelt ihr ----------
  const profil = (f = 23, hart) => { const e = M().mira; vor(4.45, 1.85, TUER.z + .95, 5.5, 3); kamera({ p: () => [5.27, 1.53, TUER.z + .92], z: () => teil(e.fig, 4, .05, .02, 0), f, atem: .002, ...(hart ? {} : { weich: 1.4 }) }); };
  function schmeicheln() {
    const e = M().mira, f = e.fig; e.x = 5.0; e.z = TUER.z - .16; e.ry = Math.PI / 2; const weicher = q => miene(f, { laecheln: q, lider: .10 + q * .12 }, .7); profil(24, 1);
    szene([St('Sie haben heute am Brunnen gesummt. Ich bin stehen geblieben.', () => weicher(.15)), Mo('Das hat niemand gehört.', () => { f.neig = .12; }), St('Ihr Mann hört den Uhren zu. Ich höre Ihnen zu.', () => { weicher(.45); aufIhn({ f: 25 }); P.fig.blick = .5; K.heart(.6); }), St('Wann hat er Sie zuletzt angesehen?', () => profil(21, 1)), Mo('Heute. Beim Essen.'), St('Er hat Ihren Teller angesehen.', () => weicher(.7))], () => {
      profil(18); folge([2.4, () => aufIhn()], [.4, () => szene([du('Mira. Sieh mich an.')], () => {
        kamera({ p: () => [4.02, 1.50, TUER.z + .42], z: () => teil(f, 4, 0, .02, 0), f: 26, atem: .002 }); dreh(e, -Math.PI / 2 + .35, 1.1); folge([2.9, () => { v.tick = 0; }], [.9, () => szene([Mo('Er klingt so höflich.'), St('Bringen Sie mir das Licht, Mira. Ich möchte Sie sehen.', () => { K.whisper(TUER); weicher(.9); })], festhalten)]); })]);
    });
  }

  // ---------- Bild 6: Mira festhalten ----------
  function festhalten() {
    const e = M().mira, f = e.fig; v.tick = 1; vor(TX - .2, 1.75, TZ - .95, 0, 3); e.x = 2.1; e.z = -.55; e.ry = -Math.PI / 2; e.fig.neig = 0; f.los(); kamera({ p: auge, z: kopfVon(f, 0, -.10, 0), f: 40, ich: 1, atem: .006, weich: 3 });
    lauf(e, -.52, .30, .95, () => { dreh(e, .25, 2.5); kamera({ p: auge, z: () => [-.62, 1.16, .36], f: 48, ich: 1, atem: .008, weich: 2 }); A.halten('Mira festhalten', () => { A.tat(); greifen(); }, null); });
  }
  function greifen() {
    const e = M().mira, f = e.fig, h = P.fig; dreh(e, .10, 3); // Wo er zugreift: mitten auf ihrem Unterarm, gemessen an ihren eigenen Knochen
    const arm = () => { const a = teil(f, 6), b = teil(f, 7); return a.map((q, i) => lerp(q, b[i], .62)); };
    f.hin = { R: { o: () => { const q = v.los || 0; return [-.62 + q * .22, 1.03 + q * .12, .68 - q * .10]; }, fi: [.25, .10, 1], ha: [0, -1, 0], el: [-.3, -1, -.4] } };
    vor(-1.0, 1.75, .30, 2, 2.6); h.haende({ griffL: .10 }); h.hin = { L: { k: 0, o: () => { const a = arm(), q = v.los || 0; return [a[0] - .080 - .10 * q + Math.sin(t * 43) * .0025, a[1] + .062 - .07 * q + Math.sin(t * 57) * .0025, a[2] + .030 + .10 * q]; }, fi: [.90, -.32, -.28], ha: [-.3, -.95, 0], el: [.2, -1, .3] } }; v.griff = 1; K.atem(1); puls(1.2);
    kamera({ p: () => [-1.34, 1.36, .16], z: () => { const a = arm(); return [a[0] + .02, a[1] - .03, a[2] + .03]; }, f: 29, atem: .003 });
    folge([.75, () => { h.haende({ griffL: .85 }); K.zieh?.(P); K.heart(1.2); A.ruettel(.12); e.fig.blick = -.4; }], [1.5, () => K.heart(1)], [1.1, () => szene([ged('Ich halte sie fest.'), ged('Dann geht mein Zeigefinger auf.', () => { h.haende({ griffL: 0, zeigL: .85 }); K.gelenk(P, 2); }), ged('Dann alle anderen.', () => { h.haende({ griffL: 0, zeigL: 0 }); K.gelenk(P, 5); })], () => {
      puls(0); folge([.9, () => { kamera({ p: () => [2.6, 1.36, TUER.z + .8], z: () => [5.2, 1.40, TUER.z + .1], f: 28, atem: .001 }); vor(4.0, 1.9, TUER.z + 1.0, 6, 3.4); }], [.5, () => szene([St('Lassen Sie los, Uhrmacher. Sie zerknittern ihr den Ärmel.')], () => { vor(-1.0, 1.75, .30, 2, 2.6); v.los = .001; kamera({ p: () => [-1.34, 1.36, .16], z: () => [-.74, 1.01, .56], f: 40, atem: .003 }); K.husch(); folge([1.5, () => { h.hin = null; v.griff = 0; h.spiel('sitzen', { neu: 1 }); nimmtLicht(); }]); })]); })]);
  }
  // Sie zündet ihre Kerze an seiner an und drückt seine mit den Fingern aus
  function nimmtLicht() {
    const e = M().mira, f = e.fig; e.x = KX - .05; e.z = KZ - .74; e.ry = .10; f.neig = 0; f.blick = 0; f.spiel('beugen', { neu: 1, ein: .01 }); f.haende({ griffR: .55, griffL: .2 }); vor(0, 1, 0, 0); handkerze(); v.ke.wo = () => [KX - .12, 1.245, KZ - .13]; v.ke.zug = .5; f.hin = { R: { o: [KX - .14, 1.225, KZ - .26], fi: [.1, .02, 1], ha: [0, 1, 0], el: [-.4, -1, 0] } };
    kamera({ p: () => [KX + .62, 1.46, KZ + .52], z: () => [KX - .04, 1.33, KZ - .06], f: 27, atem: .001 }); K.flamme();
    folge([1.5, () => { f.hin.L = { o: () => { const k = glatt(v.zu = Math.min(1, (v.zu || 0) + .02)); return [KX + .10 - .06 * k, 1.56 - .12 * k, KZ - .16 + .04 * k]; }, fi: [-.25, -.75, .6], ha: [-.6, 0, .4], el: [.4, -.7, -.4] }; f.haende({ griffL: .45 }); }], [1.0, () => { K.zisch(P); kerze(0); v.ke.zug = 0; }], [1.0, () => {
      f.los(); f.hin = null; traegt(e); e.x = .85; e.z = -.05; e.ry = Math.PI / 2 + .2; kamera({ p: auge, z: kopfVon(f, 0, -.12, 0), f: 40, ich: 1, atem: .006 }); buehne({ karte: .04, lampe: 0, mond: .2, umgeb: .07 }, 1.2); v.ke.int = 34; lauf(e, 4.55, TUER.z + .42, 1.25, amTuer); }]);
  }
  function amTuer() { const e = M().mira; dreh(e, Math.PI / 2, 2); folge([.5, () => { const f = e.fig; f.hin = null; v.ke.wo = () => [4.62, .02, TUER.z + 1.02]; v.ke.dx = 0; v.ke.dy = .55; v.ke.int = 34; K.clank(TUER); e.x = 4.96; e.z = TUER.z + .52; e.ry = Math.PI / 2; riegel(); }]); }

  // ---------- Bild 7: Sieben Sekunden ----------
  const anRiegel = (o = {}) => { const p = an(1.10, RIEGEL_Y, .12); kamera({ p: () => [p[0] - .30, p[1] + .34, p[2] + .92], z: () => [p[0] - .04, p[1] - .01, p[2] + .04], f: 34, atem: .001, ...o }); };
  const gesichtUnten = (o = {}) => { const f = M().mira.fig; kamera({ p: () => [5.34, 1.60, TUER.z + 1.22], z: kopfVon(f, .03, .0, 0), f: 30, atem: .001, ...o }); };
  function riegel() {
    const e = M().mira, f = e.fig; amRiegel(f); v.zitter = 0; miene(f, { laecheln: .9 }, 2); anRiegel(); v.tick = 0;
    const l = [[.9, () => { v.zitter = .5; }]]; for (let i = 0; i < 7; i++) l.push([i ? 1 : .5, () => { K.tick(); K.tick(); if (i === 1) { v.zitter = 1.4; f.haende({ griffR: 1.1, griffL: 1.1 }); anRiegel({ f: 26, weich: .8 }); } if (i === 3) { miene(f, { laecheln: 0, schreck: .75, lider: 0, kiefer: .12 }, 9); gesichtUnten(); } if (i === 5) anRiegel({ f: 24 }); }]);
    folge(...l, [1.0, () => szene([St('Bitte.', () => { v.zitter = 0; })], () => { miene(f, { laecheln: .85, schreck: 0, lider: .3, kiefer: 0 }, 3); folge([1.0, () => { v.rZ = 1; K.riegel(TUER); }], [1.1, () => { heldLicht(11); aufIhn(); }], [.2, () => szene([du('Mira! Der Riegel!'), Mo('Welcher Riegel?', () => gesichtUnten({ f: 24 }))], oeffnen)]); })]);
  }

  // ---------- Bild 8: Sie macht auf ----------
  function oeffnen() {
    const e = M().mira, f = e.fig, d = v.d; for (const q of N.n.nachtM) q.visible = true; for (const q of v.spalt.m) q.visible = false; f.haende({ griffR: .9, griffL: 0 }); f.hin = { R: { o: () => { const p = an(1.17, 1.16, .16); return p; }, fi: [.6, -.7, 0], ha: [-.5, -.6, 0], el: [-.4, -.8, .4] } }; v.zieht = 1; K.creak(TUER);
    kamera({ p: () => [2.55, 1.50, TUER.z + .95], z: () => [5.2, 1.26, TUER.z + .06], f: 36, atem: .002, weich: 1 }); buehne({ karte: .05, lampe: 0, mond: .3, umgeb: .09 }, 1);
    folge([.5, () => { if (d) { d.tempo = .30; d.zwang = 1; } K.door(TUER); K.stille(1); v.still = 0; }], [1.5, () => K.knarren(TUER)], [2.2, () => { v.zieht = 0; frei(f); f.haende({ griffR: 0 }); lauf(e, 5.02, TUER.z + .02, .7, () => dreh(e, Math.PI / 2, 2)); kamera({ p: () => [3.62, 1.54, TUER.z + .62], z: () => [5.42, 1.42, TUER.z + .02], f: 34, atem: .002, weich: 1.5 }); }], [2.3, () => szene([Mo('Da ist niemand.', () => miene(f, { laecheln: .2, lider: 0 }, 2))], () => { K.stille(0); f.spiel('beugen', { neu: 1, ein: 1.4 }); folge([2.2, erDa]); })]);
  }
  function erDa() {
    const m = M(), e = m.mira, f = m.fremd = fig('fremder', 5, 2, { ry: -Math.PI / 2, geist: 1, gleitet: 1 }), g = f.fig; f.x = 5.98; f.z = TUER.z + .02; f.blick = null; g.g.scale.setScalar(1.10); haende(g, { naegel: 1.1 }); miene(g, { lider: 1, laecheln: 0 }, 30); g.g.updateMatrixWorld(true); kaltesLicht(16); blitz(1.6); e.fig.los('beugen'); K.stich(.35);
    folge([1.3, () => { kamera({ p: () => [4.90, 1.36, TUER.z + .20], z: kopfVon(g, 0, .02, 0), f: 34, atem: .001 }); e.x = 4.86; e.z = TUER.z - .42; vor(5.05, 1.0, TUER.z + .55, 3.2, 2.4); }], [.7, () => { g.spiel('hereinschauen', { neu: 1 }); K.knarren(f); }], [1.7, () => miene(g, { laecheln: 1.35 }, 1.6)], [1.5, () => { miene(g, { lider: 0 }, 5); K.heart(1.2); }], [.5, () => { blitz(1); K.donner(1); K.stille(1); }], [1.5, schwelle]);
  }

  // ---------- Bild 9: An der Schwelle ----------
  function schwelle() {
    const m = M(), e = m.mira, f = m.fremd, g = f.fig, zwei = (o = {}) => () => kamera({ p: () => [4.20, 1.50, TUER.z + 1.22], z: () => [5.42, 1.40, TUER.z], f: 33, atem: .002, ...o }); g.los(); g.g.scale.setScalar(1.04); f.x = 5.86; e.x = 4.98; e.z = TUER.z + .06; e.ry = Math.PI / 2; miene(e.fig, { laecheln: .6 }, 1); miene(g, { laecheln: .7 }, 2); vor(4.75, 1.75, TUER.z + 1.1, 4.5, 3); zwei()();
    const sein = (q = 24) => () => kamera({ p: () => [4.92, 1.56, TUER.z + .52], z: kopfVon(g, 0, 0, 0), f: q, atem: .002 }), ihr = () => kamera({ p: () => [5.62, 1.55, TUER.z + .62], z: kopfVon(e.fig), f: 26, atem: .002 });
    folge([1.7, () => szene([Fo('Da ist ja doch Licht. Und was für eines.', sein()), Mo('Sie sind ja gar nicht nass.', ihr), Fo('Der Regen ist höflich zu mir. Das sind die meisten.', sein(21))], () => {
      zwei({ f: 28 })(); const b = band(), hand = q => ({ o: () => [lerp(5.72, 5.605, glatt(v.hv || 0)), 1.20 + .02 * Math.sin(t * 1.2), TUER.z + .16], fi: [-1, .10, 0], ha: [0, -1, 0], el: [.5, -.8, .3], ...q }); g.hin = { R: hand() }; g.haende({ griffR: .55 }); v.hv = 0; v.bandAn = () => { const [x, y, z] = g.hin.R.o(); b.position.set(x - .085, y - .012, z); };
      folge([.9, () => szene([Fo('Das haben Sie neulich Nacht verloren. Draußen.', () => kamera({ p: () => [5.02, 1.36, TUER.z + .82], z: () => [5.52, 1.15, TUER.z + .12], f: 32, atem: .001 })), Mo('Nachts war ich nicht draußen.', ihr), Fo('Nein. Natürlich nicht.', sein(20))], () => {
        // Seine Finger stoßen an etwas, das man nicht sieht. Nichts erklären
        kamera({ p: () => [5.12, 1.30, TUER.z + .66], z: () => [5.50, 1.17, TUER.z + .14], f: 28, atem: 0 }); v.hvZ = 1; folge([.75, () => { K.scheibe(1, TUER); K.phon(311, 1.2, .05); g.haende({ griffR: .95 }); }], [1.1, () => { v.hvZ = .55; g.haende({ griffR: .55 }); }], [.9, () => { v.greift = 0; e.fig.haende({ griffR: .15 }); e.fig.hin = { R: { o: () => [lerp(5.18, 5.47, glatt(v.greift = Math.min(1, (v.greift || 0) + .012))), 1.09, TUER.z + .15], fi: [1, .06, 0], ha: [0, 1, 0], el: [-.5, -.8, .4] } }; }],
          [2.3, () => { miene(g, { laecheln: .1 }, 3); sein(17)(); g.kopfX = 1; K.heart(1.1); }], [1.7, () => { kamera({ p: () => [5.12, 1.30, TUER.z + .66], z: () => [5.50, 1.13, TUER.z + .14], f: 28, atem: 0 }); v.bandAn = () => b.position.set(5.575, 1.122, TUER.z + .15); }], [1.1, () => { v.hvZ = 0; }], [.8, () => { e.fig.hin = null; b.visible = false; v.bandAn = null; g.hin = null; miene(g, { laecheln: .8 }, 2); darfIch(); }]); })]); })]);
  }

  // ---------- Bild 10: Darf ich eintreten? ----------
  function darfIch() {
    const m = M(), e = m.mira, f = m.fremd, g = f.fig, h = P.fig; e.x = 4.55; e.z = TUER.z + .92; dreh(e, -1.9, 9); v.ke.wo = () => [4.55, .02, TUER.z + .25]; vor(4.9, 1.62, TUER.z + .30, 5, 2.4); kaltesLicht(20); f.x = 5.80; g.blick = .42; const durch = (q = 15) => () => kamera({ p: auge, z: () => { const k = teil(g, 4); return [k[0], k[1] - .06, k[2]]; }, f: q, ich: 1, atem: .003, weich: 1.6 }), ich_ = (q = 22) => aufIhn({ p: () => [TX + .20, 1.34, TZ - .30], z: () => teil(h, 4, 0, -.05, 0), f: q });
    heldLicht(13);
    const eins = () => { ich_(); miene(h, { kiefer: .45 }, 7); K.hauch(P); folge([1.3, () => miene(h, { kiefer: .1 }, 5)], [.6, () => A.tat('„Nein!“', zwei)]); };
    const zwei = () => { ich_(18); miene(h, { kiefer: .6, zorn: .8, schreck: .6 }, 9); A.zustand('adern', .5, 3); K.heart(1.3); K.hauch(P); A.weh(.25); folge([1.2, () => { durch(9)(); g.neig = .7; miene(g, { laecheln: 1.2 }, 1.5); }], [1.7, () => A.tat('„NEIN!“', drei, 'rot')]); };
    // Beim dritten Mal schließt sich der Mund von allein, und der Kopf nickt
    const drei = () => { ich_(20); miene(h, { kiefer: .75, zorn: 1, schreck: .8 }, 12); A.weh(.45); K.heart(1.4); folge([.8, () => { miene(h, { kiefer: 0, zorn: 0, schreck: .5 }, 5); A.zustand('adern', 0, 2); K.stille(0); }], [.9, () => { h.spiel('nickt', { neu: 1 }); K.gelenk(P, 2); }], [2.3, () => szene([ged('Ich habe genickt. Das war ich nicht.', () => { g.neig = 0; }), Fo('Sehen Sie. Er hat nichts dagegen.', durch(9)), Mo('Kommen Sie herein.', () => kamera({ p: () => [4.05, 1.50, TUER.z + .2], z: kopfVon(e.fig), f: 26, atem: .002 }))], herein)]); };
    durch(18)(); folge([.5, durch(10)], [1.6, () => szene([Fo('Darf ich eintreten?')], () => A.tat('„Nein.“', eins))]);
  }

  // ---------- Bild 11: Er kommt herein ----------
  function herein() {
    const m = M(), e = m.mira, f = m.fremd, g = f.fig, d = v.d; f.z = TUER.z; g.blick = 0; e.x = 4.30; e.z = TUER.z - .40; e.ry = .9; g.g.scale.setScalar(1); v.tick = .5; v.ke.wo = () => [4.62, .02, TUER.z - .62]; kamera({ p: () => [4.48, .15, TUER.z + .72], z: () => [5.48, .12, TUER.z + .02], f: 36, atem: 0 });
    folge([1.6, () => { lauf(f, 3.75, TUER.z + .25, .75, () => { dreh(f, -Math.PI / 2 + .3, 2); }); v.drin = 1; }], [2.6, () => szene([Fo('Danke, Mira.', () => { vor(3.0, 1.5, TUER.z + 1.0, 7, 2.6); kamera({ p: () => [2.55, 1.58, TUER.z + .72], z: kopfVon(g), f: 25, atem: .003 }); }), Fo('Schließen Sie bitte ab. Man weiß nie, wer noch kommt.')], () => {
      e.x = 4.92; e.z = TUER.z + .10; e.ry = Math.PI / 2; vor(4.3, 1.8, TUER.z + 1.2, 3.5, 3); kaltesLicht(0); kamera({ p: () => [3.35, 1.52, TUER.z + 1.25], z: () => [5.3, 1.32, TUER.z], f: 34, atem: .001 }); f.x = 2.9; f.z = .55; f.ry = -Math.PI / 2; if (d) { d.tempoZu = .75; d.zwang = 0; } K.door(TUER);
      folge([1.45, () => { for (const q of N.n.nachtM) q.visible = false; K.thud(TUER); A.ruettel(.15); e.x = 4.96; e.z = TUER.z + .52; amRiegel(e.fig); anRiegel(); }], [1.0, () => { v.rZ = 0; K.riegel(TUER); }], [1.3, () => { e.fig.hin = null; e.fig.haende({ griffR: 0, griffL: 0 }); szene([Fo('Und jetzt stellen Sie sich hinter ihn. Dann ist er nicht so allein.', () => { f.x = 3.9; f.z = TUER.z + .35; f.ry = -Math.PI / 2 + .3; vor(3.1, 1.5, TUER.z + 1.0, 6, 2.6); kamera({ p: () => [2.65, 1.60, TUER.z + .75], z: kopfVon(g), f: 22, atem: .003 }); })], augenAuf); }]); })]);
  }
  // Mit jedem Lidschlag steht er näher. Wer den Knopf hält, hält ihn auf. Nur nicht für immer
  const NAH = [[4.35, TUER.z + .15], [2.55, -.25], [-.10, 2.04]];
  function augenAuf() {
    const m = M(), e = m.mira, f = m.fremd ||= fig('fremder', 5, 2, { ry: -Math.PI / 2, geist: 1, gleitet: 1 }), g = f.fig; if (!v.ke) handkerze(); kerze(0); e.x = 2.4; e.z = 2.35; e.ry = -Math.PI / 2; lauf(e, -2.75, 2.15, 1.5, () => dreh(e, Math.PI / 2, 2)); K.hum(e); [f.x, f.z] = NAH[0]; f.ziel = null; f.ry = Math.atan2(auge()[0] - f.x, auge()[2] - f.z); g.spiel('hypnose', { neu: 1 }); miene(g, { laecheln: .9, lider: 0 }, 5); v.ke.wo = () => [4.75, .02, TUER.z + .55]; vor(0, 0, 0, 0); kaltesLicht(0); heldLicht(0);
    v.aug = { i: 0, b: 0, an: 0, seit: 0 }; const sicht = () => kamera({ p: auge, z: () => teil(g, 4, 0, v.aug?.i === 2 ? .0 : -.12, 0), f: v.aug?.i === 2 ? 40 : 30, ich: 1, atem: .006 }); v.aug.sicht = sicht; augenLicht(); sicht(); spaeter(.8, () => { if (!v.aug) return; v.aug.los = 1; A.halten('Augen offen halten', () => { if (v.aug) v.aug.an = 1; }, () => { if (v.aug) v.aug.an = 0; }); });
  }
  const augenLicht = () => { const i = v.aug?.i ?? 0, [x, z] = NAH[i]; i === 2 ? vor(-.55, 1.15, 1.35, 3, 2) : vor(x - .8, 1.35, z + .75, [5, 5][i], 2.4); };
  function augenSchritt(dt) {
    const a = v.aug, m = M(); if (!a?.los || a.zu) return; a.seit += dt; a.b += dt / (a.an ? [4.2, 3.4, 2.6][a.i] : 1.9); A.zustand('doppel', Math.max(0, a.b - .3) * .8, 6); if (a.an && (a.h = (a.h || 0) - dt) < 0) { a.h = 1.0 - a.b * .4; K.heart(.5 + a.b * .6); } if (a.b < 1) return;
    a.zu = 1; A.lid(1, 13); spaeter(.20, () => {
      A.zustand('doppel', 0, 9, 1); a.i++; if (a.i > 2) { v.aug = null; A.tat(); K.stille(0); tisch(); return; } const f = m.fremd; [f.x, f.z] = NAH[a.i]; f.ry = Math.atan2(auge()[0] - f.x, auge()[2] - f.z); f.fig.anim(0, 0, t); if (a.i === 2) { f.fig.spiel('hereinschauen', { neu: 1, ein: .01 }); f.hoehe = -.10; miene(f.fig, { laecheln: 1.5 }, 30); K.stich(.8); A.kick?.(.6); } else K.gelenk(f, 6); augenLicht(); a.sicht(); A.lid(0, 11); a.b = 0; spaeter(.3, () => { a.zu = 0; }); if (a.i === 1) spaeter(.4, () => denkt('Er kommt, wenn ich blinzle.', 1.8)); });
  }

  // ---------- Bild 12: Am Tisch ----------
  const gegenueber = (o = {}) => () => kamera({ p: auge, z: () => [TX + 1.14, 1.20, TZ + .10], f: 36, ich: 1, atem: .004, ...o });
  function tisch() {
    const m = M(), f = m.fremd, g = f.fig, e = m.mira; A.lid(1, 9); folge([.6, () => {
      v.ke.wo = () => [0, -5, 0]; v.ke.int = 0; vor(0, 0, 0, 0); f.ziel = null; g.los(); g.neig = 0; g.g.scale.setScalar(1); f.x = TX + 1.14; f.z = TZ; f.ry = -Math.PI / 2; f.hoehe = -.02; g.spiel('sitzen', { neu: 1 }); haende(g, { naegel: 1.1 }); miene(g, { laecheln: .35, lider: .1 }, 9); e.ziel = null; e.da = null; e.x = -2.75; e.z = 2.15; e.ry = Math.PI / 2; miene(e.fig, { laecheln: .25 }, 4); v.dreh = null; kerze(1); buehne({ karte: .05, lampe: 0, mond: .2, umgeb: .12 }, 9, 1);
      const q = N.n.spiegel = spiegel(2.75, 1.32, TZ + .30, -Math.PI / 2, 1.34, 1.62), z = N.n.magd = W.neu('magd'); q.weg = [g, e.fig]; q.da = [z]; z.g.position.set(e.x, 0, e.z); z.g.rotation.y = Math.PI / 2; z.spiel('hypnose', { neu: 1 }); z.g.visible = false; haube(z); N.n.muell.push(() => z.weg()); P.fig.blick = 0; haende(P.fig, { detail: .9 }); haende(e.fig, { detail: .9 }); miene(P.fig, { schreck: .35, kiefer: 0, zorn: 0 }, 4); A.lid(0, 5); gegenueber()(); }],
      [1.3, () => szene([Fo('Sie hat wieder nichts gegessen.', () => { g.haende({ griffR: .1 }); g.hin = { R: { o: [TX + .74, 1.075, TZ - .06], fi: [-.95, -.18, .20], ha: [0, -1, 0], el: [.4, -.7, -.5] } }; kamera({ p: () => [TX + .30, 1.34, TZ + .58], z: () => [TX + .68, 1.03, TZ - .02], f: 34, atem: .001 }); }), Fo('Sieben Jahre. Und Sie haben nie gefragt.', () => { gegenueber({ f: 27 })(); }), ged('Was will er?', () => { g.hin = null; aufIhnGast(); }), Fo('Gesellschaft.', gegenueber({ f: 22 })), Fo('Sie bauen Uhren. Dann verstehen Sie etwas vom Warten.', gegenueber({ f: 30 })), Fo('Elf Töne, und dann bleibt sie stehen. Das kenne ich.', () => K.spieluhr(null, 4))], () => {
        K.stille(0); kamera({ p: auge, z: () => [2.75, 1.30, TZ + .42], f: 26, ich: 1, atem: .004, weich: 1.1 }); spaeter(3.2, () => szene([ged('Der Spiegel. Sie hängt ihn immer zu. Wegen der Motten.', () => G.hinweis('spiegel', 1)), ged('Ich sitze darin allein am Tisch.', () => K.heart(1)), ged('Und hinter mir steht eine Magd in Schwarz.')], leererStuhl)); })]);
  }
  const aufIhnGast = () => kamera({ p: () => [TX + .55, 1.40, TZ - .42], z: () => [P.x, 1.17, TZ - .02], f: 26, atem: .004 });

  // ---------- Bild 13: Der leere Stuhl ----------
  function leererStuhl() {
    const ort = [TX - .74, .985, TZ - .30];   // Hier liegt seine Hand auf dem Tisch, und ihre darauf
    const m = M(), f = m.fremd, e = m.mira; vor(e.x + .9, 1.75, e.z - .7, 2.2, 2.4); kamera({ p: () => [e.x + .95, 1.50, e.z - .22], z: () => [e.x, 1.47, e.z], f: 24, atem: .002 }); K.leier(null, 11, .7, 0);
    folge([3.4, () => { K.stille(0); f.fig.g.visible = false; f.x = -9; f.hoehe = -20; vor(0, 0, 0, 0); gegenueber({ f: 34 })(); K.knarren(P); }], [2.2, () => { K.ohr(-1, 1); }], [1.5, () => szene([Fo('Kommen Sie, Mira. Halten Sie ihm die Hand. Er fürchtet sich.', () => K.whisper(P))], () => {
      const z = N.n.magd, h = P.fig; A.lid(1, 9); folge([.3, () => {
        e.x = TX - .84; e.z = TZ - .72; e.ry = -.22; e.hoehe = .04; e.fig.spiel('sitzen', { neu: 1, ein: .01 }); miene(e.fig, { laecheln: .7, lider: .15 }, 9); z.g.position.set(e.x, 0, e.z); z.g.rotation.y = e.ry; z.spiel('sitzen', { neu: 1, ein: .01 }); h.haende({ griffL: .25 }); h.hin = { L: { o: [ort[0] - .06, ort[1], ort[2] + .10], fi: [.80, -.05, -.60], ha: [0, -1, 0], el: [.2, -.8, -.3] } }; const st = () => Math.sin(t * 2.2) * .022; const hin = { R: { o: () => [ort[0] - .05 + st(), ort[1] + .05, ort[2] - .03], fi: [-.10, -.14, 1], ha: [0, -1, 0], el: [-.5, -.6, -.3] } }; e.fig.haende({ griffR: .3 }); e.fig.hin = hin; z.hin = hin;
        vor(TX - .1, 1.6, TZ - .75, 3.2, 2.2); kamera({ p: () => [TX + .42, 1.40, TZ - .62], z: () => [TX - .92, 1.12, TZ - .38], f: 38, b: 1.15, atem: .002 }); A.lid(0, 5); }],
        [1.3, () => szene([Mo('Es ist gleich vorbei. Schlaf.', () => kamera({ p: auge, z: kopfVon(e.fig, 0, -.02, 0), f: 40, ich: 1, atem: .003 })), Fo('Schlafen Sie, Uhrmacher. Morgen ist alles wie immer.', () => { K.whisper(P); N.n.kopf = -.55; gegenueber({ f: 34 })(); }), Fo('Nur ohne sie.')], () => {
          // Im Spiegel neigt sich der eigene Kopf, von niemandem gehalten. Dann neigt sich die Flamme
          kamera({ p: auge, z: () => [2.75, 1.40, TZ + .42], f: 21, ich: 1, atem: .002, weich: 1.6 }); N.n.kopf = -1.5; K.ohr(-1, 1); puls(.9);
          folge([1.9, () => { kamera({ p: () => [KX + .10, 1.40, KZ + 1.30], z: () => [KX - (hoch() ? 0 : .08), 1.17, KZ], f: 17, atem: 0 }); }], [.7, () => { N.n.neig = 1; K.hauch(P); }], [1.0, () => { K.schluck(); A.weh(.35); }], [.7, () => { kamera({ p: () => [ort[0] + .42, 1.24, ort[2] + .10], z: () => [ort[0], ort[1] + .02, ort[2]], f: 28, atem: 0 }); }], [.9, () => { K.schluck(); }], [.8, () => { N.n.aus = 1; K.bite(); }], [.5, () => { A.lid(1, 9); A.finsterJetzt(1); puls(0); K.bell(1); }], [1.8, leer]); })]); }) ]);
  }

  // ---------- Bild 14: Ihr Platz ist leer ----------
  function leer() {
    const m = M(), q = S().f; for (const f of [P.fig]) { f.hin = null; f.blick = 0; f.haende?.({ griffR: 0, griffL: 0, zeigR: 0, zeigL: 0 }); W.sk.miene(f, { schreck: 0, kiefer: 0, zorn: 0 }); } A.zustand('adern', 0, 9, 1); A.zustand('doppel', 0, 9, 1); weg(m.fremd); weg(m.mira); m.fremd = m.mira = null; q.leer = 1; q.lat = 1; q.band = 1; auf(3, 2); raum([2, 2, 1.2]); hocker(); sitzP(); for (const e of [...O().npcs]) weg(e); nachtTuer(); v = { gr: O().gr, r: 1 }; const d = v.d = m.auf = O().tu.find(z => z.c === 'Е'); if (d) { d.sinn = .86; d.zwang = 1; d.auf = .97; } riegelBauen(); spuren(); const b = band(); b.position.set(TX + .46, 1.062, TZ + .02); b.rotation.set(-Math.PI / 2 + .06, 0, .7); buehne({ karte: .10, lampe: .12, mond: .55, umgeb: .3 }, 9, 1); kerze(0); N.n.kopf = 0; P.fig.neig = 0; K.stille(1); A.finsterJetzt(0); A.schwarz(0);
    vor(TX + .3, 1.9, TZ - .5, 0); { const l = O().lampe(3.9, 1.7, TUER.z + .5, 0x9dbbe6, 8, 6); l.wichtig = 9; } kamera({ p: auge, z: () => [4.8, 1.02, TUER.z + .3], f: 46, ich: 1, atem: .012 }); A.lid(1, 9, 1);
    folge([.3, () => { A.lid(.12, .8); blitz(1); }], [1.5, () => { K.donner(.8); denkt('Ihr Platz ist kalt. Die Tür steht offen.', 2.4); }], [2.3, () => { A.lid(0, 3); vor(TX + .1, 1.75, TZ + .5, 2.2, 2); kamera({ p: () => [TX + .22, 1.42, TZ + .34], z: () => [TX + .70, 1.02, TZ - .02], f: 34, atem: .003 }); }], [1.8, () => { kamera({ p: () => [2.3, .75, TZ + .15], z: () => [4.7, .10, TUER.z + .25], f: 40, atem: .003 }); denkt('Nasse Füße. Nur ihre.', 1.8); }],
      [1.6, () => A.tat('Ihr nach!', () => { P.fig.los(); P.py = 0; P.x = TX - 1.2; P.z = TZ - 1.2; P.ry = Math.PI / 2; cv.yaw = -Math.PI / 2 + .2; kamera(); G.fest = false; /* Die Tür bleibt offen und ist das Hellste im Raum: Dort geht es hinaus */ { const l = O().lampe(TUER.x - .5, 1.75, TUER.z, 0x9dbbe6, 11, 7); l.wichtig = 9; } buehne({ karte: .95, lampe: .7, mond: 1, umgeb: 1.6 }, 1.4); K.clank(); A.lichtNeu(); v.band.visible = false; denkt('Der Hals pocht. Es regnet auf den Boden.', 2.6); A.speichern(); A.sag(touch() ? 'Links ziehen, um zu gehen. Weit ziehen, um zu rennen.' : 'WASD gehen, E handeln, Leertaste schlagen, Umschalt ausweichen.', 5); })]);
  }

  // ---------- Jeder Augenblick ----------
  function schritt(dt, zeit) {
    t = zeit; if (!v.gr) return; if (v.gr !== O().gr) { v = {}; return; } const m = M(), nah = (a, z, k) => a + (z - a) * Math.min(1, dt * k);
    if (v.spalt) { const u = v.spalt.u; u.t.value += dt; if (v.schuhZ != null) u.schuh.value = Math.min(v.schuhZ, u.schuh.value + dt * .9); }
    if (v.tippT != null && v.tippt) { v.tippT += dt; const q = v.tippT / 1.25, k = q % 1; v.tipp = q < 3 ? Math.exp(-((k - .15) ** 2) / .0030) : 0; }
    if (v.beb > 0 && v.d?.m) { v.beb = Math.max(0, v.beb - dt * 4); const d = v.d.m; d.userData.x0 ??= d.position.x; d.position.x = d.userData.x0 - .016 * v.beb * Math.abs(Math.sin(v.beb * 21)); }
    if (v.hopV != null) { v.hop = Math.max(0, (v.hop || 0) + v.hopV * .32 * dt * 1); v.hopV -= dt * 7; if (v.hop <= 0 && v.hopV < 0) { v.hopV = v.hopV < -.55 ? -v.hopV * .45 : null; v.hop = 0; if (v.hopV) K.clank(TUER); } stelleRiegel(); }
    if (v.rZ != null && v.r !== v.rZ) { v.r += Math.sign(v.rZ - v.r) * Math.min(Math.abs(v.rZ - v.r), dt * 1.5); stelleRiegel(); }
    if (v.flack > 0) { v.flack = Math.max(0, v.flack - dt * .9); kerze(1 - .55 * v.flack * Math.abs(Math.sin(v.flack * 19)), { nx: .8 * v.flack }); }
    if (v.tick > 0 && (v.tickT = (v.tickT || 0) - dt) < 0) { v.tickT = 1; K.tick(); }
    if (v.los > 0) v.los = Math.min(1, v.los + dt * 1.1); if (v.griff && P.fig.hin?.L) P.fig.hin.L.k = glatt((v.gk = Math.min(1, (v.gk || 0) + dt * 1.5)));
    if (v.hvZ != null) v.hv = nah(v.hv || 0, v.hvZ, 4); v.bandAn?.(); if (v.band) v.band.rotation.y = Math.sin(t * .9) * .3;
    if (v.dreh) { const { e, ry, tempo } = v.dreh, w = Math.atan2(Math.sin(ry - e.ry), Math.cos(ry - e.ry)), s = Math.min(Math.abs(w), tempo * dt); e.ry += Math.sign(w) * s; if (Math.abs(w) < .01) v.dreh = null; }
    // Sie zieht die Tür mit dem ganzen Körper und geht dabei rückwärts
    if (v.zieht && m.mira && v.d) { const k = glatt(v.d.auf), e = m.mira; e.x = lerp(4.96, 3.92, k); e.z = lerp(TUER.z + .52, TUER.z + .02, k) + .14 * Math.sin(k * 3.1); e.ry = lerp(Math.PI / 2, 2.35, k); if (k > .72 && e.fig.hin) { e.fig.hin = null; } kaltesLicht(16 * k); }
    if (v.drin && m.fremd && m.fremd.x < TUER.x + .05) { v.drin = 0; v.tick = 0; K.stille(0); K.thud(TUER); A.ruettel(.12); }
    if (v.mi) for (const [f, q] of v.mi) { if (!f.modell) { v.mi.delete(f); continue; } for (const k in q.z) q.ist[k] += (q.z[k] - q.ist[k]) * Math.min(1, dt * q.tempo * 2.5); W.sk.miene(f, q.ist); }
    if (v.ke) kerzeLauf(v.ke, dt);
    if (v.aug) augenSchritt(dt);
  }
  // Für die Werkbank: Kerze am Boden, Mira am Riegel, damit man mitten in der Szene anfangen kann
  function probe() { const e = M().mira; handkerze(); kerze(0); v.ke.wo = () => [4.62, .02, TUER.z + 1.02]; v.ke.dx = 0; v.ke.dy = .55; v.ke.int = 34; e.x = 4.96; e.z = TUER.z + .52; e.ry = Math.PI / 2; v.r = v.rZ = 1; haende(e.fig, { detail: .9 }); }
  return { spaltAn, riegelAn, kerzeBauen, kerzeLauf, WEG, RIEGEL_Y, probe, klopfen, aufstehen, stimme, schmeicheln, festhalten, riegel, oeffnen, schwelle, darfIch, herein, augenAuf, tisch, leererStuhl, leer, schritt, get v() { return v; } };
};
