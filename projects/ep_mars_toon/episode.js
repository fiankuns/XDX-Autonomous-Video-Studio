// EP MARS · 100 HARI DI MARS — built with toon-3d-story-studio v2 (all cameras AUTO).
// Segments (script.txt): 0 hook bonk · 1 float · 2 gravity 38% · 3 scale test · 4 sol · 5 bonus hours/piket
// 6 air/cold · 7 radiation · 8 bones · 9 exercise · 10 MOXIE · 11 122 g ≈ dog 10 h · 12 message delay · 13 reply callback

// ============================================================ shared textures / builders
const suitTex = (tag, tagFront = false) => makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f28c38'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5b6770'; g.fillRect(0, 300, w, 40); g.fillRect(0, 0, w, 26);
  g.fillStyle = '#2bb3a3'; g.beginPath(); g.arc(256, 145, 30, 0, 7); g.fill();          // back patch
  g.font = 'bold 44px sans-serif';
  for (const x0 of tagFront ? [-100, 412] : [60]) { g.fillStyle = '#e8e2d6'; g.fillRect(x0, 110, 200, 70); g.fillStyle = '#2e3a45'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText(tag, x0 + 100, 160); g.textAlign = 'left'; }   // front = u 0/1 on a cylinder
});
const texSuit = suitTex('KUNTOD', true), texCrew = suitTex('KRU');
const texHabWall = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#e6eaee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a9b4bf'; g.lineWidth = 6;
  for (let x = 0; x <= w; x += 128) for (let y = 0; y <= h; y += 128) { g.strokeRect(x + 6, y + 6, 116, 116); g.fillStyle = '#c9d1d8'; for (const [a, b] of [[16, 16], [106, 16], [16, 106], [106, 106]]) { g.beginPath(); g.arc(x + a, y + b, 5, 0, 7); g.fill(); } }
}, 3, 2);
const texGrate = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#4b5563'; g.fillRect(0, 0, w, h); g.strokeStyle = '#374151'; g.lineWidth = 8;
  for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
  g.strokeStyle = '#6b7280'; g.lineWidth = 3; for (let i = 0; i <= h; i += 64) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
}, 5, 6);
const texDust = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#a65a3a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const s = 1 + (i * 7919 % 5); g.fillStyle = ['#8a4a30', '#c07850', '#74391f', '#b98665'][i % 4]; g.globalAlpha = 0.5; g.fillRect((i * 104729) % w, (i * 1299709) % h, s, s); }
  g.globalAlpha = 1;
}, 14, 14);
const texSky = makeCanvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6d3a2a'); gr.addColorStop(0.45, '#d08a5a'); gr.addColorStop(0.62, '#f0c08a'); gr.addColorStop(1, '#f0c08a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const texMarsView = makeCanvasTex(512, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a85a3a'); gr.addColorStop(0.6, '#f0b27a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8f4224'; g.beginPath(); g.moveTo(0, 170); for (let x = 0; x <= w; x += 32) g.lineTo(x, 150 + Math.sin(x * 0.03) * 22); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#c1663a'; g.fillRect(0, 205, w, 51); g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(400, 60, 14, 0, 7); g.fill();
});
// Kuntod = the studio's J-head hero rig (main character). Suit + glass bubble helmet outside, signature singlet inside.
function buildKuntod(set, name, pos, outfit = 'singlet') {
  const ch = makeChar(set, name, { rig: 'jhead', outfit, suitTex: texSuit, hairColor: '#5e3d24' }, pos);
  const helmet = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.64, 32, 22), new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.25, depthWrite: false })));
  helmet.position.set(-0.05, 0.56, 0);
  const ring = mesh(new THREE.TorusGeometry(0.24, 0.05, 10, 30), std({ color: '#e8e2d6' }), 0, -0.02, 0); ring.rotation.x = Math.PI / 2;
  ch.headPivot.add(helmet, ring); ch.helmet = (on) => { helmet.visible = ring.visible = on; };
  const pack = mesh(new THREE.BoxGeometry(0.36, 0.38, 0.18), std({ color: '#e8e2d6' }), 0, 0.5, -0.24); ch.root.add(pack); castAll(pack);
  ch.pack = pack; ch.packOn = (on) => { pack.visible = on; };
  return ch;
}
const HELMET_TOP = 0.745 + 0.56 + 0.64;
const HERO_TOP = 0.745 + 1.115;
/** NPC crew (old OXNEET rig): background life, reactions. */
function buildCrew(set, name, pos, rotY, opts = {}) { return makeChar(set, name, Object.assign({ role: 'dokter', shirtTex: texCrew, skin: '#f1c69c', hairColor: '#2b1a12' }, opts), pos, rotY); }
/** PIKO: knee-high capsule robot on one wheel, square face screen (reuses FACE_TEX moods), telescopic arm. */
function buildPiko(set, name, pos) {
  const root = named(new THREE.Group(), name), white = std({ color: '#f2f2ee', roughness: 0.45 }), teal = std({ color: '#2bb3a3', roughness: 0.4 });
  const wheel = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 20), std({ color: '#1f2a33' }), 0, 0.13, 0); wheel.rotation.z = Math.PI / 2; root.add(wheel);
  const body = new THREE.Group(); body.position.y = 0.25; root.add(body);
  body.add(mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.42, 24), white, 0, 0.22, 0), mesh(new THREE.TorusGeometry(0.215, 0.025, 8, 30).rotateX(Math.PI / 2), teal, 0, 0.12, 0));
  body.add(mesh(new THREE.BoxGeometry(0.18, 0.06, 0.02), std({ map: makeLabelTex('#f2f2ee', '#1f2a33', 'PIKO-01') }), 0, 0.3, 0.21));
  const head = named(new THREE.Group(), name + ':head'); head.position.y = 0.6; body.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 0.0, 0));
  head.add(mesh(new THREE.BoxGeometry(0.4, 0.2, 0.3), white, 0, 0.0, 0));
  head.add(mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ color: '#1f2a33' }), 0, 0.0, 0.152));
  const faceMat = new THREE.MeshBasicMaterial({ map: FACE_TEX.deadpan, transparent: true, depthWrite: false, color: '#7ff5e6' });
  const face = markSkipNormal(mesh(new THREE.PlaneGeometry(0.3, 0.3), faceMat, 0, -0.01, 0.156)); face.renderOrder = 5; head.add(face);
  head.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), std({ color: '#64748b' }), 0.12, 0.28, 0), mesh(new THREE.SphereGeometry(0.03, 8, 6), std({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.6 }), 0.12, 0.36, 0));
  const arm = new THREE.Group(); arm.position.set(0.23, 0.34, 0); body.add(arm);
  const seg = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), teal, 0, -0.5, 0); arm.add(seg);
  const hand = mesh(new THREE.SphereGeometry(0.05, 10, 8), white); arm.add(hand);
  root.position.set(...pos); set.add(root); castAll(root); const shadow = addContactShadow(set, pos[0], 0, pos[2], 0.26);
  reg(name, root, { kind: 'char', key: head });
  const P0 = { arm: 0.25, armZ: 0.2 };
  const p = {
    root, head, body, arm, shadow,
    place(x, z, ry = root.rotation.y) { root.position.set(x, 0, z); root.rotation.y = ry; shadow.position.set(x, 0.004, z); },
    reach(len = 0.25, rotZ = 0.2) { seg.scale.y = len; seg.position.y = -len / 2; hand.position.y = -len; arm.rotation.z = rotZ; },
    act(t, mood, { talk = false } = {}) {
      let m = mood; if (talk && frac(t * 6.2) < 0.45) m = 'talk'; if (frac(t / 3.1) < 0.05 && mood !== 'shock') m = 'blink';
      faceMat.map = FACE_TEX[m] || FACE_TEX.deadpan;
      body.position.y = 0.25 + Math.sin(t * 4) * 0.012; head.rotation.z = Math.sin(t * 1.9) * 0.06; wheel.rotation.x = 0;
    },
  };
  p.reach(); return p;
}
function popIn(obj, t, t0, show = true) { obj.visible = show && t >= t0; if (obj.visible) obj.scale.setScalar(pop(t, t0)); }
const tmp = V();

