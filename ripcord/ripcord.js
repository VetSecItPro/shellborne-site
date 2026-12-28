// Ripcord's page is a jump: scrolling loses altitude, and Esc stops everything.
const $ = id => document.getElementById(id), calmed = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2, nap = ms => new Promise(r => setTimeout(r, ms)), wait = async ms => { await nap(calmed ? Math.min(ms, 120) : ms); while (stopped) await nap(100); };
let still = calmed, open = false;
const depth = () => Math.max(0, Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));

// ---- Stop: one key, the whole page
const halt = on => { still = on || calmed; Dee.paused = on; document.body.classList.toggle('halt', on); $('stop').textContent = on ? 'Go' : 'Stop'; $('stop').setAttribute('aria-pressed', on); $('esc').setAttribute('aria-pressed', on); $('mood').textContent = on ? 'Stopped. Not a wiggle.' : "And we're back."; };
let stopped = false, racing = () => {}; const flip = () => { halt(stopped = !stopped); if (stopped) racing(); document.querySelector('#pg .beam').getAnimations().forEach(a => stopped ? a.pause() : a.play()); }; $('stop').onclick = $('esc').onclick = flip; addEventListener('keydown', e => { if (e.key === 'Escape') flip(); });

// ---- Dee in the corner follows along
const mini = new Dee($('mini'), 'working');
{ const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !stopped) { mini.set(e.target.dataset.dee); $('mood').textContent = e.target.dataset.say; } }), { rootMargin: '-45% 0px -45% 0px' }); document.querySelectorAll('[data-dee]').forEach(s => eye.observe(s)); }

// ---- The handle
{
  const dee = new Dee($('faller'), 'working'); dee.air = true; const btn = $('pull'), box = $('diver'), cable = $('cable'); let y = 0, v = 0, x = 0, vx = 0, from = null, done = false, last = 0, skip = false;
  const deploy = () => { open = !open; box.classList.toggle('open', open); btn.setAttribute('aria-pressed', open); $('pulltxt').textContent = open ? 'Pack it up' : 'Pull me'; btn.setAttribute('aria-label', open ? 'Pack it up, the parachute' : 'Pull me, I am the ripcord'); dee.set(open ? 'done' : 'stopped'); setTimeout(() => dee.set(open ? 'idle' : 'working'), 1500); if (!stopped) $('mood').textContent = open ? 'Oh, this is nice.' : 'Why would you do that?'; };
  const draw = () => { btn.style.transform = `translate(${x}px,${y}px)`; cable.setAttribute('d', `M60 -40Q${60 - x * .3} ${20 + y * .4} ${60 + x} ${80 + y}`); };
  btn.onpointerdown = e => { from = [e.clientX - x, e.clientY - y]; done = skip = false; btn.setPointerCapture(e.pointerId); };
  btn.onpointermove = e => { if (!from) return; y = Math.max(-10, Math.min(170, e.clientY - from[1])); x = Math.max(-70, Math.min(40, (e.clientX - from[0]) * .6)); if (Math.hypot(x, y) > 14) skip = true; dee.poke && y > 60 && !done && dee.set('listening'); if (y > 105 && !done) { done = true; deploy(); } draw(); };
  btn.onpointerup = btn.onpointercancel = () => { if (skip && !done) dee.set(open ? 'idle' : 'working'); from = null; if (still) { x = y = 0; draw(); } }; btn.onclick = e => { if (skip) { skip = false; return; } if (!still) v = 1100; deploy(); };
  draw(); requestAnimationFrame(function loop(n) { const dt = Math.min(.03, (n - last) / 1000); last = n; if (!from && !still) { const tug = open ? 0 : Math.max(0, Math.sin(n / 700)) ** 8 * 9; v += ((tug - y) * 190 - v * 9) * dt; y += v * dt; vx += (-x * 170 - vx * 6) * dt; x += vx * dt; draw(); } requestAnimationFrame(loop); });
}

