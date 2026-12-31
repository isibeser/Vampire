if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Kulissen: fertig gebaute Räume mit ausgerechnetem Licht (gebaut mit werkzeug/kulisse.py), genau in der Technik der Grafikprobe.
// Das Kerzenlicht mit allen Schatten steckt in einer Lichtkarte. Hier kommen Relief, nasser Glanz, Flackern, Mondstrahl und der Schatten der Figuren dazu.
// Dateien je Raum: kulissen/<ort>_<raum>.kul (Netz, Lampen, Flammen) und .webp (Lichtkarte). Fehlt eine Datei, baut ort.js den Raum auf die alte Art.
window.baueKulisse = function (THREE, U) {
  const ORT = 'kulissen/', NL = 10, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W2E = 1 / (4 * Math.PI * Math.PI), warm = [1, .54, .24], FARBEN = [warm, [.55, .72, 1], [1, .30, .12], [.45, .75, 1]];
  // Manche Orte sind so dunkel gerechnet, dass man auf dem Telefon nichts sieht: dort das Licht anheben
  const MONDKRAFT = { gruft_abgrund: .5 };   // wie mondkraft in werkzeug/stile.py, für das Licht auf den Figuren
  const hellFuer = n => n.startsWith('mine') ? 2.4 : n.startsWith('schrein') ? 2 : n.startsWith('brunnen') ? 1.4 : n === 'baum_krone' ? 1.5 : n === 'baum_nest' ? 1.9 : n === 'baum_herz' ? 1.6 : 1;
  const vielV = n => ({ value: Array.from({ length: n }, () => V()) });
  Object.assign(U, {
    kAn: { value: 0 }, lOrt: vielV(NL), lFarbe: vielV(NL), lFlack: { value: new Float32Array(NL).fill(1) }, lDyn: { value: new Float32Array(NL) }, lSchl: { value: 0 }, mondR: { value: V(0, 1, 0) }, mondF: { value: V() },
    fO: { value: V(0, 0, 0) }, fN: { value: new THREE.Vector2(0, 1) }, fM: { value: new THREE.Vector4(.9, 2, 4, 1.5) }, fV: { value: V() }, fA: { value: 0 }, fuss: vielV(6), leib: vielV(3), umgeb: { value: V(.03, .04, .062) }, umgebU: { value: V(.016, .015, .018) }, tLicht: { value: null }, kHell: { value: 1 }, kZeit: { value: 0 }, kNass: { value: 1 }, mondT: { value: V(.34, .50, .85) }, kTag: { value: 0 }, kStab: { value: 1 }, kPuls: { value: 1 },
    kAus: { value: 0 }, tOrt: { value: null }, ortU: { value: new THREE.Vector4(0, 0, 1, 1) }, himmelF: { value: V() }, kHeld: { value: V() }, kLampe: { value: 1 }, dunstK: { value: new THREE.Vector2(.02, .02) }
  });
  // ---------- Schattierer ----------
  const KOPF = /* glsl */`
#define NL ${NL}
uniform vec3 lOrt[NL],lFarbe[NL],mondR,mondF,fuss[6],leib[3],umgeb,umgebU,fO,fV,mondT;uniform vec2 fN;uniform vec4 fM;uniform float lFlack[NL],lDyn[NL],kZeit,kNass,kAn,kTag,kStab,kPuls;uniform int lSchl,fA;
uniform float kAus,kLampe;uniform sampler2D tOrt;uniform vec4 ortU;uniform vec3 himmelF,kHeld;
vec2 ortLicht(vec3 p){vec2 q=(p.xz-ortU.xy)*ortU.zw;return kAus>.5?texture2D(tOrt,vec2(.5+.5*clamp(q.x,.002,.998),q.y)).rg:vec2(1.);}   // draußen: wie viel Mond und Himmel kommt hier an
float fensterEins(vec2 q){float b=fM.x;if(q.y>fM.z){float d=q.y-fM.z,R=(b*b+fM.w*fM.w)/(2.*b);b=b-R+sqrt(max(0.,R*R-d*d));if(d>fM.w)return 0.;}float s=smoothstep(b+.03,b-.03,abs(q.x))*smoothstep(fM.y,fM.y+.06,q.y);if(kStab<.5)return s;if(fM.x>.6)s*=smoothstep(.035,.075,abs(abs(q.x)-fM.x*.34));else s*=smoothstep(.035,.075,abs(q.x));s*=smoothstep(.03,.06,abs(q.y-fM.y-(fM.z-fM.y)*.48))*smoothstep(.03,.06,abs(q.y-fM.z));return s;}
float mond(vec3 p){if(kAus>.5){float h=(p.y-1.1)/mondR.y;return mix(ortLicht(p-mondR*h*smoothstep(0.,1.,abs(h)*.5)).x,1.,smoothstep(6.,11.,p.y));}if(fA==0)return 0.;if(fA<0){float t=(fM.y-p.y)/mondR.y;if(t<0.)return 0.;vec2 q=(p+mondR*t).xz-fO.xz;float w=atan(q.y,q.x);return smoothstep(.07,-.09,length(q)-fM.x*(1.+.07*sin(w*3.+1.)+.05*sin(w*7.)))*(fN.x>0.?smoothstep(.02,.06,abs(q.x+.1)):1.);}float nr=dot(mondR.xz,fN),t=dot(fO.xz-fN*.3-p.xz,fN)/nr;if(t<0.)return 0.;vec3 q=p+mondR*t;float x=dot(q.xz-fO.xz,fN.yx),s=fensterEins(vec2(x-fV.x,q.y));if(fA>1)s=max(s,fensterEins(vec2(x-fV.y,q.y)));if(fA>2)s=max(s,fensterEins(vec2(x-fV.z,q.y)));return s;}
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
vec3 lk=texture2D(tLicht,vLicht).rgb;Lw=lk*lk*lk*7.8*kHell;Lw/=1.+max(Lw.r,Lw.b)*.22;float kalt=max(0.,Lw.b-.27*Lw.r)*kTag;
float mn=mix(1.,clamp(max(0.,dot(Nw,mondR))/max(.2,dot(Ng,mondR)),.4,1.6),step(.2,mo));float waerme=smoothstep(.0,.5,(Lw.r-Lw.b)/(Lw.r+.001));
Lw*=mix(mn,relief,max(waerme,.35))*mix(1.,flack,waerme)*(1.-(1.-fs)*anteil*.92*waerme);Lw+=dyn_+vec3(3.2,3.1,2.9)*kalt/(1.+kalt*1.2);
#else
Lw=frei_*.42*(.6+.4*max(0.,Nw.y))+vec3(.035,.042,.058)*(.7+.3*Nw.y)*(1.+kTag*3.)+mondF*mond(vWelt+Nw*.05)*max(0.,dot(Nw,mondR))/3.14159;
#endif
{float o=1.;for(int i=0;i<6;i++){vec3 d=vWelt-fuss[i];o*=1.-.72*exp(-dot(d.xz,d.xz)*55.-abs(d.y)*9.);}for(int i=0;i<3;i++){vec3 d=vWelt-leib[i];o*=1.-.38*exp(-dot(d.xz,d.xz)*4.5-abs(d.y)*2.);}Lw*=o;}
if(mo>0.)reflectedLight.directSpecular+=mondF*min(mo,max(0.,dot(Nw,mondR)))*glanz*.5*BRDF_GGX(normalize((viewMatrix*vec4(mondR,0.)).xyz),geometryViewDir,normal,material);
irradiance=Lw*PI;
#ifdef USE_ENVMAP
radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*min(1.,dot(Lw,vec3(3.))+.15);
#ifdef LICHTKARTE
radiance*=1.+1.6*pf*kNass;
#endif
#endif
RE_IndirectDiffuse(irradiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
RE_IndirectSpecular(radiance,iblIrradiance,clearcoatRadiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
`;
  // Draußen: Lampen, Himmel und Mond liegen getrennt in der Lichtkarte (links Lampen, rechts oben Himmel, rechts unten Mond), die Farben kommen je Tageszeit dazu
  const RAUM_A = /* glsl */`
vec3 geometryPosition=-vViewPosition,geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=vec3(0.);
vec3 iblIrradiance=vec3(0.),irradiance=vec3(0.),radiance=vec3(0.),clearcoatRadiance=vec3(0.);
vec3 Nw=inverseTransformDirection(normal,viewMatrix),Ng=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
#ifdef LICHTKARTE
vec3 lk=vec3(texture2D(tLicht,vec2(vLicht.x*.66667,vLicht.y)).r,texture2D(tLicht,vec2(.66667+vLicht.x*.33333,vLicht.y*.5)).r,texture2D(tLicht,vec2(.66667+vLicht.x*.33333,.5+vLicht.y*.5)).r);
float l0=lk.x*lk.x*lk.x*7.8,hi=lk.y*lk.y*1.3,mo=lk.z*lk.z;
#else
vec2 ol=ortLicht(vWelt);float l0=0.,hi=(.35+.65*max(0.,Nw.y))*ol.y,mo=mond(vWelt)*max(0.,dot(Ng,mondR));
#endif
float a_=.0004,b_=.0004,f_=.0004,k_=0.;vec3 frei_=vec3(0.),dyn_=vec3(0.),sp_=vec3(0.);
for(int i=0;i<NL;i++){vec3 d=lOrt[i]-vWelt;float r2=dot(d,d),e=1./(r2+.05),w=e*lFarbe[i].x*(1.-lDyn[i]);vec3 l=d*inversesqrt(r2);float g=max(0.,dot(Ng,l)),n=max(0.,dot(Nw,l));a_+=w*g;b_+=w*n;f_+=w*g*lFlack[i];if(i==lSchl)k_=w*g;
  vec3 q_=lFarbe[i]*e*n*lFlack[i];frei_+=q_;dyn_+=q_*lDyn[i];
  if(n>0.&&e*lFarbe[i].x>.004){vec3 lv=normalize((viewMatrix*vec4(l,0.)).xyz);sp_+=lFarbe[i]*n/(r2+.4)*glanz*lFlack[i]*BRDF_GGX(lv,geometryViewDir,normal,material);}}
#ifndef LICHTKARTE
l0=dot(frei_,vec3(.7));
#endif
float relief=clamp(b_/a_,.2,1.8),flack=f_/a_,anteil=k_/a_,cs=1.;
// Schatten der Figuren im Laternenlicht: ein weicher Zapfen von der Lampe weg
{vec3 L=lOrt[lSchl];for(int i=0;i<3;i++){vec2 d=L.xz-vWelt.xz;float t=clamp(dot(leib[i].xz-vWelt.xz,d)/dot(d,d),0.,1.);vec3 q=mix(vWelt,L,t);float r=length(q.xz-leib[i].xz),h=q.y-leib[i].y,w=.10+.35*(1.-t)*t+.12*t;cs*=1.-.85*smoothstep(.30+w,.30-w,r)*smoothstep(1.95,1.55,h)*step(.02,t);}}
float sicht=clamp(l0/a_*1.25-.12,0.,1.);
vec3 Ll=mix(vec3(1.,.40,.13),vec3(1.,.55,.26),smoothstep(0.,.5,l0))*l0;Ll/=1.+l0*.30;Ll*=mix(1.,relief,.85)*flack*(1.-(1.-cs)*anteil*.95)*kLampe;
float fs=1.;{float nah=smoothstep(12.5,9.5,length(vWelt.xz-kHeld.xz));if(nah>0.)fs=mix(1.,figurSchatten(),nah);}
float ng=max(0.,dot(Ng,mondR)),mn=mo*fs*min(2.,max(0.,dot(Nw,mondR))/max(.12,ng));
vec3 Lw=Ll+dyn_+himmelF*hi*(1.+.55*(Nw.y-Ng.y)+.35*dot(Nw-Ng,mondR))+mondF*mn/3.14159;
{float o=1.;for(int i=0;i<6;i++){vec3 d=vWelt-fuss[i];o*=1.-.72*exp(-dot(d.xz,d.xz)*55.-abs(d.y)*9.);}for(int i=0;i<3;i++){vec3 d=vWelt-leib[i];o*=1.-.38*exp(-dot(d.xz,d.xz)*4.5-abs(d.y)*2.);}Lw*=o;}
reflectedLight.directSpecular+=sp_*sicht*kLampe*(1.-(1.-cs)*anteil*.8);
if(mn>0.){vec3 sm=mondF*mn*glanz*.45*BRDF_GGX(normalize((viewMatrix*vec4(mondR,0.)).xyz),geometryViewDir,normal,material);reflectedLight.directSpecular+=sm/(1.+(1.-smoothstep(.86,.97,Ng.y))*9.*max(sm.r,max(sm.g,sm.b)));}   // schräge nasse Dächer spiegeln den Mond, aber sie blenden nicht
irradiance=Lw*PI;
#ifdef USE_ENVMAP
radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*hi*min(1.,glanz);
#endif
RE_IndirectDiffuse(irradiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
RE_IndirectSpecular(radiance,iblIrradiance,clearcoatRadiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
`;
  // Für Figuren (modell.js) und für bewegliche Dinge und Waffen (material.js): dieselben Kerzen, derselbe Mond
  const FIGUR = /* glsl */`if(kAn>.5){vec3 kW=cameraPosition+transpose(mat3(viewMatrix))*(-vViewPosition);IncidentLight kL;kL.visible=true;vec3 kN=inverseTransformDirection(normal,viewMatrix);
for(int i=0;i<=NL;i++){vec3 l;if(i==NL){l=mondR;float m=mond(kW);if(m<=0.)continue;if(kAus>.5)m*=figurSchatten()*.42;kL.color=mix(vec3(dot(mondF,vec3(.33))),mondF,kAus>.5?.6:1.)*m*1.15;}else{vec3 d=lOrt[i]-kW;float e=1./(dot(d,d)+.5);l=normalize(d);kL.color=mix(vec3(dot(lFarbe[i],vec3(.33))),lFarbe[i],.44)*e*lFlack[i]*PI*1.1*(i==lSchl?mix(.14,1.,figurSchatten()):.8);}
kL.direction=normalize((viewMatrix*vec4(l,0.)).xyz);RE_Direct(kL,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
irradiance=mix(umgebU,umgeb,.5+.5*kN.y)*PI*mix(.35,1.,ortLicht(kW).y);}
`;
  const DING = /* glsl */`if(kAn>.5){vec3 kW=cameraPosition+transpose(mat3(viewMatrix))*(-vViewPosition),kN=inverseTransformDirection(normal,viewMatrix),kV=normalize(cameraPosition-kW),kS=vec3(0.),kD=vec3(0.);
for(int i=0;i<NL;i++){vec3 d=lOrt[i]-kW;float r2=dot(d,d);vec3 l=normalize(d),c=mix(vec3(dot(lFarbe[i],vec3(.33))),lFarbe[i],.75)*lFlack[i]*(i==lSchl?mix(.3,1.,figurSchatten()):.85);float n=max(0.,dot(kN,l));kD+=c*n/(r2+.12);kS+=c*n/(r2+.4)*pow(max(0.,dot(kN,normalize(l+kV))),gHart)*(gHart+2.)*.16;}
float m=mond(kW+kN*.05)*max(0.,dot(kN,mondR));if(kAus>.5&&m>0.)m*=figurSchatten()*.6;/* dicht an einer Kerze: heller, aber nicht weiß */kD/=1.+max(0.,dot(kD,vec3(.33))-1.2)*.55;kS/=1.+max(0.,dot(kS,vec3(.33))-1.)*.6;kD=kD*DINGKRAFT+mix(umgebU,umgeb,.5+.5*kN.y)*1.5*mix(.3,1.,ortLicht(kW).y)+mondF*m/3.14159;
float o=1.-.45*exp(-max(0.,kW.y)*5.)*(1.-max(0.,kN.y));reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=kS*gGlanz*2.4;reflectedLight.indirectDiffuse=diffuseColor.rgb*kD*o;}
`;
  // Laub und Gras (material.js): Licht je Eckpunkt, nur der Mondschatten je Bildpunkt
  const LAUB_V = /* glsl */`if(kAn>.5){vec3 kN=normalize(vWN),kD=vec3(0.);vec2 ol=mix(ortLicht(vWP),vec2(1.),smoothstep(2.5,6.,vWP.y));for(int i=0;i<NL;i++){vec3 d=lOrt[i]-vWP;float r2=dot(d,d);kD+=mix(vec3(dot(lFarbe[i],vec3(.33))),lFarbe[i],.8)*lFlack[i]*(.45+.55*abs(dot(kN,d*inversesqrt(r2))))/(r2+.35);}
vLi=(kD*kLampe*.9+himmelF*(.45+.55*kN.y)*ol.y*smoothstep(-.35,1.6,vWP.y+.5*ol.y))*PI;vMo=ol.x;}
`;
  const LAUB_F = /* glsl */`if(kAn>.5){float kG=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(vec3(kG),diffuseColor.rgb,.42)*vec3(.92,.96,.88);vec3 kW=vWP,kN=inverseTransformDirection(normal,viewMatrix),kR=normalize(kW-cameraPosition);float sh=vMo>.01?mix(1.,figurSchatten(),smoothstep(12.5,9.5,length(kW.xz-kHeld.xz))):0.;
reflectedLight.indirectDiffuse=vLi*diffuseColor.rgb*RECIPROCAL_PI;float ge=max(0.,dot(kR,mondR));reflectedLight.directDiffuse=diffuseColor.rgb*mondF*vMo*sh*(abs(dot(kN,mondR))*.55+.12+.9*ge*ge*ge)/3.14159;}
`;
  U.kUni = Object.fromEntries(['kAn', 'lOrt', 'lFarbe', 'lFlack', 'lDyn', 'lSchl', 'mondR', 'mondF', 'fO', 'fN', 'fM', 'fV', 'fA', 'fuss', 'leib', 'umgeb', 'umgebU', 'tLicht', 'kHell', 'kZeit', 'kNass', 'kTag', 'kStab', 'kPuls', 'mondT', 'kAus', 'tOrt', 'ortU', 'himmelF', 'kHeld', 'kLampe'].map(n => [n, U[n]]));
  U.kGlsl = { kopf: KOPF, schatten: SCHATTEN, figur: FIGUR, ding: DING, laubV: LAUB_V, laubF: LAUB_F };
  const ASCHE = 'float aN=0.;if(uAsche>0.){aN=fract(sin(dot(floor(vRuhe*46.),vec3(12.9,78.2,37.7)))*43758.5)*.45+.55*(.5+.5*sin(vRuhe.x*31.+sin(vRuhe.y*23.))*sin(vRuhe.y*27.+vRuhe.z*19.))+(1.-vRuhe.y*.4)*.25-uAsche*1.6+.12;if(aN<0.)discard;}', GLIMM = '\nif(uAsche>0.&&aN<.07)gl_FragColor.rgb=mix(vec3(1.9,.25,.05),gl_FragColor.rgb,smoothstep(.02,.07,aN));';
  function licht(m, o = {}) {
    if (o.asche) o = { ...o, uni: { ...o.uni, uAsche: o.asche }, kopf: (o.kopf || '') + '\nuniform float uAsche;varying vec3 vRuhe;', farbe: (o.farbe || '') + ASCHE };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, o.uni || {});
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWelt;${o.karte ? 'attribute vec2 uv1;varying vec2 vLicht;' : o.ao ? 'attribute vec2 uv1;varying vec2 vAo;' : ''}${o.asche ? 'varying vec3 vRuhe;' : ''}`)
        .replace('#include <project_vertex>', `#include <project_vertex>\n{vec4 w_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw_=instanceMatrix*w_;\n#endif\nvWelt=(modelMatrix*w_).xyz;${o.karte ? 'vLicht=uv1;' : o.ao ? 'vAo=uv1;' : ''}${o.asche ? 'vRuhe=position;' : ''}}`);
      let f = s.fragmentShader;
      f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\nvarying vec3 vWelt;' + (o.karte ? '\n#define LICHTKARTE\nuniform sampler2D tLicht;uniform float kHell;varying vec2 vLicht;' : o.ao ? '\nvarying vec2 vAo;' : '') + KOPF + SCHATTEN + (o.kopf || ''));
      if (o.nr) f = f.replace('#include <normal_fragment_maps>', '{vec3 mapN=vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));mapN.xy*=normalScale;normal=normalize(tbn*mapN);}\n' + (o.normal || '')), o = { ...o, normal: '' };
      f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.farbe || '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rau || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal || ''));
      f = f.replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '').replace('#include <lights_fragment_begin>', `float glanz=${(o.glanz ?? 1).toFixed(2)};\n` + (o.beide ? 'if(kAn>.5){' + RAUM + '}else{\n#include <lights_fragment_begin>\n#include <lights_fragment_maps>\n#include <lights_fragment_end>\n}' : (o.aussen ? RAUM_A : RAUM).replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '')));
      f = f.replace('#include <opaque_fragment>', (o.ende || '') + (o.beide ? `\nif(kAn<=.5)outgoingLight*=${(o.alt ?? .55).toFixed(2)};` : '') + '\nif(!(dot(outgoingLight,vec3(1.))>=0.))outgoingLight=vec3(0.);outgoingLight=min(outgoingLight,vec3(9.));\n#include <opaque_fragment>' + (o.asche ? GLIMM : '')); s.fragmentShader = f;
    };
    m.customProgramCacheKey = () => 'kul5' + m.name + (o.karte ? 'k' : '') + (o.aussen ? 'a' : '') + (o.beide ? 'b' : '') + (o.asche ? 'g' : ''); return m;
  }
  // ---------- Laden ----------
  const hol = async n => { const d = window.FIGURDATEN?.[n]; if (d) return new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))]); const a = await fetch(ORT + n + (window.FIGURFASSUNG || '')); if (!a.ok) throw new Error(n); return a.blob(); };
  // Telefone: große Stoffbilder auf 640 Punkte verkleinern, das spart gut die Hälfte des Grafikspeichers
  const klein = matchMedia('(pointer:coarse)').matches, sparsam = b => { if (!klein || Math.min(b.width, b.height) < 1000) return b; const c = document.createElement('canvas'); c.width = Math.round(b.width * .625); c.height = Math.round(b.height * .625); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); return c; };
  const bilder = {}, bild = (n, farbe, fest) => bilder[n] ||= (async () => { const u = URL.createObjectURL(await hol(n)), b = new Image(); b.src = u; await b.decode(); URL.revokeObjectURL(u); const t = new THREE.Texture(fest ? b : sparsam(b)); t.flipY = false; t.colorSpace = farbe ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = fest ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; if (fest) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } else t.anisotropy = 8; t.needsUpdate = true; return t; })();
  async function netz(n) {
    const b = await hol(n + '.kul'), l = new DataView(await b.slice(0, 4).arrayBuffer()).getUint32(0, true), k = JSON.parse(await b.slice(4, 4 + l).text()), r = new Uint8Array(await new Response(b.slice(4 + l).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); let o = 0;
    const spalte = (n, f) => { let v = 0; for (let i = 0; i < n; i++) { const z = r[o + i] | r[o + n + i] << 8 | r[o + 2 * n + i] << 16; v += z >>> 1 ^ -(z & 1); f(i, v); } o += 3 * n; }, m = k.n;
    const p = new Float32Array(m * 3), no = new Int8Array(m * 4), uv = new Float32Array(m * 2), u1 = new Uint16Array(m * 2), ix = new (m > 65535 ? Uint32Array : Uint16Array)(k.i); for (let e = 0; e < 3; e++) spalte(m, (i, v) => p[i * 3 + e] = v / 1000); for (let e = 0; e < 3; e++) spalte(m, (i, v) => no[i * 4 + e] = v); for (let e = 0; e < 2; e++) spalte(m, (i, v) => uv[i * 2 + e] = v / 1024); for (let e = 0; e < 2; e++) spalte(m, (i, v) => u1[i * 2 + e] = v); spalte(k.i, (i, v) => ix[i] = v);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('uv1', new THREE.BufferAttribute(u1, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); k.gruppen.forEach(([, a, c], i) => g.addGroup(a, c, i)); g.computeBoundingSphere(); return { k, g };
  }
  // ---------- Stoffe ----------
  const grau = (a, b) => `diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,${a})*${b};`;
  // Färbung je Raum: ton (Stein), nass (Pfützen, 0 bis 1), alge (grüner Fuß an nassen Wänden), ader (Erzadern im Fels)
  const ART = 'uniform vec3 ton;uniform float nass,alge,ader;float kr(vec3 p){return sin(p.x*1.31+2.1*sin(p.y*.83+p.z*.57))+sin(p.y*1.73+1.7*sin(p.z*1.09-p.x*.61))+sin(p.z*1.49+1.9*sin(p.x*.97+p.y*.71));}float pf=0.;', NASSW = 'float al=0.;if(alge>0.){al=alge*smoothstep(.1,1.5,kr(vWelt*1.9)*.45+1.55-vWelt.y*.95+.35*kr(vWelt*7.));diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.5))*vec3(.30,.52,.24)+vec3(.0,.006,.002),al*.75);diffuseColor.rgb*=1.-.35*alge*smoothstep(-.2,1.,kr(vec3(vWelt.x*2.,vWelt.y*.25,vWelt.z*2.)));}', NASSR = 'roughnessFactor*=mix(1.,.42,alge*smoothstep(-.4,1.,kr(vec3(vWelt.x*2.,vWelt.y*.25,vWelt.z*2.))));';
  const PFUETZE = '{pf=nass*smoothstep(.55,.8,sin(vWelt.x*.83+1.3*sin(vWelt.z*.61+.7))*.5+.5+.10*kr(vWelt*2.3)-.12*(diffuseColor.g-.3));diffuseColor.rgb*=1.-.55*pf;}', PFR = 'roughnessFactor=mix(roughnessFactor,.07,pf);', PFN = 'normal=normalize(mix(normal,nonPerturbedNormal,pf*.94));';
  const NAH = 'if(vViewPosition.z<.8)discard;';   // Lampen, Ketten und Balken direkt vor der Kamera verschwinden
  const STOFF = {
    boden: { b: 'boden', n: 1.3, glanz: 1.5, farbe: 'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,1.-.7*min(1.,4.*distance(ton,vec3(1.))));diffuseColor.rgb*=vec3(1.15,1.08,1.0)*ton;' + PFUETZE, rau: '{float n_=smoothstep(.35,.75,sin(vWelt.x*1.1+sin(vWelt.z*.9)*1.4)*.5+.5);roughnessFactor=mix(roughnessFactor*.72,roughnessFactor*.34,n_);}' + PFR, normal: PFN },
    wand: { b: 'wand', n: 1.2, glanz: .6, farbe: 'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.75)*(.55+.35*smoothstep(0.,1.6,vWelt.y))*ton;' + NASSW, rau: NASSR },
    stein: { b: 'stein', n: 1.1, glanz: .7, farbe: grau('.42', '.80') + 'diffuseColor.rgb*=ton;' + NASSW, rau: NASSR }, rinde: { b: 'rinde', n: 1.5, glanz: .9, farbe: 'diffuseColor.rgb*=.62;' },
    wachs: { rauh: .42, glanz: .5, farbe: NAH + 'diffuseColor.rgb=vec3(.62,.52,.36);', ende: '{float n=0.;for(int i=0;i<NL;i++){vec3 d=lOrt[i]-vWelt;n+=lFlack[i]/(1.+dot(d,d)*9.);}outgoingLight+=vec3(1.,.40,.10)*.55*min(1.,n);}' },
    holz: { b: 'holz', n: 1.2, glanz: .8, farbe: NAH + 'diffuseColor.rgb*=vec3(1.0,.88,.76);' }, putz: { b: 'putz', n: 1.1, glanz: .3, farbe: 'diffuseColor.rgb*=vec3(1.10,1.01,.88)*(.72+.28*smoothstep(.2,1.5,vWelt.y));' }, fels: { b: 'fels', n: 1.5, glanz: 1, farbe: 'diffuseColor.rgb*=vec3(1.22,1.10,1.0)*(.66+.34*smoothstep(-.2,1.4,vWelt.y))*ton;diffuseColor.rgb*=.82+.12*kr(vWelt*.9);if(ader>0.){float a=kr(vWelt*1.15+3.)+.35*kr(vWelt*4.1);pf=ader*smoothstep(.16,.03,abs(a))*smoothstep(-.6,.8,kr(vWelt*.7+9.))*(.45+.55*smoothstep(-.4,1.,kr(vWelt*17.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.30,.12),pf*.85);}' + NASSW, rau: 'roughnessFactor*=.82;roughnessFactor=mix(roughnessFactor,.32,pf);' + NASSR },
    sohle: { b: 'fels', n: 1.6, glanz: 1.4, farbe: 'diffuseColor.rgb*=vec3(1.25,1.12,1.0)*ton;diffuseColor.rgb*=.85+.13*kr(vWelt*1.4);' + PFUETZE, rau: 'roughnessFactor*=.55;' + PFR, normal: PFN },
    wasser: { rauh: .05, glanz: 2.2, farbe: 'pf=1.;diffuseColor.rgb=mix(vec3(.010,.020,.026),vec3(.030,.055,.060),.5+.2*kr(vWelt*.8))*ton;', normal: '{float z=kZeit*.55;vec2 w=vec2(sin(vWelt.x*3.1+z*1.3+1.7*sin(vWelt.z*1.7-z))+.6*sin(vWelt.z*6.3-z*2.1+vWelt.x*2.),sin(vWelt.z*3.7-z*1.1+1.6*sin(vWelt.x*1.9+z*.8))+.6*sin(vWelt.x*7.1+z*1.9));normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz*.022);}' },
    faden: { rauh: .8, glanz: .7, farbe: NAH + 'diffuseColor.rgb=vec3(.40,.39,.36);' },
    erz: { rauh: .34, metall: .9, glanz: 2, farbe: 'diffuseColor.rgb=mix(vec3(.50,.27,.12),vec3(.72,.52,.26),.5+.3*kr(vWelt*9.))*ton;' },
    glut: { rauh: .9, glanz: .1, farbe: 'diffuseColor.rgb=vec3(.03,.02,.02);', ende: '{float a=kr(vWelt*1.3+vec3(kZeit*.05,0.,0.))+.5*kr(vWelt*3.7-vec3(0.,0.,kZeit*.08)),g=smoothstep(1.1,.0,abs(a));outgoingLight+=mix(vec3(.30,.02,.0),vec3(1.9,.55,.10),g*g)*(.18+g)*(.9+.12*sin(kZeit*1.3+vWelt.x+vWelt.z));}' },
    mondglas: { rauh: .9, glanz: .1, farbe: 'diffuseColor.rgb=vec3(.02);', ende: 'outgoingLight+=mondT*(1.5+.25*kr(vWelt*1.7+vec3(kZeit*.03,0.,0.)));' }, erde: { b: 'erde', n: 1.2, glanz: 1.1 }, dach: { b: 'dach', n: 1.2, glanz: .8 },
    // Haus: Balken mit Maserung, Dielen, Leinen, Töpferware, Glut im Herd
    balken: { b: 'balken', n: 1.2, glanz: .55, farbe: grau('.30', '1.7'), rau: 'roughnessFactor=clamp(roughnessFactor*1.25,.45,1.);' },
    dielen: { b: 'dielen', n: 1.3, glanz: 1, farbe: 'diffuseColor.rgb*=vec3(1.25,1.02,.80);', rau: 'roughnessFactor=mix(roughnessFactor*.95,roughnessFactor*.55,smoothstep(.3,.8,sin(vWelt.x*1.3+sin(vWelt.z*1.1)*1.6)*.5+.5));' },
    teppich: { b: 'teppich', n: 1, glanz: .15, farbe: 'diffuseColor.rgb*=.8;' }, leinen: { b: 'tuch', n: 1.1, glanz: .2, farbe: 'diffuseColor.rgb=vec3(.40,.34,.25)*(.75+.5*fract(sin(floor(vWelt.x*1.7)+floor(vWelt.z*1.3)*3.)*9.));' }, leder: { rauh: .6, glanz: .6, farbe: 'diffuseColor.rgb=vec3(.115,.055,.03);' },
    ton: { rauh: .5, glanz: .9, farbe: 'diffuseColor.rgb=mix(vec3(.17,.075,.04),vec3(.13,.11,.085),step(.5,fract(sin(floor(vWelt.x*4.)*3.7+floor(vWelt.z*4.)*5.1)*43.)));' }, messing: { rauh: .38, metall: .9, glanz: 1.5, farbe: 'diffuseColor.rgb=vec3(.50,.33,.12);' },
    herdglut: { rauh: 1, glanz: 0, farbe: 'diffuseColor.rgb=vec3(.03,.018,.012);', ende: '{vec3 q=vWelt*17.;float a=sin(q.x+1.7*sin(q.z*1.3))*sin(q.z*1.1+1.9*sin(q.x*.8))*.5+.5;a*=.75+.25*sin(kZeit*2.3+q.x*.6);outgoingLight+=vec3(1.,.20,.025)*3.*smoothstep(.35,.95,a);}' },
    // Eiche: Laubboden, Harz, unter dem das Herz schlägt
    laub: { b: 'laub', n: 1.4, glanz: .6, farbe: 'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.55)*vec3(.62,.54,.46);' },
    // Harz ist zäh und klar: Honigfarbe, darin Schlieren, Blasen und Eingeschlossenes. Zwei Tiefen verschieben sich beim Gehen gegeneinander. Von unten leuchtet das Herz hindurch
    harz: { rauh: .16, glanz: 1.1, farbe: 'diffuseColor.rgb=vec3(.050,.016,.004);', ende: `{float w=step(.12,vWelt.y);vec3 v=normalize(vWelt-cameraPosition);vec2 t=v.xz/max(.35,-v.y)*(1.-w);
      vec3 a=vWelt*vec3(1.,.45,1.),b=a;a.xz+=t*.10;b.xz+=t*.34;
      vec2 q=b.xz*.62+.45*sin(b.zx*.9+1.3+b.y);float wo=.5+.25*sin(q.x*2.1+1.7*sin(q.y*1.3))+.25*sin(q.y*2.7+1.9*sin(q.x*1.1));
      float sl=sin(a.x*2.3+a.y*3.+2.6*sin(a.z*.9+.8*sin(a.x*1.7)))*.5+.5;sl*=sl*sl;
      vec2 z=a.xz*2.6+a.y*1.7,zi=floor(z),zf=fract(z)-.5;float ha=fract(sin(dot(zi,vec2(12.9,78.2)))*437.5),hb=fract(ha*57.3);zf-=(vec2(ha,hb)-.5)*.6;float bl=length(zf),br=.03+.09*hb*hb;
      float blase=(smoothstep(br,br*.82,bl)-.75*smoothstep(br*.82,br*.4,bl))*step(.55,ha),ein=smoothstep(.16,.05,length(zf*vec2(1.,2.6)+.06*sin(z.yx*4.)))*step(ha,.16);
      float r=mix(exp(-dot(vWelt.xz,vWelt.xz)*.055)*1.25*kPuls+.085,.55,w),l=r*(.32+.68*wo)*(1.-.45*sl)*(1.-.8*ein);
      vec3 h=mix(vec3(.34,.055,.008),vec3(.92,.33,.045),smoothstep(.05,.6,l));h=mix(h,vec3(1.1,.62,.22),smoothstep(.55,1.35,l));
      outgoingLight+=h*l*.62+vec3(.9,.5,.2)*blase*(.05+.35*l);}` },
    metall: { rauh: .5, metall: .85, glanz: 1.6, farbe: NAH + 'diffuseColor.rgb=vec3(.16,.15,.14);' }, tuch: { b: 'tuch', n: 1.2, glanz: .3, farbe: 'diffuseColor.rgb=vec3(.13,.016,.022)*(.7+.45*(sin(vWelt.x*5.+sin(vWelt.z*3.))*sin(vWelt.z*4.3+sin(vWelt.x*2.7))*.5+.5));' }, glas: { rauh: .3, glanz: 1, farbe: 'diffuseColor.rgb=vec3(.02,.03,.05);', ende: '{vec2 q=vec2(vWelt.x+vWelt.z,vWelt.y)*7.;q=vec2(q.x+q.y,q.x-q.y);vec2 r=abs(fract(q)-.5);float s=1.-smoothstep(.43,.47,max(r.x,r.y)),h=.75+.5*fract(sin(dot(floor(q),vec2(12.9,78.2)))*437.);outgoingLight=outgoingLight*.5+mix(vec3(.05,.10,.23),vec3(.95,1.05,1.1),kTag)*s*h;}' }
  };
  // Stoffe draußen. nr: Normale x, y und Rauheit in einem Bild (web: werkzeug/aussenstoffe.py)
  const NAH_A = 'if(distance(vWelt,cameraPosition)<.55)discard;';
  const STOFF_A = {
    grund: { bilder: { tA: 'a_laub', tB: 'a_weg', tC: 'a_pflaster' }, n: 1.25, glanz: 1.25, rau: 'roughnessFactor=gR_;', kopf: 'uniform sampler2D tA_dif,tA_nr,tB_dif,tB_nr,tC_dif,tC_nr;float gR_,gPf;vec3 gN_;',
      farbe: `{vec2 q=vWelt.xz;vec2 pu=(q-ortU.xy)*ortU.zw;vec3 pl=texture2D(tOrt,vec2(.5*clamp(pu.x,.002,.998),pu.y)).rgb;float gr=sin(q.x*.31+sin(q.y*.23)*2.)*sin(q.y*.27+sin(q.x*.19)*2.);
vec3 a=texture2D(tA_dif,q*.43).rgb,b=texture2D(tB_dif,q*.40+.3).rgb,c=texture2D(tC_dif,q*.37).rgb;vec3 an=texture2D(tA_nr,q*.43).rgb,bn=texture2D(tB_nr,q*.40+.3).rgb,cn=texture2D(tC_nr,q*.37).rgb;
a*=vec3(.95,.92,.80)*(.80+.25*gr);b*=vec3(.72,.66,.60);c*=vec3(.46,.45,.44)*(.9+.2*gr);
float la=dot(a,vec3(.33)),lb=dot(b,vec3(.33)),lc=dot(c,vec3(.33));float wb=smoothstep(.32,.62,pl.r+(lb-la)*.9),wc=smoothstep(.36,.62,pl.g+(lc-.14)*1.1);
vec3 k=mix(a,b,wb),nr=mix(an,bn,wb);k=mix(k,c,wc);nr=mix(nr,cn,wc);gPf=smoothstep(.42,.72,pl.b*1.1+(.13-dot(k,vec3(.33)))*1.6);
float na=clamp(.30+.42*max(wb,wc)+.5*pl.b+(kNass-1.)*.6,0.,1.);diffuseColor.rgb=k*(1.-.42*na)*(1.-.45*gPf);gR_=mix(mix(nr.b,nr.b*.46+.04,na),.05,gPf);gN_=vec3((nr.xy*2.-1.)*mix(1.25,.05,gPf),1.);}`,
      normal: '{vec3 T=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),Bi=normalize((viewMatrix*vec4(0.,0.,-1.,0.)).xyz);vec3 kr=vec3(0.);if(gPf>.3){float z=kZeit*1.3;kr.x=sin(vWelt.x*23.+z*2.)*.012*(kNass-1.);kr.y=sin(vWelt.z*27.-z*2.3)*.012*(kNass-1.);}normal=normalize(normal*gN_.z+T*(gN_.x+kr.x)+Bi*(gN_.y+kr.y));}' },
    wand: { b: 'wand', n: 1.35, glanz: .8, farbe: 'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.7)*(.52+.30*smoothstep(-.1,1.4,vWelt.y));' }, stein: { b: 'stein', n: 1.2, glanz: .9, farbe: grau('.42', '.72') }, rinde: { b: 'rinde', n: 1.6, glanz: .8, farbe: 'diffuseColor.rgb*=.62;' },
    a_holz: { nr: 'a_holz', n: 1.2, glanz: .8, farbe: 'diffuseColor.rgb*=vec3(.62,.54,.47);' }, a_putz: { nr: 'a_putz', n: 1.2, glanz: .35, farbe: 'diffuseColor.rgb*=vec3(.92,.84,.70)*(.55+.3*smoothstep(.8,2.4,vWelt.y));' }, a_dach: { nr: 'a_dach', n: 1.5, glanz: 1.1, farbe: 'diffuseColor.rgb*=.8;', rau: 'roughnessFactor*=.62;' }, a_fels: { nr: 'a_fels', n: 1.3, glanz: .8, farbe: grau('.35', '.55') },
    wachs: { ...STOFF.wachs }, metall: { ...STOFF.metall, farbe: 'diffuseColor.rgb=vec3(.10,.095,.09);' }, tuch: STOFF.tuch, glas: { ...STOFF.glas, glanz: 1.4 },
    fenster: { rauh: .25, glanz: .6, farbe: 'diffuseColor.rgb=vec3(.03,.025,.02);', ende: `{vec3 T=abs(Ng.y)>.9?vec3(1.,0.,0.):normalize(vec3(Ng.z,0.,-Ng.x));vec2 q=vec2(dot(vWelt,T),vWelt.y);vec2 r=vec2(q.x+q.y,q.x-q.y)*4.2,f=abs(fract(r)-.5);float bl=smoothstep(.05,.10,.5-max(f.x,f.y));float id=fract(sin(dot(floor(r),vec2(12.9,78.2)))*437.5),w=.5+.5*sin(q.x*3.1+sin(q.y*2.3)*1.7),fl=1.+.06*sin(kZeit*6.3+q.x*2.)*sin(kZeit*3.7+q.y);outgoingLight+=mix(vec3(1.,.30,.05),vec3(1.,.56,.20),id*.6+w*.4)*bl*(.35+.85*w)*(.7+.5*id)*fl*mix(.25,1.5,min(1.,kLampe));}` }
  };
  const mats = {}, dunkelM = new THREE.MeshBasicMaterial({ color: 0x010102 });
  // Wände, die nur Schein sind (dritte Zahl der Gruppe 1), bekommen einen eigenen Stoff, den der Mondspiegel ausblendet
  const trugStoff = new Set(); let trugAn = true;
  function stoff(n, art = {}, trug) {
    if (n === 'dunkel') return Promise.resolve(dunkelM); const k = art.ton ? art.ton.join() + '|' + [art.nass, art.alge, art.ader].join() : [art.nass, art.alge, art.ader].join(), uni = { ton: { value: V(...(art.ton || [1, 1, 1])) }, nass: { value: art.nass || 0 }, alge: { value: art.alge || 0 }, ader: { value: art.ader || 0 } };
    return mats[n + k + (trug || '')] ||= (async () => { const q = { ...STOFF[n], uni, kopf: ART }, p = { name: n, color: 0xffffff, metalness: q.metall || 0, roughness: q.rauh ?? 1 }; if (q.b) { [p.map, p.normalMap, p.roughnessMap] = await Promise.all([bild(q.b + '_dif.webp', 1), bild(q.b + '_nor.webp'), bild(q.b + '_arm.webp')]); p.normalScale = new THREE.Vector2(q.n, q.n); } const m = licht(new THREE.MeshStandardMaterial(p), { karte: 1, ...q }); if (trug) { trugStoff.add(m); m.visible = trugAn; } return m; })();
  }
  async function stoffA(n) {
    if (n === 'dunkel') return dunkelM; if (n === 'rotglas') n = 'fenster';
    return mats['a:' + n] ||= (async () => { const q = STOFF_A[n], p = { name: n, color: 0xffffff, metalness: q.metall || 0, roughness: q.rauh ?? 1 }, o = { karte: 1, aussen: 1, ...q, farbe: NAH_A + (q.farbe || ''), kopf: q.kopf || '' };
      if (q.b) { [p.map, p.normalMap, p.roughnessMap] = await Promise.all([bild(q.b + '_dif.webp', 1), bild(q.b + '_nor.webp'), bild(q.b + '_arm.webp')]); p.normalScale = new THREE.Vector2(q.n, q.n); }
      if (q.nr) { const [a, b] = await Promise.all([bild(q.nr + '_dif.webp', 1), bild(q.nr + '_nr.webp')]); p.map = a; p.normalMap = b; p.normalScale = new THREE.Vector2(q.n, q.n); o.rau = 'roughnessFactor=texture2D(normalMap,vNormalMapUv).b;' + (q.rau || ''); o.nr = 1; }
      if (q.bilder) { o.uni = {}; await Promise.all(Object.entries(q.bilder).flatMap(([k, b]) => ['dif', 'nr'].map(async e => o.uni[k + '_' + e] = { value: await bild(b + '_' + e + '.webp', e === 'dif') }))); }
      o.rau = (o.rau || '') + 'roughnessFactor*=1.-.22*(kNass-1.);'; return licht(new THREE.MeshStandardMaterial(p), o); })();
  }
  const DINGE = { leuchter: { glanz: 2.2, metall: .8, rauh: .7 }, statue: { glanz: 1, farbe: grau('.35', '2.6') }, brocken: { glanz: 1, farbe: 'diffuseColor.rgb*=.5;' } }, vorlagen = {};
  const vorlage = n => vorlagen[n] ||= (async () => { const [e, a, b, c] = await Promise.all([netz('ding_' + n), bild(n + '_dif.webp', 1), bild(n + '_nor.webp'), bild(n + '_arm.webp')]), q = DINGE[n]; e.m = licht(new THREE.MeshStandardMaterial({ name: 'ding_' + n, map: a, normalMap: b, roughnessMap: c, metalnessMap: q.metall ? c : null, metalness: q.metall || 0, roughness: q.rauh || 1 }), q); e.mA = licht(new THREE.MeshStandardMaterial({ name: 'dinga_' + n, map: a, normalMap: b, roughnessMap: c, metalnessMap: q.metall ? c : null, metalness: q.metall || 0, roughness: q.rauh || 1 }), { ...q, aussen: 1 }); return e; })();
  // ---------- Bühnenlicht ----------
  // Szenen drehen den ganzen Raum herunter, bis nur eine Quelle übrig ist. karte: gerechnetes Licht, lampe: Kerzen, mond: Fenster und Strahl, umgeb: Schimmer
  const VOLL = { karte: 1, lampe: 1, mond: 1, umgeb: 1 }, bIst = { ...VOLL }, bSoll = { ...VOLL }, kFlamme = { value: 1 }, mondB = V(), mondTB = V(), FL0 = { x: 0, z: 0, r: 0, nah: 1, fern: 1, nx: 0, nz: 0 }, flamme = { ...FL0 }, kNur = { value: new THREE.Vector4(0, 0, 0, 1) }, kNeig = { value: new THREE.Vector3(1, 0, 0) }; let bTempo = 1.6, finster = 0, bZeit = 0;
  const merkeMond = () => { mondB.copy(U.mondF.value); mondTB.copy(U.mondT.value); };
  function buehnenLicht(zeit) { const dt = Math.min(.1, Math.max(0, zeit - bZeit)); bZeit = zeit; const n = 1 - .86 * finster; for (const q in VOLL) bIst[q] += (bSoll[q] - bIst[q]) * Math.min(1, dt * bTempo * 2); const au = an.k.aussen, F = U.lFlack.value, l = bIst.lampe * n; for (let i = 0; i < NL; i++) if (U.lDyn.value[i] < .5) F[i] *= flamme.r && Math.hypot(U.lOrt.value[i].x - flamme.x, U.lOrt.value[i].z - flamme.z) < flamme.r ? flamme.nah : l * flamme.fern; kFlamme.value = .3 + .7 * Math.min(1, l); kNur.value.set(flamme.x, flamme.z, flamme.r, flamme.fern); kNeig.value.set(flamme.nah, flamme.nx, flamme.nz); U.kHell.value = hellFuer(an.n) * bIst.karte * (au ? 1 : n); const m = bIst.mond * (1 - .6 * finster), u = bIst.umgeb * (1 - .7 * finster); if (au) { U.mondF.value.multiplyScalar(m); U.himmelF.value.multiplyScalar(u); } else { U.mondF.value.copy(mondB).multiplyScalar(m); U.mondT.value.copy(mondTB).multiplyScalar(m); if (himmelM_) himmelM_.color.setRGB(1.5, 1.6, 1.9).multiplyScalar(tag > 0 ? 1 + tag : Math.max(.12, m)); } U.umgeb.value.multiplyScalar(u); U.umgebU.value.multiplyScalar(u); szene.environmentIntensity = Math.min(1, u * bIst.karte * n); }
  // ---------- Flammen, Himmel, Mondstrahl, Staub ----------
  const viereck = (a, b) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = b; return g; };
  const flammenM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { kZeit: U.kZeit, kFlamme, kNur, kNeig }, vertexShader: 'attribute vec4 ort;uniform float kZeit,kFlamme;uniform vec4 kNur;uniform vec3 kNeig;varying vec2 u;varying float vF;void main(){u=position.xy;float dn=step(distance(ort.xz,kNur.xy),kNur.z);vF=mix(kFlamme*kNur.w,kNeig.x,dn);float s=fract(sin(dot(ort.xz,vec2(12.9,78.2)))*43758.5);vec4 p=viewMatrix*vec4(ort.xyz,1.);vec3 o=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float na=smoothstep(.7,1.,-p.z),h=1.+.12*sin(kZeit*(7.+s*5.)+s*40.);p.xyz+=(vec3(position.x,0.,0.)*ort.w+o*position.y*ort.w*1.25*h)*na;p.x+=pow(position.y*.5,2.)*ort.w*.28*sin(kZeit*(3.1+s*2.)+s*20.);p.xyz+=(viewMatrix*vec4(kNeig.y,-.35*length(kNeig.yz),kNeig.z,0.)).xyz*pow(position.y*.5,1.4)*ort.w*2.2*dn*step(.01,vF);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec2 u;varying float vF;void main(){float y=u.y*.5;float b=.40*pow(max(0.,y*1.02),.42)*pow(max(0.,1.-y),.80)*1.9;float d=abs(u.x)/max(.001,b);float k=smoothstep(1.,.35,d)*smoothstep(0.,.06,y);vec3 c=mix(vec3(1.,.26,.03),vec3(1.,.74,.34),smoothstep(1.,.1,d))*mix(1.,2.2,smoothstep(.95,.25,y));c=mix(vec3(.10,.16,.55),c,smoothstep(.0,.22,y));gl_FragColor=vec4(c*k*2.4*vF,1.);}' });
  function flammen(l) { const g = viereck([-1, 0, 0, 1, 0, 0, 1, 2, 0, -1, 2, 0], l.length); g.setAttribute('ort', new THREE.InstancedBufferAttribute(new Float32Array(l.flat()), 4)); const m = new THREE.Mesh(g, flammenM); m.frustumCulled = false; m.renderOrder = 5; return m; }
  let himmelT = null; function himmel() { if (himmelT) return himmelT; const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#5d7fb8'); v.addColorStop(.5, '#3a5588'); v.addColorStop(1, '#1a2a48'); g.fillStyle = v; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 60; i++) { const x = Math.random() * 256, y = Math.random() * 512, q = 30 + Math.random() * 70, k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(${Math.random() < .5 ? '20,32,60' : '130,160,205'},.16)`); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 512); } himmelT = new THREE.CanvasTexture(c); himmelT.colorSpace = THREE.SRGBColorSpace; return himmelT; }
  let himmelM_ = null; const himmelM = () => himmelM_ ||= new THREE.MeshBasicMaterial({ map: himmel(), color: new THREE.Color(1.5, 1.6, 1.9), fog: false });
  const ZU = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const strahlM = new THREE.ShaderMaterial({ ...ZU, side: THREE.DoubleSide, uniforms: U, vertexShader: 'attribute float nr;uniform int fA;uniform vec3 fO,mondR,fV;uniform vec4 fM;uniform vec2 fN;varying vec3 vWelt;varying float vNr;void main(){float hm=fA<0?fM.y:(fM.y+fM.z+fM.w)*.5,lang=hm/max(.2,mondR.y);vec3 m=vec3(fO.x,hm,fO.z)-mondR*(nr*lang);vec3 r_=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),o=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vWelt=m+r_*position.x*(3.6+(fA>0?max(abs(fV.x),max(abs(fV.y),abs(fV.z))):0.))+o*position.y*2.7;vNr=nr;gl_Position=projectionMatrix*viewMatrix*vec4(vWelt,1.);}',
    fragmentShader: 'varying vec3 vWelt;varying float vNr;' + KOPF + 'float ra(vec3 p){return sin(p.x*2.1+kZeit*.11+sin(p.y*1.7))*sin(p.y*2.7-kZeit*.07+sin(p.z*1.3))*.5+.5;}void main(){float ab=fA<0?1.:dot(vWelt.xz-fO.xz,fN);if(ab<.05||vWelt.y<0.)discard;float m=mond(vWelt)*(.35+.9*ra(vWelt));float t=smoothstep(.05,.8,ab)*smoothstep(0.,1.2,vWelt.y+.4);gl_FragColor=vec4(mondT*m*t*(fA<0?.021:.030),1.);}' });
  const staubM = new THREE.ShaderMaterial({ ...ZU, uniforms: { ...U, hoehe: { value: 800 } }, vertexShader: 'uniform float hoehe;' + KOPF + 'varying vec3 f;void main(){vec3 p=position;p.x+=sin(kZeit*.13+p.y*5.)*.4;p.y=mod(p.y+kZeit*.02+sin(kZeit*.2+p.x*3.)*.06,4.6);p.z+=cos(kZeit*.11+p.x*4.)*.4;f=mondT*1.2*mond(p)*.9;for(int i=0;i<NL;i++){vec3 d=lOrt[i]-p;f+=lFarbe[i]*lFlack[i]/(dot(d,d)+.4)*.30;}vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(hoehe*.008/-v.z,1.,6.);f*=smoothstep(.3,1.2,-v.z);}', fragmentShader: 'varying vec3 f;void main(){vec2 u=gl_PointCoord-.5;gl_FragColor=vec4(f*smoothstep(.5,.0,length(u))*.55,1.);}' });
  for (const m of [flammenM, strahlM, staubM]) m.userData.t = 1;   // W.tinte soll sie in Ruhe lassen
  // ---------- Ein Ort im Freien: Netz in Kacheln, damit nur gezeichnet wird, was im Blick liegt ----------
  async function kacheln(k, g, gr) {
    const ix = g.index.array, po = g.attributes.position.array, M = new Map(), ms = {}; for (const [q, a, c, ka] of k.gruppen) { const t = ka ?? Math.floor(q / 100), n = k.namen[q % 100]; /* Kachel: seit Fassung 35 als vierte Zahl, vorher im Hunderter der ersten */ ms[n] ||= stoffA(n); (M.get(t) || (M.set(t, []), M.get(t))).push([n, a, c]); } for (const n in ms) ms[n] = await ms[n];
    for (const l of M.values()) { const a0 = l[0][1], n = l.reduce((s, q) => s + q[2], 0), h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); h.setIndex(new THREE.BufferAttribute(ix.slice(a0, a0 + n), 1)); const b = new THREE.Box3(), v = V(); for (let i = a0; i < a0 + n; i++) b.expandByPoint(v.fromArray(po, ix[i] * 3)); h.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); h.boundingBox = b; l.forEach(([, a, c], i) => h.addGroup(a - a0, c, i)); const m = new THREE.Mesh(h, l.map(q => ms[q[0]])); m.receiveShadow = true; m.userData.kachel = 1; gr.add(m); }
  }
  // Licht je Tageszeit: Mond oder Sonne, Himmel, Kraft der Lampen, Dunst
  const ZEIT = { nacht: { m: [.42, .60, 1], mk: 4.0, h: [.034, .062, .128], l: 3.9, d: .0052, s: .008 }, sturm: { m: [.42, .60, .95], mk: 1.1, h: [.034, .058, .100], l: 3.4, d: .008, s: .009 }, abend: { m: [1, .46, .20], mk: 2.4, h: [.15, .15, .24], l: 1.8, d: .008, s: .016 }, tag: { m: [1, .84, .60], mk: 4.6, h: [.58, .67, .78], l: .9, d: .004, s: .012 }, blut: { m: [1, .17, .09], mk: 2.7, h: [.13, .062, .088], l: 3.6, d: .006, s: .0035 } }, ORT_G = { welt_wald: 1.55, welt_tiefwald: 2.1, welt_moor: 1.15 }, jetzt = { m: V(), h: V(), l: 1, d: 0, s: 0, neu: 1 }, HIMMEL_R = V(.24, .60, -.763).normalize();
  // ---------- Wasser: schwarz, mit Himmel am flachen Blick, Mondspur und Lichtern der Lampen ----------
  function wasser(b, h) {
    const m = new THREE.ShaderMaterial({ name: 'kulwasser', transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...U.kUni, tDet: U.tDet, nebelF: { value: new THREE.Color() }, nebelK: { value: new THREE.Vector2(60, 60) } }, vertexShader: 'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: 'varying vec3 vW;uniform sampler2D tDet;uniform vec3 nebelF;uniform vec2 nebelK;' + KOPF + `float hh(vec2 q){return texture2D(tDet,q*.10+vec2(kZeit*.008,kZeit*.005)).a*.6+texture2D(tDet,q*.31+vec2(-kZeit*.014,kZeit*.010)).a*.4;}
void main(){vec2 q=vW.xz;float e=.09,a=hh(q);vec3 n=normalize(vec3((a-hh(q+vec2(e,0.)))*(.55+.5*kNass),1.,(a-hh(q+vec2(0.,e)))*(.55+.5*kNass))),v=normalize(cameraPosition-vW),r=reflect(-v,n);r.y=abs(r.y);float f=.03+.97*pow(1.-max(0.,dot(n,v)),4.);vec2 ol=ortLicht(vW);
vec3 h=himmelF*(.45+1.5*exp(-r.y*5.))*ol.y;float g=max(0.,dot(r,mondR));vec3 k=vec3(.004,.007,.008)+himmelF*.05+h*f+mondF*ol.x*(pow(g,260.)*9.+pow(g,24.)*.10);for(int i=0;i<NL;i++){vec3 d=lOrt[i]-vW;float r2=dot(d,d);k+=lFarbe[i]*kLampe*lFlack[i]*(pow(max(0.,dot(r,d*inversesqrt(r2))),180.)*34.+.03)/(r2+1.)*(.3+f);}
float D=distance(vW,cameraPosition);k=mix(k,nebelF,1.-exp(-pow(D/nebelK.y*1.7,1.6)));gl_FragColor=vec4(min(k,vec3(8.)),.94);}` }); m.userData.t = 1; m.onBeforeRender = (_, sz) => { if (sz.fog) { m.uniforms.nebelF.value.copy(sz.fog.color); m.uniforms.nebelK.value.set(sz.fog.near, sz.fog.far); } };
    const g = new THREE.PlaneGeometry(b, h); g.rotateX(-Math.PI / 2); return new THREE.Mesh(g, m);
  }
  // ---------- Ein Raum ----------
  const fertig = new Map(); let an = null, ren = null, szene = null, spiegelRT = null, cubeRT = null, pmrem = null;
  function lade(n) {
    if (fertig.has(n)) { const e = fertig.get(n); fertig.delete(n); fertig.set(n, e); return e; }
    const p = (async () => { const [{ k, g }, karte] = await Promise.all([netz(n), (async () => { const u = URL.createObjectURL(await hol(n + '.webp')), b = new Image(); b.src = u; await b.decode(); URL.revokeObjectURL(u); const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; if (window.KULISSEN[n].aussen) t.format = THREE.RedFormat; t.needsUpdate = true; return t; })()]), gr = new THREE.Group();
      if (k.aussen) await kacheln(k, g, gr); else { const me = new THREE.Mesh(g, await Promise.all(k.gruppen.map(([m, , , t]) => stoff(k.namen[m], k.stoffe?.[k.namen[m]] || k.stoffe?.alle, t)))); me.receiveShadow = true; gr.add(me); }
      const fl = k.flammen.map(([x, y, z, q]) => [x, y - .004, z, .034 + q * .55]), nach = {}; for (const [n, ...o] of k.dinge) (nach[n] ||= []).push(o);
      for (const n in nach) { const v = await vorlage(n), im = new THREE.InstancedMesh(v.g, k.aussen ? v.mA : v.m, nach[n].length), o = new THREE.Object3D(); im.userData.geteilt = 1; nach[n].forEach(([x, y, z, w, s], i) => { o.position.set(x, y, z); o.rotation.set(0, w, 0); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); for (const [a, b, c, r] of v.k.flammen || []) { const q = V(a, b, c).applyMatrix4(o.matrix); fl.push([q.x, q.y - .004, q.z, r * s]); } }); im.receiveShadow = true; if (k.aussen) im.computeBoundingSphere(); else im.frustumCulled = false; gr.add(im); }
      if (fl.length) gr.add(flammen(fl));
      const strahlen = () => { const s = viereck([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 26); s.setAttribute('nr', new THREE.InstancedBufferAttribute(new Float32Array(26).map((_, i) => (i + .5) / 26), 1)); const m = new THREE.Mesh(s, strahlM); m.frustumCulled = false; m.renderOrder = 6; gr.add(m); };
      if (k.mond?.frei); else if (k.mond?.loch) strahlen(); else if (k.mond) { const f = k.mond, mf = k.mondfarbe || [1, 1, 1], hm = !k.mondfarbe ? himmelM() : new THREE.MeshBasicMaterial({ map: himmel(), color: new THREE.Color(1.5 * mf[0], 1.6 * mf[1], 1.9 * mf[2]), fog: false }), einzeln = !f.v.includes(0);
        for (const v of einzeln ? f.v : [0]) { const e = einzeln ? .8 : 1.8, q = new THREE.Mesh(new THREE.PlaneGeometry(einzeln ? 2 * f.b + 1.5 : 9 + 2 * Math.max(...f.v.map(Math.abs)), 8), hm); q.position.set(f.x - f.nx * e + Math.abs(f.nz) * v, f.u + 3.9 - (k.tief || 0), f.z - f.nz * e + Math.abs(f.nx) * v); q.rotation.y = Math.atan2(f.nx, f.nz); gr.add(q); } strahlen(); }
      if (k.himmel) { const [x, y, z, a, b] = k.himmel, q = new THREE.Mesh(new THREE.PlaneGeometry(a, b), himmelM()); q.rotation.x = Math.PI / 2; q.position.set(x, y, z); gr.add(q); }
      if (!k.aussen) { g.computeBoundingBox(); const b = g.boundingBox, n = 300, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = b.min.x + Math.random() * (b.max.x - b.min.x); p[i * 3 + 1] = Math.random() * 4.5; p[i * 3 + 2] = b.min.z + Math.random() * (b.max.z - b.min.z); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); const s = new THREE.Points(q, staubM); s.frustumCulled = false; s.renderOrder = 7; gr.add(s); }
      // nahe Kerzen zu Gruppen zusammenfassen
      const lampen = []; for (const [x, y, z, w, f] of k.lampen) { const g = lampen.find(g => g.f === f && Math.hypot(g.p.x - x, g.p.z - z) < 1.3); if (g) { g.p.multiplyScalar(g.w).add(V(x, y, z).multiplyScalar(w)).divideScalar(g.w + w); g.w += w; } else lampen.push({ p: V(x, y, z), w, f }); }
      return { n, k, gr, karte, plan: k.aussen ? await bild(n + '_plan.webp', 0, 1) : null, lampen: lampen.map(l => ({ p: l.p, c: V(...FARBEN[l.f]).multiplyScalar(l.w * W2E * Math.sqrt(hellFuer(n))), kalt: l.f === 1 })) }; })();
    fertig.set(n, p); p.catch(() => fertig.delete(n));
    // Nicht mehr als sechs Räume im Speicher
    if (fertig.size > 6) for (const [a, q] of fertig) { if (a === n || a === an?.n) continue; fertig.delete(a); q.then(e => { e.gr.traverse(m => { if (m.isInstancedMesh) m.dispose(); else m.geometry?.dispose(); }); e.karte.dispose(); e.plan?.dispose(); }).catch(() => 0); break; } return p;
  }
  function spiegelung(p) { // Umgebung für nasse Steine und Messing: einmal je Raum aufgenommen
    if (!ren) return; cubeRT ||= new THREE.WebGLCubeRenderTarget(64, { type: THREE.HalfFloatType }); pmrem ||= new THREE.PMREMGenerator(ren); const c = new THREE.CubeCamera(.1, 40, cubeRT), s = new THREE.Scene(), alt = an.gr.parent, h = U.himmelF.value; c.position.set(p.x, an.k.aussen ? 2.4 : 1.7, p.z); s.background = an.k.aussen ? new THREE.Color(h.x * 1.5, h.y * 1.5, h.z * 1.5) : new THREE.Color(0x020306); s.add(an.gr, c); const env = szene.environment; c.update(ren, s); alt ? alt.add(an.gr) : s.remove(an.gr); spiegelRT = pmrem.fromCubemap(cubeRT.texture, spiegelRT); szene.environment = spiegelRT.texture; }
  // Tag und Nacht: der kalte Anteil des Lichts wird zum Tageslicht, das warme Kerzenlicht bleibt
  let tag = -1; const stelleTag = v => { if (v === tag) return; tag = v; U.kTag.value = v; himmelM().color.setRGB(1.5 + 2.4 * v, 1.6 + 1.9 * v, 1.9 + 1.0 * v); if (an?.k.mond) { const f = an.k.mond.loch ? [1, 1, 1] : an.k.mondfarbe || [1, 1, 1]; U.mondF.value.set((.55 + .45 * v) * f[0], (.72 + .2 * v) * f[1], (1 - .22 * v) * f[2]).multiplyScalar(5.5 + 9 * v); mondB.copy(U.mondF.value); } };
  const dornM = licht(new THREE.MeshStandardMaterial({ name: 'dorn', roughness: .7 }), { glanz: .8, farbe: 'diffuseColor.rgb=vec3(.10,.062,.042)*(.6+.8*fract(sin(dot(floor(vWelt*vec3(9.,3.,9.)),vec3(12.9,78.2,37.7)))*43758.5));' }); dornM.userData.t = 1;
  // Rinde und Harz für Gewächse, die sich bewegen (hohl.js). Die Bilder kommen aus wuchs.js
  const gewaechs = {}, rindenbild = {}; function holz(WU, art, aussen) { const tex = (n, f) => rindenbild[n] ||= WU.tex(n, f); return gewaechs[art + aussen] ||= licht(new THREE.MeshStandardMaterial({ name: 'gewaechs' + art, vertexColors: true, map: tex(art + 'F', 1), normalMap: tex(art + 'N'), roughness: art === 'harz' ? .22 : .8, ...(art === 'harz' ? { emissive: 0xff3208, emissiveIntensity: .75 } : {}) }), { glanz: art === 'harz' ? 1.4 : .6, aussen, ende: aussen ? '' : 'outgoingLight+=diffuseColor.rgb*vec3(.13,.115,.13);' }); }
  function leib(leute) {
      const F = U.fuss.value, B = U.leib.value; for (let i = 0; i < 3; i++) { const e = leute[i]; if (e) { B[i].set(e.x, e.y || 0, e.z); F[i * 2].copy(e.l); F[i * 2 + 1].copy(e.r); } else { B[i].y = F[i * 2].y = F[i * 2 + 1].y = -9; } } }
  const API = {
    dornM, holz, puls(v) { U.kPuls.value = v; }, set finster(v) { finster = v; },
    // o: { karte, lampe, mond, umgeb }, nichts heißt volles Licht. flamme: { x, z, r } eine Kerze, die eigene Wege geht: nah und fern sind Helligkeiten, nx und nz die Neigung
    flamme,
    buehne(o, tempo = 1.6, jetzt) { if (!o) Object.assign(flamme, FL0); Object.assign(bSoll, VOLL, o); bTempo = tempo; if (jetzt) Object.assign(bIst, bSoll); },
    set tag(v) { stelleTag(v); },
    da: n => window.KULISSEN?.[n], lade, U, flammen, licht, netz, hole: bild, STOFF, viereck, get an() { return an; }, richte(r, s) { ren = r; szene = s; },
    zeige(e, vater, held) { an = e; vater.add(e.gr); U.kAn.value = 1; U.tLicht.value = e.karte; U.kHell.value = hellFuer(e.n); const f = e.k.mond, au = e.k.aussen; U.kAus.value = au ? 1 : 0; if (au) { const [x, z, b, h] = e.k.plan; U.tOrt.value = e.plan; U.ortU.value.set(x, z, 1 / b, 1 / h); U.mondR.value.copy(HIMMEL_R); jetzt.neu = 1; API.zeit(API.art || 'nacht', 1, 1); } else { U.kLampe.value = 1; U.kNass.value = 1; } U.fA.value = f ? f.loch ? -1 : f.v.length : 0; U.kStab.value = e.k.stab ?? 1; const mf = e.k.mondfarbe || [1, 1, 1]; U.mondT.value.set(.34 * mf[0], .50 * mf[1], .85 * mf[2]); if (f?.loch) { U.mondT.value.multiplyScalar(f.strahl || 1); U.fO.value.set(f.x, 0, f.z); U.fN.value.set(f.gitter ? 1 : 0, 0); U.fM.value.set(f.r0, f.y, 0, 0); U.mondR.value.set(...f.r); U.mondF.value.set(.55, .72, 1).multiplyScalar(f.frei ? 3.2 : 5.5); } else if (f) { U.fO.value.set(f.x, 0, f.z); U.fN.value.set(f.nx, f.nz); U.fM.value.set(f.b, f.u, f.k, f.h); U.fV.value.set(f.v[0], f.v[1] ?? 0, f.v[2] ?? 0); U.mondR.value.set(...f.r); U.mondF.value.set(.55 * mf[0], .72 * mf[1], mf[2]).multiplyScalar(5.5 * (MONDKRAFT[e.n] || 1)); } else if (!au) U.mondF.value.set(0, 0, 0); if (!au) { const v = tag; tag = -1; stelleTag(Math.max(0, v)); } merkeMond(); API.lampen(held, []); spiegelung(held); },
    // Draußen: Kacheln, die weit hinten im Dunst liegen, werden nachts nicht gezeichnet. weite: Meter ab der Kamera, nur für die großen Wälder
    weite: { welt_tiefwald: 52, welt_heimweg: 62, welt_wald: 62 },
    get weit() { return tag > 0 || !an?.k.aussen ? 1e4 : API.weite[an.n] || 1e4; },
    fern(c) { if (!an?.k.aussen) return; const w = API.weit; for (const m of an.gr.children) if (m.userData.kachel) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - c.x, b.center.z - c.z) - b.radius < w; } },
    // Trugwände: im Mondspiegel nicht da
    trug(an) { if (an === trugAn) return; trugAn = an; for (const m of trugStoff) m.visible = an; },
    weg() { Object.assign(flamme, FL0); Object.assign(bSoll, VOLL); Object.assign(bIst, VOLL); if (!an) return; U.kPuls.value = 1; an.gr.parent?.remove(an.gr); an = null; U.kAn.value = 0; U.kAus.value = 0; U.fA.value = 0; if (szene) szene.environmentIntensity = 0; },
    // Draußen: weich zur nächsten Tageszeit hinüber. nass: 1 feucht, 2 Regen
    zeit(art, dt, nass = 1) { API.art = art; if (!an?.k.aussen) return; const z = ZEIT[art] || ZEIT.nacht, k = jetzt.neu ? 1 : Math.min(1, dt * 1.2), wechsel = jetzt.war !== art; const og = art === 'tag' ? 1 : ORT_G[an.n] || 1; jetzt.m.lerp(V(...z.m).multiplyScalar(z.mk * og), k); jetzt.h.lerp(V(...z.h).multiplyScalar(og), k); for (const q of 'lds') jetzt[q] += (z[q] - jetzt[q]) * k; U.mondF.value.copy(jetzt.m); U.himmelF.value.copy(jetzt.h); U.kLampe.value = jetzt.l; U.dunstK.value.set(jetzt.d, jetzt.s); U.kNass.value += (nass - U.kNass.value) * k; jetzt.neu = 0; if (wechsel) { jetzt.war = art; jetzt.t = 1.5; } if (jetzt.t > 0 && (jetzt.t -= dt) <= 0) spiegelung(U.kHeld.value); },
    get aussen() { return !!an?.k.aussen; }, nebel: f => f.setRGB(jetzt.h.x * .09, jetzt.h.y * .105, jetzt.h.z * .125, THREE.LinearSRGBColorSpace), wasser,
    // Die zehn wichtigsten Lichter rund um den Helden. dyn: Lampen, die das Spiel an- und ausmacht. nah: Gesicht im Großbild, das Kerzen daneben nicht weiß brennen sollen
    nah: null,
    lampen(P, dyn) { if (!an) return; const l = [...an.lampen.map(q => ({ p: q.p, c: q.kalt && tag > 0 ? V(1, .95, .85).multiplyScalar(q.c.z * (1 + 5 * tag)) : q.c, d: 0 })), ...dyn]; for (const q of l) q.s = (q.c.x + q.c.z * .5) * (q.d ? 1 : U.kLampe.value + .03) / ((q.p.x - P.x) ** 2 + (q.p.z - P.z) ** 2 + 3) ; l.sort((a, b) => b.s * (b.w || 1) - a.s * (a.w || 1)); l.length = Math.min(l.length, NL); l.sort((a, b) => b.s - a.s); for (let i = 0; i < NL; i++) { const q = l[i]; if (q) { U.lOrt.value[i].copy(q.p); U.lFarbe.value[i].copy(q.c); U.lDyn.value[i] = q.d; if (API.nah && !q.d) { const d = q.p.distanceTo(API.nah); if (d < 3) U.lFarbe.value[i].multiplyScalar(Math.max(.14, (d / 3) ** 2)); } } else { U.lFarbe.value[i].set(0, 0, 0); U.lOrt.value[i].set(0, -99, 0); U.lDyn.value[i] = 0; } } },
    // Jedes Bild: Flackern, stärkste Lampe für den Schatten, Umgebungslicht an der Figur
    bild(zeit, P, sonne, leute) {
      if (!an) return; szene.environmentIntensity = 1; U.kZeit.value = zeit % 1000; const f = U.lFlack.value, L = U.lOrt.value, C = U.lFarbe.value; for (let i = 0; i < NL; i++) { const s = L[i].x * 3.7 + L[i].z * 1.9; f[i] = (U.lDyn.value[i] && C[i].x > 3 * C[i].z ? U.kPuls.value : 1) + .055 * Math.sin(zeit * 9.1 + s) * Math.sin(zeit * 5.3 + s * .3) + .05 * Math.sin(zeit * 2.3 + s * 1.9); }
      let best = -1, bi = 0; const h_ = 1 + 3.2 * Math.max(0, tag), um = U.umgeb.value.set(.030 * h_, .040 * h_, .062 * (h_ * .8 + .2)), uu = U.umgebU.value.set(.016 * h_, .015 * h_, .018 * h_), py = (P.y || 0) + 1.1; for (let i = 0; i < NL; i++) { const d2 = (L[i].x - P.x) ** 2 + (L[i].y - py) ** 2 + (L[i].z - P.z) ** 2, c = C[i].x, e = c / (d2 + .25) * (i === U.lSchl.value ? 1.25 : 1); if (e > best) { best = e; bi = i; } const s = c / (d2 + 3) * .42; um.x += s * .55; um.y += s * .32; um.z += s * .16; uu.x += s * .7; uu.y += s * .37; uu.z += s * .15; }
      U.kHeld.value.set(P.x, P.y || 0, P.z); if (an.k.aussen) { um.multiplyScalar(U.kLampe.value * .6).addScaledVector(U.himmelF.value, .62).sub(V(.030, .040, .062)); uu.multiplyScalar(U.kLampe.value * .6).addScaledVector(U.himmelF.value, .22).sub(V(.016, .015, .018)); U.lSchl.value = bi; buehnenLicht(zeit); const D = U.mondR.value; sonne.target.position.set(P.x, .5, P.z); sonne.position.set(P.x + D.x * 34, .5 + D.y * 34, P.z + D.z * 34); sonne.intensity = 0; leib(leute); return; }
      U.lSchl.value = bi; const l = L[bi], dx = l.x - P.x, dz = l.z - P.z, dy = Math.max(.55, l.y - .85), d = Math.hypot(dx, dy, dz) || 1; sonne.target.position.set(P.x, .85, P.z); sonne.position.set(P.x + dx / d * 20, .85 + dy / d * 20, P.z + dz / d * 20); sonne.intensity = 0;
      buehnenLicht(zeit); leib(leute); }
  };
  return API;
};
