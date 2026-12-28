// Hält eine Szene an einer Stelle an und macht dort Bilder aus mehreren Blickwinkeln, um eine Einstellung zu suchen.
//   node tests/werkbank/standbild.js anfang.js bis.js blicke.json name      Alles Pfade. bis.js: Ausdruck, bei dem angehalten wird
// blicke.json: [[[x, y, z], [x, y, z], Öffnung], …] oder als Zeichenkette ein Ausdruck, der so eine Liste ergibt
const t = require('../umgebung.js'), fs = require('fs'), [, , ANF, BIS, BL, NAME] = process.argv, lies = f => fs.readFileSync(f, 'utf8');
(async () => {
  const p = await t.open({ width: +process.env.BREIT || 480, height: +process.env.HOCH || 860 });
  const r = await p.evaluate(async ([anf, bis, bl]) => {
    const n = nachtsiegel, G = n.G, V = n.V, P = n.P, $ = q => document.getElementById(q), warte = ms => new Promise(r => setTimeout(r, ms)); $('nm').value = 'Valerian'; $('ohne').checked = true; $('go').click(); n.stop?.(); await warte(200);
    await (new (Object.getPrototypeOf(async () => { }).constructor)('n', 'G', 'V', 'P', 'warte', anf))(n, G, V, P, warte); const da = new Function('n', 'G', 'V', 'P', 'return ' + bis); let x = 0;
    while (x < 120 && !da(n, G, V, P)) { if (n.modus === 'panel') { [...document.querySelectorAll('#sheet button')].filter(b => !b.disabled)[0].click(); } if (n.sz) { n.weiter(); n.weiter(); } const b = $('tat'); if (!b.hidden) b.click(); n.schritt(.05); x += .05; }
    const l = new Function('n', 'G', 'V', 'P', 'return ' + bl)(n, G, V, P), aus = []; for (const [p_, z, f] of l) { G.kam = c => { c.position.set(...p_); c.lookAt(...z); }; G.fov = f; n.A.cv.neu = 1; for (let i = 0; i < 6; i++) { n.schritt(.0001); n.bild(.04); } aus.push(n.W.ren.domElement.toDataURL('image/jpeg', .88)); } return { x, aus };
  }, [lies(ANF), lies(BIS), lies(BL)]);
  r.aus.forEach((d, i) => fs.writeFileSync(t.aus(`${NAME}_${String(i).padStart(2, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'))); console.log('Halt bei', r.x.toFixed(1), 'Bilder', r.aus.length); await p.fin(); process.exit(0);
})().catch(e => { console.log('FEHLER ' + (e.stack || e).slice(0, 700)); process.exit(2); });
