// Ferry's page: a live sea. Emails float, the boat fetches them, and an empty harbor brings the sunrise.
const $ = id => document.getElementById(id), calmed = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2;
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = c => `rgb(${c})`;
let still = calmed;

// ---- The harbor
{
  const sea = $('sea'), cv = sea.querySelector('canvas'), g = cv.getContext('2d'), water = $('water'), tell = $('tell'), zero = $('zero');
  const MAIL = [['Sam', 'Is Friday still on?', '#0D6B82', 'Got Sam. Friday is on.'], ['The library', 'Your book is ready', '#7B5CC4', 'One library book, safe and dry.'], ['A shop I used once', '40% OFF EVERYTHING', '#D9822B', "Forty percent off. I'm still not going."],
    ['Harb0r Bank', 'Your account is locked', '#C23B3B', 'Hm. That one smells fishy. More about it further down.'], ['Mom', 'Did you eat?', '#2E8B57', 'Yes, Mom.']];
  const WIDE = [[.13, .22], [.33, .38], [.54, .16], [.72, .36], [.9, .17]], SLIM = [[.27, .07], [.73, .13], [.29, .29], [.72, .35], [.27, .46]];
  let W = 1, H = 1, top = 1, t = 0, dawn = 0, col = [], drops = [], stars = [], left = MAIL.length, seen = true;
  const boat = { x: .5, v: 0, lean: 0, queue: [] };
  const mails = MAIL.map(([a, b, c, say], i) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'mail'; el.style.setProperty('--c', c); el.innerHTML = `<b>${a}</b><span>${b}</span>`;
    el.onclick = () => { if (el.dataset.go) return; el.dataset.go = 1; el.setAttribute('aria-disabled', 'true'); if (still) take(m); else boat.queue.push(m); };
    water.insertBefore(el, zero); const m = { el, i, say, x: 0, y: 0 }; return m;
  });
  const swell = (x, k) => Math.sin(x * .006 + t * .9 + k * 1.7) * (5 + k * 2) + Math.sin(x * .013 - t * 1.3 + k) * (3 + k) ;
  const ripple = x => { const c = col[Math.max(0, Math.min(col.length - 1, Math.round(x / 8)))]; return c ? c.y : 0; };
  const deep = () => top + (H - top) * .7, boatY = x => deep() + swell(x, 3) * .8 + ripple(x);
  const splash = (x, y, n) => { if (still) return; for (let i = 0; i < n; i++) drops.push({ x, y, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 260, r: 1.5 + Math.random() * 3 }); const c = col[Math.round(x / 8)]; if (c) c.v += 320; };

  function size() {
    const r = sea.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    top = water.offsetTop - 10; col = Array.from({ length: Math.ceil(W / 8) + 1 }, () => ({ y: 0, v: 0 }));
    stars = Array.from({ length: 90 }, (_, i) => [(i * 137.5) % W, (i * i * 7.3) % (top * .95), .6 + (i % 5) * .28, i]);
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
  function paint() {
    const k = dawn, sky = g.createLinearGradient(0, 0, 0, top + 30);
    sky.addColorStop(0, rgb(mix([9, 12, 36], [11, 49, 74], k))); sky.addColorStop(.62, rgb(mix([14, 26, 62], [20, 84, 104], k))); sky.addColorStop(.86, rgb(mix([19, 42, 80], [150, 92, 96], k))); sky.addColorStop(1, rgb(mix([24, 58, 96], [255, 150, 104], k)));
    g.fillStyle = sky; g.fillRect(0, 0, W, top + 40);
    for (const [x, y, r, i] of stars) { g.globalAlpha = (1 - k) * (.35 + .35 * Math.sin(t * 1.4 + i)); g.fillStyle = '#fff'; g.fillRect(x, y, r, r); } g.globalAlpha = 1;
    const sx = W * (W > 860 ? .46 : .5), sy = top + 74 - k * 92, R = Math.min(78, W * .13); g.fillStyle = rgb(mix([60, 70, 110], [255, 206, 140], k)); if (k > .03) { g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fill(); }
    const far = [[16, 52, 84], [24, 110, 126]], near = [[6, 26, 48], [9, 66, 84]];
    for (let n = 0; n < 5; n++) {
      const q = n / 4, y0 = top + 6 + (H - top) * (n === 4 ? .75 : q * .66); g.fillStyle = rgb(mix(mix(far[0], far[1], k), mix(near[0], near[1], k), q)); g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y0 + swell(x, n) * (.45 + q * .5) + ripple(x) * q); g.lineTo(W, H); g.fill();
      if (n < 3) { g.fillStyle = rgb(mix([120, 150, 190], [255, 190, 140], k)); for (let i = 0; i < 5; i++) { const w = (R * 1.5) * (1 - n * .22) * (.4 + .6 * Math.abs(Math.sin(t * .8 + i * 2 + n))); g.globalAlpha = .16 + k * .3; g.fillRect(sx - w / 2 + Math.sin(t + i + n) * 9, y0 + 12 + i * 10, w, 2.5); } g.globalAlpha = 1; }
      if (n === 3) ship();
    }
    g.fillStyle = '#d9f3f5'; for (const d of drops) { g.beginPath(); g.arc(d.x, d.y, d.r, 0, TAU); g.fill(); }
    const spots = W > 860 ? WIDE : SLIM, h = H - water.offsetTop, o = water.offsetTop;
    for (const m of mails) { if (m.fly || m.el.hidden) continue; const w = m.el.offsetWidth, [fx, fy] = spots[m.i]; m.x = Math.max(w / 2 + 12, Math.min(W - w / 2 - 12, fx * W)); const y = o + fy * h + swell(m.x, 1.5) * 1.3 + ripple(m.x) * .7; m.y = y - o; m.el.style.transform = `translate(${m.x - w / 2}px,${m.y}px) rotate(${(swell(m.x + 40, 1.5) - swell(m.x - 40, 1.5)) * .32}deg)`; }
    if (!left) zero.style.transform = `translateY(${swell(W / 2, 2) * 1.2}px) rotate(${Math.sin(t) * 3}deg)`;
  }
  function ship() {
    const x = boat.x * W, s = W > 860 ? 1.2 : 1; g.save(); g.translate(x, boatY(x) + 4); g.rotate(boat.lean); g.scale(s * (boat.v < -.03 ? -1 : 1), s);
    g.fillStyle = '#E56F43'; g.fillRect(-3, -112, 6, 90);
    g.save(); g.translate(0, -66); g.rotate(-.05 + Math.sin(t * 1.5) * .025); g.fillStyle = '#FBF8F2'; g.beginPath(); g.roundRect(-45, -32, 90, 60, 5); g.fill(); g.strokeStyle = '#d9c9b4'; g.lineWidth = 3; g.beginPath(); g.moveTo(-43, -29); g.quadraticCurveTo(0, 22, 43, -29); g.stroke(); g.restore();
    const hull = g.createLinearGradient(0, -24, 0, 14); hull.addColorStop(0, '#FF9A6E'); hull.addColorStop(1, '#D9572F'); g.fillStyle = hull; g.beginPath(); g.moveTo(-62, -20); g.quadraticCurveTo(0, -12, 64, -27); g.quadraticCurveTo(56, 14, 34, 16); g.lineTo(-38, 16); g.quadraticCurveTo(-58, 8, -62, -20); g.fill();
    for (let i = 0; i < MAIL.length - left; i++) { g.fillStyle = i % 2 ? '#FBF8F2' : '#EADFCF'; g.fillRect(-40 + i * 9, -29 - (i % 2) * 5, 20, 13); } g.restore();
  }
  let last = 0; const loop = n => { const dt = Math.min(.033, (n - last) / 1000); last = n; if (seen && !still) { step(dt); paint(); } requestAnimationFrame(loop); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(sea); new ResizeObserver(size).observe(sea); size(); document.fonts?.ready.then(size); requestAnimationFrame(loop);
}

