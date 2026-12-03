const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [,, mode, outDir, a, b, fpsArg] = process.argv;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  if (process.env.SEG_JSON) await page.addInitScript(`window.__SEG = ${fs.readFileSync(process.env.SEG_JSON, 'utf8')};`);
  const errs = []; page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push(String(e)));
  await page.goto('http://127.0.0.1:8765/episode.html?render=1');
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 }).catch(e => console.log('notready', errs));
  await page.evaluate(() => document.fonts.ready);
  fs.mkdirSync(outDir, { recursive: true });
  let times = [];
  if (mode === 'stills') times = a.split(',').map(Number);
  else { const fps = Number(fpsArg || 30); for (let f = Number(a); f < Number(b); f++) times.push(f / fps); }
  const t0 = Date.now();
  for (let i = 0; i < times.length; i++) {
    const t = times[i];
    await page.evaluate((t) => window.renderAt(t), t);
    const name = mode === 'stills' ? `s_${t.toFixed(2)}.png` : `f_${String(Math.round(t * Number(fpsArg || 30))).padStart(5, '0')}.png`;
    await page.screenshot({ path: `${outDir}/${name}` });
    if (i % 60 === 0) console.log(i, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  if (errs.length) console.log('ERRORS:', errs.slice(0, 10));
  await browser.close();
})();
