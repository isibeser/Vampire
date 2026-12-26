// Material: die eine Oberfläche, aus der alles besteht. Relief, Glanz, Moos, Nässe, Haut, Stoff und Haar entstehen hier.
// Jeder Eckpunkt trägt in "art", was er ist: 0 Stoff, 1 Stein, 2 Putz, 3 Holz, 4 Dach, 5 Erde, 6 Haut, 7 Haar, 8 Knochen und Metall, 9 Gras, 10 Laub.
// Ein Bruchteil über .2 heißt: weicht aus, wenn es zwischen Kamera und Figur steht.
window.baueMaterial = function (THREE, U, R) {
  const SC = THREE.ShaderChunk;

  // Bodennebel: dicht am Boden, dünner in der Höhe, heller Richtung Mond (fogNear = Dichte unten, fogFar = Sichtweite)
  SC.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogW;\n#endif';
  SC.fog_vertex = '#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogW=transpose(mat3(viewMatrix))*(mvPosition.xyz-viewMatrix[3].xyz);\n#endif';
  SC.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogW;uniform float fogNear;uniform float fogFar;\n#endif';
  SC.fog_fragment = `#ifdef USE_FOG
    float fD=length(vFogW-cameraPosition);
    float fF=1.-exp(-pow(fD/fogFar*1.7,1.6));
    float fL=(1.-exp(-max(0.,fD-6.)/fogNear))*exp(-max(vFogW.y,0.)*.38)*.86;
    fF=clamp(max(fF,fL),0.,1.);
    float fM=max(dot(normalize(vFogW-cameraPosition),vec3(.225,.39,-.89)),0.);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(1.+1.7*fM*fM*fM*fM),fF);
  #endif`;
  // Alpha trägt 1/Entfernung. Daraus macht effekt.js Eckenschatten, Mondstrahlen und Tiefenunschärfe.
  SC.dithering_pars_fragment = '';
  SC.dithering_fragment = '#ifdef OPAQUE\ngl_FragColor.a=gl_FragCoord.w;\n#endif';

  // Pinseltextur: weiche kurze Striche, damit Flächen gemalt wirken und nicht wie Plastik
  {
    const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) {
      const g = 60 + R() * 140 | 0, l = 14 + R() * 40, b = 3 + R() * 9, a = (R() - .5) * 1.1 + (i % 3 ? 0 : 1.3), px = R() * n, py = R() * n;
      x.fillStyle = `rgba(${g},${g},${g},${.10 + R() * .22})`;
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { if (px + ox < -60 || px + ox > n + 60 || py + oy < -60 || py + oy > n + 60) continue; x.beginPath(); x.ellipse(px + ox, py + oy, l, b, a, 0, 7); x.fill(); }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; U.tPinsel = { value: t };
  }
  Object.assign(U, {
    uFig: { value: new THREE.Color(.5, .55, .6) },   // weiches Licht nur auf Figuren
    uRand: { value: new THREE.Color(1, 1, 1) },      // Mondrand auf Figuren
    uMond: { value: new THREE.Color(.3, .4, .5) },   // Mondlicht, das durch Gras und Laub scheint
    uMoos: { value: new THREE.Color(.05, .08, .03) }, uMoosM: { value: 0 }, uDecke: { value: 99 }
  });

  const KOPF_V = (bild, tuch) => `#include <common>
    ${bild ? '#define art 6.' : 'attribute float art;'}${tuch ? 'attribute vec3 ruhe;' : ''}
    varying float vK;varying vec3 vWP,vWN;uniform float uZeit,uFrei;uniform vec3 uHeld;`;
  const LEIB_V = (lokal, tuch) => `#include <begin_vertex>
    mat4 mw=modelMatrix;
    #ifdef USE_INSTANCING
    mw=modelMatrix*instanceMatrix;
    #endif
    vK=art;vec3 pw=(mw*vec4(position,1.)).xyz;
    if(art>8.5){
      // Wind läuft in Wellen über das Land. Gras biegt sich vor der Figur weg.
      float bo=sin(uZeit*.55+pw.x*.09+pw.z*.13)*.5+.5;
      float sw=sin(uZeit*1.7+pw.x*.35+pw.z*.2)*(.4+bo)+.45*sin(uZeit*4.1+pw.x*1.3);
      transformed.x+=sw*position.y*(art>9.5?.010:.15);
      if(art<9.5){vec2 w=pw.xz-uHeld.xz;float d=length(w);float dr=smoothstep(1.15,.2,d)*position.y;transformed.xz+=w/max(d,.05)*dr*.55;transformed.y-=dr*.45;}
    }
    if(uFrei>1.5&&fract(art)>.2){vec2 hd=uHeld.xz-cameraPosition.xz,oc=mw[3].xz-cameraPosition.xz;float hl=length(hd);hd/=hl;float ht=dot(oc,hd);if(ht<hl+.3&&ht>-5.)transformed*=smoothstep(0.,.5,abs(oc.x*hd.y-oc.y*hd.x)-mix(3.4,1.5,clamp(ht/hl,0.,1.)));}
    ${tuch ? 'vWP=ruhe;vWN=normal;' : lokal ? 'vWP=position;vWN=normal;' : 'vWP=pw;vWN=normalize(mat3(mw)*normal);'}`;

  const KOPF_F = asche => `#include <common>
    ${asche ? 'uniform float uAsche;' : ''}
    varying float vK;varying vec3 vWP,vWN;
    uniform sampler2D tDet,tPinsel;uniform float uNass,uFrei,uMoosM,uDecke;uniform vec3 uHeld,uFig,uRand,uMond,uMoos;
    float gK=0.,gGlanz=0.,gHart=20.,gNass=0.,gHoehe=1.;vec3 gBeule=vec3(0.);`;

  // Farbe und Struktur je Material
  const FARBE = (lokal, bild, tuch, asche) => `#include <color_fragment>
    ${tuch ? 'if(vWP.y<.46+.10*sin(vWP.x*31.)+.05*sin(vWP.x*83.)||(vWP.y<.75&&texture2D(tDet,vWP.xy*vec2(1.6,.5)).a<.30))discard;' : ''}
    ${asche ? 'float aN=texture2D(tDet,vWP.xy*.55+vWP.z*.3).a+(1.-vWP.y*.4)*.25;float aR=aN-uAsche*1.6+.12;if(aR<0.)discard;' : ''}
    ${lokal || bild ? '' : `{vec3 hd=uHeld-cameraPosition;float hl=length(hd);hd/=hl;float ht=dot(vWP-cameraPosition,hd);float hw=.86+.14*sin(vWP.x*9.+vWP.y*7.+vWP.z*8.);
      if(uFrei>1.5&&vWP.y>.3&&length(vWP.xz-cameraPosition.xz)<2.5)discard;
      if(uFrei>.5&&vWP.y>.3&&ht<hl-.9&&(length(vWP-cameraPosition-hd*ht)<mix(.55,1.35,ht/hl)*hw))discard;}`}
    {
      vec3 n=normalize(vWN);vec3 T=abs(n.y)>.93?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x));vec3 B=cross(n,T);vec2 q=${lokal ? 'abs(n.y)>.8?vWP.xz:vec2(abs(n.z)>abs(n.x)?vWP.x:vWP.z,vWP.y)' : 'vec2(dot(vWP,T),dot(vWP,B))'};
      float k=floor(vK+.5);gK=k;
      ${bild ? 'gGlanz=.05;gHart=18.;' : `
      float sc=k==1.?.3:k==3.?.62:k==4.?.36:k==5.?.27:k==7.?1.1:.6;${lokal ? 'sc*=2.6;' : ''}
      vec4 x=texture2D(tDet,q*sc);float gross=texture2D(tDet,q*.085+.3).a;float pin=texture2D(tPinsel,q*${lokal ? '1.9' : '.42'}).r;
      vec4 wahl=k==1.?vec4(1.,0.,0.,0.):(k==3.||k==7.)?vec4(0.,1.,0.,0.):k==4.?vec4(0.,0.,1.,0.):vec4(0.,0.,0.,1.);
      float h=dot(x,wahl);gHoehe=h;
      float tief=k==1.?.34:k==3.?.42:k==4.?.34:k==5.?.55:k==7.?.42:k==6.?.94:k>8.5?1.:${lokal ? '.86' : '.74'};
      diffuseColor.rgb*=mix(tief,1.12,smoothstep(.08,.72,h));
      if(k<8.5){diffuseColor.rgb*=mix(.80,1.20,gross)*mix(k==6.?.94:.76,k==6.?1.06:1.24,pin);
        diffuseColor.rgb*=mix(vec3(.90,1.,1.13),vec3(1.09,1.,.88),clamp(pin*.8+gross*.7-.25,0.,1.));}
      else diffuseColor.rgb*=mix(.7,1.25,pin);
      if(k==2.)diffuseColor.rgb*=mix(vec3(.62,.58,.52),vec3(1.),smoothstep(.36,.50,gross+(h-.5)*.25));
      ${lokal ? `
      if(k==0.){ // Gewebe: Kette und Schuss, von Nahem sichtbar
        vec2 f=q*vec2(1150.,1050.);float w=max(fwidth(f.x),fwidth(f.y));float web=(.5+.5*sin(f.x+3.14*step(0.,sin(f.y*.5))))*(.55+.45*sin(f.y));
        diffuseColor.rgb*=mix(1.,.72+.5*web,smoothstep(2.4,.6,w));}` : `
      // Relief: Steigung der Struktur verbiegt die Fläche
      if(k<5.5&&k!=2.||k==5.){vec2 e=vec2(1.6/512.,0.);float hx=dot(texture2D(tDet,q*sc+e.xy),wahl)-h,hy=dot(texture2D(tDet,q*sc+e.yx),wahl)-h;
        gBeule=-(hx*T+hy*B)*(k==1.?2.6:k==3.?1.8:k==4.?2.2:1.5);}
      // Unten feucht und dunkel, oben Moos
      float unten=smoothstep(1.3,.0,vWP.y)*(1.-smoothstep(.5,.9,n.y));diffuseColor.rgb*=1.-unten*.38*(k<4.5?1.:0.);
      float mo=(k==1.||k==3.||k==4.||k==5.)?uMoosM*smoothstep(.42,.86,n.y*.62+(gross-.5)*1.15+(x.a-.5)*.35+unten*.42+(k==5.?-.14:0.)):0.;
      diffuseColor.rgb=mix(diffuseColor.rgb,uMoos*mix(.45,1.7,x.a)*mix(.75,1.3,pin),mo*.92);gBeule*=1.-mo*.5;`}
      // Glanz
      gGlanz=k==1.?.05:k==2.?.02:k==3.?.05:k==4.?.07:k==5.?.015:k==6.?.07:k==7.?.12:k==8.?.42:k==9.||k==10.?.05:0.;gHart=k==8.?46.:k==7.?34.:k==6.?22.:16.;gGlanz*=.35+1.1*h;
      ${lokal ? 'gNass=uNass*.35;gGlanz+=gNass*(k==0.?.05:.10);' : `
      float flach=smoothstep(.55,.95,n.y);float lache=k==5.||k==1.?smoothstep(.47,.36,gross+(h-.5)*(k==1.?.35:.12))*flach:0.;
      gNass=uNass*mix(.45,1.,max(flach,lache))*(1.-mo*.7);
      diffuseColor.rgb*=1.-gNass*.42*(k<5.5?1.:.3);diffuseColor.rgb*=1.-uNass*lache*.45;
      gGlanz+=gNass*(k<5.5?.16:.05)+uNass*lache*.30;gHart=mix(gHart,mix(60.,190.,lache),gNass);gBeule*=1.-lache*uNass*.92;`}`}
    }`;

  // Gesicht: oben blinzeln, unten sprechen (siehe gesicht.js)
  const PAAR = `vec2 gq=clamp(vMapUv,.003,.997);float gz=uZeit*.21+uWer;float gb=step(fract(gz+.35*sin(floor(gz)*7.)),.035)*step(.5,uLid);gb=max(gb,step(1.5,uLid));float gm=gq.y<.335?uRede:gb;vec4 gc=texture2D(map,vec2((gq.x+step(.5,gm))*.5,gq.y));diffuseColor*=gc;`;

  const NORMALE = lokal => lokal ? '#include <normal_fragment_maps>' : '#include <normal_fragment_maps>\nnormal=normalize(normal+mat3(viewMatrix)*gBeule);';
  const GLANZ = '#include <lights_phong_fragment>\nmaterial.specularColor=vec3(gGlanz)*mix(vec3(1.),diffuseColor.rgb*3.,gK==8.?.6:gK==7.?.7:0.);material.specularShininess=gHart;material.specularStrength=1.;';

  // Nach dem Licht: Haut lässt Rot durch, Stoff hat Flaum, Figuren bekommen den Mondrand, Laub leuchtet im Gegenlicht
  const AUS = (lokal, bild, tuch, asche) => `{
      vec3 al=max(diffuseColor.rgb,vec3(.003));vec3 vd=normalize(vViewPosition);float nv=clamp(dot(normal,vd),0.,1.);
      ${lokal || bild ? `
      outgoingLight+=al*uFig*(.55*pow(max(0.,dot(normal,normalize(vec3(-.62,.42,.66)))),1.4)+.16);
      if(gK==6.){float I=dot(outgoingLight/al,vec3(.3,.55,.15));outgoingLight+=al*vec3(.75,.16,.08)*I*exp(-I*2.6)*1.1;}
      float fr=pow(1.-nv,2.6);
      if(gK==0.)outgoingLight+=al*uRand*fr*.8;
      float oben=smoothstep(-.15,.75,normal.y*.55+normal.x*.62+.12);
      outgoingLight+=(al*.85+.035)*uRand*smoothstep(.22,.85,fr)*oben*1.7;
      ${tuch ? 'outgoingLight+=al*uRand*1.3*smoothstep(.60,.85,dot(normal,normalize(vec3(.62,.18,.72))));' : ''}` : `
      if(gK>8.5){vec3 sr=normalize(vWP-cameraPosition);float g=max(dot(sr,vec3(.225,.39,-.89)),0.);outgoingLight+=al*uMond*(g*g*2.6+.10)*mix(.55,1.35,smoothstep(0.,1.1,vWP.y));}
      #ifdef USE_FOG
      outgoingLight+=fogColor*gNass*smoothstep(60.,190.,gHart)*pow(1.-nv,3.)*1.6;
      #endif`}
    }
    #include <opaque_fragment>${asche ? '\nif(aR<.07)gl_FragColor.rgb=mix(vec3(1.9,.25,.05),gl_FragColor.rgb,smoothstep(.02,.07,aR));' : ''}`;

  // lokal: Figuren (Struktur klebt am Körper). bild: gemaltes Gesicht. tuch: wehender Umhang. asche: zerfällt.
  return function stoffM(lokal, bild, tuch, asche) {
    const paar = !!bild?.userData?.paar, m = new THREE.MeshPhongMaterial({ vertexColors: !bild, map: bild || null, shininess: 20, specular: 0x222222 });
    if (paar) { m.userData.rede = { value: 0 }; m.userData.lid = { value: 1 }; }
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, asche ? { uAsche: m.userData.asche = { value: 0 } } : null);
      if (paar) { Object.assign(s.uniforms, { uRede: m.userData.rede, uLid: m.userData.lid, uWer: { value: R() * 9 }, uZeit: U.uZeit }); s.fragmentShader = 'uniform float uRede,uLid,uWer,uZeit;\n' + s.fragmentShader.replace('#include <map_fragment>', PAAR); }
      s.vertexShader = s.vertexShader.replace('#include <common>', KOPF_V(bild, tuch)).replace('#include <begin_vertex>', LEIB_V(lokal, tuch));
      s.fragmentShader = s.fragmentShader.replace('#include <common>', KOPF_F(asche)).replace('#include <color_fragment>', FARBE(lokal, bild, tuch, asche))
        .replace('#include <normal_fragment_maps>', NORMALE(lokal)).replace('#include <lights_phong_fragment>', GLANZ).replace('#include <opaque_fragment>', AUS(lokal, bild, tuch, asche)).replace('#include <fog_fragment>', '#include <fog_fragment>' + (lokal || bild ? '' : '\ngl_FragColor.rgb*=smoothstep(uDecke,uDecke*.42,vWP.y);'));
    };
    m.customProgramCacheKey = () => 'stoff7' + lokal + !!bild + !!tuch + !!asche + paar;
    return m;
  };
};

