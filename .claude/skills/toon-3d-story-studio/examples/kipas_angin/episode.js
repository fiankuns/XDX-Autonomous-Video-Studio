// EP TES · KIPAS ANGIN — reference episode for the generic engine (69 s, 3 sets, 17 shots).
// Everything topic-specific lives here; everything reusable lives in engine/kit.js + engine/runtime.js.
// Shots/keys/cues are anchored to [segment, fraction] so a real voice (seg.json) re-times everything for free.

// ============================================================ SET 1: RUANG TENGAH
const setHome = makeSet('HOME');
const home = dressLivingRoom(setHome, { poster: ['HEMAT LISTRIK!', 'kata Ibu, tiap hari'] });
// electricity meter on the BACK wall (lit, readable)
const meter = named(new THREE.Group(), 'meter');
meter.add(mesh(new THREE.BoxGeometry(0.42, 0.6, 0.08), std({ color: '#e5e7eb' })));
const texMeterFn = (rp) => makeLabelTex('#0f172a', '#4ade80', 'Rp ' + rp.toLocaleString('id-ID'), 'METER LISTRIK');
let meterTex = texMeterFn(1250000), meterVal = -1;
const meterFace = mesh(new THREE.PlaneGeometry(0.36, 0.18), new THREE.MeshBasicMaterial({ map: meterTex }), 0, 0.14, 0.045); meter.add(meterFace);
const meterDisc = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 24), std({ color: '#94a3b8', metalness: 0.6 }), 0, -0.1, 0.05); meterDisc.rotation.x = Math.PI / 2; meter.add(meterDisc);
meterDisc.add(mesh(new THREE.BoxGeometry(0.02, 0.03, 0.06), std({ color: '#dc2626' }), 0, 0.0, 0.08));
meter.position.set(2.45, 1.95, -2.06); setHome.add(meter); reg('meter', meter);
// power strip NEAR the table so the plug pull happens in frame
const SOCKET = V(1.12, 0.05, -0.05);
setHome.add(mesh(new THREE.BoxGeometry(0.42, 0.06, 0.12), std({ color: '#f8fafc' }), SOCKET.x + 0.12, 0.03, SOCKET.z));
for (let i = 0; i < 3; i++) setHome.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.05), std({ color: '#ef4444' }), SOCKET.x + 0.04 + i * 0.1, 0.065, SOCKET.z));
recvAll(buildTable(setHome, { pos: [0, 0, 0.68] }));
recvAll(buildStool(setHome, [-0.5, 0, -0.05]));
const tent = mesh(new THREE.BoxGeometry(0.34, 0.2, 0.02), std({ map: makeLabelTex('#fff7ed', '#c2410c', 'ES KRIM', 'Rp 25.000') }), 0.25, 1.04, 1.0); tent.rotation.x = -0.25; setHome.add(tent);
setHome.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), std({ color: '#a3e635' }), 0.75, 0.99, 0.35));
const homeFan = buildFan('#3b82c4'); homeFan.root.position.set(1.6, 0, 0.9); setHome.add(homeFan.root); addContactShadow(setHome, 1.6, 0, 0.9, 0.4); reg('fan', homeFan.root);
const ICE_POS = V(-0.3, 0.93, 0.62);
const homeIce = buildMeltBowl(); homeIce.root.position.copy(ICE_POS); setHome.add(homeIce.root); addContactShadow(setHome, ICE_POS.x, 0.93, ICE_POS.z, 0.2); reg('ice', homeIce.root);
{ const d = V(ICE_POS.x - 1.6, 0, ICE_POS.z - 0.9); homeFan.root.rotation.y = Math.atan2(d.x, d.z); homeFan.head.rotation.x = 0.12; }
const FAN_YAW_ICE = 0, FAN_YAW_DODI = (() => { const a = Math.atan2(-0.5 - 1.6, -0.05 - 0.9) - homeFan.root.rotation.y; return Math.atan2(Math.sin(a), Math.cos(a)); })();
const homeFanHead = V(1.6, 1.12, 0.9);
const iceDir = V(ICE_POS.x, 1.08, ICE_POS.z).sub(homeFanHead).normalize();
const homeArrows = buildArrows(setHome, 8, { from: homeFanHead.clone().addScaledVector(iceDir, 0.3), dir: iceDir, len: 1.2, lanes: [V(0, 0.1, 0.12), V(0, -0.02, -0.14), V(0, 0.16, -0.05), V(0, 0.03, 0.2)] });
const dodiDir = V(-0.5, 1.45, -0.05).sub(homeFanHead).normalize();
const dodiArrows = buildArrows(setHome, 8, { from: homeFanHead.clone().addScaledVector(dodiDir, 0.3), dir: dodiDir, len: 1.75, lanes: [V(0, 0.12, 0.1), V(0, -0.05, -0.12), V(0, 0.2, -0.04), V(0, 0.0, 0.18)] });
const cableMat = std({ color: '#111827', roughness: 0.6 });
const cablePts = [V(1.6, 0.03, 0.75), V(1.45, 0.01, 0.45), V(1.25, 0.01, 0.2), V(1.15, 0.02, 0.05), SOCKET.clone()];
const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 24, 0.014, 6), cableMat); setHome.add(cable);
const plug = mesh(new THREE.BoxGeometry(0.07, 0.06, 0.05), std({ color: '#f8fafc' })); plug.position.copy(cablePts[4]); setHome.add(plug);
function setCableEnd(p) {
  cablePts[4].copy(p); cablePts[3].lerpVectors(cablePts[2], p, 0.5).add(V(0, 0.15, 0));
  cable.geometry.dispose(); cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 24, 0.014, 6); plug.position.copy(p);
}
const dodi = makeChar(setHome, 'dodi', { role: 'anak', shirtTex: texShirtStripes, skin: '#f5cda4', hairColor: '#3a251c', sitting: true, heightScale: 0.94 }, [-0.5, 0.15, -0.05]);
const dodiBangs = dodi.headPivot.children.find(c => c.geometry && c.geometry.type === 'BoxGeometry');
const ibu = makeChar(setHome, 'ibu', { role: 'ibu', shirtTex: texIbuDaster, skin: '#e8bc92', hairColor: '#2d201a', hasBun: true, heightScale: 1.06 });
const dodiSweat = [];
for (let i = 0; i < 5; i++) { const d = mesh(new THREE.SphereGeometry(0.025, 8, 6), std({ color: '#7dd3fc', roughness: 0.05 })); d.visible = false; setHome.add(d); dodiSweat.push(d); }
const tmp = V();

