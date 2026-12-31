// The night shift on the home page. Each of the crew has one act, and the acts touch each other: Lina's notes make the rest sway,
// Otis's letters land at Pip's door. Left alone, they take turns. Nothing runs while the scene is off the screen.
{
  const night = document.getElementById('night'), world = night?.querySelector('.world');
  if (world) {
    const $ = s => night.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)'), cv = $('.fx'), g = cv.getContext('2d'), talk = $('.talk'), said = document.getElementById('bubble'), dots = [...document.querySelectorAll('.five i')], tip = document.getElementById('tip'), rest = document.getElementById('restbtn'), bs = [...document.querySelectorAll('.cast button')], who = bs.map(b => b.querySelector('.who'));
    const LINES = [['Shh. The good part is coming.', 'I know every word. Every single one.', 'Is that a new song? Play it again.'], ['You said um. I got it.', 'I roll for a living. Ask anybody.', 'Quiet in the booth, please. That means you.'], ['Welcome aboard. Mind the wet floor.', 'No mail. I checked under the seats.', 'I do not fetch. I ferry.'], ['Did you need something clicked?', 'I would wave, but look at me.', 'Say please. I am kidding. Mostly.'], ['Lights on, third house. I see them.', 'I have been standing for six hours. Worth it.', 'Knock once. We are not animals. Well.']], turn = [0, 0, 0, 0, 0];
    const HUE = ['#F08A70', '#D8B26A', '#5FC9D6', '#FFA43A', '#C5DC7A'], dee = new Dee(document.getElementById('dee'), 'idle'), rnd = (a, b) => a + Math.random() * (b - a), ease = k => 1 - (1 - k) ** 3;
    let W = 0, H = 0, bits = [], raf = 0, seen = false, mostly = false, touched = -1e9, next = 0, resting = false, party = false, busy = 0, timers = [];
    const later = (ms, f) => timers.push(setTimeout(f, ms)), size = () => { const d = Math.min(1.5, devicePixelRatio || 1); W = world.clientWidth; H = world.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
    new ResizeObserver(size).observe(world); size();
    // A point on somebody, in the world's own pixels: 0 to 1 across and down.
    const at = (el, x, y) => { const a = el.getBoundingClientRect(), o = world.getBoundingClientRect(); return [a.x - o.x + a.width * x, a.y - o.y + a.height * y]; };
    const wire = (x, k) => 92 + k * 13 + 4 * 34 * (x / W) * (1 - x / W); // the same curve as the five wires in the page
    const again = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

    const draw = {
      note(b, t) { // out of the beak, up to the staff, then along it
        const k = Math.min(1, t / .8), e = ease(k); let x, y; if (k < 1) { x = b.x + (b.wx - b.x) * e; y = b.y + (wire(b.wx, b.k) - b.y) * e - Math.sin(k * 3.14) * 46; } else { x = b.wx + (t - .8) * b.v; y = wire(x, b.k) + Math.sin(t * 7 + b.k) * 2.5; }
        g.globalAlpha = Math.min(1, t * 5, Math.max(0, (W + 20 - x) / 90)); g.translate(x, y); g.rotate(Math.sin(t * 5 + b.k) * .13); g.shadowColor = b.c; g.shadowBlur = 14; g.fillStyle = g.strokeStyle = b.c; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 9, 6.6, -.35, 0, 7); g.fill(); g.beginPath(); g.moveTo(7.500, -2); g.lineTo(7.500, -33); if (b.two) { g.lineTo(28, -38); g.lineTo(28, -7); } else g.quadraticCurveTo(10, -22, 19, -18); g.stroke(); if (b.two) { g.beginPath(); g.ellipse(20.500, -5, 9, 6.600, -.35, 0, 7); g.fill(); } return x < W + 20;
      },
      word(b, t) { // into the machine whole, out of it in two halves
        g.font = '600 17px ui-monospace,Menlo,monospace'; const w = g.measureText(b.s).width + 22, k = t / .75, chip = (x, y, a, side) => { g.save(); g.translate(x, y); g.rotate(a); if (side) { g.beginPath(); g.rect(side < 0 ? -w : 0, -30, w, 60); g.clip(); } g.fillStyle = '#8f2b3e'; g.beginPath(); g.roundRect(-w / 2, -15, w, 30, 8); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(b.s, 0, 6); g.restore(); };
        if (k < 1) { chip(b.x + (b.tx - b.x) * k, b.y + (b.ty - b.y) * k - Math.sin(k * 3.14) * 88, Math.sin(k * 6) * .2, 0); return true; }
        const q = t - .75; if (q < .14) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(b.tx + 20, b.ty - 44); g.lineTo(b.tx - 20, b.ty + 44); g.stroke(); } g.globalAlpha = Math.max(0, 1 - q / 1.2); for (const s of [-1, 1]) chip(b.tx + s * q * 95, b.ty - q * 120 + q * q * 330, s * q * 2.4, s); return q < 1.2;
      },
      mail(b, t) {
        const k = Math.min(1, t / b.d), x = b.x + (b.tx - b.x) * k, y = b.y + (b.ty - b.y) * k - Math.sin(k * 3.14) * b.up; g.globalAlpha = Math.min(1, (1 - k) * 9); g.translate(x, y); g.rotate(k * 12.566 * b.spin); g.shadowColor = '#0008'; g.shadowBlur = 8; g.fillStyle = '#FBF1DF'; g.beginPath(); g.roundRect(-18, -12, 36, 24, 3); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#b99a74'; g.lineWidth = 1.500; g.beginPath(); g.moveTo(-17, -11); g.lineTo(0, 3); g.lineTo(17, -11); g.stroke(); g.fillStyle = '#d4532f'; g.beginPath(); g.arc(0, 3, 4, 0, 7); g.fill(); return k < 1;
      },
      puff(b, t) { const k = t / .7; g.globalAlpha = Math.max(0, .5 * (1 - k)); g.fillStyle = '#e9c9a8'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(b.x + s * (24 + ease(k) * (30 + i * 22)), b.y - i * 3 * k * 4, 11 - i * 1.500 + k * 7, 0, 7); g.fill(); } return k < 1; },
      drop(b, t) { g.globalAlpha = Math.max(0, 1 - t); g.fillStyle = '#bdeef5'; g.beginPath(); g.arc(b.x + b.vx * t, b.y + b.vy * t + 420 * t * t, 3.500, 0, 7); g.fill(); return t < 1; },
      spark(b, t) { const k = t / 1.5; if (k >= 1) return false; g.globalAlpha = Math.max(0, 1 - k); g.fillStyle = b.c; g.shadowColor = b.c; g.shadowBlur = 10; const r = ease(Math.min(1, k * 1.3)) * b.r; g.beginPath(); g.arc(b.x + Math.cos(b.a) * r, b.y + Math.sin(b.a) * r + 70 * k * k, 3 * (1 - k) + 1, 0, 7); g.fill(); return k < 1; },
    };
    const loop = ms => { raf = 0; g.clearRect(0, 0, W, H); const now = ms / 1000; bits = bits.filter(b => { b.t0 ??= now + (b.wait || 0); const t = now - b.t0; if (t < 0) return true; g.save(); const on = draw[b.kind](b, t); g.restore(); return on; }); if (bits.length && seen) raf = requestAnimationFrame(loop); else { bits = []; g.clearRect(0, 0, W, H); } };
    const add = (...b) => { bits.push(...b); raf ||= requestAnimationFrame(loop); };

    const say = (i, s) => { clearTimeout(say.d); if (i === 3 && !calm.matches && !who[3].classList.contains('jump')) { talk.classList.remove('up'); say.d = setTimeout(() => speak(i, s), 5000); } else speak(i, s); }; // Dee is busy flying, and talks after landing
    const speak = (i, s) => { talk.textContent = s; const [x] = at(bs[i], .5, 0), m = talk.offsetWidth / 2 + 14; const L = night.scrollLeft, at2 = Math.max(L + m, Math.min(L + night.clientWidth - m, x)); talk.style.left = at2 + 'px'; talk.style.setProperty('--tail', Math.max(-m + 40, Math.min(m - 40, x - at2)) + 'px'); again(talk, 'up'); clearTimeout(say.t); say.t = setTimeout(() => talk.classList.remove('up'), 2900); };
    const ACT = [
      () => { const [x, y] = at(who[0], .95, .18); for (let i = 0; i < 9; i++) add({ kind: 'note', x, y, k: i * 2 % 5, wx: x + 60 + i * 9, v: rnd(210, 260), c: HUE[i % 5], two: i % 3 === 2, wait: i * .27 }); who.forEach((w, i) => i && later(700 + i * 260, () => { if (!w.classList.contains('jump')) again(w, 'sway'); })); },
      () => { const [x, y] = at(who[1], .88, .2), [tx, ty] = at($('.booth'), .5, .04); ['um', 'uh', 'like', 'you know', 'so, um'].forEach((s, i) => add({ kind: 'word', s, x, y, tx, ty: ty - 8, wait: i * .5 })); later(600, () => again($('.booth'), 'run')); },
      () => { const [x, y] = at(who[2], .5, .45), [tx, ty] = at($('.home2'), .5, .8); for (let i = 0; i < 4; i++) add({ kind: 'mail', x, y, tx, ty, d: 1.7, up: 190 + i * 34, spin: i % 2 ? .5 : -.5, wait: i * .34 }); for (let i = 0; i < 16; i++) add({ kind: 'drop', x: x + rnd(-50, 50), y: H - 128, vx: rnd(-90, 90), vy: rnd(-260, -120), wait: rnd(0, .3) }); again($('.boat'), 'sail'); later(2300, () => { again(who[4], 'hop'); $('.home2').classList.add('lit'); }); later(6500, () => $('.home2').classList.remove('lit')); },
      () => { if (who[3].classList.contains('jump')) return; dee.set('working'); again(who[3], 'jump'); later(1300, () => dee.set('listening')); later(4900, () => { dee.set('done'); dee.poke(); const [x] = at(bs[3], .5, 0); add({ kind: 'puff', x, y: H - 126 }); }); later(6600, () => { who[3].classList.remove('jump'); dee.set('idle'); }); },
      () => { again($('.beam'), 'go'); later(1500, () => $('.home2').classList.add('lit')); later(5600, () => $('.home2').classList.remove('lit')); },
    ];
    const act = i => { if (calm.matches) $('.home2').classList.toggle('lit', i === 4); else ACT[i](); };
    const boom = () => { for (let n = 0; n < 7; n++) { const x = W * rnd(.1, .9), y = rnd(80, 230), c = HUE[n % 5], r = rnd(60, 120); for (let i = 0; i < 26; i++) add({ kind: 'spark', x, y, a: i / 26 * 6.283, r: r * rnd(.8, 1.1), c, wait: n * .3 }); } };
    const asleep = () => { party = false; dots.forEach(d => d.classList.remove('on')); tip.textContent = 'Tap one of them. Wake all five and see what happens.'; };
    const everyone = () => { party = true; touched = performance.now(); later(8200, asleep); if (calm.matches) { said.textContent = tip.textContent = 'That’s everybody. Good shift.'; $('.home2').classList.add('lit'); return; } [0, 1, 2, 3, 4].forEach(i => later(i * 420, () => act(i))); later(1500, boom); tip.textContent = said.textContent = 'That’s everybody. Good shift.'; };
    const wake = i => { if (party) return; dots[i].classList.add('on'); if (dots.every(d => d.classList.contains('on'))) { party = true; later(1700, everyone); } else tip.textContent = `${dots.filter(d => !d.classList.contains('on')).length} still napping.`; };

    // Resting puts everything back where it lives; tapping anybody wakes them all.
    const nap = on => {
      resting = on; night.classList.toggle('rest', on); rest.setAttribute('aria-pressed', on); if (!on) return dee.set('idle');
      timers.forEach(clearTimeout); clearTimeout(say.d); clearTimeout(say.t); timers = []; bits = []; asleep(); who.forEach(w => w.classList.remove('jump', 'sway', 'hop')); dee.set('sleeping');
      for (const [s, c] of [['.boat', 'sail'], ['.booth', 'run'], ['.beam', 'go'], ['.home2', 'lit'], ['.talk', 'up']]) $(s).classList.remove(c);
    };
    bs.forEach((b, i) => b.addEventListener('click', () => { if (resting) nap(false); touched = performance.now(); const s = LINES[i][turn[i]++ % 3]; say(i, s); said.textContent = `${b.querySelector('b').textContent}: “${s}”`; if (!calm.matches && i !== 3) again(who[i], 'hop'); act(i); wake(i); }));
    who.forEach(w => w.addEventListener('animationend', e => { if (e.target === w) w.classList.remove('hop', 'sway'); }));
    document.getElementById('allbtn').onclick = () => { if (resting) nap(false); if (party) return; dots.forEach(d => d.classList.add('on')); everyone(); };
    rest.onclick = () => nap(!resting);
    world.addEventListener('pointermove', e => { if (!calm.matches) world.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)); }, { passive: true });
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; mostly = e.at(-1).intersectionRatio >= .3; }, { threshold: [0, .3] }).observe(night);
    // Left alone, they take turns.
    setInterval(() => { if (!mostly || performance.now() < busy || document.hidden || calm.matches || resting || document.documentElement.classList.contains('hold') || performance.now() - touched < 9000) return; const i = [0, 3, 1, 4, 2][next++ % 5]; if (timers.length > 80) timers = timers.slice(-40); const [x] = at(bs[i], .5, 0); if (x < night.scrollLeft || x > night.scrollLeft + night.clientWidth) return; say(i, LINES[i][turn[i]++ % 3]); act(i); if (i === 3) busy = performance.now() + 8000; }, 5600);
  }
}
