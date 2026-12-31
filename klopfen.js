if(window.FIGURFASSUNG!=='?v=39'&&location.search!=='?neu=39')location.replace(location.pathname+'?neu=39');
// Die Schwelle: der erste Besuch, von seiner Hand am Holz bis zum leeren Platz am Tisch. Drehbuch: PROMPT-SZENEN.md, Kapitel 6.
// Eine Frage: Lässt sie ihn herein? Ein Bild, das bleibt: Der Nebel steht in der offenen Tür wie hinter Glas und fällt ins Haus, als sie ihn bittet.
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
  // Beide Hände am Riegel. v.d.aus: nach draußen, wenn die Tür nicht nach Osten geht
  const amRiegel = (f, { y: hy = .05, z: hz = .165 } = {}) => { const [ox, oz] = v.d.aus || [1, 0], w3 = (a, y, l) => [ox * a - oz * l, y, oz * a + ox * l], z = (q, dy = 0) => () => { const p = an(q - WEG * glatt(v.r || 0), RIEGEL_Y + dy, hz); const w = (v.zitter || 0) * .004; return [p[0] + Math.sin(t * 47 + q * 9) * w, p[1] + hy + Math.sin(t * 61 + q) * w, p[2]]; }; f.hin = { R: { o: z(1.22), fi: w3(.86, -.42, -.10), ha: w3(-.42, -.86, 0), el: w3(-.4, -.8, .5) }, L: { o: z(.98), fi: w3(.86, -.42, .10), ha: w3(-.42, -.86, 0), el: w3(-.4, -.8, -.5) } }; haende(f, { detail: .9 }); f.haende({ griffR: .95, griffL: .95 }); };
  // Die Kerze in Miras rechter Hand, vor der Brust
  const traegt = e => { const f = e.fig; haende(f, { detail: .9 }); f.haende({ griffR: .55 }); const o = (s, vorn, y) => () => { const c = Math.cos(e.ry), q = Math.sin(e.ry); return [e.x + q * vorn - c * s, y, e.z + c * vorn + q * s]; }; f.hin = { R: { o: o(.10, .34, 1.08), get fi() { return [Math.sin(e.ry), .05, Math.cos(e.ry)]; }, ha: [0, 1, 0], el: [0, -1, 0] } }; v.ke.wo = () => { const p = o(.08, .44, 1.115)(); return p; }; };

  // ---------- Nebel ----------
  // Er steht in der offenen Tür wie hinter Glas, bis jemand den Gast hereinbittet. Vier Schichten: hinten der Schein, zwei um ihn herum, vorn die Luft in der Tür
  const RAUSCH = `float h1(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
float rn(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float wolke(vec2 v){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*rn(v);v=v*2.03+vec2(3.1,1.7);a*=.5;}return s/.94;}`;
  // dicht: wie viel, glut: Ort und Stärke des Scheins dahinter, hand: Ort und Stärke der flachen Stelle, fall: 0 steht, 1 ist hereingefallen
  const NEBEL = /* glsl */`varying vec2 p;uniform float t,dicht,fall,wand,blitz,skala;uniform vec3 farbe,glut,hand;${RAUSCH}
void main(){vec2 q=p*skala;q.y+=fall*fall*3.2;q+=vec2(t*.055,-t*.03);float w=wolke(q+1.3*wolke(q*.7+vec2(-t*.05,t*.06)));
 float d=smoothstep(.26,.72,w+.20*smoothstep(1.6,.0,p.y));d=mix(d,.60+.40*d,wand);
 vec2 e=(p-glut.xy)*vec2(1.05,.70);float g=exp(-dot(e,e)*1.7)*glut.z;vec3 c=farbe*(.30+1.15*w)+vec3(.44,.56,.70)*(g*(.50+.70*w)+blitz*(.35+.9*w));
 float al=d*dicht*(1.+.4*blitz);
 if(hand.z>0.){vec2 h=(p-hand.xy)/vec2(.095,.130);float r=length(h)+(rn(p*30.)-.5)*.26,ri=exp(-(r-1.18)*(r-1.18)*26.)*hand.z;al=mix(al,al*.10,smoothstep(1.08,.72,r)*hand.z);al=max(al,ri*.42);c+=vec3(.16,.21,.27)*ri*(.35+.6*w);}
 al*=1.-smoothstep(.10,1.,fall);gl_FragColor=vec4(c,clamp(al,0.,.975));}`;
  // q: eine Haustür mit der Richtung nach draußen (anTuer), aussen: so weit vor der Tür
  function schicht(q, aussen, b, o, h = 3.2) {
    const u = { t: { value: Math.random() * 40 }, dicht: { value: 0 }, fall: { value: 0 }, wand: { value: 0 }, blitz: { value: 0 }, skala: { value: 1.6 }, farbe: { value: new THREE.Vector3(.075, .100, .130) }, glut: { value: new THREE.Vector3(0, 1.72, 0) }, hand: { value: new THREE.Vector3(0, 1.3, 0) } }; for (const k in o) u[k].value = o[k];
    const g = new THREE.PlaneGeometry(b, h); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'nebel', uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NEBEL })); m.material.userData.t = 1; m.position.set(aussen, .02, 0); m.rotation.y = -Math.PI / 2; m.renderOrder = 3.5 - aussen; m.visible = false; anTuer(q).add(m); return { m, u };
  }
  // Was über die Schwelle fällt: Schwaden, die an der Tür oben anfangen, zu Boden sinken und ins Zimmer laufen. Rechnet allein die Grafikkarte
  function schwaden(q = TUER, N_ = 30) {
    const g = new THREE.BufferGeometry(), p = [], s = [], ix = []; for (let i = 0; i < N_; i++) { const a = [Math.random(), i / N_, Math.random(), Math.random()]; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, 0); s.push(...a); } const k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('saat', new THREE.Float32BufferAttribute(s, 4)); g.setIndex(ix); const u = { T: { value: 0 }, t: { value: 0 } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'schwaden', uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 saat;uniform float T;varying vec2 q;varying float al,y0;varying vec2 sa;void main(){q=position.xy;sa=saat.xz*17.;float alt=T-saat.y*1.5,e=1.-exp(-max(alt,0.)*(.75+.5*saat.x)),gr=mix(.26,.95,1.-exp(-max(alt,0.)*.8))*(.75+.5*saat.w);vec3 o=vec3(-.05-e*(1.0+4.1*saat.z),.10+.16*saat.w+(.3+1.5*saat.x)*exp(-max(alt,0.)*2.1),(saat.w-.5)*.9+(saat.x-.5)*3.4*e);al=smoothstep(0.,.35,alt)*exp(-max(alt-1.2,0.)*.17);vec4 k=modelViewMatrix*vec4(o,1.);k.xy+=q*gr*vec2(1.45,.50);al*=smoothstep(.7,2.1,-k.z);y0=o.y+q.y*gr*.50;gl_Position=projectionMatrix*k;}`,
      fragmentShader: `varying vec2 q;varying float al,y0;varying vec2 sa;uniform float t;${RAUSCH}void main(){float r=dot(q,q);if(r>1.||al<.004)discard;float w=wolke(q*1.5+sa+vec2(t*.10,-t*.06));float a=(1.-r)*(1.-r)*smoothstep(.24,.78,w)*al*.30*smoothstep(-.02,.14,y0);gl_FragColor=vec4(vec3(.21,.26,.33)*(.55+.8*w),a);}` })); m.material.userData.t = 1; m.frustumCulled = false; m.renderOrder = 9; anTuer(q).add(m); return { m, u, schritt(dt) { u.T.value += dt; u.t.value += dt; } };
  }
  function nebelBauen() { const fern = [.050, .070, .095], V = a => new THREE.Vector3(...a); v.neb = { hinten: schicht(TUER, 1.30, 4.4, { skala: 1.1, farbe: V(fern) }), um: schicht(TUER, .88, 3.0, { skala: 1.5 }), davor: schicht(TUER, .22, 2.0, { skala: 1.9 }), tuer: schicht(TUER, .02, 1.52, { skala: 2.3, wand: 1, farbe: V([.085, .108, .135]) }) }; }
  // Dieselbe Wand vor einer anderen Haustür (geschichte.js: das eigene Haus). hand: der Punkt, an dem jemand drückt, oder nichts. fall: Jemand hat ihn hereingebeten
  function wand(q, { aussen = .10, b = 1.32, h = 2.2, zu = .8 } = {}) {
    const s = schicht(q, aussen, b, { skala: 2.3, wand: 1, farbe: new THREE.Vector3(.085, .108, .135) }, h), u = s.u, w = { hand: null, fall: 0, zu, sch: null, weg() { for (const m of [s.m, w.sch?.m]) if (m) { const g = m.parent; g?.parent?.remove(g); m.geometry.dispose(); m.material.dispose(); } }, bitte() { w.fall = .001; w.sch = schwaden(q); }, schritt(dt) { const n = (o, k, z, t) => { o[k] += (z - o[k]) * Math.min(1, dt * t); }; u.t.value += dt; n(u.dicht, 'value', w.zu, 1.6); n(u.hand.value, 'z', w.hand ? 1 : 0, 3); const p = w.hand?.(); if (p) { u.hand.value.x = (p[2] - q.z) * q.dx - (p[0] - q.x) * q.dz; u.hand.value.y = p[1] + .06; } if (w.fall) { w.fall = Math.min(1, w.fall + dt * .55); u.fall.value = w.fall; w.sch.schritt(dt); } } }; s.m.visible = true; return w;
  }
  const nebelZeigen = q => { for (const k in v.neb) v.neb[k].m.visible = !!q; };
  // Werte weich dorthin führen: nach('name', Uniform, Feld, Ziel, Tempo)
  const nach = (n, o, k, z, tempo = 2) => { (v.nach ||= {})[n] = { o, k, z, tempo }; };
  const dicht = (o, tempo) => { for (const k in o) nach('d' + k, v.neb[k].u.dicht, 'value', o[k], tempo); }, schein = (z, tempo) => nach('g', v.neb.hinten.u.glut.value, 'z', z, tempo);
  const schwarz = (g, z, tempo) => { const u = g.modell?.uni.hSchwarz; if (u) nach('sw', u, 'value', z, tempo); }, wetterleuchten = q => { v.wl = q; A.blitz(q * .22); };

  // ---------- 1 und 2: Draußen. Seine Hand ----------
  // Dieselbe Hand, die im Vorspann vor dem Glas angehalten hat
  function klopfen() {
    const m = M(), e = m.mira; v = { gr: O().gr, r: 0, d: m.auf ||= O().tu.find(q => q.c === 'Е'), tick: 0 }; S().f.arm = 0; puls(0); if (v.d) { v.d.sinn = .86; v.d.zwang = 0; v.d.auf = 0; } riegelBauen(); nachtTuer(); nebelBauen(); haende(e.fig, { detail: .9 }); haende(P.fig, { detail: .9 }); e.ziel = null; e.blick = null; e.geist = 1; e.x = 4.4; e.z = TUER.z + .5; e.ry = Math.PI / 2;
    const f = gast(), g = f.fig; f.x = 6.42; f.z = TUER.z + .16; v.h = { y: 1.06, zy: 1.50, ab: .07, t: 9, offen: 0 }; g.haende({ griffR: .35 }); g.hin = { R: { o: () => [5.70 + v.h.ab + schwung(v.h.t), v.h.y, TUER.z - .04], get fi() { const k = glatt(v.h.offen); return [lerp(-.90, -.16, k), lerp(.34, .98, k), .05]; }, get ha() { const k = glatt(v.h.offen); return [lerp(-.34, -1, k), lerp(-.92, -.1, k), 0]; }, el: [.5, -.8, -.45] } };
    // Ein Schleier Regen zwischen Kamera und Hand, das Licht kommt kalt von der Seite
    const re = N.n.nachtM?.[1]; if (re) { re.visible = true; re.position.set(6.2, 1.66, TUER.z + 1.0); re.rotation.y = Math.PI; } if (N.n.nachtM) N.n.nachtM[0].visible = false; const l = v.aussen = O().lampe(6.25, 2.35, TUER.z - 1.15, 0xa9c4ea, 40, 5), l2 = v.holz = O().lampe(6.30, 2.10, TUER.z + 1.15, 0x9dbbe6, 60, 5); l.wichtig = l2.wichtig = 9; A.lichtNeu(); K.stille(1); vor(0, 0, 0, 0);
    kamera({ p: () => [6.12, 1.60, TUER.z - .92 + Math.min(.16, (v.zug = (v.zug || 0) + .0007))], z: () => [5.67, 1.45, TUER.z - .02], f: 33, atem: .001 });
    const zuschlagen = () => { v.h.t = 0; spaeter(.20, schlag); };
    folge([1.5, () => { v.h.zy = 1.50; v.h.los = 1; }], [1.0, () => { g.haende({ griffR: .95 }); }], [.7, zuschlagen], [.95, zuschlagen], [.95, zuschlagen], [.75, () => { K.stille(0); v.h.offen = .001; g.haende({ griffR: .04 }); v.h.ab = .035; }], [.8, () => { v.h.zy = 1.30; v.h.lang = 1; K.hauch(TUER); }], [1.7, drinnen]);
  }
  // Ausholen, zuschlagen, zurückfedern
  const schwung = q => q < .14 ? .065 * glatt(q / .14) : q < .20 ? lerp(.065, -.068, (q - .14) / .06) : q < .27 ? -.068 : q < .5 ? lerp(-.068, 0, glatt((q - .27) / .23)) : 0;
  function gast() { const m = M(); weg(m.fremd); const f = m.fremd = fig('fremder', 5, 2, { ry: -Math.PI / 2, geist: 1 }); f.blick = null; haende(f.fig, { naegel: 1.1 }); return f; }
  function schlag() { K.knock(1, TUER); v.beb = 1; A.ruettel(.22); }

  // ---------- 3: Drinnen. Vier Sätze ----------
  const vonHinten = (o = {}) => kamera({ p: () => [TX - 1.78, 1.52, TZ + .74], z: () => [4.6, 1.16, TUER.z + .12], f: 31, b: 1.25, atem: .003, ...o }), profil = (f = 23, hart) => { const e = M().mira; vor(4.55, 1.85, TUER.z + .95, 5.5, 3); kamera({ p: () => [5.24, 1.54, TUER.z + .96], z: () => teil(e.fig, 4, .04, .01, 0), f, atem: .002, ...(hart ? {} : { weich: 1.4 }) }); };
  function drinnen() {
    const m = M(), e = m.mira, l = v.aussen; m.fremd.fig.hin = null; m.fremd.fig.g.visible = false; for (const q of [l, v.holz]) { q.int = 0; q.aus = 1; } { const re = N.n.nachtM; if (re) { re[1].position.set(6.55, 1.66, TUER.z); re[1].rotation.y = -Math.PI / 2; for (const q of re) q.visible = false; } } v.h = null; v.tick = 1; v.flack = 1; e.x = 4.90; e.z = TUER.z + .06; e.ry = Math.PI / 2; vor(4.2, 1.9, TUER.z + 1.1, 5, 3.4); P.fig.blick = .5; miene(P.fig, { schreck: .4 }, 5); miene(e.fig, { laecheln: .2 }, 1); vonHinten();
    folge([1.3, () => szene([St('Guten Abend, Mira. Es ist kalt hier draußen.', () => { K.whisper(TUER); vonHinten({ f: 27, weich: .7 }); }), du('Woher kennt er deinen Namen?', () => aufIhn({ f: 25 })), Mo('Vielleicht vom Markt.', () => { miene(e.fig, { laecheln: .35, lider: .1 }, 1); profil(25, 1); }), du('Es ist Mitternacht. Um diese Zeit klopft niemand vom Markt.', () => aufIhn({ f: 24 })), Mo('Aber er klingt so höflich.', () => { miene(e.fig, { laecheln: .6, lider: .25 }, 1); profil(23, 1); }), du('Mira. Mach nicht auf.', () => { K.heart(.8); aufIhn({ f: 21 }); }), Mo('Nur einen Spalt. Er friert doch.', () => profil(20))], riegel)]);
  }

  // ---------- 4 und 5: Sie hält den Riegel zu. Er will aufstehen ----------
  // Sieben Sekunden zögert sie (erinnerung.js), mit beiden Händen (wahrheit.js). Dazwischen liegt sein Versuch
  const anRiegel = (o = {}) => { const p = an(1.10, RIEGEL_Y, .12); kamera({ p: () => [p[0] - .46, p[1] + .62, p[2] + .08], z: () => [p[0], p[1] + .04, p[2] + .01], f: 36, atem: .001, ...o }); };
  function riegel() {
    const e = M().mira, f = e.fig; if (!v.ke) handkerze(); v.ke.wo = () => [4.62, .02, TUER.z + 1.02]; v.ke.dx = 0; v.ke.dy = .55; v.ke.int = 34; vor(4.7, 2.15, TUER.z + .1, 2.2, 1.8); e.x = 4.96; e.z = TUER.z + .52; e.ry = Math.PI / 2; amRiegel(f); f.haende({ griffR: 1.1, griffL: 1.1 }); v.zitter = 1.2; anRiegel(); K.clank(TUER);
    folge([2.0, () => { anRiegel({ f: 25, weich: .8 }); }], [1.1, () => { aufIhn({ p: () => [TX + .55, 1.30, TZ - .55], z: () => [P.x, 1.06, TZ], f: 34 }); A.tat('Aufstehen', () => { P.fig.spiel('stemmt', { neu: 1 }); K.atem(.9); K.knarren(P); folge([1.42, () => { K.thud(P); A.ruettel(.2); }], [.8, () => szene([ged('Ich will aufstehen. Meine Beine wollen nicht.')], () => { P.fig.spiel('sitzen', { neu: 1 }); bitte(); })]); }); }]);
  }
  function bitte() {
    const f = M().mira.fig; anRiegel({ f: 25 }); folge([.8, () => szene([St('Bitte.', () => { K.whisper(TUER); v.zitter = 0; v.tick = 0; f.haende({ griffR: .95, griffL: .95 }); })], () => folge([.7, () => { v.rZ = 1; K.riegel(TUER); }], [1.0, oeffnen]))]);
  }

  // ---------- 6: Die Tür geht auf. Nebel, bis oben, und niemand ----------
  function oeffnen() {
    const e = M().mira, f = e.fig, d = v.d; if (N.n.nachtM) N.n.nachtM[0].visible = true; nebelZeigen(1); for (const k in v.neb) v.neb[k].u.dicht.value = { hinten: .95, um: .55, davor: .55, tuer: .93 }[k]; v.neb.hinten.u.glut.value.z = .30; f.haende({ griffR: .9, griffL: 0 }); f.hin = { R: { o: () => an(1.17, 1.16, .16), fi: [.6, -.7, 0], ha: [-.5, -.6, 0], el: [-.4, -.8, .4] } }; v.zieht = 1; K.creak(TUER);
    kamera({ p: () => [2.35, 1.44, TUER.z + .80], z: () => [5.4, 1.24, TUER.z + .02], f: 35, b: 1.1, atem: .002 }); buehne({ karte: .05, lampe: 0, mond: .3, umgeb: .09 }, 1);
    folge([.3, () => { if (d) { d.tempo = .36; d.zwang = 1; } K.door(TUER); K.stille(1); }], [1.4, () => K.knarren(TUER)], [1.6, () => { v.zieht = 0; f.hin = null; f.haende({ griffR: 0 }); v.kalt0 = 1; kaltesLicht(6); e.x = 4.70; e.z = TUER.z + .30; e.ry = Math.PI / 2 + .12; vor(0, 0, 0, 0); traegt(e); v.ke.int = 30; v.ke.dy = .22; ueberSchulter(); }], [1.5, () => szene([Mo('Da ist niemand.', () => miene(f, { laecheln: .1, lider: 0 }, 2)), du('Dann mach zu! Schnell!')], erDa)]);
  }
  const ueberSchulter = (o = {}) => { v.zug = 0; kamera({ p: () => [2.95 + (v.zug = Math.min(.42, v.zug + .0022)), 1.42, TUER.z - .16], z: () => [6.1, 1.34, TUER.z - .02], f: 37, b: 1.12, atem: .002, ...o }); };

  // ---------- 7 und 8: Leer. Dann steht er da. Dann beugt er sich ins Licht ----------
  function erDa() {
    const m = M(), e = m.mira, f = m.fremd, g = f.fig; f.x = 6.20; f.z = TUER.z - .02; f.ry = -Math.PI / 2; f.hoehe = 0; g.hin = null; g.haende({ griffR: .2 }); g.los(); g.g.scale.setScalar(1.09); g.blick = 0; miene(g, { lider: 1, laecheln: 0 }, 30); g.g.visible = false; dicht({ tuer: .34, davor: .42, um: .55 }, 1.1); v.ke.zug = .5;
    folge([1.1, () => { wetterleuchten(1); K.donner(.35); }], [.75, () => { schein(.10, 5); nach('ke', v.ke, 'int', 2.5, 4); kaltesLicht(0); K.hauch(TUER); }], [1.3, () => { K.stille(0); g.g.visible = true; buehne({ karte: 0, lampe: 0, mond: 0, umgeb: .008 }, 9, 1); nach('ke', v.ke, 'int', .6, 9); schwarz(g, 1, 40); v.wl = 1.25; /* nur der Nebel leuchtet auf. A.blitz würde die Kleidung von vorn anstrahlen */ v.neb.hinten.u.glut.value.z = 1; schein(1.25, .5); dicht({ tuer: .20, davor: .30, um: .42 }, .7); K.thud(TUER); K.traube(55, 4.5, .34); K.heart(1.2); }],
      // Vier Sekunden lang nur der Umriss
      [2.7, () => { K.heart(.8); kamera({ p: () => [4.86, 1.44, TUER.z + .16], z: () => { const k = teil(g, 4); return [k[0], k[1] - .02, k[2]]; }, f: 33, b: 1.08, atem: .001 }); }], [1.0, () => { g.spiel('insLicht', { neu: 1 }); dicht({ davor: 0 }, 2.2); /* sonst schneidet die Schicht durch den Hut */ buehne({ karte: .05, lampe: 0, mond: .3, umgeb: .09 }, .5); schwarz(g, 0, .9); K.knarren(f); nach('ke', v.ke, 'int', 20, .75); v.ke.zug = 0; }], [1.9, () => miene(g, { laecheln: .9 }, 1.1)], [.8, () => miene(g, { lider: 0 }, 3.5)], [.9, () => szene([Fo('Guten Abend.', () => K.stille(1))], schmeicheln)]);
  }

  // ---------- 9: Er schmeichelt ihr ----------
  const sein = (q = 24) => () => { const g = M().fremd.fig; vor(4.95, 1.42, TUER.z + .50, 1.6, 2.4); if (v.druckt) dicht({ tuer: .20, davor: .04 }, 9); kamera({ p: () => [4.98, 1.50, TUER.z + .34], z: () => teil(g, 4, 0, -.01, 0), f: q, atem: .002 }); }, ihr = (q = 25) => () => { const e = M().mira; vor(5.30, 1.50, TUER.z + .75, .9, 2.2); kamera({ p: () => [5.38, 1.52, TUER.z + .62], z: () => teil(e.fig, 4, 0, -.01, 0), f: q, atem: .002 }); }, ich_ = (q = 22) => { const h = P.fig; heldLicht(13); kamera({ p: () => [TX + .20, 1.34, TZ - .30], z: () => teil(h, 4, 0, -.05, 0), f: q, atem: .003 }); };
  function schmeicheln() {
    const m = M(), e = m.mira, g = m.fremd.fig; e.x = 4.74; e.z = TUER.z + .20; e.ry = Math.PI / 2 - .05; miene(e.fig, { laecheln: .3, lider: .1 }, 1); dicht({ tuer: .13, davor: .04, um: .5 }, 1); schein(.75, 1); kaltesLicht(5); delete v.nach?.ke; v.ke.int = 11;
    szene([Mo('Sie sind ja gar nicht nass.', ihr(27)), Fo('Ich hatte es eilig.', sein(27)), Mo('Bei dem Wetter? Warum denn?', ihr(26)), Fo('Sie haben heute am Brunnen gesungen. Ich wollte wissen, wer das ist.', () => { miene(e.fig, { laecheln: .7, lider: .22 }, .8); sein(23)(); }), Mo('Das hat doch niemand gehört.', ihr(23))], () => szene([Fo('Ihr Mann nicht. Ich schon.', () => { miene(g, { laecheln: 1.2 }, 1.5); sein(20)(); }), Mo('Sie sind ein Schmeichler.', () => { miene(e.fig, { laecheln: .9, lider: .2 }, 1); ihr(22)(); }), Fo('Nein. Ich habe nur lange keine so schöne Stimme mehr gehört.', () => { miene(g, { laecheln: .5 }, 1.5); sein(19)(); })], rufen));
  }

  // ---------- 10 und 11: Der Held will rufen ----------
  function rufen() {
    const h = P.fig, g = M().fremd.fig; ich_(24); miene(h, { zorn: .5, schreck: .4 }, 4);
    folge([.7, () => wahl('Du willst rufen.', 'Sie hat immer auf dich gehört.', [['„Wer sind Sie?“'], ['„Gehen Sie!“'], ['Schweigen']], k => {
      S().f.antwort = 'abc'[k]; ich_(19); if (k < 2) { miene(h, { kiefer: .62, zorn: .8 }, 8); K.hauch(P); } else { miene(h, { kiefer: 0, schreck: .7 }, 5); K.atem(.5); }
      folge([1.1, () => { miene(h, { kiefer: k < 2 ? .22 : 0, schreck: .7, zorn: 0 }, 4); if (k < 2) K.hauch(P); }], [.9, () => szene([...(k < 2 ? [ged('Mein Mund geht auf. Es kommt nichts heraus.')] : []), Fo(['Ihr Mann möchte wissen, wer ich bin.', 'Ihr Mann möchte, dass ich gehe.', 'Ihr Mann hält den Atem an.'][k], () => { g.blick = .30; sein(22)(); }), Fo(['Er bringt es nur nicht heraus.', 'Er bringt es nur nicht heraus.', 'Er ist wohl müde.'][k])], hand)]); })]);
  }

  // ---------- 12: Seine Hand hält in der Luft an ----------
  function hand() {
    const m = M(), g = m.fremd.fig; g.blick = 0; v.hv = 0; v.hvZ = 1; g.haende({ griffR: .05 }); g.hin = { R: { o: () => [lerp(5.86, 5.575, glatt(v.hv)) + .003 * Math.sin(t * 5), lerp(1.12, 1.30, glatt(v.hv)), TUER.z - .24], fi: [-.10, 1, .06], ha: [-1, -.1, 0], el: [.35, -.9, -.4] } };
    vor(5.0, 1.45, TUER.z + .75, 1.2, 2.2); dicht({ tuer: .55 }, 2); nach('hand', v.neb.tuer.u.hand.value, 'z', 1, 2.2); v.druckt = 1; kamera({ p: () => [4.94, 1.46, TUER.z + .66], z: () => [5.62, 1.42, TUER.z - .14], f: 33, b: 1.1, atem: .001 });
    folge([.8, () => { K.stille(0); K.scheibe(0, TUER); K.phon(311, 2.6, .07); }], [1.4, () => { v.hvZ = .82; }], [.5, () => { v.hvZ = 1; K.phon(277, 2.4, .06); }], [.9, () => szene([Mo('Warum kommen Sie denn nicht herein? Es ist doch offen.', () => { ihr(24)(); }), Fo('Das kann ich nicht. Sie müssen mich darum bitten.', () => { dicht({ tuer: .42 }, 9); kamera({ p: () => [4.70, 1.40, TUER.z + .02], z: () => [5.80, 1.52, TUER.z - .11], f: 35, b: 1.1, atem: .001 }); }), Fo('Darf ich eintreten?', () => { miene(g, { laecheln: .3 }, 1); g.blick = .32; sein(19)(); })], nein)]);
  }
  // Gedrückt halten. Es hilft nichts, und genau das soll man spüren
  function nein() { const h = P.fig; ich_(21); miene(h, { schreck: .6, zorn: .4 }, 5); K.heart(1.2); v.nein = { t: 0, an: 0 }; A.halten('„NEIN!“', () => { if (v.nein) v.nein.an = 1; }, () => { if (v.nein) v.nein.an = 0; }); }
  function neinSchritt(dt) {
    const q = v.nein; if (!q || q.aus) return; q.t = clamp(q.t + (q.an ? dt : -dt * .5), 0, 1.15); const k = q.t / 1.15; A.zustand('adern', k * .6, 6); miene(P.fig, { kiefer: k * .75, zorn: .4 + k * .7, schreck: .6 + k * .2 }, 9); if (q.an && (q.h = (q.h || 0) - dt) < 0) { q.h = .42; K.heart(1 + k * .5); K.hauch(P); A.ruettel(.10 + k * .15); } if (k < 1) return;
    q.aus = 1; A.tat(); A.weh(.4); spaeter(.25, () => { v.nein = null; A.zustand('adern', 0, 2); miene(P.fig, { kiefer: .05, zorn: 0, schreck: .7 }, 3); }); spaeter(1.2, einladung);
  }

  // ---------- 13 und 14: „Bitte. Treten Sie ein.“ ----------
  function einladung() {
    const m = M(), e = m.mira, g = m.fremd.fig; miene(e.fig, { laecheln: .35, lider: .30 }, 2);
    szene([Fo('Sehen Sie? Er sagt nicht Nein.', () => { g.blick = 0; miene(g, { laecheln: .9 }, 2); sein(22)(); })], () => { K.stille(0); v.tick = 1; ihr(21)(); folge([1.5, () => szene([Mo('Bitte. Treten Sie ein.', () => ihr(18)())], augenblick)]); });
  }
  // Alles im Haus antwortet auf einmal: die Uhren, sein Gesicht, der Nebel, die Flamme, das Holz
  function augenblick() {
    const m = M(), f = m.fremd, g = f.fig; v.tick = 0; K.stille(0); sein(17)(); miene(g, { laecheln: .1 }, 6);
    folge([.9, () => { miene(g, { lider: 1 }, 2.2); K.atem(1); }], [1.0, () => { miene(g, { laecheln: 1.45 }, .9); K.heart(1); }],
      [1.5, () => { vor(0, 0, 0, 0); miene(g, { lider: 0 }, 5); kamera({ p: () => [2.55 - Math.min(.30, (v.zug = (v.zug || 0) + .0016)), .62, TUER.z + .98], z: () => [5.35, 1.12, TUER.z + .02], f: 44, b: 1.12, atem: .001 }); v.zug = 0; schein(1.5, 1.5); dicht({ tuer: .60, davor: .4 }, 9); kaltesLicht(15); m.mira.x = 4.45; m.mira.z = TUER.z - .62; m.mira.ry = 1.9; g.los('insLicht'); g.g.scale.setScalar(1); f.x = 5.98; f.z = TUER.z; }],
      [.55, () => { K.sog(.9); }], [.75, () => { v.fall = .001; v.schw = schwaden(); nach('hand', v.neb.tuer.u.hand.value, 'z', 0, 6); v.druckt = 0; v.hvZ = 0; K.thud(TUER); K.hauch(TUER); K.knarren(TUER); A.ruettel(.35); v.ke.zug = 1.6; nach('ke', v.ke, 'int', 7, 5); kerze(.55, { nx: -.9, nz: .3 }); for (let i = 0; i < 4; i++) O().spritz(TUER.x - .2, 2.3, TUER.z + A.rnd(-.6, .6), 3, 6, .22); }],
      [1.2, () => { K.knarren(P); g.hin = null; g.haende({ griffR: 0 }); }], [1.3, () => { nach('ke', v.ke, 'int', 20, 1.5); v.ke.zug = .3; kerze(1); szene([Fo('Danke.', () => { miene(g, { laecheln: 1.5 }, 2); vor(4.6, 1.4, TUER.z + .5, 3, 2.6); kamera({ p: () => [4.55, 1.50, TUER.z + .42], z: () => teil(g, 4, 0, 0, 0), f: 24, atem: .001 }); })], herein); }]);
  }

  // ---------- 15: Über die Schwelle ----------
  // Er geht. Jeder Schritt ist gleich lang, und man hört keinen
  function herein() {
    const m = M(), e = m.mira, f = m.fremd, g = f.fig, d = v.d; vor(0, 0, 0, 0); f.x = 6.30; f.z = TUER.z + .02; f.ry = -Math.PI / 2; e.x = 4.30; e.z = TUER.z - .62; e.ry = .9; v.ke.wo = () => [4.42, .02, TUER.z - .30]; v.ke.int = 16; v.ke.dy = .4; kaltesLicht(18);
    kamera({ p: () => [4.22, .20, TUER.z + 1.02], z: () => [5.36, .26, TUER.z + .04], f: 36, b: 1.1, atem: 0 }); lauf(f, 3.4, TUER.z - .02, .64);
    folge([2.2, () => { f.ziel = null; f.x = 4.35; f.z = TUER.z + .10; vor(0, 0, 0, 0); vonHinten({ f: 33, b: 1.3 }); P.fig.blick = .35; lauf(f, 2.35, -.30, 1.0, () => lauf(f, 1.55, .55, 1.0)); if (d) { d.tempoZu = .8; d.zwang = 0; } K.door(TUER); }], [1.25, () => { nebelZeigen(0); if (N.n.nachtM) for (const q of N.n.nachtM) q.visible = false; kaltesLicht(0); K.thud(TUER); A.ruettel(.15); v.rZ = 0; K.riegel(TUER); denkt('Meine Uhren sind stehen geblieben.', 2.2); }], [2.2, () => { A.lid(1, 7); }], [.45, tisch]);
  }

  // ---------- 16: Am Tisch ----------
  const gegenueber = (o = {}) => () => kamera({ p: auge, z: () => [TX + 1.14, hoch() ? 1.20 : 1.05, TZ + .10], f: 36, ich: 1, atem: .004, ...o });
  function tisch() {
    const m = M(), f = m.fremd, g = f.fig, e = m.mira; if (!v.ke) handkerze(); v.ke.wo = () => [0, -5, 0]; v.ke.int = 0; v.nach = null; vor(0, 0, 0, 0); heldLicht(0); f.ziel = null; f.da = null; g.los(); g.hin = null; g.neig = 0; g.blick = 0; g.g.scale.setScalar(1); f.x = TX + 1.14; f.z = TZ; f.ry = -Math.PI / 2; f.hoehe = -.02; g.spiel('sitzen', { neu: 1 }); miene(g, { laecheln: .5, lider: .1 }, 9); e.ziel = null; e.da = null; e.fig.hin = null; e.fig.haende({ griffR: 0, griffL: 0 }); e.fig.neig = 0; e.x = -2.75; e.z = 2.15; e.ry = Math.PI / 2; miene(e.fig, { laecheln: .25 }, 4); v.dreh = null; kerze(1); buehne({ karte: .05, lampe: 0, mond: .2, umgeb: .12 }, 9, 1);
    const q = N.n.spiegel = spiegel(2.75, 1.32, TZ + .30, -Math.PI / 2, 1.34, 1.62), z = N.n.magd = W.neu('magd'); q.weg = [g, e.fig]; q.da = [z]; z.g.position.set(e.x, 0, e.z); z.g.rotation.y = Math.PI / 2; z.spiel('hypnose', { neu: 1 }); z.g.visible = false; haube(z); N.n.muell.push(() => z.weg()); P.fig.blick = 0; miene(P.fig, { schreck: .35, kiefer: 0, zorn: 0 }, 4); A.lid(0, 5); gegenueber({ f: 30 })();
    folge([1.2, () => szene([Fo('Haben Sie keine Angst, Uhrmacher. Ich bin nicht Ihretwegen hier.', gegenueber({ f: 27 })), Fo('Ich hole Mira ab.', () => { miene(g, { laecheln: 1 }, 1.5); gegenueber({ f: 21 })(); K.heart(1.1); }), ged('Abholen. Wie einen Mantel.'), Fo('Sie können ruhig antworten. Ach nein. Das können Sie ja nicht.', gegenueber({ f: 25 }))], imSpiegel)]);
  }
  // ---------- 17: Der Spiegel ----------
  function imSpiegel() {
    K.stille(0); vor(-1.9, 1.75, 1.55, 3.5, 2.6); aufIhn({ p: () => [TX + .55, 1.40, TZ - .42], z: () => [P.x, 1.17, TZ - .02], f: 24 }); P.fig.blick = -.35;
    folge([1.0, () => { heldLicht(16); buehne({ karte: .08, lampe: 0, mond: .3, umgeb: .42 }, 9, 1); /* Er und der Spiegel in einem Bild: vorn sitzt er, dahinter ist der Stuhl leer */ kamera({ p: auge, z: () => [2.75, 1.34, TZ + (hoch() ? .26 : .16)], f: 29, b: 1.1, ich: 1, atem: .004 }); }], [1.6, () => szene([ged('Im Spiegel ist sein Stuhl leer.', () => { G.hinweis('spiegel', 1); K.heart(1); }), ged('Und hinter mir steht eine Magd in Schwarz.', () => { kamera({ p: auge, z: () => [2.75, 1.41, TZ + .52], f: 15, ich: 1, atem: .003, weich: 1.6 }); K.phon(233, 3, .07); })], ende)]);
  }
  // ---------- 18: Sein Stuhl ist leer. Er steht hinter mir ----------
  function ende() {
    const m = M(), f = m.fremd; f.fig.g.visible = false; f.x = -9; f.hoehe = -20; P.fig.blick = 0; heldLicht(0); vor(0, 0, 0, 0); buehne({ karte: .05, lampe: 0, mond: .2, umgeb: .12 }, 9, 1); gegenueber({ f: 32 })(); K.knarren(P);
    folge([1.5, () => { K.ohr(-1, 1); }], [1.0, () => szene([Fo('Schlafen Sie. Morgen ist alles wie immer.', () => { K.whisper(P); N.n.kopf = -.55; }), Fo('Nur ohne sie.')], () => {
      N.n.kopf = -1.5; K.ohr(-1, 1); puls(.9); kamera({ p: () => [KX + .10, 1.40, KZ + 1.30], z: () => [KX - (hoch() ? 0 : .08), 1.17, KZ], f: 17, atem: 0 });
      folge([.5, () => { N.n.neig = 1; K.hauch(P); }], [1.1, () => { K.schluck(); A.weh(.35); }], [1.2, () => { N.n.aus = 1; K.bite(); }], [.45, () => { A.lid(1, 9); A.finsterJetzt(1); puls(0); K.bell(1); }], [1.7, leer]); })]);
  }

  // ---------- 19: Ihr Platz ist leer ----------
  function leer() {
    const m = M(), q = S().f; for (const f of [P.fig]) { f.hin = null; f.blick = 0; f.haende?.({ griffR: 0, griffL: 0, zeigR: 0, zeigL: 0 }); W.sk.miene(f, { schreck: 0, kiefer: 0, zorn: 0 }); } A.zustand('adern', 0, 9, 1); A.zustand('doppel', 0, 9, 1); weg(m.fremd); weg(m.mira); m.fremd = m.mira = null; q.leer = 1; q.lat = 1; q.band = 1; auf(3, 2); raum([2, 2, 1.2]); hocker(); sitzP(); for (const e of [...O().npcs]) weg(e); nachtTuer(); v = { gr: O().gr, r: 1 }; const d = v.d = m.auf = O().tu.find(z => z.c === 'Е'); if (d) { d.sinn = .86; d.zwang = 1; d.auf = .97; } riegelBauen(); spuren(); const b = band(); b.position.set(TX + .46, 1.062, TZ + .02); b.rotation.set(-Math.PI / 2 + .06, 0, .7); buehne({ karte: .10, lampe: .12, mond: .55, umgeb: .3 }, 9, 1); kerze(0); N.n.kopf = 0; P.fig.neig = 0; K.stille(1); A.finsterJetzt(0); A.schwarz(0);
    vor(TX + .3, 1.9, TZ - .5, 0); { const l = O().lampe(3.9, 1.7, TUER.z + .5, 0x9dbbe6, 8, 6); l.wichtig = 9; } kamera({ p: auge, z: () => [4.8, 1.02, TUER.z + .3], f: 46, ich: 1, atem: .012 }); A.lid(1, 9, 1);
    folge([.3, () => { A.lid(.12, .8); blitz(1); }], [1.5, () => { K.donner(.8); denkt('Ihr Platz ist kalt. Die Tür steht offen.', 2.4); }], [2.3, () => { A.lid(0, 3); vor(TX + .1, 1.75, TZ + .5, 2.2, 2); kamera({ p: () => [TX + .22, 1.42, TZ + .34], z: () => [TX + .70, 1.02, TZ - .02], f: 34, atem: .003 }); }], [1.8, () => { kamera({ p: () => [2.3, .75, TZ + .15], z: () => [4.7, .10, TUER.z + .25], f: 40, atem: .003 }); denkt('Nasse Füße. Nur ihre.', 1.8); }],
      [1.6, () => A.tat('Ihr nach!', () => { P.fig.los(); P.py = 0; P.x = TX - 1.2; P.z = TZ - 1.2; P.ry = Math.PI / 2; cv.yaw = -Math.PI / 2 + .2; kamera(); G.fest = false; /* Die Tür bleibt offen und ist das Hellste im Raum: Dort geht es hinaus */ { const l = O().lampe(TUER.x - .5, 1.75, TUER.z, 0x9dbbe6, 11, 7); l.wichtig = 9; } buehne({ karte: .95, lampe: .7, mond: 1, umgeb: 1.6 }, 1.4); K.clank(); A.lichtNeu(); v.band.visible = false; denkt('Der Hals pocht. Es regnet auf den Boden.', 2.6); A.speichern(); A.sag(touch() ? 'Links ziehen, um zu gehen. Weit ziehen, um zu rennen.' : 'WASD gehen, E handeln, Leertaste schlagen, Umschalt ausweichen.', 5); })]);
  }

  // ---------- Die letzte Tür (wahrheit.js) und die Tür im Moor (wiedersehen.js) ----------
  // Dieselbe Tür noch einmal: Bretter, Riegel, Nebel dahinter. x: Mitte, z: Wand, sie geht nach Norden hinaus.
  // um: Sie geht nach Süden hinaus und steht frei. luke: [erstes Brett, letztes Brett, unten, oben], dort ist das Holz herausgebrochen
  function letzteTuer(x, z, { um = 0, luke } = {}) {
    const o = O(), r = um ? -1 : 1, q = { x, z: z + .10 * r, dx: 0, dz: -r }, dm = new THREE.Group(); dm.position.set(x - .69 * r, 0, z + .20 * r); dm.rotation.y = um ? Math.PI : 0; o.gr.add(dm);
    const brett = (b, i) => { const f = [0x3a2618, 0x33210f, 0x3f2a1a, 0x372316][i % 4], bx = .10 + i * .195; if (luke && i >= luke[0] && i <= luke[1]) { const u = luke[2] + (i % 2 ? .012 : -.006), h = luke[3] + (i % 2 ? -.008 : .010); b.box(f, bx, (.02 + u) / 2, 0, .188, u - .02, .06).box(f, bx, (h + 2.22) / 2, 0, .188, 2.22 - h, .06); } else b.box(f, bx, 1.12, 0, .188, 2.2, .06); };
    dm.add(o.mesh(b => { b.k(3); for (let i = 0; i < 7; i++) brett(b, i); for (const y of [.42, 1.86]) b.box(0x2a1a10, .69, y, .045, 1.3, .14, .04); b.k(8); for (const y of [.42, 1.86]) b.box(0x3c3935, .36, y, .072, .70, .055, .014); }, 0, 0, 0)); o.mesh(b => { b.k(3); for (const s of [-1, 1]) b.box(0x2b1b10, s * .79, 1.2, 0, .20, 2.4, .26); b.box(0x2b1b10, 0, 2.38, 0, 1.78, .24, .26); }, x, 0, z + .14 * r); if (!um) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.28), new THREE.MeshBasicMaterial({ color: 0x020203, fog: false })); m.position.set(x, 1.14, z + .06); o.gr.add(m); }
    v = { gr: o.gr, r: 0, d: { m: dm, auf: 0, aus: [0, -r], ry: dm.rotation.y }, tick: 0 }; v.stange = riegelAn(v.d, q); stelleRiegel(); const w = v.wand = wand(q, { aussen: .02, b: 1.4, h: 2.24, zu: .95 });
    return { hand: amRiegel, wand: w, /* über den Unterarmen, von der Angel her: so verdeckt kein Ärmel die Hände */ haende: (f = 32, o = {}) => { const w = () => WEG * .6 * glatt(v.r || 0); kamera({ p: () => an(.74 - w(), RIEGEL_Y + .44, .26), z: () => an(1.10 - w(), RIEGEL_Y + .01, .14), f: f * (hoch() ? 1.2 : 1.7), b: 1.1, atem: .001, ...o }); }, von: (h = .62, f = 32, o = {}) => { const a = an(1.14, RIEGEL_Y + h, .62), b = an(1.10, RIEGEL_Y + .03, .12); kamera({ p: () => a, z: () => b, f, b: 1.1, atem: .001, ...o }); }, riegel(k) { v.rZ = k; K.riegel(q); }, zittern(k) { v.zitter = k; }, beben() { v.beb = 1; v.hopV = 1; }, auf() { v.aufZ = 1; K.door(q); K.creak(q); }, offen(k) { v.aufZ = v.d.auf = k; v.r = v.rZ = k; stelleRiegel(); }, fall() { w.bitte(); K.hauch(q); K.thud(q); K.knarren(q); A.ruettel(.35); }, get q() { return q; } };
  }

  // ---------- Jeder Augenblick ----------
  function schritt(dt, zeit) {
    t = zeit; if (!v.gr) return; if (v.gr !== O().gr) { v = {}; return; } const m = M(), nah = (a, z, k) => a + (z - a) * Math.min(1, dt * k);
    // Seine Hand am Holz
    if (v.h) { const h = v.h; h.t += dt; if (h.los) h.y += (h.zy - h.y) * Math.min(1, dt * (h.lang ? 1.1 : 3.2)); if (h.offen) h.offen = Math.min(1, h.offen + dt * 1.8); }
    if (v.neb) { v.wl = Math.max(0, (v.wl || 0) - dt * 2.6); if (v.fall) v.fall = Math.min(1, v.fall + dt * .55); for (const k in v.neb) { const u = v.neb[k].u; u.t.value += dt; u.blitz.value = v.wl * (.55 + .45 * Math.sin(v.wl * 31)) * (k === 'hinten' ? 1.2 : .45); u.fall.value = k === 'hinten' ? (v.fall || 0) * .35 : v.fall || 0; } if (v.druckt && m.fremd?.fig.hin?.R) { const o = m.fremd.fig.hin.R.o(), h = v.neb.tuer.u.hand.value; h.x = o[2] - TUER.z; h.y = o[1] + .085; } }
    v.schw?.schritt(dt); v.wand?.schritt(dt); if (v.aufZ) { const d = v.d; d.auf += (v.aufZ - d.auf) * Math.min(1, dt * 1.6); d.m.rotation.y = (d.ry || 0) - 1.45 * d.auf; }
    for (const n in v.nach || {}) { const q = v.nach[n]; q.o[q.k] = nah(q.o[q.k], q.z, q.tempo); }
    if (v.nein) neinSchritt(dt);
    if (v.beb > 0 && v.d?.m) { v.beb = Math.max(0, v.beb - dt * 4); const d = v.d.m, a = v.d.aus?.[1] ? 'z' : 'x'; d.userData.x0 ??= d.position[a]; d.position[a] = d.userData.x0 - .016 * (v.d.aus?.[1] || 1) * v.beb * Math.abs(Math.sin(v.beb * 21)); }
    if (v.hopV != null) { v.hop = Math.max(0, (v.hop || 0) + v.hopV * .32 * dt * 1); v.hopV -= dt * 7; if (v.hop <= 0 && v.hopV < 0) { v.hopV = v.hopV < -.55 ? -v.hopV * .45 : null; v.hop = 0; if (v.hopV) K.clank(TUER); } stelleRiegel(); }
    if (v.rZ != null && v.r !== v.rZ) { v.r += Math.sign(v.rZ - v.r) * Math.min(Math.abs(v.rZ - v.r), dt * 1.5); stelleRiegel(); }
    if (v.flack > 0) { v.flack = Math.max(0, v.flack - dt * .9); kerze(1 - .55 * v.flack * Math.abs(Math.sin(v.flack * 19)), { nx: .8 * v.flack }); }
    if (v.tick > 0 && (v.tickT = (v.tickT || 0) - dt) < 0) { v.tickT = 1; K.tick(); }
    if (v.hvZ != null) v.hv = nah(v.hv || 0, v.hvZ, 4); if (v.band) v.band.rotation.y = Math.sin(t * .9) * .3;
    if (v.dreh) { const { e, ry, tempo } = v.dreh, w = Math.atan2(Math.sin(ry - e.ry), Math.cos(ry - e.ry)), s = Math.min(Math.abs(w), tempo * dt); e.ry += Math.sign(w) * s; if (Math.abs(w) < .01) v.dreh = null; }
    // Sie zieht die Tür mit dem ganzen Körper und geht dabei rückwärts
    if (v.zieht && m.mira && v.d) { const k = glatt(v.d.auf), e = m.mira; e.x = lerp(4.96, 3.92, k); e.z = lerp(TUER.z + .52, TUER.z + .02, k) + .14 * Math.sin(k * 3.1); e.ry = lerp(Math.PI / 2, 2.35, k); if (k > .72 && e.fig.hin) { e.fig.hin = null; } kaltesLicht(7 * k); }
    if (v.mi) for (const [f, q] of v.mi) { if (!f.modell) { v.mi.delete(f); continue; } for (const k in q.z) q.ist[k] += (q.z[k] - q.ist[k]) * Math.min(1, dt * q.tempo * 2.5); W.sk.miene(f, q.ist); }
    if (v.ke) kerzeLauf(v.ke, dt);
  }
  return { spaltAn, riegelAn, kerzeBauen, kerzeLauf, WEG, RIEGEL_Y, wand, letzteTuer, klopfen, tisch, leer, schritt, get v() { return v; } };
};
