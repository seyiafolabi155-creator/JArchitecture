/* Hero and scroll story: one Three.js scene driven by a single pinned GSAP ScrollTrigger timeline. */
window.JA = window.JA || {};
JA.story = (function () {
  var GAP = 3.3;
  var section, stage, canvas, T, renderer, scene, camera, site, floors, M, tl;
  var mobile, aspect = 1, running = false, raf = 0, t0 = performance.now(), staticMode = false;
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  /* interior camera stops: [camX, camY, camZ, lookX, lookY, lookZ] (house exploded to 0.6) */
  var K = [[-6, 3.7, 3.2, -2.5, 3.2, -1], [-5.2, 9.2, 4.0, -3, 8.3, -0.3], [0.5, 14.7, 3.2, -3.2, 13.7, 1.8], [6, 21.1, 8, -1, 19.2, 1]];
  var S = { orbit: -0.72, dist: 46, height: 9, ly: 6.2, shift: 0.2, explode: 0, inside: 0, lamp: 0.35, idle: 1,
    hl: { 0: 0, 1: 0, 2: 0, 3: 0 }, ix: K[0][0], iy: K[0][1], iz: K[0][2], jx: K[0][3], jy: K[0][4], jz: K[0][5] };

  function renderDom() {
    var c = JA.content;
    JA.$(".chapters").innerHTML = c.scenes.map(function (s) {
      return '<li class="chapter"><span class="mono">Scene ' + s.n + '</span><h2>' + s.title + "</h2><p>" + s.text + "</p></li>";
    }).join("");
    JA.$("#hudLevels").innerHTML = c.levels.map(function (l, i) {
      return '<li data-k="' + (3 - i) + '"><b>' + l.elev + "</b><span>" + l.name + "</span></li>";
    }).join("");
    JA.$("#hudScenes").innerHTML = c.scenes.map(function (s) { return "<li><b>" + s.n + "</b></li>"; }).join("");
  }

  function fallback() {
    staticMode = true; stop();
    /* FIX: also tear down the pin and timeline, otherwise the static layout fights the pinned one */
    if (tl) { if (tl.scrollTrigger) tl.scrollTrigger.kill(true); tl.kill(); tl = null; }
    if (window.gsap) gsap.set(".chapter, .hero-copy, .scroll-cue", { clearProps: "all" });
    section.classList.add("story--static");
    var fb = JA.$("#storyFallback");
    JA.visual(fb, "courtyard", "render");
    fb.hidden = false; canvas.hidden = true;
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  function applyStage() { if (site) { site.setStage(JA.cssVar("--stage") || "#0a1a4d"); if (staticMode && renderer) draw(0); } }

  function build() {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !mobile, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    if (!mobile) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
    scene = new T.Scene(); camera = new T.PerspectiveCamera(32, 1, 0.1, 400);
    M = JA.materials(T); site = JA.buildSite(T, renderer, scene, M, mobile);
    floors = JA.buildFloors(T, M); floors.forEach(function (f) { scene.add(f.group); });
    applyStage(); JA.theme.on(applyStage);
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); fallback(); });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas); else window.addEventListener("resize", resize);
    resize();
  }

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !renderer) return;
    renderer.setSize(w, h, false); aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix();
    if (staticMode) draw(0);
  }

  function apply() {
    var e = S.explode;
    floors.forEach(function (f, k) {
      f.group.position.y = JA.BASE[k] + (k + 0.6) * GAP * e;
      f.parts.glass.position.z = 3.2 * e; f.parts.walls.position.z = -2.4 * e;
      var h = S.hl[k]; f.slabMat.emissiveIntensity = h * 0.6; f.edgeMat.opacity = 0.2 + 0.7 * h;
      f.light.intensity = k === 3 ? 0 : S.lamp * 9;
    });
    M.lamp.emissiveIntensity = 0.3 + S.lamp * 2.2;
    site.footing.visible = e > 0.03; site.footing.scale.y = Math.max(0.001, JA.smooth(0.2, 0.9, e));
  }

  function cam(t) {
    var i = S.inside, mul = aspect < 1.15 ? 1 + (1.15 - aspect) * 1.1 : 1;
    var o = S.orbit + Math.sin(t * 0.12) * 0.09 * S.idle + mouse.x * 0.1;
    var d = S.dist * mul, hgt = S.ly + S.height - mouse.y * 0.8 * (1 - i);
    camera.position.set(JA.lerp(Math.sin(o) * d, S.ix, i), JA.lerp(hgt, S.iy, i), JA.lerp(Math.cos(o) * d, S.iz, i));
    camera.lookAt(JA.lerp(0, S.jx, i), JA.lerp(S.ly, S.jy, i), JA.lerp(0, S.jz, i));
    var fov = JA.lerp(32, 52, i);
    if (Math.abs(camera.fov - fov) > 0.01) camera.fov = fov;
    var w = canvas.clientWidth, h = canvas.clientHeight, off = aspect > 1.2 ? -w * S.shift : 0;
    camera.setViewOffset(w, h, off, 0, w, h);
  }

  function draw(t) {
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    apply(); cam(t); site.tick(t); renderer.render(scene, camera);
  }
  function loop(now) { raf = requestAnimationFrame(loop); draw((now - t0) / 1000); }
  function start() { if (!running && renderer && !staticMode && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function hud(p) {
    var sc = p < 0.2 ? 0 : p < 0.45 ? 1 : p < 0.78 ? 2 : 3;
    JA.$$("#hudScenes li").forEach(function (li, i) { li.classList.toggle("on", i === sc); });
    var inRooms = p > 0.48 && p < 0.78, room = p < 0.58 ? 0 : p < 0.66 ? 1 : p < 0.74 ? 2 : 3, activeK = -1;
    if (inRooms) activeK = room; else for (var k = 0; k < 4; k++) if (S.hl[k] > 0.5) activeK = k;
    JA.$$("#hudLevels li").forEach(function (li) { li.classList.toggle("on", +li.getAttribute("data-k") === activeK); });
    var r = JA.$("#hudRoom"); r.textContent = inRooms ? JA.content.rooms[room] : ""; r.classList.toggle("on", inRooms);
  }

  function timeline() {
    gsap.registerPlugin(ScrollTrigger);
    var chapters = JA.$$(".chapter"), hero = JA.$(".hero-copy");
    gsap.set(chapters, { autoAlpha: 0 });
    tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: section, start: "top top", pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
        end: function () { return "+=" + Math.round(window.innerHeight * (JA.isMobile() ? 5.2 : 7.5)); },
        onUpdate: function (self) { hud(self.progress); },
        onToggle: function (self) { if (self.isActive) start(); else stop(); }
      }
    });
    function a(props, dur, pos, ease) { props.duration = dur; props.ease = ease || "none"; tl.to(S, props, pos); }
    a({ orbit: -0.1, dist: 44, height: 8 }, 0.16, 0, "power1.inOut");
    a({ idle: 0 }, 0.1, 0.04); a({ shift: 0 }, 0.14, 0.1, "power1.inOut");
    a({ explode: 1, orbit: 0.8, dist: 62, height: 14, ly: 11 }, 0.26, 0.16, "power2.inOut");
    [3, 2, 1, 0].forEach(function (k, i) {
      var s = 0.2 + i * 0.055; var up = {}, down = {};
      up[k] = 1; up.duration = 0.02; down[k] = 0; down.duration = 0.03;
      tl.to(S.hl, up, s).to(S.hl, down, s + 0.05);
    });
    a({ explode: 0.6, orbit: 0.2, dist: 50 }, 0.08, 0.42, "power2.inOut");
    a({ inside: 1 }, 0.08, 0.45, "power2.inOut"); a({ lamp: 1 }, 0.1, 0.42);
    [1, 2, 3].forEach(function (n, i) {
      var p = K[n]; a({ ix: p[0], iy: p[1], iz: p[2], jx: p[3], jy: p[4], jz: p[5] }, 0.07, 0.55 + i * 0.08, "power1.inOut");
    });
    a({ explode: 0, lamp: 0.5 }, 0.18, 0.78, "power2.inOut");
    a({ inside: 0 }, 0.1, 0.78, "power2.inOut");
    a({ orbit: -0.5, dist: 46, height: 9, ly: 6.2 }, 0.18, 0.78, "power2.inOut");
    tl.to({}, { duration: 0.04 }, 0.96);

    tl.to(hero, { autoAlpha: 0, y: -40, duration: 0.07 }, 0.05);
    tl.to(".scroll-cue", { autoAlpha: 0, duration: 0.03 }, 0.01);
    tl.fromTo("#hudBar", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
    [[0.13, 0.21], [0.22, 0.41], [0.47, 0.77], [0.8, 1]].forEach(function (w, i) {
      tl.fromTo(chapters[i], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.03 }, w[0]);
      if (i < 3) tl.to(chapters[i], { autoAlpha: 0, y: -24, duration: 0.03 }, w[1] - 0.03);
    });
  }

  function intro() {
    if (JA.reduced) return;
    var chars = JA.splitChars(JA.$("#heroTitle"));
    gsap.from(chars, { yPercent: 115, duration: 1.1, ease: "expo.out", stagger: 0.035, delay: 0.1 });
    gsap.from(".hero-copy .eyebrow, .hero-copy .lede, .hero-copy .cta", { autoAlpha: 0, y: 18, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.5 });
  }

  function init() {
    section = JA.$("#home"); stage = JA.$(".story-stage"); canvas = JA.$("#storyCanvas");
    T = window.THREE; mobile = JA.isMobile() || JA.coarse;
    renderDom();
    
    if (!T || !JA.hasWebGL()) { fallback(); if (window.gsap) intro(); return; }
    try { build(); } catch (err) { console.error(err); fallback(); if (window.gsap) intro(); return; }
    if (JA.reduced || !window.gsap || !window.ScrollTrigger) {
      staticMode = true; section.classList.add("story--static"); S.shift = 0.14; draw(0);
      if (window.gsap) intro(); return;
    }
    intro(); timeline();
    if (!JA.coarse) stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (tl && tl.scrollTrigger.isActive) start(); });
    start();
  }
  return { init: init };
})();
