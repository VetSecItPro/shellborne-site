// Two demos. Sneak a lie past the lamp, and run the dress rehearsal: 300 made-up stories, 605 letters, nobody written to twice.
{
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, nap = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const LIES = [
    ['You won Plumber of the Year.', 'Says who? It isn’t on their page, and it isn’t on the map.'],
    ['I called you twice last week.', 'No, you didn’t. There’s no call written down.'],
    ['Your contact page says you answer the same day.', 'True. Contact page, saved on Tuesday. Go ahead.', 1],
    ['You’re losing $4,000 a month.', 'Lovely number. Where did it come from?'],
    ['Everybody in town loves you.', 'Everybody? Show me one.'],
    ['Your rival answers in ten minutes.', 'Nobody timed a rival.']];
  const box = document.getElementById('sneak'), sheet = box.querySelector('.slip'), line = box.querySelector('.slip p'), stamp = box.querySelector('.stamp'), says = document.getElementById('sneaksay'), list = box.querySelector('.tries'), heap = box.querySelector('.heap'); let turn = 0; const tried = new Set();
  list.replaceChildren(...LIES.map(([text, why, ok], k) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = text;
    b.onclick = async () => {
      const my = ++turn; list.querySelectorAll('.btn').forEach(x => x.setAttribute('aria-pressed', x === b)); box.classList.remove('ok', 'no'); box.classList.add('in'); line.textContent = text; stamp.textContent = ok ? 'go ahead' : 'says who?'; says.textContent = 'Reading...';
      sheet.style.animation = 'none'; void sheet.offsetWidth; sheet.style.animation = ''; await nap(1250); if (my !== turn) return;
      box.classList.add(ok ? 'ok' : 'no'); says.textContent = why; if (!ok && !tried.has(k)) { tried.add(k); const i = document.createElement('i'); i.style.setProperty('--r', (k * 37 % 50 - 25) + 'deg'); i.style.setProperty('--x', (k * 23 % 44) + 'px'); heap.append(i); }
      if (tried.size === LIES.length - 1 && !ok) says.textContent = why + ' That’s all five. Nice try, though.';
    }; return b;
  }));

  const cv = document.getElementById('town'), g = cv.getContext('2d'), go = document.getElementById('runit'), out = document.getElementById('townsay'), ALL = 605, SPAN = 6400;
  const rnd = n => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
  // Up to three letters a house: the first one, and two follow-ups at most. The counts add up to 605.
  const want = Array.from({ length: 300 }, (_, k) => 1 + Math.floor(rnd(k) * 3)); for (let k = 0, d = ALL - want.reduce((a, b) => a + b); d; k = (k + 7) % 300) { const s = Math.sign(d); if (want[k] + s >= 1 && want[k] + s <= 3) { want[k] += s; d -= s; } }
  const post = want.flatMap((n, k) => Array.from({ length: n }, (_, j) => ({ k, j, o: rnd(k * 3 + j) * .5 + j * .25 }))).sort((a, b) => a.o - b.o).map((p, i) => ({ ...p, at: i / ALL * SPAN }));
  let COLS = 25, ROWS = 12, W = 0, H = 0, t0 = 0, raf = 0, ran = false; const spot = k => [W * (.045 + (k % COLS) / COLS * .925 + ((k / COLS | 0) % 2) * .012), H * (.235 + (k / COLS | 0) / ROWS * .8)];
  function house(x, y, s, n) {
    g.fillStyle = n ? '#3d3f63' : '#25263f'; g.fillRect(x - s * .5, y - s * .55, s, s * .75); g.fillStyle = n ? '#7b5748' : '#33293a'; g.beginPath(); g.moveTo(x - s * .66, y - s * .5); g.lineTo(x, y - s * 1.08); g.lineTo(x + s * .66, y - s * .5); g.fill();
    if (n) { g.fillStyle = '#F6D27A'; g.globalAlpha = .16; g.beginPath(); g.ellipse(x, y + s * .22, s * .62, s * .13, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    for (let j = 0; j < 3; j++) { g.fillStyle = j < n ? '#FFD98A' : '#15162a'; g.fillRect(x - s * .38 + j * s * .29, y - s * .34, s * .19, s * .26); }
  }
  function draw(now) {
    raf = 0; if (!W) return; const t = ran ? now - t0 : -1, got = new Array(300).fill(0), s = Math.min(W / COLS * .5, H / ROWS * .56); let done = 0; const air = [];
    for (const p of post) { const q = (t - p.at) / 620; if (q >= 1) { got[p.k]++; done++; } else if (q > 0) air.push([p, q]); }
    g.fillStyle = '#0d0f20'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff0b'; for (let r = 0; r < ROWS; r++) g.fillRect(0, spot(r * COLS)[1] + s * .2, W, s * .1);
    got.forEach((n, k) => house(...spot(k), s, n));
    air.forEach(([p, q]) => { const [x, y] = spot(p.k), e = 1 - (1 - q) ** 2, X = W * .5 + (x - W * .5) * e, Y = H * .04 + (y - s * .3 - H * .04) * e - Math.sin(q * Math.PI) * H * .08, w = s * .62; g.fillStyle = '#F3E7C4'; g.fillRect(X - w / 2, Y - w * .33, w, w * .66); g.strokeStyle = '#8f7d55'; g.lineWidth = w * .07; g.beginPath(); g.moveTo(X - w / 2, Y - w * .33); g.lineTo(X, Y + w * .05); g.lineTo(X + w / 2, Y - w * .33); g.stroke(); });
    cv.nextElementSibling.innerHTML = `<b>${done}</b> letters <b>0</b> sent twice`;
    if (ran && done < ALL) raf = requestAnimationFrame(draw); else if (ran) { out.textContent = '300 stories, 605 letters, nobody written to twice. Nobody real got one, either.'; go.textContent = 'Run it again'; }
  }
  go.onclick = () => { ran = true; t0 = calm ? -1e6 : performance.now(); out.textContent = 'Places, everybody.'; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = cv.width = r.width * d; H = cv.height = r.height * d; [COLS, ROWS] = r.width < 480 ? [15, 20] : [25, 12]; if (!raf) raf = requestAnimationFrame(draw); }).observe(cv);
  const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eye.disconnect(); if (!ran) go.click(); } }, { threshold: .6 }); eye.observe(cv);
}
