/* The night street at the top of Courses. Every course is a place in trouble. Pick a call and somebody walks there with a
   lantern; the place comes back to life. Answer them all and the rain stops and the sun comes up. */
(() => {
  const box = document.querySelector('.night'), cv = box?.querySelector('canvas'); if (!cv) return;
  const g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const doors = [...box.querySelectorAll('.door')], cards = [...document.querySelectorAll('.told')], next = document.querySelector('#answer'), left = document.querySelector('#left');
  const FIT = { 'sec-plus-801': .96, 'aws-saa': .98, 'cysa-plus': 1.12, cissp: .72 }, N = doors.length, GROUND = .8, places = doors.map(d => ({ d, c: getComputedStyle(d).getPropertyValue('--c').trim(), on: 0, lit: false, wake: 0 }));
  let W = 0, H = 0, S = 1, step = 0, cam = 0, going = -1, man = { x: 0, to: 0, dir: 1, go: 0, sp: 0 }, rain = [], bits = [], dawn = 0, who, seen = true, last = 0, touched = false, set = false, sky;
  const X = n => step * (n + .5), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');

  // A dark twin of each picture, for the places nobody has helped yet.
  const twin = im => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const p = x.getImageData(0, 0, c.width, c.height), a = p.data; for (let i = 0; i < a.length; i += 4) { const l = (a[i] * .3 + a[i + 1] * .5 + a[i + 2] * .2) * .5; a[i] = l * .84; a[i + 1] = l * .94; a[i + 2] = l * 1.25; } x.putImageData(p, 0, 0); return c; };
  const load = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; S = H / 500; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const was = step; step = Math.max(330 * S, Math.min(W / N, 600 * S)); if (was) { man.x *= step / was; man.to *= step / was; } else { man.x = man.to = -.35 * step; }
    rain = Array.from({ length: Math.round(W / 11) }, () => ({ x: Math.random() * W, y: Math.random() * H, l: 9 + Math.random() * 15, v: 620 + Math.random() * 420, a: .05 + Math.random() * .13 }));
  }
  const camera = () => { const all = step * N; return all <= W ? -(W - all) / 2 : Math.max(0, Math.min(all - W, man.x - W / 2)); };
  const base = () => H * .815;

  function glow(x, y, r, c, a) { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); }

  // The person with the lantern: eight painted steps, and a ninth picture for standing still.
  function person(x, y, dir, walked, sp) { if (!who) return; const h = 186 * S, w = h * .75, f = sp > .25 ? Math.floor(walked / (h * .096)) % 8 : 8; g.save(); g.translate(x, y); g.scale(dir, 1); g.drawImage(who, f * 240, 0, 240, 320, -w * .48, -h * .888, w, h); g.restore(); }

  function draw(t) {
    const y0 = base(), cx = cam; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    if (dawn > 0) { const f = g.createLinearGradient(0, 0, 0, y0); f.addColorStop(0, 'rgba(70,38,92,0)'); f.addColorStop(.6, `rgba(208,84,82,${.46 * dawn})`); f.addColorStop(1, `rgba(255,180,92,${.62 * dawn})`); g.fillStyle = f; g.fillRect(0, 0, W, y0); }
    if (sky) { const w = Math.max(W * 1.04, 1500), h = w * sky.height / sky.width, off = ((cx * .3) % w + w) % w; for (let x = -off - w; x < W; x += w) g.drawImage(sky, x, y0 - h + 2, w + 1, h); }
    places.forEach((p, n) => {
      if (!p.im) return; const iw = 640 * S * FIT[p.d.dataset.id], ih = iw * 2 / 3, x = X(n) - cx - iw / 2, y = y0 - ih * GROUND; if (x > W || x + iw < 0) return;
      g.globalAlpha = 1; g.drawImage(p.off, x, y, iw, ih);
      if (p.on > 0) { g.save(); g.beginPath(); g.arc(X(n) - cx, y0 - 60 * S, Math.max(1, p.on * iw * .8), 0, 7); g.clip(); g.globalAlpha = Math.min(1, p.on * 1.5) * (.94 + .06 * Math.sin(t * 1.7 + n)); g.drawImage(p.im, x, y, iw, ih); g.restore(); }
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
    places.forEach((p, n) => { const x = X(n) - cx; if (!p.lit) { const b = calm ? .7 : .5 + .5 * Math.sin(t * 4 + n * 1.3); glow(x, y0 - 120 * S, 150 * S, '255,40,52', .07 + .15 * b); } else { glow(x, y0 - 90 * S, 210 * S, rgb(p.c), .12); } if (p.wake > 0) { g.strokeStyle = `rgba(255,205,120,${p.wake * .7})`; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y0 - 60 * S, (1 - p.wake) * 330 * S, 0, 7); g.stroke(); } });
    const f = g.createLinearGradient(0, y0, 0, H); f.addColorStop(0, 'rgba(120,140,190,.13)'); f.addColorStop(1, 'rgba(120,140,190,0)'); g.fillStyle = f; g.fillRect(0, y0, W, H - y0);
    const mx = man.x - cx, lx = mx + man.dir * 36 * S; glow(lx, y0 - 66 * S, 200 * S, '255,176,84', .34); glow(lx, y0 - 66 * S, 38 * S, '255,226,160', .4 + (calm ? 0 : .08 * Math.sin(t * 9)));
    g.save(); g.translate(lx, y0 + 14 * S); g.scale(1, .16); glow(0, 0, 150 * S, '255,182,92', .5); g.restore();
    g.globalCompositeOperation = 'source-over'; person(mx, y0 + 10 * S, man.dir, man.go, man.sp);
    g.globalCompositeOperation = 'lighter'; const wet = 1 - dawn;
    if (wet > .02) { g.strokeStyle = '#a9bfe6'; g.lineWidth = 1; for (const r of rain) { g.globalAlpha = r.a * wet; g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x - r.l * .16, r.y + r.l); g.stroke(); } g.globalAlpha = 1; }
    for (const b of bits) glow(b.x - cx, b.y, 5 * b.s, '255,205,120', b.a); g.globalCompositeOperation = 'source-over';
  }

  function arrive(n) {
    const p = places[n]; going = -1; if (!p.lit) { p.lit = true; p.wake = 1; doors[n].classList.add('ok'); if (calm) { p.on = 1; p.wake = 0; } else for (let i = 0; i < 34; i++) bits.push({ x: X(n) + (Math.random() - .5) * 150 * S, y: base() - Math.random() * 110 * S, v: 28 + Math.random() * 60, a: .9, s: .5 + Math.random() }); }
    tell(n, true);
  }
  function tell(n, done) {
    cards.forEach((c, k) => { c.classList.toggle('on', k === n); if (k === n) c.classList.toggle('done', done); }); doors.forEach((d, k) => d.setAttribute('aria-pressed', k === n));
    const more = places.filter(p => !p.lit).length; box.classList.toggle('quiet', !more);
    left.textContent = more ? `${more} ${more > 1 ? 'calls' : 'call'} waiting` : 'Quiet night. That was you.'; next.textContent = more ? 'Answer the next call' : 'Do the whole night again';
  }
  function visit(n) { going = n; man.to = X(n) - 74 * S; if (man.to < man.x) man.to = X(n) + 74 * S; if (places[n].lit) tell(n, true); else tell(n, false); if (calm) { man.x = man.to; arrive(n); dawn = places.every(p => p.lit) ? 1 : 0; cam = camera(); lay(); draw(0); } }
  function again() { places.forEach(p => { p.lit = false; p.on = 0; }); doors.forEach(d => d.classList.remove('ok')); cards.forEach(c => c.classList.remove('done')); }
  doors.forEach((d, n) => d.addEventListener('click', () => { touched = true; visit(n); }));
  next.addEventListener('click', () => { touched = true; let n = places.findIndex((p, k) => !p.lit && k !== going); if (n < 0) { if (going >= 0) return; again(); n = 0; } visit(n); });

  function tick(ms) {
    if (!seen) return; const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; const t = ms / 1000, d = man.to - man.x, want = Math.abs(d) > 2 ? 1 : 0;
    man.sp += (want - man.sp) * Math.min(1, dt * 9); if (want) { man.dir = Math.sign(d); const v = Math.min(Math.abs(d), (Math.abs(d) > step * 1.6 ? 560 : 300) * S * dt); man.x += man.dir * v; man.go += v; } else if (going >= 0) { man.dir = Math.sign(X(going) - man.x) || 1; arrive(going); }
    places.forEach(p => { p.on += ((p.lit ? 1 : 0) - p.on) * Math.min(1, dt * 2.6); p.wake = Math.max(0, p.wake - dt * .9); });
    dawn += ((places.every(p => p.lit) ? 1 : 0) - dawn) * Math.min(1, dt * .9); rain.forEach(r => { r.y += r.v * dt; r.x -= r.v * .16 * dt; if (r.y > H) { r.y = -r.l; r.x = Math.random() * W * 1.1; } });
    bits = bits.filter(b => (b.y -= b.v * dt, b.a -= dt * .5) > 0); const c = camera(); cam += (c - cam) * Math.min(1, dt * 4); lay(); draw(t); requestAnimationFrame(tick);
  }
  const lay = () => doors.forEach((d, n) => { d.style.transform = `translateX(${(X(n) - cam).toFixed(1)}px) translateX(-50%)`; });

  size(); cam = camera(); lay();
  Promise.all([load('/courses/art/sky.webp'), load('/courses/art/walker.webp'), ...doors.map(d => load(`/courses/art/place-${d.dataset.id}.webp`))]).then(([s, w, ...ims]) => {
    sky = s; who = w; ims.forEach((im, n) => { if (im) { places[n].off = twin(im); places[n].im = im; } }); set = true; box.classList.add('ready');
    if (calm) { man.x = man.to = X(0) - 62 * S; cam = camera(); lay(); draw(0); tell(0, false); return; }
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(tick); }).observe(box); requestAnimationFrame(tick);
    setTimeout(() => { if (!touched) visit(0); }, 900);
  });
  new ResizeObserver(() => { if (box.clientWidth === W && box.clientHeight === H) return; size(); cam = camera(); lay(); if (calm && set) draw(0); }).observe(box);
})();
