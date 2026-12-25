/* Home values: the five cards start as one pile and are dealt into a row as the visitor scrolls.
   Narrow screens (no room for a row): the top card is pushed aside to show the one under it.
   Markup: [data-vd-root] > .vd-stage > .vd-cards > .vd-card x5 (index.html). Reduced motion: CSS shows a plain grid. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const ROT = [0, -6, 5, -9, 7];
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  /* write only when the value changes: the runtime may strip inline styles on re-render, and equal writes would
     feed the MutationObserver below forever */
  const put = (el, prop, val) => { if (el.style[prop] !== val) el.style[prop] = val; };

  const render = () => {
    const root = document.querySelector("[data-vd-root]");
    if (!root) return;
    const cards = Array.from(root.querySelectorAll(".vd-card"));
    if (RM.matches || !cards.length) { cards.forEach((c) => { put(c, "transform", ""); put(c, "zIndex", ""); }); return; }
    const r = root.getBoundingClientRect(), span = r.height - innerHeight;
    const p = span > 0 ? clamp(-r.top / span) : 1;
    const rtl = (root.closest("[dir]") || document.documentElement).getAttribute("dir") === "rtl";
    const s = rtl ? 1 : -1, n = cards.length, mid = (n - 1) / 2;
    if (innerWidth >= 1100) {
      cards.forEach((c, i) => {
        const w = c.offsetWidth + 16, t = ease(clamp((p - 0.04 - i * 0.07) / 0.55));
        put(c, "zIndex", String(10 - i));
        put(c, "transform", `translate(${s * (mid - i) * w * t}px, ${-i * 5 * (1 - t)}px) rotate(${ROT[i % 5] * (1 - t)}deg)`);
      });
    } else {
      /* each card leaves in its own slice of the scroll; the one under it straightens as it becomes the top card */
      const out = cards.map((c, i) => (i === n - 1 ? 0 : ease(clamp((p * (n - 0.4) - i - 0.3) / 0.7))));
      cards.forEach((c, i) => {
        const top = i === 0 ? 1 : out[i - 1];
        put(c, "zIndex", String(10 - i));
        put(c, "transform", `translate(${-s * out[i] * 125}%, ${-out[i] * 4}%) rotate(${-s * out[i] * 12 + ROT[i % 5] * 0.6 * (1 - top)}deg)`);
      });
    }
  };

  let raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  RM.addEventListener("change", schedule);
  /* the section is built (and rebuilt on language change) by the page runtime */
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "dir"] });
  schedule();
})();
