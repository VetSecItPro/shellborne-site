// shellborne.dev/music/: one turntable per page, the crate, the song finder and the French switch.
{
  const $ = id => document.getElementById(id), less = matchMedia('(prefers-reduced-motion:reduce)'), calm = less.matches;
  less.addEventListener('change', () => location.reload()); // switched while the page is open: start over in the right mode
  const mod = (n, m) => ((n % m) + m) % m;

  // ---- The turntable: the sound is one short file, the words are timed against it.
  const deck = $('deck'), sung = $('sung'), play = $('play');
  if (deck) {
    const song = new Audio(), stage = $('jacket') || deck, idle = play.textContent; let path = deck.dataset.path, title = sung.textContent, lines = [], shown = -1, frame = 0, turn = 0;
    song.preload = 'none';
    const rest = () => { sung.innerHTML = '<span class="idle"></span>'; sung.firstChild.textContent = title; shown = -1; };
    const draw = () => {
      frame = requestAnimationFrame(draw); const t = song.currentTime; let i = lines.findLastIndex(l => l[0] - .25 <= t); if (i < 0) return;
      if (i !== shown) {
        shown = i; const now = document.createElement('span'), then = document.createElement('span');
        lines[i][2].forEach(([w], k) => { const x = document.createElement('i'); x.textContent = w; now.append(k ? ' ' : '', x); }); then.className = 'then'; then.textContent = lines[i + 1] ? lines[i + 1][2].map(w => w[0]).join(' ') : ''; sung.replaceChildren(now, then);
      }
      lines[i][2].forEach(([, s, e], k) => { const x = sung.firstChild.children[k]; x.style.setProperty('--p', `${Math.max(0, Math.min(1, (t - s) / Math.max(.05, e - s))) * 100}%`); });
    };
    const stop = () => { turn++; song.pause(); cancelAnimationFrame(frame); stage.classList.remove('on'); play.textContent = idle; rest(); };
    const start = async () => {
      const mine = ++turn; lines = []; cancelAnimationFrame(frame); rest(); stage.classList.add('on'); play.textContent = 'Lift the needle';
      song.src = `/music/clips/${path}.mp3`; const words = fetch(`/music/clips/${path}.json`).then(r => r.ok ? r.json() : { lines: [] }).catch(() => ({ lines: [] }));
      try { await song.play(); } catch { if (mine === turn) { stop(); sung.firstChild.textContent = 'The record skipped. Try again in a moment.'; } return; }
      const w = await words; if (mine !== turn) return; lines = w.lines; draw();
    };
    song.addEventListener('ended', stop); addEventListener('pagehide', stop);
    play.addEventListener('click', () => { if (stage.classList.contains('on')) stop(); else start(); });
    deck.put = (p, t) => { if (p === path) return; const was = stage.classList.contains('on'); if (was) stop(); path = p; title = t; rest(); const l = $('label'); l.src = `/music/covers/${p}-s.webp`; if (!calm) $('vinyl').animate([{ transform: 'translateY(-26px) scale(1.05)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.25,1)' }); };
    deck.start = start; deck.stop = stop;
  }

  // ---- The crate: the record facing you is `at`; the ones behind it peek over, the ones you passed fall forward.
  const crate = $('crate');
  if (crate) {
    const all = [...crate.children], shop = $('shop'), now = $('now'), names = { 'iron-pulse': 'Iron Pulse', 'other-life': 'Other Life' };
    let band = 'iron-pulse', set = [], at = 0, own = calm, seen = false;
    const lay = () => {
      all.forEach(li => { if (!set.includes(li)) { li.style.transform = 'translateY(70px) scale(.8)'; li.style.opacity = 0; li.style.visibility = 'hidden'; li.classList.remove('up'); li.firstChild.tabIndex = -1; } });
      set.forEach((li, i) => { let k = i - at; const n = set.length; if (k < -1) k += n; // the crate goes round
        const s = li.style; s.zIndex = k < 0 ? 55 : 50 - k; s.visibility = k > 6 ? 'hidden' : 'visible'; s.opacity = k < 0 || k > 5 ? 0 : 1; s.filter = k > 0 ? `brightness(${1 - k * .13})` : 'none';
        s.transform = k < 0 ? 'translateY(16px) rotateX(-78deg)' : k === 0 ? 'translateY(-14px)' : `translate3d(0,${-24 - k * 15}px,${-k * 62}px)`;
        li.classList.toggle('up', k === 0); li.firstChild.tabIndex = k === 0 ? 0 : -1; li.firstChild.setAttribute('aria-hidden', k !== 0); });
      const d = set[at].dataset; shop.style.setProperty('--c', d.c); now.firstChild.textContent = d.title; now.lastChild.textContent = `${names[d.band]}, record ${at + 1} of ${set.length}`; $('open').href = d.href; deck.put(d.path, d.song);
    };
    const go = (i, byHand) => { if (byHand) own = true; at = mod(i, set.length); lay(); if (byHand) $('say').textContent = `${set[at].dataset.title}. ${now.lastChild.textContent}.`; };
    const pick = (b, i = 0, byHand) => { band = b; set = all.filter(li => li.dataset.band === b); $('wood').textContent = names[b]; document.querySelectorAll('#pick button').forEach(x => x.setAttribute('aria-pressed', x.dataset.band === b)); go(i, byHand); };
    document.querySelectorAll('#pick button').forEach(b => b.addEventListener('click', () => pick(b.dataset.band, 0, true)));
    $('prev').addEventListener('click', () => go(at - 1, true)); $('next').addEventListener('click', () => go(at + 1, true));
    crate.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); go(at + d, true); set[at].firstChild.focus({ preventScroll: true }); });
    $('lucky').addEventListener('click', () => { let li; do li = all[Math.floor(Math.random() * all.length)]; while (li === set[at]); pick(li.dataset.band, all.filter(x => x.dataset.band === li.dataset.band).indexOf(li), true); deck.start(); });
    $('play').addEventListener('click', () => { own = true; });
    // Drag or swipe flips; a plain click on the front record drops the needle, on one behind it brings it forward.
    let x0 = null, moved = false;
    crate.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; crate.classList.add('drag'); });
    addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 46) { moved = true; go(at + (d < 0 ? 1 : -1), true); x0 = e.clientX; } });
    for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { x0 = null; crate.classList.remove('drag'); });
    crate.addEventListener('click', e => { const li = e.target.closest('li'); if (!li || moved) { moved = false; return; } own = true; if (li === set[at]) $('play').click(); else go(set.indexOf(li), true); });
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }, { threshold: .4 }).observe(crate);
    pick(band, 3);
    // Until somebody touches it, the crate flips itself a few times to show what it does, then waits.
    let shows = 0; const demo = setInterval(() => { if (own || shows >= 4) return clearInterval(demo); if (seen && !document.hidden) { shows++; go(at + 1); } }, 1500);
    if (own) clearInterval(demo);
  }

  // The cover you clicked turns into the big one on the next page, where the browser can do that.
  if (!calm) document.addEventListener('click', e => { const img = e.target.closest?.('.sleeve,.near,.reel a')?.querySelector('img'); if (img) { document.querySelectorAll('.front').forEach(f => { f.style.viewTransitionName = 'none'; }); img.style.viewTransitionName = 'cover'; } });

  // ---- The song finder. Accents and capitals don't matter.
  const q = $('q');
  if (q) {
    const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toLowerCase(); let list = null, wait = null;
    const load = () => wait ??= fetch('/music/songs.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(l => { list = l.map(x => [...x, plain(x[0])]); }).catch(() => { wait = null; });
    q.addEventListener('focus', load, { once: true });
    q.addEventListener('input', async () => {
      await load(); const w = plain(q.value.trim()), hits = $('hits'), found = $('found'); if (!w) { hits.replaceChildren(); found.textContent = ''; return; }
      if (!list) { found.textContent = "The list didn't load. Try once more."; return; }
      const all = list.filter(x => x[3].includes(w)).sort((a, b) => a[3].indexOf(w) - b[3].indexOf(w));
      found.textContent = all.length ? `${all.length} ${all.length === 1 ? 'song' : 'songs'}${all.length > 12 ? ', here are twelve' : ''}` : 'Nothing with that in it. Not yet, anyway.';
      hits.replaceChildren(...all.slice(0, 12).map(([t, a, u]) => { const li = document.createElement('li'), l = document.createElement('a'), b = document.createElement('b'), s = document.createElement('small'); l.href = u; b.textContent = t; s.textContent = a; l.append(b, s); li.append(l); return li; }));
    });
  }

  // ---- Other Life's pages can be read in French.
  const lang = $('lang');
  if (lang) lang.addEventListener('click', () => { const fr = document.documentElement.classList.toggle('fr'); lang.textContent = fr ? 'In English' : 'En français'; lang.lang = fr ? 'en' : 'fr'; });
}
