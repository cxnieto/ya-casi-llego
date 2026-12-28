// The eight travelers. Each one is a single body with bones and a second face, with its eyes shut and its mouth open, made in tools/sculpt.
import { Group } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

export const FRIENDS = ['perico', 'iggy', 'tuco', 'dore', 'mora', 'canelo', 'tito', 'alba']
const shelf = new Map(), { PI, sin, cos, abs, min, exp, random, sqrt } = Math
export const loadFriends = url => Promise.all(FRIENDS.map(async name => shelf.set(name, (await new GLTFLoader().loadAsync(url(name))).scene)))
export const has = name => shelf.has(name)

/** The red of the roughness picture says where the eyes (1) and the mouth (0.5) are. */
function expressive(from) {
  const m = from.clone(), face = { shut: { value: 0 }, talk: { value: 0 }, other: { value: from.emissiveMap } }
  m.emissiveMap = null; m.envMapIntensity = 1.15
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, face)
    s.fragmentShader = `uniform float shut, talk; uniform sampler2D other;\n${s.fragmentShader}`.replace('#include <map_fragment>', '#include <map_fragment>\nfloat spot = texture2D(roughnessMap, vRoughnessMapUv).r; if (spot > 0.75 ? shut > 0.5 : spot > 0.3 && talk > 0.5) diffuseColor.rgb = texture2D(other, vMapUv).rgb;')
  }
  m.customProgramCacheKey = () => 'friend'
  return [m, face]
}
/** A new friend. Its bones are in `bones`; `b.parts.head` keeps working for what already moved it. */
export function friend(name) {
  const g = new Group(), body = clone(shelf.get(name)); g.add(body); g.bones = {}; g.kind = name; g.seed = random() * 9; g.fat = 1; g.up = 0
  body.traverse(o => {
    if (o.isBone) g.bones[o.name] = o
    if (o.isSkinnedMesh) { [o.material, g.face] = expressive(o.material); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.geometry.userData.shared = true }
  })
  g.parts = { head: g.bones.head }
  return g
}
const air = u => (u > 0.28 && u < 0.78 ? sin(((u - 0.28) / 0.5) * PI) : 0), low = u => (u < 0.28 ? sin((u / 0.28) * PI) : u > 0.78 ? sin(((u - 0.78) / 0.22) * PI) : 0)
/** What each bone does at the second t. The arm is the free one; the other holds the coffee when it is Perico. */
export const moves = {
  still: () => ({}),
  idle: t => ({ head: [sin(t * 1.5) * 0.03, sin(t * 0.7) * 0.1, sin(t * 1.1) * 0.05], arm: [sin(t * 1.5) * 0.06, 0, -0.06 + sin(t * 1.5) * 0.03], cup: [sin(t * 1.5 + 1) * 0.06, 0, 0.05 - sin(t * 1.5) * 0.03], fat: 1 + sin(t * 3) * 0.012 }),
  ready: t => ({ head: [-0.05, 0, sin(t * 5) * 0.08], arm: [-0.35 + sin(t * 10) * 0.1, 0, -0.35], cup: [-0.2 + sin(t * 10 + 1) * 0.08, 0, 0.2], legL: [sin(t * 10) * 0.08, 0, 0], legR: [-sin(t * 10) * 0.08, 0, 0], up: abs(sin(t * 5)) * 0.09, fat: 1 + sin(t * 10) * 0.03, talk: t % 2.6 < 0.7 }),
  wave: t => ({ head: [-0.04, 0.1, 0.13 + sin(t * 5) * 0.04], arm: [-0.3, 0, -1.42 + sin(t * 9) * 0.24], cup: [sin(t * 2) * 0.05, 0, 0.05], body: [0, 0, sin(t * 5) * 0.025], fat: 1 + sin(t * 10) * 0.012, talk: true }),
  run: t => { const w = t * 13; return { head: [0.05 + abs(sin(w)) * 0.05, 0, sin(w) * 0.06], arm: [sin(w) * 0.95, 0, -0.14], cup: [-sin(w) * 0.8, 0, 0.14], legL: [-sin(w) * 0.85, 0, 0], legR: [sin(w) * 0.85, 0, 0], body: [0.13, 0, sin(w) * 0.045], up: abs(cos(w)) * 0.12, fat: 1 + abs(cos(w)) * 0.035 } },
  jump: t => { const u = (t * 0.95) % 1, a = air(u), l = low(u); return { head: [-a * 0.16 + l * 0.08, 0, sin(t * 3) * 0.05], arm: [0, 0, -0.1 - a * 1.35], cup: [0, 0, 0.1 + a * 1.35], legL: [-a * 0.35, 0, -a * 0.14], legR: [a * 0.2, 0, a * 0.14], up: a * 0.42, fat: 1 - l * 0.13 + a * 0.06, talk: a > 0.2 } },
  ride: t => ({ head: [0.02, sin(t * 0.9) * 0.2, sin(t * 7) * 0.03], arm: [-1.1 + sin(t * 7) * 0.05, 0, 0.1], cup: [-0.9 + sin(t * 7 + 1) * 0.05, 0, -0.1], legL: [-0.9, 0, 0], legR: [-0.9, 0, 0], up: -0.12, fat: 1 + sin(t * 14) * 0.012, talk: t % 1.9 < 0.5 })
}
const REST = [0, 0, 0], DOWN = 0.56 // they are sculpted with their arms out, so that the armpit never stretches
export function act(g, move, t, dt, calm) {
  const p = moves[calm ? 'still' : move](t + g.seed), k = calm ? 1 : 1 - exp(-dt * 16), holds = g.kind === 'perico'
  for (const name in g.bones) { const b = g.bones[name], r = p[name] ?? REST, hold = holds && name === 'cup' ? 0.35 : 1; b.rotation.x += (r[0] * hold - b.rotation.x) * k; b.rotation.y += (r[1] - b.rotation.y) * k; const down = name === 'arm' ? DOWN : name === 'cup' && !holds ? -DOWN : 0; b.rotation.z += (r[2] * hold + down - b.rotation.z) * k }
  g.fat += ((p.fat ?? 1) - g.fat) * min(1, k * 1.6); g.up += ((p.up ?? 0) - g.up) * min(1, k * 2)
  const side = 1 / sqrt(g.fat); g.bones.body.scale.set(side, g.fat, side); g.bones.body.position.y = g.up
  const w = (t + g.seed * 3) % 3.7; g.face.shut.value = !calm && (w < 0.12 || (w > 0.26 && w < 0.36 && g.seed > 4)) ? 1 : 0; g.face.talk.value = p.talk ? 1 : 0
}