// ---- A small boat sails along the menu as you read.
{
  const bar = document.querySelector('.bar'), v = document.createElement('div'); v.className = 'voyage'; v.setAttribute('aria-hidden', 'true');
  v.innerHTML = '<svg preserveAspectRatio="none" viewBox="0 0 1200 18"><path fill="none" stroke="#2b8fa3" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><svg class="hull" viewBox="-20 -34 40 38"><path d="M-1-32h2v26h-2z" fill="#E56F43"/><path d="M-12-28h24v16h-24z" fill="#FBF8F2"/><path d="M-12-28 0-18 12-28" fill="none" stroke="#c9b9a2"/><path d="M-17-7 18-9 11 3h-22z" fill="#FF8A5B"/></svg>'; bar.append(v);
  const wave = x => 9 + Math.sin(x * .045) * 3; v.querySelector('path').setAttribute('d', 'M' + Array.from({ length: 241 }, (_, i) => `${i * 5} ${wave(i * 5).toFixed(1)}`).join('L')); const hull = v.querySelector('.hull');
  const go = () => { const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), x = p * (innerWidth - 40); hull.style.transform = `translate(${x}px,${wave(p * 1200) - 9}px) rotate(${calmed ? 0 : Math.cos(p * 54) * 7}deg)`; }; addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go();
}

