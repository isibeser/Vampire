// Nach dem Tod: das Erwachen im Sarg, der Weg durch die Erde, der erste Biss und die eigene Stube hinter der Schwelle.
// Alles gefilmt, keine Comicseiten. Jede Szene bekommt am Ende eine Funktion, die in geschichte.js weitermacht.
window.baueErwachen = function (A, G, H) {
  const { THREE, W, K, P, denkt, spaeter } = A, { kamera, folge, teil, puls } = H, O = () => A.ort, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k, hoch = () => innerHeight > innerWidth;
  let n = {}, t = 0;
  // Gesicht und Finger gleiten zu ihrem Ziel, statt zu springen
  function gesicht(f) { n.g = { ...(n.g || {}), ...f }; n.gj ||= { ...f }; W.sk.miene(P.fig, n.gj); }
  // Solange die Kulisse noch lädt, bleibt das Bild schwarz. Eine Einstellung darf erst danach beginnen
  const bereit = f => { if (O().kul?.wart) spaeter(.15, () => bereit(f)); else f(); };
  const finger = f => { n.f = { ...(n.f || {}), ...f }; };
  const frei = () => { P.fig.hin = null; P.fig.tuchAn = true; W.sk.miene(P.fig, { lider: 0, kiefer: 0, schreck: 0, zorn: 0 }); P.fig.haende?.({ griffR: 0, griffL: 0 }); };
  function lampe(x, y, z, int, farbe = 0x8fc6e8) { const l = n.l ||= O().lampe(x, y, z, farbe, 0, 5, 0); Object.assign(l, { x, y, z, int, color: farbe, aus: int <= .01, wichtig: 9 }); A.lichtNeu(); }

  // ---------- Im Sarg ----------
  // Kaltes Licht fällt durch den Spalt unter dem Deckel. Er klopft von innen. Jemand klopft zurück
  function sarg({ cx, cz, schlitz }, weiter) {
    n = { schlitz, sv: 0, sz: 0 }; const f = P.fig, ky = P.py + .13, kz = cz - .66; if (!f.haende) W.sk.haende(f, { detail: .9 }); f.haende({ griffL: .30, griffR: .2 }); f.tuchAn = false; schlitz.material.transparent = true; schlitz.material.opacity = 0;
    f.hin = { L: { o: [cx + .205, ky - .03, kz + .135], fi: [-.12, .10, -1], ha: [-.25, 1, .05], el: [.8, -.5, .4] } }; n.gj = null; gesicht({ lider: 0, kiefer: .06, schreck: .15 });
    K.dumpf(.9, .01); K.stille(0); A.zustand('bleich', .7, 9, 1); A.zustand('doppel', 0, 9, 1); G.taumel = 0; A.buehne({ karte: 0, lampe: 0, mond: 0, umgeb: .03 }, 9, 1); A.finsterJetzt(1); A.lid(0, 9, 1); K.phon(185, 4, .06);
    const oben = o => kamera({ p: () => [cx, .5, cz - .62], z: () => [cx + .06, 1.3, cz - .35], ich: 1, f: hoch() ? 74 : 62, atem: .006, ...o });
    spaeter(1.0, () => denkt('Meine Augen sind offen. Es macht keinen Unterschied.', 2.6));
    spaeter(3.7, () => bereit(() => folge([0, () => { lampe(cx + .40, ky + .34, kz + .10, 2.6); n.sz = .8; kamera({ p: () => [cx + .10, ky + .56, kz + .06], z: () => [cx + .10, ky, kz + .03], f: hoch() ? 62 : 40, atem: .003, r: .10 }); A.finster(0); }],
      [1.7, () => denkt('Neben meinem Gesicht liegt eine Hand.', 2.2)], [2.0, () => A.tat('Die Finger bewegen', () => {
        K.gelenk(P, 6); finger({ griffL: .92 }); gesicht({ schreck: .55 }); folge([.55, () => { finger({ griffL: .10 }); K.gelenk(P, 4); }], [.7, () => { finger({ griffL: .45 }); denkt('Eiskalt. Und sie gehört mir.', 2.2); }], [2.4, () => { gesicht({ schreck: .3 }); f.hin = null; oben(); lampe(cx + .42, ky + .46, kz + .20, 3); }], [.6, () => denkt('Holz. Eine Handbreit vor meinem Gesicht.', 2.2)], [1.4, () => A.tat('Klopfen', klopfen)]);
      })])));
    const staub = (v = 5) => A.fx?.staub?.(cx + A.rnd(-.3, .3), .9, cz - .5, v);
    function klopfen() {
      for (let i = 0; i < 3; i++) spaeter(.1 + i * .46, () => { K.knock(1, P); A.ruettel(.14); staub(); });
      // Zu lange nichts. Dann steht etwas vor dem Licht, und es klopft zurück: dreimal, langsam, sehr höflich
      folge([3.2, () => { n.sz = .10; lampe(cx + .42, ky + .50, kz + .20, .35); K.stille(0); K.hauch({ x: cx + 1, z: cz }); }], [1.0, () => zurueck()], [1.15, () => zurueck()], [1.15, () => zurueck()], [1.7, () => denkt('Das war nicht ich.', 2)], [2.0, () => { n.sz = .8; lampe(cx + .42, ky + .46, kz + .20, 3); K.step(.8, 'stein', { x: cx + 1.4, z: cz + .6 }); }], [.9, () => K.step(.6, 'stein', { x: cx + 2.4, z: cz + 1.4 })], [.7, weiter]);
    }
    const zurueck = () => { K.knock(1, { x: cx + .2, z: cz - .3 }); A.ruettel(.10); staub(3); };
  }
  // Der Deckel ist auf: Lampe aus, Gesicht frei
  function sargAuf() { if (n.l) lampe(0, 0, 0, 0); frei(); A.buehne(); A.zustand('bleich', .5, 1); n = {}; }

  // ---------- Durch die Erde ----------
  // Ein frisches Grab im Mond. Eine Hand kommt heraus, dann die zweite. start: stellt den Friedhof auf
  const falsch = s => { const l = [...s], i = l.findIndex((c, k) => k > 1 && /[aeiou]/i.test(c)); if (i < 0) return s + 'e'; l[i] = { a: 'e', e: 'a', i: 'y', o: 'u', u: 'o' }[l[i].toLowerCase()]; return l.join(''); };
  function inschrift(name) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.clearRect(0, 0, 512, 384); x.textAlign = 'center'; x.textBaseline = 'middle'; const male = (s, y, g) => { x.font = `600 ${g}px "Grenze Gotisch", serif`; let q = g; while (x.measureText(s).width > 440 && q > 30) x.font = `600 ${q -= 4}px "Grenze Gotisch", serif`; x.fillStyle = '#d5dde230'; x.fillText(s, 258, y + 3); x.fillStyle = '#05070acc'; x.fillText(s, 256, y); };
    male(name, 130, 110); male('Uhrmacher', 235, 54); male('1684 – 1712', 310, 48); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4; return m;
  }
  function heraus(start, danach) {
    A.finsterJetzt(1); start(); A.schwarz(0); G.fest = true; n = { hoehe: -1.86 }; const f = P.fig, gx = P.x, gz = P.z, gr = n.gr = O().gr, dinge = n.dinge = []; if (!f.haende) W.sk.haende(f, { detail: .9 }); f.los(); f.tuchAn = false; n.waffen = [f.waffe, f.klinge].filter(q => q?.visible); for (const q of n.waffen) q.visible = false; P.ry = 0; P.py = n.hoehe; f.spiel('hypnose', { neu: 1, ein: .01 }); f.haende({ griffR: .1, griffL: .1 });
    const erde = O().mesh(b => { b.k(2).add(new THREE.SphereGeometry(1, 26, 12), 0x33271d, 0, -.03, 0, 0, 0, 0, .52, .16, 1.02); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34); b.add(new THREE.IcosahedronGeometry(1, 0), [0x3a2d22, 0x2b2119, 0x463628][i % 3], Math.cos(a) * r * .55, .11 * (1 - r * r) + .012, Math.sin(a) * r * 1.02, i, i * 2, i * 3, .03 + (i % 5) * .010, .02 + (i % 4) * .007, .03 + (i % 3) * .011); } }, gx, 0, gz); const stein = O().mesh(b => b.k(1.1).add(A.BT.FORM.rundstein, 0x8b8f8c, 0, 0, 0, -.03, 0, .035), gx, 0, gz - 1.28);
    const text = new THREE.Mesh(new THREE.PlaneGeometry(.80, .60), new THREE.MeshBasicMaterial({ map: inschrift(falsch(A.S.name || 'Valerian')), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); text.position.set(gx, .74, gz - 1.28 + .125); gr.add(text); dinge.push(erde, stein, text); n.erde = erde;
    const hand = (s, x, z) => ({ o: [gx + x, 0, gz + z], fi: [s === 'R' ? .12 : -.10, 1, -.12], ha: [s === 'R' ? .3 : -.3, .1, -1], el: [s === 'R' ? -.3 : .3, -1, .4], elle: 1 }); n.hand = { R: { q: hand('R', -.05, .22), y: -.5, yz: -.5 }, L: { q: hand('L', .20, .30), y: -.5, yz: -.5 } }; f.hin = { R: n.hand.R.q, L: n.hand.L.q };
    const brocken = v => { A.fx?.staub?.(gx, .12, gz + .22, 7 * v); for (let i = 0; i < 3; i++) W.blut.kruemel(gx + A.rnd(-.1, .1), .10, gz + .22 + A.rnd(-.1, .1), Math.round(9 * v), .9 * v, [.055, .040, .028]); };
    kamera({ p: () => [gx - .82, .30, gz + 1.45], z: () => [gx + .02, .30, gz - .10], f: hoch() ? 50 : 36, atem: .003 }); lampe(gx - .7, 1.5, gz + 1.0, 3.2, 0x9fc0e8); K.dumpf(.2, .1); A.lid(0, 9, 1);
    folge([.4, () => { K.schleifen(P, .4, 1.2); denkt('Erde im Mund. Ich brauche keine Luft. Ich will nur welche haben.', 3); }], [1.2, () => K.erde(.6)], [1.5, () => bereit(auftakt)]);
    const auftakt = () => folge([0, () => A.finster(0)], [1.7, () => { n.beb = 1; K.erde(.35); }], [1.2, () => { n.beb = 1.2; K.erde(.5); K.schleifen(P, .3, 1); }], [.5, () => A.tat('Hinauf!', () => {
      K.bruch(P); K.erde(1); K.schlag(); A.ruettel(.5); n.beb = 1.4; brocken(1.6); n.hand.R.yz = .30; n.pz = -1.66; finger({ griffR: .55 });
      folge([1.0, () => { finger({ griffR: .1 }); K.gelenk(P, 5); }], [.6, () => { K.erde(.8); A.ruettel(.25); brocken(1); n.hand.L.yz = .26; finger({ griffL: .7 }); }], [1.0, () => { finger({ griffR: .75 }); kamera({ p: () => [gx + .22, .74, gz + .62], z: () => [gx + .01, .70, gz - 1.28], f: hoch() ? 44 : 32, atem: .003, scharf: 1.9 }); }], [.8, () => denkt('Auf dem Stein steht mein Name. Falsch geschrieben.', 2.8)],
        [3.0, () => { A.lid(1, 6); K.erde(.8); K.schleifen(P, .5, 1.2); }], [.8, () => { f.hin = null; f.tuchAn = true; f.tuch?.neu(); n.hand = null; for (const q of n.waffen) q.visible = true; P.py = 0; P.z = gz + .55; P.ry = 0; f.los(); f.spiel('knien', { neu: 1, ein: .01 }); kamera({ p: () => [gx - 1.5, .95, gz + 2.5], z: () => { const k = teil(f, 4, 0, 0, 0); return [lerp(gx, k[0], .5), Math.max(.72, k[1] - .22), gz + .2]; }, f: hoch() ? 54 : 40, atem: .006 }); A.lid(0, 3); K.dumpf(0, .8); }], [1.7, () => { f.los(); frei(); }], [.9, () => { lampe(0, 0, 0, 0); n = {}; kamera(); danach(); }]);
    })]);
  }

  // ---------- Der erste Biss ----------
  // Seine Augen. Dann von der Seite. Dann nur noch Haut, und ein Rinnsal, das im Takt läuft
  function biss(e, danach) {
    n = {}; const a = Math.atan2(e.x - P.x, e.z - P.z), q = [Math.cos(a), -Math.sin(a)], v = [Math.sin(a), Math.cos(a)], nah = .46; let mitte = [(P.x + e.x) / 2, (P.z + e.z) / 2]; n.nah = nah; n.gj = null; gesicht({ zorn: .1, schreck: 0, lider: 0 }); gesicht({ zorn: 1 }); K.stich(.5); lampe(P.x + v[0] * .9 - q[0] * .5, 1.75, P.z + v[1] * .9 - q[1] * .5, 2.6, 0xb8d0f0);
    kamera({ p: () => teil(P.fig, 4, v[0] * .46 + q[0] * .05, .085, v[1] * .46 + q[1] * .05), z: () => teil(P.fig, 4, 0, .040, 0), f: hoch() ? 30 : 17, atem: .001 }); K.heart(.7);
    folge([1.15, () => {
      P.x = e.x - v[0] * n.nah; P.z = e.z - v[1] * n.nah; mitte = [(P.x + e.x) / 2, (P.z + e.z) / 2]; for (const w of [e.fig.waffe, e.fig.fackel]) if (w) w.visible = false; spaeter(.35, () => K.thud(e)); G.beisst = true;
      P.fig.los(); P.fig.spiel('beissen', { neu: 1, ein: .12 }); e.fig.los(); e.fig.spiel('gebissen', { neu: 1, ein: .12 }); gesicht({ kiefer: .5 }); K.bite(); A.ruettel(.35); A.weh(.5); W.sk.miene(e.fig, { schreck: 1, kiefer: .4 }); /* Seine Fackel liegt jetzt im Gras und leuchtet von unten */ lampe(mitte[0] + q[0] * .62, .55, mitte[1] + q[1] * .62, 7, 0xff9a4a);
      let k = 0; n.zu = dt => { k = Math.min(1, k + dt / 2.2); }; kamera({ p: () => { const w = lerp(1.35, .95, glatt(k)); return [mitte[0] + q[0] * w - v[0] * .18, 1.66, mitte[1] + q[1] * w - v[1] * .18]; }, z: () => [mitte[0], 1.50, mitte[1]], f: hoch() ? 48 : 34, atem: .004, r: .05 }); spaeter(.18, () => { W.blut.biss(e.fig, 1, { l: .16 }); W.blut.biss(e.fig, -1, { l: .16 }); });
      // Auf dem hellen Hemd sieht man es zuerst
      for (const [x, d, l, y] of [[.010, .4, .26, 1.342], [.019, 1.1, .10, 1.330]]) spaeter(d, () => W.blut.rinnsal(e.fig, [x, y, .17], { l, r: .0042, sek: 2.6, kleid: 1, wild: .22 }));
    }], [2.1, () => { K.heart(1.2); A.weh(.25); lampe(mitte[0] - q[0] * .55, .70, mitte[1] - q[1] * .55, 7, 0xff9a4a); kamera({ p: () => [mitte[0] + v[0] * .04 - q[0] * .60, 1.70, mitte[1] + v[1] * .04 - q[1] * .60], z: () => [mitte[0] + v[0] * .16, 1.435, mitte[1] + v[1] * .16], f: hoch() ? 46 : 34, atem: .002 }); }], [.7, () => denkt('Warm.', 1.6)], [1.0, () => K.heart(1.1)], [.9, () => danach(() => { G.beisst = false; P.fig.los(); e.fig.los(); for (const w of [e.fig.waffe, e.fig.fackel]) if (w) w.visible = true; W.sk.miene(e.fig, { schreck: 0, kiefer: 0 }); frei(); lampe(0, 0, 0, 0); n = {}; })]);
  }

  // ---------- Die eigene Stube hinter der offenen Tür ----------
  // Kein Bild, sondern ein kleiner ausgerechneter Raum: Beim Vorbeigehen verschiebt sich alles richtig. Tisch, zwei Stühle, eine Kerze
  function stube(d) {
    const m = new THREE.ShaderMaterial({ name: 'stube', uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 o,r;void main(){o=vec3(position.x,position.y+1.1,0.);vec3 c=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;r=position-c;r.z=-r.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float t;varying vec3 o,r;const vec3 L=vec3(.10,1.03,1.95);
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float stuhl(vec3 p){float d=bx(p-vec3(0.,.45,0.),vec3(.20,.018,.19));d=min(d,bx(p-vec3(-.19,.72,0.),vec3(.014,.27,.17)));vec3 q=vec3(abs(p.x)-.17,p.y-.22,abs(p.z)-.16);return min(d,bx(q,vec3(.018,.22,.018)));}
float ding(vec3 p){vec3 q=p-vec3(.10,0.,1.95);float d=bx(q-vec3(0.,.76,0.),vec3(.58,.022,.38));d=min(d,bx(vec3(abs(q.x)-.50,q.y-.37,abs(q.z)-.31),vec3(.028,.37,.028)));
 d=min(d,stuhl(q-vec3(-.82,0.,.04)));vec3 s=q-vec3(.92,0.,.22);s.xz=mat2(.88,-.47,.47,.88)*s.xz;s.x=-s.x;d=min(d,stuhl(s));
 d=min(d,max(length(q.xz)-.020,abs(q.y-.84)-.065));d=min(d,max(length(q.xz-vec2(-.30,.05))-.09,abs(q.y-.79)-.008));d=min(d,max(length(q.xz-vec2(.32,.05))-.09,abs(q.y-.79)-.008));
 d=min(d,bx(p-vec3(-1.55,1.45,2.2),vec3(.10,.016,.55)));d=min(d,bx(p-vec3(-1.56,1.55,2.05),vec3(.05,.08,.05)));return min(d,bx(p-vec3(-1.56,1.53,2.45),vec3(.05,.06,.06)));}
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){vec3 d=normalize(r),A_=vec3(-1.7,0.,0.),B_=vec3(1.7,2.3,3.5),iv=1./d,w=max((A_-o)*iv,(B_-o)*iv);float T=min(w.x,min(w.y,w.z)),k=0.,g=0.;for(int i=0;i<46;i++){g=ding(o+d*k);if(g<.0015||k>T)break;k+=g;}
 vec3 p,n,c;if(k<T){p=o+d*k;vec2 e=vec2(.002,0.);n=normalize(vec3(ding(p+e.xyy)-g,ding(p+e.yxy)-g,ding(p+e.yyx)-g));c=vec3(.13,.070,.034)*(.7+.5*ns(p.xz*vec2(30.,4.)));if(length(p.xz-vec2(.10,1.95))<.03&&p.y>.78)c=vec3(.75,.62,.40);else if(p.y>.783&&p.y<.80)c=vec3(.42,.38,.31);}
 else{p=o+d*T;if(T==w.y){n=vec3(0.,-sign(d.y),0.);if(d.y<0.){float s=p.x/.26,q=fract(s);c=vec3(.17,.090,.045)*(.65+.6*ns(vec2(floor(s)*7.,p.z*3.)))*smoothstep(0.,.05,min(q,1.-q));}else{float q=abs(fract(p.z/.7)-.5);c=vec3(.10,.06,.035)*(q<.12?1.6:.7);}}
  else{bool z=T==w.z;n=z?vec3(0.,0.,-1.):vec3(-sign(d.x),0.,0.);vec2 q=z?p.xy:p.zy;c=vec3(.36,.29,.21)*(.72+.4*ns(q*5.))*(.85+.3*ns(q*23.));float b=min(abs(abs(q.x-(z?0.:1.75))-(z?1.55:1.6)),abs(q.y-1.02)+.0);if(b<.055)c=vec3(.085,.048,.028);
   if(z){vec2 f=abs(p.xy-vec2(-.75,1.42));if(f.x<.30&&f.y<.36){c=(f.x<.018||f.y<.018||f.x>.27||f.y>.33)?vec3(.06,.035,.02):vec3(-1.);}float u=length(p.xy-vec2(.72,1.62));if(u<.155)c=u>.13?vec3(.10,.06,.03):(abs(atan(p.x-.72,p.y-1.62)-.9)<.10&&u<.10||abs(atan(p.x-.72,p.y-1.62)+.5)<.14&&u<.07)?vec3(.03):vec3(.55,.50,.40);}}}
 vec3 l=L-p;float D=length(l),s=1.;l/=D;float j=.03;for(int i=0;i<16;i++){float q=ding(p+n*.012+l*j);if(j>D-.14)break;s=min(s,9.*q/j);j+=clamp(q,.02,.22);if(s<.01)break;}s=clamp(s,0.,1.);
 float fl=.93+.05*sin(t*11.3)+.04*sin(t*7.1+2.),ao=clamp(ding(p+n*.10)/.10,.25,1.);vec3 K=vec3(1.,.52,.20)*fl;vec3 f=c.r<0.?vec3(.004,.007,.015)*(1.+.6*ns(p.xy*9.)):c*(K*1.9*max(0.,dot(n,l))*s/(.42+D*D)+K*.10*ao);
 vec3 m=L+vec3(0.,.0,0.)-o;float b=dot(m,d);if(b<k||b<T){vec3 q=o+d*b-L;q.y*=.45;float u=length(q);f+=vec3(1.,.74,.38)*fl*smoothstep(.022,.010,u)*2.4+K*.10*exp(-u*9.)+K*.020*exp(-u*2.2);}
 gl_FragColor=vec4(f,gl_FragCoord.w);}` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 2.2), m); q.position.set(d.x - d.dx * .02, 1.12, d.z - d.dz * .02); q.rotation.y = Math.atan2(-d.dx, -d.dz); O().gr.add(q); const l = O().lampe(d.x - d.dx * .8, 1.5, d.z - d.dz * .8, 0xffa24f, 8, 6); l.wichtig = 3; n.stube = q; return q;
  }

  // ---------- Jeder Augenblick ----------
  function schritt(dt, zeit) {
    t = zeit; if (n.stube) { if (!n.stube.parent) n.stube = null; else n.stube.material.uniforms.t.value = t; }
    if (n.schlitz) { n.sv += (n.sz - n.sv) * Math.min(1, dt * 2.6); n.schlitz.material.opacity = n.sv; }
    if (n.g && n.gj) { for (const k in n.g) n.gj[k] = (n.gj[k] ?? 0) + (n.g[k] - (n.gj[k] ?? 0)) * Math.min(1, dt * 6); if (P.fig.modell) Object.assign(P.fig.modell.form, n.gj); }
    if (n.f && P.fig.haende) { const F = P.fig.finger, z = {}; for (const k in n.f) z[k] = F[k] + (n.f[k] - F[k]) * Math.min(1, dt * 7); P.fig.haende(z); }
    if (n.hand) for (const s in n.hand) { const h = n.hand[s]; h.y += (h.yz - h.y) * Math.min(1, dt * 11); h.q.o[1] = h.y; }
    if (n.pz && n.hand) P.py += (n.pz - P.py) * Math.min(1, dt * 11);
    if (n.beb > 0 && n.erde) { n.beb = Math.max(0, n.beb - dt * 1.3); const v = n.beb * .008; n.erde.position.y = Math.abs(Math.sin(t * 47)) * v; n.erde.rotation.z = Math.sin(t * 61) * v * .8; }
    n.zu?.(dt);
  }
  return { sarg, sargAuf, heraus, biss, stube, schritt, falsch, get n() { return n; }, set n(v) { n = v; } };
};
