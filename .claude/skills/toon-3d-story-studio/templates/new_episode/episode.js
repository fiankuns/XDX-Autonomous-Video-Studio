// TEMPLATE EPISODE — copy this folder, rename, then edit. Everything reusable comes from engine/kit.js.
// Rules baked in: every shot uses AUTO framing (no hand-typed camera numbers), every subject is reg()'d,
// every character acts every frame (act), HUD/stamp per beat, cues for SFX, set dressing via dress*().

// ---------------- SET 1: home (dressLivingRoom gives walls, rug, window+dust, clock, shelf, plant, sofa+cat, door)
const setHome = makeSet('HOME');
const home = dressLivingRoom(setHome, { poster: ['JANGAN TUMPAH!', 'aturan dapur'] });
recvAll(buildTable(setHome, { pos: [0, 0, 0.68] }));
// a prop built from primitives, registered for QA/AUTO
function buildGlass(color = '#fb923c') {
  const g = named(new THREE.Group(), 'glass');
  g.add(markSkipNormal(mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.3, 24, 1, true), std({ color: '#e0f2fe', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), 0, 0.15, 0)));
  const juice = mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.2, 24), std({ color, roughness: 0.2 }), 0, 0.1, 0); g.add(juice);
  const ice = mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), std({ color: '#e0f7ff', roughness: 0.05, emissive: '#bae6fd', emissiveIntensity: 0.2 }), 0, 0.22, 0); g.add(ice);
  castAll(g); return { root: g, juice, ice };
}
const glass = buildGlass(); glass.root.position.set(0.1, 0.93, 0.6); setHome.add(glass.root); addContactShadow(setHome, 0.1, 0.93, 0.6, 0.16); reg('glass', glass.root);
const kuntod = makeChar(setHome, 'kuntod', { rig: 'jhead' }, [-0.6, 0, 0.0]);   // MAIN character = J-head hero rig; OXNEET rig = NPCs (ibu, dokter)
const ibu = makeChar(setHome, 'ibu', { role: 'ibu', shirtTex: texIbuDaster, skin: '#e8bc92', hairColor: '#2d201a', hasBun: true, heightScale: 1.06 }, [1.3, 0, -0.2]);

// ---------------- SET 2: lab (dressLab gives tiles, LOW chalkboard, cabinet bench, shelves, sign, plant)
const setLab = makeSet('LAB');
const lab = dressLab(setLab, { board: [['ES MENGEMBANG', '#f5faf5'], ['air -> es: volume +9%', '#7dd3fc'], ['es lebih ringan dari air', '#fde047']] });
const beakerA = buildGlass('#60a5fa'); beakerA.root.position.set(-0.45, lab.benchTop, 0.6); beakerA.root.scale.setScalar(1.6); setLab.add(beakerA.root); reg('beakerA', beakerA.root);
const beakerB = buildGlass('#bae6fd'); beakerB.root.position.set(0.45, lab.benchTop, 0.6); beakerB.root.scale.setScalar(1.6); setLab.add(beakerB.root); reg('beakerB', beakerB.root);
sign(setLab, 'SEBELUM', '', { bg: '#2563eb', fg: '#fff', w: 0.5, h: 0.16, pos: [-0.45, 1.05, 1.0] });
sign(setLab, 'SESUDAH', '', { bg: '#dc2626', fg: '#fff', w: 0.5, h: 0.16, pos: [0.45, 1.05, 1.0] });
const dokter = makeChar(setLab, 'dokter', { role: 'dokter', shirtTex: texDokterCoat, skin: '#f3caa0', hairColor: '#2c221d', hasGlasses: true }, [1.15, 0, -0.1]);

