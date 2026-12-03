
// ============================================================
// EP TES · "KIPAS ANGIN TIDAK MENDINGINKAN UDARA" (30.0 s)
// toon-3d-story-studio: OXNEET rig + Sobel ink + spline camera
// ============================================================
function fixedSize() {
  wrap.style.width = '540px'; wrap.style.height = '960px';
  renderer.setPixelRatio(2);
  renderer.setSize(540, 960, false);
  rtWidth = 1080; rtHeight = 1920;
  colorRT.setSize(rtWidth, rtHeight); normalRT.setSize(rtWidth, rtHeight);
  sobelMat.uniforms.uRes.value.set(rtWidth, rtHeight);
  camera.aspect = 9 / 16; camera.updateProjectionMatrix();
}
fixedSize();

const DURATION = 30.0;
const SEGMENTS = [
  { s: 0.15, e: 3.70, text: "Siang bolong, Dodi nyalakan kipas angin ke es krimnya biar nggak meleleh." },
  { s: 3.85, e: 6.50, text: "Lima menit kemudian, es krimnya malah jadi genangan!" },
  { s: 6.70, e: 9.00, text: "Lho, kok bisa? Padahal kipasnya kencang banget." },
  { s: 9.30, e: 12.40, text: "Ternyata, kipas angin sama sekali tidak mendinginkan udara." },
  { s: 12.70, e: 15.20, text: "Dia cuma mendorong udara supaya mengalir lebih cepat." },
  { s: 15.50, e: 21.20, text: "Di kulit kita, angin mempercepat penguapan keringat, dan penguapan itulah yang menyerap panas tubuh." },
  { s: 21.50, e: 24.80, text: "Es krim tidak berkeringat, jadi angin hangat malah bikin dia cepat meleleh!" },
  { s: 25.10, e: 27.20, text: "Bahkan, mesin kipasnya sendiri mengeluarkan sedikit panas." },
  { s: 27.50, e: 29.70, text: "DODI! Matikan kipasnya, listrik mahal!" },
];
const SUB_CARDS = [];
for (const seg of SEGMENTS) {
  const words = seg.text.split(/\s+/);
  const totalChars = words.reduce((a, w) => a + w.length + 1, 0);
  let cursor = seg.s;
  const wt = words.map(w => { const d = (seg.e - seg.s) * ((w.length + 1) / totalChars); const o = { w, s: cursor, e: cursor + d }; cursor += d; return o; });
  for (let i = 0; i < wt.length; i += 3) {
    let chunk = wt.slice(i, i + 3);
    if (wt.length - (i + 3) === 1) { chunk = wt.slice(i, i + 4); i += 1; }
    SUB_CARDS.push({ s: chunk[0].s, e: chunk[chunk.length - 1].e, words: chunk });
  }
}
window.__SUB_CARDS = SUB_CARDS;

// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.7 }, o));
const mesh = (geo, mat, x = 0, y = 0, z = 0) => withPos(new THREE.Mesh(geo, mat), x, y, z);
const bump = (t, a, b, fade = 0.25) => clamp(Math.min((t - a) / fade, (b - t) / fade));
const frac = (x) => x - Math.floor(x);
function castAll(g) { g.traverse(o => { if (o.isMesh && !SKIP_NORMAL_MESHES.includes(o)) { o.castShadow = true; o.receiveShadow = true; } }); }

const texWallpaper = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f2d59a'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = x % 128 ? 'rgba(214,150,70,.20)' : 'rgba(255,255,255,.18)'; g.fillRect(x, 0, 30, h); }
  g.fillStyle = 'rgba(180,90,40,.35)';
  for (let y = 32; y < h; y += 96) for (let x = 47; x < w; x += 128) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
}, 3, 2);
const texWainscot = makeCanvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#9b6238'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#4d2a14'; g.lineWidth = 6;
  for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.fillStyle = 'rgba(255,220,170,.10)'; for (let x = 8; x < w; x += 64) g.fillRect(x, 10, 20, h - 20);
}, 4, 1);
const texParquet = makeCanvasTex(512, 512, (g, w, h) => {
  for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 128) {
    const off = (y / 32) % 2 ? 64 : 0, s = 120 + ((x * 3 + y * 7) % 40);
    g.fillStyle = `rgb(${s + 40},${s - 10},${s - 60})`; g.fillRect(x + off - 128, y, 128, 32); g.fillRect(x + off, y, 128, 32);
    g.strokeStyle = '#4a2c18'; g.lineWidth = 3; g.strokeRect(x + off, y, 128, 32);
  }
}, 4, 5);
const texRug = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b8343a'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = '#f4d48a'; g.lineWidth = 16; for (const r of [220, 160, 100, 40]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
});
const texClock = makeCanvasTex(256, 256, (g) => {
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.fillStyle = '#14100d'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); }
});
const texSkinTop = makeCanvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#f0bf95'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(160,90,60,.35)'; g.lineWidth = 3;
  for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo((i * 53) % w, (i * 31) % h); g.lineTo((i * 53 + 40) % w, (i * 31 + 18) % h); g.stroke(); }
});
const texDermis = makeCanvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#e58c8c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(150,30,40,.45)'; g.lineWidth = 6;
  for (let y = 30; y < h; y += 60) { g.beginPath(); for (let x = 0; x <= w; x += 16) { const yy = y + Math.sin(x * 0.05 + y) * 12; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
});
const texFat = makeCanvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#f3cf6e'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c99a2e'; g.lineWidth = 5; g.fillStyle = '#f9df8f';
  for (let y = 24; y < h; y += 48) for (let x = (y / 48 % 2) * 30 + 24; x < w; x += 60) { g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.stroke(); }
});
const texThermo = makeCanvasTex(128, 512, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#14100d'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#14100d'; g.font = 'bold 22px sans-serif';
  for (let i = 0; i <= 8; i++) { const y = 440 - i * 48; g.fillRect(84, y, 30, 4); g.fillText(String(i * 5), 80 - (i * 5 > 9 ? 30 : 18), y + 8); }
});

