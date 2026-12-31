/* 12,500 points, one for each practice question. They gather into Anouar's face, then into whatever the page is teaching.
   Every act of the page names a scene (data-scene). Each scene says where point i belongs at time t; the points walk there. */
(() => {
  const N = 12500, stage = document.querySelector('.stage'), canvas = document.getElementById('sky');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return;
  document.documentElement.classList.add('lit');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, acts = [...document.querySelectorAll('[data-scene]')];
  let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, R = Float32Array.from({ length: N * 3 }, rnd);
  const mix = (a, b, k) => a + (b - a) * k, clamp = v => Math.max(0, Math.min(1, v));
  const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255);
  const WINE = hex('#A8344F'), AMBER = hex('#F0A450'), BONE = hex('#FAF0E0'), TEAL = hex('#63D3C6'), ASH = hex('#6b5f58'), BACK = hex('#110D0C');
  const warm = l => l < .5 ? WINE.map((a, k) => mix(a, AMBER[k], l * 2)) : AMBER.map((a, k) => mix(a, BONE[k], l * 2 - 1));

  // drawing
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;uniform vec2 s;uniform float d;varying vec4 v;void main(){v=c;gl_Position=vec4(p.x/s.x*2.-1.,1.-p.y/s.y*2.,0,1);gl_PointSize=p.z*d+1.;}'));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(v.rgb,v.a*smoothstep(.5,.34,r));}'));
  gl.linkProgram(prog); gl.useProgram(prog); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const now = new Float32Array(N * 7), aim = new Float32Array(N * 7), buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, now.byteLength, gl.DYNAMIC_DRAW);
  [['p', 3, 0], ['c', 4, 12]].forEach(([n, k, o]) => { const a = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, gl.FLOAT, false, 28, o); });
  let W = 1, H = 1, D = 1, phone = false;
  const put = (i, x, y, size, c, a) => { const o = i * 7; aim[o] = x; aim[o + 1] = y; aim[o + 2] = size; aim[o + 3] = c[0]; aim[o + 4] = c[1]; aim[o + 5] = c[2]; aim[o + 6] = a; };

  // the face
  let face = null;
  const mouse = { x: -1e4, y: -1e4 };
  function drawFace(t) {
    if (!face) return;
    const h = phone ? H * .44 : Math.min(H * .9, W * .56), w = h * 1152 / 1296, x0 = phone ? (W - w) / 2 : Math.min(W * .74, W - w * .5) - w / 2, y0 = phone ? 66 : H - h, k = h / 1296;
    for (let i = 0; i < N; i++) {
      let x = x0 + face[i * 3] / 65535 * w, y = y0 + face[i * 3 + 1] / 65535 * h; const l = face[i * 3 + 2] / 65535;
      x += Math.sin(t * .7 + y * .012) * 1.1; y += Math.cos(t * .6 + x * .01) * 1.1;
      const dx = x - mouse.x, dy = y - mouse.y, r = Math.hypot(dx, dy), far = 90;
      if (r < far) { const f = (1 - r / far) ** 2 * 46 / (r + 1); x += dx * f; y += dy * f; }
      put(i, x, y, (2.3 + 3.1 * l) * k, warm(l), .35 + .65 * l);
    }
  }

  // the break-in: four walls with a door in each, and somebody walking through them
  const COLS = 50, ROWS = 36, wall = [], SAFE = 1900, PATH = 2000;
  for (let w = 0; w < 4; w++) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const door = Math.abs(c - (COLS - 1) / 2) < 5 && r < 19;
    if (door && w < 3) continue;
    wall.push([(w - 1.5) * 2.5, (r / (ROWS - 1)) * 2.3 - 1.15, (c / (COLS - 1) - .5) * 3.1, w, door]);
  }
  const story = window.story = { cut: false, held: false }, cam = { yaw: 1.38, pitch: -.06, zoom: 1.5, x: .5, y: .5 };
  const VIEWS = { doors: { yaw: 1.4, pitch: -.26, zoom: .74, x: .76, y: .5 }, held: { yaw: .62, pitch: -.24, zoom: .54, x: .27, y: .5 }, lesson: { yaw: .3, pitch: -.34, zoom: .7, x: .5, y: .31 } };
  const spot = (x, y, z) => { const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch); const a = x * cy - z * sy, b = x * sy + z * cy, u = y * cp - b * sp, d = y * sp + b * cp, k = 7.5 / (7.5 + d) * unit * cam.zoom; return [cam.x * W + a * k, cam.y * H - u * k, k / unit]; };
  let unit = 100;
  function drawWalls(t, name, dt) {
    const v = VIEWS[phone && name === 'held' ? 'lesson' : name], e = calm ? 1 : 1 - Math.exp(-dt * 2.2);
    for (const k in v) cam[k] = mix(cam[k], phone && k === 'x' ? .5 : phone && k === 'y' ? .3 : v[k], e);
    unit = phone ? Math.min(W / 8.6, H / 7) : Math.min(W / 11.5, H / 5.6);
    const sway = Math.sin(t * .25) * .05, was = cam.yaw; cam.yaw += sway;
    let i = 0;
    for (; i < wall.length; i++) {
      const [x, y, z, w, door] = wall[i], [px, py, k] = spot(x, y, z), hold = w === 3 && (story.held || name === 'lesson');
      const c = w === 3 ? (hold ? TEAL : BONE) : mix3(WINE, AMBER, .25 + w * .3), beat = hold ? .75 + .25 * Math.sin(t * 2 - y * 3) : 1;
      put(i, px, py, (door ? 3.4 : 2.1) * k * Math.max(.75, unit / 110), c, (w === 3 ? .85 * beat : .55) * clamp(1.15 - Math.abs(z) * .22));
    }
    const end = i + SAFE;
    for (let n = 0; i < end; i++, n++) { // what they were after: a round store of records behind the last wall
      const ring = n % 13, a = R[i] * Math.PI * 2 + t * .2, y = (ring / 12 - .5) * 1.7, [px, py, k] = spot(5.1 + Math.cos(a) * .72, y, Math.sin(a) * .72);
      put(i, px, py, 2 * k * Math.max(.75, unit / 110), story.held || name === 'lesson' ? TEAL : AMBER, .8);
    }
    for (let n = 0; n < PATH && i < N; i++, n++) { // the visitor
      const off = R[i], far = story.cut ? off : (off + t * .13) % 1, x = -6.2 + far * 9.85, hit = clamp((far - .955) / .045), wide = .1 + hit * 1.1;
      const [px, py, k] = spot(x - hit * .5, -.72 + (R[i + N] - .5) * wide * 1.6 + hit * .3, (R[i + 2 * N] - .5) * wide * 2.4);
      put(i, px, py, (story.cut ? 1.8 : 3) * Math.min(k, 2.2) * Math.max(.75, unit / 110), story.cut ? ASH : mix3(BONE, AMBER, R[i + N]), (story.cut ? .5 : 1 - hit * .6) * clamp((5 - k) / 2.4));
    }
    for (; i < N; i++) { const [px, py, k] = spot((R[i] - .5) * 13, -1.17, (R[i + N] - .5) * 5); put(i, px, py, 1.5 * Math.min(k, 2), ASH, .45 * clamp((3 - k) / 1.4)); }
    name === 'doors' || document.querySelectorAll('.tag').forEach((el, w) => { const [x, y] = spot((w - 1.5) * 2.5, name === 'lesson' ? 1.75 : 1.6, 0); el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; });
    cam.yaw = was;
  }
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

  // a picture: the points draw it, then the real one shows through
  const picture = document.querySelector('.draws img'); let ink = null;
  function readPicture() {
    const c = document.createElement('canvas'), w = c.width = 480, h = c.height = Math.round(480 * picture.naturalHeight / picture.naturalWidth), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(picture, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, sum = new Float32Array(w * h); let s = 0;
    for (let k = 0; k < sum.length; k++) sum[k] = s += (Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) / 255) ** 3;
    ink = Array.from({ length: N }, (_, i) => { let lo = 0, hi = sum.length - 1; const v = (i + R[i]) / N * s; while (lo < hi) { const m = lo + hi >> 1; sum[m] < v ? lo = m + 1 : hi = m; } return [(lo % w + R[i]) / w, (Math.floor(lo / w) + R[i + N]) / h, [d[lo * 4] / 255, d[lo * 4 + 1] / 255, d[lo * 4 + 2] / 255]]; });
  }
  function drawPicture(t, since) {
    if (!ink) { if (picture.complete && picture.naturalWidth) readPicture(); else return; }
    const b = picture.getBoundingClientRect(), top = canvas.getBoundingClientRect().top, gone = calm ? 0 : 1 - clamp((since - 1.7) / .8);
    picture.classList.toggle('on', since > 1.5 || calm);
    for (let i = 0; i < N; i++) put(i, b.left + ink[i][0] * b.width, b.top - top + ink[i][1] * b.height, b.width / 520, ink[i][2], gone);
  }

  // the exam clock: every second, only the points of the changed digits move
  const glyphs = {}, SLOT = [2900, 2900, 900, 2900, 2900]; let left = 90 * 60;
  function readGlyphs() {
    const c = document.createElement('canvas'); c.width = 200; c.height = 260; const x = c.getContext('2d', { willReadFrequently: true });
    x.font = '260px Redaction, Georgia, serif'; x.textAlign = 'center'; x.fillStyle = '#fff';
    for (const g of '0123456789:') { x.clearRect(0, 0, 200, 260); x.fillText(g, 100, 218); const d = x.getImageData(0, 0, 200, 260).data, on = []; for (let k = 3; k < d.length; k += 4) if (d[k] > 128) on.push(k >> 2); const n = g === ':' ? 900 : 2900; glyphs[g] = Array.from({ length: n }, (_, i) => { const k = on[Math.floor((i + R[i]) / n * on.length)]; return [(k % 200 + R[i]) / 200 - .5, (Math.floor(k / 200) + R[i + N]) / 260 - .5]; }); }
  }
  function drawClock(t, since) {
    const s = left - (calm ? 0 : Math.floor(since * 1)), text = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const h = Math.min(phone ? H * .3 : H * .5, W * .3), w = h * 200 / 260, x0 = W / 2, y0 = phone ? H * .3 : H * .36, at = [-1.62, -.78, 0, .78, 1.62];
    let i = 0;
    for (let n = 0; n < 5; n++) for (const [gx, gy] of glyphs[text[n]]) { const l = .45 + .55 * R[i]; put(i, x0 + (at[n] + gx) * w + Math.sin(t + R[i] * 6) * .7, y0 + gy * h, (2 + 2 * R[i + N]) * h / 420, n > 2 ? mix3(AMBER, BONE, l - .3) : warm(l), .9); i++; }
  }

  // the field: 616 lessons, one plant each
  const COURSE = JSON.parse(canvas.dataset.courses), ACROSS = 44, KIDS = 20, owner = COURSE.flatMap(([n], c) => Array(n).fill(c)), TINT = COURSE.map(([, h]) => hex(h)), heads = new Float32Array(616 * 3);
  const field = window.field = { hot: -1, owner, find(x, y) { let best = -1, near = phone ? 40 : 34; for (let k = 0; k < 616; k++) { const d = Math.hypot(heads[k * 3] - x, heads[k * 3 + 1] - y); if (d < near) { near = d; best = k; } } return best; }, at: k => [heads[k * 3], heads[k * 3 + 1]] };
  function drawField(t) {
    const top = phone ? H * .13 : H * .5, bottom = phone ? H * .52 : H * .97;
    for (let k = 0; k < 616; k++) {
      const row = 13 - Math.floor(k / ACROSS), col = k % ACROSS, z = 1 - row / 13, near = .42 + .58 * z * z, shift = ((row * 7) % 3 - 1) * .3;
      const x = W / 2 + (col + .5 + shift - ACROSS / 2) / ACROSS * W * (.8 + .5 * z), gust = Math.sin(t * .9 - col * .22 + row * .35) + .4 * Math.sin(t * 1.7 + k), ground = top + (bottom - top) * (.18 + .82 * z ** 1.35), hot = k === field.hot, tall = (phone ? 26 : 58) * near * (.8 + .35 * R[k]) * (hot ? 1.5 : 1) * Math.min(1.25, H / 800), hx = x + gust * 5 * near, hy = ground - tall;
      heads[k * 3] = hx; heads[k * 3 + 1] = hy; const c = TINT[owner[k]], size = (phone ? 1.9 : 3.5) * near * (hot ? 1.5 : 1);
      for (let n = 0; n < KIDS; n++) {
        const i = k * KIDS + n;
        if (n < 6) { const f = n / 6; put(i, mix(x, hx, f * f), mix(ground, hy, f), size * .6, mix3(c, ASH, .55), .35 + .3 * z); }
        else { const m = n - 6, a = m * 2.4 + t * .15, r = Math.sqrt(m / 14) * (phone ? 5.4 : 13) * near * (hot ? 2 : 1); put(i, hx + Math.cos(a) * r, hy + Math.sin(a) * r * .86, size, hot ? BONE : mix3(c, BONE, m < 4 ? .6 : 0), .45 + .55 * z); }
      }
    }
    for (let i = 616 * KIDS; i < N; i++) { const y = (R[i + N] * H - t * 9 * (.4 + R[i])) % H; put(i, (R[i] * W + Math.sin(t * .3 + i) * 20), (y + H) % H, 1.5, BONE, .3); }
  }

  const SCENES = { face: drawFace, doors: (t, s, dt) => drawWalls(t, 'doors', dt), held: (t, s, dt) => drawWalls(t, 'held', dt), lesson: (t, s, dt) => drawWalls(t, 'lesson', dt), draws: drawPicture, clock: drawClock, field: drawField };
  let scene = '', begun = 0, t = 0, last = 0, still = false, seen = true, asked = false;
  function size() { D = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; phone = W < 1100; canvas.width = W * D; canvas.height = H * D; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(gl.getUniformLocation(prog, 's'), W, H); gl.uniform1f(gl.getUniformLocation(prog, 'd'), D); wake(); }
  function wake() { if (!asked && seen) { asked = true; requestAnimationFrame(frame); } }
  window.wakeStage = wake;
  function frame(ms) {
    asked = false; const dt = Math.max(.001, Math.min(.05, (ms - last) / 1000)); last = ms; if (!still && !calm) t += dt;
    const mid = innerHeight * .55, act = acts.find(a => { const r = a.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }) || acts[0], name = act.dataset.scene;
    if (name !== scene) { scene = name; begun = ms; stage.dataset.now = name; }
    const since = (ms - begun) / 1000; SCENES[name](t, name === 'clock' && still ? 0 : since, dt);
    const base = calm ? 1e9 : mix(1.6, 9, clamp(since / 2.2)); let moving = 0;
    for (let i = 0; i < N; i++) { const o = i * 7, k = 1 - Math.exp(-dt * base * (.5 + R[i])); for (let c = 0; c < 7; c++) { const d = aim[o + c] - now[o + c]; now[o + c] += d * k; if (c < 2 && Math.abs(d) > .4) moving++; } }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, now); gl.clearColor(...BACK, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
    if (!calm && !(still && since > 4 && !moving)) wake();
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; document.getElementById('still').classList.toggle('on', seen); last = performance.now(); wake(); }).observe(stage);
  addEventListener('resize', size); addEventListener('scroll', wake, { passive: true });
  stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX; mouse.y = e.clientY - b.top; wake(); } });
  stage.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
  document.getElementById('still').onclick = e => { still = !still; e.target.setAttribute('aria-pressed', still); e.target.textContent = still ? 'Let it move' : 'Hold still'; wake(); };
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', () => location.reload());
  for (let i = 0; i < N; i++) { now[i * 7] = R[i] * innerWidth; now[i * 7 + 1] = R[i + N] * innerHeight; now[i * 7 + 2] = 1; }
  picture.addEventListener('load', wake);
  const ready = document.fonts ? document.fonts.load('260px Redaction') : Promise.resolve(); readGlyphs(); ready.then(() => { readGlyphs(); wake(); });
  fetch('/courses/art/face.bin').then(r => r.arrayBuffer()).then(b => { face = new Uint16Array(b); wake(); });
  size();
})();