// ---- One list, many accounts
{
  const A = { band: ['The band', '#FF8A5B'], books: ['The books', '#B99CFF'], show: ['The show', '#5FC9D6'] }, tabs = $('tabs'), rows = $('rows');
  const R = [['band', 'Nora', 'The bridge is too long. I love the bridge.'], ['books', 'Your editor', 'Chapter 9, and I mean this kindly'], ['show', "Next week's guest", 'Do I need a real microphone?'], ['band', 'A fan in Ohio', 'Which song is the one about the bread?'], ['books', 'The printer', 'Your proof copy is on a truck'], ['show', 'The dog', 'woof (sent by accident)']];
  const els = R.map(([a, b, c]) => { const l = document.createElement('li'); l.style.setProperty('--c', A[a][1]); l.innerHTML = `<b>${b}</b><span>${c}</span>`; rows.append(l); return l; });
  const show = k => { let n = 0; R.forEach(([a], i) => { const on = k === 'all' || a === k; els[i].style.opacity = on ? 1 : 0; els[i].style.visibility = on ? '' : 'hidden'; els[i].style.transform = on ? `translateY(${n++ * 62}px)` : `translate(${i % 2 ? 60 : -60}px,${i * 62}px) scale(.92)`; }); tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
  tabs.innerHTML = [['all', ['All of it', '#FBF8F2']], ...Object.entries(A)].map(([k, [n, c]]) => `<button type="button" data-k="${k}">${k === 'all' ? '' : `<i style="--c:${c}"></i>`}${n}</button>`).join(''); tabs.onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }; show('all');
}

// ---- The waterline: below it, the email tells the truth.
{
  const dive = $('dive'), under = dive.querySelector('.under'), range = $('level'); let lv = 12, want = 12, t = 0, seen = false, met = false, mine = false;
  const cut = () => { const y = 100 - lv, a = still ? 0 : 1.3; under.style.clipPath = `polygon(${Array.from({ length: 25 }, (_, i) => `${i / 24 * 100}% ${Math.max(0, Math.min(100, y + (lv > 1 && lv < 99 ? Math.sin(i * .62 + t * 2.2) * a : 0)))}%`)},100% 100%,0 100%)`; };
  range.oninput = () => { mine = true; want = +range.value; if (still) { lv = want; cut(); } };
  const drag = e => { const r = dive.getBoundingClientRect(); mine = true; want = Math.max(0, Math.min(100, 100 - (e.clientY - r.top) / r.height * 100)); range.value = want; if (still) { lv = want; cut(); } };
  dive.onpointerdown = e => { dive.setPointerCapture(e.pointerId); drag(e); }; dive.onpointermove = e => { if (dive.hasPointerCapture(e.pointerId)) drag(e); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (e[0].intersectionRatio > .6 && !met) { met = true; if (!mine) { want = 56; range.value = 56; if (still) { lv = 56; cut(); } } } }, { threshold: [0, .65] }).observe(dive);
  cut(); (function loop() { if (seen && !still) { t += 1 / 60; lv += (want - lv) * .09; cut(); } requestAnimationFrame(loop); })();
}

