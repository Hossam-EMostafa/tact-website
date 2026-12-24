/* Home VR photo: split into red / green / blue channels that drift apart with pointer speed,
   with short glitch bursts every few seconds. The page is rendered by React: this file only
   adds a class and transforms to the three images React renders, and keeps its SVG filters
   in a node of its own. Without it (or with reduced motion) the plain photo shows. */
(function () {
  "use strict";
  if (window.__vrxLoaded) return; window.__vrxLoaded = true;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function defs() {
    if (document.getElementById("vrx-defs")) return;
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.id = "vrx-defs"; svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    [["vrx-r", "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"], ["vrx-g", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"], ["vrx-b", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"]].forEach(function (f) {
      var fl = document.createElementNS(ns, "filter"), m = document.createElementNS(ns, "feColorMatrix");
      fl.id = f[0]; fl.setAttribute("color-interpolation-filters", "sRGB"); m.setAttribute("values", f[1]);
      fl.appendChild(m); svg.appendChild(fl);
    });
    document.body.appendChild(svg);
  }

  function bind(frame) {
    if (frame._vrx) return; frame._vrx = true;
    var r = frame.querySelector(".vrx-r"), g = frame.querySelector(".vrx-g"), b = frame.querySelector(".vrx-b");
    if (!r || !g || !b) return;
    defs(); frame.classList.add("vrx-on");
    var lx = 0, ly = 0, v = 0, burst = 0, last = 0, raf = 0, on = false, idle = false;
    frame.addEventListener("pointermove", function (e) {
      if (lx || ly) v += Math.hypot(e.clientX - lx, e.clientY - ly) * 0.06;
      lx = e.clientX; ly = e.clientY;
    }, { passive: true });
    frame.addEventListener("pointerleave", function () { lx = ly = 0; });
    function loop(t) {
      raf = 0; if (!on || !frame.isConnected) return;
      var dt = last ? Math.min(64, t - last) : 16; last = t;
      v *= 0.9; if (Math.random() < dt / 3500) burst = 1; burst *= 0.86;
      var o = Math.min(28, v + burst * 22);
      if (o < 0.1 && burst < 0.05) {
        if (!idle) { r.style.transform = g.style.transform = b.style.transform = ""; r.style.clipPath = ""; idle = true; }
      } else {
        idle = false;
        var hard = burst > 0.25;
        r.style.transform = "translate3d(" + o.toFixed(1) + "px," + (burst > 0.2 ? ((Math.random() - 0.5) * 8).toFixed(1) : 0) + "px,0)";
        b.style.transform = "translate3d(" + (-o).toFixed(1) + "px,0,0)";
        g.style.transform = hard ? "translate3d(" + ((Math.random() - 0.5) * 30).toFixed(1) + "px,0,0)" : "";
        r.style.clipPath = hard ? "inset(" + (Math.random() * 70).toFixed(1) + "% 0 " + (Math.random() * 25).toFixed(1) + "% 0)" : "";
      }
      raf = requestAnimationFrame(loop);
    }
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting; last = 0;
      if (on && !raf) raf = requestAnimationFrame(loop);
    }).observe(frame);
  }

  function scan() { var f = document.querySelectorAll(".vrx-frame"); for (var i = 0; i < f.length; i++) bind(f[i]); }
  scan(); setInterval(scan, 700);
})();