// ============================================================
// PROPS: FAN, WIND ARROWS, ICE CREAM, THERMOMETER
// ============================================================
function buildFan(bodyColor = '#3b82c4') {
  const root = new THREE.Group();
  const body = std({ color: bodyColor, roughness: 0.45 });
  const metal = std({ color: '#d9dde3', roughness: 0.3, metalness: 0.6 });
  root.add(mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.07, 28), body, 0, 0.035, 0));
  root.add(mesh(new THREE.BoxGeometry(0.30, 0.03, 0.10), std({ map: makeLabelTex('#fde047', '#14100d', 'TOPAN 3000') }), 0, 0.085, 0.20));
  root.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.0, 14), metal, 0, 0.56, 0));
  const head = new THREE.Group(); head.position.set(0, 1.12, 0); root.add(head);
  const motorMat = std({ color: bodyColor, roughness: 0.4, emissive: '#ff5a1a', emissiveIntensity: 0 });
  const motor = mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 20), motorMat, 0, 0, -0.10); motor.rotation.x = Math.PI / 2; head.add(motor);
  head.add(mesh(new THREE.SphereGeometry(0.11, 16, 12), motorMat, 0, 0, -0.22));
  const cageMat = std({ color: '#e5e7eb', roughness: 0.35, metalness: 0.5 });
  for (const z of [0.02, 0.13]) head.add(mesh(new THREE.TorusGeometry(0.36, 0.014, 8, 40), cageMat, 0, 0, z));
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2, s = mesh(new THREE.BoxGeometry(0.012, 0.36, 0.012), cageMat, Math.sin(a) * 0.18, Math.cos(a) * 0.18, 0.135);
    s.rotation.z = -a; head.add(s);
  }
  head.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 18), std({ color: '#fde047' }), 0, 0, 0.14)).children.at(-1).rotation.x = Math.PI / 2;
  const blades = new THREE.Group(); blades.position.z = 0.075; head.add(blades);
  const bladeMat = std({ color: '#93c5fd', roughness: 0.3, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 3; i++) {
    const piv = new THREE.Group(); piv.rotation.z = i / 3 * Math.PI * 2;
    const b = mesh(new THREE.SphereGeometry(1, 16, 10), bladeMat, 0, 0.18, 0); b.scale.set(0.11, 0.16, 0.015); b.rotation.y = 0.35;
    piv.add(b); blades.add(piv);
  }
  blades.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), body));
  castAll(root);
  return { root, head, blades, motorMat, angle: 0 };
}

const ARROW_GEO_SHAFT = new THREE.BoxGeometry(0.05, 0.05, 0.24);
const ARROW_GEO_HEAD = new THREE.ConeGeometry(0.075, 0.13, 4);
function buildArrows(parent, n, { from, dir, len, spread = 0.22, color = '#ffffff' }) {
  const mat = std({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.5 });
  const list = [];
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dir.clone().normalize());
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(ARROW_GEO_SHAFT, mat));
    const h = mesh(ARROW_GEO_HEAD, mat, 0, 0, 0.18); h.rotation.x = Math.PI / 2; h.rotation.y = Math.PI / 4; g.add(h);
    g.quaternion.copy(q); g.userData.k = 0.62; parent.add(g);
    list.push({ g, off: i / n, lat: V(Math.sin(i * 2.4) * spread, Math.cos(i * 1.7) * spread * 0.7, Math.sin(i * 3.1) * spread * 0.6) });
  }
  return {
    mat, list,
    update(t, speed = 0.6, on = 1) {
      for (const a of list) {
        const u = frac(t * speed + a.off);
        a.g.position.copy(from).addScaledVector(dir, u * len).add(a.lat);
        a.g.position.y += Math.sin(t * 5 + a.off * 9) * 0.02;
        const s = Math.max(0.001, on * Math.min(1, u / 0.15, (1 - u) / 0.2));
        a.g.scale.setScalar(s * a.g.userData.k);
      }
    },
  };
}

function buildIceCream() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.16, 0.10, 0.10, 22), std({ color: '#f8fafc', roughness: 0.3 }), 0, 0.05, 0));
  g.add(mesh(new THREE.TorusGeometry(0.155, 0.012, 8, 28), std({ color: '#2563eb' }), 0, 0.10, 0)).children.at(-1).rotation.x = Math.PI / 2;
  const scoopCols = ['#f9a8d4', '#fef3c7', '#7c4a2d'];
  const scoops = scoopCols.map((c, i) => mesh(new THREE.SphereGeometry(0.085, 18, 14), std({ color: c, roughness: 0.55 }), [-0.05, 0.05, 0][i], [0.14, 0.14, 0.22][i], [0.02, 0.02, -0.01][i]));
  scoops.forEach(s => g.add(s));
  const wafer = mesh(new THREE.BoxGeometry(0.04, 0.16, 0.015), std({ color: '#d9a35b' }), 0.06, 0.26, 0); wafer.rotation.z = -0.4; g.add(wafer);
  const puddle = markSkipNormal(mesh(new THREE.CircleGeometry(1, 32), std({ color: '#f5b8cf', roughness: 0.15, transparent: true, opacity: 0.95, depthWrite: false }), 0, 0.006, 0.05));
  puddle.rotation.x = -Math.PI / 2; puddle.scale.setScalar(0.001); g.add(puddle);
  const drips = [];
  for (let i = 0; i < 5; i++) { const d = mesh(new THREE.SphereGeometry(0.022, 10, 8), std({ color: scoopCols[i % 3] }), 0, 0, 0); d.visible = false; g.add(d); drips.push(d); }
  castAll(g);
  return {
    root: g, scoops, wafer, puddle,
    setMelt(m, t) { // 0 solid .. 1 puddle
      scoops.forEach((s, i) => { const k = Math.max(0.12, 1 - m * (0.85 + i * 0.03)); s.scale.set(1 + m * 0.4, k, 1 + m * 0.4); s.position.y = [0.14, 0.14, 0.22][i] * (1 - m * 0.55); });
      wafer.rotation.z = -0.4 - m * 0.9; wafer.position.y = 0.26 - m * 0.14;
      puddle.scale.setScalar(Math.max(0.001, m * 0.42));
      drips.forEach((d, i) => {
        d.visible = m > 0.05 && m < 0.98;
        const u = frac(t * 1.4 + i / 5), a = i * 1.3;
        d.position.set(Math.cos(a) * 0.15, 0.10 - u * 0.10, Math.sin(a) * 0.15);
      });
    },
  };
}

