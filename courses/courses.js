// The board: pick a book, the eraser goes across, the next course is written up. The paper: five questions, circled in pencil.
{
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), tabs = [...document.querySelectorAll('[role=tab]')], panels = [...document.querySelectorAll('.panel')], rub = document.querySelector('.eraser');
  document.documentElement.classList.add('js');
  let now = 0, timer = 0;
  const write = p => { p.classList.remove('write'); void p.offsetWidth; p.classList.add('write'); };
  const pick = i => {
    if (i === now) return; const old = panels[now], next = panels[i]; now = i; clearTimeout(timer);
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
    panels.forEach(p => p.classList.remove('on', 'off', 'write'));
    if (calm.matches) { next.classList.add('on'); return; }
    old.classList.add('off'); rub.classList.remove('go'); void rub.offsetWidth; rub.classList.add('go');
    timer = setTimeout(() => { old.classList.remove('off'); next.classList.add('on'); write(next); }, 600);
  };
  tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (i + d + tabs.length) % tabs.length : -1; if (to < 0) return; e.preventDefault(); tabs[to].focus(); pick(to); }; });
  // The board holds the height of its tallest course, so nothing below it jumps.
  const slate = document.querySelector('.slate'), fit = () => { slate.style.minHeight = ''; let h = 0; panels.forEach(p => { p.style.display = 'grid'; h = Math.max(h, p.offsetHeight); p.style.display = ''; }); slate.style.minHeight = h + 'px'; };
  document.fonts.ready.then(fit); let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; fit(); } });
  if (!calm.matches) new IntersectionObserver((es, o) => { if (es.at(-1).isIntersecting) { o.disconnect(); write(panels[now]); } }, { threshold: .3 }).observe(slate);

  const asks = [...document.querySelectorAll('.ask')], pips = [...document.querySelectorAll('.pips i')], next = document.getElementById('next'), score = document.querySelector('.score'), pencil = document.querySelector('.pencil');
  let at = 0, good = 0;
  const END = ['Zero. Honestly, that takes talent. Start with Security+.', 'One. Everybody starts somewhere.', 'Two. Read the reasons, then go again.', 'Three. You’re over halfway.', 'Four. So close.', 'All five. You may be ready for a harder paper.'];
  asks.forEach((a, n) => { const bs = [...a.querySelectorAll('button')], right = +a.dataset.right; bs.forEach((b, i) => b.onclick = () => {
    bs.forEach(x => { x.disabled = true; }); b.classList.add('mine'); bs[right].classList.add('yes'); const ok = i === right; good += ok; pips[n].className = ok ? 'good' : 'bad';
    pencil.classList.remove('go'); void pencil.offsetWidth; pencil.classList.add('go'); score.classList.toggle('no', !ok);
    score.textContent = `${ok ? 'Right.' : `It’s ${'ABC'[right]}.`} ${a.dataset.why}${n === asks.length - 1 ? ` ${END[good]}` : ''}`;
    next.disabled = false; next.textContent = n === asks.length - 1 ? 'Start over' : 'Next question'; next.focus({ preventScroll: true });
  }); });
  next.onclick = () => {
    const over = at === asks.length - 1; asks[at].classList.remove('on'); at = over ? 0 : at + 1; next.disabled = true; score.textContent = '';
    if (over) { good = 0; pips.forEach(p => { p.className = ''; }); next.textContent = 'Next question'; asks.forEach(a => { a.querySelectorAll('button').forEach(b => { b.disabled = false; b.className = ''; }); }); }
    asks[at].classList.add('on'); asks[at].querySelector('button').focus({ preventScroll: true });
  };
}
