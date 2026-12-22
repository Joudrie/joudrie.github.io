// Restaurant: three looks for one menu. 1 Visual, 2 Menu, 3 Order.
import { $, $$, calm, wide, pic, nm, usd, clamp, el, picker, when, pop, pressOne, count, drag, loop, three, foot, say, to, status, css, glide, zoom, awake } from './kit.js';

const H = [[12, 21], null, [11.5, 21], [11.5, 21], [11.5, 21], [11.5, 22], [11.5, 22]];
// name, what's in it, price, photo, v = vegetarian, s = spicy
const MENU = [
  ['Pizza', [['The Works', 'Pepperoni, ham, sausage, mozzarella', 19, 'plate-pepperoni', ''], ['Spinach and Ricotta', 'Fresh spinach, ricotta, tomato', 18, 'plate-greens', 'v'], ['Garden', 'Peppers, olives, sweet corn, zucchini', 17, 'plate-veggie', 'v'], ['Margherita', 'Tomato, mozzarella, basil', 15, 'margherita', 'v']]],
  ['Pasta', [['Lasagna', 'Beef ragu, ricotta, baked until crisp on top', 18, 'lasagna', ''], ['Penne Bolognese', 'Slow-cooked beef and tomato', 16, 'plate-penne', ''], ['Shrimp Spaghetti', 'Shrimp, cherry tomato, garlic, chili', 21, 'plate-shrimp', 's'], ['Linguine with Clams', 'Clams, lemon, white wine, breadcrumbs', 22, 'plate-mushroom', ''], ['Spaghetti Pomodoro', 'Tomato, basil, parmesan', 14, 'plate-spaghetti', 'v']]],
  ['Starters', [['Bruschetta', 'Tomato, basil, grilled bread', 9, 'bruschetta', 'v'], ['Meatballs', 'Red sauce, parmesan', 11, 'meatballs', ''], ['Garden Bowl', 'Avocado, chickpeas, sweet potato, greens', 13, 'plate-garden', 'v']]],
  ['Dessert', [['Tiramisu', 'Espresso, mascarpone, cocoa', 8, 'tiramisu', 'v'], ['Panna Cotta', 'Vanilla cream, berries', 8, 'panna', 'v']]],
];
const ALL = MENU.flatMap(([c, L]) => L.map(x => ({ c, n: x[0], d: x[1], p: x[2], i: x[3], t: x[4] }))), find = n => ALL.find(x => x.n == n);

