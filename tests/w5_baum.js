// Lösungsweg für „Die hohle Alte“. AB überspringt die Räume davor
const O = V, knips = k => { for (let i = 0; i < 3; i++) n.bild(.05); (window.BILDER ||= {})[k] = n.W.ren.domElement.toDataURL('image/jpeg', .86); };
const H = () => n.G.hohl.stand, blick = (x, z, yaw, pitch = .12) => { P.ry = Math.atan2(x - P.x, z - P.z); n.cv.yaw = yaw ?? P.ry + Math.PI; n.cv.pitch = pitch; n.cv.neu = 1; };
const ab = ['wald', 'wurzel', 'saft', 'decke', 'nest', 'schalen', 'krone', 'herz'].indexOf(AB), feuer = (x, z) => { P.ry = Math.atan2(x - P.x, z - P.z); B.werk('feuer'); B.s(26); };
B.plan = (t, b) => /Hedwig fragt/.test(t) ? b[1] : null; B.kampfT = 0;
if (ab <= 0) { V.starte('welt', 'wald', [21, 12, Math.PI]); B.s(60); blick(V.X(21), V.Zz(7), 0, .02); knips('wald'); B.geh(21, 9); feuer(V.X(21), V.Zz(8)); B.s(40); knips('wald_offen'); B.tu(/Spalt/); B.s(40); log('drin ' + V.id + ' ' + V.rid); }
else V.starte('baum');
if (ab <= 1) { B.s(30); knips('ankunft'); B.s(90); log('Ankunft vorbei ' + !n.G.kam); }
n.S.f.hohlDa = 1; if (n.G.hohl) n.G.hohl.frei();
if (ab <= 3) {
  if (V.rid !== 'wurzel') V.betrete('wurzel', '0'); B.geh(3, 6); feuer(V.X(1), V.Zz(6)); B.s(40); B.tuer(2); knips('decke_eingang'); B.geh(9, 7); blick(V.X(2), V.Zz(7)); knips('decke');
  // Die Hand: warten, bis der Schatten steht, dann weg und zuschlagen
  let wach = 0, k = 0; while (!V.Z.tr['hand:decke'] && k++ < 2400) { const h = H().hand; if (h?.z === 'sucht' && h.t < .5 && !B.b1) { B.b1 = 1; knips('hand_schatten'); } if (h?.z === 'steht') { B.dir(h.x > 0 ? -1 : 1, 0); B.s(); continue; } if (h?.z === 'offen' && h.e) { if (!B.b2) { B.b2 = 1; blick(h.e.x, h.e.z); knips('hand_offen'); } const d = Math.hypot(h.e.x - P.x, h.e.z - P.z); if (d > 2) B.dir(h.e.x - P.x, h.e.z - P.z); else { B.halt(); P.ry = Math.atan2(h.e.x - P.x, h.e.z - P.z); B.hau(); } } else B.halt(); B.s(); } log('Hand tot ' + !!V.Z.tr['hand:decke'] + ' nach ' + (k * .05).toFixed(0) + 's'); if (!V.Z.tr['hand:decke']) B.klar = 0;
  B.halt(); B.s(40); B.truhe(); B.bei('hebel', /Hebel/); B.s(80); log('Gitter ' + V.Z.auf[4]);
}
if (ab <= 4) {
  if (V.rid === 'decke') B.tuer(4); else V.betrete('nest', '4'); B.s(20); knips('nest'); log('Starrer ' + V.fe.length); feuer(V.X(3), V.Zz(5)); B.s(50); knips('nest_feuer'); let k = 0; while (V.fe.some(e => e.art === 'starrer' && e.hp > 0) && k++ < 1200) { const e = V.fe.filter(e => e.hp > 0)[0]; if (P.laehm > 0) { if (!B.b3) { B.b3 = 1; knips('starre'); } if (k % 3 === 0) n.kralle(); B.s(); continue; } const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 2) B.dir(e.x - P.x, e.z - P.z); else { B.halt(); P.ry = Math.atan2(e.x - P.x, e.z - P.z); B.hau(); } B.s(); } B.halt(); log('Starrer übrig ' + V.fe.filter(e => e.hp > 0).length + ' nach ' + (k * .05).toFixed(0) + 's, zu ' + V.zuT); if (V.fe.some(e => e.hp > 0)) B.klar = 0;
  B.s(30); B.geh(4, 8); feuer(V.X(3), V.Zz(7)); B.s(60); log('Kokon ' + n.S.f.kokon); B.truhe(); log('Schlüssel ' + V.Z.k);
}
if (ab <= 6) {
  V.Z.mk = 1; if (AB === 'krone') V.betrete('krone', '5'); else { if (V.rid === 'nest') { B.tuer(4); B.tuer(2); } B.geh(7, 2); B.tuer(5); } B.s(40); knips('krone'); B.geh(8, 8); blick(V.X(4), V.Zz(3)); knips('krone_blick');
  B.geh(7, 7); B.kette('ring', V.ob.filter(o => o.art === 'ring').findIndex(o => o.i === 4)); B.s(20); log('West ' + [V.I(P.x), V.J(P.z)]); B.geh(4, 4, .3); B.werk('ruf'); B.s(40); B.geh(4, 4, .25); B.tu(/Bleib/); B.s(60); log('Platte ' + V.ob.find(o => o.art === 'platte').an); B.geh(5, 5); B.s(10); knips('krone_west');
  B.kette('ring', V.ob.filter(o => o.art === 'ring').findIndex(o => o.i === 8)); B.s(20); log('Mitte ' + [V.I(P.x), V.J(P.z)]); B.geh(9, 7); const r = V.ob.find(o => o.q?.steg); log('Ring da ' + !r.weg); B.kette('ring', V.ob.filter(o => o.art === 'ring').indexOf(r)); B.s(20); log('Ost ' + [V.I(P.x), V.J(P.z)]); knips('krone_ost'); B.bei('hebel', /Hebel/); B.s(30); B.geh(11, 5); B.kette('ring', V.ob.filter(o => o.art === 'ring').findIndex(o => o.i === 8)); B.s(20); B.geh(8, 8, .3); B.s(5); blick(V.X(8), V.Zz(7)); knips('klappe'); B.tu(/Siegel/); B.s(60); for (let k = 0; k < 400 && (n.sz || n.G.kam || n.G.fest); k++) B.s(); log('vor dem Sprung ' + [Math.hypot(P.x - V.X(8), P.z - V.Zz(7)).toFixed(2), JSON.stringify(V.Z.auf), !!n.sz, !!n.G.kam, n.G.fest]); B.tu(/Springen/); const fall = k => { for (let i = 0; i < k; i++) { n.bild(.05); B.s(); } }; fall(20); knips('sprung1'); fall(24); knips('sprung2'); fall(60); if (V.rid !== 'herz') B.klar = 0; log('gelandet ' + V.rid);
}
if (V.rid !== 'herz') V.betrete('herz', '9'); if (ab <= 7) {
  B.s(20); knips('herz_dunkel'); B.s(60); knips('herz_auge'); B.s(50); knips('herz_schrei'); B.s(30); const t0 = B.t; B.gott = true; let treff = 0;
  while (!V.Z.tot && B.t - t0 < 300) { const e = V.boss; if (!e) { B.s(); continue; } const r = H().risse.find(q => q.t > 0 && Math.hypot(q.x - P.x, q.z - P.z) < 1.3), h = H().hand; if (e.ph === 2 && !B.b5) { B.b5 = 1; B.s(20); knips('herz_phase2'); } if (r || h && h.z === 'steht') { const q = r || { x: h.x, z: h.zz }; B.dir(P.x - q.x + .01, P.z - q.z || 1); B.s(3); continue; }
    if (e.z_ === 'offen') { if (!B.b4) { B.b4 = 1; knips('herz_offen'); } const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 2.3) B.dir(e.x - P.x, e.z - P.z); else { B.halt(); P.ry = Math.atan2(e.x - P.x, e.z - P.z); B.hau(); treff++; } B.s(); continue; }
    const o = V.ob.filter(o => o.art === 'knoten' && !o.an).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (!o) { B.s(); continue; } const d = Math.hypot(o.x - P.x, o.z - P.z); if (d > 6) B.dir(o.x - P.x, o.z - P.z); else { B.halt(); if (!(o.dampf > 0) && (B.fT || 0) < B.t) { P.ry = Math.atan2(o.x - P.x, o.z - P.z); B.werk('feuer'); B.fT = B.t + 1; } } B.s(); }
  B.halt(); log('Boss tot ' + !!V.Z.tot + ' nach ' + (B.t - t0).toFixed(0) + 's, Phase ' + V.boss?.ph + ' hp ' + V.boss?.hp); if (!V.Z.tot) B.klar = 0; B.s(60); knips('hedwig'); B.s(260); log('Hedwig ' + S.f.hedwig + ' Herzholz ' + S.f.herzholz + ' Herzen ' + S.herzen + ' Phiolen ' + S.phiolen); if (!S.f.hedwig) B.klar = 0; B.tuer(9); B.s(40); log('draußen ' + V.id + ' ' + V.rid + ' ' + [V.I(P.x), V.J(P.z)]); knips('heraus');
}
