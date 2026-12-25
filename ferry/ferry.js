// Ferry's page: a live sea. Emails float, the boat fetches them, and an empty harbor brings the sunrise.
const $ = id => document.getElementById(id), calmed = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2;
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = c => `rgb(${c})`;
let still = calmed;
const A$ = FERRY_ART;

// ---- The harbor
{
  const sea = $('sea'), cv = sea.querySelector('canvas'), g = cv.getContext('2d'), water = $('water'), tell = $('tell'), zero = $('zero');
  const MAIL = [['Sam', 'Is Friday still on?', '#0D6B82', 'Got Sam. Friday is on.', 'glasses', 'air'], ['The library', 'Your book is ready', '#7B5CC4', 'One library book, safe and dry.', 'book', 'kraft'], ['A shop I used once', '40% OFF EVERYTHING', '#D9822B', "Forty percent off. I'm still not going.", 'tag', 'promo'],
    ['Harb0r Bank', 'Your account is locked', '#C23B3B', 'Hm. That one smells fishy. More about it further down.', 'fishy', 'crooked'], ['Mom', 'Did you eat?', '#2E8B57', 'Yes, Mom.', 'soup', 'home']];
  const WIDE = [[.13, .22], [.33, .38], [.54, .16], [.72, .36], [.9, .17]], SLIM = [[.27, .07], [.73, .13], [.29, .29], [.72, .35], [.27, .46]];
  let W = 1, H = 1, top = 1, t = 0, dawn = 0, col = [], drops = [], stars = [], left = MAIL.length, seen = true;
  let big = 1, shoreW = 400, lightX = 0; const art = {};
  // Each drawing is an SVG, painted once at the size it is used and then stamped into the scene.
  const sprite = (body, [x, y, w, h], k) => {
    const c = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 2) * k, im = new Image(); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d);
    im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); if (still) paint(); };
    im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="${x} ${y} ${w} ${h}">${body}</svg>`); return () => g.drawImage(c, x, y, w, h);
  };
  const put = (id, x, y, k = 1, a = 1, turn = 0) => { if (a < .01) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(turn); g.scale(k, k); art[id](); g.restore(); };
  const boat = { x: .5, v: 0, lean: 0, queue: [] };
  const mails = MAIL.map(([a, b, c, say, pic, kind], i) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'mail ' + kind; el.style.setProperty('--c', c); el.innerHTML = `${A$.mark}${A$.stamp(pic, c)}<b>${a}</b><span>${b}</span><i class="wet"></i>`;
    el.onclick = () => { if (el.dataset.go) return; el.dataset.go = 1; el.setAttribute('aria-disabled', 'true'); if (still) take(m); else boat.queue.push(m); };
    water.insertBefore(el, zero); const m = { el, i, say, x: 0, y: 0 }; return m;
  });
  const swell = (x, k) => Math.sin(x * .006 + t * .9 + k * 1.7) * (5 + k * 2) + Math.sin(x * .013 - t * 1.3 + k) * (3 + k) ;
  const ripple = x => { const c = col[Math.max(0, Math.min(col.length - 1, Math.round(x / 8)))]; return c ? c.y : 0; };
  const deep = () => top + (H - top) * .7, boatY = x => deep() + swell(x, 3) * .8 + ripple(x);
  const splash = (x, y, n) => { if (still) return; for (let i = 0; i < n; i++) drops.push({ x, y, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 260, r: 1.5 + Math.random() * 3 }); const c = col[Math.round(x / 8)]; if (c) c.v += 320; };

  function size() {
    const r = sea.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    top = water.offsetTop + 20; col = Array.from({ length: Math.ceil(W / 8) + 1 }, () => ({ y: 0, v: 0 }));
    stars = Array.from({ length: 130 }, (_, i) => [(i * .618034 % 1) * W, (i * i * 7.3) % (top * .93), .45 + (i % 5) * .24 + (i % 17 ? 0 : .5), i]);
    big = W > 860 ? 1.2 : 1; shoreW = Math.min(W * .62, 560); { const l = sea.querySelector('.lead').getBoundingClientRect(); lightX = W > 860 && l.right - r.left > W - 125 ? l.left - r.left - 46 : W - (W > 860 ? 66 : 38); }
    const S = (id, body, box, k) => art[id] ??= sprite(body, box, k);
    S('mast', A$.defs + A$.mast, [-76, -122, 152, 140], big); S('sail', A$.defs + A$.sail, [-52, -40, 104, 76], big); S('cargo', A$.cargo, [-52, -44, 104, 34], big); S('hull', A$.defs + A$.hull, [-78, -44, 156, 66], big); S('buoy', A$.buoy, [-24, -62, 48, 76], 1.1);
    for (const n of [0, 1]) { S('shore' + n, A$.shore(n), [0, -36, 420, 40], 1.4); S('light' + n, A$.light(n), [-50, -82, 104, 88], 1); }
    paint();
  }
  function take(m) {
    const bx = boat.x * W, by = boatY(bx) - 58, r = m.el.offsetWidth / 2;
    const end = () => {
      m.el.hidden = true; left--; tell.textContent = left ? `${m.say} ${left} to go.` : 'Inbox Zero. Look at that sunrise.'; splash(bx, by + 50, 14);
      if (!left) { zero.classList.add('up'); $('refill').hidden = false; $('refill').focus({ preventScroll: true }); if (still) { dawn = 1; paint(); } }
      else if (document.activeElement === document.body) mails.find(x => !x.el.hidden && !x.el.dataset.go)?.el.focus({ preventScroll: true });
    };
    if (still) return end();
    m.fly = true; const o = water.offsetTop, from = m.el.style.transform;
    m.el.animate([{ transform: from }, { transform: `translate(${(m.x + bx) / 2 - r}px,${Math.min(m.y, by - o) - 110}px) rotate(-16deg) scale(.7)`, offset: .5 }, { transform: `translate(${bx - r}px,${by - o}px) rotate(6deg) scale(.12)` }], { duration: 620, easing: 'cubic-bezier(.35,0,.4,1)' }).onfinish = end;
  }
  $('refill').onclick = () => { left = MAIL.length; mails.forEach(m => { m.el.hidden = false; m.fly = false; delete m.el.dataset.go; m.el.removeAttribute('aria-disabled'); }); boat.queue = []; zero.classList.remove('up'); $('refill').hidden = true; if (still) { dawn = 0; paint(); } tell.textContent = "And they're back. That's email for you."; mails[0].el.focus({ preventScroll: true }); };
  const calmBtn = $('calm'); calmBtn.onclick = () => { still = !still; document.body.classList.toggle('stop', still); calmBtn.setAttribute('aria-pressed', still); calmBtn.textContent = still ? 'Bring the waves back' : 'Calm the sea'; if (still) boat.queue.splice(0).forEach(take); };
  if (calmed) calmBtn.hidden = true;
  sea.addEventListener('pointermove', e => { const r = sea.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < top || still) return; const c = col[Math.round(x / 8)]; if (c) c.v += Math.max(-160, Math.min(160, e.movementX * 5 + e.movementY * 8)); if (!boat.queue.length && left) boat.want = x / W; });

  function step(dt) {
    t += dt; dawn += ((left ? (MAIL.length - left) / MAIL.length * .45 : 1) - dawn) * dt * 1.6;
    for (let n = 0; n < 2; n++) { for (let i = 0; i < col.length; i++) { const c = col[i], a = col[i - 1] || c, b = col[i + 1] || c; c.v += ((a.y + b.y - 2 * c.y) * 260 - c.y * 14 - c.v * 1.7) * dt / 2; } for (const c of col) c.y = Math.max(-46, Math.min(46, c.y + c.v * dt / 2)); }
    const job = boat.queue[0], goal = job ? job.x / W : boat.want ?? .5, k = job ? 34 : 5;
    boat.v += ((Math.max(.07, Math.min(.93, goal)) - boat.x) * k - boat.v * (job ? 7 : 3.4)) * dt; boat.x += boat.v * dt;
    if (job && Math.abs(job.x / W - boat.x) < .07 + (job.x / W > .92 || job.x / W < .08 ? .06 : 0)) { boat.queue.shift(); take(job); }
    const x = boat.x * W, tilt = Math.atan2(boatY(x + 26) - boatY(x - 26), 52); boat.lean += (tilt - boat.v * .5 - boat.lean) * dt * 7;
    const wake = col[Math.round((x - Math.sign(boat.v) * 50) / 8)]; if (wake && Math.abs(boat.v) > .12) wake.v += Math.abs(boat.v) * 34;
    drops = drops.filter(d => { d.vy += 640 * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.y < H; });
  }
  // An envelope, if you know where to look. Only the wide sky has room for it.
  const FIGURE = [[0, 0], [96, -10], [104, 50], [8, 60], [0, 0], [54, 34], [96, -10]];
  function sky(k) {
    const s = g.createLinearGradient(0, 0, 0, top + 30);
    s.addColorStop(0, rgb(mix([9, 12, 36], [11, 49, 74], k))); s.addColorStop(.62, rgb(mix([14, 26, 62], [20, 84, 104], k))); s.addColorStop(.86, rgb(mix([19, 42, 80], [150, 92, 96], k))); s.addColorStop(1, rgb(mix([24, 58, 96], [255, 150, 104], k)));
    g.fillStyle = s; g.fillRect(0, 0, W, top + 40);
    for (const [x, y, r, i] of stars) { g.globalAlpha = (1 - k) * (.35 + .35 * Math.sin(t * 1.4 + i)); g.fillStyle = i % 7 ? '#fff' : i % 2 ? '#FFD9B8' : '#BFE3FF'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    if (W > 1100) { const fx = W * .8, fy = 74; g.strokeStyle = '#BFE3FF'; g.lineWidth = .7; g.globalAlpha = (1 - k) * .28; g.beginPath(); FIGURE.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](fx + x, fy + y)); g.stroke(); g.globalAlpha = (1 - k) * .9; g.fillStyle = '#EAF4FF'; for (const [x, y] of FIGURE) { g.beginPath(); g.arc(fx + x, fy + y, 1.5, 0, TAU); g.fill(); } }
    g.globalAlpha = 1;
  }
  function sunrise(k, sx, sy, R) {
    if (k <= .03) return;
    g.strokeStyle = '#FFD9A0'; g.lineCap = 'round'; for (let i = 2; i < 15; i++) { const a = Math.PI + (i + .5) / 17 * Math.PI, r0 = R + 12 + (i % 2) * 5, r1 = r0 + (i % 2 ? 12 : 24) * k; g.globalAlpha = Math.max(0, k - .45) * .9; g.lineWidth = i % 2 ? 1.5 : 2.4; g.beginPath(); g.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0); g.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1); g.stroke(); } g.globalAlpha = 1;
    const c = g.createLinearGradient(0, sy - R, 0, sy + R); c.addColorStop(0, rgb(mix([60, 70, 110], [255, 232, 176], k))); c.addColorStop(.6, rgb(mix([60, 70, 110], [255, 190, 120], k))); c.addColorStop(1, rgb(mix([60, 70, 110], [255, 140, 96], k)));
    g.fillStyle = c; g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fill();
    g.fillStyle = rgb(mix([60, 70, 110], [240, 134, 100], k)); g.globalAlpha = .55; for (let i = 0; i < 4; i++) { const y = sy + R * (-.12 + i * .2), w = Math.sqrt(Math.max(0, R * R - (y - sy) ** 2)); g.beginPath(); g.roundRect(sx - w + (i % 2) * w * .5, y, w * (1.1 + (i % 3) * .2), 2 + i, 3); g.fill(); } g.globalAlpha = 1;
  }
  // Flat-bottomed evening clouds, low over the water.
  function cloud(x, y, s, c, a) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(x - 60 * s, y); g.quadraticCurveTo(x - 54 * s, y - 9 * s, x - 38 * s, y - 7 * s); g.quadraticCurveTo(x - 28 * s, y - 22 * s, x - 6 * s, y - 14 * s); g.quadraticCurveTo(x + 10 * s, y - 26 * s, x + 26 * s, y - 10 * s); g.quadraticCurveTo(x + 48 * s, y - 13 * s, x + 64 * s, y); g.closePath(); g.fill(); g.globalAlpha = 1; }
  function gulls(k) { if (k < .5) return; g.strokeStyle = '#FFF3E2'; g.lineWidth = 1.8; g.lineCap = 'round'; g.globalAlpha = (k - .5) * 2; for (let i = 0; i < 4; i++) { const x = W * (.74 + i * .035) + Math.sin(t * .3 + i) * 16, y = top + 40 + (i % 3) * 15 + Math.sin(t * .5 + i * 2) * 5, f = 3 + Math.sin(t * 5 + i * 1.7) * 3, s = 1 - i * .12; g.beginPath(); g.moveTo(x - 11 * s, y - f); g.quadraticCurveTo(x - 5 * s, y - 5 - f * .4, x, y); g.quadraticCurveTo(x + 5 * s, y - 5 - f * .4, x + 11 * s, y - f); g.stroke(); } g.globalAlpha = 1; }

  // One sheet of water: lit at the crest, dark below, with a foam lip on the high spots and small chop all over it.
  function sheet(n, k) {
    const q = n / 4, y0 = top + 6 + (H - top) * (n === 4 ? .75 : q * .66), far = [[16, 52, 84], [24, 110, 126]], near = [[6, 26, 48], [9, 66, 84]], base = mix(mix(far[0], far[1], k), mix(near[0], near[1], k), q), lit = mix(base, k > .5 ? [150, 170, 160] : [92, 158, 190], .2 + q * .06);
    const at = x => y0 + swell(x, n) * (.45 + q * .5) + ripple(x) * q, pour = g.createLinearGradient(0, y0 - 16, 0, y0 + 90); pour.addColorStop(0, rgb(lit)); pour.addColorStop(.35, rgb(base)); pour.addColorStop(1, rgb(mix(base, [3, 12, 26], .28)));
    g.fillStyle = pour; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, at(x)); g.lineTo(W, H); g.fill();
    g.strokeStyle = rgb(mix(lit, [200, 236, 240], .35)); g.lineWidth = .8 + q * .6; g.globalAlpha = .55; g.beginPath(); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, at(x)); g.stroke();
    // Foam gathers where the water stands tallest.
    g.fillStyle = k > .5 ? '#FFF1E0' : '#CFE9EF'; const peak = (5 + n * 2) + 3 + n;
    for (let x = (n * 5) % 9; x < W; x += 9) { const up = -swell(x, n) / peak - .5; if (up <= 0) continue; const w = up * (5 + q * 9) * (.6 + .4 * Math.sin(x * 1.7 + n)); g.globalAlpha = .2 + up * .7; const u = Math.abs(Math.sin(x * 12.9898 + n * 4.1) * 43.7) % 1, fx = x + u * 9, fy = at(fx); g.beginPath(); g.ellipse(fx, fy + 1 + u * 2, w * (.5 + u), .7 + up * (.6 + q * 2.2) * (.5 + u), 0, 0, TAU); g.fill(); if (u > .45 && n) { g.globalAlpha *= .7; g.beginPath(); g.ellipse(fx + 5 - u * 14, fy + 5 + u * 13 * q, (.8 + u * 3) * (.4 + q), .5 + u * q * 1.1, 0, 0, TAU); g.fill(); } }
    // Chop.
    g.strokeStyle = rgb(mix(base, [170, 220, 230], .5)); g.lineCap = 'round'; const deepest = n === 4 ? H - y0 : (H - top) * .16;
    for (let i = 0; i < W / (26 - n * 2); i++) { const h = (Math.sin(i * 91.7 + n * 13.1) * 4375) % 1, v = Math.abs((Math.sin(i * 47.3 + n * 7.7) * 9311) % 1), x = ((i * (26 - n * 2) + h * 40 + t * (3 + n * 3)) % (W + 60)) - 30, y = at(x) + 9 + v * deepest, w = (4 + Math.abs(h) * 9) * (.5 + q * .8), b = .5 + .5 * Math.sin(t * .9 + i * 2.3); g.globalAlpha = (.1 + b * .22) * (1 - v * .5); g.lineWidth = .7 + q * .7; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .4, y - 2.5 - q * 2, x, y); g.quadraticCurveTo(x + w * .4, y + 1.6 + q, x + w, y - .5); g.stroke(); }
    g.globalAlpha = 1; return y0;
  }
  // Every so often a fish checks what all the fuss is about.
  function fish() { const p = (t % 15) / 1.3 - 4; if (p < 0 || p > 1) return; const x = W * (.24 + Math.floor(t / 15) % 3 * .24) + p * 74, y = top + (H - top) * .36 - Math.sin(p * Math.PI) * 48; if (p < .06 || p > .95) splash(x, y, 2); g.save(); g.translate(x, y); g.rotate(-1 + p * 2); g.fillStyle = '#9FC4CE'; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -7, 11, 0); g.quadraticCurveTo(0, 6, -9, 0); g.lineTo(-15, -5); g.lineTo(-13, 0); g.lineTo(-15, 5); g.fill(); g.fillStyle = '#F07A4C'; g.beginPath(); g.moveTo(-2, -3.4); g.lineTo(3, -7); g.lineTo(5, -2.6); g.fill(); g.fillStyle = '#0b1430'; g.beginPath(); g.arc(7, -.8, 1, 0, TAU); g.fill(); g.restore(); }
  function paint() {
    const k = dawn, wide = W > 860; sky(k);
    const sx = W * (wide ? .46 : .5), R = Math.min(78, W * .13), sy = top + 78 - k * 78; sunrise(k, sx, sy, R);
    const mist = rgb(mix([34, 60, 100], [255, 190, 150], k)); cloud(W * .72 + t * 1.5 % 40, top - 12, .8, mist, .5); cloud(W * .4, top - 5, .55, mist, .4 * (1 - k * .4)); cloud(W * .9, top - 34, .5, mist, .28);
    const ss = shoreW / 420; put('shore1', -14, top + 7, ss, 1 - k); put('shore0', -14, top + 7, ss, k);
    const lx = lightX, ls = wide ? 1 : .62; put('light1', lx, top + 8, ls, 1 - k); put('light0', lx, top + 8, ls, k);
    if (k < .6) { g.globalAlpha = (.5 + .5 * Math.sin(t * 1.6)) * (1 - k); g.fillStyle = '#FFF6D8'; g.fillRect(lx - 4.5 * ls, top + 8 - 69 * ls, 9 * ls, 11 * ls); g.globalAlpha = 1; }
    for (let n = 0; n < 5; n++) {
      const y0 = sheet(n, k);
      if (n < 3) { g.fillStyle = rgb(mix([120, 150, 190], [255, 200, 150], k)); for (let i = 0; i < 6; i++) { const w = (R * 1.5) * (1 - n * .22) * (.4 + .6 * Math.abs(Math.sin(t * .8 + i * 2 + n))) * (1 - i * .06), h = 1.4 + n * .5, x = sx + Math.sin(t + i + n) * 9; g.globalAlpha = .035 + k * .46; g.beginPath(); g.ellipse(x, y0 + 12 + i * 9, w / 2, h, 0, 0, TAU); g.ellipse(x + w * .62, y0 + 14 + i * 9, w * .09, h * .8, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      if (n === 1 && wide) { const bx = W * .625, by = y0 + swell(bx, 1) * .6 + 8; put('buoy', bx, by, .82, 1, Math.sin(t * 1.1) * .09); collar(bx, by + 5, 24, k, 1); }
      if (n === 1 && !still) fish();
      if (n === 3) ship(k);
    }
    gulls(k); g.fillStyle = '#d9f3f5'; for (const d of drops) { g.beginPath(); g.ellipse(d.x, d.y, d.r * .8, d.r * (1 + Math.min(1, Math.abs(d.vy) / 400)), Math.atan2(d.vy, d.vx) - Math.PI / 2, 0, TAU); g.fill(); }
    const spots = W > 860 ? WIDE : SLIM, h = H - water.offsetTop, o = water.offsetTop;
    for (const m of mails) { if (m.fly || m.el.hidden) continue; const w = m.el.offsetWidth, [fx, fy] = spots[m.i]; m.x = Math.max(w / 2 + 12, Math.min(W - w / 2 - 12, fx * W)); const y = o + fy * h + swell(m.x, 1.5) * 1.3 + ripple(m.x) * .7; m.y = y - o; m.el.style.transform = `translate(${m.x - w / 2}px,${m.y}px) rotate(${(swell(m.x + 40, 1.5) - swell(m.x - 40, 1.5)) * .32}deg)`; }
    if (!left) zero.style.transform = `translateY(${swell(W / 2, 2) * 1.2}px) rotate(${Math.sin(t) * 3}deg)`;
  }
  // The water closes over whatever floats in it, with a ruffle of foam along the line.
  function collar(x, y, r, k, n) {
    const q = n / 4, c = mix(mix([16, 52, 84], [24, 110, 126], k), mix([6, 26, 48], [9, 66, 84], k), q); g.fillStyle = rgb(c); g.globalAlpha = .84; g.beginPath(); g.moveTo(x - r * 1.15, y); for (let i = 0; i <= 12; i++) { const u = -1 + i / 6; g.lineTo(x + u * r * 1.12, y + Math.sin(i * 1.3 + t * 2) * r * .02); } g.quadraticCurveTo(x, y + r * .56, x - r * 1.15, y); g.fill();
    g.fillStyle = k > .5 ? '#FFF1E0' : '#DDF3F6'; for (let i = 0; i < 13; i++) { const u = -1 + i / 6; g.globalAlpha = .45 + .35 * Math.sin(i * 2.1 + t * 1.8); g.beginPath(); g.ellipse(x + u * r * 1.05, y + Math.sin(i * 1.3 + t * 2) * r * .025, r * (.05 + .05 * Math.abs(Math.sin(i * 3.1))), r * .022 + .6, 0, 0, TAU); g.fill(); }
    g.lineWidth = 1.1; g.strokeStyle = g.fillStyle; g.globalAlpha = .3; for (let i = 1; i < 3; i++) { g.beginPath(); g.ellipse(x, y + r * .1 * i, r * (.9 - i * .16), r * .05, 0, .3, Math.PI - .3); g.stroke(); } g.globalAlpha = 1;
  }
  function ship(k) {
    const x = boat.x * W, y = boatY(x) + 4, s = big, way = boat.v < -.03 ? -1 : 1, go = Math.min(1, Math.abs(boat.v) * 2.2);
    if (go > .08) { g.strokeStyle = '#DDF3F6'; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.globalAlpha = go * (.5 - i * .1); g.lineWidth = 3 - i * .5; const x0 = x - way * (66 + i * 6) * s, l = (40 + i * 46) * go; g.beginPath(); g.moveTo(x0, boatY(x0) + 15 + i * 4); g.quadraticCurveTo(x0 - way * l * .5, boatY(x0 - way * l * .5) + 13 + i * 6, x0 - way * l, boatY(x0 - way * l) + 20 + i * 6); g.stroke(); } g.globalAlpha = 1; }
    g.save(); g.translate(x, y); g.rotate(boat.lean); g.scale(s * way, s); art.mast();
    const f = i => Math.sin(t * 5 - i * .9) * i * .5; g.fillStyle = '#2F9FB0'; g.beginPath(); g.moveTo(1.5, -114); for (let i = 1; i <= 6; i++) g.lineTo(1.5 + i * 5, -114 + f(i)); g.lineTo(26, -110 + f(5)); g.lineTo(31, -106.5 + f(6)); for (let i = 5; i >= 0; i--) g.lineTo(1.5 + i * 5, -106 + f(i) - (5 - i) * .1); g.fill(); g.strokeStyle = '#BDEBF0'; g.lineWidth = .8; g.beginPath(); for (let i = 0; i <= 5; i++) g.lineTo(1.5 + i * 5, -110.5 + f(i)); g.stroke();
    g.save(); g.translate(0, -67); g.transform(1 + Math.sin(t * 1.9) * .012, Math.sin(t * 1.5) * .02, Math.sin(t * 1.2) * .03, 1, 0, 0); art.sail(); g.restore(); art.cargo();
    MAIL.forEach((m, i) => { if (i >= MAIL.length - left) return; g.save(); g.translate(-22 + i * 11, -25 - (i % 2) * 6); g.rotate([-.18, .1, -.06, .2, -.12][i]); g.fillStyle = i % 2 ? '#FBF8F2' : '#F1E4CC'; g.fillRect(-10, -8, 20, 15); g.strokeStyle = '#A9926C'; g.lineWidth = .8; g.strokeRect(-10, -8, 20, 15); g.beginPath(); g.moveTo(-10, -8); g.lineTo(0, 0); g.lineTo(10, -8); g.stroke(); g.fillStyle = m[2]; g.beginPath(); g.arc(0, 0, 2, 0, TAU); g.fill(); g.restore(); });
    art.hull(); g.save(); g.translate(-32, -2); g.scale(way, 1); g.rotate(way * .05); g.fillStyle = '#FFF3DF'; g.font = '9.5px Redaction,Georgia,serif'; g.textAlign = 'center'; g.fillText('Ferry', 0, 2); g.restore(); g.restore();
    collar(x, y + 10 * s, 68 * s, k, 3);
  }
  let last = 0; const loop = n => { const dt = Math.min(.033, (n - last) / 1000); last = n; if (seen && !still) { step(dt); paint(); } requestAnimationFrame(loop); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(sea); new ResizeObserver(size).observe(sea); size(); document.fonts?.ready.then(size); requestAnimationFrame(loop);
}

// ---- A small boat sails along the menu as you read.
{
  const bar = document.querySelector('.bar'), v = document.createElement('div'); v.className = 'voyage'; v.setAttribute('aria-hidden', 'true');
  v.innerHTML = '<svg preserveAspectRatio="none" viewBox="0 0 1200 18"><g fill="none" vector-effect="non-scaling-stroke"><path stroke="#2b8fa3" stroke-width="2" vector-effect="non-scaling-stroke"/><path stroke="#9ADCE6" stroke-width="1" stroke-dasharray="7 38 3 60" vector-effect="non-scaling-stroke" transform="translate(0 2.6)" opacity=".7"/></g></svg><svg class="pier" viewBox="0 0 34 18"><path d="M34 6H4M8 6v12M18 6v12M28 6v12" stroke="#8a5a3c" stroke-width="2.4"/><path d="M34 5H3" stroke="#C98B58"/><path d="M6 5V1.5" stroke="#EBDDB5" stroke-width="1.6"/></svg><svg class="hull" viewBox="-76 -122 156 146">' + A$.boat.replaceAll('fHull', 'mHull').replaceAll('fWood', 'mWood').replaceAll('fSail', 'mSail') + '</svg>'; bar.append(v);
  const wave = x => 9 + Math.sin(x * .045) * 3; v.querySelectorAll('g[vector-effect] path').forEach(p => p.setAttribute('d', 'M' + Array.from({ length: 241 }, (_, i) => `${i * 5} ${wave(i * 5).toFixed(1)}`).join('L'))); const hull = v.querySelector('.hull');
  const go = () => { const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), x = p * (innerWidth - 40); hull.style.transform = `translate(${x}px,${wave(p * 1200) - 9}px) rotate(${calmed ? 0 : Math.cos(p * 54) * 7}deg)`; }; addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go();
}

// ---- One list, many accounts
{
  const A = { band: ['The band', '#FF8A5B'], books: ['The books', '#B99CFF'], show: ['The show', '#5FC9D6'] }, tabs = $('tabs'), rows = $('rows');
  const R = [['band', 'Nora', 'The bridge is too long. I love the bridge.', 'bridge'], ['books', 'Your editor', 'Chapter 9, and I mean this kindly', 'pencil'], ['show', "Next week's guest", 'Do I need a real microphone?', 'mic'], ['band', 'A fan in Ohio', 'Which song is the one about the bread?', 'bread'], ['books', 'The printer', 'Your proof copy is on a truck', 'truck'], ['show', 'The dog', 'woof (sent by accident)', 'paw']];
  const els = R.map(([a, b, c, pic]) => { const l = document.createElement('li'); l.style.setProperty('--c', A[a][1]); l.innerHTML = `<b>${b}</b><span>${c}</span>${A$.stamp(pic, { band: '#C25632', books: '#7B5CC4', show: '#1F7F90' }[a])}`; rows.append(l); return l; });
  const show = k => { let n = 0; R.forEach(([a], i) => { const on = k === 'all' || a === k; els[i].style.opacity = on ? 1 : 0; els[i].style.visibility = on ? '' : 'hidden'; els[i].style.transform = on ? `translateY(${n++ * 62}px)` : `translate(${i % 2 ? 60 : -60}px,${i * 62}px) scale(.92)`; }); tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
  tabs.innerHTML = [['all', ['All of it', '#FBF8F2']], ...Object.entries(A)].map(([k, [n, c]]) => `<button type="button" data-k="${k}">${k === 'all' ? '' : `<i style="--c:${c}"></i>`}${n}</button>`).join(''); tabs.onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }; show('all');
}

// ---- The waterline: below it, the email tells the truth.
{
  const dive = $('dive'), under = dive.querySelector('.under'), foam = dive.querySelectorAll('.foam path'), range = $('level'); let lv = 12, want = 12, t = 0, seen = false, met = false, mine = false;
  const cut = () => { const y = 100 - lv, a = still ? 0 : 1.3, edge = Array.from({ length: 25 }, (_, i) => [i / 24 * 100, Math.max(0, Math.min(100, y + (lv > 1 && lv < 99 ? Math.sin(i * .62 + t * 2.2) * a : 0)))]); under.style.clipPath = `polygon(${edge.map(([x, h]) => `${x}% ${h}%`)},100% 100%,0 100%)`; foam.forEach((p, n) => p.setAttribute('d', 'M' + edge.map(([x, h]) => `${x} ${(h + n * 1.1).toFixed(2)}`).join('L'))); };
  range.oninput = () => { mine = true; want = +range.value; if (still) { lv = want; cut(); } };
  const drag = e => { const r = dive.getBoundingClientRect(); mine = true; want = Math.max(0, Math.min(100, 100 - (e.clientY - r.top) / r.height * 100)); range.value = want; if (still) { lv = want; cut(); } };
  dive.onpointerdown = e => { dive.setPointerCapture(e.pointerId); drag(e); }; dive.onpointermove = e => { if (dive.hasPointerCapture(e.pointerId)) drag(e); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (e[0].intersectionRatio > .6 && !met) { met = true; if (!mine) { want = 56; range.value = 56; if (still) { lv = 56; cut(); } } } }, { threshold: [0, .65] }).observe(dive);
  cut(); (function loop() { if (seen && !still) { t += 1 / 60; lv += (want - lv) * .09; cut(); } requestAnimationFrame(loop); })();
}

// ---- Send on a rope: eight seconds to change your mind.
{
  const env = $('env'), line = $('line'), btn = $('send'), say = $('ropesay'), secs = $('secs'), HOLD = 8; let s = 'home', x = 150, t = 0, gone = 0, seen = false, last = 0;
  const w = (x, k) => 178 + Math.sin(x * .021 + t * (1.4 + k)) * 7 + Math.sin(x * .05 - t) * 3, body = (k, d) => 'M-9 309' + Array.from({ length: 43 }, (_, i) => `L${i * 16 - 16} ${(w(i * 16 - 16, k) + d).toFixed(1)}`).join('') + 'L660 309Z';
  const draw = () => { const y = w(x, .3) + 8, sag = Math.max(0, 46 - (x - 150) * .1); $('wave2').setAttribute('d', body(.6, 2)); $('wave1').setAttribute('d', body(.3, 16)); env.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.sin(t * 1.7) * 5}) scale(${1 - Math.max(0, x - 420) / 900})`); line.setAttribute('d', s === 'gone' ? 'M82 168q10 60 26 90' : `M82 168Q${(x + 60) / 2} ${182 + sag} ${x - 34} ${y - 16}`); };
  const set = (n, text, label) => { s = n; say.textContent = text; btn.textContent = label; };
  btn.onclick = () => { if (s === 'home') { gone = 0; set('out', "It's on its way. Wait. Harbor has an R in it.", 'Undo!'); } else if (s === 'out') { secs.textContent = ''; set('back', 'Got it. Nobody saw a thing.', 'Send'); if (still) { x = 150; s = 'home'; draw(); } } else if (s === 'gone') { x = 150; set('home', '“Hi Sam, Friday works. See you at the habor.”', 'Send'); draw(); } };
  const tick = dt => {
    if (s === 'out') { gone += dt; if (!still) x = 150 + 380 * Math.min(1, gone / HOLD); secs.textContent = Math.max(1, Math.ceil(HOLD - gone)); if (gone >= HOLD) { secs.textContent = ''; x = 720; set('gone', 'Gone. Enjoy the habor, Sam.', 'Try again'); } }
    if (s === 'back') { x += (148 - x) * Math.min(1, dt * 7); if (x < 151) s = 'home'; }
  };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe($('rope')); draw();
  requestAnimationFrame(function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (seen || s === 'out') { tick(dt); if (!still) t += dt; draw(); } requestAnimationFrame(loop); });
}
$('sink').onclick = e => { const on = $('route').classList.toggle('sunk'); e.target.textContent = on ? 'Fine, fish it out' : 'Sink the middleman'; };

