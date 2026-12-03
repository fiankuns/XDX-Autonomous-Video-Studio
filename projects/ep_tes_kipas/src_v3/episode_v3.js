
// ============================================================
// EP TES v3 · "KIPAS ANGIN TIDAK MENDINGINKAN UDARA" (~69.5 s)
// toon-3d-story-studio: OXNEET rig + Sobel ink + data-driven shot timing
// Timing: every shot/action is anchored to a narration segment (SEG[i]),
// so swapping the planned timings for real voice timings only needs SEG edits.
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
// brighter, friendlier character light: fill light riding on the camera
scene.add(camera);
const camFill = new THREE.PointLight('#fff3e2', 3.2, 0, 1); camFill.position.set(0.3, 0.4, 0); camera.add(camFill);

const SEG = window.__SEG || [
  { s: 0.10, e: 5.40, text: "Siang bolong, Dodi menyalakan kipas angin ke arah es krimnya, biar nggak meleleh." },
  { s: 5.72, e: 8.96, text: "Lima menit kemudian, es krimnya malah jadi genangan!" },
  { s: 9.27, e: 12.60, text: "Lho, kok bisa? Padahal kipasnya sudah mode topan." },
  { s: 12.92, e: 16.15, text: "Ternyata, kipas angin sama sekali tidak mendinginkan udara." },
  { s: 16.47, e: 23.27, text: "Coba kita ukur. Sebelum kipas menyala, tiga puluh dua derajat. Sesudah menyala? Tetap tiga puluh dua derajat." },
  { s: 23.59, e: 26.67, text: "Kipas cuma mendorong udara supaya mengalir lebih cepat." },
  { s: 26.99, e: 29.55, text: "Terus, kenapa badan kita terasa sejuk?" },
  { s: 29.87, e: 32.56, text: "Di kulit kita ada jutaan kelenjar keringat." },
  { s: 32.88, e: 37.65, text: "Angin mempercepat penguapan keringat, dan penguapan itulah yang menyedot panas dari tubuh." },
  { s: 37.97, e: 41.20, text: "Jadi yang didinginkan kipas itu kamu, bukan ruangannya." },
  { s: 41.52, e: 43.60, text: "Masalahnya, es krim tidak berkeringat." },
  { s: 43.92, e: 52.30, text: "Udara hangat terus menabrak es krim yang jauh lebih dingin, jadi angin malah mengantar panas, dan es krim meleleh lebih cepat!" },
  { s: 52.62, e: 55.47, text: "Bahkan, motor kipasnya sendiri mengeluarkan sedikit panas." },
  { s: 55.79, e: 59.79, text: "Makanya, kipas yang menyala di ruangan kosong cuma buang-buang listrik." },
  { s: 60.11, e: 65.90, text: "Dan ternyata, ada satu orang di rumah yang sudah tahu fakta ini dari dulu..." },
  { s: 66.22, e: 68.14, text: "DODI! Kipasnya matikan! Listrik mahal!" },
];
const DURATION = SEG[SEG.length - 1].e + 1.35;
window.__DURATION = DURATION;
// segment-relative helpers: S(i,u) = time at fraction u of segment i ; U(i,t) = fraction of segment i at time t
const S = (i, u = 0) => SEG[i].s + (SEG[i].e - SEG[i].s) * u;
const U = (i, t) => (t - SEG[i].s) / (SEG[i].e - SEG[i].s);

const SUB_CARDS = [];
for (const seg of SEG) {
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

// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.7 }, o));
const mesh = (geo, mat, x = 0, y = 0, z = 0) => withPos(new THREE.Mesh(geo, mat), x, y, z);
const bump = (t, a, b, fade = 0.25) => clamp(Math.min((t - a) / fade, (b - t) / fade));
const frac = (x) => x - Math.floor(x);
const castAll = (g) => g.traverse(o => { if (o.isMesh && !SKIP_NORMAL_MESHES.includes(o)) { o.castShadow = true; o.receiveShadow = true; } });
const recvAll = (g) => g.traverse(o => { if (o.isMesh) o.receiveShadow = true; });

// ---------- extra faces: blink + talk (acting layer) ----------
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
/** act(): expression + blink + talk-flap, keeps rage tint during flaps */
function act(ch, t, mood, fx = {}, { seed = 1, talk = false, red = false } = {}) {
  let m = mood;
  const per = 2.3 + (seed * 0.37) % 1.4, ph = frac((t + seed * 0.71) / per) * per;
  if (talk && frac(t * 6.2 + seed * 0.3) < 0.45) m = 'talk';
  if (ph < 0.11 && mood !== 'shock' && mood !== 'rage') m = 'blink';
  ch.setExpr(m, fx);
  if (red || mood === 'rage') ch.headPivot.children[0].material.color.copy(RAGE_SKIN);
}

// ---------- textures ----------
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
const texRug = makeCanvasTex(512, 512, (g) => {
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
  g.fillStyle = 'rgba(110,60,40,.55)'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 57) % h, 3, 0, 7); g.fill(); } // pori-pori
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
const texCabinet = makeCanvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#c7a070'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#6b4423'; g.lineWidth = 8;
  for (let x = 0; x < w; x += 128) { g.strokeRect(x + 10, 14, 108, h - 28); g.fillStyle = '#e2e8f0'; g.fillRect(x + 50, 40, 28, 10); }
}, 2, 1);

// ============================================================
// PROPS
// ============================================================
function buildFan(bodyColor = '#3b82c4') {
  const root = new THREE.Group();
  const body = std({ color: bodyColor, roughness: 0.45 });
  const metal = std({ color: '#d9dde3', roughness: 0.3, metalness: 0.6 });
  root.add(mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.07, 28), body, 0, 0.035, 0));
  root.add(mesh(new THREE.BoxGeometry(0.30, 0.03, 0.10), std({ map: makeLabelTex('#fde047', '#14100d', 'TOPAN 3000') }), 0, 0.085, 0.20));
  root.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.0, 14), metal, 0, 0.56, 0));
  const yaw = new THREE.Group(); yaw.position.set(0, 1.12, 0); root.add(yaw);
  const head = new THREE.Group(); yaw.add(head);
  const motorMat = std({ color: bodyColor, roughness: 0.4, emissive: '#ff6a1a', emissiveIntensity: 0 });
  const motor = mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 20), motorMat, 0, 0, -0.10); motor.rotation.x = Math.PI / 2; head.add(motor);
  head.add(mesh(new THREE.SphereGeometry(0.11, 16, 12), motorMat, 0, 0, -0.22));
  for (let i = 0; i < 4; i++) head.add(mesh(new THREE.BoxGeometry(0.235, 0.012, 0.03), std({ color: '#1f2937' }), 0, -0.045 + i * 0.03, -0.24)); // kisi-kisi motor
  const cageMat = std({ color: '#e5e7eb', roughness: 0.35, metalness: 0.5 });
  for (const z of [0.02, 0.13]) head.add(mesh(new THREE.TorusGeometry(0.36, 0.014, 8, 40), cageMat, 0, 0, z));
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2, s = mesh(new THREE.BoxGeometry(0.012, 0.36, 0.012), cageMat, Math.sin(a) * 0.18, Math.cos(a) * 0.18, 0.135);
    s.rotation.z = -a; head.add(s);
  }
  const badge = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 18), std({ color: '#fde047' }), 0, 0, 0.14); badge.rotation.x = Math.PI / 2; head.add(badge);
  const blades = new THREE.Group(); blades.position.z = 0.075; head.add(blades);
  const bladeMat = std({ color: '#93c5fd', roughness: 0.3, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 3; i++) {
    const piv = new THREE.Group(); piv.rotation.z = i / 3 * Math.PI * 2;
    const b = mesh(new THREE.SphereGeometry(1, 16, 10), bladeMat, 0, 0.18, 0); b.scale.set(0.11, 0.16, 0.015); b.rotation.y = 0.35;
    piv.add(b); blades.add(piv);
  }
  blades.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), body));
  castAll(root);
  return { root, yaw, head, blades, motorMat, spin: 0 };
}