// ============================================================ SET 1: MARS SURFACE (outdoor, enclosed by hills + sky dome)
const setSurf = makeSet('SURFACE', { w: 16, h: 9, d: 18 });
{
  const ground = mesh(new THREE.PlaneGeometry(70, 70), std({ map: texDust, roughness: 0.95 }), 0, 0, 0); ground.rotation.x = -Math.PI / 2; setSurf.add(ground);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(45, 32, 16), new THREE.MeshBasicMaterial({ map: texSky, side: THREE.BackSide, toneMapped: false, fog: false })); setSurf.add(sky);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.3, r = 22 + (i % 3) * 4; const hill = mesh(new THREE.ConeGeometry(6 + (i % 4) * 2, 3 + (i % 5), 7), std({ color: ['#a9502b', '#b5532c', '#94441f'][i % 3], roughness: 1 }), Math.sin(a) * r, 0, Math.cos(a) * r - 4); hill.scale.y = 0.7; setSurf.add(hill); }
  for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 3 + (i * 1.7) % 9; const rock = mesh(new THREE.DodecahedronGeometry(0.12 + (i % 5) * 0.07, 0), std({ color: ['#7c3a1e', '#9a4a26', '#6b3219'][i % 3], roughness: 1 }), Math.sin(a) * r, 0.05, Math.cos(a) * r + 1); rock.rotation.set(i, i * 2, 0); setSurf.add(rock); }
  setSurf.add(new THREE.HemisphereLight('#ffd2a8', '#6b2e16', 1.1));
  const sun = new THREE.DirectionalLight('#ffe2bf', 1.4); sun.position.set(-6, 9, 6); setSurf.add(sun);
}
recvAll(setSurf);
const habitat = named(new THREE.Group(), 'habitat'); setSurf.add(habitat);
{
  const dome = mesh(new THREE.SphereGeometry(1.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std({ map: texHabWall, roughness: 0.5 }), 0, 0, -0.8); habitat.add(dome);
  habitat.add(mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.25, 32), std({ color: '#9ca3af' }), 0, 0.12, -0.8));
  habitat.add(mesh(new THREE.BoxGeometry(1.9, 2.5, 1.3), std({ map: texHabWall }), 0, 1.25, 1.05));
  habitat.add(mesh(new THREE.PlaneGeometry(1.5, 2.1), new THREE.MeshBasicMaterial({ color: '#2d2a33' }), 0, 1.05, 1.705));
  habitat.add(mesh(new THREE.BoxGeometry(0.4, 0.4, 0.05), std({ map: makeLabelTex('#f28c38', '#1f2a33', 'HAB-1') }), 0.0, 2.32, 1.72));
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.6; habitat.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8), std({ color: '#cbd5e1' }), Math.sin(a) * 1.7, 0.4, Math.cos(a) * 1.7 - 0.8)); }
  const panel = mesh(new THREE.BoxGeometry(1.6, 0.05, 0.9), std({ color: '#1e3a8a', metalness: 0.5, roughness: 0.3 }), -3.2, 0.8, -1.2); panel.rotation.x = -0.5; habitat.add(panel);
  habitat.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), std({ color: '#94a3b8' }), -3.2, 0.4, -1.2));
  castAll(habitat); recvAll(dome);
}
reg('habitat', habitat, { kind: 'area' });
const airlock = named(new THREE.Group(), 'airlock'); setSurf.add(airlock);
const LINTEL = HELMET_TOP + 0.18;
const frameMat = std({ color: '#475569', metalness: 0.4, roughness: 0.4 });
const AZ = 2.15; airlock.add(mesh(new THREE.BoxGeometry(0.12, LINTEL, 0.14), frameMat, -0.85, LINTEL / 2, AZ), mesh(new THREE.BoxGeometry(0.12, LINTEL, 0.14), frameMat, 0.85, LINTEL / 2, AZ), mesh(new THREE.BoxGeometry(1.82, 0.14, 0.16), frameMat, 0, LINTEL + 0.07, AZ));
for (const x of [-0.85, 0.85]) airlock.add(mesh(new THREE.BoxGeometry(0.1, 0.1, AZ - 1.7), frameMat, x, LINTEL + 0.07, (AZ + 1.7) / 2));
castAll(airlock); reg('airlock', airlock);
const kuntod = buildKuntod(setSurf, 'kuntod', [0, 0, 1.95], 'suit');
const bonk = sign(setSurf, 'DUK!', '', { bg: '#fde047', w: 0.55, h: 0.3, pos: [1.05, LINTEL - 0.25, 2.3], rotY: -0.2 });
// CO2 molecules + thermometer
const co2 = [];
for (let i = 0; i < 9; i++) { const m = named(new THREE.Group(), 'co2'); m.add(mesh(new THREE.SphereGeometry(0.07, 12, 8), std({ color: '#1f2937' })), mesh(new THREE.SphereGeometry(0.055, 12, 8), std({ color: '#ef4444' }), -0.11, 0, 0), mesh(new THREE.SphereGeometry(0.055, 12, 8), std({ color: '#ef4444' }), 0.11, 0, 0)); setSurf.add(m); co2.push(m); }
const co2Tag = sign(setSurf, '95% CO2', 'tekanan < 1% Bumi', { bg: '#ffffff', fg: '#b91c1c', w: 0.8, h: 0.34, pos: [-1.9, 1.85, 1.6], rotY: 0.3 });
const thermo = buildGauge('LUAR', '#0ea5e9', '-65°C'); thermo.root.position.set(-1.6, 0, 2.2); thermo.root.scale.setScalar(1.15); thermo.setValue(0.5); setSurf.add(thermo.root); addContactShadow(setSurf, -1.6, 0, 2.2, 0.3); reg('thermo', thermo.root);
const frost = []; for (let i = 0; i < 12; i++) { const f = mesh(new THREE.OctahedronGeometry(0.035, 0), std({ color: '#e0f2fe', emissive: '#bae6fd', emissiveIntensity: 0.4 })); setSurf.add(f); frost.push(f); }
// radiation streaks hitting the dome
const rays = [];
for (let i = 0; i < 10; i++) { const r = markSkipNormal(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.8, 6), new THREE.MeshBasicMaterial({ color: '#fde047', toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false }))); setSurf.add(r); rays.push(r); }
const sparks = []; for (let i = 0; i < 10; i++) { const s = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#fef08a', toneMapped: false, transparent: true, opacity: 0, depthWrite: false }))); setSurf.add(s); sparks.push(s); }
// MOXIE box + pipe + O2 tank
const moxie = named(new THREE.Group(), 'moxie'); moxie.position.set(2.3, 0, 1.0); setSurf.add(moxie);
moxie.add(mesh(new THREE.BoxGeometry(0.9, 0.3, 0.7), std({ color: '#64748b' }), 0, 0.15, 0));
moxie.add(mesh(new THREE.BoxGeometry(0.55, 0.45, 0.45), std({ color: '#d4a017', metalness: 0.75, roughness: 0.25 }), 0, 0.52, 0));
moxie.add(mesh(new THREE.BoxGeometry(0.5, 0.16, 0.02), std({ map: makeLabelTex('#1f2a33', '#fde047', 'MOXIE') }), 0, 0.55, 0.235));
const intake = mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.25, 12), std({ color: '#94a3b8' }), -0.2, 0.86, 0); moxie.add(intake);
moxie.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8).rotateZ(Math.PI / 2), std({ color: '#cbd5e1' }), 0.65, 0.55, 0));
const tankOut = named(new THREE.Group(), 'o2tankOut'); tankOut.position.set(1.15, 0, 0); moxie.add(tankOut);
tankOut.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.8, 18), std({ color: '#f8fafc', roughness: 0.3 }), 0, 0.45, 0), mesh(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#f8fafc' }), 0, 0.85, 0));
tankOut.add(mesh(new THREE.BoxGeometry(0.3, 0.14, 0.02), std({ map: makeLabelTex('#2563eb', '#fff', 'O2') }), 0, 0.5, 0.2));
castAll(moxie); reg('moxie', moxie); addContactShadow(setSurf, 2.6, 0, 1.0, 0.8, 0.5);
const bubbles = []; for (let i = 0; i < 8; i++) { const b = mesh(new THREE.SphereGeometry(0.045, 10, 8), std({ color: '#60a5fa', emissive: '#3b82f6', emissiveIntensity: 0.4, roughness: 0.1 })); setSurf.add(b); bubbles.push(b); }
const dustMotes = []; for (let i = 0; i < 30; i++) { const d = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.015, 5, 4), new THREE.MeshBasicMaterial({ color: '#f5c08a' }))); setSurf.add(d); dustMotes.push(d); }
const dish = new THREE.Group(); dish.position.set(1.2, 1.75, -0.8); habitat.add(dish);
dish.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), std({ color: '#cbd5e1' }), 0, 0.2, 0));
const bowl = mesh(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 3), std({ color: '#f1f5f9', side: THREE.DoubleSide }), 0, 0.45, 0); bowl.rotation.x = Math.PI * 0.65; dish.add(bowl); castAll(dish);
const flag = mesh(new THREE.PlaneGeometry(0.4, 0.22, 8, 1), std({ color: '#f28c38', side: THREE.DoubleSide }), -1.3, 1.9, 0.6); setSurf.add(flag, mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.0, 6), std({ color: '#94a3b8' }), -1.5, 1.0, 0.6));
LIFE.push((t) => { if (!setSurf.visible) return; dish.rotation.y = t * 0.8; const pa = flag.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, Math.sin(t * 5 + x * 9) * 0.04 * (x + 0.2)); } pa.needsUpdate = true; });
LIFE.push((t) => { if (!setSurf.visible) return; dustMotes.forEach((d, i) => { const u = frac(t * 0.08 + i * 0.137); d.position.set(-5 + u * 10, 0.2 + (i % 7) * 0.3 + Math.sin(t + i) * 0.1, -1 + (i % 9) * 0.8); }); });

