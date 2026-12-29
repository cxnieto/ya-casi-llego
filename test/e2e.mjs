// Whole games in Chrome: against machines, on one screen, and online between two browsers.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core'), { PeerServer } = await import(process.env.PEER ?? 'peer')
const PEER = 19500 + Math.floor(Math.random() * 300), PORT = PEER + 1000, shots = process.env.SHOTS
PeerServer({ port: PEER, path: '/', host: '127.0.0.1' })
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' }
createServer((q, s) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; try { const file = readFileSync(path.join(import.meta.dirname, '..', f)); s.writeHead(200, { 'content-type': types[f.split('.').pop()] ?? 'text/plain' }).end(file) } catch { s.writeHead(404).end() } }).listen(PORT, '127.0.0.1')
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = []
const open = async (more = '', size = { width: 1366, height: 768 }) => { const p = await (await browser.newContext({ viewport: size, locale: 'es-PA' })).newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); await p.goto(`http://localhost:${PORT}/?peer=${PEER}${more}`); return p }
const shot = (p, n) => shots && p.screenshot({ path: `${shots}/g-${n}.png` })
const step = async (name, f) => { try { await f(); console.log(`ok   ${name}`) } catch (e) { console.log(`FAIL ${name}`, errors); for (const [i, c] of browser.contexts().entries()) await shot(c.pages()[0], `fail${i}`)?.catch(() => {}); await browser.close(); console.log(e.message); process.exit(1) } }
/** Presses whatever can be pressed, like a person in a hurry. */
const hurry = async p => { for (const s of ['#veil:not([hidden]) button', '#mine .row button.big:enabled', '#mine .status.on ~ .row button:enabled', '#mine .card:enabled']) { const b = p.locator(s).first(); if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 800 }).catch(() => {}); return } } }
const finish = async (...pages) => { for (let i = 0; i < 4000; i++) { for (const p of pages) { if (await p.locator('.end').isVisible()) return; await hurry(p) } await pages[0].waitForTimeout(15) } throw new Error('the game does not end') }

