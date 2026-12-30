/* Header state, active-section indicator, anchor scrolling and the animated mobile menu. */
window.JA = window.JA || {};
JA.nav = (function () {
  var header, menu, btn, ind, links;

  function setActive(id) {
    var found = false;
    links.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + id;
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      if (on && a.closest(".nav-list")) {
        var box = a.getBoundingClientRect(), par = ind.parentNode.getBoundingClientRect();
        ind.style.width = box.width + "px"; ind.style.transform = "translateX(" + (box.left - par.left) + "px)"; found = true;
      }
    });
    ind.style.opacity = found ? 1 : 0;
  }

  function scrollTo(id) {
    var el = id === "home" ? null : JA.$("#" + id);
    var top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
    var far = Math.abs(top - window.scrollY) > window.innerHeight * 3;
    window.scrollTo({ top: top, behavior: JA.reduced || far ? "auto" : "smooth" });
    try { history.replaceState(null, "", "#" + id); } catch (e) {}
  }

  function openMenu() {
    menu.hidden = false; btn.setAttribute("aria-expanded", "true"); document.documentElement.classList.add("menu-open");
    if (window.anime && !JA.reduced) {
      anime({ targets: menu, opacity: [0, 1], duration: 260, easing: "linear" });
      anime({ targets: "#menu a, #menu .menu-foot", translateY: [28, 0], opacity: [0, 1], delay: anime.stagger(60, { start: 120 }), duration: 650, easing: "easeOutExpo" });
    }
    var first = JA.$("a", menu); if (first) first.focus();
  }
  function closeMenu(refocus) {
    if (menu.hidden) return;
    function done() { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); document.documentElement.classList.remove("menu-open"); if (refocus) btn.focus(); }
    if (window.anime && !JA.reduced) anime({ targets: menu, opacity: [1, 0], duration: 220, easing: "linear", complete: done }); else done();
  }

  function init() {
    header = JA.$("#header"); menu = JA.$("#menu"); btn = JA.$("#menuBtn"); ind = JA.$("#navInd");
    links = JA.$$("[data-nav]");
    var darkSecs = JA.$$(".story, .gallery, .contact");
    /* is-top now means "header is over a dark section", not just "page is at the top" */
    function onScroll() { var over = darkSecs.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= 32 && r.bottom >= 32; }); header.classList.toggle("is-top", over); }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

    JA.$$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href").slice(1);
        if (!id || a.classList.contains("skip") || id.indexOf("project-") === 0 || (id !== "home" && !JA.$("#" + id))) return;
        e.preventDefault(); closeMenu(false); scrollTo(id);
      });
    });
    btn.addEventListener("click", function () { if (menu.hidden) openMenu(); else closeMenu(true); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) closeMenu(true); });
    menu.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = JA.$$("a", menu), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); btn.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); btn.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 900) closeMenu(false); });

    var ids = ["home", "projects", "gallery", "studio", "philosophy", "contact"];
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) { if (x.isIntersecting) setActive(x.target.id); });
      }, { rootMargin: "-45% 0px -50% 0px" });
      ids.forEach(function (id) { var el = JA.$("#" + id); if (el) io.observe(el); });
    }
    setActive("home");
    window.addEventListener("resize", function () { var c = JA.$('.nav-list [aria-current="true"]'); if (c) setActive(c.getAttribute("href").slice(1)); });
  }
  return { init: init };
})();
