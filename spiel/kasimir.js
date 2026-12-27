// Kasimir: ein Schädel in einer geschmiedeten Laterne. Die Knochenform entsteht aus wenigen weich verschmolzenen Körpern,
// aus denen Augen, Nase und Schläfen herausgeschnitten sind. Der Kiefer ist ein eigenes Teil und klappt beim Reden.
// Gibt eine Gruppe zurück: userData.kf (Kiefer), userData.s (Schein in der Laterne), userData.augen (zwei Lichter).
window.baueKasimir = function (THREE, W) {
  const { Bau, FM } = W.bauzeug, M = .107, V = (...a) => new THREE.Vector3(...a);   // M: eine Einheit der Form in Metern
  // ---------- Bausteine der Form ----------
  const ell = (p, c, r) => { const x = p.x - c[0], y = p.y - c[1], z = p.z - c[2], a = Math.hypot(x / r[0], y / r[1], z / r[2]), b = Math.hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2); return b < 1e-6 ? -Math.min(...r) : a * (a - 1) / b; };
  const stab = (p, a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], x = p.x - a[0], y = p.y - a[1], z = p.z - a[2], t = Math.max(0, Math.min(1, (x * dx + y * dy + z * dz) / (dx * dx + dy * dy + dz * dz))); return Math.hypot(x - dx * t, y - dy * t, z - dz * t) - r; };
  const und = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; }, ohne = (a, b, k) => -und(-a, b, k), Q = V();
  // Der Schädel ist links und rechts gleich, darum rechnet er mit dem Betrag von x
  const schaedel = p => {
    Q.set(Math.abs(p.x), p.y, p.z); let d = ell(Q, [0, .46, -.28], [.89, .93, 1.18]);
    d = und(d, ell(Q, [0, .34, .36], [.76, .74, .62]), .3); d = ohne(d, ell(Q, [1.06, .14, .44], [.34, .44, .44]), .24);
    d = und(d, ell(Q, [0, -.42, .50], [.50, .52, .46]), .22); d = und(d, ell(Q, [.58, -.24, .62], [.23, .16, .24]), .16);
    d = und(d, stab(Q, [.68, -.22, .50], [.79, -.15, -.10], .058), .12); d = und(d, stab(Q, [.12, .25, .93], [.62, .28, .68], .10), .14);
    d = und(d, stab(Q, [0, .16, .92], [0, -.10, 1.03], .075), .12); d = und(d, ell(Q, [0, -.72, .56], [.46, .20, .44]), .12);
    d = ohne(d, ell(Q, [.385, -.015, .96], [.285, .255, .52]), .05); d = ohne(d, ell(Q, [.075, -.36, 1.02], [.095, .15, .30]), .05); return ohne(d, ell(Q, [0, -.20, 1.02], [.065, .16, .22]), .05);
  };
  const kiefer = p => { Q.set(Math.abs(p.x), p.y, p.z); let d = ell(Q, [0, -.02, .72], [.30, .15, .24]); d = und(d, stab(Q, [.10, -.03, .84], [.44, .03, .42], .125), .12); d = und(d, stab(Q, [.44, .03, .42], [.62, .16, -.02], .10), .10); d = und(d, stab(Q, [.62, .16, -.02], [.68, .62, -.08], .085), .12); return ohne(d, ell(Q, [0, .06, .32], [.30, .40, .40]), .06); };
  // ---------- Hülle: von außen nach innen tasten, bis Knochen kommt ----------
  function huelle(f, ringe, seiten, ab, farbe, mitte = [0, 0, 0], weg = 0) {
    const n = (ringe + 1) * (seiten + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), art = new Float32Array(n).fill(6), idx = [], p = V(), r = V(), g = V(), c = new THREE.Color(), e = .012;
    for (let i = 0, k = 0; i <= ringe; i++) { const th = Math.PI * Math.pow(i / ringe, 1.3); for (let j = 0; j <= seiten; j++, k++) {
      const ph = j / seiten * Math.PI * 2; r.set(Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)); let t = ab, d = 0; for (let s = 0; s < 60; s++) { p.copy(r).multiplyScalar(t); p.x += mitte[0]; p.y += mitte[1]; p.z += mitte[2]; d = f(p); if (d < .002 || t < .02) break; t -= Math.max(.0015, d * .55); } t = Math.max(t, .01);
      const q = (x, y, z) => f(g.set(p.x + x, p.y + y, p.z + z)); let nx = q(e, 0, 0) - q(-e, 0, 0), ny = q(0, e, 0) - q(0, -e, 0), nz = q(0, 0, e) - q(0, 0, -e), l = Math.hypot(nx, ny, nz) || 1; nx += r.x * l * .12; ny += r.y * l * .12; nz += r.z * l * .12; l = Math.hypot(nx, ny, nz) || 1; pos.set([p.x * M, p.y * M, p.z * M], k * 3); nor.set([nx / l, ny / l, nz / l], k * 3);
      // Wo der Knochen sich selbst verdeckt, sitzt der Dreck von zweihundert Jahren
      let ao = 0; for (const [h, w] of [[.05, .9], [.12, .8], [.25, .55], [.45, .35]]) ao += w * Math.max(0, h - q(nx / l * h, ny / l * h, nz / l * h)) / h; const hell = Math.max(.035, 1 - ao * .74), fleck = .88 + .12 * Math.sin(p.x * 5 + 3 * Math.sin(p.y * 4)) * Math.sin(p.z * 6 + p.y * 3); c.set(farbe); const w = hell * hell * fleck; col.set([c.r * w, c.g * w * (.90 + .10 * hell), c.b * w * (.78 + .22 * hell)], k * 3); } }
    for (let i = 0; i < ringe; i++) for (let j = 0; j < seiten; j++) { const a = i * (seiten + 1) + j, b = a + seiten + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.BufferAttribute(col, 3)); G.setAttribute('art', new THREE.BufferAttribute(art, 1)); G.setIndex(idx); const m = new THREE.Mesh(G, FM); m.receiveShadow = true; return m;
  }
  // ---------- Zähne: jeder ein eigener, keiner ganz gerade ----------
  const ZAHN = new THREE.SphereGeometry(1, 10, 8), rau = i => Math.sin(i * 12.9898) * 43758.5453 % 1;
  function zaehne(b, y, unten) { const N = 12; for (let i = 0; i < N; i++) { const a = (i - (N - 1) / 2) / (N / 2) * 1.12, br = Math.abs(i - (N - 1) / 2) < 1.2 ? .052 : .046, x = Math.sin(a) * (unten ? .37 : .41), z = (unten ? .50 : .55) + Math.cos(a) * (unten ? .40 : .43), eck = !unten && (i === 3 || i === 8) ? 1.3 : 1; if (unten && i === 7) continue;
      b.add(ZAHN, i === 4 && !unten ? 0xb8862c : 0xaca48e, x * M, (y + rau(i) * .012) * M, z * M, rau(i + 9) * .09, a, rau(i + 4) * .10, br * M, .095 * eck * M, .042 * M, .12); } }

  const g = new THREE.Group(), kopf = new THREE.Group(), kn = 0x9c9683; kopf.position.set(0, .014, -.012); g.add(kopf); kopf.add(huelle(schaedel, 74, 92, 2.3, kn));
  { const b = new Bau(); b.k(8); zaehne(b, -.90); // ein alter Sprung läuft von der Braue nach oben
    const p = V(), pt = [[.30, .50], [.36, .72], [.27, .92], [.35, 1.10], [.24, 1.26], [.29, 1.38]].map(([x, y]) => { const r = V(x, y - .3, Math.max(.12, 1.05 - y * .62)).normalize(); let t = 2.3; for (let s = 0; s < 70; s++) { p.copy(r).multiplyScalar(t); p.y += .3; const d = schaedel(p); if (d < .002) break; t -= d * .6; } return p.clone().multiplyScalar(M); }); b.k(6).add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt, false, 'catmullrom', .1), 30, .0011, 5), 0x0c0906); kopf.add(b.mesh(FM, false)); }
  const kf = new THREE.Group(); { const h = huelle(kiefer, 40, 64, 1.6, kn, [0, .05, .3]); kf.add(h); const b = new Bau(); b.k(8); zaehne(b, .115, 1); kf.add(b.mesh(FM, false)); } g.add(kf); kf.position.set(0, -.118, -.012);

  // ---------- Die Laterne: sechs Stäbe, ein Dach wie ein kleiner Turm, ein Ring ----------
  { const b = new Bau(), ei = 0x1d1916, me = 0x6a4e1e, D = (l, s = 6) => { const q = new THREE.LatheGeometry(l.map(a => V(a[0], a[1], 0)), s); if (s > 8) return q; const f = q.toNonIndexed(); f.computeVertexNormals(); return f; }, R = .182;
    b.k(8).add(D([[0, -.215], [R * .8, -.215], [R * 1.06, -.198], [R * 1.10, -.186], [R * 1.02, -.176], [R * .92, -.172], [0, -.172]]), ei);
    b.add(D([[R * .96, .176], [R * 1.12, .180], [R * 1.12, .190], [R * .80, .222], [R * .52, .262], [R * .42, .270], [R * .42, .290], [R * .50, .294], [R * .30, .322], [R * .08, .338], [0, .338]]), ei); b.add(D([[0, .176], [R * .96, .176]].reverse()), ei);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), q = new THREE.CatmullRomCurve3([[.94, -.176], [1.02, -.10], [1.05, 0], [1.02, .10], [.94, .178]].map(([r, y]) => V(x * R * r, y, z * R * r))); b.add(new THREE.TubeGeometry(q, 10, .0052, 6), ei); b.add(new THREE.SphereGeometry(.0095, 8, 6), me, x * R * 1.05, 0, z * R * 1.05).add(new THREE.SphereGeometry(.012, 8, 6), ei, x * R * .98, -.222, z * R * .98);
      const n = (i + .5) / 6 * Math.PI * 2; b.add(new THREE.SphereGeometry(1, 8, 6), 0x080706, Math.sin(n) * R * .575, .236, Math.cos(n) * R * .575, 0, n, 0, .010, .014, .012); }
    b.add(new THREE.TorusGeometry(R * 1.045, .0042, 6, 6), me, 0, .182, 0, Math.PI / 2, 0, Math.PI / 6).add(new THREE.TorusGeometry(.012, .004, 6, 12), me, 0, .346, 0).add(new THREE.TorusGeometry(.036, .0055, 8, 24), ei, 0, .388, 0, 0, Math.PI / 2 - .3, 0);
    // ein Kranz aus altem Wachs, auf dem er sitzt
    b.k(0).add(D([[0, -.150], [.052, -.150], [.070, -.156], [.082, -.166], [.092, -.173], [0, -.173]], 20), 0x6d6046); g.add(b.mesh(FM, false)); }

  const augen = [-1, 1].map(s => { const l = W.schein(0x8fe8ff, .05, 1); l.position.set(s * .041, .013, .072); g.add(l); return l; }); const q = W.schein(0x8fe8ff, .75, .5); q.position.z = -.12; g.add(q); Object.assign(g.userData, { kf, s: q, augen }); W.tinte(g); return g;
};