// ============================================================ SET 2: HABITAT INTERIOR
const setHab = makeSet('HAB');
buildEnclosedRoom(setHab, { w: 6.4, h: 4.5, d: 8.5, wallMat: std({ map: texHabWall, roughness: 0.6 }), floorMat: std({ map: texGrate, roughness: 0.7, metalness: 0.3 }), ceilingColor: '#d6dde3' });
{
  const wf = std({ color: '#475569', metalness: 0.4 });
  setHab.add(mesh(new THREE.BoxGeometry(2.6, 1.6, 0.1), wf, 0.7, 2.05, -2.12), mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshBasicMaterial({ map: texMarsView, toneMapped: false }), 0.7, 2.05, -2.06));
  setHab.add(mesh(new THREE.BoxGeometry(0.06, 1.4, 0.06), wf, 0.7, 2.05, -2.04));
  const shelf = named(new THREE.Group(), 'hydro'); shelf.position.set(2.55, 0, -1.6); setHab.add(shelf);
  for (const y of [0.6, 1.2, 1.8]) { shelf.add(mesh(new THREE.BoxGeometry(1.0, 0.06, 0.5), std({ color: '#cbd5e1' }), 0, y, 0)); shelf.add(mesh(new THREE.BoxGeometry(0.9, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: '#f0abfc' }), 0, y + 0.5, 0.2)); for (let k = 0; k < 3; k++) { const p = mesh(new THREE.SphereGeometry(0.12, 10, 8), std({ color: k % 2 ? '#22c55e' : '#16a34a' }), -0.3 + k * 0.3, y + 0.14, 0); p.scale.set(1, 1.2, 0.8); shelf.add(p); } }
  castAll(shelf);
  sign(setHab, 'SOL 001', 'misi 100 hari', { bg: '#f28c38', fg: '#1f2a33', w: 0.9, h: 0.45, pos: [-0.9, 3.1, -2.08] });
  const door = named(new THREE.Group(), 'innerAirlock'); door.position.set(-3.08, 0, 1.0); setHab.add(door);
  door.add(mesh(new THREE.TorusGeometry(0.75, 0.1, 10, 30).rotateY(Math.PI / 2), wf, 0, 1.2, 0), mesh(new THREE.CircleGeometry(0.72, 30).rotateY(Math.PI / 2), std({ color: '#94a3b8', metalness: 0.5 }), 0.02, 1.2, 0));
  for (let i = 0; i < 3; i++) setHab.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.2, 10).rotateZ(Math.PI / 2), std({ color: i % 2 ? '#94a3b8' : '#f28c38' }), 0, 3.9 + i * 0.16, -1.9));
}
recvAll(setHab);
// two wall clocks (BUMI / MARS)
const clocks = named(new THREE.Group(), 'clocks'); clocks.position.set(-1.9, 2.15, -2.08); setHab.add(clocks);
const clockHands = [];
[['BUMI', '#2563eb', -0.45], ['MARS', '#c2410c', 0.45]].forEach(([lab, col, x]) => {
  clocks.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 32).rotateX(Math.PI / 2), std({ color: col }), x, 0, 0), mesh(new THREE.CircleGeometry(0.31, 32), std({ map: TEX.clock }), x, 0, 0.035));
  clocks.add(mesh(new THREE.BoxGeometry(0.5, 0.16, 0.02), std({ map: makeLabelTex(col, '#fff', lab) }), x, -0.5, 0.02));
  const hand = new THREE.Group(); hand.position.set(x, 0, 0.05); hand.add(mesh(new THREE.BoxGeometry(0.025, 0.25, 0.01), std({ color: '#14100d' }), 0, 0.11, 0)); clocks.add(hand); clockHands.push(hand);
});
castAll(clocks); reg('clocks', clocks);
// duty roster board (fills with PIKET blocks)
const rosterTex = (n) => makeCanvasTex(512, 384, (g, w, h) => {
  g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fde047'; g.font = 'bold 40px sans-serif'; g.fillText('JADWAL BONUS', 24, 50);
  for (let i = 0; i < 24; i++) { const x = 24 + (i % 6) * 80, y = 80 + Math.floor(i / 6) * 72; g.fillStyle = i < n ? '#f28c38' : '#1e293b'; g.fillRect(x, y, 70, 60); if (i < n) { g.fillStyle = '#0f172a'; g.font = 'bold 18px sans-serif'; g.fillText('PIKET', x + 6, y + 37); } }
});
let rosterN = -1, rosterT = rosterTex(0);
const board = named(new THREE.Group(), 'board'); board.position.set(3.08, 1.75, 0.9); board.rotation.y = -Math.PI / 2; setHab.add(board);
board.add(mesh(new THREE.BoxGeometry(1.5, 1.15, 0.06), std({ color: '#334155' })));
const boardFace = mesh(new THREE.PlaneGeometry(1.4, 1.05), new THREE.MeshBasicMaterial({ map: rosterT, toneMapped: false }), 0, 0, 0.035); board.add(boardFace); reg('board', board);
// treadmill
const tread = named(new THREE.Group(), 'treadmill'); tread.position.set(-1.7, 0, 1.0); setHab.add(tread);
const beltTex = makeCanvasTex(64, 256, (g, w, h) => { g.fillStyle = '#111827'; g.fillRect(0, 0, w, h); g.fillStyle = '#374151'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 10); }, 1, 3);
tread.add(mesh(new THREE.BoxGeometry(0.8, 0.16, 1.6), std({ color: '#475569' }), 0, 0.08, 0));
tread.add(mesh(new THREE.PlaneGeometry(0.66, 1.5).rotateX(-Math.PI / 2), std({ map: beltTex }), 0, 0.165, 0));
for (const x of [-0.38, 0.38]) tread.add(mesh(new THREE.BoxGeometry(0.05, 1.1, 0.05), std({ color: '#94a3b8' }), x, 0.6, -0.7));
tread.add(mesh(new THREE.BoxGeometry(0.85, 0.05, 0.05), std({ color: '#94a3b8' }), 0, 1.15, -0.7), mesh(new THREE.BoxGeometry(0.4, 0.22, 0.06), std({ map: makeLabelTex('#0f172a', '#4ade80', '15:00') }), 0, 1.3, -0.7));
const bungee = mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), std({ color: '#f28c38' }), 0, 0.85, -0.35); bungee.rotation.x = 1.2; tread.add(bungee);
castAll(tread); reg('treadmill', tread);
// O2 tank (inside)
const tank = named(new THREE.Group(), 'tank'); tank.position.set(-0.4, 0, -1.55); setHab.add(tank);
tank.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.4, 24), std({ color: '#f8fafc', roughness: 0.3 }), 0, 0.75, 0), mesh(new THREE.SphereGeometry(0.32, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#f8fafc' }), 0, 1.45, 0));
tank.add(mesh(new THREE.BoxGeometry(0.5, 0.26, 0.02), std({ map: makeLabelTex('#2563eb', '#fff', 'O2 122 g', 'buatan MOXIE') }), 0, 0.95, 0.33));
const tankGauge = mesh(new THREE.BoxGeometry(0.06, 1, 0.02), std({ color: '#60a5fa', emissive: '#3b82f6', emissiveIntensity: 0.5 }), 0.2, 0.6, 0.32); tank.add(tankGauge);
castAll(tank); reg('tank', tank); addContactShadow(setHab, -0.4, 0, -1.55, 0.4);
// hologram dog projected by PIKO
const holo = named(new THREE.Group(), 'holoDog'); setHab.add(holo);
{ const hm = new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
  const body = markSkipNormal(mesh(new THREE.SphereGeometry(1, 14, 10), hm)); body.scale.set(0.24, 0.13, 0.12); holo.add(body);
  holo.add(markSkipNormal(mesh(new THREE.SphereGeometry(0.1, 12, 8), hm, 0.24, 0.1, 0)));
  for (const z of [-0.06, 0.06]) holo.add(markSkipNormal(mesh(new THREE.BoxGeometry(0.03, 0.09, 0.05), hm, 0.2, 0.06, z)));
  for (const [x, z] of [[-0.14, -0.06], [-0.14, 0.06], [0.14, -0.06], [0.14, 0.06]]) holo.add(markSkipNormal(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 6), hm, x, -0.15, z)));
  const tail = markSkipNormal(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), hm, -0.27, 0.06, 0)); tail.rotation.z = 0.9; holo.add(tail); holo.userData.tail = tail; }
