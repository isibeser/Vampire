if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Blut und alles, was fliegt: runde, gestreckte Tropfen mit nassem Glanz, Nebel, Staub, Funken, Flecken an Boden und Wand,
// zähe Fäden, reifende Tropfen, Rinnsale und Wunden auf der Haut. Alles wird von denselben Kerzen beleuchtet wie der Raum.
// Kein Teilchen hat Ecken: Jede Form entsteht im Bildpunkt aus einer Kugel, einem Zylinder oder einem Höhenbild.
window.baueBlut = function (THREE, W) {
  const { scene, cam, U, tinte } = W, hand = matchMedia('(pointer:coarse)').matches, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a = 1, b) => b == null ? Math.random() * a : a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const NT = hand ? 240 : 700, NW = hand ? 60 : 130, NF = hand ? 130 : 280, NG = hand ? 60 : 140;
  const ROT = [.150, .0028, .0045], DUENN = [.46, .014, .012];

  // ---------- Nasses Licht: die Lampen des Raums, der Mond und ein schmaler Himmelsglanz ----------
  const NASS = U.kGlsl.kopf + /* glsl */`
uniform float bHell;
vec3 nass(vec3 p,vec3 n,vec3 v,vec3 f,float g,float t){vec3 D=vec3(0.),S=vec3(0.);
 if(kAn>.5){for(int i=0;i<NL;i++){vec3 d=lOrt[i]-p;float r2=dot(d,d);vec3 l=d*inversesqrt(r2),c=mix(vec3(dot(lFarbe[i],vec3(.33))),lFarbe[i],.62)*lFlack[i];float nl=dot(n,l),nh=max(0.,dot(n,normalize(l+v)));D+=c*(max(0.,nl*.72+.28)+t*.7*max(0.,-nl))/(r2+.3);S+=c*smoothstep(-.1,.15,nl)*(pow(nh,380.)*1.1+pow(nh,60.)*.016)/(r2*.55+.5);}S/=1.+dot(S,vec3(.33))*.6;
  float ol=kAus>.5?ortLicht(p).y:1.,m=mond(p);D+=mondF*m*max(0.,dot(n,mondR)*.7+.3)/3.14159+mix(umgebU,umgeb,.5+.5*n.y)*1.7*ol;S+=mondF*m*(pow(max(0.,dot(n,normalize(mondR+v))),700.)*.35+pow(max(0.,dot(n,normalize(mondR+v))),70.)*.006)+umgeb*ol*.5*smoothstep(.80,.985,dot(n,normalize(v+vec3(.15,.95,.1))));}
 else{vec3 l=normalize(vec3(-.45,.75,.35)),h=normalize(v+l);D=vec3(.62,.60,.64)*(.35+.65*max(0.,dot(n,l)))*bHell;S=vec3(.62,.6,.68)*(pow(max(0.,dot(n,h)),180.)*.9+pow(max(0.,dot(n,h)),26.)*.07)*bHell;}
 float fr=pow(1.-max(0.,dot(n,v)),4.);return f*D+(S+fr*(kAn>.5?umgeb*.5+D*.03:vec3(.03,.035,.05)))*g;}
vec3 matt(vec3 p){vec3 D=vec3(0.);if(kAn<.5)return vec3(.5,.52,.6)*bHell;for(int i=0;i<NL;i++){vec3 d=lOrt[i]-p;D+=mix(vec3(dot(lFarbe[i],vec3(.33))),lFarbe[i],.7)*lFlack[i]/(dot(d,d)+.6);}return D*.55+umgeb*1.3*(kAus>.5?ortLicht(p).y:1.)+mondF*mond(p)*.22;}
`;
  const bHell = { value: 1 }, uni = o => ({ ...U.kUni, bHell, ...o });
  const quad = new THREE.PlaneGeometry(1, 1), scheibe = new THREE.CircleGeometry(.5, hand ? 14 : 20);
  // Beim ersten Einsatz müsste ein Effekt erst übersetzt werden, das ruckelt. warm: ein paar Bilder lang sind alle Schwärme leer dabei
  const alle = []; let warm = false; function waermen(an) { warm = an; for (const m of alle) m.visible = an || m.geometry.instanceCount > 0; }
  function schar(n, attr, mat, reihe, form = quad) {
    const g = new THREE.InstancedBufferGeometry(); g.index = form.index; g.setAttribute('position', form.attributes.position); if (form.attributes.normal) g.setAttribute('normal', form.attributes.normal); const a = {}; for (const k in attr) { a[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * attr[k]), attr[k]).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a[k]); }
    g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = reihe; m.visible = false; scene.add(m); tinte(m);
    alle.push(m); return { m, a, n, setze(z) { g.instanceCount = z; m.visible = z > 0 || warm; if (!z) return; for (const k in a) { a[k].clearUpdateRanges(); a[k].addUpdateRange(0, z * attr[k]); a[k].needsUpdate = true; } } };
  }

  // ---------- Tropfen und Krümel ----------
  // Bildschirmtreue Ellipsen entlang der Flugbahn, hinten spitz. iC.a: 1 nass, 0 matt; negativ: klar wie Wasser
  const TV = /* glsl */`attribute vec4 iP,iV,iC;varying vec2 u;varying vec3 vP,vS,vA,vE;varying vec4 vC;varying float vL,vK;
void main(){float l=length(iV.xyz);vec3 e=cameraPosition-iP.xyz;float d=length(e);e/=d;vec3 a=l>.05?iV.xyz/l:vec3(0.,1.,0.),s=cross(a,e);float sl=length(s);if(sl<.06)s=cross(vec3(.02,1.,.01),e);s=normalize(s);a=cross(e,s);
 float st=1.+min(iV.w,l*.34*sl)*step(.05,l);float px=iP.w*projectionMatrix[1][1]/d*420.;vK=min(1.,px/.8);float r=iP.w*max(1.,.8/px);
 u=position.xy*2.;float sp=min(1.,(st-1.)*.9);vec2 q=position.xy;
#ifdef RUND
 q.x*=mix(1.,mix(1.,.20,smoothstep(.55,-1.,u.y)),sp);
#endif
 vec3 p=iP.xyz+(s*q.x+a*q.y*st)*r*2.;vP=p;vS=s;vA=a;vE=e;vC=iC;vL=st;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const tropfM = new THREE.ShaderMaterial({ name: 'tropfen', defines: { RUND: 1 }, side: THREE.DoubleSide, uniforms: uni({}), vertexShader: TV, fragmentShader: NASS + /* glsl */`varying vec2 u;varying vec3 vP,vS,vA,vE;varying vec4 vC;varying float vL,vK;
void main(){float r=min(1.,length(u));vec3 n=normalize(vS*u.x+vA*u.y/vL+vE*sqrt(max(.003,1.-r*r)));float g=vC.a;vec3 f=mix(vC.rgb,vC.rgb*vec3(3.,4.,2.6),pow(r,3.)*.8*g);gl_FragColor=vec4(min(nass(vP,n,vE,f,g,.7*g),vec3(3.)),gl_FragCoord.w);}` });
  const klarM = new THREE.ShaderMaterial({ name: 'wassertropfen', transparent: true, depthWrite: false, uniforms: uni({}), vertexShader: TV, fragmentShader: NASS + /* glsl */`varying vec2 u;varying vec3 vP,vS,vA,vE;varying vec4 vC;varying float vL,vK;
