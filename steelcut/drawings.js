// The parts every SteelCut drawing is made of: rooms, faces, clips, shears, paper, a folder. The light always comes from the top left.
window.SteelCutArt = (() => {
  const TAU = Math.PI * 2, HOST = '#E8B95B', GUEST = '#62CFD9', CUT = '#FF7A66', OK = '#8FD6A0', BONE = '#F3EADF', INK = '#0a1010', PANEL = '#1c2928', DIM = '#8fa09d';
  const SANS = '"Schibsted Grotesk",sans-serif', SERIF = 'Redaction,Georgia,serif';
  const R = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
  const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); g.fill(); };
  const edge = (g, x, y, w, h, r, c, lw = 1) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); g.stroke(); };
  const line = (g, pts, c, lw = 1) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
  const down = (g, y, h, ...cs) => { const f = g.createLinearGradient(0, y, 0, y + h); cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c)); return f; };
  const slant = (g, x, y, w, h, ...cs) => { const f = g.createLinearGradient(x, y, x + w, y + h); cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c)); return f; };
  const say = (g, s, x, y, px, c, align = 'left', w = 600, face = SANS) => { g.fillStyle = c; g.font = `${w} ${px}px ${face}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };

  // Things that never change are drawn once and kept.
  const kept = new Map();
  const once = (g, key, x, y, w, h, draw, sharp = 2) => {
    let c = kept.get(key);
    if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w * sharp); c.height = Math.ceil(h * sharp); const q = c.getContext('2d'); q.scale(sharp, sharp); draw(q, w, h); kept.set(key, c); }
    g.drawImage(c, x, y, w, h);
  };

  const screw = (g, x, y, r, turn = .6) => { dot(g, x + r * .15, y + r * .25, r * 1.12, '#0007'); dot(g, x, y, r, '#8b9c98'); dot(g, x - r * .15, y - r * .15, r * .72, '#a9b9b5'); line(g, [[x - Math.cos(turn) * r * .75, y - Math.sin(turn) * r * .75], [x + Math.cos(turn) * r * .75, y + Math.sin(turn) * r * .75]], '#2b3835', r * .34); };

  // Jordan keeps books. Maya hangs curtains and foam, because rooms are her job.
  const ROOM = {
    JL: (g, w, h) => {
      g.fillStyle = slant(g, 0, 0, w, h, '#575034', '#3b3626', '#26231a'); g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff07'; for (let x = 0; x < w; x += 24) g.fillRect(x, 0, 12, h);
      box(g, 18, 34, 92, 68, 2, '#1d1a12'); box(g, 23, 39, 82, 58, 1, '#8b7446'); poly(g, [[23, 97], [48, 62], [66, 82], [82, 70], [105, 97]], '#4c4a2f'); dot(g, 84, 54, 7, '#d9b566'); // a picture of a hill
      box(g, 336, 14, 132, 256, 2, '#1c160f'); for (let s = 0; s < 4; s++) { const y = 20 + s * 58; box(g, 342, y, 120, 52, 0, '#100d09'); let x = 344; for (let i = 0; x < 446; i++) { const n = s * 20 + i, bw = 6 + R(n) * 8, bh = 30 + R(n * 3) * 17; if (R(n * 7) > .13) { box(g, x, y + 52 - bh, bw, bh, 1, ['#7a4532', '#8a6f3b', '#3f5a55', '#6b3b45', '#a08a5e', '#4d4a6a'][Math.floor(R(n * 11) * 6)]); g.fillStyle = '#ffffff2b'; g.fillRect(x, y + 52 - bh, 1.2, bh); g.fillStyle = '#e9d5a06b'; g.fillRect(x + 1.5, y + 52 - bh * .78, bw - 3, 1.4); g.fillRect(x + 1.5, y + 52 - bh * .3, bw - 3, 1.4); } x += bw + .8; } g.fillStyle = '#4a3826'; g.fillRect(338, y + 52, 128, 5); }
      line(g, [[62, 270], [62, 148]], '#17130d', 4); poly(g, [[42, 116], [82, 116], [94, 152], [30, 152]], '#d8b06a'); poly(g, [[42, 116], [54, 116], [46, 152], [30, 152]], '#f0d195'); // floor lamp
      g.fillStyle = '#120f0a'; g.fillRect(0, 246, w, 24); g.fillStyle = '#6b5434'; g.fillRect(0, 244, w, 4);
    },
    MC: (g, w, h) => {
      g.fillStyle = slant(g, 0, 0, w, h, '#7b4f3b', '#523527', '#30201a'); g.fillRect(0, 0, w, h);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const X = 338 + x * 46, Y = 22 + y * 46; box(g, X + 2, Y + 3, 42, 42, 2, '#0004'); for (let k = 0; k < 6; k++) { const v = (x + y) % 2; g.fillStyle = k % 2 ? '#2e4a4c' : '#203536'; if (v) g.fillRect(X + k * 7, Y, 7, 42); else g.fillRect(X, Y + k * 7, 42, 7); } } // foam
      g.fillStyle = '#1d120d'; g.fillRect(0, 10, 128, 5); dot(g, 130, 12, 6, '#c69a55'); for (let i = 0; i < 9; i++) { const x = i * 13; g.fillStyle = slant(g, x, 0, 13, 0, '#a2604a', '#7c4434', '#4e2a21'); g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 13, 14); g.quadraticCurveTo(x + 15 + R(i) * 4, 140, x + 13 + R(i + 3) * 5, 270); g.lineTo(x, 270); g.fill(); } // a thick curtain
      box(g, 414, 206, 34, 40, 4, '#c98d63'); g.fillStyle = '#a56d47'; g.fillRect(412, 204, 38, 7); for (let i = 0; i < 9; i++) { g.save(); g.translate(431, 206); g.rotate(-1.25 + i * .31); g.fillStyle = i % 2 ? '#4f7a56' : '#3a5f45'; g.beginPath(); g.ellipse(0, -27, 5, 27 - Math.abs(i - 4) * 2, 0, 0, TAU); g.fill(); g.restore(); }
      box(g, 120, 222, 250, 60, 18, '#2f4f50'); box(g, 126, 224, 116, 52, 12, '#3b6163'); box(g, 248, 224, 116, 52, 12, '#365a5c'); line(g, [[136, 229], [232, 229]], '#ffffff22', 2); // the couch
    },
  };
  const room = (g, who, x, y, w, h, r = 0) => { const z = Math.max(w / 480, h / 270); g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.translate(x + w / 2 - 240 * z, y + h / 2 - 135 * z); g.scale(z, z); once(g, `room${who}`, 0, 0, 480, 270, ROOM[who], 3); g.restore(); };

  const face = (g, x, y, r, who) => {
    if (r <= 0) return; const f = g.createRadialGradient(x - r * .4, y - r * .5, r * .1, x, y, r * 1.05), [a, b, c] = who === 'JL' ? ['#dcbb83', '#cba96f', '#b7935a'] : ['#e2bbab', '#d6aa98', '#c09280'];
    dot(g, x + r * .05, y + r * .09, r * 1.03, '#0005'); f.addColorStop(0, a); f.addColorStop(.6, b); f.addColorStop(1, c); dot(g, x, y, r, f);
    g.strokeStyle = '#fff5'; g.lineWidth = Math.max(.6, r * .025); g.beginPath(); g.arc(x, y, r * .97, Math.PI * .95, Math.PI * 1.7); g.stroke(); say(g, who, x, y + r * .04, r * .72, '#4a2f1d', 'center');
  };

  // A studio microphone on its arm: basket, ring, body, badge.
  const mic = (g, x, y, s, c = HOST) => {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; line(g, [[6, 26], [34, 44], [92, 34]], '#0b0f0f', 7); line(g, [[6, 25], [34, 42], [92, 32]], '#4a5654', 3); dot(g, 34, 43, 5, '#69787a');
    box(g, -13, 0, 26, 34, 5, slant(g, -13, 0, 26, 0, '#7d8b8a', '#3a4645', '#1c2423')); box(g, -15, -34, 30, 36, 13, slant(g, -15, -34, 30, 30, '#c9d2d0', '#76827f', '#39423f'));
    g.save(); g.beginPath(); g.roundRect(-13, -32, 26, 32, 11); g.clip(); g.strokeStyle = '#1a2120a0'; g.lineWidth = 1; g.beginPath(); for (let i = -34; i < 40; i += 4) { g.moveTo(i - 14, -34); g.lineTo(i + 20, 0); g.moveTo(i + 14, -34); g.lineTo(i - 20, 0); } g.stroke(); g.restore();
    box(g, -16, -3, 32, 5, 2, '#a9b5b3'); dot(g, 0, 15, 4, c); g.restore();
  };

  // Loud peaks, a brighter body inside, a hairline through the middle.
  const wave = (g, x, y, w, h, c, seed = 0, gap = 5, amp = () => 1) => {
    const n = Math.floor(w / gap), s0 = Math.floor(seed), v = i => (.16 + .84 * R(s0 + i) * Math.abs(Math.sin((i + s0) * .21))) * h * amp(i * gap / w), a = g.globalAlpha;
    g.fillStyle = c; g.globalAlpha = a * .35; g.fillRect(x, y - .5, w, 1); g.globalAlpha = a * .55; for (let i = 0; i < n; i++) { const k = v(i); g.fillRect(x + i * gap, y - k / 2, gap * .6, Math.max(1.2, k)); }
    g.globalAlpha = a; for (let i = 0; i < n; i++) { const k = v(i) * .58; g.fillRect(x + i * gap, y - k / 2, gap * .6, Math.max(1.2, k)); }
  };

  // A piece of sound on a timeline: colored header, rounded body, corner handles.
  const clip = (g, x, y, w, h, c, seed, { bad = false, name = '', gap = 6, level = .8, amp } = {}) => {
    if (w < 3) return; const top = Math.min(22, h * .15); g.save(); g.beginPath(); g.roundRect(x, y, w, h, Math.min(7, w / 3)); g.clip();
    g.fillStyle = bad ? '#3d1f1c' : down(g, y, h, '#263634', '#182221'); g.fillRect(x, y, w, h);
    if (bad) { g.strokeStyle = '#ff7a6638'; g.lineWidth = 3; g.beginPath(); for (let i = -h; i < w; i += 13) { g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); } g.stroke(); }
    g.globalAlpha *= .9; g.fillStyle = c; g.fillRect(x, y, w, top); g.globalAlpha /= .9; g.fillStyle = '#ffffff40'; g.fillRect(x, y, w, 1.3); if (name && w > name.length * top * .5) say(g, name, x + top * .45, y + top * .55, top * .72, '#1b1508');
    wave(g, x + 4, y + top + (h - top) / 2, w - 8, (h - top) * level, c, seed, gap, amp); g.restore(); edge(g, x + .5, y + .5, w - 1, h - 1, Math.min(7, w / 3), bad ? '#ff7a66b0' : '#ffffff26');
    if (w > 26) { poly(g, [[x + 2, y + top + 2], [x + 9, y + top + 2], [x + 2, y + top + 9]], '#ffffff55'); poly(g, [[x + w - 2, y + top + 2], [x + w - 9, y + top + 2], [x + w - 2, y + top + 9]], '#ffffff55'); }
  };

  const ruler = (g, x, y, w, gap, from = 0) => { g.fillStyle = '#8fa09d'; for (let i = 0; i * gap <= w; i++) g.fillRect(x + i * gap, y, 1.2, i % 5 ? 5 : 11); for (let i = 0; i * gap * 5 <= w - 20; i++) say(g, `0:${String(from + i * 5).padStart(2, '0')}`, x + i * gap * 5 + 5, y + 10, 11, '#8fa09d', 'left', 400); };

  // Steel shears: two ground blades, a pivot screw, finger loops.
  const scissors = (g, x, y, s, open, turn = 0) => {
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(s / 100, s / 100);
    for (const d of [-1, 1]) { g.save(); g.rotate(d * open); g.scale(1, d);
      g.fillStyle = down(g, -9, 16, d < 0 ? '#93a19f' : '#f2f6f5', d < 0 ? '#5f6d6b' : '#aebab8'); g.beginPath(); g.moveTo(-14, -6); g.lineTo(62, -7); g.quadraticCurveTo(92, -4, 101, 3); g.lineTo(-10, 6); g.closePath(); g.fill(); line(g, [[4, 3.4], [97, 2.4]], '#ffffffc0', 1.6);
      g.strokeStyle = '#8a621f'; g.lineWidth = 13; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-22, -2, -32, -7); g.stroke(); g.beginPath(); g.ellipse(-52, -13, 21, 15, .25, 0, TAU); g.stroke(); g.strokeStyle = HOST; g.lineWidth = 9; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-22, -2, -32, -7); g.stroke(); g.beginPath(); g.ellipse(-52, -13, 21, 15, .25, 0, TAU); g.stroke();
      g.strokeStyle = '#ffe8b4'; g.lineWidth = 2; g.beginPath(); g.ellipse(-52, -14, 22, 16, .25, Math.PI * 1.05, Math.PI * 1.6); g.stroke(); g.restore(); }
    screw(g, 0, 0, 7, .5); g.restore();
  };

  const paper = (g, x, y, w, h, r = 4) => { box(g, x + 2, y + 4, w, h, r, '#0006'); g.fillStyle = slant(g, x, y, w, h, '#fbf6ea', '#efe5d2'); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.fillStyle = '#fff9'; g.fillRect(x + r, y, w - 2 * r, 1.2); };

  // A manila folder: back() first, then what goes in it, then front().
  const folder = {
    back: (g, x, y, w, h) => { poly(g, [[x + w * .04, y + h * .1], [x + w * .09, y], [x + w * .38, y], [x + w * .43, y + h * .1], [x + w * .97, y + h * .1], [x + w * .97, y + h], [x + w * .03, y + h]], '#a97c30'); box(g, x + w * .11, y + h * .025, w * .22, h * .055, 1, '#f6efdf'); },
    front: (g, x, y, w, h, text) => { g.fillStyle = '#0005'; g.fillRect(x + 3, y - 3, w - 6, 4); g.fillStyle = slant(g, x, y, w * .5, h, '#f2ca75', '#e0ac4b', '#c18e35'); g.beginPath(); g.roundRect(x, y, w, h, [w * .012, w * .012, w * .03, w * .03]); g.fill(); g.fillStyle = '#ffe9b5'; g.fillRect(x + 1, y, w - 2, Math.max(1, h * .012));
      line(g, [[x + w * .03, y + h * .93], [x + w * .97, y + h * .93]], '#9a6e24', Math.max(.6, h * .008)); const lw = Math.min(w * .64, h * 1.7), lh = h * .42, X = x + (w - lw) / 2, Y = y + h * .28; box(g, X + 1, Y + 1.5, lw, lh, 2, '#7a551a66'); box(g, X, Y, lw, lh, 2, '#fbf4e4'); g.fillStyle = '#c4574a'; g.fillRect(X, Y, lw, lh * .1); g.fillStyle = '#b9cdd0'; g.fillRect(X + lw * .08, Y + lh * .84, lw * .84, Math.max(.6, lh * .02)); say(g, text, x + w / 2, Y + lh * .53, Math.min(lh * .52, lw * .2), '#3a2708', 'center', 400, SERIF); },
  };

  // Ten little lights in a column.
  const meter = (g, x, y, w, h, v, n = 14) => { box(g, x - 2, y - 2, w + 4, h + 4, 3, '#050909'); const s = h / n; for (let i = 0; i < n; i++) { const on = i / n < v, c = i > n - 3 ? CUT : i > n - 6 ? HOST : OK; g.globalAlpha = on ? 1 : .16; g.fillStyle = c; g.fillRect(x, y + h - (i + 1) * s + 1, w, s - 1.6); } g.globalAlpha = 1; };

  // The belt under the machine: ribbed rubber, laced where the ends meet, on rollers with real bearings, in a steel frame.
  const belt = (g, W, floor, roll) => {
    const turn = roll / 8;
    g.fillStyle = '#070c0c'; g.fillRect(0, floor + 8, W, 46);
    for (let x = 22; x < W + 20; x += 44) { const y = floor + 18; dot(g, x, y, 9.5, '#0b1211'); const f = g.createRadialGradient(x - 3, y - 4, 1, x, y, 9); f.addColorStop(0, '#94a7a3'); f.addColorStop(.55, '#526663'); f.addColorStop(1, '#2a3836'); dot(g, x, y, 8.4, f); dot(g, x, y, 4.6, '#1a2422'); g.save(); g.translate(x, y); g.rotate(turn); for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); dot(g, 0, -6.4, 1, '#16201e'); } poly(g, [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * TAU / 6) * 3.3, Math.sin(i * TAU / 6) * 3.3]), '#b3c2be'); g.restore(); }
    g.fillStyle = down(g, floor - 7, 12, '#3a4b48', '#51655f'); g.fillRect(0, floor - 7, W, 12); g.strokeStyle = '#26332f'; g.lineWidth = 2; g.beginPath(); for (let x = -20 + roll % 15; x < W + 10; x += 15) { g.moveTo(x + 5, floor - 7); g.lineTo(x, floor + 5); } g.stroke(); g.strokeStyle = '#ffffff17'; g.lineWidth = 1; g.beginPath(); for (let x = -18.4 + roll % 15; x < W + 10; x += 15) { g.moveTo(x + 5, floor - 7); g.lineTo(x, floor + 5); } g.stroke();
    for (let x = roll % 760 - 40; x < W; x += 760) { for (let i = 0; i < 4; i++) { g.save(); g.translate(x - i * .9, floor - 5.6 + i * 2.8); box(g, -6, -.9, 12, 1.8, .9, '#c6d2cf'); g.restore(); } } // the lacing
    g.fillStyle = '#8ba19b'; g.fillRect(0, floor + 4.4, W, 1); g.fillStyle = '#1d2826'; g.fillRect(0, floor + 5.4, W, 5); g.fillStyle = '#33433f'; for (let x = -15 + roll % 15; x < W; x += 15) g.fillRect(x, floor + 5.4, 8, 3.4);
    g.fillStyle = down(g, floor + 26, 28, '#34453f', '#22302d', '#18211f'); g.fillRect(0, floor + 26, W, 28); g.fillStyle = '#5c726b'; g.fillRect(0, floor + 26, W, 1.4); g.fillStyle = '#0d1413'; g.fillRect(0, floor + 51, W, 3);
    for (let x = 240; x < W; x += 480) { g.fillStyle = '#0b1110'; g.fillRect(x, floor + 27, 1.4, 25); g.fillStyle = '#4b5f59'; g.fillRect(x + 1.4, floor + 27, 1, 25); for (const d of [-9, 11]) for (const y of [33, 46]) screw(g, x + d, floor + y, 2.6, x + d + y); }
  };

  return { TAU, HOST, GUEST, CUT, OK, BONE, INK, PANEL, DIM, SANS, SERIF, R, box, edge, line, poly, dot, down, slant, say, once, screw, room, face, mic, wave, clip, ruler, scissors, paper, folder, meter, belt };
})();