const holoBeam = markSkipNormal(new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }))); setHab.add(holoBeam);
const dogTag = sign(setHab, '= 10 JAM', 'napas anjing kecil', { bg: '#67e8f9', fg: '#0b1220', w: 0.8, h: 0.32, pos: [0.4, 2.0, 0.3] });
// comm console + low duct (callback bonk)
const consoleG = named(new THREE.Group(), 'console'); consoleG.position.set(1.7, 0, -0.2); setHab.add(consoleG);
consoleG.add(mesh(new THREE.BoxGeometry(1.4, 0.8, 0.7), std({ color: '#475569' }), 0, 0.4, 0), mesh(new THREE.BoxGeometry(1.5, 0.05, 0.8), std({ color: '#cbd5e1' }), 0, 0.82, 0));
for (let i = 0; i < 6; i++) consoleG.add(mesh(new THREE.BoxGeometry(0.08, 0.03, 0.08), new THREE.MeshBasicMaterial({ color: ['#22c55e', '#ef4444', '#fde047'][i % 3] }), -0.5 + i * 0.2, 0.86, 0.25));
const screenTex = (mode, k) => makeCanvasTex(640, 400, (g, w, h) => {
  g.fillStyle = '#0b1220'; g.fillRect(0, 0, w, h);
  if (mode === 'send') {
    g.fillStyle = '#3b82f6'; g.beginPath(); g.arc(90, 220, 50, 0, 7); g.fill(); g.fillStyle = '#c2410c'; g.beginPath(); g.arc(550, 220, 36, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 28px sans-serif'; g.fillText('BUMI', 55, 310); g.fillText('MARS', 515, 300);
    g.strokeStyle = '#334155'; g.setLineDash([12, 12]); g.lineWidth = 4; g.beginPath(); g.moveTo(140, 220); g.lineTo(514, 220); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#fde047'; g.beginPath(); g.arc(514 - k * 374, 220, 14, 0, 7); g.fill();
    g.font = 'bold 34px sans-serif'; g.fillText('MENGIRIM... ' + Math.round(k * 22) + ' / 22 MENIT', 70, 80);
  } else {
    g.fillStyle = '#22c55e'; g.font = 'bold 34px sans-serif'; g.fillText('PESAN DARI: MAMA', 40, 70);
    g.fillStyle = '#fff'; g.font = 'bold 64px sans-serif'; g.fillText('JANGAN LUPA', 40, 200); g.fillText('PAKAI HELM!', 40, 290);
  }
});
let scrKey = '', scrT = screenTex('send', 0);
const screen = mesh(new THREE.PlaneGeometry(1.1, 0.69), new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false }), 0, 1.35, -0.25); consoleG.add(screen);
consoleG.add(mesh(new THREE.BoxGeometry(1.2, 0.78, 0.06), std({ color: '#1f2937' }), 0, 1.35, -0.29), mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), std({ color: '#1f2937' }), 0, 0.95, -0.29));
castAll(consoleG); reg('console', consoleG);
const DUCT_Y = HERO_TOP + 0.3;
const duct = mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 12).rotateZ(Math.PI / 2), std({ color: '#f28c38' }), 0.3, DUCT_Y + 0.09, 0.15); setHab.add(duct); castAll(duct);
for (const x of [-0.6, 1.2]) setHab.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 4.5 - DUCT_Y, 6), std({ color: '#94a3b8' }), x, (4.5 + DUCT_Y) / 2, 0.15));
const bonk2 = sign(setHab, 'DUK!', '', { bg: '#fde047', w: 0.55, h: 0.3, pos: [0.75, DUCT_Y + 0.5, 0.45] });
const kuntodH = buildKuntod(setHab, 'kuntodH', [0.6, 0, 1.2]);
const piko = buildPiko(setHab, 'piko', [0.3, 0, 0.9]);
const dina = buildCrew(setHab, 'dina', [2.1, 0, -1.15], -0.5, { hasBun: true, heightScale: 0.98 });
const can = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 12), std({ color: '#2bb3a3' })); can.position.set(0, -0.48, 0.05); dina.armR.add(can);
const ventFan = new THREE.Group(); ventFan.position.set(-2.4, 3.2, -2.1); setHab.add(ventFan);
setHab.add(mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 24), std({ color: '#64748b' }), -2.4, 3.2, -2.12));
for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(0.08, 0.28, 0.02), std({ color: '#94a3b8' }), 0, 0.15, 0); const pv = new THREE.Group(); pv.rotation.z = i * Math.PI / 2; pv.add(b); ventFan.add(pv); }
const consoleLeds = consoleG.children.filter(c => c.material && c.material.isMeshBasicMaterial && c.geometry.parameters && c.geometry.parameters.width === 0.08);
const hydroLights = []; setHab.traverse(o => { if (o.material && o.material.color && o.material.isMeshBasicMaterial && o.material.color.getHexString() === 'f0abfc') hydroLights.push(o); });
LIFE.push((t) => { if (!setHab.visible) return; tankGauge.scale.y = 0.85 + Math.sin(t * 0.7) * 0.05; ventFan.rotation.z = -t * 4;
  consoleLeds.forEach((l, i) => { l.visible = frac(t * 1.3 + i * 0.37) < 0.6; });
  hydroLights.forEach((l, i) => l.material.color.setHSL(0.83, 0.9, 0.75 + Math.sin(t * 3 + i) * 0.1)); });

