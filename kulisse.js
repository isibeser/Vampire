// Kulissen: fertig gebaute Räume mit ausgerechnetem Licht (gebaut mit werkzeug/kulisse.py), genau in der Technik der Grafikprobe.
// Das Kerzenlicht mit allen Schatten steckt in einer Lichtkarte. Hier kommen Relief, nasser Glanz, Flackern, Mondstrahl und der Schatten der Figuren dazu.
// Dateien je Raum: kulissen/<ort>_<raum>.kul (Netz, Lampen, Flammen) und .webp (Lichtkarte). Fehlt eine Datei, baut ort.js den Raum auf die alte Art.
window.baueKulisse = function (THREE, U) {
  const ORT = 'kulissen/', NL = 10, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W2E = 1 / (4 * Math.PI * Math.PI), warm = [1, .54, .24], FARBEN = [warm, [.55, .72, 1], [1, .30, .12], [.45, .75, 1]];
  const vielV = n => ({ value: Array.from({ length: n }, () => V()) });
  Object.assign(U, {
    kAn: { value: 0 }, lOrt: vielV(NL), lFarbe: vielV(NL), lFlack: { value: new Float32Array(NL).fill(1) }, lDyn: { value: new Float32Array(NL) }, lSchl: { value: 0 }, mondR: { value: V(0, 1, 0) }, mondF: { value: V() },
    fO: { value: V(0, 0, 0) }, fN: { value: new THREE.Vector2(0, 1) }, fM: { value: new THREE.Vector4(.9, 2, 4, 1.5) }, fV: { value: V() }, fA: { value: 0 }, fuss: vielV(6), leib: vielV(3), umgeb: { value: V(.03, .04, .062) }, umgebU: { value: V(.016, .015, .018) }, tLicht: { value: null }, kZeit: { value: 0 }, kNass: { value: 1 }
  });
  // ---------- Schattierer ----------
  const KOPF = /* glsl */`
#define NL ${NL}
uniform vec3 lOrt[NL],lFarbe[NL],mondR,mondF,fuss[6],leib[3],umgeb,umgebU,fO,fV;uniform vec2 fN;uniform vec4 fM;uniform float lFlack[NL],lDyn[NL],kZeit,kNass,kAn;uniform int lSchl,fA;
float fensterEins(vec2 q){float b=fM.x;if(q.y>fM.z){float d=q.y-fM.z,R=(b*b+fM.w*fM.w)/(2.*b);b=b-R+sqrt(max(0.,R*R-d*d));if(d>fM.w)return 0.;}float s=smoothstep(b+.03,b-.03,abs(q.x))*smoothstep(fM.y,fM.y+.06,q.y);if(fM.x>.6)s*=smoothstep(.035,.075,abs(abs(q.x)-fM.x*.34));else s*=smoothstep(.035,.075,abs(q.x));s*=smoothstep(.03,.06,abs(q.y-fM.y-(fM.z-fM.y)*.48))*smoothstep(.03,.06,abs(q.y-fM.z));return s;}
float mond(vec3 p){if(fA==0)return 0.;float nr=dot(mondR.xz,fN),t=dot(fO.xz-fN*.3-p.xz,fN)/nr;if(t<0.)return 0.;vec3 q=p+mondR*t;float x=dot(q.xz-fO.xz,fN.yx),s=fensterEins(vec2(x-fV.x,q.y));if(fA>1)s=max(s,fensterEins(vec2(x-fV.y,q.y)));if(fA>2)s=max(s,fensterEins(vec2(x-fV.z,q.y)));return s;}
`;
  const SCHATTEN = /* glsl */`
float figurSchatten(){
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
  return receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
#else
  return 1.;
#endif
}`;
  const RAUM = /* glsl */`
vec3 geometryPosition=-vViewPosition,geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=vec3(0.);
vec3 iblIrradiance=vec3(0.),irradiance=vec3(0.),radiance=vec3(0.),clearcoatRadiance=vec3(0.);float fs=figurSchatten();
vec3 Nw=inverseTransformDirection(normal,viewMatrix),Ng=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
float a_=.0004,b_=.0004,f_=.0004,k_=0.;vec3 frei_=vec3(0.),dyn_=vec3(0.);
for(int i=0;i<NL;i++){vec3 d=lOrt[i]-vWelt;float r2=dot(d,d),e=1./(r2+.05),w=e*lFarbe[i].x*(1.-lDyn[i]);vec3 l=normalize(d);float g=max(0.,dot(Ng,l)),n=max(0.,dot(Nw,l)),eg=1./(r2+.4);a_+=w*g;b_+=w*n;f_+=w*g*lFlack[i];if(i==lSchl)k_=w*g;
  float s=i==lSchl?fs:1.;vec3 q_=lFarbe[i]*e*n*lFlack[i]*s;frei_+=q_;dyn_+=q_*lDyn[i];
  if(n>0.&&e>.012){vec3 lv=normalize((viewMatrix*vec4(l,0.)).xyz);reflectedLight.directSpecular+=lFarbe[i]*eg*n*s*glanz*lFlack[i]*BRDF_GGX(lv,geometryViewDir,normal,material);}}
float relief=clamp(b_/a_,.25,1.7),flack=f_/a_,anteil=k_/a_;
vec3 Lw=vec3(0.);float mo=mond(vWelt+Ng*.02)*max(0.,dot(Ng,mondR));
#ifdef LICHTKARTE
vec3 lk=texture2D(tLicht,vLicht).rgb;Lw=lk*lk*lk*7.8;Lw/=1.+max(Lw.r,Lw.b)*.22;
float mn=mix(1.,clamp(max(0.,dot(Nw,mondR))/max(.2,dot(Ng,mondR)),.4,1.6),step(.2,mo));float waerme=smoothstep(.0,.5,(Lw.r-Lw.b)/(Lw.r+.001));
Lw*=mix(mn,relief,max(waerme,.35))*mix(1.,flack,waerme)*(1.-(1.-fs)*anteil*.92*waerme);Lw+=dyn_;
#else
Lw=frei_*.42*(.6+.4*max(0.,Nw.y))+vec3(.035,.042,.058)*(.7+.3*Nw.y)+mondF*mond(vWelt+Nw*.05)*max(0.,dot(Nw,mondR))/3.14159;
#endif
{float o=1.;for(int i=0;i<6;i++){vec3 d=vWelt-fuss[i];o*=1.-.72*exp(-dot(d.xz,d.xz)*55.-abs(d.y)*9.);}for(int i=0;i<3;i++){vec3 d=vWelt-leib[i];o*=1.-.38*exp(-dot(d.xz,d.xz)*4.5-abs(d.y)*2.);}Lw*=o;}
if(mo>0.)reflectedLight.directSpecular+=mondF*mo*glanz*.5*BRDF_GGX(normalize((viewMatrix*vec4(mondR,0.)).xyz),geometryViewDir,normal,material);
irradiance=Lw*PI;
#ifdef USE_ENVMAP
radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*min(1.,dot(Lw,vec3(3.))+.15);
#endif
RE_IndirectDiffuse(irradiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
RE_IndirectSpecular(radiance,iblIrradiance,clearcoatRadiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
`;
  // Für Figuren (modell.js) und für bewegliche Dinge und Waffen (material.js): dieselben Kerzen, derselbe Mond
  const FIGUR = /* glsl */`if(kAn>.5){vec3 kW=cameraPosition+transpose(mat3(viewMatrix))*(-vViewPosition);IncidentLight kL;kL.visible=true;vec3 kN=inverseTransformDirection(normal,viewMatrix);
for(int i=0;i<=NL;i++){vec3 l;if(i==NL){l=mondR;float m=mond(kW);if(m<=0.)continue;kL.color=mondF*m*1.15;}else{vec3 d=lOrt[i]-kW;float e=1./(dot(d,d)+.25);l=normalize(d);kL.color=mix(vec3(dot(lFarbe[i],vec3(.33))),lFarbe[i],.44)*e*lFlack[i]*PI*1.5*(i==lSchl?mix(.14,1.,figurSchatten()):.8);}
kL.direction=normalize((viewMatrix*vec4(l,0.)).xyz);RE_Direct(kL,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
irradiance=mix(umgebU,umgeb,.5+.5*kN.y)*PI;}
`;
  const DING = /* glsl */`if(kAn>.5){vec3 kW=cameraPosition+transpose(mat3(viewMatrix))*(-vViewPosition),kN=inverseTransformDirection(normal,viewMatrix),kV=normalize(cameraPosition-kW),kS=vec3(0.),kD=vec3(0.);
for(int i=0;i<NL;i++){vec3 d=lOrt[i]-kW;float r2=dot(d,d);vec3 l=normalize(d),c=mix(vec3(dot(lFarbe[i],vec3(.33))),lFarbe[i],.75)*lFlack[i]*(i==lSchl?mix(.3,1.,figurSchatten()):.85);float n=max(0.,dot(kN,l));kD+=c*n/(r2+.12);kS+=c*n/(r2+.4)*pow(max(0.,dot(kN,normalize(l+kV))),gHart)*(gHart+2.)*.16;}
float m=mond(kW+kN*.05)*max(0.,dot(kN,mondR));kD=kD*DINGKRAFT+mix(umgebU,umgeb,.5+.5*kN.y)*1.5+mondF*m/3.14159;
float o=1.-.45*exp(-max(0.,kW.y)*5.)*(1.-max(0.,kN.y));reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=kS*gGlanz*2.4;reflectedLight.indirectDiffuse=diffuseColor.rgb*kD*o;}
`;
  U.kUni = Object.fromEntries(['kAn', 'lOrt', 'lFarbe', 'lFlack', 'lDyn', 'lSchl', 'mondR', 'mondF', 'fO', 'fN', 'fM', 'fV', 'fA', 'fuss', 'leib', 'umgeb', 'umgebU', 'tLicht', 'kZeit', 'kNass'].map(n => [n, U[n]]));
  U.kGlsl = { kopf: KOPF, schatten: SCHATTEN, figur: FIGUR, ding: DING };
  function licht(m, o = {}) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, o.uni || {});
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWelt;${o.karte ? 'attribute vec2 uv1;varying vec2 vLicht;' : ''}`)
        .replace('#include <project_vertex>', `#include <project_vertex>\n{vec4 w_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw_=instanceMatrix*w_;\n#endif\nvWelt=(modelMatrix*w_).xyz;${o.karte ? 'vLicht=uv1;' : ''}}`);
      let f = s.fragmentShader;
      f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\nvarying vec3 vWelt;' + (o.karte ? '\n#define LICHTKARTE\nuniform sampler2D tLicht;varying vec2 vLicht;' : '') + KOPF + SCHATTEN + (o.kopf || ''));
      f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.farbe || '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rau || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal || ''));
      f = f.replace('#include <lights_fragment_begin>', `float glanz=${(o.glanz ?? 1).toFixed(2)};\n` + RAUM).replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '');
      f = f.replace('#include <opaque_fragment>', (o.ende || '') + '\nif(!(dot(outgoingLight,vec3(1.))>=0.))outgoingLight=vec3(0.);outgoingLight=min(outgoingLight,vec3(9.));\n#include <opaque_fragment>'); s.fragmentShader = f;
    };
    m.customProgramCacheKey = () => 'kul1' + m.name + (o.karte ? 'k' : ''); return m;
  }
  // ---------- Laden ----------
  const hol = async n => { const d = window.FIGURDATEN?.[n]; if (d) return new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))]); const a = await fetch(ORT + n + (window.FIGURFASSUNG || '')); if (!a.ok) throw new Error(n); return a.blob(); };
  const bilder = {}, bild = (n, farbe, fest) => bilder[n] ||= (async () => { const u = URL.createObjectURL(await hol(n)), b = new Image(); b.src = u; await b.decode(); URL.revokeObjectURL(u); const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = farbe ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = fest ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; if (fest) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } else t.anisotropy = 8; t.needsUpdate = true; return t; })();
  async function netz(n) {
    const b = await hol(n + '.kul'), l = new DataView(await b.slice(0, 4).arrayBuffer()).getUint32(0, true), k = JSON.parse(await b.slice(4, 4 + l).text()), r = new Uint8Array(await new Response(b.slice(4 + l).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); let o = 0;
    const spalte = (n, f) => { let v = 0; for (let i = 0; i < n; i++) { const z = r[o + i] | r[o + n + i] << 8 | r[o + 2 * n + i] << 16; v += z >>> 1 ^ -(z & 1); f(i, v); } o += 3 * n; }, m = k.n;
    const p = new Float32Array(m * 3), no = new Int8Array(m * 4), uv = new Float32Array(m * 2), u1 = new Uint16Array(m * 2), ix = new (m > 65535 ? Uint32Array : Uint16Array)(k.i); for (let e = 0; e < 3; e++) spalte(m, (i, v) => p[i * 3 + e] = v / 1000); for (let e = 0; e < 3; e++) spalte(m, (i, v) => no[i * 4 + e] = v); for (let e = 0; e < 2; e++) spalte(m, (i, v) => uv[i * 2 + e] = v / 1024); for (let e = 0; e < 2; e++) spalte(m, (i, v) => u1[i * 2 + e] = v); spalte(k.i, (i, v) => ix[i] = v);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('uv1', new THREE.BufferAttribute(u1, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); k.gruppen.forEach(([, a, c], i) => g.addGroup(a, c, i)); g.computeBoundingSphere(); return { k, g };
  }
  // ---------- Stoffe ----------
  const grau = (a, b) => `diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,${a})*${b};`;
  const STOFF = {
    boden: { b: 'boden', n: 1.3, glanz: 1.5, farbe: 'diffuseColor.rgb*=vec3(1.15,1.08,1.0);', rau: '{float nass=smoothstep(.35,.75,sin(vWelt.x*1.1+sin(vWelt.z*.9)*1.4)*.5+.5);roughnessFactor=mix(roughnessFactor*.72,roughnessFactor*.34,nass);}' },
    wand: { b: 'wand', n: 1.2, glanz: .6, farbe: 'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.75)*(.55+.35*smoothstep(0.,1.6,vWelt.y));' },
    stein: { b: 'stein', n: 1.1, glanz: .7, farbe: grau('.42', '.80') }, rinde: { b: 'rinde', n: 1.5, glanz: .9, farbe: 'diffuseColor.rgb*=.62;' },
    wachs: { rauh: .42, glanz: .5, farbe: 'diffuseColor.rgb=vec3(.62,.52,.36);', ende: '{float n=0.;for(int i=0;i<NL;i++){vec3 d=lOrt[i]-vWelt;n+=lFlack[i]/(1.+dot(d,d)*9.);}outgoingLight+=vec3(1.,.40,.10)*.55*min(1.,n);}' },
    holz: { b: 'holz', n: 1.1, glanz: .8, farbe: 'diffuseColor.rgb*=.6;' }, putz: { b: 'putz', n: 1, glanz: .3, farbe: 'diffuseColor.rgb*=.8;' }, fels: { b: 'fels', n: 1.4, glanz: .8, farbe: 'diffuseColor.rgb*=.7;' }, erde: { b: 'erde', n: 1.2, glanz: 1.1 }, dach: { b: 'dach', n: 1.2, glanz: .8 },
    metall: { rauh: .5, metall: .85, glanz: 1.6, farbe: 'diffuseColor.rgb=vec3(.16,.15,.14);' }, tuch: { rauh: .9, glanz: .3, farbe: 'diffuseColor.rgb=vec3(.24,.02,.035);' }, glas: { rauh: .15, glanz: 1, farbe: 'diffuseColor.rgb=vec3(.02,.03,.05);' }
  };
  const mats = {}, dunkelM = new THREE.MeshBasicMaterial({ color: 0x010102 });
  function stoff(n) {
    if (n === 'dunkel') return Promise.resolve(dunkelM);
    return mats[n] ||= (async () => { const q = STOFF[n], p = { name: n, color: 0xffffff, metalness: q.metall || 0, roughness: q.rauh ?? 1 }; if (q.b) { [p.map, p.normalMap, p.roughnessMap] = await Promise.all([bild(q.b + '_dif.webp', 1), bild(q.b + '_nor.webp'), bild(q.b + '_arm.webp')]); p.normalScale = new THREE.Vector2(q.n, q.n); } return licht(new THREE.MeshStandardMaterial(p), { karte: 1, ...q }); })();
  }
  const DINGE = { leuchter: { glanz: 2.2, metall: .8, rauh: .7 }, statue: { glanz: 1, farbe: grau('.35', '2.6') }, brocken: { glanz: 1, farbe: 'diffuseColor.rgb*=.5;' } }, vorlagen = {};
  const vorlage = n => vorlagen[n] ||= (async () => { const [e, a, b, c] = await Promise.all([netz('ding_' + n), bild(n + '_dif.webp', 1), bild(n + '_nor.webp'), bild(n + '_arm.webp')]), q = DINGE[n]; e.m = licht(new THREE.MeshStandardMaterial({ name: 'ding_' + n, map: a, normalMap: b, roughnessMap: c, metalnessMap: q.metall ? c : null, metalness: q.metall || 0, roughness: q.rauh || 1 }), q); return e; })();
  // ---------- Flammen, Himmel, Mondstrahl, Staub ----------
  const viereck = (a, b) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = b; return g; };
  const flammenM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { kZeit: U.kZeit }, vertexShader: 'attribute vec4 ort;uniform float kZeit;varying vec2 u;void main(){u=position.xy;float s=fract(sin(dot(ort.xz,vec2(12.9,78.2)))*43758.5);vec4 p=viewMatrix*vec4(ort.xyz,1.);vec3 o=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float h=1.+.12*sin(kZeit*(7.+s*5.)+s*40.);p.xyz+=vec3(position.x,0.,0.)*ort.w+o*position.y*ort.w*1.25*h;p.x+=pow(position.y*.5,2.)*ort.w*.28*sin(kZeit*(3.1+s*2.)+s*20.);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec2 u;void main(){float y=u.y*.5;float b=.40*pow(max(0.,y*1.02),.42)*pow(max(0.,1.-y),.80)*1.9;float d=abs(u.x)/max(.001,b);float k=smoothstep(1.,.35,d)*smoothstep(0.,.06,y);vec3 c=mix(vec3(1.,.26,.03),vec3(1.,.74,.34),smoothstep(1.,.1,d))*mix(1.,2.2,smoothstep(.95,.25,y));c=mix(vec3(.10,.16,.55),c,smoothstep(.0,.22,y));gl_FragColor=vec4(c*k*2.4,1.);}' });
  function flammen(l) { const g = viereck([-1, 0, 0, 1, 0, 0, 1, 2, 0, -1, 2, 0], l.length); g.setAttribute('ort', new THREE.InstancedBufferAttribute(new Float32Array(l.flat()), 4)); const m = new THREE.Mesh(g, flammenM); m.frustumCulled = false; m.renderOrder = 5; return m; }
  let himmelT = null; function himmel() { if (himmelT) return himmelT; const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#5d7fb8'); v.addColorStop(.5, '#3a5588'); v.addColorStop(1, '#1a2a48'); g.fillStyle = v; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 60; i++) { const x = Math.random() * 256, y = Math.random() * 512, q = 30 + Math.random() * 70, k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(${Math.random() < .5 ? '20,32,60' : '130,160,205'},.16)`); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 512); } himmelT = new THREE.CanvasTexture(c); himmelT.colorSpace = THREE.SRGBColorSpace; return himmelT; }
  const ZU = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const strahlM = new THREE.ShaderMaterial({ ...ZU, side: THREE.DoubleSide, uniforms: U, vertexShader: 'attribute float nr;uniform vec3 fO,mondR;uniform vec4 fM;uniform vec2 fN;varying vec3 vWelt;varying float vNr;void main(){float hm=(fM.y+fM.z+fM.w)*.5,lang=hm/max(.2,mondR.y);vec3 m=vec3(fO.x,hm,fO.z)-mondR*(nr*lang);vec3 r_=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),o=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vWelt=m+r_*position.x*3.6+o*position.y*2.7;vNr=nr;gl_Position=projectionMatrix*viewMatrix*vec4(vWelt,1.);}',
    fragmentShader: 'varying vec3 vWelt;varying float vNr;' + KOPF + 'float ra(vec3 p){return sin(p.x*2.1+kZeit*.11+sin(p.y*1.7))*sin(p.y*2.7-kZeit*.07+sin(p.z*1.3))*.5+.5;}void main(){float ab=dot(vWelt.xz-fO.xz,fN);if(ab<.05||vWelt.y<0.)discard;float m=mond(vWelt)*(.35+.9*ra(vWelt));float t=smoothstep(.05,.8,ab)*smoothstep(0.,1.2,vWelt.y+.4);gl_FragColor=vec4(vec3(.34,.50,.85)*m*t*.030,1.);}' });
  const staubM = new THREE.ShaderMaterial({ ...ZU, uniforms: { ...U, hoehe: { value: 800 } }, vertexShader: 'uniform float hoehe;' + KOPF + 'varying vec3 f;void main(){vec3 p=position;p.x+=sin(kZeit*.13+p.y*5.)*.4;p.y=mod(p.y+kZeit*.02+sin(kZeit*.2+p.x*3.)*.06,4.6);p.z+=cos(kZeit*.11+p.x*4.)*.4;f=vec3(.45,.62,1.)*mond(p)*.9;for(int i=0;i<NL;i++){vec3 d=lOrt[i]-p;f+=lFarbe[i]*lFlack[i]/(dot(d,d)+.4)*.30;}vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(hoehe*.008/-v.z,1.,6.);f*=smoothstep(.3,1.2,-v.z);}', fragmentShader: 'varying vec3 f;void main(){vec2 u=gl_PointCoord-.5;gl_FragColor=vec4(f*smoothstep(.5,.0,length(u))*.55,1.);}' });
  for (const m of [flammenM, strahlM, staubM]) m.userData.t = 1;   // W.tinte soll sie in Ruhe lassen
  // ---------- Ein Raum ----------
  const fertig = new Map(); let an = null, ren = null, szene = null, spiegelRT = null, cubeRT = null, pmrem = null;
  function lade(n) {
    if (fertig.has(n)) { const e = fertig.get(n); fertig.delete(n); fertig.set(n, e); return e; }
    const p = (async () => { const [{ k, g }, karte] = await Promise.all([netz(n), (async () => { const u = URL.createObjectURL(await hol(n + '.webp')), b = new Image(); b.src = u; await b.decode(); URL.revokeObjectURL(u); const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; })()]);
      const ms = await Promise.all(k.gruppen.map(([m]) => stoff(k.namen[m]))), gr = new THREE.Group(), me = new THREE.Mesh(g, ms); me.receiveShadow = true; gr.add(me); const fl = k.flammen.map(([x, y, z, q]) => [x, y - .004, z, .034 + q * .55]), nach = {}; for (const [n, ...o] of k.dinge) (nach[n] ||= []).push(o);
      for (const n in nach) { const v = await vorlage(n), im = new THREE.InstancedMesh(v.g, v.m, nach[n].length), o = new THREE.Object3D(); im.userData.geteilt = 1; nach[n].forEach(([x, y, z, w, s], i) => { o.position.set(x, y, z); o.rotation.set(0, w, 0); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); for (const [a, b, c, r] of v.k.flammen || []) { const q = V(a, b, c).applyMatrix4(o.matrix); fl.push([q.x, q.y - .004, q.z, r * s]); } }); im.receiveShadow = true; im.frustumCulled = false; gr.add(im); }
      if (fl.length) gr.add(flammen(fl));
      if (k.mond) { const f = k.mond, q = new THREE.Mesh(new THREE.PlaneGeometry(9 + 2 * Math.max(...f.v.map(Math.abs)), 8), new THREE.MeshBasicMaterial({ map: himmel(), color: new THREE.Color(1.5, 1.6, 1.9), fog: false })); q.position.set(f.x - f.nx * 1.8, f.u + 3.9, f.z - f.nz * 1.8); q.rotation.y = Math.atan2(f.nx, f.nz); gr.add(q); const s = viereck([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 26); s.setAttribute('nr', new THREE.InstancedBufferAttribute(new Float32Array(26).map((_, i) => (i + .5) / 26), 1)); const m = new THREE.Mesh(s, strahlM); m.frustumCulled = false; m.renderOrder = 6; gr.add(m); }
      { g.computeBoundingBox(); const b = g.boundingBox, n = 300, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = b.min.x + Math.random() * (b.max.x - b.min.x); p[i * 3 + 1] = Math.random() * 4.5; p[i * 3 + 2] = b.min.z + Math.random() * (b.max.z - b.min.z); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); const s = new THREE.Points(q, staubM); s.frustumCulled = false; s.renderOrder = 7; gr.add(s); }
      // nahe Kerzen zu Gruppen zusammenfassen
      const lampen = []; for (const [x, y, z, w, f] of k.lampen) { const g = lampen.find(g => g.f === f && Math.hypot(g.p.x - x, g.p.z - z) < 1.3); if (g) { g.p.multiplyScalar(g.w).add(V(x, y, z).multiplyScalar(w)).divideScalar(g.w + w); g.w += w; } else lampen.push({ p: V(x, y, z), w, f }); }
      return { n, k, gr, karte, lampen: lampen.map(l => ({ p: l.p, c: V(...FARBEN[l.f]).multiplyScalar(l.w * W2E) })) }; })();
    fertig.set(n, p); p.catch(() => fertig.delete(n));
    // Nicht mehr als sechs Räume im Speicher
    if (fertig.size > 6) for (const [a, q] of fertig) { if (a === n || a === an?.n) continue; fertig.delete(a); q.then(e => { e.gr.traverse(m => { if (m.isInstancedMesh) m.dispose(); else m.geometry?.dispose(); }); e.karte.dispose(); }).catch(() => 0); break; } return p;
  }
  function spiegelung(p) { // Umgebung für nasse Steine und Messing: einmal je Raum aufgenommen
    if (!ren) return; cubeRT ||= new THREE.WebGLCubeRenderTarget(64, { type: THREE.HalfFloatType }); pmrem ||= new THREE.PMREMGenerator(ren); const c = new THREE.CubeCamera(.1, 40, cubeRT), s = new THREE.Scene(), alt = an.gr.parent; c.position.set(p.x, 1.7, p.z); s.background = new THREE.Color(0x020306); s.add(an.gr, c); const env = szene.environment; c.update(ren, s); alt ? alt.add(an.gr) : s.remove(an.gr); spiegelRT = pmrem.fromCubemap(cubeRT.texture, spiegelRT); szene.environment = spiegelRT.texture; }
  const API = {
    da: n => window.KULISSEN?.[n], lade, U, flammen, get an() { return an; }, richte(r, s) { ren = r; szene = s; },
    zeige(e, vater, held) { an = e; vater.add(e.gr); U.kAn.value = 1; U.tLicht.value = e.karte; const f = e.k.mond; U.fA.value = f ? f.v.length : 0; if (f) { U.fO.value.set(f.x, 0, f.z); U.fN.value.set(f.nx, f.nz); U.fM.value.set(f.b, f.u, f.k, f.h); U.fV.value.set(f.v[0], f.v[1] ?? 0, f.v[2] ?? 0); U.mondR.value.set(...f.r); U.mondF.value.set(.55, .72, 1).multiplyScalar(5.5); } else U.mondF.value.set(0, 0, 0); API.lampen(held, []); spiegelung(held); },
    weg() { if (!an) return; an.gr.parent?.remove(an.gr); an = null; U.kAn.value = 0; U.fA.value = 0; if (szene) szene.environmentIntensity = 0; },
    // Die zehn wichtigsten Lichter rund um den Helden. dyn: Lampen, die das Spiel an- und ausmacht
    lampen(P, dyn) { if (!an) return; const l = [...an.lampen.map(q => ({ p: q.p, c: q.c, d: 0 })), ...dyn]; for (const q of l) q.s = q.c.x + q.c.z * .5, q.s /= (q.p.x - P.x) ** 2 + (q.p.z - P.z) ** 2 + 3; l.sort((a, b) => b.s - a.s); for (let i = 0; i < NL; i++) { const q = l[i]; if (q) { U.lOrt.value[i].copy(q.p); U.lFarbe.value[i].copy(q.c); U.lDyn.value[i] = q.d; } else { U.lFarbe.value[i].set(0, 0, 0); U.lOrt.value[i].set(0, -99, 0); U.lDyn.value[i] = 0; } } },
    // Jedes Bild: Flackern, stärkste Lampe für den Schatten, Umgebungslicht an der Figur
    bild(zeit, P, sonne, leute) {
      if (!an) return; szene.environmentIntensity = 1; U.kZeit.value = zeit % 1000; const f = U.lFlack.value, L = U.lOrt.value, C = U.lFarbe.value; for (let i = 0; i < NL; i++) { const s = L[i].x * 3.7 + L[i].z * 1.9; f[i] = 1 + .055 * Math.sin(zeit * 9.1 + s) * Math.sin(zeit * 5.3 + s * .3) + .05 * Math.sin(zeit * 2.3 + s * 1.9); }
      let best = -1, bi = 0; const um = U.umgeb.value.set(.030, .040, .062), uu = U.umgebU.value.set(.016, .015, .018), py = (P.y || 0) + 1.1; for (let i = 0; i < NL; i++) { const d2 = (L[i].x - P.x) ** 2 + (L[i].y - py) ** 2 + (L[i].z - P.z) ** 2, c = C[i].x, e = c / (d2 + .25) * (i === U.lSchl.value ? 1.25 : 1); if (e > best) { best = e; bi = i; } const s = c / (d2 + 3) * .42; um.x += s * .9; um.y += s * .52; um.z += s * .26; uu.x += s * 1.1; uu.y += s * .58; uu.z += s * .24; }
      U.lSchl.value = bi; const l = L[bi], dx = l.x - P.x, dz = l.z - P.z, dy = Math.max(.55, l.y - .85), d = Math.hypot(dx, dy, dz) || 1; sonne.target.position.set(P.x, .85, P.z); sonne.position.set(P.x + dx / d * 20, .85 + dy / d * 20, P.z + dz / d * 20); sonne.intensity = 0;
      const F = U.fuss.value, B = U.leib.value; for (let i = 0; i < 3; i++) { const e = leute[i]; if (e) { B[i].set(e.x, e.y || 0, e.z); F[i * 2].copy(e.l); F[i * 2 + 1].copy(e.r); } else { B[i].y = F[i * 2].y = F[i * 2 + 1].y = -9; } } }
  };
  return API;
};
