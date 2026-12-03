// Automatic framing QA. Samples every shot (start, every 0.5 s, end) and runs window.__qa(t):
// focus subjects cropped / off-frame / hidden / occluded / under HUD or caption band, camera outside set.
// Usage: node qa_framing.js <build> [report.json]     exit 1 if any FAIL (fix the shot, re-run).
const fs = require('fs'); const { openEpisode } = require('./lib_page');
(async () => {
  const [,, build, out] = process.argv;
  const ep = await openEpisode(build, { dpr: 1 }); const { page } = ep;
  const shots = await page.evaluate(() => window.__SHOTS);
  const rows = [];
  for (const s of shots) {
    const ts = []; for (let t = s.t0 + 0.12; t < s.t1 - 0.1; t += 0.5) ts.push(t); ts.push(Math.max(s.t0 + 0.05, s.t1 - 0.12));
    for (const t of ts) rows.push(await page.evaluate((t) => window.__qa(t), t));
  }
  let fails = 0, warns = 0; const byShot = {};
  for (const s of shots) { const d = s.t1 - s.t0; if (d > 7.5) { console.log(`shot ${String(s.i).padStart(2)} [${s.set}] WARN LONG_SHOT: ${d.toFixed(1)}s (target <= 6 s, split at [seg, 0.5])`); warns++; } if (d < 0.8) { console.log(`shot ${String(s.i).padStart(2)} [${s.set}] FAIL FLASH_SHOT: ${d.toFixed(2)}s is unreadable`); fails++; } }
  for (const r of rows) for (const is of r.issues) {
    const k = `shot ${String(r.shot).padStart(2)} [${r.set}] ${is.level} ${is.code}: ${is.msg.replace(/\(\d+\/5 rays\)|\d+%/g, '').trim()}`;
    (byShot[k] = byShot[k] || []).push(r.t); is.level === 'FAIL' ? fails++ : warns++;
  }
  for (const k of Object.keys(byShot)) console.log(`${k}  @ ${byShot[k].slice(0, 6).join(', ')}${byShot[k].length > 6 ? ' …' : ''}`);
  if (ep.errors.length) { console.log('PAGE ERRORS:\n' + ep.errors.join('\n')); fails++; }
  console.log(`\nframing QA: ${rows.length} samples, ${shots.length} shots -> ${fails} FAIL, ${warns} WARN  => ${fails ? 'FAIL' : 'PASS'}`);
  if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
  await ep.close(); process.exit(fails ? 1 : 0);
})();
