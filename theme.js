window.JA = window.JA || {};
(function (JA) {
  var root = document.documentElement, listeners = [], btn;
  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>';
  function mode() {
    var t = root.getAttribute("data-theme");
    if (t === "dark" || t === "light") return t;
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function sync() {
    var d = mode() === "dark";
    if (btn) {
      btn.innerHTML = d ? SUN : MOON;
      btn.setAttribute("aria-pressed", String(d));
      btn.setAttribute("aria-label", "Dark theme");
    }
    listeners.forEach(function (fn) { fn(mode()); });
  }
  JA.theme = {
    get: mode,
    on: function (fn) { listeners.push(fn); },
    init: function () {
      btn = JA.$("#themeToggle");
      try { var t = localStorage.getItem("ja-theme"); if (t === "dark" || t === "light") root.setAttribute("data-theme", t); } catch (e) {}
      btn.addEventListener("click", function () {
        var next = mode() === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try { localStorage.setItem("ja-theme", next); } catch (e) {}
        sync();
      });
      try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", sync); } catch (e) {}
      sync();
    }
  };
})(window.JA);
