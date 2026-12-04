// ============================================================
// SUPPORTING CAST — 20 topic characters in the Kuntod/Banglil look (pillow-extruded unique head
// silhouettes + 2D pop-on face stickers + Sobel ink). Kuntod (rig 'jhead') stays the MAIN character,
// Banglil (rig 'banglil') the recurring VILLAIN; these appear only when a topic calls for them.
//   makeChar(set, 'pakpol', { rig: 'polisi' }, pos)      // any key of CAST_SPECS
//   castList() -> [{ rig, nama, topik }]
// Same API as the other rigs: root, headPivot, body, armL/R, handL/R, setExpr(mood, fx), setChubby, headTop.
// Every character has its own head shape, face (eyes/brows/teeth/moustache) and outfit + props.
// ============================================================
const MSM = (c, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, extra));
const C_EX = { depth: 0.12, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.065, bevelOffset: -0.065, bevelSegments: 7, curveSegments: 40 };
const C_FRONT = 0.06 + 0.14;                                  // z of the flat face of every pillow head
function cShape(right) {                                      // right half (bottom centre -> top centre) mirrored
  const pts = right.concat(right.slice(1, -1).reverse().map(([x, y]) => [-x, y])).map(([x, y]) => new THREE.Vector2(x, y));
  const s = new THREE.Shape(); s.moveTo(pts[0].x, pts[0].y); s.splineThru(pts.slice(1).concat([pts[0]])); return s;
}
function cExtrude(shape, extra = 0) {
  const g = new THREE.ExtrudeGeometry(shape, Object.assign({}, C_EX, { bevelThickness: C_EX.bevelThickness + extra }));
  g.translate(0, 0, -0.06); g.computeVertexNormals(); return g;
}
// hair cap that follows the head outline above `hy`, ending in a hairline (dip at the sides, peak in the middle)
function cHairCap(right, H, { hy, peak = 0, dip = 0.03, grow = 1.035, part = 0 }) {
  const all = cShape(right).getSpacedPoints(240), run = [];
  let started = false;
  for (const p of all) { if (p.y >= hy) { run.push(p); started = true; } else if (started) break; }
  const c = new THREE.Vector2(0, H * 0.55); run.forEach(p => p.sub(c).multiplyScalar(grow).add(c));
  const L = run[run.length - 1], R = run[0], s = new THREE.Shape();
  s.moveTo(R.x, R.y); run.slice(1).forEach(p => s.lineTo(p.x, p.y));
  s.quadraticCurveTo(L.x * 0.55, hy + dip, part, hy - peak); s.quadraticCurveTo(R.x * 0.55, hy + dip, R.x, R.y);
  return cExtrude(s, 0.022);
}

// ---------- face stickers ----------
function cEyesTex(mood, st) {
  return jCanvas('ce:' + mood + JSON.stringify(st), 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = J_INK;
    const gap = st.gap || 106, rx = st.rx || 80, ry = st.ry || 110, E = [[256 - gap, 290], [256 + gap, 290]], sh = st.shape || 'oval', skin = st.skin;
    const bw = st.brow || 13, bc = st.browColor || J_INK, by = st.browY || 130;
    const brow = (x, y, tilt, len = rx * 0.6) => { g.strokeStyle = bc; g.lineWidth = bw; g.beginPath(); g.moveTo(x - len, y + tilt); g.quadraticCurveTo(x, y - 14, x + len, y - tilt); g.stroke(); g.strokeStyle = J_INK; };
    const brows = (dy) => {
      if (st.noBrow) return;
      if (st.uni) { g.strokeStyle = bc; g.lineWidth = bw * 1.25; g.beginPath(); g.moveTo(E[0][0] - rx * 0.7, by + dy + 8); g.quadraticCurveTo(256, by + dy - 30, E[1][0] + rx * 0.7, by + dy + 8); g.stroke(); g.strokeStyle = J_INK; }
      else { brow(E[0][0], by + dy, 0); brow(E[1][0], by + dy, 0); }
    };
    const extras = () => {
      if (st.blush) { g.fillStyle = 'rgba(244,114,142,.45)'; for (const [x] of E) { g.beginPath(); g.ellipse(x + (x < 256 ? -20 : 20), 290 + ry * 0.95, rx * 0.55, rx * 0.25, 0, 0, 7); g.fill(); } }
      if (st.wrinkle) { g.lineWidth = 6; g.strokeStyle = 'rgba(70,40,30,.6)'; for (const [x, y] of E) { const s = x < 256 ? -1 : 1; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + s * (rx + 10), y + k * 16); g.lineTo(x + s * (rx + 36), y + k * 26); g.stroke(); } } g.strokeStyle = J_INK; }
      if (st.freckles) { g.fillStyle = 'rgba(120,60,30,.55)'; for (const [x] of E) for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + (k - 2) * 16, 290 + ry + 26 + (k % 2) * 10, 4.5, 0, 7); g.fill(); } }
    };
    if (mood === 'blink' || mood === 'happy_arcs') {
      g.lineWidth = 14;
      for (const [x, y] of E) { g.beginPath(); if (mood === 'blink') g.arc(x, y - rx * 0.35, rx * 0.85, Math.PI * 0.2, Math.PI * 0.8); else g.arc(x, y + rx * 0.45, rx * 0.85, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      brows(mood === 'blink' ? 0 : -12); extras(); return;
    }
    const big = mood === 'shock' ? 1.15 : 1;
    for (const [i, [x, y]] of E.entries()) {
      const ex = rx * big, ey = (sh === 'round' ? rx : ry) * big;
      if (sh === 'dot') {
        g.fillStyle = J_INK; g.beginPath(); g.ellipse(x, y, rx * 0.4 * big, rx * 0.5 * big, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rx * 0.12, y - rx * 0.2, rx * 0.11, 0, 7); g.fill();
        if (mood === 'angry' || mood === 'rage') { g.fillStyle = skin; g.beginPath(); g.moveTo(x - rx, y - rx * 0.1 + (i ? 20 : -20)); g.lineTo(x + rx, y - rx * 0.1 + (i ? -20 : 20)); g.lineTo(x + rx, y - rx); g.lineTo(x - rx, y - rx); g.fill(); }
        continue;
      }
      if (sh === 'alien') {
        g.save(); g.translate(x, y); g.rotate(i ? -0.45 : 0.45); g.fillStyle = '#0c0a10'; g.strokeStyle = J_INK; g.lineWidth = 8;
        g.beginPath(); g.ellipse(0, 0, ex, ry * 0.62 * big, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-ex * 0.3, -ry * 0.2, ex * 0.22, ry * 0.12, 0, 0, 7); g.fill();
        if (mood === 'angry' || mood === 'rage') { g.fillStyle = skin; g.fillRect(-ex - 10, -ry * 0.75, ex * 2 + 20, ry * 0.45); }
        g.restore(); continue;
      }
      g.fillStyle = '#fff'; g.lineWidth = 12; g.beginPath(); g.ellipse(x, y, ex, ey, 0, 0, 7); g.fill(); g.stroke();
      const pr = (mood === 'shock' || mood === 'rage') ? rx * 0.2 : rx * (st.pupil || 0.42), px = x + (i ? -1 : 1) * rx * 0.1, py = y + (mood === 'shock' ? 0 : ey * 0.08);
      g.fillStyle = st.iris || J_INK; g.beginPath(); g.ellipse(px, py, pr, pr * 1.15, 0, 0, 7); g.fill();
      if (st.iris) { g.fillStyle = J_INK; g.beginPath(); g.arc(px, py, pr * 0.5, 0, 7); g.fill(); }
      if (pr > rx * 0.25) { g.fillStyle = '#fff'; g.beginPath(); g.arc(px + pr * 0.3, py - pr * 0.35, pr * 0.24, 0, 7); g.fill(); }
      const lid = (y0, slope) => { g.save(); g.beginPath(); g.ellipse(x, y, ex + 6, ey + 6, 0, 0, 7); g.clip(); g.fillStyle = skin; g.beginPath(); g.moveTo(x - ex - 20, y0 - slope); g.lineTo(x + ex + 20, y0 + slope); g.lineTo(x + ex + 20, y - ey - 30); g.lineTo(x - ex - 20, y - ey - 30); g.fill(); g.lineWidth = 12; g.strokeStyle = J_INK; g.beginPath(); g.moveTo(x - ex - 20, y0 - slope); g.lineTo(x + ex + 20, y0 + slope); g.stroke(); g.restore(); };
      if (mood === 'angry' || mood === 'rage') lid(y - ey * 0.4, i ? -ex * 0.3 : ex * 0.3);
      else if (sh === 'sleepy' && mood !== 'shock') lid(y - ey * 0.08, 0);
      else if (mood === 'skeptic' && i === 0) lid(y - ey * 0.1, 0);
      if (st.lash) { g.lineWidth = 9; g.strokeStyle = J_INK; for (const k of [-0.55, -0.1, 0.35]) { const a = -Math.PI / 2 + (i ? k + 0.3 : -k - 0.3); const sx = x + Math.cos(a) * ex, sy = y + Math.sin(a) * ey; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * 28, sy + Math.sin(a) * 28); g.stroke(); } }
      if (st.bags) { g.lineWidth = 8; g.strokeStyle = 'rgba(70,40,80,.6)'; g.beginPath(); g.arc(x, y + ey * 0.6, ex * 0.8, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); g.strokeStyle = J_INK; }
    }
    if (!st.noBrow) {
      if (mood === 'angry' || mood === 'rage') { brow(E[0][0], by + 34, -30); brow(E[1][0], by + 34, 30); }
      else if (mood === 'skeptic') { brow(E[0][0], by + 18, -6); brow(E[1][0], by - 40, 14); }
      else if (mood === 'shock' || mood === 'big_grin') brows(-46);
      else brows(0);
    }
    extras();
  });
}
function cMouthTex(mood, st) {
  return jCanvas('cm:' + mood + JSON.stringify(st), 512, 342, (g) => {
    g.clearRect(0, 0, 512, 342); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = st.lip || J_INK, rest = st.rest || 'smile', tt = st.teeth || 'none';
    g.strokeStyle = ink;
    const rect = (x, y, w, h, fill = '#fff') => { g.fillStyle = fill; g.strokeStyle = J_INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h - 12); g.quadraticCurveTo(x, y + h, x + 12, y + h); g.lineTo(x + w - 12, y + h); g.quadraticCurveTo(x + w, y + h, x + w, y + h - 12); g.lineTo(x + w, y); g.fill(); g.stroke(); };
    const row = (cx, y, w, h, missing = false, braces = false) => {
      g.fillStyle = '#fff'; g.strokeStyle = J_INK; g.lineWidth = 7; g.beginPath(); g.rect(cx - w / 2, y, w, h); g.fill(); g.stroke();
      for (let k = 1; k < 6; k++) { const x = cx - w / 2 + k * w / 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke(); }
      if (missing) { g.fillStyle = '#3b0a0a'; g.fillRect(cx - w / 2 + w / 6 + 4, y + 4, w / 6 - 8, h - 6); }
      if (braces) { g.strokeStyle = '#9aa3ad'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - w / 2, y + h * 0.5); g.lineTo(cx + w / 2, y + h * 0.5); g.stroke(); g.fillStyle = '#c7ced6'; for (let k = 0; k < 6; k++) g.fillRect(cx - w / 2 + k * w / 6 + w / 12 - 7, y + h * 0.5 - 7, 14, 14); }
      if (st.shine) { g.fillStyle = '#fff'; g.beginPath(); const sx = cx + w / 2 + 18, sy = y - 6; g.moveTo(sx, sy - 22); g.lineTo(sx + 6, sy - 6); g.lineTo(sx + 22, sy); g.lineTo(sx + 6, sy + 6); g.lineTo(sx, sy + 22); g.lineTo(sx - 6, sy + 6); g.lineTo(sx - 22, sy); g.lineTo(sx - 6, sy - 6); g.fill(); }
    };
    const teeth = (cx, y, open) => {            // y = line the teeth hang from
      if (tt === 'one') rect(cx - 27, y, 54, open ? 56 : 70);
      else if (tt === 'two') { rect(cx - 46, y, 44, open ? 54 : 66); rect(cx + 2, y, 44, open ? 54 : 66); }
      else if (tt === 'gap') { rect(cx - 56, y, 40, open ? 48 : 58); rect(cx + 16, y, 40, open ? 48 : 58); }
      else if (tt === 'gold') { rect(cx - 50, y, 44, open ? 46 : 56); rect(cx + 6, y, 44, open ? 46 : 56, '#f5c542'); }
      else if (tt === 'fangs') { g.fillStyle = '#fff'; g.strokeStyle = J_INK; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 90, y); g.lineTo(cx + s * 66, y); g.lineTo(cx + s * 80, y + 48); g.closePath(); g.fill(); g.stroke(); } }
      else if (tt === 'row' || tt === 'missing' || tt === 'braces') row(cx, y, 180, 46, tt === 'missing', tt === 'braces');
    };
    const open = (pts) => { g.fillStyle = '#7a1616'; g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(...pts[i], ...pts[i + 1]); g.closePath(); g.fill(); g.stroke(); };
    const stache = (y) => {
      if (!st.stache) return; const c = st.stacheColor || '#1a1410'; g.fillStyle = c; g.strokeStyle = J_INK; g.lineWidth = 6;
      if (st.stache === 'walrus') { g.beginPath(); g.moveTo(256, y - 34); g.bezierCurveTo(330, y - 56, 420, y - 20, 410, y + 34); g.quadraticCurveTo(330, y + 6, 256, y + 10); g.quadraticCurveTo(182, y + 6, 102, y + 34); g.bezierCurveTo(92, y - 20, 182, y - 56, 256, y - 34); g.fill(); g.stroke(); }
      else if (st.stache === 'curl') { g.lineWidth = 22; g.strokeStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, y - 10); g.quadraticCurveTo(256 + s * 90, y - 40, 256 + s * 140, y - 10); g.arc(256 + s * 126, y - 30, 22, Math.PI / 2 - s * Math.PI / 2, s > 0 ? Math.PI * 1.6 : -Math.PI * 0.6, s < 0); g.stroke(); } }
      else { g.lineWidth = 12; g.strokeStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 10, y - 18); g.quadraticCurveTo(256 + s * 70, y - 30, 256 + s * 120, y - 4); g.stroke(); } }
    };
    if (st.stubble) { g.fillStyle = 'rgba(40,30,25,.45)'; for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = 60 + (i * 37 % 120); g.beginPath(); g.arc(256 + Math.cos(a) * r * 1.4, 220 + Math.abs(Math.sin(a)) * r * 0.7, 3.4, 0, 7); g.fill(); } }
    if (mood === 'big_grin' || mood === 'rage') { open([[90, 150], [256, 130], [422, 150], [400, 320], [256, 320], [112, 320], [90, 150]]); teeth(256, 150, true); stache(132); return; }
    if (mood === 'talk') { open([[140, 170], [256, 150], [372, 170], [350, 270], [256, 270], [162, 270], [140, 170]]); teeth(256, 166, true); stache(150); return; }
    if (mood === 'shock') { g.fillStyle = '#7a1616'; g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.ellipse(256, 200, 62, 88, 0, 0, 7); g.fill(); g.stroke(); stache(110); return; }
    g.lineWidth = st.lip ? 20 : 16; g.strokeStyle = ink; g.beginPath();
    let ly = 200;
    if (mood === 'angry') { g.moveTo(120, 225); g.quadraticCurveTo(256, 150, 392, 225); ly = 190; }
    else if (mood === 'skeptic') { g.moveTo(130, 215); g.lineTo(390, 175); ly = 195; }
    else if (mood === 'happy_arcs' || (mood === 'rest' && rest === 'smile')) {
      if (tt === 'row' || tt === 'missing' || tt === 'braces') { g.stroke(); open([[110, 160], [256, 150], [402, 160], [370, 280], [256, 285], [142, 280], [110, 160]]); teeth(256, 162, true); stache(140); return; }
      g.moveTo(110, 170); g.quadraticCurveTo(256, 270, 402, 170); ly = 214;
    }
    else if (rest === 'frown') { g.moveTo(140, 235); g.quadraticCurveTo(256, 170, 372, 235); ly = 196; }
    else if (rest === 'smirk') { g.moveTo(120, 215); g.quadraticCurveTo(250, 240, 410, 150); ly = 215; }
    else { g.moveTo(130, 205); g.quadraticCurveTo(256, 222, 382, 200); ly = 212; }
    g.stroke(); teeth(256, ly - 4, false); stache(ly - 46);
  });
}

