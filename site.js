/* Site around the house: sky reflections, lights, ground, footings, pool, trees, floating wireframes, dust. */
window.JA = window.JA || {};
(function (JA) {
  JA.buildSite = function (THREE, renderer, scene, M, mobile) {
    var out = {};

    /* reflection environment so glass and metal have something to mirror */
    var envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec3 p; void main(){ float h = p.y * 0.5 + 0.5; vec3 top = vec3(0.10,0.16,0.42); vec3 hor = vec3(0.95,0.72,0.50); vec3 low = vec3(0.04,0.05,0.09); vec3 c = mix(hor, top, smoothstep(0.5,0.95,h)); c = mix(c, low, smoothstep(0.5,0.3,h)); gl_FragColor = vec4(c,1.0); }"
    })));
    var soft = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
    soft.position.set(-10, 25, 20); soft.lookAt(0, 0, 0); envScene.add(soft);
    var pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(envScene, 0.04).texture; pm.dispose();

    /* lights */
    scene.add(new THREE.HemisphereLight(0xb8c8ff, 0x1a1f33, 0.55));
    var sun = new THREE.DirectionalLight(0xffd8b0, 2.4);
    sun.position.set(-18, 24, 20);
    if (!mobile) {
      sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
      var sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 90;
      sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    }
    scene.add(sun);
    var rim = new THREE.DirectionalLight(0x6f8cff, 0.6); rim.position.set(15, 8, -20); scene.add(rim);

    /* ground: real shadows on desktop, a soft blob on phones */
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.4 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = 0.01; ground.receiveShadow = true; scene.add(ground);
    if (mobile) {
      var bc = document.createElement("canvas"); bc.width = bc.height = 128;
      var bx = bc.getContext("2d"), bg = bx.createRadialGradient(64, 64, 4, 64, 64, 62);
      bg.addColorStop(0, "rgba(0,0,0,.55)"); bg.addColorStop(1, "rgba(0,0,0,0)");
      bx.fillStyle = bg; bx.fillRect(0, 0, 128, 128);
      var blob = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false }));
      blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; scene.add(blob);
    }
    var grid = new THREE.GridHelper(140, 70, 0x4f6bff, 0x4f6bff);
    grid.material.transparent = true; grid.material.opacity = 0.16; scene.add(grid);
    scene.fog = new THREE.FogExp2(0x0a1a4d, 0.007);

    function solid(w, h, d, mat, x, y, z, parent) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || scene).add(m); return m;
    }

    /* plinth and (hidden until the explode) footings */
    solid(15, 0.6, 10, M.concreteDark, 0, 0.3, 0);
    var footing = new THREE.Group(); scene.add(footing);
    [-6, 0, 6].forEach(function (x) { [-3.5, 3.5].forEach(function (z) {
      solid(2.2, 0.8, 2.2, M.concreteDark, x, -0.4, z, footing);
      var pile = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3, 12), M.concreteDark);
      pile.position.set(x, -2.3, z); footing.add(pile);
    }); });
    [-3.5, 3.5].forEach(function (z) { solid(12, 0.5, 0.5, M.concreteDark, 0, -0.25, z, footing); });
    footing.scale.y = 0.001; footing.visible = false; out.footing = footing;

    /* landscape */
    solid(9, 0.05, 3.4, M.water, -1, 0.06, 9.6);
    solid(9.6, 0.1, 0.3, M.concrete, -1, 0.08, 7.8); solid(9.6, 0.1, 0.3, M.concrete, -1, 0.08, 11.4);
    for (var s = 0; s < 6; s++) solid(1.2, 0.08, 0.6, M.concrete, 3.5 + s * 0.2, 0.04, 6.6 + s * 1.2);
    [[-12, -2], [12, 3], [-11, 7], [13, -6], [-5, -10], [6, -11]].forEach(function (p, i) {
      var t = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 2.4, 8), M.trunk); t.position.set(p[0], 1.2, p[1]); t.castShadow = true; scene.add(t);
      var c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 + (i % 3) * 0.25, 0), M.leaf); c.position.set(p[0], 3.4, p[1]); c.castShadow = true; scene.add(c);
    });

    /* floating wireframes */
    var wireMat = new THREE.LineBasicMaterial({ color: 0x7c98ff, transparent: true, opacity: 0.55 });
    var floaters = new THREE.Group(), r = JA.rng(21); scene.add(floaters);
    function ring(rad) {
      var pts = []; for (var i = 0; i <= 64; i++) { var a = i / 64 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad)); }
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat);
    }
    for (var f = 0; f < (mobile ? 5 : 9); f++) {
      var a = f / 9 * Math.PI * 2 + r(), rad = 20 + r() * 8, o;
      if (f % 3 === 2) o = ring(1 + r() * 1.4);
      else { var sz = 0.8 + r() * 1.6; o = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(sz, sz * (0.6 + r()), sz)), wireMat); }
      o.position.set(Math.cos(a) * rad, 3 + r() * 14, Math.sin(a) * rad);
      o.userData = { spin: (r() - 0.5) * 0.4, bob: r() * 6, y0: o.position.y };
      floaters.add(o);
    }
    out.floaters = floaters;

    /* dust */
    var n = mobile ? 60 : 180, pos = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * 70; pos[i * 3 + 1] = r() * 30; pos[i * 3 + 2] = (r() - 0.5) * 70; }
    var pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xcfd9ff, size: 0.12, transparent: true, opacity: 0.5, depthWrite: false }));
    scene.add(dust); out.dust = dust;

    out.sun = sun; out.grid = grid;
    out.setStage = function (hex) {
      var c = new THREE.Color(hex); scene.fog.color.copy(c);
    };
    out.tick = function (t) {
      floaters.children.forEach(function (o) {
        o.rotation.y = t * o.userData.spin; o.rotation.x = t * o.userData.spin * 0.5;
        o.position.y = o.userData.y0 + Math.sin(t * 0.4 + o.userData.bob) * 0.6;
      });
      dust.rotation.y = t * 0.01;
    };
    return out;
  };
})(window.JA);
