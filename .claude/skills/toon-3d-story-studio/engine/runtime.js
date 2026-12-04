
// ============================================================
// RUNTIME — generic director. Reads the episode's EP object:
//   EP = {
//     title: 'EP 01 · JUDUL',           // top-left badge
//     hud: false,                       // optional: hide top bar + info panel entirely
//     tail: 1.35,                       // seconds held after the last narration line
//     sets: { NAME: { badge: 'LABEL', update(t, sh) { ...; return shake } } },
//     shots: [ { set, at:[seg,u], keys:[[seg,u,[x,y,z],[lx,ly,lz],ease?],...],
//                focus:['subject', ['subject2',[seg,u],[seg,u]] ] } ],   // 2nd form = only inside that window
//     key form B (preferred): [seg, u, AUTO(['subject',...], {from, mode, pad, dist, lift}), ease?]  -> self-framing camera;
//     a shot whose keys are AUTO gets focus = those subjects automatically.
//     cues: { name: [times...] },        // extra SFX cues (whoosh at each cut is automatic)
//   }
// Provides: captions (karaoke, real spaces), HUD + stamp helpers, camera (eased keys + fov creep +
// handheld + shake), set switching, LIFE tickers, window.renderAt / __CUES / __qa / __DURATION.
// ============================================================
const DURATION = SEG[SEG.length - 1].e + (EP.tail ?? 1.35);
window.__DURATION = DURATION;

// ---------- karaoke captions: 3-word cards, never a 1-word orphan ----------
const SUB_CARDS = [];
for (const seg of SEG) {
  const words = seg.text.split(/\s+/).filter(Boolean);
  const totalChars = words.reduce((a, w) => a + w.length + 1, 0);
  let cursor = seg.s;
  const wt = seg.words && seg.words.length === words.length ? seg.words.map((w, i) => ({ w: words[i], s: w.s, e: w.e }))
    : words.map(w => { const d = (seg.e - seg.s) * ((w.length + 1) / totalChars); const o = { w, s: cursor, e: cursor + d }; cursor += d; return o; });
  for (let i = 0; i < wt.length; i += 3) {
    let chunk = wt.slice(i, i + 3);
    if (wt.length - (i + 3) === 1) { chunk = wt.slice(i, i + 4); i += 1; }
    SUB_CARDS.push({ s: chunk[0].s, e: chunk[chunk.length - 1].e, words: chunk });
  }
}

// ---------- HUD + stamp (call from set updates; both reset every frame) ----------
const $ = (id) => document.getElementById(id);
const hud = $('science-hud'), stampEl = $('stamp'), subText = $('sub-text');
let HUD_ON = 0;
function setHud(op, pill, metric, val, bar = 50) {
  if (typeof HUD_OFF !== 'undefined' && HUD_OFF) { HUD_ON = 0; return; }
  HUD_ON = op; hud.style.opacity = op; hud.style.transform = `translateY(${(1 - op) * -10}px)`;
  if (op > 0) { $('hud-pill').textContent = pill; $('hud-metric').textContent = metric; $('hud-val').textContent = val; $('bar-fill').style.width = clamp(bar / 100) * 100 + '%'; }
}
function setStamp(t, a, b, text) {
  const o = bump(t, a, b, 0.1); if (o <= 0) return;
  stampEl.style.opacity = o; $('stamp-text').textContent = text;
  stampEl.style.transform = `scale(${1 + Math.max(0, 0.6 - (t - a) * 4)}) rotate(-8deg)`;
}
$('ep-title').textContent = EP.title || '';
// EP.hud === false: no top bar and no info panel at all (clean frame; setHud becomes a no-op).
const HUD_OFF = EP.hud === false;
if (HUD_OFF) { $('top-bar').style.display = 'none'; hud.style.display = 'none'; }

