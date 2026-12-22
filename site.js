// Sean's own site. Fill in the phone or email below and the contact part shows up.
const ME = { phone: '', email: 'sitesbyseanj@gmail.com' };

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));

// Contact signs
const digits = ME.phone.replace(/\D/g, ''), post = $('.post'), first = "Hi Sean, I'd like to see a homepage for my business. It's called ";
const sign = (t, sub, href) => { const e = document.createElement('a'); e.href = href; e.append(t, Object.assign(document.createElement('small'), { textContent: sub })); post.append(e); };
if (digits) { sign('Text me', ME.phone, `sms:+1${digits}?&body=${encodeURIComponent(first)}`); sign('Call me', ME.phone, `tel:+1${digits}`); }
if (ME.email) sign('Email me', ME.email, `mailto:${ME.email}?subject=${encodeURIComponent('My website')}&body=${encodeURIComponent(first)}`);

if (digits || ME.email) { $('.ask').hidden = false; $('nav a').hidden = false; }

// Each shop window holds three pictures of a website. A shade comes down, the picture changes, the shade goes up.
const shops = $$('.shop').map(a => {
  const w = $('.win', a), im = [0, 1, 2].map(i => Object.assign(new Image(640, 800), { src: `img/${a.dataset.s}-${i}.webp`, alt: '', className: i ? '' : 'on' }));
  const shade = Object.assign(document.createElement('i'), { className: 'shade' }); w.append(...im, shade); return { a, w, im, shade, n: 0 };
});
const change = async s => {
  const o = { duration: 420, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' };
  await s.shade.animate({ transform: ['translateY(-101%)', 'translateY(0)'] }, o).finished; s.im[s.n].classList.remove('on'); s.n = (s.n + 1) % 3; s.im[s.n].classList.add('on'); await wait(140);
  await s.shade.animate({ transform: ['translateY(0)', 'translateY(-101%)'] }, { ...o, duration: 620 }).finished;
};
const seen = s => { const r = s.w.getBoundingClientRect(); return r.right > 60 && r.left < innerWidth - 60 && r.bottom > 80 && r.top < innerHeight - 80; };
if (!calm) (async () => { for (let i = 0; ; i++) { await wait(2600); if (document.hidden || inside) continue; const v = shops.filter(seen); if (v.length) await change(v[i % v.length]); } })();

// Tap a shop: the window grows until you are in the website.
let inside = null;
for (const s of shops) s.a.addEventListener('click', e => {
  if (calm || e.metaKey || e.ctrlKey || e.shiftKey || inside) return; e.preventDefault();
  const r = s.w.getBoundingClientRect(), k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.02; inside = s.w.cloneNode(true); inside.classList.add('go'); inside.querySelector('.shade')?.remove();
  Object.assign(inside.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(inside);
  const x = innerWidth / 2 - (r.left + r.width / 2), y = innerHeight / 2 - (r.top + r.height / 2);
  inside.animate({ transform: ['none', `translate(${x}px,${y}px) scale(${k})`], borderRadius: ['4px', '0px'] }, { duration: 760, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished.then(() => { location.href = s.a.href; });
});
addEventListener('pageshow', () => { inside?.remove(); inside = null; });

// The street is dark in the evening. Tap a lamp to switch it.
const night = on => { document.body.classList.toggle('night', on); $('meta[name=theme-color]').content = on ? '#161d52' : '#8ccdf3'; for (const l of $$('.lamp')) l.setAttribute('aria-label', on ? 'Turn the street lights off' : 'Turn the street lights on'); };
const h = new Date().getHours(); night(h >= 17 || h < 6); for (const l of $$('.lamp')) l.onclick = () => night(!document.body.classList.contains('night'));
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('ready')));
