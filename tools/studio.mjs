// Takes the pictures of the cards and the faces: node studio.mjs (needs Chrome and playwright-core; cwebp makes them small).
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import path from 'node:path'
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core'), here = import.meta.dirname, tmp = mkdtempSync('/tmp/studio-')
const out = await build({ entryPoints: [path.join(here, '../src/studio.js')], bundle: true, format: 'iife', globalName: 'studio', write: false, nodePaths: [path.join(here, 'node_modules')] })
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await browser.newPage()
page.on('pageerror', e => console.log(e.message)); await page.setContent('<body></body>'); await page.addScriptTag({ content: out.outputFiles[0].text })
for (const name of process.argv.slice(2).length ? process.argv.slice(2) : await page.evaluate('studio.all')) { const url = await page.evaluate(n => studio.shoot(n, 880), name), png = path.join(tmp, `${name}.png`); writeFileSync(png, Buffer.from(url.split(',')[1], 'base64')); const s = name.startsWith('face') ? '200' : '440'; execFileSync('cwebp', ['-quiet', '-q', '86', '-resize', s, s, png, '-o', path.join(here, `../art/${name}.webp`)]) }
await browser.close()
