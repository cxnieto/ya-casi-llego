import test from 'node:test'
import assert from 'node:assert/strict'

class Wire {
  heard = {}
  on(what, f) { (this.heard[what] ??= []).push(f) }
  off(what, f) { this.heard[what] = this.heard[what].filter(g => g !== f) }
  emit(what, x) { for (const f of this.heard[what] ?? []) f(x) }
}
let peer
globalThis.location = { hostname: 'x', search: '' }
globalThis.window = globalThis
globalThis.Peer = class extends Wire {
  constructor() { super(); peer = this }
  connect() { this.line = Object.assign(new Wire(), { open: true, sent: [], send(d) { this.sent.push(d) } }); return this.line }
  destroy() { this.destroyed = true }
}
const { join } = await import('../net.js')
const start = () => { const joined = join('ABCDE', { name: 'Ana' }, { message() {}, closed() {} }); return new Promise(r => setImmediate(() => { peer.emit('open'); r(joined.catch(e => e)) })) }

test('losing the meeting service does not end a game that already began', async () => {
  const joining = start(); await new Promise(r => setImmediate(r)); await new Promise(r => setImmediate(r)); peer.line.emit('open')
  const room = await joining
  peer.emit('error', new Error('network'))
  assert.equal(peer.destroyed, undefined)
  room.send({ move: 1 })
  assert.deepEqual(peer.line.sent, [{ name: 'Ana' }, { move: 1 }])
})
test('a room that does not exist gives its error', async () => {
  const joining = start(); await new Promise(r => setImmediate(r)); await new Promise(r => setImmediate(r)); peer.emit('error', new Error('peer-unavailable'))
  assert.equal((await joining).message, 'peer-unavailable')
  assert.equal(peer.destroyed, true)
})
