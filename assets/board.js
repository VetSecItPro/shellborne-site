// The split-flap board on the home page. It runs through what I do once, then waits; pointing at one of the six flips it there.
{
  const board = document.getElementById('board'), tiles = [...document.querySelectorAll('.me li')], N = 14;
  if (board) {
    const calm = matchMedia('(prefers-reduced-motion:reduce)'), AZ = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ.', words = tiles.map(t => t.querySelector('b').textContent.toUpperCase()), colors = tiles.map(t => t.style.getPropertyValue('--c'));
    const cells = [...board.children].map(c => { const now = c.textContent || ' '; c.innerHTML = '<i class="u"></i><i class="d"></i><i class="f"></i><i class="g"></i>'; const [u, d, f, g] = c.children; for (const x of [u, d, f, g]) x.textContent = now; return { c, u, d, f, g, now, run: 0 }; });
    const step = (x, to) => new Promise(done => { x.u.textContent = x.g.textContent = to; x.f.textContent = x.d.textContent = x.now; x.now = to; x.c.classList.add('go'); const t = { duration: 46, fill: 'both' }; x.f.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], { ...t, easing: 'ease-in' }); x.g.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }], { ...t, delay: 46, easing: 'ease-out' }).onfinish = () => { x.d.textContent = to; x.c.classList.remove('go'); done(); }; });
    const flip = async (x, to, wait) => { const run = ++x.run; await new Promise(r => setTimeout(r, wait)); await x.turn; if (run !== x.run) return; const from = AZ.indexOf(x.now), end = AZ.indexOf(to), way = Math.min(7, (end - from + AZ.length) % AZ.length); for (let k = way - 1; k >= 0 && run === x.run; k--) await (x.turn = step(x, end < 0 ? to : AZ[(end - k + AZ.length) % AZ.length])); };
    let at = -1, timer = 0;
    const show = i => { if (i === at) return; at = i; const w = words[i].slice(0, N).padEnd(N); board.style.setProperty('--c', colors[i]); tiles.forEach((t, k) => t.classList.toggle('on', k === i)); cells.forEach((x, k) => { if (calm.matches) { x.run++; for (const e of [x.u, x.d, x.f, x.g]) e.textContent = w[k]; x.now = w[k]; } else flip(x, w[k], k * 34); }); };
    const stop = () => { clearInterval(timer); timer = 0; };
    tiles.forEach((t, i) => { t.addEventListener('pointerenter', () => { stop(); show(i); }); t.addEventListener('focusin', () => { stop(); show(i); }); });
    // Move along the row and the view behind each window shifts a little, the way it does from a seat.
    const row = tiles[0]?.parentElement; if (row && !calm.matches) row.addEventListener('pointermove', e => { const r = row.getBoundingClientRect(); row.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); row.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)); });
    board.addEventListener('click', () => { stop(); show((at + 1) % words.length); });
    if (!calm.matches) setTimeout(() => { let n = 0; const next = () => { if (document.documentElement.classList.contains('hold') || n >= words.length) return stop(); show(n++); }; if (at < 0) { next(); timer = setInterval(next, 2600); } }, 1300);
  }
}
