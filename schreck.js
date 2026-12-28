if(window.FIGURFASSUNG!=='?v=34'&&location.search!=='?neu=34')location.replace(location.pathname+'?neu=34');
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
  // ---------- Hände ----------
  // Die Knochen enden am Handgelenk. Finger und Daumen bewegen sich deshalb als Formen: griffR/L schließt die Hand, zeigR/L schließt alles außer dem Zeigefinger
  // Alles in der Ruhehaltung: Finger nach unten, Daumen nach vorn (+z), Handfläche zum Körper
  const FI = { zeige: [.047, .7655, .7385, .7195], mittel: [.013, .7655, .7385, .7175], ring: [-.017, .7655, .7410, .7215], klein: [-.0385, .7640, .7460, .7280] }, FN = Object.keys(FI);
  function finger(x, y, z) { if (z > .0615 && y < .845 || z > .054 && y > .772 && y < .835 && x < .165) return 'daumen'; if (y > .772) return ''; return z > .0265 ? 'zeige' : z > -.0025 ? 'mittel' : z > -.0280 ? 'ring' : 'klein'; }
  // Beugt einen Punkt der rechten Hand (x als Betrag, zum Körper hin kleiner). w: Winkel der drei Gelenke
  function beuge(p, n, w) {
    let [x, y, z] = p; if (n === 'daumen') { const k = clamp((.838 - y) / .02 + (z - .052) / .02, 0, 1), a = w[0] * k, cx = .168, cz = .046, dx = x - cx, dz = z - cz; return [cx + dx * Math.cos(a) - dz * Math.sin(a), y - .010 * k * w[0], cz + dx * Math.sin(a) + dz * Math.cos(a)]; }
    const G = FI[n], ac = [.171, .158, .146]; let pts = [[ac[0], G[1]], [ac[1], G[2]], [ac[2], G[3]]]; for (let i = 0; i < 3; i++) { const [cx, cy] = pts[i], k = glatt((cy + .004 - p[1]) / .008), a = w[i] * k; if (k <= 0) break; const c = Math.cos(a), s = Math.sin(a), rot = (X, Y) => [cx + (X - cx) * c + (Y - cy) * s, cy - (X - cx) * s + (Y - cy) * c]; [x, y] = rot(x, y); const full = (X, Y) => { const C = Math.cos(w[i]), S_ = Math.sin(w[i]); return [cx + (X - cx) * C + (Y - cy) * S_, cy - (X - cx) * S_ + (Y - cy) * C]; }; for (let j = i + 1; j < 3; j++) pts[j] = full(...pts[j]); } return [x, y, z]; }
  const FORMEN = { griff: { zeige: [.55, .75, .45], mittel: [.62, .80, .45], ring: [.68, .85, .5], klein: [.72, .85, .5], daumen: [.75] }, zeig: { zeige: [-.10, -.22, -.18], mittel: [1.05, 1.25, .7], ring: [1.15, 1.3, .7], klein: [1.2, 1.3, .7], daumen: [.55] } };
  // Ein Fingernagel: gewölbt, spitz zulaufend. fuss: Nagelbett, ri: wohin er zeigt, oben: vom Finger weg
  function nagel(fuss, ri, oben, br, l, out) { const N = 5, M_ = 9, q = V().crossVectors(oben, ri).normalize(), o0 = out.p.length / 3; for (let j = 0; j <= M_; j++) { const v = j / M_, w = br * (v < .45 ? .86 + .14 * Math.sin(v / .45 * 1.57) : Math.pow(1 - ((v - .45) / .55) ** 2.1, .75) + .02), kr = .0011 * Math.sin(v * 2.4) - .0030 * Math.max(0, v - .5) ** 2; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, h = br * .55 * (1 - u * u) * (.35 + .65 * w / br); out.p.push(fuss.x + ri.x * v * l + q.x * u * w + oben.x * (h + kr), fuss.y + ri.y * v * l + q.y * u * w + oben.y * (h + kr), fuss.z + ri.z * v * l + q.z * u * w + oben.z * (h + kr)); if (i < N && j < M_) { const a = o0 + j * (N + 1) + i; out.i.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } } } }
  let nagelM = null;
  function haende(fig, o = {}) {
    if (!fig?.modell || fig.haende) return fig; const haut = fig.modell.teile[0], g0 = haut.geometry, po = g0.attributes.position, sk = fig.m.k[7], dx = Math.abs(sk[0]) - .1768, dy = sk[1] - .855, g = g0.clone(); g.userData.teil = 0; g.morphTargetsRelative = true; const mo = g.morphAttributes.position = [...(g0.morphAttributes.position || [])], dic = { ...haut.morphTargetDictionary }, namen = [];
    const neu = {}; for (const f in FORMEN) for (const s of ['R', 'L']) { neu[f + s] = new Float32Array(po.count * 3); namen.push(f + s); }
    for (let i = 0; i < po.count; i++) { const x = po.getX(i), y = po.getY(i) - dy, z = po.getZ(i), ax = Math.abs(x) - dx; if (ax < .085 || y > .85) continue; const n = finger(ax, y, z); if (!n) continue; const s = x < 0 ? 'R' : 'L', vz_ = x < 0 ? -1 : 1; for (const f in FORMEN) { const q = beuge([ax, y, z], n, FORMEN[f][n]); neu[f + s].set([(q[0] - ax) * vz_, q[1] - y, q[2] - z], i * 3); } }
    for (const n of namen) { dic[n] = mo.length; const a = new THREE.BufferAttribute(neu[n], 3); a.name = n; mo.push(a); } haut.geometry = g; haut.morphTargetDictionary = dic; const alt = haut.morphTargetInfluences || []; haut.morphTargetInfluences = mo.map((_, i) => alt[i] || 0);
    fig.modell.uni.hHand.value = o.detail ?? 1; fig.finger = { griffR: 0, griffL: 0, zeigR: 0, zeigL: 0 }; const mit = [haut];
    if (o.naegel) { nagelM ||= kulisse.licht(new THREE.MeshStandardMaterial({ name: 'fingernagel', color: 0xffffff, roughness: .30, side: THREE.DoubleSide }), { glanz: 1.5, beide: 1, farbe: 'diffuseColor.rgb=vec3(.20,.155,.105);' });
      for (const s of ['R', 'L']) { const vz_ = s === 'R' ? -1 : 1, kn = s === 'R' ? 7 : 10, b = fig.m.k[kn], out = { p: [], i: [] }, wer = [];
        for (const n of [...FN, 'daumen']) { let tip = null; for (let i = 0; i < po.count; i++) { const x = po.getX(i), y = po.getY(i) - dy, z = po.getZ(i), ax = Math.abs(x) - dx; if (x * vz_ < 0 || ax < .085 || y > .85 || finger(ax, y, z) !== n) continue; const w = n === 'daumen' ? -ax * .8 - y * .3 + z * .3 : -y - ax * .35; if (!tip || w > tip.w) tip = { w, p: V(ax, y, z) }; }
          if (!tip) continue; const da = n === 'daumen', ri = da ? V(-.80, -.42, .42).normalize() : V(-.58, -.81, .02).normalize(), ob = da ? V(-.35, .55, .75) : V(.81, -.58, 0); ob.addScaledVector(ri, -ob.dot(ri)).normalize(); const l = (da ? .021 : n === 'klein' ? .017 : .021) * o.naegel, fu = tip.p.clone().addScaledVector(ri, -.0095).addScaledVector(ob, da ? .0040 : .0062), v0 = out.p.length / 3; if (!da) fu.z = FI[n][0]; nagel(fu, ri, ob, da ? .0062 : n === 'klein' ? .0042 : .0052, l, out); wer.push([v0, out.p.length / 3, n]); }
        const geo = new THREE.BufferGeometry(), setz = a => { const r = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { r[i] = (a[i] + dx) * vz_ - b[0]; r[i + 1] = a[i + 1] + dy - b[1]; r[i + 2] = a[i + 2] - b[2]; } return r; }, ruhe = setz(out.p); geo.setAttribute('position', new THREE.BufferAttribute(ruhe, 3)); geo.setIndex(out.i); geo.computeVertexNormals(); geo.morphTargetsRelative = true; geo.morphAttributes.position = []; const d = {};
        for (const f in FORMEN) { const a = new Float32Array(out.p.length); for (const [v0, v1, n] of wer) for (let i = v0; i < v1; i++) { const q = out.p.slice(i * 3, i * 3 + 3), e = beuge(q, n, FORMEN[f][n]); a.set([(e[0] - q[0]) * vz_, e[1] - q[1], e[2] - q[2]], i * 3); } d[f + s] = geo.morphAttributes.position.length; geo.morphAttributes.position.push(new THREE.BufferAttribute(a, 3)); }
        const m = new THREE.Mesh(geo, nagelM); m.frustumCulled = false; m.morphTargetDictionary = d; m.morphTargetInfluences = [0, 0]; m.castShadow = true; fig.kn[kn].add(m); mit.push(m); } }
    fig.haende = q => { Object.assign(fig.finger, q); for (const h of mit) for (const n in fig.finger) { const i = h.morphTargetDictionary[n]; if (i !== undefined) h.morphTargetInfluences[i] = fig.finger[n]; } }; return fig;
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
  return { ARTEN, warm, bild, zeichne, weg, grausig, miene, haende };
};