function buildThermometer() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.26, 0.95, 0.04), std({ map: texThermo }), 0, 0.55, -0.05));
  g.add(mesh(new THREE.BoxGeometry(0.34, 0.06, 0.2), std({ color: '#334155' }), 0, 0.03, 0));
  const tube = markSkipNormal(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.86, 16), std({ color: '#e0f2fe', transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.1 }), 0, 0.58, 0.02));
  g.add(tube);
  const bulb = mesh(new THREE.SphereGeometry(0.08, 16, 12), std({ color: '#ef4444', roughness: 0.3 }), 0, 0.12, 0.02); g.add(bulb);
  const col = mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 12), std({ color: '#ef4444', roughness: 0.3 }), 0, 0.15, 0.02); g.add(col);
  const tag = mesh(new THREE.BoxGeometry(0.42, 0.2, 0.03), std({ map: makeLabelTex('#ffffff', '#b91c1c', '32°C') }), 0, 1.13, 0); g.add(tag);
  castAll(g);
  return { root: g, col, setTemp(c) { const h = 0.08 + (c / 40) * 0.77; col.scale.y = h; col.position.y = 0.15 + h / 2; } };
}

// ============================================================
// SET 1: RUANG TENGAH SIANG BOLONG
// ============================================================
const setHome = new THREE.Group(); scene.add(setHome);
buildEnclosedRoom(setHome, {
  w: 6.4, h: 4.5, d: 8.5,
  lowerWallMat: std({ map: texWainscot, roughness: 0.7 }),
  wallMat: std({ map: texWallpaper, roughness: 0.85 }),
  floorMat: std({ map: texParquet, roughness: 0.6 }),
});
const rug = mesh(new THREE.CircleGeometry(1.9, 40), std({ map: texRug, roughness: 0.95 }), 0, 0.006, 0.5); rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true; setHome.add(rug);
// window (left wall) + sunbeam + dust
const winFrame = std({ color: '#f8f5ee', roughness: 0.6 });
const win = new THREE.Group();
win.add(mesh(new THREE.BoxGeometry(0.06, 1.3, 1.5), std({ color: '#bfe6ff', emissive: '#a5dcff', emissiveIntensity: 0.9 })));
for (const [y, h] of [[0.68, 0.1], [-0.68, 0.1], [0, 0.06]]) win.add(mesh(new THREE.BoxGeometry(0.12, h, 1.62), winFrame, 0.02, y, 0));
for (const z of [-0.78, 0, 0.78]) win.add(mesh(new THREE.BoxGeometry(0.12, 1.42, 0.08), winFrame, 0.02, 0, z));
win.position.set(-3.08, 2.3, 0.4); setHome.add(win);
const curtainL = mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.4, 10), std({ color: '#e0745a' }), -2.98, 1.95, -0.55);
const curtainR = mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.4, 10), std({ color: '#e0745a' }), -2.98, 1.95, 1.35);
setHome.add(curtainL, curtainR);
const beam = markSkipNormal(mesh(new THREE.BoxGeometry(0.9, 4.2, 1.3), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.10, depthWrite: false }), -2.0, 1.4, 0.45));
beam.rotation.z = 0.95; setHome.add(beam);
const dust = [];
for (let i = 0; i < 26; i++) { const d = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff7d6' }))); setHome.add(d); dust.push(d); }
const sunLight = new THREE.SpotLight('#ffe2a8', 6, 9, 0.5, 0.6); sunLight.position.set(-3.0, 3.2, 0.4); sunLight.target.position.set(-0.4, 0.9, 0.6); setHome.add(sunLight, sunLight.target);
// clock + poster + shelf + plant
const clock = new THREE.Group();
clock.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 32), std({ color: '#7c3aed' })).rotateX(Math.PI / 2));
clock.add(mesh(new THREE.CircleGeometry(0.3, 32), std({ map: texClock }), 0, 0, 0.035));
const hourHand = new THREE.Group(), minHand = new THREE.Group();
hourHand.add(mesh(new THREE.BoxGeometry(0.03, 0.16, 0.01), std({ color: '#14100d' }), 0, 0.07, 0));
minHand.add(mesh(new THREE.BoxGeometry(0.02, 0.24, 0.01), std({ color: '#dc2626' }), 0, 0.11, 0));
hourHand.position.z = 0.045; minHand.position.z = 0.055; clock.add(hourHand, minHand);
clock.position.set(-1.25, 3.05, -2.08); setHome.add(clock);
setHome.add(mesh(new THREE.BoxGeometry(0.95, 0.62, 0.03), std({ map: makeLabelTex('#16a34a', '#ffffff', 'HEMAT LISTRIK!', 'kata Ibu, tiap hari') }), 1.35, 2.75, -2.08));
setHome.add(mesh(new THREE.BoxGeometry(1.4, 0.05, 0.3), std({ map: texWoodPlank }), -1.3, 2.25, -1.95));
[['#ef4444', 0.22], ['#22c55e', 0.30], ['#3b82f6', 0.26], ['#f59e0b', 0.18]].forEach(([c, h], i) => setHome.add(mesh(new THREE.BoxGeometry(0.1, h, 0.2), std({ color: c }), -1.85 + i * 0.13, 2.275 + h / 2, -1.95)));
setHome.add(mesh(new THREE.SphereGeometry(0.11, 12, 10), std({ color: '#facc15' }), -0.85, 2.38, -1.95));
const plant = new THREE.Group();
plant.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 16), std({ color: '#c2410c' }), 0, 0.18, 0));
for (let i = 0; i < 7; i++) { const l = mesh(new THREE.SphereGeometry(0.16, 10, 8), std({ color: i % 2 ? '#15803d' : '#22c55e' }), Math.sin(i * 2.1) * 0.15, 0.55 + (i % 3) * 0.14, Math.cos(i * 2.1) * 0.15); l.scale.set(1, 1.4, 0.6); plant.add(l); }
plant.position.set(-2.55, 0, -1.6); setHome.add(plant); addContactShadow(setHome, -2.55, 0, -1.6, 0.3);
// sofa + cat
const sofa = new THREE.Group(), sofaMat = std({ color: '#0f766e', roughness: 0.9 });
sofa.add(mesh(new THREE.BoxGeometry(1.7, 0.42, 0.8), sofaMat, 0, 0.21, 0), mesh(new THREE.BoxGeometry(1.7, 0.6, 0.2), sofaMat, 0, 0.7, -0.3),
  mesh(new THREE.BoxGeometry(0.2, 0.62, 0.8), sofaMat, -0.85, 0.31, 0), mesh(new THREE.BoxGeometry(0.2, 0.62, 0.8), sofaMat, 0.85, 0.31, 0));
