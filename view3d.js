/* Autowerk Tycoon – 3D-Ansicht für Autos und Motoren (three.js r170, lokal in vendor/) */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { mergeVertices } from 'three/addons/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

const PX = 90;                       // Zeichen-Pixel je Meter (wie in art.js)
const V = {renderer:null, scene:null, camera:null, controls:null, root:null, el:null, ro:null, kind:'', key:'', spin:true, raf:0, shake:0};

/* ---------- Grundaufbau ---------- */
function init() {
  if (V.renderer) return true;
  try {
    const r = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'high-performance'});
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
    r.outputColorSpace = THREE.SRGBColorSpace;
    V.renderer = r;
  } catch (e) { return false; }
  const s = new THREE.Scene(); V.scene = s;
  const pm = new THREE.PMREMGenerator(V.renderer);
  const studio = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({color:0x46536e, side:THREE.BackSide})); studio.add(dome);
  const floorE = new THREE.Mesh(new THREE.CircleGeometry(20, 32), new THREE.MeshBasicMaterial({color:0x202838})); floorE.rotation.x = -Math.PI / 2; floorE.position.y = -1; studio.add(floorE);
  const soft = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:new THREE.Color(i, i, i * 1.02), side:THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  soft(14, 6, 0, 12, 0, 5);          // große Deckenleuchte
  soft(4, 9, 12, 4, 6, 3); soft(4, 9, -12, 4, -6, 2.4); soft(14, 1.6, 0, 3, -14, 2.2); soft(14, 1.6, 4, 2, 14, 2);
  s.environment = pm.fromScene(studio, 0.02).texture; s.environmentIntensity = 1.0;
  s.add(new THREE.HemisphereLight(0xcfe0ff, 0x223044, 0.3));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 7, 5); s.add(key);
  const rim = new THREE.DirectionalLight(0x9cc4ff, 0.5); rim.position.set(-6, 3, -4); s.add(rim);
  V.camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 100);
  V.controls = new OrbitControls(V.camera, V.renderer.domElement);
  V.controls.enableDamping = true; V.controls.enablePan = false; V.controls.minDistance = 2.5; V.controls.maxDistance = 16;
  V.controls.maxPolarAngle = Math.PI * 0.49; V.controls.autoRotateSpeed = 0.9;
  V.controls.addEventListener('start', () => { V.controls.autoRotate = false; });
  V.root = new THREE.Group(); s.add(V.root);
  const tick = () => {
    V.raf = requestAnimationFrame(tick);
    if (!V.el || !document.body.contains(V.el)) return;
    V.controls.update();
    if (V.fan && V.engine) V.fan.rotation.x += 0.05 + (V.shake || 0) / 4000;
    if (V.shake && V.engine) { const t = performance.now() / 1000; V.engine.position.y = Math.sin(t * V.shake * 0.9) * 0.0035 * Math.min(1, V.shake / 60); V.engine.rotation.z = Math.sin(t * V.shake * 0.7) * 0.002; }
    V.renderer.render(V.scene, V.camera);
  };
  tick();
  return true;
}
function attach(el) {
  if (V.el === el) return;
  V.el = el; el.appendChild(V.renderer.domElement);
  if (V.ro) V.ro.disconnect();
  V.ro = new ResizeObserver(resize); V.ro.observe(el); resize();
}
function resize() {
  if (!V.el) return;
  const w = Math.max(50, V.el.clientWidth), h = Math.max(50, V.el.clientHeight);
  V.renderer.setSize(w, h, false); V.renderer.domElement.style.width = w + 'px'; V.renderer.domElement.style.height = h + 'px';
  V.camera.aspect = w / h; V.camera.updateProjectionMatrix();
}
function clearRoot() {
  V.root.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  V.root.clear(); V.engine = null; V.fan = null;
}

/* ---------- Materialien ---------- */
const M = {};
function mats(col, finish) {
  const c = new THREE.Color().setHSL(col.h / 360, col.s / 100, col.l / 100, THREE.SRGBColorSpace);
  const f = finish || 0;           // 0 Uni, 1 Metallic, 2 Perleffekt, 3 Matt
  M.paint = new THREE.MeshPhysicalMaterial({color:c, metalness:[0.05, 0.4, 0.3, 0.05][f], roughness:[0.38, 0.33, 0.25, 0.8][f], clearcoat:f === 3 ? 0 : 1, clearcoatRoughness:0.06,
    sheen:f === 2 ? 1 : 0, sheenColor:new THREE.Color().setHSL(((col.h + 40) % 360) / 360, 0.6, 0.7), iridescence:f === 2 ? 0.4 : 0});
  M.paintDark = M.paint.clone(); M.paintDark.color = c.clone().multiplyScalar(0.55);
  M.glass = new THREE.MeshPhysicalMaterial({color:0x0e1622, metalness:0.2, roughness:0.05, transparent:true, opacity:0.82, clearcoat:1});
  M.chrome = new THREE.MeshStandardMaterial({color:0xffffff, metalness:1, roughness:0.1, envMapIntensity:2.2});
  M.black = new THREE.MeshStandardMaterial({color:0x17191d, metalness:0.2, roughness:0.6});
  M.rubber = new THREE.MeshStandardMaterial({color:0x111214, metalness:0, roughness:0.92});
  M.rim = new THREE.MeshStandardMaterial({color:0xd6dbe3, metalness:0.95, roughness:0.25, envMapIntensity:2});
  M.rimDark = new THREE.MeshStandardMaterial({color:0x3a3f47, metalness:0.8, roughness:0.35});
  M.head = new THREE.MeshStandardMaterial({color:0xfff6dc, emissive:0xfff1c8, emissiveIntensity:1.2, roughness:0.2});
  M.led = new THREE.MeshStandardMaterial({color:0xe9f5ff, emissive:0xdff1ff, emissiveIntensity:2.2});
  M.tail = new THREE.MeshStandardMaterial({color:0xb01818, emissive:0xff1a1a, emissiveIntensity:0.9, roughness:0.3});
  M.amber = new THREE.MeshStandardMaterial({color:0xf0a020, emissive:0xb06a00, emissiveIntensity:0.5});
  M.white = new THREE.MeshStandardMaterial({color:0xf2f1ea, roughness:0.6});
  M.stand = new THREE.MeshStandardMaterial({color:0xf08a1c, roughness:0.5, metalness:0.1});
  M.canvas = new THREE.MeshStandardMaterial({color:0x6f6a4b, roughness:0.95});
  M.vinyl = new THREE.MeshStandardMaterial({color:0x222226, roughness:0.7});
  M.tone2 = new THREE.MeshPhysicalMaterial({color:new THREE.Color().setHSL(((col.h + 20) % 360) / 360, Math.min(0.3, col.s / 100), 0.88), clearcoat:1, roughness:0.3});
  M.seat = new THREE.MeshStandardMaterial({color:0x4a3a2c, roughness:0.7});
}

