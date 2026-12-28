const DESK=[{"s":"J","x":"Let's start with what everyone gets wrong.","c":"","t":0,"d":2.575,"p":"htrrovtvqcghdnlppligjjillollopgdbaaaa"},{"s":"J","x":"The first thing,","c":"a","t":2.575,"d":1.256,"p":"hvfvvsnconiedbaaaa"},{"s":"J","x":"The first thing people buy is a microphone. Is that a mistake?","c":"","t":3.831,"d":4.318,"p":"pghtrpfojjjhfljqrtulilnipmmikenjdcbaaaaamplvorklonqsmbcbaaaaaa"},{"s":"M","x":"Um,","c":"b","t":8.149,"d":0.729,"p":"vpqkjdaaaaa"},{"s":"M","x":"Usually, yes. The room matters more","c":"","t":8.878,"d":2.214,"p":"jpooqljmqrhkjaaaisqpmvqmlmljjcaa"},{"s":"M","x":"than, uh,","c":"c","t":11.092,"d":0.912,"p":"mtomvlkheaaaaa"},{"s":"M","x":"than the microphone.","c":"","t":12.003,"d":1.385,"p":"ssuosrgqmvqihfbaaaaa"},{"s":"M","x":"","c":"d","t":13.388,"d":1.66,"p":"aaaaaaaaaaaaaaaaaaaaaaaa"},{"s":"M","x":"I walk in, I clap my hands, and I listen.","c":"","t":15.048,"d":2.81,"p":"rnpleolhfavmjtmljgjjiijjcmlnmkllhgcaaaaaa"},{"s":"M","x":"It's too loud,","c":"e","t":17.858,"d":1.036,"p":"vononmrqllkcaaa"},{"s":"M","x":"it's too bright, it's too empty.","c":"","t":18.894,"d":2.096,"p":"qlmnolvupjajojkmmrpkiigdaaaaaa"},{"s":"J","x":"So how do you fix it?","c":"","t":20.99,"d":1.572,"p":"kvsjtvniifpshkkfbaaaaaa"},{"s":"M","x":"Sorry, that's my dog.","c":"f","t":22.562,"d":1.735,"p":"lovpqmlqpppomprjjfgaaaaaa"},{"s":"M","x":"Soft things. A bookcase, a thick curtain, a couch.","c":"","t":24.297,"d":3.367,"p":"ivslfoomiiiaaaqqrghmljjvjbqlgfnnikmhmljeihaaaaaaa"}];
// The SteelCut page: words get cut out of the headings, and the reader edits half a minute of a made-up show.
{
  const $ = id => document.getElementById(id), less = matchMedia('(prefers-reduced-motion:reduce)'), calm = less.matches;
  const still = () => calm || document.documentElement.classList.contains('held'); // the hold button on the belt
  less.addEventListener('change', () => location.reload()); // switched while the page is open: start over in the right mode
  const wait = ms => new Promise(r => setTimeout(r, still() ? 0 : ms));
  let ums = 0;
  const tally = () => { $('tally').textContent = ums ? `While you were reading, I cut ${ums} ${ums === 1 ? 'filler' : 'fillers'} out of this page. You probably noticed. In the real thing, you won't.` : ''; };

  // Strike a word, then close the gap.
  const cut = async (um, t = 520) => { um.classList.add('x'); await wait(t); um.classList.add('gone'); ums++; tally(); };
  if (calm) document.querySelectorAll('h2 .um').forEach(u => u.remove());
  else {
    const eye = new IntersectionObserver(es => es.forEach(async e => {
      if (!e.isIntersecting) return; eye.unobserve(e.target);
      e.target.style.minHeight = e.target.offsetHeight + 'px'; // the text below must not jump when the heading gets shorter
      const um = e.target.querySelector('.um'); await wait(650); await cut(um); await wait(540); um.remove();
      const was = e.target.style.minHeight; e.target.style.minHeight = ''; const now = e.target.offsetHeight; // close the empty line, if there is one
      e.target.style.minHeight = was; void e.target.offsetHeight; e.target.style.minHeight = now + 'px'; await wait(500); e.target.style.minHeight = '';
    }), { threshold: 1, rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('h2').forEach(h => h.querySelector('.um') && eye.observe(h));
  }

  // The headline edits itself once, a moment after it loads.
  const h1 = $('h1'), hero = [...h1.querySelectorAll('.um')];
  if (calm) hero.forEach(u => u.remove());
  else document.fonts.ready.then(async () => { h1.style.minHeight = h1.offsetHeight + 'px'; await wait(1400); for (const u of hero) await cut(u, 420); await wait(500); const from = h1.style.minHeight; hero.forEach(u => u.remove()); h1.style.minHeight = ''; const to = h1.offsetHeight; h1.style.minHeight = from; void h1.offsetHeight; h1.style.minHeight = to + 'px'; await wait(500); h1.style.minHeight = ''; });

  // The desk
  const ASK = {
    a: ['“The first thing,”', 'He said it twice. The second try is the good one.', 'Clean. Nobody will ever know.', 'Sure. Some people like a running start.'],
    b: ['“Um,”', 'A plain, honest um.', 'Gone. She sounds like she had it ready.', "Fair. It's a very good um."],
    c: ['“than, uh,”', 'She tripped, then said it right.', 'Smooth.', 'Okay. A little trip never hurt anyone.'],
    d: ['Two seconds of nothing', "Nobody's talking. Is it a pause, or is somebody thinking?", 'Tightened. It keeps a small breath so it still sounds human.', 'A good silence can do some work. Your call.'],
    e: ['“It’s too loud,”', 'Looks like a do-over. “It’s too,” and then “it’s too” again.', "Hold on. That wasn't a do-over, that was a list. You just cut one of her three points. Want to put it back?", 'Good ear! That was a list. It only looked like a do-over. This is why I get the last word.'],
    f: ['“Sorry, that’s my dog.”', "It isn't about the show. It is about a dog.", 'Very professional. The dog will hear about this.', "I'd keep the dog too."],
  };
  const ids = Object.keys(ASK), said = {}, W = 7, total = DESK.reduce((n, d) => n + d.p.length, 0), len = DESK.reduce((n, d) => n + d.d, 0);
  const NS = 'http://www.w3.org/2000/svg', strip = $('strip'), script = $('script'); let at = 'a', line;
  DESK.forEach((d, i) => {
    const g = document.createElement('div'), svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path'), core = document.createElementNS(NS, 'path'), n = d.p.length;
    g.className = `g ${d.s}${d.c ? ' p' : ''}`; g.style.width = `${n / total * 100}%`;
    svg.setAttribute('viewBox', `0 0 ${n * W} 100`); svg.setAttribute('preserveAspectRatio', 'none');
    const bars = z => [...d.p].map((c, k) => { const h = Math.max(1.5, (c.charCodeAt(0) - 97) / 25 * 42) * z; return `M${k * W + W / 2} ${52 - h}V${52 + h}`; }).join(''); path.setAttribute('d', bars(1)); path.setAttribute('opacity', '.5'); core.setAttribute('d', bars(.56)); core.setAttribute('stroke', 'currentColor'); core.setAttribute('stroke-width', '4');
    path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '4'); svg.append(path, core); g.append(svg); strip.insertBefore(g, $('head')); d.g = g; d.svg = svg;
    if (!line || line.dataset.s !== d.s) { line = document.createElement('p'); line.className = line.dataset.s = d.s; const b = document.createElement('b'); b.textContent = d.s === 'J' ? 'Odo' : 'Tilda'; line.append(b); script.append(line); }
    d.w = document.createElement(d.c ? 'button' : 'span'); d.w.textContent = d.x || 'two seconds of nothing'; if (d.c) { d.w.type = 'button'; d.w.addEventListener('click', () => { at = d.c; show(); }); }
    line.append(d.w, ' ');
  });
  const size = () => DESK.forEach(d => { d.svg.style.width = `${strip.clientWidth * d.p.length / total}px`; });
  new ResizeObserver(size).observe(strip); size();
  const gone = d => d.c && said[d.c] === 'cut', secs = () => DESK.reduce((n, d) => n + (gone(d) ? 0 : d.d), 0);
  const mood = m => { const src = `/steelcut/armadillo-${m}.webp`, i = $('mood'); if (i.src.endsWith(src)) return; i.src = src; if (!still()) i.animate([{ transform: 'scale(1.12,.84)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); };
  // The piece you cut falls off the tape.
  const drop = d => { if (still()) return; const r = d.g.getBoundingClientRect(), o = $('desk').getBoundingClientRect(), c = document.createElement('div'), g = d.g.cloneNode(true); c.className = 'strip fall'; g.style.cssText = 'width:100%;transition:none'; c.append(g); Object.assign(c.style, { background: 'none', border: 0, position: 'absolute', left: `${r.left - o.left}px`, top: `${r.top - o.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: 3, pointerEvents: 'none' }); $('desk').append(c); c.animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-4deg)', offset: .2 }, { transform: 'translateY(420px) rotate(38deg)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.4,0,.9,.6)' }).finished.finally(() => c.remove()); };
  function show(after) {
    const [q, why, y, n] = ASK[at], v = said[at];
    $('an').textContent = `Spot ${ids.indexOf(at) + 1} of 6`; $('aq').textContent = q; $('aw').textContent = v ? (v === 'cut' ? y : n) : why;
    mood(!v ? 'working' : at === 'e' && v === 'cut' ? 'error' : v === 'cut' ? 'snip' : 'done');
    const next = ids.find(i => !said[i]);
    $('yes').textContent = !v ? 'Cut it' : v === 'cut' ? 'Put it back' : next ? 'Next spot' : 'Start over';
    $('no').textContent = !v ? 'Leave it in' : v === 'cut' ? (next ? 'Next spot' : 'Start over') : 'Cut it after all';
    $('yes').className = `btn ${!v ? 'snip' : v === 'cut' ? (at === 'e' ? 'snip' : '') : 'main'}`; $('no').className = `btn ${v === 'cut' ? 'main' : ''}`;
    DESK.forEach(d => { if (!d.c) return; const s = said[d.c], sel = d.c === at;
      d.w.className = `${sel ? 'sel ' : ''}${s === 'cut' ? 'gone2' : s ? 'kept' : ''}`; d.w.setAttribute('aria-label', `${d.x || 'two seconds of nothing'}: ${s === 'cut' ? 'cut' : s ? 'left in' : 'not decided'}`);
      d.g.classList.toggle('sel', sel); d.g.classList.toggle('kept', s === 'keep'); d.g.style.width = s === 'cut' ? '0' : `${d.p.length / total * 100}%`; });
    DESK.forEach((d, i) => d.g.classList.toggle('splice', i > 0 && !gone(d) && !!gone(DESK[i - 1]))); // a bit of tape where two ends meet
    $('clock').textContent = secs().toFixed(1);
    if (after && !next && !(at === 'e' && v === 'cut')) $('aw').textContent += said.e === 'cut' ? ' That’s all six. One of them still bothers me, though. Play your cut and listen for a missing word.' : ` That’s all six. You took out ${(len - secs()).toFixed(1)} seconds, and I’d put my name on it.`;
  }
  const go = v => { stop(); if (v === 'cut') drop(DESK.find(d => d.c === at)); said[at] = v; show(true); };
  const next = () => { const n = ids.find(i => !said[i]); if (!n) { stop(); ids.forEach(i => delete said[i]); } at = n || 'a'; show(); };
  $('yes').addEventListener('click', () => { const v = said[at]; if (!v) go('cut'); else if (v === 'cut') go('keep'); else next(); });
  $('no').addEventListener('click', () => { const v = said[at]; if (!v) go('keep'); else if (v === 'cut') next(); else go('cut'); });

  // Sound: one file, the pieces that stay are played back to back.
  let ctx, buf, live = null;
  const label = { raw: 'Play the original', mine: 'Play your cut' };
  function stop() { if (!live) return; live.nodes.forEach(n => { try { n.stop(); } catch { /* already over */ } }); cancelAnimationFrame(live.f); DESK.forEach(d => d.w.classList.remove('now')); $('head').style.opacity = 0; $(live.id).textContent = label[live.id]; $(live.id).classList.remove('on'); live = null; }
  async function play(id) {
    if (live) { const same = live.id === id; stop(); if (same) return; }
    const mine = live = { id, nodes: [], f: 0 }; $(id).textContent = 'Stop'; $(id).classList.add('on');
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)(); await ctx.resume();
      buf ??= await fetch('/steelcut/desk.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b));
    } catch { if (live === mine) { stop(); $('aw').textContent = 'The sound did not load. Try again in a moment.'; } return; }
    if (live !== mine) return;
    const wav = buf.getChannelData(0); let first = 0; while (first < wav.length && Math.abs(wav[first]) < .02) first++;
    const lag = Math.max(0, first / buf.sampleRate - .02); // the first word starts at 0.02 s; browsers keep a different bit of the silence MP3 adds in front
    let t = ctx.currentTime + .06; const t0 = t, list = [];
    for (const d of DESK) { if (id === 'mine' && gone(d)) continue;
      const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = buf; n.connect(g).connect(ctx.destination);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .006); g.gain.setValueAtTime(1, t + d.d - .006); g.gain.linearRampToValueAtTime(0, t + d.d);
      n.start(t, d.t + lag, d.d); live.nodes.push(n); list.push([t, d]); t += d.d; }
    const tick = () => { if (live !== mine) return; const c = ctx.currentTime; if (c >= t) return stop();
      const hit = list.findLast(([s]) => s <= c); if (hit) { const [s, d] = hit, r = d.g.getBoundingClientRect(), o = strip.getBoundingClientRect();
        DESK.forEach(x => x.w.classList.toggle('now', x === d)); $('head').style.opacity = 1; $('head').style.transform = `translateX(${r.left - o.left + r.width * Math.min(1, (c - s) / d.d)}px)`; }
      mine.f = requestAnimationFrame(tick); };
    tick();
  }
  $('raw').addEventListener('click', () => play('raw')); $('mine').addEventListener('click', () => play('mine'));
  addEventListener('pagehide', stop); show();

  // The clip plays when asked.
  $('clip').controls = false; // the browser's own buttons are only for visitors without scripts
  const clip = $('clip'), cp = $('cplay'), lab = () => { cp.textContent = clip.paused ? 'Play' : 'Pause'; cp.classList.toggle('on', !clip.paused); };
  cp.addEventListener('click', () => clip.paused ? clip.play().catch(lab) : clip.pause()); clip.addEventListener('play', lab); clip.addEventListener('pause', lab);

  // The yes that only counts for what was watched.
  const stamp = $('stamp'), titles = ['Tilda Wumple, studio builder', 'Tilda Wumple, room fixer', 'Tilda Wumple, professional clapper']; let k = 0, yes = false;
  $('ok').addEventListener('click', () => { stamp.classList.remove('off'); void stamp.offsetWidth; stamp.classList.add('on'); $('signsay').textContent = yes ? 'You already said yes to this one.' : 'Yes, to exactly this. Now change something.'; yes = true; });
  $('chg').addEventListener('click', () => { k = (k + 1) % titles.length; $('ttl').textContent = titles[k]; if (yes) { stamp.classList.replace('on', 'off'); $('signsay').textContent = 'And there goes your yes. That was for the old one. Look again.'; } else $('signsay').textContent = 'Changed. Nobody has said yes to it yet.'; yes = false; });
}
