// Six strings across the music page. Drag across them and they ring; sound only after "Plug it in".
{
  const box = document.getElementById('strings');
  if (box) {
    const TUNE = [329.63, 246.94, 196, 146.83, 110, 82.41], svg = box.querySelector('svg'), lines = [...svg.querySelectorAll('.st')], plug = document.getElementById('plug'), strum = document.getElementById('strum'), calm = matchMedia('(prefers-reduced-motion:reduce)');
    const S = lines.map((el, i) => ({ el, y: 26 + i * 30, a: 0, t: 0, x: 500, hz: 5.5 + (5 - i) * .8 })); let ctx = null, on = false, frame = 0, last = null, bufs = [];
    const note = (i, force) => { if (!on || !ctx) return; bufs[i] ??= (() => { const n = ctx.sampleRate * 2.4 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), p = Math.round(ctx.sampleRate / TUNE[i]); for (let k = 0; k < p; k++) d[k] = Math.random() * 2 - 1; for (let r = 0; r < 2; r++) for (let k = 1; k < p; k++) d[k] = (d[k] + d[k - 1]) / 2; for (let k = p; k < n; k++) d[k] = (d[k - p] + d[k - p + 1 < k ? k - p + 1 : k - p]) * .4985; for (let k = 0; k < 2000; k++) d[n - 1 - k] *= k / 2000; return b; })(); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[i]; g.gain.value = .12 + .3 * force; s.connect(g).connect(ctx.destination); s.start(); };
    const draw = now => { let live = false; for (const s of S) { const t = (now - s.t) / 1000, k = s.a * Math.exp(-t * 2.1), y = Math.abs(k) < .15 ? 0 : k * Math.cos(t * s.hz * 6.283); if (y || Math.abs(k) >= .15) live = true; s.el.setAttribute('d', `M0 ${s.y}Q${s.x} ${(s.y + y * 2).toFixed(1)} 1160 ${s.y}`); } frame = live ? requestAnimationFrame(draw) : 0; };
    const pluck = (i, x, force) => { const s = S[i]; s.x = Math.max(160, Math.min(1000, x)); s.a = 4 + 12 * force; s.t = performance.now(); note(i, force); if (!calm.matches && !frame) frame = requestAnimationFrame(draw); };
    svg.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1160, y = (e.clientY - r.top) / r.height * 202; if (last) S.forEach((s, i) => { if ((last - s.y) * (y - s.y) <= 0 && last !== y) pluck(i, x, Math.min(1, Math.abs(y - last) / 40 + .25)); }); last = y; });
    svg.addEventListener('pointerleave', () => { last = null; }); svg.addEventListener('pointerdown', e => { const r = svg.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * 202, i = S.reduce((b, s, k) => Math.abs(s.y - y) < Math.abs(S[b].y - y) ? k : b, 0); pluck(i, (e.clientX - r.left) / r.width * 1160, .8); });
    const chord = () => [5, 4, 3, 2, 1, 0].forEach((i, k) => setTimeout(() => pluck(i, 700, .8), k * 45));
    plug.addEventListener('click', () => { ctx ??= new AudioContext(); on = !on; if (on) ctx.resume(); plug.setAttribute('aria-pressed', on); plug.textContent = on ? 'Unplug it' : 'Plug it in'; box.classList.toggle('live', on); if (on) chord(); }); strum.addEventListener('click', chord);
  }
}
