if(window.FIGURFASSUNG!=='?v=33'&&location.search!=='?neu=33')location.replace(location.pathname+'?neu=33');
// Fliegen als Schwarm: über den Krähenwald, hinunter in ein Dorf, und die Ankunft im Burghof.
// Der Held ist dabei nicht zu sehen. Er ist die Fledermäuse, alle auf einmal.
window.baueFlug = function (A, G, H) {
  const { THREE, W, K, P, spaeter, denkt } = A, { kamera, folge, geladen } = H, O = () => A.ort, hoch = () => innerHeight > innerWidth, glatt = k => (k = k < 0 ? 0 : k > 1 ? 1 : k, k * k * (3 - 2 * k));
  let n = null, zeit = 0, geo = null;

  // Eine Fledermaus: zwei Flügel mit drei Fingern, Rumpf, Kopf, Ohren. x ist die Spannweite (-1 bis 1), +z ist vorn
  function tier() {
    const l = [], tri = (...q) => l.push(...q.flat()), F = [[1, 0, .0], [.78, 0, -.10], [.72, 0, -.31], [.53, 0, -.17], [.42, 0, -.37], [.24, 0, -.19], [.04, 0, -.24], [.04, 0, .06]];
    for (const s of [-1, 1]) for (let i = 0; i < F.length - 1; i++) tri([s * .42, 0, .18], [s * F[i][0], 0, F[i][2]], [s * F[i + 1][0], 0, F[i + 1][2]]);
    const ei = (z, r, h) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, b = (i + 1) / 5 * 6.283, p = q => [Math.cos(q) * r, Math.sin(q) * r, z]; tri(p(a), p(b), [0, 0, z + h]); tri(p(a), p(b), [0, 0, z - h]); } }; ei(-.05, .065, .19); ei(.15, .055, .08);
    for (const s of [-1, 1]) tri([s * .012, .03, .15], [s * .055, .02, .14], [s * .045, .13, .13]); return new Float32Array(l);
  }
  // o: { zahl, streu, taumel }. Alles bewegt sich auf der Grafikkarte, hier wandert nur die Mitte
  function schwarm({ zahl = 26, streu = 1.7, taumel = 0, gross = 1 } = {}) {
    geo ||= tier(); const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(zahl * 4), b = new Float32Array(zahl * 2), r = A.rnd; g.setAttribute('position', new THREE.BufferAttribute(geo, 3)); g.instanceCount = zahl;
    for (let i = 0; i < zahl; i++) { a.set([r(-1, 1), r(-1, 1), r(-1, 1), r(0, 40)], i * 4); b.set([r(11, 17), r(.27, .42) * gross], i * 2); } g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(b, 2));
    const m = new THREE.ShaderMaterial({ name: 'schwarm', side: THREE.DoubleSide, uniforms: { t: { value: 0 }, o: { value: new THREE.Vector3() }, ry: { value: 0 }, neig: { value: 0 }, streu: { value: streu }, taumel: { value: taumel }, dunst: { value: new THREE.Color(.030, .042, .070) } },
      vertexShader: `attribute vec4 a;attribute vec2 b;uniform float t,ry,neig,streu,taumel;uniform vec3 o;varying float w_,d_;
mat2 dreh(float k){float c=cos(k),s=sin(k);return mat2(c,s,-s,c);}
void main(){float w=abs(position.x),s=sign(position.x),f=t*b.x+a.w,u=sin(f)*.95+.14,v=sin(f-1.05)*.62,i=min(w,.42),e=max(w-.42,0.);vec3 p=vec3(s*(i*cos(u)+e*cos(u+v)),position.y+i*sin(u)+e*sin(u+v)-sin(f)*.07,position.z);
 p*=b.y;p.xy=dreh(sin(t*(.9+taumel*2.6)+a.w*3.)*(.5+taumel*.9))*p.xy;p.yz=dreh(-neig+sin(t*1.7+a.w)*(.12+taumel*.5))*p.yz;p.xz=dreh(-sin(t*.7+a.w*5.)*(.35+taumel*.6))*p.xz;
 vec3 q=vec3(a.x+.35*sin(t*.8+a.w),a.y*.55+.28*sin(t*1.3+a.w*2.),a.z*1.25+.35*sin(t*.6+a.w*1.7))*streu+taumel*vec3(sin(t*3.1+a.w)*.4,sin(t*4.3+a.w*2.)*.35,0.);p+=q;p.xz=dreh(-ry)*p.xz;
 vec4 m=viewMatrix*vec4(p+o,1.);w_=w;d_=-m.z;gl_Position=projectionMatrix*m;}`,
      // Die Flughaut lässt ein wenig Mond durch, der Rumpf nicht
      fragmentShader: 'uniform vec3 dunst;varying float w_,d_;void main(){vec3 c=mix(vec3(.004,.004,.007),vec3(.020,.015,.022),smoothstep(.05,.4,w_));gl_FragColor=vec4(mix(c,dunst,1.-exp(-d_*.030)),gl_FragCoord.w);}' });
    const q = new THREE.Mesh(g, m); q.frustumCulled = false; O().gr.add(q); return { q, u: m.uniforms, ort: m.uniforms.o.value, weg() { q.parent?.remove(q); g.dispose(); m.dispose(); } };
  }
  const kurve = l => new THREE.CatmullRomCurve3(l.map(([x, y, z]) => new THREE.Vector3(x, y, z)));

  // Eine Fahrt: Der Schwarm folgt der Kurve, die Kamera hängt hinter ihm. zweiter: jemand, der es noch lernt
  function fahrt({ weg, sek, hinter = .13, zweiter, f = 50, blick, ende }) {
    const a = schwarm(), b = zweiter && schwarm({ zahl: 13, streu: .9, taumel: 1, gross: .9 }), c = kurve(weg), v = new THREE.Vector3(), d = new THREE.Vector3(); n = { l: [a, b].filter(Boolean), a, b, c, sek, hinter, t: 0, k: [0, 0, 0], z: [0, 0, 0], blick, ende, v, d }; G.pWeg = 1; G.ohneKasimir = true; setzen(0); const q = n; kamera({ p: () => q.k, z: () => q.z, f: hoch() ? f + 14 : f, atem: .02 }); K.bats();
  }
  function setzen(dt) {
    const q = n, k = Math.min(1, q.t / q.sek), u = q.hinter + (1 - q.hinter) * k, { v, d } = q; q.c.getPoint(u, q.a.ort); q.c.getTangent(u, d); q.a.u.ry.value = Math.atan2(d.x, d.z); q.a.u.neig.value = Math.asin(Math.max(-1, Math.min(1, d.y)));
    if (q.b) { q.b.ort.copy(q.a.ort).add(v.set(Math.sin(zeit * 1.9) * .9 + 1.4, Math.sin(zeit * 2.7) * .8 - .5, Math.cos(zeit * 1.3) * .7)); q.b.u.ry.value = q.a.u.ry.value + Math.sin(zeit * 2.1) * .5; q.b.u.neig.value = q.a.u.neig.value; }
    P.x = q.a.ort.x; P.z = q.a.ort.z; q.c.getPoint(Math.max(0, u - q.hinter), v); q.k[0] = v.x; q.k[1] = v.y + .7; q.k[2] = v.z; q.c.getPoint(Math.min(1, u + .06), v); const w = q.blick ? .55 * (1 - glatt(k * 1.25 - .25)) : 0; for (let i = 0; i < 3; i++) q.z[i] = v.getComponent(i) * (1 - w) + (w && q.blick[i]) * w;
  }
  const leer = () => { const o = O(); for (const e of o.fe.slice()) e.fig.weg(); o.fe.length = 0; };

  // Über den Krähenwald, dem Mond entgegen. Danach ist das Bild schwarz und man ist woanders
  function ueberWald(saetze, dann) {
    const s = A.S; K.bats(); A.finsterJetzt(1); G.fest = true; A.stickAus?.(); s.phase = 'nacht'; s.t = 0; s.wetter = 'klar'; s.nichtSpeichern = 1; O().begleiterWeg?.(); O().starte('welt', 'wald', [13, 17, Math.PI]); leer(); const X = i => O().X(i), Z = j => O().Zz(j); G.pWeg = 1;
    geladen(() => { A.schwarz(0); A.finster(0); fahrt({ sek: 8.5, weg: [[13, 1.2, 21], [13.2, 3.4, 18], [12.6, 5.8, 14.5], [13.5, 7.4, 10.5], [12.8, 8.8, 6.5], [13.2, 11.0, 2.5], [13, 14.2, -2]].map(([x, y, z]) => [X(x), y, Z(z)]) });
      folge(...saetze, [2.2, () => { A.finster(1); K.bats(); }], [.7, () => { ab(); delete s.nichtSpeichern; dann(); }]); });
  }
  // Hinunter: Der Schwarm zieht sich über einem Punkt zusammen, und dort steht wieder jemand. blick: dorthin schaut man zuerst
  function landen({ weg, sek = 4.6, x, z, zweiter, saetze = [], f, blick, dann }) {
    G.fest = true; G.pWeg = 1; A.finsterJetzt(1); geladen(() => { A.schwarz(0); A.finster(0); fahrt({ weg: [...weg, [x, 1.1, z]], sek, zweiter, f, blick, hinter: .30, ende: () => { K.husch?.(); K.thud(P); P.x = x; P.z = z; O().spritz(x, 1.1, z, 3, 30, 1.3); A.ruettel(.12); ab(); dann(); } }); folge(...saetze); });
  }
  function ab() { if (n) for (const q of n.l) q.weg(); n = null; G.pWeg = 0; G.ohneKasimir = false; }

  function schritt(dt, t) {
    zeit = t; if (!n) return; const q = n; if (!q.a.q.parent) return ab(); q.t += dt; setzen(dt); for (const e of q.l) { e.u.t.value = t; if (q.ende) e.u.streu.value = (e === q.b ? .9 : 1.7) * (1 - .85 * glatt((q.t - q.sek + 1.1) / 1.1)); }
    if ((q.fl = (q.fl || 0) - dt) < 0) { q.fl = A.rnd(.9, 1.6); K.husch?.(); } if (q.ende && q.t >= q.sek) q.ende();
  }
  return { ueberWald, landen, schwarm, schritt, ab, get n() { return n; } };
};
