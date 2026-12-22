// Office: 1 Welcoming, 2 Team, 3 Booking. Works for dentists, lawyers, accountants and therapists.
import { $, $$, calm, wide, pic, nm, clamp, picker, when, pop, pressOne, drag, loop, foot, say, to, status, awake } from './kit.js';
const H = [null, [8, 17], [8, 17], [9, 19], [8, 17], [8, 15], null];
const KIND = {
  Dental: { img: 'dental', h: 'Teeth without the dread.', s: ['Cleaning', 'Toothache', 'Whitening', 'Kids’ first visit'], who: 'Dentist' },
  Legal: { img: 'hall', h: 'Someone on your side.', s: ['Buying a home', 'Wills and estates', 'Small business', 'Something urgent'], who: 'Lawyer' },
  Accounting: { img: 'chair', h: 'Taxes, handled.', s: ['Personal taxes', 'Business books', 'Payroll', 'A letter from the IRS'], who: 'Accountant' },
  Therapy: { img: 'window', h: 'Room to breathe.', s: ['First session', 'Couples', 'Teens', 'Online visit'], who: 'Therapist' },
};
const TEAM = [['Dana', 'p1', 'Explains things in plain words.', '#ff7a59'], ['Marcus', 'p2', 'Early mornings are the best time.', '#2fb4a0'], ['Jordan', 'p3', 'Great with nervous first timers.', '#ffc53d'], ['Elena', 'p4', 'Speaks English and Spanish.', '#6d8dff'], ['Joy', 'p5', 'Runs the front desk.', '#ff9fb8']];

