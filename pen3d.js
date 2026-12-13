/* ==========================================================================
   Easy White — real-time 360° pen (Three.js)
   A white glossy pen with the teal/navy "Easy White" label, rotating slowly
   on a clean white studio stage. Drag horizontally to spin it.
   ========================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TEAL = '#22b2c7';
const NAVY = '#13285c';

/* ---------- Label texture (drawn, so it stays razor sharp) ---------- */
function makeLabelTexture(renderer, lengthU, circU) {
  const PX = 300;                                   // pixels per world unit
  const W = Math.round(lengthU * PX);               // along the pen
  const H = Math.round(circU * PX);                 // around the pen
  const flat = document.createElement('canvas');
  flat.width = W; flat.height = H;
  const c = flat.getContext('2d');

  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, W, H);

  const mid = H / 2;                                // front of the pen
  const band = H * 0.30;                            // visible label band height

  // teal swoosh (from the real label): enters top-left, sweeps under the text
  const sw = c.createLinearGradient(0, 0, W, 0);
  sw.addColorStop(0, 'rgba(34,178,199,1)');
  sw.addColorStop(.5, 'rgba(34,178,199,.85)');
  sw.addColorStop(1, 'rgba(34,178,199,.0)');
  c.fillStyle = sw;
  c.beginPath();
  c.moveTo(0, mid - band * 1.05);
  c.bezierCurveTo(W * .07, mid - band * 1.1, W * .1, mid + band * .55, W * .28, mid + band * .72);
  c.bezierCurveTo(W * .5, mid + band * .95, W * .75, mid + band * .62, W, mid + band * .5);
  c.lineTo(W, mid + band * .62);
  c.bezierCurveTo(W * .74, mid + band * .82, W * .5, mid + band * 1.12, W * .26, mid + band * .92);
  c.bezierCurveTo(W * .1, mid + band * .78, W * .04, mid - band * .4, 0, mid - band * .55);
  c.closePath();
  c.fill();

  // soft secondary teal veil
  c.globalAlpha = .28;
  c.beginPath();
  c.moveTo(0, mid - band * 1.25);
  c.bezierCurveTo(W * .12, mid - band * 1.2, W * .14, mid + band * .2, W * .36, mid + band * .45);
  c.lineTo(W * .36, mid + band * .62);
  c.bezierCurveTo(W * .12, mid + band * .45, W * .06, mid - band * .7, 0, mid - band * .85);
  c.closePath();
  c.fill();
  c.globalAlpha = 1;

  // thin navy line
  c.strokeStyle = NAVY;
  c.lineWidth = H * 0.006;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(W * .02, mid + band * .2);
  c.bezierCurveTo(W * .15, mid + band * .95, W * .45, mid + band * 1.15, W * .98, mid + band * .72);
  c.stroke();

  // wordmark
  const fs = band * .86;
  c.textBaseline = 'alphabetic';
  c.font = `700 ${fs}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
  const easy = 'Easy ';
  const white = 'White';
  const wEasy = c.measureText(easy).width;
  const wWhite = c.measureText(white).width;
  const x0 = W * .53 - (wEasy + wWhite) / 2;
  const y0 = mid + fs * .34;
  c.fillStyle = TEAL;  c.fillText(easy, x0, y0);
  c.fillStyle = NAVY;  c.fillText(white, x0 + wEasy, y0);

  // rotate into cylinder UV space (u = around, v = along)
  const out = document.createElement('canvas');
  out.width = H; out.height = W;
  const o = out.getContext('2d');
  o.translate(0, W);
  o.rotate(-Math.PI / 2);
  o.drawImage(flat, 0, 0);

  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

/* ---------- Pen body (one lathe: rounded ends + two seams) ---------- */
function makeBody(L, R, seams) {
  const H = L / 2, f = 0.16, g = 0.018, gw = 0.022;
  const pts = [];
  pts.push(new THREE.Vector2(0, -H));
  pts.push(new THREE.Vector2(R - f, -H + 0.006));
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2);
    pts.push(new THREE.Vector2(R - f + f * Math.cos(a), -H + f + f * Math.sin(a)));
  }
  for (const s of seams) {
    pts.push(new THREE.Vector2(R, s - gw * 2));
    pts.push(new THREE.Vector2(R - g, s - gw * .6));
    pts.push(new THREE.Vector2(R - g, s + gw * .6));
    pts.push(new THREE.Vector2(R, s + gw * 2));
  }
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push(new THREE.Vector2(R - f + f * Math.cos(a), H - f + f * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(0, H));
  return new THREE.LatheGeometry(pts, 128);
}

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 64, 0, 256, 64, 256);
  g.addColorStop(0, 'rgba(15,35,80,.38)');
  g.addColorStop(.35, 'rgba(15,35,80,.16)');
  g.addColorStop(1, 'rgba(15,35,80,0)');
  x.setTransform(1, 0, 0, .25, 0, 48);
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

export function mountPen(container, { reduced = false, still = false, angle: angle0 = -0.35, tilt: tiltOpt = null, zoom = 1, yaw: yaw0 = -.18, onReady = null } = {}) {
  if (still) reduced = true;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environmentIntensity = 0.95;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);

  // luxury studio lighting: soft key, cool rim, warm fill
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-6, 8, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9f3fa, 1.4); rim.position.set(7, 3, -8); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xfff6ee, .5); fill.position.set(4, -4, 6); scene.add(fill);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe7eef3, .35));

  // geometry (proportions measured from the product photo)
  const L = 13, R = 0.5;
  const s1 = -L / 2 + L * 0.26;          // cap seam
  const s2 =  L / 2 - L * 0.185;         // tip seam
  const body = makeBody(L, R, [s1, s2]);
  const white = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: .26, metalness: 0,
    clearcoat: 1, clearcoatRoughness: .06, sheen: .2, sheenColor: new THREE.Color(0xdff6fa)
  });
  const pen = new THREE.Group();
  pen.add(new THREE.Mesh(body, white));

  const labLen = (s2 - s1) - 0.12;
  const labTex = makeLabelTexture(renderer, labLen, Math.PI * 2 * R);
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.0035, R + 0.0035, labLen, 160, 1, true, Math.PI, Math.PI * 2),
    new THREE.MeshPhysicalMaterial({ map: labTex, roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .05 })
  );
  label.position.y = (s1 + s2) / 2;
  pen.add(label);

  // lay the pen down: +Y (tip) points to the right
  pen.rotation.z = -Math.PI / 2;

  const roll = new THREE.Group();   // spins the pen around its own axis
  const tilt = new THREE.Group();   // diagonal presentation angle
  const yaw = new THREE.Group();    // gentle turn towards / away
  const float = new THREE.Group();
  roll.add(pen);
  tilt.add(roll);
  yaw.add(tilt);
  float.add(yaw);
  scene.add(float);

  // in RTL the axis of rolling is the pen's long axis = world X inside tilt
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 4),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  // ---------- sizing ----------
  let w = 1, h = 1, tiltZ = .28;
  function resize() {
    const r = container.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    tiltZ = tiltOpt != null && !Number.isNaN(tiltOpt) ? tiltOpt : camera.aspect < 1.08 ? .6 : camera.aspect < 1.25 ? .4 : .28;
    tilt.rotation.z = -tiltZ;           // tip slightly lower, like the product photo
    const halfW = (L / 2) * Math.cos(tiltZ) + 1.1;
    const halfH = (L / 2) * Math.sin(tiltZ) + 1.1;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(halfW / (t * camera.aspect), halfH / t) / zoom;
    camera.position.set(0, dist * .18, dist);
    camera.lookAt(0, -.15, 0);
    camera.updateProjectionMatrix();
    shadow.position.y = -halfH + .3;
    shadow.scale.set(Math.cos(tiltZ) * .95, 1, 1);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // ---------- interaction ----------
  let angle = angle0;                // label starts facing the viewer
  let vel = 0;
  const auto = reduced ? 0 : 0.0042; // slow, luxurious
  let dragging = false, lastX = 0, lastT = 0;
  let scrollBoost = 0;

  const el = container.closest('[data-stage]') || container;
  el.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = e.clientX; lastT = performance.now();
    el.setPointerCapture?.(e.pointerId);
    el.classList.add('was-dragged');
  });
  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const now = performance.now();
    angle += dx * 0.011;
    vel = (dx * 0.011) / Math.max(1, (now - lastT) / 16.7);
    lastX = e.clientX; lastT = now;
  });
  const end = () => { dragging = false; };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);

  // keyboard: arrows rotate
  el.tabIndex = 0;
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { vel -= .06; e.preventDefault(); }
    if (e.key === 'ArrowRight') { vel += .06; e.preventDefault(); }
  });

  let lastScroll = window.scrollY;
  window.addEventListener('scroll', () => {
    const d = window.scrollY - lastScroll; lastScroll = window.scrollY;
    if (!reduced) scrollBoost += d * 0.0009;
  }, { passive: true });

  // ---------- loop (only while visible) ----------
  let visible = true, raf = 0, t0 = performance.now();
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(tick);
  }, { threshold: 0 });
  io.observe(container);

  function tick(now) {
    raf = 0;
    const t = (now - t0) / 1000;
    if (!dragging) {
      vel *= 0.95;
      scrollBoost *= 0.9;
      angle += auto + vel + scrollBoost;
    }
    roll.rotation.x = angle;
    yaw.rotation.y = reduced ? yaw0 : yaw0 + Math.sin(t * .35) * .16;
    float.position.y = reduced ? 0 : Math.sin(t * .9) * .08;
    renderer.render(scene, camera);
    if (visible) raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  // redraw label once the brand font is ready (keeps the wordmark crisp)
  document.fonts?.load('700 40px "Plus Jakarta Sans"').then(() => {
    const t = makeLabelTexture(renderer, labLen, Math.PI * 2 * R);
    label.material.map.dispose();
    label.material.map = t; label.material.needsUpdate = true;
    if (still) { renderer.render(scene, camera); setTimeout(() => onReady && onReady(renderer.domElement), 120); }
  }).catch(() => {});

  return { renderer };
}