// ============================================================ SET 2: LAB
const setLab = makeSet('LAB');
dressLab(setLab, { board: [['KIPAS ≠ AC', '#f5faf5'], ['Kipas = dorong udara', '#7dd3fc'], ['AC = buang panas ke luar', '#fde047'], ['Motor kipas = +panas sedikit', '#fca5a5'], ['Sejuk = keringat menguap', '#86efac']] });
const labFan = buildFan('#e11d48'); labFan.root.scale.setScalar(0.62); labFan.root.position.set(-0.85, 0.99, 0.55); labFan.root.rotation.y = Math.PI / 2; setLab.add(labFan.root);
addContactShadow(setLab, -0.85, 0.99, 0.55, 0.25); reg('labFan', labFan.root);
const labFanHead = V(-0.85, 0.99 + 1.12 * 0.62, 0.55);
const labArrows = buildArrows(setLab, 10, { from: labFanHead.clone().add(V(0.22, 0, 0)), dir: V(1, -0.1, 0), len: 1.45, lanes: [V(0, 0.06, 0.22), V(0, -0.04, -0.22), V(0, 0.14, 0.3), V(0, 0.0, -0.32), V(0, 0.2, 0.17)] });
const thermoA = buildGauge('SEBELUM', '#2563eb'); thermoA.root.position.set(-1.45, 0.99, 0.75); setLab.add(thermoA.root); addContactShadow(setLab, -1.45, 0.99, 0.75, 0.24); reg('thermoA', thermoA.root);
const thermoB = buildGauge('SESUDAH', '#dc2626'); thermoB.root.position.set(0.35, 0.99, 0.55); setLab.add(thermoB.root); addContactShadow(setLab, 0.35, 0.99, 0.55, 0.24); reg('thermoB', thermoB.root);
const offTag = mesh(new THREE.BoxGeometry(0.3, 0.14, 0.02), std({ map: makeLabelTex('#0f172a', '#f87171', 'OFF') }), -0.85, 1.07, 0.85); setLab.add(offTag);
const labIce = buildMeltBowl(); labIce.root.position.set(0.35, 0.99, 0.6); labIce.root.scale.setScalar(1.25); setLab.add(labIce.root); reg('labIce', labIce.root);
const labIceShadow = addContactShadow(setLab, 0.35, 0.99, 0.6, 0.26);
const heatRings = [];
for (let i = 0; i < 3; i++) { const r = markSkipNormal(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 30), new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0, depthWrite: false }))); setLab.add(r); heatRings.push(r); }
const motorTag = mesh(new THREE.BoxGeometry(0.42, 0.16, 0.02), std({ map: makeLabelTex('#fb923c', '#14100d', '+PANAS') }), -1.08, 2.02, 0.55); motorTag.rotation.y = Math.PI / 2; setLab.add(motorTag);
const dokter = makeChar(setLab, 'dokter', { role: 'dokter', shirtTex: texDokterCoat, skin: '#f3caa0', hairColor: '#2c221d', hasGlasses: true, heightScale: 1.02 });
const coolAura = markSkipNormal(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 10, 40), new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0, depthWrite: false }))); setLab.add(coolAura);
const sejukTag = mesh(new THREE.BoxGeometry(0.6, 0.22, 0.02), std({ map: makeLabelTex('#7dd3fc', '#0b1220', 'SEJUK!') })); setLab.add(sejukTag);

