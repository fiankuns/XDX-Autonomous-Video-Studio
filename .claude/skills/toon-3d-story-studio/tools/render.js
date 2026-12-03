// Usage:
//   node render.js <build> stills <outDir> 1.0,2.5,...      PNG per time
//   node render.js <build> shots  <outDir>                  one PNG at the middle of every shot (storyboard check)
//   node render.js <build> frames <outDir> <f0> <f1> [fps]  frame sequence f_00000.png (use render_parallel.sh)
//   node render.js <build> cues   <out.json>                SFX cue list + duration
const fs = require('fs'); const { openEpisode } = require('./lib_page');
(async () => {
  const [,, build, mode, out, a, b, fpsArg] = process.argv;
  const ep = await openEpisode(build, { dpr: mode === 'shots' ? 1 : 2 }); const { page } = ep;
  if (mode === 'cues') { fs.writeFileSync(out, JSON.stringify(await page.evaluate(() => window.__CUES), null, 1)); await ep.close(); return; }
  fs.mkdirSync(out, { recursive: true });
  const fps = Number(fpsArg || 30); let jobs = [];
  if (mode === 'stills') jobs = a.split(',').map(Number).map(t => [t, `s_${t.toFixed(2)}.png`]);
  else if (mode === 'shots') jobs = (await page.evaluate(() => window.__SHOTS)).map(s => [(s.t0 + s.t1) / 2, `shot_${String(s.i).padStart(2, '0')}.png`]);
  else for (let f = Number(a); f < Number(b); f++) jobs.push([f / fps, `f_${String(f).padStart(5, '0')}.png`]);
  const t0 = Date.now();
  for (let i = 0; i < jobs.length; i++) {
    await page.evaluate((t) => window.renderAt(t), jobs[i][0]);
    await page.screenshot({ path: `${out}/${jobs[i][1]}` });
    if (i % 60 === 0) console.log(`${mode} ${i}/${jobs.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  if (ep.errors.length) { console.log('PAGE ERRORS:\n' + ep.errors.slice(0, 10).join('\n')); }
  await ep.close();
  if (ep.errors.length) process.exit(3);
})();
