
// ============================================================
// KIT — reusable, topic-agnostic building blocks.
// Every fix found during production is baked in here so episodes never repeat it:
//  - fixed 1080x1920 render size, camera fill light (bright faces)
//  - rooms RECEIVE shadows only (ceilings never black out the key light)
//  - blink + talk faces, act() keeps rage tint during mouth flaps
//  - flow arrows run in LANES around props (no clipping)
//  - meltable/scalable props stay inside their containers
//  - living-environment tickers (dust, clock, curtains, pets) always on
// ============================================================
function fixedSize() {
  wrap.style.width = '540px'; wrap.style.height = '960px';
  renderer.setPixelRatio(2); renderer.setSize(540, 960, false);
  rtWidth = 1080; rtHeight = 1920;
  colorRT.setSize(rtWidth, rtHeight); normalRT.setSize(rtWidth, rtHeight);
  sobelMat.uniforms.uRes.value.set(rtWidth, rtHeight);
  camera.aspect = 9 / 16; camera.updateProjectionMatrix();
}
fixedSize();
scene.add(camera);
const camFill = new THREE.PointLight('#fff3e2', 3.2, 0, 1); camFill.position.set(0.3, 0.4, 0); camera.add(camFill);

// ---------- timing helpers (SEG is injected by tools/assemble.py) ----------
const S = (i, u = 0) => SEG[i].s + (SEG[i].e - SEG[i].s) * u;     // time at fraction u of segment i
const U = (i, t) => (t - SEG[i].s) / (SEG[i].e - SEG[i].s);         // fraction of segment i at time t
const inSeg = (i, t) => t >= SEG[i].s && (i + 1 >= SEG.length ? true : t < SEG[i + 1].s);

// ---------- generic helpers ----------
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const P = (x, y, z) => [x, y, z];
const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.7 }, o));
const mesh = (geo, mat, x = 0, y = 0, z = 0) => withPos(new THREE.Mesh(geo, mat), x, y, z);
const bump = (t, a, b, fade = 0.25) => clamp(Math.min((t - a) / fade, (b - t) / fade));
const frac = (x) => x - Math.floor(x);
const pop = (t, t0, d = 0.3) => Math.max(0.001, M.back(clamp((t - t0) / d)));   // scale-in with overshoot
const castAll = (g) => g.traverse(o => { if (o.isMesh && !SKIP_NORMAL_MESHES.includes(o)) { o.castShadow = true; o.receiveShadow = true; } });
const recvAll = (g) => g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = false; } });
const named = (obj, name) => { obj.name = name; return obj; };

// ---------- registries used by the runtime ----------
const SETS = {};          // name -> THREE.Group (one visible at a time)
const REG = {};           // subject name -> Object3D (framing/occlusion QA)
const LIFE = [];          // (t) => void   living-environment tickers, run every frame
const BOUNDS = {};        // set name -> {min,max} box the camera must stay inside
const CHARS = [];         // every makeChar() character; runtime calls rest() on all of them each frame (no leftover poses)
function makeSet(name, room = { w: 6.4, h: 4.5, d: 8.5 }) {
  const g = named(new THREE.Group(), 'set:' + name); g.visible = false; scene.add(g); SETS[name] = g;
  BOUNDS[name] = { min: [-room.w / 2 + 0.15, 0.15, -2.2 + 0.15], max: [room.w / 2 - 0.15, room.h - 0.15, room.d - 2.2 - 0.15] };
  return g;
}
/** Register a QA subject. kind: 'prop' (whole object must be framed), 'char' (judged on key = head),
 *  'area' (big set piece: only on-screen + not hidden). Shots list subjects in `focus`. */
const reg = (name, obj, { kind = 'prop', key = null } = {}) => { REG[name] = obj; obj.userData.subject = name; obj.userData.qaKind = kind; if (key) obj.userData.qaKey = key; return obj; };

// ---------- faces: blink + talk + act() ----------
FACE_TEX.blink = makeCanvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); g.strokeStyle = '#140f0c'; g.lineCap = 'round'; g.lineWidth = 12;
  for (const x of [186, 326]) { g.beginPath(); g.arc(x, 222, 30, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
  g.lineWidth = 10; g.beginPath(); g.moveTo(228, 340); g.quadraticCurveTo(256, 352, 284, 340); g.stroke();
});
FACE_TEX.talk = makeCanvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); g.strokeStyle = '#140f0c'; g.lineWidth = 11;
  for (const x of [186, 326]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 230, 36, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#140f0c'; g.beginPath(); g.arc(x, 232, 12, 0, 7); g.fill(); }
  g.fillStyle = '#7a1616'; g.beginPath(); g.ellipse(256, 340, 42, 30, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e86868'; g.beginPath(); g.ellipse(256, 356, 24, 11, 0, 0, 7); g.fill();
});
const RAGE_SKIN = new THREE.Color('#e34f3d');
/** Character factory: builds the locked OXNEET rig, registers it for QA, adds contact shadow.
 *  NOTE: `dread` FX overlaps bangs -> automatically dropped for role 'anak'. */
