// Arabic pages never spell the brand in Arabic: every standalone "tact" in visible Arabic text
// is drawn as the tact wordmark. Attributes (alt, aria-label) keep the Latin word.
// English pages draw it only inside elements marked data-wordmark-en (the "About tact" menu items).
(function () {
  var PATHS = ["M46.2544 34.3598C46.2433 34.6612 42.7437 34.9403 42.4702 34.9682C41.0748 35.1021 39.6571 35.1133 38.2784 34.851C37.0393 34.6166 35.6105 34.1589 34.7509 33.1877C34.0867 32.4342 33.8355 31.4351 33.8355 30.4471C33.8355 28.4434 35.0523 26.9978 36.8886 26.3224C38.7082 25.6582 40.6617 25.6582 42.5651 25.8201C42.8162 25.8424 46.2544 26.0768 46.2544 26.395V34.3598ZM53.7784 15.8235C52.9914 12.7649 50.8201 10.1025 47.9512 8.65685C47.3205 8.35545 46.6507 8.09312 45.9586 7.87544C45.953 7.87544 45.9475 7.87544 45.9419 7.86986C40.4552 6.15633 33.4337 7.01588 28.9405 8.63452V15.4942C30.0401 14.9137 31.2345 14.4728 32.4681 14.1547C35.0021 13.5072 37.7147 13.3788 40.232 13.5909C41.8897 13.736 44.0274 14.283 45.1102 15.6673C46.2489 17.1296 46.3158 19.3287 46.2544 21.0925C44.206 20.6851 42.1688 20.3613 40.0757 20.3613C36.777 20.3613 32.9257 20.7632 30.1406 22.767C27.6456 24.5642 26.133 27.5057 26.1274 30.5867V30.609C26.1665 33.8686 27.7907 36.9385 30.5424 38.719C33.2774 40.4883 36.8607 40.9516 40.0534 40.9739C43.5307 40.9962 46.9968 40.4213 50.3736 39.6009C51.4676 39.3329 53.2035 38.7804 54.1077 38.479V18.3352C54.1077 17.4813 53.996 16.6329 53.7839 15.818","M12.938 18.8768L12.9101 28.9794C12.8822 30.4194 13.2952 36.0289 21.7122 33.8242V40.5331C21.7122 40.5331 19.993 40.8792 18.6144 40.9518C14.0878 41.1862 8.69044 40.1648 6.1955 35.934C5.17966 34.2204 4.68849 32.0101 4.68849 29.3087V13.7753H0V7.1835H4.68849V0.0112305H12.9268V7.1835H21.7122V13.7753H11.0514C11.0514 13.7753 12.938 14.5567 12.938 18.8824","M88.2886 13.7696V29.303C88.2886 32.0101 88.7798 34.2148 89.7956 35.9283C92.285 40.1591 97.6879 41.1805 102.215 40.9461C103.593 40.8736 105.312 40.5275 105.312 40.5275V33.8185C96.8953 36.0232 96.4823 30.4138 96.5102 28.9737L96.5381 18.8712C96.5381 14.5511 94.6515 13.7641 94.6515 13.7641H105.312V7.17227H96.5269V0H88.2886V13.7641V13.7696Z","M66.794 23.9558C66.794 29.4816 71.2704 33.9579 76.7961 33.9579C76.7961 33.9579 80.4631 34.0975 83.84 32.9868V39.8465C81.0157 40.8065 78.4817 40.9795 75.4119 40.9795C66.007 40.9795 58.3882 33.3607 58.3882 23.9558V23.9224C58.3882 14.5231 66.007 6.89868 75.4119 6.89868C78.4761 6.89868 81.0157 7.07171 83.84 8.03173V14.8914C80.4631 13.7807 76.7961 13.9202 76.7961 13.9202C71.2759 13.9202 66.794 18.3966 66.794 23.9224V23.9558Z"];
  var NS = "http://www.w3.org/2000/svg";
  var WORD = /(^|[^A-Za-z0-9@._\/-])(tact)(?![A-Za-z0-9@_\/-]|\.[A-Za-z0-9])/gi;
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, OPTION: 1, SELECT: 1, TITLE: 1, CODE: 1, PRE: 1 };
  var injected = new WeakMap(); // text node -> nodes added after it
  var obs;

  function isRtl() { return document.documentElement.getAttribute("dir") === "rtl"; }

  function wanted(node) {
    if (isRtl()) return true;
    for (var el = node.parentNode; el && el !== document.body; el = el.parentNode)
      if (el.nodeType === 1 && el.hasAttribute("data-wordmark-en")) return true;
    return false;
  }

  function skipped(node) {
    for (var el = node.parentNode; el && el !== document.body; el = el.parentNode) {
      if (el.nodeType !== 1) continue;
      if (SKIP[el.tagName] || el.namespaceURI === NS || el.isContentEditable || el.hasAttribute("data-no-wordmark")) return true;
    }
    return false;
  }

  // Orange mark on an orange surface would vanish, so it takes the text colour there instead
  function onOrange(el) {
    for (; el && el.nodeType === 1; el = el.parentNode) {
      var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(getComputedStyle(el).backgroundColor);
      if (!m || (m[4] !== undefined && +m[4] < 0.5)) continue;
      return +m[1] > 200 && +m[2] > 60 && +m[2] < 130 && +m[3] < 90;
    }
    return false;
  }

  function mark(fill) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 106 41");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "tact");
    svg.setAttribute("data-wordmark", "");
    svg.style.cssText = "display:inline-block;height:1.05em;width:2.72em;vertical-align:-.2em;margin-inline:.18em;overflow:visible;";
    PATHS.forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("fill", fill); svg.appendChild(p); });
    return svg;
  }

  function clear(t) {
    var list = injected.get(t);
    if (!list) return;
    list.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    injected.delete(t);
  }

  function apply(t) {
    var v = t.nodeValue;
    if (!v || !/tact/i.test(v) || !t.parentNode || skipped(t) || !wanted(t)) return;
    var parts = [], last = 0, m;
    WORD.lastIndex = 0;
    while ((m = WORD.exec(v))) {
      var start = m.index + m[1].length;
      parts.push(v.slice(last, start));
      last = start + m[2].length;
    }
    if (!parts.length) return;
    var fill = onOrange(t.parentNode) ? "currentColor" : "#E85D2C";
    var added = [], ref = t.nextSibling, parent = t.parentNode;
    t.nodeValue = parts[0];
    for (var i = 1; i <= parts.length; i++) {
      var svg = mark(fill);
      parent.insertBefore(svg, ref); added.push(svg);
      var seg = i < parts.length ? parts[i] : v.slice(last);
      if (seg) { var tn = document.createTextNode(seg); parent.insertBefore(tn, ref); added.push(tn); }
    }
    injected.set(t, added);
  }

  function walk(root) {
    if (root.nodeType === 3) { apply(root); return; }
    if (root.nodeType !== 1 || SKIP[root.tagName] || root.namespaceURI === NS) return;
    if (!isRtl() && !(root.closest && root.closest("[data-wordmark-en]"))) {
      // English: only the opted-in elements, so the rest of the page is never scanned
      Array.prototype.forEach.call(root.querySelectorAll("[data-wordmark-en]"), walk);
      return;
    }
    var it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [], n;
    while ((n = it.nextNode())) if (/tact/i.test(n.nodeValue)) list.push(n);
    list.forEach(apply);
  }

  function handle(records) {
    records.forEach(function (r) {
      if (r.type === "attributes") { walk(r.attributeName === "dir" ? document.body : r.target); return; }
      if (r.type === "characterData") { clear(r.target); apply(r.target); return; }
      r.removedNodes.forEach(function (n) { if (n.nodeType === 3) clear(n); });
      r.addedNodes.forEach(function (n) { if (!(n.nodeType === 1 && n.hasAttribute("data-wordmark"))) walk(n); });
    });
    obs.takeRecords(); // drop the records caused by our own edits
  }

  function start() {
    obs = new MutationObserver(handle);
    // data-wordmark-en can be set after the label text is already in place (template attributes land after insertion)
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["data-wordmark-en"] });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    walk(document.body);
    obs.takeRecords();
  }

  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
