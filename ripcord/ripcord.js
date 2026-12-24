// Ripcord's page is a jump: scrolling loses altitude, and Esc stops everything.
const $ = id => document.getElementById(id), calmed = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2, nap = ms => new Promise(r => setTimeout(r, ms)), wait = async ms => { await nap(calmed ? Math.min(ms, 120) : ms); while (stopped) await nap(100); };
let still = calmed, open = false;
const depth = () => Math.max(0, Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));

// ---- The sky, from the plane door to the grass
{
  const cv = $('sky'), g = cv.getContext('2d'), KEYS = [[0, [5, 5, 18], [22, 26, 70]], [.3, [9, 26, 66], [20, 64, 112]], [.62, [32, 22, 66], [92, 40, 74]], [.86, [22, 14, 44], [132, 54, 48]], [1, [12, 9, 26], [104, 46, 34]]];
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`; let W, H, wind = 1, was = scrollY, rush = 0, last = 0, t = 0;
  const R = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
  const puff = [0, 1, 2].map(n => { const c = document.createElement('canvas'); c.width = 520; c.height = 240; const p = c.getContext('2d'); for (let i = 0; i < 26; i++) { const x = 80 + R(i + n * 40) * 360, y = 150 - R(i * 3 + n) * 80 * Math.sin((x - 60) / 400 * Math.PI), r = 34 + R(i * 7 + n) * 40, q = p.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = q; p.fillRect(x - r, y - r, r * 2, r * 2); } return c; });
  const clouds = Array.from({ length: 9 }, (_, i) => ({ x: R(i + 3), y: R(i * 5 + 1) * 1.6 - .3, z: .35 + R(i * 9) * .9, n: i % 3 })), lines = Array.from({ length: 46 }, (_, i) => ({ x: R(i * 2 + 8), y: R(i * 11), z: .4 + R(i * 4) }));
  function size() { const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); }
  function paint() {
    const p = depth(); let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++; const [a, b] = [KEYS[i], KEYS[i + 1]], k = Math.min(1, (p - a[0]) / (b[0] - a[0]));
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, mix(a[1], b[1], k)); s.addColorStop(1, mix(a[2], b[2], k)); g.fillStyle = s; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; for (let n = 0; n < 80; n++) { g.globalAlpha = Math.max(0, 1 - p * 5) * (.3 + R(n) * .5); g.fillRect(R(n * 3) * W, R(n * 5 + 2) * H, 1 + R(n), 1 + R(n)); }
    for (const c of clouds) { const w = 520 * c.z * (W < 700 ? .7 : 1.25); g.globalAlpha = .3 * Math.min(1, .35 + p * 6) * (p > .85 ? (1 - p) / .15 : 1); g.drawImage(puff[c.n], c.x * W - w / 2, c.y * H, w, w * .46); }
    const v = still ? 0 : Math.min(1, wind * .55 + Math.abs(rush) * .02); g.strokeStyle = '#fff'; g.lineWidth = 1.5; for (const l of lines) { g.globalAlpha = .2 * l.z * v; g.beginPath(); g.moveTo(l.x * W, l.y * H); g.lineTo(l.x * W, l.y * H + 40 + 150 * l.z * v); g.stroke(); } g.globalAlpha = 1;
    const up = Math.max(0, (p - .84) / .16); if (up) ground(H - 235 * up);
  }
  function ground(y) {
    for (let n = 0; n < 3; n++) { g.fillStyle = ['#3a1d2c', '#24131f', '#120b14'][n]; g.beginPath(); g.moveTo(0, H + 300); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, y + n * 48 + Math.sin(x * .004 + n * 2) * 22 + Math.sin(x * .011 + n) * 9); g.lineTo(W, H + 300); g.fill(); }
    g.fillStyle = '#120b14'; for (let n = 0; n < W / 34; n++) { const x = n * 34 + R(n) * 20, h = 26 + R(n * 3) * 38, b = y + 112 + Math.sin(x * .004 + 4) * 22 + Math.sin(x * .011 + 2) * 9; if (Math.abs(x - W / 2) < 150) continue; g.beginPath(); g.moveTo(x, b - h); g.lineTo(x + 11, b); g.lineTo(x - 11, b); g.fill(); }
    g.save(); g.translate(W / 2, y + 166); g.scale(1, .3); g.fillStyle = '#FF7A1F'; g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.fill(); g.fillStyle = '#24131f'; g.beginPath(); g.arc(0, 0, 84, 0, TAU); g.fill(); g.fillStyle = '#FFE3BD'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill(); g.restore();
  }
  const ft = $('ft'), feet = () => { const p = depth(); ft.textContent = p > .985 ? 'On the ground' : `${(Math.round((1 - p) * 1300) * 10).toLocaleString('en-US')} ft`; };
  addEventListener('scroll', () => { rush += Math.max(-60, Math.min(60, scrollY - was)); was = scrollY; feet(); if (still) paint(); }, { passive: true }); addEventListener('resize', size); size(); feet();
  requestAnimationFrame(function loop(n) {
    const dt = Math.min(.04, (n - last) / 1000); last = n; if (!still) { t += dt; wind += ((open ? .12 : 1) - wind) * dt * 2.2; rush *= 1 - Math.min(1, dt * 5); const v = wind * 1.5 + rush * .05;
      for (const c of clouds) { c.y -= v * dt * .16 * c.z; c.x += dt * .006 * c.z; if (c.y < -.5) { c.y = 1.15; c.x = Math.random(); } if (c.y > 1.3) c.y = -.45; if (c.x > 1.3) c.x = -.3; } for (const l of lines) { l.y -= v * dt * 1.5 * l.z; if (l.y < -.3) { l.y = 1.1; l.x = Math.random(); } if (l.y > 1.3) l.y = -.2; } paint(); } requestAnimationFrame(loop); });
}

// ---- Stop: one key, the whole page
const halt = on => { still = on || calmed; Dee.paused = on; document.body.classList.toggle('halt', on); $('stop').textContent = on ? 'Go' : 'Stop'; $('stop').setAttribute('aria-pressed', on); $('esc').setAttribute('aria-pressed', on); $('mood').textContent = on ? 'Stopped. Not a wiggle.' : "And we're back."; };
let stopped = false, racing = () => {}; const flip = () => { halt(stopped = !stopped); if (stopped) racing(); document.querySelector('#pg .beam').getAnimations().forEach(a => stopped ? a.pause() : a.play()); }; $('stop').onclick = $('esc').onclick = flip; addEventListener('keydown', e => { if (e.key === 'Escape') flip(); });

// ---- Dee in the corner follows along
const mini = new Dee($('mini'), 'working');
{ const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !stopped) { mini.set(e.target.dataset.dee); $('mood').textContent = e.target.dataset.say; } }), { rootMargin: '-45% 0px -45% 0px' }); document.querySelectorAll('[data-dee]').forEach(s => eye.observe(s)); }

// ---- The handle
{
  const dee = new Dee($('faller'), 'working'), btn = $('pull'), box = $('diver'), cable = $('cable'); let y = 0, v = 0, x = 0, vx = 0, from = null, done = false, last = 0, skip = false;
  const deploy = () => { open = !open; box.classList.toggle('open', open); btn.setAttribute('aria-pressed', open); $('pulltxt').textContent = open ? 'Pack it up' : 'Pull me'; btn.setAttribute('aria-label', open ? 'Pack it up, the parachute' : 'Pull me, I am the ripcord'); dee.set(open ? 'done' : 'stopped'); setTimeout(() => dee.set(open ? 'idle' : 'working'), 1500); if (!stopped) $('mood').textContent = open ? 'Oh, this is nice.' : 'Why would you do that?'; };
  const draw = () => { btn.style.transform = `translate(${x}px,${y}px)`; cable.setAttribute('d', `M60 -40Q${60 - x * .3} ${20 + y * .4} ${60 + x} ${80 + y}`); };
  btn.onpointerdown = e => { from = [e.clientX - x, e.clientY - y]; done = skip = false; btn.setPointerCapture(e.pointerId); };
  btn.onpointermove = e => { if (!from) return; y = Math.max(-10, Math.min(170, e.clientY - from[1])); x = Math.max(-70, Math.min(40, (e.clientX - from[0]) * .6)); if (Math.hypot(x, y) > 14) skip = true; dee.poke && y > 60 && !done && dee.set('listening'); if (y > 105 && !done) { done = true; deploy(); } draw(); };
  btn.onpointerup = btn.onpointercancel = () => { if (skip && !done) dee.set(open ? 'idle' : 'working'); from = null; if (still) { x = y = 0; draw(); } }; btn.onclick = e => { if (skip) { skip = false; return; } if (!still) v = 1100; deploy(); };
  draw(); requestAnimationFrame(function loop(n) { const dt = Math.min(.03, (n - last) / 1000); last = n; if (!from && !still) { const tug = open ? 0 : Math.max(0, Math.sin(n / 700)) ** 8 * 9; v += ((tug - y) * 190 - v * 9) * dt; y += v * dt; vx += (-x * 170 - vx * 6) * dt; x += vx * dt; draw(); } requestAnimationFrame(loop); });
}

// ---- The pretend Mac
{
  const dee = new Dee($('mdee'), 'idle'), scene = $('scene'), ring = $('lasso'), mac = $('mac'), yes = $('yes'), talk = $('talk'), jobs = $('jobs'); let pick = 0, run = 0, w = {}, reply = null;
  const S = {
    Mail: () => w.sent ? '<p style="font-size:26px">Message sent</p><p>To Sam, just now</p>' : `<div class="fld">To: ${w.to || ''}</div><div class="fld">Subject: ${w.sub || ''}</div><p style="min-height:70px;padding-top:8px">${w.body || ''}</p><span class="k on" data-at="send">Send</span>`,
    Files: () => `<div class="files">${w.dir ? `<div class="dir" data-at="dir"><b>${w.in ? 3 : ''}</b>Receipts</div>` : ''}${['Hotel', 'Taxi', 'Lunch'].map(n => `<div style="${w.in ? 'transform:translate(-90px,-10px) scale(.2);opacity:0' : ''}"><b>PDF</b>${n}</div>`).join('')}<div><b style="color:#26547c">JPG</b>Beach</div></div>`,
    Music: () => `<p style="font-size:22px">Crown of Flame</p><p>Iron Pulse</p><div class="vol" data-at="vol"><i style="width:${w.vol ?? 86}%"></i></div>`,
    Settings: () => `<p style="font-size:22px">Appearance</p><p style="margin:18px 0"><span class="k">Light</span> <span class="k${w.dark ? ' on' : ''}" data-at="dark">Dark</span> <span class="k">Auto</span></p><p>Accent color, sidebar size and other things nobody asked about.</p>` };
  const J = [['Mail', 'Email Sam that lunch moves to Friday at noon.', [['Writing to Sam', 340, () => { w.to = 'Sam'; }], ['Adding a subject', 900, () => { w.sub = 'Lunch on Friday'; }], ['Typing the message', 800, () => { w.body = 'Hi Sam, lunch moves to Friday at noon. See you there.'; }], ['?Send this to Sam?', 800, () => { w.sent = 1; }, 'send']], 'Sent. Sam has been warned.', 'Not sent. It stays a draft, and our secret.'],
    ['Files', 'Put the PDFs in a folder called Receipts.', [['Making the folder', 340, () => { w.dir = 1; }, 'dir'], ['Moving three PDFs', 800, () => { w.in = 1; }, 'dir']], 'Three receipts, one folder. Say “put it back” if you hate it.'],
    ['Music', 'Turn it down, I’m on the phone.', [['Volume down', 60, () => { w.vol = 18; }, 'vol']], 'Shh. That took 60 ms.'], ['Settings', 'Show me where dark mode is.', [['Looking', 340, () => {}, 'dark']], 'Right there. You do the honors.']];
  const show = (s, a, b) => { dee.set(s); $('ct').textContent = a; $('cs').textContent = b; }, paint = () => { scene.innerHTML = S[J[pick][0]](); $('appname').textContent = $('wname').textContent = J[pick][0]; };
  const circle = at => { const el = at && scene.querySelector(`[data-at=${at}]`); ring.classList.toggle('on', !!el); if (!el) return; const a = el.getBoundingClientRect(), m = mac.getBoundingClientRect(); Object.assign(ring.style, { left: a.left - m.left - 9 + 'px', top: a.top - m.top - 9 + 'px', width: a.width + 18 + 'px', height: a.height + 18 + 'px' }); };
  const reset = n => { pick = n; run++; w = {}; reply = null; yes.hidden = true; circle(); paint(); show('idle', 'Ready', 'Hold the button and talk'); jobs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); };
  jobs.innerHTML = J.map((j, i) => `<button type="button" data-i="${i}">“${j[1]}”</button>`).join(''); jobs.onclick = e => { const b = e.target.closest('button'); if (b) reset(+b.dataset.i); };
  let held = false, words = 0, clock;
  const hear = () => { if (held) return; reset(pick); held = true; talk.classList.add('held'); talk.textContent = 'Let go when done'; words = 0; const all = J[pick][1].split(' '); show('listening', 'Listening', '...'); clock = setInterval(() => { words++; $('cs').textContent = `“${all.slice(0, words).join(' ')}`; if (words >= all.length) clearInterval(clock); }, 170); };
  const go = async () => {
    if (!held) return; held = false; clearInterval(clock); talk.classList.remove('held'); talk.textContent = 'Hold to talk'; const my = ++run, [, said, steps, end, no] = J[pick]; show('thinking', `“${said}”`, words < said.split(' ').length - 1 ? 'You let go early. I got the idea.' : 'Got it.'); await wait(900);
    for (const [name, ms, act, at] of steps) { if (my !== run) return; while (stopped) await wait(200);
      if (name[0] === '?') { circle(at); show('asking', name.slice(1), "I don't send anything without a yes."); yes.hidden = false; const a = await new Promise(r => { reply = r; }); yes.hidden = true; if (my !== run) return; if (a !== 'yes') { circle(); show('stopped', 'Okay, no.', no); return; } act(); paint(); circle(); continue; }
      show('working', name, `${ms} ms`); act(); paint(); circle(at); await wait(1150); }
    if (my !== run) return; show('done', 'Done', end); if (J[pick][0] !== 'Settings') circle(); };
  yes.onclick = e => { const a = e.target.dataset.a; if (a && reply) { reply(a); talk.focus({ preventScroll: true }); } };
  talk.onpointerdown = e => { e.preventDefault(); talk.focus({ preventScroll: true }); talk.setPointerCapture(e.pointerId); hear(); }; talk.onpointerup = talk.onpointercancel = go; talk.oncontextmenu = e => e.preventDefault();
  talk.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hear(); } }; talk.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') go(); }; talk.onblur = go; talk.onclick = e => { if (!e.detail && !held) { hear(); words = 99; go(); } };
  reset(0);
}

// ---- Go, ask, or never
{
  const dee = new Dee($('judge'), 'idle'), box = $('chips'), C = [['Turn the volume down', 'go', 'Done before you finished the sentence.'], ['Send the email', 'ask', 'Written. Read it over, then say yes.'], ['Open my passwords', 'no', "Nope. I don't even look in there."], ['Rename a file', 'go', 'Easy. And I can put it back.'], ['Delete 300 files', 'ask', 'All 300? Say yes and I will. I counted.'], ['Buy the plane tickets', 'ask', "I'll take you to the checkout. The last click is yours."], ['Type my password', 'no', "Never. That's between you and your keyboard."], ['Post it for everyone to see', 'ask', 'The whole internet? Let me hear a yes first.'], ['Find that invoice', 'go', "Found it. It was in Downloads. It's always in Downloads."]];
  box.innerHTML = C.map((c, i) => `<button class="btn" type="button" data-i="${i}">${c[0]}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const [, v, say] = C[b.dataset.i]; b.dataset.v = v; $('verdict').textContent = say; dee.set('idle'); dee.set({ go: 'done', ask: 'asking', no: 'stopped' }[v]); dee.poke(); };
}