function makeChar(set, name, opts, pos = [0, 0, 0], rotY = 0) {
  const ch = buildOxneetChar(opts);
  ch.root.position.set(...pos); ch.root.rotation.y = rotY; set.add(ch.root); castAll(ch.root);
  ch.shadow = addContactShadow(set, pos[0], 0, pos[2], 0.34);
  ch.role = opts.role || 'anak'; ch.name = name; ch.seed = Object.keys(REG).length + 1;
  named(ch.root, name); reg(name, ch.root, { kind: 'char', key: ch.headPivot });
  ch.place = (x, y, z, ry = ch.root.rotation.y) => { ch.root.position.set(x, y, z); ch.root.rotation.y = ry; ch.shadow.position.set(x, 0.004, z); };
  ch.rest = () => { ch.armL.rotation.set(0, 0, 0); ch.armR.rotation.set(0, 0, 0.2); ch.headPivot.rotation.set(0, 0, 0); };
  CHARS.push(ch);
  return ch;
}
/** act(): expression + automatic blink + mouth flaps when talk=true. Call once per frame per character. */
function act(ch, t, mood, fx = {}, { talk = false, red = false } = {}) {
  const seed = ch.seed || 1;
  if (ch.role === 'anak' && fx.dread) fx = Object.assign({}, fx, { dread: false });
  let m = mood;
  const per = 2.3 + (seed * 0.37) % 1.4, ph = frac((t + seed * 0.71) / per) * per;
  if (talk && frac(t * 6.2 + seed * 0.3) < 0.45) m = 'talk';
  if (ph < 0.11 && mood !== 'shock' && mood !== 'rage') m = 'blink';
  ch.setExpr(m, fx);
  if (red || mood === 'rage') ch.headPivot.children[0].material.color.copy(RAGE_SKIN);
  ch.headPivot.rotation.z += Math.sin(t * 1.7 + seed) * 0.035; // idle head life
}

// ---------- texture library ----------
const TEX = {
  wallpaper: makeCanvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#f2d59a'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { g.fillStyle = x % 128 ? 'rgba(214,150,70,.20)' : 'rgba(255,255,255,.18)'; g.fillRect(x, 0, 30, h); }
    g.fillStyle = 'rgba(180,90,40,.35)'; for (let y = 32; y < h; y += 96) for (let x = 47; x < w; x += 128) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  }, 3, 2),
  wainscot: makeCanvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#9b6238'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4d2a14'; g.lineWidth = 6;
    for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = 'rgba(255,220,170,.10)'; for (let x = 8; x < w; x += 64) g.fillRect(x, 10, 20, h - 20);
  }, 4, 1),
  parquet: makeCanvasTex(512, 512, (g, w, h) => {
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 128) {
      const off = (y / 32) % 2 ? 64 : 0, s = 120 + ((x * 3 + y * 7) % 40);
      g.fillStyle = `rgb(${s + 40},${s - 10},${s - 60})`; g.fillRect(x + off - 128, y, 128, 32); g.fillRect(x + off, y, 128, 32);
      g.strokeStyle = '#4a2c18'; g.lineWidth = 3; g.strokeRect(x + off, y, 128, 32);
    }
  }, 4, 5),
  rug: makeCanvasTex(512, 512, (g) => {
    g.fillStyle = '#b8343a'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
    g.strokeStyle = '#f4d48a'; g.lineWidth = 16; for (const r of [220, 160, 100, 40]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
  }),
  clock: makeCanvasTex(256, 256, (g) => {
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
    g.fillStyle = '#14100d'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); }
  }),
  gauge: makeCanvasTex(128, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#14100d'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#14100d'; g.font = 'bold 22px sans-serif';
    for (let i = 0; i <= 8; i++) { const y = 440 - i * 48; g.fillRect(84, y, 30, 4); g.fillText(String(i * 5), 80 - (i * 5 > 9 ? 30 : 18), y + 8); }
  }),
  cabinet: makeCanvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#c7a070'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b4423'; g.lineWidth = 8;
    for (let x = 0; x < w; x += 128) { g.strokeRect(x + 10, 14, 108, h - 28); g.fillStyle = '#e2e8f0'; g.fillRect(x + 50, 40, 28, 10); }
  }, 2, 1),
  layerSkin: makeCanvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f0bf95'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,90,60,.35)'; g.lineWidth = 3;
    for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo((i * 53) % w, (i * 31) % h); g.lineTo((i * 53 + 40) % w, (i * 31 + 18) % h); g.stroke(); }
    g.fillStyle = 'rgba(110,60,40,.55)'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 57) % h, 3, 0, 7); g.fill(); }
  }),
  layerWavy: (base = '#e58c8c', line = 'rgba(150,30,40,.45)') => makeCanvasTex(512, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 6;
    for (let y = 30; y < h; y += 60) { g.beginPath(); for (let x = 0; x <= w; x += 16) { const yy = y + Math.sin(x * 0.05 + y) * 12; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
  }),
  layerCells: (base = '#f3cf6e', cell = '#f9df8f', line = '#c99a2e') => makeCanvasTex(512, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 5; g.fillStyle = cell;
    for (let y = 24; y < h; y += 48) for (let x = (y / 48 % 2) * 30 + 24; x < w; x += 60) { g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.stroke(); }
  }),
};
/** Chalkboard / poster texture from lines: [[text, color], ...] (first line = title) */
function boardTex(lines, { bg = '#244035', w = 1024, h = 640 } = {}) {
  return makeCanvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    lines.forEach(([txt, col], i) => { g.fillStyle = col || '#f5faf5'; g.font = i === 0 ? 'bold 86px sans-serif' : 'bold 44px sans-serif'; g.fillText(txt, 60, i === 0 ? 120 : 170 + i * 72); });
    g.strokeStyle = '#e8f0e8'; g.lineWidth = 6; g.beginPath(); g.moveTo(55, 150); g.lineTo(560, 150); g.stroke();
  });
}

