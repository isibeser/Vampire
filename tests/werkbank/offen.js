// node werkbank/offen.js [breite höhe] : hält ein Spiel offen und nimmt Skripte entgegen. Das spart den Start bei jeder Probe.
//   curl -s --data-binary @skript.js 'localhost:8099/NAME?sp=3&h=500'   spielt das Skript (Hilfen wie in szenen.js) und legt ausgabe/bogen_NAME.jpg an
//   curl -s 'localhost:8099/neu?d=verwandlung.js&b=...'                  lädt eine Spieldatei neu (danach das Modul im Skript selbst neu bauen)
const t1 = require('../umgebung.js'), fs = require('fs'), http = require('http'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const w = +(process.argv[2] || 640), h = +(process.argv[3] || 360), PORT = +process.env.PORT || 8099, p = await t1.open({ width: w, height: h }, +process.env.DPR || 1); let sh = [];
  await p.exposeFunction('foto', async t => { const b = await p.screenshot({ type: 'jpeg', quality: 84 }); sh.push([t, b]); });
  const q = fs.readFileSync(t1.hier('szenen.js'), 'utf8'), a = q.indexOf('const n=nachtsiegel,L=[]'), e = q.indexOf('try{await(new Function'), hilf = fs.readFileSync(t1.hier('hilf.js'), 'utf8'), kopf = fs.readFileSync(t1.hier('werkbank/kopf.js'), 'utf8');
  // Fotos erst, wenn die Grafikkarte wirklich fertig ist (wie kopf.js, aber nur einmal eingerichtet)
  await p.evaluate(kopf => { const n = nachtsiegel, R = n.W.ren, gl = R.getContext(), px = new Uint8Array(4), alt = window.foto, roh = n.bild; n.bild = () => { }; n.rohbild = roh; window.foto = async t => { for (let i = 0; i < 6; i++) roh(.06); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); await new Promise(r => setTimeout(r, 15)); return alt(t); }; }, kopf);
  const z = 'await new Promise(r=>setTimeout(r,2500));', rest = kopf.slice(kopf.indexOf(z) + z.length);
  await p.evaluate(src => { window.spiele = new Function('js', 'return(async()=>{' + src + '})()'); }, q.slice(a, e) + `try{await(new Function('n','S','B','W','T','K','bis','go','TX','G','V','P','L','sz','weg','auto','return(async()=>{'+js+'})()'))(n,S,B,W,T,K,bis,go,TX,G,V,P,L,sz,weg,auto)}catch(e){L.push('FEHLER '+e.stack.slice(0,900))}return L.join('\\n')`);
  await new Promise(r => setTimeout(r, 2500));
  http.createServer((f, r) => { let d = ''; f.on('data', x => d += x); f.on('end', async () => { try { const u = new URL(f.url, 'http://x'), name = u.pathname.slice(1);
    if (name === 'neu') { for (const x of u.searchParams.get('d').split(',')) await p.evaluate(s => { (0, eval)(s); }, fs.readFileSync(path.join(__dirname, '../../spiel', x), 'utf8')); return r.end('geladen\n'); }
    if (name === 'ende') { r.end('zu\n'); await p.fin(); process.exit(0); }
    if (name === 'groesse') { await p.setViewportSize({ width: +u.searchParams.get('b'), height: +u.searchParams.get('h') }); return r.end('ok\n'); }
    sh = []; const l = await p.evaluate(js => window.spiele(js), hilf + '\n' + rest + '\n' + d); r.write(l + '\n');
    if (sh.length) { const o = t1.aus('bl_' + name); fs.rmSync(o, { recursive: true, force: true }); fs.mkdirSync(o); sh.forEach(([t, b], i) => fs.writeFileSync(o + '/' + String(i).padStart(3, '0') + '.jpg', b)); execFileSync('python3', [t1.hier('werkbank/bogen.py'), name, u.searchParams.get('sp') || '3', u.searchParams.get('h') || '420']); r.write(sh.map(([t], i) => i + ' ' + t).join(' | ') + '\n'); } r.end(); } catch (x) { r.end('FEHLER ' + x.stack.slice(0, 1200) + '\n'); } }); }).listen(PORT, () => console.log('offen auf ' + PORT));
})();
