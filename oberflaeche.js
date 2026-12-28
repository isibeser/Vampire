if(window.FIGURFASSUNG!=='?v=33'&&location.search!=='?neu=33')location.replace(location.pathname+'?neu=33');
// Fotostoffe für die Orte: Mauer, Bodenplatten, Holz, Putz, Dach, Erde aus figuren/welt.webp (gebaut mit werkzeug/weltbilder.py, Quellen CC0).
// material.js benutzt sie, sobald uWeltAn auf 1 steht. Fehlt eine Datei, bleiben die gerechneten Muster aus zeug.js.
// Lagen: 0 Mauer, 1 Bodenplatten, 2 roher Stein, 3 Putz, 4 Bretter, 5 Rinde, 6 Schindeln, 7 Erde, 8 bewachsener Boden
window.baueOberflaeche = function (THREE, U) {
  const ORT = 'figuren/', LAGEN = 9, leer = () => { const t = new THREE.DataArrayTexture(new Uint8Array([128, 128, 255, 255]), 1, 1, 1); t.needsUpdate = true; return t; };
  Object.assign(U, { tWelt: { value: leer() }, tWeltR: { value: leer() }, uWeltAn: { value: 0 }, tPlan: { value: null }, uPlan: { value: new THREE.Vector4(0, 0, 1, 1) } });
  const eigen = async n => { const d = window.FIGURDATEN?.[n]; if (d) return new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))]); const a = await fetch(ORT + n + (window.FIGURFASSUNG || '')); if (!a.ok) throw new Error(n); return a.blob(); };
  async function stapel(n, farbe, N) {
    const u = URL.createObjectURL(await eigen(n)), b = new Image(); b.src = u; await b.decode();
    // Lage für Lage durch eine kleine Leinwand, sonst reicht der Speicher auf älteren Handys nicht
    const c = document.createElement('canvas'), x = (c.width = c.height = N, c.getContext('2d', { willReadFrequently: true })), d = new Uint8Array(N * N * 4 * LAGEN), h = b.height / LAGEN;
    for (let i = 0; i < LAGEN; i++) { x.drawImage(b, 0, i * h, b.width, h, 0, 0, N, N); d.set(x.getImageData(0, 0, N, N).data, i * N * N * 4); await new Promise(r => setTimeout(r)); }
    URL.revokeObjectURL(u); c.width = 1;
    const t = new THREE.DataArrayTexture(d, N, N, LAGEN); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = N > 512 ? 4 : 2;
    if (farbe) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  }
  // Fotografierter Tannenzweig statt des gemalten: oben im Bild die Helligkeit, unten die Deckung
  async function zweigFoto() {
    try { const d = window.FIGURDATEN?.['a_zweig.webp'], b = d ? new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))]) : await fetch('kulissen/a_zweig.webp' + (window.FIGURFASSUNG || '')).then(a => { if (!a.ok) throw new Error('a_zweig'); return a.blob(); }), u = URL.createObjectURL(b), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u); const N = 512, c = document.createElement('canvas'); c.width = N; c.height = 2 * N; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, N, 2 * N); const q = x.getImageData(0, 0, N, 2 * N).data, t = U.tLaub.value, o = t.image.data; for (let y = 0; y < N; y++) for (let k = 0; k < N; k++) { const a = (y * N + k) * 4, z = (y * 2 * N + k) * 4; if (!y && !k) continue; o[z] = o[z + 1] = o[z + 2] = q[a]; o[z + 3] = q[a + N * N * 4]; } t.needsUpdate = true; } catch (e) { console.warn('Zweigbild fehlt', e); }
  }
  async function lade(schritt = () => 0) {
    zweigFoto();
    try { const N = matchMedia('(pointer:coarse)').matches ? 512 : 1024, a = await stapel('welt.webp', true, N); schritt(.5); const b = await stapel('weltrelief.webp', false, N); schritt(1); U.tWelt.value.dispose(); U.tWeltR.value.dispose(); U.tWelt.value = a; U.tWeltR.value = b; U.uWeltAn.value = 1; return true; }
    catch (e) { console.warn('Fotostoffe fehlen, es geht mit den gerechneten Mustern weiter.', e); return false; }
  }

  // ---------- Laub ----------
  // Links ein Tannenzweig (Ansatz links, Spitze rechts), rechts ein Büschel Blätter. Selbst gemalt, die Farbe kommt aus den Eckpunkten.
  {
    let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + R() * (b - a), N = 512, c = document.createElement('canvas'); c.width = 2 * N; c.height = N; const x = c.getContext('2d', { willReadFrequently: true }), g = v => `rgb(${v | 0},${v | 0},${v | 0})`; x.lineCap = 'round';
    const zweig = (px, py, a, l, tief) => { const n = Math.ceil(l / 2.1), bg = tief ? rr(-.16, .16) : 0; let qx = px, qy = py; const P = []; for (let i = 0; i <= n; i++) { const w = a + bg * (i / n * 2 - 1); P.push([qx, qy, w]); qx += Math.cos(w) * l / n; qy += Math.sin(w) * l / n; }
      x.strokeStyle = g(52); x.lineWidth = tief ? 3.2 : 7; x.beginPath(); P.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.stroke();
      P.forEach(([u, v, w], i) => { const t = i / n; for (let k = -1; k <= 1; k += tief ? .5 : 2) { const b = w + k * rr(.38, .88) + rr(-.12, .12), m = rr(13, 25) * (1.05 - t * .4); x.strokeStyle = g((62 + 95 * t) * rr(.62, 1.5)); x.lineWidth = rr(.9, 1.7); x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(b) * m, v + Math.sin(b) * m); x.stroke(); } }); };
    for (let i = 0; i < 9; i++) for (const k of [-1, 1]) { const t = .05 + (i + (k > 0 ? .5 : 0)) / 9.5 * .86 + rr(-.012, .012); zweig(t * N, N / 2, k * rr(.55, .95), ((1 - t) ** .75 * 240 + 30) * rr(.78, 1.08), 1); if (i < 7 && R() < .7) { const u = t * N + 30, l = (1 - t) * 120; zweig(u + l * .5, N / 2 + k * l * .55, k * rr(.1, .45), l * .9 + 20, 1); } } zweig(4, N / 2, 0, N * .93, 0);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + rr(-.2, .2); x.strokeStyle = g(44); x.lineWidth = 3; x.beginPath(); x.moveTo(N * 1.5, N / 2); x.quadraticCurveTo(N * 1.5 + Math.cos(a + .3) * 90, N / 2 + Math.sin(a + .3) * 90, N * 1.5 + Math.cos(a) * 200, N / 2 + Math.sin(a) * 200); x.stroke(); }
    for (let i = 0; i < 165; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 196, l = rr(34, 56), b = l * rr(.36, .5), v = 58 + i / 165 * 120 + rr(-22, 26); x.save(); x.translate(N * 1.5 + Math.cos(a) * d, N / 2 + Math.sin(a) * d); x.rotate(a + rr(-.9, .9)); x.fillStyle = g(v); x.beginPath(); x.moveTo(-l * .5, 0); x.quadraticCurveTo(-l * .1, -b, l * .55, 0); x.quadraticCurveTo(-l * .1, b, -l * .5, 0); x.fill(); x.fillStyle = g(v * 1.22); x.beginPath(); x.moveTo(-l * .5, 0); x.quadraticCurveTo(-l * .1, -b, l * .55, 0); x.fill(); x.strokeStyle = g(v * .6); x.lineWidth = 1.6; x.beginPath(); x.moveTo(-l * .6, 0); x.lineTo(l * .4, 0); x.stroke(); x.restore(); }
    const d = x.getImageData(0, 0, 2 * N, N).data, o = new Uint8Array(d.buffer.slice(0)); for (let i = 0; i < o.length; i += 4) if (!o[i + 3]) o[i] = o[i + 1] = o[i + 2] = 105; o[0] = o[1] = o[2] = 128; o[3] = 255; c.width = 1;
    const t = new THREE.DataTexture(o, 2 * N, N); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; U.tLaub = { value: t };
  }

  // ---------- Lichtplan ----------
  // Ein kleines Bild von oben je Ort: Rot, Grün, Blau = weiches Licht aller Lampen mit Schatten der Wände, Alpha = Eckenschatten an Wänden und Dingen.
  // Kostet im Material einen Bildzugriff und ersetzt viele echte Lampen. Es wird nur neu gerechnet, wenn eine Lampe an- oder ausgeht.
  const P = 4, clamp = (v, a, b) => v < a ? a : v > b ? b : v, neutral = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })(), farbe = new THREE.Color();
  U.tPlan.value = neutral; let ort = null, stand = '';
  const marke = l => l.map(q => q.aus ? 0 : 1).join('');
  function plan(o) {
    if (U.tPlan.value !== neutral) U.tPlan.value.dispose(); U.tPlan.value = neutral; ort = o; stand = ''; if (!o) return;
    const { w, h, Q, X, Z, feld, ob } = o, B = (w + 2) * P, H = (h + 2) * P, a = new Float32Array(B * H).fill(1), wand = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? !o.aussen : !feld[j][i];
    U.uPlan.value.set(X(-1.5), Z(-1.5), 1 / ((w + 2) * Q), 1 / ((h + 2) * Q));
    const dinge = ob.filter(q => q.fest > .25 && !q.weg && !['block', 'last', 'gestruepp', 'grab'].includes(q.art)), rein = o.aussen ? .42 : .34, weit = o.aussen ? 1.7 : 1.5;
    if (!o.wuchs) for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const wx = X(-1.5) + (x + .5) / P * Q, wz = Z(-1.5) + (y + .5) / P * Q, i = Math.floor(x / P) - 1, j = Math.floor(y / P) - 1; let d = 9;
      for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) if (wand(i + c, j + b)) { const ex = Math.max(0, Math.abs(wx - X(i + c)) - Q / 2), ez = Math.max(0, Math.abs(wz - Z(j + b)) - Q / 2); d = Math.min(d, Math.hypot(ex, ez)); }
      let q = 1 - rein * Math.exp(-d / weit * 2.2) * 1.25; for (const e of dinge) { const k = e.kasten || [e.fest * .8, e.fest * .8], l = Math.hypot(Math.max(0, Math.abs(wx - e.x) - k[0]), Math.max(0, Math.abs(wz - e.z) - k[1])); if (l < 1.1) q *= 1 - .45 * (1 - l / 1.1) ** 2; } a[y * B + x] = clamp(q, .25, 1); }
    Object.assign(o, { a, B, H, wand, d: new Uint8Array(B * H * 4) }); const t = new THREE.DataTexture(o.d, B, H); t.magFilter = t.minFilter = THREE.LinearFilter; U.tPlan.value = t; pruefe(true);
  }
  function pruefe(neu) {
    if (!ort?.d) return; const L = ort.lampen.filter(l => l.raum && !l.nurDirekt), s = marke(L); if (!neu && s === stand) return; stand = s;
    const { B, H, Q, X, Z, wand, a, d, w, h } = ort, c = new Float32Array(B * H * 3), x0 = X(-1.5), z0 = Z(-1.5), st = Q / P;
    for (const l of L) { if (l.aus) continue; farbe.set(l.color); const R = Math.min(l.range * 1.05, 17), xa = Math.max(0, Math.floor((l.x - R - x0) / st)), xb = Math.min(B - 1, Math.ceil((l.x + R - x0) / st)), ya = Math.max(0, Math.floor((l.z - R - z0) / st)), yb = Math.min(H - 1, Math.ceil((l.z + R - z0) / st)), li = Math.floor((l.x - x0) / Q) - 1, lj = Math.floor((l.z - z0) / Q) - 1;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const wx = x0 + (x + .5) * st, wz = z0 + (y + .5) * st, dx = wx - l.x, dz = wz - l.z, r = Math.hypot(dx, dz); if (r > R) continue; let frei = 1; const n = Math.ceil(r / .9);
        for (let k = 1; k < n && frei; k++) { const i = Math.floor((l.x + dx * k / n - x0) / Q) - 1, j = Math.floor((l.z + dz * k / n - z0) / Q) - 1; if ((i !== li || j !== lj) && wand(i, j)) frei = 0; } if (!frei) continue;
        const f = 1 - (r / R) ** 2, e = l.int * f * f / (2.6 + r ** 1.75), k = (y * B + x) * 3; c[k] += farbe.r * e; c[k + 1] += farbe.g * e; c[k + 2] += farbe.b * e; } }
    // Zweimal weichzeichnen; Texel in der Wand holen sich das Licht vom Nachbarn, damit die Wandkante nicht schwarz wird
    let q = c; for (let g = 0; g < 2; g++) { const n = new Float32Array(c.length); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) for (let k = 0; k < 3; k++) { let s = 0, m = 0; for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) { const X_ = x + e, Y = y + b; if (X_ < 0 || Y < 0 || X_ >= B || Y >= H || wand(Math.floor(X_ / P) - 1, Math.floor(Y / P) - 1)) continue; s += q[(Y * B + X_) * 3 + k]; m++; } n[(y * B + x) * 3 + k] = m ? s / m : 0; } q = n; }
    for (let i = 0; i < B * H; i++) { for (let k = 0; k < 3; k++) d[i * 4 + k] = 255 * Math.sqrt(Math.min(1, q[i * 3 + k] / 6)); d[i * 4 + 3] = 255 * a[i]; } U.tPlan.value.needsUpdate = true;
  }

  // ---------- Decke ----------
  // Kreuzgewölbe mit Rippen: ein Joch je 2 x 2 Felder, zu den Wänden hin heruntergezogen. Nur von unten sichtbar, damit die Kamera darüber frei hineinsieht.
  // art 'fels': unregelmäßige Stollendecke ohne Rippen.
  function decke({ w, h, Q, X, Z, feld, farbe: f1, rippe, fels }) {
    const TEIL = fels ? [0, .25, .5, .75] : [0, .035, .05, .15, .3], wand = (i, j) => i < 0 || j < 0 || i >= w || j >= h || !feld[j][i], nx = w * TEIL.length + 1, g = new THREE.BufferGeometry(), p = [], c = [], ar = [], ix = [], idx = new Map(), a = new THREE.Color(f1), b = new THREE.Color(rippe);
    // Stützstellen je Feld: Rippen liegen auf den Jochgrenzen (gerade Felder beginnen dort, ungerade enden dort)
    const ort_ = (k, F) => { const i = Math.floor(k / TEIL.length); return F(i) + ((i % 2 && !fels ? [0, .7, .85, .95, .965] : TEIL)[k % TEIL.length] - .5) * Q; };
    const hoehe = (x, z) => { const fi = (x - X(0)) / Q + .5, fj = (z - Z(0)) / Q + .5, i = Math.floor(fi), j = Math.floor(fj); let d = 9; for (let n = -2; n <= 2; n++) for (let m = -2; m <= 2; m++) if (wand(i + m, j + n)) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(x - X(i + m)) - Q / 2), Math.max(0, Math.abs(z - Z(j + n)) - Q / 2)));
      const k = Math.min(1, d / 3), y = 3.72 + 1.75 * Math.sqrt(1 - (1 - k) ** 2); if (fels) return [y - .02 + .26 * Math.sin(x * 1.3 + z * .7) * Math.cos(z * 1.1 - x * .4) + .13 * Math.sin(x * 3.1) * Math.sin(z * 2.7), 0];
      const u = fi / 2 - Math.floor(fi / 2), v = fj / 2 - Math.floor(fj / 2), bo = q => Math.sqrt(1 - (.93 * (q * 2 - 1)) ** 2), ri = Math.min(u, 1 - u, v, 1 - v) < .0215 ? 1 : 0; return [y - 1.35 * k * (1 - Math.max(bo(u), bo(v))) - ri * .17, ri]; };
    const ecke = (kx, kz) => { const n = kz * nx + kx; let e = idx.get(n); if (e !== undefined) return e; const x = ort_(kx, X), z = ort_(kz, Z), [y, ri] = hoehe(x, z), q = ri ? b : a; e = p.length / 3; p.push(x, y, z); c.push(q.r, q.g, q.b); ar.push(fels ? 1.1 : 1); idx.set(n, e); return e; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (feld[j][i]) for (let n = 0; n < TEIL.length; n++) for (let m = 0; m < TEIL.length; m++) { const kx = i * TEIL.length + m, kz = j * TEIL.length + n, A = ecke(kx, kz), B = ecke(kx + 1, kz), C_ = ecke(kx + 1, kz + 1), D = ecke(kx, kz + 1); ix.push(A, B, C_, A, C_, D); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('art', new THREE.Float32BufferAttribute(ar, 1)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  return { lade, plan, pruefe, decke, an: v => { U.uWeltAn.value = v ? 1 : 0; } };
};