// ---- Otis
{
  const M = [['Hello', 'welcome', '“Welcome aboard. Mind the wet floor.”', 302, 480], ['Inbox Zero', 'zero', '“Nothing left. I checked under the seats.”', 480, 385], ['No internet', 'offline', '“We’re offline. Keep writing, I’ll send it when we’re back.”', 354, 480], ['Nothing found', 'search', '“I looked everywhere. Twice. I even got wet.”', 320, 480], ['Something broke', 'trouble', '“That wasn’t me. Okay, it might have been me.”', 315, 480]];
  const o = $('otter'), box = $('moods'); box.innerHTML = M.map((m, i) => `<button class="btn" type="button" aria-pressed="${!i}" data-i="${i}">${m[0]}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = M[b.dataset.i]; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); o.src = o.src.replace(/otter-\w+/, 'otter-' + m[1]); o.width = m[3]; o.height = m[4]; $('says').textContent = m[2]; o.classList.remove('hop'); void o.offsetWidth; if (!calmed) o.classList.add('hop'); };
}

// ---- Snooze: the days go by, the tide brings the email back.
{
  const box = $('tide'), sky = $('tsky'), sun = $('tsun'), moon = $('tmoon'), env = $('tenv'), say = $('tsay'); $('tlight').innerHTML = A$.light(1); $('tshore').innerHTML = A$.shore(1); $('tbuoy').innerHTML = A$.buoy; let day = 0, goal = 0, t = 0, seen = false, last = 0, days = 0;
  const NAMES = { 1: "Good morning. The tax office is back, and I've had coffee.", 3: "Monday. It's back. It didn't get any better out there.", 7: 'A whole week of peace. Welcome back, tax office.' };
  const w = (x, k) => 190 + Math.sin(x * .02 + t * (1.2 + k)) * 7 + Math.sin(x * .047 - t) * 3, body = (k, d) => 'M-9 309' + Array.from({ length: 43 }, (_, i) => `L${i * 16 - 16} ${(w(i * 16 - 16, k) + d).toFixed(1)}`).join('') + 'L660 309Z';
  const draw = () => {
    const a = (day * TAU) - Math.PI / 2 - .3, light = Math.max(0, Math.min(1, Math.sin(a) * 1.4 + .35)), out = days ? Math.sin(Math.min(1, day / days) * Math.PI) : 0, x = 170 + out * 420;
    const mx = 320 + Math.cos(a) * 250; sun.setAttribute('transform', `translate(${320 - Math.cos(a) * 250} ${210 - Math.sin(a) * 160}) rotate(${day * 40})`); moon.setAttribute('transform', `translate(${mx} ${210 + Math.sin(a) * 160})`); $('tstars').style.opacity = 1 - light; $('tglint').style.opacity = Math.max(0, .8 - light * 1.4); $('tglint').setAttribute('transform', `translate(${mx} 0)`);
    sky.setAttribute('fill', rgb(mix([10, 18, 46], [40, 122, 146], light))); $('twave2').setAttribute('d', body(.6, 0)); $('twave1').setAttribute('d', body(.3, 16)); $('tbuoy').setAttribute('transform', `translate(96 ${w(96, .6) + 2}) rotate(${Math.sin(t * 1.2) * 6}) scale(1.1)`);
    env.setAttribute('transform', `translate(${x} ${w(x, .3) + 8}) rotate(${Math.sin(t * 1.6) * 6}) scale(${1 - out * .72})`);
  };
  $('tides').onclick = e => { const n = +e.target.dataset?.n; if (!n) return; day = 0; days = n; goal = n + .32; say.textContent = 'Off you go.'; if (still) { day = goal; say.textContent = NAMES[n]; draw(); } };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box); draw();
  requestAnimationFrame(function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (seen && !still) { t += dt; if (day < goal) { day = Math.min(goal, day + dt * (days / 4.2 + .08)); if (day >= goal) say.textContent = NAMES[days]; } draw(); } requestAnimationFrame(loop); });
}

// ---- The worst week: 200 emails, seven kinds of trouble, none lost
{
  const D = ['Mac asleep', 'No internet', 'Helper crashed', 'Clock changed', 'Mac off', 'Two Macs at once', 'Changed on the phone'], week = $('week'), cv = $('mail200'), g = cv.getContext('2d'), say = $('weeksay'), btn = $('badweek'); 
  const P = ['<rect x="7" y="7" width="22" height="15" rx="2"/><path d="M3 25h30l-2 3H5zM13 15h3M20 15h3"/><path class="hot" d="M26 3h5l-5 5h5M33 0h3l-3 3h3"/>', '<path d="M4 14q14-12 28 0M9 19q9-8 18 0M14 24q4-3 8 0"/><circle class="dot" cx="18" cy="28" r="2"/><path class="hot" d="M7 5l22 23"/>', '<path d="M18 5v3M9 8h18v16H9zM5 13v6M31 13v6M12 28h12M14 24v4M22 24v4"/><path class="hot" d="M12 13l4 4M16 13l-4 4M20 13l4 4M24 13l-4 4M14 21h8"/>', '<circle cx="18" cy="17" r="11"/><path d="M18 6v2M18 26v2M7 17h2M27 17h2M8 5 5 8M28 5l3 3"/><path class="hot" d="M18 10v7l-6 4"/>', '<path d="M12 9a11 11 0 1 0 12 0"/><path class="hot" d="M18 4v12"/>', '<rect x="2" y="5" width="15" height="11" rx="1.5"/><path d="M7 16v3M12 16v3M4 19h11"/><rect x="19" y="13" width="15" height="11" rx="1.5"/><path d="M24 24v3M29 24v3M21 27h11"/><path class="hot" d="M21 5q7 0 7 5M15 28q-7 0-7-5"/>', '<rect x="11" y="3" width="14" height="26" rx="3"/><path d="M16 6h4"/><path class="hot" d="M14 13h8M14 17h8M14 21h5M29 12l4 4-4 4"/>'].map(x => x.replace(/1\.5/g, '1.5'));
  week.innerHTML = D.map((d, i) => `<span><svg viewBox="0 0 36 31" aria-hidden="true">${P[i]}</svg>${d}</span>`).join('');
  const N = 200, dots = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, d: 0, i })), S = i => { const x = Math.sin(i * 91.7) * 4375; return x - Math.floor(x); }; let W, H, t = -1, last = 0;
  const paint = () => { g.clearRect(0, 0, W, H); const c = 25, gap = W / c; for (const o of dots) { const at = o.i / N * 7, p = Math.max(0, Math.min(1, (t - at) * 1.6)), e = 1 - (1 - p) ** 3, hx = (o.i % c + .5) * gap, hy = 12 + Math.floor(o.i / c) * 17, x = hx, y = t < 0 ? hy : hy - (1 - e) * 170 + Math.sin(p * Math.PI) * (S(o.i) - .5) * 120, k = p > 0 && p < 1; g.save(); g.translate(x + (k ? Math.sin(p * 12 + o.i) * 14 : 0), y); if (k) g.rotate((1 - p) * (S(o.i) - .5) * 6); const [face, fold, seal] = t < 0 ? ['#6E8B95', '#38525c', '#A9C0C6'] : p >= 1 ? ['#8FDDE6', '#1c6673', '#FBF8F2'] : ['#FFB08A', '#8f3d1b', '#fff'], bw = Math.min(15, gap * .8), bh = bw * .7; if (t < 0 || p > 0) { g.fillStyle = face; g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 1.2); g.fill(); g.strokeStyle = fold; g.lineWidth = .9; g.beginPath(); g.moveTo(-bw / 2 + .6, -bh / 2 + .8); g.lineTo(0, bh * .12); g.lineTo(bw / 2 - .6, -bh / 2 + .8); g.moveTo(-bw / 2 + .8, bh / 2 - .6); g.lineTo(-bw * .14, 0); g.moveTo(bw / 2 - .8, bh / 2 - .6); g.lineTo(bw * .14, 0); g.stroke(); g.fillStyle = seal; g.beginPath(); g.arc(0, bh * .08, bw * .1, 0, TAU); g.fill(); } g.restore(); } };
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); }; new ResizeObserver(size).observe(cv);
  const day = () => [...week.children].forEach((s, i) => { s.className = t > i + .85 ? 'ok' : t >= i ? 'hit' : ''; }), end = () => { t = 9; day(); paint(); say.textContent = '200 out of 200. None lost, and none sent twice.'; btn.textContent = 'Do that to it again'; btn.disabled = false; };
  btn.onclick = () => { if (still) return end(); t = 0; btn.disabled = true; last = 0; requestAnimationFrame(function go(n) { if (last) t += Math.min(.05, (n - last) / 1000) * 1.1; last = n; day(); paint(); say.textContent = t < 7 ? `${D[Math.floor(t)]}. Great.` : say.textContent; if (t < 7.8) requestAnimationFrame(go); else end(); }); };
}