// ---------- generic builder ----------
function buildCastChar(spec) {
  const o = Object.assign({
    skin: '#e0a878', legH: 0.22, legR: 0.045, bodyR: 0.14, bodyH: 0.32, pantsH: 0.14, armLen: 0.3, armR: 0.034, handR: 0.058,
    sleeve: 'short', shirt: '#4a90d9', pants: '#334155', shoes: '#1f2937', eyeW: 0.32, eyeY: 0.5, mouthW: 0.28, mouthY: 0.2, heightScale: 1,
  }, spec);
  const root = new THREE.Group();
  const baseSkin = new THREE.Color(o.headColor || o.skin), rageSkin = new THREE.Color('#e34f3d');
  const skinMat = MSM(o.skin, { roughness: 0.66 });
  const shirtTex = o.shirtDraw ? jCanvas('shirt:' + o.rig, 512, 256, (g, w, h) => { g.fillStyle = o.shirt; g.fillRect(0, 0, w, h); o.shirtDraw(g, w, h); }) : null;
  if (shirtTex) { shirtTex.wrapS = THREE.RepeatWrapping; shirtTex.offset.x = 0.5; shirtTex.needsUpdate = true; }   // front of the cylinder = canvas centre
  const shirtMat = shirtTex ? MSM('#ffffff', { map: shirtTex, roughness: 0.8 }) : MSM(o.shirt, { roughness: 0.8 });
  const sleeveMat = MSM(o.sleeveColor || o.shirt, { roughness: 0.8 }), pantsMat = MSM(o.pants, { roughness: 0.8 }), shoeMat = MSM(o.shoes, { roughness: 0.5 });
  const y1 = o.legH + o.pantsH, bodyY = y1 + o.bodyH / 2, headY = y1 + o.bodyH + 0.055;
  let body;
  if (o.shroud) {                                                          // pocong: one wrapped body, no visible legs/arms
    body = withPos(new THREE.Mesh(new THREE.CylinderGeometry(o.bodyR * 0.85, o.bodyR * 1.15, headY - 0.02, 24), shirtMat), 0, (headY - 0.02) / 2, 0); root.add(body);
  } else {
    const legMat = o.legs === 'skin' ? skinMat : MSM(o.legColor || o.pants, { roughness: 0.8 });
    const legGeo = new THREE.CylinderGeometry(o.legR, o.legR * 0.9, o.legH, 12), shoeGeo = new THREE.SphereGeometry(0.068, 14, 10); shoeGeo.scale(1, 0.55, 1.45);
    for (const sx of [-1, 1]) { root.add(withPos(new THREE.Mesh(legGeo, legMat), sx * o.bodyR * 0.5, o.legH / 2 + 0.03, 0), withPos(new THREE.Mesh(shoeGeo, shoeMat), sx * o.bodyR * 0.55, 0.036, 0.035)); }
    if (o.skirt) root.add(withPos(new THREE.Mesh(new THREE.CylinderGeometry(o.bodyR + 0.005, o.bodyR + o.skirt, o.pantsH + 0.1, 28), pantsMat), 0, y1 - (o.pantsH + 0.1) / 2, 0));
    else root.add(withPos(new THREE.Mesh(new THREE.CylinderGeometry(o.bodyR + 0.01, o.bodyR + 0.015, o.pantsH, 24), pantsMat), 0, o.legH + o.pantsH / 2, 0));
    body = withPos(new THREE.Mesh(new THREE.CylinderGeometry(o.bodyR * 0.92, o.bodyR, o.bodyH, 28), shirtMat), 0, bodyY, 0); root.add(body);
  }
  root.add(withPos(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 14), o.shroud ? shirtMat : skinMat), 0, headY - 0.03, 0));
  const chubbyBelly = withPos(new THREE.Mesh(new THREE.SphereGeometry(o.bodyR * 1.3, 18, 14), body.material), 0, bodyY - 0.04, 0.04); chubbyBelly.scale.setScalar(0.001); root.add(chubbyBelly);
  // arms (pivot at the shoulder)
  const handMat = o.gloves ? MSM(o.gloves, { roughness: 0.6 }) : skinMat;
  const mkArm = (sx) => {
    const a = new THREE.Group(); a.position.set(sx * (o.bodyR + 0.025), y1 + o.bodyH - 0.035, 0); root.add(a);
    if (o.sleeve === 'long') a.add(withPos(new THREE.Mesh(new THREE.CylinderGeometry(o.armR + 0.008, o.armR + 0.004, o.armLen, 12), sleeveMat), 0, -o.armLen / 2, 0));
    else {
      a.add(withPos(new THREE.Mesh(new THREE.CylinderGeometry(o.armR, o.armR, o.armLen, 12), skinMat), 0, -o.armLen / 2, 0));
      if (o.sleeve === 'short') a.add(withPos(new THREE.Mesh(new THREE.CylinderGeometry(o.armR + 0.022, o.armR + 0.016, 0.11, 12), sleeveMat), 0, -0.045, 0));
    }
    const hand = withPos(new THREE.Mesh(new THREE.SphereGeometry(o.handR, 12, 10), handMat), 0, -o.armLen - 0.01, 0); a.add(hand);
    if (o.shroud) a.visible = false;
    return [a, hand];
  };
  const [armL, handL] = mkArm(-1), [armR, handR] = mkArm(1);
  // head
  const H = o.head[o.head.length - 1][1], W = Math.max(...o.head.map(p => p[0]));
  const headPivot = new THREE.Group(); headPivot.position.set(0, headY, 0); root.add(headPivot);
  const headMat = MSM(baseSkin.clone(), { roughness: 0.62, metalness: 0.02, map: o.headTex || null });
  const head = new THREE.Mesh(cExtrude(cShape(o.head)), headMat); headPivot.add(head);          // children[0] = head (rage tint)
  if (o.ears) for (const sx of [-1, 1]) { const e = withPos(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), headMat), sx * o.ears[0], o.ears[1], -0.01); e.scale.set(0.6, 1, 0.75); headPivot.add(e); }
  if (o.hair) { const hm = MSM(o.hair.color, { roughness: 0.85 }); headPivot.add(new THREE.Mesh(cHairCap(o.head, H, o.hair), hm)); o.hairMat = hm; }
  if (o.nose) { const n = withPos(new THREE.Mesh(new THREE.SphereGeometry(o.nose.r, 14, 10), o.nose.color ? MSM(o.nose.color, { roughness: 0.4 }) : headMat), 0, o.nose.y, C_FRONT + o.nose.r * 0.35); n.scale.z = 0.8; headPivot.add(n); }
  const faceZ = C_FRONT + 0.004 + (o.faceZ || 0);
  const eyeSt = Object.assign({ skin: o.headColor || o.skin }, o.eyes || {}), mouthSt = o.mouth || {};
  const eyesMat = new THREE.MeshBasicMaterial({ map: cEyesTex('deadpan', eyeSt), transparent: true, depthWrite: false });
  const eyes = markSkipNormal(withPos(new THREE.Mesh(new THREE.PlaneGeometry(o.eyeW, o.eyeW), eyesMat), o.eyeX || 0, o.eyeY, faceZ)); eyes.renderOrder = 5;
  const mouthMat = new THREE.MeshBasicMaterial({ map: cMouthTex('rest', mouthSt), transparent: true, depthWrite: false });
  const mouth = markSkipNormal(withPos(new THREE.Mesh(new THREE.PlaneGeometry(o.mouthW, o.mouthW * 342 / 512), mouthMat), o.mouthX || 0, o.mouthY, faceZ + (o.mouthZ || 0))); mouth.renderOrder = 5;
  headPivot.add(eyes, mouth);
  const fx = (tex, w, h, x, y, z) => { const m = markSkipNormal(withPos(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })), x, y, z)); m.visible = false; m.renderOrder = 6; headPivot.add(m); return m; };
  const fxSweat = fx(texSweat, 0.14, 0.14, W * 0.75, H * 0.85, C_FRONT + 0.03), fxDread = fx(texDread, 0.3, 0.11, 0, H * 0.88, C_FRONT + 0.05), fxVein = fx(texVein, 0.14, 0.14, W * 0.5, H * 0.95, C_FRONT + 0.05);
  const fxSteamL = fx(texSteam, 0.24, 0.24, -W - 0.06, H + 0.08, 0.05), fxSteamR = fx(texSteam, 0.24, 0.24, W + 0.06, H + 0.1, 0.05);
  // eye centres in head space (for glasses / goggles)
  const eyeC = [-1, 1].map(s => new THREE.Vector3((o.eyeX || 0) + s * ((eyeSt.gap || 106) / 512) * o.eyeW, o.eyeY - (34 / 512) * o.eyeW, faceZ));
  const ctx = { o, root, headPivot, H, W, F: C_FRONT, headY, y1, bodyY, body, armL, armR, handL, handR, eyeC, eyeR: ((eyeSt.rx || 80) / 512) * o.eyeW, skinMat, headMat, hairMat: o.hairMat };
  if (o.extra) o.extra(ctx);
  root.scale.setScalar(o.heightScale);
  const restBelly = o.belly || 0; if (restBelly) { chubbyBelly.scale.setScalar(0.5 + restBelly); }
  return {
    root, headPivot, body, chubbyBelly, armL, armR, handL, handR, fxSteamL, fxSteamR,
    headH: H, headTop: (headY + H + (o.hatH || 0)) * o.heightScale, rig: o.rig, nama: o.nama,
    setExpr(mood, f = {}) {
      eyesMat.map = cEyesTex(mood === 'talk' ? 'deadpan' : mood, eyeSt);
      mouthMat.map = cMouthTex(mood === 'blink' || mood === 'deadpan' ? 'rest' : mood, mouthSt);
      headMat.color.copy(mood === 'rage' ? rageSkin : baseSkin);
      fxSweat.visible = !!f.sweat; fxDread.visible = !!f.dread; fxVein.visible = !!f.vein; fxSteamL.visible = fxSteamR.visible = !!f.steam;
    },
    setChubby(a) { const s = 1 + a * 0.6; body.scale.set(s, 1, s); const b = a > 0.02 ? 0.5 + a : (restBelly ? 0.5 + restBelly : 0.001); chubbyBelly.scale.setScalar(b); },
  };
}

