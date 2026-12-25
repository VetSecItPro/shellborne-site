// Dee, drawn live. From the Ripcord app: a soft outline of 96 points on springs, two eyes, no video files.
// new Dee(canvas) draws it; dee.set('working') changes what it is doing; dee.paint(['#top', '#bottom']) changes its color.
const Dee = (() => {
  const N = 96, STEP = 1 / 120, TAU = Math.PI * 2;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, seen: -99 };
  const all = new Set();

  // An outline is wherever every rule reaches 1. The high power rounds the corners where two rules meet.
  const ring = rules => Array.from({ length: N }, (_, i) => {
    const a = i / N * TAU, dx = Math.cos(a), dy = Math.sin(a);
    let lo = 0, hi = 2.5;
    for (let k = 0; k < 24; k++) {
      const r = (lo + hi) / 2, x = dx * r, y = dy * r;
      if (rules.reduce((sum, rule) => sum + Math.max(0, rule(x, y)) ** 9, 0) < 1) lo = r; else hi = r;
    }
    return lo;
  });
  const oval = (rx, ry, cy = 0) => (x, y) => Math.hypot(x / rx, (y - cy) / ry);
  const floor = h => (x, y) => y / h;

  // shape, lean (degrees), eye height, eye smile, where the eyes sit and look
  const STATES = {
    idle:      { ring: ring([oval(1.02, 1.12, .48), floor(.5)]), lean: -5, open: 1, smile: 0, ex: .2, ey: -.02 },
    listening: { ring: ring([oval(.86, 1.5, .52), floor(.56)]), lean: 7, open: 1.18, smile: 0, ex: .16, ey: -.3 },
    thinking:  { ring: ring([oval(.84, .84)]), lean: 0, open: .8, smile: 0, ex: .16, ey: -.2 },
    working:   { ring: ring([oval(1.2, .82, .2), floor(.46)]), lean: 11, open: .72, smile: 0, ex: .46, ey: 0 },
    asking:    { ring: ring([oval(.8, 1.24, .4), floor(.56)]), lean: -13, open: 1.15, smile: 0, ex: 0, ey: -.2 },
    done:      { ring: ring([oval(1.02, 1.16, .5), floor(.5)]), lean: 0, open: 1, smile: 1, ex: 0, ey: -.08 },
    stopped:   { ring: ring([oval(1.24, .86, .44), floor(.44)]), lean: 0, open: .95, smile: 0, ex: 0, ey: .12 },
    sleeping:  { ring: ring([oval(1.22, .8, .46), floor(.46)]), lean: 3, open: .07, smile: 0, ex: .1, ey: .18 },
  };

  const spring = (s, speed, bounce) => { s.v += ((s.t - s.x) * speed * speed - 2 * bounce * speed * s.v) * STEP; s.x += s.v * STEP; };
  const make = x => ({ x, v: 0, t: x });

  class Dee {
    constructor(canvas, state = 'idle', colors = ['#FF9A1F', '#FF3B1D']) {
      this.canvas = canvas; this.g = canvas.getContext('2d'); this.colors = colors;
      this.state = state; this.clock = Math.random() * 9; this.since = 0; this.nextBlink = 2; this.left = 0;
      this.points = STATES[state].ring.map(make);
      this.s = Object.fromEntries(['lean', 'open', 'smile', 'ex', 'ey', 'jump', 'wide', 'lookX', 'lookY'].map(k => [k, make(STATES[state][k] ?? 0)]));
      this.visible = true;
      new IntersectionObserver(e => { this.visible = e[0].isIntersecting; }).observe(canvas);
      all.add(this);
      this.draw();
    }

    set(state) {
      if (state === this.state) return;
      this.state = state; this.since = 0;
      this.s.wide.v += 2.2;                       // every change starts with a small squash
      if (state === 'done') this.s.jump.v = -7.5;
      if (calm.matches) this.rest();
    }

    paint(colors) { this.colors = colors; if (calm.matches) this.draw(); }
    poke() { this.s.wide.v += 5; this.nextBlink = 0; }

    // With reduced motion: go straight to the pose and hold still.
    rest() {
      const goal = STATES[this.state];
      this.points.forEach((p, i) => { p.x = p.t = goal.ring[i]; p.v = 0; });
      for (const k in this.s) { this.s[k].x = this.s[k].t = goal[k] ?? 0; this.s[k].v = 0; }
      this.draw();
    }

    step() {
      const t = this.clock += STEP, now = this.since += STEP, goal = STATES[this.state], { s } = this;
      const loud = this.state === 'listening' ? Math.max(0, Math.sin(t * 2.1)) * (.5 + .5 * Math.sin(t * 13) * Math.sin(t * 7.3)) : 0;
      const breath = Math.sin(t * (this.state === 'sleeping' ? 1.1 : 2)) * (this.state === 'sleeping' ? .035 : .018);
      this.points.forEach((p, i) => {
        const a = i / N * TAU;
        let r = goal.ring[i] * (1 - Math.sin(a) * (breath + loud * .13));
        if (this.state === 'thinking') r += .055 * Math.sin(3 * a + t * 3.4) + .035 * Math.sin(2 * a - t * 2.3);
        p.t = r; spring(p, 17, .42);
      });
      s.lean.t = goal.lean + (this.state === 'working' ? 3 * Math.sin(t * 9) : this.state === 'idle' ? 2.5 * Math.sin(t * .9) : 0);
      s.jump.t = this.state === 'working' ? -.05 * Math.abs(Math.sin(t * 9)) : this.state === 'thinking' ? -.42 + .05 * Math.sin(t * 2) : 0;
      if (this.state === 'done' && now > .75 && now < .76) s.jump.v = -4;
      s.wide.t = 0; s.ex.t = goal.ex; s.ey.t = goal.ey; s.smile.t = goal.smile;

      // Eyes: follow the pointer while it moves, otherwise glance around. Blink now and then.
      const box = this.box, fresh = performance.now() / 1000 - pointer.seen < 4;
      if (this.state === 'thinking') { s.lookX.t = .1 * Math.sin(t * 1.6); s.lookY.t = -.12; }
      else if (this.state === 'working') { s.lookX.t = .06 * Math.sin(t * 5); s.lookY.t = .04; }
      else if (fresh && box && this.state !== 'sleeping') {
        const dx = pointer.x - box.x - box.width / 2, dy = pointer.y - box.y - box.height / 2, d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d / 160);
        s.lookX.t = dx / d * reach * .2; s.lookY.t = dy / d * reach * .13;
      } else { s.lookX.t = .16 * Math.sin(t * .7) ** 5; s.lookY.t = 0; }
      this.nextBlink -= STEP;
      if (this.nextBlink < 0) { this.left = .11; this.nextBlink = 1.8 + Math.random() * 3.6; }
      this.left -= STEP;
      s.open.t = this.left > 0 && this.state !== 'done' ? .06 : goal.open;

      spring(s.open, 46, .9); spring(s.smile, 30, .8); spring(s.lean, 13, .5); spring(s.jump, 15, .45); spring(s.wide, 20, .35);
      spring(s.ex, 15, .6); spring(s.ey, 15, .6); spring(s.lookX, 13, .75); spring(s.lookY, 13, .75);
    }

    draw() {
      const { canvas, g, s } = this, box = this.box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 3);
      const w = Math.round((box.width || canvas.width) * dpr), h = Math.round((box.height || canvas.height) * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
      const u = Math.min(w, h) * .345;
      g.setTransform(u, 0, 0, u, w / 2, h * .56);

      const lift = Math.min(0, s.jump.x);
      // The shadow on the floor: wide and soft, darker where Dee touches. Nothing to fall on in mid-air (dee.air).
      if (!this.air) for (const [wide, tall, dark] of [[.86, .085, .16], [.7, .05, .2]]) { g.fillStyle = `rgba(20,10,5,${Math.max(0, dark + lift * .08)})`; g.beginPath(); g.ellipse(.03, .6 + tall * .6, Math.max(.3, wide + lift * .25), tall, 0, 0, TAU); g.fill(); }

      g.translate(0, .5 + lift); g.rotate(s.lean.x * Math.PI / 180); g.scale(1 + s.wide.x * .5, 1 - s.wide.x * .5); g.translate(0, -.5);
      const at = i => { const p = this.points[(i + N) % N].x, a = i / N * TAU; return [Math.cos(a) * p, Math.sin(a) * p]; };
      const mid = i => { const [a, b] = at(i), [c, d] = at(i + 1); return [(a + c) / 2, (b + d) / 2]; };
      g.beginPath(); g.moveTo(...mid(-1));
      for (let i = 0; i < N; i++) g.quadraticCurveTo(...at(i), ...mid(i));
      g.closePath();
      const body = g.createLinearGradient(-.5, -.9, .45, .6);
      body.addColorStop(0, this.colors[0]); body.addColorStop(1, this.colors[1]);
      g.fillStyle = body; g.fill();
      g.save(); g.clip();
      const shine = g.createRadialGradient(-.42, -.62, 0, -.42, -.62, .75);
      shine.addColorStop(0, 'rgba(255,255,255,.42)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = shine; g.fillRect(-2, -2, 4, 4);
      // Roundness: a little shade away from the light, and a thin warm bounce along the bottom.
      const round = g.createRadialGradient(-.3, -.5, .7, -.3, -.5, 1.75);
      round.addColorStop(0, 'rgba(110,10,20,0)'); round.addColorStop(1, 'rgba(110,10,20,.38)');
      g.fillStyle = round; g.fillRect(-2, -2, 4, 4);
      const bounce = g.createLinearGradient(0, .36, 0, .58); bounce.addColorStop(0, 'rgba(255,190,120,0)'); bounce.addColorStop(1, 'rgba(255,190,120,.3)');
      g.fillStyle = bounce; g.fillRect(-2, .3, 4, .4); g.restore();

      g.translate(s.ex.x + s.lookX.x, s.ey.x + s.lookY.x);
      const open = Math.max(.05, s.open.x), smile = Math.min(1, Math.max(0, s.smile.x));
      g.fillStyle = g.strokeStyle = '#1C0D08'; g.lineCap = 'round';
      for (const side of [-1, 1]) {
        const x = side * .165;
        if (smile > .5) { g.lineWidth = .085; g.beginPath(); g.arc(x, .06, .1, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
        else { g.beginPath(); g.ellipse(x, 0, .092, .19 * open * (1 - smile), 0, 0, TAU); g.fill(); }
      }
    }
  }

  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = performance.now() / 1000; }, { passive: true });
  let last = performance.now(), owed = 0;
  const loop = now => {
    owed = Math.min(owed + (now - last) / 1000, .05); last = now;
    let steps = 0;
    while (owed >= STEP) { owed -= STEP; steps++; }
    if (!calm.matches && !Dee.paused) for (const d of all) if (d.visible) { for (let i = 0; i < steps; i++) d.step(); d.draw(); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return Dee;
})();