const ARROW_GEO_SHAFT = new THREE.BoxGeometry(0.05, 0.05, 0.24);
const ARROW_GEO_HEAD = new THREE.ConeGeometry(0.075, 0.13, 4);
/** Flow arrows. lanes: explicit lateral offsets (keeps arrows AROUND props instead of through them) */
function buildArrows(parent, n, { from, dir, len, lanes, size = 0.62, color = '#ffffff' }) {
  const mat = std({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.5 });
  const list = [];
  const d = dir.clone().normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d);
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(ARROW_GEO_SHAFT, mat));
    const h = mesh(ARROW_GEO_HEAD, mat, 0, 0, 0.18); h.rotation.x = Math.PI / 2; h.rotation.y = Math.PI / 4; g.add(h);
    g.quaternion.copy(q); parent.add(g);
    list.push({ g, off: (i * 0.618) % 1, lat: lanes[i % lanes.length].clone() });
  }
  return {
    mat, list, from, dir: d, len,
    update(t, speed = 0.6, on = 1, lenScale = 1) {
      for (const a of list) {
        const u = frac(t * speed + a.off);
        a.g.position.copy(this.from).addScaledVector(this.dir, u * this.len * lenScale).add(a.lat);
        a.g.position.y += Math.sin(t * 5 + a.off * 9) * 0.015;
        const s = Math.max(0.001, on * Math.min(1, u / 0.15, (1 - u) / 0.25));
        a.g.scale.setScalar(s * size);
      }
    },
  };
}

function buildIceCream() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.16, 0.10, 0.10, 22, 1, true), std({ color: '#f8fafc', roughness: 0.3, side: THREE.DoubleSide }), 0, 0.05, 0));
  g.add(mesh(new THREE.CircleGeometry(0.10, 22), std({ color: '#e2e8f0' }), 0, 0.002, 0)).children.at(-1).rotation.x = -Math.PI / 2;
  const rim = mesh(new THREE.TorusGeometry(0.158, 0.012, 8, 28), std({ color: '#2563eb' }), 0, 0.10, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
  // melted pool INSIDE the bowl: rises as scoops sink (no clipping through walls)
  const pool = mesh(new THREE.CircleGeometry(1, 28), std({ color: '#f3a6c3', roughness: 0.12 }), 0, 0.02, 0); pool.rotation.x = -Math.PI / 2; g.add(pool);
  const scoopCols = ['#f9a8d4', '#fef3c7', '#7c4a2d'];
  const base = [[-0.05, 0.13, 0.02], [0.05, 0.13, 0.02], [0, 0.21, -0.01]];
  const scoops = scoopCols.map((c, i) => mesh(new THREE.SphereGeometry(0.082, 18, 14), std({ color: c, roughness: 0.55 }), ...base[i]));
  scoops.forEach(s => g.add(s));
  const wafer = mesh(new THREE.BoxGeometry(0.04, 0.16, 0.015), std({ color: '#d9a35b' }), 0.06, 0.25, 0); wafer.rotation.z = -0.4; g.add(wafer);
  // drip streams running down the OUTSIDE of the bowl + table puddle
  const streams = [];
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.4, s = mesh(new THREE.CylinderGeometry(0.014, 0.02, 1, 8), std({ color: scoopCols[i % 3], roughness: 0.2 }), Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14);
    s.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); s.scale.y = 0.001; g.add(s); streams.push(s);
  }
  const puddle = markSkipNormal(mesh(new THREE.CircleGeometry(1, 32), std({ color: '#f5b8cf', roughness: 0.12, transparent: true, opacity: 0.96, depthWrite: false }), 0.02, 0.004, 0.03));
  puddle.rotation.x = -Math.PI / 2; puddle.scale.setScalar(0.001); g.add(puddle);
  const sweat = [];
  for (let i = 0; i < 6; i++) { const d = mesh(new THREE.SphereGeometry(0.012, 8, 6), std({ color: '#e0f2fe', roughness: 0.05 })); d.visible = false; g.add(d); sweat.push(d); }
  castAll(g);
  return {
    root: g, scoops, puddle,
    setMelt(m, t, drip = 0) { // m: 0 solid .. 1 puddle ; drip: early condensation drops
      scoops.forEach((s, i) => {
        const k = Math.max(0.05, 1 - m * (0.95 + i * 0.02));
        s.scale.set(1, k * (1 - m * 0.2), 1); // never wider than the bowl
        s.position.y = base[i][1] - m * (base[i][1] - 0.05) - Math.sin(t * 3 + i) * 0.002 * m;
      });
      wafer.rotation.z = -0.4 - m * 0.95; wafer.position.set(0.06 - m * 0.02, 0.25 - m * 0.13, 0);
      pool.scale.setScalar(0.10 + m * 0.045); pool.position.y = 0.03 + m * 0.055;
      streams.forEach((s, i) => { const k = clamp(m * 2.2 - i * 0.25); s.scale.y = Math.max(0.001, k * 0.11); s.position.y = 0.10 - k * 0.055; });
      puddle.scale.setScalar(Math.max(0.001, clamp((m - 0.35) / 0.65) * 0.4));
      sweat.forEach((d, i) => {
        d.visible = drip > 0.05 && m < 0.6;
        const u = frac(t * 0.9 + i / 6), a = i * 1.05;
        d.position.set(Math.cos(a) * 0.15, 0.09 - u * 0.08, Math.sin(a) * 0.15);
      });
    },
  };
}

function buildThermometer(tagText, tagBg) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.26, 0.95, 0.04), std({ map: texThermo }), 0, 0.55, -0.05));
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.06, 0.24), std({ color: '#334155' }), 0, 0.03, 0));
  g.add(mesh(new THREE.BoxGeometry(0.44, 0.13, 0.02), std({ map: makeLabelTex(tagBg, '#ffffff', tagText) }), 0, 0.09, 0.125));
  g.add(markSkipNormal(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.86, 16), std({ color: '#e0f2fe', transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.1 }), 0, 0.58, 0.02)));
  g.add(mesh(new THREE.SphereGeometry(0.08, 16, 12), std({ color: '#ef4444', roughness: 0.3 }), 0, 0.12, 0.02));
  const col = mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 12), std({ color: '#ef4444', roughness: 0.3 }), 0, 0.15, 0.02); g.add(col);
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.2, 0.03), std({ map: makeLabelTex('#ffffff', '#b91c1c', '32°C') }), 0, 1.13, 0));
  castAll(g);
  return { root: g, setTemp(c) { const h = 0.08 + (c / 40) * 0.77; col.scale.y = h; col.position.y = 0.15 + h / 2; } };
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
const rug = mesh(new THREE.CircleGeometry(1.9, 40), std({ map: texRug, roughness: 0.95 }), 0, 0.006, 0.5); rug.rotation.x = -Math.PI / 2; setHome.add(rug);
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
const clock = new THREE.Group();
clock.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 32), std({ color: '#7c3aed' })).rotateX(Math.PI / 2));
clock.add(mesh(new THREE.CircleGeometry(0.3, 32), std({ map: texClock }), 0, 0, 0.035));
const hourHand = new THREE.Group(), minHand = new THREE.Group();
hourHand.add(mesh(new THREE.BoxGeometry(0.03, 0.16, 0.01), std({ color: '#14100d' }), 0, 0.07, 0));
minHand.add(mesh(new THREE.BoxGeometry(0.02, 0.24, 0.01), std({ color: '#dc2626' }), 0, 0.11, 0));
hourHand.position.z = 0.045; minHand.position.z = 0.055; clock.add(hourHand, minHand);
clock.position.set(-1.25, 3.05, -2.08); setHome.add(clock);
setHome.add(mesh(new THREE.BoxGeometry(0.95, 0.62, 0.03), std({ map: makeLabelTex('#16a34a', '#ffffff', 'HEMAT LISTRIK!', 'kata Ibu, tiap hari') }), 0.9, 2.95, -2.08));
setHome.add(mesh(new THREE.BoxGeometry(1.4, 0.05, 0.3), std({ map: texWoodPlank }), -1.3, 2.25, -1.95));
[['#ef4444', 0.22], ['#22c55e', 0.30], ['#3b82f6', 0.26], ['#f59e0b', 0.18]].forEach(([c, h], i) => setHome.add(mesh(new THREE.BoxGeometry(0.1, h, 0.2), std({ color: c }), -1.85 + i * 0.13, 2.275 + h / 2, -1.95)));
setHome.add(mesh(new THREE.SphereGeometry(0.11, 12, 10), std({ color: '#facc15' }), -0.85, 2.38, -1.95));
const plant = new THREE.Group();
plant.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 16), std({ color: '#c2410c' }), 0, 0.18, 0));
for (let i = 0; i < 7; i++) { const l = mesh(new THREE.SphereGeometry(0.16, 10, 8), std({ color: i % 2 ? '#15803d' : '#22c55e' }), Math.sin(i * 2.1) * 0.15, 0.55 + (i % 3) * 0.14, Math.cos(i * 2.1) * 0.15); l.scale.set(1, 1.4, 0.6); plant.add(l); }
plant.position.set(-2.55, 0, -1.6); setHome.add(plant); addContactShadow(setHome, -2.55, 0, -1.6, 0.3);
const sofa = new THREE.Group(), sofaMat = std({ color: '#0f766e', roughness: 0.9 });
sofa.add(mesh(new THREE.BoxGeometry(1.7, 0.42, 0.8), sofaMat, 0, 0.21, 0), mesh(new THREE.BoxGeometry(1.7, 0.6, 0.2), sofaMat, 0, 0.7, -0.3),
  mesh(new THREE.BoxGeometry(0.2, 0.62, 0.8), sofaMat, -0.85, 0.31, 0), mesh(new THREE.BoxGeometry(0.2, 0.62, 0.8), sofaMat, 0.85, 0.31, 0));
