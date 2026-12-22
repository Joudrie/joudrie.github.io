// Small helpers every style uses. Each style file exports objects shaped like { id, label, looks, html(ctx), run(root, ctx) }.
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wide = () => innerWidth >= 860;
export const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
export const pic = (n, alt, attr = '') => `<img src="img/${n}.webp" alt="${alt}" decoding="async" ${attr}>`;
export const nm = '<span data-nm></span>';
export const usd = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
// The facts every page repeats. Change them once here.
export const BIZ = { phone: '(781) 555-0100', street: 'Main Street', town: 'Wakefield' };
// Who built it. Shows on the opening screen and at the bottom of every style.
export const BY = 'Sean Joudrie';
export const clamp = (a, v, b) => Math.min(b, Math.max(a, v));

// Hours: one [open, close] per weekday starting Sunday, in 24 hour numbers. null means closed.
export const hr = h => { const m = Math.round(h % 1 * 60), t = Math.floor(h); return ((t + 11) % 12 + 1) + (m ? ':' + String(m).padStart(2, '0') : '') + (t % 24 < 12 ? ' AM' : ' PM'); };
export const now = () => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }).replace(/\u202f/g, ' ')); return { d, day: d.getDay(), h: d.getHours() + d.getMinutes() / 60 }; };
const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const status = H => {
  const { day, h } = now(), t = H[day];
  if (t && h >= t[0] && h < t[1]) return { open: true, text: `Open now, until ${hr(t[1])}` };
  if (t && h < t[0]) return { open: false, text: `Opens today at ${hr(t[0])}` };
  for (let i = 1; i < 8; i++) { const n = H[(day + i) % 7]; if (n) return { open: false, text: `Closed. Opens ${i == 1 ? 'tomorrow' : DN[(day + i) % 7]} at ${hr(n[0])}` }; }
};
export const hours = H => [1, 2, 3, 4, 5, 6, 0].map(i => `<li${i == now().day ? ' class="today"' : ''}><span>${DN[i]}</span><span>${H[i] ? hr(H[i][0]) + ' to ' + hr(H[i][1]) : 'Closed'}</span></li>`).join('');

// Next open days, and the times on one day. Some times are shown as taken so it looks like a real week.
export const nextDays = (H, n = 10) => { const out = [], d = now().d; for (let i = 1; out.length < n; i++) { const x = new Date(d); x.setDate(d.getDate() + i); const md = (x.getMonth() + 1) + '/' + x.getDate(); if (H[x.getDay()] && md != '12/25' && md != '1/1') out.push({ dow: DN[x.getDay()], d: x.getDate(), mon: x.toLocaleString('en-US', { month: 'short' }), H: H[x.getDay()], key: md }); } return out; };
export const picker = (box, H, { step = 1, from = 0, max = 9, on }) => {
  const D = nextDays(H), days = $('.days', box), slots = $('.slots', box); let day = D[0], time = null;
  days.innerHTML = D.map((x, i) => `<button type="button" aria-pressed="${!i}"><small>${x.dow.slice(0, 3)}</small><b>${x.d}</b><small>${x.mon}</small></button>`).join('');
  const draw = () => { let h = ''; for (let t = Math.max(day.H[0], from), n = 0; t < day.H[1] && n < max; t += step, n++) h += `<button type="button" aria-pressed="false" ${(day.d * 31 + Math.round(t * 2) * 17) % 7 < 2 ? 'disabled' : ''} data-t="${t}">${hr(t)}</button>`; slots.innerHTML = h; };
  const press = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x == b));
  days.onclick = e => { const b = e.target.closest('button'); if (!b) return; day = D[[...days.children].indexOf(b)]; time = null; press([...days.children], b); draw(); if (!calm) gsap.from(slots.children, { y: 14, opacity: 0, stagger: .025, duration: .35 }); days.scrollTo({ left: days.scrollLeft + b.getBoundingClientRect().left - days.getBoundingClientRect().left - (days.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); on(day, time); };
  slots.onclick = e => { const b = e.target.closest('button:not(:disabled)'); if (!b) return; time = +b.dataset.t; press([...slots.children], b); on(day, time); };
  draw(); on(day, time);
};

// Gliding scroll. On a computer the wheel is smoothed by Lenis, on a phone the browser already does it.
export const glide = (y, now) => { y = Math.max(0, y); if (window.lenis) return lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4), force: true }); scrollTo({ top: y, behavior: now || calm ? 'instant' : 'smooth' }); };
// Holds the page still behind an open panel.
export const lock = on => { document.documentElement.classList.toggle('lock', on); if (window.lenis) on ? lenis.stop() : lenis.start(); };
// Browser bar on phones takes the color of the page.
export const tint = c => { const m = $('meta[name=theme-color]'); if (m) m.content = c; };
// Pauses a repeating animation while it is off screen.
export const awake = (tw, e, sig) => { const o = new IntersectionObserver(([x]) => tw.paused(!x.isIntersecting)); o.observe(e); sig.addEventListener('abort', () => { o.disconnect(); tw.kill(); }); return tw; };