// ---------- shots ----------
const SH = EP.shots;
SH.forEach((s, i) => {
  s.i = i; s.t0 = S(s.at[0], s.at[1]);
  s.K = s.keys.map(k => k[2] && k[2].auto ? { t: S(k[0], k[1]), auto: k[2], ease: k[3] } : { t: S(k[0], k[1]), pos: k[2], look: k[3], ease: k[4] });
  s.autoFocus = !s.focus;
  if (!SETS[s.set]) console.error(`shot ${i}: unknown set ${s.set}`);
});
for (let i = 1; i < SH.length; i++) if (SH[i].t0 < SH[i - 1].t0) console.error(`shot ${i} starts before shot ${i - 1}`);
function shotAt(t) { let s = SH[0]; for (const x of SH) if (t >= x.t0) s = x; return s; }
// subjects an AUTO move is responsible for at time t: shared by both keys, else those of the nearest key
function autoFocusAt(sh, t) {
  const K = sh.K; let a = K[0], b = K[K.length - 1], u = 1;
  if (t <= K[0].t) { a = b = K[0]; u = 0; } else for (let i = 0; i < K.length - 1; i++) if (t >= K[i].t && t <= K[i + 1].t) { a = K[i]; b = K[i + 1]; u = (t - a.t) / Math.max(1e-3, b.t - a.t); break; }
  const na = a.auto ? a.auto.names : null, nb = b.auto ? b.auto.names : null;
  if (na && nb) { const both = na.filter(n => nb.includes(n)); return both.length ? both : (u < 0.5 ? na : nb); }
  return (u < 0.5 ? na : nb) || [];
}
function camFor(sh, t) {
  const K = sh.K; let a = K[0], b = K[K.length - 1], u = 1;
  if (t <= K[0].t) { a = b = K[0]; u = 0; }
  else for (let i = 0; i < K.length - 1; i++) if (t >= K[i].t && t <= K[i + 1].t) { a = K[i]; b = K[i + 1]; u = (t - a.t) / Math.max(1e-3, b.t - a.t); break; }
  const e = M[b.ease || 'smooth'](u);
  const A = a.auto ? solveFrame(a.auto, sh.set) : a, Bk = b === a ? A : b.auto ? solveFrame(b.auto, sh.set) : b;
  return { pos: A.pos.map((v, i) => lerp(v, Bk.pos[i], e)), look: A.look.map((v, i) => lerp(v, Bk.look[i], e)) };
}

// ---------- SFX cues ----------
window.__CUES = Object.assign({ whoosh: SH.slice(1).map(s => +s.t0.toFixed(2)), click: [0.05] }, EP.cues || {}, { duration: DURATION });
if (EP.cues && EP.cues.whoosh) window.__CUES.whoosh = SH.slice(1).map(s => +s.t0.toFixed(2)).concat(EP.cues.whoosh);