for (const x of [-0.4, 0.4]) sofa.add(mesh(new THREE.BoxGeometry(0.74, 0.12, 0.62), std({ color: '#14b8a6', roughness: 0.9 }), x, 0.48, 0.04));
sofa.position.set(1.75, 0, -1.55); setHome.add(sofa); addContactShadow(setHome, 1.75, 0, -1.55, 0.95, 0.5);
const cat = new THREE.Group(), catMat = std({ color: '#f59e0b', roughness: 0.85 });
const catBody = mesh(new THREE.SphereGeometry(1, 16, 12), catMat); catBody.scale.set(0.26, 0.14, 0.15); cat.add(catBody);
const catHead = new THREE.Group(); catHead.position.set(0.25, 0.06, 0.04); cat.add(catHead);
catHead.add(mesh(new THREE.SphereGeometry(0.11, 14, 10), catMat));
for (const z of [-0.06, 0.06]) catHead.add(mesh(new THREE.ConeGeometry(0.04, 0.08, 4), catMat, 0.0, 0.11, z));
const catEyes = mesh(new THREE.BoxGeometry(0.01, 0.012, 0.12), std({ color: '#14100d' }), 0.1, 0.02, 0); catHead.add(catEyes);
const tail = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.3, 8), catMat, -0.3, 0.02, 0.05); tail.rotation.z = 1.2; cat.add(tail);
const CAT_HOME = V(1.45, 0.67, -1.45);
cat.position.copy(CAT_HOME); setHome.add(cat); castAll(cat);
// door on the right wall (Ibu enters here)
const doorFrameMat = std({ color: '#5c3c24' });
setHome.add(mesh(new THREE.BoxGeometry(0.16, 2.3, 0.09), doorFrameMat, 3.08, 1.15, -0.78), mesh(new THREE.BoxGeometry(0.16, 2.3, 0.09), doorFrameMat, 3.08, 1.15, 0.38), mesh(new THREE.BoxGeometry(0.16, 0.09, 1.25), doorFrameMat, 3.08, 2.3, -0.2));
setHome.add(mesh(new THREE.BoxGeometry(0.04, 2.2, 1.1), std({ color: '#3b2a20', emissive: '#2a1d14', emissiveIntensity: 0.3 }), 3.1, 1.1, -0.2)); // dark hallway
const doorPivot = new THREE.Group(); doorPivot.position.set(3.05, 0, 0.33); setHome.add(doorPivot);
const doorLeaf = mesh(new THREE.BoxGeometry(0.06, 2.2, 1.08), std({ color: '#b45309', roughness: 0.6 }), 0, 1.1, -0.54); doorPivot.add(doorLeaf);
doorPivot.add(mesh(new THREE.SphereGeometry(0.04, 10, 8), std({ color: '#fde047', metalness: 0.7, roughness: 0.3 }), -0.06, 1.05, -0.98));
// kWh meter + socket on right wall
const meter = new THREE.Group();
meter.add(mesh(new THREE.BoxGeometry(0.42, 0.6, 0.08), std({ color: '#e5e7eb' })));
const texMeterFn = (rp) => makeLabelTex('#0f172a', '#4ade80', 'Rp ' + rp.toLocaleString('id-ID'), 'METER LISTRIK');
let meterTex = texMeterFn(1250000), meterVal = -1;
const meterFace = mesh(new THREE.PlaneGeometry(0.36, 0.18), new THREE.MeshBasicMaterial({ map: meterTex }), 0, 0.14, 0.045); meter.add(meterFace);
const meterDisc = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 24), std({ color: '#94a3b8', metalness: 0.6 }), 0, -0.1, 0.05); meterDisc.rotation.x = Math.PI / 2; meter.add(meterDisc);
const discMark = mesh(new THREE.BoxGeometry(0.02, 0.03, 0.06), std({ color: '#dc2626' }), 0, 0.0, 0.08); meterDisc.add(discMark);
meter.position.set(2.45, 1.95, -2.06); setHome.add(meter);
const SOCKET = V(1.12, 0.05, -0.05);
setHome.add(mesh(new THREE.BoxGeometry(0.42, 0.06, 0.12), std({ color: '#f8fafc' }), SOCKET.x + 0.12, 0.03, SOCKET.z));
for (let i = 0; i < 3; i++) setHome.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.05), std({ color: '#ef4444' }), SOCKET.x + 0.04 + i * 0.1, 0.065, SOCKET.z));
// table, stool, tent card
setHome.add(mesh(new THREE.BoxGeometry(2.5, 0.10, 1.15), std({ map: texWoodPlank, roughness: 0.6 }), 0, 0.88, 0.68));
[[-1.08, 0.2], [1.08, 0.2], [-1.08, 1.15], [1.08, 1.15]].forEach(([x, z]) => { setHome.add(mesh(new THREE.BoxGeometry(0.09, 0.88, 0.09), std({ color: '#5c3920' }), x, 0.44, z)); addContactShadow(setHome, x, 0, z, 0.12); });
const stool = new THREE.Group();
stool.add(mesh(new THREE.BoxGeometry(0.52, 0.06, 0.42), std({ map: texWoodPlank }), 0, 0.5, 0));
[[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]].forEach(([x, z]) => stool.add(mesh(new THREE.BoxGeometry(0.055, 0.5, 0.055), std({ color: '#5c3920' }), x, 0.25, z)));
stool.position.set(-0.5, 0, -0.05); setHome.add(stool);
const tent = mesh(new THREE.BoxGeometry(0.34, 0.2, 0.02), std({ map: makeLabelTex('#fff7ed', '#c2410c', 'ES KRIM', 'Rp 25.000') }), 0.25, 1.04, 1.0); tent.rotation.x = -0.25; setHome.add(tent);
setHome.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), std({ color: '#a3e635' }), 0.75, 0.99, 0.35));
recvAll(setHome);
const homeFan = buildFan('#3b82c4');
homeFan.root.position.set(1.6, 0, 0.9); setHome.add(homeFan.root); addContactShadow(setHome, 1.6, 0, 0.9, 0.4);
const ICE_POS = V(-0.3, 0.93, 0.62);
const homeIce = buildIceCream(); homeIce.root.position.copy(ICE_POS); setHome.add(homeIce.root); addContactShadow(setHome, ICE_POS.x, 0.93, ICE_POS.z, 0.2);
{ const d = V(ICE_POS.x - 1.6, 0, ICE_POS.z - 0.9); homeFan.root.rotation.y = Math.atan2(d.x, d.z); homeFan.head.rotation.x = 0.12; }
const FAN_YAW_ICE = 0, FAN_YAW_DODI = (() => { const a = Math.atan2(-0.5 - 1.6, -0.05 - 0.9) - homeFan.root.rotation.y; return Math.atan2(Math.sin(a), Math.cos(a)); })();
const homeFanHead = V(1.6, 1.12, 0.9);
const iceDir = V(ICE_POS.x, 1.08, ICE_POS.z).sub(homeFanHead).normalize();
const homeArrows = buildArrows(setHome, 8, { from: homeFanHead.clone().addScaledVector(iceDir, 0.3), dir: iceDir, len: 1.2, lanes: [V(0, 0.1, 0.12), V(0, -0.02, -0.14), V(0, 0.16, -0.05), V(0, 0.03, 0.2)] });
const dodiDir = V(-0.5, 1.45, -0.05).sub(homeFanHead).normalize();
const dodiArrows = buildArrows(setHome, 8, { from: homeFanHead.clone().addScaledVector(dodiDir, 0.3), dir: dodiDir, len: 1.75, lanes: [V(0, 0.12, 0.1), V(0, -0.05, -0.12), V(0, 0.2, -0.04), V(0, 0.0, 0.18)] });
// power cable fan -> socket (rebuilt when Ibu yanks it)
const cableMat = std({ color: '#111827', roughness: 0.6 });
const cablePts = [V(1.6, 0.03, 0.75), V(1.45, 0.01, 0.45), V(1.25, 0.01, 0.2), V(1.15, 0.02, 0.05), SOCKET.clone()];
let cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 24, 0.014, 6), cableMat); setHome.add(cable);
const plug = mesh(new THREE.BoxGeometry(0.07, 0.06, 0.05), std({ color: '#f8fafc' })); plug.position.copy(cablePts[4]); setHome.add(plug);
function setCableEnd(p) {
  cablePts[4].copy(p); cablePts[3].lerpVectors(cablePts[2], p, 0.5).add(V(0, 0.15, 0));
  cable.geometry.dispose(); cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 24, 0.014, 6); plug.position.copy(p);
}
const charDodi = buildOxneetChar({ role: 'anak', shirtTex: texShirtStripes, skin: '#f5cda4', hairColor: '#3a251c', sitting: true, heightScale: 0.94 });
charDodi.root.position.set(-0.5, 0.15, -0.05); setHome.add(charDodi.root);
const dodiBangs = charDodi.headPivot.children.find(c => c.geometry && c.geometry.type === 'BoxGeometry');
const charIbu = buildOxneetChar({ role: 'ibu', shirtTex: texIbuDaster, skin: '#e8bc92', hairColor: '#2d201a', hasBun: true, heightScale: 1.06 });
setHome.add(charIbu.root);
const ibuShadow = addContactShadow(setHome, 0, 0, 0, 0.34);
castAll(charDodi.root); castAll(charIbu.root);
const dodiSweat = [];
for (let i = 0; i < 5; i++) { const d = mesh(new THREE.SphereGeometry(0.025, 8, 6), std({ color: '#7dd3fc', roughness: 0.05 })); d.visible = false; setHome.add(d); dodiSweat.push(d); }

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
  g.fillStyle = '#fde047'; g.fillText('AC = buang panas ke luar', 60, 320);
  g.fillStyle = '#fca5a5'; g.fillText('Motor kipas = +panas sedikit', 60, 390);
  g.fillStyle = '#86efac'; g.fillText('Sejuk = keringat menguap', 60, 480);
});
// board placed LOW so the HUD never covers it
setLab.add(mesh(new THREE.BoxGeometry(2.6, 1.6, 0.08), std({ color: '#6b4423' }), 0, 2.15, -2.06), mesh(new THREE.PlaneGeometry(2.45, 1.47), std({ map: texBoard, roughness: 0.85 }), 0, 2.15, -2.01));
setLab.add(mesh(new THREE.BoxGeometry(3.4, 0.95, 1.1), [std({ color: '#a47148' }), std({ color: '#a47148' }), std({ color: '#a47148' }), std({ color: '#a47148' }), std({ map: texCabinet }), std({ map: texCabinet })], 0, 0.475, 0.55));
setLab.add(mesh(new THREE.BoxGeometry(3.5, 0.04, 1.2), std({ color: '#f1f5f9', roughness: 0.4 }), 0, 0.97, 0.55));
setLab.add(mesh(new THREE.BoxGeometry(1.1, 0.05, 0.3), std({ map: texWoodPlank }), 2.1, 1.9, -1.95), mesh(new THREE.BoxGeometry(1.1, 0.05, 0.3), std({ map: texWoodPlank }), -2.1, 1.9, -1.95));
['#38bdf8', '#f472b6', '#a3e635', '#fbbf24', '#c084fc', '#38bdf8'].forEach((c, i) => {
  const x = (i < 3 ? 1.75 : -2.45) + (i % 3) * 0.32;
  setLab.add(mesh(new THREE.SphereGeometry(0.1, 14, 10), std({ color: c, roughness: 0.2 }), x, 2.03, -1.95), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), std({ color: '#e2e8f0' }), x, 2.17, -1.95));
});
setLab.add(mesh(new THREE.BoxGeometry(0.9, 0.5, 0.03), std({ map: makeLabelTex('#fde047', '#14100d', 'LAB SAINS', 'uji mitos rumah') }), 2.1, 2.55, -2.08));
const labPlant = plant.clone(); labPlant.position.set(2.6, 0, -1.4); setLab.add(labPlant);
recvAll(setLab);
const labFan = buildFan('#e11d48'); labFan.root.scale.setScalar(0.62); labFan.root.position.set(-0.85, 0.99, 0.55); labFan.root.rotation.y = Math.PI / 2; setLab.add(labFan.root);
addContactShadow(setLab, -0.85, 0.99, 0.55, 0.25);
const labFanHead = V(-0.85, 0.99 + 1.12 * 0.62, 0.55);
const labArrows = buildArrows(setLab, 10, { from: labFanHead.clone().add(V(0.22, 0, 0)), dir: V(1, -0.1, 0), len: 1.45, lanes: [V(0, 0.06, 0.22), V(0, -0.04, -0.22), V(0, 0.14, 0.3), V(0, 0.0, -0.32), V(0, 0.2, 0.17)] });
const thermoA = buildThermometer('SEBELUM', '#2563eb'); thermoA.root.position.set(-1.45, 0.99, 0.75); setLab.add(thermoA.root); addContactShadow(setLab, -1.45, 0.99, 0.75, 0.24);
const thermoB = buildThermometer('SESUDAH', '#dc2626'); thermoB.root.position.set(0.35, 0.99, 0.55); setLab.add(thermoB.root); addContactShadow(setLab, 0.35, 0.99, 0.55, 0.24);
const offTag = mesh(new THREE.BoxGeometry(0.3, 0.14, 0.02), std({ map: makeLabelTex('#0f172a', '#f87171', 'OFF') }), -0.85, 1.07, 0.85); setLab.add(offTag);
const labIce = buildIceCream(); labIce.root.position.set(0.35, 0.99, 0.6); labIce.root.scale.setScalar(1.25); setLab.add(labIce.root);
const labIceShadow = addContactShadow(setLab, 0.35, 0.99, 0.6, 0.26);
const noSweatSign = mesh(new THREE.BoxGeometry(0.5, 0.24, 0.02), std({ map: makeLabelTex('#ffffff', '#dc2626', '0 KERINGAT') }), 0.72, 1.06, 0.95); noSweatSign.rotation.set(-0.25, -0.45, 0); noSweatSign.scale.setScalar(0.62); setLab.add(noSweatSign);
const signPole = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), std({ color: '#475569' }), 0.35, 1.3, 0.18); signPole.scale.y = 1.9; setLab.add(signPole);
const heatRings = [];
for (let i = 0; i < 3; i++) { const r = markSkipNormal(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 30), new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0, depthWrite: false }))); setLab.add(r); heatRings.push(r); }
const motorTag = mesh(new THREE.BoxGeometry(0.42, 0.16, 0.02), std({ map: makeLabelTex('#fb923c', '#14100d', '+PANAS') }), -1.08, 2.02, 0.55); motorTag.rotation.y = Math.PI / 2; setLab.add(motorTag);
const charDokter = buildOxneetChar({ role: 'dokter', shirtTex: texDokterCoat, skin: '#f3caa0', hairColor: '#2c221d', hasGlasses: true, heightScale: 1.02 });
setLab.add(charDokter.root); castAll(charDokter.root);
const dokShadow = addContactShadow(setLab, 0, 0, 0, 0.34);
const coolAura = markSkipNormal(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 10, 40), new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0, depthWrite: false }))); setLab.add(coolAura);
const sejukTag = mesh(new THREE.BoxGeometry(0.6, 0.22, 0.02), std({ map: makeLabelTex('#7dd3fc', '#0b1220', 'SEJUK!') })); setLab.add(sejukTag);

