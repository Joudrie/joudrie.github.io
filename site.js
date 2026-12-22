// Sean's own site. Phone and email are the two lines below.
// A link made for one place: ?for=Their+Name&kind=food, garage, office or salon. It is a sample with their name on it, never their real site.
const ME = { phone: '(781) 281-9615', email: 'sitesbyseanj@gmail.com' };

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms)), make = (t, o) => Object.assign(document.createElement(t), o);
const DEMO = $('.shop').href.split('#')[0], Q = new URLSearchParams(location.search), kind = Q.get('kind');
let inside = null, name = (Q.get('for') || '').trim().slice(0, 48);

// The place that fits comes first, on the street and in the big windows.
if (kind) for (const L of [$$('.shop'), $$('.big')]) { const m = L.find(e => e.dataset.k == kind), f = L[0]; if (m && m != f) { const spot = make('i'); m.before(spot); f.before(m); spot.replaceWith(f); } }

// Contact signs
const digits = ME.phone.replace(/\D/g, ''), post = $('.post');
const signs = () => {
  const msg = `Hi Sean, I'd like to see a homepage for my business. It's called ${name ? name + '.' : ''}`; post.replaceChildren();
  const sign = (t, sub, href) => { const e = make('a', { href }); e.append(t, make('small', { textContent: sub })); post.append(e); };
  if (digits) { sign('Text me', ME.phone, `sms:+1${digits}?&body=${encodeURIComponent(msg)}`); sign('Call me', ME.phone, `tel:+1${digits}`); }
  if (ME.email) sign('Email me', ME.email, `mailto:${ME.email}?subject=${encodeURIComponent(name ? `A website for ${name}` : 'My website')}&body=${encodeURIComponent(msg)}`);
};
if (digits || ME.email) { $('.ask').hidden = false; $('nav a').hidden = false; }

// Lettering that always fits: shrinks until the longest word and the number of lines stay inside their space.
const fit = (e, W, H) => { e.style.fontSize = ''; for (let i = 0; i < 6; i++) { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), k = Math.min(1, W / b.width, Math.sqrt(H / b.height)); if (k > .995) break; e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * k * .99 + 'px'; } };
const board = e => { const W = e.clientWidth - 22; e.style.cssText = 'white-space:nowrap'; const r = document.createRange(); r.selectNodeContents(e); if (r.getBoundingClientRect().width > W / .62) { e.style.whiteSpace = 'normal'; e.style.textWrap = 'balance'; fit(e, W, parseFloat(getComputedStyle(e).fontSize) * 1.6); } else fit(e, W, 1e4); };

