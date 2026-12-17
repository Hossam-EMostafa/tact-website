/* Motion lab (/motion-lab only): smooth scroll, masked heading reveals, a
   manifesto that fills in word by word, a sideways work strip, a project index
   with a floating preview, a custom cursor, magnetic buttons and a curtain
   between pages. The page is rendered by React, so this file never keeps
   React-owned text nodes out of the DOM for longer than one reveal: headings
   are split only when they come on screen and the original nodes are put back
   as soon as the words have landed. */
(function () {
  "use strict";
  /* the runtime can evaluate the page's script tags a second time */
  if (window.__labLoaded) return;
  window.__labLoaded = true;
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = window.matchMedia("(pointer: fine)").matches;
  var html = document.documentElement;
  var isAr = function () { return html.dir === "rtl"; };
  var lenis = null;

  /* 1 · smooth scroll ------------------------------------------------------ */
  function initLenis() {
    if (RM || !window.Lenis) return;
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true, allowNestedScroll: true, autoRaf: false });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);

    /* The app scrolls with window.scrollTo; send smooth calls through Lenis and
       keep Lenis in step with instant jumps (route changes). */
    var nativeTo = window.scrollTo;
    var native = function (args) { return nativeTo.apply(window, args); };
    window.scrollTo = function (a, b) {
      var top = typeof a === "object" && a ? a.top : b, beh = typeof a === "object" && a ? a.behavior : null;
      if (beh === "instant" || top == null) return native(arguments);
      if (beh === "smooth") return lenis.scrollTo(top, { duration: 1.2 });
      lenis.scrollTo(top, { immediate: true, force: true });
    };
    /* Menus and the work modal lock the body; stop Lenis while they do. */
    new MutationObserver(function () {
      var locked = document.body.style.overflow === "hidden" || html.style.overflow === "hidden";
      if (locked) lenis.stop(); else lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ["style"] });
  }

  /* 2 · headings ------------------------------------------------------------ */
  function textNodes(el) {
    var out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.nodeValue.trim() && !n.parentNode.closest("svg") ? 1 : 2; }
    });
    while (w.nextNode()) out.push(w.currentNode);
    return out;
  }
  function splitWords(el) {
    var saved = [], words = [];
    textNodes(el).forEach(function (t) {
      var frag = document.createDocumentFragment(), nodes = [];
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        var n;
        if (/^\s+$/.test(part)) n = document.createTextNode(part);
        else {
          n = document.createElement("span"); n.className = "lab-w";
          var i = document.createElement("span"); i.className = "lab-wi"; i.textContent = part;
          n.appendChild(i); words.push(i);
        }
        nodes.push(n); frag.appendChild(n);
      });
      t.parentNode.insertBefore(frag, t);
      t.parentNode.removeChild(t);
      saved.push({ t: t, nodes: nodes });
    });
    return { words: words, restore: function () {
      saved.forEach(function (s) {
        var first = s.nodes[0];
        if (first && first.parentNode) first.parentNode.insertBefore(s.t, first);
        s.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      });
    } };
  }
  function revealHeading(el, delay) {
    if (el._labDone) return;
    el._labDone = true;
    var sp = splitWords(el);
    el.classList.remove("lab-hw");
    if (!sp.words.length) return;
    var tops = sp.words.map(function (w) { return Math.round(w.parentNode.offsetTop); });
    var lines = tops.filter(function (v, i, a) { return a.indexOf(v) === i; });
    gsap.set(sp.words, { yPercent: 115 });
    sp.words.forEach(function (w, i) {
      var line = lines.indexOf(tops[i]);
      gsap.to(w, { yPercent: 0, duration: 1.1, ease: "expo.out", delay: (delay || 0) + line * 0.12 + i * 0.018 });
    });
    var total = (delay || 0) + lines.length * 0.12 + sp.words.length * 0.018 + 1.15;
    setTimeout(sp.restore, total * 1000);
  }
  function scanHeadings() {
    document.querySelectorAll("main h1, main h2").forEach(function (el) {
      if (el._labSeen || el.closest("[data-g]") || el.closest("[role=dialog]") || el.hasAttribute("data-g")) return;
      el._labSeen = true;
      el.classList.add("lab-h", "lab-hw");
      var hero = el.closest("[data-hs-sec]");
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: function () { revealHeading(el, hero ? 0.35 : 0); } });
    });
  }

  /* 3 · manifesto ------------------------------------------------------------ */
  var MF = {
    ar: "تأسست tact عام 2014 برؤية سبّاقة وواعدة تستند على مسار استراتيجي واضح، وأهداف مدروسة تستشرف المستقبل التواصلي.",
    en: "We founded tact in 2014 with a clear vision for the future of communications in Saudi Arabia and a strategy to put it into practice."
  };
  function fillManifesto(box) {
    var lang = isAr() ? "ar" : "en";
    if (box._lang === lang) return;
    box._lang = lang;
    if (box._st) { box._st.scrollTrigger && box._st.scrollTrigger.kill(); box._st.kill(); }
    box.textContent = "";
    var logo = document.querySelector('svg[aria-label="tact"]');
    var words = [];
    MF[lang].split(" ").forEach(function (w, i, all) {
      var s = document.createElement("span"); s.className = "lab-mw";
      if (w === "tact" && logo) { var c = logo.cloneNode(true); c.removeAttribute("style"); s.appendChild(c); s.classList.add("lab-acc"); }
      else { s.textContent = w; if (/^20\d\d$/.test(w)) s.classList.add("lab-acc"); }
      box.appendChild(s); words.push(s);
      if (i < all.length - 1) box.appendChild(document.createTextNode(" "));
    });
    if (RM) return;
    box._st = gsap.to(words, { opacity: 1, ease: "none", stagger: 0.12,
      scrollTrigger: { trigger: box, start: "top 82%", end: "bottom 42%", scrub: 0.6 } });
  }

  /* 4 · sideways work strip ---------------------------------------------- */
  function armStrip(sec) {
    if (sec._lab) return; sec._lab = true;
    var track = sec.querySelector("[data-lab-track]");
    var mm = gsap.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", function () {
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var size = function () { sec.style.height = (window.innerHeight + dist()) + "px"; };
      size();
      ScrollTrigger.addEventListener("refreshInit", size);
      var tw = gsap.to(track, { x: function () { return (isAr() ? 1 : -1) * dist(); }, ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true } });
      /* each picture drifts a little against the movement */
      var imgs = gsap.utils.toArray(sec.querySelectorAll(".lab-card-img"));
      var drift = gsap.fromTo(imgs, { xPercent: isAr() ? -5 : 5 }, { xPercent: isAr() ? 5 : -5, ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: "bottom bottom", scrub: 0.5 } });
      return function () { ScrollTrigger.removeEventListener("refreshInit", size); sec.style.height = ""; tw.kill(); drift.kill(); gsap.set(track, { clearProps: "transform" }); };
    });
    sec._mm = mm;
  }

  /* 5 · project index preview ---------------------------------------------- */
  var float = null, fx, fy, fScale, fOn = false, imgs = {};
  function armIndex(list) {
    if (list._lab || !FINE || RM) return; list._lab = true;
    if (!float) {
      float = document.createElement("div"); float.className = "lab-float"; float.setAttribute("aria-hidden", "true");
      document.body.appendChild(float);
      fx = gsap.quickTo(float, "x", { duration: 0.7, ease: "power3.out" });
      fy = gsap.quickTo(float, "y", { duration: 0.7, ease: "power3.out" });
    }
    list.addEventListener("pointermove", function (e) {
      var row = e.target.closest(".lab-row");
      fx(e.clientX); fy(e.clientY);
      if (!row) return;
      var src = row.getAttribute("data-img");
      if (!imgs[src]) { var i = document.createElement("i"); i.style.backgroundImage = "url(" + src + ")"; float.appendChild(i); imgs[src] = i; }
      Object.keys(imgs).forEach(function (k) { imgs[k].classList.toggle("on", k === src); });
      if (!fOn) { fOn = true; gsap.set(float, { x: e.clientX, y: e.clientY }); gsap.to(float, { opacity: 1, scale: 1, rotate: 0, duration: 0.55, ease: "expo.out" }); }
    });
    list.addEventListener("pointerleave", function () {
      fOn = false; gsap.to(float, { opacity: 0, scale: 0.6, duration: 0.4, ease: "power3.in" });
    });
  }

  /* 5 · cursor + magnetic buttons ------------------------------------------ */
  var ring, dot;
  function initCursor() {
    if (!FINE || RM) return;
    html.classList.add("lab-cur");
    ring = document.createElement("div"); ring.className = "lab-ring"; ring.appendChild(document.createElement("b"));
    dot = document.createElement("div"); dot.className = "lab-dot";
    document.body.appendChild(ring); document.body.appendChild(dot);
    var rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" }), ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });
    var dx = gsap.quickTo(dot, "x", { duration: 0.08 }), dy = gsap.quickTo(dot, "y", { duration: 0.08 });
    var lx = -1, ly = -1;
    var state = function (t) {
      t = t && t.closest ? t : null;
      var view = t && t.closest("[data-cursor]"), link = t && t.closest("a, button, [role=button], select, label");
      ring.classList.toggle("is-view", !!view);
      ring.classList.toggle("is-link", !view && !!link);
      if (view) ring.firstChild.textContent = view.getAttribute("data-cursor");
    };
    window.addEventListener("pointermove", function (e) {
      lx = e.clientX; ly = e.clientY;
      rx(lx); ry(ly); dx(lx); dy(ly);
      ring.classList.remove("is-gone"); dot.classList.remove("is-gone");
      state(e.target);
    }, { passive: true });
    /* the page moves under a still pointer while scrolling */
    window.addEventListener("scroll", function () { if (lx >= 0) state(document.elementFromPoint(lx, ly)); }, { passive: true });
    document.addEventListener("pointerleave", function () { ring.classList.add("is-gone"); dot.classList.add("is-gone"); });
    document.addEventListener("pointerdown", function () { gsap.to(ring, { scale: 0.82, duration: 0.15, yoyo: true, repeat: 1 }); });
  }
  var MAG = "[data-hs-text] button, .ss-more, .pd-info a, .lab-card-all, [data-magnetic]";
  function armMagnets() {
    if (!FINE || RM) return;
    document.querySelectorAll(MAG).forEach(function (el) {
      if (el._mag) return; el._mag = true;
      var x = 0, y = 0, tx = 0, ty = 0, raf = 0, k = el.classList.contains("lab-card-all") ? 0.12 : 0.32;
      var step = function () {
        x += (tx - x) * 0.18; y += (ty - y) * 0.18;
        el.style.translate = x.toFixed(2) + "px " + y.toFixed(2) + "px";
        if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1) raf = requestAnimationFrame(step); else raf = 0;
      };
      var go = function () { if (!raf) raf = requestAnimationFrame(step); };
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        tx = (e.clientX - (r.left + r.width / 2)) * k; ty = (e.clientY - (r.top + r.height / 2)) * k; go();
      });
      el.addEventListener("pointerleave", function () { tx = 0; ty = 0; go(); });
    });
  }

  /* 6 · curtain between pages ---------------------------------------------- */
  function initCurtain() {
    if (RM) return;
    var cur = document.createElement("div"); cur.className = "lab-curtain"; cur.setAttribute("aria-hidden", "true");
    var a = document.createElement("i"), b = document.createElement("i");
    var logo = document.querySelector('svg[aria-label="tact"]');
    if (logo) { var c = logo.cloneNode(true); c.removeAttribute("style"); c.setAttribute("fill", "currentColor"); b.appendChild(c); }
    cur.appendChild(a); cur.appendChild(b); document.body.appendChild(cur);
    gsap.set([a, b], { yPercent: 100, y: 0 });
    var busy = false;
    window.__labNav = function (run) {
      if (busy) return run();
      busy = true; cur.classList.add("on");
      var lg = b.querySelector("svg");
      var tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
      tl.set([a, b], { yPercent: 100, y: 0 })
        .to(a, { yPercent: 0, duration: 0.5 })
        .to(b, { yPercent: 0, duration: 0.5 }, 0.08);
      if (lg) tl.fromTo(lg, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, 0.4);
      tl.add(function () {
        run();
        if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      }, 0.62)
        .to({}, { duration: 0.18 })
        .to(b, { yPercent: -100, duration: 0.65 })
        .to(a, { yPercent: -100, duration: 0.65 }, "<0.07")
        .add(function () { cur.classList.remove("on"); busy = false; ScrollTrigger.refresh(); });
    };
  }

  /* feedback panel ---------------------------------------------------------- */
  var ITEMS = {
    ar: { title: "تجربة الحركة", note: "ستة تحسينات على الحركة في الرئيسية. اكتبوا ملاحظاتكم برقم البند.", go: "شاهد", try: "جرّب",
      cmp: "قارن بالموقع الحالي", list: ["تمرير ناعم في كامل الصفحة", "العناوين تظهر كلمةً كلمة", "نص تعريفي يتلوّن مع التمرير",
      "الأعمال تتحرك أفقيًا مع التمرير", "قائمة المشاريع بصورة تتبع المؤشر، ومؤشر مخصص، وأزرار مغناطيسية", "انتقال بين الصفحات"] },
    en: { title: "Motion lab", note: "Six motion upgrades on the home page. Please reply with the item number.", go: "See", try: "Try",
      cmp: "Compare with the live site", list: ["Smooth scrolling across the page", "Headings rise word by word", "Intro text fills in as you scroll",
      "Work moves sideways as you scroll", "Project list with a preview that follows the pointer, custom cursor, magnetic buttons", "Transition between pages"] }
  };
  var panel;
  function target(n) {
    if (n === 1) return null;
    if (n === 2) return document.querySelector("#services") || document.querySelector("main h2");
    return document.querySelector('[data-lab-n="' + n + '"]');
  }
  function goItem(n) {
    if (n === 6) {
      var onHome = !!document.querySelector("[data-hs-sec]");
      var dest = onHome ? "services" : "";
      window.__labNav ? window.__labNav(function () { location.hash = dest ? "#/" + dest : ""; if (!dest) history.replaceState(null, "", location.pathname); window.dispatchEvent(new HashChangeEvent("hashchange")); })
        : (location.hash = "#/" + dest);
      return;
    }
    var go = function () {
      var el = target(n);
      if (n === 1) { lenis ? lenis.scrollTo(document.querySelector("#services"), { duration: 2.4 }) : window.scrollBy(0, 800); return; }
      if (!el) return;
      if (lenis) lenis.scrollTo(el, { duration: 1.6, offset: n === 2 ? 0 : -10 }); else el.scrollIntoView({ behavior: "smooth" });
    };
    if (!document.querySelector("[data-hs-sec]")) {
      location.hash = ""; history.replaceState(null, "", location.pathname); window.dispatchEvent(new HashChangeEvent("hashchange"));
      setTimeout(go, 700);
    } else go();
  }
  function renderPanel() {
    var L = ITEMS[isAr() ? "ar" : "en"];
    if (panel && panel._lang === L.title) return;
    var open = panel ? panel.classList.contains("open") : true;
    if (!panel) { panel = document.createElement("div"); panel.className = "lab-panel"; document.body.appendChild(panel); }
    panel._lang = L.title;
    panel.innerHTML = "";
    var card = document.createElement("div"); card.className = "lab-card-p";
    var h = document.createElement("h4"); h.textContent = L.title; card.appendChild(h);
    var p = document.createElement("p"); p.textContent = L.note; card.appendChild(p);
    var ol = document.createElement("ol");
    L.list.forEach(function (txt, i) {
      var li = document.createElement("li"), bt = document.createElement("button");
      bt.type = "button";
      var b = document.createElement("b"); b.textContent = String(i + 1);
      var s = document.createElement("span"); s.textContent = txt;
      var em = document.createElement("em"); em.textContent = i === 5 ? L.try : L.go;
      bt.appendChild(b); bt.appendChild(s); bt.appendChild(em);
      bt.addEventListener("click", function () { goItem(i + 1); });
      li.appendChild(bt); ol.appendChild(li);
    });
    card.appendChild(ol);
    var cmp = document.createElement("div"); cmp.className = "lab-cmp";
    var sp = document.createElement("span"); sp.textContent = "tact · motion lab";
    var a = document.createElement("a"); a.href = "/"; a.target = "_blank"; a.rel = "noopener"; a.textContent = L.cmp + " ↗";
    cmp.appendChild(sp); cmp.appendChild(a); card.appendChild(cmp);
    var pill = document.createElement("button"); pill.type = "button"; pill.className = "lab-pill";
    pill.appendChild(document.createElement("i")); pill.appendChild(document.createTextNode(L.title));
    pill.addEventListener("click", function () { panel.classList.toggle("open"); });
    panel.appendChild(card); panel.appendChild(pill);
    panel.classList.toggle("open", open);
    if (!panel._auto) {
      panel._auto = true;
      var fold = function () { if (window.scrollY > 600) { panel.classList.remove("open"); window.removeEventListener("scroll", fold); } };
      window.addEventListener("scroll", fold, { passive: true });
    }
  }

  /* boot -------------------------------------------------------------------- */
  var queued = false;
  function scan() {
    queued = false;
    if (!RM) scanHeadings();
    document.querySelectorAll("[data-lab-words]").forEach(fillManifesto);
    document.querySelectorAll("[data-lab-hz]").forEach(armStrip);
    document.querySelectorAll("[data-lab-index]").forEach(armIndex);
    armMagnets();
    renderPanel();
  }
  function queue() { if (!queued) { queued = true; setTimeout(scan, 90); } }
  /* The runtime reads the page markup as its template and then mounts React
     over it, so nothing may be injected before React owns the DOM. */
  function mounted() {
    var el = document.querySelector("main section");
    return !!el && Object.keys(el).some(function (k) { return k.indexOf("__reactFiber") === 0; });
  }
  function boot() {
    if (!window.gsap || !window.ScrollTrigger || !mounted()) return setTimeout(boot, 40);
    gsap.registerPlugin(ScrollTrigger);
    initLenis(); initCursor(); initCurtain();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (t.nodeType === 1 && (t.closest(".lab-h, .lab-panel, [data-lab-words], .lab-float, .lab-ring"))) continue;
        return queue();
      }
    }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(queue).observe(html, { attributes: true, attributeFilter: ["dir", "lang"] });
    scan();
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
