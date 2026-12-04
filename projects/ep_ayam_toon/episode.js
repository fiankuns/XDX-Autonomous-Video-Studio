// EP AYAM · Kenapa ayam jago berkokok sebelum subuh? — desa fiktif Sukamundur. toon-3d-story-studio (all cameras AUTO, no HUD).
// Cast: KUNTOD (hero, rig 'jhead'), BANGLIL (villain, rig 'banglil'), Pak Darto (rig 'petani', pemilik ayam), Dr. Nina (rig 'ilmuwan').
// Seg: 0 kokok jam 3, Kuntod jatuh · 1 "kok sudah teriak?" · 2 Banglil bungkus kandang pakai sarung · 3 TWIST jam biologis
//      4 UJI percobaan Jepang (cahaya remang) · 5 hasil ~23,7 jam · 6 senter tengah malam vs jelang subuh · 7 urutan pangkat
//      8 Jalu diculik, ayam no.2 ambil alih · 9 140 dB · 10 liang telinga menutup · 11 Banglil berdenging · 12 alarm desa
//      13 callback Pak Darto "KUNTOD! BANGUN! SAWAHNYA NUNGGU!"

// ============================================================ helpers
function aPop(obj, t, t0, t1 = 1e9) { obj.visible = t >= t0 && t < t1; if (obj.visible) obj.scale.setScalar(pop(t, t0)); }
function aShow(ch, on) { ch.root.visible = on; ch.shadow.visible = on; }
const aUp = V(0, 1, 0), aD = V();
function aStick(obj, from, to) { obj.position.copy(from); aD.copy(to).sub(from); const L = aD.length(); aD.normalize(); obj.quaternion.setFromUnitVectors(aUp, aD); obj.scale.set(1, L, 1); }
const aSky = (a, b, c) => makeCanvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(0.6, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const aNoise = (base, cols, rep = 12) => makeCanvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.6; g.fillRect((i * 104729) % w, (i * 1299709) % h, 2 + (i % 3), 3 + (i % 4)); } g.globalAlpha = 1; }, rep, rep);
const texYard = aNoise('#6e9a3c', ['#5d8a33', '#7fae48', '#8a7a4a', '#4f7a2c']);
const SKY_NIGHT = aSky('#0b1033', '#22306b', '#4b4f8f'), SKY_DAWN = aSky('#3b5ba8', '#f59e7a', '#fde68a');
const texSarung = makeCanvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7f1d1d'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(22,101,52,.75)' : 'rgba(250,204,21,.35)'; g.fillRect(i * 32, 0, 14, h); g.fillRect(0, i * 32, w, 14); } g.strokeStyle = '#111'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 32 + 7, 0); g.lineTo(i * 32 + 7, h); g.stroke(); } }, 2, 2);
const texBamboo = makeCanvasTex(128, 256, (g, w, h) => { g.fillStyle = '#c9a75a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6d2f'; g.lineWidth = 5; for (let y = 30; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
function bubble(parent, text, pos, { bg = '#ffffff', fg = '#dc2626', w = 0.9, h = 0.36 } = {}) {
  const m = mesh(new THREE.BoxGeometry(w, h, 0.03), std({ map: makeLabelTex(bg, fg, text) }), ...pos); parent.add(m); m.visible = false; return m;
}

// ============================================================ rooster (faces +x)
function buildRooster(name, { body = '#b9410e', neck = '#f59e0b', tail = '#14532d', comb = '#dc2626', s = 1 } = {}) {
  const g = named(new THREE.Group(), name), root = new THREE.Group(); g.add(root); root.scale.setScalar(s);
  const mb = std({ color: body, roughness: 0.75 }), mn = std({ color: neck, roughness: 0.7 }), mt = std({ color: tail, roughness: 0.5, metalness: 0.15 }), mc = std({ color: comb, roughness: 0.5 }), my = std({ color: '#f5b417', roughness: 0.5 });
  const bodyM = mesh(new THREE.SphereGeometry(0.2, 18, 14), mb, 0, 0.4, 0); bodyM.scale.set(1.25, 1, 0.85); root.add(bodyM);
  const wings = [-1, 1].map(sz => { const p = new THREE.Group(); p.position.set(0.05, 0.47, sz * 0.15); const w = mesh(new THREE.SphereGeometry(0.13, 14, 10), mt, -0.08, -0.04, 0); w.scale.set(1.3, 0.7, 0.35); p.add(w); root.add(p); return p; });
  const tailG = new THREE.Group(); tailG.position.set(-0.2, 0.48, 0); root.add(tailG);
  for (let i = 0; i < 5; i++) { const f = mesh(new THREE.TorusGeometry(0.2 + i * 0.03, 0.028, 6, 14, Math.PI * 0.9), mt, 0, 0, (i - 2) * 0.03); f.rotation.z = 0.4 + i * 0.22; f.position.x = -0.06; tailG.add(f); }
  const neckP = new THREE.Group(); neckP.position.set(0.17, 0.5, 0); root.add(neckP);
  const nk = mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 12), mn, 0.03, 0.1, 0); nk.rotation.z = -0.3; neckP.add(nk);
  const head = new THREE.Group(); head.position.set(0.07, 0.23, 0); neckP.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.085, 14, 12), mn));
  for (let i = 0; i < 4; i++) head.add(mesh(new THREE.SphereGeometry(0.035 - i * 0.003, 10, 8), mc, 0.04 - i * 0.035, 0.08 + (i === 1 || i === 2 ? 0.02 : 0), 0));
  for (const z of [-0.025, 0.025]) { const wt = mesh(new THREE.SphereGeometry(0.03, 10, 8), mc, 0.07, -0.08, z); wt.scale.set(0.7, 1.4, 0.6); head.add(wt); }
  const beakUp = mesh(new THREE.ConeGeometry(0.03, 0.08, 8), my, 0.11, 0.005, 0); beakUp.rotation.z = -Math.PI / 2; beakUp.scale.z = 0.8; head.add(beakUp);
  const beakLoP = new THREE.Group(); beakLoP.position.set(0.075, -0.015, 0); head.add(beakLoP);
  const beakLo = mesh(new THREE.ConeGeometry(0.022, 0.06, 8), my, 0.03, 0, 0); beakLo.rotation.z = -Math.PI / 2; beakLoP.add(beakLo);
  const ears = [];
  for (const z of [-1, 1]) {
    head.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), std({ color: '#ffffff' }), 0.035, 0.025, z * 0.07), mesh(new THREE.SphereGeometry(0.012, 8, 6), std({ color: '#111' }), 0.045, 0.027, z * 0.085));
    const ear = mesh(new THREE.CircleGeometry(0.018, 12), new THREE.MeshBasicMaterial({ color: '#3b1d10' }), -0.02, -0.01, z * 0.083); ear.rotation.y = z > 0 ? 0 : Math.PI; head.add(ear); ears.push(ear);
  }
  for (const z of [-0.06, 0.06]) { root.add(mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.22, 8), my, 0.02, 0.12, z)); for (const a of [-0.5, 0, 0.5]) { const toe = mesh(new THREE.BoxGeometry(0.08, 0.015, 0.015), my, 0.05, 0.01, z); toe.rotation.y = a; root.add(toe); } }
  castAll(g);
  return {
    root: g, inner: root, head, neckP, beakLoP, wings, ears, tailG,
    anim(t, crow = 0, flap = 0, bob = 1) {
      neckP.rotation.z = crow * 0.75 + Math.sin(t * 3.1 + s) * 0.06 * bob;
      head.rotation.z = crow * 0.25;
      beakLoP.rotation.z = -crow * 0.8;
      wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * flap * (0.4 + 0.5 * Math.abs(Math.sin(t * 24))); });
      tailG.rotation.z = Math.sin(t * 2.3 + s) * 0.05;
      root.position.y = Math.abs(Math.sin(t * 2.6 + s)) * 0.02 * bob + crow * 0.03;
    },
  };
}
// crow envelope: 0 -> 1 -> 0 inside [a,b]
const crowAt = (t, a, b) => (t < a || t > b) ? 0 : Math.sin(Math.PI * (t - a) / (b - a));

