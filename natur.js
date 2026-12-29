if(window.FIGURFASSUNG!=='?v=37'&&location.search!=='?neu=37')location.replace(location.pathname+'?neu=37');
// Natur: Bäume, Wiese, Farne, Pilze, Steine und Glühwürmchen. Ersetzt die Pflanzen aus bauten.js und bepflanzt jeden Ort im Freien.
window.baueNatur = function (THREE, W, BT) {
  const { Bau, SPH, cyl, LM, laubM, laubT, rr } = W.bauzeug, U = W.U, merk = {}, fest = (n, f) => merk[n] || (merk[n] = f()), teil = g => { g.userData.teil = 1; return g; };
  const C = h => new THREE.Color(h), glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  // Sammelt Dreiecke mit eigenen weichen Normalen und Farbverläufen. Laub sieht nur so weich aus, wenn es wie eine Kugel beleuchtet wird.
  class Netz {
    constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.u = []; }
    ecke(p, n, c, art, u = -1, v = -1) { this.u.push(u, v); this.p.push(p[0], p[1], p[2]); const l = Math.hypot(...n) || 1; this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(c.r, c.g, c.b); this.a.push(art); }
    // Kegelstumpf zwischen zwei Punkten, ohne Deckel
    ast(p, q, r0, r1, seiten, c0, c1, art, knorr = 0) {
      const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), u = new THREE.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), v = d.clone().cross(u);
      const ring = (m, r, k) => Array.from({ length: seiten }, (_, i) => { const a = i / seiten * 6.2832, w = r * (1 + knorr * Math.sin(a * 3 + k)); const n = [u.x * Math.cos(a) + v.x * Math.sin(a), u.y * Math.cos(a) + v.y * Math.sin(a), u.z * Math.cos(a) + v.z * Math.sin(a)]; return [[m[0] + n[0] * w, m[1] + n[1] * w, m[2] + n[2] * w], n]; });
      const A = ring(p, r0, p[1]), B = ring(q, r1, q[1]);
      for (let i = 0; i < seiten; i++) { const j = (i + 1) % seiten; for (const [e, c] of [[A[i], c0], [A[j], c0], [B[i], c1], [A[j], c0], [B[j], c1], [B[i], c1]]) this.ecke(e[0], e[1], c, art); }
    }
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('art', new THREE.Float32BufferAttribute(this.a, 1)); if (this.laub) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); return teil(g); }
    // Blattkarte: Viereck o + a*[0..1] + b*[-1..1], Bildhälfte bi (0 Tannenzweig, .5 Blätter). f: Farbe am Ansatz und an der Spitze
    karte(o, a, b, n0, n1, f0, f1, bi, knick = 0) { this.laub = 1; const P = (s, t, k) => [o[0] + a[0] * s + b[0] * t, o[1] + a[1] * s + b[1] * t + k, o[2] + a[2] * s + b[2] * t]; const T = knick ? [0, .5, 1] : [0, 1]; for (let i = 0; i < T.length - 1; i++) { const s = T[i], e = T[i + 1], ks = knick * 4 * s * (1 - s), ke = knick * 4 * e * (1 - e), m = q => n0.map((v, j) => v + (n1[j] - v) * q), c = q => f0.clone().lerp(f1, q), E = (q, t, k) => this.ecke(P(q, t, k), m(q), c(q), 10.25, bi + .002 + q * .496, .5 + t * .5); E(s, -1, ks); E(e, -1, ke); E(e, 1, ke); E(s, -1, ks); E(e, 1, ke); E(s, 1, ks); } }
  }

  // Tanne: hängende, ausgefranste Zweigkränze. fein: für den Waldrand, grob: für die Reihen dahinter
  const tanne = (fein = true, v = 0, mehr = 0) => fest('tanne' + fein + v + mehr, () => {
    const b = new Netz(), rinde0 = C(0x1c1410), rinde1 = C(0x4a3a2c), H = 8.6, lagen = fein ? 11 : 6 + mehr, dunkel = C(0x0a1712), spitzen = [0x3f6248, 0x486a48, 0x385a4a].map(C);
    b.ast([0, -.3, 0], [.05, 3, 0], .34, .20, fein ? 9 : 5, rinde0, rinde1, 3.25, .12); b.ast([.05, 3, 0], [0, H - .2, 0], .20, .02, fein ? 6 : 3, rinde1, rinde1, 3.25);
    if (fein) for (let i = 0; i < 5; i++) { const a = i * 1.26 + v; b.ast([Math.sin(a) * .2, .35, Math.cos(a) * .2], [Math.sin(a) * .75, -.12, Math.cos(a) * .75], .13, .03, 5, rinde0, rinde0, 3.25); }
    for (let i = 0; i < lagen; i++) { const t = i / (lagen - 1), y = 1.35 + t * (H - 1.75), r = 2.45 * (1 - t) ** .9 + .32, n = fein ? Math.round(8 - t * 3) : mehr ? 6 : 5;
      for (let k = 0; k < n; k++) { const w = (k + rr(-.22, .22)) / n * 6.2832 + i * 1.9 + v, l = r * rr(.82, 1.14), fall = -l * (.34 - t * .30) * rr(.7, 1.25), sx = Math.sin(w), sz = Math.cos(w), br = l * (fein ? .48 : mehr ? .62 : .56), neig = rr(-.35, .35), f = spitzen[(i + k) % 3];
        b.karte([sx * .06, y + .16, sz * .06], [sx * l, fall, sz * l], [sz * br, neig * br, -sx * br], [sx * .5, .9, sz * .5], [sx, .55, sz], dunkel, f, 0, fein ? l * .10 : 0);
        // Darunter hängende Zweige geben Tiefe, von der Seite sieht man nicht nur Kanten
        if (k % 2) b.karte([sx * l * .18, y - .02 + fall * .1, sz * l * .18], [sx * l * .70, fall * 1.15 - .12, sz * l * .70], [sz * br * .25, br * .62, -sx * br * .25], [sx * .8, .2, sz * .8], [sx, .15, sz], dunkel, f.clone().multiplyScalar(.62), 0); } }
    b.karte([0, H - 1, 0], [0, 1.25, 0], [.2, 0, 0], [0, .5, .8], [0, 1, .3], dunkel, spitzen[0], 0); b.karte([0, H - 1, 0], [0, 1.25, 0], [0, 0, .2], [.8, .5, 0], [.3, 1, 0], dunkel, spitzen[1], 0);
    return b.geo();
  });

  // Alter Laubbaum: knorriger Stamm mit Wurzeln, Krone aus Blattballen, die unten dunkel und oben mondhell sind
  const eiche = (v = 0) => fest('eiche' + v, () => {
    const b = new Netz(), r0 = C(0x18110d), r1 = C(0x4c3c2e), knie = [rr(-.35, .35), 2.1, rr(-.35, .35)], kr = [];
    b.ast([0, -.3, 0], knie, .50, .32, 8, r0, r1, 3.25, .18);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + rr(-.2, .2), l = rr(.8, 1.35); b.ast([Math.sin(a) * .3, .45, Math.cos(a) * .3], [Math.sin(a) * l, -.12, Math.cos(a) * l], .19, .04, 4, r0, r0, 3.25); }
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + rr(-.3, .3), l = i ? rr(1.3, 2.1) : .3, q = [knie[0] + Math.sin(a) * l, 2.1 + rr(1.2, 2.3) + (i ? 0 : 1), knie[2] + Math.cos(a) * l]; b.ast(knie, q, .20, .07, 5, r1, r1, 3.25); kr.push([q, rr(1.15, 1.6)]); }
    for (const [q, r] of kr) for (let i = 0; i < 30; i++) {
      const y = 1 - 2 * (i + .5) / 30, w = i * 2.39996, s = Math.sqrt(1 - y * y), n = [Math.cos(w) * s, y, Math.sin(w) * s], k = r * rr(.55, .98), z = new THREE.Vector3(q[0] + n[0] * k, q[1] + n[1] * k * .74, q[2] + n[2] * k), g = rr(.62, .88), hell = glatt(-.6, .95, y + rr(-.2, .2)), c = C(0x0c1710).lerp(C(v % 2 ? 0x5f7040 : 0x4d774f), hell);
      const nv = new THREE.Vector3(n[0] + rr(-.6, .6), n[1] + rr(-.5, .5), n[2] + rr(-.6, .6)).normalize(), t1 = new THREE.Vector3(rr(-1, 1), rr(-1, 1), rr(-1, 1)).cross(nv).normalize(), t2 = nv.clone().cross(t1), no = [n[0], n[1] + .35, n[2]]; z.addScaledVector(t1, -g);
      b.karte(z.toArray(), t1.multiplyScalar(2 * g).toArray(), t2.multiplyScalar(g).toArray(), no, no, c.clone().multiplyScalar(.8), c, .5);
    }
    return b.geo();
  });

  // Toter Baum: gewundene Äste mit weicher Rinde
  const tot = v => fest('tot' + v, () => {
    const b = new Netz(), c0 = C(0x1d1815), c1 = C(0x6a5e52);
    const zweig = (p, a, n, l, d, e) => {
      const m = [p[0] + Math.sin(a) * Math.sin(n) * l * .5 + rr(-.08, .08), p[1] + Math.cos(n) * l * .5, p[2] + Math.cos(a) * Math.sin(n) * l * .5 + rr(-.08, .08)], a2 = a + rr(-.35, .35), n2 = n + rr(-.2, .28), q = [m[0] + Math.sin(a2) * Math.sin(n2) * l * .5, m[1] + Math.cos(n2) * l * .5, m[2] + Math.cos(a2) * Math.sin(n2) * l * .5], s = e > 3 ? 6 : e > 1 ? 4 : 3, f = C(0).copy(c0).lerp(c1, 1 - e / 6);
      if (e > 2) { b.ast(p, m, d, d * .8, s, f, f, 3.25, .12); b.ast(m, q, d * .8, d * .6, s, f, f, 3.25, .12); } else b.ast(p, q, d, d * .5, s, f, f, 3.25);
      if (!e) return; const c = e > 3 ? 2 : 2 + (rr(0, 1) < .3); for (let i = 0; i < c; i++) zweig(q, a + rr(-1.3, 1.3) + i * 2.4, Math.min(1.8, n + rr(-.25, .75)), l * rr(.64, .84), d * .58, e - 1);
    };
    zweig([0, -.3, 0], v, .06 + v * .1, 2.0, .34, 4); for (let i = 0; i < 5; i++) { const a = i * 1.26 + v; b.ast([Math.sin(a) * .2, .3, Math.cos(a) * .2], [Math.sin(a) * .95, -.12, Math.cos(a) * .95], .14, .03, 4, c0, c0, 3.25); }
    return b.geo();
  });

  // Grasbüschel: gebogene Halme, am Boden dunkel, oben hell. Die Normalen zeigen nach oben, damit die Wiese als Fläche leuchtet.
  const halm = (art = 0) => fest('halm' + art, () => {
    const b = new Netz(), n = art ? 6 : 10;
    for (let i = 0; i < n; i++) {
      const a = rr(0, 6.28), x = rr(-.34, .34), z = rr(-.34, .34), h = art ? rr(.75, 1.25) : rr(.45, 1), br = art ? .018 : .024, bi = rr(.12, .42) * h, w = rr(0, 6.28), sx = Math.cos(a) * br, sz = Math.sin(a) * br, u = C(0x16220f), m = C(art ? 0x5e5c36 : 0x47693a), o = C(art ? 0xa29a62 : [0x9dbb68, 0x8fb46a, 0xb4bd6c][i % 3]), N = [Math.cos(w) * .35, 1, Math.sin(w) * .35];
      const q = t => [x + Math.cos(w) * bi * t * t, h * t * (1 - .12 * t), z + Math.sin(w) * bi * t * t], p = q(.5), s = q(1);
      for (const [e, c] of [[[x - sx, 0, z - sz], u], [[x + sx, 0, z + sz], u], [[p[0] + sx * .8, p[1], p[2] + sz * .8], m], [[x - sx, 0, z - sz], u], [[p[0] + sx * .8, p[1], p[2] + sz * .8], m], [[p[0] - sx * .8, p[1], p[2] - sz * .8], m], [[p[0] - sx * .8, p[1], p[2] - sz * .8], m], [[p[0] + sx * .8, p[1], p[2] + sz * .8], m], [s, o]]) b.ecke(e, N, c, 9);
      if (art && i % 2) { for (const k of [-1, 1]) for (const [e, c] of [[[s[0], s[1] - .16, s[2]], m], [[s[0] + k * .03, s[1] - .05, s[2]], o], [[s[0], s[1] + .08, s[2]], o]]) b.ecke(e, N, c, 9); }
    }
    return b.geo();
  });

  // Dünnes, feuchtes Gras für die Orte mit ausgerechnetem Licht: viele schmale Halme, unten schwarz, einige trocken und umgeknickt
  const wildgras = (v = 0) => fest('wildgras' + v, () => {
    const b = new Netz(); for (let i = 0; i < 17; i++) { const a = rr(0, 6.28), q = Math.sqrt(rr(0, 1)) * .46, x = Math.cos(a) * q, z = Math.sin(a) * q, h = rr(.35, 1) * (i % 5 ? 1 : 1.25), br = rr(.007, .013), w = rr(0, 6.28), bi = rr(.10, .62) * h, sx = Math.cos(a) * br, sz = Math.sin(a) * br, u = C(0x0c0f09), m = C(i % 4 ? 0x3d4a2c : 0x5f563c), o = C(i % 4 ? [0x7d8a56, 0x6d7a4e, 0x8d8a5e][i % 3] : 0xa09068), N = [Math.cos(w) * .45, 1, Math.sin(w) * .45], P = t => [x + Math.cos(w) * bi * t * t, h * t * (1 - .28 * t * bi / h), z + Math.sin(w) * bi * t * t], p = P(.52), s = P(1);
      for (const [e, c] of [[[x - sx, -.03, z - sz], u], [[x + sx, -.03, z + sz], u], [[p[0] + sx * .8, p[1], p[2] + sz * .8], m], [[x - sx, -.03, z - sz], u], [[p[0] + sx * .8, p[1], p[2] + sz * .8], m], [[p[0] - sx * .8, p[1], p[2] - sz * .8], m], [[p[0] - sx * .8, p[1], p[2] - sz * .8], m], [[p[0] + sx * .8, p[1], p[2] + sz * .8], m], [s, o]]) b.ecke(e, N, c, 9); }
    return b.geo();
  });

  const farn = () => fest('farn', () => {
    const b = new Netz(), u = C(0x0a150d), o = C(0x4f7a44), o2 = C(0x365a35);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + rr(-.2, .2), L = rr(.75, 1.15), h = rr(.45, .75), P = t => [Math.sin(a) * L * t, h * Math.sin(t * 2.3) * 1.05 + .02, Math.cos(a) * L * t], qx = Math.cos(a), qz = -Math.sin(a);
      for (let k = 0; k < 6; k++) { const t0 = .12 + k * .148, t1 = t0 + .13, p = P(t0), q = P(t1), br = .17 * Math.sin((k + 1.2) / 7.2 * 3.1), c = u.clone().lerp(o, t1); for (const s of [-1, 1]) { const e = [(p[0] + q[0]) / 2 + qx * br * s + Math.sin(a) * .05, (p[1] + q[1]) / 2 - .04, (p[2] + q[2]) / 2 + qz * br * s + Math.cos(a) * .05]; for (const [w, f] of s > 0 ? [[p, c], [e, o2], [q, c]] : [[p, c], [q, c], [e, o2]]) b.ecke(w, [Math.sin(a) * .3, 1, Math.cos(a) * .3], f, 9.9); } } }
    return b.geo();
  });

  const stein = v => fest('stein' + v, () => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => q.toFixed(3)).join(), f = m.get(k) ?? (m.set(k, 1 + .22 * Math.sin(p.getX(i) * 3.1 + v * 2) * Math.cos(p.getZ(i) * 2.7 + v) + rr(-.07, .07)), m.get(k)); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * .68, p.getZ(i) * f); } g.computeVertexNormals(); const c = new Float32Array(p.count * 3), f = C(0x6b6d6a); for (let i = 0; i < p.count; i++) f.toArray(c, i * 3); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('art', new THREE.Float32BufferAttribute(new Float32Array(p.count).fill(1.1), 1)); g.deleteAttribute('uv'); return teil(g); });

  // Gestrüpp: Bögen aus Ranken mit Blättern. ton 0 grün, 1 trocken (brennt), 2 feucht. dorn: mannshoher Dornenwall mit roten Beeren
  const ranke = (ton, v) => fest('ranke' + ton + v, () => {
    const b = new Netz(), dorn = ton === 3, holz = C([0x2a2a1a, 0x4a3018, 0x1a3024, 0x24161c][ton]), holz2 = C([0x4a4a2c, 0x8a5c2c, 0x2c5a40, 0x52303c][ton]), bl = [[0x3c5a30, 0x587a40], [0x8a5a26, 0xc08a44], [0x22604a, 0x3f9a70], [0x2c2a22, 0x4a3a30]][ton].map(C), n = dorn ? 11 : 9, hoch = dorn ? 2.2 : .95, breit = dorn ? 1.15 : .85;
    for (let i = 0; i < n; i++) { const a = rr(0, 6.28), x0 = rr(-breit, breit) * .8, z0 = rr(-breit, breit) * .6, L = rr(.8, 1.5) * (dorn ? 1.25 : 1), h = hoch * rr(.6, 1.05), r = dorn ? rr(.045, .085) : rr(.018, .032), P = t => [x0 + Math.cos(a) * L * (t - .5) + Math.sin(t * 7 + i) * .10, Math.sin(t * 3.0 + .07) * h, z0 + Math.sin(a) * L * (t - .5) + Math.cos(t * 6 + i) * .10], m = dorn ? 8 : 6; let p = P(0);
      for (let k = 1; k <= m; k++) { const q = P(k / m); b.ast(p, q, r * (1.05 - .5 * (k - 1) / m), r * (1.05 - .5 * k / m), dorn ? 5 : 3, holz.clone().lerp(holz2, (k - 1) / m), holz.clone().lerp(holz2, k / m), 3);
        const mi = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; if (dorn) for (let d = 0; d < 2; d++) { const w = rr(0, 6.28), e = [mi[0] + Math.cos(w) * .16, mi[1] + rr(-.05, .16), mi[2] + Math.sin(w) * .16]; b.ast(mi, e, .022, .002, 3, holz2, C(0xb08a80), 8); }
        for (let d = 0; d < (dorn ? 2 : 4); d++) { const w = rr(0, 6.28), g = rr(.09, .17), u = [Math.cos(w), rr(-.1, .7), Math.sin(w)], s_ = [-Math.sin(w) * g * .42, 0, Math.cos(w) * g * .42], f = bl[0].clone().lerp(bl[1], rr(0, 1) * Math.min(1, mi[1] / hoch + .25)), t = [mi[0] + u[0] * g * 1.7, mi[1] + u[1] * g * 1.4, mi[2] + u[2] * g * 1.7], me = [mi[0] + u[0] * g * .8, mi[1] + u[1] * g * .8 + .03, mi[2] + u[2] * g * .8], N = [u[0] * .4, 1, u[2] * .4]; for (const e of [mi, [me[0] + s_[0], me[1], me[2] + s_[2]], t, mi, t, [me[0] - s_[0], me[1], me[2] - s_[2]], mi, t, [me[0] + s_[0], me[1], me[2] + s_[2]], mi, [me[0] - s_[0], me[1], me[2] - s_[2]], t]) b.ecke(e, N, f, 10); }
        p = q; } }
    if (dorn) for (let i = 0; i < 9; i++) { const q = [rr(-.9, .9), rr(.7, 1.9), rr(-.5, .5)]; b.ast(q, [q[0], q[1] - .11, q[2]], .055, .03, 5, C(0xd0203c), C(0x7a0c1c), 6); }
    return b.geo();
  });

  // Wasser: dunkel, mit Kräuseln, Mondspur und Himmel am flachen Blick
  function wasser(b, h, farbe) {
    const m = new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: .9, depthWrite: false });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { uZeit: U.uZeit, tDet: U.tDet, uMond: U.uMond }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;uniform float uZeit;uniform sampler2D tDet;uniform vec3 uMond;').replace('#include <opaque_fragment>', `vec2 q=vWP.xz;float a=texture2D(tDet,q*.09+vec2(uZeit*.010,uZeit*.006)).a,b=texture2D(tDet,q*.23+vec2(-uZeit*.017,uZeit*.012)).a,e=texture2D(tDet,q*.23+vec2(-uZeit*.017+.012,uZeit*.012)).a;vec3 n=normalize(vec3((b-e)*1.3+(a-.5)*.16,1.,(a-b)*.20));vec3 v=normalize(cameraPosition-vWP);float f=pow(1.-max(dot(n,v),0.),3.2);vec3 r=reflect(-v,n);float mo=pow(max(dot(r,vec3(.2255,.3928,-.8911)),0.),90.);
        #ifdef USE_FOG
        outgoingLight=mix(outgoingLight,fogColor*1.9,f*.85);
        #endif
        outgoingLight+=uMond*(mo*1.6+smoothstep(.60,.80,b)*.03);diffuseColor.a=mix(.86,1.,f);\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'wasser'; const g = new THREE.PlaneGeometry(b, h); g.rotateX(-Math.PI / 2); return new THREE.Mesh(g, m);
  }

  // Pilze glimmen von selbst
  const GLIMM = new THREE.MeshBasicMaterial({ vertexColors: true }); GLIMM.color.setScalar(1);
  const pilz = () => fest('pilz', () => { const b = new Bau(); for (let i = 0; i < 5; i++) { const x = rr(-.26, .26), z = rr(-.26, .26), h = rr(.10, .30), g = rr(.05, .12); b.k(6).add(cyl(.014, .024, 5), 0x4a6a62, x, h / 2, z, 0, 0, rr(-.15, .15), 1, h, 1).add(new THREE.SphereGeometry(1, 9, 4, 0, 6.3, 0, 1.6), [0x3fe0b0, 0x58d8c0, 0x86e89a][i % 3], x, h - .01, z, 0, 0, 0, g, g * .8, g); } return teil(b.geo()); });

  // Viele Gleiche, in Kacheln zerlegt: was hinter der Kamera liegt, wird nicht gezeichnet
  function kacheln(geo, l, { schatten = false, mat = LM, gr = 18, farbe, name = '' } = {}) {
    const k = new Map(), g = new THREE.Group(), o = new THREE.Object3D(), c = new THREE.Color(); for (const q of l) { const n = Math.floor(q[0] / gr) + ',' + Math.floor(q[2] / gr); (k.get(n) || (k.set(n, []), k.get(n))).push(q); }
    for (const t of k.values()) { const im = new THREE.InstancedMesh(geo, mat, t.length); t.forEach(([x, y, z, s, a = rr(0, 6.28), sy = s], i) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.scale.set(s, sy, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (farbe) { farbe(c, x, z); im.setColorAt(i, c); } }); im.name = name; im.castShadow = schatten; im.receiveShadow = true; if (mat === laubM && schatten) im.customDepthMaterial = laubT; im.computeBoundingSphere(); im.boundingSphere.radius += 3; g.add(im); }
    return g;
  }

  // Bepflanzt einen Ort. C(i,j) Kartenzeichen, X/Zz Weltorte, zufall fester Zufall je Feld
  const ART = { dorf: { dicht: 9, hoch: .55, farn: .05, pilz: 0, eiche: .30 }, friedhof: { dicht: 11, hoch: .80, farn: .12, pilz: .05, eiche: .12 }, wald: { dicht: 11, hoch: .78, farn: .55, pilz: .16, eiche: .34 }, moor: { dicht: 10, hoch: .92, farn: .10, pilz: .06, eiche: .05, schilf: 1 }, feld: { dicht: 9, hoch: .8, farn: .02, pilz: 0, eiche: .05 } };
  // Was weit weg ist, wird weggelassen oder gröber gezeichnet. l: [Gruppe, von, bis (Meter ab Kamera), Schatten bis]
  let blick = [];
  function sicht(cam) { const w_ = W.kulisse?.weit ?? 1e4; for (const [m, von, bis, sch] of blick) { const c = m.boundingSphere, o = c ? c.center : m.position, d = Math.hypot(o.x - cam.x, o.z - cam.z) - (c ? c.radius : 2); m.visible = d >= von && d < Math.min(bis, w_); if (sch) m.castShadow = d < sch; if (m.name === 'gras' && m.isInstancedMesh) { const v = m.userData.voll ||= m.count; m.count = Math.ceil(v * Math.max(.35, Math.min(1, 1.3 - d * .075))); } } }   // fernes Gras steht lichter
  const stufe = (g, von, bis, sch = 0) => { for (const m of g.children) blick.push([m, von, bis, sch]); return g; };
  function bepflanze(gr, { m, w, h, X, Zz, C: Z, Q, zufall, st, stil, weg, stamm = [], kul = false }) {
    blick = []; const A = ART[stil] || ART.dorf, wiese = [], schilf = [], farne = [], pilze = [], steine = [[], []], nah = [[], []], fern = [], laub = [[], []], tote = [[], []], rand = 4, fleck = (x, z) => .5 + .5 * Math.sin(x * .42 + 1.3) * Math.cos(z * .37 + .6) + .25 * Math.sin(x * 1.1 + z * .9);
    for (let j = -rand; j < h + rand; j++) for (let i = -rand; i < w + rand; i++) {
      const c = Z(i, j), x = X(i), z = Zz(j), innen = i >= 0 && j >= 0 && i < w && j < h, z_ = (k, b = Q) => (zufall(i, j, k) - .5) * b;
      if (c === '#') {
        const vorn = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([a, d]) => { const q = m[j + d]?.[i + a]; return q && q !== '#'; }); if (!vorn && zufall(i, j) > .6 || stamm.some(q => q[0] === i && q[1] === j)) continue;
        for (let k = 0; k < (vorn ? 2 : 1); k++) { const px = x + z_(5 + k, 1.7), pz = z + z_(8 + k, 1.7), s = .75 + zufall(i, j, 11 + k) * .7, w_ = zufall(i, j, 14 + k); if (w_ < (st.baum ? .5 : .14)) tote[k].push([px, 0, pz, s]); else if (vorn && zufall(i, j, 60 + k) < A.eiche) laub[k].push([px, -.05, pz, s * 1.0]); else (vorn ? nah[k] : fern).push([px, -.1, pz, s * (vorn ? .85 : 1.2), undefined, s * (vorn ? .92 : 1.35)]); }
        if (vorn) { for (let k = 0; k < 5; k++) wiese.push([x + z_(20 + k), 0, z + z_(30 + k), .9 + zufall(i, j, 40 + k) * .5, undefined, A.hoch * 1.7]); if (zufall(i, j, 70) < A.farn + .15) farne.push([x + z_(71), 0, z + z_(72), .8 + zufall(i, j, 73) * .7]); if (zufall(i, j, 75) < A.pilz * 2.5) pilze.push([x + z_(76), 0, z + z_(77), .9 + zufall(i, j, 78)]); if (zufall(i, j, 80) < .2) steine[zufall(i, j, 81) > .5 ? 1 : 0].push([x + z_(82), .05, z + z_(83), .3 + zufall(i, j, 84) * .7]); }
        continue;
      }
      if (!innen || weg(c)) continue;
      if ('.",tTg'.includes(c)) {
        const rand_ = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, d]) => '#HMZFtTg'.includes(Z(i + a, j + d))), f = fleck(x, z), n = Math.round(A.dicht * (rand_ ? 1.4 : .35 + f * .9));
        for (let k = 0; k < n; k++) { const px = x + z_(120 + k, Q * 1.1), pz = z + z_(150 + k, Q * 1.1); wiese.push([px, 0, pz, (kul ? 1.15 : .85) + zufall(i, j, 180 + k) * .5, undefined, A.hoch * (kul ? .72 : 1) * (rand_ ? 1.35 : .55 + .75 * f) * (.7 + zufall(i, j, 210 + k) * .7)]); }
        if (zufall(i, j, 71) < A.farn * (rand_ ? .8 : .22)) farne.push([x + z_(72), 0, z + z_(73), .6 + zufall(i, j, 74) * .6]);
        if (zufall(i, j, 75) < A.pilz * (rand_ ? 1.6 : .4)) pilze.push([x + z_(76), 0, z + z_(77), .8 + zufall(i, j, 78) * .7]);
        if (zufall(i, j, 80) < .05) steine[zufall(i, j, 81) > .5 ? 1 : 0].push([x + z_(82), .02, z + z_(83), .12 + zufall(i, j, 84) * .22]);
      }
      if (A.schilf && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, d]) => Z(i + a, j + d) === '~') && '.",'.includes(c)) for (let k = 0; k < 3; k++) schilf.push([x + z_(90 + k), 0, z + z_(94 + k), 1 + zufall(i, j, 98) * .4, undefined, 1.1 + zufall(i, j, 97 + k) * .6]);
    }
    const ton = (c, x, z) => { const f = fleck(x * .7, z * .7); c.setRGB(.62 + f * .50, .70 + f * .36, .60 + f * .22).multiplyScalar(stil === 'moor' ? .75 : .92); };
    if (kul) { const h = [0, 1].map(k => wiese.filter((q, i) => i % 7 > 1 && (Math.floor(q[0] / 9) + Math.floor(q[2] / 9) & 1) === k).sort((a, b) => (a[0] * 97.3 + a[2] * 41.7 & 255) - (b[0] * 97.3 + b[2] * 41.7 & 255))); h.forEach((l, k) => gr.add(stufe(kacheln(wildgras(k), l, { name: 'gras', gr: 9, mat: laubM }), -99, 15))); } else gr.add(kacheln(halm(), wiese, { farbe: ton, mat: laubM })); const bis = (g, w) => kul ? stufe(g, -99, w) : g; if (schilf.length) gr.add(bis(kacheln(halm(1), schilf, { mat: laubM }), 40)); if (farne.length) gr.add(bis(kacheln(farn(), farne, { mat: laubM }), 32)); if (pilze.length) gr.add(bis(kacheln(pilz(), pilze, { mat: GLIMM }), 46));
    if (kul) { // Nadelbäume in zwei Feinheiten, Schatten nur in der Nähe
      for (const k of [0, 1]) { if (steine[k].length) gr.add(stufe(kacheln(stein(k), steine[k], { name: 'stein' }), -99, 26)); if (nah[k].length) { const l = nah[k].map(q => [...q.slice(0, 4), (q[0] * 7 + q[2] * 3) % 6.28, q[5]]); gr.add(stufe(kacheln(tanne(true, k), l, { name: 'tanne', schatten: true, gr: 12, mat: laubM }), -99, 8, 6), stufe(kacheln(tanne(false, k, 3), l, { gr: 12, mat: laubM }), 8, 70)); } if (laub[k].length) gr.add(stufe(kacheln(eiche(k), laub[k], { name: 'eiche', schatten: true, gr: 16, mat: laubM }), -99, 60, 6)); if (tote[k].length) gr.add(stufe(kacheln(tot(k * 2), tote[k], { name: 'tot', schatten: true, gr: 16 }), -99, 42, 6)); }
      gr.add(stufe(kacheln(tanne(false, 0, 3), fern, { name: 'fern', gr: 26, mat: laubM }), -99, 70)); return pilze; }
    for (const k of [0, 1]) { if (steine[k].length) gr.add(kacheln(stein(k), steine[k], { name: 'stein' })); gr.add(kacheln(tanne(true, k), nah[k], { name: 'tanne', schatten: true, gr: 24, mat: laubM })); if (laub[k].length) gr.add(kacheln(eiche(k), laub[k], { name: 'eiche', schatten: true, gr: 24, mat: laubM })); if (tote[k].length) gr.add(kacheln(tot(k * 2), tote[k], { name: 'tot', schatten: true, gr: 24 })); }
    gr.add(kacheln(tanne(false), fern, { name: 'fern', gr: 30, mat: laubM }));
    return pilze;
  }

  // Glühwürmchen im Wald, Irrlichter im Moor, Staub im Lichtkegel drinnen
  const pos = []; for (let i = 0; i < 90; i++) pos.push(rr(-13, 13), rr(.3, 2.6), rr(-13, 13)); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const funken = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, o: { value: 0 }, f: { value: new THREE.Color(0xb8ff6a) }, g: { value: 1 }, st: { value: 0 } },
    vertexShader: 'uniform float t,g,st;uniform vec3 c;varying float a;void main(){vec3 p=position;float i=float(gl_VertexID);p.x+=sin(t*.35+i*1.7)*1.3+sin(t*.9+i)*.3;p.z+=cos(t*.31+i*2.3)*1.3;p.y+=sin(t*.6+i*.9)*.35+st*mod(i*.37,2.2);p.xz=mod(p.xz-c.xz+13.,26.)-13.+c.xz;vec4 v=viewMatrix*vec4(p,1.);float bl=mix(smoothstep(.15,.8,sin(t*(.7+fract(i*.37))+i*2.1)),.55+.45*sin(t*.5+i),st);a=bl*smoothstep(1.,3.,-v.z)*smoothstep(17.,9.,length(p.xz-c.xz))*step(fract(i*.618),g);gl_PointSize=(st>.5?26.:58.)*(.6+.6*fract(i*.77))/-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: 'uniform vec3 f;uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(f*(.35+2.2*smoothstep(.16,.02,d)),smoothstep(.5,.0,d)*a*o);}' }));
  funken.frustumCulled = false; W.tinte(funken); W.scene.add(funken);
  const FU = { wald: [0xb8ff6a, 1, 1], dorf: [0xe0d070, .18, .8], friedhof: [0x9fe8d0, .35, .8], moor: [0x70ffd8, .55, 1], hof: [0xff5a50, .15, .7] }, INN = { gruft: 0xa8e0d8, mine: 0xffb070, brunnen: 0x9ab8ff, altar: 0xff7060, schrein: 0xffa090, haus: 0xffd9a0, halle: 0xffc0a0, baum: 0xd8f090, wurzel: 0xffa050 };
  function bild(dt, t, stil, aussen, nacht) {
    sicht(W.cam.position); W.kulisse?.fern(W.cam.position);
    const u = funken.material.uniforms, q = aussen ? nacht ? FU[stil] : null : INN[stil] ? [INN[stil], stil === 'baum' ? 1 : .7, stil === 'baum' ? .6 : .26] : null; u.t.value = t; u.c.value.copy(W.cam.position); if (q) { u.f.value.setHex(q[0]); u.g.value = q[1]; u.st.value = aussen ? 0 : 1; } u.o.value += ((q ? q[2] : 0) - u.o.value) * Math.min(1, dt * 2); funken.visible = u.o.value > .01; fernM.color.copy(W.skyU.hor.value).lerp(W.skyU.top.value, .55).multiplyScalar(.72); GLIMM.color.setScalar(aussen && !nacht ? .5 : .95 + .15 * Math.sin(t * 1.1));
  }

  // Fenster: Bleiglas mit warmem Schein statt einer glatten Fläche
  for (const M of [BT.HELL, BT.ROT]) { M.onBeforeCompile = s => { s.uniforms.tDet = U.tDet; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;vWN=mat3(modelMatrix)*normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN;uniform sampler2D tDet;').replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 n=normalize(vWN);vec3 T=abs(n.y)>.9?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x));vec2 q=vec2(dot(vWP,T),vWP.y+dot(vWP.xz,vec2(.0)));vec2 r=vec2(q.x+q.y,q.x-q.y)*3.4;vec2 f=abs(fract(r)-.5);float blei=smoothstep(.03,.075,.5-max(f.x,f.y));float id=fract(sin(dot(floor(r),vec2(12.9,78.2)))*437.5);float w=texture2D(tDet,q*.22).a;diffuseColor.rgb*=mix(.10,1.,blei)*mix(.45,1.3,w)*(.72+.5*id);}'); }; }

  // Lichtsäule: am Rand und nach oben hin weich, damit sie wie Dunst im Licht aussieht und nicht wie ein Rohr
  function lichtsaeule(farbe, op, r0, r1, h) {
    const m = new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
    m.onBeforeCompile = s => { s.uniforms.uZeit = U.uZeit; s.uniforms.tDet = U.tDet; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;varying vec3 vSN,vSP;').replace('#include <project_vertex>', '#include <project_vertex>\nvS=uv;vSN=normalize(normalMatrix*normal);vSP=-mvPosition.xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;varying vec3 vSN,vSP;uniform float uZeit;uniform sampler2D tDet;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a*=pow(abs(dot(normalize(vSN),normalize(vSP))),2.2)*smoothstep(1.,.15,vS.y)*smoothstep(0.,.04,vS.y)*(.55+1.1*texture2D(tDet,vec2(vS.x*.6+uZeit*.01,vS.y*.5-uZeit*.02)).a);'); };
    m.customProgramCacheKey = () => 'saeule'; return new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 20, 1, true), m);
  }
  // Ferne Burg und Berge: nur Umriss im Dunst, immer etwas dunkler als der Himmel dahinter
  const fernM = new THREE.MeshBasicMaterial({ color: 0x101820, fog: false });
  // Weicher Lichtfleck am Boden
  const FLECK = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const fleck = (farbe, r, op = .6) => { const g = new THREE.PlaneGeometry(r * 2, r * 2); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: FLECK, color: farbe, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.y = .02; return m; };
  // Schmuck an den Wänden: Schutt, Wurzeln, Ketten, Farn, Pilze, Spinnweben. Nur Zierde, nichts davon hält auf.
  const netzM = new THREE.MeshBasicMaterial({ color: 0x9fb0b4, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 1.2; for (let i = 0; i <= 7; i++) { const a = i / 7 * 1.571; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); x.stroke(); } for (let r = 14; r < 126; r += 13) { x.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 1.571, b = (i + 1) / 7 * 1.571, q = r * .90; x.moveTo(Math.cos(a) * r, Math.sin(a) * r); x.quadraticCurveTo(Math.cos((a + b) / 2) * q, Math.sin((a + b) / 2) * q, Math.cos(b) * r, Math.sin(b) * r); } x.stroke(); } const t = new THREE.CanvasTexture(c); return t; })() });
  const wurzel = v => fest('wurzel' + v, () => { const b = new Netz(), c0 = C(0x1c140e), c1 = C(0x5a4632); for (let i = 0; i < 5; i++) { let p = [rr(-.8, .8), 4.5, -.05], d = rr(.05, .11), x = rr(-.12, .12); const n = 7, L = rr(2.2, 4.4); for (let k = 1; k <= n; k++) { x += rr(-.16, .16); const q = [p[0] + x * .8, 4.5 - L * k / n, .02 + .13 * Math.sin(k * 1.3 + i)]; b.ast(p, q, d, d * .86, 5, c1, c0.clone().lerp(c1, 1 - k / n * .7), 3, .1); p = q; d *= .84; if (k > 2 && rr(0, 1) < .5) b.ast(p, [p[0] + rr(-.4, .4), p[1] - rr(.1, .4), p[2] + rr(0, .2)], d * .5, .006, 3, c0, c1, 3); } } return b.geo(); });
  const kette = () => fest('kette', () => { const b = new Bau(); b.k(8); for (let i = 0; i < 16; i++) b.add(new THREE.TorusGeometry(.055, .016, 4, 8), 0x3c3632, 0, 4.5 - i * .1, .12, 0, i % 2 ? 1.57 : 0, 0, 1, 1.25, 1); b.add(new THREE.TorusGeometry(.11, .02, 5, 12, 5), 0x4a3c30, 0, 2.86, .12); return teil(b.geo()); });
  const schutt = v => fest('schutt' + v, () => { const b = new Bau(); for (let i = 0; i < 9; i++) b.k(1).add(i % 3 ? stein(i % 2) : new THREE.BoxGeometry(1.5, 1, 1), [0x6a6d6e, 0x5a5e60, 0x787a76][i % 3], rr(-.65, .65), rr(.02, .16), rr(-.05, .5), rr(-.5, .5), rr(0, 6), rr(-.5, .5), rr(.07, .24)); return teil(b.geo()); });
  const ZIER = { gruft: { schutt: .16, wurzel: .22, kette: .06, farn: .12, pilz: .10, netz: .3 }, mine: { schutt: .34, wurzel: .12, kette: .05, pilz: .05, netz: .22 }, brunnen: { schutt: .14, wurzel: .26, farn: .16, pilz: .16, netz: .1 }, altar: { schutt: .14, kette: .26, netz: .2 }, schrein: { schutt: .1, wurzel: .14, kette: .12, netz: .25 }, halle: { netz: .3 }, baum: { wurzel: .85, farn: .42, pilz: .42, schutt: .06, netz: .1 } };
  function schmuck(gr, waende, stil, zufall) {
    const Z = ZIER[stil]; if (!Z) return; const L = { schutt: [], wurzel: [], kette: [], farn: [], pilz: [] };
    waende.forEach(([x, z, ry, i, j, frei], n) => { const nx = Math.sin(ry), nz = Math.cos(ry); let k = 0; for (const a in L) { k++; if (!Z[a] || zufall(i + n % 4, j, 300 + k * 7) > Z[a]) continue; if (!frei && a !== 'wurzel' && a !== 'kette') continue; const s = (zufall(i, j, 310 + k) - .5) * 1.1, ab = a === 'wurzel' || a === 'kette' ? .05 : a === 'schutt' ? .22 : .34; L[a].push([x + nx * ab + nz * s, 0, z + nz * ab - nx * s, a === 'farn' ? .7 : a === 'pilz' ? .9 : 1, ry + (a === 'farn' ? s * 5 : 0)]); }
      if (frei && Z.netz && zufall(i, j, 390 + n % 4) < Z.netz * .5) { const m = new THREE.Mesh(NETZG, netzM); m.position.set(x + nx * .03 + nz * 1.05, 4.2, z + nz * .03 - nx * 1.05); m.rotation.y = ry; m.scale.set(-1.5, -1.5, 1); m.renderOrder = 2; gr.add(m); } });
    if (L.schutt.length) gr.add(kacheln(schutt(0), L.schutt)); if (L.wurzel.length) { gr.add(kacheln(wurzel(0), L.wurzel.filter((_, i) => i % 2))); gr.add(kacheln(wurzel(1), L.wurzel.filter((_, i) => !(i % 2)))); } if (L.kette.length) gr.add(kacheln(kette(), L.kette)); if (L.farn.length) gr.add(kacheln(farn(), L.farn)); if (L.pilz.length) gr.add(kacheln(pilz(), L.pilz, { mat: GLIMM }));
  }
  const NETZG = (() => { const g = new THREE.PlaneGeometry(1, 1); g.translate(.5, .5, 0); return teil(g); })();
  // Flamme: dreht sich zur Kamera, züngelt und reißt oben ab
  const feuerM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: U.uZeit, tDet: U.tDet },
    vertexShader: 'varying vec2 u;varying float s;void main(){u=uv;vec4 o=modelMatrix*vec4(0.,0.,0.,1.);s=o.x*.37+o.z*.61;vec2 g=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 p=o.xyz+r*position.x*g.x+vec3(0.,position.y*g.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: 'uniform float t;uniform sampler2D tDet;varying vec2 u;varying float s;void main(){vec2 q=u;float n=texture2D(tDet,vec2(q.x*.30+s,q.y*.22-t*.34)).a,n2=texture2D(tDet,vec2(q.x*.7-s,q.y*.4-t*.62)).a;q.x+=(n-.5)*.55*q.y;float b=.34*pow(1.-q.y,.55)*smoothstep(0.,.10,q.y+.04);float d=1.-smoothstep(b*.25,b,abs(q.x-.5));float k=d*smoothstep(.02,.45,1.05-q.y*1.05-(n2-.35)*.95*q.y);vec3 c=mix(vec3(1.5,.22,.02),vec3(3.2,1.5,.35),smoothstep(.25,.8,k));c=mix(c,vec3(3.8,3.,1.7),smoothstep(.75,1.,k)*(1.-q.y));gl_FragColor=vec4(c,k);}' });
  const feuerG = (() => { const g = new THREE.PlaneGeometry(1, 1.3); g.translate(0, .55, 0); return teil(g); })();
  const feuer = (gr = 1) => { const m = new THREE.Mesh(feuerG, feuerM); m.scale.setScalar(gr); m.frustumCulled = false; m.renderOrder = 4; return m; };

  BT.T.brocken = i => stein(i % 2);
  Object.assign(BT, { tanne: () => tanne(true, 0), tot, halm, eiche, farn, stein, pilz, GLIMM });
  return { fleck, schmuck, fernM, ranke, wasser, lichtsaeule, feuer, bepflanze, merke: (m, bis, sch = 0) => blick.push([m, -99, bis, sch]), bild, kacheln, Netz, eiche, farn, pilz, stein, halm };
};
