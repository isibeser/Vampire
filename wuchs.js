if(window.FIGURFASSUNG!=='?v=36'&&location.search!=='?neu=36')location.replace(location.pathname+'?neu=36');
// Gewachsene Räume: aus einem Grundriss werden Rindenwände, Wurzeln, Laubboden und leuchtendes Harz.
// Alles hängt an einer einzigen Verzerrung über den Raum, deshalb reißt nirgends eine Naht auf.
window.baueWuchs = function (THREE, W) {
  const Q = 2.2, TH = 3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, weich = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const zufall = s => () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) & 0xffffff) / 16777216; };

  // ---------- Rauschen ----------
  const streu = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; return (h & 0xffffff) / 16777216; };
  function rausch(x, y, z) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), k = t => t * t * (3 - 2 * t), u = k(x - ix), v = k(y - iy), w = k(z - iz);
    const e = q => lerp(lerp(streu(ix, iy, q), streu(ix + 1, iy, q), u), lerp(streu(ix, iy + 1, q), streu(ix + 1, iy + 1, q), u), v);
    return lerp(e(iz), e(iz + 1), w);
  }
  // Beulen, Rindenfurchen, und nach oben schließt sich der Stamm
  function wachse(x, y, z, H) {
    const oben = weich(0, 2.2, y), grob = .10 + .42 * oben, f = .05 + .13 * oben;
    let dx = (rausch(x * .42, z * .42, y * .3) - .5) * 2 * grob + (rausch(x * 2.3, z * 2.3, y * .22) - .5) * 2 * f;
    let dz = (rausch(x * .42 + 31.7, z * .42 + 9.2, y * .3 + 4.1) - .5) * 2 * grob + (rausch(x * 2.3 + 7.3, z * 2.3 + 51, y * .22 + 2) - .5) * 2 * f;
    const dy = (rausch(x * .9, z * .9, 3) - .5) * (y < .05 ? .10 : .25);
    let g = 1; if (y > 0) { const t = clamp((y - 2.5) / Math.max(1, H - 2.5), 0, 1); g = 1 - .38 * t * t; }
    return [(x + dx) * g, y + dy, (z + dz) * g];
  }

  // ---------- Netz ----------
  class Netz {
    constructor() { this.p = []; this.f = []; this.i = []; this.k = new Map(); this.b = []; }
    neu(x, y, z, f) { this.p.push(x, y, z); this.f.push(f[0], f[1], f[2], f[3] || 0); return this.p.length / 3 - 1; }
    // Rechteck ab o, aufgespannt von u und v, außen ist u x v. Gleiche Punkte werden verschweißt.
    flaeche(o, u, v, nu, nv, H, male) {
      const g = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const a = i / nu, b = j / nv, x = o[0] + u[0] * a + v[0] * b, y = o[1] + u[1] * a + v[1] * b, z = o[2] + u[2] * a + v[2] * b, s = ((Math.round(x * 200) + 16384) * 32768 + Math.round(y * 200) + 16384) * 32768 + Math.round(z * 200) + 16384;
        let n = this.k.get(s); if (n == null) { const q = wachse(x, y, z, H); n = this.neu(q[0], q[1], q[2], male(x, y, z)); this.k.set(s, n); } g.push(n);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; this.i.push(g[a], g[a + 1], g[c + 1], g[a], g[c + 1], g[c]); }
    }
    // Wurzel oder Ranke entlang einer Kurve
    rohr(weg, dicke, ringe, seiten, f, rippen = .18) {
      const basis = this.p.length / 3, k = new THREE.CatmullRomCurve3(weg.map(q => new THREE.Vector3(...q)), false, 'centripetal'), m = new THREE.Vector3(), r = new THREE.Vector3(), q = new THREE.Vector3(1, 0, 0), h = new THREE.Vector3();
      let lang = 0, mitte = 0; const vor = new THREE.Vector3(); for (const t of [.1, .4, .7]) mitte += dicke(t) / 3;
      for (let j = 0; j <= ringe; j++) {
        const t = j / ringe; k.getPoint(t, m); k.getTangent(t, r); q.addScaledVector(r, -q.dot(r)); if (q.length() < .05) q.crossVectors(r, h.set(0, 1, .31)); q.normalize(); h.crossVectors(r, q); const d = dicke(t); if (j) lang += vor.distanceTo(m); vor.copy(m);
        for (let i = 0; i < seiten; i++) { const w = i / seiten * Math.PI * 2, rl = Math.sin(w * 3 + t * 5) * .6 + Math.sin(w * 5 - t * 3) * .4, e = d * (1 + rippen * rl), c = Math.cos(w) * e, s = Math.sin(w) * e, b = .82 + .18 * rl; this.neu(m.x + q.x * c + h.x * s, m.y + q.y * c + h.y * s, m.z + q.z * c + h.z * s, [f[0] * b, f[1] * b, f[2] * b, f[3]]); this.b[this.p.length / 3 - 1] = [Math.abs(2 * i / seiten - 1) * Math.max(.12, Math.PI * mitte / 1.5), lang / 1.8]; }
      }
      for (let j = 0; j < ringe; j++) for (let i = 0; i < seiten; i++) { const a = basis + j * seiten + i, b = basis + j * seiten + (i + 1) % seiten; this.i.push(a, b, b + seiten, a, b + seiten, a + seiten); }
      // Dicke Enden schließen sich rund, sonst sieht man in ein Rohr
      for (const e of [0, 1]) { const d = dicke(e); if (d < .035) continue; k.getPoint(e, m); k.getTangent(e, r); if (!e) r.negate(); const st = basis + e * ringe * seiten, n = this.p.length / 3, v = st * 3, uv = this.b[st] || [0, 0];
        for (let i = 0; i < seiten; i++) { const a = v + i * 3, f3 = (st + i) * 4; this.neu(m.x + (this.p[a] - m.x) * .7 + r.x * d * .5, m.y + (this.p[a + 1] - m.y) * .7 + r.y * d * .5, m.z + (this.p[a + 2] - m.z) * .7 + r.z * d * .5, this.f.slice(f3, f3 + 4)); this.b[n + i] = [(this.b[st + i] || uv)[0], uv[1] + (e ? 1 : -1) * d * .3]; }
        const c = this.neu(m.x + r.x * d * .74, m.y + r.y * d * .74, m.z + r.z * d * .74, this.f.slice(st * 4, st * 4 + 4)); this.b[c] = [uv[0], uv[1] + (e ? 1 : -1) * d * .45];
        for (let i = 0; i < seiten; i++) { const a = st + i, b = st + (i + 1) % seiten, a2 = n + i, b2 = n + (i + 1) % seiten; if (e) this.i.push(a, b, b2, a, b2, a2, a2, b2, c); else this.i.push(b, a, a2, b, a2, b2, b2, a2, c); } }
    }
    tropfen(x, y, z, g) {
      const pr = [[.001, -1.5], [.7, -1], [1, -.2], [.75, .7], [.3, 2], [.001, 3.6]], n = 8, basis = this.p.length / 3;
      for (const [r, h] of pr) for (let i = 0; i < n; i++) { const w = -i / n * Math.PI * 2; this.neu(x + Math.cos(w) * r * g, y + h * g, z + Math.sin(w) * r * g, [1, .7, .35, 1]); }
      for (let j = 0; j < pr.length - 1; j++) for (let i = 0; i < n; i++) { const a = basis + j * n + i, b = basis + j * n + (i + 1) % n; this.i.push(a, b, b + n, a, b + n, a + n); }
    }
    mesh(m) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('farb', new THREE.Float32BufferAttribute(this.f, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(this.p.length / 3 * 2), 2)); g.setIndex(this.i); g.computeVertexNormals();
      const q = new THREE.Mesh(g, m); q.receiveShadow = false; return q;
    }
  }

  // ---------- Werkstoff ----------
  const U = { uPuls: { value: 1 }, uMondOrt: { value: new THREE.Vector3() }, uMondZiel: { value: new THREE.Vector3(0, -1, 0) }, uMondKraft: { value: 0 }, uMondF: { value: new THREE.Color(.42, .60, 1) } }, lader = new THREE.TextureLoader();
  const tex = (n, farbe) => { const t = lader.load(window.RINDENBILD[n]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (farbe) t.colorSpace = THREE.SRGBColorSpace; return t; };
  let M = null;
  function stoff(name, wand, rauh, glut) {
    const m = new THREE.MeshStandardMaterial({ map: tex(name + 'F', 1), normalMap: tex(name + 'N'), roughness: rauh, metalness: 0 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { uHeld: W.U.uHeld, uFrei: W.U.uFrei });
      s.vertexShader = 'attribute vec4 farb;varying vec4 vF;varying vec3 vO,vNO;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
        vF=farb;vec3 wO=(modelMatrix*vec4(position,1.)).xyz;vO=wO;vNO=normalize(mat3(modelMatrix)*normal);
        vec2 wU=${wand ? 'vec2((wO.x-wO.z)/3.2,wO.y/4.2)' : 'wO.xz/3.4'};vMapUv=wU;vNormalMapUv=wU;`);
      s.fragmentShader = 'varying vec4 vF;varying vec3 vO,vNO;uniform float uPuls,uFrei,uMondKraft;uniform vec3 uHeld,uMondOrt,uMondZiel,uMondF;\n' + s.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
          ${wand ? 'if(uFrei>.5&&vO.y>.3){vec3 hd=uHeld-cameraPosition;float hl=length(hd);hd/=hl;float ht=dot(vO-cameraPosition,hd);if(ht<hl-.9&&length(vO-cameraPosition-hd*ht)<mix(.55,1.35,ht/hl)*(.86+.14*sin(vO.x*9.+vO.y*7.+vO.z*8.)))discard;}' : ''}
          diffuseColor.rgb*=vF.rgb;`)
        .replace('#include <emissivemap_fragment>', `{vec3 zM=normalize(vO-uMondOrt);float kM=dot(zM,uMondZiel);
          totalEmissiveRadiance+=diffuseColor.rgb*uMondF*uMondKraft*smoothstep(.945,.985,kM)*max(0.,dot(normalize(vNO),-zM));
          ${glut ? `totalEmissiveRadiance+=vF.a*uPuls*${glut.toFixed(2)}*mix(vec3(1.,.10,.03),diffuseColor.rgb*2.,.45);` : ''}}`);
    };
    m.customProgramCacheKey = () => 'wuchs1' + wand + glut; return m;
  }
  const stoffe = () => M = M || { rinde: stoff('rinde', 1, .86, 0), boden: stoff('boden', 0, .92, 0), harz: stoff('harz', 0, .2, 1.5), tropfen: stoff('harz', 1, .25, .55) };
  const HOLZ = [.85, .78, .70], mal = (f, k) => [f[0] * k, f[1] * k, f[2] * k, f[3] || 0];

  // ---------- Raum ----------
  // m: Zeilen, tuer(c): ist das eine Tür, X/Z: Feldmitte, H: Höhe
  function raum(gr, { m, tuer, X, Z, H, saat }) {
    const h = m.length, w = m[0].length, S = stoffe(), c = (i, j) => m[j]?.[i] ?? '#', offen = (i, j) => c(i, j) !== '#', hb = Q / 2, rinde = new Netz(), boden = new Netz(), harz = new Netz(), holz = new Netz(), tropf = new Netz(), nischen = {}, nische = c => nischen[c] = nischen[c] || [new Netz(), new Netz()], R = zufall(saat | 1), zw = (a, b) => a + (b - a) * R();
    const RI = [[0, -1], [1, 0], [0, 1], [-1, 0]], hz = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (c(i, j) === 'h') hz.push([X(i), Z(j)]);
    const hm = hz.length ? [hz.reduce((a, q) => a + q[0], 0) / hz.length, hz.reduce((a, q) => a + q[1], 0) / hz.length] : null;
    const wandfern = (x, z) => { let b = 9; const i0 = Math.round((x - X(0)) / Q), j0 = Math.round((z - Z(0)) / Q); for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) if (!offen(i, j)) b = Math.min(b, Math.hypot(Math.max(Math.abs(x - X(i)) - hb, 0), Math.max(Math.abs(z - Z(j)) - hb, 0))); return b; };
    const rand = (x, z) => Math.max(Math.abs(x) - (w / 2 - 1) * Q, Math.abs(z) - (h / 2 - 1) * Q, 0); // wie tief steckt man in einer Türnische
    const maleWand = (x, y, z) => { if (y < 0) { const k = .55 * weich(-6, .5, y); return [k, k, k]; } const k = (.45 + .55 * weich(0, 1.3, y)) * (1 - .8 * weich(H * .45, H, y)) * (.75 + .35 * rausch(x * .8, y * .8, z * .8)) * (1 - weich(.2, 1.9, rand(x, z)) * (y <= TH ? 1 : 0)); return [k, k * .97, k * .94]; };
    const maleBoden = (x, y, z) => { const moos = weich(.52, .75, rausch(x * .55, z * .55, 8)), k = (.35 + .65 * weich(0, 1.5, wandfern(x, z))) * (.8 + .3 * rausch(x * 1.7, z * 1.7, 1)) * (1 - weich(.2, 1.9, rand(x, z))); return [k * lerp(1, .62, moos), k * lerp(1, .95, moos), k * lerp(1, .55, moos)]; };
    const maleHarz = (x, y, z) => { const a = Math.hypot(x - hm[0], z - hm[1]), ad = Math.abs(rausch(x * .9, z * .9, 5) - .5) * 2; return [1, .86, .7, (1 - weich(.4, 5.6, a)) * (.45 + .55 * weich(.05, .5, ad))]; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (!offen(i, j)) continue; const f = c(i, j), t = tuer(f), x = X(i), z = Z(j), huelle = t ? nische(f)[0] : rinde;
      if (f !== 'o') (f === 'h' ? harz : boden).flaeche([x - hb, 0, z - hb], [0, 0, Q], [Q, 0, 0], 6, 6, H, f === 'h' ? maleHarz : maleBoden);
      huelle.flaeche([x - hb, t ? TH : H, z - hb], [Q, 0, 0], [0, 0, Q], 6, 6, H, maleWand);
      for (const [dx, dz] of RI) {
        const n = c(i + dx, j + dz), rx = -dz, rz = dx, o = [x + dx * hb - rx * hb, 0, z + dz * hb - rz * hb], u = [rx * Q, 0, rz * Q];
        const auf = (von, bis) => { o[1] = von; huelle.flaeche(o, u, [0, bis - von, 0], 6, Math.round((bis - von) * 2), H, maleWand); };
        if (n === '#') auf(0, t ? TH : H); else if (tuer(n) && !t) auf(TH, H);
        if (f === 'o' && n !== 'o') auf(-6, 0);
      }
    }
    // Stützwurzeln: drei verdrehte Stränge auf Füßen
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (c(i, j) === 's') {
      const x = X(i), z = Z(j), ko = wachse(x, H, z, H);
      for (let s = 0; s < 3; s++) { const a0 = 2.0944 * s + zw(-.3, .3), weg = []; for (let k = 0; k <= 6; k++) { const t = k / 6, a = a0 + t * 3.4, ab = lerp(.34, .2, t); weg.push([lerp(x, ko[0], t) + Math.cos(a) * ab, -.2 + (H + .4) * t, lerp(z, ko[2], t) + Math.sin(a) * ab]); } holz.rohr(weg, t => .36 - .1 * t + .25 * Math.pow(1 - t, 9), 26, 10, HOLZ); }
      for (let s = 0; s < 6; s++) { const a = 1.0472 * s + zw(-.3, .3), l = zw(1.1, 1.9), q = [Math.cos(a), Math.sin(a)], kn = zw(-.35, .35); holz.rohr([[x + q[0] * .15, 1.1, z + q[1] * .15], [x + q[0] * .55, .36, z + q[1] * .55], [x + q[0] * l * .7 - q[1] * kn, .08, z + q[1] * l * .7 + q[0] * kn], [x + q[0] * l - q[1] * kn * .4, -.16, z + q[1] * l + q[0] * kn * .4]], t => lerp(.24, .05, t), 11, 7, mal(HOLZ, .85)); }
    }
    // Wurzeln fassen das Harz ein
    if (hm) { const xs = hz.map(q => q[0]), zs = hz.map(q => q[1]), ax = (Math.max(...xs) - Math.min(...xs)) / 2 + hb, az = (Math.max(...zs) - Math.min(...zs)) / 2 + hb;
      for (let s = 0; s < 26; s++) { const a0 = 6.2832 * s / 26, l = zw(.5, 1), v = zw(-.45, .3), d = zw(.07, .17), weg = []; for (let k = 0; k <= 5; k++) { const t = k / 5, a = a0 + l * t, x = Math.cos(a), z = Math.sin(a), e = Math.pow(Math.pow(Math.abs(x), 14) + Math.pow(Math.abs(z), 14), -1 / 14) + (v + zw(-.12, .12)) / 5; weg.push([hm[0] + x * ax * e, .05 - .22 * Math.pow(Math.abs(2 * t - 1), 4), hm[1] + z * az * e]); } holz.rohr(weg, t => d * (1 - .6 * Math.abs(2 * t - 1)), 18, 7, mal(HOLZ, zw(.6, .95))); } }
    // Türbögen, Wandwurzeln, Harztropfen
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const f = c(i, j); if (f === '#') continue; const x = X(i), z = Z(j);
      if (tuer(f)) { const hin = j === 0 ? [0, 1] : j === h - 1 ? [0, -1] : i === 0 ? [1, 0] : [-1, 0], q = [-hin[1], hin[0]], mx = x + hin[0] * (hb + .1), mz = z + hin[1] * (hb + .1);
        for (let s = 0; s < 3; s++) { const b = 1.12 + .16 * s, o = TH - .1 + .2 * s, v = .08 * (2 - s), u = zw(-.12, .12), P = (a, y) => [mx + hin[0] * v + q[0] * a, y, mz + hin[1] * v + q[1] * a]; nische(f)[1].rohr([P(-b - .35, -.2), P(-b, .9), P(-b + .08 - u, o * .8), P(u, o + .25), P(b - .08 - u, o * .8), P(b, .9), P(b + .35, -.2)], t => .12 + .08 * Math.abs(2 * t - 1), 32, 8, HOLZ); } continue; }
      for (const [dx, dz] of RI) { if (c(i + dx, j + dz) !== '#') continue; const rx = -dz, rz = dx, fx = x + dx * hb, fz = z + dz * hb;
        if (R() < .55) { let s = zw(-.9, .9); const bis = zw(.45, 1) * H, v = zw(.5, 1.1), d = zw(.10, .24), weg = [[fx - dx * v + rx * s, -.12, fz - dz * v + rz * s]]; for (let k = 0; k <= 5; k++) { const p = wachse(fx + rx * s, .15 + bis * k / 5, fz + rz * s, H); weg.push([p[0] - dx * .06, p[1], p[2] - dz * .06]); s = clamp(s + zw(-.5, .5), -1.05, 1.05); } holz.rohr(weg, t => d * (1.05 - .8 * t), 20, 7, mal(HOLZ, zw(.6, 1))); }
        if (R() < .30) { const s = zw(-.9, .9), p = wachse(fx + rx * s, zw(1.2, 3.6), fz + rz * s, H); tropf.tropfen(p[0] - dx * .04, p[1], p[2] - dz * .04, zw(.028, .06)); } } }
    for (const [n, st] of [[rinde, S.rinde], [boden, S.boden], [harz, S.harz], [holz, S.rinde], [tropf, S.tropfen]]) if (n.i.length) gr.add(n.mesh(st));
    // Türnischen und Bögen einzeln, damit sie verschwinden, wenn die Kamera hinter ihnen steht
    for (const k in nischen) { nischen[k] = nischen[k].filter(n => n.i.length).map(n => n.mesh(S.rinde)); gr.add(...nischen[k]); }
    U.uMondKraft.value = hm ? 9 : 0; if (hm) { const o = U.uMondOrt.value.set(hm[0] + 2.5, H - .6, hm[1] - 3.5); U.uMondZiel.value.set(hm[0], 0, hm[1] + 5).sub(o).normalize(); }
    return { harz: hm, nischen };
  }

  // Einzelne Gewächse (hohl.js). f zeichnet in ein Netz, kul ist der Werkstoff der fertigen Kulisse, sonst gilt der eigene.
  // Entlang einer Röhre läuft die Rinde der Länge nach, rundum gespiegelt, damit keine Naht entsteht.
  // Die Rinde klebt am Gewächs und nicht am Raum, sonst liefe sie über eine Hand hinweg, die sich bewegt
  function bau(f, art = 'rinde', kul = null) {
    const n = new Netz(); f(n); if (!kul) return n.mesh(stoffe()[art]);
    const q = n.mesh(kul), p = n.p, m = p.length / 3, uv = new Float32Array(m * 2), c = new Float32Array(m * 3);
    for (let i = 0; i < m; i++) { const b = n.b[i]; uv[i * 2] = b ? b[0] : (p[i * 3] - p[i * 3 + 2]) / 1.5; uv[i * 2 + 1] = b ? b[1] : p[i * 3 + 1] / 2; for (let k = 0; k < 3; k++) c[i * 3 + k] = Math.min(1, n.f[i * 4 + k]); }
    q.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); q.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); return q;
  }

  // Dornen vor einer Tür, quer zur x-Achse
  function dornen(saat = 3) {
    const n = new Netz(), R = zufall(saat), zw = (a, b) => a + (b - a) * R();
    for (let s = 0; s < 13; s++) { const e = s % 2 ? 1 : -1, weg = [], d = zw(.045, .1); for (let k = 0; k <= 5; k++) weg.push([e * lerp(-1.35, 1.35, k / 5), clamp(.2 + 2.6 * s / 13 + zw(-.55, .55), -.05, 2.95), zw(-.35, .35)]); n.rohr(weg, () => d, 22, 6, mal([1.25, .80, .66], zw(.7, 1.1)));
      for (let k = 1; k < 12; k++) { const a = k / 12 * 5, i = Math.min(4, a | 0), t = a - i, p = weg[i].map((v, q) => lerp(v, weg[i + 1][q], t)), r = new THREE.Vector3(zw(-.5, .5), zw(-1, 1), zw(-1, 1)).normalize(); n.rohr([p, [p[0] + r.x * .12, p[1] + r.y * .12, p[2] + r.z * .12], [p[0] + r.x * .26, p[1] + r.y * .26, p[2] + r.z * .26]], t => d * .6 * (1 - t) + .002, 2, 4, [1.7, 1.35, 1.1], 0); } }
    return n.mesh(stoffe().rinde);
  }
  // Doppelschlag eines Herzens, 0 bis etwa 1
  const schlag = (t, proMinute) => { const p = t * proMinute / 60 % 1; return Math.exp(-(((p - .10) / .045) ** 2)) * .7 + Math.exp(-(((p - .27) / .07) ** 2)); };
  stoffe(); // Bilder schon im Titel laden, sonst ist der erste Raum einen Moment lang kahl
  return { raum, dornen, bau, tex, schlag, puls: v => { U.uPuls.value = v; }, TH };
};
