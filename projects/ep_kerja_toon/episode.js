// EP KERJA · Laki-laki hidup & mati untuk kerja — satire fiksi, toon-3d-story-studio v3 (all cameras AUTO).
// Tokoh utama: KUNTOD (rig 'jhead'). NPC (rig OXNEET): mandor, cucu, malaikat.
// Seg: 0 buaya gigit sapu · 1 "kok mau?" · 2 cicilan motor · 3 kasih makan macan · 4 macan robek celana · 5 mandiin gajah
//      6 UJI kerja 16 j vs tidur 4 j · 7 mimpi kerja · 8 gaji vs cicilan · 9 pensiun + cucu tanya · 10 jawaban
//      11 capek disimpan sendiri · 12 surga, malaikat bawa sapu · 13 callback "KOLAM BUAYA SURGA BUTUH PENJAGA!"

// ============================================================ shared helpers / builders
function zPop(obj, t, t0, show = true) { obj.visible = show && t >= t0; if (obj.visible) obj.scale.setScalar(pop(t, t0)); }
function zShow(ch, on) { ch.root.visible = on; ch.shadow.visible = on; }
const zUp = V(0, 1, 0), zA = V(), zB = V(), zD = V();
/** Put a stick-like object (long axis +y) with its base at `from`, pointing at `to`. */
function zStick(obj, from, to) { obj.position.copy(from); zD.copy(to).sub(from).normalize(); obj.quaternion.setFromUnitVectors(zUp, zD); }
const zSkyTex = (a, b, c) => makeCanvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(0.55, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const zNoiseTex = (base, cols, rep = 12) => makeCanvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.6; g.fillRect((i * 104729) % w, (i * 1299709) % h, 2 + (i % 3), 3 + (i % 4)); } g.globalAlpha = 1; }, rep, rep);
const texGrass = zNoiseTex('#7cb342', ['#689f38', '#8bc34a', '#558b2f', '#9ccc65']);
const texMud = zNoiseTex('#a07850', ['#8d6440', '#b8916a', '#7a5434']);
const texCloudFloor = zNoiseTex('#f8fbff', ['#e6eef8', '#ffffff', '#fdf6e3']);
function outdoorSet(name, { sky = ['#3f8fd6', '#9fd4f5', '#eaf7ff'], ground = texGrass, trees = true } = {}) {
  const s = makeSet(name, { w: 12, h: 7, d: 12 });
  const gnd = mesh(new THREE.PlaneGeometry(70, 70), std({ map: ground, roughness: 0.95 })); gnd.rotation.x = -Math.PI / 2; s.add(gnd);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(42, 32, 16), new THREE.MeshBasicMaterial({ map: zSkyTex(...sky), side: THREE.BackSide, toneMapped: false, fog: false })));
  s.add(new THREE.HemisphereLight('#fff7e6', '#5d6a3a', 0.7));
  if (trees) {
    const bfs = [], birds = [];
    for (let i = 0; i < 6; i++) { const bf = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: ['#facc15', '#f472b6', '#60a5fa'][i % 3], side: THREE.DoubleSide }); for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), m); w.position.x = sx * 0.05; bf.add(w); } s.add(bf); bfs.push(bf); }
    for (let i = 0; i < 4; i++) { const bd = new THREE.Group(), m = std({ color: '#1f2937' }); for (const sx of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.35, 0.03, 0.08), m, sx * 0.16, 0, 0); w.rotation.z = sx * 0.4; bd.add(w); } s.add(bd); birds.push(bd); }
    LIFE.push((t) => { if (!s.visible) return;
      bfs.forEach((bf, i) => { const a = t * (0.5 + i * 0.07) + i * 1.7; bf.position.set(Math.sin(a) * (1.6 + i * 0.3), 0.7 + (i % 3) * 0.35 + Math.sin(t * 3 + i) * 0.15, 1.2 + Math.cos(a * 1.3) * 0.8); bf.children[0].rotation.y = Math.sin(t * 25 + i) * 1.1; bf.children[1].rotation.y = -Math.sin(t * 25 + i) * 1.1; bf.rotation.y = a; });
      birds.forEach((bd, i) => { const u = frac(t * 0.07 + i * 0.27); bd.position.set(-7 + u * 14, 3.2 + (i % 2) * 0.5 + Math.sin(t + i) * 0.2, -2.5 - i * 0.6); bd.children[0].rotation.z = 0.4 + Math.sin(t * 9 + i) * 0.5; bd.children[1].rotation.z = -0.4 - Math.sin(t * 9 + i) * 0.5; }); });
  }
  if (trees) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.2, r = 15 + (i % 3) * 3; const tr = new THREE.Group(); tr.add(mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.4, 8), std({ color: '#6d4c2f' }), 0, 1.2, 0), mesh(new THREE.SphereGeometry(1.6 + (i % 3) * 0.4, 12, 10), std({ color: ['#2e7d32', '#388e3c', '#43a047'][i % 3] }), 0, 3.2, 0)); tr.position.set(Math.sin(a) * r, 0, Math.cos(a) * r - 4); s.add(tr); }
  return s;
}
function zFence(set, x0, x1, z, h = 1.0, col = '#8d6e63') {
  const g = new THREE.Group(), m = std({ color: col }), n = Math.max(1, Math.round((x1 - x0) / 0.6));
  for (let i = 0; i <= n; i++) g.add(mesh(new THREE.BoxGeometry(0.08, h, 0.08), m, x0 + i * (x1 - x0) / n, h / 2, z));
  for (const y of [h * 0.4, h * 0.85]) g.add(mesh(new THREE.BoxGeometry(x1 - x0, 0.07, 0.05), m, (x0 + x1) / 2, y, z));
  set.add(g); castAll(g); return g;
}
function buildBroom(len = 1.25) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 8), std({ color: '#c08a4a' }), 0, len / 2 + 0.1, 0));
  g.add(mesh(new THREE.BoxGeometry(0.34, 0.2, 0.08), std({ color: '#e5c07b', roughness: 0.95 }), 0, 0.02, 0));
  for (let i = 0; i < 9; i++) g.add(mesh(new THREE.BoxGeometry(0.014, 0.12, 0.06), std({ color: '#c79a52' }), -0.15 + i * 0.0375, -0.12, 0));
  castAll(g); return g;
}
/** Kuntod instance per set. work = khaki zoo shorts; old = grey hair + glasses + cane; halo = angel halo + little wings. */
function buildKuntod(set, name, pos, { work = false, old = false, halo = false } = {}) {
  const ch = makeChar(set, name, { rig: 'jhead', hairColor: old ? '#d6d6d6' : '#5e3d24', skin: old ? '#d99a68' : '#dfa070' }, pos);
  if (work) {
    ch.shorts = mesh(new THREE.CylinderGeometry(0.178, 0.17, 0.22, 24), std({ color: '#a1834f', roughness: 0.85 }), 0, 0.27, 0);
    ch.belt = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24), std({ color: '#3e2c1c' }), 0, 0.37, 0);
    ch.tag = mesh(new THREE.BoxGeometry(0.14, 0.07, 0.01), std({ map: makeLabelTex('#2e7d32', '#fff', 'ZOO') }), 0.07, 0.6, 0.165);
    ch.root.add(ch.shorts, ch.belt, ch.tag); castAll(ch.shorts);
  }
  if (old) {
    const gl = new THREE.Group(), gm = std({ color: '#1f2937' });
    for (const x of [-0.105, 0.044]) { const r = mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 24), gm, x, 0.69, 0.228); r.scale.y = 1.3; gl.add(r); }
    gl.add(mesh(new THREE.BoxGeometry(0.08, 0.014, 0.01), gm, -0.03, 0.7, 0.228)); ch.headPivot.add(gl);
    ch.cane = new THREE.Group(); ch.cane.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.64, 8), std({ color: '#6d4c2f' }), 0, -0.3, 0)); ch.handR.add(ch.cane);
  }
  if (halo) {
    ch.halo = mesh(new THREE.TorusGeometry(0.22, 0.03, 10, 32), std({ color: '#fde047', emissive: '#facc15', emissiveIntensity: 0.9 }), -0.02, 1.28, 0); ch.halo.rotation.x = Math.PI / 2; ch.headPivot.add(ch.halo);
    ch.wings = []; for (const s of [-1, 1]) { const w = mesh(new THREE.SphereGeometry(0.3, 14, 10), std({ color: '#ffffff', roughness: 0.6 }), s * 0.22, 0.6, -0.22); w.scale.set(0.35, 0.8, 0.15); w.rotation.z = s * 0.5; ch.root.add(w); ch.wings.push(w); }
  }
  return ch;
}
// ---------- animals (primitives, all face +x) ----------
function buildCroc(name, s = 1) {
  const g = named(new THREE.Group(), name), skin = std({ color: '#4f7d3a', roughness: 0.75 }), dark = std({ color: '#33552a' }), belly = std({ color: '#c5cf8a' }), white = std({ color: '#fbfbf2' }), ink = std({ color: '#111111' });
  const body = mesh(new THREE.CapsuleGeometry(0.26, 0.8, 6, 16), skin, 0, 0.27, 0); body.rotation.z = Math.PI / 2; body.scale.set(0.8, 1, 1.15); g.add(body);
  g.add(mesh(new THREE.BoxGeometry(1.0, 0.04, 0.34), belly, 0, 0.08, 0));
  for (let i = 0; i < 7; i++) g.add(mesh(new THREE.ConeGeometry(0.045, 0.09, 4), dark, -0.45 + i * 0.15, 0.48, 0));
  for (const [x, z] of [[0.38, 0.27], [0.38, -0.27], [-0.38, 0.27], [-0.38, -0.27]]) { const l = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.22, 8), skin, x, 0.1, z); l.rotation.x = Math.sign(z) * 0.6; g.add(l); }
  const segs = []; let par = g;
  for (let i = 0; i < 5; i++) { const sg = new THREE.Group(); sg.position.set(i ? -0.22 : -0.62, i ? 0 : 0.25, 0); const r = 0.2 * (1 - i * 0.17); sg.add(mesh(new THREE.ConeGeometry(r, 0.3, 10), skin, -0.12, 0, 0).rotateZ(Math.PI / 2), mesh(new THREE.ConeGeometry(0.03, 0.07, 4), dark, -0.1, r * 0.9, 0)); par.add(sg); par = sg; segs.push(sg); }
  const head = new THREE.Group(); head.position.set(0.62, 0.3, 0); g.add(head);
  head.add(mesh(new THREE.BoxGeometry(0.3, 0.2, 0.36), skin, 0.05, 0.02, 0), mesh(new THREE.BoxGeometry(0.62, 0.1, 0.28), skin, 0.42, 0.0, 0));
  for (const z of [0.07, -0.07]) head.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), skin, 0.7, 0.05, z));
  for (const z of [0.1, -0.1]) head.add(mesh(new THREE.SphereGeometry(0.075, 12, 10), skin, 0.06, 0.15, z), mesh(new THREE.SphereGeometry(0.052, 12, 10), white, 0.1, 0.18, z), mesh(new THREE.SphereGeometry(0.026, 8, 6), ink, 0.145, 0.19, z));
  for (let i = 0; i < 6; i++) for (const z of [0.12, -0.12]) head.add(mesh(new THREE.ConeGeometry(0.02, 0.06, 5), white, 0.2 + i * 0.09, -0.07, z).rotateX(Math.PI));
  const jaw = new THREE.Group(); jaw.position.set(0.05, -0.06, 0); head.add(jaw);
  jaw.add(mesh(new THREE.BoxGeometry(0.62, 0.07, 0.26), skin, 0.35, -0.03, 0), mesh(new THREE.BoxGeometry(0.55, 0.02, 0.2), std({ color: '#c2495a' }), 0.33, 0.006, 0));
  for (let i = 0; i < 5; i++) for (const z of [0.11, -0.11]) jaw.add(mesh(new THREE.ConeGeometry(0.018, 0.05, 5), white, 0.2 + i * 0.1, 0.03, z));
  g.scale.setScalar(s); castAll(g);
  const mouthPt = new THREE.Object3D(); mouthPt.position.set(0.62, 0, 0); head.add(mouthPt);
  return { root: g, head, jaw, segs, mouthPt, anim(t, open = 0, wag = 1, shake = 0) { jaw.rotation.z = -open * 0.6; head.rotation.z = open * 0.12; head.rotation.y = Math.sin(t * 22) * 0.18 * shake; segs.forEach((sg, i) => { sg.rotation.y = Math.sin(t * 3 - i * 0.7) * 0.18 * wag; }); } };
}
const texTiger = makeCanvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#f08a24'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1410';
  for (let i = 0; i < 9; i++) { const y = 12 + i * 28; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 32, y - 9, x + 60, y + 4); g.lineTo(x + 56, y + 10); g.quadraticCurveTo(x + 30, y + 2, x + 4, y + 8); g.fill(); } }
});
function buildTiger(name) {
  const g = named(new THREE.Group(), name), fur = std({ map: texTiger, roughness: 0.8 }), cream = std({ color: '#fff3dc' }), ink = std({ color: '#1c1410' });
  const body = mesh(new THREE.CapsuleGeometry(0.27, 0.75, 8, 16), fur, 0, 0.72, 0); body.rotation.z = Math.PI / 2; g.add(body);
  g.add(mesh(new THREE.BoxGeometry(0.7, 0.08, 0.3), cream, 0, 0.48, 0));
  const legs = []; for (const [x, z] of [[0.36, 0.15], [0.36, -0.15], [-0.36, 0.15], [-0.36, -0.15]]) { const lg = new THREE.Group(); lg.position.set(x, 0.6, z); lg.add(mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.52, 10), fur, 0, -0.26, 0), mesh(new THREE.SphereGeometry(0.09, 10, 8), cream, 0.03, -0.53, 0)); g.add(lg); legs.push(lg); }
  const head = new THREE.Group(); head.position.set(0.62, 0.92, 0); g.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.27, 20, 16), fur));
  const muzzle = mesh(new THREE.SphereGeometry(0.14, 16, 12), cream, 0.2, -0.07, 0); muzzle.scale.set(0.8, 0.75, 1.3); head.add(muzzle);
  head.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), std({ color: '#d14f6b' }), 0.31, -0.01, 0));
  for (const z of [0.11, -0.11]) head.add(mesh(new THREE.SphereGeometry(0.06, 12, 10), std({ color: '#ffffff' }), 0.21, 0.08, z), mesh(new THREE.SphereGeometry(0.03, 10, 8), ink, 0.26, 0.09, z), mesh(new THREE.ConeGeometry(0.08, 0.13, 8), fur, -0.02, 0.26, z * 1.5));
  const mouth = mesh(new THREE.SphereGeometry(0.1, 14, 10), std({ color: '#7a1616' }), 0.25, -0.15, 0); mouth.scale.set(0.5, 0.05, 1); head.add(mouth);
  const fangs = []; for (const z of [0.05, -0.05]) { const f = mesh(new THREE.ConeGeometry(0.018, 0.06, 5), std({ color: '#ffffff' }), 0.29, -0.13, z).rotateX(Math.PI); head.add(f); fangs.push(f); }
  const segs = []; let par = g; for (let i = 0; i < 6; i++) { const sg = new THREE.Group(); sg.position.set(i ? 0 : -0.6, i ? 0.13 : 0.8, 0); sg.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.14, 8), i === 5 ? ink : fur, 0, 0.07, 0)); par.add(sg); par = sg; segs.push(sg); }
  segs[0].rotation.z = 0.9;
  const bitePt = new THREE.Object3D(); bitePt.position.set(0.3, -0.16, 0); head.add(bitePt);
  castAll(g);
  return { root: g, head, legs, segs, mouth, fangs, bitePt, anim(t, open = 0, run = 0) { mouth.scale.y = 0.05 + open * 0.9; mouth.position.y = -0.15 - open * 0.04; fangs.forEach(f => { f.visible = open > 0.2; }); segs.forEach((s, i) => { if (i) s.rotation.z = 0.25 + Math.sin(t * 4 - i) * 0.15; }); legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 14 + i * Math.PI) * 0.5 * run; }); head.rotation.z = Math.sin(t * 2) * 0.05; } };
}
function buildElephant(name) {
  const g = named(new THREE.Group(), name), skin = std({ color: '#9aa3ad', roughness: 0.85 }), pink = std({ color: '#e7a3b1' }), white = std({ color: '#fbfbf2' }), ink = std({ color: '#111111' });
  const body = mesh(new THREE.SphereGeometry(0.8, 24, 18), skin, 0, 1.25, 0); body.scale.set(1.3, 0.95, 0.9); g.add(body);
  for (const [x, z] of [[0.6, 0.38], [0.6, -0.38], [-0.6, 0.38], [-0.6, -0.38]]) { g.add(mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.9, 14), skin, x, 0.45, z)); for (let k = -1; k <= 1; k++) g.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), white, x + 0.2, 0.06, z + k * 0.08)); }
  const head = new THREE.Group(); head.position.set(1.05, 1.6, 0); g.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.52, 22, 16), skin));
  const ears = []; for (const z of [0.5, -0.5]) { const e = new THREE.Group(); e.position.set(-0.1, 0.05, z); const d = mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.05, 24), skin); d.rotation.x = Math.PI / 2; const inn = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 24), pink, 0, 0, Math.sign(z) * 0.02); inn.rotation.x = Math.PI / 2; e.add(d, inn); head.add(e); ears.push(e); }
  for (const z of [0.22, -0.22]) head.add(mesh(new THREE.SphereGeometry(0.07, 12, 10), white, 0.42, 0.15, z), mesh(new THREE.SphereGeometry(0.035, 10, 8), ink, 0.48, 0.16, z));
  for (const z of [0.16, -0.16]) { const tk = mesh(new THREE.ConeGeometry(0.05, 0.32, 10), white, 0.45, -0.3, z); tk.rotation.z = -1.9; head.add(tk); }
  const trunk = []; let par = head;
  for (let i = 0; i < 8; i++) { const sg = new THREE.Group(); sg.position.set(i ? 0 : 0.42, i ? -0.15 : -0.12, 0); const r = 0.15 - i * 0.012; sg.add(mesh(new THREE.CylinderGeometry(r, r - 0.012, 0.17, 12), skin, 0, -0.075, 0)); par.add(sg); par = sg; trunk.push(sg); }
  const tip = new THREE.Object3D(); tip.position.y = -0.16; par.add(tip);
  const tail = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), skin, -1.05, 1.1, 0); tail.rotation.z = -0.4; g.add(tail);
  castAll(g);
  return { root: g, head, ears, trunk, tip, tail, anim(t, raise = 0) { trunk.forEach((s, i) => { s.rotation.z = 0.08 * Math.sin(t * 2 - i * 0.5) + raise * (i < 2 ? 0.3 : 0.36); }); ears.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * (0.5 + Math.sin(t * 3) * 0.15); }); tail.rotation.x = Math.sin(t * 4) * 0.3; } };
}
function buildScooter(name) {
  const g = named(new THREE.Group(), name), red = std({ color: '#dc2626', roughness: 0.4 }), blk = std({ color: '#1f2937' });
  for (const x of [-0.45, 0.45]) g.add(mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 24), blk, x, 0.27, 0));
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.12, 0.28), red, 0, 0.42, 0), mesh(new THREE.BoxGeometry(0.4, 0.3, 0.3), red, -0.25, 0.6, 0), mesh(new THREE.BoxGeometry(0.45, 0.08, 0.28), blk, -0.25, 0.78, 0), mesh(new THREE.BoxGeometry(0.12, 0.7, 0.2), red, 0.42, 0.75, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 8).rotateX(Math.PI / 2), blk, 0.42, 1.1, 0), mesh(new THREE.SphereGeometry(0.08, 10, 8), std({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 0.5 }), 0.5, 0.95, 0));
  castAll(g); return g;
}
const texUniform = makeCanvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4e7d3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b6129'; g.fillRect(0, 300, w, 30); g.fillStyle = '#fde047'; g.font = 'bold 52px sans-serif'; g.fillText('MANDOR', 40, 170); });
const texRobe = makeCanvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#f5d76e'; g.fillRect(0, 0, w, 24); g.fillRect(0, 470, w, 42); g.fillStyle = 'rgba(0,0,0,.06)'; for (let x = 0; x < w; x += 48) g.fillRect(x, 24, 10, 446); });