// ============================================================
// SET 3: CUTAWAY KULIT
// ============================================================
const setSkin = new THREE.Group(); setSkin.visible = false; scene.add(setSkin);
buildEnclosedRoom(setSkin, { w: 6.4, h: 4.5, d: 8.5, wallMat: std({ color: '#1f5f6b', roughness: 0.9 }), floorMat: std({ map: texFloorTile, roughness: 0.82 }), ceilingColor: '#cfe3e6' });
setSkin.add(mesh(new THREE.BoxGeometry(3.0, 0.6, 1.9), std({ color: '#334155' }), 0, 0.3, 0));
for (const [y, h, tx] of [[0.6, 0.5, texFat], [1.1, 0.65, texDermis], [1.75, 0.15, texSkinTop]]) {
  const mats = [std({ map: tx }), std({ map: tx }), std({ map: texSkinTop }), std({ map: tx }), std({ map: tx }), std({ map: tx })];
  setSkin.add(withPos(new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 1.6), mats), 0, y + h / 2, 0));
}
const PORES = [-0.75, 0.05, 0.85];
const ductMat = std({ color: '#38bdf8', roughness: 0.3 });
const drops = [], puffs = [], heats = [];
for (const px of PORES) {
  setSkin.add(mesh(new THREE.TorusKnotGeometry(0.09, 0.03, 48, 8), ductMat, px, 1.3, 0.82));
  setSkin.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 10), ductMat, px, 1.6, 0.82));
  const dr = mesh(new THREE.SphereGeometry(0.075, 16, 12), std({ color: '#60c8ff', roughness: 0.05 }), px, 1.93, 0.78); setSkin.add(dr); drops.push(dr);
  for (let k = 0; k < 3; k++) { const p = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))); setSkin.add(p); puffs.push({ p, px, k }); }
  for (let k = 0; k < 4; k++) { const h = mesh(new THREE.SphereGeometry(0.035, 10, 8), std({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.5 })); setSkin.add(h); heats.push({ h, px, k }); }
}
// many small sweat beads on the surface = "jutaan kelenjar"
const beads = [];
for (let i = 0; i < 34; i++) { const b = mesh(new THREE.SphereGeometry(0.03, 8, 6), std({ color: '#7dd3fc', roughness: 0.05 }), -1.2 + (i * 0.377) % 2.4, 1.91, -0.7 + (i * 0.613) % 1.4); setSkin.add(b); beads.push(b); }
for (let i = 0; i < 6; i++) { const hair = mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.3, 6), std({ color: '#3a251c' }), -1.1 + i * 0.42, 2.03, 0.1 + (i % 2) * 0.3); hair.rotation.z = 0.3; setSkin.add(hair); }
const skinArrows = buildArrows(setSkin, 8, { from: V(-1.6, 2.15, 0.45), dir: V(1, 0.05, 0), len: 3.2, lanes: [V(0, 0, 0), V(0, 0.15, -0.3), V(0, 0.05, 0.25), V(0, 0.22, -0.6)] });
const lblKeringat = mesh(new THREE.BoxGeometry(0.8, 0.26, 0.03), std({ map: makeLabelTex('#38bdf8', '#0b1220', 'KERINGAT') }), -0.95, 2.45, 0.95);
const lblUap = mesh(new THREE.BoxGeometry(0.95, 0.3, 0.03), std({ map: makeLabelTex('#ffffff', '#b91c1c', 'PANAS IKUT', 'MENGUAP') }), 0.6, 2.85, 0.85);
const lblJuta = mesh(new THREE.BoxGeometry(1.1, 0.34, 0.03), std({ map: makeLabelTex('#fde047', '#14100d', '2-4 JUTA', 'kelenjar keringat') }), 0, 2.6, -0.4);
setSkin.add(lblKeringat, lblUap, lblJuta);
setSkin.add(mesh(new THREE.BoxGeometry(1.2, 0.36, 0.04), std({ map: makeLabelTex('#fde047', '#14100d', 'POTONGAN KULIT') }), 0, 0.3, 0.97));
recvAll(setSkin);

