/* shellborne.dev home page interactions. Vanilla JS, no dependencies. */
{
  const rm = matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = rm.matches;
  const activeSeams = [];

  function syncPresets(presets, val, gapVal) {
    for (const btn of presets) {
      const raw = btn.dataset.pos;
      const target = raw === "gap" ? gapVal : parseFloat(raw);
      const active = Number.isFinite(target) && Math.abs(val - target) < 1;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
  }

  function createSeam(seamEl, opts) {
    if (!seamEl) return null;
    const grip = seamEl.querySelector(".h-grip");
    if (!grip) return null;

    const presets = document.querySelectorAll(`[data-hseam="${seamEl.id}"]`);
    let value = opts.initial;
    let frame = 0;
    let touched = false;
    let dragId = null;
    let destination = value;

    const getRest = () => {
      if (typeof opts.restFn === "function") {
        const r = opts.restFn();
        if (Number.isFinite(r)) return r;
      }
      return opts.initial;
    };

    const set = v => {
      if (!Number.isFinite(v)) return;
      value = Math.max(0, Math.min(100, v));
      seamEl.style.setProperty("--x", value.toFixed(2) + "%");
      const pct = Math.round(value);
      grip.setAttribute("aria-valuenow", String(pct));
      grip.setAttribute("aria-valuetext", `${pct} percent ${opts.rawWord}`);
      syncPresets(presets, value, getRest());
      if (opts.onUpdate) opts.onUpdate(value);
    };

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const glide = (to, ms) => {
      stop();
      if (!Number.isFinite(to)) return;
      destination = to;
      if (reduce || ms <= 0) {
        set(to);
        return;
      }
      const from = value;
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / ms);
        const eased = 1 - Math.pow(1 - k, 4);
        set(from + (to - from) * eased);
        frame = k < 1 ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    };

    const userSet = v => {
      touched = true;
      stop();
      set(v);
    };

    const atEvent = e => {
      const r = seamEl.getBoundingClientRect();
      if (r.width > 0) userSet(((e.clientX - r.left) / r.width) * 100);
    };

    seamEl.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0) return;
      dragId = e.pointerId;
      seamEl.setPointerCapture(e.pointerId);
      atEvent(e);
    });
    seamEl.addEventListener("pointermove", e => {
      if (e.pointerId === dragId) atEvent(e);
    });
    const endDrag = e => {
      if (e.pointerId === dragId) dragId = null;
    };
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) {
      seamEl.addEventListener(ev, endDrag);
    }

    grip.addEventListener("keydown", e => {
      const delta = e.shiftKey ? 10 : 5;
      const map = {
        ArrowLeft: value - delta,
        ArrowDown: value - delta,
        ArrowRight: value + delta,
        ArrowUp: value + delta,
        Home: 0,
        End: 100,
      };
      if (map[e.key] !== undefined) {
        userSet(map[e.key]);
        e.preventDefault();
      }
    });

    grip.addEventListener("dblclick", () => {
      touched = true;
      glide(getRest(), 440);
    });

    presets.forEach(btn => {
      btn.addEventListener("click", () => {
        touched = true;
        const target = btn.dataset.pos === "gap" ? getRest() : parseFloat(btn.dataset.pos);
        glide(target, 440);
      });
    });

    set(value);

    const api = {
      set,
      glide,
      finish() {
        if (!frame) return;
        stop();
        set(destination);
      },
      getValue: () => value,
      isTouched: () => touched,
      getRest,
    };
    activeSeams.push(api);
    return api;
  }

  // 1. Calibrated Hero Seam
  const heroEl = document.getElementById("hero-seam");
  const heroNeedle = document.getElementById("hero-needle");
  const heroState = document.getElementById("hero-state");

  let heroRest = 38;
  const measureHeroGap = () => {
    if (!heroEl) return 38;
    const partA = heroEl.querySelector("#hero-word .a");
    const rect = heroEl.getBoundingClientRect();
    if (!partA || !rect.width) return NaN;
    const fs = parseFloat(getComputedStyle(partA).fontSize);
    return ((partA.getBoundingClientRect().right - fs * 0.03 - rect.left) / rect.width) * 100;
  };

  const heroSeam = createSeam(heroEl, {
    initial: 38,
    rawWord: "raw",
    restFn: () => heroRest,
    onUpdate: v => {
      if (heroNeedle) heroNeedle.style.setProperty("--hx", v.toFixed(2) + "%");
      if (heroState) {
        const rawPct = Math.round(v);
        const finPct = 100 - rawPct;
        if (rawPct >= 99) heroState.textContent = "100% raw";
        else if (rawPct <= 1) heroState.textContent = "100% finished";
        else heroState.textContent = `${rawPct}% raw, ${finPct}% finished`;
      }
    },
  });

  if (heroEl && heroSeam) {
    document.fonts.ready.then(() => {
      if (heroSeam.isTouched()) return;
      const rest = measureHeroGap();
      if (!Number.isFinite(rest)) return;
      heroRest = rest;
      if (reduce) {
        heroSeam.set(rest);
        return;
      }
      heroSeam.set(100);
      heroSeam.glide(rest, 1350);
    });
    new ResizeObserver(() => {
      const rest = measureHeroGap();
      if (!Number.isFinite(rest) || rest === heroRest) return;
      heroRest = rest;
      if (!heroSeam.isTouched()) heroSeam.glide(rest, 0);
      else heroSeam.set(heroSeam.getValue());
    }).observe(heroEl);
  }

  // 2. Dual-Resolution Tool Specimen Bench
  const specEl = document.getElementById("specimen-seam");
  const specSeam = createSeam(specEl, {
    initial: 42,
    rawWord: "raw build sheet",
    restFn: () => 42,
  });

  const TOOLS = {
    "lyric-studio": {
      title: "Lyric Studio",
      meta: "started 2026-09-06 · 1,586 tests",
      color: "#E07A8E",
      ctaText: "Open Lyric Studio",
      ctaHref: "/lyric-studio/",
      caption: "The editor: Keep the Fire, from Rise & Break by Iron Pulse. Waveform and sung words sit under the video.",
    },
    "novel-studio": {
      title: "Novel Studio",
      meta: "started 2026-12-01 · 29 books",
      color: "#EBDDB5",
      ctaText: "Open Novel Studio",
      ctaHref: "/novel-studio/",
      caption: "The library: 29 books on their series shelves, with Your Move, Names and Sessions one click away.",
    },
    steelcut: {
      title: "SteelCut",
      meta: "started 2026-12-10 · in development",
      color: "#D8B26A",
      ctaText: "Read SteelCut journal",
      ctaHref: "/steelcut/#separate-tracks",
      caption: "Local stage pipeline and separate voice tracks. Screenshots will come from a demo episode, never from a guest's recording.",
    },
    lab: {
      title: "Lab",
      meta: "dated 2026-12-12 · 3 open questions",
      color: "#CFE3D6",
      ctaText: "Open the lab",
      ctaHref: "/lab/",
      caption: "Four cuts of Redaction and the pointer-reactive pearl conic blend on thin edges.",
    },
  };

  const bench = document.getElementById("specimen-bench");
  if (bench) {
    const stageWrap = document.getElementById("panel-stage");
    const stageTitle = document.getElementById("stage-title");
    const stageMeta = document.getElementById("stage-meta");
    const stageCap = document.getElementById("stage-caption");
    const stageCta = document.getElementById("stage-cta");
    const tabs = Array.from(bench.querySelectorAll("[data-select]"));
    const panes = Array.from(bench.querySelectorAll("[data-pane]"));
    const raws = Array.from(bench.querySelectorAll("[data-raw]"));
    const vtabs = Array.from(bench.querySelectorAll(".h-vtab"));

    const selectTool = (id, animateSeam) => {
      const info = TOOLS[id];
      if (!info) return;
      const changed = bench.dataset.active !== id;
      bench.dataset.active = id;
      if (stageWrap) stageWrap.style.setProperty("--c", info.color);

      tabs.forEach(tab => {
        const on = tab.dataset.select === id;
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
        if (on && stageWrap) stageWrap.setAttribute("aria-labelledby", tab.id);
      });

      panes.forEach(p => p.classList.toggle("is-visible", p.dataset.pane === id));
      raws.forEach(r => r.classList.toggle("is-visible", r.dataset.raw === id));

      let activeViewCap = info.caption;
      let firstForTool = null;
      let hasActiveForTool = false;
      vtabs.forEach(vt => {
        const match = vt.dataset.tool === id;
        vt.hidden = !match;
        if (match && !firstForTool) firstForTool = vt;
        if (match && vt.classList.contains("is-active")) {
          hasActiveForTool = true;
          activeViewCap = vt.dataset.cap || activeViewCap;
        }
      });
      if (firstForTool && !hasActiveForTool) {
        firstForTool.classList.add("is-active");
        firstForTool.setAttribute("aria-pressed", "true");
        activeViewCap = firstForTool.dataset.cap || activeViewCap;
      }

      if (stageTitle) stageTitle.textContent = info.title;
      if (stageMeta) stageMeta.textContent = info.meta;
      if (stageCap) stageCap.textContent = activeViewCap;
      if (stageCta) {
        stageCta.textContent = info.ctaText;
        stageCta.href = info.ctaHref;
      }

      if (animateSeam && changed && specSeam) {
        const current = specSeam.getValue();
        const split = specSeam.getRest();
        const target = current > 85 || current < split ? split : current;
        if (!reduce) specSeam.set(Math.min(100, target + 9));
        specSeam.glide(target, 440);
      }
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        selectTool(tab.dataset.select, true);
        if (matchMedia("(max-width: 600px)").matches &&
            specEl.getBoundingClientRect().bottom > window.innerHeight) {
          tab.closest(".h-rail").scrollIntoView({ block: "start", behavior: reduce ? "instant" : "smooth" });
        }
      });
      tab.addEventListener("keydown", e => {
        let next = -1;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % tabs.length;
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next >= 0) {
          e.preventDefault();
          tabs[next].focus();
          selectTool(tabs[next].dataset.select, true);
        }
      });
    });

    vtabs.forEach(vt => {
      vt.addEventListener("click", () => {
        const toolId = vt.dataset.tool;
        vtabs.forEach(other => {
          if (other.dataset.tool !== toolId) return;
          other.classList.toggle("is-active", other === vt);
          other.setAttribute("aria-pressed", String(other === vt));
        });
        const img = document.getElementById("img-" + toolId);
        if (img && vt.dataset.src) {
          img.src = vt.dataset.src;
          if (vt.dataset.alt) img.alt = vt.dataset.alt;
        }
        if (stageCap && vt.dataset.cap) stageCap.textContent = vt.dataset.cap;
        if (specSeam && specSeam.getValue() > 75) {
          specSeam.glide(specSeam.getRest(), 440);
        }
      });
    });

    const initialTool = new URLSearchParams(location.search).get("tool");
    if (initialTool && TOOLS[initialTool]) selectTool(initialTool, false);
  }

  // 3. One-Shot Scroll-Triggered Resolve (520 ms in 3 steps)
  const resolveTargets = document.querySelectorAll(".h-resolve-target");
  if (resolveTargets.length && "IntersectionObserver" in window && !reduce) {
    const sequences = {
      "0": ['"Redaction 100", Georgia, serif', '"Redaction 50", Georgia, serif', '"Redaction 20", Georgia, serif', '"Redaction", Georgia, serif'],
      "20": ['"Redaction 100", Georgia, serif', '"Redaction 50", Georgia, serif', '"Redaction 20", Georgia, serif'],
      "50": ['"Redaction 100", Georgia, serif', '"Redaction 50", Georgia, serif'],
    };

    const runResolve = el => {
      const seq = sequences[el.dataset.resolveTo];
      if (!seq || reduce) return;
      const stepMs = Math.round(520 / Math.max(1, seq.length - 1));
      el.style.fontFamily = seq[0];
      seq.slice(1).forEach((font, i) => {
        setTimeout(() => {
          if (reduce) {
            el.style.fontFamily = "";
            return;
          }
          el.style.fontFamily = font;
          if (i === seq.length - 2) {
            setTimeout(() => { el.style.fontFamily = ""; }, 40);
          }
        }, stepMs * (i + 1));
      });
    };

    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          io.unobserve(entry.target);
          runResolve(entry.target);
        }
      }
    }, { threshold: 0.4 });

    resolveTargets.forEach(el => io.observe(el));
  }

  // 4. Field Notes Open-Note Drawers (260 ms, 8 px from the side)
  document.querySelectorAll(".h-note-toggle").forEach(btn => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.addEventListener("click", () => {
      const opening = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", opening ? "true" : "false");
      if (opening) {
        panel.hidden = false;
        if (reduce) {
          panel.classList.add("is-open");
        } else {
          requestAnimationFrame(() => panel.classList.add("is-open"));
        }
      } else {
        panel.classList.remove("is-open");
        if (reduce) {
          panel.hidden = true;
        } else {
          setTimeout(() => {
            if (btn.getAttribute("aria-expanded") !== "true") panel.hidden = true;
          }, 260);
        }
      }
    });
  });

  // Count once when the tiles first enter view. Assistive technology reads the final totals.
  const ledger = document.querySelector(".h-ledger");
  const counts = Array.from(document.querySelectorAll("[data-count]"));
  let countFrame = 0;
  if (ledger && "IntersectionObserver" in window && !reduce) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (reduce) return;
      const start = performance.now();
      const tick = now => {
        const progress = Math.min(1, (now - start) / 520);
        const eased = 1 - (1 - progress) ** 3;
        counts.forEach(el => {
          el.textContent = String(Math.floor(Number(el.dataset.count) * eased));
        });
        countFrame = progress < 1 ? requestAnimationFrame(tick) : 0;
      };
      countFrame = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    observer.observe(ledger);
  }

  rm.addEventListener("change", () => {
    reduce = rm.matches;
    if (reduce) {
      activeSeams.forEach(seam => seam.finish());
      cancelAnimationFrame(countFrame);
      countFrame = 0;
      counts.forEach(el => { el.textContent = el.dataset.count; });
      resolveTargets.forEach(el => { el.style.fontFamily = ""; });
    }
  });
}