// ---------- prop library ----------
/** In-world sign. Auto-sized box with label texture. Keep 3-6 per video (jokes/facts). */
function sign(parent, title, sub = '', { bg = '#fde047', fg = '#14100d', w = 0.9, h = 0.5, pos = [0, 2, -2.08], rotY = 0 } = {}) {
  const m = mesh(new THREE.BoxGeometry(w, h, 0.03), std({ map: makeLabelTex(bg, fg, title, sub) }), ...pos); m.rotation.y = rotY; parent.add(m);
  return named(m, 'sign:' + title);
}
/** Flow arrows (forces, airflow, heat, water). lanes = lateral offsets so arrows pass AROUND props. */
const ARROW_GEO_SHAFT = new THREE.BoxGeometry(0.05, 0.05, 0.24), ARROW_GEO_HEAD = new THREE.ConeGeometry(0.075, 0.13, 4);
function buildArrows(parent, n, { from, dir, len, lanes = [V()], size = 0.62, color = '#ffffff' }) {
  const mat = std({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.5 }), list = [], d = dir.clone().normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d);
  for (let i = 0; i < n; i++) {
    const g = named(new THREE.Group(), 'arrow'); g.add(new THREE.Mesh(ARROW_GEO_SHAFT, mat));
    const h = mesh(ARROW_GEO_HEAD, mat, 0, 0, 0.18); h.rotation.x = Math.PI / 2; h.rotation.y = Math.PI / 4; g.add(h);
    g.quaternion.copy(q); parent.add(g); list.push({ g, off: (i * 0.618) % 1, lat: lanes[i % lanes.length].clone() });
  }
  return {
    mat, list, from, dir: d, len,
    setColor(c) { mat.color.set(c); mat.emissive.set(c); },
    update(t, speed = 0.6, on = 1, lenScale = 1) {
      for (const a of list) {
        const u = frac(t * speed + a.off);
        a.g.position.copy(this.from).addScaledVector(this.dir, u * this.len * lenScale).add(a.lat);
        a.g.position.y += Math.sin(t * 5 + a.off * 9) * 0.015;
        a.g.scale.setScalar(Math.max(0.001, on * Math.min(1, u / 0.15, (1 - u) / 0.25)) * size);
      }
    },
  };
}
function buildFan(bodyColor = '#3b82c4', label = 'TOPAN 3000') {
  const root = named(new THREE.Group(), 'fan');
  const body = std({ color: bodyColor, roughness: 0.45 }), metal = std({ color: '#d9dde3', roughness: 0.3, metalness: 0.6 });
  root.add(mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.07, 28), body, 0, 0.035, 0));
  root.add(mesh(new THREE.BoxGeometry(0.30, 0.03, 0.10), std({ map: makeLabelTex('#fde047', '#14100d', label) }), 0, 0.085, 0.20));
  root.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.0, 14), metal, 0, 0.56, 0));
  const yaw = new THREE.Group(); yaw.position.set(0, 1.12, 0); root.add(yaw);
  const head = new THREE.Group(); yaw.add(head);
  const motorMat = std({ color: bodyColor, roughness: 0.4, emissive: '#ff6a1a', emissiveIntensity: 0 });
  const motor = mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 20), motorMat, 0, 0, -0.10); motor.rotation.x = Math.PI / 2; head.add(motor);
  head.add(mesh(new THREE.SphereGeometry(0.11, 16, 12), motorMat, 0, 0, -0.22));
  for (let i = 0; i < 4; i++) head.add(mesh(new THREE.BoxGeometry(0.235, 0.012, 0.03), std({ color: '#1f2937' }), 0, -0.045 + i * 0.03, -0.24));
  const cageMat = std({ color: '#e5e7eb', roughness: 0.35, metalness: 0.5 });
  for (const z of [0.02, 0.13]) head.add(mesh(new THREE.TorusGeometry(0.36, 0.014, 8, 40), cageMat, 0, 0, z));
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = mesh(new THREE.BoxGeometry(0.012, 0.36, 0.012), cageMat, Math.sin(a) * 0.18, Math.cos(a) * 0.18, 0.135); s.rotation.z = -a; head.add(s); }
  const badge = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 18), std({ color: '#fde047' }), 0, 0, 0.14); badge.rotation.x = Math.PI / 2; head.add(badge);
  const blades = new THREE.Group(); blades.position.z = 0.075; head.add(blades);
  const bladeMat = std({ color: '#93c5fd', roughness: 0.3, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 3; i++) { const piv = new THREE.Group(); piv.rotation.z = i / 3 * Math.PI * 2; const b = mesh(new THREE.SphereGeometry(1, 16, 10), bladeMat, 0, 0.18, 0); b.scale.set(0.11, 0.16, 0.015); b.rotation.y = 0.35; piv.add(b); blades.add(piv); }
  blades.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), body));
  castAll(root);
  return { root, yaw, head, blades, motorMat };
}
/** Vertical gauge (thermometer, level, meter). setValue(0..40 scale units). */
function buildGauge(tagText, tagBg = '#2563eb', readout = '') {
  const g = named(new THREE.Group(), 'gauge:' + tagText);
  g.add(mesh(new THREE.BoxGeometry(0.26, 0.95, 0.04), std({ map: TEX.gauge }), 0, 0.55, -0.05));
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.06, 0.24), std({ color: '#334155' }), 0, 0.03, 0));
  g.add(mesh(new THREE.BoxGeometry(0.44, 0.13, 0.02), std({ map: makeLabelTex(tagBg, '#ffffff', tagText) }), 0, 0.09, 0.125));
  g.add(markSkipNormal(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.86, 16), std({ color: '#e0f2fe', transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.1 }), 0, 0.58, 0.02)));
  g.add(mesh(new THREE.SphereGeometry(0.08, 16, 12), std({ color: '#ef4444', roughness: 0.3 }), 0, 0.12, 0.02));
  const col = mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 12), std({ color: '#ef4444', roughness: 0.3 }), 0, 0.15, 0.02); g.add(col);
  if (readout) g.add(mesh(new THREE.BoxGeometry(0.42, 0.2, 0.03), std({ map: makeLabelTex('#ffffff', '#b91c1c', readout) }), 0, 1.13, 0));
  castAll(g);
  return { root: g, setValue(c) { const h = 0.08 + (c / 40) * 0.77; col.scale.y = h; col.position.y = 0.15 + h / 2; } };
}
/** Bowl of something that melts/dissolves INSIDE its container, then drips out (no clipping). */
function buildMeltBowl(cols = ['#f9a8d4', '#fef3c7', '#7c4a2d'], poolCol = '#f3a6c3') {
  const g = named(new THREE.Group(), 'bowl');
  g.add(mesh(new THREE.CylinderGeometry(0.16, 0.10, 0.10, 22, 1, true), std({ color: '#f8fafc', roughness: 0.3, side: THREE.DoubleSide }), 0, 0.05, 0));
  const bottom = mesh(new THREE.CircleGeometry(0.10, 22), std({ color: '#e2e8f0' }), 0, 0.002, 0); bottom.rotation.x = -Math.PI / 2; g.add(bottom);
  const rim = mesh(new THREE.TorusGeometry(0.158, 0.012, 8, 28), std({ color: '#2563eb' }), 0, 0.10, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
  const pool = mesh(new THREE.CircleGeometry(1, 28), std({ color: poolCol, roughness: 0.12 }), 0, 0.02, 0); pool.rotation.x = -Math.PI / 2; g.add(pool);
  const base = [[-0.05, 0.13, 0.02], [0.05, 0.13, 0.02], [0, 0.21, -0.01]];
  const scoops = cols.map((c, i) => mesh(new THREE.SphereGeometry(0.082, 18, 14), std({ color: c, roughness: 0.55 }), ...base[i % 3])); scoops.forEach(s => g.add(s));
  const wafer = mesh(new THREE.BoxGeometry(0.04, 0.16, 0.015), std({ color: '#d9a35b' }), 0.06, 0.25, 0); wafer.rotation.z = -0.4; g.add(wafer);
  const streams = [];
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4, s = mesh(new THREE.CylinderGeometry(0.014, 0.02, 1, 8), std({ color: cols[i % cols.length], roughness: 0.2 }), Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14); s.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); s.scale.y = 0.001; g.add(s); streams.push(s); }
  const puddle = markSkipNormal(mesh(new THREE.CircleGeometry(1, 32), std({ color: poolCol, roughness: 0.12, transparent: true, opacity: 0.96, depthWrite: false }), 0.02, 0.004, 0.03)); puddle.rotation.x = -Math.PI / 2; puddle.scale.setScalar(0.001); g.add(puddle);
  const beads = []; for (let i = 0; i < 6; i++) { const d = mesh(new THREE.SphereGeometry(0.012, 8, 6), std({ color: '#e0f2fe', roughness: 0.05 })); d.visible = false; g.add(d); beads.push(d); }
  castAll(g);
  return {
    root: g,
    setMelt(m, t, condense = 0) {
      scoops.forEach((s, i) => { const k = Math.max(0.05, 1 - m * (0.95 + i * 0.02)); s.scale.set(1, k * (1 - m * 0.2), 1); s.position.y = base[i % 3][1] - m * (base[i % 3][1] - 0.05); });
      wafer.rotation.z = -0.4 - m * 0.95; wafer.position.set(0.06 - m * 0.02, 0.25 - m * 0.13, 0);
      pool.scale.setScalar(0.10 + m * 0.045); pool.position.y = 0.03 + m * 0.055;
      streams.forEach((s, i) => { const k = clamp(m * 2.2 - i * 0.25); s.scale.y = Math.max(0.001, k * 0.11); s.position.y = 0.10 - k * 0.055; });
      puddle.scale.setScalar(Math.max(0.001, clamp((m - 0.35) / 0.65) * 0.4));
      beads.forEach((d, i) => { d.visible = condense > 0.05 && m < 0.6; const u = frac(t * 0.9 + i / 6), a = i * 1.05; d.position.set(Math.cos(a) * 0.15, 0.09 - u * 0.08, Math.sin(a) * 0.15); });
    },
  };
}
function buildPlant() {
  const p = named(new THREE.Group(), 'plant');
  p.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 16), std({ color: '#c2410c' }), 0, 0.18, 0));
  for (let i = 0; i < 7; i++) { const l = mesh(new THREE.SphereGeometry(0.16, 10, 8), std({ color: i % 2 ? '#15803d' : '#22c55e' }), Math.sin(i * 2.1) * 0.15, 0.55 + (i % 3) * 0.14, Math.cos(i * 2.1) * 0.15); l.scale.set(1, 1.4, 0.6); p.add(l); }
  castAll(p); return p;
}
function buildTable(parent, { w = 2.5, d = 1.15, h = 0.88, pos = [0, 0, 0.68] } = {}) {
  const g = named(new THREE.Group(), 'table'); g.position.set(...pos); parent.add(g);
  g.add(mesh(new THREE.BoxGeometry(w, 0.10, d), std({ map: texWoodPlank, roughness: 0.6 }), 0, h, 0));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.add(mesh(new THREE.BoxGeometry(0.09, h, 0.09), std({ color: '#5c3920' }), x * (w / 2 - 0.17), h / 2, z * (d / 2 - 0.1))); addContactShadow(g, x * (w / 2 - 0.17), 0, z * (d / 2 - 0.1), 0.12); }
  return g;
}
function buildStool(parent, pos) {
  const s = named(new THREE.Group(), 'stool');
  s.add(mesh(new THREE.BoxGeometry(0.52, 0.06, 0.42), std({ map: texWoodPlank }), 0, 0.5, 0));
  for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) s.add(mesh(new THREE.BoxGeometry(0.055, 0.5, 0.055), std({ color: '#5c3920' }), x, 0.25, z));
  s.position.set(...pos); parent.add(s); return s;
}
function buildCat(parent, pos, color = '#f59e0b') {
  const cat = named(new THREE.Group(), 'cat'), m = std({ color, roughness: 0.85 });
  const body = mesh(new THREE.SphereGeometry(1, 16, 12), m); body.scale.set(0.26, 0.14, 0.15); cat.add(body);
  const head = new THREE.Group(); head.position.set(0.25, 0.06, 0.04); cat.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.11, 14, 10), m));
  for (const z of [-0.06, 0.06]) head.add(mesh(new THREE.ConeGeometry(0.04, 0.08, 4), m, 0, 0.11, z));
  head.add(mesh(new THREE.BoxGeometry(0.01, 0.012, 0.12), std({ color: '#14100d' }), 0.1, 0.02, 0));
  const tail = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.3, 8), m, -0.3, 0.02, 0.05); tail.rotation.z = 1.2; cat.add(tail);
  cat.position.set(...pos); parent.add(cat); castAll(cat);
  const home = V(...pos);
  LIFE.push((t) => { body.scale.y = 0.14 * (1 + Math.sin(t * 2.2) * 0.06); tail.rotation.z = 1.2 + Math.sin(t * 2.6) * 0.25; });
  return { root: cat, head, home, leap(t, t0, to) { const k = clamp((t - t0) / 0.7); if (k <= 0) return; cat.position.set(lerp(home.x, to.x, k), home.y + Math.sin(k * Math.PI) * 0.7 + (to.y - home.y) * k, lerp(home.z, to.z, k)); head.rotation.z = 0.6; } , reset() { cat.position.copy(home); head.rotation.z = 0; } };
}

