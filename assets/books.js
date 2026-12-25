// shellborne.dev/books/: another first line, and the book whose pages turn.
{
  const $ = id => document.getElementById(id), less = matchMedia('(prefers-reduced-motion:reduce)'), calm = () => less.matches;

  // ---- A bookcase's picture loads when the case is close to the screen.
  const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('loadpic'); eye.unobserve(e.target); } }), { rootMargin: '1200px 0px' });
  document.querySelectorAll('.bay').forEach(b => eye.observe(b));

  // ---- A first line, and the book it came from.
  const another = $('another');
  if (another) {
    const all = JSON.parse($('lines').textContent), stand = $('stand'); let bag = []; const line = $('line');
    another.addEventListener('click', () => {
      if (!bag.length) bag = all.map((x, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter(i => all[i][0] !== line.textContent); // every book once before any repeats
      const [first, title, url, path, color, edge] = all[bag.pop()]; stand.classList.add('peek'); line.style.opacity = 0;
      setTimeout(() => { line.textContent = first; line.style.opacity = 1; $('which').textContent = title; $('which').href = stand.href = url; $('go').href = url + '#read'; $('opening').style.setProperty('--c', color); const b = stand.querySelector('.book'), im = b.querySelector('img'); b.style.setProperty('--edge', edge); b.querySelector('q').textContent = first; const done = () => stand.classList.remove('peek'); im.onload = done; im.onerror = done; im.src = `/books/covers/${path}.webp`; }, calm() ? 0 : 260);
    });
  }

  // ---- The reader. The words stay in the page once, for screen readers and for "One long page"; the book shows copies of
  // them poured into columns, one column a page. A turning leaf carries the page you leave on its front and the one you reach on its back.
  const text = $('text'), desk = $('desk');
  if (text && desk) {
    const reader = $('read'), GAP = 60, key = `book:${location.pathname}`, keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window: it just won't remember */ } }, kept = k => { try { return localStorage.getItem(k); } catch { return null; } };
    let W, H, IW, IH, one, total = 1, top = 0, at = 0, busy = false, settle = null, starts = [], size = +(kept('book:size') || 0) || (innerWidth < 601 ? 17 : 18);
    const under = document.createElement('i'); under.className = 'under'; desk.append(under); const title = document.querySelector('h1').textContent, names = [...text.querySelectorAll('.ch header')].map(h => h.querySelector('h2').textContent || h.querySelector('small').textContent);
    const page = cls => { const el = document.createElement('div'); el.className = `leaf ${cls}`; el.innerHTML = '<div class="runner"></div><div class="win"><div class="pour"></div></div><div class="folio"></div>'; const flow = el.querySelector('.pour'); flow.innerHTML = text.innerHTML; flow.lang = text.lang; flow.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); return { el, flow, win: el.querySelector('.win'), run: el.querySelector('.runner'), folio: el.querySelector('.folio') }; };
    const L = page('l'), R = page('r'), F = page('r f'), B = page('l b'), flip = document.createElement('div'); flip.className = 'flip'; flip.style.display = 'none'; flip.append(F.el, B.el); const curls = [F, B].map(p => { const c = document.createElement('i'); c.className = 'curl'; p.el.append(c); return c; }); desk.append(L.el, R.el, flip);
    const show = (p, n) => { const ok = n >= 0 && n < total; p.flow.style.visibility = ok ? '' : 'hidden'; p.flow.style.transform = `translateX(${-n * (IW + GAP)}px)`; const c = starts.findLastIndex(s => s <= n); p.folio.textContent = ok && n > 0 ? n : ''; p.run.textContent = ok && n > 0 && c >= 0 && !starts.includes(n) ? (n % 2 ? title : names[c]) : ''; };
    const rest = () => { if (one) show(R, at); else { show(L, at - 1); show(R, at); } flip.style.display = 'none'; const c = starts.findLastIndex(s => s <= at); document.querySelectorAll('[data-ch]').forEach((b, i) => b.setAttribute('aria-current', i === c)); const r = $('riffle'); r.max = one ? top : top / 2; r.value = one ? at : at / 2; r.setAttribute('aria-valuetext', `page ${Math.min(at, total - 1)} of ${total - 1}`); $('back').disabled = at <= 0; $('fwd').disabled = at >= top; $('where').textContent = at ? `${c >= 0 ? names[c] + ', page' : 'Page'} ${Math.min(at, total - 1)} of ${total - 1}` : `${total - 1} pages, on the house`; keep(key, at / total); };
    const place = n => Math.max(0, Math.min(top, one ? n : n + n % 2));
    const fit = () => {
      settle?.();
      const box = desk.parentElement.clientWidth, f = at / total; one = box < 820; W = one ? Math.min(box - 22, 520) : Math.min(520, (box - 30) / 2); H = Math.round(Math.max(420, Math.min(W * 1.5, innerHeight - (one ? 250 : 290)))); const px = W < 420 ? 26 : 54; IW = Math.floor(W - 2 * px); IH = H - 112; reader.style.setProperty('--size', size + 'px');
      desk.className = one ? 'desk needs-js one' : 'desk needs-js'; desk.style.width = (one ? W : 2 * W) + 'px'; desk.style.height = H + 'px'; L.el.style.display = one ? 'none' : ''; for (const p of [L, R]) p.el.style.width = W + 'px'; flip.style.width = W + 'px';
      for (const p of [L, R, F, B]) { p.win.style.cssText = `left:${px}px;top:56px;width:${IW}px;height:${IH}px`; p.flow.style.columnWidth = IW + 'px'; p.flow.style.columnGap = GAP + 'px'; p.flow.style.width = IW + 'px'; p.flow.style.transform = 'none'; }
      total = Math.max(1, Math.round((R.flow.scrollWidth + GAP) / (IW + GAP))); const x0 = R.flow.getBoundingClientRect().left; starts = [...R.flow.querySelectorAll('.ch')].map(c => Math.round((c.querySelector('header').getBoundingClientRect().left - x0) / (IW + GAP))); top = total - 1; if (!one) top += top % 2; at = place(Math.round(f * total)); rest();
    };
    const turn = dir => { // an open book shows an odd page on the left and an even one on the right, so a spread is named by its right page

      const step = one ? 1 : 2, to = at + dir * step; if (busy || to < 0 || to > top) return; if (calm()) { at = to; return rest(); } busy = true; flip.style.display = '';
      if (one) { flip.style.left = 0; flip.style.transformOrigin = '0 50%'; show(F, dir > 0 ? at : to); show(B, -1); show(R, dir > 0 ? to : at); }
      else { flip.style.left = W + 'px'; flip.style.transformOrigin = '0 50%'; if (dir > 0) { show(F, at); show(B, to - 1); show(R, to); } else { show(F, to); show(B, at - 1); show(L, to - 1); } }
      const a = [{ transform: 'rotateY(0deg)', filter: 'brightness(1)' }, { transform: 'rotateY(-88deg) skewY(-1.2deg)', filter: 'brightness(.72)' }, { transform: `rotateY(${one ? -178 : -180}deg)`, filter: 'brightness(1)' }], m = flip.animate(dir > 0 ? a : a.reverse(), { duration: one ? 480 : 640, easing: 'cubic-bezier(.45,.05,.35,1)' });
      curls.forEach(c => c.animate([{ opacity: 0, backgroundPosition: '100% 0' }, { opacity: 1, offset: .5 }, { opacity: 0, backgroundPosition: '0% 0' }], { duration: one ? 480 : 640, direction: dir > 0 ? 'normal' : 'reverse' })); flip.classList.add('lift');
      settle = () => { settle = null; m.onfinish = m.oncancel = null; m.cancel(); at = to; busy = false; rest(); }; m.onfinish = m.oncancel = () => settle?.(); // anything else that moves the book finishes this turn first
    };
    const go = n => { settle?.(); at = place(n); rest(); };
    const mode = book => { settle?.(); reader.classList.toggle('bookmode', book); $('long').setAttribute('aria-pressed', !book); if (book) fit(); };
    $('fwd').addEventListener('click', () => turn(1)); $('back').addEventListener('click', () => turn(-1)); $('riffle').addEventListener('input', e => go(+e.target.value * (one ? 1 : 2)));
    $('long').addEventListener('click', () => mode(!reader.classList.contains('bookmode'))); document.querySelectorAll('[data-ch]').forEach((b, i) => b.addEventListener('click', () => { if (reader.classList.contains('bookmode')) go(starts[i]); else $(`chapter-${i + 1}`).scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); }));
    for (const [id, d] of [['smaller', -1], ['bigger', 1]]) $(id).addEventListener('click', () => { size = Math.max(15, Math.min(26, size + d)); keep('book:size', size); reader.style.setProperty('--size', size + 'px'); if (reader.classList.contains('bookmode')) fit(); });
    let x0 = null, slid = false; desk.addEventListener('pointerdown', e => { x0 = e.clientX; slid = false; }); addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { slid = true; turn(d < 0 ? 1 : -1); } }); addEventListener('pointercancel', () => { x0 = null; });
    desk.addEventListener('click', e => { if (slid) return; const r = desk.getBoundingClientRect(); turn(e.clientX - r.left > r.width * (one ? .3 : .5) ? 1 : -1); });
    let near = false; new IntersectionObserver(e => { near = e.at(-1).isIntersecting; }, { threshold: .3 }).observe(desk);
    addEventListener('keydown', e => { if (!near || !reader.classList.contains('bookmode') || e.target.matches('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); turn(d); } });
    let wait; const size0 = () => innerWidth + (innerWidth > 900 ? 'x' + innerHeight : ''); let was = size0(); addEventListener('resize', () => { if (size0() === was) return; was = size0(); clearTimeout(wait); wait = setTimeout(() => { if (reader.classList.contains('bookmode')) fit(); }, 150); });
    const f = Math.min(1, +(kept(key) || 0)); at = f; mode(true); const first = at; document.fonts?.ready.then(() => { if (!reader.classList.contains('bookmode')) return; if (at === first && !busy) at = f * total; fit(); }); // back to your page, unless you have already turned one
  }
}
