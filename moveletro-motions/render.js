// Uso: node render.js hoje|horario [--frames 1,2,3]
// Renderiza motion.html?v=<versão> quadro a quadro e junta com a locução (audio/<versão>.mp3, começando em 0,5 s).
const { chromium } = require('playwright') ;
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
const FPS = 30, W = 1080, H = 1920, v = process.argv[2] || 'hoje';
const args = process.argv.slice(3), fi = args.indexOf('--frames');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'motion.html') + '?v=' + v);
  await page.evaluate(() => window.ready);
  if (fi >= 0) {
    const dir = path.join(__dirname, 'output', 'preview-' + v); fs.mkdirSync(dir, { recursive: true });
    for (const t of args[fi + 1].split(',').map(Number)) { await page.evaluate(t => window.seek(t), t); await page.screenshot({ path: path.join(dir, `t${t.toFixed(2)}.png`) }); }
    return browser.close();
  }
  const dur = await page.evaluate(() => window.DURATION), total = Math.round(dur * FPS);
  const silent = path.join(__dirname, 'output', `_${v}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < total; i++) { await page.evaluate(t => window.seek(t), i / FPS); const b = await page.screenshot({ type: 'png' }); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  const vo = path.join(__dirname, 'audio', v + '.mp3'), out = path.join(__dirname, 'output', `moveletro-${v}.mp4`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', vo, '-filter_complex',
    `[1:a]aresample=48000,adelay=500|500,apad,atrim=0:${dur},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);
  fs.unlinkSync(silent); console.log('OK ->', out);
})();