/* ---------- Hilfen ---------- */
function roundPts(pts, rad, seg = 6) {          // wie roundPath in art.js, liefert Punkte
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const r = p1[2] != null ? p1[2] : rad;
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...v1) || 1, l2 = Math.hypot(...v2) || 1;
    const k1 = Math.min(r, l1 / 2) / l1, k2 = Math.min(r, l2 / 2) / l2;
    const a = [p1[0] + v1[0] * k1, p1[1] + v1[1] * k1], b = [p1[0] + v2[0] * k2, p1[1] + v2[1] * k2];
    for (let s = 0; s <= seg; s++) { const t = s / seg, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * p1[0] + t * t * b[0], u * u * a[1] + 2 * u * t * p1[1] + t * t * b[1]]); }
  }
  return out;
}
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
function add(o, x, y, z) { o.position.set(x, y, z); V.root.add(o); return o; }

/* ---------- Auto ---------- */
function buildCar(C, o) {
  const K = carGeom(C), {b, g, E, f, x0, x1, len, R, G, yb, roof, bR, bF, beltAt, nose, tail, xws, xrf, xtb, xrr, rad, arc, wr, wf} = K;
  const X = x => (x - 300) / PX, Y = y => (G - y) / PX;
  mats(o.raw ? {h:215, s:6, l:74} : C.color, C.finish);
  const width = Math.min(2.1, Math.max(1.35, 1.38 + (g.y - 1950) * 0.0045 + (b.cl > .5 ? .18 : 0) + (b.sp ? .1 : 0) + (b.id === 'pickup' || b.id === 'transporter' ? .12 : 0) + (b.id === 'klein' ? -.12 : 0)));
  const hw = width / 2;
  const open = !!b.open;
  /* Umriss wie in der Zeichnung */
  const pts = [[x0 + 10, yb], [x0, tail + 8]];
  if (f.fin) pts.push([x0 + 2, tail - f.fin, 3], [x0 + len * .2, Math.min(tail, beltAt(x0 + len * .2)) - 1, 30]);
  else pts.push([x0 + 3, tail, 6]);
  if (b.bed) pts.push([xtb - 4, bR], [xtb, bR - 2, 2], [xrr, roof], [xrf, roof], [xws, bF]);
  else if (open) pts.push([xws - 30, bF + 2], [xws, bF]);
  else {
    pts.push([xtb, Math.min(beltAt(xtb), tail) - 2]);
    const rl = Math.max(0, xrf - xrr), ra = rl > 40 ? Math.min(arc, rl * 0.07) : 0, rc = arc >= 3 ? Math.max(rad * 1.4, 70) : rad * 1.6;
    if (ra > 1) pts.push([xrr, roof, rc], [(xrr + xrf) / 2, roof - ra, 9999], [xrf, roof, rc]); else pts.push([xrr, roof, rc], [xrf, roof, rc]);
    pts.push([xws, bF]);
  }
  pts.push([x1 - 2, nose, 8], [x1, nose + 10], [x1 - 6, yb, 6]);
  const top = roundPts(pts, rad).slice(0, -7);          // ohne Rundung der Schlusskante
  /* Form mit Radausschnitten */
  const sh = new THREE.Shape();
  sh.moveTo(X(top[0][0]), Y(top[0][1]));
  for (let i = 1; i < top.length; i++) sh.lineTo(X(top[i][0]), Y(top[i][1]));
  const yB = Y(yb), cy = R / PX, ar = (R + 7) / PX;
  const dyc = yB - cy, dx = Math.sqrt(Math.max(0.0001, ar * ar - dyc * dyc)), a0 = Math.asin(Math.min(1, dyc / ar));
  sh.lineTo(X(x1 - 6), yB);
  for (const wx of [wf, wr]) { const cx = X(wx); sh.lineTo(cx + dx, yB); sh.absarc(cx, cy, ar, a0, Math.PI - a0, false); sh.lineTo(cx - dx, yB); }
  sh.lineTo(X(top[0][0]), Y(top[0][1]));
  const bev = 0.11;
  let geo = new THREE.ExtrudeGeometry(sh, {depth:width - bev * 2, bevelEnabled:true, bevelThickness:bev, bevelSize:bev * .55, bevelSegments:6, curveSegments:20});
  geo.translate(0, 0, -(width - bev * 2) / 2);
  geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
  geo = mergeVertices(geo, 1e-4);
  /* Wölbung: oberhalb der Gürtellinie nach innen (Tumblehome), Front und Heck in der Draufsicht gerundet */
  const P = geo.attributes.position, roofY = Y(roof), xa = X(x0), xb = X(x1);
  const beltY3 = x => Y(beltAt(x * PX + 300));
  const deform = (x, y) => {
    let k = 1; const by = beltY3(x);
    if (!open && y > by) { const t = Math.min(1, (y - by) / Math.max(.2, roofY - by)); k *= 1 - 0.2 * t * t - 0.04 * t; }
    if (y <= by) { const mid = (by + yB) / 2, hh = Math.max(.1, (by - yB) / 2), t = (y - mid) / hh; k *= 1 - 0.05 * t * t + 0.01; }
    const fF = Math.max(0, (x - (xb - 0.7)) / 0.7), fR = Math.max(0, ((xa + 0.6) - x) / 0.6);
    return k * (1 - 0.17 * Math.pow(fF, 2.2) - 0.12 * Math.pow(fR, 2.2));
  };
  for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) * deform(P.getX(i), P.getY(i)));
  geo.computeVertexNormals();
  const bodyMesh = new THREE.Mesh(geo, M.paint); V.root.add(bodyMesh);
  const taperAt = (y, x) => deform(x, y);
  const SZ = (x, y, s, out = 0.006) => s * (hw * deform(x, y) + out);
  /* Zweifarbig / Vinyl / Plane: Dachhaut */
  if (!open && (f.tone2 || f.vinyl || f.canvas)) {
    const cap = bodyMesh.clone(); cap.material = f.vinyl ? M.vinyl : f.canvas ? M.canvas : M.tone2;
    cap.scale.set(1.002, 1, 1.004); V.root.add(cap);
    const cut = Math.max(beltAt(xtb), beltAt(xws)); const yc = Y(Math.min(bF, bR)) + (f.vinyl ? (roofY - Y(Math.min(bF, bR))) * .7 : 0.01);
    cap.material = cap.material.clone(); cap.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -yc)];
    V.renderer.localClippingEnabled = true;
  }
  /* Fenster */
  if (!open) {
    const rT = roof + 7 + (Math.max(0, xrf - xrr) < 70 ? 9 : 0);
    const back = b.bed ? xtb + 4 : xtb + 6;
    const lx = (xa_, ya, xb_, yb_, yy) => xa_ + (xb_ - xa_) * (yy - ya) / (yb_ - ya);
    const rearTop = lx(back, beltAt(back), xrr, roof, rT) + 4, frontTop = lx(xws - 6, bF, xrf, roof, rT) - 3;
    const big = ['kombi', 'van', 'suv', 'cross', 'gelaende', 'ksuv', 'ssuv'].includes(b.id);
    let n = f.win || (f.six ? 3 : big ? 3 : (['coupe', 'sport', 'roadster', 'pickup', 'csuv'].includes(b.id) || seatsOf(C) <= 2) ? 1 : 2);
    const gs = new THREE.Shape(), bl = back + 4, br = xws - 8;
    const poly = [[bl, beltAt(bl) - 3], [rearTop, rT], [frontTop, rT], [br, beltAt(br) - 3]];
    const gp = roundPts(poly, 6, 4);
    gs.moveTo(X(gp[0][0]), Y(gp[0][1])); gp.slice(1).forEach(p => gs.lineTo(X(p[0]), Y(p[1])));
    for (const side of [1, -1]) {
      let gg = new THREE.ShapeGeometry(gs, 6); const A = gg.attributes.position;
      for (let i = 0; i < A.count; i++) A.setZ(i, SZ(A.getX(i), A.getY(i), side, 0.01));
      gg.computeVertexNormals(); const m = new THREE.Mesh(gg, M.glass); V.root.add(m);
      for (let k = 1; k < n; k++) {             // Säulen
        const px = rearTop + (frontTop - rearTop) * k / n, h = Y(beltAt(px)) - Y(rT);
        const pil = box(0.07, Math.abs(h) + 0.02, 0.02, M.paint);
        add(pil, X(px), (Y(beltAt(px)) + Y(rT)) / 2, SZ(X(px), (Y(beltAt(px)) + Y(rT)) / 2, side, 0.014));
      }
    }
    /* Front- und Heckscheibe als Glas über der Schräge */
    const slant = (xA, yA, xB2, yB2, out) => {
      const segs = 8, pos = [], idx = [];
      for (let s = 0; s <= segs; s++) {
        const t = s / segs, xx = X(xA + (xB2 - xA) * t), yy = Y(yA + (yB2 - yA) * t), k = taperAt(yy, xx) * hw * 0.86;
        pos.push(xx + out, yy + 0.004, -k, xx + out, yy + 0.004, k);
        if (s) { const q = s * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); }
      }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals();
      const m = new THREE.Mesh(bg, M.glass); m.material.side = THREE.DoubleSide; V.root.add(m);
    };
    slant(xws - 3, bF - 2, xrf + 6, roof + 6, 0.012);
    if (!b.bed) slant(xtb + 3, Math.min(beltAt(xtb), tail) - 4, xrr - 6, roof + 6, -0.012); else slant(xtb + 2, bR - 2, xrr, roof + 6, -0.012);
  } else {
    /* offen: Windschutzscheibe, Sitze, Lenkrad, ggf. Verdeckpaket */
    const ws = box(0.03, 0.42, width * .86, M.glass); ws.rotation.z = 0.55; add(ws, X(xws - 14), Y(bF) + 0.17, 0);
    const fr = box(0.035, 0.46, 0.035, chromeOr(C, E)); fr.rotation.z = 0.55; add(fr.clone(), X(xws - 14), Y(bF) + 0.18, hw * .86); add(fr, X(xws - 14), Y(bF) + 0.18, -hw * .86);
    for (const z of [-0.36, 0.36]) {
      const s1 = box(0.1, 0.55, 0.45, M.seat); s1.rotation.z = 0.25; add(s1, X((xrr + xws) / 2 - 8), Y(bF) + 0.05, z * width / 1.7);
      if (seatsOf(C) > 2) { const s2 = s1.clone(); add(s2, X((xrr + xws) / 2 - 58), Y(bR) + 0.02, z * width / 1.7); }
    }
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.02, 8, 24), M.black); sw.rotation.y = Math.PI / 2; sw.rotation.z = 0.5; add(sw, X(xws - 30), Y(bF) + 0.12, 0.33 * width / 1.7);
    if (f.top) { const tb = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, width * .7, 6, 12), M.vinyl); tb.rotation.x = Math.PI / 2; add(tb, X(xtb + len * .1), Y(bR) + 0.08, 0); }
  }
  /* Radlauf-Kanten */
  for (const wx of [wf, wr]) for (const s of [1, -1]) {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(ar + 0.005, f.clad || f.flare ? 0.035 : 0.014, 8, 32, Math.PI - 2 * a0 + 0.02), f.clad ? M.black : M.paint);
    lip.rotation.z = a0 - 0.01; lip.position.set(X(wx), cy, SZ(X(wx), cy + ar * .7, s, f.flare ? 0.02 : -0.01)); V.root.add(lip);
  }
  /* Ladefläche */
  if (b.bed) { const bed = box(X(xtb - 10) - X(x0 + 10), 0.06, width * .82, M.black); add(bed, (X(xtb - 10) + X(x0 + 10)) / 2, Y(bR) - 0.04, 0); }
  /* Stoßstangen */
  const bm = E.bump === 'chrome' ? chromeOr(C, E) : E.bump === 'black' ? M.black : null;
  if (bm) {
    const bh = E.bump === 'black' ? 0.13 : 0.09;
    add(box(0.12, bh, width * 1.0, bm), X(x1) + 0.02, Y(yb - 12), 0);
    add(box(0.12, bh, width * 1.0, bm), X(x0) - 0.02, Y(yb - 12), 0);
  } else {
    add(box(0.06, 0.05, width * .8, M.black), X(x1) - 0.02, Y(yb) + 0.03, 0);
    add(box(0.06, 0.05, width * .8, M.black), X(x0) + 0.02, Y(yb) + 0.03, 0);
  }
  /* Kühlergrill */
  const gm = ['p50', 'f60', 'b70'].includes(g.era) ? chromeOr(C, E) : M.black;
  const gH = Math.max(0.06, Math.min(0.28, (Y(nose) - Y(yb - 14)) * .55));
  add(box(0.03, gH, width * (g.era === 'e20' ? .3 : .5), gm), X(x1) + 0.005, Y(nose + 18), 0);
  /* Scheinwerfer */
  const lt = f.popup ? 'popup' : E.lights;
  const hy = Y(nose + (lt === 'round' || lt === 'dual' ? 15 : 9)), hz = hw * .68;
  for (const s of [1, -1]) {
    let h;
    if (lt === 'round' || lt === 'dual') { h = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 24), M.head); h.rotation.z = Math.PI / 2; if (lt === 'dual') add(h.clone(), X(x1) + 0.005, hy, s * (hz - 0.17)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.013, 8, 24), chromeOr(C, E)); ring.rotation.y = Math.PI / 2; add(ring, X(x1) + 0.02, hy, s * hz); }
    else if (lt === 'rect') h = box(0.05, 0.13, 0.22, M.head);
    else if (lt === 'wide') { h = box(0.05, 0.11, 0.42, M.head); add(box(0.04, 0.06, 0.12, M.amber), X(x1) - 0.01, hy - 0.11, s * (hw * .9)); }
    else if (lt === 'oval') { h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10), M.head); h.scale.set(0.5, 0.55, 1.9); }
    else if (lt === 'swept') { h = box(0.4, 0.07, 0.3, M.head); h.rotation.z = -0.12; }
    else if (lt === 'led') { h = box(0.36, 0.035, 0.34, M.led); h.rotation.z = -0.1; }
    else if (lt === 'bar') { if (s === 1) add(box(0.04, 0.035, width * .9, M.led), X(x1) - 0.01, Y(nose + 4), 0); continue; }
    else if (lt === 'popup') { h = box(0.32, 0.03, 0.34, M.paintDark); add(box(0.04, 0.05, 0.16, M.amber), X(x1) - 0.01, Y(nose + 12), s * hz); }
    if (h) add(h, X(x1) - (h.geometry.parameters && h.geometry.parameters.width > 0.2 ? h.geometry.parameters.width / 2 - 0.02 : -0.005), lt === 'popup' ? Y(nose) + 0.02 : hy, s * hz);
  }
  /* Rückleuchten */
  const ty = Y(tail + 10);
  if (g.era === 'e20') add(box(0.04, 0.04, width * .92, M.tail), X(x0) - 0.005, Y(tail + 5), 0);
  else for (const s of [1, -1]) {
    const t = g.era === 'p50' ? new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), M.tail) : box(0.05, g.era === 'w80' ? 0.14 : g.era === 's10' ? 0.04 : 0.1, g.era === 'w80' ? 0.42 : 0.3, M.tail);
    if (g.era === 'p50') t.rotation.z = Math.PI / 2;
    add(t, X(x0) - 0.005, f.fin ? Y(tail - f.fin + 10) : ty, s * hw * (g.era === 'w80' ? .62 : .7));
  }
  /* Zierleisten, Gummileiste, Beplankung */
  const midY = x => Y(beltAt(x) + (yb - beltAt(x)) * .45);
  if (E.strip === 'chrome' || E.strip === 'rubber') for (const s of [1, -1]) {
    const n = 24, pp = [];
    const yy = (midY(wf) + midY(wr)) / 2; for (let i = 0; i <= n; i++) { const xx = x0 + 14 + (len - 30) * i / n; pp.push([X(xx), yy, SZ(X(xx), yy, s, 0.004)]); }
    V.root.add(tube(pp, E.strip === 'rubber' ? 0.022 : 0.008, E.strip === 'rubber' ? M.black : chromeOr(C, E)));
  }
  if (f.clad) for (const s of [1, -1]) { const n = 24, pp = []; for (let i = 0; i <= n; i++) { const xx = X(x0 + 16 + (len - 32) * i / n); pp.push([xx, yB + 0.07, SZ(xx, yB + 0.07, s, 0.0)]); } const t = tube(pp, 0.065, M.black); t.scale.y = 1; V.root.add(t); }
  /* Türfugen und Griffe */
  const two = !['coupe', 'sport', 'roadster', 'pickup', 'cabrio', 'csuv'].includes(b.id) && seatsOf(C) > 2;
  const d1 = (xrr + xrf) / 2 + 2, dR = Math.max(xtb + 8, xrr - 10);
  for (const s of [1, -1]) {
    for (const dx of [xws - 4, d1].concat(two ? [dR] : [])) {
      const h = Y(beltAt(dx)) - yB - 0.08, l = box(0.006, h * .9, 0.006, M.black); add(l, X(dx), yB + 0.06 + h / 2, SZ(X(dx), yB + 0.06 + h / 2, s, 0.004));
    }
    if (g.era !== 'e20') { add(box(0.13, 0.022, 0.02, chromeOr(C, E)), X(d1 + 22), Y(beltAt(d1)) - 0.1, SZ(X(d1 + 22), Y(beltAt(d1)) - 0.1, s, 0.008)); if (two) add(box(0.13, 0.022, 0.02, chromeOr(C, E)), X(dR + 24), Y(beltAt(dR)) - 0.1, SZ(X(dR + 24), Y(beltAt(dR)) - 0.1, s, 0.008)); }
    if (!open && ['r90', 'h00', 's10', 'e20'].includes(g.era)) { const mi = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M.paint); mi.scale.set(0.9, 0.7, 1.3); add(mi, X(xws - 14), Y(bF) + 0.07, SZ(X(xws - 14), Y(bF) + 0.07, s, 0.07)); }
  }
  /* Heckflügel, Ersatzrad */
  if (C.spoiler === 2 || C.spoiler === 3 || f.wing) { add(box(0.32, 0.03, width * .9, M.black), X(x0 + 25), Y(tail) + 0.17, 0); for (const s of [1, -1]) add(box(0.04, 0.16, 0.03, M.black), X(x0 + 25), Y(tail) + 0.08, s * width * .3); }
  if (f.spare) { const sp = wheel(R / PX * .78, 0.2, 0, 0, C, E); sp.rotation.y = Math.PI / 2; add(sp, X(x0) - 0.13, Y((yb + bR) / 2), 0); }
  /* Räder oder Böcke */
  const tw = Math.min(0.32, Math.max(0.15, (C.tireW || 165) / 1000));
  if (o.wheels) for (const wx of [wr, wf]) for (const s of [1, -1]) {
    const w = wheel(R / PX, tw, C.rimStyle || 0, C.ww && E.ww !== undefined ? C.ww : 0, C, E);
    w.rotation.y = s > 0 ? 0 : Math.PI; add(w, X(wx), R / PX, s * (hw - tw / 2 - 0.02));
  }
  else for (const wx of [wr, wf]) for (const s of [1, -1]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, yB, 4), M.stand); add(st, X(wx), yB / 2, s * hw * .55);
  }
  /* Showroom-Drehteller */
  const tt = new THREE.Mesh(new THREE.CylinderGeometry(len / PX * .6, len / PX * .62, 0.06, 72), new THREE.MeshStandardMaterial({color:0x16213a, metalness:.3, roughness:.7}));
  add(tt, 0, -0.031, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(len / PX * .615, 0.012, 8, 96), new THREE.MeshStandardMaterial({color:0xe8a925, emissive:0x8a5a00, emissiveIntensity:.6}));
  ring.rotation.x = Math.PI / 2; add(ring, 0, 0.0, 0);
  /* Kontaktschatten */
  const sh2 = new THREE.Mesh(new THREE.PlaneGeometry(len / PX * 1.25, width * 1.7), new THREE.MeshBasicMaterial({map:shadowTex(), transparent:true, depthWrite:false}));
  sh2.rotation.x = -Math.PI / 2; add(sh2, 0, 0.002, 0);
  return {len:len / PX, height:Y(roof), width};
}
function chromeOr(C, E) { return E.bump === 'chrome' && C.chrome === 0 ? M.paintDark : M.chrome; }
let _sh = null;
function shadowTex() {
  if (_sh) return _sh;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 64, 10, 128, 64, 128); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.6, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.scale(1, 1); x.fillRect(0, 0, 256, 128); _sh = new THREE.CanvasTexture(c); return _sh;
}
function wheel(r, tw, style, ww, C, E) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, tw, 40, 1, true), M.rubber); tire.rotation.x = Math.PI / 2; g.add(tire);
  for (const s of [1, -1]) { const sw = new THREE.Mesh(new THREE.TorusGeometry(r - tw * .18, tw * .22, 10, 40), M.rubber); sw.position.z = s * tw * .3; g.add(sw);
    const side = new THREE.Mesh(new THREE.RingGeometry(r * .62, r - tw * .2, 40), M.rubber); side.position.z = s * tw * .5; if (s < 0) side.rotation.y = Math.PI; g.add(side); }
  if (ww) { const w = new THREE.Mesh(new THREE.RingGeometry(r * .66, r * .8, 40), M.white); w.position.z = tw * .52; g.add(w); }
  const rr = r * .62, face = tw * .5 + 0.004;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, tw * .9, 32), style === 7 ? M.rimDark : M.rim); disc.rotation.x = Math.PI / 2; g.add(disc);
  const dark = new THREE.Mesh(new THREE.CircleGeometry(rr * .92, 32), new THREE.MeshStandardMaterial({color:0x22252a, roughness:.6})); dark.position.z = face - 0.002; g.add(dark);
  const sp = n => { for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, s = box(rr * .82, style === 1 ? 0.006 : style === 4 ? rr * .4 : rr * .2, 0.02, style === 7 ? M.rimDark : M.rim); s.geometry.translate(rr * .45, 0, 0); s.rotation.z = a; s.position.z = face; g.add(s); } };
  if (style === 0) { const st = new THREE.Mesh(new THREE.CircleGeometry(rr * .9, 32), M.rim); st.position.z = face; g.add(st); for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CircleGeometry(rr * .1, 12), M.black); h.position.set(Math.cos(i * 1.2566) * rr * .5, Math.sin(i * 1.2566) * rr * .5, face + 0.002); g.add(h); } }
  else if (style === 6) { const cap = new THREE.Mesh(new THREE.SphereGeometry(rr, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.6), M.chrome); cap.rotation.x = Math.PI / 2; cap.scale.y = 0.35; cap.position.z = face - 0.01; g.add(cap); }
  else if (style === 7) { const cap = new THREE.Mesh(new THREE.CircleGeometry(rr * .95, 32), M.rimDark); cap.position.z = face; g.add(cap); sp(5); }
  else sp([0, 24, 5, 10, 7, 12][style] || 5);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rr * .2, rr * .2, 0.03, 16), M.chrome); hub.rotation.x = Math.PI / 2; hub.position.z = face + 0.01; g.add(hub);
  return g;
}