// ============================================================ SET 1: KOLAM BUAYA
const setB = outdoorSet('BUAYA');
{
  const rimM = std({ color: '#9e9e9e', roughness: 0.9 });
  const water = mesh(new THREE.PlaneGeometry(4.2, 2.4), std({ color: '#3a7ca5', roughness: 0.15, metalness: 0.1 }), 2.0, 0.1, -1.1); water.rotation.x = -Math.PI / 2; setB.add(water);
  setB.add(mesh(new THREE.BoxGeometry(4.5, 0.2, 0.15), rimM, 2.0, 0.1, 0.12), mesh(new THREE.BoxGeometry(4.5, 0.2, 0.15), rimM, 2.0, 0.1, -2.32), mesh(new THREE.BoxGeometry(0.15, 0.2, 2.6), rimM, -0.2, 0.1, -1.1), mesh(new THREE.BoxGeometry(0.15, 0.2, 2.6), rimM, 4.2, 0.1, -1.1));
  for (let i = 0; i < 6; i++) { const lily = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 12), std({ color: '#43a047' }), 0.8 + (i * 0.71) % 3.2, 0.12, -1.9 + (i * 0.43) % 1.5); setB.add(lily); }
  zFence(setB, -4.5, 4.5, -2.9, 1.1);
  sign(setB, 'KOLAM BUAYA', 'dilarang mendekat', { bg: '#fde047', fg: '#14100d', w: 1.1, h: 0.55, pos: [-1.3, 1.45, -2.82] });
  const bank = mesh(new THREE.CircleGeometry(2.0, 32), std({ map: texMud, roughness: 0.95 }), 0.3, 0.012, 0.9); bank.rotation.x = -Math.PI / 2; setB.add(bank);
  setB.add(mesh(new THREE.BoxGeometry(0.5, 0.25, 0.4), std({ color: '#8d6e63' }), -3.3, 0.12, 0.4));    // bucket crate
  recvAll(bank); recvAll(water);
}
const croc = buildCroc('croc', 1.05); croc.root.position.set(1.25, 0, 0.7); croc.root.rotation.y = Math.PI; setB.add(croc.root); addContactShadow(setB, 1.25, 0, 0.7, 0.9, 0.45); reg('croc', croc.root);
const scooter = buildScooter('scooter'); scooter.position.set(-2.6, 0, -1.4); scooter.rotation.y = 0.5; setB.add(scooter); addContactShadow(setB, -2.6, 0, -1.4, 0.6, 0.3); reg('scooter', scooter);
const billTag = sign(setB, 'CICILAN', 'bulan 1 dari 60', { bg: '#ef4444', fg: '#ffffff', w: 0.75, h: 0.42, pos: [-2.55, 1.45, -1.25], rotY: 0.35 });
const kB = buildKuntod(setB, 'kuntodB', [-1.0, 0, 0.7], { work: true });
const mandor = makeChar(setB, 'mandor', { role: 'dokter', shirtTex: texUniform, skin: '#e2b48a', hairColor: '#2b1a12' }, [-2.3, 0, 0.0], 0.6);
const whistle = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8), std({ color: '#f59e0b' })); whistle.rotation.z = Math.PI / 2; mandor.handR.add(whistle);
const broomB = buildBroom(); setB.add(broomB);
const phone = mesh(new THREE.BoxGeometry(0.08, 0.14, 0.015), std({ color: '#111827', emissive: '#60a5fa', emissiveIntensity: 0.6 }), 0, -0.04, 0.03); kB.handL.add(phone);
const krauk = sign(setB, 'KRAUK!', '', { bg: '#fde047', w: 0.6, h: 0.32, pos: [0.25, 1.15, 1.15] });

