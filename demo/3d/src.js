// The 3D pieces: a pizza made from a real photo, a car wheel that comes apart, and a nail polish bottle.
// Rebuild 3d.js after changing this file: npx esbuild src.js --bundle --minify --format=esm --outfile=3d.js (needs the "three" package)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const gsap = window.gsap, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const setup = (box, { fov = 32, z = 6, y = 0, sig }) => {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.toneMapping = THREE.ACESFilmicToneMapping;
  r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; box.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 50); cam.position.set(0, y, z); cam.lookAt(0, 0, 0);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const api = { r, scene, cam, tick: () => { }, fit: () => { } };
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; api.fit(w, h); cam.updateProjectionMatrix(); r.render(scene, cam); };
  const ro = new ResizeObserver(size); ro.observe(box);
  let id = 0, on = false, last = 0, slow = 0, n = 0; const go = t => { const real = t - last, dt = Math.min(.05, real / 1000); last = t; slow += real; if (++n == 45) { const pr = r.getPixelRatio(); if (slow / n > 25 && pr > 1) { r.setPixelRatio(Math.max(1, pr - .4)); size(); } slow = n = 0; } api.tick(dt, t / 1000); r.render(scene, cam); id = requestAnimationFrame(go); };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; slow = n = 0; last = performance.now(); id = requestAnimationFrame(go); } else if (!e.isIntersecting) { on = false; cancelAnimationFrame(id); } }); io.observe(box);
  api.stop = () => { cancelAnimationFrame(id); io.disconnect(); ro.disconnect(); scene.traverse(o => { o.geometry && o.geometry.dispose(); }); r.dispose(); r.forceContextLoss(); r.domElement.remove(); };
  sig.addEventListener('abort', api.stop); api.size = size; return api;
};
// Spin with a finger or mouse, keeps going after you let go.
const spin = (box, sig, tap) => {
  const s = { v: 0, a: 0, idle: .25 }; let on = false, x = 0, far = 0; box.style.touchAction = 'pan-y'; box.style.cursor = 'grab';
  box.addEventListener('pointerdown', e => { on = true; x = e.clientX; far = 0; s.v = 0; }, { signal: sig });
  addEventListener('pointermove', e => { if (!on) return; const d = e.clientX - x; x = e.clientX; far += Math.abs(d); s.a += d * .011; s.v = d * .6; }, { signal: sig });
  const up = e => { if (on && far < 6 && e.type == 'pointerup' && tap) tap(e); on = false; }; addEventListener('pointerup', up, { signal: sig }); addEventListener('pointercancel', up, { signal: sig });
  s.step = dt => { if (!on) { s.a += (s.v + (still ? 0 : s.idle)) * dt; s.v *= Math.pow(.06, dt); } return s.a; }; return s;
};
const blob = (size, op = .55, core = 20, c0 = '0,0,0') => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, core, 128, 128, 128); r.addColorStop(0, `rgba(${c0},${op})`); r.addColorStop(1, `rgba(${c0},0)`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };

