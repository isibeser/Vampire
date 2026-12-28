if(window.FIGURFASSUNG!=='?v=26'&&location.search!=='?neu=26')location.replace(location.pathname+'?neu=26');
// Gesichter und Haare. Gemalt wie bei einer Puppe: weiche Schatten, große Augen, Lippen, Wangenrot. Jedes Gesicht hat zwei Bilder nebeneinander:
// links Augen offen und Mund zu, rechts Augen zu und Mund auf. material.js mischt sie oben und unten getrennt, so blinzeln und sprechen alle.
window.baueGesicht = function (THREE, { Bau, R, rr, smooth }) {
  const hx = c => '#' + ((c >>> 0) & 0xffffff).toString(16).padStart(6, '0'), misch = (c, d, t) => '#' + new THREE.Color(c).lerp(new THREE.Color(d), t).getHexString();
  const IRIS = [[0x4a3018, 0xa8743a], [0x24423c, 0x78b09a], [0x3a3418, 0x9a8a48], [0x20364a, 0x7aa8c8]];

  function malen(x, n, o, zu, auf) {
    const X = v => (v * .5 + .5) * n, Y = v => (.5 - v * .5) * n, G = v => v * n * .5, a = o.art || 'mensch', vam = a === 'vampir', bl = a === 'bleich', fr = a === 'fremder', le = a === 'leer', sr = a === 'schrei', w = o.frau, alt = o.alt || 0, haut = o.haut ?? 0xc59a7c;
    if (a === 'schlaf') zu = true;
    const dunkel = misch(haut, vam || bl || fr || le || sr ? 0x2a2438 : 0x5a1e14, .62), hell = misch(haut, 0xfff4e4, .55), tief = misch(haut, 0x120608, .86);
    // Weicher Fleck: Mitte, Radien, Farbe, Stärke
    const fleck = (cx, cy, rx, ry, f, al = 1, dr = 0, hart = 0) => { x.save(); x.translate(X(cx), Y(cy)); x.rotate(-dr); x.scale(G(rx), G(ry)); const g = x.createRadialGradient(0, 0, hart, 0, 0, 1), c = new THREE.Color(f), q = `${c.getStyle().slice(4, -1)}`; g.addColorStop(0, `rgba(${q},${al})`); g.addColorStop(1, `rgba(${q},0)`); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); };
    const weg = p => { x.beginPath(); p.forEach(([u, v], i) => i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v))); };
    // Geschwungener Strich, vorn und hinten dünn
    const zug = (p, b0, b1, f, al = 1) => { const c = new THREE.CatmullRomCurve3(p.map(([u, v]) => new THREE.Vector3(u, v, 0))), m = 40; x.fillStyle = f; x.globalAlpha = al; for (let i = 0; i <= m; i++) { const t = i / m, q = c.getPoint(t), r = (b0 + (b1 - b0) * t) * Math.min(1, 3.2 * Math.min(t + .06, 1.06 - t)); x.beginPath(); x.arc(X(q.x), Y(q.y), Math.max(.4, G(r)), 0, 7); x.fill(); } x.globalAlpha = 1; };

    x.fillStyle = hx(haut); x.fillRect(0, 0, n, n);
    for (let i = 0; i < 60; i++) fleck(rr(-1, 1), rr(-1, 1), rr(.1, .35), rr(.1, .3), i % 2 ? dunkel : hell, .06);
    // Große Formen: Schläfen, Wangen, Stirn, Kiefer
    for (const s of [-1, 1]) { fleck(s * .98, .0, .42, 1.1, dunkel, .75); fleck(s * .62, -.42, .30, .42, dunkel, o.hager || vam || fr || bl ? .62 : .30, s * .5); fleck(s * .50, -.12, .26, .16, hell, .42); if (!vam && !bl && !fr && !le && !sr) fleck(s * .47, -.20, .28, .20, 0xd05a48, w ? .34 : .20); }
    fleck(0, .60, .55, .34, hell, .34); fleck(0, 1.02, 1.0, .30, dunkel, .5); fleck(0, -1.02, .75, .34, dunkel, .85); fleck(0, -.80, .20, .13, hell, .34);

    // Augen
    const ey = .09, ex0 = .365, br = w ? .235 : vam || fr ? .215 : .21, ho = (w ? .150 : vam ? .118 : fr ? .11 : sr ? .17 : .125) * (o.i % 4 === 1 && !vam ? 1.08 : 1);
    for (const s of [-1, 1]) {
      const ex = s * ex0, neig = (vam ? .035 : fr ? .045 : alt ? -.03 : w ? .016 : 0), P = (u, v) => [ex + s * u * br, ey + v * ho + u * neig];
      fleck(ex, ey + .06, .34, .27, dunkel, bl || sr ? .9 : le ? .75 : .52); fleck(ex - s * .13, ey + .06, .16, .22, tief, vam || fr ? .5 : .26); fleck(ex, ey - .17, .24, .10, dunkel, alt || vam || fr || le ? .65 : .30);
      if (bl) { fleck(ex, ey, .30, .33, 0x050306, 1, 0, .45); for (let i = 0; i < 7; i++) zug([[ex + rr(-.12, .12), ey - .2], [ex + rr(-.16, .16), ey - .5], [ex + rr(-.18, .18), ey - .7 - rr(0, .3)]], rr(.010, .022), .002, '#0a0508', .85); fleck(ex + s * .02, ey + .02, .035, .035, 0xe8eef0, .9); continue; }
      const form = (g = 1) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * 2 - 1; p.push(P(t, g * (1 - Math.abs(t) ** 2.2) * (1.02 - .12 * t))); } for (let i = 14; i >= 0; i--) { const t = i / 14 * 2 - 1; p.push(P(t, -g * .78 * (1 - Math.abs(t) ** 2.6))); } return p; };
      const lid = vam ? 0x8a6f7c : fr ? 0x9a8478 : haut;
      if (zu) { x.fillStyle = misch(lid, haut, .4); weg(form(1.02)); x.fill(); fleck(ex, ey + .05, .20, .10, hell, .35); zug([P(-1.02, .02), P(-.4, -.62), P(.3, -.68), P(1.04, -.02)], w ? .017 : .014, .010, '#1a0f10'); if (w) for (let i = 0; i < 6; i++) { const t = -.2 + i * .22; zug([P(t, -.66 + t * t * .5), P(t + .12, -1.05 + t * t * .4)], .008, .002, '#140a0c'); } }
      else {
        x.save(); weg(form()); x.clip(); x.fillStyle = le ? '#e6ebe6' : vam ? '#d8c4bc' : fr ? '#d6cdb6' : '#e9e2d4'; x.fillRect(X(ex - .3), Y(ey + .3), G(.6), G(.6));
        for (const q of [-1, 1]) fleck(ex + q * br * .95, ey, .12, .16, vam ? 0xa04040 : 0xb08a7c, .7);
        if (!le) { const ir = sr ? .062 : w ? .118 : vam || fr ? .098 : .102, ix = ex - s * .012, iy = ey + (sr ? 0 : .010), [c0, c1] = vam ? [0x5a0408, 0xff4a2a] : fr ? [0x3a0608, 0xc02a1c] : IRIS[(o.i || 0) % 4]; fleck(ix, iy, ir * 1.16, ir * 1.16, 0x120a0c, 1, 0, .80); const g = x.createRadialGradient(X(ix), Y(iy - ir * .45), G(ir * .05), X(ix), Y(iy), G(ir)); g.addColorStop(0, hx(c1)); g.addColorStop(.55, misch(c1, c0, .45)); g.addColorStop(1, hx(c0)); x.fillStyle = g; x.beginPath(); x.arc(X(ix), Y(iy), G(ir), 0, 7); x.fill(); x.strokeStyle = misch(c1, 0xffffff, .3); x.globalAlpha = .25; x.lineWidth = n / 420; for (let i = 0; i < 22; i++) { const q = i / 22 * 6.283; x.beginPath(); x.moveTo(X(ix + Math.cos(q) * ir * .45), Y(iy + Math.sin(q) * ir * .45)); x.lineTo(X(ix + Math.cos(q) * ir * .88), Y(iy + Math.sin(q) * ir * .88)); x.stroke(); } x.globalAlpha = 1;
          x.fillStyle = '#080507'; x.beginPath(); vam || fr ? x.ellipse(X(ix), Y(iy), G(ir * .26), G(ir * .62), 0, 0, 7) : x.arc(X(ix), Y(iy), G(ir * (sr ? .3 : .48)), 0, 7); x.fill(); }
        fleck(ex, ey + ho * 1.0, .30, ho * .95, 0x1a0c12, .72); x.restore();
        if (!le) { const ix = ex - s * .012; fleck(ix - .038, ey + .052, .030, .030, 0xffffff, 1, 0, .55); fleck(ix + .040, ey - .040, .017, .017, 0xffffff, .75, 0, .4); }
        else fleck(ex - .04, ey + .05, .026, .02, 0xffffff, .8, 0, .4);
        // Lider und Wimpern
        zug([P(-1.03, -.05), P(-.45, .82), P(.25, .98), P(.82, .48), P(1.10, -.10)], w ? .020 : .015, w ? .020 : .011, '#170c0e'); zug([P(-.9, -.35), P(-.1, -.82), P(.7, -.50), P(1.0, -.08)], .005, .007, misch(haut, 0x3a1210, .7), .8); zug([P(-.95, .45), P(-.2, 1.42), P(.55, 1.26), P(1.12, .42)], .007, .008, misch(haut, 0x30100e, .7), .75);
        if (w) for (let i = 0; i < 5; i++) { const t = .35 + i * .17; zug([P(t, .95 - (t - .2) ** 2 * .9), P(t + .20, 1.30 - (t - .2) ** 2 * .8)], .009, .002, '#140a0c'); }
      }
      if (vam || fr || alt) zug([P(-.7, -1.15), P(.1, -1.5), P(.9, -1.0)], .007, .003, dunkel, .7);
      // Brauen aus Haaren
      const zorn = vam ? .10 : fr ? .03 : le || sr ? -.09 : ((o.i || 0) % 3 - 1) * .04 + (w ? -.03 : .02), bf = misch(o.haar ?? 0x2a1d15, 0x0c0608, vam ? .3 : .45), by = ey + ho + (w ? .125 : .105) + (sr ? .07 : 0); fleck(ex, by, .24, .06, bf, w ? .35 : .55); for (let i = 0; i < 26; i++) { const t = i / 25, u = -.21 + t * .46, v = by - zorn * (1 - t * 1.4) + Math.sin(t * 2.6) * .05 - .02 + rr(-.016, .016); zug([[ex + s * u, v - .012], [ex + s * (u + .055), v + .020 - t * .03]], w ? .007 : .011, .002, bf, .8); }
    }
    // Nase: Schatten an der Seite, Licht auf dem Rücken, weiche Flügel
    fleck(.10, .02, .10, .34, dunkel, .52); fleck(-.10, .04, .08, .30, dunkel, .26); fleck(0, .02, .055, .30, hell, .55); fleck(0, -.17, .085, .07, hell, .75); fleck(0, -.285, .17, .075, dunkel, .85); if (!vam && !fr && !bl && !le && !sr) fleck(0, -.18, .14, .10, 0xd0604a, alt || o.bart ? .40 : .20); for (const s of [-1, 1]) { fleck(s * .055, -.252, .036, .020, 0x1a0808, .85); zug([[s * .11, -.15], [s * .125, -.22], [s * .08, -.262]], .006, .004, dunkel, .7); }
    // Mund
    const mb = w ? .175 : fr ? .34 : .21, my = -.475, laech = fr ? .10 : vam ? .022 : le ? -.012 : ((o.i || 0) % 3) * .012 - .006;
    if (bl || sr) { const h = bl ? .34 : .23, my2 = bl ? -.60 : -.56; fleck(0, my2, .36, h + .16, dunkel, .9); fleck(0, my2, .26, h, 0x060204, 1, 0, .62); for (let i = 0; i < 9; i++) { const q = (i / 8 - .5) * .34, z = rr(.05, .10); x.fillStyle = '#cfc6a8'; x.globalAlpha = .9; weg([[q - .016, my2 + h * .74 - q * q], [q + .016, my2 + h * .74 - q * q], [q, my2 + h * .74 - z]]); x.fill(); if (bl) { weg([[q - .014, my2 - h * .76 + q * q], [q + .014, my2 - h * .76 + q * q], [q, my2 - h * .76 + z * .8]]); x.fill(); } } x.globalAlpha = 1; if (bl) for (const s of [-1, 1]) zug([[s * .22, my2 + .16], [s * .42, my2 + .28], [s * .52, my2 + .42]], .016, .003, '#1a0a10', .8); }
    else {
      const lp = vam ? 0x6a2230 : fr ? 0x7a3a38 : le ? misch(haut, 0x6a5a62, .4) : w ? misch(haut, 0xa82a34, .62) : misch(haut, 0x7a3028, .48), of = auf ? (w ? .085 : .095) : 0, E = u => laech * Math.abs(u) ** 1.6;
      fleck(0, my - .115 - of, .16, .055, dunkel, .75); const ob = [], un = [], mi = [], mu = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1, k = 1 - Math.abs(u) ** 2.2; ob.push([u * mb, my + E(u) + k * (w ? .052 : .034) - Math.exp(-((u / .16) ** 2)) * .014 + of * .25 * k]); un.push([u * mb, my + E(u) - k * (w ? .072 : .052) - of * k]); mi.push([u * mb, my + E(u) - .004 + of * .20 * k + Math.exp(-((u / .2) ** 2)) * -.006]); mu.push([u * mb, my + E(u) - .004 - of * .78 * k]); }
      x.fillStyle = typeof lp === 'string' ? lp : hx(lp); x.globalAlpha = .92; weg([...ob, ...mi.slice().reverse()]); x.fill(); weg([...mu, ...un.slice().reverse()]); x.fill(); x.globalAlpha = 1; fleck(0, my - .045 - of, mb * .6, .028, 0xffe8dc, w ? .42 : .22);
      if (auf || fr) { x.fillStyle = '#1c070a'; if (fr && !auf) { weg([...mi.map(([u, v]) => [u, v + .02]), ...un.slice().reverse().map(([u, v]) => [u, v + .02])]); } else weg([...mi, ...mu.slice().reverse()]); x.fill(); x.fillStyle = '#e4dac0'; for (let i = -5; i <= 5; i++) { const u = i / 6.2, z = fr ? .030 : .022; x.globalAlpha = .95; x.fillRect(X(u * mb - mb * .068), Y(my + E(u) + .01 + (auf ? .012 : 0)), G(mb * .13), G(z)); if (fr) x.fillRect(X(u * mb - mb * .064), Y(my + E(u) - .022), G(mb * .12), G(.024)); } x.globalAlpha = 1; }
      else zug(mi.filter((_, i) => i % 2 === 0), .008, .008, misch(haut, 0x2a0a0c, .85)); if (vam) for (const s of [-1, 1]) { x.fillStyle = '#f2ead4'; weg([[s * .085 - .016, my - .002], [s * .085 + .016, my - .002], [s * .085, my - .062]]); x.fill(); }
      for (const s of [-1, 1]) { fleck(s * (mb + .03), my + laech, .05, .05, dunkel, .55); if (alt || fr || vam) zug([[s * .16, -.20], [s * .29, -.36], [s * (mb + .09), my - .04]], .010, .004, dunkel, fr ? .9 : .6); }
    }
    if (alt) { for (let i = 0; i < 3; i++) zug([[-.36 + i * .04, .55 + i * .10], [0, .52 + i * .105], [.36 - i * .04, .56 + i * .10]], .007, .004, dunkel, .55); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) zug([[s * .62, .10 - i * .055], [s * .76, .14 - i * .085]], .007, .003, dunkel, .55); }
    if (vam) for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; let q = [[s * rr(.55, .8), rr(.0, .55)]]; for (let j = 0; j < 3; j++) q.push([q[j][0] - s * rr(0, .07), q[j][1] - rr(.05, .12)]); zug(q, .006, .002, '#5a4a78', .5); }
    if (o.bart && !w) { const bf = misch(o.haar, 0x100a08, .35); for (const s of [-1, 1]) { fleck(s * .52, -.62, .34, .46, bf, .75, s * -.5); fleck(s * .16, -.375, .19, .06, bf, .8, s * -.25); } fleck(0, -.84, .5, .28, bf, .9); }
    if (o.i % 5 === 2 && !vam && !bl && !fr && !le && !sr) for (let i = 0; i < 26; i++) fleck(rr(-.55, .55), rr(-.28, .02), .014, .012, 0x8a4a30, .5);
  }
  function gesicht(o) { const n = 384, c = document.createElement('canvas'); c.width = n * 2; c.height = n; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; for (const k of [0, 1]) { x.save(); x.translate(k * n, 0); x.beginPath(); x.rect(0, 0, n, n); x.clip(); malen(x, n, o, k, k); x.restore(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { paar: 1 }; return t; }

  // ---------- Haare: dicke geschwungene Strähnen, die am Schädel anliegen und dann fallen ----------
  // Alles in Kopfmaßen: Schädel etwa .80 breit, 1.05 hoch, .88 tief
  class Strang {
    constructor() { this.p = []; this.n = []; this.c = []; }
    lege(pt, b, d, ton) { // pt: Punkte, b: Breite, d: Dicke, ton: Helligkeit
      const m = pt.length, S = 5, V = q => new THREE.Vector3(...q), ringe = pt.map((q, i) => { const t = i / (m - 1), a = V(pt[Math.max(0, i - 1)]), e = V(pt[Math.min(m - 1, i + 1)]), l = e.sub(a).normalize(), o = V(q), aus = new THREE.Vector3(q[0], q[1] > .2 ? q[1] - .1 : 0, q[2]).normalize(), u = new THREE.Vector3().crossVectors(l, aus).normalize(), v = new THREE.Vector3().crossVectors(u, l).normalize(), k = Math.min(1, .45 + t * 3) * (1 - t ** 2.6) + .03; return Array.from({ length: S }, (_, j) => { const w = j / S * 6.2832, no = u.clone().multiplyScalar(Math.cos(w) * .75).addScaledVector(v, Math.sin(w)).normalize(); return [o.clone().addScaledVector(u, Math.cos(w) * b * k).addScaledVector(v, Math.sin(w) * d * k), no, ton * (.62 + .5 * Math.max(0, Math.sin(w)) + .12 * t)]; }); });
      for (let i = 0; i < m - 1; i++) for (let j = 0; j < S; j++) { const k = (j + 1) % S; for (const [q, n, h] of [ringe[i][j], ringe[i][k], ringe[i + 1][j], ringe[i][k], ringe[i + 1][k], ringe[i + 1][j]]) { this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(h, h, h); } }
    }
    geo() { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g; }
  }
  // Punkt auf dem Schädel: a Winkel um den Kopf (0 vorn), e Höhe (0 Ohr, 1.57 Scheitel), h Abstand
  const SK = (a, e, h = .06) => [Math.sin(a) * Math.cos(e) * (.80 + h), Math.sin(e) * (1.04 + h), Math.cos(a) * Math.cos(e) * (.87 + h) - .03];
  function straehnen(b, c, o, M = [1.70, .012, .168, .178, .168]) {
    c = misch(c, new THREE.Color(c).multiplyScalar(.62).lerp(new THREE.Color(0x3a2a22), .16).getHex(), 1);
    const hut = o.hut, lang = o.lang || 0, L = new Strang(), W = new Strang(), seite = (o.i || 0) % 2 ? 1 : -1, scheitel = .32 * seite;
    const oben = hut ? .50 : 1.40;
    // Hinterkopf und Seiten
    const n = lang ? 22 : 24;
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, a = .92 + t * (6.2832 - 1.84), hinten = -Math.cos(a), p = []; const m = lang ? 9 : 5, ende = lang ? -1.05 - (lang > 1 ? 1.7 : .85) * (.72 + .28 * hinten) - rr(0, .35) : -.18 - .34 * Math.max(0, hinten) - rr(0, .16), welle = rr(0, 6), e0 = oben - (i % 2) * .22;
      for (let k = 0; k <= m; k++) { const q = k / m; if (!lang) { const e = e0 + (-.42 - e0) * q ** 1.05; p.push(SK(a + Math.sin(q * 3) * .14 * seite, e, .09 + .10 * Math.sin(q * 3.1) + (q > .85 ? .05 : 0))); } else { const e = e0 * (1 - q * 2.1); if (e > -.08) p.push(SK(a, e, .10 + .06 * Math.sin(q * 6))); else { const f = (q - .48) / .52, s = SK(a, -.08, .11); p.push([s[0] * (1.0 - .12 * f * hinten) + Math.sin(welle + f * 5) * .06, s[1] + (ende - s[1]) * f, s[2] * (1 - .10 * f) - .10 * f + Math.cos(welle + f * 4) * .05]); } } }
      if (!lang) p[p.length - 1][1] = Math.max(ende, p[p.length - 1][1]); L.lege(p, lang ? .17 : .16, lang ? .075 : .07, rr(.78, 1.18)); }
    // Pony und Oberkopf, vom Scheitel zur Seite gekämmt
    if (!hut) { const m = lang ? 11 : 13; for (let i = 0; i < m; i++) { const t = i / (m - 1), s = t < .5 + scheitel * .4 ? -1 : 1, z0 = rr(-.12, .12), zurueck = (o.art === 'vampir' || o.art === 'fremder') && !o.frau, p = [];
        for (let k = 0; k <= 6; k++) { const q = k / 6; if (zurueck) { const a = (t - .5) * 1.75; p.push(SK(a * (1 + q * .35), .66 + q * 1.15, .10 + .12 * Math.sin(q * 3.1))); } else { const a0 = scheitel + s * .08, a1 = s * (lang ? 1.12 + rr(0, .14) : .85) * (.42 + .62 * Math.abs(t - .5) * 2), e1 = lang ? .10 : .50 - Math.abs(t - .5) * .30 + rr(-.05, .08); p.push(SK(a0 + (a1 - a0) * q ** .8 + z0 * (1 - q), 1.25 + (e1 - 1.25) * q ** 1.15, .10 + .09 * Math.sin(q * 3.0) + (lang ? 0 : q * .05))); } }
        (o.straehne != null && (i === 3 || i === 4) ? W : L).lege(p, lang ? .135 : .13, .065, rr(.85, 1.22)); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; L.lege([SK(a, 1.45, .07), SK(a + .2, 1.1, .12), SK(a + .35, .75, .10)], .20, .06, rr(.8, 1.12)); } }
    // Locken vor den Ohren bei langem Haar
    if (lang) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x0 = s * (.80 + i * .05), z0 = .30 - i * .20, e = -.95 - rr(0, .4) - (lang > 1 ? .7 : 0); const p = [SK(s * 1.05, .75, .10), SK(s * 1.12, .25, .10)]; for (let k = 1; k <= 5; k++) { const q = k / 5; p.push([x0 + s * .05 * Math.sin(q * 4 + i), .2 + (e - .2) * q, z0 + .05 * Math.sin(q * 5)]); } L.lege(p, .10, .06, rr(.95, 1.25)); }
    // Bart
    if (o.bart) { const kurz = o.bart < 2; for (let i = 0; i < 17; i++) { const t = i / 16 * 2 - 1, a = t * 1.25, la = (kurz ? .22 : .62) * (1 - .35 * Math.abs(t)) + rr(0, .10), y0 = -.60 - .30 * Math.cos(t * 1.4) + (Math.abs(t) > .7 ? .22 : 0), r = Math.abs(t) > .7 ? .70 : .60, p = []; for (let k = 0; k <= 4; k++) { const q = k / 4; p.push([Math.sin(a) * (r + .04) * (1 - q * .28), y0 - la * q, Math.cos(a) * (r + .10) * (1 + .06 * q) + .03]); } L.lege(p, .095, .06, rr(.8, 1.15)); } for (const s of [-1, 1]) for (let i = 0; i < 2; i++) L.lege([[s * .02, -.35, .93], [s * .14, -.365 - i * .02, .93], [s * .28, -.42 - i * .03, .84], [s * .38, -.56 - (kurz ? 0 : .12), .74]], .055, .045, rr(.9, 1.15)); }
    b.k(7).add(L.geo(), c, 0, M[0], M[1], 0, 0, 0, M[2], M[3], M[4], .03); if (W.p.length) b.add(W.geo(), o.straehne, 0, M[0], M[1], 0, 0, 0, M[2], M[3], M[4], .03);
    // Ohren: bei Menschen rund, bei Vampiren spitz
    if (!lang || o.art === 'vampir') if (!hut && !o.bleich && M[2] < 1) for (const s of [-1, 1]) { b.k(6).add(new THREE.SphereGeometry(1, 8, 6), o.haut ?? 0xc59a7c, s * .136, 1.70, -.004, 0, s * .4, s * -.12, .016, .040, .026, 0); if (o.art === 'vampir') b.add(new THREE.ConeGeometry(1, 1, 6), o.haut ?? 0xd4d0c6, s * .152, 1.745, -.022, -.45, 0, s * -.42, .018, .10, .024, 0); }
    b.k(null);
  }
  // Untergrund unter den Strähnen, damit nirgends Haut durchscheint
  function haarGeo(lang, i) { const g = new THREE.SphereGeometry(1, 40, 24), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), ax = Math.abs(x), linie = .60 - .10 * ax + (ax > .62 ? -(ax - .62) * 2.6 : 0), vorn = z > .02 && y < linie, unten = z <= .02 && y < -.45; const r = vorn || unten ? .72 : 1.06; p.setXYZ(j, x * .80 * r, y * 1.03 * r, (z * .90 - .02) * r); } g.computeVertexNormals(); return g; }
  return { gesicht, straehnen, haarGeo, misch, hx };
};