// ============================================================ SET 2: KANDANG MACAN
const setM = outdoorSet('MACAN', { ground: texMud });
{
  const wallM = std({ color: '#bdbdbd', roughness: 0.9 });
  setM.add(mesh(new THREE.BoxGeometry(0.2, 0.65, 3.6), wallM, -0.2, 0.33, 0.0));
  const barM = std({ color: '#37474f', metalness: 0.6, roughness: 0.4 });
  for (let i = 0; i < 16; i++) setM.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 8), barM, -0.1 + i * 0.25, 1.3, -1.8));
  setM.add(mesh(new THREE.BoxGeometry(4.0, 0.08, 0.08), barM, 1.8, 2.6, -1.8));
  const rock = mesh(new THREE.DodecahedronGeometry(0.5, 0), std({ color: '#8d8d8d' }), 2.6, 0.3, -0.9); rock.scale.y = 0.6; setM.add(rock);
  const log = mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.6, 12).rotateZ(Math.PI / 2), std({ color: '#795548' }), 1.6, 0.18, -1.3); setM.add(log);
  sign(setM, 'AWAS MACAN', 'jam makan 12.00', { bg: '#f97316', fg: '#ffffff', w: 1.0, h: 0.5, pos: [-1.6, 1.5, -1.75] });
  castAll(rock); castAll(log);
}
const tiger = buildTiger('tiger'); tiger.root.position.set(1.1, 0, 0.5); tiger.root.rotation.y = Math.PI; setM.add(tiger.root); const tigerSh = addContactShadow(setM, 1.1, 0, 0.5, 0.7, 0.35); reg('tiger', tiger.root);
const kM = buildKuntod(setM, 'kuntodM', [-1.2, 0, 0.6], { work: true });
const stick = new THREE.Group(); stick.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), std({ color: '#8d6e63' }), 0, 0.45, 0)); setM.add(stick);
const meat = new THREE.Group(); meat.add(mesh(new THREE.SphereGeometry(0.12, 14, 10), std({ color: '#c0392b', roughness: 0.6 })), mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 8).rotateZ(Math.PI / 2), std({ color: '#f5f0e1' }), 0.12, 0, 0)); meat.children[0].scale.set(1.2, 0.8, 0.9); castAll(meat); setM.add(meat);
const cloth = mesh(new THREE.BoxGeometry(0.28, 0.16, 0.03), std({ color: '#a1834f', roughness: 0.85 })); setM.add(cloth);
const robek = sign(setM, 'BREET!', '', { bg: '#fde047', w: 0.6, h: 0.32, pos: [-1.6, 1.0, 1.0] });