// ============================================================ SET 1: KAMAR (Kuntod's bedroom, night)
const setK = makeSet('KAMAR');
const kam = dressLivingRoom(setK, { poster: false, cat: true });
const kWinMat = setK.getObjectByName('window').children[0].material; const kSpots = []; setK.traverse(o => { if (o.isSpotLight) kSpots.push(o); });
const kLamp = new THREE.PointLight('#ffcf8a', 3.5, 6, 1.5); kLamp.position.set(-0.6, 1.6, -0.9); setK.add(kLamp);
function kamarLight(night) { kWinMat.emissive.set(night ? '#1b2650' : '#ffd59a'); kWinMat.color.set(night ? '#22305c' : '#ffe8c2'); kSpots.forEach(s => { s.intensity = night ? 0.3 : 5; }); kLamp.intensity = night ? 3.5 : 0.6; }
// dipan (wooden bed) along x, headboard at -x
const dipan = named(new THREE.Group(), 'dipan'); dipan.position.set(-0.95, 0, -1.25); setK.add(dipan);
const wd = std({ color: '#8b5a2b', roughness: 0.7 });
dipan.add(mesh(new THREE.BoxGeometry(2.1, 0.32, 0.95), wd, 0, 0.26, 0), mesh(new THREE.BoxGeometry(2.0, 0.16, 0.88), std({ color: '#f1f5f9', roughness: 0.9 }), 0, 0.5, 0));
dipan.add(mesh(new THREE.BoxGeometry(0.1, 0.95, 1.0), wd, -1.08, 0.48, 0), mesh(new THREE.BoxGeometry(0.1, 0.55, 1.0), wd, 1.08, 0.28, 0));
const pillow = mesh(new THREE.SphereGeometry(0.22, 14, 10), std({ color: '#93c5fd', roughness: 0.9 }), -0.82, 0.62, 0); pillow.scale.set(1, 0.4, 1.3); dipan.add(pillow);
const guling = mesh(new THREE.CapsuleGeometry(0.09, 0.6, 6, 12), std({ color: '#fca5a5', roughness: 0.9 }), 0.1, 0.66, 0.3); guling.rotation.z = Math.PI / 2; dipan.add(guling);
castAll(dipan); recvAll(dipan); addContactShadow(setK, -0.95, 0, -1.25, 1.1, 0.5); reg('dipan', dipan);
const kuntodK = makeChar(setK, 'kuntodK', { rig: 'jhead' }, [0.0, 0.66, -1.25]);
const jaluK = buildRooster('jaluK', { s: 0.9 }); setK.add(jaluK.root); reg('jaluK', jaluK.root);
const darto = makeChar(setK, 'darto', { rig: 'petani' }, [2.6, 0, -0.2], -Math.PI / 2);
const kokK = bubble(setK, 'KUKURUYUK!', [-1.4, 1.95, -1.0], { w: 1.2 });
const alarmSign = sign(setK, 'ALARM DESA', 'tanpa baterai, tanpa tombol tunda', { bg: '#facc15', w: 1.2, h: 0.5, pos: [0.9, 2.55, -2.06] }); alarmSign.visible = false;
const zzz = bubble(setK, 'Z z z', [-1.2, 1.45, -1.0], { fg: '#2563eb', w: 0.55, h: 0.26 });
reg('kamarDoor', kam.door, { kind: 'area' });

function updateK(t) {
  aShow(darto, t >= S(13)); kam.door.rotation.y = t >= S(13) ? -1.5 * M.easeOut(clamp(U(13, t) / 0.15)) : 0;
  if (t < S(1)) {                                                // seg0: sleeping -> rooster crows on the headboard -> falls off the dipan
    kamarLight(true); const u = U(0, t); kokK.position.set(-1.4, 1.95, -1.0);
    jaluK.root.position.set(-2.0, 0.95, -1.25); jaluK.root.rotation.y = 0;
    const c = crowAt(u, 0.32, 0.62); jaluK.anim(t, c, c > 0.1 ? 1 : 0); aPop(kokK, u, 0.34, 0.66); aPop(zzz, u, 0.0, 0.3);
    if (u < 0.36) { kuntodK.place(0.05, 0.66, -1.2, 0); kuntodK.root.rotation.z = Math.PI / 2; act(kuntodK, t, 'blink'); kuntodK.armR.rotation.z = 0.4; }
    else {
      const f = clamp((u - 0.36) / 0.3), up = Math.sin(Math.PI * Math.min(f * 1.4, 1)) * 0.55;
      kuntodK.place(0.05 + f * 0.6, lerp(0.66, 0.22, M.easeIn(f)) + up, -1.2 + f * 1.6, 0); kuntodK.root.rotation.z = Math.PI / 2 + Math.sin(Math.PI * f) * 0.7;
      act(kuntodK, t, 'shock', { sweat: true }); kuntodK.armL.rotation.z = -2.4; kuntodK.armR.rotation.z = 2.4;
      return f > 0.9 && f < 1 ? 0.5 : 0;
    }
    return 0;
  }
  if (t < S(13)) {                                               // seg12: pasrah, Jalu on his head = alarm desa
    kamarLight(false); const u = U(12, t);
    kuntodK.place(-0.2, 0, 0.6, 0.15); kuntodK.root.rotation.z = 0; act(kuntodK, t, u < 0.6 ? 'deadpan' : 'skeptic'); kuntodK.armR.rotation.z = 0.2;
    jaluK.root.position.set(-0.25, kuntodK.headTop - 0.02, 0.62); jaluK.root.rotation.y = 0.3;
    const c = crowAt(u, 0.45, 0.75); jaluK.anim(t, c, c > 0.1 ? 1 : 0); aPop(kokK, u, 0.47, 0.78); kokK.position.set(0.45, 2.55, 0.6);
    alarmSign.visible = u > 0.15; if (alarmSign.visible) alarmSign.scale.setScalar(pop(t, S(12, 0.15)));
    zzz.visible = false; return 0;
  }
  // seg13: Pak Darto bursts in
  kamarLight(false); const u = U(13, t);
  kuntodK.place(-0.2, 0, 0.6, 0.6); kuntodK.root.rotation.z = 0; act(kuntodK, t, 'shock', { sweat: true }); kuntodK.armL.rotation.z = -2.2; kuntodK.armR.rotation.z = 2.2;
  jaluK.root.position.set(-0.25, kuntodK.headTop - 0.02 + Math.abs(Math.sin(t * 9)) * 0.15, 0.62); jaluK.anim(t, 0.2, 1);
  darto.place(lerp(3.0, 1.35, M.easeOut(clamp(u / 0.3))), 0, 0.1, -1.2); act(darto, t, 'rage', { vein: true, steam: true }, { talk: true });
  darto.armR.rotation.z = 2.6 + Math.sin(t * 14) * 0.25; darto.armL.rotation.z = -0.5;
  alarmSign.visible = false; kokK.visible = false; zzz.visible = false;
  setStamp(t, S(13, 0.2), DURATION + 1, 'SAWAHNYA NUNGGU!');
  return u > 0.15 && u < 0.35 ? 0.5 : 0;
}