// ---------- room dressers: one call = a set that passes the density bar ----------
/** Living room: wallpaper+wainscot, parquet, rug, window+sunbeam+dust, clock, shelf, plant, sofa(+cat), door. */
function dressLivingRoom(set, { poster = ['HEMAT LISTRIK!', 'kata Ibu, tiap hari'], door = true, cat = true } = {}) {
  buildEnclosedRoom(set, { w: 6.4, h: 4.5, d: 8.5, lowerWallMat: std({ map: TEX.wainscot }), wallMat: std({ map: TEX.wallpaper, roughness: 0.85 }), floorMat: std({ map: TEX.parquet, roughness: 0.6 }) });
  const r = mesh(new THREE.CircleGeometry(1.9, 40), std({ map: TEX.rug, roughness: 0.95 }), 0, 0.006, 0.5); r.rotation.x = -Math.PI / 2; set.add(r);
  const out = {};
  const wf = std({ color: '#f8f5ee', roughness: 0.6 }), win = named(new THREE.Group(), 'window');
  win.add(mesh(new THREE.BoxGeometry(0.06, 1.3, 1.5), std({ color: '#bfe6ff', emissive: '#a5dcff', emissiveIntensity: 0.9 })));
  for (const [y, h] of [[0.68, 0.1], [-0.68, 0.1], [0, 0.06]]) win.add(mesh(new THREE.BoxGeometry(0.12, h, 1.62), wf, 0.02, y, 0));
  for (const z of [-0.78, 0, 0.78]) win.add(mesh(new THREE.BoxGeometry(0.12, 1.42, 0.08), wf, 0.02, 0, z));
  win.position.set(-3.08, 2.3, 0.4); set.add(win);
  const cL = mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.4, 10), std({ color: '#e0745a' }), -2.98, 1.95, -0.55), cR = mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.4, 10), std({ color: '#e0745a' }), -2.98, 1.95, 1.35); set.add(cL, cR);
  const beam = markSkipNormal(mesh(new THREE.BoxGeometry(0.9, 4.2, 1.3), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.10, depthWrite: false }), -2.0, 1.4, 0.45)); beam.rotation.z = 0.95; set.add(beam);
  const dust = []; for (let i = 0; i < 26; i++) { const d = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff7d6' }))); set.add(d); dust.push(d); }
  const sun = new THREE.SpotLight('#ffe2a8', 6, 9, 0.5, 0.6); sun.position.set(-3.0, 3.2, 0.4); sun.target.position.set(-0.4, 0.9, 0.6); set.add(sun, sun.target);
  const clock = named(new THREE.Group(), 'clock');
  clock.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 32), std({ color: '#7c3aed' })).rotateX(Math.PI / 2));
  clock.add(mesh(new THREE.CircleGeometry(0.3, 32), std({ map: TEX.clock }), 0, 0, 0.035));
  const hourHand = new THREE.Group(), minHand = new THREE.Group();
  hourHand.add(mesh(new THREE.BoxGeometry(0.03, 0.16, 0.01), std({ color: '#14100d' }), 0, 0.07, 0)); minHand.add(mesh(new THREE.BoxGeometry(0.02, 0.24, 0.01), std({ color: '#dc2626' }), 0, 0.11, 0));
  hourHand.position.z = 0.045; minHand.position.z = 0.055; clock.add(hourHand, minHand); clock.position.set(-1.25, 3.05, -2.08); set.add(clock);
  if (poster) sign(set, poster[0], poster[1], { bg: '#16a34a', fg: '#ffffff', w: 0.95, h: 0.62, pos: [0.9, 2.95, -2.08] });
  set.add(mesh(new THREE.BoxGeometry(1.4, 0.05, 0.3), std({ map: texWoodPlank }), -1.3, 2.25, -1.95));
  [['#ef4444', 0.22], ['#22c55e', 0.30], ['#3b82f6', 0.26], ['#f59e0b', 0.18]].forEach(([c, h], i) => set.add(mesh(new THREE.BoxGeometry(0.1, h, 0.2), std({ color: c }), -1.85 + i * 0.13, 2.275 + h / 2, -1.95)));
  set.add(mesh(new THREE.SphereGeometry(0.11, 12, 10), std({ color: '#facc15' }), -0.85, 2.38, -1.95));
  const plant = buildPlant(); plant.position.set(-2.55, 0, -1.6); set.add(plant); addContactShadow(set, -2.55, 0, -1.6, 0.3);
  const sofa = named(new THREE.Group(), 'sofa'), sm = std({ color: '#0f766e', roughness: 0.9 });
  sofa.add(mesh(new THREE.BoxGeometry(1.7, 0.42, 0.8), sm, 0, 0.21, 0), mesh(new THREE.BoxGeometry(1.7, 0.6, 0.2), sm, 0, 0.7, -0.3), mesh(new THREE.BoxGeometry(0.2, 0.62, 0.8), sm, -0.85, 0.31, 0), mesh(new THREE.BoxGeometry(0.2, 0.62, 0.8), sm, 0.85, 0.31, 0));
  for (const x of [-0.4, 0.4]) sofa.add(mesh(new THREE.BoxGeometry(0.74, 0.12, 0.62), std({ color: '#14b8a6', roughness: 0.9 }), x, 0.48, 0.04));
  sofa.position.set(1.75, 0, -1.55); set.add(sofa); addContactShadow(set, 1.75, 0, -1.55, 0.95, 0.5);
  if (cat) out.cat = buildCat(set, [1.45, 0.67, -1.45]);
  if (door) {
    const fm = std({ color: '#5c3c24' });
    set.add(mesh(new THREE.BoxGeometry(0.16, 2.3, 0.09), fm, 3.08, 1.15, -0.78), mesh(new THREE.BoxGeometry(0.16, 2.3, 0.09), fm, 3.08, 1.15, 0.38), mesh(new THREE.BoxGeometry(0.16, 0.09, 1.25), fm, 3.08, 2.3, -0.2));
    set.add(mesh(new THREE.BoxGeometry(0.04, 2.2, 1.1), std({ color: '#3b2a20', emissive: '#2a1d14', emissiveIntensity: 0.3 }), 3.1, 1.1, -0.2));
    const piv = named(new THREE.Group(), 'door'); piv.position.set(3.05, 0, 0.33); set.add(piv);
    piv.add(mesh(new THREE.BoxGeometry(0.06, 2.2, 1.08), std({ color: '#b45309', roughness: 0.6 }), 0, 1.1, -0.54));
    piv.add(mesh(new THREE.SphereGeometry(0.04, 10, 8), std({ color: '#fde047', metalness: 0.7, roughness: 0.3 }), -0.06, 1.05, -0.98));
    out.door = piv; out.doorway = V(2.95, 0, -0.2);
  }
  recvAll(set);
  out.clockSpin = 0;
  LIFE.push((t) => {
    if (!set.visible) return;
    dust.forEach((d, i) => { const u = frac(t * 0.05 + i * 0.137); d.position.set(-2.7 + u * 2.2 + Math.sin(t + i) * 0.05, 3.0 - u * 1.9 + Math.sin(t * 0.7 + i * 2) * 0.08, (i % 5) * 0.2); });
    cL.rotation.z = Math.sin(t * 1.3) * 0.03; cR.rotation.z = Math.sin(t * 1.1 + 1) * 0.03;
    minHand.rotation.z = -(t * 0.1 + out.clockSpin); hourHand.rotation.z = -(0.9 + out.clockSpin / 12);
  });
  return out;
}
/** Lab: tile walls, LOW chalkboard (never under the HUD), light wood cabinet bench, shelves with flasks, sign, plant. */
function dressLab(set, { board = [['FAKTA', '#f5faf5']], labSign = ['LAB SAINS', 'uji mitos rumah'] } = {}) {
  buildEnclosedRoom(set, { w: 6.4, h: 4.5, d: 8.5, wallMat: std({ map: texLabWall, roughness: 0.75 }), floorMat: std({ map: texFloorTile, roughness: 0.82 }), ceilingColor: '#dce6e0' });
  set.add(mesh(new THREE.BoxGeometry(2.6, 1.6, 0.08), std({ color: '#6b4423' }), 0, 2.15, -2.06), named(mesh(new THREE.PlaneGeometry(2.45, 1.47), std({ map: boardTex(board), roughness: 0.85 }), 0, 2.15, -2.01), 'board'));
  const wood = std({ color: '#a47148' });
  set.add(named(mesh(new THREE.BoxGeometry(3.4, 0.95, 1.1), [wood, wood, wood, wood, std({ map: TEX.cabinet }), std({ map: TEX.cabinet })], 0, 0.475, 0.55), 'bench'));
  set.add(mesh(new THREE.BoxGeometry(3.5, 0.04, 1.2), std({ color: '#f1f5f9', roughness: 0.4 }), 0, 0.97, 0.55));
  set.add(mesh(new THREE.BoxGeometry(1.1, 0.05, 0.3), std({ map: texWoodPlank }), 2.1, 1.9, -1.95), mesh(new THREE.BoxGeometry(1.1, 0.05, 0.3), std({ map: texWoodPlank }), -2.1, 1.9, -1.95));
  ['#38bdf8', '#f472b6', '#a3e635', '#fbbf24', '#c084fc', '#38bdf8'].forEach((c, i) => { const x = (i < 3 ? 1.75 : -2.45) + (i % 3) * 0.32; set.add(mesh(new THREE.SphereGeometry(0.1, 14, 10), std({ color: c, roughness: 0.2 }), x, 2.03, -1.95), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), std({ color: '#e2e8f0' }), x, 2.17, -1.95)); });
  if (labSign) sign(set, labSign[0], labSign[1], { pos: [2.1, 2.55, -2.08] });
  const pl = buildPlant(); pl.position.set(2.6, 0, -1.4); set.add(pl);
  recvAll(set);
  return { benchTop: 0.99 };
}
/** Cutaway/cross-section room: dark teal walls + pedestal + layered block. layers = [[height, texture], ...] bottom->top.
 *  Internal parts that must be SEEN go on the cut face (z = depth/2 + 0.02), never inside the block. */
