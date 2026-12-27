// Notenblätter für K.musik: [Sekunden je Schlag, Spuren]
const STUECK = (() => { const H = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 }, t = n => { if (n === '-') return 0; if (/^[\d.]+$/.test(n)) return +n; const [, a, v, o] = n.match(/^([A-H])([#b]?)(\d)$/); return 440 * 2 ** ((H[a] + (v === '#') - (v === 'b') + (+o - 4) * 12 - 9) / 12); }, S = (a, l) => [a, l.trim().split(/\s+/).map(t)];
  return {
    // s Spieluhr (leiert), o tiefe Stimme, y Tontraube aus Streichern, a Friedhofsorgel, r Sog rückwärts, z Bogen auf Blech, m Metall, d Trommel, u Pauke, k Holz, b Blech, g Glas, w Wasserphon, h Horn, p gezupfter Bass, q Knarren
    // Rabenfurt am Tag: ein Dorfwalzer, dem jemand ein paar Zähne gezogen hat
    dorf: [.43, [S('p', 'D2 - - - - - Ab2 - - - - - G2 - - - - - A2 - - Eb2 - -'), S('s', 'D5 - F5 E5 - - - - Ab4 C5 - - Hb4 - D5 C#5 - - - - - - - - D5 - A5 Ab5 - - F5 - - D5 - C5 - - - Hb4 A4 - - - Eb5 - - -'), S('q', '- - - - - - - - - - - - - - - - - - - - - 1 - - - - - - - - - - - - - - - - - - -')]],
    // Kohlenfest in Dornhag: ein Stampftanz, den Kaspar immer wieder von vorn spielt
    fest: [.2, [S('p', 'D2 - A2 - D2 - A2 - G2 - D3 - A2 - E2 - D2 - A2 - D2 - A2 - C3 - G2 - D2 - D2 -'), S('s', 'D5 F5 A5 - A5 G5 F5 E5 G5 - Hb5 A5 G5 - E5 - D5 F5 A5 - C6 A5 F5 D5 E5 G5 E5 C5 D5 - - -'), S('k', '.7 - .3 .3 .7 - .3 - .7 - .3 .3 .7 .3 .3 .3')]],
    dorfN: [.74, [S('o', 'D2 - - - - - - - - - - - Ab1 - - - - - - - - - - -'), S('y', '- - - - - - - - - - - - - - - - 311 - - - - - - - - - - - - - - - - - - - - - - -'), S('s', '- - - - D5 - F5 - E5 - - - - - - - - - - - - - Ab4 - - - - - - - - - - - - - - - -'), S('w', '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - 415 - - - - - - - - -')]],
    wald: [.62, [S('o', 'E2 - - - - - - - - - - - - - - - F2 - - - - - - - - - - - - - - -'), S('y', '- - - - - - - - 233 - - - - - - - - - - - - - - - - - - - - - - - - - - - - - 247 - - - - - - - - - -'), S('w', '- - - - - - - - - - - - - - - - - - - 370 - - - - - - - - - - - - - - - 554 - - - -'), S('k', '- - - - - - - - - - - - - .5 .3 - - - - - - - - .4 - - - - - - - - - - -')]],
    moor: [.66, [S('o', 'C2 - - - - - - - - - - - F#1 - - - - - - - - - - -'), S('y', '277 - - - - - - - - - - - - - - - - - - - - - 294 - - - - - - - - - - - - - -'), S('w', '- - - - - - - - - 466 - - - - - - - - - - - - - - 330 - - - - -'), S('s', '- - - - - - - - - - - - - - - - - - - - - - - - - - - Eb5 - D5 - - - - - - - - - - - Hb4 - - - - - -')]],
    // Burg Rabenfurt: Kasimirs Walzer, wie ihn eine Orgel spielt, die unter Wasser steht
    burg: [.56, [S('a', 'D2 - - - - - G1 - - A1 - - Hb1 - - G1 - - A1 - - - - -'), S('c', '- - A3 - - F4 - - Hb3 - - C#4 - - D4 - - Hb3 - - C#4 - - Eb4'), S('s', 'A5 - - F5 - - - - - E5 - - F5 - - - - Hb4 E5 - - - - - - - - - - - Ab5 - - G5 - F5 - - - - - - D5 - - - - -')]],
    haus: [.56, [S('s', 'F5 - A5 - C6 - A5 - G5 - Hb5 - A5 - - - F5 - D5 - C5 - - - - - - - - - - -'), S('g', 'F3 - - - - - - - C3 - - - - - - - D3 - - - - - - - C3 - - - - - - -'), S('q', '- - - - - - - - - - - - - - - - - - - - - - - - - - 1 - - - - - - - - - - - - - - - - - -')]],
    hausN: [.8, [S('o', 'D2 - - - - - - - - - - - - - - -'), S('s', '- - - - F5 - A5 - - - - - - - - - - - - - - - - - G5 - - - - - - - - -'), S('q', '- - - - - - - - - - 1 - - - - - - - - - -')]],
    kampf: [.158, [S('u', '58 - - 58 - - 58 - - 58 - 55 - -'), S('d', '- - 98 - 98 - - - 98 - - - 104 104'), S('z', '- - - - - - - - - - - - - - - - - - - - - - - - - - - - 1 - - - - - - - - - - - - -'), S('b', '- - - - - - - 116.5 - - - 123.5 - - - - - - - - - 110 - - - - - 103.8')]],
    // Schlacht: Marsch mit Hörnern, die sich nicht einig sind
    krieg: [.195, [S('u', '62 - - - 62 - 62 - 58 - - - 58 - 58 58'), S('k', '.8 - .4 .4 .8 - .4 - .8 - .4 .4 .8 .4 .4 .4'), S('h', 'D3 - - - - - F3 - E3 - - - - - - - D3 - - - - - Ab3 - G3 - F3 - E3 - - - Eb3 - - - A3 - Ab3 - F3 - - - E3 - C3 - C#3 - - - - - - - - - - - - - - -'), S('y', '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - 294 - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -')]],
    gruft: [.58, [S('a', '73.4 - - - - - - - - - - - - - 69.3 - - - - - - - - - - -'), S('y', '- - - - - - - 208 - - - - - - - - - - - - - - - - - - 220 - - - - - - - - - -'), S('m', '- - - - - - - - - - - 1 - - - - - - - - - - - - - - 1 - - 1 - - - - - - - - - - - -'), S('w', '- - - - - - - - - - - - - - - - - - 311 - - - - - - - - - - - - - - - - - -')]],
    mine: [.52, [S('o', '65.4 - - - - - - - - - 61.7 - - - - - - - - -'), S('m', '- - - - 1 - - 1 - - - - - - - - 1 - - - - - 1 - -'), S('r', '- - - - - - - - - - - - - - - - - - - - - - - - - - 1 - - - - - - - - - - - - - -'), S('y', '- - - - - - - - - - - - 185 - - - - - - - - - - - - - - - - - - - - - -')]],
    brunnen: [.5, [S('w', '- - - 554 - - - - - - - - 392 - - - - - - - - - - - 740 - - - - - - - -'), S('o', '- - - - - - - - - - - - 123.5 - - - - - - - - - - - - - - -'), S('s', '- - - - - - - - 880 - 830.6 - - - - - - - - - - - - 622.3 - - - - - - - - - - -'), S('y', '- - - - - - - - - - - - - - - - - - - 311 - - - - - - - - - - - - - - - - - - -')]],
    altar: [.5, [S('a', '73.4 - - - - - - - - - - 69.3 - - - - - - - - -'), S('y', '- - - 277 - - - - - - - - - - - - - - - 294 - - - - -'), S('z', '- - - - - - - - - - - - - - - 1 - - - - - - - - - - - - - - -')]],
    // Die hohle Alte: ein Holzkörper, der atmet, und ein Kinderlied, das nicht mehr ganz passt
    wurzel: [.72, [S('o', 'C2 - - - - - - - - - - - - - - - H1 - - - - - - - - - - - - - - -'), S('q', '- - - - - 1 - - - - - - - - - - - - - - - - - - 1 - - - - - - - - - - -'), S('y', '- - - - - - - - - - - 208 - - - - - - - - - - - - - - - - - 220 - - - - - - - -'), S('s', '- - - - - - - - G5 - E5 - G5 - - - F5 - D5 - - - - - - - - - - - - - - - Eb5 - - - - - - -')]],
    schrein: [.66, [S('a', '55 - - - - - - - - - 58.3 - - - - - - -'), S('g', '- - - - 220 - 233.1 - - - - - - - - - 174.6 - - - - - - - - - 207.7 - - - - - - - - -'), S('y', '- - - - - - - - - - - - - - 233 - - - - - - - - - - - - - - - - - - -')]],
    boss: [.15, [S('u', '55 - - 55 - 55 - - 51.9 - - 51.9 - -'), S('d', '- - 110 - - - 104 - - 110 - - 98 98'), S('b', '- - - - - - - - - - 146.8 - - 155.6 - - - - - - - - - - 138.6 - - 164.8'), S('y', '277 - - - - - - - - - - - - - - - - - - - - - - - - - - - 294 - - - - - - - - - - - - - - - - - - - - - - - - - - -'), S('z', '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - 1 - - - - - - - - - - - - - -')]]
  }; })();
// Ton: alles wird live erzeugt. Wichtig fürs iPhone: Wiedergabe-Modus, damit der Stummschalter nicht greift,
// und Klänge oberhalb von etwa 200 Hz, weil der kleine Lautsprecher tiefere Töne kaum wiedergibt.
window.Klang = (() => {
  let ac, out, dry, hall, nb, lay = {}, soft = false, an = false, ruhe = 1, hoerer = { x: 0, z: 0, yaw: 0 }, stumm, dumpfF = null, dumpfV = 0, traube = [], steig = [], steigP = 0, spann = 0, stimmung = '', ereT = 3, letzteE = '';
  const now = () => ac.currentTime, R = Math.random, pick = a => a[R() * a.length | 0];
  function wav() { const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), s = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0)); s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44); let t = ''; b.forEach(q => t += String.fromCharCode(q)); return 'data:audio/wav;base64,' + btoa(t); }
  function start(ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; else if (!ctx && !stumm && /iP(hone|ad|od)/.test(navigator.userAgent)) { stumm = document.createElement('audio'); stumm.src = wav(); stumm.loop = true; stumm.setAttribute('playsinline', ''); stumm.play().catch(() => { }); } } catch (e) { }
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC && !ctx) return;
    ac = ctx || new AC(); if (!ctx) ac.resume(); an = true;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .22;
    out = ac.createGain(); out.gain.value = 1.9; dumpfF = ac.createBiquadFilter(); dumpfF.type = 'lowpass'; dumpfF.frequency.value = 19000; dumpfF.Q.value = .4; out.connect(dumpfF); dumpfF.connect(comp); const grenze = ac.createWaveShaper(), ku = new Float32Array(1025); for (let i = 0; i < 1025; i++) ku[i] = Math.tanh((i / 512 - 1) * 1.6) * .9; grenze.curve = ku; comp.connect(grenze); grenze.connect(ac.destination); dry = ac.createGain(); dry.connect(out);
    nb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
    const ir = ac.createBuffer(2, ac.sampleRate * 3.6, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let v = 0; for (let i = 0; i < q.length; i++) { const f = i / q.length; v += ((R() * 2 - 1) - v) * (.85 - .72 * f); q[i] = v * Math.pow(1 - f, 2.7) * 1.25; } }
    const cv = ac.createConvolver(); cv.buffer = ir; hall = ac.createGain(); hall.gain.value = .22; dry.connect(hall); hall.connect(cv); cv.connect(out);
    const layer = (n, v) => { const g = ac.createGain(); g.gain.value = v; g.connect(out); lay[n] = g; return g; };
    const rausch = (z, type, f, q, lfo, tiefe) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (lfo) { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = lfo; g.gain.value = tiefe; l.connect(g); g.connect(b.frequency); l.start(); } s.connect(b); b.connect(z); s.start(0, R() * 2); };
    const w = layer('wind', .1); rausch(w, 'bandpass', 420, 2.2, .07, 210); rausch(w, 'bandpass', 950, 9, .11, 330);
    const rg = layer('regen', 0); rausch(rg, 'highpass', 1700, .3); rausch(rg, 'bandpass', 700, .5);
    const g = layer('gruft', 0); rausch(g, 'bandpass', 210, 5, .05, 70); rausch(g, 'lowpass', 160, 1);
    const ton = (z, type, f, v, det, trem) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det || 0; a.gain.value = v; if (trem) { const l = ac.createOscillator(), h = ac.createGain(); l.frequency.value = trem; h.gain.value = v * .8; l.connect(h); h.connect(a.gain); l.start(); } o.connect(a); a.connect(z); o.start(); };
    // Grundton: zwei Lagen, die gegeneinander schweben. Die Schwebung ist das Unbehagen.
    const dr = layer('dunkel', .06), df = ac.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 460; df.Q.value = 3; df.connect(dr); [55, 56.1, 58.3, 82.4, 87.3, 116.5, 123.5].forEach((f, i) => ton(df, 'sawtooth', f, .3 / (1 + i * .28), 0, .04 + i * .027)); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .031; lg.gain.value = 240; l.connect(lg); lg.connect(df.frequency); l.start();
    // Angst: acht Bögen, die nie denselben Ton treffen und langsam aneinander vorbeikriechen
    const an_ = layer('angst', 0), af = ac.createBiquadFilter(); af.type = 'bandpass'; af.frequency.value = 1150; af.Q.value = .6; af.connect(an_); [466.2, 480, 493.9, 508, 523.2, 698.5, 719, 740, 987.8, 1016].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), h = ac.createGain(), t2 = ac.createOscillator(), h2 = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; l.frequency.value = .03 + R() * .06; h.gain.value = 70; l.connect(h); h.connect(o.detune); t2.frequency.value = 6 + R() * 5; h2.gain.value = .05; t2.connect(h2); g.gain.value = .085; h2.connect(g.gain); o.connect(g); g.connect(af); o.start(); l.start(); t2.start(); });
    // Der Ton, der immer steigt und nie ankommt
    const sg = layer('steig', 0), sf = ac.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 1500; sf.connect(sg); for (let i = 0; i < 7; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.type = i % 2 ? 'triangle' : 'sawtooth'; g.gain.value = 0; o.connect(g); g.connect(sf); o.start(); steig.push([o, g]); }
    // Knistern wie von einer alten Walze
    const kb = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate), kd = kb.getChannelData(0); for (let i = 0; i < 95; i++) { const p = R() * (kd.length - 900) | 0, v = R() ** 3 * .9 + .06, n = 20 + R() * 130 | 0; for (let j = 0; j < n; j++) kd[p + j] += (R() * 2 - 1) * v * (1 - j / n); } const ks = ac.createBufferSource(), kg = layer('knistern', 0), kf = ac.createBiquadFilter(); ks.buffer = kb; ks.loop = true; kf.type = 'highpass'; kf.frequency.value = 900; ks.connect(kf); kf.connect(kg); ks.start();
    // Chor
    const ch = layer('chor', 0); for (const [f, v] of [[220, .1], [261.6, .08], [311.1, .08], [329.6, .05]]) for (const [fo, q] of [[620, 7], [1050, 9]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fo; b.Q.value = q; b.connect(ch); ton(b, 'sawtooth', f, v * 4, R() * 12 - 6, .13 + R() * .1); }
  }
  const ziel = (n, v, t = .8) => { if (an && lay[n]) lay[n].gain.setTargetAtTime(v * ruhe, now(), t); };
  // Rauheit: schnelles Zittern der Lautstärke zwischen 30 und 150 Hz. Das hören Menschen als Schrei, auch wenn niemand schreit.
  function rau(f0, f1, dur, vol, hz = 70, delay = 0, z, type = 'sawtooth') { if (!an) return; const o = ac.createOscillator(), g = ac.createGain(), m = ac.createOscillator(), mg = ac.createGain(), am = ac.createGain(), t = now() + delay; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); m.type = 'square'; m.frequency.setValueAtTime(hz, t); m.frequency.linearRampToValueAtTime(hz * (.7 + R() * .7), t + dur); mg.gain.value = .45; am.gain.value = .55; m.connect(mg); mg.connect(am.gain); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + dur * .55); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(am); am.connect(g); g.connect(z || dry); o.start(t); m.start(t); o.stop(t + dur + .05); m.stop(t + dur + .05); }
  // Eine Tontraube, die anschwillt und wieder verschwindet, ohne sich aufzulösen
  function schwell(f, dur, vol, delay = 0, z, n = 6) { if (!an) return; const t = now() + delay, g = ac.createGain(), b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f * 1.4, t); b.frequency.linearRampToValueAtTime(f * 4, t + dur * .6); b.frequency.linearRampToValueAtTime(f * 1.6, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .55); g.gain.linearRampToValueAtTime(.0001, t + dur); b.connect(g); g.connect(z || dry); for (let i = 0; i < n; i++) { const o = ac.createOscillator(); o.type = 'sawtooth'; const q = f * 2 ** ((i * .9 + R() * .4) / 12); o.frequency.setValueAtTime(q, t); o.frequency.linearRampToValueAtTime(q * (1 + (R() - .4) * .05), t + dur); const og = ac.createGain(); og.gain.value = .22; o.connect(og); og.connect(b); o.start(t); o.stop(t + dur + .1); } }
  // Tiefer Atem unter allem: schwillt an, steht, sinkt ab
  function brumm(f, dur, vol, z) { if (!an) return; const t = now(), g = ac.createGain(), b = ac.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = 5; b.frequency.setValueAtTime(140, t); b.frequency.linearRampToValueAtTime(620, t + dur * .45); b.frequency.linearRampToValueAtTime(150, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .4); g.gain.linearRampToValueAtTime(.0001, t + dur); b.connect(g); g.connect(z || dry); for (const [m, v] of [[1, .4], [1.013, .4], [1.059, .22], [2.003, .2], [3.01, .1]]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * m, t); o.frequency.linearRampToValueAtTime(f * m * .982, t + dur); a.gain.value = v; o.connect(a); a.connect(b); o.start(t); o.stop(t + dur + .1); } }
  // Wasserphon: angestrichenes Metall mit Wasser darin, die Töne biegen sich
  function phon(f, dur, vol, delay = 0, z) { for (const [m, v] of [[1, 1], [1.47, .7], [2.09, .6], [2.56, .4], [3.39, .3], [4.1, .2]]) { const b = 1 + (R() - .5) * .16; tone('sine', f * m, f * m * b, dur * (.6 + R() * .5), vol * v, delay + R() * .15, .12 + R() * .3, z); tone('sine', f * m * 1.012, f * m * b * .97, dur * .7, vol * v * .6, delay + R() * .3, .2, z); } noise('bandpass', f * 5, f * 7, 14, dur * .7, vol * .8, delay, .4, z); }
  function metall(vol = 1, z, delay = 0) { const f = 70 + R() * 90; for (const m of [1, 2.32, 3.87, 5.13, 6.7, 9.2]) tone('square', f * m, f * m * .985, 1.8 / Math.sqrt(m), .045 * vol, delay, .003, z); noise('bandpass', 900 + R() * 900, 300, 2.5, .5, .4 * vol, delay, .003, z); noise('lowpass', 300, 60, 1, .7, .7 * vol, delay, .004, z); }
  function schleifen(vol = 1, z, delay = 0, dur = 1.6) { const f = 500 + R() * 700; for (let i = 0; i < 4; i++) rau(f * (1 + i * .53), f * (1.1 + i * .6) * (.8 + R() * .5), dur, .03 * vol, 24 + R() * 20, delay + R() * .1, z); noise('bandpass', f * 2, f * 3.4, 9, dur, .22 * vol, delay, .3, z); }
  // Position: {x,z} macht den Klang gerichtet und leiser mit der Entfernung
  function ort(p) { if (!p) return dry; const g = ac.createGain(), dx = p.x - hoerer.x, dz = p.z - hoerer.z, d = Math.hypot(dx, dz), pan = (dx * Math.cos(hoerer.yaw) - dz * Math.sin(hoerer.yaw)) / Math.max(d, 1) * .9; g.gain.value = 1 / (1 + d * .07); if (ac.createStereoPanner) { const s = ac.createStereoPanner(); s.pan.value = pan; g.connect(s); s.connect(dry); } else g.connect(dry); return g; }
  function tone(type, f0, f1, dur, vol, delay = 0, att = .01, z) {
    if (!an) return; const o = ac.createOscillator(), g = ac.createGain(), t = now() + delay; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(z || dry); o.start(t); o.stop(t + dur + .05);
  }
  function noise(type, f0, f1, q, dur, vol, delay = 0, att = .01, z) {
    if (!an) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = now() + delay; s.buffer = nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(z || dry); s.start(t, R() * 2); s.stop(t + dur + .05);
  }
  // Stimme: Sägezahn durch zwei Formanten
  function stimme(f0, f1, dur, vol, form, delay = 0, z) { if (!an) return; const o = ac.createOscillator(), g = ac.createGain(), t = now() + delay, v = ac.createOscillator(), vg = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur); v.frequency.value = 6; vg.gain.value = f0 * .02; v.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t + dur); for (const [f, q, k] of form) { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; bg.gain.value = k; o.connect(b); b.connect(bg); bg.connect(g); } g.connect(z || dry); o.start(t); v.start(t); o.stop(t + dur + .1); v.stop(t + dur + .1); }
  const AH = [[800, 6, 3], [1250, 8, 2], [2900, 9, 1]], OH = [[480, 7, 3], [850, 8, 2], [2600, 9, .6]];
  const LIED = [[659.3, 0], [587.3, .5], [523.3, 1], [587.3, 1.5], [659.3, 2], [784, 2.5], [622.3, 3.2], [587.3, 4], [523.3, 4.5], [587.3, 5], [493.9, 5.6], [523.3, 6.9]];
  const O = p => an ? ort(p) : null;
  return {
    start, set soft(v) { soft = v; }, pause() { ac && ac.suspend?.(); }, resume() { ac && ac.state !== 'running' && ac.resume?.(); }, get laeuft() { return !!ac && ac.state === 'running'; },
    hoere(x, z, yaw) { hoerer = { x, z, yaw }; },
    welt(o) { for (const k in o) ziel(k, o[k]); }, stille(v) { ruhe = v; if (an) { for (const k in lay) lay[k].gain.setTargetAtTime(v < .5 ? 0 : lay[k].gain.value, now(), .25); } }, hall(v) { hall && hall.gain.setTargetAtTime(v, now(), .5); },
    step(v = 1, art = 'erde', p) { const z = O(p); if (art === 'holz') { noise('bandpass', 380, 180, 3, .1, .5 * v, 0, .005, z); tone('sine', 150, 90, .08, .25 * v, 0, .004, z); } else if (art === 'stein') { noise('bandpass', 1400, 700, 2, .07, .3 * v, 0, .003, z); noise('lowpass', 500, 200, 1, .1, .3 * v, 0, .004, z); } else { noise('bandpass', 850, 380, 1.1, .13, .34 * v, 0, .02, z); noise('highpass', 2600, 3500, 1, .07, .05 * v, .03, .01, z); } },
    creak(p) { const z = O(p), a = 170 + R() * 90; for (let i = 0; i < 5; i++) tone('sawtooth', a * (1 + i * .1), a * (1.12 + i * .13), .09, .16, i * .075, .02, z); noise('bandpass', 700, 1200, 8, .4, .3, 0, .1, z); },
    door(p) { const z = O(p); for (let i = 0; i < 12; i++) tone('sawtooth', 210 + i * 12 + R() * 40, 250 + i * 14, .1, .1, i * .09, .02, z); noise('lowpass', 500, 90, 1, .3, .8, 1.15, .005, z); },
    knock(n = 3, p) { const z = O(p); for (let i = 0; i < n; i++) { noise('lowpass', 900, 200, 2, .12, .9, i * .42, .003, z); tone('sine', 190, 95, .13, .6, i * .42, .003, z); } },
    heart(v = 1) { tone('triangle', 190, 70, .09, .22 * v); tone('sine', 95, 48, .16, .9 * v); noise('lowpass', 330, 90, 1, .1, .5 * v); tone('sine', 84, 42, .18, .7 * v, .21); noise('lowpass', 260, 80, 1, .1, .35 * v, .21); },
    atem(v = 1) { noise('bandpass', 1100, 1700, 2, .55, .1 * v, 0, .3); noise('bandpass', 900, 500, 2, .8, .13 * v, .8, .2); },
    bell(n = 3, p) { const z = O(p); for (let i = 0; i < n; i++) for (const [m, v] of [[1, .3], [2.01, .2], [2.4, .12], [2.98, .12], [5.4, .05]]) tone('sine', 196 * m, 195 * m, 3.4, v, i * 1.7, .005, z); },
    spieluhr(p, n = 7) { const z = O(p); LIED.slice(0, n).forEach(([f, t], i) => { for (const [m, v] of [[1, .16], [4.05, .035], [2, .05]]) tone('sine', f * m * (i === 6 ? .985 : 1), f * m, 1.5, v, t * 1.05, .004, z); }); },
    // Miras Lied, wenn etwas damit nicht stimmt: langsamer, tiefer, mit einem falschen Ton
    leier(p, n = 7, v = .6, falsch = 1) { const z = O(p); LIED.slice(0, n).forEach(([f, t], i) => { const q = f * .5 ** ((1 - v) * 1.2) * (falsch && i % 5 === 3 ? 1.055 : 1) * (1 - i * .004); for (const [m, w] of [[1, .15], [4.05, .03], [2, .05], [1.01, .05]]) tone('sine', q * m * 1.01, q * m * .985, 2.1, w, t * 1.05 / v, .004, z); }); },
    owl(p) { const z = O(p); tone('sine', 410, 370, .3, .16, 0, .05, z); tone('sine', 420, 345, .8, .18, .5, .08, z); },
    howl(p) { const z = O(p); stimme(290, 560, 1, .25, OH, 0, z); stimme(560, 380, 1.9, .25, OH, .9, z); },
    crow(p) { const z = O(p); for (let i = 0; i < 3; i++) { noise('bandpass', 1500, 950, 5, .22, .5, i * .36, .02, z); tone('sawtooth', 520, 380, .2, .08, i * .36, .02, z); } },
    whisper(p) { const z = O(p); for (let i = 0; i < 7; i++) noise('bandpass', pick([1500, 2300, 3100, 4200]), pick([1300, 2000, 3600]), 4, .1 + R() * .13, .42, i * .17 + R() * .04, .04, z); },
    hum(p) { const z = O(p); LIED.slice(0, 5).forEach(([f, t]) => stimme(f / 2, f / 2 * .99, .6, .16, OH, t * 1.2, z)); },
    dig(p) { const z = O(p); noise('bandpass', 1600, 450, 1, .22, .6, 0, .01, z); noise('lowpass', 500, 120, 1, .16, .5, .05, .01, z); },
    kratzen(p) { const z = O(p); for (let i = 0; i < 4; i++) noise('bandpass', 2600 + R() * 900, 1500, 9, .16, .5, i * .12, .02, z); },
    holz() { noise('lowpass', 1400, 160, 1, .22, 1); tone('square', 160, 70, .12, .3); noise('highpass', 2500, 3500, 1, .3, .12, .1); },
    bite() { noise('bandpass', 1900, 420, 2, .28, .8); noise('lowpass', 700, 180, 2, .4, .7, .06); for (let i = 0; i < 4; i++) noise('bandpass', 520, 260, 6, .2, .5, .4 + i * .33, .08); },
    claw() { noise('bandpass', 3000, 700, 1.6, .17, .55); noise('bandpass', 1200, 500, 3, .12, .4, .04); },
    thud(p) { const z = O(p); noise('lowpass', 620, 90, 1, .24, .9, 0, .004, z); tone('sine', 140, 48, .22, .7, 0, .004, z); },
    clank(p) { const z = O(p); for (const m of [1, 1.51, 2.27, 3.6]) tone('triangle', 840 * m, 800 * m, .3 / m, .1, 0, .003, z); noise('highpass', 3500, 2500, 1, .08, .25, 0, .003, z); },
    schuss(p) { const z = O(p); noise('bandpass', 2400, 600, 2, .1, .7, 0, .002, z); tone('triangle', 330, 120, .14, .3, 0, .002, z); },
    burn() { noise('highpass', 2400, 5000, 1, .4, .25); noise('bandpass', 900, 1500, 4, .3, .15); },
    bats() { for (let i = 0; i < 9; i++) { noise('bandpass', 900, 1600, 2, .06, .5, i * .08); tone('sine', 3400 + R() * 1500, 2900, .04, .06, i * .11); } },
    seal() { stimme(220, 105, 1.1, .5, AH); tone('sawtooth', 208, 196, 1, .14); tone('sawtooth', 221, 185, 1, .14); noise('bandpass', 2800, 400, 1, .7, .3); },
    raise(p) { const z = O(p); stimme(98, 185, 1.9, .55, OH, 0, z); for (let i = 0; i < 12; i++) noise('bandpass', 1900 + R() * 1500, 900, 6, .05, .5, .2 + i * .12, .004, z); },
    gasp() { noise('bandpass', 700, 2300, 2.4, .42, .7, 0, .22); },
    cry(p) { const z = O(p); stimme(560, 860, .3, .6, AH, 0, z); stimme(860, 420, .9, .6, AH, .26, z); },
    stoehnen(p) { stimme(130 + R() * 40, 92, 1.4, .5, OH, 0, O(p)); },
    horn() { for (const [t, a] of [[0, 1], [1.7, 1.12]]) for (const m of [1, 1.5, 2.01]) tone('sawtooth', 146 * a * m, 147 * a * m, 1.7, .16 / m, t, .25); },
    drum() { tone('sine', 128, 54, .3, .9); noise('lowpass', 900, 110, 1, .16, .6); },
    donner(nah = 1) { noise('lowpass', 1500 * nah + 200, 90, .8, 2.8, 1.1 * nah, 0, .02); noise('bandpass', 420, 130, 1, 3.4, .7, .25, .3); if (nah > .8) noise('highpass', 1200, 500, 1, .35, .6); },
    seite() { noise('bandpass', 3200, 1700, 1, .35, .3, 0, .12); noise('bandpass', 2200, 3400, 1, .2, .2, .3, .05); },
    macht() { for (const [i, f] of [220, 261.6, 311.1, 440].entries()) stimme(f, f, 2.2, .16, AH, i * .12); tone('sine', 110, 55, 2, .4); },
    tick() { noise('bandpass', 2900, 2300, 9, .03, .16, 0, .002); tone('sine', 1500, 1200, .025, .05, 0, .002); },
    hauch(p) { const z = O(p); noise('bandpass', 1300, 380, 1.4, .5, .5, 0, .05, z); },
    // Stimmen ohne Worte: jede Figur hat ihre Tonlage
    murmel(wer, n = 6, p) { if (!an) return; const V = { Kasimir: [172, 1.5, .1], 'Eine hohle Stimme': [172, 1.4, .1], 'Eine Stimme': [84, .72, .15], Hanne: [225, 1.1, .12], 'Pfarrer Benedikt': [118, .8, .14], Barbara: [168, 1, .15], Veit: [150, 1.3, .12], Korbinian: [122, 1, .13], Adelheid: [250, 1.05, .11], Liesel: [390, 1.35, .1], Rupert: [112, .8, .14], 'Nachtwächter Gregor': [102, .75, .15], Egon: [92, .9, .15], Mira: [235, 1.15, .13], Walburga: [190, .9, .12], Ott: [98, .85, .15], Konrad: [128, 1, .13], 'Bürgermeister Ansgar': [108, .95, .15], 'Der Fremde': [84, .72, .15], Aurel: [84, .72, .16], 'Die Jägerin': [220, 1.1, .13], 'Der Dämon': [52, .6, .3], Sidonie: [262, .7, .09] }[wer] || [130, 1, .12], z = O(p); for (let i = 0; i < n; i++) { const f = V[0] * (1 + (R() - .5) * .22), t = i * .115 / V[1]; stimme(f, f * (.92 + R() * .14), .13 / V[1], V[2] * 1.5, R() < .5 ? AH : OH, t, z); } if (wer === 'Der Fremde' || wer === 'Sidonie' || wer === 'Aurel') noise('bandpass', 2600, 1900, 3, n * .13, .06, 0, .1, z); },
    // Die fünf Zähne der Spieluhr
    zahn(i, d = 0, p) { const z = O(p), f = [440, 523.3, 587.3, 698.5, 830.6][i]; for (const [m, v] of [[1, .22], [4.05, .05], [2, .06]]) tone('sine', f * m, f * m, 1.6, v, d, .004, z); },
    geloest() { [523.3, 622.3, 784, 740, 1046.5].forEach((f, i) => { for (const [m, v] of [[1, .16], [2.01, .07], [3, .03]]) tone('triangle', f * m, f * m, i === 4 ? 1.6 : .5, v, i * .13, .005); }); },
    truhe() { [196, 233.1, 293.7, 392, 466.2].forEach((f, i) => stimme(f, f, 1.9 - i * .15, .13, AH, i * .2)); [784, 932.3, 1174.7, 1568].forEach((f, i) => tone('sine', f, f, 1.7, .12, 1 + i * .1, .005)); },
    fund() { [659.3, 880].forEach((f, i) => tone('triangle', f, f, .35, .13, i * .09, .004)); }, falsch() { tone('sawtooth', 196, 185, .4, .12); tone('sawtooth', 207, 175, .4, .12); },
    stein(p) { const z = O(p); noise('lowpass', 700, 260, 1.5, .55, .8, 0, .04, z); noise('bandpass', 1500, 900, 4, .5, .25, 0, .05, z); }, gitter(p) { const z = O(p); for (let i = 0; i < 6; i++) tone('triangle', 520 + R() * 240, 400, .09, .1, i * .07, .003, z); noise('lowpass', 700, 160, 1, .3, .8, .42, .004, z); },
    kette() { for (let i = 0; i < 7; i++) tone('triangle', 1300 + i * 90 + R() * 200, 1100, .05, .1, i * .028, .002); noise('bandpass', 2600, 1100, 2, .25, .35); }, nebel() { noise('bandpass', 500, 2400, 1.1, .7, .55, 0, .12); stimme(180, 90, .7, .16, OH); },
    schwung() { noise('bandpass', 1500, 500, 1.6, .16, .4); }, ziel(an_) { tone('sine', an_ ? 880 : 660, an_ ? 1174 : 520, .09, .1); }, klirr(p) { const z = O(p); for (let i = 0; i < 6; i++) noise('bandpass', 1800 + R() * 2600, 1500, 9, .07, .4, i * .025, .002, z); }, warn(p) { const z = O(p); tone('sawtooth', 311, 466, .3, .13, 0, .08, z); noise('bandpass', 900, 2600, 4, .3, .3, 0, .15, z); }, zisch() { noise('highpass', 3000, 5200, 1, .35, .2); },
    bruellen(p) { const z = O(p); stimme(120, 62, 1.6, 1, OH, 0, z); stimme(170, 80, 1.4, .8, AH, .05, z); noise('bandpass', 700, 260, 1.2, 1.4, .7, 0, .08, z); },
    // Musik: kleine Spuren aus Tönen, viel Stille. Jede Spur ist [Instrument, Töne mit Leerzeichen], ein Strich ist eine Pause
    musik(was, takt, nacht) {
      if (!an) return; const M = STUECK[nacht && STUECK[was + 'N'] ? was + 'N' : was]; if (!M) return 1; if (ruhe < .5) return M[0];
      for (const [a, l] of M[1]) { const f0 = l[takt % l.length]; if (!f0) continue; const f = 'sgcph'.includes(a) ? f0 * (1 + (R() - .5) * .014) * (a === 's' && R() < .07 ? 1.0595 : 1) : f0;
        if (a === 'y') schwell(f, 4.5 + R() * 2, .30, 0, null, 6);
        if (a === 'w') phon(f, 3.2, .062);
        if (a === 'r') { noise('bandpass', 260, 2400, 2, 2.4, .16, 0, 2.2); schwell(147, 2.5, .15, 0, null, 5); }
        if (a === 'z') for (const q of [831, 880, 932, 1245]) rau(q * .8, q * (1.05 + R() * .2), 1.3, .034, 34 + R() * 20, R() * .08);
        if (a === 'q') this.knarren({ x: hoerer.x + 6, z: hoerer.z - 4 });
        if (a === 'u') { tone('sine', f * 1.9, f, .42, .62, 0, .003); noise('lowpass', 420, 60, 1, .22, .5, 0, .003); tone('triangle', f * 4, f * 2.1, .12, .16, 0, .003); }
        if (a === 'a') for (const [m, q] of [[1, .10], [2, .09], [3, .05], [4.02, .045], [1.19, .05], [6, .02]]) tone(m > 2 ? 'sine' : 'triangle', f * m, f * m * .994, 5.5, q, R() * .06, .7);
        if (a === 'o') { brumm(f, 7, .2); stimme(f, f * .97, 5, .05, OH, 1); }
        if (a === 'g') for (const [m, q] of [[1, .07], [2.01, .04], [2.98, .03]]) tone('sine', f * m, f * m, 2.6, q, 0, .005);
        if (a === 's') for (const [m, q] of [[1, .075], [4.05, .016], [1.013, .03]]) tone('sine', f * m * 1.004, f * m * .988, 2.2, q, 0, .004);
        if (a === 'm') metall(.32);
        if (a === 'd') { tone('sine', f * 2, f, .26, .5); noise('lowpass', 700, 110, 1, .12, .3); }
        if (a === 'k') noise('bandpass', 1900, 1300, 1.2, .09, .12 * f);
        if (a === 'b') { rau(f, f * .97, .5, .13, 31); tone('sawtooth', f * 1.06, f, .45, .08, 0, .02); tone('sawtooth', f * 1.5, f * 1.45, .4, .05, 0, .02); }
        if (a === 'c') { tone('sawtooth', f, f, .5, .045, 0, .003); tone('triangle', f * 2, f * 2, .32, .05, 0, .003); }
        if (a === 'p') tone('triangle', f, f * .995, .42, .2, 0, .006);
        if (a === 'f') { tone('sine', f, f, .85, .075, 0, .09); tone('triangle', f * 2, f * 2, .7, .012, 0, .12); noise('bandpass', f * 2, f * 2, 6, .6, .02, 0, .1); }
        if (a === 'h') { tone('sawtooth', f, f * .99, .9, .06, 0, .06); tone('sawtooth', f * 1.06, f * 1.05, .9, .035, 0, .08); } }
      return M[0];
    },
    // Kampf: Klinge ziehen, sausen, treffen, brechen
    zieh() { noise('bandpass', 1400, 5200, 5, .26, .3, 0, .06); for (const [m, d] of [[1, .1], [1.52, .13], [2.76, .15]]) tone('triangle', 1180 * m, 1240 * m, .5 / m, .055, d, .02); },
    husch() { noise('bandpass', 700, 2100, 1.2, .2, .42, 0, .05); noise('lowpass', 900, 240, 1, .22, .3, .04, .03); },
    klinge(s) { if (s) { noise('bandpass', 420, 2300, 1.4, .3, .75, 0, .09); noise('lowpass', 520, 140, 1, .34, .5, .02, .08); tone('sine', 260, 110, .3, .22, 0, .06); } else { noise('bandpass', 1100 + R() * 500, 3600, 2.2, .15, .5, 0, .035); noise('bandpass', 2600, 800, 2, .1, .22, .07, .01); } },
    perfekt() { for (const [f, d] of [[1318.5, 0], [1975.5, .05], [2637, .1]]) tone('sine', f, f * .995, 1.1, .11, d, .004); noise('highpass', 5200, 2400, 1, .5, .16, 0, .004); tone('sine', 180, 60, .9, .35, .02, .02); },
    laden(v = 0) { tone('sawtooth', 130 + v * 160, 150 + v * 190, .14, .1, 0, .04); noise('bandpass', 900 + v * 1400, 1500 + v * 1900, 6, .14, .16, 0, .05); },
    treffer(s, p, knochig) { const z = O(p); noise('lowpass', s ? 1100 : 1700, 120, 1, s ? .3 : .17, s ? 1.1 : .8, 0, .002, z); noise('bandpass', 2300, 500, 1.6, .13, .5, .01, .003, z); if (knochig) { for (let i = 0; i < (s ? 5 : 3); i++) noise('bandpass', 1500 + R() * 1700, 700, 9, .05, .6, .015 + i * .032, .002, z); tone('triangle', 520, 190, .1, .2, 0, .002, z); } else for (let i = 0; i < 3; i++) noise('bandpass', 620, 260, 5, .12, .45, .03 + i * .06, .01, z); if (s) tone('sine', 170, 44, .34, .85, 0, .003, z); },
    blink(p) { const z = O(p); for (const m of [1, 1.5, 2.67]) tone('sine', 1760 * m, 1720 * m, .28 / m, .1, 0, .003, z); },
    bruch(p) { const z = O(p); noise('lowpass', 900, 80, 1, .45, 1.1, 0, .003, z); for (let i = 0; i < 9; i++) noise('bandpass', 1300 + R() * 2600, 800, 7, .05, .5, .02 + i * .03 + R() * .02, .002, z); tone('sine', 220, 40, .5, .7, 0, .004, z); tone('sawtooth', 330, 90, .25, .12, .02, .004, z); },
    // Der Anfang: Schlucken, Tropfen, Schnitt, Sargdeckel, Genick
    schluck() { tone('sine', 330, 150, .13, .5, 0, .02); noise('lowpass', 520, 220, 5, .16, .7, 0, .03); tone('sine', 210, 330, .1, .3, .15, .02); noise('bandpass', 900, 420, 5, .12, .3, .16, .02); },
    tropf(p) { const z = O(p), f = 900 + R() * 500; tone('sine', f, f * 1.7, .07, .22, 0, .003, z); },
    schnitt() { noise('bandpass', 5200, 2400, 3, .16, .4, 0, .02); for (let i = 0; i < 3; i++) noise('bandpass', 700, 300, 6, .16, .35, .12 + i * .1, .02); },
    genick() { for (let i = 0; i < 4; i++) noise('bandpass', 1700 - i * 240, 500, 8, .05, 1, i * .034, .002); tone('sine', 190, 60, .2, .8, .05, .003); },
    deckel(v = 1, p) { const z = O(p); for (let i = 0; i < 6; i++) tone('sawtooth', 120 + i * 9 + R() * 30, 150 + i * 8, .11, .13 * v, i * .08, .02, z); noise('lowpass', 480, 140, 2, .6, .7 * v, 0, .05, z); noise('bandpass', 2600, 1200, 1, .5, .12, .1, .1, z); },
    erde(v = 1) { noise('lowpass', 760, 130, 1, .3, 1 * v, 0, .006); for (let i = 0; i < 6; i++) noise('bandpass', 1100 + R() * 900, 600, 3, .05, .2 * v, .08 + R() * .4, .004); },
    pfeifton() { tone('sine', 3100, 3060, 3.2, .06, 0, .3); },
    click() { tone('triangle', 620, 410, .06, .2); }, test() { this.bell(1); this.heart(1); this.whisper(); },
    // ---------- Schrecken ----------
    // Der Schlag kommt einen Wimpernschlag nach dem Bild. Dann glaubt der Kopf, er hätte es selbst gehört.
    scream(art) {
      if (!an) return; const v = soft ? .13 : 1; if (!soft) { out.gain.cancelScheduledValues(now()); out.gain.setValueAtTime(2.3, now()); out.gain.setTargetAtTime(1.9, now() + 1.2, .4); } this.dumpf(0, .01);
      const d = .035; for (const f of [311, 329, 349, 466, 494, 1244, 1318, 1397, 1976]) rau(f * 1.06, f * (.94 + R() * .1), .95, .11 * v, 55 + R() * 60, d); // Streicher, alle zugleich falsch
      stimme(700, 1500, .32, .9 * v, AH, d); stimme(1500, 420, 1.0, .9 * v, AH, d + .28); rau(980, 520, .9, .28 * v, 92, d + .05); noise('bandpass', 1900, 4200, .8, .9, 1 * v, d, .003); noise('lowpass', 500, 60, 1, .8, 1.3 * v, d, .003); tone('sine', 98, 31, 1.2, 1.1 * v, d); metall(1.2 * v, null, d);
      if (art === 'seite') this.whisper(); setTimeout(() => { if (an) { schleifen(.6 * v); this.nachhall(); } }, 1050); },
    // Kleiner Stich: für Dinge, die nur kurz da sind
    stich(v = 1) { v *= soft ? .3 : 1; for (const f of [622, 659, 698, 1318, 1397, 2093]) rau(f, f * 1.03, .5, .07 * v, 45 + R() * 50, .02); noise('bandpass', 2600, 5200, 1.4, .4, .4 * v, .02, .003); tone('sine', 130, 44, .7, .7 * v, .02); },
    sog(sek = 1.6) { if (!an) return; noise('bandpass', 300, 3600, 1.6, sek, .5, 0, sek * .92); schwell(294, sek * 1.05, .28, 0, null, 7); stimme(110, 330, sek, .3, AH, 0); }, nachhall() { tone('sine', 3120, 3080, 2.6, .035, 0, .2); noise('lowpass', 260, 90, 1, 2.4, .35, 0, .2); },
    traube(f = 277, dur = 5, v = .3, p) { schwell(f, dur, v, 0, O(p)); }, phon(f = 370, dur = 3.4, v = .06, p) { phon(f, dur, v, 0, O(p)); }, metall(p, v = 1) { metall(v, O(p)); }, schleifen(p, v = 1, dur = 1.6) { schleifen(v, O(p), 0, dur); }, rau(f0, f1, dur, v, hz) { rau(f0, f1, dur, v, hz); },
    // Atem direkt am Ohr, einmal links, einmal rechts
    ohr(seite = 1, n = 1) { if (!an || !ac.createStereoPanner) return; const s = ac.createStereoPanner(); s.pan.value = .95 * seite; s.connect(out); for (let i = 0; i < n; i++) { noise('bandpass', 700, 1500, 1.6, 1.0, .34, i * 2, .5, s); noise('bandpass', 1300, 520, 1.4, .9, .4, i * 2 + 1.05, .12, s); stimme(82, 74, .8, .05, OH, i * 2 + 1.1, s); } },
    // Wie unter Wasser, 0 bis 1
    dumpf(v = 0, t = .35) { dumpfV = v; if (an && dumpfF) dumpfF.frequency.setTargetAtTime(19000 * (260 / 19000) ** v, now(), t); },
    blatt() { noise('bandpass', 2600, 900, 1.2, .3, .5, 0, .06); noise('highpass', 3200, 5200, 1, .18, .2, .1, .03); }, strich() { noise('bandpass', 1700, 700, 2.2, .16, .28, 0, .04); tone('sine', 170, 90, .1, .18); }, schlag() { noise('lowpass', 900, 80, 1, .3, .9, 0, .003); tone('sine', 120, 40, .4, .7, 0, .004); for (const f of [233, 247, 370]) rau(f, f * .96, .4, .05, 48); },
    knarren(p) { const z = O(p), a = 90 + R() * 70; for (let i = 0; i < 9; i++) tone('sawtooth', a * (1 + i * .06 + R() * .05), a * (1.05 + i * .07), .06, .09, i * .07 + R() * .03, .01, z); noise('bandpass', 500, 900, 7, .7, .14, 0, .2, z); },
    // Kiefer und Gelenke
    gelenk(p, n = 5) { const z = O(p); for (let i = 0; i < n; i++) noise('bandpass', 1300 + R() * 1500, 600, 9, .035, .8, i * .075 + R() * .03, .002, z); },
    // Was im Hintergrund geschieht: Ort und Anspannung bestimmen, welche Geräusche von selbst kommen
    grusel(was, v, dt = .3) { if (!an) return; spann += (v - spann) * Math.min(1, dt * 1.2); const s = ruhe < .5 ? 0 : spann; stimmung = was; ziel('angst', Math.max(0, s - .42) * .10, 1.2); ziel('steig', Math.max(0, s - .62) * .16, 1.6); ziel('knistern', .035 + s * .05); steigP = (steigP + dt / 26) % 1; steig.forEach(([o, g], i) => { const p = (steigP + i) / steig.length % 1, f = 58 * 2 ** (p * steig.length); o.frequency.setTargetAtTime(f, now(), .12); if (p < .02) o.frequency.setValueAtTime(f, now()); g.gain.setTargetAtTime(Math.sin(Math.min(1, p) * Math.PI) ** 2 * .16, now(), .15); });
      if ((ereT -= dt) > 0 || ruhe < .5 || dumpfV > .5) return; ereT = 5 + R() * (13 - 8 * s); const p = { x: hoerer.x + (R() - .5) * 26, z: hoerer.z + (R() - .5) * 26 }, L = { mine: ['metall', 'metall', 'schleifen', 'traube', 'gelenk'], gruft: ['phon', 'traube', 'stein', 'stoehnen', 'ohr'], brunnen: ['phon', 'tropf', 'phon', 'traube', 'stimme'], altar: ['schleifen', 'traube', 'stimme', 'ohr'], wurzel: ['knarren', 'knarren', 'tropf', 'stimme', 'traube', 'gelenk'], schrein: ['phon', 'stimme', 'traube', 'herz'], wald: ['knarren', 'phon', 'gelenk', 'traube', 'stimme'], moor: ['phon', 'stimme', 'traube', 'tropf', 'stoehnen'], friedhof: ['knarren', 'traube', 'stimme', 'stein', 'phon'], hof: ['knarren', 'phon', 'traube', 'metall'], haus: ['knarren', 'knarren', 'phon'], dorf: ['knarren', 'phon', 'traube'], tag: ['knarren'] }[was] || ['phon', 'traube']; let w = pick(L); if (w === letzteE) w = pick(L); letzteE = w; const z = ort(p), q = .5 + s * .6;
      if (w === 'metall') { metall(.55 * q, z); if (R() < .4) metall(.3 * q, z, .9 + R()); } if (w === 'schleifen') schleifen(.5 * q, z, 0, 1.4 + R()); if (w === 'traube') schwell(pick([185, 208, 233, 277, 311]), 5 + R() * 3, .34 * q, 0, null, 6); if (w === 'phon') phon(pick([277, 311, 370, 415, 466, 554]), 3 + R() * 2, .07 * q, 0, z); if (w === 'stein') this.stein(p); if (w === 'stoehnen') this.stoehnen(p); if (w === 'ohr' && s > .45) this.ohr(R() < .5 ? -1 : 1); if (w === 'tropf') { this.tropf(p); setTimeout(() => this.tropf(p), 700); } if (w === 'stimme') this.whisper(p); if (w === 'gelenk') this.gelenk(p, 4 + R() * 4 | 0); if (w === 'knarren') this.knarren(p); if (w === 'herz') this.heart(.4); }
  };
})();
