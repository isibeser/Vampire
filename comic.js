// Der Webteppich. Alles, was vor hundert Jahren war oder was niemand mit eigenen Augen gesehen hat, hängt gewebt an der Wand und zieht Bild für Bild vorbei.
// Jedes Bild wird erst gemalt (bilder.js) oder in der 3D-Welt aufgenommen, dann auf wenige Wollfarben gebracht und Stich für Stich gewebt.
window.baueComic = function (A) {
  const { K, THREE } = A, $ = i => document.getElementById(i), hoch = () => innerWidth < innerHeight, esc = s => String(s).replace(/[&<>]/g, c => '&#' + c.charCodeAt(0) + ';');
  const WOLLE = [[12, 11, 18], [24, 30, 44], [38, 54, 72], [66, 92, 104], [112, 128, 118], [206, 190, 152], [156, 138, 102], [94, 74, 52], [54, 38, 30], [148, 30, 32], [84, 16, 24], [198, 140, 54], [120, 72, 32], [54, 66, 44]];
  let saat = 1; const R = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const leinwand = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let seite = null;

  // Ein Stich: zwei schräge Fäden, oben hell, dazwischen dunkel. Als Kachel über alles gelegt
  let stich = null, stichG = 0;
  function kachel(g) { if (stichG === g) return stich; stichG = g; stich = leinwand(g * 2, g * 2); const x = stich.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, g * 2, g * 2); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = i * g, b = j * g, v = x.createLinearGradient(a, b, a, b + g); v.addColorStop(0, '#ffffff'); v.addColorStop(.55, '#d8d4cf'); v.addColorStop(1, '#6a625c'); x.fillStyle = v; x.fillRect(a, b, g, g); x.strokeStyle = '#4a433e'; x.globalAlpha = .55; x.lineWidth = Math.max(.7, g * .13); x.beginPath(); (i + j) % 2 ? (x.moveTo(a, b + g), x.lineTo(a + g, b)) : (x.moveTo(a, b), x.lineTo(a + g, b + g)); x.stroke(); x.globalAlpha = 1; } return stich; }
  // Borte: Zickzack, Rauten und kleine Vögel im Wechsel. Gibt für eine Zelle die Wollfarbe
  function borte(i, t, b) { if (t < 1 || t >= b - 1) return 8; if (t < 2 || t >= b - 2) return 11; const m = (b - 1) / 2, q = Math.abs(t - m), p = i % 22, d = Math.abs(p - 5), z = Math.abs(p - 16); if (d + q < m - 2) return d + q < 1.6 ? 11 : 9; if (z + q * 1.6 < 3.4) return 5; if (Math.abs((i % 11) - 5) + q > m + 2.2) return 3; return 10; }
  function webe(malen, B, H, q) {
    const g = Math.max(3, Math.round(Math.min(B, H) / 150)), nx = Math.ceil(B / g), ny = Math.ceil(H / g), rb = Math.max(7, Math.round(ny * .055)) | 1, innen = ny - rb * 2, f = 3, roh = leinwand(nx * f, innen * f), rx = roh.getContext('2d'); rx.fillStyle = q.farbe || '#0c0b12'; rx.fillRect(0, 0, roh.width, roh.height);
    try { malen?.(rx, roh.width, roh.height); } catch (e) { console.error(e); }
    const kl = leinwand(nx, ny), x = kl.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(roh, 0, rb, nx, innen); const d = x.getImageData(0, 0, nx, ny), p = d.data;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 4; let c; if (j < rb || j >= ny - rb) c = WOLLE[borte(i, j < rb ? j : ny - 1 - j, rb)]; else { let r = p[k], gr = p[k + 1], b = p[k + 2]; if (q.neg) { r = 255 - r; gr = 240 - gr; b = 215 - b; } const w = ((i * 3 + j * 5) % 7 - 3) * 2.4; let best = 1e9; for (const o of WOLLE) { const m = (o[0] - r - w) ** 2 * .9 + (o[1] - gr - w) ** 2 * 1.3 + (o[2] - b - w) ** 2 * .7; if (m < best) { best = m; c = o; } } }
      // Handarbeit: jeder Faden ein wenig anders gefärbt, ganze Reihen etwas heller, alte Stellen ausgebleicht
      const h = .82 + R() * .26 + Math.sin(j * .9) * .03 + Math.sin(i * .021 + j * .013) * .06; p[k] = c[0] * h + 6; p[k + 1] = c[1] * h + 4; p[k + 2] = c[2] * h + 3; p[k + 3] = 255; }
    x.putImageData(d, 0, 0); const c = leinwand(nx * g, ny * g), y = c.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(kl, 0, 0, c.width, c.height); y.globalCompositeOperation = 'multiply'; y.fillStyle = y.createPattern(kachel(g), 'repeat'); y.fillRect(0, 0, c.width, c.height);
    // Falten im Tuch und Licht einer Kerze von der Seite
    for (let i = 0; i < 5; i++) { const a = (i + .3 + R() * .4) / 5 * c.width, b = c.width * .07, v = y.createLinearGradient(a - b, 0, a + b, 0); v.addColorStop(0, '#fff'); v.addColorStop(.5, '#b5aca6'); v.addColorStop(.62, '#e8e2dc'); v.addColorStop(1, '#fff'); y.fillStyle = v; y.fillRect(a - b, 0, b * 2, c.height); }
    const l = y.createRadialGradient(c.width * .5, c.height * .45, 0, c.width * .5, c.height * .5, Math.max(c.width, c.height) * .72); l.addColorStop(0, '#fff6e6'); l.addColorStop(.55, '#c9b8a4'); l.addColorStop(1, '#4a3c3a'); y.fillStyle = l; y.fillRect(0, 0, c.width, c.height); return c;
  }

  // l: [{ p, z, f, vor, bild, text, wort, ton, ruhe, neg }]
  function zeige(l, fertig, o = {}) {
    if (seite) return fertig?.(); saat = 7 + l.length * 131 + (o.saat || 0) * 17; const el = $('comic'); K.stille(0); K.blatt?.(); A.stickAus(); el.className = o.cls || ''; const s = Math.min(1.5, devicePixelRatio || 1), B = innerWidth * s, H = innerHeight * (hoch() ? .58 : .80) * s;
    el.innerHTML = '<div class="stange_"></div><div class="bahn_"></div><div class="wort_" role="status"></div><i class="weiter_"></i>'; const bahn = el.children[1]; bahn.style.width = l.length * 100 + '%';
    for (const q of l) { q.vor?.(); const c = webe(q.p ? (x, w, h) => A.foto(x, w, h, q) : q.bild, B, H, q); q.nach?.(); c.style.width = 100 / l.length + '%'; bahn.append(c); }
    A.nachFoto(); el.hidden = false; seite = { l, i: -1, t: 0, fertig, el, bahn, o }; naechstes();
  }
  function naechstes() {
    const s = seite; if (!s) return; if (++s.i >= s.l.length) { s.i = s.l.length; s.el.classList.add('fertig'); return; } const q = s.l[s.i], w = s.el.children[2]; s.bahn.style.transform = `translateX(${-100 / s.l.length * s.i}%)`;
    const t = [].concat(q.text || []).map(t => t.replaceAll('{n}', A.S?.name || '')), gross = q.wort && !Array.isArray(q.wort[0]) && q.wort[0] === 'NACHTSIEGEL'; w.innerHTML = gross ? '<b>Nachtsiegel</b>' : t.map((t, i) => `<p style="animation-delay:${.35 + i * 1.5}s">${esc(t)}</p>`).join('');
    s.t = Math.max(q.ruhe ?? 0, 2.2 + t.join('').length * .062 + (t.length - 1) * 1.2); if (q.ton) q.ton(); else K.strich?.(); if (q.wort) { K.schlag?.(); if (!A.soft) { s.el.classList.remove('ruck'); void s.el.offsetWidth; s.el.classList.add('ruck'); } }
  }
  function schritt(dt) { const s = seite; if (s && s.i < s.l.length && (s.t -= dt) <= 0) naechstes(); }
  function tippe() { const s = seite; if (!s) return; if (s.i < s.l.length - 1) return naechstes(); const f = s.fertig; if (!s.o.steht) { s.el.hidden = true; s.el.innerHTML = ''; } seite = null; if (!s.o.still) K.stille(1); f?.(); }
  function weg() { seite = null; $('comic').hidden = true; $('comic').innerHTML = ''; }
  $('comic').addEventListener('pointerdown', e => { e.preventDefault(); tippe(); });
  // Früher standen hier gemalte Lautworte. Jetzt macht der Ton das allein
  const wort = () => { };
  return { zeige, schritt, tippe, weg, wort, get offen() { return !!seite; }, get stand() { return seite && [seite.i, seite.l.length]; }, esc };
};