// ---------- 1. Welcoming ----------
const BLOB = ['58% 42% 38% 62% / 46% 58% 42% 54%', '38% 62% 58% 42% / 60% 38% 62% 40%', '50% 50% 34% 66% / 38% 62% 38% 62%', '66% 34% 50% 50% / 52% 44% 56% 48%'];
const welcome = {
  id: 'o1', slug: 'welcoming', label: 'Welcoming', pre: ['dental', 'hall'],
  looks: [
    { n: 'Garden', v: { bg: '#d3e8dc', ink: '#0f322b', a: '#0c5c49', on: '#fff', b: '#ffb84d', card: '#eaf5ee', fd: '"Bricolage Grotesque"' } },
    { n: 'Harbor', v: { bg: '#cfe1f5', ink: '#10264a', a: '#1a4fa3', on: '#fff', b: '#ff8a5c', card: '#e8f1fb', fd: '"Bricolage Grotesque"' } },
    { n: 'Evening', v: { bg: '#16302f', ink: '#e9f4ee', a: '#ffc36b', on: '#16302f', b: '#5fb8a0', card: '#1f403e', fd: '"Bricolage Grotesque"' } },
  ],
  nav: { links: [['Visits', '.need'], ['First time', '.first'], ['Questions', '.faq'], ['Hours', '.foot']], cta: ['Book a visit', 2] },
  ideas: [['Shapes that breathe', 'Your photos in soft moving frames', '.pick1'], ['One site, any office', 'Dental, legal, accounting or therapy', '.sw'], ['Common questions', 'Fewer phone calls about the same thing', '.faq']],
  html: () => `
  <section class="pick1"><div class="tx"><p class="own" data-vt="name">${nm}</p><h1><span class="hl"></span></h1><div class="sw" role="group" aria-label="Kind of office">${Object.keys(KIND).map((k, i) => `<button aria-pressed="${!i}">${k}</button>`).join('')}</div><button class="btn" data-vt="go" data-go="2">Make an appointment</button></div>
    <div class="shape" data-vt="pic"><i class="sun"></i><div class="bl">${pic('dental', '', '')}</div><p class="note"><i class="dot ${status(H).open ? 'on' : ''}"></i>${status(H).text}</p></div></section>
  <section class="need"><h2 data-up>What brings you in?</h2><div class="opts"></div></section>
  <section class="first"><figure data-open>${pic('lounge', 'Bright waiting room', 'data-par loading="lazy"')}</figure><div><h2 data-up>Your first visit</h2><ol>${[['Book online', 'It takes about a minute, any time of day.'], ['Fill in the form at home', 'No clipboard in the waiting room.'], ['Come on in', 'Parking is behind the building.']].map(([a, b], i) => `<li data-up style="--i:${i}"><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>
  <section class="faq"><h2 data-up>Good to know</h2>${[['Do you take my insurance?', 'List every plan you take here, so nobody has to call and ask.'], ['Can I come after work?', 'Wednesdays we’re open until 7.'], ['What if I need to cancel?', 'Tap the link in your reminder text. That’s it.']].map(([q, a]) => `<details><summary>${q}<i></i></summary><p>${a}</p></details>`).join('')}</section>
  ${foot(H, 'Come by')}`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, bl = $('.bl', root), hl = $('.hl', root), opts = $('.opts', root);
    let sp; const words = t => { if (sp) { sp.revert(); sp = null; } hl.textContent = t; if (calm) return; const s = sp = SplitText.create(hl, { type: 'lines,words', mask: 'lines', aria: 'auto' }); gsap.from(s.words, { yPercent: 105, stagger: .06, duration: .85, ease: 'expo.out', onComplete: () => { if (sp == s) { s.revert(); sp = null; } } }); };
    const fill = n => { const K = KIND[n]; opts.innerHTML = K.s.map((x, i) => `<button style="--r:${BLOB[i]}">${x}</button>`).join(''); $$('button', opts).forEach(b => { b.onclick = () => { sessionStorage.what = b.textContent; sessionStorage.kind = n; ctx.go(2); }; }); if (!calm) gsap.from(opts.children, { scale: .7, opacity: 0, stagger: .06, duration: .7, ease: 'back.out(1.7)' }); };
    const sw = (n, first) => { words(KIND[n].h); fill(n); if (first) return; const o = $('img', bl), e = o.cloneNode(); e.src = `img/${KIND[n].img}.webp`; bl.append(e); const end = () => { $$('img', bl).slice(0, -1).forEach(x => x.remove()); }; if (calm) return end(); gsap.fromTo(e, { clipPath: 'circle(0% at 82% 88%)', scale: 1.3 }, { clipPath: 'circle(140% at 82% 88%)', scale: 1, duration: 1.1, ease: 'power3.inOut', onComplete: end }); gsap.to(bl, { rotate: '+=8', yoyo: true, repeat: 1, duration: .55, ease: 'sine.inOut' }); };
    $$('.sw button', root).forEach((b, i, L) => { b.onclick = () => { if (b.getAttribute('aria-pressed') == 'true') return; pressOne(L, b); sw(b.textContent); }; }); sw('Dental', true);
    if (!calm) { const br = gsap.timeline({ repeat: -1 }); gsap.set(bl, { borderRadius: BLOB[0] }); for (const i of [1, 2, 3, 0]) br.to(bl, { borderRadius: BLOB[i], duration: 4.2, ease: 'sine.inOut' }); awake(br, bl, sig); gsap.from(bl, { scale: .55, duration: 1.3, ease: 'elastic.out(1,.75)' }); gsap.from('.sun', { scale: 0, x: 90, duration: 1.4, ease: 'elastic.out(1,.6)', delay: .15 }); awake(gsap.to('.sun', { y: 26, x: -14, duration: 5, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.6 }), bl, sig); gsap.fromTo('[data-par]', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.first', scrub: true } }); }
    $$('[data-go]', root).forEach(b => { b.onclick = () => ctx.go(+b.dataset.go); });
  },
};

// ---------- 2. Team ----------
const team = {
  id: 'o2', slug: 'team', label: 'Team', pre: ['p1', 'p2', 'p3', 'p4', 'p5'],
  looks: [
    { n: 'Bright', v: { bg: '#ffffff', ink: '#17204a', a: '#17204a', on: '#fff', b: '#ff7a59', card: '#eef1ff', fd: 'Onest' } },
    { n: 'Butter', v: { bg: '#ffe9a8', ink: '#33220a', a: '#b3361b', on: '#fff', b: '#2fb4a0', card: '#fff5d6', fd: 'Onest' } },
    { n: 'Navy', v: { bg: '#131b3f', ink: '#f1f3ff', a: '#ffc53d', on: '#131b3f', b: '#ff7a59', card: '#202a58', fd: 'Onest' } },
  ],
  nav: { links: [['Find someone', '.match'], ['Contact card', '.bcs'], ['Hours', '.foot']], cta: ['Book a visit', 2] },
  ideas: [['Meet the team', 'Faces first, tap to open each one', '.crew'], ['Business card that flips', 'Saves straight to their phone', '.bc'], ['Match me with someone', 'Two taps to the right person', '.match']],
  html: () => `
  <section class="top"><h1 data-vt="name">${nm}</h1><p>The people you’ll actually talk to.</p></section>
  <section class="crew">${TEAM.map(([n, i, d, c], k) => `<button class="${k ? '' : 'on'}" style="--c:${c};--y:${[22, 46, 24, 20, 48][k]}%" aria-expanded="${!k}"><span class="im">${pic(i, `Sample photo, ${n}`)}</span><span class="t"><b>${n}</b><i>${d}</i></span></button>`).join('')}</section>
  <section class="match"><div><h2 data-up>Who should you see?</h2><div class="q">${['It’s my first time', 'Early mornings', 'I’m nervous', 'En español'].map(x => `<button aria-pressed="false">${x}</button>`).join('')}</div><p class="demo">Sample people and photos.</p></div><div class="res" aria-live="polite"><p>Tap what fits you.</p></div></section>
  <section class="bcs"><div data-up><h2>Take a card</h2><p>Tap to flip it. Save it to your phone.</p><button class="btn" data-vt="go" data-save>Save the contact</button></div><button class="bc" aria-label="Business card. Tap to flip."><span class="in3"><span class="f"><b>${nm}</b><i>Main Street, Wakefield</i></span><span class="k"><b>(781) 555-0100</b><i>Monday to Friday</i><i>Walk in, or book online</i></span></span></button></section>
  ${foot(H, 'Say hello')}`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, crew = $$('.crew button', root), open = i => crew.forEach((b, k) => { b.classList.toggle('on', k == i); b.setAttribute('aria-expanded', k == i); });
    crew.forEach((b, i) => { b.onclick = () => open(i); if (matchMedia('(hover:hover)').matches) b.onmouseenter = () => open(i); });
    if (!calm) { gsap.from(crew, { yPercent: 120, stagger: .08, duration: 1, ease: 'expo.out' }); const s = SplitText.create($('h1 [data-nm]', root), { type: 'chars', aria: 'auto' }); gsap.from(s.chars, { yPercent: -80, opacity: 0, stagger: { each: .025, from: 'random' }, duration: .7, ease: 'back.out(2)', onComplete: () => s.revert() }); }
    const res = $('.res', root); $$('.q button', root).forEach((b, i, L) => { b.onclick = () => { pressOne(L, b); const [n, im, d, c] = TEAM[[0, 1, 2, 3][i]]; res.innerHTML = `<div class="hit" style="--c:${c}">${pic(im, `Sample photo, ${n}`)}<div><h3>See ${n}</h3><p>${d}</p><button class="btn">Book with ${n}</button></div></div>`; $('.btn', res).onclick = () => { sessionStorage.who = n; ctx.go(2); }; if (!calm) { gsap.from($('.hit', res), { rotateY: 80, x: 80, opacity: 0, duration: .8, ease: 'back.out(1.4)' }); } }; });
    // card you can tilt and flip
    const bc = $('.bc', root), c = $('.in3', bc); let f = 0; bc.onclick = () => { f += 180; calm ? gsap.set(c, { rotateY: f }) : gsap.to(c, { rotateY: f, duration: 1.1, ease: 'back.out(1.3)' }); };
    if (!calm) { bc.addEventListener('pointermove', e => { const r = bc.getBoundingClientRect(); gsap.to(bc, { rotateY: ((e.clientX - r.left) / r.width - .5) * 26, rotateX: -((e.clientY - r.top) / r.height - .5) * 26, duration: .5 }); }, { signal: sig }); bc.addEventListener('pointerleave', () => gsap.to(bc, { rotateX: 0, rotateY: 0, duration: .9, ease: 'elastic.out(1,.5)' }), { signal: sig }); gsap.fromTo(c, { rotateY: -180 }, { rotateY: 0, duration: 1.4, ease: 'back.out(1.2)', scrollTrigger: { trigger: bc, start: 'top 82%' } }); }
    $('[data-save]', root).onclick = () => ctx.toast('On a real site this adds you to their contacts.');
  },
};

// ---------- 3. Booking ----------
const booking = {
  id: 'o3', slug: 'booking', label: 'Booking', pre: [],
  looks: [
    { n: 'Pine', v: { bg: '#0e4038', ink: '#eefaf0', a: '#ffbf47', on: '#1d2a14', b: '#ff8f6b', hl: '#ffbf47', card: '#165448', fd: '"Hanken Grotesk"' } },
    { n: 'Sky', v: { bg: '#a9d5ff', ink: '#0c2340', a: '#0c2340', on: '#fff', b: '#ff5d3a', hl: '#0c2340', card: '#d4eaff', fd: '"Hanken Grotesk"' } },
    { n: 'Clay', v: { bg: '#8f3b26', ink: '#fff1e4', a: '#ffd9a0', on: '#4a1a0d', b: '#ffd9a0', hl: '#ffd9a0', card: '#a5492f', fd: '"Hanken Grotesk"' } },
  ],
  nav: { links: [['Forms', '.frm'], ['Reminders', '.rem'], ['Hours', '.foot']], cta: ['Book a visit', '.line'] },
  ideas: [['Fill-in-the-blank booking', 'One sentence instead of a long form', '.line'], ['Forms before the visit', 'Filled in at home, saved as they go', '.frm'], ['Text reminders', 'Fewer no-shows', '.rem']],
  html: () => `
  <section class="line"><p class="own" data-vt="name">${nm}</p><h1>I’m here for <button data-b="what">a cleaning</button>, with <button data-b="who">anyone</button>, on <button data-b="day">the first open day</button> at <button data-b="time">any time</button>.</h1>
    <div class="tray" aria-live="polite"></div><div class="end"><button class="btn" data-vt="go">Book it</button><p class="demo">Sample. Nothing is really booked.</p></div></section>
  <section class="frm"><div><h2 data-up>New here? Do the paperwork now.</h2><svg class="pg" viewBox="0 0 120 120" role="img" aria-label="Form progress"><circle cx="60" cy="60" r="50"/><circle class="v" cx="60" cy="60" r="50"/><text x="60" y="72">0%</text></svg></div><form data-up>${[['Name', 'text'], ['Phone', 'tel'], ['Email', 'email'], ['What should we know?', 'text']].map(([l, t]) => `<label>${l}<input type="${t}" autocomplete="off"></label>`).join('')}<button class="btn">Save my form</button><p class="demo">Sample. Nothing you type is sent or saved.</p></form></section>
  <section class="rem"><h2 data-up>We’ll text you, so you don’t forget</h2><div class="ph"><p class="msg">Hi Sam, see you tomorrow at 9 AM at <span data-nm></span>. Reply C to confirm.</p><p class="me">C</p><p class="msg">You’re confirmed. Parking is behind the building.</p></div></section>
  ${foot(H, 'Or just call')}`,
  run(root, ctx) {
    say(ctx); const { sig } = ctx, tray = $('.tray', root), bt = $$('.line h1 button', root), kind = KIND[sessionStorage.kind] || KIND.Dental, A = { what: null, who: null, day: null, time: null }; let on = 0;
    const low = s => s[0].toLowerCase() + s.slice(1), fill = (i, t) => { const b = bt[i]; b.classList.add('set'); if (calm) { b.textContent = t; return; } gsap.timeline().to(b, { scale: .8, duration: .1 }).call(() => { b.textContent = t; }).to(b, { scale: 1, duration: .5, ease: 'back.out(3)' }); };
    const show = i => { on = i; bt.forEach((b, k) => b.classList.toggle('now', k == i)); let h = '';
      if (i == 0) h = kind.s.map(x => `<button data-x="${x}">${x}</button>`).join(''); if (i == 1) h = `<button data-x="anyone">Anyone</button>` + TEAM.slice(0, 4).map(([n, im]) => `<button class="pp" data-x="${n}">${pic(im, '')}${n}</button>`).join(''); if (i > 1) h = '<div class="days"></div><div class="slots"></div>';
      tray.innerHTML = h; if (i > 1) picker(tray, H, { on: (d, t) => { A.day = d; if (t != null) { A.time = t; fill(3, `${when(d, t).split(' at ')[1]}`); bt.forEach(b => b.classList.remove('now')); $('.end .btn', root).classList.add('rdy'); } fill(2, when(d)); } });
      $$('[data-x]', tray).forEach(b => { b.onclick = () => { A[i ? 'who' : 'what'] = b.dataset.x; fill(i, i ? b.dataset.x : low(b.dataset.x)); show(i + 1); }; }); if (!calm) gsap.from(tray.children, { y: 26, opacity: 0, stagger: .04, duration: .45, ease: 'power3.out' }); };
    bt.forEach((b, i) => { b.onclick = () => show(i); }); const w = sessionStorage.what, o = sessionStorage.who; if (w) { A.what = w; bt[0].textContent = low(w); bt[0].classList.add('set'); } if (o) { A.who = o; bt[1].textContent = o; bt[1].classList.add('set'); } delete sessionStorage.what; delete sessionStorage.who; if (!w && sessionStorage.kind) bt[0].textContent = low(kind.s[0]); show(w ? (o ? 2 : 1) : 0);
    if (!calm) gsap.from('.line h1 button', { scaleX: 0, transformOrigin: '0 50%', stagger: .12, delay: .2, duration: .7, ease: 'expo.out', clearProps: 'transform' });
    $('.end .btn', root).onclick = () => { if (A.time == null) { show(A.what ? (A.who ? 2 : 1) : 0); return ctx.toast('Finish the sentence first'); } pop(ctx, 'Booked', `<div class="done"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><path d="M29 52l15 15 28-32"/></svg><p class="lead">${A.what || kind.s[0]} with ${A.who || 'anyone'}, ${when(A.day, A.time)}.</p><p class="demo">Sample. On a real site you both get a text or email.</p></div>`, b => { if (!calm) gsap.from($$('svg *', b), { strokeDashoffset: 300, duration: .7, stagger: .25 }); }); };
    const I = $$('form input', root), v = $('.pg .v', root), tx = $('.pg text', root), o2 = { p: 0 }; const prog = () => { const p = I.filter(x => x.value.trim()).length / I.length; gsap.to(o2, { p, duration: calm ? 0 : .7, ease: 'back.out(1.6)', onUpdate: () => { v.style.strokeDashoffset = 314 * (1 - o2.p); tx.textContent = Math.round(clamp(0, o2.p, 1) * 100) + '%'; } }); }; I.forEach(x => { x.oninput = prog; }); prog();
    $('form', root).onsubmit = e => { e.preventDefault(); ctx.toast(I.every(x => x.value.trim()) ? 'Form done. Sample, nothing saved.' : 'A few blanks left'); };
    if (!calm) gsap.from('.ph p', { scale: .5, opacity: 0, transformOrigin: i => i == 1 ? '100% 100%' : '0% 100%', stagger: .55, duration: .5, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.ph', start: 'top 78%' } });
  },
};
export default { styles: [welcome, team, booking] };