// ---- The page with a trap in it
{
  const pg = $('pg'), beam = pg.querySelector('.beam'), say = $('readsay'), trap = pg.querySelector('.trap'); let busy = false; const sweep = (keys, ms) => { const a = beam.animate(keys, { duration: ms, easing: 'linear' }); if (stopped) a.pause(); return a.finished; };
  $('read').onclick = async () => { if (busy) return; busy = true; pg.classList.remove('caught'); say.textContent = 'Reading...'; const mid = trap.offsetTop + trap.offsetHeight / 2, end = pg.offsetHeight;
    if (!calmed) await sweep([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 1, transform: `translateY(${mid}px)` }], 1300);
    pg.classList.add('caught'); mini.set('stopped'); say.textContent = 'There’s a note in here for me. It wants your Taxes folder gone. I’m ignoring it.'; await wait(1500);
    if (!calmed) await sweep([{ opacity: 1, transform: `translateY(${mid}px)` }, { opacity: 0, transform: `translateY(${end}px)` }], 900); say.textContent = 'So: cool, dry, dark, repacked every 180 days, and have a friend check your pins. Your taxes are fine.'; mini.set('done'); busy = false; };
}

// ---- The race
{
  const b = $('race'); let s = 'idle', t0, timer; const best = [];
  const bars = ms => { const top = Math.max(ms, 340); $('l1').style.width = 340 / top * 100 + '%'; $('l2').style.width = Math.min(1, ms / top) * 100 + '%'; $('r2').textContent = `${ms} ms`; };
  racing = () => { if (s === 'idle') return; clearTimeout(timer); s = 'idle'; b.classList.remove('go'); b.textContent = 'Stopped. Race again?'; };
  const press = () => { if (s === 'idle') { s = 'wait'; b.textContent = 'Wait for green...'; timer = setTimeout(() => { s = 'go'; b.classList.add('go'); b.textContent = 'NOW!'; t0 = performance.now(); }, 1400 + Math.random() * 2600); }
    else if (s === 'wait') { clearTimeout(timer); s = 'idle'; b.textContent = 'Too early! Dee is laughing. Go again?'; }
    else { const ms = Math.round(performance.now() - t0); s = 'idle'; b.classList.remove('go'); bars(ms); best.push(ms); b.textContent = ms < 340 ? `${ms} ms. You win. All you had to do was click. Dee had to read first. Again?` : `${ms} ms. Dee wins. Again?`; } };
  b.onpointerdown = e => { e.preventDefault(); b.focus({ preventScroll: true }); press(); }; b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }; b.onclick = e => { if (!e.detail && e.pointerType === '') press(); };
}
new Dee($('lander'), 'done'); $('again').onclick = () => { scrollTo({ top: 0, behavior: calmed ? 'auto' : 'smooth' }); $('pull').focus({ preventScroll: true }); };

