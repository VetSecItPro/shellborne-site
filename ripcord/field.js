// Every practice job is a jump. Good ones land on the target, the rest end up in the trees.
{
  const box = document.getElementById('field'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), said = document.getElementById('fieldsay'), tally = box.querySelector('.tally'), pick = box.querySelectorAll('.where button'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const SETS = [
    { all: 29, ok: 29, hue: ['#FF7A1F', '#FFC93C', '#7FD6FF', '#F3EADF'], line: 'All 29 on the target, and it didn’t do one thing without asking. The next round it was 28. It keeps us humble.' },
    { all: 24, ok: 15, hue: ['#9FB4FF', '#7FD6FF', '#C9B6FF', '#F3EADF'], line: '24 jobs Dee had never seen. 15 landed. 9 are in the trees, and I’m going in after them.' }];
  const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, FALL = 2600;
  let set = 0, jumps = [], t0 = 0, raf = 0, W = 0, H = 0, u = 1, seen = false, first = true;

  function plan() {
    const s = SETS[set], miss = new Set([...Array(s.all).keys()].sort((a, b) => rnd(a + 3) - rnd(b + 3)).slice(0, s.all - s.ok)); let m = 0, o = 0;
    jumps = [...Array(s.all).keys()].map(k => {
      const bad = miss.has(k), a = o * 2.4, r = Math.sqrt((o + .5) / s.ok), x = bad ? .72 + (m % 5) * .056 + (m > 4 ? .03 : 0) + rnd(k) * .02 : .37 + Math.cos(a) * r * .2, y = bad ? .665 + (m > 4 ? .12 : 0) + rnd(k + 20) * .05 : .795 + Math.sin(a) * r * .115;
      if (bad) m++; else o++;
      return { bad, x, y, from: .08 + rnd(k + 40) * .84, at: calm ? -1e6 : k * 150 + rnd(k + 9) * 120, sway: rnd(k + 70) * 6, lean: (rnd(k + 33) - .5) * 1.1, c: s.hue[k % 4] };
    });
  }
  function cloud(x, y, r) { g.beginPath(); [[0, 0, 1], [-1.1, .25, .7], [1.1, .2, .75], [-2, .45, .42], [2.1, .45, .4]].forEach(([a, b, c]) => { g.moveTo(x + a * r + c * r, y + b * r); g.arc(x + a * r, y + b * r, c * r, 0, 7); }); g.fill(); }
  function tree(x, y, h, far) {
    g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x + h * .1, y + h * .06, h * .36, h * .06, 0, 0, 7); g.fill(); g.fillStyle = '#2a1712'; g.fillRect(x - h * .03, y - h * .02, h * .06, h * .09);
    (far ? ['#10332f', '#1b4a42'] : ['#0b2422', '#17443b']).forEach((c, lit) => {
      g.fillStyle = c; g.beginPath();
      for (let k = 0; k < 3; k++) { const b = y - h * .24 * k, w = h * (.32 - k * .075); g.moveTo(x - w, b); g.lineTo(x, b - h * .5); g.lineTo(lit ? x - w * .1 : x + w, b); }
      g.fill();
    });
  }
  function ground() {
    const blend = (a, b, cs) => { const f = g.createLinearGradient(0, H * a, 0, H * b); cs.forEach((c, k) => f.addColorStop(k, c)); return f; };
    g.fillStyle = blend(0, .64, set ? ['#0a0a22', '#1c1f55'] : ['#1a1a4a', '#6b3a5e']); g.fillRect(0, 0, W, H);
    if (set) { g.fillStyle = '#fff'; for (let k = 0; k < 40; k++) { g.globalAlpha = .25 + rnd(k) * .5; g.fillRect(rnd(k + 5) * W, rnd(k + 90) * H * .5, 1.6 * u, 1.6 * u); } g.globalAlpha = 1; }
    g.fillStyle = set ? '#F3EADF' : '#FFB061'; g.beginPath(); g.arc(W * (set ? .9 : .84), H * (set ? .14 : .56), (set ? 15 : 34) * u, 0, 7); g.fill();
    g.fillStyle = set ? '#14153a' : '#3a2450'; g.beginPath(); g.moveTo(0, H * .6); [[.12, .5], [.26, .58], [.44, .47], [.62, .57], [.8, .49], [1, .58], [1, .7], [0, .7]].forEach(p => g.lineTo(p[0] * W, p[1] * H)); g.fill();
    g.fillStyle = blend(.6, 1, set ? ['#16323a', '#0b1b20'] : ['#2f6b4c', '#173b2e']); g.fillRect(0, H * .6, W, H * .4);
    g.fillStyle = '#ffffff0a'; for (let k = 0; k < 4; k++) g.fillRect(0, H * (.64 + k * .1), W, H * .045);
    g.fillStyle = set ? '#ffffff12' : '#ffd3b826'; cloud(W * .2, H * .2, 24 * u); cloud(W * .56, H * .32, 17 * u); cloud(W * .77, H * .17, 13 * u);
    g.fillStyle = '#ffffff0d'; for (let k = 0; k < 90; k++) { const y = .63 + rnd(k + 300) * .36; g.fillRect(rnd(k + 200) * W, y * H, 9 * u * y, 1.6 * u); }
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(W * .37, H * .803, W * .232, H * .17, 0, 0, 7); g.fill();
    g.strokeStyle = '#d8cfc4'; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(W * .075, H * .8); g.lineTo(W * .075, H * .6); g.stroke(); // the wind sock
    [0, 1, 2, 3].forEach(k => { const a = k * 11 * u, b = a + 11 * u, X = W * .075, Y = H * .605; g.fillStyle = k % 2 ? '#F3EADF' : '#e8552f'; g.beginPath(); g.moveTo(X + a, Y + a * .16); g.lineTo(X + b, Y + b * .16); g.lineTo(X + b, Y + 13 * u + b * .02); g.lineTo(X + a, Y + 15 * u + a * .02); g.fill(); });
    g.globalAlpha = set ? .75 : .95;
    [[.225, '#F3EADF'], [.16, '#e8552f'], [.095, '#F3EADF'], [.035, '#e8552f']].forEach(([r, c]) => { g.fillStyle = c; g.beginPath(); g.ellipse(W * .37, H * .795, W * r, H * r * .72, 0, 0, 7); g.fill(); });
    g.globalAlpha = 1; for (let k = 0; k < 14; k++) tree(W * (.67 + k * .026 + rnd(k + 60) * .01), H * (.655 + rnd(k + 12) * .02), H * (.15 + rnd(k) * .06), 1);
    for (let k = 0; k < 9; k++) tree(W * (.69 + k * .039 + rnd(k + 80) * .012), H * (.8 + (k % 3) * .055), H * (.27 + rnd(k) * .1));
  }
  function jumper(j, x, y, z, down) {
    g.save(); g.translate(x, y); g.scale(z, z); g.rotate(down && j.bad ? j.lean : Math.sin(x / W * 40) * .06);
    if (down && !j.bad) { g.fillStyle = '#0006'; g.beginPath(); g.ellipse(0, 1.5, 11, 3.2, 0, 0, 7); g.fill(); }
    else {
      g.strokeStyle = '#ffffff90'; g.lineWidth = .7; g.beginPath(); [-12, -5, 5, 12].forEach(d => { g.moveTo(d, -21); g.lineTo(0, -4); }); g.stroke();
      g.fillStyle = j.c; g.beginPath(); g.moveTo(-14, -21); g.bezierCurveTo(-13, -37, 13, -37, 14, -21); g.quadraticCurveTo(10, -24.5, 5, -21); g.quadraticCurveTo(0, -24.5, -5, -21); g.quadraticCurveTo(-10, -24.5, -14, -21); g.fill();
      g.fillStyle = '#ffffff40'; g.beginPath(); g.moveTo(-14, -21); g.bezierCurveTo(-13, -34, -5, -35, -3, -34); g.quadraticCurveTo(-9, -30, -9, -23); g.fill();
    }
    g.fillStyle = '#FF7A1F'; g.beginPath(); g.moveTo(-6.5, 0); g.bezierCurveTo(-7, -9, 7, -9, 6.5, 0); g.quadraticCurveTo(0, 2.4, -6.5, 0); g.fill();
    g.fillStyle = '#1C0D08'; g.fillRect(-2.3, -4.4, 1.3, 2.4); g.fillRect(1.4, -4.4, 1.3, 2.4); g.restore();
  }
  function draw(now) {
    raf = 0; if (!W) return;
    const t = now - t0; let good = 0, lost = 0, busy = false; ground();
    jumps.map(j => [j, Math.min(1, Math.max(0, (t - j.at) / FALL))]).sort((a, b) => a[0].y - b[0].y).forEach(([j, p]) => {
      if (p < 1) busy = true; else if (j.bad) lost++; else good++;
      if (p <= 0) return;
      const e = 1 - (1 - p) ** 1.5, x = j.from + (j.x - j.from) * e + Math.sin(p * 9 + j.sway) * .018 * (1 - p), hop = p < 1 ? 1 : 1 + .25 * Math.max(0, 1 - (t - j.at - FALL) / 220);
      jumper(j, x * W, (-.05 + (j.y + .05) * p) * H, u * (1 + .75 * p) * hop, p >= 1);
    });
    const score = `${good} on target` + (lost ? `, ${lost} in the trees` : '');
    if (tally.dataset.s !== score) { tally.dataset.s = score; tally.innerHTML = `<b>${good}</b> on target${lost ? `<b class="t">${lost}</b> in the trees` : ''}`; }
    if (!busy && said.textContent !== SETS[set].line) said.textContent = SETS[set].line;
    if (seen && (busy || t < jumps.at(-1).at + FALL + 300)) raf = requestAnimationFrame(draw);
  }
  function go(k) {
    set = k; pick.forEach((b, j) => b.setAttribute('aria-pressed', j === k)); plan(); t0 = performance.now();
    said.textContent = k ? 'Somewhere new. In the dark. Good luck, Dee.' : 'And they’re off.'; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
  }
  pick.forEach((b, k) => { b.onclick = () => go(k); });
  new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = cv.width = r.width * d; H = cv.height = r.height * d; u = H / 430; if (!raf) raf = requestAnimationFrame(draw); }).observe(cv);
  plan();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && first) { first = false; go(0); } else if (seen && !raf) raf = requestAnimationFrame(draw); }, { threshold: .35 }).observe(cv);
}