export const pizza = async (box, sig, src) => {
  const S = setup(box, { fov: 30, z: 4.5, y: 4.1, sig }), P = new THREE.Group(); S.scene.add(P); const N = 8, R = 1.5;
  S.fit = (w, h) => { const k = Math.max(1, 1.28 / (w / h)) * 1.1; S.cam.position.set(0, 3.9 * k, 3.9 * k); S.cam.lookAt(0, -.05, 0); };
  const key = new THREE.DirectionalLight('#ffe9cf', 2); key.position.set(-3, 3, 2); S.scene.add(key); S.scene.environmentIntensity = .42; S.r.toneMapping = THREE.NoToneMapping;
  const load = n => new THREE.TextureLoader().loadAsync(n).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
  const top = new THREE.MeshStandardMaterial({ roughness: .52 }), dough = new THREE.MeshStandardMaterial({ color: '#d99a55', roughness: .9 });
  const map = await load(src); top.map = top.bumpMap = map; top.bumpScale = 1.6;
  const hgt = r => .06 + (r > .84 ? .085 * Math.sin(Math.PI * Math.min(1, (r - .84) / .175)) ** .8 : .012 * Math.sin(r * 21)) - (r > .985 ? .05 : 0);
  const slices = [];
  for (let k = 0; k < N; k++) {
    const g = new THREE.Group(), a0 = k / N * Math.PI * 2 + .006, a1 = (k + 1) / N * Math.PI * 2 - .006, nr = 26, na = 14, pos = [], uv = [], ix = [];
    for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = i / nr, a = a0 + (a1 - a0) * j / na, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x * R, hgt(r), z * R); uv.push(x * .492 + .5, .5 - z * .492); if (i < nr && j < na) { const p = i * (na + 1) + j; ix.push(p, p + 1, p + na + 1, p + 1, p + na + 2, p + na + 1); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeVertexNormals(); g.add(new THREE.Mesh(G, top));
    const wp = [], wi = []; for (const a of [a0, a1]) { const b = wp.length / 3; for (let i = 0; i <= nr; i++) { const r = i / nr; wp.push(Math.cos(a) * r * R, hgt(r), Math.sin(a) * r * R, Math.cos(a) * r * R, 0, Math.sin(a) * r * R); if (i < nr) { const p = b + i * 2; wi.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } } }
    const b = wp.length / 3; for (let j = 0; j <= na; j++) { const a = a0 + (a1 - a0) * j / na; wp.push(Math.cos(a) * R, hgt(1), Math.sin(a) * R, Math.cos(a) * R * .985, 0, Math.sin(a) * R * .985); if (j < na) { const p = b + j * 2; wi.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } }
    const W = new THREE.BufferGeometry(); W.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); W.setIndex(wi); W.computeVertexNormals(); const m = new THREE.Mesh(W, dough); dough.side = THREE.DoubleSide; g.add(m);
    g.userData = { a: (a0 + a1) / 2 }; slices.push(g); P.add(g);
  }
  // wooden board: planks with a little grain, a rounded edge, and a handle
  const wc = document.createElement('canvas'); wc.width = wc.height = 1024; { const g = wc.getContext('2d'), rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(7), tone = ['#b57d48', '#a86f3c', '#bd8751', '#ad7541', '#b98049', '#a46b39', '#b67e4a']; tone.forEach((c, i) => { const y = i * 147; g.fillStyle = c; g.fillRect(0, y, 1024, 148); for (let k = 0; k < 26; k++) { const y0 = y + rnd() * 147, w = 4 + rnd() * 9, f = rnd() * 6; g.strokeStyle = `rgba(${rnd() > .4 ? '84,45,16' : '236,190,130'},${.06 + rnd() * .16})`; g.lineWidth = .8 + rnd() * 2.6; g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, Math.min(y + 146, Math.max(y + 1, y0 + Math.sin(x / 190 + f) * w))); g.stroke(); } g.fillStyle = 'rgba(58,28,8,.55)'; g.fillRect(0, y - 1.5, 1024, 3); }); }
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.anisotropy = 8; const wood = new THREE.MeshStandardMaterial({ map: wt, roughness: .62 }), BR = 1.72, bs = new THREE.Shape(); bs.absarc(0, 0, BR, .15, Math.PI * 2 - .15); bs.bezierCurveTo(BR + .1, -.17, BR + .2, -.15, BR + .5, -.15); bs.absarc(BR + .5, 0, .15, -Math.PI / 2, Math.PI / 2); bs.bezierCurveTo(BR + .2, .15, BR + .1, .17, Math.cos(.15) * BR, Math.sin(.15) * BR); const hole = new THREE.Path(); hole.absarc(BR + .5, 0, .055, 0, Math.PI * 2, true); bs.holes.push(hole);
  const bg = new THREE.ExtrudeGeometry(bs, { depth: .07, bevelEnabled: true, bevelSize: .035, bevelThickness: .03, bevelSegments: 4, curveSegments: 72 }); { const p = bg.attributes.position, u = bg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 4.6 + .45, p.getY(i) / 4.6 + .5); } bg.rotateX(-Math.PI / 2); const board = new THREE.Mesh(bg, wood); board.position.y = -.105; P.add(board);
  const under = blob(3.5, .5, 98, '40,16,2'); under.position.y = .001; P.add(under); const sh = blob(4.5, .5, 72, '58,26,4'); sh.position.y = -.14; S.scene.add(sh);
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .38 });
  const leaf = new THREE.SphereGeometry(.13, 14, 8); leaf.scale(1, .1, .56); { const p = leaf.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + p.getX(i) ** 2 * 1.6 + Math.abs(p.getZ(i)) * .25); leaf.computeVertexNormals(); }
  const KIND = { olives: [new THREE.TorusGeometry(.062, .03, 9, 18), M('#211a1f'), 1], basil: [leaf, M('#2f7a2c'), 0], onion: [new THREE.TorusGeometry(.15, .013, 7, 28), M('#a63a78'), 1], peppers: [new THREE.TorusGeometry(.085, .021, 7, 18), M('#4b9a2e'), 1] }, tops = {};
  const add = (k, on) => {
    if (on && !tops[k]) { tops[k] = []; const [geo, mat, flat] = KIND[k], seed = Object.keys(KIND).indexOf(k); for (let i = 0; i < 22; i++) { const a = i * 2.39996 + seed * 1.1, r = .2 + .62 * Math.sqrt((i + .5) / 22), s = Math.floor(((a % (Math.PI * 2)) / (Math.PI * 2)) * N) % N, m = new THREE.Mesh(geo, mat), y = hgt(r) + (flat ? .022 : .016); m.position.set(Math.cos(a) * r * R, still ? y : 3 + i * .05, Math.sin(a) * r * R); m.rotation.set(flat ? Math.PI / 2 + Math.sin(i * 3) * .22 : Math.sin(i) * .15, flat ? Math.cos(i * 5) * .22 : i * 1.9, 0); slices[s].add(m); tops[k].push(m); if (!still) { gsap.to(m.position, { y, duration: .62, delay: i * .02, ease: 'bounce.out' }); gsap.from(m.rotation, { x: '+=5', duration: .55, delay: i * .02 }); } } }
    if (!on && tops[k]) { tops[k].forEach((m, i) => gsap.to(m.position, { y: 3.4, duration: .4, delay: i * .008, ease: 'power2.in', onComplete: () => m.removeFromParent() })); tops[k] = null; }
  };
  const ray = new THREE.Raycaster(), pull = g => { const a = g.userData.a; gsap.timeline().to(g.position, { x: Math.cos(a) * .42, z: Math.sin(a) * .42, y: .3, duration: .55, ease: 'back.out(1.6)' }).to(g.position, { x: 0, y: 0, z: 0, duration: .6, ease: 'power3.inOut' }, 1.1); };
  const sp = spin(box, sig, e => { const b = box.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), S.cam); const h = ray.intersectObjects(slices)[0]; if (h) { let o = h.object; while (!slices.includes(o)) o = o.parent; pull(o); } });
  S.tick = dt => { P.rotation.y = sp.step(dt); }; const grow = { s: 1 };
  if (!still) { gsap.from(P.scale, { x: .3, y: .3, z: .3, duration: 1.1, ease: 'elastic.out(1,.7)' }); sp.v = 9; }
  S.size();
  return { add, size: s => gsap.to(grow, { s, duration: .6, ease: 'back.out(2)', onUpdate: () => P.scale.setScalar(grow.s) }), async photo(n) { const t = await load(n); sp.v = 14; gsap.timeline().to(P.position, { y: .7, duration: .3, ease: 'power2.out', onComplete: () => { top.map = top.bumpMap = t; } }).to(P.position, { y: 0, duration: .5, ease: 'bounce.out' }); }, pull: () => slices.forEach((g, i) => setTimeout(() => pull(g), i * 45)) };
};

