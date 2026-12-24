/* Contact page: the team photo drifts slower than the page while the hero is on screen. */
(function () {
  "use strict";
  if (window.__ctParLoaded) return; window.__ctParLoaded = true;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var raf = 0;
  function run() {
    raf = 0;
    var p = document.querySelector(".ct-photo"); if (!p || !p.parentElement) return;
    var r = p.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    p.style.transform = "translate3d(0," + Math.round(Math.max(-70, Math.min(70, -r.top * 0.11))) + "px,0)";
  }
  addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
})();
