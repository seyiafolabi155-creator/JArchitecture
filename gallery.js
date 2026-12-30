/* 3D project gallery: concept visuals as floating panels. Drag, swipe, arrow keys or buttons to move. */
window.JA = window.JA || {};
JA.gallery = (function () {
  var P = JA.content.projects, n = P.length, target = 0, active = 0;
  var stage, ui = {};

  function setActive(i) {
    active = JA.clamp(i, 0, n - 1); target = active;
    ui.count.textContent = String(active + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    ui.name.textContent = P[active].name; ui.cat.textContent = P[active].category + " · sample project";
    ui.dots.forEach(function (d, k) { d.setAttribute("aria-current", k === active ? "true" : "false"); });
  }

  function wireUi() {
    stage = JA.$("#galleryStage");
    ui.count = JA.$("#galCount"); ui.name = JA.$("#galName"); ui.cat = JA.$("#galCat");
    var dots = JA.$("#galDots");
    dots.innerHTML = P.map(function (p, i) { return '<button type="button" aria-label="Show ' + p.name + '"></button>'; }).join("");
    ui.dots = JA.$$("button", dots);
    ui.dots.forEach(function (d, i) { d.addEventListener("click", function () { setActive(i); }); });
    JA.$("#galPrev").addEventListener("click", function () { setActive(active - 1); });
    JA.$("#galNext").addEventListener("click", function () { setActive(active + 1); });
    JA.$("#galOpen").addEventListener("click", function () { if (JA.projects) JA.projects.open(P[active].slug); });
    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { setActive(active - 1); e.preventDefault(); }
      else if (e.key === "ArrowRight") { setActive(active + 1); e.preventDefault(); }
      else if (e.key === "Home") { setActive(0); e.preventDefault(); }
      else if (e.key === "End") { setActive(n - 1); e.preventDefault(); }
    });
    setActive(0);
  }

  function init() {
    wireUi();
    var canvas = JA.$("#galleryCanvas"), T = window.THREE;
    if (!T || !JA.hasWebGL()) { stage.classList.add("is-fallback"); JA.$("#galFallback").hidden = false; canvas.hidden = true; return; }
    var mobile = JA.isMobile() || JA.coarse;
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !mobile, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.outputEncoding = T.sRGBEncoding;
    var scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, 0.1, 200), aspect = 1;
    scene.fog = new T.FogExp2(0x0f1218, 0.018);
    var grid = new T.GridHelper(90, 45, 0x4f6bff, 0x4f6bff); grid.position.y = -2.9;
    grid.material.transparent = true; grid.material.opacity = 0.2; scene.add(grid);

    var geo = new T.PlaneGeometry(10, 6.25), edgeGeo = new T.EdgesGeometry(geo), panels = [];
    P.forEach(function (p) {
      var c = document.createElement("canvas"); JA.visual(c, p.kind, "render", "Concept visual, placeholder");
      var tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
      var mat = new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false });
      var mesh = new T.Mesh(geo, mat), mir = new T.Mesh(geo, mat.clone());
      mir.material.opacity = 0.1; mir.scale.y = -1;
      var edge = new T.LineSegments(edgeGeo, new T.LineBasicMaterial({ color: 0x7c98ff, transparent: true }));
      mesh.add(edge); scene.add(mesh); scene.add(mir); panels.push({ mesh: mesh, mir: mir, edge: edge });
    });

    var wire = new T.LineBasicMaterial({ color: 0x7c98ff, transparent: true, opacity: 0.45 }), floaters = [], r = JA.rng(9);
    for (var f = 0; f < (mobile ? 4 : 8); f++) {
      var s = 0.6 + r() * 1.2, o = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(s, s * (0.5 + r()), s)), wire);
      o.position.set((r() - 0.5) * 40, -1 + r() * 8, -8 - r() * 16); o.userData = { sp: (r() - 0.5) * 0.5, b: r() * 6, y0: o.position.y };
      scene.add(o); floaters.push(o);
    }

    var pos = 0, mouse = { x: 0, y: 0 }, vis = false, raf = 0, t0 = performance.now(), hover = -1;
    var ray = new T.Raycaster(), ndc = new T.Vector2();
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix();
    }
    function layout() {
      panels.forEach(function (p, i) {
        var d = i - pos, a = Math.abs(d), sg = d < 0 ? -1 : 1;
        var x = sg * (Math.min(a, 1) * 7.8 + Math.max(0, a - 1) * 4.4), z = -Math.min(a, 2.5) * 3.4;
        var op = JA.clamp(1 - Math.min(1, a) * 0.62, 0, 1) * (a > 2.4 ? 0 : 1);
        p.mesh.position.set(x, 0.5, z); p.mesh.rotation.y = -JA.clamp(d, -1.5, 1.5) * 0.5;
        p.mir.position.set(x, -6.3, z); p.mir.rotation.y = p.mesh.rotation.y;
        p.mesh.material.opacity = op; p.edge.material.opacity = op * (i === hover ? 1 : 0.5); p.mir.material.opacity = op * 0.1;
        p.mesh.visible = p.mir.visible = op > 0.01;
      });
    }
    function draw(now) {
      var t = (now - t0) / 1000;
      pos += (target - pos) * (JA.reduced ? 1 : 0.09);
      layout();
      var dist = Math.max(15, 14.7 / aspect);
      camera.position.set(mouse.x * 1.2, 0.8 - mouse.y * 0.5, dist); camera.lookAt(0, 0.3, 0);
      floaters.forEach(function (o) { o.rotation.y = t * o.userData.sp; o.position.y = o.userData.y0 + Math.sin(t * 0.4 + o.userData.b) * 0.5; });
      renderer.render(scene, camera);
    }
    function loop(now) { raf = requestAnimationFrame(loop); draw(now); }
    function start() { if (!vis) { vis = true; raf = requestAnimationFrame(loop); } }
    function stop() { vis = false; cancelAnimationFrame(raf); }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener("resize", resize);
    resize();
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else stop(); }, { threshold: 0.05 }).observe(stage);
    else start();
    if (JA.reduced) draw(performance.now());

    /* drag, swipe and click */
    var drag = null;
    function hit(e) {
      var b = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var meshes = panels.map(function (p) { return p.mesh; }), h = ray.intersectObjects(meshes.filter(function (m) { return m.visible; }));
      return h.length ? meshes.indexOf(h[0].object) : -1;
    }
    canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, t: target, moved: false }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", function (e) {
      var b = canvas.getBoundingClientRect();
      if (!JA.coarse) { mouse.x = ((e.clientX - b.left) / b.width - 0.5) * 2; mouse.y = ((e.clientY - b.top) / b.height - 0.5) * 2; }
      if (drag) {
        var dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true;
        target = JA.clamp(drag.t - dx / (b.width * 0.3), 0, n - 1);
      } else { hover = hit(e); canvas.style.cursor = hover === active ? "pointer" : "grab"; }
    });
    function end(e) {
      if (!drag) return;
      if (drag.moved) setActive(Math.round(target));
      else { var i = hit(e); if (i === active && JA.projects) JA.projects.open(P[active].slug); else if (i >= 0) setActive(i); }
      drag = null;
    }
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", function () { if (drag) { setActive(Math.round(target)); drag = null; } });
    canvas.addEventListener("pointerleave", function () { hover = -1; });
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); stop(); stage.classList.add("is-fallback"); JA.$("#galFallback").hidden = false; canvas.hidden = true; });
  }
  return { init: init };
})();
