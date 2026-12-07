// Сэрэмж станцын 3D загвар: three.js (r128)-ээр кодоор бүтээсэн, эзэмшигчийн гар зураг дээр үндэслэв.
// 1 нэгж = 1 метр. mountDevice(canvas) -> {group, setExploded(bool)}
window.mountDevice = function (canvas) {
  const T = THREE;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 100);
  const LOOK = new T.Vector3(0, 1.35, 0);

  scene.add(new T.HemisphereLight(0xffffff, 0x30302c, 0.9));
  const key = new T.DirectionalLight(0xffffff, 1.3); key.position.set(-3, 6, 4); scene.add(key);
  const rim = new T.DirectionalLight(0xffb48a, 0.8); rim.position.set(4, 2, -4); scene.add(rim);

  const mat = (color, r = 0.45, m = 0.1, extra = {}) => new T.MeshStandardMaterial(Object.assign({ color, roughness: r, metalness: m }, extra));
  const white = mat(0xefede6), dark = mat(0x2a2a28, 0.6), steel = mat(0xc9c7bf, 0.3, 0.8), bracket = mat(0x5c5a54, 0.5, 0.6);

  const tc = document.createElement('canvas'); tc.width = 256; tc.height = 384;
  const g = tc.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 256, 384);
  grd.addColorStop(0, '#3d5a8a'); grd.addColorStop(.6, '#14213d'); grd.addColorStop(1, '#070b16');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 384);
  g.strokeStyle = 'rgba(140,170,220,.55)'; g.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 384); g.stroke(); }
  for (let j = 0; j <= 384; j += 64) { g.beginPath(); g.moveTo(0, j); g.lineTo(256, j); g.stroke(); }
  const solarTex = new T.CanvasTexture(tc); solarTex.encoding = T.sRGBEncoding;

  const parts = []; // {obj, p0, p1}: assembled and exploded positions
  const dev = new T.Group(); scene.add(dev);
  const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
  const cyl = (r1, r2, h, m, s = 24) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, s), m);
  const add = (obj, pos, off) => {
    obj.position.copy(pos); dev.add(obj);
    parts.push({ obj, p0: pos.clone(), p1: pos.clone().add(off) });
    return obj;
  };
  const arm = (grp, len) => { const a = cyl(0.025, 0.025, len, bracket, 10); a.rotation.z = Math.PI / 2; a.position.x = -len / 2; grp.add(a); };
  const V = (x, y, z) => new T.Vector3(x, y, z);

  // mast: 3 m above ground, 1 m below to the battery
  const mast = new T.Group();
  const pole = cyl(0.045, 0.05, 4, steel, 20); pole.position.y = 1; mast.add(pole);
  const cap = cyl(0.07, 0.07, 0.1, bracket); cap.position.y = 3; mast.add(cap);
  add(mast, V(0, 0, 0), V(0, 0, 0));

  // transmitter: yagi antenna on top
  const yagi = new T.Group();
  const boom = cyl(0.015, 0.015, 0.8, dark, 8); boom.position.y = 0.4; yagi.add(boom);
  [0.46, 0.4, 0.34, 0.28, 0.22, 0.16].forEach((w, i) => { const e = box(w, 0.02, 0.02, dark); e.position.y = 0.75 - i * 0.11; yagi.add(e); });
  const knob = new T.Mesh(new T.SphereGeometry(0.05, 16, 12), dark); yagi.add(knob);
  add(yagi, V(0, 3.05, 0), V(0, 0.7, 0));

  // solar panel, tilted toward the sun
  const solar = new T.Group(); arm(solar, 0.4);
  const panel = new T.Group(); panel.position.x = -0.55; panel.rotation.z = -0.55; solar.add(panel);
  const frame = box(0.04, 0.9, 0.62, bracket); panel.add(frame);
  const cells = new T.Mesh(new T.PlaneGeometry(0.58, 0.86), mat(0xffffff, 0.15, 0.6, { map: solarTex }));
  cells.rotation.y = -Math.PI / 2; cells.position.x = -0.022; panel.add(cells);
  add(solar, V(0, 2.15, 0), V(-0.8, 0.3, 0));

  // receiver dish
  const dish = new T.Group(); arm(dish, 0.35); dish.rotation.y = Math.PI;
  const bowlPts = []; for (let i = 0; i <= 12; i++) { const r = i / 12 * 0.38; bowlPts.push(new T.Vector2(r, r * r * 1.1)); }
  const bowl = new T.Mesh(new T.LatheGeometry(bowlPts, 48), mat(0xe9e7df, 0.4, 0.1, { side: T.DoubleSide }));
  bowl.rotation.z = Math.PI / 2 - 0.5; bowl.position.x = -0.42; dish.add(bowl);
  const feed = cyl(0.012, 0.012, 0.5, dark, 8); feed.rotation.z = Math.PI / 2 - 0.5; feed.position.set(-0.62, 0.12, 0); dish.add(feed);
  const lnb = new T.Mesh(new T.SphereGeometry(0.04, 12, 10), dark); lnb.position.set(-0.84, 0.24, 0); dish.add(lnb);
  add(dish, V(0, 2.05, 0), V(0.8, 0.3, 0));

  // wind meter: cup anemometer + vane (cups spin)
  const wind = new T.Group(); arm(wind, 0.5);
  const post = cyl(0.015, 0.015, 0.22, dark, 8); post.position.set(-0.5, 0.11, 0); wind.add(post);
  const rotor = new T.Group(); rotor.position.set(-0.5, 0.24, 0); wind.add(rotor);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3, spoke = box(0.18, 0.012, 0.012, dark);
    spoke.position.set(Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09); spoke.rotation.y = -a; rotor.add(spoke);
    const cup = new T.Mesh(new T.SphereGeometry(0.045, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x2a2a28, 0.6, 0, { side: T.DoubleSide }));
    cup.rotation.z = Math.PI / 2; cup.position.set(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18); cup.rotation.y = -a; rotor.add(cup);
  }
  const vane = box(0.4, 0.012, 0.012, dark); vane.position.set(-0.5, 0.36, 0); wind.add(vane);
  const fin = box(0.1, 0.08, 0.008, mat(0xff6a2b, 0.5)); fin.position.set(-0.32, 0.36, 0); wind.add(fin);
  add(wind, V(0, 1.55, 0), V(-0.8, 0, 0.2));

  // insect sensor: vented box
  const bug = new T.Group(); arm(bug, 0.3); bug.rotation.y = Math.PI;
  const bbox = box(0.2, 0.24, 0.18, white); bbox.position.x = -0.4; bug.add(bbox);
  for (let i = 0; i < 4; i++) { const v = box(0.025, 0.17, 0.005, dark); v.position.set(-0.46 + i * 0.04, 0, 0.092); bug.add(v); }
  add(bug, V(0, 1.4, 0), V(0.8, 0, 0.2));

  // humidity + temperature shield: stacked plates
  const hum = new T.Group(); arm(hum, 0.3); hum.rotation.y = Math.PI * 0.85;
  for (let i = 0; i < 6; i++) { const p = cyl(0.13, 0.13, 0.025, white, 32); p.position.set(-0.42, 0.13 - i * 0.05, 0); hum.add(p); }
  const core = cyl(0.05, 0.05, 0.28, mat(0xd6d4cc)); core.position.set(-0.42, 0, 0); hum.add(core);
  add(hum, V(0, 0.95, 0), V(-0.5, 0, -0.6));

  // battery 1 m underground + cable
  const batt = new T.Group();
  batt.add(box(0.5, 0.35, 0.35, mat(0x2f2f2d, 0.4, 0.4)));
  const bolt = new T.Shape(); [[0.02, 0.12], [-0.06, -0.01], [0, -0.01], [-0.03, -0.12], [0.07, 0.03], [0.01, 0.03], [0.05, 0.12]].forEach(([x, y], i) => i ? bolt.lineTo(x, y) : bolt.moveTo(x, y));
  const boltM = new T.Mesh(new T.ShapeGeometry(bolt), new T.MeshBasicMaterial({ color: 0xf5b400 })); boltM.position.z = 0.176; batt.add(boltM);
  const cable = cyl(0.02, 0.02, 0.3, dark, 8); cable.rotation.z = Math.PI / 2; cable.position.set(0.37, 0.1, 0); batt.add(cable);
  add(batt, V(-0.5, -1.15, 0), V(-0.3, -0.4, 0));

  // ground: translucent disc so the buried battery stays visible
  const ground = new T.Mesh(new T.CircleGeometry(1.6, 64), new T.MeshBasicMaterial({ color: 0x4f9a5e, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2; dev.add(ground);

  // interaction: drag to rotate, idle auto-spin
  let rx = 0.12, ry = 0.5, drag = null, idle = 0, explode = 0, target = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, rx, ry }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    ry = drag.ry + (e.clientX - drag.x) * 0.01;
    rx = Math.max(-0.3, Math.min(0.6, drag.rx + (e.clientY - drag.y) * 0.006));
    idle = 0;
  });
  const up = () => { drag = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const d = w / h < 1 ? 15 : 12; // narrow screens: step back so the whole mast fits
    cam.position.set(0, 2.0, d); cam.lookAt(LOOK);
    cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size); ro.observe(canvas); size();

  // render only while the canvas is on screen: an off-screen WebGL loop made the rest of the page lag
  let last = performance.now(), running = false, visible = true;
  const start = () => { if (running) return; running = true; last = performance.now(); requestAnimationFrame(loop); };
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting && canvas.offsetParent !== null; if (visible) start(); });
  io.observe(canvas);
  function loop(now) {
    if (!visible || canvas.offsetParent === null) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag && !reduce && (idle += dt) > 2) ry += dt * 0.3;
    if (!reduce) rotor.rotation.y += dt * 6;
    explode += (target - explode) * Math.min(1, dt * 5);
    for (const p of parts) p.obj.position.lerpVectors(p.p0, p.p1, explode);
    dev.rotation.set(rx, ry, 0);
    renderer.render(scene, cam);
    requestAnimationFrame(loop);
  }
  start();

  // Blender-ээс гаргасан serem.glb байвал кодоор хийсэн загварыг түүгээр солино.
  // Задлах үед дээд түвшний объект бүр өндрийнхөө дарааллаар дээш доош салж харагдана.
  if (THREE.GLTFLoader) new THREE.GLTFLoader().load('serem.glb', gltf => {
    const m = gltf.scene, bb = new T.Box3().setFromObject(m), sz = bb.getSize(new T.Vector3());
    const k = 5 / Math.max(sz.x, sz.y, sz.z); // ~5 units tall, the size of the placeholder
    m.scale.setScalar(k);
    m.position.copy(bb.getCenter(new T.Vector3()).multiplyScalar(-k)).add(LOOK);
    while (dev.children.length) dev.remove(dev.children[0]);
    parts.length = 0;
    const wrap = new T.Group(); wrap.add(m); dev.add(wrap);
    let root = m; while (root.children.length === 1 && root.children[0].children.length) root = root.children[0];
    const kids = root.children.slice().sort((a, b) => a.position.y - b.position.y);
    kids.forEach((c, i) => parts.push({ obj: c, p0: c.position.clone(), p1: c.position.clone().add(V(0, (i - (kids.length - 1) / 2) * 0.6 / k, 0)) }));
  }, undefined, () => { /* serem.glb алга: кодоор хийсэн загвар үлдэнэ */ });

  return { group: dev, setExploded: on => { target = on ? 1 : 0; } };
};
