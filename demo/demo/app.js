// Runs the demo: which business, which style, colors, font and name. Open with ?site=1 to hide the demo buttons. Sean's own site shows it that way inside its big windows and plays it by itself.
import { $, $$, BY, calm, el, wide, reveal, glide, lock, tint, pullDown } from './kit.js';
import restaurant from './restaurant.js';
import mechanic from './mechanic.js';
import office from './office.js';
import salon from './salon.js';
gsap.registerPlugin(ScrollTrigger, SplitText); ScrollTrigger.config({ ignoreMobileResize: true });
if (!calm && window.Lenis && matchMedia('(hover:hover) and (pointer:fine)').matches) { window.lenis = new Lenis({ autoRaf: false, lerp: .13 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); }
const T = [
  { id: 'restaurant', ff: ['Shrikhand', 'Karla', 'Alfa Slab One', 'Rubik'], label: 'Restaurant', c: '#cf3517', name: "Sean's Kitchen", ...restaurant },
  { id: 'mechanic', ff: ['Big Shoulders Display', 'Barlow', 'Chakra Petch', 'Archivo'], label: 'Mechanic', c: '#f5a11a', dk: 1, name: "Sean's Garage", ...mechanic },
  { id: 'office', ff: ['Bricolage Grotesque', 'Onest', 'Hanken Grotesk'], label: 'Office', c: '#1d63d8', name: "Sean's Office", ...office },
  { id: 'nails-hair', ff: ['Syne', 'Onest', 'Jost', 'Italiana', 'Unbounded', 'Caveat'], label: 'Nails & hair', c: '#b92a78', name: "Sean's Studio", ...salon },
];
const FONTS = [['', 'Original'], ['"Big Shoulders Display"', 'Bold'], ['"Alfa Slab One"', 'Classic'], ['"Bricolage Grotesque"', 'Friendly'], ['Shrikhand', 'Script'], ['Syne', 'Modern']];
const Q = new URLSearchParams(location.search), KEY = 'site-demo';
const st = { t: 0, s: [0, 0, 0, 0], name: '', look: {}, font: '', picks: [] };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) Object.assign(st, { name: o.name || '', look: o.look || {}, font: o.font || '', picks: o.picks || [] }); } catch { }
if (Q.has('name')) st.name = Q.get('name').slice(0, 48); if (Q.has('font')) st.font = (FONTS.find(f => f[1] == Q.get('font')) || FONTS[0])[0];
if (Q.has('site')) document.body.classList.add('bare');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ name: st.name, look: st.look, font: st.font, picks: st.picks })); } catch { } };
const stage = $('#stage'), dock = $('#dock'), wipe = $('#wipe'), thumb = $('.thumb'); let life = null, G = null, root = null, busy = false, next = null;
const cur = () => T[st.t].styles[st.s[st.t]], title = () => st.name || T[st.t].name;
export const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); };

