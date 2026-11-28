// Uso: node render.js [--frames 5,14,20]
// Renderiza legenda.html (fundo transparente) e compõe sobre o vídeo: legenda, logo, destaques e promoção.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), FPS = 30, HERE = __dirname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const args = process.argv.slice(2), fi = args.indexOf('--frames');
const LAYER = process.env.LAYER || 'all';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto(`http://localhost:${srv.address().port}/mantamix/edicao.html`);
  await p.waitForFunction(() => window.readyFlag === true);
  const dir = path.join(HERE, 'output', (fi >= 0 ? 'preview' : 'camada') + (LAYER === 'all' ? '' : '-' + LAYER)); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const dur = await p.evaluate(() => window.DURATION);
  const list = fi >= 0 ? args[fi + 1].split(',').map(Number) : Array.from({ length: Math.round(dur * FPS) }, (_, i) => i / FPS);
  for (let i = 0; i < list.length; i++) { await p.evaluate(t => window.seek(t), list[i]);
    await p.screenshot({ path: path.join(dir, fi >= 0 ? `p${list[i].toFixed(2)}.png` : `f${String(i).padStart(4, '0')}.png`), omitBackground: true }); }
  await b.close(); srv.close();
  const V = path.join(HERE, 'bruto', 'edit.mov');
  if (LAYER !== 'all') { console.log('OK camada', LAYER); return; }
  if (fi >= 0) { for (const t of list) execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(Math.min(t, 65.3)), '-i', V, '-i', path.join(dir, `p${t.toFixed(2)}.png`), '-filter_complex', '[0][1]overlay', '-frames:v', '1', path.join(dir, `c${t.toFixed(2)}.jpg`)]); return; }
  const out = path.join(HERE, 'output', 'amecon-black-saturday-rejuntamix.mp4');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', V, '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png'), '-filter_complex',
    `[0:v]tpad=stop_mode=clone:stop_duration=2,fps=30[v0];[v0][1:v]overlay=0:0:eof_action=pass,format=yuv420p[v];` +
    `[0:a]aresample=48000,afade=t=out:st=39.2:d=0.7,apad=whole_dur=${dur},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]`,
    '-map', '[v]', '-map', '[a]', '-t', String(dur), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '12M', '-bufsize', '24M', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);
  console.log('OK ->', out);
})();
