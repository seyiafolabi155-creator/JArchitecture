/* Project cards (reveal, parallax, 3D tilt, lazy visuals) and the full-screen project presentation. */
window.JA = window.JA || {};
JA.projects = (function () {
  var P = JA.content.projects, panel, lastFocus = null, openIdx = -1;
  var BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  var PH = '<span class="ph">To be added</span>';
  var MAT = {}; JA.content.materials.forEach(function (m) { MAT[m.id] = m; });

  function cardHtml(p, i) {
    return '<article class="pcard" data-slug="' + p.slug + '">' +
      '<div class="pcard-media"><div class="pcard-frame"><div class="pcard-zoom"><img class="pcard-img" width="1200" height="750" src="' + BLANK + '" data-kind="' + p.kind + '" alt="Concept visual of ' + p.name + ' (placeholder image)" decoding="async"></div></div>' +
      '<span class="tag">Placeholder visual</span></div>' +
      '<div class="pcard-body"><p class="eyebrow">' + p.category + ' · Sample project</p>' +
      '<h3><a href="#project-' + p.slug + '" class="pcard-link">' + p.name + '</a></h3>' +
      '<p class="sum">' + p.summary + '</p>' +
      '<dl class="mini"><div><dt>Location</dt><dd>' + PH + '</dd></div><div><dt>Year</dt><dd>' + PH + '</dd></div></dl>' +
      '<span class="more" aria-hidden="true">View project <i></i></span></div></article>';
  }

  function lazyImages() {
    function paint(img) {
      var c = document.createElement("canvas"); JA.visual(c, img.getAttribute("data-kind"), "render");
      img.src = c.toDataURL("image/jpeg", 0.82); img.setAttribute("data-ready", "1");
    }
    var imgs = JA.$$(".pcard-img");
    if (!("IntersectionObserver" in window)) { imgs.forEach(paint); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { paint(x.target); io.unobserve(x.target); } });
    }, { rootMargin: "300px 0px" });
    imgs.forEach(function (i) { io.observe(i); });
  }

  function motion() {
    if (!window.gsap || !window.ScrollTrigger || JA.reduced) return;
    JA.$$(".pcard").forEach(function (card) {
      var frame = JA.$(".pcard-frame", card), img = JA.$(".pcard-img", card), zoom = JA.$(".pcard-zoom", card), media = JA.$(".pcard-media", card);
      gsap.fromTo(frame, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.1, ease: "power3.inOut", scrollTrigger: { trigger: card, start: "top 85%", once: true } });
      gsap.fromTo(zoom, { scale: 1.25 }, { scale: 1, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 85%", once: true } });
      gsap.fromTo(JA.$$(".eyebrow, h3, .sum, .mini, .more", card), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 80%", once: true } });
      gsap.fromTo(img, { yPercent: 6 }, { yPercent: -6, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
      if (!JA.coarse) {
        card.addEventListener("pointermove", function (e) {
          var b = media.getBoundingClientRect(), x = JA.clamp((e.clientX - b.left) / b.width - 0.5, -0.5, 0.5), y = JA.clamp((e.clientY - b.top) / b.height - 0.5, -0.5, 0.5);
          gsap.to(frame, { rotationY: x * 7, rotationX: -y * 7, transformPerspective: 900, duration: 0.5, ease: "power2.out", overwrite: "auto" });
        });
        card.addEventListener("pointerleave", function () { gsap.to(frame, { rotationY: 0, rotationX: 0, duration: 0.7, ease: "power3.out", overwrite: "auto" }); });
      }
    });
  }

  function fill(i) {
    var p = P[i], hero = document.createElement("canvas"), line = document.createElement("canvas");
    JA.visual(hero, p.kind, "render"); JA.visual(line, p.kind, "line");
    hero.setAttribute("role", "img"); hero.setAttribute("aria-label", "Concept visual of " + p.name + " (placeholder image)");
    line.setAttribute("role", "img"); line.setAttribute("aria-label", "Line elevation of " + p.name + " (placeholder drawing)");
    var mats = p.materials.map(function (id) {
      return '<li><canvas width="480" height="300" data-sw="' + id + '" aria-hidden="true"></canvas><div><b>' + MAT[id].t + "</b><span>" + MAT[id].d + "</span></div></li>";
    }).join("");
    var prev = P[(i + P.length - 1) % P.length], next = P[(i + 1) % P.length];
    var inner = JA.$("#detailInner");
    inner.innerHTML =
      '<p class="eyebrow">' + p.category + " · Sample project</p>" +
      '<h2 id="detailTitle">' + p.name + "</h2><p class=\"lede\">" + p.summary + "</p>" +
      '<figure class="d-hero"></figure>' +
      '<dl class="specs"><div><dt>Location</dt><dd>' + PH + "</dd></div><div><dt>Completion year</dt><dd>" + PH + "</dd></div><div><dt>Category</dt><dd>" + p.category + "</dd></div><div><dt>Dimensions</dt><dd>" + PH + "</dd></div></dl>" +
      '<div class="d-cols"><section><h3>Design concept</h3><p>' + p.concept + '</p></section><section><h3>Materials</h3><ul class="mats">' + mats + "</ul></section></div>" +
      '<div class="d-pair"></div>' +
      '<p class="note">Sample project. The name, text and visuals are placeholders until the studio supplies real project details and photography.</p>' +
      '<nav class="d-nav" aria-label="Other projects"><a href="#project-' + prev.slug + '" data-go="' + prev.slug + '"><span class="mono">Previous</span>' + prev.name + '</a><a href="#project-' + next.slug + '" data-go="' + next.slug + '"><span class="mono">Next</span>' + next.name + "</a></nav>";
    JA.$(".d-hero", inner).appendChild(hero);
    var pair = JA.$(".d-pair", inner); pair.appendChild(line);
    JA.$$("canvas[data-sw]", inner).forEach(function (c) { JA.swatch(c, c.getAttribute("data-sw")); });
    JA.$$("[data-go]", inner).forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); swap(a.getAttribute("data-go")); });
    });
  }

  function setInert(on) {
    ["main", "header", "footer"].forEach(function (s) {
      var el = JA.$(s); if (!el) return; if (on) el.setAttribute("inert", ""); else el.removeAttribute("inert");
    });
  }

  function find(slug) { for (var i = 0; i < P.length; i++) if (P[i].slug === slug) return i; return -1; }

  function swap(slug) {
    var i = find(slug); if (i < 0) return;
    openIdx = i; fill(i); panel.scrollTop = 0;
    try { history.replaceState(null, "", "#project-" + slug); } catch (e) {}
    if (window.gsap && !JA.reduced) gsap.from("#detailInner > *", { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.05, ease: "power3.out" });
  }

  function open(slug, push) {
    var i = find(slug); if (i < 0) return;
    if (panel.hidden) lastFocus = document.activeElement;
    openIdx = i; fill(i); panel.hidden = false; panel.scrollTop = 0; setInert(true);
    document.documentElement.classList.add("detail-open");
    if (push !== false) { try { if (location.hash !== "#project-" + slug) history.pushState(null, "", "#project-" + slug); } catch (e) {} }
    if (window.gsap && !JA.reduced) {
      gsap.fromTo(panel, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.75, ease: "power3.inOut" });
      gsap.from("#detailInner > *", { autoAlpha: 0, y: 30, duration: 0.8, stagger: 0.07, delay: 0.35, ease: "power3.out" });
    }
    JA.$("#detailClose").focus({ preventScroll: true });
  }

  function close(updateHash) {
    if (panel.hidden) return;
    function done() {
      panel.hidden = true; panel.style.clipPath = ""; setInert(false); openIdx = -1;
      document.documentElement.classList.remove("detail-open");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    if (updateHash !== false) { try { history.replaceState(null, "", "#projects"); } catch (e) {} }
    if (window.gsap && !JA.reduced) gsap.to(panel, { clipPath: "inset(0 0 100% 0)", duration: 0.55, ease: "power3.inOut", onComplete: done });
    else done();
  }

  function fromHash(push) {
    var m = /^#project-([a-z-]+)$/.exec(location.hash);
    if (m && find(m[1]) >= 0) { if (panel.hidden) open(m[1], false); else if (P[openIdx].slug !== m[1]) swap(m[1]); }
    else if (!panel.hidden) close(false);
  }

  function init() {
    panel = JA.$("#detail");
    JA.$("#projectList").innerHTML = P.map(cardHtml).join("");
    lazyImages(); motion();
    JA.$$(".pcard-link").forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); open(a.getAttribute("href").slice(9)); });
    });
    JA.$$(".pcard").forEach(function (c) { c.addEventListener("click", function (e) { if (!e.target.closest("a")) open(c.getAttribute("data-slug")); }); });
    JA.$("#detailClose").addEventListener("click", function () { close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(); });
    panel.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = JA.$$("a[href], button", panel).filter(function (x) { return x.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener("popstate", fromHash); window.addEventListener("hashchange", fromHash);
    fromHash();
  }
  return { init: init, open: open, close: close };
})();