// ============================================================ SET 3: LAB (gravity drop test, scales, bone)
const setLab = makeSet('LAB');
const lab = dressLab(setLab, { board: [['MARS vs BUMI', '#f5faf5'], ['Gravitasi: 38%', '#7dd3fc'], ['1 sol = 24 j 39 m', '#fde047'], ['Udara: 95% CO2', '#fca5a5'], ['Suhu: -65°C', '#86efac']], labSign: ['LAB MARS', 'uji gravitasi'] });
const tubes = named(new THREE.Group(), 'tubes'); tubes.position.set(-0.85, lab.benchTop, 0.6); setLab.add(tubes);
const balls = [];
[['BUMI', '#2563eb', -0.3], ['MARS', '#c2410c', 0.3]].forEach(([lab_, col, x]) => {
  tubes.add(markSkipNormal(mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.2, 20, 1, true), std({ color: '#e0f2fe', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }), x, 0.65, 0)));
  tubes.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 20), std({ color: '#334155' }), x, 0.03, 0), mesh(new THREE.TorusGeometry(0.11, 0.015, 8, 24).rotateX(Math.PI / 2), std({ color: '#334155' }), x, 1.25, 0));
  tubes.add(mesh(new THREE.BoxGeometry(0.34, 0.14, 0.02), std({ map: makeLabelTex(col, '#fff', lab_) }), x, 0.15, 0.17));
  const b = mesh(new THREE.SphereGeometry(0.08, 16, 12), std({ color: col, roughness: 0.3 }), x, 1.1, 0); tubes.add(b); balls.push(b);
});
castAll(tubes); reg('tubes', tubes);
function buildScale(name, label, col, x) {
  const g = named(new THREE.Group(), name); g.position.set(x, 0, 2.0); setLab.add(g);
  g.add(mesh(new THREE.BoxGeometry(0.62, 0.08, 0.5), std({ color: '#e5e7eb' }), 0, 0.04, 0), mesh(new THREE.BoxGeometry(0.5, 0.01, 0.4), std({ color: '#cbd5e1' }), 0, 0.085, 0));
  g.add(mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), std({ color: '#94a3b8' }), 0, 0.5, -0.27));
  const face = mesh(new THREE.BoxGeometry(0.5, 0.3, 0.04), std({ map: makeLabelTex('#0f172a', '#4ade80', '0 kg', label) }), 0, 1.05, -0.27); g.add(face);
  g.add(mesh(new THREE.BoxGeometry(0.4, 0.13, 0.02), std({ map: makeLabelTex(col, '#fff', label) }), 0, 0.06, 0.26));
  castAll(g); reg(name, g); addContactShadow(setLab, x, 0, 2.0, 0.4, 0.3);
  return { g, face, val: -1, set(v) { if (v === this.val) return; this.val = v; face.material.map = makeLabelTex('#0f172a', '#4ade80', v + ' kg', label); } };
}
const scaleE = buildScale('scaleE', 'BUMI', '#2563eb', -0.7), scaleM = buildScale('scaleM', 'MARS', '#c2410c', 0.7);
// femur model, cut open, density dots fade
const bone = named(new THREE.Group(), 'bone'); bone.position.set(0.85, lab.benchTop + 0.3, 0.6); bone.rotation.z = Math.PI / 2; setLab.add(bone);
const boneMat = std({ color: '#f5f0e1', roughness: 0.6 });
bone.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 20, 1, false, 0, Math.PI), boneMat), mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.0, 20, 1, false, 0, Math.PI), std({ color: '#c9a77c', side: THREE.DoubleSide })));
for (const y of [-0.55, 0.55]) for (const z of [-0.07, 0.07]) bone.add(mesh(new THREE.SphereGeometry(0.12, 16, 12), boneMat, z, y, 0));
const dens = []; for (let i = 0; i < 30; i++) { const d = mesh(new THREE.SphereGeometry(0.018, 6, 5), std({ color: '#7c4a2d' }), -0.05 + (i % 3) * 0.05, -0.45 + i * 0.031, 0.02); bone.add(d); dens.push(d); }
bone.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), std({ color: '#334155' }), 0, 0, -0.2));
castAll(bone); reg('bone', bone);
const boneTag = sign(setLab, '-1,5%', 'per bulan', { bg: '#ef4444', fg: '#fff', w: 0.6, h: 0.3, pos: [1.6, 1.55, 0.6], rotY: -0.3 });
const kuntodL = buildKuntod(setLab, 'kuntodL', [-0.7, 0.1, 2.0]);
const pikoL = buildPiko(setLab, 'pikoL', [1.6, 0, 1.6]);
const bayu = buildCrew(setLab, 'bayu', [-2.3, 0, -0.2], 0.5, { hasGlasses: true });

