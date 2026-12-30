window.JA = window.JA || {};
(function (JA) {
  JA.$ = function (s, r) { return (r || document).querySelector(s); };
  JA.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  JA.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  JA.coarse = matchMedia("(pointer: coarse)").matches;
  JA.isMobile = function () { return window.innerWidth < 768; };
  JA.clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  JA.lerp = function (a, b, t) { return a + (b - a) * t; };
  JA.smooth = function (a, b, x) { var t = JA.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  JA.hasWebGL = function () {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  };
  JA.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  /* Wrap each character of an element in a span; returns the spans. */
  JA.splitChars = function (el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var out = [];
    text.split(/\s+/).forEach(function (word, i, all) {
      var w = document.createElement("span");
      w.className = "w"; w.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (c) {
        var s = document.createElement("span");
        s.className = "ch"; s.textContent = c; w.appendChild(s); out.push(s);
      });
      el.appendChild(w);
      if (i < all.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return out;
  };
  JA.html = function (tag, cls, inner) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (inner != null) e.innerHTML = inner;
    return e;
  };
  JA.cssVar = function (name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  };
})(window.JA);
