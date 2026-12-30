/* Boot order matters: the pinned story goes first so later ScrollTriggers measure the pin spacing. */
(function () {
  function safe(name, fn) { try { fn(); } catch (e) { console.error("[JArchitecture] " + name + " failed:", e); } }
  safe("theme", function () { JA.theme.init(); });
  safe("nav", function () { JA.nav.init(); });
  safe("story", function () { JA.story.init(); });
  safe("projects", function () { JA.projects.init(); });
  safe("gallery", function () { JA.gallery.init(); });
  safe("philosophy", function () { JA.philosophy.init(); });
  safe("contact", function () { JA.contact.init(); });
  safe("motion", function () { JA.motion.init(); });
  function refresh() { if (window.ScrollTrigger) ScrollTrigger.refresh(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  /* FIX: deep links such as index.html#contact landed in the wrong place because the pin spacer is added after the browser's own anchor scroll */
  function toHash() {
    var id = location.hash.slice(1);
    if (!id || id.indexOf("project-") === 0) return;
    var el = document.getElementById(id);
    if (el) window.scrollTo(0, id === "home" ? 0 : el.getBoundingClientRect().top + window.scrollY);
  }
  window.addEventListener("load", function () { refresh(); toHash(); });
})();
