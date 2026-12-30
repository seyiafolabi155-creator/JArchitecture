/* Procedural canvases: material textures, swatches and concept visuals. No photographs are used. */
window.JA = window.JA || {};
(function (JA) {
  function cv(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  function concrete(size, base) {
    var c = cv(size, size), x = c.getContext("2d"), r = JA.rng(7);
    x.fillStyle = base || "#c9ccd2"; x.fillRect(0, 0, size, size);
    var img = x.getImageData(0, 0, size, size), d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      var n = (r() - 0.5) * 22;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    x.putImageData(img, 0, 0);
    x.strokeStyle = "rgba(60,66,80,.28)"; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, 1); x.lineTo(size, 1); x.moveTo(1, 0); x.lineTo(1, size); x.stroke();
    x.fillStyle = "rgba(60,66,80,.35)";
    [0.25, 0.75].forEach(function (a) { [0.25, 0.75].forEach(function (b) {
      x.beginPath(); x.arc(a * size, b * size, size * 0.011, 0, 6.3); x.fill(); }); });
    return c;
  }

  function timber(size, base, dark) {
    var c = cv(size, size), x = c.getContext("2d"), r = JA.rng(11), pw = size / 8;
    for (var i = 0; i < 8; i++) {
      var t = (r() - 0.5) * 26;
      x.fillStyle = "rgb(" + (base[0] + t) + "," + (base[1] + t * 0.8) + "," + (base[2] + t * 0.6) + ")";
      x.fillRect(i * pw, 0, pw, size);
      for (var k = 0; k < 14; k++) {
        x.strokeStyle = "rgba(" + (dark ? "20,10,0" : "255,235,210") + "," + (0.08 + r() * 0.12) + ")";
        x.lineWidth = 1; var gx = i * pw + r() * pw;
        x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx + (r() - 0.5) * 6, size); x.stroke();
      }
      x.fillStyle = "rgba(20,10,0,.45)"; x.fillRect(i * pw, 0, 1.5, size);
    }
    return c;
  }

  function solar(size) {
    var c = cv(size, size), x = c.getContext("2d");
    x.fillStyle = "#14246b"; x.fillRect(0, 0, size, size);
    x.strokeStyle = "rgba(190,205,255,.5)"; x.lineWidth = 2;
    for (var i = 0; i <= 6; i++) {
      x.beginPath(); x.moveTo(i * size / 6, 0); x.lineTo(i * size / 6, size); x.stroke();
      x.beginPath(); x.moveTo(0, i * size / 6); x.lineTo(size, i * size / 6); x.stroke();
    }
    return c;
  }

  JA.tex = {
    concrete: function () { return concrete(512); },
    concreteDark: function () { return concrete(512, "#7d838f"); },
    timber: function () { return timber(512, [140, 94, 58], true); },
    floor: function () { return timber(512, [190, 150, 104], true); },
    solar: function () { return solar(256); }
  };

  /* Swatch for the material cards: kind = concrete | timber | glass */
  JA.swatch = function (canvas, kind) {
    var w = canvas.width = 480, h = canvas.height = 300, x = canvas.getContext("2d");
    var src = kind === "concrete" ? concrete(300) : kind === "timber" ? timber(300, [140, 94, 58], true) : null;
    if (src) { x.drawImage(src, 0, 0, w, h); return; }
    var g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#5f86ff"); g.addColorStop(0.5, "#b9ccff"); g.addColorStop(1, "#1d3bd6");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(255,255,255,.28)";
    x.beginPath(); x.moveTo(60, 0); x.lineTo(150, 0); x.lineTo(40, h); x.lineTo(-50, h); x.fill();
    x.beginPath(); x.moveTo(230, 0); x.lineTo(270, 0); x.lineTo(160, h); x.lineTo(120, h); x.fill();
  };

  /* ---------- concept visuals (dusk renders drawn in 2D) ---------- */
  var GLOW = "#ffd79a";
  function R(x, a, y, w, h, fill, mode) {
    if (mode === "line") { x.strokeStyle = "#e8eeff"; x.lineWidth = 2; x.strokeRect(a, y, w, h); }
    else { x.fillStyle = fill; x.fillRect(a, y, w, h); }
  }
  function win(x, a, y, w, h, lit, mode) {
    if (mode === "line") { x.strokeStyle = "rgba(232,238,255,.7)"; x.lineWidth = 1.5; x.strokeRect(a, y, w, h); x.beginPath(); x.moveTo(a, y); x.lineTo(a + w, y + h); x.stroke(); return; }
    x.fillStyle = lit ? GLOW : "#1a2a66"; x.globalAlpha = lit ? 0.92 : 0.8; x.fillRect(a, y, w, h); x.globalAlpha = 1;
  }
  function base(x, w, h, mode, gy) {
    if (mode === "line") {
      x.fillStyle = "#0a1a5c"; x.fillRect(0, 0, w, h);
      x.strokeStyle = "rgba(160,185,255,.16)"; x.lineWidth = 1;
      for (var i = 0; i < w; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
      for (var j = 0; j < h; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
      x.strokeStyle = "#e8eeff"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy); x.lineTo(w, gy); x.stroke();
      return;
    }
    var g = x.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, "#060c26"); g.addColorStop(0.55, "#1a2d80"); g.addColorStop(0.88, "#5d78d6"); g.addColorStop(1, "#f0c08e");
    x.fillStyle = g; x.fillRect(0, 0, w, gy);
    var r = JA.rng(3); x.fillStyle = "rgba(255,255,255,.7)";
    for (var s = 0; s < 40; s++) x.fillRect(r() * w, r() * gy * 0.5, 1.6, 1.6);
    x.fillStyle = "#0b0f1c"; x.fillRect(0, gy, w, h - gy);
  }
  function reflect(x, c, w, h, gy) {
    x.save(); x.globalAlpha = 0.2; x.translate(0, 2 * gy); x.scale(1, -1);
    x.drawImage(c, 0, gy - 260, w, 260, 0, gy - 260, w, 260); x.restore();
    var g = x.createLinearGradient(0, gy, 0, h); g.addColorStop(0, "rgba(11,15,28,.1)"); g.addColorStop(0.5, "rgba(11,15,28,.9)");
    x.fillStyle = g; x.fillRect(0, gy, w, h - gy);
  }
  function slats(x, a, y, w, h, step, mode) {
    x.strokeStyle = mode === "line" ? "rgba(232,238,255,.6)" : "rgba(40,22,8,.55)"; x.lineWidth = 2;
    for (var i = a; i <= a + w; i += step) { x.beginPath(); x.moveTo(i, y); x.lineTo(i, y + h); x.stroke(); }
  }
  var DRAW = {
    courtyard: function (x, w, h, gy, m) {
      R(x, 110, gy - 170, 420, 170, "#8a5a36", m); slats(x, 120, gy - 160, 400, 150, 18, m);
      R(x, 700, gy - 230, 400, 230, "#cfd3dc", m); R(x, 690, gy - 244, 420, 14, "#e8ebf2", m);
      for (var i = 0; i < 3; i++) win(x, 720 + i * 120, gy - 190, 100, 130, i !== 1, m);
      win(x, 130, gy - 80, 380, 60, true, m);
      if (m !== "line") { x.fillStyle = "#1d4a42"; [[615, gy - 100, 52], [585, gy - 70, 38], [650, gy - 66, 40]].forEach(function (c) { x.beginPath(); x.arc(c[0], c[1], c[2], 0, 6.3); x.fill(); }); x.fillStyle = "#2a1c10"; x.fillRect(612, gy - 60, 6, 60); }
    },
    arcade: function (x, w, h, gy, m) {
      R(x, 260, gy - 460, 680, 400, "#cfd3dc", m); R(x, 250, gy - 474, 700, 14, "#e8ebf2", m);
      var r = JA.rng(5);
      for (var row = 0; row < 5; row++) for (var c = 0; c < 8; c++) win(x, 285 + c * 82, gy - 440 + row * 78, 64, 56, r() > 0.45, m);
      R(x, 260, gy - 60, 680, 60, "#0d1330", m);
      for (var k = 0; k <= 8; k++) R(x, 262 + k * 83, gy - 62, 10, 62, "#cfd3dc", m);
      R(x, 960, gy - 200, 170, 200, "#8a5a36", m); win(x, 980, gy - 150, 130, 90, true, m);
    },
    pavilion: function (x, w, h, gy, m) {
      for (var i = 0; i < 6; i++) R(x, 250 + i * 140, gy - 150, 10, 150, "#cfd3dc", m);
      R(x, 230, gy - 160, 740, 14, "#8a5a36", m);
      x.fillStyle = m === "line" ? "transparent" : "#e8ebf2"; x.strokeStyle = "#e8eeff"; x.lineWidth = 2;
      x.beginPath(); x.moveTo(150, gy - 250); x.lineTo(600, gy - 190); x.lineTo(1050, gy - 250); x.lineTo(1050, gy - 232); x.lineTo(600, gy - 172); x.lineTo(150, gy - 232); x.closePath();
      if (m === "line") x.stroke(); else x.fill();
      win(x, 280, gy - 140, 640, 130, true, m);
    },
    warehouse: function (x, w, h, gy, m) {
      R(x, 140, gy - 150, 920, 150, "#9b6a45", m);
      for (var i = 0; i < 5; i++) {
        var a = 140 + i * 184; x.beginPath(); x.moveTo(a, gy - 150); x.lineTo(a, gy - 230); x.lineTo(a + 184, gy - 150); x.closePath();
        if (m === "line") { x.strokeStyle = "#e8eeff"; x.stroke(); } else { x.fillStyle = "#cfd3dc"; x.fill(); }
        win(x, a + 14, gy - 214, 6, 64, true, m);
      }
      win(x, 420, gy - 120, 360, 110, true, m); R(x, 1000, gy - 330, 36, 330, "#7d838f", m);
    },
    terraces: function (x, w, h, gy, m) {
      for (var i = 0; i < 5; i++) {
        var hh = 90 + i * 70, a = 140 + i * 190;
        R(x, a, gy - hh, 180, hh, i % 2 ? "#8a5a36" : "#cfd3dc", m);
        win(x, a + 20, gy - hh + 20, 140, 50, i !== 2, m);
        R(x, a, gy - hh - 10, 180, 10, "#e8ebf2", m);
        if (m !== "line") { x.fillStyle = "#1d4a42"; for (var k = 0; k < 4; k++) { x.beginPath(); x.arc(a + 30 + k * 40, gy - hh - 16, 11, 0, 6.3); x.fill(); } }
      }
    }
  };
  JA.visual = function (canvas, kind, mode, label) {
    var w = canvas.width = 1200, h = canvas.height = 750, x = canvas.getContext("2d"), gy = Math.round(h * 0.74);
    base(x, w, h, mode, gy);
    (DRAW[kind] || DRAW.courtyard)(x, w, h, gy, mode);
    if (mode !== "line") reflect(x, canvas, w, h, gy);
    if (label) {
      x.font = "500 18px 'IBM Plex Mono', monospace"; x.fillStyle = "rgba(233,238,255,.85)";
      x.fillText(label.toUpperCase(), 28, h - 28);
    }
  };
})(window.JA);