// ---------- per-frame ----------
function updateScene(t) {
  const sh = shotAt(t);
  for (const k in SETS) SETS[k].visible = k === sh.set;
  $('scene-badge').textContent = (EP.sets[sh.set] && EP.sets[sh.set].badge) || sh.set;
  setHud(0); stampEl.style.opacity = 0;
  CHARS.forEach(c => c.rest());
  let shake = 0;
  const su = EP.sets[sh.set] && EP.sets[sh.set].update;
  if (su) shake = su(t, sh) || 0;
  if (EP.update) shake = Math.max(shake, EP.update(t, sh) || 0);
  LIFE.forEach(f => f(t));
  const c = camFor(sh, t);
  camera.fov = 52 * (1 - 0.0027 * (t - sh.t0)); camera.updateProjectionMatrix();
  const hx = Math.sin(t * 1.31) * 0.012 + Math.sin(t * 2.7) * 0.006, hy = Math.sin(t * 1.73 + 1) * 0.01;
  const sk = shake * (Math.sin(t * 61) * 0.05 + Math.sin(t * 47) * 0.03);
  camera.position.set(c.pos[0] + hx + sk, c.pos[1] + hy + sk * 0.6, c.pos[2]);
  camera.lookAt(c.look[0], c.look[1], c.look[2]);
  camera.rotateZ(Math.sin(t * 0.9) * 0.012 + sk * 0.3);
  camera.updateMatrixWorld(true);
  let card = null; for (const cc of SUB_CARDS) if (t >= cc.s - 0.04 && t <= cc.e + 0.14) { card = cc; break; }
  subText.innerHTML = card ? card.words.map(w => `<span class="w${t >= w.s - 0.04 && t <= w.e + 0.05 ? ' hi' : ''}">${w.w}</span>`).join(' ') : '';
  return sh;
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

// ============================================================
// __qa(t) — automatic framing / occlusion / bounds check for the shot's focus subjects.
// Subject kinds (set by reg(name, obj, {kind, key})):  char -> judged on its HEAD (body may be cropped in close-ups),
// prop -> whole object, area -> big set piece (only "is it on screen and not hidden").
// Screen space = 540x960 px. Zones: HUD 0-150 (when HUD visible), captions 595-735.
// ============================================================
const _ray = new THREE.Raycaster(), _v = new THREE.Vector3();
const isShown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const qaMeshes = (root) => { const L = []; root.updateMatrixWorld(true); root.traverse(o => { if (o.isMesh && isShown(o) && !SKIP_NORMAL_MESHES.includes(o) && !(o.material && o.material.visible === false)) L.push(o); }); return L; };
function boxOf(meshes) { const b = new THREE.Box3(); for (const o of meshes) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } return b; }
function toScreen(p) { _v.copy(p).project(camera); return { x: (_v.x + 1) / 2 * 540, y: (1 - _v.y) / 2 * 960, z: _v.z }; }
function belongsTo(o, root) { for (let p = o; p; p = p.parent) if (p === root) return true; return false; }
function blockerName(o, setGroup) { for (let p = o; p && p !== setGroup; p = p.parent) if (p.name) return p.name; const w = o.getWorldPosition(V()); return `${o.geometry ? o.geometry.type.replace('Geometry', '') : o.type}@(${w.x.toFixed(1)},${w.y.toFixed(1)},${w.z.toFixed(1)})`; }
const solid = (h) => isShown(h.object) && !SKIP_NORMAL_MESHES.includes(h.object) && h.object.material && h.object.material.visible !== false && !(h.object.material.transparent && h.object.material.opacity < 0.6);
window.__qa = (t) => {
  const sh = updateScene(t); renderFrame();
  const issues = [], add = (level, code, msg) => issues.push({ level, code, msg });
  const B = BOUNDS[sh.set];
  if (B) { const p = camera.position; for (let i = 0; i < 3; i++) if (p.getComponent(i) < B.min[i] || p.getComponent(i) > B.max[i]) { add('FAIL', 'CAM_OUTSIDE_SET', `camera ${'xyz'[i]}=${p.getComponent(i).toFixed(2)} outside set ${sh.set} walls`); break; } }
  const setGroup = SETS[sh.set];
  const focus = sh.autoFocus ? autoFocusAt(sh, t) : sh.focus || [];
  for (const f of focus) {
    const name = Array.isArray(f) ? f[0] : f;
    if (Array.isArray(f) && (t < S(f[1][0], f[1][1]) || (f[2] && t > S(f[2][0], f[2][1])))) continue;
    const root = REG[name];
    if (!root) { add('FAIL', 'UNKNOWN_SUBJECT', `${name} not registered (use reg())`); continue; }
    if (!isShown(root) || !belongsTo(root, setGroup)) { add('FAIL', 'HIDDEN', `${name} hidden or not in set ${sh.set}`); continue; }
    const kind = root.userData.qaKind || 'prop', key = root.userData.qaKey || root, label = kind === 'char' ? `${name}(head)` : name;
    const meshes = qaMeshes(key); if (!meshes.length) { add('FAIL', 'HIDDEN', `${label} has no visible mesh`); continue; }
    const bb = boxOf(meshes);
    const pts = []; for (let i = 0; i < 8; i++) pts.push(toScreen(V(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)));
    if (kind !== 'area' && pts.some(p => p.z > 1 || p.z < -1)) { add('FAIL', 'TOO_CLOSE', `${label} crosses the camera near plane / behind camera`); continue; }
    const x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)), y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    const cutX = (Math.max(0, -x0) + Math.max(0, x1 - 540)) / w, cutY = (Math.max(0, -y0) + Math.max(0, y1 - 960)) / h;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (x1 < 0 || x0 > 540 || y1 < 0 || y0 > 960 || (kind === 'area' && (cx < 0 || cx > 540 || cy < 0 || cy > 960))) { add('FAIL', 'OFF_FRAME', `${label} off-frame`); continue; }
    if (kind !== 'area') {
      const cut = Math.max(cutX, cutY), lim = kind === 'char' ? [0.10, 0.25] : [0.12, 0.30];
      if (cut > lim[1]) add('FAIL', 'CROPPED', `${label} ${Math.round(cut * 100)}% outside the frame edge`);
      else if (cut > lim[0]) add('WARN', 'CROPPED', `${label} ${Math.round(cut * 100)}% outside the frame edge`);
      if (w * h < 540 * 960 * (kind === 'char' ? 0.002 : 0.004)) add('WARN', 'TOO_SMALL', `${label} tiny on screen (${Math.round(w)}x${Math.round(h)}px)`);
      if (HUD_ON > 0.5 && cy < 160) add('WARN', 'UNDER_HUD', `${label} sits under the HUD band`);
      if (cy > 595 && cy < 735 && h < 160) add('WARN', 'UNDER_CAPTION', `${label} centred in the caption band`);
    }
    // occlusion: rays from the camera to (up to 12) mesh centres of the subject; blocked = something solid is hit first
    const step = Math.max(1, Math.floor(meshes.length / 12)); let seen = 0, blocked = 0; const blockers = {};
    for (let i = 0; i < meshes.length; i += step) {
      const target = meshes[i].getWorldPosition(V()); const sc = toScreen(target);
      if (sc.x < 0 || sc.x > 540 || sc.y < 0 || sc.y > 960 || sc.z > 1) continue;
      const dir = target.clone().sub(camera.position), dist = dir.length(); _ray.set(camera.position, dir.normalize()); _ray.far = dist + 0.3;
      const hit = _ray.intersectObject(setGroup, true).find(solid);
      if (!hit) continue;
      if (belongsTo(hit.object, key) || belongsTo(hit.object, root)) seen++;
      else if (hit.distance < dist - 0.02) { blocked++; const n = blockerName(hit.object, setGroup); blockers[n] = (blockers[n] || 0) + 1; }
    }
    const tot = seen + blocked, frac = tot ? blocked / tot : 0, by = Object.keys(blockers).sort((a, b) => blockers[b] - blockers[a])[0];
    if (tot && frac >= (kind === 'area' ? 0.9 : 0.7)) add('FAIL', 'OCCLUDED', `${label} hidden behind ${by}`);
    else if (tot && frac >= 0.4 && kind !== 'area') add('WARN', 'OCCLUDED', `${label} partly behind ${by}`);
  }
  if (!focus.length && !sh.K.some(k => k.auto)) add('WARN', 'NO_FOCUS', `shot ${sh.i} has no focus subjects (QA cannot check framing)`);
  return { t: +t.toFixed(2), shot: sh.i, set: sh.set, cam: camera.position.toArray().map(v => +v.toFixed(2)), issues };
};

window.renderAt = (t) => { updateScene(t); renderFrame(); return true; };
window.__SHOTS = SH.map(s => ({ i: s.i, set: s.set, t0: s.t0, t1: 0, focus: s.autoFocus ? [...new Set(s.K.filter(k => k.auto).flatMap(k => k.auto.names))] : (s.focus || []).map(f => Array.isArray(f) ? f[0] : f) }));
window.__SHOTS.forEach((s, i, a) => s.t1 = i + 1 < a.length ? a[i + 1].t0 : DURATION);
window.__ready = true;
if (!location.search.includes('render')) {
  const t0 = performance.now();
  (function loop() { requestAnimationFrame(loop); window.renderAt(((performance.now() - t0) / 1000) % DURATION); })();
}