function dressCutaway(set, { layers, w = 2.6, depth = 1.6, label = 'POTONGAN', wall = '#1f5f6b', qaName = 'cutaway' } = {}) {
  buildEnclosedRoom(set, { w: 6.4, h: 4.5, d: 8.5, wallMat: std({ color: wall, roughness: 0.9 }), floorMat: std({ map: texFloorTile, roughness: 0.82 }), ceilingColor: '#cfe3e6' });
  set.add(mesh(new THREE.BoxGeometry(w + 0.4, 0.6, depth + 0.3), std({ color: '#334155' }), 0, 0.3, 0));
  let y = 0.6; const block = named(new THREE.Group(), 'cutaway'); set.add(block);
  for (const [h, tx, top] of layers) { const mats = [0, 1, 2, 3, 4, 5].map(i => std({ map: i === 2 && top ? top : tx })); block.add(withPos(new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), mats), 0, y + h / 2, 0)); y += h; }
  reg(qaName, block, { kind: 'area' });
  sign(set, label, '', { w: 1.2, h: 0.36, pos: [0, 0.3, depth / 2 + 0.17] });
  recvAll(set);
  return { top: y, face: depth / 2 + 0.02, block };
}

// ---------- AUTO framing: camera keys that frame subjects inside the 9:16 safe zone ----------
// Safe zone (NDC): x in [-0.84, 0.84], y in [-0.20, 0.60]  = below the HUD band, above the caption band.
// Usage in a shot key:  [seg, u, AUTO(['dodi', 'ice'], { from: [0.3, 0.35, 1], mode: 'medium' })]
//   from  = direction from the subjects toward the camera (world space, any length)
//   mode  = 'wide' (whole bodies) | 'medium' (chars from chest up) | 'close' (char heads only); props are always whole
//   pad   = >1 looser, <1 tighter ; dist = extra metres back (dolly) ; lift = raise look point (m)
// Subjects are tracked LIVE (their current positions at time t), so moving characters stay framed.
function AUTO(names, { from = [0.25, 0.3, 1], mode = 'medium', pad = 1, dist = 0, lift = 0 } = {}) { return { auto: true, names, from, mode, pad, dist, lift }; }
function subjectBox(name, mode) {
  const root = REG[name]; if (!root) { console.error('AUTO: unknown subject ' + name); return new THREE.Box3(); }
  const meshesOf = (o) => { const L = []; o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh && !SKIP_NORMAL_MESHES.includes(m) && !(m.material && m.material.visible === false)) { let ok = true; for (let p = m; p && p !== root.parent; p = p.parent) if (!p.visible) { ok = false; break; } if (ok) L.push(m); } }); return L; };
  const box = (L) => { const b = new THREE.Box3(); for (const m of L) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } return b; };
  const all = box(meshesOf(root));
  if (root.userData.qaKind !== 'char' || mode === 'wide') return all;
  const head = box(meshesOf(root.userData.qaKey));
  if (mode === 'close') return head.expandByScalar(0.06);
  const hh = head.max.y - head.min.y; all.min.y = Math.max(all.min.y, head.min.y - 1.1 * hh); all.max.y = Math.max(all.max.y, head.max.y); return all;
}
function solveFrame(k, setName) {
  const box = new THREE.Box3(); for (const n of k.names) box.union(subjectBox(n, k.mode));
  const c = box.getCenter(V()), f = V(...k.from).normalize(), fwd = f.clone().negate();
  const right = V().crossVectors(fwd, V(0, 1, 0)).normalize(), up = V().crossVectors(right, fwd);
  const tanV = Math.tan(THREE.MathUtils.degToRad(26)) * 0.97, tanH = tanV * 9 / 16;
  let D = 0.9;
  for (let i = 0; i < 8; i++) {
    const p = V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
    const x = p.dot(right), y = p.dot(up), z = p.dot(f);
    D = Math.max(D, Math.abs(x) * k.pad / (0.84 * tanH) + z, Math.abs(y) * k.pad / (0.40 * tanV) + z);
  }
  D += k.dist;
  const look = c.clone().addScaledVector(up, -0.2 * tanV * D + k.lift);
  const pos = c.clone().addScaledVector(f, D);
  const B = BOUNDS[setName]; if (B) for (let i = 0; i < 3; i++) pos.setComponent(i, clamp(pos.getComponent(i), B.min[i], B.max[i]));
  return { pos: pos.toArray(), look: look.toArray() };
}