// ============================================================ SET 3: CUTAWAY KULIT
const setSkin = makeSet('SKIN');
const cut = dressCutaway(setSkin, { layers: [[0.5, TEX.layerCells()], [0.65, TEX.layerWavy()], [0.15, TEX.layerSkin, TEX.layerSkin]], label: 'POTONGAN KULIT', qaName: 'skin' });
const PORES = [-0.75, 0.05, 0.85], ductMat = std({ color: '#38bdf8', roughness: 0.3 });
const drops = [], puffs = [], heats = [];
for (const px of PORES) {   // glands live ON the cut face (z = cut.face) so they are visible
  setSkin.add(mesh(new THREE.TorusKnotGeometry(0.09, 0.03, 48, 8), ductMat, px, 1.3, cut.face));
  setSkin.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 10), ductMat, px, 1.6, cut.face));
  const dr = mesh(new THREE.SphereGeometry(0.075, 16, 12), std({ color: '#60c8ff', roughness: 0.05 }), px, 1.93, 0.78); setSkin.add(dr); drops.push(dr);
  for (let k = 0; k < 3; k++) { const p = markSkipNormal(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))); setSkin.add(p); puffs.push({ p, px, k }); }
  for (let k = 0; k < 4; k++) { const h = mesh(new THREE.SphereGeometry(0.035, 10, 8), std({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.5 })); setSkin.add(h); heats.push({ h, px, k }); }
}
const beads = [];
for (let i = 0; i < 34; i++) { const b = mesh(new THREE.SphereGeometry(0.03, 8, 6), std({ color: '#7dd3fc', roughness: 0.05 }), -1.2 + (i * 0.377) % 2.4, 1.91, -0.7 + (i * 0.613) % 1.4); setSkin.add(b); beads.push(b); }
for (let i = 0; i < 6; i++) { const hair = mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.3, 6), std({ color: '#3a251c' }), -1.1 + i * 0.42, 2.03, 0.1 + (i % 2) * 0.3); hair.rotation.z = 0.3; setSkin.add(hair); }
const skinArrows = buildArrows(setSkin, 8, { from: V(-1.6, 2.15, 0.45), dir: V(1, 0.05, 0), len: 3.2, lanes: [V(0, 0, 0), V(0, 0.15, -0.3), V(0, 0.05, 0.25), V(0, 0.22, -0.6)] });
const lblKeringat = sign(setSkin, 'KERINGAT', '', { bg: '#38bdf8', fg: '#0b1220', w: 0.8, h: 0.26, pos: [-0.95, 2.45, 0.95] });
const lblUap = sign(setSkin, 'PANAS IKUT', 'MENGUAP', { bg: '#ffffff', fg: '#b91c1c', w: 0.95, h: 0.3, pos: [0.6, 2.85, 0.85] });
const lblJuta = sign(setSkin, '2-4 JUTA', 'kelenjar keringat', { w: 1.1, h: 0.34, pos: [0, 2.6, -0.4] });