// ============================================================
// SHOT LIST — anchored to SEG (k = [seg, u, pos, look, ease?])
// ============================================================
const P = (x, y, z) => [x, y, z];
const SH = [
  { set: 'HOME', at: [0, 0], keys: [[0, 0, P(-0.6, 2.4, 5.4), P(0.3, 1.1, 0.6)], [0, 0.18, P(0.2, 1.75, 3.4), P(0.3, 1.1, 0.6), 'easeOut'], [0, 0.5, P(0.7, 1.55, 2.9), P(0.5, 1.1, 0.6)]] },
  { set: 'HOME', at: [0, 0.5], keys: [[0, 0.5, P(2.35, 1.5, 2.0), P(-0.3, 1.0, 0.6)], [0, 0.78, P(1.8, 1.32, 1.85), P(-0.3, 1.0, 0.6)], [1, 0, P(0.9, 1.22, 1.8), P(-0.35, 1.02, 0.55)]] },
  { set: 'HOME', at: [1, 0], keys: [[1, 0, P(-1.05, 2.85, -0.85), P(-1.25, 3.0, -2.08)], [1, 0.38, P(-1.15, 2.95, -1.3), P(-1.25, 3.02, -2.08)], [1, 0.55, P(-0.15, 1.55, 2.05), P(-0.32, 1.0, 0.6), 'easeOut'], [2, 0, P(-0.3, 1.4, 1.6), P(-0.35, 1.08, 0.45)]] },
  { set: 'HOME', at: [2, 0], keys: [[2, 0, P(-1.5, 1.65, 2.5), P(-0.4, 1.25, 0.2)], [2, 0.5, P(0.3, 1.75, 2.95), P(0.4, 1.25, 0.4)], [3, 0, P(2.3, 1.5, 2.3), P(1.6, 1.12, 0.9)]] },
  { set: 'LAB', at: [3, 0], keys: [[3, 0, P(-0.2, 2.0, 4.6), P(-0.3, 1.35, 0.3)], [3, 0.5, P(0.0, 1.8, 3.8), P(-0.2, 1.35, 0.4)], [4, 0, P(0.1, 1.75, 3.5), P(-0.4, 1.4, 0.5)]] },
  { set: 'LAB', at: [4, 0], keys: [[4, 0, P(-1.9, 1.65, 2.2), P(-1.45, 1.45, 0.75)], [4, 0.42, P(-1.7, 1.6, 1.85), P(-1.45, 1.5, 0.75)], [4, 0.52, P(0.75, 1.6, 2.0), P(0.35, 1.5, 0.55), 'easeOut'], [5, 0, P(0.5, 1.55, 1.75), P(0.35, 1.52, 0.55)]] },
  { set: 'LAB', at: [5, 0], keys: [[5, 0, P(-1.4, 1.95, 2.3), P(-0.6, 1.55, 0.55)], [5, 0.5, P(-0.3, 1.8, 2.4), P(0.2, 1.5, 0.55)], [6, 0, P(0.8, 1.95, 2.9), P(0.4, 1.45, 0.4)]] },
  { set: 'HOME', at: [6, 0], keys: [[6, 0, P(0.9, 1.55, 1.9), P(-0.5, 1.35, -0.05)], [6, 0.5, P(0.55, 1.5, 1.45), P(-0.5, 1.38, -0.05)], [7, 0, P(0.2, 1.55, 1.25), P(-0.5, 1.4, -0.05)]] },
  { set: 'SKIN', at: [7, 0], keys: [[7, 0, P(0.0, 3.6, 4.9), P(0, 1.6, 0)], [7, 0.6, P(0.4, 3.0, 3.8), P(0, 1.8, 0)], [8, 0, P(0.7, 2.1, 3.3), P(0, 1.6, 0.8)]] },
  { set: 'SKIN', at: [8, 0], keys: [[8, 0, P(0.7, 2.1, 3.3), P(0, 1.6, 0.8)], [8, 0.35, P(0.3, 1.95, 2.2), P(0.05, 1.75, 0.8)], [8, 0.7, P(-0.5, 2.5, 2.8), P(0, 2.3, 0.8)], [9, 0, P(-0.9, 2.9, 3.6), P(0, 2.2, 0.6)]] },
  { set: 'LAB', at: [9, 0], keys: [[9, 0, P(0.2, 1.9, 3.6), P(0.5, 1.5, 0.0)], [9, 0.5, P(0.6, 1.8, 2.9), P(0.75, 1.5, -0.05)], [10, 0, P(0.9, 1.75, 2.7), P(0.8, 1.5, -0.05)]] },
  { set: 'LAB', at: [10, 0], keys: [[10, 0, P(1.1, 1.55, 2.0), P(0.45, 1.15, 0.6)], [11, 0, P(0.7, 1.4, 1.75), P(0.4, 1.12, 0.6)]] },
  { set: 'LAB', at: [11, 0], keys: [[11, 0, P(-0.35, 1.5, 1.9), P(0.35, 1.12, 0.6)], [11, 0.4, P(0.15, 1.35, 1.65), P(0.35, 1.1, 0.6)], [11, 0.75, P(0.65, 1.4, 1.6), P(0.4, 1.12, 0.6)], [12, 0, P(1.4, 1.85, 2.6), P(0.85, 1.4, 0.0)]] },
  { set: 'LAB', at: [12, 0], keys: [[12, 0, P(-2.0, 2.1, -0.15), P(-1.05, 1.68, 0.55)], [12, 0.5, P(-1.8, 1.95, 0.05), P(-1.08, 1.68, 0.55)], [13, 0, P(-1.65, 2.0, 0.25), P(-1.05, 1.66, 0.55)]] },
  { set: 'HOME', at: [13, 0], keys: [[13, 0, P(-0.2, 2.2, 3.8), P(0.6, 1.1, 0.2)], [13, 0.5, P(0.9, 2.0, 2.4), P(1.8, 1.5, -1.2)], [14, 0, P(2.25, 1.95, -0.85), P(2.45, 1.95, -2.06)]] },
  { set: 'HOME', at: [14, 0], keys: [[14, 0, P(0.4, 1.75, 2.6), P(-0.5, 1.35, -0.05)], [14, 0.45, P(0.2, 1.7, 2.3), P(-0.5, 1.38, -0.05)], [14, 0.6, P(1.2, 1.7, 2.2), P(3.0, 1.4, -0.2), 'easeOut'], [15, 0, P(1.5, 1.65, 1.9), P(3.0, 1.45, -0.2)]] },
  { set: 'HOME', at: [15, 0], keys: [[15, 0, P(0.5, 1.85, 3.9), P(0.6, 1.2, -0.1)], [15, 0.6, P(0.35, 1.75, 3.5), P(0.45, 1.2, -0.1)], [15, 1.6, P(0.25, 1.85, 3.9), P(0.45, 1.2, -0.1)]] },
];
SH.forEach(s => { s.t0 = S(s.at[0], s.at[1]); s.K = s.keys.map(k => ({ t: S(k[0], k[1]), pos: k[2], look: k[3], ease: k[4] })); });
function shotAt(t) { let s = SH[0]; for (const x of SH) if (t >= x.t0) s = x; return s; }
function camFor(sh, t) {
  const K = sh.K; let a = K[0], b = K[K.length - 1], u = 1;
  if (t <= K[0].t) { a = b = K[0]; u = 0; }
  else for (let i = 0; i < K.length - 1; i++) if (t >= K[i].t && t <= K[i + 1].t) { a = K[i]; b = K[i + 1]; u = (t - a.t) / Math.max(1e-3, b.t - a.t); break; }
  const e = M[b.ease || 'smooth'](u);
  return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)) };
}
// cue list for the SFX builder
window.__CUES = {
  whoosh: SH.map(s => +s.t0.toFixed(2)).concat([S(1, 0.42), S(4, 0.45), S(14, 0.5)].map(x => +x.toFixed(2))),
  ticks: [S(1, 0.02), S(1, 0.38)], stamp: [S(4, 0.82), DURATION - 1.25], pop: [S(7, 0.25), S(8, 0.3), S(8, 0.55), S(10, 0.2), S(9, 0.3)],
  click: [0.05], squelch: [S(1, 0.55), S(11, 0.45)], door: [S(14, 0.5)], yank: [S(15, 0.35)], catjump: [S(15, 0.4)], thump: [S(15, 0.05)],
  fanOn: [0.0, S(15, 0.35)], meter: [S(13, 0.45), S(14, 0)], duration: DURATION,
};

