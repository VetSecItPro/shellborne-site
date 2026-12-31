/* The words light up as you reach them, the cards wake up, the numbers count, and the certificate takes your name. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, all = s => [...document.querySelectorAll(s)];
  const once = (list, f, at = .35) => { const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { eye.unobserve(e.target); f(e.target); } }), { threshold: at }); list.forEach(x => eye.observe(x)); };
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', () => location.reload());

  if (!calm) { const heads = all('main h1,main .v>h2,main .two h2'); heads.forEach(h => { h.replaceChildren(...h.textContent.split(' ').flatMap((w, n) => { const x = document.createElement('span'); x.className = 'w'; x.style.setProperty('--n', n); x.textContent = w; return n ? [' ', x] : [x]; })); h.classList.add('sing'); }); once(heads, h => h.classList.add('lit'), .8); }
  const story = document.querySelector('.moment'), words = all('.moment p').flatMap(p => { p.innerHTML = p.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); return [...p.children]; });
  const read = () => { const r = story.getBoundingClientRect(), k = calm ? 1 : (innerHeight * .82 - r.top) / (r.height * .8 + innerHeight * .12); words.forEach((w, i) => w.classList.toggle('on', i / words.length < k)); };
  addEventListener('scroll', read, { passive: true }); read();

  const cards = all('.card'), asks = all('.asks button'); once(cards, c => c.classList.add('awake'), .3); once(all('.beat'), b => b.classList.add('awake'), .4);
  asks.forEach(b => b.onclick = () => { const same = b.getAttribute('aria-pressed') === 'true'; asks.forEach(x => x.setAttribute('aria-pressed', x === b && !same)); const id = same ? '' : b.dataset.id; document.querySelector('.cards').classList.toggle('picking', !!id); cards.forEach(c => c.classList.toggle('yours', c.id === id)); });
  if (!calm && matchMedia('(hover:hover)').matches) all('.card,.paper').forEach(c => { const m = c.matches('.paper') ? 9 : 5; c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.setProperty('--ry', x * m + 'deg'); c.style.setProperty('--rx', -y * m + 'deg'); c.style.setProperty('--mx', (x + .5) * 100 + '%'); c.style.setProperty('--my', (y + .5) * 100 + '%'); }); c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); }); });

  if (!calm) once(all('.count b'), b => { const n = +b.dataset.n, end = b.textContent, t0 = performance.now(), run = t => { const k = Math.min(1, (t - t0) / 1500); b.textContent = k < 1 ? Math.round(n * (1 - (1 - k) ** 4)).toLocaleString('en-US') : end; if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }, .8);

  const name = document.querySelector('#yourname'), on = document.querySelector('#onpaper'), paper = document.querySelector('.paper'); let wait;
  name.addEventListener('input', () => { const v = name.value.trim(); on.textContent = v || 'Your name here'; on.style.fontSize = v.length > 22 ? '27px' : ''; paper.classList.remove('sealed'); clearTimeout(wait); if (v) wait = setTimeout(() => paper.classList.add('sealed'), 550); });
  all('.which button').forEach((b, _n, bs) => b.onclick = () => { bs.forEach(x => x.setAttribute('aria-pressed', x === b)); document.querySelector('#paperfor').textContent = b.dataset.name; document.querySelector('#paperhours').textContent = b.dataset.hours; paper.style.setProperty('--c', b.style.getPropertyValue('--c')); if (name.value.trim()) { paper.classList.remove('sealed'); void paper.offsetWidth; paper.classList.add('sealed'); } });
})();
