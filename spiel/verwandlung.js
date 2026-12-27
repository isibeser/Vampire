// Die Verwandlung in der Gruft: der Griff, neun Einstellungen am Boden, drei Schlucke, was in seinem Blut mitschwimmt, Mira läuft, der letzte Blick.
// Regel: Der Spieler darf sich immer wehren. Es nützt nichts, aber den Moment des Schluckens bestimmt er selbst.
window.baueVerwandlung = function (A, G, H) {
  const { THREE, W, K, P, cv, szene, denkt, spaeter } = A, { ged, du, sp, kamera, folge, weg, wird, teil, puls, begraben } = H, O = () => A.ort, M = () => H.m(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
  const Fo = (t, f) => sp('Der Fremde', t, f), pos = (i, j) => [O().X(i), O().Zz(j)], v1 = new THREE.Vector3();
  let n = {}, t = 0;
  const buehne = (o = {}, tempo = 2.4, jetzt) => A.buehne({ karte: .16, lampe: .14, mond: .10, umgeb: .20, ...o }, tempo, jetzt);
  // Orte: K0 der Kopf des Liegenden, KE die Kerze am Boden
  const kopf = () => [P.x, .19, P.z - .65], KE = () => [P.x + .62, P.z - 1.22];

  // ---------- Die Kerze auf dem Boden ----------
  const FLAMME = 'varying vec2 p;uniform float t,an,schwarz,zug;float h(float v){return fract(sin(v*91.7)*437.5);}float n1(float v){float i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}void main(){float y=p.y+.5,x=p.x-zug*y*y*.5-(n1(t*7.+y*2.)-.5)*.16*y;float b=.17*sqrt(max(0.,y*1.25))*(1.-smoothstep(.12,.92*an,y))*(.9+.2*n1(t*9.));float d=abs(x)/max(.0001,b);float k=(1.-smoothstep(.55,1.,d))*step(.001,an)*step(.0,y);float kern=smoothstep(1.,.1,d)*smoothstep(.02,.3,y);vec3 c=mix(vec3(1.5,.42,.07),vec3(2.6,1.75,.75),kern);c=mix(c,vec3(.18,.35,1.2),smoothstep(.16,.0,y)*.6);vec3 s=mix(vec3(.9,.04,.02),vec3(.0),smoothstep(.95,.45,d));gl_FragColor=vec4(mix(c,s,schwarz),k);if(k<.01)discard;}';
  function kerze() {
    const [x, z] = KE(), g = new THREE.Group(), wachs = O().mesh(b => b.k(6).add(new THREE.CylinderGeometry(.030, .036, .15, 18), 0xd8c9a4, 0, .075, 0).add(new THREE.SphereGeometry(.030, 14, 8), 0xcdbb92, 0, .146, 0, 0, 0, 0, 1, .22, 1).add(new THREE.CylinderGeometry(.062, .075, .010, 20), 0xc6b48c, .006, .005, .004).add(new THREE.CylinderGeometry(.0018, .0018, .022, 5), 0x120c08, 0, .160, 0), x, 0, z);
    const u = { t: { value: 0 }, an: { value: 1 }, schwarz: { value: 0 }, zug: { value: 0 } }, f = new THREE.Mesh(new THREE.PlaneGeometry(.075, .092), new THREE.ShaderMaterial({ name: 'kerzchen', transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 p;void main(){p=position.xy/vec2(.075,.092);vec4 m=modelViewMatrix*vec4(0.,position.y,0.,1.);m.x+=position.x;gl_Position=projectionMatrix*m;}', fragmentShader: FLAMME })); f.position.set(x, .205, z); f.renderOrder = 5; g.add(f); O().gr.add(g);
    const l = O().lampe(x - .10, .42, z + .10, 0xffa352, 5, 3.6); l.x = x - .10; l.y = .42; l.z = z + .10; l.range = 3.6; n.ke = { g, wachs, u, l, hell: 1 }; A.lichtNeu();
  }
  // Der Schein der Kerze auf den Gesichtern, von derselben Seite
  function schein(int = 8) { const l = n.vo ||= O().lampe(P.x + .55, .62, P.z - 1.0, 0xffa352, 0, 2.6); l.x = P.x + .55; l.y = .62; l.z = P.z - 1.0; l.int = int; l.range = 2.6; l.aus = int <= .01; A.lichtNeu(); }
  function kerzeAn(v) { if (!n.ke) return; n.ke.hell = v; n.ke.u.an.value = v; n.ke.l.aus = v <= .01; A.lichtNeu(); }

  // ---------- Was in seinem Blut mitschwimmt: Scherenschnitte in Rot ----------
  const VISION = /* glsl */`varying vec2 p;uniform float t,sz,k;
float h1(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}float rn(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 v){return rn(v)*.5+rn(v*2.1+3.)*.27+rn(v*4.3+7.)*.15+rn(v*9.1)*.08;}
float ks(vec2 q,vec2 m,vec2 h,float r){vec2 d=abs(q-m)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float st(vec2 q,vec2 a,vec2 b,float r){vec2 e=b-a,w=q-a;return length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.))-r;}
float sch(float d){return smoothstep(.004,-.004,d);}
vec3 auge(vec2 q){q.x*=.92;float au=smoothstep(.05,.55,k)*(1.-.92*smoothstep(.0,.06,.06-abs(k-.72)));float o=.175*au*(1.-pow(abs(q.x)/.52,2.2)),u=-.115*au*(1.-pow(abs(q.x)/.52,2.6));q.y-=.03;float w=smoothstep(o+.006,o-.012,q.y)*smoothstep(u-.006,u+.010,q.y)*step(abs(q.x),.52);
 vec2 i=q-vec2(.02*sin(t*.7),.012);float r=length(i),a=atan(i.y,i.x);vec3 c=mix(vec3(.30,.05,.045),vec3(.11,.008,.012),smoothstep(.18,.5,abs(q.x)));c*=.75+.4*fb(q*vec2(5.,26.)+3.);c-=vec3(.10,.02,.02)*smoothstep(.62,.7,fb(q*vec2(9.,30.)));
 float fa=fb(vec2(a*7.,r*9.)),ir=smoothstep(.178,.165,r);vec3 ic=mix(vec3(.55,.035,.012),vec3(1.5,.36,.05),fa*smoothstep(.17,.06,r));ic*=.35+.9*smoothstep(.17,.09,r);c=mix(c,ic,ir);c=mix(c,vec3(.0),smoothstep(.066,.058,r));c+=vec3(1.6,1.0,.8)*smoothstep(.020,.012,length(i-vec2(-.055,.065)));c+=vec3(.5,.2,.15)*smoothstep(.010,.004,length(i-vec2(.05,-.06)));c*=1.-.75*smoothstep(.07,.0,o-q.y);
 vec3 h=vec3(.050,.010,.012)*(.5+fb(q*8.)*1.1)*(1.-.5*smoothstep(.2,.7,abs(q.y)));float falte=smoothstep(.016,.0,abs(q.y-o-.045+.02*q.x));h*=1.-.7*falte;h+=vec3(.05,.008,.008)*smoothstep(.03,.0,abs(q.y-u+.012))*step(abs(q.x),.5);h*=smoothstep(.95,.35,length(q*vec2(.8,1.25)));return mix(h,c,w);}
vec3 tisch(vec2 q){float z=1.12-.14*k;q*=z;q.y+=.05;vec3 c=vec3(.62,.060,.030)*exp(-dot(q-vec2(0.,.16),q-vec2(0.,.16))*3.4)*(.72+.5*fb(q*3.+vec2(t*.05,0.)));
 float f=sch(ks(q,vec2(0.,.30),vec2(.20,.34),.02));float kr=min(abs(q.x),min(abs(q.y-.18),abs(q.y-.40)));c+=vec3(.75,.12,.05)*f*smoothstep(.006,.014,kr);
 float d=1.;d=min(d,ks(q,vec2(0.,-.20),vec2(.47,.016),.008));d=min(d,ks(q,vec2(0.,-.30),vec2(.44,.09),.0)+.012*sin(q.x*46.));for(float s=-1.;s<2.;s+=2.){vec2 w=vec2(q.x*s,q.y);d=min(d,ks(w,vec2(.40,-.42),vec2(.016,.23),.006));vec2 u=w;u.x-=.05*max(0.,u.y+.30);d=min(d,ks(u,vec2(.70,-.08),vec2(.011,.36),.008));d=min(d,ks(u,vec2(.70,.275),vec2(.020,.028),.018));d=min(d,ks(w,vec2(.62,-.335),vec2(.105,.018),.012));d=min(d,ks(w,vec2(.535,-.50),vec2(.011,.16),.004));d=min(d,ks(w,vec2(.70,-.50),vec2(.011,.16),.004));d=min(d,ks(w,vec2(.27,-.178),vec2(.10,.008),.006));d=min(d,ks(w,vec2(.145,-.155),vec2(.004,.032),.002));d=min(d,length((w-vec2(.145,-.100))*vec2(1.,.8))-.026);}
 d=min(d,ks(q,vec2(0.,-.13),vec2(.012,.06),.005));d=min(d,ks(q,vec2(0.,-.06),vec2(.007,.05),.004));
 vec2 g=q-vec2(-.60,.02);float br=mix(.060,.098,smoothstep(-.32,.02,g.y))*smoothstep(.125,.02,g.y-.02)+.030;float ge=max(abs(g.x+.012-.03*smoothstep(-.3,.1,g.y))-br,max(g.y-.125,-g.y-.36))*.8;ge=min(ge,length((g-vec2(.034,.175))*vec2(1.22,.92))-.058);ge=min(ge,st(g,vec2(.090,.165),vec2(.098,.155),.007));ge=min(ge,ks(g,vec2(.030,.226),vec2(.100,.006),.004));ge=min(ge,ks(vec2(g.x*(1.-.35*(g.y-.28)),g.y),vec2(.030,.285),vec2(.058,.062),.006));ge=min(ge,st(g,vec2(.050,.055),vec2(.085,-.115),.030));ge=min(ge,st(g,vec2(.085,-.115),vec2(.225,-.172),.020));ge=min(ge,st(g,vec2(.225,-.176),vec2(.262,-.184),.012));d=min(d,ge);
 for(float i=0.;i<5.;i++){float x=-.55+i*.27;d=min(d,.0016-.0+abs(length(q-vec2(x,.62))-.30-.05*sin(i*3.))+step(q.y,.18)*9.+step(.55,fb(q*4.+i))*.0);}
 c*=1.-sch(d);vec2 fl=q-vec2(.004*sin(t*9.),.018);float fm=length(fl*vec2(2.6,1.))-.024;c+=vec3(2.4,1.1,.35)*sch(fm)+vec3(1.,.28,.07)*exp(-dot(fl,fl)*150.)*.5;return c;}
vec3 tueren(vec2 q){vec3 c=vec3(0.);float e=k*2.7,i=floor(e),f=fract(e),au=smoothstep(.15,.85,f);q*=1.05-.12*f;q.y+=.04;float bw=.235,ho=.40;vec2 w=q;float li=exp(-dot(w*vec2(1.2,.7),w*vec2(1.2,.7))*3.);
 float ra=sch(ks(w,vec2(0.,0.),vec2(bw,ho),.004));float sp=mix(.010,bw*2.,au*.82),x=w.x+bw;float of=step(bw*2.-sp,x)*ra;vec3 dr=vec3(1.05,.13,.05)*(.55+.6*fb(w*3.+i*5.))*(1.-.5*smoothstep(0.,.4,abs(w.y)));dr*=1.-.55*smoothstep(-.18,-.42,w.y);
 vec3 bl=vec3(.040,.006,.006)*(.6+.7*fb(vec2(w.x*30.+i*9.,w.y*2.)));bl*=.5+.5*smoothstep(.0,.004,abs(fract((x+.02)*8.)-.5)-.02);bl+=vec3(.35,.05,.02)*exp(-max(0.,bw*2.-sp-x)*26.)*ra;c=mix(vec3(.022,.004,.005)*(.4+fb(w*7.))+vec3(.20,.022,.012)*li*.5*au,mix(bl,dr,of),ra);
 float rk=sch(ks(w,vec2(0.),vec2(bw+.045,ho+.045),.01))*(1.-ra);c=mix(c,vec3(.075,.010,.008)*(.4+fb(w*vec2(40.,4.))),rk);
 float bx=bw-sp;float d=9.;vec2 h=w-vec2(bx,-.015);h.y+=.004*sin(t*2.);for(float j=0.;j<4.;j++){float y=.052-j*.030;d=min(d,st(h,vec2(.030,y*.8),vec2(-.030,y+.008),.0095-.0012*abs(j-1.)));d=min(d,st(h,vec2(-.030,y+.008),vec2(-.062-.012*(1.-abs(j-1.2)*.5),y-.004),.0078));}d=min(d,st(h,vec2(.028,.055),vec2(-.010,.088),.0095));d=min(d,ks(h,vec2(.052,.006),vec2(.034,.046),.03));d=min(d,st(h,vec2(.075,.0),vec2(.13,-.022),.026));d=min(d,st(h,vec2(.13,-.022),vec2(1.4,-.42),.036+.05*smoothstep(.13,.7,h.x)));float ha=sch(d),ob=smoothstep(-.016,-.001,d);vec3 hf=mix(vec3(.010,.001,.002),vec3(.50,.055,.025),ob*.55*step(h.x,.02));c=mix(c,hf,ha);return c;}
void main(){vec3 c=sz<.5?auge(p):sz<1.5?tisch(p):tueren(p);c+=vec3(.06,.003,.004)*fb(p*2.+vec2(0.,t*.15));c*=smoothstep(1.35,.25,length(p*vec2(.85,1.15)));float bl=smoothstep(.0,.10,k)*smoothstep(1.,.92,k);gl_FragColor=vec4(c*bl,1.);}`;
  function vision() { const u = n.vis = { t: { value: 0 }, sz: { value: 0 }, k: { value: 0 } }, q = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.ShaderMaterial({ name: 'blutbild', uniforms: u, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: VISION })); q.position.set(P.x, -30, P.z); O().gr.add(q); n.visM = q; }
  // Das Bild braucht im Hochformat mehr Abstand, damit nichts abgeschnitten wird
  const visKam = () => { const h = innerHeight > innerWidth; kamera({ p: () => [P.x, -30, P.z + (h ? 1.9 : 1.12)], z: () => [P.x, -30, P.z], f: h ? 52 : 44, atem: .001 }); };

  // ---------- Kameras ----------
  const seite = (d = 3, h = 1.5, v = 42, w = .5, zy = 1.62, o = {}) => kamera({ p: () => [P.x + d, h, P.z - .3 + w], z: () => [P.x, zy, P.z - .3], f: v, atem: .006, ...o }), aug = (o = {}) => kamera({ p: () => teil(P.fig, 4, 0, .1, -.13), z: () => teil(M().fremd.fig, 4, 0, .1, 0), ich: 1, f: 50, atem: .02, ...o });
  // Der Liegende: von unten durch die eigenen Augen, sein Gesicht von schräg oben, der Mund von der Seite
  const unten = (o = {}) => kamera({ p: () => { const [x, y, z] = kopf(); return [x + .03, y + .07, z + .04]; }, z: () => teil(M().fremd.fig, 4, .06, .04, 0), ich: 1, r: .10, f: 62, atem: .010, ...o });
  const antlitz = (o = {}) => kamera({ p: () => { const [x, , z] = kopf(); return [x + .50, .62, z + .42]; }, z: () => { const [x, y, z] = kopf(); return [x - .02, y + .03, z + .01]; }, f: 34, atem: .006, ...o });
  const hoch = () => innerHeight > innerWidth ? .042 : 0, mund = (o = {}) => kamera({ p: () => { const [x, , z] = kopf(); return [x + .40, .335, z + .20 + hoch()]; }, z: () => { const [x, , z] = kopf(); return [x - .01, .285, z - .005 + hoch()]; }, f: 34, atem: .003, ...o });
  // Handgelenk, Wunde und Lippen als Orte in der Welt
  const WUNDE = [-.150, .834, .012], LIPPEN = [0, 1.552, .100];
  const RAND = [-.150, .822, .052], rand = z => (n.rOrt ||= W.blut.ortVon(M().fremd.fig, RAND))(z), wunde = z => (n.wOrt ||= W.blut.ortVon(M().fremd.fig, WUNDE))(z), lippen = z => { (n.lOrt ||= W.blut.ortVon(P.fig, LIPPEN))(z); z.y -= .012 + .012 * (P.fig.modell?.form.kiefer || 0); z.z += .036; return z; };
  // Ein einziger Herzschlag lang leuchten die Adern
  const adern = (v = .9) => { A.zustand('adern', v, 9); spaeter(.42, () => A.zustand('adern', 0, 2.2)); };

  // ---------- Der Griff ----------
  function griff() {
    const m = M(), f = m.fremd, e = m.mira; n = {}; A.lid(1, 9); K.sog(.5); K.hauch(P); K.husch(); A.warm('fremder');
    spaeter(.35, () => {
      [P.x, P.z] = pos(3.8, 4.2); P.ry = Math.PI; P.py = -.1; f.blick = null; f.ziel = null; f.x = P.x; f.z = P.z - .6; f.ry = 0; P.fig.los(); P.fig.spiel('haengen', { neu: 1 }); f.fig.spiel('wuergen', { neu: 1 }); [e.x, e.z] = pos(5.6, 2.6); e.ry = -.7; K.gasp(); K.thud(); K.stich(1); A.ruettel(.7); puls(.8); A.weh(.5); A.lid(0, 5); buehne({ karte: .4, lampe: .4, umgeb: .4 }, 3); W.sk.miene(P.fig, { schreck: .9, kiefer: .5 });
      seite(1.9, 1.35, 44, .5, 1.68);
      spaeter(1.1, () => { kamera({ p: () => [P.x + .75, .20, P.z + .55], z: () => [P.x, .34, P.z - .05], f: 46, atem: .004 }); K.gelenk(P, 6); denkt('Meine Füße finden keinen Boden.', 1.7); });
      spaeter(2.9, () => szene([Fo('Da läuft mir einer barfuß hinterher. Ich glaube, ich behalte ihn.', () => { aug({ f: 38 }); W.sk.miene(f.fig, { laecheln: 1.1 }); K.traube(233, 6, .3); })], () => { K.husch(); A.finsterJetzt(1); A.lid(1, 9, 1); puls(0); K.stille(0); spaeter(.25, () => { K.thud(P); A.ruettel(.5); liegt(); }); }));
    });
  }

  // ---------- 1 Schwarz, ein Tropfen. 2 Eine Kerze. 3 Schritte im Kreis ----------
  function liegt() {
    const m = M(), f = m.fremd, e = m.mira; [P.x, P.z] = pos(3.8, 4.2); P.ry = 0; P.py = 0; P.fig.los(); P.fig.spiel('liegt', { neu: 1 }); W.sk.miene(P.fig, { schreck: .3, kiefer: .12 }); f.fig.los(); f.fig.g.visible = false; f.blick = null; f.geist = 1; f.gleitet = 1; e.fig.g.visible = false; kerze(); buehne({ karte: .05, lampe: .05, mond: .06, umgeb: .10 }, 9, 1); cv.neu = 1;
    const [kx, kz] = KE(); kamera({ p: () => [P.x + .16, .13, P.z - .46], z: () => [kx + .02, .17, kz], ich: 1, r: .30, f: 48, atem: .004 });
    folge([1.3, () => K.tropf(P)], [1.7, () => K.tropf(P)], [1.1, () => { A.finsterJetzt(0); A.lid(.35, .5); }], [1.0, () => { A.lid(.9, 1.2); }], [.7, () => { A.lid(.12, .9); denkt('Stein. Eine Kerze. Und jemand geht um mich herum.', 2.8); kreis(); }]);
  }
  // Zwischen zwei Schritten liegt zu viel Zeit
  function kreis() {
    const f = M().fremd; f.fig.g.visible = true; f.gleitet = 0; f.tempo = .9; let i = 0; const [cx, cz] = KE(), wo = k => { const q = -1.75 + k * .5, b = .62 + .10 * Math.abs(q); return [cx + .52 * b + .855 * q, cz - .855 * b + .52 * q]; }; [f.x, f.z] = wo(0);
    const schritt = () => { if (n.teil !== 'kreis') return; const [x, z] = wo(++i); f.ziel = [x, z]; f.v = .9; K.step(1.25, 'stein', { x, z }); if (i < 7) spaeter(1.05 + i * .10, schritt); else spaeter(1.3, () => { f.ziel = null; hand(); }); }; n.teil = 'kreis'; schritt();
    spaeter(3.4, () => { const [kx, kz] = KE(); kamera({ p: () => [P.x + .10, .24, P.z - .52], z: () => [kx + .30, .62, kz - .8], ich: 1, r: .18, f: 64, atem: .006, weich: 1.4 }); }); spaeter(4.8, () => denkt('Zwischen zwei Schritten könnte ich beten. Einmal ganz.', 2.6));
  }

  // ---------- 4 Die Hand am Kinn ----------
  function hand() {
    const m = M(), f = m.fremd; n.teil = 'hand'; const [hx, , hz] = kopf(); f.gleitet = 1; f.x = hx - .52; f.z = hz - .012; f.ry = Math.PI / 2; f.fig.los(); f.fig.spiel('beugt', { neu: 1 }); W.sk.miene(f.fig, { laecheln: .5, kiefer: 0 }); buehne({ karte: .10, lampe: .08, umgeb: .22 }, 4); K.hauch(f); schein(8); unten(); K.heart(1);
    spaeter(1.5, () => szene([Fo('Sieben Jahre verheiratet. Und Sie frieren immer noch für sie.', () => K.traube(208, 5, .22))], () => { antlitz(); puls(1); W.sk.miene(P.fig, { schreck: .8, kiefer: 0, zorn: .3 }); A.tat('Den Kopf wegdrehen', () => {
      P.fig.spiel('liegtweg', { neu: 1 }); K.gasp(); K.gelenk(P, 3); spaeter(.8, () => { P.fig.los('liegtweg'); P.fig.spiel('liegt', { neu: 1 }); K.gelenk(P, 5); A.ruettel(.25); denkt('Er dreht ihn zurück. Mit zwei Fingern.', 2); }); spaeter(2.2, schnitt); }); }));
  }

  // ---------- 5 Der Schnitt ----------
  function schnitt() {
    const f = M().fremd; n.teil = 'schnitt'; f.fig.los(); f.fig.spiel('reicht', { neu: 1 }); n.wOrt = null; puls(0);
    kamera({ p: () => { wunde(v1); return [v1.x + .17, v1.y - .05, v1.z + .22]; }, z: () => { wunde(v1); return [v1.x + .006, v1.y - .002, v1.z]; }, f: 34, atem: .002 });
    const W1 = [-.150, .836, -.018], ri = [0, -.12, 1];
    folge([1.0, () => { K.schnitt(); W.blut.rinnsal(f.fig, W1, { l: .056, r: .0008, ri, spitz: 1, sek: .9, wild: .10, c: [.16, .02, .03] }); }], [1.5, () => K.heart(1.2)], [.9, () => { K.tropf(P); W.blut.rinnsal(f.fig, W1, { l: .056, r: .0030, ri, spitz: 1, sek: 1.3, wild: .10 }); for (const [z, l, r, nach] of [[.006, .050, .0021, .5], [.018, .034, .0016, .9], [-.004, .030, .0013, 1.4]]) W.blut.rinnsal(f.fig, [-.150, .833, z], { l, r, ri: [0, -.42, 1], sek: 2.2, nach, wild: .3 }); denkt('Es ist fast schwarz. Es riecht nach Eisen und alten Büchern.', 2.6); }], [2.9, tropfen]);
  }

  // ---------- 6 Der erste Tropfen ----------
  function tropfen() {
    n.teil = 'tropfen'; n.lOrt = n.rOrt = null; W.sk.miene(P.fig, { kiefer: .22, schreck: .6, zorn: 0 }); mund(); K.stille(0);
    const fall = (r, reif, dann) => W.blut.reift({ a: rand, r, reif, reisst: .16, zeit: .55, ziel: lippen, f: () => { K.tropf(P); lippe(); dann?.(); } }); fall(.0062, 2.2);
    spaeter(.9, () => szene([Fo('Trinken Sie.')], () => A.tat('Die Lippen zusammenpressen', () => {
      W.sk.miene(P.fig, { kiefer: 0, zorn: .9, schreck: .4 }); K.gelenk(P, 2); fall(.0058, .7, () => { denkt('Kalt. Es bleibt auf den Lippen liegen und wartet.', 2.2); }); spaeter(3.0, daumen); })));
  }
  // Ein Tropfen auf den Lippen läuft zum Mundwinkel und die Wange hinunter
  function lippe() { n.lip = (n.lip || 0) + 1; const s = n.lip % 2 ? 1 : -1; P.fig.modell?.blut(Math.min(.9, .25 * n.lip)); if (n.lip < 5) W.blut.rinnsal(P.fig, [.022 * s, 1.576, .092], { l: .045 + n.lip * .008, r: .0013, ri: [s, -.10, -.35], sek: 2.6, wild: .3 }); }

  // ---------- 7 Der Daumen öffnet den Mund. Der Spieler bestimmt, wann er schluckt ----------
  function daumen() {
    const m = M(), f = m.fremd; n.teil = 'daumen'; antlitz({ weich: 3 }); K.heart(1); A.tat('Seine Hand wegdrücken', () => {
      P.fig.los(); P.fig.spiel('wehrt', { neu: 1 }); K.rau(90, 240, 1.6, .16, 40); K.sog(1.4); W.sk.miene(P.fig, { zorn: 1.2, kiefer: .1 }); kamera({ p: () => teil(f.fig, 7, .52, .20, .42), z: () => teil(f.fig, 7, 0, -.02, -.02), f: 36, atem: .02 }); denkt('Sie bewegt sich. Einen Fingerbreit.', 1.6); for (let i = 0; i < 4; i++) spaeter(i * .3, () => { A.ruettel(.2 + i * .05); K.heart(1); n.hub = .012 * (i + 1); });
      spaeter(1.7, () => { K.stille(0); unten({ f: 44 }); W.sk.miene(f.fig, { laecheln: 0, schreck: .25 }); szene([Fo('Oh. Das hat noch keiner geschafft.', () => spaeter(1.1, () => W.sk.miene(f.fig, { laecheln: 1.3, schreck: 0 })))], () => { n.hub = 0; P.fig.los(); P.fig.spiel('liegt', { neu: 1 }); K.gelenk(P, 5); K.stich(.5); A.ruettel(.3); W.sk.miene(P.fig, { kiefer: .62, zorn: .2, schreck: .9 }); laeuft(0); }); }); });
  }
  // Der Faden läuft, die Luft wird knapp. Wer zu lange wartet, schluckt trotzdem
  function laeuft(k) {
    n.teil = 'luft'; mund(); if (!n.faden) { n.faden = W.blut.faden({ a: rand, b: lippen, r: .0030, perlen: .6, da: () => { K.tropf(P); lippe(); } }); n.rau = K.rau(70, 66, 2.4, .07, 26); }
    n.luftSek = [9, 6][k] ?? 6; n.luft = n.luftSek; n.lk = k; K.atem(.5); puls(.95); spaeter(1.1, () => { if (n.teil !== 'luft') return; if (!k) denkt('Nicht schlucken. Nicht atmen. Zählen.', 2.4); A.tat('Schlucken', () => { if (n.teil === 'luft') trink(n.lk); }, true); });
  }

  // ---------- 8 Der Schluck ----------
  // Der Ton fällt weg, das Herz schlägt einmal, die Adern leuchten für diesen Schlag, die Kerze brennt schwarz
  function trink(k) {
    const m = M(), f = m.fremd, GED = ['Es ist kalt. Es bewegt sich. Es weiß, wo es hinwill.', 'Dann brennt es. Den Hals hinunter, bis in die Fingerspitzen.', 'Und dann, ganz kurz, schmeckt es nach mehr. Das ist das Schlimmste.']; n.teil = 'schluck'; A.tat(); puls(0); A.finster(0); K.dumpf(1, .05); K.stille(0); if (!n.faden) n.faden = W.blut.faden({ a: rand, b: lippen, r: .0030, perlen: .6 }); n.faden.dick([.0034, .0040, .0046][k]);
    if (k === 1) antlitz({ p: () => { const [x, , z] = kopf(); return [x + .40, .50, z + .46]; }, f: 30 }); else if (k === 2) mund({ f: 24 });
    folge([.35, () => { K.schluck(); n.schl = 1; W.sk.miene(P.fig, { kiefer: .35 }); }], [.45, () => { K.heart(1.6); adern([.7, .85, 1][k]); if (n.ke) n.ke.schw = 1; A.rot(.5); }], [.5, () => { K.dumpf([.15, .3, .45][k], .5); W.sk.miene(P.fig, { kiefer: .58, lider: k === 2 ? .55 : 0 }); P.fig.modell?.blut([.8, 1.4, 2.0][k]); denkt(GED[k], 2.6); }], [.5, () => { K.schluck(); lippe(); }], [2.2, () => k === 0 ? laeuft(1) : k === 1 ? seinBlut() : lauf()]);
  }

  // ---------- Was in seinem Blut mitschwimmt ----------
  function seinBlut() {
    n.teil = 'vision'; A.tat(); K.sog(1.0); A.finster(1); spaeter(.8, () => { vision(); visKam(); W.blut.leerFaden?.(); buehne({ karte: 0, lampe: 0, umgeb: 0 }, 9, 1); A.finsterJetzt(0); K.dumpf(0, .2);
      const bild = (sz, sek, text, ton) => { n.vis.sz.value = sz; n.vis.k.value = 0; n.visT = 0; n.visS = sek; ton(); spaeter(.5, () => denkt(text, sek - .8)); };
      bild(0, 3.4, 'Da ist noch jemand in diesem Blut.', () => K.stich(.7)); spaeter(3.4, () => bild(1, 3.6, 'Ein Tisch, für zwei gedeckt. Seit hundert Jahren.', () => K.leier(null, 5, .5))); spaeter(7, () => bild(2, 4.4, 'Und Türen. Es ist immer dieselbe Hand, die sie aufmacht.', () => { for (let i = 0; i < 3; i++) spaeter(.15 + i * 1.62, () => K.creak(P)); }));
      spaeter(11.4, () => { A.finsterJetzt(1); O().gr.remove(n.visM); n.vis = null; K.stille(0); buehne({ karte: .10, lampe: .08, umgeb: .22 }, 9, 1); mund(); K.dumpf(.3, .2); spaeter(.4, () => { A.finster(0); K.gasp(); puls(1.3); A.tat('Noch einmal schlucken', () => trink(2), true); }); }); });
  }

  // ---------- Mira wacht auf ----------
  function lauf() {
    const m = M(), f = m.fremd; let e = m.mira; n.teil = 'lauf'; n.faden?.los_(); n.faden = null; puls(1.6); K.dumpf(.12); W.sk.miene(P.fig, { kiefer: .3, lider: 0, schreck: .4 }); buehne({ karte: .3, lampe: .3, umgeb: .32 }, 1.2); f.gleitet = 0; e.fig.g.visible = true; [e.x, e.z] = pos(5.6, 2.6); e.ry = -.7;
    folge([.8, () => { f.fig.los(); f.ry = Math.atan2(e.x - f.x, e.z - f.z); K.hauch(f); P.fig.los(); P.fig.spiel('stuetzt', { neu: 1 }); W.blut.leer(); P.fig.modell?.blut(2.2); }], [.3, () => szene([sp('Mira', '{n}?', () => { const q = m.mira = wird(e, 'frau'); q.fig.spiel('schreck'); q.ry = Math.atan2(P.x - q.x, P.z - q.z); e = q; W.sk.miene(q.fig, { schreck: .9, kiefer: .25 }); licht(q); buehne({ karte: .22, lampe: .2, umgeb: .25 }, 9); kamera({ p: () => [q.x - .62, 1.52, q.z + 1.05], z: () => [q.x, 1.46, q.z], f: 34, atem: .005 }); K.stille(0); }), ged('Er sagt etwas zu ihr. Ganz leise. Es klingt wie Danke.', () => { f.blick = e; K.whisper(f); G.hinweis('danke', 1); { const a = Math.atan2(e.x - f.x, e.z - f.z); warm(f.x + Math.sin(a - .7) * .9, 1.7, f.z + Math.cos(a - .7) * .9, 8); kamera({ p: () => [f.x + Math.sin(a + .5) * 1.0, 1.60, f.z + Math.cos(a + .5) * 1.0], z: () => teil(f.fig, 4, 0, -.02, 0), f: 36, atem: .004 }); } }), du('Lauf.', () => { f.blick = null; W.sk.miene(P.fig, { kiefer: .5, schreck: .6 }); kamera({ p: () => teil(P.fig, 4, .62, .06, .42), z: () => teil(P.fig, 4, 0, .02, 0), f: 34, atem: .006 }); })], () => {
      buehne({ karte: .6, lampe: .6, mond: .5, umgeb: .5 }, 3); seite(3.8, 1.7, 48, 1.1, 1.0); e.fig.los(); e.blick = null; e.geist = 1; e.tempo = 5.6; e.ziel = [O().X(5.4), O().Zz(6.4)]; e.da = () => { e.ziel = [O().X(4), O().Zz(8)]; e.da = () => { e.fig.g.visible = false; }; }; for (let i = 0; i < 9; i++) spaeter(.2 + i * .24, () => K.step(1.4, 'stein', e)); f.blick = e;
      spaeter(1.7, () => szene([Fo('Lassen wir ihr einen Vorsprung. Sie läuft so schön.', () => { f.blick = null; f.ry = 0; f.x = P.x; f.z = P.z - .6; P.ry = Math.PI; P.py = -.1; P.fig.los(); P.fig.spiel('haengen', { neu: 1 }); f.fig.los(); f.fig.spiel('wuergen', { neu: 1 }); K.husch(); K.gasp(); K.gelenk(P, 5); seite(1.7, 1.60, 38, .15, 1.72); }), Fo('Mein Blut haben Sie. Jetzt brauchen Sie nur noch zu sterben.', () => { aug({ f: 36, weich: 1.4 }); W.sk.miene(f.fig, { laecheln: 1.2 }); K.traube(208, 7, .3); puls(.5); })], biss)); })]);
  }
  function warm(x, y, z, int) { const l = n.ml ||= O().lampe(x, y, z, 0xffa860, 0, 2.8); l.x = x; l.y = y; l.z = z; l.int = int; l.range = 2.8; l.aus = int <= .01; A.lichtNeu(); }
  function licht(e) { const l = n.ml ||= O().lampe(e.x, 1.5, e.z, 0xffa860, 7, 2.8); l.x = e.x - .55; l.y = 1.55; l.z = e.z + .75; l.int = 9; l.range = 2.8; l.aus = 0; A.lichtNeu(); }

  // ---------- Der Biss, und die Kerze ----------
  function biss() {
    const m = M(), f = m.fremd; n.teil = 'biss'; puls(0); K.stille(0); K.sog(1.5); aug({ f: 22, weich: .9 }); W.sk.miene(f.fig, { laecheln: 0, kiefer: 0 }); buehne({ karte: .05, lampe: .05, umgeb: .12 }, 2); const [kx, kz] = KE();
    folge([1.4, () => A.schreck('fremder', null, true)], [1.35, () => { K.bite(P); A.rot(1); W.sk.miene(P.fig, { kiefer: 1.2, schreck: 1.2 }); f.fig.los(); f.fig.spiel('beissen', { neu: 1 }); f.z = P.z - .42; P.py = 0; P.fig.los(); P.fig.spiel('gebissen', { neu: 1 }); warm(P.x + 1.0, 1.75, P.z + .75, 10); kamera({ p: () => [P.x + 1.20, 1.60, P.z + .46], z: () => [P.x, 1.54, P.z - .13], f: 38, scharf: 1, atem: .008 }); puls(.7); }], [1.5, () => { K.schluck(); W.sk.miene(P.fig, { lider: .5, kiefer: .8 }); denkt('Er trinkt. Ich höre mich leiser werden.', 2.4); puls(1.1); A.zustand('bleich', .8, .4); }],
      // Unter seinen Stiefeln, die den Boden nicht finden, wächst eine Lache
      [1.5, () => { P.py = .02; warm(P.x + .75, .60, P.z - .5, 12); kamera({ p: () => [P.x + .80, .20, P.z + .62], z: () => [P.x + .02, .13, P.z], f: 42, atem: .003 }); n.tr = W.blut.tropft(z => z.set(P.x + .06, 1.0, P.z + .04), { takt: .42, r: .0065 }); W.blut.lache(P.x + .06, P.z + .04, .62, { wachs: 7 }); puls(1.6); K.dumpf(.35, 1.4); for (let i = 0; i < 5; i++) spaeter(.3 + i * .5, () => K.tropf(P)); }],
      [2.6, () => { n.tr?.weg(); warm(0, 0, 0, 0); puls(0); kamera({ p: () => [kx + .10, .24, kz - .78], z: () => [kx - .22, .27, kz + .1], f: 40, atem: .002 }); K.stille(0); }], [1.3, () => { K.genick(); n.zugZ = 1.6; }], [.16, () => { kerzeAn(0); buehne({ karte: 0, lampe: 0, mond: .02, umgeb: .02 }, 99, 1); A.finsterJetzt(1); }], [.5, () => K.thud(P)], [1.6, boden]);
  }

  // ---------- 9 Der letzte Blick, vom Steinboden aus ----------
  function boden() {
    const m = M(), f = m.fremd, e = m.mira; n.teil = 'boden'; A.lid(1, 9, 1); f.fig.los(); f.gleitet = 0; W.blut.leer(); P.ry = 0; P.py = 0; P.fig.los(); P.fig.spiel('liegt', { neu: 1 }); K.dumpf(.55, .4); A.zustand('bleich', .7, 9); for (const l of [n.ml, n.vo]) if (l) l.aus = 1; buehne({ karte: 1, lampe: 1, mond: .9, umgeb: .9 }, 9, 1); const [ax, az] = pos(4, 6.6); let kr = 0;
    if (e) { e.x = ax + .2; e.z = az - .4; e.geist = 1; e.ziel = null; e.da = null; e.fig.g.visible = true; e.blick = P; e.v = 0; } f.x = P.x - .9; f.z = P.z + 1.1; f.blick = e; kamera({ p: () => [P.x + .1, .24, P.z + .25 + kr], z: () => [O().X(4), .55, O().Zz(7)], r: 1.12, ich: 1, scharf: 1, f: 50, atem: .008, weich: 2 }); A.finsterJetzt(0); A.lid(.18, .8); puls(1.7);
    folge([1.2, () => denkt('Der Boden ist warm. Nein. Ich bin kalt.', 2.4)], [1.9, () => A.tat('Die Hand nach ihr ausstrecken', () => { K.erde(.5); A.ruettel(.2); kr = .5; denkt('Mira.', 1.2);
      folge([1, () => { if (e) { e.blick = null; e.geist = 1; e.tempo = .5; e.ziel = [e.x, e.z + .55]; } K.step(.8, 'stein', e); kamera({ p: () => [P.x + .1, .24, P.z + .75], z: () => [e.x, .12, e.z], r: 1.12, ich: 1, scharf: 1, f: 26, atem: .006, weich: 3 }); G.hinweis('fuss', 1); denkt('Ihr Fuß geht einen Schritt zurück.', 2.2); }], [2, () => { if (e) { e.tempo = 5; e.ziel = [ax - .1, O().Zz(8) + 1]; } for (let i = 0; i < 6; i++) spaeter(i * .24, () => K.step(1.2, 'stein', e)); kamera({ p: () => [P.x + .1, .24, P.z + .75], z: () => [O().X(4), .55, O().Zz(7)], r: 1.12, ich: 1, scharf: 1, f: 50, atem: .008, weich: 3 }); denkt('Lauf.', 1.4); }], [1.3, () => { f.tempo = 1.1; f.blick = null; f.ziel = [O().X(4), O().Zz(8)]; puls(0); K.heart(.9); }], [1.2, () => denkt('Er geht ihr nicht nach. Er spaziert.', 2.2)], [1.4, () => K.heart(.75)], [1, () => A.tat('Atmen', zaehlen)]); })]);
  }
  // Das Herz wird langsamer. Man kann mitzählen. Der letzte Schlag kommt nicht mehr
  function zaehlen() {
    K.atem(.6); A.lid(.45, .4); const z = (w, v) => () => { K.heart(v); A.weh(.25 * v); denkt(w, 1.3); }; folge([.9, () => denkt('Es geht nicht mehr.', 1.5)], [1.9, z('Drei.', .8)], [1.9, () => { z('Zwei.', .55)(); A.lid(.7, .5); K.dumpf(.8, 1); }], [2.7, () => { z('Eins.', .35)(); A.lid(.9, .4); }], [3.4, () => { A.lid(1, .8); K.dumpf(1, .6); }], [1.6, titel]);
  }
  function titel() {
    A.finsterJetzt(1); A.lid(0, 9, 1); A.zustand('adern', 0, 9, 1); A.zustand('bleich', 0, 9, 1); K.dumpf(0, .1); K.schlag(); K.traube(147, 7, .5); const d = document.createElement('div'); d.className = 'filmtitel'; d.innerHTML = '<b>Nachtsiegel</b>'; (document.getElementById('spiel') || document.body).appendChild(d); requestAnimationFrame(() => d.classList.add('an')); spaeter(3.2, () => d.classList.remove('an')); spaeter(4.6, () => { d.remove(); W.blut.leer(); W.sk.miene(P.fig, { kiefer: 0, schreck: 0, zorn: 0, lider: 0, laecheln: 0 }); if (n.ke) { n.ke.l.aus = 1; O().gr.remove(n.ke.g); O().gr.remove(n.ke.wachs); } for (const l of [n.ml, n.vo]) if (l) l.aus = 1; n = {}; A.buehne(null, 9, 1); begraben(); });
  }

  // ---------- Vorspiel: ein Schattenspiel. Ein Hut geht durch Moorbach, und hinter ihm stehen Türen offen ----------
  const DORF = /* glsl */`varying vec2 p;uniform float t,k,geht,blitz;
float h1(float v){return fract(sin(v*127.1)*43758.5453);}float n1(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);float a=h1(i.x+i.y*57.),b=h1(i.x+1.+i.y*57.),c=h1(i.x+i.y*57.+57.),d=h1(i.x+i.y*57.+58.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float ks(vec2 q,vec2 m,vec2 h){vec2 d=abs(q-m)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}float st(vec2 q,vec2 a,vec2 b,float r){vec2 e=b-a,w=q-a;return length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.))-r;}float sch(float d){return smoothstep(.003,-.003,d);}
float regen(vec2 q,float g,float v){q.x+=q.y*.09;float s=floor(q.x*g),r=h1(s);float y=fract(q.y*(.6+r*.5)+t*(v+r*1.6)+r*9.);return smoothstep(.16,.0,abs(fract(q.x*g)-.5))*smoothstep(.0,.02,y)*smoothstep(.20,.02,y)*step(.4,r);}
void main(){float cx=mix(-1.6,.8,k)+geht*8.2;vec2 q=p;float du=n1(q*vec2(1.4,3.)+vec2(t*.06+cx*.3,0.));vec3 c=mix(vec3(.060,.075,.100),vec3(.010,.014,.024),smoothstep(-.3,.65,q.y));c+=vec3(.11,.12,.13)*exp(-dot(q-vec2(.42,.255),q-vec2(.42,.255))*7.)*(.5+du);c+=vec3(.9,.9,.8)*sch(length(q-vec2(.42,.255))-.052)*(.55+.45*du);c+=vec3(.5,.58,.7)*blitz*(.4+du*.6);
 {float x=q.x+cx*.35,b=-.02+.09*n1(vec2(x*2.2,1.))+.05*abs(fract(x*7.)-.5)*step(.4,h1(floor(x*7.)));c=mix(c,vec3(.020,.026,.036)*(1.+blitz*4.),sch(q.y-b));}
 float x=q.x+cx,i=floor(x/.82),lx=x-(i+.5)*.82,h=h1(i+3.),br=.265+.05*h,ho=.03+.07*h,gy=-.33;float dach=max(abs(lx)-br-.045,q.y-(ho+(br+.05-abs(lx))*(.72+.3*h)));float haus=min(ks(vec2(lx,q.y),vec2(0.,(ho+gy)*.5),vec2(br,(ho-gy)*.5)),max(dach,ho-.01-q.y));haus=min(haus,ks(vec2(lx,q.y),vec2(br*.55*(h>.5?1.:-1.),ho+.20),vec2(.030,.07)));
 vec3 wand=vec3(.014,.013,.015)*(.6+.8*n1(vec2(x*14.,q.y*50.)));wand+=vec3(.035,.045,.06)*smoothstep(.012,.0,abs(dach))*.7*(1.+blitz*6.);
 float hut=(-.12+geht*8.2),dx=(i+.5)*.82-.095,vorbei=smoothstep(dx-.02,dx+.10,hut),zahl=step(-.5,i)*step(i,10.5);float an=(1.-vorbei*zahl)*step(.12,h1(i+11.)+zahl);vec2 fe=vec2(.105,-.075);float f=sch(ks(vec2(lx,q.y),fe,vec2(.052,.060)))*step(.006,min(abs(lx-fe.x),abs(q.y-fe.y+.0)));vec3 warm=vec3(1.35,.62,.17)*(.85+.15*sin(t*7.+i*3.)*n1(vec2(t*3.,i)));wand=mix(wand,mix(vec3(.012,.014,.02),warm,an),f);wand+=warm*.10*an*exp(-dot(vec2(lx,q.y)-fe,vec2(lx,q.y)-fe)*60.);
 vec2 tu=vec2(-.095,-.185);float td=sch(ks(vec2(lx,q.y),tu,vec2(.062,.145)));float auf=vorbei*zahl,sp=.124*auf;float off=step(lx,tu.x-.062+sp)*td;wand=mix(wand,vec3(.040,.030,.026)*(.6+.5*n1(vec2(lx*90.,q.y*3.))),td);wand+=vec3(.05,.045,.05)*(1.-sch(ks(vec2(lx,q.y),tu,vec2(.066,.150))-.004)+td-1.)*.0;wand=mix(wand,vec3(.0),off);wand+=vec3(.9,.38,.10)*off*exp(-max(0.,hut-dx)*7.)*.8*smoothstep(-.33,-.05,q.y+.05);
 c=mix(c,wand,sch(haus));float bo=gy+.008*n1(vec2(x*5.,2.));vec3 weg=vec3(.018,.020,.024)*(1.+blitz*5.);float sx=x+(q.y-gy)*.0;weg+=warm*.30*an*smoothstep(.13,.0,abs(lx-fe.x))*exp((q.y-bo)*8.)*(.4+.9*n1(vec2(sx*26.,q.y*90.)));weg+=vec3(.10,.11,.12)*smoothstep(.30,.0,abs(q.x-.42))*n1(vec2(x*20.,q.y*120.))*.5;c=mix(c,weg,sch(q.y-bo));
 vec2 g=vec2(x-hut,q.y-gy);float sw=sin(t*2.2)*.5;g.y-=.004*abs(sin(t*2.2));float gr=9.;gr=max(abs(g.x)-mix(.066,.036,smoothstep(.02,.30,g.y))-.008*sin(g.y*30.+t*2.)*smoothstep(.15,.0,g.y),max(.035-g.y,g.y-.305))*.8;gr=min(gr,st(g,vec2(-.020+.022*sw,.05),vec2(-.022+.04*sw,.004),.011));gr=min(gr,st(g,vec2(.016-.022*sw,.05),vec2(.018-.04*sw,.004),.011));gr=min(gr,length((g-vec2(.006,.336))*vec2(1.2,1.))-.030);gr=min(gr,ks(g,vec2(.004,.360),vec2(.054,.0035)));gr=min(gr,ks(vec2(g.x*(1.-(g.y-.39)*1.2),g.y),vec2(.004,.392),vec2(.031,.034)));c=mix(c,vec3(.002,.002,.004)+vec3(.022,.028,.040)*smoothstep(-.005,.0,gr)*(1.+blitz*4.),sch(gr));
 float ne=smoothstep(-.12,-.42,q.y)*(.35+.5*du);c=mix(c,vec3(.050,.060,.075),ne*.55);c+=vec3(.16,.19,.23)*(regen(q,30.,2.8)*.35+regen(q+7.,17.,2.1)*.6)*(.5+blitz*3.);c*=smoothstep(1.25,.3,length(q*vec2(.8,1.2)));float bl=smoothstep(.0,.08,k)*smoothstep(1.,.94,k);gl_FragColor=vec4(c*bl,1.);}`;
  function vorspiel(dann) {
    n = { teil: 'vorspiel' }; P.x = P.z = 0; const u = n.dorf = { t: { value: 0 }, k: { value: 0 }, geht: { value: 0 }, blitz: { value: 0 } }, q = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.ShaderMaterial({ name: 'vorspiel', uniforms: u, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: DORF })); q.position.set(0, -30, 0); O().gr.add(q); n.visT = 0; visKam(); G.kamF = 1; A.finsterJetzt(0); buehne({ karte: 0, lampe: 0, umgeb: 0 }, 9, 1);
    K.regen?.(1); let weg_ = 0; const zeiten = []; const ende = () => { if (weg_) return; weg_ = 1; document.removeEventListener('pointerdown', tipp); A.finsterJetzt(1); O().gr.remove(q); G.kamF = 0; n = {}; dann(); }, tipp = () => { if (n.visT > 1.5) ende(); };
    document.addEventListener('pointerdown', tipp); const s = (z, f) => spaeter(z, () => { if (!weg_) f(); }); s(1, () => { denkt('Moorbach. Vor drei Nächten.', 2.8); K.knock(3, P); }); s(4.2, () => { denkt('„Verzeihen Sie die späte Stunde.“', 2.8); K.traube(277, 5, .2); }); for (let i = 0; i < 11; i++) s(3.4 + i * .86, () => { K.creak(P); if (i === 5) { u.blitz.value = 1; K.donner(.7); } }); s(9, () => denkt('Am Morgen standen elf Türen offen.', 2.4)); s(11.7, () => denkt('Alle von innen aufgemacht.', 2.4)); s(14.2, ende);
  }

  // ---------- Im Sarg ----------
  function sarg(cx, cz, dann) {
    A.finsterJetzt(1); n = { teil: 'sarg' }; folge([.8, () => { K.phon(185, 4, .06); denkt('Meine Augen sind offen. Es macht keinen Unterschied.', 2.8); }], [3.3, () => { denkt('Neben mir liegt eine Hand. Eiskalt.', 1.9); }], [2.2, () => { K.gelenk(P, 6); denkt('Sie bewegt sich, wenn ich es will.', 2); }], [1.6, () => { kamera({ p: () => [cx, .5, cz - .62], z: () => [cx + .06, 1.3, cz - .35], ich: 1, f: 62, atem: .006 }); A.lid(1, 9, 1); A.finsterJetzt(0); A.lid(.1, .7); }], [1.2, () => { A.tat('Klopfen', () => {
      // Jemand klopft zurück. Langsamer
      K.knock(3, P); K.stille(0); A.ruettel(.12); spaeter(1.3, () => denkt('Nichts. Natürlich nichts.', 1.8)); spaeter(3.9, () => K.knock(1, { x: cx + .4, z: cz + 1 })); spaeter(4.9, () => K.knock(1, { x: cx + .4, z: cz + 1 })); spaeter(5.9, () => { K.knock(1, { x: cx + .4, z: cz + 1 }); A.ruettel(.15); }); spaeter(7, () => { denkt('Das war von außen.', 2.2); K.stich(.4); n = {}; K.stille(1); dann(); }); }); }]);
  }

  // ---------- Hinauf aus dem Grab ----------
  function hinauf(start) {
    A.finsterJetzt(1); K.dumpf(.8, .1); folge([.3, () => { K.bruch(P); K.erde(1); denkt('Erde im Mund. Ich brauche keine Luft. Ich will nur welche haben.', 3); }], [1.1, () => K.erde(1)], [1, () => { K.erde(1); K.schleifen(P, .5, 1); }], [1.3, () => { K.schlag(); K.dumpf(0, .4); start(); G.fest = true; K.gasp(); K.erde(.8); P.fig.los(); P.fig.spiel('stuetzt', { neu: 1 }); W.sk.miene(P.fig, { kiefer: .8 }); const a = P.ry; kamera({ p: () => [P.x + Math.sin(a + .7) * 1.7, .30, P.z + Math.cos(a + .7) * 1.7], z: () => [P.x, .62, P.z], f: 44, atem: .008 }); A.finsterJetzt(0); A.lid(1, 9, 1); A.lid(0, 1.4); }], [2.2, () => { W.sk.miene(P.fig, { kiefer: 0 }); denkt('Auf dem Stein steht mein Name. Falsch geschrieben.', 2.8); }], [1.2, () => { P.fig.los('stuetzt'); P.fig.spiel('knien', { neu: 1 }); }], [1.5, () => { P.fig.los(); kamera(); G.fest = false; }]);
  }

  // ---------- Der erste eigene Biss ----------
  // Erst die Zähne, dann der Hals, dann nur noch Rot und sein Herz
  function ersterBiss(e, a, dann) {
    const q = [Math.cos(a), -Math.sin(a)], mx = () => (P.x + e.x) / 2, mz = () => (P.z + e.z) / 2, l = O().lampe(mx() + q[0], 1.7, mz() + q[1], 0xffb070, 8, 3); l.x = mx() + q[0] * .9 + Math.sin(a) * .3; l.y = 1.75; l.z = mz() + q[1] * .9 + Math.cos(a) * .3; l.int = 8; l.range = 3; A.lichtNeu(); P.fig.los(); const ok = G.ohneKasimir; G.ohneKasimir = true; W.sk.miene(P.fig, { kiefer: 0, zorn: .4 }); W.sk.miene(e.fig, { schreck: 1, kiefer: .35 });
    kamera({ p: () => { const [x, y, z] = teil(P.fig, 4); return [x + Math.sin(a) * .30 + q[0] * .56, y + .02, z + Math.cos(a) * .30 + q[1] * .56]; }, z: () => teil(P.fig, 4, 0, .01, 0), f: 32, scharf: 1, atem: .008 }); K.stille(0); A.lid(0, 9); K.stich(.8);
    folge([.5, () => { W.sk.miene(P.fig, { kiefer: 1.1, zorn: 1.1 }); K.rau(70, 62, 1.0, .2, 30); }], [.75, () => { P.x = e.x - Math.sin(a) * .35; P.z = e.z - Math.cos(a) * .35; P.fig.los(); P.fig.spiel('zubeissen', { neu: 1 }); e.fig.los(); e.fig.spiel('gebissen', { neu: 1 }); K.bite(e); K.gasp(e); A.rot(.9); A.ruettel(.4); kamera({ p: () => [mx() + q[0] * 1.15 - Math.sin(a) * .25, 1.66, mz() + q[1] * 1.15 - Math.cos(a) * .25], z: () => [mx(), 1.50, mz()], f: 34, scharf: 1, atem: .008 }); W.sk.miene(P.fig, { kiefer: .5 }); }], [.5, () => { P.fig.modell?.blut(1.6); W.blut.tropft(z => { const [x, y, w] = teil(e.fig, 4, q[0] * .05, -.17, q[1] * .05); return z.set(x, y, w); }, { takt: .5, r: .005 }); K.schluck(); }], [1.2, () => { K.heart(1.2); K.dumpf(.4, .5); denkt('Warm.', 2); A.zustand('adern', .45, 6); }], [.45, () => A.zustand('adern', .1, 2)], [1.2, () => { K.heart(1); K.schluck(); }], [.9, () => { l.aus = 1; G.ohneKasimir = ok; P.fig.los(); A.lichtNeu(); K.dumpf(0, .4); W.blut.leer(); for (const z of [P.fig, e.fig]) W.sk.miene(z, { kiefer: 0, zorn: 0, schreck: 0 }); dann(); }]);
  }

  function schritt(dt, zeit) {
    t = zeit; if (n.ke) { const q = n.ke, u = q.u; u.t.value = t; if (q.schw > 0) q.schw = Math.max(0, q.schw - dt * 1.5); u.schwarz.value = glatt((q.schw || 0) * 2.2); n.zug = lerp(n.zug || 0, n.zugZ || 0, Math.min(1, dt * 14)); u.zug.value = n.zug; q.l.int = 5 * q.hell * (1 - .88 * u.schwarz.value) * (.93 + .05 * Math.sin(t * 13) + .04 * Math.sin(t * 7.3)); if (n.vo && !n.vo.aus) n.vo.int = 8 * q.hell * (1 - .92 * u.schwarz.value) * (.94 + .04 * Math.sin(t * 13) + .04 * Math.sin(t * 7.3)); }
    if (n.dorf) { const u = n.dorf; n.visT += dt; u.t.value = t; u.k.value = clamp(n.visT / 14.2, 0, 1); u.geht.value = clamp((n.visT - 2.6) / 10.8, 0, 1) * 1.15; u.blitz.value = Math.max(0, u.blitz.value - dt * 2.2) * (A.soft ? .3 : 1); }
    if (n.vis) { n.vis.t.value = t; n.visT += dt; n.vis.k.value = clamp(n.visT / n.visS, 0, 1); }
    const f = M().fremd; if (f && n.hub != null) { n.hu = lerp(n.hu || 0, n.hub, Math.min(1, dt * 6)); f.hoehe = n.hu; }
    if (n.teil === 'luft') { n.luft -= dt; const k = 1 - clamp(n.luft / n.luftSek, 0, 1); A.finster(.78 * k * k); if ((n.lu = (n.lu || 0) - dt) < 0) { n.lu = lerp(1.0, .38, k); if (k > .35) { K.heart(.7 + k * .4); A.weh(.2 * k); } } if (n.luft <= 0) trink(n.lk); }
  }
  return { teil: () => n.teil, griff, liegt, kreis, hand, schnitt, tropfen, daumen, laeuft, trink, seinBlut, lauf, biss, boden, zaehlen, titel, vorspiel, sarg, hinauf, ersterBiss, schritt, setze: o => Object.assign(n, o), kerze, buehne };
};