// ============================================================
// DIRECTOR
// ============================================================
const $ = (id) => document.getElementById(id);
const sceneBadge = $('scene-badge'), hud = $('science-hud'), hudPill = $('hud-pill'), hudMetric = $('hud-metric'), hudVal = $('hud-val'), barFill = $('bar-fill'), stamp = $('stamp'), subText = $('sub-text');
function setHud(op, pill, metric, val, bar) { hud.style.opacity = op; hud.style.transform = `translateY(${(1 - op) * -10}px)`; if (op > 0) { hudPill.textContent = pill; hudMetric.textContent = metric; hudVal.textContent = val; barFill.style.width = bar + '%'; } }
function setStamp(t, a, b, text) { const o = bump(t, a, b, 0.1); if (o <= 0) return; stamp.style.opacity = o; $('stamp-text').textContent = text; stamp.style.transform = `scale(${1 + Math.max(0, 0.6 - (t - a) * 4)}) rotate(-8deg)`; }
const tmp = new THREE.Vector3();

function updateHome(t) {
  // living environment (always on)
  dust.forEach((d, i) => { const u = frac(t * 0.05 + i * 0.137); d.position.set(-2.7 + u * 2.2 + Math.sin(t + i) * 0.05, 3.0 - u * 1.9 + Math.sin(t * 0.7 + i * 2) * 0.08, (i % 5) * 0.2); });
  catBody.scale.y = 0.14 * (1 + Math.sin(t * 2.2) * 0.06); tail.rotation.z = 1.2 + Math.sin(t * 2.6) * 0.25;
  curtainL.rotation.z = Math.sin(t * 1.3) * 0.03; curtainR.rotation.z = Math.sin(t * 1.1 + 1) * 0.03;
  const spinT = clamp(U(1, t) / 0.38), clockSpin = t >= S(1) ? Math.min(1, spinT) * 31.4 : 0;
  minHand.rotation.z = -(t * 0.1 + clockSpin); hourHand.rotation.z = -(0.9 + clockSpin / 12);
  // fan: ON from frame 0 (hook), MAX mode in seg 2, yanked off at the end
  const yankT = S(15, 0.35);
  let fs = t < 0.05 ? 0.4 : 1; if (t >= S(2, 0.45)) fs = 1.4;
  if (t >= yankT) fs = 1.4 * Math.max(0, 1 - (t - yankT) / 1.1);
  homeFan.spin = t < yankT ? t * 24 * (t >= S(2, 0.45) ? 1.25 : 1) : yankT * 24 * 1.25 + (t - yankT) * 30 * (1 - Math.min(1, (t - yankT) / 1.1) / 2);
  homeFan.blades.rotation.z = -homeFan.spin;
  // fan oscillates toward Dodi in seg 6 ("kenapa badan terasa sejuk?")
  const toDodi = clamp((t - S(6, 0)) / 0.5) * (1 - clamp((t - S(7, 0)) / 0.3));
  homeFan.yaw.rotation.y = lerp(FAN_YAW_ICE, FAN_YAW_DODI, M.smooth(toDodi));
  homeArrows.update(t, 0.9 * Math.max(0.6, fs), (1 - toDodi) * Math.min(1, fs * 1.2), 1);
  dodiArrows.update(t, 1.0, toDodi * Math.min(1, fs), 1);
  // ice cream: condensation at hook, melts in seg1, stays melted later
  const melt = M.smooth(clamp((U(1, t) - 0.45) / 0.5));
  homeIce.setMelt(t < S(1) ? 0 : melt, t, t < S(1) ? 1 : 0);
  // meter: spins fast during "buang-buang listrik"
  const mTurbo = t >= S(13) ? 1 : 0;
  meterDisc.rotation.y = t * (2 + mTurbo * 14);
  const rp = 1250000 + Math.floor(Math.max(0, t - S(13)) * 3700 * mTurbo / 100) * 100;
  if (rp !== meterVal) { meterVal = rp; meterTex.dispose(); meterTex = texMeterFn(rp); meterFace.material.map = meterTex; }
  // Dodi
  const dodiAway = t >= S(13) && t < S(14);
  charDodi.root.visible = !dodiAway;
  charDodi.root.position.y = 0.15 + Math.sin(t * 3.5) * 0.012;
  charDodi.root.rotation.y = 0; charDodi.headPivot.rotation.set(0, 0, Math.sin(t * 1.7) * 0.04);
  charDodi.armL.rotation.set(0, 0, 0); charDodi.armR.rotation.set(0, 0, 0.2);
  if (dodiBangs) dodiBangs.rotation.x = 0;
  dodiSweat.forEach(d => d.visible = false);
  // Ibu default: hidden in hallway
  charIbu.root.visible = t >= S(14, 0.45); ibuShadow.visible = charIbu.root.visible;
  doorPivot.rotation.y = 0; cat.position.copy(CAT_HOME); catHead.rotation.z = 0; catHead.position.y = 0.06;
  setCableEnd(SOCKET.clone());
  let shake = 0;

  if (t < S(1)) { // seg0 hook
    const u = U(0, t);
    act(charDodi, t, u < 0.3 ? 'big_grin' : 'happy_arcs', { sweat: true }, { seed: 1 });
    charDodi.armR.rotation.z = u < 0.55 ? 1.55 + Math.sin(t * 9) * 0.08 : 0.9; // menunjuk kipas
    charDodi.headPivot.rotation.y = u < 0.55 ? 0.45 : 0.1;
    charDodi.armL.rotation.z = u > 0.55 ? -0.9 + Math.sin(t * 7) * 0.1 : 0;
    setHud(clamp(t / 0.2), 'SIANG BOLONG', 'Suhu ruang tengah', '32°C', 80);
  } else if (t < S(2)) { // seg1 melt
    const u = U(1, t);
    act(charDodi, t, u < 0.55 ? 'skeptic' : 'shock', { sweat: u >= 0.55 }, { seed: 1 });
    charDodi.armL.rotation.z = u >= 0.6 ? -1.7 : 0; charDodi.armR.rotation.z = u >= 0.6 ? 1.7 : 0.2;
    charDodi.headPivot.rotation.x = u >= 0.6 ? 0.25 : 0; // nunduk lihat genangan
    setHud(1, u < 0.42 ? '+5 MENIT' : 'STATUS ES KRIM', u < 0.42 ? 'Jam berputar...' : 'Bentuk es krim', u < 0.42 ? '12:05' : 'CAIR!', 100 - melt * 95);
  } else if (t < S(3)) { // seg2 "Lho kok bisa?"
    const u = U(2, t);
    act(charDodi, t, u < 0.45 ? 'skeptic' : 'angry', { sweat: true }, { seed: 1, talk: u < 0.45 });
    charDodi.headPivot.rotation.y = u < 0.45 ? Math.sin(t * 6) * 0.25 : 0.45;
    charDodi.armR.rotation.z = u < 0.45 ? 0.4 : 1.5 + Math.sin(t * 16) * 0.12;
    setHud(u < 0.45 ? 0 : 1, 'KECEPATAN KIPAS', 'Mode: TOPAN', 'MAX', 100);
  } else if (t < S(7)) { // seg6 Dodi enjoys the breeze
    const u = U(6, t);
    act(charDodi, t, 'happy_arcs', {}, { seed: 1 });
    charDodi.headPivot.rotation.set(-0.15, 0.5, Math.sin(t * 2) * 0.06);
    charDodi.armL.rotation.z = -2.3; charDodi.armR.rotation.z = 2.3; // tangan di belakang kepala
    if (dodiBangs) dodiBangs.rotation.x = -0.25 + Math.sin(t * 22) * 0.1;
    charDodi.headPivot.updateMatrixWorld(true);
    dodiSweat.forEach((d, i) => { const w = frac(t * 0.9 + i / 5); d.visible = true; d.position.set(-0.5 - 0.2 - w * 0.9, 1.45 + i * 0.03 + w * 0.25, -0.05 - w * 0.4 + i * 0.05); d.scale.setScalar(1 - w); });
    setHud(1, 'KENAPA TERASA SEJUK?', 'Angin kipas di kulit Dodi', 'SEJUK', 70);
  } else if (t < S(14)) { // seg13 empty room + meter
    const u = U(13, t);
    setHud(1, 'RUANGAN KOSONG', 'Kipas tetap menyala, tagihan jalan', 'BOROS', 40 + 60 * clamp(u));
  } else if (t < S(15)) { // seg14 someone knows...
    const u = U(14, t);
    act(charDodi, t, u < 0.45 ? 'big_grin' : 'shock', { sweat: u >= 0.45 }, { seed: 1 });
    charDodi.headPivot.rotation.y = u < 0.45 ? 0 : 0.7;
    const open = M.back(clamp((u - 0.45) / 0.2));
    doorPivot.rotation.y = -open * 1.4;
    const ix = 2.95 - clamp((u - 0.6) / 0.25) * 0.2;
    charIbu.root.position.set(ix, 0, -0.2); charIbu.root.rotation.y = -Math.PI / 2 + 0.25; ibuShadow.position.set(ix, 0.001, -0.2);
    act(charIbu, t, 'angry', { vein: u > 0.7 }, { seed: 3 });
    charIbu.armR.rotation.z = 0.3; charIbu.armL.rotation.z = -0.6; // tangan di pinggang
    setHud(0);
  } else { // seg15 ending spectacle
    const u = U(15, t), yank = clamp((t - yankT) / 0.25);
    // Ibu storms to the socket and yanks the plug
    const go = M.easeOut(clamp(u / 0.3));
    const ip = V(lerp(2.75, 1.4, go), Math.abs(Math.sin(go * Math.PI * 3)) * 0.06 * (1 - go), lerp(-0.2, -0.35, go));
    charIbu.root.position.copy(ip); charIbu.root.rotation.y = lerp(-Math.PI / 2, -0.35, go); ibuShadow.position.set(ip.x, 0.001, ip.z);
    act(charIbu, t, 'rage', { vein: true, steam: true }, { seed: 3, talk: true, red: true });
    charIbu.fxSteamL.position.y = 0.42 + ((t * 2.4) % 0.18); charIbu.fxSteamR.position.y = 0.44 + (((t + 0.3) * 2.4) % 0.18);
    charIbu.armL.rotation.z = -1.9 + Math.sin(t * 24) * 0.3; // jari menunjuk-nunjuk
    charIbu.armR.rotation.z = t < yankT ? 0.5 : 0.5 + yank * 1.6;
    charIbu.root.updateMatrixWorld(true); charIbu.handR.getWorldPosition(tmp); setHome.worldToLocal(tmp);
    if (t >= yankT) setCableEnd(V().lerpVectors(SOCKET.clone(), tmp, yank));
    doorPivot.rotation.y = -1.4;
    act(charDodi, t, 'shock', { sweat: true }, { seed: 1 });
    charDodi.headPivot.rotation.y = 0.6; charDodi.armL.rotation.z = -2.2; charDodi.armR.rotation.z = 2.2;
    charDodi.root.position.y = 0.15 + (t > yankT ? Math.abs(Math.sin((t - yankT) * 9)) * 0.06 * Math.max(0, 1 - (t - yankT)) : 0);
    // cat leaps off the sofa
    const cj = clamp((t - S(15, 0.4)) / 0.7);
    cat.position.set(lerp(CAT_HOME.x, 0.6, cj), CAT_HOME.y + Math.sin(cj * Math.PI) * 0.7 - cj * 0.67, lerp(CAT_HOME.z, -0.9, cj));
    catHead.rotation.z = cj > 0 ? 0.6 : 0; catHead.position.y = cj > 0 ? 0.12 : 0.06;
    shake = t < yankT + 0.6 ? 1 : 0.3 * Math.max(0, 1 - (t - yankT - 0.6));
    setHud(t >= yankT ? 1 : 0, 'KIPAS DICABUT', 'Kecepatan kipas', fs < 0.05 ? 'OFF' : 'MELAMBAT', fs / 1.4 * 100);
    setStamp(t, DURATION - 1.25, DURATION + 1, 'LISTRIK MAHAL!');
  }
  return shake;
}