// ---- The pretend Mac
{
  const dee = new Dee($('mdee'), 'idle'), scene = $('scene'), ring = $('lasso'), mac = $('mac'), yes = $('yes'), talk = $('talk'), jobs = $('jobs'), dock = $('dock'), ptr = $('ptr'); let pick = 0, run = 0, w = {}, reply = null;
  // Small pictures for the pretend apps.
  const page = (art, tag, c) => `<svg viewBox="0 0 54 66" aria-hidden="true"><path d="M5 3h32l12 12v48H5z" fill="#0002" transform="translate(1.5 1.5)"/><path d="M5 3h32l12 12v48H5z" fill="#fff" stroke="#b9ae9d"/><path d="M37 3v12h12z" fill="#e4dccf" stroke="#b9ae9d"/>${art}<rect x="1" y="45" width="30" height="13" rx="2" fill="${c}"/><text x="16" y="55" fill="#fff" font-size="10" font-weight="7" text-anchor="middle">${tag}</text></svg>`, rows = '<path d="M35 49h9M35 54h9" stroke="#cfc6b8" stroke-width="1.5"/>';
  const ART = {
    Hotel: page(rows + '<path d="M11 20v18M11 33h30v5M41 38v-9a4 4 0 0 0-4-4H20v8" fill="none" stroke="#4a4677" stroke-width="2.2"/><circle cx="15.5" cy="28" r="2.6" fill="#c98a4b"/>', 'PDF', '#b3202e'),
    Taxi: page(rows + '<path d="M11 32l3-7h22l3 7v7H11z" fill="#edb63f"/><path d="M16 27h8v5h-9zM26 27h8l2 5H26z" fill="#36506e"/><path d="M12 34h26" stroke="#1b1b2b" stroke-width="2.2" stroke-dasharray="2.2 2.2"/><rect x="21" y="21" width="8" height="4" fill="#1b1b2b"/><circle cx="17" cy="39" r="3" fill="#1b1b2b"/><circle cx="34" cy="39" r="3" fill="#1b1b2b"/>', 'PDF', '#b3202e'),
    Lunch: page(rows + '<circle cx="26" cy="30" r="8" fill="#efe6d8" stroke="#a99d8f"/><path d="M21 30c2-5 8-5 10 0z" fill="#d97a35"/><path d="M13 21v19M11 21v5h4v-5M39 21c-3 2-3 8 0 9v10" fill="none" stroke="#6f6675" stroke-width="1.7"/>', 'PDF', '#b3202e'),
    Beach: '<svg viewBox="0 0 54 66" aria-hidden="true"><path d="M2 14h50v40H2z" fill="#0003" transform="translate(1.5 1.5)"/><path d="M2 14h50v40H2z" fill="#fff" stroke="#b9ae9d"/><path d="M5 17h44v34H5z" fill="#9fd0ea"/><circle cx="14" cy="24" r="3.6" fill="#ffd36b"/><path d="M5 34h44v9H5z" fill="#2f7f9f"/><path d="M5 37q5-2 10 0t10 0 10 0 14 0" fill="none" stroke="#d8f0f7"/><path d="M5 43q22-7 44 0v8H5z" fill="#ecd097"/><path d="M36 46V31" stroke="#7c5a3b" stroke-width="1.5"/><path d="M26 34q10-12 20 0-5-2-7 0-3-2-6 0-3-2-7 0z" fill="#d8402f"/></svg>' };
  const folder = n => `<svg viewBox="0 0 76 62" aria-hidden="true"><path d="M4 12a4 4 0 0 1 4-4h18l6 7h36a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#4f8fd0"/>${n ? '<path d="M14 14h42v24H14z" fill="#fff" stroke="#b9ae9d"/><path d="M19 11h42v24H19z" fill="#fff" stroke="#b9ae9d"/><path d="M24 17h26" stroke="#b3202e" stroke-width="2"/>' : ''}<path d="M4 25a4 4 0 0 1 4-4h60a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#8fbbe8"/><path d="M6 24q1-1.5 3-1.5h58" fill="none" stroke="#dcecfb" stroke-width="1.5"/>${n ? `<circle cx="38" cy="39" r="10" fill="#26547c"/><text x="38" y="44" fill="#fff" font-size="14" font-weight="7" text-anchor="middle">${n}</text>` : ''}</svg>`;
  const cover = '<svg viewBox="0 0 118 118" aria-hidden="true"><path fill="#171014" d="M0 0h118v118H0z"/><path d="M0 84q30-8 60-3t58-4v41H0z" fill="#2b1a1c"/><g fill="#e2621f"><path d="M26 58q-6-14 2-24 0 10 6 14zM46 50q-5-16 3-26 0 12 6 17zM60 44q-8-16 2-32 0 13 9 21zM76 50q-3-14 6-24-2 12 4 18zM90 58q0-13 6-20 0 9 3 14z"/></g><g fill="#ffb45a"><path d="M29 57q-3-8 1-13 0 5 3 8zM60 43q-4-9 2-17 0 8 4 12zM91 57q0-7 3-11 0 5 2 7z"/></g><path d="M20 56l10 12 8-18 11 16 12-24 12 24 10-16 8 18 9-12-4 34H24z" fill="#3d3539" stroke="#786c70" stroke-width="1.5"/><path d="M25 82h70M25 88h70" stroke="#1a1316" stroke-width="2"/><g fill="#ff8a3a"><path d="M59 72l4 6-4 6-4-6zM38 74l3 4-3 5-3-5zM81 74l3 4-3 5-3-5z"/></g></svg>';
  const look = d => { const one = (d, x, w) => `<g transform="translate(${x})"><path fill="${d ? '#2a2546' : '#9cc3e8'}" d="M0 0h${w}v58H0z"/><path d="M0 44q${w / 3}-14 ${w} 0v14H0z" fill="${d ? '#16122c' : '#5f94c4'}"/><rect x="${w * .16}" y="12" width="${w * .68}" height="30" rx="3" fill="${d ? '#3b3753' : '#fff'}"/><path d="M${w * .24} 24h${w * .5}M${w * .24} 30h${w * .34}" stroke="${d ? '#8d88ab' : '#b9c4d2'}" stroke-width="2"/><circle cx="${w * .24}" cy="17" r="1.5" fill="#e8604c"/><circle cx="${w * .24 + 5}" cy="17" r="1.5" fill="#edb63f"/></g>`; return `<svg viewBox="0 0 92 58" aria-hidden="true">${d === 2 ? one(0, 0, 46) + one(1, 46, 46) : one(d, 0, 92)}</svg>`; };
  const S = {
    Mail: () => w.sent ? '<div style="text-align:center;padding-top:14px"><svg width="92" height="70" viewBox="0 0 92 70" aria-hidden="true"><path d="M2 60q16 4 22-8t14-8" fill="none" stroke="#a9b7cc" stroke-width="2" stroke-dasharray="4 4"/><path d="M88 4 34 30l16 8z" fill="#dbe8fa"/><path d="M88 4 50 38l3 20 10-13z" fill="#6f9fe0"/><path d="M88 4 63 45l14 8z" fill="#a9c9f2"/><path d="M53 58l3-16" stroke="#26547c"/></svg><p style="font-size:26px">Message sent</p><p>To Sam, just now</p></div>' : `<div class="fld">To: ${w.to ? `<span class="tok"><i>${w.to[0]}</i>${w.to}</span>` : ''}</div><div class="fld">Subject: ${w.sub || ''}</div><p style="min-height:74px;padding-top:8px">${w.body || ''}</p><span class="k on" data-at="send"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 7.5 15 1l-4 14-3.5-5.5z" fill="#fff"/><path d="M7.5 9.5 15 1" stroke="#2560bb"/></svg>Send</span><svg class="tools" viewBox="0 0 84 20" aria-hidden="true"><g fill="none" stroke="#857c8b" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6 7.5 12.5a2.3 2.3 0 0 0 3.3 3.3L18 8.6a4 4 0 0 0-5.7-5.7L5 10.2"/><path d="M34 16l4.5-12L43 16M35.5 12h6M47 16h7"/><path d="M68 6h12M71 6V3.5h6V6M69.5 6l.8 11h7.400l.8-11"/></g></svg>`,
    Files: () => `<div class="files">${w.dir ? `<div class="dir" data-at="dir"><b>${folder(w.in ? 3 : 0)}</b>Receipts</div>` : ''}${['Hotel', 'Taxi', 'Lunch'].map(n => `<div style="${w.in ? 'transform:translate(-90px,-10px) scale(.2);opacity:0' : ''}"><b>${ART[n]}</b>${n}</div>`).join('')}<div><b>${ART.Beach}</b>Beach</div></div>`,
    Music: () => `<div class="song">${cover}<div><p style="font-size:22px">Crown of Flame</p><p>Iron Pulse</p><div class="trk2"><i></i></div></div></div><div class="volrow"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7.5h4L11 3v14l-5-4.5H2z" fill="#6f6675"/></svg><div class="vol" data-at="vol"><i style="width:${w.vol ?? 86}%"></i></div><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1 7.5h4L10 3v14l-5-4.5H1z" fill="#6f6675"/><path d="M12.5 7q2.5 3 0 6M15 4.5q4.5 5.5 0 11" fill="none" stroke="#6f6675" stroke-width="1.7" stroke-linecap="round"/></svg></div>`,
    Settings: () => `<p style="font-size:22px">Appearance</p><div class="looks"><div>${look(0)}<span class="k">Light</span></div><div>${look(1)}<span class="k${w.dark ? ' on' : ''}" data-at="dark">Dark</span></div><div>${look(2)}<span class="k">Auto</span></div></div><p>Accent color, sidebar size and other things nobody asked about.</p><div class="dots" aria-hidden="true">${['#2f6fd0', '#8a4bbf', '#d6477e', '#d8402f', '#e8842c', '#edb63f', '#4f9f55'].map(c => `<i style="--c:${c}"></i>`).join('')}</div>` };
  const J = [['Mail', 'Email Sam that lunch moves to Friday at noon.', [['Writing to Sam', 346, () => { w.to = 'Sam'; }], ['Adding a subject', 900, () => { w.sub = 'Lunch on Friday'; }], ['Typing the message', 800, () => { w.body = 'Hi Sam, lunch moves to Friday at noon. See you there.'; }], ['?Send this to Sam?', 800, () => { w.sent = 1; }, 'send']], 'Sent. Sam has been warned.', 'Not sent. It stays a draft, and our secret.'],
    ['Files', 'Put the PDFs in a folder called Receipts.', [['Making the folder', 346, () => { w.dir = 1; }, 'dir'], ['Moving three PDFs', 800, () => { w.in = 1; }, 'dir']], 'Three receipts, one folder. Say “put it back” if you hate it.'],
    ['Music', 'Turn it down, I’m on the phone.', [['Volume down', 60, () => { w.vol = 18; }, 'vol']], 'Shh. That took 60 ms.'], ['Settings', 'Show me where dark mode is.', [['Looking', 346, () => {}, 'dark']], 'Right there. You do the honors.']];
  const show = (s, a, b) => { dee.set(s); $('ct').textContent = a; $('cs').textContent = b; }, paint = () => { scene.innerHTML = S[J[pick][0]](); $('appname').textContent = $('wname').textContent = J[pick][0]; dock.querySelectorAll('svg').forEach(a => a.classList.toggle('on', a.dataset.app === J[pick][0])); dock.style.setProperty('--i', ['Files', 'Mail', 'Music', 'Settings'].indexOf(J[pick][0])); };
  const circle = at => { const el = at && scene.querySelector(`[data-at=${at}]`); ring.classList.toggle('on', !!el); ptr.classList.remove('tap'); if (!el) { if (!at) ptr.style.left = ptr.style.top = ''; return; } const a = el.getBoundingClientRect(), m = mac.getBoundingClientRect(); if (J[pick][0] !== 'Settings') { ptr.style.left = a.left - m.left + a.width * .72 + 'px'; ptr.style.top = a.top - m.top + a.height * .6 + 'px'; void ptr.getBoundingClientRect(); ptr.classList.add('tap'); } Object.assign(ring.style, { left: a.left - m.left - 9 + 'px', top: a.top - m.top - 9 + 'px', width: a.width + 18 + 'px', height: a.height + 18 + 'px' }); };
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
    pg.classList.add('caught'); mini.set('stopped'); say.textContent = 'There’s a note in here for me. It wants me to talk about pineapples. I’m ignoring it.'; await wait(1500);
    if (!calmed) await sweep([{ opacity: 1, transform: `translateY(${mid}px)` }, { opacity: 0, transform: `translateY(${end}px)` }], 900); say.textContent = 'So: cool, dry, dark, repacked every 180 days, and have a friend check your pins. No pineapples.'; mini.set('done'); busy = false; };
}