// ============================================================ PER-SET ACTION
const yankT = S(15, 0.35);
function updateHome(t) {
  home.clockSpin = t >= S(1) ? Math.min(1, clamp(U(1, t) / 0.38)) * 31.4 : 0;
  let fs = t < 0.05 ? 0.4 : 1; if (t >= S(2, 0.45)) fs = 1.4;
  if (t >= yankT) fs = 1.4 * Math.max(0, 1 - (t - yankT) / 1.1);
  const spin = t < yankT ? t * 24 * (t >= S(2, 0.45) ? 1.25 : 1) : yankT * 24 * 1.25 + (t - yankT) * 30 * (1 - Math.min(1, (t - yankT) / 1.1) / 2);
  homeFan.blades.rotation.z = -spin;
  const toDodi = clamp((t - S(6, 0)) / 0.5) * (1 - clamp((t - S(7, 0)) / 0.3));
  homeFan.yaw.rotation.y = lerp(FAN_YAW_ICE, FAN_YAW_DODI, M.smooth(toDodi));
  homeArrows.update(t, 0.9 * Math.max(0.6, fs), (1 - toDodi) * Math.min(1, fs * 1.2), 1);
  dodiArrows.update(t, 1.0, toDodi * Math.min(1, fs), 1);
  const melt = M.smooth(clamp((U(1, t) - 0.45) / 0.5));
  homeIce.setMelt(t < S(1) ? 0 : melt, t, t < S(1) ? 1 : 0);
  const mTurbo = t >= S(13) ? 1 : 0;
  meterDisc.rotation.y = t * (2 + mTurbo * 14);
  const rp = 1250000 + Math.floor(Math.max(0, t - S(13)) * 3700 * mTurbo / 100) * 100;
  if (rp !== meterVal) { meterVal = rp; meterTex.dispose(); meterTex = texMeterFn(rp); meterFace.material.map = meterTex; }
  dodi.root.visible = !(t >= S(13) && t < S(14));
  dodi.root.position.y = 0.15 + Math.sin(t * 3.5) * 0.012;
  if (dodiBangs) dodiBangs.rotation.x = 0;
  dodiSweat.forEach(d => d.visible = false);
  ibu.root.visible = ibu.shadow.visible = t >= S(14, 0.45);
  home.door.rotation.y = 0; home.cat.reset();
  setCableEnd(SOCKET.clone());
  let shake = 0;
  if (t < S(1)) { const u = U(0, t);
    act(dodi, t, u < 0.3 ? 'big_grin' : 'happy_arcs', { sweat: true });
    dodi.armR.rotation.z = u < 0.55 ? 1.55 + Math.sin(t * 9) * 0.08 : 0.9;
    dodi.headPivot.rotation.y = u < 0.55 ? 0.45 : 0.1;
    dodi.armL.rotation.z = u > 0.55 ? -0.9 + Math.sin(t * 7) * 0.1 : 0;
    setHud(clamp(t / 0.2), 'SIANG BOLONG', 'Suhu ruang tengah', '32°C', 80);
  } else if (t < S(2)) { const u = U(1, t);
    act(dodi, t, u < 0.55 ? 'skeptic' : 'shock', { sweat: u >= 0.55 });
    dodi.armL.rotation.z = u >= 0.6 ? -1.7 : 0; dodi.armR.rotation.z = u >= 0.6 ? 1.7 : 0.2;
    dodi.headPivot.rotation.x = u >= 0.6 ? 0.25 : 0;
    setHud(1, u < 0.42 ? '+5 MENIT' : 'STATUS ES KRIM', u < 0.42 ? 'Jam berputar...' : 'Bentuk es krim', u < 0.42 ? '12:05' : 'CAIR!', 100 - melt * 95);
  } else if (t < S(3)) { const u = U(2, t);
    act(dodi, t, u < 0.45 ? 'skeptic' : 'angry', { sweat: true }, { talk: u < 0.45 });
    dodi.headPivot.rotation.y = u < 0.45 ? Math.sin(t * 6) * 0.25 : 0.45;
    dodi.armR.rotation.z = u < 0.45 ? 0.4 : 1.5 + Math.sin(t * 16) * 0.12;
    setHud(u < 0.45 ? 0 : 1, 'KECEPATAN KIPAS', 'Mode: TOPAN', 'MAX', 100);
  } else if (t < S(7)) {
    act(dodi, t, 'happy_arcs', {});
    dodi.headPivot.rotation.set(-0.15, 0.5, Math.sin(t * 2) * 0.06);
    dodi.armL.rotation.z = -2.3; dodi.armR.rotation.z = 2.3;
    if (dodiBangs) dodiBangs.rotation.x = -0.25 + Math.sin(t * 22) * 0.1;
    dodiSweat.forEach((d, i) => { const w = frac(t * 0.9 + i / 5); d.visible = true; d.position.set(-0.7 - w * 0.9, 1.45 + i * 0.03 + w * 0.25, -0.05 - w * 0.4 + i * 0.05); d.scale.setScalar(1 - w); });
    setHud(1, 'KENAPA TERASA SEJUK?', 'Angin kipas di kulit Dodi', 'SEJUK', 70);
  } else if (t < S(14)) {
    setHud(1, 'RUANGAN KOSONG', 'Kipas tetap menyala, tagihan jalan', 'BOROS', 40 + 60 * clamp(U(13, t)));
  } else if (t < S(15)) { const u = U(14, t);
    act(dodi, t, u < 0.45 ? 'big_grin' : 'shock', { sweat: u >= 0.45 });
    dodi.headPivot.rotation.y = u < 0.45 ? 0 : 0.7;
    home.door.rotation.y = -M.back(clamp((u - 0.45) / 0.2)) * 1.4;
    ibu.place(2.95 - clamp((u - 0.6) / 0.25) * 0.2, 0, -0.2, -Math.PI / 2 + 0.25);
    act(ibu, t, 'angry', { vein: u > 0.7 });
    ibu.armR.rotation.z = 0.3; ibu.armL.rotation.z = -0.6;
  } else { const u = U(15, t), yank = clamp((t - yankT) / 0.25);
    const go = M.easeOut(clamp(u / 0.3));
    ibu.place(lerp(2.75, 1.4, go), Math.abs(Math.sin(go * Math.PI * 3)) * 0.06 * (1 - go), lerp(-0.2, -0.35, go), lerp(-Math.PI / 2, -0.35, go));
    act(ibu, t, 'rage', { vein: true, steam: true }, { talk: true, red: true });
    ibu.fxSteamL.position.y = 0.42 + ((t * 2.4) % 0.18); ibu.fxSteamR.position.y = 0.44 + (((t + 0.3) * 2.4) % 0.18);
    ibu.armL.rotation.z = -1.9 + Math.sin(t * 24) * 0.3;
    ibu.armR.rotation.z = t < yankT ? 0.5 : 0.5 + yank * 1.6;
    ibu.root.updateMatrixWorld(true); ibu.handR.getWorldPosition(tmp); setHome.worldToLocal(tmp);
    if (t >= yankT) setCableEnd(V().lerpVectors(SOCKET.clone(), tmp, yank));
    home.door.rotation.y = -1.4;
    act(dodi, t, 'shock', { sweat: true });
    dodi.headPivot.rotation.y = 0.6; dodi.armL.rotation.z = -2.2; dodi.armR.rotation.z = 2.2;
    dodi.root.position.y = 0.15 + (t > yankT ? Math.abs(Math.sin((t - yankT) * 9)) * 0.06 * Math.max(0, 1 - (t - yankT)) : 0);
    home.cat.leap(t, S(15, 0.4), V(0.6, 0, -0.9));
    shake = t < yankT + 0.6 ? 1 : 0.3 * Math.max(0, 1 - (t - yankT - 0.6));
    setHud(t >= yankT ? 1 : 0, 'KIPAS DICABUT', 'Kecepatan kipas', fs < 0.05 ? 'OFF' : 'MELAMBAT', fs / 1.4 * 100);
    setStamp(t, DURATION - 1.25, DURATION + 1, 'LISTRIK MAHAL!');
  }
  return shake;
}
function updateLab(t) {
  labFan.blades.rotation.z = -(t >= S(4, 0.45) || t < S(4) ? t * 26 : 0);
  const fanOn = !(t >= S(4) && t < S(4, 0.45)); offTag.visible = !fanOn;
  const isIce = t >= S(10) && t < S(12);
  thermoB.root.visible = !isIce; labIce.root.visible = labIceShadow.visible = isIce;
  labArrows.update(t, t >= S(5) && t < S(6) ? 1.3 : 0.75, fanOn ? 1 : 0, t >= S(9) && t < S(10) ? 1.45 : 1.0);
  const warm = isIce ? clamp((t - S(11)) / 0.4) : t >= S(12) ? 0.6 : 0;
  labArrows.mat.color.set('#ffffff').lerp(new THREE.Color('#fb923c'), warm); labArrows.mat.emissive.copy(labArrows.mat.color);
  thermoA.setValue(32 + Math.sin(t * 7) * 0.2); thermoB.setValue(32 + Math.sin(t * 9 + 1) * 0.25);
  labFan.motorMat.emissiveIntensity = t >= S(12) ? clamp((t - S(12, 0.1)) / 0.8) * 0.45 : 0;
  motorTag.visible = t >= S(12); motorTag.scale.setScalar(pop(t, S(12, 0.35)));
  heatRings.forEach((r, i) => { const u = frac(t * 0.8 + i / 3); r.position.set(labFanHead.x - 0.15, labFanHead.y + 0.06 + u * 0.4, labFanHead.z); r.rotation.x = Math.PI / 2; r.scale.setScalar(1 + u * 1.8); r.material.opacity = t >= S(12) ? (1 - u) * 0.9 : 0; });
  let dx = 0.95, dz = -0.2, dry = -0.3;
  if (t >= S(9) && t < S(10)) { dx = 0.85; dz = -0.05; dry = -0.9; }
  dokter.place(dx, Math.sin(t * 3.5) * 0.006, dz, dry);
  dokter.headPivot.rotation.y = Math.sin(t * 2.4) * 0.12;
  coolAura.material.opacity = 0; sejukTag.visible = false;
  if (t < S(4)) {
    act(dokter, t, 'big_grin', {}, { talk: true }); dokter.armL.rotation.z = -1.1 + Math.sin(t * 8) * 0.12;
    setHud(clamp((t - S(3)) / 0.25), 'LAB UJI KIPAS', 'Apakah kipas mendinginkan udara?', '???', 50);
  } else if (t < S(5)) { const u = U(4, t);
    act(dokter, t, u < 0.8 ? 'skeptic' : 'happy_arcs', {}, { talk: true });
    dokter.armL.rotation.z = u < 0.45 ? -1.5 : -0.3; dokter.armR.rotation.z = u >= 0.45 ? 1.5 : 0.2;
    setHud(1, u < 0.45 ? 'TERMOMETER 1 · KIPAS OFF' : 'TERMOMETER 2 · KIPAS ON', u < 0.45 ? 'Sebelum kipas menyala' : 'Sesudah kipas menyala', '32°C', 80);
    setStamp(t, S(4, 0.82), S(4, 1.0) + 0.3, 'SAMA-SAMA 32°C!');
  } else if (t < S(6)) {
    act(dokter, t, 'happy_arcs', {}, { talk: true }); dokter.armL.rotation.z = -1.6; dokter.armR.rotation.z = 0.3 + Math.sin(t * 6) * 0.2;
    setHud(1, 'KIPAS = PENDORONG UDARA', 'Kecepatan aliran udara', 'NGEBUT', 55 + 45 * clamp(U(5, t) * 2));
  } else if (t < S(10)) { const u = U(9, t);
    act(dokter, t, 'happy_arcs', {}); dokter.armL.rotation.z = -2.3; dokter.armR.rotation.z = 2.3; dokter.headPivot.rotation.y = 0.6;
    coolAura.position.set(dx, 1.35, dz); coolAura.rotation.x = Math.PI / 2 + Math.sin(t * 3) * 0.1; coolAura.scale.setScalar(1 + Math.sin(t * 5) * 0.06);
    coolAura.material.opacity = clamp((u - 0.1) / 0.2) * 0.85;
    sejukTag.visible = u > 0.2; sejukTag.position.set(dx - 0.05, 1.95 + Math.sin(t * 3) * 0.02, dz + 0.1); sejukTag.rotation.y = -0.2; sejukTag.scale.setScalar(pop(t, S(9, 0.2)));
    setHud(1, 'YANG DIDINGINKAN: KAMU', 'Suhu ruangan tetap', '32°C', 80);
  } else if (t < S(11)) {
    act(dokter, t, 'skeptic', {}, { talk: true }); dokter.armR.rotation.z = 1.3; labIce.setMelt(0, t, 0);
    setHud(1, 'MASALAHNYA...', 'Keringat es krim', '0 TETES', 5);
  } else if (t < S(12)) { const u = U(11, t);
    labIce.setMelt(M.smooth(clamp((u - 0.25) / 0.7)), t, 0);
    act(dokter, t, u < 0.6 ? 'skeptic' : 'shock', { sweat: u >= 0.6 });
    dokter.armL.rotation.z = u < 0.6 ? -1.2 : -1.8; dokter.armR.rotation.z = u < 0.6 ? 0.2 : 1.8;
    setHud(1, 'ANGIN HANGAT 32°C', 'Panas terus diantar ke es krim', 'MELELEH', 30 + 70 * clamp(u));
  } else {
    act(dokter, t, 'deadpan', { sweat: true });
    setHud(1, 'MOTOR KIPAS', 'Motor listrik membuang sedikit panas', '+PANAS', 20 + 50 * clamp(U(12, t) * 1.5));
  }
}
function updateSkin(t) {
  const big = t < S(8);
  skinArrows.update(t, 0.55, big ? clamp((t - S(7, 0.5)) / 0.3) : 1);
  beads.forEach((b, i) => { const k = clamp((t - S(7, 0.1) - (i % 9) * 0.06) / 0.25); b.scale.setScalar(Math.max(0.001, M.back(k) * (big ? 1 : 0.6 + 0.4 * Math.sin(t * 3 + i) ** 2))); });
  const sweatIn = clamp((t - S(7, 0.2)) / 0.5);
  drops.forEach((d, i) => { const evap = !big ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3 + i)) : 1; d.scale.setScalar(Math.max(0.001, sweatIn * (1 + Math.sin(t * 4 + i) * 0.06) * evap)); });
  puffs.forEach(({ p, px, k }) => { const u = frac(t * 0.45 + k / 3 + px), on = clamp((t - S(8, 0.1)) / 0.4); p.position.set(px + u * 0.55 + Math.sin(u * 6 + k) * 0.06, 2.0 + u * 1.4, 0.78); p.scale.setScalar(0.6 + u * 1.4); p.material.opacity = on * Math.min(1, (1 - u) * 1.6) * 0.95; });
  heats.forEach(({ h, px, k }) => { const u = frac(t * 0.5 + k / 4), on = clamp((t - S(8, 0.4)) / 0.3); const y = u < 0.45 ? 1.25 + u / 0.45 * 0.68 : 1.93 + (u - 0.45) / 0.55 * 1.2; h.position.set(px + (u < 0.45 ? 0 : (u - 0.45) * 0.9), y, 0.86); h.scale.setScalar(Math.max(0.001, on * (u < 0.9 ? 1 : (1 - u) * 10))); });
  lblJuta.scale.setScalar(pop(t, S(7, 0.35))); lblKeringat.scale.setScalar(pop(t, S(8, 0.1))); lblUap.scale.setScalar(pop(t, S(8, 0.55)));
  lblJuta.visible = big; lblKeringat.visible = lblUap.visible = !big;
  const cool = clamp((t - S(8, 0.45)) / 2.0);
  setHud(1, big ? 'BEDAH KULIT' : 'PENGUAPAN = MENYEDOT PANAS', big ? 'Jumlah kelenjar keringat' : 'Suhu permukaan kulit', big ? '±2-4 JUTA' : (36 - cool * 2).toFixed(1) + '°C', big ? 100 : 90 - cool * 35);
}

