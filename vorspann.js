if(window.FIGURFASSUNG!=='?v=38'&&location.search!=='?neu=38')location.replace(location.pathname+'?neu=38');
// Der Vorspann: Regen, Nacht, ein Haus mit Licht. Wir sehen es durch die Augen dessen, der davor steht.
// Wer hier „Näher“ drückt, weiß noch nicht, für wen er geht.
window.baueVorspann = function (A, G, H) {
  const { THREE, W, K, P, denkt, spaeter } = A, { kamera, folge, geladen } = H, O = () => A.ort, V = (x, y, z) => new THREE.Vector3(x, y, z), glatt = k => (k = k < 0 ? 0 : k > 1 ? 1 : k, k * k * (3 - 2 * k)), hoch = () => innerHeight > innerWidth;
  // Haustür des Helden in Rabenfurt (Raum dorf). Das Haus liegt links davon (-x), das Küchenfenster rechts neben der Tür
  const X = -24.2, Z = 11, FZ = Z - 2.03, FY = 1.985;
  let n = null, t = 0;

  // Hinter dem Glas geht jemand vorbei. Nur ein Schatten auf der Scheibe, nie mehr als sie selbst breit ist
  function schatten() {
    const m = new THREE.ShaderMaterial({ name: 'fensterschatten', transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, uniforms: { x: { value: -1 }, d: { value: 1 }, y: { value: 0 } }, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 q;uniform float x,d,y;float el(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}float sm(float a,float b){float h=clamp(.5+.5*(b-a)/.10,0.,1.);return mix(b,a,h)-.10*h*(1.-h);}
void main(){vec2 p=vec2(q.x-x,q.y+.10-y);float k=el(p-vec2(0.,.20),vec2(.235,.30));k=min(k,el(p-vec2(d*.215,.155),vec2(.060,.045)));k=sm(k,el(p-vec2(-d*.13,.33),vec2(.20,.20)));k=sm(k,el(p-vec2(-d*.17,-.05),vec2(.15,.36)));k=sm(k,el(p-vec2(-d*.02,-.95),vec2(.56,.74)));
 float s=1.-smoothstep(-.05,.075,k);gl_FragColor=vec4(mix(vec3(1.),vec3(.13,.075,.05),s*.93),1.);}` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(.68, .68), m); q.position.set(X + .07, FY, FZ); q.rotation.y = Math.PI / 2; q.renderOrder = 2; O().gr.add(q); return n.schatten = q;
  }
  // Er selbst steht hinter der Kamera. Man sieht nur seine Hand und, wenn es blitzt, seinen Schatten auf der Wand
  function er() {
    const e = n.er = O().person('fremder', 0, n.c[0], n.c[2], { stumm: 1, fest: 1, ry: -Math.PI / 2 }); if (!e.fig.modell) { e.fig.g.visible = false; n.er = null; O().npcs.splice(O().npcs.indexOf(e), 1); e.fig.weg?.(); return; }
    W.sk.haende(e.fig, { naegel: 1, detail: .9 }); e.fig.tuchAn = false; if (e.fig.tuch) e.fig.tuch.m.visible = false; // Der Umhang wehte sonst vor die Linse
  }
  // Er geht. ueber: ein Punkt, um den der Weg sich biegt, damit die Kamera um die Hausecke des Nachbarn geht und nicht durch sie hindurch
  const fahre = (c, z, sek, ueber) => { n.von = [n.c.slice(), n.z.slice()]; n.zu = [c, z]; n.ueber = ueber; n.ft = 0; n.fs = sek; n.weg = Math.hypot(c[0] - n.c[0], c[2] - n.c[2]) + (ueber ? 1.6 : 0); n.tritt = 0; };
  function blitz() { A.blitz(.8); n.bl = 1; spaeter(.9, () => K.donner(1)); }

  function start(weiter) {
    const s = A.S; s.phase = 'nacht'; s.wetter = 'sturm'; s.nichtSpeichern = 1; O().starte('welt', 'dorf', Object.entries(window.KARTEN.welt.tueren).find(([, d]) => d.includes('heim'))[0]); A.schwarz(0); A.finsterJetzt(1); G.fest = true;
    n = { gr: O().gr, c: [X + 13, 1.86, Z - 5.2], z: [X, 2.0, Z - 1], f: 36, x: -1.7, d: 1, hinter: .42 }; P.x = n.c[0]; P.z = n.c[2]; P.py = 0; er(); schatten(); K.stille(1);
    kamera({ p: () => n.c, z: () => n.z, ich: 1, f: hoch() ? 52 : 36, atem: 0 });
    spaeter(.8, () => denkt('Regen. Rauch. Frisches Brot.', 2.6));
    spaeter(3.2, () => geladen(() => { A.finster(0); fahre([X + 12.2, 1.86, Z - 4.8], [X, 2.0, Z - 1], 5); folge([2.2, () => A.tat('Näher', naeher)]); }));
    const naeher = () => {
      fahre([X + 6.4, 1.86, Z - .5], [X, 1.95, Z - .5], 4.6, [X + 6.7, 1.86, Z - 4.8]); folge([4.7, blitz], [1.0, () => denkt('Man muss nur höflich fragen.', 2.4)], [1.4, () => A.tat('Näher', fenster)]);
    };
    const fenster = () => {
      fahre([X + 1.02, 1.90, FZ + .10], [X, 1.93, FZ + .02], 3.6); n.geht = 1;
      folge([3.4, () => { K.hauch?.({ x: X + 1, z: FZ }); hand(); }], [.4, () => { n.puls = .01; }], [1.3, () => denkt('Zwei Teller. Zwei Schatten. Ein Herzschlag.', 3)], [2.2, () => A.tat('Anklopfen', schluss)]);
    };
    const hand = () => { if (!n.er) return; const f = n.er.fig; /* So nah an der Scheibe wäre sein eigener Kopf im Bild */ f.kn[4].scale.setScalar(.001); n.hinter = -.30; n.h = { o: [X + .60, 1.30, FZ - .26], zi: [X + .200, 1.775, FZ - .20] }; f.hin = { R: { o: n.h.o, fi: [-.30, .82, .48], ha: [-1, -.30, .05], el: [.25, -.9, -.35], elle: .6 } }; n.griff = .12; n.gz = .12; };
    // Der Finger hält vor dem Glas an. Sie hat etwas gehört
    const schluss = () => {
      if (n.h) { n.h.zi = [X + .235, 1.80, FZ - .17]; n.gz = .95; } folge([.55, () => { K.stille(0); n.puls = 0; n.steht = 1; }], [1.1, () => { n.d = -n.d; }], [.8, () => denkt('Noch nicht.', 1.5)], [1.5, () => {
        A.finsterJetzt(1); K.schlag?.(); const e = n.er; if (e) { e.fig.hin = null; e.weg = 1; const i = O().npcs.indexOf(e); if (i >= 0) O().npcs.splice(i, 1); e.fig.weg?.(); } n = null; G.kam = null; G.ich = false; delete A.S.nichtSpeichern; K.stille(1); weiter(); }]);
    };
  }

  function schritt(dt, zeit) {
    if (!n) return; t = zeit; if (n.gr !== O().gr) { n = null; return; } // anderer Spielstand geladen: nicht weiter am Helden ziehen
    if (n.zu) { n.ft += dt; const k = glatt(n.ft / n.fs); for (let i = 0; i < 3; i++) { const a = n.von[0][i], b = n.zu[0][i], q = n.ueber?.[i] ?? (a + b) / 2; n.c[i] = (1 - k) * (1 - k) * a + 2 * k * (1 - k) * q + k * k * b; n.z[i] = n.von[1][i] + (n.zu[1][i] - n.von[1][i]) * k; } 
      // Man geht, man schwebt nicht: Bei jedem Schritt senkt sich der Blick ein wenig, und der Kies knirscht
      const w = n.weg * k / .74; n.c[1] += .020 * (Math.abs(Math.sin(w * Math.PI)) - .5) * Math.min(1, Math.sin(k * Math.PI) * 3); if (Math.floor(w) > n.tritt) { n.tritt = Math.floor(w); K.step(.55, 'erde', { x: n.c[0], z: n.c[2] }); } if (k >= 1) n.zu = null; }
    P.x = n.c[0]; P.z = n.c[2]; if (n.er) { /* Im Gehen wäre er selbst vor der Linse. Zu sehen ist er nur im Stehen: als Schatten im Blitz und als Hand */ n.er.fig.g.visible = !n.zu || !!n.h; n.er.x = n.c[0] + n.hinter; n.er.z = n.c[2]; n.er.ry = Math.atan2(n.z[0] - n.c[0], n.z[2] - n.c[2]); }
    if (n.h) for (let i = 0; i < 3; i++) n.h.o[i] += (n.h.zi[i] - n.h.o[i]) * Math.min(1, dt * 2.2);
    if (n.er && n.gz != null) { n.griff += (n.gz - n.griff) * Math.min(1, dt * 5); n.er.fig.haende({ griffR: n.griff }); }
    // Der Blitz kommt von hinten: ein kaltes Licht, das zweimal zuckt
    if (n.bl > 0) { n.bl -= dt * 1.5; const l = n.licht ||= O().lampe(n.c[0] + 5, 5.5, n.c[2] - 1.5, 0xc4d8ff, 0, 26); l.wichtig = 9; l.int = n.bl > 0 ? 160 * Math.max(0, Math.sin(n.bl * 9.5)) * n.bl : 0; l.aus = l.int <= .01; A.lichtNeu(); }
    // Nur ein Herz schlägt dort drin
    if (n.puls > 0 && (n.puls -= dt) <= 0) { K.heart(.55); n.puls = 1.05; }
    if (n.schatten) { const u = n.schatten.material.uniforms; if (n.geht && !n.steht) n.x = Math.min(.06, n.x + dt * .42); u.x.value = n.x; u.y.value = n.geht && n.x < .05 ? .03 * Math.abs(Math.sin(t * 4.2)) : u.y.value * .9; u.d.value += (n.d - u.d.value) * Math.min(1, dt * 3); }
  }
  return { start, schritt, get n() { return n; } };
};
