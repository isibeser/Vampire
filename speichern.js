if(window.FIGURFASSUNG!=='?v=30'&&location.search!=='?neu=30')location.replace(location.pathname+'?neu=30');
// Spielstände: ein automatischer und drei eigene Plätze. Dazu ein Code, mit dem man auf ein anderes Gerät umziehen kann.
window.baueStand = function (neuesSpiel) {
  const KEY = 'nachtsiegel-5-', PLAETZE = ['auto', '1', '2', '3']; let speicher = null, not = {};
  try { const p = KEY + 'probe'; localStorage.setItem(p, '1'); localStorage.removeItem(p); speicher = localStorage; } catch (e) { speicher = null; }
  const lies = k => speicher ? speicher.getItem(KEY + k) : not[k] || null, heil = a => a?.v === 5 && a.S?.v === 5 ? { ...a, S: { ...neuesSpiel(a.S.name), ...a.S } } : null;
  const hole = k => { try { return heil(JSON.parse(lies(k))); } catch (e) { return null; } };
  function sichern(k, S, info) { const t = JSON.stringify({ v: 5, zeit: Date.now(), info, S }); try { if (speicher) speicher.setItem(KEY + k, t); else not[k] = t; return !!speicher; } catch (e) { not[k] = t; return false; } }
  const loesche = k => { try { speicher?.removeItem(KEY + k); } catch (e) { } delete not[k]; };
  const liste = () => PLAETZE.map(k => { const a = hole(k); return a && { k, ...a }; }), neuster = () => liste().filter(Boolean).sort((a, b) => b.zeit - a.zeit)[0] || null;
  // Der Code ist der gepackte Spielstand als Text
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, ub64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  async function strom(u, s) { const r = new Response(new Blob([u]).stream().pipeThrough(s)); return new Uint8Array(await r.arrayBuffer()); }
  async function code(S, info) { const u = new TextEncoder().encode(JSON.stringify({ v: 5, zeit: Date.now(), info, S })); return 'NS5' + (window.CompressionStream ? 'z' + b64(await strom(u, new CompressionStream('deflate'))) : 'r' + b64(u)); }
  async function ausCode(t) { t = t.replace(/\s+/g, ''); if (!t.startsWith('NS5')) return null; try { let u = ub64(t.slice(4)); if (t[3] === 'z') u = await strom(u, new DecompressionStream('deflate')); return heil(JSON.parse(new TextDecoder().decode(u))); } catch (e) { return null; } }
  const wann = z => { const d = new Date(z), h = new Date(), u = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === h.toDateString() ? 'heute, ' + u : d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' }) + ', ' + u; }, dauer = s => { const m = Math.floor((s || 0) / 60); return m < 60 ? m + ' Min.' : Math.floor(m / 60) + ' Std. ' + m % 60 + ' Min.'; };
  return { PLAETZE, sichern, hole, loesche, liste, neuster, code, ausCode, wann, dauer, get dauerhaft() { return !!speicher; } };
};