for (const x of [-0.4, 0.4]) sofa.add(mesh(new THREE.BoxGeometry(0.74, 0.12, 0.62), std({ color: '#14b8a6', roughness: 0.9 }), x, 0.48, 0.04));
sofa.position.set(1.85, 0, -1.55); setHome.add(sofa); addContactShadow(setHome, 1.85, 0, -1.55, 0.95, 0.5);
const cat = new THREE.Group(), catMat = std({ color: '#f59e0b', roughness: 0.85 });
const catBody = mesh(new THREE.SphereGeometry(1, 16, 12), catMat); catBody.scale.set(0.26, 0.14, 0.15); cat.add(catBody);
const catHead = new THREE.Group(); catHead.position.set(0.25, 0.06, 0.04); cat.add(catHead);
catHead.add(mesh(new THREE.SphereGeometry(0.11, 14, 10), catMat));
for (const z of [-0.06, 0.06]) catHead.add(mesh(new THREE.ConeGeometry(0.04, 0.08, 4), catMat, 0.0, 0.11, z));
catHead.add(mesh(new THREE.BoxGeometry(0.01, 0.012, 0.12), std({ color: '#14100d' }), 0.1, 0.02, 0));
const tail = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.3, 8), catMat, -0.3, 0.02, 0.05); tail.rotation.z = 1.2; cat.add(tail);
cat.position.set(1.55, 0.67, -1.45); setHome.add(cat); castAll(cat);
// table + stool + tent card
setHome.add(mesh(new THREE.BoxGeometry(2.5, 0.10, 1.15), std({ map: texWoodPlank, roughness: 0.6 }), 0, 0.88, 0.68));
[[-1.08, 0.2], [1.08, 0.2], [-1.08, 1.15], [1.08, 1.15]].forEach(([x, z]) => { setHome.add(mesh(new THREE.BoxGeometry(0.09, 0.88, 0.09), std({ color: '#5c3920' }), x, 0.44, z)); addContactShadow(setHome, x, 0, z, 0.12); });
const stool = new THREE.Group();
stool.add(mesh(new THREE.BoxGeometry(0.52, 0.06, 0.42), std({ map: texWoodPlank }), 0, 0.5, 0));
[[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]].forEach(([x, z]) => stool.add(mesh(new THREE.BoxGeometry(0.055, 0.5, 0.055), std({ color: '#5c3920' }), x, 0.25, z)));
stool.position.set(-0.5, 0, -0.05); setHome.add(stool);
const tent = mesh(new THREE.BoxGeometry(0.34, 0.2, 0.02), std({ map: makeLabelTex('#fff7ed', '#c2410c', 'ES KRIM', 'Rp 25.000') }), 0.15, 1.04, 0.95); tent.rotation.x = -0.25; setHome.add(tent);
setHome.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), std({ color: '#a3e635' }), 0.75, 0.99, 0.45));
setHome.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});
// fan + ice cream + arrows + characters
const homeFan = buildFan('#3b82c4');
homeFan.root.position.set(1.6, 0, 0.9); setHome.add(homeFan.root); addContactShadow(setHome, 1.6, 0, 0.9, 0.4);
const homeIce = buildIceCream(); homeIce.root.position.set(-0.3, 0.93, 0.62); setHome.add(homeIce.root); addContactShadow(setHome, -0.3, 0.93, 0.62, 0.2);
{
  const d = V(-0.3 - 1.6, 0, 0.62 - 0.9); homeFan.root.rotation.y = Math.atan2(d.x, d.z); homeFan.head.rotation.x = 0.12;
}
const homeFanHead = V(1.6, 1.12, 0.9);
const homeArrowDir = V(-0.3, 1.1, 0.62).sub(homeFanHead).normalize();
const homeArrows = buildArrows(setHome, 7, { from: homeFanHead.clone().addScaledVector(homeArrowDir, 0.25), dir: homeArrowDir, len: 1.55, spread: 0.18 });
const charDodi = buildOxneetChar({ role: 'anak', shirtTex: texShirtStripes, skin: '#f5cda4', hairColor: '#3a251c', sitting: true, heightScale: 0.94 });
charDodi.root.position.set(-0.5, 0.15, -0.05); setHome.add(charDodi.root);
const charIbu = buildOxneetChar({ role: 'ibu', shirtTex: texIbuDaster, skin: '#e8bc92', hairColor: '#2d201a', hasBun: true, heightScale: 1.06 });
charIbu.root.position.set(2.7, 0, -0.45); setHome.add(charIbu.root);
const ibuShadow = addContactShadow(setHome, 2.7, 0, -0.45, 0.34);
castAll(charDodi.root); castAll(charIbu.root);

