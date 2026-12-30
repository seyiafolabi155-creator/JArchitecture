/* Philosophy section: six technical diagrams drawn with Anime.js, one interactive (sun angle) and a material palette. */
window.JA = window.JA || {};
JA.philosophy = (function () {
  var G = '<line class="d" x1="10" y1="170" x2="310" y2="170"/>';
  var DIAGRAMS = {
    sustainable: '<svg viewBox="0 0 320 200" role="img" aria-label="House section with solar panels on the roof and a rainwater tank">' + G +
      '<rect class="d" x="70" y="100" width="170" height="70"/><line class="d" x1="60" y1="100" x2="250" y2="100"/>' +
      '<path class="d ac" d="M84 94 L114 86 M124 94 L154 86 M164 94 L194 86"/>' +
      '<circle class="fade" cx="36" cy="40" r="13"/><path class="fade" d="M36 18v6M36 56v6M14 40h6M52 40h6M20 24l4 4M48 52l4 4M52 24l-4 4M24 52l-4 4"/>' +
      '<path class="fade ac" d="M52 52 L100 84" stroke-dasharray="4 4"/>' +
      '<path class="d" d="M244 100 V122 H268 V132"/><rect class="d" x="254" y="132" width="28" height="38"/><path class="fade ac" d="M256 150 q5 -4 10 0 t10 0"/>' +
      '<text x="14" y="188">Solar and rain capture</text></svg>',
    climate: '<svg viewBox="0 0 320 200" role="img" aria-label="Sun path over a house with deep eaves">' + G +
      '<path id="sunArc" class="fade" d="M50 170 A110 110 0 0 1 270 170" stroke-dasharray="4 4"/>' +
      '<rect class="d" x="120" y="124" width="80" height="46"/><path class="d" d="M108 124 H212"/>' +
      '<circle id="sunDot" class="ac" cx="0" cy="0" r="9" style="fill:var(--accent)"/>' +
      '<text x="38" y="186">East</text><text x="258" y="186">West</text><text x="14" y="18">Sun path across the day</text></svg>',
    ventilation: '<svg viewBox="0 0 320 200" role="img" aria-label="Cross ventilation: cool air enters low and warm air leaves high">' + G +
      '<path class="d" d="M90 92 V130 M90 150 V170 M230 92 V98 M230 114 V170 M80 90 H240 M90 170 H230"/>' +
      '<path class="flow cool" d="M14 140 H86 C120 140 140 130 160 114 C176 102 196 100 226 106"/>' +
      '<path class="flow warm" d="M232 106 H262 C284 106 292 90 292 62"/>' +
      '<text x="14" y="128">Cool air in</text><text x="214" y="50">Warm air out</text></svg>',
    light: '<svg viewBox="0 0 320 200" role="img" aria-label="Section showing how far an overhang shades a window at a chosen sun height">' + G +
      '<rect class="d" x="200" y="40" width="12" height="130"/><rect class="d" x="150" y="78" width="62" height="6"/>' +
      '<rect id="winShade" x="200" y="100" width="12" height="0" style="fill:var(--accent);opacity:.55;stroke:none"/>' +
      '<rect class="d" x="200" y="100" width="12" height="50" style="stroke:var(--accent)"/>' +
      '<line id="ray" class="ac" x1="0" y1="0" x2="0" y2="0" style="stroke:var(--accent)"/><circle id="sunLight" r="8" cx="0" cy="0" style="fill:var(--accent);stroke:none"/>' +
      '<text id="shadeText" x="14" y="188">Window shaded: 61%</text></svg>',
    material: '<svg viewBox="0 0 320 200" role="img" aria-label="Wall section built from interior finish, concrete core, insulation and timber cladding">' + G +
      '<rect class="d layer" data-l="finish" x="100" y="40" width="14" height="130"/><rect class="d layer" data-l="core" x="114" y="40" width="48" height="130"/>' +
      '<rect class="d layer" data-l="insulation" x="162" y="40" width="30" height="130"/><path class="fade" d="M162 60 l30 -20 M162 100 l30 -20 M162 140 l30 -20 M162 170 l30 -20"/>' +
      '<rect class="d layer" data-l="face" x="192" y="40" width="16" height="130"/>' +
      '<text x="14" y="30">Inside</text><text x="236" y="30">Outside</text><text x="14" y="188">Wall build-up, 1:10</text></svg>',
    planning: '<svg viewBox="0 0 320 200" role="img" aria-label="Plan on a structural grid with one clear route">' +
      '<rect class="d" x="40" y="40" width="240" height="120"/><path class="d" d="M120 40 V110 M120 110 H280 M200 110 V160 M40 100 H120"/>' +
      '<circle class="fade" cx="80" cy="70" r="3"/><circle class="fade" cx="160" cy="70" r="3"/><circle class="fade" cx="240" cy="70" r="3"/><circle class="fade" cx="80" cy="140" r="3"/><circle class="fade" cx="160" cy="140" r="3"/><circle class="fade" cx="240" cy="140" r="3"/>' +
      '<path class="fade ac" d="M16 150 H64 V100 H160 V76 H250" stroke-dasharray="5 4" style="stroke:var(--accent)"/>' +
      '<text x="14" y="168">Entry</text><text x="40" y="30">Structural grid, one route</text></svg>'
  };

  function lightInit() {
    var slider = JA.$("#sunAlt"), out = JA.$("#sunAltOut"); if (!slider) return;
    var ray = JA.$("#ray"), sun = JA.$("#sunLight"), shade = JA.$("#winShade"), txt = JA.$("#shadeText");
    function set() {
      var alt = +slider.value, a = alt * Math.PI / 180, tip = [150, 84], hitY = 84 + 50 * Math.tan(a);
      var L = 80, sx = tip[0] - L * Math.cos(a), sy = tip[1] - L * Math.sin(a);
      ray.setAttribute("x1", sx); ray.setAttribute("y1", sy); ray.setAttribute("x2", 200); ray.setAttribute("y2", Math.min(hitY, 168));
      sun.setAttribute("cx", sx); sun.setAttribute("cy", sy);
      var sh = JA.clamp(hitY - 100, 0, 50); shade.setAttribute("height", sh);
      txt.textContent = "Window shaded: " + Math.round(sh / 50 * 100) + "%"; out.textContent = alt + "°";
      slider.setAttribute("aria-valuetext", alt + " degrees, window " + Math.round(sh / 50 * 100) + " percent shaded");
    }
    slider.addEventListener("input", set); set();
  }

  function materialInit() {
    var btns = JA.$$("[data-layer-btn]"), layers = JA.$$(".layer");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var on = b.getAttribute("aria-pressed") !== "true";
        btns.forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", String(on));
        layers.forEach(function (l) {
          var hit = l.getAttribute("data-l") === b.getAttribute("data-layer-btn");
          l.style.fill = on && hit ? "var(--accent)" : ""; l.style.fillOpacity = on && hit ? "0.35" : "";
        });
      });
    });
  }

  function animate(fig) {
    if (!window.anime || JA.reduced) return;
    var draw = JA.$$(".d", fig), fade = JA.$$(".fade", fig);
    anime({ targets: draw, strokeDashoffset: [anime.setDashoffset, 0], duration: 1400, easing: "easeInOutSine", delay: function (el, i) { return i * 90; },
      complete: function () { draw.forEach(function (el) { el.removeAttribute("stroke-dasharray"); el.style.strokeDasharray = ""; el.style.strokeDashoffset = ""; }); } });
    anime({ targets: fade, opacity: [0, 1], duration: 700, delay: 900, easing: "linear" });
    var dot = JA.$("#sunDot", fig);
    if (dot) {
      var path = anime.path("#sunArc");
      anime({ targets: dot, translateX: path("x"), translateY: path("y"), duration: 9000, easing: "linear", loop: true, direction: "alternate" });
    }
  }

  function init() {
    var wrap = JA.$("#principles");
    wrap.innerHTML = JA.content.principles.map(function (p) {
      var extra = "";
      if (p.id === "light") extra = '<label class="ctl" for="sunAlt">Sun height <output id="sunAltOut" for="sunAlt">43°</output></label><input id="sunAlt" type="range" min="15" max="75" value="43">';
      if (p.id === "material") extra = '<div class="toggles" role="group" aria-label="Highlight a layer"><button type="button" data-layer-btn="core" aria-pressed="false">Core</button><button type="button" data-layer-btn="insulation" aria-pressed="false">Insulation</button><button type="button" data-layer-btn="face" aria-pressed="false">Face</button></div>';
      return '<article class="principle ' + p.id + '"><figure class="diagram" data-fig>' + DIAGRAMS[p.id] + "</figure><h3>" + p.t + "</h3><p>" + p.d + "</p>" + extra + "</article>";
    }).join("");
    var grid = JA.$("#materialGrid");
    grid.innerHTML = JA.content.materials.map(function (m) {
      return '<li class="swatch"><canvas width="480" height="300" data-sw="' + m.id + '" role="img" aria-label="' + m.t + ' sample"></canvas><div><b>' + m.t + "</b><span>" + m.d + "</span></div></li>";
    }).join("");
    JA.$$("canvas[data-sw]", grid).forEach(function (c) { JA.swatch(c, c.getAttribute("data-sw")); });
    lightInit(); materialInit();
    var sunDot = JA.$("#sunDot"); if (sunDot && (JA.reduced || !window.anime)) { sunDot.setAttribute("cx", 160); sunDot.setAttribute("cy", 60); }

    var figs = JA.$$("[data-fig]");
    if (JA.reduced || !window.anime) return;
    figs.forEach(function (f) { JA.$$(".d, .fade", f).forEach(function (e) { e.style.opacity = 0; }); });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return; io.unobserve(x.target);
        JA.$$(".d", x.target).forEach(function (e) { e.style.opacity = ""; }); animate(x.target);
      });
    }, { threshold: 0.35 });
    figs.forEach(function (f) { io.observe(f); });
    if (window.gsap && !JA.coarse) JA.$$(".swatch").forEach(function (s) {
      s.addEventListener("pointermove", function (e) {
        var b = s.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        gsap.to(s, { rotationY: x * 10, rotationX: -y * 10, transformPerspective: 800, duration: 0.4, overwrite: "auto" });
      });
      s.addEventListener("pointerleave", function () { gsap.to(s, { rotationY: 0, rotationX: 0, duration: 0.6, overwrite: "auto" }); });
    });
  }
  return { init: init };
})();