/* ---------- Motor ---------- */
function engMats(E) {
  M.iron = new THREE.MeshStandardMaterial({color:0x7a7f88, metalness:.5, roughness:.6, envMapIntensity:1.6});
  M.alu = new THREE.MeshStandardMaterial({color:0xd0d5dc, metalness:.85, roughness:.35, envMapIntensity:2});
  const covers = [0x1c1d21, 0x2f4f78, 0xb3161b, 0xb9bec6][E.cam] || 0x1c1d21;
  M.cover = new THREE.MeshStandardMaterial({color:covers, metalness:E.cam === 3 ? .9 : .35, roughness:E.cam === 2 ? .7 : .3});
  M.header = new THREE.MeshStandardMaterial({color:0xb08a66, metalness:.85, roughness:.35, envMapIntensity:1.8});
  M.turbo = new THREE.MeshStandardMaterial({color:0xbfc5ce, metalness:.95, roughness:.25, envMapIntensity:2});
  M.hose = new THREE.MeshStandardMaterial({color:0x15161a, roughness:.8});
  M.filter = new THREE.MeshStandardMaterial({color:0xe5e9ef, metalness:1, roughness:.12, envMapIntensity:2.2});
  M.plug = new THREE.MeshStandardMaterial({color:0xc21f1f, roughness:.5});
  M.belt = new THREE.MeshStandardMaterial({color:0x101114, roughness:.9});
  M.orange = new THREE.MeshStandardMaterial({color:0xff7a1a, roughness:.5});
}
function tube(points, r, m) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(c, 30, r, 10, false), m);
}
const rbox = (w, h, d, m, r = 0.02) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m);
function buildEngine(E, stage) {
  engMats(E);
  const grp = new THREE.Group(); V.root.add(grp); V.engine = grp;
  const put = (o, x, y, z, p = grp) => { o.position.set(x, y, z); p.add(o); return o; };
  const cylX = (o, r, h, m, seg = 28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.rotation.z = Math.PI / 2; return c; };
  /* Motorständer + Boden */
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.3, 64), new THREE.MeshStandardMaterial({color:0x16213a, roughness:.8})); floor.rotation.x = -Math.PI / 2; V.root.add(floor);
  const shd = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({map:shadowTex(), transparent:true, depthWrite:false})); shd.rotation.x = -Math.PI / 2; shd.position.y = 0.003; V.root.add(shd);
  if (E.kind === 'ev') {
    const mot = cylX(null, .26, .5, M.alu, 48); put(mot, 0, .5, 0);
    for (let i = 0; i < 12; i++) { const fin = new THREE.Mesh(new THREE.TorusGeometry(.265, .01, 6, 48), M.alu); fin.rotation.y = Math.PI / 2; put(fin, -.22 + i * .04, .5, 0); }
    const cap = cylX(null, .2, .04, M.iron, 40); put(cap, .27, .5, 0);
    put(rbox(.38, .16, .44, new THREE.MeshStandardMaterial({color:0x2b2f36, metalness:.6, roughness:.4}), .03), 0, .85, 0);
    put(tube([[.12, .85, .2], [.35, .78, .35], [.5, .5, .3], [.55, .2, .3]], .022, M.orange), 0, 0, 0);
    put(tube([[.02, .85, .22], [.25, .72, .42], [.45, .45, .42], [.5, .2, .42]], .022, M.orange), 0, 0, 0);
    put(rbox(1.1, .1, .8, new THREE.MeshStandardMaterial({color:0x1f5fbf, metalness:.3, roughness:.5}), .03), 0, .05, 0);
    for (const s of [1, -1]) put(rbox(.08, .24, .5, M.iron, .02), -s * .25, .2, 0);
    return {len:1.1, height:1};
  }
  const L = OPT.layout[E.layout], cyl = cylCount(E), vee = L.k === 'V', boxer = L.k === 'B';
  const per = vee || boxer ? cyl / 2 : cyl, pitch = Math.max(.085, E.bore / 1000 * 1.25), blen = per * pitch + .14;
  const blockM = E.block ? M.alu : M.iron, headM = E.head ? M.alu : M.iron;
  const bh = boxer ? .26 : .24 + E.stroke / 1000 * 1.5, bw = boxer ? .28 : vee ? .34 + E.bore / 1000 : .2 + E.bore / 1000;
  const y0 = .32;                                      // Unterkante Block
  /* Ständer */
  for (const s of [1, -1]) { put(rbox(.05, y0 + .02, .05, M.stand, .01), -blen / 2 - .12, (y0 + .02) / 2, s * .14); }
  put(rbox(.05, .05, .36, M.stand, .01), -blen / 2 - .12, .03, 0); put(rbox(.04, .04, .14, M.stand, .01), -blen / 2 - .08, y0 + .05, 0);
  /* Block mit Rippen, Ölwanne, Glocke, Schwungrad */
  put(rbox(blen, bh, bw, blockM, .025), 0, y0 + bh / 2, 0);
  for (let i = 1; i < per; i++) put(rbox(.018, bh * .8, bw + .012, blockM, .006), -blen / 2 + .07 + pitch * i, y0 + bh * .48, 0);
  put(rbox(blen * .9, .1, bw * .85, M.iron, .025), 0, y0 - .04, 0);
  const fw = cylX(null, bw * .62, .05, M.iron, 40); put(fw, -blen / 2 - .025, y0 + bh * .42, 0);
  for (let i = 0; i < 40; i += 2) { const t = box(.05, .012, .012, M.iron); const a = i / 40 * Math.PI * 2; t.position.set(-blen / 2 - .025, y0 + bh * .42 + Math.sin(a) * bw * .62, Math.cos(a) * bw * .62); t.rotation.x = a; grp.add(t); }
  /* Steuerdeckel, Riementrieb, Lichtmaschine, Lüfter, Ölfilter */
  const fx = blen / 2;
  put(rbox(.04, bh * .95, bw * .8, blockM, .015), fx + .02, y0 + bh * .5, 0);
  const crank = cylX(null, .075, .035, M.iron, 32); put(crank, fx + .06, y0 + .06, 0);
  const wp = cylX(null, .06, .03, M.alu, 28); put(wp, fx + .06, y0 + bh * .62, 0);
  const altY = y0 + bh * .75, altZ = bw / 2 + .06;
  const alt = cylX(null, .07, .13, M.alu, 28); put(alt, fx - .03, altY, altZ);
  for (let i = 0; i < 6; i++) put(box(.13, .008, .15, M.alu), fx - .03, altY - .05 + i * .02, altZ);
  const ap = cylX(null, .035, .03, M.iron, 20); put(ap, fx + .06, altY, altZ);
  const bp = new THREE.CatmullRomCurve3([new THREE.Vector3(fx + .06, y0 - .02, 0), new THREE.Vector3(fx + .06, y0 + .06, .08), new THREE.Vector3(fx + .06, altY + .035, altZ + .02), new THREE.Vector3(fx + .06, altY, altZ - .04), new THREE.Vector3(fx + .06, y0 + bh * .62 + .06, 0), new THREE.Vector3(fx + .06, y0 + .06, -.08)], true);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(bp, 60, .009, 6, true), M.belt));
  const fan = new THREE.Group(); fan.position.set(fx + .1, y0 + bh * .62, 0); grp.add(fan);
  if (!E.block || stage >= 9) for (let i = 0; i < (E.cam >= 2 ? 7 : 4); i++) { const bl = box(.012, .16, .05, M.black); bl.geometry.translate(0, .09, 0); bl.rotation.x = i / (E.cam >= 2 ? 7 : 4) * Math.PI * 2; bl.rotation.y = .3; fan.add(bl); }
  V.fan = fan;
  const of = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .1, 20), new THREE.MeshStandardMaterial({color:0x2350a8, roughness:.5})); of.rotation.x = Math.PI / 2; put(of, blen * .1, y0 + .06, -bw / 2 - .05);
  /* Zylinderbänke */
  const banks = vee ? [.66, -.66] : boxer ? [Math.PI / 2, -Math.PI / 2] : [0];
  const top = y0 + bh;
  const headW = vee ? bw * .5 : boxer ? .2 : bw * .9;
  const outs = [];
  banks.forEach(a => {
    const pv = new THREE.Group(); grp.add(pv);
    if (boxer) { pv.position.set(0, y0 + bh * .55, 0); pv.rotation.x = a; }
    else if (vee) { pv.position.set(0, top - .03, 0); pv.rotation.x = a; }
    else pv.position.set(0, top, 0);
    const off = boxer ? bw * .5 : vee ? .03 : 0;
    put(rbox(blen * .96, .1, headW, headM, .02), 0, off + .05, 0, pv);
    if (boxer) for (let i = 0; i < 4; i++) put(rbox(blen * .9, .006, headW + .03, headM, .003), 0, off + .015 + i * .02, 0, pv);
    if (stage >= 2) {
      const cv = rbox(blen * .9, .07, headW * .85, M.cover, .03); put(cv, 0, off + .13, 0, pv);
      const ribs = E.cam >= 2 ? 0 : 5;
      for (let i = 0; i < ribs; i++) put(rbox(blen * .7, .012, .01, M.cover, .004), 0, off + .168, -headW * .3 + i * headW * .15, pv);
      if (E.cam >= 2) for (const z of [.22, -.22]) put(rbox(blen * .86, .03, headW * .3, M.cover, .012), 0, off + .175, z * headW, pv);
      if (E.cam >= 2) { const lbl = rbox(blen * .3, .006, headW * .16, M.chrome, .003); put(lbl, 0, off + .192, 0, pv); }
      for (let i = 0; i < per; i++) {
        const x = -blen / 2 + .07 + pitch * (i + .5);
        const pl = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .06, 10), M.plug); put(pl, x, off + .19, E.cam >= 2 ? 0 : headW * .35, pv);
        const w = tube([[x, off + .22, E.cam >= 2 ? 0 : headW * .35], [x, off + .26, headW * .2], [x + .05, off + .22, -headW * .45]], .005, M.plug); pv.add(w);
      }
    }
    outs.push(pv);
  });
  /* Ansaugung */
  if (stage >= 3) {
    const iy = vee ? top + .16 : boxer ? top + .07 : top + .2, iz = vee || boxer ? 0 : -bw * .48;
    if (E.fuelsys <= 1) {
      put(rbox(.12, .07, .12, M.iron, .015), 0, iy, iz);
      const af = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .06, 40), M.filter); put(af, 0, iy + .085, iz);
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .03, 6), M.chrome); put(nut, 0, iy + .125, iz);
      if (E.fuelsys === 1 && per > 3) { put(rbox(.12, .07, .12, M.iron, .015), blen * .25, iy, iz); }
    } else {
      const pl = new THREE.Mesh(new THREE.CapsuleGeometry(.065, blen * .7, 8, 20), E.fuelsys >= 3 ? M.cover : M.alu); pl.rotation.z = Math.PI / 2; put(pl, 0, iy, iz);
      const tb = cylX(null, .055, .07, M.alu, 28); put(tb, blen * .35 + .1, iy, iz);
      put(tube([[blen * .35 + .14, iy, iz], [blen / 2 + .18, iy + .05, iz + .1], [blen / 2 + .2, iy + .05, iz + .3]], .05, M.hose), 0, 0, 0);
      const box2 = rbox(.22, .12, .14, M.black, .03); put(box2, blen / 2 + .2, iy + .05, iz + .38);
      if (E.fuelsys >= 3) put(rbox(blen * .7, .012, .02, M.chrome, .005), 0, iy + .062, iz);
    }
    if (!vee && !boxer) for (let i = 0; i < per; i++) {
      const x = -blen / 2 + .07 + pitch * (i + .5);
      put(tube([[x, top + .06, -headW * .4], [x, top + .12, -bw * .55], [x * .85, iy, iz]], .022, E.fuelsys >= 2 ? M.alu : M.iron), 0, 0, 0);
    } else if (vee) for (let i = 0; i < per; i++) {
      const x = -blen / 2 + .07 + pitch * (i + .5);
      for (const s of [1, -1]) put(tube([[x, top + .04, s * bw * .2], [x, iy - .03, s * .06]], .018, M.alu), 0, 0, 0);
    }
  }
  /* Auspuff */
  if (stage >= 5) {
    const sides = vee || boxer ? [1, -1] : [1];
    sides.forEach(sd => {
      const ex = vee ? sd * (bw * .5 + .07) : boxer ? sd * (bw * .5 + .14) : bw * .5 + .04;
      const ey = vee ? top + .02 : boxer ? y0 + bh * .3 : top + .04;
      const n = per, coll = [-blen / 2 - .05, y0 - .02, ex * .9];
      for (let i = 0; i < n; i++) {
        const x = -blen / 2 + .07 + pitch * (i + .5);
        put(tube([[x, ey, ex], [x, ey - .06, ex + sd * .07], [x * .5 - blen * .2, y0 + .06, ex + sd * .08], coll], E.manifold >= 1 ? .016 : .022, M.header), 0, 0, 0);
      }
      put(tube([coll, [-blen / 2 - .2, .1, ex * .7], [-blen / 2 - .45, .1, ex * .5]], .03, M.header), 0, 0, 0);
      if (E.cat) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .2, 8, 20), M.turbo); c.rotation.z = Math.PI / 2; put(c, -blen / 2 - .35, .1, ex * .55); }
    });
  }
  /* Turbo */
  if (stage >= 4 && E.turbo) {
    const n = E.turbo === 2 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const sd = (vee || boxer) ? (k ? -1 : 1) : 1, z = sd * ((vee ? bw * .5 : boxer ? bw * .5 : bw * .5) + .2), x = blen * .05, y = vee ? top - .02 : y0 + bh * .55;
      const sn = new THREE.Mesh(new THREE.TorusGeometry(.065, .04, 16, 32), M.turbo); put(sn, x, y, z);
      const hs = new THREE.Mesh(new THREE.TorusGeometry(.06, .035, 16, 32), M.header); put(hs, x - .1, y, z);
      const cs = cylX(null, .03, .1, M.turbo, 16); put(cs, x - .05, y, z);
      put(tube([[x, y, z], [x + .1, y + .06, z * .95], [blen / 2 + .12, y0 + .3, z * .6], [blen / 2 + .2, y0 + .25, 0]], .024, M.hose), 0, 0, 0);
      const ic = rbox(.06, .2, .34, M.alu, .02); if (k === 0) put(ic, blen / 2 + .2, y0 + .2, 0);
    }
  }
  return {len:blen + .5, height:top + .3};
}