const paint = () => {
  const s = cur(), L = s.looks[st.look[s.id] || 0] || s.looks[0]; root.removeAttribute('style');
  for (const [k, v] of Object.entries({ card: L.v.bg, b: L.v.a, ...L.v })) root.style.setProperty('--' + k, v); tint(L.v.bg);
  if (st.font) root.style.setProperty('--fd', st.font);
  const n = title(); root.style.setProperty('--n', Math.max(6, n.length)); root.style.setProperty('--w', Math.max(5, ...n.split(' ').map(x => x.length)));
  $$('[data-nm]', root).forEach(e => { if (e.textContent != n) e.textContent = n; });
  fit(); $$('.mine .dots i').forEach((e, i) => { e.style.background = [L.v.a, L.v.b || L.v.ink, L.v.bg][i]; });
  root.dispatchEvent(new CustomEvent('look', { detail: L.v }));
};
// Any name fits: shrinks the lettering until the longest word and the number of lines stay inside their space.
const fit = () => { if (!root) return; $$('[data-nm]', root).forEach(s => {
  const e = s.parentElement; if (e.closest('.bar,.msg')) return; e.style.fontSize = ''; const inner = x => { const c = getComputedStyle(x); return x.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); }, lim = Math.min(inner(e) || 1e4, inner(e.parentElement) || 1e4), cap = e.tagName == 'H1' ? innerHeight * (parseFloat(getComputedStyle(e).getPropertyValue('--cap')) || (wide() ? .45 : .32)) : 1e4;
  for (let i = 0; i < 4; i++) { const w = Math.max(s.offsetWidth, s.scrollWidth), h = e.offsetHeight, k = Math.min(w > lim + 1 ? lim / w * .985 : 1, h > cap + 1 ? Math.sqrt(cap / h) : 1); if (k == 1) break; e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * k + 'px'; }
}); };
const mount = () => {
  life && life.abort(); lock(false); G && G.revert(); ScrollTrigger.getAll().forEach(x => x.kill());
  life = new AbortController(); const s = cur(); stage.innerHTML = `<div class="site ${s.id}"></div>`; root = stage.firstChild;
  const ctx = { root, sig: life.signal, go: i => set(st.t, i), toast, name: title };
  root.innerHTML = s.html(ctx); if (s.nav) bar(s, ctx); paint(); glide(0, true); scrollTo({ top: 0, behavior: 'instant' });
  G = gsap.context(() => { s.run(root, ctx); }, root); reveal(root, life.signal); ScrollTrigger.refresh();
  history.replaceState(null, '', location.search + `#${T[st.t].id}/${s.slug}`); document.title = title();
};
// Top bar: slides in once the first screen is behind you. On a phone it hides going down and comes back going up.
const bar = (s, ctx) => {
  const b = el(`<nav class="bar" aria-label="On this page"><button class="bn" data-nm></button><div>${s.nav.links.map(([n]) => `<button>${n}</button>`).join('')}</div><button class="btn">${s.nav.cta[0]}</button></nav>`), first = $('section', ctx.root), S = s.nav.links.map(([, q]) => $(q, ctx.root)), B = $$('div button', b), jump = q => typeof q == 'number' ? ctx.go(q) : glide($(q, ctx.root).getBoundingClientRect().top + scrollY - (wide() ? 70 : 20));
  ctx.root.prepend(b); let edge = 1e9, tops = [], last = 0, low = 0, on = false, at = -1; const measure = () => { const y = scrollY; edge = first.getBoundingClientRect().bottom + y - innerHeight * .3; tops = S.map(e => e.getBoundingClientRect().top + y); };
  const move = () => { const y = scrollY, dn = y > last + 3, up = y < low - 40; if (dn || y > low) low = y; if (y < edge) on = false; else if (wide() || up) on = true; else if (dn) on = false; if (dn || y < last - 3) last = y; if (y < low - 140) low = y + 60; b.classList.toggle('on', on); let k = -1; tops.forEach((t, i) => { if (t < y + innerHeight * .45) k = i; }); if (k != at) { at = k; B.forEach((x, i) => x.classList.toggle('now', i == k)); } };
  $('.bn', b).onclick = () => glide(0); B.forEach((x, i) => { x.onclick = () => jump(s.nav.links[i][1]); }); b.lastElementChild.onclick = () => jump(s.nav.cta[1]);
  const ro = new ResizeObserver(measure); ro.observe(ctx.root); ctx.sig.addEventListener('abort', () => ro.disconnect()); addEventListener('scroll', move, { signal: ctx.sig, passive: true });
};
const buttons = () => {
  const S = $('.styles'); $$('button', S).forEach(b => b.remove());
  T[st.t].styles.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.label; b.setAttribute('aria-pressed', i == st.s[st.t]); b.onclick = () => set(st.t, i); S.append(b); }); slide(0);
};
const slide = d => { const b = $('.styles [aria-pressed=true]'); if (b) gsap.to(thumb, { x: b.offsetLeft, width: b.offsetWidth, duration: d, ease: 'back.out(1.4)' }); };
const fonts = L => [...document.fonts].filter(f => L.includes(f.family.replace(/["']/g, ''))).map(f => f.load().catch(() => 0));
const warm = () => Promise.race([Promise.all([...(cur().pre || []).map(n => { const i = new Image(); i.src = `img/${n}.webp`; return i.decode().catch(() => 0); }), ...fonts(T[st.t].ff)]), new Promise(r => setTimeout(r, 1200))]);

async function set(t, i, how) { // a tap during a switch waits its turn; only the last one counts
  if (busy) { next = [t, i, how]; return; } busy = true;
  try { await swap(t, i, how); while (next) { const n = next; next = null; await swap(...n); } } finally { busy = false; }
}
addEventListener('click', e => { if (!busy || e.target != document.documentElement) return; const b = $$('button', dock).find(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom; }); b && b.click(); });
async function swap(t, i, how) {
  if (t == st.t && i == st.s[t] && root) return; const same = t == st.t, dir = i > st.s[t] ? 1 : -1; st.t = t; st.s[t] = i;
  $$('.types button').forEach((b, k) => b.setAttribute('aria-pressed', k == t));
  if (same) { $$('.styles button').forEach((b, k) => b.setAttribute('aria-pressed', k == i)); slide(.5); } else buttons();
  const ready = warm();
  if (calm || how == 'cut') { await ready; mount(); return; }
  if (same && document.startViewTransition) {
    await ready; document.documentElement.style.setProperty('--dir', dir); document.documentElement.classList.toggle('back', dir < 0);
    const v = document.startViewTransition(mount); await v.finished.catch(() => 0); return;
  }
  const { I, LT } = cover(same ? cur().label : T[t].label);
  gsap.set(I, { yPercent: 104 }); gsap.set(LT, { yPercent: 135 });
  await gsap.timeline().to(I, { yPercent: 0, duration: .44, stagger: .055, ease: 'power2.inOut' }).to(LT, { yPercent: 0, duration: .34, stagger: .014, ease: 'back.out(1.5)' }, .3);
  await ready; mount();
  await lift(I, LT);
}
// The colored sheets and the big word on them
const cover = word => {
  const I = $$('i', wipe), B = $('b', wipe), c = T[st.t].c; wipe.hidden = false; I.forEach((e, k) => { e.style.background = ['#14110f', `color-mix(in srgb,${c} 72%,#000)`, c][k]; }); B.style.color = T[st.t].dk ? '#1c1204' : '#fff';
  B.innerHTML = `<em>${[...word].map(x => `<span>${x == ' ' ? '&nbsp;' : x}</span>`).join('')}</em>`; return { I, LT: B.firstChild.children };
};
const lift = async (I, LT) => { const L = gsap.timeline({ delay: .04 }); if (LT.length) L.to(LT, { yPercent: -135, duration: .24, stagger: .01, ease: 'power2.in' }, 0); await L.to([I[2], I[1], I[0]], { yPercent: -108, duration: .54, stagger: .055, ease: 'power3.inOut' }, .06); wipe.hidden = true; };

// bottom buttons. Tapping the business you're already on moves to its next style.
T.forEach((x, i) => { const b = document.createElement('button'); b.textContent = x.label; b.style.setProperty('--c', x.c); if (x.dk) b.className = 'dk'; b.onpointerdown = e => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); }; b.onclick = () => i == st.t ? set(i, (st.s[i] + 1) % x.styles.length) : set(i, st.s[i]); $('.types').append(b); });

// Make it yours
const Y = $('#yours');
const panel = () => {
  const s = cur(), L = st.look[s.id] || 0, on = b => `aria-pressed="${b}"`;
  Y.innerHTML = `<form method="dialog"><div class="top"><h2>Make it yours</h2><button class="btn alt">Done</button></div>
  <label><h3>Your business name</h3><input id="yn" maxlength="48" autocomplete="off" placeholder="${T[st.t].name}" value=""></label>
  <div><h3>Colors</h3><div class="looks">${s.looks.map((l, i) => `<button type="button" ${on(i == L)}><span><i style="background:${l.v.bg}"></i><i style="background:${l.v.a}"></i><i style="background:${l.v.b || l.v.ink}"></i></span>${l.n}</button>`).join('')}</div></div>
  <div><h3>Lettering</h3><div class="fonts">${FONTS.map(([f, n]) => `<button type="button" ${on(st.font == f)} style='font-family:${f || (s.looks[0].v.fd)}'>${n}</button>`).join('')}</div></div>
  <div><h3>Things we can put on your site</h3><ul class="ideas">${T.flatMap((t, ti) => t.styles.flatMap((x, si) => x.ideas.map(([n, d, sel]) => ({ ti, si, n, d, sel })))).sort((a, b) => (a.ti != st.t) - (b.ti != st.t)).map(o => `<li><button type="button" class="see" data-g="${o.ti},${o.si},${o.sel}">${o.n}<small>${o.d}</small></button><button type="button" class="pick" data-n="${o.n}" aria-label="Pick ${o.n}" ${on(st.picks.includes(o.n))}>♥</button></li>`).join('')}</ul></div>
  <div class="row"><button type="button" class="btn" id="cp">Copy my picks</button><button type="button" class="btn alt" id="rs">Start over</button></div></form>`;
  $('#yn').value = st.name; $('#yn').oninput = e => { st.name = e.target.value.trimStart(); paint(); save(); }; $('#yn').onfocus = () => glide(0); $('form', Y).onsubmit = e => { e.preventDefault(); shutY(); }; pullDown($('.top', Y), Y, shutY);
  $$('.looks button', Y).forEach((b, i) => { b.onclick = () => { st.look[s.id] = i; if (!calm && s.id != 's1') { root.classList.add('morph'); clearTimeout(panel.m); panel.m = setTimeout(() => root.classList.remove('morph'), 800); } $$('.looks button', Y).forEach((x, k) => x.setAttribute('aria-pressed', k == i)); paint(); save(); }; });
  $$('.fonts button', Y).forEach((b, i) => { b.onclick = () => { st.font = FONTS[i][0]; $$('.fonts button', Y).forEach((x, k) => x.setAttribute('aria-pressed', k == i)); paint(); ScrollTrigger.refresh(); save(); document.fonts.ready.then(fit); }; });
  $$('.pick', Y).forEach(b => { b.onclick = () => { const n = b.dataset.n, k = !st.picks.includes(n); st.picks = k ? [...st.picks, n] : st.picks.filter(x => x != n); b.setAttribute('aria-pressed', k); save(); }; });
  $$('.see', Y).forEach(b => { b.onclick = async () => { const [t, i, sel] = b.dataset.g.split(','); await shutY(); await set(+t, +i); const e = $(sel, root); if (!e) return; const y = e.getBoundingClientRect().top + scrollY - 70; glide(y < innerHeight * .4 ? 0 : y); setTimeout(() => { e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 1600); }, 500); }; });
  $('#cp').onclick = async () => { const s = cur(), t = `${title()}\nStyle: ${T[st.t].label}, ${s.label}\nColors: ${s.looks[st.look[s.id] || 0].n}\nLettering: ${FONTS.find(f => f[0] == st.font)[1]}\nWants: ${st.picks.join(', ') || 'nothing picked yet'}\nLink: ${location.origin}${location.pathname}?${new URLSearchParams({ site: 1, name: title(), look: st.look[s.id] || 0, ...(st.font ? { font: FONTS.find(f => f[0] == st.font)[1] } : {}) })}#${T[st.t].id}/${s.slug}`; try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { toast(t); } };
  $('#rs').onclick = () => { Object.assign(st, { name: '', look: {}, font: '', picks: [] }); save(); paint(); panel(); };
};
const shutY = () => new Promise(r => { const end = () => { Y.close(); lock(false); gsap.set(Y, { clearProps: 'transform,opacity' }); r(); }; if (!Y.open) return r(); if (calm) return end(); gsap.to(Y, { ...(wide() ? { y: 50, opacity: 0 } : { yPercent: 104 }), duration: .36, ease: 'power3.in', overwrite: true, onComplete: end }); });
$('.mine').onclick = () => { panel(); Y.showModal(); Y.scrollTop = 0; lock(true); };
Y.addEventListener('click', e => { const r = Y.getBoundingClientRect(); if (e.target == Y && (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right)) shutY(); }); Y.addEventListener('cancel', e => { e.preventDefault(); shutY(); });

