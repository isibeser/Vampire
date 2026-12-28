if(window.FIGURFASSUNG!=='?v=26'&&location.search!=='?neu=26')location.replace(location.pathname+'?neu=26');
// Die erste Nacht: Abendessen, das Fenster, drei Funken, das Klopfen, der Gast, der Spiegel.
// Regel: Jeder Schreck hat eine Aufgabe, einen falschen Alarm und eine Stille vor sich, und das Schlimmste sieht man nicht kommen.
window.baueErsteNacht = function (A, G, H) {
  const { THREE, W, K, P, cv, szene, denkt, spaeter, mk } = A, { ged, du, sp, kamera, folge, fig, weg, wird, teil, puls, auf, wahl } = H, S = () => A.S, O = () => A.ort, M = () => H.m(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
  const Mo = (t, f) => sp('Mira', t, f), Fo = (t, f) => sp('Der Fremde', t, f), St = (t, f) => sp('Eine Stimme', t, f);
  // Maße der Stube: Tisch, Kerze, Haustür, Nordfenster, Ostfenster
  const TX = 0, TZ = 1.1, KX = .28, KZ = 1.1, KY = 1.3, TUER = { x: 5.5, z: -1.1 }, FENSTER = { x: 0, y: 1.69, z: -4.4 }, OST = { x: 5.5, z: 1.1 };
  let n = {}, t = 0;

  // ---------- Requisiten ----------
  // Glas mit Regen, zwei Atemflecken (f0 innen, f1 außen), Handabdruck und dem Spiegelbild der Kerze
  const GLAS = /* glsl */`varying vec2 p;uniform float t,hell,wisch,nass,warm;uniform vec4 f0,f1,hand,kerze;
float h1(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
float rn(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
vec2 tropf(vec2 q,float g,float lauf){vec2 z=q*vec2(g,g*.42);float sp=h1(vec2(floor(z.x),7.));z.y+=lauf*t*(.10+.8*sp*sp)+sp*9.;vec2 i=floor(z),f=fract(z)-.5;float r=h1(i);vec2 o=vec2(h1(i+3.)-.5,h1(i+9.)-.5)*.5,w=(f-o)*vec2(1.,2.38);float d=length(w),R=.09+.17*r,an=step(.42,r),ma=an*smoothstep(R,R*.72,d);
 float bahn=lauf*an*smoothstep(R*.55,0.,abs(w.x))*smoothstep(0.,.25,w.y)*smoothstep(1.3,.2,w.y)*.35;return vec2(max(ma,bahn),ma*(smoothstep(R*.5,0.,length(w-vec2(-.28,.38)*R))+.35*smoothstep(-.1*R,-R,w.y))+bahn*.18);}
float hauch(vec4 f,float k){vec2 d=(p-f.xy)/vec2(1.08,.86);float n=rn(p*17.+k)*.42+rn(p*41.+k)*.28+rn(p*150.)*.12;return smoothstep(1.,.28,length(d)/max(.001,f.z)+(n-.42)*.55)*f.w;}
float fing(vec2 q,vec2 a,vec2 b,float r){vec2 e=b-a,w=q-a;float k=clamp(dot(w,e)/dot(e,e),0.,1.),g=fract(k*2.999);r*=1.0+.20*sin(g*3.1416)+.10*step(.67,k);return smoothstep(r,r*.72,length(w-e*k)+(rn(q*140.)-.5)*.004)*mix(1.,.72,smoothstep(.10,.0,min(g,1.-g))*step(.05,k)*step(k,.95));}
void main(){vec2 a=tropf(p+1.3,30.,0.),b=tropf(p+3.7,15.,1.);float ma=max(a.x*.6,b.x)*nass,li=max(a.y*.7,b.y)*nass;vec3 c=vec3(.42,.50,.62)*li*hell;float al=max(.16,ma*.42);
 float i=hauch(f0,0.),s=smoothstep(0.,1.,wisch),yb=f0.y+.035*sin((p.x-f0.x)*9.)-.01;i*=1.-smoothstep(.075,.045,abs(p.y-yb))*smoothstep(0.,.03,(f0.x-f0.z*1.2+s*f0.z*2.6)-p.x)*(.88+.12*rn(p*vec2(9.,120.)));
 float o=hauch(f1,5.);vec3 nb=vec3(.40,.46,.54)*hell*.34+vec3(.42,.22,.09)*warm;float ne=max(i,o);c=mix(c,nb*(.88+.24*rn(p*310.)),ne*.92);al=max(al,ne*.80);
 if(hand.w>0.){float cr=cos(hand.z),sr=sin(hand.z);vec2 q=mat2(cr,-sr,sr,cr)*(p-hand.xy);float h=max(smoothstep(1.,.78,length((q-vec2(-.020,-.004))/vec2(.026,.044))+(rn(q*90.)-.5)*.3),smoothstep(1.,.78,length((q-vec2(.022,-.010))/vec2(.024,.040))+(rn(q*90.+4.)-.5)*.3));h=max(h,smoothstep(1.,.8,length((q-vec2(.0,.030))/vec2(.046,.015))+(rn(q*90.+8.)-.5)*.3));h=max(h,fing(q,vec2(-.030,.035),vec2(-.052,.125),.0115));h=max(h,fing(q,vec2(-.010,.045),vec2(-.016,.150),.0118));h=max(h,fing(q,vec2(.012,.045),vec2(.020,.146),.0118));h=max(h,fing(q,vec2(.032,.034),vec2(.054,.118),.0108));h=max(h,fing(q,vec2(.040,-.010),vec2(.092,.030),.0125));h=max(h*(.45+.75*rn(p*120.)),.30*smoothstep(.055,.0,abs(q.x))*smoothstep(-.30,-.03,q.y)*step(q.y,0.)*step(.55,rn(vec2(p.x*70.,3.))))*hand.w;c=mix(c,nb*1.25,h*.8);al=max(al,h*.72);}
 if(kerze.w>0.){vec2 d=(p-kerze.xy)*vec2(1.,.62);float r=length(d);c+=vec3(1.,.55,.20)*(exp(-r*r/(kerze.z*kerze.z))*1.6+exp(-r*r/(kerze.z*kerze.z*30.))*.12)*kerze.w;al=max(al,exp(-r*r/(kerze.z*kerze.z*4.))*.5*kerze.w);}
 gl_FragColor=vec4(c/max(al,.001),al);}`;
  function glas(x, y, z, ry, b, h) { const u = { t: { value: 0 }, hell: { value: 1 }, wisch: { value: 0 }, nass: { value: 1 }, warm: { value: .0 }, f0: { value: new THREE.Vector4(0, 0, .16, 0) }, f1: { value: new THREE.Vector4(0, 0, .2, 0) }, hand: { value: new THREE.Vector4(0, 0, 0, 0) }, kerze: { value: new THREE.Vector4(0, 0, .01, 0) } }, m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.ShaderMaterial({ name: 'glas', transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: GLAS })); m.material.userData.t = 1; m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 4; O().gr.add(m); (n.uhr = n.uhr || []).push(u.t); return u; }
  // Die Nacht vor der offenen Tür: fahler Dunst über dem Boden, Regen in Schleiern, und Blitze
  const NACHT = /* glsl */`varying vec2 p;uniform float t,blitz,vor;float h1(float v){return fract(sin(v*127.1)*43758.5453);}float n1(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);float a=h1(i.x+i.y*57.),b=h1(i.x+1.+i.y*57.),c=h1(i.x+i.y*57.+57.),d=h1(i.x+i.y*57.+58.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float regen(vec2 q,float g,float v){q.x+=q.y*.07;float s=floor(q.x*g),r=h1(s),y=fract(q.y*(.55+r*.5)+t*(v+r*1.6)+r*9.);return smoothstep(.42,.0,abs(fract(q.x*g)-.5))*smoothstep(.0,.02,y)*smoothstep(.22,.02,y)*step(.35,r);}
void main(){float re=regen(p,34.,3.4)*.5+regen(p+7.,19.,2.6)*.9;if(vor>.5){float a=re*.16;gl_FragColor=vec4(vec3(.42,.52,.62)*(1.+blitz*5.),a);return;}
 float y=p.y,du=smoothstep(2.3,.55,y)*(.55+.6*n1(p*vec2(1.1,2.)+vec2(t*.12,0.)));vec3 c=mix(vec3(.012,.018,.030),vec3(.13,.18,.24),du);float wald=.62+.30*n1(vec2(p.x*2.3,1.))+.22*n1(vec2(p.x*7.,3.));c*=mix(1.,.26,smoothstep(.02,-.02,y-wald)*smoothstep(.0,.35,y-.35));c=mix(c,vec3(.02,.027,.034),smoothstep(.36,.05,y));c+=vec3(.10,.13,.16)*re*.5;c+=vec3(.50,.62,.80)*blitz*(.35+du)*(.25+.75*smoothstep(-.02,.05,y-wald));gl_FragColor=vec4(c,1.);}`;
  function nachtTuer() { if (n.nacht) return; const u = { t: { value: 0 }, blitz: { value: 0 }, vor: { value: 0 } }, v = { ...u, vor: { value: 1 } }, bau = (x, b, uni, tr) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, 3.4), new THREE.ShaderMaterial({ name: 'nacht', uniforms: uni, transparent: !!tr, depthWrite: !tr, vertexShader: 'varying vec2 p;void main(){p=vec2(position.x,position.y+1.7);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NACHT })); m.material.userData.t = 1; m.position.set(x, 1.66, TUER.z); m.rotation.y = -Math.PI / 2; if (tr) m.renderOrder = 4; O().gr.add(m); return m; }; n.nacht = u; n.nachtM = [bau(6.94, 4.6, u), bau(5.75, 2, v, 1)]; (n.uhr = n.uhr || []).push(u.t); }
  // Ein Planspiegel. Was in weg steht, fehlt darin. Was in da steht, gibt es nur dort.
  function spiegel(x, y, z, ry, b, h) {
    const rt = new THREE.WebGLRenderTarget(384, Math.round(384 * h / b), { samples: 0 }), mat4 = new THREE.Matrix4(), g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.ShaderMaterial({ name: 'spiegel', uniforms: { b: { value: rt.texture }, M: { value: mat4 } }, vertexShader: 'uniform mat4 M;varying vec4 q;varying vec2 p;void main(){p=uv;q=M*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D b;varying vec4 q;varying vec2 p;float h1(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}float rn(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 u=q.xy/q.w;u+=(rn(p*7.)-.5)*.006;vec3 c=texture2D(b,u).rgb*vec3(.80,.86,.82);vec2 r=min(p,1.-p);float al=smoothstep(.0,.13,min(r.x,r.y)+(rn(p*19.)-.5)*.10);c=mix(c*.18+vec3(.004,.004,.003),c,al)*(.86+.2*rn(p*vec2(3.,31.)));gl_FragColor=vec4(c,1.);}' }));
    m.material.userData.t = 1; g.position.set(x, y, z); g.rotation.y = ry; g.add(m); O().gr.add(g); O().mesh(q => { q.k(3); for (const s of [-1, 1]) q.box(0x2a180d, s * (b / 2 + .05), 0, 0, .11, h + .22, .07).box(0x2a180d, 0, s * (h / 2 + .05), 0, b + .2, .11, .07).box(0x24150c, s * (b / 2 - .1), -h / 2 - .22, -.12, .07, .42, .34); }, x, y, z).rotation.y = ry;
    // Das Tuch, das ihn sonst verhängt, ist heruntergerutscht
    { const c = new THREE.PlaneGeometry(.62, 1.7, 14, 20), a = c.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / .62 + .5, v = .5 - a.getY(i) / 1.7; a.setXYZ(i, b / 2 + .10 - u * .34 * (1 - v * .55) - .05 * v, h / 2 + .10 - v * 1.75, .06 + .035 * Math.sin(u * 19 + v * 3) * (.3 + v) + .05 * v); } c.computeVertexNormals(); const q = new THREE.Mesh(c, W.kulisse.licht(new THREE.MeshStandardMaterial({ name: 'spiegeltuch', color: 0x8b8474, roughness: .95, side: THREE.DoubleSide }), { beide: 1 })); q.position.copy(g.position); q.rotation.y = ry; O().gr.add(q); }
    const cam = W.cam, vc = new THREE.PerspectiveCamera(), N = new THREE.Vector3(), q0 = new THREE.Vector3(), v0 = new THREE.Vector3(), zi = new THREE.Vector3(), up = new THREE.Vector3(), pl = new THREE.Plane(), cp = new THREE.Vector4(), qq = new THREE.Vector4(), e = { weg: [], da: [], takt: 0 };
    e.male = () => {
      m.updateMatrixWorld(true); q0.setFromMatrixPosition(m.matrixWorld); N.set(0, 0, 1).transformDirection(m.matrixWorld); cam.updateMatrixWorld(); const spiegele = v => v.addScaledVector(N, -2 * v.dot(N)); v0.setFromMatrixPosition(cam.matrixWorld).sub(q0); if (v0.dot(N) <= 0) return; spiegele(v0).add(q0); zi.set(0, 0, -1).transformDirection(cam.matrixWorld); spiegele(zi); up.set(0, 1, 0).transformDirection(cam.matrixWorld); spiegele(up); vc.position.copy(v0); vc.up.copy(up); vc.lookAt(v0.clone().add(zi)); vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
      mat4.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse.copy(vc.matrixWorld).invert()).multiply(m.matrixWorld);
      // Schräge Nahebene: die Wand hinter dem Spiegel stört nicht
      pl.setFromNormalAndCoplanarPoint(N, q0).applyMatrix4(vc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const E = vc.projectionMatrix.elements; qq.set((Math.sign(cp.x) + E[8]) / E[0], (Math.sign(cp.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); cp.multiplyScalar(2 / cp.dot(qq)); E[2] = cp.x; E[6] = cp.y; E[10] = cp.z + 1; E[14] = cp.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
      const R = W.ren, art = [], setz = (f, v) => { for (const g of [f?.g, f?.tuch?.m]) if (g) { art.push([g, g.visible]); g.visible = v; } }; for (const f of e.weg) setz(f, false); for (const f of e.da) setz(f, true); setz(P.fig, true); m.visible = false; const a = R.getRenderTarget(), s = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.clear(); R.render(W.scene, vc); R.setRenderTarget(a); R.shadowMap.autoUpdate = s; m.visible = true; for (const [g, v] of art) g.visible = v; };
    (n.muell = n.muell || []).push(() => rt.dispose()); return e;
  }
  // Er selbst, kopfüber vor der Scheibe
  function haenger() { const f = n.haeng = W.sk.grausig(W.neu('fremder'), { licht: [.05, .004, .002] }); f.tuchAn = false; if (f.tuch) f.tuch.m.visible = false; f.spiel('kopfunter', { neu: 1 }); f.g.rotation.set(0, 0, Math.PI); f.g.position.set(FENSTER.x + .06, FENSTER.y + 1.98, FENSTER.z - .34); W.sk.miene(f, { lider: 1, laecheln: 1.1 }); (n.muell = n.muell || []).push(() => f.weg()); return f; }
  // Der lose Fensterladen, Angel links außen. a: 0 zu, 2,4 weit offen
  function laden() { const g = new THREE.Group(), m = O().mesh(b => { b.k(3); for (let i = 0; i < 4; i++) b.box([0x2a1c12, 0x231710, 0x2e1f14, 0x261910][i], .078 + i * .152, 0, 0, .148, 1.0, .032); for (const y of [-.32, .32]) b.box(0x1c120b, .31, y, .026, .58, .09, .03); }, 0, 0, 0); g.position.set(FENSTER.x - .63, FENSTER.y, FENSTER.z - .14); g.add(m); O().gr.add(g); return { g, a: 1.5, v: 0, z: 1.5, lose: 1, takt: 1.4 }; }

  // Räumt auf, sobald der Raum wechselt
  function frisch() { for (const f of n.muell || []) try { f(); } catch (e) { } if (n.spiegel) n.spiegel = null; n = { gr: O().gr, uhr: [], muell: [] }; }
  function raum(o) { O().setze('heim', o); frisch(); G.fest = true; G.sepia = 0; }
  // Licht der Stube: nur die Kerze auf dem Tisch. v: Helligkeit, 0 ist aus
  function kerze(v, o = {}) { const F = W.kulisse.flamme; Object.assign(F, { x: KX, z: KZ, r: .9, nah: v, fern: o.fern ?? 0, nx: o.nx || 0, nz: o.nz || 0 }); if (!n.kerze) n.kerze = O().lampe(KX - .20, KY + .10, KZ, 0xffa04a, 0, 9); n.kerze.int = 1.7 * v * (o.stark ?? 1); n.kerze.aus = v <= .01; A.lichtNeu(); }
  // Ein warmes Schauspielerlicht, das nur ein Gesicht trifft
  function vor(x, y, z, int, weit = 2.6) { const l = n.vor ||= O().lampe(x, y, z, 0xffa04a, 0, weit); l.x = x; l.y = y; l.z = z; l.int = int; l.range = weit; l.aus = int <= .01; A.lichtNeu(); }
  const buehne = (o = {}, tempo = 2.4, jetzt) => A.buehne({ karte: .14, lampe: .12, mond: .17, umgeb: .20, ...o }, tempo, jetzt);

  // ---------- 1. Das Abendessen ----------
  const sitzP = () => { P.x = TX - 1.12; P.z = TZ; P.ry = Math.PI / 2; P.fig.spiel('sitzen', { neu: 1 }); P.py = .06; };
  function hocker() { for (const x of [-1.15, 1.15]) O().mesh(b => { b.k(3).box(0x4b3524, 0, .5, 0, .5, .07, .5); for (const a of [-.19, .19]) for (const c of [-.19, .19]) b.box(0x3b2a1f, a, .24, c, .06, .48, .06); }, TX + x, 0, TZ); O().mesh(b => { for (const s of [-1, 1]) b.k(6).add(new THREE.CylinderGeometry(.17, .12, .03, 20), 0x8f8872, s * .62, 0, .02); b.k(3).add(new THREE.SphereGeometry(1, 12, 9), 0x5a3418, .60, .035, .0, 0, 0, 0, .09, .04, .07).add(new THREE.SphereGeometry(1, 12, 9), 0x4c5028, .68, .035, .06, 0, 0, 0, .05, .035, .05); }, TX, .98, TZ); O().mesh(b => b.k(3).box(0x4a2716, 0, 0, 0, .3, .2, .24).box(0x5e341e, 0, .16, -.12, .3, .24, .03, -.3).k(8).add(new THREE.CylinderGeometry(.05, .05, .2, 14), 0x9a7a38, 0, .13, 0, 0, 0, Math.PI / 2), TX - .66, 1.0, TZ + .44); }
  const aufSie = (o = {}) => () => { const e = M().mira; kamera({ p: () => [TX - .52, 1.27, TZ + .46], z: () => [e.x, 1.235, TZ + .10], f: 27, atem: .003, ...o }); }, aufIhn = (o = {}) => () => kamera({ p: () => [TX + .55, 1.40, TZ + .42], z: () => [P.x, 1.16, TZ + .06], f: 27, atem: .003, ...o });
  function abend() {
    const s = S(), m = M(); s.phase = 'nacht'; s.wetter = 'sturm'; A.schwarz(1.8); auf(3); s.f.abend = 1; raum([2, 2, 1.2]); hocker(); sitzP(); const e = m.mira; e.x = TX + 1.12; e.z = TZ; e.ry = -Math.PI / 2; e.blick = P; e.hoehe = .06; e.fig.spiel('sitzen'); buehne({}, 9, 1); kerze(.72); A.finsterJetzt(0); A.warm('fremder');
    // Draußen steht schon jemand. Er kommt erst, wenn die Kamera auf ihr liegt
    const f = m.fremd = fig('fremder', 5, 3, { ry: -Math.PI / 2, geist: 1 }); f.x = 6.05; f.z = OST.z + .05; f.fig.g.visible = false; f.hoehe = -.13; f.blick = null; n.zeig = v => { f.fig.g.visible = !!v; f.fig.neig = v === 2 ? .9 : 0; if (v === 2) f.x = 5.86; };
    n.zeig(0); kamera({ p: () => [TX + .5 * Math.sin(t * .05), 1.66, TZ + 3.1 - Math.min(.7, t * .03)], z: () => [TX, 1.16, TZ], f: 36, atem: .004 });
    folge([.4, () => K.spieluhr(null, 11)], [3.7, () => szene([Mo('Sieben Jahre, und du hörst beim Essen immer noch den Uhren zu.', aufSie()), du('Du isst ja gar nichts.', aufIhn()), Mo('Ich habe beim Kochen genascht. Wie immer.', () => { n.zeig(1); aufSie()(); G.hinweis('teller', 1); }), du('Und der Knoblauch an der Tür?', aufIhn()), Mo('Weg. Er roch so.', () => { n.zeig(2); aufSie({ f: 24 })(); G.hinweis('knoblauch', 1); }), du('In Moorbach fehlen elf Leute, Mira.', aufIhn()), Mo('Ich weiß. Und alle elf haben selbst aufgemacht.', () => { n.zeig(0); aufSie()(); }), Mo('Wenn ich morgen fehle, suchst du mich dann?')], () => wahl('Mira', 'Sie fragt es leicht. Sie sieht dich dabei nicht an.', [['„Bis ans Ende. Und dann noch eine Straße weiter.“'], ['„Du findest ohne mich nicht einmal zum Markt.“'], ['„Frag so etwas nicht.“']], k => { s.f.schwur = 'abc'[k]; if (!k) mk(5); weg(m.fremd); m.fremd = null; szene([Mo(['Das merke ich mir.', 'Dann muss ich mich wohl von dir finden lassen.', 'Nein. Du hast recht.'][k], aufSie()), Mo('Der Fensterladen klappert wieder. Machst du ihn von drinnen fest?', () => K.laeden(FENSTER, .5))], fenster); }))]);
  }

  // ---------- 2. bis 5. Das Fenster ----------
  function fenster() {
    const e = M().mira; n.teil = 'fenster'; n.laden = laden(); n.glas = glas(FENSTER.x, FENSTER.y, FENSTER.z - .045, 0, 1.22, .92); n.glas.hell.value = .55; P.fig.los(); P.py = 0; P.x = TX - .25; P.z = TZ - 1.15; P.ry = Math.PI; cv.yaw = .12; cv.pitch = .16; kamera(); G.fest = false; e.blick = P; A.hud(); A.sag(matchMedia('(pointer:coarse)').matches ? 'Links ziehen, um zu gehen. Geh ans Fenster.' : 'WASD gehen, E handeln. Geh ans Fenster.', 5); n.ruf = 22; n.tuerT = 0;
    G.stelle(3, .75, 'Den Laden festmachen', amGlas, { w: 2.1, erst: 1, wenn: () => n.teil === 'fenster' && n.schreck1 });
  }
  function amGlas() {
    n.teil = 'glas'; const l = n.laden, g = n.glas, e = M().mira; G.fest = true; P.x = FENSTER.x; P.z = FENSTER.z + .95; P.ry = Math.PI; kerze(.75); g.kerze.value.set(-.31, -.13, .012, .5); buehne({ karte: .03, lampe: .0, mond: .22, umgeb: .12 }, 1.2);
    const nah = (o = {}) => kamera({ p: () => [FENSTER.x + .04, 1.64, FENSTER.z + 1.02], z: () => [FENSTER.x + .02, 1.685, FENSTER.z], f: 40, ich: 1, atem: .004, weich: 2.4, ...o }); nah();
    e.los?.(); folge([.5, () => { K.riegel(FENSTER); l.lose = 0; l.z = 2.35; }], [1.1, () => { K.stille(0); G.stumm = 1; n.still = 1; }],
      [1.3, () => { K.scheibe(0); n.f0 = 1; }], [2.3, () => { n.f0 = 0; }], [.9, () => { K.scheibe(0); n.f0 = 1; }],
      // Der zweite Fleck, außen, eine Handbreit höher
      [2.0, () => { K.scheibe(1, FENSTER); n.f1 = 1; }], [2.6, () => A.tat('Über die Scheibe wischen', () => { n.wisch = 1; K.husch(); folge([.9, () => { nah({ f: 30, weich: .9 }); K.heart(.8); }], [.5, () => szene([ged('Mein Fleck ist weg. Der andere sitzt außen.')], () => { n.f1 = 0; folge([1.5, () => K.atem(.6)], [1.1, () => szene([ged('Er verblasst. Dahinter ist nur die Nacht.')], umdrehen)]); })]); })]);
  }
  // Er dreht sich um und atmet aus. Über seiner Schulter hing es die ganze Zeit
  function umdrehen() {
    const f = haenger(), g = n.glas; g.f0.value.w = g.f1.value.w = 0; n.f0 = n.f1 = 0; P.z = FENSTER.z + 1.02; P.x = FENSTER.x - .16; P.ry = .22; P.fig.los(); kerze(.9); g.hell.value = .35; g.kerze.value.w = 0; A.lichtNeu(); n.offen = 0;
    if (!n.vor) n.vor = O().lampe(.35, 1.35, FENSTER.z + 1.9, 0xffa04a, 3.4, 4); kamera({ p: () => [FENSTER.x + .36, 1.60, FENSTER.z + 2.25 - Math.min(.35, (n.zug = (n.zug || 0) + .0016))], z: () => [FENSTER.x + .02, 1.66, FENSTER.z + .4], f: 31, atem: .003 });
    // Sieht der Spieler es, bevor er weitertippt? Die Augen gehen nach anderthalb Sekunden auf
    folge([1.6, () => { n.offen = 1; }]); spaeter(.5, () => szene([du('Da war nichts, Mira.', () => K.atem(.8))], schlag));
  }
  function schlag() {
    const f = n.haeng; n.offen = 1; W.sk.miene(f, { lider: 0, laecheln: 1.7 }); n.glas.hand.value.set(.19, .10, Math.PI - .35, 1); K.glas(FENSTER, 1.2); A.ruettel(1); kamera({ p: () => [FENSTER.x + .05, 1.70, FENSTER.z + .62], z: () => [FENSTER.x + .05, 1.72, FENSTER.z - .3], f: 46, ich: 1 }); if (n.vor) { n.vor.x = .1; n.vor.y = 1.25; n.vor.z = FENSTER.z + .5; n.vor.int = 3.2; A.lichtNeu(); }
    spaeter(.24, () => A.schreck('fremder', null, true, { roll: Math.PI, dauer: 1.2, weg: () => { G.stumm = 0; dunkel(); } }));
  }

  // ---------- 6. und 7. Dunkelheit, drei Funken ----------
  function dunkel() {
    const s = S(), m = M(); if (!s.f.nachts) { s.f.nachts = 1; A.speichern(); } s.phase = 'nacht'; s.wetter = 'sturm'; A.stickAus?.(); raum([2, 2, 1.2]); hocker(); sitzP(); const e = m.mira; e.fig.g.visible = false; e.x = 4.62; e.z = TUER.z + .02; e.ry = Math.PI / 2; e.blick = null; n.miraWeg = 1; K.stille(0); buehne({ karte: 0, lampe: 0, mond: .10, umgeb: .03 }, 9, 1); kerze(0); A.finsterJetzt(1); nachtTuer(); for (const q of n.nachtM) q.visible = false; m.auf = O().tu.find(q => q.c === 'Е');
    const blick = (o = {}) => kamera({ p: () => [TX - .92, 1.42, TZ + .16], z: () => [4.6, 1.22, TUER.z + .1], f: 46, ich: 1, atem: .008, ...o }); blick(); puls(1.1);
    folge([1.7, () => szene([Mo('Hast du das Fenster zu?')], () => { puls(0); blick({ z: () => [TX + 1.15, 1.22, TZ + .02], f: 50 }); folge([.5, () => { A.finsterJetzt(0); A.tat('Feuer schlagen', funke1); }]); })]);
    const licht = (sek, dann) => { K.zunder(P); const l = n.funke ||= O().lampe(TX - .5, 1.2, TZ + .05, 0xffb466, 0, 9); l.aus = 0; l.int = 15; A.lichtNeu(); W.blut.funken(TX - .42, 1.12, TZ + .02, 16, [3, 1.7, .6], .6, .32); buehne({ karte: .26, lampe: 0, mond: .2, umgeb: .2 }, 99, 1); spaeter(sek, () => { l.aus = 1; l.int = 0; A.lichtNeu(); buehne({ karte: 0, lampe: 0, mond: .10, umgeb: .03 }, 99, 1); dann(); }); };
    // Erster Funke: ihr Stuhl ist leer
    function funke1() { licht(.24, () => folge([.8, () => { denkt('Ihr Stuhl ist leer.', 1.8); }], [.9, () => { K.riegel(TUER); blick({ weich: 1.6 }); }], [.7, () => { K.creak(TUER); S().wetter = 'sturm'; K.stille(1); }], [.6, () => A.tat('Noch einmal', funke2)])); }
    // Zweiter Funke: die Haustür steht offen. Draußen ist niemand
    function funke2() { const d = m.auf; if (d) { d.zwang = 1; d.auf = .97; } for (const q of n.nachtM) q.visible = true; spaeter(.08, () => licht(.26, () => folge([.7, () => { K.heart(1); }], [.8, () => { K.stille(0); K.door(TUER); }], [.9, () => { K.riegel(TUER); if (d) { d.zwang = 0; d.auf = 0; } for (const q of n.nachtM) q.visible = false; }], [.7, () => A.tat('Noch einmal', funke3)]))); }
    // Dritter Funke: die Kerze brennt, die Tür ist zu, und sie steht davor
    function funke3() { n.miraWeg = 0; e.fig.g.visible = true; K.zunder(P); W.blut.funken(TX - .42, 1.12, TZ + .02, 16, [3, 1.7, .6], .6, .32); K.flamme(); n.auf = .01; buehne({ karte: .06, lampe: 0, mond: .2, umgeb: .14 }, 1.6);
      folge([1.5, () => { vor(3.3, 1.9, TUER.z + 1.2, 8); kamera({ p: () => [2.2, 1.46, TUER.z + .75], z: () => [4.55, 1.42, TUER.z], f: 30, atem: .004 }); G.hinweis('tuer', 1); }], [1.1, () => szene([du('Mira. Komm weg von der Tür.'), Mo('Gleich klopft es.')], klopfen)]); }
  }

  // ---------- 8. Das Klopfen ----------
  function klopfen() {
    const e = M().mira, tuer = (o = {}) => () => kamera({ p: () => [1.6, 1.34, TUER.z + 1.15], z: () => [5.2, 1.36, TUER.z], f: 30, atem: .003, weich: 1.2, ...o });
    folge([1.6, () => K.knock(1, TUER)], [1.0, () => K.knock(1, TUER)], [1.0, () => { K.knock(1, TUER); tuer()(); }], [1.4, () => szene([St('Verzeihen Sie die Stunde. Ich habe Licht gesehen.'), du('Es brennt nur eine Kerze.', aufIhnTuer), St('Ja. Mehr braucht es nicht.', tuer({ f: 24 }))], () => wahl('Vor der Tür', 'Draußen prasselt der Regen. Nur vor der Tür ist es still.', [['„Wer sind Sie?“'], ['„Gehen Sie. Wir machen nicht auf.“'], ['Schweigen']], k => { S().f.antwort = 'abc'[k]; szene([St(['Jemand, der friert. Wie Ihr Mann, Mira.', 'Das sagen alle zuerst. Ihr Mann friert, Mira.', 'Er hält den Atem an. Ihr Mann friert, Mira.'][k]), Mo('Woher kennen Sie meinen Namen?', () => kamera({ p: () => [4.25, 1.50, TUER.z + .95], z: () => [e.x, 1.44, e.z], f: 26, atem: .003 })), St('Sie haben ihn mir gesagt. Letzte Woche. Im Schlaf.', () => { K.whisper(TUER); }), St('Darf ich eintreten?', tuer({ f: 20 }))], nein); }))]);
  }
  const aufIhnTuer = () => kamera({ p: () => [TX + .40, 1.36, TZ - .18], z: () => [P.x, 1.18, TZ], f: 26, atem: .004 });
  // Nein sagen. Es kommt kein Ton
  function nein() { aufIhnTuer(); A.blatt('<h2>Darf ich eintreten?</h2>' + A.opt('n', '„Nein.“') + A.opt('n', '„Nein!“') + A.opt('n', '„NEIN!“', '', 'red'), () => { A.zu(); K.hauch(P); P.fig.modell && (P.fig.modell.form.kiefer = .8); A.weh(.25); spaeter(1.1, () => { if (P.fig.modell) P.fig.modell.form.kiefer = 0; szene([ged('Mein Mund bewegt sich. Es kommt kein Ton.')], () => { kamera({ p: () => [4.2, 1.52, TUER.z + .9], z: () => [M().mira.x, 1.45, M().mira.z], f: 22, atem: .003 }); spaeter(.6, () => szene([Mo('Kommen Sie herein.')], gast)); }); }); }); }

  // ---------- 9. Der Gast ----------
  function gast() {
    const m = M(), d = m.auf ||= O().tu.find(q => q.c === 'Е'); let e = m.mira; const ohr = () => [TX - .92, 1.36, TZ + .16]; K.riegel(TUER); e.ziel = null;
    folge([.5, () => { weg(e); e = m.mira = fig('frauleer', 4, 2, { ry: .4 }); e.x = 4.2; e.z = TUER.z - 1.25; e.fig.spiel('hypnose'); e.blick = null; for (const q of n.nachtM) q.visible = true; if (d) { d.tempo = .42; d.zwang = 1; } K.door(TUER); const f = m.fremd = fig('fremder', 5, 2, { ry: -Math.PI / 2, geist: 1, gleitet: 1 }); f.x = 6.35; f.z = TUER.z; f.fig.spiel('gebueckt', { neu: 1 }); f.blick = null; kerze(.55); buehne({ karte: .035, lampe: 0, mond: .2, umgeb: .07 }, 1.4); kamera({ p: ohr, z: () => [5.6, 1.22, TUER.z], f: 40, ich: 1, atem: .006 }); }],
      [2.5, () => { K.stille(1); blitz(1.4); K.donner(.9); }], [1.1, () => { puls(1); kamera({ p: ohr, z: () => [5.6, 1.36, TUER.z], f: 24, ich: 1, atem: .006, weich: .8 }); }], [1.5, () => blitz(.8)],
      // Lautlos herein, und erst drinnen wird er groß
      [.9, () => { const f = m.fremd; K.stille(0); f.tempo = .85; f.ziel = [4.05, TUER.z + .15]; f.da = () => { f.ry = -Math.PI / 2; }; kamera({ p: ohr, z: () => [f.x, 1.40, f.z], f: 30, ich: 1, atem: .008, weich: 1.6 }); }],
      [2.9, () => { const f = m.fremd; f.fig.los(); f.blick = { x: TX - 1.1, z: TZ }; K.gelenk(f, 7); K.knarren(f); if (d) { d.zwang = 0; } }], [1.9, () => { K.riegel(TUER); for (const q of n.nachtM) q.visible = false; puls(0); }],
      [.5, () => szene([Fo('Danke, Mira.', () => { vor(3.1, 1.25, TUER.z + .95, 9); kamera({ p: () => [2.0, 1.62, TUER.z + .75], z: () => [m.fremd.x, 1.76, m.fremd.z], f: 26, atem: .003 }); }), du('Sie sind ja gar nicht nass.', aufIhnTuer), Fo('Der Regen ist höflich zu mir.', () => kamera({ p: () => [2.35, 1.72, TUER.z + .55], z: () => [m.fremd.x, 1.74, m.fremd.z], f: 19, atem: .003 }))], tisch)]);
  }
  const blitz = v => { n.blitz = v; A.blitz(v * .5); };

  // ---------- 10. Der Spiegel ----------
  function tisch() {
    const m = M(), f = m.fremd, e = m.mira; A.lid(1, 5); folge([.45, () => {
      f.ziel = null; f.fig.los(); f.x = TX + 1.14; f.z = TZ; f.ry = -Math.PI / 2; f.blick = null; f.hoehe = -.02; f.fig.spiel('sitzen', { neu: 1 }); e.x = -2.75; e.z = 2.15; e.ry = Math.PI / 2; e.blick = null; kerze(1); buehne({ karte: .05, lampe: 0, mond: .2, umgeb: .12 }, 9, 1);
      const q = n.spiegel = spiegel(2.75, 1.32, TZ + .30, -Math.PI / 2, 1.34, 1.62), z = n.magd = W.neu('magd'); q.weg = [f.fig, e.fig]; q.da = [z]; z.g.position.set(e.x, 0, e.z); z.g.rotation.y = Math.PI / 2; z.spiel('hypnose', { neu: 1 }); z.g.visible = false; haube(z); n.muell.push(() => z.weg()); A.lid(0, 5); gegenueber()(); }],
      [1.0, () => szene([Fo('Sie bauen Uhren. Dann verstehen Sie etwas vom Warten.', gegenueber()), Fo('Elf Töne, und dann bleibt sie stehen. Das kenne ich.', () => { K.spieluhr(null, 4); }), du('Was wollen Sie?', aufIhnGast), Fo('Gesellschaft.', gegenueber({ f: 30 }))], () => { K.stille(0); kamera({ p: auge, z: () => [2.75, 1.30, TZ + .42], f: 26, ich: 1, atem: .004, weich: 1.1 }); spaeter(2.0, () => szene([ged('Der Spiegel. Sie hängt ihn immer zu. Wegen der Motten.', () => G.hinweis('spiegel', 1)), ged('Ich sitze darin allein am Tisch.', () => K.heart(1)), ged('Und hinter mir steht eine Magd in Schwarz.')], leererStuhl)); })]);
  }
  const auge = () => [TX - .98, 1.40, TZ + .46], gegenueber = (o = {}) => () => kamera({ p: auge, z: () => [TX + 1.14, 1.20, TZ + .10], f: 36, ich: 1, atem: .004, ...o }), aufIhnGast = () => kamera({ p: () => [TX + .55, 1.40, TZ - .42], z: () => [P.x, 1.17, TZ - .02], f: 26, atem: .004 });
  // Eine Leinenhaube: vorn ein glatter Streifen, hinten in Falten gelegt
  function haube(z) {
    const g = new THREE.SphereGeometry(1, 64, 26, 0, 6.2832, 0, 1.78), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), q = a.getZ(i), w = Math.atan2(x, q), h = Math.max(0, Math.min(1, (.35 - q) * 1.3)), f = 1 + h * (.035 * Math.sin(w * 17 + y * 2) + .022 * Math.sin(w * 31)) + .05 * h * Math.max(0, .5 - y) + (y < -.12 ? .05 : 0); a.setXYZ(i, x * f, y * (1 - .06 * h), q * f - .10 * h * Math.max(0, y)); }
    g.computeVertexNormals(); const k = new THREE.Mesh(g, W.kulisse.licht(new THREE.MeshStandardMaterial({ name: 'haube', color: 0x8d8674, roughness: .95, side: THREE.DoubleSide }), { beide: 1 })); k.scale.set(.110, .114, .124); k.position.set(0, .090, -.028); k.rotation.x = -.42; z.kn[4].add(k);
  }

  // ---------- 11. Der leere Stuhl ----------
  function leererStuhl() {
    const m = M(), f = m.fremd, e = m.mira; kamera({ p: () => [e.x + .95, 1.50, e.z - .22], z: () => [e.x, 1.47, e.z], f: 24, atem: .002 }); K.sog(2.2);
    folge([2.1, () => { f.fig.g.visible = false; f.x = -9; f.hoehe = -20; K.stille(0); gegenueber({ f: 34 })(); }], [1.5, () => { K.ohr(-1, 1); }], [1.4, () => szene([Fo('Schlafen Sie, Uhrmacher.', () => { K.whisper(P); n.kopf = -.55; }), Fo('Morgen ist alles wie immer. Nur ohne sie.')], () => {
      // Im Spiegel neigt sich der eigene Kopf, von niemandem gehalten. Dann neigt sich die Flamme
      kamera({ p: auge, z: () => [2.75, 1.40, TZ + .42], f: 21, ich: 1, atem: .002, weich: 1.6 }); n.kopf = -1.5; K.ohr(-1, 1); puls(.9);
      folge([1.5, () => { kamera({ p: () => [KX + .10, 1.36, KZ + .62], z: () => [KX - .12, 1.33, KZ], f: 24, atem: 0 }); n.neig = 1; K.hauch(P); }], [1.5, () => { K.schluck(); A.weh(.35); }], [.9, () => { n.aus = 1; K.bite(); }], [.5, () => { A.lid(1, 9); A.finsterJetzt(1); puls(0); K.bell(1); }], [1.8, leer]); }) ]);
  }

  // ---------- Ihr Platz ist leer ----------
  function leer() {
    const m = M(), q = S().f; weg(m.fremd); weg(m.mira); m.fremd = m.mira = null; q.leer = 1; q.lat = 1; auf(3, 2); raum([2, 2, 1.2]); hocker(); sitzP(); for (const e of [...O().npcs]) weg(e); nachtTuer(); const d = m.auf = O().tu.find(z => z.c === 'Е'); if (d) { d.zwang = 1; d.auf = .97; } buehne({ karte: .10, lampe: .12, mond: .55, umgeb: .3 }, 9, 1); kerze(0); n.kopf = 0; P.fig.neig = 0; K.stille(1); A.finsterJetzt(0); A.schwarz(0);
    kamera({ p: auge, z: () => [4.8, 1.15, TUER.z + .3], f: 46, ich: 1, atem: .012 }); A.lid(1, 9, 1); folge([.3, () => { A.lid(.12, .8); blitz(1); }], [1.5, () => { K.donner(.8); denkt('Ihr Platz ist kalt. Die Tür steht offen.', 2.4); }], [1.5, () => A.tat('Ihr nach!', () => { P.fig.los(); P.py = 0; P.x = TX - 1.2; P.z = TZ - 1.2; P.ry = Math.PI / 2; cv.yaw = -Math.PI / 2 + .2; kamera(); G.fest = false; /* Die Tür bleibt offen und ist das Hellste im Raum: Dort geht es hinaus */ { const l = O().lampe(TUER.x - .5, 1.75, TUER.z, 0x9dbbe6, 11, 7); l.wichtig = 9; } buehne({ karte: .95, lampe: .7, mond: 1, umgeb: 1.6 }, 1.4); K.clank(); A.lichtNeu(); denkt('Der Hals pocht. Es regnet auf den Boden.', 2.6); A.speichern(); A.sag(matchMedia('(pointer:coarse)').matches ? 'Links ziehen, um zu gehen. Weit ziehen, um zu rennen.' : 'WASD gehen, E handeln, Leertaste schlagen, Umschalt ausweichen.', 5); })]);
  }

  // ---------- Jeder Augenblick ----------
  function schritt(dt, zeit) {
    if (!n.gr) return; if (n.gr !== O().gr) { for (const f of n.muell || []) try { f(); } catch (e) { } n = {}; return; } t = zeit; for (const u of n.uhr) if (!n.still || u !== n.glas?.t) u.value += dt; else u.value += dt * .06;
    const m = M(); if (n.blitz > 0) { n.blitz = Math.max(0, n.blitz - dt * 3.2); if (n.nacht) n.nacht.blitz.value = n.blitz * (.6 + .4 * Math.sin(n.blitz * 40)); } if (n.miraWeg && m.mira) m.mira.fig.g.visible = false;
    if (n.auf && n.auf < 1) { n.auf = Math.min(1, n.auf + dt * 1.1); kerze(n.auf * n.auf); }
    if (n.neig && n.neig < 3) { n.neig += dt * .8; const k = n.aus ? Math.max(0, 1 - (n.ausT = (n.ausT || 0) + dt) * 4) : 1; kerze(k * (1 - .25 * glatt(n.neig - 1)), { nx: -1.5 * glatt((n.neig - 1) * .9), nz: .15 }); }
    if (n.kopf != null) P.fig.neig += (n.kopf - P.fig.neig) * Math.min(1, dt * 1.4);
    const l = n.laden; if (l) { if (l.lose) { l.takt -= dt; if (l.takt < 0) { l.takt = 1.6 + Math.random() * 1.5; l.v = -7; } l.v += (1.45 + .3 * Math.sin(t * 1.7) - l.a) * dt * 9 - l.v * dt * 1.8; l.a += l.v * dt; if (l.a < .04) { l.a = .04; if (l.v < -2) { const nah = Math.hypot(P.x - FENSTER.x, P.z - FENSTER.z); K.laeden(FENSTER, nah < 2.9 && !n.schreck1 ? 1.3 : .55); if (n.teil === 'fenster' && nah < 2.9 && !n.schreck1) falsch(); } l.v = Math.abs(l.v) * .35; } } else l.a += (l.z - l.a) * Math.min(1, dt * 3); l.g.rotation.y = l.a; if (n.teil === 'fenster' && !n.schreck1 && Math.hypot(P.x - FENSTER.x, P.z - FENSTER.z) < 2.7 && l.takt > .1) l.takt = .1; }
    const g = n.glas; if (g) { const a = g.f0.value, b = g.f1.value, zu = (v, z, k) => v + (z - v) * Math.min(1, dt * k); a.set(.0, -.075, .15 + .03 * a.w, zu(a.w, n.f0 ? 1 : 0, n.f0 ? 2.2 : .8)); b.set(.10, .115, .17 + .05 * b.w, zu(b.w, n.f1 ? 1 : 0, n.f1 ? 1.1 : .55)); if (n.wisch) g.wisch.value = Math.min(1, g.wisch.value + dt * 1.5); g.nass.value = zu(g.nass.value, n.still ? .75 : 1, 1); }
    if (n.teil === 'fenster') { const k = clamp((P.z + 3.4) / 3.2, 0, 1), d = 2.75 - Math.hypot(P.x - TUER.x, P.z - TUER.z); buehne({ karte: .66 + .10 * k, lampe: .45 + .10 * k, mond: .80, umgeb: 1.35 }, 2); if (d > 0) { const a = Math.atan2(P.x - TUER.x, P.z - TUER.z); P.x += Math.sin(a) * d; P.z += Math.cos(a) * d; if (n.tuerT <= 0 && !A.sz) ruf('Nicht hinaus. Der Laden geht vom Fenster aus zu.'); } n.tuerT -= dt; if (!A.sz && (n.ruf -= dt) <= 0) ruf('Am Fenster, Liebster. Da, wo es blau hereinscheint.'); }
    const h = n.haeng; if (h) { h.anim(dt, 0, t); const q = h.lidT = (h.lidT ?? 1) + ((n.offen ? 0 : 1) - (h.lidT ?? 1)) * Math.min(1, dt * 5); W.sk.miene(h, { lider: q, laecheln: 1.1 + .6 * (1 - q) }); h.modell?.uni.hLicht?.value.set(.05 + .28 * (1 - q), .004 + .02 * (1 - q), .002 + .008 * (1 - q)); } const z = n.magd; if (z) z.anim(dt, 0, t); const s = n.spiegel; if (s && G.kam && (s.takt ^= 1)) s.male();
  }
  // Falscher Alarm: der Laden schlägt gegen das Glas. Sie lacht. Es ist der einzige Witz der Nacht
  function falsch() { n.schreck1 = 1; A.ruettel(.7); A.kick(.8); P.fig.spiel('treffer', { neu: 1 }); K.gasp(); spaeter(.9, () => { P.fig.los('treffer'); szene([Mo('Sieben Jahre. Und er kriegt dich jedes Mal.')], null, { mono: 1 }); }); }
  // Wer zur Tür läuft oder sich verirrt, den ruft Mira ans Fenster
  function ruf(t) { n.tuerT = 14; n.ruf = 28; szene([Mo(t)], null, { mono: 1 }); }
  return { abend, nachtwache: dunkel, schritt, fenster, amGlas, umdrehen, klopfen, gast, tisch, leererStuhl, leer, get n() { return n; }, haube, glas };
};