// ============================================================ SET 2: KANDANG (village yard at night / dawn)
const setD = makeSet('KANDANG', { w: 12, h: 7, d: 12 });
const gnd = mesh(new THREE.PlaneGeometry(70, 70), std({ map: texYard, roughness: 0.95 })); gnd.rotation.x = -Math.PI / 2; setD.add(gnd);
const skyMat = new THREE.MeshBasicMaterial({ map: SKY_NIGHT, side: THREE.BackSide, toneMapped: false, fog: false });
setD.add(new THREE.Mesh(new THREE.SphereGeometry(42, 32, 16), skyMat));
const hemi = new THREE.HemisphereLight('#c7d2fe', '#3f4a2a', 0.6); setD.add(hemi);
const moon = mesh(new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: '#fef9c3' }), -9, 12, -26); setD.add(moon);
const sun = mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#fdba74' }), 7, 2.2, -30); setD.add(sun);
const stars = []; for (let i = 0; i < 40; i++) { const st = mesh(new THREE.SphereGeometry(0.08, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -20 + (i * 7.3) % 40, 9 + (i * 3.7) % 12, -28 - (i % 5)); setD.add(st); stars.push(st); }
markSkipNormal(moon); markSkipNormal(sun); stars.forEach(markSkipNormal);
// village houses + coconut trees (background)
function house(x, z, wall, roof, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; setD.add(g);
  g.add(mesh(new THREE.BoxGeometry(2.4, 1.6, 1.8), std({ map: texBamboo, color: wall, roughness: 0.9 }), 0, 0.8, 0));
  const r = mesh(new THREE.ConeGeometry(1.9, 1.1, 4), std({ color: roof, roughness: 0.8 }), 0, 2.15, 0); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.8); g.add(r);
  const win = mesh(new THREE.BoxGeometry(0.5, 0.45, 0.04), std({ color: '#fde68a', emissive: '#fbbf24', emissiveIntensity: 0.9 }), 0.55, 0.95, 0.91); g.add(win);
  g.add(mesh(new THREE.BoxGeometry(0.5, 1.0, 0.04), std({ color: '#6b3f1f' }), -0.5, 0.5, 0.91));
  castAll(g); return g;
}
house(-3.4, -3.6, '#e7c98e', '#9a3412', 0.25); house(3.6, -4.2, '#d6b47a', '#7c2d12', -0.3); house(0.4, -6.5, '#e2c48a', '#991b1b', 0);
function coconut(x, z, h = 3.6, lean = 0.15) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = lean; setD.add(g);
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, h, 8), std({ color: '#8d6e4f' }), 0, h / 2, 0));
  for (let i = 0; i < 7; i++) { const l = mesh(new THREE.BoxGeometry(1.4, 0.04, 0.28), std({ color: '#2f7d32' }), 0.6, h - 0.05, 0); const p = new THREE.Group(); p.position.y = 0; p.rotation.y = i / 7 * Math.PI * 2; l.rotation.z = -0.35; p.add(l); p.position.set(0, 0, 0); const holder = new THREE.Group(); holder.position.y = 0; holder.add(p); g.add(holder); }
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.SphereGeometry(0.11, 10, 8), std({ color: '#5b3a1e' }), Math.cos(i * 2.1) * 0.14, h - 0.15, Math.sin(i * 2.1) * 0.14));
  castAll(g); return g;
}
coconut(-4.8, -1.8, 3.8, 0.12); coconut(5.0, -1.2, 3.4, -0.18); coconut(-2.2, -5.5, 4.2, 0.05);
// lamp post (warm light)
const post = new THREE.Group(); post.position.set(-2.6, 0, -0.9); setD.add(post);
post.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.6, 8), std({ color: '#3f3f46' }), 0, 1.3, 0), mesh(new THREE.SphereGeometry(0.16, 12, 10), std({ color: '#fef3c7', emissive: '#fde68a', emissiveIntensity: 1.2 }), 0, 2.65, 0));
const postLight = new THREE.PointLight('#ffd27a', 4, 7, 1.4); postLight.position.set(-2.6, 2.5, -0.7); setD.add(postLight); castAll(post);
// bamboo coop + perch (log) with 3 roosters ranked 1-2-3
const coop = named(new THREE.Group(), 'coop'); coop.position.set(0.9, 0, -1.0); setD.add(coop);
const bam = std({ map: texBamboo, roughness: 0.85 });
for (const [x, z] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) coop.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), bam, x, 0.65, z));
for (let i = 0; i < 9; i++) coop.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), bam, -0.8 + i * 0.2, 0.6, -0.5));
const roofC = mesh(new THREE.ConeGeometry(1.45, 0.6, 4), std({ color: '#7c4a21', roughness: 0.9 }), 0, 1.55, 0); roofC.rotation.y = Math.PI / 4; roofC.scale.set(1, 1, 0.62); coop.add(roofC);
coop.add(mesh(new THREE.BoxGeometry(1.8, 0.06, 1.0), bam, 0, 0.04, 0));
castAll(coop); reg('coop', coop);
const perch = mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 10), std({ color: '#6d4c2f' }), 0.9, 0.45, 0.25); perch.rotation.z = Math.PI / 2; setD.add(perch);
for (const x of [-0.1, 1.9]) setD.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), std({ color: '#6d4c2f' }), x, 0.225, 0.25));
castAll(perch);
const RX = [0.3, 0.95, 1.6];
const jalu = buildRooster('jalu', { s: 1.15 }), ayam2 = buildRooster('ayam2', { body: '#f8fafc', neck: '#fef3c7', tail: '#334155', s: 0.95 }), ayam3 = buildRooster('ayam3', { body: '#57361f', neck: '#c2410c', tail: '#111827', s: 0.85 });
const ROOS = [jalu, ayam2, ayam3];
ROOS.forEach((r, i) => { r.root.position.set(RX[i], 0.5, 0.25); r.root.rotation.y = -0.5; setD.add(r.root); reg(['jalu', 'ayam2', 'ayam3'][i], r.root); });
const rankTags = ROOS.map((r, i) => { const m = mesh(new THREE.BoxGeometry(0.5, 0.25, 0.03), std({ map: makeLabelTex(['#facc15', '#cbd5e1', '#d97706'][i], '#111', 'NO. ' + (i + 1)) }), RX[i], 1.55, 0.35); setD.add(m); m.visible = false; return m; });
const crown = new THREE.Group(); for (let i = 0; i < 5; i++) crown.add(mesh(new THREE.ConeGeometry(0.03, 0.08, 6), std({ color: '#facc15', metalness: 0.8, roughness: 0.25 }), Math.cos(i / 5 * 6.283) * 0.07, 0.04, Math.sin(i / 5 * 6.283) * 0.07)); crown.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16, 1, true), std({ color: '#facc15', metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide }))); setD.add(crown); castAll(crown);
// sarung sarungW over the coop + perch
const sarungW = named(new THREE.Group(), 'sarung'); sarungW.position.set(0.9, 0, -0.35); setD.add(sarungW);
const wrapBox = mesh(new THREE.BoxGeometry(2.6, 1.85, 1.7), std({ map: texSarung, roughness: 0.95 }), 0, 0.925, 0); sarungW.add(wrapBox);
sarungW.add(mesh(new THREE.SphereGeometry(0.16, 12, 10), std({ map: texSarung }), 0, 1.95, 0)); castAll(sarungW); sarungW.visible = false; reg('sarung', sarungW);
// clock icon (jam biologis) on Jalu
const bioClock = new THREE.Group(); bioClock.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 28), std({ color: '#2563eb', emissive: '#1d4ed8', emissiveIntensity: 0.5 })).rotateX(Math.PI / 2), mesh(new THREE.CircleGeometry(0.145, 28), std({ map: TEX.clock }), 0, 0, 0.025));
const bioHand = mesh(new THREE.BoxGeometry(0.018, 0.11, 0.01), std({ color: '#dc2626' }), 0, 0.05, 0.035); const bioHandP = new THREE.Group(); bioHandP.add(bioHand); bioClock.add(bioHandP); setD.add(bioClock); bioClock.visible = false;
// characters
const kuntodD = makeChar(setD, 'kuntodD', { rig: 'jhead' }, [-1.2, 0, 0.9]);
const banglil = makeChar(setD, 'banglil', { rig: 'banglil' }, [-0.6, 0, 1.1]);
const torch = new THREE.Group(); torch.add(mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.2, 10), std({ color: '#facc15' })), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10), std({ color: '#fff7ed', emissive: '#fde68a', emissiveIntensity: 1.5 }), 0, 0.11, 0)); banglil.handR.add(torch); torch.position.set(0, -0.06, 0.05); torch.rotation.x = Math.PI / 2;
const beam = markSkipNormal(new THREE.Mesh(new THREE.ConeGeometry(0.28, 1, 20, 1, true).translate(0, -0.5, 0).rotateZ(Math.PI), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }))); setD.add(beam); beam.visible = false;
const sack = mesh(new THREE.SphereGeometry(0.28, 14, 10), std({ color: '#c8a46a', roughness: 1 })); sack.scale.set(1, 1.2, 1); banglil.handR.add(sack); sack.position.set(0, -0.28, 0.08); sack.visible = false;
// signs / bubbles
const kokD = bubble(setD, 'KUKURUYUK!', [0.6, 2.25, 0.4], { w: 1.2 });
const kokWrap = bubble(setD, 'KUKURUYUK!', [0.9, 2.45, 0.6], { w: 1.2, bg: '#fde047' });
const lhoSign = bubble(setD, 'JAM 3 PAGI?!', [-1.2, 2.3, 0.9], { fg: '#1d4ed8', w: 0.95 });
const dingSign = bubble(setD, 'NGIIIING~', [-0.6, 2.25, 1.1], { fg: '#7c3aed', w: 0.9 });
// response chart (seg6): tengah malam vs jelang subuh
const resp = named(new THREE.Group(), 'respon'); resp.position.set(-1.75, 0, 0.2); resp.rotation.y = 0.35; setD.add(resp);
resp.add(mesh(new THREE.BoxGeometry(0.06, 1.2, 0.06), std({ color: '#5c3920' }), -0.55, 0.6, -0.02), mesh(new THREE.BoxGeometry(0.06, 1.2, 0.06), std({ color: '#5c3920' }), 0.55, 0.6, -0.02));
resp.add(mesh(new THREE.BoxGeometry(1.3, 1.1, 0.04), std({ color: '#f8fafc' }), 0, 1.65, 0), mesh(new THREE.BoxGeometry(1.24, 0.18, 0.02), std({ map: makeLabelTex('#0f172a', '#fde047', 'RESPON KOKOK') }), 0, 2.08, 0.03));
const barM = mesh(new THREE.BoxGeometry(0.36, 1, 0.05), std({ color: '#6366f1' }), -0.3, 1.2, 0.04), barS = mesh(new THREE.BoxGeometry(0.36, 1, 0.05), std({ color: '#f97316' }), 0.3, 1.2, 0.04); resp.add(barM, barS);
resp.add(mesh(new THREE.BoxGeometry(0.56, 0.14, 0.02), std({ map: makeLabelTex('#6366f1', '#fff', 'TENGAH MALAM') }), -0.3, 1.18, 0.05), mesh(new THREE.BoxGeometry(0.56, 0.14, 0.02), std({ map: makeLabelTex('#f97316', '#fff', 'JELANG SUBUH') }), 0.3, 1.18, 0.05));
castAll(resp); resp.visible = false; reg('respon', resp);
// dB meter (seg9)
const meter = buildGauge('DESIBEL', '#dc2626', '140 dB'); meter.root.position.set(-0.25, 0, 0.75); meter.root.scale.setScalar(1.25); setD.add(meter.root); meter.root.visible = false; reg('meter', meter.root);
recvAll(setD);
LIFE.push((t) => { if (!setD.visible) return; stars.forEach((s, i) => { s.scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(t * 2 + i))); }); bioHandP.rotation.z = -t * 3; });