await step('the first screen', async () => { const p = await open(); await p.getByRole('heading', { name: '¡Ya casi llego!' }).waitFor(); await p.waitForTimeout(400); await shot(p, 'home'); await p.getByRole('button', { name: 'Cómo se juega' }).click(); await shot(p, 'rules'); await p.context().close() })
await step('plays with a person, slowly', async () => {
  const p = await open(); await p.getByRole('button', { name: /Jugar ahora/ }).click(); await p.locator('#mine .status.on').waitFor({ timeout: 150000 }); await p.waitForTimeout(500); await shot(p, 'table')
  assert.ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 2 && document.documentElement.scrollWidth <= innerWidth), 'it does not fit')
  assert.match(await p.locator('#players li').first().textContent(), new RegExp(`, ${await p.locator('#mine .card').count()} carta`)); while (!await p.getByRole('button', { name: 'Tirar el dado' }).isEnabled({ timeout: 200 }).catch(() => false)) { await hurry(p); await p.waitForTimeout(200) } await p.getByRole('button', { name: 'Tirar el dado' }).click(); await p.locator('#log li').filter({ hasText: 'sacó' }).first().waitFor(); await p.waitForTimeout(2500); await shot(p, 'moved'); await p.context().close()
})
await step('a whole game against machines', async () => { const p = await open('&fast'); await p.getByRole('button', { name: /Jugar ahora/ }).click(); await finish(p); await shot(p, 'end'); await p.getByRole('button', { name: 'Jugar otra vez' }).click(); await p.locator('#mine .card').first().waitFor(); await p.context().close() })
await step('the other two maps, and the postcards that they leave', async () => {
  for (const [name, goal] of [['Todo Panamá', /Yaviza/], ['La ruta del oro', /Portobelo/]]) {
    const p = await open('&fast'); await p.getByRole('button', { name }).click(); await p.getByRole('button', { name: 'Cómo se juega' }).click(); assert.equal(await p.locator(".signs p").count(), 12); await p.locator('dialog .x').click()
    await p.getByRole('button', { name: /Jugar ahora/ }).click(); await finish(p); assert.match(await p.locator('#log').textContent(), goal); await p.locator('dialog').getByRole('button', { name: 'Salir' }).click()
    await p.evaluate(() => localStorage.setItem('ycl-album', JSON.stringify(['baru', 'ferias', 'nothing']))); await p.reload(); await p.locator('body[data-ready]').waitFor({ timeout: 90000 }); await p.getByRole('button', { name: 'Álbum (2/43)' }).click(); await p.locator('dialog[open] .album').waitFor(); assert.equal(await p.locator('.postcard').count(), 2); assert.equal(await p.locator('.missing').count(), 41); await p.context().close()
  }
})
await step('a whole game on one screen, without showing the hand of the other', async () => {
  const p = await open('&fast'); await p.getByRole('button', { name: /En esta pantalla/ }).click(); await p.getByRole('button', { name: 'Empezar' }).click(); await p.getByText('Pásale el equipo a').waitFor(); assert.equal(await p.locator('#mine .card').count(), 0); await finish(p); await p.context().close()
})
await step('on a phone', async () => { const p = await open('', { width: 390, height: 844 }); await p.waitForTimeout(300); await shot(p, 'phone-home'); await p.getByRole('button', { name: /Jugar ahora/ }).click(); await p.locator('#mine .status.on').waitFor({ timeout: 150000 }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(p, 'phone'); await p.context().close() })
await step('a hand of nine cards leaves the buttons free', async () => {
  for (const [width, height] of [[1024, 700], [1280, 720], [1366, 768], [1920, 1080], [390, 844], [844, 390]]) {
    const p = await open('&fast', { width, height }); await p.getByRole('button', { name: /Jugar ahora/ }).click(); await p.locator('#mine .card').first().waitFor()
    const covered = await p.evaluate(() => { const box = document.querySelector('.cards'); while (box.children.length < 9) box.append(box.firstChild.cloneNode(true)); while (box.children.length > 9) box.lastChild.remove(); box.style.setProperty('--count', 9); [...box.children].forEach((c, i) => c.style.setProperty('--f', i - 4)); const r = document.querySelector('#mine .row button').getBoundingClientRect(); return [0.05, 0.5, 0.95].filter(f => document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2)?.closest('.card')).length + (r.right > innerWidth + 1 ? 10 : 0) })
    await shot(p, `nine-${width}`); assert.equal(covered, 0, `covered at ${width}`); await p.context().close()
  }
})
await step('online: a room, a guest, a machine, and one that leaves', async () => {
  const a = await open('&fast'), b = await open('&fast'); await a.getByLabel('Tu nombre').fill('Ana'); await b.getByLabel('Tu nombre').fill('<b>Beto</b>')
  await a.getByRole('button', { name: 'La ruta del oro' }).click(); await a.getByRole('button', { name: /Jugar en línea/ }).click(); await a.getByRole('button', { name: 'Crear sala' }).click(); const code = await a.locator('b.code').textContent(); assert.match(code, /^[A-Z]{5}$/)
  await b.getByRole('button', { name: /Jugar en línea/ }).click(); await b.getByLabel('Código').fill(code.toLowerCase()); await b.getByRole('button', { name: 'Entrar' }).click(); await b.getByText('Esperando a que').waitFor(); await b.locator('dialog').getByText('La ruta del oro').waitFor(); await a.getByText('<b>Beto</b>').waitFor()
  await a.getByRole('button', { name: 'Agregar máquina' }).click(); await shot(a, 'room'); await a.getByRole('button', { name: 'Empezar' }).click(); await b.locator('#mine .card').first().waitFor(); assert.equal(await b.locator('#players li').count(), 3)
  const late = await open('&fast'); await late.getByRole('button', { name: /Jugar en línea/ }).click(); await late.getByLabel('Código').fill(code); await late.getByRole('button', { name: 'Entrar' }).click(); await late.getByText('llena o ya empezó').waitFor(); await late.context().close()
  await finish(a, b); await b.locator('.end').waitFor(); await a.getByRole('button', { name: 'Jugar otra vez' }).click(); await b.locator('.end').waitFor({ state: 'hidden' }); await b.locator('#mine .card').first().waitFor()
  await b.context().close(); await finish(a)
})
await step('the link of a room opens it', async () => { const p = await open('&sala=ABCDE'); assert.equal(await p.getByLabel('Código').inputValue(), 'ABCDE'); await p.getByRole('button', { name: 'Entrar' }).click(); await p.getByText('No encuentro esa sala').waitFor({ timeout: 30000 }) })
await step('no errors', async () => assert.deepEqual(errors, []))
await browser.close(); process.exit(0)
