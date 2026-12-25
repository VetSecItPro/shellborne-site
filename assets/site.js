/* shellborne.dev: the seam, the pearl angle, the resolution control, the brand demos. No dependencies.
   Reviewed 2026-12-12 against a Codex review: one animation per seam, primary pointer only, reduced motion live. */
{
  const root = document.documentElement;
  root.classList.add("js");
  const rm = matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = rm.matches;

  // Pearl follows the pointer, at most once a frame, and only while motion is allowed.
  let angleFrame = 0, lastEvt = null;
  addEventListener("pointermove", e => {
    if (reduce || e.pointerType === "touch") return;
    lastEvt = e;
    if (!angleFrame) angleFrame = requestAnimationFrame(() => {
      angleFrame = 0;
      const a = Math.atan2(lastEvt.clientY - innerHeight / 2, lastEvt.clientX - innerWidth / 2) * 180 / Math.PI + 180;
      root.style.setProperty("--angle", a.toFixed(0) + "deg");
    });
  }, { passive: true });

  // The Apps menu opens by itself (it is a <details>). Here it only learns to close: a click elsewhere, Escape, or leaving it.
  const menu = document.querySelector(".apps-menu");
  if (menu) {
    addEventListener("click", e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
    menu.addEventListener("focusout", e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
    addEventListener("pageshow", () => { menu.open = false; }); // coming back with the back button
  }

  const still = document.getElementById("still"); // the sliding covers on the home page stop when asked
  if (still) still.addEventListener("click", () => still.setAttribute("aria-pressed", document.documentElement.classList.toggle("hold", document.querySelector(".reel").classList.toggle("still"))));

  const seams = [];
  for (const seam of document.querySelectorAll(".seam")) {
    const grip = seam.querySelector(".grip");
    let value = 100, frame = 0, touched = false, dragId = null;
    const set = v => {
      if (!Number.isFinite(v)) return;
      value = Math.max(0, Math.min(100, v));
      seam.style.setProperty("--x", value + "%");
      grip.setAttribute("aria-valuenow", Math.round(value));
      grip.setAttribute("aria-valuetext", Math.round(value) + " percent raw");
    };
    const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };
    const glide = (to, ms) => {
      stop();
      if (reduce) { set(to); return; }
      const from = value, t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / ms); set(from + (to - from) * (1 - Math.pow(1 - k, 4))); frame = k < 1 ? requestAnimationFrame(step) : 0; };
      frame = requestAnimationFrame(step);
    };
    const userSet = v => { touched = true; stop(); set(v); };
    const at = e => { const r = seam.getBoundingClientRect(); if (r.width) userSet((e.clientX - r.left) / r.width * 100); };
    seam.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0) return;
      dragId = e.pointerId; seam.setPointerCapture(e.pointerId); at(e);
    });
    seam.addEventListener("pointermove", e => { if (e.pointerId === dragId) at(e); });
    const end = e => { if (e.pointerId === dragId) dragId = null; };
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) seam.addEventListener(t, end);
    grip.addEventListener("keydown", e => {
      const k = { ArrowLeft: value - 5, ArrowDown: value - 5, ArrowRight: value + 5, ArrowUp: value + 5, Home: 0, End: 100 }[e.key];
      if (k !== undefined) { userSet(k); e.preventDefault(); }
    });
    document.querySelectorAll(`[data-seam="${seam.id}"]`).forEach(b => b.addEventListener("click", () => { touched = true; glide(+b.dataset.x, 440); }));
    // Rest in the gap after the first part ("shell" raw, "borne" finished), never on a letter.
    const restAt = () => {
      const a = seam.querySelector(".word:not(.raw) .a"), R = seam.getBoundingClientRect();
      if (!a || !R.width) return NaN;
      const fs = parseFloat(getComputedStyle(a).fontSize);
      return (a.getBoundingClientRect().right - fs * 0.03 - R.left) / R.width * 100;
    };
    set(parseFloat(getComputedStyle(seam).getPropertyValue("--x")) || 38);
    document.fonts.ready.then(() => {
      if (touched) return;
      const rest = restAt();
      if (!Number.isFinite(rest)) return;
      if (reduce) { set(rest); return; }
      set(100); glide(rest, 1400);   // the opening resolve, once, only if the visitor has not touched it
    });
    new ResizeObserver(() => { if (!touched && !frame) { const r = restAt(); if (Number.isFinite(r)) set(r); } }).observe(seam);
    seams.push({ stop });
  }

  rm.addEventListener("change", () => { reduce = rm.matches; if (reduce) seams.forEach(s => s.stop()); });

  // Resolution control (lab page).
  const res = document.getElementById("res");
  if (res) {
    const word = document.getElementById("resWord"), out = document.getElementById("resOut");
    const steps = [["Redaction 100", "raw"], ["Redaction 50", "in progress"], ["Redaction 20", "nearly there"], ["Redaction", "shipped"]];
    const show = () => {
      const [f, s] = steps[+res.value];
      word.style.fontFamily = `"${f}", Georgia, serif`;
      out.textContent = `${f}, ${s}`;
      res.setAttribute("aria-valuetext", `${f}, ${s}`);
    };
    res.addEventListener("input", show); show();
  }

}