// ============================================================ SET 3: KANDANG GAJAH
const setG = outdoorSet('GAJAH', { ground: texMud });
{
  zFence(setG, -4.5, 4.5, -2.6, 1.3, '#795548');
  for (const [x, z] of [[-2.8, -1.6], [-2.1, -1.9], [3.0, -1.7]]) { const hb = mesh(new THREE.BoxGeometry(0.8, 0.5, 0.5), std({ color: '#e6c35c', roughness: 1 }), x, 0.25, z); setG.add(hb); castAll(hb); }
  const tub = new THREE.Group(); tub.add(mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.4, 18), std({ color: '#90a4ae', metalness: 0.4 }), 0, 0.2, 0), mesh(new THREE.CircleGeometry(0.32, 18).rotateX(-Math.PI / 2), std({ color: '#64b5f6' }), 0, 0.38, 0)); tub.position.set(-2.0, 0, 0.9); setG.add(tub); castAll(tub);
  sign(setG, 'KANDANG GAJAH', 'mandi jam 16.00', { bg: '#0ea5e9', fg: '#ffffff', w: 1.2, h: 0.55, pos: [-1.4, 1.75, -2.52] });
}
const ele = buildElephant('elephant'); ele.root.position.set(1.35, 0, -0.3); ele.root.rotation.y = Math.PI * 0.88; setG.add(ele.root); addContactShadow(setG, 1.35, 0, -0.3, 1.4, 0.8); reg('elephant', ele.root);
const kG = buildKuntod(setG, 'kuntodG', [-0.35, 0, 0.75], { work: true });
const brush = buildBroom(1.0); setG.add(brush);
const foam = [], drops = [], drips = [];
for (let i = 0; i < 14; i++) { const f = mesh(new THREE.SphereGeometry(0.06 + (i % 3) * 0.02, 10, 8), std({ color: '#ffffff', roughness: 0.3 })); setG.add(f); foam.push(f); }
for (let i = 0; i < 26; i++) { const d = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: '#7cc8f8', toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false }))); setG.add(d); drops.push(d); }
for (let i = 0; i < 10; i++) { const d = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#7cc8f8', toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false }))); setG.add(d); drips.push(d); }
const puddle = mesh(new THREE.CircleGeometry(0.6, 24), std({ color: '#5aa9e6', roughness: 0.1 }), -0.35, 0.01, 0.8); puddle.rotation.x = -Math.PI / 2; setG.add(puddle);

// ============================================================ SET 4: RUMAH
const setR = makeSet('RUMAH');
const home = dressLivingRoom(setR, { poster: false });
const rWinMat = setR.getObjectByName('window').children[0].material; const rSpots = []; setR.traverse(o => { if (o.isSpotLight) rSpots.push(o); });
const lamp = new THREE.Group(); lamp.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), std({ color: '#374151' }), 0, 0.75, 0), mesh(new THREE.ConeGeometry(0.25, 0.3, 16, 1, true), std({ color: '#fde68a', emissive: '#fde68a', emissiveIntensity: 0.4, side: THREE.DoubleSide }), 0, 1.6, 0)); lamp.position.set(0.55, 0, -1.7); setR.add(lamp); castAll(lamp);
const homeFan = buildFan('#16a34a', 'ANGIN'); homeFan.root.position.set(-2.3, 0, -0.9); homeFan.root.rotation.y = 0.7; setR.add(homeFan.root); castAll(homeFan.root);
LIFE.push((t) => { if (!setR.visible) return; homeFan.blades.rotation.z = t * 14; homeFan.yaw.rotation.y = Math.sin(t * 0.8) * 0.6; });
const lampLight = new THREE.PointLight('#ffcf8a', 0, 6, 1.5); lampLight.position.set(0.55, 1.5, -1.5); setR.add(lampLight);
function roomLight(mode) {
  rWinMat.emissive.set(mode === 'night' ? '#1b2650' : mode === 'sunset' ? '#ff8f45' : '#a5dcff'); rWinMat.color.set(mode === 'night' ? '#22305c' : mode === 'sunset' ? '#ffb27a' : '#bfe6ff');
  rSpots.forEach(s => { s.intensity = mode === 'night' ? 0.3 : 6; s.color.set(mode === 'sunset' ? '#ff9a4d' : '#ffe2a8'); });
  lampLight.intensity = mode === 'night' ? 3.5 : 0;
}
// TEST chart: kerja 16 j vs tidur 4 j
const chart = named(new THREE.Group(), 'chart'); chart.position.set(-0.55, 1.95, -2.06); setR.add(chart);
chart.add(mesh(new THREE.BoxGeometry(1.7, 1.35, 0.04), std({ color: '#f8fafc' })));
chart.add(mesh(new THREE.BoxGeometry(1.6, 0.18, 0.02), std({ map: makeLabelTex('#0f172a', '#fde047', 'SEHARI = 24 JAM') }), 0, 0.55, 0.03));
const barK = mesh(new THREE.BoxGeometry(0.4, 1, 0.05), std({ color: '#ef4444' }), -0.38, 0, 0.04), barT = mesh(new THREE.BoxGeometry(0.4, 1, 0.05), std({ color: '#3b82f6' }), 0.38, 0, 0.04); chart.add(barK, barT);
chart.add(mesh(new THREE.BoxGeometry(0.62, 0.15, 0.02), std({ map: makeLabelTex('#ef4444', '#fff', 'KERJA') }), -0.38, -0.56, 0.04), mesh(new THREE.BoxGeometry(0.62, 0.15, 0.02), std({ map: makeLabelTex('#3b82f6', '#fff', 'TIDUR') }), 0.38, -0.56, 0.04));
castAll(chart); reg('chart', chart);
// dream bubble
const dream = named(new THREE.Group(), 'dream'); setR.add(dream);
{ const cm = std({ color: '#ffffff', roughness: 0.5 });
  for (const [x, y, r] of [[0, 0, 0.42], [-0.38, -0.05, 0.3], [0.38, -0.04, 0.32], [-0.18, 0.22, 0.3], [0.2, 0.24, 0.3]]) dream.add(mesh(new THREE.SphereGeometry(r, 16, 12), cm, x, y, -0.2));
  for (const [x, y, r] of [[0.55, -0.5, 0.08], [0.75, -0.75, 0.05]]) dream.add(mesh(new THREE.SphereGeometry(r, 10, 8), cm, x, y, 0)); }