// ============================================================
// SET 2: LAB UJI KIPAS
// ============================================================
const setLab = new THREE.Group(); setLab.visible = false; scene.add(setLab);
buildEnclosedRoom(setLab, { w: 6.4, h: 4.5, d: 8.5, wallMat: std({ map: texLabWall, roughness: 0.75 }), floorMat: std({ map: texFloorTile, roughness: 0.82 }), ceilingColor: '#dce6e0' });
const texBoard = makeCanvasTex(1024, 640, (g) => {
  g.fillStyle = '#244035'; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = '#f5faf5'; g.font = 'bold 86px sans-serif'; g.fillText('KIPAS ≠ AC', 60, 120);
  g.strokeStyle = '#e8f0e8'; g.lineWidth = 6; g.beginPath(); g.moveTo(55, 150); g.lineTo(560, 150); g.stroke();
  g.font = 'bold 44px sans-serif'; g.fillStyle = '#7dd3fc'; g.fillText('Kipas = dorong udara', 60, 250);
  g.fillStyle = '#fde047'; g.fillText('AC = buang panas', 60, 320);
  g.fillStyle = '#fca5a5'; g.fillText('Motor kipas = +panas sedikit', 60, 390);
  g.fillStyle = '#86efac'; g.fillText('Sejuk di kulit = penguapan keringat', 60, 480);
  g.strokeStyle = '#fde047'; g.lineWidth = 6; g.strokeRect(700, 190, 270, 120);
});
setLab.add(mesh(new THREE.BoxGeometry(2.6, 1.6, 0.08), std({ color: '#6b4423' }), 0, 2.45, -2.06), mesh(new THREE.PlaneGeometry(2.45, 1.47), std({ map: texBoard, roughness: 0.85 }), 0, 2.45, -2.01));
setLab.add(mesh(new THREE.BoxGeometry(3.4, 0.95, 1.1), std({ color: '#2b3036', roughness: 0.6 }), 0, 0.475, 0.55));
setLab.add(mesh(new THREE.BoxGeometry(3.5, 0.04, 1.2), std({ color: '#e2e8f0', roughness: 0.4 }), 0, 0.97, 0.55));
// shelves with flasks
setLab.add(mesh(new THREE.BoxGeometry(1.1, 0.05, 0.3), std({ map: texWoodPlank }), 2.1, 1.9, -1.95), mesh(new THREE.BoxGeometry(1.1, 0.05, 0.3), std({ map: texWoodPlank }), -2.1, 1.9, -1.95));
['#38bdf8', '#f472b6', '#a3e635', '#fbbf24', '#c084fc', '#38bdf8'].forEach((c, i) => {
  const x = (i < 3 ? 1.75 : -2.45) + (i % 3) * 0.32;
  setLab.add(mesh(new THREE.SphereGeometry(0.1, 14, 10), std({ color: c, roughness: 0.2 }), x, 2.03, -1.95), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), std({ color: '#e2e8f0' }), x, 2.17, -1.95));
});
setLab.add(mesh(new THREE.BoxGeometry(0.9, 0.5, 0.03), std({ map: makeLabelTex('#fde047', '#14100d', 'LAB SAINS', 'uji mitos rumah') }), 2.1, 2.8, -2.08));
const labPlant = plant.clone(); labPlant.position.set(2.6, 0, -1.4); setLab.add(labPlant);
setLab.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});
const labFan = buildFan('#e11d48'); labFan.root.scale.setScalar(0.62); labFan.root.position.set(-1.05, 0.99, 0.55); labFan.root.rotation.y = Math.PI / 2; setLab.add(labFan.root);
addContactShadow(setLab, -1.05, 0.99, 0.55, 0.25);
const labFanHead = V(-1.05, 0.99 + 1.12 * 0.62, 0.55);
const labArrows = buildArrows(setLab, 10, { from: labFanHead.clone().add(V(0.22, 0, 0)), dir: V(1, -0.12, 0).normalize(), len: 1.9, spread: 0.16 });
const thermo = buildThermometer(); thermo.root.position.set(0.35, 0.99, 0.55); setLab.add(thermo.root); addContactShadow(setLab, 0.35, 0.99, 0.55, 0.22);
const labIce = buildIceCream(); labIce.root.position.set(0.35, 0.99, 0.6); labIce.root.scale.setScalar(1.25); setLab.add(labIce.root);
const labIceShadow = addContactShadow(setLab, 0.35, 0.99, 0.6, 0.26);
const heatRings = [];
for (let i = 0; i < 3; i++) { const r = markSkipNormal(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 8, 30), new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0, depthWrite: false }))); setLab.add(r); heatRings.push(r); }
const charDokter = buildOxneetChar({ role: 'dokter', shirtTex: texDokterCoat, skin: '#f3caa0', hairColor: '#2c221d', hasGlasses: true, heightScale: 1.02 });
charDokter.root.position.set(1.25, 0, -0.35); charDokter.root.rotation.y = -0.35; setLab.add(charDokter.root); castAll(charDokter.root);
addContactShadow(setLab, 1.25, 0, -0.35, 0.34);

// ============================================================
// SET 3: CUTAWAY KULIT (BEDAH PENGUAPAN KERINGAT)
// ============================================================
const setSkin = new THREE.Group(); setSkin.visible = false; scene.add(setSkin);
buildEnclosedRoom(setSkin, { w: 6.4, h: 4.5, d: 8.5, wallMat: std({ color: '#1f5f6b', roughness: 0.9 }), floorMat: std({ map: texFloorTile, roughness: 0.82 }), ceilingColor: '#cfe3e6' });
setSkin.add(mesh(new THREE.BoxGeometry(3.0, 0.6, 1.9), std({ color: '#334155' }), 0, 0.3, 0));
const layers = [[0.6, 0.5, texFat], [1.1, 0.65, texDermis], [1.75, 0.15, texSkinTop]];
for (const [y, h, tx] of layers) {
  const mats = [std({ map: tx }), std({ map: tx }), std({ map: texSkinTop }), std({ map: tx }), std({ map: tx }), std({ map: tx })];
  setSkin.add(withPos(new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 1.6), mats), 0, y + h / 2, 0));
}
const PORES = [-0.75, 0.05, 0.85];
const ductMat = std({ color: '#38bdf8', roughness: 0.3 });
const drops = [], puffs = [], heats = [];
for (const px of PORES) {
  const coil = mesh(new THREE.TorusKnotGeometry(0.09, 0.03, 48, 8), ductMat, px, 1.3, 0.82); setSkin.add(coil);
  setSkin.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 10), ductMat, px, 1.6, 0.82));
  const dr = mesh(new THREE.SphereGeometry(0.075, 16, 12), std({ color: '#60c8ff', roughness: 0.05 }), px, 1.93, 0.78); setSkin.add(dr); drops.push(dr);
  for (let k = 0; k < 3; k++) { const p = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))); setSkin.add(p); puffs.push({ p, px, k }); }
  for (let k = 0; k < 4; k++) { const h = mesh(new THREE.SphereGeometry(0.035, 10, 8), std({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.5 })); setSkin.add(h); heats.push({ h, px, k }); }
}
for (let i = 0; i < 6; i++) { const hx = -1.1 + i * 0.42; const hair = mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.3, 6), std({ color: '#3a251c' }), hx, 2.03, 0.1 + (i % 2) * 0.3); hair.rotation.z = 0.3; setSkin.add(hair); }
const skinArrows = buildArrows(setSkin, 8, { from: V(-1.6, 2.15, 0.45), dir: V(1, 0.05, 0), len: 3.2, spread: 0.14 });
const lblKeringat = mesh(new THREE.BoxGeometry(0.8, 0.26, 0.03), std({ map: makeLabelTex('#38bdf8', '#0b1220', 'KERINGAT') }), -1.05, 2.55, 0.9);
const lblUap = mesh(new THREE.BoxGeometry(0.95, 0.3, 0.03), std({ map: makeLabelTex('#ffffff', '#b91c1c', 'PANAS IKUT', 'MENGUAP') }), 0.75, 3.05, 0.8);
setSkin.add(lblKeringat, lblUap);
setSkin.add(mesh(new THREE.BoxGeometry(1.2, 0.36, 0.04), std({ map: makeLabelTex('#fde047', '#14100d', 'POTONGAN KULIT') }), 0, 0.3, 0.97));
setSkin.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});

