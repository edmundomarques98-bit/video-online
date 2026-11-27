// Renderiza um elemento 3D (elementos/<nome>.html) com fundo transparente.
// Uso: node render-el.js caminhao [--frames 0.5,1.5]   -> output/el-<nome>/ (PNGs com alfa) + <nome>.mov (ProRes 4444) + prévia
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = __dirname, FPS = 30;
const name = process.argv[2]; const args = process.argv.slice(3); const fi = args.indexOf('--frames');
const types = { '.html':'text/html', '.js':'text/javascript', '.png':'image/png', '.jpg':'image/jpeg', '.woff2':'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
(async () => {
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: Number(process.env.H || 1080) }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('[page]', m.text())); page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto(`http://localhost:${port}/elementos/${name}.html`);
  await page.waitForFunction(() => window.readyFlag === true, null, { timeout: 60000 });
  const out = path.join(ROOT, 'output', 'el-' + name); fs.mkdirSync(out, { recursive: true });
  const times = fi >= 0 ? args[fi + 1].split(',').map(Number) : null;
  const dur = await page.evaluate(() => window.DURATION);
  const FROM = Number(process.env.FROM || 0), TO = process.env.TO ? Number(process.env.TO) : Math.round(dur * FPS);
  const list = times || Array.from({ length: TO - FROM }, (_, i) => (i + FROM) / FPS);
  for (let i = 0; i < list.length; i++) {
    await page.evaluate(t => window.seek(t), list[i]);
    await page.screenshot({ path: path.join(out, times ? `p${list[i].toFixed(2)}.png` : `f${String(i + (times ? 0 : FROM)).padStart(4, '0')}.png`), omitBackground: true });
  }
  await browser.close(); srv.close();
  if (!times && !process.env.SO_PNG) {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(out, 'f%04d.png'), '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', path.join(ROOT, 'output', name + '.mov')]);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=0x0b0803:s=1080x1080:r=${FPS}`, '-framerate', String(FPS), '-i', path.join(out, 'f%04d.png'),
      '-filter_complex', '[0][1]overlay=shortest=1,format=yuv420p', '-c:v', 'libx264', '-crf', '18', path.join(ROOT, 'output', name + '-previa.mp4')]);
  }
  console.log('OK', out);
})();