export const wheel = (box, sig, { color, name, points }) => {
  const S = setup(box, { fov: 28, z: 8, sig }), W = new THREE.Group(), tilt = new THREE.Group(); tilt.add(W); S.scene.add(tilt); S.scene.environmentIntensity = .85;
  const k1 = new THREE.DirectionalLight('#fff', 3.2); k1.position.set(3, 4, 5); S.scene.add(k1); const k2 = new THREE.DirectionalLight(color, 5); k2.position.set(-5, -1, -2); S.scene.add(k2);
  const lathe = (p, n = 96) => { const g = new THREE.LatheGeometry(p.map(([r, z]) => new THREE.Vector2(r, z)), n); g.rotateX(Math.PI / 2); return g; };
  const metal = new THREE.MeshStandardMaterial({ color: '#c3c7cd', metalness: 1, roughness: .2 }), dark = new THREE.MeshStandardMaterial({ color: '#5b5f66', metalness: 1, roughness: .38 }), paint = new THREE.MeshPhysicalMaterial({ color, roughness: .34, clearcoat: 1, clearcoatRoughness: .12 });
  // tire, with the shop's name on the side
  const cv = document.createElement('canvas'), bv = document.createElement('canvas'); cv.width = bv.width = 4096; cv.height = bv.height = 512; const tex = new THREE.CanvasTexture(cv), bmp = new THREE.CanvasTexture(bv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const letter = n => { for (const [c, base, ink] of [[cv, '#191a1c', '#e8e6e1'], [bv, '#808080', '#ffffff']]) { const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 4096, 512); g.fillStyle = c == bv ? '#202020' : '#0c0d0e'; for (let i = 0; i < 128; i++) { const x = i * 32; g.beginPath(); g.moveTo(x, 172); g.lineTo(x + 9, 172); g.lineTo(x + 25, 250); g.lineTo(x + 9, 338); g.lineTo(x, 338); g.lineTo(x + 15, 250); g.fill(); } g.fillRect(0, 222, 4096, 9); g.fillRect(0, 276, 4096, 9); g.fillStyle = ink; g.font = '900 74px "Big Shoulders Display",Impact,sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; for (const x of [1024, 3072]) { g.save(); g.translate(x, 424); g.scale(-1.5, -1); g.rotate(Math.PI); g.scale(-1, 1); g.fillText(n.toUpperCase(), 0, 0); g.restore(); } } tex.needsUpdate = bmp.needsUpdate = true; };
  letter(name);
  const tire = new THREE.Mesh(lathe([[.74, -.3], [.8, -.36], [.93, -.385], [1.07, -.36], [1.135, -.3], [1.15, -.2], [1.155, -.07], [1.155, .07], [1.15, .2], [1.135, .3], [1.07, .36], [.93, .385], [.8, .36], [.74, .3]], 160), new THREE.MeshStandardMaterial({ map: tex, bumpMap: bmp, bumpScale: 5, roughness: .78, color: '#fff' })); tire.add(new THREE.Mesh(tire.geometry, new THREE.MeshStandardMaterial({ color: '#1b1c1f', roughness: .85, side: THREE.BackSide }))); { const p = tire.geometry.attributes.position, u = tire.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), r = Math.hypot(p.getX(i), p.getY(i)); const v = r > 1.12 ? .5 + z / .3 * .165 : z > 0 ? .67 + (1.12 - r) / .38 * .33 : .33 - (1.12 - r) / .38 * .33; u.setY(i, 1 - v); } }
  const rim = new THREE.Group(); rim.add(new THREE.Mesh(lathe([[.66, -.28], [.74, -.33], [.76, -.3], [.7, -.2], [.66, 0], [.7, .22], [.76, .3], [.775, .345], [.745, .35], [.715, .3], [.67, .2]]), metal)); metal.side = THREE.DoubleSide;
  const sh = new THREE.Shape(); sh.moveTo(-.05, .12); sh.lineTo(-.115, .7); sh.lineTo(-.04, .7); sh.lineTo(-.006, .22); sh.lineTo(.006, .22); sh.lineTo(.04, .7); sh.lineTo(.115, .7); sh.lineTo(.05, .12); const sg = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelSize: .014, bevelThickness: .018, bevelSegments: 3 }); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + .1 + .16 * (p.getY(i) / .7) ** 2); sg.computeVertexNormals(); }
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(sg, metal); m.rotation.z = i / 5 * Math.PI * 2; rim.add(m); const n = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .05, 6), dark); n.rotation.x = Math.PI / 2; const a = (i + .5) / 5 * Math.PI * 2; n.position.set(Math.cos(a) * .115, Math.sin(a) * .115, .19); rim.add(n); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.17, .19, .12, 48), metal); hub.rotation.x = Math.PI / 2; hub.position.z = .13; rim.add(hub);
  const cap = new THREE.Mesh(lathe([[0, .05], [.055, .045], [.075, .025], [.08, -.02]], 40), paint); cap.position.z = .22; const capG = new THREE.Group(); capG.add(cap);
  const ds = new THREE.Shape(); ds.absarc(0, 0, .6, 0, Math.PI * 2); const hole = (x, y, r) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2, true); ds.holes.push(h); }; hole(0, 0, .24); for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) { const a = i / 18 * Math.PI * 2 + j * .11, r = .34 + j * .09; hole(Math.cos(a) * r, Math.sin(a) * r, .014); }
  const disc = new THREE.Group(); const dm = new THREE.Mesh(new THREE.ExtrudeGeometry(ds, { depth: .05, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1, curveSegments: 72 }), new THREE.MeshStandardMaterial({ color: '#a7abb1', metalness: 1, roughness: .3 })); dm.position.z = -.12; disc.add(dm); const hat = new THREE.Mesh(new THREE.CylinderGeometry(.2, .245, .13, 48), dark); hat.rotation.x = Math.PI / 2; hat.position.z = -.05; disc.add(hat);
  const cs = new THREE.Shape(); cs.absarc(0, 0, .655, -.5, .5); cs.absarc(0, 0, .4, .42, -.42, true); const cal = new THREE.Group(); const cm = new THREE.Mesh(new THREE.ExtrudeGeometry(cs, { depth: .2, bevelEnabled: true, bevelSize: .022, bevelThickness: .022, bevelSegments: 4, curveSegments: 24 }), paint); cm.position.z = -.2; cal.add(cm); cal.rotation.z = 2.5;
  const roll = new THREE.Group(); roll.add(tire, rim, capG, disc); W.add(roll, cal);
  const far = [[capG, 1.5], [rim, 1.05], [tire, -.02], [disc, -1.05], [cal, -1.75]]; let p = 0, spinA = 0, base = 1;
  const v = new THREE.Vector3(), anchor = [[tire, 0, 1.12, 0], [rim, 0, -.72, .2], [disc, 0, -.58, -.1], [cal, 0, 0, -.1]];
  S.fit = (w, h) => { const a = w / h; base = a < .8 ? 1 : a < 1.2 ? 1.05 : 1.12; S.cam.position.z = a < .8 ? 6.3 / Math.max(.52, a) * .8 : 7.2; };
  const mo = { x: 0, y: 0 }; addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { mo.x = e.clientX / innerWidth - .5; mo.y = e.clientY / innerHeight - .5; } }, { signal: sig });
  S.tick = dt => {
    const e = p * p * (3 - 2 * p), tall = S.cam.aspect < .8; spinA += dt * (still ? 0 : (.5 * (1 - e) + .12)); roll.rotation.z = -spinA; far.forEach(([g, d]) => { g.position.z = d * e * (tall ? .82 : 1); });
    tilt.rotation.y += ((-.52 - e * (tall ? .22 : .62)) + mo.x * .3 - tilt.rotation.y) * .09; tilt.rotation.x += ((.1 + e * (tall ? .72 : .2)) + mo.y * .18 - tilt.rotation.x) * .09; tilt.scale.setScalar(base * (1 - e * (tall ? .44 : .2)));
    if (points) points(anchor.map(([g, x, y, z]) => { v.set(x, y, z); if (g == cal) { v.set(.52, 0, z); cal.localToWorld(v); } else { v.z += g.position.z; W.localToWorld(v); } v.project(S.cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }), e);
  };
  if (!still) gsap.from(W.position, { x: 7, duration: 1.5, ease: 'power3.out' }), gsap.from(W.rotation, { z: -7, duration: 1.7, ease: 'power3.out' });
  tilt.rotation.y = -.52; S.size(); return { set: x => { p = x; }, color: c => { gsap.to(paint.color, new THREE.Color(c)); k2.color.set(c); }, name: letter };
};