void main(){vec2 q=u;q.x/=mix(1.,mix(1.,.24,smoothstep(.55,-1.,q.y)),min(1.,(vL-1.)*.9));float r=length(q),w=max(fwidth(r),.02),al=1.-smoothstep(1.-w*1.6,1.,r);if(al<.01)discard;vec3 n=normalize(vS*q.x+vA*q.y/vL+vE*sqrt(max(.0,1.-min(1.,r*r)))),c=nass(vP,n,vE,vC.rgb*.25,1.5,.6);al*=min(1.,.22+.6*r*r*r+dot(c,vec3(.5)));gl_FragColor=vec4(min(c,vec3(3.)),al*vK);}` });
  const tr = schar(NT, { iP: 4, iV: 4, iC: 4 }, tropfM, 0, scheibe), kl = schar(hand ? 60 : 160, { iP: 4, iV: 4, iC: 4 }, klarM, 6), teil = [];

  // ---------- Wolken: Blutnebel, Staub, Rauch ----------
  const wolkeT = (() => { const n = 128, c = document.createElement('canvas'); c.width = n * 4; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) for (let i = 0; i < 70; i++) { const a = rnd(6.283), d = Math.pow(Math.random(), .7) * 34, r = rnd(6, 24) * (1 - d / 70), px = k * n + 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d, g = x.createRadialGradient(px, py, 0, px, py, r), h = rnd(.05, .17); g.addColorStop(0, `rgba(255,255,255,${h})`); g.addColorStop(.6, `rgba(255,255,255,${h * .35})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); } const t = new THREE.CanvasTexture(c); return t; })();
  const wolkeM = new THREE.ShaderMaterial({ name: 'wolken', transparent: true, depthWrite: false, uniforms: uni({ t: { value: wolkeT } }), vertexShader: NASS + /* glsl */`attribute vec4 iP,iC;attribute vec3 iR;varying vec2 u;varying vec4 vC;varying vec3 vP;
void main(){vec3 e=normalize(cameraPosition-iP.xyz),s=normalize(cross(vec3(0.,1.,.001),e)),a=cross(e,s);float c=cos(iR.x),d=sin(iR.x);vec2 q=mat2(c,d,-d,c)*position.xy;vec3 p=iP.xyz+(s*q.x+a*q.y)*iP.w;vP=p;u=vec2((position.x+.5+iR.y)/4.,position.y+.5);
 vC=vec4(iC.rgb*mix(matt(iP.xyz),vec3(1.),iR.z),iC.a*smoothstep(.12,.7,distance(cameraPosition,iP.xyz)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'uniform sampler2D t;varying vec2 u;varying vec4 vC;varying vec3 vP;void main(){float a=texture2D(t,u).a;a=smoothstep(.03,.85,a)*vC.a*smoothstep(0.,.16,vP.y+.05);if(a<.004)discard;gl_FragColor=vec4(min(vC.rgb,vec3(2.5)),a);}' });
  const wo = schar(NW, { iP: 4, iC: 4, iR: 3 }, wolkeM, 7), wolken = [];

  // ---------- Funken: kurze glühende Striche ----------
  const glutM = new THREE.ShaderMaterial({ name: 'funken', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: /* glsl */`attribute vec4 iP,iV;attribute vec3 iC;varying vec2 u;varying vec3 vC;
void main(){vec3 e=normalize(cameraPosition-iP.xyz);float l=length(iV.xyz);vec3 a=l>.05?iV.xyz/l:vec3(0.,1.,0.),s=cross(a,e);float sl=length(s);s=sl<.05?normalize(cross(vec3(0.,1.,.01),e)):s/sl;a=cross(e,s);vec3 p=iP.xyz+s*position.x*iP.w*2.4+a*position.y*(iP.w*2.4+min(.34,l*.045*sl)*iV.w);u=position.xy*2.;vC=iC;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'varying vec2 u;varying vec3 vC;void main(){float k=max(0.,1.-abs(u.y));float a=exp(-u.x*u.x*5.5)*smoothstep(0.,.55,k);float h=exp(-u.x*u.x*40.)*k;gl_FragColor=vec4(vC*a*.7+vec3(1.,.95,.88)*dot(vC,vec3(.33))*h*1.1,min(1.,a*1.2));}' });
  const gl = schar(NG, { iP: 4, iV: 4, iC: 3 }, glutM, 8), funkenL = [];

  // ---------- Flecken: Höhenbilder, R Dicke, G wann das Blut dort ankommt ----------
  // 0 bis 2 runde Aufschläge, 3 und 4 schräge, 5 Lache, 6 und 7 Wand mit Läufern
  const KA = 256, fleckT = (() => {
    const c = document.createElement('canvas'); c.width = KA * 4; c.height = KA * 2; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter';
    const tupf = (px, py, r, h = 1, sx = 1, w = 0) => { x.save(); x.translate(px, py); x.rotate(w); x.scale(sx, 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(255,255,255,${.95 * h})`); g.addColorStop(.45, `rgba(255,255,255,${.55 * h})`); g.addColorStop(.8, `rgba(255,255,255,${.12 * h})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); };
    for (let k = 0; k < 8; k++) { const ox = (k % 4) * KA, oy = (k >> 2) * KA, M = KA / 2; x.save(); x.beginPath(); x.rect(ox + 2, oy + 2, KA - 4, KA - 4); x.clip();
      if (k < 3) { tupf(ox + M, oy + M, 46, 1); for (let i = 0; i < 9; i++) { const a = rnd(6.28); tupf(ox + M + Math.cos(a) * 24, oy + M + Math.sin(a) * 24, rnd(16, 30), .6); } const arme = 9 + k * 4; for (let i = 0; i < arme; i++) { const a = i / arme * 6.283 + rnd(-.2, .2), l = rnd(8, 30); for (let j = 0; j < 5; j++) tupf(ox + M + Math.cos(a) * (36 + l * j / 4), oy + M + Math.sin(a) * (36 + l * j / 4), 9 - j * 1.1, .55, 1.4, a); if (i % 2) tupf(ox + M + Math.cos(a) * (46 + l + rnd(6, 26)), oy + M + Math.sin(a) * (46 + l + rnd(6, 26)), rnd(3, 6.5), 1.2, rnd(1, 1.6), a); } for (let i = 0; i < 16; i++) { const a = rnd(6.28), d = rnd(70, 116); tupf(ox + M + Math.cos(a) * d, oy + M + Math.sin(a) * d, rnd(1.8, 4), 1.2); } }
      else if (k < 5) { for (let i = 0; i < 12; i++) tupf(ox + M + rnd(-5, 5), oy + 70 + i * 6, 27 - i * 1.3, .5); for (let i = 0; i < 15 + k * 2; i++) { const s = rnd(-.55, .55), d = rnd(40, 165), px = ox + M + Math.sin(s) * d * .62, py = oy + 62 + Math.cos(s) * d; tupf(px, py, rnd(2.2, 7) * (1 - d / 330), 1.2, rnd(1.6, 3.4), 1.571 - s); } }
      else if (k === 5) { for (let i = 0; i < 22; i++) { const a = rnd(6.28), d = Math.sqrt(Math.random()) * 58; tupf(ox + M + Math.cos(a) * d * 1.12, oy + M + Math.sin(a) * d, rnd(26, 48), .42); } for (let i = 0; i < 7; i++) { const a = rnd(6.28); tupf(ox + M + Math.cos(a) * rnd(84, 108), oy + M + Math.sin(a) * rnd(80, 104), rnd(4, 10), 1); } }
      else { const y0 = 44; tupf(ox + M, oy + y0, 30, 1); for (let i = 0; i < 10; i++) { const a = rnd(6.28), d = rnd(12, 62); tupf(ox + M + Math.cos(a) * d, oy + y0 + Math.sin(a) * d * .55, rnd(4, 14), .8); } for (let i = 0; i < 7; i++) { let px = ox + M + rnd(-50, 50) * (i ? 1 : .1), w = rnd(2.6, 5.2) * (i ? .8 : 1.3); const l = rnd(50, 190) * (i ? .8 : 1), p0 = rnd(6.28); for (let y = 0; y < l; y += 1.5) { px += Math.sin(y * .05 + p0) * .10; tupf(px, oy + y0 + y, w * (1 - .35 * y / l), .36); } tupf(px, oy + y0 + l, w * 1.5, 1, 1.25, 1.571); } }
      x.restore(); }
    const d = x.getImageData(0, 0, c.width, c.height), q = d.data; for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) { const k = (i / KA | 0) + (y / KA | 0) * 4, a = (i % KA) / KA - .5, b = (y % KA) / KA - .5, o = (y * c.width + i) * 4; q[o + 1] = 255 * clamp(k > 5 ? Math.max(0, (b + .32)) * 1.12 + .06 * Math.sin(i * .21 + k) + .05 : k > 2 && k < 5 ? (b + .5) * .9 : Math.hypot(a, b) * 1.7, 0, 1); q[o + 2] = 0; q[o + 3] = 255; }
    const t = new THREE.DataTexture(new Uint8Array(q.buffer), c.width, c.height); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })();
  const fleckM = new THREE.ShaderMaterial({ name: 'flecken', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide, uniforms: uni({ t: { value: fleckT } }), vertexShader: /* glsl */`attribute vec3 iP,iX,iY;attribute vec4 iA;attribute vec3 iC;varying vec2 u;varying vec3 vP,vX,vY;varying vec4 vA;varying vec3 vC;
void main(){vec3 p=iP+iX*position.x-iY*position.y;vP=p;vX=normalize(iX);vY=normalize(iY);vA=iA;vC=iC;u=position.xy+.5;u.y=1.-u.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: NASS + /* glsl */`uniform sampler2D t;varying vec2 u;varying vec3 vP,vX,vY,vC;varying vec4 vA;
vec2 h2(vec2 q){return texture2D(t,(clamp(q,.012,.988)+vec2(mod(vA.x,4.),floor(vA.x/4.)))/vec2(4.,2.)).rg;}
float hh(vec2 q){vec2 k=h2(q);return k.r*smoothstep(0.,.10,vA.y*1.12-k.g);}
void main(){float h=hh(u),a=smoothstep(.20,.32,h);if(a<.02)discard;float e=.007,k=1.-smoothstep(.35,.8,h);vec2 g=vec2(hh(u+vec2(e,0.))-h,hh(u+vec2(0.,e))-h);vec3 N=normalize(cross(vX,-vY)),v=normalize(cameraPosition-vP);if(dot(N,v)<0.)N=-N;
 vec3 n=normalize(N*.30-vX*g.x*(1.+k)*1.5-vY*g.y*(1.+k)*1.5);float tr=vA.z;vec3 f=mix(vC*2.3,vC*.85,smoothstep(.22,.62,h));f=mix(f,vec3(dot(vC,vec3(.5)))*vec3(1.1,.34,.24),tr*.75);
 gl_FragColor=vec4(min(nass(vP,n,v,f,mix(1.05,.12,tr),0.),vec3(2.5)),a*vA.w*mix(.96,.9,tr));}` });
  const fl = schar(NF, { iP: 3, iX: 3, iY: 3, iA: 4, iC: 3 }, fleckM, 2), flecken = []; let flN = 0;

  // ---------- Umgebung: ort.js sagt, wo Boden, Loch und Wand sind ----------
  const raum = { boden: () => 0, wand: null }; let uhr = 0;
  function fleckAn(p, nx, ny, nz, gr, art, o = {}) {
    const N = V(nx, ny, nz), X = V(), Y = V(); if (Math.abs(ny) > .7) { const w = o.w ?? rnd(6.283); Y.set(Math.sin(w), 0, Math.cos(w)); X.crossVectors(Y, N).normalize(); } else { Y.set(0, -1, 0); X.crossVectors(Y, N).normalize(); }
    const q = { p: V(p.x + nx * .012, p.y + ny * (.016 + (flN % 40) * .0002), p.z + nz * .012), X: X.multiplyScalar(gr), Y: Y.multiplyScalar(gr * (o.lang || 1)), art, t: 0, wachs: o.wachs ?? .12, lebt: o.lebt ?? 70, c: o.c || ROT, von: o.von ?? 0, alt: o.alt || 0 };
    if (Math.abs(ny) <= .7) q.p.y -= gr * (o.lang || 1) * .32; flecken[flN++ % NF] = q; return q; }
  function aufschlag(q, n) {   // ein Tropfen trifft etwas
    if (q.c[3] < .5 || q.r < .0045) return; const v = Math.hypot(q.vx, q.vz), wand = Math.abs(n[1]) < .5, p = { x: q.x, y: q.y, z: q.z };
    if (wand) { fleckAn(p, ...n, q.r * rnd(9, 15), q.r > .011 && Math.random() < .75 ? 6 + (Math.random() * 2 | 0) : Math.random() * 3 | 0, { lang: q.r > .011 ? rnd(1.4, 2.6) : 1, wachs: q.r > .011 ? rnd(2.4, 6) : .1, von: .3, c: q.c }); return; }
    const schraeg = v > Math.abs(q.vy) * .75; fleckAn(p, ...n, q.r * (schraeg ? rnd(10, 15) : rnd(7, 12)), schraeg ? 3 + (Math.random() * 2 | 0) : Math.random() * 3 | 0, { w: Math.atan2(q.vx, q.vz), lang: schraeg ? rnd(1.1, 1.5) : 1, wachs: .09, von: .35, c: q.c });
    if (q.r > .012) for (let i = 0; i < 3; i++) tropfen({ x: p.x, y: .03, z: p.z, vx: q.vx * .2 + rnd(-.7, .7), vy: rnd(.5, 1.3), vz: q.vz * .2 + rnd(-.7, .7), r: q.r * rnd(.16, .3), c: q.c, l: .5 }); }

  // ---------- Erzeugen ----------
  function tropfen(o) { if (teil.length >= NT) { if (o.wichtig) teil.shift(); else return null; } const q = { x: o.x, y: o.y, z: o.z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, r: o.r || .008, c: o.c || [...ROT, 1], g: o.g ?? 9.8, st: o.st ?? 2.6, l: o.l ?? 3, f: o.f, zu: o.zu }; if (q.c.length === 3) q.c = [...q.c, 1]; teil.push(q); return q; }
  function wolke(x, y, z, o = {}) { if (wolken.length >= NW) wolken.shift(); wolken.push({ x, y, z, vx: o.vx ?? rnd(-.25, .25), vy: o.vy ?? rnd(.05, .4), vz: o.vz ?? rnd(-.25, .25), s: o.s ?? .3, wx: o.wx ?? 1.1, a: o.a ?? .3, c: o.c || [.3, .28, .25], l: o.l ?? 1.4, t: 0, w: rnd(6.28), dw: rnd(-.5, .5), k: Math.random() * 4 | 0, eigen: o.eigen || 0, br: o.br ?? 2.4 }); }
  // Ein Schwall in eine Richtung (oder in alle), dazu feiner Nebel im Gegenlicht
  function schwall(x, y, z, o = {}) { const n = o.n ?? 14, k = o.kraft ?? 1, c = [...(o.c || ROT), 1]; for (let i = 0; i < n; i++) { const w = o.w == null ? rnd(6.283) : o.w + rnd(-1, 1) * (o.streu ?? .7), f = Math.pow(Math.random(), 1.6), v = rnd(.7, 3.6) * k * (1.25 - f * .6); tropfen({ x: x + rnd(-.03, .03), y: y + rnd(-.03, .03), z: z + rnd(-.03, .03), vx: Math.sin(w) * v, vy: rnd(-.2, 2.9) * k * (o.hoch ?? 1), vz: Math.cos(w) * v, r: lerp(.0035, o.r ?? .017, f * f), c }); }
    if (o.nebel !== 0) nebel(x, y, z, o.nebel ?? Math.min(4, 1 + n / 8), k, o.w, o.c); }
  function nebel(x, y, z, n = 2, k = 1, w = null, c = null) { for (let i = 0; i < n; i++) { const a = w == null ? rnd(6.283) : w + rnd(-.6, .6), v = rnd(.3, 1.3) * k; wolke(x + rnd(-.06, .06), y + rnd(-.06, .06), z + rnd(-.06, .06), { vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: rnd(-.05, .5) * k, s: rnd(.10, .24), wx: rnd(.7, 1.3), a: rnd(.30, .5), c: c ? c.map(q => q * 1.6) : [.30, .010, .012], l: rnd(.35, .75), br: 4 }); } }
  function staub(x, y, z, n = 4, k = 1, c = [.26, .23, .19], a = .20) { for (let i = 0; i < n; i++) { const w = rnd(6.283), v = rnd(.3, 1.3) * k; wolke(x + rnd(-.12, .12), Math.max(.06, y + rnd(-.1, .1)), z + rnd(-.12, .12), { vx: Math.sin(w) * v, vz: Math.cos(w) * v, vy: rnd(.05, .5) * k, s: rnd(.25, .5) * (.7 + .4 * k), wx: rnd(.7, 1.4), a: a * rnd(.7, 1.3), c, l: rnd(.8, 1.7), br: 2.2 }); } }
  function kruemel(x, y, z, n, k, c) { for (let i = 0; i < n; i++) tropfen({ x, y, z, vx: rnd(-2.2, 2.2) * k, vy: rnd(.8, 3.6) * k, vz: rnd(-2.2, 2.2) * k, r: rnd(.005, .015), c: [...c.map(q => q * rnd(.7, 1.2)), 0], st: 0, l: 1.2 }); }
  // Der alte Ruf, den das ganze Spiel benutzt. art: 0 Blut, 1 Knochen und heller Staub, 2 Wasser und Geisterhaftes, 3 dunkler Staub
  function spritz(x, y, z, art = 0, n = 9, kraft = 1) {
    if (art === 0) return schwall(x, y, z, { n: Math.ceil(n * 1.6), kraft, nebel: n >= 6 ? Math.min(5, 1 + n / 8) : 0 });
    if (art === 2) { for (let i = 0; i < n * 1.4; i++) tropfen({ x, y, z, vx: rnd(-2.4, 2.4) * kraft, vy: rnd(1, 4) * kraft, vz: rnd(-2.4, 2.4) * kraft, r: rnd(.004, .014), c: [.35, .55, .62, -1], l: 1.4 }); if (n > 7) for (let i = 0; i < Math.min(6, n / 6); i++) wolke(x + rnd(-.2, .2), y + rnd(-.2, .3), z + rnd(-.2, .2), { s: rnd(.3, .6), a: .16, c: [.16, .26, .32], eigen: .55, l: rnd(.6, 1.3) }); return; }
    const hell = art === 1; staub(x, y, z, Math.min(9, 1 + n / 3), .6 + .6 * kraft, hell ? [.36, .33, .27] : [.115, .10, .092], hell ? .17 : .24); kruemel(x, y, z, Math.min(16, Math.ceil(n * .7)), kraft, hell ? [.42, .38, .29] : [.06, .05, .045]); }
  function funken(x, y, z, n = 8, c = [2, 1.5, .6], w = null, k = 1) { for (let i = 0; i < n; i++) { if (funkenL.length >= NG) funkenL.shift(); const a = w == null ? rnd(6.283) : w + rnd(-.7, .7), v = rnd(1.4, 6) * k; funkenL.push({ x, y, z, vx: Math.sin(a) * v, vy: rnd(.3, 4.4) * k, vz: Math.cos(a) * v, r: rnd(.006, .016), c, l: rnd(.18, .5), t: 0 }); } }
  // Lache am Boden, die langsam größer wird
  const lache = (x, z, gr = 1, o = {}) => fleckAn({ x, y: raum.boden(x, z) ?? 0, z }, 0, 1, 0, gr, 5, { wachs: 2.4, von: .25, lebt: 90, ...o });

  // ---------- Stränge: Fäden in der Luft und Rinnsale auf der Haut ----------
  const strangV = haut => /* glsl */`attribute vec3 aT,aN,aS;varying vec3 vP,vQ,vN;varying vec3 vS;uniform float zeig;
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
void main(){vec3 transformed=position,objectNormal=aN,tT=aT;
#include <morphinstance_vertex>
#include <morphtarget_vertex>
${haut ? `#ifdef USE_SKINNING
mat4 b0=getBoneMatrix(skinIndex.x),b1=getBoneMatrix(skinIndex.y),b2=getBoneMatrix(skinIndex.z),b3=getBoneMatrix(skinIndex.w);mat4 sm=b0*skinWeight.x+b1*skinWeight.y+b2*skinWeight.z+b3*skinWeight.w;sm=bindMatrixInverse*sm*bindMatrix;transformed=(sm*vec4(transformed,1.)).xyz;objectNormal=mat3(sm)*objectNormal;tT=mat3(sm)*tT;
#endif` : ''}
 vec3 p=(modelMatrix*vec4(transformed,1.)).xyz,N=normalize(mat3(modelMatrix)*objectNormal),T=normalize(mat3(modelMatrix)*tT),e=normalize(cameraPosition-p),s;
${haut ? 's=normalize(cross(T,N));vN=N;' : 's=cross(T,e);s=length(s)<.05?vec3(1.,0.,0.):normalize(s);vN=normalize(cross(s,T));if(dot(vN,e)<0.)vN=-vN;'}
 float px=aS.z*projectionMatrix[1][1]/distance(cameraPosition,p)*420.,r=aS.z*max(1.,.55/max(px,.001));vS=vec3(aS.xy,min(1.,px/.55));p+=s*aS.x*r${haut ? '+N*(.0007+.0006*(1.-aS.x*aS.x))' : ''};vP=p;vQ=s;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const strangF = haut => NASS + /* glsl */`varying vec3 vP,vQ,vN,vS;uniform float zeig,deck;uniform vec3 farbe;
void main(){if(vS.y>zeig)discard;float u=vS.x,w=max(fwidth(u),.02),al=${haut ? '(1.-smoothstep(1.-w*1.5,1.,abs(u)))*vS.z*deck' : '1.'};if(al<.01)discard;float h=sqrt(max(0.,1.-u*u));vec3 n=normalize(normalize(vQ)*u*${haut ? '.9' : '1.'}+normalize(vN)*max(h,.05)),v=normalize(cameraPosition-vP);vec3 f=mix(farbe*2.6,farbe,smoothstep(.1,.75,h));
 gl_FragColor=vec4(min(nass(vP,n,v,f,1.15,.6),vec3(3.)),${haut ? 'al*mix(.72,.97,h)' : 'gl_FragCoord.w'});}`;
  const strangM = haut => { const m = new THREE.ShaderMaterial({ name: haut ? 'rinnsal' : 'faden', transparent: haut, depthWrite: !haut, side: THREE.DoubleSide, uniforms: uni({ zeig: { value: 1 }, deck: { value: 1 }, farbe: { value: V(...ROT) } }), vertexShader: strangV(haut), fragmentShader: strangF(haut) }); if (haut) { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -4; } return m; };
  function bandGeo(n) { const g = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } for (const [k, z] of [['position', 3], ['aT', 3], ['aN', 3], ['aS', 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array((n + 1) * 2 * z), z).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ix); return g; }
  const ring = (g, i, p, T, N, s, r) => { const P = g.attributes.position, A = g.attributes.aT, B = g.attributes.aN, S = g.attributes.aS; for (const k of [0, 1]) { const o = i * 2 + k; P.setXYZ(o, p.x, p.y, p.z); A.setXYZ(o, T.x, T.y, T.z); B.setXYZ(o, N.x, N.y, N.z); S.setXYZ(o, k ? 1 : -1, s, r); } };
  const straenge = [], NS = 56, a_ = V(), b_ = V(), p_ = V(), q_ = V(), T_ = V(), hoch = V(0, 1, 0);

  // Ein Faden von a nach b (beides Funktionen, die einen Ort liefern). Er schießt nicht, er zieht: vorn ein Tropfen, dahinter wird er dünner
  // o: r Dicke, da: beim Ankommen, perlen: Stärke der Verdickungen, wurf: wie weit das Blut waagerecht fliegt, ehe es fällt
  function faden(o) {
    const g = bandGeo(NS), m = new THREE.Mesh(g, strangM(false)); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); tinte(m);
    const f = { m, o, t: 0, kopf: 0, v: .12, los: 0, riss: 0, ph: rnd(9), r: o.r ?? .0042, soll: o.r ?? .0042, tot: 0, los_() { f.los = 1; }, dick(r) { f.soll = r; }, weg() { f.tot = 1; } };
    f.schritt = dt => { f.t += dt; const A = o.a(a_), B = o.b(b_), L = Math.max(.02, A.distanceTo(B)); if (f.kopf < 1) { f.v += dt * 5.2; f.kopf = Math.min(1, f.kopf + f.v * dt / L); if (f.kopf >= 1) o.da?.(B); } else if (o.fluss && !f.los && (f.fl = (f.fl || 0) - dt) < 0) { f.fl = rnd(.05, .16); o.fluss(B); }
      f.r = lerp(f.r, f.soll, Math.min(1, dt * 4)); if (f.los) { f.riss += dt * (1.2 + f.riss * 5); if (!f.gel && f.riss > .10) { f.gel = 1; for (let i = 0; i < 6; i++) { p_.lerpVectors(A, B, rnd(.3, .9)); tropfen({ x: p_.x, y: p_.y, z: p_.z, vy: rnd(-.6, -.1), vx: rnd(-.05, .05), vz: rnd(-.05, .05), r: f.r * rnd(.6, 1.1), wichtig: 1 }); } } if (f.riss > 1) f.tot = 1; }
      const w = o.wurf ?? 0; for (let i = 0; i <= NS; i++) { const s = i / NS * f.kopf, ss = Math.pow(s, 1 - .45 * w); p_.set(lerp(A.x, B.x, ss), lerp(A.y, B.y, Math.pow(s, 1 + w * .9)), lerp(A.z, B.z, ss)); const y = Math.sin(s * 3.14159); p_.x += Math.sin(f.t * 1.7 + s * 5 + f.ph) * .0022 * y; p_.z += Math.cos(f.t * 1.3 + s * 4 + f.ph) * .0022 * y; if (i) T_.subVectors(p_, q_).normalize(); else T_.set(0, -1, 0); q_.copy(p_);
        let r = f.r * lerp(1.25, .62, Math.pow(s, .5)) * (1 + (o.perlen ?? .7) * 1.3 * Math.pow(.5 + .5 * Math.sin(s * 15 - f.t * 6.5 + f.ph + Math.sin(s * 7) * 1.2), 7)); r *= 1 + 1.5 * Math.exp(-s * 26); if (f.kopf < 1) r = Math.max(r * Math.min(1, (f.kopf - s) * 30 + .15), f.r * 1.7 * Math.sqrt(Math.max(0, 1 - Math.pow((f.kopf - s) * L / (f.r * 2.6) - 1, 2)))); if (f.los) { const mitte = .42, d = Math.abs(s - mitte); r *= clamp((d - f.riss * .62) * 9, 0, 1); if (d < f.riss * .62 + .1 && d > f.riss * .62) r = Math.max(r, f.r * 1.1 * Math.sin((d - f.riss * .62) * 31.4)); }
        ring(g, i, p_, T_, hoch, s, Math.max(0, r)); if (i === 1) ring(g, 0, a_, T_, hoch, 0, f.r * 1.6); }
      for (const k in g.attributes) g.attributes[k].needsUpdate = true; };
    f.schritt(.001); straenge.push(f); return f; }

  // Ein Tropfen, der erst reift, schwer wird, einen Faden zieht und dann fällt
  // o: a Ort, r Größe, reif Dauer, ziel: Höhe oder Funktion (Ort), f beim Aufschlag, zeit: Zeitlupe
  function reift(o) {
    const g = bandGeo(NS), m = new THREE.Mesh(g, strangM(false)); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); tinte(m); const R = o.r ?? .006, f = { m, t: 0, tot: 0, weg() { f.tot = 1; } }; let ab = 0, fall = 0, weg = 0;
    f.schritt = dt => { f.t += dt; const A = o.a(a_), reif = o.reif ?? 1.6, k = clamp(f.t / reif, 0, 1); let L = R * (.7 + 2.0 * k * k); if (f.t > reif && !weg) { fall += dt * (o.zeit ?? 1); L += 4.9 * fall * fall; } const hals = f.t > reif ? R * .42 * Math.exp(-fall * 11) : R * lerp(1, .5, k);
      if (!weg && (L > (o.reisst ?? .13) || o.nur && f.t > o.nur)) { weg = 1e-4; ab = L; const z = o.ziel; tropfen({ x: A.x, y: A.y - L, z: A.z, vy: -9.8 * fall * .8, r: R * .92, g: 9.8 * (o.zeit ?? 1), wichtig: 1, f: o.f, zu: typeof z === 'function' ? z : z != null ? () => ({ y: z }) : null }); for (let i = 1; i < 3; i++) tropfen({ x: A.x, y: A.y - L * (.4 + i * .2), z: A.z, vy: -9.8 * fall * .5, r: R * .2, g: 9.8 * (o.zeit ?? 1) }); o.ab?.(); }
      if (weg) { weg += dt; L = Math.max(R * .8, ab * Math.exp(-weg * 16)); if (weg > (o.bleibt ?? .5)) f.tot = 1; }
      const kr = R * (weg ? .5 : .45 + .55 * k); for (let i = 0; i <= NS; i++) { const s = i / NS; p_.set(A.x, A.y - L * s, A.z); T_.set(0, -1, 0); const d = (1 - s) * L, kopf = d < kr * 2 ? kr * Math.sqrt(Math.max(0, 1 - Math.pow(d / kr - 1, 2))) : 0; const r = Math.max(hals * (1 + 1.6 * Math.exp(-s * L / R * 1.6)), kopf) * (i === NS ? 0 : 1); ring(g, i, p_, T_, hoch, s, r); }
      for (const q in g.attributes) g.attributes[q].needsUpdate = true; };
    f.schritt(.001); straenge.push(f); return f; }

  // ---------- Auf der Haut ----------
  // Alles in der Ruhehaltung der Figur (Meter, y nach oben, z nach vorn). Die Knochen nehmen es danach von selbst mit
  const hautVon = fig => fig.modell?.teile?.[0], P1 = V(), P2 = V(), N1 = V(), N2 = V();
  function naechste(h, p, um = null) { const P = h.geometry.attributes.position; let b = -1, m = 1e9; const l = um || { length: P.count }; for (let k = 0; k < l.length; k++) { const i = um ? um[k] : k, x = P.getX(i) - p.x, y = P.getY(i) - p.y, z = P.getZ(i) - p.z, d = x * x + y * y + z * z; if (d < m) { m = d; b = i; } } return b; }
  // Alle Ecken in einem Umkreis, dazu die Dreiecke dazwischen
  function umkreis(h, p, r) {
    const P = h.geometry.attributes.position, I = h.geometry.index, l = [], da = new Set(); for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - p.x) < r && Math.abs(P.getY(i) - p.y) < r && Math.abs(P.getZ(i) - p.z) < r) { l.push(i); da.add(i); }
    const dr = l.dr = [], n = I ? I.count : P.count, ix = I ? k => I.getX(k) : k => k; for (let k = 0; k < n; k += 3) { const q = ix(k), e = ix(k + 1), c = ix(k + 2); if (!da.has(q) || !da.has(e) || !da.has(c)) continue; const A = V().fromBufferAttribute(P, q), B = V().fromBufferAttribute(P, e), C = V().fromBufferAttribute(P, c), m = A.clone().add(B).add(C).multiplyScalar(1 / 3); dr.push({ i: [q, e, c], t: new THREE.Triangle(A, B, C), m, r: Math.sqrt(Math.max(m.distanceToSquared(A), m.distanceToSquared(B), m.distanceToSquared(C))) }); }
    return l;
  }
  // Den Punkt genau auf das nächste Dreieck der Haut legen. um.ort merkt sich, wo: drei Ecken und ihre Anteile
  function haften(h, p, um, N) {
    const Q = h.geometry.attributes.normal; let b = null, m = 1e9; for (const d of um.dr) { const f = d.m.distanceTo(p) - d.r; if (f > 0 && f * f > m) continue; d.t.closestPointToPoint(p, P1); const e = P1.distanceToSquared(p); if (e < m) { m = e; b = d; P2.copy(P1); } }
    if (!b) { const i = naechste(h, p, um.length ? um : null); p.fromBufferAttribute(h.geometry.attributes.position, i); N.fromBufferAttribute(Q, i); um.ort = { i: [i, i, i], w: [1, 0, 0] }; return p; }
    p.copy(P2); if (!b.t.getBarycoord(p, P1)) P1.set(1, 0, 0); const w = [P1.x, P1.y, P1.z]; N.set(0, 0, 0); b.i.forEach((i, k) => { N.x += Q.getX(i) * w[k]; N.y += Q.getY(i) * w[k]; N.z += Q.getZ(i) * w[k]; }); N.normalize(); um.ort = { i: b.i, w }; return p;
  }
  // Ein Netz auf der Haut festmachen: Knochengewichte und Mimik der drei Ecken darunter, nach Anteil gemischt
  function gebunden(h, geo, stellen, je, mat) {
    const q = h.geometry, SI = q.attributes.skinIndex, SW = q.attributes.skinWeight, z = stellen.length * je, si = new Float32Array(z * 4), sw = new Float32Array(z * 4), mo = q.morphAttributes.position || [], neu = mo.map(() => new Float32Array(z * 3));
    stellen.forEach((o, k) => { const g = {}; o.i.forEach((i, e) => { for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c) * o.w[e]; if (w) { const b = SI.getComponent(i, c); g[b] = (g[b] || 0) + w; } } }); const l = Object.entries(g).sort((a, b) => b[1] - a[1]).slice(0, 4), su = l.reduce((a, b) => a + b[1], 0) || 1; for (let j = 0; j < je; j++) { l.forEach(([b, w], c) => { si[(k * je + j) * 4 + c] = +b; sw[(k * je + j) * 4 + c] = w / su; }); mo.forEach((a, u) => { for (let c = 0; c < 3; c++) { let v = 0; o.i.forEach((i, e) => { v += a.getComponent(i, c) * o.w[e]; }); neu[u][(k * je + j) * 3 + c] = v; } }); } });
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); if (mo.length) { geo.morphTargetsRelative = true; geo.morphAttributes.position = neu.map(a => new THREE.BufferAttribute(a, 3)); }
    const m = new THREE.SkinnedMesh(geo, mat); if (mo.length) m.morphTargetInfluences = h.morphTargetInfluences; m.frustumCulled = false; m.renderOrder = 3; h.parent.add(m); m.bind(h.skeleton, h.bindMatrix); tinte(m); return m;
  }
  // Ein Rinnsal: läuft vom Punkt aus der Schwerkraft nach über die Haut. o: l Länge, r Dicke, sek Dauer, ri Richtung statt nach unten, nach Wartezeit, spitz: beide Enden spitz (Schnitt), kleid: auf dem Stoff statt auf der Haut
  function rinnsal(fig, start, o = {}) {
    const h = o.kleid ? fig.modell?.kleid : hautVon(fig); if (!h) return null; const n = Math.max(10, Math.min(64, Math.round((o.l ?? .12) / .003))), p = V(...start), um = umkreis(h, p, (o.l ?? .12) + .04), ri = V(...(o.ri || [0, -1, 0])), g = bandGeo(n), stellen = [], N = V(), alt = V(), ph = rnd(9), T = V(), sch = (o.l ?? .12) / n; haften(h, p, um, N);
    const pt = []; for (let i = 0; i <= n; i++) { pt.push([p.clone(), N.clone()]); stellen.push(um.ort); T.copy(ri).addScaledVector(N, -ri.dot(N)).normalize(); N2.crossVectors(N, T); T.addScaledVector(N2, (o.wild ?? .45) * Math.sin(i * .33 + ph) * Math.sin(i * .11 + ph * 2)); alt.copy(p); p.addScaledVector(T, sch); haften(h, p, um, N); }
    pt.forEach(([q, k], i) => { T.subVectors(pt[Math.min(n, i + 1)][0], pt[Math.max(0, i - 1)][0]).normalize(); const s = i / n; let r = (o.r ?? .0016) * (o.spitz ? Math.pow(Math.sin(Math.min(1, Math.max(0, s)) * 3.14159), .6) : (1.15 - .5 * s) * (1 + .28 * Math.sin(i * .9 + ph) * Math.sin(i * .37))); if (!o.spitz) r *= 1 + .9 * Math.exp(-Math.pow((s - .985) * 22, 2)); ring(g, i, q, T, k, s, i === n && !o.spitz ? 0 : r); });
    const mat = strangM(true); mat.uniforms.zeig.value = 0; if (o.c) mat.uniforms.farbe.value.set(...o.c); const m = gebunden(h, g, stellen, 2, mat), f = { m, t: -(o.nach || 0), sek: o.sek ?? 2.5, tot: 0, ende: pt[n][0], idx: stellen[n], fig, weg() { f.tot = 1; } }; f.schritt = dt => { f.t += dt; const k = clamp(f.t / f.sek, 0, 1); mat.uniforms.zeig.value = o.spitz ? k : 1 - Math.pow(1 - k, 1.7); if (!h.parent) f.tot = 1; }; straenge.push(f); return f; }
  // Einstiche und Schnitte: eine runde, weiche Stelle auf der Haut. art 0 Hof, 1 Loch mit nassem Rand
  const wundM = new THREE.ShaderMaterial({ name: 'wunde', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide, uniforms: uni({ art: { value: 0 }, k: { value: 1 } }), vertexShader: strangV(true).replace('+s*aS.x*r', '').replace('p+=s*aS.x*r+N*(.0007+.0006*(1.-aS.x*aS.x))', 'p+=N*.0005'), fragmentShader: NASS + /* glsl */`varying vec3 vP,vQ,vN,vS;uniform float art,k;void main(){vec2 q=vS.xy;float r=length(q);vec3 v=normalize(cameraPosition-vP),n=normalize(vN),x=normalize(cross(vec3(0.,1.,0.),n)),y=cross(n,x);
 if(art<.5){float a=exp(-r*r*3.4)*smoothstep(1.,.8,r)*.62*k;gl_FragColor=vec4(nass(vP,n,v,vec3(.16,.018,.035),.15,0.),a);return;}
 float w=1.+.10*sin(atan(q.y,q.x)*3.+1.),R=r/w,a=1.-smoothstep(.86,1.,R);if(a<.01)discard;float tief=smoothstep(.50,.22,R),rand=exp(-pow((R-.66)*5.,2.));vec3 m=normalize(n+(x*q.x+y*q.y)*(rand*1.3-tief*1.6));vec3 f=mix(vec3(.30,.010,.012),vec3(.018,.0006,.001),tief);gl_FragColor=vec4(nass(vP,m,v,f,1.2,.4),a*k);}` });
  function stelle(fig, start, r, art) { const h = hautVon(fig); if (!h) return null; const um = umkreis(h, V(...start), r + .035), p = haften(h, V(...start), um, N1), N = N1.clone(), X = V(0, 1, 0).cross(N).normalize(), Y = V().crossVectors(N, X), ri = 5, se = 18, geo = new THREE.BufferGeometry(), pos = [], nor = [], uv = [], ix = [], st = []; const punkt = (a, b) => { const q = p.clone().addScaledVector(X, a * r).addScaledVector(Y, b * r), M = V(); haften(h, q, um, M); pos.push(q.x, q.y, q.z); nor.push(M.x, M.y, M.z); uv.push(a, b, 0); st.push(um.ort); }; punkt(0, 0); for (let j = 1; j <= ri; j++) for (let i = 0; i < se; i++) punkt(Math.cos(i / se * 6.2832) * j / ri, Math.sin(i / se * 6.2832) * j / ri); for (let i = 0; i < se; i++) { ix.push(0, 1 + i, 1 + (i + 1) % se); for (let j = 0; j < ri - 1; j++) { const a = 1 + j * se + i, b = 1 + j * se + (i + 1) % se; ix.push(a, a + se, b, b, a + se, b + se); } } geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aN', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('aT', new THREE.Float32BufferAttribute(nor.map((_, i) => i % 3 === 1 ? 1 : .01), 3)); geo.setAttribute('aS', new THREE.Float32BufferAttribute(uv, 3)); geo.setIndex(ix);
    const mat = wundM.clone(); mat.uniforms = uni({ art: { value: art }, k: { value: 1 } }); const m = gebunden(h, geo, st, 1, mat); if (!art) m.renderOrder = 2; const f = { m, tot: 0, mat, weg() { f.tot = 1; }, schritt() { if (!h.parent) f.tot = 1; } }; straenge.push(f); return f; }
  // Eine Bisswunde am Hals: zwei Einstiche, ein Hof und feine Rinnsale. s: Seite (1 seine linke, -1 seine rechte)
  function biss(fig, s = 1, o = {}) { const mitte = o.ort || [.050 * s, 1.452, .040], l = [stelle(fig, mitte, .024, 0)]; const [x, y, z] = mitte, dx = .0085; const a = [x - dx * s * .5, y + .004, z + dx], b = [x + dx * s * .5, y - .002, z - dx]; l.push(stelle(fig, a, .0036, 1), stelle(fig, b, .0032, 1)); if (o.trocken) return l.filter(Boolean); l.push(rinnsal(fig, [a[0], a[1] - .003, a[2]], { l: o.l ?? .13, r: .0017, sek: 3.4 }), rinnsal(fig, [b[0], b[1] - .003, b[2]], { l: (o.l ?? .13) * .62, r: .0013, sek: 3, nach: .5 }), rinnsal(fig, [a[0], a[1] - .004, a[2] - .002], { l: (o.l ?? .13) * .3, r: .0010, sek: 1.6, nach: 1.2 })); return l.filter(Boolean); }
  // Wo ein Punkt der Haut gerade in der Welt ist
  function ortVon(fig, start) { const h = hautVon(fig); if (!h) return null; const o = Array.isArray(start) ? (() => { const p = V(...start), um = umkreis(h, p, .035); haften(h, p, um, V()); return um.ort; })() : start.i ? start : { i: [start, start, start], w: [1, 0, 0] }, q = V(); return z => { z.set(0, 0, 0); o.i.forEach((i, k) => { if (o.w[k]) z.addScaledVector(h.getVertexPosition(i, q), o.w[k]); }); return z.applyMatrix4(h.matrixWorld); }; }

  // ---------- Schritt und Bild ----------
  let tropfer = []; function tropft(a, o = {}) { const q = { a, t: o.nach || 0, takt: o.takt ?? .9, r: o.r ?? .005, o, tot: 0, weg() { q.tot = 1; } }; tropfer.push(q); return q; }
  function schritt(dt) {
    uhr += dt; for (const q of tropfer) if ((q.t -= dt) < 0) { q.t = q.takt * rnd(.75, 1.4); reift({ a: q.a, r: q.r * rnd(.8, 1.2), reif: Math.min(.8, q.takt * .7), zeit: q.o.zeit, ziel: q.o.ziel, f: q.o.f }); } if (tropfer.some(q => q.tot)) tropfer = tropfer.filter(q => !q.tot);
    let j = 0; for (const q of teil) { q.l -= dt; const x0 = q.x, y0 = q.y, z0 = q.z; q.vy -= q.g * dt; const lu = Math.exp(-dt * .0022 / q.r); q.vx *= lu; q.vz *= lu; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; let aus = q.l <= 0 || q.y < -6;
      if (!aus && q.zu) { const z = q.zu(P1) || P1; if (q.y <= z.y) { q.f?.(q); aus = 1; } }
      if (!aus && raum.wand && (x0 !== q.x || z0 !== q.z)) { const n = raum.wand(x0, z0, q.x, q.z, q.y); if (n) { q.x = n[1]; q.z = n[2]; aufschlag(q, n[0]); aus = 1; } }
      if (!aus && q.vy < 0) { const b = raum.boden(q.x, q.z); if (b != null && q.y <= b + .012 && y0 > b - .3) { q.y = b; if (q.c[3] < .5) { if (Math.abs(q.vy) > 1 && q.c[3] === 0) { q.vy *= -.3; q.vx *= .5; q.vz *= .5; q.y = b + .013; } else { q.vx = q.vz = q.vy = 0; q.g = 0; q.y = b + q.r * .6; q.l = Math.min(q.l, .5); if (q.c[3] < 0) aus = 1; } } else { q.f?.(q); aufschlag(q, [0, 1, 0]); aus = 1; } } }
      if (!aus) teil[j++] = q; } teil.length = j;
    j = 0; for (const q of wolken) { q.t += dt; if (q.t >= q.l) continue; const br = Math.exp(-dt * q.br); q.vx *= br; q.vz *= br; q.vy = q.vy * br + .03 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.s += q.wx * dt * (1 - q.t / q.l) * .9; q.w += q.dw * dt; wolken[j++] = q; } wolken.length = j;
    j = 0; for (const q of funkenL) { q.t += dt; if (q.t >= q.l) continue; q.vy -= 9 * dt; const br = Math.exp(-dt * 1.6); q.vx *= br; q.vz *= br; q.x += q.vx * dt; q.y = Math.max(.015, q.y + q.vy * dt); q.z += q.vz * dt; if (q.y <= .016 && q.vy < 0) q.vy *= -.35; funkenL[j++] = q; } funkenL.length = j;
    for (const q of flecken) if (q) q.t += dt;
    for (let i = straenge.length; i--;) { const s = straenge[i]; if (!s.tot) s.schritt(dt); if (s.tot) { s.m.parent?.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); straenge.splice(i, 1); } }
    zeichne(); }
  function zeichne() {
    bHell.value = U.kAn.value > .5 ? 1 : .55; { const z = [0, 0]; for (const q of teil) { const k = q.c[3] < 0 ? 1 : 0, l = k ? kl : tr, i = z[k]; if (i >= l.n) continue; l.a.iP.setXYZW(i, q.x, q.y, q.z, q.r * Math.min(1, q.l * 6)); l.a.iV.setXYZW(i, q.vx, q.vy, q.vz, q.st); l.a.iC.setXYZW(i, ...q.c); z[k]++; } tr.setze(z[0]); kl.setze(z[1]); }
    { const { iP, iC, iR } = wo.a, l = wolken.length > 40 ? wolken : wolken.sort((a, b) => cam.position.distanceToSquared(b) - cam.position.distanceToSquared(a)); let i = 0; for (const q of l) { const k = q.t / q.l; iP.setXYZW(i, q.x, q.y, q.z, q.s); iC.setXYZW(i, ...q.c, q.a * Math.min(1, q.t * 14) * (1 - k) * (1 - k * .4)); iR.setXYZ(i, q.w, q.k, q.eigen); i++; } wo.setze(i); }
    { const { iP, iV, iC } = gl.a; let i = 0; for (const q of funkenL) { const k = 1 - q.t / q.l; iP.setXYZW(i, q.x, q.y, q.z, q.r * (.4 + .6 * k)); iV.setXYZW(i, q.vx, q.vy, q.vz, 1); iC.setXYZ(i, q.c[0] * k * 1.3, q.c[1] * k * k * 1.3, q.c[2] * k * k * 1.3); i++; } gl.setze(i); }
    { const { iP, iX, iY, iA, iC } = fl.a; let i = 0; for (const q of flecken) { if (!q || q.t > q.lebt) continue; const w = clamp(q.t / q.wachs, 0, 1); iP.setXYZ(i, q.p.x, q.p.y, q.p.z); iX.setXYZ(i, q.X.x, q.X.y, q.X.z); iY.setXYZ(i, q.Y.x, q.Y.y, q.Y.z); iA.setXYZW(i, q.art, lerp(q.von, 1, 1 - (1 - w) * (1 - w)), clamp(Math.max(q.alt, (q.t - 6) / 45), 0, 1), clamp((q.lebt - q.t) / 6, 0, 1)); iC.setXYZ(i, ...q.c.slice(0, 3)); i++; } fl.setze(i); } }
  function leer() { teil.length = wolken.length = funkenL.length = flecken.length = tropfer.length = 0; flN = 0; for (const s of straenge) s.tot = 1; for (const s of straenge.splice(0)) { s.m.parent?.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); } zeichne(); }
  return { waermen, werk: { schar, NASS, uni }, raum, ROT, spritz, schwall, nebel, staub, wolke, kruemel, funken, tropfen, fleckAn, lache, faden, reift, tropft, rinnsal, stelle, biss, ortVon, schritt, leer, get zahl() { return [teil.length, wolken.length, funkenL.length, flecken.length, straenge.length]; } };
};
