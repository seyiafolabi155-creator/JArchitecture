/* Section transitions (GSAP) and small micro-interactions (Anime.js). */
window.JA = window.JA || {};
JA.motion = (function () {
  function init() {
    if (window.anime && !JA.reduced) {
      var cue = JA.$(".scroll-cue i");
      if (cue) anime({ targets: cue, translateY: [0, 14, 0], opacity: [1, 0.25, 1], duration: 1800, loop: true, easing: "easeInOutSine" });
      JA.$$(".btn").forEach(function (b) {
        var arrow = JA.$("i", b); if (!arrow) return;
        b.addEventListener("pointerenter", function () { anime.remove(arrow); anime({ targets: arrow, translateX: [0, 7, 0], duration: 500, easing: "easeOutQuad" }); });
      });
    }
    if (!window.gsap || !window.ScrollTrigger || JA.reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    JA.$$(".split-heading").forEach(function (h) {
      var chars = JA.splitChars(h);
      gsap.from(chars, { yPercent: 115, duration: 0.9, ease: "expo.out", stagger: 0.02, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
    });
    JA.$$("[data-reveal]").forEach(function (el) {
      gsap.from(el, { autoAlpha: 0, y: 36, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 86%", once: true } });
    });
    JA.$$(".sec-rule").forEach(function (el) {
      gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: "0 50%", duration: 1.2, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    });
    JA.$$("[data-parallax]").forEach(function (el) {
      var s = parseFloat(el.getAttribute("data-parallax")) || 10;
      gsap.fromTo(el, { yPercent: -s }, { yPercent: s, ease: "none", scrollTrigger: { trigger: el.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }
  return { init: init };
})();