// ---------------- per-set action: pose + expression + HUD every frame (characters are reset to rest each frame)
function updateHome(t) {
  glass.ice.position.y = t < S(0, 0.55) ? 0.6 - 0.38 * M.easeIn(clamp(U(0, t) / 0.55)) : 0.22 + Math.sin(t * 3) * 0.006;
  ibu.root.visible = ibu.shadow.visible = t >= S(4);
  if (t < S(1)) { act(kuntod, t, U(0, t) < 0.6 ? 'big_grin' : 'shock', {}); kuntod.armR.rotation.z = 1.2;
    setHud(clamp(t / 0.2), 'ES BATU', 'Posisi es di gelas', 'NGAMBANG', 85);
  } else if (t < S(2)) { act(kuntod, t, 'skeptic', {}, { talk: true }); kuntod.headPivot.rotation.y = Math.sin(t * 5) * 0.3;
    setHud(1, 'KOK BISA?', 'Batu harusnya tenggelam', '???', 50);
  } else { act(kuntod, t, 'shock', { sweat: true }); kuntod.armL.rotation.z = -2.1; kuntod.armR.rotation.z = 2.1;
    ibu.place(lerp(2.0, 1.3, M.easeOut(clamp(U(4, t) / 0.4))), 0, -0.2, -0.5);
    act(ibu, t, 'rage', { vein: true, steam: true }, { talk: true }); ibu.armL.rotation.z = -1.8 + Math.sin(t * 20) * 0.3;
    setStamp(t, S(4, 0.6), DURATION + 1, 'JANGAN TUMPAH!');
    return t < S(4, 0.3) ? 0 : 0.6;
  }
  return 0;
}
function updateLab(t) {
  const frozen = clamp((U(3, t) - 0.5) / 0.3);
  beakerB.juice.scale.y = 1 + 0.09 * frozen * 2.2; beakerB.juice.position.y = 0.1 * beakerB.juice.scale.y; beakerB.juice.material.color.set(frozen > 0.5 ? '#e0f7ff' : '#bae6fd');
  beakerA.ice.visible = beakerB.ice.visible = false;
  act(dokter, t, t < S(3) ? 'happy_arcs' : 'big_grin', {}, { talk: true }); dokter.armL.rotation.z = -1.3 + Math.sin(t * 6) * 0.15;
  if (t < S(3)) setHud(1, 'TERNYATA', 'Air membeku = mengembang', '+9%', 60);
  else { setHud(1, U(3, t) < 0.5 ? 'SEBELUM BEKU' : 'SESUDAH BEKU', 'Volume air', U(3, t) < 0.5 ? '100%' : '109%', U(3, t) < 0.5 ? 60 : 95); setStamp(t, S(3, 0.8), S(3, 1) + 0.2, 'MENYEMBUL!'); }
}

// ---------------- EPISODE: shots anchored to [segment, fraction]; AUTO keys frame subjects in the 9:16 safe zone
const EP = {
  title: 'EP MINI · ES BATU',
  sets: { HOME: { badge: 'DAPUR KUNTOD', update: updateHome }, LAB: { badge: 'LAB UJI ES', update: updateLab } },
  shots: [
    { set: 'HOME', at: [0, 0], keys: [[0, 0, AUTO(['kuntod', 'glass'], { from: [0.2, 0.45, 1], mode: 'wide', dist: 0.8 })], [0, 0.6, AUTO(['kuntod', 'glass'], { from: [0.35, 0.3, 1] }), 'easeOut']] },
    { set: 'HOME', at: [0, 0.6], keys: [[0, 0.6, AUTO(['glass'], { from: [0.3, 0.5, 1], pad: 1.8 })], [1, 0, AUTO(['glass'], { from: [0.1, 0.35, 1], pad: 1.4 })]] },
    { set: 'HOME', at: [1, 0], keys: [[1, 0, AUTO(['kuntod'], { from: [-0.4, 0.2, 1], mode: 'medium' })], [2, 0, AUTO(['kuntod'], { from: [-0.2, 0.15, 1], mode: 'close' })]] },
    { set: 'LAB', at: [2, 0], keys: [[2, 0, AUTO(['dokter', 'beakerA', 'beakerB'], { from: [0.0, 0.35, 1], mode: 'wide', dist: 0.5 })], [3, 0, AUTO(['dokter', 'beakerB'], { from: [0.2, 0.3, 1] })]] },
    { set: 'LAB', at: [3, 0], keys: [[3, 0, AUTO(['beakerA', 'beakerB'], { from: [0.0, 0.4, 1], pad: 1.3 })], [3, 0.8, AUTO(['beakerB'], { from: [0.15, 0.3, 1], pad: 1.5 }), 'easeOut']] },
    { set: 'HOME', at: [4, 0], keys: [[4, 0, AUTO(['ibu', 'kuntod'], { from: [0.1, 0.3, 1], mode: 'wide' })], [4, 1.5, AUTO(['ibu', 'kuntod'], { from: [0.2, 0.3, 1], mode: 'medium' })]] },
  ],
  cues: { pop: [S(0, 0.55), S(3, 0.8)], splash: [S(0, 0.55)], stamp: [S(3, 0.8), S(4, 0.6)], door: [S(4, 0)], thump: [S(4, 0.1)] },
};