// ---- The race. Dee rolls the whole road in 573 ms; the click sends you over it, and Dee stops where Dee was.
{
  const b = $('race'), DEE = 573, tap = matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click'; let s = 'idle', t0 = 0, timer, quiet = 0;
  const say = (big, small, go = '') => { $('racetxt').textContent = big; $('racesub').textContent = small; if (go) $('racego').textContent = go; };
  const put = (who, share, ms = 0) => { const i = $(who); i.style.transition = calmed || !ms ? 'none' : `left ${ms}ms linear`; i.getBoundingClientRect(); i.style.left = share * 100 + '%'; };
  const to = next => { s = next; b.classList.toggle('wait', s === 'wait'); b.classList.toggle('go', s === 'go'); };
  const line = () => { put('l1', 0); put('l2', 0); $('r1').textContent = $('r2').textContent = ''; };
  racing = () => { if (s === 'idle') return; clearTimeout(timer); to('idle'); line(); say('Stopped', 'Press Start to race again.', 'Start'); };
  const green = () => { to('go'); say(`${tap} now!`, 'Go, go, go!'); t0 = performance.now(); put('l1', 1, DEE); };
  const press = () => {
    const now = performance.now();
    if (now < quiet) return;                      // a double click is one click
    if (s === 'idle') { line(); to('wait'); quiet = now + 350; say('Wait for green...', `Don't ${tap.toLowerCase()} yet.`); timer = setTimeout(green, 1600 + Math.random() * 2400); return; }
    quiet = now + 600;
    if (s === 'wait') { clearTimeout(timer); to('idle'); say('Too early!', 'The lights were still red. Wait until they turn green.', 'Try again'); return; }
    const ms = Math.max(1, Math.round(now - t0)); to('idle');
    put('l1', Math.min(1, ms / DEE)); put('l2', 1, 140); $('r1').textContent = `${DEE} ms`; $('r2').textContent = `${ms} ms`;
    if (ms < DEE) say('You win!', `You beat Dee by ${DEE - ms} milliseconds. To be fair, Dee had to read first.`, 'Race again');
    else if (ms === DEE) say("It's a tie!", 'Same time, to the millisecond. Nobody will believe you.', 'Race again');
    else say('Dee wins!', `Dee was ${ms - DEE} milliseconds faster, and had to read first.`, 'Race again');
  };
  b.onpointerdown = e => { e.preventDefault(); b.focus({ preventScroll: true }); press(); }; b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }; b.onclick = e => { if (!e.detail && e.pointerType === '') press(); };
}
new Dee($('lander'), 'done'); $('again').onclick = () => { scrollTo({ top: 0, behavior: calmed ? 'auto' : 'smooth' }); $('pull').focus({ preventScroll: true }); };

