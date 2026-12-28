if(window.FIGURFASSUNG!=='?v=31'&&location.search!=='?neu=31')location.replace(location.pathname+'?neu=31');
// Was die großen Gegner hinterlassen: die letzten Sätze des Küsters und das, was die Grubenmutter gefressen hat.
// G.bossTot (geschichte.js) ruft LW.kuester(gegner, fertig) und LW.spinne(gegner, fertig) auf. gegner darf fehlen, etwa nach dem Laden
window.baueLetzte = function (A, G, H) {
  const { szene, ged, du, KAS, kamera, spaeter, folge } = H, { THREE, W, K, P } = A, O = () => A.ort, { Bau, SPH, CON, FM, cyl } = W.bauzeug, hochkant = () => innerHeight > innerWidth;
  // Stellt den Helden mit etwas Abstand vor den Gegner, dorthin, wo Platz ist. Liefert den Winkel vom Gegner zum Helden
  function davor(x, z, d) { const o = O(); let a = Math.atan2(P.x - x, P.z - z); for (const q of [0, .7, -.7, 1.4, -1.4, 2.2, -2.2, 3.1]) if (o.begehbar(o.I(x + Math.sin(a + q) * d), o.J(z + Math.cos(a + q) * d))) { a += q; break; } P.x = x + Math.sin(a) * d; P.z = z + Math.cos(a) * d; P.ry = a + Math.PI; P.v = 0; P.fig.los(); return a; }

  // ---------- Der Küster ----------
  // Er geht in die Knie. Fünf Kerzen gehen aus, eine bleibt ihm für seine letzten Sätze
  function kuester(b, fertig) {
    const o = O(), x = b?.x ?? P.x + Math.sin(P.ry) * 2.6, z = b?.z ?? P.z + Math.cos(P.ry) * 2.6, e = o.person('kuester', 0, x, z, { n: 'Der Küster', stumm: 1, fest: 1 }), kr = o.krone(e.fig), w3 = new THREE.Vector3(); let a = Math.atan2(P.x - x, P.z - z);
    for (const q of [0, .7, -.7, 1.4, -1.4, 2.2, -2.2, 3.1]) if (o.begehbar(o.I(x + Math.sin(a + q) * 2.7), o.J(z + Math.cos(a + q) * 2.7))) { a += q; break; }
    P.x = x + Math.sin(a) * 2.7; P.z = z + Math.cos(a) * 2.7; P.ry = a + Math.PI; P.fig.los(); e.ry = a; e.fig.g.rotation.y = a; e.fig.spiel('knien', { neu: 1 }); e.blick = P; G.fest = true; A.finster(.72);
    const l = o.lampe(x, 2, z, 0xffa850, 0, 6, 0), kopf = () => e.fig.kopf.getWorldPosition(w3), licht = v => { const k = kopf(); Object.assign(l, { x: k.x + Math.sin(a) * .7 + Math.cos(a) * .35, y: k.y + .55, z: k.z + Math.cos(a) * .7 - Math.sin(a) * .35, int: v, color: 0xffa850, aus: v <= .01, wichtig: 9 }); A.lichtNeu(); };
    kr.kl.forEach((q, i) => { if (i) spaeter(.3 + i * .35, () => { q.visible = false; K.hauch(e); licht(3.4 - i * .4); }); }); licht(3.6);
    const hoch = innerHeight > innerWidth, nah = (s, d, h = 0, f = 40) => () => kamera({ p: () => { const k = kopf(); return [k.x + Math.sin(a + s) * d, k.y + h, k.z + Math.cos(a + s) * d]; }, z: () => { const k = kopf(); return [k.x, k.y - (hoch ? .06 : .19), k.z]; }, f: hoch ? f + 16 : f, atem: .004 }), KU_ = (t, s, d, h) => ({ w: 'Der Küster', an: e, t, f: nah(s, d, h) }), DU = t => du(t, () => kamera());
    // Erst ganz: der Riese auf den Knien, davor der Held
    const ganz = (d, h, zh, v) => kamera({ p: () => [x + Math.sin(a + 1.25) * d, h, z + Math.cos(a + 1.25) * d], z: () => [x + Math.sin(a) * v, zh, z + Math.cos(a) * v], f: hoch ? 66 : 46, atem: .004 }); ganz(4.4, 1.5, 1.35, 1.1);
    spaeter(1.9, () => szene([KU_('Endlich dunkel. Danke.', .5, 1.7, .1), KAS('Ludolf. Ich bin es.'), KU_('Herr Graf? Sie haben abgenommen.', -.45, 1.5, .25), DU('Wer hat Aurel damals hereingelassen?'), KU_('Eine Frau. Von innen. Sie hatte so kalte Füße, die Arme.', .35, 1.35, 0), KU_('Hinterher hat sie mir eine Decke gebracht.', .35, 1.15, 0), DU('Welche Frau?'), KU_('Immer sie. Und jedes Mal hat sie …', -.3, 1.0, .05), ged('Er ist aus wie eine Kerze.', () => { K.stille(0); K.hauch(e); kr.kl[0].visible = false; licht(0); e.fig.spiel('tod', { neu: 1 }); ganz(4.0, 1.9, .55, .7); }), KAS('Er war verwirrt. Hinter dem Thron geht es nach oben.')], () => { kamera(); G.fest = false; l.aus = 1; A.finster(0); fertig(); }));
  }
  // ---------- Die Grubenmutter ----------
  // Der Panzer steht offen. Elf Grubenlampen rollen heraus, drei davon brennen noch einen Atemzug lang
  const lampeForm = b => { b.k(8).add(cyl(.052, .060, 12), 0x8a6a34, 0, .025, 0, 0, 0, 0, 1, .05, 1).add(cyl(.050, .050, 12), 0x8a6a34, 0, .148, 0, 0, 0, 0, 1, .022, 1).add(cyl(.018, .046, 12), 0x6d5229, 0, .176, 0, 0, 0, 0, 1, .036, 1).add(new THREE.TorusGeometry(.034, .0045, 6, 16), 0x4b4038, 0, .222, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .78; b.add(cyl(.0042, .0042, 6), 0x4b4038, Math.sin(a) * .046, .094, Math.cos(a) * .046, 0, 0, 0, 1, .09, 1); } b.k(6).add(cyl(.036, .036, 14), 0x2b2417, 0, .094, 0, 0, 0, 0, 1, .088, 1); };
  let sp = null;
  { const a = G.schritt; G.schritt = dt => { a?.(dt); if (sp) spinnenSchritt(dt); }; }
  function spinnenSchritt(dt) {
    const o = O(); if (o.gr !== sp.gr) { sp.f.weg(); sp = null; return; } sp.t += dt; sp.f.anim(dt, 0, sp.t);
    for (const q of sp.l) { const t = sp.t - q.nach; if (t < 0) continue; if (!q.los) { q.los = 1; q.m.visible = true; } if (q.fertig) { if (q.s) q.s.material.opacity = Math.max(0, .75 - (t - q.sek) * .28) * (.8 + .2 * Math.sin(sp.t * 23 + q.nach * 9)); continue; }
      const u = Math.min(1, t / q.sek), v = 1 - (1 - u) * (1 - u); q.m.position.set(q.x0 + (q.x1 - q.x0) * v, Math.max(.055, q.y0 * (1 - u * 2.1) + Math.abs(Math.sin(u * 9.4)) * .22 * (1 - u)), q.z0 + (q.z1 - q.z0) * v); q.m.rotation.set(Math.PI / 2, q.w + v * q.d, 0, 'YXZ'); if (!q.k && u > .45) { q.k = 1; K.klirr(q.m.position); } if (u >= 1) q.fertig = 1; }
  }
  function spinne(b, fertig) {
    const o = O(), x = b?.x ?? P.x + Math.sin(P.ry) * 4, z = b?.z ?? P.z + Math.cos(P.ry) * 4, a = davor(x, z, 3.6), f = W.neu('spinne'), sx = Math.sin(a), sz = Math.cos(a), quer = [sz, -sx], hoch = hochkant();
    // Sie liegt schräg, damit man den offenen Rücken und den Kopf sieht
    f.g.position.set(x, 0, z); f.g.rotation.y = a + .95; f.spiel('leer', { neu: 1 }); for (let i = 0; i < 50; i++) f.anim(.05, 0, i * .05); G.fest = true; if (P.fig.waffe) P.fig.waffe.visible = false;
    const l = Array.from({ length: 11 }, (_, i) => { const w = a + (i - 5) * .16 + Math.sin(i * 7.3) * .08, r = 1.75 + (i * .37 % 1) * 1.0, m = o.mesh(lampeForm, x, .9, z, FM), brennt = i % 4 === 1; m.visible = false; m.castShadow = true; let s = null; if (brennt) { s = W.schein(0xffb050, .55, .75); s.position.y = .10; m.add(s); } return { m, s, x0: x + sx * .4, z0: z + sz * .4, y0: 1.1, x1: x + Math.sin(w) * r, z1: z + Math.cos(w) * r, nach: .25 + i * .21, sek: .9 + (i % 3) * .18, w: i * 1.7, d: 5 + i % 4 * 2 }; });
    sp = { f, l, t: 0, gr: o.gr };
    const licht = o.lampe(x + sx * 1.9 + quer[0] * .8, 1.9, z + sz * 1.9 + quer[1] * .8, 0xffb060, 4.5, 7); Object.assign(licht, { wichtig: 9 }); A.lichtNeu();
    kamera({ p: () => [x + sx * 4.1 + quer[0] * 1.9, .62, z + sz * 4.0 + quer[1] * 1.9], z: () => [x + sx * .9, hoch ? .75 : .62, z + sz * .9], f: hoch ? 62 : 40, atem: .005 }); K.stein?.({ x, z });
    const zaehlen = () => kamera({ p: () => { const k = Math.min(1, (sp ? sp.t - t0 : 1) / 3.2); return [x + sx * 3.0 + quer[0] * (1.0 - k * 2.0), 1.75, z + sz * 3.0 + quer[1] * (1.0 - k * 2.0)]; }, z: () => { const k = Math.min(1, (sp ? sp.t - t0 : 1) / 3.2); return [x + sx * 2.0 + quer[0] * (.9 - k * 1.8), 0, z + sz * 2.0 + quer[1] * (.9 - k * 1.8)]; }, f: hoch ? 58 : 42, atem: .004 }); let t0 = 0;
    spaeter(2.6, () => szene([ged('Aus dem Panzer fallen Grubenlampen. Elf Stück.'), ged('Ich zähle zweimal.', () => { t0 = sp?.t || 0; zaehlen(); }), KAS('Zwischen den Zähnen: mein Ring! Bitte vorher abwischen.')], () => {
      // Der Ring des Hauses Rabenfurt steckt zwischen den Fängen
      const w = new THREE.Vector3(), kopf = f.kopf, r = new Bau(); r.k(8).add(new THREE.TorusGeometry(.036, .0085, 10, 30), 0xb08a3a, 0, 0, 0).k(8).add(SPH, 0x7a0a16, 0, .044, 0, 0, 0, 0, .017, .012, .014); const ring = r.mesh(FM); ring.position.set(.03, -.40, .455); ring.rotation.set(.5, .45, .25); kopf.add(ring); const gl = W.schein(0xff4030, .16, .8); gl.position.set(0, .044, .01); ring.add(gl); ring.getWorldPosition(w); const v = new THREE.Vector3(0, 0, 1).transformDirection(kopf.matrixWorld);
      kamera({ p: () => [w.x + v.x * .8 + v.z * .22, w.y + .16, w.z + v.z * .8 - v.x * .22], z: () => [w.x, w.y + (hoch ? 0 : .02), w.z], f: hoch ? 46 : 32, atem: .003 }); K.funkel?.(w); K.whisper?.({ x: w.x, z: w.z });
      spaeter(2.1, () => { kamera(); licht.aus = 1; G.fest = false; if (P.fig.waffe) P.fig.waffe.visible = true; fertig(); });
    }));
  }
  return { kuester, spinne };
};