export const when = (d, t) => `${d.dow}, ${d.mon} ${d.d}${t == null ? '' : ' at ' + hr(t)}`;

// Pop-up panel in the look of the current site.
export const pop = (ctx, title, html, run) => {
  const d = el(`<dialog class="pop" aria-label="${title}"><div class="shade"></div><div class="in" tabindex="-1" autofocus data-lenis-prevent><div class="top"><h2>${title}</h2><button class="x" type="button" aria-label="Close"></button></div><div class="body">${html}</div></div></dialog>`), p = $('.in', d); let shut = false;
  ctx.root.append(d); d.showModal(); lock(true);
  const close = () => { if (shut) return; shut = true; lock(false); if (calm) return d.remove(); gsap.to($('.shade', d), { opacity: 0, duration: .3 }); gsap.to(p, { ...(wide() ? { y: 24, scale: .97, opacity: 0 } : { yPercent: 104 }), duration: .34, ease: 'power3.in', overwrite: true, onComplete: () => d.remove() }); };
  if (calm) $('.shade', d).style.opacity = 1; else { gsap.to($('.shade', d), { opacity: 1, duration: .4 }); gsap.from(p, { ...(wide() ? { y: 46, scale: .95, opacity: 0 } : { yPercent: 100 }), duration: .6, ease: 'expo.out', clearProps: 'transform,opacity' }); gsap.from($$('.body>*', d), { y: 22, opacity: 0, duration: .5, stagger: .05, delay: .12, ease: 'power3.out', clearProps: 'transform,opacity' }); }
  $('.x', d).onclick = close; $('.shade', d).onclick = close; d.oncancel = e => { e.preventDefault(); close(); }; pullDown($('.top', d), p, close);
  run && run($('.body', d), close); return { d, close };
};
// On a phone, a panel can be pulled down by its top edge to close it.
export const pullDown = (head, p, close) => {
  let y0 = null, y = 0, t = 0, v = 0; const up = () => { if (y0 == null) return; y0 = null; y > 110 || v > .5 ? close() : gsap.to(p, { y: 0, duration: .45, ease: 'back.out(1.5)' }); };
  head.addEventListener('pointerdown', e => { if (wide() || e.target.closest('button')) return; y0 = e.clientY; y = v = 0; t = e.timeStamp; head.setPointerCapture(e.pointerId); });
  head.addEventListener('pointermove', e => { if (y0 == null) return; const n = Math.max(0, e.clientY - y0), dt = Math.max(1, e.timeStamp - t); v = v * .5 + (n - y) / dt * .5; y = n; t = e.timeStamp; gsap.set(p, { y }); });
  for (const n of ['pointerup', 'pointercancel']) head.addEventListener(n, up);
};
// Tap a photo and it grows out of its spot to fill the screen. Tap again and it goes back.
export const zoom = (ctx, im) => {
  const a = im.getBoundingClientRect(), R = im.naturalWidth / im.naturalHeight || 1, mw = innerWidth * (wide() ? .8 : .94), mh = innerHeight * .84, w = Math.min(mw, mh * R), h = w / R, s = Math.max(a.width / w, a.height / h), ix = Math.max(0, (w - a.width / s) / 2), iy = Math.max(0, (h - a.height / s) / 2);
  const d = el(`<dialog class="zoom" aria-label="${im.alt || 'Photo'}"><div class="shade"></div><button aria-label="Close photo"><img src="${im.src}" alt="${im.alt}"></button></dialog>`), b = $('button', d), from = { x: a.left + a.width / 2 - innerWidth / 2, y: a.top + a.height / 2 - innerHeight / 2, scale: s, clipPath: `inset(${iy}px ${ix}px round ${24 / s}px)` }, flat = { x: 0, y: 0, scale: 1, clipPath: 'inset(0px 0px round 14px)' }; let shut = false;
  b.style.cssText = `width:${w}px;height:${h}px;left:${(innerWidth - w) / 2}px;top:${(innerHeight - h) / 2}px`; ctx.root.append(d); d.showModal(); lock(true); im.style.visibility = 'hidden';
  const done = () => { im.style.visibility = ''; d.remove(); }, close = () => { if (shut) return; shut = true; lock(false); if (calm) return done(); gsap.to($('.shade', d), { opacity: 0, duration: .4 }); gsap.to(b, { ...from, duration: .5, ease: 'power3.inOut', overwrite: true, onComplete: done }); };
  if (calm) $('.shade', d).style.opacity = 1; else { gsap.to($('.shade', d), { opacity: 1, duration: .45 }); gsap.fromTo(b, from, { ...flat, duration: .7, ease: 'expo.out' }); }
  d.onclick = close; d.oncancel = e => { e.preventDefault(); close(); };
};
export const pressOne = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x == b));