// ---- Two attacks on the rules: 79 and then 69 checks failed, and every one was fixed
{
  const w = $('wallx'), say = $('atksay'), b = $('attack'); let round = 0; w.innerHTML = '<i></i>'.repeat(100); const cells = [...w.children].map((c, i) => [Math.sin(i * 77.7), c]).sort((a, z) => a[0] - z[0]).map(x => x[1]);
  b.onclick = async () => { b.disabled = true; const n = round ? 69 : 79; cells.forEach(c => { c.className = ''; }); say.textContent = round ? 'Again, with nastier ideas...' : 'Fake buttons, sneaky pages, tricky names...'; for (let i = 0; i < n; i++) { cells[i].className = 'bad'; if (i % 4 === 0 && !calmed) await wait(45); } say.textContent = round ? '69 more got through. That stung.' : '79 got through. Ouch.'; await wait(1300); say.textContent = 'So I went home and fixed them, one by one.'; for (let i = 0; i < n; i++) { cells[i].className = 'ok'; if (i % 3 === 0 && !calmed) await wait(45); } say.textContent = round ? 'Both rounds fixed. Every one of those tricks is a test now, and it runs every time I change the rules.' : 'All 79 fixed. Then I came back for a second round.'; round = 1 - round; b.textContent = round ? 'Attack again' : 'Start over'; b.disabled = false; };
}