const dCroc = buildCroc('dCroc', 0.22), dTiger = buildTiger('dTiger'), dEle = buildElephant('dEle');
dTiger.root.scale.setScalar(0.26); dEle.root.scale.setScalar(0.17);
dCroc.root.position.set(-0.3, -0.05, 0.25); dTiger.root.position.set(0.0, -0.18, 0.28); dEle.root.position.set(0.3, -0.2, 0.25);
dream.add(dCroc.root, dTiger.root, dEle.root); castAll(dream); reg('dream', dream);
// salary vs installments
const table = buildTable(setR, { w: 1.6, d: 0.8, pos: [-0.5, 0, 0.55] }); recvAll(table);
const coins = [], bills = [];
for (let i = 0; i < 4; i++) { const c = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 18), std({ color: '#facc15', metalness: 0.6, roughness: 0.3 }), -0.95, 0.95 + i * 0.032, 0.55); setR.add(c); coins.push(c); }
for (let i = 0; i < 26; i++) { const b = mesh(new THREE.BoxGeometry(0.3, 0.03, 0.22), std({ map: makeLabelTex('#ffffff', '#ef4444', 'TAGIHAN') }), -0.1, 0.95 + i * 0.034, 0.55); b.rotation.y = (i * 0.37) % 0.3 - 0.15; setR.add(b); bills.push(b); }
reg('stacks', table);
const lblGaji = sign(setR, 'GAJI', '', { bg: '#16a34a', fg: '#fff', w: 0.4, h: 0.18, pos: [-0.95, 0.75, 0.97] }), lblCic = sign(setR, 'CICILAN', '', { bg: '#ef4444', fg: '#fff', w: 0.5, h: 0.18, pos: [-0.1, 0.75, 0.97] });
const kR = buildKuntod(setR, 'kuntodR', [-1.4, 0, -0.4]);
const kT = buildKuntod(setR, 'kuntodT', [0.3, 0, 0.3], { old: true });
const cucu = makeChar(setR, 'cucu', { role: 'anak', shirtTex: texShirtStripes, skin: '#f1c69c', hairColor: '#2b1a12', heightScale: 0.82 }, [-0.55, 0, 0.55], 0.4);

// ============================================================ SET 5: SURGA
const setS = outdoorSet('SURGA', { sky: ['#9fd0ff', '#fde7f3', '#fff8dc'], ground: texCloudFloor, trees: false });
{
  const cm = std({ color: '#ffffff', roughness: 0.6 });
  for (let i = 0; i < 40; i++) { const a = i * 2.39, r = 3 + (i * 1.3) % 9; const c = mesh(new THREE.SphereGeometry(0.5 + (i % 4) * 0.25, 14, 10), cm, Math.sin(a) * r, 0.05, Math.cos(a) * r - 3); c.scale.y = 0.45; setS.add(c); }
  const gold = std({ color: '#f5c542', metalness: 0.6, roughness: 0.3 }), pil = std({ color: '#fdfcf7', roughness: 0.5 });
  for (const x of [-1.6, 1.6]) setS.add(mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.2, 18), pil, x, 1.6, -2.4), mesh(new THREE.SphereGeometry(0.28, 14, 10), gold, x, 3.3, -2.4));
  const arch = mesh(new THREE.TorusGeometry(1.6, 0.12, 12, 40, Math.PI), gold, 0, 3.2, -2.4); setS.add(arch);
  for (let i = 0; i < 9; i++) setS.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 8), gold, -1.2 + i * 0.3, 1.4, -2.45));
  sign(setS, 'LOWONGAN KERJA', 'surga · mulai besok', { bg: '#f5c542', fg: '#3b2a10', w: 1.2, h: 0.5, pos: [2.6, 1.4, -2.2], rotY: -0.3 });
  const pond = mesh(new THREE.CircleGeometry(1.2, 32), std({ color: '#7dd3fc', roughness: 0.1 }), 1.9, 0.03, 0.2); pond.rotation.x = -Math.PI / 2; setS.add(pond);
  setS.add(new THREE.HemisphereLight('#fffaf0', '#fde7f3', 0.6));
}
const crocS = buildCroc('crocS', 0.95); crocS.root.position.set(1.7, 0, 0.35); crocS.root.rotation.y = Math.PI; setS.add(crocS.root); reg('crocS', crocS.root);
const crocHalo = mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), std({ color: '#fde047', emissive: '#facc15', emissiveIntensity: 0.9 }), 0.05, 0.42, 0); crocHalo.rotation.x = Math.PI / 2; crocS.head.add(crocHalo);
const kS = buildKuntod(setS, 'kuntodS', [-0.7, 0, 0.6], { halo: true });
const malaikat = makeChar(setS, 'malaikat', { role: 'ibu', shirtTex: texRobe, skin: '#f3caa0', hairColor: '#f5d76e', hasBun: true, heightScale: 1.05 }, [0.55, 0, 0.1], -0.3);
{ const h = mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 32), std({ color: '#fde047', emissive: '#facc15', emissiveIntensity: 0.9 }), 0, 0.5, 0); h.rotation.x = Math.PI / 2; malaikat.headPivot.add(h);
  for (const s of [-1, 1]) { const w = mesh(new THREE.SphereGeometry(0.35, 14, 10), std({ color: '#ffffff', roughness: 0.6 }), s * 0.3, 1.0, -0.25); w.scale.set(0.35, 0.85, 0.15); w.rotation.z = s * 0.5; malaikat.root.add(w); } }
const broomS = buildBroom(); setS.add(broomS);
const sparkles = []; for (let i = 0; i < 16; i++) { const s = markSkipNormal(new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), new THREE.MeshBasicMaterial({ color: '#fde047', toneMapped: false }))); setS.add(s); sparkles.push(s); }
LIFE.push((t) => { if (!setS.visible) return; sparkles.forEach((s, i) => { const u = frac(t * 0.12 + i / 16); s.position.set(-3 + (i * 0.43) % 6, 0.3 + u * 3.5, -1.5 + (i % 4) * 0.8); s.rotation.y = t * 3 + i; }); });

