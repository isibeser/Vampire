if(window.FIGURFASSUNG!=='?v=30'&&location.search!=='?neu=30')location.replace(location.pathname+'?neu=30');
// Einstellungen: Bild, Ton, Steuerung, Spiel. Sie gehören zum Gerät, nicht zum Spielstand, und liegen unter einem eigenen Schlüssel.
// Dazu das Vollbild: Android und Computer können es auf Knopfdruck, das iPhone nur als App auf dem Home-Bildschirm. Das erklärt hier ein eigenes Blatt.
// Neue Einstellung: Vorgabe in VOR eintragen, eine Zeile in SEITEN, und bei Bedarf eine Wirkung in wirke().
window.baueEinstellungen = function (H) {
  const { $, blatt, opt, zu, K } = H, SCHLUESSEL = 'nachtsiegel-einstellungen', NAV = navigator, DOC = document, WURZEL = DOC.documentElement;
  const finger = matchMedia('(pointer:coarse)').matches, android = /Android/i.test(NAV.userAgent), iPad = /iPad/.test(NAV.userAgent) || /Macintosh/.test(NAV.userAgent) && NAV.maxTouchPoints > 1, iPhone = /iPhone|iPod/.test(NAV.userAgent);
  const VOR = { vollStart: android ? 1 : 0, lage: 'frei', hell: 100, grafik: 'auto', bps: 60, laut: 100, musik: 100, umgebung: 100, effekte: 100, kamera: 100, umkehr: 0, folgt: 1, links: 0, knoepfe: 0, vibration: 1, schrift: 0, tempo: 1, sanft: H.ruhig ? 1 : 0, wackeln: 1, blitze: 1 };
  const E = { ...VOR }; try { const a = JSON.parse(localStorage.getItem(SCHLUESSEL) || '{}'); for (const k in VOR) if (typeof a[k] === typeof VOR[k]) E[k] = a[k]; } catch (e) { }
  const merke = () => { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(E)); } catch (e) { } };

  // ---------- Vollbild ----------
  const kann = () => !!(WURZEL.requestFullscreen || WURZEL.webkitRequestFullscreen) && !!(DOC.fullscreenEnabled || DOC.webkitFullscreenEnabled), ist = () => !!(DOC.fullscreenElement || DOC.webkitFullscreenElement);
  const alsApp = () => NAV.standalone === true || matchMedia('(display-mode:standalone)').matches || matchMedia('(display-mode:fullscreen)').matches && !ist();
  let installieren = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installieren = e; }); addEventListener('appinstalled', () => { installieren = null; });
  async function drehe() { const o = screen.orientation; if (!o?.lock) return; try { if (E.lage === 'frei') o.unlock?.(); else await o.lock(E.lage === 'quer' ? 'landscape' : 'portrait'); } catch (e) { } }
  async function voll(an = !ist()) {
    if (!an) { try { await (DOC.exitFullscreen || DOC.webkitExitFullscreen).call(DOC); } catch (e) { } return true; }
    if (!kann()) return false; try { await (WURZEL.requestFullscreen ? WURZEL.requestFullscreen({ navigationUI: 'hide' }) : WURZEL.webkitRequestFullscreen()); } catch (e) { return false; } drehe(); return true;
  }
  // Der Knopf „Vollbild“: umschalten, oder erklären, wie es auf diesem Gerät geht
  async function vollKnopf(danach) { if (alsApp()) return H.sag('Das Spiel läuft schon im Vollbild.', 3); if (kann()) { if (!await voll()) H.sag('Vollbild ist hier gesperrt. Öffne den Link direkt im Browser.', 4); return; } anleitung(danach); }
  const zeichen = { teilen: '<svg viewBox="0 0 24 24" class="zei"><path d="M12 3v12M8 7l4-4 4 4M7 10H5v11h14V10h-2"/></svg>', plus: '<svg viewBox="0 0 24 24" class="zei"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>', punkte: '<svg viewBox="0 0 24 24" class="zei voll_"><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/></svg>' };
  function anleitung(danach) {
    const ios = iPhone || iPad, l = ios ? [`Tippe in Safari auf „Teilen“ ${zeichen.teilen}. Siehst du es nicht, tippe zuerst auf die drei Punkte ${zeichen.punkte}.`, `Wische in der Liste nach unten und tippe auf „Zu Home-Bildschirm hinzufügen“ ${zeichen.plus}.`, 'Schalte „Als Web-App öffnen“ ein und tippe auf „Hinzufügen“.', 'Starte Nachtsiegel ab jetzt über das neue Symbol. Dann ist die Leiste des Browsers weg.'] : [`Öffne das Menü deines Browsers ${zeichen.punkte}.`, 'Wähle „Zum Startbildschirm hinzufügen“ oder „App installieren“.', 'Starte Nachtsiegel ab jetzt über das neue Symbol.'];
    blatt(`<h2>Vollbild</h2><p class="sub">${ios ? 'Das iPhone erlaubt Webseiten kein Vollbild auf Knopfdruck. Als App auf dem Home-Bildschirm geht es.' : 'Dieser Browser erlaubt kein Vollbild auf Knopfdruck. Als App auf dem Startbildschirm geht es.'}</p><ol class="schritte">${l.map(t => `<li>${t}</li>`).join('')}</ol>` + (H.hatStand() ? `<p class="sub">Die App hat ihren eigenen Speicher. Nimm deinen Spielstand mit: Code kopieren, in der App auf „Spielstände“ tippen und dort einfügen.</p>` + opt('code', 'Code für den Spielstand kopieren', '', 'red') : '') + opt('x', 'Zurück', '', 'quiet'),
      async k => { if (k === 'x') return danach ? danach() : schluss(); const b = $('sheet').querySelector('[data-k=code]'), c = await H.code(); let ok = false; try { await NAV.clipboard.writeText(c); ok = true; } catch (e) { const t = DOC.createElement('textarea'); t.value = c; DOC.body.append(t); t.select(); try { ok = DOC.execCommand('copy'); } catch (e2) { } t.remove(); } if (b) b.textContent = ok ? 'Kopiert' : 'Das hat nicht geklappt. Nimm den Code unter „Speichern“.'; });
  }

  // ---------- Bildschirm anlassen, solange gespielt wird ----------
  let wach = null; async function wachBleiben() { if (wach || !H.spielt() || DOC.hidden) return; try { wach = await NAV.wakeLock?.request('screen') || null; wach?.addEventListener('release', () => { wach = null; }); } catch (e) { } }
  DOC.addEventListener('visibilitychange', wachBleiben);

  // ---------- Wirkung ----------
  function wirke(k) {
    const c = WURZEL.classList, da = n => !k || n.includes(k);
    if (da(['laut', 'musik', 'umgebung', 'effekte'])) K.pegel({ laut: E.laut / 100, musik: E.musik / 100, umgebung: E.umgebung / 100, effekte: E.effekte / 100 });
    if (da(['links'])) c.toggle('links', !!E.links); if (da(['knoepfe'])) c.toggle('grosseKn', !!E.knoepfe); if (da(['schrift'])) for (const i of [1, 2]) c.toggle('schrift' + i, E.schrift === i);
    if (da(['sanft'])) H.sanft(!!E.sanft); if (da(['grafik'])) H.grafik(E.grafik); if (k === 'lage' && ist()) drehe();
  }

  // ---------- Das Blatt ----------
  const REGLER = (k, n, von, bis, schritt = 5) => ({ k, n, von, bis, schritt, art: 'regler' }), SCHALTER = (k, n, sub) => ({ k, n, sub, art: 'schalter' }), WAHL = (k, n, l, sub) => ({ k, n, l, sub, art: 'wahl' });
  const SEITEN = {
    bild: ['Bild', () => [{ art: 'voll' }, ...(kann() && !alsApp() ? [SCHALTER('vollStart', 'Beim Spielstart ins Vollbild')] : []), ...(android && kann() ? [WAHL('lage', 'Ausrichtung im Vollbild', [['frei', 'Automatisch'], ['hoch', 'Hoch'], ['quer', 'Quer']])] : []), REGLER('hell', 'Helligkeit', 60, 180), WAHL('grafik', 'Grafik', [['auto', 'Automatisch'], ['niedrig', 'Niedrig'], ['mittel', 'Mittel'], ['hoch', 'Hoch']], 'Automatisch wird schwächer, wenn das Gerät nicht mitkommt.'), WAHL('bps', 'Bilder pro Sekunde', [[30, '30'], [60, '60']], '30 schont den Akku.')]],
    ton: ['Ton', () => [REGLER('laut', 'Gesamtlautstärke', 0, 100), REGLER('musik', 'Musik', 0, 100), REGLER('umgebung', 'Wind, Regen und Räume', 0, 100), REGLER('effekte', 'Geräusche und Stimmen', 0, 100), { art: 'test' }]],
    steuerung: ['Steuerung', () => [REGLER('kamera', 'Tempo der Kamera', 40, 220), SCHALTER('umkehr', 'Oben und unten vertauschen'), SCHALTER('folgt', 'Kamera dreht sich von selbst mit'), ...(finger ? [SCHALTER('links', 'Für Linkshänder', 'Knöpfe links, Laufen rechts.'), WAHL('knoepfe', 'Größe der Knöpfe', [[0, 'Normal'], [1, 'Groß']])] : []), ...(NAV.vibrate && finger ? [SCHALTER('vibration', 'Vibration')] : []), { art: 'hilfe' }]],
    spiel: ['Spiel', () => [...(H.S() ? [{ art: 'schwer' }] : []), WAHL('schrift', 'Schriftgröße', [[0, 'Normal'], [1, 'Groß'], [2, 'Sehr groß']]), WAHL('tempo', 'Text erscheint', [[.45, 'Langsam'], [1, 'Normal'], [2.2, 'Schnell'], [99, 'Sofort']]), SCHALTER('sanft', 'Sanfte Schrecken', 'Leiser und kürzer, ohne lauten Schlag.'), SCHALTER('wackeln', 'Bild wackelt bei Treffern'), SCHALTER('blitze', 'Lichtblitze', 'Ausschalten bei empfindlichen Augen.')]]
  };
  const HILFE = finger ? [['Laufen', 'auf der einen Seite ziehen, weit ziehen zum Rennen'], ['Umsehen', 'auf der anderen Seite ziehen'], ['Gespräch', 'antippen']] : [['Laufen', 'W A S D oder Pfeile'], ['Umsehen', 'Maus ziehen'], ['Handeln, zweite Tat', 'E, G'], ['Klinge', 'Leertaste oder J'], ['Weichen, rennen', 'Umschalt oder X'], ['Zauber, wechseln', 'Q, R'], ['Ziel', 'C oder Tab'], ['Menü, Kasimir', 'M, H'], ['Einstellungen', 'O']];
  const reihe = q => {
    if (q.art === 'regler') return `<label class="regler"><span>${q.n}</span><output>${E[q.k]} %</output><input type="range" data-r="${q.k}" min="${q.von}" max="${q.bis}" step="${q.schritt}" value="${E[q.k]}"></label>`;
    if (q.art === 'schalter') return `<button class="opt schalter" role="switch" aria-checked="${!!E[q.k]}" data-u="${q.k}"><span>${q.n}${q.sub ? `<small>${q.sub}</small>` : ''}</span><i></i></button>`;
    if (q.art === 'wahl' || q.art === 'schwer') { const s = q.art === 'schwer', w = s ? H.S().schwer : E[q.k], l = s ? H.schwer : q.l; return `<div class="wahl_" role="radiogroup" aria-label="${s ? 'Schwierigkeit' : q.n}"><span>${s ? 'Schwierigkeit' : q.n}</span><div>${l.map(([v, n]) => `<button role="radio" aria-checked="${v === w}" data-w="${s ? 'schwer' : q.k}" data-v="${v}">${n}</button>`).join('')}</div>${q.sub ? `<small>${q.sub}</small>` : ''}</div>`; }
    if (q.art === 'voll') return alsApp() ? '<p class="sub">Das Spiel läuft als App im Vollbild.</p>' : opt('voll', ist() ? 'Vollbild verlassen' : 'Vollbild', kann() ? '' : 'So geht es auf diesem Gerät.', 'red') + (installieren ? opt('app', 'Als App auf den Startbildschirm') : '');
    if (q.art === 'test') return opt('test', 'Ton testen', 'Eine Glocke, ein Herzschlag, ein Flüstern.');
    if (q.art === 'hilfe') return `<h3>So steuerst du</h3><dl class="tasten">${HILFE.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
    return '';
  };
  let seite = 'bild', offen = false, danach_ = null; const schluss = () => { offen = false; zu(); H.zurueck(); };
  function zeige(s, danach) {
    if (s) seite = s; if (danach !== undefined) danach_ = danach; const fertig = () => { offen = false; const d = danach_; danach_ = null; d ? d() : schluss(); };
    blatt(`<h2>Einstellungen</h2><div class="nav" style="grid-template-columns:repeat(4,1fr);margin:8px 0 12px">${Object.entries(SEITEN).map(([k, [n]]) => `<button data-k="n_${k}" class="${k === seite ? 'an' : ''}">${n}</button>`).join('')}</div><div class="einst">${SEITEN[seite][1]().map(reihe).join('')}</div>` + opt('vor', 'Alles auf Anfang', 'Setzt alle Einstellungen zurück. Dein Spielstand bleibt.') + opt('x', 'Fertig', '', 'quiet bleib'), async k => {
      if (k === 'x') return fertig(); if (k.startsWith('n_')) return zeige(k.slice(2)); if (k === 'voll') { await vollKnopf(() => zeige()); return; } if (k === 'app') { const i = installieren; installieren = null; try { i.prompt(); await i.userChoice; } catch (e) { } return zeige(); }
      if (k === 'test') { K.start(); K.test(); return; } if (k === 'vor') { Object.assign(E, VOR); merke(); wirke(); return zeige(); } });
    offen = true; const b = $('sheet');
    b.querySelectorAll('[data-r]').forEach(r => { const mal = () => r.style.setProperty('--f', (r.value - r.min) / (r.max - r.min) * 100 + '%'); mal(); r.oninput = () => { E[r.dataset.r] = +r.value; r.parentNode.querySelector('output').textContent = r.value + ' %'; mal(); wirke(r.dataset.r); }; r.onchange = () => { merke(); if (['laut', 'effekte'].includes(r.dataset.r)) { K.start(); K.click(); } }; });
    b.querySelectorAll('[data-u]').forEach(r => r.onclick = () => { const k = r.dataset.u; E[k] = E[k] ? 0 : 1; r.setAttribute('aria-checked', !!E[k]); K.click(); if (k === 'vibration' && E[k]) rumms(40); merke(); wirke(k); });
    b.querySelectorAll('[data-w]').forEach(r => r.onclick = () => { const k = r.dataset.w, v = r.dataset.v; if (k === 'schwer') H.S().schwer = v; else E[k] = typeof VOR[k] === 'number' ? +v : v; r.parentNode.querySelectorAll('button').forEach(q => q.setAttribute('aria-checked', q === r)); K.click(); if (k !== 'schwer') { merke(); wirke(k); } });
  }
  const rumms = m => { if (E.vibration) try { NAV.vibrate?.(m); } catch (e) { } };
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) DOC.addEventListener(e, () => { const t = ist() ? 'Vollbild verlassen' : 'Vollbild'; const v = $('voll'); if (v) v.textContent = t; const o = $('panel').hidden ? null : $('sheet').querySelector('[data-k=voll]'); if (offen && o) o.firstChild.textContent = t; });
  return { E, wirke, zeige, voll, vollKnopf, kann, ist, alsApp, rumms, setze(k, v) { E[k] = v; merke(); wirke(k); }, start() { if (E.vollStart && kann() && !ist() && !alsApp()) voll(true); wachBleiben(); } };
};
