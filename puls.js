if(window.FIGURFASSUNG!=='?v=38'&&location.search!=='?neu=38')location.replace(location.pathname+'?neu=38');
// Der Puls: Ein roter Faden am oberen Rand zeigt das Herz des anderen, dazu schlägt es hörbar. Er sagt mehr als die Worte.
// freude: schnell, hoch und gleichmäßig. angst: schnell, flach und unruhig. trauer: langsam und schwach. luege: ein Schlag fehlt, dann kommen zwei auf einmal.
window.bauePuls = function (A) {
  const { K, clamp } = A, c = document.getElementById('puls'), x = c.getContext('2d'), TEMPO = 74;
  const ART = { ruhe: { ab: 1, h: .55, un: .02 }, freude: { ab: .54, h: 1, un: .01 }, angst: { ab: .37, h: .34, un: .34 }, trauer: { ab: 1.5, h: .3, un: .04 }, luege: { ab: .74, h: .62, un: .02 }, kalt: { ab: 1.7, h: .14, un: .02 }, leer: { ab: .9, h: .4, un: 0 } };
  const n = { an: 0, art: 'ruhe', t: 0, bis: .3, l: [], z: 0, laut: 1, schlag: 0 }, g = (d, b) => Math.exp(-d * d / (2 * b * b));
  // Ein Schlag: kurzes Eintauchen, die Spitze, Rückschwung, ein weicher Nachhall
  const form = d => -.14 * g(d + .06, .02) + g(d, .02) - .38 * g(d - .05, .024) + .22 * g(d - .19, .05);
  function an(art = 'ruhe', laut = 1) { if (!n.an) { n.l = []; n.t = 0; n.bis = .25; n.z = 0; c.hidden = false; const q = Math.min(2, devicePixelRatio || 1), b = c.clientWidth || 240, h = c.clientHeight || 44; c.width = b * q; c.height = h * q; x.setTransform(q, 0, 0, q, 0, 0); n.b = b; n.h = h; } n.an = 1; n.laut = laut; if (art !== n.art) { n.art = art; n.z = 0; n.bis = Math.min(n.bis, n.t + .35); } }
  function aus() { n.an = 0; n.hand = 0; n.art = 'ruhe'; c.hidden = true; }
  function schlag() {
    const a = ART[n.art]; n.z++; let ab = a.ab * (1 + (Math.random() * 2 - 1) * a.un), h = a.h * (1 + (Math.random() * 2 - 1) * a.un * .8); if (n.art === 'luege') { const q = n.z % 5; if (q === 3) ab = a.ab * 2.5; if (q === 4) ab = .23; }
    n.l.push([n.t, h]); if (n.l.length > 24) n.l.shift(); n.bis = n.t + ab; n.schlag = 1; if (n.laut) K.heart(clamp(h * 1.05, .22, 1.05) * n.laut);
  }
  function schritt(dt) { if (!n.an) return; n.t += dt; n.schlag = Math.max(0, n.schlag - dt * 4); if (!n.hand && n.t >= n.bis) schlag(); male(); }
  // Beim Tanz gibt der Tanz den Schlag vor
  function stoss(h) { n.l.push([n.t, h]); if (n.l.length > 24) n.l.shift(); n.schlag = 1; K.heart(clamp(h * 1.1, .3, 1.1)); }
  function male() {
    const m = n.h * .62, H = n.h * .54, l = n.l; x.clearRect(0, 0, n.b, n.h); const v = x.createLinearGradient(0, 0, n.b, 0); v.addColorStop(0, '#c0203000'); v.addColorStop(.3, '#c02030'); v.addColorStop(1, '#ff5a62');
    const zug = () => { x.beginPath(); for (let p = 0; p <= n.b; p += 1.5) { const t = n.t - (n.b - p) / TEMPO; let y = Math.sin(t * 2.1) * .015; for (const [z, h] of l) { const d = t - z; if (d > -.2 && d < .5) y += form(d) * h; } p ? x.lineTo(p, m - y * H) : x.moveTo(p, m - y * H); } x.stroke(); };
    x.strokeStyle = v; x.lineJoin = 'round'; x.globalAlpha = .28; x.lineWidth = 6; zug(); x.globalAlpha = 1; x.lineWidth = 2; zug(); x.fillStyle = '#ffd9d2'; x.beginPath(); let y = 0; for (const [z, h] of l) { const d = n.t - z; if (d < .5) y += form(d) * h; } x.arc(n.b - 2.5, m - y * H, 2.4 + n.schlag * 1.6, 0, 7); x.fill();
  }
  return { an, aus, schritt, stoss, n, ART };
};