// ---------- 1. Visual ----------
const WHEEL = [['The Works', '#7d1f0c'], ['Shrimp Spaghetti', '#23303f'], ['Spinach and Ricotta', '#23421c'], ['Linguine with Clams', '#4b3a2b'], ['Garden Bowl', '#5a2145'], ['Penne Bolognese', '#8a3a0a'], ['Garden', '#6d5210'], ['Spaghetti Pomodoro', '#17306b']];
const visual = {
  id: 'r1', slug: 'visual', label: 'Visual', pre: ['plate-pepperoni', 'plate-shrimp', 'plate-spaghetti'],
  looks: [
    { n: 'Ember', v: { bg: '#1c110b', ink: '#fbe9cd', a: '#e8452a', on: '#fff', b: '#f3b13b', card: '#2b1a11', fd: 'Shrikhand' } },
    { n: 'Olive', v: { bg: '#1b2212', ink: '#f3efd6', a: '#e0a021', on: '#1b2212', b: '#a9bd5c', card: '#28311c', fd: 'Shrikhand' } },
    { n: 'Daylight', v: { bg: '#fff3dc', ink: '#3a160a', a: '#c92f14', on: '#fff', b: '#e39a14', card: '#ffe6bd', tm: '34%', fd: 'Shrikhand' } },
  ],
  nav: { links: [['Dishes', '.strip'], ['Book a table', '.table'], ['Hours', '.foot']], cta: ['Order online', 2] },
  ideas: [['Spinning dish wheel', 'Customers flick through your best plates', '.dw'], ['Photo strip', 'Big pictures you drag sideways', '.strip'], ['Book a table', 'Pick people, day and time', '.table']],
  html: () => `
  <section class="hero"><div class="tint"></div><canvas class="embers"></canvas>
    <header><h1 data-vt="name">${nm}</h1><p>Wood-fired pizza and pasta in Wakefield.</p><div class="cta"><button class="btn" data-vt="go" data-to=".table">Book a table</button><button class="txt" data-order>Order online</button></div></header>
    <div class="dw" role="group" aria-label="Dishes. Drag to spin."><div class="ring">${WHEEL.map(([n], k) => `<button class="pl" data-k="${k}" aria-label="${n}">${pic(find(n).i, '')}</button>`).join('')}</div></div>
    <div class="cap" aria-live="polite"><h2></h2><p></p></div>
  </section>
  <section class="oven"><figure data-open>${pic('oven', 'Pizza in front of a wood-fired oven', 'data-par')}</figure><h2 data-up>Out of the fire,<br>onto your table.</h2></section>
  <section class="strip" aria-label="Photos. Drag sideways."><div class="run">${['Lasagna', 'Margherita', 'Bruschetta', 'Meatballs', 'Tiramisu', 'Panna Cotta'].map(n => `<figure><button aria-label="See ${n} larger">${pic(find(n).i, n)}</button><figcaption>${n} <b>${usd(find(n).p)}</b></figcaption></figure>`).join('')}</div></section>
  <section class="table"><div data-up><h2>Book a table</h2><div class="ppl"><button aria-label="Fewer people">−</button><p><b>2</b> <span>people</span></p><button aria-label="More people">+</button></div></div><div data-up style="--i:1"><div class="days"></div><div class="slots"></div><button class="btn full" data-book>Pick a time</button><p class="demo">Sample. Nothing is really booked.</p></div></section>
  ${foot(H, 'Come hungry')}`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, pl = $$('.pl', root), N = pl.length, cap = $('.cap', root), dw = $('.dw', root), ST = Math.PI * 2 / N; let a = calm ? 0 : -3.4, v = 0, held = false, goal = 0, cur = -1, name;
    const front = () => ((Math.round(-a / ST) % N) + N) % N;
    const show = k => { if (k == cur) return; cur = k; const x = find(WHEEL[k][0]); $('.tint', root).style.setProperty('--t', WHEEL[k][1]); pl.forEach((e, i) => { e.classList.toggle('on', i == k); e.toggleAttribute('data-vt', i == k); if (i == k) e.dataset.vt = 'pic'; }); const h = $('h2', cap); h.textContent = x.n; $('p', cap).textContent = `${x.d}. ${usd(x.p)}`; if (!calm) { gsap.fromTo(cap.children, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease: 'power3.out', overwrite: true }); } };
    let R = 330, was = null; const measure = () => { R = parseFloat(css(dw, '--R')); was = null; }; measure(); addEventListener('resize', measure, { signal: sig });
    const place = () => { if (a === was) return; was = a; pl.forEach((e, i) => { let t = a + i * ST; t = Math.atan2(Math.sin(t), Math.cos(t)); const near = Math.max(0, 1 - Math.abs(t) / 1.05), s = .56 + .44 * near * near * (3 - 2 * near); e.style.transform = `translate(${Math.sin(t) * R}px,${(1 - Math.cos(t)) * R}px) scale(${s}) rotate(${t * 100 + a * 14}deg)`; e.style.zIndex = Math.round(near * 10); e.style.visibility = Math.abs(t) > 1.9 ? 'hidden' : ''; }); };
    let last = 0; loop(dw, sig, t => { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!held) { if (Math.abs(v) > .35) { a += v * dt; v *= Math.pow(.09, dt); goal = Math.round(a / ST) * ST; } else { v = 0; a += (goal - a) * (1 - Math.pow(.0009, dt)); } } place(); show(front()); });
    if (!calm) { v = 7.8; } show(0); place();
    drag(dw, sig, { start: () => { held = true; clearInterval(auto); }, move: dx => { a += dx / R; }, end: vx => { held = false; v = clamp(-9, vx * 1000 / R, 9); goal = Math.round(a / ST) * ST; } });
    pl.forEach((e, k) => { e.onclick = () => { clearInterval(auto); let d = -k * ST - a; d = Math.atan2(Math.sin(d), Math.cos(d)); v = 0; if (Math.abs(d) < .1) dish(k); else goal = a + d; }; });
    const dish = k => { const x = find(WHEEL[k][0]); pop(ctx, x.n, `<div class="big">${pic(x.i, x.n)}</div><p class="lead">${x.d}</p><button class="btn full">Order for ${usd(x.p)}</button>`, (b, close) => { if (!calm) gsap.from($('.big img', b), { rotate: -160, scale: .5, duration: 1, ease: 'expo.out' }); $('.btn', b).onclick = () => { close(); setTimeout(() => ctx.go(2), 260); }; }); };
    const auto = calm ? 0 : setInterval(() => { if (!held && !v) goal -= ST; }, 3600); sig.addEventListener('abort', () => clearInterval(auto));
    // embers
    const cv = $('.embers', root), g = cv.getContext('2d'), P = Array.from({ length: wide() ? 60 : 30 }, () => ({ x: Math.random(), y: Math.random(), s: .6 + Math.random() * 1.8, v: .03 + Math.random() * .07, w: Math.random() * 9 }));
    if (!calm) loop(cv, sig, t => { const r = Math.min(devicePixelRatio, 1.5), w = cv.clientWidth, h = cv.clientHeight; if (cv.width != Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = '#ffb347'; for (const p of P) { const y = 1 - ((t / 1000 * p.v + p.y) % 1), x = p.x + Math.sin(t / 1400 + p.w) * .02; g.globalAlpha = Math.sin(y * Math.PI) * .8; g.beginPath(); g.arc(x * cv.width, y * cv.height, p.s * r, 0, 7); g.fill(); } });
    if (!calm) { name = SplitText.create($('h1 [data-nm]', root), { type: 'words,chars', aria: 'auto' }); gsap.from(name.chars, { yPercent: 60, rotate: 14, opacity: 0, stagger: .028, duration: .8, ease: 'back.out(1.8)', onComplete: () => name.revert() }); gsap.from($$('header p,.cta', root), { y: 20, opacity: 0, delay: .45, stagger: .08, duration: .6, ease: 'power3.out' });
      gsap.fromTo($('[data-par]', root), { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.oven', scrub: true } }); }
    // photo strip
    const run = $('.run', root); let x = calm ? 0 : innerWidth * .9, sv = 0, hold = false, skew = 0, end = 0, t1 = 0, old = ''; const min = () => end, fit = () => { end = Math.min(0, innerWidth - run.scrollWidth); }; fit(); addEventListener('resize', fit, { signal: sig }); addEventListener('load', fit, { signal: sig, capture: true });
    drag($('.strip', root), sig, { start: () => { hold = true; }, move: dx => { x += dx * (x > 0 || x < min() ? .4 : 1); sv = dx; }, end: vx => { hold = false; sv = vx * 16; } });
    loop($('.strip', root), sig, t => { const k = Math.min(3, (t - t1) / 16.7 || 1); t1 = t; if (!hold) { x += sv * k; sv *= .95 ** k; const m = min(), g = 1 - .9 ** k; if (x > 0) x -= x * g; if (x < m) x += (m - x) * g; } skew += (clamp(-7, sv * .28, 7) - skew) * (1 - .88 ** k); const T = `translate3d(${x.toFixed(1)}px,0,0) skewX(${(-skew).toFixed(2)}deg)`; if (T != old) run.style.transform = old = T; });
    $$('button', run).forEach(b => { b.onclick = () => zoom(ctx, b.firstChild); });
    // table
    let n = 2, pick; const nn = $('.ppl b', root), [mi, , pp] = $('.ppl', root).children; const upd = d => { n = clamp(1, n + d, 12); $('.ppl span', root).textContent = n == 1 ? 'person' : 'people'; if (calm) return nn.textContent = n; gsap.timeline().to(nn, { yPercent: -d * 60, opacity: 0, duration: .12 }).call(() => { nn.textContent = n; }).fromTo(nn, { yPercent: d * 60 }, { yPercent: 0, opacity: 1, duration: .28, ease: 'back.out(2)' }); }; mi.onclick = () => upd(-1); pp.onclick = () => upd(1);
    const bk = $('[data-book]', root); picker($('.table', root), H, { from: 17, step: .5, max: 9, on: (d, t) => { pick = [d, t]; bk.textContent = t == null ? 'Pick a time' : `Book ${when(d, t)}`; bk.classList.toggle('off', t == null); } });
    bk.onclick = () => { if (pick[1] == null) return ctx.toast('Pick a time first'); pop(ctx, 'See you soon', `<p class="lead">Table for ${n}, ${when(...pick)}.</p><p class="demo">Sample. On a real site you both get a text or email.</p>`); };
    $$('[data-to]', root).forEach(b => { b.onclick = () => to(root, b.dataset.to); }); $('[data-order]', root).onclick = () => ctx.go(2);
  },
};

// ---------- 2. Menu ----------
const menu = {
  id: 'r2', slug: 'menu', label: 'Menu', pre: ['plate-pepperoni'],
  looks: [
    { n: 'Red check', v: { bg: '#fbf6ea', ink: '#28301a', a: '#c4261d', on: '#fff', b: '#3f5a26', card: '#fffdf6', fd: '"Alfa Slab One"' } },
    { n: 'Blue check', v: { bg: '#f3f7fb', ink: '#13263d', a: '#1f5fa8', on: '#fff', b: '#d8432b', card: '#ffffff', fd: '"Alfa Slab One"' } },
    { n: 'Chalkboard', v: { bg: '#22302b', ink: '#f2f0e4', a: '#5f8f6a', on: '#fff', b: '#a5402a', card: '#1a2521', fd: '"Alfa Slab One"' } },
  ],
  ideas: [['Menu that opens', 'Your real menu cover swings open', '.book'], ['Menu filters', 'Vegetarian, spicy, under $15', '.chips'], ['Tap a dish for a photo', 'Every line can open a picture', '.list']],
  html: () => `
  <section class="cloth"><div class="stick"><div class="book"><div class="page"><h2>Tonight</h2><ul>${['The Works', 'Lasagna', 'Shrimp Spaghetti', 'Bruschetta', 'Tiramisu'].map(n => `<li><span>${n}</span><i></i><b>${usd(find(n).p)}</b></li>`).join('')}</ul><button class="btn" data-to=".list">See the full menu</button></div>
    <button class="cover" aria-label="Open the menu"><span class="front"><span class="nm" data-vt="name">${nm}</span><span class="dish" data-vt="pic">${pic('plate-pepperoni', '')}</span><span class="sub">Pizza, pasta and red sauce</span></span><span class="inner"></span></button></div>
    ${pic('plate-spaghetti', '', 'class="side a"')}${pic('plate-garden', '', 'class="side b"')}</div></section>
  <section class="list"><div class="tabbar"><nav class="tabs" aria-label="Menu sections"><span class="ink"></span>${MENU.map(([c], i) => `<button data-c="${i}">${c}</button>`).join('')}</nav><button class="btn go">Order online</button></div>
    <div class="chips"><button aria-pressed="false" data-f="v">Vegetarian</button><button aria-pressed="false" data-f="s">Spicy</button><button aria-pressed="false" data-f="15">Under $15</button></div>
    ${MENU.map(([c, L], i) => `<div class="cat" id="c${i}"><h2>${c}</h2><ul>${L.map(([n, d, p, im, t]) => `<li data-t="${t}" data-p="${p}"><button aria-expanded="false"><span class="ln"><b>${n}</b><i></i><b>${usd(p)}</b></span><span class="ds">${d}${t.includes('v') ? '. Vegetarian' : ''}${t.includes('s') ? '. Spicy' : ''}</span></button><div class="ph"><div>${pic(im, n, `loading="lazy" class="${im.startsWith('plate') ? 'rd' : ''}"`)}</div></div></li>`).join('')}</ul></div>`).join('')}
    <p class="demo">Sample menu and prices.</p></section>
  <section class="party"><figure data-open>${pic('room', 'Dining room at night', 'loading="lazy"')}</figure><div data-up><h2>Feeding a crowd?</h2><p>Tell us how many and we’ll suggest what to order.</p><input type="range" min="6" max="60" value="20" step="1" aria-label="Number of people"><p class="calc"></p><button class="btn" data-say="On a real site this sends you the request.">Ask about catering</button></div></section>
  ${foot(H, 'Find us')}`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, cover = $('.cover', root), stick = $('.cloth', root);
    if (!calm) {
      gsap.from('.book', { y: 260, rotate: -9, duration: 1.1, ease: 'expo.out' }); gsap.from('.side', { scale: 0, rotate: -200, duration: 1.2, stagger: .12, delay: .2, ease: 'expo.out' });
      gsap.timeline({ scrollTrigger: { trigger: stick, start: 'top top', end: 'bottom bottom', scrub: .5 } }).to(cover, { rotateY: -172, duration: 1, ease: 'power1.inOut' }).to('.book', { x: () => wide() ? 190 : 0, rotate: 0, duration: 1, ease: 'power1.inOut' }, 0).to('.side.a', { rotate: 160, y: -60, duration: 1 }, 0).to('.side.b', { rotate: -160, y: 60, duration: 1 }, 0).to({}, { duration: .35 });
      awake(gsap.to('.front .dish img', { rotate: 360, duration: 40, repeat: -1, ease: 'none' }), $('.stick', root), sig);
    } else cover.style.display = 'none';
    cover.onclick = () => { const o = $('.cloth', root); glide(o.offsetHeight - innerHeight); }; $('.tabbar .go', root).onclick = () => ctx.go(2);
    // tabs follow the scroll
    const tabs = $$('.tabs button', root), cats = $$('.cat', root), ink = $('.ink', root); let on = -1, tops = [];
    const mark = (i, again) => { if (i == on && !again) return; on = i; tabs.forEach((b, k) => b.classList.toggle('on', k == i)); const b = tabs[i]; gsap.to(ink, { x: b.offsetLeft, width: b.offsetWidth, duration: calm || again ? 0 : .45, ease: 'back.out(1.5)' }); }, spot = () => { const y = scrollY + innerHeight * .4; let k = 0; tops.forEach((t, i) => { if (t < y) k = i; }); return k; };
    const ro = new ResizeObserver(() => { tops = cats.map(c => c.getBoundingClientRect().top + scrollY); mark(spot(), true); }); ro.observe(root); sig.addEventListener('abort', () => ro.disconnect()); addEventListener('scroll', () => mark(spot()), { signal: sig, passive: true });
    tabs.forEach((b, i) => { b.onclick = () => glide(cats[i].getBoundingClientRect().top + scrollY - (wide() ? 40 : 56)); });
    // open one dish at a time
    const L = $$('.list li', root); L.forEach(li => { const b = $('button', li); b.onclick = () => { const o = !li.classList.contains('open'); L.forEach(x => { x.classList.toggle('open', x == li && o); $('button', x).setAttribute('aria-expanded', x == li && o); }); if (o && !calm) gsap.fromTo($('img', li), { rotate: $('.rd', li) ? -120 : -6, scale: .7 }, { rotate: 0, scale: 1, duration: .9, ease: 'expo.out' }); }; });
    L[0].classList.add('open');
    const F = {}; $$('.chips button', root).forEach(b => { b.onclick = () => { const f = b.dataset.f; F[f] = !F[f]; b.setAttribute('aria-pressed', F[f]); L.forEach(li => { const ok = (!F.v || li.dataset.t.includes('v')) && (!F.s || li.dataset.t.includes('s')) && (!F[15] || +li.dataset.p < 15); li.classList.toggle('gone', !ok); }); cats.forEach(c => c.classList.toggle('none', !$('li:not(.gone)', c))); }; });
    // catering helper
    const r = $('.party input', root), c = $('.calc', root), calc = () => { const n = +r.value, z = Math.ceil(n * .3), t = Math.ceil(n / 12); r.style.setProperty('--p', (n - 6) / 54 * 100 + '%'); c.innerHTML = `<b>${n} people</b>${z} pizzas, ${t} ${t == 1 ? 'tray' : 'trays'} of lasagna`; }; r.oninput = calc; calc();
    $$('[data-to]', root).forEach(b => { b.onclick = () => to(root, b.dataset.to); });
  },
};

// ---------- 3. Order ----------
const SIZE = [['Small', '10 in', 12, .8], ['Medium', '14 in', 16, .9], ['Large', '18 in', 20, 1]], TOPS = [['Basil', 'basil', 1], ['Olives', 'olives', 1.5], ['Red onion', 'onion', 1.5], ['Green pepper', 'peppers', 1.5]], BASE = [['Pepperoni', 'plate-pepperoni', 3], ['Spinach ricotta', 'plate-greens', 3], ['Garden', 'plate-veggie', 2]];
const order = {
  id: 'r3', slug: 'order', label: 'Order', pre: ['plate-pepperoni'],
  looks: [
    { n: 'Mustard', v: { bg: '#ffc42e', ink: '#24120a', a: '#d42a13', on: '#fff', b: '#24120a', card: '#fff7e2', fd: 'Rubik' } },
    { n: 'Tomato', v: { bg: '#e23c1f', ink: '#fff6e6', a: '#ffd23f', on: '#2c0d05', b: '#2c0d05', card: '#b92c12', fd: 'Rubik' } },
    { n: 'Basil', v: { bg: '#d9ecb6', ink: '#173214', a: '#2e7d32', on: '#fff', b: '#d42a13', card: '#f6fbe9', fd: 'Rubik' } },
  ],
  nav: { links: [['Favorites', '.grid'], ['Order again', '.again'], ['Hours', '.foot']], cta: ['Build a pizza', '.build'] },
  ideas: [['3D pizza builder', 'Toppings drop on while the price adds up', '.build'], ['Online ordering', 'Cart, pickup time and checkout', '.grid'], ['Order again button', 'Regulars reorder in one tap', '.again']],
  html: () => `
  <section class="build"><header><h1 data-vt="name">${nm}</h1><p class="st"><i class="${status(H).open ? 'on' : ''}"></i>${status(H).text}</p></header>
    <div class="pz" data-vt="pic">${pic('plate-pepperoni', 'Pepperoni pizza')}</div>
    <div class="opt"><h2>Build your pizza</h2><div class="seg base">${BASE.map((b, i) => `<button aria-pressed="${!i}">${b[0]}</button>`).join('')}</div><div class="seg size">${SIZE.map((s, i) => `<button aria-pressed="${i == 1}">${s[0]}<small>${s[1]}</small></button>`).join('')}</div><div class="tops">${TOPS.map(t => `<button aria-pressed="false">${t[0]}<small>+${usd(t[2])}</small></button>`).join('')}</div>
    <div class="row"><button class="btn add" data-vt="go">Add to order <b data-v="19">$19</b></button><button class="pull">Pull a slice</button></div></div></section>
  <section class="grid"><h2 data-up>Or grab a favorite</h2><div class="cards">${ALL.filter(x => !['Garden', 'Garden Bowl', 'Panna Cotta', 'Spinach and Ricotta'].includes(x.n)).map((x, i) => `<article data-up style="--i:${i % 4}"><div class="im">${pic(x.i, x.n, 'loading="lazy"')}</div><div><h3>${x.n}</h3><p>${usd(x.p)}</p></div><button data-add="${x.n}" aria-label="Add ${x.n}">+</button></article>`).join('')}</div></section>
  <section class="again"><div data-up><h2>Same as last Friday?</h2><p>The Works, Meatballs and two Tiramisu.</p><button class="btn" data-again>Order it again, ${usd(46)}</button></div><div class="stack" aria-hidden="true">${pic('plate-pepperoni', '')}${pic('meatballs', '')}${pic('tiramisu', '')}</div></section>
  ${foot(H, 'Pick up here')}
  <button class="cart" hidden><span class="n">0</span><span>View order</span><b data-v="0">$0</b></button>`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, box = $('.pz', root), cart = $('.cart', root), C = new Map(); let P, base = 0, size = 1; const tops = new Set();
    three().then(m => m.pizza(box, sig, `img/${BASE[base][1]}.webp`)).then(p => { if (sig.aborted) return; P = p; box.classList.add('live'); p.size(SIZE[size][3]); tops.forEach(t => p.add(t, true)); }).catch(() => 0);
    const price = () => SIZE[size][2] + BASE[base][2] + TOPS.filter(t => tops.has(t[1])).reduce((s, t) => s + t[2], 0), pb = $('.add b', root), upd = () => count(pb, price(), v => usd(v));
    $$('.base button', root).forEach((b, i, L) => { b.onclick = () => { if (i == base) return; base = i; pressOne(L, b); P ? P.photo(`img/${BASE[i][1]}.webp`) : $('img', box).src = `img/${BASE[i][1]}.webp`; upd(); }; });
    $$('.size button', root).forEach((b, i, L) => { b.onclick = () => { size = i; pressOne(L, b); P && P.size(SIZE[i][3]); upd(); }; });
    $$('.tops button', root).forEach((b, i) => { b.onclick = () => { const k = TOPS[i][1], on = !tops.has(k); on ? tops.add(k) : tops.delete(k); b.setAttribute('aria-pressed', on); P && P.add(k, on); upd(); }; });
    $('.pull', root).onclick = () => P && P.pull();
    const total = () => [...C.values()].reduce((s, x) => s + x.p * x.q, 0), many = () => [...C.values()].reduce((s, x) => s + x.q, 0);
    const bar = () => { const n = many(); if (n && cart.hidden) { cart.hidden = false; if (!calm) gsap.from(cart, { yPercent: 220, duration: .6, ease: 'back.out(1.5)', clearProps: 'transform' }); } if (!n) cart.hidden = true; $('.n', cart).textContent = n; count($('b', cart), total()); };
    const put = (n, p, i, q = 1) => { const x = C.get(n) || { p, i, q: 0 }; x.q += q; C.set(n, x); };
    const fly = (from, img, done) => { if (calm) return done(); const a = from.getBoundingClientRect(), s = Math.min(a.width, a.height, 190), e = el(`<img class="fly" src="img/${img}.webp" alt="">`); document.body.append(e); const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = innerWidth / 2 - 130, y1 = innerHeight - 150, o = { t: 0 }; gsap.to(o, { t: 1, duration: .72, ease: 'power2.in', onUpdate: () => { const t = o.t, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 120; e.style.cssText = `width:${s}px;height:${s}px;transform:translate(${x - s / 2}px,${y - s / 2}px) scale(${1 - t * .78}) rotate(${t * 420}deg)`; }, onComplete: () => { e.remove(); done(); gsap.fromTo(cart, { scale: 1.09 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }); } }); };
    $('.add', root).onclick = () => { const t = TOPS.filter(x => tops.has(x[1])).map(x => x[0].toLowerCase()), n = `${SIZE[size][0]} ${BASE[base][0]}${t.length ? ' with ' + t.join(', ') : ''}`, p = price(), i = BASE[base][1]; fly(box, i, () => { put(n, p, i); bar(); }); };
    $$('[data-add]', root).forEach(b => { b.onclick = () => { const x = find(b.dataset.add); fly($('img', b.closest('article')), x.i, () => { put(x.n, x.p, x.i); bar(); }); }; });
    $('[data-again]', root).onclick = () => { ['The Works', 'Meatballs', 'Tiramisu', 'Tiramisu'].forEach((n, k) => { const x = find(n); setTimeout(() => fly($(`.stack img:nth-child(${Math.min(k, 2) + 1})`, root), x.i, () => { put(x.n, x.p, x.i); bar(); }), k * 140); }); };
    cart.onclick = () => pop(ctx, 'Your order', '', (b, close) => {
      let slot = 0; const T = ['15 min', '30 min', '45 min', 'Tomorrow'], draw = () => {
        if (!C.size) return close(); const s = total(), tax = Math.round(s * 7) / 100;
        b.innerHTML = `<ul class="items">${[...C].map(([n, x]) => `<li>${pic(x.i, '')}<span>${n}<small>${usd(x.p)}</small></span><div><button data-m="${n}" aria-label="One less">−</button><b>${x.q}</b><button data-p="${n}" aria-label="One more">+</button></div></li>`).join('')}</ul><h3>Pick up in</h3><div class="slots">${T.map((t, i) => `<button aria-pressed="${i == slot}">${t}</button>`).join('')}</div><p class="tot"><span>Food</span><span>${usd(s)}</span></p><p class="tot"><span>Meals tax, 7%</span><span>$${tax.toFixed(2)}</span></p><button class="btn full">Pay $${(s + tax).toFixed(2)}</button><p class="demo">Sample. No card, nothing is charged.</p>`;
        $$('[data-m],[data-p]', b).forEach(k => { k.onclick = () => { const n = k.dataset.m || k.dataset.p, x = C.get(n); x.q += k.dataset.p ? 1 : -1; if (!x.q) C.delete(n); bar(); draw(); }; });
        $$('.slots button', b).forEach((k, i, L) => { k.onclick = () => { slot = i; pressOne(L, k); }; });
        $('.btn', b).onclick = () => { b.innerHTML = `<div class="done"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><path d="M29 52l15 15 28-32"/></svg><p class="lead">Order in. Ready ${slot == 3 ? 'tomorrow at 11:30 AM' : 'in ' + T[slot].replace('min', 'minutes')}.</p><p class="demo">Sample. On a real site the order prints in your kitchen.</p></div>`; if (!calm) gsap.from($$('svg *', b), { strokeDashoffset: 300, duration: .7, stagger: .25, ease: 'power2.inOut' }); C.clear(); bar(); };
      }; draw();
    });
  },
};

export default { styles: [visual, menu, order] };
