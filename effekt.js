if(window.FIGURFASSUNG!=='?v=38'&&location.search!=='?neu=38')location.replace(location.pathname+'?neu=38');
// Bild nach dem Bild: Eckenschatten, Mondstrahlen, Glühen, Tiefenunschärfe, Filmkurve, Farbe je Ort. Dazu alles, was Jakob im Kopf passiert.
// Das gezeichnete Bild trägt in Alpha 1/Entfernung (siehe material.js).
window.baueEffekt = function (THREE, ren) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); sc.add(quad); quad.frustumCulled = false;
  const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mat = (f, un) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false });
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o }), v2 = () => ({ value: new THREE.Vector2() }), tx = () => ({ value: null });
  let bild = rt({ depthBuffer: true, samples: 4 }), glattAn = true, stufe = 2;
  const a = rt(), b = rt(), a2 = rt(), b2 = rt(), un = rt(), un2 = rt(), str = rt(), str2 = rt(), eck = rt({ type: THREE.UnsignedByteType }), eck2 = rt({ type: THREE.UnsignedByteType });
  const klein = 'vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);c+=min(texture2D(t,u+o*p).rgb,vec3(8.));}c*=.25;';

  // Helle Stellen und eine verkleinerte Fassung für die Unschärfe
  const hell = mat('uniform sampler2D t;uniform vec2 p;uniform float grenze;varying vec2 u;void main(){' + klein + 'float l=mix(dot(c,vec3(.3,.55,.15))*1.25,max(c.r,max(c.g,c.b)),.35);gl_FragColor=vec4(c*smoothstep(grenze*.5,grenze*1.6,l),1.);}', { t: tx(), p: v2(), grenze: { value: .8 } });
  const kopie = mat('uniform sampler2D t;uniform vec2 p;varying vec2 u;void main(){' + klein + 'gl_FragColor=vec4(c,1.);}', { t: tx(), p: v2() });
  const blur = mat('uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec4 c=texture2D(t,u)*.227;c+=(texture2D(t,u+d*1.385)+texture2D(t,u-d*1.385))*.316;c+=(texture2D(t,u+d*3.231)+texture2D(t,u-d*3.231))*.0703;gl_FragColor=c;}', { t: tx(), d: v2() });

  // Eckenschatten aus der Entfernung
  const ecken = mat(`uniform sampler2D t;uniform vec2 tan_,p;varying vec2 u;
    float hs(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}
    vec3 ort(vec2 q){float z=1./max(texture2D(t,q).a,.0001);return vec3((q*2.-1.)*tan_*z,-z);}
    void main(){float al=texture2D(t,u).a;if(al<.012){gl_FragColor=vec4(1.);return;}
      vec3 P=ort(u),dx=ort(u+vec2(p.x,0.))-P,dx2=P-ort(u-vec2(p.x,0.)),dy=ort(u+vec2(0.,p.y))-P,dy2=P-ort(u-vec2(0.,p.y));
      if(abs(dx2.z)<abs(dx.z))dx=dx2;if(abs(dy2.z)<abs(dy.z))dy=dy2;vec3 N=normalize(cross(dx,dy));
      float R=.85,w=hs(gl_FragCoord.xy)*6.2832,s=0.;vec2 r=R/tan_/(-P.z)*.5;r=min(r,vec2(.16));
      for(int i=0;i<9;i++){float f=(float(i)+.5)/9.;float an=w+float(i)*2.3999;vec3 Q=ort(u+vec2(cos(an),sin(an))*r*f)-P;float d2=dot(Q,Q);s+=max(0.,dot(N,Q)/sqrt(d2+.0001)-.12)*smoothstep(R*R*1.6,0.,d2);}
      gl_FragColor=vec4(vec3(clamp(1.-s*.26,0.,1.)),1.);}`, { t: tx(), tan_: v2(), p: v2() });

  // Mondstrahlen: vom Mond aus durch alles, was davorsteht
  const strahl = mat(`uniform sampler2D t;uniform vec3 mond;varying vec2 u;
    float hs(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}
    void main(){vec2 d=(mond.xy-u)/22.*.92;vec2 q=u+d*hs(gl_FragCoord.xy);vec3 s=vec3(0.);float g=1.;
      for(int i=0;i<22;i++){vec4 c=texture2D(t,clamp(q,0.,1.));s+=min(c.rgb,vec3(1.6))*smoothstep(.020,.006,c.a)*g;g*=.955;q+=d;}
      float r=length((u-mond.xy)*vec2(1.,.8));gl_FragColor=vec4(s/14.*mond.z*smoothstep(1.35,.05,r),1.);}`, { t: tx(), mond: { value: new THREE.Vector3() } });

  // Dunst im Freien: Höfe um die Laternen und Mondbahnen zwischen Bäumen und Häusern, durch den Raum gerechnet (siehe kulisse.js)
  let dunstM = null; const kamP = { value: new THREE.Vector3() }, kamQ = { value: new THREE.Matrix3() };
  function dunst(U) { dunstM = mat(U.kGlsl.kopf + `uniform sampler2D t;uniform vec2 tan_,dunstK;uniform vec3 kamP;uniform mat3 kamQ;varying vec2 u;
    void main(){vec3 rd=kamQ*vec3((u*2.-1.)*tan_,-1.);float ln=length(rd),z=min(1./max(texture2D(t,u).a,.012)*ln,60.);rd/=ln;vec3 s=vec3(0.);
      for(int i=0;i<NL;i++){vec3 o=lOrt[i]-kamP;float b=dot(o,rd),h=sqrt(max(dot(o,o)-b*b,.03));s+=lFarbe[i]*lFlack[i]*(atan((z-b)/h)+atan(b/h))/h;}s*=dunstK.x*kLampe*.55;
      float w=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),L=min(z,30.),m=0.;for(int i=0;i<14;i++){float d=(float(i)+w)/14.*L;vec3 p=kamP+rd*d;if(p.y<.0)break;float n=.5+.5*sin(p.x*.7+kZeit*.13+sin(p.z*.9+kZeit*.09)*1.6)*sin(p.y*1.1-kZeit*.07+p.z*.5);m+=ortLicht(p-mondR*(p.y-1.1)/mondR.y).x*exp(-max(0.,p.y)*.20)*(.35+n)*smoothstep(.3,2.5,d);}
      float g=max(0.,dot(rd,mondR));s*=1.-exp(-z*.10);s+=mondF*m*L/14.*dunstK.y*(.16+.75*pow(g,4.))*(1.-exp(-z*.06));gl_FragColor=vec4(min(s,vec3(4.)),max(texture2D(t,u).a,.004));}`, { ...U.kUni, t: tx(), tan_: ecken.uniforms.tan_, dunstK: U.dunstK, kamP, kamQ }); }
  // Weichzeichnen, das an Kanten haltmacht: Alpha trägt 1/Entfernung
  const kante = mat('uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec4 m=texture2D(t,u);vec3 c=m.rgb*.3;float w=.3;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(t,u+d*float(i)*1.3);float g=(i==1||i==-1?.24:i==2||i==-2?.13:.06)*exp(-abs(log(q.a/m.a))*7.);c+=q.rgb*g;w+=g;}gl_FragColor=vec4(c/w,m.a);}', { t: tx(), d: v2() });
  const end = mat(`uniform sampler2D t,g,g2,un,st,ec;uniform float dunst;uniform vec2 stP;uniform float zeit,hunger,angst,schreck,belicht,saett,asp,rot,balken,sepia,bleich,doppel,negativ,adern,enge,scharf,fokus,ecke,strahlen,weiss,probe;uniform vec2 px;uniform vec3 mitte,licht;varying vec2 u;
  float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
  float ast(vec2 p,float w,float sd){p.x+=sin(p.y*5.+sd*7.)*.05+sin(p.y*13.+sd*3.)*.022+(ns(p*vec2(3.,9.)+sd)-.5)*.10;return smoothstep(w,w*.2,abs(p.x));}
  float ader(vec2 c,float v){float a=atan(c.y,c.x),r=length(c*vec2(asp>1.?1.:asp*1.3,asp>1.?1./asp*1.25:1.))*2.,z=0.;for(int i=0;i<3;i++){float n=13.+float(i)*10.,sd=float(i)*3.7,k=floor((a/6.2832+.5)*n),m=hs(vec2(k,sd));float b=((a/6.2832+.5)*n-k-.5)/n*6.2832*r,ende=1.25-v*(.55+.55*m);float d=(r-ende)/.9;if(d>0.)z=max(z,ast(vec2(b,r),(.010+.034*d)*(1.-.25*float(i)),k+sd));}return z;}
  vec3 film(vec3 x){x*=.82;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  vec3 hol(vec2 q,float ab,vec2 va){vec4 m=texture2D(t,q);vec3 k=vec3(texture2D(t,q+va*ab).r,m.g,texture2D(t,q-va*ab).b);
    if(scharf>.01){float d=1./max(m.a,.0005)/fokus;float f=max(smoothstep(1.25,2.8,d),smoothstep(.62,.30,d))*scharf;k=mix(k,texture2D(un,q).rgb,min(1.,f));}
    return k;}
  // Filmkurve und Farben der Grafikprobe (Räume mit ausgerechnetem Licht)
  vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
  vec3 probeBild(vec3 k,vec2 c){vec2 q=c*vec2(min(1.25,asp),1.);k*=1.-.85*smoothstep(.12,.95,dot(q,q)*1.6);k=aces(k*1.55);float l=dot(k,vec3(.3,.59,.11));k=mix(k,k*mix(vec3(.86,.95,1.16),vec3(1.05,1.,.93),smoothstep(.03,.42,l)),.75);k=pow(k,vec3(1./2.2));return mix(k,k*k*(3.-2.*k),.22);}
  void main(){
    vec2 c=u-.5;float r=dot(c,c),puls=.5+.5*sin(zeit*5.2);vec2 q=u;
    // Hunger und Schreck ziehen das Bild zusammen, Taumel lässt es schwimmen
    q+=c*r*(hunger*.16*(.6+.4*puls)+schreck*.25);q.x+=sin(u.y*9.+zeit*1.7)*.0035*(hunger+angst*.5+doppel*3.);q.y+=sin(u.x*7.+zeit*1.1)*.006*doppel;
    float ab=.0007+.010*hunger+.02*schreck+.006*doppel;vec2 va=c*2.;
    vec3 k=hol(q,ab,va);float al=texture2D(t,q).a;
    float ao=1.;if(ecke>.01){vec2 e=px*2.;ao=(texture2D(ec,q+e*vec2(.5,.5)).r+texture2D(ec,q+e*vec2(-.5,.5)).r+texture2D(ec,q+e*vec2(.5,-.5)).r+texture2D(ec,q-e*.5).r)*.25;ao=mix(1.,ao,ecke*smoothstep(1.6,.35,dot(k,vec3(.33))*belicht));}
    k*=mix(vec3(ao),vec3(1.),vec3(.10,.03,.0)*(1.-ao));
    if(doppel>.01){vec2 dv=vec2(sin(zeit*.9)*.035,cos(zeit*.7)*.018)*doppel;k=mix(k,texture2D(t,q+dv).rgb*vec3(1.15,.7,.7),.42*min(1.,doppel*1.5));}
    k+=texture2D(g,q).rgb*.34+texture2D(g2,q).rgb*.42;if(dunst>.5){vec2 p=q/stP-.5,b=floor(p),f=p-b;vec3 s=vec3(0.);float W=1e-6,am=max(al,.004);for(int i=0;i<4;i++){vec2 o=vec2(i==1||i==3?1.:0.,i>1?1.:0.);vec4 m=texture2D(st,(b+o+.5)*stP);float w=((o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)+.02)*(exp(-abs(log(m.a/am))*7.)+.002);s+=m.rgb*w;W+=w;}k+=s/W;}else k+=texture2D(st,q).rgb*strahlen;
    float warm=0.,l;if(probe>.5){k=probeBild(k+vec3(.55,.72,1.)*weiss*.25,c);l=dot(k,vec3(.3,.55,.15));warm=smoothstep(.04,.26,k.r-k.b)*smoothstep(.10,.30,k.r);}else{k*=belicht;k+=vec3(.55,.72,1.)*weiss*(.25+.75*smoothstep(.05,.01,al));k=film(k);k=pow(max(k,0.),vec3(1./2.2));
    // Farbe des Ortes: kalte Tiefen, eigene Lichter. Feuer und Blut behalten ihre Farbe.
    l=dot(k,vec3(.3,.55,.15));warm=smoothstep(.04,.26,k.r-k.b)*smoothstep(.10,.30,k.r);
    vec3 ton=mix(mitte,licht,smoothstep(.10,.62,l));vec3 kg=mix(vec3(l),k,saett)*mix(vec3(1.),ton,.62);kg+=mitte*.010*(1.-smoothstep(0.,.25,l));
    k=mix(kg,k*vec3(1.05,.98,.92),warm*.80);
    k=mix(k,k*k*(3.-2.*k),.16);}
    l=dot(k,vec3(.3,.55,.15));k=mix(k,vec3(l)*vec3(.94,.98,1.03),bleich*(1.-warm*.9));
    k=mix(k,vec3(l*1.45,l*.10,l*.10),clamp(rot,0.,1.)*.85);
    k=mix(k,l*vec3(1.22,.98,.66)*1.12,sepia*.92);k*=1.-sepia*smoothstep(.10,.42,r)*.7;
    float vg=smoothstep((probe>.5?1.1:.66)-.30*hunger-.14*angst-.30*enge,.06,r*(asp>1.?1.02:1.2));k*=mix(.14,1.,vg);k*=mix(vec3(1.),vec3(.62,.60,.72),enge*(1.-vg)*.8);k.r+=(1.-vg)*hunger*.20*puls;
    if(adern>.005){float ad=ader(c+vec2(ns(u*7.)-.5,ns(u*7.+9.)-.5)*.02,adern*(1.+.06*puls));k=mix(k,vec3(.05,.0,.006)+vec3(.30,.0,.02)*puls*.5,ad);}
    k+=(hs(floor(gl_FragCoord.xy)+floor(zeit*24.))-.5)*(.016+.05*angst+.09*schreck)*(1.-.6*smoothstep(.2,.8,l));
    // Der Augenblick des Schlags: alles wird Umriss vor weißem Himmel
    if(negativ>.5){float f=smoothstep(.16,.03,al);k=negativ>1.5?vec3(f):mix(vec3(.02,.03,.05),vec3(.80,.90,1.),f*.8+l*.35);}
    k*=smoothstep(.0,.002,.5-balken*.105-abs(c.y));gl_FragColor=vec4(max(k,vec3(0.)),1.);}`,
    { t: tx(), g: tx(), g2: tx(), un: tx(), st: tx(), ec: tx(), px: v2(), dunst: { value: 0 }, stP: v2(), balken: { value: 0 }, sepia: { value: 0 }, zeit: { value: 0 }, hunger: { value: 0 }, angst: { value: 0 }, schreck: { value: 0 }, belicht: { value: 1.5 }, saett: { value: 1 }, asp: { value: 1 }, rot: { value: 0 },
      bleich: { value: 0 }, doppel: { value: 0 }, negativ: { value: 0 }, adern: { value: 0 }, enge: { value: 0 }, scharf: { value: 0 }, fokus: { value: 4 }, ecke: { value: 1 }, strahlen: { value: 0 }, weiss: { value: 0 }, probe: { value: 0 }, mitte: { value: new THREE.Vector3(.8, .95, 1.1) }, licht: { value: new THREE.Vector3(1.05, 1, .92) } });
  const lauf = (m, z) => { quad.material = m; ren.setRenderTarget(z); ren.render(sc, cam); };
  const weich = (x, y, m, k0 = 1) => { for (let i = 0; i < m; i++) { const k = k0 + i; blur.uniforms.t.value = x.texture; blur.uniforms.d.value.set(k / x.width, 0); lauf(blur, y); blur.uniforms.t.value = y.texture; blur.uniforms.d.value.set(0, k / x.height); lauf(blur, x); } };
  const E = end.uniforms;
  return {
    u: E, dunst, kamera(c) { kamP.value.copy(c.position); kamQ.value.setFromMatrix4(c.matrixWorld); }, dunstAn: false, mond: strahl.uniforms.mond.value, tan: ecken.uniforms.tan_.value,
    // stufe: 2 alles, 1 ohne Eckenschatten, 0 auch ohne Strahlen und Unschärfe
    groesse(w, h, glatt, st = 2) {
      stufe = st; if (glatt !== glattAn) { bild.dispose(); bild = rt({ depthBuffer: true, samples: glatt ? 4 : 0 }); glattAn = glatt; }
      const s = (q, t) => q.setSize(Math.max(4, w >> t), Math.max(4, h >> t));
      bild.setSize(w, h); for (const q of [a, b, un, un2, str, str2]) s(q, 2); for (const q of [a2, b2]) s(q, 4); for (const q of [eck, eck2]) s(q, 1);
      for (const m of [hell, kopie]) m.uniforms.p.value.set(1 / w, 1 / h); ecken.uniforms.p.value.set(2 / w, 2 / h); E.asp.value = w / h; E.px.value.set(1 / w, 1 / h);
    },
    beginn() { ren.setRenderTarget(bild); ren.clear(); },
    ende() {
      const t = bild.texture, du = this.dunstAn && dunstM && E.probe.value; hell.uniforms.t.value = t; hell.uniforms.grenze.value = E.probe.value ? .7 : 1.05 / E.belicht.value; lauf(hell, a); weich(a, b, 1); kopie.uniforms.t.value = a.texture; kopie.uniforms.p.value.set(1.5 / a.width, 1.5 / a.height); lauf(kopie, a2); weich(a2, b2, 2);
      const s = stufe > 0 && strahl.uniforms.mond.value.z > .01; E.strahlen.value = s || du ? 1 : 0; if (du) { dunstM.uniforms.t.value = t; lauf(dunstM, str); for (const [x, y, a, b] of [[str, str2, 1, 0], [str2, str, 0, 1]]) { kante.uniforms.t.value = x.texture; kante.uniforms.d.value.set(a / x.width, b / x.height); lauf(kante, y); } E.stP.value.set(1 / str.width, 1 / str.height); } E.dunst.value = du ? 1 : 0; if (s && !du) { strahl.uniforms.t.value = t; lauf(strahl, str); weich(str, str2, 1); }
      if (E.scharf.value > .01 && stufe > 0) { kopie.uniforms.t.value = t; kopie.uniforms.p.value.set(1.5 * E.px.value.x, 1.5 * E.px.value.y); lauf(kopie, un); weich(un, un2, 2); E.un.value = un.texture; } else E.un.value = t;
      const e = stufe > 1 && !E.probe.value; E.ecke.value = e ? 1 : 0; if (e) { ecken.uniforms.t.value = t; lauf(ecken, eck); }
      E.t.value = t; E.g.value = a.texture; E.g2.value = a2.texture; E.st.value = str.texture; E.ec.value = eck.texture; lauf(end, null);
    }
  };
};
