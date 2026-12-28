// Names for what stands on the board. Forward is +z, and the floor is y = 0.
import { copy } from './library.js'
export const COLORS = ['#ff8a3d', '#4fd06a', '#3d7bff', '#ffc928']
const all = names => Object.fromEntries(names.map(n => [n, () => copy(n)]))
/** The four travelers. The head is a piece of its own, so it can nod. */
export const travelers = ['perico', 'iggy', 'tuco', 'dore'].map(n => () => copy(n))
export const vehicles = { ...all(['taxi', 'patrol', 'pirata', 'bus', 'diablo', 'metro']), car: (tone = 'pink') => copy(tone) }
export const props = { ...all(['cone', 'coney', 'bill', 'bribe', 'dog', 'can', 'cage', 'officer', 'light', 'pump', 'shelter', 'booth', 'jail']), protest: () => copy('protest') }