function dSky(night) {
  skyMat.map = night ? SKY_NIGHT : SKY_DAWN; moon.visible = night; stars.forEach(s => s.visible = night); sun.visible = !night;
  hemi.intensity = night ? 0.6 : 1.0; hemi.color.set(night ? '#c7d2fe' : '#fff1d6'); postLight.intensity = night ? 4 : 0.5;
}
function placeRooster(r, i, { on = true, x = RX[i] } = {}) { r.root.visible = on; r.root.position.set(x, 0.5, 0.25); r.root.rotation.y = -0.5; }
function updateD(t) {
  const seg = [1, 2, 3, 6, 7, 8, 9, 11].reduce((a, s) => t >= S(s) ? s : a, 1), u = U(seg, t);
  [kokD, kokWrap, lhoSign, dingSign].forEach(b => b.visible = false);
  sarungW.visible = false; beam.visible = false; resp.visible = false; meter.root.visible = false; bioClock.visible = false; sack.visible = false; torch.visible = false;
  rankTags.forEach(m => m.visible = false); crown.visible = false;
  ROOS.forEach((r, i) => placeRooster(r, i));
  aShow(kuntodD, true); aShow(banglil, true);
  ROOS.forEach((r, i) => r.anim(t, 0, 0));
  let shake = 0;
  if (seg === 1) {                                               // Kuntod in the dark yard, Jalu crowing on the perch
    dSky(true); aShow(banglil, false);
    kuntodD.place(lerp(-2.2, -1.1, M.easeOut(clamp(u / 0.5))), 0, 0.9, 0.5); act(kuntodD, t, u < 0.5 ? 'skeptic' : 'shock', {}, { talk: u > 0.2 && u < 0.55 });
    kuntodD.armR.rotation.z = 2.0; kuntodD.headPivot.rotation.y = 0.3;
    const c = Math.max(crowAt(u, 0.0, 0.3), crowAt(u, 0.55, 0.95)); jalu.anim(t, c, c > 0.2 ? 1 : 0); aPop(kokD, u, 0.58, 0.95); aPop(lhoSign, u, 0.18, 0.55);
  } else if (seg === 2) {                                        // Banglil sneaks in and drops a sarung over the coop
    dSky(true); aShow(kuntodD, false);
    banglil.place(lerp(-2.5, -0.55, M.easeOut(clamp(u / 0.4))), 0, 1.15, 0.6); act(banglil, t, u < 0.5 ? 'skeptic' : 'big_grin', {}, { talk: u > 0.55 });
    banglil.armL.rotation.z = -2.5; banglil.armR.rotation.z = 2.5;
    const f = clamp((u - 0.45) / 0.25); sarungW.visible = f > 0; sarungW.position.y = (1 - M.easeIn(f)) * 2.2; sarungW.scale.set(1, Math.max(0.05, f), 1);
    if (f >= 1) { ROOS.forEach(r => r.root.visible = false); shake = u < 0.75 ? 0.3 : 0; }
  } else if (seg === 3) {                                        // TWIST: still crows under the sarung -> clock inside
    dSky(true); aShow(kuntodD, false);
    banglil.place(-0.55, 0, 1.15, 0.4); act(banglil, t, u < 0.5 ? 'shock' : 'angry', { sweat: true, vein: u > 0.5 });
    if (u < 0.5) {
      sarungW.visible = true; sarungW.position.y = 0; sarungW.scale.set(1 + Math.sin(t * 30) * 0.02, 1 + Math.abs(Math.sin(t * 22)) * 0.04, 1); ROOS.forEach(r => r.root.visible = false);
      aPop(kokWrap, u, 0.08, 0.5); shake = 0.25;
    } else {
      jalu.anim(t, 0.3 + 0.2 * Math.sin(t * 4), 0); bioClock.visible = true; bioClock.scale.setScalar(pop(t, S(3, 0.5)) * 1.1);
      bioClock.position.set(RX[0] + 0.05, 1.3, 0.75);
      banglil.armL.rotation.z = -1.2;
    }
  } else if (seg === 6) {                                        // midnight torch: small response; dawn response bigger (chart)
    dSky(true); aShow(kuntodD, false);
    banglil.place(-0.85, 0, 1.15, 0.5); act(banglil, t, 'big_grin', {}, { talk: u < 0.3 }); banglil.armR.rotation.x = -1.4; banglil.armR.rotation.z = 0.3; torch.visible = true;
    const hp = V(), tp = V(); banglil.handR.getWorldPosition(hp); jalu.head.getWorldPosition(tp);
    beam.visible = u < 0.55; if (beam.visible) aStick(beam, hp, tp);
    jalu.anim(t, crowAt(u, 0.15, 0.45) * 0.6, 0); aPop(kokD, u, 0.17, 0.45); kokD.scale.multiplyScalar(0.7);
    resp.visible = u > 0.45; if (resp.visible) { resp.scale.setScalar(pop(t, S(6, 0.45))); const g1 = M.easeOut(clamp((u - 0.55) / 0.15)) * 0.25 + 0.02, g2 = M.easeOut(clamp((u - 0.7) / 0.2)) * 0.8 + 0.02; barM.scale.y = g1; barM.position.y = 1.15 + g1 / 2 - 0.0; barS.scale.y = g2; barS.position.y = 1.15 + g2 / 2; }
  } else if (seg === 7) {                                        // dawn: rank order 1 -> 2 -> 3
    dSky(false); aShow(banglil, false);
    kuntodD.place(-1.25, 0, 1.1, 0.5); act(kuntodD, t, 'happy_arcs'); kuntodD.armR.rotation.z = 1.6;
    ROOS.forEach((r, i) => { const a = 0.05 + i * 0.28, c = crowAt(u, a, a + 0.26); r.anim(t, c, c > 0.2 ? 1 : 0); rankTags[i].visible = u > 0.02 + i * 0.1; if (rankTags[i].visible) rankTags[i].scale.setScalar(pop(t, S(7, 0.02 + i * 0.1))); });
    crown.visible = true; crown.position.set(RX[0] + 0.05, 1.18, 0.25);
    aPop(kokD, u, 0.06, 0.3); kokD.position.set(0.3, 2.25, 0.4);
  } else if (seg === 8) {                                        // Banglil kidnaps Jalu; next dawn ayam #2 crows first + takes the crown
    if (u < 0.45) {
      dSky(true); aShow(kuntodD, false);
      const f = clamp(u / 0.45); banglil.place(lerp(-0.3, -3.2, M.easeIn(clamp((f - 0.35) / 0.65))), 0, 1.0, f < 0.35 ? 0.8 : -1.3); act(banglil, t, 'big_grin', {}, { talk: true });
      banglil.armR.rotation.z = 0.5; sack.visible = true; jalu.root.visible = false; sack.scale.set(1 + Math.sin(t * 25) * 0.06, 1.2, 1);
      shake = f > 0.3 && f < 0.45 ? 0.2 : 0;
    } else {
      dSky(false); aShow(banglil, false); jalu.root.visible = false;
      kuntodD.place(-1.25, 0, 1.1, 0.5); act(kuntodD, t, 'shock');
      const c = crowAt(u, 0.5, 0.9); ayam2.anim(t, c, c > 0.2 ? 1 : 0); aPop(kokD, u, 0.52, 0.9); kokD.position.set(0.95, 2.25, 0.4);
      crown.visible = u > 0.62; crown.position.set(RX[1] + 0.04, lerp(2.2, 1.0, M.easeOut(clamp((u - 0.62) / 0.15))), 0.25);
      rankTags[1].visible = u > 0.7; if (rankTags[1].visible) rankTags[1].scale.setScalar(pop(t, S(8, 0.7)));
    }
  } else if (seg === 9) {                                        // 140 dB at the ear canal
    dSky(false); aShow(banglil, false);
    kuntodD.place(-0.75, 0, 0.95, 0.6); act(kuntodD, t, u < 0.3 ? 'skeptic' : 'shock', { sweat: u > 0.3 }); kuntodD.armL.rotation.z = -2.6; kuntodD.armR.rotation.z = 2.6;
    kuntodD.headPivot.rotation.z = u > 0.3 ? Math.sin(t * 40) * 0.08 : 0;
    const c = crowAt(u, 0.25, 0.85); jalu.anim(t, c, c > 0.2 ? 1 : 0); aPop(kokD, u, 0.27, 0.85); kokD.position.set(0.25, 2.3, 0.5); kokD.scale.multiplyScalar(1.25);
    meter.root.visible = true; meter.setValue(4 + 36 * M.easeOut(clamp((u - 0.25) / 0.3))); shake = c > 0.5 ? 0.35 : 0;
  } else if (seg === 11) {                                       // Banglil out-crows Jalu -> his own ears ring
    dSky(false); aShow(kuntodD, false);
    banglil.place(-0.35, 0, 0.95, 1.0); banglil.armL.rotation.z = -2.5; banglil.armR.rotation.z = 2.5;
    if (u < 0.5) { act(banglil, t, 'rage', { vein: true }, { talk: true }); jalu.anim(t, crowAt(u, 0.1, 0.45), 1); aPop(kokD, u, 0.08, 0.5); kokD.position.set(-0.4, 2.35, 1.0); shake = 0.3; }
    else { act(banglil, t, 'shock', { dread: true, sweat: true }); banglil.headPivot.rotation.z = Math.sin(t * 18) * 0.15; banglil.root.rotation.y = 1.0 + Math.sin(t * 6) * 0.4; banglil.armL.rotation.z = -2.9; banglil.armR.rotation.z = 2.9; aPop(dingSign, u, 0.52); jalu.anim(t, 0, 0); }
  }
  return shake;
}