// Himmel: gemalte Wolken mit hellem Saum am Mond, dahinter drei Bergketten im Dunst
window.himmelsBild = {
  v: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  f: `uniform vec3 top,hor;uniform sampler2D tPinsel,tDet;uniform float mondA,t,berge;varying vec3 p;
    float grat(float a,float f,float s){return texture2D(tDet,vec2(a*f+s,s*.7)).a*.62+texture2D(tDet,vec2(a*f*3.+s,s*.3+.4)).a*.26+texture2D(tDet,vec2(a*f*9.,s+.1)).a*.12;}
    void main(){
      vec3 d=normalize(p),m=vec3(.2255,.3928,-.8911);float h=clamp(d.y*1.45,0.,1.);float md=acos(clamp(dot(d,m),-1.,1.));
      vec3 c=mix(hor,top,pow(h,.55));c+=hor*(.9*exp(-md*2.6)+.55*exp(-md*7.))*mondA;
      vec2 k=d.xz/(d.y+.30);float pin=texture2D(tPinsel,k*.55+vec2(t*.002,0.)).r;
      float w=texture2D(tDet,k*.085+vec2(t*.0011,0.)).a,w2=texture2D(tDet,k*.27+w*.14+vec2(t*.0028,.2)).a,w3=texture2D(tDet,k*.8+w2*.1+vec2(t*.004,.6)).a;
      float dichte=w*.62+w2*.30+w3*.12+(pin-.5)*.10;float wolke=smoothstep(.47,.68,dichte)*smoothstep(-.02,.10,d.y);
      float saum=wolke*(1.-smoothstep(.55,.78,dichte));
      vec3 wf=mix(top*.55,hor*1.05,smoothstep(.75,.45,dichte)*.7+.15)+hor*(2.6*exp(-md*2.2)*saum+.5*exp(-md*3.)*(1.-saum))*mondA;
      c=mix(c,wf,wolke*.88);c*=.92+.16*pin;
      float a=atan(d.x,-d.z)*.1591;
      for(int i=0;i<3;i++){float fi=float(i);float y=(grat(a,1.+fi*1.0,.17+fi*.31)-.30)*(.34-.07*fi)*berge-.012*fi;y*=1.;
        float e=smoothstep(y+.004,y-.004,d.y);vec3 bf=mix(hor*(1.+.8*exp(-md*2.)*mondA),top*.35,.30+.24*fi);bf*=.86+.28*texture2D(tPinsel,vec2(a*9.,d.y*6.)).r;bf=mix(bf,hor*1.05,smoothstep(y,y-.12,d.y)*.55);c=mix(c,bf,e);}
      gl_FragColor=vec4(c,.0022);
    }`
};