function updateLab(t) {
  labFan.blades.rotation.z = -(t >= S(4, 0.45) || t < S(4) ? t * 26 : 0);
  const fanOn = !(t >= S(4) && t < S(4, 0.45));
  offTag.visible = !fanOn;
  const isIce = t >= S(10) && t < S(12);
  thermoB.root.visible = !isIce; labIce.root.visible = isIce; labIceShadow.visible = isIce;
  noSweatSign.visible = false; signPole.visible = false;
  const reach = t >= S(9) && t < S(10) ? 1.45 : 1.0;
  labArrows.update(t, t >= S(5) && t < S(6) ? 1.3 : 0.75, fanOn ? 1 : 0, reach);
  const warm = isIce ? clamp((t - S(11)) / 0.4) : t >= S(12) ? 0.6 : 0;
  labArrows.mat.color.set('#ffffff').lerp(new THREE.Color('#fb923c'), warm); labArrows.mat.emissive.copy(labArrows.mat.color);
  thermoA.setTemp(32 + Math.sin(t * 7) * 0.2); thermoB.setTemp(32 + Math.sin(t * 9 + 1) * 0.25);
  labFan.motorMat.emissiveIntensity = t >= S(12) ? clamp((t - S(12, 0.1)) / 0.8) * 0.45 : 0;
  motorTag.visible = t >= S(12); motorTag.scale.setScalar(Math.max(0.001, M.back(clamp((t - S(12, 0.35)) / 0.3))));
  heatRings.forEach((r, i) => {
    const u = frac(t * 0.8 + i / 3); r.position.set(labFanHead.x - 0.15, labFanHead.y + 0.06 + u * 0.4, labFanHead.z);
    r.rotation.x = Math.PI / 2; r.scale.setScalar(1 + u * 1.8); r.material.opacity = t >= S(12) ? (1 - u) * 0.9 : 0;
  });
  // Dokter: always between/behind the props, facing camera
  let dx = 0.95, dz = -0.2, dry = -0.3;
  if (t >= S(9) && t < S(10)) { dx = 0.85; dz = -0.05; dry = -0.9; } // berdiri di jalur angin
  charDokter.root.position.set(dx, Math.sin(t * 3.5) * 0.006, dz); charDokter.root.rotation.y = dry; dokShadow.position.set(dx, 0.001, dz);
  charDokter.headPivot.rotation.set(0, Math.sin(t * 2.4) * 0.12, 0);
  charDokter.armL.rotation.set(0, 0, 0); charDokter.armR.rotation.set(0, 0, 0.2);
  coolAura.material.opacity = 0; sejukTag.visible = false;
  if (t < S(4)) { // seg3
    act(charDokter, t, 'big_grin', {}, { seed: 2, talk: true });
    charDokter.armL.rotation.z = -1.1 + Math.sin(t * 8) * 0.12;
    setHud(clamp((t - S(3)) / 0.25), 'LAB UJI KIPAS', 'Apakah kipas mendinginkan udara?', '???', 50);
  } else if (t < S(5)) { // seg4 two thermometers
    const u = U(4, t);
    act(charDokter, t, u < 0.8 ? 'skeptic' : 'happy_arcs', {}, { seed: 2, talk: true });
    charDokter.armL.rotation.z = u < 0.45 ? -1.5 : -0.3; charDokter.armR.rotation.z = u >= 0.45 ? 1.5 : 0.2;
    setHud(1, u < 0.45 ? 'TERMOMETER 1 · KIPAS OFF' : 'TERMOMETER 2 · KIPAS ON', u < 0.45 ? 'Sebelum kipas menyala' : 'Sesudah kipas menyala', '32°C', 80);
    setStamp(t, S(4, 0.82), S(4, 1.0) + 0.3, 'SAMA-SAMA 32°C!');
  } else if (t < S(6)) { // seg5
    act(charDokter, t, 'happy_arcs', {}, { seed: 2, talk: true });
    charDokter.armL.rotation.z = -1.6; charDokter.armR.rotation.z = 0.3 + Math.sin(t * 6) * 0.2;
    setHud(1, 'KIPAS = PENDORONG UDARA', 'Kecepatan aliran udara', 'NGEBUT', 55 + 45 * clamp(U(5, t) * 2));
  } else if (t < S(10)) { // seg9 cools YOU not the room
    const u = U(9, t);
    act(charDokter, t, 'happy_arcs', { sweat: false }, { seed: 2 });
    charDokter.armL.rotation.z = -2.3; charDokter.armR.rotation.z = 2.3;
    charDokter.headPivot.rotation.y = 0.6;
    coolAura.position.set(dx, 1.35, dz); coolAura.rotation.x = Math.PI / 2 + Math.sin(t * 3) * 0.1; coolAura.scale.setScalar(1 + Math.sin(t * 5) * 0.06);
    coolAura.material.opacity = clamp((u - 0.1) / 0.2) * 0.85;
    sejukTag.visible = u > 0.2; sejukTag.position.set(dx - 0.05, 1.95 + Math.sin(t * 3) * 0.02, dz + 0.1); sejukTag.rotation.y = -0.2; sejukTag.scale.setScalar(Math.max(0.001, M.back(clamp((u - 0.2) / 0.25))));
    setHud(1, 'YANG DIDINGINKAN: KAMU', 'Suhu ruangan tetap', '32°C', 80);
  } else if (t < S(11)) { // seg10 no sweat
    act(charDokter, t, 'skeptic', {}, { seed: 2, talk: true });
    charDokter.armR.rotation.z = 1.3;
    labIce.setMelt(0, t, 0);
    setHud(1, 'MASALAHNYA...', 'Keringat es krim', '0 TETES', 5);
  } else if (t < S(12)) { // seg11 warm air melts it
    const u = U(11, t);
    labIce.setMelt(M.smooth(clamp((u - 0.25) / 0.7)), t, 0);
    act(charDokter, t, u < 0.6 ? 'skeptic' : 'shock', { sweat: u >= 0.6 }, { seed: 2 });
    charDokter.armL.rotation.z = u < 0.6 ? -1.2 : -1.8; charDokter.armR.rotation.z = u < 0.6 ? 0.2 : 1.8;
    setHud(1, 'ANGIN HANGAT 32°C', 'Panas terus diantar ke es krim', 'MELELEH', 30 + 70 * clamp(u));
  } else { // seg12 motor
    act(charDokter, t, 'deadpan', { sweat: true }, { seed: 2 });
    setHud(1, 'MOTOR KIPAS', 'Motor listrik membuang sedikit panas', '+PANAS', 20 + 50 * clamp(U(12, t) * 1.5));
  }
}

