// shellborne.dev/courses/: pick a volume, turn the pages of a real lesson, sit five questions against the clock.
{
  const $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)');
  document.documentElement.classList.add('js');

  // Tabs by mouse, arrows, Home and End. `show` gets the new place and the old one.
  const tabs = (list, show) => {
    let now = 0;
    const pick = i => { if (i === now) return; const was = now; now = i; list.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; }); show(i, was); };
    list.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', ev => { const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key], to = ev.key === 'Home' ? 0 : ev.key === 'End' ? list.length - 1 : d ? (i + d + list.length) % list.length : -1; if (to < 0) return; ev.preventDefault(); list[to].focus(); pick(to); });
    });
    return pick;
  };

  // ---- The volumes
  const vols = all('.vol'), choose = tabs(all('.picks [role=tab]'), (i, was) => { vols[was].classList.remove('on', 'new'); vols[i].classList.add('on', 'new'); });
  const byName = () => { const i = vols.findIndex(v => '#' + v.id === location.hash); if (i >= 0) { choose(i); $('volumes').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } };
  all('.five a').forEach((a, i) => a.addEventListener('click', ev => { if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return; ev.preventDefault(); history.replaceState(null, '', a.hash); choose(i); $('volumes').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); all('.picks [role=tab]')[i].focus({ preventScroll: true }); }));
  addEventListener('hashchange', byName); if (location.hash) byName();

  // ---- The open lesson: the page you leave is on the front of the turning leaf, the one you reach is on its back.
  const spreads = all('.spread'), tome = document.querySelector('.folio-book'); let flying = null;
  tabs(all('.marks [role=tab]'), (i, was) => {
    flying?.();
    const old = spreads[was], next = spreads[i], fwd = i > was, flat = calm.matches || innerWidth <= 860;
    if (flat) { old.classList.remove('on'); next.classList.add('on'); return; }
    const copy = (s, side) => { const c = s.querySelector('.leaf.' + side).cloneNode(true); c.inert = true; all('[id]', c).forEach(x => x.removeAttribute('id')); all('[name]', c).forEach(x => x.removeAttribute('name')); return c; };
    const flap = document.createElement('div'); flap.className = 'flap'; flap.setAttribute('aria-hidden', 'true'); flap.append(copy(fwd ? old : next, 'r'), copy(fwd ? next : old, 'l'));
    const still = copy(old, fwd ? 'l' : 'r'); still.style.cssText = `position:absolute;top:0;bottom:0;width:50%;z-index:4;${fwd ? 'left' : 'right'}:0`; still.setAttribute('aria-hidden', 'true'); // the half that stays until the leaf lands on it
    old.classList.remove('on'); next.classList.add('on'); tome.append(still, flap);
    const turn = flap.animate([{ transform: 'rotateY(0)', filter: 'brightness(1)' }, { transform: 'rotateY(-90deg)', filter: 'brightness(.6)' }, { transform: 'rotateY(-180deg)', filter: 'brightness(1)' }], { duration: 680, easing: 'cubic-bezier(.45,.05,.35,1)', direction: fwd ? 'normal' : 'reverse', fill: 'both' });
    flying = () => { flying = null; turn.onfinish = null; turn.cancel(); flap.remove(); still.remove(); }; turn.onfinish = () => flying?.();
  });
  const gloss = document.querySelector('.gloss'), words = all('.spread .term');
  words.forEach(w => { const say = () => { words.forEach(x => x.classList.toggle('on', x === w)); gloss.textContent = w.dataset.say; }; for (const k of ['pointerenter', 'focus', 'click']) w.addEventListener(k, say); });
  const big = $('big'), bigPic = big.querySelector('img');
  all('.plate').forEach(p => p.addEventListener('click', () => { bigPic.src = p.dataset.full; bigPic.alt = p.querySelector('img').alt; big.showModal(); }));
  $('shut').addEventListener('click', () => big.close()); big.addEventListener('click', ev => { if (ev.target === big) big.close(); });

  // ---- The exam. The clock starts with the first thing you do and stops with the last answer.
  const asks = all('.ask'), boxes = all('.grid5 button'), next = $('next'), flag = $('flag'), clock = $('clock'), hand = document.querySelector('.hand'), score = document.querySelector('.score'), result = document.querySelector('.result'), said = asks.map(() => null), said2 = asks.map(() => ''), flagged = asks.map(() => false);
  const END = ['Zero. Honestly, that takes talent.', 'One. Everybody starts somewhere.', 'Two. Read the reasons, then go again.', 'Three. You’re over halfway.', 'Four. So close.', 'All five. Go try a harder paper.'];
  let at = 0, t0 = 0, frame = 0, spent = 0;
  const tick = () => { spent = (performance.now() - t0) / 1000; hand.style.setProperty('--s', calm.matches ? Math.floor(spent) : Math.floor(spent * 5) / 5); const t = `${Math.floor(spent / 60)}:${String(Math.floor(spent % 60)).padStart(2, '0')}`; if (clock.value !== t) clock.value = t; };
  const start = () => { if (t0) return; t0 = performance.now(); frame = setInterval(tick, calm.matches ? 1000 : 200); };
  const left = () => said.indexOf(null), done = () => left() < 0;
  const paint = () => {
    asks.forEach((a, n) => a.classList.toggle('on', n === at)); result.hidden = at >= 0; $('count').textContent = at < 0 ? 'Your result' : `Question ${at + 1} of ${asks.length}`; flag.hidden = at < 0;
    if (at >= 0) { flag.setAttribute('aria-pressed', flagged[at]); flag.textContent = flagged[at] ? 'Flagged' : 'Flag it'; }
    boxes.forEach((b, n) => { b.setAttribute('aria-current', n === at); b.className = [said[n] === null ? '' : said[n] ? 'good' : 'bad', flagged[n] ? 'flagged' : ''].join(' ').trim(); b.setAttribute('aria-label', `Question ${n + 1}${said[n] === null ? '' : said[n] ? ', right' : ', wrong'}${flagged[n] ? ', flagged' : ''}`); });
    score.textContent = at < 0 ? '' : said2[at]; next.disabled = at >= 0 && said[at] === null; next.textContent = at < 0 ? 'Start over' : done() ? 'See your result' : 'Next question';
  };
  const finish = () => {
    const good = said.filter(Boolean).length, missed = asks.filter((a, n) => !said[n]).map(a => a.dataset.name); at = -1;
    const h = document.createElement('h3'), p = document.createElement('p'), ul = document.createElement('ul'); h.tabIndex = -1; h.textContent = `${good} of ${asks.length}, in ${clock.value}`; p.textContent = END[good] + (missed.length ? ` The real one would now send you to ${missed.length === 1 ? missed[0] : 'your weakest area'}.` : '');
    asks.forEach((a, n) => { const li = document.createElement('li'), b = document.createElement('b'); li.className = said[n] ? '' : 'bad'; li.append(a.dataset.name); b.textContent = said[n] ? 'Right' : 'Missed'; li.append(b); ul.append(li); });
    result.replaceChildren(h, p, ul); paint(); h.focus({ preventScroll: true });
  };
  const answer = i => {
    if (at < 0 || said[at] !== null) return; start(); const a = asks[at], bs = all('button', a), right = +a.dataset.right, ok = i === right;
    said[at] = ok; bs.forEach(b => { b.disabled = true; }); bs[right].classList.add('yes'); if (!ok) bs[i].classList.add('no');
    said2[at] = `${ok ? 'Right.' : `It’s ${'ABC'[right]}.`} ${a.dataset.why}`; if (done()) { tick(); clearInterval(frame); } paint(); next.focus({ preventScroll: true });
  };
  asks.forEach((a, n) => all('button', a).forEach((b, i) => b.addEventListener('click', () => { if (n === at) answer(i); })));
  boxes.forEach((b, n) => b.addEventListener('click', () => { start(); at = n; paint(); }));
  flag.addEventListener('click', () => { start(); flagged[at] = !flagged[at]; paint(); });
  next.addEventListener('click', () => {
    if (at < 0) { said.fill(null); said2.fill(''); flagged.fill(false); all('.ask button').forEach(b => { b.disabled = false; b.className = ''; }); clearInterval(frame); t0 = 0; clock.value = '0:00'; hand.style.setProperty('--s', 0); at = 0; paint(); all('button', asks[0])[0].focus({ preventScroll: true }); return; }
    if (done()) { finish(); return; } do at = (at + 1) % asks.length; while (said[at] !== null); paint(); all('button', asks[at])[0].focus({ preventScroll: true });
  });
  document.querySelector('.sheet').addEventListener('keydown', ev => { const i = 'abc'.indexOf(ev.key.toLowerCase()); if (i >= 0 && ev.key.length === 1 && !ev.metaKey && !ev.ctrlKey && !ev.altKey) { ev.preventDefault(); answer(i); } });
  paint();
}