// ---------- prop helpers (all parts are plain meshes; castAll() in makeChar adds shadows) ----------
const CP = {
  at(parent, m, x, y, z, rx = 0, ry = 0, rz = 0) { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m; },
  cyl(rt, rb, h, c, seg = 20, extra = {}) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), MSM(c, extra)); },
  ball(r, c, extra = {}) { return new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), MSM(c, extra)); },
  box(w, h, d, c, extra = {}) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), MSM(c, extra)); },
  ring(r, t, c, extra = {}) { return new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 32), MSM(c, extra)); },
  dome(r, c, extra = {}) { return new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), MSM(c, Object.assign({ side: THREE.DoubleSide }, extra))); },
  glasses(c, color = '#1a1410', shape = 'round', t = 0.011) {           // rims around the sticker eyes + bridge
    const g = new THREE.Group();
    for (const e of c.eyeC) { const r = shape === 'square' ? new THREE.Mesh(new THREE.TorusGeometry(c.eyeR * 1.25, t, 6, 4), MSM(color, { metalness: 0.4, roughness: 0.4 })) : CP.ring(c.eyeR * 1.2, t, color, { metalness: 0.4, roughness: 0.4 }); if (shape === 'square') r.rotation.z = Math.PI / 4; if (shape === 'cat') r.scale.set(1.25, 0.95, 1); r.position.set(e.x, e.y, e.z + 0.012); g.add(r); }
    const br = CP.cyl(t * 0.8, t * 0.8, Math.abs(c.eyeC[1].x - c.eyeC[0].x) - c.eyeR * 2.3, color); br.rotation.z = Math.PI / 2; br.position.set((c.eyeC[0].x + c.eyeC[1].x) / 2, c.eyeC[0].y + c.eyeR * 0.3, c.eyeC[0].z + 0.012); g.add(br);
    c.headPivot.add(g); return g;
  },
  label(text, bg, fg, w = 0.16, h = 0.06) { return markSkipNormal(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: makeCanvasTex(256, Math.round(256 * h / w), (g, W, Hh) => { g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.fillStyle = fg; g.font = `bold ${Math.round(Hh * 0.62)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, Hh / 2 + 2); }) }))); },
  chest(c, m, dy = 0.04, dx = 0) { return CP.at(c.root, m, dx, c.bodyY + dy, c.o.bodyR * 0.96 + 0.006); },
};
// canvas helpers for outfits (front = canvas centre x = w/2)
const OD = {
  vNeck(g, w, col, depth = 110, width = 70) { g.fillStyle = col; g.beginPath(); g.moveTo(w / 2 - width, 0); g.lineTo(w / 2, depth); g.lineTo(w / 2 + width, 0); g.fill(); },
  buttons(g, x, y0, n, step, col = '#1f2937', r = 7) { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x, y0 + i * step, r, 0, 7); g.fill(); } },
  text(g, t, x, y, size, col, font = 'bold') { g.fillStyle = col; g.font = `${font} ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); },
  stripesH(g, w, y, h, col) { g.fillStyle = col; g.fillRect(0, y, w, h); },
};

const CAST_SPECS = {
  // 1 ---------------------------------------------------------------- KESEHATAN
  dokter: { nama: 'dr. Bambang', topik: 'kesehatan', skin: '#efc39a',
    head: [[0, 0], [0.15, 0.03], [0.22, 0.2], [0.26, 0.45], [0.22, 0.68], [0.12, 0.8], [0, 0.83]], ears: [0.245, 0.44],
    eyes: { shape: 'oval', gap: 96, rx: 64, ry: 84, brow: 15, browColor: '#9ca3af' }, eyeW: 0.3, eyeY: 0.5,
    mouth: { rest: 'smile', stache: 'thin', stacheColor: '#9ca3af' }, mouthY: 0.22,
    shirt: '#f8fafc', sleeve: 'long', pants: '#475569', shoes: '#3f3f46',
    shirtDraw(g, w, h) { OD.vNeck(g, w, '#7dd3fc', 120, 60); g.strokeStyle = '#cbd5e1'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 60, 0); g.lineTo(w / 2 - 10, 160); g.moveTo(w / 2 + 60, 0); g.lineTo(w / 2 + 10, 160); g.stroke(); g.fillStyle = '#e2e8f0'; g.fillRect(w / 2 + 40, 130, 56, 50); g.fillStyle = '#2563eb'; g.fillRect(w / 2 + 50, 112, 8, 40); g.fillStyle = '#dc2626'; g.fillRect(w / 2 + 64, 116, 8, 36); OD.buttons(g, w / 2, 175, 2, 40, '#94a3b8'); },
    extra(c) {
      for (const s of [-1, 1]) { const t = CP.ball(0.075, '#9ca3af', { roughness: 0.9 }); t.scale.set(0.6, 0.8, 1.1); CP.at(c.headPivot, t, s * 0.235, 0.6, -0.02); }       // grey side tufts, bald top
      CP.glasses(c, '#334155', 'round');
      const band = CP.ring(0.2, 0.012, '#111827'); band.scale.set(1.25, 1, 1); CP.at(c.headPivot, band, 0, 0.72, 0, Math.PI / 2 - 0.15);
      CP.at(c.headPivot, CP.cyl(0.07, 0.07, 0.015, '#e5e7eb', 24, { metalness: 0.9, roughness: 0.15 }), 0.0, 0.74, C_FRONT + 0.02, Math.PI / 2);   // head mirror
      const st = CP.ring(0.1, 0.01, '#1f2937'); CP.at(c.root, st, 0, c.y1 + c.o.bodyH - 0.06, 0.07, -1.25);                                      // stethoscope
      CP.at(c.root, CP.cyl(0.028, 0.028, 0.012, '#cbd5e1', 16, { metalness: 0.8 }), 0.05, c.y1 + c.o.bodyH - 0.17, c.o.bodyR + 0.01, Math.PI / 2);
      CP.at(c.handR, CP.box(0.04, 0.1, 0.13, '#93c5fd'), 0, -0.04, 0.05);                                                                      // clipboard
    } },
  // 2 ---------------------------------------------------------------- SEKOLAH / EDUKASI
  guru: { nama: 'Bu Sari', topik: 'sekolah, edukasi', skin: '#e8b48a',
    head: [[0, 0], [0.19, 0.03], [0.25, 0.2], [0.22, 0.42], [0.15, 0.62], [0.08, 0.72], [0, 0.74]],
    hair: { hy: 0.5, peak: -0.02, dip: 0.0, color: '#3b2418' }, hatH: 0.18,
    eyes: { shape: 'oval', lash: true, gap: 96, rx: 60, ry: 80 }, eyeW: 0.3, eyeY: 0.38,
    mouth: { rest: 'smile', lip: '#c2185b' }, mouthW: 0.24, mouthY: 0.15,
    shirt: '#7c3aed', sleeve: 'long', pants: '#1e293b', skirt: 0.08, legs: 'skin', shoes: '#7f1d1d',
    shirtDraw(g, w, h) { for (let y = 20; y < h; y += 52) for (let x = (y / 52 % 2) * 32; x < w; x += 64) { g.strokeStyle = '#fbbf24'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); g.fillStyle = '#f472b6'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } OD.vNeck(g, w, '#e8b48a', 50, 44); },
    extra(c) {
      CP.at(c.headPivot, CP.ball(0.13, '#3b2418', { roughness: 0.85 }), 0, c.H + 0.06, -0.03);              // bun
      CP.glasses(c, '#be123c', 'cat');
      for (const s of [-1, 1]) CP.at(c.headPivot, CP.ball(0.018, '#fbbf24', { metalness: 0.7, roughness: 0.3 }), s * 0.235, 0.3, 0);
      CP.at(c.handR, CP.cyl(0.008, 0.008, 0.45, '#92400e'), 0, -0.02, 0.2, Math.PI / 2 - 0.3);               // pointer stick
    } },
  // 3 ---------------------------------------------------------------- HUKUM / LALU LINTAS
  polisi: { nama: 'Pak Bowo', topik: 'hukum, lalu lintas', skin: '#c98a55',
    head: [[0, 0], [0.22, 0.01], [0.27, 0.12], [0.26, 0.35], [0.22, 0.58], [0.12, 0.66], [0, 0.67]], ears: [0.262, 0.36], hatH: 0.12,
    eyes: { shape: 'oval', gap: 104, rx: 56, ry: 66, brow: 24 }, eyeW: 0.32, eyeY: 0.42,
    mouth: { rest: 'flat', stache: 'walrus' }, mouthW: 0.36, mouthY: 0.17,
    shirt: '#8b6b3e', sleeve: 'long', pants: '#3f2d1c', shoes: '#111827',
    shirtDraw(g, w, h) { for (const s of [-1, 1]) { g.fillStyle = '#7a5c33'; g.fillRect(w / 2 + s * 70 - 30, 70, 60, 52); g.strokeStyle = '#5b4426'; g.lineWidth = 4; g.strokeRect(w / 2 + s * 70 - 30, 70, 60, 52); } OD.buttons(g, w / 2, 40, 5, 42, '#d4a017'); OD.stripesH(g, w, h - 34, 24, '#1f1610'); g.fillStyle = '#d4a017'; g.fillRect(w / 2 - 18, h - 34, 36, 24); OD.text(g, 'POLISI', w / 2 - 70, 48, 20, '#f5f5f4'); },
    extra(c) {
      const cap = CP.cyl(0.245, 0.225, 0.12, '#3f2d1c'); CP.at(c.headPivot, cap, 0, c.H + 0.02, 0); cap.scale.z = 0.82;
      const brim = CP.cyl(0.2, 0.2, 0.018, '#111827', 24); brim.scale.set(1, 1, 0.55); CP.at(c.headPivot, brim, 0, c.H - 0.03, 0.17, 0.25);
      CP.at(c.headPivot, CP.ball(0.035, '#d4a017', { metalness: 0.8, roughness: 0.25 }), 0, c.H + 0.03, 0.2).scale.z = 0.4;
      CP.at(c.root, CP.cyl(0.012, 0.012, 0.06, '#d4d4d8', 10, { metalness: 0.8 }), 0.06, c.y1 + c.o.bodyH - 0.05, c.o.bodyR + 0.01, Math.PI / 2);   // whistle
      CP.at(c.handR, CP.cyl(0.016, 0.016, 0.3, '#f97316'), 0, -0.1, 0.03, 0.2);                                // traffic baton
    } },
  // 4 ---------------------------------------------------------------- PANGAN / DESA
  petani: { nama: 'Pak Darto', topik: 'pangan, desa, pertanian', skin: '#a86434',
    head: [[0, 0], [0.17, 0.04], [0.27, 0.17], [0.29, 0.32], [0.25, 0.47], [0.15, 0.58], [0, 0.61]], ears: [0.285, 0.3], hatH: 0.14,
    eyes: { shape: 'dot', gap: 92, rx: 60, brow: 12 }, eyeW: 0.3, eyeY: 0.34,
    mouth: { rest: 'smile', teeth: 'gap' }, mouthW: 0.3, mouthY: 0.14,
    shirt: '#6b8e5a', sleeve: 'long', pants: '#5b4636', legs: 'skin', pantsH: 0.2, shoes: '#78350f',
    shirtDraw(g, w, h) { g.strokeStyle = 'rgba(30,50,20,.35)'; g.lineWidth = 3; for (let x = 0; x < w; x += 18) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } OD.vNeck(g, w, '#a86434', 60, 40); },
    extra(c) {
      const hatTex = makeCanvasTex(256, 64, (g, w, h) => { g.fillStyle = '#d9b36a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a77d3c'; g.lineWidth = 3; for (let x = 0; x < w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, h); g.stroke(); } });
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.2, 32, 1, true), new THREE.MeshStandardMaterial({ map: hatTex, roughness: 0.9, side: THREE.DoubleSide })); CP.at(c.headPivot, hat, 0, c.H + 0.04, 0);
      const towel = CP.ring(0.105, 0.03, '#f5f5f4', { roughness: 0.95 }); CP.at(c.root, towel, 0, c.y1 + c.o.bodyH + 0.0, 0, Math.PI / 2);
      for (const s of [-1, 1]) CP.at(c.root, CP.box(0.05, 0.16, 0.025, '#f5f5f4', { roughness: 0.95 }), s * 0.06, c.y1 + c.o.bodyH - 0.09, c.o.bodyR + 0.01);
      const hoe = new THREE.Group(); hoe.add(CP.at(hoe, CP.cyl(0.013, 0.013, 0.7, '#8b5a2b'), 0, 0.1, 0)); CP.at(hoe, CP.box(0.16, 0.12, 0.012, '#71717a', { metalness: 0.6, roughness: 0.4 }), 0, 0.44, 0.05, 1.2); CP.at(c.handR, hoe, 0, 0, 0);
    } },
  // 5 ---------------------------------------------------------------- LAUT
  nelayan: { nama: 'Pak Usman', topik: 'laut, perikanan', skin: '#c07a48',
    head: [[0, 0], [0.22, 0.02], [0.33, 0.13], [0.34, 0.3], [0.27, 0.44], [0.12, 0.5], [0, 0.5]], hatH: 0.16,
    eyes: { shape: 'sleepy', gap: 122, rx: 62, ry: 72, brow: 16 }, eyeW: 0.36, eyeY: 0.3,
    mouth: { rest: 'flat', stache: 'walrus', stacheColor: '#3f2a1d' }, mouthY: 0.14, mouthZ: 0.03,
    shirt: '#f8fafc', sleeve: 'short', sleeveColor: '#1e3a8a', pants: '#facc15', shoes: '#eab308',
    shirtDraw(g, w, h) { for (let y = 0; y < h; y += 36) OD.stripesH(g, w, y, 18, '#1e3a8a'); },
    extra(c) {
      const beanie = CP.dome(0.36, '#b91c1c', { roughness: 0.95 }); beanie.scale.set(0.98, 0.5, 0.62); CP.at(c.headPivot, beanie, 0, c.H - 0.1, -0.01);
      const fold = CP.ring(0.34, 0.03, '#991b1b', { roughness: 0.95 }); fold.scale.set(1, 0.64, 1); CP.at(c.headPivot, fold, 0, c.H - 0.1, -0.01, Math.PI / 2);
      const beard = new THREE.Mesh(cExtrude(cShape([[0, -0.06], [0.16, -0.02], [0.27, 0.08], [0.3, 0.2], [0.22, 0.22], [0.1, 0.16], [0, 0.15]]), 0.03), MSM('#3f2a1d', { roughness: 0.95 })); c.headPivot.add(beard);
      const pipe = new THREE.Group(); CP.at(pipe, CP.cyl(0.035, 0.03, 0.07, '#5b3a1e'), 0.13, -0.02, 0); CP.at(pipe, CP.cyl(0.009, 0.009, 0.13, '#3f2a1d'), 0.06, 0, 0, 0, 0, Math.PI / 2); CP.at(c.headPivot, pipe, 0.06, 0.12, C_FRONT + 0.05);
      const fish = new THREE.Group(); const b = CP.ball(0.07, '#94a3b8', { metalness: 0.5, roughness: 0.3 }); b.scale.set(2.2, 1, 0.55); fish.add(b); CP.at(fish, new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.08, 4), MSM('#64748b')), -0.19, 0, 0, 0, 0, Math.PI / 2); CP.at(c.handR, fish, 0.05, -0.05, 0.05, 0, 0, -1.3);
    } },
  // 6 ---------------------------------------------------------------- MAKANAN
  koki: { nama: 'Chef Rudi', topik: 'makanan, masak', skin: '#f0c09a',
    head: [[0, 0], [0.24, 0.02], [0.3, 0.14], [0.28, 0.3], [0.2, 0.45], [0.1, 0.53], [0, 0.55]], ears: [0.28, 0.27], hatH: 0.36,
    eyes: { shape: 'round', gap: 100, rx: 56, brow: 14 }, eyeW: 0.3, eyeY: 0.36,
    mouth: { rest: 'smile', teeth: 'row', stache: 'curl' }, mouthW: 0.32, mouthY: 0.13, nose: { r: 0.05, y: 0.24, color: '#f87171' },
    shirt: '#ffffff', sleeve: 'long', pants: '#27272a', shoes: '#111827', bodyR: 0.18, belly: 0.5,
    shirtDraw(g, w, h) { for (const s of [-1, 1]) OD.buttons(g, w / 2 + s * 36, 50, 4, 46, '#1f2937', 8); g.strokeStyle = '#e5e7eb'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2 - 70, 0); g.lineTo(w / 2 + 50, 180); g.stroke(); },
    extra(c) {
      const hat = new THREE.Group(); CP.at(hat, CP.cyl(0.2, 0.18, 0.2, '#ffffff', 24), 0, 0.1, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; CP.at(hat, CP.ball(0.11, '#ffffff'), Math.cos(a) * 0.13, 0.24, Math.sin(a) * 0.1); } CP.at(hat, CP.ball(0.13, '#ffffff'), 0, 0.28, 0); hat.scale.z = 0.85; CP.at(c.headPivot, hat, 0, c.H - 0.02, -0.02);
      const scarf = CP.ring(0.08, 0.025, '#dc2626'); CP.at(c.root, scarf, 0, c.y1 + c.o.bodyH + 0.0, 0.02, Math.PI / 2);
      CP.at(c.root, new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 3), MSM('#dc2626')), 0, c.y1 + c.o.bodyH - 0.06, c.o.bodyR * 0.92, Math.PI, 0, 0);
      const ladle = new THREE.Group(); CP.at(ladle, CP.cyl(0.01, 0.01, 0.35, '#a1a1aa', 8, { metalness: 0.8, roughness: 0.3 }), 0, 0.12, 0); CP.at(ladle, CP.dome(0.06, '#a1a1aa', { metalness: 0.8, roughness: 0.3 }), 0, 0.3, 0.03, Math.PI); CP.at(c.handR, ladle, 0, 0, 0.02);
    } },
  // 7 ---------------------------------------------------------------- SAINS
  ilmuwan: { nama: 'Dr. Nina', topik: 'sains, eksperimen', skin: '#f2d0b0',
    head: [[0, 0], [0.09, 0.01], [0.12, 0.12], [0.16, 0.26], [0.27, 0.42], [0.31, 0.6], [0.25, 0.78], [0.13, 0.88], [0, 0.9]], hatH: 0.15,
    hair: { hy: 0.68, peak: -0.02, dip: 0.05, color: '#7e57c2' },
    eyes: { shape: 'round', gap: 112, rx: 64, brow: 12, iris: '#2563eb', lash: true }, eyeW: 0.34, eyeY: 0.5,
    mouth: { rest: 'smile', teeth: 'braces' }, mouthW: 0.2, mouthY: 0.22,
    shirt: '#ffffff', sleeve: 'long', pants: '#334155', shoes: '#4c1d95',
    shirtDraw(g, w, h) { OD.vNeck(g, w, '#7e57c2', 120, 46); g.strokeStyle = '#d1d5db'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2 - 6, 200); g.moveTo(w / 2 + 46, 0); g.lineTo(w / 2 + 6, 200); g.stroke(); for (const [x, col] of [[w / 2 - 80, '#ef4444'], [w / 2 - 66, '#22c55e'], [w / 2 - 52, '#3b82f6']]) { g.fillStyle = col; g.fillRect(x, 96, 8, 40); } g.fillStyle = '#e5e7eb'; g.fillRect(w / 2 - 90, 120, 56, 40); },
    extra(c) {
      for (let i = 0; i < 11; i++) { const a = Math.PI * (0.05 + 0.9 * i / 10); CP.at(c.headPivot, CP.ball(0.075 + (i % 3) * 0.015, '#7e57c2', { roughness: 0.85 }), Math.cos(a) * 0.33, 0.62 + Math.sin(a) * 0.3, -0.06 + (i % 2) * 0.05); }
      const gog = new THREE.Group(); for (const s of [-1, 1]) { const l = CP.cyl(0.065, 0.065, 0.06, '#f59e0b', 20, { metalness: 0.4 }); l.rotation.x = Math.PI / 2; l.position.set(s * 0.1, 0, 0); gog.add(l); const lens = CP.cyl(0.05, 0.05, 0.062, '#7dd3fc', 20, { transparent: true, opacity: 0.7, roughness: 0.1 }); lens.rotation.x = Math.PI / 2; lens.position.set(s * 0.1, 0, 0.002); gog.add(lens); }
      CP.at(c.headPivot, gog, 0, 0.76, C_FRONT + 0.01, -0.2);
      const flask = new THREE.Group(); CP.at(flask, CP.ball(0.06, '#4ade80', { emissive: '#22c55e', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), 0, 0, 0); CP.at(flask, CP.cyl(0.018, 0.018, 0.08, '#e0f2fe', 10, { transparent: true, opacity: 0.6 }), 0, 0.07, 0); CP.at(c.handR, flask, 0, -0.05, 0.05);
    } },
  // 8 ---------------------------------------------------------------- KANTOR / GAJI
  bos: { nama: 'Pak Hendra', topik: 'kantor, gaji, bisnis', skin: '#e6b88e',
    head: [[0, 0], [0.26, 0.01], [0.34, 0.08], [0.36, 0.22], [0.33, 0.38], [0.22, 0.46], [0, 0.48]], ears: [0.355, 0.24],
    hair: { hy: 0.4, peak: 0.0, dip: -0.02, color: '#1c1917', part: 0.12 },
    eyes: { shape: 'sleepy', gap: 130, rx: 58, ry: 66, brow: 16 }, eyeW: 0.38, eyeY: 0.29,
    mouth: { rest: 'smirk', teeth: 'gold', stache: 'thin' }, mouthW: 0.3, mouthY: 0.1,
    shirt: '#1e2a44', sleeve: 'long', pants: '#1e2a44', shoes: '#0a0a0a', bodyR: 0.17, belly: 0.4,
    shirtDraw(g, w, h) { OD.vNeck(g, w, '#f8fafc', 170, 64); g.fillStyle = '#dc2626'; g.beginPath(); g.moveTo(w / 2 - 12, 10); g.lineTo(w / 2 + 12, 10); g.lineTo(w / 2 + 18, 150); g.lineTo(w / 2, 175); g.lineTo(w / 2 - 18, 150); g.fill(); g.strokeStyle = '#0f172a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 64, 0); g.lineTo(w / 2 - 4, 190); g.moveTo(w / 2 + 64, 0); g.lineTo(w / 2 + 4, 190); g.stroke(); g.fillStyle = '#fde047'; g.fillRect(w / 2 + 70, 80, 30, 10); },
    extra(c) {
      const case_ = new THREE.Group(); CP.at(case_, CP.box(0.3, 0.22, 0.07, '#5b3a1e', { roughness: 0.5 }), 0, -0.12, 0); CP.at(case_, CP.box(0.08, 0.025, 0.02, '#d4a017', { metalness: 0.8 }), 0, -0.01, 0); CP.at(c.handR, case_, 0, -0.02, 0);
      CP.at(c.handL, CP.ring(0.018, 0.007, '#d4a017', { metalness: 0.9, roughness: 0.2 }), 0, 0, 0.04);
    } },
  // 9 ---------------------------------------------------------------- KEAMANAN
  satpam: { nama: 'Pak Joko', topik: 'keamanan, jaga malam', skin: '#b8774a',
    head: [[0, 0], [0.24, 0.02], [0.29, 0.15], [0.24, 0.36], [0.14, 0.6], [0.05, 0.78], [0, 0.8]], ears: [0.27, 0.28], hatH: 0.06,
    eyes: { shape: 'sleepy', gap: 84, rx: 58, ry: 68, brow: 20, uni: true, bags: true }, eyeW: 0.3, eyeY: 0.36,
    mouth: { rest: 'frown' }, mouthW: 0.26, mouthY: 0.13,
    shirt: '#f8fafc', sleeve: 'short', pants: '#1e3a8a', shoes: '#0a0a0a',
    shirtDraw(g, w, h) { OD.stripesH(g, w, h - 30, 22, '#0a0a0a'); g.fillStyle = '#d4d4d8'; g.fillRect(w / 2 - 12, h - 30, 24, 22); g.fillStyle = '#1e3a8a'; g.fillRect(w / 2 - 110, 70, 72, 38); OD.text(g, 'SATPAM', w / 2 - 74, 90, 16, '#fde047'); OD.buttons(g, w / 2, 40, 4, 44, '#64748b'); for (const x of [w / 4, w * 3 / 4]) { g.fillStyle = '#1e3a8a'; g.fillRect(x - 30, 0, 60, 18); } },
    extra(c) {
      const cap = CP.cyl(0.1, 0.11, 0.08, '#1e3a8a'); CP.at(c.headPivot, cap, 0, c.H + 0.045, 0, 0, 0, 0.12);
      const brim = CP.cyl(0.09, 0.09, 0.012, '#0a0a0a'); brim.scale.set(1, 1, 0.6); CP.at(c.headPivot, brim, 0.01, c.H + 0.01, 0.09, 0.2);
      CP.at(c.headPivot, CP.ball(0.02, '#d4a017', { metalness: 0.8 }), 0, c.H + 0.05, 0.11);
      CP.at(c.handR, CP.cyl(0.02, 0.02, 0.32, '#111827'), 0, -0.12, 0.02, 0.15);                              // baton
      CP.at(c.root, CP.box(0.05, 0.09, 0.03, '#27272a'), -0.13, c.y1 + 0.02, 0.1);                               // walkie-talkie on belt
    } },
  // 10 --------------------------------------------------------------- KOTA / TRANSPORTASI
  ojol: { nama: 'Mbak Rina', topik: 'kota, transportasi, ojek', skin: '#d9a271',
    head: [[0, 0], [0.17, 0.02], [0.27, 0.1], [0.3, 0.25], [0.27, 0.4], [0.17, 0.48], [0, 0.5]], hatH: 0.1,
    eyes: { shape: 'oval', lash: true, gap: 118, rx: 60, ry: 74 }, eyeW: 0.36, eyeY: 0.22,
    mouth: { rest: 'smile', lip: '#be185d' }, mouthW: 0.22, mouthY: 0.07,
    shirt: '#0f9d8a', sleeve: 'long', pants: '#334155', shoes: '#0f172a',
    shirtDraw(g, w, h) { g.strokeStyle = '#d1d5db'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); OD.text(g, 'OJEK', w / 2 + 64, 80, 30, '#ffffff'); OD.stripesH(g, w, 150, 12, '#facc15'); },
    extra(c) {
      const helm = CP.dome(0.34, '#0f9d8a', { roughness: 0.35 }); helm.scale.set(1.0, 0.75, 0.75); CP.at(c.headPivot, helm, 0, 0.3, -0.01);
      const rim = CP.cyl(0.34, 0.34, 0.03, '#f8fafc', 36); rim.scale.z = 0.75; CP.at(c.headPivot, rim, 0, 0.3, -0.01);
      const visor = CP.cyl(0.25, 0.25, 0.012, '#0f172a', 24, { roughness: 0.2 }); visor.scale.set(1, 1, 0.4); CP.at(c.headPivot, visor, 0, 0.31, 0.22, 0.15);
      const pony = CP.ball(0.07, '#1c1917'); pony.scale.set(0.8, 1.6, 0.8); CP.at(c.headPivot, pony, 0, 0.18, -0.26, 0.5);
      CP.at(c.handR, CP.box(0.06, 0.11, 0.012, '#111827', { roughness: 0.3 }), 0, -0.04, 0.05, -0.3);           // phone
    } },
  // 11 --------------------------------------------------------------- EKONOMI / PASAR
  pedagang: { nama: 'Bu Minah', topik: 'pasar, ekonomi, harga', skin: '#c68650',
    head: [[0, 0], [0.17, 0.03], [0.24, 0.2], [0.25, 0.4], [0.21, 0.6], [0.12, 0.72], [0, 0.75]], hatH: 0.1,
    hair: { hy: 0.52, peak: -0.03, dip: 0.04, color: '#2b1d14' },
    eyes: { shape: 'oval', lash: true, gap: 100, rx: 58, ry: 70, blush: true }, eyeW: 0.32, eyeY: 0.42,
    mouth: { rest: 'smile', teeth: 'row', lip: '#b91c1c' }, mouthW: 0.3, mouthY: 0.17,
    shirt: '#e879a6', sleeve: 'short', pants: '#16a34a', skirt: 0.1, legs: 'skin', shoes: '#92400e', bodyR: 0.17, belly: 0.6,
    shirtDraw(g, w, h) { for (let i = 0; i < 26; i++) { const x = (i * 97) % w, y = (i * 53) % h; g.fillStyle = '#fde68a'; for (let k = 0; k < 5; k++) { const a = k * 1.256; g.beginPath(); g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 6, 0, 7); g.fill(); } g.fillStyle = '#f97316'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } },
    extra(c) {
      for (let i = 0; i < 12; i++) { const a = Math.PI * (-0.1 + 1.2 * i / 11); CP.at(c.headPivot, CP.ball(0.07, '#2b1d14', { roughness: 0.9 }), Math.cos(a) * 0.27, 0.5 + Math.sin(a) * 0.27, -0.05 + (i % 2) * 0.04); }
      for (const s of [-1, 1]) CP.at(c.headPivot, CP.ball(0.025, '#fbbf24', { metalness: 0.8, roughness: 0.2 }), s * 0.25, 0.3, 0.02);
      const apron = CP.box(0.26, 0.2, 0.01, '#f8fafc', { roughness: 0.9 }); CP.at(c.root, apron, 0, c.o.legH + 0.06, c.o.bodyR + 0.1, -0.15);
      CP.at(c.root, CP.box(0.12, 0.06, 0.012, '#0ea5e9'), 0, c.o.legH + 0.08, c.o.bodyR + 0.117, -0.15);
      const basket = new THREE.Group(); CP.at(basket, CP.cyl(0.13, 0.1, 0.1, '#a16207', 16, { roughness: 0.95 }), 0, -0.1, 0); for (let i = 0; i < 4; i++) CP.at(basket, CP.ball(0.04, ['#ef4444', '#f59e0b', '#22c55e', '#ef4444'][i]), -0.06 + i * 0.04, -0.04, 0.02 * (i % 2)); CP.at(basket, CP.ring(0.1, 0.008, '#854d0e'), 0, 0.0, 0, 0, Math.PI / 2); CP.at(c.handR, basket, 0, 0.02, 0);
    } },
  // 12 --------------------------------------------------------------- PROYEK / BANGUNAN
  tukang: { nama: 'Mas Gilang', topik: 'proyek, bangunan, rumah', skin: '#b5703f',
    head: [[0, 0], [0.2, 0.0], [0.27, 0.06], [0.28, 0.3], [0.27, 0.5], [0.2, 0.57], [0, 0.57]], ears: [0.28, 0.3], hatH: 0.14,
    eyes: { shape: 'oval', gap: 110, rx: 60, ry: 70, brow: 18 }, eyeW: 0.34, eyeY: 0.33,
    mouth: { rest: 'smirk', teeth: 'one', stubble: true }, mouthW: 0.32, mouthY: 0.14,
    shirt: '#9ca3af', sleeve: 'short', pants: '#3b5b8a', shoes: '#78350f',
    shirtDraw(g, w, h) { g.fillStyle = '#f97316'; g.fillRect(w / 2 - 170, 0, 120, h); g.fillRect(w / 2 + 50, 0, 120, h); g.fillRect(w / 2 - 170 + 256, 0, 230, h); OD.stripesH(g, w, 150, 18, '#e5e7eb'); g.fillStyle = '#9ca3af'; g.fillRect(w / 2 - 50, 0, 100, 150); },
    extra(c) {
      const hard = CP.dome(0.31, '#facc15', { roughness: 0.4 }); hard.scale.set(1, 0.7, 0.8); CP.at(c.headPivot, hard, 0, c.H - 0.07, -0.01);
      const brim = CP.cyl(0.34, 0.34, 0.02, '#facc15', 36); brim.scale.z = 0.82; CP.at(c.headPivot, brim, 0, c.H - 0.07, 0.0);
      CP.at(c.headPivot, CP.cyl(0.008, 0.008, 0.16, '#f59e0b'), 0.3, 0.38, 0, 0, 0, 1.2);                         // pencil behind the ear
      const ham = new THREE.Group(); CP.at(ham, CP.cyl(0.013, 0.013, 0.28, '#92400e'), 0, 0.1, 0); CP.at(ham, CP.box(0.13, 0.05, 0.05, '#52525b', { metalness: 0.7, roughness: 0.4 }), 0, 0.24, 0); CP.at(c.handR, ham, 0, 0, 0.02);
    } },
  // 13 --------------------------------------------------------------- BENCANA / KEBAKARAN
  pemadam: { nama: 'Mbak Tari', topik: 'bencana, kebakaran, darurat', skin: '#e1a77a',
    head: [[0, 0], [0.24, 0.02], [0.29, 0.15], [0.26, 0.32], [0.18, 0.5], [0.1, 0.6], [0, 0.63]], hatH: 0.1,
    eyes: { shape: 'oval', lash: true, gap: 100, rx: 60, ry: 74, brow: 15 }, eyeW: 0.32, eyeY: 0.3,
    mouth: { rest: 'smile', teeth: 'row' }, mouthW: 0.28, mouthY: 0.12,
    shirt: '#1f2a44', sleeve: 'long', pants: '#1f2a44', shoes: '#0a0a0a', gloves: '#78350f',
    shirtDraw(g, w, h) { OD.stripesH(g, w, 110, 26, '#facc15'); OD.stripesH(g, w, 117, 12, '#e5e7eb'); OD.stripesH(g, w, 200, 26, '#facc15'); OD.stripesH(g, w, 207, 12, '#e5e7eb'); g.fillStyle = '#e5e7eb'; g.fillRect(w / 2 - 4, 0, 8, h); },
    extra(c) {
      const helm = CP.dome(0.27, '#dc2626', { roughness: 0.35 }); helm.scale.set(1, 0.85, 0.95); CP.at(c.headPivot, helm, 0, 0.43, -0.01);
      const brim = CP.cyl(0.33, 0.33, 0.02, '#dc2626', 32); brim.scale.set(1, 1, 1); CP.at(c.headPivot, brim, 0, 0.43, -0.1, -0.15);
      const shield = CP.box(0.1, 0.11, 0.015, '#d4a017', { metalness: 0.7, roughness: 0.3 }); CP.at(c.headPivot, shield, 0, 0.56, 0.26, -0.3);
      const pony = CP.ball(0.07, '#3b2418'); pony.scale.set(0.8, 1.7, 0.8); CP.at(c.headPivot, pony, 0, 0.32, -0.27, 0.4);
      const ext = new THREE.Group(); CP.at(ext, CP.cyl(0.055, 0.055, 0.24, '#dc2626', 16, { roughness: 0.3 }), 0, -0.12, 0); CP.at(ext, CP.cyl(0.02, 0.02, 0.05, '#18181b'), 0, 0.02, 0); CP.at(c.handR, ext, 0, -0.03, 0.05);
    } },
  // 14 --------------------------------------------------------------- PERJALANAN / PESAWAT
  pilot: { nama: 'Kapten Ayu', topik: 'pesawat, perjalanan', skin: '#f1c7a1',
    head: [[0, 0], [0.16, 0.06], [0.27, 0.3], [0.27, 0.42], [0.17, 0.64], [0, 0.74]], hatH: 0.12,
    hair: { hy: 0.44, peak: 0.02, dip: -0.04, color: '#111827', grow: 1.06 },
    eyes: { shape: 'oval', lash: true, gap: 92, rx: 56, ry: 72 }, eyeW: 0.3, eyeY: 0.38,
    mouth: { rest: 'smile', teeth: 'row', lip: '#d6336c', shine: true }, mouthW: 0.24, mouthY: 0.16,
    shirt: '#ffffff', sleeve: 'short', pants: '#1e293b', shoes: '#0a0a0a',
    shirtDraw(g, w, h) { g.fillStyle = '#0f172a'; g.beginPath(); g.moveTo(w / 2 - 10, 0); g.lineTo(w / 2 + 10, 0); g.lineTo(w / 2 + 14, 150); g.lineTo(w / 2, 170); g.lineTo(w / 2 - 14, 150); g.fill(); for (const x of [w / 4, w * 3 / 4]) { g.fillStyle = '#0f172a'; g.fillRect(x - 32, 0, 64, 22); g.fillStyle = '#d4a017'; for (let k = 0; k < 4; k++) g.fillRect(x - 28 + k * 15, 4, 8, 14); } g.fillStyle = '#d4a017'; g.fillRect(w / 2 + 50, 60, 60, 10); },
    extra(c) {
      for (const s of [-1, 1]) { const side = CP.ball(0.13, '#111827', { roughness: 0.85 }); side.scale.set(0.55, 1.15, 0.95); CP.at(c.headPivot, side, s * 0.26, 0.38, -0.03); }
      const cap = CP.cyl(0.24, 0.21, 0.1, '#0f172a'); cap.scale.z = 0.85; CP.at(c.headPivot, cap, 0, c.H + 0.0, -0.01);
      const top = CP.cyl(0.25, 0.25, 0.02, '#f8fafc', 28); top.scale.z = 0.88; CP.at(c.headPivot, top, 0, c.H + 0.055, -0.01);
      const brim = CP.cyl(0.18, 0.18, 0.015, '#0a0a0a', 24); brim.scale.set(1, 1, 0.5); CP.at(c.headPivot, brim, 0, c.H - 0.045, 0.17, 0.25);
      const wings = CP.box(0.14, 0.03, 0.01, '#d4a017', { metalness: 0.8, roughness: 0.25 }); CP.at(c.headPivot, wings, 0, c.H + 0.01, 0.215);
    } },
  // 15 --------------------------------------------------------------- OLAHRAGA
  atlet: { nama: 'Bang Rio', topik: 'olahraga, kesehatan', skin: '#9a5a30',
    head: [[0, 0], [0.2, 0.03], [0.25, 0.17], [0.2, 0.33], [0.16, 0.4], [0.22, 0.5], [0.24, 0.64], [0.16, 0.77], [0, 0.8]], ears: [0.235, 0.56], hatH: 0.1,
    hair: { hy: 0.68, peak: -0.02, dip: 0.02, color: '#0a0a0a' },
    eyes: { shape: 'oval', gap: 90, rx: 58, ry: 72, brow: 18 }, eyeW: 0.28, eyeY: 0.56,
    mouth: { rest: 'smile', teeth: 'row', shine: true }, mouthW: 0.28, mouthY: 0.17,
    shirt: '#dc2626', sleeve: 'none', pants: '#f8fafc', legs: 'skin', pantsH: 0.12, shoes: '#f8fafc',
    shirtDraw(g, w, h) { OD.text(g, '10', w / 2, 120, 110, '#ffffff'); OD.vNeck(g, w, '#9a5a30', 40, 36); OD.stripesH(g, w, 0, 10, '#ffffff'); },
    extra(c) {
      for (let i = 0; i < 7; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 8), MSM('#0a0a0a', { roughness: 0.85 })); CP.at(c.headPivot, sp, -0.15 + i * 0.05, c.H + 0.03, -0.03 + (i % 2) * 0.05, 0, 0, (i - 3) * -0.12); }
      const band = CP.cyl(0.255, 0.255, 0.05, '#dc2626', 32, { roughness: 0.6 }); band.scale.z = 0.82; CP.at(c.headPivot, band, 0, 0.68, 0.0);
      const ballTex = makeCanvasTex(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (let i = 0; i < 8; i++) { const x = (i * 64 + (i % 2) * 32) % w, y = 30 + (i % 2) * 60; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - Math.PI / 2; g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); } g.fill(); } });
      CP.at(c.handR, new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.5 })), 0, -0.06, 0.06);
      for (const s of [-1, 1]) CP.at(c.root, CP.cyl(0.05, 0.05, 0.03, '#dc2626'), s * c.o.bodyR * 0.5, 0.1, 0);       // socks stripe
    } },
  // 16 --------------------------------------------------------------- SEJARAH / KERAJAAN
  raja: { nama: 'Raja Gendut', topik: 'sejarah, kerajaan, dongeng', skin: '#e8b890',
    head: [[0, 0], [0.14, 0.03], [0.2, 0.2], [0.21, 0.45], [0.18, 0.7], [0.1, 0.86], [0, 0.9]], ears: [0.2, 0.52], hatH: 0.18,
    eyes: { shape: 'sleepy', gap: 80, rx: 54, ry: 66, brow: 18, browColor: '#e5e7eb' }, eyeW: 0.28, eyeY: 0.58,
    mouth: { rest: 'flat', stache: 'walrus', stacheColor: '#e5e7eb' }, mouthW: 0.26, mouthY: 0.32, mouthZ: 0.03, nose: { r: 0.055, y: 0.44 },
    shirt: '#991b1b', sleeve: 'long', pants: '#991b1b', skirt: 0.14, shoes: '#d4a017', bodyR: 0.16, belly: 0.5,
    shirtDraw(g, w, h) { g.fillStyle = '#d4a017'; g.fillRect(w / 2 - 14, 0, 28, h); OD.stripesH(g, w, h - 20, 20, '#d4a017'); OD.buttons(g, w / 2, 40, 4, 50, '#fef3c7', 8); },
    extra(c) {
      const crown = new THREE.Group(); CP.at(crown, new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.08, 24, 1, true), MSM('#d4a017', { metalness: 0.85, roughness: 0.25, side: THREE.DoubleSide })), 0, 0.04, 0);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; CP.at(crown, new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 8), MSM('#d4a017', { metalness: 0.85, roughness: 0.25 })), Math.sin(a) * 0.15, 0.12, Math.cos(a) * 0.15); CP.at(crown, CP.ball(0.018, i % 2 ? '#dc2626' : '#2563eb', { roughness: 0.2 }), Math.sin(a) * 0.16, 0.04, Math.cos(a) * 0.16); }
      CP.at(c.headPivot, crown, 0.02, c.H - 0.05, -0.01, 0, 0, -0.12);
      const beard = new THREE.Mesh(cExtrude(cShape([[0, -0.34], [0.08, -0.22], [0.17, 0.0], [0.21, 0.22], [0.15, 0.3], [0.06, 0.26], [0, 0.25]]), 0.03), MSM('#e5e7eb', { roughness: 0.95 })); c.headPivot.add(beard);
      const fur = CP.ring(0.17, 0.045, '#fafaf9', { roughness: 1 }); CP.at(c.root, fur, 0, c.y1 + c.o.bodyH - 0.01, 0, Math.PI / 2);
      const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, c.y1 + c.o.bodyH - 0.02, 24, 1, true, Math.PI * 0.6, Math.PI * 0.8), MSM('#7f1d1d', { side: THREE.DoubleSide, roughness: 0.8 })); CP.at(c.root, cape, 0, (c.y1 + c.o.bodyH) / 2, -0.02);
      const sc = new THREE.Group(); CP.at(sc, CP.cyl(0.012, 0.012, 0.5, '#d4a017', 10, { metalness: 0.85, roughness: 0.25 }), 0, 0.15, 0); CP.at(sc, CP.ball(0.04, '#dc2626', { roughness: 0.15 }), 0, 0.42, 0); CP.at(c.handR, sc, 0, 0, 0.02);
    } },
  // 17 --------------------------------------------------------------- KELUARGA
  nenek: { nama: 'Nek Ijah', topik: 'keluarga, nostalgia', skin: '#d9a37a', heightScale: 0.86,
    head: [[0, 0], [0.16, 0.03], [0.24, 0.14], [0.26, 0.27], [0.23, 0.4], [0.14, 0.5], [0, 0.53]], ears: [0.255, 0.26], hatH: 0.14,
    hair: { hy: 0.36, peak: -0.02, dip: 0.0, color: '#d6d3d1' },
    eyes: { shape: 'dot', gap: 86, rx: 52, brow: 10, browColor: '#a8a29e', wrinkle: true, blush: true }, eyeW: 0.3, eyeY: 0.3,
    mouth: { rest: 'smile', teeth: 'one' }, mouthW: 0.26, mouthY: 0.11,
    shirt: '#a78bfa', sleeve: 'long', pants: '#7c4a2b', skirt: 0.06, shoes: '#78350f',
    shirtDraw(g, w, h) { for (let i = 0; i < 30; i++) { const x = (i * 71) % w, y = (i * 37) % h; g.fillStyle = '#f5f3ff'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } OD.vNeck(g, w, '#d9a37a', 70, 46); g.fillStyle = '#d4a017'; g.beginPath(); g.arc(w / 2, 80, 12, 0, 7); g.fill(); },
    extra(c) {
      CP.at(c.headPivot, CP.ball(0.1, '#d6d3d1', { roughness: 0.9 }), 0, c.H + 0.05, -0.05);
      CP.glasses(c, '#a16207', 'round', 0.008);
      const cane = new THREE.Group(); CP.at(cane, CP.cyl(0.013, 0.013, 0.55, '#78350f'), 0, -0.24, 0.06); CP.at(cane, new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.013, 6, 12, Math.PI), MSM('#78350f')), 0.04, 0.03, 0.06); CP.at(c.handR, cane, 0, 0, 0);
    } },
  // 18 --------------------------------------------------------------- ANAK-ANAK
  bocah: { nama: 'Ucup', topik: 'anak-anak, sekolah', skin: '#e2a777', heightScale: 0.8, legH: 0.16, bodyH: 0.26, pantsH: 0.12, armLen: 0.25,
    head: [[0, 0], [0.18, 0.03], [0.29, 0.15], [0.32, 0.33], [0.28, 0.5], [0.16, 0.62], [0, 0.65]], ears: [0.31, 0.32], hatH: 0.12,
    hair: { hy: 0.5, peak: -0.04, dip: 0.02, color: '#1c1917' },
    eyes: { shape: 'round', gap: 120, rx: 72, brow: 12, freckles: true }, eyeW: 0.4, eyeY: 0.34,
    mouth: { rest: 'smile', teeth: 'missing' }, mouthW: 0.3, mouthY: 0.12,
    shirt: '#ffffff', sleeve: 'short', pants: '#b91c1c', legs: 'skin', shoes: '#0a0a0a',
    shirtDraw(g, w, h) { OD.vNeck(g, w, '#e2a777', 40, 34); OD.buttons(g, w / 2, 70, 3, 44, '#9ca3af'); g.fillStyle = '#b91c1c'; g.fillRect(w / 2 + 50, 70, 44, 14); },
    extra(c) {
      const cap = CP.dome(0.31, '#dc2626', { roughness: 0.5 }); cap.scale.set(1, 0.55, 0.85); CP.at(c.headPivot, cap, 0, c.H - 0.12, 0);
      const brim = CP.cyl(0.17, 0.17, 0.015, '#dc2626', 24); brim.scale.set(1, 1, 0.6); CP.at(c.headPivot, brim, 0, c.H - 0.1, -0.33, -0.15);
      const bag = CP.box(0.26, 0.28, 0.12, '#2563eb', { roughness: 0.6 }); CP.at(c.root, bag, 0, c.bodyY + 0.02, -c.o.bodyR - 0.06);
      for (const s of [-1, 1]) CP.at(c.root, CP.box(0.02, 0.26, 0.02, '#1d4ed8'), s * 0.08, c.bodyY + 0.02, c.o.bodyR * 0.75, 0.15);
      CP.at(c.handR, CP.ring(0.035, 0.012, '#f472b6'), 0, -0.02, 0.04);                                       // lollipop ring candy
    } },
  // 19 --------------------------------------------------------------- HOROR
  pocong: { nama: 'Pocong Poci', topik: 'horor, misteri', skin: '#f1efe8', headColor: '#f1efe8', shroud: true,
    head: [[0, 0], [0.2, 0.03], [0.27, 0.2], [0.25, 0.42], [0.17, 0.62], [0.07, 0.8], [0, 0.86]], hatH: 0.12,
    eyes: { shape: 'round', gap: 90, rx: 62, pupil: 0.22, brow: 10, bags: true, skin: '#cdd5c4' }, eyeW: 0.3, eyeY: 0.46,
    mouth: { rest: 'frown', teeth: 'fangs' }, mouthW: 0.22, mouthY: 0.2,
    shirt: '#f1efe8', bodyR: 0.17, legH: 0.24, bodyH: 0.34,
    shirtDraw(g, w, h) { g.strokeStyle = 'rgba(120,110,90,.35)'; g.lineWidth = 4; for (let y = 10; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 14, w * 0.7, y - 14, w, y); g.stroke(); } },
    extra(c) {
      const face = markSkipNormal(new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshBasicMaterial({ color: '#cdd5c4' }))); face.scale.set(1, 1.35, 1); face.renderOrder = 4; CP.at(c.headPivot, face, 0, 0.36, C_FRONT + 0.002);
      const knot = CP.ball(0.06, '#f1efe8', { roughness: 0.95 }); CP.at(c.headPivot, knot, 0, c.H + 0.02, 0);
      for (const s of [-1, 1]) CP.at(c.headPivot, new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), MSM('#f1efe8', { roughness: 0.95 })), s * 0.07, c.H + 0.08, 0, 0, 0, -s * 0.7);
      for (const y of [0.25, 0.5]) { const r = CP.ring(0.17, 0.012, '#d6d0c0'); CP.at(c.root, r, 0, y, 0, Math.PI / 2); }
      CP.at(c.root, CP.ball(0.07, '#f1efe8', { roughness: 0.95 }), 0, 0.03, 0.0);
    } },
  // 20 --------------------------------------------------------------- LUAR ANGKASA
  alien: { nama: 'Zorg', topik: 'luar angkasa, teknologi', skin: '#7ed957',
    head: [[0, 0], [0.08, 0.01], [0.16, 0.12], [0.3, 0.42], [0.36, 0.62], [0.3, 0.78], [0.15, 0.86], [0, 0.88]], hatH: 0.3,
    eyes: { shape: 'alien', gap: 126, rx: 84, ry: 120, noBrow: true }, eyeW: 0.42, eyeY: 0.56,
    mouth: { rest: 'smile' }, mouthW: 0.14, mouthY: 0.16,
    shirt: '#c0c7d0', sleeve: 'long', pants: '#c0c7d0', shoes: '#64748b', gloves: '#7ed957',
    shirtDraw(g, w, h) { g.fillStyle = '#7c3aed'; g.beginPath(); g.arc(w / 2, 90, 34, 0, 7); g.fill(); g.strokeStyle = '#facc15'; g.lineWidth = 8; g.beginPath(); g.ellipse(w / 2, 90, 52, 18, -0.3, 0, 7); g.stroke(); OD.stripesH(g, w, h - 26, 14, '#64748b'); },
    extra(c) {
      for (const s of [-1, 1]) { const ant = new THREE.Group(); CP.at(ant, CP.cyl(0.01, 0.01, 0.24, '#5fbf3a'), 0, 0.12, 0); CP.at(ant, CP.ball(0.04, '#fde047', { emissive: '#facc15', emissiveIntensity: 0.8 }), 0, 0.26, 0); CP.at(c.headPivot, ant, s * 0.14, c.H - 0.04, 0, 0, 0, -s * 0.35); }
      const gun = new THREE.Group(); CP.at(gun, CP.box(0.05, 0.08, 0.14, '#7c3aed'), 0, 0, 0.05); CP.at(gun, CP.cyl(0.02, 0.03, 0.08, '#f472b6', 12, { emissive: '#ec4899', emissiveIntensity: 0.6 }), 0, 0.02, 0.15, Math.PI / 2); CP.at(c.handR, gun, 0, -0.03, 0.02);
    } },
};
for (const k in CAST_SPECS) CAST_SPECS[k].rig = k;
function castList() { return Object.keys(CAST_SPECS).map(k => ({ rig: k, nama: CAST_SPECS[k].nama, topik: CAST_SPECS[k].topik })); }
