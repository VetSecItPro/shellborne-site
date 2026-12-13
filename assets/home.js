/* shellborne.dev home page interactions. Vanilla JS, no dependencies. */
{
  const d = document, root = d.documentElement, $ = id => d.getElementById(id),
    qa = (s, c = d) => Array.from(c.querySelectorAll(s)),
    on = (el, ev, fn, o) => el.addEventListener(ev, fn, o),
    attr = (el, k, v) => el.setAttribute(k, v),
    css = (el, k, v) => el.style.setProperty(k, v),
    rect = el => el.getBoundingClientRect(),
    clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    rm = matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = rm.matches, pearl = 200, sheenF = 0, scrollF = 0;
  const seams = [], timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { while (timers.length) clearTimeout(timers.pop()); };

  // Living pearl: turns --angle on scroll, seam motion, and optical-gap lock (works on phones).
  const setPearl = deg => {
    if (reduce) return;
    pearl = ((deg % 360) + 360) % 360;
    css(root, "--angle", pearl.toFixed(0) + "deg");
  };
  const sheen = (delta = 120, ms = 440) => {
    if (sheenF) cancelAnimationFrame(sheenF);
    sheenF = 0;
    if (reduce || !delta) return;
    const from = pearl, t0 = performance.now();
    const tick = t => {
      const k = Math.min(1, (t - t0) / ms);
      setPearl(from + delta * (1 - (1 - k) ** 4));
      sheenF = k < 1 ? requestAnimationFrame(tick) : 0;
    };
    sheenF = requestAnimationFrame(tick);
  };
  on(window, "scroll", () => {
    if (!ledgerGate && scrollY > 24) { ledgerGate = true; startLedger && startLedger(); }
    if (reduce || scrollF) return;
    scrollF = requestAnimationFrame(() => { scrollF = 0; setPearl(200 + scrollY * 0.22); });
  }, { passive: true });

  function createSeam(el, o) {
    const grip = el && el.querySelector(".h-grip");
    if (!grip) return null;
    const presets = qa(`[data-hseam="${el.id}"]`);
    let val = o.initial, frame = 0, touched = false, dragId = null, dest = val, doneCb = null;
    const rest = () => { const r = o.restFn ? o.restFn() : NaN; return Number.isFinite(r) ? r : o.initial; };
    const touch = () => { if (!touched && o.onTouch) o.onTouch(); touched = true; };
    const set = v => {
      if (!Number.isFinite(v)) return;
      val = clamp(v, 0, 100);
      css(el, "--x", val.toFixed(2) + "%");
      const pct = Math.round(val), g = rest();
      attr(grip, "aria-valuenow", String(pct));
      attr(grip, "aria-valuetext", `${pct} percent ${o.rawWord}`);
      for (const b of presets) {
        const t = b.dataset.pos === "gap" ? g : +b.dataset.pos, act = Number.isFinite(t) && Math.abs(val - t) < 1;
        b.classList.toggle("is-active", act);
        attr(b, "aria-pressed", String(act));
      }
      o.onUpdate && o.onUpdate(val);
    };
    const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; doneCb = null; };
    const glide = (to, ms, tick, done) => {
      stop();
      if (!Number.isFinite(to)) return;
      dest = to;
      if (reduce || ms <= 0) { set(to); tick && tick(1); done && done(); return; }
      const from = val, t0 = performance.now();
      doneCb = done || null;
      const step = t => {
        const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 4;
        set(from + (to - from) * e);
        tick && tick(e);
        if (k < 1) frame = requestAnimationFrame(step);
        else { frame = 0; const cb = doneCb; doneCb = null; cb && cb(); }
      };
      frame = requestAnimationFrame(step);
    };
    const userSet = (v, pull) => {
      touch(); stop();
      let n = v;
      if (pull && o.detent) { const r = rest(); if (Math.abs(n - r) < 2) n += (r - n) * 0.45; }
      set(n); setPearl(200 + val * 2.2);
    };
    const at = e => { const r = rect(el); if (r.width > 0) userSet((e.clientX - r.left) / r.width * 100, true); };

    on(el, "pointerdown", e => {
      if (!e.isPrimary || e.button !== 0) return;
      dragId = e.pointerId; el.classList.add("is-dragging"); el.setPointerCapture(e.pointerId); at(e);
    });
    on(el, "pointermove", e => { if (e.pointerId === dragId) at(e); });
    const end = e => {
      if (e.pointerId !== dragId) return;
      dragId = null; el.classList.remove("is-dragging");
      if (o.detent && e.type === "pointerup") {
        const r = rest();
        if (Math.abs(val - r) <= 3.8 && Math.abs(val - r) > 0.15) glide(r, 180, null, o.onLock);
      }
    };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => on(el, ev, end));

    on(grip, "keydown", e => {
      if (e.key === "Enter" || e.key === " ") { touch(); glide(rest(), 440, null, o.onLock); e.preventDefault(); return; }
      const s = e.shiftKey ? 10 : 5,
        m = { ArrowLeft: val - s, ArrowDown: val - s, ArrowRight: val + s, ArrowUp: val + s, PageDown: val - 15, PageUp: val + 15, Home: 0, End: 100 }[e.key];
      if (m !== undefined) { userSet(m, false); e.preventDefault(); }
    });
    on(grip, "dblclick", () => { touch(); glide(rest(), 440, null, o.onLock); });
    presets.forEach(b => on(b, "click", () => {
      touch();
      const gap = b.dataset.pos === "gap";
      glide(gap ? rest() : +b.dataset.pos, 440, () => setPearl(200 + val * 2.2), gap ? o.onLock : null);
    }));

    set(val);
    const api = { set, glide, stop, finish() { if (frame) { stop(); set(dest); } }, getValue: () => val, isTouched: () => touched, getRest: rest };
    seams.push(api);
    return api;
  }

  // Stepped Redaction resolve (520 ms in 3 steps)
  const CUTS = ['"Redaction 100",Georgia,serif', '"Redaction 50",Georgia,serif', '"Redaction 20",Georgia,serif', '"Redaction",Georgia,serif'];
  const runResolve = (el, to = "0") => {
    const end = to === "50" ? 1 : to === "20" ? 2 : 3;
    if (!el || reduce) return;
    const ms = Math.round(520 / end);
    el.style.fontFamily = CUTS[0];
    for (let i = 1; i <= end; i++) later(() => {
      el.style.fontFamily = reduce ? "" : CUTS[i];
      if (i === end) later(() => { el.style.fontFamily = ""; }, 40);
    }, ms * i);
  };

  // 1. Calibrated Hero Seam & First-3-Seconds Choreography
  const heroEl = $("hero-seam"), heroRuler = d.querySelector(".h-ruler"),
    heroGap = $("hero-gap-mark"), heroNeedle = $("hero-needle"),
    heroState = $("hero-state"), heroH1 = $("hero-heading");
  let heroRest = 38, heroOpening = !reduce, nudgeF = 0, ledgerGate = reduce, startLedger = null;
  const stopNudge = () => { if (nudgeF) cancelAnimationFrame(nudgeF); nudgeF = 0; };
  const measureGap = () => {
    const a = heroEl && heroEl.querySelector("#hero-word .a"), r = heroEl && rect(heroEl);
    return a && r.width ? (rect(a).right - parseFloat(getComputedStyle(a).fontSize) * 0.03 - r.left) / r.width * 100 : NaN;
  };
  const syncGap = r => { if (heroGap && Number.isFinite(r)) css(heroGap, "--hgap", r.toFixed(2) + "%"); };

  const heroSeam = createSeam(heroEl, {
    initial: reduce ? 38 : 100, rawWord: "raw", detent: true, restFn: () => heroRest,
    onTouch: () => {
      heroOpening = false; stopNudge(); clearTimers();
      if (heroH1) heroH1.style.fontFamily = "";
      if (!ledgerGate) { ledgerGate = true; startLedger && startLedger(); }
    },
    onLock: () => sheen(120, 440),
    onUpdate: v => {
      heroNeedle && css(heroNeedle, "--hx", v.toFixed(2) + "%");
      const locked = Math.abs(v - heroRest) < 1.2;
      heroRuler && heroRuler.classList.toggle("is-locked", locked);
      if (heroState) {
        const p = Math.round(v);
        heroState.textContent = p >= 99 ? "100% raw" : p <= 1 ? "100% finished" : locked ? `at the gap · ${p}% raw` : `${p}% raw, ${100 - p}% finished`;
      }
    },
  });

  if (heroEl && heroSeam) {
    d.fonts.ready.then(() => {
      const r = measureGap();
      if (Number.isFinite(r)) { heroRest = r; syncGap(r); }
      if (heroSeam.isTouched()) return;
      if (reduce) { heroOpening = false; heroSeam.set(heroRest); return; }
      later(() => { if (!heroSeam.isTouched() && !reduce) heroSeam.glide(heroRest, 1040, k => setPearl(200 + k * 140), () => { heroOpening = false; }); }, 80);
      later(() => { if (!heroSeam.isTouched() && !reduce) runResolve(heroH1, "0"); }, 860);
      later(() => { ledgerGate = true; startLedger && startLedger(); }, 1280);
      later(() => {
        if (heroSeam.isTouched() || reduce) return;
        const t0 = performance.now(), base = heroRest;
        const step = t => {
          if (heroSeam.isTouched() || reduce) { nudgeF = 0; return; }
          const k = Math.min(1, (t - t0) / 560), arc = Math.sin(k * Math.PI) * (1 - k * 0.25);
          heroSeam.set(base + arc * 3.4); setPearl(340 + arc * 48);
          nudgeF = k < 1 ? requestAnimationFrame(step) : 0;
          if (k >= 1) heroSeam.set(base);
        };
        nudgeF = requestAnimationFrame(step);
      }, 2050);
    });
    new ResizeObserver(() => {
      const r = measureGap();
      if (!Number.isFinite(r) || Math.abs(r - heroRest) < 0.05) return;
      heroRest = r; syncGap(r);
      if (!heroOpening) heroSeam.isTouched() ? heroSeam.set(heroSeam.getValue()) : heroSeam.glide(r, 0);
    }).observe(heroEl);
  }

  // 2. Dual-Resolution Tool Specimen Bench
  const specEl = $("specimen-seam");
  const specSeam = createSeam(specEl, {
    initial: 42, rawWord: "raw build sheet", restFn: () => 42,
    onUpdate: v => { specEl.classList.toggle("is-low", v < 24); specEl.classList.toggle("is-high", v > 76); },
  });
  if (specEl && specSeam && "IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      if (!reduce && !specSeam.isTouched()) { specSeam.set(56); specSeam.glide(42, 640, k => setPearl(200 + k * 140)); }
    }, { threshold: 0.35 });
    io.observe(specEl);
  }

  const TOOLS = {
    "lyric-studio": ["Lyric Studio", "", "started 2026-09-06 · 1,586 tests", "#E07A8E", "Open Lyric Studio", "/lyric-studio/", "The editor: Keep the Fire, from Rise & Break by Iron Pulse. Waveform and sung words sit under the video."],
    "novel-studio": ["Novel Studio", "", "started 2026-12-01 · 29 books", "#EBDDB5", "Open Novel Studio", "/novel-studio/", "The library: 29 books on their series shelves, with Your Move, Names and Sessions one click away."],
    steelcut: ["SteelCut", "h-cut-50", "started 2026-12-10 · in development", "#D8B26A", "Read SteelCut journal", "/steelcut/#separate-tracks", "Local stage pipeline and separate voice tracks. Screenshots will come from a demo episode, never from a guest's recording."],
    lab: ["Lab", "h-cut-100", "dated 2026-12-12 · 3 open questions", "#CFE3D6", "Open the lab", "/lab/", "Four cuts of Redaction and the pointer-reactive pearl conic blend on thin edges."],
  };

  const bench = $("specimen-bench");
  if (bench) {
    const stageWrap = $("panel-stage"), stageTitle = $("stage-title"), stageMeta = $("stage-meta"),
      stageCap = $("stage-caption"), stageCta = $("stage-cta"),
      rail = bench.querySelector(".h-rail"), bar = d.querySelector(".bar"),
      tabs = qa("[data-select]", bench), panes = qa("[data-pane]", bench),
      raws = qa("[data-raw]", bench), vtabs = qa(".h-vtab", bench);
    let spliceT = 0, cancelScroll = null;

    const triggerSplice = () => {
      if (!stageWrap || reduce) return;
      clearTimeout(spliceT);
      stageWrap.classList.remove("is-splicing");
      void stageWrap.offsetWidth;
      stageWrap.classList.add("is-splicing");
      spliceT = setTimeout(() => stageWrap.classList.remove("is-splicing"), 460);
    };
    const getPhoneY = () => {
      if (!matchMedia("(max-width: 600px)").matches || !rail || !specEl) return null;
      const barB = bar ? rect(bar).bottom : 0, railT = rect(rail).top;
      if (rect(specEl).bottom <= innerHeight - 8 && railT >= barB + 6) return null;
      const y = clamp(scrollY + railT - (barB + 10), 0, Math.max(0, root.scrollHeight - innerHeight));
      return Math.abs(y - scrollY) > 2 ? y : null;
    };

    const selectTool = (id, anim, framePhone) => {
      const info = TOOLS[id];
      if (!info) return;
      const [title, cut, meta, color, ctaText, ctaHref, cap] = info, changed = bench.dataset.active !== id;
      bench.dataset.active = id;
      stageWrap && css(stageWrap, "--c", color);
      tabs.forEach(t => {
        const act = t.dataset.select === id;
        attr(t, "aria-selected", String(act));
        t.tabIndex = act ? 0 : -1;
        if (act && stageWrap) attr(stageWrap, "aria-labelledby", t.id);
      });
      panes.forEach(p => p.classList.toggle("is-visible", p.dataset.pane === id));
      raws.forEach(r => r.classList.toggle("is-visible", r.dataset.raw === id));

      let viewCap = cap, first = null, hasOn = false;
      vtabs.forEach(vt => {
        const m = vt.dataset.tool === id;
        vt.hidden = !m;
        if (m && !first) first = vt;
        if (m && vt.classList.contains("is-active")) { hasOn = true; viewCap = vt.dataset.cap || viewCap; }
      });
      if (first && !hasOn) { first.classList.add("is-active"); attr(first, "aria-pressed", "true"); viewCap = first.dataset.cap || viewCap; }
      if (stageTitle) { stageTitle.textContent = title; stageTitle.className = cut; }
      if (stageMeta) stageMeta.textContent = meta;
      if (stageCap) stageCap.textContent = viewCap;
      if (stageCta) { stageCta.textContent = ctaText; stageCta.href = ctaHref; }

      // One synchronized 440 ms gesture: phone scroll + seam settle (>= 42% throughout) + pearl splice.
      cancelScroll && cancelScroll();
      const targetY = framePhone ? getPhoneY() : null, startY = scrollY;
      let scrollOn = targetY !== null;
      if (scrollOn && !reduce) {
        const abort = () => { scrollOn = false; }, o = { passive: true, once: true };
        on(window, "wheel", abort, o); on(window, "touchstart", abort, o);
        cancelScroll = () => { scrollOn = false; removeEventListener("wheel", abort); removeEventListener("touchstart", abort); cancelScroll = null; };
      }
      if (changed && anim) triggerSplice();
      if (specSeam && ((anim && changed) || scrollOn)) {
        const cur = specSeam.getValue(), split = specSeam.getRest(),
          target = !specSeam.isTouched() || (changed && (cur > 85 || cur < split)) ? split : cur;
        if (reduce) { if (scrollOn) scrollTo(0, targetY); specSeam.set(target); return; }
        if (changed && anim) specSeam.set(Math.min(100, Math.max(split, target) + 10));
        const baseA = pearl;
        specSeam.glide(target, 440, k => {
          if (scrollOn) scrollTo(0, startY + (targetY - startY) * k);
          setPearl(baseA + k * 110);
        }, () => { cancelScroll && cancelScroll(); });
      }
    };

    tabs.forEach((tab, i) => {
      on(tab, "click", () => selectTool(tab.dataset.select, true, true));
      on(tab, "keydown", e => {
        const n = e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % tabs.length
          : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length
          : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
        if (n >= 0) { e.preventDefault(); tabs[n].focus(); selectTool(tabs[n].dataset.select, true, true); }
      });
    });

    vtabs.forEach(vt => on(vt, "click", () => {
      const id = vt.dataset.tool, img = $("img-" + id);
      vtabs.forEach(o => { if (o.dataset.tool !== id) return; o.classList.toggle("is-active", o === vt); attr(o, "aria-pressed", String(o === vt)); });
      if (img && vt.dataset.src) { img.src = vt.dataset.src; if (vt.dataset.alt) img.alt = vt.dataset.alt; }
      if (stageCap && vt.dataset.cap) stageCap.textContent = vt.dataset.cap;
      if (specSeam && specSeam.getValue() > 75) specSeam.glide(specSeam.getRest(), 440);
    }));

    const init = new URLSearchParams(location.search).get("tool");
    if (init && TOOLS[init]) selectTool(init, false, false);
  }

  // 3. One-Shot Scroll-Triggered Resolve (520 ms in 3 steps)
  const resolveTargets = qa(".h-resolve-target");
  if (resolveTargets.length && "IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); runResolve(e.target, e.target.dataset.resolveTo); }
    }, { threshold: 0.4 });
    resolveTargets.forEach(el => io.observe(el));
  }

  // 4. Field Notes Open-Note Drawers (260 ms, 8 px from the side)
  qa(".h-note-toggle").forEach(btn => {
    const panel = $(btn.getAttribute("aria-controls"));
    if (!panel) return;
    const toggle = open => {
      attr(btn, "aria-expanded", String(open));
      if (open) { panel.hidden = false; reduce ? panel.classList.add("is-open") : requestAnimationFrame(() => panel.classList.add("is-open")); }
      else { panel.classList.remove("is-open"); if (reduce) panel.hidden = true; else setTimeout(() => { if (btn.getAttribute("aria-expanded") !== "true") panel.hidden = true; }, 260); }
    };
    on(btn, "click", () => toggle(btn.getAttribute("aria-expanded") !== "true"));
    on(btn, "keydown", e => { if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") toggle(false); });
  });

  // 5. Sequenced Ledger Count-Up (no flash from final->0; SR reads final totals immediately)
  const ledger = d.querySelector(".h-ledger"), counts = qa("[data-count]");
  let countF = 0, ledgerIn = false, ledgerDone = false;
  if (!reduce) counts.forEach(el => { el.textContent = "0"; });
  startLedger = () => {
    if (ledgerDone || !ledgerIn || !ledgerGate || reduce) return;
    ledgerDone = true;
    const t0 = performance.now();
    const tick = t => {
      let run = false;
      counts.forEach((el, i) => {
        const p = Math.min(1, Math.max(0, t - t0 - i * 45) / 520);
        if (p < 1) run = true;
        el.textContent = String(Math.round(+el.dataset.count * (1 - (1 - p) ** 3)));
      });
      countF = run ? requestAnimationFrame(tick) : 0;
    };
    countF = requestAnimationFrame(tick);
  };
  if (ledger && "IntersectionObserver" in window && !reduce) {
    const ob = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      ob.disconnect(); ledgerIn = true; startLedger();
    }, { threshold: 0.25 });
    ob.observe(ledger);
  }

  on(rm, "change", () => {
    reduce = rm.matches;
    if (reduce) {
      heroOpening = false; clearTimers(); stopNudge(); sheen(0);
      seams.forEach(s => s.finish());
      cancelAnimationFrame(countF); countF = 0;
      counts.forEach(el => { el.textContent = el.dataset.count; });
      if (heroH1) heroH1.style.fontFamily = "";
      resolveTargets.forEach(el => { el.style.fontFamily = ""; });
    }
  });
}
