// The crew moves (home and app pages): <img data-puppet="lina">. Their own art, bent softly at the joints by one small shader.
// Kept small on purpose: breathing, blinks, a look toward your pointer, and one habit each, every ten to twenty seconds.
{
  // All places are percent of the picture. bone: [x1,y1,x2,y2, solid, soft, pivotX, pivotY]. solid and soft are percent of the height.
  // eye: [x, y, rx, ry, lid color, how far it can look].
  const WHO = {
    lina: { src: 'lina-cut', bones: { head: [70, 17, 78, 17, 11, 9, 64, 38], wing: [6, 6, 34, 44, 13, 9, 46, 52], jaw: [90, 21, 96, 22, 2.5, 3.5, 82, 20], beak: [90, 12, 97, 5, 4, 4, 82, 18], tail: [12, 78, 20, 82, 6, 12, 38, 68] },
      eyes: [[76.4, 15.4, 3.8, 3.3, [1, .98, .975], .35]], idle: (t, b) => { b.wing[0] = 1.6 * Math.sin(t * 1.3); b.tail[0] = 2 * Math.sin(t * .9 + 1); },
      habit: [2.6, (k, e, b) => { const beat = Math.sin(k * 26); b.jaw[0] += e * (7 + 6 * beat); b.beak[0] -= e * (2 + 2 * beat); b.head[0] -= e * (5 + 1.5 * Math.sin(k * 13)); b.wing[0] += e * 5 * Math.sin(k * 20); }] },
    rollo: { src: 'armadillo-welcome', bones: { head: [42, 22, 68, 24, 11, 8, 56, 40], earL: [31, 3, 33, 9, 4, 4, 35, 14], earR: [69, 3, 68, 8, 3.5, 4, 66, 13], hand: [16, 20, 20, 33, 7, 6, 28, 41], mic: [90, 24, 88, 46, 6, 6, 78, 52], tail: [4, 89, 14, 86, 4, 7, 27, 82], f1: [40.4, 69, 40.4, 69, 1.1, .8, 40, 69], f2: [44, 68, 44, 68, 1.1, .8, 44, 68], f3: [47.6, 67, 47.6, 67, 1.1, .8, 47, 67] },
      eyes: [[52.2, 22.3, 3, 3.5, [.985, .855, .805], .25], [68.3, 21.2, 1.7, 3, [.965, .8, .68], .2]],
      idle: (t, b) => { b.tail[0] = 3 * Math.sin(t * 1.1); b.mic[0] = .8 * Math.sin(t * .8); const m = i => .9 * Math.sin(t * (1.1 + i * .37) + i * 2); b.f1[2] = m(1); b.f2[2] = m(2); b.f3[2] = m(3); },
      habit: [2.8, (k, e, b) => { b.hand[0] += e * 11 * Math.sin(k * 11); b.earL[0] -= e * 9 * Math.max(0, Math.sin(k * 7)); b.earR[0] += e * 9 * Math.max(0, Math.sin(k * 7 + 1)); b.head[0] += e * 2.4 * Math.sin(k * 11 + 1); }] },
    otis: { src: 'otter-welcome', bones: { hat: [14, 14, 44, 8, 8, 5, 54, 14], head: [16, 26, 54, 26, 13, 8, 40, 42], paw: [82, 24, 80, 30, 6, 8, 68, 43], footL: [43, 72, 44, 80, 7, 5, 46, 86], footR: [74, 68, 73, 77, 7, 5, 70, 84], tail: [93, 74, 95, 82, 6, 10, 78, 93], letter: [36, 50, 54, 46, 5, 6, 40, 58] },
      eyes: [[24, 25.4, 3.6, 2.6, [.93, .7, .55], .3], [51, 21.2, 3.4, 2.5, [.92, .68, .53], .3]], float: 1.7,
      idle: (t, b) => { b.tail[0] = 5 * Math.sin(t * .9); b.footL[0] = 1.6 * Math.sin(t * 1.2); b.footR[0] = -1.6 * Math.sin(t * 1.2 + .6); b.hat[0] = b.head[0]; },
      habit: [2.6, (k, e, b) => { b.paw[0] += e * 10 * Math.sin(k * 12); b.hat[0] -= e * 5; b.hat[2] -= e * 1.6; b.footL[0] += e * 5 * Math.sin(k * 14); b.footR[0] -= e * 5 * Math.sin(k * 14); }] },
    pip: { src: 'meerkat', bones: { head: [52, 17, 74, 17, 13, 6, 62, 33], arms: [46, 44, 92, 44, 8, 7, 68, 55], tail: [7, 66, 9, 78, 4, 7, 34, 84] },
      eyes: [[56.6, 16, 7.4, 4.1, [.36, .22, .14], 1], [83.2, 12.6, 4.8, 3.2, [.42, .28, .19], .8]],
      idle: (t, b) => { b.tail[0] = 5 * Math.sin(t * .8); },
      habit: [3.2, (k, e, b, g) => { b.head[0] += e * 5 * Math.sin(k * 2.4); g[0] += e * 2.2 * Math.sin(k * 2.4); b.arms[2] -= e * 2.4; b.tail[0] += e * 8; }] },
  };
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), N = 9, PAD = .1, all = [], look = { x: 0, y: 0, at: -1e9 };
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D tex;uniform float asp;uniform vec4 seg[${N}],mv[${N}];uniform vec4 pv[${N}];uniform vec4 eye[2];uniform vec3 lid[2];uniform vec3 gaze[2];uniform float shut;uniform vec3 body;
  float w(vec2 p,vec4 s,vec2 r){vec2 d=s.zw-s.xy;float h=clamp(dot(p-s.xy,d)/max(dot(d,d),1e-6),0.,1.);return 1.-smoothstep(r.x,r.x+r.y,length(p-s.xy-d*h));}
  vec2 back(vec2 p){vec2 q=p;for(int k=0;k<5;k++){vec2 o=vec2(0.);for(int i=0;i<${N};i++){float g=w(q,seg[i],pv[i].zw);vec2 r=q-pv[i].xy;float a=mv[i].x*g,c=cos(a),n=sin(a);o+=vec2(c*r.x-n*r.y,n*r.x+c*r.y)-r+mv[i].yz*g;}q=p-o;}return q;}
  void main(){vec2 p=(vec2(v.x,1.-v.y)*${(1 + 2 * PAD).toFixed(2)}-${PAD.toFixed(2)})*vec2(asp,1.);vec2 m=vec2(asp*.5,.55);float c=cos(body.x),n=sin(body.x);vec2 r=p-m;p=m+vec2(c*r.x+n*r.y,-n*r.x+c*r.y);p.y-=body.z;p.y=.98+(p.y-.98)/(1.+body.y);p.x=m.x+(p.x-m.x)*(1.+body.y*.5);
  vec2 q=back(p),s=q;float cover=0.;vec3 skin=vec3(0.);float lash=0.;
  for(int i=0;i<2;i++){vec2 e=(q-eye[i].xy)/eye[i].zw;float d=length(e);s-=gaze[i].xy*(1.-smoothstep(.35,.95,d));float z=shut*shut*shut;float edge=mix(-1.15,.42,shut)+e.x*e.x*mix(.35,-.5,z);float inside=1.-smoothstep(1.1,1.24,d);float up=max(1.-smoothstep(edge-.07,edge+.07,e.y),smoothstep(.75,.95,shut));if(shut>.02){cover=max(cover,inside*up);skin=mix(skin,lid[i],inside);lash=max(lash,(1.-smoothstep(.9,1.05,abs(e.x)))*step(d,1.3)*(1.-smoothstep(.1,.2,abs(e.y-edge)))*smoothstep(.1,.5,shut));}}
  vec2 u=s/vec2(asp,1.);vec4 t=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?vec4(0.):texture2D(tex,u);t.rgb=mix(t.rgb,skin*t.a,cover);t.rgb=mix(t.rgb,vec3(.13,.07,.05)*t.a,lash*.85);gl_FragColor=t;}`;
  let gl, glc, U, busy = 0;
  const start = () => {
    glc = document.createElement('canvas'); gl = glc.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return false;
    const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['asp', 'seg', 'mv', 'pv', 'eye', 'lid', 'gaze', 'shut', 'body'].map(k => [k, gl.getUniformLocation(pr, k)])); glc.addEventListener('webglcontextlost', () => all.forEach(p => p.rest())); return true;
  };
  class Puppet {
    constructor(img) {
      const w = this.w = WHO[img.dataset.puppet]; this.img = img; this.keys = Object.keys(w.bones); this.asp = img.naturalWidth / img.naturalHeight; const A = this.asp, f = v => v / 100;
      this.seg = new Float32Array(N * 4).fill(-9); this.pv = new Float32Array(N * 4).fill(.001); this.keys.forEach((k, i) => { const b = w.bones[k]; this.seg.set([f(b[0]) * A, f(b[1]), f(b[2]) * A, f(b[3])], i * 4); this.pv.set([f(b[6]) * A, f(b[7]), f(b[4]), f(b[5])], i * 4); });
      this.eye = new Float32Array(8).fill(-9); this.eye.set([-9, -9, .001, .001], 4); this.lid = new Float32Array(6); w.eyes.forEach((e, i) => { this.eye.set([f(e[0]) * A, f(e[1]), f(e[2]) * A, f(e[3])], i * 4); this.lid.set(e[4], i * 3); });
      this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      this.cv = document.createElement('canvas'); this.cv.className = 'puppet'; this.cv.setAttribute('aria-hidden', 'true'); img.after(this.cv); this.g = this.cv.getContext('2d'); this.seed = all.length * 1.7 + 1; this.gx = this.gy = this.tilt = 0; const now = performance.now() / 1000; this.blink = now + 1 + this.seed; this.next = now + 2.5 + all.length * 2.2; this.act = -1; this.seen = false;
      new IntersectionObserver(e => { this.seen = e.at(-1).isIntersecting; if (this.seen) run(); }).observe(img); const box = img.closest('button') || img; box.addEventListener('pointerenter', () => this.poke()); box.addEventListener('click', () => this.poke());
    }
    poke() { if (this.act < 0) this.next = 0; }
    rest() { this.cv.style.display = 'none'; this.img.style.filter = ''; }
    draw(t) {
      const im = this.img, W = im.offsetWidth, H = im.offsetHeight; if (!W || !im.currentSrc.includes(this.w.src) || im.getAnimations().some(a => a.playState === 'running' && a.animationName !== 'breathe')) return this.rest(); // another pose, or the page is moving this one itself: leave it be
      const d = Math.min(2, devicePixelRatio || 1), cw = Math.round(W * (1 + 2 * PAD) * d), ch = Math.round(H * (1 + 2 * PAD) * d), s = this.cv.style; if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; }
      s.left = im.offsetLeft - W * PAD + 'px'; s.top = im.offsetTop - H * PAD + 'px'; s.width = W * (1 + 2 * PAD) + 'px'; s.height = H * (1 + 2 * PAD) + 'px';
      const r = im.getBoundingClientRect(), idle = t - look.at > 4, dx = idle ? .5 * Math.sin(t * .23 + this.seed * 3) : Math.max(-1, Math.min(1, (look.x - r.x - W / 2) / 320)), dy = idle ? .3 * Math.sin(t * .31 + this.seed) : Math.max(-1, Math.min(1, (look.y - r.y - H * .2) / 300));
      this.gx += (dx - this.gx) * .09; this.gy += (dy - this.gy) * .09; this.tilt += (dx * 2.6 - this.tilt) * .05;
      const b = Object.fromEntries(this.keys.map(k => [k, [0, 0, 0]])), g = [this.gx, this.gy], u = t + this.seed; if (b.head) { b.head[0] = this.tilt + .7 * Math.sin(u * .7); b.head[1] = this.gx * .5; b.head[2] = this.gy * .5; } this.w.idle(u, b);
      if (t > this.next && this.act < 0) this.act = t; if (this.act >= 0) { const [len, f] = this.w.habit, k = t - this.act; if (k > len) { this.act = -1; this.next = t + 10 + Math.random() * 10; } else f(k, Math.sin(Math.PI * Math.min(1, k / len)) ** .6, b, g); }
      let shut = 0; const z = t - this.blink; if (z > 0) { shut = z < .09 ? z / .09 : z < .14 ? 1 : z < .27 ? 1 - (z - .14) / .13 : 0; if (z > .27) this.blink = t + (Math.random() < .2 ? .12 : 2.4 + Math.random() * 3.6); }
      const mv = new Float32Array(N * 4); this.keys.forEach((k, i) => mv.set([b[k][0] * Math.PI / 180, b[k][1] / 100, b[k][2] / 100, 0], i * 4)); const gz = new Float32Array(6); this.w.eyes.forEach((e, i) => gz.set([g[0] * e[5] * .013, g[1] * e[5] * .009, 0], i * 3));
      if (glc.width < cw || glc.height < ch) { glc.width = Math.max(cw, glc.width); glc.height = Math.max(ch, glc.height); } gl.viewport(0, glc.height - ch, cw, ch); gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.uniform1f(U.asp, this.asp); gl.uniform4fv(U.seg, this.seg); gl.uniform4fv(U.mv, mv); gl.uniform4fv(U.pv, this.pv); gl.uniform4fv(U.eye, this.eye); gl.uniform3fv(U.lid, this.lid); gl.uniform3fv(U.gaze, gz); gl.uniform1f(U.shut, shut); const F = this.w.float || 0; gl.uniform3f(U.body, F * Math.sin(u * .8) * Math.PI / 180, .007 * Math.sin(u * 1.7), F * .004 * Math.sin(u * 1.1)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      this.g.clearRect(0, 0, cw, ch); this.g.drawImage(glc, 0, 0, cw, ch, 0, 0, cw, ch); s.display = 'block'; s.opacity = getComputedStyle(im).opacity; im.style.filter = 'opacity(0)'; // hidden by filter, so the page can still use opacity itself
    }
  }
  let last = 0;
  const tick = ms => { busy = 0; if (gl?.isContextLost()) return all.forEach(p => p.rest()); if (document.hidden || calm.matches) { if (calm.matches) all.forEach(p => p.rest()); return; } const on = all.filter(p => p.seen); if (!on.length) return; if (ms - last > 30 && !document.documentElement.classList.contains('hold')) { last = ms; on.forEach(p => p.img.closest('.rest') || p.draw(ms / 1000)); } busy = requestAnimationFrame(tick); };
  const run = () => { if (!busy) busy = requestAnimationFrame(tick); };
  addEventListener('pointermove', e => { look.x = e.clientX; look.y = e.clientY; look.at = performance.now() / 1000; }, { passive: true }); document.addEventListener('visibilitychange', run); calm.addEventListener('change', run);
  const add = async img => { try { if (!img.complete || !img.naturalWidth) await new Promise((ok, no) => { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', no, { once: true }); }); if (!gl && start() === false) { gl = null; return; } const p = new Puppet(img); all.push(p); run(); } catch { /* the still picture stays */ } };
  if (!calm.matches) document.querySelectorAll('img[data-puppet]').forEach(add);
}