/* ---------- Kamera ---------- */
function frame(size, kind, view) {
  let d = kind === 'engine' ? Math.max(size.len, size.height) * 2.3 + 0.2 : Math.max(size.len, size.height * 2.2) * 1.9 + 0.6;
  d *= Math.max(1, 1.45 / V.camera.aspect) ** 0.8;
  V.controls.minDistance = kind === 'engine' ? 0.8 : 2.5; V.controls.maxDistance = kind === 'engine' ? 6 : 16;
  const ang = view === 'side' ? [0, .3, 1] : view === 'front' ? [1, .28, .18] : view === 'rear' ? [-1, .3, .25] : [.75, .36, .8];
  const l = Math.hypot(...ang);
  V.camera.position.set(ang[0] / l * d, ang[1] / l * d + .2, ang[2] / l * d);
  V.controls.target.set(0, size.height * (kind === 'engine' ? .5 : .3), 0); V.controls.update();
}

/* ---------- Öffentliche Schnittstelle ---------- */
window.View3D = {
  ok: (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })(),
  car(el, C, o = {}) {
    if (!init()) return false; attach(el); clearRoot(); V.shake = 0;
    const size = buildCar(C, o);
    const key = 'car:' + C.body + ':' + (o.view || '');
    if (V.kind !== key) { frame(size, 'car', o.view); V.controls.autoRotate = o.spin !== false; V.kind = key; }
    return true;
  },
  engine(el, E, stage, o = {}) {
    if (!init()) return false; attach(el); clearRoot();
    const size = buildEngine(E, stage);
    const key = 'eng:' + E.layout + ':' + cylCount(E);
    if (V.kind !== key) { frame(size, 'engine', 'three'); V.controls.autoRotate = true; V.kind = key; }
    V.shake = o.rpm || 0;
    return true;
  },
  rpm(v) { V.shake = v; },
  view(v) { V.kind = ''; },
  spin(on) { if (V.controls) V.controls.autoRotate = !V.controls.autoRotate; }
};
window.dispatchEvent(new Event('view3d-ready'));