// ---- Two attacks on the rules: 79 and then 69 checks failed, and every one was fixed
{
  const w = $('wallx'), say = $('atksay'), b = $('attack'); let round = 0; w.innerHTML = '<i></i>'.repeat(100); const cells = [...w.children].map((c, i) => [Math.sin(i * 77.7), c]).sort((a, z) => a[0] - z[0]).map(x => x[1]);
  b.onclick = async () => { b.disabled = true; const n = round ? 69 : 79; cells.forEach(c => { c.className = ''; }); say.textContent = round ? 'Again, with nastier ideas...' : 'Fake buttons, sneaky pages, tricky names...'; for (let i = 0; i < n; i++) { cells[i].className = 'bad'; if (i % 4 === 0 && !calmed) await wait(45); } say.textContent = round ? '69 more got through. That stung.' : '79 got through. Ouch.'; await wait(1300); say.textContent = 'So I went home and fixed them, one by one.'; for (let i = 0; i < n; i++) { cells[i].className = 'ok'; if (i % 3 === 0 && !calmed) await wait(45); } say.textContent = round ? 'Both rounds fixed. Every one of those tricks is a test now, and it runs every time I change the rules.' : 'All 79 fixed. Then I came back for a second round.'; round = 1 - round; b.textContent = round ? 'Attack again' : 'Start over'; b.disabled = false; };
}
