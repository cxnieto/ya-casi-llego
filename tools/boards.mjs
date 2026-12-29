// Takes the photos of the three maps: the small ones of the menu and the ones for computers without 3D.
//   CHROME=/path/to/chrome PLAYWRIGHT=playwright-core node tools/boards.mjs   (needs cwebp)
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core'), root = path.join(import.meta.dirname, '..'), types = { html: 'text/html', js: 'text/javascript' }
const server = createServer((q, s) => { const f = q.url.slice(1); if (f === 'blank') return s.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><body style="margin:0"><canvas></canvas>'); try { const file = readFileSync(path.join(root, f)); s.writeHead(200, { 'content-type': types[f.split('.').pop()] ?? 'text/plain' }).end(file) } catch { s.writeHead(404).end() } }).listen(0, '127.0.0.1')
await new Promise(done => server.once('listening', done))
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const id of ['ciudad', 'pais', 'oro']) for (const [name, w, h] of [['board', 1100, 1100], ['map', 708, 444]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } }); await page.goto(`http://127.0.0.1:${server.address().port}/blank`)
  const [photo, spots] = await page.evaluate(async ([id, w, h, n]) => {
    const m = await import('/stage.js'); await m.load('/models.glb')
    const canvas = document.querySelector('canvas'), stage = m.createStage(canvas, { calm: true }); canvas.style.cssText = `width:${w}px;height:${h}px`
    stage.world(id, []); stage.size(w, h); stage.start([], []); stage.view(true); stage.hour = 0.4; for (let i = 0; i < 4; i++) stage.frame(0.3)
    return [canvas.toDataURL('image/png'), Array.from({ length: n + 1 }, (_, i) => { const p = stage.where(0, i); return [+((p.x / w) * 100).toFixed(2), +((p.y / h) * 100).toFixed(2)] })]
  }, [id, w, h, { ciudad: 99, pais: 80, oro: 70 }[id]])
  writeFileSync(`/tmp/${name}-${id}.png`, Buffer.from(photo.split(',')[1], 'base64')); execFileSync('cwebp', ['-quiet', '-q', '82', ...(name === 'map' ? ['-resize', '354', '222'] : []), `/tmp/${name}-${id}.png`, '-o', path.join(root, 'art', `${name}-${id}.webp`)])
  if (name === 'board') writeFileSync(path.join(root, 'art', `board-${id}.json`), JSON.stringify(spots))
  await page.close()
}
await browser.close(); server.close()
