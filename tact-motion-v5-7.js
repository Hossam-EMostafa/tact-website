/* tact motion: GSAP + ScrollTrigger animations for elements marked with data-g.
   The page is rendered by React, so this file only animates elements and never
   restructures nodes React owns. The one exception is .odo, which React renders
   empty and this file fills with the rolling digits. */
(function () {
  "use strict";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  var EASE = "power3.out";

  function siblingsIndex(el, kind) {
    var p = el.parentElement, i = 0;
    if (!p) return 0;
    // sc-for wraps nothing, so siblings share the parent; fall back to grandparent lists
    var list = Array.prototype.filter.call(p.children, function (c) { return c.getAttribute && c.getAttribute("data-g") === kind; });
    if (list.length < 2 && p.parentElement) list = Array.prototype.filter.call(p.parentElement.querySelectorAll('[data-g="' + kind + '"]'), function () { return true; });
    i = list.indexOf(el);
    return i < 0 ? 0 : i % 8;
  }

  /* Odometer: digits roll like a mechanical counter. */
  function buildOdo(el) {
    var val = el.getAttribute("data-odo") || "";
    if (el._odoVal === val) return el._cols || [];
    el._odoVal = val;
    el.textContent = "";
    var cols = [];
    for (var k = 0; k < val.length; k++) {
      var ch = val[k];
      if (/[0-9]/.test(ch)) {
        var d = +ch, c = document.createElement("span"), strip = document.createElement("span");
        c.className = "odo-c"; strip.className = "odo-s";
        c.setAttribute("aria-hidden", "true");
        for (var n = 0; n <= 10 + d; n++) { var b = document.createElement("b"); b.textContent = String(n % 10); strip.appendChild(b); }
        c.appendChild(strip); el.appendChild(c);
        cols.push({ strip: strip, steps: 10 + d, total: 11 + d });
      } else {
        var x = document.createElement("span"); x.className = "odo-x"; x.setAttribute("aria-hidden", "true"); x.textContent = ch; el.appendChild(x);
      }
    }
    el._cols = cols;
    return cols;
  }
  function settleOdo(el) {
    buildOdo(el).forEach(function (c) { gsap.set(c.strip, { yPercent: -c.steps / c.total * 100 }); });
  }
  function rollOdo(el, delay) {
    var cols = buildOdo(el);
    var tl = gsap.timeline({ delay: delay || 0 });
    cols.forEach(function (c, i) {
      tl.fromTo(c.strip, { yPercent: 0 }, { yPercent: -c.steps / c.total * 100, duration: 1.5 + i * 0.18, ease: "power4.out" }, i * 0.06);
    });
    return tl;
  }

  function once(el, start, fn) {
    ScrollTrigger.create({ trigger: el, start: start || "top 88%", once: true, onEnter: fn });
  }

  function initEl(el) {
    var kind = el.getAttribute("data-g");
    el._gInit = true;
    el.setAttribute("data-g-ready", "");
    var idx = siblingsIndex(el, kind);
    if (RM) {
      el.querySelectorAll(".odo").forEach(settleOdo);
      return;
    }
    if (kind === "rise") {
      gsap.set(el, { y: 36, autoAlpha: 0 });
      once(el, "top 90%", function () { gsap.to(el, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE, delay: idx * 0.08, clearProps: "transform" }); });
    } else if (kind === "nums-hero") {
      var odo = el.querySelector(".odo"), lab = el.querySelector(".nums-hero-l");
      if (odo) buildOdo(odo);
      gsap.set(lab, { y: 24, autoAlpha: 0 });
      once(el, "top 85%", function () {
        if (odo) rollOdo(odo, 0);
        gsap.to(lab, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE, delay: 0.35 });
      });
    } else if (kind === "nums-cell") {
      var rule = el.querySelector(".nums-rule"), o = el.querySelector(".odo"), l = el.querySelector(".nums-l");
      if (o) buildOdo(o);
      gsap.set(rule, { scaleX: 0, transformOrigin: document.documentElement.dir === "rtl" ? "right center" : "left center" });
      gsap.set(l, { y: 16, autoAlpha: 0 });
      once(el, "top 90%", function () {
        var d = idx * 0.1;
        gsap.to(rule, { scaleX: 1, duration: 1.1, ease: "power2.inOut", delay: d });
        if (o) rollOdo(o, d + 0.15);
        gsap.to(l, { y: 0, autoAlpha: 1, duration: 0.8, ease: EASE, delay: d + 0.35 });
      });
    } else if (kind === "ld") {
      var ph = el.querySelector(".ld-portrait"), img = ph && ph.querySelector("img, .ld-monogram"), info = el.querySelector(".ld-profile-info");
      gsap.set(ph, { clipPath: "inset(100% 0% 0% 0% round 14px)" });
      if (img) gsap.set(img, { scale: 1.22 });
      gsap.set(info, { y: 22, autoAlpha: 0 });
      once(el, "top 88%", function () {
        var d = idx * 0.12;
        gsap.to(ph, { clipPath: "inset(0% 0% 0% 0% round 14px)", duration: 1.2, ease: "expo.out", delay: d });
        if (img) gsap.to(img, { scale: 1, duration: 1.6, ease: "expo.out", delay: d });
        gsap.to(info, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE, delay: d + 0.3 });
      });
      if (img && img.tagName === "IMG") {
        gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      }
    } else if (kind === "vr") {
      /* One photo that opens from an inset card to full bleed as it scrolls in,
         drifts with the scroll, and leans toward the pointer. */
      var fr = el.querySelector(".vr-frame"), vi = el.querySelector(".vr-img"), cap = el.querySelector(".vr-cap p"), vrule = el.querySelector(".vr-rule");
      gsap.fromTo(fr, { clipPath: "inset(9% 11% 9% 11% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
        scrollTrigger: { trigger: el, start: "top 95%", end: "top 15%", scrub: 0.6 } });
      gsap.fromTo(vi, { scale: 1.28, yPercent: -3 }, { scale: 1, yPercent: 3, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      if (cap && vrule) {
        gsap.set(vrule, { scaleX: 0 });
        gsap.set(cap, { y: 26, autoAlpha: 0 });
        once(el, "top 45%", function () {
          gsap.to(vrule, { scaleX: 1, duration: 0.9, ease: "power2.inOut" });
          gsap.to(cap, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE, delay: 0.2 });
        });
      }
      if (FINE) {
        var vx = gsap.quickTo(vi, "x", { duration: 0.9, ease: "power3.out" }), vy = gsap.quickTo(vi, "y", { duration: 0.9, ease: "power3.out" });
        el.addEventListener("pointermove", function (e) {
          var r = el.getBoundingClientRect();
          vx(((e.clientX - r.left) / r.width - 0.5) * -36); vy(((e.clientY - r.top) / r.height - 0.5) * -24);
        });
        el.addEventListener("pointerleave", function () { vx(0); vy(0); });
      }
    }
  }

  function initTilt(el) {
    el._gTilt = true;
    el.setAttribute("data-g-tilt-ready", "");
    if (RM || !FINE) return;
    var rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
    var ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });
    gsap.set(el, { transformPerspective: 900 });
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      ry(x * 10); rx(y * -8);
    });
    el.addEventListener("pointerleave", function () { rx(0); ry(0); });
  }

  /* Horizontal scroll ([data-hs], about history): above 760px the section is made as tall as the sideways distance,
     its .tl-pin sticks to the viewport, and the vertical scroll inside it slides the .tl track sideways (towards the
     reading end) and fills the orange line (--tl-p). Below 760px, with reduced motion, or without this script the
     timeline simply stays a normal block. Nothing React renders is restructured: only inline height / transform / var. */
  var HS = [], hsMQ = window.matchMedia ? window.matchMedia("(min-width: 761px)") : null;
  function hsOn() { return !RM && (!hsMQ || hsMQ.matches); }
  function hsLayout(o) {
    var sec = o.sec, tr = o.track;
    if (!hsOn()) {
      sec.removeAttribute("data-hs-on"); sec.style.height = ""; tr.style.transform = ""; tr.style.removeProperty("--tl-p"); o.dist = 0;
      return;
    }
    sec.setAttribute("data-hs-on", "");
    var pin = o.pin, dist = Math.max(0, tr.scrollWidth - pin.clientWidth);
    o.dist = dist;
    sec.style.height = (pin.offsetHeight + dist) + "px";
    hsUpdate(o);
  }
  function hsUpdate(o) {
    if (!o.dist && o.dist !== 0) return;
    if (!o.sec.hasAttribute("data-hs-on")) return;
    var r = o.sec.getBoundingClientRect(), p = o.dist > 0 ? Math.min(1, Math.max(0, -r.top / o.dist)) : 1;
    var rtl = getComputedStyle(o.track).direction === "rtl";
    o.track.style.transform = "translate3d(" + ((rtl ? 1 : -1) * p * o.dist).toFixed(1) + "px,0,0)";
    o.track.style.setProperty("--tl-p", p.toFixed(4));
  }
  function initHs(sec) {
    sec._hs = true;
    var o = { sec: sec, pin: sec.querySelector(".tl-pin"), track: sec.querySelector(".tl") };
    if (!o.pin || !o.track) return;
    HS.push(o);
    hsLayout(o);
    [300, 1200].forEach(function (d) { setTimeout(function () { hsLayout(o); }, d); });
  }
  function hsAll(fn) { HS = HS.filter(function (o) { return o.sec.isConnected; }); HS.forEach(fn); }
  window.addEventListener("scroll", function () { hsAll(hsUpdate); }, { passive: true });
  window.addEventListener("resize", function () { hsAll(hsLayout); });
  if (hsMQ && hsMQ.addEventListener) hsMQ.addEventListener("change", function () { hsAll(hsLayout); });

  var queued = false;
  function scan() {
    queued = false;
    var fresh = 0;
    ScrollTrigger.getAll().forEach(function (st) { if (st.trigger && !document.body.contains(st.trigger)) st.kill(); });
    // A node can arrive already marked data-g-ready (the runtime may rebuild the tree from a copy of the DOM),
    // so the JS flag, which copies never carry, decides whether it still needs its animation.
    document.querySelectorAll("[data-g]").forEach(function (el) { if (!el._gInit) { initEl(el); fresh++; } });
    document.querySelectorAll("[data-g-tilt]").forEach(function (el) { if (!el._gTilt) initTilt(el); });
    document.querySelectorAll("[data-hs]").forEach(function (el) { if (!el._hs) { initHs(el); fresh++; } });
    document.querySelectorAll(".odo").forEach(function (el) {
      if (el._odoVal !== undefined && el._odoVal !== el.getAttribute("data-odo")) settleOdo(el);
      else if (el._odoVal === undefined && !el.closest("[data-g]")) settleOdo(el);
    });
    if (fresh) ScrollTrigger.refresh();
  }
  function queue() { if (!queued) { queued = true; setTimeout(scan, 80); } }

  function boot() {
    if (!window.gsap || !window.ScrollTrigger) return setTimeout(boot, 40);
    gsap.registerPlugin(ScrollTrigger);
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-odo"] });
    scan();
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