// ============================================================ EPISODE
const EP = {
  title: 'EP TES · KIPAS ANGIN',
  tail: 1.35,
  sets: { HOME: { badge: 'RUANG TENGAH', update: updateHome }, LAB: { badge: 'LAB UJI KIPAS', update: updateLab }, SKIN: { badge: 'BEDAH KULIT', update: updateSkin } },
  shots: [
    { set: 'HOME', at: [0, 0], focus: [['dodi', [0, 0.18]], ['ice', [0, 0.18]]], keys: [[0, 0, P(-0.6, 2.4, 5.4), P(0.3, 1.1, 0.6)], [0, 0.18, AUTO(['dodi', 'ice', 'fan'], { from: [0.15, 0.4, 1], mode: 'wide' }), 'easeOut'], [0, 0.5, AUTO(['dodi', 'ice'], { from: [0.35, 0.3, 1] })]] },
    { set: 'HOME', at: [0, 0.5], keys: [[0, 0.5, AUTO(['ice'], { from: [0.45, 0.55, 1], pad: 1.6 })], [1, 0, AUTO(['ice'], { from: [0.2, 0.45, 1], pad: 1.25 })]] },
    { set: 'HOME', at: [1, 0], focus: [['ice', [1, 0.5]]], keys: [[1, 0, P(-1.05, 2.85, -0.85), P(-1.25, 3.0, -2.08)], [1, 0.38, P(-1.15, 2.95, -1.3), P(-1.25, 3.02, -2.08)], [1, 0.55, P(-0.15, 1.55, 2.05), P(-0.32, 1.0, 0.6), 'easeOut'], [2, 0, P(-0.3, 1.4, 1.6), P(-0.35, 1.08, 0.45)]] },
    { set: 'HOME', at: [2, 0], focus: [['dodi', [2, 0], [2, 0.7]], ['fan', [2, 0.5]]], keys: [[2, 0, AUTO(['dodi'], { from: [-0.5, 0.25, 1] })], [2, 0.5, AUTO(['dodi', 'fan'], { from: [0.25, 0.3, 1], mode: 'wide' })], [3, 0, AUTO(['fan'], { from: [0.6, 0.15, 1], pad: 0.9 })]] },
    { set: 'LAB', at: [3, 0], keys: [[3, 0, AUTO(['dokter', 'labFan'], { from: [0.1, 0.35, 1], mode: 'wide', dist: 0.6 })], [4, 0, AUTO(['dokter', 'labFan'], { from: [-0.15, 0.25, 1] })]] },
    { set: 'LAB', at: [4, 0], focus: [['thermoA', [4, 0], [4, 0.42]], ['thermoB', [4, 0.55]]], keys: [[4, 0, P(-1.9, 1.65, 2.2), P(-1.45, 1.45, 0.75)], [4, 0.42, P(-1.7, 1.6, 1.85), P(-1.45, 1.5, 0.75)], [4, 0.52, P(0.75, 1.6, 2.0), P(0.35, 1.5, 0.55), 'easeOut'], [5, 0, P(0.5, 1.55, 1.75), P(0.35, 1.52, 0.55)]] },
    { set: 'LAB', at: [5, 0], focus: [['labFan', [5, 0], [5, 0.3]], ['thermoB', [5, 0.6]]], keys: [[5, 0, AUTO(['labFan'], { from: [-0.2, 0.35, 1], mode: 'wide', pad: 1.4 })], [5, 0.5, P(-0.3, 1.8, 2.4), P(0.2, 1.5, 0.55)], [6, 0, P(0.8, 1.95, 2.9), P(0.4, 1.45, 0.4)]] },
    { set: 'HOME', at: [6, 0], keys: [[6, 0, AUTO(['dodi'], { from: [0.8, 0.2, 1], mode: 'wide' })], [7, 0, AUTO(['dodi'], { from: [0.6, 0.15, 1], mode: 'medium' })]] },
    { set: 'SKIN', at: [7, 0], focus: ['skin'], keys: [[7, 0, P(0.0, 3.6, 4.9), P(0, 1.6, 0)], [7, 0.6, P(0.4, 3.0, 3.8), P(0, 1.8, 0)], [8, 0, P(0.7, 2.1, 3.3), P(0, 1.6, 0.8)]] },
    { set: 'SKIN', at: [8, 0], focus: ['skin'], keys: [[8, 0, P(0.7, 2.1, 3.3), P(0, 1.6, 0.8)], [8, 0.35, P(0.3, 1.95, 2.2), P(0.05, 1.75, 0.8)], [8, 0.7, P(-0.5, 2.5, 2.8), P(0, 2.3, 0.8)], [9, 0, P(-0.9, 2.9, 3.6), P(0, 2.2, 0.6)]] },
    { set: 'LAB', at: [9, 0], focus: ['dokter'], keys: [[9, 0, P(0.2, 1.9, 3.6), P(0.5, 1.5, 0.0)], [9, 0.5, P(0.6, 1.8, 2.9), P(0.75, 1.5, -0.05)], [10, 0, P(0.9, 1.75, 2.7), P(0.8, 1.5, -0.05)]] },
    { set: 'LAB', at: [10, 0], focus: ['labIce'], keys: [[10, 0, P(1.1, 1.55, 2.0), P(0.45, 1.15, 0.6)], [11, 0, P(0.7, 1.4, 1.75), P(0.4, 1.12, 0.6)]] },
    { set: 'LAB', at: [11, 0], focus: [['labIce', [11, 0], [11, 0.8]]], keys: [[11, 0, P(-0.35, 1.5, 1.9), P(0.35, 1.12, 0.6)], [11, 0.4, P(0.15, 1.35, 1.65), P(0.35, 1.1, 0.6)], [11, 0.75, P(0.65, 1.4, 1.6), P(0.4, 1.12, 0.6)], [12, 0, P(1.4, 1.85, 2.6), P(0.85, 1.4, 0.0)]] },
    { set: 'LAB', at: [12, 0], focus: ['labFan'], keys: [[12, 0, P(-2.0, 2.1, -0.15), P(-1.05, 1.68, 0.55)], [12, 0.5, P(-1.8, 1.95, 0.05), P(-1.08, 1.68, 0.55)], [13, 0, P(-1.65, 2.0, 0.25), P(-1.05, 1.66, 0.55)]] },
    { set: 'HOME', at: [13, 0], focus: [['fan', [13, 0], [13, 0.4]], ['meter', [13, 0.75]]], keys: [[13, 0, AUTO(['fan'], { from: [-0.4, 0.45, 1], mode: 'wide', pad: 1.3 })], [13, 0.5, P(0.9, 2.0, 2.4), P(1.8, 1.5, -1.2)], [14, 0, P(2.25, 1.95, -0.85), P(2.45, 1.95, -2.06)]] },
    { set: 'HOME', at: [14, 0], focus: [['dodi', [14, 0], [14, 0.45]], ['ibu', [14, 0.7]]], keys: [[14, 0, P(0.4, 1.75, 2.6), P(-0.5, 1.35, -0.05)], [14, 0.45, P(0.2, 1.7, 2.3), P(-0.5, 1.38, -0.05)], [14, 0.6, P(1.2, 1.7, 2.2), P(3.0, 1.4, -0.2), 'easeOut'], [15, 0, P(1.5, 1.65, 1.9), P(3.0, 1.45, -0.2)]] },
    { set: 'HOME', at: [15, 0], keys: [[15, 0, AUTO(['ibu', 'dodi'], { from: [0.15, 0.3, 1], mode: 'wide' })], [15, 0.6, AUTO(['ibu', 'dodi'], { from: [0.3, 0.25, 1], mode: 'medium' })], [15, 1.6, AUTO(['ibu', 'dodi'], { from: [0.3, 0.3, 1], mode: 'medium', dist: 0.4 })]] },
  ],
  cues: {
    whoosh: [S(1, 0.42), S(4, 0.45), S(14, 0.5)], ticks: [[S(1, 0.02), S(1, 0.38)]], stamp: [S(4, 0.82), SEG[SEG.length - 1].e],
    pop: [S(7, 0.25), S(8, 0.3), S(8, 0.55), S(10, 0.2), S(9, 0.3)], squelch: [S(1, 0.55), S(11, 0.45)], door: [S(14, 0.5)],
    yank: [yankT], meow: [S(15, 0.4)], thump: [S(15, 0.05)], hum: [[0, yankT]], meter: [[S(13, 0.45), S(14, 0)]],
  },
};
