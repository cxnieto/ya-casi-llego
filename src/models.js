// Names for what stands on the board. Forward is +z, and the floor is y = 0.
import { copy } from './library.js'
import { friend, FRIENDS, has } from './friends.js'
export const COLORS = ['#ff8a3d', '#4fd06a', '#3d7bff', '#ffc928', '#ff6f9f', '#1fb9a8', '#a5cf1f', '#7a5cff']
const OLD = ['perico', 'iggy', 'tuco', 'dore']
const all = names => Object.fromEntries(names.map(n => [n, () => copy(n)]))
/** The travelers. The first four have a simple version, for when the good ones do not arrive. */
export const travelers = FRIENDS.map((n, i) => () => (has(n) ? friend(n) : copy(OLD[i % 4])))
export const vehicles = { ...all(['taxi', 'patrol', 'pirata', 'bus', 'diablo', 'metro', 'canoe']), car: (tone = 'pink') => copy(tone) }
export const props = { ...all(['cone', 'coney', 'bill', 'bribe', 'dog', 'can', 'cage', 'officer', 'light', 'pump', 'shelter', 'booth', 'jail']), protest: () => copy('protest'), ...all(['mule', 'raider', 'log', 'chest', 'umbrella0']) }