// ============================================================
// SHOTS + CAMERA (spline-free per shot: eased keys + creep + handheld)
// ============================================================
const P = (x, y, z) => [x, y, z];
const SHOTS = [
  { set: 'HOME', t0: 0.0, keys: [[0.0, P(-0.2, 2.0, 4.4), P(-0.2, 1.15, 0.4)], [1.0, P(0.3, 1.75, 3.6), P(0.2, 1.15, 0.5)], [2.0, P(1.0, 1.55, 3.0), P(0.7, 1.1, 0.6)]] },
  { set: 'HOME', t0: 2.0, keys: [[2.0, P(2.35, 1.5, 2.0), P(-0.3, 1.0, 0.6)], [2.9, P(1.7, 1.32, 1.8), P(-0.3, 1.0, 0.6)], [3.8, P(0.7, 1.22, 1.75), P(-0.35, 1.02, 0.55)]] },
  { set: 'HOME', t0: 3.8, keys: [[3.8, P(-1.05, 2.85, -0.85), P(-1.25, 3.0, -2.08)], [4.85, P(-1.15, 2.95, -1.3), P(-1.25, 3.02, -2.08)], [5.35, P(-0.2, 1.55, 2.0), P(-0.35, 1.0, 0.55), 'easeOut'], [6.6, P(-0.3, 1.42, 1.55), P(-0.4, 1.05, 0.4)]] },
  { set: 'HOME', t0: 6.6, keys: [[6.6, P(-1.5, 1.65, 2.5), P(-0.4, 1.25, 0.2)], [7.9, P(0.3, 1.75, 2.95), P(0.4, 1.25, 0.4)], [9.2, P(2.35, 1.45, 2.3), P(1.6, 1.12, 0.9)]] },
  { set: 'LAB', t0: 9.2, keys: [[9.2, P(-0.2, 2.1, 4.4), P(-0.2, 1.45, 0.4)], [10.8, P(0.1, 1.75, 3.1), P(0.2, 1.45, 0.5)], [12.6, P(0.45, 1.6, 1.95), P(0.35, 1.5, 0.55)]] },
  { set: 'LAB', t0: 12.6, keys: [[12.6, P(-1.4, 1.95, 2.3), P(-0.7, 1.55, 0.55)], [14.0, P(-0.3, 1.75, 2.4), P(0.2, 1.5, 0.55)], [15.4, P(0.8, 1.95, 2.9), P(0.5, 1.45, 0.4)]] },
  { set: 'SKIN', t0: 15.4, keys: [[15.4, P(0.0, 3.4, 4.6), P(0, 1.5, 0)], [16.8, P(0.7, 2.0, 3.3), P(0, 1.55, 0.8)], [18.4, P(0.3, 1.95, 2.2), P(0.05, 1.75, 0.8)], [19.9, P(-0.5, 2.5, 2.8), P(0, 2.3, 0.8)], [21.4, P(-0.9, 2.9, 3.6), P(0, 2.2, 0.6)]] },
  { set: 'LAB', t0: 21.4, keys: [[21.4, P(0.95, 1.45, 1.9), P(0.35, 1.1, 0.6)], [23.0, P(0.15, 1.35, 1.65), P(0.35, 1.08, 0.6)], [25.0, P(1.35, 1.85, 2.6), P(0.85, 1.4, 0.0)]] },
  { set: 'LAB', t0: 25.0, keys: [[25.0, P(-1.95, 1.95, 1.35), P(-1.1, 1.66, 0.55)], [26.2, P(-1.65, 1.8, 1.05), P(-1.12, 1.66, 0.55)], [27.4, P(-1.4, 1.85, 1.3), P(-1.1, 1.62, 0.55)]] },
  { set: 'HOME', t0: 27.4, keys: [[27.4, P(0.45, 1.8, 3.7), P(0.5, 1.3, 0.0)], [28.6, P(0.3, 1.68, 3.15), P(0.35, 1.35, -0.1)], [30.0, P(0.1, 1.72, 3.4), P(0.2, 1.35, -0.1)]] },
];
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; }
function camFor(shot, t) {
  const K = shot.keys; let a = K[0], b = K[K.length - 1], u = 1;
  if (t <= K[0][0]) { a = b = K[0]; u = 0; }
  else for (let i = 0; i < K.length - 1; i++) if (t >= K[i][0] && t <= K[i + 1][0]) { a = K[i]; b = K[i + 1]; u = (t - a[0]) / (b[0] - a[0]); break; }
  const e = M[b[3] || 'smooth'](u);
  const pos = a[1].map((v, i) => lerp(v, b[1][i], e)), look = a[2].map((v, i) => lerp(v, b[2][i], e));
  return { pos, look };
}

// ============================================================
// DIRECTOR
// ============================================================
const $ = (id) => document.getElementById(id);
const sceneBadge = $('scene-badge'), hud = $('science-hud'), hudPill = $('hud-pill'), hudMetric = $('hud-metric'), hudVal = $('hud-val'), barFill = $('bar-fill'), stamp = $('stamp'), subText = $('sub-text');
function setHud(op, pill, metric, val, bar) { hud.style.opacity = op; hud.style.transform = `translateY(${(1 - op) * -10}px)`; if (op > 0) { hudPill.textContent = pill; hudMetric.textContent = metric; hudVal.textContent = val; barFill.style.width = bar + '%'; } }
const tmp = new THREE.Vector3();

