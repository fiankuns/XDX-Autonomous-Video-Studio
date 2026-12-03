// Shared: serve a build dir with a built-in static server (no external http.server to die)
// and open episode.html in headless Chromium (swiftshader WebGL).
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.wasm': 'application/wasm' };
function serve(root) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/episode.html';
      const f = path.join(root, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
      fs.readFile(f, (e, buf) => { if (e) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); rsp.end(buf); });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
async function openEpisode(buildDir, { dpr = 2, segJson = process.env.SEG_JSON } = {}) {
  const srv = await serve(path.resolve(buildDir));
  // TOON_GPU=1 -> use the real GPU (fast on a desktop PC); default = SwiftShader software WebGL (works everywhere, slower)
  const args = process.env.TOON_GPU === '1' ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  const browser = await chromium.launch({ args, headless: true });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: dpr });
  if (segJson) await page.addInitScript(`window.__SEG = ${fs.readFileSync(segJson, 'utf8')};`);
  const errors = []; page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${srv.address().port}/episode.html?render=1`);
  try { await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 }); }
  catch (e) { console.error('PAGE NOT READY. Errors:\n' + errors.join('\n')); await browser.close(); srv.close(); process.exit(2); }
  await page.evaluate(() => document.fonts.ready);
  return { page, errors, async close() { await browser.close(); srv.close(); } };
}
module.exports = { openEpisode };
