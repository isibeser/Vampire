// Umhang: ein echtes Tuch aus Punkten, das an den Schultern hängt und auf dem Körper aufliegt
import * as THREE from 'three';
import { licht } from './licht.js';
const NX = 23, NY = 21, F = 3, LANG = 1.17;
export class Umhang {
  constructor(szene, knochen, tex, mantel) {
    this.k = knochen; const n = NX * NY; this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.anker = [];
    { // liegt genau auf den Schultern des Mantels: von oben und vorn auf den Stoff gemessen
      const roh = new THREE.Mesh(mantel.clone(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rs = new THREE.Raycaster(), mess = (o, d, gut) => { rs.set(o, d); return rs.intersectObject(roh).map(h => h.point).find(gut); };
      for (let i = 0; i < NX; i++) { const u = i / (NX - 1), a = Math.PI * (-.30 + 1.60 * u), s = Math.sin(a), x = -.112 * Math.cos(a) * (1 + .12 * Math.max(0, -s)), z = -.012 - (s > 0 ? .078 : .100) * s; const p = s < -.35 ? mess(new THREE.Vector3(x, 1.428 + .05 * (s + .81), 1), new THREE.Vector3(0, 0, -1), h => h.z > 0) : mess(new THREE.Vector3(x, 1.8, z), new THREE.Vector3(0, -1, 0), h => h.y < 1.475); const q = p ? p.clone() : new THREE.Vector3(x, 1.44, z); if (s < -.35) q.z += .012; else q.y += .008; if (s >= -.35) q.y = Math.max(q.y, 1.432 + .012 * s); this.anker.push(q); }
      const A = this.anker; for (let k = 0; k < 2; k++) { const c = A.map(q => q.clone()); for (let i = 1; i < NX - 1; i++) A[i].y = Math.max(c[i].y, (c[i - 1].y + c[i].y * 2 + c[i + 1].y) / 4); } }
    this.breit = j => { const v = j / (NY - 1); return (.42 + 1.02 * v ** .62) / (NX - 1); }; this.hoch = LANG / (NY - 1); this.neu = true;
    const mx = (NX - 1) * F + 1, my = (NY - 1) * F + 1; this.mx = mx; this.my = my; const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(mx * my * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(mx * my * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const uv = new Float32Array(mx * my * 2), ix = []; for (let j = 0; j < my; j++) for (let i = 0; i < mx; i++) { uv[(j * mx + i) * 2] = i / (mx - 1); uv[(j * mx + i) * 2 + 1] = j / (my - 1); if (i < mx - 1 && j < my - 1) { const a = j * mx + i; ix.push(a, a + 1, a + mx, a + 1, a + mx + 1, a + mx); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); this.zw = new Float32Array(mx * NY * 3);
    const m = licht(new THREE.MeshStandardMaterial({ name: 'Umhang', color: 0xffffff, map: tex.map, normalMap: tex.normalMap, normalScale: new THREE.Vector2(.6, .6), roughness: .9, side: THREE.DoubleSide }), {
      stoffglanz: [.05, .05, .065],
      farbe: `{ vec2 u = vUvU; float saum = .965 - .030 * abs(sin(u.x * 71.)) * fract(sin(floor(u.x * 71. / 3.14159) * 12.9) * 43758.5) - .035 * pow(fract(sin(floor(u.x * 23.) * 7.7) * 951.1), 5.) * sin(3.14159 * fract(u.x * 23.)); if (u.y > saum) discard; vec3 aussen = diffuseColor.rgb * vec3(.036, .046, .072), innen = diffuseColor.rgb * vec3(.40, .018, .030); diffuseColor.rgb = gl_FrontFacing ? aussen : innen; diffuseColor.rgb *= mix(.55, 1., smoothstep(0., .12, u.y)); }`,
      eck: '{ vec3 nv = normalize(normalMatrix * objectNormal), b = normalize(-mvPosition.xyz); float s = .055 * smoothstep(-.05, .35, dot(nv, b)); vec4 v2 = mvPosition; v2.xyz *= 1. - s / max(.3, length(v2.xyz)); vec4 c2 = projectionMatrix * v2; gl_Position.z = c2.z / c2.w * gl_Position.w; }',
      rau: 'if (!gl_FrontFacing) roughnessFactor = .42;'
    });
    this.netz = new THREE.Mesh(g, m); this.netz.frustumCulled = false; this.netz.castShadow = this.netz.receiveShadow = true; this.netz.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); szene.add(this.netz); this.v = new THREE.Vector3(); this.kaps = [];
  }
  schritt(dt, t, boden, tempo) {
    const { p, q, k } = this, spine = k.spine_03, M = this.M ||= new THREE.Matrix4(); M.multiplyMatrices(spine.knochen.matrixWorld, spine.inv); const a = this.anker.map(x => (this.av ||= this.anker.map(() => new THREE.Vector3()))[this.anker.indexOf(x)].copy(x).applyMatrix4(M));
    if (this.neu) { this.neu = false; const hin = new THREE.Vector3(0, 0, -1).transformDirection(M), re = new THREE.Vector3(1, 0, 0).transformDirection(M); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const o = (j * NX + i) * 3, v = j / (NY - 1); p[o] = q[o] = a[i].x + hin.x * (v * .34 + .10 * Math.min(1, v * 8)) + re.x * (i / (NX - 1) - .5) * (this.breit(j) * (NX - 1) - .35) * .8; p[o + 1] = q[o + 1] = a[i].y - v * LANG * .97; p[o + 2] = q[o + 2] = a[i].z + hin.z * (v * .34 + .10 * Math.min(1, v * 8)) + re.z * (i / (NX - 1) - .5) * (this.breit(j) * (NX - 1) - .35) * .8; } }
    // Körper als Kapseln
    const K = this.kaps; K.length = 0; const w = (n, x, y, z) => { const b = k[n]; return new THREE.Vector3(x, y, z).applyMatrix4(b.inv).applyMatrix4(b.knochen.matrixWorld); }, kn = n => new THREE.Vector3().setFromMatrixPosition(k[n].knochen.matrixWorld);
    K.push([w('spine_03', .09, 1.35, -.02), w('spine_03', -.09, 1.35, -.02), .162], [w('spine_03', .15, 1.385, .0), w('spine_03', -.15, 1.385, .0), .088], [w('spine_02', .06, 1.18, -.01), w('spine_02', -.06, 1.18, -.01), .172], [w('pelvis', .06, 1.0, -.01), w('pelvis', -.06, 1.0, -.01), .188]);
    { const h = kn('thigh_l').add(kn('thigh_r')).multiplyScalar(.5), kk = kn('calf_l').add(kn('calf_r')).multiplyScalar(.5), q = new THREE.Vector3(.07, 0, 0).transformDirection(k.pelvis.knochen.matrixWorld).multiplyScalar(.07); for (const [t_, R] of [[.25, .222], [.62, .262], [1.0, .292]]) { const c = h.clone().lerp(kk, t_); K.push([c.clone().add(q), c.clone().sub(q), R]); } }
    for (const s of ['l', 'r']) { const h = kn('thigh_' + s), kk = kn('calf_' + s), f = kn('foot_' + s); K.push([h, kk, .135], [kk, f, .115], [kn('upperarm_' + s), kn('lowerarm_' + s), .088], [kn('lowerarm_' + s), kn('hand_' + s), .072]); }
    const teil = 2, h = Math.min(dt, .033) / teil, gd = -9.8 * h * h, r = Math.pow(.984, h * 120);
    for (let s = 0; s < teil; s++) {
      for (let o = NX * 3; o < p.length; o += 3) { const x = p[o], y = p[o + 1], z = p[o + 2], n = Math.sin(t * 1.3 + x * 3 + y * 2) * Math.sin(t * .7 + z * 2.1); p[o] += (x - q[o]) * r + n * .5 * h * h; p[o + 1] += (y - q[o + 1]) * r + gd; p[o + 2] += (z - q[o + 2]) * r + n * .4 * h * h; q[o] = x; q[o + 1] = y; q[o + 2] = z; }
      for (let i = 0; i < NX; i++) { p[i * 3] = a[i].x; p[i * 3 + 1] = a[i].y; p[i * 3 + 2] = a[i].z; }
      const zwang = (A, B, l, st) => { const x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, wa = A < NX * 3 ? 0 : 1, wb = B < NX * 3 ? 0 : 1; if (!(wa + wb)) return; const f = (d - l) / d / (wa + wb) * st; p[A] += x * f * wa; p[A + 1] += y * f * wa; p[A + 2] += z * f * wa; p[B] -= x * f * wb; p[B + 1] -= y * f * wb; p[B + 2] -= z * f * wb; };
      for (let it = 0; it < 7; it++) {
        for (let j = 0; j < NY; j++) { const b = this.breit(j); for (let i = 0; i < NX; i++) { const o = (j * NX + i) * 3; if (j) zwang(o - NX * 3, o, this.hoch, 1); if (i) zwang(o - 3, o, b, .8); if (j > 1) { zwang(o - NX * 6, o, this.hoch * 2, .12); } if (i > 1) zwang(o - 6, o, b * 2, .06); if (i && j) zwang(o - NX * 3 - 3, o, Math.hypot(b, this.hoch), .15); } }
        if (it % 2 === 0) for (let o = NX * 3; o < p.length; o += 3) { for (const [A, B, R] of K) { const ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, px = p[o] - A.x, py = p[o + 1] - A.y, pz = p[o + 2] - A.z, u = Math.max(0, Math.min(1, (px * ax + py * ay + pz * az) / (ax * ax + ay * ay + az * az || 1))), dx = px - ax * u, dy = py - ay * u, dz = pz - az * u, d2 = dx * dx + dy * dy + dz * dz; if (d2 < R * R) { const f = R / Math.sqrt(d2 || 1e-6) - 1; p[o] += dx * f; p[o + 1] += dy * f; p[o + 2] += dz * f; } } const b = boden(p[o], p[o + 2]) + .015; if (p[o + 1] < b) { p[o + 1] = b; q[o] += (p[o] - q[o]) * .5; q[o + 2] += (p[o + 2] - q[o + 2]) * .5; } }
      }
    }
    this.zeichne();
  }
  zeichne() {   // aus 23×21 Punkten wird eine glatte Fläche
    const { p, mx, my, zw } = this, P = this.g.attributes.position.array, N = this.g.attributes.normal.array, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let j = 0; j < NY; j++) for (let i = 0; i < mx; i++) { const k = Math.min(NX - 2, i / F | 0), t = i / F - k, r = j * NX, a = (r + Math.max(0, k - 1)) * 3, b = (r + k) * 3, c = b + 3, d = (r + Math.min(NX - 1, k + 2)) * 3; for (let e = 0; e < 3; e++) zw[(j * mx + i) * 3 + e] = cr(p[a + e], p[b + e], p[c + e], p[d + e], t); }
    for (let j = 0; j < my; j++) { const k = Math.min(NY - 2, j / F | 0), t = j / F - k, a = Math.max(0, k - 1) * mx * 3, b = k * mx * 3, c = b + mx * 3, d = Math.min(NY - 1, k + 2) * mx * 3; for (let i = 0; i < mx * 3; i++) P[j * mx * 3 + i] = cr(zw[a + i], zw[b + i], zw[c + i], zw[d + i], t); }
    for (let j = 0; j < my; j++) for (let i = 0; i < mx; i++) { const o = (j * mx + i) * 3, l = i ? o - 3 : o, r = i < mx - 1 ? o + 3 : o, u = j ? o - mx * 3 : o, d = j < my - 1 ? o + mx * 3 : o, ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[d] - P[u], by = P[d + 1] - P[u + 1], bz = P[d + 2] - P[u + 2]; const x = bz * ay - by * az, y = bx * az - bz * ax, z = by * ax - bx * ay, s = 1 / (Math.hypot(x, y, z) || 1); N[o] = x * s; N[o + 1] = y * s; N[o + 2] = z * s; }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
