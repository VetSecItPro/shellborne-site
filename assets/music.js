// shellborne.dev/music/: one turntable per page, the crate, the song finder and the French switch.
{
  const $ = id => document.getElementById(id), less = matchMedia('(prefers-reduced-motion:reduce)'), calm = less.matches;
  less.addEventListener('change', () => location.reload()); // switched while the page is open: start over in the right mode
  const mod = (n, m) => ((n % m) + m) % m;

  // ---- Cutting a record: colored vinyl from the cover's own color, one band of grooves per song, a shiny gap between
  // songs, the run-out by the label. Each record gets its own pattern, the same one every time.
  const cut = (cv, name, hex, songs) => {
    const N = cv.width, g = cv.getContext('2d'), im = g.createImageData(N, N), d = im.data, R = N / 2; let h = 2166136261; for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const rnd = () => ((h = Math.imul(h ^ h >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 8) / 16777216;
    const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), bright = rgb.map(c => c * .82), deep = rgb.map(c => c * .2 + 7), ink = [16, 11, 11], style = Math.floor(rnd() * 4), swirl = 2 + rnd() * 3, ph = rnd() * 7, arms = 2 + Math.floor(rnd() * 3);
    const edge = [.955]; const len = Array.from({ length: songs }, () => .75 + rnd() * .5), sum = len.reduce((a, b) => a + b); len.forEach(l => edge.push(edge.at(-1) - l / sum * .5)); // where each song starts, from the outside in
    const loud = Array.from({ length: 900 }, (_, i) => .5 + .5 * Math.sin(i * .21 + ph) * Math.sin(i * .057 + ph * 2)), dots = style === 3 ? Array.from({ length: 170 }, () => [Math.sqrt(rnd()) * .97, rnd() * 6.283, .004 + rnd() * rnd() * .035, rnd()]) : [];
    const line = new Float32Array(1200), dark = new Float32Array(1200); for (let i = 0; i < 1200; i++) { const r = i / 1000; let k = 1, a = 0; if (r > .985) k = 1.35 - (r - .985) * 30; else if (r > .955) k = .8 + .12 * Math.sin(r * 700); else if (r > .455) { let gap = 1; for (const e of edge) gap = Math.min(gap, Math.abs(r - e)); a = gap < .0032 ? 0 : .2 + .2 * loud[Math.floor(r * 899)]; k = gap < .0032 ? 1.3 : .86 + .16 * loud[Math.floor(r * 899)]; } else if (r > .36) k = .98 + (Math.abs((r * 90) % 1 - .5) < .05 ? .3 : 0); line[i] = k; dark[i] = a; }
    const spots = style === 3 ? new Float32Array(N * N) : null; // splatter: each dot is drawn once, only where it lands
    for (const [a, b, s, c] of dots) { const cx = a * Math.cos(b), cy = a * Math.sin(b), px = q => Math.round((q + 1) * R), w = s * 1.3; for (let y = Math.max(0, px(cy - w)); y <= Math.min(N - 1, px(cy + w)); y++) for (let x = Math.max(0, px(cx - w)); x <= Math.min(N - 1, px(cx + w)); x++) { const u = (x + .5 - R) / R, v = (y + .5 - R) / R; if (!spots[y * N + x] && Math.hypot(u - cx, v - cy) < s * (1 + .3 * Math.sin(Math.atan2(v, u) * 40 + c * 9))) spots[y * N + x] = .75 + c * .25; } }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + .5 - R) / R, v = (y + .5 - R) / R, r = Math.hypot(u, v), o = (y * N + x) * 4; if (r > 1) continue; const t = Math.atan2(v, u); let m;
      if (style === 0) m = .5 + .5 * Math.sin(t * arms + r * swirl * 3 + ph + 1.3 * Math.sin(u * 5 + ph) + 1.1 * Math.sin(v * 6 - ph)); // marble
      else if (style === 1) m = .62 + .38 * Math.sin(u * 3.1 + 2.2 * Math.sin(v * 2.7 + ph) + ph) * Math.cos(v * 3.7 + 1.6 * Math.sin(u * 4 + ph)); // smoke
      else if (style === 2) m = Math.max(0, Math.min(1, .5 + 9 * Math.sin(t + ph + .25 * Math.sin(r * 9 + ph)))) * .7 + .2; // two halves
      else m = spots[y * N + x] || .16; // splatter
      const i = Math.min(1199, r * 1000 | 0), k = line[i], wave = 1 - dark[i] * (.5 + .5 * Math.sin(r * R * 2.05 + .5 * Math.sin(t * 60 + r * 220) * loud[(t * 90 + r * 400 | 0) % 900 < 0 ? 0 : (t * 90 + r * 400 | 0) % 900])), glass = 1 + .18 * (r - .5);
      for (let c = 0; c < 3; c++) { const base = style === 3 ? ink[c] * (1 - m) + bright[c] * m : deep[c] * (1 - m) + bright[c] * m; d[o + c] = base * k * wave * glass; } d[o + 3] = 255 * Math.min(1, (1 - r) * R);
    }
    g.putImageData(im, 0, 0); g.save(); g.translate(R, R); g.fillStyle = '#ffffff55'; g.font = `${N * .0125}px "Martian Mono",monospace`; const etch = `SB ${name.slice(0, 14).toUpperCase()} A1`; [...etch].forEach((c, i) => { g.save(); g.rotate((i - etch.length / 2) * .036); g.fillText(c, 0, -R * .405); g.restore(); }); g.restore(); return edge;
  };
  // Where the arm has to point so the needle sits at that distance from the middle: two sides and the one between them.
  const armAt = r => { const far = Math.hypot(530, 295), L = 625, q = (far * far + L * L - (r * 406) ** 2) / (2 * far * L); return 180 - Math.atan2(295, 530) * 180 / Math.PI - Math.acos(Math.min(1, q)) * 180 / Math.PI - 90; };

  // ---- The turntable: the sound is one short file, the words are timed against it.
  const deck = $('deck'), sung = $('sung'), play = $('play');
  if (deck) {
    const song = new Audio(), stage = $('jacket') || deck, arm = $('arm'); let bands = cut($('wax'), deck.dataset.path, deck.dataset.c, +deck.dataset.songs), track = +deck.dataset.n; const drop = f => arm.style.setProperty('--at', `${armAt(bands[track - 1] + (bands[track] - bands[track - 1]) * (.3 + .5 * f)).toFixed(2)}deg`); drop(0); const idle = play.textContent; let path = deck.dataset.path, title = sung.textContent, lines = [], shown = -1, frame = 0, turn = 0;
    song.preload = 'none';
    const rest = () => { sung.innerHTML = '<span class="idle"></span>'; sung.firstChild.textContent = title; shown = -1; };
    const draw = () => {
      frame = requestAnimationFrame(draw); const t = song.currentTime; if (song.duration && t > 1) drop(t / song.duration); let i = lines.findLastIndex(l => l[0] - .25 <= t); if (i < 0) return;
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
    let queue = 0; deck.put = (p, t, c, songs, n) => { if (p === path) return; const was = stage.classList.contains('on'); if (was) stop(); path = p; title = t; rest(); track = +n; clearTimeout(queue); queue = setTimeout(() => { bands = cut($('wax'), p, c, +songs); drop(0); }, calm ? 0 : 60); const l = $('label'); l.src = `/music/covers/${p}-s.webp`; if (!calm) $('vinyl').animate([{ transform: 'translateY(-26px) scale(1.05)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.25,1)' }); };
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
      const d = set[at].dataset; shop.style.setProperty('--c', d.c); now.firstChild.textContent = d.title; now.lastChild.textContent = `${names[d.band]}, record ${at + 1} of ${set.length}`; $('open').href = d.href; deck.put(d.path, d.song, d.c, d.songs, d.n);
    };
    const go = (i, byHand) => { if (byHand) own = true; at = mod(i, set.length); lay(); if (byHand) $('say').textContent = `${set[at].dataset.title}. ${now.lastChild.textContent}.`; };
    const pick = (b, i = 0, byHand) => { band = b; set = all.filter(li => li.dataset.band === b); $('wood').textContent = names[b]; document.querySelectorAll('#pick button').forEach(x => x.setAttribute('aria-pressed', x.dataset.band === b)); go(i, byHand); };
    document.querySelectorAll('#pick button').forEach(b => b.addEventListener('click', () => pick(b.dataset.band, 0, true)));
    $('prev').addEventListener('click', () => go(at - 1, true)); $('next').addEventListener('click', () => go(at + 1, true));
    crate.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); go(at + d, true); set[at].firstChild.focus({ preventScroll: true }); });
    $('lucky').addEventListener('click', () => { let li; do li = all[Math.floor(Math.random() * all.length)]; while (li === set[at]); pick(li.dataset.band, all.filter(x => x.dataset.band === li.dataset.band).indexOf(li), true); deck.start(); });
    $('play').addEventListener('click', () => { own = true; }); crate.addEventListener('focusin', () => { own = true; }); // the record you are standing on stays put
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