function updateSkin(t) {
  const big = t < S(8);
  skinArrows.update(t, 0.55, big ? clamp((t - S(7, 0.5)) / 0.3) : 1);
  beads.forEach((b, i) => { const k = clamp((t - S(7, 0.1) - (i % 9) * 0.06) / 0.25); b.scale.setScalar(Math.max(0.001, M.back(k) * (big ? 1 : 0.6 + 0.4 * Math.sin(t * 3 + i) ** 2))); });
  const sweatIn = clamp((t - S(7, 0.2)) / 0.5);
  drops.forEach((d, i) => { const evap = !big ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3 + i)) : 1; d.scale.setScalar(Math.max(0.001, sweatIn * (1 + Math.sin(t * 4 + i) * 0.06) * evap)); });
  puffs.forEach(({ p, px, k }) => {
    const u = frac(t * 0.45 + k / 3 + px), on = clamp((t - S(8, 0.1)) / 0.4);
    p.position.set(px + u * 0.55 + Math.sin(u * 6 + k) * 0.06, 2.0 + u * 1.4, 0.78); p.scale.setScalar(0.6 + u * 1.4); p.material.opacity = on * Math.min(1, (1 - u) * 1.6) * 0.95;
  });
  heats.forEach(({ h, px, k }) => {
    const u = frac(t * 0.5 + k / 4), on = clamp((t - S(8, 0.4)) / 0.3);
    const y = u < 0.45 ? 1.25 + u / 0.45 * 0.68 : 1.93 + (u - 0.45) / 0.55 * 1.2;
    h.position.set(px + (u < 0.45 ? 0 : (u - 0.45) * 0.9), y, 0.86); h.scale.setScalar(Math.max(0.001, on * (u < 0.9 ? 1 : (1 - u) * 10)));
  });
  lblJuta.scale.setScalar(Math.max(0.001, M.back(clamp((t - S(7, 0.35)) / 0.3))));
  lblKeringat.scale.setScalar(Math.max(0.001, M.back(clamp((t - S(8, 0.1)) / 0.3))));
  lblUap.scale.setScalar(Math.max(0.001, M.back(clamp((t - S(8, 0.55)) / 0.3))));
  lblJuta.visible = big; lblKeringat.visible = lblUap.visible = !big;
  const cool = clamp((t - S(8, 0.45)) / 2.0);
  setHud(1, big ? 'BEDAH KULIT' : 'PENGUAPAN = MENYEDOT PANAS', big ? 'Jumlah kelenjar keringat' : 'Suhu permukaan kulit', big ? '±2-4 JUTA' : (36 - cool * 2).toFixed(1) + '°C', big ? 100 : 90 - cool * 35);
}

function updateScene(t) {
  const sh = shotAt(t), set = sh.set;
  setHome.visible = set === 'HOME'; setLab.visible = set === 'LAB'; setSkin.visible = set === 'SKIN';
  sceneBadge.textContent = { HOME: 'RUANG TENGAH', LAB: 'LAB UJI KIPAS', SKIN: 'BEDAH KULIT' }[set];
  setHud(0); stamp.style.opacity = 0;
  let shake = 0;
  if (set === 'HOME') shake = updateHome(t);
  if (set === 'LAB') updateLab(t);
  if (set === 'SKIN') updateSkin(t);
  // camera: eased keys + creep + handheld + impact shake
  const c = camFor(sh, t);
  camera.fov = 52 * (1 - 0.0027 * (t - sh.t0)); camera.updateProjectionMatrix();
  const hx = Math.sin(t * 1.31) * 0.012 + Math.sin(t * 2.7) * 0.006, hy = Math.sin(t * 1.73 + 1) * 0.01;
  const sk = shake * (Math.sin(t * 61) * 0.05 + Math.sin(t * 47) * 0.03);
  camera.position.set(c.pos[0] + hx + sk, c.pos[1] + hy + sk * 0.6, c.pos[2]);
  camera.lookAt(c.look[0], c.look[1], c.look[2]);
  camera.rotateZ(Math.sin(t * 0.9) * 0.012 + sk * 0.3);
  // karaoke captions (real spaces between words)
  let card = null; for (const cc of SUB_CARDS) if (t >= cc.s - 0.04 && t <= cc.e + 0.14) { card = cc; break; }
  subText.innerHTML = card ? card.words.map(w => `<span class="w${t >= w.s - 0.04 && t <= w.e + 0.05 ? ' hi' : ''}">${w.w}</span>`).join(' ') : '';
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
