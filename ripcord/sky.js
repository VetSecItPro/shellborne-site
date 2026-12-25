// The sky behind the whole jump, from the plane door to the grass. Loaded after ripcord.js, whose `still`, `open` and `depth` it reads.
// Everything is lit from the upper left, where the moon is. Clouds and ground are painted once and then only moved.
{
  const cv = $('sky'), g = cv.getContext('2d'), land = document.querySelector('.land'), pit = $('diver');
  const KEYS = [[0, [5, 5, 18], [22, 26, 70]], [.3, [9, 26, 66], [20, 64, 112]], [.62, [32, 22, 66], [92, 40, 74]], [.86, [22, 14, 44], [132, 54, 48]], [1, [20, 13, 38], [138, 62, 42]]];
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`, rgba = (c, a) => `rgba(${c},${a})`, R = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
  let W, H, D = 1, wind = 1, was = scrollY, rush = 0, last = 0, t = 0, near, far;
  const sheet = (w, h, draw, d = 1) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const p = c.getContext('2d'); p.scale(d, d); draw(p); return c; };
  const poly = (p, pts, fill) => { p.fillStyle = fill; p.beginPath(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); p.fill(); };

  // A cumulus: billows from back to front, each with a lit crown and a shaded belly, on one flat base.
  const NIGHT = [[98, 113, 160], [62, 76, 124], [33, 42, 86]], DUSK = [[158, 98, 106], [104, 58, 88], [58, 34, 68]];
  const cloud = (n, [lit, body, belly]) => sheet(640, 300, p => {
    const puffs = [], peak = .3 + R(n + 5) * .4;
    for (let i = 0; i < 62; i++) {
      const u = R(i * 3 + n * 71), hump = Math.max(.1, Math.sin(Math.PI * u) ** .8 * (1 - Math.abs(u - peak) * .75) + .22 * Math.sin(u * 13 + n * 2) * Math.sin(Math.PI * u)), k = R(i * 7 + n * 13);
      puffs.push({ x: 66 + u * 508, y: 226 - hump * 168 * k, r: (15 + 36 * hump) * (.6 + R(i * 5 + n) * .55) * (1.2 - k * .45) });
    }
    puffs.sort((a, b) => a.y - b.y);
    const dab = (x, y, r, c, stops) => { const q = p.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, m]) => q.addColorStop(o, rgba(c, m))); p.fillStyle = q; p.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const { x, y, r } of puffs) dab(x, y, r, body, [[0, 1], [.74, .96], [1, 0]]);
    p.globalCompositeOperation = 'source-atop'; const fall = p.createLinearGradient(0, 60, 0, 236); fall.addColorStop(0, rgba(body, 0)); fall.addColorStop(1, rgba(belly, .95)); p.fillStyle = fall; p.fillRect(0, 0, 640, 300);
    for (const { x, y, r } of puffs) { const high = Math.min(1, Math.max(.12, 1.12 - (y - 50) / 165)); dab(x + r * .2, y + r * .26, r * 1.5, belly, [[0, .34], [.6, .2], [1, 0]]); dab(x - r * .3, y - r * .34, r * .98, lit, [[0, .78 * high], [.45, .44 * high], [1, 0]]); }
    p.globalCompositeOperation = 'source-over';
    // the flat base: cut soft, then a few torn shreds under it
    p.globalCompositeOperation = 'destination-out'; const cut = p.createLinearGradient(0, 206, 0, 252); cut.addColorStop(0, 'rgba(0,0,0,0)'); cut.addColorStop(1, '#000'); p.fillStyle = cut; p.fillRect(0, 206, 640, 94);
    p.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 7; i++) { const x = 120 + R(i + n * 9) * 380, w = 40 + R(i * 4 + n) * 90; p.save(); p.translate(x, 238 + R(i * 6 + n) * 26); p.scale(1, .07); const q = p.createRadialGradient(0, 0, 0, 0, 0, w); q.addColorStop(0, rgba(belly, .6)); q.addColorStop(1, rgba(belly, 0)); p.fillStyle = q; p.fillRect(-w, -w, w * 2, w * 2); p.restore(); }
  });
  const puff = [NIGHT, DUSK].map(c => [1, 2, 3, 4].map(n => cloud(n, c)));
  const veil = sheet(700, 160, p => { p.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = 30 + R(i * 2) * 460, y = 30 + R(i * 5) * 100, q = p.createLinearGradient(x, 0, x + 180, 0); q.addColorStop(0, 'rgba(170,184,226,0)'); q.addColorStop(.4, 'rgba(170,184,226,.16)'); q.addColorStop(1, 'rgba(170,184,226,0)'); p.strokeStyle = q; p.lineWidth = .8 + R(i * 9) * 2.4; p.beginPath(); p.moveTo(x, y); p.bezierCurveTo(x + 60, y - 3, x + 110, y - 8, x + 180, y - 26 * R(i * 3)); p.stroke(); } });
  const streak = sheet(3, 200, p => { const q = p.createLinearGradient(0, 0, 0, 200); q.addColorStop(0, 'rgba(226,232,255,0)'); q.addColorStop(.75, 'rgba(226,232,255,.8)'); q.addColorStop(1, 'rgba(226,232,255,0)'); p.fillStyle = q; p.fillRect(.7, 0, 1.5, 200); });

  const moon = sheet(76, 76, p => {
    p.translate(38, 38); const disc = p.createRadialGradient(-12, -14, 2, 0, 0, 30); disc.addColorStop(0, '#f4ecd9'); disc.addColorStop(.7, '#d9cfbd'); disc.addColorStop(1, '#a79f98'); p.fillStyle = disc; p.beginPath(); p.arc(0, 0, 28, 0, TAU); p.fill(); p.save(); p.clip();
    p.fillStyle = '#b3aa9f8c'; for (const [x, y, a, b, r] of [[-12, -9, 8, 6, .4], [-2, -15, 5, 4, 0], [-13, 6, 6, 9, .3], [3, -3, 7, 5, -.3], [2, 12, 9, 5, .2]]) { p.beginPath(); p.ellipse(x, y, a, b, r, 0, TAU); p.fill(); }
    for (const [x, y, r] of [[-19, -1, 2.4], [-5, 19, 3], [-8, -20, 1.8], [-16, 14, 1.6], [6, -13, 1.7], [-6, 3, 1.5]]) { p.fillStyle = '#968d85'; p.beginPath(); p.arc(x, y, r, 0, TAU); p.fill(); p.fillStyle = '#efe6d3'; p.beginPath(); p.arc(x + .8, y + .8, r * .74, 0, TAU); p.fill(); }
    const dark = p.createRadialGradient(17, 9, 16, 17, 9, 38); dark.addColorStop(0, '#0b0c26'); dark.addColorStop(.5, '#0b0c26f2'); dark.addColorStop(.72, '#0b0c2600'); p.fillStyle = dark; p.fillRect(-38, -38, 76, 76); p.restore();
  }, 2);

  // The jump plane: a high-wing twin with the back door open and somebody's light on.
  const plane = sheet(210, 90, p => {
    p.lineJoin = p.lineCap = 'round'; const metal = p.createLinearGradient(0, 32, 0, 66); metal.addColorStop(0, '#b4bfdc'); metal.addColorStop(.45, '#7682a8'); metal.addColorStop(1, '#363f66');
    poly(p, [[158, 42], [180, 10], [195, 10], [188, 44]], '#6b779e'); poly(p, [[166, 32], [180, 10], [195, 10], [192, 24]], '#FF7A1F'); p.strokeStyle = '#2b3357'; p.lineWidth = 1; p.beginPath(); p.moveTo(185, 12); p.lineTo(179, 42); p.stroke();
    p.fillStyle = metal; p.beginPath(); p.moveTo(14, 53); p.bezierCurveTo(16, 45, 30, 43, 40, 41); p.lineTo(52, 32); p.lineTo(118, 32); p.bezierCurveTo(150, 33, 178, 38, 194, 41); p.lineTo(194, 46); p.bezierCurveTo(168, 52, 138, 62, 104, 64); p.lineTo(44, 64); p.bezierCurveTo(26, 64, 14, 60, 14, 53); p.fill();
    p.strokeStyle = '#FF7A1F'; p.lineWidth = 2.6; p.beginPath(); p.moveTo(17, 54); p.lineTo(108, 54); p.bezierCurveTo(140, 53, 168, 48, 192, 43.5); p.stroke();
    poly(p, [[42, 42], [53, 34], [60, 34], [60, 43]], '#172044'); poly(p, [[44, 41.5], [53, 35.4], [55, 35.4], [48, 42]], '#9fb4e6'); p.strokeStyle = '#8d99bf'; p.lineWidth = .9; p.beginPath(); p.moveTo(53, 34); p.lineTo(53, 43); p.stroke();
    for (let i = 0; i < 5; i++) { p.fillStyle = i === 2 ? '#ffd38a' : '#18214a'; p.beginPath(); p.roundRect(66 + i * 9.5, 38, 5.4, 6.4, 1.6); p.fill(); }
    p.fillStyle = '#ffcf85'; p.fillRect(117, 38, 17, 21); p.fillStyle = '#e0913f'; p.fillRect(117, 54, 17, 5); p.fillStyle = '#231a2e'; p.beginPath(); p.arc(126, 46, 3.2, 0, TAU); p.fill(); p.beginPath(); p.roundRect(122.4, 49, 7.4, 10, 2.6); p.fill(); p.strokeStyle = '#3b4469'; p.lineWidth = 1.2; p.strokeRect(117, 38, 17, 21);
    p.strokeStyle = '#4d5880'; p.lineWidth = .7; for (const x of [61, 112, 144, 160]) { p.beginPath(); p.moveTo(x, 34 + (x > 140 ? (x - 140) * .22 : 0)); p.lineTo(x, 63 - (x > 110 ? (x - 110) * .19 : 0)); p.stroke(); }
    p.strokeStyle = '#8693bb'; p.lineWidth = 2; p.beginPath(); p.moveTo(76, 57); p.lineTo(90, 31); p.stroke();
    p.fillStyle = '#c3cce6'; p.beginPath(); p.roundRect(58, 26, 54, 6.4, 3); p.fill(); p.fillStyle = '#5e6a92'; p.fillRect(61, 30.4, 49, 1.9);
    p.fillStyle = metal; p.beginPath(); p.moveTo(48, 31); p.bezierCurveTo(56, 25, 78, 25, 90, 32); p.bezierCurveTo(78, 40, 58, 39, 48, 35); p.fill(); p.fillStyle = '#20284a'; p.beginPath(); p.ellipse(62, 37, 4, 1.4, 0, 0, TAU); p.fill(); p.fillStyle = '#e6eaf6'; p.beginPath(); p.ellipse(47, 33, 3, 2.4, 0, 0, TAU); p.fill();
    p.strokeStyle = '#4d5880'; p.lineWidth = 2; p.beginPath(); p.moveTo(82, 63); p.lineTo(79, 72); p.moveTo(82, 63); p.lineTo(88, 72); p.moveTo(28, 62); p.lineTo(27, 71); p.stroke(); for (const [x, r] of [[79, 4.6], [89, 4.6], [27, 3.6]]) { p.fillStyle = '#12162e'; p.beginPath(); p.arc(x, 74, r, 0, TAU); p.fill(); p.fillStyle = '#8d99bf'; p.beginPath(); p.arc(x, 74, r * .4, 0, TAU); p.fill(); }
  }, 2);
  const balloon = sheet(80, 120, p => {
    p.save(); p.beginPath(); p.moveTo(31, 84); p.bezierCurveTo(8, 60, 4, 46, 6, 34); p.bezierCurveTo(10, 10, 26, 4, 40, 4); p.bezierCurveTo(54, 4, 70, 10, 74, 34); p.bezierCurveTo(76, 46, 72, 60, 49, 84); p.closePath(); p.clip();
    ['#d98a5a', '#EBDDB5', '#c96b4a', '#e6d6ae', '#b85a43', '#cdbb95', '#8e4238'].forEach((c, i) => { p.fillStyle = c; const a = Math.sin((i / 7 - .5) * Math.PI), b = Math.sin(((i + 1) / 7 - .5) * Math.PI); p.beginPath(); p.moveTo(40, 0); p.bezierCurveTo(40 + a * 46, 20, 40 + a * 42, 56, 40 + a * 9, 88); p.lineTo(40 + b * 9, 88); p.bezierCurveTo(40 + b * 42, 56, 40 + b * 46, 20, 40, 0); p.fill(); });
    const sh = p.createLinearGradient(6, 0, 76, 40); sh.addColorStop(0, '#ffffff30'); sh.addColorStop(.4, '#ffffff00'); sh.addColorStop(1, '#1a0d2899'); p.fillStyle = sh; p.fillRect(0, 0, 80, 90); p.fillStyle = '#3d1c3d80'; p.fillRect(0, 46, 80, 5); p.restore();
    p.strokeStyle = '#d9c9b0'; p.lineWidth = .8; p.beginPath(); for (const [a, b] of [[31, 33], [37, 37], [43, 43], [49, 47]]) { p.moveTo(a, 84); p.lineTo(b, 98); } p.stroke(); p.fillStyle = '#ffce7a'; p.beginPath(); p.ellipse(40, 87, 1.6, 4, 0, 0, TAU); p.fill();
    p.fillStyle = '#8a5a34'; p.beginPath(); p.roundRect(32, 98, 16, 12, 2.4); p.fill(); p.strokeStyle = '#5e3a22'; p.beginPath(); for (let i = 0; i < 4; i++) { p.moveTo(32, 100.5 + i * 2.6); p.lineTo(48, 100.5 + i * 2.6); } p.stroke(); p.fillStyle = '#c08a55'; p.fillRect(31, 97, 18, 2.2);
  }, 2);

  const clouds = Array.from({ length: 9 }, (_, i) => ({ x: (i * .381 + R(i + 3) * .2) % 1.1, y: (i * .29 + R(i * 5 + 1) * .2) % 1.6 - .3, z: .32 + (i / 8) * .85, n: i % 4 })), lines = Array.from({ length: 46 }, (_, i) => ({ x: R(i * 2 + 8), y: R(i * 11), z: .4 + R(i * 4) }));
  const stars = Array.from({ length: 170 }, (_, n) => ({ x: R(n * 3), y: n > 110 ? (R(n * 3) * .55 + R(n * 5 + 2) * .16 + .1) : R(n * 5 + 2), r: n < 9 ? 1.5 : n > 110 ? .5 : .6 + R(n) * .5, a: n > 110 ? .3 : .35 + R(n) * .5, c: ['#fff', '#cfdcff', '#ffe6c4'][n % 3], s: 1 + R(n * 8) * 2 }));
  // One constellation up there is not in any book.
  const CHUTE = [[0, 22], [9, 7], [26, 0], [43, 7], [52, 22], [39, 17], [26, 22], [13, 17], [0, 22], [26, 58], [52, 22]];

  // ---- The ground, painted once per window size. Heights count down from 300 above the foot of the page.
  const GH = 300, ridge = (x, n) => Math.sin(x * .0043 + n * 2) * 20 + Math.sin(x * .0127 + n) * 8 + Math.sin(x * .031 + n * 5) * 3;
  const hills = () => sheet(W, GH + 60, p => {
    // mountains with a lit and a shaded face
    for (let m = 0; m < 2; m++) for (let i = -1; i < W / 150 + 1; i++) { const x = i * 150 + R(i + m * 30) * 80, h = (m ? 46 : 74) + R(i * 3 + m) * 44, w = 120 + R(i * 7 + m) * 60, y = 128 - h, foot = 170; poly(p, [[x - w, foot], [x - w * .45, y + h * .52], [x - w * .3, y + h * .4], [x, y], [x + w * .3, y + h * .45], [x + w, foot]], m ? '#4a2440' : '#5f2f47'); poly(p, [[x, y], [x + w * .3, y + h * .45], [x + w, foot], [x + w * .2, foot], [x + w * .1, y + h * .62], [x - w * .04, y + h * .34]], m ? '#381b35' : '#4b253f'); if (!m) poly(p, [[x, y], [x - w * .13, y + h * .2], [x - w * .07, y + h * .17], [x - w * .03, y + h * .28], [x + w * .03, y + h * .15], [x + w * .1, y + h * .18]], '#c58d86'); }
    // rolling hills with a rim of last light and rows of far trees
    for (let n = 0; n < 2; n++) { const top = x => 118 + n * 24 + ridge(x, n) * .6, q = p.createLinearGradient(0, 100, 0, 210); q.addColorStop(0, ['#4a2137', '#33182b'][n]); q.addColorStop(1, ['#321729', '#22111f'][n]); p.fillStyle = q; p.beginPath(); p.moveTo(0, GH + 60); for (let x = 0; x <= W + 12; x += 12) p.lineTo(x, top(x)); p.lineTo(W, GH + 60); p.fill(); p.strokeStyle = ['#8d4a4e', '#6a3440'][n]; p.lineWidth = 1.2; p.beginPath(); for (let x = 0; x <= W + 12; x += 12) p[x ? 'lineTo' : 'moveTo'](x, top(x)); p.stroke();
      for (let i = 0; i < W / 9; i++) { if (R(i * 3 + n) > .62) continue; const x = i * 9 + R(i) * 7, y = top(x) + 2, r = 2.4 + R(i * 5) * 3.6; p.fillStyle = ['#3b1b30', '#241222'][n]; p.beginPath(); p.arc(x, y - r * .6, r, 0, TAU); p.fill(); } }
  }, D);
  const pine = (p, x, b, h, dark) => { p.fillStyle = '#1a0f14'; p.fillRect(x - 1.2, b - h * .14, 2.4, h * .16); for (let k = 0; k < 5; k++) { const y = b - h + k * h * .175, w = h * (.075 + k * .042), low = y + h * .27; poly(p, [[x, y], [x + w * .6, low - 3], [x + w, low], [x + w * .45, low - 1.5], [x, low + 1.5], [x - w * .5, low - 1.5], [x - w, low], [x - w * .55, low - 3]], dark ? '#170d17' : '#1f121d'); poly(p, [[x, y], [x - w * .55, low - 3], [x - w, low], [x - w * .5, low - 1.5], [x - w * .15, low - 2]], dark ? '#2c1a29' : '#442638'); } };
  const field = () => sheet(W, GH + 260, p => {
    const S = Math.min(1, Math.max(.62, W / 1100)), hor = 152, mid = W / 2, base = p.createLinearGradient(0, hor, 0, GH + 40); base.addColorStop(0, '#4a2c30'); base.addColorStop(1, '#1e1419'); p.fillStyle = base; p.fillRect(0, hor, W, GH + 260);
    // the quilt: farm strips running to one point far away
    const rows = [0, 9, 23, 45, 80, 150], tone = ['#54373199', '#43303399', '#5d3f3399', '#3c2a3099', '#4b3a2f99', '#33272c99'];
    for (let r = 0; r < 5; r++) for (let c = -9; c < 9; c++) { const y1 = hor + rows[r], y2 = hor + rows[r + 1], X = (k, y) => mid + k * (40 + (y - hor) * 1.9) * (W / 900 + .25), a = X(c + (r % 2) * .4, y1), b = X(c + 1 + (r % 2) * .4, y1), e = X(c + 1 + (r % 2) * .4, y2), f = X(c + (r % 2) * .4, y2); if (b < 0 && e < 0 || a > W && f > W) continue; const k = Math.floor(R(r * 19 + c * 7) * 6); poly(p, [[a, y1], [b, y1], [e, y2], [f, y2]], tone[k]); if (k % 2) { p.strokeStyle = k > 3 ? '#6b4c3a80' : '#2a1b2180'; p.lineWidth = .7; p.beginPath(); for (let u = 1; u < 9; u++) { p.moveTo(a + (b - a) * u / 9, y1); p.lineTo(f + (e - f) * u / 9, y2); } p.stroke(); } p.strokeStyle = '#23161c'; p.lineWidth = .8 + r * .25; p.beginPath(); p.moveTo(a, y1); p.lineTo(f, y2); p.lineTo(e, y2); p.stroke(); }
    // a creek with the sky in it, and a dirt road to the hangar
    p.strokeStyle = '#a4615599'; p.lineWidth = 2.5 * S; p.beginPath(); p.moveTo(W * .62, hor + 2); p.bezierCurveTo(W * .7, hor + 10, W * .6, hor + 18, W * .72, hor + 26); p.bezierCurveTo(W * .84, hor + 36, W * .92, hor + 34, W, hor + 48); p.stroke();
    p.strokeStyle = '#7d5a48'; p.lineWidth = 7 * S; p.beginPath(); p.moveTo(W * .2, hor + 40); p.bezierCurveTo(W * .24, hor + 66, W * .36, hor + 60, mid - 118 * S, hor + 74); p.stroke(); p.strokeStyle = '#5b3f36'; p.lineWidth = 1.2; p.stroke();
    for (let n = 0; n < W / 26; n++) { const x = n * 26 + R(n) * 22; if (Math.abs(x - W * .2) < 84 * S || Math.abs(x - W * .8) < 70 * S || Math.abs(x - mid) < 60) continue; pine(p, x, hor + 6 + R(n * 5) * 7, (22 + R(n * 3) * 30) * S, n % 3 === 0); }
    // the hangar, somebody left the lights on
    p.save(); p.translate(W * .2, hor + 40); p.scale(S, S); p.fillStyle = '#0d080d80'; p.beginPath(); p.ellipse(12, 1, 82, 6, 0, 0, TAU); p.fill();
    p.fillStyle = '#5b3a42'; p.beginPath(); p.moveTo(-62, 0); p.lineTo(-62, -30); p.quadraticCurveTo(0, -74, 62, -30); p.lineTo(62, 0); p.fill(); p.strokeStyle = '#3c242d'; p.lineWidth = 1; for (let x = -54; x < 60; x += 9) { p.beginPath(); p.moveTo(x, 0); p.lineTo(x, -34 - (1 - (x / 62) ** 2) * 17); p.stroke(); } p.strokeStyle = '#a9716a'; p.lineWidth = 2.4; p.beginPath(); p.moveTo(-64, -29); p.quadraticCurveTo(0, -75, 64, -29); p.stroke();
    p.fillStyle = '#f0b465'; p.fillRect(-36, -30, 72, 30); p.fillStyle = '#c67c3d'; p.fillRect(-36, -8, 72, 8); p.fillStyle = '#6e4338'; p.fillRect(-46, -31, 17, 31); p.fillRect(29, -31, 17, 31); p.strokeStyle = '#43272b'; p.strokeRect(-46, -31, 17, 31); p.strokeRect(29, -31, 17, 31);
    p.fillStyle = '#5a3b45'; p.beginPath(); p.moveTo(-21, -10); p.quadraticCurveTo(0, -22, 21, -10); p.quadraticCurveTo(0, -4, -21, -10); p.fill(); p.fillRect(-27, -17, 54, 2.6); p.beginPath(); p.moveTo(-3, -14); p.lineTo(0, -26); p.lineTo(3, -14); p.fill(); p.fillRect(-9, -7, 2, 7); p.fillRect(7, -7, 2, 7);
    poly(p, [[-36, 0], [36, 0], [54, 13], [-48, 13]], '#f0b46530'); p.fillStyle = '#f6d9a0'; p.beginPath(); p.arc(0, -47, 2, 0, TAU); p.fill(); p.restore();
    // the farmhouse, with a fence and hay
    p.save(); p.translate(W * .8, hor + 42); p.scale(S, S); p.fillStyle = '#0d080d80'; p.beginPath(); p.ellipse(10, 1, 56, 5, 0, 0, TAU); p.fill(); p.fillStyle = '#6d4847'; p.fillRect(-30, -24, 42, 24); p.fillStyle = '#4b2f37'; p.fillRect(12, -24, 22, 24); poly(p, [[-35, -23], [-22, -45], [20, -45], [12, -23]], '#3a222d'); poly(p, [[20, -45], [12, -23], [37, -23]], '#5a3a40'); p.strokeStyle = '#a16a62'; p.lineWidth = 1.2; p.beginPath(); p.moveTo(-35, -23); p.lineTo(-22, -45); p.lineTo(20, -45); p.stroke(); p.strokeStyle = '#4c2f38'; p.lineWidth = .7; for (let y = -40; y < -24; y += 4) { p.beginPath(); p.moveTo(-24 - (y + 40) * .5, y); p.lineTo(18 - (y + 40) * .4, y); p.stroke(); }
    p.fillStyle = '#815650'; p.fillRect(-14, -54, 7, 13); for (const [x, y] of [[-25, -18], [-13, -18], [19, -18]]) { p.fillStyle = '#ffcb7c'; p.fillRect(x, y, 7, 8); p.strokeStyle = '#4b2f37'; p.lineWidth = 1; p.beginPath(); p.moveTo(x + 3.5, y); p.lineTo(x + 3.5, y + 8); p.moveTo(x, y + 4); p.lineTo(x + 7, y + 4); p.stroke(); } p.fillStyle = '#3a222d'; p.fillRect(-2, -16, 8, 16);
    p.strokeStyle = '#8a6153'; p.lineWidth = 1.4; for (let i = 0; i < 9; i++) { p.beginPath(); p.moveTo(44 + i * 11, 9 - i * .5); p.lineTo(44 + i * 11, -2 - i * .5); p.stroke(); } p.lineWidth = 1; for (const y of [0, 4.5]) { p.beginPath(); p.moveTo(42, y); p.lineTo(134, y - 4.5); p.stroke(); }
    for (const [x, y] of [[-62, 16], [-46, 21], [-78, 23]]) { p.fillStyle = '#8f6a42'; p.beginPath(); p.ellipse(x + 5, y, 9, 7, 0, 0, TAU); p.fill(); p.fillStyle = '#c0935a'; p.beginPath(); p.ellipse(x, y, 5.4, 7, 0, 0, TAU); p.fill(); p.strokeStyle = '#7d5a38'; p.lineWidth = .8; p.beginPath(); p.ellipse(x, y, 3.2, 4.4, 0, 0, TAU); p.stroke(); p.beginPath(); p.ellipse(x, y, 1.2, 1.8, 0, 0, TAU); p.stroke(); } p.restore();
    // the target: raked gravel, orange ring, a cloth cross in the middle
    p.save(); p.translate(mid, 234); const k = Math.min(1, W / 520); p.scale(k, k * .27); p.fillStyle = '#6a4d43'; p.beginPath(); p.arc(0, 0, 214, 0, TAU); p.fill(); p.lineWidth = 2.4; p.strokeStyle = '#553b36'; for (let r = 60; r < 212; r += 11) { p.beginPath(); p.arc(0, 0, r, 0, TAU); p.stroke(); }
    p.lineWidth = 30; p.strokeStyle = '#d9621f'; p.beginPath(); p.arc(0, 0, 166, 0, TAU); p.stroke(); p.lineWidth = 7; p.strokeStyle = '#ff9a4c'; p.beginPath(); p.arc(0, 0, 176, 2.5, 5.2); p.stroke(); p.lineWidth = 22; p.strokeStyle = '#e2cba4'; p.beginPath(); p.arc(0, 0, 96, 0, TAU); p.stroke();
    p.fillStyle = '#6a4d43cc'; for (let i = 0; i < 90; i++) { const a = R(i) * TAU, r = 80 + R(i * 3) * 106; p.beginPath(); p.arc(Math.cos(a) * r, Math.sin(a) * r, 1 + R(i * 7) * 4.6, 0, TAU); p.fill(); } p.restore();
    // the canopy, dropped in a heap behind the jumper
    p.save(); p.translate(mid + 96 * k, 216); p.scale(k, k); p.strokeStyle = '#d8c7ae'; p.lineWidth = .9; for (let i = 0; i < 7; i++) { p.beginPath(); p.moveTo(-62, 6 + i * .8); p.quadraticCurveTo(-20, 18 - i * 3, 16 + i * 9, 6 - i * 1.5); p.stroke(); } p.fillStyle = '#0d080d80'; p.beginPath(); p.ellipse(104, 14, 104, 8, 0, 0, TAU); p.fill();
    const folds = [['#FF7A35', 6, 48, 34], ['#FFE3BD', 38, 42, 44], ['#F0632A', 68, 50, 38], ['#f3d3a6', 104, 44, 30], ['#d9531f', 136, 52, 24]]; for (const [c, x, w, h] of folds) { p.fillStyle = c; p.beginPath(); p.moveTo(x, 13); p.bezierCurveTo(x - 6, 13 - h * .7, x + w * .25, 12 - h * 1.1, x + w * .5, 14 - h); p.bezierCurveTo(x + w * .9, 12 - h * .9, x + w * 1.1, 2, x + w * 1.25, 14); p.quadraticCurveTo(x + w * .6, 19, x, 13); p.fill(); p.strokeStyle = '#6d231a80'; p.lineWidth = 1.1; for (const u of [.32, .55, .8]) { p.beginPath(); p.moveTo(x + w * u, 14); p.quadraticCurveTo(x + w * (u - .12), 14 - h * .45, x + w * (u * .6 + .2), 15 - h * .86); p.stroke(); } p.strokeStyle = '#ffffff66'; p.beginPath(); p.moveTo(x + 1, 6); p.bezierCurveTo(x - 2, 10 - h * .7, x + w * .25, 13 - h * 1.06, x + w * .46, 15 - h); p.stroke(); } p.restore();
    // little flags on the rim, then grass up close
    for (const a of [-2.8, -2.2, -.95, .5, 2.4, 2.95]) { const x = mid + Math.cos(a) * 224 * k, y = 234 + Math.sin(a) * 60 * k; p.strokeStyle = '#c9b493'; p.lineWidth = 1.3; p.beginPath(); p.moveTo(x, y); p.lineTo(x, y - 20); p.stroke(); poly(p, [[x, y - 20], [x + 12, y - 16.5], [x, y - 12.5]], '#FF7A1F'); }
    for (let i = 0; i < W / 5; i++) { const x = R(i * 3) * W, y = 196 + R(i * 7) * 100, dx = (x - mid) / (226 * k), dy = (y - 234) / (62 * k); if (dx * dx + dy * dy < 1 || Math.abs(y - 214) < 20 && x > mid && x < mid + 300 * k) continue; p.strokeStyle = ['#7a5640', '#54393a', '#8d6a45'][i % 3]; p.lineWidth = 1; const h = 3 + (y - 190) * .08; p.beginPath(); for (const l of [-2.4, 0, 2.6]) { p.moveTo(x + l * .4, y); p.quadraticCurveTo(x + l * .6, y - h * .6, x + l * 1.5, y - h); } p.stroke(); }
  }, D);

  function size() { D = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; near = far = null; g.setTransform(D, 0, 0, D, 0, 0); paint(); }
  function paint() {
    const p = depth(), y0 = scrollY; let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++; const [a, b] = [KEYS[i], KEYS[i + 1]], k = Math.min(1, (p - a[0]) / (b[0] - a[0]));
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, mix(a[1], b[1], k)); s.addColorStop(1, mix(a[2], b[2], k)); g.fillStyle = s; g.fillRect(0, 0, W, H);
    const night = Math.max(0, 1 - p * 5);
    if (night) {
      for (const q of stars) { g.globalAlpha = night * q.a * (.78 + .22 * Math.sin(t * q.s + q.x * 40)); g.fillStyle = q.c; g.beginPath(); g.arc(q.x * W, q.y * H, q.r, 0, TAU); g.fill(); }
      if (W > 1000) { const cx = W * .485, cy = 262 - y0 * .1; g.strokeStyle = '#cfdcff'; g.lineWidth = .7; g.globalAlpha = night * .22; g.beginPath(); CHUTE.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](cx + x, cy + y)); g.stroke(); g.fillStyle = '#fff'; g.globalAlpha = night * .8; CHUTE.slice(0, 10).forEach(([x, y], n) => { g.beginPath(); g.arc(cx + x, cy + y, n % 3 ? 1.1 : 1.6, 0, TAU); g.fill(); }); }
      if (W > 1290) { g.globalAlpha = Math.min(1, night * 1.4); g.drawImage(moon, (W - 1160) / 4 - 34, 112 - y0 * .12, 76, 76); }
      g.globalAlpha = night * .8; g.drawImage(veil, W * .3, H * .5 - y0 * .25, W * .75, 190); g.drawImage(veil, -W * .1, H * .12 - y0 * .2, W * .6, 130);
    }
    const dusk = Math.max(0, Math.min(1, (p - .42) / .25)), put = c => { const w = 640 * c.z * (W < 700 ? .62 : 1.05); for (const [n, m] of [[0, 1 - dusk], [1, dusk]]) if (m) { g.globalAlpha = (.42 + c.z * .3) * m * Math.min(1, .5 + p * 5) * (p > .9 ? Math.max(.35, 1 - (p - .9) * 6) : 1); g.drawImage(puff[n][c.n], c.x * W - w / 2, c.y * H, w, w * .469); } };
    clouds.forEach(put); g.globalAlpha = 1;
    if (y0 < H * 1.6) { const w = W < 700 ? 118 : 168, x = ((W * .56 - t * 9) % (W + 300) + W + 300) % (W + 300) - 200, y = (W > 860 ? 84 - y0 * .8 : pit.getBoundingClientRect().top + 4) + Math.sin(t * .8) * 2; g.drawImage(plane, x, y, w, w * .43);
      const u = w / 210, prop = Math.abs(Math.sin(t * 31)); g.strokeStyle = '#dfe5f8'; g.globalAlpha = .55; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x + 45 * u, y + 33 * u, 1.4, 15 * u * (still ? 1 : .55 + prop * .45), 0, 0, TAU); g.stroke(); g.globalAlpha = still || t % 1.6 < .16 ? 1 : .15; g.fillStyle = '#ff5b4a'; g.beginPath(); g.arc(x + 188 * u, y + 9 * u, 1.9, 0, TAU); g.fill(); g.globalAlpha = 1; }
    if (W > 1290) { const y = H * .5 + (.36 - p) * H * 7; if (y > -160 && y < H) { g.globalAlpha = .92; g.drawImage(balloon, W - (W - 1160) / 4 - 34, y + Math.sin(t * .5) * 5, 76, 114); g.globalAlpha = 1; } }
    if (p > .7 && p < .985) { const bx = W * .72 - (t * 14) % (W * .5), by = H * .3 + (.86 - p) * H * 2.6; g.strokeStyle = '#1d1026'; g.lineWidth = 1.8; g.lineCap = 'round'; for (let n = 0; n < 9; n++) { const q = Math.ceil(n / 2), x = bx + q * 19, y = by + (n % 2 ? -1 : .8) * q * 9, f = Math.sin(t * 6 - q * .7) * 3.4; g.beginPath(); g.moveTo(x - 6, y - 2 - f); g.quadraticCurveTo(x - 2, y - 2, x, y); g.quadraticCurveTo(x + 2, y - 2, x + 6, y - 2 - f); g.moveTo(x - 3.4, y); g.lineTo(x + 2, y + .4); g.stroke(); } }
    const v = still ? 0 : Math.min(1, wind * .55 + Math.abs(rush) * .02); if (v) for (const l of lines) { g.globalAlpha = .3 * Math.min(1, l.z) * v; g.drawImage(streak, l.x * W, l.y * H, 2 + l.z, 40 + 150 * l.z * v); } g.globalAlpha = 1;
    ground();
  }
  function ground() {
    const foot = land.getBoundingClientRect().bottom, y = foot - GH; if (y > H + 40) return; far ||= hills(); near ||= field();
    const lag = Math.max(0, foot - (H - 150)) * .35; g.drawImage(far, 0, y + lag, W, GH + 60); g.drawImage(near, 0, y, W, GH + 260);
    // the windsock, the one thing down here that still feels the wind
    const S = Math.min(1, Math.max(.62, W / 1100)), x = W * .2 + 92 * S, b = y + 196, f = Math.sin(t * 1.7) * 2.4; g.strokeStyle = '#c9b493'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, b); g.lineTo(x, b - 58 * S); g.stroke();
    for (let n = 0; n < 5; n++) { const q = m => [x + (m * 9 + 1) * S, b + (-54 + m * m * .8 + f * m * m * .12) * S], [x1, y1] = q(n), [x2, y2] = q(n + 1), r1 = (6 - n * .7) * S, r2 = (5.3 - n * .7) * S; poly(g, [[x1, y1 - r1], [x2, y2 - r2], [x2, y2 + r2], [x1, y1 + r1]], n % 2 ? '#f3dcb6' : '#e2621f'); poly(g, [[x1, y1 + r1 * .2], [x2, y2 + r2 * .2], [x2, y2 + r2], [x1, y1 + r1]], '#3a182455'); }
  }
  const ft = $('ft'), pill = $('altim'), feet = () => { const p = depth(); ft.textContent = p > .985 ? 'On the ground' : `${(Math.round((1 - p) * 1300) * 10).toLocaleString('en-US')} ft`; pill.style.setProperty('--turn', (p > .985 ? 0 : (1 - p) * 325) + 'deg'); };
  addEventListener('scroll', () => { rush += Math.max(-60, Math.min(60, scrollY - was)); was = scrollY; feet(); if (still) paint(); }, { passive: true }); addEventListener('resize', size); size(); feet();
  requestAnimationFrame(function loop(n) {
    const dt = Math.min(.04, (n - last) / 1000); last = n; if (!still) { t += dt; wind += ((open ? .12 : 1) - wind) * dt * 2.2; rush *= 1 - Math.min(1, dt * 5); const v = wind * 1.5 + rush * .05;
      for (const c of clouds) { c.y -= v * dt * .16 * c.z; c.x += dt * .006 * c.z; if (c.y < -.5) { c.y = 1.15; c.x = Math.random(); } if (c.y > 1.3) c.y = -.45; if (c.x > 1.3) c.x = -.3; } for (const l of lines) { l.y -= v * dt * 1.5 * l.z; if (l.y < -.3) { l.y = 1.1; l.x = Math.random(); } if (l.y > 1.3) l.y = -.2; } paint(); } requestAnimationFrame(loop); });
}