// ============================================================ PER-SET ACTION
function updateB(t) {
  croc.anim(t, 0, 1); billTag.visible = false; krauk.visible = false; phone.visible = false;
  act(mandor, t, 'deadpan', {}); mandor.place(-2.3, 0, 0.0, 0.6); kB.place(-1.0, 0, 0.7, Math.PI / 2);
  let shake = 0;
  if (t < S(2)) {
    const tb = S(0, 0.55), bit = t >= tb;
    // broom: bristles sweep the ground, then end up in the crocodile's jaws
    kB.armL.rotation.x = -0.75; kB.armR.rotation.x = -0.75;
    if (!bit) { const sw = Math.sin(t * 7) * 0.22; zA.set(0.05 + sw * 0.4, 0.1, 0.75 + sw); act(kB, t, 'happy_arcs', {}); croc.anim(t, clamp((t - S(0, 0.3)) / (tb - S(0, 0.3))) * 0.9, 1); }
    else { croc.anim(t, 0.05, 2.5, t < S(1) ? 0.8 : 0.4); croc.mouthPt.getWorldPosition(zA); zA.y -= 0.02;
      const tug = Math.sin(t * 9) * 0.12; kB.place(-1.05 - Math.abs(tug), 0, 0.7, Math.PI / 2); kB.armL.rotation.x = kB.armR.rotation.x = -1.1;
      act(kB, t, t < S(1) ? 'shock' : 'angry', { sweat: true, vein: t >= S(1) }); zPop(krauk, t, tb); shake = t < tb + 0.4 ? 0.8 : 0; }
    kB.handR.getWorldPosition(zB); zStick(broomB, zA, zB); broomB.visible = true;
    if (t >= S(1)) { act(mandor, t, 'happy_arcs', {}, { talk: true }); mandor.armR.rotation.z = 2.2; }
    setHud(1, t < S(1) ? 'UMUR 24 · KERJA PERTAMA' : 'HARI PERTAMA', t < S(1) ? 'Penjaga kolam buaya' : 'Sapu disita buaya', t < S(1) ? 'HARI 1' : 'SAPU -1', 20);
  } else { // cicilan
    const u = U(2, t); broomB.visible = false; kB.place(-1.75, 0, -0.55, 0.9); mandor.place(0.2, 0, -0.5, -1.2); kB.armL.rotation.x = -1.25; phone.visible = true;
    act(kB, t, u < 0.5 ? 'skeptic' : 'shock', { sweat: u > 0.5 }); kB.headPivot.rotation.x = 0.25;
    zPop(billTag, t, S(2, 0.25)); croc.anim(t, 0.1 + Math.sin(t * 2) * 0.05, 1);
    setHud(1, 'CICILAN MOTOR', 'Jatuh tempo tiap tanggal 1', '1 / 60', 2);
  }
  return shake;
}
function updateM(t) {
  robek.visible = false; cloth.visible = false; kM.shorts.visible = kM.belt.visible = true;
  let shake = 0;
  if (t < S(4)) { // feeding with a too-short stick
    const u = U(3, t); kM.place(-1.2, 0, 0.6, Math.PI / 2); kM.armR.rotation.x = -1.35; kM.armL.rotation.x = -1.2;
    act(kM, t, u < 0.5 ? 'happy_arcs' : 'skeptic', { sweat: u > 0.5 });
    kM.handR.getWorldPosition(zB); zA.set(zB.x + 0.85, zB.y + 0.15 + Math.sin(t * 3) * 0.05, zB.z); zStick(stick, zB, zA); meat.position.copy(zA); meat.visible = true; stick.visible = true;
    const tx = lerp(1.6, 0.75, M.smooth(clamp(u / 0.7))); tiger.root.position.set(tx, 0, 0.6); tigerSh.position.set(tx, 0.004, 0.6); tiger.root.rotation.set(0, Math.PI, 0);
    tiger.anim(t, u > 0.6 ? 0.5 + Math.sin(t * 6) * 0.3 : 0.1, u < 0.7 ? 0.6 : 0); tiger.head.rotation.y = Math.sin(t * 1.5) * 0.2;
    setHud(1, 'SIANG · KERJA SAMPINGAN', 'Kasih makan macan', '12.00', 50);
  } else { // lunge: meat + shorts gone
    const u = U(4, t), tl = S(4, 0.25), k = clamp((t - tl) / 0.45);
    const tx = lerp(0.75, -0.55, M.easeOut(k)); tiger.root.position.set(tx, Math.sin(k * Math.PI) * 0.75, 0.6); tigerSh.position.set(tx, 0.004, 0.6); tiger.root.rotation.set(0, Math.PI, -Math.sin(k * Math.PI) * 0.35);
    tiger.anim(t, k < 1 ? 0.9 : 0.15, 0); meat.visible = t < tl + 0.35; stick.visible = t < tl + 0.35;
    if (meat.visible) { kM.handR.getWorldPosition(zB); zA.set(zB.x + 0.85, zB.y + 0.15, zB.z); zStick(stick, zB, zA); meat.position.copy(zA); }
    const torn = t >= tl + 0.35, run = clamp((t - tl - 0.35) / 1.2);
    kM.shorts.visible = kM.belt.visible = !torn;
    kM.place(lerp(-1.2, -2.6, M.easeOut(run)), Math.abs(Math.sin(t * 16)) * 0.1 * (run > 0 && run < 1 ? 1 : 0), 0.6 + run * 0.4, torn ? -Math.PI / 2 + 0.6 : Math.PI / 2);
    act(kM, t, torn ? 'shock' : 'skeptic', { sweat: true }); if (torn) { kM.armL.rotation.z = -2.4; kM.armR.rotation.z = 2.4; }
    if (torn) { cloth.visible = true; tiger.bitePt.getWorldPosition(zA); cloth.position.copy(zA); cloth.rotation.set(0, 0, Math.sin(t * 10) * 0.3); }
    zPop(robek, t, tl + 0.35); shake = t > tl + 0.3 && t < tl + 0.8 ? 0.7 : 0;
    setHud(1, 'MACAN LAPAR', 'Tongkat pendek · celana robek', torn ? 'CELANA -1' : 'AWAS!', torn ? 100 : 70);
  }
  return shake;
}
function updateG(t) {
  const u = U(5, t), tsp = S(5, 0.45), spray = clamp((t - tsp) / 0.4) * (1 - clamp((t - S(5, 0.85)) / 0.3));
  ele.anim(t, spray > 0 ? 0.62 * Math.min(1, spray * 2) : 0);
  kG.place(-0.35, 0, 0.75, 1.1); kG.armL.rotation.x = kG.armR.rotation.x = -1.2 + Math.sin(t * 8) * 0.25 * (t < tsp ? 1 : 0);
  act(kG, t, t < tsp ? 'happy_arcs' : spray > 0.2 ? 'shock' : 'deadpan', { sweat: t >= tsp }, { talk: t < tsp && u > 0.15 });
  kG.handR.getWorldPosition(zB); zA.set(0.55, 1.25 + Math.sin(t * 8) * 0.12, 0.25); zStick(brush, zB, zA); brush.visible = t < tsp + 0.3;
  foam.forEach((f, i) => { f.visible = u > 0.08; f.position.set(0.4 + (i % 5) * 0.12, 0.95 + Math.floor(i / 5) * 0.18 + Math.sin(t * 3 + i) * 0.02, 0.35 - (i % 3) * 0.08); f.scale.setScalar(Math.min(1, (u - 0.08) * 4)); });
  ele.tip.getWorldPosition(zA); kG.headPivot.getWorldPosition(zB); zB.y += 0.6;
  drops.forEach((d, i) => { const w = frac(t * 1.6 + i / drops.length); d.visible = spray > 0.05; d.position.lerpVectors(zA, zB, w); d.position.y += Math.sin(w * Math.PI) * 0.45; d.position.x += Math.sin(i * 7.1) * 0.08 * w; d.position.z += Math.cos(i * 3.3) * 0.08 * w; });
  const wet = clamp((t - tsp - 0.3) / 0.5);
  drips.forEach((d, i) => { d.visible = wet > 0; const w = frac(t * 1.2 + i / drips.length); d.position.set(-0.35 + Math.sin(i * 2.4) * 0.25, 1.9 - w * 1.85, 0.75 + Math.cos(i * 2.4) * 0.2); });
  puddle.scale.setScalar(0.2 + wet * 1.0); puddle.visible = wet > 0;
  setHud(1, 'SORE · MANDIIN GAJAH', 'Lalu disemprot balik', wet > 0 ? 'BASAH 100%' : '16.00', 30 + wet * 70);
  return spray > 0.3 && spray < 0.6 ? 0.25 : 0;
}
function updateR(t) {
  zShow(kR, t < S(9)); zShow(kT, t >= S(9)); zShow(cucu, t >= S(9));
  chart.visible = t >= S(6) && t < S(7); dream.visible = false; [table, lblGaji, lblCic, ...coins, ...bills].forEach(o => { o.visible = t >= S(8) && t < S(9); });
  kR.root.rotation.set(0, kR.root.rotation.y, 0);
  roomLight(t < S(8) ? 'night' : t >= S(11) ? 'sunset' : 'day');
  if (t < S(7)) { // TEST: 16 h work vs 4 h sleep
    const u = U(6, t), gk = clamp((u - 0.1) / 0.35), gt = clamp((u - 0.55) / 0.3);
    barK.scale.y = 0.02 + gk * 0.98 * (16 / 16) * 0.8; barK.position.y = -0.45 + barK.scale.y / 2; barT.scale.y = 0.02 + gt * 0.98 * (4 / 16) * 0.8; barT.position.y = -0.45 + barT.scale.y / 2;
    kR.place(-1.75, 0, -0.35, 0.5); act(kR, t, u < 0.55 ? 'deadpan' : 'shock', { sweat: u > 0.55 }, { talk: u < 0.5 }); kR.armR.rotation.z = 1.9; kR.headPivot.rotation.x = 0.1;
    setHud(1, 'BANDINGKAN', 'Kerja vs tidur, sehari', u < 0.55 ? Math.round(gk * 16) + ' JAM' : Math.round(gt * 4) + ' JAM', u < 0.55 ? gk * 67 : gt * 17);
    setStamp(t, S(6, 0.82), S(7) + 0.1, 'CUMA 4 JAM!');
  } else if (t < S(8)) { // lying on the sofa, still dreaming of work
    const u = U(7, t); kR.place(2.7, 0.62, -1.4, 0); kR.root.rotation.z = Math.PI / 2; act(kR, t, u < 0.3 ? 'blink' : 'skeptic', { sweat: u > 0.5 });
    dream.visible = u > 0.12; dream.position.set(1.45, 2.35 + Math.sin(t * 1.5) * 0.04, -1.2); dream.scale.setScalar(pop(t, S(7, 0.12), 0.4) * 1.1);
    dCroc.anim(t, 0.4 + Math.sin(t * 5) * 0.4, 2); dTiger.anim(t, 0.5, 1); dEle.anim(t, 0.4 + Math.sin(t * 2) * 0.2);
    dCroc.root.rotation.y = Math.sin(t * 2) * 0.4; dTiger.root.rotation.y = -0.6 + Math.sin(t * 2.3) * 0.3; dEle.root.rotation.y = 2.6;
    setHud(1, 'MALAM · REBAHAN', 'Badan tidur, kepala kerja', '23.59', 95);
  } else if (t < S(9)) { // age 30: salary +1 coin, installments +lots
    const u = U(8, t), nc = 2 + (u > 0.3 ? 1 : 0) + (u > 0.6 ? 1 : 0), nb = Math.min(bills.length, Math.floor(4 + clamp((u - 0.25) / 0.6) * 22));
    coins.forEach((c, i) => { c.visible = i < nc; }); bills.forEach((b, i) => { b.visible = i < nb; b.position.x = -0.1 + Math.sin(t * 3 + i * 0.4) * 0.01 * i * (u > 0.8 ? 1 : 0.2); });
    kR.place(-0.45, 0, -0.35, 0); act(kR, t, u < 0.35 ? 'big_grin' : u < 0.7 ? 'skeptic' : 'shock', { sweat: u > 0.7 }); kR.armR.rotation.z = u < 0.35 ? 2.4 : 0.2;
    setHud(1, 'UMUR 30', 'Gaji naik sedikit, cicilan naik banyak', u < 0.35 ? 'GAJI +5%' : 'CICILAN +200%', u * 100);
  } else { // retired, grandchild
    kT.place(0.35, 0, 0.2, -0.35); kT.headPivot.rotation.x = 0.1; kT.armR.rotation.z = 0.35;
    cucu.place(-0.5, 0, 0.55, 0.45);
    if (t < S(10)) { const u = U(9, t); act(kT, t, u < 0.5 ? 'happy_arcs' : 'deadpan', {}); act(cucu, t, u < 0.5 ? 'big_grin' : 'skeptic', {}, { talk: u > 0.45 }); cucu.armR.rotation.z = u > 0.45 ? 2.0 : 0.2;
      setHud(1, 'UMUR 60 · PENSIUN', 'Cucu bertanya', 'PENSIUN', 100);
    } else if (t < S(11)) { const u = U(10, t); act(kT, t, u < 0.2 ? 'deadpan' : 'happy_arcs', {}, { talk: u > 0.15 }); act(cucu, t, 'big_grin', {});
      dream.visible = u > 0.2; dream.position.set(0.3, 2.6, -0.1); dream.scale.setScalar(pop(t, S(10, 0.2), 0.4) * 0.9); dCroc.anim(t, 0.3, 1); dTiger.anim(t, 0.3, 0.5); dEle.anim(t, 0.5);
      setHud(1, 'DEMI KELUARGA', 'Buaya · macan · gajah', '36 TAHUN', 100);
    } else { const u = U(11, t); kT.place(0.3, 0, 0.2, -0.2); act(kT, t, u < 0.5 ? 'happy_arcs' : 'blink', {}); kT.headPivot.rotation.x = 0.12 + u * 0.1;
      act(cucu, t, 'happy_arcs', {}); cucu.place(-0.25, 0, 0.45, 0.6); cucu.armL.rotation.z = -1.0; cucu.armR.rotation.z = 1.0;
      setHud(1, 'LAKI-LAKI', 'Capeknya disimpan sendiri', 'SAMPAI AKHIR', 100 - u * 100);
    }
  }
  return 0;
}
function updateS(t) {
  crocS.anim(t, 0.05, 1); broomS.visible = true; act(malaikat, t, 'big_grin', {});
  malaikat.place(0.55, 0, 0.1, -0.3); malaikat.armR.rotation.x = -0.9; malaikat.handR.getWorldPosition(zB);
  let shake = 0;
  if (t < S(13)) { // Kuntod floats down, angel waits with the broom
    const u = U(12, t), k = M.smooth(clamp(u / 0.6));
    kS.place(-0.7, lerp(2.6, 0, k), 0.6, 0.3); act(kS, t, u < 0.6 ? 'happy_arcs' : 'big_grin', {}); kS.armL.rotation.z = -1.4 + Math.sin(t * 6) * 0.2; kS.armR.rotation.z = 1.4 - Math.sin(t * 6) * 0.2;
    kS.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.5 + Math.sin(t * 10) * 0.3 * (1 - k)); });
    zA.copy(zB); zA.y -= 1.0; zStick(broomS, zA, zB);
    setHud(1, 'SURGA', 'Akhirnya istirahat?', 'ISTIRAHAT?', 50);
  } else { // callback
    const u = U(13, t), tb = S(13, 0.55);
    act(malaikat, t, 'big_grin', {}, { talk: u < 0.6 }); malaikat.armR.rotation.x = -1.4;
    kS.place(-0.6, 0, 0.6, 0.5); act(kS, t, u < 0.3 ? 'big_grin' : 'shock', { sweat: u > 0.3, dread: u > 0.6 }); if (u > 0.3) { kS.armL.rotation.z = -2.4; kS.armR.rotation.z = 2.4; }
    if (t < tb) { zA.set(zB.x - 0.55, zB.y - 0.35, zB.z + 0.35); zStick(broomS, zA, zB); crocS.anim(t, clamp((t - S(13, 0.3)) / 0.4) * 0.9, 1.5); }
    else { crocS.anim(t, 0.05, 2.5, 0.8); crocS.mouthPt.getWorldPosition(zA); zStick(broomS, zA, zB); shake = t < tb + 0.4 ? 0.8 : 0; }
    setHud(1, 'LOWONGAN SURGA', 'Penjaga kolam buaya', 'MULAI BESOK', 100);
    setStamp(t, S(13, 0.7), DURATION + 1, 'MULAI BESOK!');
  }
  return shake;
}

