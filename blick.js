if(window.FIGURFASSUNG!=='?v=40'&&location.search!=='?neu=40')location.replace(location.pathname+'?neu=40');
// Der Blick: Was eine Wache sieht, sieht man auch. Ein Fächer aus Licht am Boden zeigt genau, wie weit sie einen jetzt sehen kann,
// ein Auge über dem Kopf füllt sich, und jede Entdeckung nennt ihren Grund. Dazu das Ducken: leise, langsam, der Fächer wird kürzer.
// Benutzt von dornhag.js (Wachen), fahndung.js (Häscher), beute.js (Beute) und spiel.js (Nachtwächter). Merkt sich in S.bf, welcher Fehler wie oft vorkam.
window.baueBlick = function (A, G) {
  const { THREE, W, K, P, clamp, lerp, rnd, pick, wd, sag } = A, S = () => A.S, O = () => A.ort, $ = id => document.getElementById(id);
  const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), pos = (i, j) => [O().X(i), O().Zz(j)];
  let alle = new Map(), gr = null, nahT = -9; P.duck = 0; P.duckAn = false;

  // ---------- Ducken ----------
  const DORF = ['dorf', 'dornhag', 'salz', 'moorbach'], aktiv = () => A.zeit - nahT < 2.5;
  const duckOrt = () => !!S() && !S().mensch && !!S().f.ducken && O().id === 'welt' && O().aussen && A.nacht() && (aktiv() || DORF.includes(O().rid)) && !A.B?.schlacht && (O().rid !== 'dornhag' || S().dh?.st === 3);
  function ducke(an) { an = !!an && duckOrt(); if (P.duckAn === an) return; P.duckAn = an; const b = $('duck'); b.classList.toggle('an', an); b.lastChild.textContent = an ? 'Aufstehen' : 'Ducken'; K.stoff?.(P); if (an && G.leuchte === 'duck') G.leuchte = ''; if (an) S().f.duckte = 1; }
  $('duck').addEventListener('pointerdown', e => { e.preventDefault(); if (A.modus === 'spiel' && !A.sz) ducke(!P.duckAn); });
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'v' && !e.repeat && e.target.tagName !== 'INPUT' && A.modus === 'spiel' && !A.sz && S()) ducke(!P.duckAn); });
  // Wie laut geht er? 0 lautlos, 1 Gehen, 2 Rennen. Ein voll ausgezogener Daumen ist Gehen, nicht Rennen
  const laut = () => P.nebel > 0 || P.duckAn || P.v < 2.4 ? 0 : P.v > 7 ? 2 : 1;
  const imGras = () => O().raum?.m[O().J(P.z)]?.[O().I(P.x)] === '"';

  // ---------- Was jemand sieht und hört ----------
  const bl = e => e.bl ||= { v: 0, z: 'ruhig', r: 0, soll: 0, w: .8, ohr: 0, auge: 0, weg: 9, a: 0, i: 0, halt: 0, zt: 0, pf: [] };
  const reich = x => x * lerp(1, .6, P.duck);
  function wahr(e, r, w) {
    if (P.nebel > 0 || P.hoch > 1.2 || G.ich || P.hinter > 0) return 0; const d = weit(e, P); if (d > r) return 0; const q = Math.abs(wd(Math.atan2(P.x - e.x, P.z - e.z), e.ry)); if (q > (d < 1.4 && !P.duckAn ? 1.5 : w)) return 0;
    if (P.duckAn && d > 1.5 && imGras()) return 0; if (!O().freiSicht(e, P, true) || G.chemie?.verdeckt(e, P)) return 0; return clamp(1.15 - d / r, .12, 1) * (q > w * .65 ? .55 : 1);
  }
  const hoert = e => { const l = laut(), d = weit(e, P); return l === 2 && d < 6.5 ? .75 : l === 1 && d < 2.3 ? .4 : 0; };
  // Füllt das Auge. Bei 1 ist man entdeckt. Schneller als in einer Sekunde geht es nie, geduckt dauert es doppelt so lang, außerhalb des Bildes auch
  function auge(e, dt, o = {}) {
    const b = bl(e); b.t = A.zeit; b.w = o.winkel || .8; b.kegel = o.kegel !== 0; b.soll = reich(o.weit || 8.5); nahT = weit(e, P) < 26 ? A.zeit : nahT;
    const k = o.blind ? 0 : wahr(e, b.soll, b.w), h = o.blind || o.taub ? 0 : hoert(e), leicht = 1 / clamp(1 + (A.schwer().biss - 1) * .9, .7, 1.7);
    if (k || h) { b.v = Math.min(1.25, b.v + dt * Math.min(1, ((k ? .24 + k * .76 : 0) * (P.duckAn ? .5 : 1) + h) * (o.tempo || 1) * leicht) * (e.aus_ ? .5 : 1)); b.ohr += h * dt; b.auge += k * dt; b.letzt = [P.x, P.z]; b.weg = 0; if (b.v > .5 && !b.ton) { b.ton = 1; K.tick?.(); } }
    else { b.weg += dt; b.v = Math.max(0, b.v - dt * (b.z === 'jagt' ? .15 : .4)); if (b.v <= 0) b.ohr = b.auge = b.ton = 0; }
    b.k = k; return b.v;
  }

  // ---------- Der Grund ----------
  const WARUM = { rennen: ['gehört', 'Du bist gerannt.', 'Duck dich. Geduckt hört dich niemand.'], schritt: ['gehört', 'Deine Schritte waren zu laut.', 'Duck dich, wenn du von hinten kommst.'], davor: ['gesehen', 'Du standest direkt davor.', 'Komm von hinten, wenn das Licht wegzeigt.'], licht: ['gesehen', 'Du warst im Licht.', 'Warte, bis das Licht wegzeigt.'], aufrecht: ['gesehen', 'Aufrecht sieht man dich weit.', 'Duck dich. Dann wird das Licht kürzer.'] };
  function grund(e, name = e.n) {
    const b = bl(e), s = S(), k = b.ohr > b.auge ? laut() === 2 ? 'rennen' : 'schritt' : P.duckAn ? weit(e, P) < 2.6 ? 'davor' : 'licht' : weit(e, P) < 2.4 ? 'davor' : 'aufrecht', w = WARUM[k], f = s.bf ||= {}; f[k] = (f[k] || 0) + 1;
    return { k, text: `${name} hat dich ${w[0]}. ${w[1]}`, rat: f[k] > 1 && f[k] % 2 === 0 ? w[2] : '' };
  }
  function sagGrund(e, name) { const g = grund(e, name); sag(g.text, 3.2); if (g.rat) A.spaeter(3.4, () => !A.sz && !G.fest && sag(g.rat, 3.4)); return g; }

  // ---------- Eine Wache auf ihrer Runde ----------
  // o: runde [[Spalte, Zeile, Sekunden Halt, Blickwinkel]], weit, winkel, tempo, gang, entdeckt(e)
  const MURRT = ['„War da was?“', '„Hallo?“', '„Wer ist da?“'], NICHTS = ['„Nur der Wind.“', '„Niemand.“', '„Ich höre schon Dinge.“'];
  function wache(e, dt, o) {
    const b = bl(e), v = auge(e, dt, o), geh = (x, z) => { b.pf = G.leben.pfad(e.x, e.z, x, z); e.ziel = null; e.blick = null; }; e.fest = 1;
    if (v >= 1 && b.z !== 'jagt') { b.z = 'jagt'; b.pf = []; e.ziel = null; e.blick = P; K.warn?.(e); return o.entdeckt(e); }
    if (b.z === 'jagt') return; const nimm = () => { if (e.ziel || !b.pf.length) return !!e.ziel; e.ziel = b.pf.shift().slice(); e.frist = 8; return true; };
    if (b.z === 'ruhig') { e.tempo = o.gang || 1.15; if (v > .42) { b.z = 'stutzt'; b.zt = 2; e.ziel = null; b.pf = []; e.blick = { x: P.x, z: P.z }; if (weit(e, P) < 12) A.erz(`${e.n}: ${pick(MURRT)}`, 1.5); return; } if (nimm()) return; const r = o.runde[b.i % o.runde.length]; if (b.halt > 0) { b.halt -= dt; if (r[3] != null) e.blick = { x: e.x + Math.sin(r[3]) * 3, z: e.z + Math.cos(r[3]) * 3 }; if (b.halt <= 0) { b.i = (b.i + 1) % o.runde.length; const q = o.runde[b.i]; geh(...pos(q[0], q[1])); b.auf = 1; } return; } if (b.auf) { b.auf = 0; b.halt = r[2] || .4; return; } b.auf = 1; geh(...pos(r[0], r[1])); return; }
    if (b.z === 'stutzt') { if (b.k) e.blick = { x: P.x, z: P.z }; if ((b.zt -= dt) > 0) return; if (v < .2) { b.z = 'ruhig'; b.auf = 0; b.halt = 0; e.blick = null; if (weit(e, P) < 10) A.erz(`${e.n}: ${pick(NICHTS)}`, 1.4); } else suche(e, ...b.letzt, 4); return; }
    if (b.z === 'sucht') { e.tempo = b.eile ? 3 : 1.9; if (nimm()) return; if ((b.zt -= dt) > 0) { if ((b.um = (b.um || 0) - dt) < 0) { b.um = 1.1; const a = e.ry + rnd(1, 2) * (Math.random() < .5 ? 1 : -1); e.blick = { x: e.x + Math.sin(a) * 3, z: e.z + Math.cos(a) * 3 }; } return; } b.z = 'ruhig'; b.auf = 0; b.halt = 0; b.letzt = null; e.blick = null; if (weit(e, P) < 12) A.erz(`${e.n}: ${pick(NICHTS)}`, 1.4); }
  }
  function suche(e, x, z, t = 4) { const b = bl(e); b.eile = 0; b.z = 'sucht'; b.zt = t; b.v = Math.min(b.v, .3); b.letzt = [x, z]; b.pf = G.leben.pfad(e.x, e.z, x, z); b.um = 0; e.ziel = null; e.blick = null; }
  const ruhe = e => { const b = bl(e); Object.assign(b, { z: 'ruhig', v: 0, ohr: 0, auge: 0, auf: 0, halt: 0, pf: [], letzt: null }); e.ziel = null; e.blick = null; };

  // ---------- Das Licht am Boden ----------
  const N = 26, fM = mal => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.CustomBlending, blendSrc: mal ? THREE.DstColorFactor : THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { f: { value: new THREE.Color(1, .6, .24) }, a: { value: 0 }, z: { value: 0 } },
    vertexShader: 'attribute vec2 q;varying vec2 u;varying vec2 w;void main(){u=q;vec4 p=modelMatrix*vec4(position,1.);w=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec2 u,w;uniform vec3 f;uniform float a,z;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(r(i),r(i+vec2(1.,0.)),k.x),mix(r(i+vec2(0.,1.)),r(i+vec2(1.,1.)),k.x),k.y);}
      void main(){float s=smoothstep(1.,.62,abs(u.x)),k=u.y,e=smoothstep(.02,.16,k)*(.35+.65*(1.-k))*smoothstep(1.,.90,k)+.34*smoothstep(.80,.93,k)*smoothstep(1.,.95,k);float g=.78+.32*n(w*2.6+vec2(z*.4,0.))+.05*sin(z*11.);gl_FragColor=vec4(f*(s*e*g*a),1.);}` });
  function faecher(e, b, dt) {
    if (!b.m) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); g.setAttribute('q', new THREE.BufferAttribute(new Float32Array(N * 6), 2)); b.m = new THREE.Mesh(g, fM(1)); b.m2 = new THREE.Mesh(g, fM(0)); for (const m of [b.m, b.m2]) { m.material.userData.t = 1; m.frustumCulled = false; m.renderOrder = 3; O().gr.add(m); } b.l = new Float32Array(N + 1); b.lz = new Float32Array(N + 1); b.r = b.soll; b.nt = 0; }
    b.r = lerp(b.r, b.soll, Math.min(1, dt * 7)); const r = b.r, ry = e.ry;
    if ((b.nt -= dt) < 0) { b.nt = .12; for (let i = 0; i <= N; i++) { const a = ry + (i / N * 2 - 1) * b.w, sx = Math.sin(a), sz = Math.cos(a), frei = d => O().freiSicht(e, { x: e.x + sx * d, z: e.z + sz * d }, true); let q = r; if (!frei(r)) { let u = 0, o = r; for (let k = 0; k < 5; k++) { const m = (u + o) / 2; frei(m) ? u = m : o = m; } q = u; } b.lz[i] = q / r; } }
    const p = b.m.geometry.attributes.position, q = b.m.geometry.attributes.q; for (let i = 0; i <= N; i++) b.l[i] += (b.lz[i] - b.l[i]) * Math.min(1, dt * 12);
    for (let i = 0; i < N; i++) { const u0 = i / N * 2 - 1, u1 = (i + 1) / N * 2 - 1, a0 = ry + u0 * b.w, a1 = ry + u1 * b.w, l0 = b.l[i], l1 = b.l[i + 1], k = i * 3; p.setXYZ(k, 0, 0, 0); p.setXYZ(k + 1, Math.sin(a0) * r * l0, 0, Math.cos(a0) * r * l0); p.setXYZ(k + 2, Math.sin(a1) * r * l1, 0, Math.cos(a1) * r * l1); q.setXY(k, (u0 + u1) / 2, 0); q.setXY(k + 1, u0, l0); q.setXY(k + 2, u1, l1); }
    p.needsUpdate = q.needsUpdate = true; b.m.position.set(e.x, .07, e.z); b.m2.position.copy(b.m.position); const u = b.m.material.uniforms, u2 = b.m2.material.uniforms, c = b.z === 'jagt' || b.v >= 1 ? [1.5, .13, .07] : b.v > .4 || b.z === 'sucht' || b.z === 'stutzt' ? [1.35, .42, .08] : [1.0, .52, .17]; u.f.value.lerp(FARB.setRGB(...c), Math.min(1, dt * 6)); u.z.value = A.zeit % 100; b.a = lerp(b.a, b.an ? 1 : 0, Math.min(1, dt * 5)); u.a.value = b.a * 6.5; u2.f.value.copy(u.f.value); u2.z.value = u.z.value; u2.a.value = b.a * .055; b.m.visible = b.m2.visible = b.a > .01;
  }
  const FARB = new THREE.Color();

  // ---------- Das Auge über dem Kopf, am Bildrand und das Fragezeichen ----------
  const kasten = $('marks'), v3 = new THREE.Vector3();
  function zeichen(b, art) { const d = document.createElement('div'); d.className = art; if (art === 'bauge') d.innerHTML = '<svg viewBox="0 0 40 30"><path class="r"/><circle cx="20" cy="15"/><path class="z" d="M4 25l32-20"/></svg><i></i>'; else d.textContent = '?'; kasten.append(d); return d; }
  const lid = o => `M2 15Q20 ${(15 - 15 * o).toFixed(1)} 38 15Q20 ${(15 + 15 * o).toFixed(1)} 2 15Z`;
  function setze(d, x, y, z, cam) { v3.set(x, y, z).project(cam); let a = v3.x, c = v3.y; const w = innerWidth, h = innerHeight, hinten = v3.z > 1; if (hinten) { a = -Math.sign(a || 1) * 1.2; c = -.1; } const rand = Math.abs(a) > .94 || hinten; d.classList.toggle('rand', rand); d.classList.toggle('links', rand && a < 0); d.style.transform = `translate(${clamp((a * .5 + .5) * w, 26, w - 26).toFixed(1)}px,${clamp((-c * .5 + .5) * h, h * .16, rand ? h * .55 : h * .8).toFixed(1)}px)`; }
  function bild(cam) {
    const an = !!S() && A.modus === 'spiel' && !A.sz && !G.fest && !G.kam; for (const [e, b] of alle) {
      const zeig = an && b.an && (b.v > .05 || b.z === 'jagt' || b.z === 'sucht') && weit(e, P) < 30; if (zeig) { b.el ||= zeichen(b, 'bauge'); const o = b.z === 'jagt' ? 1 : b.z === 'sucht' ? Math.max(.45, b.v) : b.v, st = Math.min(8, Math.round(o * 8)), k = st + b.z; b.el.hidden = false; if (b.ek !== k) { b.ek = k; b.el.firstChild.firstChild.setAttribute('d', lid(.1 + .9 * st / 8)); b.el.firstChild.children[1].setAttribute('r', (1.5 + 5 * st / 8).toFixed(1)); b.el.className = 'bauge' + (o >= 1 ? ' voll' : o > .42 ? ' halb' : ''); const s = S(), neu = (s.bf ||= {}).auge || 0; b.el.lastChild.textContent = b.z === 'ruhig' && neu < 4 && st > 2 ? P.duckAn ? 'Weg aus dem Licht' : s.f.ducken ? 'Duck dich' : 'Man sieht dich' : ''; if (st > 2 && !b.gez) { b.gez = 1; s.bf.auge = neu + 1; } if (st < 1) b.gez = 0; } setze(b.el, e.x, 2.15 * (e.fig?.g.scale.y || 1), e.z, cam); } else if (b.el) b.el.hidden = true;
      const fr = an && b.an && b.z === 'sucht' && b.letzt; if (fr) { b.fr ||= zeichen(b, 'bfrage'); b.fr.hidden = false; setze(b.fr, b.letzt[0], 1, b.letzt[1], cam); } else if (b.fr) b.fr.hidden = true;
    }
    const k = $('duck'), z = an && duckOrt(); if (k.hidden === z) k.hidden = !z; for (const id of ['a1', 'duck', 'rat', 'hit', 'roll']) { const q = $(id), l = G.leuchte === id && !q.hidden; if (q.classList.contains('leuchte') !== l) q.classList.toggle('leuchte', l); }
  }
  function fort(b) { b.el?.remove(); b.fr?.remove(); if (b.m) { b.m.removeFromParent(); b.m2.removeFromParent(); b.m.geometry.dispose(); b.m.material.dispose(); b.m2.material.dispose(); b.m = b.m2 = null; } b.el = b.fr = null; b.ek = ''; b.a = 0; }

  // ---------- Jeder Augenblick ----------
  function schritt(dt) {
    if (O().gr !== gr) { gr = O().gr; for (const b of alle.values()) fort(b); alle.clear(); if (!duckOrt()) ducke(false); }
    if (P.duckAn && (P.roll > 0 || P.nebel > 0 || !duckOrt())) ducke(false); P.duck = lerp(P.duck, P.duckAn && !A.sz && !G.fest && !A.biss ? 1 : 0, Math.min(1, dt * 9)); if (P.duck < .004) P.duck = 0; P.fig.duck = P.duck;
    for (const l of [O().npcs, O().fe]) for (const e of l) if (e.bl && !alle.has(e)) alle.set(e, e.bl);
    for (const [e, b] of alle) { if (!O().npcs.includes(e)) { fort(b); alle.delete(e); continue; } b.an = A.zeit - (b.t ?? -9) < .3 && !e.liegt; if (b.kegel && (b.an || b.a > .01) && weit(e, P) < 34) faecher(e, b, dt); else if (b.m) b.m.visible = b.m2.visible = false; }
  }
  { const a = G.schritt; G.schritt = dt => { a(dt); if (S()) schritt(dt); }; }
  { const a = G.lade; G.lade = () => { P.duckAn = true; ducke(false); P.duckAn = false; P.duck = 0; G.leuchte = ''; a?.(); const s = S(); if (s && !s.mensch && (s.f.raban || s.q >= 10)) s.f.ducken ??= 1; }; }
  const ruhe_ = e => { const b = bl(e); b.v = 0; b.ohr = b.auge = b.ton = 0; };
  return { ruhe_, auge, wahr, wache, suche, ruhe, grund, sagGrund, ducke, laut, reich, bild, duckOrt, bl, imGras, get alle() { return alle; } };
};
