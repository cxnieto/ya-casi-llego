import assert from 'node:assert/strict'
import { test } from 'node:test'
import { act, cards, maps, newGame, playable, think, view, waiting } from '../rules.js'
const { board, goal: GOAL } = maps.ciudad
const start = (n = 2, seed = 7, map) => { const g = newGame(Array.from({ length: n }, (_, i) => ({ name: `P${i}` })), seed, map); g.turn = 0; for (const p of g.players) p.hand = []; return g }
/** Looks for the luck that gives this number on the die. */
const rolling = (g, n, more = {}) => { for (let s = 1; s < 500; s++) { const r = act({ ...g, seed: s }, 0, { do: 'roll' }); if (r.roll === n && Object.entries(more).every(([k, v]) => r.players[0][k] === v)) return r } throw new Error('no luck') }
const total = g => g.deck.length + g.discard.length + g.players.reduce((n, p) => n + p.hand.length, 0)

test('100 squares and 40 cards', () => { assert.equal(board.length, 100); assert.equal(Object.values(cards).reduce((n, c) => n + c.n, 0), 40); assert.equal(board.filter(b => b === 'cash').length, 14); assert.equal(total(newGame([{}, {}, {}, {}], 1)), 40) })
test('the squares', () => {
  const from = (pos, n) => { const g = start(); g.players[0].pos = pos; return rolling(g, n).players[0] }
  assert.equal(from(0, 5).skip, 1); assert.equal(from(18, 3).pos, 7); assert.equal(from(18, 3).hand.length, 2); assert.equal(from(24, 4).pos, 26); assert.equal(from(20, 5).less, 2); assert.equal(from(5, 4).pos, 20); assert.equal(from(2, 3).hand.length, 1)
  const g = start(); g.players[0].pos = 50; g.players[0].less = 2; assert.equal(rolling(g, 4).players[0].pos, 52)
})
test('a cone stops the small numbers only', () => { const g = start(); g.players[0].pos = 11; assert.equal(rolling(g, 3).players[0].pos, 13); assert.equal(rolling(g, 4).players[0].pos, 15); g.players[0].pos = 50; g.cones = [51]; const r = rolling(g, 3); assert.equal(r.players[0].pos, 51); assert.deepEqual(r.cones, []) })
test('two in a square block the road, except for the metro', () => { const g = start(3); g.players[0].pos = 50; g.players[1].pos = g.players[2].pos = 53; assert.equal(rolling(g, 6).players[0].pos, 52); g.players[0].hand = ['metro']; assert.equal(act(g, 0, { do: 'card', card: 'metro' }).players[0].pos, 58) })
test('the green cards', () => {
  const play = (id, f = () => {}) => { const g = start(); g.players[0].pos = 50; g.players[0].hand = [id]; f(g); return act(g, 0, { do: 'card', card: id }) }
  assert.equal(play('taxi').players[0].pos, 53); assert.equal(play('bus'), null); assert.equal(play('bus', g => { g.last = 5 }).players[0].pos, 55); assert.equal(play('pirata'), null); assert.equal(play('pirata', g => { g.players[1].pos = 60 }).players[0].pos, 59)
  const d = play('diablo'); assert.equal(rolling(d, 1).players[0].pos, 53); assert.equal(play('taxi', g => { g.players[0].dry = 1 }), null)
})
test('the red cards, and the bribe that stops them', () => {
  const play = (id, f = () => {}) => { const g = start(); g.players[1].pos = 50; g.players[0].hand = [id]; f(g); return act(g, 0, { do: 'card', card: id, target: 1 }) }
  assert.deepEqual(play('cono').cones, [51]); assert.equal(play('firulais').players[1].skip, 1); assert.deepEqual(play('choque', g => { g.players[1].hand = ['cono', 'taxi'] }).players[1].hand, ['cono']); assert.deepEqual(play('policia', g => { g.players[1].hand = ['metro', 'cono', 'taxi'] }).players[1].hand, ['cono'])
  assert.equal(play('firulais', g => { g.players[1].pos = 52 }), null, 'a place is safe'); assert.equal(play('protesta', g => { g.players[1].hand = ['cono', 'cono'] }).players[1].hand.length, 2)
  const g = play('firulais', x => { x.players[1].hand = ['soborno'] }); assert.equal(waiting(g), 1); assert.equal(act(g, 0, { do: 'roll' }), null)
  assert.equal(act(g, 1, { do: 'bribe', yes: true }).players[1].skip, 0); const no = act(g, 1, { do: 'bribe', yes: false }); assert.equal(no.players[1].skip, 1); assert.deepEqual(no.players[1].hand, ['soborno']); assert.equal(waiting(no), 0)
})
test('draws at the end, up to 5 cards', () => { let g = start(); g.players[0].hand = Array(5).fill('cono'); g.phase = 'after'; g = act(g, 0, { do: 'end' }); assert.equal(g.phase, 'discard'); g = act(g, 0, { do: 'discard', index: 0 }); assert.equal(g.players[0].hand.length, 5); assert.equal(g.turn, 1) })
test('the first to arrive wins, and then nobody moves', () => { const g = start(); g.players[0].pos = 97; const r = rolling(g, 5); assert.equal(r.winner, 0); assert.equal(r.players[0].pos, GOAL); assert.equal(act(r, 1, { do: 'roll' }), null) })
test('nobody sees the cards of the others', () => { const g = newGame([{}, {}, {}], 3), v = view(g, 1); assert.equal(v.players[0].hand.length, 0); assert.equal(v.players[0].count, 3); assert.equal(v.players[1].hand.length, 3); assert.ok(!('deck' in v) && !('seed' in v)) })
test('nonsense moves do nothing', () => { const g = newGame([{}, {}], 3); for (const m of [{}, { do: 'end' }, { do: 'card', card: 'nada' }, { do: 'card', card: '__proto__' }, { do: 'discard', index: -1 }, { do: 'bribe', yes: true }]) assert.equal(act(g, g.turn, m), null); assert.equal(act(g, 9, { do: 'roll' }), null) })
test('every map has a way out: a stop to go to, and a jail behind each checkpoint', () => {
  for (const { board, goal } of Object.values(maps)) { assert.equal(board.length, goal + 1); board.forEach((k, i) => { if (k === 'police') assert.ok(board.lastIndexOf('jail', i) > 0); if (k === 'bump') assert.notEqual(board[i - 2], 'bump') }) }
})
test('the chest and the party', () => {
  const g = start(3, 7, 'oro'); g.players[0].pos = 3; assert.equal(rolling(g, 5).players[0].hand.length, 3, 'one of the cash and two of the chest')
  const f = start(3, 7, 'pais'); f.players[0].pos = 25; const r = rolling(f, 3); assert.equal(r.players[0].hand.length, 3); assert.deepEqual(r.players.slice(1).map(p => p.hand.length), [1, 1])
})
test('a map that does not exist is the city, and old games go on', () => { assert.equal(newGame([{}, {}], 3, '__proto__').map, 'ciudad'); const g = newGame([{}, {}], 3); delete g.map; g.turn = 0; assert.ok(act(g, 0, { do: 'roll' })) })
for (const map of Object.keys(maps)) test(`3000 whole games between machines: ${map}`, () => {
  const rounds = [], wins = [0, 0, 0, 0]
  for (let s = 1; s <= 3000; s++) {
    const n = 2 + (s % 3)
    let g = newGame(Array.from({ length: n }, () => ({ bot: true })), s * 7919, map), moves = 0; const first = g.turn
    while (g.winner === null) { const w = waiting(g), next = act(g, w, think(g, w)); assert.ok(next, `stuck in game ${s}`); g = next; assert.equal(total(g), 40); assert.ok(++moves < 3000, `endless game ${s}`) }
    if (n === 4) { rounds.push(g.round); wins[(g.winner - first + 4) % 4]++ }
  }
  rounds.sort((a, b) => a - b); console.log(map, 'rounds', rounds[0], rounds[rounds.length >> 1], rounds.at(-1), 'wins by order', wins)
})