export const bottle = (box, sig, { color, name }) => {
  const S = setup(box, { fov: 26, z: 8, sig }), B = new THREE.Group(); S.scene.add(B); S.scene.environmentIntensity = .62; S.r.toneMapping = THREE.NoToneMapping;
  const k = new THREE.DirectionalLight('#fff', 1.5); k.position.set(-3, 4, 5); S.scene.add(k);
  const liquid = new THREE.MeshPhysicalMaterial({ color, roughness: .22, clearcoat: 1, clearcoatRoughness: .05 }), glass = new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .2, roughness: .02, metalness: 0, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false });
  const inn = new THREE.Mesh(new RoundedBoxGeometry(1.06, 1.12, 1.06, 6, .2), liquid); inn.position.y = -.66; const out = new THREE.Mesh(new RoundedBoxGeometry(1.32, 1.42, 1.32, 8, .24), glass); out.position.y = -.68;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.24, .3, .24, 40), glass); neck.position.y = .1;
  const capM = new THREE.MeshPhysicalMaterial({ color: '#17140f', roughness: .3, clearcoat: .8, clearcoatRoughness: .25 }); const cap = new THREE.Mesh(new THREE.LatheGeometry([[0, 1.62], [.2, 1.62], [.245, 1.6], [.265, 1.55], [.33, .1], [.33, .04], [.3, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 64), capM); cap.position.y = .14;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.325, .02, 12, 64), new THREE.MeshStandardMaterial({ color: '#d9b56e', metalness: 1, roughness: .2 })); ring.rotation.x = Math.PI / 2; ring.position.y = .2;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; let inkc = '#fff', txt = name; const dark = c => { const k = new THREE.Color(c); return k.r * .3 + k.g * .59 + k.b * .11 > .42; }; const letter = n => { txt = n; const g = cv.getContext('2d'); g.clearRect(0, 0, 512, 256); g.fillStyle = inkc; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 84;  const W = n.split(' '), L = W.length < 4 ? W : [W.slice(0, 2).join(' '), W.slice(2, 4).join(' '), W.slice(4).join(' ')].filter(Boolean); do { g.font = `800 ${s}px Syne,sans-serif`; s -= 4; } while (Math.max(...L.map(l => g.measureText(l).width)) > 470 || (s * 1.1 * L.length > 240 && s > 20)); L.forEach((l, i) => g.fillText(l, 256, 128 + (i - (L.length - 1) / 2) * s * 1.1)); tx.needsUpdate = true; };
  inkc = dark(color) ? '#2a1020' : '#fff'; letter(name); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.98, .49), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); const a = i * Math.PI / 2; l.position.set(Math.sin(a) * .668, -.68, Math.cos(a) * .668); l.rotation.y = a; l.renderOrder = 3; B.add(l); }
  B.add(inn, out, neck, cap, ring); out.renderOrder = 2; const sh = blob(2.6, .34, 34, '60,10,30'); sh.position.y = -1.42; S.scene.add(sh);
  S.fit = (w, h) => { const a = w / h; S.cam.position.set(0, 1.1, a < .8 ? 9.4 : 8.2); S.cam.lookAt(0, .12, 0); }; const sp = spin(box, sig); sp.a = .5; sp.idle = .35;
  S.tick = (dt, t) => { B.rotation.y = sp.step(dt); B.position.y = Math.sin(t * 1.2) * .04 + .02; }; if (!still) { gsap.from(B.position, { y: 6, duration: 1.2, ease: 'bounce.out' }); sp.v = 10; }
  S.size(); return { color(c) { inkc = dark(c) ? '#2a1020' : '#fff'; letter(txt); const n = new THREE.Color(c); gsap.to(liquid.color, { r: n.r, g: n.g, b: n.b, duration: .7 }); sp.v = 11; gsap.fromTo(cap.position, { y: .14 }, { y: .75, duration: .32, yoyo: true, repeat: 1, ease: 'power2.out' }); }, finish(f) { gsap.to(liquid, { roughness: f == 'matte' ? .85 : f == 'metal' ? .28 : .2, metalness: f == 'metal' ? .85 : 0, clearcoat: f == 'matte' ? 0 : 1, duration: .5 }); sp.v = 8; }, name: letter };
};