// ============================================================ SET 3: LAB (Dr. Nina explains the experiments)
const setL = makeSet('LAB');
const lab = dressLab(setL, { board: [['JAM BIOLOGIS AYAM', '#fde047'], ['remang terus-menerus', '#f5faf5'], ['tetap berkokok ~23,7 jam', '#7dd3fc'], ['(Shimmura & Yoshimura, 2013)', '#c4b5fd']], labSign: ['LAB DESA', 'uji ayam jago'] });
const nina = makeChar(setL, 'nina', { rig: 'ilmuwan' }, [1.55, 0, 0.0], -0.4);
// dim chamber with a rooster
const chamber = named(new THREE.Group(), 'chamber'); chamber.position.set(-0.55, lab.benchTop, 0.55); setL.add(chamber);
chamber.add(markSkipNormal(mesh(new THREE.BoxGeometry(1.2, 0.95, 0.8), std({ color: '#c7d2fe', transparent: true, opacity: 0.25, depthWrite: false, roughness: 0.1 }), 0, 0.475, 0)));
chamber.add(mesh(new THREE.BoxGeometry(1.24, 0.05, 0.84), std({ color: '#334155' }), 0, 0.97, 0), mesh(new THREE.BoxGeometry(1.24, 0.04, 0.84), std({ color: '#334155' }), 0, 0.02, 0));
const dimLamp = mesh(new THREE.SphereGeometry(0.06, 10, 8), std({ color: '#a5b4fc', emissive: '#818cf8', emissiveIntensity: 1.3 }), 0, 0.9, 0); chamber.add(dimLamp);
const dimLight = new THREE.PointLight('#818cf8', 1.2, 2, 1.5); dimLight.position.set(0, 0.85, 0); chamber.add(dimLight);
const labRoo = buildRooster('labRoo', { s: 0.8 }); labRoo.root.position.set(-0.05, 0.04, 0); labRoo.root.rotation.y = -0.4; chamber.add(labRoo.root);
chamber.add(mesh(new THREE.BoxGeometry(0.86, 0.2, 0.03), std({ map: makeLabelTex('#1e1b4b', '#c7d2fe', 'REMANG TERUS') }), 0, 1.15, 0.38));
castAll(chamber); reg('chamber', chamber);
const kokL = bubble(setL, 'KUKURUYUK!', [-0.55, 2.55, 0.9], { w: 0.95 });
// timeline (seg5): crow marks every ~23.7 h + counter
const tline = named(new THREE.Group(), 'timeline'); tline.position.set(0, 2.15, -1.96); setL.add(tline);
tline.add(mesh(new THREE.BoxGeometry(2.4, 1.45, 0.03), std({ color: '#0f172a' })));
tline.add(mesh(new THREE.BoxGeometry(2.2, 0.03, 0.02), std({ color: '#e2e8f0' }), 0, -0.25, 0.03));
const marks = []; for (let i = 0; i < 4; i++) { const m = mesh(new THREE.ConeGeometry(0.07, 0.18, 3), std({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.6 }), -0.9 + i * 0.6, -0.1, 0.04); m.rotation.z = Math.PI; tline.add(m); marks.push(m); }
const gaps = []; for (let i = 0; i < 3; i++) { const g = mesh(new THREE.BoxGeometry(0.5, 0.13, 0.02), std({ map: makeLabelTex('#0f172a', '#7dd3fc', '23,7 j') }), -0.6 + i * 0.6, -0.42, 0.04); tline.add(g); gaps.push(g); }
const counter = mesh(new THREE.BoxGeometry(1.5, 0.36, 0.02), std({ map: makeLabelTex('#fde047', '#111', '± 23,7 JAM') }), 0, 0.38, 0.04); tline.add(counter);
tline.visible = false; reg('timeline', tline);
// big rooster-head model (seg10): ear canal closes when the beak opens
const model = named(new THREE.Group(), 'model'); model.position.set(-0.45, lab.benchTop, 0.6); setL.add(model);
model.add(mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.16, 20), std({ color: '#475569' }), 0, 0.08, 0));
const bigRoo = buildRooster('bigRoo', { s: 2.2 }); bigRoo.root.position.set(-0.3, -0.95, 0); bigRoo.inner.children.forEach(c => { if (c !== bigRoo.neckP) c.visible = false; }); model.add(bigRoo.root);
const earRing = mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 28), std({ color: '#22d3ee', emissive: '#06b6d4', emissiveIntensity: 0.8 })); model.add(earRing); markSkipNormal(earRing);
const earLbl = mesh(new THREE.BoxGeometry(1.0, 0.2, 0.02), std({ map: makeLabelTex('#0e7490', '#fff', 'TELINGA') })); model.add(earLbl);
castAll(model); model.visible = false; reg('model', model);
const tutupSign = bubble(setL, 'TERTUTUP!', [-0.3, 2.75, 0.7], { fg: '#0e7490', w: 0.9 });
recvAll(setL);

