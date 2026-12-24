// Puts a typed name on a sample inside a frame. Every style letters its name its own way, so each gets fitted here.
let pen; // draws with the sample's own lettering, so it has to belong to the sample's page
const wide = (s, font) => { pen.font = `${font.weight} 100px ${font.family}`; return pen.measureText(s).width / 100; };
// every way to break a name into at most `max` lines, best first by `score`
const breaks = (name, max, score) => { const w = name.split(/\s+/).filter(Boolean), out = []; for (let m = 0; m < 1 << Math.min(w.length - 1, 9); m++) { const L = [w[0]]; w.slice(1).forEach((x, i) => m >> i & 1 ? L.push(x) : L[L.length - 1] += ' ' + x); if (L.length <= max) out.push(L); } return out.map(L => [score(L), L]).sort((a, b) => b[0] - a[0])[0][1]; };
const lines = (D, L, tag = 'span', inner) => L.flatMap((s, i) => { const e = D.createElement(tag); if (inner) { const j = D.createElement(inner); j.textContent = s; e.append(j); } else e.textContent = s; return i ? [' ', e] : [e]; });
const FIT = {
  bold(D, W, h, name) { // widest letters that fill each line, never too tall
    const set = (box, max, low, tall) => { if (!box || !box.offsetWidth) return; const room = box.clientWidth, up = name.toUpperCase(); const make = L => { box.replaceChildren(...lines(D, L)); return [...box.querySelectorAll('span')].map(l => { l.className = 'l'; const put = (s, w) => { l.style.setProperty('--s', s.toFixed(2)); l.style.setProperty('--w', w.toFixed(1)); return l.getBoundingClientRect().width; };
        const cap = max == 3 ? Math.min(L.length == 1 ? 32 : 25, 64 / L.length) : tall / L.length; let s = cap, a = 50, b = 150, w0 = put(s, 50); if (w0 > room) { s = cap * room / w0 * .995; put(s, 50); return s; } if (put(s, 150) <= room) return s; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; put(s, m) > room ? b = m : a = m; } put(s, a); return s; }); };
      let best = null; for (let n = 1; n <= max; n++) { if (n > up.split(/\s+/).length) break; const L = breaks(up, n, L => L.length == n ? -Math.max(...L.map(x => x.length)) : -999), S = make(L), v = max == 3 ? S.reduce((a, b) => a + b) : Math.min(...S) * (n == 1 ? low : 1); if (!best || v > best[0] * 1.02) best = [v, L]; } make(best[1]); };
    set(h.querySelector('.ph'), 3, 1, 66); set(h.querySelector('.pc'), 2, 1.5, 21);
  },
  classic(D, W, h, name) { const f = { weight: 700, family: W.getComputedStyle(h).fontFamily }, L = breaks(name, 4, L => Math.min(310 / Math.max(...L.map(x => wide(x, f))), 158 / L.length, 104)); h.replaceChildren(...lines(D, L)); h.style.setProperty('--w', (Math.max(...L.map(x => wide(x, f))) * 1.02).toFixed(2)); h.style.setProperty('--l', L.length); },
  photo(D, W, h, name) { const f = { weight: W.getComputedStyle(h).fontWeight, family: W.getComputedStyle(h).fontFamily }, m = L => Math.max(...L.map(x => wide(x, f))), P = L => Math.min(330 / m(L), 178 / L.length, 116), L = breaks(name, 3, P); h.replaceChildren(...lines(D, L, 'span', 'i')); h.style.setProperty('--p', (P(L) / 3.9).toFixed(2) + 'vw'); h.style.setProperty('--d', (Math.min(690 / m(L), 250 / L.length, 200) / 13.6).toFixed(2) + 'vw'); },
  warm(D, W, h, name) { const L = breaks(name, 2, L => -Math.max(...L.map(x => x.length)) - L.length * 3); h.replaceChildren(...lines(D, L)); h.style.setProperty('--l', Math.max(7, ...L.map(x => x.length)) + 1); h.style.setProperty('--n', Math.max(12, name.length + 1)); },
  clean() {}
};
export const rename = (frame, style, name) => {
  const W = frame.contentWindow, D = W?.document; if (!D?.body) return; name = name.trim();
  let own; try { own = W.own ||= JSON.parse(D.getElementById('site').textContent).name; } catch { return; } const want = name || own; if (W.says === want || !W.says && want === own) { W.says = want; return; }
  // no gliding while the letters are measured
  const calm = D.createElement('style'); calm.textContent = '*,*::before,*::after{transition:none!important}'; D.head.append(calm); setTimeout(() => calm.remove(), 80);
  const h = D.querySelector('.home .hero h1, body.home h1, .hero h1'), named = h && style != 'clean' && (W.big ??= h.textContent.replace(/\s+/g, ' ').toLowerCase().includes(own.toLowerCase()));
  if (!W.spots) { W.spots = []; const t = D.createTreeWalker(D.body, W.NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('script,style') || named && h.contains(n) || !n.data.includes(own) ? 2 : 1 }); while (t.nextNode()) W.spots.push([t.currentNode, t.currentNode.data]); }
  for (const [n, was] of W.spots) n.data = was.split(own).join(want);
  for (const e of D.querySelectorAll('.top .name')) if (e.style.getPropertyValue('--len')) { e.style.setProperty('--len', Math.max(14, want.length)); e.style.setProperty('--word', Math.max(...want.split(' ').map(w => w.length))); }
  W.says = want; pen = D.createElement('canvas').getContext('2d'); if (named) FIT[style]?.(D, W, h, want);
  // anywhere else the name sits: smaller letters, and a break inside a word if there's no other way
  for (const e of new Set(W.spots.map(([n]) => n.parentElement))) { e.style.fontSize = e.style.overflowWrap = e.style.whiteSpace = e.style.minWidth = ''; const box = () => { const g = D.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }, room = () => W.innerWidth - 16 - (e.closest('.top') ? 70 * (W.innerWidth < 900) : 0); if (!e.offsetWidth || box().right <= room()) continue;
    e.style.whiteSpace = 'normal'; e.style.overflowWrap = 'anywhere'; e.style.minWidth = 0; for (let i = 0; i < 9 && box().right > room(); i++) e.style.fontSize = parseFloat(W.getComputedStyle(e).fontSize) * .9 + 'px'; }
  D.documentElement.style.overflowX = D.documentElement.scrollWidth > W.innerWidth ? 'clip' : '';
};
// Loads a sample into a frame, keeps the name on it from page to page, and calls back once it can be shown
export const load = (frame, url, style, name, done) => { frame.onload = async () => { const D = frame.contentDocument; if (!D || D.URL == 'about:blank') return; try { const W = frame.contentWindow, want = [...D.querySelectorAll('h1, .top .name')].map(e => { const c = W.getComputedStyle(e); return D.fonts.load(`${c.fontWeight} 40px ${c.fontFamily}`); }); await Promise.race([Promise.all([...want, D.fonts.ready]), new Promise(r => setTimeout(r, 4000))]); } catch {} rename(frame, style, name()); done?.(); }; frame.contentWindow ? frame.contentWindow.location.replace(url) : frame.src = url; };