// ============================================================ EPISODE
const EP = {
  title: 'EP KERJA · HIDUP UNTUK KERJA',
  hud: false,
  sets: { BUAYA: { badge: 'KOLAM BUAYA', update: updateB }, MACAN: { badge: 'KANDANG MACAN', update: updateM }, GAJAH: { badge: 'KANDANG GAJAH', update: updateG }, RUMAH: { badge: 'RUMAH KUNTOD', update: updateR }, SURGA: { badge: 'SURGA', update: updateS } },
  shots: [
    { set: 'BUAYA', at: [0, 0], keys: [[0, 0, AUTO(['kuntodB', 'croc'], { from: [0.2, 0.3, 1], mode: 'wide' })], [0, 0.5, AUTO(['kuntodB', 'croc'], { from: [0.45, 0.2, 1], mode: 'wide', pad: 0.95 }), 'easeOut']] },
    { set: 'BUAYA', at: [0, 0.5], keys: [[0, 0.5, AUTO(['croc'], { from: [0.3, 0.25, 1], pad: 1.15 })], [1, 0, AUTO(['croc', 'kuntodB'], { from: [0.1, 0.15, 1], mode: 'wide' })]] },
    { set: 'BUAYA', at: [1, 0], keys: [[1, 0, AUTO(['kuntodB', 'mandor'], { from: [-0.2, 0.2, 1], mode: 'wide' })], [2, 0, AUTO(['kuntodB', 'mandor', 'croc'], { from: [0.1, 0.25, 1], mode: 'wide' })]] },
    { set: 'BUAYA', at: [2, 0], keys: [[2, 0, AUTO(['kuntodB', 'scooter'], { from: [0.4, 0.2, 1], mode: 'wide' })], [3, 0, AUTO(['kuntodB', 'scooter'], { from: [0.15, 0.15, 1], mode: 'medium' })]] },
    { set: 'MACAN', at: [3, 0], keys: [[3, 0, AUTO(['kuntodM', 'tiger'], { from: [0.1, 0.25, 1], mode: 'wide' })], [3, 0.5, AUTO(['kuntodM', 'tiger'], { from: [0.3, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'MACAN', at: [3, 0.5], keys: [[3, 0.5, AUTO(['tiger'], { from: [0.2, 0.15, 1], pad: 1.2 })], [4, 0, AUTO(['tiger', 'kuntodM'], { from: [-0.1, 0.2, 1], mode: 'wide' })]] },
    { set: 'MACAN', at: [4, 0], keys: [[4, 0, AUTO(['tiger', 'kuntodM'], { from: [0.0, 0.25, 1], mode: 'wide', pad: 1.1 })], [4, 0.55, AUTO(['tiger', 'kuntodM'], { from: [-0.25, 0.2, 1], mode: 'wide', pad: 1.1 })]] },
    { set: 'MACAN', at: [4, 0.55], keys: [[4, 0.55, AUTO(['kuntodM'], { from: [0.1, 0.15, 1], mode: 'medium' })], [5, 0, AUTO(['kuntodM', 'tiger'], { from: [0.3, 0.2, 1], mode: 'wide' })]] },
    { set: 'GAJAH', at: [5, 0], keys: [[5, 0, AUTO(['kuntodG', 'elephant'], { from: [0.1, 0.25, 1], mode: 'wide' })], [5, 0.45, AUTO(['kuntodG', 'elephant'], { from: [0.35, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'GAJAH', at: [5, 0.45], keys: [[5, 0.45, AUTO(['kuntodG', 'elephant'], { from: [-0.3, 0.2, 1], mode: 'wide' })], [6, 0, AUTO(['kuntodG'], { from: [0.1, 0.1, 1], mode: 'medium' })]] },
    { set: 'RUMAH', at: [6, 0], keys: [[6, 0, AUTO(['chart', 'kuntodR'], { from: [0.5, 0.2, 1], mode: 'wide' })], [6, 0.5, AUTO(['chart', 'kuntodR'], { from: [0.15, 0.1, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'RUMAH', at: [6, 0.5], keys: [[6, 0.5, AUTO(['chart'], { from: [-0.25, 0.05, 1], pad: 1.15 })], [7, 0, AUTO(['chart'], { from: [0.1, 0.0, 1], pad: 1.0 })]] },
    { set: 'RUMAH', at: [7, 0], keys: [[7, 0, AUTO(['kuntodR'], { from: [0.3, 0.3, 1], mode: 'wide' })], [7, 0.5, AUTO(['kuntodR', 'dream'], { from: [-0.1, 0.16, 1], mode: 'wide' })]] },
    { set: 'RUMAH', at: [7, 0.5], keys: [[7, 0.5, AUTO(['dream'], { from: [-0.3, 0.1, 1], pad: 1.1 })], [8, 0, AUTO(['dream'], { from: [-0.1, 0.0, 1], pad: 1.35 })]] },
    { set: 'RUMAH', at: [8, 0], keys: [[8, 0, AUTO(['kuntodR', 'stacks'], { from: [-0.5, 0.25, 1], mode: 'wide' })], [8, 0.5, AUTO(['kuntodR', 'stacks'], { from: [-0.2, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'RUMAH', at: [8, 0.5], keys: [[8, 0.5, AUTO(['stacks'], { from: [0.45, 0.35, 1], pad: 1.1 })], [9, 0, AUTO(['stacks'], { from: [0.2, 0.15, 1], pad: 1.3 })]] },
    { set: 'RUMAH', at: [9, 0], keys: [[9, 0, AUTO(['kuntodT', 'cucu'], { from: [0.55, 0.25, 1], mode: 'wide' })], [9, 0.5, AUTO(['kuntodT', 'cucu'], { from: [0.3, 0.15, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'RUMAH', at: [9, 0.5], keys: [[9, 0.5, AUTO(['cucu'], { from: [-0.4, 0.05, 1], mode: 'close' })], [10, 0, AUTO(['cucu'], { from: [-0.15, 0.05, 1], mode: 'medium' })]] },
    { set: 'RUMAH', at: [10, 0], keys: [[10, 0, AUTO(['kuntodT'], { from: [0.3, 0.05, 1], mode: 'close' })], [10, 0.5, AUTO(['kuntodT', 'dream'], { from: [0.1, 0.1, 1], mode: 'wide' })]] },
    { set: 'RUMAH', at: [10, 0.5], keys: [[10, 0.5, AUTO(['kuntodT', 'cucu'], { from: [-0.25, 0.3, 1], mode: 'wide' })], [11, 0, AUTO(['kuntodT', 'cucu'], { from: [-0.2, 0.15, 1], mode: 'medium' })]] },
    { set: 'RUMAH', at: [11, 0], keys: [[11, 0, AUTO(['kuntodT', 'cucu'], { from: [0.2, 0.1, 1], mode: 'medium' })], [11, 0.5, AUTO(['kuntodT', 'cucu'], { from: [0.5, 0.25, 1], mode: 'wide' })]] },
    { set: 'RUMAH', at: [11, 0.5], keys: [[11, 0.5, AUTO(['kuntodT'], { from: [-0.3, 0.1, 1], mode: 'close' })], [12, 0, AUTO(['kuntodT', 'cucu'], { from: [0.0, 0.4, 1], mode: 'wide', pad: 1.15 })]] },
    { set: 'SURGA', at: [12, 0], keys: [[12, 0, AUTO(['malaikat', 'crocS'], { from: [0.1, 0.3, 1], mode: 'wide', pad: 1.3 })], [12, 0.5, AUTO(['malaikat', 'kuntodS'], { from: [0.2, 0.2, 1], mode: 'wide' })]] },
    { set: 'SURGA', at: [12, 0.5], keys: [[12, 0.5, AUTO(['kuntodS', 'malaikat'], { from: [-0.2, 0.15, 1], mode: 'wide' })], [13, 0, AUTO(['kuntodS', 'malaikat'], { from: [0.1, 0.15, 1], mode: 'medium' })]] },
    { set: 'SURGA', at: [13, 0], keys: [[13, 0, AUTO(['malaikat'], { from: [0.1, 0.1, 1], mode: 'medium' })], [13, 0.45, AUTO(['malaikat', 'kuntodS'], { from: [0.2, 0.15, 1], mode: 'wide' })]] },
    { set: 'SURGA', at: [13, 0.45], keys: [[13, 0.45, AUTO(['kuntodS', 'crocS', 'malaikat'], { from: [0.2, 0.25, 1], mode: 'wide' })], [13, 1.6, AUTO(['kuntodS', 'crocS', 'malaikat'], { from: [0.0, 0.3, 1], mode: 'wide', pad: 1.1 })]] },
  ],
  cues: {
    yank: [S(0, 0.55), S(13, 0.55)], pop: [S(0, 0.55), S(4, 0.25) + 0.35, S(7, 0.12), S(10, 0.2)], thump: [S(4, 0.25) + 0.45],
    ding: [S(2, 0.25), S(8, 0.3), S(8, 0.6)], meow: [S(3, 0.6), S(4, 0.25)], boing: [S(4, 0.25) + 0.35], squelch: [S(3, 0.2)],
    bubble: [[S(5, 0.08), S(5, 0.45)]], splash: [S(5, 0.45), S(5, 0.6)], meter: [[S(6, 0.1), S(6, 0.85)]], stamp: [S(6, 0.82), S(13, 0.7)],
    ticks: [[S(7, 0.1), S(7, 0.95)]], click: [S(2, 0.05)], zap: [S(12, 0.05)],
  },
};
