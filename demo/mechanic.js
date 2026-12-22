// Mechanic: 1 Showroom (wheel that comes apart), 2 Quote (tap the car, see a price range), 3 Book (garage door, pick a time).
import { $, $$, calm, wide, pic, nm, usd, clamp, picker, when, pop, pressOne, count, drag, loop, three, foot, say, to, status, css, glide } from './kit.js';
const H = [null, [8, 17.5], [8, 17.5], [8, 17.5], [8, 17.5], [8, 17.5], [8, 13]];

// ---------- 1. Showroom ----------
const PART = [['Tires', 'New, used, flats'], ['Wheels', 'Alignment and balancing'], ['Rotors', 'Resurfaced or replaced'], ['Brakes', 'Pads, calipers, fluid']];
const JOB = [['Engine', 'engine', 'Check engine light, tune-ups, belts'], ['Brakes', 'wrench', 'Pads, rotors, lines, fluid'], ['Tires', 'tires', 'New tires, repairs, seasonal swaps'], ['Suspension', 'under', 'Shocks, struts, ball joints']];
const show = {
  id: 'm1', slug: 'showroom', label: 'Showroom', pre: ['engine'],
  looks: [
    { n: 'Race orange', v: { bg: '#ff6a1a', ink: '#17100b', a: '#17100b', on: '#fff', b: '#1846d0', hl: '#17100b', card: '#ff8540', fd: '"Big Shoulders Display"' } },
    { n: 'Racing green', v: { bg: '#0d3b2c', ink: '#f6f0dc', a: '#ffc527', on: '#13261d', b: '#ffc527', card: '#154b39', fd: '"Big Shoulders Display"' } },
    { n: 'Steel', v: { bg: '#d5dde5', ink: '#121a24', a: '#d61f26', on: '#fff', b: '#d61f26', card: '#e6ecf2', fd: '"Big Shoulders Display"' } },
  ],
  nav: { links: [['Repairs', '.jobs'], ['Hours', '.foot']], cta: ['Get a quote', 1] },
  ideas: [['3D wheel', 'Comes apart to show what you fix', '.rig'], ['Photo panels', 'Tap one and it swings open', '.jobs'], ['Moving tread', 'A strip that rolls as you scroll', '.tread']],
  html: () => `
  <section class="rig"><div class="stick"><h1 data-vt="name">${nm}</h1><div class="gl" data-vt="pic"></div><svg class="wires" aria-hidden="true">${PART.map(() => '<g><line/><circle r="6"/></g>').join('')}</svg>
    <div class="tags">${PART.map(([n, d], i) => `<button class="tag t${i}" data-i="${i}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
    <div class="base"><p>Honest repairs on Main Street, Wakefield.</p><button class="btn" data-vt="go" data-book>Get a quote</button></div></div></section>
  <section class="tread" aria-hidden="true"><div class="tr"></div><div class="words">${'<span>Oil changes</span><span>Inspections</span><span>Brakes</span><span>Tires</span><span>Batteries</span><span>Diagnostics</span>'.repeat(3)}</div><div class="tr"></div></section>
  <section class="jobs"><h2 data-up>What’s it doing?</h2><div class="pan">${JOB.map(([n, i, d], k) => `<button class="${k ? '' : 'on'}">${pic(i, '', 'loading="lazy"')}<span><b>${n}</b><i>${d}</i></span></button>`).join('')}</div></section>
  ${foot(H, 'Pull in')}`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, box = $('.gl', root), tags = $$('.tag', root), G = $$('.wires g', root), stick = $('.stick', root); let P, prog = 0;
    // where each label sits, measured once and again when the screen size changes
    let bx = {}, at = [], idle = false; const measure = () => { bx = { l: box.offsetLeft, t: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight }; at = tags.map((t, i) => { const l = t.offsetLeft, r = l + t.offsetWidth, a = t.offsetTop, b = a + t.offsetHeight; return [i ? i < 2 ? l + 26 : r - 26 : r + 8, i % 3 ? a - 7 : i ? b + 7 : b - 9]; }); idle = false; };
    const ro = new ResizeObserver(measure); [stick, ...tags].forEach(e => ro.observe(e)); sig.addEventListener('abort', () => ro.disconnect()); measure();
    const points = (A, e) => { if (e < .3 && idle) return; idle = e < .3; A.forEach(([x, y], i) => { const px = x * bx.w + bx.l, py = y * bx.h + bx.t, t = tags[i], on = clamp(0, (e - .35 - i * .1) / .25, 1), L = i < 2, [tx, ty] = at[i]; t.style.opacity = on; t.style.translate = `${(1 - on) * (L ? -40 : 40)}px 0`; t.style.pointerEvents = on > .6 ? '' : 'none'; const [l, c] = G[i].children; G[i].style.opacity = on; l.setAttribute('x1', px); l.setAttribute('y1', py); l.setAttribute('x2', px + (tx - px) * on); l.setAttribute('y2', py + (ty - py) * on); c.setAttribute('cx', px); c.setAttribute('cy', py); }); };
    Promise.all([three(), document.fonts.load('900 40px "Big Shoulders Display"')]).then(([m]) => { if (sig.aborted) return; P = m.wheel(box, sig, { color: css(root, '--b'), name: ctx.name(), points }); P.set(prog); }).catch(() => { tags.forEach(t => { t.style.opacity = 1; }); });
    root.addEventListener('look', e => { if (P) { P.color(e.detail.b); P.name(ctx.name()); } }, { signal: sig });
    ScrollTrigger.create({ trigger: '.rig', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => { prog = clamp(0, s.progress * 1.25, 1); P && P.set(prog); $('.base', root).style.cssText = `opacity:${1 - prog * 3};pointer-events:${prog > .25 ? 'none' : ''}`; } });
    box.onclick = () => glide(prog < .5 ? $('.rig', root).offsetHeight - innerHeight : 0);
    tags.forEach((t, i) => { t.onclick = () => pop(ctx, PART[i][0], `<p class="lead">${PART[i][1]}.</p><button class="btn full">Get a price</button>`, (b, close) => { $('.btn', b).onclick = () => { close(); setTimeout(() => ctx.go(1), 260); }; }); });
    if (!calm) { const s = SplitText.create($('h1 [data-nm]', root), { type: 'words,chars', aria: 'auto' }); gsap.from(s.chars, { yPercent: 110, stagger: .02, duration: .7, ease: 'expo.out', onComplete: () => s.revert() }); gsap.from('.base > *', { y: 60, opacity: 0, delay: .5, stagger: .08, duration: .7, ease: 'power3.out' });
      gsap.fromTo('.words', { x: 0 }, { x: () => -innerWidth * (wide() ? .7 : 1.6), ease: 'none', scrollTrigger: { trigger: '.tread', scrub: .4 } }); gsap.fromTo('.tr', { x: 0 }, { x: -620, ease: 'none', scrollTrigger: { trigger: '.tread', scrub: .4 } }); }
    const pan = $$('.pan button', root); pan.forEach(b => { b.onclick = () => b.classList.contains('on') ? ctx.go(1) : pan.forEach(x => x.classList.toggle('on', x == b)); });
    $('[data-book]', root).onclick = () => ctx.go(1);
  },
};

// ---------- 2. Quote ----------
// Every shape uses the same commands in the same order, so one can melt into the next.
const CAR = {
  Car: ['M66 212 C56 205 54 172 60 152 C66 138 96 130 136 126 C186 84 232 64 300 60 L412 60 C476 62 520 94 562 126 C644 132 704 142 736 162 C752 174 752 202 744 212 L666 212 C666 138 554 138 554 212 L246 212 C246 138 134 138 134 212 Z', 'M186 120 C218 92 258 78 300 76 L350 76 L350 122 Z', 'M364 76 L410 76 C452 78 488 98 520 122 L364 122 Z', 'M357 60 L357 212 M538 126 L538 160', 1],
  SUV: ['M60 212 C50 205 50 150 54 112 C58 74 74 50 110 46 C160 42 220 40 300 40 L432 40 C486 42 526 80 562 114 C644 120 710 128 738 152 C754 168 752 202 744 212 L666 212 C666 138 554 138 554 212 L246 212 C246 138 134 138 134 212 Z', 'M84 112 C86 74 100 60 140 58 L350 56 L350 112 Z', 'M364 56 L428 56 C466 58 498 84 524 112 L364 112 Z', 'M357 40 L357 212 M538 114 L538 156', 1.15],
  Truck: ['M40 212 C36 200 36 150 38 128 C60 124 100 124 140 124 C200 124 290 124 326 124 L342 44 C480 28 512 62 562 114 C644 118 712 126 742 150 C758 166 756 202 748 212 L666 212 C666 138 554 138 554 212 L246 212 C246 138 134 138 134 212 Z', 'M350 108 C352 90 356 70 362 58 L412 54 L412 110 Z', 'M426 54 L446 54 C480 58 502 82 526 110 L426 110 Z', 'M420 44 L420 212 M540 114 L540 156', 1.25],
};
const FIX = [
  ['Engine', 655, 158, [['Check engine light is on', 90, 160, 'Same day'], ['Won’t start', 120, 480, '1 day'], ['Oil change', 45, 95, '30 minutes']]],
  ['Brakes', 610, 214, [['Squeaking', 180, 340, '2 hours'], ['Grinding', 320, 620, 'Half a day'], ['Soft pedal', 110, 260, '2 hours']]],
  ['Tires', 190, 214, [['Flat', 25, 45, '30 minutes'], ['Set of four', 420, 900, '1 hour'], ['Winter swap', 60, 100, '45 minutes']]],
  ['Windshield', 498, 92, [['Small chip', 60, 110, '30 minutes'], ['Long crack', 280, 520, 'Half a day'], ['Wipers', 25, 50, '10 minutes']]],
  ['Heat and AC', 440, 152, [['No heat', 140, 460, '1 day'], ['No cold air', 160, 380, 'Half a day'], ['Smells odd', 40, 90, '30 minutes']]],
  ['Exhaust', 66, 204, [['It’s loud', 150, 420, 'Half a day'], ['Rattling', 60, 180, '1 hour'], ['Failed inspection', 90, 400, '1 day']]],
];
const NUM = /-?\d+(\.\d+)?/g, mix = (a, b, t) => { const B = b.match(NUM); let i = 0; return a.replace(NUM, x => (+x + (B[i++] - x) * t).toFixed(1)); };
const polar = (d, r = 120) => [150 + r * Math.cos((180 + d) * Math.PI / 180), 150 + r * Math.sin((180 + d) * Math.PI / 180)], arc = (a, b) => { const [x, y] = polar(a), [X, Y] = polar(b); return `M${x} ${y} A120 120 0 0 1 ${X} ${Y}`; };
const quote = {
  id: 'm2', slug: 'quote', label: 'Quote', pre: [],
  looks: [
    { n: 'Blueprint', v: { bg: '#124a9e', ink: '#eef5ff', a: '#ffd21f', on: '#0b2750', b: '#ff7a3c', card: '#0d3a80', fd: '"Chakra Petch"' } },
    { n: 'Workshop', v: { bg: '#eceae4', ink: '#1c2126', a: '#d92b1c', on: '#fff', b: '#1c2126', card: '#ffffff', fd: '"Chakra Petch"' } },
    { n: 'Night shift', v: { bg: '#1d2430', ink: '#e9eef5', a: '#5fd3a4', on: '#0e1a18', b: '#ffb13d', card: '#28313f', fd: '"Chakra Petch"' } },
  ],
  nav: { links: [['Prices', '.ans'], ['Send a photo', '.send'], ['Hours', '.foot']], cta: ['Get a quote', '.draw'] },
  ideas: [['Tap-the-car quote', 'They show you what’s wrong, you get the lead', '.draw'], ['Price gauge', 'An honest range before they call', '.gauge'], ['Send a photo', 'Customers send the dent or the warning light', '.send']],
  html: () => `
  <section class="draw"><header><h1 data-vt="name">${nm}</h1><p>Tap what’s wrong. See a price range before you call.</p></header>
    <div class="kind">${Object.keys(CAR).map((k, i) => `<button aria-pressed="${!i}">${k}</button>`).join('')}</div>
    <svg class="car" viewBox="0 0 800 290" role="img" aria-label="Drawing of a car. Tap a part."><g class="dim"><path d="M190 274H610M190 266v16M610 266v16M20 258H780"/></g>
      <path class="body"/><path class="win w1"/><path class="win w2"/><path class="seam"/><path class="lamp" d="M716 160 C730 164 738 172 742 182 L718 178 Z"/>
      ${[190, 610].map(x => `<g class="wh" data-x="${x}"><circle cx="${x}" cy="214" r="44"/><circle cx="${x}" cy="214" r="28"/><path d="${[0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.283; return `M${x + 7 * Math.cos(a)} ${214 + 7 * Math.sin(a)}L${x + 27 * Math.cos(a)} ${214 + 27 * Math.sin(a)}`; }).join('')}"/></g>`).join('')}
      <circle class="ring" cx="610" cy="214" r="30"/>${FIX.map(([n, x, y], i) => `<g class="hot" data-i="${i}"><circle cx="${x}" cy="${y}" r="34" class="hit"/><circle cx="${x}" cy="${y}" r="9" class="dot"/></g>`).join('')}</svg>
    <div class="parts">${FIX.map(([n], i) => `<button aria-pressed="${i == 1}">${n}</button>`).join('')}</div></section>
  <section class="ans"><div class="why"><h2></h2><div class="probs"></div></div>
    <div class="gauge"><svg viewBox="0 0 300 172" aria-hidden="true"><path class="bg" d="${arc(0, 180)}"/><path class="rg"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const [x, y] = polar(i * 22.5, 100), [X, Y] = polar(i * 22.5, 92); return `<path class="tk" d="M${x} ${y}L${X} ${Y}"/>`; }).join('')}<g class="nd"><path d="M150 146L54 150L150 154Z"/><circle cx="150" cy="150" r="13"/></g></svg>
      <p class="pr"><b class="lo" data-v="0"></b> to <b class="hi" data-v="0"></b></p><p class="tm"></p><button class="btn" data-vt="go">Send this to the shop</button><p class="demo">Sample prices.</p></div></section>
  <section class="send"><figure data-open>${pic('hood', 'Mechanic working under a hood', 'loading="lazy"')}</figure><div data-up><h2>Not sure? Send a photo.</h2><p>A dent, a warning light, a puddle. We’ll tell you what it is.</p><label class="cam"><input type="file" accept="image/*" hidden><span>Add a photo</span><img alt="" hidden></label></div></section>
  ${foot(H, 'Where we are')}`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, sv = $('.car', root), Q = s => $(s, sv), body = Q('.body'), sh = ['.body', '.w1', '.w2', '.seam'].map(Q); let kind = 'Car', part = 1, prob = 0;
    const put = (A, B, t) => sh.forEach((e, i) => e.setAttribute('d', mix(A[i], B[i], t))); put(CAR.Car, CAR.Car, 0);
    $$('.kind button', root).forEach((b, i, L) => { b.onclick = () => { const k = b.textContent; if (k == kind) return; pressOne(L, b); const A = CAR[kind], B = CAR[k], o = { t: 0 }; kind = k; calm ? put(A, B, 1) : gsap.to(o, { t: 1, duration: .8, ease: 'elastic.out(1,.75)', onUpdate: () => put(A, B, o.t) }); if (!calm) gsap.to('.wh', { rotate: '+=360', transformOrigin: '50% 50%', duration: .9, ease: 'power2.out' }); answer(); }; });
    const nd = $('.nd', root), rg = $('.rg', root), g = { a: 0, lo: 0, hi: 1 }, deg = v => clamp(3, Math.sqrt(v / 1100) * 180, 177);
    const answer = () => { const m = CAR[kind][4], r5 = v => Math.round(v * m / 5) * 5, P = FIX[part][3][prob], lo = r5(P[1]), hi = r5(P[2]); count($('.lo', root), lo); count($('.hi', root), hi); $('.tm', root).textContent = `Usually ${P[3].toLowerCase()}`; const f = () => { rg.setAttribute('d', arc(g.lo, Math.max(g.hi, g.lo + 1))); nd.setAttribute('transform', `rotate(${g.a} 150 150)`); }, T = { a: (deg(lo) + deg(hi)) / 2, lo: deg(lo), hi: deg(hi) }; if (calm) { Object.assign(g, T); f(); } else gsap.to(g, { ...T, duration: 1.1, ease: 'elastic.out(1,.55)', onUpdate: f, overwrite: true }); };
    const pick = (i, first) => { part = i; prob = 0; pressOne($$('.parts button', root), $$('.parts button', root)[i]); $$('.hot', sv).forEach((h, k) => h.classList.toggle('on', k == i)); const [n, x, y, L] = FIX[i]; calm ? gsap.set('.ring', { attr: { cx: x, cy: y } }) : gsap.to('.ring', { attr: { cx: x, cy: y }, duration: .6, ease: 'back.out(1.3)' }); $('.why h2', root).textContent = n; const pb = $('.probs', root); pb.innerHTML = L.map(([t], k) => `<button aria-pressed="${!k}">${t}</button>`).join(''); $$('button', pb).forEach((b, k, A) => { b.onclick = () => { prob = k; pressOne(A, b); answer(); }; }); if (!calm && !first) gsap.from(pb.children, { x: 40, opacity: 0, stagger: .05, duration: .4, ease: 'power3.out' }); const chip = $$('.parts button', root)[i]; if (!first) chip.parentNode.scrollTo({ left: chip.offsetLeft - 40, behavior: 'smooth' }); answer(); };
    $$('.parts button', root).forEach((b, i) => { b.onclick = () => pick(i); }); $$('.hot', sv).forEach((h, i) => { h.onclick = () => pick(i); }); pick(1, true);
    if (!calm) { $$('path,circle:not(.hit):not(.dot):not(.ring)', sv).forEach((e, i) => { const n = e.getTotalLength ? Math.ceil(e.getTotalLength()) : 900; gsap.fromTo(e, { strokeDasharray: n, strokeDashoffset: n }, { strokeDashoffset: 0, duration: 1.3, delay: .1 + i * .035, ease: 'power2.inOut', onComplete: () => gsap.set(e, { clearProps: 'strokeDasharray,strokeDashoffset' }) }); }); gsap.from('.ring', { opacity: 0, delay: 1.2, duration: .5 }); gsap.from('.hot .dot', { scale: 0, transformOrigin: '50% 50%', stagger: .06, delay: 1.1, duration: .5, ease: 'back.out(3)' }); gsap.from('.win', { fillOpacity: 0, duration: .8, delay: 1 }); }
    $('.gauge .btn', root).onclick = () => { const P = FIX[part][3][prob]; pop(ctx, 'Almost done', `<p class="lead">${kind}. ${FIX[part][0]}: ${P[0].toLowerCase()}.</p><form><label>Name<input autocomplete="off" required></label><label>Phone<input type="tel" autocomplete="off" required></label><button class="btn full">Send</button></form><p class="demo">Sample. Nothing is sent or saved.</p>`, b => { $('form', b).onsubmit = e => { e.preventDefault(); b.innerHTML = '<div class="done"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><path d="M29 52l15 15 28-32"/></svg><p class="lead">The shop has it.</p><p class="demo">Sample. On a real site this lands on your phone as a text or email.</p></div>'; if (!calm) gsap.from($$('svg *', b), { strokeDashoffset: 300, duration: .7, stagger: .25 }); }; }); };
    const f = $('.cam input', root); f.onchange = () => { if (!f.files[0]) return; const im = $('.cam img', root); im.src = URL.createObjectURL(f.files[0]); im.hidden = false; $('.cam span', root).textContent = 'Looks good. Sample, not sent.'; if (!calm) gsap.from(im, { scale: .6, rotate: -8, duration: .6, ease: 'back.out(2)' }); };
  },
};

// ---------- 3. Book ----------
const SVC = [['Oil change', '30 minutes', 49], ['State inspection', '20 minutes', 35], ['Brake check', '45 minutes', 0], ['Tire swap', '45 minutes', 80], ['Not sure', 'We’ll take a look', 0]];
const book = {
  id: 'm3', slug: 'book', label: 'Book', pre: ['smile'],
  looks: [
    { n: 'Shop red', v: { bg: '#dde4ea', ink: '#16202b', a: '#cf1f2b', on: '#fff', b: '#24476b', card: '#f5f8fa', fd: 'Archivo' } },
    { n: 'Highway', v: { bg: '#0f5a3c', ink: '#f7fbf4', a: '#ffffff', on: '#0f5a3c', b: '#ffcb2e', onb: '#123d2a', hl: '#ffcb2e', card: '#0b4a31', fd: 'Archivo' } },
    { n: 'Hazard', v: { bg: '#ffd400', ink: '#1a1a14', a: '#1a1a14', on: '#ffd400', b: '#1a1a14', onb: '#ffd400', card: '#ffe45c', hl: '#1a1a14', fd: 'Archivo' } },
  ],
  nav: { links: [['Book', '.when'], ['Our work', '.ba'], ['Hours', '.foot']], cta: ['Book a time', '.when'] },
  ideas: [['Garage door opening', 'Your shop revealed behind the door', '.bay'], ['Appointments', 'Service, day and time in three taps', '.when'], ['Before and after slider', 'Drag across to show your work', '.ba']],
  html: () => `
  <section class="bay"><div class="sign"><h1 data-vt="name">${nm}</h1></div>
    <div class="open">${pic('smile', 'Mechanic smiling in the shop', 'data-vt="pic"')}<div class="hang ${status(H).open ? 'on' : ''}"><b>${status(H).open ? 'Open' : 'Closed'}</b><span>${status(H).text.replace(/^(Open now, |Closed\. )/, '').replace(/^u/, 'U')}</span></div><div class="cta"><button class="btn" data-vt="go" data-to=".when">Book a time</button></div>
    <button class="door" aria-label="Open the garage door">${Array.from({ length: 6 }, (_, i) => `<i class="${i == 1 ? 'gl' : ''}"></i>`).join('')}<em></em></button></div></section>
  <section class="when"><div><h2 data-up>What does it need?</h2><div class="svc">${SVC.map(([n, d, p], i) => `<button aria-pressed="${!i}" data-up style="--i:${i}"><b>${n}</b><span>${d}</span><i>${p ? usd(p) : 'Free look'}</i></button>`).join('')}</div></div>
    <div><h2 data-up>When?</h2><div class="days" data-up></div><div class="slots" data-up></div><button class="btn full">Pick a time</button><p class="demo">Sample prices and times.</p></div></section>
  <section class="ba"><h2 data-up>In dirty, out clean</h2><div class="cmp" data-wideok>${pic('shine', 'Clean blue car', 'loading="lazy"')}<div class="bf">${pic('shine', 'The same car, muddy', 'loading="lazy"')}</div><span class="hd" role="slider" tabindex="0" aria-label="Compare before and after" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"></span><b class="l">Before</b><b class="r">After</b></div><p class="demo">Sample photo. Yours would be real jobs.</p></section>
  ${foot(H, 'Drop it off')}`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, door = $('.door', root); let up = false;
    const roll = o => { up = o; door.style.pointerEvents = o ? 'none' : ''; if (calm) return void (door.style.display = o ? 'none' : ''); gsap.to(door, { yPercent: o ? -101 : 0, duration: o ? 1.5 : .9, ease: o ? 'power2.inOut' : 'bounce.out' }); gsap.fromTo('.door i', { scaleY: 1 }, { scaleY: .96, yoyo: true, repeat: 7, duration: .09 }); gsap.fromTo('.open>img', { scale: 1.25 }, { scale: 1, duration: 1.9, ease: 'power3.out' }); if (o) { gsap.from('.hang', { rotate: -34, duration: 2.4, delay: .7, ease: 'elastic.out(1.3,.22)' }); gsap.from('.bay .cta', { y: 90, delay: 1.05, duration: .7, ease: 'back.out(1.6)' }); } };
    door.onclick = () => roll(true); setTimeout(() => !sig.aborted && !up && roll(true), calm ? 0 : 950); if (!calm) gsap.from('.sign', { yPercent: -110, duration: .8, ease: 'back.out(1.3)' });
    let svc = 0, pk = [null, null]; const go = $('.when .btn', root), lab = () => { go.textContent = pk[1] == null ? 'Pick a time' : `Book ${when(...pk)}`; go.classList.toggle('off', pk[1] == null); };
    $$('.svc button', root).forEach((b, i, L) => { b.onclick = () => { svc = i; pressOne(L, b); }; }); picker($('.when', root), H, { step: 1, on: (d, t) => { pk = [d, t]; lab(); } });
    go.onclick = () => { if (pk[1] == null) return ctx.toast('Pick a time first'); const [n, d, p] = SVC[svc]; pop(ctx, 'You’re in', `<div class="slot"><div class="tk"><b>${n}</b><p>${when(...pk)}</p><p>${d}</p><p>${p ? usd(p) : 'Free look'}</p><small>Sample ticket. Nothing is really booked.</small></div></div>`, b => { if (!calm) gsap.fromTo($('.tk', b), { yPercent: -100 }, { yPercent: 0, duration: 1.5, ease: 'steps(16)', delay: .3 }); }); };
    // before and after
    const c = $('.cmp', root), h = $('.hd', root); let x = calm ? 50 : 96; const set = v => { x = clamp(0, v, 100); c.style.setProperty('--x', x + '%'); h.setAttribute('aria-valuenow', Math.round(x)); }; set(x);
    drag(c, sig, { start: e => { const r = c.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }, move: (dx, dy, e) => { const r = c.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); } }); h.onkeydown = e => { const k = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (k) { set(x + k); e.preventDefault(); } };
    if (!calm) ScrollTrigger.create({ trigger: c, start: 'top 65%', once: true, onEnter: () => { const o = { v: 96 }; gsap.to(o, { v: 46, duration: 1.4, ease: 'back.out(1.4)', onUpdate: () => set(o.v) }); } });
    $$('[data-to]', root).forEach(b => { b.onclick = () => to(root, b.dataset.to); });
  },
};
export default { styles: [show, quote, book] };