function updateL(t) {
  const seg = t < S(5) ? 4 : t < S(10) ? 5 : 10, u = U(seg, t);
  chamber.visible = seg !== 10; model.visible = seg === 10; tline.visible = seg === 5; kokL.visible = false; tutupSign.visible = false;
  labRoo.anim(t, 0, 0);
  if (seg === 4) {
    act(nina, t, u < 0.5 ? 'happy_arcs' : 'big_grin', {}, { talk: true }); nina.armL.rotation.z = -1.5 + Math.sin(t * 5) * 0.15; nina.armR.rotation.x = -0.5;
    dimLight.intensity = 1.2 + Math.sin(t * 2) * 0.2; const c = crowAt(u, 0.55, 0.9); labRoo.anim(t, c, c > 0.2 ? 1 : 0); aPop(kokL, u, 0.57, 0.9);
  } else if (seg === 5) {
    act(nina, t, 'big_grin', {}, { talk: u < 0.8 }); nina.armL.rotation.z = -2.4; nina.headPivot.rotation.y = -0.3;
    marks.forEach((m, i) => { m.visible = u > 0.08 + i * 0.14; if (m.visible) m.scale.setScalar(pop(t, S(5, 0.08 + i * 0.14))); });
    gaps.forEach((g, i) => { g.visible = u > 0.15 + i * 0.14; });
    counter.visible = u > 0.6; if (counter.visible) counter.scale.setScalar(pop(t, S(5, 0.6)));
    const c = crowAt(frac(u * 4), 0.1, 0.5); labRoo.anim(t, c, 0);
  } else {
    act(nina, t, u < 0.5 ? 'happy_arcs' : 'big_grin', {}, { talk: true }); nina.armL.rotation.z = -1.6; nina.armL.rotation.x = -0.4;
    const open = u < 0.3 ? 0 : crowAt(u, 0.3, 0.95) > 0.15 ? 1 : 0, c = u < 0.3 ? 0 : Math.min(1, crowAt(u, 0.3, 0.95) * 1.6);
    bigRoo.anim(t, c * 0.5, 0, 0); bigRoo.beakLoP.rotation.z = -c * 0.9;
    const ep = V(); bigRoo.ears[1].getWorldPosition(ep); model.worldToLocal(ep); earRing.position.copy(ep).add(V(0, 0, 0.03));
    earRing.scale.setScalar(1 + 0.1 * Math.sin(t * 6)); bigRoo.ears.forEach(e => e.scale.setScalar(1.6 * (1 - 0.95 * c)));
    earLbl.position.set(ep.x + 0.05, ep.y + 0.32, ep.z + 0.05);
    aPop(tutupSign, u, 0.45, 0.95); if (open) aPop(kokL, u, 0.4, 0.9); kokL.position.set(0.25, 2.25, 0.95);
  }
}

