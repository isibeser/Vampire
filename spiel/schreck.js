// Schreckgesichter: echte Figuren aus modell.js, verzerrt und auf einer eigenen schwarzen Bühne tief unter der Welt.
// W.skK[art] sagt, welche es gibt. W.sk.warm(art) bereitet eines vor, W.sk.bild(q, soft) stellt das Bild ein, W.sk.zeichne() malt es.
// W.sk.grausig(fig, o) verzerrt jede Figur: längerer Kiefer, hohle Wangen, zu viele Zähne, schwarze Augen.
window.baueSchreck = function (THREE, W) {
  const { ren, scene, skCam, kulisse } = W, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v, glatt = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), aus3 = k => 1 - (1 - clamp(k, 0, 1)) ** 3, lerp = (a, b, k) => a + (b - a) * k;
  const EBENE = 5, TIEF = -60, R = Math.random;
  const zahnM = kulisse.licht(new THREE.MeshStandardMaterial({ name: 'nadelzahn', color: 0xffffff, roughness: .22 }), { glanz: 2.2, farbe: 'diffuseColor.rgb=vec3(.52,.44,.32);' }), kegel = new THREE.ConeGeometry(1, 1, 6); kegel.translate(0, .5, 0); kegel.userData.teil = 1;

  // ---------- Verzerren ----------
  // Rechnet in Kopfmaßen wie der Haut-Shader: Augen auf 1.6335, Mund auf 1.566
  function biege(geo, mo, o) {
    const g = geo.clone(); g.userData.teil = 0; g.morphTargetsRelative = true; const p = g.attributes.position = geo.attributes.position.clone(), a = p.array, [ay, az, s] = mo.aug;
    for (let i = 0; i < a.length; i += 3) {
      const x = a[i] / s, y = (a[i + 1] - ay) / s + 1.6385, z = (a[i + 2] - az) / s + .147; if (y < 1.44) continue; let X = x, Y = y, Z = z;
      const unter = clamp((1.566 - y) / .055, 0, 1) * glatt((y - 1.45) / .05) * glatt((z + .01) / .06), wange = Math.exp(-(((Math.abs(x) - .050) / .017) ** 2) - ((y - 1.588) / .026) ** 2) * glatt((z - .03) / .05), auge = Math.exp(-(((Math.abs(x) - .0325) / .020) ** 2) - ((y - 1.640) / .015) ** 2);
      Y -= unter * .030 * o.kiefer; X *= 1 - .10 * o.schmal * glatt((1.60 - y) / .06) * glatt((y - 1.46) / .04); X -= Math.sign(x) * wange * .010 * o.hohl; Z -= wange * .010 * o.hohl;
      if (geo.attributes.zus.getY(i / 3) === 0) Z -= auge * .0045 * o.hohl; Z += Math.exp(-(((Math.abs(x) - .030) / .024) ** 2) - ((y - 1.662) / .010) ** 2) * .004 * o.hohl;
      a[i] = X * s; a[i + 1] = (Y - 1.6385) * s + ay; a[i + 2] = (Z - .147) * s + az;
    }
    p.needsUpdate = true; g.boundingSphere = null; return g;
  }
  // Nadelzähne: sie stehen, wo die echten Zähne stehen, nur länger und dichter
  function nadeln(fig, haut) {
    const g = haut.geometry, po = g.attributes.position, zu = g.attributes.zus, ki = haut.morphTargetDictionary?.kiefer, mk = ki === undefined ? null : g.morphAttributes.position[ki], ob = [], un = []; let dy = 0, dz = 0;
    for (let i = 0; i < po.count; i++) if (zu.getY(i) === 2) { const q = [po.getX(i), po.getY(i), po.getZ(i)], d = mk ? mk.getY(i) : 0; if (d < -.004) { un.push(q); dy += d; dz += mk.getZ(i); } else ob.push(q); }
    if (!ob.length || !un.length) return null; dy /= un.length; dz /= un.length; const b = fig.m.k[4], gr = new THREE.Group(), reihen = [];
    for (const [l, ab] of [[ob, 1], [un, 0]]) { const r = new THREE.Group(), n = ab ? 15 : 12, w = Math.max(...l.map(q => Math.abs(q[0]))) * .86;
      for (let i = 0; i < n; i++) { const x = lerp(-w, w, (i + .5) / n), nah = l.filter(q => Math.abs(q[0] - x) < .0045); if (!nah.length) continue; const z = Math.max(...nah.map(q => q[2])), vorn = nah.filter(q => q[2] > z - .006), y = ab ? Math.min(...vorn.map(q => q[1])) : Math.max(...vorn.map(q => q[1])), m = new THREE.Mesh(kegel, zahnM), k = Math.abs((i + .5) / n - .5) * 2, fang = ab && Math.abs(k - .30) < .09 ? 1.75 : 1;
        m.position.set(x, y + (ab ? .004 : -.004), z - .0025); m.scale.set(.0021 * (1 + .25 * (fang - 1)), (ab ? .0135 : .0105) * fang * (1 - .35 * k) * (.8 + .4 * Math.abs(Math.sin(i * 7.3))), .0024); m.rotation.set(ab ? Math.PI - .12 : .10, 0, (ab ? -1 : 1) * x * 5 + Math.sin(i * 12.9) * .10); m.frustumCulled = false; r.add(m); }
      gr.add(r); reihen.push(r); }
    gr.position.set(-b[0], -b[1], -b[2]); fig.kn[4].add(gr); return auf => { gr.visible = auf > .12; reihen[1].position.set(0, dy * auf, dz * auf); const k = clamp(auf * 2.2, .2, 1); for (const r of reihen) for (const m of r.children) m.scale.y = (m.userData.l ||= m.scale.y) * k; };
  }
  function grausig(fig, o = {}) {
    if (!fig?.modell || fig.grausig) return fig; const mo = W.modelle.netze[fig.look.netz], u = fig.modell.uni; o = { kiefer: 1, schmal: 1, hohl: 1, zaehne: 1, satt: .10, ton: [1.16, 1.17, 1.22], ring: 1.5, schwarz: 1, ...o };
    let haut = null; for (const h of fig.modell.teile) { if (!h.morphTargetDictionary || h.morphTargetDictionary.kiefer === undefined) continue; h.geometry = biege(h.geometry, mo, o); haut ||= h; }
    if (u.hSatt) { u.hSatt.value = o.satt; u.hTon.value.set(...o.ton); u.hRing.value = o.ring; u.hSchwarz.value = o.schwarz; if (o.hautart) u.hArt.value.set(...o.hautart); if (o.licht) u.hLicht.value.set(...o.licht); if (o.glut != null) u.glut.value = o.glut; }
    const z = o.zaehne && haut ? nadeln(fig, haut) : null; fig.maul = z; z?.(0); fig.grausig = o; return fig;
  }
  // Mimik sofort setzen, ohne das weiche Nachziehen aus modell.js
  function miene(fig, f) { const q = fig.modell; if (!q) return; Object.assign(q.form, f); for (const n in f) { q['_' + (n === 'lider' ? 'blinzeln' : n)] = f[n]; for (const h of q.teile) { const i = h.morphTargetDictionary?.[n === 'lider' ? 'blinzeln' : n]; if (i !== undefined) h.morphTargetInfluences[i] = f[n]; } } if (f.kiefer != null) fig.maul?.(f.kiefer); }

  // ---------- Die fünf Gesichter ----------
  const ARTEN = {
    fremder: { typ: 'fremder', o: { licht: [.07, .006, .003] }, ruhe: { laecheln: 1.5 }, schrei: { kiefer: 1.9, zorn: 1.2, laecheln: .7, schreck: .2 } },
    mira: { typ: 'frauleer', o: { hautart: [.25, 0, 1, 0], ton: [1.10, 1.08, 1.06], satt: .22, hohl: .8 }, ruhe: { laecheln: .8 }, schrei: { kiefer: 1.8, schreck: 1, zorn: .4 } },
    bleich: { typ: 'bleiche', o: { hautart: [.35, 0, 1, 0], hohl: 1.3 }, ruhe: { schreck: .5 }, schrei: { kiefer: 2.0, schreck: 1.1, zorn: .5 } },
    stein: { typ: 'puppe', o: { hautart: [0, 1, .6, 0], ton: [.86, .90, .88], satt: .03, zaehne: 0, licht: [.008, .010, .010] }, ruhe: {}, schrei: { kiefer: 1.7, schreck: 1, zorn: .8 } },
    tot: { typ: 'ghul', o: { hautart: [1, 0, 0, .8], ton: [.78, .80, .62], satt: .25, licht: [.10, .08, .03], hohl: 1.4 }, ruhe: {}, schrei: { kiefer: 1.9, zorn: 1.2 } }
  };
  const da = {}, F = V(), z_ = V(), warmT = new THREE.WebGLRenderTarget(16, 16);
  function holeKopf(art) {
    const A = ARTEN[art]; if (da[art]) { if (da[art].fig.modell) return da[art]; da[art].fig.weg(); }
    const fig = W.neu(A.typ), k = da[art] = { fig, art }; fig.tuchAn = false; if (fig.tuch) fig.tuch.m.visible = false; fig.g.position.set(0, TIEF, 0); grausig(fig, A.o); fig.g.traverse(o => o.layers.set(EBENE)); fig.g.visible = false; for (let i = 0; i < 4; i++) fig.anim(.1, 0, i); return k;
  }
  function warm(art = 'fremder') { if (!W.modelle.netze.fremder) return; const alt = da[art]; if (alt?.warm && alt.fig.modell) return; const k = holeKopf(art); k.warm = 1; const q = { t: .3, art, von: 1, roll: 0 }; if (!bild(q, false)) return; const rt = ren.getRenderTarget(); ren.setRenderTarget(warmT); zeichne(); ren.setRenderTarget(rt); k.fig.g.visible = false; }

  // ---------- Ablauf ----------
  // Schwarz, dann ist es da, zu nah, es zuckt, das Maul geht zu weit auf, und es springt durch das Bild
  let lampe = V(), lampeF = V(), rand = V(), randF = V();
  function bild(q, soft) {
    const k = holeKopf(q.art), A = ARTEN[q.art], f = k.fig, t = q.t; for (const a in da) da[a].fig.g.visible = da[a] === k;
    const D = soft ? 1 : .82; q.leer = soft ? t > D : t < .055 || t > D; if (q.leer) return false;
    let d, dreh = 0, nick = 0, roll = q.roll || 0, x = 0, y = 0, auf, hell;
    if (soft) { const a = glatt(t / .4) * glatt((D - t) / .3); d = 1.05 - .1 * t; auf = .35 * a; hell = .30 * a; dreh = .12 * (q.von || 1); }
    else { const s = Math.floor(t / .047); if (q.s !== s) { q.s = s; q.z = [R() - .5, R() - .5, R() - .5, R() - .5, R()]; } const z = q.z, wild = clamp((t - .14) / .1, 0, 1), sprung = clamp((t - .66) / .16, 0, 1);
      d = lerp(1.05, .40, aus3((t - .055) / .17)) - .05 * clamp((t - .2) / .4, 0, 1) - .24 * sprung * sprung; auf = aus3((t - .09) / .2) * (1 + .12 * Math.sin(t * 63)); dreh = z[0] * .55 * wild; nick = (z[1] * .4 - .12) * wild; roll += z[2] * .42 * wild + .16 * (q.von || 1); x = z[3] * .05 * wild; y = z[1] * .03 * wild; hell = (z[4] < .16 ? .10 : .30 + .28 * z[4]) * (1 + .5 * sprung); }
    const S = A.schrei, Q = A.ruhe, mi = {}; for (const n of ['kiefer', 'laecheln', 'zorn', 'schreck', 'lider']) mi[n] = lerp(Q[n] || 0, S[n] || 0, auf); f.anim(0, 0, 1); miene(f, mi); f.kn[4].rotation.x += nick; f.kn[4].rotation.y += dreh; f.g.updateMatrixWorld(true);
    F.setFromMatrixPosition(f.kn[4].matrixWorld); F.y += .055 - .035 * auf; F.z += .06; skCam.position.set(F.x + x + .05 * (q.von || 1), F.y + y - .02, F.z + d); z_.set(F.x + x, F.y + y, F.z); skCam.lookAt(z_); skCam.rotateZ(roll); skCam.updateMatrixWorld(true);
    const s = q.z && q.z[4] > .78 ? -1 : 1; lampe.set(F.x + .16 * s * (q.von || 1), F.y - .34, F.z + .40); lampeF.set(1, .80, .60).multiplyScalar(hell); rand.set(F.x - .5 * s * (q.von || 1), F.y + .30, F.z - .22); randF.set(.32, .42, .60).multiplyScalar(hell * .9); return true;
  }
  function zeichne() {
    const U = kulisse.U, G = W.U, n = U.lOrt.value.length, alt = { o: U.lOrt.value.map(v => v.clone()), f: U.lFarbe.value.map(v => v.clone()), l: [...U.lFlack.value], d: [...U.lDyn.value], s: U.lSchl.value, an: U.kAn.value, au: U.kAus.value, m: U.mondF.value.clone(), u: U.umgeb.value.clone(), v: U.umgebU.value.clone(), F: G.uFig.value.clone(), R: G.uRand.value.clone(), N: G.uNass.value, e: scene.environmentIntensity, h: scene.background, sm: ren.shadowMap.autoUpdate, p: U.kPuls.value };
    for (let i = 0; i < n; i++) { U.lFarbe.value[i].set(0, 0, 0); U.lOrt.value[i].set(0, -999, 0); U.lFlack.value[i] = 1; U.lDyn.value[i] = 1; }
    U.lOrt.value[0].copy(lampe); U.lFarbe.value[0].copy(lampeF); U.lOrt.value[1].copy(rand); U.lFarbe.value[1].copy(randF); U.lSchl.value = 1; U.kPuls.value = 1; U.kAn.value = 1; U.kAus.value = 0; U.mondF.value.set(0, 0, 0); U.umgeb.value.setScalar(.003); U.umgebU.value.setScalar(.003); G.uFig.value.setRGB(0, 0, 0); G.uRand.value.setRGB(.02, .025, .035); scene.environmentIntensity = .05; scene.background = null; ren.shadowMap.autoUpdate = false;
    scene.traverse(o => { if (o.isLight) o.layers.enable(EBENE); }); skCam.layers.set(EBENE); const c = new THREE.Color(), ca = ren.getClearAlpha(); ren.getClearColor(c); ren.setClearColor(0x000000, 0); ren.clear(true, true, true); const ac = ren.autoClear; ren.autoClear = false; ren.render(scene, skCam); ren.autoClear = ac; ren.setClearColor(c, ca);
    alt.o.forEach((v, i) => U.lOrt.value[i].copy(v)); alt.f.forEach((v, i) => U.lFarbe.value[i].copy(v)); alt.l.forEach((v, i) => U.lFlack.value[i] = v); alt.d.forEach((v, i) => U.lDyn.value[i] = v); U.lSchl.value = alt.s; U.kPuls.value = alt.p; U.kAn.value = alt.an; U.kAus.value = alt.au; U.mondF.value.copy(alt.m); U.umgeb.value.copy(alt.u); U.umgebU.value.copy(alt.v); G.uFig.value.copy(alt.F); G.uRand.value.copy(alt.R); G.uNass.value = alt.N; scene.environmentIntensity = alt.e; scene.background = alt.h; ren.shadowMap.autoUpdate = alt.sm;
  }
  const weg = () => { for (const a in da) da[a].fig.g.visible = false; };
  return { ARTEN, warm, bild, zeichne, weg, grausig, miene };
};
