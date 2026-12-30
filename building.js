/* Procedural house for the Three.js story: four levels on a plinth. Units are metres. */
window.JA = window.JA || {};
(function (JA) {
  var BASE = [0.9, 4.4, 7.9, 11.4], H = 3.2;
  JA.BASE = BASE;

  JA.materials = function (THREE) {
    var S = THREE.MeshStandardMaterial;
    function tex(c) {
      var t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
    }
    var M = {};
    M.concrete = new S({ color: 0xe9ebf0, map: tex(JA.tex.concrete()), roughness: 0.92 }); M.concrete.userData.tile = 4;
    M.concreteDark = new S({ color: 0xffffff, map: tex(JA.tex.concreteDark()), roughness: 0.95 }); M.concreteDark.userData.tile = 4;
    M.timber = new S({ color: 0xffffff, map: tex(JA.tex.timber()), roughness: 0.7 }); M.timber.userData.tile = 2.5;
    M.floor = new S({ color: 0xffffff, map: tex(JA.tex.floor()), roughness: 0.55 }); M.floor.userData.tile = 2.5;
    M.pv = new S({ color: 0xffffff, map: tex(JA.tex.solar()), roughness: 0.3, metalness: 0.6 }); M.pv.userData.tile = 1.2;
    M.glass = new S({ color: 0xa8c8ff, transparent: true, opacity: 0.22, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.5, depthWrite: false });
    M.frame = new S({ color: 0x11162b, roughness: 0.5, metalness: 0.6 });
    M.white = new S({ color: 0xf1f2f5, roughness: 0.85 });
    M.sofa = new S({ color: 0x2f46b8, roughness: 0.95 });
    M.fabric = new S({ color: 0xe9e6df, roughness: 0.95 });
    M.lamp = new S({ color: 0xffe2b0, emissive: 0xffc57a, emissiveIntensity: 1 });
    M.leaf = new S({ color: 0x2b5a4f, roughness: 1, flatShading: true });
    M.trunk = new S({ color: 0x2a1c10, roughness: 1 });
    M.water = new S({ color: 0x1b3fb8, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85, emissive: 0x0a1f78, emissiveIntensity: 0.4 });
    return M;
  };

  JA.buildFloors = function (THREE, M) {
    function uv(g, w, h, d, t) {
      var a = g.attributes.uv;
      for (var f = 0; f < 6; f++) {
        var su = f < 2 ? d : w, sv = f < 2 ? h : f < 4 ? d : h;
        for (var i = 0; i < 4; i++) { var k = f * 4 + i; a.setXY(k, a.getX(k) * su / t, a.getY(k) * sv / t); }
      }
    }
    function mk(parent, w, h, d, mat, x, y, z) {
      var g = new THREE.BoxGeometry(w, h, d);
      if (mat.map) uv(g, w, h, d, mat.userData.tile || 3);
      var m = new THREE.Mesh(g, mat), gl = mat === M.glass;
      m.position.set(x, y, z); m.castShadow = !gl; m.receiveShadow = !gl; parent.add(m); return m;
    }
    function inst(parent, w, h, d, mat, pts) {
      var im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), mat, pts.length), m4 = new THREE.Matrix4();
      pts.forEach(function (p, i) { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); });
      im.castShadow = mat !== M.frame; im.receiveShadow = true; im.frustumCulled = false; parent.add(im); return im;
    }
    function edge(mesh, mat) { mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), mat)); }
    function stair(parent, x0, z0) {
      var n = 13, rise = 3.5 / n, run = 2.8 / n, s = new THREE.Shape();
      s.moveTo(0, 0);
      for (var i = 0; i < n; i++) { s.lineTo(i * run, (i + 1) * rise); s.lineTo((i + 1) * run, (i + 1) * rise); }
      s.lineTo(2.8, 0); s.lineTo(0, 0);
      var m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false }), M.concrete);
      m.position.set(x0, 0, z0 - 0.55); m.castShadow = true; m.receiveShadow = true; parent.add(m);
    }
    function lamp(f, x, z) {
      var P = f.parts.interior;
      mk(P, 0.012, 1.0, 0.012, M.frame, x, H - 0.5, z);
      var s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), M.lamp); s.position.set(x, H - 1.1, z); P.add(s);
    }
    function sofa(parent, x, z, rot) {
      var s = new THREE.Group();
      mk(s, 3.2, 0.45, 1.05, M.sofa, 0, 0.225, 0); mk(s, 3.2, 0.55, 0.25, M.sofa, 0, 0.72, -0.4);
      mk(s, 0.25, 0.3, 1.05, M.sofa, -1.58, 0.6, 0); mk(s, 0.25, 0.3, 1.05, M.sofa, 1.58, 0.6, 0);
      s.position.set(x, 0.03, z); s.rotation.y = rot; parent.add(s);
    }
    function newFloor(k) {
      var g = new THREE.Group(); g.position.y = BASE[k];
      var f = { k: k, group: g, parts: {} };
      ["slab", "struct", "walls", "glass", "interior"].forEach(function (n) { f.parts[n] = new THREE.Group(); g.add(f.parts[n]); });
      f.slabMat = M.concrete.clone(); f.slabMat.emissive = new THREE.Color(0x2347ff); f.slabMat.emissiveIntensity = 0;
      f.edgeMat = new THREE.LineBasicMaterial({ color: 0x4f6bff, transparent: true, opacity: 0.2 });
      f.light = new THREE.PointLight(0xffc68a, 0, 14, 2); f.parts.interior.add(f.light);
      return f;
    }
    function shell(f, W, D, cx, cz, rearMat, leftMat) {
      var P = f.parts, fz = cz + D / 2, rz = cz - D / 2;
      edge(mk(P.slab, W + 0.4, 0.3, D + 0.4, f.slabMat, cx, -0.15, cz), f.edgeMat);
      edge(mk(P.walls, W, H, 0.35, rearMat, cx, H / 2, rz + 0.175), f.edgeMat);
      mk(P.walls, 0.3, H, D, M.concrete, cx + W / 2 - 0.15, H / 2, cz);
      mk(P.walls, 0.35, H, D, leftMat, cx - W / 2 + 0.175, H / 2, cz);
      mk(P.walls, 0.25, H, D * 0.55, M.white, cx + W / 2 - 3.4, H / 2, rz + D * 0.275);
      mk(P.glass, W - 0.8, H - 0.1, 0.05, M.glass, cx, H / 2, fz);
      mk(P.glass, W - 0.8, 0.1, 0.12, M.frame, cx, H - 0.05, fz);
      mk(P.glass, W - 0.8, 0.1, 0.12, M.frame, cx, 0.05, fz);
      var pts = []; for (var x = cx - W / 2 + 0.4; x <= cx + W / 2 - 0.35; x += 2) pts.push([x, H / 2, fz]);
      inst(P.glass, 0.06, H, 0.1, M.frame, pts);
      [-W / 2 + 0.6, -W / 6, W / 6].forEach(function (dx) { mk(P.struct, 0.3, H, 0.3, M.frame, cx + dx, H / 2, fz - 0.4); });
      mk(P.interior, W - 0.8, 0.03, D - 0.8, M.floor, cx, 0.015, cz);
      stair(P.interior, cx + W / 2 - 3.25, rz + 1.0);
      f.light.position.set(cx - 1, H - 0.8, cz);
    }
    var floors = [];

    /* Level 0: living room */
    var f0 = newFloor(0); shell(f0, 14, 9, 0, 0, M.concrete, M.timber);
    var I0 = f0.parts.interior;
    mk(I0, 4.6, 0.02, 3.2, M.fabric, -3.4, 0.04, 0.2); sofa(I0, -3.4, -1.0, 0);
    mk(I0, 1.4, 0.35, 0.7, M.timber, -3.4, 0.22, 0.6);
    mk(I0, 2.4, 0.05, 1.0, M.timber, 0.6, 0.76, 1.6);
    [[-0.4, 1.6], [1.6, 1.6], [-0.4, 0.4], [1.6, 0.4]].forEach(function (p) { mk(I0, 0.45, 0.45, 0.45, M.fabric, p[0], 0.25, p[1]); });
    lamp(f0, -3.4, 0.5); lamp(f0, 0.6, 1.6);
    floors.push(f0);

    /* Level 1: bedroom, cantilevered forward with timber fins */
    var f1 = newFloor(1); shell(f1, 12.4, 8.4, 0, 1.0, M.timber, M.timber);
    var fins = []; for (var x = -5.6; x <= 5.7; x += 0.6) fins.push([x, H / 2, 1.0 + 4.2 + 0.35]);
    inst(f1.parts.glass, 0.07, H, 0.4, M.timber, fins);
    var I1 = f1.parts.interior;
    mk(I1, 2.0, 0.35, 2.2, M.timber, -3.2, 0.2, -0.2); mk(I1, 1.9, 0.22, 2.1, M.white, -3.2, 0.5, -0.2);
    mk(I1, 2.1, 1.0, 0.12, M.timber, -3.2, 0.85, -1.35);
    mk(I1, 0.7, 0.2, 0.4, M.fabric, -3.6, 0.72, -1.0); mk(I1, 0.7, 0.2, 0.4, M.fabric, -2.8, 0.72, -1.0);
    mk(I1, 2.6, 2.3, 0.6, M.timber, -0.8, 1.15, -2.9);
    mk(I1, 0.15, H, 4.2, M.white, 0.9, H / 2, -0.9);
    mk(I1, 3.2, 0.02, 2.4, M.fabric, -3.2, 0.04, 0.4);
    lamp(f1, -3.2, 0.8);
    floors.push(f1);

    /* Level 2: study, smaller and set back */
    var f2 = newFloor(2); shell(f2, 9.2, 7, -1, 0.5, M.concrete, M.concreteDark);
    mk(f2.parts.glass, 0.05, H - 0.1, 6.2, M.glass, -5.6, H / 2, 0.5);
    var I2 = f2.parts.interior;
    mk(I2, 2.0, 0.05, 0.8, M.timber, -3.2, 0.76, 1.6);
    [[-4.1, 1.3], [-2.3, 1.3], [-4.1, 1.9], [-2.3, 1.9]].forEach(function (p) { mk(I2, 0.05, 0.74, 0.05, M.frame, p[0], 0.38, p[1]); });
    mk(I2, 0.5, 0.05, 0.5, M.sofa, -3.2, 0.45, 2.4); mk(I2, 0.5, 0.5, 0.06, M.sofa, -3.2, 0.72, 2.64);
    mk(I2, 3.2, 2.3, 0.35, M.timber, -2.4, 1.15, -2.7); mk(I2, 2.9, 1.9, 0.1, M.frame, -2.4, 1.15, -2.5);
    mk(I2, 0.6, 0.5, 0.6, M.concreteDark, -0.2, 0.25, 3.0);
    var pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), M.leaf); pl.position.set(-0.2, 0.9, 3.0); I2.add(pl);
    lamp(f2, -3.2, 1.6);
    floors.push(f2);

    /* Roof: slab, pergola, deck and solar panels */
    var f3 = newFloor(3), P3 = f3.parts;
    edge(mk(P3.slab, 11.4, 0.35, 8.8, f3.slabMat, -0.6, -0.175, 0.7), f3.edgeMat);
    mk(P3.interior, 4.6, 0.05, 3.4, M.timber, -2.6, 0.03, 2.6);
    [[-4.8, 1.2], [-0.4, 1.2], [-4.8, 4.0], [-0.4, 4.0]].forEach(function (p) { mk(P3.struct, 0.15, 2.6, 0.15, M.timber, p[0], 1.3, p[1]); });
    for (var b = 0; b < 6; b++) mk(P3.struct, 0.12, 0.18, 3.4, M.timber, -4.8 + b * 0.9, 2.65, 2.6);
    for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) {
      var pv = mk(P3.interior, 2.2, 0.06, 1.2, M.pv, 1.6 + c * 2.35, 0.6, -2.0 + r * 1.6); pv.rotation.x = -0.28;
    }
    [[-4.6, 4.6], [-0.6, 4.6]].forEach(function (p) { mk(P3.interior, 1.2, 0.5, 0.5, M.concreteDark, p[0], 0.25, p[1]); });
    floors.push(f3);
    return floors;
  };
})(window.JA);