// ============================================================ EPISODE
const EP = {
  title: 'EP AYAM · KENAPA AYAM BERKOKOK SUBUH?',
  hud: false,
  sets: { KAMAR: { badge: 'KAMAR KUNTOD', update: updateK }, KANDANG: { badge: 'DESA SUKAMUNDUR', update: updateD }, LAB: { badge: 'LAB DESA', update: updateL } },
  shots: [
    { set: 'KAMAR', at: [0, 0], keys: [[0, 0, AUTO(['kuntodK', 'dipan'], { from: [0.3, 0.3, 1], mode: 'wide' })], [0, 0.3, AUTO(['kuntodK', 'jaluK'], { from: [0.15, 0.25, 1], mode: 'wide' })]] },
    { set: 'KAMAR', at: [0, 0.3], keys: [[0, 0.3, AUTO(['jaluK'], { from: [0.5, 0.1, 1], pad: 1.6 })], [0, 0.6, AUTO(['jaluK'], { from: [0.3, 0.05, 1], pad: 1.3 })]] },
    { set: 'KAMAR', at: [0, 0.6], keys: [[0, 0.6, AUTO(['kuntodK', 'dipan'], { from: [-0.2, 0.35, 1], mode: 'wide' })], [1, 0, AUTO(['kuntodK', 'dipan'], { from: [0.0, 0.3, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [1, 0], keys: [[1, 0, AUTO(['kuntodD', 'coop'], { from: [-0.3, 0.25, 1], mode: 'wide' })], [1, 0.5, AUTO(['kuntodD', 'coop'], { from: [-0.1, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [1, 0.5], keys: [[1, 0.5, AUTO(['jalu'], { from: [0.4, 0.1, 1], pad: 1.7 })], [2, 0, AUTO(['jalu'], { from: [0.2, 0.05, 1], pad: 1.4 })]] },
    { set: 'KANDANG', at: [2, 0], keys: [[2, 0, AUTO(['banglil', 'jalu'], { from: [-0.4, 0.2, 1], mode: 'wide' })], [2, 0.45, AUTO(['banglil', 'jalu'], { from: [-0.2, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [2, 0.45], keys: [[2, 0.45, AUTO(['coop', 'banglil'], { from: [0.35, 0.35, 1], mode: 'wide' })], [3, 0, AUTO(['sarung', 'banglil'], { from: [0.2, 0.3, 1], mode: 'wide' })]] },
    { set: 'KANDANG', at: [3, 0], keys: [[3, 0, AUTO(['sarung', 'banglil'], { from: [-0.3, 0.2, 1], mode: 'wide' })], [3, 0.5, AUTO(['sarung', 'banglil'], { from: [-0.1, 0.15, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [3, 0.5], keys: [[3, 0.5, AUTO(['jalu'], { from: [0.3, 0.15, 1], pad: 1.8 })], [4, 0, AUTO(['jalu'], { from: [0.1, 0.1, 1], pad: 1.5 })]] },
    { set: 'LAB', at: [4, 0], keys: [[4, 0, AUTO(['nina', 'chamber'], { from: [0.2, 0.3, 1], mode: 'wide' })], [4, 0.5, AUTO(['nina', 'chamber'], { from: [0.05, 0.25, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'LAB', at: [4, 0.5], keys: [[4, 0.5, AUTO(['chamber'], { from: [-0.3, 0.2, 1], pad: 1.25 })], [5, 0, AUTO(['chamber'], { from: [-0.1, 0.15, 1], pad: 1.1 })]] },
    { set: 'LAB', at: [5, 0], keys: [[5, 0, AUTO(['timeline'], { from: [0.2, 0.0, 1], pad: 1.1 })], [5, 0.55, AUTO(['timeline'], { from: [0.0, 0.0, 1], pad: 1.0 })]] },
    { set: 'LAB', at: [5, 0.55], keys: [[5, 0.55, AUTO(['nina', 'timeline'], { from: [0.35, 0.15, 1], mode: 'wide' })], [6, 0, AUTO(['nina', 'timeline'], { from: [0.15, 0.1, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [6, 0], keys: [[6, 0, AUTO(['banglil', 'jalu'], { from: [0.45, 0.25, 1], mode: 'wide' })], [6, 0.45, AUTO(['banglil', 'jalu'], { from: [0.25, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [6, 0.45], keys: [[6, 0.45, AUTO(['respon'], { from: [-0.2, 0.1, 1], pad: 1.25 })], [7, 0, AUTO(['respon'], { from: [0.0, 0.05, 1], pad: 1.1 })]] },
    { set: 'KANDANG', at: [7, 0], keys: [[7, 0, AUTO(['jalu', 'ayam2', 'ayam3'], { from: [0.0, 0.25, 1], mode: 'wide' })], [7, 0.5, AUTO(['jalu', 'ayam2', 'ayam3'], { from: [0.2, 0.2, 1], mode: 'wide', pad: 0.9 })]] },
    { set: 'KANDANG', at: [7, 0.5], keys: [[7, 0.5, AUTO(['ayam3', 'kuntodD'], { from: [-0.35, 0.2, 1], mode: 'wide' })], [8, 0, AUTO(['ayam2', 'kuntodD'], { from: [-0.2, 0.2, 1], mode: 'wide' })]] },
    { set: 'KANDANG', at: [8, 0], keys: [[8, 0, AUTO(['banglil'], { from: [0.3, 0.25, 1], mode: 'wide' })], [8, 0.45, AUTO(['banglil'], { from: [0.1, 0.25, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [8, 0.45], keys: [[8, 0.45, AUTO(['ayam2'], { from: [0.35, 0.15, 1], pad: 1.8 })], [9, 0, AUTO(['ayam2', 'ayam3'], { from: [0.15, 0.15, 1], pad: 1.3 })]] },
    { set: 'KANDANG', at: [9, 0], keys: [[9, 0, AUTO(['kuntodD', 'jalu', 'meter'], { from: [-0.25, 0.2, 1], mode: 'wide' })], [9, 0.45, AUTO(['kuntodD', 'jalu', 'meter'], { from: [-0.05, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [9, 0.45], keys: [[9, 0.45, AUTO(['meter'], { from: [0.4, 0.1, 1], pad: 1.3 })], [10, 0, AUTO(['meter', 'kuntodD'], { from: [0.2, 0.1, 1], mode: 'medium' })]] },
    { set: 'LAB', at: [10, 0], keys: [[10, 0, AUTO(['nina', 'model'], { from: [0.3, 0.25, 1], mode: 'wide' })], [10, 0.4, AUTO(['nina', 'model'], { from: [0.15, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'LAB', at: [10, 0.4], keys: [[10, 0.4, AUTO(['model'], { from: [-0.1, 0.1, 1], pad: 1.3 })], [11, 0, AUTO(['model'], { from: [0.05, 0.05, 1], pad: 1.15 })]] },
    { set: 'KANDANG', at: [11, 0], keys: [[11, 0, AUTO(['banglil', 'jalu'], { from: [0.3, 0.2, 1], mode: 'wide' })], [11, 0.5, AUTO(['banglil', 'jalu'], { from: [0.15, 0.15, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KANDANG', at: [11, 0.5], keys: [[11, 0.5, AUTO(['banglil'], { from: [-0.3, 0.1, 1], mode: 'medium' })], [12, 0, AUTO(['banglil'], { from: [-0.1, 0.05, 1], mode: 'close' })]] },
    { set: 'KAMAR', at: [12, 0], keys: [[12, 0, AUTO(['kuntodK', 'jaluK'], { from: [0.3, 0.2, 1], mode: 'wide' })], [12, 0.45, AUTO(['kuntodK', 'jaluK'], { from: [0.15, 0.15, 1], mode: 'wide', pad: 0.95 })]] },
    { set: 'KAMAR', at: [12, 0.45], keys: [[12, 0.45, AUTO(['jaluK', 'kuntodK'], { from: [-0.3, 0.1, 1], mode: 'medium' })], [13, 0, AUTO(['jaluK', 'kuntodK'], { from: [-0.15, 0.1, 1], mode: 'medium' })]] },
    { set: 'KAMAR', at: [13, 0], keys: [[13, 0, AUTO(['darto', 'kuntodK'], { from: [0.2, 0.25, 1], mode: 'wide' })], [13, 0.8, AUTO(['darto', 'kuntodK'], { from: [0.05, 0.2, 1], mode: 'wide', pad: 0.95 })]] },
  ],
  cues: {
    boing: [S(0, 0.38)], thump: [S(0, 0.62), S(2, 0.7)], meow: [S(0, 0.7)],
    zap: [S(3, 0.5), S(6, 0.05)], pop: [S(3, 0.08), S(5, 0.08), S(5, 0.22), S(5, 0.36), S(5, 0.5), S(7, 0.02), S(7, 0.12), S(7, 0.22), S(8, 0.7)],
    whoosh: [S(2, 0.45), S(8, 0.3)], ding: [S(5, 0.6), S(8, 0.62)], meter: [[S(9, 0.25), S(9, 0.6)]], tick: [S(4, 0.1)],
    yank: [S(8, 0.15)], stamp: [S(13, 0.2)], door: [S(13, 0.02)], squelch: [S(10, 0.45)], hum: [[S(11, 0.5), S(12, 0)]],
    click: [S(6, 0.02)], bubble: [[S(4, 0.0), S(4, 0.5)]],
  },
};
