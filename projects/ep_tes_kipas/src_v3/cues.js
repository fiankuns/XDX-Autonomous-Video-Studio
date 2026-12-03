const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await b.newPage({ viewport: { width: 540, height: 960 } }); await p.goto('http://127.0.0.1:8765/episode.html?render=1');
 await p.waitForFunction(() => window.__ready === true); console.log(JSON.stringify(await p.evaluate(() => window.__CUES))); await b.close(); })();