// Number that counts to its new value.
export const count = (e, to, fmt = usd) => { const o = { v: +e.dataset.v || 0 }; e.dataset.v = to; if (calm) return e.textContent = fmt(to); gsap.to(o, { v: to, duration: .7, ease: 'power3.out', onUpdate: () => { e.textContent = fmt(Math.round(o.v)); }, onComplete: () => { e.textContent = fmt(to); } }); };

// Drag with speed. move(dx, dy, e) while down, end(vx, vy, moved) on release.
export const drag = (e, sig, { start, move, end, both }) => {
  let on = false, x, y, vx = 0, vy = 0, t, far = 0; e.style.touchAction = both ? 'none' : 'pan-y';
  e.addEventListener('pointerdown', v => { if (v.button || v.target.closest('[data-nodrag]')) return; on = true; x = v.clientX; y = v.clientY; t = v.timeStamp; vx = vy = far = 0; start && start(v); }, { signal: sig });
  addEventListener('pointermove', v => { if (!on) return; const dx = v.clientX - x, dy = v.clientY - y, dt = Math.max(1, v.timeStamp - t); vx = vx * .6 + dx / dt * .4; vy = vy * .6 + dy / dt * .4; far += Math.abs(dx) + Math.abs(dy); x = v.clientX; y = v.clientY; t = v.timeStamp; move(dx, dy, v); }, { signal: sig });
  const up = v => { if (!on) return; on = false; if (v.timeStamp - t > 80) vx = vy = 0; end && end(vx, vy, far); };
  addEventListener('pointerup', up, { signal: sig }); addEventListener('pointercancel', () => { if (!on) return; on = false; end && end(0, 0, far); }, { signal: sig });
  e.addEventListener('dragstart', v => v.preventDefault(), { signal: sig });
  e.addEventListener('click', v => { if (far > 8) { v.preventDefault(); v.stopPropagation(); far = 0; } }, { signal: sig, capture: true });
};

// Things that fade or open as they come on screen. Headings rise word by word out of their own line.
export const reveal = (root, sig) => {
  const heads = calm ? [] : $$('h2[data-up]', root); heads.forEach(h => { h.removeAttribute('data-up'); h.classList.add('rise'); });
  const rise = h => { h.classList.remove('rise'); const s = SplitText.create(h, { type: 'lines,words', mask: 'lines', linesClass: 'rl', aria: 'auto' }); gsap.from(s.words, { yPercent: 135, rotate: 5, transformOrigin: '0 100%', duration: .95, stagger: .05, ease: 'expo.out', onComplete: () => s.revert() }); };
  const o = new IntersectionObserver(E => E.forEach(e => { if (!e.isIntersecting) return; o.unobserve(e.target); e.target.classList.contains('rise') ? rise(e.target) : e.target.classList.add('in'); }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  [...$$('[data-up],[data-open]', root), ...heads].forEach(e => o.observe(e)); sig.addEventListener('abort', () => o.disconnect());
};

// Runs draw(time) only while the element is on screen.
export const loop = (e, sig, draw) => { let id = 0, on = false; const f = t => { draw(t); id = requestAnimationFrame(f); }; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting && !on) { on = true; id = requestAnimationFrame(f); } else if (!x.isIntersecting && on) { on = false; cancelAnimationFrame(id); } }); o.observe(e); sig.addEventListener('abort', () => { cancelAnimationFrame(id); o.disconnect(); }); };

// Loads the 3D pieces only when a style needs them.
export const three = () => import('./3d/3d.js');
export const css = (root, v) => getComputedStyle(root).getPropertyValue(v).trim();

// Address, phone and hours block at the end of every style. The number is a made-up 555 one.
export const foot = (H, head) => `<section class="foot"><div><h2 data-up>${head}</h2><div data-up style="--i:1"><p class="st"><i class="${status(H).open ? 'on' : ''}"></i>${status(H).text}</p><p>${BIZ.street}, ${BIZ.town}</p></div><div class="acts" data-up style="--i:2"><a class="btn" href="#" data-say="On a real site this calls you.">Call ${BIZ.phone}</a><a class="btn alt" href="#" data-say="On a real site this opens the map.">Directions</a></div></div><ul class="hrs" data-up style="--i:3">${hours(H)}</ul><p class="by" data-up>Built by <b>${BY}</b></p></section>`;
// Links that only make sense on a real site say what they would do.
export const say = ctx => ctx.root.addEventListener('click', e => { const a = e.target.closest('[data-say]'); if (a) { e.preventDefault(); ctx.toast(a.dataset.say); } });
export const to = (root, s) => { const e = $(s, root); if (e) glide(e.getBoundingClientRect().top + scrollY - (wide() ? 40 : 20)); };