const [ht, hs] = location.hash.slice(1).split('/'), t0 = Math.max(0, T.findIndex(x => x.id == ht)), s0 = Math.max(0, T[t0].styles.findIndex(x => x.slug == hs));
st.t = t0; st.s[t0] = s0; $$('.types button').forEach((b, k) => b.setAttribute('aria-pressed', k == t0)); buttons();
if (Q.has('look')) st.look = { ...st.look, [cur().id]: +Q.get('look') || 0 };
const boot = cover(Q.has('site') ? '' : T[t0].label); if (Q.has('site')) boot.I.forEach(e => { e.style.background = (cur().looks[st.look[cur().id] || 0] || cur().looks[0]).v.bg; });
busy = true; if (calm) wipe.hidden = true; else if (boot.LT.length) { const by = el(`<small>Built by ${BY}</small>`); $('b', wipe).append(by); gsap.from(boot.LT, { yPercent: 135, duration: .5, stagger: .02, ease: 'back.out(1.5)' }); gsap.from(by, { y: 16, opacity: 0, delay: .25, duration: .5, ease: 'power3.out' }); }
Promise.all([warm(), new Promise(r => setTimeout(r, calm || !boot.LT.length ? 0 : 1150))]).then(async () => { mount(); slide(0); if (!calm && boot.LT.length) gsap.to('#wipe small', { opacity: 0, y: -10, duration: .2 }); if (!calm) await lift(boot.I, boot.LT); busy = false; window.demo.ready = true; if (next) { const n = next; next = null; set(...n); }
  setTimeout(() => { import('./3d/3d.js'); fonts(T.flatMap(t => t.ff)); T.forEach(t => t.styles.forEach(s => (s.pre || []).forEach(n => { new Image().src = `img/${n}.webp`; }))); }, 900); });
addEventListener('resize', () => { slide(0); fit(); });
window.demo = { set, T, st, name: n => { st.name = n.slice(0, 48); if (root) paint(); }, again: () => { if (!busy) mount(); } };
if ('serviceWorker' in navigator && location.protocol == 'https:') navigator.serviceWorker.register('sw.js').catch(() => 0);