// ---- Send on a rope: eight seconds to change your mind.
{
  const env = $('env'), line = $('line'), btn = $('send'), say = $('ropesay'), secs = $('secs'), HOLD = 8; let s = 'home', x = 150, t = 0, gone = 0, seen = false, last = 0;
  const w = (x, k) => 178 + Math.sin(x * .021 + t * (1.4 + k)) * 7 + Math.sin(x * .05 - t) * 3, body = (k, d) => 'M0 300' + Array.from({ length: 41 }, (_, i) => `L${i * 16} ${w(i * 16, k) + d}`).join('') + 'L640 300Z';
  const draw = () => { const y = w(x, .3) + 8, sag = Math.max(0, 46 - (x - 150) * .1); $('wave2').setAttribute('d', body(.6, 2)); $('wave1').setAttribute('d', body(.3, 16)); env.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.sin(t * 1.7) * 5}) scale(${1 - Math.max(0, x - 420) / 900})`); line.setAttribute('d', s === 'gone' ? 'M80 178q10 60 26 90' : `M80 178Q${(x + 60) / 2} ${184 + sag} ${x - 30} ${y - 14}`); };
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
  const box = $('tide'), sky = $('tsky'), sun = $('tsun'), moon = $('tmoon'), env = $('tenv'), say = $('tsay'); let day = 0, goal = 0, t = 0, seen = false, last = 0, days = 0;
  const NAMES = { 1: "Good morning. The tax office is back, and I've had coffee.", 3: "Monday. It's back. It didn't get any better out there.", 7: 'A whole week of peace. Welcome back, tax office.' };
  const w = (x, k) => 190 + Math.sin(x * .02 + t * (1.2 + k)) * 7 + Math.sin(x * .047 - t) * 3, body = (k, d) => 'M0 300' + Array.from({ length: 41 }, (_, i) => `L${i * 16} ${w(i * 16, k) + d}`).join('') + 'L640 300Z';
  const draw = () => {
    const a = (day * TAU) - Math.PI / 2 - .3, light = Math.max(0, Math.min(1, Math.sin(a) * 1.4 + .35)), out = days ? Math.sin(Math.min(1, day / days) * Math.PI) : 0, x = 170 + out * 420;
    sun.setAttribute('cx', 320 - Math.cos(a) * 250); sun.setAttribute('cy', 210 - Math.sin(a) * 160); moon.setAttribute('cx', 320 + Math.cos(a) * 250); moon.setAttribute('cy', 210 + Math.sin(a) * 160);
    sky.setAttribute('fill', rgb(mix([10, 18, 46], [40, 122, 146], light))); $('twave2').setAttribute('d', body(.6, 0)); $('twave1').setAttribute('d', body(.3, 16));
    env.setAttribute('transform', `translate(${x} ${w(x, .3) + 8}) rotate(${Math.sin(t * 1.6) * 6}) scale(${1 - out * .72})`);
  };
  $('tides').onclick = e => { const n = +e.target.dataset?.n; if (!n) return; day = 0; days = n; goal = n + .32; say.textContent = 'Off you go.'; if (still) { day = goal; say.textContent = NAMES[n]; draw(); } };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box); draw();
  requestAnimationFrame(function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (seen && !still) { t += dt; if (day < goal) { day = Math.min(goal, day + dt * (days / 4.2 + .08)); if (day >= goal) say.textContent = NAMES[days]; } draw(); } requestAnimationFrame(loop); });
}

// ---- The worst week: 200 emails, seven kinds of trouble, none lost
{
  const D = ['Mac asleep', 'No internet', 'Helper crashed', 'Clock changed', 'Mac off', 'Two Macs at once', 'Changed on the phone'], week = $('week'), cv = $('mail200'), g = cv.getContext('2d'), say = $('weeksay'), btn = $('badweek'); week.innerHTML = D.map(d => `<span>${d}</span>`).join('');
  const N = 200, dots = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, d: 0, i })), S = i => { const x = Math.sin(i * 91.7) * 4375; return x - Math.floor(x); }; let W, H, t = -1, last = 0;
  const paint = () => { g.clearRect(0, 0, W, H); const c = 25, gap = W / c; for (const o of dots) { const at = o.i / N * 7, p = Math.max(0, Math.min(1, (t - at) * 1.6)), e = 1 - (1 - p) ** 3, hx = (o.i % c + .5) * gap, hy = 12 + Math.floor(o.i / c) * 17, x = hx, y = t < 0 ? hy : hy - (1 - e) * 170 + Math.sin(p * Math.PI) * (S(o.i) - .5) * 120, k = p > 0 && p < 1; g.save(); g.translate(x + (k ? Math.sin(p * 12 + o.i) * 14 : 0), y); if (k) g.rotate((1 - p) * (S(o.i) - .5) * 6); g.fillStyle = t < 0 ? '#5b7680' : p >= 1 ? '#5FC9D6' : '#FF8A5B'; const bw = Math.min(12, gap * .72); if (t < 0 || p > 0) g.fillRect(-bw / 2, -bw * .375, bw, bw * .75); g.restore(); } };
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); }; new ResizeObserver(size).observe(cv);
  const day = () => [...week.children].forEach((s, i) => { s.className = t > i + .85 ? 'ok' : t >= i ? 'hit' : ''; }), end = () => { t = 9; day(); paint(); say.textContent = '200 out of 200. None lost, and none sent twice.'; btn.textContent = 'Do that to it again'; btn.disabled = false; };
  btn.onclick = () => { if (still) return end(); t = 0; btn.disabled = true; last = 0; requestAnimationFrame(function go(n) { if (last) t += Math.min(.05, (n - last) / 1000) * 1.1; last = n; day(); paint(); say.textContent = t < 7 ? `${D[Math.floor(t)]}. Great.` : say.textContent; if (t < 7.8) requestAnimationFrame(go); else end(); }); };
}
