// Two more demos: a screen lesson that fixes itself, and an edit you ask for in plain words.
{
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, { HOST, GUEST, CUT, OK, BONE, SANS, SERIF, box, edge, line, poly, dot, say, room, face, paper } = window.SteelCutArt;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), part = (t, a, b) => { const k = lim((t - a) / (b - a)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;

  // ---- The lesson. 41 seconds as recorded: a password, a long wait, one tiny button.
  {
    const cv = $('lesson'), g = cv.getContext('2d'), says = $('lessonsay'), clock = $('lessonclock'), pick = [...document.querySelectorAll('.fix button')], on = { zoom: false, skip: false, hide: false };
    const W = 960, H = 540, WAIT = [9, 33], END = 41, PASS = 'ilovearmadillos1'; let t = 0, was = 0, seen = false, raf = 0, k = 1, z = 1, cx = 480, cy = 270;
    const LINE = {
      zoom: ['Now you can see what I clicked.', 'Back to squinting.'], skip: ['24 seconds of a blue bar, gone. You’re welcome.', 'Fine. We’ll all wait together.'], hide: ['Good. Nobody needs to know that about me.', 'And now everybody knows my password.'] };
    const where = s => s < 2 ? [mix(700, 420, part(s, .4, 1.8)), mix(420, 236, part(s, .4, 1.8))] : s < 7 ? [420, 236] : s < 8.6 ? [mix(420, 610, part(s, 7, 8.2)), mix(236, 236, 0)] : s < 34 ? [610, 236] : [mix(610, 792, part(s, 34, 35.6)), mix(236, 452, part(s, 34, 35.6))];
    const press = s => Math.max(...[2, 8.5, 36.4].map(c => s > c ? 1 - lim((s - c) / .6) : 0));
    function screen(s) {
      box(g, 0, 0, W, H, 0, '#1d3a40'); poly(g, [[0, 540], [0, 380], [260, 250], [520, 400], [760, 280], [960, 400], [960, 540]], '#183035');
      box(g, 116, 54, 740, 446, 14, '#0006'); box(g, 110, 44, 740, 446, 14, '#f4eee2'); box(g, 110, 44, 740, 44, [14, 14, 0, 0], '#d9d0bf'); ['#e0604f', '#e0a94a', '#7fc28f'].forEach((c, i) => dot(g, 136 + i * 22, 66, 7, c)); say(g, 'Backup of everything', 480, 67, 19, '#4d463a', 'center');
      say(g, 'Step one: sign in', 150, 126, 26, '#2a241a', 'left', 400, SERIF); say(g, 'Password', 150, 180, 17, '#6b6253');
      box(g, 150, 204, 400, 60, 8, '#fff'); edge(g, 150, 204, 400, 60, 8, s > 2 && s < 8.5 ? '#2b8b95' : '#b8ad99', 2.5);
      const typed = PASS.slice(0, Math.floor(lim((s - 2.4) / 4) * PASS.length)); say(g, typed, 168, 235, 25, '#2a241a', 'left', 600); if (s > 2 && s < 8.5 && s % 1 < .55) { g.font = `600 25px ${SANS}`; box(g, 171 + g.measureText(typed).width, 218, 2.5, 32, 0, '#2b8b95'); }
      if (on.hide && typed) { box(g, 156, 209, 388, 50, 6, '#101a19'); for (let i = 0; i < 11; i++) dot(g, 188 + i * 32, 234, 6, HOST); }
      box(g, 566, 204, 100, 60, 8, s > 8.5 ? '#1f6a72' : '#2b8b95'); say(g, 'Go', 616, 235, 22, '#fff', 'center');
      if (s > 8.6) { const p = lim((s - WAIT[0]) / (WAIT[1] - WAIT[0])), q = p < .9 ? p * 1.05 : .945 + (p - .9) * .55; say(g, p < 1 ? 'Copying 40,112 pictures of the dog' : 'All 40,112 pictures of the dog are safe', 150, 318, 21, '#2a241a', 'left', 400, SERIF); box(g, 150, 344, 660, 24, 12, '#d9d0bf'); box(g, 150, 344, 660 * Math.min(1, p < 1 ? q : 1), 24, 12, '#2b8b95'); say(g, p < 1 ? `${Math.floor(q * 100)}%. About a minute left.` : 'Done', 150, 392, 17, '#6b6253'); }
      if (s > WAIT[1]) { box(g, 766, 440, 58, 26, 5, s > 36.4 ? OK : '#2b8b95'); say(g, 'keep', 795, 454, 14, s > 36.4 ? '#0c1a12' : '#fff', 'center'); }
      if (s > 37) { const p = part(s, 37, 37.6); g.globalAlpha = p; box(g, 540, 404 + 14 * (1 - p), 210, 60, 10, '#1d2f2a'); say(g, 'Kept. Sleep well.', 645, 435 + 14 * (1 - p), 20, OK, 'center', 400, SERIF); g.globalAlpha = 1; }
    }
    function draw() {
      const s = t, [mx, my] = where(s), hit = press(s), near = on.zoom && ((s > 1.6 && s < 9.4) || s > 34.6), dt = calm ? 1 : .09;
      z += ((near ? 1.95 : 1) - z) * dt; const tx = near ? lim(mx, W / 2 / 1.95, W - W / 2 / 1.95) : 480, ty = near ? lim(my, H / 2 / 1.95, H - H / 2 / 1.95) : 270; cx += (tx - cx) * dt; cy += (ty - cy) * dt;
      g.setTransform(k, 0, 0, k, 0, 0); g.save(); g.translate(480, 270); g.scale(z, z); g.translate(-cx, -cy); screen(s);
      if (hit) { g.strokeStyle = '#E8A93A'; g.lineWidth = 5 * hit; g.beginPath(); g.arc(mx, my, 12 + 34 * (1 - hit), 0, 7); g.stroke(); }
      g.translate(mx, my); g.scale(1 - hit * .12, 1 - hit * .12); poly(g, [[2, 3], [2, 33], [10, 26], [16, 39], [23, 36], [17, 23], [28, 23]], '#0006'); poly(g, [[0, 0], [0, 30], [8, 23], [14, 36], [21, 33], [15, 20], [26, 20]], '#fff'); g.strokeStyle = '#101716'; g.lineWidth = 2; g.stroke(); g.restore();
      const waiting = s > WAIT[0] && s < WAIT[1], x = 838, y = 418, r = 86; g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); room(g, 'JL', x - r * 1.7, y - r, r * 3.4, r * 2); face(g, x, y - 4 + (waiting && !on.skip ? Math.sin(s * 1.5) * 5 : 0), 52, 'JL'); g.restore(); g.strokeStyle = HOST; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      if (waiting && !on.skip) { const w = ['So. How’s everybody doing?', 'Any second now.', 'It’s usually faster than this.', 'I had a dog once. Have. I have a dog.'][Math.floor((s - 9) / 6) % 4]; g.font = `400 24px ${SERIF}`; const n = g.measureText(w).width; box(g, 726 - n - 34, 462, n + 34, 46, 23, '#0a1010e8'); say(g, w, 726 - n - 17, 486, 24, BONE, 'left', 400, SERIF); }
      if (waiting && on.skip) { box(g, 38, 34, 170, 52, 26, '#0a1010e8'); poly(g, [[64, 48], [64, 72], [82, 60]], HOST); poly(g, [[84, 48], [84, 72], [102, 60]], HOST); say(g, '24 times', 114, 61, 20, BONE); }
      const long = on.skip ? END - 23 : END, now = on.skip ? (s < 9 ? s : s < 33 ? 9 + (s - 9) / 24 : s - 23) : s; clock.innerHTML = `<b>${Math.floor(now)}</b> of ${long} seconds`; $('lessonbar').style.width = now / long * 100 + '%';
    }
    // One second on the page is about three in the lesson, so nobody has to wait for real.
    const tick = n => { raf = 0; const dt = Math.min(.05, (n - was) / 1000); was = n; const waiting = t > WAIT[0] && t < WAIT[1]; t += dt * (waiting ? (on.skip ? 24 : 3) : 1.7); if (t > END + 2) t = 0; t = Math.min(t, END + 2); draw(); if (seen) raf = requestAnimationFrame(tick); };
    const still = () => { t = on.hide || on.zoom ? 7 : 37.8; draw(); };
    pick.forEach(b => { b.onclick = () => { const id = b.dataset.fix; on[id] = !on[id]; b.setAttribute('aria-pressed', on[id]); says.textContent = Object.values(on).every(Boolean) ? 'And that’s a lesson I’d watch.' : LINE[id][on[id] ? 0 : 1]; if (calm) still(); else t = { zoom: 0, hide: 2, skip: 7.6 }[id]; }; });
    new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; k = cv.width / W; if (calm) still(); else draw(); }).observe(cv);
    if (!calm) new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { was = performance.now(); raf = requestAnimationFrame(tick); } }, { threshold: .25 }).observe(cv);
  }

  // ---- Ask for it. The blocks move, the answer says what happened, and there is always a way back.
  {
    const row = $('tape'), chat = $('chat'), asks = $('asks'), back = $('undo');
    const B = { hello: ['Hello', 8, GUEST], closet: ['The closet', 15, HOST], sound: ['Sound check', 12, '#8fa39f'], clap: ['Clap first', 17, GUEST], dog: ['The dog story', 14, HOST], bye: ['Bye', 8, '#8fa39f'] };
    let order = Object.keys(B); const past = [], el = {};
    for (const id of order) { const li = document.createElement('li'); li.style.setProperty('--c', B[id][2]); li.style.flexGrow = B[id][1]; li.innerHTML = `<i></i><span>${B[id][0]}</span>`; el[id] = li; row.append(li); }
    const show = next => {
      const from = Object.fromEntries(order.map(id => [id, el[id].getBoundingClientRect()])); Object.keys(B).filter(id => !next.includes(id)).forEach(id => el[id].remove()); next.forEach(id => row.append(el[id])); order = next;
      if (!calm) for (const id of next) { const a = from[id], b = el[id].getBoundingClientRect(); el[id].animate(a ? [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scaleX(${a.width / b.width})` }, { transform: 'none' }] : [{ opacity: 0, transform: 'translateY(-40px)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,1.2,.4,1)' }); }
      $('tapelen').textContent = `${Math.round(next.reduce((n, id) => n + B[id][1], 0) / 2)} minutes`;
    };
    const talk = (who, text) => { const p = document.createElement('p'); p.className = who; p.textContent = text; chat.append(p); while (chat.children.length > 4) chat.firstChild.remove(); };
    const ASK = [
      ['Open with the dog story.', () => order[0] === 'dog' ? null : ['dog', ...order.filter(i => i !== 'dog')], 'Moved. The dog goes first now.', 'The dog is already first. Good taste.'],
      ['Lose the sound check.', () => order.includes('sound') ? order.filter(i => i !== 'sound') : null, 'Gone. I marked this one “sure.” Nobody will miss it.', 'It’s already gone. I checked twice.'],
      ['Put up a title that says she won an award.', () => null, '', 'She never says that. I only put up what’s really in the recording.']];
    ASK.forEach(([text, move, done, no]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = text; b.onclick = () => { const next = move(); talk('me', text); if (next) { past.push(order); show(next); back.disabled = false; } talk('it', next ? done : no); }; asks.append(b); });
    back.onclick = () => { if (!past.length) return; talk('me', 'Actually, put it back.'); show(past.pop()); talk('it', past.length ? 'Back one version. There’s more where that came from.' : 'Back to where we started.'); back.disabled = !past.length; };
    show(order);
  }
}