// ============================================================ PER-SET ACTION
const W = (i, u) => S(i, u);
function updateSurf(t) {
  kuntod.helmet(true); kuntod.packOn(true); kuntod.root.visible = kuntod.shadow.visible = true;
  bonk.visible = false; co2Tag.visible = false; thermo.root.visible = t >= S(6) && t < S(8);
  co2.forEach(m => m.visible = false); frost.forEach(f => f.visible = false); rays.forEach(r => r.visible = false); sparks.forEach(s => s.material.opacity = 0); bubbles.forEach(b => b.visible = false);
  let shake = 0;
  if (t < S(2)) { // hook: jump out of the airlock, bonk the lintel, then float
    const tb = S(0, 0.5);
    if (t < tb) { const k = clamp((t - S(0, 0.15)) / (tb - S(0, 0.15))); kuntod.place(0, Math.sin(k * Math.PI / 2) * 0.22, lerp(1.95, AZ, k), 0); act(kuntod, t, 'big_grin', {}); kuntod.armL.rotation.z = -1.2 * k; kuntod.armR.rotation.z = 1.2 * k; }
    else if (t < S(1)) { const k = clamp((t - tb) / (S(1) - tb)); kuntod.place(0, 0.22 * (1 - M.easeIn(k)), lerp(AZ, 2.6, k), 0); act(kuntod, t, 'shock', { sweat: true }); kuntod.headPivot.rotation.z = 0.25 * Math.sin(t * 20) * (1 - k); kuntod.armR.rotation.z = 2.6; kuntod.armL.rotation.z = -0.4; popIn(bonk, t, tb); shake = t < tb + 0.5 ? 1 : 0; }
    else { const u = U(1, t), hop = Math.sin(frac(u * 1.0) * Math.PI); kuntod.place(lerp(0, -1.6, u), hop * 0.9, lerp(2.6, 3.4, u), -0.6); act(kuntod, t, u < 0.5 ? 'skeptic' : 'happy_arcs', {}, { talk: u < 0.5 }); kuntod.armL.rotation.z = -1.4 - hop * 0.5; kuntod.armR.rotation.z = 1.4 + hop * 0.5; }
    setHud(t < S(1) ? clamp(t / 0.2) : 1, t < S(1) ? 'SOL 1 · MARS' : 'LOMPATAN KUNTOD', t < S(1) ? 'Hari pertama di luar habitat' : 'Tinggi lompatan', t < S(1) ? 'HARI 1' : '3× BUMI', 90);
  } else if (t < S(8)) { // air, cold, radiation
    kuntod.place(-0.8, 0, 3.0, 0.3);
    if (t < S(7)) { const u = U(6, t);
      co2.forEach((m, i) => { m.visible = true; const a = i * 0.7 + t * 0.2; m.position.set(-2.4 + (i % 3) * 0.9 + Math.sin(a) * 0.2, 0.8 + Math.floor(i / 3) * 0.5 + Math.sin(t + i) * 0.08, 1.8 + (i % 2) * 0.6); m.rotation.set(t + i, t * 0.7, 0); });
      popIn(co2Tag, t, S(6, 0.15));
      frost.forEach((f, i) => { f.visible = u > 0.55; const w = frac(t * 0.5 + i / 12); f.position.set(-0.8 + Math.sin(i * 2.1) * 0.35, 1.9 - w * 1.5, 3.0 + Math.cos(i * 2.1) * 0.3); });
      act(kuntod, t, u < 0.55 ? 'skeptic' : 'shock', { sweat: false }); kuntod.root.position.x += u > 0.55 ? Math.sin(t * 40) * 0.015 : 0; kuntod.armL.rotation.z = u > 0.55 ? -0.6 : 0; kuntod.armR.rotation.z = u > 0.55 ? 0.6 : 0.2;
      setHud(1, u < 0.55 ? 'UDARA MARS' : 'SUHU RATA-RATA', u < 0.55 ? 'Karbon dioksida · tekanan < 1% Bumi' : 'Di luar habitat', u < 0.55 ? '95% CO2' : '-65°C', u < 0.55 ? 95 : 8);
    } else { const u = U(7, t);
      rays.forEach((r, i) => { const w = frac(t * 0.9 + i * 0.37), x = -1.4 + (i % 5) * 0.7, z = -1.2 + (i % 3) * 0.6; r.visible = true; r.position.set(x + (1 - w) * 1.2, 1.6 + (1 - w) * 6, z + (1 - w) * 0.6); r.rotation.z = 0.2; r.material.opacity = w < 0.9 ? 0.95 : (1 - w) * 9; sparks[i].position.set(x, 1.6 + Math.max(0, 1.5 - Math.hypot(x, z + 0.8)) * 0.1, z); sparks[i].material.opacity = w > 0.85 ? (1 - w) * 6 : 0; });
      act(kuntod, t, u < 0.5 ? 'shock' : 'skeptic', { sweat: true }); kuntod.headPivot.rotation.x = -0.3; kuntod.armR.rotation.z = 1.0;
      setHud(1, 'RADIASI PERMUKAAN', 'Dosimeter Kuntod · 0,64 mSv per hari', Math.round(clamp(u / 0.85) * 64) + ' mSv', clamp(u / 0.85) * 100);
    }
  } else { // MOXIE
    const u = U(10, t); kuntod.place(1.3, 0, 2.3, 0.6); act(kuntod, t, u < 0.4 ? 'skeptic' : 'big_grin', {}); kuntod.armR.rotation.z = u > 0.4 ? 1.4 : 0.2;
    bubbles.forEach((b, i) => { b.visible = true; const w = frac(t * 0.6 + i / 8); b.position.set(2.3 + 0.2 + w * 0.95, 0.55 + Math.sin(w * Math.PI) * 0.12, 1.0); b.scale.setScalar(Math.min(1, w * 5, (1 - w) * 5)); });
    intake.rotation.y = t * 3;
    setHud(1, 'MOXIE', 'Membuat oksigen dari udara Mars', 'O2 ✓', 30 + 60 * clamp(u));
  }
  return shake;
}
function updateHab(t) {
  { const end = t >= S(13, 0.6); dina.place(2.1, 0, -1.15, end ? -1.1 : -0.5);
    act(dina, t, end ? 'happy_arcs' : t >= S(9) && t < S(10) ? 'skeptic' : 'deadpan', {}, { talk: end });
    if (end) { dina.armL.rotation.z = -0.6; dina.armR.rotation.z = 0.6; dina.body.position.y = 0.72 + Math.abs(Math.sin(t * 14)) * 0.02; } else { dina.armR.rotation.x = -0.9 + Math.sin(t * 2) * 0.15; dina.headPivot.rotation.x = 0.2; } }
  kuntodH.helmet(false); kuntodH.packOn(false); kuntodH.root.visible = kuntodH.shadow.visible = true;
  holo.visible = holoBeam.visible = dogTag.visible = false; bonk2.visible = false;
  // clocks: Mars hand lags behind Earth
  const cs = t >= S(4) && t < S(6) ? clamp((t - S(4)) / (S(6) - S(4))) * 60 : 0;
  clockHands[0].rotation.z = -(cs * 1.0 + t * 0.05); clockHands[1].rotation.z = -(cs * 0.973 + t * 0.05);
  const n = t < S(5) ? 0 : Math.min(24, Math.floor(clamp(U(5, t) / 0.8) * 24));
  if (n !== rosterN) { rosterN = n; rosterT.dispose(); rosterT = rosterTex(n); boardFace.material.map = rosterT; }
  const sk = t >= S(12) && t < S(13) ? 'send' + Math.round(clamp(U(12, t) / 0.9) * 22) : t >= S(13) ? 'reply' : scrKey || 'send0';
  if (sk !== scrKey) { scrKey = sk; scrT.dispose(); scrT = sk === 'reply' ? screenTex('reply') : screenTex('send', clamp(U(12, Math.max(t, S(12))) / 0.9)); screen.material.map = scrT; }
  beltTex.offset.y = t >= S(9) && t < S(10) ? -t * 2.2 : 0;
  piko.reach(0.25, 0.2); piko.place(0.3, 0.9, 0);
  let shake = 0;
  if (t < S(6)) { // sol + bonus hours
    if (t < S(5)) { const u = U(4, t); kuntodH.place(0.1, 0, 0.4, -0.5); act(kuntodH, t, 'skeptic', {}); kuntodH.headPivot.rotation.set(-0.25, 0, 0); kuntodH.armR.rotation.z = 1.3;
      piko.place(0.85, 0.75, -0.3); piko.act(t, 'happy_arcs', { talk: true });
      setHud(1, '1 SOL = 1 HARI MARS', 'Lebih panjang dari hari Bumi', '+39 MENIT', 40 + 50 * u);
    } else { const u = U(5, t); kuntodH.place(1.5, 0, 1.0, u < 0.4 ? -0.2 : -0.7); act(kuntodH, t, u < 0.4 ? 'big_grin' : u < 0.75 ? 'skeptic' : 'shock', { sweat: u > 0.75 }); kuntodH.armL.rotation.z = u < 0.4 ? -2.2 : 0; kuntodH.armR.rotation.z = u < 0.4 ? 2.2 : 0.2;
      piko.place(2.3, 1.6, -1.2); piko.act(t, 'big_grin', { talk: u > 0.4 }); piko.reach(0.55 + Math.sin(t * 5) * 0.05, 1.6);
      setHud(1, '100 SOL', 'Bonus waktu dibanding 100 hari Bumi', '+66 JAM', 30 + 70 * clamp(u / 0.8));
    }
  } else if (t < S(11)) { // exercise (seg 9)
    const u = U(9, t); kuntodH.place(-1.7, 0.17 + Math.abs(Math.sin(t * 9)) * 0.08, 1.0, 0); act(kuntodH, t, u < 0.6 ? 'skeptic' : 'angry', { sweat: true }, { talk: u > 0.6 });
    kuntodH.armL.rotation.x = Math.sin(t * 9) * 0.8; kuntodH.armR.rotation.x = -Math.sin(t * 9) * 0.8;
    piko.place(-0.7, 1.4, -0.5); piko.act(t, 'deadpan', { talk: u > 0.75 }); piko.reach(0.35, 1.4);
    setHud(1, 'WAJIB OLAHRAGA', 'Efek gravitasi Mars pada tulang belum diukur', '2 JAM/HARI', 60 + 30 * Math.sin(t * 2));
  } else if (t < S(12)) { // 122 g = small dog 10 h (hologram)
    const u = U(11, t); kuntodH.place(1.0, 0, 1.3, -0.4); act(kuntodH, t, u < 0.5 ? 'skeptic' : 'happy_arcs', {}); kuntodH.armR.rotation.z = 0.8;
    piko.place(0.0, 0.5, 0.2); piko.act(t, 'happy_arcs', { talk: true }); piko.reach(0.3, 2.4);
    holo.visible = holoBeam.visible = u > 0.15; holo.position.set(0.0, 1.55 + Math.sin(t * 2) * 0.03, 0.5); holo.rotation.y = t * 0.6; holo.userData.tail.rotation.z = 0.9 + Math.sin(t * 14) * 0.4; holo.scale.setScalar(pop(t, S(11, 0.15)) * 1.3);
    holoBeam.position.set(0.0, 1.2, 0.5); popIn(dogTag, t, S(11, 0.45));
    setHud(1, 'OKSIGEN MOXIE', 'Total sepanjang misi', '122 g', 45);
  } else { // message + reply callback
    piko.place(2.65, 0.95, -0.6);
    if (t < S(13)) { const u = U(12, t); kuntodH.place(0.75, 0, 0.15, Math.PI / 2); act(kuntodH, t, u < 0.5 ? 'big_grin' : 'deadpan', {}, { talk: u < 0.4 }); kuntodH.armL.rotation.x = -1.2 + Math.sin(t * 18) * 0.1; kuntodH.armR.rotation.x = -1.2 - Math.sin(t * 18) * 0.1; kuntodH.headPivot.rotation.y = u > 0.45 ? -0.6 : 0;
      piko.act(t, 'deadpan'); setHud(1, 'PESAN KE BUMI', 'Jeda sinyal sekali jalan', '3-22 MENIT', clamp(u / 0.9) * 100);
    } else { const u = U(13, t), tj = S(13, 0.55), k = clamp((t - tj) / 0.25), back = clamp((t - tj - 0.3) / 0.5);
      kuntodH.place(0.75, (k > 0 ? Math.sin(Math.min(1, k) * Math.PI / 2) * 0.35 * (1 - back) : 0), 0.15, Math.PI / 2 * (1 - clamp((u - 0.3) / 0.15)));
      act(kuntodH, t, u < 0.3 ? 'big_grin' : t < tj ? 'shock' : 'rage', { sweat: true, vein: t > tj }); kuntodH.armL.rotation.z = t > tj ? -2.6 : -0.3; kuntodH.armR.rotation.z = t > tj ? 2.6 : 0.3;
      popIn(bonk2, t, tj + 0.2); shake = t > tj + 0.2 && t < tj + 0.8 ? 1 : 0;
      piko.act(t, 'deadpan', { talk: u > 0.7 }); piko.reach(0.4, 1.0);
      setHud(1, 'BALASAN MAMA', 'Diterima setelah', '20 MENIT', 100); setStamp(t, S(13, 0.75), DURATION + 1, 'PAKAI HELM!');
    }
  }
  return shake;
}
function updateLab(t) {
  { const u3 = t >= S(3) && t < S(4) ? U(3, t) : -1; bayu.place(-2.3, 0, -0.2, 0.5);
    act(bayu, t, u3 > 0.6 ? 'shock' : t >= S(8) ? 'skeptic' : 'deadpan', { sweat: u3 > 0.6 });
    bayu.armR.rotation.x = -1.0 + Math.sin(t * 7) * 0.12; bayu.armL.rotation.x = -0.9; if (u3 > 0.6) bayu.headPivot.rotation.x = -0.15; }
  kuntodL.helmet(false); kuntodL.packOn(false); kuntodL.root.visible = kuntodL.shadow.visible = t < S(4);
  // drop test: Earth ball falls 1 m in 0.45 s, Mars ball takes 0.73 s (g x 0.38)
  [[balls[0], 0.45], [balls[1], 0.73]].forEach(([b, T]) => { const c = (t - S(2)) % 1.2, k = clamp(c / T); b.position.y = 1.1 - 1.0 * k * k; });
  scaleE.set(0); scaleM.set(0); boneTag.visible = false; scaleE.g.visible = scaleM.g.visible = t < S(4); pikoL.place(1.6, 1.6, -0.5); pikoL.reach();
  if (t < S(3)) { const u = U(2, t); kuntodL.place(-1.45, 0, 0.05, 0.4); act(kuntodL, t, 'skeptic', {}); kuntodL.headPivot.rotation.y = 0.3; pikoL.act(t, 'happy_arcs', { talk: true }); pikoL.reach(0.5, 2.0);
    setHud(1, 'UJI JATUH BEBAS', 'Gravitasi Mars dibanding Bumi', '38%', 38);
  } else if (t < S(4)) { const u = U(3, t), onM = u > 0.5, hop = clamp((u - 0.45) / 0.12);
    kuntodL.place(lerp(-0.7, 0.7, M.smooth(hop)), 0.1 + Math.sin(hop * Math.PI) * 0.5, 2.0, 0);
    act(kuntodL, t, !onM ? 'deadpan' : u < 0.8 ? 'shock' : 'big_grin', {}); kuntodL.armL.rotation.z = onM ? -2.2 : 0; kuntodL.armR.rotation.z = onM ? 2.2 : 0.2;
    scaleE.set(u > 0.08 && u < 0.45 ? 70 : 0); scaleM.set(u > 0.57 ? (u < 0.65 ? Math.round(70 - (u - 0.57) / 0.08 * 43) : 27) : 0);
    pikoL.act(t, 'deadpan'); setHud(1, onM ? 'TIMBANGAN MARS' : 'TIMBANGAN BUMI', 'Massa tetap · berat berubah', onM ? '27 kg' : '70 kg', onM ? 38 : 100);
    setStamp(t, S(3, 0.72), S(3, 1) + 0.15, 'CUMA 27 KG!');
  } else { const u = U(8, t);
    dens.forEach((d, i) => { d.visible = (i * 0.37) % 1 > clamp((u - 0.2) / 0.7) * 0.45; });
    bone.rotation.y = Math.sin(t * 0.6) * 0.3; popIn(boneTag, t, S(8, 0.4));
    pikoL.act(t, 'skeptic', { talk: true }); pikoL.reach(0.6, 1.9);
    setHud(1, 'KEPADATAN TULANG', 'Di luar angkasa, per bulan', '-1 s/d 1,5%', 100 - 30 * clamp(u));
  }
}

