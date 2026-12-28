// The sound desk: one real chorus, before and after mastering. Both files play together from the first beat and only their
// volumes change, so the switch lands on the same moment. "Same volume" turns the finished one down to match the other.
{
  const desk = document.getElementById('desk'), $ = s => desk.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const MATCH = .588, LONG = 20.2; // measured: the finished file is 4.6 dB louder in these seconds
  // The balance of the song from low notes to high ones, measured on these same seconds at the same loudness.
  const BEFORE = [.789,.905,.909,.891,.88,.865,.901,.884,.974,.886,.89,.862,.81,.859,.798,.697,.75,.761,.69,.761,.726,.797,.879,.89,1,.917,.768,.818,.787,.762,.831,.84,.841,.871,.801,.786,.789,.736,.763,.748,.752,.738,.747,.741,.761,.763,.682,.635];
  const AFTER = [.748,.86,.863,.849,.854,.85,.894,.876,.973,.891,.891,.862,.795,.836,.766,.656,.694,.692,.612,.679,.645,.707,.788,.782,.881,.81,.675,.74,.726,.726,.808,.824,.836,.875,.821,.82,.833,.787,.817,.803,.807,.794,.801,.783,.788,.772,.676,.615];
  const LINES = [
    [.65, 5.09, 'Both Hands Full And There’s Nowhere To Set It Down', [.65, .73, .81, .89, 2.65, 3.03, 3.63, 3.87, 4.23, 4.45]],
    [5.85, 9.99, 'Both Hands Full So We Carry It Out Of This Town', [5.85, 6.32, 6.79, 7.26, 7.91, 8.17, 8.71, 9.05, 9.25, 9.47, 9.73]],
    [10.3, 11.8, 'You Build It Forward', [10.3, 10.56, 11.01, 11.18]],
    [11.93, 14.27, 'I Keep It Where It Stands', [11.93, 12.25, 12.71, 13.07, 13.47, 13.75]],
    [14.8, 19.63, 'Same Fire Same Road Same Weight In Different Hands', [14.8, 15.65, 16.11, 16.31, 17.05, 17.61, 17.97, 18.35, 18.81]]];
  const cv = $('canvas'), g = cv.getContext('2d'), go = $('.go'), flip = $('.flip'), fair = $('.fair input'), note = $('.note'), words = $('.sing2'), vus = desk.querySelectorAll('.vu');
  let ac, files, nodes, gains = [], meters, tone, began = 0, raf = 0, mix = 0, on = false, line = null, spans = [], loading = false;
  const lv = [0, 0], done = () => desk.classList.contains('done');
  const say = () => {
    note.textContent = fair.checked
      ? (done() ? 'Same volume, and it still opens up. That’s how I know it isn’t just louder.' : 'This is the song the way it came. Good song, with a blanket over it.')
      : (done() ? 'And this is the whole difference, volume and all.' : 'Real levels now. Hear how quiet it was?');
  };
  const want = k => k === (done() ? 1 : 0) ? (k && fair.checked ? MATCH : 1) : 0;
  function levels() { if (ac) gains.forEach((x, k) => x.gain.setTargetAtTime(want(k), ac.currentTime, .012)); }
  function size() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; paint(); }

  const tall = v => Math.max(0, 1 - (1 - v) * 1.62); // the measured curve, stretched so the change can be seen
  function curve(f, W, H) {
    g.beginPath();
    for (let k = 0, px, py; k < 48; k++) { const x = W * k / 47, y = H - f(k) * H * .74 - H * .1; if (!k) g.moveTo(x, y); else g.bezierCurveTo((px + x) / 2, py, (px + x) / 2, y, x, y); px = x; py = y; }
    g.stroke();
  }
  function paint(bars) {
    const W = cv.width, H = cv.height, u = H / 272, w = W / 48, now = k => tall(BEFORE[k] + (AFTER[k] - BEFORE[k]) * mix);
    if (!W) return;
    g.clearRect(0, 0, W, H); g.strokeStyle = '#ffffff0f'; g.lineWidth = 1; g.beginPath();
    for (let k = 1; k < 8; k++) { g.moveTo(W * k / 8, 0); g.lineTo(W * k / 8, H); }
    for (let k = 1; k < 5; k++) { g.moveTo(0, H * k / 5); g.lineTo(W, H * k / 5); }
    g.stroke();
    const fill = g.createLinearGradient(0, H, 0, H * .2);
    [[0, '#5a1d2c'], [.6, mix > .5 ? '#C2461F' : '#7d564a'], [1, mix > .5 ? '#FFB37A' : '#a98c80']].forEach(s => fill.addColorStop(...s)); g.fillStyle = fill;
    for (let k = 0; k < 48; k++) { const v = (bars ? bars[k] : now(k) * .86) * H * .74 + H * .1; for (let y = 0; y < v; y += 7 * u) g.fillRect(k * w + w * .16, H - y - 5 * u, w * .68, 5 * u); }
    g.setLineDash([5 * u, 6 * u]); g.strokeStyle = '#d8cabd'; g.lineWidth = 1.6 * u; curve(k => tall(BEFORE[k]), W, H); g.setLineDash([]);
    if (mix > .02) { g.strokeStyle = '#FFC9A3'; g.lineWidth = 3 * u; curve(now, W, H); }
  }
  function sing(t) {
    const l = LINES.findLast(x => t >= x[0] - .35) || LINES[0];
    if (l !== line) { line = l; spans = l[2].split(' ').map(w => { const i = document.createElement('i'); i.textContent = w; return i; }); words.replaceChildren(...spans.flatMap((w, k) => k ? [' ', w] : [w])); }
    spans.forEach((w, k) => { const a = l[3][k], b = l[3][k + 1] ?? l[1]; w.style.setProperty('--p', 100 * Math.max(0, Math.min(1, (t - a) / (b - a))) + '%'); });
  }
  function needle(k, v) { lv[k] += (v - lv[k]) * (v > lv[k] ? .35 : .09); vus[k].style.setProperty('--a', (-46 + 92 * lv[k]).toFixed(1) + 'deg'); vus[k].classList.toggle('over', lv[k] > .82); }
  function hear() {
    const f = new Uint8Array(tone.frequencyBinCount), bars = [], hz = ac.sampleRate / 2 / f.length; tone.getByteFrequencyData(f);
    for (let k = 0; k < 48; k++) { const a = Math.floor(35 * 457 ** (k / 48) / hz), b = Math.max(a + 1, Math.floor(35 * 457 ** ((k + 1) / 48) / hz)); let top = 0; for (let j = a; j < b; j++) top = Math.max(top, f[j]); bars.push((top / 255) ** 1.4); }
    paint(bars); sing((ac.currentTime - began) % LONG);
    meters.forEach((m, k) => { const d = new Float32Array(1024); m.getFloatTimeDomainData(d); const loud = Math.sqrt(d.reduce((s, x) => s + x * x, 0) / 1024); needle(k, Math.max(0, Math.min(1, 1.3 + 20 * Math.log10(loud + 1e-6) / 26))); });
  }
  function frame() {
    raf = 0; const to = done() ? 1 : 0; mix = still || Math.abs(to - mix) < .004 ? to : mix + (to - mix) * .14;
    if (on) hear(); else { paint(); needle(0, 0); needle(1, 0); }
    if (on || mix !== to || lv[0] > .01) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  async function wire() {
    ac = new AudioContext();
    const get = n => fetch(`/vocalina/both-hands-full-${n}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b));
    files = await Promise.all([get('plain'), get('finished')]);
    const out = ac.createGain(), split = ac.createChannelSplitter(2);
    tone = ac.createAnalyser(); Object.assign(tone, { fftSize: 4096, smoothingTimeConstant: .78, minDecibels: -82, maxDecibels: -18 });
    gains = files.map((_, k) => { const x = ac.createGain(); x.gain.value = want(k); x.connect(out); return x; });
    meters = [0, 1].map(k => { const a = ac.createAnalyser(); a.fftSize = 1024; split.connect(a, k); return a; });
    [ac.destination, tone, split].forEach(x => out.connect(x));
  }
  async function start() {
    if (loading) return; loading = true; go.textContent = 'One second';
    try {
      if (!files) await wire(); await ac.resume(); levels();
      const hero = document.getElementById('loud'); if (document.body.classList.contains('singing')) hero.click(); // one song at a time
      began = ac.currentTime + .06;
      nodes = files.map((b, k) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = LONG; s.connect(gains[k]); s.start(began); return s; });
      on = true; desk.classList.add('live'); go.textContent = 'Stop'; say(); wake();
    } catch { files = null; go.textContent = 'Play the chorus'; note.textContent = 'The song wouldn’t load. Try once more?'; }
    loading = false;
  }
  function stop() { if (!on) return; on = false; nodes.forEach(n => n.stop()); desk.classList.remove('live'); go.textContent = 'Play the chorus'; wake(); }
  function set(v) { desk.classList.toggle('done', v); flip.setAttribute('aria-checked', v); levels(); say(); wake(); }
  go.onclick = () => on ? stop() : start(); flip.onclick = () => set(!done()); fair.onchange = () => { levels(); say(); };
  document.getElementById('loud').addEventListener('click', stop);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(); }).observe(desk);
  // The first time it comes into view the switch throws itself once, so the picture explains the button.
  const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eye.disconnect(); setTimeout(() => { if (!done() && !on) set(true); }, still ? 0 : 900); } }, { threshold: .55 });
  eye.observe($('.scope')); new ResizeObserver(size).observe(cv); say(); sing(3.2);
}

// The walk through the editor and the player.
{
  const box = document.getElementById('walk'), light = box.querySelector('.pane i'), pics = box.querySelectorAll('.pane img'), list = box.querySelector('ol'), tabs = box.querySelectorAll('.tabs button'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ROOMS = [
    [['The voice, drawn out', 'Every green block is somebody singing. The words sit right underneath, so I can see a late one before I hear it.', .3, 69.5, 99.4, 29.8],
     ['Every line, with its times', 'I can move a line, split it, merge it, or tap the words in as I hear them. Fix it once and it stays fixed.', 73.8, 9.5, 25.9, 55],
     ['The songs, and who needs me', 'A green check means I said yes. The rest wait under “needs me.”', .3, 9.5, 14.3, 55]],
    [['The words, beside the song', 'Click a line and the song jumps there. Good for checking. Also good for singing along badly.', 81, 1, 18.6, 77],
     ['Something sounds off?', 'One button takes me to that exact second in the editor. I fix it and come right back.', 85.2, 81.6, 7.2, 5.4],
     ['The whole album, in order', 'Start to finish, the way I want people to hear it. A song says “Watched” when I’ve watched it, not before.', 22, 88.6, 77.7, 11]]];
  let room = 0, at = 0, timer = 0, near = false, mine = false;
  function go(k) {
    at = k; const s = ROOMS[room][k]; ['l', 't', 'w', 'h'].forEach((n, j) => light.style.setProperty('--' + n, s[j + 2] + '%'));
    [...list.children].forEach((li, j) => { li.classList.toggle('on', j === k); li.firstChild.setAttribute('aria-expanded', j === k); });
  }
  function enter(r) {
    room = r; pics.forEach((p, k) => p.classList.toggle('on', k === r)); tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === r));
    list.replaceChildren(...ROOMS[r].map(([h, text], k) => { const li = document.createElement('li'), b = document.createElement('button'), p = document.createElement('p'), s = document.createElement('span'); b.type = 'button'; b.textContent = h; s.textContent = text; p.append(s); li.append(b, p); b.onclick = () => { mine = true; go(k); }; return li; }));
    go(0);
  }
  const tick = () => { clearInterval(timer); if (near && !mine && !still) timer = setInterval(() => { if (mine) clearInterval(timer); else if (at < 2) go(at + 1); else if (!room) enter(1); else mine = true; }, 5200); };
  tabs.forEach((t, k) => { t.onclick = () => { mine = true; enter(k); }; }); enter(0);
  box.addEventListener('focusin', () => { mine = true; });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; tick(); }, { threshold: .4 }).observe(box);
}