function updateScene(t) {
  const shot = shotAt(t), set = shot.set;
  setHome.visible = set === 'HOME'; setLab.visible = set === 'LAB'; setSkin.visible = set === 'SKIN';
  const breathe = Math.sin(t * 3.5) * 0.012;
  sceneBadge.textContent = { HOME: 'SET 1 · RUANG TENGAH', LAB: 'SET 2 · LAB UJI KIPAS', SKIN: 'SET 3 · BEDAH KULIT' }[set];
  setHud(0); stamp.style.opacity = 0; let shake = 0;

  if (set === 'HOME') {
    // living environment
    dust.forEach((d, i) => { const u = frac(t * 0.05 + i * 0.137); d.position.set(-2.7 + u * 2.2 + Math.sin(t + i) * 0.05, 3.0 - u * 1.9 + Math.sin(t * 0.7 + i * 2) * 0.08, 0.0 + (i % 5) * 0.2); });
    catBody.scale.y = 0.14 * (1 + Math.sin(t * 2.2) * 0.06); tail.rotation.z = 1.2 + Math.sin(t * 2.6) * 0.25;
    const clockSpin = t >= 3.85 && t < 4.9 ? (t - 3.85) * 30 : t >= 4.9 ? 31.5 : 0;
    minHand.rotation.z = -(t * 0.1 + clockSpin); hourHand.rotation.z = -(0.9 + clockSpin / 12);
    curtainL.rotation.z = Math.sin(t * 1.3) * 0.03; curtainR.rotation.z = Math.sin(t * 1.1 + 1) * 0.03;
    // fan speed
    let fs = t < 0.7 ? 0 : t < 1.5 ? (t - 0.7) / 0.8 : 1;
    if (t >= 7.9 && t < 27.4) fs = 1.35;
    if (t >= 28.8) fs = Math.max(0, 1.35 * (1 - (t - 28.8) / 1.0));
    homeFan.angle += 0; homeFan.blades.rotation.z = -(t < 0.7 ? 0 : (t - 0.7) * 22 * Math.min(1, fs + 0.2));
    if (t >= 28.8) homeFan.blades.rotation.z = -((28.1) * 22 + (t - 28.8) * 22 * (1 - (t - 28.8) / 2));
    homeArrows.update(t, 0.75 * fs, fs > 0.05 ? Math.min(1, fs) : 0);
    // ice cream melt
    const melt = clamp((t - 4.5) / 1.8);
    homeIce.setMelt(M.smooth(melt), t);
    // characters
    charDodi.root.position.y = 0.15 + breathe;
    charDodi.armL.rotation.z = 0; charDodi.armR.rotation.z = 0.2;
    charDodi.headPivot.rotation.y = 0; charDodi.headPivot.rotation.z = Math.sin(t * 1.7) * 0.04;
    charIbu.root.visible = t >= 27.4; ibuShadow.visible = t >= 27.4;
    if (t < 2.0) {
      charDodi.setExpr(t < 0.6 ? 'deadpan' : 'big_grin', { sweat: true });
      charDodi.armR.rotation.z = t < 0.5 ? 0.2 : 1.45 + Math.sin(t * 9) * 0.06;
      charDodi.headPivot.rotation.y = 0.35;
      setHud(clamp((t - 0.3) / 0.25), 'SIANG BOLONG', 'Suhu ruang tengah', '32°C', 80);
    } else if (t < 3.8) {
      charDodi.setExpr('happy_arcs'); charDodi.armL.rotation.z = -0.9 + Math.sin(t * 7) * 0.1; charDodi.armR.rotation.z = 0.9 - Math.sin(t * 7) * 0.1;
      charDodi.headPivot.rotation.y = 0.2;
      setHud(1, 'MISI: ES KRIM AMAN', 'Kipas diarahkan ke es krim', 'ON', 100);
    } else if (t < 6.6) {
      charDodi.setExpr(t < 5.2 ? 'skeptic' : 'shock', { sweat: t >= 5.2, dread: t >= 5.4 });
      charDodi.armL.rotation.z = t >= 5.2 ? -1.7 : 0; charDodi.armR.rotation.z = t >= 5.2 ? 1.7 : 0.2;
      setHud(1, t < 4.9 ? '+5 MENIT' : 'STATUS ES KRIM', t < 4.9 ? 'Jam berputar...' : 'Bentuk es krim', t < 4.9 ? '12:05' : 'CAIR!', 100 - melt * 95);
    } else if (t < 27.4) {
      charDodi.setExpr(t < 7.9 ? 'skeptic' : 'angry', { sweat: true });
      charDodi.armR.rotation.z = t < 7.9 ? 0.4 : 1.4 + Math.sin(t * 16) * 0.12; // nunjuk-nunjuk kipas
      charDodi.headPivot.rotation.y = t < 7.9 ? Math.sin(t * 6) * 0.25 : 0.45;
      setHud(t < 7.9 ? 0 : 1, 'KECEPATAN KIPAS', 'Mode: TOPAN', 'MAX', 100);
    } else {
      // Ibu masuk, marah
      const walk = clamp((t - 27.4) / 0.7);
      const ix = lerp(2.7, 1.05, M.easeOut(walk));
      charIbu.root.position.set(ix, Math.abs(Math.sin(walk * Math.PI * 3)) * 0.05 * (1 - walk), -0.45); ibuShadow.position.x = ix;
      charIbu.root.rotation.y = -0.35;
      const mad = t >= 27.9;
      charIbu.setExpr(mad ? 'rage' : 'angry', { vein: true, steam: mad });
      charIbu.armR.rotation.z = mad ? 1.9 + Math.sin(t * 26) * 0.35 : 0.3;
      charIbu.armL.rotation.z = mad ? -0.6 : 0;
      charIbu.fxSteamL.position.y = 0.42 + ((t * 2.4) % 0.18); charIbu.fxSteamR.position.y = 0.44 + (((t + 0.3) * 2.4) % 0.18);
      charDodi.setExpr(t < 27.8 ? 'skeptic' : 'shock', { sweat: true, dread: t >= 27.8 });
      charDodi.headPivot.rotation.y = 0.5; charDodi.armL.rotation.z = -0.3; charDodi.armR.rotation.z = t >= 28.6 ? 1.2 : 0.3;
      catHead.rotation.z = t >= 27.9 ? 0.6 : 0; catHead.position.y = t >= 27.9 ? 0.14 : 0.06;
      shake = t >= 27.9 && t < 29.2 ? 1 : 0;
    }
  }

  if (set === 'LAB') {
    charDokter.root.position.y = breathe * 0.5;
    charDokter.headPivot.rotation.y = Math.sin(t * 2.4) * 0.12;
    labFan.blades.rotation.z = -t * 26;
    const isIce = t >= 21.4 && t < 25.0;
    thermo.root.visible = !isIce; labIce.root.visible = isIce; labIceShadow.visible = isIce;
    const sp = t >= 12.6 && t < 15.4 ? 1.25 : 0.7;
    labArrows.update(t, sp, 1);
    const warm = isIce ? 1 : t >= 25.0 ? 0.6 : 0;
    labArrows.mat.color.set('#ffffff').lerp(new THREE.Color('#fb923c'), warm); labArrows.mat.emissive.copy(labArrows.mat.color);
    thermo.setTemp(32 + Math.sin(t * 9) * 0.25);
    labFan.motorMat.emissiveIntensity = t >= 25.0 ? clamp((t - 25.2) / 0.8) * 0.9 : 0;
    heatRings.forEach((r, i) => {
      const u = frac(t * 0.8 + i / 3); r.position.set(labFanHead.x - 0.12, labFanHead.y + 0.05 + u * 0.35, labFanHead.z);
      r.rotation.x = Math.PI / 2; r.scale.setScalar(1 + u * 1.6); r.material.opacity = t >= 25.0 ? (1 - u) * 0.9 : 0;
    });
    if (t < 12.6) {
      charDokter.setExpr(t < 11.2 ? 'big_grin' : 'skeptic'); charDokter.armL.rotation.z = -1.1 + Math.sin(t * 8) * 0.12; charDokter.armR.rotation.z = 0.2;
      const bf = clamp((t - 9.6) / 1.2);
      setHud(clamp((t - 9.3) / 0.25), 'UJI SUHU DEPAN KIPAS', t < 10.8 ? 'Sebelum kipas menyala' : 'Sesudah kipas menyala', '32°C', 80);
      stamp.style.opacity = bump(t, 11.25, 12.55, 0.12); $('stamp-text').textContent = 'SUHU TETAP 32°C!';
      stamp.style.transform = `scale(${1 + Math.max(0, 0.6 - (t - 11.25) * 4)}) rotate(-8deg)`;
    } else if (t < 15.4) {
      charDokter.setExpr('happy_arcs'); charDokter.armL.rotation.z = -1.6; charDokter.armR.rotation.z = 0.3 + Math.sin(t * 6) * 0.2;
      setHud(1, 'KIPAS = PENDORONG UDARA', 'Kecepatan aliran udara', 'NGEBUT', 55 + 45 * clamp((t - 12.8) / 1.2));
    } else if (t < 25.0) {
      labIce.setMelt(M.smooth(clamp((t - 21.9) / 2.6)), t);
      charDokter.setExpr(t < 23.4 ? 'skeptic' : 'shock', { sweat: t >= 23.4 }); charDokter.armL.rotation.z = t < 23.4 ? -1.2 : -1.8; charDokter.armR.rotation.z = t < 23.4 ? 0.2 : 1.8;
      setHud(1, 'ES KRIM TAK BERKERINGAT', 'Udara 32°C menabrak es krim -4°C', 'MELELEH', 30 + 70 * clamp((t - 21.9) / 2.6));
    } else {
      charDokter.setExpr('deadpan', { sweat: true }); charDokter.armL.rotation.z = -0.3; charDokter.armR.rotation.z = 0.2;
      setHud(1, 'MOTOR KIPAS', 'Motor listrik membuang sedikit panas', '+PANAS', 20 + 50 * clamp((t - 25.2) / 1.2));
    }
  }

  if (set === 'SKIN') {
    skinArrows.update(t, 0.55, clamp((t - 15.6) / 0.4));
    const sweatIn = clamp((t - 15.9) / 0.7);
    drops.forEach((d, i) => { const pulse = 1 + Math.sin(t * 4 + i) * 0.06; const evap = t > 17.3 ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3 + i)) : 1; d.scale.setScalar(Math.max(0.001, sweatIn * pulse * evap)); });
    puffs.forEach(({ p, px, k }) => {
      const u = frac(t * 0.45 + k / 3 + px), on = clamp((t - 17.3) / 0.5);
      p.position.set(px + 0.6 * u * 0.9 + Math.sin(u * 6 + k) * 0.06, 2.0 + u * 1.4, 0.78); p.scale.setScalar(0.6 + u * 1.4); p.material.opacity = on * Math.min(1, (1 - u) * 1.6) * 0.95;
    });
    heats.forEach(({ h, px, k }) => {
      const u = frac(t * 0.5 + k / 4), on = clamp((t - 18.6) / 0.4);
      // panas naik dari dermis lewat saluran, lalu terbawa uap
      const y = u < 0.45 ? 1.25 + u / 0.45 * 0.68 : 1.93 + (u - 0.45) / 0.55 * 1.2;
      const x = px + (u < 0.45 ? 0 : (u - 0.45) * 0.9);
      h.position.set(x, y, 0.86); h.scale.setScalar(Math.max(0.001, on * (u < 0.9 ? 1 : (1 - u) * 10)));
    });
    lblKeringat.scale.setScalar(Math.max(0.001, M.back(clamp((t - 16.0) / 0.35))));
    lblUap.scale.setScalar(Math.max(0.001, M.back(clamp((t - 18.6) / 0.35))));
    const cool = clamp((t - 18.6) / 2.4);
    setHud(1, t < 17.3 ? 'BEDAH KULIT' : 'PENGUAPAN = MENYERAP PANAS', 'Suhu permukaan kulit', (36 - cool * 2).toFixed(1) + '°C', 90 - cool * 35);
  }

  // camera: eased keys + creep + handheld + impact shake
  const c = camFor(shot, t);
  const creep = 1 - 0.0012 * (t - shot.t0) * 30 * 0.15 * 0.5;
  camera.fov = 52 * creep; camera.updateProjectionMatrix();
  const hx = Math.sin(t * 1.31) * 0.012 + Math.sin(t * 2.7) * 0.006, hy = Math.sin(t * 1.73 + 1) * 0.01;
  const sk = shake ? (Math.sin(t * 61) * 0.05 + Math.sin(t * 47) * 0.03) : 0;
  camera.position.set(c.pos[0] + hx + sk, c.pos[1] + hy + sk * 0.6, c.pos[2]);
  camera.lookAt(c.look[0], c.look[1], c.look[2]);
  camera.rotateZ(Math.sin(t * 0.9) * 0.012 + sk * 0.3);

  // karaoke captions
  let card = null; for (const cc of SUB_CARDS) if (t >= cc.s - 0.04 && t <= cc.e + 0.14) { card = cc; break; }
  subText.innerHTML = card ? card.words.map(w => `<span class="w${t >= w.s - 0.04 && t <= w.e + 0.05 ? ' hi' : ''}">${w.w}</span>`).join('') : '';
}

function renderFrame() {
  scene.overrideMaterial = null;
  renderer.setRenderTarget(colorRT); renderer.render(scene, camera);
  const prev = SKIP_NORMAL_MESHES.map(m => m.visible);
  SKIP_NORMAL_MESHES.forEach(m => m.visible = false);
  scene.overrideMaterial = normalOverrideMat;
  renderer.setRenderTarget(normalRT); renderer.render(scene, camera);
  scene.overrideMaterial = null;
  SKIP_NORMAL_MESHES.forEach((m, i) => m.visible = prev[i]);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}
window.renderAt = (t) => { updateScene(t); renderFrame(); return true; };
window.__ready = true;
if (!location.search.includes('render')) {
  const t0 = performance.now();
  (function loop() { requestAnimationFrame(loop); window.renderAt(((performance.now() - t0) / 1000) % DURATION); })();
}
</script>
</body>
</html>