// ============================================================ EPISODE
const EP = {
  title: 'EP MARS · 100 HARI',
  sets: { SURFACE: { badge: 'PERMUKAAN MARS', update: updateSurf }, HAB: { badge: 'HABITAT HAB-1', update: updateHab }, LAB: { badge: 'LAB MARS', update: updateLab } },
  shots: [
    { set: 'SURFACE', at: [0, 0], keys: [[0, 0, AUTO(['habitat', 'kuntod'], { from: [0.35, 0.3, 1], mode: 'wide', dist: 1.5 })], [0, 0.45, AUTO(['kuntod', 'airlock'], { from: [0.4, 0.15, 1], mode: 'wide' }), 'easeOut']] },
    { set: 'SURFACE', at: [0, 0.5], keys: [[0, 0.5, AUTO(['kuntod'], { from: [0.5, 0.1, 1], mode: 'medium' })], [1, 0, AUTO(['kuntod'], { from: [0.3, 0.05, 1], mode: 'close' })]] },
    { set: 'SURFACE', at: [1, 0], keys: [[1, 0, AUTO(['kuntod'], { from: [0.8, 0.1, 1], mode: 'wide', pad: 1.3 })], [2, 0, AUTO(['kuntod'], { from: [-0.2, 0.25, 1], mode: 'wide', pad: 1.2 })]] },
    { set: 'LAB', at: [2, 0], keys: [[2, 0, AUTO(['tubes'], { from: [0.0, 0.25, 1], pad: 1.2 })], [2, 0.5, AUTO(['tubes'], { from: [-0.3, 0.15, 1], pad: 1.05 })]] },
    { set: 'LAB', at: [2, 0.5], keys: [[2, 0.5, AUTO(['tubes', 'pikoL'], { from: [0.2, 0.3, 1], mode: 'wide' })], [3, 0, AUTO(['tubes', 'pikoL'], { from: [0.15, 0.15, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'LAB', at: [3, 0], keys: [[3, 0, AUTO(['kuntodL', 'scaleE', 'scaleM'], { from: [0, 0.12, 1], mode: 'wide', pad: 1.1 })], [3, 0.5, AUTO(['kuntodL', 'scaleE', 'scaleM'], { from: [0.25, 0.08, 1], mode: 'wide' })]] },
    { set: 'LAB', at: [3, 0.5], keys: [[3, 0.5, AUTO(['kuntodL', 'scaleM'], { from: [0.1, 0.2, 1], mode: 'medium', pad: 1.15 })], [4, 0, AUTO(['kuntodL', 'scaleM'], { from: [0.35, 0.15, 1], mode: 'wide' })]] },
    { set: 'HAB', at: [4, 0], keys: [[4, 0, AUTO(['clocks'], { from: [0.1, 0, 1], pad: 1.5 })], [4, 0.5, AUTO(['clocks'], { from: [-0.2, 0.05, 1], pad: 1.2 })]] },
    { set: 'HAB', at: [4, 0.5], keys: [[4, 0.5, AUTO(['kuntodH', 'piko'], { from: [0.35, 0.15, 1], mode: 'medium' })], [5, 0, AUTO(['clocks', 'kuntodH'], { from: [0.2, 0.1, 1], mode: 'wide' })]] },
    { set: 'HAB', at: [5, 0], keys: [[5, 0, AUTO(['kuntodH', 'board'], { from: [-0.6, 0.2, 1], mode: 'wide' })], [5, 0.45, AUTO(['kuntodH', 'board'], { from: [-0.3, 0.1, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'HAB', at: [5, 0.45], keys: [[5, 0.45, AUTO(['board', 'piko'], { from: [-0.5, 0.15, 1], mode: 'wide' })], [6, 0, AUTO(['board'], { from: [-0.7, 0.1, 0.8], pad: 1.1 })]] },
    { set: 'SURFACE', at: [6, 0], keys: [[6, 0, AUTO(['kuntod'], { from: [0.2, 0.35, 1], mode: 'wide', pad: 1.6 })], [6, 0.5, AUTO(['kuntod', 'thermo'], { from: [-0.1, 0.25, 1], mode: 'wide' })]] },
    { set: 'SURFACE', at: [6, 0.5], keys: [[6, 0.5, AUTO(['thermo'], { from: [0.3, 0.2, 1], pad: 1.2 })], [7, 0, AUTO(['kuntod', 'thermo'], { from: [0.4, 0.15, 1], mode: 'medium' })]] },
    { set: 'SURFACE', at: [7, 0], keys: [[7, 0, AUTO(['habitat'], { from: [0.3, 0.3, 1], mode: 'wide', dist: 1.2 })], [7, 0.5, AUTO(['habitat', 'kuntod'], { from: [0.1, 0.35, 1], mode: 'wide' })]] },
    { set: 'SURFACE', at: [7, 0.5], keys: [[7, 0.5, AUTO(['kuntod'], { from: [0.3, 0.2, 1], mode: 'medium' })], [8, 0, AUTO(['kuntod'], { from: [0.1, 0.1, 1], mode: 'close' })]] },
    { set: 'LAB', at: [8, 0], keys: [[8, 0, AUTO(['bone'], { from: [0, 0.4, 1], pad: 1.5 })], [8, 0.5, AUTO(['bone'], { from: [0.3, 0.2, 1], pad: 1.2 })]] },
    { set: 'LAB', at: [8, 0.5], keys: [[8, 0.5, AUTO(['bone', 'pikoL'], { from: [-0.2, 0.3, 1], mode: 'wide' })], [9, 0, AUTO(['bone', 'pikoL'], { from: [0.2, 0.25, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'HAB', at: [9, 0], keys: [[9, 0, AUTO(['kuntodH', 'treadmill', 'piko'], { from: [0.3, 0.3, 1], mode: 'wide' })], [9, 0.55, AUTO(['kuntodH'], { from: [0.5, 0.15, 1], mode: 'medium' })]] },
    { set: 'HAB', at: [9, 0.55], keys: [[9, 0.55, AUTO(['piko', 'kuntodH'], { from: [0.6, 0.2, 1], mode: 'medium' })], [10, 0, AUTO(['piko', 'kuntodH'], { from: [0.3, 0.2, 1], mode: 'wide' })]] },
    { set: 'SURFACE', at: [10, 0], keys: [[10, 0, AUTO(['moxie'], { from: [0.2, 0.35, 1], pad: 1.2 })], [10, 0.5, AUTO(['moxie'], { from: [0.5, 0.2, 1], pad: 1.0 })]] },
    { set: 'SURFACE', at: [10, 0.5], keys: [[10, 0.5, AUTO(['moxie', 'kuntod'], { from: [-0.3, 0.2, 1], mode: 'wide' })], [11, 0, AUTO(['moxie', 'kuntod'], { from: [0.0, 0.3, 1], mode: 'wide', pad: 1.1 })]] },
    { set: 'HAB', at: [11, 0], keys: [[11, 0, AUTO(['piko', 'tank'], { from: [0.2, 0.25, 1], mode: 'wide' })], [11, 0.45, AUTO(['piko', 'tank'], { from: [-0.1, 0.15, 1], mode: 'medium' })]] },
    { set: 'HAB', at: [11, 0.45], keys: [[11, 0.45, AUTO(['piko', 'kuntodH'], { from: [0.4, 0.2, 1], mode: 'wide', lift: 0.25 })], [12, 0, AUTO(['piko', 'kuntodH'], { from: [-0.1, 0.2, 1], mode: 'wide', lift: 0.25 })]] },
    { set: 'HAB', at: [12, 0], keys: [[12, 0, AUTO(['kuntodH', 'console'], { from: [-0.3, 0.25, 1], mode: 'wide' })], [12, 0.5, AUTO(['console'], { from: [-0.1, 0.15, 1], pad: 1.1 })]] },
    { set: 'HAB', at: [12, 0.5], keys: [[12, 0.5, AUTO(['console'], { from: [0.1, 0.1, 1], pad: 0.95 })], [13, 0, AUTO(['console'], { from: [-0.1, 0.1, 1], pad: 1.25 })]] },
    { set: 'HAB', at: [13, 0], keys: [[13, 0, AUTO(['console'], { from: [0.05, 0.1, 1], pad: 1.0 })], [13, 0.45, AUTO(['console', 'kuntodH'], { from: [0.2, 0.15, 1], mode: 'wide' })]] },
    { set: 'HAB', at: [13, 0.45], keys: [[13, 0.45, AUTO(['kuntodH', 'piko'], { from: [0.4, 0.2, 1], mode: 'wide' })], [13, 1.6, AUTO(['kuntodH', 'piko'], { from: [-0.05, 0.25, 1], mode: 'wide' })]] },
  ],
  cues: {
    boing: [S(0, 0.5), S(13, 0.75)], thump: [S(0, 0.15)], pop: [S(6, 0.15), S(8, 0.4), S(11, 0.45)], ticks: [[S(4, 0), S(4, 0.9)]],
    ding: [S(3, 0.36), S(3, 0.66)], stamp: [S(3, 0.72), S(13, 0.75)], zap: [0, 1, 2, 3, 4, 5].map(k => S(7, 0.1 + k * 0.14)),
    bubble: [[S(10, 0.1), S(11, 0)]], hum: [[S(9, 0), S(10, 0)]], meter: [[S(12, 0.05), S(12, 0.9)]], click: [S(12, 0.05)],
  },
};
