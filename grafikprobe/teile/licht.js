// Gemeinsames Licht für alles: Kerzengruppen, Mond durch das Fenster, Schatten der Figur
import * as THREE from 'three';
export const NL = 10;
export const U = {
  lOrt: { value: Array.from({ length: NL }, () => new THREE.Vector3()) }, lFarbe: { value: Array.from({ length: NL }, () => new THREE.Vector3()) }, lFlack: { value: new Float32Array(NL).fill(1) },
  lSchl: { value: 0 }, mondR: { value: new THREE.Vector3(1.6, 12, -13).normalize() }, mondF: { value: new THREE.Vector3(.55, .72, 1).multiplyScalar(5.5) },
  fuss: { value: [new THREE.Vector3(0, -9, 0), new THREE.Vector3(0, -9, 0)] }, leib: { value: new THREE.Vector3(0, -9, 0) }, umgeb: { value: new THREE.Vector3(.02, .03, .05) }, umgebU: { value: new THREE.Vector3(.02, .015, .01) }, zeit: { value: 0 }
};
export const KOPF = /* glsl */`
#define NL ${NL}
uniform vec3 lOrt[NL], lFarbe[NL], mondR, mondF, fuss[2], leib, umgeb, umgebU; uniform float lFlack[NL], zeit; uniform int lSchl; varying vec3 vWelt;
float fenster(vec2 q){ float b = .95; if (q.y > 4.6) { float d = q.y - 4.6; b = -1.425 + sqrt(max(0., 5.6406 - d * d)); } float s = smoothstep(b + .03, b - .03, abs(q.x)) * smoothstep(2.5, 2.56, q.y); s *= smoothstep(.035, .075, abs(abs(q.x) - .32)) * smoothstep(.03, .06, abs(q.y - 3.5)) * smoothstep(.03, .06, abs(q.y - 4.55)); return s; }
float mond(vec3 p){ float t = (-9.7 - p.z) / mondR.z; return t < 0. ? 0. : fenster((p + mondR * t).xy); }
float figurSchatten(){
#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
  return receiveShadow ? getShadow(spotShadowMap[0], spotLightShadows[0].shadowMapSize, spotLightShadows[0].shadowIntensity, spotLightShadows[0].shadowBias, spotLightShadows[0].shadowRadius, vSpotLightCoord[0]) : 1.;
#else
  return 1.;
#endif
}`;
const ANFANG = /* glsl */`
vec3 geometryPosition = -vViewPosition, geometryNormal = normal, geometryViewDir = normalize(vViewPosition), geometryClearcoatNormal = vec3(0.);
#ifdef USE_CLEARCOAT
geometryClearcoatNormal = clearcoatNormal;
#endif
vec3 iblIrradiance = vec3(0.), irradiance = vec3(0.), radiance = vec3(0.), clearcoatRadiance = vec3(0.); IncidentLight directLight; float fs = figurSchatten();
vec3 Nw = inverseTransformDirection(normal, viewMatrix), Ng = inverseTransformDirection(nonPerturbedNormal, viewMatrix);
`;
// Raum: Licht ist fertig gerechnet, hier kommen Relief, Glanz, Flackern und der Schatten der Figur dazu
const RAUM = ANFANG + /* glsl */`
float a_ = .0004, b_ = .0004, f_ = .0004, k_ = 0.; vec3 frei_ = vec3(0.);
for (int i = 0; i < NL; i++) { vec3 d = lOrt[i] - vWelt; float e = 1. / (dot(d, d) + .05), w = e * lFarbe[i].x; vec3 l = normalize(d); float g = max(0., dot(Ng, l)), n = max(0., dot(Nw, l)), eg = 1. / (dot(d, d) + .4); a_ += w * g; b_ += w * n; f_ += w * g * lFlack[i]; if (i == lSchl) k_ = w * g;
  float s = i == lSchl ? fs : 1.; frei_ += lFarbe[i] * e * n * lFlack[i];
  if (n > 0. && e > .012) { vec3 lv = normalize((viewMatrix * vec4(l, 0.)).xyz); reflectedLight.directSpecular += lFarbe[i] * eg * n * s * glanz * lFlack[i] * BRDF_GGX(lv, geometryViewDir, normal, material); } }
float relief = clamp(b_ / a_, .25, 1.7), flack = f_ / a_, anteil = k_ / a_;
vec3 Lw = vec3(0.); float mo = mond(vWelt + Ng * .02) * max(0., dot(Ng, mondR));
#ifdef LICHTKARTE
vec3 lk = texture2D(lichtkarte, vLicht).rgb; Lw = lk * lk * lk * 7.8; Lw /= 1. + max(Lw.r, Lw.b) * .22;
float mn = mix(1., clamp(max(0., dot(Nw, mondR)) / max(.2, dot(Ng, mondR)), .4, 1.6), step(.2, mo)); float waerme = smoothstep(.0, .5, (Lw.r - Lw.b) / (Lw.r + .001));
Lw *= mix(mn, relief, max(waerme, .35)) * mix(1., flack, waerme) * (1. - (1. - fs) * anteil * .92 * waerme);
#else
Lw = frei_ * .42 * (.6 + .4 * max(0., Nw.y)) + vec3(.035, .042, .058) * (.7 + .3 * Nw.y) + mondF * mond(vWelt + Nw * .05) * max(0., dot(Nw, mondR)) / 3.14159;
#endif
{ float o = 1.; for (int i = 0; i < 2; i++) { vec3 d = vWelt - fuss[i]; o *= 1. - .72 * exp(-dot(d.xz, d.xz) * 55. - abs(d.y) * 9.); } vec3 d = vWelt - leib; o *= 1. - .38 * exp(-dot(d.xz, d.xz) * 4.5 - abs(vWelt.y - fuss[0].y) * 2.); Lw *= o; }
if (mo > 0.) reflectedLight.directSpecular += mondF * mo * glanz * .5 * BRDF_GGX(normalize((viewMatrix * vec4(mondR, 0.)).xyz), geometryViewDir, normal, material);
irradiance = Lw * PI;
#ifdef USE_ENVMAP
radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * min(1., dot(Lw, vec3(3.)) + .15);
#endif
RE_IndirectDiffuse(irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
RE_IndirectSpecular(radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
`;
// Figur: jede Kerzengruppe beleuchtet sie einzeln, dazu Mond, Umgebung und ein Hauch Gegenlicht
const FIGUR = ANFANG + /* glsl */`
for (int i = 0; i <= NL; i++) { vec3 l; float e;
  if (i == NL) { l = mondR; float m = mond(vWelt); if (m <= 0.) continue; directLight.color = mondF * m * 1.15; }
  else { vec3 d = lOrt[i] - vWelt; e = 1. / (dot(d, d) + .25); l = normalize(d); directLight.color = mix(vec3(dot(lFarbe[i], vec3(.33))), lFarbe[i], .44) * e * lFlack[i] * PI * 1.9 * (i == lSchl ? mix(.14, 1., fs) : .8); }
  directLight.direction = normalize((viewMatrix * vec4(l, 0.)).xyz); directLight.visible = true; float nl = dot(geometryNormal, directLight.direction);
#ifdef HAUT
  vec3 w = vec3(.42, .16, .10); vec3 weich = clamp((vec3(nl) + w) / ((1. + w) * (1. + w)), 0., 1.) - max(0., nl); reflectedLight.directDiffuse += max(vec3(0.), weich) * directLight.color * BRDF_Lambert(material.diffuseColor);
#endif
#ifdef STOFFGLANZ
  { float r = pow(1. - abs(dot(geometryNormal, geometryViewDir)), 3.); reflectedLight.directDiffuse += directLight.color * max(0., nl + .25) * r * STOFFGLANZ * RECIPROCAL_PI; }
#endif
  if (nl > 0.) RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }
irradiance = mix(umgebU, umgeb, .5 + .5 * Nw.y) * PI;
{ float r = pow(1. - max(0., dot(geometryNormal, geometryViewDir)), 3.5); vec3 fl = vec3(.30, .45, .85) * .13 * r * smoothstep(-.2, .8, -Nw.z + .4 * Nw.y); reflectedLight.directDiffuse += fl * min(vec3(1.), material.diffuseColor * 2.5 + .12); }
#ifdef USE_ENVMAP
radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness);
#ifdef USE_CLEARCOAT
clearcoatRadiance += getIBLRadiance(geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness);
#endif
#endif
RE_IndirectDiffuse(irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
RE_IndirectSpecular(radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
`;
/** Material umrüsten. o: { raum, karte, glanz, haut, stoffglanz, uni, kopf, farbe, rau, normal, ende } */
export function licht(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uni || {}); if (o.karte) s.uniforms.lichtkarte = { value: o.karte };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWelt, vRuhe; varying vec2 vUvU; ${o.karte ? 'attribute vec2 uv1; varying vec2 vLicht;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n{ vec4 w_ = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nw_ = instanceMatrix * w_;\n#endif\nvWelt = (modelMatrix * w_).xyz; vRuhe = position; vUvU = uv; ${o.karte ? 'vLicht = uv1;' : ''} } ${o.eck || ''}`);
    let f = s.fragmentShader; const d = (o.karte ? '#define LICHTKARTE\nuniform sampler2D lichtkarte; varying vec2 vLicht;\n' : '') + (o.haut ? '#define HAUT\n' : '') + (o.stoffglanz ? `#define STOFFGLANZ vec3(${o.stoffglanz.map(x => x.toFixed(3))})\n` : '');
    f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + d + 'varying vec3 vRuhe; varying vec2 vUvU;\n' + KOPF + (o.kopf || ''));
    f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.farbe || '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rau || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal || ''));
    f = f.replace('#include <lights_fragment_begin>', (o.raum ? `float glanz = ${(o.glanz ?? 1).toFixed(2)};\n` + RAUM : FIGUR)).replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '');
    f = f.replace('#include <opaque_fragment>', (o.ende || '') + '\nif (!(dot(outgoingLight, vec3(1.)) >= 0.)) outgoingLight = vec3(0.); outgoingLight = min(outgoingLight, vec3(9.));\n#include <opaque_fragment>').replace('#include <dithering_fragment>', o.raum ? 'gl_FragColor.a = 1.;' : o.durch ? '' : 'gl_FragColor.a = 0.;');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => m.name + (o.karte ? 'k' : '') + (o.raum ? 'r' : 'f'); return m;
}