// Each shop window holds three pictures of a website. A shade comes down, the picture changes, the shade goes up.
const shops = $$('.shop').map(a => {
  const w = $('.win', a), im = [0, 1, 2].map(i => Object.assign(new Image(640, 800), { src: `img/${a.dataset.s}-${i}.webp`, alt: '', className: i ? '' : 'on' }));
  const shade = make('i', { className: 'shade' }), mine = make('span', { className: 'mine' }), nm = make('b'); mine.append(Object.assign(new Image(640, 800), { alt: '' }), nm); w.append(...im, mine, shade); return { a, w, im, shade, nm, own: $('.sign', a).textContent, n: 0, q: Promise.resolve() };
});
const roll = (s, swap) => s.q = s.q.then(async () => {
  if (calm) return swap(); const o = { duration: 420, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' };
  await s.shade.animate({ transform: ['translateY(-101%)', 'translateY(0)'] }, o).finished; swap(); await wait(140);
  await s.shade.animate({ transform: ['translateY(0)', 'translateY(-101%)'] }, { ...o, duration: 620 }).finished;
});
const change = s => roll(s, () => { s.im[s.n].classList.remove('on'); s.n = (s.n + 1) % 3; s.im[s.n].classList.add('on'); });
const seen = s => { const r = s.w.getBoundingClientRect(); return r.right > 60 && r.left < innerWidth - 60 && r.bottom > 80 && r.top < innerHeight - 80; };
if (!calm) (async () => { for (let i = 0; ; i++) { await wait(2600); if (document.hidden || inside || name) continue; const v = shops.filter(seen); if (v.length) await change(v[i % v.length]); } })();

// The big windows run the real samples. One is loaded when you get near it and put away once you have passed.
const bigs = $$('.big').map(s => ({ s, w: $('.bwin', s), shade: $('.bwin .shade', s), u: s.dataset.u, own: $('.sign', s).textContent, f: null, on: false, run: 0 }));
const inner = b => b.f?.contentWindow?.demo, size = b => { if (!b.f) return; const W = b.w.clientWidth, H = b.w.clientHeight, L = W < 700 ? Math.max(390, W) : Math.max(1080, W); b.k = W / L; b.f.style.cssText = `width:${L}px;height:${H / b.k}px;transform:scale(${b.k})`; };
const blind = (b, down) => b.shade.animate({ transform: down ? 'translateY(0)' : 'translateY(-101%)' }, { duration: calm || down ? 0 : 900, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished;
// A box opening inside a sample must not take the keyboard or move this page.
const quiet = w => { const P = w.HTMLDialogElement.prototype, show = P.showModal; P.showModal = function () { this.inert = true; show.call(this); }; };
const open = async b => {
  if (b.f) return; const f = b.f = make('iframe', { tabIndex: -1, src: `${DEMO}?site=1&name=${encodeURIComponent(name)}#${b.u}` }); f.inert = true; f.setAttribute('aria-hidden', 'true'); size(b); b.w.prepend(f);
  while (b.f == f && !inner(b)?.ready) await wait(120); if (b.f != f) return; inner(b).name(name); quiet(f.contentWindow); await wait(250); await blind(b, false); if (b.f == f) play(b);
};
const shut = b => { if (!b.f) return; b.run++; b.f.remove(); b.f = null; $('.tap', b.w)?.remove(); blind(b, true); };
// Taps through a sample the way a customer would. Stops as soon as the window leaves the screen.
const ACT = {
  food: async t => { await t.wait(1700); await t.tap('.tops button', 1); await t.wait(700); await t.tap('.tops button', 3); await t.wait(700); await t.tap('.tops button', 0); await t.wait(900); await t.tap('.pull'); await t.wait(2100); await t.tap('.add'); await t.wait(1500); await t.tap('.cart'); await t.wait(1500); await t.tap('.pop .slots button', 1); await t.wait(600); await t.tap('.pop .btn.full'); await t.wait(3200); },
  salon: async t => { await t.wait(1900); await t.tap('.bot .sw button', 2); await t.wait(1700); await t.tap('.bot .sw button', 3); await t.wait(1700); await t.tap('.bot .fin button', 2); await t.wait(1500); await t.tap('.bot .sw button', 1); await t.wait(1700); await t.tap('.bot .sw button', 5); await t.wait(1900); },
  garage: async t => { await t.wait(1900); await t.tap('.parts button', 0); await t.wait(1100); await t.tap('.kind button', 2); await t.wait(1300); await t.tap('.parts button', 2); await t.wait(700); await t.to('.ans'); await t.wait(1500); await t.tap('.probs button', 1); await t.wait(1700); await t.tap('.probs button', 2); await t.wait(2400); },
  office: async t => { await t.wait(1700); await t.tap('.tray [data-x]', 1); await t.wait(1000); await t.tap('.tray [data-x]', 1); await t.wait(1000); await t.tap('.tray .days button', 2); await t.wait(900); await t.tap('.tray .slots button:not(:disabled)', 2); await t.wait(1000); await t.tap('.end .btn'); await t.wait(3200); },
};
const STOP = {};
async function play(b) {
  if (calm || !b.on || !b.f || !inner(b)?.ready) return; const id = ++b.run, W = b.f.contentWindow, D = W.document, live = () => { if (b.run != id || !b.f) throw STOP; };
  const tap = $('.tap', b.w) || make('i', { className: 'tap' }); b.w.append(tap); let at = [b.w.clientWidth * .5, b.w.clientHeight * .8];
  const pause = async ms => { await wait(ms); live(); while (document.hidden) { await wait(400); live(); } }, scroll = y => W.lenis ? W.lenis.scrollTo(Math.max(0, y), { duration: .9, force: true }) : W.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  const t = { wait: pause,
    to: async s => { const e = D.querySelector(s); if (!e) return; scroll(e.getBoundingClientRect().top + W.scrollY - 24); await pause(1000); },
    tap: async (s, i = 0) => {
      let e = D.querySelectorAll(s)[i]; if (!e) return; let r = e.getBoundingClientRect(); const low = W.innerHeight - 100; if (!e.closest('dialog,.cart') && (r.top < 50 || r.bottom > low)) { scroll(W.scrollY + (r.top < 50 ? r.top - 90 : r.bottom - low)); await pause(950); r = e.getBoundingClientRect(); }
      if (e.closest('dialog') && r.bottom > W.innerHeight - 10) { const box = e.closest('.in'); box.scrollTo({ top: box.scrollTop + r.bottom - W.innerHeight + 60, behavior: 'smooth' }); await pause(600); r = e.getBoundingClientRect(); }
      const to = [Math.min(W.innerWidth - 24, Math.max(24, r.left + r.width / 2)) * b.k, (r.top + r.height / 2) * b.k], go = ([x, y], k = 1) => `translate(${x}px,${y}px) scale(${k})`;
      tap.animate({ opacity: 1 }, { duration: 160, fill: 'forwards' }); await tap.animate({ transform: [go(at), go(to)] }, { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished; at = to; live();
      await tap.animate({ transform: [go(to), go(to, .7), go(to)] }, { duration: 230 }).finished; live(); e = D.querySelectorAll(s)[i]; e?.dispatchEvent(new W.MouseEvent('click', { bubbles: true, cancelable: true, view: W }));
      tap.animate({ opacity: 0 }, { duration: 260, delay: 220, fill: 'forwards' });
    } };
  try { for (let first = true; ; first = false) { if (!first || b.used) { inner(b).again(); inner(b).name(name); W.scrollTo(0, 0); } b.used = true; await ACT[b.s.dataset.k](t); } } catch (e) { tap.animate({ opacity: 0 }, { duration: 120, fill: 'forwards' }); if (e != STOP) console.warn(e); }
}
const near = new IntersectionObserver(E => E.forEach(e => { const b = bigs.find(x => x.w == e.target); e.isIntersecting ? open(b) : shut(b); }), { rootMargin: '30% 0px' });
const watch = new IntersectionObserver(E => E.forEach(e => { const b = bigs.find(x => x.w == e.target), on = e.intersectionRatio > .5; if (on == b.on) return; b.on = on; on ? play(b) : b.run++; }), { threshold: [0, .5, .51, 1] });
for (const b of bigs) { b.s.style.setProperty('--n', 1); near.observe(b.w); watch.observe(b.w); }

// Their name on everything: signs, windows, samples, links and the message to me.
const letters = () => { for (const s of shops) { board($('.sign', s.a)); if (name) { const o = s.w.clientHeight; fit(s.nm, s.w.clientWidth * .9, o * ({ mechanic: .25, office: .062, studio: .125 }[s.a.dataset.s] || .24)); } } for (const b of bigs) board($('.sign', b.s)); };
const paint = () => {
  for (const s of shops) { $('.sign', s.a).textContent = name || s.own; if (name) s.nm.textContent = name; } for (const b of bigs) { $('.sign', b.s).textContent = name || b.own; inner(b)?.ready && inner(b).name(name); }
  for (const a of $$('a[href*="demo/"]')) a.href = DEMO + (name ? `?name=${encodeURIComponent(name)}` : '') + new URL(a.href).hash;
  $('.ask h2').textContent = name ? 'Want it for real?' : 'Want to see yours?'; $('.ask .off').textContent = name ? `I'll make the homepage for ${name}, free. Text me and I'll start.` : "Tell me the name of your place. I'll make the homepage."; signs(); letters();
};
const dress = () => { for (const s of shops) { const on = !!name; if (on) $('.mine img', s.w).src ||= `img/${s.a.dataset.s}-b.webp`; if (s.a.classList.contains('named') != on && s.want != on) { s.want = on; roll(s, () => { s.a.classList.toggle('named', !!name); s.want = undefined; letters(); }); } } };
const box = $('#nm'), put = v => { name = v.trim().slice(0, 48); paint(); dress(); clearTimeout(put.t); put.t = setTimeout(() => { const p = new URLSearchParams(); if (name) p.set('for', name); if (kind) p.set('kind', kind); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '')); }, 500); };
box.oninput = () => put(box.value); box.onfocus = () => { for (const s of shops) new Image().src = `img/${s.a.dataset.s}-b.webp`; };
$('.try').onsubmit = e => { e.preventDefault(); if (!box.value.trim()) return box.focus(); box.blur(); $('#street').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
if (name) { // opened from a link made for one place
  box.value = name; $('h1').textContent = `This could be ${name}.`; $('.try label').textContent = 'I’m Sean. I put your name on a few samples so you can picture it.'; document.title = `A sample for ${name}, by Sean Joudrie`; document.head.append(make('meta', { name: 'robots', content: 'noindex' }));
  for (const s of shops) { s.a.classList.add('named'); $('.mine img', s.w).src = `img/${s.a.dataset.s}-b.webp`; }
}
paint(); Promise.all(['400 30px Shrikhand', '900 30px "Big Shoulders Display"', '800 30px "Bricolage Grotesque"', '700 30px "Bricolage Grotesque"', '800 30px Syne'].map(f => document.fonts.load(f))).then(letters, letters); let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { letters(); bigs.forEach(size); }, 120); });

// Tap a shop: the window grows until you are in the website.
for (const s of shops) s.a.addEventListener('click', e => {
  if (calm || e.metaKey || e.ctrlKey || e.shiftKey || inside) return; e.preventDefault();
  const r = s.w.getBoundingClientRect(), k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.02; inside = s.w.cloneNode(true); inside.classList.add('go'); inside.querySelector('.shade')?.remove(); const g = make('div', { className: s.a.className }); g.classList.add('ghost'); g.append(inside);
  Object.assign(inside.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(g); inside.top = g;
  const x = innerWidth / 2 - (r.left + r.width / 2), y = innerHeight / 2 - (r.top + r.height / 2);
  inside.animate({ transform: ['none', `translate(${x}px,${y}px) scale(${k})`], borderRadius: ['4px', '0px'] }, { duration: 760, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished.then(() => { location.href = s.a.href; });
});
addEventListener('pageshow', () => { inside?.top.remove(); inside = null; });

// The street is dark in the evening. Tap a lamp to switch it.
const night = on => { document.body.classList.toggle('night', on); $('meta[name=theme-color]').content = on ? '#161d52' : '#8ccdf3'; for (const l of $$('.lamp')) l.setAttribute('aria-label', on ? 'Turn the street lights off' : 'Turn the street lights on'); };
const h = new Date().getHours(); night(h >= 17 || h < 6); for (const l of $$('.lamp')) l.onclick = () => night(!document.body.classList.contains('night'));
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('ready')));
